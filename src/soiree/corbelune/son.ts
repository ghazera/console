// What is heard in the house: six guests, a few noises, a little music. All of it was made beforehand and comes in one pack. Marcel tells the rest: he speaks from the evening, with the voice he has there.
import url from "./corbelune.bin?url";
import table from "./corbelune.json";
import paroles from "./paroles.json";
import { MORCEAU } from "../couteau";
import { Morceaux } from "../morceaux";

const T = table as unknown as Record<string, number[]>;
export type Parole = keyof typeof paroles;
export const PAROLES = paroles as unknown as Record<string, [string, string, string]>;
export type Musique = "salon" | "enquete" | "soupcon";
export type Bruit = "des" | "pas" | "pas2" | "porte" | "trappe" | "carte" | "glisse" | "plume" | "enveloppe" | "tonnerre" | "comtoise" | "minuit" | "stupeur" | "soupcon_bruit" | "juste" | "faux" | "valide" | "souffle" | "corbeau" | "verre" | "tic" | "tour" | "maison";
interface Piste { nom: string; g: GainNode; s: AudioBufferSourceNode }
export class Son {
  private a: AudioContext | null = null; private tout!: GainNode; private voix!: GainNode; private musique!: GainNode; private fond!: GainNode;
  private packs = new Morceaux({ [url]: Object.values(T).reduce((m, [a, n]) => Math.max(m, a + n), 0) }, undefined, 3, "soiree-manoir"); private memo = new Map<string, Promise<AudioBuffer | null>>();
  private piste: Piste | null = null; private veut: Musique | null = null; private parle: AudioBufferSourceNode | null = null; private ligne = 0; private _muet = false; private feu = false;
  /** What is being said, for those who read. */ sousTitre: (t: string, qui: string) => void = () => 0;
  /** Must be called from a key or a click: browsers insist. */
  reveille() {
    if (this.a) return void this.a.resume();
    try {
      const a = (this.a = new AudioContext({ latencyHint: "playback", sampleRate: 32000 })), g = (v: number, to: AudioNode) => { const n = a.createGain(); (n.gain.value = v), n.connect(to); return n; }, c = a.createDynamicsCompressor();
      (c.threshold.value = -12), (c.ratio.value = 4), c.connect(a.destination), (this.tout = g(this._muet ? 0 : 0.95, c)), (this.voix = g(1.1, this.tout)), (this.musique = g(0.5, this.tout)), (this.fond = g(0.16, this.tout));
      // A large hall, and stone.
      const d = a.createDelay(1), f = a.createBiquadFilter(), r = g(0.34, d); (d.delayTime.value = 0.19), (f.frequency.value = 1500), this.voix.connect(g(0.1, d)), d.connect(f), f.connect(r), f.connect(g(0.7, this.tout));
      void a.resume(), this.veut && this.joue(this.veut), void this.foyer();
    } catch { this.a = null; }
  }
  get entend() { return this.a?.state === "running"; }
  get part() { return this.packs.recu / this.packs.total; }
  get perime() { return this.packs.perime; }
  get muet() { return this._muet; }
  set muet(m: boolean) { (this._muet = m), this.a && this.tout.gain.setTargetAtTime(m ? 0 : 0.95, this.a.currentTime, 0.05); }
  /** Noises first, then what is said first. */
  charge() { const de = (l: string[]) => l.filter((k) => T[k]).map((k) => [url, Math.floor(T[k][0] / MORCEAU)] as [string, number]), n = Object.keys(T); this.packs.range([...de(["m_salon"]), ...de(n.filter((k) => !/^[vm]_/.test(k))), ...de(n)]); }
  dort(oui: boolean) { if (this.a) void (oui ? this.a.suspend() : this.a.resume()); }
  private son(nom: string): Promise<AudioBuffer | null> {
    const { a } = this, t = T[nom]; if (!a || !t) return Promise.resolve(null); const la = this.memo.get(nom); if (la) return la;
    const p = this.packs.prend(url, t[0], t[1]).then((b) => new Promise<AudioBuffer | null>((y) => a.decodeAudioData(b, y, () => y(null)))); if (!/^[vm]_/.test(nom)) this.memo.set(nom, p); return p;
  }
  private async foyer() { if (this.feu) return; this.feu = true; const b = await this.son("maison"); if (!b || !this.a) return void (this.feu = false); const s = this.a.createBufferSource(); (s.buffer = b), (s.loop = true), s.connect(this.fond), s.start(); }
  bruit(nom: Bruit, force = 1, vite = 1, cote = 0) {
    const { a } = this; if (!a || a.state !== "running") return;
    void this.son(nom).then((b) => { if (!b) return; const s = a.createBufferSource(), g = a.createGain(); (s.buffer = b), (s.playbackRate.value = vite), (g.gain.value = force); s.connect(g); if (cote) { const p = a.createStereoPanner(); (p.pan.value = cote), g.connect(p), p.connect(this.tout); } else g.connect(this.tout); s.start(); });
  }
  joue(nom: Musique | null) {
    this.veut = nom; const { a } = this; if (!a || this.piste?.nom === nom) return; const old = this.piste; this.piste = null;
    if (old) old.g.gain.setTargetAtTime(0, a.currentTime, 0.7), old.s.stop(a.currentTime + 4); if (!nom) return;
    void this.son(`m_${nom}`).then((b) => { if (!b || this.veut !== nom || this.piste) return; const s = a.createBufferSource(), g = a.createGain(), [, , de, fin] = T[`m_${nom}`]; (s.buffer = b), (s.loop = true), (s.loopStart = de), (s.loopEnd = fin), (g.gain.value = 0), g.gain.setTargetAtTime(1, a.currentTime, 0.8), s.connect(g), g.connect(this.musique), s.start(0, de), (this.piste = { nom, g, s }); });
  }
  /** Marcel speaks: the music steps back. */
  baisse(oui: boolean) { this.a && this.musique.gain.setTargetAtTime(oui ? 0.2 : 0.5, this.a.currentTime, oui ? 0.08 : 0.4); }
  /** Says it, and ends with it. Read at the same speed where nothing can be heard. */
  async dit(id: string): Promise<void> {
    const p = PAROLES[id]; if (!p) return; const n = ++this.ligne, lu = Math.max(1100, 500 + p[2].length * 58); this.tais(false), this.sousTitre(p[2], p[0]);
    const b = this.entend ? await Promise.race([this.son(`v_${id}`), new Promise<null>((y) => setTimeout(() => y(null), 2500))]) : null; if (n !== this.ligne) return;
    const { a } = this;
    if (b && a) { const s = a.createBufferSource(); (s.buffer = b), s.connect(this.voix), s.start(), (this.parle = s), this.musique.gain.setTargetAtTime(0.2, a.currentTime, 0.08), this.musique.gain.setTargetAtTime(0.5, a.currentTime + b.duration, 0.5); }
    await new Promise<void>((y) => setTimeout(y, b ? b.duration * 1000 : lu)); if (n === this.ligne) this.sousTitre("", ""), (this.parle = null);
  }
  tais(tout = true) { try { this.parle?.stop(); } catch { /* It had not begun. */ } (this.parle = null), tout && (this.ligne++, this.sousTitre("", "")); }
}
