// One player's panel: which page is open, where the cursor stands, and what each button
// does there. No drawing here, and no knowledge of the other half.
import { CREATURES, SPECIES, type Species } from "../data/creatures";
import { item, ITEM_IDS, type ItemId, type Slot } from "../data/items";
import { GIFTS, LINES, type TraceId } from "../data/lore";
import { ASKS } from "../data/asks";
import { plateOf, sign, type PlateId, type SignId } from "../data/signs";
import { blankOf, choose as sense, metSigns, sureAsk, turnAsk } from "../sim/story";
import { piece, PIECES, PIECE_IDS, TABS, type PieceId } from "../data/pieces";
import { RECIPES, type Bench, type Cost, type Recipe } from "../data/recipes";
import type { Press } from "../input";
import { affords, besideOf, count, hand, moveSame, sort, split, strip, swap, toss, wear } from "../sim/bag";
import { BENCH_NAME, craft, moveAll, recipesFor, whyNot } from "../sim/craft";
import { choosePiece } from "../sim/hero";
import { BELT, CHART, emit, type Built, type Hero, type Slots, type World } from "../sim/state";
import { eat } from "../sim/survival";
import { placeAt, storeAt } from "../sim/tame";
import { RIGS } from "../sim/rigs";
import { WARDEN_KINDS, WARDENS, type WardenKind } from "../sim/wardens";
import { hypot } from "../world/noise";
import type { Picture } from "./icons";

