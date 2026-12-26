// Second hands: what is written, dropped and buried in the places, once they stand.
// Everything here comes after the first blocks, so that worlds already saved keep theirs.
import type { TraceId } from "../data/lore";
import type { PlateId } from "../data/signs";
import type { Land } from "./land";
import { BELOW_OF } from "./below";
import { BEYOND_OF } from "./beyond";
import { CLIMB, MINORS } from "./ruins";
import type { SiteId } from "./kit";
import { cos, hypot, PI, sin } from "./noise";

type Note = ["stele" | "panel", number, number, number, number, PlateId, number?] | ["relic", number, number, number, number, TraceId];
const top = CLIMB.height, TAU = PI * 2;
const NOTES: Partial<Record<SiteId, Note[]>> = {
  cradle: [["panel", -1.5, 0, -7.8, 0, "pods", 3.4], ["panel", 8.8, 0, -4.4, -PI / 2, "pods2"], ["stele", 13.6, 0, 3.4, 0.2, "springs"], ["relic", 1.5, 0, -4.7, 0.6, "tag"]],
  nave: [["stele", -5.6, 0, 35.4, PI, "nave"], ["stele", -28, 0, 6, 1.78, "guard"], ["stele", 28, 0, 6, -1.78, "dark"]],
  pillar: [["stele", 5.2, 0, 23, 0, "hoist"], ["panel", sin(5 * TAU / 16) * 23.6, top, cos(5 * TAU / 16) * 23.6, 5 * TAU / 16 + PI, "watch", 1.5], ["panel", sin(7 * TAU / 16) * 23.6, top, cos(7 * TAU / 16) * 23.6, 7 * TAU / 16 + PI, "lid", 1.5], ["relic", sin(6 * TAU / 16) * 22, top, cos(6 * TAU / 16) * 22, 1, "tally"]],
  dam: [["panel", 28.2, 0, 9.4, -PI / 2, "turbine", 2], ["relic", 16.4, 0, 15.6, 0.4, "cups"]],
  hamlet: [["stele", -15, 0, -14, 0.8, "beds"], ["stele", 17.6, 0, 2, -PI / 2, "hearth"], ["panel", 1.5, 0.15, -3.8, 0, "ledger", 1.9], ["relic", 5.9, 0, -30.6, 0.4, "drawing"], ["relic", 22.7, 0, 26.9, 2, "almanac"], ["relic", 3, 0.15, 0.4, 1, "ballot"], ["relic", -24.9, 0, 24.7, 0.2, "pillow"]],
  glass: [["stele", -7, 0, -13.4, 0, "seeds"], ["stele", 24, 0, -1.4, -1.2, "lone"], ["relic", 7, 0, 9.4, 0.3, "herbal"]],
  crater: [["stele", -20.5, 0, -14, 0.9, "fallen"], ["relic", 20.5, 0, -4, -1.2, "tomb"]],
  relay: [["stele", 4.6, 0, 5, 0.1, "mast"], ["relic", -2.9, 0, -2.6, 0.8, "letter"]],
  gate: [["stele", -6.6, 0, 8.4, 0.35, "gate"], ["relic", -10.6, 0, 1.4, 0, "shoes"], ["relic", -11.6, 0, 2.6, 0.2, "shoes"]],
  sluice: [["stele", 9.8, 0, 4, -PI / 2, "spill"], ["relic", 10.4, 0, 9, 0.3, "sunday"]],
  refinery: [["panel", -2, 1.2, -8.6, 0, "filter"]],
  tanks: [["stele", -4.6, 0, 3.4, 0.4, "jars"], ["relic", -4.8, 0, -2, 0.5, "jar"], ["relic", 3.6, 8.2, -11.4, 2, "twins"]],
  wrecks: [["stele", -1, 0, -7.4, 0, "cranes"], ["relic", 6, 0, 15.4, 1.1, "bell"]],
  maw: [["stele", -4.4, 0.1, 28.7, PI, "mouth"], ["stele", 0, 0.1, -29.6, 0, "fed"]],
};
export function engrave(land: Land) {
  const { kit, sites } = land, lay = (n: Note) => (n[0] === "relic" ? kit.relic(n[1], n[2], n[3], n[4], n[5]) : n[0] === "stele" ? kit.stele(n[1], n[2], n[3], n[4], n[5]) : kit.panel(n[1], n[2], n[3], n[4], n[5], n[6]));
  for (const s of sites) {
    const list = NOTES[s.id] ?? (s.id === "spire" ? [] : null);
    if (!list) continue;
    kit.open(s, land.seed ^ 0x6b1d);
    // One pair of shoes is enough to pick up; the others only stand there.
    list.filter((n, i) => !(n[0] === "relic" && list.findIndex((o) => o[5] === n[5]) !== i)).forEach(lay);
    if (s.id === "refinery") kit.terminal(9.4, 1.2, 4.4, -PI / 2, "requests");
    if (s.id === "spire") {
      const H = CLIMB.height + land.site("pillar").level - s.level;
      kit.panel(14.95, H, 0, -PI / 2, "rail", 1.5);
      kit.relic(-13.3, H, 0.6, 1, "key");
    }
    if (s.id === "gate") {
      // Down the corridor: a wall that says it, and the ring that asks.
      const a = kit.local(12.9, land.height(12.9, -470), -470), b = kit.local(-7.4, land.height(-7.4, -436), -436);
      kit.panel(a.x, a.y, a.z, -PI / 2, "sas");
      kit.asker(b.x, b.y, b.z, 0.5, "garden");
      const c = kit.local(-12.1, land.height(-12.1, -506), -506);
      kit.relic(c.x, c.y, c.z, 1.2, "lock");
    }
  }
  // Three of the nameless ruins keep something, wherever they fell.
  const ruins = sites.filter((s) => s.id === "ruin" && !s.region), want: [number, (() => void)][] = [[3, () => kit.stele(6.4, 0, 3.4, 0.5, "statue")], [1, () => (kit.stele(6.2, 0, 4.8, 0.3, "cairn"), kit.relic(0.6, 0, -1.4, 0.8, "camp"))], [5, () => kit.stele(-8.4, 0, 3.6, 0.4, "order")], [4, () => kit.relic(3.4, 0, 3.2, 0.5, "walls")]];
  const taken = new Set<number>();
  for (const [kind, raise] of want) {
    const s = ruins.find((o) => o.index % MINORS === kind && !taken.has(o.index)) ?? ruins.find((o) => !taken.has(o.index))!;
    taken.add(s.index);
    kit.open(s, land.seed ^ 0x6b1d);
    raise();
  }
  // At the bottom of the lake, and on its bank.
  const { lake } = land, by = sites.reduce((a, s) => (!s.region && hypot(s.x - lake.x, s.z - lake.z) < hypot(a.x - lake.x, a.z - lake.z) ? s : a)), way = Math.atan2(-lake.x, -lake.z);
  kit.open(by, land.seed ^ 0x6b1d);
  let d = lake.r * 0.7;
  while (d < lake.r + 60 && land.height(lake.x + sin(way) * d, lake.z + cos(way) * d) < 1.1) d += 1;
  const deep = kit.local(lake.x + 3, land.height(lake.x + 3, lake.z), lake.z), bank = kit.local(lake.x + sin(way) * (d + 2), land.height(lake.x + sin(way) * (d + 2), lake.z + cos(way) * (d + 2)), lake.z + cos(way) * (d + 2));
  kit.relic(deep.x, deep.y, deep.z, 0, "clock");
  kit.stele(bank.x, bank.y, bank.z, way + PI - by.yaw, "shore");
}

/** Where each wall stands, for the notes of the players. */
export const PLACES_OF: Partial<Record<PlateId, string>> = {
  ...BELOW_OF, ...BEYOND_OF,
  pods: "La Couveuse", pods2: "La Couveuse", springs: "La Couveuse", turbine: "La Centrale", hoist: "Le Pilier", watch: "Le Pilier", lid: "Le Pilier", rail: "L’Aiguillage", beds: "La Cité", hearth: "La Cité", ledger: "La Cité", seeds: "Les Serres", lone: "Les Serres",
  fallen: "Le Ciel tombé", mast: "Le Relais", nave: "La Nef", guard: "La Nef", dark: "La Nef", gate: "La Porte Nord", shore: "Le lac", statue: "Une ruine", cairn: "Une ruine", order: "Une ruine",
  sas: "Le sas", spill: "Le Déversoir", filter: "La Raffinerie", jars: "Les Cuves", cranes: "Les grues", mouth: "La Bouche", fed: "La Bouche",
};
