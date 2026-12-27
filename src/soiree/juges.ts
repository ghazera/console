// What judges look at, in numbers: a face, for a photograph; a body, for an order. Not a picture here.
import { taille, vu, type Corps13, type Pose } from "./pantin";
import { clamp, floor, max, min, random } from "./pinceau";
import type { Occasion } from "./textes";

// --- Faces ----------------------------------------------------------------------------------------------------------
export const TRAITS = ["bouche", "sourire", "moue", "sourcils", "colere", "yeux", "dort", "tordu", "penche"] as const;
/** What each mood is made of: which traits count, and how much. */
const ATTENDU: Record<string, number[]> = { j: [0.5, 1, 0, 0.3, 0, 0.2, 0.2, 0.2, 0.3], c: [1, 0, 0.2, 0.9, 0, 1, 0, 0.3, 0.3], f: [0.4, 0, 0.7, 0, 1.2, 0.3, 0, 0.4, 0.3], t: [0.1, 0, 1, 0.5, 0.4, 0, 0.7, 0.4, 0.7], d: [0.4, 0, 0.9, 0.1, 0.9, 0, 0.8, 0.8, 0.5] };
/** Out of ten: Marcel likes excess, Astérion likes what was asked, Brigitte likes what is crooked. And they have been drinking. */
export function notes(v: number[] | null, humeur: string, hasard = random): number[] {
  if (!v) return [0, 1, 2].map(() => 3 + floor(hasard() * 6));
  const w = ATTENDU[humeur] ?? ATTENDU.c, gros = [...v].sort((a, b) => b - a), exces = gros[0] * 0.55 + gros[1] * 0.35 + gros[2] * 0.25, juste = v.reduce((n, x, i) => n + x * w[i], 0) / 1.5, tordu = v[7] * 0.9 + v[8] * 0.7 + v[2] * 0.35 + v[0] * 0.25;
  return [exces, juste, tordu].map((x) => clamp(Math.round(1.6 + clamp(x) * 7.6 + (hasard() - 0.5) * 2), 0, 10));
}
/** The thing one notices first. */
export const trait = (v: number[] | null): Occasion => {
  if (!v) return "vu_rien";
  const l = v.map((x, i) => x * [1, 0.95, 0.9, 1, 1.05, 1.1, 0.9, 1.05, 1.2][i]), k = l.indexOf(max(...l));
  return l[k] < 0.3 ? "vu_sage" : `vu_${TRAITS[k]}`;
};

// --- Bodies ----------------------------------------------------------------------------------------------------------
const T = (c: Corps13) => max(0.05, Math.hypot((c[1][0] + c[2][0] - c[7][0] - c[8][0]) / 2, (c[1][1] + c[2][1] - c[7][1] - c[8][1]) / 2)), ok2 = (c: Corps13, ...l: number[]) => l.every((i) => vu(c, i));
/** Whether that body does what was asked. */
export const FAIT: ((c: Corps13, debout: number) => boolean)[] = [
  (c) => ok2(c, 0, 5, 6) && max(c[5][1], c[6][1]) < c[0][1] - T(c) * 0.1,
  (c) => ok2(c, 0, 1, 2, 5, 6) && min(c[5][1], c[6][1]) < c[0][1] - T(c) * 0.15 && max(c[5][1], c[6][1]) > (c[1][1] + c[2][1]) / 2 + T(c) * 0.25,
  (c, h) => (taille(c) ?? h) < h * 0.76,
  (c) => ok2(c, 0, 1, 2, 5, 6) && [5, 6].every((i) => Math.hypot(c[i][0] - c[0][0], c[i][1] - (c[0][1] - T(c) * 0.22)) < T(c) * 0.5),
  (c) => ok2(c, 1, 2, 5, 6) && ([[1, 5], [2, 6]] as const).every(([a, b]) => Math.abs(c[b][0] - c[a][0]) > T(c) * 0.62 && Math.abs(c[b][1] - c[a][1]) < T(c) * 0.36) && Math.abs(c[5][0] - c[6][0]) > T(c) * 1.7,
  (c) => ok2(c, 11, 12) && Math.abs(c[11][1] - c[12][1]) > T(c) * 0.24,
  (c) => ok2(c, 3, 4, 5, 6, 7, 8) && ([[7, 5, 3], [8, 6, 4]] as const).every(([h, p, co]) => Math.hypot(c[p][0] - c[h][0], c[p][1] - c[h][1]) < T(c) * 0.42 && Math.abs(c[co][0] - (c[7][0] + c[8][0]) / 2) > Math.abs(c[p][0] - (c[7][0] + c[8][0]) / 2) + T(c) * 0.08),
  (c) => ok2(c, 11, 12) && Math.abs(c[11][0] - c[12][0]) > T(c) * 1.05,
  (c) => ok2(c, 1, 2, 7, 8) && Math.abs(Math.atan2((c[1][0] + c[2][0] - c[7][0] - c[8][0]) / 2, (c[7][1] + c[8][1] - c[1][1] - c[2][1]) / 2)) > 0.27,
  (c) => ok2(c, 1, 2, 3, 4, 5, 6) && ([[1, 3, 5], [2, 4, 6]] as const).every(([e, q, p]) => Math.abs(c[q][0] - c[e][0]) > T(c) * 0.28 && c[q][1] < c[e][1] + T(c) * 0.3 && c[p][1] < c[q][1] - T(c) * 0.24 && Math.abs(c[p][0] - c[q][0]) < T(c) * 0.4),
];
/** What a model of it would look like: to show how, and to test. */
export const MONTRE: Pose[] = [
  [-165, -172, 165, 172, -5, -3, 5, 3, 0], [-10, -6, 168, 172, -5, -3, 5, 3, 0], [-60, 30, 60, -30, -92, 20, 92, -20, 0], [-128, 128, 128, -128, -5, -3, 5, 3, 0], [-90, -90, 90, 90, -5, -3, 5, 3, 0],
  [-60, -80, 60, 80, -2, 0, 62, -34, 0], [-50, 46, 50, -46, -6, -4, 6, 4, 0], [-14, -8, 14, 8, -30, -26, 30, 26, 0], [-20, -10, 40, 20, -6, -4, 6, 4, 26], [-94, 176, 94, -176, -5, -3, 5, 3, 0],
];
