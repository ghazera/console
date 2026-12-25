// Everything heard at the hotel, synthesized on the spot: no recording is used.
// Sounds are placed for whichever diver hears them best, on their half of the screen.
import { sees, tileAt } from "./hotel";
import type { Monster } from "./monsters";
import type { Happening, Player, World } from "./sim";

const { sin, exp, PI, max, min, random } = Math;
const TAU = PI * 2;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** The hotel's waltz, three beats a bar. 0 holds the note before. */
const TUNE = [69, 0, 65, 74, 0, 69, 70, 69, 67, 69, 0, 0, 65, 0, 62, 65, 67, 65, 64, 0, 61, 62, 0, 0, 72, 0, 69, 70, 0, 67, 69, 72, 77, 76, 0, 73, 74, 0, 77, 79, 77, 74, 73, 76, 69, 74, 0, 0];
const CHORDS = [[38, 57, 62, 65], [45, 57, 62, 65], [43, 58, 62, 67], [45, 57, 61, 67], [38, 57, 62, 65], [46, 58, 62, 65], [45, 57, 61, 64], [38, 57, 62, 65], [41, 57, 60, 65], [48, 58, 64, 67], [41, 57, 60, 65], [45, 57, 61, 67], [38, 57, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64], [38, 57, 62, 65]];
/** A diver's whistle: one goes up, the other comes down. */
const CALLS = [[79, 84], [83, 76]];

interface Place {
  gain: number;
  pan: number;
  /** 1 clear .. 0 behind walls. */
  clear: number;
}
interface Voice {
  at?: number;
  gain?: number;
  place?: Place;
  wet?: number;
}
type Bed = "rain" | "wind" | "sea" | "hum" | "drone" | "dread" | "chase" | "flare" | "engine" | "choir" | "tubes" | "hull";
export type Scene = "off" | "menu" | "shore" | "market" | "play";
export type Tap = "coin" | "stamp" | "sold" | "poor" | "turn";

export class Sound {
  private audio: BaseAudioContext | null = null;
  private live = false;
  private volume: number;
  private out!: GainNode;
  private muffle!: BiquadFilterNode;
  private hall!: GainNode;
  private hiss!: AudioBuffer;
  private beds = {} as Record<Bed, GainNode>;
  private disc!: { source: AudioBufferSourceNode; gain: GainNode; tone: BiquadFilterNode; pan: StereoPannerNode };
  private box!: { source: AudioBufferSourceNode; gain: GainNode };
  /** The fair's organ, somewhere behind the canvas. */
  private organ!: { source: AudioBufferSourceNode; gain: GainNode; tone: BiquadFilterNode };
  private chaseTone!: BiquadFilterNode;
  private droneTone!: BiquadFilterNode;
  private rainTone!: BiquadFilterNode;
  private scene: Scene = "off";
  private beat = [0, 0];
  private breath = [0, 0];
  private inhale = [false, false];
  private drip = 0;
  private groan = 6;
  private slow = 0;
  private strike = -1;
  private threat = 0;
  private lastPick = [0, 0];
  private run = [0, 0];

  constructor(volume: number) {
    this.volume = volume;
  }
  /** Browsers only allow sound after a button was pressed. */
  start(context?: BaseAudioContext) {
    if (this.audio) {
      this.live = true;
      return void (this.audio as AudioContext).resume?.().catch(() => {});
    }
    try {
      const audio = (this.audio = context ?? new AudioContext());
      const limit = audio.createDynamicsCompressor();
      limit.threshold.value = -12;
      limit.knee.value = 8;
      limit.ratio.value = 9;
      limit.attack.value = 0.002;
      limit.release.value = 0.18;
      limit.connect(audio.destination);
      const master = this.node(this.volume * 0.95, limit);
      this.muffle = this.filter("lowpass", 18000, master);
      this.out = this.node(1, this.muffle);
      // Long wet corridors: dark tail, a few early slaps.
      const room = audio.createConvolver();
      const smooth = [0, 0];
      room.buffer = this.buffer(2.6, 2, (t, c) => {
        const k = min(1, 0.16 + 0.8 * exp(-t * 3.2));
        smooth[c] += ((random() * 2 - 1) - smooth[c]) * k;
        return smooth[c] * exp(-2.5 * t) * min(1, t * 120) + (t < 0.09 && random() < 0.004 ? random() - 0.5 : 0) * 2;
      });
      room.connect(this.node(0.85, this.out));
      this.hall = this.node(1, room);
      this.hiss = this.buffer(4, 1, () => random() * 2 - 1);
      this.makeBeds();
      this.live = true;
    } catch {
      this.audio = null; // Silence never stops the game.
    }
  }
  pause() {
    this.live = false;
    void (this.audio as AudioContext | null)?.suspend?.().catch(() => {});
  }
  close() {
    this.live = false;
    void (this.audio as AudioContext | null)?.close?.().catch(() => {});
    this.audio = null;
  }
  setVolume(v: number) {
    this.volume = v;
  }

