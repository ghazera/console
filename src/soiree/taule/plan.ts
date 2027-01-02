// Morne-Butte, seen from above: rooms, walls between two squares, doors, what stands where, and how to get from one place to another. One square: one metre and a bit.
export type ZoneId = "admin" | "parloir" | "infirmerie" | "biblio" | "chapelle" | "couloir" | "blocA" | "blocB" | "cour" | "cantine" | "buanderie" | "technique" | "gym" | "atelier";
export const W = 38, H = 24;
/** Where a room is (first square, size), and its name. */
export const ZONES: Record<ZoneId, { nom: string; r: readonly [number, number, number, number]; /** Inmates have no business here. */ interdit?: true }> = {
  admin: { nom: "Administration", r: [0, 0, 8, 6], interdit: true }, parloir: { nom: "Parloir", r: [8, 0, 6, 6] }, infirmerie: { nom: "Infirmerie", r: [14, 0, 7, 6] }, biblio: { nom: "Bibliothèque", r: [21, 0, 8, 6] }, chapelle: { nom: "Chapelle", r: [29, 0, 9, 6] },
  couloir: { nom: "Couloir", r: [0, 6, 38, 2] }, blocA: { nom: "Bloc A", r: [0, 8, 11, 9] }, cour: { nom: "Cour", r: [11, 8, 16, 9] }, blocB: { nom: "Bloc B", r: [27, 8, 11, 9] },
  cantine: { nom: "Cantine", r: [0, 17, 11, 7] }, buanderie: { nom: "Buanderie", r: [11, 17, 7, 7] }, technique: { nom: "Local technique", r: [18, 17, 4, 7], interdit: true }, gym: { nom: "Salle de sport", r: [22, 17, 7, 7] }, atelier: { nom: "Atelier", r: [29, 17, 9, 7] },
};
export const LISTE_Z = Object.keys(ZONES) as ZoneId[];
/** Openings: a square, which side (0: towards +x, 1: towards +z), and how many squares wide. */
export const PORTES: readonly (readonly [number, number, 0 | 1, number])[] = [[3, 5, 1, 2], [10, 5, 1, 2], [16, 5, 1, 2], [24, 5, 1, 2], [32, 5, 1, 2], [6, 7, 1, 2], [18, 7, 1, 2], [30, 7, 1, 2], [10, 12, 0, 2], [26, 12, 0, 2], [6, 16, 1, 2], [10, 18, 0, 2], [14, 16, 1, 2], [20, 16, 1, 1], [24, 16, 1, 2], [28, 19, 0, 2], [32, 16, 1, 2]];
/** Eight cells: two bunks each. Where one sleeps, and where its door is. */
export const CELLULES: readonly { x: number; z: number; /** The square of the door, and the way out. */ px: number; pz: number; b: "A" | "B" }[] = [0, 1, 2, 3].flatMap((i) => [{ x: 1, z: 8 + i * 2, px: 2, pz: 9 + i * 2, b: "A" as const }, { x: 36, z: 8 + i * 2, px: 35, pz: 9 + i * 2, b: "B" as const }]);
export interface Meuble { m: string; x: number; z: number; /** Turned, in quarters. */ a?: number; l?: number; p?: number; s?: number; /** One may walk on it. */ libre?: true; y?: number }
/** x, z: the first square; l, p: how many it takes. */
export const MEUBLES: readonly Meuble[] = [
  { m: "bureau", x: 3, z: 2, l: 2 }, { m: "classeur", x: 0, z: 0 }, { m: "classeur", x: 1, z: 0 }, { m: "classeur", x: 2, z: 0 }, { m: "plante", x: 7, z: 0 }, { m: "plante", x: 0, z: 5 }, { m: "coffre", x: 6, z: 0 }, { m: "fauteuil", x: 7, z: 4, a: 3 },
  ...[8, 10, 12].map((x) => ({ m: "guichet", x, z: 2, l: 2 })), ...[8, 10, 12].map((x) => ({ m: "chaise", x, z: 3, a: 2, libre: true as const })),
  { m: "lit_soin", x: 15, z: 0, p: 2 }, { m: "lit_soin", x: 17, z: 0, p: 2 }, { m: "pharmacie", x: 20, z: 1, a: 3 }, { m: "paravent", x: 16, z: 1, libre: true }, { m: "chariot", x: 19, z: 3 },
  ...[[22, 1], [25, 1], [22, 3]].map(([x, z]) => ({ m: "rayonnage", x, z, l: 2 })), { m: "table", x: 26, z: 3, l: 2 }, { m: "rayonnage", x: 27, z: 0, l: 2 }, { m: "globe", x: 21, z: 5 },
  { m: "autel", x: 32, z: 0, l: 2 }, ...[[30, 3], [34, 3], [30, 4], [34, 4]].map(([x, z]) => ({ m: "banc", x, z, l: 2 })), { m: "orgue", x: 36, z: 0, l: 2 }, { m: "cierges", x: 30, z: 0 },
  ...CELLULES.map((c) => ({ m: "lits", x: c.b === "A" ? 0 : 37, z: c.z, p: 2, a: c.b === "A" ? 0 : 2 })), ...CELLULES.map((c) => ({ m: "lavabo", x: c.b === "A" ? 1 : 36, z: c.z, libre: true as const, s: 0.9 })),
  { m: "table", x: 6, z: 11, l: 2 }, { m: "table", x: 30, z: 11, l: 2 }, { m: "radio", x: 9, z: 8 }, { m: "babyfoot", x: 30, z: 14, l: 2 }, { m: "poubelle", x: 10, z: 16 }, { m: "poubelle", x: 27, z: 8 },
  { m: "panier", x: 11, z: 11, a: 1 }, { m: "panier", x: 26, z: 10, a: 3 }, { m: "gradin", x: 13, z: 8, l: 4 }, { m: "gradin", x: 21, z: 8, l: 4 }, { m: "table_pierre", x: 13, z: 14, l: 2 }, { m: "table_pierre", x: 22, z: 14, l: 2 }, { m: "buisson", x: 11, z: 16 }, { m: "buisson", x: 26, z: 16 }, { m: "buisson", x: 17, z: 8 }, { m: "haut_parleur", x: 18, z: 15 },
  ...[[2, 19], [6, 19], [2, 21], [6, 21]].map(([x, z]) => ({ m: "table_longue", x, z, l: 3 })), { m: "comptoir", x: 0, z: 23, l: 3 }, { m: "comptoir", x: 3, z: 23, l: 3 }, { m: "marmite", x: 6, z: 23 }, { m: "poubelle", x: 10, z: 23 },
  ...[11, 12, 13, 14, 15].map((x) => ({ m: "lave_linge", x, z: 23, a: 2 })), { m: "panier_linge", x: 13, z: 20, l: 1 }, { m: "panier_linge", x: 15, z: 20 }, { m: "etendoir", x: 17, z: 20, p: 2, a: 1 },
  { m: "chaudiere", x: 19, z: 22, l: 2, p: 2 }, { m: "tableau", x: 21, z: 18, a: 3 }, { m: "tuyaux", x: 18, z: 20, p: 2 }, { m: "caisse", x: 21, z: 21 },
  { m: "muscu", x: 23, z: 20, p: 2 }, { m: "muscu", x: 26, z: 20, p: 2 }, { m: "halteres", x: 24, z: 23, l: 2 }, { m: "sac_frappe", x: 28, z: 22 }, { m: "casiers", x: 22, z: 23, l: 1 },
  { m: "etabli", x: 30, z: 20, l: 2 }, { m: "etabli", x: 34, z: 20, l: 2 }, { m: "caisse", x: 37, z: 17 }, { m: "caisse", x: 37, z: 18 }, { m: "scie", x: 32, z: 23, l: 2 }, { m: "etagere", x: 35, z: 23, l: 2, a: 2 }, { m: "caisse", x: 29, z: 23 },
];
/** Where one stands to do something in a room, and which way one looks (radians; 0: towards the camera). */
export const POSTES: Record<ZoneId, readonly (readonly [number, number, number])[]> = {
  admin: [[1, 1, Math.PI], [3, 3, Math.PI], [4, 3, Math.PI], [5, 1, 1.6], [2, 1, Math.PI], [6, 2, Math.PI]], parloir: [[9, 3, Math.PI], [11, 3, Math.PI], [13, 3, Math.PI], [8, 4, Math.PI], [10, 4, Math.PI], [12, 4, Math.PI]], infirmerie: [[19, 1, 1.6], [16, 2, Math.PI], [18, 2, Math.PI], [14, 1, 1.6], [18, 3, 1.6], [15, 3, Math.PI]], biblio: [[22, 2, Math.PI], [25, 2, Math.PI], [23, 2, Math.PI], [26, 2, Math.PI], [23, 4, Math.PI], [26, 4, Math.PI], [25, 3, 1.6]], chapelle: [[32, 1, Math.PI], [33, 1, Math.PI], [35, 1, 2.4], [31, 2, Math.PI], [34, 2, Math.PI], [29, 1, 1.6], [32, 3, Math.PI]],
  couloir: [[9, 6, 0], [14, 7, 0], [22, 6, 0], [28, 7, 0]], blocA: [[6, 12, Math.PI], [7, 10, 0], [5, 11, 1.6], [8, 11, -1.6], [7, 12, Math.PI], [9, 9, Math.PI], [5, 15, 0], [8, 15, 0]], blocB: [[30, 12, Math.PI], [31, 10, 0], [29, 11, 1.6], [32, 11, -1.6], [31, 13, 0], [30, 15, Math.PI], [28, 9, 0], [33, 15, 0]],
  cour: [[13, 13, 0], [22, 13, 0], [17, 9, Math.PI], [12, 16, -1.6], [25, 16, 1.6], [15, 14, -1.6], [24, 14, -1.6], [18, 12, 0], [14, 11, -1.6], [20, 11, 1.6]], cantine: [[2, 20, Math.PI], [4, 20, Math.PI], [6, 20, Math.PI], [8, 20, Math.PI], [2, 22, Math.PI], [4, 22, 0], [6, 22, 0], [8, 22, Math.PI], [3, 18, 0], [7, 18, 0], [1, 22, 0], [3, 20, Math.PI]], buanderie: [[12, 22, 0], [14, 22, 0], [13, 21, Math.PI], [15, 21, Math.PI], [16, 20, 1.6], [12, 20, 1.6], [16, 22, 0]], technique: [[19, 21, 0], [20, 21, 0], [20, 18, 1.6], [19, 20, -1.6], [20, 20, 1.6], [19, 18, 0]], gym: [[24, 21, -1.6], [25, 21, 1.6], [24, 22, 0], [25, 22, 0], [27, 22, 1.6], [22, 20, 1.6], [28, 21, 0], [25, 19, 0]], atelier: [[30, 21, Math.PI], [31, 21, Math.PI], [34, 21, Math.PI], [35, 21, Math.PI], [32, 22, 0], [33, 22, 0], [35, 22, 0], [36, 22, 0]],
};
/** The roll call: two rows, in the yard. */
export const RANGS: readonly (readonly [number, number])[] = Array.from({ length: 20 }, (_, i) => [i < 12 ? 13 + i : 15 + (i - 12), i < 12 ? 11 : 12] as const);

