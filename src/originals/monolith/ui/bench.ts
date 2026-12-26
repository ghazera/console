// The workshop, for one player: which part is held, what was done, and how to undo it.
// It knows nothing of the picture: the view tells where the handles are on the screen.
import { DYES, DYE_IDS, FACES, MARKS, PARTS, PART_IDS, PICKS, stranger, SWATCHES, whole, type DyeId, type Look, type MarkId, type PartId, type PickId } from "../data/looks";
import type { Press } from "../input";

export const TABS = { body: "Corps", face: "Visage", hair: "Cheveux", skin: "Peau", wear: "Tenue", dyes: "Couleurs", faces: "Modèles" } as const;
export type BenchTab = keyof typeof TABS;
export const BENCH_TABS = Object.keys(TABS) as BenchTab[];
export type Row = { kind: "pick"; id: PickId; name: string } | { kind: "dye"; id: DyeId; name: string } | { kind: "mark"; id: MarkId; name: string } | { kind: "face"; at: number; name: string } | { kind: "name" | "dice"; name: string };
const pick = (id: PickId, name: string): Row => ({ kind: "pick", id, name }), dyed = (id: DyeId): Row => ({ kind: "dye", id, name: DYES[id] }), mark = (id: MarkId): Row => ({ kind: "mark", id, name: MARKS[id] });
export const ROWS: Record<Exclude<BenchTab, "body" | "face">, Row[]> = {
  hair: [pick("hair", "Coupe"), dyed("hair"), dyed("brow"), pick("beard", "Barbe"), { ...dyed("beard"), name: "Teinte" }],
  skin: [dyed("skin"), dyed("iris"), mark("freckles"), mark("blush"), mark("lipstick"), dyed("lips"), mark("age"), pick("scar", "Cicatrice"), pick("paint", "Peinture"), { ...dyed("paint"), name: "Teinte" }],
  wear: [pick("suit", "Dessus"), pick("motif", "Motif"), pick("hat", "Coiffe"), pick("glasses", "Lunettes"), pick("rings", "Boucles")],
  dyes: (["coat", "trim", "trousers", "boots", "gloves", "bag", "hat"] as const).map(dyed),
  faces: [{ kind: "name", name: "Nom" }, { kind: "dice", name: "Hasard" }, ...FACES.map((f, at): Row => ({ kind: "face", at, name: f.name }))],
};
export const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈÊÇ-' "];
const ACROSS = 8;

// --- The field of colours: hue from left to right with greys at the end, light from below. ------
export function fieldColour(u: number, v: number): string {
  const grey = u > 0.93, h = (u / 0.93) * 360, l = 0.06 + v * 0.88, s = grey ? 0.03 : 0.66 - Math.abs(l - 0.5) * 0.35, a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
export function fieldPlace(hex: string): [number, number] {
  const c = Number.parseInt(hex.slice(1), 16), r = (c >> 16) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  if (d < 0.05) return [0.97, Math.min(1, Math.max(0, (l - 0.06) / 0.88))];
  const h = hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h / 6) * 0.93, Math.min(1, Math.max(0, (l - 0.06) / 0.88))];
}

