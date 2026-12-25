// What the keepers do to the place where they fight: metal and water that fall from the
// ceiling, acid that rises, two leaves to stand on, and a thread between two people.
import * as THREE from "three";
import type { World } from "../sim/state";
import { CALL, falling, homeOf, under } from "../sim/wardens";
import { ARENAS } from "../world/below";
import { clamp, hypot, sin, smooth } from "../world/noise";
import type { Lamp, Lamps } from "./lamps";
import { HAZE, hazeUniforms, scape } from "./scape";
import type { Shelf } from "./shelf";
import type { Traces } from "./traces";

/** Heights at which a ladle and a pipe let go. */
const LIPS = [9.9, 11.9];
interface Stream {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  pool: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  lamp: Lamp;
}
const FALL = /* glsl */ `
  ${HAZE}
  uniform sampler2D uMist; uniform float uHot, uFrom, uTo, uTall; uniform vec3 uLight; varying vec2 vAt; varying vec3 vWorld;
  void main() {
    float y = vAt.y * uTall;
    if (y < uFrom || y > uTo) discard;
    float speed = mix(2.6, 1.5, uHot), run = y * .22 + uTime * speed, a = texture2D(uMist, vec2(vAt.x * 1.5, run * .35)).b, b = texture2D(uMist, vec2(vAt.x * 3. + .4, run * .7)).a;
    float torn = smoothstep(0., .5, a * .7 + b * .5 - smoothstep(uFrom + 1.6, uFrom, y) * .5);
    vec3 c = uHot > .5 ? mix(vec3(1.6, .3, .04), vec3(6.5, 2.7, .7), torn * (.4 + b)) : (vec3(.35, .5, .56) * uLight + vec3(.05, .07, .08)) * (.35 + torn * 1.1);
    float alpha = uHot > .5 ? smoothstep(.12, .3, torn + .2) : torn * .85;
    gl_FragColor = vec4(haze(c, vWorld), alpha);
  }`;
const POOL = /* glsl */ `
  ${HAZE}
  uniform sampler2D uMist; uniform float uHot, uAge; uniform vec3 uLight; varying vec2 vAt; varying vec3 vWorld;
  void main() {
    float r = length(vAt), n = texture2D(uMist, vWorld.xz * .11).a, m = texture2D(uMist, vWorld.xz * .23 + .3).b, edge = r + (n - .5) * .55;
    if (edge > .92) discard;
    float cool = smoothstep(0., 8., uAge), k = smoothstep(.92, .7, edge);
    if (uHot > .5) {
      float crack = smoothstep(.09, .0, abs(m - .5)), hot = mix(1., crack * .8, smoothstep(0., .45, cool)) * (1. - smoothstep(.55, 1., cool));
      gl_FragColor = vec4(haze(mix(vec3(.05, .042, .04) * uLight, vec3(4.6, 1.4, .2), hot), vWorld), k * (1. - smoothstep(.75, 1., cool)));
    } else gl_FragColor = vec4(haze(uLight * vec3(.05, .07, .08) + vec3(.5, .6, .65) * smoothstep(.06, .0, abs(fract(r * 2. - uTime * 1.6) - .5) - .3) * (1. - cool) * .25, vWorld), k * .55 * (1. - smoothstep(.3, 1., cool)));
  }`;
const ACID = /* glsl */ `
  ${HAZE}
  uniform sampler2D uMist, uRipple; uniform vec4 uPads[2]; uniform vec3 uLight; uniform float uTide; varying vec2 vAt; varying vec3 vWorld;
  void main() {
    float r = length(vAt);
    if (r > 1.) discard;
    float rim = 0.;
    for (int i = 0; i < 2; i++) { float d = distance(vWorld.xz, uPads[i].xy); if (d < uPads[i].z) discard; if (uPads[i].w > 0.) rim += smoothstep(.5, 0., d - uPads[i].z); }
    vec2 p = vWorld.xz;
    float n = texture2D(uMist, p * .045 + uTime * .012).b, m = texture2D(uMist, p * .12 - uTime * .02).a, froth = smoothstep(.52, .74, n * .55 + m * .55);
    vec2 w = texture2D(uRipple, p * .16 + uTime * .03).rg + texture2D(uRipple, p * .27 - uTime * .04).rg - 1.;
    vec3 eye = normalize(cameraPosition - vWorld), up = normalize(vec3(w.x * .5, 1., w.y * .5));
    float f = pow(1. - max(0., dot(eye, up)), 4.);
    vec3 c = mix(vec3(.2, .26, .02), vec3(.62, .78, .1), froth) * (uLight * .8 + .25) + vec3(.35, .6, .04) * (.25 + froth * .6 + rim * .9 + smoothstep(.97, 1., r));
    gl_FragColor = vec4(haze(c + uLight * f * .4, vWorld), min(.95, uTide * 3.) * mix(.86, 1., f));
  }`;
