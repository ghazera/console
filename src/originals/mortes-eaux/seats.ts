import { controllers, correctedAxis, type Controller } from "../../controllers";
import { inputPads, type InputPad } from "../../inputPads";
import { detectPadKind } from "../../useConsoleInput";
import { DT, idle, type Intent } from "./sim";

/** Where a diver takes orders from. */
export type Seat = { kind: "pad"; index: number; name: string } | { kind: "keys"; hand: "mouse" | "arrows" };
export type Action = "use" | "drop" | "crouch" | "run" | "lamp" | "call" | "tool";
type Edge = "drop" | "crouch" | "lamp" | "call" | "tool";
const EDGES: Edge[] = ["drop", "crouch", "lamp", "call", "tool"];
const KEYS: Record<"mouse" | "arrows", Record<Action, string[]>> = {
  mouse: { use: ["KeyE", "Mouse0"], drop: ["KeyG", "Mouse2"], crouch: ["KeyC", "ControlLeft"], run: ["ShiftLeft"], lamp: ["KeyF"], call: ["Space"], tool: ["KeyR", "Mouse1"] },
  arrows: { use: ["Enter", "NumpadEnter"], drop: ["Backspace"], crouch: ["ControlRight"], run: ["ShiftRight"], lamp: ["KeyL"], call: ["KeyM", "Semicolon"], tool: ["KeyK"] },
};
export function seatsFor(count: number, swapped = false): Seat[] {
  const pads: Seat[] = controllers.get().pads.filter((p) => p.connected).sort((a, b) => a.player - b.player).map((p) => ({ kind: "pad", index: p.index, name: p.name }));
  const spare: Seat[] = [{ kind: "keys", hand: "mouse" }, { kind: "keys", hand: "arrows" }];
  const seats = [...pads, ...spare].slice(0, count);
  return swapped ? seats.reverse() : seats;
}
export function seatPad(seat: Seat): { pad?: InputPad; device?: Controller } {
  if (seat.kind !== "pad") return {};
  return {
    pad: inputPads().find((p) => p.connected && p.index === seat.index && p.id === seat.name),
    device: controllers.get().pads.find((c) => c.connected && c.index === seat.index && c.name === seat.name),
  };
}
/** What is printed on the button that does it. */
export function glyphs(seat: Seat): Record<Action | "move" | "look", string> {
  if (seat.kind === "keys")
    return seat.hand === "mouse"
      ? { move: "ZQSD", look: "Souris", use: "E", drop: "G", crouch: "C", run: "Maj", lamp: "F", call: "Espace", tool: "R" }
      : { move: "↑ ↓", look: "← →", use: "Entrée", drop: "⌫", crouch: "Ctrl", run: "Maj", lamp: "L", call: "M", tool: "K" };
  const kind = detectPadKind(seat.name);
  if (kind === "playstation") return { move: "L", look: "R", use: "✕", drop: "□", crouch: "○", run: "L2", lamp: "R1", call: "L1", tool: "R2" };
  if (kind === "switch") return { move: "L", look: "R", use: "B", drop: "Y", crouch: "A", run: "ZL", lamp: "R", call: "L", tool: "ZR" };
  return { move: "LS", look: "RS", use: "A", drop: "X", crouch: "B", run: "LT", lamp: "RB", call: "LB", tool: "RT" };
}

