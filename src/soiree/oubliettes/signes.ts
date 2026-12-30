// The three signs, and everything that is written or engraved with them: on the dice, on the wall, on the telephones.
import { OBJETS } from "./objets";
import { LISTE_H, type HerosId } from "./heros";
import type { Face, Trait } from "./regles";
import type { G } from "../pinceau";

/** Ink of each: red ochre, bottle green, lapis. */
export const ENCRE: Record<Trait, string> = { F: "#b8402a", R: "#3f7d4c", S: "#3a62a4" }, CLAIR: Record<Trait, string> = { F: "#f0805c", R: "#84c98d", S: "#86b2f2" };
const P = (s: string) => new Path2D(s);
/** Each in a square from -50 to 50. */
const FORME: Record<Trait, Path2D> = {
  // A sledgehammer, leaning.
  F: P("M-34 -36 L26 -44 Q32 -44 33 -38 L36 -14 Q36 -8 30 -7 L10 -4 L14 40 Q14 46 8 46 L-2 47 Q-8 47 -9 41 L-12 -1 L-30 1 Q-36 1 -37 -5 L-40 -29 Q-40 -35 -34 -36 Z"),
  // A curved dagger.
  R: P("M20 -48 Q36 -18 18 8 Q8 22 -6 28 L-1 34 Q3 39 -2 42 Q-6 45 -10 40 L-15 34 L-27 46 Q-32 50 -37 45 Q-42 40 -37 35 L-25 24 L-31 17 Q-35 12 -31 8 Q-27 5 -22 9 L-17 15 Q4 -4 20 -48 Z"),
  // An open eye, and its rays.
  S: P("M-46 8 Q-24 -18 0 -18 Q24 -18 46 8 Q24 32 0 32 Q-24 32 -46 8 Z M-14 7 A14 14 0 1 0 14 7 A14 14 0 1 0 -14 7 Z M-4 -26 L0 -48 L4 -26 Z M-24 -22 L-34 -42 L-16 -26 Z M24 -22 L34 -42 L16 -26 Z M-40 -10 L-50 -22 L-33 -16 Z M40 -10 L50 -22 L33 -16 Z"),
};
const ECU = P("M-44 -46 L0 -54 L44 -46 L44 4 Q42 36 0 56 Q-42 36 -44 4 Z");
/** One sign. */
export function signe(g: G, t: Trait, x: number, y: number, r: number, c = "#1a1210") { g.save(), g.translate(x, y), g.scale(r / 50, r / 50), (g.fillStyle = c), g.fill(FORME[t], "evenodd"), g.restore(); }
export function ecu(g: G, x: number, y: number, r: number, c = "#1a1210", fond = "") { g.save(), g.translate(x, y), g.scale(r / 56, r / 56); if (fond) (g.fillStyle = fond), g.fill(ECU); (g.strokeStyle = c), (g.lineWidth = 7), (g.lineJoin = "round"), g.stroke(ECU), g.restore(); }
/** A token: the sign on wax. */
export function jeton(g: G, t: Trait, x: number, y: number, r: number, k = 1) {
  if (k <= 0) return; g.save(), g.translate(x, y), g.scale(k, k), (g.fillStyle = "rgba(0,0,0,.55)"), g.beginPath(), g.arc(2, 4, r + 2, 0, 7), g.fill(), (g.fillStyle = ENCRE[t]), g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, q = r * (1 + 0.035 * Math.sin(i * 2.6)); i ? g.lineTo(q * Math.cos(a), q * Math.sin(a)) : g.moveTo(q * Math.cos(a), q * Math.sin(a)); } g.fill();
  (g.strokeStyle = "rgba(255,236,200,.45)"), (g.lineWidth = r * 0.07), g.beginPath(), g.arc(0, 0, r * 0.83, 0, 7), g.stroke(), signe(g, t, 0, 0, r * 0.62, "#fff1d6"), g.restore();
}
/** The face of a die: bone, ink, and a shield around what is double. */
export function facette(g: G, f: Face, x: number, y: number, r: number, k = 1, nue = false) {
  if (k <= 0) return; g.save(), g.translate(x, y), g.scale(k, k);
  if (!nue) { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, "#f4e8cc"), q.addColorStop(1, "#c9b48c"); (g.fillStyle = "rgba(0,0,0,.5)"), coin(g, -r + 3, -r + 6, 2 * r, 2 * r, r * 0.26), g.fill(), (g.fillStyle = q), coin(g, -r, -r, 2 * r, 2 * r, r * 0.26), g.fill(), (g.strokeStyle = "#1a1210"), (g.lineWidth = r * 0.07), g.stroke(); }
  if (f.d) ecu(g, 0, 0, r * 0.88, ENCRE[f.t]), signe(g, f.t, -r * 0.31, -r * 0.05, r * 0.36, ENCRE[f.t]), signe(g, f.t, r * 0.31, -r * 0.05, r * 0.36, ENCRE[f.t]); else signe(g, f.t, 0, 0, r * 0.66, ENCRE[f.t]);
  g.restore();
}
export function coin(g: G, x: number, y: number, w: number, h: number, r: number) { r = Math.min(r, w / 2, h / 2), g.beginPath(), g.moveTo(x + r, y), g.arcTo(x + w, y, x + w, y + h, r), g.arcTo(x + w, y + h, x, y + h, r), g.arcTo(x, y + h, x, y, r), g.arcTo(x, y, x + w, y, r), g.closePath(); }
/** What the dice of the room wear: four by four squares; F R S, then the same three twice, with a shield. */
export function atlas(): HTMLCanvasElement { const c = document.createElement("canvas"), n = 256; c.width = c.height = n * 4; const g = c.getContext("2d")!; (["F", "R", "S"] as const).forEach((t, i) => [false, true].forEach((d, k) => { const j = i + 3 * k; facette(g, { t, ...(d ? { d: true as const } : {}) }, n * ((j % 4) + 0.5), n * (Math.floor(j / 4) + 0.5), n * 0.42, 1, true); })); return c; }

