import * as THREE from "three";
import type { Happening, World } from "../sim/state";
import type { Lamps } from "./lamps";
import type { Weather } from "./weather";
export class Effects {
  readonly group = new THREE.Group();
  constructor(world: World, lamps: Lamps) { void world; void lamps; }
  cue(h: Happening) { void h; }
  update(dt: number) { void dt; }
  show(eye: THREE.Vector3, view: number, weather: Weather) { void eye; void view; void weather; }
  rings(out: THREE.Vector4[], eye: THREE.Vector3) { void out; void eye; }
  dispose() {}
}
