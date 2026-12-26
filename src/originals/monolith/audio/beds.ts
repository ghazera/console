// What never stops: air, leaves, water, rain, machines far away. Each bed is a loop whose
// level follows the place; small lives are sprinkled over them.
import { heroes, lightOf, type World } from "../sim/state";
import { regionAt, sheltered } from "../world/land";
import { hz, type Place, type Synth } from "./synth";

const { max, min, random, abs } = Math;
type Bed = "forge" | "cave" | "motor" | "wind" | "howl" | "leaves" | "rain" | "roof" | "river" | "fall" | "fire" | "hum" | "depth" | "bog" | "twister" | "crickets" | "lift" | "sea" | "vault" | "fans" | "blow";
export class Beds {
  private s: Synth;
  private beds = {} as Record<Bed, { gain: GainNode; pan: StereoPannerNode; tone: BiquadFilterNode }>;
  /** Until the next beat of the great machine. */
  private beat = 2;
  private hush = 1;
  private next = { hammer: 5, glass: 4, bird: 3, insect: 2, creak: 14, drip: 4, frog: 5, song: 20, ice: 6 };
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
    // The foundry: a furnace two streets wide, heard through its walls.
    const forge = bed("forge", "lowpass", 190);
    hiss(forge, 0.35);
    for (const [f, d] of [[36.7, 0], [36.7, 11], [55, -4]]) s.osc("sawtooth", f, s.node(0.3, forge), d).start();
    s.sway(0.08, 60, this.beds.forge.tone.frequency);
    // The depths: two notes too close to each other, turning around a third.
    const cave = bed("cave", "lowpass", 900);
    for (const [f, k] of [[65.4, 0.5], [65.9, 0.5], [98.4, 0.22], [329.8, 0.02], [331.2, 0.02]]) s.osc("sine", f, s.node(k, cave)).start();
    // The sea: two slow breaths out of step, and the other one, overhead, that never lands.
    const sea = bed("sea", "lowpass", 900);
    for (const [low, rate, slow] of [[420, 0.5, 0.11], [1700, 0.9, 0.073]]) {
      const g = s.node(0.5, sea);
      hiss(s.filter("bandpass", low, g, 0.5), rate);
      s.sway(slow, 0.42, g.gain);
    }
    const vault = bed("vault", "lowpass", 240);
    hiss(vault, 0.25);
    for (const f of [43.6, 65.4]) s.osc("sine", f, s.node(0.3, vault)).start();
    s.sway(0.045, 90, this.beds.vault.tone.frequency);
    // The cold is a machine: one long note with a flutter in it.
    const fans = bed("fans", "lowpass", 340), blade = s.node(0.7, fans);
    for (const [f, d] of [[49, 0], [49, 7], [98, -4], [147, 3]]) s.osc("sawtooth", f, s.node(0.16, blade), d).start();
    s.sway(5.3, 0.22, blade.gain);
    hiss(s.filter("bandpass", 520, fans, 0.6), 0.6);
    hiss(bed("blow", "bandpass", 900, 0.9), 0.9);
    s.sway(0.17, 420, this.beds.blow.tone.frequency);
    s.sway(0.41, 160, this.beds.blow.tone.frequency);
    const motor = bed("motor", "lowpass", 520);
    for (const [f, d] of [[58, 0], [87, 8], [174, -6]]) s.osc("sawtooth", f, s.node(0.3, motor), d).start();
    const lift = bed("lift", "lowpass", 420);
    for (const f of [73.4, 110, 147.5]) s.osc("sawtooth", f, s.node(0.3, lift)).start();
  }
  private set(name: Bed, level: number, pan = 0, ease = 0.5) {
    const b = this.beds[name], t = this.s.now;
    b.gain.gain.setTargetAtTime(level * (name === "depth" ? 1 : this.hush), t, this.hush < 1 ? 0.25 : ease);
    b.pan.pan.setTargetAtTime(max(-1, min(1, pan)), t, 0.3);
  }
  tick(w: World, dt: number, place: (x: number, y: number, z: number, reach: number) => Place, falls: { x: number; y: number; z: number; low: number }[]) {
    const ears = heroes(w), { s } = this;
    if (!ears.length) return;
    // Two people in two places: each bed takes what the more exposed one hears, softly shared.
    const share = (f: (h: (typeof ears)[number]) => number) => ears.reduce((n, h) => n + f(h), 0) / ears.length, most = (f: (h: (typeof ears)[number]) => number) => max(...ears.map(f));
    const day = lightOf(w), out = (h: (typeof ears)[number]) => 1 - h.cover * 0.8, high = (h: (typeof ears)[number]) => min(1, max(0, h.y - 30) / 70), under = (h: (typeof ears)[number]) => h.air < 0.999 || (h.state === "swim" && h.y < w.land.waterAt(h.z) - 1.7);
    const air = (h: (typeof ears)[number]) => w.air[regionAt(h.z)], sas = (h: (typeof ears)[number]) => sheltered(h.x, h.z);
    this.hush = w.trouble?.kind === "hush" && ears.some((h) => regionAt(h.z) === 3) ? 0.06 : 1;
    this.set("wind", share((h) => (0.03 + air(h).wind * 0.15 + high(h) * 0.12) * (1 - h.cover * 0.65) * (1 - sas(h) * 0.7)), 0, 1.2);
    this.set("howl", share((h) => max(0, air(h).wind - 0.45) * 0.07 + high(h) * 0.02 + sas(h) * 0.02), 0, 1.5);
    this.set("leaves", share((h) => [0.012 + air(h).wind * 0.045, 0.006, 0, 0.002, 0.004 + air(h).wind * 0.016, 0][regionAt(h.z)] * out(h)), 0, 1);
    // Snow makes no noise. What carries it does.
    const wet = (h: (typeof ears)[number]) => (regionAt(h.z) === 5 ? 0 : air(h).rain);
    this.set("rain", share((h) => wet(h) * 0.05 * (1 - h.cover) ** 2 * (h.roof ? 0.2 : 1) * (1 - sas(h))), 0, 1.4);
    this.set("roof", share((h) => (h.roof ? wet(h) * 0.022 : 0)), 0, 1.4);
    this.set("depth", most((h) => (under(h) ? 0.32 : 0)), 0, 0.12);
    this.set("hum", share((h) => 0.012 + sas(h) * 0.06 + (w.flags.power ? 0.004 : 0)) * w.sun, 0, 2);
    this.set("bog", share((h) => (regionAt(h.z) === 1 ? 0.07 * (1 - sas(h)) : 0)), 0, 2);
    this.set("forge", share((h) => (regionAt(h.z) === 2 ? (0.075 + air(h).wind * 0.03) * (1 - sas(h) * 0.6) : 0)), 0, 2);
    this.set("cave", share((h) => (regionAt(h.z) === 3 ? (air(h).sky === "pulse" ? 0.13 : air(h).sky === "dark" ? 0.02 : 0.065) * (1 - sas(h) * 0.7) : 0)), 0, 2.4);
    this.set("crickets", share((h) => [1, 0.3, 0, 0, 0, 0][regionAt(h.z)] * (1 - day) * (1 - air(h).rain) * (1 - high(h)) * out(h) * 0.012 * (1 - sas(h))), 0.3, 3);
    this.set("sea", share((h) => {
      if (regionAt(h.z) !== 4) return 0;
      const shore = max(0, h.y - w.land.waterAt(h.z)) / 9;
      return ((0.075 + air(h).wind * 0.085) / (1 + shore)) * (1 - h.cover * 0.4) * (1 - sas(h) * 0.7);
    }), 0, 1.6);
    this.set("vault", share((h) => (regionAt(h.z) === 4 ? 0.07 * (1 - sas(h) * 0.5) : 0)), 0, 2.4);
    this.set("fans", share((h) => (regionAt(h.z) === 5 ? (w.flags.fallen.colosse ? 0.012 : 0.045) * (1 + sas(h) * 0.4) : 0)), 0, 3);
    this.set("blow", share((h) => (regionAt(h.z) === 5 ? max(0, air(h).wind - 0.15) * 0.16 * (1 - h.cover * 0.75) * (1 - sas(h) * 0.8) : 0)), 0, 1.4);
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
    let drive = { gain: 0, pan: 0 } as Place, pace = 0;
    for (const r of w.rigs) if (r.kind === "buggy" && r.seats[0] >= 0) {
      const p = place(r.x, r.y, r.z, 7);
      if (p.gain > drive.gain) [drive, pace] = [p, min(1, abs(r.speed) / 14)];
    }
    for (const p of w.pieces.values()) if (p.piece === "generator" && p.fuel > 0) {
      const o = place(p.x, p.y, p.z, 3);
      if (o.gain * 0.6 > drive.gain) [drive, pace] = [{ ...o, gain: o.gain * 0.6 }, 0.1];
    }
    this.set("motor", drive.gain * (0.05 + pace * 0.07), drive.pan, 0.15);
    this.beds.motor.tone.frequency.setTargetAtTime(260 + pace * 900, s.now, 0.2);
    this.beds.fall.tone.frequency.setTargetAtTime(ears.every((h) => regionAt(h.z) === 2) ? 260 : 900, s.now, 1);
    // One slow beat under everything, wherever one stands. Somebody may notice the day it stops.
    if (!w.flags.fallen.titan && (this.beat -= dt) <= 0) {
      this.beat = 4;
      const near = most((h) => [0.05, 0.1, 0.24, 0.12, 0.08, 0.06][regionAt(h.z)] * (1 + sas(h) * 0.5)) * this.hush;
      s.tone({ gain: near, wet: 0.5 }, 41, 31, 0.9, "sine", 0.09);
    }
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
      if (region < 2 && calm > 0.4 && random() < 0.6) s.burst({ place: at, gain: 0.012 }, "bandpass", 5200, 6400, 0.5 + random() * 0.6, 9, 0.2);
    }
    if (next.frog < 0) {
      next.frog = 3 + random() * 7;
      if (region === 1 && calm > 0.2) {
        const f = 90 + random() * 70;
        for (let i = 0; i < 2 + random() * 2; i++) s.throat({ place: at, gain: 0.11, at: i * 0.27, wet: 0.3 }, [[0, f, f * 1.2, 0.13, 1]], [420, 900, 1900], { rough: 38, air: 0.05 });
      }
    }
    if (next.drip < 0) {
      next.drip = 1.2 + random() * 5;
      if (h.cover > 0.5 || region === 1 || region === 3 || region === 4 || sheltered(h.x, h.z) > 0.5) s.tone({ place: { ...at, gain: at.gain * 0.8 }, gain: 0.05, wet: 0.7 }, 900 + random() * 700, 1900, 0.05);
    }
    if (next.hammer < 0) {
      next.hammer = 7 + random() * 16;
      if (region === 2 && this.hush === 1) {
        // Somebody still works, always one street further.
        const far = { ...at, gain: 0.45, clear: 0.8, far: 140 }, n = 1 + Math.floor(random() * 4), kind = random();
        if (kind < 0.5) for (let i = 0; i < n; i++) s.strike({ place: far, gain: 0.1, wet: 1, at: i * 0.92 }, 184, [[1, 1, 1.3], [2.76, 0.5, 0.8], [5.4, 0.25, 0.4]]);
        else if (kind < 0.8) s.burst({ place: far, gain: 0.12, wet: 1 }, "bandpass", 3600, 1400, 1.8, 0.8, 0.1);
        else s.grains({ place: far, gain: 0.14, wet: 1 }, 16, 1.3, 1300, 3200, 0.04, 6);
      }
    }
    if (next.glass < 0) {
      next.glass = 5 + random() * 11;
      if (region === 3 && this.hush === 1) {
        // One place asks, another answers, never quite the same.
        const m = [64, 67, 69, 72, 74][Math.floor(random() * 5)] + 12, back = place(h.x - Math.sin(a) * r, h.y + 3, h.z - Math.cos(a) * r, 11);
        [0, 0.24].forEach((t, i) => s.tone({ place: at, gain: 0.035, wet: 1, at: t }, hz(m + i * 5), hz(m + i * 5), 1.6, "sine", 0.03));
        [1.7, 1.94].forEach((t, i) => s.tone({ place: back, gain: 0.03, wet: 1, at: t }, hz(m + 5 - i * (random() < 0.3 ? 4 : 5)), hz(m + 5 - i * 5), 1.8, "sine", 0.03));
        if (random() < 0.25) s.throat({ place: { ...at, gain: 0.4, clear: 0.7, far: 200 }, gain: 0.13, wet: 1 }, [[0, 82, 128, 2.4, 0.8], [2.1, 124, 70, 2.6, 0.7]], [300, 620, 1400], { air: 0.15, shake: 1.6 });
      }
    }
    if (next.song < 0) {
      next.song = 26 + random() * 40;
      // Far out, for nobody. It stops with the one who sang.
      if (region === 4 && !w.flags.fallen.leviathan && !w.wardens.leviathan.engaged) {
        const far = { ...at, gain: 0.5, clear: 0.75, far: 220 }, f = 62 + random() * 26;
        s.throat({ place: far, gain: 0.12, wet: 1 }, [[0, f, f * 1.7, 1.9, 0.8], [1.7, f * 1.7, f * 1.1, 2.4, 0.9]], [300, 640, 1500], { air: 0.15, shake: 2, bend: 1.3 });
        s.throat({ place: far, gain: 0.05, wet: 1, at: 4.6 }, [[0, f * 2.6, f * 2, 1.6, 0.7]], [420, 900, 1900], { air: 0.1, shake: 3, type: "triangle" });
      }
    }
    if (next.ice < 0) {
      next.ice = 5 + random() * 12;
      if (region === 5) {
        const far = { ...at, gain: 0.45, clear: 0.8, far: 120 }, kind = random();
        // The lake answers its own weight.
        if (kind < 0.45) for (let i = 0; i < 1 + random() * 3; i++) s.tone({ place: far, gain: 0.06, wet: 1, at: i * 0.21 }, 2700 - random() * 900, 130, 0.5 + random() * 0.3, "sine", 0.002);
        else if (kind < 0.75) for (let i = 0; i < 4; i++) s.strike({ place: at, gain: 0.022, wet: 0.9, at: i * 0.13 + random() * 0.1 }, hz(88 + [0, 3, 7, 10][Math.floor(random() * 4)]), [[1, 1, 0.8], [2.7, 0.3, 0.3]]);
        // Relays: something is counted, all the time.
        else for (let i = 0; i < 6; i++) s.burst({ place: far, gain: 0.05, wet: 0.6, at: i * (w.flags.fallen.colosse ? 0.34 : 0.19) }, "bandpass", 2300, 1700, 0.012, 4);
      }
    }
    if (next.creak < 0 && this.hush === 1) {
      next.creak = 22 + random() * 45;
      // The Monolith settles.
      const far = { ...at, gain: 0.5, clear: 0.7, far: 180 };
      if (random() < 0.5) s.creak({ place: far, gain: 0.16, wet: 1 }, 34 + random() * 16, 3 + random() * 2, 0.6, 7);
      else s.strike({ place: far, gain: 0.1, wet: 1 }, 58 + random() * 30, [[1, 1, 3.4], [2.41, 0.5, 2.2], [3.9, 0.25, 1.4]]);
    }
  }
}
