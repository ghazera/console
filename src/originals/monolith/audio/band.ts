// The players: a felt piano, strings, a choir, horns, a few things one strikes. Each is made once
// for one note in four, kept, and played faster or slower in between. Nothing is recorded.
import { hz, type Synth } from "./synth";
import type { Player, Tap } from "./tunes";

const { sin, cos, exp, max, min, round, random, floor, PI, abs } = Math;
/** Samples a second of what is made here: nothing sings higher than half of it. */
const RATE = 24000;
/** Bytes of instruments kept at once. */
const MEMORY = 32e6;
interface Sample {
  buffer: AudioBuffer;
  root: number;
}
/** Voices that last: how many, how far apart, how they shake, and how loud each harmonic is. */
interface Sung {
  count: number;
  /** Cents. */
  apart: number;
  shake: [rate: number, cents: number];
  /** Level of the n-th harmonic, at `f` hertz. */
  tone: (n: number, f: number) => number;
  breath?: number;
}
/** A sine, one step after the other: three times faster than asking for each. */
const turner = (w: number, at: number) => {
  const c = 2 * cos(w);
  let a = sin(at), b = sin(at + w);
  return () => {
    const now = a, next = c * b - a;
    a = b;
    b = next;
    return now;
  };
};
const near = (f: number, at: number, wide: number) => exp(-(((f - at) / wide) ** 2));
/** A closed mouth opening on an "a". */
const mouth = (f: number) => 0.12 + 1.1 * near(f, 520, 190) + 0.75 * near(f, 920, 230) + 0.3 * near(f, 2600, 420) + 0.16 * near(f, 3300, 500);
const wood = (f: number) => 0.42 + 0.8 * near(f, 290, 90) + 0.7 * near(f, 470, 140) + 0.6 * near(f, 1050, 330) + 0.5 * near(f, 2500, 800);
const SUNG: Partial<Record<Player, Sung>> = {
  strings: { count: 7, apart: 11, shake: [5.3, 8], tone: (n, f) => (wood(f) / n ** 0.9) * exp(-f / 5000), breath: 0.012 },
  cello: { count: 1, apart: 0, shake: [5.4, 13], tone: (n, f) => (wood(f) / n ** 0.92) * exp(-f / 4200), breath: 0.01 },
  choir: { count: 8, apart: 15, shake: [5.1, 17], tone: (n, f) => mouth(f) / n ** 0.75, breath: 0.03 },
  horn: { count: 3, apart: 5, shake: [4.4, 3], tone: (n, f) => (0.35 + near(f, 420, 260)) * exp(-f / 850) * (n === 1 ? 0.75 : 1), breath: 0.006 },
  brass: { count: 4, apart: 8, shake: [5.2, 5], tone: (n, f) => ((0.5 + near(f, 640, 380) + 0.8 * near(f, 1400, 600)) / n ** 0.42) * exp(-f / 3300), breath: 0.01 },
  reed: { count: 1, apart: 0, shake: [5.7, 15], tone: (n, f) => (n % 2 ? 1 : 0.42) * (0.25 + near(f, 560, 230) + 0.8 * near(f, 1250, 380)) * exp(-f / 3000), breath: 0.03 },
  flute: { count: 1, apart: 0, shake: [4.9, 12], tone: (n) => [0, 1, 0.34, 0.13, 0.04, 0.02][n] ?? 0, breath: 0.09 },
  glass: { count: 3, apart: 4, shake: [0.7, 3], tone: (n) => [0, 1, 0.05, 0.09, 0, 0.02][n] ?? 0, breath: 0.012 },
  organ: { count: 2, apart: 3, shake: [0.6, 1.5], tone: (n, f) => ([0, 1, 0.8, 0.42, 0.5, 0, 0.26, 0, 0.3, 0, 0, 0, 0.12, 0, 0, 0, 0.1][n] ?? 0) * exp(-f / 5200), breath: 0.02 },
  sub: { count: 1, apart: 0, shake: [0.5, 2], tone: (n) => [0, 1, 0.42, 0.16, 0.06, 0.03][n] ?? 0 },
};
/** Things one strikes: ratio, level and seconds of each of their sounds. */
type Rung = [ratio: number, level: number, decay: number];
const piano = (m: number): Rung[] => {
  const f = hz(m), long = max(0.5, 5.2 - (m - 36) * 0.062), out: Rung[] = [];
  for (let n = 1; n <= 16 && n * f < 5200; n++) {
    // Stiff strings are a little sharp, and felt keeps the high notes to itself.
    const r = n * (1 + 0.00038 * n * n) ** 0.5, level = (exp(-(n - 1) * 0.42) * exp(-(n * f) / 2600)) / n ** 0.25, d = long / (1 + 0.32 * (n - 1));
    out.push([r, level * 0.78, d * 0.32], [r * 1.0006, level * 0.34, d]);
  }
  return out;
};
const STRUCK: Partial<Record<Player, (m: number) => Rung[]>> = {
  piano,
  celesta: (m) => {
    const long = max(0.6, 3 - (m - 60) * 0.045);
    return [[1, 1, long], [1.002, 0.3, long * 0.7], [2.98, 0.13, long * 0.3], [4.05, 0.17, long * 0.22], [6.8, 0.05, 0.12], [10.4, 0.04, 0.05]];
  },
};
interface Strip {
  /** Overall level, side, how much of the room answers, highest frequency let through. */
  gain: number;
  pan: number;
  room: number;
  cut: number;
  /** Seconds to rise and to fall, and to let go. */
  rise: number;
  fall: number;
}
const STRIPS: Record<Player, Strip> = {
  piano: { gain: 0.68, pan: -0.08, room: 0.3, cut: 4200, rise: 0, fall: 0.5 }, celesta: { gain: 0.9, pan: 0.3, room: 0.55, cut: 9000, rise: 0, fall: 1.4 }, harp: { gain: 0.58, pan: 0.16, room: 0.26, cut: 5200, rise: 0, fall: 0.8 },
  strings: { gain: 0.33, pan: -0.12, room: 0.42, cut: 3200, rise: 0.5, fall: 0.9 }, cello: { gain: 0.46, pan: 0.12, room: 0.42, cut: 3400, rise: 0.11, fall: 0.28 }, choir: { gain: 0.36, pan: 0, room: 0.62, cut: 3600, rise: 0.6, fall: 1.1 },
  horn: { gain: 0.46, pan: -0.22, room: 0.5, cut: 2200, rise: 0.09, fall: 0.3 }, brass: { gain: 0.52, pan: 0.18, room: 0.42, cut: 3600, rise: 0.05, fall: 0.22 }, reed: { gain: 0.6, pan: 0.2, room: 0.46, cut: 3400, rise: 0.08, fall: 0.22 },
  flute: { gain: 0.58, pan: -0.24, room: 0.52, cut: 5200, rise: 0.09, fall: 0.25 }, glass: { gain: 0.42, pan: 0.06, room: 0.66, cut: 6500, rise: 0.35, fall: 1.2 }, organ: { gain: 0.36, pan: 0, room: 0.5, cut: 3400, rise: 0.12, fall: 0.5 }, sub: { gain: 0.5, pan: 0, room: 0.04, cut: 700, rise: 0.05, fall: 0.35 },
};
const TAPS: Record<Tap, { gain: number; pan: number; room: number }> = { low: { gain: 0.56, pan: 0, room: 0.2 }, mid: { gain: 0.55, pan: 0.24, room: 0.24 }, rim: { gain: 0.5, pan: -0.24, room: 0.2 }, shake: { gain: 0.3, pan: 0.34, room: 0.08 }, anvil: { gain: 0.22, pan: -0.32, room: 0.55 }, gong: { gain: 0.45, pan: 0.05, room: 0.4 }, swell: { gain: 0.28, pan: 0, room: 0.4 } };
interface Channel {
  dry: AudioNode;
  strip: Strip;
}
export class Band {
  /** Under the blows, not over them. */
  readonly bus: GainNode;
  /** Bows and lips pressed harder: how much more of the high notes is let through. Heard from the next `hush`. */
  bite = 1;
  private s: Synth;
  private room: ConvolverNode;
  private echo: DelayNode;
  private channels = new Map<string, Channel>();
  private samples = new Map<string, AudioBuffer>();
  /** Where a passage leaves by: closing them silences all of it at once, whatever was already written. */
  private doors: Record<"dry" | "room" | "echo", GainNode>;
  private closed: { doors: GainNode[]; end: number }[] = [];
  /** When each note still sounding will be over. */
  private live: number[] = [];
  private wanted: (() => void)[] = [];
  private later: (() => void)[] = [];
  /** Bytes kept: the instruments of far away places are forgotten, and made again if one returns. */
  private kept = 0;
  constructor(s: Synth) {
    this.s = s;
    this.bus = s.node(1, s.music);
    // A warm room of its own: the great hall belongs to the noises.
    const low = [0, 0];
    this.room = s.audio.createConvolver();
    this.room.buffer = s.buffer(2.9, 2, (t, c) => {
      low[c] += (random() * 2 - 1 - low[c]) * (0.12 + 0.5 * exp(-t * 3));
      return low[c] * exp(-2.1 * t) * min(1, t * 60 + 0.05);
    });
    this.room.connect(s.node(0.85, this.bus));
    this.echo = s.audio.createDelay(1);
    const back = s.node(0.3, this.echo);
    this.echo.delayTime.value = 0.42;
    this.echo.connect(s.filter("lowpass", 1900, back));
    this.echo.connect(s.node(0.4, this.bus));
    this.doors = this.open();
  }
  private open() {
    const { s } = this;
    return { dry: s.node(1, this.bus), room: s.node(1, this.room), echo: s.node(1, this.echo) };
  }
  private channel(name: string, strip: Strip): Channel {
    let c = this.channels.get(name);
    if (!c) {
      const { s } = this, pan = s.audio.createStereoPanner(), dry = s.filter("lowpass", min(14000, strip.cut * this.bite), pan, 0.4);
      pan.pan.value = strip.pan;
      pan.connect(this.doors.dry);
      pan.connect(s.node(strip.room, this.doors.room));
      if (name === "harp" || name === "celesta") pan.connect(s.node(0.22, this.doors.echo));
      this.channels.set(name, (c = { dry, strip }));
    }
    return c;
  }
  // --- Making the instruments ---------------------------------------------------------------
  /** One root every four semitones for what lasts, every three for what is struck. */
  private root(who: Player, m: number) {
    return SUNG[who] ? round(m / 4) * 4 : round(m / 3) * 3;
  }
  private sample(who: Player, m: number): Sample {
    if (who === "harp") return { buffer: this.s.pluck(m, m < 45 ? 0.3 : 0.4), root: m };
    const root = this.root(who, m), key = `${who}${root}`;
    let buffer = this.samples.get(key);
    if (buffer) {
      // The one just played goes last in the queue of those to forget.
      this.samples.delete(key);
      this.samples.set(key, buffer);
    } else this.store(key, (buffer = SUNG[who] ? this.sing(SUNG[who]!, root) : this.strike(STRUCK[who]!(root), root, who === "piano" ? 0.05 : 0.01)));
    return { buffer, root };
  }
  private store(key: string, b: AudioBuffer) {
    const size = (x: AudioBuffer) => x.length * x.numberOfChannels * 4;
    this.samples.set(key, b);
    this.kept += size(b);
    for (const [k, old] of this.samples) {
      if (this.kept < MEMORY || k === key) break;
      this.samples.delete(k);
      this.kept -= size(old);
    }
  }
  /** What is asked next comes before what was asked until now. */
  hurry() {
    this.later = [...this.wanted, ...this.later];
    this.wanted = [];
  }
  /** Asks for an instrument before it is needed: made a little at a time by `prepare`. */
  want(who: Player, m: number) {
    const key = who === "harp" ? "" : `${who}${this.root(who, m)}`;
    if (key && !this.samples.has(key)) this.wanted.push(() => this.sample(who, m));
  }
  wantTap(tap: Tap) {
    if (!this.samples.has(tap)) this.wanted.push(() => this.tapped(tap));
  }
  /** Makes one more thing, if any is waiting. */
  prepare() {
    (this.wanted.shift() ?? this.later.shift())?.();
    return this.wanted.length + this.later.length;
  }
  private blank(seconds: number, sides: number) {
    return this.s.audio.createBuffer(sides, round(seconds * RATE), RATE);
  }
  /** A loop without a seam: everything in it turns a whole number of times. */
  private sing(k: Sung, m: number) {
    const f = hz(m), T = round(f * (k.count > 1 ? 2.5 : 2)) / f, b = this.blank(T, k.count > 1 ? 2 : 1), n = b.length, size = 2048, wave = new Float32Array(size + 1), sides = Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c));
    for (let h = 1; h <= 40 && h * f < RATE * 0.42; h++) {
      const level = k.tone(h, h * f), turn = h * 2.4;
      if (level > 0.0015) for (let i = 0, w = (2 * PI * h) / size, c = 2 * cos(w), a = sin(turn), b = sin(turn + w); i <= size; i++) {
        wave[i] += level * a;
        const next = c * b - a;
        a = b;
        b = next;
      }
    }
    for (let v = 0; v < k.count; v++) {
      const off = k.count > 1 ? ((v / (k.count - 1)) * 2 - 1) * k.apart * (v % 2 ? 0.8 : 1) : 0, whole = round(f * 2 ** (off / 1200) * T), step = whole / n, beats = max(1, round(k.shake[0] * (0.92 + (v * 0.37) % 0.18) * T)), deep = (k.shake[1] / 1200) * Math.LN2, at = v * 1.7, swell = 1 + (v % 3);
      let phase = (v * 0.618) % 1;
      const shake = turner((2 * PI * beats) / n, at), wax = turner((2 * PI * swell) / n, at * 2), side = k.count > 1 ? ((v * 0.62) % 1) * 1.5 - 0.75 : 0, gl = cos(((side + 1) * PI) / 4), gr = sin(((side + 1) * PI) / 4);
      for (let i = 0; i < n; i++) {
        phase += step * (1 + deep * shake());
        phase -= floor(phase);
        const x = phase * size, j = x | 0, y = (wave[j] + (wave[j + 1] - wave[j]) * (x - j)) * (1 + 0.14 * wax());
        if (sides.length > 1) {
          sides[0][i] += y * gl;
          sides[1][i] += y * gr;
        } else sides[0][i] += y;
      }
    }
    // Air: the same noise passed twice through the filter, so that its end meets its beginning.
    let loud = 0;
    for (const d of sides) for (let i = 0; i < n; i += 7) loud += d[i] * d[i];
    loud = Math.sqrt(loud / ((n / 7) * sides.length));
    if (k.breath) for (const d of sides) {
      const hiss = new Float32Array(n), a = min(0.6, (f * 5) / RATE);
      let l1 = 0, l2 = 0;
      for (let i = 0; i < n; i++) hiss[i] = random() * 2 - 1;
      for (let i = 0; i < n * 2; i++) {
        l1 += (hiss[i % n] - l1) * a;
        l2 += (l1 - l2) * a * 0.35;
        if (i >= n) d[i - n] += (l1 - l2) * k.breath * loud * 9;
      }
    }
    for (const d of sides) for (let i = 0; i < n; i++) d[i] *= 0.22 / loud;
    return b;
  }
  private strike(rungs: Rung[], m: number, thump: number) {
    const f = hz(m), long = min(5, max(...rungs.map((r) => r[2])) * 1.25), b = this.blank(long, 1), n = b.length, d = b.getChannelData(0);
    for (const [ratio, level, decay] of rungs) {
      const w = (2 * PI * f * ratio) / RATE, r = exp(-4.6 / (decay * RATE)), k = 2 * r * cos(w), rr = r * r, end = min(n, floor(decay * 1.6 * RATE));
      if (w > 2.8) continue;
      let a = 0, c = level * sin(w);
      for (let i = 0; i < end; i++) {
        d[i] += a;
        const next = k * c - rr * a;
        a = c;
        c = next;
      }
    }
    // The key and its hammer.
    let soft = 0;
    for (let i = 0, end = min(n, RATE * 0.09); i < end; i++) {
      soft += (random() * 2 - 1 - soft) * 0.09;
      d[i] += soft * thump * 6 * exp(-i / (RATE * 0.016));
    }
    let top = 0;
    for (let i = 0; i < n; i++) top = max(top, abs(d[i]));
    for (let i = 0; i < n; i++) d[i] *= (0.8 / top) * min(1, i / (RATE * 0.0025)) * min(1, (n - i) / (RATE * 0.06));
    return b;
  }
  private tapped(tap: Tap) {
    let b = this.samples.get(tap);
    if (b) return b;
    const long = { low: 1.3, mid: 0.6, rim: 0.16, shake: 0.09, anvil: 1.6, gong: 3.6, swell: 3 }[tap], n = floor(long * RATE), d = (b = this.blank(long, 1)).getChannelData(0), bell: Rung[] = tap === "anvil" ? [[1, 1, 1.1], [1.51, 0.7, 0.8], [2.34, 0.6, 0.6], [3.07, 0.4, 0.35], [4.7, 0.3, 0.2]] : [[1, 1, 3.4], [1.34, 0.8, 3.1], [1.83, 0.7, 2.8], [2.41, 0.6, 2.6], [3.27, 0.5, 2], [4.4, 0.4, 1.5], [5.9, 0.3, 1.1]];
    if (tap === "anvil" || tap === "gong") for (const [r, g, k] of bell) {
      const w = (2 * PI * (tap === "anvil" ? 830 : 74) * r) / RATE, fade = exp(-4 / (k * RATE)), turn = 2 * cos(w), late = tap === "gong" ? (3 + r * 5) / RATE : 1;
      for (let i = 0, a = sin(r * 3), b = sin(r * 3 + w), e = g; i < n; i++, e *= fade) {
        d[i] += a * e * min(1, i * late);
        const next = turn * b - a;
        a = b;
        b = next;
      }
    }
    let phase = 0, l = 0, h = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE, white = random() * 2 - 1;
      if (tap === "low" || tap === "mid") {
        const f0 = tap === "low" ? 52 : 118;
        phase += (f0 * (1 + 1.5 * exp(-t * 30))) / RATE;
        l += (white - l) * (tap === "low" ? 0.06 : 0.16);
        d[i] = sin(2 * PI * phase) * exp(-t * (tap === "low" ? 4.2 : 10)) + 0.28 * sin(2 * PI * phase * 1.59) * exp(-t * 13) + l * 2.4 * exp(-t * 42);
      } else if (tap === "rim") {
        l += (white - l) * 0.5;
        h += (l - h) * 0.12;
        d[i] = (l - h) * 1.6 * exp(-t * 40) + 0.6 * sin(2 * PI * 410 * t) * exp(-t * 60);
      } else if (tap === "shake") {
        l += (white - l) * 0.35;
        d[i] = (white - l) * exp(-t * 48) * min(1, t * 260);
      } else if (tap === "swell") {
        l += (white - l) * 0.3;
        d[i] = (white - l) * (t < 2.6 ? (t / 2.6) ** 3 : exp(-(t - 2.6) * 9));
      } else {
        l += (white - l) * 0.25;
        d[i] += l * (tap === "gong" ? 0.9 * exp(-t * 1.6) * min(1, t * 7) : 0.8 * exp(-t * 90));
      }
    }
    let top = 0;
    for (let i = 0; i < n; i++) top = max(top, abs(d[i]));
    for (let i = 0; i < n; i++) d[i] *= (0.9 / top) * min(1, (n - i) / (RATE * 0.02));
    this.store(tap, b);
    return b;
  }
  // --- Playing ---------------------------------------------------------------------------------
  /** One note: when, for how long in seconds, how hard from 0 to 1. */
  play(who: Player, m: number, at: number, long: number, vel: number, { rise = 0, from = 0, swell = false } = {}) {
    const { s } = this, a = s.audio, { dry, strip } = this.channel(who, STRIPS[who]), { buffer, root } = this.sample(who, m), source = a.createBufferSource(), out = a.createGain(), rate = 2 ** ((m - root) / 12), loop = !!SUNG[who], peak = strip.gain * vel ** 1.4, up = loop ? min(long * 0.5, rise || strip.rise) : 0;
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(rate, at);
    if (from && abs(from - m) < 8) {
      // Slides from the note before, as a bow does.
      source.playbackRate.setValueAtTime(rate * 2 ** ((from - m) / 12), at);
      source.playbackRate.setTargetAtTime(rate, at, 0.028);
    }
    out.gain.setValueAtTime(loop || who === "harp" ? 0.00001 : peak, at);
    // The flesh of a finger, not a nail.
    if (who === "harp") out.gain.linearRampToValueAtTime(peak * 1.15, at + 0.005);
    if (loop) {
      out.gain.linearRampToValueAtTime(peak * (swell ? 0.72 : 1), at + up);
      if (swell) out.gain.linearRampToValueAtTime(peak * 1.08, at + long * 0.6);
    }
    const over = at + max(long, up + 0.02);
    out.gain.setTargetAtTime(0, over, strip.fall / 3);
    // Struck softly, a string is not only quieter: it is darker.
    if (!loop && vel < 0.75) {
      const f = s.filter("lowpass", 900 + vel * vel * 7000, out, 0.3);
      source.connect(f);
    } else source.connect(out);
    out.connect(dry);
    source.loop = loop;
    source.start(at, loop ? random() * buffer.duration * 0.9 : 0);
    const end = over + strip.fall * 1.7;
    source.stop(end);
    this.keep(end);
  }
  tap(tap: Tap, at: number, vel: number) {
    const { s } = this, strip = TAPS[tap], { dry } = this.channel(tap, { ...strip, gain: 1, cut: 12000, rise: 0, fall: 0 }), source = s.audio.createBufferSource(), out = s.node(strip.gain * vel ** 1.3, dry), buffer = this.tapped(tap), rate = 0.97 + random() * 0.06;
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(out);
    // A cymbal is rolled so as to arrive on time.
    const from = tap === "swell" ? max(this.s.now + 0.02, at - 2.6 / rate) : at;
    source.start(from);
    this.keep(from + buffer.duration / rate);
  }
  private keep(end: number) {
    const now = this.s.now;
    this.live = this.live.filter((t) => t > now);
    this.live.push(end);
  }
  /** Everything dies away, even what is written but not yet heard. What comes next has its own way out. */
  hush(seconds: number) {
    const { now } = this.s, doors = Object.values(this.doors);
    for (const d of doors) d.gain.setTargetAtTime(0, now, seconds / 3);
    this.closed.push({ doors, end: now + seconds * 2.5 });
    this.sweep();
    this.doors = this.open();
    this.channels.clear();
    this.live = [];
  }
  /** Forgets the ways out nobody hears any more. */
  sweep() {
    const { now } = this.s;
    for (const c of this.closed) if (c.end < now) c.doors.forEach((d) => d.disconnect());
    this.closed = this.closed.filter((c) => c.end >= now);
  }
  get playing() {
    const now = this.s.now;
    return this.live.filter((t) => t > now).length;
  }
}
