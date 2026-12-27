// The road of the trolleys, without a single drawing: six places, one button, and what it does in each.
import type { Lieu, Truc } from "./caddie-dessin";
import { abs, clamp, floor, max, min, PI, random, shuffle, TAU } from "./pinceau";
import type { Musique } from "./sono";

interface Terrain {
  nom: string;
  mot: string;
  c: string;
  musique: Musique;
  /** Gravity, how hard one jumps, how fast one goes. */
  g: number;
  saut: number;
  v: number;
  trucs: Truc[];
}
export const TERRAINS: Record<Lieu, Terrain> = {
  rayon: { nom: "Le supermarché", mot: "Saute", c: "#2ec4a6", musique: "rayon", g: 2300, saut: 860, v: 430, trucs: ["boites", "flaque", "promo"] },
  pente: { nom: "La descente", mot: "Saute", c: "#ff9f1c", musique: "pente", g: 2300, saut: 880, v: 580, trucs: ["poubelle", "poule", "bosse"] },
  plage: { nom: "La plage", mot: "Pousse", c: "#ffd76a", musique: "plage", g: 2300, saut: 0, v: 0, trucs: [] },
  glace: { nom: "La patinoire", mot: "Pirouette", c: "#8fdcff", musique: "glace", g: 1900, saut: 960, v: 520, trucs: ["trou", "pingouin"] },
  noce: { nom: "Le mariage", mot: "Saute", c: "#ff8fb0", musique: "noce", g: 2300, saut: 900, v: 440, trucs: ["gateau", "cure", "champagne", "bouquet"] },
  lune: { nom: "La Lune", mot: "Prout", c: "#b6e052", musique: "lune", g: 640, saut: 0, v: 440, trucs: ["cratere", "meteore"] },
};
/** How wide, how tall; above what height it hangs. */
const TAILLE: Record<Truc, [number, number, number?]> = { boites: [96, 88], flaque: [100, 8], promo: [70, 118], poubelle: [70, 96], poule: [60, 80], bosse: [120, 20], trou: [150, 6], pingouin: [54, 82], gateau: [84, 128], cure: [52, 130], champagne: [98, 84], bouquet: [110, 260, 60], cratere: [215, 8], meteore: [76, 215, 112] };
export const LONG = 3300;
export interface Course {
  lieux: Lieu[];
  trucs: { k: Truc; x: number }[];
}
export interface Coureur {
  x: number;
  v: number;
  y: number;
  vy: number;
  rot: number;
  tours: number;
  tient: boolean;
  chute: number;
  elan: number;
  gateau: boolean;
  bouquet: boolean;
  /** What has been met already. */
  passe: number;
  touche: Map<number, number>;
}
export const depart = (): Coureur => ({ x: 0, v: 0, y: 0, vy: 0, rot: 0, tours: 0, tient: false, chute: -9, elan: -9, gateau: false, bouquet: false, passe: 0, touche: new Map() });
/** The same road for both. */
export function trace(h: () => number = random): Course {
  const lieux: Lieu[] = ["rayon", ...shuffle(["pente", "plage", "glace", "noce", "lune"] as Lieu[])], trucs: Course["trucs"] = [];
  lieux.forEach((l, i) => {
    const { trucs: q, v } = TERRAINS[l];
    let avant = "";
    for (let x = i * LONG + (i ? 620 : 900); q.length && x < (i + 1) * LONG - 330; x += v * (1.25 + h() * 0.55)) {
      const choix = q.filter((k) => k !== avant || q.length < 3), k = choix[floor(h() * choix.length)];
      trucs.push({ k, x: floor(x) }), (avant = k);
    }
  });
  return { lieux, trucs };
}
export const ouEst = (c: Course, x: number) => clamp(floor(x / LONG), 0, c.lieux.length - 1);
export type Fait = "chute" | "saute" | "pose" | "pirouette" | "bosse" | "bouquet" | "pousse" | "change";
/** One press. */
export function appuie(c: Course, q: Coureur, oui: boolean, t: number): Fait | null {
  q.tient = oui;
  if (!oui || t - q.chute < 1.1) return null;
  const l = c.lieux[ouEst(c, q.x)], T = TERRAINS[l];
  if (l === "plage") return (q.v = min(690, q.v + 92)), q.y <= 0 && (q.vy = 190, q.y = 1), "pousse";
  if (T.saut && q.y <= 0) return (q.vy = T.saut), (q.y = 1), (q.tours = 0), "saute";
  return null;
}
/** A little time goes by. `retard`: how far behind, in points. */
export function avance(c: Course, q: Coureur, dt: number, t: number, retard: number): Fait[] {
  const n = ouEst(c, q.x), l = c.lieux[n], T = TERRAINS[l], out: Fait[] = [], ko = t - q.chute < 1.1, aide = 1 + 0.2 * clamp((retard - 260) / 1100);
  if (l === "plage") q.v = max(ko ? 0 : 96, q.v - q.v * 1.15 * dt);
  else q.v += ((ko ? 40 : T.v * aide * (t - q.elan < 1.1 ? 1.5 : 1)) - q.v) * min(1, dt * (ko ? 9 : 3.4));
  q.x += q.v * (l === "plage" ? aide : 1) * dt;
  if (l === "lune" && q.tient && !ko) q.vy += 1650 * dt, (q.y = max(q.y, 1));
  if (q.y > 0) {
    q.vy = clamp(q.vy - T.g * dt, -1500, l === "lune" ? 330 : 1500), (q.y += q.vy * dt);
    if (l === "lune" && q.y > 214) (q.y = 214), (q.vy = min(0, q.vy));
    if (l === "glace" && q.tient) (q.rot -= 8.6 * dt), (q.tours += 8.6 * dt);
    if (q.y <= 0) {
      q.y = q.vy = 0;
      const a = abs(((q.rot % TAU) + TAU + PI) % TAU - PI);
      // On its wheels: a jury applauds. On her head: it does not.
      if (l === "glace" && q.tours > 1) a < 1 ? (q.tours > 4.6 && (q.elan = t), out.push("pirouette")) : ((q.chute = t), out.push("chute"));
      else out.push("pose");
      q.rot = 0;
    }
  } else q.rot = 0;
  for (let i = q.passe; i < c.trucs.length && c.trucs[i].x < q.x + 320; i++) {
    const { k, x } = c.trucs[i], [w, h, bas = 0] = TAILLE[k];
    if (x < q.x - 260) {
      q.passe = i + 1;
      continue;
    }
    if (q.touche.has(i) || abs(x - q.x) > w / 2 + 34 || q.y > h * 0.86 || q.y < bas - 60 && bas > 0) continue;
    if (k === "bouquet" ? q.y < 40 : t - q.chute < 1.5) continue;
    q.touche.set(i, t);
    if (k === "bosse") q.y <= 1 && ((q.vy = 780), (q.y = 1), out.push("bosse"));
    else if (k === "bouquet") (q.bouquet = true), (q.elan = t), out.push("bouquet");
    else (q.chute = t), (q.rot = 0), (q.vy = max(q.vy, 0)), k === "gateau" && (q.gateau = true), out.push("chute");
  }
  if (ouEst(c, q.x) !== n) out.push("change");
  return out;
}
