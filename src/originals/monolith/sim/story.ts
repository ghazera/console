// What the place says about itself, a little at a time. Nothing here is ever explained:
// it only decides what can be found, when, and by whom.
import { echo, ECHO_IDS, type EchoId } from "../data/echoes";
import { GIFTS, LINES, TRACES, type Gift, type Omen, type TraceId } from "../data/lore";
import { PLATE_IDS, plateOf, SETTLED, sign, SIGN_IDS, type PlateId, type SignId } from "../data/signs";
import { piece } from "../data/pieces";
import { ASK_AFTER, ASKS, type AskId } from "../data/asks";
import type { ItemId } from "../data/items";
import type { Fixture } from "../world/kit";
import { regionAt } from "../world/land";
import { cos, hypot, sin } from "../world/noise";
import { give } from "./bag";
import { clock, emit, isNight, train, type Hero, type World } from "./state";

export interface Story {
  /** Walls already read, by anybody. */
  plates: Set<PlateId>;
  /** Signs everybody now agrees upon. */
  dried: Set<SignId>;
  heard: Set<string>;
  nights: number;
  outages: number;
  raids: number;
  gifts: string[];
  gift: { id: string; x: number; y: number; z: number; yaw: number } | null;
  nextGift: number;
  echo: { id: EchoId; t: number } | null;
  /** Seconds before the next scene may start, and the day each was last seen. */
  hush: number;
  seen: Partial<Record<EchoId, number>>;
  vows: Partial<Record<AskId, [SignId, SignId]>>;
  /** The question on the table: what each hand points at, and who is sure. */
  ask: { id: AskId; picks: [number, number]; sure: [boolean, boolean] } | null;
}
export const newStory = (): Story => ({ plates: new Set(), dried: new Set(), heard: new Set(), nights: 0, outages: 0, raids: 0, gifts: [], gift: null, nextGift: 2.2, echo: null, hush: 20, seen: {}, vows: {}, ask: null });

export interface SavedStory {
  plates: string[];
  dried: string[];
  heard: string[];
  count: [number, number, number];
  gifts: string[];
  gift: Story["gift"];
  next: number;
  seen: [string, number][];
  vows: [string, SignId, SignId][];
}
const r2 = (v: number) => Math.round(v * 100) / 100;
export const packStory = (s: Story): SavedStory => ({
  plates: [...s.plates], dried: [...s.dried], heard: [...s.heard], count: [s.nights, s.outages, s.raids], gifts: s.gifts, gift: s.gift && { ...s.gift, x: r2(s.gift.x), y: r2(s.gift.y), z: r2(s.gift.z), yaw: r2(s.gift.yaw) }, next: r2(s.nextGift),
  seen: Object.entries(s.seen).map(([k, v]) => [k, r2(v)]), vows: Object.entries(s.vows).map(([k, v]) => [k, v[0], v[1]]),
});
export function unpackStory(o: SavedStory | undefined): Story {
  const s = newStory();
  if (!o) return s;
  s.plates = new Set(o.plates.filter((id): id is PlateId => PLATE_IDS.includes(id as PlateId)));
  s.dried = new Set(o.dried.filter((id): id is SignId => SIGN_IDS.includes(id as SignId)));
  s.heard = new Set(o.heard);
  [s.nights, s.outages, s.raids] = o.count;
  s.gifts = o.gifts;
  s.gift = o.gift && GIFTS.some((g) => g.id === o.gift!.id) ? o.gift : null;
  s.nextGift = o.next;
  for (const [id, day] of o.seen) if (ECHO_IDS.includes(id as EchoId)) s.seen[id as EchoId] = day;
  for (const [id, a, b] of o.vows) if (id in ASKS) s.vows[id as AskId] = [a, b];
  return s;
}

// --- Signs ---------------------------------------------------------------------------------
/** Everywhere a sign was met so far. */
export const metOn = (w: World, id: SignId) => [...w.story.plates].filter((p) => plateOf(p).includes(id));
export const metSigns = (w: World) => SIGN_IDS.filter((id) => w.story.dried.has(id) || [...w.story.plates].some((p) => plateOf(p).includes(id)));
/** A player gives a sign one of its senses, or takes it back. */
export function choose(w: World, h: Hero, id: SignId, sense: number | null) {
  if (w.story.dried.has(id)) return;
  if (sense === null) delete h.lexicon[id];
  else h.lexicon[id] = sense;
  settle(w, h);
}
/** Three right guesses at a time, each met on two walls: then the ink dries, for both. */
function settle(w: World, h: Hero) {
  const ready = SETTLED.filter((id) => !w.story.dried.has(id) && h.lexicon[id] === sign(id).truth && metOn(w, id).length > 1);
  if (ready.length < 3) return;
  for (const id of ready.slice(0, 3)) {
    w.story.dried.add(id);
    for (const o of w.heroes) o.lexicon[id] = sign(id).truth;
  }
  train(w, h, "explore", 60);
  emit(w, "dry", h, h.id, 3);
}
export function readPlate(w: World, h: Hero, f: Fixture) {
  const id = f.plate!;
  if (!w.story.plates.has(id)) {
    w.story.plates.add(id);
    w.revision++;
    train(w, h, "explore", 20);
  }
  h.busy = true;
  h.reading = { kind: "plate", id };
  emit(w, "plate", f, h.id, 1, id);
}

