import { levelOf, type GameEvent, type World } from "./engine";
import type { Biome } from "./levels";

// Original score and effects, synthesized on the fly. One theme, the thread's,
// is replayed in the scale, tempo and instruments of each world. Voices join as
// lamps wake or a guardian weakens, and everything muffles when the thread breaks.
interface Score {
  root: number;
  scale: number[];
  bpm: number;
  /** Eighth notes in a bar: 6 makes the moth's waltz. */
  bar: number;
  chords: number[];
  lead: "string" | "bell" | "glass" | "reed";
  drums?: { kick: string; snare: string; hat: string };
  wind: [hz: number, q: number, gain: number];
}
const MAJOR = [0, 2, 4, 7, 9];
const SCORES: Record<Biome, Score> = {
  garden: { root: 146.83, scale: MAJOR, bpm: 76, bar: 8, chords: [0, 3, 1, 2], lead: "string", wind: [420, 0.6, 0.05] },
  moth: {
    root: 130.81, scale: [0, 2, 3, 7, 8], bpm: 132, bar: 6, chords: [0, 3, 4, 2], lead: "reed",
    drums: { kick: "x.....", snare: "..x.x.", hat: "x.xxx." }, wind: [240, 1.2, 0.09],
  },
  glass: { root: 174.61, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 84, bar: 8, chords: [0, 4, 1, 5], lead: "glass", wind: [1300, 0.8, 0.018] },
  clock: {
    root: 146.83, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 126, bar: 8, chords: [0, 5, 3, 4], lead: "bell",
    drums: { kick: "x...x...", snare: "..x...x.", hat: "xxxxxxxx" }, wind: [180, 1, 0.05],
  },
  tower: { root: 164.81, scale: [0, 2, 3, 5, 7, 9, 10], bpm: 92, bar: 8, chords: [0, 3, 6, 4], lead: "string", wind: [700, 1.8, 0.075] },
  eclipse: {
    root: 110, scale: [0, 1, 3, 5, 7, 8, 10], bpm: 138, bar: 8, chords: [0, 5, 1, 4], lead: "reed",
    drums: { kick: "x..x..x.", snare: "..x...x.", hat: "x.xxx.xx" }, wind: [110, 1.4, 0.16],
  },
};
// The theme, in degrees of whichever scale is playing. null rests.
const THEME = [4, null, 5, 7, null, 5, 4, null, 2, null, 4, 5, 4, null, null, null, 4, null, 5, 7, 9, null, 7, null, 5, 4, 2, 4, 0, null, null, null];

type Voice = { at?: number; gain?: number; pan?: number; wet?: number; out?: AudioNode };

export class Sound {
  private audio: BaseAudioContext | null = null;
  private live = false;
  private master!: GainNode;
  private fx!: GainNode;
  private music!: GainNode;
  private muffle!: BiquadFilterNode;
  private hall!: ConvolverNode;
  private string!: AudioBuffer;
  private hiss!: AudioBuffer;
  private strain!: { osc: OscillatorNode; gain: GainNode };
  private dread!: { filter: BiquadFilterNode; gain: GainNode };
  private wind!: { filter: BiquadFilterNode; gain: GainNode };
  private biome: Biome | null = null;
  private beat = 0;
  private next = 0;
  private flowers = 0;
  private combo = 0;
  private starAt = -9;
  private heart = 0;
  private center = 800;
  private volume: number;
  private level = 1.9;

