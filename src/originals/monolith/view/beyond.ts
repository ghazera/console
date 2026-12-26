// What the last halls have and no other: a sea for a ceiling, water that climbs, a wave over a
// deck, cables that hold something enormous, holes in a lake, and lights in the cold.
import * as THREE from "three";
import type { World } from "../sim/state";
import { chop, fires, litAt } from "../sim/deep";
import { REEL, SURGE, winches } from "../sim/giants";
import { homeOf } from "../sim/wardens";
import { UPPER } from "../world/beyond";
import { HALLS, regionAt } from "../world/land";
import { clamp, cos, hypot, max, min, mix, sin, smooth } from "../world/noise";
import { surge } from "../world/swell";
import type { Lamp, Lamps } from "./lamps";
import { HAZE, hazeUniforms, scape } from "./scape";
import type { Shelf } from "./shelf";
import type { Water } from "./water";
import type { Weather } from "./weather";

type Shader = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
const VERTEX = "varying vec2 vAt; varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; vAt = uv; gl_Position = projectionMatrix * viewMatrix * w; }";

/** The other sea, seen from under it. The lamp is somewhere above. */
const OVERHEAD = /* glsl */ `
  ${HAZE}
  uniform sampler2D uRipple, uMist; uniform vec3 uLight, uLamp; uniform vec4 uShade, uPair[2]; uniform float uDay, uRough, uRadius; varying vec2 vAt; varying vec3 vWorld;
  float web(vec2 p, float t) {
    vec2 bend = texture2D(uMist, p * .021).rg - .5;
    float a = texture2D(uRipple, p * .052 + bend * .5 + t * vec2(.017, .011)).b, b = texture2D(uRipple, p * .071 - bend * .4 - t * vec2(.013, .019) + .37).b;
    return pow(1. - min(1., abs(a - b) * 2.6), 5.);
  }
  void main() {
    vec2 p = vWorld.xz, mid = vAt;
    float r = length(mid);
    if (r > uRadius) discard;
    vec3 ray = normalize(vWorld - cameraPosition);
    float broad = texture2D(uMist, p * .0023 + uTime * .0016).r, wave = texture2D(uMist, p * .0091 - uTime * .004).g;
    float far = length(vWorld - cameraPosition), net = web(p * .5, uTime * .6) * .9 + web(p * 1.3 + 9., uTime) * .5 * smoothstep(420., 130., far);
    // Rays bend towards the straight up: the lamp is a wide pool of light, broken by the swell.
    vec2 to = p - uLamp.xz + (vec2(broad, wave) - .5) * (60. + uRough * 90.); float d = length(to);
    float pool = exp(-d * d / 5200.) * 1.5 + exp(-d / 105.) * .55;
    vec3 deep = mix(vec3(.012, .06, .09), vec3(.06, .3, .32), uDay), c = deep * (.6 + broad * .9) * (.35 + .65 * uDay);
    c += vec3(.5, .95, .86) * uDay * (pool * (.55 + net * 1.5) + net * .16 * (.4 + broad)) * (1. - uRough * .55);
    c += vec3(.2, .5, .62) * (1. - uDay) * net * .09;
    // Someone is up there with a light each. Or it is a reflection.
    for (int i = 0; i < 2; i++) { float l = length(p - uPair[i].xy) + (wave - .5) * 5.; c += vec3(1., .62, .24) * uPair[i].z * (exp(-l * l * .05) * 1.3 + exp(-l * .16) * .22) * (.7 + net); }
    if (uShade.w > 0.) {
      vec2 e = p - uShade.xy, f = vec2(sin(uShade.z), cos(uShade.z)); float along = dot(e, f) / uShade.w, side = (e.x * f.y - e.y * f.x) / uShade.w + sin(along * 4.2 - uTime * .8) * .1 * (1. - along);
      float wide = .1 * smoothstep(1.02, .72, along) * smoothstep(-1.05, .5, along) + .1 * exp(-pow((along - .42) * 7., 2.)) + .16 * exp(-pow((along + .93) * 9., 2.));
      c *= mix(1., .12, smoothstep(wide + .035, wide - .02, abs(side)) * smoothstep(1.02, .98, abs(along)));
    }
    c += vec3(.8, .95, .95) * smoothstep(.965, 1., r / uRadius + (wave - .5) * .03) * uLight * .4;
    gl_FragColor = vec4(haze(c, vWorld), 1.);
  }`;