// --- Terminals --------------------------------------------------------------------------------
export function omen(w: World): Omen {
  const all = w.heroes, sum = (f: (h: Hero) => number) => all.reduce((n, h) => n + f(h), 0), [a, b] = all.map((h) => h?.lexicon.keep), kinds = [...w.pieces.values()].map((p) => piece(p.piece).role);
  return {
    day: w.day, here: all.filter((h) => h.here).length, house: kinds.includes("bed"), nights: w.story.nights, deaths: sum((h) => h.stats.deaths), saves: sum((h) => h.stats.saves), felled: sum((h) => h.stats.felled), kills: sum((h) => h.stats.kills),
    power: w.flags.power, slain: w.flags.slain > 0, gate: w.flags.gate, mother: w.flags.fallen.mother > 0, titan: w.flags.fallen.titan > 0, king: w.flags.fallen.king > 0, foundry: all.some((h) => regionAt(h.z) === 2) || w.met.has("fondeur") || w.met.has("vigie"), depths: all.some((h) => regionAt(h.z) === 3) || w.met.has("lanterne") || w.met.has("chuchoteur"),
    ocean: all.some((h) => regionAt(h.z) === 4) || w.met.has("bernard") || w.met.has("raie"), cold: all.some((h) => regionAt(h.z) === 5) || w.met.has("blanchard") || w.met.has("grandlaine"), leviathan: w.flags.fallen.leviathan > 0, colosse: w.flags.fallen.colosse > 0, knocks: w.flags.knocks,
    tame: w.beasts.filter((b) => b.pet).length, wired: kinds.filter((k) => k === "pylon" || k === "generator" || k === "solar" || k === "windmill" || k === "wheel" || k === "battery").length, marsh: w.met.has("gobeur") || all.some((h) => h.z < -640), outages: w.story.outages, raids: w.story.raids, gifts: w.story.gifts.length, settled: w.story.dried.size,
    keep: a === undefined || b === undefined ? "blank" : a === b ? "alike" : "apart", relics: [...w.traces].filter((t) => TRACES[t]?.kind === "relic").length, crops: [...w.pieces.values()].some((p) => p.crop), fires: kinds.filter((k) => k === "fire" || k === "light").length, vow: Object.keys(w.story.vows)[0] ?? null,
  };
}
/** What this terminal would say now that it has not said yet. */
export function newsAt(w: World, trace: TraceId, o = omen(w)) {
  if (!w.traces.has(trace)) return null;
  return LINES.find((l) => !w.story.heard.has(l.id) && (!l.at || l.at.includes(trace)) && l.when(o)) ?? null;
}
/** Words a text leaves open: names, numbers. */
export function fill(w: World, text: string) {
  const name = (i: number) => w.heroes[i]?.look.name || w.heroes[0]?.look.name || "—";
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k === "a" ? name(0) : k === "b" ? name(1) : k === "jour" ? String(Math.floor(w.day) + 1) : String(Math.round(Number((omen(w) as unknown as Record<string, unknown>)[k]) || 0))));
}

// --- Gifts ------------------------------------------------------------------------------------
function setDown(w: World) {
  const s = w.story, home = w.heroes.find((h) => h.home)?.home;
  if (!home || s.gift || w.day < s.nextGift) return;
  const o = omen(w), g = GIFTS.find((k) => !s.gifts.includes(k.id) && (!k.when || k.when(o)));
  if (!g) return;
  for (let i = 0; i < 40; i++) {
    const a = w.dice.between(0, 6.283), d = w.dice.between(11, 21), x = home.x + sin(a) * d, z = home.z + cos(a) * d, y = w.land.soil(x, z);
    if (w.land.slope(x, z) > 0.28 || y < w.land.waterAt(z) + 0.4 || w.space.floorAt(x, z, y + 3).y > y + 0.2) continue;
    if ([...w.pieces.values()].some((p) => hypot(p.x - x, p.z - z) < 3.5)) continue;
    s.gift = { id: g.id, x, y, z, yaw: Math.atan2(home.x - x, home.z - z) };
    s.nextGift = w.day + w.dice.between(1.6, 2.8);
    return;
  }
}
export const giftOf = (id: string): Gift | undefined => GIFTS.find((g) => g.id === id);
export function takeGift(w: World, h: Hero) {
  const s = w.story, g = s.gift && giftOf(s.gift.id);
  if (!g) return;
  for (const [id, n] of Object.entries(g.give) as [ItemId, number][]) give(w, h, id, n, h);
  emit(w, "read", s.gift!, h.id, 1, `gift:${g.id}`);
  s.gifts.push(g.id);
  s.gift = null;
}

