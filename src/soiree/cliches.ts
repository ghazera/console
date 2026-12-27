// Souvenir pictures, like the ones they sell under the big dipper: taken at the worst moment, and shown with love.
import type { Jeu, Qui } from "./jeu";
import { DEUX } from "./jeu";
import { son } from "./outils";
import { back, box, clamp, write, type G } from "./pinceau";
import type { Reponse } from "./vues";

export interface Cliche {
  i: Qui;
  img: HTMLImageElement;
  url: string;
  /** Where it was taken, and who else is on it. */
  ou: string;
  qui: number;
}
/** Those of this evening; nowhere else than on this wall. */
export const ALBUM: Cliche[] = [];
export class Photographe {
  private j: Jeu;
  private ou: string;
  private bits: string[][] = [[], []];
  private n = [0, 0];
  private dernier = [-9, -9];
  readonly recus: (Cliche | null)[] = [null, null];
  qui = 0;
  constructor(j: Jeu, ou: string) {
    (this.j = j), (this.ou = ou);
  }
  /** The next answer of this telephone holds a picture. */
  prend(i: Qui) {
    const { j } = this;
    if (j.temps - this.dernier[i] < 1.2) return;
    this.dernier[i] = j.temps, j.change(i, { cliche: ++this.n[i] }), j.sono.jouer("photo", { vol: 0.5, ...son(i) });
  }
  lit(i: Qui, r: Reponse) {
    if (r.r !== "photo" || typeof r.d !== "string" || !(r.sur >= 1 && r.sur <= 8) || !(r.k >= 0 && r.k < r.sur) || r.d.length > 50000) return;
    if (!r.k) this.bits[i] = [];
    this.bits[i][r.k] = r.d;
    if (this.bits[i].filter((x) => x !== undefined).length < r.sur) return;
    const url = this.bits[i].join("");
    this.bits[i] = [];
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) return;
    const img = new Image(), c = { i, img, url, ou: this.ou, qui: this.qui };
    img.onload = () => {
      this.recus[i] = c;
      const l = ALBUM.findIndex((x) => x.i === i && x.ou === c.ou);
      if (l >= 0) ALBUM[l] = c;
      else ALBUM.push(c);
      if (ALBUM.length > 12) ALBUM.shift();
    };
    img.src = url;
  }
}
/** On thick paper, a little crooked. `devant`: what is drawn over the picture, in a square of 100 by 125. */
export function tirage(g: G, c: Cliche, x: number, y: number, h: number, a: number, u: number, legende: string, devant?: (g: G) => void) {
  const k = back(clamp(u * 2.2)), w = h * 0.8;
  if (k <= 0) return;
  g.save(), g.translate(x, y), g.rotate(a + (1 - k) * 0.5), g.scale(k, k);
  g.fillStyle = "rgba(0,0,0,.45)", box(g, -w / 2 - 14 + 6, -h / 2 - 14 + 12, w + 28, h + 84, 10), g.fill(), (g.fillStyle = "#fffaf0"), box(g, -w / 2 - 14, -h / 2 - 14, w + 28, h + 84, 10), g.fill();
  g.save(), g.beginPath(), g.rect(-w / 2, -h / 2, w, h), g.clip();
  const { width: iw, height: ih } = c.img, z = Math.max(w / iw, h / ih);
  g.drawImage(c.img, (-iw * z) / 2, (-ih * z) / 2, iw * z, ih * z);
  g.save(), g.translate(-w / 2, -h / 2), g.scale(w / 100, h / 125), devant?.(g), g.restore();
  const f = clamp(1 - u * 1.3);
  if (f > 0) (g.fillStyle = `rgba(255,255,255,${f})`), g.fillRect(-w / 2, -h / 2, w, h);
  g.restore();
  write(g, legende, 0, h / 2 + 34, { size: h * 0.085, w: w * 1.02, rows: 1, color: "#3a1a34" });
  g.restore();
}
/** Up to two of them, side by side, for a moment. True if there was anything to see. */
export async function expose(j: Jeu, p: Photographe, legendes: readonly [string, string], devant?: (g: G, i: Qui) => void, fond = "#1a0c1e") {
  await j.jusqua(() => DEUX.every((i) => p.recus[i]), 1.6);
  const l = DEUX.filter((i) => p.recus[i]);
  if (!l.length) return false;
  j.tableau((g, u) => {
    g.fillStyle = fond, g.fillRect(0, 0, 1600, 900);
    l.forEach((i, k) => tirage(g, p.recus[i]!, l.length < 2 ? 800 : k ? 1130 : 470, 420, 560, k ? 0.04 : -0.05, u - k * 0.45, legendes[i], devant && ((h) => devant(h, i))));
  });
  j.seuls = true;
  return true;
}
