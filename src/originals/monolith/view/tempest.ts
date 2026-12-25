// Lightning, the twister, columns of light: the large and brief things.
import * as THREE from "three";
import type { Twister } from "../sim/state";
import { HAZE, hazeUniforms, scape } from "./scape";

const POINTS = 44;
/** Lightning: a crooked ribbon that always faces the eye, with a few branches. */
export class Bolts {
  readonly mesh: THREE.Mesh;
  private at: THREE.BufferAttribute;
  private go: THREE.BufferAttribute;
  private when: THREE.BufferAttribute;
  private next = 0;
  private slots = 24;
  constructor() {
    const g = new THREE.BufferGeometry(), n = this.slots * POINTS * 2, index: number[] = [];
    this.at = new THREE.BufferAttribute(new Float32Array(n * 4), 4);
    this.go = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    this.when = new THREE.BufferAttribute(new Float32Array(n * 2).fill(-99), 2);
    for (let s = 0; s < this.slots; s++) for (let i = 0; i < POINTS - 1; i++) {
      const a = (s * POINTS + i) * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(index);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aAt", this.at);
    g.setAttribute("aGo", this.go);
    g.setAttribute("aWhen", this.when);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: hazeUniforms(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aAt; attribute vec3 aGo; attribute vec2 aWhen; uniform float uTime; varying float vSide, vA; varying vec3 vWorld;
        void main() {
          float t = uTime - aWhen.x;
          if (t < 0. || t > .45) { gl_Position = vec4(2.); return; }
          vA = (step(fract(t * 15.), .65) * .7 + .3) * (1. - t / .45);
          vec3 w = aAt.xyz, side = normalize(cross(aGo, w - cameraPosition));
          w += side * aAt.w * (1. + distance(w, cameraPosition) * .012);
          vSide = sign(aAt.w); vWorld = w;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
        }`,
      fragmentShader: /* glsl */ `
        ${HAZE} varying float vSide, vA; varying vec3 vWorld;
        void main() { float c = 1. - abs(vSide); gl_FragColor = vec4((vec3(.5, .7, 1.) * pow(c, 2.) * 2. + vec3(1.) * pow(c, 9.) * 12.) * vA * (1. - airBetween(cameraPosition, vWorld) * .6), 1.); }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
  }
  private ribbon(now: number, from: THREE.Vector3, to: THREE.Vector3, width: number, rough: number) {
    const s = this.next, points: THREE.Vector3[] = [];
    this.next = (s + 1) % this.slots;
    const d = to.clone().sub(from), l = d.length(), side = new THREE.Vector3(d.z, 0, -d.x);
    if (side.lengthSq() < 1e-3) side.set(1, 0, 0);
    side.normalize();
    const other = new THREE.Vector3().crossVectors(d, side).normalize();
    let a = 0, b = 0;
    for (let i = 0; i < POINTS; i++) {
      const k = i / (POINTS - 1), hold = Math.sin(k * Math.PI) ** 0.6;
      a = a * 0.8 + (Math.random() - 0.5) * rough * l * 0.075;
      b = b * 0.8 + (Math.random() - 0.5) * rough * l * 0.075;
      points.push(from.clone().addScaledVector(d, k).addScaledVector(side, a * hold).addScaledVector(other, b * hold));
    }
    points.forEach((p, i) => {
      const q = points[Math.min(POINTS - 1, i + 1)].clone().sub(points[Math.max(0, i - 1)]).normalize(), w = width * (1 - (i / POINTS) * 0.5);
      for (const [j, sgn] of [[0, -1], [1, 1]] as const) {
        const k = (s * POINTS + i) * 2 + j;
        this.at.setXYZW(k, p.x, p.y, p.z, sgn * w);
        this.go.setXYZ(k, q.x, q.y, q.z);
        this.when.setXY(k, now, 0);
      }
    });
    for (const o of [this.at, this.go, this.when]) o.needsUpdate = true;
    return points;
  }
  strike(now: number, from: THREE.Vector3, to: THREE.Vector3, width: number, branches = 3) {
    const p = this.ribbon(now, from, to, width, 1);
    for (let i = 0; i < branches; i++) {
      const k = 6 + Math.floor(Math.random() * 24), l = from.distanceTo(to) * (0.12 + Math.random() * 0.16);
      this.ribbon(now, p[k], p[k].clone().add(new THREE.Vector3((Math.random() - 0.5) * l * 1.6, -l * 0.7, (Math.random() - 0.5) * l * 1.6)), width * 0.4, 1.3);
    }
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
export class Funnel {
  readonly group = new THREE.Group();
  private u = { ...hazeUniforms(), uMist: scape.uMist, uLight: scape.uLight, uPower: { value: 0 } };
  constructor() {
    for (const [wide, spin, dark] of [[1, 1, 0.55], [1.5, 0.62, 0.8]] as const) {
      const g = new THREE.CylinderGeometry(1, 1, 1, 40, 36, true).translate(0, 0.5, 0), m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: { ...this.u, uWide: { value: wide }, uSpin: { value: spin }, uDark: { value: dark } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          uniform float uTime, uWide, uPower; varying vec2 vUv; varying vec3 vWorld; varying float vRim;
          void main() {
            float y = uv.y, r = (2.2 + 9. * y + 34. * pow(y, 3.) + 5. * exp(-y * 26.)) * uWide * (.4 + .6 * uPower);
            vec3 p = vec3(position.x * r, y * 190., position.z * r);
            p.xz += vec2(sin(y * 5. - uTime * 1.1), cos(y * 4. - uTime * .9)) * 7. * y;
            vec4 w = modelMatrix * vec4(p, 1.); vWorld = w.xyz; vUv = uv;
            vRim = abs(dot(normalize(mat3(modelMatrix) * vec3(position.x, 0., position.z)), normalize(cameraPosition - w.xyz)));
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          ${HAZE} uniform sampler2D uMist; uniform vec3 uLight; uniform float uSpin, uPower, uDark; varying vec2 vUv; varying vec3 vWorld; varying float vRim;
          void main() {
            float n = texture2D(uMist, vec2(vUv.x * 2. + uTime * uSpin * .9 + vUv.y * 1.4, vUv.y * .9 - uTime * .22)).r * .6 + texture2D(uMist, vec2(vUv.x * 5. + uTime * uSpin * 1.5, vUv.y * 2.6 - uTime * .5)).b * .4;
            float a = smoothstep(.2, .5, n) * smoothstep(.0, .45, vRim) * smoothstep(1., .78, vUv.y) * uPower * .93;
            if (a < .01) discard;
            vec3 c = mix(vec3(.1, .095, .09), vec3(.5, .48, .43), smoothstep(.3, .8, n)) * uLight * uDark;
            gl_FragColor = vec4(mix(c, haze(c, vWorld), .55), a);
          }`,
      }));
      m.frustumCulled = false;
      m.renderOrder = 6;
      this.group.add(m);
    }
    this.group.visible = false;
  }
  update(t: Twister | null, y: number) {
    this.group.visible = !!t && t.power > 0.02;
    if (!t) return;
    this.group.position.set(t.x, y - 1, t.z);
    this.u.uPower.value = t.power;
  }
  dispose() {
    for (const m of this.group.children as THREE.Mesh[]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}
