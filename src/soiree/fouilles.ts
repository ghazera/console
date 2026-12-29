// One search, start to end: open the thing, then get the clue out of what is inside. The telephone plays it, the wall shows the same.
import type { Affaire, Arme, Piece, Plaie, Sol } from "./affaire";
import { LECORPS } from "./acteurs";
import { bouche, chaussure, luminol, magneto, oeil, ongles, pied, poing, torse, tripes, Voile, POILS } from "./macabre";
import { image } from "./maison-dessin";
import { cou_, ENCRE, eclab, fil, mare, patte, plein, SANG, SANG2, tube } from "./pantins";
import { abs, atan2, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, sin, smooth, TAU, type G } from "./pinceau";
import type { Dossier } from "./vues";

export const f = (n: string) => `crime-f-${n}`;
export const FONDS: Record<Piece, string[]> = { cuisine: ["congel"], bains: ["baignoire"], buanderie: ["hublot"], froide: ["froid", "carcasse"], biblio: ["niche", "livres"], salon: ["bourre", "cuir"], chambre: ["matelas", "drap"], manger: ["nappe", "cloche", "plat-yeux", "plat-doigts"], cave: ["cendres"], serre: ["terre", "terre-dessus"], garage: ["coffre", "capot"], chapelle: ["tombe", "dalle"] };
/** Few words: what the finger has to do. */
export const GESTES: Record<Piece, string> = { cuisine: "Grattez le givre", bains: "Tirez la chaîne", buanderie: "Tournez le tambour", froide: "Écartez la viande", biblio: "Sortez les livres", salon: "Coupez la couture", chambre: "Tirez le drap", manger: "Levez les cloches", cave: "Fouillez les cendres", serre: "Creusez", garage: "Forcez le coffre", chapelle: "Poussez la dalle" };
export const GESTE2: Record<string, string> = { poil: "Dépliez les doigts", lunettes: "Retirez le verre", gants: "Ouvrez la bouche", foulard: "Tirez les fils", taille: "Renversez la chaussure", sol: "Arrachez ce qui dépasse", etage: "Plongez la main", plaie: "Essuyez le sang", vacarme: "Rembobinez", intact: "Vaporisez" };
const sorte = (c: string) => (c.startsWith("acc.") ? c.slice(4) : c.split(".")[0]);
const NB: Record<string, number> = { poil: 4, lunettes: 1, gants: 2, foulard: 3, taille: 1, sol: 3, etage: 9, plaie: 0, vacarme: 0, intact: 0 }, NB1: Partial<Record<Piece, number>> = { froide: 4, biblio: 6, manger: 3 };
const GRATTE: Piece[] = ["cuisine", "cave", "serre"], CLOCHES = [[-116, -96], [118, -80], [2, 112]] as const, ECLATS = [[-30, -84, -2.2], [42, -34, -0.7], [6, 132, 2.6]] as const;
/** Where each book ends, on the picture. */
const TRANCHES = [0, 0.06, 0.169, 0.277, 0.39, 0.494, 0.603, 0.719, 0.831, 0.936, 1];
const h1 = (n: number) => { const x = sin(n * 47.3 + 2.1) * 43758.5; return x - floor(x); };

