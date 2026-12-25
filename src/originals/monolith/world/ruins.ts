// The places somebody designed. Each one is drawn in its own frame: +z is its front.
import type { TraceId } from "../data/lore";
import type { Kit, SiteId, Stuff } from "./kit";
import { cos, hypot, PI, sin } from "./noise";

const TAU = PI * 2;
/** A wall with openings: `holes` are [from, to, sill, lintel] along its length. */
export function wall(k: Kit, x: number, y: number, z: number, long: number, tall: number, yaw: number, holes: [number, number, number, number][] = [], stuff: Stuff = "concrete", thick = 0.32) {
  const put = (a: number, b: number, lo: number, hi: number) => {
    if (b - a < 0.06 || hi - lo < 0.06) return;
    const m = (a + b) / 2;
    k.block(x + m * cos(yaw), y + lo, z - m * sin(yaw), b - a, hi - lo, thick, { yaw, stuff });
  };
  let at = -long / 2;
  for (const [a, b, lo, hi] of holes.sort((p, q) => p[0] - q[0])) {
    put(at, a, 0, tall);
    put(a, b, 0, lo);
    put(a, b, hi, tall);
    at = b;
  }
  put(at, long / 2, 0, tall);
}
/** A block of flats one can climb. The top is a terrace. */
export function flats(k: Kit, cx: number, cz: number, yaw: number, floors: number, broken: number, trace?: TraceId) {
  const W = 14, D = 10, H = 3.3, { dice } = k, c = cos(yaw), s = sin(yaw);
  const to = (x: number, z: number): [number, number] => [cx + x * c + z * s, cz - x * s + z * c];
  const block = (x: number, y: number, z: number, w: number, h: number, d: number, o: Parameters<Kit["block"]>[6] = {}) => k.block(...([to(x, z)[0], y, to(x, z)[1]] as const), w, h, d, { ...o, yaw: yaw + (o.yaw ?? 0) });
  block(0, -1.6, 0, W + 1.6, 1.62, D + 1.6, { stuff: "slab" });
  block(0, -0.5, D / 2 + 1.7, 3, 0.35, 1.8, { stuff: "slab" });
  for (let f = 0; f < floors; f++) {
    const y = f * H, fallen = f === floors - 1 ? broken : 0;
    // Slab of the ceiling, open above the stairs.
    const sx = -W / 2 + 1.35, hole = 1.9, run0 = -2.7, run1 = 2.4, right = sx + hole / 2, left = sx - hole / 2;
    const width = (W / 2 - right) * (1 - fallen * 0.55);
    block(right + width / 2, y + H - 0.3, 0, width, 0.3, D, { stuff: "slab" });
    block(sx, y + H - 0.3, (run1 + D / 2) / 2, hole, 0.3, D / 2 - run1, { stuff: "slab" });
    block(sx, y + H - 0.3, (run0 - D / 2) / 2, hole, 0.3, D / 2 + run0, { stuff: "slab" });
    block((left - W / 2) / 2, y + H - 0.3, 0, left + W / 2, 0.3, D, { stuff: "slab" });
    block(sx, y - 0.34, (run0 + run1) / 2, hole - 0.25, 0.34, run1 - run0, { rise: H, stuff: "slab" });
    const windows = (long: number, n: number, door = -1): [number, number, number, number][] => Array.from({ length: n }, (_, i) => {
      const m = -long / 2 + ((i + 0.5) * long) / n;
      return i === door ? [m - 0.75, m + 0.75, 0, 2.3] : [m - 0.95, m + 0.95, 0.95, 2.35];
    });
    const side = (x: number, z: number, long: number, turn: number, n: number, door = -1) => {
      const [px, pz] = to(x, z);
      if (fallen && dice.roll() < fallen * 0.7) return wall(k, px, y, pz, long, 0.6 + dice.roll(), yaw + turn);
      wall(k, px, y, pz, long, H - 0.3, yaw + turn, windows(long, n, door));
    };
    side(0, D / 2, W, 0, 4, f ? -1 : 2);
    side(0, -D / 2, W, 0, 4);
    side(W / 2, 0, D, PI / 2, 2);
    side(-W / 2, 0, D, PI / 2, 2);
    if (f < floors - 1 || !broken) {
      const [px, pz] = to(1.8, 0);
      wall(k, px, y, pz, D - 0.5, H - 0.3, yaw + PI / 2, [[-1.1, 0.4, 0, 2.2]], "concrete", 0.18);
    }
    const [bx, bz] = to(4.6, -3.4), [tx, tz] = to(4.4, 2.8), [lx, lz] = to(-2.4, -4.2);
    k.prop("bunk", bx, y, bz, yaw + PI / 2);
    k.hidden(bx, y, bz, 2, 0.5, 0.9, yaw);
    k.prop("desk", tx, y, tz, yaw + PI);
    k.hidden(tx, y, tz, 1.5, 0.78, 0.7, yaw);
    k.prop("locker", lx, y, lz, yaw);
    k.hidden(lx, y, lz, 0.9, 1.9, 0.5, yaw);
    if (f === floors - 1 || dice.roll() < 0.35) {
      const [x, z] = to(-1.2 + dice.roll() * 2, 3.8);
      k.crate(x, y, z, yaw + PI, f ? 2 : 1);
    }
    if (trace && f === floors - 1) {
      const [x, z] = to(5.6, 0.4);
      k.terminal(x, y, z, yaw - PI / 2, trace);
    }
  }
  // A parapet around the terrace.
  if (!broken) for (const [x, z, l, t] of [[0, D / 2, W, 0], [0, -D / 2, W, 0], [W / 2, 0, D, PI / 2], [-W / 2, 0, D, PI / 2]]) {
    const [px, pz] = to(x, z);
    wall(k, px, floors * H, pz, l, 0.9, yaw + t);
  }
}

