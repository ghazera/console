// The bomb in one hand, the newspaper in the other: two telephones that must never meet.
import { bombeNue, CALME, MODELES } from "./bombes";
import { horloge, type Module, type Piege } from "./engin";
import { faceChorale, faceCode, faceCoffre, faceEtoiles, faceFioles, faceMarais, faceMemoire, faceSuspect, type Agis, type Face } from "./facettes";
import { glyphe, segments, TEINTES } from "./rebus";
import { colle, NOMS } from "./trognes";
import { back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, sin, write, type G } from "./pinceau";
import type { Tete } from "./textes";
import type { Ordre, Reponse, Vue } from "./vues";

type Enfant = Node | string | null | false | undefined;
/** What the page lends. */
/** Any answer, before the telephone numbers it. */
export type SansN<T> = T extends unknown ? Omit<T, "n"> : never;
export interface Main {
  el: <K extends keyof HTMLElementTagNameMap>(tag: K, props?: Record<string, unknown>, ...kids: Enfant[]) => HTMLElementTagNameMap[K];
  toile: (draw: (g: G, w: number, h: number, t: number) => void, live?: boolean, cls?: string) => HTMLCanvasElement;
  dis: (r: SansN<Reponse>) => void;
  /** Whose telephone it is. */
  moi: () => Tete | null;
  bip: (f: number, d?: number, type?: OscillatorType, to?: number) => void;
  pet: (d?: number) => void;
  /** The sound card, once a finger has woken it. */
  son: () => AudioContext | null;
  vibre: (p: number | number[]) => void;
  /** Seconds left, by the clock of this telephone. */
  reste: () => number;
  /** Called with every change of what is shown. */
  suivre: (f: (v: Vue) => void) => void;
  /** Called with every picture of what happens on the wall. */
  film: (f: (o: Extract<Ordre, { film: number[] }>) => void) => void;
  fin: (f: () => void) => void;
}
type Bombe = Extract<Vue, { t: "bombe" }>;
const now = () => performance.now() / 1000;
export const tourne = (e: HTMLElement, swap: () => void, axe = "Y", origine = "50% 50%", s = 150) => {
  e.style.transformOrigin = origine;
  const a = e.animate([{ transform: `perspective(900px) rotate${axe}(0deg)`, filter: "brightness(1)" }, { transform: `perspective(900px) rotate${axe}(-88deg)`, filter: "brightness(.45)" }], { duration: s, easing: "ease-in" });
  a.onfinish = () => {
    swap();
    e.animate([{ transform: `perspective(900px) rotate${axe}(${origine === "50% 50%" ? 88 : -88}deg)`, filter: "brightness(.45)" }, { transform: `perspective(900px) rotate${axe}(0deg)`, filter: "brightness(1)" }], { duration: s * 1.6, easing: "cubic-bezier(.2,1.5,.4,1)" });
  };
};

