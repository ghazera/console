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
export class Ouie {
  private flux: MediaStream | null = null;
  private a: AudioContext | null = null;
  private mien = false;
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
  get vit() {
    return !!this.an && performance.now() - this.bouge < 1300;
  }
  async ouvre(a: AudioContext | null) {
    if (!(navigator.mediaDevices as MediaDevices | undefined)?.getUserMedia) throw new Error("no microphone");
    this.mien = !a;
    this.a = a;
    await this.branche();
    if (!this.fini) this.ronde = window.setInterval(() => this.tate(), 250);
    if (!this.fini) document.addEventListener("visibilitychange", this.retour);
  }
  private async branche() {
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
    if (this.fini) return s.getTracks().forEach((t) => t.stop());
    this.source?.disconnect();
    this.flux?.getTracks().forEach((t) => t.stop());
    this.flux = s;
    const a = (this.a ??= new AudioContext());
    // Outside a tap an iPhone may never answer: we do not wait for it.
    if (a.state !== "running") await Promise.race([a.resume().catch(() => 0), new Promise((r) => setTimeout(r, 500))]);
    if (this.fini) return s.getTracks().forEach((t) => t.stop());
    this.source = a.createMediaStreamSource(s);
    this.an ??= a.createAnalyser();
    this.an.fftSize = 4096;
    this.source.connect(this.an);
    for (const c of this.prises) this.prend(c);
    this.bouge = this.refait = performance.now();
  }
  /** Four times a second: does it still hear? If not, woken; and if that is not enough, another ear altogether. */
  private tate() {
    const { an, a, x } = this;
    if (!an || !a || document.hidden) return;
    const t = performance.now();
    if (a.state !== "running") void a.resume().catch(() => 0);
    an.getFloatTimeDomainData(x);
    let s = 0;
    for (let i = 0; i < x.length; i += 7) s += x[i] * (1 + (i % 13));
    if (s !== this.trace && a.state === "running") (this.trace = s), (this.bouge = t);
    if (t - this.bouge > 3000 && t - this.refait > 4000) this.reveille();
  }
  /** Best called in a tap. */
  reveille() {
    if (this.fini || performance.now() - this.refait < 900) return;
    this.refait = performance.now();
    const vieux = this.mien ? this.a : null;
    this.a = new AudioContext();
    this.mien = true;
    this.an = null;
    void this.a.resume().catch(() => 0);
    void this.branche().then(() => vieux?.close(), () => 0).catch(() => 0);
  }
  /** A telephone that slept comes back deaf. */
  private retour = () => {
    if (document.hidden || this.fini) return;
    if (this.flux?.getTracks().every((t) => t.readyState === "live" && !t.muted)) void this.a?.resume().catch(() => 0);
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
  ferme() {
    this.fini = true;
    clearInterval(this.ronde);
    document.removeEventListener("visibilitychange", this.retour);
    this.source?.disconnect();
    this.flux?.getTracks().forEach((t) => t.stop());
    if (this.mien) void this.a?.close();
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
