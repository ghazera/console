// The mason's box: places blocks, props and fixtures in the frame of a site.
// The same blocks are bumped into by bodies and drawn by the view.
import type { TraceId } from "../data/lore";
import type { AskId } from "../data/asks";
import { plateOf, type PlateId } from "../data/signs";
import type { Region } from "./land";
import { cos, Dice, sin } from "./noise";
import { box, post, type Solid } from "./space";

/** Width of one sign on a wall. */
export const PITCH = 0.66;
export type Stuff = "concrete" | "slab" | "metal" | "rust" | "glass" | "dark" | "glow";
export interface Block {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  yaw: number;
  rise: number;
  stuff: Stuff;
  /** Leaning, for the eye only. */
  lean: number;
  roll: number;
  site: number;
}
export interface Prop {
  model: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  site: number;
}
export type FixtureKind = "terminal" | "crate" | "lever" | "socket" | "heartlock" | "lift" | "turbine" | "zip" | "vault" | "column" | "cell" | "forecast" | "lamp" | "spring" | "fan" | "altar" | "plate" | "relic" | "asker" | "pour" | "flood" | "winch" | "bell" | "knock" | "brazier";
export interface Fixture {
  id: number;
  kind: FixtureKind;
  site: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  trace?: TraceId;
  plate?: PlateId;
  ask?: AskId;
  /** Richness of a crate; index of a lever or a socket. */
  rank: number;
  /** Far end of a cable, upper stop of a lift, or middle of what is written. */
  to?: { x: number; y: number; z: number };
  solid?: Solid;
}
export type SiteId = "cradle" | "nave" | "pillar" | "spire" | "dam" | "hamlet" | "glass" | "crater" | "relay" | "gate" | "ruin" | "sluice" | "refinery" | "tanks" | "wrecks" | "maw"
  | "redgate" | "quay" | "crucible" | "mill" | "stacks" | "chain" | "moulds" | "hollowgate" | "scrap" | "well" | "choir" | "archive" | "nursery" | "mirror" | "throne" | "hollow"
  | "seagate" | "jetty" | "siphon" | "beacon" | "ferry" | "drowned" | "hang" | "tidegate" | "wreck" | "halt" | "zero" | "racks" | "pumps" | "days" | "orchard" | "lastgate" | "drift";
