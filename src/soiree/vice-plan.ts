// Houses for sale: rooms, doors, what stands against the walls, and how one walks in them. Metres, seen from above: x to the right, z towards the street.
export type Genre = "couloir" | "hall" | "salon" | "cuisine" | "manger" | "chambre" | "bains" | "bureau" | "linge" | "debarras";
export type Meuble =
  | "lit" | "chevet" | "armoire" | "fauteuil" | "canape" | "table" | "ronde" | "chaise" | "bureau" | "piano" | "baignoire" | "lavabo" | "plan" | "cuisiniere" | "etagere" | "chaudiere" | "tonneau" | "caisse" | "plante" | "radiateur"
  | "glace" | "tableau" | "horloge" | "valise" | "lave" | "tapis" | "frigo" | "tele" | "wc" | "basse" | "lampadaire" | "drap" | "roulant" | "statue" | "coffre" | "radio" | "phono" | "telephone" | "lustre" | "applique";
export interface Salle { id: number; k: Genre; x0: number; z0: number; x1: number; z1: number }
/** `axe`: 0 when the wall runs along x, 1 along z. `b`: -1 for the street. */
export interface Porte { id: number; a: number; b: number; x: number; z: number; axe: 0 | 1; ouverte: number; veut: number; /** Nobody opens it, for now. */ verrou: number; sel: number }
export interface Pose { m: Meuble; x: number; z: number; /** Where it looks, radians: 0 towards the street. */ a: number; s: number; y: number }
export interface Fenetre { x: number; z: number; axe: 0 | 1; /** Which way is the outside. */ s: 1 | -1; salle: number }
export interface Boite { x0: number; z0: number; x1: number; z1: number; /** How high: the eye passes above what is low. */ h: number }
export interface Plan { L: number; P: number; salles: Salle[]; portes: Porte[]; poses: Pose[]; fenetres: Fenetre[]; murs: Boite[]; solides: Boite[]; entree: { x: number; z: number; a: number }; seuil: number }
export type Point = { x: number; z: number };
export const HAUT = 2.62, LARGE = 0.92, HP = 2.08, EP = 0.07;

