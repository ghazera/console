// Astérion: a Minotaur in boxer shorts. He was not invited. He dances, he sits, he looks for paper.
import { abs, box, clamp, cos, disc, lerp, max, min, PI, Ressort, sin, type G } from "./pinceau";

export type Allure = "danse" | "marche" | "pose" | "fige" | "assis" | "content" | "vole" | "dort";
const POIL = "#9b6242", OMBRE = "#74452c", CLAIR = "#dcae82", ENCRE = "#2b1230", CRIN = "#3b2018", CORNE = "#fff0cf";
const NOMS = ["hx", "hy", "tilt", "lax", "lay", "rax", "ray", "ll", "lr", "tx", "ty", "tr", "lid", "brow", "dos", "sit"] as const;
export class Asterion {
  allure: Allure = "pose";
  /** From the voice: how far the mouth is open. */
  voix = 0;
  /** Beats a second of what he dances to. */
  tempo = 124 / 60;
  /** Turned away from you. */
  dos = false;
  regard = 0;
  private t = 0;
  private s = Object.fromEntries(NOMS.map((n) => [n, new Ressort(0, n === "dos" ? 130 : 190, n === "dos" ? 0.8 : 0.55)])) as Record<(typeof NOMS)[number], Ressort>;
  step(dt: number) {
    this.t += dt;
    const { t, s, allure } = this, b = t * this.tempo * PI, on = abs(sin(b)), side = sin(b), bar = Math.floor((t * this.tempo) / 8) % 4;
    // hx, hy: hips. la, ra: hands from the shoulders. l: knees up. t: head.
    let p: Partial<Record<(typeof NOMS)[number], number>> = { hx: sin(t * 1.4) * 4, hy: sin(t * 2.8) * 3, lax: -96, lay: 190, rax: 96, ray: 190, tr: sin(t * 1.1) * 0.05 };
    if (allure === "danse") {
      p = { hx: side * 34, hy: on * -16, tilt: side * 0.1, tr: -side * 0.14, ty: on * -8, ll: max(0, side) * 34, lr: max(0, -side) * 34 };
      if (bar === 0) Object.assign(p, { lax: -120, lay: -130 + side * 60, rax: 120, ray: -130 - side * 60 });
      if (bar === 1) Object.assign(p, { lax: -128 + side * 26, lay: 60, rax: 128 + side * 26, ray: 60 });
      if (bar === 2) Object.assign(p, { lax: side > 0 ? -150 : -60, lay: side > 0 ? -190 : 150, rax: side > 0 ? 60 : 150, ray: side > 0 ? 150 : -190 });
      if (bar === 3) Object.assign(p, { lax: -70 + sin(b * 2) * 50, lay: 60 + cos(b * 2) * 50, rax: 70 + sin(b * 2) * 50, ray: 60 - cos(b * 2) * 50 });
    }
    if (allure === "marche") p = { hx: side * 12, hy: on * -14, tilt: side * 0.05, lax: -90 - side * 40, lay: 160, rax: 90 - side * 40, ray: 160, ll: max(0, side) * 46, lr: max(0, -side) * 46, tr: side * 0.06 };
    if (allure === "fige") p = { lax: -190, lay: 20, rax: 150, ray: -150, brow: -12, ty: -14, tx: 6 + sin(t * 40) * 0.6 };
    if (allure === "content") p = { hy: on * -26, lax: -110, lay: -190 + side * 20, rax: 110, ray: -190 - side * 20, tr: side * 0.1, brow: 10 };
    if (allure === "vole") p = { lax: -120, lay: 30, rax: 120, ray: 30, brow: 16, ty: 10, tr: sin(t * 3) * 0.1 };
    if (allure === "assis") p = { hy: 60, lax: -74, lay: 118, rax: 74, ray: 118, sit: 1, tr: sin(t * 0.9) * 0.06, ty: 6 + sin(t * 1.6) * 3, brow: 4 };
    if (allure === "dort") p = { hy: 60, lax: -74, lay: 118, rax: 74, ray: 118, sit: 1, tr: 0.24 + sin(t * 1.5) * 0.05, ty: 34 + sin(t * 1.5) * 12, tx: 10 };
    for (const n of NOMS) s[n].to = p[n] ?? 0;
    s.dos.to = this.dos ? 1 : 0;
    s.lid.to = (t * 0.31) % 1 > 0.96 ? 1 : allure === "fige" ? 0 : allure === "dort" ? 1 : 0.34;
    for (const n of NOMS) s[n].step(dt);
  }
  /** Feet on 0, 0; about 640 high. */
  draw(g: G) {
    const { s, t } = this, dos = s.dos.x > 0.5, turn = max(0.06, abs(cos(clamp(s.dos.x) * PI))), hx = s.hx.x, hy = s.hy.x, sit = clamp(s.sit.x);
    g.save();
    g.lineCap = g.lineJoin = "round";
    g.scale(turn, 1);
    if (sit > 0.3) this.trone(g);
    // --- Legs ----------------------------------------------------------------------------------
    for (const k of [-1, 1]) {
      const up = max(0, k < 0 ? s.ll.x : s.lr.x), fx = k * lerp(62, 92, sit), fy = -up;
      g.strokeStyle = k < 0 ? OMBRE : POIL;
      g.lineWidth = 66;
      g.beginPath();
      g.moveTo(k * 50 + hx * 0.8, -170 + hy);
      g.quadraticCurveTo(k * (92 + up * 0.7 + sit * 40), -96 - up * 0.6 + sit * 10, fx, fy - 46);
      g.stroke();
      // Hooves, and the hair above them.
      g.fillStyle = CRIN;
      g.beginPath();
      g.moveTo(fx - 38, fy);
      g.quadraticCurveTo(fx - 36, fy - 40, fx - 26, fy - 44);
      g.lineTo(fx + 26, fy - 44);
      g.quadraticCurveTo(fx + 36, fy - 40, fx + 38, fy);
      g.fill();
      g.strokeStyle = POIL;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(fx, fy - 4);
      g.lineTo(fx, fy - 26);
      g.stroke();
    }
    g.save();
    g.translate(hx, -170 + hy);
    g.rotate(s.tilt.x);
    if (dos) this.queue(g);
    if (!dos) this.bras(g, -1, OMBRE), this.bras(g, 1, OMBRE);
    // --- Body ----------------------------------------------------------------------------------
    const breath = sin(t * 2.6) * 3;
    g.fillStyle = POIL;
    g.beginPath();
    g.moveTo(-96, 20);
    g.bezierCurveTo(-150 - breath, -70, -168, -200, -112, -262);
    g.bezierCurveTo(-60, -300, 60, -300, 112, -262);
    g.bezierCurveTo(168, -200, 150 + breath, -70, 96, 20);
    g.closePath();
    g.fill();
    if (!dos) {
      g.fillStyle = CLAIR;
      disc(g, 0, -82, 88 + breath, 92);
      g.fill();
      g.fillStyle = "rgba(43,18,48,.35)";
      disc(g, 0, -56, 6, 8);
      g.fill();
      g.strokeStyle = OMBRE;
      g.lineWidth = 7;
      for (const k of [-1, 1]) {
        g.beginPath();
        g.arc(k * 52, -204, 44, k < 0 ? 0.4 : 0.9, k < 0 ? 2.2 : 2.75);
        g.stroke();
      }
      g.fillStyle = CRIN;
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.moveTo(-34 + i * 11, -232);
        g.lineTo(-26 + i * 11, -232);
        g.lineTo(-32 + i * 11 + sin(i) * 4, -196 - (i % 2) * 8);
        g.fill();
      }
    } else {
      g.strokeStyle = OMBRE;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(0, -224);
      g.quadraticCurveTo(-8, -130, 0, -40);
      g.stroke();
    }
    this.calecon(g, dos);
    if (dos) this.queue(g), this.bras(g, -1, POIL), this.bras(g, 1, POIL);
    // --- Head ----------------------------------------------------------------------------------
    g.save();
    g.translate(s.tx.x, -318 + s.ty.x);
    g.rotate(s.tr.x);
    this.tete(g, dos);
    g.restore();
    if (sit > 0.6) this.journal(g);
    g.restore();
    g.restore();
  }
  private bras(g: G, k: -1 | 1, color: string) {
    const { s } = this, x = k * 124, y = -226, ax = k < 0 ? s.lax.x : s.rax.x, ay = k < 0 ? s.lay.x : s.ray.x, hx = x + ax, hy = y + ay, ex = x + ax * 0.5 + k * (38 + abs(ay) * 0.12), ey = y + ay * 0.5 + 24;
    g.strokeStyle = color;
    g.lineWidth = 58;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(ex, ey, hx, hy);
    g.stroke();
    g.fillStyle = CLAIR;
    disc(g, hx, hy, 32);
    g.fill();
    g.fillStyle = POIL;
    const a = Math.atan2(hy - ey, hx - ex);
    for (let i = -1; i < 2; i++) disc(g, hx + cos(a + i * 0.6) * 30, hy + sin(a + i * 0.6) * 30, 15, 11, a), g.fill();
  }
  private queue(g: G) {
    const w = sin(this.t * 5) * 46 + this.s.hx.x;
    g.strokeStyle = POIL;
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(0, -16);
    g.bezierCurveTo(40, 20, w * 0.4 + 60, 60, w + 92, 34);
    g.stroke();
    g.fillStyle = CRIN;
    disc(g, w + 104, 30, 26, 17, 0.5 + w * 0.01);
    g.fill();
  }
  private calecon(g: G, dos: boolean) {
    g.save();
    g.beginPath();
    g.moveTo(-122, -26);
    g.quadraticCurveTo(0, 4, 122, -26);
    g.lineTo(134, 66);
    g.quadraticCurveTo(80, 86, 20, 68);
    g.lineTo(0, 44);
    g.lineTo(-20, 68);
    g.quadraticCurveTo(-80, 86, -134, 66);
    g.closePath();
    g.fillStyle = "#fff6e8";
    g.fill();
    g.clip();
    g.fillStyle = "#ff3f63";
    for (let i = 0; i < 15; i++) {
      const x = -118 + (i % 5) * 58 + (i > 4 && i < 10 ? 28 : 0), y = -4 + Math.floor(i / 5) * 33;
      g.save();
      g.translate(x, y);
      g.rotate(sin(i * 5) * 0.4);
      g.beginPath();
      g.moveTo(0, 9);
      g.bezierCurveTo(-14, -1, -8, -11, 0, -4.5);
      g.bezierCurveTo(8, -11, 14, -1, 0, 9);
      g.fill();
      g.restore();
    }
    g.strokeStyle = "rgba(43,18,48,.16)";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, dos ? -6 : 20);
    g.lineTo(0, 60);
    g.stroke();
    g.restore();
    g.strokeStyle = "#ff3f63";
    g.lineWidth = 17;
    g.beginPath();
    g.moveTo(-118, -30);
    g.quadraticCurveTo(0, 0, 118, -30);
    g.stroke();
  }
  private tete(g: G, dos: boolean) {
    const { s, t } = this, open = clamp(this.voix), lid = clamp(s.lid.x), brow = s.brow.x;
    // Horns, then ears, then all the rest.
    for (const k of [-1, 1]) {
      g.fillStyle = CORNE;
      g.beginPath();
      g.moveTo(k * 62, -66);
      g.bezierCurveTo(k * 150, -74, k * 168, -140, k * 140, -196);
      g.bezierCurveTo(k * 132, -140, k * 104, -112, k * 54, -106);
      g.fill();
      g.strokeStyle = "rgba(150,110,60,.4)";
      g.lineWidth = 5;
      for (let i = 0; i < 3; i++) g.beginPath(), g.moveTo(k * (82 + i * 18), -72 - i * 9), g.lineTo(k * (78 + i * 16), -104 - i * 12), g.stroke();
      const flap = sin(t * 3 + k) * 0.1 + this.voix * 0.2;
      g.save();
      g.translate(k * 82, -34);
      g.rotate(k * (0.36 + flap));
      g.fillStyle = OMBRE;
      disc(g, k * 34, 0, 44, 21);
      g.fill();
      if (!dos) (g.fillStyle = "#e79a92"), disc(g, k * 36, 2, 28, 11), g.fill();
      g.restore();
    }
    g.fillStyle = POIL;
    g.beginPath();
    g.moveTo(-92, -40);
    g.bezierCurveTo(-100, -122, 100, -122, 92, -40);
    g.bezierCurveTo(92, 20, 78, 66, 0, 70);
    g.bezierCurveTo(-78, 66, -92, 20, -92, -40);
    g.fill();
    if (!dos) {
      // Mouth: under the muzzle, and it is large.
      if (open > 0.05) {
        g.fillStyle = "#5d1330";
        disc(g, 0, 66 + open * 20, 48, 14 + open * 34);
        g.fill();
        g.fillStyle = "#ff7d9f";
        disc(g, 0, 82 + open * 30, 28, 8 + open * 14);
        g.fill();
      }
      g.fillStyle = CLAIR;
      disc(g, 0, 34, 84, 48);
      g.fill();
      g.fillStyle = "#6b3527";
      for (const k of [-1, 1]) disc(g, k * 34, 24, 13, 17, k * 0.3), g.fill();
      g.strokeStyle = "#ffc93c";
      g.lineWidth = 9;
      g.beginPath();
      g.arc(sin(t * 3) * 3, 48, 25, -0.15 * PI, 1.15 * PI);
      g.stroke();
      if (open < 0.05) {
        g.strokeStyle = "#6b3527";
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(-40, 62);
        g.quadraticCurveTo(0, 80, 40, 62);
        g.stroke();
      }
      for (const k of [-1, 1]) {
        g.fillStyle = "#fff";
        disc(g, k * 38, -38, 25, 27);
        g.fill();
        g.save();
        g.clip();
        g.fillStyle = ENCRE;
        disc(g, k * 38 + clamp(this.regard, -1, 1) * 11 - k * 4, -34, 11, 13);
        g.fill();
        g.fillStyle = "#fff";
        disc(g, k * 38 + clamp(this.regard, -1, 1) * 11 - k * 4 + 4, -39, 4);
        g.fill();
        g.fillStyle = OMBRE;
        g.fillRect(k * 38 - 30, -68, 60, 56 * lid + 2);
        g.restore();
        g.strokeStyle = CRIN;
        g.lineWidth = 13;
        g.beginPath();
        g.moveTo(k * 66, -74 - brow * 0.4);
        g.quadraticCurveTo(k * 40, -90 - brow, k * 14, -70 - brow * 1.4);
        g.stroke();
      }
    }
    // A fringe with a life of its own.
    g.fillStyle = CRIN;
    g.beginPath();
    g.moveTo(-56, -88);
    for (let i = 0; i <= 6; i++) {
      const x = -56 + i * 19;
      g.quadraticCurveTo(x - 6, -150 - (i % 2) * 16 + sin(t * 4 + i) * 5, x, -92);
    }
    g.lineTo(dos ? 60 : 34, dos ? 6 : -84);
    if (dos) g.lineTo(0, 34), g.lineTo(-60, 6);
    else g.lineTo(8, -62), g.lineTo(-14, -86), g.lineTo(-34, -66);
    g.fill();
  }
  private trone(g: G) {
    g.fillStyle = "#dfe8f2";
    box(g, -118, -330, 236, 180, 26);
    g.fill();
    g.fillStyle = "#c6d3e2";
    box(g, -118, -170, 236, 22, 8);
    g.fill();
    g.fillStyle = "#f7fbff";
    disc(g, 0, -122, 142, 40);
    g.fill();
    g.beginPath();
    g.moveTo(-122, -112);
    g.quadraticCurveTo(-92, -10, -64, 0);
    g.lineTo(64, 0);
    g.quadraticCurveTo(92, -10, 122, -112);
    g.fill();
    g.fillStyle = "#c6d3e2";
    disc(g, 0, -116, 124, 28);
    g.fill();
  }
  private journal(g: G) {
    g.save();
    g.translate(0, -96);
    g.fillStyle = "#fffaf0";
    for (const k of [-1, 1]) {
      g.save();
      g.transform(1, k * 0.12, 0, 1, 0, 0);
      g.fillStyle = k < 0 ? "#fffaf0" : "#eee4d2";
      g.fillRect(k < 0 ? -112 : 0, -76, 112, 156);
      g.fillStyle = "rgba(43,18,48,.7)";
      g.fillRect(k < 0 ? -98 : 14, -62, 84, 18);
      g.fillStyle = "rgba(43,18,48,.28)";
      for (let i = 0; i < 7; i++) g.fillRect(k < 0 ? -98 : 14, -30 + i * 15, 84 - ((i * 17) % 30), 6);
      g.restore();
    }
    g.fillStyle = CLAIR;
    for (const k of [-1, 1]) disc(g, k * 112, 10, 26), g.fill();
    g.restore();
  }
}
/** What he leaves behind him: green, and it takes its time. */
export class Nuage {
  private l: { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number }[] = [];
  souffle(x: number, y: number, dir = 1, n = 9, force = 1) {
    for (let i = 0; i < n; i++) this.l.push({ x, y, vx: dir * (40 + Math.random() * 190) * force, vy: (Math.random() - 0.62) * 90 * force, r: 10 + Math.random() * 16, age: -Math.random() * 0.35, life: 1.4 + Math.random() * 1.5 });
    if (this.l.length > 90) this.l.splice(0, this.l.length - 90);
  }
  step(dt: number) {
    for (const f of this.l) {
      f.age += dt;
      if (f.age < 0) continue;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= 1 - min(1, dt * 1.6);
      f.vy = f.vy * (1 - min(1, dt)) - 20 * dt;
      f.r += dt * 26;
    }
    this.l = this.l.filter((f) => f.age < f.life);
  }
  draw(g: G) {
    for (const f of this.l) {
      if (f.age < 0) continue;
      const a = 1 - f.age / f.life;
      g.globalAlpha = 0.3 * a;
      g.fillStyle = "#b6e052";
      disc(g, f.x, f.y, f.r);
      g.fill();
      g.globalAlpha = 0.4 * a;
      g.fillStyle = "#e6ff9a";
      disc(g, f.x - f.r * 0.25, f.y - f.r * 0.25, f.r * 0.5);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}
