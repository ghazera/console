// Turns pads, keys and mice into what a hero wants to do, and into presses for the panels.
// Every action can be moved to another button; menus keep the console's own buttons.
import { controllers, correctedAxis } from "../../controllers";
import { button, cap, cross, familyOf, menuButtons, mouse, SIDES, seatPad, seatsFor, stick, type Icons, type Seat } from "../common/pads";
import { touch } from "../common/touch";
import { DT, idle, type Intent } from "./sim/state";

export const ACTIONS = {
  jump: "Sauter, planer", dodge: "Esquiver", use: "Agir", bag: "Sac", light: "Frapper", heavy: "Frapper fort, tirer", guard: "Se garder, tourner la pièce", aim: "Viser", sprint: "Courir",
  lock: "Fixer une cible", ping: "Montrer un lieu", crouch: "S’accroupir", back: "Objet précédent", next: "Objet suivant", map: "Carte", pause: "Pause",
} as const;
export type Action = keyof typeof ACTIONS;
export const ACTION_IDS = Object.keys(ACTIONS) as Action[];
type Way = "forward" | "backward" | "left" | "right";
export const WAYS: Record<Way, string> = { forward: "Avancer", backward: "Reculer", left: "Aller à gauche", right: "Aller à droite" };
export type KeyAction = Action | Way;
export interface Binds {
  pad: Record<Action, number>;
  keys: Record<KeyAction, string>;
}
export const DEFAULTS: Binds = {
  pad: { jump: 0, dodge: 1, use: 2, bag: 3, guard: 4, light: 5, aim: 6, heavy: 7, map: 8, pause: 9, sprint: 10, lock: 11, ping: 12, crouch: 13, back: 14, next: 15 },
  keys: {
    forward: "KeyW", backward: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", dodge: "KeyQ", use: "KeyE", bag: "Tab", light: "Mouse0", heavy: "Mouse2", guard: "KeyC", aim: "KeyV", sprint: "ShiftLeft",
    lock: "Mouse1", ping: "KeyT", crouch: "ControlLeft", back: "KeyZ", next: "KeyX", map: "KeyM", pause: "Escape",
  },
};
/** On a phone: a pad when there is one, otherwise fingers. */
export const placesFor = (count: number, swapped = false): Seat[] => {
  const seats = seatsFor(touch.on ? 1 : count, swapped);
  return touch.on && seats[0].kind !== "pad" ? [{ kind: "touch" }] : seats;
};
/** The second pair of hands on one keyboard: arrows and the number pad. */
const ARROWS: Record<Action, string[]> = {
  jump: ["Numpad0"], dodge: ["Numpad3"], use: ["Enter", "NumpadEnter"], bag: ["NumpadAdd"], light: ["ControlRight", "Numpad5"], heavy: ["Numpad6"], guard: ["Numpad4"], aim: ["Numpad9"], sprint: ["ShiftRight"],
  lock: ["NumpadMultiply"], ping: ["NumpadSubtract"], crouch: ["NumpadDecimal"], back: ["Numpad1"], next: ["Numpad2"], map: ["NumpadDivide"], pause: ["Escape"],
};
/** What a press means while a panel is open. */
export type Press = "up" | "down" | "left" | "right" | "ok" | "back" | "use" | "alt" | "prev" | "next" | "less" | "more" | "bag" | "map" | "pause";
const EDGES = ["jump", "dodge", "light", "crouch", "lock", "ping", "next", "back"] as const;
type Edge = (typeof EDGES)[number];
const ONCE: Press[] = ["ok", "back", "use", "alt", "prev", "next", "less", "more", "bag", "map", "pause"];
const WAYS4 = ["up", "down", "left", "right"] as const;

