// Three trains of waves. Bodies, boats and the drawn surface all read the same ones.
import { cos, sin } from "./noise";

/** Direction, metres to radians, radians per second, share of the height. */
export const TRAINS: [x: number, z: number, k: number, w: number, a: number][] = [[0.8, 0.6, 0.105, 1.01, 0.52], [-0.35, 0.937, 0.17, 1.29, 0.3], [0.97, -0.243, 0.31, 1.74, 0.18]];
/** Metres the highest wave can reach, for a wind between 0 and 1. */
export const surge = (wind: number) => 0.13 + 1.15 * wind;
export const swell = (x: number, z: number, t: number, wind: number) => surge(wind) * TRAINS.reduce((h, [dx, dz, k, w, a]) => h + a * sin((x * dx + z * dz) * k - t * w), 0);
/** Its slope along both axes. */
export function lean(x: number, z: number, t: number, wind: number) {
  let sx = 0, sz = 0;
  for (const [dx, dz, k, w, a] of TRAINS) {
    const c = a * k * cos((x * dx + z * dz) * k - t * w);
    sx += dx * c;
    sz += dz * c;
  }
  const s = surge(wind);
  return { x: sx * s, z: sz * s };
}
