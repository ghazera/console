// What stays on screen while playing, one half per player, touched by hand every frame:
// only what changed is written again.
import * as THREE from "three";
import type { Icons, Seat } from "../../common/pads";
import { touch } from "../../common/touch";
import { CREATURES } from "../data/creatures";
import { item, type ItemId } from "../data/items";
import { tintOf } from "../data/looks";
import { piece } from "../data/pieces";
import { glyph, type Binds, type Part } from "../input";
import { costText } from "../sim/build";
import { holdTime, lockPoint } from "../sim/hero";
import { most } from "../sim/survival";
import { homeOf, WARDEN_KINDS, WARDENS } from "../sim/wardens";
import { siteMark } from "./chart";
import { held, lightOf, type Happening, type Hero, type World } from "../sim/state";
import { regionAt } from "../world/land";
import { wrap } from "../world/noise";
import type { Box, Stage } from "../view/stage";
import { hintFor, type Hint } from "./hints";
import { cutText, type Picture } from "./icons";
import { isMark, mark, type Mark } from "./marks";
import { glyphSvg, passage } from "./glyphs";
import { burdens, feltText, hourText, near, promptOf, skyName, toast, verbsOf } from "./text";

const { min, max, round, PI, abs, atan2 } = Math;
const el = (parent: Element, cls: string, tag = "div") => {
  const e = document.createElement(tag);
  e.className = cls;
  parent.append(e);
  return e;
};
/** Writes only when it differs: most frames change nothing. */
const html = (e: HTMLElement & { was?: string }, text: string) => {
  if (e.was !== text) {
    e.was = text;
    e.innerHTML = text;
  }
};
const picture = (key: Picture, cls = "") => `<i class="mono-pic ${cls}" style='${cutText(key)}'></i>`;
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const hueOf = (h: Hero) => tintOf(h.look);
interface Flag {
  e: HTMLElement;
  seen: number;
}
const riding = (w: World, h: Hero) => {
  const r = h.ride?.on === "rig" ? w.rigs.find((o) => o.id === h.ride!.id) : null;
  return r?.kind === "buggy" ? `${round(r.charge * 100)} %` : h.ride?.on === "beast" ? w.beasts.find((b) => b.id === h.ride!.id)?.pet?.name : undefined;
};
export interface Who {
  seat: Seat;
  icons: Icons;
  /** A finger on a slot of the belt. */
  choose?: (slot: number) => void;
}
export class Half {
  readonly root: HTMLElement;
  /** Where React puts this player's panel. */
  readonly slot: HTMLElement;
  readonly hero: number;
  private who: Who;
  private binds: Binds;
  private compass: HTMLElement;
  private strip: HTMLElement;
  private when: HTMLElement;
  private boss: HTMLElement;
  private bossBar: HTMLElement;
  private bossWas = 1;
  private vitals: Record<"health" | "stamina", HTMLElement>;
  private lost = 0;
  private meals: HTMLElement;
  private weights: HTMLElement;
  private belt: HTMLElement;
  private slots: HTMLElement[];
  private name: HTMLElement;
  private nameUntil = 0;
  private lastHeld = "";
  private feed: HTMLElement;
  private news: HTMLElement;
  private queue: { title: string; note?: string; big?: boolean; icon?: string }[] = [];
  private newsUntil = 0;
  private prompt: HTMLElement;
  private nope: HTMLElement;
  private aim: HTMLElement;
  private marks: HTMLElement;
  private flags = new Map<string, Flag>();
  private trace: HTMLElement;
  private traceUntil = 0;
  private hint: HTMLElement;
  private hinted: Hint | null = null;
  private hintUntil = 0;
  private down: HTMLElement;
  private tick = 0;
  private at = new THREE.Vector3();
  private asked: Part = "use";
  constructor(parent: Element, hero: number, who: Who, binds: Binds) {
    this.hero = hero;
    this.who = who;
    this.binds = binds;
    const r = (this.root = el(parent, "mono-half")), top = el(r, "mono-top");
    this.marks = el(r, "mono-marks");
    this.compass = el(top, "mono-compass");
    this.strip = el(this.compass, "mono-strip");
    this.when = el(top, "mono-when");
    this.boss = el(top, "mono-boss");
    this.boss.innerHTML = "<span>Le Cerf de Fer</span><div><u></u><b></b></div>";
    this.bossBar = this.boss.querySelector("div")!;
    this.news = el(top, "mono-news");
    this.aim = el(r, "mono-aim");
    this.aim.innerHTML = '<svg viewBox="0 0 48 48"><circle class="a" cx="24" cy="24" r="17"/><circle class="b" cx="24" cy="24" r="1.7"/></svg>';
    const mid = el(r, "mono-mid");
    this.prompt = el(mid, "mono-prompt");
    this.nope = el(mid, "mono-nope");
    this.trace = el(r, "mono-trace");
    const foot = el(r, "mono-foot"), left = el(foot, "mono-self"), right = el(foot, "mono-tools");
    this.hint = el(left, "mono-hint");
    this.weights = el(left, "mono-weights");
    this.meals = el(left, "mono-meals");
    this.vitals = { health: el(left, "mono-bar health"), stamina: el(left, "mono-bar stamina") };
    for (const b of Object.values(this.vitals)) b.innerHTML = "<u></u><b></b>";
    this.feed = el(right, "mono-feed");
    this.name = el(right, "mono-name");
    this.belt = el(right, "mono-belt");
    this.slots = Array.from({ length: 8 }, () => el(this.belt, "mono-slot"));
    this.down = el(r, "mono-down");
    this.down.innerHTML = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><circle class="k" cx="32" cy="32" r="28" pathLength="100"/></svg><p></p>`;
    this.slot = el(r, "mono-sheet");
    if (!touch.on) return;
    this.slots.forEach((s, i) => s.addEventListener("pointerdown", () => who.choose?.(i)));
    // What is offered is also the button for it.
    this.prompt.addEventListener("pointerdown", (e) => {
      const part = this.asked;
      this.prompt.setPointerCapture(e.pointerId);
      touch.press(part);
      this.prompt.addEventListener("lostpointercapture", () => touch.release(part), { once: true });
    });
    this.prompt.addEventListener("touchstart", (e) => e.cancelable && e.preventDefault(), { passive: false });
  }
  set(who: Who, binds: Binds) {
    this.who = who;
    this.binds = binds;
    this.lastHeld = "";
    this.hinted = null;
  }
  place(b: Box, w: number, h: number, count: number) {
    const pw = b.w * w, ph = b.h * h, u = min(Math.sqrt(pw * ph) * (count > 1 ? 0.0195 : 0.0163), ph / (count > 1 ? 30 : 38), pw / 44) * (touch.on ? 1.3 : 1);
    Object.assign(this.root.style, { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%`, fontSize: `${max(9, u).toFixed(2)}px` });
    this.root.dataset.shape = pw / ph > 2.2 ? "wide" : pw / ph < 1.25 ? "tall" : "full";
  }
  private key = (part: Part) => glyph(this.who.seat, part, this.binds, this.who.icons);
  /** Reacts to what happened. */
  hear(w: World, e: Happening) {
    const h = w.heroes[this.hero], own = e.who === this.hero;
    if (!h) return;
    if (e.cue === "nope" && own && e.note) {
      html(this.nope, safe(e.note));
      this.nope.classList.remove("on");
      void this.nope.offsetWidth;
      this.nope.classList.add("on");
    } else if (e.cue === "pick" && own && e.amount > 0) this.got(e.note as ItemId, e.amount);
    else if (e.cue === "craft" && own) this.got(e.note as ItemId, e.amount);
    else if (e.cue === "read" && own && e.note) {
      const t = passage(w, e.note);
      html(this.trace, `${t.title ? `<h4>${safe(t.title)}</h4>` : ""}${t.signs ? `<div class="mono-said">${t.signs.map((s) => glyphSvg(s)).join("")}</div>` : `<p>${safe(t.text)}</p>`}`);
      this.trace.dataset.kind = t.kind;
      this.trace.classList.add("on");
      this.traceUntil = w.time + 4 + t.text.length * 0.06;
    }
    const n = toast(w, e);
    if (n && (e.who < 0 || own || ["death", "gate", "vault", "power", "unlock", "stagdead", "wdead", "tame", "dry", "vow"].includes(e.cue)) && !(e.cue === "site" && !own && near(h, e) > 80)) {
      if (e.cue === "level" && !own) return;
      if (e.cue === "learn" && near(h, e) > 40) return;
      this.queue.push(n);
      if (this.queue.length > 4) this.queue.splice(1, 1);
    }
  }
  private got(id: ItemId, n: number) {
    const same = [...this.feed.children].find((c) => (c as HTMLElement).dataset.id === id && !c.classList.contains("off")) as HTMLElement | undefined;
    if (same) {
      same.dataset.n = String(Number(same.dataset.n) + n);
      same.querySelector("b")!.textContent = `+${same.dataset.n}`;
      same.dataset.t = "0";
      same.classList.remove("again");
      void same.offsetWidth;
      same.classList.add("again");
      return;
    }
    const e = el(this.feed, "mono-got");
    Object.assign(e.dataset, { id, n, t: "0" });
    e.innerHTML = `${picture(`i-${id}`)}<span>${item(id).name}</span><b>+${n}</b>`;
    while (this.feed.children.length > 5) this.feed.firstElementChild!.remove();
  }
  private flag(id: string, body: string, x: number, y: number, tint = "") {
    let f = this.flags.get(id);
    if (!f) this.flags.set(id, (f = { e: el(this.marks, "mono-flag"), seen: 0 }));
    f.seen = this.tick;
    f.e.dataset.kind = id.split("-")[0];
    f.e.style.transform = `translate(-50%, -50%) translate(${(x * 100).toFixed(2)}cqw, ${(y * 100).toFixed(2)}cqh)`;
    if (tint) f.e.style.setProperty("--tint", tint);
    html(f.e, body);
  }
  /** A thing of the world that must be found again, kept on the edge when out of sight. */
  private point(stage: Stage, view: number, id: string, x: number, y: number, z: number, body: string, tint: string) {
    const p = stage.project(view, x, y, z, this.at);
    let u = p.x, v = p.y;
    if (p.z < 0) [u, v] = [1 - u, 1];
    const cx = u - 0.5, cy = v - 0.5, k = max(abs(cx) / 0.45, abs(cy) / 0.4, p.z < 0 ? 1.0001 : 0);
    if (k > 1) [u, v] = [0.5 + cx / k, 0.5 + cy / k];
    this.flag(id, body, u, v, tint);
  }
  update(w: World, stage: Stage, view: number, dt: number, hints: boolean, open: boolean) {
    const h = w.heroes[this.hero];
    if (!h) return;
    this.tick++;
    this.root.dataset.state = h.state;
    this.root.classList.toggle("open", open);
    this.root.classList.toggle("pale", regionAt(h.z) === 5);
    const slow = this.tick % 6 === view * 3;
    if (this.tick % 2 === view) this.turn(w, h);
    if (slow) this.count(w, h, dt * 6);
    // --- Bars ------------------------------------------------------------------------------------
    const top = most(h), hp = this.vitals.health, st = this.vitals.stamina;
    if (h.health > this.lost) this.lost = h.health;
    else this.lost += (h.health - this.lost) * min(1, dt * 2.2);
    if (slow) {
      hp.style.width = `${(top.health * 0.105 + 3).toFixed(2)}em`;
      st.style.width = `${(top.stamina * 0.085 + 2).toFixed(2)}em`;
    }
    this.fill(hp, h.health / top.health, this.lost / top.health);
    this.fill(st, h.stamina / top.stamina, 0);
    hp.classList.toggle("low", h.health < top.health * 0.28);
    st.classList.toggle("low", h.stamina < 8);
    // --- In the middle -------------------------------------------------------------------------------
    const s = held(h), d = s && item(s.id), bow = !!d?.bow, up = (h.state === "up" || h.state === "ride") && !open;
    this.aim.dataset.on = up && (h.aiming || h.charge > 0.02 || !!d?.build) ? (bow || h.charge > 0.02 ? "draw" : "dot") : "";
    this.aim.style.setProperty("--k", (1 - h.charge * 0.72).toFixed(3));
    this.ask(w, h, open);
    this.world(w, h, stage, view);
    this.fallen(w, h);
    // --- Words -----------------------------------------------------------------------------------------
    if (this.traceUntil && w.time > this.traceUntil) {
      this.traceUntil = 0;
      this.trace.classList.remove("on");
    }
    if (w.time > this.newsUntil && this.news.classList.contains("on")) this.news.classList.remove("on");
    else if (this.queue.length && w.time > this.newsUntil + 0.35) {
      const n = this.queue.shift()!;
      html(this.news, `${n.icon ? picture(n.icon as Picture) : ""}<div><strong>${safe(n.title)}</strong>${n.note ? `<span>${safe(n.note)}</span>` : ""}</div>`);
      this.news.classList.toggle("big", !!n.big);
      this.news.classList.add("on");
      this.newsUntil = w.time + (n.big ? 4.2 : 2.8);
    }
    if (slow) this.teach(w, h, hints && !open);
  }
  private fill(e: HTMLElement, share: number, ghost: number) {
    const [u, b] = e.children as unknown as HTMLElement[];
    b.style.transform = `scaleX(${max(0, min(1, share)).toFixed(3)})`;
    u.style.transform = `scaleX(${max(0, min(1, ghost)).toFixed(3)})`;
  }
  private turn(w: World, h: Hero) {
    // North is where the gate is. The strip shows 150 degrees.
    const parts: string[] = [], put = (yaw: number, body: string, cls = "") => {
      const a = -wrap(yaw - h.eyeYaw);
      if (abs(a) < 1.31) parts.push(`<i class="${cls}" style="left:${(50 + (a / 1.31) * 50).toFixed(1)}%;opacity:${min(1, (1.31 - abs(a)) * 4).toFixed(2)}">${body}</i>`);
    }, to = (p: { x: number; z: number }) => atan2(p.x - h.x, p.z - h.z);
    for (const [yaw, name] of [[PI, "N"], [PI / 2, "E"], [0, "S"], [-PI / 2, "O"]] as const) put(yaw, name, "way");
    for (let k = 0; k < 8; k++) if (k % 2) put((k * PI) / 4, "", "tick");
    for (const p of w.land.sites) if (p.major && w.sites.has(p.index) && near(p, h) < 420) put(to(p), mark(siteMark(p.id)), near(p, h) < p.r ? "in" : "place");
    if (h.home) put(to(h.home), mark("bed"), "home");
    for (const g of w.graves) if (g.owner === h.look.name) put(to(g), mark("grave"), "grave");
    if (w.capsule) put(to(w.capsule), mark("capsule"), "fall");
    if (w.twister) put(to(w.twister), mark("danger"), "danger");
    for (const p of w.pins) put(to(p), `<em style="color:${tintOf((w.heroes[p.by] ?? w.heroes[0]).look)}">${mark("pin")}</em>`, "pin");
    for (const b of w.beasts) if (b.pet?.mode === "stay" && near(b, h) > 12) put(to(b), mark("paw"), "home");
    for (const r of w.rigs) if (near(r, h) > 8 && near(r, h) < 500) put(to(r), mark("wheel"), "home");
    for (const o of w.heroes) if (o.here && o !== h) put(to(o), mark("pair"), "mate");
    html(this.strip, parts.join(""));
    const mate = w.heroes.find((o) => o.here && o !== h);
    if (mate) this.strip.style.setProperty("--mate", hueOf(mate));
  }
  private count(w: World, h: Hero, dt: number) {
    html(this.when, `<span>Jour ${Math.floor(w.day) + 1}</span><span>${hourText(w)}</span><span>${skyName(w, h)}</span><span>${feltText(w, h)}</span>`);
    const keeper = WARDEN_KINDS.map((k) => w.wardens[k]).find((b) => b.engaged && b.mood !== "dead" && near(homeOf(w, b.kind), h) < 60), s = keeper ?? w.stag, boss = !!keeper || (w.stag.engaged && w.stag.mood !== "dead" && near(w.stag, h) < 60);
    this.boss.classList.toggle("on", boss);
    if (boss) {
      const k = s.health / s.most;
      html(this.boss.querySelector("span")!, keeper ? WARDENS[keeper.kind].name : "Le Cerf de Fer");
      this.bossWas += (k - this.bossWas) * min(1, dt * 1.6);
      this.fill(this.bossBar, k, this.bossWas);
      this.boss.dataset.phase = String(s.phase);
    } else this.bossWas = 1;
    // --- What was eaten, what is missing ---------------------------------------------------------------
    const meals = h.meals.map((m) => `<i class="mono-meal" style="--k:${round(100 * min(1, m.left / item(m.id).meal!.lasts))}">${picture(`i-${m.id}`)}</i>`).join("") + Array.from({ length: 3 - h.meals.length }, () => '<i class="mono-meal none"></i>').join("");
    html(this.meals, `${meals}<i class="mono-need" style="--k:${round(h.thirst * 20) * 5}" title="">${mark("drop", "Soif")}</i><i class="mono-need rest" style="--k:${round(h.rest * 20) * 5}">${mark("moon", "Repos")}</i>${h.air < 0.99 ? `<i class="mono-air" style="--k:${round(h.air * 100)}"></i>` : ""}`);
    html(this.weights, burdens(h).map((b) => `<span class="${b.bad ? "bad" : "good"}">${isMark(b.id) ? mark(b.id as Mark) : ""}${b.name}</span>`).join(""));
    // --- Belt --------------------------------------------------------------------------------------------
    this.slots.forEach((e, i) => {
      const o = h.bag[i], d = o && item(o.id), full = d?.wear ?? d?.drink;
      e.classList.toggle("on", i === h.held);
      html(e, o ? `${picture(`i-${o.id}`)}${o.n > 1 ? `<b>${o.n}</b>` : ""}${full && o.wear !== undefined && (o.wear < full || d?.drink) ? `<u style="--k:${round((o.wear / full) * 100)}" class="${o.wear / full < 0.2 ? "low" : ""}"></u>` : ""}` : "");
    });
    const o = held(h), id = `${h.held}${o?.id ?? ""}${o && item(o.id).build ? h.build.piece : ""}`;
    if (id !== this.lastHeld) {
      this.lastHeld = id;
      this.nameUntil = w.time + 3.2;
    }
    this.label(w, h);
    for (const c of [...this.feed.children] as HTMLElement[]) {
      const t = Number(c.dataset.t) + dt;
      c.dataset.t = String(t);
      if (t > 3.4) c.classList.add("off");
      if (t > 3.9) c.remove();
    }
    this.root.style.setProperty("--night", (1 - lightOf(w)).toFixed(2));
  }
  private label(w: World, h: Hero) {
    const o = held(h), d = o && item(o.id);
    if (d?.build && h.state === "up") {
      const p = piece(h.build.piece), g = h.build.ghost, free = w.rules.mode === "creative";
      const cost = free ? "" : costText(h.build.piece, h).map((c) => `<em class="${c.has < c.n ? "lack" : ""}">${picture(`i-${c.id}`)}${c.has}/${c.n}</em>`).join("");
      const v = verbsOf(h), aimed = g && g.aim >= 0 ? w.pieces.get(g.aim) : null, worn = aimed && aimed.health < piece(aimed.piece).health - 1;
      html(this.name, `<div class="mono-build">${picture(`p-${h.build.piece}`)}<div><strong>${p.name}</strong><p>${g?.why ? `<em class="lack">${safe(g.why)}</em>` : cost}</p></div></div><p class="mono-verbs">${[["light", v.light], ["guard", v.guard], ["heavy", v.heavy], ["use", worn ? "Réparer" : ""], ["bag", "Plans"]].filter((x) => x[1]).map(([k, t]) => `<span>${this.key(k as Part)}${t}</span>`).join("")}</p>`);
      this.name.classList.add("on");
      return;
    }
    const show = w.time < this.nameUntil && !!d, v = show ? verbsOf(h) : {}, keys = (["light", "aim", "heavy", "guard"] as const).filter((k) => v[k]);
    if (show) html(this.name, `<strong>${d.name}</strong>${keys.length ? `<p class="mono-verbs">${keys.map((k) => `<span>${this.key(k)}${v[k]}</span>`).join("")}</p>` : ""}`);
    this.name.classList.toggle("on", show);
  }
  private ask(w: World, h: Hero, open: boolean) {
    const p = h.state === "up" && !open ? promptOf(w, h) : h.state === "sleep" || h.state === "sit" ? { text: "Se lever", note: undefined } : h.state === "ride" ? { text: "Descendre", note: riding(w, h) } : null, need = p && h.target ? holdTime(w, h.target) : 0;
    this.prompt.classList.toggle("on", !!p);
    if (!p) return;
    const ally = h.target?.kind === "ally" ? w.heroes[h.target.id].revive : 0, k = ally || (need ? min(1, max(0, h.holding) / need) : 0);
    html(this.prompt, `<span class="mono-hold ${need || ally ? "long" : ""}">${this.key((this.asked = h.state === "up" || h.state === "ride" ? "use" : "jump"))}<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" pathLength="100"/></svg></span><strong>${safe(p.text)}</strong>${p.note ? `<span>${safe(p.note)}</span>` : ""}`);
    this.prompt.style.setProperty("--k", (k * 100).toFixed(1));
  }
  private world(w: World, h: Hero, stage: Stage, view: number) {
    const mate = w.heroes.find((o) => o.here && o !== h);
    if (mate && mate.state !== "dead") {
      const d = near(mate, h), hurt = mate.state === "down";
      if (d > 9 || hurt) this.point(stage, view, "mate", mate.x, mate.y + (hurt ? 0.9 : 2.25), mate.z, `${hurt ? mark("danger") : ""}<span>${safe(mate.look.name)}</span><small>${round(d)} m</small>`, hurt ? "#e8503a" : hueOf(mate));
    }
    for (const p of w.pins) if (w.heroes[p.by]?.here || p.by === h.id) this.point(stage, view, `pin-${p.by}`, p.x, p.y + 0.6, p.z, `${mark("pin")}<small>${round(near(p, h))} m</small>`, hueOf(w.heroes[p.by]));
    const lock = lockPoint(w, h);
    if (lock) {
      const p = stage.project(view, lock.x, lock.y, lock.z, this.at);
      if (p.z > 0) this.flag("lock", "", p.x, p.y);
    }
    let bars = 0;
    for (const b of w.beasts) {
      if (bars > 3 || b.mood === "dead" || near(b, h) > 22 || !(b.sore > 0 || b.foe === h.id || h.lock === b.id) || b.health >= CREATURES[b.kind].health * b.age + 0.01) continue;
      const p = stage.project(view, b.x, b.y + b.height + 0.45, b.z, this.at);
      if (p.z < 0 || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) continue;
      bars++;
      this.flag(`beast-${b.id}`, `<u style="--k:${round((b.health / CREATURES[b.kind].health) * 100)}"></u>`, p.x, p.y);
    }
    for (const [id, f] of this.flags) if (f.seen !== this.tick) {
      f.e.remove();
      this.flags.delete(id);
    }
  }
  private fallen(w: World, h: Hero) {
    const on = h.state === "down" || h.state === "dead";
    this.down.classList.toggle("on", on);
    if (!on) return;
    const mate = w.heroes.some((o) => o.here && o !== h && (o.state === "up" || o.state === "swim"));
    this.down.style.setProperty("--k", (h.state === "dead" ? 0 : h.revive > 0 ? h.revive * 100 : (1 - h.since / 60) * 100).toFixed(1));
    this.down.classList.toggle("helped", h.revive > 0);
    html(this.down.querySelector("p")!, h.state === "dead" ? "Le Monolithe vous rend" : h.revive > 0 ? "On vous relève" : mate ? "Tenez bon" : "");
  }
  private teach(w: World, h: Hero, on: boolean) {
    const n = this.hinted;
    if (n && (!on || n.done(w, h) || w.time > this.hintUntil)) {
      this.hint.classList.remove("on");
      this.hinted = null;
      this.hintUntil = w.time + 2.5;
      return;
    }
    if (n || !on || w.time < this.hintUntil || h.state === "dead") return;
    const next = hintFor(w, h);
    if (!next) return;
    this.hinted = next;
    this.hintUntil = w.time + 14;
    html(this.hint, next.text.map(([part, words]) => `<span>${part ? this.key(part) : ""}${words}</span>`).join(""));
    this.hint.classList.add("on");
  }
  remove() {
    this.root.remove();
  }
}