export class Hand {
  seat: Seat;
  binds: Binds;
  speed = 1;
  flip = false;
  /** Slower while aiming. */
  steady = false;
  /** A free point, for the map. */
  readonly drift = { x: 0, y: 0, zoom: 0 };
  /** Both sticks and the cross as they are, for the workshop; there the left stick chooses nothing. */
  readonly raw = { x: 0, y: 0, lookX: 0, lookY: 0, crossX: 0, crossY: 0 };
  shaping = false;
  /** Two people on one keyboard: each keeps to their side of it. */
  shared = false;
  private was = new Set<string>();
  private latched = new Set<Edge>();
  private pressed: Press[] = [];
  private now = idle();
  private pointer = { x: 0, y: 0 };
  private wheel = 0;
  private digit = -1;
  private rate = { x: 0, y: 0 };
  private sprint = false;
  private way = { at: "" as "" | (typeof WAYS4)[number], left: 0 };
  constructor(seat: Seat, binds: Binds) {
    this.seat = seat;
    this.binds = binds;
  }
  /** Whatever is held right now must be let go before it counts again. */
  reset() {
    this.latched.clear();
    this.pressed = [];
    this.now = idle();
    for (const k of [...EDGES, ...ONCE.map((p) => `p-${p}`), "g-bag", "g-map", "g-pause"]) this.was.add(k);
    this.pointer = { x: 0, y: 0 };
    this.wheel = 0;
    this.digit = -1;
    this.sprint = false;
    this.way = { at: "", left: 9 };
  }
  move(x: number, y: number) {
    this.pointer.x += x;
    this.pointer.y += y;
  }
  roll(by: number) {
    this.wheel += by;
  }
  type(code: string) {
    if (/^Digit[1-8]$/.test(code)) this.digit = Number(code[5]) - 1;
  }
  /** Once per frame; says whether the controller is still there. */
  sample(held: ReadonlySet<string>, dt: number): boolean {
    const n = (this.now = idle()), { seat, binds } = this;
    let down: (a: Action) => boolean, menu: (p: Press) => boolean, lx = 0, ly = 0, wx = 0, wy = 0;
    if (seat.kind === "keys") {
      const on = (...codes: string[]) => Number(codes.some((c) => held.has(c)));
      if (seat.hand === "mouse") {
        const { keys } = binds;
        down = (a) => held.has(keys[a]);
        n.mx = on(keys.right) - on(keys.left);
        n.my = on(keys.forward) - on(keys.backward);
        wx = n.mx || (this.shared ? 0 : on("ArrowRight") - on("ArrowLeft"));
        wy = n.my || (this.shared ? 0 : on("ArrowUp") - on("ArrowDown"));
        menu = (p) => !!{ ok: on("Space") || (this.shared ? 0 : on("Enter")), back: on("Escape", "Backspace"), use: on("KeyR"), alt: on("KeyG"), prev: on("KeyQ"), next: on("KeyE"), less: on("PageUp"), more: on("PageDown"), bag: on(keys.bag), map: on(keys.map), pause: 0 }[p as "ok"];
      } else {
        down = (a) => ARROWS[a].some((c) => held.has(c));
        n.my = on("ArrowUp") - on("ArrowDown");
        lx = (on("ArrowRight") - on("ArrowLeft")) * 0.72;
        ly = (on("Numpad8") ? -1 : 0) * 0.5 + (on("Numpad7") ? 0.5 : 0);
        wx = on("ArrowRight") - on("ArrowLeft");
        wy = n.my;
        menu = (p) => !!{ ok: on("Enter", "NumpadEnter"), back: on("Numpad3") || (this.shared ? 0 : on("Escape")), use: on("Numpad5"), alt: on("Numpad9"), prev: on("Numpad4"), next: on("Numpad6"), less: on("Numpad1"), more: on("Numpad2"), bag: on("NumpadAdd"), map: on("NumpadDivide"), pause: 0 }[p as "ok"];
      }
    } else if (seat.kind === "touch") {
      down = (a) => touch.held.has(a);
      // Panels are tapped where they stand.
      menu = () => false;
      n.mx = touch.x;
      n.my = touch.y;
      this.move(touch.dx * 3.4, touch.dy * 2.7);
    } else {
      const { pad, device } = seatPad(seat);
      if (!pad || !device) return false;
      const c = device.config, b = menuButtons(seat), hit = (i: number) => !!pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.35;
      down = (a) => hit(binds.pad[a]) || (a === "map" && hit(17)) || (a === "pause" && hit(16));
      menu = (p) => ({ ok: hit(b.confirm), back: hit(b.back), use: hit(2), alt: hit(3), prev: hit(4), next: hit(5), less: hit(6), more: hit(7), bag: false, map: hit(8) || hit(17), pause: false } as Record<string, boolean>)[p] ?? false;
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
      wx = Number(hit(15)) - Number(hit(14)) || (!this.shaping && Math.abs(n.mx) > 0.55 && Math.abs(n.mx) > Math.abs(n.my) ? Math.sign(n.mx) : 0);
      wy = Number(hit(12)) - Number(hit(13)) || (!this.shaping && Math.abs(n.my) > 0.55 && Math.abs(n.my) >= Math.abs(n.mx) ? Math.sign(n.my) : 0);
    }
    // One press of the stick runs until it is let go.
    if (seat.kind === "pad") {
      if (down("sprint")) this.sprint = true;
      if (Math.hypot(n.mx, n.my) < 0.35) this.sprint = false;
      n.run = this.sprint;
    } else n.run = seat.kind === "touch" ? touch.run : down("sprint");
    n.guard = down("guard");
    n.heavy = down("heavy");
    n.aim = down("aim");
    n.use = down("use");
    n.rise = down("jump");
    const edge = (name: string, on: boolean, then: () => void) => {
      if (on && !this.was.has(name)) then();
      if (on) this.was.add(name);
      else this.was.delete(name);
    };
    for (const e of EDGES) edge(e, down(e), () => this.latched.add(e));
    for (const p of ONCE) edge(`p-${p}`, menu(p), () => this.pressed.push(p));
    for (const p of ["bag", "map", "pause"] as const) edge(`g-${p}`, down(p), () => !this.pressed.includes(p) && this.pressed.push(p));
    if (seat.kind === "touch") touch.read();
    // Directions repeat, slowly at first.
    const to = wy > 0 ? "up" : wy < 0 ? "down" : wx > 0 ? "right" : wx < 0 ? "left" : "";
    if (to !== this.way.at) {
      const fresh = this.way.left < 8 || !to;
      this.way = { at: to, left: fresh ? 0.36 : 9 };
      if (to && fresh) this.pressed.push(to);
    } else if (to && (this.way.left -= dt) <= 0) {
      this.way.left = 0.095;
      this.pressed.push(to);
    }
    Object.assign(this.drift, { x: n.mx || lx, y: -n.my || ly, zoom: Number(menu("more")) - Number(menu("less")) });
    Object.assign(this.raw, { x: seat.kind === "pad" ? n.mx : 0, y: seat.kind === "pad" ? n.my : 0, lookX: lx, lookY: ly, crossX: wx, crossY: wy });
    const slow = this.steady ? 0.5 : 1;
    this.rate = { x: this.rate.x + (-lx * 3.3 * slow - this.rate.x) * 0.45, y: this.rate.y + (-ly * 2.1 * slow - this.rate.y) * 0.45 };
    return true;
  }
  /** One tick's worth of wishes. */
  take(): Intent {
    const flip = this.flip ? -1 : 1, slow = this.steady ? 0.6 : 1, i: Intent = { ...this.now, turn: this.rate.x * this.speed * DT - this.pointer.x * 0.0022 * this.speed * slow, tilt: (this.rate.y * this.speed * DT - this.pointer.y * 0.002 * this.speed * slow) * flip };
    this.pointer = { x: 0, y: 0 };
    for (const e of EDGES) i[e] = this.latched.has(e);
    this.latched.clear();
    if (Math.abs(this.wheel) >= 60) {
      i[this.wheel > 0 ? "next" : "back"] = true;
      this.wheel = 0;
    }
    i.pick = this.digit;
    this.digit = -1;
    return i;
  }
  /** What was pressed since last time, for panels and for opening them. */
  presses(): Press[] {
    const all = this.pressed;
    this.pressed = [];
    return all;
  }
  /** Lets the world's buttons rest while a panel has them. */
  hush() {
    this.latched.clear();
    this.pointer = { x: 0, y: 0 };
    this.wheel = 0;
    this.digit = -1;
    this.rate = { x: 0, y: 0 };
  }
  busy(held: ReadonlySet<string>) {
    if (this.seat.kind === "keys") return this.seat.hand === "arrows" ? Object.values(ARROWS).flat().some((c) => held.has(c)) : Object.values(this.binds.keys).some((c) => held.has(c));
    if (this.seat.kind === "touch") return touch.held.size > 0 || !!touch.x || !!touch.y;
    const { pad } = seatPad(this.seat);
    return !!pad && (pad.buttons.some((b) => b.pressed) || pad.axes.slice(0, 4).some((v) => Math.abs(v) > 0.5));
  }
}
/** Pads that nobody in the game holds, asking to come in. */
export function knocking(taken: Seat[]): Seat | null {
  for (const c of controllers.get().pads) {
    if (!c.connected || taken.some((s) => s.kind === "pad" && s.index === c.index && s.name === c.name)) continue;
    const seat: Seat = { kind: "pad", index: c.index, name: c.name }, { pad } = seatPad(seat);
    if (pad && [9, 16].some((i) => pad.buttons[i]?.pressed)) return seat;
  }
  return null;
}

