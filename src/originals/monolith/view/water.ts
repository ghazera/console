// Still water, running water and swamp. It knows how deep the ground lies below.
import * as THREE from "three";
import { HALLS, type Region } from "../world/land";
import type { Relief } from "./ground";
import { TRAINS } from "../world/swell";
import { HAZE, hazeUniforms, scape } from "./scape";
import { POINTS } from "./scape";

/** Metal that never had time to set: plates of crust, and the light between them. */
const MOLTEN = /* glsl */ `
  ${HAZE}
  uniform sampler2D uRipple, uRelief, uMist; uniform vec4 uFrame, uRings[8]; uniform vec3 uLight; uniform float uAlive;
  varying vec3 vWorld;
  float crust(vec2 p) { return texture2D(uMist, p * .031).a * .5 + texture2D(uMist, p * .083 + .3).b * .32 + texture2D(uRipple, p * .19).b * .2; }
  void main() {
    vec2 p = vWorld.xz;
    vec4 land = texture2D(uRelief, (p - uFrame.xy) * uFrame.zw);
    float depth = vWorld.y - land.r, a = fract(uTime * .05), b = fract(uTime * .05 + .5);
    if (depth < -.12) discard;
    float n = mix(crust(p - land.gb * a * 26.), crust(p - land.gb * b * 26. + 7.3), abs(a * 2. - 1.));
    float d = distance(vWorld, cameraPosition), hot = smoothstep(.6, .36, n) + smoothstep(.035, .0, abs(n - .56)) * .55;
    // Banks cool first; the middle runs clean.
    hot *= mix(.35, 1.15, smoothstep(.1, 1.8, depth)) * (.85 + .15 * sin(uTime * .8 + n * 20.)) * (1. + uAlive);
    for (int i = 0; i < 8; i++) { if (uRings[i].z <= .01) continue; float l = length(p - uRings[i].xy); hot += exp(-pow((l - uRings[i].w * 1.6) * 1.8, 2.)) * uRings[i].z * exp(-uRings[i].w); }
    hot += smoothstep(.22, .0, abs(depth - .04)) * .5;
    vec3 c = uLight * vec3(.05, .042, .04) + mix(vec3(1.3, .12, .015), vec3(5.4, 1.75, .3), smoothstep(.35, 1.1, hot)) * smoothstep(.04, .9, hot);
    gl_FragColor = vec4(min(haze(c, vWorld), vec3(30.)), 1.);
  }`;
const f3 = (v: number) => v.toFixed(4);
/** The same waves as the ones boats sit on. */
export const SWELL = /* glsl */ `
  uniform float uSurge;
  float swell(vec2 p) { return uSurge * (${TRAINS.map(([x, z, k, w, a]) => `${f3(a)} * sin(dot(p, vec2(${f3(x)}, ${f3(z)})) * ${f3(k)} - uTime * ${f3(w)})`).join(" + ")}); }
  vec2 leaning(vec2 p) { return uSurge * (${TRAINS.map(([x, z, k, w, a]) => `vec2(${f3(x)}, ${f3(z)}) * ${f3(a * k)} * cos(dot(p, vec2(${f3(x)}, ${f3(z)})) * ${f3(k)} - uTime * ${f3(w)})`).join(" + ")}); }`;
