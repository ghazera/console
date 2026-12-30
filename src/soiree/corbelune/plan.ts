// The house, seen from above: twenty-six squares by sixteen, nine rooms, their doors, and two ways that are on no plan. No drawing here.
export const L = 26, H = 16;
export const PIECES = ["cuisine", "manger", "biblio", "observatoire", "fumoir", "bal", "serre", "vestibule", "cabinet"] as const;
export type Piece = (typeof PIECES)[number];
/** A letter for each room, in the order above; # is the great staircase, where the envelope waits. */
export const PLAN = [
  "CCCCC..MMMMM..BBBBB..OOOOO",
  "CCCCC..MMMMM..BBBBB..OOOOO",
  "CCCCC..MMMMM..BBBBB..OOOOO",
  "CCCCC..MMMMM..BBBBB..OOOOO",
  "..........................",
  "..........................",
  "FFFFFF....######...DDDDDDD",
  "FFFFFF....######...DDDDDDD",
  "FFFFFF....######...DDDDDDD",
  "FFFFFF.............DDDDDDD",
  "...................DDDDDDD",
  "..........................",
  "SSSSSS...VVVVVVVV...KKKKKK",
  "SSSSSS...VVVVVVVV...KKKKKK",
  "SSSSSS...VVVVVVVV...KKKKKK",
  "SSSSSS...VVVVVVVV...KKKKKK",
];
const LETTRES = "CMBOFDSVK";
/** A square is a number: x + 26 y. A room is 1000 and its rank. */
export type Case = number;
export const SALLE = 1000;
export const estSalle = (c: Case) => c >= SALLE;
export const xy = (c: Case): [number, number] => [c % L, Math.floor(c / L)];
export const num = (x: number, y: number): Case => x + y * L;
export const sallesDe = (x: number, y: number) => LETTRES.indexOf(PLAN[y]?.[x] ?? "?");
export const couloir = (x: number, y: number) => PLAN[y]?.[x] === ".";
/** Room; the square inside; the square outside. */
export interface Porte { p: number; dedans: [number, number]; dehors: [number, number] }
const porte = (p: number, x: number, y: number, dx: number, dy: number): Porte => ({ p, dedans: [x, y], dehors: [x + dx, y + dy] });
export const PORTES: Porte[] = [
  porte(0, 3, 3, 0, 1), porte(0, 4, 1, 1, 0),
  porte(1, 8, 3, 0, 1), porte(1, 11, 2, 1, 0),
  porte(2, 17, 3, 0, 1), porte(2, 14, 1, -1, 0),
  porte(3, 22, 3, 0, 1),
  porte(4, 5, 7, 1, 0), porte(4, 2, 9, 0, 1),
  porte(5, 19, 8, -1, 0), porte(5, 21, 6, 0, -1), porte(5, 23, 10, 0, 1),
  porte(6, 4, 12, 0, -1), porte(6, 5, 14, 1, 0),
  porte(7, 11, 12, 0, -1), porte(7, 14, 12, 0, -1), porte(7, 16, 14, 1, 0),
  porte(8, 21, 12, 0, -1), porte(8, 20, 14, -1, 0),
];
/** The four corners, across. */
export const PASSAGE: Record<number, number> = { 0: 8, 8: 0, 3: 6, 6: 3 };
/** Where the six stand when the evening begins. */
export const DEPARTS: Case[] = [num(5, 0), num(13, 0), num(20, 0), num(25, 5), num(18, 15), num(7, 15)];
const VOISINS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** From a square or a room: every square next to it, and the rooms its door opens on. */
export function voisins(c: Case): Case[] {
  if (estSalle(c)) return PORTES.filter((d) => d.p === c - SALLE).map((d) => num(...d.dehors));
  const [x, y] = xy(c), l = VOISINS.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => couloir(a, b)).map(([a, b]) => num(a, b));
  for (const d of PORTES) if (d.dehors[0] === x && d.dehors[1] === y) l.push(SALLE + d.p);
  return l;
}
/** Everywhere one can stop with so many steps, and the way there. In front of a door, one goes in: the threshold is not a step. Nobody is walked through, walls are walls, a room ends the walk, and one does not go back in the room one has just left. */
export function chemins(de: Case, pas: number, pris: ReadonlySet<Case>): Map<Case, Case[]> {
  const vu = new Map<Case, Case[]>([[de, []]]); let bord = [de];
  for (let k = 0; k < pas && bord.length; k++) {
    const suite: Case[] = [];
    for (const c of bord) {
      if (estSalle(c) && c !== de) continue;
      for (const v of voisins(c)) if (!vu.has(v) && (estSalle(v) || !pris.has(v))) vu.set(v, [...vu.get(c)!, v]), suite.push(v);
    }
    bord = suite;
  }
  for (const c of bord) if (!estSalle(c)) for (const v of voisins(c)) if (estSalle(v) && !vu.has(v)) vu.set(v, [...vu.get(c)!, v]);
  vu.delete(de);
  return vu;
}
