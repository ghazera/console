// The three keepers of the lower halls, and what the machines and companions of the players
// say. Everything is made of the same workshop as the rest.
import type { Cue, Happening, World } from "../sim/state";
import type { Place, Synth } from "./synth";

const { random, min } = Math;
type Give = (s: Synth, e: Happening, own: Place, place: Place, w: World) => void;
const wide = (p: Place, k = 2.4): Place => ({ ...p, gain: min(1, p.gain * k) });
type Kind = "mother" | "titan" | "king";
const by = (say: Record<Kind, (s: Synth, p: Place, k: number) => void>): Give => (s, e, _, p) => (say[e.note as Kind] ?? say.titan)(s, p, e.amount);
/** Mud, lungs and something swallowing. */
const gurgle = (s: Synth, place: Place, gain: number, base: number, hold: number) => {
  s.throat({ place, gain, wet: 0.7 }, [[0, base, base * 0.62, hold, 1]], [240, 520, 1300], { rough: 13, air: 0.9, bend: 1.6 });
  for (let i = 0; i < 6; i++) s.tone({ place, gain: gain * 0.35, wet: 0.4, at: random() * hold }, 90 + random() * 120, 260 + random() * 260, 0.09, "sine", 0.02);
};
/** Tons of steel that turn on dry bearings. */
const girder = (s: Synth, place: Place, gain: number, base: number, hold: number) => {
  s.throat({ place, gain: gain * 0.8, wet: 1 }, [[0, base, base * 0.7, hold, 1], [hold * 0.5, base * 0.94, base * 0.6, hold * 0.8, 0.8]], [190, 520, 1450], { rough: 21, air: 0.15, bend: 1.2 });
  s.creak({ place, gain: gain * 0.7, wet: 1 }, base * 0.5, hold, 0.9, 8);
  s.strike({ place, gain: gain * 0.3, wet: 1 }, base * 2.1, [[1, 1, hold * 1.4], [2.31, 0.5, hold], [4.2, 0.3, hold * 0.5]]);
};
/** A choir with no breath in it: several voices that almost agree. */
const choir = (s: Synth, place: Place, gain: number, base: number, hold: number, bend = 1) => {
  [1, 1.007, 1.498, 2.01, 2.99].forEach((r, i) => s.throat({ place: { ...place, pan: place.pan + (i - 2) * 0.12 }, gain: gain / (1.4 + i * 0.6), wet: 1, at: i * 0.05 }, [[0, base * r, base * r * bend, hold, 1]], [480, 1050, 2700], { air: 0.5, shake: 3 + i, bend: 1.05 }));
};
const steam = (s: Synth, place: Place, gain: number, hold: number, at = 0) => s.burst({ place, gain, wet: 0.5, at }, "bandpass", 5200, 1900, hold, 0.7, 0.03);
export const KEEPERS: Partial<Record<Cue, Give>> = {
  wwake: by({
    mother: (s, p) => {
      s.burst({ place: wide(p), gain: 1, wet: 1 }, "lowpass", 60, 460, 2.2, 0.8, 1.7);
      gurgle(s, { ...wide(p), gain: 1 }, 0.55, 62, 2.6);
    },
    titan: (s, p) => {
      for (let i = 0; i < 4; i++) s.strike({ place: wide(p), gain: 0.3, wet: 1, at: i * 0.42 }, 96 + i * 7, [[1, 1, 1.2], [2.31, 0.6, 0.8], [4.2, 0.3, 0.4]]);
      girder(s, { ...wide(p), gain: 1 }, 0.6, 58, 3);
    },
    king: (s, p) => choir(s, { ...wide(p), gain: 1 }, 0.4, 110, 4, 1.06),
  }),
  wroar: by({ mother: (s, p, k) => gurgle(s, wide(p), 0.6 * k, 74, 1.7), titan: (s, p, k) => girder(s, wide(p), 0.6 * k, 66, 1.8), king: (s, p, k) => choir(s, wide(p), 0.42 * k, 165, 1.8, 1.5) }),
  wslam: by({
    mother: (s, p, k) => {
      s.thud({ place: wide(p), gain: 0.9 * k, wet: 0.7 }, 44, 0.6);
      s.burst({ place: wide(p), gain: 0.7 * k, wet: 0.4 }, "lowpass", 1700, 210, 0.5, 0.8, 0.004);
    },
    titan: (s, p, k) => {
      s.thud({ place: wide(p), gain: 1.1 * k, wet: 1 }, 34, 1);
      s.strike({ place: wide(p), gain: 0.4 * k, wet: 1 }, 104, [[1, 1, 1.9], [2.32, 0.7, 1.2], [4.25, 0.4, 0.7]]);
      s.grains({ place: wide(p), gain: 0.4 * k, wet: 0.4 }, 10, 0.5, 700, 3200, 0.05);
    },
    king: (s, p, k) => {
      s.thud({ place: wide(p), gain: 0.7 * k, wet: 0.9 }, 58, 0.5);
      s.grains({ place: wide(p), gain: 0.35 * k, wet: 0.7 }, 14, 0.6, 1600, 6200, 0.03);
    },
  }),
  wswipe: by({
    mother: (s, p) => s.burst({ place: wide(p), gain: 0.6, wet: 0.3 }, "bandpass", 190, 900, 0.45, 0.9, 0.18),
    titan: (s, p) => {
      s.burst({ place: wide(p), gain: 0.75, wet: 0.5 }, "bandpass", 130, 760, 0.55, 0.9, 0.24);
      s.creak({ place: wide(p), gain: 0.35, wet: 0.5 }, 40, 0.5, 1.4, 10);
    },
    king: (s, p) => {
      s.burst({ place: wide(p), gain: 0.4, wet: 0.5 }, "bandpass", 700, 4400, 0.24, 1.2, 0.07);
      s.tone({ place: p, gain: 0.12, wet: 0.8, at: 0.1 }, 1760, 1740, 0.6, "sine", 0.01);
    },
  }),
  wspit: (s, e, _, p) => {
    if (e.note === "steam") {
      steam(s, wide(p), 0.55, 1.9);
      return s.tone({ place: wide(p), gain: 0.12, wet: 0.6 }, 1900, 2350, 1.6, "sine", 0.12);
    }
    if (e.note === "king") return s.grains({ place: wide(p), gain: 0.5 * e.amount, wet: 0.7 }, 7, 0.4, 2100, 5200, 0.05, 9);
    s.burst({ place: wide(p), gain: min(1, 1.1 * e.amount), wet: 0.35 }, "bandpass", e.note === "titan" ? 380 : 620, 160, 0.42, 0.8, 0.01);
    if (e.note === "mother") s.thud({ place: wide(p), gain: 0.4, wet: 0.3 }, 92, 0.2);
    if (e.note === "titan") steam(s, p, 0.2, 0.5, 0.06);
  },
  wrise: (s, _, __, p) => {
    s.creak({ place: wide(p), gain: 0.35, wet: 0.4 }, 52, 0.7, 1.5, 9);
    s.burst({ place: wide(p), gain: 0.45, wet: 0.3 }, "lowpass", 160, 900, 0.8, 0.9, 0.4);
  },
  wcut: (s, e, _, p) => {
    s.burst({ place: wide(p), gain: 0.7, wet: 0.2 }, "bandpass", 2300, 420, 0.3, 0.9, 0.002);
    if (e.note !== "king") gurgle(s, wide(p), 0.35, 150, 0.5);
    s.thud({ place: wide(p), gain: 0.6, wet: 0.2, at: 0.25 }, 72, 0.3);
  },
  wpour: (s, e, _, p) => {
    // Metal is heavier than water and says so.
    const o = { ...wide(p), gain: Math.max(0.3, wide(p).gain) };
    s.creak({ place: o, gain: 0.4 * e.amount, wet: 1 }, 30, 1, 0.8, 7);
    s.burst({ place: o, gain: 0.9 * e.amount, wet: 0.8, at: 0.5 }, "lowpass", 90, 420, 3.6, 0.7, 0.7);
    for (let i = 0; i < 8; i++) s.burst({ place: o, gain: 0.3 * e.amount, wet: 0.4, at: 0.7 + random() * 2.6 }, "bandpass", 2600 + random() * 2600, 1200, 0.05, 2);
  },
  wwater: (s, _, __, p) => {
    s.burst({ place: wide(p), gain: 0.8, wet: 0.6 }, "lowpass", 300, 1800, 2.6, 0.7, 0.5);
    steam(s, wide(p), 0.35, 2, 0.8);
  },
  wcrack: (s, e, _, p) => {
    const o = wide(p);
    s.burst({ place: o, gain: 0.9, wet: 0.6 }, "highpass", 2200, 700, 0.1);
    s.strike({ place: o, gain: 0.55, wet: 1 }, e.note === "king" ? 880 : 146, [[1, 1, 1.9], [2.32, 0.6, 1.2], [4.25, 0.4, 0.7], [6.6, 0.2, 0.3]]);
    s.grains({ place: o, gain: 0.45, wet: 0.5, at: 0.05 }, 18, 0.9, 900, 5200, 0.05);
  },
  wsplit: (s, _, __, p) => choir(s, wide(p), 0.35, 220, 2.4, 0.5),
  wburst: (s, _, __, p) => {
    s.burst({ place: wide(p), gain: 0.5, wet: 0.8 }, "bandpass", 3400, 500, 0.5, 0.9, 0.004);
    choir(s, p, 0.2, 440, 0.4, 0.4);
  },
  wbind: (s, _, __, p) => {
    s.creak({ place: wide(p), gain: 0.5, wet: 0.5 }, 120, 0.7, 2, 16);
    s.tone({ place: wide(p), gain: 0.2, wet: 0.8 }, 330, 660, 0.9, "triangle", 0.3);
  },
  wbeat: (s, e, _, p) => {
    s.tone({ place: wide(p, 1.6), gain: 0.42 * e.amount, wet: 0.2 }, 78, 42, 0.18);
    s.tone({ place: wide(p, 1.6), gain: 0.3 * e.amount, wet: 0.2, at: 0.19 }, 68, 38, 0.2);
  },
  winhale: (s, _, __, p) => {
    s.burst({ place: wide(p), gain: 0.9, wet: 0.6 }, "bandpass", 170, 1300, 2.8, 0.8, 2.5);
    s.throat({ place: wide(p), gain: 0.35, wet: 0.7 }, [[0, 46, 88, 2.8, 1]], [260, 620, 1500], { rough: 11, air: 1.6 });
  },
  wflood: (s, _, __, p) => {
    s.creak({ place: wide(p), gain: 0.4, wet: 1 }, 28, 2, 0.8, 7);
    s.burst({ place: { ...wide(p), gain: 1 }, gain: 0.7, wet: 0.7, at: 0.4 }, "lowpass", 140, 900, 5, 0.7, 2.6);
  },
  wphase: (s, e, own, p, w) => {
    s.strike({ place: wide(p), gain: 0.5, wet: 1 }, e.note === "king" ? 196 : 82, [[1, 1, 3.4], [2.32, 0.7, 2.4], [4.25, 0.5, 1.4], [6.63, 0.3, 0.7]]);
    KEEPERS.wroar!(s, { ...e, amount: 1 }, own, p, w);
  },
  wstep: by({ mother: () => {}, titan: (s, p) => (s.thud({ place: wide(p, 1.8), gain: 0.75, wet: 0.6 }, 40, 0.4), s.strike({ place: p, gain: 0.14, wet: 0.5 }, 190 + random() * 20, [[1, 1, 0.4], [2.7, 0.5, 0.2]])), king: (s, p) => s.grains({ place: p, gain: 0.12, wet: 0.5 }, 3, 0.12, 900, 2600, 0.03) }),
  wdead: (s, e, _, p) => {
    const o = { ...p, gain: 1 };
    if (e.note === "king") choir(s, o, 0.45, 220, 5, 0.25);
    else if (e.note === "mother") {
      gurgle(s, o, 0.6, 70, 4);
      s.burst({ place: o, gain: 0.8, wet: 1, at: 2 }, "lowpass", 700, 60, 3.6, 0.7, 0.3);
    } else {
      girder(s, o, 0.6, 62, 4.4);
      s.thud({ place: o, gain: 1.6, wet: 1, at: 3 }, 28, 2.2);
      steam(s, o, 0.4, 4, 1.4);
    }
    s.strike({ place: o, gain: 0.45, wet: 1, at: 2.8 }, 73.4, [[1, 1, 5], [1.5, 0.6, 4], [2.98, 0.3, 2]]);
  },
};
export const COMPANY: Partial<Record<Cue, Give>> = {
  tame: (s, _, __, p) => [62, 69, 74, 78].forEach((m, i) => s.strike({ place: { ...p, gain: 0.9 }, gain: 0.12, wet: 0.5, at: i * 0.11 }, 440 * 2 ** ((m - 69) / 12), [[1, 1, 1.2], [2, 0.3, 0.6]])),
  mount: (s, e, own) => {
    s.thud({ place: own, gain: 0.3, wet: 0.05 }, 96, 0.14);
    if (["raft", "cart", "buggy"].includes(e.note ?? "")) s.creak({ place: own, gain: 0.16, wet: 0.05, at: 0.05 }, 130, 0.25, 1, 9);
  },
  drill: (s, _, __, p) => {
    s.strike({ place: p, gain: 0.34, wet: 0.3 }, 210, [[1, 1, 0.2], [2.7, 0.5, 0.1]]);
    s.grains({ place: p, gain: 0.6, wet: 0.2 }, 12, 0.6, 400, 1700, 0.05);
  },
  turret: (s, _, __, p) => {
    s.burst({ place: p, gain: 0.95, wet: 0.3 }, "bandpass", 2600, 500, 0.07, 0.8, 0.001);
    s.thud({ place: p, gain: 0.6, wet: 0.2 }, 130, 0.09);
    s.strike({ place: p, gain: 0.12, wet: 0.3 }, 900, [[1, 1, 0.12], [2.7, 0.4, 0.06]]);
  },
  // Close to one ear, and never a word.
  whisper: (s, _, own, p) => {
    const o = { ...own, gain: 0.5 + p.gain * 0.5, pan: Math.max(-1, Math.min(1, own.pan + (random() < 0.5 ? -0.5 : 0.5))) };
    let at = 0;
    for (let i = 0; i < 4 + random() * 3; i++) {
      const f = 900 + random() * 1500, long = 0.07 + random() * 0.13;
      s.burst({ place: o, gain: 0.085, wet: 0.2, at }, "bandpass", f, f * (0.7 + random() * 0.7), long, 5, long * 0.4);
      s.burst({ place: o, gain: 0.04, wet: 0.2, at }, "bandpass", 3600 + random() * 1800, 4200, long * 0.6, 3, 0.02);
      at += long + 0.03 + random() * 0.07;
    }
  },
  burn: (s, _, own) => {
    s.burst({ place: own, gain: 0.5, wet: 0.05 }, "highpass", 2600, 5200, 0.7, 0.7, 0.01);
    s.tone({ place: own, gain: 0.2, wet: 0.05 }, 190, 90, 0.2, "sawtooth", 0.004, 900);
  },
  slag: (s, _, __, p) => {
    s.burst({ place: p, gain: 0.45, wet: 0.3 }, "bandpass", 460, 190, 0.3, 1, 0.02);
    s.grains({ place: p, gain: 0.2, wet: 0.2 }, 5, 0.25, 2200, 5200, 0.02);
  },
  slagfall: (s, _, __, p) => {
    s.thud({ place: p, gain: 0.55, wet: 0.5 }, 70, 0.35);
    s.grains({ place: p, gain: 0.35, wet: 0.3 }, 9, 0.6, 1300, 5200, 0.04);
  },
  spore: (s, _, __, p) => s.burst({ place: p, gain: 0.35, wet: 0.5 }, "bandpass", 420, 1700, 0.5, 0.8, 0.04),
  horn: (s, _, __, p) => [233, 294].forEach((f) => s.tone({ place: wide(p), gain: 0.16, wet: 0.6 }, f, f, 0.5, "sawtooth", 0.02, 1500)),
};
