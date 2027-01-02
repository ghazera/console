// The loudspeaker: Marcel's voice, the noises, the music. All of it was made beforehand and
// travels in two packs, cut in small pieces; here it is only played, and a little drunk when he is.
import sonsUrl from "./sons.bin?url";
import sons from "./sons.json";
import mondeUrl from "./monde.bin?url";
import monde from "./monde.json";
import voixUrl from "./voix.bin?url";
import table from "./voix.json";
import suiteUrl from "./suite.bin?url";
import suite from "./suite.json";
import { MORCEAU } from "./couteau";
import { Morceaux } from "./morceaux";
import type { Effet, Mode } from "./textes";

type Table = Record<string, number[]>;
/** Each in two packs: what was there first, and what came with the last games. */
const VOIX2 = suite as Table, SONS2 = monde as Table, VOIX = { ...(table as Table), ...VOIX2 }, SONS = { ...(sons as Table), ...SONS2 };
const ouVoix = (id: string) => (id in VOIX2 ? suiteUrl : voixUrl), ouSon = (id: string) => (id in SONS2 ? mondeUrl : sonsUrl);
const fin = (t: Table) => Object.keys(t).reduce((n, k) => Math.max(n, t[k][0] + t[k][1]), 0);
export type Musique = "tl_titre" | "tl_jour" | "tl_nuit" | "tl_fuite" | "ouest" | "braquage" | "calcul" | "cavale" | "abri3" | "calme_soir" | "ptitre" | "pension" | "pchambres" | "pbains" | "pferme" | "pcombles" | "apero" | "suspense" | "nuage" | "velours" | "lagune" | "danse" | "bombe" | "buffet" | "fete" | "marche" | "duel" | "salle" | "village" | "rayon" | "pente" | "plage" | "glace" | "noce" | "lune" | "route" | "pompe" | "ferme" | "yeye" | "soussol" | "torche" | "couloir" | "esprit" | "monstre" | "boutique" | "braise" | "cuisine" | "bataille" | "large" | "maison" | "visite" | "matin" | "sortie" | "suspects" | "guet" | "sourd" | "minute" | "abri" | "desert" | "bobine" | "garde" | "foire" | "berceaux" | "projo" | "aube" | "plan" | "voisins" | "ravalement" | "cachette" | "chezvous" | "recre" | "epreuve" | "hisse" | "baldingue" | "comptine" | "crepuscule" | "sousbock" | "sirops" | "valse" | "veillee" | "traque" | "agence" | "rituel";
/** A noise. Never a whole piece of music: played as one, nothing could stop it. */
export type Son = Exclude<keyof typeof sons | keyof typeof monde, Musique>;
/** A piece being played; `sort`: what will stop it, once it fades. */
interface Piste {
  name: Musique;
  gain: GainNode;
  source: AudioBufferSourceNode;
  sort: number;
}
/** Bytes a second of the voice. */
const DEBIT = 6000;
/** The same thing, from the end. */
function envers(a: AudioContext, b: AudioBuffer) {
  const out = a.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) out.copyToChannel(b.getChannelData(c).slice().reverse(), c);
  return out;
}
/** The same thing, in five pieces, in the wrong order. */
function hache(a: AudioContext, b: AudioBuffer) {
  const n = 5, m = Math.floor(b.length / n), out = a.createBuffer(b.numberOfChannels, m * n, b.sampleRate), ordre = [2, 0, 3, 1, 4];
  for (let c = 0; c < b.numberOfChannels; c++) ordre.forEach((k, i) => out.copyToChannel(b.getChannelData(c).slice(k * m, (k + 1) * m), c, i * m));
  return out;
}
const lisVolumes = (): [number, number, number] => { try { const l = JSON.parse(localStorage.getItem("soiree.volumes") ?? "null"); if (Array.isArray(l) && l.length === 3 && l.every((x) => typeof x === "number" && x >= 0 && x <= 1)) return l as [number, number, number]; } catch { /* Private page. */ } return [1, 1, 1]; };
export class Sono {
  mode: Mode = "verre";
  /** 0..1: how far gone he is. It is heard. */
  niveau = 0;
  private a: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private speech!: GainNode;
  private effects!: GainNode;
  /** Three knobs, each for itself: music, noises, voice. */
  volumes: [number, number, number] = lisVolumes();
  private knobs: GainNode[] = [];
  volume(i: 0 | 1 | 2, v: number) { this.volumes[i] = v; if (this.a && this.knobs[i]) this.knobs[i].gain.setTargetAtTime(v, this.a.currentTime, 0.08); try { localStorage.setItem("soiree.volumes", JSON.stringify(this.volumes)); } catch { /* Private page. */ } }
  private hear!: AnalyserNode;
  private echo!: GainNode;
  private wave = new Uint8Array(256);
  /** Two knobs, while somebody is turning them: how high, how muffled. 0, 0: his own voice. */
  boutons = [0, 0];
  private regle: { source: AudioBufferSourceNode; filtre: BiquadFilterNode } | null = null;
  private packs: Morceaux;
  private buffers = new Map<string, AudioBuffer>();
  private track: Piste | null = null;
  /** Those that are fading. */
  private partent: Piste[] = [];
  private wanted: Musique | null = null;
  private eteint = false;
  /** `at`, `dure`: on the clock of the sound, which a tired projector lets run late. */
  private now: { source: AudioBufferSourceNode | null; gain: GainNode | null; done: () => void; until: number; from: number; at: number; dure: number; id: string; effet?: Effet; attend: boolean } | null = null;
  constructor(packs = new Morceaux({ [voixUrl]: fin(table as Table), [sonsUrl]: fin(sons as Table), [suiteUrl]: fin(VOIX2), [mondeUrl]: fin(SONS2) })) {
    this.packs = packs;
  }
  /** Must be called from a key or a click: browsers insist. */
  start() {
    if (this.eteint) return;
    if (this.a) return void this.a.resume();
    try {
      const a = (this.a = new AudioContext({ latencyHint: "playback", sampleRate: 32000 })), node = (v: number, to: AudioNode) => {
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
      this.knobs = this.volumes.map((v) => node(v, this.master)), (this.effects = this.knobs[1]);
      this.music = node(0.42, this.knobs[0]);
      this.hear = a.createAnalyser();
      this.hear.fftSize = 256;
      this.speech = node(1.05, this.knobs[2]);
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
  /** What is on its way: how much is here, whether somebody is waiting for the rest, and what is wrong. */
  get arrive() {
    const { recu, total, rates, perime } = this.packs;
    return { part: recu / total, attend: !!this.now?.attend && performance.now() - this.now.from > 700, rates, perime };
  }
  /** Fetches everything, little by little, beginning with what is heard first. */
  charge() {
    const de = (ou: (k: string) => string, t: Table, noms: string[]) => noms.map((k) => [ou(k), Math.floor(t[k][0] / MORCEAU)] as [string, number]), debut = Object.keys(VOIX).filter((k) => /^(ouverture|attente|tete|sommeil|enjeu|gorgee|bouffee)/.test(k));
    this.packs.range([...de(ouSon, SONS, Object.keys(SONS).filter((k) => SONS[k].length < 3)), ...de(ouSon, SONS, ["apero"]), ...de(ouVoix, VOIX, debut)]);
  }
  private async buffer(kind: "voix" | "sons", name: string): Promise<AudioBuffer | null> {
    const key = `${kind}:${name}`, had = this.buffers.get(key), at = (kind === "voix" ? VOIX : SONS)[name], { a } = this;
    if (had) return had;
    if (!a || !at) return null;
    const pack = await this.packs.prend(kind === "voix" ? ouVoix(name) : ouSon(name), at[0], at[1]);
    // The old way, with callbacks: projectors have old browsers.
    const b = await new Promise<AudioBuffer | null>((yes) => a.decodeAudioData(pack, yes, () => yes(null)));
    // Noises are kept; what is long is read again: a projector has little memory.
    if (b && b.duration < 6 && kind === "sons") this.buffers.set(key, b);
    return b;
  }
  /** Seconds of a noise. */
  longueur = (name: Son) => SONS[name][1] / 8000;
  /** Seconds a line lasts, whether or not it can be heard. */
  /** What a line says, for those nobody has recorded: they stay up as long as it takes to read them. */
  texte = (_id: string) => "";
  dite = (id: string) => !!VOIX[id];
  duree = (id: string) => (VOIX[id] ? VOIX[id][1] / DEBIT : Math.max(1.5, 0.8 + this.texte(id).length * 0.055)) / this.vitesse;
  private get vitesse() {
    // Exactly 1 at first: a voice that is not stretched is a clean one.
    const n = Math.max(0, this.niveau - 0.25);
    return this.mode === "nuage" ? 0.97 - 0.05 * n : this.mode === "verre" ? 1 - 0.06 * n : 1;
  }
  /** Says a line; resolves when it is over, or cut. */
  dire(id: string, effet?: Effet, avec?: string): Promise<void> {
    this.tais();
    return new Promise((done) => {
      const from = performance.now(), slow = effet === "lent" ? 0.6 : effet === "helium" ? 1.6 : 1, long = effet === "regle" ? 60000 : ((this.duree(id) || 4) * 1000) / slow + 120, la = !VOIX[id] || this.packs.la(ouVoix(id), VOIX[id][0], VOIX[id][1]);
      // Not here yet: he holds his breath a moment. If it takes too long, he will be read.
      const me: NonNullable<Sono["now"]> = (this.now = { source: null, gain: null, done, from, at: 0, dure: 0, until: from + long, id, effet, attend: !la && this.entend });
      void this.buffer("voix", id).then((b) => {
        const { a } = this;
        if (this.now !== me) return;
        if (me.attend) (me.attend = false), (me.from = performance.now()), (me.until = me.from + long);
        // Too late to begin: half of it has been read already.
        if (!b || !a || a.state !== "running" || performance.now() - me.from > 1500) return;
        const source = a.createBufferSource(), gain = a.createGain(), speed = this.vitesse * slow;
        source.buffer = effet === "envers" ? envers(a, b) : effet === "hache" ? hache(a, b) : b;
        source.playbackRate.value = speed;
        if (this.niveau > 0.4 && this.mode !== "eau") {
          // The voice sways a little, like the rest: less than one may notice.
          const o = a.createOscillator(), depth = a.createGain();
          o.frequency.value = this.mode === "nuage" ? 0.3 : 0.6;
          depth.gain.value = 0.014 * this.niveau;
          o.connect(depth);
          depth.connect(source.playbackRate);
          o.start();
          source.onended = () => o.stop();
        }
        this.echo.gain.setTargetAtTime(this.mode === "nuage" ? 0.2 + this.niveau * 0.14 : 0.03, a.currentTime, 0.1);
        this.trouble(a, source, effet).connect(gain);
        if (avec) void this.buffer("voix", avec).then((c) => {
          // His echo has ideas of its own.
          if (!c || this.now !== me) return;
          const s = a.createBufferSource(), p = a.createStereoPanner();
          s.buffer = c, (p.pan.value = 0.8), (s.playbackRate.value = 1.06 * speed), s.connect(p), p.connect(gain), s.start();
        });
        gain.connect(this.speech);
        source.start();
        source.loop = effet === "regle";
        Object.assign(me, { source, gain, at: a.currentTime, dure: source.loop ? 60 : b.duration / speed });
        this.music.gain.setTargetAtTime(0.17, a.currentTime, 0.08);
        // A noise that fails is only a noise: he is read, and the evening goes on.
      }).catch(() => 0);
    });
  }
  /** One of his lines, as a curve: to be drawn, and compared. */
  async onde(id: string): Promise<{ x: Float32Array; rate: number } | null> {
    const b = await this.buffer("voix", id);
    return b ? { x: b.getChannelData(0), rate: b.sampleRate } : null;
  }
  /** Somebody else's voice, once, from the end if need be. Seconds it lasts. */
  passe(x: Float32Array, rate: number, tourne = false, vite = 1): number {
    const { a } = this, d = x.length / rate / vite;
    if (!a || a.state !== "running" || !x.length) return d;
    const b = a.createBuffer(1, x.length, rate), s = a.createBufferSource(), g = a.createGain();
    b.copyToChannel((tourne ? x.slice().reverse() : x) as Float32Array<ArrayBuffer>, 0);
    s.buffer = b, (s.playbackRate.value = vite), (g.gain.value = 1.15), s.connect(g), g.connect(this.master);
    this.music.gain.setTargetAtTime(0.08, a.currentTime, 0.05), this.music.gain.setTargetAtTime(0.42, a.currentTime + d, 0.3);
    s.start();
    return d;
  }
  tais() {
    const n = this.now;
    this.now = null;
    // Never cut with a knife: that is what clicks.
    if (n?.source && n.gain && this.a) {
      n.gain.gain.setTargetAtTime(0, this.a.currentTime, 0.018);
      n.source.stop(this.a.currentTime + 0.12);
    }
    if (this.a) this.music.gain.setTargetAtTime(0.42, this.a.currentTime, 0.4);
    n?.done();
  }
  /** Once a picture: ends lines on time, and tells how loud the voice is, 0..1. */
  tic(): number {
    const n = this.now;
    if (this.regle && n?.effet === "regle" && this.a) {
      const [h, f] = this.boutons, t = this.a.currentTime;
      this.regle.source.playbackRate.setTargetAtTime(2 ** (h * 1.1), t, 0.05), this.regle.filtre.frequency.setTargetAtTime(9000 * 0.035 ** Math.min(1, Math.abs(f)), t, 0.05);
    } else this.regle = null;
    if (!n) return 0;
    const t = performance.now(), { a } = this;
    if (n.attend) {
      if (t - n.from > (this.packs.rates > 3 ? 1500 : 6000)) (n.attend = false), (n.until += t - n.from), (n.from = t);
      return 0;
    }
    // Its own clock once it sounds; that of the wall when it cannot be heard, or has stopped.
    if (n.source && a?.state === "running" ? a.currentTime > n.at + n.dure + 0.1 : t > n.until) return this.tais(), 0;
    if (!n.source || !a) return 0.35 + 0.35 * Math.sin(t / 47) * Math.sin(t / 131);
    this.hear.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (const x of this.wave) sum += (x - 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.wave.length) / 26);
  }
  /** The line being said, and how far along it is. */
  get parole() {
    const n = this.now;
    if (!n) return null;
    return { id: n.id, u: n.attend ? 0 : n.source && this.a ? (this.a.currentTime - n.at) / Math.max(0.1, n.dure) : (performance.now() - n.from) / Math.max(1, n.until - n.from), cache: !!n.effet };
  }
  /** What is wrong with the microphone. */
  private trouble(a: AudioContext, from: AudioNode, effet?: Effet): AudioNode {
    if (!effet || effet === "helium" || effet === "lent" || effet === "envers" || effet === "hache") return from;
    const lfo = (type: OscillatorType, hz: number, force: number, to: AudioParam) => {
      const o = a.createOscillator(), d = a.createGain();
      o.type = type, (o.frequency.value = hz), (d.gain.value = force);
      o.connect(d), d.connect(to), o.start(), o.stop(a.currentTime + 30);
    }, filtre = (type: BiquadFilterType, hz: number, q = 1) => {
      const f = a.createBiquadFilter();
      f.type = type, (f.frequency.value = hz), (f.Q.value = q);
      return f;
    }, gain = (v: number) => {
      const g = a.createGain();
      g.gain.value = v;
      return g;
    };
    if (effet === "regle") {
      const f = filtre("lowpass", 9000, 0.8);
      from.connect(f);
      this.regle = { source: from as AudioBufferSourceNode, filtre: f };
      return f;
    }
    if (effet === "abeille" || effet === "robot") {
      // One voice carried by another: a wing, or a machine.
      const g = gain(effet === "robot" ? 0.12 : 0.25), out = gain(effet === "robot" ? 1.5 : 1.35);
      lfo(effet === "robot" ? "square" : "sawtooth", effet === "robot" ? 52 : 118, effet === "robot" ? 0.7 : 0.75, g.gain);
      if (effet === "abeille") lfo("sine", 5, 60, (from as AudioBufferSourceNode).detune ?? g.gain);
      from.connect(g), g.connect(out);
      return out;
    }
    if (effet === "caverne") {
      const out = gain(0.8), d = a.createDelay(1), r = gain(0.62), f = filtre("lowpass", 1500);
      d.delayTime.value = 0.21;
      from.connect(out), from.connect(d), d.connect(f), f.connect(r), r.connect(d), r.connect(out);
      return out;
    }
    if (effet === "telephone") {
      const h = filtre("highpass", 1100, 1.4), l = filtre("lowpass", 1900, 1.6), w = a.createWaveShaper(), g = gain(0.6);
      w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 14));
      from.connect(h), h.connect(l), l.connect(w), w.connect(g);
      return g;
    }
    if (effet === "ivre") {
      const s = from as AudioBufferSourceNode, f = filtre("lowpass", 1100, 2);
      lfo("sine", 0.55, 0.26, s.playbackRate), lfo("sine", 0.31, 500, f.frequency);
      from.connect(f);
      return f;
    }
    if (effet === "hoquet") {
      const g = gain(0.5);
      lfo("square", 3.3, 0.5, g.gain);
      from.connect(g);
      return g;
    }
    const f = a.createBiquadFilter(), g = a.createGain(), o = a.createOscillator(), d = a.createGain();
    f.frequency.value = effet === "eau" ? 620 : 900;
    f.Q.value = effet === "eau" ? 5 : 2;
    g.gain.value = 1.7;
    o.frequency.value = effet === "eau" ? 5.5 : 7;
    d.gain.value = effet === "eau" ? 320 : 380;
    o.connect(d);
    d.connect(f.frequency);
    o.start();
    o.stop(a.currentTime + 14);
    from.connect(f);
    f.connect(g);
    return g;
  }
  jouer(name: Son, { vol = 1, rate = 1, pan = 0, apres = 0 } = {}) {
    const de = performance.now();
    void this.buffer("sons", name).then((b) => {
      const { a } = this;
      // A noise that comes late is worse than no noise.
      if (!b || !a || a.state !== "running" || performance.now() - de > 600) return;
      const source = a.createBufferSource(), gain = a.createGain(), side = a.createStereoPanner();
      source.buffer = b;
      source.playbackRate.value = rate;
      gain.gain.value = vol;
      side.pan.value = pan;
      source.connect(gain);
      gain.connect(side);
      side.connect(this.effects);
      source.start(a.currentTime + apres);
    });
  }
  /** Noises that follow one another until told to stop. `regle`: how loud, how fast. */
  boucle(l: Son[], vol = 0, rate = 1, pan = 0) {
    let source: AudioBufferSourceNode | null = null, gain: GainNode | null = null, fini = false, v = vol, r = rate, k = 0;
    const suit = () => void this.buffer("sons", l[k++ % l.length]).then((b) => {
      const { a } = this;
      if (fini || !b || !a) return;
      if (!gain) {
        const side = a.createStereoPanner();
        (gain = a.createGain()), (gain.gain.value = v), (side.pan.value = pan), gain.connect(side), side.connect(this.effects);
      }
      (source = a.createBufferSource()), (source.buffer = b), (source.playbackRate.value = r), source.connect(gain), (source.onended = suit), source.start();
    });
    suit();
    return {
      regle: (vol2: number, rate2 = r) => {
        (v = vol2), (r = rate2);
        const { a } = this;
        if (a && gain) gain.gain.setTargetAtTime(v, a.currentTime, 0.12), source && source.playbackRate.setTargetAtTime(r, a.currentTime, 0.2);
      },
      coupe: () => {
        fini = true;
        const { a } = this;
        if (a && gain) gain.gain.setTargetAtTime(0, a.currentTime, 0.04), source?.stop(a.currentTime + 0.25);
      },
    };
  }
  /** Hums a line: [seconds, semitones], from a note of the piano. Nobody asked him to. */
  chante(points: [number, number][], base = 57, vol = 0.5) {
    const { a } = this;
    if (!a || a.state !== "running") return;
    const o = a.createOscillator(), v = a.createOscillator(), depth = a.createGain(), out = a.createGain(), t0 = a.currentTime + 0.05, end = points[points.length - 1][0];
    o.type = "sawtooth";
    points.forEach(([t, s], i) => (i ? o.frequency.exponentialRampToValueAtTime(440 * 2 ** ((base + s - 69) / 12), t0 + t) : o.frequency.setValueAtTime(440 * 2 ** ((base + s - 69) / 12), t0)));
    v.frequency.value = 5.6;
    depth.gain.value = 22;
    v.connect(depth);
    depth.connect(o.detune);
    out.gain.setValueAtTime(0, t0);
    out.gain.linearRampToValueAtTime(vol, t0 + 0.08);
    out.gain.setValueAtTime(vol, t0 + end - 0.12);
    out.gain.linearRampToValueAtTime(0, t0 + end);
    // A mouth that says "aaah".
    for (const [f, q, g] of [[740, 6, 1], [1180, 8, 0.6], [2600, 9, 0.22]] as const) {
      const b = a.createBiquadFilter(), k = a.createGain();
      b.type = "bandpass";
      b.frequency.value = f;
      b.Q.value = q;
      k.gain.value = g;
      o.connect(b);
      b.connect(k);
      k.connect(out);
    }
    out.connect(this.master);
    for (const x of [o, v]) x.start(t0), x.stop(t0 + end + 0.05);
  }
  /** The music hurries, and climbs a little. */
  presse(rate: number) {
    if (this.track && this.a) this.track.source.playbackRate.setTargetAtTime(rate, this.a.currentTime, 0.6);
  }
  /** Fades what is playing, then stops it: meanwhile it may be called back. */
  private sors(net: boolean) {
    const { a, track: t } = this;
    this.track = null;
    if (!a || !t) return;
    t.gain.gain.cancelScheduledValues(a.currentTime);
    t.gain.gain.setTargetAtTime(0, a.currentTime, net ? 0.02 : 0.35);
    this.partent.push(t);
    t.sort = window.setTimeout(() => (t.source.stop(), t.gain.disconnect(), (this.partent = this.partent.filter((x) => x !== t))), net ? 200 : 2000);
  }
  /** One piece at a time, always. `net`: it stops at once, for those who must freeze. */
  musique(name: Musique | null, net = false) {
    this.wanted = name;
    const { a, track } = this;
    if (!a) return;
    if (track && track.name === name) return void track.source.playbackRate.setTargetAtTime(1, a.currentTime, 0.3);
    if (!name || net) this.sors(net);
    if (!name) return;
    const part = this.partent.find((x) => x.name === name);
    if (part) {
      // On its way out: it turns round, where another one would have played over it.
      this.sors(false), clearTimeout(part.sort), (this.partent = this.partent.filter((x) => x !== part)), (this.track = part);
      part.gain.gain.cancelScheduledValues(a.currentTime), part.gain.gain.setTargetAtTime(1, a.currentTime, 0.25);
      return void part.source.playbackRate.setTargetAtTime(1, a.currentTime, 0.3);
    }
    void this.buffer("sons", name).then((b) => {
      if (this.wanted !== name || this.track?.name === name) return;
      // The one before has played until now: a projector takes its time to open a piece, and that was a hole.
      this.sors(false);
      if (!b) return;
      const source = a.createBufferSource(), gain = a.createGain(), [, , from, to] = SONS[name];
      source.buffer = b;
      // The loop is cut inside the piece, never at its ends: no gap.
      if (to) Object.assign(source, { loop: true, loopStart: from, loopEnd: to });
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(1, a.currentTime, 0.25);
      source.connect(gain);
      gain.connect(this.music);
      source.start();
      this.track = { name, gain, source, sort: 0 };
    });
  }
  /** Not a sound, but everything goes on. */
  coupe(oui: boolean) { if (this.a) this.master.gain.setTargetAtTime(oui ? 0 : 0.95, this.a.currentTime, 0.05); }
  /** Nobody looks at this wall, or another one has taken its place: it keeps quiet. */
  dort(oui: boolean) {
    this.eteint = oui;
    if (this.a) void (oui ? this.a.suspend() : this.a.resume());
  }
}