export interface Site {
  index: number;
  id: SiteId;
  name: string;
  x: number;
  z: number;
  yaw: number;
  r: number;
  /** Height of its floor. */
  level: number;
  region: Region;
  /** Worth a mark on the map. */
  major: boolean;
}
export class Kit {
  blocks: Block[] = [];
  props: Prop[] = [];
  fixtures: Fixture[] = [];
  solids: Solid[] = [];
  site!: Site;
  dice!: Dice;
  private c = 1;
  private s = 0;
  private base = 0;
  open(site: Site, seed: number) {
    this.site = site;
    this.base = site.level;
    this.dice = new Dice(seed + site.index * 7919);
    this.c = cos(site.yaw);
    this.s = sin(site.yaw);
  }
  at(x: number, z: number) {
    return { x: this.site.x + x * this.c + z * this.s, z: this.site.z - x * this.s + z * this.c };
  }
  /** `y` is the foot, above the floor of the site. */
  block(x: number, y: number, z: number, w: number, h: number, d: number, o: { yaw?: number; rise?: number; stuff?: Stuff; lean?: number; roll?: number; ghost?: boolean } = {}) {
    const p = this.at(x, z), yaw = this.site.yaw + (o.yaw ?? 0), b: Block = { ...p, y: this.base + y, w, h, d, yaw, rise: o.rise ?? 0, stuff: o.stuff ?? "concrete", lean: o.lean ?? 0, roll: o.roll ?? 0, site: this.site.index };
    this.blocks.push(b);
    if (o.ghost) return null;
    const s = box(p.x, b.y, p.z, w, h, d, yaw, b.rise);
    this.solids.push(s);
    return s;
  }
  /** A solid without a block: something else draws it. */
  hidden(x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, rise = 0) {
    const p = this.at(x, z), s = box(p.x, this.base + y, p.z, w, h, d, this.site.yaw + yaw, rise);
    this.solids.push(s);
    return s;
  }
  round(x: number, y: number, z: number, r: number, h: number) {
    const p = this.at(x, z), s = post(p.x, this.base + y, p.z, r, h);
    this.solids.push(s);
    return s;
  }
  prop(model: string, x: number, y: number, z: number, yaw = 0, scale = 1) {
    this.props.push({ model, ...this.at(x, z), y: this.base + y, yaw: this.site.yaw + yaw, scale, site: this.site.index });
  }
  fixture(kind: FixtureKind, x: number, y: number, z: number, yaw = 0, more: { trace?: TraceId; rank?: number; to?: { x: number; y: number; z: number }; solid?: Solid } = {}) {
    const f: Fixture = { id: this.fixtures.length, kind, site: this.site.index, ...this.at(x, z), y: this.base + y, yaw: this.site.yaw + yaw, rank: more.rank ?? 0, trace: more.trace, solid: more.solid };
    if (more.to) f.to = { ...this.at(more.to.x, more.to.z), y: this.base + more.to.y };
    this.fixtures.push(f);
    return f;
  }
  crate(x: number, y: number, z: number, yaw: number, rank: number) {
    this.hidden(x, y, z, 1.1, 0.7, 0.7, yaw);
    this.fixture("crate", x, y, z, yaw, { rank });
  }
  /** From the world to the frame of the site that is open. */
  local(x: number, y: number, z: number) {
    const dx = x - this.site.x, dz = z - this.site.z;
    return { x: dx * this.c - dz * this.s, y: y - this.base, z: dx * this.s + dz * this.c };
  }
  /** Words cut in a slab that stands by itself. */
  stele(x: number, y: number, z: number, yaw: number, plate: PlateId) {
    const wide = plateOf(plate).length * PITCH + 0.5;
    this.block(x, y - 1, z, wide, 3.05, 0.36, { yaw, stuff: "slab" });
    this.block(x, y + 2.05, z, wide + 0.16, 0.12, 0.5, { yaw, stuff: "metal", ghost: true });
    this.write(x, y, z, yaw, plate, 1.32, 0.19);
  }
  /** The same on a wall: `high` is where the middle of the words is. */
  panel(x: number, y: number, z: number, yaw: number, plate: PlateId, high = 1.7) {
    this.block(x, y + high - 0.46, z, plateOf(plate).length * PITCH + 0.3, 0.92, 0.08, { yaw, stuff: "metal", ghost: true });
    this.write(x, y, z, yaw, plate, high, 0.05);
  }
  private write(x: number, y: number, z: number, yaw: number, plate: PlateId, high: number, out: number) {
    const f = this.fixture("plate", x + Math.sin(yaw) * (out + 0.25), y, z + Math.cos(yaw) * (out + 0.25), yaw, { to: { x: x + Math.sin(yaw) * out, y: y + high, z: z + Math.cos(yaw) * out } });
    f.plate = plate;
  }
  relic(x: number, y: number, z: number, yaw: number, trace: TraceId) {
    this.fixture("relic", x, y, z, yaw, { trace });
  }
  /** Three metres of ring, and a place for a hand on each side. */
  asker(x: number, y: number, z: number, yaw: number, ask: AskId) {
    this.hidden(x, y, z, 3.4, 3.2, 0.7, yaw);
    this.fixture("asker", x, y, z, yaw).ask = ask;
  }
  terminal(x: number, y: number, z: number, yaw: number, trace: TraceId) {
    this.hidden(x, y, z, 0.7, 1.3, 0.5, yaw);
    this.fixture("terminal", x, y, z, yaw, { trace });
  }
}