const COLUMN = /* glsl */ `
  ${HAZE}
  uniform sampler2D uRipple, uMist; uniform vec3 uLight; uniform float uTall, uInner, uSea; varying vec2 vAt; varying vec3 vWorld; varying float vRim;
  void main() {
    float y = vAt.y * uTall, run = y * .085 - uTime * 1.05;
    float a = texture2D(uRipple, vec2(vAt.x * 3. + y * .012, run)).b, b = texture2D(uMist, vec2(vAt.x * 2. - y * .02, run * .5)).b, thread = a * .6 + b * .6;
    float ends = smoothstep(0., .03, vAt.y) * smoothstep(1., .97, vAt.y), froth = smoothstep(.62, .92, thread) + smoothstep(.05, 0., vAt.y) + smoothstep(.95, 1., vAt.y);
    // It goes into the sea: seen from above it ends in a boil, not in a cut.
    float above = vWorld.y - uSea, dry = step(uSea, cameraPosition.y);
    froth += smoothstep(2.6, .2, above + b * 1.4) * dry;
    vec3 c = mix(vec3(.1, .34, .34), vec3(.32, .66, .64), thread) * uLight + vec3(.75, .92, .92) * uLight * froth + vec3(.3, .7, .7) * uLight * pow(1. - vRim, 3.) * .8;
    gl_FragColor = vec4(haze(c, vWorld), clamp((mix(.3, .92, pow(1. - vRim, 1.6)) + froth * .5) * (uInner > .5 ? .5 : 1.) + (1. - ends) * .1, 0., .96) * mix(1., smoothstep(-.5, .35, above), dry));
  }`;
/** Where a column meets the surface: foam that turns, and rings that leave. */
const BOIL = /* glsl */ `
  ${HAZE}
  uniform sampler2D uRipple, uMist; uniform vec3 uLight; varying vec2 vAt; varying vec3 vWorld;
  void main() {
    vec2 p = vAt * 2. - 1.; float d = length(p), a = atan(p.x, p.y) / 6.2832, n = texture2D(uMist, vec2(a * 3., d * .5 - uTime * .09)).b, m = texture2D(uRipple, p * 1.1 + vec2(uTime * .02, 0.)).b;
    float foam = smoothstep(.5, .3, d + (n - .5) * .3) + smoothstep(.72, 1., .5 + .5 * sin(d * 26. - uTime * 3.4 + n * 3.)) * .45 * smoothstep(1., .45, d) * smoothstep(.3, .6, m + n * .4);
    gl_FragColor = vec4(haze(vec3(.72, .92, .92) * uLight, vWorld), clamp(foam * (.55 + .6 * m), 0., .9) * smoothstep(1., .8, d));
  }`;
const WAVE = /* glsl */ `
  ${HAZE}
  uniform sampler2D uRipple, uMist; uniform vec3 uLight; uniform float uShow; varying vec2 vAt; varying vec3 vWorld; varying vec3 vN;
  void main() {
    float side = smoothstep(0., .1, vAt.x) * smoothstep(1., .9, vAt.x), n = texture2D(uMist, vWorld.xz * .07 + vWorld.y * .1 - uTime * .1).b, m = texture2D(uRipple, vec2(vAt.x * 7., vAt.y * 1.4 - uTime * .8)).b;
    float froth = smoothstep(.55, .95, vAt.y * .75 + n * .5) + smoothstep(.2, .0, vAt.y) * .8 + smoothstep(.75, 1., m) * .4;
    float rim = pow(1. - abs(dot(normalize(vN), normalize(cameraPosition - vWorld))), 2.);
    vec3 c = mix(vec3(.04, .22, .24), vec3(.16, .52, .5), vAt.y) * uLight + vec3(.85, .96, .95) * uLight * froth + rim * uLight * .3;
    gl_FragColor = vec4(haze(c, vWorld), clamp(.72 + froth, 0., 1.) * side * uShow);
  }`;
const LIGHTS = /* glsl */ `
  ${HAZE}
  uniform sampler2D uMist; uniform float uPower, uKind; varying vec2 vAt; varying vec3 vWorld;
  void main() {
    float ray = texture2D(uMist, vec2(vAt.x * 5. + uKind * 3.1, uTime * .013 + uKind)).b * .6 + texture2D(uMist, vec2(vAt.x * 17. - uTime * .02, .3 + uKind)).a * .5;
    float low = smoothstep(0., .12, vAt.y), high = pow(1. - vAt.y, 1.7), ends = smoothstep(0., .14, vAt.x) * smoothstep(1., .86, vAt.x);
    vec3 c = mix(vec3(.16, 1., .55), vec3(.55, .28, 1.), smoothstep(.12, .85, vAt.y + ray * .25)) + vec3(.9, 1., .8) * pow(1. - vAt.y, 14.) * .5;
    float a = low * high * ends * smoothstep(.28, .85, ray) * uPower;
    gl_FragColor = vec4(c * a * (1. - airBetween(cameraPosition, vWorld) * .7), 1.);
  }`;
