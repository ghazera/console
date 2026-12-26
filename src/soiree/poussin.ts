// Marcel's son: he comes out of an egg, he has his father's bow tie, and not one feather on his head.
import { abs, box, clamp, cos, disc, exp, lerp, max, min, PI, sin, type G } from "./pinceau";

export const PRENOMS = ["Kévin", "Micheline", "Jean-Crevette", "Didier", "Croquette", "Gérard", "Titouan", "Bernadette", "Patapouf", "Maurice", "Ludivine", "Marcel Junior"];
export class Poussin {
  nom = "";
  /** 0: an egg. 1: out of it. */
  sorti = 0;
  /** -1..1: it wobbles before it opens. */
  bouge = 0;
  fele = 0;
  x = 108;
  y = 838;
  k = 0.62;
  vers = 108;
  /** Hides his eyes: some things are not for him. */
  cache = false;
  content = 0;
  private yeux = 0;
  private t = Math.random() * 9;
  private pas = 0;
  private saut = 0;
  step(dt: number) {
    this.t += dt;
    const d = this.vers - this.x, go = abs(d) > 2;
    this.x += min(abs(d), 210 * dt) * (d < 0 ? -1 : 1);
    this.pas = go ? this.pas + dt * 13 : lerp(this.pas, Math.round(this.pas / PI) * PI, min(1, dt * 8));
    this.yeux = lerp(this.yeux, this.cache ? 1 : 0, 1 - exp(-dt * 9));
    this.content = max(0, this.content - dt * 0.7);
    this.saut = this.content > 0.05 ? this.saut + dt * 9 : 0;
  }
  draw(g: G) {
    const { t, sorti } = this, f = (c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill()), INK = "#2b1230", hop = abs(sin(this.pas)) * 12 + abs(sin(this.saut)) * 34, blink = (t * 0.41) % 1 > 0.95;
    g.save();
    g.translate(this.x, this.y);
    g.scale(this.k, this.k);
    g.lineCap = g.lineJoin = "round";
    g.fillStyle = "rgba(0,0,0,.3)";
    disc(g, 0, 2, 72, 10);
    g.fill();
    if (sorti < 1) {
      g.save();
      g.rotate(this.bouge * 0.24);
      f("#fff1e6", 0, -88, 70, 90);
      f("rgba(255,255,255,.8)", -24, -124, 14, 22, 0.4);
      for (const [x, y, r] of [[26, -60, 9], [-34, -52, 7], [10, -118, 8], [38, -108, 5]]) f("#ffb3c7", x, y, r);
      if (this.fele > 0) {
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.beginPath();
        for (let i = 0; i < 9 * this.fele; i++) g.lineTo(-66 + i * 16.5, -92 + (i % 2 ? 13 : -9));
        g.stroke();
      }
      // His father's, already.
      g.fillStyle = "#1fb5a8";
      for (const d of [-1, 1]) g.beginPath(), g.moveTo(0, -30), g.lineTo(d * 30, -46), g.lineTo(d * 30, -14), g.fill();
      f("#127f78", 0, -30, 8);
      g.restore();
      g.restore();
      return;
    }
    const y0 = -hop;
    g.strokeStyle = "#f2638a";
    g.lineWidth = 8;
    for (const d of [-1, 1]) {
      const up = max(0, sin(this.pas + (d > 0 ? PI : 0))) * 16;
      g.beginPath();
      g.moveTo(d * 17, -44 + y0);
      g.lineTo(d * 19, -4 - up + (hop > 14 ? y0 * 0.7 : 0));
      g.lineTo(d * 19 + 16, -2 - up + (hop > 14 ? y0 * 0.7 : 0));
      g.stroke();
    }
    g.translate(0, y0);
    g.rotate(sin(t * 1.7) * 0.04);
    // All fluff below, nothing on top.
    for (let i = 0; i < 13; i++) f(i % 2 ? "#ffb3c7" : "#ffc7d6", cos((i / 13) * PI * 2) * 47, -76 + sin((i / 13) * PI * 2) * 36, 20);
    f("#ffc2cf", 0, -78, 56, 44);
    g.save();
    g.translate(0, -158 + sin(t * 2.3) * 3);
    g.rotate(sin(t * 1.1) * 0.08);
    for (let i = 0; i < 7; i++) f("#ffb3c7", -48 + i * 16, 34 + (i % 2) * 6, 15);
    f("#ff9db5", 0, 0, 58, 54);
    f("rgba(255,255,255,.75)", -20, -34, 19, 9, -0.45);
    const s = max(0, sin(t * 1.9)) ** 8;
    if (s > 0.02) {
      g.fillStyle = "#fff";
      g.beginPath();
      for (let i = 0; i < 8; i++) g.lineTo(-22 + cos((i * PI) / 4) * (i % 2 ? 5 : 26) * s, -38 + sin((i * PI) / 4) * (i % 2 ? 5 : 26) * s);
      g.fill();
    }
    for (const d of [-1, 1]) {
      f("#fff", d * 21, -2, 18, blink ? 2 : 20);
      if (!blink) f(INK, d * 21 + 5, 1, 9, 11), f("#fff", d * 21 + 8, -4, 3.5);
    }
    const open = this.content > 0.1 ? 0.5 + 0.5 * abs(sin(t * 14)) : 0;
    f("#ffe3c4", 6, 26, 17, 11 + open * 6);
    f(INK, 9, 32 + open * 4, 9, 5 + open * 5);
    g.restore();
    g.fillStyle = "#1fb5a8";
    for (const d of [-1, 1]) g.beginPath(), g.moveTo(0, -110), g.lineTo(d * 27, -125), g.lineTo(d * 27, -95), g.fill();
    f("#127f78", 0, -110, 7);
    // Two small wings, that go up to the eyes when they must.
    for (const d of [-1, 1]) {
      const q = this.yeux, wave = this.content > 0.1 ? sin(t * 20) * 16 : 0;
      g.strokeStyle = "#ff8aa8";
      g.lineWidth = 25;
      g.beginPath();
      g.moveTo(d * 48, -88);
      g.quadraticCurveTo(d * lerp(70, 86, q), lerp(-66, -120, q) - wave, d * lerp(62, 23, q), lerp(-46, -158, q) - wave * 1.6);
      g.stroke();
    }
    g.restore();
  }
  /** What was the egg, on the floor for a moment. */
  coquilles(g: G, u: number) {
    if (u < 0 || u > 2.4) return;
    g.save();
    g.globalAlpha = clamp((2.4 - u) * 2);
    g.fillStyle = "#fff1e6";
    for (let i = 0; i < 9; i++) {
      const v = min(u, 0.9);
      g.save();
      g.translate(this.x + (i - 4) * 62 * v, this.y - 90 - 330 * v + 440 * v * v);
      g.rotate(i + u * (i % 2 ? 5 : -5) * (u < 0.9 ? 1 : 0.9 / u));
      g.beginPath();
      for (const [x, y] of [[-17, 8], [-6, -15], [15, -9], [18, 12]]) g.lineTo(x, y);
      g.fill();
      g.restore();
    }
    g.restore();
  }
}
/** A name on a small sign. */
export function etiquette(g: G, nom: string, x: number, y: number) {
  g.font = "400 24px Shrikhand, serif";
  const w = max(76, g.measureText(nom).width + 28);
  x = max(x, w / 2 + 8);
  g.fillStyle = "rgba(0,0,0,.5)";
  box(g, x - w / 2, y - 18, w, 36, 18);
  g.fill();
  g.fillStyle = "#ffe9a8";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(nom, x, y + 1);
}