  // --- Building blocks ------------------------------------------------------------
  private node(value: number, to: AudioNode) {
    const g = this.audio!.createGain();
    g.gain.value = value;
    g.connect(to);
    return g;
  }
  private filter(type: BiquadFilterType, f: number, to: AudioNode, q = 0.7) {
    const n = this.audio!.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    n.connect(to);
    return n;
  }
  private buffer(seconds: number, channels: number, sample: (t: number, c: number) => number, rate = this.audio!.sampleRate) {
    const n = Math.floor(seconds * rate), b = this.audio!.createBuffer(channels, n, rate);
    for (let c = 0; c < channels; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = sample(i / rate, c);
    }
    return b;
  }
  private osc(type: OscillatorType, f: number, to: AudioNode, detune = 0) {
    const o = this.audio!.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = detune;
    o.connect(to);
    return o;
  }
  private loopNoise(to: AudioNode, rate = 1) {
    const s = this.audio!.createBufferSource();
    s.buffer = this.hiss;
    s.loop = true;
    s.playbackRate.value = rate;
    s.connect(to);
    s.start(0, random() * 3);
  }
  private lfo(f: number, depth: number, to: AudioParam) {
    const o = this.osc("sine", f, this.node(0, this.out)), g = this.audio!.createGain();
    g.gain.value = depth;
    o.connect(g);
    g.connect(to);
    o.start();
  }
  private makeBeds() {
    const bed = (name: Bed, to: AudioNode = this.out) => (this.beds[name] = this.node(0, to));
    // Rain falls outside: walls take its hiss away and leave a faint rumble.
    const rain = bed("rain");
    this.rainTone = this.filter("lowpass", 4200, rain, 0.3);
    this.loopNoise(this.filter("highpass", 900, this.node(0.3, this.rainTone)));
    const patter = this.node(0.7, this.rainTone);
    this.loopNoise(this.filter("bandpass", 480, patter, 0.5), 0.8);
    this.lfo(0.17, 0.25, patter.gain);
    const wind = bed("wind"), howl = this.filter("bandpass", 380, wind, 5);
    this.loopNoise(howl);
    this.lfo(0.11, 170, howl.frequency);
    this.lfo(0.27, 80, howl.frequency);
    const sea = bed("sea"), wave = this.node(0.5, sea);
    this.loopNoise(this.filter("lowpass", 420, wave), 0.7);
    this.lfo(0.13, 0.42, wave.gain);
    const hum = bed("hum");
    for (const [f, g] of [[50, 0.5], [100, 0.6], [150, 0.18], [200, 0.2], [401, 0.05]]) this.osc("sine", f, this.node(g, hum)).start();
    // The building itself: a chord too low to name.
    const drone = bed("drone");
    this.droneTone = this.filter("lowpass", 130, drone, 1.5);
    for (const [f, d] of [[36.7, -6], [36.7, 7], [55.1, 3], [73.4, -4]]) this.osc("sawtooth", f, this.node(0.3, this.droneTone), d).start();
    this.lfo(0.07, 40, this.droneTone.frequency);
    // Something is close: seconds rubbing against each other.
    const dread = bed("dread"), shiver = this.node(0.6, dread);
    for (const m of [62, 63, 68, 69.4]) this.osc("sawtooth", hz(m), this.filter("bandpass", hz(m) * 2, this.node(0.2, shiver), 3), random() * 14 - 7).start();
    this.lfo(5.7, 0.35, shiver.gain);
    const chase = bed("chase"), throb = this.node(0.5, chase);
    this.chaseTone = this.filter("lowpass", 420, throb, 3);
    for (const m of [26, 26.2, 38, 39]) this.osc("sawtooth", hz(m), this.node(0.34, this.chaseTone)).start();
    const pulse = this.osc("square", 5.1, this.node(0, this.out)), depth = this.audio!.createGain();
    depth.gain.value = 0.5;
    pulse.connect(depth);
    depth.connect(throb.gain);
    pulse.start();
    const flare = bed("flare");
    this.loopNoise(this.filter("bandpass", 3200, flare, 0.8), 1.2);
    this.loopNoise(this.filter("lowpass", 160, this.node(0.8, flare)), 2);
    const engine = bed("engine"), chug = this.node(0.5, engine);
    this.osc("sawtooth", 41, this.filter("lowpass", 190, chug, 2)).start();
    this.loopNoise(this.filter("bandpass", 240, chug, 1));
    this.lfo(6.3, 0.5, chug.gain);
    // Hospital tubes: a mains buzz with a rattle in it.
    const tubes = bed("tubes"), rattle = this.node(0.6, tubes);
    for (const [f, g] of [[100, 0.5], [200, 0.35], [300, 0.22], [1200, 0.05], [2400, 0.03]]) this.osc("sawtooth", f, this.filter("bandpass", f, this.node(g, rattle), 6)).start();
    this.lfo(0.31, 0.3, rattle.gain);
    // A hull: plates that take turns bearing the sea.
    const hull = bed("hull"), plate = this.filter("bandpass", 170, hull, 9);
    this.loopNoise(plate, 0.6);
    this.lfo(0.09, 60, plate.frequency);
    this.osc("triangle", 43, this.node(0.5, hull)).start();
    // The pearl sings in open fifths.
    const choir = bed("choir"), mouth = this.filter("bandpass", 760, this.node(1.6, choir), 1.1);
    for (const m of [62, 69, 74, 76]) {
      const o = this.osc("sawtooth", hz(m), this.node(0.12, mouth), random() * 10 - 5);
      this.lfo(4.6 + random(), 9, o.detune);
      o.start();
    }
    choir.connect(this.hall);

    const pan = this.audio!.createStereoPanner(), gain = this.node(0, pan), tone = this.filter("lowpass", 3000, gain);
    pan.connect(this.out);
    pan.connect(this.node(0.5, this.hall));
    const loop = (buffer: AudioBuffer, to: AudioNode) => {
      const s = this.audio!.createBufferSource();
      s.buffer = buffer;
      s.loop = true;
      s.connect(to);
      s.start();
      return s;
    };
    this.disc = { source: loop(this.waltz(false), tone), gain, tone, pan };
    const wind_ = this.node(0, this.out), far = this.filter("lowpass", 900, wind_, 0.9);
    wind_.connect(this.node(1.1, this.hall));
    this.organ = { source: loop(this.disc.source.buffer!, far), gain: wind_, tone: far };
    this.lfo(0.23, 0.035, this.organ.source.playbackRate);
    const box = this.node(0, this.out);
    box.connect(this.node(0.9, this.hall));
    this.box = { source: loop(this.waltz(true), box), gain: box };
  }
  /** The same waltz on a tired gramophone, or on a music box. */
  private waltz(box: boolean) {
    const rate = 22050, beat = box ? 0.62 : 0.47, length = TUNE.length * beat, n = Math.floor(length * rate), d = new Float32Array(n);
    const add = (at: number, midi: number, hold: number, level: number, kind: "bell" | "reed" | "bass" | "chord") => {
      const f = hz(midi) * (box ? 2 : 1), from = Math.floor(at * rate), l = Math.floor(hold * rate);
      let ph = 0;
      for (let i = 0; i < l; i++) {
        const t = i / rate, k = (from + i) % n;
        ph += (TAU * f * (kind === "reed" ? 1 + 0.006 * sin(t * 34) * min(1, t * 4) : 1)) / rate;
        let s: number;
        if (kind === "bell") s = (sin(ph) + 0.5 * sin(ph * 2.01) * exp(-t * 6) + 0.35 * sin(ph * 5.4) * exp(-t * 18)) * exp(-t * 2.6);
        else if (kind === "reed") s = (sin(ph) + 0.55 * sin(ph * 2) + 0.4 * sin(ph * 3) + 0.2 * sin(ph * 4) + 0.12 * sin(ph * 5)) * min(1, t * 22) * min(1, (hold - t) * 14);
        else s = (sin(ph) + 0.5 * sin(ph * 2) + 0.2 * sin(ph * 3)) * exp(-t * (kind === "bass" ? 4 : 9)) * min(1, t * 200);
        d[k] += s * level;
      }
    };
    TUNE.forEach((m, i) => {
      if (!m) return;
      let hold = 1;
      while (TUNE[i + hold] === 0) hold++;
      add(i * beat, m, box ? 2.4 : hold * beat * 0.96, box ? 0.3 : 0.2, box ? "bell" : "reed");
    });
    CHORDS.forEach(([bass, ...rest], b) => {
      add(b * 3 * beat, bass + (box ? 12 : 0), 0.9, box ? 0.13 : 0.34, box ? "bell" : "bass");
      for (const k of [1, 2]) for (const m of rest) add((b * 3 + k) * beat, m, 0.5, box ? 0.03 : 0.075, box ? "bell" : "chord");
    });
    const out = this.audio!.createBuffer(1, n, rate), o = out.getChannelData(0);
    let low = 0, high = 0, pop = 0;
    for (let i = 0; i < n; i++) {
      if (box) {
        o[i] = d[i] * 0.8;
        continue;
      }
      // A warped record: slow wow, thin horn, dust.
      const wow = i + sin((i / rate) * TAU * 0.62) * 46, a = Math.floor(wow), s = d[(a + n) % n] + (d[(a + 1 + n) % n] - d[(a + n) % n]) * (wow - a);
      const drive = Math.tanh(s * 2.2);
      low += (drive - low) * 0.42;
      high += (low - high) * 0.075;
      if (random() < 0.00035) pop = random() * 0.9 - 0.45;
      pop *= 0.8;
      o[i] = (low - high) * 0.8 + pop + (random() - 0.5) * 0.022;
    }
    return out;
  }

