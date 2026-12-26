// A game being played: ties the world, the picture, the sound and the hands together, and
// keeps the time. React only opens and closes it.
import { controllers } from "../../controllers";
import { playRumble } from "../../rumble";
import { seatPad, type Seat } from "../common/pads";
import { touch } from "../common/touch";
import { Sound } from "./audio/sound";
import { feel } from "./feel";
import { Hand, knocking, placesFor, type Press } from "./input";
import type { Grade, Settings } from "./settings";
import { Game } from "./sim/game";
import type { Library } from "./sim/save";
import { DT, emit, held as heldBy, idle, type Look, type World } from "./sim/state";
import { item } from "./data/items";
import { Chart } from "./ui/chart";
import { Desk } from "./ui/desk";
import { Fingers } from "./ui/fingers";
import { forgetHints } from "./ui/hints";
import { Half } from "./ui/hud";
import { boxes, QUALITIES, Stage } from "./view/stage";
import type { Shelf } from "./view/shelf";
import { regionAt } from "./world/land";

export interface Host {
  canvas: HTMLCanvasElement;
  overlay: HTMLElement;
  shelf: Shelf;
  library: Library;
  /** Somebody pressed pause, a pad went away, or the window lost focus. */
  pause: (why?: "lost") => void;
  /** Halves or seats changed: draw the panels again. */
  changed: () => void;
  /** A pad that nobody holds wants in. */
  knock: (seat: Seat) => void;
  trouble: (text: string) => void;
}
const GRADES = ["low", "medium", "high", "ultra"] as const;
/** A first guess from the name of the graphics card; what is measured decides afterwards. */
export function guess(name: string): Exclude<Grade, "auto"> {
  if (/swiftshader|llvmpipe|basic render|software/i.test(name)) return "low";
  if (/rtx|radeon (rx )?(6[6-9]|7|9)\d\d|arc/i.test(name)) return "ultra";
  if (/gtx 1[06]|gtx 9[78]|rx (4|5)\d\d\d?|m[1-9] /i.test(name)) return "high";
  return /intel|uhd|iris|vega|mali|adreno/i.test(name) ? "low" : "medium";
}
export class Session {
  readonly game: Game;
  readonly id: string;
  readonly stage: Stage;
  readonly sound: Sound;
  readonly chart: Chart;
  readonly held = new Set<string>();
  hands: Hand[] = [];
  halves: Half[] = [];
  desks: Desk[] = [];
  /** Only on a phone, and only while no pad is held. */
  fingers: Fingers | null = null;
  running = false;
  /** Whether places are the other way round, as they were last given. */
  swapped = false;
  /** Frames per second over the last moment, for tests and for the curious. */
  rate = 0;
  settings: Settings;
  private host: Host;
  private frame = 0;
  private last = 0;
  private spare = 0;
  private saveIn = 240;
  private want: Exclude<Grade, "auto">;
  private pace = { t: 0, n: 0, calm: 0, top: 1, worst: 0 };
  private observer: ResizeObserver;
  /** Pressed since the last frame, and among them already let go. */
  private unseen = new Set<string>();
  private brief = new Set<string>();
  private busyUntil = [0, 0];
  private locked = false;

