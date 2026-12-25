import { conducts, flowersOf, levelOf, pinned, type World } from "./engine";
import { wanted } from "./bosses";
import type { Hint } from "./levels";
import { PALETTES } from "./backdrop";
import { Brush, EMBER, GOLD, MIST, TINTS, VIOLET, WHITE, clamp, css, mix, noise, type RGB } from "./paint";

export interface View {
  left: number;
  right: number;
  dawn: number;
  /** On the title, the ground runs on under the panel instead of ending at a wall. */
  title: boolean;
}
/** What each player presses, as shown inside the pictograms. */
export type Keys = { jump: string; grip: string };
const inside = (v: View, x: number, margin = 0) => x > v.left - margin && x < v.right + margin;

export function solids(b: Brush, w: World, v: View) {
  const { c, clock } = b, level = levelOf(w), p = PALETTES[level.biome];
  const pans = level.scales.flatMap((s) => [s.a, s.b]);
  for (const { a, b: other } of level.scales) {
    // The two pans hang from one beam that leans with them.
    const A = w.solids[a], B = w.solids[other], wa = level.solids[a].w / 2, top = 210;
    const lean = clamp((A.y - B.y) / 260, -1, 1) * 24;
    const ax = A.x + wa, bx = B.x + wa, metal = css(mix(p.rim, [40, 40, 60], 0.4));
    b.line([[(ax + bx) / 2, -900], [(ax + bx) / 2, top]], metal, 6);
    b.line([[ax, top + lean], [bx, top - lean]], metal, 12);
    for (const [x, y, dy] of [[ax, A.y, lean], [bx, B.y, -lean]])
      for (const side of [-1, 1]) b.line([[x, top + dy], [x + side * (wa - 8), y + 4]], css(p.rim, 0.5), 2.5);
    b.disc((ax + bx) / 2, top, 13, css(GOLD));
  }
  level.solids.forEach((solid, i) => {
    let s = solid, { x } = w.solids[i];
    const { y, shift } = w.solids[i];
    if (v.title && x < 0) return;
    if (v.title && x === 0) s = { ...s, x: (x = -1600), w: s.w + 1600 };
    if (x + s.w < v.left || x > v.right) return;
    const light = (color: RGB, dawn: RGB, a = 1) => css(mix(color, dawn, v.dawn * 0.55), a);
    if (s.only !== undefined) {
      // A panel of coloured light, solid for one of the two only.
      const tint = TINTS[s.only], pulse = 0.5 + 0.12 * Math.sin(clock * 2 + x);
      b.glow(tint, x + s.w / 2, y + 12, 120, pulse * 0.7);
      b.box(x, y, s.w, s.h, 14, css(tint, 0.42));
      b.box(x, y, s.w, 7, 5, css(mix(tint, WHITE, 0.45)));
      return;
    }
    if (s.door) {
      const g = c.createLinearGradient(x, 0, x + s.w, 0);
      g.addColorStop(0, light(mix(p.face, p.rim, 0.35), p.rim));
      g.addColorStop(1, light(p.face, p.rim));
      b.box(x, y, s.w, s.h, 10, g);
      for (let k = 0; k < 4; k++) b.box(x + 7, y + 20 + k * 62, s.w - 14, 44, 8, css(p.deep, 0.5));
      s.signals!.forEach((name, k) => {
        const on = w.signals[name] || shift > 0, cy = y + s.h - 50 - k * 34;
        b.disc(x + s.w / 2, cy, 9, css(on ? GOLD : p.deep));
        if (on) b.glow(GOLD, x + s.w / 2, cy, 60, 0.8);
        else b.ring(x + s.w / 2, cy, 9, css(p.rim, 0.7), 2);
      });
      return;
    }
    const floats = s.move || s.signals || pans.includes(i);
    const g = c.createLinearGradient(0, y, 0, y + Math.min(520, s.h));
    g.addColorStop(0, light(mix(p.face, p.rim, 0.12), p.farDawn));
    g.addColorStop(floats ? 1 : 0.4, light(mix(p.face, p.deep, 0.4), p.nearDawn));
    if (!floats) g.addColorStop(1, light(p.deep, p.nearDawn));
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(x, y, s.w, s.h, floats ? 15 : [14, 14, 0, 0]);
    c.fill();
    if (y > -2000) b.box(x, y, s.w, 9, 5, light(p.rim, mix(p.rim, WHITE, 0.3)));
    if (floats) {
      b.glow(s.signals && shift > 0 ? GOLD : MIST, x + s.w / 2, y + s.h, s.w * 0.55, 0.35);
      return;
    }
    // Set stones, gears or leaves give the large faces some scale.
    for (let n = 0; n < s.w / 75; n++) {
      const px = x + 34 + noise(n + s.x) * (s.w - 68), py = y + 52 + noise(n + s.x + 7) * Math.min(420, s.h - 90);
      const size = 9 + noise(n) * 17, fill = css(p.rim, 0.075);
      if (level.biome === "clock") b.gear(px, py, size * 1.7, 9, n + clock * 0.2 * (n % 2 ? 1 : -1), fill);
      else if (level.biome === "glass") {
        b.oval(px - size * 0.5, py, size, size * 0.42, fill, 0.6);
        b.oval(px + size * 0.5, py, size, size * 0.42, fill, -0.6);
      } else if (level.biome === "tower") b.box(px - size, py - size * 0.4, size * 2.4, size, 4, fill);
      else b.oval(px, py, size, size * 0.62, fill, 0.3);
    }
  });
}

