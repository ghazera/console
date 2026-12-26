// Where the circle goes, on both telephones and on the wall: the same road for the same seed.
import { clamp, cos, lerp, sin } from "./pinceau";

/** In a page of 1 by 1, at `s`: a road that never crosses the edges. */
export function chemin(graine: number, s: number): [number, number] {
  const a = 1 + (graine % 7) * 0.09, b = 0.8 + (graine % 11) * 0.07, p = graine % 6.28;
  // From the middle: nobody starts at a disadvantage.
  const k = clamp(s / 1.4);
  return [0.5 + 0.35 * k * sin(s * a + p * (1 - Math.exp(-s))) * cos(s * 0.31), 0.5 + 0.37 * k * sin(s * b * 1.13) * (0.75 + 0.25 * cos(s * 0.7 + p))];
}
/** How fast it goes, and how wide it is, when it has been going on for `niveau` orders. */
export const allure = (niveau: number) => 0.7 + 0.26 * niveau;
export const largeur = (niveau: number) => lerp(66, 30, clamp(niveau / 9));
