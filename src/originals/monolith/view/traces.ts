// Where things were a step ago, so that the picture moves between two steps.
import type { World } from "../sim/state";
import { WARDEN_KINDS } from "../sim/wardens";
import { wrap } from "../world/noise";

interface Body {
  x: number;
  y: number;
  z: number;
  yaw?: number;
  eyeYaw?: number;
}
export interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  eye: number;
}
export class Traces {
  alpha = 1;
  private past = new WeakMap<object, Pose>();
  mark(w: World) {
    for (const h of w.heroes) if (h?.here) this.keep(h);
    for (const b of w.beasts) this.keep(b);
    for (const d of w.drops) this.keep(d);
    for (const s of w.shots) this.keep(s);
    this.keep(w.stag);
    for (const r of w.rigs) this.keep(r);
    for (const k of WARDEN_KINDS) if (w.wardens[k].engaged) this.keep(w.wardens[k]);
  }
  private keep(o: Body) {
    const p = this.past.get(o);
    if (p) Object.assign(p, { x: o.x, y: o.y, z: o.z, yaw: o.yaw ?? 0, eye: o.eyeYaw ?? 0 });
    else this.past.set(o, { x: o.x, y: o.y, z: o.z, yaw: o.yaw ?? 0, eye: o.eyeYaw ?? 0 });
  }
  of(o: Body): Pose {
    const p = this.past.get(o), yaw = o.yaw ?? 0, eye = o.eyeYaw ?? 0, k = this.alpha;
    // Whoever jumped somewhere else did not slide there.
    if (!p || (o.x - p.x) ** 2 + (o.y - p.y) ** 2 + (o.z - p.z) ** 2 > 9) return { x: o.x, y: o.y, z: o.z, yaw, eye };
    return { x: p.x + (o.x - p.x) * k, y: p.y + (o.y - p.y) * k, z: p.z + (o.z - p.z) * k, yaw: p.yaw + wrap(yaw - p.yaw) * k, eye: p.eye + wrap(eye - p.eye) * k };
  }
}
