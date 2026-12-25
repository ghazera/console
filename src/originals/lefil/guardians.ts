import { COG, HUDDLE, RAY_WARN, taut, wanted, type Boss } from "./bosses";
import { levelOf, type World } from "./engine";
import { moon } from "./backdrop";
import { Brush, EMBER, GOLD, MIST, TINTS, VIOLET, WHITE, clamp, css, mix, noise, type RGB } from "./paint";

const FLOOR = 700;
const tau = Math.PI * 2;
/** `calm` eases to 1 when the guardian is freed, `flash` to 0 after a wound. */
export function guardian(b: Brush, w: World, boss: Boss, calm: number, flash: number) {
  if (boss.kind === "moth") moth(b, boss, calm, flash);
  else if (boss.kind === "clock") horloger(b, w, boss, calm, flash);
  else eclipse(b, w, boss, calm, flash);
}
/** Remaining strength, worn above the guardian. */
export function strength(b: Brush, boss: Boss, width: number, u: number) {
  if (boss.mode === "calm" || boss.mode === "final") return;
  const gap = 38 * u, x0 = width / 2 - ((boss.max - 1) * gap) / 2;
  for (let i = 0; i < boss.max; i++) {
    const x = x0 + i * gap, alive = i < boss.hp;
    if (alive) b.glow([255, 120, 150], x, 42 * u, 34 * u, 0.7);
    b.c.save();
    b.c.translate(x, 42 * u);
    b.c.rotate(Math.PI / 4);
    const s = (alive ? 9 : 6) * u;
    b.box(-s, -s, s * 2, s * 2, 4 * u, alive ? "#ffd9e2" : "rgba(255,255,255,.2)");
    b.c.restore();
  }
}

function moth(b: Brush, m: Boss, calm: number, flash: number) {
  const { c, clock } = b, angry = (m.max - m.hp) / m.max;
  const tint: RGB = mix(mix([176, 74, 168], [240, 70, 110], angry), [255, 206, 120], calm);
  if (m.mode === "aim") {
    const t = clamp(m.t / 0.9);
    b.c.setLineDash([3, 18]);
    b.line([[m.x, m.y], [m.tx, 670]], css([255, 160, 190], 0.25 + t * 0.6), 4);
    b.c.setLineDash([]);
    for (const k of [1, 0.6]) b.oval(m.tx, FLOOR + 2, 96 * k * (1.5 - t * 0.5), 15 * k * (1.5 - t * 0.5), css([255, 110, 150], 0.18 + t * 0.22));
  }
  const dive = m.mode === "dive", held = m.mode === "caught";
  const beat = dive ? 0.32 + 0.06 * Math.sin(clock * 40) : 0.62 + 0.38 * Math.sin(clock * (held ? 34 : 7 + angry * 3));
  b.glow(tint, m.x, m.y, 330, 0.5 + flash * 0.5);
  c.save();
  c.translate(m.x, m.y);
  c.rotate(dive ? Math.atan2(m.vy, m.vx) - Math.PI / 2 : held ? Math.sin(clock * 31) * 0.14 * (1 - m.charge) : clamp(m.vx / 2000, -0.2, 0.2));
  if (dive) c.rotate(Math.PI);
  c.scale(1.18, 1.18);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side * (0.3 + 0.7 * beat), 1);
    for (const lower of [true, false]) {
      const g = c.createRadialGradient(36, lower ? 40 : -34, 8, 60, lower ? 44 : -40, 120);
      g.addColorStop(0, css(mix(tint, WHITE, 0.34 + flash * 0.6)));
      g.addColorStop(0.55, css(mix(tint, [60, 16, 70], 0.3 * (1 - calm))));
      g.addColorStop(1, css(mix(tint, [28, 8, 44], 0.72 * (1 - calm))));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(6, lower ? 4 : -8);
      if (lower) c.bezierCurveTo(70, 0, 112, 44, 74, 92 + Math.sin(clock * 5) * 4);
      else c.bezierCurveTo(40, -104, 142, -112, 138, -46);
      if (lower) c.bezierCurveTo(56, 112, 22, 70, 6, 24);
      else c.bezierCurveTo(134, 4, 66, 22, 6, 12);
      c.fill();
      c.strokeStyle = css(mix(tint, WHITE, 0.55), 0.6);
      c.lineWidth = 2;
      c.stroke();
    }
    // Eye-spots, which close as it calms down.
    b.disc(86, -48, 21, css(mix([30, 8, 40], [255, 244, 210], calm)));
    b.disc(86, -48, 13, css(mix(GOLD, WHITE, flash)));
    b.oval(86, -48, 5, 11 * (1 - calm) + 1.5, "#2a0c30");
    b.disc(60, 56, 9, css(mix([30, 8, 40], [255, 244, 210], calm)));
    c.restore();
  }
  for (const side of [-1, 1]) {
    c.strokeStyle = css(mix(tint, WHITE, 0.4));
    c.lineWidth = 3.5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(side * 6, -34);
    c.bezierCurveTo(side * 12, -62, side * 34, -70, side * 40, -88 + Math.sin(clock * 4 + side) * 5);
    c.stroke();
    b.disc(side * 40, -88 + Math.sin(clock * 4 + side) * 5, 5, css(GOLD));
  }
  b.oval(0, 18, 14, 48, css(mix([66, 26, 78], [214, 142, 92], calm)));
  for (let k = 0; k < 3; k++) b.oval(0, 20 + k * 14, 12 - k * 2, 3, css(mix(tint, WHITE, 0.4), 0.6));
  b.disc(0, -24, 20, css(mix([92, 40, 100], [255, 214, 150], calm)));
  for (const side of [-1, 1]) {
    if (calm > 0.5) b.ring(side * 8, -25, 4.5, "#5a2c3c", 2.6, Math.PI * 1.1, Math.PI * 1.9);
    else {
      b.glow([255, 220, 150], side * 8, -26, 26, m.mode === "aim" ? 1 : 0.6);
      b.oval(side * 8, -26, 5, held ? 2.5 : 6.5, "#fff2c4", side * -0.4);
    }
  }
  c.restore();
  if (held) b.ring(m.x, m.y, 128, css(GOLD), 8, -Math.PI / 2, -Math.PI / 2 + tau * m.charge);
  for (const mite of m.mites) {
    b.glow([220, 80, 170], mite.x, mite.y, 46, 0.7);
    const flap = Math.abs(Math.sin(clock * 22 + mite.life * 9));
    for (const side of [-1, 1]) b.oval(mite.x + side * 9 * (0.4 + flap * 0.6), mite.y - 4, 12 * (0.4 + flap * 0.6), 8, css([226, 116, 186]), side * -0.5);
    b.oval(mite.x, mite.y, 4, 9, "#3a1244");
  }
}

