import { playRumble } from "./rumble";
import { controllerTest } from "./controllerTest";
import { idle } from "./idle";
import { useEffect, useState } from "react";
import { onGamepad } from "./api";
import { navBus, type NavAction } from "./navBus";
import { controllers, correctedAxis } from "./controllers";
import { preferences } from "./preferences";

export type PadKind = "xbox" | "playstation" | "switch" | "generic";

export function detectPadKind(name: string): PadKind {
  const n = name.toLowerCase();
  if (
    n.includes("xbox") || n.includes("045e") ||
    n.includes("xinput") ||
    n.includes("x-elite") ||
    n.includes("core")
  )
    return "xbox";
  if (
    n.includes("playstation") || n.includes("054c") ||
    n.includes("dualshock") ||
    n.includes("dualsense") ||
    n.includes("ps3") ||
    n.includes("ps4") ||
    n.includes("ps5") ||
    n.includes("sony")
  )
    return "playstation";
  if (
    n.includes("nintendo") || n.includes("057e") ||
    n.includes("switch") ||
    n.includes("joy-con") ||
    n.includes("pro controller")
  )
    return "switch";
  return "generic";
}

export interface ConnectedPad {
  id: number;
  name: string;
  standard?: boolean;
}
export type InputSource = "keyboard" | "mouse" | PadKind;
const directions = ["up", "down", "left", "right"];
const nativeMap: Record<string, NavAction> = {
  South: "confirm",
  East: "back",
  West: "erase",
  North: "menu",
  Start: "home",
  Back: "back",
  LeftShoulder: "prev",
  RightShoulder: "next",
  DPadUp: "up",
  DPadDown: "down",
  DPadLeft: "left",
  DPadRight: "right",
};

