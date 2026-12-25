// « Le Fil »: every chapter as data. Units are pixels at 1600 × 900; y grows downwards.
export interface Point {
  x: number;
  y: number;
}
/** Restricts an element to one light: 0 is Braise, 1 is Brume. */
type Only = { only?: 0 | 1 };
export interface Solid extends Only {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Travels back and forth in `period` seconds. */
  move?: { dx: number; dy: number; period: number };
  /** Slides by `shift` while all these signals are on. */
  signals?: string[];
  shift?: number;
  speed?: [open: number, close: number];
  latch?: boolean;
  door?: boolean;
}
export interface Hint extends Point {
  kind: "jump" | "grip" | "pull" | "cut" | "both" | "plate" | "colors" | "current" | "scale" | "apart" | "bounce";
}
export type Biome = "garden" | "glass" | "tower" | "moth" | "clock" | "eclipse";
export type BossKind = "moth" | "clock" | "eclipse";
export interface Level {
  name: string;
  biome: Biome;
  boss?: BossKind;
  spawn: Point;
  left: number;
  right: number;
  bottom: number;
  solids: Solid[];
  lanterns: (Point & Only)[];
  handles: Point[];
  lamps: Point[];
  shades: (Point & { dx: number; dy: number; period: number })[];
  stars: Point[];
  hints: Hint[];
  plates: { x: number; y: number; w: number; signal: string }[];
  /** Light sources and the crystals they wake through a taut thread. */
  sources: (Point & { on?: number })[];
  crystals: (Point & { on?: number; signal: string; latch?: boolean })[];
  scales: { a: number; b: number; range: number }[];
  /** Vertical blades of shadow that cut the thread, not the lights. */
  blades: { x: number; top: number; bottom: number; period?: number }[];
}
const DEEP = 1700;
const ground = (from: number, to: number, y: number): Solid => ({ x: from, y, w: to - from, h: DEEP - y });
const wall = (x: number, w = 420): Solid => ({ x, y: -2400, w, h: 4200 });
const points = (list: number[][]): Point[] => list.map(([x, y]) => ({ x, y }));
/** A sliding door with the wall that closes the way above it. */
const gate = (x: number, floor: number, signals: string[], latch = false): Solid[] => [
  { x, y: floor - 270, w: 44, h: 270, signals, shift: -250, speed: [620, 420], latch, door: true },
  { x: x - 12, y: floor - 1500, w: 68, h: 1230 },
];
const base = {
  spawn: { x: 220, y: 660 }, left: 0, bottom: 1250,
  solids: [], lanterns: [], handles: [], lamps: [], shades: [], stars: [], hints: [],
  plates: [], sources: [], crystals: [], scales: [], blades: [],
};
const arena = (width: number): Solid[] => [wall(-420), ground(0, width, 700), wall(width)];

const garden: Level = {
  ...base,
  name: "Le Jardin", biome: "garden", right: 8000,
  solids: [
    wall(-400),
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
    wall(8000),
  ],
  lanterns: points([[1960, 470], [2870, 320], [3930, 330], [4230, 300], [6840, 105], [6700, -70]]),
  handles: points([[7355, -210], [7585, -210]]),
  lamps: points([[1400, 700], [2230, 440], [3140, 470], [4590, 480], [5290, 120], [6630, 320], [7080, -60]]),
  shades: [
    { x: 3440, y: 436, dx: 90, dy: 0, period: 4.2 },
    { x: 5520, y: 86, dx: 100, dy: 0, period: 4 },
    { x: 5745, y: 40, dx: 0, dy: 46, period: 3.4 },
  ],
  stars: points([
    [470, 610], [800, 480], [1195, 560], [1195, 690], [1640, 560], [1960, 360], [2130, 330],
    [2420, 330], [2790, 400], [2870, 470], [2960, 400], [3300, 350], [3620, 360],
    [3815, 340], [4080, 240], [4230, 460], [4370, 330], [4780, 370], [5075, 20],
    [5400, 10], [5640, -20], [6120, 90], [6320, 60], [6750, 200], [6840, -10], [6860, -170],
    [7180, -170], [7470, -120],
  ]),
  hints: [
    { x: 540, y: 470, kind: "jump" },
    { x: 1700, y: 420, kind: "grip" },
    { x: 2430, y: 200, kind: "pull" },
    { x: 3330, y: 230, kind: "cut" },
    { x: 7470, y: -370, kind: "both" },
  ],
};

const moth: Level = {
  ...base,
  name: "La Phalène", biome: "moth", boss: "moth", right: 1600, spawn: { x: 380, y: 660 },
  solids: arena(1600),
  hints: [{ x: 800, y: 560, kind: "apart" }],
};

