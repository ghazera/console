// A hand of four, and a small table to throw them on. One's own side is always at the bottom.
import { FICHES, HAUT, LARGE, PONTS, type Carte } from "./bataille";
import type { Main } from "./mallette";
import { box, clamp, disc, lerp, max, min, sin, write, type G } from "./pinceau";
import { carteDe, NOMS_CARTES, troupe } from "./troupes";
import { pave, rond } from "./traits";
import type { Vue } from "./vues";

type Dit<K extends Vue["t"]> = Extract<Vue, { t: K }>;
const ecrit = (g: G) => (s: string, x: number, y: number, w: number) => write(g, s, x, y, w < 0 ? { size: -w, color: "#fff", shade: "rgba(0,0,0,.45)" } : { size: w * 0.15, w, rows: 1, color: "#fff", shade: "rgba(0,0,0,.5)" });
export function arene(k: Main, v: Dit<"arene">): (Node | string)[] {
  // `prise`: the card in the hand; `doigt`: where it is held, or null when it only waits for a tap.
  let prise = -1, doigt: { x: number; y: number } | null = null, id = -1, mousse = v.mousse, recu = 0, now = 0, W = 1, H = 1, refus = -9, sorti = [0, 0, 0, 0], pose: { x: number; y: number; de: number; c: Carte } | null = null;
  const lieu = () => { const cw = (W - 34) / 4, ch = min(cw * 1.42, H * 0.29), fh = H - ch - 46, fw = min(W, fh * 0.86); return { cw, ch, fh, fw, fx: (W - fw) / 2, cy: H - ch }; };
  const reste = () => min(10, mousse + v.debit * (now - recu));
  const vers = (x: number, y: number): [number, number] => { const { fx, fw, fh } = lieu(), u = clamp((x - fx) / fw), w = clamp(1 - y / fh); return v.camp ? [(1 - w) * LARGE, (1 - u) * HAUT] : [w * LARGE, u * HAUT]; };
  const z = k.el("div", { class: "pave stick" }, k.toile((g, w, h, t) => {
    if (!recu) recu = t;
    (W = w), (H = h), (now = t);
    const { cw, ch, fh, fw, fx, cy } = lieu(), m = reste(), sort = prise >= 0 && FICHES[v.main[prise]].sort;
    // The table.
    pave(g, "#3a2036", fx, 0, fw, fh, 18), g.save(), box(g, fx, 0, fw, fh, 18), g.clip();
    pave(g, v.camp ? "#4d2a42" : "#2c4a5c", fx, 0, fw, fh / 2, 0), pave(g, v.camp ? "#2c4a5c" : "#4d2a42", fx, fh / 2, fw, fh / 2, 0);
    for (const p of PONTS) { const q = (v.camp ? HAUT - p : p) / HAUT; pave(g, "rgba(255,255,255,.08)", fx + fw * q - fw * 0.07, fh * 0.12, fw * 0.14, fh * 0.76, 10); }
    pave(g, { verre: "#e89a1c", nuage: "#7a5fa8", eau: "#2b9bd6", marcel: "#2b9bd6" }[v.f], fx, fh / 2 - 10, fw, 20, 0);
    for (const p of PONTS) { const q = (v.camp ? HAUT - p : p) / HAUT; pave(g, "#fff6e2", fx + fw * q - fw * 0.07, fh / 2 - 14, fw * 0.14, 28, 4); }
    // Where it may go.
    if (prise >= 0) (g.fillStyle = `rgba(123,224,166,${0.16 + 0.08 * sin(t * 6)})`), g.fillRect(fx, sort ? 0 : fh / 2 + 10, fw, sort ? fh : fh / 2), sort || ((g.fillStyle = "rgba(10,2,14,.45)"), g.fillRect(fx, 0, fw, fh / 2 + 10));
    v.tours.forEach((la, n) => {
      const eux = (n > 2 ? 1 : 0) !== v.camp, roi = n % 3 === 2, py = roi ? HAUT / 2 : PONTS[n % 3], q = (v.camp ? HAUT - py : py) / HAUT, d = (roi ? 1.25 : 3.1) / LARGE, x = fx + fw * q, y = eux ? fh * d : fh * (1 - d), c = (n > 2 ? 1 : 0) ? "#5cc9ff" : "#ff5d8f";
      la ? (rond(g, "rgba(0,0,0,.3)", x, y + 4, roi ? 19 : 14), rond(g, c, x, y, roi ? 18 : 13), rond(g, "rgba(255,255,255,.4)", x, y - 3, roi ? 9 : 6)) : write(g, "×", x, y, { size: 30, color: "rgba(255,255,255,.35)" });
    });
    if (pose && t - pose.de < 0.6) (g.strokeStyle = `rgba(255,255,255,${1 - (t - pose.de) / 0.6})`), (g.lineWidth = 4), disc(g, pose.x, pose.y, 14 + 70 * (t - pose.de)), g.stroke();
    if (prise >= 0 && doigt && doigt.y < fh) {
      const c = v.main[prise], y = sort ? doigt.y : max(doigt.y, fh / 2 + 24);
      if (sort) (g.fillStyle = "rgba(255,227,107,.3)"), disc(g, doigt.x, y, (FICHES[c].r / HAUT) * fw), g.fill();
      else rond(g, "rgba(0,0,0,.3)", doigt.x, y, 22, 10), (g.globalAlpha = 0.9), troupe(g, v.f, c, doigt.x, y, 0.56, 1, { t, marche: t, coup: 9 }), (g.globalAlpha = 1);
    } else if (prise >= 0) write(g, NOMS_CARTES[v.f][v.main[prise]][1], w / 2, fh * 0.27, { size: 21, w: fw * 0.86, rows: 3, color: "#fff6e2" });
    g.restore();
    // What is left to spend.
    pave(g, "rgba(0,0,0,.45)", 0, fh + 10, w, 24, 12), pave(g, "#8f3fd6", 0, fh + 10, max(24, (w * m) / 10), 24, 12), pave(g, "rgba(255,255,255,.3)", 8, fh + 14, max(6, (w * m) / 10 - 18), 5, 2);
    for (let q = 1; q < 10; q++) (g.fillStyle = "rgba(20,8,26,.6)"), g.fillRect((w * q) / 10 - 1, fh + 10, 2, 24);
    write(g, String(Math.floor(m)), 24, fh + 22, { size: 21, color: "#fff" });
    v.main.forEach((c, i) => {
      const tire = prise === i && doigt && doigt.y < fh;
      sorti[i] = lerp(sorti[i], prise === i ? 1 : 0, 0.3);
      if (tire) return;
      const x = 5 + i * (cw + 8), y = cy - 12 * sorti[i] + (t - refus < 0.4 && prise === i ? 4 * sin(t * 60) : 0);
      carteDe(g, v.f, c, FICHES[c].prix, x, y, cw, ch - 6, t, { gris: FICHES[c].prix > m, nom: NOMS_CARTES[v.f][c][0], ecrit: ecrit(g) });
      if (prise === i) (g.strokeStyle = "#ffe36b"), (g.lineWidth = 4), box(g, x, y, cw, ch - 6, cw * 0.13), g.stroke();
    });
  }, true));
  const ou = (e: PointerEvent) => { const b = z.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H }; };
  const lache = (p: { x: number; y: number }) => {
    const { fh } = lieu(), c = v.main[prise];
    if (prise < 0 || p.y > fh) return false;
    if (FICHES[c].prix > reste()) return (refus = now), k.vibre([20, 30, 20]), false;
    const y = FICHES[c].sort ? p.y : max(p.y, fh / 2 + 24), [X, Y] = vers(p.x, y);
    (mousse = reste() - FICHES[c].prix), (recu = now), (pose = { x: p.x, y, de: now, c });
    k.vibre(25), k.dis({ r: "arene", c: prise, x: Math.round(X * 100) / 100, y: Math.round(Y * 100) / 100 }), (prise = -1);
    return true;
  };
  z.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const p = ou(e), { cw, cy, fh } = lieu();
    (id = e.pointerId);
    try { z.setPointerCapture(id); } catch { /* Already gone. */ }
    if (p.y > cy - 14) { const i = clamp(Math.floor((p.x - 5) / (cw + 8)), 0, 3); (prise = prise === i ? -1 : i), (doigt = p), prise >= 0 && k.vibre(10); }
    else if (prise >= 0 && p.y < fh) doigt = p;
  });
  z.addEventListener("pointermove", (e) => { if (e.pointerId === id && doigt) doigt = ou(e); });
  z.addEventListener("pointerup", (e) => { if (e.pointerId !== id) return; const p = ou(e); if (doigt) lache(p); (doigt = null), (id = -1); });
  z.addEventListener("pointercancel", () => ((doigt = null), (id = -1)));
  const mot = k.el("span", {}), bois = k.el("button", { class: "gros boire" }, mot);
  const dit = () => { const q = v.f === "nuage" ? "Une taffe" : v.f === "eau" ? "Une gorgée d’eau" : "Une gorgée"; (mot.textContent = v.gorgees ? `${q} : +4  (${v.gorgees})` : "Plus rien à boire"), bois.toggleAttribute("disabled", !v.gorgees); };
  bois.addEventListener("click", () => { if (v.gorgees) k.vibre(30), k.dis({ r: "arene_bois" }); });
  dit();
  k.suivre((q) => { if (q.t !== "arene") return; if (prise >= 0 && q.main[prise] !== v.main[prise]) prise = -1; (v = q), (mousse = q.mousse), (recu = now), dit(); });
  return [z, bois];
}