export function machinery(b: Brush, w: World, v: View) {
  const { c, clock } = b, level = levelOf(w);
  level.plates.forEach((p, i) => {
    if (!inside(v, p.x, 100)) return;
    const down = w.plates[i], tint: RGB = down ? GOLD : [186, 196, 240];
    b.glow(tint, p.x, p.y - 4, down ? 120 : 70, down ? 0.75 : 0.3);
    b.box(p.x - p.w / 2, p.y - (down ? 3 : 10), p.w, 12, 6, css(tint));
  });
  level.blades.forEach((blade, i) => {
    if (!inside(v, blade.x, 60)) return;
    const on = w.blades[i], tall = blade.bottom - blade.top;
    if (on) {
      for (let k = 0; k < 6; k++) b.glow(VIOLET, blade.x, blade.top + (k + 0.5) * (tall / 6), 78, 0.5);
      for (const [size, color] of [[12, css(VIOLET, 0.4)], [4, "#f1e2ff"]] as const) {
        const points = [];
        for (let y = blade.top; y <= blade.bottom; y += 14) points.push([blade.x + Math.sin(y * 0.07 + clock * 11) * 3.5, y]);
        b.line(points, color, size);
      }
    }
    for (const y of [blade.top, blade.bottom]) b.gear(blade.x, y, 19, 8, clock * (on ? 3 : 0.5), css(on ? [196, 150, 255] : [104, 92, 140]));
  });

  const needed = w.boss?.kind === "eclipse" ? wanted(w.boss) : null;
  const quiet = w.boss && (w.boss.mode === "final" || w.boss.mode === "calm");
  if (!quiet) level.sources.forEach((s) => {
    const p = pinned(w, s);
    if (!inside(v, p.x, 80)) return;
    b.glow(GOLD, p.x, p.y, 105 + Math.sin(clock * 3) * 9, 0.8);
    c.save();
    c.translate(p.x, p.y);
    c.scale(1.35, 1.35);
    c.rotate(clock * 0.5);
    for (let k = 0; k < 6; k++) {
      c.rotate(Math.PI / 3);
      b.oval(0, -14, 4.5, 9, css(GOLD));
    }
    c.restore();
    b.disc(p.x, p.y, 12, "#fffbe8");
    b.ring(p.x, p.y, 34 + ((clock * 22) % 26), css(GOLD, 0.7 * (1 - ((clock * 22) % 26) / 26)), 3);
  });
  if (!quiet) level.crystals.forEach((s, i) => {
    const p = pinned(w, s);
    if (!inside(v, p.x, 80)) return;
    const boss = w.boss, lit = boss ? clamp(boss.lit[i] / 4) : w.crystals[i] * 0.8;
    const active = !needed || needed.includes(i);
    const charge = Math.max(lit, w.crystals[i] * 0.7), size = 19 + charge * 4;
    b.glow(charge > 0 ? GOLD : MIST, p.x, p.y, 60 + charge * 60, active ? 0.35 + charge * 0.35 + 0.12 * Math.sin(clock * 4) : 0.06);
    c.save();
    c.translate(p.x, p.y);
    c.globalAlpha = active ? 1 : 0.28;
    c.beginPath();
    for (const [x, y] of [[0, -1.2], [0.72, -0.2], [0, 1.2], [-0.72, -0.2]]) c.lineTo(x * size, y * size);
    c.closePath();
    c.fillStyle = css(mix([70, 96, 150], [255, 236, 170], charge));
    c.fill();
    c.strokeStyle = css(mix([170, 214, 255], WHITE, charge));
    c.lineWidth = 2.5;
    c.lineJoin = "round";
    c.stroke();
    b.line([[-0.72 * size, -0.2 * size], [0, 0.1 * size], [0.72 * size, -0.2 * size]], css(WHITE, 0.55), 1.6);
    c.restore();
    if (boss && boss.lit[i] > 0) b.ring(p.x, p.y, 34, css(GOLD, 0.9), 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(boss.lit[i] / (boss.hp === 1 ? 28 : 18)));
  });
}
/** Sparks run along the thread while it carries light. */
export const carrying = (w: World) => levelOf(w).crystals.some((s) => conducts(w, pinned(w, s)));

