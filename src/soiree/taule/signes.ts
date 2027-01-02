// What is stencilled on the walls of Morne-Butte: letters, faces, things, and what one may do. The same on the wall and in the hand.
import { clamp, cos, PI, sin, TAU, type G } from "../pinceau";
import { coin } from "../oubliettes/signes";
import { LISTE_O, type Objet } from "./choses";
import { LISTE_N, LISTE_P, type PersoId, type PnjId } from "./gens";

export const TITRE = "TlPochoir, Impact, sans-serif", TEXTE = "TlBarlow, 'Arial Narrow', sans-serif";
export const NUIT = "#12171d", BETON = "#39434e", CLAIR = "#f3e9d4", ORANGE = "#f0812c", VERT = "#8fbf5a", ROUGE = "#e0452f", OR = "#f2c14a", BLEU = "#6fb2d8", PAPIER = "#ece0c4", ENCRE = "#26221f";
let lettres: Promise<unknown> | null = null, ge: HTMLImageElement | null = null, ob: HTMLImageElement | null = null, de: HTMLImageElement | null = null;
export const fontes = () => (lettres ??= Promise.all(([["TlPochoir", new URL("./fontes/pochoir.woff2", import.meta.url).href], ["TlBarlow", new URL("./fontes/barlow.woff2", import.meta.url).href]] as const).map(([n, u]) => new FontFace(n, `url(${u})`).load().then((f) => (document.fonts as unknown as { add(f: FontFace): void }).add(f)).catch(() => 0))));
const image = (u: string) => { const i = new Image(); i.src = u; return i; }, uGe = new URL("./images/gens.webp", import.meta.url).href, uOb = new URL("./images/objets.webp", import.meta.url).href, uDe = new URL("./images/debout.webp", import.meta.url).href;
export const images = () => ((ge ??= image(uGe)), (ob ??= image(uOb)), (de ??= image(uDe)), Promise.all([ge, ob, de].map((i) => (i.complete ? 0 : new Promise((r) => (i.addEventListener("load", r), i.addEventListener("error", r)))))));
export const poch = (g: G, n: number) => (g.font = `400 ${n}px ${TITRE}`), bar = (g: G, n: number) => (g.font = `400 ${n}px ${TEXTE}`);
/** A word that fits: smaller, if it must be. */
export const tient = (g: G, s: string, n: number, w: number, f: (g: G, n: number) => unknown = poch) => { f(g, n); const l = g.measureText(s).width; if (l > w) f(g, (n * w) / l); };
export type Tete = PersoId | PnjId | "garde" | "brigadier" | "directeur" | "docteur";
const TETES_T: readonly Tete[] = [...LISTE_P, ...LISTE_N, "garde", "brigadier", "directeur", "docteur"];
export function portrait(g: G, h: Tete, x: number, y: number, w: number, H = w) { ge ??= image(uGe); if (!ge.complete || !ge.naturalWidth) return; const i = Math.max(0, TETES_T.indexOf(h)), n = ge.naturalWidth / 10, k = Math.min(n / w, n / H), a = w * k, b = H * k; g.drawImage(ge, (i % 10) * n + (n - a) / 2, Math.floor(i / 10) * n + (n - b) * 0.4, a, b, x, y, w, H); }
export function debout(g: G, h: PersoId, x: number, y: number, w: number, H: number) { de ??= image(uDe); if (!de.complete || !de.naturalWidth) return; const n = de.naturalWidth / 8, m = de.naturalHeight, k = Math.min(w / n, H / m); g.drawImage(de, LISTE_P.indexOf(h) * n, 0, n, m, x + (w - n * k) / 2, y + H - m * k, n * k, m * k); }
export function objet(g: G, o: Objet, x: number, y: number, w: number) { ob ??= image(uOb); if (!ob.complete || !ob.naturalWidth) return; const i = LISTE_O.indexOf(o), n = ob.naturalWidth / 8; g.drawImage(ob, (i % 8) * n, Math.floor(i / 8) * n, n, n, x, y, w, w); }
/** A mugshot: the height marks behind, the colour of this one. */
export function fiche(g: G, h: Tete, x: number, y: number, w: number, H: number, c = "#7d8894") { g.save(), coin(g, x, y, w, H, Math.min(w, H) * 0.08), g.clip(); const q = g.createLinearGradient(x, y, x, y + H); q.addColorStop(0, c), q.addColorStop(1, "#2a323b"), (g.fillStyle = q), g.fillRect(x, y, w, H), (g.fillStyle = "rgba(255,255,255,.22)"); for (let i = 1; i < 8; i++) g.fillRect(x, y + (H * i) / 8, i % 2 ? w * 0.14 : w, Math.max(0.6, H * 0.008)); portrait(g, h, x, y, w, H), g.restore(); }

