// The little that is written on screen, updated by hand every frame.
import { ITEMS, NAMES, STORY, TOOLS, type MonsterKind, type Tool } from "./defs";
import { bagSize, seaLevel, type Happening, type Player, type World } from "./sim";
import { glyph, type Icons, type Part } from "./glyphs";
import type { Seat } from "./seats";
import type { Rect, Stage } from "./view/stage";

const NS = "http://www.w3.org/2000/svg";
function el(parent: Element, cls: string, tag = "div") {
  const e = document.createElement(tag);
  e.className = cls;
  parent.append(e);
  return e as HTMLElement;
}
function circle(parent: Element, r: number, cls: string) {
  const c = document.createElementNS(NS, "circle"), l = 2 * Math.PI * r;
  for (const [k, v] of Object.entries({ cx: 32, cy: 32, r, class: cls, "stroke-dasharray": l, "stroke-dashoffset": l })) c.setAttribute(k, String(v));
  parent.append(c);
  return (share: number) => c.setAttribute("stroke-dashoffset", String(l * (1 - Math.max(0, Math.min(1, share)))));
}
const ICONS = {
  lamp: '<path d="M9 3h6l-1 6h-4zM8 9h8l2 9H6zM10 21h4"/>',
  air: '<path d="M9 7h6v12a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2zM10 7V4h4v3M14 4h4"/>',
  key: '<circle cx="8" cy="8" r="4"/><path d="m11 11 9 9M17 17l2-2M14 14l2-2"/>',
  charm: '<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="3.200"/>',
  serum: '<path d="M14 4l6 6M17 7l-9.500 9.500-3-.5-.5-3L13.500 3.500M4 20l2.500-2.500M9 9l3 3"/>',
  pair: '<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M3 20c0-8 10-8 10 0M11 20c0-8 10-8 10 0"/>',
  hear: '<path d="M4 9v6h4l5 4V5L8 9zM16 9c2 2 2 4 0 6M18.5 6.5c4 4 4 7 0 11"/>',
};
const svg = (name: keyof typeof ICONS) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
interface Hint {
  id: string;
  text: [Part, string][];
  /** Said once, the first time that resident is met. */
  about?: MonsterKind;
  when: (w: World, p: Player) => boolean;
  done: (w: World, p: Player) => boolean;
}
const close = (w: World, p: Player, kind: string, d: number) => w.monsters.some((m) => m.kind === kind && m.mood !== "gone" && Math.hypot(m.x - p.x, m.z - p.z) < d);
const carried = (p: Player) => (Object.keys(p.belt) as Tool[]).filter((k) => p.belt[k] > 0);
const HINTS: Hint[] = [
  { id: "move", text: [["move", "Marcher"], ["look", "Regarder"]], when: () => true, done: (_, p) => p.stats.metres > 5 },
  { id: "run", text: [["run", "Courir"]], when: (_, p) => p.stats.metres > 7, done: (_, p) => p.running || p.stats.metres > 45 },
  { id: "crouch", text: [["crouch", "Se baisser, sans bruit"]], when: (w, p) => close(w, p, "listener", 15), done: (_, p) => p.crouch },
  { id: "call", text: [["call", "Siffler"]], when: (w, p) => w.players.some((o) => o !== p && Math.hypot(o.x - p.x, o.z - p.z) > 16), done: (_, p) => p.whistle > 0 },
  { id: "arms", about: "arms", text: [["crouch", "Passer dessous, baissé"]], when: (w, p) => close(w, p, "arms", 7), done: (_, p) => p.crouch },
  { id: "watcher", about: "watcher", text: [["lamp", "Éteindre"]], when: (w, p) => close(w, p, "watcher", 16), done: (_, p) => !p.lamp },
  { id: "mask", about: "mask", text: [["drop", "Donner quelque chose"]], when: (w, p) => p.bag.length > 0 && w.monsters.some((m) => m.kind === "mask" && m.mood === "beg" && Math.hypot(m.x - p.x, m.z - p.z) < 6), done: (_, p) => !p.bag.length },
  { id: "bride", about: "bride", text: [["look", "Détourner les yeux"]], when: (w, p) => w.monsters.some((m) => m.kind === "bride" && m.mood === "weep" && Math.hypot(m.x - p.x, m.z - p.z) < 14), done: (w) => w.monsters.some((m) => m.kind === "bride" && m.mood === "stalk") },
  { id: "swap", text: [["swap", "Changer d’outil"], ["tool", "S’en servir"]], when: (_, p) => p.stats.metres > 14 && carried(p).length > 1, done: (_, p) => p.tool !== "flare" },
  { id: "tool", text: [["tool", "Lancer une fusée"]], when: (w, p) => p.tool === "flare" && p.belt.flare > 0 && w.monsters.some((m) => m.mood === "hunt" && Math.hypot(m.x - p.x, m.z - p.z) < 12), done: (_, p) => p.belt.flare === 0 },
];