export function hangings(b: Brush, w: World, v: View) {
  const { c, clock } = b, level = levelOf(w);
  const final = w.boss?.mode === "final" || w.boss?.mode === "calm";
  const held = (kind: string, ref: number) => w.lights.some((l) => l.hold?.kind === kind && l.hold.ref === ref);
  const draw = (p: { x: number; y: number; only?: 0 | 1 }, on: boolean, handle: boolean) => {
    if (!inside(v, p.x, 60)) return;
    const swing = Math.sin(clock * 0.8 + p.x) * 1.3, tint = p.only === undefined ? GOLD : TINTS[p.only];
    const string = c.createLinearGradient(0, p.y - 420, 0, p.y);
    string.addColorStop(0, "rgba(210,220,255,0)");
    string.addColorStop(1, "rgba(210,220,255,.42)");
    c.strokeStyle = string;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(p.x, p.y - 420);
    c.lineTo(p.x + swing, p.y - 26);
    c.stroke();
    b.glow(tint, p.x, p.y, on ? 165 : 122, on ? 0.6 : 0.4 + Math.sin(clock * 1.6 + p.x) * 0.06);
    c.save();
    c.translate(p.x + swing, p.y);
    if (handle) {
      const pulse = 1 + 0.08 * Math.sin(clock * 4);
      b.ring(0, 0, 21 * pulse, css(on ? [255, 246, 214] : GOLD), 7);
    } else {
      const g = c.createLinearGradient(0, -26, 0, 26);
      g.addColorStop(0, css(mix(tint, WHITE, on ? 0.7 : 0.3)));
      g.addColorStop(1, css(mix(tint, [150, 60, 60], on ? 0.05 : 0.28)));
      b.oval(0, 0, 25, 27, "#000");
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "rgba(90,50,60,.3)";
      c.lineWidth = 1.6;
      for (const k of [0.4, 0.8]) {
        c.beginPath();
        c.ellipse(0, 0, 25 * k, 27, 0, 0, Math.PI * 2);
        c.stroke();
      }
      b.box(-11, -30, 22, 6, 2, "#3a2b46");
      b.box(-9, 24, 18, 5, 2, "#3a2b46");
    }
    c.restore();
  };
  if (!final) level.lanterns.forEach((p, i) => draw(p, held("lantern", i), false));
  if (!level.boss || final) level.handles.forEach((p, i) => draw(p, held("handle", i), true));
}

