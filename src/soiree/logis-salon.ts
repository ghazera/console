// The room on the wall: seen without its roof, turning slowly on a drawing table. Theirs if it has been filmed, Marcel's otherwise.
import type { Jeu } from "./jeu";
import { DEMI, lecture, type Piece, TEMOIN, type V3 } from "./logis";
import { type Feuille, Logis3D, type Oeil3, survol } from "./logis3d";
import { habitant, LOCATAIRES, tache } from "./logis-gens";
import { flamant } from "./lieux";
import { ENCRE, plein } from "./pantins";
import { box, cos, disc, PI, sin, TAU, write, type G } from "./pinceau";
import { toileDe } from "./traits";

const CLE = "soiree.logis", MARGE = 1.02;
export class Salon {
  readonly d: Logis3D;
  /** Filmed at their place, this evening. */
  reel = false;
  demi = DEMI;
  private a = 0.6;
  private j: Jeu;
  private bleu = toileDe(1600, 900, papier);
  constructor(j: Jeu) {
    (this.j = j), (this.d = new Logis3D(TEMOIN, j.leger()));
    LOCATAIRES.forEach((k) => { for (const e of [0, 1, 2]) this.d.image(`${k}${e}`, toileDe(192, 192, (g) => habitant(g, k, 96, 184, 158, e * 0.21, { blanc: e === 2 ? 1 : 0 }))); });
    this.d.image("marcel", toileDe(160, 208, (g) => flamant(g, 74, 96, 1.5, 0))), this.d.image("ombre", toileDe(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(10,4,16,.6)"), q.addColorStop(1, "rgba(10,4,16,0)"), (g.fillStyle = q), g.fillRect(0, 0, 64, 64); }));
    for (let i = 0; i < 4; i++) this.d.image(`tache${i}`, tache(i + 1));
    this.d.image("trou", toileDe(200, 200, (g) => { g.save(), g.translate(100, 100), g.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, r = i % 2 ? 92 : 74; g.lineTo(cos(a) * r, sin(a) * r); } plein(g, "#e9ddc6", 5), g.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, r = i % 2 ? 72 : 60; g.lineTo(cos(a) * r, sin(a) * r); } plein(g, "#160b18", 4), g.restore(); }));
    this.d.image("platre", toileDe(128, 128, (g) => { disc(g, 64, 64, 58, 52), (g.fillStyle = "#cfc6b4"), g.fill(), disc(g, 62, 60, 52, 47), (g.fillStyle = "#f4efe4"), g.fill(); (g.strokeStyle = "rgba(120,105,90,.35)"), (g.lineWidth = 4); for (const y of [44, 62, 80]) g.beginPath(), g.moveTo(26, y), g.quadraticCurveTo(64, y - 12, 100, y), g.stroke(); }));
  }
  get piece() { return this.d.piece; }
  /** Marcel lends his. */
  prete() { (this.reel = false), (this.demi = DEMI), this.d.monte(TEMOIN), this.d.lave(), this.d.tapisse(tentures(TEMOIN)), (this.d.vu = 1.1); }
  range() { try { sessionStorage.setItem(CLE, JSON.stringify({ piece: this.piece, demi: this.demi, faces: this.d.garde() })); } catch { /* too heavy: it will have to be filmed again */ } }
  async reprend(): Promise<boolean> {
    try { const x = JSON.parse(sessionStorage.getItem(CLE) ?? "null") as { piece: Piece; demi: number; faces: string[] } | null, p = lecture(x?.piece); if (!x || !p || x.faces?.length !== 6 || !x.faces.every((s) => typeof s === "string" && s.startsWith("data:image/jpeg;base64,"))) return false; this.d.monte(p), await this.d.rends(x.faces), (this.demi = x.demi > 0.2 && x.demi < 1.5 ? x.demi : DEMI), (this.reel = true), (this.d.vu = 1.1); return true; } catch { return false; }
  }
  static oublie() { try { sessionStorage.removeItem(CLE); } catch { /* nothing kept */ } }
  papier(g: G) { g.drawImage(this.bleu, -8, -8, 1616, 916); }
  /** Always a little further round. */
  tourne(dt: number, v = 0.11, h = 0.72, loin = 1): Oeil3 { this.a += dt * v; return survol(this.piece, this.a, h, loin); }
  /** Somebody standing up, turned towards whoever is looking. `p`: under the feet. */
  debout(o: Oeil3, image: string, p: V3, h: number, larg = 1, c?: Feuille["c"], penche = 0): Feuille { const r = o.pose[0], k = h / 2, l: V3 = [r[0] * k * larg * cos(penche), 0, r[2] * k * larg * cos(penche)]; return { image, p: [p[0], p[1] + k, p[2]], x: l, y: [r[0] * k * sin(penche), k, r[2] * k * sin(penche)], c }; }
  /** Him, at your place, near a wall, on one leg. */
  marcel(o: Oeil3, t: number): Feuille[] { const [a, b] = [this.piece.coins[0], this.piece.coins[1]], p: V3 = [a[0] * 0.55 + b[0] * 0.12, -this.piece.oeil + 0.02, a[1] * 0.55 + b[1] * 0.12]; return [{ image: "ombre", p, x: [0.34, 0, 0], y: [0, 0, 0.34] }, this.debout(o, "marcel", p, 1.05 + 0.03 * sin(t * 3), 0.77, undefined, 0.05 * sin(t * 1.3))]; }
  /** A sheet lying flat on a wall. */
  static contre(image: string, p: V3, n: V3, r: number, ry = r): Feuille { const plat = Math.abs(n[1]) > 0.7, q: V3 = [p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03]; return plat ? { image, p: q, x: [r, 0, 0], y: [0, 0, r] } : { image, p: q, x: [n[2] * r, 0, -n[0] * r], y: [0, ry, 0] }; }
  pose(g: G, y = 0, k = MARGE) { this.d.pose(g, 800 - 800 * k, 450 - 450 * k + y, 1600 * k, 900 * k); }
  /** Where a point of the room is on the wall, once `pose` has laid it. */
  ou(v: V3, y = 0, k = MARGE) { const q = this.d.ecran(v); return q && { x: 800 + (q.x - 800) * k, y: 450 + (q.y - 450) * k + y, k: q.k * k }; }
  /** Two telephones, as torches: what each of them is looking at. */
  fin() { this.d.fin(); void this.j; }
}
/** Blue paper, squared, as architects had. */
function papier(g: G) {
  const q = g.createRadialGradient(800, 430, 80, 800, 460, 980); q.addColorStop(0, "#2a4b8f"), q.addColorStop(0.55, "#1a2f63"), q.addColorStop(1, "#0b1533"), (g.fillStyle = q), g.fillRect(0, 0, 1600, 900);
  for (let i = 0; i <= 80; i++) (g.fillStyle = i % 5 ? "rgba(170,210,255,.05)" : "rgba(170,210,255,.13)"), g.fillRect(i * 20, 0, 1.4, 900), i <= 45 && g.fillRect(0, i * 20, 1600, 1.4);
}
/** The living room he lends: six sheets, drawn once. */
function tentures(p: Piece): HTMLCanvasElement[] {
  const mur = (i: number) => toileDe(768, 512, (g) => {
    const c = ["#d8694f", "#e8b04a", "#d8694f", "#4f9c97"][i % 4], f = ["#c95a42", "#dba23c", "#c95a42", "#458b87"][i % 4]; (g.fillStyle = c), g.fillRect(0, 0, 768, 512); for (let k = 0; k < 16; k++) (g.fillStyle = f), g.fillRect(k * 48, 0, 24, 512); for (let k = 0; k < 16; k++) for (let y = 0; y < 9; y++) (g.fillStyle = "rgba(255,245,220,.22)"), disc(g, k * 48 + 36, 28 + y * 52 + (k % 2) * 26, 5), g.fill();
    (g.fillStyle = "#f4e6cc"), g.fillRect(0, 446, 768, 66), (g.fillStyle = "#c9b48c"), g.fillRect(0, 440, 768, 8), (g.fillStyle = "#f4e6cc"), g.fillRect(0, 0, 768, 22);
    const pose = (x: number, y: number, f2: () => void) => { g.save(), g.translate(x, y), f2(), g.restore(); };
    if (i % 4 === 0) pose(384, 210, () => { box(g, -190, -110, 380, 220, 8), plein(g, "#fffdf4", 6), box(g, -178, -98, 356, 196, 4), plein(g, "#eef3ff", 3), (g.globalAlpha = 0.5), (g.fillStyle = "#ffd7e4"), g.fillRect(-176, -96, 352, 192), (g.globalAlpha = 1), flamant(g, -10, -2, 1.5, 0); });
    if (i % 4 === 1) pose(250, 230, () => { box(g, -120, -150, 240, 260, 6), plein(g, "#fffaf0", 7), (g.fillStyle = "#2a3b78"), g.fillRect(-104, -134, 208, 228), disc(g, 46, -80, 26), (g.fillStyle = "#fff2c4"), g.fill(); for (let k = 0; k < 12; k++) (g.fillStyle = "#101a3f"), g.fillRect(-104 + k * 18, 30 - ((k * 37) % 60), 16, 70 + ((k * 37) % 60)), k % 2 && ((g.fillStyle = "#ffd98a"), g.fillRect(-100 + k * 18, 44, 5, 7)); (g.fillStyle = "#fffaf0"), g.fillRect(-4, -134, 8, 228), g.fillRect(-104, -24, 208, 8); box(g, -168, -176, 336, 18, 8), plein(g, "#7a4a2a", 5); for (const s of [-1, 1]) g.beginPath(), g.moveTo(s * 160, -160), g.quadraticCurveTo(s * 96, -40, s * 128, 120), g.lineTo(s * 172, 120), g.lineTo(s * 172, -160), g.closePath(), plein(g, "#b63a58", 5); }), pose(590, 330, () => { box(g, -50, 20, 100, 110, 10), plein(g, "#a8582e", 5); for (let k = -3; k <= 3; k++) g.save(), g.translate(0, 20), g.rotate(k * 0.3), g.beginPath(), g.ellipse(0, -90, 20, 92, 0, 0, TAU), plein(g, k % 2 ? "#3f8f55" : "#57ab62", 4), g.restore(); });
    if (i % 4 === 2) pose(200, 300, () => { box(g, -104, -210, 208, 350, 8), plein(g, "#7a4a2a", 6), box(g, -84, -188, 168, 140, 6), plein(g, "#8d5832", 4), box(g, -84, -28, 168, 140, 6), plein(g, "#8d5832", 4), disc(g, 76, -36, 11), plein(g, "#ffd23f", 4); }), pose(540, 210, () => { for (const [x, y, w, h, c2] of [[-120, -90, 110, 140, "#fff2c4"], [10, -120, 150, 110, "#cfe8e4"], [30, 20, 110, 90, "#ffd7e4"]] as const) box(g, x, y, w, h, 4), plein(g, "#caa04a", 5), box(g, x + 12, y + 12, w - 24, h - 24, 2), plein(g, c2, 3), disc(g, x + w / 2, y + h * 0.62, w * 0.2, h * 0.16), plein(g, "#ff6f96", 3); });
    if (i % 4 === 3) pose(384, 250, () => { box(g, -260, -190, 520, 386, 6), plein(g, "#7a4a2a", 7); for (let r = 0; r < 4; r++) { (g.fillStyle = "#4a2a18"), g.fillRect(-248, -178 + r * 94, 496, 82); let x = -240; for (let k = 0; x < 214; k++) { const w = 14 + ((k * 7 + r * 5) % 5) * 5, h = 52 + ((k * 13 + r * 3) % 4) * 7; box(g, x, -96 + r * 94 - h, w, h, 2), plein(g, ["#ff5d8f", "#ffd23f", "#4fc3d9", "#f4efe4", "#7be0a6", "#e8762d"][(k * 3 + r) % 6], 2.6), (x += w + 3 + ((k + r) % 6 === 5 ? 44 : 0)); } } });
  }), sol = toileDe(768, 768, (g) => { (g.fillStyle = "#b9793f"), g.fillRect(0, 0, 768, 768); for (let r = 0; r < 12; r++) for (let k = -1; k < 5; k++) { const x = k * 192 + (r % 2) * 96, y = r * 64; (g.fillStyle = ["#c08347", "#b27038", "#c98c50", "#ab6a34"][(r * 3 + k + 5) % 4]), g.fillRect(x, y, 190, 62), (g.strokeStyle = "rgba(80,40,14,.35)"), (g.lineWidth = 2), g.beginPath(), g.moveTo(x + 14, y + 24), g.quadraticCurveTo(x + 90, y + 14 + (k & 1) * 26, x + 176, y + 30), g.stroke(); } g.save(), g.translate(384, 400), disc(g, 0, 0, 226, 176), plein(g, "#3f6f9c", 7), disc(g, 0, 0, 194, 148), plein(g, "#fff2dc", 5), disc(g, 0, 0, 160, 118), plein(g, "#ff6f96", 5), disc(g, 0, 0, 60, 44), plein(g, "#fff2dc", 5), g.restore(), g.save(), g.translate(620, 150), g.rotate(0.3), box(g, -90, -50, 180, 100, 20), plein(g, "#3a8a72", 6), g.restore(); }), haut = toileDe(256, 256, (g) => { (g.fillStyle = "#f1e6d2"), g.fillRect(0, 0, 256, 256), disc(g, 128, 128, 44), plein(g, "#fffdf4", 4), disc(g, 128, 128, 18), plein(g, "#ffd98a", 3); });
  return [...p.coins.map((_, i) => mur(i)), sol, haut];
}
/** One of the four signs of the hall. */
export function vignette(g: G, k: number, w: number, h: number, t: number) {
  g.save(), box(g, 0, 0, w, h, 20), g.clip(); const fond = ["#7a2f4e", "#1f6f7d", "#7a5a1c", "#0a0b12"][k]; (g.fillStyle = fond), g.fillRect(0, 0, w, h);
  if (k === 0) { for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) box(g, x * 74 + (y % 2) * 37 + 2, y * 34 + 2, 70, 30, 4), (g.fillStyle = (x + y) % 3 ? "#93405f" : "#863855"), g.fill(); const u = 0.5 + 0.5 * sin(t * 1.7); g.save(), g.translate(w * 0.5, h * 0.52); g.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, r = i % 2 ? 98 : 80; g.lineTo(cos(a) * r, sin(a) * r * 0.86); } plein(g, "#1a0c1a", 6), g.clip(), habitant(g, "robe", 0, 96 + 90 * (1 - u), 150, t, {}), g.restore(); for (let i = 0; i < 3; i++) { const a = (t * 0.9 + i / 3) % 1; g.save(), g.translate(w * (0.1 + 0.38 * a) + i * 30, h * (0.98 - 0.42 * a)), g.rotate(a * 12), g.scale(1.1 - 0.5 * a, 1.1 - 0.5 * a), box(g, -9, -13, 18, 24, 4), plein(g, "#e2b277", 3), g.restore(); } }
  if (k === 1) for (let i = 0; i < 9; i++) { const u = Math.min(1, Math.max(0, ((t * 0.55 + 3) % 6) - i * 0.42) * 5), x = ((i * 137) % 100) / 100, y = ((i * 71) % 100) / 100; if (u <= 0) continue; g.save(), g.translate(w * (0.1 + 0.8 * x), h * (0.14 + 0.72 * y)), g.rotate(i), g.scale(u * 1.25, u * 1.25), g.drawImage(teintee(i % 2 ? "#ff4f8b" : "#25c1ff", i % 4), -80, -80), g.restore(); }
  if (k === 2) { (g.fillStyle = "#8f6a24"); for (let i = 0; i < 9; i++) g.fillRect(i * 46, 0, 23, h); g.save(), g.translate(w * 0.5, h * 0.6), box(g, -110, -30, 220, 96, 26), plein(g, "#b9432f", 6), box(g, -126, -76, 252, 72, 26), plein(g, "#d5573f", 6); const u = Math.abs(sin(t * 0.9)); g.save(), g.translate(-16, -72 - 26 * u), g.scale(1.1, 1.1), canardin(g), g.restore(), box(g, -120, -44, 240, 40, 18), plein(g, "#d5573f", 0), g.restore(); const a = t * 0.8, x = w * 0.5 + 80 * cos(a), y = h * 0.42 + 34 * sin(a * 1.6); (g.lineCap = "round"), (g.strokeStyle = ENCRE), (g.lineWidth = 22), g.beginPath(), g.moveTo(x + 32, y + 32), g.lineTo(x + 66, y + 66), g.stroke(), disc(g, x, y, 44), (g.fillStyle = "rgba(210,240,255,.35)"), g.fill(), (g.lineWidth = 11), g.stroke(); }
  if (k === 3) { const f = sin(t * 23) > 0.5 && sin(t * 1.1) > 0.5 ? 0.4 : 1, q = g.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, 190); q.addColorStop(0, `rgba(255,236,190,${0.75 * f})`), q.addColorStop(0.5, `rgba(180,150,100,${0.3 * f})`), q.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = q), g.fillRect(0, 0, w, h); (g.fillStyle = "#040308"); const x = w * 0.5 + 3 * sin(t * 0.7); g.beginPath(), g.moveTo(x - 34, h), g.quadraticCurveTo(x - 46, h * 0.52, x - 22, h * 0.36), g.quadraticCurveTo(x, h * 0.3, x + 22, h * 0.36), g.quadraticCurveTo(x + 46, h * 0.52, x + 34, h), g.fill(), disc(g, x, h * 0.25, 20, 27), g.fill(); (g.fillStyle = `rgba(255,245,220,${f})`), disc(g, x - 7, h * 0.24, 2.6), g.fill(), disc(g, x + 7, h * 0.24, 2.6), g.fill(); }
  g.restore();
}
const canardin = (g: G) => { disc(g, 0, 24, 46, 32), plein(g, "#ffd23f", 5), disc(g, 22, -16, 26), plein(g, "#ffd23f", 5), g.beginPath(), g.moveTo(44, -18), g.lineTo(68, -10), g.lineTo(44, -2), g.closePath(), plein(g, "#ff8a2a", 4), disc(g, 28, -22, 5), plein(g, ENCRE, 0), g.beginPath(), g.arc(-8, 22, 20, 0.2, PI - 0.6), plein(g, "#ffc21c", 4); };
const TEINTES = new Map<string, HTMLCanvasElement>();
export const teintee = (c: string, i: number) => { const id = `${c}${i}`; let x = TEINTES.get(id); if (!x) TEINTES.set(id, (x = toileDe(160, 160, (g) => { g.drawImage(tache(i + 1), 0, 0), (g.globalCompositeOperation = "source-in"), (g.fillStyle = c), g.fillRect(0, 0, 160, 160); }))); return x; };
/** Hung on the wall; the two small heads in the corner step down, they are in the picture. */
export const accroche = (j: Jeu, f: (g: G) => void) => (j.tableau(f), (j.seuls = true));
export const titreL = (g: G, s: string, y = 64, size = 60) => write(g, s, 800, y, { size, color: "#fffdf4", shade: "#0b1533" });
