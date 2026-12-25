import { menuInput } from "./controllerEditor";
import { is8BitDo } from "./controllerIdentity";
import {system} from "./journal";
import { listen } from "@tauri-apps/api/event";
import { gameOwnsController, sessionRecalled } from "./gameActions";
import { clearPadEvents, inputPads, receivePadEvent } from "./inputPads";
import { browserMotor, motorSource, playRumble } from "./rumble";
import { sonyPlayer } from "./gameControllerRoutes";
import { controllerTest } from "./controllerTest";
import { originals } from "./originals";
import { idle } from "./idle";
import { useEffect, useState } from "react";
import { isTauri, onGamepad } from "./api";
import { navBus, type NavAction } from "./navBus";
import { controllers, correctedAxis } from "./controllers";
import { preferences } from "./preferences";

// A marker may describe a layout wrapper. Walk up to a real scrollport,
// then try the content pane for a focused sidebar or dialog header.
function scrollPane(delta: number) {
  const active = document.activeElement;
  const scope = active?.closest<HTMLElement>("[data-focus-scope]");
  if (!scope || scope.closest("[inert]")) return;
  const movable = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1
    && /auto|scroll/.test(getComputedStyle(el).overflowY)
    && (delta < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 0.5);
  for (let el = active as HTMLElement | null; el; el = el.parentElement) {
    if (movable(el)) return el;
    if (el === scope) break;
  }
  return [...scope.querySelectorAll<HTMLElement>("[data-scroll]")].find(el =>
    !el.closest("[inert]") && el.clientHeight && movable(el));
}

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
  return is8BitDo(name) ? "xbox" : "generic";
}

