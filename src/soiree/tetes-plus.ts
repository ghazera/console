// Ten more heads. Each one draws its own skull, then says where the eyes and the mouth go.
import { cos, PI, sin, type G } from "./pinceau";
import type { Tete } from "./mots-tetes";

export interface Trait {
  ey: number;
  gap: number;
  er: number;
  my: number;
  /** Half of the mouth. */
  mw?: number;
  /** Teeth, when it laughs or not. */
  dents?: boolean;
}
type Pate = (c: string, ...a: number[]) => void;
interface Pinceaux {
  g: G;
  t: number;
  souffle: number;
  /** An ellipse: colour, centre, radii, tilt. */
  paint: Pate;
  /** A line, or a curve when there are three points: colour, width, points. */
  line: (c: string, w: number, ...p: number[]) => void;
  skin: string;
  dark: string;
  encre: string;
}
/** A closed shape through points; `r` rounds it. */
function forme(g: G, c: string, ...p: number[]) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
}
const COTES = [-1, 1];
export const PLUS: Partial<Record<Tete, (p: Pinceaux) => Trait>> = {
  renard({ g, souffle, paint, skin, dark, encre }) {
    for (const k of COTES) {
      forme(g, skin, k * 14, -44, k * 58, -98 + souffle, k * 72, -18);
      forme(g, dark, k * 44, -80 + souffle, k * 58, -98 + souffle, k * 66, -52);
      forme(g, "#ffd9b8", k * 34, -46, k * 54, -72 + souffle, k * 60, -34);
    }
    paint(skin, 0, 100, 64, 44);
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(-74, -14), g.bezierCurveTo(-70, -66, 70, -66, 74, -14), g.bezierCurveTo(62, 30, 26, 44, 0, 66), g.bezierCurveTo(-26, 44, -62, 30, -74, -14), g.fill();
    g.fillStyle = "#fff4e6";
    for (const k of COTES) g.beginPath(), g.moveTo(k * 74, -14), g.bezierCurveTo(k * 40, -4, k * 14, 14, 0, 26), g.lineTo(0, 66), g.bezierCurveTo(k * 26, 44, k * 62, 30, k * 74, -14), g.fill();
    paint(encre, 0, 30, 11, 8);
    return { ey: -14, gap: 27, er: 8, my: 45, mw: 11 };
  },
  grenouille({ g, souffle, paint, skin, dark }) {
    paint(skin, 0, 96, 66, 46);
    for (const k of COTES) paint(skin, k * 37, -42 + souffle, 30, 30), paint(dark, k * 37, -38 + souffle, 25, 25), paint("#fff", k * 37, -42 + souffle, 21, 21);
    paint(skin, 0, 8, 80, 50);
    g.globalAlpha = 0.55;
    paint("#d9f29a", 0, 38, 56, 22);
    g.globalAlpha = 1;
    for (const k of COTES) paint(dark, k * 7, 2, 2.6, 2.6), paint("#ff9fb8", k * 58, 14, 12, 8);
    return { ey: -42, gap: 37, er: 10, my: 26, mw: 32 };
  },
  manchot({ g, souffle, paint, skin, dark }) {
    paint(skin, 0, 0, 68, 72);
    paint(skin, 0, 98, 78, 60);
    paint("#fff", 0, 104, 50, 52);
    for (const k of COTES) paint("#fff", k * 24, -8, 32, 34), paint("#ffb648", k * 60, 36, 9, 18, k * 0.4);
    paint("#fff", 0, 22, 44, 32);
    forme(g, "#ff9f1c", -19, 14, 0, 6, 19, 14, 0, 38 + souffle);
    forme(g, "#e07d00", -19, 14, 19, 14, 0, 24);
    // A bow tie: always dressed.
    forme(g, dark, 0, 72, -24, 60, -24, 86), forme(g, dark, 0, 72, 24, 60, 24, 86), paint("#ff5d8f", 0, 73, 7, 7);
    return { ey: -12, gap: 25, er: 9, my: 1e4 };
  },
  cochon({ g, souffle, paint, skin, dark }) {
    paint(skin, 0, 100, 74, 50);
    for (const k of COTES) forme(g, dark, k * 20, -52, k * 74, -74 + souffle * 2, k * 62, -16), forme(g, skin, k * 22, -48, k * 66, -66 + souffle * 2, k * 56, -26);
    paint(skin, 0, 2, 72, 64);
    paint("#ffc1cd", 0, 20, 34, 24);
    for (const k of COTES) paint(dark, k * 12, 20, 6, 10), paint("#ff8ba3", k * 50, 18, 13, 9);
    return { ey: -18, gap: 29, er: 9, my: 50, mw: 14 };
  },
  panda({ g, souffle, paint, skin, dark, encre }) {
    for (const k of COTES) paint(dark, k * 52, -52 + souffle, 25, 25);
    paint(dark, 0, 104, 80, 48);
    paint(skin, 0, 2, 76, 68);
    for (const k of COTES) paint(dark, k * 30, -8, 20, 26, k * 0.5), paint("#fff", k * 27, -10, 13, 13);
    paint(encre, 0, 20, 12, 8);
    g.globalAlpha = 0.5;
    for (const k of COTES) paint("#ffb3c1", k * 52, 24, 12, 8);
    g.globalAlpha = 1;
    return { ey: -10, gap: 27, er: 8, my: 36, mw: 12 };
  },
  licorne({ g, t, souffle, paint, line, skin, dark }) {
    const arc = ["#ff5d8f", "#ff9f1c", "#ffd23f", "#4fd1a5", "#5b8cff", "#a56bff"];
    arc.forEach((c, i) => line(c, 13, 26 + i * 4, -62 + i * 6, 70 + i * 5 + sin(t * 2.2 + i) * 5, -34 + i * 15, 58 + i * 3 + cos(t * 2.2 + i) * 5, 34 + i * 16));
    for (const k of COTES) forme(g, skin, k * 22, -48, k * 46, -84 + souffle, k * 54, -36), forme(g, "#ffc7e2", k * 30, -48, k * 44, -72 + souffle, k * 48, -42);
    paint(skin, 0, 100, 54, 50);
    paint(skin, 0, -8, 52, 54);
    paint(skin, 0, 34, 38, 34);
    paint("#ffd9ea", 0, 44, 32, 21);
    for (const k of COTES) paint(dark, k * 12, 38, 4, 5);
    forme(g, "#ffc531", -12, -54, 0, -112, 12, -54);
    for (let i = 0; i < 3; i++) line("#e79a00", 3.5, -9 + i * 2.4, -62 - i * 14, 9 - i * 2.4, -68 - i * 14);
    arc.slice(0, 4).forEach((c, i) => line(c, 10, -4 + i * 5, -58, -26 + i * 9, -48 + souffle, -24 + i * 13, -30));
    return { ey: -12, gap: 28, er: 10, my: 52, mw: 11 };
  },
  requin({ g, souffle, paint, line, skin, dark }) {
    forme(g, dark, -22, -52, 8, -104 + souffle, 26, -50);
    for (const k of COTES) forme(g, dark, k * 50, 62, k * 104, 84 + souffle * 3, k * 54, 104);
    paint(skin, 0, 100, 62, 50);
    paint(skin, 0, -4, 66, 66);
    g.fillStyle = "#eef4f8";
    g.beginPath();
    g.moveTo(-64, 12), g.quadraticCurveTo(0, -12, 64, 12), g.bezierCurveTo(60, 72, -60, 72, -64, 12), g.fill();
    paint("#eef4f8", 0, 110, 42, 44);
    for (const k of COTES) for (let i = 0; i < 3; i++) line(dark, 4, k * (50 + i * 1), 66 + i * 11, k * 41, 72 + i * 11);
    return { ey: -18, gap: 31, er: 9, my: 24, mw: 34, dents: true };
  },
  paresseux({ souffle, paint, line, skin, dark, encre }) {
    paint(skin, 0, 102, 76, 50);
    paint(skin, 0, 0, 76, 68);
    paint("#ecdcc0", 0, 10, 60, 50);
    // It could not be bothered to cut its hair.
    for (let i = 0; i < 7; i++) line(skin, 13, -48 + i * 16, -58, -52 + i * 17, -44 + souffle, -44 + i * 14, -34 + (i % 2) * 6);
    for (const k of COTES) paint(dark, k * 34, 2, 25, 12, k * 0.42), paint("#fff", k * 27, -4, 11, 11);
    paint(encre, 0, 20, 14, 9);
    return { ey: -4, gap: 27, er: 7, my: 36, mw: 22 };
  },
  raton({ souffle, paint, line, skin, dark, encre }) {
    for (const k of COTES) paint(dark, k * 50, -52 + souffle, 21, 24), paint("#e9e6ee", k * 50, -50 + souffle, 11, 14);
    paint(skin, 0, 102, 74, 48);
    paint(skin, 0, 0, 74, 62);
    for (const k of COTES) paint("#f4f1f8", k * 34, -28, 28, 12, k * 0.35), paint(dark, k * 34, -6, 32, 19, k * 0.3), paint("#fff", k * 27, -8, 13, 13);
    paint("#f4f1f8", 0, 30, 32, 24);
    line(dark, 11, 0, -54, 0, -14);
    paint(encre, 0, 20, 12, 9);
    for (const k of COTES) line("rgba(43,18,48,.45)", 2.5, k * 24, 32, k * 66, 28 + souffle * 2);
    return { ey: -8, gap: 27, er: 8, my: 38, mw: 12 };
  },
  lama({ g, souffle, paint, skin, dark, encre }) {
    for (const k of COTES) paint(skin, k * 44, -58 + souffle, 13, 34, k * 0.5), paint("#e9b7a4", k * 44, -56 + souffle, 6, 22, k * 0.5);
    paint(skin, 0, 104, 46, 56);
    paint(skin, 0, 0, 50, 58);
    for (let i = 0; i < 7; i++) paint(i % 2 ? "#fff6ea" : skin, -36 + i * 12, -50 - 12 * sin((i / 6) * PI) + (i % 2) * souffle, 16, 16);
    paint("#fff6ea", 0, 32, 34, 28);
    paint(encre, 0, 20, 10, 6);
    // The lashes of somebody who looks down on you.
    for (const k of COTES) for (let i = 0; i < 3; i++) forme(g, encre, k * (30 + i * 5), -20 + i * 2, k * (38 + i * 7), -30 + i * 5, k * (34 + i * 5), -16 + i * 2);
    paint(dark, 0, 29, 1.6, 7);
    return { ey: -12, gap: 28, er: 9, my: 42, mw: 13 };
  },
};
