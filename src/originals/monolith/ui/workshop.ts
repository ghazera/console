// Keeps the workshop going: hands of each player, what they are making, the mirror, the sounds.
import { seatPad, type Icons, type Seat } from "../../common/pads";
import type { Look, PartId } from "../data/looks";
import { Hand, type Binds } from "../input";
import { playRumble } from "../../../rumble";
import { Sound } from "../audio/sound";
import { Booth } from "../view/booth";
import type { Shelf } from "../view/shelf";
import { Bench } from "./bench";

export interface Maker {
  /** Which hero is being made. */
  hero: number;
  seat: Seat;
  icons: Icons;
  look: Look;
}
interface Host {
  canvas: HTMLCanvasElement;
  shelf: Shelf;
  binds: Binds;
  held: ReadonlySet<string>;
  sound: number;
  rumble: boolean;
  changed(): void;
  save(hero: number, look: Look): void;
  done(): void;
}
/** Pixels of a mouse for a whole pull. */
const PULL = 150;
export class Workshop {
  readonly benches: Bench[];
  readonly makers: Maker[];
  private hands: Hand[];
  private host: Host;
  private booth: Booth | null = null;
  private sound: Sound;
  private frame = 0;
  private last = performance.now();
  private dirty = true;
  private closed = false;
  private worn: Look[] = [];
  private twirls: number[];
  private rub = 0;
  private buzz: number[];
  private drag: { who: number; part: PartId | null; x: number; y: number } | null = null;
  private stop: (() => void)[] = [];
  constructor(makers: Maker[], host: Host) {
    this.host = host;
    this.makers = makers;
    this.sound = new Sound(host.sound, 0);
    this.sound.start();
    this.hands = makers.map((m) => Object.assign(new Hand(m.seat, host.binds), { shaping: true, shared: makers.length > 1 && makers.every((o) => o.seat.kind === "keys") }));
    this.hands.forEach((h) => h.reset());
    this.benches = makers.map((m, i) => new Bench(m.look, (saved) => {
      this.dirty = true;
      if (saved) host.save(m.hero, this.benches[i].look);
    }, (c) => {
      if (c !== "clay") return this.sound.ui(c);
      const now = performance.now();
      if (now - this.rub < 85) return;
      this.rub = now;
      this.sound.ui("clay");
      this.shake(i);
    }));
    this.twirls = makers.map(() => 0);
    this.buzz = makers.map(() => 0);
    const root = host.canvas.parentElement!, on = <K extends keyof HTMLElementEventMap>(name: K, f: (e: HTMLElementEventMap[K]) => void) => {
      root.addEventListener(name, f);
      this.stop.push(() => root.removeEventListener(name, f));
    }, key = (e: KeyboardEvent) => this.key(e);
    on("pointerdown", (e) => this.down(e));
    on("pointermove", (e) => this.move(e));
    on("pointerup", () => this.up());
    on("pointercancel", () => this.up());
    on("wheel", (e) => this.booth?.turn(this.column(e.clientX), 0, e.deltaY * -0.0009));
    window.addEventListener("keydown", key, true);
    this.stop.push(() => window.removeEventListener("keydown", key, true));
    this.frame = requestAnimationFrame((now) => this.tick(now));
    // A turn later: opening and closing at once must not cost a picture.
    setTimeout(() => {
      if (this.closed) return;
      try {
        const b = new Booth(host.canvas, host.shelf, makers.length);
        void b.ready().then(() => (this.closed ? b.dispose() : void (this.booth = b)));
      } catch { /* The choices still work without the mirror. */ }
    });
  }
  dispose() {
    this.closed = true;
    cancelAnimationFrame(this.frame);
    this.stop.forEach((f) => f());
    this.benches.forEach((b) => b.settle());
    this.booth?.dispose();
    setTimeout(() => this.sound.close(), 300);
  }
  private shake(i: number) {
    const { seat } = this.makers[i], now = performance.now(), { pad, device } = seatPad(seat);
    if (!this.host.rumble || !device?.config.vibration || now < this.buzz[i]) return;
    this.buzz[i] = now + 160;
    void playRumble(device, pad, { duration: 45, strongMagnitude: 0, weakMagnitude: 0.16 }).catch(() => {});
  }
  // --- Letters typed on a real keyboard ------------------------------------------------------------
  private key(e: KeyboardEvent) {
    const typing = this.benches.findIndex((b) => b.typing), keys = this.makers.some((m) => m.seat.kind === "keys");
    if (typing < 0 || (keys && this.makers[typing].seat.kind !== "keys")) return;
    const b = this.benches[typing];
    // The key that opened the page may still be down.
    if (e.repeat && e.key !== "Backspace") return e.preventDefault();
    if (e.key === "Enter" || e.key === "Escape") b.named(e.key === "Enter");
    else if (e.key === "Backspace") b.write("\b");
    else if (/^[\p{L}\p{N}' -]$/u.test(e.key)) b.write(e.key);
    else return;
    e.preventDefault();
    if (!b.typing) this.hands.forEach((h) => h.reset());
  }
  // --- Mouse -----------------------------------------------------------------------------------------
  private column(x: number) {
    const box = this.host.canvas.getBoundingClientRect(), n = this.benches.length;
    return Math.min(n - 1, Math.max(0, Math.floor(((x - box.left) / box.width) * n)));
  }
  private down(e: PointerEvent) {
    if ((e.target as HTMLElement).closest("button, .mono-shade")) return;
    const who = this.column(e.clientX), b = this.benches[who], v = this.booth?.views[who];
    if (b.ready || b.typing) return;
    const box = this.host.canvas.getBoundingClientRect(), x = e.clientX - box.left - (who * box.width) / this.benches.length, y = e.clientY - box.top;
    let part: PartId | null = null, best = 34;
    if (b.modelling && v) for (const id of b.parts) {
      const s = v.spots.get(id)!, d = Math.hypot(s.x - x, s.y - y);
      if (s.near && d < best) [part, best] = [id, d];
    }
    if (part && part !== b.part[b.tab as "body" | "face"]) b.take(part);
    this.drag = { who, part, x: e.clientX, y: e.clientY };
    this.host.canvas.parentElement!.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  private move(e: PointerEvent) {
    const d = this.drag;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, b = this.benches[d.who];
    Object.assign(d, { x: e.clientX, y: e.clientY });
    if (!d.part) return this.booth?.turn(d.who, dx * 0.009);
    const [x, y] = b.look.form[d.part] ?? [0, 0];
    b.shape(d.part, x + dx / PULL, y - dy / PULL);
  }
  private up() {
    if (this.drag?.part) this.benches[this.drag.who].settle();
    this.drag = null;
  }
  /** A colour chosen with the mouse in the field. */
  paint(i: number, u: number, v: number) {
    const r = this.benches[i].held;
    if (r?.kind === "dye") this.benches[i].paint(r.id, u, v);
  }
  // --- Every frame -------------------------------------------------------------------------------------
  private tick(now: number) {
    this.frame = requestAnimationFrame((t) => this.tick(t));
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000)), { booth, benches, host } = this, writing = benches.some((b, i) => b.typing && this.makers[i].seat.kind === "keys");
    this.last = now;
    this.hands.forEach((hand, i) => {
      const b = benches[i], pad = hand.seat.kind === "pad";
      if (!hand.sample(host.held, dt)) return;
      const presses = hand.presses();
      if (writing && !pad) return;
      for (const p of presses) b.press(p);
      const { raw } = hand, cross = b.grabbed;
      b.push(raw.x || (cross ? raw.crossX : 0), raw.y || (cross ? raw.crossY : 0), dt);
      if (pad && (raw.lookX || raw.lookY)) booth?.turn(i, raw.lookX * dt * 4.2, -raw.lookY * dt * 1.6);
    });
    if (booth) {
      const width = host.canvas.clientWidth / benches.length;
      benches.forEach((b, i) => {
        if (this.worn[i] !== b.look) booth.dress(i, (this.worn[i] = b.look));
        booth.look(i, b.ready ? "body" : b.focus);
        if (b.twirl !== this.twirls[i]) {
          this.twirls[i] = b.twirl;
          booth.twirl(i);
        }
        b.spots = booth.views[i].spots;
      });
      booth.draw(dt, benches.map((b, i) => (b.modelling || b.ready ? 0 : (i || benches.length < 2 ? -1 : 1) * width * 0.19)));
      for (const el of host.canvas.parentElement!.getElementsByClassName("mono-spot") as HTMLCollectionOf<HTMLElement>) {
        const s = booth.views[Number(el.dataset.who)]?.spots.get(el.dataset.part as PartId);
        if (!s) continue;
        el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
        el.dataset.seen = s.near ? "yes" : "no";
      }
    }
    if (this.dirty) {
      this.dirty = false;
      host.changed();
    }
    if (benches.every((b) => b.ready)) {
      cancelAnimationFrame(this.frame);
      host.done();
    }
  }
}
