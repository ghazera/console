// What one throws from the back of the room.
import { cos, disc, max, PI, sin, type G } from "../pinceau";
import { coeur, rond, trait } from "../traits";

export const JETS = ["tomate", "rose", "bravo", "rire", "prout"] as const;
export const peinsTomate = (g: G) => {
  rond(g, "#b3172b", 41, 43, 32, 30), rond(g, "#ef3340", 39, 40, 31, 28), rond(g, "rgba(255,255,255,.4)", 28, 29, 9, 6, -0.6), (g.lineCap = "round");
  for (let i = 0; i < 5; i++) trait(g, "#2f8f3f", 6, 40, 15, 40 + 15 * cos((i / 5) * 2 * PI - 0.3), 15 + 9 * sin((i / 5) * 2 * PI - 0.3));
}, peinsTache = (g: G) => {
  for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * PI, d = 38 + 22 * sin(i * 5.3) ** 2; trait(g, "#d8233a", 15 - (i % 3) * 3, 90, 80, 90 + d * cos(a), 80 + d * 0.8 * sin(a)), rond(g, "#d8233a", 90 + (d + 9) * cos(a), 80 + (d + 9) * 0.8 * sin(a), 8 - (i % 4)); }
  rond(g, "#ef3340", 90, 80, 42, 35), rond(g, "#ff6b62", 82, 72, 20, 14);
  for (let i = 0; i < 9; i++) rond(g, "#ffe08a", 90 + 30 * cos(i * 2.4), 80 + 22 * sin(i * 2.4), 4, 2.6, i);
}, peinsRose = (g: G) => {
  g.lineCap = "round", trait(g, "#2f8f3f", 6, 40, 44, 34, 112), rond(g, "#3fae5a", 50, 82, 13, 6, -0.6), rond(g, "#3fae5a", 25, 94, 12, 5, 0.6);
  rond(g, "#c2163e", 40, 32, 25, 23), rond(g, "#ef2f5b", 38, 28, 20, 17), rond(g, "#c2163e", 41, 27, 12, 10), rond(g, "#ff6d8d", 39, 24, 7, 5);
};
/** What is only a noise has a drawing too. */
export function petit(g: G, quoi: number, x: number, y: number, k: number) {
  g.translate(x, y), g.scale(k, k), (g.lineCap = "round");
  if (quoi === 2) for (const s of [-1, 1]) g.save(), g.scale(s, 1), g.rotate(0.35), rond(g, "#ffd9b0", 15, 0, 14, 21, 0.2), [0, 1, 2, 3].forEach((i) => trait(g, "#ffd9b0", 8, 11 + i * 6, -10, 9 + i * 8, -31 + 3 * (i % 3))), g.restore();
  else if (quoi === 3) { rond(g, "#ffd23f", 0, 0, 34); trait(g, "#1d0a22", 5, -20, -8, -12, -14, -5, -8), trait(g, "#1d0a22", 5, 5, -8, 12, -14, 20, -8), (g.fillStyle = "#1d0a22"), g.beginPath(), g.arc(0, 4, 20, 0, PI), g.fill(), rond(g, "#ff5d8f", 0, 17, 9, 6), rond(g, "#8fdcff", -30, 4, 6, 10, 0.5), rond(g, "#8fdcff", 30, 4, 6, 10, -0.5); }
  else { for (let i = 0; i < 5; i++) (g.fillStyle = `rgba(182,224,82,${0.85 - i * 0.1})`), disc(g, 24 * cos(i * 1.4), 16 * sin(i * 2.1), max(8, 24 - i * 3)), g.fill(); coeur(g, 0, 2, 9, "#6f9a1c"); }
}
/** One of them, as big as wanted: for the buttons. */
export function peinsJet(g: G, quoi: number, x: number, y: number, r: number) {
  g.save(), g.translate(x, y);
  if (quoi === 0) g.scale(r / 38, r / 38), g.translate(-40, -40), peinsTomate(g);
  else if (quoi === 1) g.scale(r / 56, r / 56), g.translate(-40, -60), peinsRose(g);
  else petit(g, quoi, 0, 0, r / 36);
  g.restore();
}
