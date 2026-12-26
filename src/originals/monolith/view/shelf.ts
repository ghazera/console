// Every model of the game, ready to be drawn: one geometry each, few materials.
import * as THREE from "three";
import { geometry, readModels, type Library, type Model } from "../../common/models";
import url from "../assets/models.bin?url";
import { lean } from "./lean";
import { matter, plantDepth, type Band } from "./matter";
import { SHADOW } from "./suns";

const PLANTS = new Set(["palm", "frostpine", "kelp", "snowberry", "oak", "filin", "pine", "elder", "deadwood", "mangrove", "bush", "flax", "reed", "fern", "bulb", "cap", "lume", "stick", "ivy", "maw-petal", "strands", "charwood", "gill", "cinderbush", "glowcap", "silkweb", "palefern", "pepperplant", "bloomplant"]);
export const isPlant = (name: string) => PLANTS.has(name.replace(/-far$/, ""));
export class Shelf {
  readonly library: Library;
  readonly thing = matter("thing");
  readonly plant = matter("flora");
  readonly plantShade = plantDepth();
  private made = new Map<string, THREE.BufferGeometry>();
  constructor(library: Library) {
    this.library = library;
  }
  static async load(tell?: (share: number) => void) {
    return new Shelf(await readModels(url, tell));
  }
  model(name: string): Model {
    const m = this.library.get(name);
    if (!m) throw new Error(`modèle absent : ${name}`);
    return m;
  }
  has(name: string) {
    return this.library.has(name);
  }
  /** "-lean" after a name asks for its lightest version. */
  shape(name: string): THREE.BufferGeometry {
    let g = this.made.get(name);
    if (!g) this.made.set(name, (g = name.endsWith("-lean") ? lean(this.shape(name.slice(0, -5))) : geometry(this.model(name))));
    return g;
  }
  mesh(name: string, material?: THREE.Material, far = false) {
    const plant = isPlant(name), m = new THREE.Mesh(this.shape(name), material ?? (plant ? this.plant : this.thing));
    if (plant) m.customDepthMaterial = this.plantShade;
    shades(m, far);
    return m;
  }
  crowd(name: string, most: number, band?: Band) {
    const plant = isPlant(name), m = new THREE.InstancedMesh(this.shape(name), plant ? (band ? matter("flora", { band }) : this.plant) : this.thing, most);
    if (plant) m.customDepthMaterial = this.plantShade;
    m.count = 0;
    shades(m, false);
    return m;
  }
  dispose() {
    this.made.forEach((g) => g.dispose());
    [this.thing, this.plant, this.plantShade].forEach((m) => m.dispose());
  }
}
export function shades<T extends THREE.Object3D>(m: T, far: boolean, roof = false) {
  m.castShadow = m.receiveShadow = true;
  m.layers.enable(SHADOW.near);
  if (far) m.layers.enable(SHADOW.far);
  if (roof) m.layers.enable(SHADOW.roof);
  return m;
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export const placed = (x: number, y: number, z: number, yaw: number, scale: number) => m4.compose(p4.set(x, y, z), q4.setFromAxisAngle(UP, yaw), s4.setScalar(scale));
