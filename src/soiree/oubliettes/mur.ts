// What is written over the stage: the way still to go, what is being told, who is alive and by how much. Like the margins of an old book.
import { abs, back, clamp, floor, lerp, lines, max, min, PI, sin, smooth, TAU, type G } from "../pinceau";
import { DONS, type Don } from "./betes";
import { HEROS, type HerosId } from "./heros";
import { objet, TRAITS, type Face, type Mal, type ModeO, type Trait } from "./regles";
import { coin, ecu, GOTHIQUE, herosG, jeton, LIVRE, objetG, signe } from "./signes";
import type { Scene } from "./scene";

const OR = "#d8b25e", CLAIR = "#f4e7c9", ENCRE = "#1a100a", SANG = "#c8342a", ROND = "rgba(12,8,6,.86)";
const got = (g: G, n: number) => (g.font = `400 ${n}px ${GOTHIQUE}`), liv = (g: G, n: number, i = false) => (g.font = `${i ? "italic " : ""}400 ${n}px ${LIVRE}`);
/** Letters with a dark edge: they are read over anything. */
function mot(g: G, s: string, x: number, y: number, c = CLAIR, bord = 5, al: CanvasTextAlign = "center") { (g.textAlign = al), (g.textBaseline = "middle"), (g.lineJoin = "round"), (g.lineWidth = bord), (g.strokeStyle = "rgba(8,5,4,.9)"); if (bord) g.strokeText(s, x, y); (g.fillStyle = c), g.fillText(s, x, y); }
const toiles = new Map<string, HTMLCanvasElement>();
/** Painted once, then only copied: a projector counts its letters. */
export function calque(cle: string, w: number, h: number, peint: (g: G) => void): HTMLCanvasElement {
  let c = toiles.get(cle); if (c) return toiles.delete(cle), toiles.set(cle, c), c; (c = document.createElement("canvas")), (c.width = max(1, Math.ceil(w * 1.2))), (c.height = max(1, Math.ceil(h * 1.2))); const g = c.getContext("2d")!; g.scale(1.2, 1.2), peint(g), toiles.set(cle, c);
  if (toiles.size > 90) { const k = toiles.keys().next().value!, v = toiles.get(k)!; (v.width = v.height = 1), toiles.delete(k); } return c;
}
export const vide = () => { toiles.forEach((c) => (c.width = c.height = 1)), toiles.clear(); };
/** A dark leaf, two threads of gold, and a small lily in each corner. */
function feuille(g: G, x: number, y: number, w: number, h: number, fond = ROND) {
  (g.fillStyle = fond), coin(g, x, y, w, h, 10), g.fill(), (g.strokeStyle = "rgba(216,178,94,.75)"), (g.lineWidth = 2), coin(g, x + 6, y + 6, w - 12, h - 12, 6), g.stroke(), (g.strokeStyle = "rgba(216,178,94,.3)"), (g.lineWidth = 1), coin(g, x + 11, y + 11, w - 22, h - 22, 4), g.stroke();
  g.fillStyle = OR; for (const [a, b, p, q] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) g.save(), g.translate(a + p * 7, b + q * 7), g.scale(p, q), g.beginPath(), g.moveTo(-4, -4), g.quadraticCurveTo(12, -2, 24, 3), g.quadraticCurveTo(13, 5, 11, 11), g.quadraticCurveTo(5, 13, 3, 24), g.quadraticCurveTo(-2, 12, -4, -4), g.fill(), g.restore();
}
/** A slip of old paper. */
function papier(g: G, x: number, y: number, w: number, h: number, graine = 1, c1 = "#e9d8b0", c2 = "#c6aa77") {
  const q = g.createLinearGradient(x, y, x + w * 0.3, y + h); q.addColorStop(0, c1), q.addColorStop(1, c2); const b = (i: number) => 2.6 * sin(i * 2.1 + graine * 3.7) + 1.6 * sin(i * 5.3 + graine);
  g.beginPath(); const nx = max(3, floor(w / 26)), ny = max(2, floor(h / 22)); for (let i = 0; i <= nx; i++) { const X = x + (w * i) / nx, Y = y + b(i); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } for (let i = 1; i <= ny; i++) g.lineTo(x + w + b(i + 20), y + (h * i) / ny); for (let i = nx - 1; i >= 0; i--) g.lineTo(x + (w * i) / nx, y + h + b(i + 40)); for (let i = ny - 1; i > 0; i--) g.lineTo(x + b(i + 60), y + (h * i) / ny); g.closePath();
  g.save(), (g.shadowColor = "rgba(0,0,0,.7)"), (g.shadowBlur = 14), (g.shadowOffsetY = 6), (g.fillStyle = q), g.fill(), g.restore(), (g.strokeStyle = "rgba(70,40,16,.65)"), (g.lineWidth = 2), g.stroke();
  g.save(), g.clip(), (g.globalAlpha = 0.10), (g.fillStyle = "#5a3210"); for (let i = 0; i < 9; i++) g.beginPath(), g.ellipse(x + w * ((i * 0.37 + graine * 0.13) % 1), y + h * ((i * 0.61 + graine * 0.29) % 1), 14 + ((i * 13) % 40), 8 + ((i * 7) % 20), i, 0, TAU), g.fill(); g.restore();
}