// --- Drawings -----------------------------------------------------------------------------
let layout: ReadonlyMap<string, string> | null = null;
/** The letters printed on this very keyboard, when the system tells. */
void (navigator as unknown as { keyboard?: { getLayoutMap(): Promise<ReadonlyMap<string, string>> } }).keyboard?.getLayoutMap().then((m) => (layout = m), () => {});
const FRENCH: Record<string, string> = { KeyQ: "A", KeyW: "Z", KeyA: "Q", KeyZ: "W", KeyM: "M", Semicolon: "M" };
const NAMES: Record<string, string> = {
  Space: "Espace", Tab: "Tab", ShiftLeft: "Maj", ShiftRight: "Maj", ControlLeft: "Ctrl", ControlRight: "Ctrl", AltLeft: "Alt", Enter: "Entrée", NumpadEnter: "Entrée", Escape: "Échap", Backspace: "⌫", NumpadAdd: "+", NumpadSubtract: "−", NumpadMultiply: "×", NumpadDivide: "÷", NumpadDecimal: ".",
  ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", PageUp: "Pg ↑", PageDown: "Pg ↓",
};
const CLICKS: Record<string, string> = { Mouse0: "Clic gauche", Mouse1: "Clic molette", Mouse2: "Clic droit" };
const click = (code: string) => {
  const x = code === "Mouse0" ? "M8 11.500V11a8 8 0 0 1 8-8v8.500z" : code === "Mouse2" ? "M24 11.500V11a8 8 0 0 0-8-8v8.500z" : "M14 6h4v6h-4z";
  return `<span class="pad-key" role="img" aria-label="${CLICKS[code]}"><svg viewBox="0 0 32 32" style="width:1.9em" aria-hidden="true"><rect x="7" y="2" width="18" height="28" rx="9" fill="#ece6d6"/><path d="${x}" fill="#ef7a30"/></svg></span>`;
};
export function keyName(code: string) {
  if (code in NAMES) return NAMES[code];
  if (code.startsWith("Numpad")) return code.slice(6);
  if (code.startsWith("Digit")) return code.slice(5);
  return (layout?.get(code) ?? FRENCH[code] ?? code.replace(/^Key/, "")).toUpperCase();
}
export const keyGlyph = (code: string) => (code in CLICKS ? click(code) : cap(keyName(code)));
export type Part = Action | Press | "move" | "look" | "belt" | "zoom";
const PANEL_KEYS: Record<"mouse" | "arrows", Partial<Record<Press, string>>> = {
  mouse: { ok: "Space", back: "Escape", use: "KeyR", alt: "KeyG", prev: "KeyQ", next: "KeyE", less: "PageUp", more: "PageDown" },
  arrows: { ok: "NumpadEnter", back: "Numpad3", use: "Numpad5", alt: "Numpad9", prev: "Numpad4", next: "Numpad6", less: "Numpad1", more: "Numpad2" },
};
/** What fingers see on the glass: one plain drawing per command, 24 units wide. */
export const SIGNS: Partial<Record<Part, string>> = {
  light: '<path d="M8.200 15.800 20 4M5.600 13.200l5.200 5.200M7.800 16.200 4 20"/>', heavy: '<path d="M12 2.800v9.700M7.400 8.200l4.600 4.600 4.600-4.600M3.500 19.500h17M6.600 15.400l-2.200-1.700M17.400 15.400l2.200-1.700"/>',
  jump: '<path d="M12 16.500V4.500M6.800 9.600 12 4.400l5.200 5.200M6 20.500h12"/>', dodge: '<path d="m4.500 5.500 6.500 6.500-6.500 6.500M12.500 5.500 19 12l-6.500 6.500"/>', guard: '<path d="m12 3 7.500 2.800v5.700c0 4.700-3.200 7.900-7.500 9.500-4.300-1.600-7.500-4.800-7.500-9.500V5.800z"/>',
  use: '<path d="M8 13V5.700a1.500 1.500 0 0 1 3 0V11M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6.200a1.500 1.500 0 0 1 3 0v8.300c0 4-2.300 6.500-5.700 6.500-2.600 0-4-1.200-5.300-3.400l-2.100-3.600c-.8-1.500 1.200-2.700 2.200-1.400L8 14.800"/>',
  aim: '<circle cx="12" cy="12" r="6"/><path d="M12 2.800v5M12 16.200v5M2.800 12h5M16.200 12h5"/>', lock: '<path d="M4 8.500V4h4.500M15.500 4H20v4.500M20 15.500V20h-4.500M8.500 20H4v-4.500"/><circle cx="12" cy="12" r="1.600"/>', crouch: '<path d="m6 8.500 6 6 6-6M6 19.500h12"/>',
  bag: '<path d="M6 10a6 6 0 0 1 12 0v10.500H6zM9.500 4.500v-1.500h5v1.500M9 14.500h6"/>', map: '<path d="m3.800 6.500 5.400-2.500 5.600 2.500L20.200 4v13.500l-5.400 2.500-5.600-2.500L3.800 20zM9.200 4v13.500M14.800 6.500V20"/>', pause: '<path d="M8.500 5v14M15.500 5v14"/>',
  move: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.200"/>', sprint: '<circle cx="12" cy="14.500" r="6.500"/><path d="m8.500 5.500 3.500-3 3.500 3"/><circle cx="12" cy="11.500" r="2"/>', look: '<path d="M3 12h18M6.500 8.500 3 12l3.500 3.500M17.500 8.500 21 12l-3.500 3.500"/>', belt: '<path d="M2.500 8.500h19v7h-19zM8.800 8.500v7M15.200 8.500v7"/>',
};
/** The drawing of one command, as markup. `panel` asks for what it does inside panels. */
export function glyph(seat: Seat, part: Part, binds: Binds, icons: Icons = "auto", panel = false): string {
  // Inside panels the words themselves are pressed.
  if (seat.kind === "touch") return !panel && SIGNS[part] ? `<span class="pad-key mono-touched" role="img" aria-label="${part in ACTIONS ? ACTIONS[part as Action] : ""}"><svg viewBox="0 0 24 24" aria-hidden="true">${SIGNS[part]}</svg></span>` : "";
  if (seat.kind === "keys") {
    if (part === "move") return seat.hand === "mouse" ? cap(["forward", "left", "backward", "right"].map((k) => keyName(binds.keys[k as Way])).join("")) : cap("↑ ↓");
    if (part === "look") return seat.hand === "mouse" ? mouse : cap("← →");
    if (part === "belt") return seat.hand === "mouse" ? cap("1–8") : cap("1 2");
    if (part === "zoom") return `${keyGlyph(PANEL_KEYS[seat.hand].less!)}${keyGlyph(PANEL_KEYS[seat.hand].more!)}`;
    if (part === "left" || part === "right") return cap("← →");
    if (part === "up" || part === "down") return cap("↑ ↓");
    if (panel || !(part in ACTIONS)) return keyGlyph(PANEL_KEYS[seat.hand][part as Press] ?? (seat.hand === "mouse" ? binds.keys[part as Action] : ARROWS[part as Action]?.[0]) ?? "Enter");
    return keyGlyph(seat.hand === "mouse" ? binds.keys[part as Action] : ARROWS[part as Action][0]);
  }
  const family = familyOf(seat, icons), b = menuButtons(seat);
  if (part === "left" || part === "right") return cross(SIDES);
  if (part === "up" || part === "down") return cross("m16 4.500-3.600 5h7.200zM16 27.500l-3.600-5h7.200z");
  if (part === "move" || part === "look") return stick(part === "move" ? "L" : "R");
  if (part === "belt") return cross(SIDES);
  if (part === "zoom") return button(6, family) + button(7, family);
  const fixed: Partial<Record<Part, number>> = { ok: b.confirm, back: b.back, use: 2, alt: 3, prev: 4, next: 5, less: 6, more: 7 };
  if (panel || !(part in ACTIONS)) return button(fixed[part] ?? binds.pad[part as Action] ?? 0, family);
  const i = binds.pad[part as Action];
  if (i === 8 || i === 9) return cap({ playstation: ["Share", "Options"], xbox: ["Affichage", "Menu"], switch: ["−", "+"] }[family][i - 8]);
  return button(i, family);
}
