// Everything brief: turns what happened in the world into smoke, sparks and light.
import * as THREE from "three";
import { CREATURES, type Species } from "../data/creatures";
import { TINTS } from "../data/looks";
import { piece, type PieceId } from "../data/pieces";
import type { Happening, World } from "../sim/state";
import { HALLS, regionAt } from "../world/land";
import { hypot } from "../world/noise";
import type { Actors } from "./actors";
import { Drizzle } from "./drizzle";
import { Flames } from "./flames";
import type { Relief } from "./ground";
import type { Lamp, Lamps } from "./lamps";
import { matter, season } from "./matter";
import { Motes, type Throw } from "./motes";
import { Omens, solid } from "./omens";
import { Bolts, Funnel } from "./tempest";
import type { Weather } from "./weather";
import { FLAME, type Works } from "./works";

const { sin, cos, max, min, random } = Math;
type RGB = [number, number, number];
const EARTH: RGB = [0.3, 0.25, 0.17], STONE: RGB = [0.42, 0.41, 0.38], WOOD: RGB = [0.42, 0.27, 0.13], SOOT: RGB = [0.16, 0.155, 0.15], WHITE: RGB = [0.8, 0.84, 0.86], FIRE: RGB = [1, 0.45, 0.12], SPARK: RGB = [1, 0.75, 0.4], BLUE: RGB = [0.45, 0.75, 1], GREEN: RGB = [0.24, 0.4, 0.12], BLOOD: RGB = [0.3, 0.03, 0.02], SAP: RGB = [0.45, 0.6, 0.16];
export interface Around {
  reliefs: [Relief, Relief];
  works: Works;
  actors: Actors;
  /** Where water comes down, and at which height it lands. */
  falls: { x: number; y: number; z: number; low: number }[];
}
export class Effects {
  readonly group = new THREE.Group();
  private world: World;
  private lamps: Lamps;
  private around: Around;
  private motes = new Motes();
  private flames = new Flames();
  private drizzle: Drizzle;
  private bolts = new Bolts();
  private funnel = new Funnel();
  private omens = new Omens();
  private drops: { x: number; z: number; k: number; t: number }[] = [];
  private flash: { lamp: Lamp; t: number; long: number }[] = [];
  private debt = 0;
  private wading = new Map<number, number>();
  private rock: THREE.Mesh;
  constructor(world: World, lamps: Lamps, around: Around) {
    this.world = world;
    this.lamps = lamps;
    this.around = around;
    this.drizzle = new Drizzle(around.reliefs);
    const g = solid(new THREE.IcosahedronGeometry(2.4, 1), "#4d4a46", 0.8, 0.3), p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const k = 0.75 + 0.45 * Math.abs(sin(p.getX(i) * 3.1 + p.getY(i) * 5.7 + p.getZ(i) * 4.3));
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k * 1.3);
    }
    g.computeVertexNormals();
    this.rock = new THREE.Mesh(g, matter("thing"));
    this.rock.visible = false;
    this.group.add(this.motes.mesh, this.flames.mesh, this.drizzle.group, this.bolts.mesh, this.funnel.group, this.omens.group, this.rock);
    // A few lights that only live for an instant.
    for (let i = 0; i < 4; i++) {
      const f = { lamp: null as unknown as Lamp, t: 9, long: 1 };
      f.lamp = lamps.fixed({ x: 0, y: -99, z: 0, color: "#ffffff", power: 0, reach: 20, on: () => max(0, 1 - f.t / f.long) ** 2 });
      this.flash.push(f);
    }
  }
  private light(x: number, y: number, z: number, color: string, power: number, long: number, reach = 22) {
    const f = this.flash.reduce((a, b) => (a.t / a.long > b.t / b.long ? a : b));
    Object.assign(f.lamp, { x, y, z, color, power, reach });
    f.t = 0;
    f.long = long;
  }
  private throw(x: number, y: number, z: number, n: number, o: Throw) {
    this.motes.add(this.world.time, x, y, z, n, o);
  }
  private near(x: number, z: number, d: number) {
    return this.world.heroes.some((h) => h?.here && hypot(h.x - x, h.z - z) < d);
  }
  private puff(x: number, y: number, z: number, n: number, color: RGB, size: number, up = 0.7, alpha = 0.5) {
    this.throw(x, y, z, n, { stuff: "smoke", color, life: 1.5, size: size * 0.5, grow: size * 1.5, loose: size * 1.5, vy: up, drag: 2.4, alpha, spread: size * 0.3 });
  }
  private sparks(x: number, y: number, z: number, n: number, color: RGB = SPARK, speed = 6) {
    this.throw(x, y, z, n, { stuff: "spark", color, life: 0.55, size: 0.018, loose: speed, vy: speed * 0.25, fall: 11, drag: 1.4 });
  }
  private splash(x: number, y: number, z: number, k: number) {
    this.throw(x, y + 0.05, z, Math.round(8 + 26 * k), { stuff: "drop", color: WHITE, life: 0.75, size: 0.022 + 0.02 * k, loose: 1.6 + 2.6 * k, vy: 1.8 + 3 * k, fall: 9.8, alpha: 0.6, spread: 0.2 + 0.3 * k });
    this.puff(x, y + 0.15, z, Math.round(2 + 4 * k), WHITE, 0.35 + 0.5 * k, 0.8, 0.22);
    this.ring(x, z, 0.5 + k);
  }
  private ring(x: number, z: number, k: number) {
    this.drops.unshift({ x, z, k: min(1.4, k), t: 0 });
    this.drops.length = min(40, this.drops.length);
  }
  cue(h: Happening) {
    const w = this.world, { x, y, z } = h, level = w.land.waterAt(z), wet = w.land.soil(x, z) < level - 0.08 && y < level + 0.4, by = w.heroes[h.who];
    if (!["thunder", "titan", "tornado", "debris"].includes(h.cue) && !this.near(x, z, 75)) return;
    switch (h.cue) {
      case "step":
        if (wet) this.splash(x, level, z, 0.12 + h.amount * 0.22);
        else if (h.amount > 0.8 && (h.note === "soil" || h.note === "grass" || !h.note)) this.puff(x, y + 0.05, z, 1, EARTH, 0.22, 0.25, 0.3);
        break;
      case "land":
        if (wet) this.splash(x, level, z, 0.4 + h.amount * 0.5);
        else if (h.amount > 0.25) this.puff(x, y + 0.08, z, 5, EARTH, 0.3 + h.amount * 0.4, 0.3, 0.45);
        break;
      case "roll":
        if (!wet) this.puff(x, y + 0.1, z, 4, EARTH, 0.35, 0.2, 0.35);
        break;
      case "splash":
        this.splash(x, level, z, max(0.2, h.amount));
        break;
      case "swim":
        this.ring(x, z, 0.5);
        break;
      case "chop":
      case "crack": {
        const a = by ? Math.atan2(by.x - x, by.z - z) : 0, r = 0.35, up = by ? by.y + 1 : y + 1;
        this.throw(x + sin(a) * r, up, z + cos(a) * r, h.cue === "crack" ? 26 : 12, { stuff: "chip", color: WOOD, life: 1.1, size: 0.035, vx: sin(a) * 2.4, vz: cos(a) * 2.4, vy: 1.8, loose: 1.7, fall: 9, drag: 0.6 });
        this.throw(x, y + 3.5, z, h.cue === "crack" ? 30 : 5, { stuff: "leaf", color: GREEN, life: 4, size: 0.07, loose: 0.8, spread: 1.6, fall: 0.7, drag: 1.2 });
        break;
      }
      case "mine": {
        const a = by ? Math.atan2(by.x - x, by.z - z) : 0, up = by ? by.y + 0.85 : y + 0.6;
        this.throw(x + sin(a) * 0.4, up, z + cos(a) * 0.4, 10, { stuff: "chip", color: STONE, life: 1, size: 0.04, vx: sin(a) * 2, vz: cos(a) * 2, vy: 2.2, loose: 1.8, fall: 10, drag: 0.4 });
        this.sparks(x + sin(a) * 0.4, up, z + cos(a) * 0.4, 7);
        this.puff(x + sin(a) * 0.4, up, z + cos(a) * 0.4, 2, STONE, 0.3, 0.3, 0.4);
        break;
      }
      case "dull":
        this.sparks(x, y + 0.9, z, 3);
        break;
      case "crash":
        this.puff(x, y + 0.3, z, 16, EARTH, 1.1, 0.6, 0.5);
        this.throw(x, y + 0.8, z, 60, { stuff: "leaf", color: GREEN, life: 3.4, size: 0.08, loose: 3, vy: 2.4, spread: 2.4, fall: 1.4, drag: 1.4 });
        break;
      case "gather":
        this.throw(x, y + 0.4, z, 7, { stuff: "leaf", color: GREEN, life: 1.3, size: 0.045, loose: 1.1, vy: 1.4, fall: 2.5, drag: 1 });
        break;
      case "pick":
      case "harvest":
        this.throw(x, y + 0.5, z, 6, { stuff: "glow", color: [0.7, 0.9, 0.6], life: 0.7, size: 0.05, grow: 0.01, vy: 1, loose: 0.6, alpha: 0.5 });
        break;
      case "hit":
      case "crit":
      case "clang": {
        const s = w.stag, stag = s.engaged && hypot(s.x - x, s.z - z) < 5, b = stag ? null : w.beasts.find((o) => hypot(o.x - x, o.z - z) < 1.6), machine = stag || (b && CREATURES[b.kind].machine), at = by ? Math.max(y, by.y + 0.9) : y + 0.6;
        if (machine || h.cue === "clang") this.sparks(x, at, z, h.cue === "crit" ? 30 : 14, stag ? FIRE : SPARK, h.cue === "crit" ? 9 : 6);
        else this.throw(x, at, z, 9, { stuff: "drop", color: b?.kind === "avaloir" ? SAP : BLOOD, life: 0.6, size: 0.022, loose: 2.4, vy: 1.4, fall: 9.8, alpha: 0.85 });
        if (h.cue === "crit") this.light(x, at, z, "#ffb060", 24, 0.25, 12);
        this.puff(x, at, z, 2, machine ? SOOT : EARTH, 0.25, 0.2, 0.3);
        break;
      }
      case "block":
      case "parry":
        if (by) {
          const px = by.x + sin(by.yaw) * 0.6, pz = by.z + cos(by.yaw) * 0.6;
          this.sparks(px, by.y + 1.15, pz, h.cue === "parry" ? 34 : 10, h.cue === "parry" ? BLUE : SPARK, h.cue === "parry" ? 9 : 5);
          if (h.cue === "parry") this.light(px, by.y + 1.2, pz, "#9fd0ff", 30, 0.3, 14);
        }
        break;
      case "hurt":
        if (by) this.throw(by.x, by.y + 1.1, by.z, 6, { stuff: "drop", color: BLOOD, life: 0.5, size: 0.02, loose: 1.8, vy: 1, fall: 9.8, alpha: 0.8 });
        break;
      case "die": {
        const c = CREATURES[h.note as Species];
        if (c?.machine) {
          this.sparks(x, y + c.height * 0.5, z, 40, SPARK, 7);
          this.puff(x, y + c.height * 0.5, z, 7, SOOT, 0.6, 1, 0.6);
          this.light(x, y + 0.8, z, "#ffa050", 20, 0.4, 12);
        } else this.puff(x, y + 0.3, z, 5, EARTH, 0.5, 0.3, 0.35);
        break;
      }
      case "zap":
        this.sparks(x, y + 0.2, z, 12, BLUE, 5);
        this.light(x, y + 0.4, z, "#ff7a50", 12, 0.2, 10);
        break;
      case "arrow":
        this.puff(x, y, z, 1, EARTH, 0.15, 0.1, 0.4);
        break;
      case "ignite":
        this.throw(x, y + 0.4, z, 24, { stuff: "ember", color: FIRE, life: 1.4, size: 0.03, vy: 2.2, loose: 1.2, drag: 0.8 });
        break;
      case "place":
        this.puff(x, y + 0.15, z, 5, h.amount > 0.8 ? STONE : WOOD, 0.5, 0.2, 0.32);
        break;
      case "remove":
      case "repair":
        this.puff(x, y + 0.5, z, 4, WOOD, 0.45, 0.4, 0.3);
        break;
      case "collapse": {
        const stone = !!h.note && piece(h.note as PieceId).matter !== "wood";
        this.puff(x, y + 0.5, z, 8, stone ? STONE : EARTH, 0.9, 0.5, 0.5);
        this.throw(x, y + 0.8, z, 22, { stuff: "chip", color: stone ? STONE : WOOD, life: 1.5, size: 0.09, loose: 2.4, vy: 1.6, spread: 0.8, fall: 9.8, drag: 0.2 });
        break;
      }
      case "level":
      case "unlock":
      case "learn":
        if (by) this.throw(by.x, by.y + 0.9, by.z, 26, { stuff: "glow", color: [1, 0.8, 0.45], life: 1.5, size: 0.05, grow: 0.01, vy: 1.4, loose: 0.9, spread: 0.4, alpha: 0.7 });
        break;
      case "revived":
        this.throw(x, y + 0.6, z, 30, { stuff: "glow", color: [0.5, 1, 0.7], life: 1.4, size: 0.06, grow: 0.01, vy: 1.8, loose: 0.8, spread: 0.5 });
        break;
      case "thunder": {
        const top = HALLS[regionAt(z)].roof - 40, a = random() * 6.28;
        this.bolts.strike(w.time, new THREE.Vector3(x + sin(a) * 45, top, z + cos(a) * 45), new THREE.Vector3(x, y, z), 0.5, 5);
        this.light(x, y + 3, z, "#bcd8ff", 260, 0.45, 70);
        this.sparks(x, y + 0.4, z, 40, BLUE, 10);
        this.puff(x, y + 0.4, z, 8, SOOT, 1, 1, 0.5);
        break;
      }
      case "stagbolt": {
        const s = this.around.actors.stag;
        this.bolts.strike(w.time, new THREE.Vector3(x + 2, y + 34, z - 3), new THREE.Vector3(x, y, z), 0.13, 2);
        this.bolts.strike(w.time, s.horns[random() < 0.5 ? 0 : 1].clone(), new THREE.Vector3(x + 1, y + 20, z - 1), 0.05, 0);
        this.light(x, y + 1.2, z, "#9cc8ff", 90, 0.35, 26);
        this.sparks(x, y + 0.3, z, 30, BLUE, 9);
        this.puff(x, y + 0.3, z, 5, STONE, 0.8, 0.8, 0.5);
        break;
      }
      case "stagstep":
        if (h.amount > 0.25) this.puff(x, y + 0.2, z, 2 + Math.round(h.amount * 3), EARTH, 0.6 + h.amount * 0.5, 0.4, 0.4);
        break;
      case "stagstomp":
        this.puff(x + sin(w.stag.yaw) * 1.8, y + 0.2, z + cos(w.stag.yaw) * 1.8, 18, EARTH, 1.3, 0.8, 0.55);
        this.throw(x + sin(w.stag.yaw) * 1.8, y + 0.3, z + cos(w.stag.yaw) * 1.8, 30, { stuff: "chip", color: STONE, life: 1.3, size: 0.08, loose: 4, vy: 4, fall: 11, spread: 0.9 });
        break;
      case "stagram":
      case "column":
        this.puff(x, y + 2, z, 24, STONE, 1.8, 0.8, 0.6);
        this.throw(x, y + 2.4, z, 70, { stuff: "chip", color: STONE, life: 2, size: 0.16, loose: 6, vy: 3, fall: 10, spread: 1 });
        this.sparks(x, y + 2, z, 50, FIRE, 11);
        break;
      case "stagroot":
        this.puff(x + sin(w.stag.yaw) * 3, y + 0.2, z + cos(w.stag.yaw) * 3, 10, EARTH, 0.9, 0.9, 0.5);
        break;
      case "stagphase":
      case "stagroar":
        // A breath drawn out ahead of the muzzle: slow puffs stay near it, quick ones carry far.
        for (let i = 0; i < 16; i++) {
          const k = i / 15, ahead = 2.2 + k * 1.6, push = 1.5 + k * 9;
          this.throw(x + sin(w.stag.yaw) * ahead, y + 3.7 - k * 0.25, z + cos(w.stag.yaw) * ahead, 1, { stuff: "smoke", color: WHITE, life: 0.9 + k * 0.7, size: 0.12 + k * 0.1, grow: 0.5 + k * 0.9, vx: sin(w.stag.yaw) * push, vz: cos(w.stag.yaw) * push, vy: 0.3, loose: 0.5 + k * 0.5, drag: 1.9, alpha: 0.13 });
        }
        break;
      case "stagwake":
        this.throw(x, y + 1.6, z, 90, { stuff: "leaf", color: GREEN, life: 3.5, size: 0.08, loose: 3, vy: 3, spread: 1.8, fall: 1.5, drag: 1.2 });
        this.puff(x, y + 0.5, z, 20, EARTH, 1.6, 0.7, 0.5);
        break;
      case "stagdead":
        this.light(x, y + 3, z, "#ffb870", 240, 2.4, 60);
        this.sparks(x, y + 2.4, z, 120, FIRE, 13);
        this.throw(x, y + 2.4, z, 160, { stuff: "ember", color: [1, 0.7, 0.35], life: 5, size: 0.06, loose: 3, vy: 1.6, spread: 1.6, drag: 0.7 });
        break;
      case "debris":
        this.puff(x, y + 1, z, 40, EARTH, 3.2, 2.4, 0.6);
        this.throw(x, y + 1, z, 90, { stuff: "chip", color: STONE, life: 2.6, size: 0.24, loose: 11, vy: 9, fall: 11, spread: 1.4 });
        this.sparks(x, y + 1.4, z, 90, FIRE, 17);
        this.light(x, y + 3, z, "#ff9040", 260, 0.9, 60);
        break;
      case "titan":
        this.puff(x, y + 0.6, z, 12, EARTH, 3, 1.2, 0.35);
        break;
      case "gate":
        for (let i = 0; i < 9; i++) this.puff(x + (i - 4) * 2.2, y + 0.4 + random() * 5, z, 4, STONE, 1.6, 0.4, 0.45);
        break;
      case "vault":
      case "crate":
      case "lever":
        this.puff(x, y + 0.6, z, 4, STONE, 0.4, 0.3, 0.3);
        break;
      case "cell":
      case "power":
      case "read":
        this.sparks(x, y + 1.1, z, 14, BLUE, 3);
        this.light(x, y + 1.3, z, "#8fd6ff", 16, 0.7, 12);
        break;
    }
  }
  update(dt: number) {
    const w = this.world, { works, actors, falls } = this.around, seen = w.heroes.filter((h) => h?.here), t = w.time;
    for (const f of this.flash) f.t += dt;
    for (const d of this.drops) d.t += dt;
    while (this.drops.length && this.drops[this.drops.length - 1].t > 3.4) this.drops.pop();
    // A steady rhythm for what keeps giving off smoke, whatever the frame rate.
    this.debt = min(3, this.debt + dt * 20);
    const beats = Math.floor(this.debt);
    this.debt -= beats;
    // --- Fires ----------------------------------------------------------------------------------
    this.flames.clear();
    const fire = (x: number, y: number, z: number, size: number, smoke = 1) => {
      this.flames.add(x, y, z, size);
      for (let i = 0; i < beats; i++) {
        if (random() < 0.09 * smoke) this.throw(x, y + size * 1.3, z, 1, { stuff: "smoke", color: SOOT, life: 4.5, size: size * 0.3, grow: size * 1.8, vy: 1.3, loose: 0.15, drag: 0.25, alpha: 0.3 });
        if (random() < 0.16 * size) this.throw(x, y + size * 0.5, z, 1, { stuff: "ember", color: FIRE, life: 1.8, size: 0.022, vy: 1.7, loose: 0.5, drag: 0.5, spread: size * 0.25 });
      }
    };
    for (const p of w.pieces.values()) {
      const f = FLAME[p.piece];
      if (!f || !works.lit(p) || !this.near(p.x, p.z, 80)) continue;
      const c = cos(p.yaw), s = sin(p.yaw);
      fire(p.x + s * f[2], p.y + f[0], p.z + c * f[2], f[1] * 0.62, p.dry ? 0.5 : 1);
    }
    for (const f of actors.folk.values()) if (f.burning) fire(f.tip.x, f.tip.y - 0.04, f.tip.z, 0.17, 0.4);
    for (const b of w.beasts) if (b.burn > 0) fire(b.x, b.y + b.height * 0.4, b.z, b.height * 0.55);
    for (const s of w.shots) if (s.fire && !s.still) fire(s.x, s.y - 0.05, s.z, 0.13, 0);
    // --- Water ------------------------------------------------------------------------------------
    for (const h of seen) {
      const level = w.land.waterAt(h.z), deep = level - h.y, v = hypot(h.vx, h.vz);
      if (deep < 0.05 || w.land.soil(h.x, h.z) > level) continue;
      const since = (this.wading.get(h.id) ?? 0) + dt * (0.6 + v);
      if (since > 0.85) this.ring(h.x, h.z, 0.25 + v * 0.14);
      this.wading.set(h.id, since > 0.85 ? 0 : since);
    }
    for (const f of falls) if (beats && this.near(f.x, f.z, 95)) for (let i = 0; i < beats; i++) if (random() < 0.5) this.throw(f.x, max(f.low, w.land.waterAt(f.z)) + 0.4, f.z, 1, { stuff: "smoke", color: WHITE, life: 3.4, size: 1.2, grow: 5, vy: 1.6, loose: 1.8, drag: 0.8, alpha: 0.2, spread: 2 });
    // --- Creatures that leave something behind --------------------------------------------------------
    if (beats) for (const b of w.beasts) {
      if (b.mood === "dead" || !this.near(b.x, b.z, 45)) continue;
      if (b.kind === "voile" && random() < 0.35) this.throw(b.x, b.y + 0.6, b.z, 1, { stuff: "smoke", color: [0.4, 0.46, 0.5], life: 2.4, size: 0.5, grow: 1.3, loose: 0.3, drag: 1, alpha: 0.26, spread: 0.4 });
      else if (b.kind === "ramelin" && random() < 0.02) this.throw(b.x + sin(b.yaw) * 0.6, b.y + 1.9, b.z + cos(b.yaw) * 0.6, 1, { stuff: "glow", color: [0.4, 0.9, 1], life: 2.2, size: 0.05, grow: 0.01, vy: -0.2, loose: 0.2 });
      else if (hypot(b.vx, b.vz) > 5 && b.grounded && b.radius > 0.4 && random() < 0.5) this.puff(b.x, b.y + 0.1, b.z, 1, EARTH, 0.4, 0.3, 0.28);
    }
    const s = w.stag;
    if (s.engaged && beats && this.near(s.x, s.z, 90)) {
      const o = actors.stag;
      if (s.phase === 3 || s.mood === "stunned") this.throw(o.heart.x, o.heart.y, o.heart.z, 1, { stuff: "ember", color: FIRE, life: 1.4, size: 0.05, loose: 1.4, vy: 1.4, spread: 0.5, drag: 0.8 });
      if (s.mood === "charge" && s.t > 1.15) this.puff(s.x - sin(s.yaw) * 1.5, s.y + 0.2, s.z - cos(s.yaw) * 1.5, 2, EARTH, 0.9, 0.5, 0.45);
      if (s.mood === "bolts" && s.t > 0.4 && random() < 0.4) this.bolts.strike(t, o.horns[0].clone(), o.horns[1].clone(), 0.025, 0);
      if (s.phase >= 2 && random() < 0.06) this.bolts.strike(t, o.horns[random() < 0.5 ? 0 : 1].clone(), o.heart.clone(), 0.02, 0);
      for (const v of s.waves) if (v.kind === "ring") {
        const r = v.t * v.dx;
        for (let i = 0; i < 5; i++) {
          const a = random() * 6.283;
          this.puff(v.x + sin(a) * r, s.y + 0.15, v.z + cos(a) * r, 1, EARTH, 0.45, 0.8, 0.4);
        }
      }
    }
    // --- The sky --------------------------------------------------------------------------------------
    const T = w.twister;
    this.funnel.update(T, T ? w.land.soil(T.x, T.z) : 0);
    if (T && T.power > 0.1) for (let i = 0; i < beats * 3; i++) {
      const a = random() * 6.283, r = 3 + random() * 9, y = w.land.soil(T.x, T.z);
      this.throw(T.x + sin(a) * r, y + 0.5 + random() * 3, T.z + cos(a) * r, 1, random() < 0.6 ? { stuff: "smoke", color: EARTH, life: 2.4, size: 1.6, grow: 5, vx: cos(a) * 14, vz: -sin(a) * 14, vy: 6, drag: 0.6, alpha: 0.42 * T.power } : { stuff: "chip", color: random() < 0.5 ? WOOD : STONE, life: 2.6, size: 0.18, vx: cos(a) * 18, vz: -sin(a) * 18, vy: 13, drag: 0.35, fall: 3 });
    }
    // Something came loose from the roof: a shadow, a whistle, then the shock.
    const e = w.trouble, falling = e?.kind === "debris" && e.t > 3.6 && e.t < 6.5;
    this.rock.visible = falling;
    if (falling) {
      const k = (6.5 - e.t) / 2.9, y = w.land.soil(e.x, e.z);
      this.rock.position.set(e.x + 26 * k, y + 250 * k * (0.35 + 0.65 * k), e.z + 12 * k);
      this.rock.rotation.set(t * 3, t * 2, t);
      if (beats) this.throw(this.rock.position.x, this.rock.position.y + 1, this.rock.position.z, beats * 2, { stuff: "smoke", color: SOOT, life: 3, size: 1.4, grow: 4.5, vy: 2, loose: 1, drag: 0.7, alpha: 0.5 });
      this.flames.add(this.rock.position.x, this.rock.position.y - 1, this.rock.position.z, 3.4);
    }
    // --- Marks and lights -------------------------------------------------------------------------------
    this.omens.begin();
    if (falling) this.omens.decal(e.x, w.land.soil(e.x, e.z) + 0.25, e.z, 5, [1, 0.4, 0.15], (e.t - 3.6) / 2.9);
    for (const p of w.pins) this.omens.beam(p.x, p.y, p.z, 0.55, 26, new THREE.Color(TINTS[(w.heroes[p.by]?.look.tint ?? 0) % TINTS.length]), 1.2);
    if (w.capsule) this.omens.beam(w.capsule.x, w.capsule.y, w.capsule.z, 2, 170, new THREE.Color("#7fe0ff"), 0.9);
    this.omens.update(w);
    this.flames.flush();
    this.motes.flush();
  }
  /** Sets the air for one view. */
  show(eye: THREE.Vector3, _view: number, weather: Weather, roof: THREE.DirectionalLight, under: boolean) {
    const region = regionAt(eye.z), a = this.world.air[region];
    this.drizzle.show(region, roof, { rain: a.rain * (1 - weather.indoors), acid: region || a.sky === "acid" ? 1 : 0, night: weather.night, under, leafy: season.uSeason.value });
  }
  /** The rings that matter to this eye: x, z, strength, age. */
  rings(out: THREE.Vector4[], eye: THREE.Vector3) {
    const list = this.drops.filter((d) => hypot(d.x - eye.x, d.z - eye.z) < 34).slice(0, out.length);
    out.forEach((v, i) => (list[i] ? v.set(list[i].x, list[i].z, list[i].k, list[i].t) : v.set(0, 0, 0, 0)));
  }
  dispose() {
    this.flash.forEach((f) => this.lamps.remove(f.lamp));
    [this.motes, this.flames, this.drizzle, this.bolts, this.funnel, this.omens].forEach((o) => o.dispose());
    this.rock.geometry.dispose();
    (this.rock.material as THREE.Material).dispose();
  }
}
