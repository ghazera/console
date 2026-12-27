// How big a burp is, whatever it was made with.
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** What comes in through two telephones, a few times a second; and what it is worth, 0..10. It never goes down. */
export class Rot {
  haut = 0;
  long = 0;
  /** Silence, since the last sound. */
  vide = 0;
  private avant = -1;
  lit(v: number, t: number) {
    const dt = this.avant < 0 ? 0.05 : clamp(t - this.avant, 0, 0.2);
    this.avant = t;
    this.haut = Math.max(this.haut, clamp(v, 0, 1));
    // Loud seconds count for more than faint ones.
    if (v > 0.12) (this.long += dt * (0.45 + 0.75 * clamp(v))), (this.vide = 0);
    else this.vide += dt;
  }
  get force() {
    return 10 * clamp(0.42 * this.haut + 0.6 * (1 - Math.exp(-this.long / 1.5)));
  }
}
export const ECHELLE = [
  { des: 0, mot: "Un soupir de moineau" },
  { des: 1.2, mot: "Une bulle de baignoire" },
  { des: 2.6, mot: "Un tonton discret" },
  { des: 4, mot: "Un moteur de mobylette" },
  { des: 5.4, mot: "Un cerf amoureux" },
  { des: 6.8, mot: "Un ferry qui part" },
  { des: 8, mot: "Un avion de chasse" },
  { des: 9.1, mot: "La fin du monde" },
] as const;
export const titre = (f: number) => [...ECHELLE].reverse().find((e) => f >= e.des)!.mot;
/** How much of the village flies away for that much wind: all of it, for a ten. */
export const degats = (f: number, n: number) => (f < 1.2 ? 0 : Math.max(1, Math.round(n * clamp(f / 9.6) ** 1.25)));
