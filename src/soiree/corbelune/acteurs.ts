// The guests, close up. Each gesture is a sheet of pictures, taken out when it is played and put away after.
import { el } from "./dom.ts";
import { image } from "./images.ts";
import { reprend } from "./vue.ts";
export type Jeu = "attente" | "suppose" | "accuse" | "surprise" | "coupable";
const N: Record<Jeu, number> = { attente: 8, suppose: 10, accuse: 12, surprise: 8, coupable: 12 }, RYTHME: Record<Jeu, number> = { attente: 5, suppose: 13, accuse: 15, surprise: 14, coupable: 11 };
const blobs = new Map<string, Promise<Blob>>();
const blob = (n: string) => { let p = blobs.get(n); if (!p) blobs.set(n, (p = reprend(image(n)))); return p; };
/** Fetched ahead: what is about to be seen. */
export const prevoit = (...l: string[]) => l.forEach((n) => void blob(n).catch(() => blobs.delete(n)));
abstract class Feuille {
  readonly canvas: HTMLCanvasElement; protected g: CanvasRenderingContext2D; protected b: ImageBitmap | null = null; private no = 0; private h = 0; private i = 0;
  constructor(cl: string, w: number, h: number, k = 1) { (this.canvas = el("canvas", { class: cl })), (this.canvas.width = w * k), (this.canvas.height = h * k), (this.g = this.canvas.getContext("2d")!); }
  protected async montre(nom: string, n: number, cols: number, vite: number, boucle: boolean): Promise<void> {
    const no = ++this.no, { width: w, height: h } = this.canvas, lignes = Math.ceil(n / cols), b = await createImageBitmap(await blob(nom), { resizeWidth: w * cols, resizeHeight: h * lignes, resizeQuality: "medium" }); if (no !== this.no) return b.close();
    clearInterval(this.h), this.b?.close(), (this.b = b), (this.i = 0); const pose = () => { this.g.clearRect(0, 0, w, h), this.g.drawImage(b, (this.i % cols) * w, Math.floor(this.i / cols) * h, w, h, 0, 0, w, h); }; pose();
    await new Promise<void>((y) => { this.h = window.setInterval(() => { if (this.i + 1 >= n && !boucle) return clearInterval(this.h), y(); (this.i = (this.i + 1) % n), pose(); }, 1000 / vite); if (boucle) y(); });
  }
  /** Stays as it is. */
  fige() { clearInterval(this.h); }
  ote() { this.no++, clearInterval(this.h), this.b?.close(), (this.b = null), this.g.clearRect(0, 0, this.canvas.width, this.canvas.height); }
}
export class Acteur extends Feuille {
  s = -1;
  /** `k`: how finely it is kept; the far ones need less. */
  constructor(cl = "acteur", k = 1) { super(cl, 480, 600, k); }
  joue(s: number, jeu: Jeu) { this.s = s; return this.montre(`${jeu}-${s}`, N[jeu], 4, RYTHME[jeu], jeu === "attente").catch(() => 0 as unknown as void); }
}
export class Arme extends Feuille { constructor(cl = "arme") { super(cl, 320, 320); } joue(w: number) { return this.montre(`arme-${w}`, 12, 4, 9, true).catch(() => 0 as unknown as void); } }