/** Fine near the middle, wider and wider further out: it goes where the eye goes. */
function sheet() {
  const rings = 96, sides = 112, p = new Float32Array((rings * sides + 1) * 3), index: number[] = [];
  for (let r = 0; r < rings; r++) for (let s = 0; s < sides; s++) {
    const d = 0.7 * (Math.exp(r * 0.0682) - 1) + r * 0.12 + 0.4, a = ((s + (r % 2) / 2) / sides) * Math.PI * 2;
    p.set([Math.sin(a) * d, 0, Math.cos(a) * d], (r * sides + s + 1) * 3);
  }
  for (let s = 0; s < sides; s++) {
    index.push(0, s + 1, ((s + 1) % sides) + 1);
    for (let r = 0; r + 1 < rings; r++) {
      const a = r * sides + s + 1, b = r * sides + ((s + 1) % sides) + 1;
      index.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setIndex(index);
  return g;
}
export class Water {
  readonly mesh: THREE.Mesh;
  readonly uniforms;
  /** A sea: it follows the eye. */
  private open: boolean;
  constructor(relief: Relief, region: Region) {
    const h = HALLS[region], g = region === 4 ? sheet() : new THREE.CircleGeometry(h.r + 6, 72).rotateX(-Math.PI / 2), open = region === 4;
    this.uniforms = {
      ...hazeUniforms(), uRipple: scape.uRipple, uMist: scape.uMist, uLight: scape.uLight, uWet: scape.uWet, uClouds: scape.uClouds, uWind: scape.uWind,
      uRelief: { value: relief.texture }, uFrame: { value: relief.frame }, uMirror: { value: null as THREE.Texture | null }, uMirrored: { value: 0 }, uMirrorMatrix: { value: new THREE.Matrix4() },
      uShallow: { value: new THREE.Color(["#2f6a5c", "#5a5a24", "#000000", "#16484f", "#2fa39a", "#1c4a5e"][region]) }, uDeep: { value: new THREE.Color(["#0a2a33", "#14160c", "#000000", "#03101a", "#06364a", "#04141f"][region]) }, uMurk: { value: [0.55, 1.5, 1, 0.5, 0.26, 0.7][region] }, uAlive: { value: 0 }, uSurge: { value: 0 }, uHall: { value: new THREE.Vector3(h.x, h.z, h.r + 6) },
      /** Rings around whatever wades or lands: x, z, strength, age. */
      uRings: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uPoints: { value: Array.from({ length: POINTS }, () => new THREE.Vector4()) }, uPointTint: { value: Array.from({ length: POINTS }, () => new THREE.Color()) },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `uniform mat4 uMirrorMatrix; uniform float uTime; ${SWELL} varying vec3 vWorld; varying vec4 vMirror; void main() { vec4 w = modelMatrix * vec4(position, 1.); vMirror = uMirrorMatrix * w; ${open ? "w.y += swell(w.xz);" : ""} vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: region === 2 ? MOLTEN : /* glsl */ `
        ${HAZE}
        uniform sampler2D uRipple, uRelief, uMirror, uMist; uniform vec4 uFrame, uRings[8], uPoints[${POINTS}]; uniform vec3 uPointTint[${POINTS}], uLight, uShallow, uDeep, uWind; uniform float uMirrored, uWet, uClouds, uMurk, uAlive; uniform vec3 uHall;
        ${open ? SWELL : ""}
        varying vec3 vWorld; varying vec4 vMirror;
        vec2 slopes(vec2 p, vec2 run) {
          // Two copies of the same current, half a cycle apart: it flows without stretching.
          float a = fract(uTime * .17), b = fract(uTime * .17 + .5);
          vec2 s0 = texture2D(uRipple, p * .13 - run * a * 1.6).rg + texture2D(uRipple, p * .37 - run * a * 2.4 + .3).rg - 1.;
          vec2 s1 = texture2D(uRipple, p * .13 - run * b * 1.6 + .5).rg + texture2D(uRipple, p * .37 - run * b * 2.4 + .8).rg - 1.;
          return mix(s0, s1, abs(a * 2. - 1.));
        }
        void main() {
          vec2 p = vWorld.xz;
          if (distance(p, uHall.xy) > uHall.z) discard;
          vec4 land = texture2D(uRelief, (p - uFrame.xy) * uFrame.zw);
          float depth = vWorld.y - land.r, d = distance(vWorld, cameraPosition), speed = length(land.gb), wind = length(uWind.xy);
          vec2 still = (texture2D(uRipple, p * .06 + uTime * vec2(.006, .009)).rg + texture2D(uRipple, p * .19 - uTime * vec2(.011, .007)).rg - 1.);
          vec2 n = mix(still * (.12 + wind * .4), slopes(p, land.gb) * (.35 + speed * .35), smoothstep(.02, .3, speed));
          n = mix(n, still * .1, smoothstep(30., 160., d) * .8);
          float foam = 0.;
          ${open ? "vec2 tilt = leaning(p); n += tilt * 1.15; float crest = swell(p) / max(.2, uSurge); foam += smoothstep(.62, .95, crest + (texture2D(uRipple, p * .11 + uTime * .02).b - .5) * .7) * smoothstep(.45, 1., uSurge) * .75;" : ""}
          for (int i = 0; i < 8; i++) {
            if (uRings[i].z <= .01) continue;
            vec2 e = p - uRings[i].xy; float l = length(e) + .001, r = uRings[i].w * 2.4, k = exp(-pow((l - r) * 2.2, 2.)) * uRings[i].z * exp(-uRings[i].w * 1.3);
            n += e / l * k * .8 * cos((l - r) * 9.); foam += k * .25;
          }
          // Rain writes on it.
          if (uWet > .02) for (int i = 0; i < 2; i++) {
            vec2 q = p * (1.3 + float(i) * .7) + float(i) * 17.3, c = floor(q), f = fract(q) - .5; float s = fract(sin(dot(c, vec2(41.3, 289.1))) * 43758.5), t = fract(uTime * (.9 + s) + s * 7.), l = length(f + (vec2(s, fract(s * 9.7)) - .5) * .5);
            float k = exp(-pow((l - t * .42) * 22., 2.)) * (1. - t) * uWet * step(s, .75) * smoothstep(30., 8., d); n += normalize(f + .001) * k * .5; foam += k * .06;
          }
          vec3 N = normalize(vec3(-n.x, 1., -n.y)), V = normalize(cameraPosition - vWorld);
          bool below = cameraPosition.y < vWorld.y;
          if (below) N = -N;
          float facing = max(0., dot(N, V)), fresnel = .03 + .97 * pow(1. - facing, 4.6);
          vec3 R = reflect(-V, N);
          vec3 sky = mix(airTint(normalize(vec3(R.x, abs(R.y) + .05, R.z))), uLight * vec3(.3, .36, .42), .35 * smoothstep(.1, .7, R.y)) * (.85 - .25 * uClouds);
          if (uMirrored > .5 && !below) { vec2 u = vMirror.xy / vMirror.w + n * vec2(.09, .12); sky = texture2D(uMirror, clamp(u, .002, .998)).rgb; }
          float spark = pow(max(0., dot(R, uSun)), 420.) * 9. + pow(max(0., dot(R, uSun)), 40.) * .22;
          vec3 spec = uSunTint * spark * (1. - uClouds * .7);
          for (int i = 0; i < ${POINTS}; i++) { vec3 l = uPoints[i].xyz - vWorld; float e = length(l); spec += uPointTint[i] * uPoints[i].w * pow(max(0., dot(R, l / e)), 60.) / (1. + e * e * .2) * .6; }
          float through = 1. - exp(-max(0., depth) * uMurk / max(.25, facing));
          vec3 body = mix(uShallow, uDeep, through) * uLight * .62;
          // Foam: along the banks, over fast shallows.
          float lace = texture2D(uRipple, p * .21 - land.gb * uTime * .22).b * .6 + texture2D(uRipple, p * .53 + uTime * .01).b * .5;
          foam += smoothstep(.34, .0, depth + (lace - .5) * .5) * .5 * smoothstep(.3, .6, lace) + smoothstep(.72, .98, lace + speed * .1) * smoothstep(.35, 1., speed) * smoothstep(.35, .7, texture2D(uMist, p * .045 - land.gb * uTime * .08).g) * .28;
          // Small lives in the swamp glow when it is dark.
          vec3 alive = vec3(.25, .95, .5) * uAlive * smoothstep(.6, .85, texture2D(uRipple, p * .05 + uTime * .003).b) * (.5 + .5 * sin(uTime + p.x * .3));
          vec3 c = mix(body, sky, below ? .25 : fresnel) + spec + uLight * vec3(.75, .82, .8) * foam + alive * .3;
          float a = clamp(max(through * .97, fresnel) + foam + dot(spec, vec3(.2)), 0., 1.) * smoothstep(-.04, .1, depth + foam * .02);
          if (below) a = .6;
          gl_FragColor = vec4(min(haze(c, vWorld), vec3(30.)), a);
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.position.set(h.x, h.water, h.z);
    this.open = open;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }
  show(eye: { x: number; z: number }) {
    if (this.open) {
      this.mesh.position.x = Math.round(eye.x);
      this.mesh.position.z = Math.round(eye.z);
      this.mesh.updateMatrixWorld();
    }
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
