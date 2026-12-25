// The very button each diver has under the thumb: drawn, not named, and never the other player's.
import { button, cap, cross, FAMILIES, familyOf, menuButtons, mouse, SIDES, stick, type Family, type Icons, type Seat } from "../common/pads";
import type { Action } from "./seats";

export { FAMILIES, familyOf };
export type { Family, Icons };
export type Part = Action | "move" | "look" | "confirm" | "back";
/** Standard positions, honouring the buttons the player chose in the console. */
export function buttonsOf(seat: Seat): Record<Action, number[]> {
  const b = menuButtons(seat);
  return { use: [b.confirm], drop: [b.erase], crouch: [b.back, 11], run: [6], lamp: [5], call: [4], tool: [7], swap: [15, 14] };
}

const CAPS: Record<"mouse" | "arrows", Record<Action | "move", string>> = {
  mouse: { move: "ZQSD", use: "E", drop: "G", crouch: "C", run: "Maj", lamp: "F", call: "Espace", tool: "R", swap: "A" },
  arrows: { move: "↑ ↓", use: "Entrée", drop: "⌫", crouch: "Ctrl", run: "Maj", lamp: "L", call: "M", tool: "K", swap: "J" },
};
/** The drawing for one action, as markup: the HUD and the menus share it. */
export function glyph(seat: Seat, part: Part, icons: Icons = "auto"): string {
  if (seat.kind === "keys") {
    if (part === "look") return seat.hand === "mouse" ? mouse : cap("← →", "Flèches");
    if (part === "confirm") return cap("Entrée");
    if (part === "back") return cap("Échap");
    return cap(CAPS[seat.hand][part]);
  }
  const family = familyOf(seat, icons), b = buttonsOf(seat);
  if (part === "move" || part === "look") return stick(part === "move" ? "L" : "R");
  if (part === "confirm") return button(b.use[0], family);
  if (part === "back") return button(b.crouch[0], family);
  if (part === "swap") return cross(SIDES);
  return button(b[part][0], family);
}
