// The living room, through a telephone: what its lens sees, and on top of it what is not there. Turned with the whole body.
import type { Capteurs } from "./capteurs";
import { cap, DEG, DEMI, ecart, OEIL, oriente, pente, type Piece, pose, type Pose, TEMOIN, touche, tour, type V3, vers, voit } from "./logis";
import { cadre, habitant, LOCATAIRES, objet, platre, tache, trou } from "./logis-gens";
import { image } from "./maison-dessin";
import type { Main } from "./mallette";
import { ENCRE, plein } from "./pantins";
import { abs, back, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, random, sin, TAU, write, type G } from "./pinceau";
import { toileDe } from "./traits";
import type { Vue } from "./vues";

type V = Extract<Vue, { t: "logis" }>;
const now = () => performance.now() / 1000, mil = (x: number) => Math.round(x * 1000) / 1000;
// What stays from one view to the next: where the wall is, how it is held, what is being filmed.
let nord: number | null = null, brut: [number, number, number] | null = null, brutDe = -9, main: [number, number] = [0, 0], flux: MediaStream | null = null, coupe = 0, refuse = false, demiVrai = DEMI;
const film = document.createElement("video"); (film.muted = true), (film.playsInline = true), film.setAttribute("playsinline", ""), (film.autoplay = true);
let ecoute_ = false;
const ecoute = () => { if (ecoute_) return; (ecoute_ = true), addEventListener("deviceorientation", (e) => { if (e.alpha === null || e.beta === null) return; (brut = [e.alpha, e.beta, e.gamma ?? 0]), (brutDe = now()); }); };
const ecran = () => (screen.orientation as ScreenOrientation | undefined)?.angle ?? Number((window as { orientation?: number }).orientation ?? 0);
const tourne = () => brut && now() - brutDe < 1.5;
/** How the telephone is held, right now. A thumb does it, where nothing can be felt. */
const tenu = (): Pose => (tourne() ? oriente(...brut!, ecran(), nord ?? 0) : pose(...main));
/** Straight at the wall: from now on, that is the front. */
export const cale = () => { if (tourne()) nord = -cap(oriente(...brut!, ecran(), 0)[2]); main = [0, 0]; };
async function ouvre() {
  clearTimeout(coupe); if (refuse || (flux && flux.getVideoTracks()[0]?.readyState === "live")) return void film.play().catch(() => 0);
  try { const m = navigator.mediaDevices as MediaDevices | undefined; if (!m?.getUserMedia) throw new Error("no camera"); const s = await m.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); (flux = s), (film.srcObject = s), await film.play().catch(() => 0); } catch { refuse = true; }
}
export interface Fen { q: Pose; c: number; p: number; w: number; h: number; F: number; /** What is really seen of the glass: left, right, top, bottom. */ g: number; d: number; t: number; b: number; /** Points on the glass. */ la: (v: V3) => { x: number; y: number; k: number; z: number } | null }
/** Something flat, stuck on a wall: laid down as it would be seen. Two hundred by two hundred. */
export function colle(g: G, f: Fen, p: V3, x: V3, y: V3, peins: (g: G) => void) {
  const c = f.la(p), a = f.la([p[0] + x[0], p[1] + x[1], p[2] + x[2]]), b = f.la([p[0] - y[0], p[1] - y[1], p[2] - y[2]]); if (!c || !a || !b || hypot(c.x - f.w / 2, c.y - f.h / 2) > hypot(f.w, f.h) + 200) return;
  g.save(), g.transform((a.x - c.x) / 100, (a.y - c.y) / 100, (b.x - c.x) / 100, (b.y - c.y) / 100, c.x, c.y), g.translate(-100, -100), peins(g), g.restore();
}
/** Two arrows lying on a surface, from the way out of it. */
export const couche = (n: V3, r: number, a = 0): [V3, V3] => { const x: V3 = abs(n[1]) > 0.7 ? [1, 0, 0] : [n[2], 0, -n[0]], y: V3 = abs(n[1]) > 0.7 ? [0, 0, -1] : [0, 1, 0], c = cos(a) * r, s = sin(a) * r; return [[x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s], [y[0] * c - x[0] * s, y[1] * c - x[1] * s, y[2] * c - x[2] * s]]; };
function fenetre(k: Main, sens: Capteurs, piece: () => Piece | undefined, peins: (g: G, f: Fen, t: number) => void, dit: boolean) {
  ecoute(), void ouvre(); let der = 0, dernier = "", bas = false;
  const etat: Fen = { q: tenu(), c: 0, p: 0, w: 1, h: 1, F: 400, g: 0, d: 1, t: 0, b: 1, la: () => null }; let mesure = -9;
  const verre = k.toile((g, w, h, t) => {
    const q = tenu(), vw = film.videoWidth, vh = film.videoHeight, voitOn = !!flux && vw > 0, d = voitOn ? demiVrai * min(1, vh / vw) : DEMI, F = (voitOn ? (vh * max(w / vw, h / vh)) / 2 : h / 2) / d;
    Object.assign(etat, { q, c: cap(q[2]), p: pente(q[2]), w, h, F, la: (v: V3) => { const a = voit(q, v); return a && a[2] > 0.05 ? { x: w / 2 + a[0] * F, y: h / 2 - a[1] * F, k: F / a[2], z: a[2] } : null; } });
    if (now() - mesure > 0.35) { mesure = now(); const r = verre.getBoundingClientRect(); (etat.g = max(0, -r.left)), (etat.d = min(w, innerWidth - r.left)), (etat.t = max(0, -r.top)), (etat.b = min(h, innerHeight - r.top)); }
    if (!voitOn) filDeFer(g, etat, piece() ?? TEMOIN);
    peins(g, etat, t);
    if (dit && t - der > 0.075) { const s = `${mil(etat.c)} ${mil(etat.p)} ${bas}`; if (s !== dernier || t - der > 0.8) (der = t), (dernier = s), k.dis({ r: "oeil360", c: mil(etat.c), p: mil(etat.p), b: bas }); }
  }, true, "verre");
  // Without a gyroscope: a thumb turns the room.
  let doigt: [number, number] | null = null; verre.addEventListener("pointerdown", (e) => (doigt = [e.clientX, e.clientY])), verre.addEventListener("pointermove", (e) => { if (!doigt || tourne()) return; main = [tour(main[0] - (e.clientX - doigt[0]) * 0.006), clamp(main[1] + (e.clientY - doigt[1]) * 0.006, -1.45, 1.45)], (doigt = [e.clientX, e.clientY]); }); for (const x of ["pointerup", "pointercancel"]) verre.addEventListener(x, () => (doigt = null));
  // Kept a moment: the next view will want it too.
  k.fin(() => (coupe = window.setTimeout(() => (flux?.getTracks().forEach((t) => t.stop()), (flux = null)), 2500))); void sens;
  return { node: k.el("div", { class: "logis-verre" }, film, verre), etat, verre, tient: (b: boolean) => ((bas = b), (der = 0)) };
}
/** Nothing to film with: at least the corners. */
function filDeFer(g: G, f: Fen, p: Piece) {
  const q = g.createLinearGradient(0, 0, 0, f.h); q.addColorStop(0, "#1b2340"), q.addColorStop(1, "#2c1f38"), (g.fillStyle = q), g.fillRect(0, 0, f.w, f.h); const s = -p.oeil, h = p.haut - p.oeil;
  const trait = (a: V3, b: V3) => { let on = false; g.beginPath(); for (let i = 0; i <= 14; i++) { const v = f.la([lerp(a[0], b[0], i / 14), lerp(a[1], b[1], i / 14), lerp(a[2], b[2], i / 14)]); if (v) on ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y); on = !!v; } g.stroke(); }; (g.strokeStyle = "rgba(140,220,255,.65)"), (g.lineWidth = 2.5);
  p.coins.forEach((a, i) => { const b = p.coins[(i + 1) % p.coins.length]; trait([a[0], s, a[1]], [b[0], s, b[1]]), trait([a[0], h, a[1]], [b[0], h, b[1]]), trait([a[0], s, a[1]], [a[0], h, a[1]]); }); g.strokeStyle = "rgba(140,220,255,.16)"; for (let i = -6; i <= 6; i++) trait([i * 0.6, s, -3.6], [i * 0.6, s, 3.6]), trait([-3.6, s, i * 0.6], [3.6, s, i * 0.6]);
}
const mire = (g: G, f: Fen, t: number, c = "#fff", r = 26, u = 0) => { const x = f.w / 2, y = f.h / 2; for (const [col, w] of [["rgba(0,0,0,.45)", 7], [c, 3.4]] as const) { (g.strokeStyle = col), (g.lineWidth = w), g.beginPath(), g.arc(x, y, r + 2 * sin(t * 4), 0, TAU), g.stroke(); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2; g.beginPath(), g.moveTo(x + cos(a) * (r + 8), y + sin(a) * (r + 8)), g.lineTo(x + cos(a) * (r + 18), y + sin(a) * (r + 18)), g.stroke(); } } (g.fillStyle = c), disc(g, x, y, 3.4), g.fill(); if (u > 0) (g.strokeStyle = "#ffd23f"), (g.lineWidth = 8), g.beginPath(), g.arc(x, y, r + 10, -PI / 2, -PI / 2 + TAU * clamp(u)), g.stroke(); };
/** What is filmed now, small, with the way it was held. */
function prends(k: Main, f: Fen, g: "coin" | "tour" | "bas", i: number) {
  const vw = film.videoWidth, vh = film.videoHeight; if (!flux || !vw) return false; const z = min(1, 640 / max(vw, vh)), c = toileDe(Math.round(vw * z), Math.round(vh * z), (q) => q.drawImage(film, 0, 0, Math.round(vw * z), Math.round(vh * z))); let d = ""; for (let q = 0.68; q > 0.25 && (!d || d.length > 84000); q -= 0.12) d = c.toDataURL("image/jpeg", q);
  const sur = Math.ceil(d.length / 44000), m = [...f.q.flat().map((x) => Math.round(x * 1e4) / 1e4), mil(demiVrai * min(1, vh / vw))]; for (let n = 0; n < sur; n++) k.dis({ r: "vue360", g, i, k: n, sur, d: d.slice(n * 44000, (n + 1) * 44000), m }); return true;
}
export function logisTel(k: Main, v: V, sens: Capteurs): (Node | string)[] {
  const { el, dis } = k; if (v.demi) demiVrai = v.demi;
  const mot = el("h2", {}, v.mot), dit = (a: string, f?: Fen) => dis({ r: "logis", a, ...(f && { c: mil(f.c), p: mil(f.p) }) }), suis = (f: (q: V) => void) => k.suivre((q) => { if (q.t === "logis") (v = q), (mot.textContent = q.mot), f(q); });
  const gros = (s: string, f: () => void, c = "") => el("button", { class: `gros ${c}`, onclick: f }, s), petit = (s: string, f: () => void) => el("button", { class: "petit", onclick: f }, s);
  let eclair = 0; const flash = (g: G, f: Fen, t: number) => { const u = 1 - (now() - eclair) * 5; void t; if (u > 0) (g.fillStyle = `rgba(255,255,255,${u * 0.8})`), g.fillRect(0, 0, f.w, f.h); };
  const sol = (): number => -(v.piece?.oeil ?? OEIL), vibre = k.vibre;
  switch (v.ph) {
    case "mire": {
      const F = fenetre(k, sens, () => v.piece, (g, f, t) => mire(g, f, t, "#ffd23f", 40 + 4 * sin(t * 3)), false), b = gros("C’est le mur", () => { cale(), vibre(30), k.bip(660, 0.09, "sine", 990), b.classList.add("attend"), (b.textContent = "Calé"), dit("mire"); }, "or");
      return [F.node, el("div", { class: "logis" }, mot, el("div", { class: "ressort" }), b)];
    }
    case "coins": {
      const poses: number[] = [], F = fenetre(k, sens, () => undefined, (g, f, t) => {
        const l = [...(v.coins ?? [])], d = max(0.7, min(8, OEIL / Math.tan(max(8 * DEG, -f.p)))), ici: [number, number] = [d * sin(f.c), -d * cos(f.c)], bas = f.p < -8 * DEG, pts = l.length < 4 && bas ? [...l, ici] : l;
        // Tape on the floor, from one corner to the next.
        const ruban = (a: [number, number], b: [number, number], vif: boolean) => { let on = false; g.beginPath(); for (let i = 0; i <= 20; i++) { const q = f.la([lerp(a[0], b[0], i / 20), -OEIL, lerp(a[1], b[1], i / 20)]); if (q) on ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); on = !!q; } (g.lineCap = "round"), (g.strokeStyle = "rgba(10,6,20,.6)"), (g.lineWidth = 12), g.stroke(), (g.strokeStyle = vif ? "#7ef0ff" : "#ffd23f"), (g.lineWidth = 6), g.setLineDash(vif ? [12, 12] : []), (g.lineDashOffset = -t * 40), g.stroke(), g.setLineDash([]); };
        for (let i = 0; i + 1 < pts.length; i++) ruban(pts[i], pts[i + 1], i + 1 === l.length); if (l.length >= 3) ruban(pts[pts.length - 1], pts[0], l.length < 4);
        l.forEach((c, i) => { const q = f.la([c[0], -OEIL, c[1]]), u = back(clamp((now() - (poses[i] ?? 0)) * 3)); if (!q) return; const h = 60 * u; g.beginPath(), g.moveTo(q.x, q.y), g.quadraticCurveTo(q.x - 26 * u, q.y - h * 0.7, q.x, q.y - h * 1.5), g.quadraticCurveTo(q.x + 26 * u, q.y - h * 0.7, q.x, q.y), plein(g, "#ff5d8f", 3.5), write(g, String(i + 1), q.x, q.y - h * 0.9, { size: 24 * u + 0.1 }); });
        mire(g, f, t, bas ? "#7ef0ff" : "rgba(255,255,255,.45)"), flash(g, f, t);
      }, false);
      const ici = gros("Ici", () => { const f = F.etat; if (f.p > -8 * DEG) return void (vibre([40, 40, 40]), (aide.textContent = "Plus bas : là où le mur touche le sol.")); (aide.textContent = ""), (poses[(v.coins ?? []).length] = now()), vibre(30), k.bip(520 + 110 * (v.coins ?? []).length, 0.1, "triangle"), prends(k, f, "coin", (v.coins ?? []).length), dit("coin", f); }, "or"), aide = el("p", { class: "aide" }, "Le bout de la pièce, là où le mur touche le sol."), efface = petit("Corriger", () => dit("efface")), maj = () => (efface.hidden = !(v.coins ?? []).length); maj(), suis(maj);
      return [F.node, el("div", { class: "logis" }, mot, el("div", { class: "ressort" }), aide, ici, el("div", { class: "rang-petits" }, efface, petit("Sans scanner", () => dit("sans"))))];
    }
    case "plafond": {
      const F = fenetre(k, sens, () => undefined, (g, f, t) => { const ok = f.p > 6 * DEG; for (const c of v.coins ?? []) { const a = f.la([c[0], -OEIL, c[1]]), b = f.la([c[0], 1.2, c[1]]); if (a && b) (g.strokeStyle = "#ffd23f"), (g.lineWidth = 6), g.setLineDash([10, 12]), (g.lineDashOffset = -t * 50), g.beginPath(), g.moveTo(a.x, a.y), g.lineTo(b.x, b.y), g.stroke(), g.setLineDash([]); } mire(g, f, t, ok ? "#7ef0ff" : "rgba(255,255,255,.45)"); }, false);
      return [F.node, el("div", { class: "logis" }, mot, el("div", { class: "ressort" }), el("p", { class: "aide" }, "N’importe quel coin, là où il rejoint le plafond."), gros("Ici", () => (F.etat.p > 6 * DEG ? (vibre(30), k.bip(880, 0.12, "triangle"), dit("plafond", F.etat)) : vibre([40, 40, 40])), "or"))];
    }
    case "tour": case "bas": {
      const haut = v.ph === "tour", N = haut ? 18 : 7, P = haut ? 0 : -52 * DEG, faits = new Array<number>(N).fill(0), but = (i: number) => vers((i / N) * TAU, P); let avant: V3 | null = null, vite = 0, tempsDe = now(), trop = 0, fini = false; const debut = now();
      const F = fenetre(k, sens, () => v.piece, (g, f, t) => {
        const T = now(), dt = max(0.001, T - tempsDe); if (avant) vite = lerp(vite, ecart(avant, f.q[2]) / dt, 0.2); (avant = f.q[2]), (tempsDe = T); if (vite > 1.25) trop = T;
        for (let i = 0; i < N; i++) { const a = faits[i], q = f.la(but(i)); if (!q) continue; const u = a ? (T - a) * 2.6 : 0, pres = clamp(1 - ecart(f.q[2], but(i)) / 0.5); if (u >= 1) continue; g.save(), (g.globalAlpha = 1 - u), g.translate(q.x, q.y), g.scale(1 + u * 1.4, 1 + u * 1.4), disc(g, 0, 0, 20 + 12 * pres), plein(g, a ? "#7be0a6" : `rgba(255,210,63,${0.5 + 0.5 * pres})`, 3.4), disc(g, 0, 0, 7), plein(g, "#fffdf4", 2.6), g.restore(); }
        if (!fini && T - debut > 0.5 && vite < 0.62) for (let i = 0; i < N; i++) if (!faits[i] && ecart(f.q[2], but(i)) < (haut ? 6 : 9) * DEG) { if (!prends(k, f, v.ph as "tour", i)) break; (faits[i] = T), (eclair = T), vibre(18), k.bip(420 + 26 * faits.filter(Boolean).length, 0.06, "triangle"); break; }
        // A dial, as on a film camera: what is done, what is left, where one is.
        const n = faits.filter(Boolean).length, cx = f.w / 2, cy = f.b - 118, R = 52; (g.fillStyle = "rgba(10,6,20,.6)"), disc(g, cx, cy, R + 14), g.fill(); for (let i = 0; i < N; i++) (g.strokeStyle = faits[i] ? "#7be0a6" : "rgba(255,255,255,.28)"), (g.lineWidth = 10), g.beginPath(), g.arc(cx, cy, R, ((i - 0.4) / N) * TAU - PI / 2, ((i + 0.4) / N) * TAU - PI / 2), g.stroke(); g.save(), g.translate(cx, cy), g.rotate(f.c), g.beginPath(), g.moveTo(0, -R + 9), g.lineTo(9, -14), g.lineTo(-9, -14), g.closePath(), (g.fillStyle = "#ffd23f"), g.fill(), g.restore(), write(g, String(N - n), cx, cy + 4, { size: 26 });
        if (T - trop < 0.7) write(g, "Plus lentement", cx, f.h * 0.3, { size: 34, color: "#ffd23f" }); else if (abs(f.p - P) > 16 * DEG) write(g, haut ? (f.p > 0 ? "Un peu plus bas" : "Un peu plus haut") : f.p > P ? "Regardez vos pieds" : "Un peu plus haut", cx, f.h * 0.3, { size: 30 });
        flash(g, f, t); if (n === N && !fini) (fini = true), vibre([30, 40, 60]), dit(v.ph);
      }, false);
      // Not every angle can be reached behind a sofa.
      const assez = petit("Ça suffira", () => !fini && ((fini = true), dit(v.ph))); (assez.hidden = true), k.fin(() => clearInterval(id)); const id = setInterval(() => (assez.hidden = !(faits.filter(Boolean).length >= N * 0.55 || now() - debut > 26)), 400);
      return [F.node, el("div", { class: "logis" }, mot, el("div", { class: "ressort" }), el("div", { class: "creux" }), el("div", { class: "rang-petits" }, assez))];
    }
    case "tire": case "bouche": return combat(k, v, sens, mot, suis);
    case "peint": return peint(k, v, sens, mot, suis);
    case "cache": {
      const P = () => v.piece ?? TEMOIN; let pris = false; const F = fenetre(k, sens, P, (g, f, t) => {
        const q = touche(P(), f.q[2]), [x, y] = couche(q.n, 0.24); if (v.fini) return void mire(g, f, t, "rgba(255,255,255,.4)"); colle(g, f, q.p, x, y, (o) => { o.translate(100, 100); const z = 1.9 + 0.12 * sin(t * 5); o.scale(z, z), (o.globalAlpha = pris ? 1 : 0.86), v.pose === 1 && objet(o, "tapette", t), v.pose === 1 && o.translate(0, -20), objet(o, v.objet ?? "canard", t); }); mire(g, f, t, "#ffd23f", 46);
      }, false), b = gros("C’est là", () => { if (pris) return; (pris = true), vibre([20, 30, 50]), k.bip(330, 0.2, "sine", 160), dit("cache", F.etat), setTimeout(() => (pris = false), 700); }, "rose"), maj = () => (b.hidden = !!v.fini); maj(), suis(maj); return [F.node, el("div", { class: "logis" }, mot, el("div", { class: "ressort" }), b)];
    }
    case "cherche": return cherche(k, v, sens, mot, suis);
    case "lampe": return nuit(k, v, sens, mot, suis, sol);
  }
}
type Suis = (f: (q: V) => void) => void;
/** They come out of the walls. One has the corks, the other has the plaster. */
function combat(k: Main, v: V, sens: Capteurs, mot: HTMLElement, suis: Suis): (Node | string)[] {
  interface Bete { id: number; k: number; p: V3; vu: number; blanc: number; haut: number; vers: V3 } interface Trou { id: number; p: V3; n: V3; r: number; u: number; bouche: number }
  const betes = new Map<number, Bete>(), trous = new Map<number, Trou>(), tirs: { de: number; a: number }[] = [], morts: { p: V3; de: number; k: number; h: number }[] = [], gouttes: { de: number; a: number; d: number }[] = []; let feu = -9, tient = false, mal = -9, dt0 = now();
  k.film((o) => { const f = o.film, nb = f[0] ?? 0, nt = f[1] ?? 0, t = now(); let i = 2; const la = new Set<number>(); for (let n = 0; n < nb; n++, i += 7) { const [id, q, x, y, z, blanc, h] = f.slice(i, i + 7), b = betes.get(id); la.add(id); if (b) (b.vers = [x, y, z]), (b.blanc = max(b.blanc, blanc)), (b.vu = t); else betes.set(id, { id, k: q, p: [x, y, z], vers: [x, y, z], vu: t, blanc, haut: h }); } for (const [id, b] of betes) if (!la.has(id)) betes.delete(id), hypot(b.p[0], b.p[2]) > 0.75 && morts.push({ p: b.p, de: t, k: b.k, h: b.haut });
    la.clear(); for (let n = 0; n < nt; n++, i += 9) { const [id, x, y, z, a, b, c, r, u] = f.slice(i, i + 9); la.add(id); const q = trous.get(id); q ? (q.bouche = u) : trous.set(id, { id, p: [x, y, z], n: [a, b, c], r, u: t, bouche: u }); } for (const [id, q] of trous) if (!la.has(id) && q.bouche < 2) q.bouche = 9; if (o.mousse === 1) (mal = t), k.vibre([90, 40, 90]); });
  const F = fenetre(k, sens, () => v.piece, (g, f, t) => {
    const T = now(), dt = min(0.1, T - dt0); dt0 = T; const canon = v.ph === "tire";
    for (const q of trous.values()) { const u = back(clamp((T - q.u) * 2.4)), [x, y] = couche(q.n, q.r); if (q.bouche > 1.5) { colle(g, f, q.p, x, y, (o) => platre(o, q.id, 1)); continue; } colle(g, f, q.p, x, y, (o) => (trou(o, q.id, u), q.bouche > 0.03 && platre(o, q.id, clamp(q.bouche)))); }
    const l = [...betes.values()].sort((a, b) => hypot(...b.p) - hypot(...a.p)); for (const b of l) { const e = 1 - exp(-dt * 9); for (const i of [0, 1, 2]) b.p[i] = lerp(b.p[i], b.vers[i], e); b.blanc = max(0, b.blanc - dt * 5); const q = f.la(b.p); if (q) habitant(g, LOCATAIRES[b.k], q.x, q.y, b.haut * q.k, t + b.id, { envers: b.k === 3 && b.p[1] > 0.55, miroir: b.vers[0] * f.q[0][0] + b.vers[2] * f.q[0][2] > 0, blanc: b.blanc }); }
    for (let i = morts.length; i--; ) { const m = morts[i], u = (T - m.de) * 1.7; if (u > 1) { morts.splice(i, 1); continue; } const q = f.la([m.p[0], m.p[1] + 1.4 * u - 3 * u * u, m.p[2]]); if (!q) continue; g.save(), g.translate(q.x, q.y - (m.h * q.k) / 2), g.rotate(u * 9), (g.globalAlpha = 1 - u * u), habitant(g, LOCATAIRES[m.k], 0, (m.h * q.k) / 2, m.h * q.k * (1 - 0.4 * u), 0, { blanc: 1 - u * 3 }), g.restore(); }
    const cx = f.w / 2, cy = f.h / 2; if (canon) for (let i = tirs.length; i--; ) { const u = (T - tirs[i].de) * 5.5; if (u > 1) { tirs.splice(i, 1); continue; } const x = lerp(cx, cx, u), y = lerp(f.b - 110, cy, 1 - (1 - u) ** 2); g.save(), g.translate(x, y), g.rotate(tirs[i].a + u * 12), g.scale(1.2 - 0.85 * u, 1.2 - 0.85 * u), box(g, -12, -17, 24, 30, 5), plein(g, "#d9a566", 3), box(g, -15, -21, 30, 11, 5), plein(g, "#f0c98a", 3), g.restore(); }
    else { if (tient && gouttes.length < 40) gouttes.push({ de: T, a: random() * TAU, d: random() }); for (let i = gouttes.length; i--; ) { const q = gouttes[i], u = (T - q.de) * 3.6; if (u > 1) { gouttes.splice(i, 1); continue; } (g.fillStyle = `rgba(246,241,230,${1 - u * 0.5})`), disc(g, cx + cos(q.a) * 34 * q.d * u + 20 * (1 - u), lerp(f.b - 130, cy + sin(q.a) * 34 * q.d, 1 - (1 - u) ** 2), 13 - 8 * u), g.fill(); } }
    // What one holds: a bottle that has been shaken, or a bucket's worth in a gun.
    const rec = max(0, 1 - (T - feu) * 7) * 16; g.save(), g.translate(cx, f.b + 26 + rec), canon ? (box(g, -36, -150, 72, 190, 28), plein(g, "#2f7d4f", 5), box(g, -17, -206, 34, 70, 9), plein(g, "#2f7d4f", 5), box(g, -20, -196, 40, 34, 6), plein(g, "#e7c34f", 4), box(g, -36, -98, 72, 62, 4), plein(g, "#fffdf4", 4), write(g, "MARCEL", 0, -66, { size: 15, color: ENCRE })) : (box(g, -30, -120, 60, 160, 16), plein(g, "#e8762d", 5), box(g, -11, -188, 22, 74, 7), plein(g, "#c9ced8", 4.5), box(g, -44, -92, 88, 26, 10), plein(g, "#3a3346", 4.5)), g.restore();
    mire(g, f, t, canon ? "#ffd23f" : "#f6f1e6"); const m = 1 - (T - mal) * 1.8; if (m > 0) (g.fillStyle = `rgba(200,20,50,${0.5 * m})`), g.fillRect(0, 0, f.w, f.h);
    // Somebody behind: a sign at the edge of the glass.
    for (const b of l.slice(-3)) { const a = tour(cap(b.p) - f.c); if (abs(a) < 0.45 || hypot(b.p[0], b.p[2]) > 2.2) continue; const s = a > 0 ? 1 : -1, x = s > 0 ? f.d - 30 : f.g + 30, u = 0.6 + 0.4 * sin(T * 12); g.save(), g.translate(x, cy), g.scale(s * u, u), g.beginPath(), g.moveTo(18, 0), g.lineTo(-12, -24), g.lineTo(-12, 24), g.closePath(), plein(g, "#ff3b5c", 4), g.restore(); }
  }, true);
  const tir = () => { const T = now(); if (v.ph !== "tire" || T - feu < 0.26) return; (feu = T), tirs.push({ de: T, a: random() * 3 }), k.vibre(22), k.bip(760, 0.07, "square", 180), k.dis({ r: "logis", a: "feu", c: mil(F.etat.c), p: mil(F.etat.p) }); };
  const z = F.verre; z.addEventListener("pointerdown", (e) => { e.preventDefault(); if (v.ph === "tire") return tir(); (tient = true), F.tient(true), k.vibre(16); }); for (const x of ["pointerup", "pointercancel"]) z.addEventListener(x, () => ((tient = false), F.tient(false)));
  const aide = el2(k, v.ph === "tire" ? "Touchez l’écran pour tirer" : "Restez appuyé sur un trou pour le boucher"); suis((q) => { (v = q), (aide.textContent = q.ph === "tire" ? "Touchez l’écran pour tirer" : "Restez appuyé sur un trou pour le boucher"); k.vibre([40, 40, 40]); });
  return [F.node, k.el("div", { class: "logis passe" }, mot, aide)];
}
const el2 = (k: Main, s: string) => k.el("p", { class: "aide" }, s);
const TACHES = new Map<string, HTMLCanvasElement>(), teinteDe = (c: string, i: number) => { const id = `${c}${i}`; let t = TACHES.get(id); if (!t) TACHES.set(id, (t = toileDe(160, 160, (g) => { g.drawImage(tache(i + 1), 0, 0), (g.globalCompositeOperation = "source-in"), (g.fillStyle = c), g.fillRect(0, 0, 160, 160), (g.globalCompositeOperation = "source-atop"), (g.fillStyle = "rgba(255,255,255,.35)"), disc(g, 62, 56, 16, 9, -0.6), g.fill(); }))); return t; };
/** Two pots of paint, and walls that do not belong to whoever paints them. */
function peint(k: Main, v: V, sens: Capteurs, mot: HTMLElement, suis: Suis): (Node | string)[] {
  const P = () => v.piece ?? TEMOIN, l: { id: number; c: number; p: number; r: number; w: string; de: number; s: number }[] = [], cadres: { p: V3; n: V3; w: number }[] = [], PLEIN = 9; let pot = PLEIN, tient = false, der = -9, agite = 0; k.film((o) => { cadres.length = 0; for (let i = 0; i + 6 < o.film.length; i += 7) { const [x, y, z, a, b, c, w] = o.film.slice(i, i + 7); cadres.push({ p: [x, y, z], n: [a, b, c], w }); } o.faits.forEach(([w, id, c, p]) => { const n = floor(id); if (l.some((x) => x.id === n)) return; l.push({ id: n, c, p, r: id - n || 0.18, w, de: now(), s: n % 4 }), l.length > 130 && l.shift(); }); });
  const remplis = () => { if (pot >= PLEIN) return; if (++agite < 3) return void k.vibre(20); (agite = 0), (pot = PLEIN), k.vibre([30, 30, 60]), k.bip(300, 0.16, "sine", 620); }; sens.secoue = remplis; k.fin(() => (sens.secoue = null));
  const F = fenetre(k, sens, P, (g, f, t) => {
    const T = now(); for (const x of l) { const q = vers(x.c, x.p), a = f.la(q); if (!a) continue; const z = back(clamp((T - x.de) * 5)), h = touche(P(), q), [X, Y] = couche(h.n, h.d * Math.tan(x.r) * 1.6 * z, x.id); colle(g, f, h.p, X, Y, (o) => o.drawImage(teinteDe(x.w, x.s), 0, 0, 200, 200)); }
    for (const c of cadres) { const [x, y] = couche(c.n, 0.3); colle(g, f, c.p, x, y, (o) => cadre(o, T, c.w < 0)); }
    if (tient && T - der > 0.17) { if (pot > 0) pot--, (der = T), k.vibre(14), k.bip(210, 0.09, "sine", 90), k.dis({ r: "logis", a: "jet", c: mil(f.c), p: mil(f.p) }); else (der = T), k.vibre([15, 25, 15]); }
    mire(g, f, t, "#fffdf4"); const u = pot / PLEIN, y = f.b - 40, G0 = f.g + 28, L0 = f.d - f.g - 56; box(g, G0, y - 22, L0, 30, 15), plein(g, "rgba(10,6,20,.6)", 4), u > 0 && (box(g, G0 + 4, y - 18, (L0 - 8) * u, 22, 11), plein(g, v.teinte ?? "#ff5d8f", 0)); if (!pot) write(g, "Secouez !", f.w / 2, f.h * 0.32 + 6 * sin(T * 14), { size: 46, color: "#ffd23f" });
  }, true);
  F.verre.addEventListener("pointerdown", (e) => { e.preventDefault(), (tient = true), sens.ok === false && !pot && remplis(); }); for (const x of ["pointerup", "pointercancel"]) F.verre.addEventListener(x, () => (tient = false));
  suis((q) => (v = q)); return [F.node, k.el("div", { class: "logis passe" }, mot, el2(k, "Restez appuyé pour jeter"))];
}
/** Hot, cold; and when it shows, one looks twice. */
function cherche(k: Main, v: V, sens: Capteurs, mot: HTMLElement, suis: Suis): (Node | string)[] {
  const P = () => v.piece ?? TEMOIN; let bat = 0, tenu = 0, quel: "vrai" | "faux" | null = null, der = now(), fini = false, saute = -9;
  const F = fenetre(k, sens, P, (g, f, t) => {
    const T = now(), dt = min(0.1, T - der); der = T; if (v.fini) return; const d = v.ou ? ecart(f.q[2], vers(...v.ou)) / DEG : 90, e = v.leurre ? ecart(f.q[2], vers(...v.leurre)) / DEG : 90, m = min(d, e), chaud = clamp(1 - (m - 6) / 70);
    // It ticks, faster and faster.
    if (T > bat && !fini) (bat = T + lerp(1.1, 0.09, chaud ** 1.6)), k.bip(lerp(180, 900, chaud), 0.04, "square"), chaud > 0.55 && k.vibre(8 + 14 * chaud);
    for (const [w, a, faux] of [[v.ou, d, false], [v.leurre, e, true]] as const) { if (!w || a > 15) continue; const h = touche(P(), vers(...w)), [x, y] = couche(h.n, 0.26), u = back(clamp((15 - a) / 7)); colle(g, f, h.p, x, y, (o) => { o.translate(100, 100), o.scale(2 * u, 2 * u), faux && (objet(o, "tapette", t), o.translate(0, -18)), objet(o, v.objet ?? "canard", t); }); }
    const q = d < 7 ? "vrai" : e < 7 ? "faux" : null; if (q !== quel) (quel = q), (tenu = 0), q && ((saute = T), k.vibre([20, 20, 40])); if (q && !fini) (tenu += dt), tenu > 1.15 && ((fini = true), k.dis({ r: "logis", a: q === "vrai" ? "trouve" : "piege" }), k.vibre(q === "vrai" ? [40, 40, 120] : [200, 60, 200]), k.bip(q === "vrai" ? 660 : 160, 0.3, q === "vrai" ? "triangle" : "sawtooth", q === "vrai" ? 1320 : 60), setTimeout(() => ((fini = false), (tenu = 0), (quel = null)), 1600));
    const c = `rgb(${lerp(70, 255, chaud) | 0},${lerp(160, 70, chaud) | 0},${lerp(255, 60, chaud) | 0})`; (g.strokeStyle = c), (g.lineWidth = 14 + 12 * chaud * (0.5 + 0.5 * sin(T * (4 + 16 * chaud)))), g.globalAlpha = 0.85, g.strokeRect(f.g, f.t, f.d - f.g, f.b - f.t), (g.globalAlpha = 1), mire(g, f, t, c, 40, tenu / 1.15);
    const M = m > 75 ? "Glacial" : m > 45 ? "Froid" : m > 28 ? "Tiède" : m > 15 ? "Chaud" : q === "faux" || (q === null && e < d) ? "Regardez mieux…" : "Brûlant"; write(g, M, f.w / 2, f.h / 2 - 118, { size: 40 + 6 * back(clamp((T - saute) * 4)), color: c, shade: "#0a0614" });
  }, true);
  suis((q) => ((v = q), (tenu = 0), (quel = null))); return [F.node, k.el("div", { class: "logis passe" }, mot, el2(k, "Gardez-le au milieu pour le prendre. Lâchez si c’est un piège."))];
}
/** At night. It only shows where one points. */
function nuit(k: Main, v: V, sens: Capteurs, mot: HTMLElement, suis: Suis, sol: () => number): (Node | string)[] {
  const NOMS = ["grand", "femme", "aveugle-debout", "grand-noir"], l: { k: number; p: V3; vers: V3; vu: number; tete: boolean }[] = []; for (const n of NOMS) image(n); let tient = false, pile = 1, der = now(), pris = -9, bruit = 0;
  k.film((o) => { const f = o.film, n = f[0] ?? 0; (pile = f[1] ?? 1), (l.length = min(l.length, n)); for (let i = 0; i < n; i++) { const [q, x, y, z, vu, tete] = f.slice(2 + i * 6, 8 + i * 6), b = l[i]; b && b.k === q && hypot(b.vers[0] - x, b.vers[2] - z) < 1.4 ? ((b.vers = [x, y, z]), (b.vu = vu), (b.tete = !!tete)) : (l[i] = { k: q, p: [x, y, z], vers: [x, y, z], vu, tete: !!tete }); } if (o.mousse === 1) (pris = now()), k.vibre([300, 60, 300]); });
  
  const F = fenetre(k, sens, () => v.piece, (g, f, t) => {
    const T = now(), dt = min(0.1, T - der); der = T; const on = tient && pile > 0.02 && (pile > 0.2 || sin(T * 37) > -0.3 || sin(T * 3) > 0.4), R = hypot(f.w, f.h) / 2; let vu = 0;
    if (on) for (const b of l) {
      const e = 1 - exp(-dt * 7); for (const i of [0, 1, 2]) b.p[i] = lerp(b.p[i], b.vers[i], e); const q = f.la(b.p), im = image(NOMS[b.k]); vu = max(vu, b.vu); if (!q || !im?.complete || !im.naturalWidth) continue;
      const h = 1.95 * q.k, w = (h * im.naturalWidth) / im.naturalHeight, tr = b.vu * 5; g.save(), g.translate(q.x + (random() - 0.5) * tr, q.y + (random() - 0.5) * tr), b.tete && g.scale(1, -1), (g.globalAlpha = 0.93), g.drawImage(im, -w / 2, -h, w, h), g.restore();
    }
    // Everything else is as black as one's own flat, at night, with somebody in it.
    const q = g.createRadialGradient(f.w / 2, f.h / 2, 0, f.w / 2, f.h / 2, R), a = on ? 1 : 0; q.addColorStop(0, `rgba(12,10,4,${lerp(0.965, 0.08, a)})`), q.addColorStop(0.22, `rgba(10,8,4,${lerp(0.965, 0.22, a)})`), q.addColorStop(0.42, `rgba(4,4,8,${lerp(0.965, 0.9, a)})`), q.addColorStop(1, "rgba(2,2,6,.985)"), (g.fillStyle = q), g.fillRect(0, 0, f.w, f.h);
    if (vu > 0) mire(g, f, t, "#ff3b3b", 44, vu); else (g.fillStyle = "rgba(255,255,255,.5)"), disc(g, f.w / 2, f.h / 2, 2.6), g.fill();
    for (let i = 0; i < 5; i++) (g.fillStyle = pile * 5 > i + 0.1 ? (pile < 0.3 ? "#ff5d5d" : "#e8e2c8") : "rgba(255,255,255,.12)"), box(g, f.w / 2 - 82 + i * 34, f.b - 64, 28, 14, 4), g.fill();
    // Something breathes, and one's own hand knows it first.
    const pres = l.reduce((m, b) => min(m, hypot(b.vers[0], b.vers[2])), 9); if (T > bruit && pres < 2.4) (bruit = T + lerp(0.35, 1.3, clamp((pres - 0.6) / 1.8))), k.vibre(pres < 1.2 ? [40, 70, 40] : 22);
    const m = 1 - (T - pris) * 1.1; if (m > 0) { const im = image("grand-buste-o"); (g.fillStyle = "#000"), g.fillRect(0, 0, f.w, f.h); if (im?.complete && im.naturalWidth) { const h = f.h * (1.1 + 0.5 * (1 - m)), w = (h * im.naturalWidth) / im.naturalHeight; g.drawImage(im, f.w / 2 - w / 2 + (random() - 0.5) * 26, f.h * 0.52 - h / 2 + (random() - 0.5) * 26, w, h); } }
  }, true);
  void sol; F.verre.addEventListener("pointerdown", (e) => { e.preventDefault(), (tient = true), F.tient(true), k.vibre(12), k.bip(1400, 0.02, "square"); }); for (const x of ["pointerup", "pointercancel"]) F.verre.addEventListener(x, () => ((tient = false), F.tient(false), k.bip(900, 0.02, "square")));
  suis((q) => ((v = q), k.vibre([30, 50, 30]))); return [F.node, k.el("div", { class: "logis passe noir" }, mot, el2(k, "Restez appuyé pour éclairer"))];
}
