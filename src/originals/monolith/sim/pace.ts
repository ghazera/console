// How far one step goes. Shared by the rules, which hear the steps, and by the picture, which draws them.
import { clamp, hypot, sin, wrap } from "../world/noise";

const { atan2, abs } = Math;
/** Metres per second, and the length of one step at that speed. */
const STEPS: [number, number][] = [[0, 0.34], [2.3, 0.78], [4.7, 1.5], [7.4, 2.02], [9, 2.3]];
/** Length of a step, in metres: longer when one goes faster, shorter sideways, backwards or bent low. */
export function pace(h: { vx: number; vz: number; yaw: number; crouch: boolean }): number {
  const v = hypot(h.vx, h.vz);
  let i = 1;
  while (i < STEPS.length - 1 && STEPS[i][0] < v) i++;
  const [a, b] = [STEPS[i - 1], STEPS[i]], long = a[1] + (b[1] - a[1]) * clamp((v - a[0]) / (b[0] - a[0]));
  if (v < 0.2) return long;
  const off = wrap(atan2(h.vx, h.vz) - h.yaw), back = abs(off) > 1.85 ? 0.84 : 1, side = 1 - 0.22 * abs(sin(off));
  return (h.crouch ? 0.36 + 0.15 * v : long) * back * side;
}
