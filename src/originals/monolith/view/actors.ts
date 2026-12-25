import * as THREE from "three";
import type { Happening, World } from "../sim/state";
import type { Lamps } from "./lamps";
import type { Shelf } from "./shelf";
import type { Traces } from "./traces";
export class Actors {
  readonly group = new THREE.Group();
  constructor(world: World, shelf: Shelf, lamps: Lamps, traces: Traces) {
    void world; void shelf; void lamps; void traces;
  }
  cue(h: Happening) { void h; }
  update(dt: number) { void dt; }
  close(id: number, d: number) { void id; void d; }
  show(eye: THREE.Vector3, id: number) { void eye; void id; }
  dispose() {}
}