export type Tab = "build" | "bag" | "craft" | "map" | "journal" | "plate" | "ask";
export const TAB_NAMES: Record<Tab, string> = { build: "Plans", bag: "Sac", craft: "Fabriquer", map: "Carte", journal: "Journal", plate: "Inscription", ask: "" };
export const SECTIONS = ["Objectif", "Signes", "Traces", "Savoir", "Époques", "Bestiaire", "Ressources"] as const;
export type Section = (typeof SECTIONS)[number];
/** Pages with something to walk through. */
const DEEP: Section[] = ["Signes", "Traces", "Bestiaire", "Ressources"];
/** Anything with a lid: a chest, the bags of an animal, the back of a cart. */
export interface Coffer {
  id: number;
  store: Slots | null;
  open: boolean;
  x: number;
  z: number;
  title: string;
}
export type Where = "chest" | "bag" | "body" | "head" | "back";
export interface Cell {
  key: string;
  picture: Picture;
  name: string;
  dim: boolean;
  /** Known at all? Otherwise only a shape. */
  known: boolean;
}
export interface Group {
  title: string;
  note?: string;
  cells: Cell[];
}
export const WIDE = 8, TILES = 6;
const GEAR: Slot[] = ["head", "body", "back"];
export class Desk {
  open = false;
  tab: Tab = "bag";
  /** Page of the journal, and whether the cursor went in. */
  section = 0;
  /** The wall being read, and the sign under the cursor. */
  plate: PlateId | null = null;
  sign = 0;
  inside = false;
  chest: Coffer | null = null;
  bench: Built | null = null;
  /** The stack in the air. */
  lifted: { where: Where; i: number } | null = null;
  at: { where: Where; i: number } = { where: "bag", i: 0 };
  readonly spot: Record<string, number> = { craft: 0, build: 0, bestiary: 0, traces: 0, items: 0, signs: 0 };
  /** Traces are kept in the order they were found; the page opens on the last. */
  private count = 0;
  readonly map = { x: 0, z: 0, zoom: 1.2 };
  readonly hero: Hero;
  readonly world: World;
  /** Told of every sound worth making. */
  sound: (name: "move" | "open" | "close" | "tab" | "pick" | "drop" | "no") => void = () => {};
  private version = 0;
  private stir = 0;
  private listeners = new Set<() => void>();
  constructor(world: World, hero: Hero) {
    this.world = world;
    this.hero = hero;
  }
  get = () => this.version;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  touch() {
    this.version++;
    this.listeners.forEach((fn) => fn());
  }
  get tabs(): Tab[] {
    return this.tab === "plate" || this.tab === "ask" ? [this.tab] : this.chest ? ["bag"] : ["bag", "craft", "build", "map", "journal"];
  }
  show(tab: Tab) {
    const { hero: h } = this;
    if (!this.open) this.sound("open");
    this.open = true;
    h.busy = true;
    this.tab = tab;
    this.lifted = null;
    if (tab === "map") Object.assign(this.map, { x: h.x, z: h.z });
    this.touch();
  }
  close() {
    if (!this.open) return;
    const { hero: h } = this;
    if (this.chest) {
      this.chest.open = this.world.heroes.some((o) => o !== h && o.here && o.busy && o.at === this.chest!.id);
      emit(this.world, "chest", this.chest, h.id, 0.4);
    }
    this.open = false;
    if (this.at.where === "chest") this.at = { where: "bag", i: 0 };
    this.chest = this.bench = this.lifted = null;
    if (this.tab === "plate" || this.tab === "ask") this.tab = "bag";
    h.reading = null;
    h.busy = false;
    h.at = -1;
    this.sound("close");
    this.touch();
  }
  /** Follows what the world asks for: a chest opened, a bench used, a hero knocked down. */
  tick(dt: number, drift: { x: number; y: number; zoom: number }) {
    const { hero: h, world: w } = this;
    if (h.reading && !this.open) {
      if (h.reading.kind === "plate") {
        this.plate = h.reading.id;
        // Straight to the first word without a sense.
        this.sign = Math.max(0, plateOf(this.plate).findIndex((id) => h.lexicon[id] === undefined));
      }
      this.show(h.reading.kind);
    } else if (h.busy && !this.open && h.at !== -1) {
      const p = w.pieces.get(h.at), store = storeAt(w, h.at), where = placeAt(w, h.at);
      if (store && where) {
        const id = h.at, beast = w.beasts.find((b) => b.id === -10 - id), rig = w.rigs.find((r) => r.id === -10 - id);
        this.chest = p ? Object.assign(p, { title: piece(p.piece).name }) : { id, store, open: true, get x() { return where.x; }, get z() { return where.z; }, title: beast?.pet?.name ?? (rig ? RIGS[rig.kind].name : "") };
        this.at = { where: store.some(Boolean) ? "chest" : "bag", i: 0 };
        this.show("bag");
      } else if (p) {
        this.bench = p;
        this.show("craft");
        this.spot.craft = Math.max(0, this.flat(this.crafts()).findIndex((c) => RECIPES[Number(c.key)].at === p.piece));
      }
    }
    if (!this.open) return;
    if ((this.tab === "plate" || this.tab === "ask") && !h.reading) return this.close();
    const p = this.chest ?? this.bench;
    if (["down", "dead"].includes(h.state) || (p && (!placeAt(w, p.id) || hypot(p.x - h.x, p.z - h.z) > 5))) return this.close();
    if (this.tab === "map") {
      const v = 620 / this.map.zoom;
      this.map.x = Math.max(-440, Math.min(440, this.map.x + drift.x * v * dt));
      this.map.z = Math.max(CHART.z + 30, Math.min(CHART.z + CHART.h * CHART.cell - 30, this.map.z + drift.y * v * dt));
      this.map.zoom = Math.max(0.45, Math.min(4, this.map.zoom * (1 + drift.zoom * dt * 1.6)));
    }
    if ((this.stir -= dt) <= 0) {
      this.stir = 0.2;
      this.touch();
    }
  }
  press(p: Press) {
    if (p === "back" || p === "bag") {
      if (this.lifted) {
        this.lifted = null;
        return this.touch();
      }
      if (p === "back" && this.tab === "journal" && this.inside) {
        this.inside = false;
        return this.touch();
      }
      return this.close();
    }
    if (p === "map" && (this.tab === "plate" || this.tab === "ask")) return;
    if (p === "map") return this.tab === "map" ? this.close() : this.chest ? undefined : this.show("map");
    if (p === "prev" || p === "next") {
      const { tabs } = this, i = tabs.indexOf(this.tab) + (p === "next" ? 1 : -1);
      if (tabs.length < 2) return;
      this.sound("tab");
      return this.show(tabs[(i + tabs.length) % tabs.length]);
    }
    if (this.tab === "bag") this.inBag(p);
    else if (this.tab === "map") this.onMap(p);
    else if (this.tab === "journal") this.inJournal(p);
    else if (this.tab === "plate") this.onPlate(p);
    else if (this.tab === "ask") this.onAsk(p);
    else {
      const craftable = this.tab === "craft", groups = craftable ? this.crafts() : this.plans(), key = craftable ? "craft" : "build";
      if (p === "ok" || (p === "use" && craftable)) {
        const c = this.flat(groups)[this.spot[key]];
        if (c) this.choose(c, p === "use" ? 5 : 1);
      } else this.walk(groups, key, p);
    }
    this.touch();
  }
  choose(c: Cell, times = 1) {
    const { world: w, hero: h } = this;
    if (this.tab === "craft") {
      for (let i = 0; i < times; i++) if (!craft(w, h, RECIPES[Number(c.key)])) {
        if (!i) this.sound("no");
        break;
      }
      return;
    }
    choosePiece(h, c.key as PieceId);
    let i = h.bag.findIndex((s) => s && item(s.id).build);
    if (i < 0) {
      this.sound("no");
      return emit(w, "nope", h, h.id, 1, "Il faut un marteau");
    }
    if (i >= BELT) {
      swap(h.bag, i, h.bag, h.held);
      i = h.held;
    }
    h.held = i;
    this.close();
  }

