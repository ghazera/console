// Grass: small tufts sown in cells around the cameras. It leans with the wind, parts
// under feet, and never grows through a floor.
import * as THREE from "three";
import type { World } from "../sim/state";
import { HALLS, regionAt, sheltered } from "../world/land";
import { clamp, floor, hash, hypot, max, min, mix } from "../world/noise";
import type { Ground } from "./ground";
import { matter } from "./matter";

const CELL = 8;
/** Nine blades fanned out; thin ones first, so that a shorter draw still looks full. */
function tuft() {
  const position: number[] = [], normal: number[] = [], blade: number[] = [], index: number[] = [], count = 9;
  for (let i = 0; i < count; i++) {
    const a = (i * 2.399) % 6.283, r = 0.05 + 0.13 * hash(i, 3), lean = 0.1 + 0.3 * hash(i, 5), tall = 0.62 + 0.5 * hash(i, 7), wide = 0.02 + 0.012 * hash(i, 9), flower = i === count - 1;
    const c = Math.cos(a), s = Math.sin(a), first = position.length / 3;
    for (const [k, w] of [[0, 1], [0.5, 0.82], [1, 0.02]]) for (const side of k === 1 ? [0] : [-1, 1]) {
      const out = r + lean * k * k * tall;
      position.push(c * out - s * wide * w * side, k * tall * (1 - lean * k * 0.35), s * out + c * wide * w * side);
      blade.push(k, side, i / count, flower ? 1 : 0);
    }
    index.push(first, first + 1, first + 2, first + 1, first + 3, first + 2, first + 2, first + 3, first + 4);
    if (flower) {
      // A head of petals, folded away unless this tuft is in bloom.
      const top = [c * (r + lean * tall), tall * (1 - lean * 0.35), s * (r + lean * tall)], at = position.length / 3, tilt = 0.75, n = 15;
      position.push(top[0], top[1] - 0.012, top[2]);
      blade.push(1, 0, 0, 2);
      for (let p = 0; p < n; p++) {
        // Five round petals, cupped, turned towards whoever walks by.
        const k = p % 3, b = (((p - k) / 3 + [0, 0.27, 0.73][k]) / 5) * 6.283, q = k ? 0.044 : 0.017, x = Math.cos(b) * q, z = Math.sin(b) * q, y = k ? 0.016 : 0.004, u = x * Math.cos(tilt) + y * Math.sin(tilt), v = y * Math.cos(tilt) - x * Math.sin(tilt);
        position.push(top[0] + c * u - s * z, top[1] + v, top[2] + s * u + c * z);
        blade.push(1, k ? 1 : 0.35, 0, 2);
        index.push(at, at + 1 + p, at + 1 + ((p + 1) % n), at, at + 1 + ((p + 1) % n), at + 1 + p);
      }
    }
  }
  for (let i = 0; i < position.length; i += 3) {
    const l = hypot(position[i], position[i + 2]) || 1;
    normal.push((position[i] / l) * 0.6, 0.8, (position[i + 2] / l) * 0.6);
  }
  return { position: new THREE.BufferAttribute(new Float32Array(position), 3), normal: new THREE.BufferAttribute(new Float32Array(normal), 3), blade: new THREE.BufferAttribute(new Float32Array(blade), 4), index: new THREE.BufferAttribute(new Uint16Array(index), 1) };
}
interface Cell {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry> | null;
  x: number;
  z: number;
  n: number;
}
export class Grass {
  readonly group = new THREE.Group();
  /** Tufts in a cell where it grows thick, and how far it goes. */
  density = 300;
  radius = 40;
  private cells = new Map<string, Cell>();
  private shape = tuft();
  private material = matter("grass");
  private world: World;
  private ground: Ground;
  constructor(world: World, ground: Ground) {
    this.world = world;
    this.ground = ground;
  }
  quality(density: number, radius: number) {
    if (this.density === density && this.radius === radius) return;
    this.density = density;
    this.radius = radius;
    this.clear();
    this.material.userData.reach.value.set(radius * 0.62, radius);
  }
  private sow(i: number, j: number): Cell {
    const { world: w, ground, density } = this, x0 = i * CELL, z0 = j * CELL, spot: number[] = [], way: number[] = [], cell: Cell = { mesh: null, x: x0 + CELL / 2, z: z0 + CELL / 2, n: 0 };
    const region = regionAt(z0), hall = HALLS[region];
    if (!density || region === 2 || region === 5 || hypot(cell.x - hall.x, cell.z - hall.z) > hall.r - 4 || sheltered(cell.x, cell.z) > 0) return cell;
    const slope = w.land.slope(cell.x, cell.z);
    // The paint is read at the corners, tufts look in between.
    const corners = [0, 1, 2, 3].map((k) => {
      const x = x0 + (k & 1) * CELL, z = z0 + (k >> 1) * CELL, p = ground.painter.paint(x, z, w.land.soil(x, z), w.land.slope(x, z));
      return [p[0] + p[5] * 0.55 + p[1] * 0.12, p[5]];
    });
    for (let n = 0; n < density; n++) {
      const u = hash(i * 31 + n, j, 1), v = hash(i, j * 37 + n, 2), x = x0 + u * CELL, z = z0 + v * CELL;
      const thick = mix(mix(corners[0][0], corners[1][0], u), mix(corners[2][0], corners[3][0], u), v), moss = mix(mix(corners[0][1], corners[1][1], u), mix(corners[2][1], corners[3][1], u), v);
      const roll = hash(n, i, j + 5), road = w.land.roadAt(x, z);
      if (roll > thick * (region === 3 ? 0.7 : 1.25) - 0.12 || road < 1.3 + roll) continue;
      const y = w.land.soil(x, z), over = y - hall.water;
      if (over < (region === 4 ? 1.5 : 0.22) || slope > 0.95 || w.space.floorAt(x, z, y + 0.7).y > y + 0.03) continue;
      const broad = hash(floor(x / 5), floor(z / 5), 9), whim = hash(n, j, i), size = (0.42 + 0.5 * whim) * (0.75 + 0.55 * min(1, thick)) * (1 - moss * 0.35) * [1, 0.95, 1, 0.72, 1.05, 0][region], bloom = region === 3 ? whim > 0.9 : !region && whim > 0.82 && broad > 0.6;
      spot.push(x, y - 0.03, z, size);
      // Colour: dark and blue in the shade of moss, straw on dry ground.
      const dry = clamp(broad * 0.55 + whim * 0.35 - moss * 0.5 + (over > 26 ? 0.3 : 0)), c = region === 3 ? [104 + dry * 34, 136 + dry * 20, 142 + whim * 20] : region === 4 ? [118 + dry * 62, 142 + dry * 22, 78 + dry * 30] : region ? [98 + dry * 58, 104 + dry * 20, 58] : [88 + dry * 74, 122 + dry * 22, 52 + dry * 24];
      way.push(c[0], c[1], c[2], bloom ? 40 + floor(broad * 5.99) * 36 : 0);
    }
    if (!spot.length) return cell;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", this.shape.position);
    g.setAttribute("normal", this.shape.normal);
    g.setAttribute("blade", this.shape.blade);
    g.setIndex(this.shape.index);
    g.setAttribute("spot", new THREE.InstancedBufferAttribute(new Float32Array(spot), 4));
    g.setAttribute("way", new THREE.InstancedBufferAttribute(new Uint8Array(way), 4, true));
    cell.n = g.instanceCount = spot.length / 4;
    const ys = spot.filter((_, k) => k % 4 === 1);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cell.x, (max(...ys) + min(...ys)) / 2 + 0.4, cell.z), CELL * 0.75 + (max(...ys) - min(...ys)) / 2);
    const m = new THREE.Mesh(g, this.material);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    cell.mesh = m;
    this.group.add(m);
    return cell;
  }
  /** Something was built or taken away here. */
  disturb(x: number, z: number, r: number) {
    for (const [k, c] of this.cells) if (hypot(c.x - x, c.z - z) < r + CELL * 0.75) this.drop(k, c);
  }
  private drop(k: string, c: Cell) {
    if (c.mesh) {
      this.group.remove(c.mesh);
      c.mesh.geometry.dispose();
    }
    this.cells.delete(k);
  }
  clear() {
    for (const [k, c] of this.cells) this.drop(k, c);
  }
  update(eyes: ({ x: number; z: number } | null)[], budget: number) {
    const r = this.radius + CELL * 0.7;
    for (const [k, c] of this.cells) if (eyes.every((e) => !e || hypot(e.x - c.x, e.z - c.z) > r + 10)) this.drop(k, c);
    for (const e of eyes) {
      if (!e) continue;
      const n = Math.ceil(r / CELL), ci = floor(e.x / CELL), cj = floor(e.z / CELL);
      // Rings from the middle: what is closest comes first.
      for (let ring = 0; ring <= n && budget > 0; ring++) for (let a = -ring; a <= ring && budget > 0; a++) for (let b = -ring; b <= ring && budget > 0; b++) {
        if (max(Math.abs(a), Math.abs(b)) !== ring) continue;
        const i = ci + a, j = cj + b, k = `${i}:${j}`;
        if (this.cells.has(k) || hypot((i + 0.5) * CELL - e.x, (j + 0.5) * CELL - e.z) > r) continue;
        this.cells.set(k, this.sow(i, j));
        budget--;
      }
    }
  }
  /** Before a view is drawn: only its own cells, thinner with distance. */
  show(eye: { x: number; z: number }) {
    for (const c of this.cells.values()) {
      if (!c.mesh) continue;
      const d = hypot(eye.x - c.x, eye.z - c.z);
      c.mesh.visible = d < this.radius + CELL * 0.7;
      c.mesh.geometry.instanceCount = Math.ceil(c.n * mix(1, 0.4, clamp((d - 10) / (this.radius - 10))));
    }
  }
  dispose() {
    this.clear();
    this.material.dispose();
  }
}
