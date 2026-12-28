// Down there nothing is drawn with a smile: real rooms, real faces, few words.
import { image } from "./maison-dessin";
import { clamp, max, min, sin, TAU, type G } from "./pinceau";
import { toileDe } from "./traits";
export { charge, grain, image } from "./maison-dessin";

/** Said low, in italics. */
export function serif(g: G, s: string, x: number, y: number, k: number, c = "#e9e2d2", a = 1, w = 1500, ou: CanvasTextAlign = "center") {
  if (a <= 0 || !s) return;
  g.save(), (g.globalAlpha *= a), (g.font = `italic 400 ${k}px Georgia, serif`), (g.textAlign = ou), (g.textBaseline = "middle"), (g.fillStyle = "rgba(0,0,0,.5)");
  // Dark all around it, and no real shadow: those are what a projector is slowest at.
  for (const [a, b] of [[-0.05, 0.03], [0.05, 0.03], [0, 0.09]]) g.fillText(s, x + a * k, y + b * k, w);
  (g.fillStyle = c), g.fillText(s, x, y, w), g.restore();
}
/** A room, filling the wall; `z`: how near, around a point of it. */
export function piece(g: G, nom: string, z = 1, x = 800, y = 450, a = 1) {
  const i = image(nom);
  if (!i) return void ((g.fillStyle = `rgba(6,6,9,${a})`), g.fillRect(0, 0, 1600, 900));
  g.save(), (g.globalAlpha *= a), g.translate(x, y), g.scale(z, z), g.translate(-x, -y), g.drawImage(i, 0, 0, 1600, 900), g.restore();
}
export function vignette(g: G, k = 0.75, x = 800, y = 450, r = 980, r0 = 300) {
  const v = g.createRadialGradient(x, y, r0, x, y, r);
  v.addColorStop(0, "rgba(2,2,4,0)"), v.addColorStop(1, `rgba(2,2,4,${k})`), (g.fillStyle = v), g.fillRect(0, 0, 1600, 900);
}
const FONDUS = new Map<string, HTMLCanvasElement>();
/** A bust that comes out of the dark: its shoulders fade away. */
function fondu(nom: string) {
  const i = image(nom), deja = FONDUS.get(nom);
  if (deja || !i) return deja ?? null;
  const c = toileDe(i.width, i.height, (g) => {
    g.drawImage(i, 0, 0), (g.globalCompositeOperation = "destination-in");
    const l = g.createRadialGradient(i.width / 2, i.height * 0.42, i.height * 0.2, i.width / 2, i.height * 0.42, i.height * 0.58);
    l.addColorStop(0, "#000"), l.addColorStop(0.55, "rgba(0,0,0,.9)"), l.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = l), g.fillRect(0, 0, i.width, i.height);
  });
  return FONDUS.set(nom, c), c;
}
/** A face: its middle at (x, y), `r` from the middle to the chin. */
export function visage(g: G, nom: string, x: number, y: number, r: number, o: { a?: number; penche?: number; flou?: boolean } = {}) {
  const i = fondu(nom);
  if (!i) return;
  const k = /^(grand|aveugle)/.test(nom) ? [0.41, 3.1] : [0.47, 3.6], h = r * k[1], w = (h * i.width) / i.height;
  g.save(), (g.globalAlpha *= o.a ?? 1), g.translate(x, y), g.rotate(o.penche ?? 0), g.drawImage(i, -w / 2, -h * k[0], w, h), g.restore();
}
/** An eye that has not slept: what the telephone sees of yours. */
export function oeil(g: G, x: number, y: number, r: number, ouvert: number, vx = 0, c = "#cfc6b2") {
  const o = clamp(ouvert, 0.03, 1);
  g.save(), g.translate(x, y), g.beginPath(), g.moveTo(-r, 0), g.quadraticCurveTo(0, -r * 1.15 * o, r, 0), g.quadraticCurveTo(0, r * 1.0 * o, -r, 0), g.save(), g.clip(), (g.fillStyle = c), g.fillRect(-r, -r, 2 * r, 2 * r);
  const i = g.createRadialGradient(vx * r * 0.3, 0, r * 0.1, vx * r * 0.3, 0, r * 0.5);
  i.addColorStop(0, "#0d0a08"), i.addColorStop(0.45, "#0d0a08"), i.addColorStop(0.52, "#5a4c34"), i.addColorStop(1, "#231c12"), (g.fillStyle = i), g.beginPath(), g.arc(vx * r * 0.3, 0, r * 0.5, 0, TAU), g.fill();
  (g.fillStyle = "rgba(255,255,255,.8)"), g.beginPath(), g.arc(vx * r * 0.3 - r * 0.14, -r * 0.16, r * 0.07, 0, TAU), g.fill();
  const l = g.createLinearGradient(0, -r * 0.6 * o, 0, r * 0.4 * o); l.addColorStop(0, "rgba(0,0,0,.75)"), l.addColorStop(0.5, "rgba(0,0,0,.05)"), l.addColorStop(1, "rgba(0,0,0,.35)"), (g.fillStyle = l), g.fillRect(-r, -r, 2 * r, 2 * r), g.restore();
  (g.strokeStyle = "rgba(10,8,8,.9)"), (g.lineWidth = r * 0.07), g.stroke(), g.restore();
}
/** A candle; `u`: for how long it has been out. */
export function bougie(g: G, x: number, y: number, h: number, t: number, on: boolean, u = 9) {
  const w = h * 0.2, c = g.createLinearGradient(x - w, 0, x + w, 0);
  c.addColorStop(0, "#5c4a30"), c.addColorStop(0.35, on ? "#e9d6ab" : "#8f836c"), c.addColorStop(0.62, on ? "#cdb585" : "#776c58"), c.addColorStop(1, "#33281a"), (g.fillStyle = c);
  g.beginPath(), g.moveTo(x - w, y), g.lineTo(x - w, y - h * 0.94), g.quadraticCurveTo(x - w * 0.4, y - h * 1.03, x, y - h * 0.95), g.quadraticCurveTo(x + w * 0.6, y - h * 0.9, x + w, y - h * 0.97), g.lineTo(x + w, y), g.fill();
  g.beginPath(), g.ellipse(x - w * 0.86, y - h * 0.6, w * 0.24, h * 0.3, 0, 0, TAU), g.ellipse(x + w * 0.8, y - h * 0.75, w * 0.2, h * 0.2, 0, 0, TAU), g.fill();
  const b = g.createLinearGradient(0, y - h * 0.06, 0, y + h * 0.06); b.addColorStop(0, "#8a6d38"), b.addColorStop(1, "#2a1d0c"), (g.fillStyle = b), g.beginPath(), g.ellipse(x, y, w * 2.3, h * 0.07, 0, 0, TAU), g.fill();
  (g.strokeStyle = "#120c08"), (g.lineWidth = max(1.5, h * 0.03)), g.beginPath(), g.moveTo(x, y - h * 0.95), g.quadraticCurveTo(x + 1, y - h * 1.02, x + h * 0.02, y - h * 1.08), g.stroke();
  if (on) {
    const q = 1 + 0.1 * sin(t * 17 + x) + 0.06 * sin(t * 29 + x * 2), dx = h * 0.03 * sin(t * 5 + x), l = g.createRadialGradient(x, y - h * 1.2, 0, x, y - h * 1.2, h * 2.2);
    l.addColorStop(0, `rgba(255,190,96,${0.34 * q})`), l.addColorStop(0.3, "rgba(255,150,60,.1)"), l.addColorStop(1, "rgba(255,130,40,0)"), (g.fillStyle = l), g.fillRect(x - h * 2.2, y - h * 3.4, h * 4.4, h * 4.4);
    const f = g.createLinearGradient(0, y - h * 1.5, 0, y - h); f.addColorStop(0, "rgba(255,170,70,.0)"), f.addColorStop(0.25, "#ffc266"), f.addColorStop(0.7, "#fff4d2"), f.addColorStop(1, "rgba(120,150,255,.5)"), (g.fillStyle = f);
    g.beginPath(), g.moveTo(x + dx, y - h * (1.3 + 0.2 * q)), g.quadraticCurveTo(x + h * 0.11, y - h * 1.14, x, y - h * 1.0), g.quadraticCurveTo(x - h * 0.11, y - h * 1.14, x + dx, y - h * (1.3 + 0.2 * q)), g.fill();
  } else if (u < 6) for (let i = 0; i < 5; i++) { const q = (min(u, 9) * 0.32 + i / 5) % 1; (g.fillStyle = `rgba(200,200,214,${0.2 * (1 - q) * (1 - u / 6)})`), g.beginPath(), g.arc(x + 14 * sin(q * 6 + i) * q, y - h * 1.1 - q * h * 1.7, 4 + q * 17, 0, TAU), g.fill(); }
}
/** Somebody, against the light: a coat, a long neck, and no face. Drawn, for small places. */
export function quelquun(g: G, x: number, y: number, h: number, c = "#050507", yeux = "", penche = 0) {
  const s = h / 100;
  g.save(), g.translate(x, y), g.scale(s, s), (g.fillStyle = c), g.beginPath(), g.moveTo(-11, 0), g.quadraticCurveTo(-15, -30, -9, -56), g.quadraticCurveTo(-15, -62, -13, -74), g.quadraticCurveTo(-10, -82, -3, -83), g.lineTo(3, -83), g.quadraticCurveTo(10, -82, 13, -74), g.quadraticCurveTo(15, -62, 9, -56), g.quadraticCurveTo(15, -30, 11, 0), g.fill();
  for (const k of [-1, 1]) g.beginPath(), g.ellipse(k * 13, -58, 2.6, 19, k * -0.08, 0, TAU), g.fill();
  g.translate(0, -82), g.rotate(penche), g.fillRect(-2, -5, 4, 7), g.beginPath(), g.ellipse(0, -10, 5.6, 8.4, 0, 0, TAU), g.fill();
  if (yeux) (g.fillStyle = yeux), g.beginPath(), g.arc(-2.2, -10.6, 0.75, 0, TAU), g.arc(2.2, -10.6, 0.75, 0, TAU), g.fill();
  g.restore();
}
/** A shape behind you, in a telephone: a head, shoulders, two pale points. Nothing that looks like anybody. */
export function rodeur(g: G, x: number, y: number, r: number, t: number, a = 1) {
  g.save(), (g.globalAlpha *= a), g.translate(x, y), g.rotate(0.07 * sin(t * 1.1)), (g.shadowColor = "#000"), (g.shadowBlur = r * 0.3), (g.fillStyle = "rgba(2,3,4,.94)");
  g.beginPath(), g.ellipse(0, 0, r * 0.66, r, 0, 0, TAU), g.fill(), g.beginPath(), g.moveTo(-r * 0.3, r * 0.6), g.quadraticCurveTo(-r * 0.34, r * 1.35, -r * 1.7, r * 1.7), g.lineTo(-r * 2, r * 5), g.lineTo(r * 2, r * 5), g.lineTo(r * 1.7, r * 1.7), g.quadraticCurveTo(r * 0.34, r * 1.35, r * 0.3, r * 0.6), g.fill(), (g.shadowBlur = 0);
  for (const k of [-1, 1]) { const q = g.createRadialGradient(k * r * 0.27, -r * 0.1, 0, k * r * 0.27, -r * 0.1, r * 0.17); q.addColorStop(0, "rgba(232,238,226,.95)"), q.addColorStop(0.3, "rgba(200,214,200,.6)"), q.addColorStop(1, "rgba(160,180,170,0)"), (g.fillStyle = q), g.fillRect(k * r * 0.27 - r * 0.2, -r * 0.3, r * 0.4, r * 0.4); }
  g.restore();
}
/** Scratched on a photograph, with a key: somebody was there. */
export function griffe(g: G, x: number, y: number, h: number, c = "rgba(236,232,220,.9)") {
  const s = h / 100;
  let n = 7;
  const r = () => ((n = (n * 16807) % 2147483647), n / 2147483647 - 0.5);
  g.save(), g.translate(x, y), g.scale(s, s), (g.strokeStyle = c), (g.lineWidth = 1.1), (g.lineCap = "round"), g.beginPath();
  for (let i = 0; i < 30; i++) { const w = 9 + 5 * sin(i / 9), v = -2 - i * 2.7; g.moveTo(-w + r() * 5, v + r() * 4), g.lineTo(w + r() * 5, v + r() * 6); }
  for (let i = 0; i < 3; i++) g.moveTo(6 + r(), -96 + r() * 2), g.ellipse(r(), -93 + r(), 6 + r() * 1.5, 8.5 + r() * 1.5, r() * 0.3, 0, TAU);
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) g.moveTo(k * 13 + r() * 2, -74 + r() * 4), g.lineTo(k * 17 + r() * 3, -34 + r() * 5);
  g.stroke(), (g.fillStyle = "#0a0808"), g.beginPath(), g.ellipse(-2.4, -94, 1.7, 2.3, 0, 0, TAU), g.ellipse(2.4, -94, 1.7, 2.3, 0, 0, TAU), g.fill(), g.restore();
}