export function cog(b: Brush, x: number, y: number, turn: number, back: boolean) {
  b.glow(back ? GOLD : [255, 130, 80], x, y, back ? 120 : 74, back ? 0.9 : 0.55);
  b.gear(x, y, COG, 9, turn, css(back ? [255, 240, 190] : [214, 138, 78]));
  b.gear(x, y, COG * 0.66, 9, turn, css(back ? WHITE : [150, 82, 50]), 0.5);
}
function horloger(b: Brush, w: World, m: Boss, calm: number, flash: number) {
  const { c, clock } = b, angry = (m.max - m.hp) / m.max, r = 128;
  const brass: RGB = mix(mix([206, 142, 78], [226, 92, 70], angry * 0.7), [255, 220, 150], calm);
  for (const v of m.waves) {
    // A crest of clockwork rolling along the floor.
    b.glow([255, 140, 80], v.x, FLOOR - 24, 110, 0.7);
    for (let k = 0; k < 4; k++) {
      const x = v.x - Math.sign(v.v) * k * 36, s = 32 - k * 6;
      b.gear(x, FLOOR - s * 0.6, s, 8, (x / s) * 0.9, css(mix([255, 200, 120], [140, 70, 50], k / 4)));
    }
  }
  for (const g of m.cogs) {
    if (!g.back) {
      const t = clamp((g.y - 100) / 560), size = 74 - t * 30;
      b.oval(g.tx, FLOOR + 3, size, 9, css([255, 150, 90], 0.2 + t * 0.4));
      if (taut(w)) b.ring(g.tx, FLOOR - 20, 9 + 4 * Math.sin(clock * 9), css(GOLD, 0.8), 3);
    }
    cog(b, g.x, g.y, g.spin * 2, g.back);
  }
  const jolt = flash * 14;
  c.save();
  c.translate(m.x + Math.sin(clock * 60) * jolt, m.y + Math.cos(clock * 47) * jolt);
  b.glow(brass, 0, 0, 340, 0.55 + flash * 0.45);
  // Pendulum.
  const swing = Math.sin(clock * 1.2 * Math.PI) * 0.4;
  b.line([[0, r - 10], [Math.sin(swing) * 90, r + 96]], css(mix(brass, [60, 26, 26], 0.35)), 8);
  b.disc(Math.sin(swing) * 90, r + 100, 24, css(brass));
  b.disc(Math.sin(swing) * 90, r + 100, 13, css(mix(brass, WHITE, 0.5)));
  const beat = clock * 1.2, tick = Math.floor(beat) + 1 - (1 - (beat % 1)) ** 6;
  for (const side of [-1, 1]) b.gear(side * 132, 26, 56, 12, (side * tick * tau) / 12, css(mix(brass, [70, 30, 30], 0.42)));
  b.gear(0, 0, r + 26, 24, (tick * tau) / 24, css(mix(brass, [70, 30, 30], 0.3)), 0.7);
  b.disc(0, 0, r, css(brass));
  const g = c.createRadialGradient(-30, -40, 10, 0, 0, r);
  g.addColorStop(0, css(mix([255, 246, 220], WHITE, flash)));
  g.addColorStop(1, css(mix([236, 190, 134], WHITE, flash)));
  b.disc(0, 0, r - 13, "#000");
  c.fillStyle = g;
  c.fill();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * tau, on = k % 3 === 0;
    b.line([[Math.cos(a) * (r - 34), Math.sin(a) * (r - 34)], [Math.cos(a) * (r - 24), Math.sin(a) * (r - 24)]], "#5b2f2c", on ? 7 : 3.5);
  }
  // Cracks appear with each blow.
  for (let k = 0; k < m.max - m.hp; k++) {
    const a = 0.7 + k * 1.9;
    b.line([0, 1, 2, 3].map((j) => [Math.cos(a + (noise(k * 7 + j) - 0.5) * 0.5) * (r - 14 - j * 20), Math.sin(a + (noise(k * 7 + j) - 0.5) * 0.5) * (r - 14 - j * 20)]), css([91, 47, 44], 0.75 * (1 - calm)), 3);
  }
  const frozen = w.lights.findIndex((l) => l.frozen > 0), stopped = frozen >= 0;
  if (stopped) {
    b.glow(TINTS[frozen], 0, 0, 190, 0.9);
    b.ring(0, 0, r - 20, css(TINTS[frozen]), 8, -Math.PI / 2, -Math.PI / 2 + tau * clamp(w.lights[frozen].frozen / 2.7));
  }
  // Its hands are its brows: they frown, then relax.
  for (const side of [-1, 1]) {
    const frown = side * (0.22 * calm - 0.42 * (1 - calm));
    c.save();
    c.translate(side * 38, -16);
    if (calm > 0.5) b.ring(0, 4, 13, "#5b2f2c", 6, Math.PI * 1.1, Math.PI * 1.9);
    else {
      b.oval(0, 2, 14, flash > 0.3 ? 4 : 18, "#4a2324");
      b.disc(clamp((w.lights[0].x + w.lights[1].x) / 2 - m.x, -300, 300) / 60, 5, 5, css([255, 214, 140]));
    }
    c.rotate(frown);
    b.box(-24, -31, 48, 9, 4, "#5b2f2c");
    c.restore();
  }
  b.ring(0, calm > 0.5 ? 34 : 62, 24, "#5b2f2c", 6, calm > 0.5 ? 0.15 * Math.PI : 1.15 * Math.PI, calm > 0.5 ? 0.85 * Math.PI : 1.85 * Math.PI);
  b.disc(0, 14, 8, "#5b2f2c");
  c.restore();
}