const THREAD = 28;
export class Arenas {
  readonly group = new THREE.Group();
  private world: World;
  private lamps: Lamps;
  private traces: Traces;
  private streams: Stream[] = [];
  private acid: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private pads: THREE.Mesh[] = [];
  private thread: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private glow: Lamp;
  constructor(world: World, shelf: Shelf, lamps: Lamps, traces: Traces) {
    this.world = world;
    this.lamps = lamps;
    this.traces = traces;
    const vertex = "varying vec2 vAt; varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; vAt = uv; gl_Position = projectionMatrix * viewMatrix * w; }", flat = vertex.replace("vAt = uv", "vAt = position.xz"), home = homeOf(world, "titan");
    const round = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), open = { transparent: true, depthWrite: false };
    for (let i = 0; i < 6; i++) {
      const hot = i % 2 === 0, tall = LIPS[i % 2], p = under(home, i), g = new THREE.CylinderGeometry(hot ? 0.75 : 0.95, hot ? 1.5 : 2, tall, 20, 1, true).translate(0, tall / 2, 0);
      const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...hazeUniforms(), uMist: scape.uMist, uLight: scape.uLight, uHot: { value: hot ? 1 : 0 }, uFrom: { value: 0 }, uTo: { value: 0 }, uTall: { value: tall } }, ...open, side: THREE.DoubleSide, vertexShader: vertex, fragmentShader: FALL }));
      const pool = new THREE.Mesh(round, new THREE.ShaderMaterial({ uniforms: { ...hazeUniforms(), uMist: scape.uMist, uLight: scape.uLight, uHot: { value: hot ? 1 : 0 }, uAge: { value: 99 } }, ...open, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: flat, fragmentShader: POOL }));
      mesh.position.set(p.x, home.level + 0.05, p.z);
      pool.position.set(p.x, home.level + 0.04, p.z);
      mesh.renderOrder = pool.renderOrder = 6;
      const lamp = lamps.fixed({ x: p.x, y: home.level + 2.4, z: p.z, color: hot ? "#ff8a34" : "#bfe6ff", power: hot ? 95 : 10, reach: hot ? 34 : 14, on: () => falling(world, this.called(i)) });
      this.streams.push({ mesh, pool, lamp });
      this.group.add(pool, mesh);
    }
    const nest = homeOf(world, "mother");
    this.acid = new THREE.Mesh(round, new THREE.ShaderMaterial({ uniforms: { ...hazeUniforms(), uMist: scape.uMist, uRipple: scape.uRipple, uLight: scape.uLight, uTide: { value: 0 }, uPads: { value: [new THREE.Vector4(), new THREE.Vector4()] } }, ...open, vertexShader: flat, fragmentShader: ACID }));
    this.acid.scale.setScalar(ARENAS.maw + 0.6);
    this.acid.position.set(nest.x, nest.level, nest.z);
    this.acid.renderOrder = 5;
    for (let i = 0; i < 2; i++) {
      const m = shelf.mesh("lilypad");
      m.visible = false;
      this.pads.push(m);
    }
    const g = new THREE.BufferGeometry(), index: number[] = [];
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((THREAD + 1) * 6), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(Array.from({ length: THREAD + 1 }, (_, i) => [i / THREAD, -1, i / THREAD, 1]).flat()), 2));
    for (let i = 0; i < THREAD; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(index);
    this.thread = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uTight: { value: 0 }, uShow: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vAt; varying vec3 vWorld; void main() { vec3 w = position; w.y += uv.y * .16; vAt = uv; vWorld = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }",
      fragmentShader: `${HAZE} varying vec2 vAt; varying vec3 vWorld; uniform float uTight, uShow; void main() { float y = abs(vAt.y), beat = .5 + .5 * sin(vAt.x * 40. - uTime * (6. + uTight * 18.)); vec3 c = mix(vec3(.4, .95, 1.), vec3(1., .25, .15), uTight); gl_FragColor = vec4(c * (smoothstep(.16, 0., y) * 2.6 + exp(-y * y * 9.) * (.25 + .55 * beat)) * uShow * (1. - airBetween(cameraPosition, vWorld)), 1.); }`,
    }));
    this.thread.frustumCulled = false;
    this.thread.renderOrder = 9;
    this.glow = lamps.fixed({ x: nest.x, y: nest.level + 2, z: nest.z, color: "#b6e23a", power: 34, reach: 40, on: () => world.wardens.mother.tide });
    this.group.add(this.acid, this.thread, ...this.pads);
  }
  private called(i: number) {
    const b = this.world.wardens.titan;
    return (i % 2 ? b.floods : b.pours)[i >> 1];
  }
  update(dt: number) {
    const w = this.world;
    this.streams.forEach((s, i) => {
      const t = w.time - this.called(i) - CALL.wait, u = s.mesh.material.uniforms, tall = LIPS[i % 2], drop = (k: number) => clamp(4.9 * k * k + 6 * k, 0, tall);
      s.mesh.visible = t > 0 && t < CALL.last + 0.9;
      // The head of the fall leaves first; then the tail follows it down.
      u.uFrom.value = tall - drop(Math.max(0, t));
      u.uTo.value = tall - drop(Math.max(0, t - CALL.last + 0.2));
      s.pool.visible = t > 0.35 && t < CALL.last + 8;
      s.pool.material.uniforms.uAge.value = Math.max(0, t - CALL.last);
      s.pool.scale.setScalar(4.4 * smooth(0.3, 1.5, t));
    });
    const m = w.wardens.mother, base = homeOf(w, "mother").level + 0.84, a = this.acid.material.uniforms, high = m.tide * 0.4;
    this.acid.visible = m.tide > 0.01;
    this.acid.position.y = base - 0.02 + high + sin(w.time * 1.4) * 0.015;
    a.uTide.value = m.tide;
    this.pads.forEach((o, i) => {
      const p = m.pads[i], v = a.uPads.value[i] as THREE.Vector4;
      o.visible = !!p;
      if (!p) return void v.set(0, 0, 0, 0);
      const up = clamp(m.t / 1.6 - (i && m.t > 6 ? 4.1 : 0)), bob = sin(w.time * 1.7 + i * 2) * 0.03 * m.tide;
      o.position.set(p.x, base - 0.5 * (1 - up) - p.sink * 0.42 + bob, p.z);
      o.rotation.set(sin(w.time * 1.3 + i) * 0.025 + p.load * 0.02, i * 2.4, p.sink * 0.22);
      o.scale.set(up, up, up);
      v.set(p.x, p.z, 2.3 * up * clamp(1.15 - p.sink * 1.6), 1);
    });
    const k = w.wardens.king, [p, q] = w.heroes.filter((h) => h?.here && h.state !== "dead" && hypot(h.x - k.x, h.z - k.z) < 60);
    const on = k.engaged && k.bind > 0 && !!p, u = this.thread.material.uniforms;
    this.thread.visible = on || u.uShow.value > 0.01;
    u.uShow.value += ((on ? 1 : 0) - u.uShow.value) * Math.min(1, dt * 5);
    if (!on) return;
    const from = this.traces.of(p), to = q ? this.traces.of(q) : { x: k.x, y: k.y + 1.4, z: k.z }, d = hypot(to.x - from.x, to.z - from.z), tight = q ? clamp((d - 5.5) / 4) : clamp((d - 9) / 6), at = this.thread.geometry.getAttribute("position") as THREE.BufferAttribute;
    u.uTight.value = tight;
    for (let i = 0; i <= THREAD; i++) {
      const e = i / THREAD, sag = 4 * e * (1 - e), x = from.x + (to.x - from.x) * e, z = from.z + (to.z - from.z) * e, y = from.y + 1.05 + (to.y - from.y) * e - sag * (0.55 * (1 - tight)) + sin(w.time * 34 + i * 1.7) * 0.02 * tight * sag;
      at.setXYZ(i * 2, x, y, z);
      at.setXYZ(i * 2 + 1, x, y, z);
    }
    at.needsUpdate = true;
  }
  dispose() {
    for (const s of this.streams) {
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      s.pool.material.dispose();
      this.lamps.remove(s.lamp);
    }
    this.lamps.remove(this.glow);
    this.acid.geometry.dispose();
    this.acid.material.dispose();
    this.thread.geometry.dispose();
    this.thread.material.dispose();
  }
}
