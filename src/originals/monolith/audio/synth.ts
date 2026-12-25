// The workshop: every sound of the Monolith is made here from oscillators and noise.
// Nothing is recorded, and nothing here knows the game.
const { exp, max, min, random, sin, PI, floor } = Math;
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export interface Place {
  gain: number;
  pan: number;
  /** 1 clear .. 0 behind walls or under water. */
  clear: number;
  /** Metres. */
  far: number;
}
export interface Voice {
  at?: number;
  gain?: number;
  place?: Place;
  /** How much of the great hall answers. */
  wet?: number;
}
type Partial_ = [ratio: number, level: number, decay: number];
export class Synth {
  readonly audio: BaseAudioContext;
  readonly out: GainNode;
  readonly music: GainNode;
  /** Everything that can be drowned goes through here. */
  readonly muffle: BiquadFilterNode;
  readonly hall: GainNode;
  private hiss: AudioBuffer;
  private strings = new Map<string, AudioBuffer>();
  constructor(audio: BaseAudioContext, sound: number, music: number) {
    this.audio = audio;
    const limit = audio.createDynamicsCompressor();
    limit.threshold.value = -11;
    limit.knee.value = 8;
    limit.ratio.value = 8;
    limit.attack.value = 0.003;
    limit.release.value = 0.2;
    limit.connect(audio.destination);
    const master = this.node(0.9, limit);
    this.music = this.node(music, master);
    this.muffle = this.filter("lowpass", 19000, master);
    this.out = this.node(sound, this.muffle);
    // A hall two kilometres across: a late, wide, dark answer.
    const room = audio.createConvolver(), smooth = [0, 0];
    room.normalize = true;
    room.buffer = this.buffer(3.6, 2, (t, c) => {
      const k = min(1, 0.1 + 0.75 * exp(-t * 2.2));
      smooth[c] += (random() * 2 - 1 - smooth[c]) * k;
      return smooth[c] * exp(-1.7 * t) * min(1, t * 26) + (t > 0.05 && t < 0.42 && random() < 0.0009 ? random() - 0.5 : 0) * 1.4;
    });
    room.connect(this.node(0.9, this.out));
    this.hall = this.node(1, room);
    room.connect(this.node(0, this.music));
    this.hiss = this.buffer(4, 1, () => random() * 2 - 1);
  }
  get now() {
    return this.audio.currentTime;
  }
  node(value: number, to: AudioNode) {
    const g = this.audio.createGain();
    g.gain.value = value;
    g.connect(to);
    return g;
  }
  filter(type: BiquadFilterType, f: number, to: AudioNode, q = 0.7) {
    const n = this.audio.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    n.connect(to);
    return n;
  }
  buffer(seconds: number, channels: number, sample: (t: number, c: number) => number) {
    const rate = this.audio.sampleRate, n = floor(seconds * rate), b = this.audio.createBuffer(channels, n, rate);
    for (let c = 0; c < channels; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = sample(i / rate, c);
    }
    return b;
  }
  osc(type: OscillatorType, f: number, to: AudioNode, detune = 0) {
    const o = this.audio.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = detune;
    o.connect(to);
    return o;
  }
  noise(to: AudioNode, rate = 1, loopAt = random() * 3) {
    const s = this.audio.createBufferSource();
    s.buffer = this.hiss;
    s.loop = true;
    s.playbackRate.value = rate;
    s.connect(to);
    return { source: s, from: loopAt };
  }
  /** A slow wave on any knob. */
  sway(f: number, depth: number, to: AudioParam) {
    const o = this.audio.createOscillator(), g = this.audio.createGain();
    o.frequency.value = f;
    g.gain.value = depth;
    o.connect(g);
    g.connect(to);
    o.start();
  }
  /** The way out of one voice: distance, side, walls, and the hall. */
  send(v: Voice): AudioNode {
    const a = this.audio, g = a.createGain(), { place } = v;
    g.gain.value = (v.gain ?? 1) * (place?.gain ?? 1);
    let end: AudioNode = g;
    if (place && (place.clear < 1 || place.far > 25)) {
      const f = a.createBiquadFilter();
      f.type = "lowpass";
      // Walls and distance both take the edge away.
      f.frequency.value = max(260, (400 + place.clear * place.clear * 15000) / (1 + max(0, place.far - 20) * 0.02));
      end.connect(f);
      end = f;
    }
    if (place && place.pan) {
      const p = a.createStereoPanner();
      p.pan.value = max(-1, min(1, place.pan));
      end.connect(p);
      end = p;
    }
    end.connect(this.out);
    const wet = (v.wet ?? 0.16) + (place ? min(0.7, place.far * 0.008) : 0);
    if (wet > 0.01) {
      const w = this.node(wet, this.hall);
      end.connect(w);
    }
    return g;
  }
  env(at: number, attack: number, hold: number, peak: number, to: AudioNode) {
    const g = this.audio.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0002, at + attack + hold);
    g.connect(to);
    return g;
  }
  tone(v: Voice, from: number, to: number, hold: number, type: OscillatorType = "sine", attack = 0.004, cut = 0) {
    const t = this.now + (v.at ?? 0), out = this.env(t, attack, hold, 1, this.send(v)), o = this.osc(type, from, cut ? this.filter("lowpass", cut, out) : out);
    o.frequency.setValueAtTime(from, t);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(max(8, to), t + attack + hold * 0.8);
    o.start(t);
    o.stop(t + attack + hold + 0.02);
  }
  burst(v: Voice, type: BiquadFilterType, from: number, to: number, hold: number, q = 0.8, attack = 0.002, rate = 1) {
    const t = this.now + (v.at ?? 0), f = this.filter(type, from, this.env(t, attack, hold, 1, this.send(v)), q), { source, from: at } = this.noise(f, rate);
    f.frequency.setValueAtTime(from, t);
    if (to !== from) f.frequency.exponentialRampToValueAtTime(to, t + attack + hold);
    source.start(t, at);
    source.stop(t + attack + hold + 0.02);
  }
  /** Struck metal, glass or stone. */
  strike(v: Voice, base: number, parts: Partial_[]) {
    const t = this.now + (v.at ?? 0), out = this.send(v);
    for (const [r, l, d] of parts) {
      const o = this.osc("sine", base * r, this.env(t, 0.002, d, l, out));
      o.start(t);
      o.stop(t + d + 0.03);
    }
  }
  thud(v: Voice, f = 70, hold = 0.35) {
    this.tone(v, f * 1.9, f * 0.6, hold, "sine", 0.002);
    this.burst({ ...v, gain: (v.gain ?? 1) * 0.5 }, "lowpass", f * 7, f * 2, hold * 0.35);
  }
  /** Stick and slip: a slow saw heard through wood or steel. */
  creak(v: Voice, base: number, hold: number, rough = 1, body = 9) {
    const t = this.now + (v.at ?? 0), out = this.env(t, hold * 0.25, hold * 0.8, 1, this.send(v)), f = this.filter("bandpass", base * body, out, 5), o = this.osc("sawtooth", base, f);
    o.frequency.setValueAtTime(base, t);
    for (let i = 1; i <= 7; i++) o.frequency.linearRampToValueAtTime(base * (0.8 + random() * 0.7 * rough), t + (hold * i) / 7);
    f.frequency.setValueAtTime(base * body, t);
    f.frequency.linearRampToValueAtTime(base * body * (0.7 + random()), t + hold);
    o.start(t);
    o.stop(t + hold * 1.1);
  }
  bubbles(v: Voice, n: number, span: number) {
    for (let i = 0; i < n; i++) {
      const f = 260 + random() * 700;
      this.tone({ ...v, at: (v.at ?? 0) + random() * span, gain: (v.gain ?? 1) * (0.3 + random() * 0.5) }, f, f * 1.9, 0.05 + random() * 0.06);
    }
  }
  /** Small dry grains: gravel, leaves, splinters. */
  grains(v: Voice, n: number, span: number, low: number, high: number, long = 0.03, q = 2.5) {
    for (let i = 0; i < n; i++) this.burst({ ...v, gain: (v.gain ?? 1) * (0.35 + random() * 0.65), at: (v.at ?? 0) + random() * span }, "bandpass", low + random() * (high - low), low, long * (0.6 + random()), q);
  }
  /** A throat: a buzzing source through three resonances. Syllables are [at, from, to, hold, level]. */
  throat(v: Voice, syllables: [number, number, number, number, number][], mouth: [number, number, number], { rough = 0, air = 0.12, shake = 5, bend = 1, type = "sawtooth" as OscillatorType } = {}) {
    const a = this.audio, t = this.now + (v.at ?? 0), out = this.send(v), sum = a.createGain();
    mouth.forEach((f, i) => sum.connect(this.filter("bandpass", f, this.node([1.7, 1.1, 0.5][i], out), [4, 7, 8][i])));
    for (const [at, from, to, hold, level] of syllables) {
      const start = t + at, env = this.env(start, min(0.09, hold * 0.3), hold, level, sum), o = this.osc(type, from, env), wave = a.createOscillator(), depth = a.createGain();
      o.frequency.setValueAtTime(from, start);
      o.frequency.linearRampToValueAtTime(from * bend, start + hold * 0.35);
      o.frequency.exponentialRampToValueAtTime(max(8, to), start + hold);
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
  /** A plucked string, computed once per note: warm, a little worn. Brightness goes by
   *  tenths, so that there are only so many of them to keep. */
  pluck(midi: number, wanted = 0.5): AudioBuffer {
    const bright = Math.round(wanted * 10) / 10;
    const key = `${midi}:${bright}`;
    let b = this.strings.get(key);
    if (!b) {
      const rate = this.audio.sampleRate, f = hz(midi), n = max(2, floor(rate / f)), line = new Float32Array(n), long = min(3.6, 1.2 + 260 / f);
      let soft = 0, i = 0, last = 0;
      for (let k = 0; k < n; k++) line[k] = soft += (random() * 2 - 1 - soft) * bright;
      const keep = 0.9965 - f * 0.0000028;
      this.strings.set(key, (b = this.buffer(long, 1, (t) => {
        const v = line[i], next = line[(i + 1) % n];
        line[i] = (v * 0.52 + next * 0.48) * keep;
        i = (i + 1) % n;
        last += (v - last) * 0.7;
        return last * min(1, (long - t) * 6) * 1.4;
      })));
    }
    return b;
  }
  play(buffer: AudioBuffer, at: number, gain: number, to: AudioNode, rate = 1) {
    const s = this.audio.createBufferSource();
    s.buffer = buffer;
    s.playbackRate.value = rate;
    s.connect(this.node(gain, to));
    s.start(at);
    return s;
  }
}
export const wave = (t: number, f: number) => sin(t * f * PI * 2);