export interface Spot {
  x: number;
  y: number;
}
export type Click = "move" | "tab" | "pick" | "ok" | "no" | "drop" | "clay";
export class Bench {
  look: Look;
  tab: BenchTab = "body";
  /** Row held in each tab; parts are held by name. */
  private rowAt: Partial<Record<BenchTab, number>> = {};
  part: Record<"body" | "face", PartId> = { body: "size", face: "nose" };
  /** On a keyboard, directions shape the part instead of choosing another. */
  grabbed = false;
  ready = false;
  /** Letters being written, and the one under the finger. */
  typing: { text: string; at: number } | null = null;
  /** Where the cursor of a colour is, while it is being chosen freely. */
  field: { id: DyeId; u: number; v: number } | null = null;
  /** Counts whatever deserves a turn of the body. */
  twirl = 0;
  /** Handles on the screen, told by the view. */
  spots = new Map<PartId, Spot>();
  private past: string[] = [];
  private ahead: string[] = [];
  private stroke = 0;
  private before = "";
  private notify: (saved: boolean) => void;
  private sound: (c: Click) => void;
  private dice: () => number;
  constructor(look: Look, notify: (saved: boolean) => void, sound: (c: Click) => void = () => {}, dice: () => number = Math.random) {
    this.look = whole(look);
    this.notify = notify;
    this.sound = sound;
    this.dice = dice;
  }
  get modelling() {
    return this.tab === "body" || this.tab === "face";
  }
  get rows(): Row[] {
    return this.tab === "body" || this.tab === "face" ? [] : ROWS[this.tab];
  }
  get row() {
    return this.rowAt[this.tab] ?? 0;
  }
  get held(): Row | null {
    return this.rows[this.row] ?? null;
  }
  get parts(): PartId[] {
    return PART_IDS.filter((id) => PARTS[id].set === this.tab);
  }
  /** What the camera should look at. */
  get focus(): string {
    if (this.tab === "body") return "body";
    if (this.tab === "face") return "face";
    const r = this.held;
    if (this.tab === "hair") return "head";
    if (this.tab === "skin") return "face";
    if (this.tab === "faces") return "body";
    if (r?.kind === "pick") return ["hat", "glasses", "rings"].includes(r.id) ? "head" : "body";
    return r?.kind === "dye" ? { boots: "feet", hat: "head", gloves: "waist", trousers: "waist", bag: "back" }[r.id as string] ?? "chest" : "body";
  }
  // --- Memory ------------------------------------------------------------------------------------
  private keep() {
    this.past.push(this.before || JSON.stringify(this.look));
    if (this.past.length > 60) this.past.shift();
    this.ahead = [];
    this.before = "";
  }
  private change(next: Look, saved = true) {
    this.look = next;
    this.notify(saved);
  }
  /** One step that can be undone. */
  private set(part: Partial<Look>) {
    this.keep();
    this.change({ ...this.look, ...part });
  }
  undo(back = true) {
    const [from, to] = back ? [this.past, this.ahead] : [this.ahead, this.past], was = from.pop();
    if (!was) return this.sound("no");
    to.push(JSON.stringify(this.look));
    this.field = null;
    this.sound("pick");
    this.change(JSON.parse(was) as Look);
  }
  // --- Choosing -----------------------------------------------------------------------------------
  go(tab: BenchTab) {
    if (tab === this.tab) return;
    this.settle();
    this.tab = tab;
    this.grabbed = false;
    this.field = null;
    this.typing = null;
    this.sound("tab");
    this.notify(false);
  }
  take(part: PartId) {
    this.settle();
    if (this.tab === "body" || this.tab === "face") this.part[this.tab] = part;
    this.sound("move");
    this.notify(false);
  }
  /** The next handle in a direction, as they lie on the screen. */
  private seek(dx: number, dy: number) {
    const now = this.part[this.tab as "body" | "face"], from = this.spots.get(now);
    if (!from) return this.step(dy > 0 || dx > 0 ? 1 : -1);
    let best: PartId | null = null, least = Infinity;
    for (const id of this.parts) {
      const s = this.spots.get(id);
      if (!s || id === now) continue;
      const x = s.x - from.x, y = s.y - from.y, on = x * dx + y * dy, side = Math.abs(x * dy - y * dx);
      if (on < 4 || side > on * 2.4) continue;
      const cost = on + side * 1.7;
      if (cost < least) [best, least] = [id, cost];
    }
    if (best) this.take(best);
    else this.sound("no");
  }
  private step(by: number) {
    const list = this.parts, i = list.indexOf(this.part[this.tab as "body" | "face"]);
    this.take(list[(i + by + list.length) % list.length]);
  }
  hold(row: number) {
    const n = this.rows.length;
    this.settle();
    this.rowAt[this.tab] = ((row % n) + n) % n;
    this.field = null;
    this.sound("move");
    this.notify(false);
  }
  turn(r: Row, by: number, to?: number) {
    const { look } = this;
    if (r.kind === "pick") {
      const n = PICKS[r.id].length, at = to ?? (look.pick[r.id] + by + n) % n;
      if (at === look.pick[r.id]) return;
      this.set({ pick: { ...look.pick, [r.id]: at } });
      if (r.id === "suit" || r.id === "motif") this.twirl++;
    } else if (r.kind === "dye") {
      const own = r.id === "brow" || r.id === "beard", list = own ? ["", ...SWATCHES[r.id]] : SWATCHES[r.id], i = list.indexOf(look.dye[r.id]), at = to ?? (i < 0 ? (by > 0 ? 0 : list.length - 1) : (i + by + list.length) % list.length);
      this.field = null;
      this.set({ dye: { ...look.dye, [r.id]: list[at] } });
    } else if (r.kind === "mark") {
      const v = Math.round(Math.min(1, Math.max(0, to ?? look.mark[r.id] + by * 0.1)) * 100) / 100;
      if (v === look.mark[r.id]) return this.sound("no");
      this.set({ mark: { ...look.mark, [r.id]: v } });
    } else return;
    this.sound("pick");
  }
  /** Puts on a whole face, keeping the name. */
  become(at: number) {
    this.set({ ...whole(FACES[at]), name: this.look.name });
    this.twirl++;
    this.sound("ok");
  }
  /** Chance decides, but only of what this page is about. */
  roll() {
    const s = stranger(this.dice, this.look.name), { look, tab } = this;
    this.field = null;
    if (tab === "faces") this.set(s);
    else if (this.modelling) this.set({ form: { ...look.form, ...Object.fromEntries(this.parts.map((id) => [id, s.form[id] ?? [0, 0]])) } });
    else {
      const next = { pick: { ...look.pick }, dye: { ...look.dye }, mark: { ...look.mark } };
      for (const r of this.rows) {
        if (r.kind === "pick") next.pick[r.id] = s.pick[r.id];
        else if (r.kind === "dye") next.dye[r.id] = s.dye[r.id];
        else if (r.kind === "mark") next.mark[r.id] = s.mark[r.id];
      }
      this.set(next);
    }
    if (tab !== "face" && tab !== "skin") this.twirl++;
    this.sound("ok");
  }
  /** Back to how it was first drawn. */
  clear() {
    const { look } = this;
    if (this.modelling) {
      const id = this.part[this.tab as "body" | "face"];
      if (!look.form[id]) return this.sound("no");
      const form = { ...look.form };
      delete form[id];
      this.set({ form });
      return this.sound("drop");
    }
    const r = this.held;
    if (r?.kind === "pick" || r?.kind === "mark") this.turn(r, 0, 0);
    else if (r?.kind === "dye") this.turn(r, 0, 0);
  }
  // --- Shaping ------------------------------------------------------------------------------------
  /** A pull on whatever is held: `x` aside, `y` up, once per frame. */
  push(x: number, y: number, dt: number) {
    const size = Math.hypot(x, y);
    if (this.ready || this.typing) return;
    if (size < 0.02) {
      if (this.stroke && (this.stroke -= dt) <= 0) this.settle();
      return;
    }
    const rate = 0.35 + 0.85 * size;
    if (this.modelling) {
      const id = this.part[this.tab as "body" | "face"], [a, b] = this.look.form[id] ?? [0, 0];
      this.shape(id, a + x * rate * dt, b + y * rate * dt);
    } else if (this.held?.kind === "dye") {
      const id = this.held.id, f = this.field?.id === id ? this.field : { id, ...this.cursor(id) };
      this.paint(id, f.u + x * rate * dt * 0.55, f.v + y * rate * dt * 0.55);
    } else if (this.held?.kind === "mark" && Math.abs(x) > 0.1) {
      const id = this.held.id;
      this.begin();
      this.change({ ...this.look, mark: { ...this.look.mark, [id]: Math.min(1, Math.max(0, this.look.mark[id] + x * rate * dt * 0.8)) } }, false);
    }
  }
  private begin() {
    if (!this.stroke) this.before = JSON.stringify(this.look);
    this.stroke = 0.16;
  }
  shape(id: PartId, x: number, y: number) {
    const was = this.look.form[id] ?? [0, 0], to = (v: number) => Math.min(1, Math.max(-1, v)), next: [number, number] = [to(x), to(y)];
    this.begin();
    // A small click when a part is as it was made.
    if ((was[0] < 0) !== (next[0] < 0) || (was[1] < 0) !== (next[1] < 0)) this.sound("move");
    this.sound("clay");
    this.change({ ...this.look, form: { ...this.look.form, [id]: next } }, false);
  }
  cursor(id: DyeId) {
    const [u, v] = fieldPlace(this.look.dye[id] || this.look.dye.hair);
    return { u, v };
  }
  paint(id: DyeId, u: number, v: number) {
    this.begin();
    this.field = { id, u: Math.min(1, Math.max(0, u)), v: Math.min(1, Math.max(0, v)) };
    this.change({ ...this.look, dye: { ...this.look.dye, [id]: fieldColour(this.field.u, this.field.v) } }, false);
  }
  /** The end of a stroke: it becomes one step to undo, and is written down. */
  settle() {
    if (!this.stroke) return;
    this.stroke = 0;
    this.keep();
    this.change(whole(this.look));
  }
  // --- Names -----------------------------------------------------------------------------------------
  write(letter: string) {
    if (!this.typing) return;
    if (letter === "\b") this.typing.text = this.typing.text.slice(0, -1);
    else if (this.typing.text.length < 12) this.typing.text += this.typing.text && !/[ '-]$/.test(this.typing.text) ? letter.toLowerCase() : letter.toUpperCase();
    this.sound("move");
    this.notify(false);
  }
  named(keep: boolean) {
    const t = this.typing;
    this.typing = null;
    if (keep && t?.text.trim()) this.set({ name: t.text.trim() });
    this.sound(keep ? "ok" : "drop");
    this.notify(keep);
  }
  private letters(p: Press) {
    const t = this.typing!, n = LETTERS.length, move = { left: -1, right: 1, up: -ACROSS, down: ACROSS }[p as string];
    if (move) {
      t.at = Math.abs(move) === 1 ? (t.at + move + n) % n : t.at + move < 0 || t.at + move >= n ? t.at : t.at + move;
      this.sound("move");
      this.notify(false);
    } else if (p === "ok") this.write(LETTERS[t.at]);
    else if (p === "use" || p === "less") this.write("\b");
    else if (p === "alt" || p === "pause") this.named(true);
    else if (p === "back") this.named(false);
  }
  // --- Buttons ------------------------------------------------------------------------------------------
  press(p: Press) {
    if (this.typing) return this.letters(p);
    if (this.ready) {
      if (p === "ok" || p === "back") {
        this.ready = false;
        this.sound("tab");
        this.notify(false);
      }
      return;
    }
    const tabs = BENCH_TABS, at = tabs.indexOf(this.tab), r = this.held;
    if (p === "prev" || p === "next") return this.go(tabs[(at + (p === "next" ? 1 : -1) + tabs.length) % tabs.length]);
    if (p === "less" || p === "more") return this.undo(p === "less");
    if (p === "use") return this.roll();
    if (p === "alt") return this.clear();
    if (p === "back" && this.grabbed) {
      this.grabbed = false;
      return this.notify(false);
    }
    if (p === "back" || p === "pause") {
      this.settle();
      this.ready = true;
      this.sound("ok");
      return this.notify(true);
    }
    if (p === "ok") {
      if (r?.kind === "face") return this.become(r.at);
      if (r?.kind === "dice") return this.roll();
      if (r?.kind === "name") {
        this.typing = { text: this.look.name, at: 0 };
        this.sound("tab");
        return this.notify(false);
      }
      if (r?.kind === "pick") return this.turn(r, 1);
      this.grabbed = !this.grabbed;
      this.sound("tab");
      return this.notify(false);
    }
    if (this.grabbed) return;
    if (this.modelling) {
      if (p === "left" || p === "right") this.seek(p === "right" ? 1 : -1, 0);
      else if (p === "up" || p === "down") this.seek(0, p === "down" ? 1 : -1);
      return;
    }
    if (p === "up" || p === "down") this.hold(this.row + (p === "down" ? 1 : -1));
    else if (r && (p === "left" || p === "right")) this.turn(r, p === "right" ? 1 : -1);
  }
}
/** Every choice there is, for whoever counts. */
export const CHOICES = { parts: PART_IDS.length, dyes: DYE_IDS.length };