  constructor(host: Host, id: string, game: Game, settings: Settings) {
    this.host = host;
    this.id = id;
    this.game = game;
    this.settings = settings;
    const probe = document.createElement("canvas").getContext("webgl2"), info = probe?.getExtension("WEBGL_debug_renderer_info"), name = info ? String(probe!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    this.want = settings.grade === "auto" ? guess(name) : settings.grade;
    this.stage = new Stage(host.canvas, host.shelf, game.world, QUALITIES[this.want]);
    this.sound = new Sound(settings.sound, settings.music);
    this.sound.around([...this.stage.halls.flatMap((h) => h.falls), ...game.world.land.columns.map((c) => ({ x: c.x, y: c.y1, z: c.z, low: c.y0 }))]);
    this.chart = new Chart(game.world.land);
    this.observer = new ResizeObserver(() => this.fit());
    this.observer.observe(host.canvas);
    forgetHints();
    this.apply(settings);
    this.seat();
    this.fit();
    if (import.meta.env.DEV) Object.assign(window, { monolith: this });
  }
  get world(): World {
    return this.game.world;
  }
  prepare(tell: (share: number) => void) {
    const h = this.world.heroes.find((o) => o?.here)!;
    return this.stage.prepare(regionAt(h.z), tell);
  }
  /** Who holds what: one hand and one half for every hero in the game. */
  seat(seats?: Seat[]) {
    const { world: w, settings: s } = this, here = w.heroes.filter((h) => h.here), found = seats ?? placesFor(here.length, s.swap && here.length > 1);
    this.swapped = s.swap;
    this.halves.forEach((h) => h.remove());
    this.hands = here.map((h, i) => {
      const hand = new Hand(found[i], s.binds);
      hand.speed = s.speed[h.id];
      hand.flip = s.flip[h.id];
      hand.shared = here.length > 1 && here.every((_, k) => found[k].kind === "keys");
      hand.reset();
      return hand;
    });
    this.halves = here.map((h, i) => new Half(this.host.overlay, h.id, { seat: found[i], icons: s.icons[h.id], choose: (k) => this.hands[i].type(`Digit${k + 1}`) }, s.binds));
    this.fingers?.remove();
    this.fingers = found.some((o) => o.kind === "touch") ? new Fingers(this.host.overlay) : null;
    this.desks = here.map((h) => {
      const old = this.desks.find((d) => d.hero === h), d = old ?? new Desk(w, h);
      d.sound = (name) => this.sound.ui(name);
      return d;
    });
    this.fit();
    this.host.changed();
  }
  apply(s: Settings) {
    this.settings = s;
    this.stage.split = s.split;
    this.stage.bright = s.bright;
    this.stage.sway = s.sway;
    this.sound.volumes(s.sound, s.music);
    if (s.grade !== "auto" && s.grade !== this.want) {
      this.want = s.grade;
      this.stage.relief = 1;
      this.stage.adopt(QUALITIES[s.grade]);
    }
    this.fit();
  }
  private fit() {
    const { canvas } = this.host, { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    // Beyond 1440p the eye gains nothing from the couch.
    // Nor from the third pixel in each direction of a phone.
    const k = Math.min(devicePixelRatio || 1, touch.on ? 2 : 9, Math.sqrt((2560 * 1440) / (w * h)));
    this.stage.resize(w * k, h * k);
    const list = boxes(this.halves.length, this.settings.split);
    this.halves.forEach((o, i) => o.place(list[i], w, h, this.halves.length));
    if (!this.running && this.frame) this.stage.frame(0, 1);
  }
  join(i: number, look: Look, seat?: Seat) {
    const w = this.world, mates = this.hands.map((h) => h.seat);
    this.game.join(i, look);
    this.seat(seat ? (i ? [mates[0], seat] : [seat, ...mates]) : undefined);
    emit(w, "respawn", w.heroes[i], i);
  }
  leave(i: number) {
    this.desks.find((d) => d.hero.id === i)?.close();
    const kept = this.hands.filter((_, k) => this.halves[k].hero !== i).map((h) => h.seat);
    this.game.leave(i);
    this.desks = this.desks.filter((d) => d.hero.id !== i);
    this.seat(kept);
  }
  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.spare = 0;
    this.held.clear();
    this.hands.forEach((h) => h.reset());
    this.pace = { ...this.pace, t: 0, n: 0, calm: 0 };
    this.sound.start();
    this.lock();
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.loop);
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.sound.pause();
    this.held.clear();
    this.fingers?.drop();
    if (document.pointerLockElement) document.exitPointerLock();
  }
  save(): boolean {
    const { world: w } = this, h = w.heroes.find((o) => o?.here) ?? w.heroes[0], ok = this.host.library.write(this.id, this.game.save(), regionAt(h.z), Date.now());
    this.saveIn = 240;
    if (!ok) this.host.trouble("Sauvegarde impossible : stockage plein ou indisponible.");
    return ok;
  }
  dispose() {
    this.stop();
    this.observer.disconnect();
    this.halves.forEach((h) => h.remove());
    this.fingers?.remove();
    this.sound.close();
    this.stage.dispose();
    if (import.meta.env.DEV) delete (window as { monolith?: unknown }).monolith;
  }
  // --- Mouse and keyboard ----------------------------------------------------------------------------
  private mouse() {
    const i = this.hands.findIndex((h) => h.seat.kind === "keys" && h.seat.hand === "mouse");
    return i < 0 ? null : { hand: this.hands[i], desk: this.desks[i] };
  }
  /** The pointer belongs to the game, except while its player reads a panel. */
  lock() {
    const m = this.mouse();
    if (m && this.running && !m.desk.open) {
      if (!document.pointerLockElement) void Promise.resolve(this.host.canvas.requestPointerLock?.()).catch(() => {});
    } else if (document.pointerLockElement) document.exitPointerLock();
  }
  /** A tap shorter than a frame still counts: it is let go once it was read. */
  private letGo(code: string) {
    if (this.unseen.has(code)) this.brief.add(code);
    else this.held.delete(code);
  }
  key(e: KeyboardEvent, down: boolean) {
    if (!down) return this.letGo(e.code);
    if (e.altKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    this.held.add(e.code);
    this.unseen.add(e.code);
    const m = this.mouse();
    if (m && !m.desk.open) m.hand.type(e.code);
  }
  click(e: MouseEvent, down: boolean) {
    if (!down) return this.letGo(`Mouse${e.button}`);
    const m = this.mouse();
    if (!m || m.desk.open) return;
    e.preventDefault();
    if (!document.pointerLockElement) this.lock();
    this.held.add(`Mouse${e.button}`);
    this.unseen.add(`Mouse${e.button}`);
  }
  moved(e: MouseEvent) {
    const m = this.mouse();
    if (m && !m.desk.open && document.pointerLockElement) m.hand.move(e.movementX, e.movementY);
  }
  wheel(e: WheelEvent) {
    const m = this.mouse();
    if (m && !m.desk.open) m.hand.roll(e.deltaY);
  }
  lockChanged() {
    const lost = this.locked && !document.pointerLockElement, m = this.mouse();
    this.locked = !!document.pointerLockElement;
    if (lost && this.running && m && !m.desk.open) this.host.pause();
  }
  // --- Time ------------------------------------------------------------------------------------------
  private loop = (now: number) => {
    if (!this.running) return;
    this.frame = requestAnimationFrame(this.loop);
    const gap = now - this.last;
    if (this.settings.cap && gap < 1000 / this.settings.cap - 3) return;
    const dt = Math.min(0.1, gap / 1000);
    this.last = now;
    if (!this.listen(dt)) return;
    this.brief.forEach((c) => this.held.delete(c));
    this.brief.clear();
    this.unseen.clear();
    this.advance(dt);
    this.measure(gap / 1000);
  };
  /** Moves everything forward by `dt` seconds and draws. Also called by the tests. */
  advance(dt: number) {
    const { game, stage, world: w } = this;
    this.spare = Math.min(this.spare + dt, DT * 6);
    while (this.spare >= DT) {
      this.spare -= DT;
      stage.mark();
      const wishes = [idle(), idle()];
      this.hands.forEach((h, i) => {
        const wish = h.take();
        if (!this.desks[i].open) wishes[this.desks[i].hero.id] = wish;
      });
      game.step(wishes);
    }
    const list = game.drain();
    if (list.length) {
      stage.happen(list);
      this.sound.hear(w, list);
      for (const e of list) {
        for (const h of this.halves) h.hear(w, e);
        feel(w, e, (hero, s) => this.shake(hero, s.strong, s.weak, s.ms));
        if (["wakeup", "stagdead", "gate", "power", "unlock"].includes(e.cue)) this.saveIn = Math.min(this.saveIn, 2);
      }
    }
    stage.frame(dt, this.spare / DT);
    this.halves.forEach((h, i) => {
      h.update(w, stage, i, dt, this.settings.hints, this.desks[i].open);
      this.desks[i].tick(dt, this.hands[i].drift);
    });
    if (this.fingers) this.fingers.update(w, this.desks[0].hero, this.desks[0].open);
    this.sound.tick(w, dt);
    this.chart.work(0.6);
    if ((this.saveIn -= dt) <= 0) this.save();
  }
  private listen(dt: number): boolean {
    for (let i = 0; i < this.hands.length; i++) {
      const hand = this.hands[i], desk = this.desks[i], h = desk.hero;
      if (!hand.sample(this.held, dt)) {
        this.host.pause("lost");
        return false;
      }
      hand.steady = h.aiming || (h.charge > 0 && !!heldBy(h) && !!item(heldBy(h)!.id).bow);
      const was = desk.open;
      for (const p of hand.presses()) {
        // On a keyboard one key closes the panel or pauses, never both.
        if (p === "pause" && !((was || desk.open) && hand.seat.kind === "keys")) {
          this.host.pause();
          return false;
        }
        if (desk.open) {
          // One button both opens the bag and acts inside it.
          if (p === "bag" && hand.seat.kind === "pad") continue;
          if (p !== "pause") desk.press(p);
        } else if (!was) this.open(desk, p);
      }
      // The press that closed a panel must not also roll or jump.
      if (desk.open || was) hand.hush();
      if (was !== desk.open && hand.seat.kind === "keys") {
        this.held.clear();
        if (hand.seat.hand === "mouse") this.lock();
      }
    }
    if (this.hands.length < 2) {
      const seat = knocking(this.hands.map((h) => h.seat));
      if (seat) {
        this.host.knock(seat);
        return this.running;
      }
    }
    return true;
  }
  private open(desk: Desk, p: Press) {
    const { hero: h } = desk;
    if (["down", "dead", "zip", "sleep"].includes(h.state)) return;
    const s = heldBy(h);
    if (p === "bag") desk.show(s && item(s.id).build ? "build" : "bag");
    else if (p === "map") desk.show("map");
  }
  private shake(hero: number, strong: number, weak: number, duration: number) {
    if (!this.settings.rumble) return;
    const i = this.halves.findIndex((h) => h.hero === hero), seat = this.hands[i]?.seat, now = performance.now();
    if (!seat || seat.kind !== "pad" || (now < this.busyUntil[hero] && strong < 0.6)) return;
    const { pad, device } = seatPad(seat);
    if (!device?.config.vibration) return;
    this.busyUntil[hero] = now + duration * 0.7;
    void playRumble(device, pad, { duration, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }).catch(() => {});
  }
  /** Keeps the promised rate: first with fewer pixels, then with a lighter picture. */
  private measure(gap: number) {
    const p = this.pace;
    if (gap > 0.4 || document.visibilityState !== "visible") return;
    p.t += gap;
    p.n++;
    if (p.t < 0.8) return;
    const rate = (this.rate = p.n / p.t), goal = this.settings.cap || 60, { stage } = this;
    p.t = p.n = 0;
    if (this.settings.grade !== "auto") return;
    if (rate < goal * 0.88) {
      p.calm = 0;
      if (stage.relief > 0.62) {
        stage.relief = Math.max(0.6, stage.relief * Math.max(0.82, rate / goal));
        p.top = Math.min(1, stage.relief + 0.06);
      } else if (++p.worst > 2 && this.want !== "low") {
        p.worst = 0;
        this.want = GRADES[GRADES.indexOf(this.want) - 1];
        stage.relief = 0.85;
        p.top = 1;
        stage.adopt(QUALITIES[this.want]);
      }
    } else if (rate > goal * 0.965 && ++p.calm > 6 && stage.relief < p.top) {
      p.calm = 3;
      stage.relief = Math.min(p.top, stage.relief + 0.04);
    }
  }
  get grade() {
    return this.want;
  }
}
export const padCount = () => controllers.get().pads.filter((p) => p.connected).length;