function cradle(k: Kit) {
  k.block(0, -2.5, -1, 18, 2.52, 15, { stuff: "slab" });
  wall(k, 0, 0, -8, 18, 5.2, 0);
  wall(k, -9, 0, -1, 14, 5.2, PI / 2, [[2.2, 4.6, 1.2, 3.4]]);
  wall(k, 9, 0, -3, 10, 5.2, PI / 2);
  k.block(-3, 5.2, -3.6, 13.5, 0.7, 9.4, { stuff: "slab" });
  k.block(6.6, 2.4, 0.4, 5, 0.6, 9, { stuff: "slab", lean: 0.3, roll: -0.42, ghost: true });
  k.block(7.6, 0, 1.2, 2.2, 2.2, 5, { stuff: "slab" });
  for (const x of [-7.4, -2.5, 2.8]) k.block(x, 0, 1.1, 0.9, 5.2, 0.9);
  k.block(-2.5, 0, 7.4, 6, 0.02, 2.6, { stuff: "slab" });
  for (let i = 0; i < 5; i++) {
    k.prop(i === 1 || i === 2 ? "podopen" : "pod", -6.6 + i * 2.7, 0, -6.3, 0);
    k.hidden(-6.6 + i * 2.7, 0, -6.6, 1.5, 2.4, 1.2);
  }
  k.terminal(-7.9, 0, 3.6, PI / 2, "cradle");
  k.crate(-7.6, 0, -3.8, PI / 2, 0);
  k.fixture("lamp", -2.5, 4.9, -3);
  k.fixture("spring", 11.5, 0, 6);
}
function nave(k: Kit) {
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + PI / n, x = sin(a) * 37, z = cos(a) * 37, tall = 12 + ((i * 7) % 5) * 1.6;
    k.block(x, -2, z, 2.4, tall + 2, 3.4, { yaw: a });
    // Ribs reaching for a roof that is gone.
    if (i % 4 !== 1) k.block(sin(a) * 32.4, tall - 1.2, cos(a) * 32.4, 1.6, 1.5, 11, { yaw: a, lean: -0.5, ghost: true });
    if (i % 3) k.block(sin(a) * 28.2, tall + 3.6, cos(a) * 28.2, 1.2, 1.1, 7, { yaw: a, lean: -0.3, ghost: true });
    const b = a + PI / n, gate = cos(b) > 0.9;
    if (!gate) k.block(sin(b) * 37, -1, cos(b) * 37, 14.6, 3 + ((i * 5) % 4) * 0.7, 1, { yaw: b });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + PI / 6, x = sin(a) * 20, z = cos(a) * 20;
    k.fixture("column", x, 0, z, a, { rank: i, solid: k.hidden(x, -1, z, 2, 11, 2, a) });
  }
  k.block(0, -1.4, 0, 9, 1.55, 9, { stuff: "slab", yaw: PI / 4 });
  k.block(0, -1.4, 0, 9, 1.55, 9, { stuff: "slab" });
  k.hidden(0, 0, 32, 2.6, 1.1, 1);
  k.fixture("altar", 0, 0, 32, 0);
  k.terminal(5.4, 0, 35.5, PI, "nave");
}
/** The climb: a ramp around a column that never ends. */
export const CLIMB = { height: 58, inner: 13, outer: 17, deck: 24, lift: 20.6, bridge: (PI * 3) / 2 };
function pillar(k: Kit) {
  const { height: H, inner, outer, deck } = CLIMB, turn = TAU / 16, segments = 40, up = H / segments, mid = (inner + outer) / 2;
  k.round(0, -20, 0, inner, 420);
  for (let i = 0; i < segments; i++) {
    const a = (12 + i) * turn, gap = [8, 15, 21, 27, 33].includes(i), long = 6.15, d = gap ? 3.3 : long;
    // Ramps climb along +z, which here follows the ring.
    const cut = gap ? (long - d) / 2 : 0, yaw = a + PI / 2, x = sin(a) * mid - sin(yaw) * cut, z = cos(a) * mid - cos(yaw) * cut, y = i * up;
    k.block(x, y - 0.7, z, outer - inner + 0.3, 0.7, d, { yaw, rise: up * (d / long), stuff: "slab" });
    if (!gap && i % 3 === 0) k.block(sin(a) * (outer - 0.15), y + 0.2, cos(a) * (outer - 0.15), 0.3, 1.5, 0.4, { yaw, stuff: "rust" });
    if (i % 8 === 4) k.block(sin(a) * inner, y + 4.4, cos(a) * inner, 5, 1.2, 1.4, { yaw: a });
    if (i === 12 || i === 24 || i === 34) {
      // Ledges to breathe on.
      k.block(sin(a) * 20, y - 0.5 + up * 0.5, cos(a) * 20, 5.6, 0.9, 6.4, { yaw: a, stuff: "slab" });
      k.crate(sin(a) * 21.6, y + 0.4 + up * 0.5, cos(a) * 21.6, a + PI, 1);
    }
  }
  const last = (12 + segments) * turn;
  for (let i = 0; i < 16; i++) {
    const a = i * turn, near = ((((last - a) % TAU) + TAU) % TAU) / turn;
    if (i === 0) continue; // Where the lift comes up.
    const from = near > 0.2 && near < 2.8 ? outer : inner - 0.4, r = (from + deck) / 2;
    k.block(sin(a) * r, H - 0.8, cos(a) * r, deck * turn * 1.03, 0.8, deck - from, { yaw: a, stuff: "slab" });
    if (i % 2) k.block(sin(a) * (deck - 1.5), H - 5, cos(a) * (deck - 1.5), 1.1, 4.3, 2.4, { yaw: a });
    if (i !== 12) k.block(sin(a) * (deck - 0.2), H, cos(a) * (deck - 0.2), deck * turn * 1.02, 1, 0.24, { yaw: a });
  }
  // The last slab next to the lift, on both sides of its hole.
  for (const s of [-1, 1]) k.block(s * 3.45, H - 0.8, 18.4, 2.6, 0.8, 11, { stuff: "slab" });
  k.block(0, H - 0.8, 15.5, 4.6, 0.8, 5.4, { stuff: "slab" });
  for (const s of [-1, 1]) k.block(s * 2.5, -2, CLIMB.lift + 2.3, 0.5, H + 6, 0.5, { stuff: "metal" });
  const plate = k.hidden(0, 0, CLIMB.lift, 4.2, 0.3, 4.2);
  k.fixture("lift", 0, 0, CLIMB.lift, 0, { solid: plate, to: { x: 0, y: H - 0.3, z: CLIMB.lift } });
  // The cabin of whoever watched the forest.
  const b = turn * 9, cx = sin(b) * 20, cz = cos(b) * 20;
  wall(k, sin(b) * 23.3, H, cos(b) * 23.3, 8, 3, b, [[-3.4, 3.4, 0.9, 2.5]]);
  for (const s of [-1, 1]) wall(k, cx + s * 4 * cos(b), H, cz - s * 4 * sin(b), 6.4, 3, b + PI / 2, [[-1, 0.8, 0, 2.3]]);
  k.block(cx, H + 3, cz, 9.4, 0.4, 7.6, { yaw: b, stuff: "slab" });
  k.terminal(cx + 2.6 * cos(b), H, cz - 2.6 * sin(b), b + PI, "lift");
  k.fixture("cell", cx, H, cz, b, { rank: 1 });
  k.crate(cx - 2.8 * cos(b), H, cz + 2.8 * sin(b), b, 3);
  k.fixture("lamp", cx, H + 2.8, cz);
}
/** Joined to the pillar by a footbridge; from there a cable runs down to the flats. */
function spire(k: Kit, away: number, rise: number, cable: { x: number; y: number; z: number }) {
  const H = CLIMB.height + rise, turn = TAU / 12;
  k.round(0, -20, 0, 10, 420);
  for (let i = 0; i < 12; i++) {
    const a = i * turn;
    k.block(sin(a) * 12.6, H - 0.8, cos(a) * 12.6, 15.4 * turn * 1.05, 0.8, 5.6, { yaw: a, stuff: "slab" });
    if (i && i !== 7) k.block(sin(a) * 15.2, H, cos(a) * 15.2, 15.4 * turn, 1, 0.24, { yaw: a });
    if (i % 2) k.block(sin(a) * 12, H - 4.4, cos(a) * 12, 1, 3.7, 3.4, { yaw: a });
  }
  // The bridge leaves along +z; two of its spans are missing half their deck.
  const from = 15.2, to = away - CLIMB.deck + 0.3, n = 7, span = (to - from) / n;
  for (let i = 0; i < n; i++) {
    const hole = i === 2 || i === 5, d = hole ? span - 2.7 : span + 0.04, z = from + i * span + d / 2;
    k.block(0, H - 0.45, z, 2.8, 0.45, d, { stuff: i % 2 ? "rust" : "metal" });
    for (const s of [-1, 1]) if (!(hole && s > 0)) k.block(s * 1.35, H, z, 0.1, 1, d, { stuff: "rust" });
  }
  for (const s of [-1, 1]) for (const e of [0, 1]) k.block(s * 1.9, H - 1, from + e * (to - from), 0.5, 7, 0.5, { stuff: "metal", ghost: true });
  k.crate(sin(3) * 13.4, H, cos(3) * 13.4, 3 + PI, 3);
  k.terminal(sin(4.4) * 13.6, H, cos(4.4) * 13.6, 4.4 + PI, "sun");
  const a = 7 * turn;
  k.block(sin(a) * 14.4, H, cos(a) * 14.4, 0.5, 3.4, 0.5, { stuff: "metal", yaw: a });
  const f = k.fixture("zip", sin(a) * 14.6, H, cos(a) * 14.6, a);
  f.to = cable;
}
function dam(k: Kit) {
  // Astride the river: x runs across, the water passes under the middle.
  const top = 7.5;
  k.block(0, top - 1.2, 0, 46, 1.2, 4.6, { stuff: "slab" });
  for (const x of [-17, -8.5, 8.5, 17]) k.block(x, -12, 0, 3, top + 10.9, 5.4);
  for (const x of [-22, 22]) k.block(x, -6, 0, 6, top + 4.9, 8);
  k.block(-12.7, -12, 0, 5.6, top + 6.6, 2.2);
  k.block(12.7, -12, 0, 5.6, top + 6.6, 2.2);
  for (const s of [-1, 1]) {
    k.block(0, top, s * 2.15, 40, 0.9, 0.22, { stuff: "rust" });
    k.block(s * 29.5, -0.5, 0, 3.4, 0.5, 13, { yaw: -s * PI / 2, rise: top, stuff: "slab" });
  }
  const x = 21;
  k.block(x, -3, 12, 15, 3.02, 11, { stuff: "slab" });
  wall(k, x, 0, 17.4, 15, 5.6, 0, [[-6, -3.4, 0, 2.6], [1, 5.6, 1.4, 3.6]]);
  wall(k, x, 0, 6.6, 15, 5.6, 0, [[-5, 5, 1.4, 3.8]]);
  wall(k, x + 7.4, 0, 12, 11, 5.6, PI / 2);
  wall(k, x - 7.4, 0, 12, 11, 5.6, PI / 2, [[-1.2, 1.2, 0, 2.6]]);
  k.block(x, 5.6, 12, 16, 0.6, 12.4, { stuff: "slab" });
  k.fixture("turbine", 0, -1, 0, 0);
  k.fixture("lever", x + 2, 0, 8.2, 0, { rank: 9 });
  k.hidden(x + 2, 0, 8, 2.4, 1.3, 0.8);
  k.prop("console", x + 2, 0, 8, 0);
  k.fixture("cell", x + 5.4, 0, 12, -PI / 2, { rank: 0 });
  k.terminal(x - 4.6, 0, 8, 0, "dam");
  k.crate(x + 5.2, 0, 16, PI, 2);
  k.fixture("lamp", x, 5.2, 12);
}
function hamlet(k: Kit) {
  flats(k, 0, -31, 0, 4, 0, "hamlet");
  flats(k, -30, -7, PI / 2.2, 3, 0.8);
  flats(k, 30, -5, -PI / 2.1, 3, 0);
  flats(k, -22, 26, PI * 0.76, 2, 1);
  flats(k, 25, 25, -PI * 0.78, 3, 0.7);
  k.block(0, -0.6, 0, 11, 0.75, 11, { stuff: "slab" });
  // The vault: a door that wants two hands, or good legs.
  wall(k, 0, 0.15, -4, 8, 3.6, 0);
  for (const s of [-1, 1]) wall(k, s * 4, 0.15, 0, 8.3, 3.6, PI / 2);
  wall(k, 0, 0.15, 4, 8, 3.6, 0, [[-1.3, 1.3, 0, 2.7]]);
  k.block(0, 3.75, 0, 9, 0.8, 9, { stuff: "slab" });
  k.fixture("vault", 0, 0.15, 4, 0, { solid: k.hidden(0, 0.15, 4, 2.6, 2.7, 0.3) });
  k.fixture("cell", 0, 0.15, -1.6, 0, { rank: 2 });
  k.terminal(-2.6, 0.15, -2.6, 0.5, "vault");
  k.crate(2.4, 0.15, -2.8, -0.3, 3);
  for (const s of [-1, 1]) {
    k.block(s * 13, -1, 8, 1.6, 1.1, 1.6, { stuff: "slab" });
    k.fixture("lever", s * 13, 0.1, 8, 0, { rank: s < 0 ? 0 : 1 });
  }
  k.fixture("lamp", 0, 3.4, 0);
  k.fixture("spring", 12, 0, -14);
  for (const [x, z, r] of [[-9, 14, 0.4], [10, -9, 2], [16, 13, 1.1]]) {
    k.prop("lamppost", x, 0, z, r);
    k.round(x, 0, z, 0.18, 5);
  }
}
function greenhouse(k: Kit) {
  [-14, 0, 14].forEach((x, i) => {
    const L = 20;
    for (const s of [-1, 1]) {
      k.block(x + s * 4.5, -1, 0, 0.3, 1.8, L);
      for (let j = 0; j <= 5; j++) {
        const z = -L / 2 + (j * L) / 5;
        k.block(x + s * 4.5, 0.8, z, 0.22, 2.4, 0.22, { stuff: "metal" });
        k.block(x + s * 2.25, 3.2, z, 5, 0.18, 0.18, { roll: s * -0.42, stuff: "metal", ghost: true });
        if (j < 5 && (i * 5 + j * 3 + (s > 0 ? 1 : 0)) % 4) k.block(x + s * 4.5, 0.8, z + 2, 0.06, 2.4, 3.8, { stuff: "glass" });
        if (j < 5 && (i * 3 + j * 5 + (s > 0 ? 2 : 0)) % 3) k.block(x + s * 2.25, 3.24, z + 2, 4.9, 0.06, 3.8, { roll: s * -0.42, stuff: "glass", ghost: true });
      }
    }
    k.block(x, 4.1, 0, 0.22, 0.22, L, { stuff: "metal", ghost: true });
    for (const s of [-1, 1]) for (const z of [-5, 3]) k.block(x + s * 2.7, -0.4, z, 1.7, 0.95, 6, { stuff: "slab" });
  });
  k.terminal(-6.8, 0, 11.6, 0, "glass");
  k.crate(0, 0, -11.6, 0, 2);
  k.fixture("spring", 21, 0, 2);
}
function crater(k: Kit) {
  for (const [x, z, w, d, yaw, lean] of [[0, -4, 22, 15, 0.3, 0.32], [-14, 9, 13, 11, 1.4, 0.42], [13, 12, 11, 14, -0.7, 0.36], [6, -20, 12, 9, 2.2, 0.5]] as const) {
    // Drawn leaning, walked on as a ramp.
    k.block(x, -1.2, z, w, 1.6, d, { yaw, stuff: "concrete", rise: lean * d });
    for (let i = 0; i < 4; i++) k.block(x + sin(yaw + i) * w * 0.4, 0.6, z + cos(yaw + i) * d * 0.4, 0.16, 5 + i, 0.16, { yaw: i, lean: 0.3 + i * 0.2, roll: 0.4 - i * 0.25, stuff: "rust", ghost: true });
  }
  k.block(-3, -1, 16, 4, 3.4, 5, { yaw: 0.8 });
  k.terminal(3.5, 0, 6.4, 0.6, "crater");
  k.crate(-6, 0, 1.6, 2.2, 2);
  k.crate(9, 0, -9.6, 0.4, 1);
}
function relay(k: Kit) {
  k.block(0, -2.6, 0, 13, 2.62, 13, { stuff: "slab" });
  wall(k, 0, 0, -4, 8, 3.2, 0);
  wall(k, -4, 0, -1, 6, 3.2, PI / 2, [[-1.6, 1.6, 1, 2.3]]);
  wall(k, 4, 0, -1, 6, 3.2, PI / 2);
  wall(k, 0, 0, 2, 8, 3.2, 0, [[-1, 0.8, 0, 2.3]]);
  k.block(0, 3.2, -1, 9, 0.5, 7, { stuff: "slab" });
  for (const [x, z] of [[-2, -3], [2, -3], [-2, 1], [2, 1]]) k.block(x, 3.7, z, 0.3, 17, 0.3, { stuff: "rust", lean: z > 0 ? -0.09 : 0.09, roll: x > 0 ? 0.09 : -0.09, ghost: true });
  k.prop("dish", 0, 19.6, -1, 0.6);
  k.fixture("forecast", 0, 0, -3.2, 0);
  k.hidden(0, 0, -3.4, 2.4, 1.3, 0.8);
  k.prop("console", 0, 0, -3.4, 0);
  k.terminal(3, 0, -2.8, -0.5, "relay");
  k.crate(-2.9, 0, 0.8, PI / 2, 2);
  k.fixture("lamp", 0, 2.9, -1);
}
function gate(k: Kit) {
  // Stands against the wall of the hall: its front looks back at the forest.
  for (const s of [-1, 1]) {
    k.block(s * 20, -6, -4, 13, 52, 14);
    k.block(s * 15, -6, 4, 3, 40, 5);
    k.block(s * 24, 0, 5, 3, 9, 3);
    k.prop("lamppost", s * 11, 0, 17, s > 0 ? PI : 0);
    k.round(s * 11, 0, 17, 0.18, 5);
  }
  k.block(0, 34, -4, 30, 12, 14);
  k.block(0, -2.5, 11, 34, 2.52, 20, { stuff: "slab" });
  k.block(0, -0.5, 22.6, 20, 0.5, 4, { stuff: "slab" });
  k.fixture("heartlock", 0, 0, 7.4, 0);
  k.hidden(0, 0, 7.4, 1.6, 1.4, 1.2);
  k.terminal(6, 0, 8, -0.3, "gate");
}
const MINOR: ((k: Kit) => void)[] = [
  function corner(k) {
    wall(k, 0, -1, -4, 9, 5.4, 0, [[-1, 1.4, 2, 3.6]]);
    wall(k, -4.4, -1, 0, 8, 3.2, PI / 2);
    k.block(1.4, -0.6, 1.4, 4, 0.9, 3, { yaw: 0.5, stuff: "slab" });
    k.crate(-3, 0, -2.6, 0.6, 1);
  },
  function bunker(k) {
    k.block(0, -1.5, 0, 9, 1.52, 8, { stuff: "slab" });
    wall(k, 0, 0, -3.6, 8, 2.8, 0);
    wall(k, -3.8, 0, 0, 7.4, 2.8, PI / 2);
    wall(k, 3.8, 0, 0, 7.4, 2.8, PI / 2, [[-0.8, 0.8, 1.2, 2]]);
    wall(k, 0, 0, 3.6, 8, 2.8, 0, [[-2.6, -1, 0, 2.3]]);
    k.block(0, 2.8, 0, 9.4, 0.7, 8.6, { stuff: "slab" });
    k.crate(2.4, 0, -2.6, 0, 2);
    k.prop("bunk", -2.6, 0, -2, 0);
    k.hidden(-2.6, 0, -2, 0.9, 0.5, 2);
  },
  function pylon(k) {
    k.block(0, -3, 0, 3.6, 22, 3.6);
    k.block(0, 15, 3.6, 2.4, 2, 5);
    k.block(3, -0.6, 2.4, 3, 1.8, 3, { yaw: 0.4 });
    k.crate(-2.8, 0, 1.2, PI / 2, 1);
  },
  function head(k) {
    // Somebody very large stopped here.
    k.prop("colossus", 0, -0.6, 0, 0);
    k.round(0, -1, -0.8, 3.7, 6.4);
    k.crate(-4.6, 0, 3, 0.5, 2);
  },
  function tram(k) {
    k.prop("tram", 0, 0.1, 0, 0);
    for (const s of [-1, 1]) k.hidden(s * 1.35, 0.1, 0, 0.18, 3, 11);
    k.hidden(0, 0.1, 0, 2.8, 0.75, 11);
    k.hidden(0, 3.1, 0, 2.9, 0.3, 11);
    k.crate(0, 0.85, -3.8, 0, 1);
  },
  function arch(k) {
    for (const s of [-1, 1]) k.block(s * 5, -3, 0, 2.6, 13, 3.4);
    k.block(0, 10, 0, 14, 2, 3.4);
    k.block(3, -0.4, 5, 3.6, 1, 2.4, { yaw: 1, stuff: "slab" });
    k.crate(0, 12, 0, 0, 3);
    // Reached by the fallen beam.
    k.block(15.1, -0.4, 0, 1.8, 0.5, 17, { yaw: -PI / 2, rise: 11.9, stuff: "slab" });
  },
  function pipes(k) {
    for (const [x, z, r] of [[-3, 0, 0.2], [2.6, 2, -0.4]]) {
      k.prop("pipe", x, 0, z, r);
      for (const s of [-1, 1]) k.hidden(x + s * 1.75 * cos(r), 0, z - s * 1.75 * sin(r), 0.3, 3.3, 9, r);
      k.hidden(x, 3.2, z, 3, 0.4, 9, r);
      k.hidden(x, -0.4, z, 3.2, 0.75, 9, r);
    }
    k.crate(-3, 0.35, -1, 0.2, 2);
  },
];
export const MINORS = MINOR.length;

