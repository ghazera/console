// What never stops: air, leaves, water, rain, machines far away. Each bed is a loop whose
// level follows the place; small lives are sprinkled over them.
import { heroes, lightOf, type World } from "../sim/state";
import { regionAt, sheltered } from "../world/land";
import { hz, type Place, type Synth } from "./synth";

const { max, min, random, abs } = Math;
type Bed = "wind" | "howl" | "leaves" | "rain" | "roof" | "river" | "fall" | "fire" | "hum" | "depth" | "bog" | "twister" | "crickets" | "lift";
export class Beds {
  private s: Synth;
  private beds = {} as Record<Bed, { gain: GainNode; pan: StereoPannerNode; tone: BiquadFilterNode }>;
  private next = { bird: 3, insect: 2, creak: 14, drip: 4, frog: 5 };
  constructor(s: Synth) {
    this.s = s;
    const bed = (name: Bed, type: BiquadFilterType, f: number, q = 0.7) => {
      const pan = s.audio.createStereoPanner(), gain = s.node(0, pan), tone = s.filter(type, f, gain, q);
      pan.connect(s.out);
      this.beds[name] = { gain, pan, tone };
      return tone;
    }, hiss = (to: AudioNode, rate: number) => {
      const { source, from } = s.noise(to, rate);
      source.start(0, from);
    };
    hiss(bed("wind", "lowpass", 380), 0.5);
    s.sway(0.09, 130, this.beds.wind.tone.frequency);
    hiss(bed("howl", "bandpass", 460, 9), 1);
    s.sway(0.13, 170, this.beds.howl.tone.frequency);
    s.sway(0.31, 60, this.beds.howl.tone.frequency);
    hiss(s.filter("highpass", 1500, bed("leaves", "lowpass", 5200)), 0.8);
    s.sway(0.21, 1500, this.beds.leaves.tone.frequency);
    // Rain stays behind everything else: soft, without its sharp top.
    hiss(s.filter("highpass", 700, bed("rain", "lowpass", 3400)), 0.9);
    hiss(bed("roof", "lowpass", 420), 0.7);
    hiss(s.filter("bandpass", 620, bed("river", "lowpass", 1500), 0.8), 0.7);
    s.sway(0.7, 240, this.beds.river.tone.frequency);
    hiss(bed("fall", "lowpass", 900), 0.6);
    hiss(s.filter("highpass", 200, bed("fire", "lowpass", 700)), 0.5);
    const hum = bed("hum", "lowpass", 260);
    for (const [f, d] of [[41.2, 0], [41.2, 9], [61.8, -5], [82.5, 4]]) s.osc("sawtooth", f, s.node(0.22, hum), d).start();
    s.sway(0.05, 90, this.beds.hum.tone.frequency);
    const deep = bed("depth", "lowpass", 210);
    for (const f of [55, 82.4]) s.osc("sine", f, s.node(0.4, deep)).start();
    hiss(deep, 0.4);
    s.sway(0.12, 90, this.beds.depth.tone.frequency);
    hiss(s.filter("bandpass", 210, bed("bog", "lowpass", 600), 1.4), 0.5);
    hiss(bed("twister", "lowpass", 300), 0.45);
    s.sway(0.9, 130, this.beds.twister.tone.frequency);
    // Crickets are two high tones cut into slices.
    const cr = bed("crickets", "bandpass", 4300, 3), chop = s.node(0, cr);
    for (const f of [4186, 4390]) s.osc("sine", f, chop).start();
    s.sway(17, 0.5, chop.gain);
    s.sway(0.37, 0.4, chop.gain);
    const lift = bed("lift", "lowpass", 420);
    for (const f of [73.4, 110, 147.5]) s.osc("sawtooth", f, s.node(0.3, lift)).start();
  }
  private set(name: Bed, level: number, pan = 0, ease = 0.5) {
    const b = this.beds[name], t = this.s.now;
    b.gain.gain.setTargetAtTime(level, t, ease);
    b.pan.pan.setTargetAtTime(max(-1, min(1, pan)), t, 0.3);
  }
  tick(w: World, dt: number, place: (x: number, y: number, z: number, reach: number) => Place, falls: { x: number; y: number; z: number; low: number }[]) {
    const ears = heroes(w), { s } = this;
    if (!ears.length) return;
    // Two people in two places: each bed takes what the more exposed one hears, softly shared.
    const share = (f: (h: (typeof ears)[number]) => number) => ears.reduce((n, h) => n + f(h), 0) / ears.length, most = (f: (h: (typeof ears)[number]) => number) => max(...ears.map(f));
    const day = lightOf(w), out = (h: (typeof ears)[number]) => 1 - h.cover * 0.8, high = (h: (typeof ears)[number]) => min(1, max(0, h.y - 30) / 70), under = (h: (typeof ears)[number]) => h.air < 0.999 || (h.state === "swim" && h.y < w.land.waterAt(h.z) - 1.7);
    const air = (h: (typeof ears)[number]) => w.air[regionAt(h.z)], sas = (h: (typeof ears)[number]) => sheltered(h.x, h.z);
    this.set("wind", share((h) => (0.03 + air(h).wind * 0.15 + high(h) * 0.12) * (1 - h.cover * 0.65) * (1 - sas(h) * 0.7)), 0, 1.2);
    this.set("howl", share((h) => max(0, air(h).wind - 0.45) * 0.07 + high(h) * 0.02 + sas(h) * 0.02), 0, 1.5);
    this.set("leaves", share((h) => (regionAt(h.z) ? 0.006 : 0.012 + air(h).wind * 0.045) * out(h)), 0, 1);
    this.set("rain", share((h) => air(h).rain * 0.05 * (1 - h.cover) ** 2 * (h.roof ? 0.2 : 1) * (1 - sas(h))), 0, 1.4);
    this.set("roof", share((h) => (h.roof ? air(h).rain * 0.022 : 0)), 0, 1.4);
    this.set("depth", most((h) => (under(h) ? 0.32 : 0)), 0, 0.12);
    this.set("hum", share((h) => 0.012 + sas(h) * 0.06 + (w.flags.power ? 0.004 : 0)) * w.sun, 0, 2);
    this.set("bog", share((h) => (regionAt(h.z) ? 0.07 * (1 - sas(h)) : 0)), 0, 2);
    this.set("crickets", share((h) => (regionAt(h.z) ? 0.3 : 1) * (1 - day) * (1 - air(h).rain) * (1 - high(h)) * out(h) * 0.012 * (1 - sas(h))), 0.3, 3);
    // --- Things that stand somewhere -------------------------------------------------------------------
    let river = { gain: 0, pan: 0 } as Place, fall = river, fire = river;
    for (const h of ears) if (!regionAt(h.z)) {
      const d = w.land.riverAt(h.x, h.z);
      if (d < 45) {
        const p = place(h.x, h.y, h.z, 1), g = (1 / (1 + (max(0, d - 6) / 9) ** 1.6)) * (1 - h.cover * 0.5);
        if (g > river.gain) river = { ...p, gain: g };
      }
    }
    for (const f of falls) {
      const p = place(f.x, max(f.low, w.land.waterAt(f.z)), f.z, 16);
      if (p.gain > fall.gain) fall = p;
    }
    for (const p of w.pieces.values()) if (p.fuel > 0 || (p.piece === "brazier" && p.open)) {
      const o = place(p.x, p.y, p.z, 2.6);
      if (o.gain > fire.gain) fire = o;
    }
    this.set("river", river.gain * 0.085, river.pan);
    this.set("fall", fall.gain * 0.3, fall.pan);
    this.set("fire", fire.gain * 0.07, fire.pan);
    if (fire.gain > 0.1 && random() < dt * 9 * fire.gain) s.burst({ gain: 0.09 * random(), place: fire, wet: 0.03 }, "bandpass", 1600 + random() * 2600, 900, 0.012 + random() * 0.02, 4);
    const T = w.twister, t = T ? place(T.x, 20, T.z, 34) : null;
    this.set("twister", t ? t.gain * 0.75 * T!.power : 0, t?.pan ?? 0, 0.8);
    const L = w.land.kit.fixtures.find((f) => f.kind === "lift"), moving = L && abs(w.lift.to - w.lift.y) > 0.05 ? place(L.x, w.lift.y, L.z, 9) : null;
    this.set("lift", moving ? moving.gain * 0.12 : 0, moving?.pan ?? 0, 0.25);
    s.muffle.frequency.setTargetAtTime(ears.every(under) ? 520 : ears.some(under) ? 6500 : 19000, s.now, 0.08);
    this.lives(w, dt, day, ears[Math.floor(random() * ears.length)], place);
  }
  /** Birds by day, frogs and drops elsewhere, and the bones of the place at any hour. */
  private lives(w: World, dt: number, day: number, h: World["heroes"][number], place: (x: number, y: number, z: number, reach: number) => Place) {
    const { s, next } = this, region = regionAt(h.z), a = random() * 6.283, r = 12 + random() * 26, at = place(h.x + Math.sin(a) * r, h.y + 6, h.z + Math.cos(a) * r, 11), calm = (1 - w.air[region].rain) * (1 - sheltered(h.x, h.z)) * (h.y < 60 ? 1 : 0);
    for (const k of Object.keys(next) as (keyof typeof next)[]) next[k] -= dt;
    if (next.bird < 0) {
      next.bird = 2.5 + random() * 8;
      if (!region && day > 0.35 && calm > 0.5) {
        // Three kinds of song, all a little too regular.
        const kind = Math.floor(random() * 3), base = [79, 84, 74][kind] + [0, 2, 5, 7][Math.floor(random() * 4)], v = { place: at, gain: 0.05, wet: 0.35 };
        if (kind === 0) for (let i = 0; i < 4; i++) s.tone({ ...v, at: i * 0.13 }, hz(base + [0, 5, 3, 7][i]), hz(base + [2, 4, 4, 5][i]), 0.09, "sine", 0.012);
        else if (kind === 1) for (let i = 0; i < 7; i++) s.tone({ ...v, at: i * 0.062, gain: 0.034 }, hz(base + (i % 2 ? 3 : 0)), hz(base + (i % 2 ? 1 : 2)), 0.04, "sine", 0.006);
        else {
          s.tone(v, hz(base), hz(base + 5), 0.3, "triangle", 0.05);
          s.tone({ ...v, at: 0.42 }, hz(base + 5), hz(base - 2), 0.42, "triangle", 0.04);
        }
      }
    }
    if (next.insect < 0) {
      next.insect = 1.5 + random() * 5;
      if (calm > 0.4 && random() < 0.6) s.burst({ place: at, gain: 0.012 }, "bandpass", 5200, 6400, 0.5 + random() * 0.6, 9, 0.2);
    }
    if (next.frog < 0) {
      next.frog = 3 + random() * 7;
      if (region && calm > 0.2) {
        const f = 90 + random() * 70;
        for (let i = 0; i < 2 + random() * 2; i++) s.throat({ place: at, gain: 0.11, at: i * 0.27, wet: 0.3 }, [[0, f, f * 1.2, 0.13, 1]], [420, 900, 1900], { rough: 38, air: 0.05 });
      }
    }
    if (next.drip < 0) {
      next.drip = 1.2 + random() * 5;
      if (h.cover > 0.5 || region || sheltered(h.x, h.z) > 0.5) s.tone({ place: { ...at, gain: at.gain * 0.8 }, gain: 0.05, wet: 0.7 }, 900 + random() * 700, 1900, 0.05);
    }
    if (next.creak < 0) {
      next.creak = 22 + random() * 45;
      // The Monolith settles.
      const far = { ...at, gain: 0.5, clear: 0.7, far: 180 };
      if (random() < 0.5) s.creak({ place: far, gain: 0.16, wet: 1 }, 34 + random() * 16, 3 + random() * 2, 0.6, 7);
      else s.strike({ place: far, gain: 0.1, wet: 1 }, 58 + random() * 30, [[1, 1, 3.4], [2.41, 0.5, 2.2], [3.9, 0.25, 1.4]]);
    }
  }
}