export interface ConnectedPad {
  id: number;
  name: string;
  standard?: boolean;
}
export type InputSource = "keyboard" | "mouse" | PadKind;
const directions = ["up", "down", "left", "right"];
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
    const activeSticks = new Set<number>();
    const previousButtons = new Map<number, Set<number>>();
    // Fix the input source for the whole sample, including vibration after
    // a button transfers the host role to a different controller.
    let inputIndex: number | null = null;
    const inputPreferences = () => ({
      ...preferences.get(),
      ...controllers
        .get()
        .pads.find((c) => c.connected && c.index === inputIndex)
        ?.config,
    });
    const emit = (action: NavAction, name: string) => {
      document.documentElement.dataset.padCursor = "hidden";
      const kind = detectPadKind(name);
      setSource(kind);
      setPadKind(kind);
      if (navBus.dispatch(action)) {
        const device = controllers.get().pads.find(c => c.connected && c.index === inputIndex);
        const pad = inputPads().find(p => p?.connected && p.index === device?.index && p.id === name);
        const intensity = device?.config.navigationHaptics ?? 0;
        const now = performance.now();
        if (device?.config.vibration && intensity > 0 && (browserMotor(pad) || (isTauri && sonyPlayer(device)) || motorSource(device) !== undefined) && now - lastHaptic >= 90) {
          lastHaptic = now;
          try {
            void playRumble(device,pad,{
              duration: action==="confirm"?100:action==="back"?125:directions.includes(action)?60:72,
              strongMagnitude: intensity / (action==="back"?120:action==="confirm"?150:200),
              weakMagnitude: intensity / (action==="back"?300:directions.includes(action)?100:120),
            }).catch(() => {});
          } catch { /* Unsupported actuators leave navigation available. */ }
        }
      }
    };
    let lastHaptic = -Infinity;
    let waitForRelease = false;
    let confirmAt=0,keyTimer=0,jumpAt=0;
    const repeat = (dir: NavAction | null, now: number, name: string, strength:number) => {
      if (!dir) {
        held = null;
        return;
      }
      const p = inputPreferences();
      if (dir !== held) {
        held = dir;
        emit(dir, name);
        since = fired = performance.now();
      } else if (now - since >= p.repeatDelay && now - fired >= Math.max(42,p.repeatRate*(1.9-strength*.9)/(1+Math.min(1.3,(now-since)/1800)))) {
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
    const unlisten = onGamepad(event=>{if (!disposed) receivePadEvent(event);}).catch(() => () => {});
    let lastGuide = -Infinity;
    function guide() {
      const now = performance.now();
      if (disposed || now - lastGuide < 400 || gameOwnsController() || sessionRecalled()
          || (isTauri && !document.hasFocus()) || navBus.isTextCapture()
          || document.querySelector('[role="dialog"]:not([inert], [inert] *, .quick-modal *)')) return;
      lastGuide = now;
      navBus.dispatch("home");
    }
    const stopGuide = isTauri ? listen("console-guide", guide).catch(() => () => {}) : null;
    const poll = () => {
      const now = performance.now();
      if (disposed) return;
      if (gameOwnsController() || (isTauri && !document.hasFocus())) {
        waitForRelease = true;
        eraseSince = 0;
        lastPad = -1;
        held = null;
        sleepTimer = setTimeout(poll, 100);
        return;
      }
      const pads = inputPads();
      inputIndex = controllers.get().profilePrompt ?? controllers.get().host;
      if (waitForRelease) {
        const active = inputIndex;
        const controlling = active===null ? pads : pads.filter(p=>p.index===active);
        const config = inputPreferences();
        if (controlling.some(pad => pad.buttons.some(b => b.pressed) || [config.axisX, config.axisY, config.scrollAxis].some(i => Math.abs(pad.axes[i] ?? 0) > config.deadzone))) {
          frame = requestAnimationFrame(poll);
          return;
        }
        for (const pad of pads) previousButtons.set(pad.index, new Set(pad.buttons.flatMap((b,i)=>b.pressed?[i]:[])));
        waitForRelease = false;
      }
      // A connection button must not activate the menu underneath its profile prompt.
      for (const candidate of pads) {
        if (!controllers.get().pads.some(c=>c.connected && c.index===candidate.index && c.name===candidate.id))
          previousButtons.set(candidate.index,new Set(candidate.buttons.flatMap((b,i)=>b.pressed?[i]:[])));
      }
      // Include tester inputs and unmapped buttons without treating idle polling as control.
      for (const pad of pads) {
        const moved = pad.axes.some(value => Math.abs(value) > .35);
        if ((moved && !activeSticks.has(pad.index)) || pad.buttons.some((button,i) =>
            button.pressed && !previousButtons.get(pad.index)?.has(i))) {
          document.documentElement.dataset.padCursor = "hidden";
        }
        if (moved) activeSticks.add(pad.index);
        else activeSticks.delete(pad.index);
      }
      for (const index of activeSticks)
        if (!pads.some(pad => pad.index === index)) activeSticks.delete(index);
      controllers.sync(pads);
      let pairingConsumed = false;
      for (const candidate of pads) {
        const before =
          previousButtons.get(candidate.index) ?? new Set<number>();
        if (controllerTest.blocked()) continue;
        const state = controllers.get();
        if (state.pairing !== null && candidate.buttons.some((b, i) => b.pressed && !before.has(i))) {
          pairingConsumed = controllers.claim(candidate.index);
          if (pairingConsumed) break;
        }
        if (state.host === null && state.profilePrompt === null) {
          const device = state.pads.find(c => c.connected && c.index === candidate.index);
          const start = [9, device?.config.buttonMap.home ?? 9];
          if (start.some(i => candidate.buttons[i]?.pressed && !before.has(i))) {
            pairingConsumed = controllers.host(candidate.index);
            break;
          }
        }
      }
      const list = pads.map((p) => ({
        id: p.index,
        name: p.id,
        standard: p.mapping === "standard",
      }));
      const nextSignature = JSON.stringify(list);
      if (signature !== nextSignature) {
        signature = nextSignature;
        setGamepads(list);
      }
      if (controllerTest.capture(pads) || originals.capture(pads)) {
        held = null; eraseSince = 0; lastPad = -1;
        for (const candidate of pads) previousButtons.set(candidate.index, new Set(candidate.buttons.flatMap((b,i)=>b.pressed ? [i] : [])));
        frame = requestAnimationFrame(poll);
        return;
      }
      const state = controllers.get();
      inputIndex = menuInput(pads);
      const sharing = state.profilePrompt === null && inputIndex !== state.host;
      const p = inputPreferences();
      const pad = pads.find((g) => g.index === inputIndex);
      idle.holding("gamepad", !!pad?.buttons.some(b => b.pressed));
      for (const id of previousButtons.keys())
        if (!pads.some((g) => g.index === id)) previousButtons.delete(id);
      if (pad && !pairingConsumed) {
        if (lastPad !== pad.index) {
          held = null;
          confirmAt = 0;
          eraseSince = 0;
          jumpAt = now;
          lastPad = pad.index;
        }
        const down = new Set(
          pad.buttons.flatMap((b, i) => (b.pressed ? [i] : [])),
        );
        const previous = previousButtons.get(pad.index) ?? new Set();
        const map = Object.fromEntries(
          Object.entries(p.buttonMap).map(([action, index]) => [index, action]),
        ) as Record<number, NavAction>;
        if(system().single){map[6]="confirm";map[4]="back"}
        if(!Array.from(down).some(i=>map[i]==="confirm"))confirmAt=0
        for(const i of down){
          // Global shortcuts belong to the host, even during shared editing.
          if (sharing && !directions.includes(map[i]) && map[i] !== "confirm" && map[i] !== "back") continue;
          if (i === 16 && !map[i] && !previous.has(i)) guide();
          if(!map[i]&&(i===6||i===7)&&(!previous.has(i)||now-jumpAt>250)
             && !navBus.isLocked() && !document.querySelector('[role="dialog"]:not([inert], [inert] *)') && !idle.activity()){
            if (!previous.has(i)) window.dispatchEvent(new CustomEvent("xeeron:trigger",{detail:i}));
            jumpAt=now;window.dispatchEvent(new CustomEvent("xeeron:jump",{detail:i===6?-1:1}))
          }
          if(map[i]==="confirm"&&system().hold){
            if(!previous.has(i))confirmAt=now+600
            if(confirmAt&&now>=confirmAt){confirmAt=0;emit("confirm",pad.id)}
          }else if(!previous.has(i)&&map[i]&&!directions.includes(map[i]))emit(map[i],pad.id)
        }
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
        repeat(dir,now,pad.id,Array.from(down).some(i=>directions.includes(map[i]))?1:Math.min(1,Math.max(Math.abs(pad.axes[p.axisX]??0),Math.abs(pad.axes[p.axisY]??0))));
        repeatErase(!sharing && down.has(p.buttonMap.erase), now, pad.id);
        if (Math.abs(pad.axes[p.scrollAxis] ?? 0) > p.deadzone) {
          const delta = (pad.axes[p.scrollAxis] ?? 0) * 16;
          if (!idle.activity()) scrollPane(delta)?.scrollBy({
            top: delta,
            behavior: "instant",
          });
          document.documentElement.dataset.padCursor = "hidden";
          setSource(detectPadKind(pad.id));
        }
      }
      if (!pad || pairingConsumed) {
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
      if (gameOwnsController()) {
        if (["Enter"," ","ArrowDown","ArrowUp","ArrowLeft","ArrowRight"].includes(e.key)) e.preventDefault();
        return;
      }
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
        if(action==="confirm"&&system().hold){
          if(!e.repeat){clearTimeout(keyTimer);keyTimer=window.setTimeout(()=>{if(target===document.activeElement)navBus.dispatch("confirm")},600)}
        }else if (!e.repeat || directions.includes(action)) navBus.dispatch(action);
      }
    };
    const mouse = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      delete document.documentElement.dataset.padCursor;
      setSource("mouse");
    };
    const releaseKey=()=>{clearTimeout(keyTimer)};
    window.addEventListener("keyup",releaseKey);
    const blur = () => {
      releaseKey();confirmAt=0;
      held = null;

    };
    const resume = () => { waitForRelease=true;held=null;eraseSince=0;lastPad=-1; };
    window.addEventListener("homeconsole:resume",resume);
    const disconnect = (event: GamepadEvent) => {
      // A replacement can occupy the same index before the next animation frame.
      const remaining = inputPads().filter(
        pad => pad.index !== event.gamepad.index,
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
      window.removeEventListener("homeconsole:resume",resume);
      disposed = true;
      delete document.documentElement.dataset.padCursor;
      clearPadEvents();
      cancelAnimationFrame(frame);
      clearTimeout(sleepTimer);
      stopGuide?.then(fn => fn());
      unlisten.then((fn) => fn());
      window.removeEventListener("gamepaddisconnected", disconnect);
      window.removeEventListener("keydown", key);releaseKey();window.removeEventListener("keyup",releaseKey);
      window.removeEventListener("pointerdown", mouse);
      window.removeEventListener("pointermove", mouse);
      window.removeEventListener("blur", blur);
    };
  }, []);
  return { gamepads, source, padKind };
}
