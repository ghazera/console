// The bomb in one hand, the newspaper in the other: two telephones that must never meet.
import { horloge, type Geste, type Journal, type Module } from "./engin";
import { glyphe, segments, TEINTES } from "./rebus";
import { back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, sin, type G } from "./pinceau";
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
interface Face {
  node: HTMLElement;
  /** The same module, a little further. */
  suit: (m: Module) => void;
}
const NOMS = { fils: "Fils", signes: "Signes", bouton: "Bouton", radio: "Radio", mots: "Mots" } as const, now = () => performance.now() / 1000;
const tourne = (e: HTMLElement, swap: () => void, axe = "Y", origine = "50% 50%", s = 150) => {
  e.style.transformOrigin = origine;
  const a = e.animate([{ transform: `perspective(900px) rotate${axe}(0deg)`, filter: "brightness(1)" }, { transform: `perspective(900px) rotate${axe}(-88deg)`, filter: "brightness(.45)" }], { duration: s, easing: "ease-in" });
  a.onfinish = () => {
    swap();
    e.animate([{ transform: `perspective(900px) rotate${axe}(${origine === "50% 50%" ? 88 : -88}deg)`, filter: "brightness(.45)" }, { transform: `perspective(900px) rotate${axe}(0deg)`, filter: "brightness(1)" }], { duration: s * 1.6, easing: "cubic-bezier(.2,1.5,.4,1)" });
  };
};

