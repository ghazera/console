// Throats and engines: what each creature sounds like, the sky, the great machines, and
// the Iron Stag.
import type { Species } from "../data/creatures";
import type { Cue, Happening, World } from "../sim/state";
import { hz, type Place, type Synth } from "./synth";

const { random, min, max } = Math;
type Mouth = [number, number, number];
type Say = (s: Synth, v: { place: Place; gain: number; wet?: number }) => void;
/** Low mutter, attack warning, long call, last breath. */
interface Throat {
  growl: Say;
  warn: Say;
  die: Say;
}
const beast = (base: number, mouth: Mouth, rough: number, air = 0.2, long = 0.5): Throat => ({
  growl: (s, v) => s.throat(v, [[0, base * (0.9 + random() * 0.2), base * 0.75, long, 0.7], [long * 0.7, base, base * 0.7, long * 0.8, 0.5]], mouth, { rough, air }),
  warn: (s, v) => s.throat({ ...v, gain: v.gain * 1.35 }, [[0, base * 1.1, base * 1.7, long * 0.8, 1]], mouth, { rough: rough * 1.3, air: air * 2, bend: 1.3 }),
  die: (s, v) => s.throat(v, [[0, base * 1.6, base * 0.6, long * 1.5, 1]], mouth, { rough: rough * 0.7, air: air * 2 }),
});
const machine = (base: number, servo = 1): Throat => ({
  growl: (s, v) => {
    s.creak({ ...v, gain: v.gain * 0.6 }, base * 0.4, 0.4, 0.6);
    s.tone({ ...v, gain: v.gain * 0.2 }, base * 3, base * 3.6 * servo, 0.22, "square", 0.02, 1500);
  },
  warn: (s, v) => {
    s.tone({ ...v, gain: v.gain * 0.45 }, base * 2, base * 5 * servo, 0.5, "sawtooth", 0.1, 1900);
    s.creak({ ...v, gain: v.gain * 0.8 }, base * 0.6, 0.45, 1.2);
  },
  die: (s, v) => {
    s.tone({ ...v, gain: v.gain * 0.5 }, base * 5, base * 0.5, 1.1, "sawtooth", 0.02, 1700);
    s.strike({ ...v, gain: v.gain * 0.5, wet: 0.4 }, base * 3, [[1, 1, 0.7], [2.3, 0.6, 0.4], [4.1, 0.4, 0.2]]);
    s.burst({ ...v, gain: v.gain * 0.5 }, "highpass", 3200, 1200, 0.7);
  },
});
const VOICES: Record<Species, Throat> = {
  ramelin: {
    growl: (s, v) => s.throat({ ...v, gain: v.gain * 0.7, wet: 0.4 }, [[0, 470, 560, 0.26, 0.8]], [900, 1500, 2900], { air: 0.3, type: "triangle" }),
    warn: (s, v) => s.throat({ ...v, wet: 0.4 }, [[0, 620, 900, 0.16, 1], [0.2, 900, 680, 0.2, 0.9]], [1000, 1700, 3000], { air: 0.5 }),
    die: (s, v) => s.throat({ ...v, wet: 0.5 }, [[0, 760, 300, 0.7, 1]], [900, 1500, 2900], { air: 0.4 }),
  },
  ferlou: { ...beast(88, [480, 980, 2300], 31, 0.3), warn: (s, v) => s.throat({ ...v, gain: v.gain * 1.4 }, [[0, 130, 250, 0.16, 1], [0.2, 170, 120, 0.22, 0.9]], [620, 1250, 2500], { rough: 44, air: 0.6, bend: 1.4 }) },
  boutoir: beast(58, [330, 760, 1700], 24, 0.4, 0.62),
  carabe: { growl: (s, v) => s.grains({ ...v, gain: v.gain * 0.5 }, 9, 0.6, 500, 1400, 0.04, 6), warn: (s, v) => s.burst({ ...v, gain: v.gain * 0.7 }, "bandpass", 1500, 4200, 0.7, 2, 0.2), die: (s, v) => s.throat(v, [[0, 95, 40, 0.8, 1]], [600, 1500, 3000], { rough: 19, air: 0.7 }) },
  rivet: { growl: (s, v) => s.tone({ ...v, gain: v.gain * 0.25 }, 2100, 2700, 0.05), warn: (s, v) => [0, 0.06, 0.12].forEach((at) => s.tone({ ...v, at, gain: v.gain * 0.3 }, 2500, 3300, 0.04)), die: (s, v) => s.tone({ ...v, gain: v.gain * 0.35 }, 2800, 700, 0.2, "triangle") },
  lucarne: machine(110, 1.4),
  semeur: machine(62),
  argentule: { growl: () => {}, warn: () => {}, die: (s, v) => s.burst({ ...v, gain: v.gain * 0.4 }, "bandpass", 700, 1500, 0.16, 0.8, 0.02) },
  gobeur: beast(72, [260, 640, 1500], 17, 0.5, 0.7),
  rouillard: machine(48, 0.8),
  voile: {
    growl: (s, v) => s.throat({ ...v, wet: 0.7 }, [[0, 330, 250, 0.9, 0.7]], [700, 1700, 3300], { air: 1.6, shake: 9 }),
    warn: (s, v) => s.throat({ ...v, wet: 0.6 }, [[0, 380, 1050, 0.4, 1]], [950, 2100, 3600], { rough: 62, air: 1.2 }),
    die: (s, v) => s.throat({ ...v, wet: 0.9 }, [[0, 900, 180, 1.4, 1]], [900, 1900, 3400], { rough: 40, air: 1.4 }),
  },
  // Dry coals in a bag, and breath over them.
  braisier: { ...beast(66, [380, 860, 1900], 27, 0.7, 0.6), warn: (s, v) => {
    s.throat({ ...v, gain: v.gain * 1.3 }, [[0, 84, 170, 0.5, 1]], [420, 980, 2200], { rough: 38, air: 1.1, bend: 1.5 });
    s.grains({ ...v, gain: v.gain * 0.4 }, 9, 0.5, 1800, 5200, 0.02);
  } },
  escarbille: { growl: (s, v) => s.burst({ ...v, gain: v.gain * 0.3 }, "bandpass", 5200, 3600, 0.04, 5), warn: (s, v) => s.grains({ ...v, gain: v.gain * 0.5 }, 6, 0.2, 3200, 6800, 0.015), die: (s, v) => s.burst({ ...v, gain: v.gain * 0.5 }, "bandpass", 4200, 900, 0.25, 1.4) },
  convoyeur: machine(38, 0.7),
  vigie: { ...machine(92, 1.25), growl: (s, v) => [0, 0.16, 0.32].forEach((at) => s.tone({ ...v, at, gain: v.gain * 0.16 }, 620, 620, 0.06, "square", 0.004, 1500)) },
  fondeur: { ...machine(34, 0.65), warn: (s, v) => {
    s.creak({ ...v, gain: v.gain }, 26, 0.8, 1, 8);
    s.burst({ ...v, gain: v.gain * 0.6, at: 0.2 }, "bandpass", 300, 1500, 0.6, 0.8, 0.3);
  } },
  lanterne: {
    growl: (s, v) => s.throat({ ...v, gain: v.gain * 0.6, wet: 0.8 }, [[0, 290, 350, 0.9, 0.8]], [600, 1200, 2600], { air: 0.25, shake: 4, type: "triangle" }),
    warn: (s, v) => s.throat({ ...v, wet: 0.8 }, [[0, 520, 780, 0.3, 1], [0.32, 780, 520, 0.4, 0.8]], [800, 1500, 2900], { air: 0.4 }),
    die: (s, v) => s.throat({ ...v, wet: 1 }, [[0, 640, 210, 1.3, 1]], [700, 1300, 2700], { air: 0.4, shake: 6 }),
  },
  fileuse: { growl: (s, v) => s.grains({ ...v, gain: v.gain * 0.5 }, 11, 0.5, 1500, 3600, 0.02, 8), warn: (s, v) => {
    s.creak({ ...v, gain: v.gain * 0.8 }, 170, 0.45, 2, 18);
    s.burst({ ...v, gain: v.gain * 0.5 }, "bandpass", 2600, 6200, 0.4, 2, 0.2);
  }, die: (s, v) => s.throat({ ...v, wet: 0.5 }, [[0, 420, 70, 1, 1]], [1100, 2400, 4200], { rough: 58, air: 1.4 }) },
  // Almost a sentence.
  chuchoteur: {
    growl: (s, v) => s.throat({ ...v, gain: v.gain * 0.55, wet: 0.5 }, [[0, 118, 126, 0.16, 0.8], [0.22, 134, 108, 0.24, 0.9], [0.5, 112, 98, 0.3, 0.7]], [610 + random() * 200, 1300, 2500], { air: 1.3, shake: 2 }),
    warn: (s, v) => s.throat({ ...v, wet: 0.6 }, [[0, 150, 420, 0.5, 1]], [760, 1500, 2900], { rough: 47, air: 1.5 }),
    die: (s, v) => s.throat({ ...v, wet: 0.9 }, [[0, 210, 84, 0.5, 1], [0.6, 120, 70, 0.9, 0.7]], [620, 1200, 2500], { air: 1.4 }),
  },
  ombelle: { growl: (s, v) => s.tone({ ...v, gain: v.gain * 0.14, wet: 1 }, hz(76 + Math.floor(random() * 4) * 3), hz(76), 1.4, "sine", 0.3), warn: () => {}, die: (s, v) => s.tone({ ...v, gain: v.gain * 0.3, wet: 1 }, 1320, 330, 0.7, "sine", 0.01) },
  aveugle: { growl: () => {}, warn: () => {}, die: (s, v) => s.burst({ ...v, gain: v.gain * 0.4 }, "bandpass", 900, 2100, 0.14, 0.8, 0.02) },
  avaloir: { growl: (s, v) => s.creak({ ...v, gain: v.gain * 0.6 }, 44, 0.8, 1.2, 14), warn: (s, v) => s.burst({ ...v, gain: v.gain * 0.8 }, "bandpass", 500, 2400, 0.4, 3, 0.2), die: (s, v) => s.burst(v, "bandpass", 1400, 260, 0.8, 1.2, 0.02) },
  // A sail filled, and a note under it.
  raie: {
    growl: (s, v) => s.throat({ ...v, gain: v.gain * 0.6, wet: 0.9 }, [[0, 148, 220, 1.3, 0.8], [1.1, 220, 165, 1.1, 0.6]], [420, 900, 2100], { air: 0.2, shake: 2.4, bend: 1.2, type: "triangle" }),
    warn: (s, v) => s.throat({ ...v, wet: 0.7 }, [[0, 220, 392, 0.5, 1]], [520, 1100, 2400], { air: 0.4, bend: 1.3 }),
    die: (s, v) => s.throat({ ...v, wet: 1 }, [[0, 330, 98, 1.8, 1]], [480, 950, 2200], { air: 0.5, shake: 5 }),
  },
  // Planks, claws, and an old label.
  bernard: {
    growl: (s, v) => {
      s.creak({ ...v, gain: v.gain * 0.5 }, 62, 0.4, 1, 9);
      s.grains({ ...v, gain: v.gain * 0.4, at: 0.1 }, 5, 0.3, 900, 2200, 0.02, 5);
    },
    warn: (s, v) => [0, 0.13, 0.26].forEach((at) => s.strike({ ...v, at, gain: v.gain * 0.6 }, 340, [[1, 1, 0.08], [2.2, 0.6, 0.05]])),
    die: (s, v) => {
      s.grains({ ...v, gain: v.gain * 0.8 }, 12, 0.5, 600, 2600, 0.05);
      s.creak({ ...v, gain: v.gain * 0.6, at: 0.1 }, 50, 0.9, 1.3);
    },
  },
  // What a cable would say if it were hungry.
  murene: {
    growl: (s, v) => s.tone({ ...v, gain: v.gain * 0.3 }, 50, 52, 0.8, "sawtooth", 0.2, 420),
    warn: (s, v) => {
      s.tone({ ...v, gain: v.gain * 0.45 }, 60, 240, 0.55, "sawtooth", 0.3, 1600);
      s.grains({ ...v, gain: v.gain * 0.5, at: 0.2 }, 9, 0.35, 2400, 6200, 0.012);
    },
    die: (s, v) => {
      s.throat(v, [[0, 190, 48, 0.9, 1]], [500, 1300, 3000], { rough: 50, air: 0.9 });
      s.grains({ ...v, gain: v.gain * 0.4 }, 8, 0.6, 2400, 6200, 0.012);
    },
  },
  virgule: { growl: () => {}, warn: () => {}, die: (s, v) => s.tone({ ...v, gain: v.gain * 0.25 }, 1500, 2300, 0.07, "sine", 0.008) },
  // The only word it was given.
  corne: {
    growl: (s, v) => s.tone({ ...v, gain: v.gain * 0.12, wet: 0.7 }, 415, 412, 0.5, "square", 0.06, 1300),
    warn: (s, v) => [[0, 311], [0, 415], [0.62, 311], [0.62, 415]].forEach(([at, f]) => s.tone({ ...v, at, gain: v.gain * 0.3, wet: 1 }, f, f * 0.985, 0.5, "sawtooth", 0.05, 1500)),
    die: (s, v) => s.tone({ ...v, gain: v.gain * 0.5, wet: 0.8 }, 415, 96, 1.5, "sawtooth", 0.02, 1300),
  },
  // In through a valve. Out through a valve. Nobody between.
  scaphandre: {
    growl: (s, v) => {
      s.burst({ ...v, gain: v.gain * 0.5 }, "bandpass", 700, 1500, 0.75, 3, 0.4);
      s.burst({ ...v, gain: v.gain * 0.4, at: 1 }, "bandpass", 1100, 480, 0.8, 2.4, 0.1);
      s.bubbles({ ...v, gain: v.gain * 0.5, at: 1.05 }, 6, 0.7);
    },
    warn: (s, v) => {
      s.strike({ ...v, gain: v.gain * 0.6, wet: 0.8 }, 196, [[1, 1, 1.2], [2.4, 0.5, 0.7], [4.1, 0.25, 0.3]]);
      s.burst({ ...v, gain: v.gain * 0.7, at: 0.1 }, "bandpass", 500, 2300, 0.5, 2, 0.3);
    },
    die: (s, v) => {
      s.burst({ ...v, gain: v.gain * 0.9 }, "bandpass", 2600, 500, 1.6, 1, 0.02);
      s.bubbles({ ...v, gain: v.gain * 0.8 }, 16, 1.4);
      s.strike({ ...v, gain: v.gain * 0.5, wet: 0.8, at: 0.4 }, 130, [[1, 1, 1.6], [2.4, 0.5, 0.9]]);
    },
  },
  grandlaine: { ...beast(52, [300, 700, 1700], 9, 0.35, 0.95), growl: (s, v) => {
    s.throat({ ...v, wet: 0.4 }, [[0, 56 + random() * 10, 48, 1.1, 0.9]], [310, 720, 1700], { rough: 8, air: 0.3, bend: 1.2 });
    s.burst({ ...v, gain: v.gain * 0.3, at: 0.9 }, "bandpass", 900, 380, 0.6, 0.8, 0.1);
  } },
  // Several voices from one place, or one from several.
  blanchard: {
    growl: (s, v) => s.throat({ ...v, gain: v.gain * 0.7, wet: 0.6 }, [[0, 210, 190, 0.5, 0.7], [0.45, 200, 240, 0.35, 0.5]], [820, 1700, 3100], { air: 1.4, rough: 20 }),
    warn: (s, v) => s.throat({ ...v, wet: 0.7 }, [[0, 330, 610, 0.2, 1], [0.22, 610, 520, 0.4, 0.9]], [900, 1800, 3200], { air: 0.7, rough: 33, bend: 1.2 }),
    die: (s, v) => s.throat({ ...v, wet: 0.9 }, [[0, 560, 210, 0.9, 1]], [860, 1700, 3100], { air: 1.1 }),
  },
  fendeur: {
    growl: (s, v) => s.throat({ ...v, gain: v.gain * 0.7, wet: 0.7 }, [[0, 44, 58, 1.2, 0.9]], [220, 520, 1300], { rough: 12, air: 0.1 }),
    // The lake sings where it is about to open.
    warn: (s, v) => [0, 0.16, 0.3].forEach((at) => s.tone({ ...v, at, gain: v.gain * 0.4, wet: 0.9 }, 2600 - at * 2000, 190, 0.32, "sine", 0.002)),
    die: (s, v) => {
      s.throat({ ...v, wet: 0.6 }, [[0, 120, 38, 1.4, 1]], [260, 640, 1500], { rough: 24, air: 0.8 });
      s.grains({ ...v, gain: v.gain * 0.5 }, 9, 0.7, 1800, 5200, 0.03, 7);
    },
  },
  frigoriste: { ...machine(41, 0.75), warn: (s, v) => {
    s.tone({ ...v, gain: v.gain * 0.3 }, 880, 880, 0.12, "square", 0.004, 1800);
    s.tone({ ...v, gain: v.gain * 0.3, at: 0.2 }, 880, 880, 0.12, "square", 0.004, 1800);
    s.burst({ ...v, gain: v.gain * 0.7, at: 0.25 }, "bandpass", 5600, 2400, 0.7, 0.9, 0.2);
  } },
  flocon: { growl: (s, v) => s.tone({ ...v, gain: v.gain * 0.12, wet: 0.7 }, 3100 + random() * 700, 3700, 0.06, "sine", 0.006), warn: () => {}, die: (s, v) => s.grains({ ...v, gain: v.gain * 0.3, wet: 0.5 }, 5, 0.16, 3800, 7200, 0.02, 9) },
};
const voiceOf = (e: Happening) => VOICES[e.note as Species];
const howl = (s: Synth, place: Place) => {
  const f = 270 + random() * 50, v = { place: { ...place, gain: min(1, place.gain * 2) }, gain: 0.3, wet: 0.9 };
  s.throat(v, [[0, f * 0.8, f, 1.9, 1], [1.5, f * 1.02, f * 0.7, 1.2, 0.7]], [520, 900, 2300], { bend: 1.35, shake: 4.4, air: 0.1 });
};
type Give = (s: Synth, e: Happening, own: Place, place: Place, w: World) => void;
const wide = (p: Place, k = 3): Place => ({ ...p, gain: min(1, p.gain * k) });
export const LIVING: Partial<Record<Cue, Give>> = {
  growl: (s, e, _, place) => voiceOf(e)?.growl(s, { place, gain: 0.5 * e.amount }),
  cry: (s, e, _, place) => voiceOf(e)?.warn(s, { place, gain: 0.55 * e.amount }),
  warn: (s, e, _, place) => voiceOf(e)?.warn(s, { place, gain: 0.65 }),
  die: (s, e, _, place) => {
    voiceOf(e)?.die(s, { place, gain: 0.65 });
    s.thud({ place, gain: 0.4, wet: 0.1, at: 0.35 }, 76, 0.25);
  },
  howl: (s, _, __, place) => howl(s, place),
  alarm: (s, _, __, place) => [0, 0.22, 0.44, 0.66].forEach((at, i) => s.tone({ place: wide(place), gain: 0.2, wet: 0.5, at }, i % 2 ? 740 : 990, i % 2 ? 740 : 990, 0.17, "square", 0.01, 2400)),
  zap: (s, e, own, place) => {
    const o = e.who >= 0 ? own : place;
    for (let i = 0; i < 6; i++) s.burst({ place: o, gain: 0.7 * e.amount, wet: 0.2, at: i * 0.028 + random() * 0.02 }, "bandpass", 1800 + random() * 4200, 900, 0.03, 3);
    s.tone({ place: o, gain: 0.3 * e.amount, wet: 0.2 }, 110, 70, 0.24, "sawtooth", 0.004, 1700);
  },
  wing: (s, _, __, place) => [0, 0.07, 0.14, 0.21].forEach((at) => s.burst({ place, gain: 0.09, wet: 0.05, at }, "bandpass", 900, 1800, 0.05, 1.4, 0.012)),
  thunder: (s, e, _, place) => {
    // The light comes first; the sound walks.
    const o = { ...place, gain: 1, clear: max(0.45, place.clear) }, late = min(3.5, place.far / 170), near = max(0, 1 - place.far / 160);
    if (near) {
      s.burst({ place: o, gain: 1.1 * near, wet: 0.6, at: late }, "highpass", 1300, 500, 0.22, 0.6, 0.001);
      s.grains({ place: o, gain: 0.8 * near, wet: 0.5, at: late }, 9, 0.3, 700, 3400, 0.07);
    }
    s.burst({ place: o, gain: 0.8 * e.amount * (0.45 + near), wet: 1, at: late + 0.04 }, "lowpass", 420, 60, 3.4, 0.6, 0.05);
    s.burst({ place: o, gain: 0.5 * (0.4 + near), wet: 1, at: late + 0.6 + random() * 0.4 }, "lowpass", 210, 50, 2.8, 0.7, 0.4);
  },
  siren: (s, _, __, place) => {
    const o = { ...place, gain: max(0.35, place.gain), clear: 0.8, far: max(90, place.far) };
    // An old machine clearing its throat to warn nobody.
    for (const k of [0, 2.7]) for (const [r, d] of [[1, -5], [1, 6], [1.5, 0]]) s.throat({ place: o, gain: 0.15, wet: 1, at: k }, [[0, 98 * r * (1 + d / 1200), 92 * r, 2.4, 1]], [330, 760, 1500], { bend: 1.5, shake: 3, air: 0.02 });
  },
  tornado: (s, _, __, place) => s.burst({ place: { ...place, gain: 0.8 }, gain: 0.7, wet: 1 }, "lowpass", 90, 420, 3.4, 0.7, 2.2),
  quake: (s, e) => {
    s.burst({ gain: e.amount, wet: 0.8 }, "lowpass", 90, 55, 3.6, 0.8, 0.5);
    for (let i = 0; i < 5; i++) s.creak({ gain: 0.2 * e.amount, wet: 1, at: random() * 2.4 }, 26 + random() * 24, 1.2, 1.2, 6);
  },
  debris: (s, _, __, place) => {
    const o = { ...place, gain: max(0.5, place.gain) };
    s.thud({ place: o, gain: 1.4, wet: 1 }, 34, 1.6);
    s.burst({ place: o, gain: 0.8, wet: 0.9 }, "lowpass", 1300, 120, 2.4, 0.6, 0.02);
    s.strike({ place: o, gain: 0.4, wet: 1 }, 74, [[1, 1, 3.2], [2.31, 0.6, 2.4], [4.05, 0.4, 1.4], [6.3, 0.2, 0.7]]);
  },
  titan: (s, _, __, place) => {
    const o = wide(place, 2.5);
    s.thud({ place: o, gain: 1.2, wet: 1 }, 30, 1.2);
    s.creak({ place: o, gain: 0.4, wet: 1, at: 0.4 }, 30, 1.8, 0.8, 6);
  },
  event: (s, _, __, place) => s.strike({ place: { ...place, gain: 0.8 }, gain: 0.2, wet: 1 }, hz(57), [[1, 1, 2.6], [1.5, 0.6, 2], [2.98, 0.3, 1]]),
  outage: (s) => {
    s.tone({ gain: 0.4, wet: 1 }, 130, 22, 3, "sawtooth", 0.05, 500);
    s.thud({ gain: 0.8, wet: 1, at: 0.2 }, 38, 1.2);
  },
  sunback: (s) => {
    s.tone({ gain: 0.3, wet: 1 }, 30, 124, 2.4, "sawtooth", 1.4, 500);
    [57, 64, 69, 76].forEach((m, i) => s.tone({ gain: 0.07, wet: 1, at: 1 + i * 0.13 }, hz(m), hz(m), 2.6, "triangle", 0.2));
  },
  dawn: (s) => [45, 57, 61, 64, 69].forEach((m, i) => s.tone({ gain: 0.05, wet: 1, at: i * 0.35 }, hz(m), hz(m), 4, "triangle", 0.9)),
  dusk: (s) => [45, 57, 60, 64].forEach((m, i) => s.tone({ gain: 0.045, wet: 1, at: i * 0.4 }, hz(m), hz(m), 4, "triangle", 1)),
  power: (s, _, __, place) => {
    const o = { ...place, gain: 0.9 };
    s.tone({ place: o, gain: 0.35, wet: 1 }, 34, 110, 3, "sawtooth", 1.6, 700);
    s.thud({ place: o, gain: 1, wet: 1 }, 46, 0.9);
    [57, 64, 69, 73, 76].forEach((m, i) => s.strike({ gain: 0.12, wet: 1, at: 1.2 + i * 0.16 }, hz(m), [[1, 1, 2], [2, 0.3, 1]]));
  },
  vault: (s, _, __, place) => {
    s.creak({ place: wide(place), gain: 0.5, wet: 1 }, 26, 2.6, 0.6, 7);
    s.thud({ place: wide(place), gain: 1, wet: 1, at: 2.2 }, 42, 0.9);
  },
  gate: (s, _, __, place) => {
    const o = { ...place, gain: 1 };
    for (let i = 0; i < 6; i++) s.creak({ place: o, gain: 0.4, wet: 1, at: i * 1.1 }, 22 + random() * 10, 1.7, 0.7, 6);
    for (let i = 0; i < 4; i++) s.thud({ place: o, gain: 1, wet: 1, at: 0.2 + i * 1.7 }, 34, 1);
    [50, 57, 62, 69, 74].forEach((m, i) => s.tone({ gain: 0.09, wet: 1, at: 2 + i * 0.5 }, hz(m), hz(m), 5, "triangle", 0.8));
  },
};
/** Iron, wind and a very old throat. */
const bellow = (s: Synth, place: Place, gain: number, base: number, hold: number) => {
  s.throat({ place, gain, wet: 1 }, [[0, base, base * 0.55, hold, 1]], [260, 640, 1900], { rough: 27, air: 0.7, bend: 1.5 });
  s.throat({ place, gain: gain * 0.6, wet: 1, at: 0.05 }, [[0, base * 1.51, base * 0.8, hold * 0.9, 1]], [420, 1100, 2700], { rough: 41, air: 0.4, bend: 1.4 });
  s.strike({ place, gain: gain * 0.25, wet: 1 }, 212, [[1, 1, hold * 1.6], [2.76, 0.5, hold], [5.4, 0.25, hold * 0.6]]);
};
export const STAG: Partial<Record<Cue, Give>> = {
  stagwake: (s, _, __, p) => {
    s.creak({ place: wide(p), gain: 0.5, wet: 1 }, 24, 2.2, 0.8, 7);
    bellow(s, { ...wide(p), gain: 1 }, 0.45, 96, 2.4);
  },
  stagstep: (s, e, _, p) => {
    s.thud({ place: wide(p, 1.6), gain: 0.25 + e.amount * 0.45, wet: 0.35 }, 52, 0.22);
    s.strike({ place: p, gain: 0.12 * e.amount, wet: 0.35 }, 330 + random() * 40, [[1, 1, 0.2], [2.7, 0.5, 0.1]]);
  },
  stagroar: (s, e, _, p) => bellow(s, wide(p), 0.5 * e.amount, 118, 1.7),
  stagcharge: (s, _, __, p) => {
    // Two scrapes of the hoof: the only warning.
    for (const at of [0, 0.34]) s.burst({ place: wide(p), gain: 0.45, wet: 0.4, at }, "bandpass", 900, 380, 0.24, 1.4, 0.05);
    s.throat({ place: wide(p), gain: 0.35, wet: 0.5, at: 0.5 }, [[0, 80, 150, 0.5, 1]], [300, 760, 2000], { rough: 34, air: 1.2 });
  },
  stagram: (s, _, __, p) => {
    s.thud({ place: wide(p), gain: 1.5, wet: 1 }, 40, 1);
    s.strike({ place: wide(p), gain: 0.5, wet: 1 }, 118, [[1, 1, 2.6], [2.32, 0.7, 1.8], [4.25, 0.5, 1], [6.63, 0.3, 0.5]]);
    s.grains({ place: wide(p), gain: 0.5, wet: 0.5 }, 16, 0.8, 600, 2800, 0.06);
  },
  stagswipe: (s, _, __, p) => {
    s.burst({ place: wide(p), gain: 0.6, wet: 0.3 }, "bandpass", 240, 1300, 0.42, 0.9, 0.16);
    s.strike({ place: p, gain: 0.12, wet: 0.5, at: 0.18 }, 620, [[1, 1, 0.5], [2.7, 0.5, 0.3]]);
  },
  stagstomp: (s, e, _, p) => {
    s.thud({ place: wide(p), gain: 1.2 * e.amount, wet: 0.9 }, 38, 0.9);
    s.burst({ place: wide(p), gain: 0.6, wet: 0.6 }, "lowpass", 1200, 160, 0.9, 0.7, 0.01);
  },
  stagbolt: (s, _, __, p) => {
    s.burst({ place: wide(p), gain: 0.7, wet: 0.6 }, "highpass", 1800, 600, 0.16);
    s.grains({ place: wide(p), gain: 0.5, wet: 0.4 }, 8, 0.22, 1200, 5200, 0.03);
    s.tone({ place: wide(p), gain: 0.35, wet: 0.5 }, 160, 45, 0.4, "sawtooth", 0.002, 1500);
  },
  stagroot: (s, _, __, p) => {
    s.creak({ place: wide(p), gain: 0.6, wet: 0.5 }, 34, 1, 1.5, 11);
    s.grains({ place: wide(p), gain: 0.4, wet: 0.3 }, 14, 0.9, 500, 1900, 0.06);
  },
  stagphase: (s, _, __, p) => {
    s.strike({ place: wide(p), gain: 0.6, wet: 1 }, 92, [[1, 1, 3.4], [2.32, 0.7, 2.4], [4.25, 0.5, 1.4], [6.63, 0.3, 0.7]]);
    bellow(s, wide(p), 0.55, 136, 2.2);
  },
  stagdead: (s, _, __, p) => {
    bellow(s, { ...p, gain: 1 }, 0.45, 104, 3.6);
    s.thud({ place: { ...p, gain: 1 }, gain: 1.6, wet: 1, at: 2.4 }, 32, 1.8);
    s.strike({ place: { ...p, gain: 1 }, gain: 0.5, wet: 1, at: 2.4 }, 82, [[1, 1, 4.5], [2.32, 0.6, 3], [4.25, 0.4, 1.6]]);
  },
  stagbeat: (s, e, _, p) => {
    s.tone({ place: wide(p, 1.5), gain: 0.4 * e.amount, wet: 0.3 }, 74, 40, 0.2);
    s.tone({ place: wide(p, 1.5), gain: 0.28 * e.amount, wet: 0.3, at: 0.17 }, 66, 38, 0.22);
  },
  column: (s, _, __, p) => {
    s.creak({ place: wide(p), gain: 0.4, wet: 0.8 }, 30, 0.7, 1, 7);
    s.thud({ place: wide(p), gain: 1.4, wet: 1, at: 0.6 }, 36, 1.2);
    s.grains({ place: wide(p), gain: 0.5, wet: 0.6, at: 0.6 }, 20, 1, 500, 2600, 0.07);
  },
};
