// The house of the last minute: two floors, ten rooms, a staircase, a hole. Never twice the same. Only where things are, and how one gets there.
import { PI, abs, clamp, floor, hypot, max, min, sqrt } from "./pinceau.ts";
import { PIECES, type PieceM } from "./abri.ts";

type Hasard = () => number;
export type Etage = 0 | 1;
export const LX = 20, LZ = 12.4, Z0 = 5, Z1 = 7.4, HS = 2.6, ETAGE = 2.9, LP = 0.98, HPO = 2.1, RAYON = 0.25, MAR = 1.3, MZ0 = 8.3, MZ1 = 11.6;
export interface Boite { x0: number; z0: number; x1: number; z1: number }
export type Lieu = PieceM | "couloir" | "hall";
export interface Salle extends Boite { i: number; k: Lieu; e: Etage }
/** A way through a wall. `axe` 0: the wall runs along x. `b` -1: it gives on the street. */
export interface Porte { i: number; x: number; z: number; axe: 0 | 1; e: Etage; a: number; b: number; l: number; /** A leaf, or just a hole. */ battant: boolean; /** -1 to 1: how far, and which way. */ o: number; veut: number }
export interface Fenetre { x: number; z: number; e: Etage; s: number; /** Towards the room. */ a: number }
export type Geste = "tiroir" | "gauche" | "droite" | "haut" | "bas" | "rideau";
export interface Meuble { i: number; m: string; x: number; y: number; z: number; e: Etage; a: number; s: number; w: number; d: number; h: number; /** Which one it is among those that open, or -1. */ c: number; ech: number }
/** A piece of furniture that opens: one or several places in it. */
export interface Contenant { i: number; m: string; meuble: number; s: number; e: Etage; x: number; z: number; a: number; /** Where one stands. */ px: number; pz: number; cases: Case[] }
export interface Case { geste: Geste; /** Middle of what is inside, once open. */ x: number; y: number; z: number; o: number; /** Pulls it still resists. */ dur: number; vu: boolean }
export interface PlanM { salles: Salle[]; portes: Porte[]; fenetres: Fenetre[]; meubles: Meuble[]; contenants: Contenant[]; murs: [Boite[], Boite[]]; solides: [Boite[], Boite[]]; trappe: { x: number; z: number }; escalier: Boite; /** Side the staircase leans on. */ cote: 1 | -1; hall: number; hautHall: number; entree: Porte; grille: [Uint8Array, Uint8Array]; graine: number }