// --- Five ways to blow up ------------------------------------------------------------------------
function faceFils(k: Main, mod: Extract<Module, { k: "fils" }>, agis: (a: Geste, v?: number, d?: number) => void): Face {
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
function faceSignes(k: Main, mod: Extract<Module, { k: "signes" }>, agis: (a: Geste, v?: number) => void): Face {
  const touches = mod.touches.map((s) => {
    const b = k.el("button", { class: mod.ok.includes(s) ? "ok" : "", "data-signe": s, "aria-label": "Un signe", onclick: () => (k.bip(520, 0.06), k.vibre(15), agis("signe", s)) }, k.el("i"), k.toile((g, w, h) => glyphe(g, s, w / 2, h / 2, min(w, h) * 0.4)));
    return b;
  });
  return { node: k.el("div", { class: "m-signes" }, ...touches), suit: (m) => m.k === "signes" && touches.forEach((b, i) => b.classList.toggle("ok", m.ok.includes(m.touches[i]))) };
}
function faceBouton(k: Main, mod: Extract<Module, { k: "bouton" }>, agis: (a: Geste, v?: number, d?: number) => void): Face {
  let bande = mod.bande, at = 0, bas = false;
  const ink = TEINTES[mod.couleur], b = k.el("button", { class: "rond" }, mod.dit), lache = () => {
    if (!bas) return;
    bas = false;
    b.classList.remove("bas");
    k.bip(300, 0.06, "triangle", 420);
    // What counts is what the clock of this telephone was showing.
    agis("lache", max(0, Math.ceil(k.reste())), (performance.now() - at) / 1000);
  };
  b.style.setProperty("--ink", ink);
  b.addEventListener("pointerdown", (e) => {
    b.setPointerCapture(e.pointerId);
    bas = true;
    at = performance.now();
    b.classList.add("bas");
    k.bip(420, 0.06, "triangle", 260);
    k.vibre(30);
    agis("appuie");
  });
  for (const x of ["pointerup", "pointercancel"]) b.addEventListener(x, lache);
  k.fin(lache);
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
function faceRadio(k: Main, mod: Extract<Module, { k: "radio" }>, agis: (a: Geste, v?: number) => void): Face {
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
function faceMots(k: Main, mod: Extract<Module, { k: "mots" }>, agis: (a: Geste, v?: number) => void): Face {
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
const FACES = (k: Main, m: Module, agis: (a: Geste, v?: number, d?: number) => void): Face => (m.k === "fils" ? faceFils(k, m, agis) : m.k === "signes" ? faceSignes(k, m, agis) : m.k === "bouton" ? faceBouton(k, m, agis) : m.k === "radio" ? faceRadio(k, m, agis) : faceMots(k, m, agis));

export function mallette(k: Main, v: Bombe): Enfant[] {
  let etat = v, ici = max(0, v.fait.indexOf(false)), face: Face, plein = v.gaz ? v.gaz[1] : 0, fuit = v.gaz ? now() + v.gaz[0] : 0, tic = 0, sorti = false;
  const cadre = k.el("div", { class: "face" }), caisse = k.el("div", { class: "mallette" });
  const pose = (i: number) => {
    ici = i;
    face = FACES(k, etat.modules[i], (a, val, d) => !etat.fait[ici] && k.dis({ r: "bombe", m: ici, a, v: val, d: d === undefined ? undefined : Math.round(d * 100) / 100 }));
    cadre.replaceChildren(face.node, k.el("div", { class: "sceau" }, k.el("b", {}, "OK")));
    cadre.classList.toggle("ok", etat.fait[i]);
    marque();
  };
  const boutons = v.modules.map((m, i) => k.el("button", { onclick: () => i !== ici && (k.bip(200, 0.08, "triangle", 320), tourne(cadre, () => pose(i))) }, k.el("i"), NOMS[m.k]));
  const marque = () => boutons.forEach((b, i) => (b.classList.toggle("ici", i === ici), b.classList.toggle("ok", etat.fait[i])));
  const cadran = k.toile((g, w, h, t) => {
    const s = max(0, Math.ceil(k.reste())), hot = s < 30, on = s < 10 && t % 0.5 < 0.2 ? "#ffd0d0" : hot ? "#ff3b4e" : "#ffb52e";
    segments(g, horloge(s), w / 2, h / 2, h * 0.62, on, "rgba(255,255,255,.055)");
    if (s !== tic) {
      tic = s;
      if (s < 11) k.bip(s % 2 ? 1500 : 1250, 0.05, "square");
      caisse.classList.toggle("chaud", hot);
    }
  }, true, "cadran-b"), croix = k.el("div", { class: "croix-b" }, k.el("i", {}, "✕"), k.el("i", {}, "✕"), k.el("i", {}, "✕"));
  const soupape = v.gaz && k.el("button", { class: "soupape", "aria-label": "Lâcher la pression", onclick: () => (k.pet(0.45), k.vibre(40), k.dis({ r: "bombe", m: -1, a: "purge" })) }, k.toile((g, w, h, t) => {
    const u = plein ? clamp(1 - (fuit - now()) / plein) : 0, r = min(w, h) * 0.4, x = w / 2 + (u > 0.75 ? 2.4 * sin(t * 60) : 0), y = h / 2;
    g.lineWidth = r * 0.3;
    g.lineCap = "round";
    g.strokeStyle = "rgba(0,0,0,.45)";
    g.beginPath();
    g.arc(x, y, r, PI * 0.8, PI * 2.2);
    g.stroke();
    g.strokeStyle = u > 0.75 ? "#ff3b4e" : u > 0.45 ? "#ffb52e" : "#b6e052";
    g.beginPath();
    g.arc(x, y, r, PI * 0.8, PI * (0.8 + 1.4 * max(0.01, u)));
    g.stroke();
    const a = PI * (0.8 + 1.4 * u);
    g.strokeStyle = "#fff6e2";
    g.lineWidth = r * 0.12;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + cos(a) * r * 0.7, y + sin(a) * r * 0.7);
    g.stroke();
    if (u > 0.75 && !sorti) (sorti = true), k.bip(700, 0.3, "sawtooth", 1100);
  }, true), k.el("span", {}, "Pfff !"));
  const compte = (n: number) => [...croix.children].forEach((x, i) => x.classList.toggle("on", i < n));
  compte(v.fautes);
  caisse.append(k.el("div", { class: "haut" }, cadran, croix), cadre);
  pose(ici);
  k.suivre((x) => {
    if (x.t !== "bombe") return;
    const avant = etat;
    etat = x;
    if (x.gaz) (plein = x.gaz[1]), (fuit = now() + x.gaz[0]), (sorti = x.gaz[0] < x.gaz[1] * 0.25);
    face.suit(x.modules[ici]);
    compte(x.fautes);
    if (x.fautes > avant.fautes) caisse.animate([0, -9, 8, -7, 5, -3, 0].map((d) => ({ transform: `translateX(${d}px) rotate(${d * 0.12}deg)` })), 380);
    marque();
    if (x.fait[ici] && !avant.fait[ici]) {
      cadre.classList.add("ok");
      const next = x.fait.findIndex((f, i) => !f && i !== ici), was = ici;
      if (next >= 0) {
        const id = setTimeout(() => ici === was && tourne(cadre, () => pose(next)), 950);
        k.fin(() => clearTimeout(id));
      }
    }
  });
  return [caisse, k.el("div", { class: "onglets-b" }, ...boutons, soupape)];
}

// --- La Gazette du Marais --------------------------------------------------------------------------
const TITRES = ["Météo", "Astres", "Annonces", "Radio", "Mots"] as const;
const DESSINS: ((g: G, s: number, t: number) => void)[] = [
  (g, s, t) => {
    g.fillStyle = "#e2a23a";
    disc(g, s * 0.62, s * 0.38, s * 0.2);
    g.fill();
    glyphe(g, 10, s * 0.45 + sin(t) * 2, s * 0.6, s * 0.42);
  },
  (g, s) => {
    for (const [x, y, r] of [[0.3, 0.32, 0.17], [0.68, 0.5, 0.24], [0.32, 0.74, 0.12]]) {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -PI / 2 + (i * PI) / 5, q = (i % 2 ? 0.42 : 1) * r * s;
        g.lineTo(x * s + cos(a) * q, y * s + sin(a) * q);
      }
      g.fill();
    }
  },
  (g, s) => {
    g.lineWidth = s * 0.05;
    disc(g, s * 0.5, s * 0.6, s * 0.34, s * 0.2);
    g.stroke();
    disc(g, s * 0.5, s * 0.46, s * 0.24, s * 0.14);
    g.fill();
  },
  (g, s, t) => {
    g.lineWidth = s * 0.05;
    box(g, s * 0.14, s * 0.4, s * 0.72, s * 0.42, s * 0.07);
    g.stroke();
    disc(g, s * 0.36, s * 0.61, s * 0.12);
    g.fill();
    g.beginPath();
    g.moveTo(s * 0.62, s * 0.4);
    g.lineTo(s * (0.8 + 0.02 * sin(t * 5)), s * 0.12);
    g.moveTo(s * 0.58, s * 0.55);
    g.lineTo(s * 0.76, s * 0.55);
    g.moveTo(s * 0.58, s * 0.67);
    g.lineTo(s * 0.76, s * 0.67);
    g.stroke();
  },
  (g, s) => {
    g.lineWidth = s * 0.04;
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) (x + y * 2) % 4 === 1 ? g.fillRect(s * (0.17 + x * 0.22), s * (0.17 + y * 0.22), s * 0.22, s * 0.22) : g.strokeRect(s * (0.17 + x * 0.22), s * (0.17 + y * 0.22), s * 0.22, s * 0.22);
  },
];
export function gazette(k: Main, { journal: p }: { journal: Journal }): Enfant[] {
  const { el } = k, dessin = (i: number) => k.toile((g, w, _, t) => ((g.fillStyle = g.strokeStyle = "#2b1f1a"), DESSINS[i](g, w, t))), une = (i: number, titre: string, dit: string, ...corps: Enfant[]) => el("article", { class: `p-${i}` }, el("div", { class: "une" }, dessin(i), el("div", {}, el("h3", {}, titre), el("p", {}, dit))), ...corps, el("i", { class: "pli" }));
  const regles = (l: [string, string][]) => el("ol", {}, ...l.map(([si, fais]) => el("li", {}, el("span", {}, si), el("b", {}, fais))));
  const pages: (() => HTMLElement)[] = [
    () => une(0, "Des fils en baisse", "Du haut vers le bas, la première phrase vraie décide. Coupez :", regles(p.fils), el("small", {}, "Un fil coupé compte encore.")),
    () => une(1, "Vos quatre signes", "Une seule colonne les contient tous. Appuyez de haut en bas.", el("div", { class: "colonnes" }, ...p.signes.map((c, i) => el("div", {}, el("b", {}, ["Flamant", "Crevette", "Limace"][i]), ...c.map((s) => k.toile((g, w, h) => glyphe(g, s, w / 2, h / 2, min(w, h) * 0.42))))))),
    () => une(2, "Vends gros bouton", "La première phrase vraie décide.", regles(p.bouton.regles), el("p", { class: "dit" }, "Tenu, il s’allume. Lâchez quand l’horloge montre un…"), el("div", { class: "lumieres" }, ...p.bouton.lumieres.map(([c, n]) => {
      const b = el("span", {}, el("b", {}, String(n)), c);
      b.style.background = TEINTES[c];
      return b;
    }))),
    () => une(3, "Ce soir, des prouts", "Quatre notes, courtes ou longues. À chaque air sa station.", el("div", { class: "airs" }, ...p.radio.map(([c, n]) => el("div", {}, el("span", {}, ...c.map((x) => el("i", { class: x ? "long" : "" }))), el("b", {}, String(n)))))),
    () => une(4, "Mots croisés", "Si l’écran dit le premier, touchez le second. Épelez !", el("div", { class: "couples" }, ...p.mots.map(([a, b]) => el("div", {}, el("span", {}, a), el("b", {}, b))))),
  ];
  let ici = 0;
  const feuille = el("div", { class: "page" }, pages[0]()), onglets = TITRES.map((t, i) => el("button", { "aria-pressed": String(!i), onclick: () => {
    if (i === ici) return;
    ici = i;
    onglets.forEach((b, q) => b.setAttribute("aria-pressed", String(q === i)));
    k.bip(900, 0.05, "sine", 500);
    tourne(feuille, () => feuille.replaceChildren(pages[i]()), "Y", "0% 50%", 130);
  } }, dessin(i), t));
  return [el("div", { class: "gazette" }, el("header", {}, el("b", {}, "La Gazette du Marais"), el("span", {}, "Édition explosive"), el("span", {}, "0,50 €")), feuille), el("nav", { class: "rubriques" }, ...onglets)];
}
