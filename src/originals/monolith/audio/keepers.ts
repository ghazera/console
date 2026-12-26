// The keepers of the lower halls, and what the machines and companions of the players
// say. Everything is made of the same workshop as the rest.
import type { Cue, Happening, World } from "../sim/state";
import type { Place, Synth } from "./synth";

const { random, min } = Math;
type Give = (s: Synth, e: Happening, own: Place, place: Place, w: World) => void;
const wide = (p: Place, k = 2.4): Place => ({ ...p, gain: min(1, p.gain * k) });
type Kind = "mother" | "titan" | "king" | "leviathan" | "colosse";
const by = (say: Partial<Record<Kind, (s: Synth, p: Place, k: number) => void>>): Give => (s, e, _, p) => (say[e.note as Kind] ?? say.titan)?.(s, p, e.amount);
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
/** A song made for a longer sea than this one. */
const song = (s: Synth, place: Place, gain: number, base: number, hold: number, bend = 1.5) => {
  s.throat({ place, gain, wet: 1 }, [[0, base, base * bend, hold * 0.55, 0.9], [hold * 0.5, base * bend, base * 0.8, hold * 0.7, 1]], [300, 680, 1700], { rough: 5, air: 0.25, shake: 2.2, bend: 1.35 });
  s.throat({ place, gain: gain * 0.55, wet: 1, at: 0.12 }, [[0, base * 2.02, base * 2 * bend, hold * 0.5, 0.7], [hold * 0.5, base * 2 * bend, base * 1.5, hold * 0.6, 0.8]], [520, 1300, 2600], { air: 0.15, shake: 3.4, type: "triangle" });
  s.tone({ place, gain: gain * 0.5, wet: 0.6 }, base * 0.5, base * 0.42, hold, "sine", 0.3);
};
/** A lake that shifts, with an engine inside. */
const floe = (s: Synth, place: Place, gain: number, base: number, hold: number) => {
  s.creak({ place, gain: gain * 0.9, wet: 1 }, base * 0.45, hold, 1.1, 10);
  s.throat({ place, gain: gain * 0.7, wet: 1 }, [[0, base, base * 0.58, hold, 1]], [210, 560, 2100], { rough: 17, air: 0.5, bend: 1.4 });
  for (let i = 0; i < 4; i++) s.tone({ place, gain: gain * 0.16, wet: 1, at: random() * hold * 0.7 }, 2300 + random() * 900, 150, 0.5, "sine", 0.002);
  s.grains({ place, gain: gain * 0.35, wet: 0.6 }, 10, hold * 0.6, 1700, 5200, 0.04, 6);
};
const wash = (s: Synth, place: Place, gain: number, hold: number, at = 0) => {
  s.burst({ place, gain, wet: 0.5, at }, "lowpass", 260, 2100, hold, 0.6, hold * 0.3);
  s.burst({ place, gain: gain * 0.5, wet: 0.5, at: at + hold * 0.4 }, "highpass", 2600, 1500, hold, 0.6, hold * 0.4);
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
    leviathan: (s, p) => {
      wash(s, { ...wide(p), gain: 1 }, 0.9, 3);
      song(s, { ...wide(p), gain: 1 }, 0.55, 74, 3.6, 1.7);
    },
    colosse: (s, p) => {
      for (let i = 0; i < 3; i++) s.thud({ place: { ...wide(p), gain: 1 }, gain: 0.7 + i * 0.25, wet: 0.8, at: i * 0.7 }, 40, 0.5);
      s.burst({ place: { ...wide(p), gain: 1 }, gain: 1, wet: 0.8, at: 2.1 }, "highpass", 2400, 700, 0.5, 0.7, 0.002);
      floe(s, { ...wide(p), gain: 1 }, 0.6, 52, 3.4);
    },
  }),
  wroar: by({ mother: (s, p, k) => gurgle(s, wide(p), 0.6 * k, 74, 1.7), titan: (s, p, k) => girder(s, wide(p), 0.6 * k, 66, 1.8), king: (s, p, k) => choir(s, wide(p), 0.42 * k, 165, 1.8, 1.5), leviathan: (s, p, k) => song(s, wide(p), 0.6 * k, 98, 2.3, 1.6), colosse: (s, p, k) => floe(s, wide(p), 1.15 * k, 60, 2) }),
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
    leviathan: (s, p, k) => {
      s.thud({ place: wide(p), gain: 1.2 * k, wet: 0.8 }, 36, 0.9);
      wash(s, wide(p), 0.8 * k, 1.1);
    },
    colosse: (s, p, k) => {
      s.thud({ place: wide(p), gain: 1.2 * k, wet: 1 }, 38, 0.8);
      s.tone({ place: wide(p), gain: 0.4 * k, wet: 1 }, 2800, 110, 0.7, "sine", 0.002);
      s.grains({ place: wide(p), gain: 0.5 * k, wet: 0.5 }, 16, 0.7, 1500, 5600, 0.04, 7);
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
    leviathan: (s, p) => {
      s.burst({ place: wide(p), gain: 0.9, wet: 0.5 }, "bandpass", 110, 620, 0.7, 0.8, 0.3);
      wash(s, wide(p), 0.4, 0.8, 0.2);
    },
  }),
  wspit: (s, e, _, p) => {
    if (e.note === "steam") {
      steam(s, wide(p), 0.55, 1.9);
      return s.tone({ place: wide(p), gain: 0.12, wet: 0.6 }, 1900, 2350, 1.6, "sine", 0.12);
    }
    if (e.note === "colosse") {
      s.thud({ place: wide(p), gain: 0.7, wet: 0.5 }, 74, 0.25);
      return s.grains({ place: wide(p), gain: 0.6, wet: 0.6 }, 9, 0.4, 2100, 6200, 0.04, 8);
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
  // --- The sea and the cold -------------------------------------------------------------------
  harpoon: (s, _, own, p) => {
    s.thud({ place: own, gain: 0.9, wet: 0.3 }, 92, 0.2);
    s.burst({ place: own, gain: 0.8, wet: 0.3 }, "bandpass", 3200, 600, 0.16, 0.9, 0.001);
    s.grains({ place: own, gain: 0.3, wet: 0.2, at: 0.05 }, 16, 0.7, 1200, 2600, 0.02, 7);
    s.strike({ place: wide(p), gain: 0.3, wet: 0.6, at: 0.3 }, 260, [[1, 1, 0.5], [2.4, 0.5, 0.3]]);
  },
  whook: (s, _, __, p) => {
    // The cable takes the weight and holds.
    s.creak({ place: wide(p), gain: 0.7, wet: 0.8 }, 74, 1.2, 1.4, 12);
    s.tone({ place: wide(p), gain: 0.3, wet: 0.9 }, 82, 164, 0.9, "sawtooth", 0.2, 900);
    song(s, wide(p), 0.35, 120, 1.2, 0.7);
  },
  icebreak: (s, e, _, p) => {
    const o = wide(p);
    s.burst({ place: o, gain: 0.9 * e.amount, wet: 0.6 }, "highpass", 2600, 900, 0.12, 0.7, 0.001);
    s.tone({ place: o, gain: 0.45 * e.amount, wet: 1 }, 3200, 120, 0.6, "sine", 0.002);
    s.grains({ place: o, gain: 0.55 * e.amount, wet: 0.5 }, 18, 0.8, 1400, 5600, 0.05, 6);
    wash(s, o, 0.45 * e.amount, 0.9, 0.12);
  },
  avalanche: (s, _, __, p) => {
    const o = { ...wide(p), gain: Math.max(0.55, wide(p).gain) };
    s.burst({ place: o, gain: 0.5, wet: 0.9 }, "highpass", 1800, 700, 0.1);
    s.burst({ place: o, gain: 1.1, wet: 0.9, at: 0.2 }, "lowpass", 70, 520, 5.4, 0.7, 2.2);
    s.burst({ place: o, gain: 0.35, wet: 0.7, at: 1 }, "bandpass", 700, 2600, 4.2, 0.5, 2);
    for (let i = 0; i < 6; i++) s.thud({ place: o, gain: 0.5, wet: 0.8, at: 0.6 + random() * 3.4 }, 36 + random() * 18, 0.6);
  },
  buried: (s, _, own) => {
    s.thud({ place: own, gain: 1, wet: 0.1 }, 48, 0.5);
    s.burst({ place: own, gain: 0.7, wet: 0.02 }, "lowpass", 900, 90, 1.4, 0.6, 0.01);
  },
  // Three on a pane of ice. Sometimes three come back.
  knock: (s, e, _, p) => [0, 0.3, 0.6].forEach((at) => {
    const o = { ...p, gain: Math.max(e.note === "back" ? 0.35 : 0.6, p.gain), clear: 1 };
    s.thud({ place: o, gain: 0.35 * e.amount, wet: e.note === "back" ? 0.9 : 0.3, at }, e.note === "back" ? 128 : 170, 0.1);
    s.strike({ place: o, gain: 0.12 * e.amount, wet: e.note === "back" ? 1 : 0.5, at }, e.note === "back" ? 610 : 880, [[1, 1, 0.12], [2.7, 0.4, 0.06]]);
  }),
  bell: (s, _, own) => {
    s.burst({ place: own, gain: 0.22, wet: 0.2 }, "bandpass", 500, 1300, 0.7, 2, 0.4);
    s.bubbles({ place: own, gain: 0.2, wet: 0.2 }, 5, 0.6);
    s.strike({ place: own, gain: 0.08, wet: 1 }, 233, [[1, 1, 2.2], [2.4, 0.4, 1.2]]);
  },
  sail: (s, e, own) => {
    s.burst({ place: own, gain: 0.16 * (0.4 + e.amount), wet: 0.1 }, "lowpass", 380, 1500, 0.7, 0.7, 0.25);
    if (random() < 0.3) s.creak({ place: own, gain: 0.1, wet: 0.1 }, 58, 0.4, 0.8, 9);
  },
  chill: (s, _, own) => {
    s.grains({ place: own, gain: 0.3, wet: 0.3 }, 10, 0.5, 3200, 7600, 0.03, 9);
    s.burst({ place: own, gain: 0.3, wet: 0.2 }, "bandpass", 5200, 2600, 0.5, 1, 0.08);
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
    if (e.note === "leviathan") song(s, o, 0.45, 150, 1, 0.6);
    s.burst({ place: o, gain: 0.9, wet: 0.6 }, "highpass", 2200, 700, 0.1);
    s.strike({ place: o, gain: 0.55, wet: 1 }, e.note === "king" ? 880 : e.note === "colosse" ? 620 : 146, [[1, 1, 1.9], [2.32, 0.6, 1.2], [4.25, 0.4, 0.7], [6.6, 0.2, 0.3]]);
    s.grains({ place: o, gain: 0.45, wet: 0.5, at: 0.05 }, 18, 0.9, 900, 5200, 0.05);
  },
  wsplit: (s, _, __, p) => choir(s, wide(p), 0.35, 220, 2.4, 0.5),
  wburst: (s, e, _, p) => {
    if (e.note === "leviathan") {
      s.creak({ place: wide(p), gain: 0.5, wet: 0.6 }, 90, 0.5, 1.6, 12);
      s.strike({ place: wide(p), gain: 0.4, wet: 0.8, at: 0.2 }, 310, [[1, 1, 0.9], [2.4, 0.6, 0.5]]);
      return s.burst({ place: wide(p), gain: 0.6, wet: 0.5, at: 0.2 }, "bandpass", 2600, 500, 0.3, 0.9, 0.002);
    }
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
  winhale: (s, e, _, p) => {
    if (e.note === "leviathan") {
      // The sea leaves, all at once, on tiptoe.
      s.burst({ place: { ...wide(p), gain: 1 }, gain: 0.8, wet: 0.7 }, "lowpass", 1500, 160, 2.6, 0.7, 0.6);
      return song(s, { ...wide(p), gain: 0.9 }, 0.35, 66, 2.6, 0.8);
    }
    if (e.note === "colosse") steam(s, wide(p), 0.4, 2.4, 0.3);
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
  wstep: by({ mother: () => {}, colosse: (s, p) => {
    s.thud({ place: wide(p, 1.8), gain: 0.8, wet: 0.7 }, 42, 0.4);
    s.tone({ place: p, gain: 0.16, wet: 1 }, 1700 + random() * 900, 140, 0.45, "sine", 0.002);
  }, titan: (s, p) => (s.thud({ place: wide(p, 1.8), gain: 0.75, wet: 0.6 }, 40, 0.4), s.strike({ place: p, gain: 0.14, wet: 0.5 }, 190 + random() * 20, [[1, 1, 0.4], [2.7, 0.5, 0.2]])), king: (s, p) => s.grains({ place: p, gain: 0.12, wet: 0.5 }, 3, 0.12, 900, 2600, 0.03) }),
  wdead: (s, e, _, p) => {
    const o = { ...p, gain: 1 };
    if (e.note === "king") choir(s, o, 0.45, 220, 5, 0.25);
    else if (e.note === "mother") {
      gurgle(s, o, 0.6, 70, 4);
      s.burst({ place: o, gain: 0.8, wet: 1, at: 2 }, "lowpass", 700, 60, 3.6, 0.7, 0.3);
    } else if (e.note === "leviathan") {
      song(s, o, 0.6, 88, 5.6, 0.55);
      wash(s, o, 0.9, 3.4, 2.2);
    } else if (e.note === "colosse") {
      floe(s, o, 0.6, 56, 4.2);
      // The fan slows, and slows, and then there is only the lake.
      for (let i = 0; i < 9; i++) s.burst({ place: o, gain: 0.3 - i * 0.025, wet: 0.7, at: 1 + i * i * 0.075 + i * 0.12 }, "bandpass", 340 - i * 22, 180, 0.16 + i * 0.03, 1.2, 0.06);
      s.thud({ place: o, gain: 1.5, wet: 1, at: 3.2 }, 30, 1.8);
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
