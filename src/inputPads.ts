import { controllerModel, hardwareIds, is8BitDo } from "./controllerIdentity";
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
const engaged = new Set<number>();
const nativeSeats = new Set<number>();

export function receivePadEvent(event: GamepadEvent) {
  if (event.event_type === "disconnected") {
    desktop.delete(event.gamepad_id);
    engaged.delete(event.gamepad_id);
    nativeSeats.delete(event.gamepad_id);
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
    if (i >= 0 && Math.abs(event.value) > 0.5) engaged.add(pad.source);
    if (i >= 0) pad.axes[i] = i % 2 ? -event.value : event.value;
  } else {
    const i = buttonNames.indexOf(event.name);
    if (i >= 0) {
      pad.buttons[i] = {
        value: event.value,
        pressed: event.pressed,
        touched: event.value > 0,
      };
      if (event.pressed) engaged.add(pad.source);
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
  // Pair reports one-to-one. A Sony pad in WebView2 must not mask a
  // second controller that Windows only exposes through the native API.
  const available = [...desktop.values()];
  if (!available.length) return web;
  const unmatched = [...web];
  const matched = new Map<DesktopPad,Gamepad>();
  // Always reserve exact devices before comparing labels. 8BitDo XInput
  // mode can surface as a generic Xbox alongside a real Xbox controller.
  for (const exact of [true, false]) {
    for (const native of available) {
      if (!unmatched.length) break;
      if (matched.has(native)) continue;
      const ids = hardwareIds(native.id);
      const model = controllerModel(native.id);
      const match = unmatched.findIndex(p => {
        const other = hardwareIds(p.id);
        if (exact) return p.id === native.id || !!(ids && other &&
          ids.vendor === other.vendor && ids.product === other.product);
        if (ids && other) return false;
        if (is8BitDo(native.id) && is8BitDo(p.id)) return true;
        if ((model === "Xbox" && is8BitDo(p.id)) ||
            (is8BitDo(native.id) && controllerModel(p.id) === "Xbox")) return true;
        if (model !== "Manette" && controllerModel(p.id) === model) return true;
        return (/wireless controller/i.test(p.id) && /^Dual/.test(model)) ||
          (/wireless controller/i.test(native.id) && /^Dual/.test(controllerModel(p.id)));
      });
      if (match >= 0) matched.set(native, unmatched.splice(match, 1)[0]);
    }
  }
  const result: InputPad[] = [...web];
  for (const native of available) {
    const browser = matched.get(native);
    if (browser && browser.mapping !== "standard" && engaged.has(native.source)) {
      result[web.indexOf(browser)] = {
        id: browser.id, index: browser.index, connected: true, mapping: "standard",
        buttons: native.buttons, axes: native.axes,
        vibrationActuator: browser.vibrationActuator,
      };
    } else if (!browser) {
      if (is8BitDo(native.id) || engaged.has(native.source)) {
        nativeSeats.add(native.source);
        result.push(native);
      }
    } else if (nativeSeats.has(native.source)) {
      // WebView can reveal a pad on its first press. Preserve the original
      // host and player slot while taking advantage of the browser actuator.
      result[web.indexOf(browser)] = {
        ...native, buttons: browser.buttons, axes: browser.axes,
        mapping: browser.mapping, vibrationActuator: browser.vibrationActuator,
      };
    }
  }
  return result;
}

export function nativeSource(index: number) {
  return desktop.get(index - 0x100000)?.source;
}

export function clearPadEvents() {
  desktop.clear();
  engaged.clear();
  nativeSeats.clear();
}
