// What is at stake: sips, puffs, and now and then a number that multiplies them.
import { box, clamp, cos, disc, lerp, max, min, pick, random, shuffle, sin, write, type G } from "./pinceau";
import type { Mode } from "./textes";

/** How many, and how many times. */
export type Mise = [n: number, fois: number];
/** Never more than that at once, whatever the dice say. */
export const PLAFOND: Record<Mode, number> = { verre: 6, nuage: 3, eau: 6 };
export const vaut = ([n, fois]: Mise) => n * fois;
export const but = (l: Mise[]) => Math.ceil(l.reduce((s, m) => s + vaut(m), 0) * 0.6);
export const unite = (mode: Mode, n: number) => (mode === "nuage" ? "taffe" : "gorgée") + (n > 1 ? "s" : "");
/** Twice as much, or as near as the ceiling allows; nothing if it is already there. */
export function double(m: Mise | undefined, mode: Mode): Mise | null {
  if (!m) return null;
  const but = min(PLAFOND[mode], vaut(m) * 2), all: Mise[] = [];
  for (const fois of [2, 3]) for (let n = 1; n * fois <= but; n++) if (n * fois > vaut(m)) all.push([n, fois]);
  return all.sort((a, b) => vaut(b) - vaut(a) || a[1] - b[1])[0] ?? null;
}
/** One for each round. The first is small, the last counts double, and one of the others at least does too. */
export function tireMises(mode: Mode, combien: number): Mise[] {
  const base = mode === "nuage" ? [1, 1, 2] : [1, 2, 2, 3], juste = (n: number, fois: number): Mise => [max(1, min(n, Math.floor(PLAFOND[mode] / fois))), fois];
  const l = Array.from({ length: combien }, (_, i) => {
    const x = random(), fois = !i ? 1 : i === combien - 1 ? 2 : x < 0.07 ? 3 : x < 0.29 ? 2 : 1;
    return juste(i ? pick(base) : min(2, pick(base)), fois);
  });
  const milieu = l.map((_, i) => i).slice(1, -1);
  if (milieu.length && !milieu.some((i) => l[i][1] > 1)) {
    const i = shuffle(milieu)[0];
    l[i] = juste(l[i][0], 2);
  }
  return l;
}
/** Rolled, and burning: `u` is what is left of it. */
export function joint(g: G, x: number, y: number, l: number, u: number, t: number, turn = -0.42, tire = 0) {
  const a = lerp(0.2, 1, clamp(u)) * l, w = l * 0.075;
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.translate(-l / 2, 0);
  g.fillStyle = "#d9a45b";
  box(g, 0, -w * 0.72, l * 0.2, w * 1.44, w * 0.4);
  g.fill();
  g.fillStyle = "#fbf6ea";
  g.beginPath();
  g.moveTo(l * 0.17, -w * 0.74);
  g.lineTo(a, -w * 1.15);
  g.lineTo(a, w * 1.15);
  g.lineTo(l * 0.17, w * 0.74);
  g.fill();
  g.strokeStyle = "rgba(120,100,70,.28)";
  g.lineWidth = max(1, w * 0.12);
  g.beginPath();
  for (let q = 0.24 * l; q < a - w; q += w * 1.5) g.moveTo(q, -w * 0.8), g.lineTo(q + w * 0.8, w * 0.8);
  g.stroke();
  const chaud = 0.5 + 0.5 * tire + 0.12 * sin(t * 7);
  g.fillStyle = `rgba(255,140,50,${0.4 * chaud})`;
  disc(g, a + w * 0.2, 0, w * (2 + 1.4 * tire));
  g.fill();
  g.fillStyle = "#6b6468";
  box(g, a - w * 0.3, -w * 1.12, w * 0.9, w * 2.24, w * 0.4);
  g.fill();
  g.fillStyle = tire > 0.3 ? "#ffd23f" : "#ff6a2b";
  disc(g, a + w * 0.55, 0, w * 0.55, w * 0.95);
  g.fill();
  g.restore();
  // Smoke goes up, whichever way it is held.
  const bx = x + cos(turn) * (a - l / 2 + w), by = y + sin(turn) * (a - l / 2 + w);
  for (let i = 0; i < 7; i++) {
    const v = (t * 0.32 + i / 7) % 1;
    g.fillStyle = `rgba(233,255,246,${0.26 * (1 - v)})`;
    disc(g, bx + sin(v * 7 + i) * l * 0.05 * (1 + v), by - v * l * 0.55, w * (0.5 + v * 1.7));
    g.fill();
  }
}
/** A glass, `u` full. */
export function gobelet(g: G, x: number, y: number, h: number, u: number, t: number, color: string, agite = 0) {
  const w = h * 0.4, bas = w * 0.74, a = lerp(h * 0.42, -h * 0.34, clamp(u)), side = (q: number) => lerp(w, bas, clamp((q + h / 2) / h));
  g.save();
  g.translate(x, y);
  g.rotate(agite * 0.05 * sin(t * 22));
  g.fillStyle = "rgba(255,255,255,.2)";
  g.beginPath();
  for (const [p, q] of [[-w, -h / 2], [w, -h / 2], [bas, h / 2], [-bas, h / 2]]) g.lineTo(p, q);
  g.fill();
  if (u > 0.01) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const s = side(a) * 0.9;
      g.lineTo(lerp(-s, s, i / 12), a + h * (0.012 + 0.03 * agite) * sin(i * 0.9 + t * 5));
    }
    g.lineTo(bas * 0.88, h * 0.44);
    g.lineTo(-bas * 0.88, h * 0.44);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 7; i++) {
      const v = (t * (0.25 + (i % 3) * 0.08) + i * 0.37) % 1, q = lerp(h * 0.4, a, v);
      if (q > a + 3) disc(g, (((i * 53) % 100) / 100 - 0.5) * bas * 1.4, q, h * 0.012 * (1 + (i % 3) * 0.5)), g.fill();
    }
    if (u > 0.3) {
      g.fillStyle = "rgba(255,255,255,.34)";
      for (const k of [-1, 1]) {
        g.save();
        g.translate(k * w * 0.36, a + h * 0.07 + 2 * sin(t * 2 + k));
        g.rotate(k * 0.3 + 0.05 * sin(t * 1.7 + k));
        box(g, -h * 0.075, -h * 0.075, h * 0.15, h * 0.15, h * 0.03);
        g.fill();
        g.restore();
      }
    }
  }
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.lineWidth = max(2, h * 0.018);
  g.beginPath();
  g.moveTo(-w, -h / 2);
  g.lineTo(-bas, h / 2);
  g.lineTo(bas, h / 2);
  g.lineTo(w, -h / 2);
  g.stroke();
  g.fillStyle = "rgba(255,255,255,.4)";
  g.beginPath();
  for (const [p, q] of [[-w * 0.82, -h * 0.42], [-w * 0.68, -h * 0.42], [-bas * 0.68, h * 0.36], [-bas * 0.82, h * 0.36]]) g.lineTo(p, q);
  g.fill();
  g.restore();
}
/** At Marcel's feet: his bottle, his carafe, or what he rolled. The number is what he has had. */
export function reserve(g: G, mode: Mode, x: number, y: number, u: number, n: number, t: number) {
  if (mode === "nuage") {
    joint(g, x + 14, y - 74, 190, u, t, -1.12);
    g.fillStyle = "#1f7d5c";
    disc(g, x, y - 4, 62, 20);
    g.fill();
    g.fillStyle = "#2ea57a";
    disc(g, x, y - 9, 60, 17);
    g.fill();
    write(g, String(n), x, y - 7, { size: 42, color: "#fff6e2", shade: "rgba(0,0,0,.45)" });
    return;
  }
  const eau = mode === "eau", w = eau ? 46 : 36, h = 172, cou = eau ? 26 : 14, forme = (m: number) => {
    g.beginPath();
    g.moveTo(x - cou + m, y - h + m);
    g.lineTo(x + cou - m, y - h + m);
    g.lineTo(x + cou - m, y - h * 0.72);
    g.quadraticCurveTo(x + w - m, y - h * 0.62, x + w - m, y - h * 0.46);
    g.lineTo(x + w - m, y - 8);
    g.quadraticCurveTo(x + w - m, y - m, x + w - 10, y - m);
    g.lineTo(x - w + 10, y - m);
    g.quadraticCurveTo(x - w + m, y - m, x - w + m, y - 8);
    g.lineTo(x - w + m, y - h * 0.46);
    g.quadraticCurveTo(x - w + m, y - h * 0.62, x - cou + m, y - h * 0.72);
    g.closePath();
  };
  g.fillStyle = "rgba(0,0,0,.3)";
  disc(g, x, y + 2, w + 12, 8);
  g.fill();
  forme(0);
  g.fillStyle = eau ? "rgba(200,240,255,.3)" : "rgba(60,140,90,.55)";
  g.fill();
  g.save();
  forme(5);
  g.clip();
  g.fillStyle = eau ? "#5cd6ff" : "#ff5d8f";
  const top = lerp(y - 4, y - h * 0.8, clamp(u));
  g.beginPath();
  for (let i = 0; i <= 8; i++) g.lineTo(x - w + (i / 8) * w * 2, top + 2.5 * sin(i * 0.9 + t * 4));
  g.lineTo(x + w, y);
  g.lineTo(x - w, y);
  g.fill();
  g.restore();
  g.fillStyle = "rgba(255,255,255,.4)";
  box(g, x - w + 8, y - h * 0.44, 7, h * 0.3, 4);
  g.fill();
  g.fillStyle = "#fff6e2";
  box(g, x - w + 1, y - 66, w * 2 - 2, 50, 5);
  g.fill();
  write(g, String(n), x, y - 40, { size: n > 99 ? 34 : 42, color: "#2b1230" });
}
/** « ×2 »: a wheel that turns, then does not. */
export function molette(g: G, x: number, y: number, r: number, fois: number, u: number, pose: number, t: number) {
  const fini = u >= pose, v = fini ? fois : 1 + (Math.floor((1 - (1 - clamp(u / pose)) ** 2) * 14) % 3), k = fini ? 1 + 0.5 * Math.exp(-(u - pose) * 5) * cos((u - pose) * 16) : 0.86;
  g.save();
  g.translate(x, y);
  if (fini) {
    g.save();
    g.rotate(t * 0.7);
    g.fillStyle = "rgba(255,215,80,.32)";
    for (let i = 0; i < 12; i++) {
      g.rotate(Math.PI / 6);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-r * 0.24, -r * 1.75);
      g.lineTo(r * 0.24, -r * 1.75);
      g.fill();
    }
    g.restore();
  }
  g.rotate(fini ? 0.1 * sin(t * 3) : 0);
  g.scale(k, k);
  g.fillStyle = "rgba(0,0,0,.35)";
  disc(g, 4, 9, r);
  g.fill();
  g.fillStyle = fini ? "#ff3b4e" : "#3b1c5a";
  g.beginPath();
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2, q = r * (i % 2 ? 0.9 : 1.04);
    g.lineTo(cos(a) * q, sin(a) * q);
  }
  g.fill();
  write(g, `×${v}`, 0, 3, { size: r * 1.02, color: "#ffe36b", shade: "rgba(0,0,0,.35)" });
  g.restore();
}