/** One polling loop for browser pads and held native directions. Button edges never repeat. */
export function useConsoleInput() {
  const [gamepads, setGamepads] = useState<ConnectedPad[]>([]);
  const [source, setSource] = useState<InputSource>("keyboard");
  const [padKind, setPadKind] = useState<PadKind>("xbox");
  useEffect(() => {
    let sleepTimer: ReturnType<typeof setTimeout>;
    let frame = 0,
      disposed = false,
      signature = "",
      lastPad = -1;
    let held: NavAction | null = null,
      since = 0,
      fired = 0;
    let eraseSince = 0,
      eraseFired = 0;
    const previousButtons = new Map<number, Set<number>>();
    const nativePads = new Map<number, ConnectedPad>();
    let nativeHost: number | null = null;
    const nativePressed = new Set<string>();
    const nativeAxes = { x: 0, y: 0 };
    let browserActive = false,
      browserSeen = false;
    const inputPreferences = () => ({
      ...preferences.get(),
      ...controllers
        .get()
        .pads.find((c) => c.connected && c.index === (controllers.get().profilePrompt ?? controllers.get().host))
        ?.config,
    });
    const emit = (action: NavAction, name: string) => {
      const kind = detectPadKind(name);
      setSource(kind);
      setPadKind(kind);
      if (navBus.dispatch(action) && browserActive) {
        const device = controllers.get().pads.find(c => c.connected && c.index === (controllers.get().profilePrompt ?? controllers.get().host));
        const pad = Array.from(navigator.getGamepads()).find(p => p?.connected && p.index === device?.index && p.id === name);
        const intensity = device?.config.navigationHaptics ?? 0;
        const now = performance.now();
        if (device?.config.vibration && intensity > 0 && (pad?.vibrationActuator || device.ledRumble) && now - lastHaptic >= 90) {
          lastHaptic = now;
          try {
            void playRumble(device,pad,{
              duration: action === "confirm" ? 35 : 18,
              strongMagnitude: 0,
              weakMagnitude: intensity / 100,
            }).catch(() => {});
          } catch { /* Unsupported actuators leave navigation available. */ }
        }
      }
    };
    let lastHaptic = -Infinity;
    const repeat = (dir: NavAction | null, now: number, name: string) => {
      if (!dir) {
        held = null;
        return;
      }
      const p = inputPreferences();
      if (dir !== held) {
        held = dir;
        emit(dir, name);
        since = fired = performance.now();
      } else if (now - since >= p.repeatDelay && now - fired >= p.repeatRate) {
        emit(dir, name);
        fired = performance.now();
      }
    };
    const repeatErase = (pressed: boolean, now: number, name: string) => {
      if (!pressed || !navBus.isTextCapture()) {
        eraseSince = 0;
        return;
      }
      const p = inputPreferences();
      if (!eraseSince) {
        eraseSince = eraseFired = now;
      } else if (
        now - eraseSince >= p.repeatDelay &&
        now - eraseFired >= p.repeatRate
      ) {
        eraseFired = now;
        emit("erase", name);
      }
    };
    const direction = (x: number, y: number): NavAction | null => {
      const zone = inputPreferences().deadzone;
      if (Math.max(Math.abs(x), Math.abs(y)) < zone) return null;
      return Math.abs(x) > Math.abs(y)
        ? x < 0
          ? "left"
          : "right"
        : y < 0
          ? "up"
          : "down";
    };
    const unlisten = onGamepad((e) => {
      if (browserSeen || (document.documentElement.dataset.gaming === "true" && !document.hasFocus())) return; // Avoid double input when both bridges expose the same physical pad.
      if (e.event_type === "connected") {
        nativePads.set(e.gamepad_id, { id: e.gamepad_id, name: e.name });
        if (nativeHost === null) nativeHost = e.gamepad_id;
      }
      if (e.event_type === "disconnected") {
        nativePads.delete(e.gamepad_id);
        nativePressed.clear();
        idle.holding("native", false);
        nativeAxes.x = nativeAxes.y = 0;
        held = null;
      }
      if (controllerTest.blocked()) return;
      // Explicit recovery only: Start on another native pad when the host is absent.
      if (e.event_type === "button" && e.name === "Start" && e.pressed && nativeHost !== null && !nativePads.has(nativeHost)) {
        nativeHost = e.gamepad_id;
        nativePressed.clear();
        idle.holding("native", false);
        nativeAxes.x = nativeAxes.y = 0;
        return;
      }
      if (e.gamepad_id !== nativeHost) return;
      if (e.event_type === "axis") {
        if (e.name === "LeftStickX") nativeAxes.x = e.value;
        if (e.name === "LeftStickY") nativeAxes.y = -e.value; // gilrs Y points upward; browser Y points downward.
      }
      if (e.event_type === "button") {
        const edge = e.pressed && !nativePressed.has(e.name);
        if (e.pressed) nativePressed.add(e.name);
        else nativePressed.delete(e.name);
        idle.holding("native", nativePressed.size > 0);
        const action = nativeMap[e.name];
        if (edge && action && !directions.includes(action))
          emit(action, nativePads.get(e.gamepad_id)?.name ?? "");
      }
    }).catch(() => () => {});
    const poll = () => {
      const now = performance.now();
      if (disposed) return;
      if (document.documentElement.dataset.gaming === "true" && !document.hasFocus()) {
        held = null;
        sleepTimer = setTimeout(poll, 500);
        return;
      }
      const pads = Array.from(navigator.getGamepads?.() ?? []).filter(
        (p): p is Gamepad => !!p && p.connected,
      );
      browserActive = pads.length > 0;
      idle.holding("native", !browserActive && nativePressed.size > 0);
      browserSeen ||= browserActive;
      // A connection button must not activate the menu underneath its profile prompt.
      for (const candidate of pads) {
        if (!controllers.get().pads.some(c=>c.connected && c.index===candidate.index && c.name===candidate.id))
          previousButtons.set(candidate.index,new Set(candidate.buttons.flatMap((b,i)=>b.pressed?[i]:[])));
      }
      controllers.sync(pads);
      let pairingConsumed = false;
      for (const candidate of pads) {
        const before =
          previousButtons.get(candidate.index) ?? new Set<number>();
        if (
          !controllerTest.blocked() && controllers.get().pairing !== null &&
          candidate.buttons.some((b, i) => b.pressed && !before.has(i))
        )
          pairingConsumed = controllers.claim(candidate.index);
      }
      const list = browserActive
        ? pads.map((p) => ({
            id: p.index,
            name: p.id,
            standard: p.mapping === "standard",
          }))
        : [...nativePads.values()];
      const nextSignature = JSON.stringify(list);
      if (signature !== nextSignature) {
        signature = nextSignature;
        setGamepads(list);
      }
      if (controllerTest.capture(pads)) {
        held = null; eraseSince = 0; lastPad = -1;
        nativePressed.clear(); nativeAxes.x = nativeAxes.y = 0;
        for (const candidate of pads) previousButtons.set(candidate.index, new Set(candidate.buttons.flatMap((b,i)=>b.pressed ? [i] : [])));
        frame = requestAnimationFrame(poll);
        return;
      }
      const p = inputPreferences();
      const pad = pads.find((g) => g.index === (controllers.get().profilePrompt ?? controllers.get().host));
      idle.holding("gamepad", !!pad?.buttons.some(b => b.pressed));
      for (const id of previousButtons.keys())
        if (!pads.some((g) => g.index === id)) previousButtons.delete(id);
      if (pad && !pairingConsumed) {
        if (lastPad !== pad.index) {
          held = null;
          lastPad = pad.index;
        }
        const down = new Set(
          pad.buttons.flatMap((b, i) => (b.pressed ? [i] : [])),
        );
        const previous = previousButtons.get(pad.index) ?? new Set();
        const map = Object.fromEntries(
          Object.entries(p.buttonMap).map(([action, index]) => [index, action]),
        ) as Record<number, NavAction>;
        for (const i of down)
          if (!previous.has(i) && map[i] && !directions.includes(map[i]))
            emit(map[i], pad.id);
        previousButtons.set(pad.index, down);
        const dir = down.has(p.buttonMap.up)
          ? "up"
          : down.has(p.buttonMap.down)
            ? "down"
            : down.has(p.buttonMap.left)
              ? "left"
              : down.has(p.buttonMap.right)
                ? "right"
                : direction(
                    correctedAxis(
                      pad.axes[p.axisX] ?? 0,
                      p.centerX ?? 0,
                      p.sensitivity ?? 1,
                      p.invertX ?? false,
                    ),
                    correctedAxis(
                      pad.axes[p.axisY] ?? 0,
                      p.centerY ?? 0,
                      p.sensitivity ?? 1,
                      p.invertY ?? false,
                    ),
                  );
        repeat(dir, now, pad.id);
        repeatErase(down.has(p.buttonMap.erase), now, pad.id);
        if (Math.abs(pad.axes[p.scrollAxis] ?? 0) > p.deadzone) {
          const active = document.activeElement as HTMLElement;
          const scroller = active?.closest("[data-scroll]");
          if (!idle.activity()) scroller?.scrollBy({
            top: (pad.axes[p.scrollAxis] ?? 0) * 16,
            behavior: "instant",
          });
          setSource(detectPadKind(pad.id));
        }
      } else if (!browserSeen) {
        lastPad = -1;
        const dpad = [...nativePressed]
          .map((n) => nativeMap[n])
          .find((a) => directions.includes(a));
        repeat(
          dpad ?? direction(nativeAxes.x, nativeAxes.y),
          now,
          list[0]?.name ?? "",
        );
        repeatErase(nativePressed.has("West"), now, list[0]?.name ?? "");
      }
      if ((browserSeen && !pad) || pairingConsumed) {
        held = null;
        lastPad = -1;
        eraseSince = 0;
      }
      for (const candidate of pads)
        previousButtons.set(
          candidate.index,
          new Set(candidate.buttons.flatMap((b, i) => (b.pressed ? [i] : []))),
        );
      frame = requestAnimationFrame(poll);
    };
    frame = requestAnimationFrame(poll);
    const key = (e: KeyboardEvent) => {
      setSource("keyboard");
      const target = e.target as HTMLElement;
      if (
        target.matches("input:not([type='range']), textarea, select") ||
        target.isContentEditable ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing
      )
        return;
      if (
        navBus.isTextCapture() &&
        (e.key.length === 1 || e.key === "Backspace")
      )
        return;
      const action: NavAction | undefined = (
        {
          ArrowUp: "up",
          ArrowDown: "down",
          ArrowLeft: "left",
          ArrowRight: "right",
          Enter: "confirm",
          " ": "confirm",
          Escape: "back",
          q: "prev",
          e: "next",
          h: "home",
          F1: "home",
          F2: "menu",
        } as Record<string, NavAction>
      )[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (action) {
        e.preventDefault();
        if (!e.repeat || directions.includes(action)) navBus.dispatch(action);
      }
    };
    const mouse = () => setSource("mouse");
    const blur = () => {
      held = null;
      nativePressed.clear();
      nativeAxes.x = nativeAxes.y = 0;
    };
    const disconnect = (event: GamepadEvent) => {
      // A replacement can occupy the same index before the next animation frame.
      const remaining = Array.from(navigator.getGamepads?.() ?? []).filter(
        (pad): pad is Gamepad => !!pad?.connected && pad.index !== event.gamepad.index,
      );
      controllers.sync(remaining);
      controllerTest.capture(remaining);
    };
    window.addEventListener("gamepaddisconnected", disconnect);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", mouse);
    window.addEventListener("pointermove", mouse);
    window.addEventListener("blur", blur);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(sleepTimer);
      unlisten.then((fn) => fn());
      window.removeEventListener("gamepaddisconnected", disconnect);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", mouse);
      window.removeEventListener("pointermove", mouse);
      window.removeEventListener("blur", blur);
    };
  }, []);
  return { gamepads, source, padKind };
}
