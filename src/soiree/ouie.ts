// What a telephone hears: how loud, and how high. Measured on the spot; not one sound leaves it.
import { clamp, lerp, max, min, sqrt } from "./pinceau";

/** The note in it, as on a piano (69: the A of the orchestra); 0 when there is none. */
export function hauteur(x: Float32Array, rate: number): number {
  // Three or four points in one: a voice does not need more.
  const pas = max(1, Math.round(rate / 12000)), n = Math.floor(x.length / pas), y = new Float32Array(n), r = rate / pas;
  let power = 0;
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < pas; k++) s += x[i * pas + k];
    y[i] = s / pas;
    power += y[i] * y[i];
  }
  if (power / n < 2e-6) return 0;
  const low = Math.floor(r / 1100), high = min(Math.floor(r / 65), n >> 1), c = new Float32Array(high + 2);
  let best = 0;
  for (let l = low; l <= high; l++) {
    let a = 0, m = 0;
    for (let i = 0; i + l < n; i++) (a += y[i] * y[i + l]), (m += y[i] * y[i] + y[i + l] * y[i + l]);
    c[l] = m ? (2 * a) / m : 0;
    best = max(best, c[l]);
  }
  if (best < 0.62) return 0;
  // The first peak that is nearly the best: the others are the same note, lower.
  for (let l = low + 1; l < high; l++) {
    if (c[l] < best * 0.9 || c[l] < c[l - 1] || c[l] < c[l + 1]) continue;
    const d = c[l - 1] - 2 * c[l] + c[l + 1], at = l + (d ? (0.5 * (c[l - 1] - c[l + 1])) / d : 0);
    return 69 + 12 * Math.log2(r / at / 440);
  }
  return 0;
}
/** The microphone, kept between two screens of the same evening: an iPhone that is asked again and again ends up giving a silent one. */
let garde: { flux: MediaStream; id: number } | null = null;
const vivant = (f: MediaStream | null) => !!f && f.getAudioTracks().some((t) => t.readyState === "live" && !t.muted), eteint = (f: MediaStream | null) => f?.getTracks().forEach((t) => t.stop());
const lache = () => {
  if (garde) clearTimeout(garde.id), eteint(garde.flux), (garde = null);
};
const emprunte = async () => {
  const g = garde;
  if (g && vivant(g.flux)) return clearTimeout(g.id), (garde = null), g.flux;
  lache();
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
};
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => document.hidden && lache());
export class Ouie {
  private flux: MediaStream | null = null;
  private a: AudioContext | null = null;
  /** The page's own, made in a tap: used only if a new one refuses to start. */
  private secours: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private an: AnalyserNode | null = null;
  private x = new Float32Array(4096);
  /** The noise of the room, in decibels. */
  private fond = -58;
  private fini = false;
  /** When what is heard last changed. A room is never perfectly silent: an ear that hears nothing at all is asleep. */
  private bouge = 0;
  private trace = 0;
  private ronde = 0;
  private refait = 0;
  private reveils = 0;
  /** One at a time: asking again before the answer came would start everything over, forever. */
  private attend = false;
  get vit() {
    return !!this.an && performance.now() - this.bouge < 1300;
  }
  /** There is a microphone, even if what listens to it is asleep. */
  get branchee() {
    return !this.attend && vivant(this.flux);
  }
  async ouvre(a: AudioContext | null) {
    if (!(navigator.mediaDevices as MediaDevices | undefined)?.getUserMedia) throw new Error("no microphone");
    this.secours = a;
    await this.branche();
    if (this.fini) return;
    this.ronde = window.setInterval(() => this.tate(), 250);
    document.addEventListener("visibilitychange", this.retour), document.addEventListener("pointerdown", this.touche, true);
  }
  private async branche() {
    if (this.attend) return;
    this.attend = true;
    try {
      if (!vivant(this.flux)) eteint(this.flux), (this.flux = null);
      const s = this.flux ?? (await emprunte());
      if (this.fini) return eteint(s);
      this.flux = s;
      // Made after the microphone: an iPhone gives nothing to what was there before it.
      const neuf = new AudioContext();
      // Outside a tap it may never answer: we do not wait for it.
      await Promise.race([neuf.resume().catch(() => 0), new Promise((r) => setTimeout(r, 500))]);
      if (this.fini) return void neuf.close();
      const a = neuf.state !== "running" && this.secours?.state === "running" ? this.secours : neuf, vieux = this.a;
      if (a !== neuf) void neuf.close();
      this.source?.disconnect();
      this.a = a;
      this.source = a.createMediaStreamSource(s);
      this.an = a.createAnalyser();
      this.an.fftSize = 4096;
      this.source.connect(this.an);
      for (const c of this.prises) this.prend(c);
      if (vieux && vieux !== a && vieux !== this.secours) void vieux.close();
      this.bouge = performance.now();
    } finally {
      (this.attend = false), (this.refait = performance.now());
    }
  }
  /** Four times a second: does it still hear? If not, woken; and if that is not enough, another ear altogether. */
  private tate() {
    const { an, a, x } = this;
    if (!an || !a || document.hidden || this.attend) return;
    const t = performance.now();
    if (a.state !== "running") void a.resume().catch(() => 0);
    an.getFloatTimeDomainData(x);
    let s = 0;
    for (let i = 0; i < x.length; i += 7) s += x[i] * (1 + (i % 13));
    if (s !== this.trace && a.state === "running") (this.trace = s), (this.bouge = t), (this.reveils = 0);
    if (t - this.bouge > 2000) this.reveille();
  }
  /** Best called in a tap. Another ear first; then another microphone too. */
  reveille() {
    if (this.fini || this.attend || performance.now() - this.refait < 2500) return;
    if (++this.reveils % 2 === 0) eteint(this.flux), (this.flux = null);
    void this.branche().catch(() => 0);
  }
  private touche = () => void (this.a && this.a.state !== "running" && this.a.resume().catch(() => 0));
  /** A telephone that slept comes back deaf. */
  private retour = () => {
    if (document.hidden || this.fini) return;
    if (vivant(this.flux)) void this.a?.resume().catch(() => 0);
    else void this.branche().catch(() => 0);
  };
  /** `v`: 0 for the noise of the room, 1 for a shout. `f`: the note, or 0. */
  lis(note: boolean): { v: number; f: number } {
    const { an, x, a } = this;
    if (!an || !a) return { v: 0, f: 0 };
    an.getFloatTimeDomainData(x);
    let sum = 0;
    // The last part only: what is heard is now.
    for (let i = x.length - 2048; i < x.length; i++) sum += x[i] * x[i];
    const db = 20 * Math.log10(sqrt(sum / 2048) + 1e-6);
    this.fond = clamp(db < this.fond ? this.fond + (db - this.fond) * 0.2 : this.fond + 0.015, -72, -38);
    const v = clamp((db - this.fond - 8) / 46, 0, 1.2);
    return { v, f: note && v > 0.1 ? hauteur(x, a.sampleRate) : 0 };
  }
  /** Hands over the sound itself, piece after piece, until told to stop; through a new ear too, if the old one went deaf meanwhile. */
  capte(f: (x: Float32Array, rate: number) => void): () => void {
    const c = { f, stop: () => {} };
    this.prises.add(c), this.prend(c);
    return () => (this.prises.delete(c), c.stop());
  }
  private prises = new Set<{ f: (x: Float32Array, rate: number) => void; stop: () => void }>();
  private prend(c: { f: (x: Float32Array, rate: number) => void; stop: () => void }) {
    const { source } = this, a = source?.context as AudioContext | undefined;
    c.stop();
    if (!a || !source) return;
    // Old, but every telephone has it.
    const p = a.createScriptProcessor(2048, 1, 1), muet = a.createGain();
    muet.gain.value = 0;
    p.onaudioprocess = (e) => c.f(new Float32Array(e.inputBuffer.getChannelData(0)), a.sampleRate);
    source.connect(p), p.connect(muet), muet.connect(a.destination);
    c.stop = () => {
      (p.onaudioprocess = null), p.disconnect(), muet.disconnect(), (c.stop = () => {});
      // The ear itself may have been unplugged already.
      try {
        source.disconnect(p);
      } catch {
        return;
      }
    };
  }
  /** The telephone's own recorder, beside the ear: it works even when the ear is asleep. Gives back what it heard. */
  enregistre(): () => Promise<{ x: Float32Array; rate: number } | null> {
    const { flux } = this, rien = async () => null;
    if (!flux || typeof MediaRecorder === "undefined") return rien;
    try {
      const m = new MediaRecorder(flux), l: Blob[] = [], fin = new Promise<void>((ok) => (m.onstop = m.onerror = () => ok()));
      m.ondataavailable = (e) => l.push(e.data), m.start();
      return async () => {
        try {
          if (m.state !== "inactive") m.stop();
          await Promise.race([fin, new Promise((r) => setTimeout(r, 1500))]);
          const o = await new Blob(l, { type: m.mimeType }).arrayBuffer(), a = this.a ?? this.secours ?? new AudioContext();
          const b = await new Promise<AudioBuffer>((ok, non) => void a.decodeAudioData(o, ok, non)?.catch(non));
          return { x: b.getChannelData(0), rate: b.sampleRate };
        } catch {
          return null;
        }
      };
    } catch {
      return rien;
    }
  }
  ferme() {
    this.fini = true;
    clearInterval(this.ronde);
    document.removeEventListener("visibilitychange", this.retour), document.removeEventListener("pointerdown", this.touche, true);
    this.source?.disconnect();
    if (this.a && this.a !== this.secours) void this.a.close();
    // Kept a minute and a half for the next screen that listens, then let go.
    if (vivant(this.flux) && !document.hidden) lache(), (garde = { flux: this.flux!, id: window.setTimeout(lache, 90000) });
    else eteint(this.flux);
    this.flux = null;
    this.an = null;
  }
}
export const at = (p: [number, number][], t: number) => {
  const i = p.findIndex(([q]) => q >= t);
  if (i <= 0) return p[i < 0 ? p.length - 1 : 0][1];
  return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
};
/** The best the line can be placed under a voice, and how much of it then holds. */
export function justesse(notes: [number, number][], p: [number, number][], tolere = 2.1): { cale: number; part: number } {
  let cale = 0, best = 0;
  const e = notes.map(([t, f]) => f - at(p, t));
  for (const c of e) {
    const n = e.reduce((k, x) => k + (Math.abs(x - c) < tolere ? 1 : 0), 0);
    if (n > best) [best, cale] = [n, c];
  }
  return { cale, part: best };
}
