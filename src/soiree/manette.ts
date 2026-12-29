// The telephone as a pad: the left thumb walks, the right one works. Nothing to look at.
import { objet } from "./cuisine-dessin";
import type { Main } from "./mallette";
import { clamp, disc, hypot, lerp, max, sin, write, type G } from "./pinceau";
import type { Vue } from "./vues";

type Dit<K extends Vue["t"]> = Extract<Vue, { t: K }>;
const mil = (x: number) => Math.round(x * 100) / 100;
/** The stick, born under the thumb wherever it lands; `dessine` paints over it. */
export function baton(k: Main, dessine?: (g: G, w: number, h: number, t: number) => void, tient: () => { soif: 0 | 1; objet: Extract<Vue, { t: "manche" }>["tient"] } = () => ({ soif: 0, objet: null })): HTMLElement {
  let id = -1, ox = 0, oy = 0, x = 0, y = 0, vx = 0, vy = 0, der = 0, sent = "0 0", bat = 0, fin = 0;
  const z = k.el("div", { class: "pave stick" }, k.toile((g, w, h, t) => {
    const s = `${mil(x)} ${mil(y)}`;
    // Said again every second, in case one was lost on the way; and three times that one has let go.
    if ((s !== sent && t - der > 0.045) || (id >= 0 ? t - der > 0.6 : fin > 0 && t - der > 0.18)) (fin = id >= 0 ? 3 : fin - 1), (der = t), (sent = s), k.dis({ r: "manche", x: mil(x), y: mil(y) });
    vx = lerp(vx, x, 0.5), (vy = lerp(vy, y, 0.5));
    const cx = id < 0 ? w / 2 : ox, cy = id < 0 ? h / 2 : oy, R = 58, penche = tient().soif ? 5 * sin(t * 3) : 0;
    g.fillStyle = "rgba(255,255,255,.07)", disc(g, cx, cy, R + 18), g.fill(), (g.strokeStyle = "rgba(255,255,255,.22)"), (g.lineWidth = 3), disc(g, cx, cy, R + 18), g.stroke();
    for (let q = 0; q < 4; q++) { const a = (q * Math.PI) / 2, X = cx + (R + 2) * Math.cos(a), Y = cy + (R + 2) * Math.sin(a); g.save(), g.translate(X, Y), g.rotate(a), (g.fillStyle = "rgba(255,255,255,.35)"), g.beginPath(), g.moveTo(8, 0), g.lineTo(-4, -8), g.lineTo(-4, 8), g.fill(), g.restore(); }
    g.fillStyle = "rgba(0,0,0,.3)", disc(g, cx + vx * R + 2, cy + vy * R + 6, 35), g.fill(), (g.fillStyle = tient().soif ? "#ffcf3f" : "#fff6e2"), disc(g, cx + vx * R + penche, cy + vy * R, 34), g.fill();
    const o = tient().objet; if (o) g.save(), g.translate(cx + vx * R + penche, cy + vy * R), objet(g, o, 0, -2, 22, t), g.restore();
    if (id < 0 && !bat) write(g, "Pouce ici", w / 2, h / 2 + R + 48, { size: 20, color: "rgba(255,255,255,.55)" });
    dessine?.(g, w, h, t);
  }, true));
  z.addEventListener("pointerdown", (e) => {
    const b = z.getBoundingClientRect();
    e.preventDefault(), (id = e.pointerId), (bat = 1);
    ox = clamp(e.clientX - b.left, 78, max(78, b.width - 78)), (oy = clamp(e.clientY - b.top, 78, max(78, b.height - 78)));
    try { z.setPointerCapture(id); } catch { /* Already gone. */ }
    va(e);
  });
  const va = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const b = z.getBoundingClientRect(), a = (e.clientX - b.left - ox) / 52, c = (e.clientY - b.top - oy) / 52, m = hypot(a, c), d = max(1, m);
    // The ring follows a thumb that has gone too far: so coming back is felt at once.
    if (m > 1.35) (ox += a * 52 * (1 - 1.35 / m)), (oy += c * 52 * (1 - 1.35 / m));
    (x = a / d), (y = c / d);
  };
  z.addEventListener("pointermove", va);
  for (const q of ["pointerup", "pointercancel", "lostpointercapture"] as const) z.addEventListener(q, (e) => { if ((e as PointerEvent).pointerId === id) (id = -1), (x = y = 0); });
  return z;
}
export function manche(k: Main, v: Dit<"manche">): (Node | string)[] {
  const z = baton(k, undefined, () => ({ soif: v.soif, objet: v.tient }));
  const bouton = (i: 0 | 1, c: string) => {
    const mot = k.el("span", {}), b = k.el("button", { class: "commande", style: `--c:${c}` }, mot);
    let tenu = false;
    const va2 = (oui: boolean) => (e: Event) => { e.preventDefault(); if (tenu === oui) return; (tenu = oui), b.classList.toggle("bas", oui), oui && k.vibre(18), k.dis({ r: "touche", i, b: oui }); };
    b.addEventListener("pointerdown", (e) => { va2(true)(e); try { b.setPointerCapture(e.pointerId); } catch { /* Already gone. */ } });
    for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(q, va2(false));
    return { b, pose: (s: string, repos: string) => ((mot.textContent = s || repos), b.classList.toggle("eteint", !s)) };
  };
  const A = bouton(0, "#2ec4a6"), B = bouton(1, "#ff8a1f"), pose = () => (A.pose(v.a, "Prendre"), B.pose(v.b, "Couper"));
  pose();
  k.suivre((q) => { if (q.t === "manche") (v = q), pose(); });
  return [k.el("div", { class: "pad" }, z, k.el("div", { class: "pad-boutons" }, A.b, B.b))];
}