/** What one may do, as a sign on a door. Hundred wide, in the middle. */
export function signe(g: G, n: string, x: number, y: number, w: number, c = CLAIR, f = NUIT) {
  g.save(), g.translate(x, y), g.scale(w / 100, w / 100), (g.fillStyle = c), (g.strokeStyle = c), (g.lineWidth = 8), (g.lineCap = g.lineJoin = "round"); const P = (...l: number[]) => { g.beginPath(); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); }, O = (X: number, Y: number, r: number, k = r) => { g.beginPath(), g.ellipse(X, Y, r, k, 0, 0, TAU); }, B = (X: number, Y: number, W: number, H: number, r = 5) => { coin(g, X, Y, W, H, r), g.fill(); };
  switch (n) {
    case "main": B(-24, -6, 48, 44, 16); for (let i = 0; i < 4; i++) B(-24 + i * 12.6, -38 + [8, 0, 3, 12][i], 10.5, 46, 5); g.save(), g.translate(-22, 18), g.rotate(-0.7), B(-30, -7, 36, 13, 6), g.restore(); break;
    case "lit": B(-42, -22, 9, 54, 4), B(-42, 8, 84, 14, 5), B(33, 2, 9, 30, 4), O(-19, -3, 11, 8), g.fill(), B(-6, -7, 42, 14, 7); break;
    case "matelas": B(-40, 12, 80, 20, 9), g.save(), g.rotate(-0.16), B(-36, -20, 78, 20, 9), g.restore(), P(-20, 4, -20, 8), g.stroke(); break;
    case "poing": B(-26, -18, 50, 40, 14); for (let i = 0; i < 4; i++) B(-26 + i * 12.7, -26, 11, 24, 5); B(-32, 0, 40, 14, 7), B(-16, 22, 32, 18, 4); (g.strokeStyle = f), (g.lineWidth = 3), P(-26, -2, 20, -2), g.stroke(); break;
    case "oreille": g.beginPath(), g.moveTo(-12, 34), g.bezierCurveTo(8, 44, 10, 20, 20, 8), g.bezierCurveTo(40, -18, 14, -42, -6, -36), g.bezierCurveTo(-26, -30, -26, -12, -22, 0), g.stroke(), g.beginPath(), g.moveTo(-8, -6), g.bezierCurveTo(-8, -26, 16, -22, 10, -6), g.bezierCurveTo(6, 4, -4, 6, -2, 16), g.stroke(); break;
    case "timbre": { g.beginPath(); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.moveTo(-24 + i * 12, s * 34), g.arc(-24 + i * 12, s * 34, 4.6, 0, TAU); B(-30, -34, 60, 68, 3); g.fillStyle = f; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) O(-24 + i * 12, s * 35, 4), g.fill(), O(s * 31, -24 + i * 12, 4), g.fill(); B(-19, -23, 38, 46, 2), (g.fillStyle = c), O(0, -6, 9), g.fill(), P(-15, 20, -8, 6, 8, 6, 15, 20), g.closePath(), g.fill(); break; }
    case "soupe": g.beginPath(), g.arc(0, 2, 36, 0, PI), g.closePath(), g.fill(), B(-16, 34, 32, 7, 3), (g.lineWidth = 6); for (const X of [-14, 2, 18]) g.beginPath(), g.moveTo(X, -10), g.bezierCurveTo(X - 9, -20, X + 9, -26, X, -38), g.stroke(); break;
    case "livre": g.beginPath(), g.moveTo(0, -18), g.bezierCurveTo(-12, -30, -30, -28, -42, -24), g.lineTo(-42, 26), g.bezierCurveTo(-28, 20, -12, 20, 0, 32), g.bezierCurveTo(12, 20, 28, 20, 42, 26), g.lineTo(42, -24), g.bezierCurveTo(30, -28, 12, -30, 0, -18), g.fill(), (g.strokeStyle = f), (g.lineWidth = 4), P(0, -16, 0, 28), g.stroke(); break;
    case "croix": B(-12, -38, 24, 76, 4), B(-38, -12, 76, 24, 4); break;
    case "haltere": B(-40, -6, 80, 12, 4); for (const s of [-1, 1]) B(s * 27 - 6, -28, 12, 56, 5), B(s * 39 - 5, -19, 10, 38, 4); break;
    case "balle": O(0, 0, 36), g.fill(), (g.strokeStyle = f), (g.lineWidth = 4.5), P(-36, 0, 36, 0), g.stroke(), P(0, -36, 0, 36), g.stroke(), g.beginPath(), g.arc(-44, 0, 30, -0.95, 0.95), g.stroke(), g.beginPath(), g.arc(44, 0, 30, PI - 0.95, PI + 0.95), g.stroke(); break;
    case "cierge": B(-11, -10, 22, 48, 4), B(-24, 34, 48, 8, 4), g.beginPath(), g.moveTo(0, -42), g.bezierCurveTo(16, -24, 9, -14, 0, -14), g.bezierCurveTo(-9, -14, -16, -24, 0, -42), g.fill(); break;
    case "note": O(-16, 24, 13, 10), g.fill(), O(24, 16, 13, 10), g.fill(), P(-6, 22, -6, -26, 34, -34, 34, 14), g.stroke(), (g.lineWidth = 12), P(-4, -22, 32, -30), g.stroke(); break;
    case "colis": B(-34, -18, 68, 52, 4), (g.strokeStyle = f), (g.lineWidth = 5), P(0, -18, 0, 34), g.stroke(), P(-34, 4, 34, 4), g.stroke(), (g.strokeStyle = c), (g.lineWidth = 7), g.beginPath(), g.moveTo(0, -20), g.bezierCurveTo(-34, -48, -30, -10, 0, -20), g.bezierCurveTo(30, -10, 34, -48, 0, -20), g.stroke(); break;
    case "chapeau": O(0, 16, 42, 10), g.fill(), g.beginPath(), g.moveTo(-24, 14), g.bezierCurveTo(-26, -40, 26, -40, 24, 14), g.fill(), (g.fillStyle = f), g.fillRect(-25, 0, 50, 8); break;
    case "bulle": B(-38, -32, 76, 48, 16), P(-16, 10, -22, 36, 8, 12), g.fill(), (g.fillStyle = f); for (const X of [-17, 0, 17]) O(X, -8, 5), g.fill(); break;
    case "plan": B(-38, -28, 76, 56, 3), (g.strokeStyle = f), (g.lineWidth = 4), P(-28, -14, -6, -14, -6, 6, 16, 6), g.stroke(), P(4, -18, 28, -18), g.stroke(), P(14, 14, 28, 0), g.stroke(), P(28, 14, 14, 0), g.stroke(); break;
    case "planque": B(-38, -2, 76, 34, 4), g.save(), g.translate(-38, -4), g.rotate(-0.42), B(0, -9, 76, 12, 4), g.restore(), (g.strokeStyle = f), (g.lineWidth = 5), P(-9, 14, 9, 14), g.stroke(); break;
    case "carte": B(-38, -28, 76, 56, 3), (g.strokeStyle = f), (g.lineWidth = 4), P(-38, -4, 38, -4), g.stroke(), P(-12, -28, -12, 28), g.stroke(), P(16, -4, 16, 28), g.stroke(); break;
    case "sac": B(-32, -14, 64, 52, 12), g.beginPath(), g.arc(0, -14, 17, PI, 0), g.stroke(), (g.strokeStyle = f), (g.lineWidth = 4.5), P(-32, 8, 32, 8), g.stroke(), (g.fillStyle = f), B(-6, 2, 12, 14, 3); break;
    case "gens": O(-18, -14, 13), g.fill(), O(18, -14, 13), g.fill(), g.beginPath(), g.arc(-18, 30, 23, PI, 0), g.fill(), g.beginPath(), g.arc(18, 30, 23, PI, 0), g.fill(), (g.strokeStyle = f), (g.lineWidth = 4), P(0, 10, 0, 32), g.stroke(); break;
    case "cible": O(0, 0, 34), g.stroke(), O(0, 0, 12), g.fill(); break;
    case "eclair": P(8, -40, -24, 6, -2, 6, -10, 40, 26, -10, 4, -10, 16, -40), g.closePath(), g.fill(); break;
    case "cadenas": B(-28, -6, 56, 42, 7), g.beginPath(), g.arc(0, -8, 18, PI, 0), g.stroke(), (g.fillStyle = f), O(0, 12, 6), g.fill(), B(-3, 12, 6, 14, 2); break;
    case "pied": g.beginPath(), g.ellipse(-14, -4, 11, 17, 0.1, 0, TAU), g.fill(), O(-14, 24, 9, 8), g.fill(), g.beginPath(), g.ellipse(16, -18, 11, 17, -0.1, 0, TAU), g.fill(), O(16, 10, 9, 8), g.fill(); break;
    case "fleche": (g.lineWidth = 13), P(-32, 0, 26, 0), g.stroke(), P(6, -24, 32, 0, 6, 24), g.stroke(); break;
    case "ok": (g.lineWidth = 15), P(-28, 2, -8, 24, 30, -22), g.stroke(); break;
    case "oeil": g.beginPath(), g.moveTo(-42, 0), g.quadraticCurveTo(0, -42, 42, 0), g.quadraticCurveTo(0, 42, -42, 0), g.fill(), (g.fillStyle = f), O(0, 0, 14), g.fill(), (g.fillStyle = c), O(4, -4, 5), g.fill(); break;
    default: O(0, 0, 10), g.fill();
  } g.restore();
}
/** How much they are watched: green, yellow, orange, red. */
export const NIVEAUX = [{ n: 90, nom: "Le mitard approche", c: "#ff3b28" }, { n: 75, nom: "Surveillé", c: "#f0652c" }, { n: 50, nom: "Suspect", c: "#f2a13a" }, { n: 25, nom: "Un peu louche", c: "#e8d05a" }, { n: 0, nom: "Discret", c: "#8fbf5a" }] as const;
export const niveau = (s: number) => NIVEAUX.find((x) => s >= x.n) ?? NIVEAUX[4];
/** A gauge with notches, as on an old boiler. */
export function jauge(g: G, x: number, y: number, w: number, h: number, v: number, c: string, n = 12) { const u = clamp(v) * n, e = w / n; for (let i = 0; i < n; i++) { const k = clamp(u - i); (g.fillStyle = "rgba(0,0,0,.45)"), g.fillRect(x + i * e, y, e - 2, h); if (k > 0) (g.fillStyle = c), g.fillRect(x + i * e, y, (e - 2) * k, h); } }
/** Brown paper, a clip, and a bit of a shadow. */
export function feuille(g: G, x: number, y: number, w: number, h: number, c = PAPIER) { (g.fillStyle = "rgba(0,0,0,.4)"), g.fillRect(x + 5, y + 8, w, h); const q = g.createLinearGradient(x, y, x + w * 0.4, y + h); q.addColorStop(0, c), q.addColorStop(1, "#cdbb95"), (g.fillStyle = q), g.fillRect(x, y, w, h), (g.fillStyle = "rgba(90,60,20,.07)"); for (let i = 0; i < 9; i++) g.fillRect(x, y + ((i * 0.618 + 0.13) % 1) * h, w, 1.5); (g.strokeStyle = "rgba(60,40,20,.35)"), (g.lineWidth = 1.5), g.strokeRect(x + 0.7, y + 0.7, w - 1.4, h - 1.4); }
/** Painted steel, four rivets. */
export function tole(g: G, x: number, y: number, w: number, h: number, c = BETON, r = 8) { (g.fillStyle = "rgba(0,0,0,.45)"), coin(g, x + 2, y + 5, w, h, r), g.fill(), (g.fillStyle = "#0c1014"), coin(g, x, y, w, h, r), g.fill(); const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, c), q.addColorStop(1, "#1d242c"), (g.fillStyle = q), coin(g, x + 3, y + 3, w - 6, h - 6, r - 2), g.fill(), (g.fillStyle = "rgba(255,255,255,.10)"), g.fillRect(x + 8, y + 4, w - 16, 2), (g.fillStyle = "rgba(255,255,255,.28)"); for (const [a, b] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) g.beginPath(), g.arc(x + a, y + b, 2.3, 0, TAU), g.fill(); }
/** Yellow and black: do not go further. */
export function rayures(g: G, x: number, y: number, w: number, h: number, t = 0, a = OR, b = "#16130f") { g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), (g.fillStyle = a), g.fillRect(x, y, w, h), (g.fillStyle = b); for (let i = -2; i < w / h + 3; i++) { const X = x + i * h * 1.6 + ((t * 30) % (h * 1.6)); g.beginPath(), g.moveTo(X, y + h), g.lineTo(X + h, y), g.lineTo(X + h * 1.8, y), g.lineTo(X + h * 0.8, y + h), g.closePath(), g.fill(); } g.restore(); }
/** Red ink, slightly crooked. */
export function tampon(g: G, s: string, x: number, y: number, n: number, c = ROUGE, a = -0.1) { g.save(), g.translate(x, y), g.rotate(a), poch(g, n), (g.textAlign = "center"), (g.textBaseline = "middle"); const w = g.measureText(s).width + n * 0.7; (g.strokeStyle = g.fillStyle = c), (g.lineWidth = n * 0.09), coin(g, -w / 2, -n * 0.68, w, n * 1.36, n * 0.14), g.stroke(), g.fillText(s, 0, n * 0.06), g.restore(); }
void cos, void sin;