// --- The first five ways to blow up ------------------------------------------------------------------------
function faceFils(k: Main, mod: Extract<Module, { k: "fils" }>, agis: Agis): Face {
  const coupes = new Map<number, number>(mod.coupes.map((i) => [i, -9])), eclats: { x: number; y: number; vx: number; vy: number; t: number }[] = [], n = mod.fils.length;
  const node = k.el("div", { class: "m-fils" }, k.toile((g, w, h) => {
    const T = now(), a = 30, b = w - 30;
    for (const x of [a - 22, b - 6]) {
      g.fillStyle = "#1c1420";
      box(g, x, 6, 28, h - 12, 8);
      g.fill();
    }
    mod.fils.forEach((c, i) => {
      const y = ((i + 0.5) * h) / n, cut = coupes.get(i), u = cut === undefined ? 0 : clamp((T - cut) * 2.4), sag = 9 + (i % 3) * 5 + (cut === undefined ? 1.6 * sin(T * 2 + i) : 0), ink = TEINTES[c];
      const line = (from: number, to: number, drop: number, dir: number) => {
        for (const [lw, col, dy] of [[17, "rgba(0,0,0,.45)", 4], [13, ink, 0], [3.5, "rgba(255,255,255,.5)", -3.2]] as const) {
          g.strokeStyle = col;
          g.lineWidth = lw;
          g.lineCap = dir ? "butt" : "round";
          g.beginPath();
          g.moveTo(from, y + dy);
          if (dir) g.bezierCurveTo(lerp(from, to, 0.4), y + dy + sag * 0.6, lerp(from, to, 0.8), y + dy + drop * 0.2, to, y + dy + drop);
          else g.bezierCurveTo(lerp(from, to, 0.3), y + dy + sag, lerp(from, to, 0.7), y + dy + sag, to, y + dy);
          g.stroke();
        }
        if (!dir) return;
        // Copper, where it was cut.
        g.strokeStyle = "#f0a35a";
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(to, y + drop);
        g.lineTo(to + dir * 7, y + drop + 5);
        g.stroke();
      };
      if (cut === undefined) line(a, b, 0, 0);
      else {
        const q = back(u), m = w / 2;
        line(a, m - 8 - 22 * q, 6 + 17 * q, 1);
        line(b, m + 8 + 26 * q, 6 + 13 * q, -1);
      }
      for (const x of [a - 8, b + 8]) {
        g.fillStyle = "#c9ced8";
        disc(g, x, y, 9);
        g.fill();
        g.strokeStyle = "#5b6270";
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x - 5, y - 3);
        g.lineTo(x + 5, y + 3);
        g.stroke();
      }
    });
    for (const s of eclats) {
      const t = T - s.t;
      if (t > 0.6) continue;
      g.globalAlpha = 1 - t / 0.6;
      g.fillStyle = "#fff3b0";
      disc(g, s.x + s.vx * t, s.y + s.vy * t + 500 * t * t, 3);
      g.fill();
    }
    g.globalAlpha = 1;
  }, true), ...mod.fils.map((c, i) => k.el("button", { "aria-label": `Fil ${c}`, onclick: (e: Event) => {
    if (coupes.has(i)) return;
    coupes.set(i, now());
    const { clientWidth: w, clientHeight: h } = (e.currentTarget as HTMLElement).parentElement!;
    for (let q = 0; q < 12; q++) eclats.push({ x: w / 2, y: ((i + 0.5) * h) / n, vx: (random() - 0.5) * 320, vy: -random() * 240, t: now() });
    k.bip(2400, 0.05, "square", 700);
    k.vibre(25);
    agis("coupe", i);
  } })));
  return { node, suit: (m) => m.k === "fils" && m.coupes.forEach((i) => coupes.has(i) || coupes.set(i, now())) };
}
function faceSignes(k: Main, mod: Extract<Module, { k: "signes" }>, agis: Agis): Face {
  const touches = mod.touches.map((s) => {
    const b = k.el("button", { class: mod.ok.includes(s) ? "ok" : "", "data-signe": s, "aria-label": "Un signe", onclick: () => (k.bip(520, 0.06), k.vibre(15), agis("signe", s)) }, k.el("i"), k.toile((g, w, h) => glyphe(g, s, w / 2, h / 2, min(w, h) * 0.4)));
    return b;
  });
  return { node: k.el("div", { class: "m-signes" }, ...touches), suit: (m) => m.k === "signes" && touches.forEach((b, i) => b.classList.toggle("ok", m.ok.includes(m.touches[i]))) };
}
function faceBouton(k: Main, mod: Extract<Module, { k: "bouton" }>, agis: Agis): Face {
  let bande = mod.bande, at = 0, bas = false;
  const ink = TEINTES[mod.couleur], b = k.el("button", { class: "rond" }, mod.dit), lache = (e?: Event) => {
    if (!bas) return;
    bas = false;
    b.classList.remove("bas");
    k.bip(300, 0.06, "triangle", 420);
    // What counts is what the clock of this telephone was showing.
    agis("lache", max(0, Math.ceil(k.reste())), ((e ? e.timeStamp : performance.now()) - at) / 1000);
  };
  b.style.setProperty("--ink", ink);
  b.addEventListener("pointerdown", (e) => {
    b.setPointerCapture(e.pointerId);
    bas = true;
    // When the finger did it, not when the telephone got round to it.
    at = e.timeStamp;
    b.classList.add("bas");
    k.bip(420, 0.06, "triangle", 260);
    k.vibre(30);
    agis("appuie");
  });
  for (const x of ["pointerup", "pointercancel"]) b.addEventListener(x, lache);
  k.fin(() => lache());
  const lampe = k.toile((g, w, h, t) => {
    const on = bande && bas, c = on ? TEINTES[bande!] : "#3a2f40";
    if (on) {
      const l = g.createLinearGradient(0, 0, w, 0);
      l.addColorStop(0, "transparent");
      l.addColorStop(0.5, c);
      l.addColorStop(1, "transparent");
      g.globalAlpha = 0.45 + 0.2 * sin(t * 9);
      g.fillStyle = l;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    }
    g.fillStyle = "#17101b";
    box(g, w * 0.12, h * 0.2, w * 0.76, h * 0.6, h * 0.3);
    g.fill();
    g.fillStyle = c;
    box(g, w * 0.12 + 5, h * 0.2 + 5, w * 0.76 - 10, h * 0.6 - 10, h * 0.3);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.35)";
    if (on) box(g, w * 0.16, h * 0.28, w * 0.68, h * 0.12, 9), g.fill();
  }, true, "bande");
  return { node: k.el("div", { class: "m-bouton" }, lampe, b), suit: (m) => m.k === "bouton" && void (bande = m.bande) };
}
function faceRadio(k: Main, mod: Extract<Module, { k: "radio" }>, agis: Agis): Face {
  const COURT = 0.17, LONG = 0.62, ENTRE = 0.3, FIN = 1.7;
  // The same tune, again and again: this station only plays one instrument.
  const temps: [number, number][] = [];
  let at = 0.5, v = 5, dit = -1;
  for (const c of mod.code) temps.push([at, (at += c ? LONG : COURT)]), (at += ENTRE);
  const tour = at + FIN, t0 = now(), lampe = k.toile((g, w, h) => {
    const T = now() - t0, u = T % tour, i = temps.findIndex(([a, b]) => u >= a && u < b), on = i >= 0, r = min(w * 0.2, h * 0.36), key = floor(T / tour) * 10 + i;
    if (on && key !== dit) (dit = key), k.pet(mod.code[i] ? LONG : COURT);
    for (const s of [-1, 1]) {
      g.fillStyle = "#17101b";
      disc(g, w / 2 + s * w * 0.33, h / 2, r * 0.86 * (on ? 1.05 : 1));
      g.fill();
      g.strokeStyle = "#4b4152";
      g.lineWidth = 2.5;
      for (let q = 1; q < 4; q++) disc(g, w / 2 + s * w * 0.33, h / 2, r * 0.23 * q * (on ? 1.06 : 1)), g.stroke();
    }
    if (on) {
      const halo = g.createRadialGradient(w / 2, h / 2, r * 0.3, w / 2, h / 2, r * 2.4);
      halo.addColorStop(0, "rgba(182,224,82,.85)");
      halo.addColorStop(1, "rgba(182,224,82,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, w, h);
    }
    g.fillStyle = "#17101b";
    disc(g, w / 2, h / 2, r * 0.82);
    g.fill();
    g.fillStyle = on ? "#e6ff9a" : "#46503a";
    disc(g, w / 2, h / 2, r * 0.68);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.4)";
    disc(g, w / 2 - r * 0.22, h / 2 - r * 0.26, r * 0.2, r * 0.12, -0.6);
    g.fill();
  }, true, "lampe"), lu = k.el("output", {}, String(v)), va = (d: number) => {
    v = ((v - 1 + d + 9) % 9) + 1;
    lu.textContent = String(v);
    k.bip(300 + v * 60, 0.05, "square");
    k.vibre(10);
  };
  return { node: k.el("div", { class: "m-radio" }, lampe, k.el("div", { class: "cadran" }, k.el("button", { "aria-label": "Moins", onclick: () => va(-1) }, "−"), k.el("div", {}, k.el("small", {}, "Station"), lu), k.el("button", { "aria-label": "Plus", onclick: () => va(1) }, "+")), k.el("button", { class: "envoie", onclick: () => agis("radio", v) }, "Répondre")), suit: () => 0 };
}
function faceMots(k: Main, mod: Extract<Module, { k: "mots" }>, agis: Agis): Face {
  const lu = k.el("output", {}, mod.ecran), leds = k.el("div", { class: "leds" }, k.el("i"), k.el("i")), touches = k.el("div", { class: "quatre" }), peint = (m: typeof mod) => {
    lu.textContent = m.ecran;
    [...leds.children].forEach((x, i) => x.classList.toggle("on", i < m.etape));
    touches.replaceChildren(...m.touches.map((w, i) => k.el("button", { onclick: () => (k.bip(640, 0.05), k.vibre(15), agis("mot", i)) }, w)));
  };
  let etape = mod.etape;
  peint(mod);
  return { node: k.el("div", { class: "m-mots" }, k.el("div", { class: "cristaux" }, lu, leds), touches), suit: (m) => {
    if (m.k !== "mots" || m.etape === etape) return;
    etape = m.etape;
    lu.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }], 420);
    peint(m);
  } };
}
const FACES: { [K in Module["k"]]: (k: Main, m: Extract<Module, { k: K }>, agis: Agis) => Face } = { fils: faceFils, signes: faceSignes, bouton: faceBouton, radio: faceRadio, mots: faceMots, chorale: faceChorale, marais: faceMarais, memoire: faceMemoire, code: faceCode, etoiles: faceEtoiles, coffre: faceCoffre, suspect: faceSuspect, fioles: faceFioles };
const faceDe = (k: Main, m: Module, agis: Agis) => (FACES[m.k] as (k: Main, m: Module, agis: Agis) => Face)(k, m, agis);
/** What is written underneath: it matters, and nobody thinks of looking. */
function dessous(k: Main, { boite: b }: Bombe): Face {
  return { node: k.el("div", { class: "m-dessous" }, k.el("div", { class: "plaque-b" }, k.el("small", {}, "Numéro de série"), k.el("b", {}, b.serie)), k.el("div", { class: "bas-b" }, k.toile((g, w, h) => {
    (g.fillStyle = "#17101b"), box(g, 0, 0, w, h, 12), g.fill(), write(g, b.piles ? `${b.piles} pile${b.piles > 1 ? "s" : ""}` : "aucune pile", w / 2, h - 16, { size: 17, color: "#fff6e2", family: "'Archivo Variable', sans-serif", weight: 700 });
    for (let i = 0; i < 4; i++) {
      const pw = (w - 30) / 4, x = 9 + i * (pw + 4), y = 12, ph = h - 46;
      (g.fillStyle = "#2b2231"), box(g, x, y, pw, ph, 7), g.fill();
      if (i >= b.piles) continue;
      const l = g.createLinearGradient(x, 0, x + pw, 0);
      l.addColorStop(0, "#8d5a12"), l.addColorStop(0.35, "#ffd86b"), l.addColorStop(1, "#a8701c"), (g.fillStyle = "#c9ced8"), box(g, x + pw * 0.34, y + 3, pw * 0.32, 9, 2), g.fill(), (g.fillStyle = l), box(g, x + 4, y + 9, pw - 8, ph * 0.3, 4), g.fill(), (g.fillStyle = "#231a2b"), box(g, x + 4, y + 9 + ph * 0.27, pw - 8, ph * 0.73 - 13, 4), g.fill(), write(g, "+", x + pw / 2, y + 12 + ph * 0.14, { size: min(22, pw * 0.7), color: "#5d3a08" });
    }
  }), ...b.colles.map((c) => k.el("figure", {}, k.toile((g, w, h) => colle(g, c, w / 2, h / 2, min(w, h) * 0.98)), k.el("figcaption", {}, c))))), suit: () => 0 };
}
/** What wants attention while one is busy with something else. */
function piege(k: Main, p: Piege, purge: (v?: number) => void) {
  let q = p, fin = now() + p.t[0], cri = false, tenu = 0;
  const u = () => clamp(1 - (fin - now()) / q.t[1]), crie = () => {
    if (u() > 0.72 && !cri) (cri = true), k.bip(700, 0.3, "sawtooth", 1100);
  };
  const suit = (x: Piege) => ((q = x), (fin = now() + x.t[0]), (cri = u() > 0.72)), couleur = (x: number) => (x > 0.72 ? "#ff3b4e" : x > 0.45 ? "#ffb52e" : "#b6e052");
  if (p.k === "gaz") return { suit, node: k.el("button", { class: "piege soupape", "aria-label": "Lâcher la pression", onclick: () => (k.pet(0.45), k.vibre(40), purge()) }, k.toile((g, w, h, t) => {
    const x = u(), cx = h * 0.62 + (x > 0.72 ? 2.4 * sin(t * 60) : 0), cy = h * 0.62, r = h * 0.44, a = PI * (0.9 + 1.2 * x);
    crie();
    for (const [c, e] of [["rgba(0,0,0,.45)", 1], [couleur(x), max(0.02, x)]] as const) (g.lineWidth = r * 0.3), (g.lineCap = "round"), (g.strokeStyle = c), g.beginPath(), g.arc(cx, cy, r, PI * 0.9, PI * (0.9 + 1.2 * e)), g.stroke();
    (g.strokeStyle = "#fff6e2"), (g.lineWidth = 3.4), g.beginPath(), g.moveTo(cx, cy), g.lineTo(cx + cos(a) * r * 0.75, cy + sin(a) * r * 0.75), g.stroke(), write(g, x > 0.72 ? "Pfff, vite !" : x < 0.4 ? "Ça gonfle…" : "Pfff !", w * 0.6, h / 2, { size: 25, color: "#f2ffd0" });
  }, true)) };
  if (p.k === "jus") {
    let bas = 0;
    const b = k.el("button", { class: "piege jus", "aria-label": "Tenir pour décharger" }, k.toile((g, w, h, t) => {
      const x = u();
      crie();
      if (bas) {
        tenu = clamp((now() - bas) / 0.9);
        if (tenu >= 1) (bas = 0), purge(), k.bip(900, 0.35, "sawtooth", 90), k.vibre([30, 30, 60]);
      } else tenu = max(0, tenu - 0.06);
      (g.fillStyle = "rgba(0,0,0,.45)"), box(g, 8, 8, w - 16, h - 16, 10), g.fill(), (g.fillStyle = couleur(x)), box(g, 8, 8, max(12, (w - 16) * x * (1 - tenu)), h - 16, 10), g.fill();
      if (x > 0.4 || tenu) {
        (g.strokeStyle = "#fff"), (g.lineWidth = 2.4), g.beginPath();
        for (let i = 0; i <= 14; i++) g.lineTo(8 + ((w - 16) * i) / 14, h / 2 + (i % 2 ? 1 : -1) * (4 + 9 * x) * sin(t * 31 + i * 2.3));
        (g.globalAlpha = 0.35 + 0.65 * tenu), g.stroke(), (g.globalAlpha = 1);
      }
      write(g, x > 0.72 ? "Tenez, vite !" : "Tenir pour décharger", w / 2, h / 2 + 1, { size: 22, color: "#fff", shade: "rgba(0,0,0,.6)" });
    }, true));
    b.addEventListener("pointerdown", (e) => (b.setPointerCapture(e.pointerId), (bas = now()), k.vibre(20)));
    for (const x of ["pointerup", "pointercancel"]) b.addEventListener(x, () => (bas = 0));
    return { suit, node: b };
  }
  const dit = k.el("span", {}), jauge = k.toile((g, w, h) => {
    if (q.k !== "sonde" || !q.q) return;
    (g.fillStyle = couleur(u())), g.fillRect(0, 0, w * (1 - u()), h), crie();
  }, true), rep = [k.el("button", { onclick: () => (k.bip(700, 0.07), purge(1)) }, "Oui"), k.el("button", { onclick: () => (k.bip(420, 0.07), purge(0)) }, "Non")], node = k.el("div", { class: "piege sonde" }, dit, ...rep, jauge);
  let avant: string | null = null;
  const peint = (x: Piege) => {
    const t = x.k === "sonde" ? x.q : null;
    node.classList.toggle("dort", !t), (dit.textContent = t ?? "La bombe réfléchit…");
    if (t && t !== avant) k.bip(1100, 0.12, "square"), k.bip(1500, 0.2, "square"), k.vibre([40, 40, 40]), node.animate([{ transform: "scale(.9)" }, { transform: "scale(1.04)" }, { transform: "none" }], 300);
    avant = t;
  };
  peint(p);
  return { suit: (x: Piege) => (suit(x), peint(x)), node };
}

