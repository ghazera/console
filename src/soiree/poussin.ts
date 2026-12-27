// What comes out of the egg: his son, or something else that calls him papa. It grows, all evening.
import { coquille } from "./jouets";
import { abs, box, clamp, cos, disc, exp, lerp, max, min, PI, sin, type G } from "./pinceau";

const INK_ = "#2b1230";
export const PRENOMS = ["Kévin", "Micheline", "Jean-Crevette", "Didier", "Croquette", "Gérard", "Titouan", "Bernadette", "Patapouf", "Maurice", "Ludivine", "Marcel Junior", "Pépito", "Yolande", "Crouton", "Jean-Mi", "Tartine", "Anchois", "Mireille", "Biscotte", "Roger", "Sushi", "Claudette", "Gaspacho"];
/** Its shell, then its down (two of them), its head, its beak. */
export const ESPECES = {
  flamant: ["#fff1e6", "#ffb3c7", "#ffc7d6", "#ff9db5", "#ffe3c4"],
  dragon: ["#8fdc7a", "#6fcf62", "#8fe07c", "#57b84e", "#ffd76a"],
  veau: ["#d9b48c", "#a86e47", "#bd8157", "#94603c", "#e8c09a"],
  canard: ["#fff0a8", "#ffd83d", "#ffe56b", "#ffcb1f", "#ff9f1c"],
  disco: ["#cfd6ff", "#aeb8f2", "#d5dcff", "#8f9be8", "#ffc94d"],
  crevette: ["#ffd0b0", "#ff9a6b", "#ffb48c", "#ff8552", "#ffd9c2"],
  fantome: ["#eef6ff", "#dcebff", "#f4f9ff", "#e6f1ff", "#c3d6f2"],
} as const;
export type Espece = keyof typeof ESPECES;
export const NICHEE = Object.keys(ESPECES) as Espece[];
export class Poussin {
  nom = "";
  espece: Espece = "flamant";
  /** 0: just out of it. 1: a cap. 2: headphones. 3: a suit, and a situation. */
  age = 0;
  /** What he is waiting for, with his beak open: 0..1. */
  bec = 0;
  dort = false;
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
    const { t, sorti } = this, f = (c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill()), INK = "#2b1230", hop = abs(sin(this.pas)) * 12 + abs(sin(this.saut)) * 34, blink = this.dort || (t * 0.41) % 1 > 0.95, [oeuf, d1, d2, d3, d4] = ESPECES[this.espece];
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
      g.save(), g.translate(0, -82), coquille(g, oeuf, 70, t, this.fele), g.restore();
      // His father's, already.
      g.fillStyle = "#1fb5a8";
      for (const d of [-1, 1]) g.beginPath(), g.moveTo(0, -30), g.lineTo(d * 30, -46), g.lineTo(d * 30, -14), g.fill();
      f("#127f78", 0, -30, 8);
      g.restore();
      g.restore();
      return;
    }
    const y0 = -hop;
    g.strokeStyle = this.espece === "flamant" ? "#f2638a" : this.espece === "fantome" ? "rgba(0,0,0,0)" : this.espece === "veau" ? "#7a4a34" : "#e08a1e";
    g.lineWidth = 8;
    for (const d of [-1, 1]) {
      const up = max(0, sin(this.pas + (d > 0 ? PI : 0))) * 16;
      g.beginPath();
      g.moveTo(d * 17, -44 + y0);
      g.lineTo(d * 19, -4 - up + (hop > 14 ? y0 * 0.7 : 0));
      g.lineTo(d * 19 + 16, -2 - up + (hop > 14 ? y0 * 0.7 : 0));
      g.stroke();
    }
    g.translate(0, y0 + (this.espece === "fantome" ? -16 + 7 * sin(t * 2) : 0));
    g.rotate(sin(t * 1.7) * 0.04);
    this.dos(g, t);
    // All fluff below, nothing on top.
    for (let i = 0; i < 13; i++) f(i % 2 ? d1 : d2, cos((i / 13) * PI * 2) * 47, -76 + sin((i / 13) * PI * 2) * 36, 20);
    f(d2, 0, -78, 56, 44);
    g.save();
    g.translate(0, -158 + sin(t * 2.3) * 3);
    g.rotate(sin(t * 1.1) * 0.08);
    for (let i = 0; i < 7; i++) f(d1, -48 + i * 16, 34 + (i % 2) * 6, 15);
    this.tete(g, t, false);
    f(d3, 0, 0, 58, 54);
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
    const open = max(this.bec * 1.5, this.content > 0.1 ? 0.5 + 0.5 * abs(sin(t * 14)) : 0);
    f(d4, 6, 26, 17, 11 + open * 6);
    f(INK, 9, 32 + open * 4, 9, 5 + open * 5);
    this.tete(g, t, true);
    g.restore();
    g.fillStyle = "#1fb5a8";
    for (const d of [-1, 1]) g.beginPath(), g.moveTo(0, -110), g.lineTo(d * 27, -125), g.lineTo(d * 27, -95), g.fill();
    f("#127f78", 0, -110, 7);
    // Two small wings, that go up to the eyes when they must.
    for (const d of [-1, 1]) {
      const q = this.yeux, wave = this.content > 0.1 ? sin(t * 20) * 16 : 0;
      g.strokeStyle = this.espece === "flamant" ? "#ff8aa8" : d3;
      g.lineWidth = 25;
      g.beginPath();
      g.moveTo(d * 48, -88);
      g.quadraticCurveTo(d * lerp(70, 86, q), lerp(-66, -120, q) - wave, d * lerp(62, 23, q), lerp(-46, -158, q) - wave * 1.6);
      g.stroke();
    }
    g.restore();
  }
  /** What it wears on its back: wings, a shell, a tail. */
  private dos(g: G, t: number) {
    const e = this.espece, f = (c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill());
    if (e === "dragon") for (const s of [-1, 1]) {
      g.save(), g.scale(s, 1), g.translate(40, -96), g.rotate(-0.35 + 0.22 * sin(t * 7));
      g.fillStyle = "#3f9a3a", g.beginPath(), g.moveTo(0, 0), g.quadraticCurveTo(24, -58, 78, -50), g.quadraticCurveTo(60, -30, 66, -8), g.quadraticCurveTo(44, -16, 36, 12), g.quadraticCurveTo(18, 0, 0, 14), g.fill();
      g.restore();
    }
    if (e === "crevette") for (let i = 0; i < 4; i++) f(i % 2 ? "#ff8552" : "#ffa77c", -46 - i * 13, -66 + i * i * 5, 24 - i * 4, 20 - i * 3, 0.5);
    if (e === "veau") g.strokeStyle = "#94603c", (g.lineWidth = 8), g.beginPath(), g.moveTo(-44, -70), g.quadraticCurveTo(-88, -80, -82 + 12 * sin(t * 4), -122), g.stroke(), f("#4a2a1c", -82 + 12 * sin(t * 4), -126, 11, 15);
    if (this.age === 3) (g.fillStyle = "#3a4a86"), box(g, -52, -112, 104, 74, 24), g.fill();
  }
  /** On its head, or on its nose: what makes it somebody. */
  private tete(g: G, t: number, devant: boolean) {
    const e = this.espece, f = (c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill());
    if (!devant) {
      if (e === "dragon") for (let i = 0; i < 3; i++) (g.fillStyle = "#ffd76a"), g.beginPath(), g.moveTo(-26 + i * 19, -44), g.lineTo(-17 + i * 19, -76 + abs(i - 1) * 9), g.lineTo(-6 + i * 19, -44), g.fill();
      if (e === "veau") for (const s of [-1, 1]) (g.strokeStyle = "#fff1d6"), (g.lineWidth = 12), g.beginPath(), g.moveTo(s * 34, -36), g.quadraticCurveTo(s * 62, -42, s * 56, -70), g.stroke(), f("#a86e47", s * 62, -10, 18, 10, s * 0.4);
      if (e === "crevette") (g.strokeStyle = "#ff8552"), (g.lineWidth = 5), [-1, 1].forEach((s) => (g.beginPath(), g.moveTo(s * 16, -46), g.quadraticCurveTo(s * 30, -100, s * (66 + 8 * sin(t * 3)), -112), g.stroke()));
      return;
    }
    if (e === "disco") {
      // Every facet has its own idea of the light.
      g.save(), disc(g, 0, 0, 58, 54), g.clip();
      for (let y = -4; y < 5; y++) for (let x = -5; x < 6; x++) {
        if (abs(x) < 4 && y > -2 && y < 4) continue;
        const q = sin(x * 3.1 + y * 5.7 + t * 4);
        g.fillStyle = q > 0.55 ? "#fff" : q > 0 ? ["#ff5d8f", "#5cc9ff", "#ffc94d", "#7be0a6"][(x + y * 3 + 40) % 4] : "rgba(80,90,190,.5)";
        g.fillRect(x * 12 - 5, y * 12 - 5, 10, 10);
      }
      g.restore();
    }
    if (e === "canard") {
      g.fillStyle = "#1c1626", box(g, -45, -18, 40, 28, 9), g.fill(), box(g, 3, -18, 40, 28, 9), g.fill(), g.fillRect(-12, -14, 20, 6);
      g.fillStyle = "rgba(255,255,255,.55)", g.beginPath(), g.moveTo(-38, -12), g.lineTo(-26, -12), g.lineTo(-34, 4), g.fill();
      g.strokeStyle = "#ffcb1f", (g.lineWidth = 9), g.beginPath(), g.moveTo(-4, -50), g.quadraticCurveTo(-4, -78, 18, -74), g.stroke();
    }
    if (e === "veau") f("#e8c09a", 6, 26, 26, 17), f(INK_, -4, 22, 4, 5), f(INK_, 15, 22, 4, 5), f(INK_, 6, 36, 9, 3 + this.bec * 7);
    if (this.age === 1) (g.fillStyle = "#ff5d8f"), g.beginPath(), g.arc(0, -26, 50, PI, 0), g.fill(), box(g, 6, -34, 72, 13, 6), g.fill(), f("#ffc94d", 0, -76, 7);
    if (this.age === 2) {
      g.strokeStyle = "#1c1626", (g.lineWidth = 10), g.beginPath(), g.arc(0, -6, 60, PI * 1.05, PI * 1.95), g.stroke(), f("#ff2f6e", -58, 2, 13, 19), f("#ff2f6e", 58, 2, 13, 19);
      g.fillStyle = "#5b3a8a", g.beginPath(), g.moveTo(-40, -40), g.quadraticCurveTo(20, -78, 46, -30), g.quadraticCurveTo(14, -44, -8, -4), g.quadraticCurveTo(-14, -30, -40, -40), g.fill();
    }
    if (this.age === 3) (g.fillStyle = "#1c1626"), box(g, -40, -92, 80, 46, 6), g.fill(), box(g, -60, -52, 120, 12, 6), g.fill(), (g.fillStyle = "#ff5d8f"), g.fillRect(-40, -62, 80, 9);
  }
  /** What was the egg, on the floor for a moment. */
  coquilles(g: G, u: number) {
    if (u < 0 || u > 2.4) return;
    g.save();
    g.globalAlpha = clamp((2.4 - u) * 2);
    g.fillStyle = ESPECES[this.espece][0];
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
