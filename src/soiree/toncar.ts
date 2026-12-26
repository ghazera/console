// Colonel Toncar: rolled a long time ago, still alight. He gives orders; nobody ever asked who gave him his.
import { abs, box, clamp, cos, disc, lerp, max, min, PI, random, Ressort, sin, write, type G } from "./pinceau";
import { chanvre } from "./pictos";

export type Pose = "salut" | "hanches" | "pointe" | "crie" | "repos";
export const PAPIER = "#fbf4e2", KAKI = "#5d7a3a", KAKI2 = "#46602b", OR = "#ffc531", ENCRE = "#2b1230", GANT = "#fffaf0";
interface Bouffee {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
}
export class Colonel {
  pose: Pose = "repos";
  /** From the voice: how far the mouth is open. */
  voix = 0;
  marche = false;
  /** 0: new. 1: there is not much left of him. */
  brule = 0;
  colere = 0;
  private t = random() * 9;
  private fumee: Bouffee[] = [];
  private s = { saut: new Ressort(0, 210, 0.42), penche: new Ressort(0, 90, 0.5), ax: new Ressort(90, 170, 0.6), ay: new Ressort(120, 170, 0.6), bx: new Ressort(-90, 170, 0.6), by: new Ressort(120, 170, 0.6), bec: new Ressort(0, 700, 0.7), use: new Ressort(0, 60, 0.7) };
  step(dt: number) {
    this.t += dt;
    const { s, t, pose } = this, pas = t * 9;
    // Hands, from the shoulders.
    const mains: Record<Pose, [number, number, number, number]> = { salut: [58, -112, -70, 104], hanches: [66, 86, -66, 86], pointe: [150, -8 + 6 * sin(t * 9), -66, 86], crie: [118, -96 + 22 * sin(t * 17), -118, -96 - 22 * sin(t * 17)], repos: [74, 108, -74, 108] };
    const [ax, ay, bx, by] = mains[pose];
    s.ax.to = ax, s.ay.to = ay, s.bx.to = bx, s.by.to = by;
    if (this.marche) s.ax.to = 74 + 40 * sin(pas), s.bx.to = -74 + 40 * sin(pas), s.ay.to = s.by.to = 84;
    s.bec.to = clamp(this.voix * 1.5);
    s.penche.to = this.marche ? 0.05 * sin(pas) : pose === "crie" ? 0.035 * sin(t * 24) : 0.02 * sin(t * 1.3);
    s.saut.to = this.voix * 16 + (this.marche ? abs(sin(pas)) * 12 : 0);
    s.use.to = this.brule;
    for (const r of Object.values(s)) r.step(dt);
    this.colere = max(0, this.colere - dt * 0.5);
    if (random() < dt * (7 + 16 * this.voix + 20 * this.colere)) this.fumee.push({ x: random() * 40 - 20, y: this.haut - 12, vx: random() * 30 - 15, vy: -70 - random() * 40, r: 9 + random() * 9, age: 0 });
    for (const f of this.fumee) (f.age += dt), (f.x += (f.vx + 22 * sin(f.age * 2 + f.r)) * dt), (f.y += f.vy * dt), (f.r += 15 * dt);
    this.fumee = this.fumee.filter((f) => f.age < 2.6);
  }
  private get haut() {
    return lerp(-520, -420, this.s.use.x);
  }
  /** Feet on 0, 0; about 560 high. */
  draw(g: G) {
    const { s, t } = this, top = this.haut, open = clamp(s.bec.x), pas = t * 9, hop = -s.saut.x;
    g.save();
    g.lineCap = g.lineJoin = "round";
    for (const f of this.fumee) (g.fillStyle = `rgba(226,240,232,${0.34 * (1 - f.age / 2.6)})`), disc(g, f.x, f.y + hop, f.r), g.fill();
    // --- Boots ---------------------------------------------------------------------------------
    for (const k of [-1, 1]) {
      const up = this.marche ? max(0, k * sin(pas)) * 40 : 0;
      g.strokeStyle = KAKI2;
      g.lineWidth = 30;
      g.beginPath(), g.moveTo(k * 21, -104 + hop), g.lineTo(k * 26, -46 - up), g.stroke();
      g.fillStyle = "#1d1522";
      box(g, k * 26 - 19, -58 - up, 38, 50, 8);
      g.fill();
      box(g, k * 26 - 21 + k * 7, -22 - up, 50, 22, 9);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.28)";
      box(g, k * 26 - 11, -50 - up, 6, 24, 3);
      g.fill();
    }
    g.translate(0, hop);
    g.rotate(s.penche.x);
    this.bras(g, -1);
    // --- Paper ---------------------------------------------------------------------------------
    g.save();
    const forme = (m = 0) => {
      g.beginPath();
      g.moveTo(-40 + m, -92);
      g.lineTo(-72 + m, top + 14);
      g.quadraticCurveTo(0, top - 14 + m, 72 - m, top + 14);
      g.lineTo(40 - m, -92);
      g.quadraticCurveTo(0, -80, -40 + m, -92);
      g.closePath();
    };
    forme();
    g.fillStyle = PAPIER;
    g.fill();
    g.clip();
    // What is inside shows through, a little.
    for (let i = 0; i < 34; i++) (g.fillStyle = i % 3 ? "rgba(90,140,70,.16)" : "rgba(120,90,50,.16)"), disc(g, ((i * 53) % 130) - 65, lerp(-190, top, ((i * 37) % 100) / 100), 7 + (i % 4) * 3, 4 + (i % 3) * 2, i), g.fill();
    g.fillStyle = "rgba(90,60,40,.14)";
    g.fillRect(34, top - 20, 60, 480);
    g.strokeStyle = "rgba(140,110,70,.4)";
    g.lineWidth = 3;
    g.beginPath(), g.moveTo(-60, -90), g.lineTo(-14, -300), g.lineTo(-30, top), g.stroke();
    // The cardboard: his trousers.
    g.fillStyle = "#d9a45b";
    g.fillRect(-80, -176, 160, 100);
    g.strokeStyle = "rgba(120,70,20,.35)";
    g.lineWidth = 5;
    for (let i = 0; i < 3; i++) g.beginPath(), g.arc(0, -170 + i * 6, 14 + i * 13, 0.3, PI - 0.3), g.stroke();
    // Jacket: only the important part, for the medals.
    g.fillStyle = KAKI;
    g.beginPath();
    for (const [a, b] of [[-90, -318], [-20, -300], [0, -250], [20, -300], [90, -318], [80, -168], [-80, -168]]) g.lineTo(a, b);
    g.fill();
    g.fillStyle = "#2a1c14";
    g.fillRect(-80, -186, 160, 18);
    g.fillStyle = OR;
    box(g, -15, -192, 30, 30, 5), g.fill();
    chanvre(g, 0, -170, 13, 0, KAKI2, "transparent");
    g.fillStyle = "#e02348";
    g.beginPath();
    for (const [a, b] of [[-70, -314], [-46, -308], [66, -176], [42, -176]]) g.lineTo(a, b);
    g.fill();
    // Burnt along the edge.
    g.fillStyle = "#4a3a38";
    g.beginPath();
    g.moveTo(-90, top - 20);
    for (let i = 0; i <= 12; i++) g.lineTo(-80 + i * 13.5, top + 16 + 6 * sin(i * 2.3) + 3 * sin(t * 3 + i));
    g.lineTo(90, top - 20);
    g.fill();
    g.restore();
    // --- Ember ---------------------------------------------------------------------------------
    const chaud = 0.6 + 0.2 * sin(t * 6) + open * 0.4 + this.colere * 0.5, lueur = g.createRadialGradient(0, top, 6, 0, top, 130);
    lueur.addColorStop(0, `rgba(255,150,50,${0.6 * clamp(chaud)})`), lueur.addColorStop(1, "rgba(255,110,30,0)");
    g.fillStyle = lueur;
    disc(g, 0, top, 130), g.fill();
    g.fillStyle = "#ff6a2b";
    disc(g, 0, top - 2, 62, 20), g.fill();
    g.fillStyle = "#ffd23f";
    disc(g, 6 * sin(t * 3), top - 4, 38 + 6 * open, 11), g.fill();
    // --- Medals: earned on a sofa ----------------------------------------------------------------
    for (const [x, y, k] of [[34, -262, 0], [56, -226, 1], [30, -218, 2]] as const) {
      g.save();
      g.translate(x, y);
      g.rotate(0.06 * sin(t * 2 + k) + s.penche.x * 3);
      g.fillStyle = ["#e02348", "#3d8bff", "#8a4bd8"][k];
      g.fillRect(-7, -16, 14, 16);
      g.fillStyle = OR;
      disc(g, 0, 9, 13), g.fill();
      if (k === 0) chanvre(g, 0, 17, 13, 0, KAKI2, "transparent");
      else write(g, k === 1 ? "20" : "★", 0, 10, { size: 15, color: ENCRE, family: k === 1 ? undefined : "sans-serif" });
      g.restore();
    }
    // --- Shoulders -----------------------------------------------------------------------------
    for (const k of [-1, 1]) {
      g.fillStyle = OR;
      disc(g, k * 68, -312, 25, 12, k * 0.2), g.fill();
      g.strokeStyle = "#d9971c";
      g.lineWidth = 4;
      for (let i = 0; i < 5; i++) g.beginPath(), g.moveTo(k * 68 - 20 + i * 10, -306), g.lineTo(k * 68 - 21 + i * 10.5, -288 + 2 * sin(t * 4 + i)), g.stroke();
    }
    this.visage(g, open);
    this.bras(g, 1);
    this.casquette(g, top);
    g.restore();
  }
  private visage(g: G, open: number) {
    const { t } = this, clin = (t * 0.29) % 1 > 0.965, fache = 1 - this.colere * 0.2;
    for (const k of [-1, 1]) {
      const x = k * 27, y = -404;
      g.fillStyle = "#ffe4df";
      disc(g, x, y, 21, 19), g.fill();
      g.strokeStyle = "rgba(220,40,60,.55)";
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) g.beginPath(), g.moveTo(x + cos(i * 1.7) * 19, y + sin(i * 1.7) * 17), g.lineTo(x + cos(i * 1.7 + 0.3) * 11, y + sin(i * 1.7 + 0.3) * 10), g.stroke();
      g.fillStyle = ENCRE;
      disc(g, x + 3 * sin(t * 0.8) - 3, y + 3, 8.5), g.fill();
      g.fillStyle = "#fff";
      disc(g, x + 3 * sin(t * 0.8), y, 2.6), g.fill();
      // Heavy lids. It has been a long war.
      g.save();
      disc(g, x, y, 22, 20), g.clip();
      g.fillStyle = "#e6d3b4";
      g.fillRect(x - 24, y - 24, 48, clin ? 46 : 20 - open * 8);
      g.restore();
      g.strokeStyle = "#a8a2a0";
      g.lineWidth = 11;
      g.beginPath(), g.moveTo(x - k * 17, y - 19 + 7 * fache - open * 7), g.quadraticCurveTo(x, y - 30 - open * 8, x + k * 20, y - 27 - open * 9), g.stroke();
    }
    // A monocle, for the reports he does not read.
    g.strokeStyle = OR;
    g.lineWidth = 5;
    disc(g, 27, -404, 25), g.stroke();
    g.lineWidth = 2;
    g.beginPath(), g.moveTo(50, -394), g.quadraticCurveTo(76, -360, 62, -316), g.stroke();
    if (open > 0.06) {
      g.fillStyle = "#5e1022";
      disc(g, 0, -338 + open * 6, 15 + open * 17, 4 + open * 23), g.fill();
      g.fillStyle = "#ff5f7e";
      disc(g, 0, -330 + open * 15, 10 + open * 8, open * 10), g.fill();
      g.fillStyle = "#fffaf0";
      g.fillRect(-11 - open * 6, -340 - open * 14, 22 + open * 12, 7 * open + 2);
    }
    g.fillStyle = "#f0c9a0";
    disc(g, 0, -378, 14, 12), g.fill();
    const q = 4 * sin(t * 3) + open * 9;
    g.fillStyle = "#cfc8c4";
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, -371);
      g.bezierCurveTo(k * 26, -384 - open * 8, k * 48, -362, k * 74, -380 - q);
      g.bezierCurveTo(k * 70, -338 - q * 0.3, k * 24, -334 - open * 6, 0, -353 - open * 8);
      g.fill();
    }
    g.strokeStyle = "rgba(90,80,90,.35)";
    g.lineWidth = 2.5;
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) g.beginPath(), g.moveTo(k * (10 + i * 8), -366 - open * 5), g.quadraticCurveTo(k * (26 + i * 9), -358, k * (42 + i * 9), -364 - q * 0.6), g.stroke();
  }
  private casquette(g: G, top: number) {
    const y = min(-430, top + 62);
    g.save();
    g.translate(0, y);
    g.rotate(-0.06 + this.s.penche.x);
    g.fillStyle = KAKI2;
    g.beginPath();
    g.moveTo(-82, -6);
    g.quadraticCurveTo(-104, -52, -58, -56);
    g.quadraticCurveTo(0, -42, 58, -60);
    g.quadraticCurveTo(108, -52, 82, -6);
    g.closePath();
    g.fill();
    // Where he goes through his own hat.
    g.fillStyle = "#2a1c14";
    g.beginPath();
    for (let i = 0; i <= 10; i++) g.lineTo(-54 + i * 10.8, -50 + (i % 2) * 8);
    g.lineTo(52, -66), g.lineTo(-52, -66);
    g.fill();
    g.fillStyle = "#8e1c2f";
    g.fillRect(-82, -16, 164, 16);
    g.fillStyle = OR;
    g.fillRect(-82, -19, 164, 4);
    disc(g, 0, -28, 19), g.fill();
    chanvre(g, 0, -16, 19, 0, KAKI2, "transparent");
    g.fillStyle = "#1d1522";
    g.beginPath();
    g.moveTo(-76, -2);
    g.quadraticCurveTo(0, 34, 76, -2);
    g.quadraticCurveTo(0, 12, -76, -2);
    g.fill();
    g.restore();
  }
  private bras(g: G, k: 1 | -1) {
    const { s } = this, x0 = k * 64, y0 = -300, x1 = x0 + (k > 0 ? s.ax.x : s.bx.x), y1 = y0 + (k > 0 ? s.ay.x : s.by.x), mx = (x0 + x1) / 2 + k * 26, my = (y0 + y1) / 2 + 22;
    g.strokeStyle = k > 0 ? KAKI : KAKI2;
    g.lineWidth = 27;
    g.beginPath(), g.moveTo(x0, y0), g.quadraticCurveTo(mx, my, x1, y1), g.stroke();
    g.strokeStyle = OR;
    g.lineWidth = 5;
    g.fillStyle = GANT;
    disc(g, x1, y1, 19), g.fill();
    const a = Math.atan2(y1 - my, x1 - mx);
    g.save();
    g.translate(x1, y1);
    g.rotate(a);
    if (this.pose === "pointe" && k > 0) box(g, 4, -7, 40, 14, 7), g.fill(), box(g, -4, 8, 20, 12, 6), g.fill();
    else for (let i = 0; i < 3; i++) box(g, 6, -15 + i * 10, 21, 10, 5), g.fill();
    g.restore();
  }
}