export function mallette(k: Main, v: Bombe): Enfant[] {
  let etat = v, ici = max(0, v.fait.indexOf(false)), vers = ici, face: Face, tic = 0, doigt = false, bouge = now() + 15, dernier = "", quand = -9, saute = 0;
  const COTE_B = -1, modele = MODELES[v.modele] ?? MODELES[0], t0 = now(), cadre = k.el("div", { class: "face" }), caisse = k.el("div", { class: "mallette", "data-modele": modele.id });
  modele.tons.forEach((c, i) => caisse.style.setProperty(`--b${i}`, c));
  const pose = (i: number) => {
    ici = i;
    // The number of the module goes with its face: a finger that lets go too late still speaks of the right one.
    face = i === COTE_B ? dessous(k, etat) : faceDe(k, etat.modules[i], (a, val, d) => {
      const id = `${i}${a}${val}`;
      // Two taps for one, on a nervous finger: the second is not an answer.
      if (etat.fait[i] || (id === dernier && a !== "va" && a !== "chante" && now() - quand < 0.35)) return;
      (dernier = id), (quand = now()), k.dis({ r: "bombe", m: i, a, v: val, d: d === undefined ? undefined : Math.round(d * 100) / 100 });
    });
    cadre.replaceChildren(face.node, k.el("div", { class: "sceau" }, k.el("b", {}, "OK")));
    cadre.classList.toggle("ok", i !== COTE_B && etat.fait[i]);
    marque();
  };
  const va = (i: number) => {
    if (i === vers) return;
    (vers = i), k.bip(200, 0.08, "triangle", 320);
    if (saute) clearTimeout(saute), (saute = 0);
    tourne(cadre, () => ici !== vers && pose(vers), i === COTE_B || ici === COTE_B ? "X" : "Y"), marque();
  };
  const boutons: HTMLElement[] = [], onglet = (i: number) => k.el("button", { onclick: () => va(i) }, k.el("i"), i === COTE_B ? "Dessous" : NOMS[etat.modules[i].k]), sous = onglet(COTE_B), barre = k.el("div", { class: "onglets-b" });
  sous.classList.add("sous-b");
  const garnit = () => (boutons.splice(0, 9, ...etat.modules.map((_, i) => onglet(i))), barre.replaceChildren(...boutons, sous));
  const marque = () => (boutons.forEach((b, i) => (b.classList.toggle("ici", i === vers), b.classList.toggle("ok", etat.fait[i]))), sous.classList.toggle("ici", vers === COTE_B));
  const croix = k.el("div", { class: "croix-b" }, ...[0, 1, 2].map(() => k.el("i", {}, "✕"))), nuit = etat.malice === "noir" ? k.el("div", { class: "nuit-b" }) : null;
  let la: [number, number] | null = null, eteint = false;
  // Everything that lives on this clock is moved by it.
  const cadran = k.toile((g, w, h, t) => {
    const s = max(0, Math.ceil(k.reste())), hot = s < 30, on = s < 10 && t % 0.5 < 0.2 ? "#ffd0d0" : hot ? "#ff3b4e" : "#ffb52e", T = now();
    segments(g, horloge(s), w / 2, h / 2, h * 0.62, on, "rgba(255,255,255,.055)");
    if (s !== tic) {
      tic = s;
      if (s < 11) k.bip(s % 2 ? 1500 : 1250, 0.05, "square");
      caisse.classList.toggle("chaud", hot);
    }
    if (nuit) {
      // Eleven seconds of light, seven without: there is a torch in the other hand.
      const noir = T - t0 > 9 && (T - t0 - 9) % 18 < 7;
      if (noir !== eteint) (eteint = noir), nuit.classList.toggle("on", noir), k.bip(noir ? 300 : 500, 0.25, "sawtooth", noir ? 60 : 900);
      if (noir) {
        const [x, y] = la ?? [50 + 26 * sin(T * 0.9), 50 + 26 * cos(T * 0.67)];
        nuit.style.setProperty("--x", `${x}%`), nuit.style.setProperty("--y", `${y}%`);
      }
    }
    if (etat.malice === "bougeotte") {
      if (doigt) bouge = max(bouge, T + 4);
      if (T > bouge) {
        bouge = T + 13 + random() * 6;
        const l = etat.fait.flatMap((f, i) => (f || i === vers ? [] : [i])), i = l.length ? l[floor(random() * l.length)] : COTE_B;
        k.pet(0.3), k.vibre([30, 40, 30]), caisse.animate([{ transform: "none" }, { transform: "translateY(-26px) rotate(-4deg)" }, { transform: "translateY(0) rotate(3deg)" }, { transform: "translateY(-9px) rotate(-1.5deg)" }, { transform: "none" }], 520), va(i);
      }
    }
  }, true, "cadran-b");
  const suis = (e: PointerEvent) => {
    const r = cadre.getBoundingClientRect();
    la = [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  caisse.addEventListener("pointerdown", (e) => ((doigt = true), suis(e)), true), caisse.addEventListener("pointermove", suis, true);
  for (const x of ["pointerup", "pointercancel"]) caisse.addEventListener(x, () => (doigt = false), true);
  const compte = (n: number) => [...croix.children].forEach((x, i) => x.classList.toggle("on", i < n));
  compte(v.fautes);
  // It arrives shut: one sees what one has been given.
  const couvercle = k.el("div", { class: "couvercle" }, k.toile((g, w, h, t) => (g.translate(w / 2, h * 0.46), g.scale(min(w / 860, h / 620), min(w / 860, h / 620)), bombeNue(g, modele, { ...CALME, T: t, fait: v.fait.map(() => false) })), true), k.el("b", {}, modele.nom)), ote = setTimeout(() => {
    k.bip(140, 0.18, "square", 420), (couvercle.animate([{ transform: "perspective(900px) rotateX(0deg)", opacity: 1 }, { transform: "perspective(900px) rotateX(75deg) translateY(-60%)", opacity: 0 }], { duration: 420, easing: "ease-in", fill: "forwards" }).onfinish = () => couvercle.remove());
  }, 900);
  k.fin(() => (clearTimeout(ote), clearTimeout(saute)));
  caisse.append(k.el("div", { class: "haut" }, cadran, croix), k.el("div", { class: "scene-b" }, cadre, nuit), couvercle);
  garnit(), pose(ici);
  const casse = v.piege && piege(k, v.piege, (n) => k.dis({ r: "bombe", m: -1, a: "purge", v: n }));
  k.suivre((x) => {
    if (x.t !== "bombe") return;
    const avant = etat, faute = x.fautes > avant.fautes;
    etat = x;
    if (x.piege && casse) casse.suit(x.piege);
    if (ici !== COTE_B) face.suit(x.modules[ici], faute);
    compte(x.fautes);
    if (faute) caisse.animate([0, -9, 8, -7, 5, -3, 0].map((d) => ({ transform: `translateX(${d}px) rotate(${d * 0.12}deg)` })), 380), k.bip(150, 0.4, "sawtooth", 70);
    const plus = x.modules.length > avant.modules.length;
    if (plus) garnit(), caisse.animate([{ transform: "none" }, { transform: "scale(1.03,.94)" }, { transform: "scale(.98,1.04)" }, { transform: "none" }], 420), k.bip(200, 0.3, "square", 800);
    marque();
    if (ici !== COTE_B && x.fait[ici] && !avant.fait[ici]) cadre.classList.add("ok"), k.bip(700, 0.1, "triangle"), k.bip(1050, 0.22, "triangle");
    const next = x.fait.indexOf(false);
    if (next >= 0 && (plus || (ici !== COTE_B && x.fait[ici] && !avant.fait[ici]))) clearTimeout(saute), (saute = window.setTimeout(() => ((saute = 0), (vers === COTE_B || etat.fait[vers]) && va(etat.fait.indexOf(false))), 950));
  });
  return [caisse, casse && casse.node, barre];
}
