// Puts the world on the screen: one camera per player, one picture per camera.
import * as THREE from "three";
import { gateAt, type World, type Hero, type Happening } from "../sim/state";
import { levelAt } from "../sim/deep";
import { wardenUp } from "../sim/wardens";
import { HALLS, REGION_IDS, regionAt, SASES, type Region } from "../world/land";
import { clamp, cos, hypot, max, min, mix, sin, smooth } from "../world/noise";
import { Actors } from "./actors";
import { Arenas } from "./arenas";
import { Beyond } from "./beyond";
import { Effects } from "./effects";
import { Grass } from "./grass";
import { Ground } from "./ground";
import { Hall } from "./hall";
import { Lamps } from "./lamps";
import { loadSurfaces } from "./matter";
import { Canvas, mood, Picture, type Mood } from "./picture";
import { Plants } from "./plants";
import { scape } from "./scape";
import type { Shelf } from "./shelf";
import { Sites } from "./sites";
import { MIRROR, Suns } from "./suns";
import { Tales } from "./tales";
import { Traces } from "./traces";
import { Water } from "./water";
import { Weather } from "./weather";
import { Works } from "./works";

export interface Quality {
  /** Pixels drawn for each pixel of the screen. */
  scale: number;
  samples: number;
  shadows: [number, number, number];
  grass: number;
  meadow: number;
  reach: number;
  mirror: boolean;
  bloom: boolean;
  textures: number;
  detail: number;
}
export const QUALITIES: Record<"low" | "medium" | "high" | "ultra", Quality> = {
  low: { scale: 0.7, samples: 0, shadows: [1024, 1024, 512], grass: 70, meadow: 26, reach: 42, mirror: false, bloom: true, textures: 512, detail: 0.4 },
  medium: { scale: 0.85, samples: 0, shadows: [1536, 1536, 1024], grass: 170, meadow: 34, reach: 52, mirror: false, bloom: true, textures: 512, detail: 0.7 },
  high: { scale: 1, samples: 2, shadows: [2048, 2048, 1024], grass: 290, meadow: 42, reach: 62, mirror: true, bloom: true, textures: 1024, detail: 1 },
  ultra: { scale: 1, samples: 4, shadows: [4096, 3072, 1536], grass: 420, meadow: 52, reach: 78, mirror: true, bloom: true, textures: 1024, detail: 1 },
};
export type Split = "vertical" | "horizontal";
/** A rectangle of the screen in shares of it, from the top left. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export function boxes(count: number, split: Split): Box[] {
  if (count < 2) return [{ x: 0, y: 0, w: 1, h: 1 }];
  return split === "vertical" ? [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }] : [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }];
}
export interface View {
  hero: number;
  camera: THREE.PerspectiveCamera;
  canvas: Canvas;
  suns: Suns;
  mood: Mood;
  /** Where the camera turns around, eased. */
  pivot: THREE.Vector3;
  back: number;
  side: number;
  lift: number;
  shake: number;
  fresh: boolean;
  under: boolean;
}
const UP = new THREE.Vector3(0, 1, 0);
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly world: World;
  readonly shelf: Shelf;
  readonly weather = new Weather();
  readonly views: View[] = [];
  readonly traces = new Traces();
  readonly actors: Actors;
  readonly effects: Effects;
  readonly lamps: Lamps;
  readonly plants: Plants;
  readonly grass: Grass;
  readonly works: Works;
  readonly halls: Hall[];
  readonly arenas: Arenas;
  readonly beyond: Beyond;
  quality: Quality;
  /** Lowered on the fly when the machine cannot keep up. */
  relief = 1;
  split: Split = "vertical";
  bright = 1;
  sway = 1;
  private ground: Ground;
  private sites: Sites;
  private tales: Tales;
  private waters: Water[];
  private picture = new Picture();
  private hemi = new THREE.HemisphereLight();
  private mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  private mirrorCam = new THREE.PerspectiveCamera();
  private size = { w: 4, h: 4 };
  private step = 0;

  constructor(canvas: HTMLCanvasElement, shelf: Shelf, world: World, quality: Quality) {
    this.world = world;
    this.shelf = shelf;
    this.quality = quality;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.BasicShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    r.info.autoReset = false;
    r.setPixelRatio(1);
    const { scene } = this;
    scene.matrixWorldAutoUpdate = false;
    scene.background = scape.uHazeTint.value;
    this.hemi.layers.enableAll();
    scene.add(this.hemi);
    scene.environment = this.around();
    this.lamps = new Lamps(scene);
    this.ground = new Ground(world.land);
    this.plants = new Plants(shelf, world, this.ground, this.lamps);
    this.grass = new Grass(world, this.ground);
    this.sites = new Sites(world, shelf, this.lamps);
    this.tales = new Tales(world, shelf, this.lamps, this.sites);
    this.halls = REGION_IDS.map((r) => new Hall(r, world, shelf, quality.detail));
    this.waters = REGION_IDS.map((r) => new Water(this.ground.reliefs[r], r));
    this.works = new Works(world, shelf, this.lamps);
    this.actors = new Actors(world, shelf, this.lamps, this.traces);
    this.arenas = new Arenas(world, shelf, this.lamps, this.traces);
    this.beyond = new Beyond(world, shelf, this.lamps, this.waters);
    this.effects = new Effects(world, this.lamps, { reliefs: this.ground.reliefs, works: this.works, actors: this.actors, falls: this.halls.flatMap((h) => h.falls) });
    scene.add(this.ground.group, this.plants.group, this.grass.group, this.sites.group, this.tales.group, ...this.halls.map((h) => h.group), ...this.waters.map((o) => o.mesh), this.works.group, this.actors.group, this.arenas.group, this.beyond.group, this.effects.group);
    for (let i = 0; i < 2; i++) this.views.push({ hero: i, camera: new THREE.PerspectiveCamera(60, 1, 0.12, 1400), canvas: new Canvas(), suns: new Suns(scene, quality.shadows), mood: mood(), pivot: new THREE.Vector3(), back: 3.6, side: 0.5, lift: 0, shake: 0, fresh: true, under: false });
    this.adopt(quality);
  }
  /** A quiet studio, for metal to have something to shine with. */
  private around() {
    const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), p = g.getAttribute("position"), c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 10, k = smooth(-0.25, 0.5, y);
      c.set([mix(0.22, 0.86, k), mix(0.2, 0.95, k), mix(0.16, 1.05, k)], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8.4, 7.4) }));
    lamp.position.set(3, 7, 2);
    s.add(lamp);
    const pm = new THREE.PMREMGenerator(this.renderer), t = pm.fromScene(s, 0.03).texture;
    pm.dispose();
    return t;
  }
  adopt(q: Quality) {
    this.quality = q;
    this.grass.quality(q.grass, q.meadow);
    this.plants.range(q.reach);
    this.picture.bloomy = q.bloom;
    this.views.forEach((v) => v.suns.resize(q.shadows));
    for (const w of this.waters) w.uniforms.uMirrored.value = q.mirror ? 1 : 0;
    this.resize(this.size.w, this.size.h);
  }
  /** Surfaces, near ground, then distance, in slices. Returns 0..1. */
  async prepare(region: Region, tell: (share: number) => void) {
    await loadSurfaces(this.quality.textures);
    tell(0.35);
    const rest = () => new Promise((r) => setTimeout(r));
    while (!this.ground.prepare(region, 14)) await rest();
    tell(0.6);
    while (!this.plants.prepare(region, 6)) await rest();
    tell(0.8);
    const eyes = this.eyes().filter((e) => e !== null);
    while (this.ground.update(eyes, 5) < 5) await rest();
    this.grass.update(this.eyes(), 40);
    tell(0.88);
    // Programs are compiled now rather than at the first look.
    this.sync(0, 1);
    this.dressing(this.views[0], this.shown()[0] ?? this.world.heroes[0]);
    await this.renderer.compileAsync(this.scene, this.views[0].camera);
    tell(1);
  }
  shown(): Hero[] {
    return this.world.heroes.filter((h) => h?.here);
  }
  private eyes() {
    return [0, 1].map((i) => {
      const h = this.shown()[i];
      return h ? { x: h.x, z: h.z } : null;
    });
  }
  resize(w: number, h: number) {
    this.size = { w: max(4, Math.round(w)), h: max(4, Math.round(h)) };
    this.renderer.setSize(this.size.w, this.size.h, false);
  }
  /** Call before every step of the simulation, so that movement can be smoothed. */
  mark() {
    this.traces.mark(this.world);
  }
  happen(list: Happening[]) {
    for (const h of list) {
      this.effects.cue(h);
      this.actors.cue(h);
      if (h.cue === "chop" || h.cue === "mine") {
        const by = this.world.heroes[h.who];
        this.plants.shake(h.x, h.z, h.cue === "chop" ? 1 : 0.35, by ? Math.atan2(h.x - by.x, h.z - by.z) : 0);
      }
      if (h.cue === "thunder") this.weather.flash = max(this.weather.flash, h.amount);
      const jolt = JOLTS[h.cue];
      if (jolt) for (const v of this.views) {
        const o = this.shown()[this.views.indexOf(v)];
        if (!o) continue;
        const d = hypot(o.x - h.x, o.z - h.z), global = h.cue === "quake" || h.cue === "outage";
        v.shake = min(1.3, v.shake + jolt[0] * (h.amount || 1) * (global ? 1 : clamp(1.15 - d / jolt[1])));
      }
    }
  }
  private sync(dt: number, alpha: number) {
    const w = this.world;
    this.traces.alpha = alpha;
    this.weather.tick(w, dt);
    for (const r of REGION_IDS) if (this.halls[r].group.visible) this.halls[r].update(w.time, this.weather.lampAt[r], this.weather.day, this.weather.night);
    this.sites.update(dt);
    this.works.update(dt);
    if (this.works.changed.length) {
      for (const c of this.works.changed) this.grass.disturb(c.x, c.z, 2);
      this.works.changed.length = 0;
    }
    this.actors.update(dt);
    this.arenas.update(dt);
    this.beyond.update(dt);
    this.tales.update(dt, (x, z, y) => max(w.space.floorAt(x, z, y + 0.55).y, w.land.soil(x, z)));
    this.effects.update(dt);
    const feet = scape.uFeet.value;
    feet.forEach((f) => f.set(0, -999, 0, 1));
    let n = 0;
    for (const h of this.shown()) if (n < 6) {
      const p = this.traces.of(h);
      feet[n++].set(p.x, p.y, p.z, h.state === "down" ? 1.3 : 0.75);
    }
    const seen = this.shown();
    for (const b of w.beasts) if (n < 6 && b.radius > 0.3 && seen.some((h) => hypot(h.x - b.x, h.z - b.z) < 22)) feet[n++].set(b.x, b.y, b.z, b.radius * 2);
  }
  /** Moves the camera of a view, and works out how its player feels. */
  private aim(v: View, h: Hero, dt: number) {
    const w = this.world, p = this.traces.of(h), q = v.camera, space = w.space, wide = q.aspect > 1.5, stag = w.stag;
    const low = h.state === "down" ? 0.7 : h.state === "sleep" ? 0.8 : h.state === "sit" ? 1.1 : h.state === "swim" ? 1.25 : h.state === "ride" ? (h.ride?.on === "beast" ? 1.25 : 1.35) : h.crouch ? 1.15 : 1.62, ease = (k: number) => 1 - Math.exp(-dt * k);
    const keeper = wardenUp(w), foe = stag.engaged ? stag : keeper, boss = foe && foe.mood !== "dead" && hypot(foe.x - h.x, foe.z - h.z) < 50, wheels = h.ride?.on === "rig", aiming = h.aiming || (h.charge > 0 && h.act?.kind === "draw");
    const back = h.state === "glide" ? 5.6 : h.state === "zip" ? 4.6 : h.state === "ride" ? (wheels ? 6 + hypot(h.vx, h.vz) * 0.07 : 5.2) : h.state === "sleep" ? 4.4 : aiming ? 1.75 : h.build.ghost ? 4.2 : boss ? ({ titan: 6.2, mother: 5.8, king: 5, leviathan: 5.6, colosse: 6.4 }[keeper?.kind ?? "king"]) : h.running ? 4 : 3.5, side = h.state === "sleep" || h.state === "glide" || h.state === "ride" ? 0 : aiming ? 0.62 : wide ? 0.5 : 0.42;
    if (v.fresh || v.pivot.distanceTo(new THREE.Vector3(p.x, p.y + v.lift, p.z)) > 9) {
      v.fresh = false;
      v.pivot.set(p.x, p.y + low, p.z);
      v.lift = low;
      v.back = back;
    }
    v.lift += (low - v.lift) * ease(7);
    v.back += (back - v.back) * ease(aiming ? 11 : 4);
    v.side += (side - v.side) * ease(8);
    v.pivot.x = p.x;
    v.pivot.z = p.z;
    // Steps and small bumps are smoothed out; falls are not.
    const y = p.y + v.lift;
    v.pivot.y += (y - v.pivot.y) * (Math.abs(y - v.pivot.y) > 1.2 ? 1 : ease(16));
    const pitch = h.eyePitch, yaw = p.eye, cp = cos(pitch), f = new THREE.Vector3(sin(yaw) * cp, sin(pitch), cos(yaw) * cp), right = new THREE.Vector3(-cos(yaw), 0, sin(yaw));
    const clear = (from: THREE.Vector3, d: THREE.Vector3, far: number) => {
      const hit = space.ray(from.x, from.y, from.z, d.x, d.y, d.z, far + 0.3, { skip: (s) => s.tag < 0 && s.hw < 0.9 });
      return hit ? max(0.12, hit.t - 0.28) : far;
    };
    const s = min(v.side, clear(v.pivot, right, v.side + 0.1)), from = v.pivot.clone().addScaledVector(right, s), away = f.clone().negate().addScaledVector(UP, 0.05).normalize(), d = clear(from, away, v.back);
    q.position.copy(from).addScaledVector(away, d);
    const soil = w.land.soil(q.position.x, q.position.z) + 0.28;
    if (q.position.y < soil) q.position.y = soil;
    // Never half in the water.
    const level = regionAt(q.position.z) === 4 ? levelAt(w, q.position.x, q.position.z) : w.land.waterAt(q.position.z), over = q.position.y - level;
    if (Math.abs(over) < 0.16) q.position.y = level + (h.state === "swim" && h.y < level - 1.7 ? -0.16 : 0.16);
    v.under = q.position.y < level && w.land.soil(q.position.x, q.position.z) < level;
    v.shake = max(0, v.shake - dt * 1.5);
    const e = v.shake * v.shake * this.sway, t = w.time * 31;
    const look = f.clone();
    if (d < 0.9) q.position.addScaledVector(f, 0.02);
    q.up.copy(UP);
    q.lookAt(q.position.clone().add(look));
    q.rotateZ((sin(t * 1.1) + sin(t * 1.93)) * 0.012 * e);
    q.rotateX((sin(t * 1.37 + 1) + sin(t * 2.21)) * 0.014 * e);
    q.rotateY((sin(t * 1.23 + 2) + sin(t * 1.77)) * 0.014 * e);
    const fov = (q.aspect < 1.2 ? 66 : q.aspect > 2.4 ? 45 : 57) * (aiming ? 0.8 : 1) * (1 + (h.running || h.state === "glide" || h.state === "zip" ? 0.06 : 0));
    q.fov += (fov - q.fov) * ease(6);
    q.updateProjectionMatrix();
    q.updateMatrixWorld();
    // The body fades when the camera is right behind it.
    this.actors.close(h.id, d);
    const m = v.mood, most = 100;
    m.hurt = clamp(1 - h.health / (most * 0.35)) * (0.6 + 0.4 * max(0, sin(w.time * 6.5)) ** 3) * (h.state === "dead" ? 0 : 1);
    m.under = v.under ? 1 : 0;
    m.grey = h.state === "down" ? 0.75 : h.state === "dead" ? 1 : 0;
    m.dark = h.state === "dead" ? smooth(1.5, 3.8, h.since) : h.state === "sleep" ? smooth(1, 2.6, h.since) * 0.8 : 0;
    m.cold += (clamp((-h.heat - 0.45) * 1.7) - m.cold) * ease(1);
    m.hot += (clamp((h.heat - 0.4) * 1.5) - m.hot) * ease(1);
    m.shock = max(0, m.shock - dt * 2.5);
  }
  private dressing(v: View, h: Hero) {
    const { weather, scene } = this, q = v.camera, eye = q.position;
    weather.dress(this.world, eye, v.under);
    this.hemi.color.copy(weather.above);
    this.hemi.groundColor.copy(weather.below);
    this.hemi.intensity = weather.ambient * 1.5;
    scene.environmentIntensity = weather.ambient * 0.42 * (0.35 + 0.65 * (1 - weather.night));
    const region = regionAt(eye.z);
    // The hall next door shows once its gate is open, or from inside the way that leads to it.
    for (const r of REGION_IDS) this.halls[r].group.visible = this.waters[r].mesh.visible = r === region || SASES.some((s, k) => (k === region && r === k + 1 && eye.z < s.from + (gateAt(this.world, k) >= 0 ? 120 : 0)) || (k === region - 1 && r === k && eye.z > s.to - 120));
    this.waters.forEach((o) => o.show(eye));
    this.beyond.show(eye, weather);
    const i = this.views.indexOf(v);
    this.plants.show(i, eye);
    this.grass.show(eye);
    this.sites.show(eye);
    this.tales.show(eye, q);
    this.works.show(eye);
    this.works.ghost(h.id);
    this.actors.show(eye, h.id);
    this.effects.show(eye, i, weather, v.suns.lights[2], v.under);
    this.lamps.light(eye, weather.night);
    const water = this.waters[region].uniforms;
    water.uAlive.value = [0, weather.night, this.world.air[2].sky === "bellows" ? 0.6 : 0, this.world.air[3].sky === "dark" ? 0.1 : scape.uGlow.value * 1.1, weather.night * 0.8, 0][region];
    this.effects.rings(water.uRings.value, eye);
    this.lamps.shine(water.uPoints.value, water.uPointTint.value);
    // Where the lamp stands on the screen, for its shafts.
    const at = weather.lampAt[region].clone().project(q), behind = new THREE.Vector3().subVectors(weather.lampAt[region], eye).dot(q.getWorldDirection(new THREE.Vector3())) < 0;
    const off = max(Math.abs(at.x), Math.abs(at.y));
    v.mood.sun.set(at.x * 0.5 + 0.5, at.y * 0.5 + 0.5, behind ? 0 : (1 - smooth(1, 1.7, off)) * (region === 3 ? 0.55 : weather.day) * (1.6 + this.world.air[region].fog * 2.5));
    v.mood.exposure = weather.exposure;
    this.picture.bright = this.bright;
  }
  /** One picture. `alpha` says how far we are between two steps. */
  frame(dt: number, alpha: number) {
    const r = this.renderer, list = this.shown(), areas = boxes(list.length, this.split);
    r.info.reset();
    this.step++;
    if (!list.length) return;
    this.sync(dt, alpha);
    // The world is made a little at a time, wherever somebody goes.
    const eyes = this.eyes(), there = eyes.filter((e) => e !== null);
    this.ground.update(there, 1);
    this.plants.update(eyes, dt);
    this.grass.update(eyes, this.step % 2 ? 2 : 1);
    for (const e of there) for (const region of REGION_IDS) {
      if (region !== regionAt(e.z) && !SASES.some((s, k) => (k === region || k === region - 1) && e.z < s.from + 60 && e.z > s.to - 60)) continue;
      this.ground.prepare(region, 1);
      this.plants.prepare(region, 1);
    }
    list.forEach((h, i) => {
      const v = this.views[i], b = areas[i], w = this.size.w * b.w, l = this.size.h * b.h;
      v.camera.aspect = w / l;
      this.aim(v, h, dt);
    });
    this.scene.updateMatrixWorld();
    list.forEach((h, i) => this.shoot(this.views[i], h, areas[i]));
  }
  private shoot(v: View, h: Hero, b: Box) {
    const r = this.renderer, { scene, weather } = this, scale = this.quality.scale * this.relief, w = Math.round(this.size.w * b.w), l = Math.round(this.size.h * b.h);
    v.canvas.resize(max(8, Math.round(w * scale)), max(8, Math.round(l * scale)), this.quality.samples);
    this.dressing(v, h);
    this.views.forEach((o) => o.suns.show(o === v));
    const ahead = v.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    r.setClearColor(0, 1);
    v.suns.update(r, scene, v.camera.position, ahead, weather.sun, weather.tint, weather.power, false);
    const region = regionAt(v.camera.position.z);
    if (this.quality.mirror && !v.under) this.reflect(v, region, w, l);
    r.setRenderTarget(v.canvas.scene);
    r.render(scene, v.camera);
    this.picture.develop(r, v.canvas, v.mood, { x: Math.round(this.size.w * b.x), y: this.size.h - Math.round(this.size.h * b.y) - l, w, h: l });
  }
  /** The big things, seen from below the water. */
  private reflect(v: View, region: Region, w: number, l: number) {
    const level = HALLS[region].water, c = this.mirrorCam, q = v.camera, u = this.waters[region].uniforms, eye = q.position;
    this.mirror.setSize(max(8, w >> 1), max(8, l >> 1));
    const f = q.getWorldDirection(new THREE.Vector3()), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q.quaternion);
    c.position.set(eye.x, 2 * level - eye.y, eye.z);
    c.up.set(up.x, -up.y, up.z);
    c.lookAt(eye.x + f.x, 2 * level - eye.y - f.y, eye.z + f.z);
    c.projectionMatrix.copy(q.projectionMatrix);
    c.updateMatrixWorld();
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // Nothing from under the surface may enter the reflection.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -level + 0.05).applyMatrix4(c.matrixWorldInverse), k = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), m = c.projectionMatrix.elements;
    const s = new THREE.Vector4((Math.sign(k.x) + m[8]) / m[0], (Math.sign(k.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
    k.multiplyScalar(2 / k.dot(s));
    m[2] = k.x;
    m[6] = k.y;
    m[10] = k.z + 1;
    m[14] = k.w;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.matrixWorldAutoUpdate = false;
    c.layers.set(MIRROR);
    u.uMirrorMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    u.uMirror.value = null;
    this.renderer.setRenderTarget(this.mirror);
    this.renderer.render(this.scene, c);
    u.uMirror.value = this.mirror.texture;
  }
  /** A point of the world on a view, in shares of it from the top left; z < 0 when behind. */
  project(view: number, x: number, y: number, z: number, out: THREE.Vector3) {
    const c = this.views[view].camera;
    out.set(x, y, z).applyMatrix4(c.matrixWorldInverse);
    const ahead = -out.z;
    out.applyMatrix4(c.projectionMatrix);
    return out.set(out.x * 0.5 + 0.5, 0.5 - out.y * 0.5, ahead);
  }
  dispose() {
    [this.ground, this.plants, this.grass, this.sites, this.tales, ...this.halls, ...this.waters, this.works, this.actors, this.arenas, this.beyond, this.effects, this.picture].forEach((o) => o.dispose());
    this.views.forEach((v) => {
      v.canvas.dispose();
      v.suns.dispose();
    });
    this.mirror.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
/** Strength and reach of what shakes the ground. */
const JOLTS: Partial<Record<Happening["cue"], [number, number]>> = { crash: [0.5, 30], quake: [0.9, 1], debris: [1, 90], titan: [0.45, 130], stagstep: [0.13, 30], stagstomp: [0.8, 45], stagram: [1, 60], stagroar: [0.45, 70], stagdead: [1, 60], stagphase: [0.8, 60], column: [1, 60], collapse: [0.45, 25], gate: [0.7, 90], thunder: [0.35, 90], heavy: [0.12, 6], wwake: [0.55, 60], wroar: [0.45, 70], wphase: [0.8, 60], wslam: [0.75, 42], wdead: [1, 60], wcrack: [0.7, 45], wstep: [0.17, 32], wrise: [0.35, 24], wpour: [0.35, 34], wwater: [0.2, 30], winhale: [0.2, 30], slagfall: [0.4, 26], drill: [0.05, 8], harpoon: [0.3, 12], whook: [0.4, 40], icebreak: [0.3, 22], avalanche: [0.6, 120], buried: [0.8, 8] };
