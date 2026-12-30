// The printed matter: playing cards, wanted posters, small engraved things. The same on the wall and in the hand.
import type { G } from "../pinceau";
import { coin } from "../oubliettes/signes";
import { BANDITS, LISTE_B, type BanditId } from "./bandits";
import type { Acte, Carte } from "./regles";

export const TITRE = "Rye, 'Rockwell', Georgia, serif", TEXTE = "'Bitter', Georgia, serif";
export const PAPIER = "#f0dcb0", PAPIER2 = "#e2c48c", ENCRE = "#3a1c12", ROUGE = "#a32c1c", OR = "#e6b04a", CUIR = "#4a2416", NUIT = "#1c0f0c";
export const ACTES: Record<Acte, { nom: string; dit: string }> = {
  va: { nom: "Courir", dit: "Un wagon. Sur le toit : jusqu’à trois." }, etage: { nom: "Grimper", dit: "Du wagon au toit, ou l’inverse." }, tir: { nom: "Tirer", dit: "Dans un wagon voisin ; sur le toit, aussi loin que l’on voit." },
  poing: { nom: "Cogner", dit: "Quelqu’un au même endroit : il lâche un butin et change de wagon." }, vole: { nom: "Ramasser", dit: "Un butin, là où vous êtes." }, marshal: { nom: "Marshal", dit: "Vous le déplacez d’un wagon." },
};
const RANG: readonly Acte[] = ["va", "etage", "tir", "poing", "vole"];
let lettres: Promise<unknown> | null = null, ca: HTMLImageElement | null = null, ge: HTMLImageElement | null = null;
export const fontes = () => (lettres ??= Promise.all(([["Rye", new URL("./fontes/rye.woff2", import.meta.url).href, "400"], ["Bitter", new URL("./fontes/bitter.woff2", import.meta.url).href, "400"], ["Bitter", new URL("./fontes/bitter-g.woff2", import.meta.url).href, "700"]] as const).map(([n, u, weight]) => new FontFace(n, `url(${u})`, { weight }).load().then((f) => (document.fonts as unknown as { add(f: FontFace): void }).add(f)).catch(() => 0))));
const image = (u: string) => { const i = new Image(); i.src = u; return i; }, uCa = new URL("./images/cartes.webp", import.meta.url).href, uGe = new URL("./images/gens.webp", import.meta.url).href;
export const images = () => ((ca ??= image(uCa)), (ge ??= image(uGe)), Promise.all([ca, ge].map((i) => (i.complete ? 0 : new Promise((r) => (i.addEventListener("load", r), i.addEventListener("error", r)))))));
export const rye = (g: G, n: number) => (g.font = `400 ${n}px ${TITRE}`), bit = (g: G, n: number, gras = false) => (g.font = `${gras ? 700 : 400} ${n}px ${TEXTE}`);
/** A word that fits: smaller, if it must be. */
export const tient = (g: G, s: string, n: number, w: number, f: (g: G, n: number) => unknown = rye) => { f(g, n); const l = g.measureText(s).width; if (l > w) f(g, (n * w) / l); };

/** The middle of a picture, whatever the frame. */
function coupe(g: G, im: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number, haut = 0.5) { if (!im.complete || !im.naturalWidth) return; const k = Math.min(sw / w, sh / h), a = w * k, b = h * k; g.drawImage(im, sx + (sw - a) / 2, sy + (sh - b) * haut, a, b, x, y, w, h); }
/** 0 to 6: them; 7: the marshal; 8: the marshal, aiming. */
export function portrait(g: G, h: BanditId | "marshal" | "arme", x: number, y: number, w: number, H: number) { ge ??= image(uGe); const n = ge.naturalWidth / 9, i = h === "marshal" ? 7 : h === "arme" ? 8 : LISTE_B.indexOf(h); coupe(g, ge, i * n, 0, n, ge.naturalHeight, x, y, w, H, 0.35); }
function vignette(g: G, a: Acte, h: BanditId, x: number, y: number, w: number, H: number) { if (a === "marshal") return portrait(g, "arme", x, y, w, H); ca ??= image(uCa); const n = ca.naturalWidth / 7, m = ca.naturalHeight / 5; coupe(g, ca, LISTE_B.indexOf(h) * n, RANG.indexOf(a) * m, n, m, x, y, w, H, 0.4); }

