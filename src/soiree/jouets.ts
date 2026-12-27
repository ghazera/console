// Toys for the hand: a knob, a ticket to scratch, an egg to keep warm, a fly that will not stay, a stick.
import type { Capteurs } from "./capteurs";
import { symbole, SYMBOLES } from "./choses";
import type { Main } from "./mallette";
import { surZone } from "./manettes";
import { abs, atan2, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, random, sin, TAU, write, type G } from "./pinceau";
import { PLUIE } from "./pluie";
import type { Vue } from "./vues";

type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
type Enfants = (Node | string | null | false | undefined)[];
const now = () => performance.now() / 1000, mil = (x: number) => Math.round(x * 1000) / 1000, INK = "#2b1230";
const titre = (k: Main, mot: string) => k.el("h2", { style: "text-align:center" }, mot);
export const ou = (z: HTMLElement, e: PointerEvent) => {
  const b = z.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top, b.width, b.height] as const;
};

// --- A knob --------------------------------------------------------------------------------------------
export function molette(k: Main, v: Dit<"molette">): Enfants {
  let a = v.de ?? 0, tenu: number | null = null, sent = 9, der = 0, cran = 0;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const r = min(w, h) * 0.36, x = w / 2, y = h / 2;
    if (t - der > 0.05 && abs(a - sent) > 0.004) (der = t), (sent = a), k.dis({ r: "molette", v: mil(a) });
    for (let i = 0; i <= 20; i++) {
      const q = -2.35 + (i / 20) * 4.7, on = q <= a * 2.35;
      g.fillStyle = on ? "#ffc94d" : "rgba(255,255,255,.2)", disc(g, x + sin(q) * r * 1.24, y - cos(q) * r * 1.24, i % 5 ? 4 : 7), g.fill();
    }
    g.fillStyle = "rgba(0,0,0,.4)", disc(g, x + 4, y + 10, r), g.fill();
    g.fillStyle = "#3b1c44", disc(g, x, y, r), g.fill();
    g.save(), g.translate(x, y), g.rotate(a * 2.35);
    g.fillStyle = "#54295f";
    for (let i = 0; i < 24; i++) g.save(), g.rotate((i / 24) * TAU), g.fillRect(-4, -r, 8, r * 0.12), g.restore();
    g.fillStyle = "#6d3a7a", disc(g, 0, 0, r * 0.78), g.fill(), (g.fillStyle = "#ff5d8f"), box(g, -7, -r * 0.74, 14, r * 0.42, 7), g.fill();
    g.restore();
  }, true));
  const angle = (e: PointerEvent) => {
    const [x, y, w, h] = ou(z, e);
    return atan2(x - w / 2, h / 2 - y);
  };
  surZone(k, z, {
    bas: (e) => (tenu = angle(e)),
    bouge: (e) => {
      if (tenu === null) return;
      const q = angle(e), d = atan2(sin(q - tenu), cos(q - tenu));
      tenu = q;
      a = clamp(a + d / 2.35, -1, 1);
      if (floor(a * 12) !== cran) (cran = floor(a * 12)), k.vibre(6), k.bip(700, 0.02, "square");
    },
    haut: () => (tenu = null),
  });
  const dit = titre(k, v.dit);
  k.suivre((x) => x.t === "molette" && ((dit.textContent = x.dit), x.de !== undefined && ((a = x.de), (sent = 9))));
  return [dit, z];
}
// --- A ticket --------------------------------------------------------------------------------------------
export function gratte(k: Main, v: Dit<"gratte">): Enfants {
  // The silver is a grid of small scales: what is gone is gone.
  const N = 30, M = 30, argent = Array<boolean>(N * M).fill(true), bits: number[][] = [];
  let reste = N * M, der = 0, fini = false, avant: [number, number] | null = null;
  const cadre = (w: number, h: number) => {
    const c = min(w - 24, h - 24);
    return [(w - c) / 2, (h - c) / 2, c] as const;
  }, z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const [x, y, c] = cadre(w, h), q = c / 3;
    g.fillStyle = "#ffe9a8", box(g, x - 8, y - 8, c + 16, c + 16, 20), g.fill();
    v.cases.forEach((s, i) => symbole(g, SYMBOLES[s], x + ((i % 3) + 0.5) * q, y + (floor(i / 3) + 0.5) * q, q * 0.36, t));
    g.fillStyle = "#b9c0cf";
    for (let i = 0; i < N * M; i++) if (argent[i]) g.fillRect(x + (i % N) * (c / N) - 0.5, y + floor(i / N) * (c / M) - 0.5, c / N + 1, c / M + 1);
    g.fillStyle = "rgba(255,255,255,.35)";
    for (let i = 0; i < N * M; i += 7) if (argent[i]) g.fillRect(x + (i % N) * (c / N), y + floor(i / N) * (c / M), 4, 4);
    if (reste > N * M * 0.92) write(g, "Grattez", w / 2, h / 2, { size: 62, color: "#7a8296" });
    g.fillStyle = "#98a0b2";
    for (const b of bits) (b[3] += 0.5), (b[0] += b[2]), (b[1] += b[3]), g.fillRect(b[0], b[1], 5, 4);
    if (bits.length > 60) bits.splice(0, 20);
    if (t - der > 0.2 && !fini) {
      // Won as soon as the nine can be read.
      const lu = v.cases.every((_, i) => {
        let n = 0;
        for (let a = 3; a < 7; a++) for (let b = 3; b < 7; b++) n += argent[(floor(i / 3) * 10 + a) * N + (i % 3) * 10 + b] ? 1 : 0;
        return n < 7;
      });
      der = t;
      if (lu) (fini = true), argent.fill(false), k.vibre([30, 40, 60]), k.bip(880, 0.2, "triangle", 1320);
      k.dis({ r: "gratte", p: mil(1 - reste / (N * M)), ...(lu ? { f: true as const } : {}) });
    }
  }, true));
  const passe = (e: PointerEvent) => {
    const [px, py, w, h] = ou(z, e), [x, y, c] = cadre(w, h), [ax, ay] = avant ?? [px, py], n = Math.ceil(hypot(px - ax, py - ay) / 8) + 1;
    avant = [px, py];
    let ote = 0;
    for (let s = 0; s <= n; s++) {
      const cx = ((lerp(ax, px, s / n) - x) / c) * N, cy = ((lerp(ay, py, s / n) - y) / c) * M;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
        const i = floor(cx) + a, j = floor(cy) + b;
        if (i < 0 || j < 0 || i >= N || j >= M || a * a + b * b > 5 || !argent[j * N + i]) continue;
        argent[j * N + i] = false, reste--, ote++;
      }
    }
    if (ote) k.bip(1800 + random() * 900, 0.03, "sawtooth"), k.vibre(5), bits.push([px, py, (random() - 0.5) * 4, -2 - random() * 2]);
  };
  surZone(k, z, { bas: (e) => ((avant = null), passe(e)), bouge: (e) => avant && passe(e), haut: () => (avant = null) });
  return [titre(k, "Trois pareils ?"), z];
}
// --- An egg ----------------------------------------------------------------------------------------------
export function coquille(g: G, c: string, r: number, t: number, fele = 0) {
  g.fillStyle = c, g.beginPath(), g.moveTo(0, -r * 1.25), g.bezierCurveTo(r * 0.75, -r * 1.2, r * 1.05, -r * 0.1, r, r * 0.25), g.bezierCurveTo(r * 0.9, r * 1.1, -r * 0.9, r * 1.1, -r, r * 0.25), g.bezierCurveTo(-r * 1.05, -r * 0.1, -r * 0.75, -r * 1.2, 0, -r * 1.25), g.fill();
  g.fillStyle = "rgba(255,255,255,.4)";
  for (const [x, y, q] of [[0.4, 0.3, 0.13], [-0.5, 0.4, 0.1], [0.15, -0.5, 0.11], [0.55, -0.25, 0.07], [-0.3, -0.15, 0.08]]) disc(g, x * r, y * r, q * r), g.fill();
  g.fillStyle = "rgba(255,255,255,.75)", disc(g, -r * 0.42, -r * 0.62, r * 0.15, r * 0.28, 0.45), g.fill();
  if (fele > 0) {
    g.strokeStyle = INK, (g.lineWidth = r * 0.06), (g.lineJoin = "round"), g.beginPath();
    for (let i = 0; i < 11 * fele; i++) g.lineTo(-r * 0.98 + i * r * 0.196, (i % 2 ? 0.16 : -0.12) * r);
    g.stroke();
  }
  void t;
}
export function oeuf(k: Main, v: Dit<"oeuf">, sens: Capteurs): Enfants {
  let coups = 0, choc = 0, chaud = v.chaud;
  k.suivre((x) => x.t === "oeuf" && (chaud = x.chaud));
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const r = min(w * 0.3, h * 0.27), q = max(0, 1 - (now() - choc) * 5), toque = v.casse ? 0 : max(0, sin(t * 2.3)) ** 14 * sin(t * 60) * 0.05;
    g.translate(w / 2, h * 0.52);
    if (!v.casse) for (let i = 0; i < 3; i++) (g.strokeStyle = `rgba(255,170,80,${chaud * 0.5 * (1 - ((t * 0.5 + i / 3) % 1))})`), (g.lineWidth = 8), disc(g, 0, 0, r * (1.35 + ((t * 0.5 + i / 3) % 1) * 0.7)), g.stroke();
    g.rotate(toque + q * 0.09 * (coups % 2 ? 1 : -1));
    g.scale(1 + q * 0.05, 1 - q * 0.05);
    coquille(g, v.couleur, r, t, v.casse ? clamp(coups / 9) : 0);
  }, true));
  if (v.casse) {
    surZone(k, z, { bas: () => (coups++, (choc = now()), k.vibre(25), k.bip(260 + coups * 40, 0.06, "square", 120), k.dis({ r: "secoue" })) });
    return [titre(k, "Tapez sur la coquille !"), z];
  }
  if (sens.ok === false) {
    // It feels nothing: then the hand must stay on it.
    let la = false;
    surZone(k, z, { bas: () => (la = true), haut: () => (la = false) });
    const id = setInterval(() => k.dis({ r: "bouge", e: la ? 0.05 : 2 }), 150);
    k.fin(() => clearInterval(id));
    return [titre(k, "La main dessus, sans bouger"), z];
  }
  const id = setInterval(() => k.dis({ r: "bouge", e: mil(sens.lis()) }), 150);
  k.fin(() => clearInterval(id));
  return [titre(k, "Contre vous. Au chaud."), z];
}
// --- A fly -----------------------------------------------------------------------------------------------
export function moucheron(g: G, x: number, y: number, r: number, a: number, t: number, mort = false) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(r / 50, r / 50);
  g.strokeStyle = INK, (g.lineWidth = 5), (g.lineCap = "round"), g.beginPath();
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.moveTo(s * 10, -8 + i * 13), g.lineTo(s * (34 + (i === 1 ? 7 : 0)), -22 + i * 22 + (mort ? 6 : 3 * sin(t * 24 + i)));
  g.stroke();
  g.fillStyle = "rgba(190,230,255,.75)";
  for (const s of [-1, 1]) disc(g, s * 23, 12, 15, 32, s * (-0.55 + (mort ? -0.7 : 0.14 * sin(t * 70)))), g.fill();
  g.fillStyle = "#3a4a3f", disc(g, 0, 14, 17, 27), g.fill(), (g.fillStyle = "#4d6355"), disc(g, 0, -10, 18, 17), g.fill();
  for (const s of [-1, 1]) (g.fillStyle = "#e2343f"), disc(g, s * 13, -28, 12, 14, s * 0.3), g.fill(), (g.fillStyle = "rgba(255,255,255,.75)"), disc(g, s * 13 - 3, -33, 3.5), g.fill();
  g.restore();
}
export function mouche(k: Main, v: Dit<"mouche">): Enfants {
  if (!v.la) return [k.el("div", { class: "milieu" }, k.el("h1", {}, "Bzz…"), k.el("p", {}, "Elle est chez l’autre. Pour l’instant."))];
  let x = 0.5, y = 0.5, tx = random(), ty = random(), pause = 0, mort = -1, a = 0, trace: [number, number, number][] = [], buzz = 0;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const n = now(), r = min(w, h) * 0.15;
    if (mort < 0) {
      const d = hypot((tx - x) * w, (ty - y) * h), v0 = (v.vite * min(w, h)) / 60;
      if (d < v0 + 2) {
        if (!pause) pause = n + 0.25 + random() * 0.55;
        else if (n > pause) (pause = 0), (tx = 0.14 + random() * 0.72), (ty = 0.14 + random() * 0.72);
      } else {
        const q = atan2((ty - y) * h, (tx - x) * w) + 0.7 * sin(t * 9);
        a = q + PI / 2, (x += (cos(q) * v0) / w), (y += (sin(q) * v0) / h);
      }
      if (n > buzz && !pause) (buzz = n + 0.16), k.bip(190 + random() * 60, 0.15, "sawtooth", 230);
    }
    for (const [px, py, at] of trace) if (n - at < 0.8) (g.strokeStyle = `rgba(255,93,143,${0.8 - (n - at)})`), (g.lineWidth = 7), disc(g, px * w, py * h, r * (0.7 + (n - at))), g.stroke();
    if (mort >= 0) {
      g.fillStyle = "#a6d94c";
      for (let i = 0; i < 9; i++) disc(g, x * w + cos(i * 0.7) * r * (0.8 + (i % 3) * 0.3), y * h + sin(i * 0.7) * r * (0.8 + (i % 2) * 0.4), r * (0.3 - (i % 3) * 0.06)), g.fill();
      disc(g, x * w, y * h, r * 0.9), g.fill();
    }
    moucheron(g, x * w, y * h, r, a, t, mort >= 0);
  }, true));
  surZone(k, z, {
    bas: (e) => {
      if (mort >= 0) return;
      const [px, py, w, h] = ou(z, e), r = min(w, h) * 0.15, ok = hypot(px - x * w, py - y * h) < r * 1.15;
      trace = [...trace.slice(-3), [px / w, py / h, now()]];
      k.vibre(ok ? [60, 30, 90] : 15), k.bip(ok ? 160 : 420, ok ? 0.2 : 0.05, "square", 60);
      if (ok) mort = now();
      k.dis({ r: "mouche", ok });
    },
  });
  return [titre(k, "Elle est là ! Écrasez-la !"), z];
}
/** What is wanted on it, so that nobody asks. */
function volant(g: G, x: number, y: number, r: number, a: number) {
  g.save(), g.translate(x, y), g.rotate(a * 1.7);
  g.strokeStyle = "rgba(0,0,0,.4)", (g.lineWidth = r * 0.24), disc(g, 4, 10, r), g.stroke(), (g.strokeStyle = "#2b2b36"), (g.lineWidth = r * 0.22), disc(g, 0, 0, r), g.stroke();
  g.strokeStyle = "#4a4a5a", (g.lineWidth = r * 0.06), disc(g, 0, 0, r * 1.05), g.stroke(), (g.strokeStyle = "#ffcf3f"), (g.lineWidth = r * 0.22), g.beginPath(), g.arc(0, 0, r, -PI / 2 - 0.1, -PI / 2 + 0.1), g.stroke();
  g.strokeStyle = "#3a3a48", (g.lineWidth = r * 0.2), g.beginPath(), g.moveTo(-r, 0), g.lineTo(r, 0), g.moveTo(0, 0), g.lineTo(0, r), g.stroke();
  g.fillStyle = "#ff5d8f", disc(g, 0, 0, r * 0.3), g.fill(), (g.fillStyle = "#fff6e2"), disc(g, 0, 0, r * 0.14), g.fill(), g.restore();
}
function assiette(g: G, q: 0 | 1, x: number, y: number, r: number, t: number) {
  const [a, b, c] = q ? [12, 7, 10] : [0, 4, 1], s = r / 62, met = (k: number, dx: number, dy: number, e: number) => (g.save(), g.translate(dx, dy + 2 * sin(t * 3 + k)), g.rotate(0.06 * sin(t * 2 + k)), g.scale(e, e), PLUIE[k][1](g, t), g.restore());
  g.save(), g.translate(x, y), g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,.35)", disc(g, 3, 42, 88, 20), g.fill(), (g.fillStyle = "#fffaf0"), disc(g, 0, 32, 86, 19), g.fill(), (g.fillStyle = q ? "#ffb52e" : "#ff8fb8"), disc(g, 0, 28, 62, 12), g.fill();
  met(b, -34, 0, 0.72), met(c, 36, -6, 0.72), met(a, 0, -8, 0.95);
  g.restore();
}
// --- A stick ---------------------------------------------------------------------------------------------
export function curseur(k: Main, v: Dit<"curseur">, sens: Capteurs): Enfants {
  let x = v.x ?? 0, y = 0, tenu = false, main = false, der = 0, sent = "", x0: number | null = null;
  const M = v.assiette === undefined ? 54 : 92;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const R = min(w, h) * 0.34, cx = w / 2, cy = h / 2, lx = v.axe === "y" ? 0 : w / 2 - M, ly = v.axe === "x" ? 0 : h / 2 - 54;
    // It leans with the hand, until a finger takes it: from then on it stays where it was left.
    if (v.penche && sens.ok && !main) {
      const [a] = sens.ciel();
      x0 ??= a;
      x = lerp(x, clamp((x0 - a) / 0.5, -1, 1), 0.3);
    }
    if (t - der > 0.045) {
      const s = `${mil(x)} ${mil(y)} ${tenu}`;
      if (s !== sent) (der = t), (sent = s), k.dis({ r: "curseur", x: mil(x), y: mil(y), b: tenu });
    }
    g.fillStyle = "rgba(255,255,255,.1)", box(g, cx - lx - 36, cy - ly - 36, lx * 2 + 72, ly * 2 + 72, 36), g.fill();
    g.fillStyle = "rgba(255,255,255,.4)";
    const f = (a: number, px: number, py: number) => (g.save(), g.translate(px, py), g.rotate(a), g.beginPath(), g.moveTo(16, 0), g.lineTo(-8, -14), g.lineTo(-8, 14), g.fill(), g.restore());
    if (lx) f(0, cx + lx, cy), f(PI, cx - lx, cy);
    if (ly) f(PI / 2, cx, cy + ly), f(-PI / 2, cx, cy - ly);
    const px = cx + x * lx, py = cy + y * ly, r = min(R, 62) * (tenu ? 0.92 : 1);
    if (v.volant) return volant(g, cx, cy, min(w, h) * 0.4, x);
    if (v.assiette !== undefined) return assiette(g, v.assiette, px, py, r, t);
    g.fillStyle = "rgba(0,0,0,.35)", disc(g, px + 3, py + 8, r), g.fill(), (g.fillStyle = "#ff5d8f"), disc(g, px, py, r), g.fill(), (g.fillStyle = "rgba(255,255,255,.35)"), disc(g, px - r * 0.3, py - r * 0.34, r * 0.34, r * 0.24, -0.6), g.fill();
  }, true)), va = (e: PointerEvent) => {
    const [px, py, w, h] = ou(z, e);
    if (v.axe !== "y") x = clamp((px - w / 2) / max(1, w / 2 - M), -1, 1);
    if (v.axe !== "x") y = clamp((py - h / 2) / max(1, h / 2 - 54), -1, 1);
  };
  surZone(k, z, { bas: (e) => ((tenu = main = true), va(e)), bouge: (e) => tenu && va(e), haut: () => ((tenu = false), (der = 0)) });
  const dit = titre(k, v.dit), mot = k.el("p", { class: "motsecret" }, v.mot);
  // What one is after may change; not where the finger is.
  k.suivre((x) => x.t === "curseur" && ((v = x), (dit.textContent = x.dit), (mot.textContent = x.mot ?? "")));
  return [dit, v.mot && mot, z, v.assiette !== undefined && k.el("p", { class: "souffle" }, "Glissez l’assiette"), v.bouton && k.el("button", { class: "gros rose", onclick: () => (k.vibre(40), k.dis({ r: "ok" })) }, v.bouton)];
}
