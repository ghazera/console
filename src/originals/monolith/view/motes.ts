// Small things that fly: smoke, sparks, chips, drops. Thrown once, then the graphics
// card works out where they are; nothing is moved by hand.
import * as THREE from "three";
import { HAZE, hazeUniforms, scape } from "./scape";

/** What a mote is made of. */
export const STUFF = { smoke: 0, spark: 1, chip: 2, drop: 3, glow: 4, ember: 5, leaf: 6, ring: 7 } as const;
export type Stuff = keyof typeof STUFF;
export interface Throw {
  stuff: Stuff;
  color: THREE.Color | [number, number, number];
  /** Seconds, and metres at birth and at death. */
  life: number;
  size: number;
  grow?: number;
  /** Direction with its speed, and how much of it is left to chance. */
  vx?: number;
  vy?: number;
  vz?: number;
  loose?: number;
  /** Metres around the place. */
  spread?: number;
  fall?: number;
  drag?: number;
  alpha?: number;
}
export class Motes {
  readonly mesh: THREE.Mesh;
  private most: number;
  private next = 0;
  private a: THREE.InstancedBufferAttribute;
  private b: THREE.InstancedBufferAttribute;
  private c: THREE.InstancedBufferAttribute;
  private d: THREE.InstancedBufferAttribute;
  private dirty: [number, number] | null = null;
  constructor(most = 3000) {
    this.most = most;
    const g = new THREE.InstancedBufferGeometry(), attr = () => {
      const o = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4);
      o.setUsage(THREE.DynamicDrawUsage);
      return o;
    };
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    // Place and birth; speed and life; size, growth, fall, drag; colour and stuff.
    g.setAttribute("aAt", (this.a = attr()));
    g.setAttribute("aGo", (this.b = attr()));
    g.setAttribute("aHow", (this.c = attr()));
    g.setAttribute("aTint", (this.d = attr()));
    this.a.array.fill(-1e6);
    g.instanceCount = most;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uLight: scape.uLight, uWind: scape.uWind, uMist: scape.uMist }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `
        attribute vec4 aAt, aGo, aHow, aTint; uniform float uTime; uniform vec3 uWind;
        varying vec2 vUv; varying vec3 vWorld; varying vec4 vTint; varying vec3 vK;
        void main() {
          float t = uTime - aAt.w, k = t / aGo.w;
          if (k < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
          float stuff = floor(aTint.w), alpha = fract(aTint.w) / .99, drag = max(.001, aHow.w), run = (1. - exp(-drag * t)) / drag, seed = fract(aAt.x * 7.13 + aAt.z * 3.71 + aAt.w * 11.);
          bool light = stuff == 0. || stuff == 6. || stuff == 4. || stuff == 5.;
          vec3 w = aAt.xyz + aGo.xyz * run - vec3(0., .5 * aHow.z * t * t, 0.);
          if (light) w += uWind * vec3(t * 1.1) * min(1., t * .6) + vec3(sin(t * 2.3 + seed * 40.), 0., cos(t * 1.9 + seed * 31.)) * (stuff == 6. ? .3 : .06) * min(1., t);
          float size = aHow.x + (aHow.y - aHow.x) * (stuff == 0. ? sqrt(k) : k);
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec2 q = position.xy;
          if (stuff == 1. || stuff == 3.) {
            // Drawn out along its own flight.
            vec3 go = aGo.xyz * exp(-drag * t) - vec3(0., aHow.z * t, 0.), side = normalize(cross(go + vec3(1e-4), w - cameraPosition));
            w += side * q.x * size * .35 + go * q.y * (stuff == 1. ? .022 : .012) + normalize(go + vec3(1e-4)) * q.y * size;
          } else if (stuff == 7.) {
            w += vec3(q.x, 0., q.y) * size;
          } else {
            float a = seed * 6.28 + t * (stuff == 2. || stuff == 6. ? (seed - .5) * 14. : (seed - .5) * .8), c = cos(a), s = sin(a);
            q = mat2(c, s, -s, c) * q;
            if (stuff == 2. || stuff == 6.) q.x *= .35 + .65 * abs(cos(t * (4. + seed * 6.)));
            w += (right * q.x + up * q.y) * size;
          }
          vUv = position.xy; vWorld = w; vTint = vec4(aTint.rgb, alpha); vK = vec3(k, stuff, seed);
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
        }`,
      fragmentShader: /* glsl */ `
        ${HAZE}
        uniform vec3 uLight; uniform sampler2D uMist;
        varying vec2 vUv; varying vec3 vWorld; varying vec4 vTint; varying vec3 vK;
        void main() {
          float r = length(vUv), k = vK.x, a = 0.; vec3 c = vTint.rgb; bool lit = false;
          if (vK.y < .5) {
            float n = texture2D(uMist, vUv * .16 + vK.z * 7. + vec2(0., -k * .12)).b;
            a = smoothstep(1., .2, r + (n - .5) * 1.1) * smoothstep(0., .12, k) * (1. - k) * (1. - k * .4); lit = true;
          } else if (vK.y < 1.5) { a = smoothstep(1., 0., abs(vUv.x)) * smoothstep(1., .3, abs(vUv.y)) * (1. - k * k); gl_FragColor = vec4(c * a * 3.2 * (1. - airBetween(cameraPosition, vWorld)), 0.); return; }
          else if (vK.y < 2.5) { a = step(abs(vUv.x) + abs(vUv.y) * .8, .9) * (1. - smoothstep(.75, 1., k)); lit = true; c *= .75 + .25 * vUv.y; }
          else if (vK.y < 3.5) { a = smoothstep(1., .3, abs(vUv.x)) * smoothstep(1., .5, abs(vUv.y)) * (1. - k); lit = true; }
          else if (vK.y < 5.5) { float e = exp(-r * r * 4.) + exp(-r * r * 40.) * 2.; a = e * smoothstep(1., .7, r) * smoothstep(0., .1, k) * (vK.y < 4.5 ? 1. - k : (1. - k * k)); gl_FragColor = vec4(c * a * vTint.a * 1.6 * (1. - airBetween(cameraPosition, vWorld)), 0.); return; }
          else if (vK.y < 6.5) { a = step(vUv.x * vUv.x * 3.2 + vUv.y * vUv.y, .95) * (1. - smoothstep(.85, 1., k)); lit = true; c *= .8 + .4 * vUv.x; }
          else { a = smoothstep(.1, .0, abs(r - .82)) * (1. - k); lit = true; }
          a *= vTint.a;
          if (a < .004) discard;
          if (lit) c *= uLight;
          c = haze(c, vWorld);
          gl_FragColor = vec4(c * a, a);
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 8;
  }
  /** Throws `n` of them. */
  add(now: number, x: number, y: number, z: number, n: number, o: Throw) {
    const R = Math.random, c = o.color instanceof THREE.Color ? [o.color.r, o.color.g, o.color.b] : o.color, loose = o.loose ?? 0, spread = o.spread ?? 0;
    for (let i = 0; i < n; i++) {
      const k = this.next, dy = R() * 2 - 1, a = R() * 6.283, flat = Math.sqrt(1 - dy * dy), v = loose * (0.4 + 0.6 * R());
      this.next = (k + 1) % this.most;
      this.a.setXYZW(k, x + (R() - 0.5) * 2 * spread, y + (R() - 0.5) * 2 * spread * 0.6, z + (R() - 0.5) * 2 * spread, now + R() * 0.03);
      this.b.setXYZW(k, (o.vx ?? 0) + Math.cos(a) * flat * v, (o.vy ?? 0) + dy * v, (o.vz ?? 0) + Math.sin(a) * flat * v, o.life * (0.65 + 0.35 * R()));
      const s = 0.7 + 0.6 * R();
      this.c.setXYZW(k, o.size * s, (o.grow ?? o.size) * s, o.fall ?? 0, o.drag ?? 0.001);
      const shade = 0.85 + 0.3 * R();
      this.d.setXYZW(k, c[0] * shade, c[1] * shade, c[2] * shade, STUFF[o.stuff] + Math.min(1, o.alpha ?? 1) * 0.985);
      this.dirty = this.dirty ? [Math.min(this.dirty[0], k), Math.max(this.dirty[1], k)] : [k, k];
    }
  }
  flush() {
    if (!this.dirty) return;
    const [lo, hi] = this.dirty;
    for (const o of [this.a, this.b, this.c, this.d]) {
      o.clearUpdateRanges();
      o.addUpdateRange(lo * 4, (hi - lo + 1) * 4);
      o.needsUpdate = true;
    }
    this.dirty = null;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