/** Width, depth, height; `mur`: its back to a wall; `plat`: hangs, or is walked on. */
export const TAILLES: Record<Meuble, { l: number; p: number; h: number; plat?: boolean }> = {
  lit: { l: 1.62, p: 2.14, h: 1.15 }, chevet: { l: 0.5, p: 0.42, h: 0.6 }, armoire: { l: 1.24, p: 0.62, h: 2.06 }, fauteuil: { l: 0.92, p: 0.92, h: 1 }, canape: { l: 2, p: 0.94, h: 0.92 }, table: { l: 1.9, p: 0.95, h: 0.78 }, ronde: { l: 1.1, p: 1.1, h: 0.76 }, chaise: { l: 0.5, p: 0.52, h: 1 },
  bureau: { l: 1.5, p: 0.75, h: 0.8 }, piano: { l: 1.5, p: 0.68, h: 1.3 }, baignoire: { l: 1.72, p: 0.8, h: 0.66 }, lavabo: { l: 0.66, p: 0.5, h: 0.95 }, plan: { l: 1.8, p: 0.66, h: 0.94 }, cuisiniere: { l: 0.8, p: 0.68, h: 1 }, etagere: { l: 1.2, p: 0.38, h: 2.05 }, chaudiere: { l: 0.9, p: 0.9, h: 1.9 },
  tonneau: { l: 0.62, p: 0.62, h: 0.86 }, caisse: { l: 0.7, p: 0.6, h: 0.6 }, plante: { l: 0.6, p: 0.6, h: 1.35 }, radiateur: { l: 0.9, p: 0.2, h: 0.7, plat: true }, glace: { l: 0.7, p: 0.06, h: 1, plat: true }, tableau: { l: 0.8, p: 0.05, h: 0.66, plat: true }, horloge: { l: 0.5, p: 0.36, h: 2.1 }, valise: { l: 0.66, p: 0.3, h: 0.5 },
  lave: { l: 0.62, p: 0.62, h: 0.88 }, tapis: { l: 2.4, p: 1.6, h: 0.01, plat: true }, frigo: { l: 0.68, p: 0.68, h: 1.62 }, tele: { l: 0.9, p: 0.5, h: 1.05 }, wc: { l: 0.42, p: 0.68, h: 0.86 }, basse: { l: 1.1, p: 0.6, h: 0.42 }, lampadaire: { l: 0.44, p: 0.44, h: 1.6 }, drap: { l: 1, p: 0.95, h: 1.25 }, roulant: { l: 0.66, p: 0.95, h: 0.98 },
  statue: { l: 0.5, p: 0.5, h: 1.7 }, coffre: { l: 0.6, p: 0.55, h: 0.7 }, radio: { l: 0.44, p: 0.24, h: 0.32, plat: true }, phono: { l: 0.5, p: 0.5, h: 0.62, plat: true }, telephone: { l: 0.26, p: 0.24, h: 0.16, plat: true }, lustre: { l: 0.8, p: 0.8, h: 0.6, plat: true }, applique: { l: 0.2, p: 0.2, h: 0.4, plat: true },
};
export const CACHETTES: readonly Meuble[] = ["armoire"];
/** What can carry something small, and how high. */
export const PORTE_BAS: Partial<Record<Meuble, number>> = { chevet: 0.6, table: 0.78, ronde: 0.76, bureau: 0.8, plan: 0.94, basse: 0.42, piano: 1.3, lave: 0.88, caisse: 0.6, coffre: 0.7, tele: 1.05 };
/** What stands in a room: m, against the wall; c, in the middle; h, hung on a wall at that height; p, on the ceiling. */
type Regle = [Meuble, "m" | "c" | "h" | "p" | "t", number?];
const RECETTES: Record<Genre, Regle[]> = {
  couloir: [["tapis", "t"], ["horloge", "m"], ["chevet", "m"], ["tableau", "h", 1.5], ["tableau", "h", 1.5], ["chaise", "m"], ["applique", "h", 1.8]],
  hall: [["tapis", "t"], ["armoire", "m"], ["horloge", "m"], ["statue", "m"], ["plante", "m"], ["tableau", "h", 1.55], ["glace", "h", 1.4], ["lustre", "p"]],
  salon: [["canape", "m"], ["tele", "m"], ["armoire", "m"], ["etagere", "m"], ["tapis", "t"], ["basse", "c"], ["fauteuil", "m"], ["lampadaire", "m"], ["plante", "m"], ["tableau", "h", 1.55], ["tableau", "h", 1.5], ["radiateur", "h", 0]],
  cuisine: [["plan", "m"], ["cuisiniere", "m"], ["frigo", "m"], ["ronde", "c"], ["plan", "m"], ["chaise", "c"], ["chaise", "m"], ["tableau", "h", 1.6], ["radiateur", "h", 0]],
  manger: [["table", "c"], ["armoire", "m"], ["chaise", "c"], ["chaise", "c"], ["horloge", "m"], ["chaise", "m"], ["plante", "m"], ["tableau", "h", 1.55], ["tableau", "h", 1.55], ["lustre", "p"]],
  chambre: [["lit", "m"], ["armoire", "m"], ["chevet", "m"], ["chaise", "m"], ["tapis", "t"], ["glace", "h", 1.35], ["tableau", "h", 1.6], ["valise", "m"], ["radiateur", "h", 0]],
  bains: [["baignoire", "m"], ["lavabo", "m"], ["wc", "m"], ["glace", "h", 1.5], ["lave", "m"], ["radiateur", "h", 0]],
  bureau: [["bureau", "m"], ["armoire", "m"], ["etagere", "m"], ["fauteuil", "m"], ["coffre", "m"], ["tapis", "t"], ["etagere", "m"], ["tableau", "h", 1.6], ["phono", "h", -1]],
  linge: [["chaudiere", "m"], ["lave", "m"], ["armoire", "m"], ["lave", "m"], ["etagere", "m"], ["caisse", "m"], ["drap", "m"]],
  debarras: [["armoire", "m"], ["caisse", "m"], ["drap", "m"], ["roulant", "m"], ["caisse", "m"], ["tonneau", "m"], ["valise", "m"], ["drap", "m"], ["statue", "m"]],
};
export type Maison = "pavillon" | "appartement" | "ferme" | "clinique" | "manoir";
export const MAISONS: readonly Maison[] = ["pavillon", "appartement", "ferme", "clinique", "manoir"];
type Trace = { L: number; P: number; s: [Genre, number, number, number, number][]; /** From, to, where, along x (0) or z (1). */ p: [number, number, number, number, 0 | 1][] };
const TRACES: Record<Maison, Trace> = {
  pavillon: { L: 12, P: 9.4, s: [["couloir", 5, 0, 6.6, 9.4], ["salon", 0, 4.4, 5, 9.4], ["cuisine", 0, 0, 5, 4.4], ["chambre", 6.6, 5.6, 12, 9.4], ["bains", 6.6, 3.2, 9.6, 5.6], ["linge", 9.6, 3.2, 12, 5.6], ["chambre", 6.6, 0, 12, 3.2]],
    p: [[0, -1, 5.8, 9.4, 0], [0, 1, 5, 7.6, 1], [0, 2, 5, 2.2, 1], [1, 2, 1.4, 4.4, 0], [0, 3, 6.6, 7.1, 1], [0, 4, 6.6, 4.5, 1], [4, 5, 9.6, 4.5, 1], [0, 6, 6.6, 1.5, 1], [3, 5, 11.1, 5.6, 0]] },
  appartement: { L: 15, P: 10, s: [["couloir", 0, 4.2, 15, 5.8], ["salon", 0, 0, 5, 4.2], ["manger", 5, 0, 9, 4.2], ["cuisine", 9, 0, 12.2, 4.2], ["linge", 12.2, 0, 15, 4.2], ["bureau", 0, 5.8, 4, 10], ["chambre", 4, 5.8, 8.6, 10], ["bains", 8.6, 5.8, 11.2, 10], ["chambre", 11.2, 5.8, 15, 10]],
    p: [[0, -1, 0, 5, 1], [0, 1, 2.5, 4.2, 0], [0, 2, 7, 4.2, 0], [0, 3, 10.6, 4.2, 0], [1, 2, 5, 1.4, 1], [2, 3, 9, 1.4, 1], [3, 4, 12.2, 3, 1], [0, 4, 14, 4.2, 0], [0, 5, 2, 5.8, 0], [0, 6, 6.6, 5.8, 0], [0, 7, 9.9, 5.8, 0], [0, 8, 13.1, 5.8, 0], [6, 7, 8.6, 8.8, 1]] },
  ferme: { L: 14, P: 11, s: [["couloir", 6.2, 3.4, 7.8, 11], ["manger", 0, 5.4, 6.2, 11], ["cuisine", 0, 0, 4, 5.4], ["debarras", 4, 3.4, 6.2, 5.4], ["bureau", 4, 0, 9, 3.4], ["salon", 9, 0, 14, 3.4], ["bains", 7.8, 3.4, 11, 6.8], ["linge", 11, 3.4, 14, 6.8], ["chambre", 7.8, 6.8, 14, 11]],
    p: [[0, -1, 7, 11, 0], [0, 1, 6.2, 8.8, 1], [1, 2, 1.4, 5.4, 0], [2, 4, 4, 1.4, 1], [0, 3, 6.2, 4.4, 1], [0, 4, 7, 3.4, 0], [4, 5, 9, 1.4, 1], [5, 7, 12.8, 3.4, 0], [0, 6, 7.8, 5, 1], [6, 7, 11, 5.6, 1], [0, 8, 7.8, 9.4, 1], [7, 8, 12.9, 6.8, 0]] },
  clinique: { L: 18, P: 9.8, s: [["couloir", 0, 4, 18, 5.8], ["bureau", 0, 0, 4, 4], ["chambre", 4, 0, 7.6, 4], ["chambre", 7.6, 0, 11.2, 4], ["bains", 11.2, 0, 14, 4], ["linge", 14, 0, 18, 4], ["manger", 0, 5.8, 5.4, 9.8], ["cuisine", 5.4, 5.8, 9.2, 9.8], ["chambre", 9.2, 5.8, 13, 9.8], ["debarras", 13, 5.8, 18, 9.8]],
    p: [[0, -1, 0, 4.9, 1], [0, 1, 2.4, 4, 0], [0, 2, 6, 4, 0], [0, 3, 9.6, 4, 0], [0, 4, 12.6, 4, 0], [0, 5, 16, 4, 0], [2, 3, 7.6, 3.2, 1], [4, 5, 14, 1, 1], [0, 6, 3, 5.8, 0], [6, 7, 5.4, 8.8, 1], [0, 7, 7.4, 5.8, 0], [0, 8, 11.2, 5.8, 0], [0, 9, 15.6, 5.8, 0], [8, 9, 13, 8.8, 1]] },
  manoir: { L: 18, P: 13, s: [["hall", 7, 6, 11, 13], ["couloir", 0, 4.5, 18, 6], ["salon", 0, 6, 7, 13], ["manger", 11, 6, 18, 9.6], ["cuisine", 11, 9.6, 18, 13], ["bureau", 0, 0, 5, 4.5], ["chambre", 5, 0, 9.4, 4.5], ["bains", 9.4, 0, 12.6, 4.5], ["chambre", 12.6, 0, 18, 4.5]],
    p: [[0, -1, 9, 13, 0], [0, 1, 9, 6, 0], [0, 2, 7, 10.4, 1], [1, 2, 2, 6, 0], [0, 3, 11, 7.6, 1], [0, 4, 11, 11.4, 1], [3, 4, 16.6, 9.6, 0], [1, 3, 16.8, 6, 0], [1, 5, 3, 4.5, 0], [1, 6, 7.4, 4.5, 0], [1, 7, 11, 4.5, 0], [1, 8, 15, 4.5, 0], [6, 7, 9.4, 1, 1], [7, 8, 12.6, 3.6, 1]] },
};
/** The same numbers in the same order for the same house: both telephones and the wall agree. */
export function tirage(graine: number) {
  let a = (graine * 0x9e3779b1) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r(), r(); return { r, i: (n: number) => Math.floor(r() * n), un: <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)], mele: <T>(l: readonly T[]): T[] => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; } };
}
const croise = (a: Boite, b: Boite, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
/** The box something fills, turned by a quarter or not. */
export const emprise = (m: Meuble, x: number, z: number, a: number, s = 1): Boite => { const t = TAILLES[m], q = Math.abs(Math.sin(a)) > 0.7, l = ((q ? t.p : t.l) * s) / 2, p = ((q ? t.l : t.p) * s) / 2; return { x0: x - l, z0: z - p, x1: x + l, z1: z + p, h: t.h * s }; };

export function dresse(quoi: Maison, graine: number): Plan {
  const T = TRACES[quoi], R = tirage(graine + 977 * MAISONS.indexOf(quoi)), flip = R.r() < 0.5, X = (x: number) => (flip ? T.L - x : x);
  const salles: Salle[] = T.s.map(([k, x0, z0, x1, z1], id) => ({ id, k, x0: Math.min(X(x0), X(x1)), z0, x1: Math.max(X(x0), X(x1)), z1 }));
  const portes: Porte[] = T.p.map(([a, b, x, z, axe], id) => ({ id, a, b, x: X(x), z, axe, ouverte: 0, veut: 0, verrou: 0, sel: 0 }));
  // Not one door is left as the last people left it.
  for (const p of portes) if (p.b >= 0 && R.r() < 0.55) p.ouverte = p.veut = 0.75 + 0.25 * R.r();
  // Walls: every side of every room, minus its doors.
  const murs: Boite[] = [], vus = new Set<string>();
  for (const s of salles) for (const [axe, c, d0, d1] of [[0, s.z0, s.x0, s.x1], [0, s.z1, s.x0, s.x1], [1, s.x0, s.z0, s.z1], [1, s.x1, s.z0, s.z1]] as const) {
    const trous = portes.filter((p) => p.axe === axe && Math.abs((axe ? p.x : p.z) - c) < 0.01).map((p) => (axe ? p.z : p.x)).filter((q) => q > d0 && q < d1).sort((a, b) => a - b); let de = d0;
    for (const q of [...trous, Infinity]) { const a = Math.min(d1, q - LARGE / 2); if (a - de > 0.02) { const cle = `${axe}.${c.toFixed(2)}.${de.toFixed(2)}.${a.toFixed(2)}`; vus.has(cle) || (vus.add(cle), murs.push(axe ? { x0: c - EP, z0: de - EP, x1: c + EP, z1: a + (q > d1 ? EP : 0), h: HAUT } : { x0: de - EP, z0: c - EP, x1: a + (q > d1 ? EP : 0), z1: c + EP, h: HAUT })); } de = q + LARGE / 2; }
  }
  // Windows on the outer walls, where there is room for them.
  const fenetres: Fenetre[] = [];
  for (const s of salles) {
    const cotes = ([[0, s.z0, s.x0, s.x1, -1], [0, s.z1, s.x0, s.x1, 1], [1, s.x0, s.z0, s.z1, -1], [1, s.x1, s.z0, s.z1, 1]] as [0 | 1, number, number, number, 1 | -1][]).filter(([axe, c]) => Math.abs(c) < 0.01 || Math.abs(c - (axe ? T.L : T.P)) < 0.01);
    let n = 0; for (const [axe, c, d0, d1, q] of cotes) { if (n > 1 || s.k === "debarras") break; const m = (d0 + d1) / 2 + (R.r() - 0.5) * 0.8; if (d1 - d0 < 1.9 || portes.some((p) => p.axe === axe && Math.abs((axe ? p.x : p.z) - c) < 0.01 && Math.abs((axe ? p.z : p.x) - m) < 1.3)) continue; fenetres.push(axe ? { x: c, z: m, axe, s: q, salle: s.id } : { x: m, z: c, axe, s: q, salle: s.id }), n++; }
  }
  // Furniture: the back to a wall, never in front of a door, and one can still walk around it.
  const poses: Pose[] = [], pris: Boite[] = [];
  const libre = portes.map((p): Boite => (p.axe ? { x0: p.x - 1.02, z0: p.z - 0.62, x1: p.x + 1.02, z1: p.z + 0.62, h: 9 } : { x0: p.x - 0.62, z0: p.z - 1.02, x1: p.x + 0.62, z1: p.z + 1.02, h: 9 }));
  for (const s of salles) {
    const dans: Boite = { x0: s.x0 + EP + 0.01, z0: s.z0 + EP + 0.01, x1: s.x1 - EP - 0.01, z1: s.z1 - EP - 0.01, h: 0 }, mw = s.x1 - s.x0, mp = s.z1 - s.z0, accroches: Boite[] = [];
    const cotes = (m: Meuble, u: number, k: number): [number, number, number] => { const t = TAILLES[m], d = t.p / 2 + EP + 0.02; return k === 0 ? [s.x0 + t.l / 2 + EP + 0.03 + u * (mw - t.l - 2 * EP - 0.06), s.z0 + d, 0] : k === 1 ? [s.x0 + t.l / 2 + EP + 0.03 + u * (mw - t.l - 2 * EP - 0.06), s.z1 - d, Math.PI] : k === 2 ? [s.x0 + d, s.z0 + t.l / 2 + EP + 0.03 + u * (mp - t.l - 2 * EP - 0.06), Math.PI / 2] : [s.x1 - d, s.z0 + t.l / 2 + EP + 0.03 + u * (mp - t.l - 2 * EP - 0.06), -Math.PI / 2]; };
    const long = s.k === "couloir";
    for (const [m, ou, y] of RECETTES[s.k]) {
      const t = TAILLES[m];
      if (ou === "p") { poses.push({ m, x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, a: R.r() * 0.4, s: 1, y: HAUT - t.h }); continue; }
      if (ou === "t") { const q = mw < mp ? Math.PI / 2 : 0, e = Math.min(1.25, (Math.min(mw, mp) - 0.5) / t.p, (Math.max(mw, mp) - 0.6) / t.l); e > 0.45 && poses.push({ m, x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, a: q + (R.r() - 0.5) * 0.08, s: e, y: 0 }); continue; }
      for (let k = 0; k < (m === "armoire" ? 90 : 34); k++) {
        let x: number, z: number, a: number;
        if (ou === "c") { const w = 0.7; x = s.x0 + w + 0.4 + R.r() * Math.max(0, mw - 2 * w - 0.8), z = s.z0 + w + 0.4 + R.r() * Math.max(0, mp - 2 * w - 0.8), a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][R.i(4)]; if (k < 10 && m !== "chaise") x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; }
        else [x, z, a] = cotes(m, R.r(), long ? (mw > mp ? R.i(2) : 2 + R.i(2)) : R.i(4));
        const b = emprise(m, x, z, a); if (b.x0 < dans.x0 - 0.02 || b.x1 > dans.x1 + 0.02 || b.z0 < dans.z0 - 0.02 || b.z1 > dans.z1 + 0.02) continue;
        if (ou === "h") {
          // Hung: not over a door, a window, or something as high as itself.
          if (y === -1) break; const w: Boite = { ...b, h: 0 }; if (portes.some((p) => croise(w, { x0: p.x - 0.62, z0: p.z - 0.62, x1: p.x + 0.62, z1: p.z + 0.62, h: 0 })) || accroches.some((q) => croise(w, q, 0.25)) || fenetres.some((f) => croise(w, { x0: f.x - 0.75, z0: f.z - 0.75, x1: f.x + 0.75, z1: f.z + 0.75, h: 0 })) || pris.some((q) => q.h > (y ? 1.05 : 0.2) && croise(w, q, 0.02))) continue;
          accroches.push(w), poses.push({ m, x, z, a, s: 1, y: y ? y - t.h / 2 : 0 }); break;
        }
        if (libre.some((q) => croise(b, q)) || pris.some((q) => croise(b, q, ou === "c" ? 0.62 : 0.05)) || (ou === "c" && pris.some((q) => croise(b, q, 0.55)))) continue;
        // Nothing tall in front of a window; and a passage stays a passage.
        if (t.h > 1.3 && fenetres.some((f) => croise(b, { x0: f.x - 0.7, z0: f.z - 0.7, x1: f.x + 0.7, z1: f.z + 0.7, h: 0 }))) continue;
        if (long && Math.min(mw, mp) - t.p < 0.95) break;
        pris.push(b), poses.push({ m, x, z, a: ou === "c" ? a + (R.r() - 0.5) * 0.2 : a, s: 1, y: 0 }); break;
      }
    }
  }
  const plan: Plan = { L: T.L, P: T.P, salles, portes, poses, fenetres, murs, solides: pris, entree: { x: 0, z: 0, a: 0 }, seuil: 0 };
  // Everything must be within reach: what shuts a room goes to the tip.
  const p0 = portes[0], dehors = p0.axe ? (Math.abs(p0.x) < 0.01 ? 1 : -1) : -1; plan.entree = p0.axe ? { x: p0.x + dehors * 1, z: p0.z, a: dehors > 0 ? Math.PI / 2 : -Math.PI / 2 } : { x: p0.x, z: p0.z - 1, a: Math.PI }, (plan.seuil = p0.id);
  for (let k = 0; k < 40; k++) {
    const g = grille(plan), d = inonde(g, plan.entree, () => true); const seul = salles.find((s) => { let n = 0; for (let z = s.z0 + 0.3; z < s.z1; z += PAS) for (let x = s.x0 + 0.3; x < s.x1; x += PAS) if (d[g.i(x, z)] < 1e9) n++; return n < 14; }) ?? portes.map((p) => (d[g.i(p.x, p.z)] < 1e9 ? null : salles[Math.max(0, p.a)])).find((x) => x);
    if (!seul) break; const q = pris.findIndex((b) => b.x0 >= seul.x0 - 0.1 && b.x1 <= seul.x1 + 0.1 && b.z0 >= seul.z0 - 0.1 && b.z1 <= seul.z1 + 0.1 && b.h !== TAILLES.armoire.h); if (q < 0) break; const b = pris[q]; pris.splice(q, 1); const i = poses.findIndex((o) => Math.abs(o.x - (b.x0 + b.x1) / 2) < 0.01 && Math.abs(o.z - (b.z0 + b.z1) / 2) < 0.01 && !TAILLES[o.m].plat); i >= 0 && poses.splice(i, 1);
  }
  return plan;
}
export const salleDe = (p: Plan, x: number, z: number): number => { for (const s of p.salles) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s.id; return -1; };
export const milieu = (s: Salle): Point => ({ x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2 });
export const voisines = (p: Plan, s: number) => p.portes.filter((q) => q.b >= 0 && (q.a === s || q.b === s)).map((q) => (q.a === s ? q.b : q.a));
/** The box of a shut door. */
export const battant = (p: Porte): Boite => (p.axe ? { x0: p.x - 0.05, z0: p.z - LARGE / 2, x1: p.x + 0.05, z1: p.z + LARGE / 2, h: HP } : { x0: p.x - LARGE / 2, z0: p.z - 0.05, x1: p.x + LARGE / 2, z1: p.z + 0.05, h: HP });
/** One step, sliding along whatever is there. */
export function bouge(p: Plan, x: number, z: number, dx: number, dz: number, r = 0.24, passe = false): Point {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12)), l = passe ? [] : [...p.murs, ...p.solides, ...p.portes.filter((q) => q.ouverte < 0.45).map(battant)];
  for (let i = 0; i < n; i++) {
    (x += dx / n), (z += dz / n);
    for (let k = 0; k < 3; k++) { let fait = true; for (const b of l) { const qx = Math.max(b.x0, Math.min(b.x1, x)), qz = Math.max(b.z0, Math.min(b.z1, z)), ex = x - qx, ez = z - qz, d = Math.hypot(ex, ez); if (d >= r) continue; fait = false; if (d > 1e-5) (x = qx + (ex / d) * r), (z = qz + (ez / d) * r); else { const c = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], m = c.indexOf(Math.min(...c)); m === 0 ? (x = b.x0 - r) : m === 1 ? (x = b.x1 + r) : m === 2 ? (z = b.z0 - r) : (z = b.z1 + r); } } if (fait) break; }
  }
  return { x: Math.max(0.2, Math.min(p.L - 0.2, x)), z: Math.max(0.2, Math.min(p.P - 0.2, z)) };
}
/** Does one see that far? What is lower than the eye does not hide. */
export function voit(p: Plan, a: Point, b: Point, oeil = 1.5): boolean {
  const dx = b.x - a.x, dz = b.z - a.z, coupe = (q: Boite) => { let t0 = 0, t1 = 1; for (const [o, d, l, h] of [[a.x, dx, q.x0, q.x1], [a.z, dz, q.z0, q.z1]]) { if (Math.abs(d) < 1e-6) { if (o < l || o > h) return false; continue; } let u = (l - o) / d, v = (h - o) / d; if (u > v) [u, v] = [v, u]; (t0 = Math.max(t0, u)), (t1 = Math.min(t1, v)); if (t0 > t1) return false; } return true; };
  for (const q of p.murs) if (coupe(q)) return false; for (const q of p.solides) if (q.h > oeil && coupe(q)) return false; for (const q of p.portes) if (q.ouverte < 0.35 && coupe(battant(q))) return false; return true;
}
// --- Finding one's way ---
export const PAS = 0.2;
export interface Grille { W: number; H: number; plein: Uint8Array; /** 1 + the door in this square. */ porte: Uint8Array; i: (x: number, z: number) => number }
export function grille(p: Plan, r = 0.22): Grille {
  const W = Math.ceil(p.L / PAS), H = Math.ceil(p.P / PAS), plein = new Uint8Array(W * H), porte = new Uint8Array(W * H), i = (x: number, z: number) => Math.max(0, Math.min(W - 1, Math.floor(x / PAS))) + W * Math.max(0, Math.min(H - 1, Math.floor(z / PAS)));
  for (let c = 0; c < W * H; c++) { const x = ((c % W) + 0.5) * PAS, z = (Math.floor(c / W) + 0.5) * PAS; for (const b of p.murs) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) plein[c] = 1; if (!plein[c]) for (const b of p.solides) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) plein[c] = 1; for (const q of p.portes) if (Math.abs(x - q.x) < (q.axe ? 0.3 : 0.24) && Math.abs(z - q.z) < (q.axe ? 0.24 : 0.3)) (plein[c] = 0), (porte[c] = q.id + 1); }
  return { W, H, plein, porte, i };
}
/** How far every square is from here, by foot; `ouvre`: which doors let one through. */
export function inonde(g: Grille, de: Point, ouvre: (p: number) => boolean): Float32Array {
  const d = new Float32Array(g.W * g.H).fill(1e9); let c0 = g.i(de.x, de.z);
  if (g.plein[c0]) { let m = 1e9; for (let c = 0; c < d.length; c++) if (!g.plein[c]) { const q = Math.hypot(((c % g.W) + 0.5) * PAS - de.x, (Math.floor(c / g.W) + 0.5) * PAS - de.z); if (q < m) (m = q), (c0 = c); } }
  d[c0] = 0; const seaux: number[][] = [[c0]];
  for (let k = 0; k < seaux.length; k++) for (const c of seaux[k] ?? []) {
    if (d[c] < k / 10 - 0.15) continue; const x = c % g.W, z = (c - x) / g.W;
    for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= g.W || Z >= g.H) continue; const n = X + Z * g.W; if (g.plein[n] || (dx && dz && (g.plein[x + Z * g.W] || g.plein[X + z * g.W]))) continue; if (g.porte[n] && !ouvre(g.porte[n] - 1)) continue; const e = d[c] + (dx && dz ? 1.414 : 1); if (e < d[n] - 1e-4) (d[n] = e), (seaux[Math.ceil(e * 10)] ??= []).push(n); }
  }
  return d;
}
/** Which way is downhill. */
export function pente(g: Grille, d: Float32Array, a: Point): Point | null {
  const c = g.i(a.x, a.z), x = c % g.W, z = (c - x) / g.W; let m = d[c], b = -1;
  for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= g.W || Z >= g.H || (dx && dz && (g.plein[x + Z * g.W] || g.plein[X + z * g.W]))) continue; const n = X + Z * g.W; if (d[n] < m) (m = d[n]), (b = n); }
  return b < 0 ? null : { x: ((b % g.W) + 0.5) * PAS, z: (Math.floor(b / g.W) + 0.5) * PAS };
}