  /** What a mouse does: point at a tile, open a page, push the map about. */
  aim(key: string, i: number) {
    this.spot[key] = i;
    if (this.tab === "journal") this.inside = true;
    this.touch();
  }
  turnTo(section: number) {
    this.section = section;
    this.inside = this.deep;
    this.touch();
  }
  slide(dx: number, dy: number) {
    this.map.x -= dx / this.map.zoom;
    this.map.z -= dy / this.map.zoom;
  }
  scale(by: number) {
    this.map.zoom = Math.max(0.45, Math.min(4, this.map.zoom * by));
  }

  // --- Grids of tiles ------------------------------------------------------------------------------
  flat = (groups: Group[]) => groups.flatMap((g) => g.cells);
  /** Moves over rows of tiles, whatever the length of each group. */
  private walk(groups: Group[], key: string, p: Press) {
    const rows: number[][] = [];
    let n = 0;
    for (const g of groups) for (let i = 0; i < g.cells.length; i += TILES) rows.push(Array.from({ length: Math.min(TILES, g.cells.length - i) }, () => n++));
    if (!n) return;
    const now = Math.min(n - 1, this.spot[key]), r = rows.findIndex((o) => o.includes(now)), c = rows[r].indexOf(now);
    let to = now;
    if (p === "left") to = Math.max(0, now - 1);
    else if (p === "right") to = Math.min(n - 1, now + 1);
    else if (p === "up" && r > 0) to = rows[r - 1][Math.min(c, rows[r - 1].length - 1)];
    else if (p === "down" && r < rows.length - 1) to = rows[r + 1][Math.min(c, rows[r + 1].length - 1)];
    if (to !== now) this.sound("move");
    this.spot[key] = to;
  }
  crafts(): Group[] {
    const { world: w, hero: h } = this, open = recipesFor(w);
    return (["hand", "bench", "forge", "cauldron"] as Bench[]).map((at) => ({
      title: BENCH_NAME[at], cells: open.filter((r) => r.at === at).map((r) => ({ key: String(RECIPES.indexOf(r)), picture: `i-${r.out}` as Picture, name: item(r.out).name, dim: !!whyNot(w, h, r), known: true })),
    })).filter((g) => g.cells.length);
  }
  plans(): Group[] {
    const { world: w, hero: h } = this, free = w.rules.mode === "creative";
    return TABS.map((tab) => ({
      title: tab, cells: PIECE_IDS.filter((id) => PIECES[id].tab === tab && (free || (Object.keys(PIECES[id].cost) as ItemId[]).some((k) => w.known.has(k)))).map((id) => ({ key: id, picture: `p-${id}` as Picture, name: piece(id).name, dim: !free && !affords(h.bag, piece(id).cost), known: true })),
    })).filter((g) => g.cells.length);
  }
  recipe(): Recipe | null {
    const c = this.flat(this.crafts())[this.spot.craft];
    return c ? RECIPES[Number(c.key)] : null;
  }
  plan(): PieceId | null {
    const c = this.flat(this.plans())[this.spot.build];
    return c ? (c.key as PieceId) : null;
  }
  why = (r: Recipe) => whyNot(this.world, this.hero, r);
  costs = (cost: Cost) => (Object.entries(cost) as [ItemId, number][]).map(([id, n]) => ({ id, n, has: count(this.hero.bag, id) }));

