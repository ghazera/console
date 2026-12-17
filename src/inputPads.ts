import { controllerModel } from "./controllerIdentity";
import type { GamepadEvent } from "./types";

export type InputPad = Pick<
  Gamepad,
  "id" | "index" | "connected" | "mapping" | "axes" | "buttons"
> & {
  vibrationActuator?: GamepadHapticActuator & { effects?: readonly string[] };
};
const buttonNames = [
  "South",
  "East",
  "West",
  "North",
  "LeftTrigger",
  "RightTrigger",
  "LeftTrigger2",
  "RightTrigger2",
  "Select",
  "Start",
  "LeftThumb",
  "RightThumb",
  "DPadUp",
  "DPadDown",
  "DPadLeft",
  "DPadRight",
  "Mode",
];
const axisNames = ["LeftStickX", "LeftStickY", "RightStickX", "RightStickY"];
type DesktopPad = InputPad & {
  axes: number[];
  buttons: GamepadButton[];
  source: number;
};
const desktop = new Map<number, DesktopPad>();
let bridge: "web" | "desktop" | undefined;
let nativePress = false;

export function receivePadEvent(event: GamepadEvent) {
  if (event.event_type === "disconnected") {
    desktop.delete(event.gamepad_id);
    if (!desktop.size) {
      nativePress = false;
      if (bridge === "desktop") bridge = undefined;
    }
    return;
  }
  if (event.event_type === "connected") {
    if (!desktop.has(event.gamepad_id))
      desktop.set(event.gamepad_id, {
        source: event.gamepad_id,
        index: 0x100000 + event.gamepad_id,
        id: event.name,
        connected: true,
        mapping: "standard",
        axes: [0, 0, 0, 0],
        buttons: buttonNames.map(() => ({
          value: 0,
          pressed: false,
          touched: false,
        })),
      });
    return;
  }
  const pad = desktop.get(event.gamepad_id);
  if (!pad) return;
  if (event.event_type === "axis") {
    const i = axisNames.indexOf(event.name);
    if (i >= 0) pad.axes[i] = i % 2 ? -event.value : event.value;
  } else {
    const i = buttonNames.indexOf(event.name);
    if (i >= 0) {
      pad.buttons[i] = {
        value: event.value,
        pressed: event.pressed,
        touched: event.value > 0,
      };
      nativePress ||= event.pressed;
    }
  }
}

// ViGEm also appears as a new Xbox input in WebView2/WGI. Keep already
// connected Xbox pads and ignore just the echo of the desktop target.
let echo: { existing: Set<number>; until: number; index?: number } | undefined;
export function expectDesktopTarget() {
  const existing = new Set(inputPads().map(p => p.index));
  echo = { existing, until: performance.now() + 5000 };
}
export function clearDesktopTarget() {
  echo = undefined;
}
export function inputPads(): InputPad[] {
  const pads = readInputs();
  const target = echo;
  if (!target) return pads;
  if (target.index === undefined && performance.now() < target.until) {
    target.index = pads.find(p => !target.existing.has(p.index) && controllerModel(p.id) === "Xbox")?.index;
  }
  if (target.index === undefined) return pads;
  const found = pads.find(p => p.index === target.index && controllerModel(p.id) === "Xbox");
  if (!found) clearDesktopTarget();
  return pads.filter(p => p !== found);
}

function readInputs(): InputPad[] {
  const web = Array.from(navigator.getGamepads?.() ?? []).filter(
    (pad): pad is Gamepad => !!pad?.connected,
  );
  // The first usable backend owns the connection. A desktop event and a WebView
  // report from the same press must never create two players.
  if (bridge !== "desktop" && web.length) {
    bridge = "web";
    nativePress = false;
    return web;
  }
  if (bridge === "web" && !nativePress) return web;
  if (nativePress) bridge = "desktop";
  return bridge === "desktop" ? [...desktop.values()] : [];
}

export function nativeSource(index: number) {
  if (bridge === "desktop") return desktop.get(index - 0x100000)?.source;
}

export function clearPadEvents() {
  desktop.clear();
  bridge = undefined;
  nativePress = false;
}