const COLD_WATER = 24;
export class Beyond {
  readonly group = new THREE.Group();
  private world: World;
  private lamps: Lamps;
  private waters: Water[];
  private over: Shader;
  private jets: { mesh: THREE.Group; x: number; z: number }[] = [];
  private wave: Shader;
  private lights: Shader[] = [];
  private cables: THREE.Mesh[] = [];
  private floes: THREE.Mesh[] = [];
  private glows: Lamp[] = [];
  private aurora = 0;
  private own: (THREE.BufferGeometry | THREE.Material)[] = [];
  constructor(world: World, shelf: Shelf, lamps: Lamps, waters: Water[]) {
    this.world = world;
    this.lamps = lamps;
    this.waters = waters;
    const O = HALLS[4], C = HALLS[5], common = { ...hazeUniforms(), uRipple: scape.uRipple, uMist: scape.uMist, uLight: scape.uLight };
    const make = (g: THREE.BufferGeometry, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, more: THREE.ShaderMaterialParameters = {}, vertexShader = VERTEX): Shader => {
      const m = new THREE.ShaderMaterial({ uniforms: { ...common, ...uniforms }, vertexShader, fragmentShader, ...more });
      this.own.push(g, m);
      return new THREE.Mesh(g, m);
    };
    this.over = make(new THREE.CircleGeometry(O.r + 4, 64).rotateX(Math.PI / 2), OVERHEAD, {
      uLamp: { value: new THREE.Vector3() }, uShade: { value: new THREE.Vector4() }, uPair: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uDay: { value: 1 }, uRough: { value: 0 }, uRadius: { value: O.r + 3 },
    }, {}, VERTEX.replace("vAt = uv", "vAt = position.xz"));
    this.over.position.set(O.x, UPPER, O.z);
    this.over.frustumCulled = false;
    this.group.add(this.over);
    for (const c of world.land.columns) {
      const foot = c.y0 < O.water + 1 ? 3 : 0, tall = c.y1 - c.y0 + foot, o = new THREE.Group();
      for (const inner of [1, 0]) {
        const g = new THREE.CylinderGeometry(c.r * (inner ? 0.62 : 1), c.r * (inner ? 0.7 : 1.12), tall, 28, 24, true).translate(0, tall / 2, 0);
        const m = make(g, COLUMN, { uTall: { value: tall }, uInner: { value: inner }, uSea: { value: foot ? O.water : -9999 } }, { transparent: true, depthWrite: false, side: inner ? THREE.BackSide : THREE.FrontSide }, `uniform float uTime; varying vec2 vAt; varying vec3 vWorld; varying float vRim;
          void main() { vec3 p = position; float w = sin(p.y * .32 - uTime * 3.4 + uv.x * 12.56) * .13 + sin(p.y * .11 - uTime * 1.3) * .22; p.xz += normalize(p.xz) * w + vec2(sin(p.y * .07 - uTime * .9), cos(p.y * .09 - uTime * .7)) * .3 * sin(uv.y * 3.14159);
            vec4 at = modelMatrix * vec4(p, 1.); vWorld = at.xyz; vAt = uv; vRim = abs(dot(normalize(normal.xz), normalize(cameraPosition.xz - at.xz))); gl_Position = projectionMatrix * viewMatrix * at; }`);
        m.renderOrder = 5 + (1 - inner);
        o.add(m);
      }
      o.position.set(c.x, c.y0 - foot, c.z);
      this.group.add(o);
      if (foot) {
        const b = make(new THREE.CircleGeometry(c.r * 3.4, 40).rotateX(-Math.PI / 2), BOIL, {}, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
        b.position.y = O.water + 0.22 - (c.y0 - foot);
        b.renderOrder = 4;
        o.add(b);
      }
      this.jets.push({ mesh: o, x: c.x, z: c.z });
    }
    // The wave: a wall with a lip, bent over its own way.
    const g = new THREE.PlaneGeometry(1, 1, 40, 10), p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const k = p.getY(i) + 0.5, x = p.getX(i);
      p.setXYZ(i, x * 74, k * 4.1 * (1 - 0.35 * (x * 2) ** 2), -2.6 * (1 - k) ** 1.6 + 1.5 * k ** 3);
    }
    g.computeVertexNormals();
    this.wave = make(g, WAVE, { uShow: { value: 0 } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide }, "varying vec2 vAt; varying vec3 vWorld; varying vec3 vN; uniform float uTime; void main() { vec3 q = position; q.y *= 1. + .12 * sin(q.x * .5 + uTime * 5.); q.z += .5 * sin(q.x * .23 + uTime * 2.); vec4 w = modelMatrix * vec4(q, 1.); vWorld = w.xyz; vAt = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }");
    this.wave.renderOrder = 6;
    this.wave.frustumCulled = false;
    this.group.add(this.wave);
    // Curtains under the ceiling of the cold hall.
    for (let i = 0; i < 5; i++) {
      const long = 300 - i * 22, c = new THREE.PlaneGeometry(long, 46 + (i % 3) * 12, 90, 1), q = c.getAttribute("position") as THREE.BufferAttribute;
      for (let k = 0; k < q.count; k++) {
        const x = q.getX(k);
        q.setZ(k, sin(x * 0.021 + i * 1.7) * 26 + sin(x * 0.05 + i) * 9);
      }
      const m = make(c, LIGHTS, { uPower: { value: 0 }, uKind: { value: i } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }, "varying vec2 vAt; varying vec3 vWorld; uniform float uTime, uKind; void main() { vec3 q = position; q.z += sin(q.x * .031 + uTime * .23 + uKind) * 9.; vec4 w = modelMatrix * vec4(q, 1.); vWorld = w.xyz; vAt = uv; gl_Position = projectionMatrix * viewMatrix * w; }");
      m.position.set(C.x + (i - 2) * 26, C.roof - 62 + (i % 2) * 12, C.z + (i - 2) * 58);
      m.rotation.y = 0.35 + i * 0.12;
      m.renderOrder = 3;
      m.frustumCulled = false;
      this.lights.push(m);
      this.group.add(m);
    }
    const rope = new THREE.CylinderGeometry(0.07, 0.07, 1, 6).translate(0, 0.5, 0).rotateX(Math.PI / 2), steel = new THREE.MeshStandardMaterial({ color: "#3a4146", roughness: 0.5, metalness: 0.8 });
    this.own.push(rope, steel);
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(rope, steel);
      m.visible = false;
      m.frustumCulled = false;
      this.cables.push(m);
      this.group.add(m);
    }
    for (let i = 0; i < COLD_WATER; i++) {
      const m = shelf.mesh(`floe-${(i % 3) + 1}`);
      m.visible = false;
      this.floes.push(m);
      this.group.add(m);
    }
    for (const f of fires(world)) this.glows.push(lamps.fixed({ x: f.x, y: f.y + 1.7, z: f.z, color: "#ff9a4a", power: 46, reach: 20, on: () => (litAt(world, f) ? 0.86 + 0.14 * sin(world.time * 9 + f.id) : 0) }));
  }
  /** Once per picture of the world. */
  update(dt: number) {
    const w = this.world, sea = w.wardens.leviathan, home = homeOf(w, "leviathan");
    this.waters[4].uniforms.uSurge.value = surge(chop(w));
    // The wave.
    const v = sea.wave, u = this.wave.material.uniforms;
    this.wave.visible = !!v && v.t > SURGE.warn - 0.8;
    if (v) {
      const front = -40 + (v.t - SURGE.warn) * SURGE.speed, up = smooth(SURGE.warn - 0.8, SURGE.warn + 0.4, v.t) * smooth(42, 30, front);
      this.wave.position.set(home.x + sin(v.a) * front, home.level - 1.2 - (1 - up) * 3, home.z + cos(v.a) * front);
      this.wave.rotation.y = v.a;
      u.uShow.value = up;
    }
    // Cables, tight while they hold.
    winches(home).forEach((at, i) => {
      const m = this.cables[i], t = w.time - sea.shots[i], held = sea.hooks[i] > 0 || (sea.mood === "stunned" && sea.t < 1.2 && t < REEL.pair + 2), fly = t < 0.55 && !held;
      m.visible = held || fly;
      if (!m.visible) return;
      const from = new THREE.Vector3(at.x, home.level + 1.9, at.z), to = held ? new THREE.Vector3(sea.x, sea.y + 1.4, sea.z) : new THREE.Vector3(home.x, home.level + 9, home.z).lerp(from, 1 - clamp(t / 0.35));
      m.position.copy(from);
      m.lookAt(to);
      m.scale.set(1, 1, max(0.1, from.distanceTo(to)));
    });
    // Ice.
    const { holes } = w.land, colossus = w.wardens.colosse;
    scape.uHoles.value.forEach((o, i) => {
      const h = holes[i];
      if (h) o.set(h.x, h.z, h.r, 1);
      else o.set(0, 0, 0, 0);
    });
    scape.uCracks.value.forEach((o, i) => {
      const c = colossus.cracks[i];
      if (c) o.set(c.x, c.z, c.k, c.t);
      else o.set(0, 0, 0, 0);
    });
    let n = 0;
    for (const b of w.beasts) if (b.kind === "fendeur" && b.mood !== "dead" && n < 3) {
      if (b.mood === "warn") {
        const free = scape.uCracks.value.find((c) => c.z <= 0);
        free?.set(b.x, b.z, min(1.4, b.since * 1.2), b.since);
      }
      scape.uUnder.value[n++].set(b.x, b.z, b.yaw, b.mood === "fight" ? 0 : 2.6);
    }
    for (; n < 3; n++) scape.uUnder.value[n].set(0, 0, 0, 0);
    this.floes.forEach((m, i) => {
      const h = holes[floor3(i)], k = i % 3;
      m.visible = !!h && h.r > 2;
      if (!h) return;
      const a = h.x * 3.1 + k * 2.1 + w.time * 0.03, r = h.r * (0.35 + 0.2 * k), s = h.r * (0.2 + 0.05 * k);
      m.position.set(h.x + sin(a) * r, HALLS[5].water + 0.02 + sin(w.time * 1.2 + i) * 0.03, h.z + cos(a) * r);
      m.rotation.set(sin(w.time * 0.9 + i) * 0.05, a, cos(w.time * 0.7 + i) * 0.05);
      m.scale.set(s, 1, s);
    });
    this.aurora += ((w.air[5].sky === "aurora" ? 1 : 0) - this.aurora) * min(1, dt * 0.25);
  }
  /** Set again for each pair of eyes. */
  show(eye: THREE.Vector3, weather: Weather) {
    const w = this.world, region = regionAt(eye.z), here = region === 4 || (region === 5 && eye.z > HALLS[5].z + HALLS[5].r - 20) || (region === 3 && eye.z < HALLS[3].z - HALLS[3].r + 20);
    this.over.visible = here;
    this.jets.forEach((j) => (j.mesh.visible = here));
    this.lights.forEach((m, i) => {
      m.visible = region === 5 && this.aurora > 0.01;
      m.material.uniforms.uPower.value = this.aurora * mix(1.5, 0.5, weather.day) * (0.7 + 0.3 * sin(w.time * 0.17 + i * 1.9));
    });
    if (!here) return;
    const u = this.over.material.uniforms, O = HALLS[4], lamp = weather.lampAt[4], sea = w.wardens.leviathan;
    // Seen from this low, the lamp stands where its rays come from.
    (u.uLamp.value as THREE.Vector3).set(eye.x + (lamp.x - eye.x) * 0.82, 0, eye.z + (lamp.z - eye.z) * 0.82);
    u.uDay.value = smooth(0, 0.35, weather.day);
    u.uRough.value = w.air[4].cloud;
    // It is up there most of the time; from the moment it is called, it is not.
    const a = w.time * 0.021, r = 150 + 60 * sin(w.time * 0.013);
    if (sea.engaged || w.flags.fallen.leviathan > 0) (u.uShade.value as THREE.Vector4).w = 0;
    else (u.uShade.value as THREE.Vector4).set(O.x + sin(a) * r, O.z + cos(a) * r, a + Math.PI / 2 + cos(w.time * 0.013) * 0.2, 62);
    // Two lights, late by a few seconds on whoever looks up at them.
    const pair = u.uPair.value as THREE.Vector4[], seen = w.heroes.filter((h) => h?.here && regionAt(h.z) === 4), night = 1 - smooth(0.05, 0.5, weather.day);
    pair.forEach((q, i) => {
      const h = seen[i];
      if (!h) return void (q.z *= 0.96);
      if (q.z < 0.01) q.set(h.x, h.z, 0.011, 0);
      const d = hypot(h.x - q.x, h.z - q.y), k = d > 2.4 ? 0.004 : 0;
      q.x += (h.x - q.x) * k;
      q.y += (h.z - q.y) * k;
      q.z += (night * 0.85 - q.z) * 0.01;
    });
  }
  dispose() {
    this.own.forEach((o) => o.dispose());
    this.glows.forEach((l) => this.lamps.remove(l));
  }
}
const floor3 = (i: number) => Math.floor(i / 3);