export interface Carte { h: HerosId; /** Who holds the telephone. */ qui: string[]; pv: number; vpv: number; max: number; sac: { o: string; u: number }[]; maux: { k: Mal; n: number }[]; choc: number; gain: number; signe: "" | "pret" | "repos" | "attend"; pare: number; ouvre: boolean; mort: boolean; vise: boolean; pas: boolean }
export interface Sym { t: Trait; k: number; part: number }
export interface Pancarte { id: string; nom: string; s: Sym[]; deg: number; dons: Don[]; nul: Trait | null; mort: number; boss: boolean; vu: number; x: number; y: number }
interface Chiffre { x: number; y: number; s: string; c: string; t: number; n: number }
export const MAUX: Record<Mal, [nom: string, c: string]> = { poison: ["Poison", "#8fc24a"], maudit: ["Maudit", "#b06ad8"], beni: ["Béni", "#f2d070"], fievre: ["Fièvre", "#e08a3a"] };

export class Mur {
  mode: ModeO = "classique"; n = 0; total = 15; rang = 0; apres = "";
  cartes: Carte[] = []; ennemis: Pancarte[] = []; chiffres: Chiffre[] = [];
  recit: { s: string; t: number; fini: boolean; /** As far as the voice has gone. */ u?: number } | null = null; vrecit = 0;
  titre: { s: string; sous: string; t: number; d: number; gros?: boolean } | null = null;
  choix: { l: { s: string; ok: boolean }[]; votes: number[]; pris: number; t: number; tp: number } | null = null;
  epreuve: { but: string; reste: Trait[] | null; dit: string; t: number } | null = null;
  butin: { l: string[]; t: number; pris: Map<number, { q: number; t: number }> } | null = null;
  bande: { s: string; c: string; t: number; d: number } | null = null;
  /** Of the one trial being played: it draws itself. */ jeu: ((g: G, t: number) => void) | null = null;
  private vols: { o: string; de: number; a: number | null; t: number; haut?: boolean }[] = [];
  invite = ""; t = 0; brume = 0; peur = 0; cache = false; vcache = 0;
  /** The way, the cards: not there during the opening. */ nu = false; vnu = 0;

  // --- From the director ------------------------------------------------------------------------------------------------
  dis(s: string | null) { this.recit = s ? { s, t: 0, fini: false } : null; }
  chiffre(x: number, y: number, s: string, c: string, n = 62) { this.chiffres.push({ x, y, s, c, t: 0, n }); }
  /** From one bag to another; or nowhere. */ vole(o: string, de: number, a: number | null) { this.vols.push({ o, de, a, t: 0 }); }
  /** Held up, for everybody to see. */ brandit(q: number, o: string) { this.vols.push({ o, de: q, a: null, t: 0, haut: true }); }
  annonce(s: string, c = CLAIR, d = 1.5) { this.bande = { s, c, t: 0, d }; }
  /** Where the card of prisoner q stands. */
  ou(q: number): { x: number; y: number; w: number; h: number } { const n = this.cartes.length, w = n > 3 ? 300 : 316, e = n > 3 ? 14 : 26, x0 = 800 - (n * w + (n - 1) * e) / 2; return { x: x0 + q * (w + e), y: 742, w, h: 148 }; }
  maj(dt: number) {
    this.t += dt; for (const c of this.cartes) (c.vpv += (c.pv - c.vpv) * (1 - Math.exp(-dt * 5))), (c.choc = max(0, c.choc - dt * 2.2)), (c.gain = max(0, c.gain - dt * 1.4)), (c.pare = max(0, c.pare - dt * 1.5));
    for (const e of this.ennemis) { (e.vu = min(1, e.vu + dt * 2.4)), (e.mort = e.mort ? min(1, e.mort + dt * 1.6) : 0); for (const s of e.s) (s.k = min(1, s.k + dt * 3.2)), s.part && (s.part = min(1, s.part + dt * 2.4)); e.s = e.s.filter((s) => s.part < 1); }
    for (const c of this.chiffres) c.t += dt; this.chiffres = this.chiffres.filter((c) => c.t < 1.5); for (const v of this.vols) v.t += dt; this.vols = this.vols.filter((v) => v.t < 1); if (this.recit) this.recit.t += dt; if (this.titre && (this.titre.t += dt) > this.titre.d) this.titre = null; if (this.choix) (this.choix.t += dt), this.choix.pris >= 0 && (this.choix.tp += dt); if (this.epreuve) this.epreuve.t += dt; if (this.butin) (this.butin.t += dt), this.butin.pris.forEach((p) => (p.t += dt)); if (this.bande && (this.bande.t += dt) > this.bande.d) this.bande = null;
    (this.vrecit += ((this.recit ? 1 : 0) - this.vrecit) * (1 - Math.exp(-dt * 8))), (this.vnu += ((this.nu ? 1 : 0) - this.vnu) * (1 - Math.exp(-dt * 5))), (this.vcache += ((this.cache ? 1 : 0) - this.vcache) * (1 - Math.exp(-dt * 6)));
    const pire = this.cartes.reduce((m, c) => (c.pv > 0 && c.pv <= 3 ? max(m, 1 - (c.pv - 1) * 0.28) : m), 0); this.peur += (pire - this.peur) * (1 - Math.exp(-dt * 2));
  }

