// The very button each diver has under the thumb: drawn, not named, and never the other player's.
import { controllers } from "../../controllers";
import { detectPadKind } from "../../useConsoleInput";
import type { Action, Seat } from "./seats";

export type Family = "playstation" | "xbox" | "switch";
/** "auto" trusts what the controller says it is. */
export type Icons = "auto" | Family;
export const FAMILIES: Record<Family, string> = { playstation: "PlayStation", xbox: "Xbox", switch: "Nintendo" };
export type Part = Action | "move" | "look" | "confirm" | "back";

export function familyOf(seat: Seat, icons: Icons = "auto"): Family {
  if (icons !== "auto") return icons;
  const kind = seat.kind === "pad" ? detectPadKind(seat.name) : "generic";
  return kind === "generic" ? "xbox" : kind;
}
/** Standard positions, honouring the buttons the player chose in the console. */
export function buttonsOf(seat: Seat): Record<Action, number[]> {
  const b = (seat.kind === "pad" ? controllers.get().pads.find((c) => c.connected && c.index === seat.index && c.name === seat.name)?.config.buttonMap : undefined) ?? { confirm: 0, back: 1, erase: 2 };
  return { use: [b.confirm], drop: [b.erase], crouch: [b.back, 11], run: [6], lamp: [5], call: [4], tool: [7], swap: [15, 14] };
}

const wrap = (name: string, w: number, body: string) => `<span class="eaux-key" role="img" aria-label="${name}"><svg viewBox="0 0 ${w} 32" style="width:${(w / 32) * 1.9}em" aria-hidden="true">${body}</svg></span>`;
const text = (s: string, x: number, y: number, size: number, fill: string) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${s}</text>`;
const round = (fill: string, edge: string) => `<circle cx="16" cy="16" r="14.4" fill="${fill}" stroke="${edge}" stroke-width="1.6"/>`;
const SHAPES: [string, string, string][] = [
  ["Croix", "#8db8f2", '<path d="m10.6 10.600 10.800 10.800M21.400 10.600 10.600 21.400"/>'],
  ["Rond", "#ff7b74", '<circle cx="16" cy="16" r="6.4"/>'],
  ["Carré", "#e79fd6", '<path d="M10.200 10.200h11.600v11.600H10.200z"/>'],
  ["Triangle", "#5fd6b4", '<path d="M16 8.900 22.800 20.800H9.200z"/>'],
];
const LETTERS: [string, string][] = [["A", "#7ed957"], ["B", "#ff6b5e"], ["X", "#5fb0ff"], ["Y", "#ffcf4a"]];
const PLAIN = ["B", "A", "Y", "X"];
/** A bumper is flat and leans outwards, a trigger is tall and curls. */
const bumper = (label: string, right: boolean) => {
  const d = "M13.500 6.500H39a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V18C2 11.600 7.100 6.500 13.500 6.500z";
  return wrap(label, 44, `<path d="${d}" fill="#1c2429" stroke="#9fb0b0" stroke-width="1.6"${right ? ' transform="matrix(-1 0 0 1 44 0)"' : ""}/>${text(label, 22, 21.5, 14, "#f4efe0")}`);
};
const trigger = (label: string, right: boolean) => {
  const d = "M17 1.500h15a3 3 0 0 1 3 3v23a3 3 0 0 1-3 3H8a5 5 0 0 1-5-5c0-10 3-24 14-24z";
  return wrap(label, 38, `<path d="${d}" fill="#1c2429" stroke="#9fb0b0" stroke-width="1.6"${right ? ' transform="matrix(-1 0 0 1 38 0)"' : ""}/>${text(label, 20 - (right ? 2 : 0), 22, 14, "#f4efe0")}`);
};
const stick = (label: string, press = false) => wrap(press ? `Appui ${label}` : `Stick ${label === "L" ? "gauche" : "droit"}`, 32, `${round("#12191d", "#9fb0b0")}<circle cx="16" cy="16" r="9" fill="#2b363b"/>${text(label, 16, 20.6, 13, "#f4efe0")}${press ? "" : '<path d="m16 .8 2.200 3h-4.400zM16 31.200l2.200-3h-4.400zM.8 16l3-2.200v4.400zM31.200 16l-3-2.200v4.400z" fill="#f4efe0"/>'}`);
const cross = (lit: string) => wrap("Croix directionnelle", 32, `<path d="M11.500 2h9v9.500H30v9h-9.500V30h-9v-9.500H2v-9h9.500z" fill="#1c2429" stroke="#9fb0b0" stroke-width="1.6" stroke-linejoin="round"/><path d="${lit}" fill="#f4efe0"/>`);
const SIDES = "m4.500 16 5-3.600v7.200zM27.500 16l-5-3.600v7.200z";

function button(index: number, family: Family): string {
  if (index < 4) {
    if (family === "playstation") {
      const [name, color, body] = SHAPES[index];
      return wrap(name, 32, `${round("#151b22", "#aab6c0")}<g fill="none" stroke="${color}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
    }
    if (family === "xbox") {
      const [name, color] = LETTERS[index];
      return wrap(name, 32, round("#12171a", color) + text(name, 16, 22, 17, color));
    }
    return wrap(PLAIN[index], 32, round("#e9e6dc", "#e9e6dc") + text(PLAIN[index], 16, 22, 17, "#15181a"));
  }
  const labels = { playstation: ["L1", "R1", "L2", "R2"], xbox: ["LB", "RB", "LT", "RT"], switch: ["L", "R", "ZL", "ZR"] }[family];
  if (index < 6) return bumper(labels[index - 4], index === 5);
  if (index < 8) return trigger(labels[index - 4], index === 7);
  if (index === 10 || index === 11) return stick(index === 10 ? "L" : "R", true);
  if (index >= 12 && index < 16) return cross(["M16 4.500l3.600 5h-7.200z", "M16 27.500l3.600-5h-7.200z", "m4.500 16 5-3.600v7.200z", "m27.500 16-5-3.600v7.200z"][index - 12]);
  return cap(`${index}`);
}
const cap = (label: string, name = label) => {
  const w = Math.max(32, 15 + [...label].length * 9.4);
  return wrap(name, w, `<rect x="1.200" y="1.200" width="${w - 2.4}" height="29.600" rx="6" fill="#0d1416"/><rect x="2.600" y="2" width="${w - 5.2}" height="24.500" rx="5" fill="#ece6d6"/>${text(label, w / 2, 20, [...label].length > 1 ? 13.5 : 17, "#10201f")}`);
};
const mouse = wrap("Souris", 32, '<rect x="7" y="2" width="18" height="28" rx="9" fill="#ece6d6"/><path d="M16 6.500v5.500" stroke="#10201f" stroke-width="2.600" stroke-linecap="round"/>');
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
