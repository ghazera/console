// The loudspeaker: Marcel's voice, the noises, the music. All of it was made beforehand and
// travels in two packs; here it is only played, and a little drunk when he is.
import sonsUrl from "./sons.bin?url";
import sons from "./sons.json";
import voixUrl from "./voix.bin?url";
import table from "./voix.json";
import type { Mode } from "./textes";

type Table = Record<string, number[]>;
const VOIX = table as Table, SONS = sons as Table;
export type Son = keyof typeof sons;
/** Bytes a second of the voice. */
const DEBIT = 6000;
export class Sono {
  mode: Mode = "verre";
  /** 0..1: how far gone he is. It is heard. */
  niveau = 0;
  private a: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private speech!: GainNode;
  private hear!: AnalyserNode;
  private echo!: GainNode;
  private wave = new Uint8Array(256);
  private packs: { voix: ArrayBuffer | null; sons: ArrayBuffer | null } = { voix: null, sons: null };
  private buffers = new Map<string, AudioBuffer>();
  private track: { name: string; gain: GainNode; source: AudioBufferSourceNode } | null = null;
  private wanted: string | null = null;
  private now: { source: AudioBufferSourceNode | null; done: () => void; until: number; from: number; id: string } | null = null;
  private wobble: OscillatorNode | null = null;
  /** Must be called from a key or a click: browsers insist. */
  start() {
    if (this.a) return void this.a.resume();
    try {
      const a = (this.a = new AudioContext({ latencyHint: "balanced", sampleRate: 32000 })), node = (v: number, to: AudioNode) => {
        const g = a.createGain();
        g.gain.value = v;
        g.connect(to);
        return g;
      };
      const press = a.createDynamicsCompressor();
      press.threshold.value = -12;
      press.ratio.value = 5;
      press.connect(a.destination);
      this.master = node(0.95, press);
      this.music = node(0.42, this.master);
      this.hear = a.createAnalyser();
      this.hear.fftSize = 256;
      this.speech = node(1.05, this.master);
      this.speech.connect(this.hear);
      // The hall: small for the cabaret, wide over the water.
      const late = a.createDelay(1), soft = a.createBiquadFilter();
      late.delayTime.value = 0.24;
      soft.frequency.value = 1700;
      this.echo = node(0.08, late);
      this.speech.connect(this.echo);
      late.connect(soft);
      const again = node(0.38, late);
      soft.connect(again);
      soft.connect(node(0.8, this.master));
      void a.resume();
      if (this.wanted) this.musique(this.wanted);
    } catch {
      this.a = null;
    }
  }
  /** Heard for real: false as long as the browser waits for a key. */
  get entend() {
    return this.a?.state === "running";
  }
  get pret() {
    return !!this.packs.voix;
  }
  async charge(progress: (x: number) => void) {
    const got = [0, 0], load = async (url: string, i: number) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(url);
      const all = Number(r.headers.get("content-length")) || 5e6;
      if (!r.body) return r.arrayBuffer();
      const parts: Uint8Array[] = [], reader = r.body.getReader();
      for (let n = 0; ; ) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got[i] = Math.min(1, (n += value.length) / all);
        progress((got[0] + got[1]) / 2);
      }
      const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      parts.reduce((at, p) => (out.set(p, at), at + p.length), 0);
      return out.buffer;
    };
    await Promise.all([load(voixUrl, 0).then((b) => (this.packs.voix = b)), load(sonsUrl, 1).then((b) => (this.packs.sons = b))]);
    if (this.wanted) this.musique(this.wanted);
  }
  private async buffer(kind: "voix" | "sons", name: string): Promise<AudioBuffer | null> {
    const key = `${kind}:${name}`, had = this.buffers.get(key), at = (kind === "voix" ? VOIX : SONS)[name], pack = this.packs[kind], { a } = this;
    if (had) return had;
    if (!a || !at || !pack) return null;
    // The old way, with callbacks: projectors have old browsers.
    const b = await new Promise<AudioBuffer | null>((yes) => a.decodeAudioData(pack.slice(at[0], at[0] + at[1]), yes, () => yes(null)));
    // Noises are kept; what is long is read again: a projector has little memory.
    if (b && b.duration < 6 && kind === "sons") this.buffers.set(key, b);
    return b;
  }
  /** Seconds a line lasts, whether or not it can be heard. */
  duree = (id: string) => (VOIX[id] ? VOIX[id][1] / DEBIT : 1.5) / this.vitesse;
  private get vitesse() {
    return this.mode === "nuage" ? 0.95 - 0.06 * this.niveau : this.mode === "verre" ? 1.02 - 0.08 * this.niveau : 1.02;
  }
  /** Says a line; resolves when it is over, or cut. */
  dire(id: string): Promise<void> {
    this.tais();
    return new Promise((done) => {
      const from = performance.now(), me = (this.now = { source: null as AudioBufferSourceNode | null, done, from, until: from + this.duree(id) * 1000 + 120, id });
      void this.buffer("voix", id).then((b) => {
        const { a } = this;
        if (this.now !== me || !b || !a || a.state !== "running") return;
        const source = a.createBufferSource();
        source.buffer = b;
        source.playbackRate.value = this.vitesse;
        if (this.niveau > 0.25 && this.mode !== "eau") {
          // The voice sways, like the rest.
          const o = a.createOscillator(), depth = a.createGain();
          o.frequency.value = this.mode === "nuage" ? 0.33 : 0.8;
          depth.gain.value = 0.034 * this.niveau;
          o.connect(depth);
          depth.connect(source.playbackRate);
          o.start();
          this.wobble?.stop();
          this.wobble = o;
        }
        this.echo.gain.setTargetAtTime(this.mode === "nuage" ? 0.34 + this.niveau * 0.24 : 0.07, a.currentTime, 0.1);
        source.connect(this.speech);
        source.start();
        me.source = source;
        me.from = performance.now();
        me.until = me.from + (b.duration / this.vitesse) * 1000 + 90;
        this.music.gain.setTargetAtTime(0.17, a.currentTime, 0.08);
      });
    });
  }
  tais() {
    const n = this.now;
    this.now = null;
    try {
      n?.source?.stop();
    } catch {
      // Not started yet.
    }
    if (this.a) this.music.gain.setTargetAtTime(0.42, this.a.currentTime, 0.4);
    n?.done();
  }
  /** Once a picture: ends lines on time, and tells how loud the voice is, 0..1. */
  tic(): number {
    const n = this.now;
    if (!n) return 0;
    const t = performance.now();
    if (t > n.until) return this.tais(), 0;
    if (!n.source || !this.a) return 0.35 + 0.35 * Math.sin(t / 47) * Math.sin(t / 131);
    this.hear.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (const x of this.wave) sum += (x - 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.wave.length) / 26);
  }
  /** The line being said, and how far along it is. */
  get parole() {
    const n = this.now;
    return n ? { id: n.id, u: (performance.now() - n.from) / Math.max(1, n.until - n.from) } : null;
  }
  jouer(name: Son, { vol = 1, rate = 1, pan = 0, apres = 0 } = {}) {
    void this.buffer("sons", name).then((b) => {
      const { a } = this;
      if (!b || !a || a.state !== "running") return;
      const source = a.createBufferSource(), gain = a.createGain(), side = a.createStereoPanner();
      source.buffer = b;
      source.playbackRate.value = rate;
      gain.gain.value = vol;
      side.pan.value = pan;
      source.connect(gain);
      gain.connect(side);
      side.connect(this.master);
      source.start(a.currentTime + apres);
    });
  }
  musique(name: string | null) {
    this.wanted = name;
    if (this.track?.name === name) return;
    const { a } = this, old = this.track;
    if (old && a) {
      old.gain.gain.setTargetAtTime(0, a.currentTime, 0.35);
      old.source.stop(a.currentTime + 2);
    }
    this.track = null;
    if (!name || !a) return;
    void this.buffer("sons", name).then((b) => {
      if (!b || this.wanted !== name || this.track) return;
      const source = a.createBufferSource(), gain = a.createGain(), [, , from, to] = SONS[name];
      source.buffer = b;
      // The loop is cut inside the piece, never at its ends: no gap.
      if (to) Object.assign(source, { loop: true, loopStart: from, loopEnd: to });
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(1, a.currentTime, 0.25);
      source.connect(gain);
      gain.connect(this.music);
      source.start();
      this.track = { name, gain, source };
    });
  }
}