  // --- The bag -------------------------------------------------------------------------------------
  slotsOf(where: Where): Slots {
    return where === "chest" ? this.chest!.store! : this.hero.bag;
  }
  stackAt(o: { where: Where; i: number }) {
    return o.where === "chest" || o.where === "bag" ? this.slotsOf(o.where)[o.i] : this.hero.gear[o.where];
  }
  beside = () => besideOf(this.world, this.hero);
  point(where: Where, i: number) {
    if (this.at.where === where && this.at.i === i) return;
    this.at = { where, i };
    this.touch();
  }
  private inBag(p: Press) {
    const { at, hero: h, world: w } = this, s = this.stackAt(at);
    switch (p) {
      case "up": case "down": case "left": case "right": {
        this.sound("move");
        this.at = this.step(p);
        return;
      }
      case "ok": {
        if (at.where !== "chest" && at.where !== "bag") return strip(w, h, at.where);
        if (this.lifted) {
          const from = this.lifted;
          swap(this.slotsOf(from.where), from.i, this.slotsOf(at.where), at.i);
          this.lifted = null;
          return this.sound("drop");
        }
        if (!s) return;
        if (this.chest) return this.send(at.where, at.i);
        this.lifted = { ...at };
        return this.sound("pick");
      }
      case "use":
        if (this.chest) {
          if (at.where === "chest") moveAll(this.chest, h);
          else moveSame(h.bag, this.chest.store!, false, BELT);
          return this.sound("drop");
        }
        return this.employ(at);
      case "alt":
        if (this.chest) {
          if (s) this.lifted = { ...at };
          return this.sound("pick");
        }
        if (at.where !== "bag" || !s) return;
        if (this.beside()) hand(w, h, at.i);
        else toss(w, h, h.bag, at.i);
        return;
      case "less":
        if (at.where === "bag" && split(h, at.i)) this.sound("pick");
        return;
      case "more":
        sort(h);
        return this.sound("drop");
    }
  }
  private send(where: Where, i: number) {
    const from = this.slotsOf(where), to = this.slotsOf(where === "chest" ? "bag" : "chest"), s = from[i];
    if (!s) return;
    if (where === "bag" && item(s.id).key) return this.sound("no");
    const left = moveSame([s], to, true);
    from[i] = left ? { ...s, n: left } : null;
    this.sound(left === s.n ? "no" : "drop");
  }
  private employ(at: { where: Where; i: number }) {
    const { hero: h, world: w } = this, s = this.stackAt(at);
    if (!s) return;
    if (at.where !== "bag") return at.where === "chest" ? undefined : strip(w, h, at.where);
    const d = item(s.id);
    if (d.gear) return void wear(w, h, at.i);
    if (d.meal || d.cure || d.drink) {
      const was = h.held;
      h.held = at.i;
      eat(w, h);
      h.held = was;
      return;
    }
    // Tools go to the hand.
    if (at.i >= BELT) swap(h.bag, at.i, h.bag, h.held);
    else h.held = at.i;
    this.sound("drop");
  }
  private step(p: "up" | "down" | "left" | "right"): { where: Where; i: number } {
    const { at } = this, gear = GEAR.indexOf(at.where as Slot);
    if (gear >= 0) {
      if (p === "left") return { where: "bag", i: Math.min(3, gear + 1) * WIDE + WIDE - 1 };
      return { where: GEAR[Math.max(0, Math.min(2, gear + (p === "down" ? 1 : p === "up" ? -1 : 0)))], i: 0 };
    }
    const n = this.slotsOf(at.where).length, col = at.i % WIDE, row = Math.floor(at.i / WIDE);
    if (p === "left") return { where: at.where, i: row * WIDE + ((col + WIDE - 1) % WIDE) };
    if (p === "right") return col === WIDE - 1 && !this.chest ? { where: GEAR[Math.max(0, Math.min(2, row - 1))], i: 0 } : { where: at.where, i: row * WIDE + ((col + 1) % WIDE) };
    const to = at.i + (p === "down" ? WIDE : -WIDE);
    if (to >= 0 && to < n) return { where: at.where, i: to };
    if (this.chest) return at.where === "chest" ? (p === "down" ? { where: "bag", i: col } : { where: "bag", i: this.hero.bag.length - WIDE + col }) : p === "up" ? { where: "chest", i: this.chest.store!.length - WIDE + col } : { where: "chest", i: col };
    return { where: at.where, i: (to + n) % n };
  }

