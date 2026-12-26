// What fills the air around each eye: rain that stops at roofs, splashes where it
// lands, pollen by day, fireflies by night, leaves when it blows, mist on the marsh.
import * as THREE from "three";
import type { Region } from "../world/land";
import type { Relief } from "./ground";
import { HAZE, hazeUniforms, scape } from "./scape";

const quad = (count: number, position: number[]) => {
  const g = new THREE.InstancedBufferGeometry(), seeds = new Float32Array(count * 4);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(position), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  g.setAttribute("seed", new THREE.InstancedBufferAttribute(seeds, 4));
  g.instanceCount = count;
  return g;
};
/** How high the first thing under the sky is, from the shadow the roofs cast straight down. */
const SKYLINE = /* glsl */ `
  #include <packing>
  uniform sampler2D uRoofs, uRelief; uniform mat4 uRoofMatrix; uniform vec4 uFrame; uniform float uRoofTop, uHas;
  float soil(vec2 p) { return texture2D(uRelief, (p - uFrame.xy) * uFrame.zw).r; }
  float skyline(vec3 w) {
    float y = max(soil(w.xz), uWater);
    if (uHas < .5) return y;
    vec4 c = uRoofMatrix * vec4(w, 1.);
    if (abs(c.x - .5) > .495 || abs(c.y - .5) > .495) return y;
    float d = unpackRGBAToDepth(texture2D(uRoofs, c.xy));
    return d >= .999 ? y : max(y, uRoofTop - 1. - d * 129.);
  }`;
