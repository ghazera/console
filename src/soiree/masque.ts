// Marcel's face, made of rubber: eight places to pull, the same on the wall and on the telephones.
import { back, clamp, cos, disc, hypot, lerp, max, PI, pick, random, shuffle, sin, type G } from "./pinceau";

/** Where each handle rests, in a face about 200 high. The first four are the upper half. */
export const POIGNEES: readonly [number, number][] = [[-34, -122], [-30, -40], [30, -46], [2, -88], [98, 34], [14, 42], [-66, 8], [8, 84]];
export const NOMS_POIGNEES = ["la houppe", "un œil", "l’autre œil", "les sourcils", "le bec", "le sourire", "la joue", "le menton"];
/** How far one may pull. */
export const PORTEE = 46;
export const HAUTE = [0, 1, 2, 3], BASSE = [4, 5, 6, 7];
/** Sixteen numbers, -1..1: x and y for each handle. */
export type Forme = number[];
export const neutre = (): Forme => Array(16).fill(0);
/** No further than its string allows. */
export function borne(x: number, y: number): [number, number] {
  const d = hypot(x, y), k = d > 1 ? 1 / d : 1;
  return [x * k, y * k];
}
export function modele(): Forme {
  const f: Forme = [], doux = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2);
  for (let i = 0; i < 8; i++) {
    const a = random() * PI * 2, q = doux.includes(i) ? 0.35 : lerp(0.66, 1, random());
    f.push(cos(a) * q, sin(a) * q);
  }
  // A beak that points up is worth more than one that is only longer.
  if (Math.abs(f[9]) < 0.4) [f[8], f[9]] = borne(f[8] * 0.6, pick([-1, 1]) * 0.7);
  return f;
}
/** 0..1: how much one looks like the other. */
export function ressemble(a: Forme, b: Forme): number {
  let s = 0;
  for (let i = 0; i < 8; i++) s += clamp(1.08 - hypot(a[i * 2] - b[i * 2], a[i * 2 + 1] - b[i * 2 + 1]) / 1.15);
  return s / 8;
}
/** A closed line that goes through every point, softly. */
function fermee(g: G, p: [number, number][]) {
  const n = p.length;
  g.beginPath();
  g.moveTo(...p[0]);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]], k = 0.19;
    g.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]);
  }
  g.closePath();
}
const ROSE = "#ff7d9f", VIF = "#ff5480", PALE = "#ffc2cf", OMBRE = "#d8406f", ENCRE = "#2b1230";
/** The face around 0, 0: from -140 to 130 high. `gris`: only a plan of it. */
export function masque(g: G, f: Forme, t: number, cligne = true) {
  const at = (i: number): [number, number] => [POIGNEES[i][0] + f[i * 2] * PORTEE, POIGNEES[i][1] + f[i * 2 + 1] * PORTEE], [houppe, og, od, sourcils, bec, coin, joue, menton] = [0, 1, 2, 3, 4, 5, 6, 7].map(at);
  g.save();
  g.lineCap = g.lineJoin = "round";
  // Neck, bow tie.
  g.strokeStyle = OMBRE;
  g.lineWidth = 62;
  g.beginPath();
  g.moveTo(-20, 30);
  g.quadraticCurveTo(-30, 90, -14, 150);
  g.stroke();
  g.strokeStyle = ROSE;
  g.lineWidth = 50;
  g.stroke();
  // Hair: four feathers that all go to the same place.
  for (let i = 0; i < 4; i++) {
    const bx = -30 + i * 15, x = houppe[0] + (i - 1.5) * 20, y = houppe[1] + (i % 2) * 14 + 3 * sin(t * 2.4 + i);
    g.fillStyle = i % 2 ? OMBRE : VIF;
    g.beginPath();
    g.moveTo(bx - 10, -56);
    g.quadraticCurveTo(lerp(bx, x, 0.5) - 20, lerp(-56, y, 0.55), x, y);
    g.quadraticCurveTo(lerp(bx, x, 0.5) + 16, lerp(-56, y, 0.5), bx + 11, -54);
    g.fill();
  }
  // The skull follows the eyes a little: skin is only so long.
  const tire = (p: [number, number], i: number, k: number): [number, number] => [p[0] + f[i * 2] * PORTEE * k, p[1] + f[i * 2 + 1] * PORTEE * k];
  g.fillStyle = ROSE;
  fermee(g, [tire([-6, -76], 3, 0.3), tire([42, -62], 2, 0.4), [62, -14], [48, 34], [menton[0] + 26, menton[1] - 16], menton, [menton[0] - 34, menton[1] - 20], [joue[0] + 8, joue[1] + 30], joue, tire([-52, -48], 1, 0.4)]);
  g.fill();
  g.globalAlpha = 0.55;
  g.fillStyle = "#ff3d6e";
  disc(g, joue[0] + 34, joue[1] + 26, 19, 13);
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = PALE;
  disc(g, joue[0] + 14, joue[1] - 14, 6, 12, 0.3);
  g.fill();
  // Beak: it bends towards its tip, and hangs from the smile.
  const nx = bec[0] - 34, ny = bec[1], pli = (k: number) => lerp(-4, ny, k);
  g.fillStyle = "#e9b98f";
  g.beginPath();
  g.moveTo(26, 16);
  g.quadraticCurveTo(lerp(26, nx, 0.6), pli(0.5) + 34, bec[0] - 10, bec[1] + 13);
  g.quadraticCurveTo(lerp(coin[0], nx, 0.5), max(coin[1], pli(0.6)) + 40, coin[0], coin[1]);
  g.closePath();
  g.fill();
  g.fillStyle = "#ffe3c4";
  g.beginPath();
  g.moveTo(30, -30);
  g.bezierCurveTo(58, -36, nx + 14, ny - 52, bec[0], bec[1]);
  g.bezierCurveTo(bec[0] + 3, bec[1] + 15, bec[0] - 13, bec[1] + 15, bec[0] - 19, bec[1] + 2);
  g.bezierCurveTo(nx, pli(0.7) + 2, 56, 22, 24, 22);
  g.closePath();
  g.fill();
  g.fillStyle = ENCRE;
  g.beginPath();
  g.moveTo(bec[0] - 25, bec[1] - 33);
  g.quadraticCurveTo(bec[0] - 4, bec[1] - 19, bec[0], bec[1]);
  g.bezierCurveTo(bec[0] + 3, bec[1] + 15, bec[0] - 13, bec[1] + 15, bec[0] - 19, bec[1] + 2);
  g.quadraticCurveTo(bec[0] - 26, bec[1] - 8, bec[0] - 38, bec[1] - 12);
  g.quadraticCurveTo(bec[0] - 26, bec[1] - 20, bec[0] - 25, bec[1] - 33);
  g.fill();
  g.strokeStyle = "rgba(43,18,48,.7)";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(34, 20);
  g.quadraticCurveTo(lerp(34, coin[0], 0.4), lerp(20, coin[1], 0.9), coin[0], coin[1]);
  g.stroke();
  g.fillStyle = "rgba(43,18,48,.5)";
  disc(g, lerp(40, nx, 0.35), lerp(-14, ny - 26, 0.3), 4, 2.8, 0.5);
  g.fill();
  // Eyes, each in the state one left it in.
  const shut = cligne && (t * 0.33) % 1 > 0.965;
  ([[og, 1, 23], [od, 2, 27]] as const).forEach(([e, i, r]) => {
    const [rx, ry] = POIGNEES[i], d = hypot(e[0] - rx, e[1] - ry);
    g.strokeStyle = OMBRE;
    g.lineWidth = r * 2 + 9;
    g.beginPath();
    g.moveTo(lerp(e[0], rx, 0.4), lerp(e[1], ry, 0.4));
    g.lineTo(...e);
    g.stroke();
    g.fillStyle = "#fffaf4";
    disc(g, e[0], e[1], r + d * 0.05);
    g.fill();
    g.fillStyle = ENCRE;
    disc(g, e[0] + 4 + 2 * sin(t * 0.9), e[1] + 2, r * 0.45);
    g.fill();
    g.fillStyle = "#fff";
    disc(g, e[0] + 8 + 2 * sin(t * 0.9), e[1] - 4, r * 0.15);
    g.fill();
    if (shut) (g.fillStyle = "#e85f88"), disc(g, e[0], e[1], r + 2), g.fill();
    // Its brow.
    const k = i === 1 ? -1 : 1, bx = sourcils[0] + k * 34, by = sourcils[1] + k * f[6] * 15;
    g.strokeStyle = "#a3204d";
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(bx - 18, by + 5 + k * f[6] * -9);
    g.quadraticCurveTo(bx, by - 9, bx + 18, by + 5 + k * f[6] * 9);
    g.stroke();
  });
  g.fillStyle = "#1fb5a8";
  for (const d of [-1, 1]) g.beginPath(), g.moveTo(-14, 138), g.lineTo(-14 + d * 34, 120), g.lineTo(-14 + d * 34, 156), g.fill();
  g.fillStyle = "#127f78";
  disc(g, -14, 138, 9);
  g.fill();
  g.restore();
}
/** A place to take hold of. */
export function poignee(g: G, f: Forme, i: number, t: number, tenu = false, r = 13) {
  const x = POIGNEES[i][0] + f[i * 2] * PORTEE, y = POIGNEES[i][1] + f[i * 2 + 1] * PORTEE, k = tenu ? 1.35 : 1 + 0.1 * sin(t * 5 + i);
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(43,18,48,.35)";
  disc(g, 1, 2, r * k * 1.25);
  g.fill();
  g.fillStyle = i < 4 ? "#ffd23f" : "#5cc9ff";
  disc(g, 0, 0, r * k * 1.15);
  g.fill();
  g.fillStyle = "#2b1230";
  for (let q = 0; q < 4; q++) {
    g.rotate(PI / 2);
    g.beginPath();
    g.moveTo(0, -r * 0.92 * k);
    g.lineTo(r * 0.34 * k, -r * 0.42 * k);
    g.lineTo(-r * 0.34 * k, -r * 0.42 * k);
    g.fill();
  }
  g.restore();
}
/** A frame of gold, for a face that deserves it. */
export function cadre(g: G, x: number, y: number, w: number, h: number, u: number, fond: string, draw: () => void) {
  const k = back(u * 2.4);
  if (k <= 0) return;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = "rgba(0,0,0,.35)";
  g.fillRect(-w / 2 - 14, -h / 2 - 8, w + 44, h + 44);
  g.fillStyle = "#c98f2a";
  g.fillRect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44);
  g.fillStyle = "#ffd76a";
  g.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32);
  g.fillStyle = "#a8701a";
  g.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10);
  g.fillStyle = fond;
  g.fillRect(-w / 2, -h / 2, w, h);
  g.beginPath();
  g.rect(-w / 2, -h / 2, w, h);
  g.clip();
  draw();
  g.restore();
}