function eclipse(b: Brush, w: World, m: Boss, calm: number, flash: number) {
  const { c, clock } = b, r = 118, wounds = m.max - m.hp;
  const open = clamp((calm - 0.35) * 1.8);
  // The moon waits behind, and shows a little more after each wound.
  moon(b, m.x, m.y, r * (0.96 + calm * 0.25), 0.35 + wounds * 0.12 + calm * 0.5, open, false);
  if (calm < 0.98) {
    const slide = wounds * 20 + (m.mode === "final" ? 18 + Math.sin(clock * 3) * 4 : 0) + calm * 320;
    const x = m.x + slide, y = m.y - slide * 0.42;
    c.globalAlpha = 1 - calm;
    c.save();
    c.translate(x, y);
    c.globalCompositeOperation = "lighter";
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * tau + clock * 0.08, long = r + 34 + noise(k) * 60 + Math.sin(clock * 2.4 + k * 2) * 20 + m.charge * 60 + flash * 60;
      c.fillStyle = css(mix([170, 40, 90], [255, 150, 110], noise(k + 4)), 0.16 + flash * 0.2);
      c.beginPath();
      c.moveTo(Math.cos(a - 0.13) * r * 0.9, Math.sin(a - 0.13) * r * 0.9);
      c.lineTo(Math.cos(a) * long, Math.sin(a) * long);
      c.lineTo(Math.cos(a + 0.13) * r * 0.9, Math.sin(a + 0.13) * r * 0.9);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
    b.glow([255, 90, 110], 0, 0, 330, 0.6 + flash * 0.4);
    b.disc(0, 0, r, "#07040d");
    b.ring(0, 0, r, css(mix([255, 120, 120], WHITE, flash)), 4);
    // A single slit eye follows the pair.
    const wide = m.mode === "hurt" ? 0.15 : m.charge > 0 ? 1.4 : 0.8 + 0.1 * Math.sin(clock * 2);
    b.glow([255, 80, 90], 0, 6, 100, 0.8);
    b.oval(0, 6, 54, 21 * wide, "#ff9a86");
    b.oval(0, 6, 9, 20 * wide, "#1a0510");
    c.restore();
    c.globalAlpha = 1;
  }
  if (m.mode === "beam") {
    const t = clamp(m.t / 0.5);
    for (const i of wanted(m)) {
      const p = levelOf(w).crystals[i];
      for (const [size, a] of [[26, 0.25], [9, 0.9]]) b.line([[p.x, p.y], [p.x + (m.x - p.x) * t, p.y + (m.y - p.y) * t]], css([255, 240, 190], a), size * (1 + 0.2 * Math.sin(clock * 40)));
    }
  }
  for (const ray of m.rays) {
    if (ray.t < 0) continue;
    const strike = ray.t >= RAY_WARN, fade = strike ? clamp(1 - (ray.t - RAY_WARN) / 0.5) : 0, t = clamp(ray.t / RAY_WARN);
    if (!strike) {
      c.fillStyle = css([255, 80, 110], 0.05 + t * 0.12);
      c.fillRect(ray.x - 48, -300, 96, FLOOR + 300);
      for (const side of [-1, 1]) b.line([[ray.x + side * 48 * (1.6 - t * 0.6), -300], [ray.x + side * 48 * (1.6 - t * 0.6), FLOOR]], css([255, 130, 150], 0.25 + t * 0.6), 2 + t * 2);
      b.oval(ray.x, FLOOR + 2, 48, 8, css([255, 110, 140], 0.3 + t * 0.4));
    } else {
      const wide = 52 * (0.3 + 0.7 * fade);
      for (let k = 0; k < 5; k++) b.glow([255, 60, 100], ray.x, 60 + k * 150, 170, 0.7 * fade);
      c.fillStyle = css([12, 2, 16], fade);
      c.fillRect(ray.x - wide, -300, wide * 2, FLOOR + 300);
      for (const side of [-1, 1]) b.line([[ray.x + side * wide, -300], [ray.x + side * wide, FLOOR]], css([255, 190, 190], fade), 5);
    }
  }
}