/** Turns buttons and sticks into intentions, one diver each. */
export class Hand {
  seat: Seat;
  speed = 1;
  flip = false;
  /** Eases the look when something is within reach. */
  steady = false;
  private was = new Set<Edge>();
  private latched = new Set<Edge>();
  private now = idle();
  private mouse = { x: 0, y: 0 };
  private rate = { x: 0, y: 0 };
  private sprint = false;
  constructor(seat: Seat) {
    this.seat = seat;
  }
  /** Buttons still held from a menu must be released before they count. */
  reset() {
    this.latched.clear();
    EDGES.forEach((e) => this.was.add(e));
    this.mouse = { x: 0, y: 0 };
    this.sprint = false;
  }
  move(x: number, y: number) {
    this.mouse.x += x;
    this.mouse.y += y;
  }
  /** Once per frame. Returns false when the controller is gone. */
  sample(held: ReadonlySet<string>) {
    const n = (this.now = idle()), { seat } = this;
    let down: (a: Action) => boolean, lx = 0, ly = 0;
    if (seat.kind === "keys") {
      const map = KEYS[seat.hand], on = (code: string) => Number(held.has(code));
      down = (a) => map[a].some((c) => held.has(c));
      if (seat.hand === "mouse") {
        n.mx = on("KeyD") - on("KeyA");
        n.my = on("KeyW") - on("KeyS");
      } else {
        n.my = on("ArrowUp") - on("ArrowDown");
        lx = (on("ArrowRight") - on("ArrowLeft")) * 0.72;
      }
      n.run = down("run");
    } else {
      const { pad, device } = seatPad(seat);
      if (!pad || !device) return false;
      const c = device.config, b = c.buttonMap, hit = (i: number) => !!pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.35;
      const map: Record<Action, number[]> = { use: [b.confirm], drop: [b.erase], crouch: [b.back, 11], run: [6], lamp: [5], call: [4], tool: [7] };
      down = (a) => map[a].some(hit);
      const x = correctedAxis(pad.axes[c.axisX] ?? 0, c.centerX, c.sensitivity, c.invertX), y = correctedAxis(pad.axes[c.axisY] ?? 0, c.centerY, c.sensitivity, c.invertY), l = Math.hypot(x, y);
      if (l > 0.18) {
        const k = Math.min(1, (l - 0.18) / 0.72) / l;
        n.mx = x * k;
        n.my = -y * k;
      }
      const rx = pad.axes[2] ?? 0, ry = pad.axes[3] ?? 0, r = Math.hypot(rx, ry);
      if (r > 0.14) {
        // Fine near the centre, fast at the rim.
        const k = Math.min(1, (r - 0.14) / 0.8), curve = (0.35 * k + 0.65 * k * k * k) / r;
        lx = rx * curve;
        ly = ry * curve;
      }
      // L3 keeps running until the stick is released.
      if (hit(10)) this.sprint = true;
      if (Math.hypot(n.mx, n.my) < 0.4) this.sprint = false;
      n.run = down("run") || this.sprint;
    }
    n.use = down("use");
    for (const e of EDGES) {
      const on = down(e);
      if (on && !this.was.has(e)) this.latched.add(e);
      if (on) this.was.add(e);
      else this.was.delete(e);
    }
    const slow = this.steady && Math.hypot(lx, ly) < 0.7 ? 0.68 : 1;
    this.rate = { x: this.rate.x + (-lx * 3.1 * slow - this.rate.x) * 0.45, y: this.rate.y + (-ly * 2.1 * slow - this.rate.y) * 0.45 };
    return true;
  }
  /** One tick's worth of intentions. */
  take(): Intent {
    const flip = this.flip ? -1 : 1, i: Intent = { ...this.now, turn: this.rate.x * this.speed * DT - this.mouse.x * 0.0021 * this.speed, tilt: (this.rate.y * this.speed * DT - this.mouse.y * 0.0019 * this.speed) * flip };
    this.mouse = { x: 0, y: 0 };
    for (const e of EDGES) i[e] = this.latched.has(e);
    this.latched.clear();
    return i;
  }
  /** Anything pressed, for the menus to show who holds what. */
  busy(held: ReadonlySet<string>) {
    if (this.seat.kind === "keys") return Object.values(KEYS[this.seat.hand]).flat().some((c) => held.has(c));
    const { pad } = seatPad(this.seat);
    return !!pad && (pad.buttons.some((b) => b.pressed) || pad.axes.slice(0, 4).some((v) => Math.abs(v) > 0.5));
  }
}
export function pausePressed(seat: Seat) {
  const { pad, device } = seatPad(seat);
  return !!pad && [device?.config.buttonMap.home ?? 9, 9, 16].some((i) => pad.buttons[i]?.pressed);
}
