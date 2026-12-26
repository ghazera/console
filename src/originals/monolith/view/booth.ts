// The mirror of the workshop: one view per player, over whatever is behind the menu.
// It turns, comes closer, and tells where each handle of a body is on the screen.
import * as THREE from "three";
import { LOOKS, PARTS, PART_IDS, tintOf, type Look, type PartId } from "../data/looks";
import { newHero } from "../sim/hero";
import type { Hero, World } from "../sim/state";
import { Folk } from "./folk";
import { Lamps } from "./lamps";
import { loadSurfaces } from "./matter";
import { moved } from "./mould";
import { scape } from "./scape";
import type { Shelf } from "./shelf";

const { sin, cos, tan, PI, min, max, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** The bone each handle is fastened to. */
const BONE: Partial<Record<PartId, string>> = { size: "spine", shoulders: "chest", chest: "chest", belly: "spine", hips: "hips", arms: "armL", hands: "handL", legs: "legL", feet: "footL", neck: "neck" };
/** What the eye settles on: height on the body, how much of it is seen, and from which side. */
const FOCUS: Record<string, [y: number, span: number, yaw: number]> = { body: [0.93, 2.42, 0.32], face: [1.662, 0.45, 0.26], head: [1.69, 0.64, 0.45], chest: [1.24, 1.62, 0.35], waist: [0.78, 1.5, 0.3], feet: [0.2, 0.85, 0.5], back: [1.22, 1.3, PI - 0.6] };
const APART = 30;
export interface Seen {
  x: number;
  y: number;
  /** Whether it is on the side one can see. */
  near: boolean;
}
class View {
  yaw = 0.32;
  goal = 0.32;
  y = 0.93;
  span = 2.42;
  zoom = 1;
  shift = 0;
  focus = "body";
  spin = 0;
  folk: Folk | null = null;
  ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  hero: Hero;
  readonly spots = new Map<PartId, Seen>();
  constructor(hero: Hero, ring: View["ring"]) {
    this.hero = hero;
    this.ring = ring;
  }
}
export class Booth {
  readonly views: View[];
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(22, 1, 0.1, 60);
  private sun = new THREE.DirectionalLight("#ffe9cc", 3);
  private rim = new THREE.DirectionalLight("#8fd2e2", 3.4);
  private lamps: Lamps;
  private world: World;
  private shelf: Shelf;
  private time = 0;
  private size = { w: 0, h: 0 };
  constructor(canvas: HTMLCanvasElement, shelf: Shelf, count: number) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" })), { scene, sun, rim } = this;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.setClearColor(0, 0);
    r.setScissorTest(true);
    this.shelf = shelf;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.006;
    sun.shadow.radius = 5;
    scene.add(sun, sun.target, rim, rim.target, new THREE.HemisphereLight("#dfe9ee", "#7a6a55", 1.25));
    this.lamps = new Lamps(scene);
    const stone = new THREE.MeshStandardMaterial({ color: "#3b4441", roughness: 0.95 });
    this.views = Array.from({ length: count }, (_, i) => {
      const hero = Object.assign(newHero(i, LOOKS[i], { x: i * APART, y: 0, z: 0, yaw: 0 }), { here: true, grounded: true, held: 7 }), plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.09, 72), stone), ring = new THREE.Mesh(new THREE.TorusGeometry(0.655, 0.006, 8, 90).rotateX(PI / 2), new THREE.MeshBasicMaterial());
      plinth.receiveShadow = true;
      plinth.position.set(i * APART, -0.045, 0);
      ring.position.set(i * APART, -0.05, 0);
      scene.add(plinth, ring);
      return new View(hero, ring);
    });
    this.world = { time: 0, heroes: this.views.map((v) => v.hero), pieces: new Map() } as unknown as World;
  }
  async ready() {
    await loadSurfaces(scape.uAlbedo.value ? (scape.uAlbedo.value.image as { width: number }).width : 512);
  }
  dress(i: number, look: Look) {
    const v = this.views[i];
    v.ring.material.color.set(tintOf(look));
    if (v.folk) return v.folk.wear(look);
    v.hero.look = look;
    v.folk = new Folk(v.hero, this.shelf, this.lamps);
    v.folk.stiff = true;
    this.scene.add(v.folk.root);
  }
  /** Turns towards another part, and forgets how one had turned it before. */
  look(i: number, focus: string) {
    const v = this.views[i];
    if (v.focus === focus) return;
    const old = FOCUS[v.focus], next = FOCUS[focus];
    v.focus = focus;
    v.zoom = 1;
    if (old[2] !== next[2]) v.goal = next[2] * (i ? -1 : 1) + Math.round((v.goal - next[2]) / (2 * PI)) * 2 * PI;
  }
  twirl(i: number) {
    this.views[i].goal += 2 * PI;
  }
  turn(i: number, by: number, closer = 0) {
    const v = this.views[i];
    v.goal += by;
    v.zoom = min(1.6, max(0.55, v.zoom * (1 - closer)));
  }
  /** `shift` moves the picture aside, in pixels, for each view. */
  draw(dt: number, shift: number[]) {
    const { renderer: r, camera: c, sun, rim } = this, el = r.domElement, w = el.clientWidth, h = el.clientHeight, n = this.views.length;
    if (!w || !h) return;
    if (this.size.w !== w || this.size.h !== h) {
      this.size = { w, h };
      r.setPixelRatio(min(devicePixelRatio || 1, 2));
      r.setSize(w, h, false);
    }
    this.time += dt;
    this.world.time = this.time;
    // No haze in here. The game sets its own air again when it goes on.
    scape.uHaze.value.set(0, 0.012, 0, 0);
    scape.uSubmerged.value = scape.uFlash.value = scape.uLamps.value = scape.uWet.value = 0;
    scape.uLight.value.setRGB(1, 1, 1);
    const wide = w / n, k = 1 - exp(-dt * 6.5);
    this.views.forEach((v, i) => {
      const f = v.folk;
      if (!f) return;
      const x = i * APART, [y0, span] = FOCUS[v.focus], form = v.hero.look.form, y = moved(form, V(0, y0, 0)).y;
      v.y += (y - v.y) * k;
      v.span += (span * v.zoom * (v.focus === "body" || v.focus === "waist" ? y / y0 : 1) - v.span) * k;
      v.yaw += (v.goal - v.yaw) * (1 - exp(-dt * 5));
      v.shift += ((shift[i] ?? 0) - v.shift) * k;
      f.update(this.world, { x, y: 0, z: 0, yaw: v.yaw, eye: 0 }, dt, () => 0);
      const far = v.span / 2 / tan((c.fov * PI) / 360), over = v.span > 1.8 ? 0.16 : 0.02;
      c.aspect = wide / h;
      c.position.set(x, v.y + over, far);
      c.lookAt(x, v.y - (v.span > 1.8 ? 0.015 : 0), 0);
      c.setViewOffset(wide, h, -v.shift, 0, wide, h);
      const reach = max(0.32, v.span * 0.6);
      sun.target.position.set(x, v.y, 0);
      sun.position.set(x + (i ? 1.7 : -1.7), v.y + 2.3, 2.9);
      rim.target.position.set(x, v.y, 0);
      rim.position.set(x + (i ? -2.4 : 2.4), v.y + 1.6, -2.6);
      if (Math.abs(sun.shadow.camera.top - reach) > 0.01) {
        Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 8 });
        sun.shadow.camera.updateProjectionMatrix();
      }
      this.scene.updateMatrixWorld();
      c.updateMatrixWorld();
      r.setViewport(i * wide, 0, wide, h);
      r.setScissor(i * wide, 0, wide, h);
      r.render(this.scene, c);
      this.point(v, f, wide, h);
    });
  }
  /** Where the handles of a body are, in pixels from the corner of its own view. */
  private point(v: View, f: Folk, w: number, h: number) {
    const { camera: c } = this, { skeleton } = f.root;
    for (const id of PART_IDS) {
      const at = PARTS[id].at, bone = f.rig.get(BONE[id] ?? "head"), n = skeleton.bones.indexOf(bone), p = moved(v.hero.look.form, V(...at)), ahead = Math.atan2(at[0] * 0.75, max(0.02, at[2])) + v.yaw;
      p.applyMatrix4(skeleton.boneInverses[n]).applyMatrix4(bone.matrixWorld).project(c);
      v.spots.set(id, { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h, near: cos(ahead) > -0.1 || Math.abs(sin(ahead)) > 0.98 });
    }
  }
  dispose() {
    this.views.forEach((v) => v.folk?.release(this.lamps));
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
