// The shared rig, dressed with the material of this place.
import type * as THREE from "three";
import { Rig as Body } from "../../common/motion";
import { costume, matter, type Costume } from "./matter";
import { geometry, type Library } from "./models";

export * from "../../common/motion";
export class Rig extends Body {
  look: Costume;
  constructor(library: Library, name: string, tint = "#ffffff", visor?: string, flat = false, shared?: THREE.BufferGeometry) {
    const model = library.get(name)!, look = costume(tint, visor);
    super(model, shared ?? geometry(model), matter(look), flat);
    this.look = look;
  }
}
