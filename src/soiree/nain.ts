// Patrick. He is two metres ten tall, he is pale, he has always been there. Nobody knows who let him in.
import { image, visage } from "./ombre";
import { clamp, random, sin, smooth, TAU, type G } from "./pinceau";

/** What he does while nobody looks. */
export const POSES = ["droit", "tete", "bras", "main", "dos", "noir"] as const;
export type Pose = (typeof POSES)[number];
const IMAGE: Record<Pose, string> = { droit: "grand", tete: "grand-tete", bras: "grand-bras", main: "grand-main", dos: "grand-dos", noir: "grand-noir" };
/** Everything he may need, to be loaded before he comes. */
export const LUI = [...Object.values(IMAGE), "grand-buste", "grand-buste-a", "grand-buste-o", "grand-buste-ferme", "grand-buste-sourire", "grand-buste-tete", "grand-buste-vrai", "grand-buste-vrai-vide", "grand-buste-noir"];
/** Standing at (x, y), `h` tall. `ombre`: 0..1, how much the dark keeps of him. */
export function nain(g: G, x: number, y: number, h: number, t: number, o: { pose?: Pose; ombre?: number } = {}) {
  const i = image(IMAGE[o.pose ?? "droit"]), n = o.ombre ? image("grand-noir") : null;
  if (!i) return;
  const s = 1 + 0.004 * sin(t * 1.3), w = (h * i.width) / i.height;
  g.save(), g.translate(x, y), (g.fillStyle = "rgba(0,0,0,.5)"), g.beginPath(), g.ellipse(0, -h * 0.006, h * 0.17, h * 0.022, 0, 0, TAU), g.fill(), g.scale(1, s);
  // Against the light first, and then what there is of it.
  if (n) { const v = (h * n.width) / n.height; g.drawImage(n, -v / 2, -h, v, h); }
  if (!n || o.ombre! < 1) (g.globalAlpha *= n ? 1 - o.ombre! : 1), g.drawImage(i, -w / 2, -h, w, h);
  g.restore();
}
/** The others: they look like people. */
const AUTRES = ["odette-vrai", "ferrand-vrai", "ingrid-vrai", "yvon-vrai", "armand-vrai", "grand-buste-vrai"] as const;
export const SPECTRES = AUTRES.length;
export const EUX: string[] = [...AUTRES];
/** A face around (x, y); `bouche`: from 0, calm, to 1, much too near. */
export function spectre(g: G, qui: number, x: number, y: number, r: number, t: number, bouche = 0) {
  const n = AUTRES[qui % SPECTRES];
  visage(g, n, x + (bouche > 0.6 ? (random() - 0.5) * r * 0.05 : 0), y, r * (1 + 0.12 * bouche), { penche: 0.05 * sin(t * 0.8 + qui) + (bouche > 0.6 ? 0.04 * (random() - 0.5) : 0) });
}
/** All at once, right against the wall; then nothing. */
export function surgit(g: G, qui: number, u: number, t: number) {
  if (u < 0) return;
  (g.fillStyle = "#020203"), g.fillRect(0, 0, 1600, 900);
  const k = 0.75 + 0.5 * smooth(u * 5) + u * 0.07, f = clamp((1.15 - u) * 5), n = qui ? AUTRES[qui % SPECTRES] : u % 0.16 < 0.05 ? "grand-buste-vrai" : "grand-buste-vrai-vide";
  if (f > 0) visage(g, n, 800 + (random() - 0.5) * 22, 430 + (random() - 0.5) * 22, 300 * k, { a: f, penche: 0.06 * sin(t * 40) * (u < 0.7 ? 1 : 0.2) });
  if (u < 0.06) (g.fillStyle = "rgba(255,255,255,.7)"), g.fillRect(0, 0, 1600, 900);
}