  constructor(volume: number) {
    this.volume = volume;
  }
  /** Called from the button that starts the game: browsers require a gesture. */
  start(context?: BaseAudioContext) {
    if (this.audio) {
      this.live = true;
      return void (this.audio as AudioContext).resume?.().catch(() => {});
    }
    try {
      const audio = (this.audio = context ?? new AudioContext());
      const gain = (value: number, to: AudioNode) => {
        const node = audio.createGain();
        node.gain.value = value;
        node.connect(to);
        return node;
      };
      const filter = (type: BiquadFilterType, hz: number, to: AudioNode) => {
        const node = audio.createBiquadFilter();
        node.type = type;
        node.frequency.value = hz;
        node.connect(to);
        return node;
      };
      const limit = audio.createDynamicsCompressor();
      limit.threshold.value = -14;
      limit.ratio.value = 8;
      limit.connect(audio.destination);
      this.master = gain(this.volume, limit);
      this.hall = audio.createConvolver();
      this.hall.buffer = this.render(2.8, 2, (t) => (Math.random() * 2 - 1) * Math.exp(-2.4 * t) * Math.min(1, t * 90));
      this.hall.connect(gain(0.75, this.master));
      this.fx = gain(1.3, this.master);
      this.muffle = filter("lowpass", 16000, this.master);
      this.music = gain(this.level, this.muffle);
      this.hiss = this.render(3, 1, () => Math.random() * 2 - 1);
      this.string = this.pluckedString();

      const looped = (to: AudioNode) => {
        const source = audio.createBufferSource();
        source.buffer = this.hiss;
        source.loop = true;
        source.connect(to);
        source.start();
      };
      const windGain = gain(0, this.master), windFilter = filter("bandpass", 400, windGain);
      this.wind = { gain: windGain, filter: windFilter };
      looped(windFilter);
      const dreadGain = gain(0, this.master), dreadFilter = filter("bandpass", 200, dreadGain);
      dreadFilter.Q.value = 3;
      this.dread = { gain: dreadGain, filter: dreadFilter };
      looped(dreadFilter);
      // The thread itself: a bowed string that rises as it stretches.
      const strainGain = gain(0, this.master), body = filter("bandpass", 640, strainGain), osc = audio.createOscillator();
      body.Q.value = 1.4;
      osc.type = "sawtooth";
      osc.connect(body);
      osc.start();
      this.strain = { osc, gain: strainGain };
      this.next = audio.currentTime + 0.1;
      this.live = true;
    } catch {
      this.audio = null; // The game stays playable without Web Audio.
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

  private render(seconds: number, channels: number, sample: (t: number) => number) {
    const { sampleRate } = this.audio!, buffer = this.audio!.createBuffer(channels, Math.ceil(seconds * sampleRate), sampleRate);
    for (let ch = 0; ch < channels; ch++) {
      const data = buffer.getChannelData(ch);
      let last = 0;
      // A light low-pass keeps the hall warm.
      for (let i = 0; i < data.length; i++) data[i] = last += (sample(i / sampleRate) - last) * (channels > 1 ? 0.32 : 1);
    }
    return buffer;
  }
  /** Karplus-Strong string at 220 Hz, replayed at any pitch. */
  private pluckedString() {
    const { sampleRate } = this.audio!, period = Math.round(sampleRate / 220);
    const buffer = this.audio!.createBuffer(1, sampleRate * 2.4, sampleRate), data = buffer.getChannelData(0);
    let soft = 0;
    for (let i = 0; i < period; i++) data[i] = soft += ((Math.random() * 2 - 1) - soft) * 0.55;
    for (let i = period; i < data.length; i++) data[i] = (data[i - period] * 0.5 + data[Math.max(0, i - period - 1)] * 0.5) * 0.9965;
    const peak = data.reduce((m, v) => Math.max(m, Math.abs(v)), 0.01);
    for (let i = 0; i < data.length; i++) data[i] *= Math.min(1, (data.length - i) / 4000) / peak;
    return buffer;
  }
  /** Route a voice to its bus, its place in the stereo field and the hall. */
  private send(node: AudioNode, source: AudioScheduledSourceNode, v: Voice) {
    const audio = this.audio!, pan = audio.createStereoPanner(), wet = audio.createGain();
    pan.pan.value = Math.max(-0.8, Math.min(0.8, v.pan ?? 0));
    wet.gain.value = v.wet ?? 0.25;
    node.connect(pan);
    pan.connect(v.out ?? this.fx);
    pan.connect(wet).connect(this.hall);
    source.onended = () => {
      node.disconnect();
      pan.disconnect();
      wet.disconnect();
    };
  }
  private tone(hz: number, length: number, v: Voice & { type?: OscillatorType; to?: number; attack?: number; cut?: number }) {
    if (!this.audio || !this.live) return;
    const audio = this.audio, at = v.at ?? audio.currentTime, osc = audio.createOscillator(), env = audio.createGain();
    osc.type = v.type ?? "sine";
    osc.frequency.setValueAtTime(hz, at);
    if (v.to) osc.frequency.exponentialRampToValueAtTime(v.to, at + length);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(v.gain ?? 0.1, at + (v.attack ?? 0.006));
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    if (v.cut) {
      const low = audio.createBiquadFilter();
      low.frequency.value = v.cut;
      osc.connect(low).connect(env);
    } else osc.connect(env);
    this.send(env, osc, v);
    osc.start(at);
    osc.stop(at + length + 0.03);
  }
  private pluck(hz: number, v: Voice) {
    if (!this.audio || !this.live) return;
    const audio = this.audio, at = v.at ?? audio.currentTime, source = audio.createBufferSource(), env = audio.createGain();
    source.buffer = this.string;
    source.playbackRate.value = hz / 220;
    env.gain.value = (v.gain ?? 0.1) * 1.5;
    source.connect(env);
    this.send(env, source, v);
    source.start(at);
  }
  private bell(hz: number, v: Voice, long = 1.6) {
    const gain = v.gain ?? 0.1;
    for (const [ratio, level, life] of [[1, 1, 1], [2.76, 0.34, 0.55], [5.4, 0.15, 0.26]]) this.tone(hz * ratio, long * life, { ...v, gain: gain * level });
  }
  private noise(length: number, hz: number, v: Voice & { to?: number; q?: number; type?: BiquadFilterType }) {
    if (!this.audio || !this.live) return;
    const audio = this.audio, at = v.at ?? audio.currentTime;
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), env = audio.createGain();
    source.buffer = this.hiss;
    filter.type = v.type ?? "bandpass";
    filter.Q.value = v.q ?? 0.8;
    filter.frequency.setValueAtTime(hz, at);
    if (v.to) filter.frequency.exponentialRampToValueAtTime(v.to, at + length);
    env.gain.setValueAtTime(v.gain ?? 0.1, at);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(env);
    this.send(env, source, v);
    source.start(at, Math.random() * 2);
    source.stop(at + length + 0.03);
  }
  private boom(gain: number, v: Voice = {}) {
    this.tone(130, 0.5, { ...v, gain, to: 34 });
    this.noise(0.28, 500, { ...v, gain: gain * 0.5, to: 90, type: "lowpass" });
  }

  /** Every effect is tuned to the music of the world it plays in. */
  private note(degree: number, octave = 0, calm = false) {
    const { root, scale } = SCORES[this.biome ?? "garden"], s = calm ? MAJOR : scale;
    return root * 2 ** ((s[((degree % s.length) + s.length) % s.length] + 12 * (Math.floor(degree / s.length) + octave)) / 12);
  }
  private run(degrees: number[], gain: number, v: Voice & { gap?: number; calm?: boolean; octave?: number } = {}) {
    const now = this.audio?.currentTime ?? 0;
    degrees.forEach((d, i) => this.bell(this.note(d, v.octave ?? 1, v.calm), { ...v, gain, wet: 0.6, at: now + i * (v.gap ?? 0.07) }));
  }
  react(e: GameEvent) {
    if (!this.audio || !this.live) return;
    const { type } = e, power = e.power ?? 0.5, now = this.audio.currentTime;
    const pan = (e.x - this.center) / 1000, mine = e.who === 1 ? 2 : 0, at = (delay: number) => ({ at: now + delay, pan });
    if (type === "jump") {
      this.pluck(this.note(2 + mine, 1), { gain: 0.07, pan });
      this.tone(260 + mine * 60, 0.15, { gain: 0.05, to: 560 + mine * 90, pan });
    } else if (type === "land") {
      this.tone(150, 0.13, { gain: 0.1 * power + 0.03, to: 60, pan });
      this.noise(0.09, 900, { gain: 0.05 * power, pan });
    } else if (type === "grip") this.pluck(this.note((power ? 4 : 0) + mine, 1), { gain: 0.13, pan, wet: 0.4 });
    else if (type === "release" && power > 0.12) {
      // Let go of a stretched thread: it twangs as high as it was tight.
      for (const [d, delay] of [[0, 0], [2, 0.05], [4, 0.1]]) this.pluck(this.note(d + Math.round(power * 5), 1), { gain: 0.16, wet: 0.5, ...at(delay) });
      this.noise(0.3, 500, { gain: 0.09, to: 2400, pan });
    } else if (type === "star") {
      this.combo = now - this.starAt < 2.6 ? this.combo + 1 : 0;
      this.starAt = now;
      const d = Math.min(12, this.combo);
      this.bell(this.note(d, 2), { gain: 0.085, pan, wet: 0.55 });
      this.bell(this.note(d + 2, 2), { gain: 0.06, wet: 0.6, ...at(0.075) });
    } else if (type === "flower") this.pluck(this.note([0, 2, 4, 1, 3][this.flowers++ % 5], 2), { gain: 0.03, pan, wet: 0.6 });
    else if (type === "lamp") {
      this.run([0, 2, 4, 5, 7], 0.075, { pan, gap: 0.09 });
      this.noise(0.9, 400, { gain: 0.05, to: 3200, pan });
    } else if (type === "link") {
      for (const [d, delay] of [[0, 0], [4, 0.06], [7, 0.12]]) this.pluck(this.note(d, 1), { gain: 0.17, wet: 0.6, ...at(delay) });
    } else if (type === "respawn") this.run([4, 2, 0], 0.05, { gap: 0.1 });
    else if (type === "snap") {
      this.pluck(this.note(0, -1), { gain: 0.3, pan, wet: 0.6 });
      this.tone(1250, 0.34, { type: "sawtooth", gain: 0.09, to: 70, cut: 2600, pan });
      this.noise(0.16, 3200, { gain: 0.2, to: 500, pan });
    } else if (type === "hit") {
      this.boom(0.26, { pan });
      this.tone(330, 0.3, { type: "square", gain: 0.05, to: 80, cut: 1400, pan });
    } else if (type === "shade") {
      this.noise(0.5, 900, { gain: 0.14, to: 4200, pan, wet: 0.6 });
      this.run([5, 7, 9], 0.05, { pan, gap: 0.05 });
    } else if (type === "fall") this.tone(480, 0.7, { type: "triangle", gain: 0.12, to: 70, wet: 0.5 });
    else if (type === "plate") {
      this.tone(210, 0.12, { gain: 0.14, to: 120, pan });
      this.bell(this.note(2, 1), { gain: 0.07, wet: 0.5, ...at(0.05) });
    } else if (type === "open") {
      this.noise(0.55, 260, { gain: 0.16, to: 1100, pan });
      this.run([0, 3, 5], 0.06, { pan });
    } else if (type === "close") this.boom(0.2, { pan });
    else if (type === "crystal") this.run([0, 2, 4, 7, 9, 11], 0.07, { pan, gap: 0.055, octave: 2 });
    else if (type === "warn") {
      for (const delay of [0, 0.17]) this.tone(this.note(1, 1), 0.3, { type: "sawtooth", gain: 0.06, cut: 1500, wet: 0.6, ...at(delay) });
    } else if (type === "dive") this.noise(0.6, 2600, { gain: 0.24, to: 260, pan, q: 1.6 });
    else if (type === "catch") {
      this.boom(0.32, { pan });
      for (const [d, delay] of [[0, 0], [2, 0.04], [4, 0.08], [7, 0.12]]) this.pluck(this.note(d, 0), { gain: 0.24, wet: 0.5, ...at(delay) });
    } else if (type === "bounce") {
      this.pluck(this.note(0, 1), { gain: 0.3, pan, wet: 0.5 });
      this.tone(220, 0.4, { gain: 0.14, to: 1100, pan });
      this.bell(this.note(4, 1), { gain: 0.1, pan });
    } else if (type === "throw") this.noise(0.4, 380, { gain: 0.16, to: 1300, pan, q: 2 });
    else if (type === "break") {
      this.boom(0.24, { pan });
      for (let i = 0; i < 4; i++) this.bell(700 + Math.random() * 1500, { gain: 0.03, ...at(i * 0.045) }, 0.4);
    } else if (type === "slam") this.boom(0.36, { pan, wet: 0.5 });
    else if (type === "escape") this.noise(0.5, 400, { gain: 0.2, to: 2600, pan });
    else if (type === "freeze") {
      for (let i = 0; i < 5; i++) this.bell(this.note(9 - i * 2, 2), { gain: 0.05, wet: 0.8, ...at(i * 0.07) }, 0.8);
      this.tone(900, 0.7, { gain: 0.08, to: 110, pan });
    } else if (type === "ray") {
      this.boom(0.3, { pan });
      this.noise(0.4, 5200, { gain: 0.14, to: 300, pan });
    } else if (type === "nova") {
      this.boom(0.5, { wet: 0.8 });
      this.noise(1.2, 1800, { gain: 0.26, to: 60, wet: 0.7, type: "lowpass" });
    } else if (type === "shield") {
      this.run([0, 4, 7, 9, 11], 0.09, { gap: 0.03, calm: true });
      this.noise(0.8, 500, { gain: 0.12, to: 5200, wet: 0.7 });
    } else if (type === "hurt") {
      this.duck(0.9);
      this.boom(0.55, { pan, wet: 0.7 });
      this.noise(0.9, 3200, { gain: 0.22, to: 120, wet: 0.6 });
      this.run([0, 2, 4, 7, 9, 12], 0.09, { gap: 0.06 });
    } else if (type === "calm") {
      this.duck(1.6);
      this.beat = 0;
      this.run([0, 2, 4, 5, 7, 9, 10, 12, 14], 0.1, { gap: 0.1, calm: true });
    } else if (type === "win") this.run([0, 4, 5, 7, 9, 12], 0.09, { gap: 0.11, calm: true });
  }
  /** Leave room for the great moments. */
  private duck(seconds: number) {
    const gain = this.music.gain, now = this.audio!.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(this.level * 0.2, now, 0.03);
    gain.setTargetAtTime(this.level, now + seconds, 0.5);
  }

  /** Follow the game each frame, and schedule beats slightly ahead of time. */
  tick(w: World, center = this.center) {
    const audio = this.audio;
    if (!audio || !this.live) return;
    const now = audio.currentTime, level = levelOf(w), boss = w.boss, freed = boss?.mode === "calm" || (!!boss && w.won);
    this.center = center;
    const score = SCORES[level.biome];
    if (this.biome !== level.biome) {
      this.biome = level.biome;
      this.beat = 0;
      this.next = now + 0.15;
      this.wind.filter.Q.value = score.wind[1];
      // Percussion already carries the guardians' themes.
      this.level = score.drums ? 1.35 : 2;
      this.music.gain.setTargetAtTime(this.level, now, 0.05);
    }
    const breath = 0.75 + 0.35 * Math.sin(now * 0.31) + 0.15 * Math.sin(now * 0.83);
    this.wind.gain.gain.setTargetAtTime(score.wind[2] * breath, now, 0.3);
    this.wind.filter.frequency.setTargetAtTime(score.wind[0] * (0.8 + 0.4 * breath), now, 0.3);
    const pull = w.linked && !w.won ? Math.max(0, w.tension - 0.1) : 0;
    this.strain.gain.gain.setTargetAtTime(Math.min(0.075, pull * 0.13), now, 0.05);
    this.strain.osc.frequency.setTargetAtTime(this.note(0, 0) * (1 + w.tension * 0.8), now, 0.05);
    this.muffle.frequency.setTargetAtTime(w.linked ? 16000 : 520, now, w.linked ? 0.25 : 0.06);
    const dark = boss?.kind === "eclipse" && boss.mode === "fight" ? boss.charge : 0;
    this.dread.gain.gain.setTargetAtTime(dark * 0.34, now, 0.08);
    this.dread.filter.frequency.setTargetAtTime(120 + dark * dark * 1500, now, 0.08);
    if (!w.linked && w.fading <= 0 && !w.won) {
      // A heartbeat hurries the pair back together.
      if (now > this.heart) {
        this.heart = now + 0.32 + w.rejoin * 0.075;
        this.tone(78, 0.18, { gain: 0.2, to: 46 });
        this.tone(72, 0.18, { gain: 0.13, to: 44, at: now + 0.15 });
      }
    } else this.heart = 0;

    if (this.next < now) this.next = now + 0.04;
    const awake = boss ? 3 + (boss.max - boss.hp) : 1 + (w.lamps.filter(Boolean).length / (w.lamps.length || 1)) * 5;
    const step = 60 / (freed ? 76 : score.bpm) / 2;
    while (this.next < now + 0.2) this.play(this.beat++, (this.next += step) - step, step, freed || w.won, awake, score, boss?.mode === "enter");
  }
  private play(n: number, at: number, step: number, calm: boolean, awake: number, score: Score, entering: boolean) {
    const bar = calm ? 8 : score.bar, k = n % bar, root = score.chords[Math.floor(n / bar) % 4], out = this.music;
    const wide = Math.sin(n * 0.7) * 0.4, note = (d: number, o = 0) => this.note(d, o, calm), swell = step * bar * 1.15;
    if (k === 0) {
      for (const [i, d] of [root, root + 2, root + 4].entries())
        for (const detune of [0.997, 1.003])
          this.tone(note(d, 0) * detune, swell, { at, gain: 0.021, attack: swell * 0.35, type: "sawtooth", cut: score.drums ? 900 : 620, pan: (i - 1) * 0.5, wet: 0.5, out });
      this.tone(note(root, -1), swell * 0.9, { at, gain: 0.1, attack: 0.03, type: "triangle", cut: 420, wet: 0.08, out });
    }
    if (score.drums && !calm) {
      const { kick, snare, hat } = score.drums, on = (p: string) => p[k % p.length] === "x";
      if (on(kick)) this.tone(150, 0.26, { at, gain: 0.3, to: 40, wet: 0.05, out });
      if (!entering) {
        if (on(snare)) this.noise(0.15, 1700, { at, gain: 0.1, wet: 0.3, out });
        if (on(hat)) this.noise(0.045, 8200, { at, gain: k % 2 ? 0.028 : 0.05, wet: 0.05, pan: 0.25, type: "highpass", out });
        // A driving bass, then toms, as the guardian loses ground.
        this.tone(note(root, k % 4 === 3 ? 0 : -1), step * 0.85, { at, gain: 0.075, type: "sawtooth", cut: 380 + awake * 130, wet: 0.04, out });
        if (awake > 4 && n % 2 && k > bar / 2) this.tone(190 - k * 12, 0.2, { at, gain: 0.17, to: 70, wet: 0.2, pan: wide, out });
        if (awake > 5 && k % 2) this.tone(note(root + 4, 2), step * 0.5, { at, gain: 0.02, type: "square", cut: 2600, pan: -wide, out });
      }
      if (entering) return;
    }
    const degree = THEME[n % THEME.length];
    if (degree !== null) this.lead(calm ? "bell" : score.lead, note(degree, 1), { at, gain: 0.075, wet: 0.5, pan: -0.15, out });
    if (awake > 2 && k % 2) this.pluck(note(root + [0, 2, 4, 6][(n >> 1) % 4], 1), { at, gain: 0.035, wet: 0.45, pan: wide, out });
    if (awake > 3.5 && !score.drums && k % 4 === 2) this.pluck(note(root, 0), { at, gain: 0.08, wet: 0.3, out });
    if (awake > 4.8 && !score.drums) this.noise(0.04, 7000, { at, gain: k % 2 ? 0.022 : 0.012, type: "highpass", wet: 0.1, pan: 0.3, out });
    // Signature sounds of each place.
    if (this.biome === "glass" && Math.random() < 0.13) this.tone(1500 + Math.random() * 1300, 0.13, { at, gain: 0.035, to: 3200, wet: 0.9, pan: Math.random() * 1.6 - 0.8 });
    if (this.biome === "garden" && Math.random() < 0.05) for (let i = 0; i < 4; i++) this.tone(4300, 0.035, { at: at + i * 0.055, gain: 0.011, wet: 0.4, pan: 0.6 });
    if (this.biome === "clock") this.noise(0.03, k % 2 ? 2300 : 3100, { at, gain: 0.07, q: 9, wet: 0.35, pan: k % 2 ? 0.5 : -0.5 });
    if (this.biome === "tower" && k === 0 && Math.random() < 0.4) this.bell(note(root, 0), { at, gain: 0.05, wet: 0.9, pan: -0.6 }, 3);
  }
  private lead(kind: Score["lead"], hz: number, v: Voice) {
    if (kind === "string") this.pluck(hz, { ...v, gain: 0.12 });
    else if (kind === "bell") this.bell(hz, v);
    else if (kind === "glass") {
      this.tone(hz, 1.5, { ...v, attack: 0.05 });
      this.tone(hz * 2.003, 1.1, { ...v, gain: 0.03, attack: 0.02 });
    } else for (const detune of [0.995, 1.005]) this.tone(hz * detune, 0.5, { ...v, gain: 0.032, type: "square", cut: 1700, attack: 0.025 });
  }
}