  // --- The map -------------------------------------------------------------------------------------
  private onMap(p: Press) {
    const { hero: h, world: w, map: m } = this;
    if (p === "ok") {
      const mine = w.pins.find((o) => o.by === h.id && hypot(o.x - m.x, o.z - m.z) < 14 / m.zoom + 6);
      w.pins = w.pins.filter((o) => o.by !== h.id);
      if (!mine) {
        const pin = { x: m.x, y: w.land.soil(m.x, m.z), z: m.z, by: h.id, t: w.time };
        w.pins.push(pin);
        emit(w, "ping", pin, h.id);
      }
    } else if (p === "alt") Object.assign(m, { x: h.x, z: h.z });
    else if (p === "use") {
      const o = w.heroes.find((k) => k.here && k !== h);
      if (o) Object.assign(m, { x: o.x, z: o.z });
    }
  }

  // --- Words ---------------------------------------------------------------------------------------
  /** Goes to the next sense of a sign; past the last one, back to none. */
  private turn(id: SignId, by: number) {
    const { hero: h, world: w } = this, n = sign(id).senses.length + 1, now = (h.lexicon[id] ?? -1) + 1, to = (now + by + n) % n;
    if (w.story.dried.has(id)) return this.sound("no");
    sense(w, h, id, to ? to - 1 : null);
    this.sound("move");
  }
  private onPlate(p: Press) {
    const list = plateOf(this.plate!);
    if (p === "left" || p === "right") {
      this.sign = (this.sign + (p === "right" ? 1 : list.length - 1)) % list.length;
      this.sound("move");
    } else if (p === "up" || p === "down") this.turn(list[this.sign], p === "down" ? 1 : -1);
    else if (p === "ok") this.turn(list[this.sign], 1);
  }
  mean(i: number, to: number) {
    const id = plateOf(this.plate!)[i];
    this.sign = i;
    sense(this.world, this.hero, id, this.hero.lexicon[id] === to ? null : to);
    this.touch();
  }
  private onAsk(p: Press) {
    const { world: w, hero: h } = this;
    if (!w.story.ask) return;
    if (p === "left" || p === "right" || p === "up" || p === "down") {
      turnAsk(w, h, p === "right" || p === "down" ? 1 : -1);
      this.sound("move");
    } else if (p === "ok") {
      this.sound("pick");
      sureAsk(w, h);
    }
  }
  /** The blank in this player's hands. */
  get blank() {
    return blankOf(this.world, this.hero);
  }
  get asking() {
    const a = this.world.story.ask;
    return a && { ...a, say: ASKS[a.id].say, rings: ASKS[a.id].rings };
  }

