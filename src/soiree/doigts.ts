// Telephones where one finger is enough, if it does not tremble.
import type { Main } from "./mallette";
import { feu } from "./papier-dessin";
import { clamp, disc, hypot, lerp, max, min, sin, type G } from "./pinceau";
import type { Vue } from "./vues";

type Dit<K extends Vue["t"]> = Extract<Vue, { t: K }>;
type Enfants = (Node | string | null | false | undefined)[];
const mil = (x: number) => Math.round(x * 1000) / 1000;
/** The sheet from above. The hot end floats a little higher than the finger; the button brings it down. */
export function braise(k: Main, v: Dit<"braise">): Enfants {
  let x = 0.55, y = 0.35, doigt = false, bas = false, h = 1, der = 0, sent = "", feuille: HTMLCanvasElement | null = null, vus = "", traces: { x: number; y: number; r: number }[] = [], tenu = 0, avant = 0, colle = false;
  const peau = (s: string) => {
    if (s === vus && feuille) return feuille;
    vus = s, traces = [];
    const c = (feuille = document.createElement("canvas"));
    c.width = c.height = 64;
    const g = c.getContext("2d")!, im = g.createImageData(64, 64);
    for (let i = 0; i < 4096; i++) {
      const b = (s.charCodeAt(Math.floor(i / 6)) - 48) >> (5 - (i % 6)) & 1, o = i * 4;
      im.data[o] = 26, im.data[o + 1] = 12, im.data[o + 2] = 24, im.data[o + 3] = b ? 255 : 0;
    }
    g.putImageData(im, 0, 0);
    return c;
  };
  const z = k.el("div", { class: "pave torche" }, k.toile((g: G, w, H, t) => {
    const R = min(w, H) * 0.46, cx = w / 2, cy = H / 2, dt = min(0.05, t - avant);
    avant = t, (h = lerp(h, bas ? 0 : 1, 0.35)), (tenu = bas ? tenu + dt : 0);
    if (v.tour && t - der > 0.045) {
      const s = `${mil(x)} ${mil(y)} ${bas}`;
      if (s !== sent) (der = t), (sent = s), k.dis({ r: "braise", x: mil(x), y: mil(y), b: bas });
    }
    g.fillStyle = "rgba(0,0,0,.35)", disc(g, cx + 3, cy + 8, R * 1.03), g.fill();
    const l = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
    l.addColorStop(0, v.noir ? "#5a4a58" : "#fffdf6"), l.addColorStop(1, v.noir ? "#2c1f30" : "#d9cfbf");
    g.fillStyle = l, disc(g, cx, cy, R), g.fill();
    g.save(), disc(g, cx, cy, R), g.clip();
    if (!v.aveugle) for (const q of v.poudre ?? []) for (let i = 0; i < 3; i++) (g.fillStyle = "#2a222c"), disc(g, cx + q[0] * R + 3 * sin(i * 2.4 + q[0] * 90), cy + q[1] * R + 3 * sin(i * 4 + q[1] * 90), 2.4), g.fill();
    const c = peau(v.aveugle ? "0" : v.trous);
    // Brown first, a little larger; then the hole.
    g.imageSmoothingEnabled = true, (g.globalAlpha = 0.45), (g.filter = "none");
    for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) g.drawImage(c, cx - R + a, cy - R + b, R * 2, R * 2);
    g.globalAlpha = 1, g.drawImage(c, cx - R, cy - R, R * 2, R * 2);
    if (bas && tenu > 0.12) { const d = traces[traces.length - 1]; if (!d || hypot(d.x - x, d.y - y) > 0.012 || d.r < 0.02 + tenu * 0.03) traces.push({ x, y, r: 0.02 + min(0.1, tenu * 0.03) }), traces.length > 400 && traces.shift(); }
    for (const q of traces) (g.fillStyle = "#5b3318"), disc(g, cx + q.x * R, cy + q.y * R, (q.r + 0.02) * R), g.fill();
    for (const q of traces) (g.fillStyle = "#1a0c18"), disc(g, cx + q.x * R, cy + q.y * R, q.r * R), g.fill();
    g.restore();
    g.strokeStyle = "#c2263c", (g.lineWidth = 6), disc(g, cx, cy, R), g.stroke();
    if (v.aveugle) (g.fillStyle = "rgba(60,30,50,.5)"), (g.font = `900 ${R * 0.9}px 'Archivo Variable', sans-serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("?", cx, cy);
    // The coin.
    const px = cx + v.piece[0] * R, py = cy + v.piece[1] * R, r = 0.19 * R, o = g.createLinearGradient(px - r, py - r, px + r, py + r);
    o.addColorStop(0, "#ffe9a0"), o.addColorStop(0.5, "#d9a441"), o.addColorStop(1, "#8a5d1a");
    if (!v.aveugle) g.fillStyle = "rgba(0,0,0,.35)", disc(g, px + 3, py + 5, r), g.fill(), (g.fillStyle = o), disc(g, px, py, r), g.fill(), (g.strokeStyle = "rgba(90,55,10,.6)"), (g.lineWidth = 2), disc(g, px, py, r * 0.82), g.stroke();
    if (!v.tour) return;
    const tx = cx + x * R, ty = cy + y * R, e = 0.5;
    if (v.axe) {
      // Only one way to go: the rest is in somebody else's hand.
      const X = v.axe === "x"; g.strokeStyle = "rgba(255,106,36,.85)", (g.lineWidth = 4), g.setLineDash([9, 8]), g.beginPath(), X ? (g.moveTo(tx, cy - R), g.lineTo(tx, cy + R)) : (g.moveTo(cx - R, ty), g.lineTo(cx + R, ty)), g.stroke(), g.setLineDash([]), (g.fillStyle = "#ff6a24");
      for (const s of [-1, 1]) { const a = X ? tx + s * 34 : cx, b = X ? cy : ty + s * 34; g.beginPath(), X ? (g.moveTo(a + s * 16, b), g.lineTo(a, b - 13), g.lineTo(a, b + 13)) : (g.moveTo(a, b + s * 16), g.lineTo(a - 13, b), g.lineTo(a + 13, b)), g.fill(); }
      return;
    }
    if (v.pose) return void (g.save(), g.translate(tx, ty), g.rotate(-0.12), (g.fillStyle = "#e9b487"), (g.shadowColor = "rgba(0,0,0,.35)"), (g.shadowBlur = 8), g.beginPath(), g.arc(-R * 0.13, 0, R * 0.085, 1.57, 4.71), g.arc(R * 0.13, 0, R * 0.085, 4.71, 7.85), g.fill(), (g.shadowBlur = 0), (g.fillStyle = "#f8e4d0"), g.fillRect(-R * 0.075, -R * 0.085, R * 0.15, R * 0.17), g.restore());
    if (!bas) (g.strokeStyle = "rgba(255,120,40,.7)"), (g.lineWidth = 2), g.setLineDash([4, 5]), disc(g, tx, ty, 11 + 2 * sin(t * 5)), g.stroke(), g.setLineDash([]);
    g.save(), g.translate(tx, ty), g.scale(e, e), feu(g, v.outil, 0, 0, 46 * h, t, { bas, cote: x > 0 ? -1 : 1, reste: v.outil === "allumette" ? clamp(v.reste / 9) : 1 }), g.restore();
  }, true));
  let id = -1;
  const va = (e: PointerEvent) => {
    const b = z.getBoundingClientRect(), R = min(b.width, b.height) * 0.46, a = (e.clientX - b.left - b.width / 2) / R, c = (e.clientY - b.top - b.height / 2 - 58) / R, d = max(1, hypot(a, c) / 0.95);
    (x = v.axe === "y" ? 0 : a / d), (y = v.axe === "x" ? 0 : c / d);
  };
  z.style.touchAction = "none";
  z.addEventListener("pointerdown", (e) => { e.preventDefault(), (id = e.pointerId), (doigt = true), va(e); try { z.setPointerCapture(id); } catch { /* gone already */ } });
  z.addEventListener("pointermove", (e) => doigt && e.pointerId === id && va(e));
  for (const q of ["pointerup", "pointercancel"]) z.addEventListener(q, () => (doigt = false));
  const b = k.el("button", { class: "gros rose bruler" }, "Brûler"), met = (oui: boolean) => (e: Event) => {
    e.preventDefault();
    if (bas === oui || (oui && !v.tour)) return;
    bas = oui, b.classList.toggle("bas", oui), (der = 0), k.vibre(oui ? 30 : 12), oui && !v.pose && k.bip(180, 0.3, "sawtooth", 90);
    if (oui && v.pose && !colle) (colle = true), k.dis({ r: "braise", x: mil(x), y: mil(y), b: true }), (b.style.visibility = "hidden");
  };
  b.style.touchAction = "none";
  b.addEventListener("pointerdown", (e) => { met(true)(e); try { b.setPointerCapture(e.pointerId); } catch { /* gone already */ } });
  for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(q, met(false));
  // For the others: a breath, sometimes.
  const s = k.el("button", { class: "gros rose bruler", style: "background:#2f8fd8;color:#fff", onpointerdown: (e: Event) => { e.preventDefault(); if (!v.souffle) return; k.dis({ r: "vent" }), k.vibre(18), (s.style.transform = "translateY(6px)"), setTimeout(() => (s.style.transform = ""), 80); } });
  const dit = k.el("h2", { style: "text-align:center" }), pose = () => {
    dit.textContent = v.tour ? v.dit : v.qui;
    if (!v.pose) colle = false;
    const air = v.souffle !== undefined && !v.tour;
    (b.style.display = air ? "none" : ""), (s.style.display = air ? "" : "none"), (s.textContent = !v.souffle ? "Plus de souffle" : v.souffle > 9 ? "Souffler !" : `Souffler (${v.souffle})`), (s.style.opacity = v.souffle ? "1" : ".45");
    b.style.visibility = v.tour && !colle ? "visible" : "hidden", (b.textContent = v.pose ? "Coller" : "Brûler");
    if (!v.tour) bas = false, b.classList.remove("bas");
  };
  pose();
  k.suivre((q) => q.t === "braise" && ((v = q), pose()));
  return [dit, z, b, s];
}