// --- Letters ------------------------------------------------------------------------------------------------------------
export const GOTHIQUE = "'Pirata One', 'Old English Text MT', Georgia, serif", LIVRE = "'IM Fell', Georgia, 'Times New Roman', serif";
let lettres: Promise<unknown> | null = null;
/** The two founts of the book. */
export const fontes = () => (lettres ??= Promise.all(([["Pirata One", new URL("./fontes/pirata.woff2", import.meta.url).href, "normal"], ["IM Fell", new URL("./fontes/fell.woff2", import.meta.url).href, "normal"], ["IM Fell", new URL("./fontes/fell-i.woff2", import.meta.url).href, "italic"]] as const).map(([n, u, style]) => new FontFace(n, `url(${u})`, { style }).load().then((f) => (document.fonts as unknown as { add(f: FontFace): void }).add(f)).catch(() => 0))));

// --- Pictures -------------------------------------------------------------------------------------------------------------
const image = (u: string) => { const i = new Image(); return (i.decoding = "async"), (i.src = u), i; };
let ob: HTMLImageElement | null = null, he: HTMLImageElement | null = null, be: HTMLImageElement | null = null;
export const url = { objets: new URL("./images/objets.webp", import.meta.url).href, heros: new URL("./images/heros.webp", import.meta.url).href, betes: new URL("./images/betes.webp", import.meta.url).href };
export const images = (tout = false) => ((ob ??= image(url.objets)), (he ??= image(url.heros)), Promise.all([ob, he, ...(tout ? [(be ??= image(url.betes))] : [])].map((i) => (i.complete ? 0 : new Promise((r) => (i.addEventListener("load", r), i.addEventListener("error", r)))))));
export const LISTE_O = OBJETS.map((o) => o.id);
/** In the order they were sculpted. */
const RANG_O = "epee dague sceptre masse arbalete filet pique fronde hachette bouclier pavois cotte marmite porte semelles soin grandsoin tisane chance vif contrepoison geant renard hibou os calice suaire clou chapelet cierge anneau sablier lentille miroir boite clef rossignols tforce truse tsagesse trefle pie jumeaux sacrifice grimoire masque couronne main fumee huile poivre sel pain fromage corde torche bourse".split(" ");
export const RANG_B = "rats sergent goule tisseuse chevalier contrefort gargouille aveugle spectre loup armure dechu tourmenteur mimique egout ossuaire chauves charognard vouivre cuisinier pantin pleureuse racine bolet follet ange crapaud ver grimoires veilleur geolier dogues servant roi reine bourreau dragon archiviste devoreur peste porte".split(" ");
export const caseO = (id: string): [number, number] => { const i = Math.max(0, RANG_O.indexOf(id)); return [i % 8, Math.floor(i / 8)]; }, caseB = (id: string): [number, number] | null => { const i = RANG_B.indexOf(id); return i < 0 ? null : [i % 7, Math.floor(i / 7)]; };
export function objetG(g: G, id: string, x: number, y: number, r: number) { ob ??= image(url.objets); const [a, b] = caseO(id), n = ob.naturalWidth / 8; if (ob.complete && n) g.drawImage(ob, a * n + 1, b * n + 1, n - 2, n - 2, x - r, y - r, 2 * r, 2 * r); }
export function beteG(g: G, id: string, x: number, y: number, r: number) { be ??= image(url.betes); const c = caseB(id), n = be.naturalWidth / 7; if (c && be.complete && n) g.drawImage(be, c[0] * n + 1, c[1] * n + 1, n - 2, n - 2, x - r, y - r, 2 * r, 2 * r); }
/** `w` by `h`, from the top of the portrait. */
export function herosG(g: G, h: HerosId, x: number, y: number, w: number, H: number) { he ??= image(url.heros); const n = he.naturalWidth / 6, m = he.naturalHeight; if (!he.complete || !n) return; const k = Math.min(n / w, m / H), a = w * k, b = H * k; g.drawImage(he, LISTE_H.indexOf(h) * n + (n - a) / 2, Math.min(m - b, m * 0.12), a, b, x, y, w, H); }
