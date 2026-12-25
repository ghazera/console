// The lamp of a hall and its shadows. Each view owns three of them: what is close,
// what is far, and what lies under a roof. Far ones are only drawn now and then.
import * as THREE from "three";

/** Layers an object joins to be seen by a shadow. */
export const SHADOW = { near: 1, far: 2, roof: 3 } as const;
export const MIRROR = 4;
/** Things only one of the two views may see. */
export const ONLY = [8, 9] as const;

const UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export class Suns {
  readonly lights: THREE.DirectionalLight[];
  private dummy = new THREE.OrthographicCamera(-0.001, 0.001, 0.001, -0.001, 0.01, 0.02);
  private speck = new THREE.WebGLRenderTarget(1, 1);
  private ages = [0, 0, 0];
  private at = [new THREE.Vector3(1e9), new THREE.Vector3(1e9), new THREE.Vector3(1e9)];
  private aim = new THREE.Vector3();
  readonly spans = [42, 230, 60];
  constructor(scene: THREE.Scene, sizes: [number, number, number]) {
    this.lights = sizes.map((size, i) => {
      const l = new THREE.DirectionalLight("#ffffff", 0), c = l.shadow.camera, s = this.spans[i];
      l.castShadow = true;
      l.shadow.mapSize.set(size, size);
      Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: i === 1 ? 900 : i === 2 ? 130 : 260 });
      l.shadow.bias = [0.0006, 0.0022, 0.004][i];
      l.shadow.normalBias = [0.03, 0.25, 0][i];
      l.shadow.autoUpdate = false;
      l.layers.enableAll();
      l.visible = false;
      scene.add(l, l.target);
      return l;
    });
    this.dummy.position.set(0, -900, 0);
    this.dummy.updateMatrixWorld();
  }
  resize(sizes: [number, number, number]) {
    this.lights.forEach((l, i) => {
      if (l.shadow.mapSize.x === sizes[i]) return;
      l.shadow.mapSize.set(sizes[i], sizes[i]);
      l.shadow.map?.dispose();
      l.shadow.map = null;
      this.ages[i] = 99;
    });
  }
  show(on: boolean) {
    for (const l of this.lights) l.visible = on;
  }
  /** Draws again whichever shadow has grown old. `eye` is where this view looks from. */
  update(renderer: THREE.WebGLRenderer, scene: THREE.Scene, eye: THREE.Vector3, ahead: THREE.Vector3, sun: THREE.Vector3, color: THREE.Color, power: number, stale: boolean) {
    this.lights[0].color.copy(color);
    this.lights[0].intensity = power;
    const turned = this.aim.dot(sun) < 0.99995, every = [1, stale ? 1 : 24, stale ? 1 : 16];
    let far = 0;
    this.lights.forEach((l, i) => {
      const span = this.spans[i], want = new THREE.Vector3().copy(eye).addScaledVector(ahead, i === 0 ? span * 0.55 : i === 1 ? span * 0.35 : 0);
      this.ages[i]++;
      const moved = this.at[i].distanceTo(want) > span * (i === 1 ? 0.2 : 0.18);
      if (i && !(moved || (this.ages[i] >= every[i] && (i === 2 || turned || this.ages[i] > 60))) && l.shadow.map) return;
      // Never two slow ones in the same frame.
      if (i && far++ && l.shadow.map && !stale) return;
      this.ages[i] = 0;
      this.at[i].copy(want);
      if (i === 1) this.aim.copy(sun);
      const dir = i === 2 ? UP : sun, texel = (span * 2) / l.shadow.mapSize.x;
      // Whole steps of a texel: shadows must not crawl when the eye moves.
      const right = new THREE.Vector3().crossVectors(i === 2 ? Z : UP, dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right), a = Math.round(want.dot(right) / texel) * texel, b = Math.round(want.dot(up) / texel) * texel;
      const c = new THREE.Vector3().addScaledVector(right, a).addScaledVector(up, b).addScaledVector(dir, want.dot(dir));
      l.target.position.copy(c);
      l.position.copy(c).addScaledVector(dir, i === 1 ? 520 : i === 2 ? 60 : 130);
      l.shadow.camera.up.copy(up);
      l.updateMatrixWorld();
      l.target.updateMatrixWorld();
      l.shadow.needsUpdate = true;
      this.dummy.layers.set([SHADOW.near, SHADOW.far, SHADOW.roof][i]);
      const old = renderer.getRenderTarget();
      renderer.setRenderTarget(this.speck);
      // The shadow is drawn from inside an ordinary render, whose own picture nobody
      // wants: once the shadow is done, there is nothing left to see.
      const { shadowMap } = renderer, draw = shadowMap.render;
      shadowMap.render = (...all) => {
        draw.apply(shadowMap, all);
        this.dummy.layers.disableAll();
      };
      renderer.render(scene, this.dummy);
      shadowMap.render = draw;
      renderer.setRenderTarget(old);
      l.shadow.needsUpdate = false;
    });
  }
  dispose() {
    this.speck.dispose();
    this.lights.forEach((l) => l.shadow.map?.dispose());
  }
}
