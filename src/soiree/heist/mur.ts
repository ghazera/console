// What is written over the train: the round on top, the pile below, one plate for each of them. It decides nothing.
import { back, clamp, cos, max, min, PI, sin, smooth, type G } from "../pinceau";
import { coin } from "../oubliettes/signes";
import { calque, vide } from "../oubliettes/mur";
import { BANDITS, type BanditId } from "./bandits";
import { EVENEMENTS, TOURS, type EvenementId, type Manche, type Tour } from "./manches";
import { affiche, balleG, bit, butinG, carteG, dollars, ENCRE, etoile, OR, papier, portrait, ROUGE, rye, tient } from "./signes";
import type { Acte } from "./regles";

export interface Plaque { b: number; h: BanditId; qui: string; balles: number; bourses: number; bijoux: number; mallettes: number; /** Whose turn. */ la: boolean; pense: boolean; gain: number; choc: number }
export interface PileC { b: number; h: BanditId; a: Acte; cache: boolean; /** Since it was put down. */ t: number; /** Turned over. */ vu: number; etat: "" | "la" | "fait" | "rate"; de: [number, number] }
export interface Ligne { s: string; v: number }
export interface Affiche { h: BanditId[]; nom: string; lignes: Ligne[]; total: number; gagne: boolean; note?: string }
interface Chiffre { x: number; y: number; s: string; c: string; n: number; t: number }
const CLAIR = "#fff0cc";
/** Dark plank, brass nails. */
const planche = (cle: string, w: number, h: number, c = "#5a2e1a") => calque(`planche ${cle}`, w + 12, h + 12, (g) => {
  g.translate(6, 6), (g.fillStyle = "rgba(20,8,4,.55)"), coin(g, 2, 5, w, h, 9), g.fill(), (g.fillStyle = "#24100a"), coin(g, 0, 0, w, h, 9), g.fill(), g.save(), coin(g, 3, 3, w - 6, h - 6, 7), g.clip(), (g.fillStyle = c), g.fillRect(0, 0, w, h); for (let i = 0; i < h / 5; i++) (g.fillStyle = i % 2 ? "rgba(255,210,140,.06)" : "rgba(20,6,2,.16)"), g.beginPath(), g.moveTo(0, i * 5), g.bezierCurveTo(w * 0.3, i * 5 + 5 * sin(i * 2.3), w * 0.7, i * 5 - 5 * sin(i * 1.7), w, i * 5 + 2), g.lineTo(w, i * 5 + 3.4), g.bezierCurveTo(w * 0.7, i * 5 - 2, w * 0.3, i * 5 + 7, 0, i * 5 + 2), g.fill(); g.restore(), (g.strokeStyle = "rgba(230,176,74,.75)"), (g.lineWidth = 2), coin(g, 6, 6, w - 12, h - 12, 5), g.stroke(); for (const [x, y] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) (g.fillStyle = "#ffd88a"), g.beginPath(), g.arc(x, y, 3.2, 0, 7), g.fill();
});
/** What is kept is painted finer than it is shown. */
const colle = (g: G, c: HTMLCanvasElement, x: number, y: number, w = c.width / 1.2, h = c.height / 1.2) => g.drawImage(c, x, y, w, h);
/** Letters with a dark edge: they are read over any landscape. */
export function mot(g: G, s: string, x: number, y: number, c = CLAIR, bord = 6) { (g.textBaseline = "middle"), (g.lineJoin = "round"); if (bord) (g.lineWidth = bord), (g.strokeStyle = "rgba(32,12,6,.92)"), g.strokeText(s, x, y); (g.fillStyle = c), g.fillText(s, x, y); }
/** One turn of the round: seen, hidden, twice, or the other way round. */
export function tourG(g: G, t: Tour, x: number, y: number, r: number, c = ENCRE, f = "#f0dcb0") {
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50), (g.lineWidth = 6), (g.lineJoin = "round"), (g.strokeStyle = c); const k = (dx: number, a: number) => { g.save(), g.translate(dx, 0), g.rotate(a), (g.fillStyle = f), coin(g, -22, -32, 44, 64, 7), g.fill(), g.stroke(), etoile(g, 0, 0, 13, c), g.restore(); };
  if (t === "plein") k(0, 0); else if (t === "double") k(-15, -0.16), k(15, 0.16); else if (t === "tunnel") { (g.fillStyle = c), g.beginPath(), g.moveTo(-40, 36), g.lineTo(-40, -4), g.arc(0, -4, 40, PI, 0), g.lineTo(40, 36), g.closePath(), g.fill(), (g.fillStyle = "#120806"), g.beginPath(), g.moveTo(-26, 36), g.lineTo(-26, 0), g.arc(0, 0, 26, PI, 0), g.lineTo(26, 36), g.closePath(), g.fill(), (g.strokeStyle = f), (g.lineWidth = 3), g.beginPath(), g.arc(0, -4, 34, PI, 0), g.stroke(); }
  else { k(0, 0), (g.lineWidth = 8), g.beginPath(), g.arc(0, 0, 42, -0.5, 1.9, true), g.stroke(), (g.fillStyle = c), g.beginPath(), g.moveTo(-26, 47), g.lineTo(-2, 32), g.lineTo(-4, 58), g.closePath(), g.fill(); } g.restore();
}
export class MurH {
  t = 0; manche: Manche | null = null; n = 0; sur = 5; tour = -1; plaques: Plaque[] = []; pile: PileC[] = []; active = -1; /** The programme is over: now they are played. */ action = false; invite = ""; sousinvite = "";
  /** The round, held up for everybody. */ programme: { m: Manche; n: number; sur: number; t: number } | null = null; titre: { s: string; sous: string; t: number; d: number; gros?: boolean } | null = null; carton: { h: BanditId; t: number; d: number } | null = null; evenement: { id: EvenementId; t: number; d: number } | null = null; fin: { l: Affiche[]; prix: { h: BanditId; titre: string; dit: string }[]; t: number } | null = null;
  chiffres: Chiffre[] = []; nu = true; vnu = 1; /** The lobby, or anything that draws itself. */ jeu: ((g: G) => void) | null = null; private grand: { c: PileC; t: number } | null = null;
  chiffre(x: number, y: number, s: string, c = "#ffe08a", n = 58) { this.chiffres.push({ x: clamp(x, 120, 1480), y: clamp(y, 150, 560), s, c, n, t: 0 }); }
  montre(c: PileC | null) { this.grand = c ? { c, t: 0 } : null; }
  ouPlaque(b: number): { x: number; y: number; w: number; h: number } { const n = this.plaques.length, w = min(290, (1560 - (n - 1) * 10) / max(1, n)), i = max(0, this.plaques.findIndex((p) => p.b === b)); return { x: 800 - (n * w + (n - 1) * 10) / 2 + i * (w + 10), y: 800, w, h: 90 }; }
  /** Of a long pile, what is behind us leaves the picture. */
  private avant = 0;
  private ouPile(i: number): [number, number, number] { const n = this.pile.length - this.avant, w = n > 14 ? 86 : 96;  i -= this.avant; const d = min(w + 12, (1520 - w) / max(1, n - 1)); return [max(40, 800 - (d * (n - 1) + w) / 2) + i * d, 790 - w * 1.42, w]; }
  pose(c: Omit<PileC, "t" | "vu" | "etat" | "de">, vite = false) { const p = this.ouPlaque(c.b); this.pile.push({ ...c, t: vite ? 9 : 0, vu: c.cache ? 0 : 1, etat: "", de: [p.x + p.w / 2 - 48, p.y - 30] }); }
  maj(dt: number) {
    this.t += dt; { const v = this.action ? max(0, min(this.active - 2, this.pile.length - 8)) : 0; this.avant = v ? this.avant + (v - this.avant) * min(1, dt * 5) : 0; } this.vnu += ((this.nu ? 1 : 0) - this.vnu) * min(1, dt * 6); for (const p of this.plaques) (p.gain = max(0, p.gain - dt * 1.5)), (p.choc = max(0, p.choc - dt * 2.2)); this.pile.forEach((c, i) => { c.t += dt; if (this.action && (c.etat || i <= this.active)) c.vu = min(1, c.vu + dt * 4); }); for (const c of this.chiffres) c.t += dt; this.chiffres = this.chiffres.filter((c) => c.t < 1.7);
    if (this.programme) this.programme.t += dt; if (this.grand) this.grand.t += dt; if (this.fin) this.fin.t += dt; for (const k of ["titre", "carton", "evenement"] as const) { const o = this[k]; if (o && (o.t += dt) > o.d) this[k] = null; }
  }
  peins(g: G) {
    g.save(), (g.textAlign = "center"), (g.textBaseline = "middle"); colle(g, calque("wh bord", 800, 450, (c) => { const q = c.createRadialGradient(400, 210, 230, 400, 225, 500); q.addColorStop(0, "rgba(40,12,4,0)"), q.addColorStop(1, "rgba(40,12,4,.62)"), (c.fillStyle = q), c.fillRect(0, 0, 800, 450); }), 0, 0, 1600, 900);
    const la = 1 - this.vnu; if (la > 0.01) { g.save(), g.translate(0, -150 * this.vnu), this.entete(g), g.restore(), g.save(), g.translate(0, 290 * this.vnu), this.laPile(g), this.plaques.forEach((p) => this.plaque(g, p)), g.restore(); if (this.grand) this.enGrand(g, la); }
    this.jeu?.(g); if (this.invite && !this.programme && !this.titre && !this.evenement && la > 0.5) this.lInvite(g);
    for (const c of this.chiffres) { const k = back(min(1, c.t * 5)); (g.globalAlpha = 1 - smooth((c.t / 1.7 - 0.65) / 0.35)), g.save(), g.translate(c.x, c.y - 60 * smooth(c.t / 1.7)), g.scale(k, k), rye(g, c.n), mot(g, c.s, 0, 0, c.c, 10), g.restore(), (g.globalAlpha = 1); }
    if (this.carton) this.leCarton(g); if (this.evenement) this.lEvenement(g); if (this.programme) this.leProgramme(g); if (this.titre) this.leTitre(g); if (this.fin) this.laFin(g); g.restore();
  }
  // --- Above ----------------------------------------------------------------------------------------------------------------------------
  private entete(g: G) {
    const m = this.manche; if (!m) return; const n = m.tours.length, w = max(680, 430 + n * 62), x = 800 - w / 2; colle(g, planche(`tete ${w}`, w, 78), x - 6, 4);
    (g.textAlign = "left"), tient(g, m.nom, 27, w - n * 62 - 62), mot(g, m.nom, x + 26, 38, CLAIR, 0), tient(g, `Manche ${this.n + 1} sur ${this.sur}${m.ev ? `, puis : ${EVENEMENTS[m.ev].nom.toLowerCase()}` : ""}`, 19, w - n * 62 - 62, bit), mot(g, `Manche ${this.n + 1} sur ${this.sur}${m.ev ? `, puis : ${EVENEMENTS[m.ev].nom.toLowerCase()}` : ""}`, x + 26, 65, "#e8c890", 0); g.textAlign = "center";
    m.tours.forEach((t, i) => { const X = x + w - 34 - (n - i - 0.5) * 60 + 8, on = i === this.tour && !this.action, passe = i < this.tour || this.action; (g.globalAlpha = passe ? 0.38 : 1); if (on) (g.fillStyle = `rgba(255,200,90,${0.55 + 0.25 * sin(this.t * 4)})`), g.beginPath(), g.arc(X, 49, 29, 0, 7), g.fill(); tourG(g, t, X, 49, on ? 26 : 21, "#2a120c", on ? "#fff4d6" : "#e2c48c"), (g.globalAlpha = 1); });
  }
  private lInvite(g: G) { g.save(), rye(g, 34); const w = max(320, g.measureText(this.invite).width + 76, 0), y = 92; colle(g, planche(`dit ${Math.ceil(w / 20) * 20}`, Math.ceil(w / 20) * 20, 58, "#8a2a1c"), 800 - Math.ceil(w / 20) * 10 - 6, y - 6); mot(g, this.invite, 800, y + 31, CLAIR, 0); if (this.sousinvite) bit(g, 27, true), mot(g, this.sousinvite, 800, y + 84, CLAIR, 7); g.restore(); }
  // --- Below ----------------------------------------------------------------------------------------------------------------------------
  private laPile(g: G) {
    this.pile.forEach((c, i) => {
      const f = clamp(i - this.avant + 1); if (f <= 0) return;
      const [X, Y, w] = this.ouPile(i), u = smooth(min(1, c.t * 2.4)), la = this.action && i === this.active, q = la ? 1.16 : 1, x = c.de[0] + (X - c.de[0]) * u, y = c.de[1] + (Y - c.de[1]) * u - 90 * sin(PI * u) - (la ? 16 : 0), fait = c.etat === "fait" || c.etat === "rate", k = Math.abs(1 - 2 * c.vu), face = c.vu > 0.5; g.save(), g.translate(x + w / 2, y + w * 1.42), g.scale(q * max(0.03, c.cache ? k : 1), q), (g.globalAlpha = (fait && !la ? 0.42 : 1) * f);
      if (la) (g.fillStyle = "rgba(255,206,96,.75)"), coin(g, -w / 2 - 6, -w * 1.42 - 6, w + 12, w * 1.42 + 12, 11), g.fill(); g.drawImage(carteC(face ? c.a : null, c.h), -w / 2, -w * 1.42, w, w * 1.42); if (c.etat === "rate") tampon(g, "Raté", 0, -w * 0.72, w * 0.26); (g.globalAlpha = 1), g.restore();
    });
  }
  private plaque(g: G, p: Plaque) {
    const { x, y, w, h } = this.ouPlaque(p.b), B = BANDITS[p.h], s = p.choc > 0 ? 8 * p.choc * sin(this.t * 60) : 0; g.save(), g.translate(x + s, y - (p.la ? 6 : 0)); colle(g, planche(`${p.h} ${Math.round(w)}`, w, h, p.h === "corbeau" ? "#234e55" : p.h === "fantome" ? "#4b4760" : B.c), -6, -6); if (p.la) (g.strokeStyle = `rgba(255,222,130,${0.7 + 0.3 * sin(this.t * 5)})`), (g.lineWidth = 5), coin(g, -1, -1, w + 2, h + 2, 10), g.stroke();
    colle(g, calque(`tete ${p.h}`, 78, 78, (c) => { c.save(), coin(c, 2, 2, 74, 74, 8), c.clip(), portrait(c, p.h, 0, 0, 78, 78), c.restore(), (c.strokeStyle = OR), (c.lineWidth = 3), coin(c, 2, 2, 74, 74, 8), c.stroke(); }), 6, 6); (g.textAlign = "left"), tient(g, p.qui || B.nom, 23, w - 100), mot(g, p.qui || B.nom, 92, 23, CLAIR, 0);
    let a = 104; const lot = (k: "bourse" | "bijou" | "mallette", n: number) => { if (!n) return; butinG(g, k, a, 47, 12), bit(g, 19, true), mot(g, `${n}`, a + 14, 48, "#fff0cc", 0), (a += 44); }; lot("bourse", p.bourses), lot("bijou", p.bijoux), lot("mallette", p.mallettes); for (let i = 0; i < 6; i++) balleG(g, 100 + i * 14, 72, 21, i >= p.balles);
    if (p.pense) for (let i = 0; i < 3; i++) (g.fillStyle = `rgba(255,240,204,${0.3 + 0.7 * max(0, sin(this.t * 4 - i * 0.8))})`), g.beginPath(), g.arc(w - 48 + i * 13, 72, 4, 0, 7), g.fill(); if (p.gain > 0) (g.fillStyle = `rgba(255,226,130,${0.5 * p.gain})`), coin(g, 0, 0, w, h, 9), g.fill(); g.restore();
  }
  /** The card being played, big enough for the sofa at the back. */
  private enGrand(g: G, la: number) { const { c, t } = this.grand!, k = back(min(1, t * 3.4)), w = 212, v = c.vu, e = Math.abs(1 - 2 * v); g.save(), (g.globalAlpha = la), g.translate(48 + w / 2, 170 + (w * 1.42) / 2), g.rotate(-0.05 + 0.012 * sin(this.t * 1.3)), g.scale(k * (c.cache ? max(0.03, e) : 1), k), (g.fillStyle = "rgba(20,6,2,.4)"), coin(g, -w / 2 + 7, -w * 0.71 + 11, w, w * 1.42, 14), g.fill(), g.drawImage(carteC(v > 0.5 ? c.a : null, c.h), -w / 2, -w * 0.71, w, w * 1.42); if (c.etat === "rate") tampon(g, "Raté", 0, 0, 62); g.restore(); }
  // --- In the middle -------------------------------------------------------------------------------------------------------------------------
  private leProgramme(g: G) {
    const { m, n, sur, t } = this.programme!, k = back(min(1, t * 2.6)), nt = m.tours.length, W = max(820, nt * 172 + 70), H = m.ev ? 520 : 400; g.save(), (g.fillStyle = `rgba(24,8,4,${0.45 * min(1, t * 3)})`), g.fillRect(0, 0, 1600, 900), g.translate(800, 440), g.rotate(-0.012), g.scale(k, k), g.translate(-W / 2, -H / 2);
    colle(g, calque(`prog ${m.id} ${n}`, W + 20, H + 20, (c) => {
      c.translate(6, 6), (c.fillStyle = "rgba(20,6,2,.45)"), coin(c, 5, 8, W, H, 12), c.fill(), papier(c, 0, 0, W, H, 12), (c.textAlign = "center"), (c.textBaseline = "middle"), (c.fillStyle = ROUGE), bit(c, 28, true), c.fillText(m.gare ? "Dernière manche" : `Manche ${n + 1} sur ${sur}`, W / 2, 56), (c.fillStyle = ENCRE), tient(c, m.nom, 62, W - 100), c.fillText(m.nom, W / 2, 118);
      m.tours.forEach((o, i) => { const X = W / 2 + (i - (nt - 1) / 2) * 172; tourG(c, o, X, 218, 52, ENCRE, "#fff4d8"), (c.fillStyle = ENCRE), tient(c, TOURS[o].nom, 25, 160), c.fillText(TOURS[o].nom, X, 300); });
      bit(c, 22), (c.fillStyle = "#6a3a22"), c.fillText("Un signe par tour de table, dans l’ordre.", W / 2, 344); if (m.ev) { const E = EVENEMENTS[m.ev]; (c.fillStyle = ROUGE), coin(c, 50, 380, W - 100, 100, 8), c.fill(), (c.fillStyle = CLAIR), tient(c, `À la fin : ${E.nom.toLowerCase()}`, 32, W - 140), c.fillText(`À la fin : ${E.nom.toLowerCase()}`, W / 2, 413), tient(c, E.dit, 23, W - 140, bit), c.fillText(E.dit, W / 2, 452); }
    }), -6, -6), g.restore();
  }
  private lEvenement(g: G) { const { id, t, d } = this.evenement!, E = EVENEMENTS[id], u = smooth(t * 4) * smooth((d - t) * 4), W = 1100; g.save(), g.translate(800, 150), g.scale(1, u), g.translate(-W / 2, 0); colle(g, calque(`ev ${id}`, W + 20, 156, (c) => { c.translate(6, 6), (c.fillStyle = "rgba(20,6,2,.45)"), coin(c, 5, 7, W, 136, 10), c.fill(), papier(c, 0, 0, W, 136, 10), (c.textAlign = "center"), (c.textBaseline = "middle"), (c.fillStyle = ROUGE), tient(c, E.nom, 50, W - 80), c.fillText(E.nom, W / 2, 50), (c.fillStyle = ENCRE), tient(c, E.dit, 28, W - 80, bit), c.fillText(E.dit, W / 2, 100); }), -6, -6), g.restore(); }
  private leTitre(g: G) {
    const { s, sous, t, d, gros } = this.titre!, u = min(1, t * 3), f = smooth((d - t) * 3); g.save(), (g.globalAlpha = f), g.translate(800, gros ? 380 : 330), g.scale(1.6 - 0.6 * smooth(u), 1.6 - 0.6 * smooth(u)), (g.globalAlpha = f * u); if (gros) { const l = s.split(" "); l.forEach((m, i) => { rye(g, 210), (g.lineJoin = "round"); const y = (i - (l.length - 1) / 2) * 205; (g.lineWidth = 34), (g.strokeStyle = "#2a0f08"), g.strokeText(m, 0, y), (g.lineWidth = 14), (g.strokeStyle = "#ffcf6e"), g.strokeText(m, 0, y); const q = g.createLinearGradient(0, y - 90, 0, y + 90); q.addColorStop(0, "#ff9a3a"), q.addColorStop(1, "#a8201a"), (g.fillStyle = q), g.fillText(m, 0, y); }); if (sous) bit(g, 44, true), mot(g, sous, 0, l.length * 103 + 40, CLAIR, 11); }
    else tient(g, s, 108, 1300), mot(g, s, 0, 0, CLAIR, 18), sous && (tient(g, sous, 36, 1200, (q, n) => bit(q, n, true)), mot(g, sous, 0, 86, "#ffd98a", 9)); g.restore();
  }
  /** Who that is: as the film goes by. */
  private leCarton(g: G) { const { h, t, d } = this.carton!, B = BANDITS[h], u = smooth(t * 4), f = smooth((d - t) * 5), x = 90 - 700 * (1 - u) - 700 * (1 - f); g.save(), g.translate(x, 610), g.rotate(-0.03), (g.fillStyle = "#24100a"), g.beginPath(), g.moveTo(-200, 0), g.lineTo(720, 0), g.lineTo(690, 90), g.lineTo(720, 180), g.lineTo(-200, 180), g.closePath(), g.fill(), (g.fillStyle = B.c), g.beginPath(), g.moveTo(-200, 9), g.lineTo(700, 9), g.lineTo(673, 90), g.lineTo(700, 171), g.lineTo(-200, 171), g.closePath(), g.fill(), (g.textAlign = "left"), rye(g, 82), mot(g, B.nom, 20, 66, CLAIR, 12), tient(g, B.dit, 30, 620, bit), mot(g, B.dit, 22, 132, CLAIR, 0), g.restore(); }
  // --- At the terminus --------------------------------------------------------------------------------------------------------------------------
  /** When the last line of the posters has been read. */
  dureeFin(f = this.fin) { return f ? 1.2 + max(...f.l.map((a) => a.lignes.length)) * 1.15 + 1.2 : 0; }
  private laFin(g: G) {
    const F = this.fin!, n = F.l.length, W = min(330, 1500 / n - 26), H = min(640, W * 1.62 + 150), y0 = 52, fini = this.dureeFin(); g.fillStyle = `rgba(28,8,4,${0.5 * min(1, F.t * 1.5)})`; g.fillRect(0, 0, 1600, 900);
    F.l.forEach((a, i) => {
      const x = 800 + (n < 4 ? 250 * smooth((F.t - fini) * 0.8) : 0) + (i - (n - 1) / 2) * (W + 30), u = back(clamp(F.t * 1.8 - i * 0.18)), or = a.gagne && F.t > fini; if (u <= 0) return; g.save(), g.translate(x, y0 + (or ? -8 : 0)), g.rotate(0.014 * sin(i * 5) * (or ? 0 : 1)), g.scale(u * (or ? 1.04 : 1), u * (or ? 1.04 : 1)); if (or) { (g.fillStyle = "rgba(255,214,110,.85)"), coin(g, -W / 2 - 10, -10, W + 20, H + 20, 14), g.fill(); }
      colle(g, calque(`fin ${a.h.join()} ${a.nom} ${Math.round(W)}`, W, H, (c) => { papier(c, 0, 0, W, H, 8), (c.textAlign = "center"), (c.textBaseline = "middle"), (c.fillStyle = ENCRE), tient(c, "WANTED", W * 0.2, W * 0.8), c.fillText("WANTED", W / 2, W * 0.14); const w = (W - W * 0.16) / a.h.length; a.h.forEach((h, k) => { c.save(), c.beginPath(), c.rect(W * 0.08 + k * w, W * 0.24, w, W * 0.64), c.clip(), portrait(c, h, W * 0.08 + k * w, W * 0.24, w, W * 0.64), c.restore(); }), (c.strokeStyle = ENCRE), (c.lineWidth = 4), c.strokeRect(W * 0.08, W * 0.24, W * 0.84, W * 0.64), (c.fillStyle = ROUGE), tient(c, a.nom, W * 0.12, W * 0.86), c.fillText(a.nom, W / 2, W * 0.99); }), -W / 2, 0);
      const y1 = W * 1.06, e = min(W * 0.15, (H - W * 0.22 - y1) / a.lignes.length); let s = 0; a.lignes.forEach((l, k) => { const z = F.t - 1.2 - k * 1.15; if (z <= 0) return; const q = smooth(z * 2); s += Math.round((l.v * q) / 10) * 10; (g.globalAlpha = q), (g.fillStyle = ENCRE), (g.textAlign = "left"), tient(g, l.s, min(W * 0.085, e * 0.72), W * 0.5, bit), g.fillText(l.s, -W * 0.41, y1 + (k + 0.5) * e), (g.textAlign = "right"), bit(g, min(W * 0.085, e * 0.74), true), g.fillText(dollars(l.v), W * 0.41, y1 + (k + 0.5) * e), (g.globalAlpha = 1); });
      (g.textAlign = "center"), (g.fillStyle = ROUGE), tient(g, dollars(F.t > fini - 1 ? a.total : s), min(W * 0.17, 52), W * 0.84), g.fillText(dollars(F.t > fini - 1 ? a.total : s), 0, H - W * 0.135); if (or) tampon(g, "Gagné", W * 0.2, W * 0.66, W * 0.17); g.restore();
    });
    const v = F.t - fini - 0.8; if (v > 0) { const l = F.prix, w = min(300, 1500 / max(1, l.length)); l.forEach((p, i) => { const u = back(clamp(v * 1.6 - i * 0.35)); if (u <= 0) return; g.save(), g.translate(800 + (i - (l.length - 1) / 2) * w, 794), g.scale(u, u), colle(g, planche(`prix ${Math.round(w)}`, w - 14, 124, BANDITS[p.h].c), -(w - 14) / 2 - 6, -68); g.save(), g.beginPath(), g.arc(-w / 2 + 50, 0, 36, 0, 7), g.clip(), portrait(g, p.h, -w / 2 + 14, -36, 72, 72), g.restore(), (g.textAlign = "left"), tient(g, p.titre, 24, w - 120), mot(g, p.titre, -w / 2 + 96, -22, CLAIR, 0); const m = p.dit.split(" "), li = [""]; bit(g, 18); for (const q of m) { const s = `${li[li.length - 1]} ${q}`.trim(); g.measureText(s).width > w - 122 ? li.push(q) : (li[li.length - 1] = s); } li.slice(0, 3).forEach((s, k) => mot(g, s, -w / 2 + 96, 6 + k * 21, "#ffe3ae", 0)), g.restore(); }); }
  }
}
/** Red ink, a little askew. */
export function tampon(g: G, s: string, x: number, y: number, n: number) { g.save(), g.translate(x, y), g.rotate(-0.28), rye(g, n), (g.textAlign = "center"), (g.textBaseline = "middle"); const w = g.measureText(s).width + n * 0.6; (g.fillStyle = "rgba(255,238,204,.9)"), coin(g, -w / 2, -n * 0.72, w, n * 1.4, n * 0.16), g.fill(), (g.strokeStyle = "#b3201a"), (g.lineWidth = n * 0.1), coin(g, -w / 2 + n * 0.08, -n * 0.64, w - n * 0.16, n * 1.24, n * 0.12), g.stroke(), (g.fillStyle = "#b3201a"), g.fillText(s, 0, n * 0.03), g.restore(); }
/** Cards, printed once. */
export const carteC = (a: Acte | null, h: BanditId) => calque(`carte ${a} ${h}`, 260, 370, (g) => carteG(g, a ? { a, b: 0 } : null, h, 0, 0, 260));
export const afficheC = (h: BanditId, w: number, H: number, sous: string, prix: string) => calque(`aff ${h} ${w} ${sous} ${prix}`, w, H, (g) => affiche(g, h, 0, 0, w, H, { sous, prix }));
export { vide, cos };
