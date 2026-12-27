// The labyrinth in the hand: the plan of the one who talks, the arrows of the one who walks.
import { chose, habitant, type Chose } from "./choses";
import { pas } from "./dedale";
import type { Main } from "./mallette";
import { box, disc, PI, sin, type G } from "./pinceau";
import type { Vue } from "./vues";

type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
const FONDS: Record<string, [string, string]> = { palais: ["#fff6e2", "#7a1238"], frigo: ["#eaf8ff", "#2b6f9c"], jardin: ["#e6f7d8", "#1f6b3a"], manoir: ["#ece6fb", "#4c3180"], metro: ["#f3f5f9", "#1d4188"], egouts: ["#dcefe2", "#2c5b46"], musee: ["#fff0e0", "#8d2f22"], boite: ["#fbe6f7", "#8a1f7a"], grenier: ["#fbeed8", "#6b3f1c"] }, RAILS = ["#ff5d8f", "#e0a100", "#2f9be0"];
const noms: Partial<Record<Chose | "asterion", string>> = { asterion: "Astérion", escalier: "l’escalier" };
function face(g: G, x: number, y: number, r: number) {
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50);
  g.strokeStyle = "#c98f12", (g.lineWidth = 12), (g.lineCap = "round");
  for (const s of [-1, 1]) g.beginPath(), g.moveTo(s * 20, -22), g.quadraticCurveTo(s * 48, -24, s * 40, -50), g.stroke();
  g.fillStyle = "#7a4a34", disc(g, 0, 0, 34, 38), g.fill(), (g.fillStyle = "#e0b08c"), disc(g, 0, 20, 24, 18), g.fill(), (g.fillStyle = "#2b1230");
  for (const s of [-1, 1]) disc(g, s * 13, -8, 5, 6), g.fill();
  g.restore();
}
const bouh = (k: Main, n: number) => {
  const b = k.el("button", { class: "bouh", onclick: () => (k.vibre(40), k.dis({ r: "pouvoir" })) }, `Bouh ! × ${n}`);
  return { b, lis: (q: number) => ((b.textContent = `Bouh ! × ${q}`), (b.disabled = q < 1)) };
};
export function plan(k: Main, v: Dit<"plan">) {
  const { el } = k, cri = v.gens.some(([q]) => q === "fantome") ? bouh(k, v.pouvoir) : null, legende = el("span", { class: "la" }, "");
  const dit = (x: Dit<"plan">) => legende.replaceChildren(noms[x.quoi] ?? "à trouver");
  dit(v);
  k.suivre((x) => x.t === "plan" && ((v = x), dit(x), cri?.lis(x.pouvoir)));
  if (v.vue === "boussole") {
    let a = 0;
    return [
      k.toile((g, w, h, t) => {
        const dx = (v.but % v.e.l) - (v.ici % v.e.l), dy = Math.floor(v.but / v.e.l) - Math.floor(v.ici / v.e.l), but = Math.atan2(dx, -dy), r = Math.min(w, h) * 0.4;
        a += Math.atan2(sin(but - a), Math.cos(but - a)) * 0.12;
        g.translate(w / 2, h / 2);
        g.fillStyle = "#fff6e2", disc(g, 0, 0, r), g.fill(), (g.strokeStyle = "#c98f12"), (g.lineWidth = r * 0.12), g.stroke();
        g.fillStyle = "#2b1230", (g.textAlign = "center"), (g.textBaseline = "middle"), (g.font = `400 ${r * 0.2}px Shrikhand, serif`);
        [["Haut", 0, -1], ["Bas", 0, 1], ["Gauche", -1, 0], ["Droite", 1, 0]].forEach(([m, x, y]) => g.fillText(m as string, (x as number) * r * 0.62, (y as number) * r * 0.76));
        g.rotate(a + 0.05 * sin(t * 9));
        g.fillStyle = "#ff4d6e", g.beginPath(), g.moveTo(0, -r * 0.62), g.lineTo(r * 0.13, 0), g.lineTo(-r * 0.13, 0), g.fill(), (g.fillStyle = "#8a93a8"), g.beginPath(), g.moveTo(0, r * 0.5), g.lineTo(r * 0.13, 0), g.lineTo(-r * 0.13, 0), g.fill();
      }, true, "plan"),
      cri?.b,
      el("h2", { style: "text-align:center" }, "C’est par là. À peu près."),
    ];
  }
  const retourne = v.vue === "tourne", miroir = v.vue === "miroir";
  return [
    k.toile((g, w, h, t) => {
      const e = v.e, a = Math.min(w / e.l, h / e.h), x = (w - a * e.l) / 2, y = (h - a * e.h) / 2, [fond, mur] = FONDS[e.decor], c = (i: number): [number, number] => {
        let cx = (i % e.l) + 0.5, cy = Math.floor(i / e.l) + 0.5;
        if (miroir || retourne) cx = e.l - cx;
        if (retourne) cy = e.h - cy;
        return [x + cx * a, y + cy * a];
      };
      g.fillStyle = fond, box(g, x - 6, y - 6, a * e.l + 12, a * e.h + 12, 12), g.fill();
      g.fillStyle = "#9fd8f2";
      for (const i of e.glace) box(g, c(i)[0] - a * 0.46, c(i)[1] - a * 0.46, a * 0.92, a * 0.92, a * 0.14), g.fill();
      g.strokeStyle = "#1f8f78", (g.lineWidth = Math.max(2, a * 0.08)), (g.lineCap = g.lineJoin = "round");
      for (const [i, d] of e.courants) {
        const r = miroir && d % 2 ? (d + 2) % 4 : retourne ? (d + 2) % 4 : d;
        g.fillStyle = "rgba(46,196,166,.3)", box(g, c(i)[0] - a * 0.44, c(i)[1] - a * 0.44, a * 0.88, a * 0.88, a * 0.14), g.fill();
        g.save(), g.translate(...c(i)), g.rotate((r * PI) / 2), g.beginPath(), g.moveTo(0, a * 0.26), g.lineTo(0, -a * 0.24), g.moveTo(-a * 0.18, -a * 0.06), g.lineTo(0, -a * 0.26), g.lineTo(a * 0.18, -a * 0.06), g.stroke(), g.restore();
      }
      e.gares.forEach((p, q) => p.forEach((i) => {
        g.fillStyle = RAILS[q], box(g, c(i)[0] - a * 0.32, c(i)[1] - a * 0.38, a * 0.64, a * 0.76, a * 0.14), g.fill();
        g.fillStyle = "#fff", (g.font = `400 ${a * 0.5}px Shrikhand, serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("ABC"[q], c(i)[0], c(i)[1] + a * 0.04);
      }));
      g.fillStyle = "#2b1230";
      for (const i of e.trous) disc(g, ...c(i), a * 0.3, a * 0.24), g.fill();
      for (const i of e.toiles) g.save(), g.translate(...c(i)), (g.strokeStyle = "#8a7a90"), (g.lineWidth = 2), [0.38, 0.24].forEach((r) => (disc(g, 0, 0, a * r), g.stroke())), g.beginPath(), g.moveTo(-a * 0.4, 0), g.lineTo(a * 0.4, 0), g.moveTo(0, -a * 0.4), g.lineTo(0, a * 0.4), g.stroke(), g.restore();
      for (const [i, q] of e.bonus) g.fillStyle = "rgba(255,201,77,.35)", disc(g, ...c(i), a * 0.4), g.fill(), chose(g, q, ...c(i), a * 0.3, t);
      if (e.cle >= 0 && !v.cle) chose(g, "cle", ...c(e.cle), a * 0.36, t);
      const p = 1 + 0.1 * sin(t * 5), [bx, by] = c(v.but);
      g.fillStyle = "rgba(46,196,166,.42)", disc(g, bx, by, a * 0.46 * p), g.fill();
      if (v.quoi === "asterion") face(g, bx, by, a * 0.36);
      else chose(g, v.quoi, bx, by, a * 0.36, t);
      g.strokeStyle = mur, (g.lineWidth = Math.max(3, a * 0.1)), g.beginPath();
      for (let i = 0; i < e.murs.length; i++) for (const d of [1, 2]) {
        if (pas(e, i, d) !== i) continue;
        const cx = i % e.l, cy = Math.floor(i / e.l), f = (px: number, py: number): [number, number] => [x + (miroir || retourne ? e.l - px : px) * a, y + (retourne ? e.h - py : py) * a];
        g.moveTo(...f(d === 1 ? cx + 1 : cx, d === 1 ? cy : cy + 1)), g.lineTo(...f(cx + 1, cy + 1));
      }
      g.stroke(), box(g, x, y, a * e.l, a * e.h, a * 0.1), g.stroke();
      if (e.porte && !v.cle) {
        const [[x1, y1], [x2, y2]] = e.porte.map(c);
        g.fillStyle = "#ffc94d", (g.strokeStyle = "#7a4522"), (g.lineWidth = 3), disc(g, (x1 + x2) / 2, (y1 + y2) / 2, a * 0.2), g.fill(), g.stroke();
      }
      for (const [q, i, d] of v.gens) {
        const r = miroir && d % 2 ? (d + 2) % 4 : retourne ? (d + 2) % 4 : d;
        if (q === "gardien") g.save(), g.translate(...c(i)), g.rotate((r * PI) / 2), (g.fillStyle = "rgba(255,190,40,.4)"), g.beginPath(), g.moveTo(0, 0), g.lineTo(-a * 0.6, -a * 2), g.lineTo(a * 0.6, -a * 2), g.fill(), g.restore();
        if (q === "double") g.fillStyle = "#b794ff", disc(g, ...c(i), a * 0.27), g.fill(), (g.fillStyle = "#fff"), (g.font = `400 ${a * 0.36}px Shrikhand, serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("?", c(i)[0], c(i)[1] + 2);
        else habitant(g, q, ...c(i), a * 0.38, t, r);
      }
      g.fillStyle = "#ff5d8f", (g.strokeStyle = "#fff"), (g.lineWidth = 3), disc(g, ...c(v.ici), a * 0.24 * p), g.fill(), g.stroke();
    }, true, "plan"),
    el("div", { class: "legende" }, el("span", { class: "vous" }, "l’autre"), legende, v.e.trous.length ? el("span", { class: "trou" }, "un trou !") : null),
    cri?.b,
    el("h2", { style: "text-align:center" }, v.dit),
  ];
}
export function fleches(k: Main, v: Dit<"fleches">) {
  const { el } = k, cri = v.pouvoir ? bouh(k, v.pouvoir) : null, b = (d: number, cls: string, dit: string) => {
    const non = v.axe !== undefined && d % 2 === v.axe, e = el("button", { class: cls, "aria-label": dit, disabled: non || undefined }, k.toile((g, w) => {
      g.translate(w / 2, w / 2), g.rotate((d * PI) / 2);
      g.fillStyle = "#2b1230", g.beginPath();
      for (const [x, y] of [[0, -0.3], [0.28, 0.02], [0.1, 0.02], [0.1, 0.28], [-0.1, 0.28], [-0.1, 0.02], [-0.28, 0.02]]) g.lineTo(x * w, y * w);
      g.fill();
    }));
    let id = 0;
    const va = () => (k.vibre(15), k.dis({ r: "va", d })), lache = () => clearInterval(id);
    e.addEventListener("pointerdown", (ev) => {
      if (non) return;
      e.setPointerCapture(ev.pointerId), va(), clearInterval(id);
      if (!v.dort) id = window.setInterval(va, 330);
    });
    for (const q of ["pointerup", "pointercancel"]) e.addEventListener(q, lache);
    k.fin(lache);
    return e;
  };
  k.suivre((x) => x.t === "fleches" && cri?.lis(x.pouvoir ?? 0));
  return [el("h2", { style: "text-align:center" }, v.dort ? "Vous ne faites que tourner" : v.axe === undefined ? "Vous êtes les jambes" : v.axe ? "Haut et bas, c’est vous" : "Gauche et droite, c’est vous"), el("div", { class: "croix" }, b(0, "n", "Haut"), b(3, "o", "Gauche"), b(1, "e", "Droite"), b(2, "s", "Bas")), cri?.b];
}