/** Width, depth, height, and what opens: how, then where the inside is (in the axes of the thing). */
type Fiche = [number, number, number, [Geste, number, number, number][]?];
const T: Geste = "tiroir", G: Geste = "gauche", D: Geste = "droite", H: Geste = "haut", B: Geste = "bas";
export const FICHES: Record<string, Fiche> = {
  commode: [1.06, 0.6, 0.93, [[T, 0, 0.2, 0.42], [T, 0, 0.44, 0.42], [T, 0, 0.68, 0.42]]], frigo: [0.78, 0.72, 1.9, [[D, 0, 0.88, 0.05]]], armoire: [1.38, 0.7, 2.25, [[G, -0.3, 0.14, 0.02], [D, 0.3, 0.14, 0.02]]], buffet: [1.56, 0.58, 0.93, [[G, -0.35, 0.14, 0.02], [D, 0.35, 0.14, 0.02]]], evier: [1.34, 0.68, 1.28, [[G, -0.3, 0.1, 0.02], [D, 0.3, 0.1, 0.02]]], four: [0.68, 0.66, 1.12, [[B, 0, 0.42, 0]]],
  coffre: [1, 0.56, 0.58, [[H, 0, 0.1, 0]]], congelo: [1.2, 0.72, 0.9, [[H, 0, 0.42, 0]]], laveuse: [0.68, 0.66, 0.92, [[G, 0, 0.36, 0.06]]], etabli: [1.66, 0.66, 1.03, [[T, 0.3, 0.66, 0.42]]], bureau: [1.54, 0.78, 1.2, [[T, 0.46, 0.14, 0.42], [T, 0.46, 0.35, 0.42], [T, 0.46, 0.56, 0.42]]], chevet: [0.56, 0.5, 0.95, [[T, 0, 0.19, 0.36], [T, 0, 0.39, 0.36]]], lit: [1.6, 2.24, 1.25, [[H, 0, 0.02, 0.95]]], petitlit: [1.06, 2.04, 0.95, [[H, 0, 0.02, 0.86]]],
  baignoire: [1.86, 0.94, 2.05, [["rideau", -0.1, 0.32, 0]]], pharmacie: [0.52, 0.18, 0, [[G, 0, 1.3, 0]]], comptoir: [1.9, 0.72, 1.4, [[G, -0.4, 0.1, 0.02], [D, 0.4, 0.1, 0.02]]], poubelle: [0.44, 0.46, 0.7, [[H, 0, 0.3, 0]]], horloge: [0.58, 0.38, 1.95, [[G, 0, 0.18, 0]]], malle: [0.9, 0.52, 0.5, [[H, 0, 0.08, 0]]], bac: [0.9, 0.56, 0.5, [[H, 0, 0.13, 0]]], canape: [2.04, 0.92, 0.95, [[H, -0.38, 0.35, 0.08], [H, 0.38, 0.35, 0.08]]], meubletele: [1.24, 0.52, 1.5, [[G, -0.29, 0.14, 0.02], [D, 0.29, 0.14, 0.02]]], voiture: [1.76, 3.72, 1.5, [[H, 0, 0.92, -1.32]]],
  etagere: [1.06, 0.38, 1.9], table: [1.44, 0.88, 0.8], chaise: [0.46, 0.5, 0.95], bascule: [0.7, 1.02, 1.3], plante: [0.6, 0.6, 1.3], lampadaire: [0.48, 0.48, 1.7], toilettes: [0.44, 0.68, 0.8], lavabo: [0.66, 0.52, 1], velo: [0.56, 1.72, 1], pneus: [0.74, 0.74, 0.8], echellebois: [0.5, 0.52, 2.1], cheval: [0.42, 1.16, 1.1], cubes: [0.8, 0.56, 0], tabouret: [0.38, 0.38, 0.8], ronde: [0.88, 0.88, 0.95], fauteuil: [0.88, 0.84, 1], radiateur: [0.94, 0.16, 0.75], outils: [1.34, 0.08, 0], corde: [2.24, 0.1, 0], tapis: [2.3, 1.56, 0], banquette: [1.56, 0.5, 0.85], seau: [0.36, 0.36, 0.4], telephone: [0.3, 0.3, 0],
};
/** What stands in each room: against a wall, in the middle (`*`), on the wall (`+`), under one's feet (`_`). `?`: not always. */
const MEUBLES: Record<Lieu, string> = {
  salon: "canape meubletele buffet horloge? commode coffre? etagere fauteuil lampadaire plante *ronde _tapis", cuisine: "frigo evier four buffet poubelle congelo? *table chaise chaise radiateur", garage: "voiture etabli malle congelo poubelle coffre? +outils velo pneus echellebois?", buanderie: "laveuse laveuse evier armoire congelo bac? +corde seau radiateur", veranda: "bac bac coffre commode malle? *ronde chaise plante plante plante banquette _tapis",
  chambre: "lit chevet chevet armoire commode coffre? radiateur lampadaire _tapis", enfant: "petitlit coffre commode armoire? chevet cheval cubes _tapis", bain: "baignoire +pharmacie laveuse? commode poubelle toilettes lavabo seau?", bureau: "bureau etagere etagere malle buffet horloge? fauteuil plante _tapis", bar: "comptoir frigo buffet canape? coffre? tabouret tabouret *ronde lampadaire etagere", couloir: "commode? chevet radiateur plante?", hall: "commode horloge? coffre? malle? plante? lampadaire",
};
export const nomLieu: Record<Lieu, string> = { salon: "le salon", cuisine: "la cuisine", garage: "le garage", buanderie: "la buanderie", veranda: "la véranda", chambre: "la chambre", enfant: "la chambre du petit", bain: "la salle de bains", bureau: "le bureau", bar: "le bar", couloir: "le couloir", hall: "l’entrée" };
const BAS: PieceM[] = ["salon", "cuisine", "garage", "buanderie", "veranda"];
const croise = (a: Boite, b: Boite, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
const melange = <X>(l: readonly X[], h: Hasard) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = floor(h() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** How high the ground is, on the staircase. */
export const hauteur = (p: PlanM, x: number, z: number, e: Etage) => { const s = p.escalier; return x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 ? ETAGE * clamp((s.z1 - z) / (s.z1 - s.z0)) : e * ETAGE; };
export const salleDe = (p: PlanM, x: number, z: number, e: Etage) => { for (const s of p.salles) if (s.e === e && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s.i; return -1; };
/** From the axes of a thing to those of the house. */
export const versMonde = (m: { x: number; z: number; a: number }, x: number, z: number): [number, number] => { const c = Math.cos(m.a), s = Math.sin(m.a); return [m.x + c * x + s * z, m.z - s * x + c * z]; };

export function maison(h: Hasard = Math.random): PlanM {
  for (let essai = 0; ; essai++) { const p = dresse(h); if (p) return p; if (essai > 60) throw new Error("maison"); }
}
function dresse(h: Hasard): PlanM | null {
  const r = (a: number, b: number) => a + (b - a) * h(), quoi = <X>(l: readonly X[]) => l[min(l.length - 1, floor(h() * l.length))], salles: Salle[] = [], portes: Porte[] = [], fenetres: Fenetre[] = [], HL = 5.4, hx = quoi([0, 7.3, 14.6]), cote = (hx === 0 ? 1 : hx > 10 ? -1 : quoi([1, -1])) as 1 | -1, sud = [0, 7.3, 14.6].filter((x) => x !== hx && true).map((x) => x), bords = hx === 0 ? [[5.4, 12.7], [12.7, 20]] : hx > 10 ? [[0, 7.3], [7.3, 14.6]] : [[0, 7.3], [12.7, 20]]; void sud;
  // Two floors on the same walls to the south, not to the north.
  for (const e of [0, 1] as const) {
    const noms = melange(e ? PIECES.filter((k) => !BAS.includes(k)) : BAS, h), gros = noms.filter((k) => ["garage", "salon", "bar", "chambre"].includes(k)).slice(0, 2), nord = noms.filter((k) => !gros.includes(k)), a = r(5.8, 7.4), b = 20 - r(5.8, 7.4), x = [0, a, b, 20];
    for (let i = 0; i < 3; i++) salles.push({ i: salles.length, k: nord[i], e, x0: x[i], x1: x[i + 1], z0: 0, z1: Z0 }); bords.forEach(([x0, x1], i) => salles.push({ i: salles.length, k: gros[i], e, x0, x1, z0: Z1, z1: LZ })); salles.push({ i: salles.length, k: "couloir", e, x0: 0, x1: LX, z0: Z0, z1: Z1 }), salles.push({ i: salles.length, k: "hall", e, x0: hx, x1: hx + HL, z0: Z1, z1: LZ });
  }
  const H0 = 6, H1 = 13, C = (e: number) => 5 + 7 * e, esc: Boite = cote > 0 ? { x0: hx + HL - MAR, x1: hx + HL, z0: MZ0, z1: MZ1 } : { x0: hx, x1: hx + MAR, z0: MZ0, z1: MZ1 }, trappe = { x: cote > 0 ? hx + 1.75 : hx + HL - 1.75, z: 10.1 }, perce = (x: number, z: number, axe: 0 | 1, e: Etage, a: number, b: number, l = LP, battant = true) => portes.push({ i: portes.length, x, z, axe, e, a, b, l, battant, o: 0, veut: 0 });
  for (const e of [0, 1] as const) {
    const s = (i: number) => salles[i + 7 * e]; for (const i of [0, 1, 2]) perce(r(s(i).x0 + 1, s(i).x1 - 1), Z0, 0, e, s(i).i, C(e)); for (const i of [3, 4]) perce(r(s(i).x0 + 1.1, s(i).x1 - 1.1), Z1, 0, e, s(i).i, C(e)); { const q = s(6), a = cote > 0 ? q.x0 + 0.3 : esc.x1, b = cote > 0 ? (e ? q.x1 - 0.1 : esc.x0) : q.x1 - 0.3; const x0 = e ? q.x0 + 0.25 : a, x1 = e ? q.x1 - 0.25 : b; perce((x0 + x1) / 2, Z1, 0, e, q.i, C(e), x1 - x0, false); }
    // Doors between neighbours: a way round, when somebody stands in the corridor.
    const v = melange([[0, 1], [1, 2]], h); v.forEach(([i], n) => (n === 0 || h() < 0.55) && perce(s(i).x1, r(1, Z0 - 1), 1, e, s(i).i, s(i + 1).i)); if (hx !== 7.3) h() < 0.7 && perce(s(3).x1, r(Z1 + 1.1, LZ - 1.1), 1, e, s(3).i, s(4).i); if (!e || h() < 0.5) { const g = cote > 0 ? hx : hx + HL, i = [3, 4].find((q) => abs(s(q).x0 - g) < 0.01 || abs(s(q).x1 - g) < 0.01); if (i !== undefined && h() < 0.75) perce(g, r(Z1 + 1, 8.9), 1, e, s(i).i, s(6).i); }
    for (const i of [0, 1, 2]) fenetres.push({ x: r(s(i).x0 + 1.5, s(i).x1 - 1.5), z: 0, e, s: s(i).i, a: 0 }); for (const i of [3, 4]) for (const u of [0.27, 0.73]) fenetres.push({ x: s(i).x0 + (s(i).x1 - s(i).x0) * u, z: LZ, e, s: s(i).i, a: PI }); fenetres.push({ x: 0, z: (Z0 + Z1) / 2, e, s: C(e), a: PI / 2 }, { x: LX, z: (Z0 + Z1) / 2, e, s: C(e), a: -PI / 2 }); if (e) fenetres.push({ x: trappe.x, z: LZ, e, s: H1, a: PI });
  }
  perce(trappe.x, LZ, 0, 0, H0, -1, 1.0); const entree = portes[portes.length - 1];
  // --- Walls, with holes in them ------------------------------------------------------------------------------------------------------
  const murs: [Boite[], Boite[]] = [[], []], E = 0.06;
  for (const e of [0, 1] as const) {
    const s = (i: number) => salles[i + 7 * e], droit = (axe: 0 | 1, c: number, a: number, b: number) => { let de = a; for (const p of portes.filter((q) => q.e === e && q.axe === axe && abs((axe ? q.x : q.z) - c) < 0.01 && q.b >= 0).map((q) => (axe ? q.z : q.x) - q.l / 2 + 0 * q.i).sort((q, w) => q - w)) { const q = portes.find((w) => w.e === e && w.axe === axe && abs((axe ? w.x : w.z) - c) < 0.01 && abs((axe ? w.z : w.x) - w.l / 2 - p) < 1e-6)!; if (p < a || p > b) continue; murs[e].push(axe ? { x0: c - E, x1: c + E, z0: de, z1: p } : { x0: de, x1: p, z0: c - E, z1: c + E }), (de = p + q.l); } murs[e].push(axe ? { x0: c - E, x1: c + E, z0: de, z1: b } : { x0: de, x1: b, z0: c - E, z1: c + E }); };
    droit(0, 0, 0, LX), droit(0, LZ, 0, LX), droit(1, 0, 0, LZ), droit(1, LX, 0, LZ), droit(0, Z0, 0, LX), droit(0, Z1, 0, LX), droit(1, s(0).x1, 0, Z0), droit(1, s(1).x1, 0, Z0); for (const x of new Set([s(3).x0, s(3).x1, s(4).x0, s(4).x1])) if (x > 0 && x < LX) droit(1, x, Z1, LZ);
    const bx = cote > 0 ? esc.x0 : esc.x1; murs[e].push({ x0: bx - 0.05, x1: bx + 0.05, z0: MZ0, z1: MZ1 }); murs[e].push(e ? { x0: esc.x0, x1: esc.x1, z0: MZ1, z1: MZ1 + 0.1 } : { x0: esc.x0, x1: esc.x1, z0: MZ0, z1: MZ0 + 0.12 });
  }
  // --- Furniture --------------------------------------------------------------------------------------------------------------------
  const meubles: Meuble[] = [], contenants: Contenant[] = [], solides: [Boite[], Boite[]] = [[...murs[0]], [...murs[1]]], libre: { b: Boite; e: Etage }[] = [], pris: { b: Boite; e: Etage; h: number }[] = [];
  for (const p of portes) { const l = p.l / 2 + 0.1, d = p.battant ? 1.0 : 0.7; libre.push({ e: p.e, b: p.axe ? { x0: p.x - d, x1: p.x + d, z0: p.z - l, z1: p.z + l } : { x0: p.x - l, x1: p.x + l, z0: p.z - d, z1: p.z + d } }); }
  libre.push({ e: 0, b: { x0: trappe.x - 1.45, x1: trappe.x + 1.45, z0: trappe.z - 1.45, z1: LZ } }, { e: 0, b: { x0: esc.x0 - 1, x1: esc.x1 + 1, z0: MZ1 - 0.6, z1: LZ } }, { e: 0, b: esc }, { e: 1, b: { x0: esc.x0 - 0.1, x1: esc.x1 + 0.1, z0: Z1, z1: MZ1 + 0.1 } });
  const pose = (m: string, s: Salle, ou: string): boolean => {
    const [w, d, ht, cases] = FICHES[m], inverse = m === "voiture"; for (let n = 0; n < 90; n++) {
      let x: number, z: number, a: number; const g = ou === "+" ? 0.07 : 0.1;
      if (ou === "*" || ou === "_") (x = r(s.x0 + 1.3, s.x1 - 1.3)), (z = s.z1 - s.z0 < 3 ? (s.z0 + s.z1) / 2 : r(s.z0 + 1.3, s.z1 - 1.3)), (a = quoi([0, PI / 2]));
      else { const c = floor(h() * 4), L = c < 2 ? s.x1 - s.x0 : s.z1 - s.z0; if (L < w + 0.3 || (c < 2 ? s.z1 - s.z0 : s.x1 - s.x0) < d + 0.9) continue; let u = r(w / 2 + 0.12, L - w / 2 - 0.12); if (h() < 0.4) u = h() < 0.5 ? w / 2 + 0.12 : L - w / 2 - 0.12; const q = d / 2 + g; (x = c < 2 ? s.x0 + u : c === 2 ? s.x0 + q : s.x1 - q), (z = c === 0 ? s.z0 + q : c === 1 ? s.z1 - q : s.z0 + u), (a = [0, PI, PI / 2, -PI / 2][c] + (inverse ? PI : 0)); }
      const cote_ = abs(Math.sin(a)) > 0.5, W = cote_ ? d : w, Q = cote_ ? w : d, b: Boite = { x0: x - W / 2, x1: x + W / 2, z0: z - Q / 2, z1: z + Q / 2 }; if (b.x0 < s.x0 + 0.05 || b.x1 > s.x1 - 0.05 || b.z0 < s.z0 + 0.05 || b.z1 > s.z1 - 0.05) continue;
      if (ou === "_") { meubles.push({ i: meubles.length, m, x, y: s.e * ETAGE, z, e: s.e, a, s: s.i, w, d, h: 0, c: -1, ech: 1 }); return true; }
      if (libre.some((q) => q.e === s.e && croise(q.b, b)) || pris.some((q) => q.e === s.e && croise(q.b, b, 0.02) && !(ou === "+" && !cases && q.h < 1.15))) continue; if (ht > 1.15 || ou === "+") if (fenetres.some((f) => f.s === s.i && hypot(f.x - x, f.z - z) < 0.75 + w / 2)) continue; if (ou === "*" && pris.some((q) => q.e === s.e && croise(q.b, b, 0.72))) continue;
      // Room to stand in front of what opens.
      const se = inverse ? -1 : 1, [px, pz] = versMonde({ x, z, a }, 0, se * (d / 2 + 0.42)), dv: Boite = { x0: px - 0.34, x1: px + 0.34, z0: pz - 0.34, z1: pz + 0.34 }; if (cases && (pris.some((q) => q.e === s.e && q.h > 0 && croise(q.b, dv)) || dv.x0 < s.x0 || dv.x1 > s.x1 || dv.z0 < s.z0 || dv.z1 > s.z1)) continue;
      const i = meubles.length, c = cases ? contenants.length : -1; meubles.push({ i, m, x, y: s.e * ETAGE, z, e: s.e, a, s: s.i, w, d, h: ht, c, ech: 1 }); if (ht > 0 || m === "pharmacie") pris.push({ b, e: s.e, h: ht || 0.01 }); if (ht > 0) solides[s.e].push(b);
      if (cases) { pris.push({ b: dv, e: s.e, h: 0.01 }), contenants.push({ i: c, m, meuble: i, s: s.i, e: s.e, x, z, a, px, pz, cases: cases.map(([geste, cx, cy, cz]) => { const [mx, mz] = versMonde({ x, z, a }, cx, cz); return { geste, x: mx, y: s.e * ETAGE + cy, z: mz, o: 0, dur: 0, vu: false }; }) }); } return true;
    } return false;
  };
  for (const s of salles) for (const q of MEUBLES[s.k].split(" ")) { if (q.endsWith("?") && h() < 0.5) continue; const m = q.replace("?", ""), ou = "*+_".includes(m[0]) ? m[0] : ""; if (s.k === "couloir") { pose(m, s, ou), m === "chevet" && pose(m, s, ou); continue; } pose(ou ? m.slice(1) : m, s, ou); }
  const p: PlanM = { salles, portes, fenetres, meubles, contenants, murs, solides, trappe, escalier: esc, cote, hall: H0, hautHall: H1, entree, grille: [new Uint8Array(0), new Uint8Array(0)], graine: h() };
  p.grille = [grille(p, 0), grille(p, 1)];
  // Everything must be within reach, or it is only there to look nice.
  const vu = flot(p, trappe.x + 1.0 * -cote * -1, trappe.z, 0), acces = (x: number, z: number, e: Etage) => { for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if ((vu[cellule(x + i * PAS, z + j * PAS, e)] ?? -1) >= 0) return true; return false; };
  if (salles.some((s) => { for (let z = s.z0 + 0.4; z < s.z1; z += 0.4) for (let x = s.x0 + 0.4; x < s.x1; x += 0.4) if (acces(x, z, s.e)) return false; return true; })) return null; const bons = contenants.filter((c) => acces(c.px, c.pz, c.e)); if (bons.length < 38 || bons.reduce((n, c) => n + c.cases.length, 0) < 62) return null; for (const m of meubles) m.c = -1; bons.forEach((c, i) => ((c.i = i), (meubles[c.meuble].c = i))); p.contenants = bons; return p;
}

// --- Getting about -----------------------------------------------------------------------------------------------------------------------
export const PAS = 0.2, NX = floor(LX / PAS), NZ = floor(LZ / PAS), NC = NX * NZ;
export const cellule = (x: number, z: number, e: Etage) => { const i = floor(x / PAS), j = floor(z / PAS); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : e * NC + j * NX + i; };
function grille(p: PlanM, e: Etage) { const g = new Uint8Array(NC).fill(1); for (const b of p.solides[e]) { const m = RAYON - 0.03; for (let j = max(0, floor((b.z0 - m) / PAS)); j <= min(NZ - 1, floor((b.z1 + m) / PAS)); j++) for (let i = max(0, floor((b.x0 - m) / PAS)); i <= min(NX - 1, floor((b.x1 + m) / PAS)); i++) { const x = (i + 0.5) * PAS, z = (j + 0.5) * PAS, dx = max(b.x0 - x, 0, x - b.x1), dz = max(b.z0 - z, 0, z - b.z1); if (dx * dx + dz * dz < m * m) g[j * NX + i] = 0; } } return g; }
const milieuZ = (MZ0 + MZ1) / 2;
/** How far every place is from there, on foot. -1: no way. */
export function flot(p: PlanM, x: number, z: number, e: Etage, stop = Infinity): Int16Array {
  const d = new Int16Array(NC * 2).fill(-1), f = new Int32Array(NC * 2); let a = 0, b = 0, c = cellule(x, z, e); const ok = (k: number) => p.grille[k >= NC ? 1 : 0][k % NC] === 1; if (c < 0) return d;
  if (!ok(c)) { let m = 99; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const q = cellule(x + i * PAS, z + j * PAS, e); if (q >= 0 && ok(q) && i * i + j * j < m) (m = i * i + j * j), (c = q); } if (m === 99) return d; } (d[c] = 0), (f[b++] = c); const s = p.escalier, jm = floor(milieuZ / PAS);
  while (a < b) { const k = f[a++], n = d[k]; if (n >= stop) break; const E = k >= NC ? 1 : 0, q = k % NC, i = q % NX, j = floor(q / NX), va = (ni: number, nj: number, nE: number) => { if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) return; const w = nE * NC + nj * NX + ni; if (d[w] >= 0 || !ok(w)) return; const X = (ni + 0.5) * PAS; if (X > s.x0 && X < s.x1) { const Z = (nj + 0.5) * PAS; if (Z > s.z0 && Z < s.z1 && (nE === 1) !== (nj < jm)) return; } (d[w] = n + 1), (f[b++] = w); }; va(i + 1, j, E), va(i - 1, j, E), va(i, j + 1, E), va(i, j - 1, E); const X = (i + 0.5) * PAS; if (X > s.x0 && X < s.x1 && (E ? j === jm - 1 : j === jm)) va(i, E ? jm : jm - 1, 1 - E); }
  return d;
}
/** Which way, to get closer. */
export function pente(p: PlanM, d: Int16Array, x: number, z: number, e: Etage): [number, number] {
  const k = cellule(x, z, e); if (k < 0) return [0, 0]; const s = p.escalier, dans = x > s.x0 && x < s.x1 && z > s.z0 - 0.3 && z < s.z1 + 0.3; let m = d[k] < 0 ? 32000 : d[k], bx = 0, bz = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { if (!i && !j) continue; let q = cellule(x + i * PAS, z + j * PAS, e); if (q < 0) continue; let v = d[q]; if (dans && v < 0) (q = cellule(x + i * PAS, z + j * PAS, (1 - e) as Etage)), (v = d[q]); if (v < 0) continue; const w = v + 0.3 * hypot(i, j); if (w < m && !(max(abs(i), abs(j)) === 2 && barre(p, x, z, x + i * PAS, z + j * PAS, e, 0.2))) (m = w), (bx = i), (bz = j); } const n = hypot(bx, bz) || 1; return [bx / n, bz / n];
}
/** Something solid between those two points. `m`: how thick the look is. */
export function barre(p: PlanM, x0: number, z0: number, x1: number, z1: number, e: Etage, m = 0, murs = false): boolean { for (const b of (murs ? p.murs : p.solides)[e]) { let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0; let ok = true; for (const [o, d, a, c] of [[x0, dx, b.x0 - m, b.x1 + m], [z0, dz, b.z0 - m, b.z1 + m]]) { if (abs(d) < 1e-9) { if (o < a || o > c) { ok = false; break; } continue; } const u = (a - o) / d, w = (c - o) / d; (t0 = max(t0, min(u, w))), (t1 = min(t1, max(u, w))); if (t0 > t1) { ok = false; break; } } if (ok) return true; } return false; }
/** One step, sliding along whatever is in the way. Returns the new place. */
export function glisse(p: PlanM, x: number, z: number, e: Etage, dx: number, dz: number, r = RAYON): { x: number; z: number; e: Etage; cogne: boolean } {
  const n = max(1, Math.ceil(hypot(dx, dz) / 0.12)); let cogne = false; for (let k = 0; k < n; k++) { (x += dx / n), (z += dz / n); const s = p.escalier; if (x > s.x0 - 0.02 && x < s.x1 + 0.02 && z > s.z0 && z < s.z1) e = z < milieuZ ? 1 : 0;
    for (const b of p.solides[e]) { const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1), ex = x - cx, ez = z - cz, q = ex * ex + ez * ez; if (q >= r * r) continue; cogne = true; if (q > 1e-8) { const l = sqrt(q), w = (r - l) / l; (x += ex * w), (z += ez * w); } else { const g = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], i = g.indexOf(min(...g)); if (i === 0) x = b.x0 - r; else if (i === 1) x = b.x1 + r; else if (i === 2) z = b.z0 - r; else z = b.z1 + r; } }
    for (const q of p.portes) { if (q.e !== e || q.b >= 0) continue; if (!q.axe && z > q.z - r) z = q.z - r; } } return { x, z, e, cogne };
}