export class Drizzle {
  readonly group = new THREE.Group();
  private rain: THREE.Mesh;
  private splash: THREE.Mesh;
  private dust: THREE.Mesh;
  private mist: THREE.Mesh;
  private u;
  constructor(reliefs: Relief[]) {
    this.reliefs = reliefs;
    const u = (this.u = {
      ...hazeUniforms(), uLight: scape.uLight, uWind: scape.uWind, uMist: scape.uMist, uRain: { value: 0 }, uAcid: { value: 0 }, uRoofs: { value: null as THREE.Texture | null }, uRoofMatrix: { value: new THREE.Matrix4() }, uRoofTop: { value: 0 }, uHas: { value: 0 },
      uRelief: { value: reliefs[0].texture as THREE.Texture }, uFrame: { value: reliefs[0].frame }, uNight: { value: 0 }, uMarsh: { value: 0 }, uAsh: { value: 0 }, uHot: { value: 0 }, uSnow: { value: 0 }, uLeafy: { value: new THREE.Color("#7d9a3c") },
    });
    const mesh = (g: THREE.BufferGeometry, vertexShader: string, fragmentShader: string, additive = false) => {
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
      m.frustumCulled = false;
      m.renderOrder = 7;
      this.group.add(m);
      return m;
    };
    this.rain = mesh(quad(2600, [-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), /* glsl */ `
      attribute vec4 seed; uniform float uTime, uRain, uWater, uSnow; uniform vec3 uWind; varying float vA; varying vec2 vUv;
      ${SKYLINE}
      void main() {
        if (seed.w > uRain * 1.05) { gl_Position = vec4(2.); return; }
        vec3 box = vec3(26., 18., 26.), fall = vec3(uWind.x * 5., -(15. + seed.x * 5.), uWind.z * 5.);
        if (uSnow > .5) fall = vec3(uWind.x * 15., -(1.1 + seed.x * 1.3 + 2. * length(uWind.xz)), uWind.z * 15.);
        vec3 w = mod(seed.xyz * box + fall * uTime - cameraPosition, box) - box * .5 + cameraPosition;
        float near = distance(w, cameraPosition);
        vA = step(skyline(w), w.y) * smoothstep(.6, 2.5, near) * (1. - smoothstep(9., 13., near)) * (.5 + .5 * uRain);
        if (uSnow > .5) {
          // Flakes: they turn about, and only draw lines when it blows.
          w += vec3(sin(uTime * 1.3 + seed.y * 40.), sin(uTime * .9 + seed.x * 30.) * .4, cos(uTime * 1.1 + seed.z * 40.)) * .22;
          vA *= 2.2; vUv = position.xy; float size = .008 + seed.y * .012 + near * .0011;
          vec4 v = viewMatrix * vec4(w, 1.); vec3 go = mat3(viewMatrix) * fall; v.xy += vec2(position.x, position.y * 2. - 1.) * size - go.xy * (position.y - .5) * .011; gl_Position = projectionMatrix * v; return;
        }
        w -= normalize(fall) * position.y * (.34 + .3 * uRain);
        w += normalize(cross(fall, w - cameraPosition)) * position.x * (.0035 + near * .0006);
        vUv = position.xy;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
      }`, /* glsl */ `uniform vec3 uLight; uniform float uAcid, uFlash, uSnow; varying float vA; varying vec2 vUv; void main() { if (uSnow > .5) { float s = smoothstep(1., .25, length(vec2(vUv.x, vUv.y * 2. - 1.))) * min(1., vA) * .85; gl_FragColor = vec4(uLight * vec3(1.05, 1.1, 1.16) * s, s); return; } float a = vA * .2 * smoothstep(0., .3, vUv.y) * smoothstep(1., .6, vUv.y); gl_FragColor = vec4(mix(vec3(.82, .9, .95), vec3(.75, .85, .3), uAcid) * (uLight * .8 + uFlash) * a, a * .5); }`);
    this.splash = mesh(quad(420, [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), /* glsl */ `
      attribute vec4 seed; uniform float uTime, uRain, uWater; varying float vK; varying vec2 vUv;
      ${SKYLINE}
      void main() {
        if (seed.w > uRain) { gl_Position = vec4(2.); return; }
        float t = uTime * 2.4 + seed.z * 7., n = floor(t); vK = fract(t);
        vec2 p = fract(seed.xy + vec2(n * .371, n * .713)) * 20.;
        vec2 q = mod(p - cameraPosition.xz, 20.) - 10. + cameraPosition.xz;
        vec3 w = vec3(q.x, cameraPosition.y + 40., q.y);
        w.y = skyline(w) + .035;
        w.xz += position.xz * (.03 + .13 * vK);
        vUv = position.xz;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
      }`, /* glsl */ `uniform vec3 uLight; varying float vK; varying vec2 vUv; void main() { float r = length(vUv), a = smoothstep(.22, 0., abs(r - .75)) * (1. - vK) * .3; gl_FragColor = vec4(uLight * a, a * .6); }`);
    this.dust = mesh(quad(520, [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), /* glsl */ `
      attribute vec4 seed; uniform float uTime, uWater, uNight, uMarsh, uRain, uAsh, uHot; uniform vec3 uWind; varying vec2 vUv; varying vec4 vHow; varying vec3 vWorld;
      ${SKYLINE}
      void main() {
        float wind = length(uWind.xz), kind = seed.w;
        // Leaves only fly when it blows; fireflies only when it is dark and dry.
        bool leaf = kind < .22 && uHot < .5, fly = kind > .62;
        vec3 box = leaf ? vec3(30., 13., 30.) : fly ? vec3(34., 5., 34.) : vec3(16., 9., 16.);
        vec3 go = leaf ? vec3(uWind.x * 7., -.8 - seed.x, uWind.z * 7.) : fly ? vec3(0., uHot * (.5 + seed.x), 0.) : vec3(uWind.x * 1.6, -.05 - uAsh * (.5 + seed.y * .5), uWind.z * 1.6);
        vec3 w = mod(seed.xyz * box + go * uTime - cameraPosition, box) - box * .5 + cameraPosition;
        float ph = seed.x * 40., near;
        w += vec3(sin(uTime * .7 + ph), sin(uTime * .9 + ph * 2.) * .5, cos(uTime * .6 + ph * 1.3)) * (leaf ? .5 : fly ? 1.2 : .3);
        if (fly && uHot < .5) w.y = skyline(w) + .35 + seed.y * 2.1 + sin(uTime * .8 + ph) * .35;
        near = distance(w, cameraPosition);
        float a = smoothstep(.5, 1.6, near) * (1. - smoothstep(box.x * .36, box.x * .48, near)) * step(skyline(w) - .05, w.y);
        if (leaf) a *= smoothstep(.25 + seed.y * .7, .4 + seed.y * .8, wind);
        else if (fly) a *= uNight * (1. - min(1., uRain * 3.)) * pow(max(0., sin(uTime * (.8 + seed.y) + ph)), 3.);
        else a *= (.55 + uAsh * 1.4) * (1. - uRain);
        float size = leaf ? .045 + seed.y * .035 : fly ? .055 : (.008 + seed.x * .008) * (1. + uAsh * 1.7);
        if (a <= .003) { gl_Position = vec4(2.); return; }
        vec2 q = position.xy; float r = ph + uTime * (leaf ? 3. + seed.x * 5. : 0.), c = cos(r), s = sin(r);
        q = mat2(c, s, -s, c) * q; if (leaf) q.x *= abs(cos(uTime * 5. + ph)) * .8 + .2;
        vUv = position.xy; vHow = vec4(leaf ? 0. : fly ? 1. : 2., a, seed.xy); vWorld = w;
        vec4 v = viewMatrix * vec4(w, 1.); v.xy += q * size; gl_Position = projectionMatrix * v;
      }`, /* glsl */ `
      ${HAZE}
      uniform vec3 uLight, uLeafy; uniform float uMarsh, uHot; varying vec2 vUv; varying vec4 vHow; varying vec3 vWorld;
      void main() {
        float r = length(vUv);
        if (vHow.x < .5) { if (vUv.x * vUv.x * 2.6 + vUv.y * vUv.y > .9) discard; vec3 c = mix(uLeafy, vec3(.55, .34, .12), vHow.z * .7) * uLight; gl_FragColor = vec4(haze(c, vWorld) * vHow.y, vHow.y); return; }
        if (vHow.x < 1.5) { vec3 c = uHot > .5 ? vec3(1., .42, .1) * .5 : mix(vec3(.75, 1., .3), vec3(.35, .95, 1.), uMarsh); gl_FragColor = vec4(c * (exp(-r * r * 5.) * .8 + exp(-r * r * 60.) * 5.) * smoothstep(1., .7, r) * vHow.y, 0.); return; }
        float a = smoothstep(1., .2, r) * vHow.y * .5; gl_FragColor = vec4((uLight + uSunTint * 2.) * a, a * .4);
      }`);
    // Slow banks of mist, set on a grid that moves with the eye.
    this.mist = mesh(quad(25, [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), /* glsl */ `
      attribute vec4 seed; uniform float uTime, uWater; uniform vec4 uHaze; uniform vec3 uWind; varying vec2 vUv; varying vec4 vHow; varying vec3 vWorld;
      ${SKYLINE}
      void main() {
        float i = float(gl_InstanceID); vec2 cell = vec2(mod(i, 5.), floor(i / 5.)) - 2., g = floor(cameraPosition.xz / 13.) + cell, h = fract(sin(vec2(dot(g, vec2(127.1, 311.7)), dot(g, vec2(269.5, 183.3)))) * 43758.5453);
        vec3 w = vec3((g.x + .2 + h.x * .6) * 13., cameraPosition.y + 40., (g.y + .2 + h.y * .6) * 13.);
        w.xz += vec2(sin(uTime * .05 + h.x * 6.), cos(uTime * .04 + h.y * 6.)) * 3.;
        float y = skyline(w), size = 7. + h.x * 5., near; w.y = y + 1.1 + h.y;
        near = distance(w, cameraPosition);
        float a = clamp((uHaze.w - .004) * 60., 0., 1.) * smoothstep(3., 11., near) * (1. - smoothstep(24., 32., near)) * (1. - smoothstep(4., 12., y - uWater));
        if (a <= .004) { gl_Position = vec4(2.); return; }
        vec4 v = viewMatrix * vec4(w, 1.); v.xy += position.xy * vec2(size, size * .28); vUv = position.xy; vHow = vec4(h, a, 0.); vWorld = w;
        gl_Position = projectionMatrix * v;
      }`, /* glsl */ `
      ${HAZE}
      uniform sampler2D uMist; varying vec2 vUv; varying vec4 vHow; varying vec3 vWorld;
      void main() { float n = texture2D(uMist, vUv * vec2(.2, .07) + vHow.xy + uTime * .004).r; float a = smoothstep(1., .1, length(vUv)) * smoothstep(.25, .85, n) * vHow.z * .32; if (a < .003) discard; vec3 c = airTint(normalize(vWorld - cameraPosition)) * 1.15; gl_FragColor = vec4(c * a, a); }`);
  }
  private reliefs: Relief[];
  show(region: Region, roof: THREE.DirectionalLight, o: { rain: number; acid: number; night: number; under: boolean; ash: number; leafy: THREE.Color }) {
    const { u } = this, map = roof.shadow.map?.texture ?? null;
    u.uRoofs.value = map;
    u.uHas.value = map ? 1 : 0;
    u.uRoofMatrix.value.copy(roof.shadow.matrix);
    u.uRoofTop.value = roof.position.y;
    u.uRelief.value = this.reliefs[region].texture;
    u.uFrame.value = this.reliefs[region].frame;
    u.uRain.value = o.rain;
    u.uAcid.value = o.acid;
    u.uNight.value = o.night;
    u.uMarsh.value = region === 1 || region === 3 ? 1 : 0;
    u.uAsh.value = o.ash;
    u.uHot.value = region === 2 ? 1 : 0;
    u.uSnow.value = region === 5 ? 1 : 0;
    u.uLeafy.value.copy(o.leafy);
    this.group.visible = !o.under;
    this.rain.visible = o.rain > 0.02;
    this.splash.visible = o.rain > 0.02 && region !== 5;
  }
  dispose() {
    for (const m of [this.rain, this.splash, this.dust, this.mist]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}