const c = (x: number, z: number) => z * W + x, zone = new Int8Array(W * H).fill(-1), mur = new Uint8Array(W * H * 2), plein = new Uint8Array(W * H);
LISTE_Z.forEach((q, n) => { const [x0, z0, l, p] = ZONES[q].r; for (let z = z0; z < z0 + p; z++) for (let x = x0; x < x0 + l; x++) zone[c(x, z)] = n; });
/** What a wall is made of: 1 a wall, 2 bars. */
for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { if (x + 1 < W && zone[c(x, z)] !== zone[c(x + 1, z)]) mur[c(x, z) * 2] = 1; if (z + 1 < H && zone[c(x, z)] !== zone[c(x, z + 1)]) mur[c(x, z) * 2 + 1] = 1; }
for (const [x, z, d, n] of PORTES) for (let i = 0; i < n; i++) mur[c(d ? x + i : x, d ? z : z + i) * 2 + d] = 0;
for (const q of CELLULES) { const A = q.b === "A", xs = A ? [0, 1, 2] : [35, 36, 37]; for (const x of xs) { mur[c(x, q.z + 1) * 2 + 1] = 2; if (q.z > 8) mur[c(x, q.z - 1) * 2 + 1] = 2; } mur[c(A ? 2 : 34, q.z) * 2] = 2; }
for (const m of MEUBLES) if (!m.libre) for (let i = 0; i < (m.l ?? 1); i++) for (let k = 0; k < (m.p ?? 1); k++) plein[c(m.x + i, m.z + k)] = 1;
export const murA = (x: number, z: number, d: 0 | 1) => mur[c(x, z) * 2 + d];
export const estLibre = (x: number, z: number) => x >= 0 && z >= 0 && x < W && z < H && !plein[c(x, z)];
export const zoneEn = (x: number, z: number): ZoneId => LISTE_Z[zone[c(Math.max(0, Math.min(W - 1, Math.round(x))), Math.max(0, Math.min(H - 1, Math.round(z))))]];
/** From one square to the next one (dx or dz), nothing in between? */
const passe = (x: number, z: number, dx: number, dz: number) => (dx ? !mur[c(Math.min(x, x + dx), z) * 2] : !mur[c(x, Math.min(z, z + dz)) * 2 + 1]);
/** What is seen from a to b: bars hide nothing, walls do. */
export const voitDe = (ax: number, az: number, bx: number, bz: number) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L * 5); let x = Math.round(ax), z = Math.round(az); for (let i = 1; i <= n; i++) { const X = Math.round(ax + ((bx - ax) * i) / n), Z = Math.round(az + ((bz - az) * i) / n); if (X !== x && mur[c(Math.min(x, X), z) * 2] === 1) return false; if (Z !== z && mur[c(X, Math.min(z, Z)) * 2 + 1] === 1) return false; (x = X), (z = Z); } return true; };
/** The way, square after square; corners are not cut. The doors in `ferme` do not open. */
export function chemin(ax: number, az: number, bx: number, bz: number, ferme: readonly ZoneId[] = []): [number, number][] {
  const s = c(Math.round(ax), Math.round(az)), f = c(bx, bz); if (s === f) return []; const d = new Float32Array(W * H).fill(1e9), de = new Int16Array(W * H).fill(-1), clos = ferme.map((z) => LISTE_Z.indexOf(z)), file: number[][] = [[s]]; d[s] = 0;
  const ok = (x: number, z: number) => x >= 0 && z >= 0 && x < W && z < H && (!plein[c(x, z)] || c(x, z) === f) && (!clos.includes(zone[c(x, z)]) || zone[c(x, z)] === zone[s] || c(x, z) === f);
  // Distances in tenths: one drawer for each.
  for (let k = 0; k < file.length; k++) for (const i of file[k] ?? []) {
    if (d[i] !== k) continue; if (i === f) { const r: [number, number][] = []; for (let j = f; j !== s; j = de[j]) r.push([j % W, Math.floor(j / W)]); return r.reverse(); } const x = i % W, z = Math.floor(i / W);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (!ok(X, Z)) continue; if (dx && dz) { if (!ok(x, Z) || !ok(X, z) || !passe(x, z, dx, 0) || !passe(x, z, 0, dz) || !passe(X, z, 0, dz) || !passe(x, Z, dx, 0)) continue; } else if (!passe(x, z, dx, dz)) continue; const n = k + (dx && dz ? 14 : 10), j = c(X, Z); if (n < d[j]) (d[j] = n), (de[j] = i), (file[n] ??= []).push(j); }
  }
  return [];
}