export function lamps(b: Brush, w: World, v: View, open: number[]) {
  const { c } = b;
  levelOf(w).lamps.forEach((p, i) => {
    if (!inside(v, p.x, 200)) return;
    const t = open[i];
    b.glow(GOLD, p.x, p.y - 96, 90 + t * 260, 0.08 + t * 0.62);
    c.strokeStyle = css(mix([78, 88, 140], [116, 92, 122], t));
    c.lineWidth = 7;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.quadraticCurveTo(p.x - 7, p.y - 50, p.x, p.y - 82);
    c.stroke();
    for (const k of [-1, 1])
      b.oval(p.x + k * (6 + t * 13), p.y - 92 + t * 5, 10, 21, css(mix([94, 104, 160], [255, 158, 142], t)), k * (0.12 + t * 0.7));
    b.disc(p.x, p.y - 97, 8 + t * 6, css(mix([124, 134, 190], [255, 240, 190], t)));
  });
}

export function plants(b: Brush, w: World, v: View, bloom: number[]) {
  const { c, clock } = b, { petals, rim } = PALETTES[levelOf(w).biome];
  flowersOf(w).forEach((p, i) => {
    if (!inside(v, p.x, 40)) return;
    const raw = bloom[i];
    // A small overshoot makes each flower pop open.
    const t = raw === 1 ? 1 : 1 - (1 - raw) ** 3 + Math.sin(raw * Math.PI) * 0.22;
    const tall = 20 + noise(i) * 30;
    // Lights brush the stems aside as they pass.
    let push = 0;
    for (const l of w.lights) {
      const d = p.x - l.x;
      if (Math.abs(d) < 60 && Math.abs(p.y - l.y) < 60) push += Math.sign(d || 1) * (1 - Math.abs(d) / 60) * 13;
    }
    const lean = Math.sin(clock * 1.3 + i) * (2 + 3 * t) + (noise(i + 5) - 0.5) * 9 + push;
    const hx = p.x + lean, hy = p.y - tall * (0.62 + 0.38 * t), petal = petals[i % petals.length];
    if (raw > 0) b.oval(p.x, p.y + 4, 27 * raw, 5, `rgba(122,220,178,${0.5 * raw})`);
    c.strokeStyle = css(mix(mix(rim, [40, 40, 80], 0.45), [104, 206, 158], t));
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.quadraticCurveTo(p.x, p.y - tall * 0.5, hx, hy);
    c.stroke();
    if (i % 3 === 0) {
      c.beginPath();
      c.moveTo(p.x - 7, p.y);
      c.quadraticCurveTo(p.x - 8, p.y - 11, p.x - 13 - 4 * t, p.y - 15);
      c.stroke();
    }
    const fill = css(mix(mix(rim, [40, 40, 80], 0.2), petal, t));
    if (t < 0.25) return b.oval(hx, hy, 4, 7, fill);
    const count = 5 + (i % 2);
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + i;
      b.disc(hx + Math.cos(a) * 6.5 * t, hy + Math.sin(a) * 6.5 * t, 5 * t, fill);
    }
    b.disc(hx, hy, 3.6 * t, "#fff6cf");
  });
}