/** Darkness closing in: only two lights together can push it back. */
export function nova(b: Brush, w: World, lights: readonly { x: number; y: number }[]) {
  const m = w.boss;
  if (!m || m.kind !== "eclipse") return;
  if (m.charge <= 0 || m.mode !== "fight") return;
  const { c, clock } = b, [p, q] = lights, near = Math.hypot(p.x - q.x, p.y - q.y) < HUDDLE;
  const t = m.charge, x = (p.x + q.x) / 2, y = (p.y + q.y) / 2, r = 1500 * (1 - t) ** 1.6 + 130;
  const g = c.createRadialGradient(x, y, r * 0.55, x, y, r);
  g.addColorStop(0, "rgba(6,2,14,0)");
  g.addColorStop(1, `rgba(6,2,14,${0.5 + t * 0.45})`);
  c.fillStyle = g;
  c.fillRect(x - 2400, y - 1600, 4800, 3200);
  const beat = 1 + 0.05 * Math.sin(clock * (8 + t * 20));
  if (near) {
    b.glow(GOLD, x, y, 230, 0.6);
    b.ring(x, y, 92 * beat, css(GOLD, 0.95), 5);
  } else {
    // Two halves of one circle ask to be closed.
    const a = Math.atan2(q.y - p.y, q.x - p.x);
    b.ring(p.x, p.y, 58 * beat, css(EMBER, 0.9), 5, a + Math.PI / 2, a + Math.PI * 1.5);
    b.ring(q.x, q.y, 58 * beat, css(MIST, 0.9), 5, a - Math.PI / 2, a + Math.PI / 2);
    b.c.setLineDash([2, 16]);
    b.c.lineDashOffset = 0;
    b.line([[p.x, p.y], [q.x, q.y]], css(WHITE, 0.7), 5);
    b.c.setLineDash([]);
  }
}
/** Time stopped around a light. */
export function stopped(b: Brush, x: number, y: number, left: number, who: number) {
  if (left <= 0) return;
  b.glow(VIOLET, x, y, 100, 0.5);
  b.box(x - 32, y - 40, 64, 72, 16, "rgba(236,226,255,.26)");
  b.c.strokeStyle = "rgba(255,255,255,.8)";
  b.c.lineWidth = 3;
  b.c.stroke();
  b.ring(x, y - 62, 13, css(TINTS[who]), 4, -Math.PI / 2, -Math.PI / 2 + tau * clamp(left / 2.7));
}
