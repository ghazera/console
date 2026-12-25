// What the Stag leaves on the floor, and what is marked for the players: rings to jump,
// roots that run, places where lightning will fall, columns of light.
import * as THREE from "three";
import type { World } from "../sim/state";
import { matter } from "./matter";
import { HAZE, hazeUniforms, scape } from "./scape";
import { shades } from "./shelf";

/** A shape of our own that the common surfaces accept. */
export function solid(g: THREE.BufferGeometry, color: string, rough = 0.8, metal = 0, layer = 0) {
  const n = g.getAttribute("position").count, c = new THREE.Color(color).convertLinearToSRGB(), tint = new Uint8Array(n * 4), fx = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    tint.set([c.r * 255, c.g * 255, c.b * 255, 255], i * 4);
    fx.set([rough * 255, metal * 255, layer * 255, 0], i * 4);
  }
  g.setAttribute("tint", new THREE.BufferAttribute(tint, 4, true));
  g.setAttribute("fx", new THREE.BufferAttribute(fx, 4, true));
  return g;
}
const MOST = 48, THORNS = 160;
export class Omens {
  readonly group = new THREE.Group();
  /** Rings: a low wall of light that runs outwards. Decals: circles on the floor. Beams: light that stands. */
  private rings: THREE.InstancedMesh;
  private decals: THREE.Mesh;
  private beams: THREE.Mesh;
  private thorns: THREE.InstancedMesh;
  private da: THREE.InstancedBufferAttribute;
  private dc: THREE.InstancedBufferAttribute;
  private ba: THREE.InstancedBufferAttribute;
  private bc: THREE.InstancedBufferAttribute;
  private how: THREE.InstancedBufferAttribute;
  private nd = 0;
  private nb = 0;
  constructor() {
    const common = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending };
    const ring = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, 0.5, 0);
    this.how = new THREE.InstancedBufferAttribute(new Float32Array(16 * 2), 2);
    ring.setAttribute("aHow", this.how);
    this.rings = new THREE.InstancedMesh(ring, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uMist: scape.uMist }, ...common,
      vertexShader: "attribute vec2 aHow; varying vec2 vUv, vHow; varying vec3 vWorld; void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vWorld = w.xyz; vUv = uv; vHow = aHow; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: /* glsl */ `${HAZE} uniform sampler2D uMist; varying vec2 vUv, vHow; varying vec3 vWorld;
        void main() { float n = texture2D(uMist, vec2(vUv.x * vHow.x * .5, vUv.y * .25 - uTime * .9)).b; float a = pow(1. - vUv.y, 2.2) * (.25 + 1.1 * smoothstep(.3, .75, n)) + smoothstep(.1, .0, vUv.y) * 1.6; gl_FragColor = vec4(mix(vec3(1., .3, .06), vec3(1., .75, .35), smoothstep(.35, .0, vUv.y)) * a * vHow.y * 1.9 * (1. - airBetween(cameraPosition, vWorld)), 1.); }`,
    }), 16);
    this.rings.count = 0;
    const flat = (most: number, position: number[]) => {
      const g = new THREE.InstancedBufferGeometry(), a = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4);
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(position), 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute("aAt", a);
      g.setAttribute("aTint", c);
      g.instanceCount = 0;
      return [g, a, c] as const;
    };
    const [dg, da, dc] = flat(MOST, [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), [bg, ba, bc] = flat(16, [-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]);
    [this.da, this.dc, this.ba, this.bc] = [da, dc, ba, bc];
    this.decals = new THREE.Mesh(dg, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uMist: scape.uMist }, ...common, depthTest: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: "attribute vec4 aAt, aTint; varying vec2 vUv; varying vec4 vTint; varying vec3 vWorld; void main() { vec3 w = aAt.xyz + position * aAt.w; vWorld = w; vUv = position.xz; vTint = aTint; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }",
      // tint.a: 0..1 a circle that closes in; 2 an arc of current on the floor.
      fragmentShader: /* glsl */ `${HAZE} uniform sampler2D uMist; varying vec2 vUv; varying vec4 vTint; varying vec3 vWorld;
        void main() {
          float r = length(vUv), a;
          if (r > 1.) discard;
          if (vTint.a > 1.5) { float n = abs(texture2D(uMist, vUv * .35 + vWorld.xz * .11 + floor(uTime * 14.) * .37).b - .5); a = (smoothstep(.05, .0, n) * 2.2 + .25) * smoothstep(1., .5, r); }
          else { float k = vTint.a, in1 = mix(1.05, 0., k); a = smoothstep(.07, .0, abs(r - .93)) * .9 + smoothstep(.08, .0, abs(r - in1)) * 1.2 + smoothstep(1., .2, r) * k * .45 + smoothstep(.02, 0., abs(fract(atan(vUv.y, vUv.x) * 1.9099 + uTime * .3) - .5) - .3) * step(.72, r) * step(r, .86) * .4; }
          gl_FragColor = vec4(vTint.rgb * a * 1.6 * (1. - airBetween(cameraPosition, vWorld)), 1.);
        }`,
    }));
    this.beams = new THREE.Mesh(bg, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uMist: scape.uMist }, ...common,
      vertexShader: "attribute vec4 aAt, aTint; varying vec2 vUv; varying vec4 vTint; varying vec3 vWorld; void main() { vec3 side = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])), w = aAt.xyz + side * position.x * aAt.w + vec3(0., position.y * aTint.a, 0.); vWorld = w; vUv = position.xy; vTint = aTint; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }",
      fragmentShader: `${HAZE} varying vec2 vUv; varying vec4 vTint; varying vec3 vWorld; void main() { float x = abs(vUv.x), a = (exp(-x * x * 9.) * .5 + exp(-x * x * 160.) * 1.4) * (1. - vUv.y) * smoothstep(1., .8, x) * (.85 + .15 * sin(uTime * 3. - vUv.y * 30.)); gl_FragColor = vec4(vTint.rgb * a, 1.); }`,
    }));
    const thorn = solid(new THREE.ConeGeometry(0.2, 1.5, 6, 4).translate(0, 0.55, 0), "#2c1d14", 0.75), p = thorn.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.max(0, p.getY(i)) ** 2 * 0.22);
    thorn.computeVertexNormals();
    this.thorns = shades(new THREE.InstancedMesh(thorn, matter("thing"), THORNS), false);
    this.thorns.count = 0;
    for (const m of [this.rings, this.decals, this.beams, this.thorns]) {
      m.frustumCulled = false;
      this.group.add(m);
    }
    this.rings.renderOrder = this.decals.renderOrder = this.beams.renderOrder = 8;
  }
  beam(x: number, y: number, z: number, wide: number, tall: number, c: THREE.Color, k = 1) {
    if (this.nb >= 16) return;
    this.ba.setXYZW(this.nb, x, y, z, wide);
    this.bc.setXYZW(this.nb++, c.r * k, c.g * k, c.b * k, tall);
  }
  /** `kind` 0..1: a warning that closes; 2: current. */
  decal(x: number, y: number, z: number, r: number, c: [number, number, number], kind: number) {
    if (this.nd >= MOST) return;
    this.da.setXYZW(this.nd, x, y, z, r);
    this.dc.setXYZW(this.nd++, ...c, kind);
  }
  begin() {
    this.nd = this.nb = 0;
  }
  update(w: World) {
    const s = w.stag, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), soil = (x: number, z: number) => Math.max(w.space.floorAt(x, z, s.y + 1.4).y, s.y - 1.5);
    let rings = 0, thorns = 0;
    for (const v of s.waves) {
      if (v.kind === "ring" && rings < 16) {
        const r = Math.max(0.3, v.t * v.dx), k = Math.min(1, v.t * 6) * (1 - r / 27);
        this.rings.setMatrixAt(rings, m.makeScale(r, 0.75, r).setPosition(v.x, soil(v.x, v.z) - 0.05, v.z));
        this.how.setXY(rings++, r, k);
      } else if (v.kind === "root") {
        const reach = v.t * 13;
        for (let d = Math.max(0, reach - 9); d < reach && thorns < THORNS; d += 0.62) {
          const at = Math.floor(d / 0.62) * 0.62, age = (reach - at) / 13, up = Math.min(1, age * 14) * (1 - Math.max(0, age - 0.42) / 0.26), side = Math.sin(at * 7.3) * 0.38, x = v.x + v.dx * at + v.dz * side, z = v.z + v.dz * at - v.dx * side, k = (0.75 + 0.5 * Math.abs(Math.sin(at * 3.7))) * Math.max(0, up);
          if (k <= 0) continue;
          q.setFromEuler(e.set(0.25 * Math.sin(at * 5), at * 4.1, 0.2 * Math.cos(at * 6)));
          this.thorns.setMatrixAt(thorns++, m.compose(new THREE.Vector3(x, soil(x, z) - 0.1, z), q, new THREE.Vector3(k, k * 1.25, k)));
        }
      } else if (v.kind === "trail") this.decal(v.x, soil(v.x, v.z) + 0.04, v.z, 1.3 * Math.min(1, v.t * 4) * Math.min(1, (3.2 - v.t) * 3), [0.35, 0.65, 1], 2);
    }
    if (s.mood === "bolts") for (const p of s.marks) if (p.t < 1.05) this.decal(p.x, soil(p.x, p.z) + 0.05, p.z, 1.95, [0.4, 0.7, 1], p.t / 1.05);
    if (s.mood === "leap" && s.marks[0] && s.t < 1.45) this.decal(s.marks[0].x, soil(s.marks[0].x, s.marks[0].z) + 0.05, s.marks[0].z, 4.2, [1, 0.4, 0.12], Math.max(0, (s.t - 0.7) / 0.75));
    this.rings.count = rings;
    this.rings.instanceMatrix.needsUpdate = this.how.needsUpdate = true;
    this.thorns.count = thorns;
    this.thorns.instanceMatrix.needsUpdate = true;
    (this.decals.geometry as THREE.InstancedBufferGeometry).instanceCount = this.nd;
    (this.beams.geometry as THREE.InstancedBufferGeometry).instanceCount = this.nb;
    for (const a of [this.da, this.dc, this.ba, this.bc]) a.needsUpdate = true;
    this.decals.visible = this.nd > 0;
    this.beams.visible = this.nb > 0;
  }
  dispose() {
    for (const m of [this.rings, this.decals, this.beams, this.thorns]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}