// --- Pictograms ------------------------------------------------------------
function mini(b: Brush, who: 0 | 1, x: number, y: number, held = false) {
  b.glow(TINTS[who], x, y, 32, 0.5);
  b.disc(x, y, 9, css(mix(TINTS[who], WHITE, 0.35)));
  for (const s of [-1, 1]) b.oval(x + s * 2.8, y - 1, 1.3, 2.2, "#2b2143");
  if (held) b.ring(x, y, 13, css(TINTS[who]), 2.4);
}
const string = (b: Brush, x1: number, y1: number, x2: number, y2: number, sag = 0) => {
  const c = b.c;
  c.strokeStyle = "#fff7e2";
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2);
  c.stroke();
};
/** A keycap or controller button, tinted for its player. */
export function keycap(b: Brush, label: string, x: number, y: number, who: 0 | 1, pressed = false) {
  const c = b.c;
  c.font = '700 19px "Inter Variable", sans-serif';
  const w = Math.max(36, c.measureText(label).width + 20), dy = pressed ? 3 : 0;
  b.box(x - w / 2, y - 14, w, 36, 11, css(mix(TINTS[who], [20, 20, 50], 0.62)));
  b.box(x - w / 2, y - 18 + dy, w, 36, 11, css(mix(TINTS[who], WHITE, 0.12)));
  c.fillStyle = "#231a3c";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(label, x, y + 1 + dy);
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
}
const smooth = (t: number) => {
  const v = clamp(t);
  return v * v * (3 - 2 * v);
};
/** Shows a move instead of describing it: a two-second loop played by both lights. */
export function hint(b: Brush, h: Hint, alpha: number, keys: readonly [Keys, Keys]) {
  if (alpha <= 0) return;
  const { c, clock } = b, t = (clock / 2.6) % 1, floor = 34;
  const labels = h.kind === "jump" ? "jump" : ["grip", "pull", "scale"].includes(h.kind) ? "grip" : null;
  c.save();
  c.translate(h.x, h.y);
  c.globalAlpha = alpha;
  b.box(-134, -66, 268, 132, 30, "rgba(10,12,34,.62)");
  c.strokeStyle = "rgba(255,255,255,.14)";
  c.lineWidth = 2;
  c.stroke();
  const ground = (x: number, y: number, w: number) => b.box(x, y, w, 7, 3.5, "rgba(200,212,255,.55)");
  const lantern = (x: number, y: number) => b.oval(x, y, 11, 12, css(GOLD));
  if (h.kind === "jump") {
    ground(-110, floor + 9, 220);
    b.box(-16, floor - 21, 32, 32, 5, "rgba(200,212,255,.55)");
    const x = -84 + 168 * smooth(t * 1.3), y = floor - Math.sin(clamp((t - 0.12) * 1.75) * Math.PI) * 62;
    mini(b, 0, x, y);
  } else if (h.kind === "grip") {
    const up = smooth(t * 3), hold = t > 0.32;
    ground(-110, floor + 9, 110);
    lantern(38, -30);
    mini(b, 0, -58 + 96 * up, hold ? -10 : floor - 66 * up, hold);
  } else if (h.kind === "pull") {
    const up = smooth((t - 0.2) * 2);
    ground(6, -12, 110);
    ground(-110, floor + 9, 100);
    string(b, 40, -21, -14, floor - 60 * up, 0);
    mini(b, 0, 40, -21, true);
    mini(b, 1, -14, floor - 60 * up);
    b.line([[84, -52], [84, -30]], css(EMBER), 5);
    b.line([[76, -38], [84, -30], [92, -38]], css(EMBER), 5);
  } else if (h.kind === "cut") {
    const x = 74 - 148 * smooth(t * 1.4);
    if (t < 0.36) {
      b.glow(VIOLET, 0, 0, 40, 0.7);
      b.disc(0, 0, 15, "#1a0f30");
      b.ring(0, 0, 15, css(VIOLET), 2.4);
    } else b.ring(0, 0, 15 + (t - 0.36) * 70, css(VIOLET, clamp(1 - (t - 0.36) * 3)), 3);
    string(b, x, -46, x, 46);
    mini(b, 0, x, -46);
    mini(b, 1, x, 46);
  } else if (h.kind === "both") {
    for (const side of [-1, 1]) b.ring(side * 52, -18, 14, css(GOLD), 5);
    const up = smooth(t * 2.4), y = floor - (floor + 2) * up;
    string(b, -52, y, 52, y, 12 * (1 - up));
    mini(b, 0, -52, y, up === 1);
    mini(b, 1, 52, y, up === 1);
  } else if (h.kind === "plate") {
    const open = smooth(t * 4) * (1 - smooth((t - 0.88) * 9));
    ground(-110, floor + 9, 220);
    b.box(-84, floor + 5 + open * 3, 42, 6, 3, css(GOLD));
    b.box(6, floor - 50 - open * 40, 11, 58, 4, "rgba(200,212,255,.8)");
    mini(b, 0, -63, floor);
    mini(b, 1, -26 + 112 * smooth((t - 0.25) * 1.8), floor);
  } else if (h.kind === "colors") {
    b.box(-104, floor - 4, 78, 13, 6, css(EMBER, 0.6));
    b.box(26, floor - 4, 78, 13, 6, css(MIST, 0.6));
    const hop = Math.abs(Math.sin(t * Math.PI * 2)) * 22;
    mini(b, 0, -65, floor - 13 - hop);
    mini(b, 1, 65, floor - 13 - hop);
  } else if (h.kind === "current") {
    const d = 34 + 56 * smooth(t * 2), live = d > 86;
    string(b, -d, floor - 16, d, floor - 16, 10 * (1 - smooth(t * 2)));
    b.glow(GOLD, -62, floor - 16, 34, 0.9);
    b.disc(-62, floor - 16, 7, "#fffbe8");
    if (live) b.glow(GOLD, 62, floor - 16, 52, 1);
    c.save();
    c.translate(62, floor - 16);
    c.rotate(Math.PI / 4);
    b.box(-8, -8, 16, 16, 2, css(live ? GOLD : [120, 150, 210]));
    c.restore();
    mini(b, 0, -d - 4, floor - 16);
    mini(b, 1, d + 4, floor - 16);
  } else if (h.kind === "scale") {
    const dip = smooth(t * 2.4) * 24;
    b.line([[-56, -44 + dip * 0.3], [56, -44 - dip * 0.3]], "rgba(200,212,255,.8)", 5);
    for (const [x, y] of [[-56, 24 + dip], [56, 24 - dip]]) {
      b.line([[x, -44], [x, y]], "rgba(200,212,255,.4)", 2);
      ground(x - 32, y, 64);
    }
    mini(b, 0, -56, 14 + dip, true);
    mini(b, 1, 56, 14 - dip);
  } else {
    // A moth caught, or a cog bounced, by a tight thread.
    const y = h.kind === "apart" ? Math.min(floor - 4, -50 + 150 * t) : t < 0.45 ? -58 + ((floor + 44) * t) / 0.45 : floor - 14 - (t - 0.45) * 240;
    const hit = h.kind === "apart" ? y >= floor - 4 : Math.abs(t - 0.45) < 0.1;
    string(b, -72, floor, 72, floor, hit ? 13 : 0);
    if (y > -62) {
      if (h.kind === "apart") for (const s of [-1, 1]) b.oval(s * 13, y - 6, 15, 9, css([214, 120, 190]), s * 0.5 * Math.cos(clock * (hit ? 26 : 12)));
      else b.gear(0, y, 15, 8, clock * 5, css([226, 164, 98]));
    }
    mini(b, 0, -72, floor, hit && h.kind === "apart");
    mini(b, 1, 72, floor, hit && h.kind === "apart");
  }
  if (labels) {
    const down = t > 0.1 && t < (labels === "jump" ? 0.4 : 0.95), pull = h.kind === "pull" ? " ↓" : "";
    keycap(b, keys[0][labels] + pull, -52, 94, 0, down);
    keycap(b, keys[1][labels] + pull, 52, 94, 1, down);
  }
  c.restore();
}
