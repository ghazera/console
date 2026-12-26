// What the hands feel: a short table from what happens to how the pad shakes.
import { hypot } from "./world/noise";
import type { Cue, Happening, World } from "./sim/state";

export interface Shake {
  strong: number;
  weak: number;
  ms: number;
}
/** For the one it happens to: strong motor, weak motor, milliseconds. */
const OWN: Partial<Record<Cue, [number, number, number]>> = {
  hurt: [0.7, 0.6, 190], hit: [0.15, 0.5, 70], crit: [0.5, 0.9, 130], clang: [0.3, 0.7, 90], chop: [0.35, 0.35, 80], mine: [0.45, 0.5, 80], dull: [0.1, 0.5, 60], heavy: [0.3, 0.2, 110], block: [0.5, 0.5, 110], parry: [0.8, 1, 190],
  down: [1, 0.5, 700], revived: [0.4, 0.7, 380], roll: [0.1, 0.15, 60], bow: [0.1, 0.45, 70], place: [0.25, 0.3, 60], remove: [0.2, 0.3, 60], pick: [0, 0.18, 30], gather: [0, 0.22, 40], craft: [0.15, 0.4, 90], eat: [0.05, 0.2, 90], nope: [0.12, 0.12, 60],
  break: [0.5, 0.6, 160], level: [0.2, 0.5, 220], unlock: [0.4, 0.7, 500], crate: [0.2, 0.3, 110], lever: [0.4, 0.3, 140], splash: [0.3, 0.3, 160], zip: [0.2, 0.5, 260], read: [0, 0.15, 50],
};
/** For everybody around: strength, reach in metres, milliseconds. */
const AROUND: Partial<Record<Cue, [number, number, number]>> = {
  crash: [0.8, 26, 260], collapse: [0.6, 22, 220], thunder: [0.7, 70, 420], quake: [0.8, 9999, 900], debris: [1, 110, 900], titan: [0.55, 110, 260], gate: [0.6, 80, 1200], vault: [0.5, 30, 700], power: [0.4, 60, 500],
  harpoon: [0.7, 14, 120], whook: [0.7, 50, 420], icebreak: [0.6, 22, 260], avalanche: [0.7, 140, 2600], buried: [1, 10, 700], knock: [0.35, 9, 60], chill: [0.35, 8, 260],
  stagstep: [0.22, 24, 60], stagstomp: [1, 38, 380], stagram: [1, 60, 480], stagroar: [0.6, 60, 800], stagbolt: [0.6, 20, 160], stagroot: [0.6, 26, 420], stagphase: [0.9, 60, 700], stagdead: [1, 60, 1400], stagbeat: [0.3, 30, 90], column: [0.9, 40, 400],
};
export function feel(w: World, e: Happening, give: (hero: number, s: Shake) => void) {
  const own = OWN[e.cue];
  if (own && e.who >= 0) {
    const k = e.cue === "hurt" ? Math.min(1.4, 0.5 + e.amount) : 1;
    give(e.who, { strong: Math.min(1, own[0] * k), weak: Math.min(1, own[1] * k), ms: own[2] });
  }
  const far = AROUND[e.cue];
  if (far) for (const h of w.heroes) {
    if (!h.here) continue;
    const k = far[1] > 9000 ? 1 : 1 - hypot(h.x - e.x, h.z - e.z) / far[1];
    if (k > 0.05) give(h.id, { strong: far[0] * k, weak: far[0] * k * 0.6, ms: far[2] });
  }
}