const glass: Level = {
  ...base,
  name: "La Serre", biome: "glass", right: 5760,
  solids: [
    wall(-400),
    ground(0, 1500, 700),
    ...gate(900, 700, ["a"]),
    { x: 1560, y: 640, w: 130, h: 30, only: 0 },
    { x: 1730, y: 640, w: 130, h: 30, only: 1 },
    { x: 1900, y: 615, w: 130, h: 30, only: 0 },
    { x: 2060, y: 640, w: 130, h: 30, only: 1 },
    ground(2230, 3700, 700),
    ...gate(2860, 700, ["b"], true),
    { x: 3330, y: 590, w: 120, h: 110 },
    ...gate(3520, 700, ["c"], true),
    { x: 3740, y: 640, w: 140, h: 30 },
    { x: 3900, y: 640, w: 140, h: 30 },
    ground(4060, 5760, 400),
    ...gate(5060, 400, ["d"], true),
    wall(5760),
  ],
  lanterns: points([[3215, 405]]),
  handles: points([[5360, 250], [5590, 250]]),
  lamps: points([[1200, 700], [2320, 700], [2970, 700], [3620, 700], [4170, 400], [5170, 400]]),
  shades: [{ x: 4370, y: 366, dx: 80, dy: 0, period: 3.6 }],
  stars: points([
    [480, 600], [820, 660], [1120, 560], [1360, 540], [1625, 530], [1965, 500], [2125, 720],
    [2420, 540], [2590, 600], [2760, 560], [3130, 560], [3300, 340], [3390, 470],
    [3810, 420], [3970, 420], [4300, 230], [4560, 220], [4800, 260], [5475, 330],
  ]),
  hints: [
    { x: 715, y: 520, kind: "plate" },
    { x: 1430, y: 440, kind: "colors" },
    { x: 2590, y: 460, kind: "current" },
    { x: 3890, y: 330, kind: "scale" },
  ],
  plates: [
    { x: 670, y: 700, w: 90, signal: "a" },
    { x: 990, y: 700, w: 90, signal: "a" },
  ],
  sources: points([[2480, 660], [3060, 660], [4700, 360]]),
  crystals: [
    { x: 2700, y: 660, signal: "b", latch: true },
    { x: 3195, y: 440, signal: "c", latch: true },
    { x: 4900, y: 360, signal: "d", latch: true },
  ],
  blades: [{ x: 4560, top: 40, bottom: 400 }],
};
glass.scales = [{
  a: glass.solids.findIndex((s) => s.x === 3740),
  b: glass.solids.findIndex((s) => s.x === 3900),
  range: 130,
}];

const clock: Level = {
  ...base,
  name: "L’Horloger", biome: "clock", boss: "clock", right: 1600, spawn: { x: 330, y: 660 },
  solids: arena(1600),
  hints: [{ x: 800, y: 540, kind: "bounce" }],
};

const tower: Level = {
  ...base,
  name: "La Tour", biome: "tower", right: 4900,
  solids: [
    wall(-400),
    ground(0, 640, 700),
    ground(1400, 2420, 640),
    ...gate(2230, 640, ["p", "q"], true),
    { x: 2460, y: 640, w: 330, h: 34, signals: ["lift"], shift: -1100, speed: [165, 80] },
    ground(2830, 4900, -460),
    ...gate(3860, -460, ["e"]),
    wall(4900),
  ],
  lanterns: [
    { x: 790, y: 500, only: 0 }, { x: 955, y: 500, only: 1 },
    { x: 1105, y: 490, only: 0 }, { x: 1265, y: 490, only: 1 },
  ],
  handles: points([[4380, -610], [4610, -610]]),
  lamps: points([[500, 700], [1490, 640], [2340, 640], [2930, -460], [4080, -460]]),
  shades: [
    { x: 2625, y: 330, dx: 260, dy: 0, period: 5.2 },
    { x: 2625, y: 90, dx: -230, dy: 0, period: 4.4 },
    { x: 2625, y: -170, dx: 270, dy: 0, period: 3.8 },
    { x: 3480, y: -494, dx: 90, dy: 0, period: 3.4 },
    { x: 4230, y: -494, dx: 70, dy: 0, period: 3 },
  ],
  stars: points([
    [330, 580], [870, 600], [1030, 380], [1190, 610], [1340, 440], [1590, 520], [1855, 600], [2070, 520],
    [2625, 480], [2520, 210], [2730, 210], [2625, -40], [2520, -300], [2730, -300],
    [3080, -590], [3250, -560], [3600, -600], [3980, -580], [4495, -530],
  ]),
  hints: [{ x: 1840, y: 400, kind: "plate" }, { x: 2625, y: 420, kind: "current" }],
  plates: [
    { x: 1690, y: 640, w: 90, signal: "p" },
    { x: 1990, y: 640, w: 90, signal: "q" },
    { x: 3640, y: -460, w: 90, signal: "e" },
    { x: 3950, y: -460, w: 90, signal: "e" },
  ],
  blades: [{ x: 3250, top: -860, bottom: -460, period: 3.4 }],
};
const lift = tower.solids.findIndex((s) => s.signals?.includes("lift"));
tower.sources = [{ x: 45, y: -26, on: lift }];
tower.crystals = [{ x: 285, y: -26, on: lift, signal: "lift" }];

const eclipse: Level = {
  ...base,
  name: "L’Éclipse", biome: "eclipse", boss: "eclipse", right: 1700, spawn: { x: 330, y: 660 },
  solids: arena(1700),
  hints: [{ x: 850, y: 540, kind: "current" }],
  lanterns: points([[680, 480], [1020, 480]]),
  sources: points([[850, 662]]),
  crystals: [
    { x: 610, y: 662, signal: "1" },
    { x: 1090, y: 662, signal: "2" },
    { x: 692, y: 514, signal: "3" },
    { x: 1008, y: 514, signal: "4" },
  ],
  handles: points([[740, 480], [960, 480]]),
};
export const LEVELS: readonly Level[] = [garden, moth, glass, clock, tower, eclipse];