export class Fouille {
  e: 0 | 1 = 0; u = 0; d: number[]; x = 0; y = 0; b = false; fini = false; quand = 0; a = 0;
  private voile: Voile | null = null; private pris = -1; private px = 0; private py = 0; private repos = 0; private but: number[] | null = null; private passe = 0;
  /** Under which cloche. */ ou: number; piece: Piece; cle: string; genre: string; aff: Dossier;
  constructor(aff: Dossier, p: number, cle: string) {
    (this.aff = aff), (this.piece = aff.pieces[p]), (this.cle = cle), (this.genre = sorte(cle)), (this.ou = (aff.no + p) % 3), (this.d = Array(NB1[this.piece] ?? 0).fill(0));
  }
  get mot() { return this.e ? GESTE2[this.genre] : GESTES[this.piece]; }
  private get val() { return this.cle.slice(this.cle.indexOf(".") + 1); }
  private fond(): Voile | null {
    if (this.voile) return this.voile;
    if (!this.e && GRATTE.includes(this.piece)) return (this.voile = new Voile((g) => this.couvre(g)));
    if (this.e && this.genre === "plaie") return (this.voile = new Voile((g) => { mare(g, 4, 4, 172, 5, 0.94, SANG), mare(g, -40, 60, 96, 8, 0.9, SANG2), eclab(g, 130, -120, 26, 4, 2), eclab(g, -150, 110, 24, 7, 1.6); }));
    return null;
  }
  private couvre(g: G) {
    if (this.piece === "serre") { const i = image(f("terre-dessus")); if (i) return void g.drawImage(i, -240, -240, 480, 480); }
    const givre = this.piece === "cuisine"; (g.fillStyle = givre ? "#cfeefb" : this.piece === "cave" ? "#6d6878" : "#6b4630"), g.fillRect(-240, -240, 480, 480);
    if (givre) for (let i = 0; i < 26; i++) { const x = (h1(i) - 0.5) * 460, y = (h1(i * 3) - 0.5) * 460, r = 14 + 24 * h1(i * 7); for (let k = 0; k < 3; k++) { const a = (k * PI) / 3 + h1(i) * 2; fil(g, i % 3 ? "#fff" : "#8fcdea", 5, x - cos(a) * r, y - sin(a) * r, x + cos(a) * r, y + sin(a) * r); } }
    else for (let i = 0; i < 60; i++) { (g.fillStyle = ["#857f92", "#57526a", "#9a94a6", "#4a4458"][i % 4]), disc(g, (h1(i) - 0.5) * 470, (h1(i * 3) - 0.5) * 470, 16 + 34 * h1(i * 5), 10 + 14 * h1(i * 9), h1(i) * 3), g.fill(); if (i % 11 === 0) (g.fillStyle = "#ff8a2a"), disc(g, (h1(i * 13) - 0.5) * 440, (h1(i * 17) - 0.5) * 440, 7), g.fill(); }
  }
  /** The finger, in the square. Says what is to be heard, if anything. */
  touche(x: number, y: number, b: boolean, dt: number): string {
    const dx = x - this.px, dy = y - this.py, neuf = b && !this.b; let son = "";
    (this.px = this.x = x), (this.py = this.y = y), (this.b = b), (this.repos = b ? 0 : this.repos + dt);
    if (this.fini) return "";
    if (neuf || !b) this.voile?.leve(), !b && (this.pris = -1);
    const DX = neuf || !b ? 0 : dx, DY = neuf || !b ? 0 : dy, m = hypot(DX, DY), d = this.d;
    // What springs back when it is let go.
    const mou = (k: number, i = 0) => { if (!b && d[i] < 1) d[i] = max(0, d[i] - k * dt); }, tire = (i: number, v: number) => { const q = floor(d[i] * 4); d[i] = clamp(d[i] + v); if (d[i] >= 0.995 && v > 0) (d[i] = 1), (this.pris = -1), (son = "arrache"); else if (floor(d[i] * 4) > q) son = "chair"; };
    const passe = () => this.fin();
    if (!this.e) switch (this.piece) {
      case "cuisine": case "cave": case "serre": { const v = this.fond()!; if (b) v.frotte(x, y, 42), (this.passe += m) > 90 && ((this.passe = 0), (son = this.piece === "cuisine" ? "gratte" : "terre")); this.u = min(1, v.part / 0.95); break; }
      case "bains": { if (neuf && x > 60 && y > -60) this.pris = 0; const l = this.pris === 0 ? clamp((y + 10) / 130) : 0; this.d[0] = lerp(this.d[0] ?? 0, l, 1 - exp(-dt * 12)); if (l > 0.35) { const q = floor(this.u * 5); (this.u = min(1, this.u + dt * 0.42 * l)), floor(this.u * 5) > q && (son = "vide"); } break; }
      case "buanderie": { if (b && !neuf) { let q = atan2(y, x) - atan2(y - dy, x - dx); q > PI && (q -= TAU), q < -PI && (q += TAU); const o = floor(this.u * 8); this.u = min(1, this.u + abs(q) / (TAU * 2.4)), floor(this.u * 8) > o && (son = "tambour"); } break; }
      case "froide": { const X = (i: number) => -114 + i * 76 + (i < 2 ? -1 : 1) * smooth(d[i]) * 240; if (neuf) { this.pris = -1; for (const i of [3, 0, 2, 1]) d[i] < 1 && abs(x - X(i)) < 52 && (this.pris = i); } if (this.pris >= 0) tire(this.pris, abs(DX) / 120); this.u = d.reduce((a, q) => a + q, 0) / 4; break; }
      case "biblio": { if (neuf) (this.pris = clamp(floor((x + 159) / 53), 0, 5)), d[this.pris] >= 1 && (this.pris = -1); if (this.pris >= 0) tire(this.pris, abs(DY) / 95), son && (son = "livre"); this.u = d.reduce((a, q) => a + q, 0) / 6; break; }
      case "salon": { const o = -190 + this.u * 395; if (b && abs(x) < 70 && y > o - 50 && y < o + 90 && DY > 0) { const q = floor(this.u * 9); (this.u = min(1, this.u + DY / 395)), floor(this.u * 9) > q && (son = "tissu"); } break; }
      case "chambre": { if (b) { const q = floor(this.u * 5); (this.u = clamp(this.u + max(0, DY) / 330)), floor(this.u * 5) > q && (son = "tissu"); } else this.u < 0.96 && (this.u = max(0, this.u - dt * 0.12)); break; }
      case "manger": { if (neuf) CLOCHES.forEach(([X, Y], i) => { if (d[i] < 1 && hypot(x - X, y - Y) < 92) this.pris = i; }); if (this.pris >= 0) tire(this.pris, -DY / 110), son && (son = "cloche"); this.u = d[this.ou]; break; }
      case "garage": { if (b && DY > 0) { const q = floor(this.u * 6); (this.u = min(1, this.u + DY / 900)), floor(this.u * 6) > q && (son = "levier"); } else if (!b) this.u = max(0, this.u - dt * 0.03); break; }
      case "chapelle": { if (b && DX > 0) { const q = floor(this.u * 6); (this.u = min(1, this.u + DX / 520)), floor(this.u * 6) > q && (son = "dalle"); } break; }
    }
    else switch (this.genre) {
      case "poil": { if (neuf) { this.pris = clamp(floor((x / 0.9 + 80) / 40), 0, 3); if (d[this.pris] >= 1) this.pris = d.findIndex((q) => q < 1); this.pris >= 0 && tire(this.pris, 0.26); } else if (this.pris >= 0) tire(this.pris, max(0, -DY) / 130); d.forEach((_, i) => i !== this.pris && mou(0.12, i)), son === "arrache" && (son = "os"), (this.u = d.reduce((a, q) => a + q, 0) / 4); break; }
      case "lunettes": { if (neuf && hypot(x - 90, y + 70) < 130) this.pris = 0; if (this.pris === 0) tire(0, (DX * 0.65 - DY * 0.76) / 200); else mou(0.7); this.u = d[0]; break; }
      case "gants": { if (d[0] < 1) { if (b) tire(0, max(0, DY) / 170), son === "arrache" && (son = "os"); else mou(0.5); } else if (b) tire(1, m / 260); else mou(0.4, 1); this.u = (d[0] + d[1]) / 2; break; }
      case "foulard": { if (neuf) { let q = 1e9; [-76, -27, 27].forEach((X, i) => { const l = abs(x - X); d[i] < 1 && l < q && ((q = l), (this.pris = i)); }); } if (this.pris >= 0) tire(this.pris, m / 250); this.u = d.reduce((a, q) => a + q, 0) / 3; break; }
      case "taille": { if (b) { const q = floor(d[0] * 5); (d[0] = min(1, d[0] + min(dt * 0.6, abs(DX) / 210 + abs(DY) / 500))), floor(d[0] * 5) > q && (son = "verse"); } else mou(0.1); this.u = d[0]; break; }
      case "sol": { if (neuf) { let q = 105; ECLATS.forEach(([X, Y], i) => { const l = hypot(x - X, y - Y); d[i] < 1 && l < q && ((q = l), (this.pris = i)); }); } if (this.pris >= 0) { const A = ECLATS[this.pris][2]; tire(this.pris, max(0, DX * cos(A) + DY * sin(A)) / 135 + m / 900); } d.forEach((_, i) => i !== this.pris && mou(0.6, i)), (this.u = d.reduce((a, q) => a + q, 0) / 3); break; }
      case "etage": { if (b) d.forEach((q, i) => { const a = i * 2.4 + 0.5, r = 26 + 17 * Math.sqrt(i) * 1.5, k = smooth(q), X = cos(a) * r + cos(a) * k * 150, Y = sin(a) * r * 0.8 + 6 + sin(a) * k * 112; if (hypot(x - X, y - Y) < 66) d[i] = min(1, q + m / 210); }), (this.passe += m) > 120 && ((this.passe = 0), (son = "chair")); this.u = min(1, d.reduce((a, q) => a + q, 0) / 9 / 0.9); break; }
      case "plaie": { const v = this.fond()!; if (b) v.frotte(x, y, 46), (this.passe += m) > 140 && ((this.passe = 0), (son = "essuie")); this.u = min(1, v.part / 0.8); break; }
      case "vacarme": { if (b && !neuf) { let q = atan2(y + 36, x) - atan2(y - dy + 36, x - dx); q > PI && (q -= TAU), q < -PI && (q += TAU); this.a -= q; const o = floor(this.u * 6); this.u = min(1, this.u + abs(q) / (TAU * 2.2)), floor(this.u * 6) > o && (son = "bande"); } break; }
      default: { if (b) { const q = floor(this.u * 8); (this.u = min(1, this.u + dt * 0.16 + m / 1500)), floor(this.u * 8) > q && (son = "spray"); } }
    }
    if (this.u >= 0.985) passe(), (son = this.fini ? "trouve" : "ouvre");
    return son;
  }
  private fin() {
    if (this.e) return void ((this.fini = true), (this.quand = performance.now()), this.d.fill(1), (this.u = 1));
    (this.e = 1), (this.u = 0), (this.voile = null), (this.pris = -1), (this.d = Array(NB[this.genre] ?? 0).fill(0)), (this.quand = performance.now()), (this.repos = 0);
  }
  /** Sent across, now and then. */
  etat(): number[] { return [this.e, this.fini ? 1 : 0, Math.round(this.x), Math.round(this.y), this.b ? 1 : 0, Math.round(this.u * 100), Math.round(this.a * 10), ...this.d.map((q) => Math.round(q * 100))]; }
  recoit(l: number[]) {
    if (!Array.isArray(l) || l.length < 7 || l.length > 20 || l.some((q) => typeof q !== "number" || !isFinite(q))) return;
    if (l[0] && !this.e) this.fin();
    if (l[1] && !this.fini) this.e || this.fin(), this.fin();
    if (l[0] === this.e) this.but = l;
  }
  /** On the wall: follows, smoothly. */
  suit(dt: number) {
    const l = this.but; if (!l || this.fini) return;
    const k = 1 - exp(-dt * 11); (this.x = lerp(this.x, clamp(l[2], -300, 300), k)), (this.y = lerp(this.y, clamp(l[3], -300, 300), k)), (this.b = l[4] > 0), (this.u = lerp(this.u, clamp(l[5] / 100), k)), (this.a = lerp(this.a, l[6] / 10, k)), this.d.forEach((q, i) => (this.d[i] = lerp(q, clamp((l[7 + i] ?? 0) / 100), k)));
    const v = this.fond(); if (v) this.b ? v.frotte(this.x, this.y, this.e ? 46 : 42) : v.leve();
  }
  // --- The picture --------------------------------------------------------------------------------
  private piece2(g: G, t: number) {
    const V = LECORPS, v = this.val, d = this.d;
    switch (this.genre) {
      case "poil": return poing(g, V, d, v as keyof typeof POILS, t);
      case "lunettes": return oeil(g, d[0] ?? 0, this.b ? this.x : 90 * sin(t * 0.9), this.b ? this.y : 60 * cos(t * 0.7), t);
      case "gants": return bouche(g, V, d[0] ?? 0, d[1] ?? 0, t);
      case "foulard": return ongles(g, V, d, t);
      case "taille": return chaussure(g, V, d[0] ?? 0, v === "grand", t);
      case "sol": return pied(g, V, d, v as Sol, t);
      case "etage": return tripes(g, V, d, +v as 0 | 1, t);
      case "plaie": return torse(g, V, v as Plaie, t);
      case "vacarme": return magneto(g, this.a, this.u, v === "true", t);
      default: return luminol(g, this.aff.trucs[+v] as Arme, this.u, this.x, this.y, this.b && !this.fini, t);
    }
  }
  private im(g: G, n: string, x = 0, y = 0, w = 480, h = 480) { const i = image(f(n)); i && g.drawImage(i, x - w / 2, y - h / 2, w, h); return !!i; }
  private ouvre(g: G, t: number) {
    const u = this.u, d = this.d, dedans = (k = 0.4, x = 0, y = 12, a = 0) => { g.save(), g.translate(x, y), g.rotate(a), g.scale(k, k); if (this.genre === "intact") disc(g, 0, 0, 190), (g.fillStyle = "#1c2a6a"), g.fill(), g.clip(); this.piece2(g, t), g.restore(); };
    if (!this.im(g, FONDS[this.piece][0])) (g.fillStyle = "#4a3a6a"), g.fillRect(-240, -240, 480, 480);
    switch (this.piece) {
      case "cuisine": case "cave": case "serre": dedans(0.52), this.fond()!.dessine(g); break;
      case "bains": {
        dedans(0.46, 0, 26);
        const k = 1 - 0.92 * smooth(u); g.save(), g.translate(4 * (1 - k), lerp(-104, 4, k)), g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, w = 1 + 0.012 * sin(a * 6 + t * 3); g.lineTo(cos(a) * 172 * k * w, sin(a) * 212 * k * w); } plein(g, SANG, 5), (g.strokeStyle = "rgba(255,180,180,.5)"), (g.lineWidth = 6); for (const q of [0.78, 0.5]) disc(g, -8, -6, 172 * k * q * (1 + 0.02 * sin(t * 2 + q * 9)), 212 * k * q, 0), g.stroke();
        if (u > 0.02) for (let i = 0; i < 3; i++) (g.strokeStyle = SANG2), (g.lineWidth = 7), g.beginPath(), g.arc(0, -90 * k, 22 + i * 14, t * 9 + i, t * 9 + i + 3.6), g.stroke(); if (k > 0.5) for (const [x, y, r] of [[-60, 70, 15], [40, 110, 9], [70, -40, 12]] as const) disc(g, x, y + 5 * sin(t * 2 + x), r), plein(g, "#ff6a6a", 3); g.restore();
        const p = (d[0] ?? 0) * 118, X = 176; for (let i = 0; i < 16; i++) disc(g, X + 2 * sin(t * 3 + i), -240 + i * ((250 + p) / 16) + 6, 6, 9), plein(g, "#dfe6f2", 3); disc(g, X, 34 + p, 27), (g.lineWidth = 19), (g.strokeStyle = ENCRE), g.stroke(), (g.lineWidth = 11), (g.strokeStyle = "#ffcf3f"), g.stroke(); break;
      }
      case "buanderie": {
        const a = u * TAU * 2.4 + 0.1 * sin(t * 2); g.save(), disc(g, 0, 2, 158), g.clip(), g.rotate(a);
        for (let i = 0; i < 8; i++) { const q = i * 0.785, c = ["#f4efe6", "#e2394a", "#5ab0e0", "#ffcf3f", "#7dd0a0", "#8a6fc0", "#f0a0b0", "#4a3a6a"][i], r = lerp(66, 134, smooth(u)); g.save(), g.rotate(q), g.translate(r, 0), g.rotate(q * 2 + 0.2 * sin(t * 3 + i)), cou_(g, () => { g.moveTo(-50, -30), g.quadraticCurveTo(0, -64, 48, -26), g.quadraticCurveTo(74, 14, 26, 46), g.quadraticCurveTo(-30, 66, -56, 18), g.closePath(); }, c, 4), fil(g, "rgba(40,15,50,.4)", 4, -30, -10, 0, 8, 30, -6), i % 2 && eclab(g, 0, 10, 18, i, 0.6), g.restore(); }
        g.restore(), dedans(0.3 + 0.2 * smooth(u), 0, 14, a); (g.fillStyle = `rgba(208,18,28,${0.5 * (1 - u)})`), disc(g, 0, 2, 160), g.fill(), fil(g, "rgba(255,255,255,.55)", 13, -112, -78, -70, -128, -4, -140); break;
      }
      case "froide": {
        const S = 0.1 * sin(t * 1.6); fil(g, "#dfe6f2", 9, 0, -240, 0, -90), dedans(0.52, 0, 20 + 3 * sin(t * 2));
        for (const i of [1, 2, 0, 3]) { const s = i < 2 ? -1 : 1, q = smooth(d[i] ?? 0); g.save(), g.translate(-114 + i * 76 + s * q * 240, -236), g.rotate(S * (0.4 + 0.2 * i) + s * 0.24 * sin(q * PI) * (this.pris === i ? 1.4 : 1)), fil(g, ENCRE, 12, 0, -30, 0, 40), fil(g, "#dfe6f2", 6, 0, -30, 0, 40), this.im(g, "carcasse", 0, 236, 440, 440), g.restore(); } break;
      }
      case "biblio": {
        dedans(0.5, 0, 24); const i = image(f("livres")); if (i) for (let k = 0; k < 10; k++) { const m = k - 2, q = m >= 0 && m < 6 ? d[m] ?? 0 : 0, x0 = TRANCHES[k], s = TRANCHES[k + 1] - x0; if (q >= 1) continue; g.save(), g.translate(-240 + (x0 + s / 2) * 480, q * 210 + (q > 0 ? 2 * sin(t * 40) * (q < 1 ? 1 : 0) : 0)), g.rotate(0.12 * q * (k % 2 ? 1 : -1)), g.drawImage(i, x0 * i.width, 0, s * i.width, i.height, -s * 240, -240, s * 480, 480), g.restore(); } break;
      }
      case "salon": {
        const top = image(f("cuir")), y1 = -190 + u * 395; top && g.drawImage(top, -240, -240, 480, 480); if (u < 0.01) fil(g, "#fff1d6", 6, 0, -196, 0, -170);
        if (u > 0.005) { const w = 150 * smooth(u * 1.15), trace = () => (g.beginPath(), g.moveTo(0, -192), g.bezierCurveTo(-w * 1.3, lerp(-192, y1, 0.3), -w * 1.3, lerp(-192, y1, 0.75), 0, y1), g.bezierCurveTo(w * 1.3, lerp(-192, y1, 0.75), w * 1.3, lerp(-192, y1, 0.3), 0, -192), g.closePath()); g.save(), trace(), g.clip(), this.im(g, "bourre"), dedans(0.5, 0, 24), g.restore(), trace(), (g.strokeStyle = ENCRE), (g.lineWidth = 17), g.stroke(), (g.strokeStyle = "#e08a5a"), (g.lineWidth = 8), g.stroke(); }
        if (u < 1) { const o = this.b ? 0.12 * sin(t * 26) : 0.06; g.save(), g.translate(0, y1), g.rotate(PI); for (const s of [-1, 1]) g.save(), g.rotate(s * (0.16 + o)), cou_(g, () => { g.moveTo(-5, 4), g.lineTo(0, 62), g.lineTo(6, 4), g.closePath(); }, "#dfe6f2", 4), g.restore(), g.save(), g.rotate(-s * (0.3 + o)), disc(g, s * 14, -48, 18, 23), (g.lineWidth = 15), (g.strokeStyle = ENCRE), g.stroke(), (g.lineWidth = 8), (g.strokeStyle = "#ffcf3f"), g.stroke(), g.restore(); g.restore(); } break;
      }
      case "chambre": { dedans(0.52); const i = image(f("drap")), y = smooth(u) * 500; if (i) { g.save(), g.translate(0, y), g.beginPath(), g.moveTo(-250, -240); for (let k = 0; k <= 12; k++) g.lineTo(-240 + k * 40, -240 + (u > 0.01 ? 14 * sin(k * 1.3 + t * 6) : 0)); g.lineTo(240, 260), g.lineTo(-240, 260), g.closePath(), g.save(), g.clip(), g.drawImage(i, -240, -260, 480, 520), g.restore(), u > 0.01 && ((g.strokeStyle = ENCRE), (g.lineWidth = 6), g.stroke()), g.restore(); } break; }
      case "manger": CLOCHES.forEach(([x, y], i) => {
        disc(g, x, y + 8, 96), plein(g, "#fff8ec", 4), disc(g, x, y + 8, 76), plein(g, "#f0e2cc", 3); if (i === this.ou) dedans(0.32, x, y + 4); else this.im(g, i === (this.ou + 1) % 3 ? "plat-yeux" : "plat-doigts", x, y, 300, 300);
        const q = smooth(d[i] ?? 0); if (q < 0.99) g.save(), (g.globalAlpha = 1 - clamp(q * 3 - 2)), g.translate(x, y - q * 170), g.rotate(0.3 * q * (i % 2 ? 1 : -1) + (this.pris === i ? 0.02 * sin(t * 44) : 0)), this.im(g, "cloche", 0, -4, 250, 250), g.restore();
      }); break;
      case "garage": { dedans(0.5, 0, 24); const q = smooth(u); g.save(), g.translate(0, -q * 440), g.rotate(-0.05 * q + (this.b && u < 1 ? 0.006 * sin(t * 50) : 0)), this.im(g, "capot", 0, 0, 520, 520), g.restore(); g.save(), g.translate(-40, 176 - q * 200), g.rotate((this.b ? clamp(this.y / 240, -0.6, 0.6) : -0.3) - 0.2), tube(g, "#e2394a", 15, 0, 0, 236, 12, 250, -14), g.restore(); break; }
      default: { dedans(0.5, 0, 24); const q = u; g.save(), g.translate(q * 470 + (this.b ? 1.4 * sin(t * 48) : 0), 4 * q), g.rotate(0.05 * q), this.im(g, "dalle", 0, 0, 490, 490), g.restore(); }
    }
  }
  petit(g: G, t: number) { this.piece2(g, t); }
  /** A ghost of a hand shows the way, when nobody does anything. */
  private guide(g: G, t: number) {
    if (this.repos < 1.1 || this.fini) return;
    const u = (t * 0.6) % 1, s = smooth(clamp(u * 1.4)), A = min(1, (this.repos - 1.1) * 2) * (u < 0.1 ? u * 10 : u > 0.85 ? (1 - u) / 0.15 : 1); let x = 0, y = 0;
    const rond_ = () => ((x = 96 * cos(t * 3)), (y = 96 * sin(t * 3))), zig = () => ((x = 110 * sin(t * 4)), (y = -70 + 160 * u));
    if (!this.e) switch (this.piece) { case "cuisine": case "cave": case "serre": zig(); break; case "bains": (x = 176), (y = 34 + 110 * s); break; case "buanderie": rond_(); break; case "froide": { const i = max(0, this.d.findIndex((q) => q < 1)); (x = -114 + i * 76 + (i < 2 ? -1 : 1) * 110 * s), (y = 20); break; } case "biblio": { const i = max(0, this.d.findIndex((q) => q < 1)); (x = -132 + i * 53), (y = -40 + 120 * s); break; } case "salon": y = -190 + this.u * 395 + 130 * s; break; case "chambre": y = -190 + 260 * s; break; case "manger": { const i = max(0, this.d.findIndex((q) => q < 1)); (x = CLOCHES[i][0]), (y = CLOCHES[i][1] - 110 * s); break; } case "garage": (x = 180), (y = -90 + 200 * s); break; default: x = -90 + 220 * s; }
    else switch (this.genre) { case "poil": { const i = max(0, this.d.findIndex((q) => q < 1)); (x = (-60 + i * 40) * 0.9), (y = 40 - 150 * s); break; } case "lunettes": (x = 80 + 90 * s), (y = -60 - 110 * s); break; case "gants": this.d[0] < 1 ? (y = 40 + 120 * s) : ((x = 30 + 90 * s), (y = 60 + 90 * s)); break; case "foulard": { const i = max(0, this.d.findIndex((q) => q < 1)); (x = [-76, -27, 27][i] + 120 * s), (y = -150 + 160 * s); break; } case "taille": x = 90 - 190 * s; break; case "sol": { const [X, Y, a] = ECLATS[max(0, this.d.findIndex((q) => q < 1))]; (x = X + cos(a) * 120 * s), (y = Y + sin(a) * 120 * s); break; } case "vacarme": rond_(), (y -= 36); break; default: zig(); }
    g.save(), (g.globalAlpha = 0.9 * A), (g.strokeStyle = "#fff"), (g.lineWidth = 6), disc(g, x, y, 24 + 5 * sin(t * 6)), g.stroke(), g.translate(x + 6, y + 10), patte(g, "#ffffff", 26, 34, -2.25, 2), g.restore();
  }
  dessine(g: G, w: number, h: number, t: number, aide = true, carre = 1) {
    const k = (min(w, h) / 480) * carre, now = performance.now(), z = this.e ? smooth((now - this.quand) / 420) : 1, fond = image(`crime-piece-${this.piece}`);
    (g.fillStyle = "#1a0d2a"), g.fillRect(0, 0, w, h); if (fond) { const q = max(w / fond.width, h / fond.height) * 1.15; g.drawImage(fond, (w - fond.width * q) / 2, (h - fond.height * q) / 2, fond.width * q, fond.height * q), (g.fillStyle = "rgba(20,8,36,.72)"), g.fillRect(0, 0, w, h); }
    g.save(), g.translate(w / 2, h / 2), g.scale(k, k), g.save(), box(g, -238, -238, 476, 476, 26), g.clip();
    if (!this.e) this.ouvre(g, t);
    else {
      const bleu = this.genre === "intact"; if (!bleu) { this.im(g, FONDS[this.piece][0]) || g.fillRect(-240, -240, 480, 480); (g.fillStyle = "rgba(58,26,92,.8)"), g.fillRect(-240, -240, 480, 480), (g.fillStyle = "rgba(255,207,63,.10)"); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + t * 0.12; g.beginPath(), g.moveTo(0, 0), g.lineTo(cos(a) * 400, sin(a) * 400), g.lineTo(cos(a + 0.32) * 400, sin(a + 0.32) * 400), g.fill(); } }
      const q = this.fini ? 1 + 0.05 * sin(min(1, (now - this.quand) / 300) * PI) : 1; g.save(), g.scale(lerp(0.5, 0.94, z) * q, lerp(0.5, 0.94, z) * q), this.piece2(g, t), this.genre === "plaie" && this.fond()?.dessine(g, this.fini ? 1 - smooth((now - this.quand) / 500) : 1), g.restore();
      if (z < 1) (g.fillStyle = `rgba(255,255,255,${0.7 * (1 - z)})`), g.fillRect(-240, -240, 480, 480);
    }
    aide && this.guide(g, t), g.restore(), box(g, -238, -238, 476, 476, 26), (g.strokeStyle = ENCRE), (g.lineWidth = 9), g.stroke();
    // How far along.
    if (!this.fini) box(g, -120, 214, 240, 16, 8), plein(g, "#2a1540", 5), this.u > 0.03 && (box(g, -118, 216, 236 * clamp(this.u), 12, 6), (g.fillStyle = this.e ? "#ffcf3f" : "#e2394a"), g.fill());
    g.restore();
  }
}
/** What to fetch before the finger gets there. */
export const imagesDe = (a: Pick<Affaire, "pieces" | "trucs">) => [...a.pieces.map((p) => `crime-piece-${p}`), ...a.trucs.flatMap((o) => [`crime-a-${o}`, `crime-p-${o}`]), ...a.pieces.flatMap((p) => FONDS[p].map(f))];
const TROUVES = new Map<string, Fouille>();
/** A finished piece of evidence, small. */
export function vignette(g: G, aff: Dossier, cle: string, x: number, y: number, r: number, t = 0.4) {
  const id = `${aff.no}.${cle}`; let q = TROUVES.get(id);
  if (!q) (q = new Fouille(aff, 0, cle)), q.recoit([1, 1, 0, 0, 0, 100, 0]), (q.quand = -1e4), TROUVES.size > 40 && TROUVES.clear(), TROUVES.set(id, q);
  g.save(), g.translate(x, y), g.scale(r / 240, r / 240), box(g, -238, -238, 476, 476, 60), plein(g, "#5a3f9a", 14), g.save(), box(g, -238, -238, 476, 476, 60), g.clip(), g.scale(0.9, 0.9), q.petit(g, t), g.restore(), g.restore();
}