  // --- The journal ---------------------------------------------------------------------------------
  get page(): Section {
    return SECTIONS[this.section];
  }
  get deep() {
    return DEEP.includes(this.page);
  }
  private inJournal(p: Press) {
    if (!this.inside) {
      if (p === "up" || p === "down") {
        this.section = (this.section + (p === "down" ? 1 : SECTIONS.length - 1)) % SECTIONS.length;
        this.sound("move");
      } else if ((p === "right" || p === "ok") && this.deep) {
        this.inside = true;
        const n = this.entries()[1].length;
        if (this.page === "Traces" && n !== this.count) this.spot.traces = Math.max(0, (this.count = n) - 1);
      }
      return;
    }
    const [key, cells] = this.entries();
    if (this.page === "Signes" && (p === "ok" || p === "use")) {
      const c = cells[this.spot.signs];
      return c && this.turn(c.key as SignId, p === "ok" ? 1 : -1);
    }
    if (this.page === "Traces") {
      if (p === "left") this.inside = false;
      else if (p === "up" || p === "down") {
        this.spot.traces = Math.max(0, Math.min(cells.length - 1, this.spot.traces + (p === "down" ? 1 : -1)));
        this.sound("move");
      }
    } else if (p === "left" && this.spot[key] % TILES === 0) this.inside = false;
    else this.walk([{ title: "", cells }], key, p);
  }
  entries(): [string, Cell[]] {
    const { world: w } = this, plain = (key: string, name: string): Cell => ({ key, name, picture: "i-cell", dim: false, known: true });
    switch (this.page) {
      case "Bestiaire": return ["bestiary", [...SPECIES.map((id): Cell => ({ key: id, picture: `c-${id}`, name: CREATURES[id].name, dim: false, known: w.met.has(id) })), { key: "stag", picture: "c-stag", name: "Le Cerf de Fer", dim: false, known: w.flags.altar > 2 || w.flags.slain > 0 }, ...WARDEN_KINDS.map((k): Cell => ({ key: k, picture: `c-${k}`, name: WARDENS[k].name, dim: false, known: w.flags.fed[k] || w.flags.fallen[k] > 0 }))]];
      case "Traces": return ["traces", [...[...w.traces].map((id) => plain(id, "")), ...LINES.filter((l) => w.story.heard.has(l.id)).map((l) => plain(`line:${l.id}`, "")), ...GIFTS.filter((g) => w.story.gifts.includes(g.id)).map((g) => plain(`gift:${g.id}`, ""))]];
      case "Signes": return ["signs", metSigns(w).map((id) => plain(id, ""))];
      default: return ["items", ITEM_IDS.map((id): Cell => ({ key: id, picture: `i-${id}`, name: item(id).name, dim: false, known: w.known.has(id) }))];
    }
  }
  entry() {
    const [key, cells] = this.entries(), c = cells[Math.min(this.spot[key], cells.length - 1)];
    return c as (Cell & { key: Species | TraceId | ItemId | SignId | "stag" | WardenKind }) | undefined;
  }
  /** What the buttons do right here, for the foot of the panel. */
  legend(): [Press | "move" | "zoom", string][] {
    const { at } = this, tail: [Press, string][] = [["back", this.lifted ? "Annuler" : "Fermer"]];
    if (this.tab === "map") return [["move", "Se déplacer"], ["zoom", "Zoom"], ["ok", "Marquer"], ["alt", "Moi"], ...(this.world.heroes.filter((o) => o.here).length > 1 ? ([["use", "L’autre"]] as [Press, string][]) : []), ...tail];
    if (this.tab === "craft") return [["ok", "Fabriquer"], ["use", "Par 5"], ...tail];
    if (this.tab === "build") return [["ok", "Choisir"], ...tail];
    if (this.tab === "plate") return [["left", "Signe"], ["down", "Sens"], ...tail];
    if (this.tab === "ask") return [["right", "Tourner"], ["ok", "C’est dit"], ...tail];
    if (this.tab === "journal") return this.deep && !this.inside ? [["ok", "Parcourir"], ...tail] : this.page === "Signes" && this.inside ? [["ok", "Changer le sens"], ...tail] : tail;
    if (this.lifted) return [["ok", "Poser"], ...tail];
    const s = this.stackAt(at), d = s && item(s.id);
    if (this.chest) return [...(s ? ([["ok", at.where === "chest" ? "Prendre" : "Ranger"], ["alt", "Déplacer"]] as [Press, string][]) : []), ["use", at.where === "chest" ? "Tout prendre" : "Compléter les piles"], ...tail];
    if (at.where !== "bag") return s ? [["ok", "Enlever"], ...tail] : tail;
    if (!d) return [["more", "Trier"], ...tail];
    const verb = d.gear ? "Enfiler" : d.meal ? "Manger" : d.cure ? "Soigner" : d.drink ? "Boire" : at.i < BELT ? "En main" : "Au poing";
    return [["ok", "Déplacer"], ["use", verb], ["alt", this.beside() ? `Donner à ${this.beside()!.look.name}` : "Jeter"], ...(s!.n > 1 ? ([["less", "Diviser"]] as [Press, string][]) : []), ["more", "Trier"], ...tail];
  }
}
