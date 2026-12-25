import type { GameEvent, World } from "./engine";

// Original score and effects, synthesized on the fly: a slow pentatonic garden
// that gains voices each time a lamp wakes up.
const SCALE = [0, 2, 4, 7, 9];
const note = (degree: number, base = 220) =>
  base * 2 ** ((SCALE[((degree % 5) + 5) % 5] + 12 * Math.floor(degree / 5)) / 12);
const CHORDS = [[0, 2, 3], [-2, 0, 2], [-1, 1, 3], [-3, 0, 1]];
const TUNE = [5, 7, 8, 7, 5, 3, 4, -9, 5, 7, 9, 8, 7, -9, 5, -9, 4, 5, 7, 5, 3, 2, 3, -9, 2, 3, 5, 4, 3, -9, -9, -9];
const BEAT = 0.42;

export class Sound {
  private audio: AudioContext | null = null;
  private master!: GainNode;
  private echo!: DelayNode;
  private music!: GainNode;
  private beat = 0;
  private next = 0;
  private flowers = 0;
  private stars = 0;
  private volume: number;

  constructor(volume: number) {
    this.volume = volume;
  }
  /** Called from the button that starts the game: browsers require a gesture. */
  start() {
    if (this.audio) return void this.audio.resume().catch(() => {});
    try {
      const audio = (this.audio = new AudioContext());
      this.master = audio.createGain();
      this.master.gain.value = this.volume;
      const limit = audio.createDynamicsCompressor();
      this.master.connect(limit).connect(audio.destination);
      this.echo = audio.createDelay(1);
      this.echo.delayTime.value = BEAT * 0.75;
      const loop = audio.createGain();
      loop.gain.value = 0.36;
      this.echo.connect(loop).connect(this.echo);
      this.echo.connect(this.master);
      this.music = audio.createGain();
      this.music.gain.value = 0.55;
      this.music.connect(this.master);
      this.next = audio.currentTime + 0.1;
    } catch {
      this.audio = null; // The game stays playable without Web Audio.
    }
  }
  pause() {
    void this.audio?.suspend().catch(() => {});
  }
  close() {
    void this.audio?.close().catch(() => {});
    this.audio = null;
  }
  private tone(hz: number, length: number, gain: number, options: {
    at?: number; type?: OscillatorType; to?: number; attack?: number; echo?: number; out?: AudioNode;
  } = {}) {
    const audio = this.audio;
    if (!audio || audio.state !== "running") return;
    const at = options.at ?? audio.currentTime;
    const osc = audio.createOscillator(), envelope = audio.createGain();
    osc.type = options.type ?? "sine";
    osc.frequency.setValueAtTime(hz, at);
    if (options.to) osc.frequency.exponentialRampToValueAtTime(options.to, at + length);
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.linearRampToValueAtTime(gain, at + (options.attack ?? 0.008));
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(envelope).connect(options.out ?? this.master);
    if (options.echo) {
      const send = audio.createGain();
      send.gain.value = options.echo;
      envelope.connect(send).connect(this.echo);
      osc.onended = () => { envelope.disconnect(); send.disconnect(); };
    } else osc.onended = () => envelope.disconnect();
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
  react(e: GameEvent) {
    const power = e.power ?? 0.5, voice = e.who === 1 ? 1.5 : 1;
    if (e.type === "jump") this.tone(250 * voice, 0.16, 0.13, { type: "triangle", to: 520 * voice });
    else if (e.type === "land") this.tone(120, 0.12, 0.12 * power + 0.03, { to: 62 });
    else if (e.type === "grip") this.tone(note(power ? 7 : 3) * voice, 0.22, 0.09, { type: "triangle", echo: 0.25 });
    else if (e.type === "release" && power > 0.12) this.tone(200, 0.3, 0.16, { type: "triangle", to: 300 + power * 700, echo: 0.4 });
    else if (e.type === "star") {
      const degree = 10 + (this.stars++ % 6);
      this.tone(note(degree), 0.5, 0.12, { echo: 0.5 });
      this.tone(note(degree + 2), 0.6, 0.08, { at: (this.audio?.currentTime ?? 0) + 0.08, echo: 0.5 });
    } else if (e.type === "flower") this.tone(note(10 + ((this.flowers++ * 3) % 7)), 0.2, 0.025, { echo: 0.4 });
    else if (e.type === "lamp") this.chord([5, 7, 9, 12], 0.09);
    else if (e.type === "win") this.chord([0, 5, 7, 9, 12, 15], 0.12);
    else if (e.type === "link") this.chord([5, 9], 0.1);
    else if (e.type === "respawn") this.chord([5, 3], 0.05);
    else if (e.type === "snap") {
      this.tone(980, 0.34, 0.16, { type: "sawtooth", to: 90 });
      this.tone(1500, 0.1, 0.1, { type: "square", to: 300 });
    } else if (e.type === "hit") this.tone(170, 0.25, 0.2, { type: "sawtooth", to: 60 });
    else if (e.type === "shade") {
      this.tone(420, 0.5, 0.12, { type: "triangle", to: 1300, echo: 0.6 });
      this.chord([8, 10, 12], 0.06);
    } else if (e.type === "fall") this.tone(420, 0.6, 0.13, { type: "triangle", to: 90 });
  }
  private chord(degrees: number[], gain: number) {
    if (!this.audio) return;
    degrees.forEach((d, i) => this.tone(note(d), 1.3, gain, { at: this.audio!.currentTime + i * 0.085, type: "triangle", echo: 0.45 }));
  }
  /** Schedule the next beats slightly ahead of the audio clock. */
  tick(w: World) {
    const audio = this.audio;
    if (!audio || audio.state !== "running") return;
    if (this.next < audio.currentTime) this.next = audio.currentTime + 0.05;
    const awake = w.lamps.filter(Boolean).length + (w.won ? 3 : 0);
    while (this.next < audio.currentTime + 0.18) {
      const n = this.beat++, at = this.next, out = this.music;
      const chord = CHORDS[Math.floor(n / 8) % CHORDS.length];
      if (n % 8 === 0) {
        for (const d of chord) this.tone(note(d), BEAT * 9, 0.075, { at, attack: 1.1, out });
        this.tone(note(chord[0] - 5), BEAT * 7, 0.13, { at, attack: 0.06, type: "triangle", out });
      }
      const melody = TUNE[n % TUNE.length];
      if (melody > -9 && (awake > 0 || n % 4 === 0))
        this.tone(note(melody), 0.9, 0.085, { at, type: "triangle", echo: 0.4, out });
      if (awake > 1 && n % 2) this.tone(note(chord[(n >> 1) % 3] + 5), 0.34, 0.04, { at, echo: 0.3, out });
      if (awake > 3 && n % 4 === 2) this.tone(note(chord[1]), 0.2, 0.07, { at, type: "triangle", out });
      if (awake > 5) this.tone(5200, 0.04, n % 2 ? 0.012 : 0.006, { at, type: "square", out });
      this.next += BEAT;
    }
  }
}
