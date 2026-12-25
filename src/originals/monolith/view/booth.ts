// The mirror of the character screen: both explorers on their own, over the menu's picture.
import * as THREE from "three";
import { LOOKS } from "../data/looks";
import { newHero } from "../sim/hero";
import type { Hero, Look, World } from "../sim/state";
import { Folk } from "./folk";
import { Lamps } from "./lamps";
import { loadSurfaces } from "./matter";
import { scape } from "./scape";
import type { Shelf } from "./shelf";

const same = (a: Look, b: Look) => a.suit === b.suit && a.skin === b.skin && a.hair === b.hair && a.tint === b.tint;
export class Booth {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(24, 1, 0.1, 40);
  private lamps: Lamps;
  private folk: (Folk | null)[] = [null, null];
  private heroes: Hero[];
  private world: World;
  private shelf: Shelf;
  private time = 0;
  private size = { w: 0, h: 0 };
  /** The one being dressed turns to be looked at. */
  turn = [0, 0];
  constructor(canvas: HTMLCanvasElement, shelf: Shelf) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.setClearColor(0, 0);
    this.shelf = shelf;
    this.heroes = [0, 1].map((i) => Object.assign(newHero(i, LOOKS[i], { x: 0, y: 0, z: 0, yaw: 0 }), { here: true, grounded: true, held: 7 }));
    this.world = { time: 0, heroes: this.heroes, pieces: new Map() } as unknown as World;
    const { scene } = this, sun = new THREE.DirectionalLight("#ffe6c2", 3.2), rim = new THREE.DirectionalLight("#7fc8d8", 2.6);
    sun.position.set(-3, 4, 5);
    rim.position.set(4, 3, -5);
    scene.add(sun, rim, new THREE.HemisphereLight("#dfeaf0", "#6b5a44", 1.3));
    this.lamps = new Lamps(scene);
  }
  async ready() {
    await loadSurfaces(scape.uAlbedo.value ? (scape.uAlbedo.value.image as { width: number }).width : 512);
    // No haze in here.
    scape.uHaze.value.set(0, 0.012, 0, 0);
    scape.uSubmerged.value = scape.uFlash.value = scape.uLamps.value = scape.uWet.value = 0;
    scape.uLight.value.setRGB(1, 1, 1);
  }
  dress(looks: Look[]) {
    this.heroes.forEach((h, i) => {
      const old = this.folk[i];
      if (old && same(h.look, looks[i])) return;
      if (old) {
        old.root.removeFromParent();
        old.release(this.lamps);
      }
      h.look = { ...looks[i] };
      this.folk[i] = new Folk(h, this.shelf, this.lamps);
      this.scene.add(this.folk[i]!.root);
    });
  }
  draw(dt: number) {
    const { renderer: r, camera: c } = this, el = r.domElement, k = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    if (this.size.w !== w || this.size.h !== h) {
      this.size = { w, h };
      r.setPixelRatio(k);
      r.setSize(w, h, false);
      c.aspect = w / h;
      c.updateProjectionMatrix();
    }
    this.time += dt;
    this.world.time = this.time;
    // Both stand in the middle of their own column.
    c.position.set(0, 1.12, 5.9);
    c.lookAt(0, 0.98, 0);
    const half = Math.tan((c.fov * Math.PI) / 360) * 5.9 * c.aspect;
    this.folk.forEach((f, i) => {
      if (!f) return;
      const yaw = (i ? -0.32 : 0.32) + this.turn[i];
      f.update(this.world, { x: (i ? 1 : -1) * Math.min(0.62, half * 0.45), y: 0, z: 0, yaw, eye: 0 }, dt, () => 0);
      f.root.updateMatrixWorld(true);
    });
    this.scene.updateMatrixWorld();
    c.updateMatrixWorld();
    r.render(this.scene, c);
  }
  dispose() {
    this.folk.forEach((f) => f?.release(this.lamps));
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