function sluice(k: Kit) {
  k.block(0, -3, 0, 24, 3.02, 26, { stuff: "slab" });
  for (const s of [-1, 1]) {
    k.block(s * 11, 0, -6, 2.4, 9, 2.4);
    k.prop("pipe", s * 16, -0.6, 2, 0.1 * s);
    k.hidden(s * 16, -0.6, 2, 3.7, 3.7, 9, 0.1 * s);
  }
  k.block(0, 9, -6, 25, 1.4, 2.4);
  k.terminal(-6, 0, -9.6, PI, "sluice");
  k.crate(7, 0, -8, PI, 2);
  k.fixture("spring", -8.6, 0, 6);
}
function refinery(k: Kit) {
  k.block(0, -5, 0, 26, 6.2, 18, { stuff: "slab" });
  k.block(15.6, -0.4, 5, 3.4, 0.6, 7, { yaw: -PI / 2, rise: 1.4, stuff: "slab" });
  wall(k, 0, 1.2, -8.8, 26, 9, 0, [[-9, -6, 1.2, 3.4], [2, 7, 4, 7]]);
  wall(k, -12.8, 1.2, 0, 18, 9, PI / 2, [[-4, -1, 0, 3]]);
  wall(k, 0, 1.2, 8.8, 26, 9, 0, [[-10, -6, 1, 4], [-1.6, 1.6, 0, 3], [5, 9, 4, 7]]);
  k.block(-4, 5.2, 0, 17, 0.4, 5, { stuff: "metal" });
  k.block(6.6, 1.2, 0, 2, 0.4, 6.6, { yaw: -PI / 2, rise: 4, stuff: "metal" });
  k.block(-4, 10.2, -1, 19, 0.6, 16, { stuff: "slab" });
  for (const [x, z] of [[-20, -10], [-21, 6], [18, -15]]) {
    k.prop("tank", x, -1, z, x);
    k.round(x, -2, z, 4.2, 10);
  }
  k.terminal(-9, 5.6, 0, PI / 2, "refinery");
  k.crate(-10.6, 1.2, -6, PI / 2, 3);
  k.crate(8, 1.2, -6.6, 0, 3);
  k.fixture("lamp", 0, 8.6, 0);
  k.fixture("socket", -11.4, 5.6, 0, PI / 2);
}
function tanks(k: Kit) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU, r = 14;
    k.prop("tank", sin(a) * r, -1, cos(a) * r, a);
    k.round(sin(a) * r, -2, cos(a) * r, 4.2, 10);
    const b = a + PI / 5;
    k.block(sin(b) * 11.4, 7.9, cos(b) * 11.4, 9.6, 0.3, 2, { yaw: b, stuff: "metal" });
  }
  // Up along a fallen pipe.
  k.block(0, -0.4, -3.9, 2, 0.5, 13, { yaw: PI, rise: 8.1, stuff: "rust" });
  k.crate(0, 8.2, -11.6, 0, 3);
  k.crate(3, 0, 1, 1, 2);
}
function wrecks(k: Kit) {
  for (const [x, z, yaw, lean] of [[-10, -4, 0.4, 0.7], [12, 8, 2.1, 0.55], [2, -18, 1.2, 0.85]]) {
    k.block(x, -2, z, 5, 4.4, 7, { yaw, stuff: "rust" });
    k.block(x + sin(yaw) * 9, 5, z + cos(yaw) * 9, 1.4, 1.4, 24, { yaw, lean, stuff: "rust", ghost: true });
    k.block(x, 2.4, z, 3.6, 2.6, 3.6, { yaw: yaw + 0.3, stuff: "metal" });
    k.block(x + 2.2 * cos(yaw), 2.4, z - 2.2 * sin(yaw), 1.2, 1.2, 2, { yaw, stuff: "rust" });
  }
  k.prop("colossus", 0, -1.4, 8, 2.4, 1.2);
  k.round(0, -1, 7, 4.4, 7);
  k.crate(-10, 5, -4, 0.7, 3);
  k.crate(6, 0, -6, 2, 2);
}
function maw(k: Kit) {
  // A drain as wide as a square. Something breathes under it.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    k.block(sin(a) * 25, -4, cos(a) * 25, 9.2, 5.4 + (i % 3) * 0.5, 4, { yaw: a });
  }
  for (let i = -9; i <= 9; i++) {
    const half = Math.sqrt(23.4 * 23.4 - (i * 2.4) ** 2);
    k.block(i * 2.4, 0, 0, 1, 0.85, half * 2, { stuff: "rust", ghost: true });
    k.block(0, 0.05, i * 2.4, half * 2, 0.7, 1, { stuff: "rust", ghost: true });
  }
  k.round(0, 0, 0, 23.6, 0.84);
  k.block(0, -0.3, 29.6, 5, 0.5, 6, { yaw: PI, rise: 1.6, stuff: "slab" });
  k.terminal(4, 0.4, 28.6, PI, "maw");
}
export function raise(k: Kit, links: { away: number; rise: number; cable: { x: number; y: number; z: number } }) {
  const { id } = k.site;
  if (id === "spire") spire(k, links.away, links.rise, links.cable);
  else if (id === "ruin") MINOR[k.site.index % MINOR.length](k);
  else ({ cradle, nave, pillar, dam, hamlet, glass: greenhouse, crater, relay, gate, sluice, refinery, tanks, wrecks, maw } as Partial<Record<SiteId, (k: Kit) => void>>)[id]?.(k);
}
/** How far from the centre a thing is, in the frame of nobody. */
export const far = (a: { x: number; z: number }, b: { x: number; z: number }) => hypot(a.x - b.x, a.z - b.z);
