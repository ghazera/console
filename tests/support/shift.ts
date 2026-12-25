// Small stages for one resident at a time.
import { wake, type Monster } from "../../src/originals/mortes-eaux/monsters";
import { createWorld, DT, idle, step, type Intent, type World } from "../../src/originals/mortes-eaux/sim";
import { T } from "../../src/originals/mortes-eaux/hotel";

export type Orders = Partial<Intent> | ((w: World, t: number) => Partial<Intent>);
/** Runs the night, returns the cues heard. */
export function run(w: World, seconds: number, ...orders: Orders[]) {
  const cues: string[] = [];
  for (let t = 0; t < seconds; t += DT) {
    step(w, w.players.map((_, i) => ({ ...idle(), ...(typeof orders[i] === "function" ? orders[i](w, t) : orders[i]) })));
    cues.push(...w.events.map((e) => e.cue));
    w.events.length = 0;
  }
  return cues;
}
/** A long straight corridor of the ground floor, with nobody in it yet. */
export function corridor(number = 1, count = 2, seed = 303) {
  const w = createWorld(seed, number, count), room = w.hotel.rooms.find((r) => r.kind === "corridor" && r.floor === 0 && r.w > 5)!;
  Object.assign(w, { night: { ...w.night, monsters: [] }, jellies: [] });
  const z = -(room.r + 0.5) * T;
  w.items.forEach((i) => Math.abs(i.z - z) < 2.5 && (i.x = -50));
  // Heading east: yaw is measured from the hotel's far end.
  w.players.forEach((p, i) => Object.assign(p, { x: 4 + i, y: 0, z, yaw: -Math.PI / 2, aboard: false }));
  return { w, z };
}
export const place = (w: World, kind: Monster["kind"], at: Partial<Monster>) => {
  wake(w, kind);
  const m = w.monsters.find((o) => o.kind === kind)!;
  return Object.assign(m, { y: 0, body: 1, path: [], goal: null, think: 0, wait: 30 }, at);
};