// --- Echoes -----------------------------------------------------------------------------------
/** Where a scene takes place, in the world. */
export function stageOf(w: World, id: EchoId) {
  const e = echo(id), s = w.land.site(e.site), c = cos(s.yaw), n = sin(s.yaw), at = (x: number, z: number) => ({ x: s.x + x * c + z * n, z: s.z - x * n + z * c });
  return { ...at(e.x, e.z), y: s.level + (e.y ?? 0), yaw: s.yaw, at };
}
function ripe(w: World, id: EchoId) {
  const e = echo(id), night = isNight(w), last = w.story.seen[id];
  if (last !== undefined && w.day - last < 2.5) return false;
  if ((e.hour === "day" && night) || (e.hour === "night" && !night)) return false;
  if ((e.after === "gate" && !w.flags.gate) || (e.after === "slain" && !w.flags.slain) || (e.after === "titan" && !w.flags.fallen.titan) || (e.after === "leviathan" && !w.flags.fallen.leviathan) || (e.after === "power" && !w.flags.power) || (e.after === "day3" && w.day < 2) || (e.after === "day6" && w.day < 5)) return false;
  if (!e.dark) return true;
  const at = stageOf(w, id);
  return !w.heroes.some((h) => h.here && h.bag[h.held]?.id === "torch") && ![...w.pieces.values()].some((p) => (piece(p.piece).glow ?? 0) > 0 && (p.fuel > 0 || (!!piece(p.piece).watts && p.open)) && hypot(p.x - at.x, p.z - at.z) < 40);
}
function tickEcho(w: World, dt: number) {
  const s = w.story;
  if (s.echo) {
    s.echo.t += dt;
    if (s.echo.t > echo(s.echo.id).long) {
      s.echo = null;
      s.hush = 45;
    }
    return;
  }
  if ((s.hush -= dt) > 0 || w.tick % 30 || w.stag.engaged || Object.values(w.wardens).some((b) => b.engaged)) return;
  for (const id of ECHO_IDS) {
    const e = echo(id), at = stageOf(w, id), who = w.heroes.find((h) => h.here && h.state !== "dead" && hypot(h.x - at.x, h.z - at.z) < e.r && Math.abs(h.y - at.y) < 7);
    if (!who || !ripe(w, id) || w.beasts.some((b) => b.foe >= 0 && b.mood !== "dead" && hypot(b.x - at.x, b.z - at.z) < 25)) continue;
    s.echo = { id, t: 0 };
    s.seen[id] = w.day;
    if (!w.traces.has(e.trace)) {
      w.traces.add(e.trace);
      train(w, who, "explore", 30);
    }
    return emit(w, "echo", at, who.id, 1, id);
  }
}

// --- Questions --------------------------------------------------------------------------------
export function openAsk(w: World, h: Hero, f: Fixture) {
  const id = f.ask!, s = w.story, wait = ASK_AFTER[id];
  if (s.vows[id]) return emit(w, "read", f, h.id, 0, `vow:${id}`);
  if (wait && !w.flags.fallen[wait]) return emit(w, "nope", h, h.id, 1, "Les anneaux ne tournent pas");
  if (!s.ask || s.ask.id !== id) s.ask = { id, picks: [0, 0], sure: [false, false] };
  h.busy = true;
  h.reading = { kind: "ask", id };
  emit(w, "plate", f, h.id, 0.6);
}
/** Which of the two blanks is in the hands of this player; alone, one holds both in turn. */
export const blankOf = (w: World, h: Hero) => (w.heroes.filter((o) => o.here).length > 1 ? h.id : w.story.ask?.sure[0] ? 1 : 0);
export function turnAsk(w: World, h: Hero, by: number) {
  const a = w.story.ask;
  if (!a) return;
  const k = blankOf(w, h) as 0 | 1, n = ASKS[a.id].rings[k].length;
  if (a.sure[k]) a.sure[k] = false;
  a.picks[k] = (a.picks[k] + by + n) % n;
}
/** Both hands on it: the answer is given, once. */
export function sureAsk(w: World, h: Hero) {
  const a = w.story.ask;
  if (!a) return;
  a.sure[blankOf(w, h) as 0 | 1] = true;
  if (!a.sure[0] || !a.sure[1]) return;
  const def = ASKS[a.id], pair: [SignId, SignId] = [def.rings[0][a.picks[0]], def.rings[1][a.picks[1]]];
  w.story.vows[a.id] = pair;
  w.story.ask = null;
  w.revision++;
  for (const o of w.heroes) if (o.reading?.kind === "ask") o.reading = null;
  emit(w, "vow", h, -1, 1, a.id);
}
/** Did they answer this, in either blank? */
export const vowed = (w: World, ask: AskId, id: SignId) => !!w.story?.vows[ask]?.includes(id);

export function tickStory(w: World, dt: number) {
  const s = w.story;
  tickEcho(w, dt);
  if (s.ask && !w.heroes.some((h) => h.here && h.reading?.kind === "ask")) s.ask = null;
  if (w.tick % 120 === 60) {
    const night = isNight(w), t = clock(w);
    if (night && t > 0.05 && t < 0.22) setDown(w);
  }
}