/** What the two halves share: portraits, whose buttons to draw, whom they already know. */
export interface Look {
  pictures: Record<string, string>;
  icons: [Icons, Icons];
  met: readonly MonsterKind[];
}

class Half {
  root: HTMLElement;
  private ring: SVGSVGElement;
  private hold: (v: number) => void;
  private breath: (v: number) => void;
  private noise: HTMLElement;
  private prompt: HTMLElement;
  private bag: HTMLElement;
  private worth: HTMLElement;
  private gauges: Record<"lamp" | "air" | "serum", HTMLElement>;
  private belt: HTMLElement;
  private luck: HTMLElement;
  private eyes: HTMLElement;
  private struggle: (v: number) => void;
  private mark: HTMLElement;
  private down: HTMLElement;
  private bleed: (v: number) => void;
  private hint: HTMLElement;
  private said = new Set<string>();
  private hinted = { id: "", until: 0 };
  private shown = "";
  private packed = "";
  private hung = "";
  private key: (part: Part) => string;
  private id: number;
  private look: Look;
  constructor(parent: Element, id: number, seat: Seat, rect: Rect, look: Look) {
    this.id = id;
    this.look = look;
    this.key = (part) => glyph(seat, part, look.icons[id]);
    this.root = el(parent, `eaux-half p${id + 1}`);
    Object.assign(this.root.style, { left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` });
    this.ring = document.createElementNS(NS, "svg");
    this.ring.setAttribute("viewBox", "0 0 64 64");
    this.ring.setAttribute("class", "eaux-ring");
    this.breath = circle(this.ring, 24, "breath");
    this.hold = circle(this.ring, 16, "hold");
    const dot = document.createElementNS(NS, "circle");
    for (const [k, v] of Object.entries({ cx: 32, cy: 32, r: 1.8, class: "dot" })) dot.setAttribute(k, String(v));
    this.ring.append(dot);
    this.root.append(this.ring);
    this.prompt = el(this.root, "eaux-prompt");
    this.mark = el(this.root, "eaux-mark");
    this.mark.innerHTML = svg("pair");
    const foot = el(this.root, "eaux-foot");
    this.bag = el(foot, "eaux-bag");
    this.worth = el(foot, "eaux-worth");
    this.belt = el(this.root, "eaux-belt");
    this.eyes = el(this.root, "eaux-eyes");
    this.eyes.innerHTML = "<i></i><i></i>";
    const side = el(this.root, "eaux-gear");
    this.noise = el(side, "eaux-noise");
    this.noise.innerHTML = svg("hear");
    this.luck = el(side, "eaux-luck");
    this.luck.innerHTML = svg("charm");
    this.gauges = { serum: el(side, "eaux-gauge serum"), air: el(side, "eaux-gauge air"), lamp: el(side, "eaux-gauge lamp") };
    this.gauges.serum.innerHTML = `${svg("serum")}<i><b></b></i>`;
    this.gauges.air.innerHTML = `${svg("air")}<i><b></b></i>`;
    this.gauges.lamp.innerHTML = `${svg("lamp")}<i><b></b></i>`;
    this.hint = el(this.root, "eaux-hint");
    this.down = el(this.root, "eaux-down");
    const ring = document.createElementNS(NS, "svg");
    ring.setAttribute("viewBox", "0 0 64 64");
    circle(ring, 28, "track")(1);
    this.bleed = circle(ring, 28, "bleed");
    this.down.append(ring);
    const call = el(this.down, "eaux-call");
    call.innerHTML = this.key("call");
    // Held: one button, hit as fast as fear allows.
    const grip = el(this.root, "eaux-grip"), wheel = document.createElementNS(NS, "svg");
    wheel.setAttribute("viewBox", "0 0 64 64");
    circle(wheel, 28, "track")(1);
    this.struggle = circle(wheel, 28, "free");
    grip.append(wheel);
    el(grip, "eaux-mash").innerHTML = this.key("use");
  }
  private ask(w: World, p: Player): [action: Part, text: string, note?: string] | null {
    const t = p.target;
    if (!t) return p.heavy >= 0 ? ["use", "Poser"] : null;
    if (t.type === "ally") return ["use", w.players[t.id].state === "held" ? "Décrocher" : "Relever"];
    if (t.type === "breaker") return ["use", "Courant"];
    if (t.type === "lever") return ["use", w.players.every((o) => o.state === "wisp" || o.aboard) ? "Partir" : "Partir seul"];
    if (t.type === "door") {
      const d = w.doors[t.id];
      if (!d.locked) return ["use", d.open ? "Fermer" : "Ouvrir"];
      if (p.bag.some((id) => w.items[id].kind === "key" && w.items[id].link === t.id)) return ["use", "Déverrouiller"];
      return p.belt.pass > 0 ? ["use", "Crocheter"] : ["use", "Verrouillé"];
    }
    const item = w.items[t.id];
    return ["use", NAMES[item.kind], item.value ? String(item.value) : ""];
  }
  update(w: World, stage: Stage, now: number) {
    const p = w.players[this.id], up = p.state === "up", ask = up ? this.ask(w, p) : null;
    this.root.dataset.state = p.state;
    this.ring.classList.toggle("on", !!p.target);
    this.hold(up && p.target?.hold ? p.progress / p.target.hold : 0);
    this.breath(up && p.stamina < 0.98 ? p.stamina : 0);
    this.ring.classList.toggle("winded", p.winded);
    const text = ask ? ask.join("|") : "";
    if (text !== this.shown) {
      this.shown = text;
      this.prompt.replaceChildren();
      if (ask) {
        el(this.prompt, "").innerHTML = this.key(ask[0]);
        el(this.prompt, "", "span").textContent = ask[1];
        if (ask[2]) el(this.prompt, "", "b").textContent = ask[2];
      }
      this.prompt.classList.toggle("on", !!ask);
    }
    // Bag: one square per place, the picture spreading over what it fills.
    const packed = `${p.bag.join()}|${p.heavy}|${p.state}`;
    if (packed !== this.packed) {
      this.packed = packed;
      this.bag.replaceChildren();
      let left = bagSize(w);
      const put = (kind: string, span: number) => {
        const s = el(this.bag, "slot full");
        s.style.setProperty("--span", String(span));
        s.style.backgroundImage = `url(${this.look.pictures[kind]})`;
      };
      if (p.heavy >= 0) put(w.items[p.heavy].kind, 2);
      for (const id of p.bag) {
        const { kind } = w.items[id], { bulk } = ITEMS[kind];
        put(kind, Math.max(1, bulk));
        left -= bulk;
      }
      for (let i = 0; i < left; i++) el(this.bag, "slot");
      const worth = p.bag.reduce((n, id) => n + w.items[id].value, 0) + (p.heavy >= 0 ? w.items[p.heavy].value : 0);
      this.worth.textContent = worth ? String(worth) : "";
    }
    const gauge = (name: "lamp" | "air" | "serum", v: number, show: boolean, low: number) => {
      const g = this.gauges[name];
      g.classList.toggle("on", show);
      g.classList.toggle("low", v < low);
      g.style.setProperty("--v", v.toFixed(3));
    };
    gauge("lamp", p.battery, up && (p.battery < 0.995 || !p.lamp), 0.2);
    gauge("air", p.air, up && p.air < 0.995, 0.35);
    gauge("serum", p.boost / 15, up && p.boost > 0, 0.2);
    this.luck.classList.toggle("on", up && w.charm > 0);
    this.struggle(p.state === "held" ? p.helped : 0);
    // The cat knows first.
    this.eyes.classList.toggle("on", up && stage.fancies.includes("cat") && w.monsters.some((m) => (m.mood === "hunt" || m.mood === "stalk") && m.body > 0.1 && Math.hypot(m.x - p.x, m.z - p.z) < 16));
    this.noise.style.opacity = up && w.monsters.some((m) => m.kind === "listener") ? String(Math.min(1, Math.max(0, (p.noise - 3) / 8))) : "0";
    // One tool at hand, and how to reach the next.
    const kinds = carried(p), hung = kinds.length ? `${p.tool}${p.belt[p.tool]}|${kinds.length > 1}` : "";
    if (hung !== this.hung) {
      this.hung = hung;
      this.belt.innerHTML = !hung ? "" : `${p.belt[p.tool] ? `${p.tool === "pass" ? "" : this.key("tool")}<img alt="${TOOLS[p.tool]}" src="${this.look.pictures[p.tool]}"><b>${p.belt[p.tool]}</b>` : ""}${kinds.length > 1 ? this.key("swap") : ""}`;
    }
    this.bleed(p.bleed);
    // Where the partner is, when they fell or whistled.
    const mate = w.players[1 - this.id], helmet = mate?.state === "wisp" ? w.items.find((i) => i.kind === "helmet" && i.link === mate.id && !i.banked && i.bag < 0) : undefined;
    const spot = mate && p.state !== "wisp" ? (mate.state === "down" ? { x: mate.x, y: mate.y + 0.7, z: mate.z } : helmet ? { x: helmet.x, y: helmet.y + 0.6, z: helmet.z } : mate.whistle > 0.1 ? { x: mate.x, y: mate.y + 2.1, z: mate.z } : null) : null;
    this.mark.classList.toggle("on", !!spot);
    this.mark.classList.toggle("urgent", !!mate && (mate.state === "down" || !!helmet));
    if (spot) {
      const at = stage.project(this.id, spot.x, spot.y, spot.z);
      let x = at.behind ? 1 - at.x : at.x, y = at.behind ? 0.9 : at.y;
      if (at.behind) x = x > 0.5 ? 0.96 : 0.04;
      x = Math.max(0.04, Math.min(0.96, x));
      y = Math.max(0.08, Math.min(0.84, y));
      this.mark.style.left = `${x * 100}%`;
      this.mark.style.top = `${y * 100}%`;
      this.mark.dataset.far = `${Math.round(Math.hypot(spot.x - p.x, spot.z - p.z))} m`;
    }
    this.teach(w, p, now);
  }
  private teach(w: World, p: Player, now: number) {
    let hint = HINTS.find((h) => h.id === this.hinted.id);
    if (hint && (hint.done(w, p) || now > this.hinted.until || p.state !== "up")) {
      this.said.add(hint.id);
      this.hinted.id = "";
      this.hint.classList.remove("on");
      hint = undefined;
    }
    if (hint || p.state !== "up" || now < this.hinted.until - 8200) return;
    const next = HINTS.find((h) => !this.said.has(h.id) && (h.about ? !this.look.met.includes(h.about) : w.number === 1 || (h.id === "tool" && w.number === 2) || h.id === "swap") && h.when(w, p));
    if (!next) return;
    if (next.done(w, p)) return void this.said.add(next.id);
    this.hinted = { id: next.id, until: now + 9 };
    this.hint.replaceChildren(...next.text.map(([key, label]) => {
      const s = document.createElement("span");
      s.innerHTML = this.key(key);
      s.append(label);
      return s;
    }));
    this.hint.classList.add("on");
  }
}

export class Hud {
  private halves: Half[];
  private tide: HTMLElement;
  private quota: HTMLElement;
  private count = 0;
  private root: HTMLElement;
  constructor(root: HTMLElement, w: World, seats: Seat[], rects: Rect[], look: Look) {
    this.root = root;
    root.replaceChildren();
    this.halves = w.players.map((_, i) => new Half(root, i, seats[i], rects[i], look));
    this.tide = el(root, `eaux-tide${rects.length < 2 ? " solo" : rects[1].y ? " flat" : ""}`);
    this.tide.innerHTML = "<b></b><i class='low'></i><i class='high'></i>";
    // Marks: the lower level is lost, then the ground floor.
    const share = (level: number) => {
      let a = 0, b = 1;
      for (let i = 0; i < 24; i++) {
        const mid = (a + b) / 2;
        if (seaLevel(mid) < level) a = mid;
        else b = mid;
      }
      return a;
    };
    this.tide.style.setProperty("--low", String(share(-1)));
    this.tide.style.setProperty("--high", String(share(0.05)));
    this.quota = el(root, "eaux-quota");
    this.quota.innerHTML = `<strong>0</strong><small>${w.quota}</small>${w.night.pearl ? `<img alt="" src="${look.pictures.pearl}">` : ""}`;
    if (w.number <= STORY) this.quota.dataset.night = String(w.number);
  }
  /** Returns true when a coin should be heard. */
  update(w: World, stage: Stage, now: number) {
    this.halves.forEach((h) => h.update(w, stage, now));
    this.tide.style.setProperty("--tide", Math.min(1, w.tide).toFixed(4));
    this.tide.classList.toggle("late", w.tide > 0.72);
    const before = Math.round(this.count);
    this.count += Math.min(w.haul - this.count, Math.max(0.6, (w.haul - this.count) * 0.09));
    const n = Math.round(this.count);
    if (n === before) return false;
    this.quota.querySelector("strong")!.textContent = String(n);
    this.quota.classList.toggle("done", n >= w.quota);
    return n % 6 === 0;
  }
  react(w: World, e: Happening) {
    if (e.cue === "locked" && e.amount === 0 && w.players[e.who]) {
      const bag = this.root.querySelectorAll(".eaux-bag")[e.who];
      bag?.classList.remove("full-shake");
      void (bag as HTMLElement)?.offsetWidth;
      bag?.classList.add("full-shake");
    }
  }
  clear() {
    this.root.replaceChildren();
  }
}
