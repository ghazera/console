import { controllers, correctedAxis, type Controller } from "../../controllers";
import { inputPads, type InputPad } from "../../inputPads";
import { detectPadKind } from "../../useConsoleInput";
import { idleInput, type Input } from "./engine";

export type Mode = "duo" | "solo";
type Keys = "left" | "right" | "both";
/** Where one light takes its input: a whole pad, half of one, or the keyboard. */
export type Seat =
  | { kind: "pad"; index: number; name: string; half?: "left" | "right" }
  | { kind: "keys"; keys: Keys };

const layouts = {
  left: { left: "KeyA", right: "KeyD", down: "KeyS", jump: "KeyW", grip: "Space" },
  right: { left: "ArrowLeft", right: "ArrowRight", down: "ArrowDown", jump: "ArrowUp", grip: "Enter" },
};
export function seatsFor(mode: Mode): [Seat, Seat] {
  const pads = controllers.get().pads.filter((p) => p.connected).sort((a, b) => a.player - b.player)
    .map((p) => ({ kind: "pad" as const, index: p.index, name: p.name }));
  if (mode === "solo")
    return pads[0]
      ? [{ ...pads[0], half: "left" }, { ...pads[0], half: "right" }]
      : [{ kind: "keys", keys: "left" }, { kind: "keys", keys: "right" }];
  if (pads.length > 1) return [pads[0], pads[1]];
  if (pads.length) return [pads[0], { kind: "keys", keys: "both" }];
  return [{ kind: "keys", keys: "left" }, { kind: "keys", keys: "right" }];
}
export function seatPad(seat: Seat): { pad?: InputPad; device?: Controller } {
  if (seat.kind !== "pad") return {};
  return {
    pad: inputPads().find((p) => p.connected && p.index === seat.index && p.id === seat.name),
    device: controllers.get().pads.find((c) => c.connected && c.index === seat.index && c.name === seat.name),
  };
}
/** Short labels of the commands, as printed on the keyboard or controller. */
export function seatKeys(seat: Seat): { move: string; jump: string; grip: string } {
  if (seat.kind === "keys") {
    if (seat.keys === "both") return { move: "QD ou ← →", jump: "Z ou ↑", grip: "Espace" };
    return seat.keys === "left" ? { move: "Q D", jump: "Z", grip: "Espace" } : { move: "← →", jump: "↑", grip: "Entrée" };
  }
  const kind = detectPadKind(seat.name), sony = kind === "playstation";
  if (seat.half) {
    const [jump, grip] = (sony ? [["L1", "L2"], ["R1", "R2"]] : [["LB", "LT"], ["RB", "RT"]])[seat.half === "right" ? 1 : 0];
    return { move: seat.half === "right" ? "Stick droit" : "Stick gauche", jump, grip };
  }
  return { move: "Stick", jump: sony ? "✕" : kind === "switch" ? "B" : "A", grip: sony ? "R1" : kind === "switch" ? "R" : "RB" };
}
export function readSeat(seat: Seat, held: ReadonlySet<string>): Input {
  const input = idleInput();
  if (seat.kind === "keys") {
    for (const layout of seat.keys === "both" ? [layouts.left, layouts.right] : [layouts[seat.keys]]) {
      input.x += Number(held.has(layout.right)) - Number(held.has(layout.left));
      input.y += Number(held.has(layout.down));
      input.jump ||= held.has(layout.jump);
      input.grip ||= held.has(layout.grip);
    }
    return input;
  }
  const { pad, device } = seatPad(seat);
  if (!pad || !device) return input;
  const c = device.config;
  const down = (i: number) => !!pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.4;
  const soften = (v: number) => (Math.abs(v) < 0.22 ? 0 : v);
  if (seat.half === "right") {
    input.x = soften(pad.axes[2] ?? 0);
    input.y = soften(pad.axes[3] ?? 0);
    input.jump = down(5);
    input.grip = down(7);
    return input;
  }
  input.x = soften(correctedAxis(pad.axes[c.axisX] ?? 0, c.centerX, c.sensitivity, c.invertX));
  input.y = soften(correctedAxis(pad.axes[c.axisY] ?? 0, c.centerY, c.sensitivity, c.invertY));
  if (down(c.buttonMap.left)) input.x = -1;
  if (down(c.buttonMap.right)) input.x = 1;
  if (down(c.buttonMap.down)) input.y = 1;
  if (seat.half) {
    input.jump = down(4);
    input.grip = down(6);
  } else {
    input.jump = down(c.buttonMap.confirm);
    input.grip = [c.buttonMap.erase, 4, 5, 6, 7].some((i) => i !== c.buttonMap.confirm && down(i));
  }
  return input;
}
export function pausePressed(seat: Seat) {
  const { pad, device } = seatPad(seat);
  return !!pad && [device?.config.buttonMap.home ?? 9, 9, 16].some((i) => pad.buttons[i]?.pressed);
}
