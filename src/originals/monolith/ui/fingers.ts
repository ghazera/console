// The controls drawn on the glass of a phone: a stick that appears under the left thumb, a
// view that turns wherever the right one slides, and buttons that say what they do now.
import { touch } from "../../common/touch";
import { item } from "../data/items";
import { SIGNS, type Action } from "../input";
import { held, type Hero, type World } from "../sim/state";
import { wardenUp } from "../sim/wardens";
import { near, promptOf, verbsOf } from "./text";

/** Reach of the stick, and how far past it the hero runs, in pixels. */
const RIM = 46, RUN = 66;
const KEYS: Action[] = ["light", "heavy", "jump", "dodge", "guard", "use", "aim", "lock", "crouch", "bag", "map", "pause"];
const MENUS = new Set<Action>(["bag", "map", "pause"]);
type Finger = { on: "stick" | "view" | "key"; name?: Action; key?: HTMLElement; x: number; y: number };
export class Fingers {
  readonly root = document.createElement("div");
  private stick = document.createElement("div");
  private keys = new Map<Action, HTMLElement>();
  private fingers = new Map<number, Finger>();
  private tick = 0;
  /** With a bow in hand, the big button draws it. */
  private bow = false;
  constructor(parent: Element) {
    this.root.className = "mono-fingers";
    this.stick.className = "mono-stick";
    this.stick.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 8.500 5-4 5 4"/></svg><i></i>';
    this.root.append(this.stick);
    for (const k of KEYS) {
      const e = document.createElement("div");
      e.className = `mono-key key-${k}`;
      e.dataset.key = k;
      e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGNS[k]}</svg><b></b>`;
      this.root.append(e);
      this.keys.set(k, e);
    }
    this.root.addEventListener("pointerdown", this.down);
    this.root.addEventListener("pointermove", this.move);
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"] as const) this.root.addEventListener(n, this.up);
    // Keeps the page from scrolling, zooming or going back under the thumbs.
    for (const n of ["touchstart", "touchmove"] as const) this.root.addEventListener(n, (e) => e.cancelable && e.preventDefault(), { passive: false });
    this.root.addEventListener("contextmenu", (e) => e.preventDefault());
    parent.prepend(this.root);
    touch.clear();
  }
  private down = (e: PointerEvent) => {
    const shown = (e.target as Element).closest<HTMLElement>("[data-key]")?.dataset.key as Action | undefined, name = shown === "light" && this.bow ? "heavy" : shown, box = this.root.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    e.preventDefault();
    try {
      this.root.setPointerCapture(e.pointerId);
    } catch { /* A finger that is already gone. */ }
    if (name) {
      const k = this.keys.get(shown!)!;
      // The right thumb cannot hold the aim and draw at once: aiming stays until pressed again.
      if (name === "aim" && touch.held.has("aim")) touch.release("aim");
      else touch.press(name);
      k.classList.add("on");
      this.fingers.set(e.pointerId, { on: "key", name, key: k, x: e.clientX, y: e.clientY });
    } else if (x < box.width * 0.44 && ![...this.fingers.values()].some((f) => f.on === "stick")) {
      const cx = Math.max(RUN + 8, x), cy = Math.min(box.height - RIM - 12, Math.max(RUN + 8, y));
      this.stick.style.left = `${cx}px`;
      this.stick.style.top = `${cy}px`;
      this.stick.classList.add("on");
      this.fingers.set(e.pointerId, { on: "stick", x: cx + box.left, y: cy + box.top });
      this.push(e.clientX - box.left - cx, e.clientY - box.top - cy);
    } else this.fingers.set(e.pointerId, { on: "view", x: e.clientX, y: e.clientY });
  };
  private move = (e: PointerEvent) => {
    const f = this.fingers.get(e.pointerId);
    if (!f) return;
    if (f.on === "stick") return this.push(e.clientX - f.x, e.clientY - f.y);
    if (f.name && MENUS.has(f.name)) return;
    // A thumb that slides off a button still turns the view.
    touch.dx += e.clientX - f.x;
    touch.dy += e.clientY - f.y;
    f.x = e.clientX;
    f.y = e.clientY;
  };
  private up = (e: PointerEvent) => {
    const f = this.fingers.get(e.pointerId);
    if (!f) return;
    this.fingers.delete(e.pointerId);
    if (f.on === "stick") this.rest();
    else if (f.name) {
      if (f.name !== "aim") touch.release(f.name);
      f.key!.classList.remove("on");
    }
  };
  private push(dx: number, dy: number) {
    const l = Math.hypot(dx, dy), k = l > RIM ? RIM / l : 1, share = Math.min(1, Math.max(0, l - 5) / (RIM - 8)) / (l || 1);
    touch.x = dx * share;
    touch.y = -dy * share;
    touch.run = l > RUN;
    this.stick.classList.toggle("run", touch.run);
    (this.stick.lastElementChild as HTMLElement).style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  }
  private rest() {
    touch.x = touch.y = 0;
    touch.run = false;
    this.stick.classList.remove("on", "run");
    this.stick.style.left = this.stick.style.top = "";
    (this.stick.lastElementChild as HTMLElement).style.transform = "";
  }
  /** Everything is let go: a panel opened, the game stopped. */
  drop() {
    this.fingers.clear();
    this.keys.forEach((k) => k.classList.remove("on"));
    this.rest();
    touch.clear();
  }
  update(w: World, h: Hero, open: boolean) {
    if (this.root.hidden !== open) {
      this.root.hidden = open;
      this.drop();
    }
    if (open || this.tick++ % 6) return;
    const v = verbsOf(h), d = held(h) && item(held(h)!.id), wet = h.state === "swim", rides = h.state === "ride", rests = h.state === "sleep" || h.state === "sit";
    const words: Partial<Record<Action, string>> = { ...v, use: "", guard: wet ? "Plonger" : v.guard, jump: wet ? "Remonter" : rests ? "Se lever" : "", light: v.light };
    if ((this.bow = !!d?.bow)) words.light = v.heavy;
    const foe = (w.stag.engaged && w.stag.mood !== "dead") || !!wardenUp(w) || w.beasts.some((b) => b.mood !== "dead" && near(b, h) < 24 && (b.foe === h.id || b.sore > 0));
    const shown: Partial<Record<Action, boolean>> = { aim: !!v.aim && !wet, lock: foe && !rides, heavy: !wet && !d?.bow && !d?.meal && !d?.gear && !d?.rig, crouch: !wet && !rides && !rests, dodge: !wet && !rides, light: !wet };
    this.keys.forEach((e, k) => {
      const word = words[k] ?? "", b = e.lastElementChild!;
      e.classList.toggle("off", shown[k] === false);
      if (b.textContent !== word) b.textContent = word;
    });
    if (!v.aim && touch.held.has("aim")) touch.release("aim");
    this.keys.get("aim")!.classList.toggle("kept", touch.held.has("aim"));
    this.keys.get("lock")!.classList.toggle("kept", h.lock !== -1);
    this.keys.get("crouch")!.classList.toggle("kept", h.crouch);
    this.keys.get("use")!.classList.toggle("lit", rides || (h.state === "up" && (!!promptOf(w, h) || !!v.use)));
  }
  remove() {
    this.drop();
    this.root.remove();
  }
}
