import { inputPads, nativeSource, type InputPad } from "./inputPads";
import { api, isTauri } from "./api";
import { controllers, type Controller } from "./controllers";
import { controllerModel, hardwareIds } from "./controllerIdentity";

type Pulse = { duration: number; strongMagnitude: number; weakMagnitude: number };
type Result = { status: string; output?: string };
const pending = new WeakMap<Controller, Promise<Result>>();
const manualBusy = new WeakSet<Controller>();
const manualUntil = new WeakMap<Controller, number>();
const interrupted: Result = { status: "preempted" };

export function motorSource(c: Controller) {
  return isTauri ? c.gameSource ?? nativeSource(c.index) : undefined;
}

export function browserMotor(pad?: InputPad | null) {
  const actuator = pad?.vibrationActuator;
  // Older WebViews expose playEffect but omit the list of supported effects.
  if (typeof actuator?.playEffect === "function" &&
      (!actuator.effects || actuator.effects.includes("dual-rumble"))) return actuator;
}

let hidList: { at: number; devices: ReturnType<typeof api.controllerDevices> } | undefined;

// A PlayStation pad that was never paired with L3 + R3 has no HID path yet. Its
// WebView actuator often reports success without moving, so find the pad by model
// when there is no ambiguity.
async function sonyPath(device: Controller): Promise<string | undefined> {
  if (!isTauri || device.association === "off") return;
  const model = controllerModel(device.name);
  const ids = hardwareIds(device.name);
  if (ids ? ids.vendor !== 0x054c : model !== "DualShock 4" && model !== "DualSense") return;
  if (!hidList || performance.now() - hidList.at > 3000)
    hidList = { at: performance.now(), devices: api.controllerDevices() };
  const taken = controllers.get().pads.filter(p => p !== device && p.connected).map(p => p.nativePath);
  const matches = (await hidList.devices.catch(() => [])).filter(d =>
    d.vendor === 0x054c && d.rumble && !taken.includes(d.path) &&
    (ids ? d.product === ids.product
      : (model === "DualShock 4" ? [0x05c4, 0x09cc] : [0x0ce6, 0x0df2]).includes(d.product)));
  return matches.length === 1 ? matches[0].path : undefined;
}

async function send(device: Controller, pulse: Pulse): Promise<Result> {
  const path = device.ledPath;
  const source = motorSource(device);
  const currentPad = () => inputPads().find(p => p.connected && p.index === device.index && p.id === device.name);
  const current = () => device.connected && device.ledPath === path && motorSource(device) === source && !!currentPad();
  const routes = device.config.rumbleDriver === "gamepad"
    ? ["gamepad", "hid", "native"] as const
    : ["hid", "gamepad", "native"] as const;
  const hid = path && device.ledRumble ? path : await sonyPath(device);
  const errors: string[] = [];
  for (const route of routes) {
    if (!current()) return interrupted;
    try {
      if (route === "hid" && isTauri && hid) {
        const alternate = device.config.rumbleDriver === "bluetooth";
        await api.rumbleController(hid, pulse, alternate);
        return current() ? { status: "complete", output: alternate ? "HID Bluetooth" : "HID Sony" } : interrupted;
      }
      if (route === "gamepad") {
        const motor = browserMotor(currentPad());
        if (!motor) continue;
        const status = await motor.playEffect("dual-rumble", pulse);
        if (status !== "complete") {
          errors.push("Vibration Gamepad interrompue.");
          continue;
        }
        return current() ? { status, output: "Gamepad" } : interrupted;
      }
      if (route === "native" && source !== undefined) {
        await api.rumbleNative(source, pulse.strongMagnitude, pulse.weakMagnitude, pulse.duration);
        return current() ? { status: "complete", output: "moteur natif" } : interrupted;
      }
    } catch (error) {
      errors.push(String(error));
    }
  }
  throw Error(errors.join(" · ") || "Aucun moteur accessible. Dans Joueur → Connexion matérielle, choisissez la sortie de votre manette.");
}

// Serialize menu pulses and give a manual test priority over its own confirm input.
export async function playRumble(device: Controller, pad: InputPad | null | undefined, pulse: Pulse, manual = false): Promise<Result> {
  if (!device.connected || !device.config.vibration || !pad?.connected || pad.index !== device.index || pad.id !== device.name)
    return interrupted;
  if (!pulse.strongMagnitude && !pulse.weakMagnitude) throw Error("Intensité à 0 %. Augmentez-la pour tester les moteurs.");
  const previous = pending.get(device);
  if (manualBusy.has(device) || (!manual && (previous || (manualUntil.get(device) ?? 0) > performance.now())))
    return interrupted;
  if (manual) manualBusy.add(device);
  const path = device.ledPath;
  const source = motorSource(device);
  try {
    if (previous) await previous.catch(() => {});
    if (path !== device.ledPath || source !== motorSource(device)) return interrupted;
    const command = send(device, pulse);
    pending.set(device, command);
    try { return await command; }
    finally { if (pending.get(device) === command) pending.delete(device); }
  } finally {
    if (manual) {
      manualBusy.delete(device);
      manualUntil.set(device, performance.now() + 100);
    }
  }
}
