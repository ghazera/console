// People, tools, matter and buildings: the sounds of doing things.
import { TRACES, type TraceId } from "../data/lore";
import { piece, type PieceId } from "../data/pieces";
import type { Cue, Happening, World } from "../sim/state";
import { hz, type Place, type Synth } from "./synth";

const { random, min, max } = Math;
type Give = (s: Synth, e: Happening, own: Place, place: Place, w: World) => void;
const BELL: [number, number, number][] = [[1, 1, 0.9], [2.01, 0.4, 0.5], [3.9, 0.15, 0.2]];
/** One foot on one kind of ground. */
function foot(s: Synth, what: string | undefined, gain: number, place: Place) {
  const v = { place, gain, wet: 0.08 };
  s.tone({ ...v, gain: gain * 0.7 }, 92 + random() * 18, 50, 0.08);
  if (what === "stone") {
    s.burst({ ...v, gain: gain * 0.7, wet: 0.35 }, "bandpass", 1500 + random() * 500, 700, 0.04, 1.2);
    s.burst({ ...v, wet: 0.25 }, "lowpass", 800, 300, 0.07);
  } else if (what === "wood") {
    s.burst({ ...v, wet: 0.14 }, "bandpass", 380 + random() * 120, 220, 0.09, 2.6);
    if (random() < 0.08) s.creak({ place, gain: gain * 0.25, wet: 0.1 }, 36 + random() * 14, 0.3);
  } else if (what === "metal" || what === "alloy") s.strike({ place, gain: gain * 0.35, wet: 0.35 }, 230 + random() * 50, [[1, 1, 0.16], [2.7, 0.6, 0.1], [4.9, 0.3, 0.06]]);
  else if (what === "water") {
    s.burst({ ...v, wet: 0.12 }, "bandpass", 520 + random() * 200, 1500, 0.17, 0.7, 0.03);
    s.bubbles({ place, gain: gain * 0.4, wet: 0.1, at: 0.05 }, 2, 0.14);
  } else if (what === "mud") {
    s.burst(v, "bandpass", 340, 760, 0.12, 1.8, 0.02);
    s.burst({ ...v, gain: gain * 0.6, at: 0.09 }, "bandpass", 900, 420, 0.06, 2.4, 0.01);
  } else if (what === "sand") {
    s.burst({ ...v, gain: gain * 0.8, wet: 0.03 }, "bandpass", 1500 + random() * 500, 700, 0.15, 0.6, 0.035);
    s.burst({ ...v, gain: gain * 0.4, wet: 0.03, at: 0.07 }, "highpass", 3400, 2200, 0.09, 0.6, 0.03);
  } else if (what === "snow") {
    // Two crunches: the crust, then what is under it.
    s.grains({ ...v, gain: gain * 0.9, wet: 0.03 }, 7, 0.09, 1100, 3600, 0.022, 1.6);
    s.burst({ ...v, gain: gain * 0.8, wet: 0.03, at: 0.05 }, "bandpass", 700 + random() * 260, 1500, 0.13, 1.4, 0.05);
  } else if (what === "ice") {
    s.strike({ place, gain: gain * 0.3, wet: 0.5 }, 760 + random() * 240, [[1, 1, 0.07], [2.6, 0.5, 0.05]]);
    s.burst({ ...v, gain: gain * 0.4, wet: 0.2 }, "highpass", 4200, 2600, 0.05);
    if (random() < 0.05) s.tone({ place, gain: gain * 0.5, wet: 1 }, 1900, 160, 0.4, "sine", 0.002);
  } else if (what === "gravel") s.grains(v, 6, 0.08, 1400, 3400, 0.025);
  else {
    s.burst({ ...v, gain: gain * 0.7, wet: 0.04 }, "bandpass", 2300 + random() * 900, 1200, 0.1, 0.6, 0.02);
    s.burst({ ...v, gain: gain * 0.6, wet: 0.04 }, "lowpass", 460, 200, 0.08);
  }
}
/** Something struck: what it is made of answers. */
function struck(s: Synth, what: string, gain: number, place: Place) {
  const v = { place, gain, wet: 0.2 };
  if (what === "wood" || what === "tree") {
    s.thud(v, 105 + random() * 20, 0.16);
    s.burst({ ...v, gain: gain * 0.9 }, "bandpass", 900 + random() * 300, 380, 0.07, 1.8);
    s.grains({ ...v, gain: gain * 0.4, at: 0.02 }, 5, 0.1, 1600, 3800, 0.03);
  } else if (what === "metal" || what === "alloy") {
    s.strike({ ...v, gain: gain * 0.6, wet: 0.45 }, 420 + random() * 90, [[1, 1, 0.5], [2.32, 0.7, 0.32], [4.25, 0.4, 0.18], [6.6, 0.2, 0.08]]);
    s.burst({ ...v, gain: gain * 0.5 }, "highpass", 3200, 5200, 0.04);
  } else {
    s.thud(v, 82 + random() * 14, 0.15);
    s.strike({ ...v, gain: gain * 0.4 }, 1150 + random() * 380, [[1, 1, 0.07], [1.83, 0.6, 0.04]]);
    s.grains({ ...v, gain: gain * 0.5, at: 0.02 }, 7, 0.14, 1200, 3200, 0.03);
  }
}
const matterOf = (e: Happening) => (e.note && piece(e.note as PieceId)?.matter) || "wood";
/** Handfuls taken in a row climb a little scale. */
const run = [{ t: 0, n: 0 }, { t: 0, n: 0 }];
const chime = (s: Synth, place: Place, notes: number[], gain: number, gap = 0.09, wet = 0.5) => notes.forEach((m, i) => s.strike({ place, gain, wet, at: i * gap }, hz(m), BELL));
export const FOLEY: Partial<Record<Cue, Give>> = {
  step: (s, e, own) => foot(s, e.note, 0.08 + e.amount * 0.2, own),
  jump: (s, e, own) => s.burst({ place: own, gain: 0.08 * e.amount, wet: 0.04 }, "bandpass", 500, 1300, 0.14, 0.8, 0.03),
  land: (s, e, own) => {
    foot(s, e.note, 0.14 + e.amount * 0.3, own);
    if (e.amount > 0.4) s.thud({ place: own, gain: e.amount * 0.6, wet: 0.1 }, 62, 0.24);
  },
  roll: (s, _, own) => {
    s.burst({ place: own, gain: 0.32, wet: 0.05 }, "bandpass", 420, 1500, 0.24, 0.8, 0.06);
    s.grains({ place: own, gain: 0.1, at: 0.12, wet: 0.05 }, 6, 0.18, 600, 2200);
  },
  swing: (s, e, own) => s.burst({ place: own, gain: 0.26 + e.amount * 0.05, wet: 0.06 }, "bandpass", 700 + e.amount * 130, 2100 + random() * 500, 0.16, 1.1, 0.05),
  heavy: (s, _, own) => {
    s.burst({ place: own, gain: 0.32, wet: 0.1 }, "bandpass", 340, 1700, 0.28, 1, 0.09);
    s.tone({ place: own, gain: 0.12, wet: 0.05 }, 130, 60, 0.22);
  },
  hit: (s, _, __, place) => {
    s.thud({ place, gain: 0.95, wet: 0.08 }, 88 + random() * 16, 0.16);
    s.burst({ place, gain: 0.55, wet: 0.08 }, "bandpass", 1300, 420, 0.07, 1.2);
  },
  crit: (s, _, __, place) => {
    s.thud({ place, gain: 0.8, wet: 0.2 }, 70, 0.3);
    s.burst({ place, gain: 0.45, wet: 0.2 }, "bandpass", 2300, 500, 0.12, 1);
    s.strike({ place, gain: 0.16, wet: 0.5 }, hz(81), [[1, 1, 0.4], [1.5, 0.6, 0.3]]);
  },
  clang: (s, _, __, place) => struck(s, "metal", 0.55, place),
  chop: (s, e, own) => struck(s, "tree", 0.5 * e.amount, own),
  mine: (s, e, own) => struck(s, /plate|machine|scrap|wreck/.test(e.note ?? "") ? "metal" : "stone", 0.5 * e.amount, own),
  dull: (s, e, own) => struck(s, "metal", 0.3 * e.amount, own),
  crack: (s, _, __, place) => {
    s.grains({ place, gain: 0.5, wet: 0.3 }, 11, 0.35, 700, 2600, 0.05);
    s.creak({ place, gain: 0.35, wet: 0.4, at: 0.1 }, 42, 1, 1.4);
  },
  crash: (s, e, _, place) => {
    const far = { ...place, gain: min(1, place.gain * 1.6) };
    s.thud({ place: far, gain: 1.1 * max(0.5, e.amount), wet: 0.6 }, 46, 0.8);
    s.grains({ place: far, gain: 0.35, wet: 0.35 }, 16, 0.6, 700, 3200, 0.06);
    s.burst({ place: far, gain: 0.4, wet: 0.4 }, "lowpass", 1500, 260, 0.7, 0.6, 0.02);
  },
  pick: (s, _, own) => {
    const k = run[own.pan > 0 ? 1 : 0], t = s.now;
    k.n = t - k.t < 2.4 ? min(7, k.n + 1) : 0;
    k.t = t;
    s.burst({ place: own, gain: 0.11, wet: 0.02 }, "bandpass", 900, 2200, 0.07, 1, 0.015);
    s.strike({ place: own, gain: 0.085, wet: 0.25, at: 0.02 }, hz(76 + [0, 2, 4, 7, 9, 12, 14, 16][k.n]), [[1, 1, 0.3], [2.76, 0.25, 0.12]]);
  },
  gather: (s, _, own) => {
    s.grains({ place: own, gain: 0.14, wet: 0.04 }, 6, 0.16, 1500, 4200, 0.04, 1.4);
    s.burst({ place: own, gain: 0.1, wet: 0.04 }, "bandpass", 1800, 900, 0.12, 0.8, 0.02);
  },
  give: (s, _, own) => {
    s.burst({ place: own, gain: 0.12, wet: 0.05 }, "bandpass", 500, 1200, 0.13, 1, 0.03);
    chime(s, own, [74, 79], 0.05);
  },
  craft: (s, _, own) => {
    for (const at of [0, 0.13, 0.24]) struck(s, at ? "wood" : "stone", 0.2, { ...own, gain: own.gain * (1 - at) });
    chime(s, own, [71, 76], 0.06, 0.08);
  },
  break: (s, _, own, place) => {
    const o = own.gain > place.gain ? own : place;
    s.grains({ place: o, gain: 0.5, wet: 0.2 }, 10, 0.16, 800, 3000, 0.05);
    s.thud({ place: o, gain: 0.4, wet: 0.2 }, 100, 0.18);
  },
  eat: (s, _, own) => [0, 0.21, 0.4].forEach((at) => s.grains({ place: own, gain: 0.14, wet: 0.02, at }, 4, 0.08, 700, 2100, 0.03)),
  drink: (s, _, own) => [0, 0.24, 0.47].forEach((at) => s.tone({ place: own, gain: 0.12, wet: 0.03, at }, 260 + random() * 60, 480, 0.09, "sine", 0.02)),
  bandage: (s, _, own) => {
    s.burst({ place: own, gain: 0.2, wet: 0.03 }, "bandpass", 1500, 2800, 0.24, 1.6, 0.04);
    chime(s, own, [69, 74], 0.05, 0.14);
  },
  hurt: (s, e, own) => {
    s.thud({ place: own, gain: 0.4 + min(0.6, e.amount), wet: 0.08 }, 68, 0.26);
    s.burst({ place: own, gain: 0.3, wet: 0.08 }, "bandpass", 900, 300, 0.12, 1);
    s.throat({ place: own, gain: 0.13, wet: 0.08, at: 0.03 }, [[0, e.who ? 215 : 150, e.who ? 150 : 105, 0.2, 1]], [650, 1150, 2500], { air: 0.7, bend: 1.12 });
  },
  block: (s, _, own) => {
    struck(s, "wood", 0.5, own);
    s.thud({ place: own, gain: 0.4, wet: 0.1 }, 78, 0.2);
  },
  parry: (s, _, own) => {
    s.strike({ place: own, gain: 0.34, wet: 0.7 }, 990, [[1, 1, 1.1], [1.5, 0.8, 0.9], [2.76, 0.5, 0.5], [5.4, 0.3, 0.2]]);
    s.burst({ place: own, gain: 0.3, wet: 0.3 }, "highpass", 4200, 7200, 0.1);
  },
  down: (s, _, own) => {
    s.thud({ place: own, gain: 1, wet: 0.5 }, 42, 0.9);
    s.tone({ place: own, gain: 0.25, wet: 0.7 }, 185, 40, 1.7, "triangle", 0.05);
  },
  revived: (s, _, own) => chime(s, own, [62, 69, 74, 78], 0.13),
  death: (s, _, own) => [74, 70, 65, 62, 50].forEach((m, i) => s.strike({ place: own, gain: 0.12, wet: 0.9, at: i * 0.2 }, hz(m), BELL)),
  respawn: (s, _, own) => {
    s.burst({ place: own, gain: 0.2, wet: 0.6 }, "bandpass", 300, 1800, 0.9, 0.8, 0.4);
    chime(s, own, [57, 64, 69, 76], 0.1, 0.12, 0.8);
  },
  bow: (s, e, own) => {
    s.play(s.pluck(38 + Math.round(e.amount * 5), 0.7), s.now, 0.35, s.send({ place: own, wet: 0.05 }));
    s.burst({ place: own, gain: 0.2 * (0.5 + e.amount * 0.5), wet: 0.05 }, "bandpass", 1500, 3600, 0.14, 1.2, 0.01);
  },
  arrow: (s, _, __, place) => struck(s, "wood", 0.25, place),
  place: (s, e, own) => {
    struck(s, matterOf(e), 0.42 * e.amount, own);
    s.thud({ place: own, gain: 0.35 * e.amount, wet: 0.1, at: 0.03 }, 74, 0.18);
  },
  remove: (s, e, own) => {
    struck(s, matterOf(e), 0.35, own);
    s.burst({ place: own, gain: 0.16, wet: 0.08, at: 0.06 }, "bandpass", 1600, 500, 0.22, 0.8, 0.04);
  },
  repair: (s, _, own) => [0, 0.14, 0.26].forEach((at) => s.strike({ place: own, gain: 0.13, wet: 0.2, at }, 1300 + random() * 200, [[1, 1, 0.12], [2.3, 0.5, 0.07]])),
  collapse: (s, e, _, place) => {
    const m = matterOf(e);
    for (let i = 0; i < 4; i++) struck(s, m, 0.4 * (1 - i * 0.18), { ...place, gain: place.gain * (0.6 + random() * 0.4) });
    s.thud({ place, gain: 0.8, wet: 0.4, at: 0.08 }, 52, 0.5);
    s.grains({ place, gain: 0.3, wet: 0.3, at: 0.1 }, 12, 0.6, 600, 2600, 0.05);
  },
  door: (s, e, _, place) => {
    if (e.amount) s.creak({ place, gain: 0.55, wet: 0.25 }, 34, 0.55, 1);
    else {
      s.creak({ place, gain: 0.35, wet: 0.2 }, 40, 0.2);
      s.thud({ place, gain: 0.45, wet: 0.25, at: 0.16 }, 88, 0.22);
    }
  },
  chest: (s, _, __, place) => {
    s.creak({ place, gain: 0.14, wet: 0.12 }, 48, 0.3);
    s.thud({ place, gain: 0.25, wet: 0.12, at: 0.2 }, 120, 0.12);
  },
  ignite: (s, _, __, place) => {
    s.burst({ place, gain: 0.4, wet: 0.1 }, "bandpass", 300, 1300, 0.6, 0.6, 0.15);
    s.grains({ place, gain: 0.2, wet: 0.06, at: 0.15 }, 9, 0.7, 1500, 4000, 0.02);
  },
  cooked: (s, _, __, place) => {
    s.burst({ place, gain: 0.14, wet: 0.04 }, "highpass", 3400, 5200, 0.7, 0.6, 0.1);
    chime(s, place, [76, 81], 0.1, 0.1);
  },
  smelted: (s, _, __, place) => {
    s.burst({ place, gain: 0.25, wet: 0.1 }, "bandpass", 700, 2600, 0.5, 0.7, 0.08);
    s.strike({ place, gain: 0.16, wet: 0.4, at: 0.2 }, 640, [[1, 1, 0.8], [2.4, 0.5, 0.4]]);
  },
  sleep: (s, _, own) => [69, 65, 62, 57].forEach((m, i) => s.strike({ place: own, gain: 0.08, wet: 0.8, at: i * 0.22 }, hz(m), BELL)),
  wakeup: (s, _, own) => chime(s, own, [57, 62, 69, 74, 78], 0.09, 0.15, 0.8),
  level: (s, _, own) => chime(s, own, [74, 78, 81], 0.085, 0.07),
  learn: (s, _, __, ___, w) => void (w && chime(s, { gain: 1, pan: 0, clear: 1, far: 0 }, [69, 76], 0.05, 0.11, 0.6)),
  unlock: (s, _, own) => chime(s, own, [62, 69, 74, 78, 81, 86], 0.12, 0.1, 0.9),
  splash: (s, e, own, place) => {
    const o = e.who >= 0 ? own : place, g = 0.12 + e.amount * 0.5;
    s.burst({ place: o, gain: g, wet: 0.2 }, "bandpass", 500, 1700, 0.24, 0.7, 0.03);
    s.burst({ place: o, gain: g * 0.6, wet: 0.2, at: 0.09 }, "bandpass", 1900, 700, 0.3, 0.6, 0.05);
    s.bubbles({ place: o, gain: g * 0.4, wet: 0.2, at: 0.1 }, Math.round(3 + e.amount * 8), 0.45);
  },
  swim: (s, _, own) => s.burst({ place: own, gain: 0.11, wet: 0.1 }, "bandpass", 420, 1100, 0.36, 0.7, 0.12),
  glide: (s, _, own) => {
    s.burst({ place: own, gain: 0.4, wet: 0.1 }, "bandpass", 260, 1100, 0.34, 0.8, 0.05);
    s.thud({ place: own, gain: 0.3, wet: 0.1 }, 90, 0.2);
  },
  zip: (s, _, own) => {
    s.strike({ place: own, gain: 0.2, wet: 0.3 }, 700, [[1, 1, 0.4], [2.4, 0.6, 0.2]]);
    s.burst({ place: own, gain: 0.2, wet: 0.2 }, "bandpass", 1500, 3200, 1.6, 5, 0.3);
  },
  read: (s, e, own) => {
    if (e.note?.startsWith("gift:") || TRACES[e.note as TraceId]?.kind === "relic") {
      // Something light, picked up from where it lay for a very long time.
      s.burst({ place: own, gain: 0.12, wet: 0.12 }, "highpass", 2600, 4200, 0.16, 0.5, 0.05);
      s.grains({ place: own, gain: 0.08, wet: 0.2, at: 0.1 }, 6, 0.3, 2400, 5200, 0.03);
      return [62, 69, 71].forEach((m, i) => s.strike({ place: own, gain: 0.07, wet: 0.95, at: 0.18 + i * 0.24 }, hz(m), [[1, 1, 1.9], [2.01, 0.25, 0.9]]));
    }
    s.tone({ place: own, gain: 0.05, wet: 0.2 }, 880, 880, 0.05, "square", 0.004, 2600);
    s.tone({ place: own, gain: 0.05, wet: 0.2, at: 0.08 }, 1320, 1320, 0.09, "square", 0.004, 2600);
    if (e.amount) chime(s, own, [66, 73], 0.06, 0.2, 0.8);
  },
  plate: (s, e, own) => {
    // Stone that hums back.
    s.tone({ place: own, gain: 0.12, wet: 0.7 }, hz(38), hz(38), 1.4, "triangle", 0.3, 500);
    s.burst({ place: own, gain: 0.1, wet: 0.4 }, "bandpass", 300, 900, 0.7, 1.4, 0.25);
    if (e.note) [74, 81, 86].forEach((m, i) => s.strike({ place: own, gain: 0.05, wet: 1, at: 0.25 + i * 0.13 }, hz(m), [[1, 1, 1.6], [2.76, 0.2, 0.5]]));
  },
  dry: (s) => {
    [50, 57, 62, 66, 69, 74].forEach((m, i) => s.tone({ gain: 0.05, wet: 0.9, at: i * 0.07 }, hz(m), hz(m), 3, "triangle", 0.5, 1800));
    [86, 81, 93].forEach((m, i) => s.strike({ gain: 0.07, wet: 1, at: 0.5 + i * 0.22 }, hz(m), [[1, 1, 2], [2.01, 0.3, 1]]));
  },
  echo: (s, _, __, place) => {
    // A breath drawn backwards, then a room that is not this one.
    const o = { ...place, gain: max(0.5, place.gain), clear: 1 };
    s.burst({ place: o, gain: 0.22, wet: 0.9 }, "bandpass", 380, 1900, 1.5, 1.1, 1.25);
    [57, 58, 64].forEach((m, i) => s.tone({ place: o, gain: 0.045, wet: 1, at: 1.1 + i * 0.12 }, hz(m), hz(m - 0.15), 5, "sine", 1.4));
    for (let i = 0; i < 5; i++) s.throat({ place: o, gain: 0.03, wet: 1, at: 2 + i * 0.75 + random() * 0.4 }, [[0, 130 + random() * 60, 110, 0.3, 0.5]], [420 + random() * 200, 1200, 2400], { air: 0.9, shake: 3 });
  },
  vow: (s) => {
    s.thud({ gain: 0.8, wet: 1 }, 41, 1.6);
    s.strike({ gain: 0.24, wet: 1 }, hz(38), [[1, 1, 5], [1.5, 0.5, 4], [2.76, 0.35, 2.6], [5.4, 0.16, 1.2]]);
    [50, 57, 62, 64].forEach((m, i) => s.tone({ gain: 0.06, wet: 1, at: 0.9 + i * 0.3 }, hz(m), hz(m), 4.5, "triangle", 1.1, 1500));
  },
  crate: (s, e, own) => {
    s.creak({ place: own, gain: 0.2, wet: 0.3 }, 60, 0.35, 0.7);
    s.burst({ place: own, gain: 0.3, wet: 0.2, at: 0.1 }, "highpass", 2600, 900, 0.5, 0.6, 0.04);
    chime(s, own, e.amount > 1 ? [69, 74, 78, 81] : [69, 74], 0.08, 0.1, 0.6);
  },
  lever: (s, _, own) => {
    s.creak({ place: own, gain: 0.3, wet: 0.5 }, 38, 0.5, 0.6);
    s.thud({ place: own, gain: 0.7, wet: 0.6, at: 0.42 }, 64, 0.35);
    s.strike({ place: own, gain: 0.2, wet: 0.7, at: 0.42 }, 280, [[1, 1, 0.9], [2.7, 0.5, 0.5]]);
  },
  cell: (s, _, own) => {
    s.thud({ place: own, gain: 0.6, wet: 0.5 }, 76, 0.25);
    s.tone({ place: own, gain: 0.14, wet: 0.5, at: 0.1 }, 110, 440, 1.1, "sawtooth", 0.4, 1200);
  },
  lift: (s, _, __, place) => s.strike({ place, gain: 0.25, wet: 0.5 }, 440, [[1, 1, 0.8], [2.01, 0.5, 0.5]]),
  site: (s) => [50, 62, 69, 76].forEach((m, i) => s.tone({ gain: 0.055, wet: 0.9, at: i * 0.16 }, hz(m), hz(m), 2.4, "triangle", 0.12)),
  ping: (s, _, __, place) => {
    const o = { ...place, gain: max(0.5, place.gain), clear: 1 };
    s.strike({ place: o, gain: 0.13, wet: 0.5 }, hz(83), [[1, 1, 0.35], [2.4, 0.4, 0.14]]);
    s.strike({ place: o, gain: 0.13, wet: 0.5, at: 0.12 }, hz(90), [[1, 1, 0.6], [2.4, 0.4, 0.2]]);
  },
  save: (s, _, own) => chime(s, own, [78, 81], 0.05, 0.08),
  nope: (s, _, own) => {
    s.tone({ place: own, gain: 0.09, wet: 0.03 }, 170, 150, 0.09, "square", 0.003, 900);
    s.tone({ place: own, gain: 0.09, wet: 0.03, at: 0.1 }, 140, 125, 0.12, "square", 0.003, 900);
  },
  harvest: (s, _, own) => {
    s.grains({ place: own, gain: 0.2, wet: 0.04 }, 7, 0.2, 1300, 3800, 0.04, 1.4);
    chime(s, own, [76, 79], 0.05, 0.08);
  },
  plant: (s, _, own) => {
    s.burst({ place: own, gain: 0.2, wet: 0.03 }, "lowpass", 700, 300, 0.16, 0.7, 0.03);
    s.grains({ place: own, gain: 0.12, wet: 0.03, at: 0.08 }, 5, 0.14, 700, 1800);
  },
};
