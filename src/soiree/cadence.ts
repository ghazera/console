// What this wall can do: how fine the picture is, and how many there are a second. Learned once, remembered.

/** Points across, from the finest to the lightest. */
export const FINESSES = [1920, 1600, 1280, 1056, 864];
/** A projector, a television: they have the screen of a computer, and the strength of an old telephone. */
export const televiseur = (ua: string, coeurs = 8) => /\bTV\b|SmartTV|SMART-TV|GoogleTV|BRAVIA|AFT[A-Z]|CrKey|Tizen|Web0S|MiTV|Projector|TCL/i.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua) && coeurs <= 4) || /Linux arm|armv7l/.test(ua);
const LOT = 90;
export class Cadence {
  /** Which of the finesses. */
  rang: number;
  /** One picture out of two: thirty that come on time are better than forty that do not. */
  moitie = false;
  private lot: number[] = [];
  private repos = 0;
  private mauvais = 0;
  /** What it was like, and where it stood, before it was made lighter. */
  private avant = 0;
  private depuis = 0;
  /** Making it lighter changed nothing: the screen itself is slow. */
  plafond = false;
  constructor(rang = 0, moitie = false, plafond = false) {
    this.plafond = plafond;
    this.rang = Math.max(0, Math.min(FINESSES.length - 1, Math.round(rang) || 0));
    this.moitie = moitie;
  }
  get leger() {
    return this.rang >= 2;
  }
  /** After each picture, how long since the last one. True: something has changed. */
  vu(ms: number): boolean {
    if (ms > 400) return false;
    this.lot.push(ms);
    if (this.lot.length < LOT) return false;
    const l = [...this.lot].sort((a, b) => a - b), milieu = l[LOT >> 1], tard = l.filter((x) => x > 25).length / LOT;
    this.lot = [];
    if (this.repos) return this.repos--, false;
    if (this.avant) {
      // It was made lighter: was it worth it? If not, one more step may be; and if none is, back to where it was.
      this.repos = 1;
      if (milieu < this.avant * 0.9 || tard < 0.12) return (this.avant = 0), false;
      if (this.rang < FINESSES.length - 1) return this.rang++, true;
      this.avant = 0;
      if (milieu < 36 && l[Math.floor(LOT * 0.9)] < milieu * 1.2) return (this.plafond = true), (this.rang = this.depuis), true;
    }
    if (this.plafond || this.moitie || tard < 0.14) return (this.mauvais = 0), false;
    // Once may be an accident; half of them late is not.
    if (++this.mauvais < 2 && tard < 0.5) return false;
    this.mauvais = 0;
    this.repos = 1;
    if (this.rang < FINESSES.length - 1) return (this.avant = milieu), (this.depuis = this.rang), this.rang++, true;
    if (milieu > 19) return (this.moitie = true);
    return false;
  }
}
/** Time that does not tremble: a picture that comes a little late is not a jump. */
export class Pas {
  private moyen = 1 / 60;
  private dette = 0;
  /** From the time that has really gone by to the time that is shown. */
  lisse(ms: number): number {
    const vrai = Math.min(0.25, ms / 1000);
    if (vrai > 0.09) return (this.dette = 0), vrai;
    this.moyen += (vrai - this.moyen) * 0.12;
    this.dette += vrai - this.moyen;
    // What was put aside is given back, little by little.
    const rend = Math.max(-0.004, Math.min(0.004, this.dette * 0.3));
    this.dette -= rend;
    return Math.max(0.001, this.moyen + rend);
  }
}