  private send(v: Voice, dry = 1): AudioNode {
    const a = this.audio!, g = a.createGain(), { place } = v;
    g.gain.value = (v.gain ?? 1) * (place?.gain ?? 1) * dry;
    let end: AudioNode = g;
    if (place && place.clear < 1) {
      const f = a.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 520 + place.clear * place.clear * 9000;
      g.connect(f);
      end = f;
    }
    if (place) {
      const p = a.createStereoPanner();
      p.pan.value = max(-1, min(1, place.pan));
      end.connect(p);
      end = p;
    }
    end.connect(this.out);
    const wet = (v.wet ?? 0.25) + (place ? (1 - place.clear) * 0.25 : 0);
    if (wet > 0) {
      const w = a.createGain();
      w.gain.value = wet;
      end.connect(w);
      w.connect(this.hall);
    }
    return g;
  }
  private env(at: number, attack: number, hold: number, peak: number, to: AudioNode) {
    const g = this.audio!.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0002, at + attack + hold);
    g.connect(to);
    return g;
  }
  private now(v: Voice) {
    return this.audio!.currentTime + (v.at ?? 0);
  }
  private tone(v: Voice, from: number, to: number, hold: number, type: OscillatorType = "sine", attack = 0.004, cut = 0) {
    const t = this.now(v), out = this.env(t, attack, hold, 1, this.send(v)), o = this.osc(type, from, cut ? this.filter("lowpass", cut, out) : out);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + attack + hold * 0.8);
    o.start(t);
    o.stop(t + attack + hold + 0.02);
  }
  private burst(v: Voice, type: BiquadFilterType, from: number, to: number, hold: number, q = 0.8, attack = 0.002, rate = 1) {
    const t = this.now(v), f = this.filter(type, from, this.env(t, attack, hold, 1, this.send(v)), q), s = this.audio!.createBufferSource();
    if (to !== from) f.frequency.exponentialRampToValueAtTime(to, t + attack + hold);
    s.buffer = this.hiss;
    s.loop = true;
    s.playbackRate.value = rate;
    s.connect(f);
    s.start(t, random() * 3.5);
    s.stop(t + attack + hold + 0.02);
  }
  /** Struck metal or glass: [ratio, level, decay]. */
  private strike_(v: Voice, base: number, parts: [number, number, number][]) {
    const t = this.now(v), out = this.send(v);
    for (const [r, l, d] of parts) {
      const o = this.osc("sine", base * r, this.env(t, 0.002, d, l, out));
      o.start(t);
      o.stop(t + d + 0.03);
    }
  }
  private thud(v: Voice, f = 70, hold = 0.35) {
    this.tone(v, f * 1.9, f * 0.6, hold, "sine", 0.002);
    this.burst({ ...v, gain: (v.gain ?? 1) * 0.6 }, "lowpass", f * 7, f * 2, hold * 0.35);
  }
  private creak(v: Voice, base: number, hold: number, rough = 1) {
    // Stick and slip: a slow saw heard through wood.
    const t = this.now(v), out = this.env(t, hold * 0.25, hold * 0.8, 1, this.send(v)), body = this.filter("bandpass", base * 9, out, 5), o = this.osc("sawtooth", base, body);
    for (let i = 1; i <= 7; i++) o.frequency.linearRampToValueAtTime(base * (0.8 + random() * 0.7 * rough), t + (hold * i) / 7);
    body.frequency.linearRampToValueAtTime(base * (6 + random() * 9), t + hold);
    o.start(t);
    o.stop(t + hold * 1.1);
  }
  private bubbles(v: Voice, n: number, span: number) {
    for (let i = 0; i < n; i++) {
      const f = 260 + random() * 700;
      this.tone({ ...v, at: (v.at ?? 0) + random() * span, gain: (v.gain ?? 1) * (0.3 + random() * 0.5) }, f, f * 1.9, 0.05 + random() * 0.06);
    }
  }

  /** A throat: a buzzing source through three resonances. Syllables are [at, from, to, hold, level]. */
  private voice(v: Voice, syllables: [number, number, number, number, number][], mouth: [number, number, number], { rough = 0, air = 0.12, shake = 5, bend = 1 } = {}) {
    const a = this.audio!, t = this.now(v), out = this.send(v), sum = a.createGain();
    mouth.forEach((f, i) => sum.connect(this.filter("bandpass", f, this.node([1.5, 1, 0.5][i], out), [5, 8, 9][i])));
    for (const [at, from, to, hold, level] of syllables) {
      const start = t + at, env = this.env(start, min(0.05, hold * 0.3), hold, level, sum), o = this.osc("sawtooth", from, env), wave = a.createOscillator(), depth = a.createGain();
      o.frequency.linearRampToValueAtTime(from * (1 + (bend - 1) * 0.5), start + hold * 0.3);
      o.frequency.exponentialRampToValueAtTime(to, start + hold);
      wave.frequency.value = rough || shake;
      depth.gain.value = rough ? from * 0.32 : from * 0.022;
      wave.connect(depth);
      depth.connect(o.frequency);
      for (const n of [o, wave]) {
        n.start(start);
        n.stop(start + hold + 0.1);
      }
      if (air) this.burst({ ...v, at: (v.at ?? 0) + at, gain: (v.gain ?? 1) * level * air }, "bandpass", mouth[1], mouth[1] * 1.2, hold, 1.5, hold * 0.2);
    }
  }
  private weeping(v: Voice, sobs = 4) {
    const list: [number, number, number, number, number][] = [];
    let at = 0;
    for (let i = 0; i < sobs; i++) {
      const f = 500 - i * 22 + random() * 40, short = i % 3 === 2;
      list.push([at, f, f * 0.72, short ? 0.62 : 0.3, 0.8 - i * 0.08]);
      at += short ? 0.95 : 0.36 + random() * 0.06;
    }
    this.voice(v, list, [620, 1180, 2700], { shake: 6.5, bend: 1.18, air: 0.35 });
    // The breath caught in between.
    this.burst({ ...v, gain: (v.gain ?? 1) * 0.3, at: (v.at ?? 0) + at }, "bandpass", 900, 2300, 0.18, 2, 0.24);
  }
  /** It starts as a laugh, and forgets how to stop. */
  private laughing(v: Voice, base: number, n: number, pace: number, mouth: [number, number, number]) {
    const list: [number, number, number, number, number][] = [];
    let at = 0;
    for (let i = 0; i < n; i++) {
      const f = base * (1.18 - (i / n) * 0.42) * (0.97 + random() * 0.06);
      list.push([at, f * 1.14, f * 0.82, pace * 0.72, 0.9 - (i / n) * 0.35]);
      at += pace * (1 + (i / n) ** 2 * 1.3);
    }
    this.voice(v, list, mouth, { air: 0.5, bend: 1.06 });
  }
  private shriek(v: Voice, hold = 1.5) {
    this.voice(v, [[0, 520, 1180, hold * 0.32, 0.9], [hold * 0.2, 1180, 860, hold, 1]], [980, 1700, 3300], { rough: 74, air: 0.8 });
    for (const m of [86, 87.3, 92.6]) this.tone({ ...v, gain: (v.gain ?? 1) * 0.16 }, hz(m), hz(m - 3), hold, "sawtooth", 0.02, 6000);
  }
  private foghorn(v: Voice, hold: number, f = 58) {
    for (const [r, d] of [[1, -6], [1, 7], [1.5, 0], [2.01, 4]]) this.tone({ ...v, gain: (v.gain ?? 1) * 0.34 }, f * r * 2 ** (d / 1200), f * r * 0.97, hold, "sawtooth", hold * 0.22, 420);
  }
  private crunch(v: Voice, n = 9, span = 0.12) {
    for (let i = 0; i < n; i++) this.burst({ ...v, gain: (v.gain ?? 1) * (0.5 + random() * 0.5), at: (v.at ?? 0) + random() * span }, "bandpass", 700 + random() * 2600, 500, 0.02 + random() * 0.04, 3);
    this.thud({ ...v, gain: (v.gain ?? 1) * 0.9 }, 74, 0.2);
  }

  // --- Where things are heard ------------------------------------------------------
  private place(w: World, x: number, y: number, z: number, reach = 3.2): Place {
    let best: Place = { gain: 0, pan: 0, clear: 0 };
    const two = w.players.length > 1;
    w.players.forEach((p, i) => {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz, (y - p.y) * 1.6), open = d < 1 || sees(w.hotel, p.x, p.z, x, z, w.shut);
      const inside = p.z < 0 === z < 0, clear = open ? 1 : inside ? 0.45 : 0.25, gain = (open ? 1 : 0.62) / (1 + (d / reach) ** 1.7);
      if (gain <= best.gain) return;
      const side = (dx * Math.cos(p.yaw) - dz * sin(p.yaw)) / max(1.2, Math.hypot(dx, dz));
      best = { gain, clear, pan: two ? (i ? 0.42 : -0.42) + side * 0.45 : side * 0.8 };
    });
    return best;
  }
  private own = (w: World, who: number): Place => ({ gain: 1, clear: 1, pan: w.players.length > 1 ? (who ? 0.45 : -0.45) : 0 });

  react(w: World, e: Happening) {
    if (!this.live || !this.audio || (this.audio as AudioContext).state === "suspended") return;
    const { x, y, z, who, amount } = e, place = this.place(w, x, y, z), own = who >= 0 ? this.own(w, who) : place, room = tileAt(w.hotel, x, z), kind = room >= 0 ? w.hotel.rooms[room].kind : "pier";
    const p = w.players[who];
    switch (e.cue) {
      case "step": {
        const g = 0.1 + amount * 0.3, soft = w.upgrades.has("soles") ? 0.6 : 1, v = { place: own, gain: g * soft, wet: 0.1 };
        this.tone({ ...v, gain: v.gain * 0.9 }, 95 + random() * 20, 50, 0.09);
        const site = w.night.plan.place ?? "hotel", iron = ["storage", "hold", "engine", "berths", "galley"].includes(kind) && site === "liner", tiles = ["lobby", "kitchen", "bathroom", "spa", "laundry", "ward", "theatre", "hydro", "morgue", "shock", "pharmacy", "mirrors"].includes(kind) || (site === "clinic" && kind === "corridor");
        if (iron) {
          this.strike_({ place: own, gain: v.gain * 0.3, wet: 0.5 }, 210 + random() * 40, [[1, 1, 0.16], [2.7, 0.6, 0.1], [4.9, 0.3, 0.06]]);
          this.burst({ ...v, wet: 0.3 }, "bandpass", 700, 320, 0.06, 2);
        } else if (kind === "court" || kind === "midway") this.burst({ ...v, wet: 0.05 }, "bandpass", 900 + random() * 500, 400, 0.13, 0.6, 0.012);
        else if (!tiles && (kind === "corridor" || kind === "bedroom" || kind === "suite" || kind === "cabin" || kind === "waxworks")) this.burst(v, "lowpass", 620, 260, 0.09, 0.7);
        else if (tiles) {
          this.burst({ ...v, gain: v.gain * 0.8, wet: 0.3 }, "bandpass", 1900 + random() * 500, 900, 0.035, 1.2);
          this.burst({ ...v, wet: 0.25 }, "lowpass", 900, 300, 0.07);
        } else {
          this.burst({ ...v, wet: 0.2 }, "bandpass", 420 + random() * 120, 240, 0.08, 2.4);
          if (random() < 0.12) this.creak({ place: own, gain: 0.07, wet: 0.3 }, 34 + random() * 16, 0.35);
        }
        // Loose brass on the suit.
        if (amount > 0.8) this.strike_({ place: own, gain: 0.018, wet: 0.1 }, 2600 + random() * 700, [[1, 1, 0.05], [1.47, 0.6, 0.04]]);
        break;
      }
      case "splash": {
        const g = 0.12 + amount * 0.3;
        this.burst({ place: own, gain: g, wet: 0.3 }, "bandpass", 500 + random() * 200, 1500 + random() * 700, 0.16 + amount * 0.1, 0.7, 0.03);
        this.burst({ place: own, gain: g * 0.6, wet: 0.3, at: 0.07 }, "bandpass", 1900, 700, 0.2, 0.6, 0.04);
        this.bubbles({ place: own, gain: g * 0.35, wet: 0.3, at: 0.05 }, 3, 0.18);
        break;
      }
      case "pick": {
        const t = this.audio.currentTime;
        this.run[who] = t - this.lastPick[who] < 6 ? min(7, this.run[who] + 1) : 0;
        this.lastPick[who] = t;
        this.burst({ place: own, gain: 0.12, wet: 0.05 }, "bandpass", 900, 2400, 0.09, 1, 0.02);
        const m = 74 + [0, 2, 3, 5, 7, 8, 10, 12][this.run[who]];
        this.strike_({ place: own, gain: 0.13, wet: 0.4, at: 0.03 }, hz(m), [[1, 1, 0.5], [2.76, 0.35, 0.22], [5.4, 0.16, 0.08]]);
        if (amount > 55) this.strike_({ place: own, gain: 0.1, wet: 0.4, at: 0.12 }, hz(m + 7), [[1, 1, 0.7], [2.76, 0.35, 0.25]]);
        break;
      }
      case "drop":
        this.thud({ place, gain: amount > 1 ? 0.8 : 0.3, wet: 0.4 }, amount > 1 ? 52 : 110, amount > 1 ? 0.5 : 0.18);
        break;
      case "break":
        for (let i = 0; i < 9; i++) this.strike_({ place, gain: 0.14, wet: 0.35, at: random() * 0.16 }, 1500 + random() * 3600, [[1, 1, 0.12 + random() * 0.2], [1.61, 0.6, 0.1]]);
        this.burst({ place, gain: 0.45, wet: 0.35 }, "highpass", 2500, 4200, 0.18);
        break;
      case "ring":
        for (let i = 0; i < 4; i++) this.strike_({ place, gain: 0.12 * amount, wet: 0.35, at: i * 0.055 }, 2350 + (i % 2) * 260, [[1, 1, 0.16], [2.4, 0.5, 0.1]]);
        break;
      case "door":
        this.burst({ place, gain: 0.22, wet: 0.2 }, "bandpass", 1500, 1100, 0.03, 2);
        this.creak({ place, gain: 0.2, wet: 0.45, at: 0.05 }, 30 + random() * 14, 0.75);
        break;
      case "shut":
        this.creak({ place, gain: 0.12, wet: 0.3 }, 38, 0.22);
        this.thud({ place, gain: 0.5, wet: 0.5, at: 0.17 }, 85, 0.26);
        this.burst({ place, gain: 0.2, wet: 0.2, at: 0.2 }, "bandpass", 1300, 1100, 0.03, 2);
        break;
      case "locked":
        for (const at of [0, 0.09, 0.17]) this.burst({ place: own, gain: 0.2, wet: 0.25, at }, "bandpass", 1000 + random() * 500, 700, 0.035, 3);
        break;
      case "unlock":
        for (const [at, f] of [[0, 2300], [0.12, 1700], [0.3, 900]]) this.burst({ place: own, gain: 0.26, wet: 0.25, at }, "bandpass", f, f * 0.7, 0.04, 3);
        this.strike_({ place: own, gain: 0.12, wet: 0.5, at: 0.34 }, hz(81), [[1, 1, 0.6], [1.5, 0.7, 0.8]]);
        break;
      case "pound":
        this.thud({ place: this.place(w, x, y, z, 7), gain: 1.1, wet: 0.7 }, 58, 0.4);
        this.burst({ place, gain: 0.35, wet: 0.4 }, "bandpass", 330, 200, 0.14, 2);
        break;
      case "smash": {
        const far = this.place(w, x, y, z, 8);
        this.thud({ place: far, gain: 1.4, wet: 0.8 }, 48, 0.7);
        for (let i = 0; i < 10; i++) this.burst({ place: far, gain: 0.5, wet: 0.5, at: random() * 0.22 }, "bandpass", 500 + random() * 2100, 400, 0.05 + random() * 0.08, 3);
        break;
      }
      case "lamp":
        this.burst({ place: own, gain: 0.2, wet: 0.08 }, "bandpass", amount ? 2600 : 1900, 1500, 0.02, 3);
        this.tone({ place: own, gain: 0.07, wet: 0.05 }, amount ? 900 : 600, amount ? 1200 : 400, 0.03, "square");
        break;
      case "empty":
        this.tone({ place: own, gain: 0.12, wet: 0.2 }, 420, 60, 0.5, "triangle");
        this.burst({ place: own, gain: 0.12, wet: 0.1 }, "bandpass", 2200, 1500, 0.02, 3);
        break;
      case "call":
        this.whistle(this.place(w, x, y, z, 9), who, amount, 0);
        break;
      case "decoy":
        // The partner's own whistle, the wrong way round.
        this.whistle(this.place(w, x, y, z, 7), w.players.length > 1 ? 1 - who : 1, 3, 0);
        break;
      case "caught":
        this.scream(own, p?.by ?? null);
        break;
      case "down":
        this.thud({ place: own, gain: 1.1, wet: 0.7 }, 42, 1.1);
        this.tone({ place: own, gain: 0.25, wet: 0.8 }, 180, 38, 1.8, "triangle", 0.05);
        if (p?.by === "sea") this.bubbles({ place: own, gain: 0.35, wet: 0.5 }, 22, 1.3);
        break;
      case "revive":
      case "wind":
        [62, 69, 74, 78].forEach((m, i) => this.strike_({ place: own, gain: 0.17, wet: 0.7, at: i * 0.09 }, hz(m), [[1, 1, 1.2], [2, 0.3, 0.6]]));
        this.gasp(own, 0.4);
        break;
      case "wisp":
        [86, 81, 74, 69, 62].forEach((m, i) => this.strike_({ place: own, gain: 0.13, wet: 1, at: i * 0.17 }, hz(m), [[1, 1, 1.5], [2.01, 0.4, 1]]));
        break;
      case "return":
        [69, 74, 77, 81, 86].forEach((m, i) => this.strike_({ gain: 0.15, wet: 0.8, at: i * 0.08 }, hz(m), [[1, 1, 1.3], [2.01, 0.4, 0.8]]));
        break;
      case "bank": {
        const n = min(6, 2 + Math.floor(amount / 40));
        this.thud({ place: own, gain: 0.35, wet: 0.2 }, 95, 0.15);
        for (let i = 0; i < n; i++) this.strike_({ place: own, gain: 0.16, wet: 0.3, at: 0.05 + i * 0.065 }, hz(86 + [0, 3, 7, 10, 12, 15][i]), [[1, 1, 0.32], [2.4, 0.4, 0.12], [4.1, 0.2, 0.05]]);
        break;
      }
      case "quota":
        [50, 57, 62, 66, 69, 74].forEach((m, i) => this.tone({ gain: 0.12, wet: 0.7, at: 0.25 + i * 0.07 }, hz(m), hz(m), 2.6, "triangle", 0.05));
        [86, 90, 93, 98].forEach((m, i) => this.strike_({ gain: 0.09, wet: 0.8, at: 0.5 + i * 0.11 }, hz(m), [[1, 1, 1.4], [2.01, 0.3, 0.7]]));
        break;
      case "heavy":
        this.creak({ place: own, gain: 0.16, wet: 0.3 }, 45, 0.5);
        this.thud({ place: own, gain: 0.35, wet: 0.3 }, 70, 0.2);
        break;
      case "flare":
        this.burst({ place: own, gain: 0.5, wet: 0.4 }, "bandpass", 700, 4200, 0.5, 0.7, 0.03);
        this.thud({ place: own, gain: 0.5, wet: 0.4 }, 90, 0.2);
        break;
      case "shock":
        for (let i = 0; i < 6; i++) this.tone({ place: own, gain: 0.16, wet: 0.3, at: i * 0.045 }, 90 + random() * 1500, 60, 0.05, "sawtooth");
        this.burst({ place: own, gain: 0.4, wet: 0.3 }, "highpass", 3000, 6000, 0.25);
        break;
      case "power":
        this.thud({ gain: 0.9, wet: 0.9 }, 55, 0.7);
        this.tone({ gain: 0.14, wet: 0.6, at: 0.05 }, 40, 100, 1.4, "sawtooth", 0.4, 500);
        for (let i = 0; i < 7; i++) this.burst({ gain: 0.13, wet: 0.5, at: 0.15 + i * 0.13 + random() * 0.06 }, "bandpass", 3000, 2000, 0.02, 4);
        break;
      case "powerout":
        this.tone({ gain: 0.3, wet: 0.8 }, 110, 24, 1.7, "sawtooth", 0.02, 500);
        this.thud({ gain: 0.6, wet: 0.9, at: 0.1 }, 48, 0.8);
        break;
      case "bell":
      case "horn":
        this.tide(e.cue === "horn", amount);
        break;
      case "leave":
        this.horn(0, 1.4, 0.3);
        this.horn(1.8, 0.9, 0.25);
        break;
      case "listen":
        this.creak({ place: this.place(w, x, y, z, 5), gain: 0.4, wet: 0.6 }, 62, 0.8, 1.6);
        break;
      case "waltz":
        this.burst({ place, gain: 0.2, wet: 0.3 }, "bandpass", 2400, 1700, 0.1, 1);
        break;
      case "heard": {
        // The needle tears across the record.
        const near = this.place(w, x, y, z, 9);
        this.burst({ place: near, gain: 0.9, wet: 0.6 }, "bandpass", 700, 4200, 0.28, 5, 0.01, 1.4);
        this.tone({ place: near, gain: 0.5, wet: 0.7, at: 0.12 }, 74, 210, 0.75, "sawtooth", 0.3, 900);
        this.tone({ place: near, gain: 0.4, wet: 0.7, at: 0.12 }, 79, 226, 0.75, "sawtooth", 0.3, 1300);
        break;
      }
      case "stomp": {
        const who_ = w.monsters.find((m) => m.x === x && m.z === z)?.kind;
        if (who_ === "mask") {
          // Shoes far too big for it.
          this.thud({ place: this.place(w, x, y, z, 4), gain: 0.3, wet: 0.5 }, 74, 0.16);
          this.tone({ place, gain: 0.05, wet: 0.5, at: 0.03 }, 640 + random() * 120, 980 + random() * 160, 0.09, "triangle", 0.02);
          break;
        }
        if (who_ === "watcher") {
          this.thud({ place: this.place(w, x, y, z, 5), gain: 0.4 + amount * 0.4, wet: 0.7 }, 58, 0.24);
          for (const at of [0, 0.05]) this.strike_({ place, gain: 0.05 + amount * 0.05, wet: 0.6, at: at + 0.02 }, 1900 + random() * 900, [[1, 1, 0.22], [1.52, 0.6, 0.16]]);
          break;
        }
        this.thud({ place: this.place(w, x, y, z, 5.5), gain: 0.55 + amount * 0.55, wet: 0.6 }, 46 + random() * 6, 0.34);
        if (random() < 0.5) this.burst({ place, gain: 0.1, wet: 0.4, at: 0.04 }, "bandpass", 1200, 600, 0.09, 2);
        break;
      }
      case "clack": {
        const who_ = w.monsters.find((m) => m.x === x && m.z === z)?.kind;
        if (who_ === "crab") {
          for (let i = 0; i < 4; i++) this.burst({ place, gain: 0.13, wet: 0.35, at: i * 0.035 + random() * 0.02 }, "bandpass", 2600 + random() * 1600, 1800, 0.012, 5);
          break;
        }
        if (who_ === "bride") {
          // Palms, then nails.
          this.burst({ place: this.place(w, x, y, z, 5), gain: 0.5, wet: 0.5 }, "lowpass", 900, 200, 0.07, 0.8);
          for (let i = 0; i < 3; i++) this.burst({ place, gain: 0.16, wet: 0.5, at: 0.03 + i * 0.02 }, "bandpass", 3100, 2300, 0.012, 5);
          break;
        }
        for (const at of [0, 0.045 + random() * 0.05]) {
          this.strike_({ place: this.place(w, x, y, z, 5), gain: 0.42, wet: 0.5, at }, 1750 + random() * 500, [[1, 1, 0.05], [1.83, 0.7, 0.035], [3.2, 0.5, 0.02]]);
          this.burst({ place, gain: 0.3, wet: 0.4, at }, "bandpass", 1300, 900, 0.03, 2);
        }
        break;
      }
      case "ding":
        this.strike_({ place: this.place(w, x, y, z, 7), gain: 0.4 * amount, wet: 0.9 }, 2217, [[1, 1, 1.6], [1.004, 0.7, 1.5], [2.41, 0.45, 0.7], [3.9, 0.2, 0.25]]);
        break;
      case "spotted":
        for (const m of [86, 87, 92, 93.5]) this.tone({ place: own, gain: 0.05 + amount * 0.14, wet: 0.7 }, hz(m), hz(m + 0.6), 0.5 + amount * 0.6, "sawtooth", 0.01, 5200);
        if (amount > 0.4) this.thud({ place: own, gain: amount * 0.9, wet: 0.6 }, 50, 0.6);
        break;
      case "burn":
        this.burst({ place, gain: 0.45, wet: 0.4 }, "highpass", 2600, 5200, 0.7, 0.7, 0.1);
        this.tone({ place, gain: 0.2, wet: 0.7 }, hz(76), hz(88), 0.7, "sawtooth", 0.1, 2600);
        break;
      case "vanish":
        this.burst({ place, gain: 0.5 * amount, wet: 0.9 }, "bandpass", 2400, 240, 1.1, 1.3, 0.05);
        this.tone({ place, gain: 0.25 * amount, wet: 1 }, hz(84), hz(48), 1.2, "triangle", 0.02);
        break;
      case "lunge":
        this.burst({ place, gain: 0.8, wet: 0.5 }, "bandpass", 500, 3400, 0.4, 2, 0.05);
        for (const m of [79, 80.3, 85]) this.tone({ place, gain: 0.3, wet: 0.6 }, hz(m), hz(m + 7), 0.55, "sawtooth", 0.03, 4200);
        break;
      case "surge":
        this.burst({ place: this.place(w, x, y, z, 6), gain: 0.9, wet: 0.5 }, "lowpass", 200, 760, 1, 1, 0.35);
        this.tone({ place: this.place(w, x, y, z, 7), gain: 0.7, wet: 0.6 }, 34, 62, 1.1, "sawtooth", 0.3, 260);
        this.bubbles({ place, gain: 0.3, wet: 0.4 }, 12, 0.8);
        break;
      case "bite":
        this.thud({ place, gain: 1, wet: 0.4 }, 80, 0.25);
        this.burst({ place, gain: 0.7, wet: 0.4 }, "bandpass", 1500, 500, 0.1, 1.5);
        break;
      case "pearl":
        this.thud({ gain: 1.3, wet: 1 }, 33, 2.4);
        [38, 45, 50, 57, 62, 69].forEach((m, i) => this.tone({ gain: 0.16, wet: 1, at: i * 0.12 }, hz(m), hz(m), 3.6, "sawtooth", 0.5, 1100));
        break;
      case "gasp":
        this.gasp(own, amount > 1 ? 0.6 : 0.35);
        break;
      case "wake": {
        // Each resident wakes far away, in its own voice.
        const v = { gain: 0.3, wet: 1.3, place: { gain: 1, clear: 0.35, pan: random() - 0.5 } };
        if (amount === 1) this.strike_({ ...v, gain: 0.35 }, 2217, [[1, 1, 2.4], [2.41, 0.4, 1]]);
        else if (amount === 2) this.whistle(v.place, 0, 3, 0);
        else if (amount === 3) this.tone({ ...v, gain: 0.8 }, 46, 31, 2.8, "sawtooth", 0.8, 240);
        else if (amount === 4) this.weeping({ ...v, gain: 0.5 }, 5);
        else if (amount === 6) this.foghorn({ ...v, gain: 0.8 }, 3.2, 52);
        else if (amount === 7) this.laughing({ ...v, gain: 0.6 }, 170, 8, 0.24, [430, 900, 2200]);
        else {
          this.creak({ ...v, gain: 0.7 }, 28, 1.6);
          this.thud({ ...v, gain: 1, at: 1.2 }, 45, 0.7);
          this.thud({ ...v, gain: 1, at: 2.1 }, 45, 0.7);
        }
        break;
      }
      case "crouch":
        this.burst({ place: own, gain: 0.07, wet: 0.05 }, "bandpass", 700, 400, 0.13, 0.8, 0.04);
        break;
      case "sonar":
        this.tone({ gain: 0.2, wet: 1.2, at: 0.25 }, 1480, 1460, 1.4, "sine", 0.004);
        break;
      case "creak":
        this.creak({ place, gain: 0.3 * amount, wet: 0.7 }, 26 + random() * 8, 0.9, 1.4);
        break;
      case "weep":
        this.weeping({ place: this.place(w, x, y, z, 6), gain: 0.42, wet: 0.9 }, 3 + Math.floor(random() * 3));
        break;
      case "scream":
        this.shriek({ place: this.place(w, x, y, z, 9), gain: 0.6, wet: 0.9 }, 1.7);
        break;
      case "breath": {
        // Right against the ear, whatever the distance.
        const v = { place: { ...own, clear: 0.9 }, wet: 0.25 };
        this.burst({ ...v, gain: 0.2 }, "bandpass", 640, 1500, 0.35, 2.2, 0.5);
        this.voice({ ...v, gain: 0.09, at: 0.95 }, [[0, 190, 150, 0.7, 1]], [540, 1120, 2500], { rough: 31, air: 1.6 });
        break;
      }
      case "grab":
        this.thud({ place: own, gain: 1.2, wet: 0.5 }, 48, 0.8);
        for (let i = 0; i < 5; i++) this.burst({ place: own, gain: 0.5, wet: 0.3, at: 0.04 + i * 0.09 }, "lowpass", 1100, 240, 0.08, 0.9);
        for (const m of [68, 69.3, 74.6]) this.tone({ place: own, gain: 0.16, wet: 0.6 }, hz(m), hz(m + 4), 0.8, "sawtooth", 0.02, 3600);
        this.gasp(own, 0.7);
        break;
      case "struggle":
        this.creak({ place: own, gain: 0.2 + amount * 0.18, wet: 0.2 }, 40 + amount * 34, 0.18, 1.8);
        this.burst({ place: own, gain: 0.3, wet: 0.15 }, "bandpass", 500 + amount * 700, 1300, 0.09, 1, 0.02);
        break;
      case "free":
        this.burst({ place: own, gain: 0.7, wet: 0.4 }, "bandpass", 1500, 420, 0.3, 1.2, 0.01);
        this.thud({ place: own, gain: 0.8, wet: 0.5, at: 0.26 }, 66, 0.35);
        this.gasp(own, 0.65);
        break;
      case "scan":
        // Cogs, and a lens that warms up.
        for (let i = 0; i < 6; i++) this.burst({ place: this.place(w, x, y, z, 6), gain: 0.22, wet: 0.5, at: i * 0.07 }, "bandpass", 1900 + i * 160, 1500, 0.015, 5);
        this.tone({ place: own, gain: 0.12, wet: 0.7 }, 210, 620, 1.1, "triangle", 0.4);
        break;
      case "glare": {
        const far = this.place(w, x, y, z, 11);
        this.foghorn({ place: far, gain: 1.3, wet: 0.9 }, 1.9);
        this.burst({ place: far, gain: 0.5, wet: 0.5 }, "bandpass", 2600, 1400, 0.05, 3);
        for (const m of [81, 82.2]) this.tone({ place: own, gain: 0.1, wet: 0.6 }, hz(m - 12), hz(m), 1.3, "sawtooth", 0.5, 4200);
        break;
      }
      case "beg":
        this.voice({ place: this.place(w, x, y, z, 5), gain: 0.34, wet: 0.45 }, [[0, 150, 205, 0.42, 0.8], [0.62, 160, 262, 0.7, 1]], [330, 760, 2100], { air: 0.3, bend: 0.94 });
        break;
      case "gulp":
        for (const [at, f] of [[0, 210], [0.3, 160], [0.52, 118]]) this.tone({ place, gain: 0.5, wet: 0.3, at }, f, f * 2.3, 0.1, "sine", 0.02);
        this.crunch({ place, gain: 0.35, wet: 0.3, at: 0.06 }, 6, 0.3);
        this.laughing({ place, gain: 0.3, wet: 0.5, at: 0.95 }, 175, 3, 0.2, [330, 760, 2100]);
        break;
      case "laugh":
        this.laughing({ place: this.place(w, x, y, z, amount < 1 ? 5 : 8), gain: 0.32 + amount * 0.16, wet: 0.8 }, amount < 1 ? 150 : 185, amount < 1 ? 5 : 9, 0.2, [430, 900, 2200]);
        break;
      case "giggle":
        this.laughing({ place: this.place(w, x, y, z, 4.5), gain: 0.26, wet: 0.7 }, 690 + random() * 160, 5, 0.11, [1100, 2100, 3600]);
        break;
      case "nip":
        // Knuckles on a door, or claws on a boot.
        if (amount < 1) for (let i = 0; i < 3; i++) this.thud({ place: this.place(w, x, y, z, 5), gain: 0.42, wet: 0.7, at: i * 0.27 }, 128, 0.1);
        else for (const at of [0, 0.07]) this.burst({ place: own, gain: 0.4, wet: 0.2, at }, "bandpass", 3000, 1700, 0.025, 4);
        break;
      case "snatch":
        for (let i = 0; i < 9; i++) this.burst({ place, gain: 0.2, wet: 0.35, at: i * 0.05 }, "bandpass", 2200 + i * 210, 1800, 0.014, 5);
        this.laughing({ place, gain: 0.24, wet: 0.7, at: 0.2 }, 820, 6, 0.09, [1100, 2100, 3600]);
        break;
      case "charm":
        for (let i = 0; i < 8; i++) this.strike_({ place: own, gain: 0.2, wet: 0.6, at: i * 0.03 }, 1900 + random() * 3200, [[1, 1, 0.5], [1.61, 0.5, 0.3]]);
        this.thud({ place: own, gain: 1, wet: 0.7 }, 60, 0.7);
        [74, 81, 86].forEach((m, i) => this.tone({ place: own, gain: 0.12, wet: 1, at: 0.1 + i * 0.05 }, hz(m), hz(m), 1.6, "triangle", 0.03));
        break;
      case "wound":
        for (let i = 0; i < 9; i++) this.burst({ place: own, gain: 0.2, wet: 0.15, at: i * 0.045 }, "bandpass", 2400 + i * 90, 1900, 0.012, 6);
        break;
      case "toy":
        this.burst({ place: this.place(w, x, y, z, 6), gain: 0.6, wet: 0.3 }, "highpass", 5200, 3800, 0.24, 0.9);
        this.strike_({ place: this.place(w, x, y, z, 6), gain: 0.22, wet: 0.3 }, 3170, [[1, 1, 0.2], [1.37, 0.8, 0.16], [1.93, 0.6, 0.12]]);
        break;
      case "serum":
        this.strike_({ place: own, gain: 0.16, wet: 0.2 }, 3100, [[1, 1, 0.14], [1.7, 0.5, 0.08]]);
        this.burst({ place: own, gain: 0.2, wet: 0.1, at: 0.12 }, "highpass", 2600, 6000, 0.45, 0.8, 0.1);
        this.tone({ place: own, gain: 0.16, wet: 0.7, at: 0.3 }, 96, 340, 1.3, "sawtooth", 0.5, 900);
        break;
      case "swap":
        this.burst({ place: own, gain: 0.12, wet: 0.05 }, "bandpass", 1600, 1100, 0.025, 2.5);
        this.burst({ place: own, gain: 0.1, wet: 0.05, at: 0.06 }, "bandpass", 700, 900, 0.05, 1.2);
        break;
      case "squeak":
        for (const [at, f] of [[0, 1750], [0.16, 2150]]) this.tone({ place: this.place(w, x, y, z, 4), gain: 0.05, wet: 0.4, at }, f, f * 1.22, 0.11, "triangle", 0.03);
        break;
    }
  }
  private whistle(place: Place, who: number, mode: number, at: number) {
    // mode: 0 calling, 1 pleading, 2 a wisp, 3 the double, reversed.
    const [a, b] = mode === 3 ? [...CALLS[who]].reverse() : CALLS[who], shift = mode === 1 ? -5 : 0;
    const v = { place, wet: mode === 3 ? 1.2 : mode === 2 ? 1 : 0.55 };
    if (mode === 2) return void [a + 12, b + 12].forEach((m, i) => this.strike_({ ...v, gain: 0.22, at: at + i * 0.17 }, hz(m), [[1, 1, 0.9], [2.01, 0.4, 0.5]]));
    [a, b].forEach((m, i) => {
      const f = hz(m + shift), long = mode === 3 ? 0.42 : i ? 0.34 : 0.16, start = at + i * (mode === 3 ? 0.4 : 0.19);
      // Reversed notes swell and stop dead.
      this.tone({ ...v, gain: 0.26, at: start }, f * (mode === 3 ? 1.02 : 0.96), f, mode === 3 ? 0.05 : long, "sine", mode === 3 ? long : 0.03);
      this.tone({ ...v, gain: 0.06, at: start }, f * 2.01, f * 2, mode === 3 ? 0.05 : long * 0.8, "sine", mode === 3 ? long : 0.03);
      this.burst({ ...v, gain: 0.06, at: start }, "bandpass", f, f, long, 6, mode === 3 ? long : 0.03);
    });
  }
  private gasp(place: Place, gain: number) {
    this.burst({ place, gain, wet: 0.12 }, "bandpass", 700, 2100, 0.2, 1.3, 0.28);
    this.burst({ place, gain: gain * 0.7, wet: 0.12, at: 0.55 }, "bandpass", 1300, 420, 0.5, 1.1, 0.08);
  }
  /** A capture lasts two seconds or so: the sound follows each gesture of it. */
  private scream(place: Place, by: Monster["kind"] | "sea" | null) {
    const v = { place, wet: 0.5 }, sting = (gain: number, up: number) => {
      for (const m of [73, 74.2, 79.5, 80.4, 86]) this.tone({ ...v, gain: 0.2 * gain }, hz(m), hz(m + up), 1, "sawtooth", 0.008, 5200);
      this.burst({ ...v, gain: 0.5 * gain }, "bandpass", 3600, 800, 0.8, 0.8, 0.005);
    };
    this.thud({ ...v, gain: 1.4 }, 40, 1.2);
    if (by === "bride") {
      // Nothing, for a second and a half. That is the worst of it.
      this.burst({ ...v, gain: 0.16 }, "bandpass", 500, 1300, 0.5, 2, 0.6);
      this.creak({ ...v, gain: 0.2, at: 0.9 }, 30, 0.7, 1.6);
      this.shriek({ ...v, gain: 1.05, at: 1.62 }, 1);
      this.thud({ ...v, gain: 1.3, at: 1.62 }, 44, 0.8);
      return;
    }
    sting(by === "watcher" || by === "double" ? 0.5 : 1, by === "eel" ? -12 : 3);
    switch (by) {
      case "listener":
        this.burst({ ...v, gain: 0.6 }, "bandpass", 700, 4200, 0.28, 5, 0.01, 1.4);
        for (const [f, k] of [[95, 0.5], [101, 0.45], [143, 0.25]]) this.tone({ ...v, gain: k }, f, f * 4.3, 1.75, "sawtooth", 0.3, 1700);
        this.thud({ ...v, gain: 1.6, at: 1.94 }, 46, 0.5);
        this.strike_({ ...v, gain: 0.3, at: 1.94 }, 320, [[1, 1, 0.7], [2.3, 0.7, 0.5], [3.9, 0.4, 0.3]]);
        break;
      case "bellboy":
        for (const at of [0.31, 0.69]) this.burst({ ...v, gain: 0.3, at }, "bandpass", 1900, 1500, 0.02, 3);
        for (let i = 0; i < 7; i++) this.strike_({ ...v, gain: 0.3, at: 0.8 + i * 0.17 }, 2217, [[1, 1, 0.4], [2.41, 0.5, 0.2]]);
        this.creak({ ...v, gain: 0.35, at: 1 }, 52, 1, 1.7);
        this.crunch({ ...v, gain: 0.9, at: 2.12 }, 10, 0.09);
        break;
      case "eel":
        for (const at of [0.08, 0.7, 1.28]) {
          this.crunch({ ...v, gain: 0.6, at }, 5, 0.08);
          this.burst({ ...v, gain: 0.7, at }, "bandpass", 420, 1400, 0.36, 0.8, 0.04);
        }
        this.bubbles({ ...v, gain: 0.5 }, 30, 1.7);
        break;
      case "watcher":
        this.foghorn({ ...v, gain: 1.4, at: 0.35 }, 2.1, 49);
        for (const m of [69, 70.1, 81.2]) this.tone({ ...v, gain: 0.12, at: 0.9 }, hz(m), hz(m + 19), 1.5, "sine", 1.1);
        break;
      case "mask":
        this.laughing({ ...v, gain: 0.5, at: 0.15 }, 200, 6, 0.15, [430, 900, 2200]);
        this.creak({ ...v, gain: 0.5, at: 0.85 }, 34, 0.85, 1.5);
        this.crunch({ ...v, gain: 1.3, at: 1.76 }, 14, 0.14);
        break;
      case "arms":
        for (let i = 0; i < 6; i++) this.burst({ ...v, gain: 0.5, at: i * 0.12 }, "lowpass", 1000, 220, 0.09, 0.9);
        this.creak({ ...v, gain: 0.4, at: 0.2 }, 44, 1.2, 1.8);
        break;
      case "double":
        this.whistle(place, 0, 3, 0.1);
        this.whistle(place, 1, 3, 0.95);
        this.burst({ ...v, gain: 0.5, at: 0.9 }, "highpass", 900, 6400, 1.2, 0.8, 1);
        break;
      default:
        this.whistle(place, 0, 3, 0.1);
    }
  }
  private horn(at: number, long: number, gain: number) {
    for (const [m, d] of [[38, -7], [38, 6], [45, 0], [50, 3]]) this.tone({ gain, wet: 1.1, at }, hz(m + d / 100), hz(m + d / 100) * 0.985, long * 1.5, "sawtooth", 0.18, 480);
  }
  private tide(horn: boolean, step: number) {
    // Bells as the sea climbs, then the boat's horn, more and more pressing.
    if (horn) for (let i = 0; i <= step - 3; i++) this.horn(i * 2.3, 1.7, 0.42);
    else for (let i = 0; i <= step; i++) this.strike_({ gain: 0.34, wet: 1.2, at: i * 1.25 }, 146.8, [[1, 0.6, 3.6], [2, 1, 3], [2.4, 0.7, 2.2], [3.01, 0.4, 1.6], [4.5, 0.3, 0.8], [5.4, 0.2, 0.4]]);
  }

  // --- Every frame -----------------------------------------------------------------
  tap(kind: Tap) {
    if (!this.live || !this.audio) return;
    if (kind === "coin") this.strike_({ gain: 0.12, wet: 0.2 }, hz(90 + random() * 4), [[1, 1, 0.16], [2.4, 0.4, 0.07]]);
    else if (kind === "stamp") this.thud({ gain: 0.9, wet: 0.6 }, 66, 0.4);
    else if (kind === "sold") {
      [86, 91, 95].forEach((m, i) => this.strike_({ gain: 0.14, wet: 0.4, at: i * 0.07 }, hz(m), [[1, 1, 0.5], [2.4, 0.4, 0.2]]));
      this.voice({ gain: 0.2, wet: 0.35, at: 0.28 }, [[0, 88, 74, 0.5, 1]], [300, 720, 1900], { rough: 27, air: 0.5 });
    } else if (kind === "poor") this.voice({ gain: 0.24, wet: 0.35 }, [[0, 82, 76, 0.2, 1], [0.3, 78, 62, 0.42, 1]], [260, 640, 1700], { rough: 24, air: 0.5 });
    else this.burst({ gain: 0.1, wet: 0.1 }, "bandpass", 1400, 900, 0.05, 1.4);
  }
  /** Sets which ambience plays outside of a night. */
  mood(scene: Scene) {
    this.scene = scene;
  }
  tick(w: World, dt: number, strike: { strike: number; near: number; flash: number }) {
    if (!this.live || !this.audio) return;
    const a = this.audio, t = a.currentTime, playing = this.scene === "play", set = (g: AudioParam, v: number, slow = 0.25) => g.setTargetAtTime(v, t, slow), { beds } = this;
    const alive = w.players.filter((p) => p.state !== "wisp"), ears = playing ? w.players : [], outside = playing ? ears.filter((p) => p.z > -1).length / ears.length : 1;
    const edge = playing ? max(0, ...ears.map((p) => (p.z < 0 ? exp(p.z / 3) : 1))) : 1;
    const open = max(outside, edge * 0.45);
    set(beds.rain.gain, this.scene === "off" ? 0 : 0.012 + 0.05 * open);
    set(this.rainTone.frequency, 260 + 3900 * open * open);
    set(beds.wind.gain, this.scene === "off" ? 0 : 0.03 + 0.17 * outside);
    const wet = playing ? min(1, max(0, ...ears.map((p) => p.depth))) : 0.3;
    set(beds.sea.gain, this.scene === "off" ? 0 : 0.05 + 0.19 * outside + 0.22 * wet);
    set(beds.hum.gain, playing && w.power > 0 ? 0.045 * (1 - outside) : 0, 0.5);

    // Everybody hears the worst that happens to either of them.
    let near = 0, chase = 0;
    if (playing) for (const m of w.monsters) {
      if (m.mood === "gone") continue;
      const d = min(...alive.map((p) => Math.hypot(p.x - m.x, p.z - m.z, (p.y - m.y) * 2.5)), 99);
      near = max(near, max(0, 1 - d / 13));
      if (["hunt", "lunge"].includes(m.mood) && d < 18 && m.speed > 0.4) chase = max(chase, min(1, 1.35 - d / 16));
    }
    this.threat += (near - this.threat) * min(1, dt * 1.6);
    const deep = playing ? w.tide : 0;
    set(beds.drone.gain, playing ? 0.13 * (1 - outside * 0.6) + this.threat * 0.1 : this.scene === "menu" ? 0.06 : 0);
    set(this.droneTone.frequency, 110 + deep * 90 + this.threat * 260);
    set(beds.dread.gain, playing ? max(0, this.threat - 0.35) * 0.055 : 0);
    set(beds.chase.gain, chase * 0.22, chase ? 0.12 : 0.6);
    set(this.chaseTone.frequency, 260 + chase * 900);
    const site = w.night.plan.place ?? "hotel", inside = playing ? 1 - outside : 0;
    set(beds.tubes.gain, site === "clinic" ? inside * (w.power > 0 ? 0.02 : 0.008) : 0, 0.6);
    set(beds.hull.gain, site === "liner" ? inside * 0.3 : 0, 0.8);
    // The organ is nearer than it should be, and lower when nobody moves.
    set(this.organ.gain.gain, site === "fair" ? 0.012 + inside * 0.05 * (1 - this.threat * 0.8) : 0, 1.2);
    set(this.organ.source.playbackRate, 0.84 - deep * 0.16, 1);
    set(this.organ.tone.frequency, 500 + inside * 700, 1);
    set(beds.engine.gain, playing && w.leaving > 0 ? 0.35 : 0, 0.4);
    set(beds.choir.gain, playing && w.pearlLifted ? 0.05 : 0, 1.5);
    set(beds.flare.gain, playing ? max(0, ...w.flares.map((f) => this.place(w, f.x, f.y, f.z).gain * min(1, f.left))) * 0.13 : 0, 0.08);
    const under = playing ? ears.filter((p) => p.under || p.state === "down").length / ears.length : 0;
    set(this.muffle.frequency, under >= 1 ? 620 : under > 0 ? 4200 : 18000, 0.09);

    // The record: it stops when its owner listens.
    if ((this.slow -= dt) <= 0) {
      this.slow = 0.12;
      const l = playing ? w.monsters.find((m) => m.kind === "listener" && m.mood !== "gone") : undefined;
      const at = l ? this.place(w, l.x, l.y + 1.8, l.z, 5) : { gain: 0, pan: 0, clear: 1 }, turning = l?.mood === "roam";
      set(this.disc.gain.gain, l ? at.gain * (turning ? 0.75 : 0.25) : 0, turning ? 0.3 : 0.2);
      set(this.disc.source.playbackRate, turning ? 1 : 0.02, turning ? 0.35 : 0.22);
      set(this.disc.tone.frequency, 500 + at.clear * at.clear * 4200);
      set(this.disc.pan.pan, max(-1, min(1, at.pan)), 0.1);
    }
    set(this.box.gain.gain, this.scene === "menu" ? 0.3 : this.scene === "shore" ? 0.2 : this.scene === "market" ? 0.17 : 0, 0.7);
    // Alongside the barge the same waltz drags its feet.
    set(this.box.source.playbackRate, this.scene === "market" ? 0.71 : 1, 0.5);
    if (strike.flash > 0 && strike.strike !== this.strike && this.scene !== "off") {
      this.strike = strike.strike;
      const g = strike.near * (0.35 + outside * 0.65), at = 0.4 + (1 - strike.near) * 2;
      this.burst({ gain: g * 1.3, wet: 0.6, at }, "lowpass", 900 * strike.near + 150, 70, 2.8, 0.6, 0.02, 0.6);
      this.burst({ gain: g * 0.8, wet: 0.6, at: at + 0.4 }, "lowpass", 220, 50, 3.6, 0.6, 0.4, 0.5);
    }
    if (!playing) return;

    // The house drips and settles.
    if ((this.drip -= dt) <= 0) {
      this.drip = 0.5 + random() * 2.6;
      const p = w.players[Math.floor(random() * w.players.length)];
      if (p.z < 0) {
        const f = 900 + random() * 1100, v = { place: { gain: 0.1 + random() * 0.14, clear: 0.7, pan: random() * 2 - 1 }, wet: 1.4 };
        this.tone(v, f, f * 1.7, 0.05);
        if (random() < 0.4) this.tone({ ...v, at: 0.13, gain: 0.6 }, f * 1.2, f * 1.9, 0.04);
      }
    }
    if ((this.groan -= dt) <= 0) {
      this.groan = 9 + random() * 16;
      const place = { gain: 1, clear: 0.4, pan: random() * 1.6 - 0.8 };
      if (random() < 0.55 && this.local(site, place)) return;
      if (random() < 0.5) this.creak({ place, gain: 0.35, wet: 1.4 }, 20 + random() * 14, 1.8 + random());
      else {
        const f = 38 + random() * 22;
        this.tone({ place, gain: 0.32, wet: 1.4 }, f * 1.3, f, 2.6, "sawtooth", 0.9, 300);
      }
      if (random() < 0.25) for (let i = 0; i < 3; i++) this.thud({ place, gain: 0.35, wet: 1.4, at: i * (0.5 + random() * 0.1) }, 62, 0.3);
    }
    w.players.forEach((p, i) => {
      this.breathe(w, p, i, dt);
      this.heart(w, p, i, dt);
    });
  }
  /** What each place does when it believes itself alone. */
  private local(site: string, place: Place) {
    const v = { place, wet: 1.4 }, roll = random();
    if (site === "liner") {
      if (roll < 0.6) {
        // Plates sing like something very large, far below.
        const f = 92 + random() * 60;
        this.tone({ ...v, gain: 0.3 }, f, f * (random() < 0.5 ? 1.7 : 0.6), 2.4, "sine", 0.9);
        this.tone({ ...v, gain: 0.12 }, f * 2.02, f * 3, 2.2, "sine", 1);
      } else for (let i = 0; i < 6; i++) this.strike_({ ...v, gain: 0.1, at: i * 0.12 + random() * 0.05 }, 380 + random() * 240, [[1, 1, 0.3], [2.6, 0.5, 0.18]]);
      return true;
    }
    if (site === "clinic") {
      if (roll < 0.35) [76, 72, 67].forEach((m, i) => this.strike_({ ...v, gain: 0.08, at: i * 0.55 }, hz(m) * (1 - i * 0.012), [[1, 1, 1.3], [2, 0.3, 0.7]]));
      else if (roll < 0.7) for (let i = 0; i < 8; i++) this.burst({ ...v, gain: 0.12, at: i * 0.16 + random() * 0.04 }, "bandpass", 1500 + random() * 1200, 1100, 0.02, 4);
      else this.voice({ ...v, gain: 0.07 }, [[0, 210, 180, 0.5, 1], [0.6, 236, 205, 0.4, 0.8], [1.1, 190, 150, 0.9, 1]], [480, 900, 2300], { air: 1.2 });
      return true;
    }
    if (site === "fair") {
      if (roll < 0.5) this.laughing({ ...v, gain: 0.09 }, 620 + random() * 260, 6, 0.12, [1000, 1900, 3400]);
      else this.creak({ ...v, gain: 0.35 }, 44, 2.2, 0.6);
      return true;
    }
    return false;
  }
  /** Air moving in a brass helmet; it tells how tired and how scared one is. */
  private breathe(w: World, p: Player, i: number, dt: number) {
    if (p.state !== "up") return;
    const effort = max(p.fear * 0.9, 1 - p.stamina, p.under ? (1 - p.air) * 0.9 : 0);
    if ((this.breath[i] -= dt * (0.55 + effort * 1.5)) > 0) return;
    this.breath[i] = this.inhale[i] ? 1 : 0.85;
    this.inhale[i] = !this.inhale[i];
    const v = { place: this.own(w, i), gain: 0.022 + effort * 0.12, wet: 0.06 };
    if (this.inhale[i]) this.burst(v, "bandpass", 900, 1500, 0.35, 2.4, 0.28);
    else {
      this.burst({ ...v, gain: v.gain * 0.9 }, "bandpass", 620, 360, 0.6, 1.6, 0.12);
      if (p.under) this.bubbles({ ...v, gain: 0.13 }, 9, 0.7);
    }
  }
  private heart(w: World, p: Player, i: number, dt: number) {
    const fear = p.state === "down" ? 0.55 : p.state === "up" ? p.fear : 0;
    this.beat[i] -= dt * (0.9 + fear * 1.3);
    if (this.beat[i] > 0) return;
    this.beat[i] = 1;
    if (fear < 0.12) return;
    const v = { place: this.own(w, i), wet: 0.05 };
    this.tone({ ...v, gain: 0.55 * fear }, 78, 42, 0.13, "sine", 0.006);
    this.tone({ ...v, gain: 0.4 * fear, at: 0.21 }, 68, 38, 0.14, "sine", 0.006);
    this.onBeat?.(i, fear);
  }
  /** Lets the controllers beat along. */
  onBeat: ((player: number, fear: number) => void) | null = null;
}