/** Old paper: worn corners, a double line, four little hooks. */
export function papier(g: G, x: number, y: number, w: number, h: number, r = 8, c = PAPIER, filet = "rgba(90,40,20,.65)") {
  const q = g.createLinearGradient(x, y, x + w * 0.5, y + h); q.addColorStop(0, c), q.addColorStop(1, c === PAPIER ? PAPIER2 : c), (g.fillStyle = q), coin(g, x, y, w, h, r), g.fill(); const e = Math.min(w, h) * 0.035; (g.strokeStyle = filet), (g.lineWidth = Math.max(0.8, e * 0.42)), coin(g, x + e, y + e, w - 2 * e, h - 2 * e, r * 0.6), g.stroke(), (g.lineWidth = Math.max(0.5, e * 0.18)), coin(g, x + e * 1.9, y + e * 1.9, w - 3.8 * e, h - 3.8 * e, r * 0.4), g.stroke();
}
/** One card, `w` wide and 1.42 as tall. Without a card: its back. */
export function carteG(g: G, c: Carte | null, h: BanditId | null, x: number, y: number, w: number, de?: BanditId | null) {
  const H = w * 1.42, r = w * 0.07; g.save(), g.translate(x, y); g.textAlign = "center"; g.textBaseline = "middle";
  if (!c) {
    const B = h ? BANDITS[h] : null; (g.fillStyle = "#2a120c"), coin(g, 0, 0, w, H, r), g.fill(), (g.fillStyle = B?.c ?? "#6a2a1c"), coin(g, w * 0.05, w * 0.05, w * 0.9, H - w * 0.1, r * 0.7), g.fill(), g.save(), coin(g, w * 0.05, w * 0.05, w * 0.9, H - w * 0.1, r * 0.7), g.clip(), (g.strokeStyle = "rgba(255,226,160,.22)"), (g.lineWidth = w * 0.012); for (let i = -12; i < 24; i++) g.beginPath(), g.moveTo(i * w * 0.12, 0), g.lineTo(i * w * 0.12 + H, H), g.stroke(), g.beginPath(), g.moveTo(i * w * 0.12, H), g.lineTo(i * w * 0.12 + H, 0), g.stroke(); g.restore();
    (g.strokeStyle = OR), (g.lineWidth = w * 0.018), coin(g, w * 0.09, w * 0.09, w * 0.82, H - w * 0.18, r * 0.5), g.stroke(), (g.fillStyle = "#2a120c"), g.beginPath(), g.ellipse(w / 2, H / 2, w * 0.27, w * 0.27, 0, 0, 6.3), g.fill(), g.stroke(), etoile(g, w / 2, H / 2, w * 0.19, OR), g.restore(); return;
  }
  if (c.a === "balle") {
    (g.fillStyle = "#231512"), coin(g, 0, 0, w, H, r), g.fill(), papier(g, w * 0.03, w * 0.03, w * 0.94, H - w * 0.06, r, "#8d7f76", "rgba(30,12,8,.7)"); for (const [a, b, s] of [[0.5, 0.52, 0.17], [0.27, 0.3, 0.07], [0.73, 0.86, 0.06]]) trou(g, w * a, w * b, w * s); balleG(g, w * 0.5, H * 0.66, w * 0.3); tient(g, "Une balle", w * 0.15, w * 0.8), (g.fillStyle = "#1e0d08"), g.fillText("Une balle", w / 2, H * 0.83), bit(g, w * 0.085), g.fillText(de ? BANDITS[de].nom : "Le marshal", w / 2, H * 0.92), g.restore(); return;
  }
  const B = BANDITS[h!], ma = c.a === "marshal", col = ma ? "#2c4680" : B.c, m = w * 0.075, haut = H * 0.60; (g.fillStyle = "#2a120c"), coin(g, 0, 0, w, H, r), g.fill(), papier(g, w * 0.018, w * 0.018, w * 0.964, H - w * 0.036, r); g.save(), coin(g, m, m, w - 2 * m, haut, r * 0.6), g.clip(), vignette(g, c.a, h!, m, m, w - 2 * m, haut), g.restore(), (g.strokeStyle = "#2a120c"), (g.lineWidth = w * 0.022), coin(g, m, m, w - 2 * m, haut, r * 0.6), g.stroke();
  // The ribbon.
  const y0 = m + haut - w * 0.02, hb = H * 0.155; (g.fillStyle = "#2a120c"), ruban(g, w * 0.03, y0 - w * 0.012, w * 0.94, hb + w * 0.024), g.fill(), (g.fillStyle = col), ruban(g, w * 0.045, y0, w * 0.91, hb), g.fill(), (g.fillStyle = "#fff0cc"), tient(g, ACTES[c.a].nom, w * 0.165, w * 0.76), g.fillText(ACTES[c.a].nom, w / 2, y0 + hb * 0.54); (g.fillStyle = ENCRE), tient(g, B.nom, w * 0.095, w * 0.78, (q, n) => bit(q, n, true)), g.fillText(B.nom, w / 2, H * 0.905); g.restore();
}
function ruban(g: G, x: number, y: number, w: number, h: number) { const q = h * 0.32; g.beginPath(), g.moveTo(x, y), g.lineTo(x + w, y), g.lineTo(x + w - q, y + h / 2), g.lineTo(x + w, y + h), g.lineTo(x, y + h), g.lineTo(x + q, y + h / 2), g.closePath(); }
export function etoile(g: G, x: number, y: number, r: number, c: string, k = 5) { (g.fillStyle = c), g.beginPath(); for (let i = 0; i < k * 2; i++) { const a = (i * Math.PI) / k - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(), g.fill(); }
export function trou(g: G, x: number, y: number, r: number) { (g.fillStyle = "rgba(30,12,8,.35)"), g.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, q = r * (i % 2 ? 1.7 : 1.15 + 0.3 * Math.sin(i * 5)); g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(), g.fill(), (g.fillStyle = "#120805"), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); }
/** Standing on its base, `h` tall. */
export function balleG(g: G, x: number, y: number, h: number, vide = false) { const w = h * 0.36; g.save(), g.translate(x, y), g.beginPath(), g.moveTo(-w / 2, h / 2), g.lineTo(-w / 2, -h * 0.12), g.quadraticCurveTo(-w / 2, -h / 2, 0, -h / 2), g.quadraticCurveTo(w / 2, -h / 2, w / 2, -h * 0.12), g.lineTo(w / 2, h / 2), g.closePath(); if (vide) (g.strokeStyle = "rgba(255,224,170,.35)"), (g.lineWidth = Math.max(1, h * 0.05)), g.stroke(); else { const q = g.createLinearGradient(-w / 2, 0, w / 2, 0); q.addColorStop(0, "#8a5a1c"), q.addColorStop(0.35, "#ffdf8c"), q.addColorStop(1, "#8a5a1c"), (g.fillStyle = q), g.fill(), (g.fillStyle = "#b9b3b0"), g.beginPath(), g.moveTo(-w / 2, -h * 0.1), g.quadraticCurveTo(-w / 2, -h / 2, 0, -h / 2), g.quadraticCurveTo(w / 2, -h / 2, w / 2, -h * 0.1), g.closePath(), g.fill(), (g.strokeStyle = "#2a120c"), (g.lineWidth = Math.max(0.8, h * 0.045)), g.beginPath(), g.moveTo(-w / 2, h / 2), g.lineTo(-w / 2, -h * 0.12), g.quadraticCurveTo(-w / 2, -h / 2, 0, -h / 2), g.quadraticCurveTo(w / 2, -h / 2, w / 2, -h * 0.12), g.lineTo(w / 2, h / 2), g.closePath(), g.stroke(); } g.restore(); }
/** What one steals: a purse, a stone, a case. */
export function butinG(g: G, k: "bourse" | "bijou" | "mallette", x: number, y: number, r: number) {
  g.save(), g.translate(x, y), g.scale(r / 50, r / 50), (g.strokeStyle = "#2a120c"), (g.lineWidth = 6), (g.lineJoin = "round");
  if (k === "bourse") { g.beginPath(), g.moveTo(-14, -22), g.bezierCurveTo(-56, 6, -46, 44, 0, 44), g.bezierCurveTo(46, 44, 56, 6, 14, -22), g.lineTo(24, -44), g.quadraticCurveTo(0, -34, -24, -44), g.closePath(), (g.fillStyle = "#c99a5a"), g.fill(), g.stroke(), (g.strokeStyle = "#8a2a1a"), (g.lineWidth = 8), g.beginPath(), g.moveTo(-17, -22), g.lineTo(17, -22), g.stroke(), (g.fillStyle = "#4a2416"), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.font = `400 48px ${TITRE}`), g.fillText("$", 0, 14); }
  else if (k === "bijou") { const f = (c: string, ...p: number[]) => { (g.fillStyle = c), g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(), g.fill(); }; f("#d8243c", -26, -32, 26, -32, 46, -6, 0, 44, -46, -6), f("#ff7a86", -26, -32, 0, -32, -16, -6, -46, -6), f("#f04a5c", 0, -32, 26, -32, 16, -6, -16, -6), f("#a3142c", 16, -6, 46, -6, 0, 44), f("#ffb0b4", -16, -6, 0, -32, 16, -6), g.beginPath(); for (const [a, b] of [[-26, -32], [26, -32], [46, -6], [0, 44], [-46, -6]]) g.lineTo(a, b); g.closePath(), g.stroke(); }
  else { (g.fillStyle = "none"), (g.lineWidth = 9), g.beginPath(), g.arc(0, -24, 16, Math.PI, 0), g.stroke(), (g.lineWidth = 6), (g.fillStyle = "#7a4424"), coin(g, -48, -24, 96, 62, 8), g.fill(), g.stroke(), (g.fillStyle = "#5a2e18"), g.fillRect(-48, -2, 96, 8), (g.fillStyle = OR), g.fillRect(-9, -10, 18, 22), g.strokeRect(-9, -10, 18, 22), g.fillRect(-44, -20, 12, 12), g.fillRect(32, -20, 12, 12), g.fillRect(-44, 22, 12, 12), g.fillRect(32, 22, 12, 12); }
  g.restore();
}
export const NOM_BU = { bourse: "une bourse", bijou: "un bijou", mallette: "la mallette" } as const;
export const dollars = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, " ")} $`;
/** WANTED. */
export function affiche(g: G, h: BanditId, x: number, y: number, w: number, H: number, o: { bas?: string; sous?: string; prix?: string } = {}) {
  const B = BANDITS[h]; g.save(), g.translate(x, y), (g.textAlign = "center"), (g.textBaseline = "middle"), papier(g, 0, 0, w, H, w * 0.015), (g.fillStyle = "rgba(120,60,20,.10)"); for (let i = 0; i < 9; i++) g.beginPath(), g.arc(w * ((i * 0.37) % 1), H * ((i * 0.61) % 1), w * (0.05 + 0.03 * (i % 3)), 0, 7), g.fill();
  (g.fillStyle = ENCRE), tient(g, "WANTED", w * 0.23, w * 0.82), g.fillText("WANTED", w / 2, w * 0.17); (g.fillRect(w * 0.1, w * 0.275, w * 0.8, w * 0.008)); const m = w * 0.1, y0 = w * 0.31, hp = w * 0.86; g.save(), g.beginPath(), g.rect(m, y0, w - 2 * m, hp), g.clip(), portrait(g, h, m, y0, w - 2 * m, hp), g.restore(), (g.strokeStyle = ENCRE), (g.lineWidth = w * 0.014), g.strokeRect(m, y0, w - 2 * m, hp);
  (g.fillStyle = B.c), tient(g, B.nom, w * 0.13, w * 0.84), g.fillText(B.nom, w / 2, y0 + hp + w * 0.105); g.fillStyle = ENCRE; if (o.sous) tient(g, o.sous, w * 0.062, w * 0.84, bit), g.fillText(o.sous, w / 2, y0 + hp + w * 0.195); if (o.prix) (g.fillStyle = ROUGE), tient(g, o.prix, w * 0.15, w * 0.84), g.fillText(o.prix, w / 2, H - w * 0.13); if (o.bas) (g.fillStyle = ENCRE), tient(g, o.bas, w * 0.075, w * 0.86, (q, n) => bit(q, n, true)), g.fillText(o.bas, w / 2, H - w * 0.1); g.restore();
}
