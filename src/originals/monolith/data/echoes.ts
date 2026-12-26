// What the walls recorded. Each scene plays by itself when somebody stands where it
// happened, under the light it happened in. Nobody speaks, and two of them may disagree.
import type { SiteId } from "../world/kit";
import type { TraceId } from "./lore";

export type Gesture = "sit" | "sleep" | "bend" | "hold" | "look" | "watch";
export interface Figure {
  /** Wears the face of a player. */
  like?: 0 | 1;
  size?: number;
  /** Second, place in the frame of the site, and where it faces once arrived. */
  keys: [t: number, x: number, z: number, yaw?: number][];
  acts?: [from: number, to: number, what: Gesture][];
  /** Comes and goes. */
  from?: number;
  until?: number;
}
export interface Echo {
  site: SiteId;
  x: number;
  z: number;
  /** Above the floor of the site. */
  y?: number;
  r: number;
  long: number;
  hour?: "day" | "night";
  /** Fires keep it away. */
  dark?: boolean;
  after?: "gate" | "slain" | "power" | "day3" | "day6" | "titan" | "leviathan";
  trace: TraceId;
  cast: Figure[];
}
const PI = Math.PI;
const row = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** Two lines of people on their way to the gate; what they do there depends on who tells it. */
const walkers = (last: (i: number, x: number) => Pick<Figure, "keys" | "acts" | "until">): Figure[] => row(9, (i) => {
  const x = (i % 3) * 2.4 - 2.4, late = Math.floor(i / 3) * 1.7 + (i % 3) * 0.35, z = 20 - Math.floor(i / 3) * 0.6, stop = 3 + Math.floor(i / 3) * 2.6, end = last(i, x);
  return { size: i === 4 ? 0.62 : i === 7 ? 0.74 : 1, from: late, keys: [[late, x, z + 6], [late + 7.5, x, stop, PI], ...end.keys.map(([t, a, b, c]): Figure["keys"][number] => [t + late, a, b, c])], acts: [[late + 8, late + 9.6, "bend"], ...(end.acts ?? []).map(([a, b, c]): [number, number, Gesture] => [a + late, b + late, c])], until: end.until === undefined ? undefined : end.until + late };
});
export const ECHOES = {
  waking: { site: "cradle", x: -1, z: -1, r: 9, long: 17, hour: "night", after: "day3", trace: "e_waking", cast: [
    { like: 0, keys: [[0, -3.9, -4.8, 0], [2.4, -3.9, -4.8, 0], [6, -2.5, 1.8, 0], [9, -2.5, 1.8, 0.9], [15, -3, 13, -0.3]], acts: [[7, 9, "look"]] },
    { like: 1, keys: [[0, -1.2, -4.8, 0], [4, -1.2, -4.8, 0], [7.4, 0.6, 1.4, -0.9], [16, 0.6, 1.4, -0.6]], acts: [[9, 10.6, "hold"]] },
  ] },
  supper: { site: "hamlet", x: 0, z: 15, r: 12, long: 20, hour: "day", trace: "e_supper", cast: [
    { keys: [[0, -1.6, 15, PI / 2]], acts: [[0, 20, "sit"]] },
    { keys: [[0, 1.6, 15, -PI / 2], [9, 1.6, 15, -PI / 2], [18, 13, 22, 1]], acts: [[0, 8.4, "sit"]], until: 17 },
    { keys: [[0, 0, 13.4, 0], [10, 0, 13.4, 0], [19, 12, 21, 1]], acts: [[0, 9.4, "sit"]], until: 17.5 },
    { size: 0.62, keys: [[0, 0, 16.6, PI], [10.4, 0, 16.6, PI], [18, 12.5, 23, 1]], acts: [[0, 9.8, "sit"]], until: 17 },
  ] },
  supper2: { site: "hamlet", x: 0, z: 15, r: 12, long: 16, hour: "night", trace: "e_supper2", cast: [{ keys: [[0, -1.6, 15, PI / 2]], acts: [[0, 6, "sit"], [6, 8, "hold"], [8, 16, "sit"]] }] },
  leaving: { site: "gate", x: 0, z: 9, r: 16, long: 24, hour: "day", after: "day3", trace: "e_leaving", cast: walkers((_, x) => ({ keys: [[10.5, x, 3, PI], [18, x * 0.7, -9, PI]], until: 16.5 })) },
  staying: { site: "gate", x: 0, z: 9, r: 16, long: 26, hour: "night", after: "day3", trace: "e_staying", cast: walkers((i, x) => ({ keys: [[10.5, x * 1.5, 3 + Math.floor(i / 3) * 3, 0]], acts: [[12, 24, "sleep"]], until: 20 })) },
  giving: { site: "nave", x: 0, z: 0, r: 26, long: 22, hour: "night", dark: true, trace: "e_giving", cast: [
    ...row(11, (i): Figure => {
      const a = (i / 11) * PI * 2, x = Math.sin(a) * 9, z = Math.cos(a) * 9;
      return { size: i === 3 ? 0.66 : 1, from: i * 0.35, until: 20 - i * 0.3, keys: [[0, x, z, a + PI]], acts: [[14, 16, "bend"]] };
    }),
    { keys: [[0, 0, 7, PI], [4, 0, 7, PI], [8, 0, 1.6, PI]], acts: [[8.6, 13, "hold"], [13, 14.4, "bend"]], until: 14.4 },
  ] },
  cups: { site: "dam", x: 17.5, z: 14.6, r: 7, long: 15, hour: "day", after: "power", trace: "e_cups", cast: [
    { keys: [[0, 16.2, 14.6, PI / 2]], acts: [[0, 15, "sit"]] }, { keys: [[0, 18.8, 14.6, -PI / 2]], acts: [[0, 15, "sit"]], until: 7 },
  ] },
  ceiling: { site: "pillar", x: 15, z: 14, y: 58, r: 9, long: 15, hour: "day", trace: "e_ceiling", cast: [
    { keys: [[0, 15.5, 14.5, 0.8]], acts: [[5, 11, "hold"]] }, { size: 0.6, keys: [[0, 16.1, 15.1, 0.8]] },
  ] },
  gardener: { site: "glass", x: 7, z: 0, r: 13, long: 19, hour: "day", trace: "e_gardener", cast: [{ keys: [[0, 7, -8, 0], [2, 7, -6, -PI / 2], [5, 7, -6, -PI / 2], [6.5, 7, -2, -PI / 2], [9.5, 7, -2, -PI / 2], [11, 7, 2, -PI / 2], [19, 7, 2, -PI / 2]], acts: [[2.4, 4.4, "bend"], [6.900, 8.900, "bend"], [11.400, 13.400, "bend"], [14, 19, "watch"]] }] },
  copies: { site: "relay", x: 0, z: 7, r: 8, long: 18, hour: "night", trace: "e_copies", cast: row(3, (i): Figure => ({ from: i * 2.2, keys: [[i * 2.2, -5 + i * 0.4, 9 + i * 0.7, 0.8], [i * 2.2 + 4, 0.2 + i * 0.4, 6.6 + i * 0.7, PI], [i * 2.2 + 7, 0.2 + i * 0.4, 6.6 + i * 0.7, PI], [i * 2.2 + 12, 7, 10 + i * 0.7, 1]], acts: [[i * 2.2 + 4.4, i * 2.2 + 6.2, "bend"]], until: i * 2.2 + 11 })) },
  diggers: { site: "crater", x: -6, z: 18, r: 12, long: 15, trace: "e_diggers", cast: [
    { keys: [[0, -7, 19, 1.2], [8.4, -7, 19, 1.2], [13, -22, 27, -1]], acts: [[0.5, 2.5, "bend"], [3, 5, "bend"], [5.5, 7, "bend"]], until: 13 },
    { keys: [[0, -5, 20, -1.6], [7.6, -5, 20, -1.6], [12, -18, 30, -1]], acts: [[1.4, 3.4, "bend"], [4, 6, "bend"]], until: 12 },
  ] },
  queue: { site: "refinery", x: 0, z: 14, r: 12, long: 24, trace: "e_queue", cast: row(6, (i): Figure => {
    const t = i * 2.6, refuse = i === 4;
    return { from: 0, keys: [[0, -1.2 - i * 0.2, 12 + i * 1.5, PI], [1 + t, -1.2 - i * 0.2, 12 + i * 1.5, PI], [3 + t, 0, 11, PI], [6 + t, 0, 11, PI], ...(refuse ? ([[14 + t, -9, 24, -0.6]] as Figure["keys"]) : ([[15 + t, 10, 16 - i * 0.2, 1.4]] as Figure["keys"]))], acts: refuse ? [[4.5 + t, 6 + t, "look"]] : [[3.4 + t, 5.4 + t, "bend"]], until: 13 + t };
  }) },
  feeding: { site: "maw", x: 0, z: 30, r: 12, long: 20, hour: "night", trace: "e_feeding", cast: [
    ...row(6, (i): Figure => ({ from: i * 0.5, until: 14 + i * 0.6, keys: [[0, -6 + i * 2.4, 29.6 + (i % 2) * 0.8, PI]], acts: [[3 + i * 0.9, 5 + i * 0.9, "bend"]] })),
    { size: 0.8, keys: [[0, 0, 33, PI], [12, 0, 33, PI], [15, 0, 30.4, PI]], acts: [[15.4, 20, "sleep"]] },
  ] },
  ahead: { site: "gate", x: 0, z: -70, r: 12, long: 17, after: "gate", trace: "e_ahead", cast: [
    { like: 1, keys: [[0, -1.2, -76, PI], [14, -1.2, -112, PI]], until: 14 }, { like: 0, keys: [[0, 1.2, -76, PI], [7, 1.2, -94, PI], [16, 1.2, -94, 0]], acts: [[9, 16, "watch"]] },
  ] },
  unload: { site: "quay", x: 0, z: 2, r: 13, long: 20, trace: "e_unload", cast: row(5, (i): Figure => {
    const side = i % 2 ? 0.8 : -0.8, late = Math.floor(i / 2) * 1.1;
    return i < 4 ? { from: 0, until: 13, keys: [[0, side, 11 - late, PI], [9, side, -5 - late, PI], [14, side, -10 - late, PI]] } : { from: 0, keys: [[0, 0, 13.4, PI], [8, 0, 0.5, PI], [15, 0, 0.5, PI], [19, 0, -6, PI]], acts: [[9, 12, "hold"], [12, 14.6, "look"]] };
  }) },
  refused: { site: "chain", x: 2, z: 5, r: 12, long: 19, trace: "e_refused", cast: [
    { keys: [[0, 6.5, 3.4, 0], [3, 6.5, 3.4, 0], [6, 1.5, 4.6, -PI / 2], [11, 1.5, 4.6, -PI / 2], [15, -7, 6.6, PI]], acts: [[0, 2.6, "sit"], [15.4, 19, "sit"]] },
    { keys: [[0, -1, 4.6, PI / 2]], acts: [[7, 9.4, "hold"]], until: 13 },
  ] },
  strike: { site: "crucible", x: 0, z: 12, r: 15, long: 26, hour: "day", trace: "e_strike", cast: row(8, (i): Figure => ({ from: i * 0.4, keys: [[0, -8.4 + i * 2.4, 16 + (i % 2) * 2, PI], [3 + i * 0.3, -8.4 + i * 2.4, 11 + (i % 2) * 1.6, PI]], acts: [[4 + i * 0.3, 5.6 + i * 0.3, "bend"], [7 + i * 0.2, 17, "sit"], [17, 25, "sleep"]] })) },
  strike2: { site: "crucible", x: 0, z: 12, r: 15, long: 22, hour: "night", trace: "e_strike2", cast: row(8, (i): Figure => ({ from: i * 0.4, keys: [[0, -8.4 + i * 2.4, 16 + (i % 2) * 2, PI], [3 + i * 0.3, -8.4 + i * 2.4, 11 + (i % 2) * 1.6, i % 2 ? PI / 2 : -PI / 2]], acts: [[4 + i * 0.3, 5.6 + i * 0.3, "bend"], [7 + i * 0.2, 21, "sit"]] })) },
  cribs: { site: "nursery", x: 0, z: 3, r: 14, long: 24, trace: "e_cribs", cast: [{ keys: [[0, -12, 6.4, PI / 2], [3, -8, 6.4, 0], [5, -8, 6.4, 0], [7, -4, 6.4, 0], [16, -4, 6.4, 0], [22, 12, 6.4, PI / 2]], acts: [[3.2, 4.8, "bend"], [7.4, 9, "bend"], [9.4, 15.6, "watch"]] }] },
  mirror: { site: "mirror", x: 0, z: 0.4, r: 7, long: 16, trace: "e_mirror", cast: [{ like: 0, keys: [[0, -0.8, 1.6, 0]], acts: [[3, 13, "look"]] }, { like: 1, keys: [[0, 0.8, 1.6, 0]], acts: [[4, 9, "hold"]] }] },
  unplug: { site: "archive", x: 3, y: 4.7, z: -14, r: 8, long: 17, hour: "night", after: "titan", trace: "e_unplug", cast: [
    { like: 0, keys: [[0, 1, -13, PI / 2], [3, 3.2, -14, 0.6 + PI], [16, 3.2, -14, 0.6 + PI]], acts: [[4, 16, "hold"]] }, { like: 1, keys: [[0, -2, -13, PI / 2], [6, 2.4, -14, 0.9 + PI], [16, 2.4, -14, 0.9 + PI]], acts: [[7, 16, "hold"]] },
  ] },
  ferry: { site: "ferry", x: 0, y: 3, z: 6, r: 14, long: 22, hour: "day", trace: "e_ferry", cast: row(7, (i): Figure => {
    const late = i * 0.8, x = -2.4 + (i % 3) * 2.2, z = 2 + Math.floor(i / 3) * 1.6;
    return { size: i === 3 ? 0.64 : 1, from: late, keys: [[late, 4.6, 15, PI], [late + 6, x, z, 0], [late + 7, x, z, 0]], acts: [[9 + (i % 3) * 0.5, 18, "hold"]], until: 20 };
  }) },
  ferry2: { site: "ferry", x: 14, y: 0, z: 12, r: 14, long: 20, hour: "night", trace: "e_ferry2", cast: row(7, (i): Figure => ({ size: i === 3 ? 0.64 : 1, from: i * 0.3, keys: [[0, 13 + (i % 3) * 1.6, 9 + Math.floor(i / 3) * 1.7, -PI / 2]], acts: [[3 + (i % 3) * 0.5, 14, "hold"]], until: 17 })) },
  beacon: { site: "beacon", x: -3, y: 27.3, z: 3, r: 9, long: 17, hour: "night", trace: "e_beacon", cast: [{ keys: [[0, -4.4, 4.4, -0.8], [9, -4.4, 4.4, -0.8], [11, -2.6, 2.6, -0.8]], acts: [[1.4, 3, "hold"], [3.8, 5.4, "hold"], [6.2, 7.8, "hold"], [11, 16, "watch"]] }] },
  street: { site: "drowned", x: 2, z: 5, r: 14, long: 18, trace: "e_street", cast: [
    { keys: [[0, 1, -4, 0], [6, 1, 5, 0]], acts: [[9, 11.4, "hold"]] }, { size: 0.6, keys: [[0, 1.8, -4, 0], [6, 1.9, 5, 0]], acts: [[6.6, 9.6, "hold"]] },
    { keys: [[0, -6, 9, PI / 2], [12, 9, 9, PI / 2]], until: 11 },
  ] },
  racks: { site: "racks", x: 5, z: 6, r: 12, long: 19, trace: "e_racks", cast: [{ keys: [[0, -4, 7, PI / 2], [5, 5, 6.6, PI / 2], [6, 5, 4.6, PI], [14, 5, 4.6, PI], [18, 14, 7, PI / 2]], acts: [[6.4, 13.4, "hold"]] }] },
  days: { site: "days", x: -6, z: 0, r: 12, long: 24, trace: "e_days", cast: [{ keys: [[0, -1, 8, PI], [4, -6, -1.6, PI], [12, -6, -1.6, PI], [14, -3, 0.4, 1], [17, -6, -1.6, PI]], acts: [[4.4, 11.6, "sit"], [17.4, 23, "sit"]] }] },
  skaters: { site: "zero", x: 0, z: 14, r: 15, long: 26, hour: "day", trace: "e_skaters", cast: [
    { like: 0, keys: row(9, (i): [number, number, number] => [i * 1.5, Math.sin(i * 0.8) * 7, 14 + Math.cos(i * 0.8) * 5]), acts: [[12.4, 24, "look"]] },
    { like: 1, keys: row(17, (i): [number, number, number] => [i * 1.5, Math.sin(i * 0.8 + 2.6) * 7, 14 + Math.cos(i * 0.8 + 2.6) * 5]) },
  ] },
  knock: { site: "lastgate", x: 0, z: -5, r: 11, long: 16, trace: "e_knock", cast: [{ keys: [[0, 0, 5, PI], [4, 0, -8.8, PI], [11, 0, -8.8, PI], [12.4, 0, -7.4, 0]], acts: [[4.6, 6.2, "hold"], [7, 10.6, "bend"], [12.4, 15, "watch"]] }] },
} satisfies Record<string, Echo>;
export type EchoId = keyof typeof ECHOES;
export const ECHO_IDS = Object.keys(ECHOES) as EchoId[];
export const echo = (id: EchoId): Echo => ECHOES[id];

