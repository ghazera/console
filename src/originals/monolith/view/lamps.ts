// Small lights. There may be dozens in the world, but only a handful reach each view:
// the ones that matter most from where it stands.
import * as THREE from "three";
import { hypot } from "../world/noise";
import { POINTS } from "./scape";

export interface Lamp {
  x: number;
  y: number;
  z: number;
  color: string;
  power: number;
  reach: number;
  /** 0..1, given how dark it is. */
  on: (night: number) => number;
}
export class Lamps {
  private all = new Set<Lamp>();
  private pool: THREE.PointLight[] = [];
  constructor(scene: THREE.Scene) {
    for (let i = 0; i < POINTS; i++) {
      const l = new THREE.PointLight("#ffffff", 0, 10, 1.6);
      l.layers.enableAll();
      this.pool.push(l);
      scene.add(l);
    }
  }
  fixed(l: Lamp) {
    this.all.add(l);
    return l;
  }
  remove(l: Lamp) {
    this.all.delete(l);
  }
  /** The same lights, for shaders of their own. */
  shine(at: THREE.Vector4[], tint: THREE.Color[]) {
    this.pool.forEach((p, i) => {
      at[i].set(p.position.x, p.position.y, p.position.z, p.intensity * 0.12);
      tint[i].copy(p.color);
    });
  }
  /** Hands the pool to the best candidates for this eye. */
  light(eye: THREE.Vector3, night: number) {
    const best: [number, Lamp, number][] = [];
    for (const l of this.all) {
      const d = hypot(l.x - eye.x, l.y - eye.y, l.z - eye.z);
      if (d > 55 + l.reach) continue;
      const on = l.on(night);
      if (on > 0.01) best.push([(l.power * on) / (12 + d * d), l, on * Math.min(1, (55 + l.reach - d) / 12)]);
    }
    best.sort((a, b) => b[0] - a[0]);
    this.pool.forEach((p, i) => {
      const b = best[i];
      p.intensity = b ? b[1].power * b[2] : 0;
      if (!b) return;
      p.position.set(b[1].x, b[1].y, b[1].z);
      p.distance = b[1].reach;
      p.color.set(b[1].color);
      p.updateMatrixWorld();
    });
  }
}
