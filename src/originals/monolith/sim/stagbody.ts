import type { Site } from "../world/kit";
import type { Stag } from "./state";
export const newBodyStag = (at: Site): Stag => ({
  x: at.x, y: at.level + 0.15, z: at.z, vx: 0, vy: 0, vz: 0, radius: 1.3, height: 4, grounded: true, floor: null, steep: 0, bumped: null,
  yaw: at.yaw, health: 1, most: 1, phase: 1, mood: "asleep", t: 0, shell: 2, foe: -1, done: false, side: 1, marks: [], waves: [], columns: Array.from({ length: 6 }, () => true), pause: 1, last: "asleep", away: 0, stride: 0, sore: 0, beat: 0, engaged: false, lift: 0, due: 0,
});