export interface Stand {
  x: number;
  z: number;
  yaw: number | null;
  /** Direction and speed of the walk. */
  vx: number;
  vz: number;
  gesture: Gesture | null;
  /** 0..1 through that gesture. */
  k: number;
  /** 0 not there .. 1 as clear as it gets. */
  here: number;
}
/** Where somebody is at a given second of the scene. */
export function standAt(f: Figure, long: number, t: number): Stand {
  const { keys } = f;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[i + 1], span = b ? b[0] - a[0] : 1, k = b ? Math.min(1, Math.max(0, (t - a[0]) / span)) : 0, vx = b ? (b[1] - a[1]) / span : 0, vz = b ? (b[2] - a[2]) / span : 0, walks = b && Math.hypot(vx, vz) > 0.05 && t >= a[0];
  const g = f.acts?.find(([p, q]) => t >= p && t < q), end = f.until ?? long - 1.5, from = f.from ?? 0, ramp = (x: number) => Math.min(1, Math.max(0, x));
  return { x: a[1] + (b ? (b[1] - a[1]) * k : 0), z: a[2] + (b ? (b[2] - a[2]) * k : 0), yaw: walks ? Math.atan2(vx, vz) : (a[3] ?? null), vx: walks ? vx : 0, vz: walks ? vz : 0, gesture: g?.[2] ?? null, k: g ? (t - g[0]) / (g[1] - g[0]) : 0, here: ramp((t - from) / 1.4) * ramp((end + 1.5 - t) / 1.5) };
}