  // --- On the picture ------------------------------------------------------------------------------------------------------
  peins(g: G, sc: Scene | null) {
    const { t } = this; g.save();
    // The edges of the page burn a little; more, when somebody is about to die.
    g.drawImage(calque("bord", 1600, 900, (c) => { const q = c.createRadialGradient(800, 430, 420, 800, 450, 1010); q.addColorStop(0, "rgba(6,3,2,0)"), q.addColorStop(1, "rgba(6,3,2,.82)"), (c.fillStyle = q), c.fillRect(0, 0, 1600, 900); }), 0, 0, 1600, 900);
    if (this.peur > 0.02) (g.globalAlpha = this.peur * (0.42 + 0.30 * max(0, sin(t * 5.2)) ** 3)), g.drawImage(calque("rouge", 800, 450, (c) => { const q = c.createRadialGradient(400, 215, 190, 400, 225, 480); q.addColorStop(0, "rgba(150,10,6,0)"), q.addColorStop(1, "rgba(150,10,6,.95)"), (c.fillStyle = q), c.fillRect(0, 0, 800, 450); }), 0, 0, 1600, 900), (g.globalAlpha = 1);
    const la = 1 - this.vnu; if (la > 0.01 && this.cartes.length) { g.save(), g.translate(0, -90 * this.vnu), this.chemin(g), g.restore(), g.save(), g.translate(0, 190 * this.vnu); this.cartes.forEach((c, q) => this.uneCarte(g, c, q)); g.restore(); }
    if (sc) this.pancartes(g, sc); this.jeu?.(g, t); if (this.epreuve) this.lEpreuve(g); this.leRecit(g); if (this.choix) this.lesChoix(g); if (this.butin) this.leButin(g);
    if (this.invite && !this.titre) (g.globalAlpha = 0.72 + 0.28 * sin(t * 3)), liv(g, 30, true), mot(g, this.invite, 800, 712, "#f0dcae", 6), (g.globalAlpha = 1);
    for (const c of this.chiffres) { const u = c.t / 1.5, k = back(min(1, c.t * 5)) * (1 + 0.25 * max(0, 1 - c.t * 4)); (g.globalAlpha = 1 - smooth((u - 0.6) / 0.4)), g.save(), g.translate(c.x, c.y - 74 * smooth(u)), g.scale(k, k), got(g, c.n), mot(g, c.s, 0, 0, c.c, 9), g.restore(), (g.globalAlpha = 1); }
    for (const v of this.vols) { const a = this.ou(v.de), b = v.a === null ? null : this.ou(v.a), u = smooth(v.t * 1.6), x = lerp(a.x + a.w - 70, b ? b.x + b.w - 70 : v.haut ? a.x + a.w / 2 : a.x + a.w - 30, u), y = lerp(a.y + 100, b ? b.y + 100 : v.haut ? 560 : a.y + 210, u) - (b ? 150 * sin(PI * u) : 0), k = v.haut ? back(v.t * 3) * 1.5 : 1, r = 46 * k; g.save(), (g.globalAlpha = b ? 1 : v.haut ? smooth((1 - v.t) * 5) : 1 - u), g.drawImage(calque(`rond ${v.o}`, 100, 100, (q) => { q.beginPath(), q.arc(50, 50, 46, 0, TAU), q.save(), q.clip(), objetG(q, v.o, 50, 50, 50), q.restore(), (q.strokeStyle = OR), (q.lineWidth = 3), q.stroke(); }), x - r, y - r, 2 * r, 2 * r), g.restore(); }
    if (this.bande) { const { s, c, t: u, d } = this.bande, k = smooth(u * 5) * smooth((d - u) * 4); (g.globalAlpha = k), g.save(), g.translate(800, 430), g.scale(1 + 0.05 * u, 1 + 0.05 * u), got(g, 104), mot(g, s, 0, 0, c, 14), g.restore(), (g.globalAlpha = 1); }
    if (this.titre) this.leTitre(g); g.restore();
  }
  /** How far; and nothing of what is behind the next doors. */
  private chemin(g: G) {
    const n = this.total, w = min(760, n * 44), x0 = 800 - w / 2, pas = w / n, y = 34; (g.strokeStyle = "rgba(216,178,94,.35)"), (g.lineWidth = 2), g.beginPath(), g.moveTo(x0 - 16, y + 12), g.lineTo(x0 + w + 26, y + 12), g.stroke();
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * pas + pas / 2 - (i === n ? 0 : 6), la = i + 1 === this.n || (i === n && this.n > n), passe = i + 1 < this.n, s = i === n ? 15 : 9; if (la) { const q = 0.75 + 0.25 * sin(this.t * 5) + 0.1 * sin(this.t * 13); const h = g.createRadialGradient(x, y, 2, x, y, 40); h.addColorStop(0, `rgba(255,176,70,${0.65 * q})`), h.addColorStop(1, "rgba(255,150,50,0)"), (g.fillStyle = h), g.fillRect(x - 40, y - 34, 80, 80); }
      if (i === n) { (g.fillStyle = la ? "#ff6a3a" : SANG), g.beginPath(), g.moveTo(x - s, y + 11), g.lineTo(x - s - 3, y - 11), g.lineTo(x - s * 0.45, y - 1), g.lineTo(x, y - 17), g.lineTo(x + s * 0.45, y - 1), g.lineTo(x + s + 3, y - 11), g.lineTo(x + s, y + 11), g.closePath(), g.fill(); continue; }
      (g.fillStyle = la ? "#ffd27a" : passe ? "#7c5a34" : "rgba(20,13,9,.9)"), (g.strokeStyle = la ? "#fff0c0" : passe ? "#a8804a" : "rgba(216,178,94,.55)"), (g.lineWidth = 1.6), g.beginPath(), g.moveTo(x - s, y + 12), g.lineTo(x - s, y - 3), g.arc(x, y - 3, s, PI, 0), g.lineTo(x + s, y + 12), g.closePath(), g.fill(), g.stroke();
    }
    if (this.rang) got(g, 28), mot(g, `Gardiens : ${this.rang}`, 150, 40, OR, 5); if (this.apres) liv(g, 22, true), mot(g, this.apres, 800, 74, "#d9c69a", 5);
  }
  /** One prisoner: a face, a candle that is what is left to live, two things in a bag. */
  private uneCarte(g: G, c: Carte, q: number) {
    const { x, y, w, h } = this.ou(q), { t } = this, H = HEROS[c.h], bas = c.pv <= 3, sec = c.choc > 0 ? 9 * c.choc * sin(t * 62) : 0, leve = c.pas ? 10 : 0; g.save(), g.translate(sec, -leve + (c.mort ? 10 : 0));
    g.drawImage(calque(`carte ${c.h} ${w} ${c.qui.join(" ")}`, w + 12, h + 12, (k) => {
      k.translate(6, 6), feuille(k, 0, 0, w, h), k.save(), coin(k, 14, 14, 104, 120, 6), k.clip(), herosG(k, c.h, 14, 14, 104, 120), k.restore(), (k.strokeStyle = H.c), (k.lineWidth = 3), coin(k, 14, 14, 104, 120, 6), k.stroke(), got(k, H.nom.length > 11 ? 25 : 29), mot(k, H.nom.replace(/^L[e’]\s?/, ""), 166, 30, "#f1dca9", 0, "left");
    }), x - 6, y - 6, w + 12, h + 12);
    // It melts.
    const cx = x + 142, base = y + 130, k = clamp(c.vpv / c.max), hh = 8 + 78 * k; (g.fillStyle = "#3a2a1a"), g.beginPath(), g.ellipse(cx, base, 19, 6, 0, 0, TAU), g.fill(), (g.fillStyle = "#8a6a34"), g.beginPath(), g.ellipse(cx, base - 2, 17, 5, 0, 0, TAU), g.fill(); const cire = g.createLinearGradient(cx - 11, 0, cx + 11, 0); cire.addColorStop(0, bas ? "#e88a6a" : "#fff0cf"), cire.addColorStop(1, bas ? "#8a2f20" : "#b99b6a"), (g.fillStyle = cire), g.beginPath(), g.moveTo(cx - 12, base - 2), g.lineTo(cx - 10, base - hh), g.quadraticCurveTo(cx, base - hh - 4 + 3 * sin(q), cx + 10, base - hh), g.lineTo(cx + 12, base - 2), g.quadraticCurveTo(cx, base + 4, cx - 12, base - 2), g.fill();
    (g.beginPath(), g.moveTo(cx + 9, base - hh + 1), g.quadraticCurveTo(cx + 15, base - hh + 10, cx + 13, base - hh + 18 + 12 * (1 - k)), g.quadraticCurveTo(cx + 9, base - hh + 16, cx + 8, base - hh + 4), g.fill());
    if (c.pv > 0) { const f = 1 + 0.12 * sin(t * 11 + q * 2) + 0.08 * sin(t * 23 + q), fy = base - hh - 3, p = 3.4 * sin(t * 3.1 + q) + (c.choc > 0 ? 8 * sin(t * 40) * c.choc : 0), ha = g.createRadialGradient(cx, fy - 8, 1, cx, fy - 8, 30 * f); ha.addColorStop(0, bas ? "rgba(255,90,40,.6)" : "rgba(255,180,80,.55)"), ha.addColorStop(1, "rgba(255,120,30,0)"), (g.fillStyle = ha), g.fillRect(cx - 32, fy - 40, 64, 64), (g.fillStyle = bas ? "#ff7a3a" : "#ffc861"), g.beginPath(), g.moveTo(cx - 5, fy - 3), g.quadraticCurveTo(cx - 7, fy - 12, cx + p, fy - 25 * f), g.quadraticCurveTo(cx + 7, fy - 12, cx + 5, fy - 3), g.quadraticCurveTo(cx, fy + 2, cx - 5, fy - 3), g.fill(), (g.fillStyle = "#fff6d8"), g.beginPath(), g.ellipse(cx, fy - 6, 2.6, 5, 0, 0, TAU), g.fill(); }
    const nb = bas && c.pv > 0 ? 1 + 0.12 * max(0, sin(t * 6)) : 1; g.save(), g.translate(x + 170, y + 66), g.scale(nb * (1 + 0.3 * c.choc + 0.2 * c.gain), nb * (1 + 0.3 * c.choc + 0.2 * c.gain)), got(g, 56), mot(g, String(c.pv), 0, 0, c.gain > 0.05 ? "#ffe28a" : bas || c.choc > 0.05 ? "#ff6a4a" : CLAIR, 5, "left"); const lg = g.measureText(String(c.pv)).width; g.restore(), liv(g, 24), mot(g, `/ ${c.max}`, x + 178 + lg, y + 76, "#a8936a", 0, "left");
    // What it carries.
    for (let i = 0; i < 2; i++) { const s = 46, a = x + w - 116 + i * (s + 6), b = y + h - s - 13, o = c.sac[i]; (g.fillStyle = "rgba(0,0,0,.5)"), coin(g, a, b, s, s, 6), g.fill(); if (o) g.save(), coin(g, a, b, s, s, 6), g.clip(), objetG(g, o.o, a + s / 2, b + s / 2, s * 0.56), g.restore(); (g.strokeStyle = o ? "rgba(216,178,94,.8)" : "rgba(216,178,94,.25)"), (g.lineWidth = 1.6), coin(g, a, b, s, s, 6), g.stroke(); if (o && o.u > 1) got(g, 20), mot(g, String(o.u), a + s - 8, b + s - 9, CLAIR, 4); }
    c.maux.filter((m) => m.n > 0).slice(0, 3).forEach((m, i) => { const a = x + 32 + i * 27, b = y + 112; (g.fillStyle = MAUX[m.k][1]), g.beginPath(), g.arc(a, b, 11, 0, TAU), g.fill(), got(g, 20), mot(g, m.k === "beni" ? "+" : m.k === "poison" ? String(m.n) : MAUX[m.k][0][0], a, b, ENCRE, 0); });
    // Whom one is waiting for; who opens; who has a shield up.
    if (c.signe) { const s = c.signe, a = x + w - 26, b = y + 28; if (s === "repos") got(g, 30), mot(g, "z", a - 6, b + 4, "#a9c4e8", 4), got(g, 21), mot(g, "z", a + 7, b - 8 + 3 * sin(t * 2), "#a9c4e8", 4); else if (s === "pret") (g.strokeStyle = "#9fd08a"), (g.lineWidth = 5), (g.lineCap = "round"), g.beginPath(), g.moveTo(a - 9, b), g.lineTo(a - 2, b + 8), g.lineTo(a + 11, b - 9), g.stroke(); else for (let i = 0; i < 3; i++) (g.fillStyle = `rgba(244,231,201,${0.35 + 0.65 * max(0, sin(t * 4 - i * 0.8))})`), g.beginPath(), g.arc(a - 10 + i * 10, b, 3.6, 0, TAU), g.fill(); }
    if (c.pare > 0) (g.globalAlpha = min(1, c.pare * 1.6)), ecu(g, x + 66, y + 74, 52 + 26 * (1 - c.pare), "#ffe28a", "rgba(255,226,138,.22)"), (g.globalAlpha = 1);
    if (c.vise) (g.strokeStyle = `rgba(255,70,40,${0.6 + 0.4 * sin(t * 8)})`), (g.lineWidth = 5), coin(g, x - 3, y - 3, w + 6, h + 6, 12), g.stroke(); else if (c.pas) (g.strokeStyle = OR), (g.lineWidth = 4), coin(g, x - 2, y - 2, w + 4, h + 4, 12), g.stroke();
    if (c.mort) (g.fillStyle = "rgba(0,0,0,.62)"), coin(g, x, y, w, h, 10), g.fill(); g.restore();
  }
  /** Beside each of them, what must be taken away from it. */
  private pancartes(g: G, sc: Scene) {
    const l = this.ennemis.filter((e) => e.mort < 1), r = l.length > 2 ? 17 : 22;
    // They do not write over each other: first where they would like to be, then what is left between them.
    const lar = (e: Pancarte) => max(e.s.length * (2 * r + 6) + 78, 170), place = l.flatMap((e) => { const b = e.boss ? null : sc.etres.get(e.id); if (!b) return []; const p = sc.ecran([b.x, b.y + b.h * 0.98 + 0.12, b.z]), w = lar(e); return [{ e, w, x: clamp(p[0], w / 2 + 20, 1580 - w / 2), y: clamp(p[1] - 26, 128, 560) }]; }).sort((a, b) => a.x - b.x);
    for (let k = 0; k < 6; k++) for (let i = 1; i < place.length; i++) { const a = place[i - 1], b = place[i], m = (a.w + b.w) / 2 + 12 - (b.x - a.x); if (m > 0 && abs(a.y - b.y) < 2 * r + 50) (a.x = max(a.w / 2 + 14, a.x - m / 2)), (b.x = min(1586 - b.w / 2, b.x + m / 2)); }
    place.forEach(({ e, x, y }) => { if (!e.x) (e.x = x), (e.y = y); (e.x += (x - e.x) * 0.14), (e.y += (y - e.y) * 0.14); });
    for (const e of l) {
      const a = e.vu * (1 - e.mort) * (1 - this.vcache); if (a < 0.02) continue; const n = e.s.length;
      if (e.boss) {
        const r = n > 12 ? 21 : 26, w = max(560, n * (2 * r + 8) + 80), y = 78; (g.globalAlpha = a), g.drawImage(calque(`chef ${e.nom} ${floor(w)}`, w + 12, 124, (k) => { k.translate(6, 6), feuille(k, 0, 0, w, 112), got(k, 42), mot(k, e.nom, w / 2, 32, "#f3d58c", 0); }), 800 - w / 2 - 6, y - 6, w + 12, 124); this.symboles(g, e, 800, y + 76, r, 8, n), this.griffe(g, e.deg, 800 + w / 2 - 34, y + 34), (g.globalAlpha = 1); continue;
      }
      (g.globalAlpha = a), got(g, l.length > 2 ? 26 : 34), mot(g, e.nom, e.x, e.y - r - 24, "#f6dca0", 7); const lw = n * (2 * r + 6) + 20 + 46; (g.fillStyle = "rgba(10,6,5,.72)"), coin(g, e.x - lw / 2, e.y - r - 7, lw, 2 * r + 14, r + 7), g.fill(), (g.strokeStyle = "rgba(216,178,94,.45)"), (g.lineWidth = 1.5), g.stroke(), this.symboles(g, e, e.x - 22, e.y, r, 6, n), this.griffe(g, e.deg, e.x + lw / 2 - 26, e.y, r / 24), (g.globalAlpha = 1);
    }
  }
  private symboles(g: G, e: Pancarte, x: number, y: number, r: number, ec: number, n: number) {
    const pas = 2 * r + ec, x0 = x - ((n - 1) * pas) / 2; e.s.forEach((s, i) => { const X = x0 + i * pas; if (s.part) { g.save(), (g.globalAlpha *= 1 - s.part), jeton(g, s.t, X, y - 30 * s.part, r, 1 + s.part * 0.9), g.restore(), (g.strokeStyle = `rgba(255,240,200,${1 - s.part})`), (g.lineWidth = 4), g.beginPath(), g.arc(X, y, r + 34 * s.part, 0, TAU), g.stroke(); return; } jeton(g, s.t, X, y, r, back(s.k)); if (e.nul === s.t) (g.strokeStyle = "rgba(10,5,4,.92)"), (g.lineWidth = 7), g.beginPath(), g.moveTo(X - r, y + r), g.lineTo(X + r, y - r), g.stroke(), (g.strokeStyle = "#e8dcc0"), (g.lineWidth = 3), g.stroke(); });
  }
  /** What it costs to be late. */
  private griffe(g: G, n: number, x: number, y: number, k = 1) { g.save(), g.translate(x, y), g.scale(k, k), (g.fillStyle = SANG), g.beginPath(), g.moveTo(0, -20), g.bezierCurveTo(6, -8, 15, 0, 15, 9), g.arc(0, 9, 15, 0, PI), g.bezierCurveTo(-15, 0, -6, -8, 0, -20), g.fill(), got(g, 26), mot(g, String(n), 0, 9, "#fff0d8", 0), g.restore(); }
  /** What Marcel is reading; the words come as he says them. */
  private leRecit(g: G) {
    const r = this.recit; if (!r || this.vrecit < 0.02) return; const L = 1080, s = r.s, n = s.length > 230 ? 31 : 35, lh = n * 1.22; liv(g, n); const l = lines(g, s.slice(1), L - 70), h = l.length * lh + 40, y = this.ennemis.some((b) => b.boss) ? 196 : 74, x = 800 - L / 2, k = this.vrecit; g.save(), (g.globalAlpha = k), g.translate(0, (1 - k) * -26);
    g.drawImage(calque(`recit ${h | 0}`, L + 12, h + 12, (c) => { c.translate(6, 6), feuille(c, 0, 0, L, h, "rgba(14,9,7,.88)"); }), x - 6, y - 6, L + 12, h + 12);
    got(g, n * 1.75), (g.textBaseline = "alphabetic"), (g.textAlign = "left"), (g.fillStyle = "#d8452e"); const lar = g.measureText(s[0]).width + 4; g.fillText(s[0], x + 28, y + 20 + n * 1.02); liv(g, n), (g.fillStyle = CLAIR); let vu = r.fini ? 1e4 : r.u !== undefined ? r.u * s.length * 1.03 + 5 : r.t * 34;
    l.forEach((m, i) => { const X = x + 28 + (i ? 0 : lar), Y = y + 20 + n * 0.92 + i * lh; if (vu >= m.length) g.fillText(m, X, Y); else if (vu > 0) { const a = m.slice(0, floor(vu)), d = m.slice(floor(vu), floor(vu) + 3); g.fillText(a, X, Y), (g.globalAlpha = k * 0.4), g.fillText(d, X + g.measureText(a).width, Y), (g.globalAlpha = k); } vu -= m.length; }); g.restore();
  }
  get ecrit() { return !this.recit || this.recit.fini || this.recit.t * 34 > this.recit.s.length; }
  private lesChoix(g: G) {
    const c = this.choix!, n = c.l.length, w = n > 3 ? 340 : n > 2 ? 400 : 470, e = 26, x0 = 800 - (n * w + (n - 1) * e) / 2, y = 330; c.l.forEach((o, i) => {
      const u = back(clamp(c.t * 2.2 - i * 0.22)), pris = c.pris === i, non = c.pris >= 0 && !pris; if (u <= 0) return; const a = non ? 1 - smooth(c.tp * 2.4) : 1; if (a <= 0) return; const x = x0 + i * (w + e), k = u * (pris ? 1 + 0.09 * smooth(c.tp * 3) : 1), ro = (i - (n - 1) / 2) * 0.022 + 0.006 * sin(this.t * 1.3 + i); liv(g, 34); const l = lines(g, o.s, w - 56), h = max(112, l.length * 40 + 50);
      g.save(), (g.globalAlpha = a), g.translate(x + w / 2, y + h / 2 + (non ? 120 * smooth(c.tp * 2) : 0)), g.rotate(ro + (non ? 0.3 * smooth(c.tp * 2) * (i % 2 ? 1 : -1) : 0)), g.scale(k, k); g.drawImage(calque(`choix ${o.s} ${w} ${o.ok}`, w + 40, h + 40, (q) => { q.translate(20, 20), papier(q, 0, 0, w, h, i + o.s.length, o.ok ? "#efe0ba" : "#a99a7c", o.ok ? "#cbb07c" : "#7f7053"), liv(q, 34), (q.fillStyle = o.ok ? "#24140a" : "#4c3f2c"), (q.textAlign = "center"), (q.textBaseline = "middle"), l.forEach((m, j) => q.fillText(m, w / 2, h / 2 + (j - (l.length - 1) / 2) * 40)); }), -w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
      // A seal for each voice.
      const v = c.votes.flatMap((x2, q) => (x2 === i ? [q] : [])); v.forEach((q, j) => this.cachet(g, this.cartes[q]?.h, (j - (v.length - 1) / 2) * 62, h / 2 + 2)); if (!o.ok) (g.fillStyle = "#6a2a1c"), got(g, 26), mot(g, "Impossible", 0, h / 2 - 14, "#e9b9a0", 5); g.restore();
    });
  }
  private cachet(g: G, h: HerosId | undefined, x: number, y: number) { if (!h) return; g.save(), g.translate(x, y), (g.fillStyle = "rgba(0,0,0,.5)"), g.beginPath(), g.arc(2, 4, 29, 0, TAU), g.fill(), (g.fillStyle = HEROS[h].c), g.beginPath(); for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, r = 27 + 2.4 * sin(i * 2.7); g.lineTo(r * Math.cos(a), r * sin(a)); } g.fill(), g.beginPath(), g.arc(0, 0, 21, 0, TAU), g.save(), g.clip(), herosG(g, h, -24, -20, 48, 56), g.restore(), (g.strokeStyle = "rgba(255,240,210,.5)"), (g.lineWidth = 2), g.stroke(), g.restore(); }
  /** What the dice must show. */
  private lEpreuve(g: G) {
    const e = this.epreuve!, u = back(clamp(e.t * 2)); if (u <= 0) return; g.save(), g.translate(800, 372), g.scale(u, u); const l: (Trait | "D")[] = e.reste ? e.reste : ([...e.but] as (Trait | "D")[]), r = l.length > 6 ? 30 : 42, pas = 2 * r + (e.reste ? 12 : 64), w = max(420, (l.length - 1) * pas + 2 * r + 90); g.drawImage(calque(`epreuve ${w | 0} ${r}`, w + 12, 190, (c) => { c.translate(6, 6), feuille(c, 0, 0, w, 178); }), -w / 2 - 6, -72 - 6, w + 12, 190); liv(g, 28, true), mot(g, e.dit, 0, -44, "#e8cf96", 0);
    l.forEach((t, i) => { const x = (i - (l.length - 1) / 2) * pas; if (t === "D") ecu(g, x, 36, r, OR, "rgba(216,178,94,.18)"), got(g, r * 0.9), mot(g, "×2", x, 34, OR, 0); else jeton(g, t, x, 36, r); if (!e.reste && i) liv(g, 28, true), mot(g, "ou", x - pas / 2, 36, "#d9c69a", 0); }); if (e.reste && !l.length) got(g, 40), mot(g, "C’est fait", 0, 34, OR, 0); g.restore();
  }
  /** What was found, and who takes it. */
  private leButin(g: G) {
    const b = this.butin!, n = b.l.length, w = 250, e = 34, x0 = 800 - (n * w + (n - 1) * e) / 2, y = 250; b.l.forEach((id, i) => {
      const u = back(clamp(b.t * 1.8 - i * 0.3)), p = b.pris.get(i), v = p ? smooth(p.t * 1.7) : 0; if (u <= 0 || v >= 1) return; const o = objet(id), c = p && p.q >= 0 ? this.ou(p.q) : null, X = lerp(x0 + i * (w + e) + w / 2, c ? c.x + c.w - 70 : x0 + i * (w + e) + w / 2, v), Y = lerp(y + 170, c ? c.y + 100 : 760, v), k = u * lerp(1, 0.16, v); g.save(), (g.globalAlpha = p && p.q < 0 ? 1 - v : 1), g.translate(X, Y), g.scale(k, k);
      const h = g.createRadialGradient(0, -40, 20, 0, -40, 230); h.addColorStop(0, `rgba(255,200,100,${0.32 + 0.06 * sin(this.t * 3)})`), h.addColorStop(1, "rgba(255,180,60,0)"), (g.fillStyle = h), g.fillRect(-240, -280, 480, 480);
      g.drawImage(calque(`butin ${id}`, w + 12, 352, (q) => { q.translate(6, 6), feuille(q, 0, 0, w, 340), q.save(), coin(q, 16, 16, w - 32, 188, 6), q.clip(), objetG(q, id, w / 2, 110, 110), q.restore(), (q.strokeStyle = OR), (q.lineWidth = 2), coin(q, 16, 16, w - 32, 188, 6), q.stroke(), got(q, 29), (q.fillStyle = "#f3d58c"), (q.textAlign = "center"), (q.textBaseline = "middle"); const nm = lines(q, o.nom, w - 30); nm.forEach((m, j) => q.fillText(m, w / 2, 228 + j * 28)), liv(q, 22), (q.fillStyle = CLAIR); const y1 = 228 + nm.length * 28 + 4; lines(q, o.dit, w - 34).slice(0, 4).forEach((m, j) => q.fillText(m, w / 2, y1 + j * 24)); }), -w / 2 - 6, -176, w + 12, 352); g.restore();
    });
  }
  private leTitre(g: G) {
    const { s, sous, t, d, gros } = this.titre!, k = smooth(t * 2.2) * smooth((d - t) * 2.2), n = gros ? 170 : s.length > 22 ? 84 : 108; (g.globalAlpha = k); const f = g.createLinearGradient(0, 290, 0, 610); f.addColorStop(0, "rgba(6,3,2,0)"), f.addColorStop(0.5, "rgba(6,3,2,.8)"), f.addColorStop(1, "rgba(6,3,2,0)"), (g.fillStyle = f), g.fillRect(0, 290, 1600, 320); const e = 1 + 0.03 * t; g.save(), g.translate(800, 440), g.scale(e, e), got(g, n), mot(g, s, 0, 0, "#f4ddae", 12), g.restore(); const l = 330 * smooth(t * 1.6 - 0.3); (g.strokeStyle = OR), (g.lineWidth = 2), g.beginPath(), g.moveTo(800 - l, 440 + n * 0.62), g.lineTo(800 + l, 440 + n * 0.62), g.stroke(), (g.fillStyle = OR), g.beginPath(), g.moveTo(800, 440 + n * 0.62 - 8), g.lineTo(808, 440 + n * 0.62), g.lineTo(800, 440 + n * 0.62 + 8), g.lineTo(792, 440 + n * 0.62), g.fill(); if (sous) (g.globalAlpha = k * smooth(t * 2 - 0.6)), liv(g, 34, true), mot(g, sous, 800, 440 + n * 0.62 + 42, "#e0cb9a", 6); g.globalAlpha = 1;
  }
}
/** What each die is worth, for the telephones and the first page. */
export const faces = (h: HerosId): Face[] => [...HEROS[h].de];
export const compteT = (h: HerosId): Record<Trait, number> => { const n = { F: 0, R: 0, S: 0 }; for (const f of HEROS[h].de) n[f.t] += f.d ? 2 : 1; return n; };
export { DONS, signe, TRAITS };
