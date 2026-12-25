// « Le Fil », first level. World units are pixels at 1600 × 900; y grows downwards.
export interface Solid {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Travel from the initial position and back, in `period` seconds. */
  move?: { dx: number; dy: number; period: number };
}
export interface Point {
  x: number;
  y: number;
}
export interface Sign extends Point {
  text: string;
}
export const BOTTOM = 1250;
const DEEP = 1500;
const ground = (from: number, to: number, y: number): Solid => ({
  x: from,
  y,
  w: to - from,
  h: DEEP - y,
});
export const level = {
  name: "La lune endormie",
  spawn: { x: 220, y: 660 },
  solids: [
    { x: -400, y: -900, w: 420, h: 2400 },
    ground(0, 1100, 700),
    ground(700, 900, 610),
    ground(1290, 2100, 700),
    ground(2100, 2700, 440),
    ground(3050, 3700, 470),
    ground(4500, 4960, 480),
    { x: 4985, y: 480, w: 180, h: 34, move: { dx: 0, dy: -350, period: 7 } },
    ground(5190, 5880, 120),
    { x: 5930, y: 200, w: 180, h: 34, move: { dx: 390, dy: 0, period: 7 } },
    ground(6550, 6950, 320),
    ground(6950, 8000, -60),
    { x: 8000, y: -1100, w: 420, h: 2600 },
  ] as Solid[],
  lanterns: [
    { x: 1960, y: 470 },
    { x: 2870, y: 320 },
    { x: 3930, y: 330 },
    { x: 4230, y: 300 },
    { x: 6840, y: 105 },
    { x: 6700, y: -70 },
  ] as Point[],
  // Both must be held at once to wake the moon.
  handles: [
    { x: 7320, y: -210 },
    { x: 7620, y: -210 },
  ] as Point[],
  checkpoints: [
    { x: 1400, y: 700 },
    { x: 2230, y: 440 },
    { x: 3140, y: 470 },
    { x: 4590, y: 480 },
    { x: 5290, y: 120 },
    { x: 6630, y: 320 },
    { x: 7080, y: -60 },
  ] as Point[],
  shades: [
    { x: 3440, y: 436, dx: 90, dy: 0, period: 4.2 },
    { x: 5520, y: 86, dx: 100, dy: 0, period: 4 },
    { x: 5745, y: 40, dx: 0, dy: 46, period: 3.4 },
  ],
  stars: [
    [470, 610], [800, 480], [1195, 560], [1195, 690],
    [1640, 560], [1960, 360], [2130, 330],
    [2420, 330], [2790, 400], [2870, 470], [2960, 400],
    [3300, 350], [3620, 360],
    [3815, 340], [4080, 240], [4230, 460], [4370, 330],
    [4780, 370], [5075, 20],
    [5400, 10], [5640, -20],
    [6120, 90], [6320, 60],
    [6750, 200], [6840, -10], [6860, -170],
    [7180, -170], [7470, -120],
  ].map(([x, y]) => ({ x, y })) as Point[],
  signs: [
    { x: 330, y: 520, text: "Le fil vous relie. Avancez ensemble." },
    { x: 1560, y: 470, text: "Trop haut ? Sautez vers la lanterne et accrochez-vous." },
    { x: 2430, y: 215, text: "Accroché, tirez vers le bas pour remonter l’autre." },
    { x: 3300, y: 235, text: "Tendez le fil à travers les ombres." },
    { x: 4640, y: 260, text: "Une lanterne porte deux lumières." },
    { x: 7470, y: -330, text: "Une poignée chacun, en même temps." },
  ] as Sign[],
};
export type Level = typeof level;
