import type { Biome } from "./levels";
import { Brush, GOLD, clamp, css, mix, noise, wrap, type RGB } from "./paint";

export interface Palette {
  sky: [RGB, RGB, RGB];
  dawn: [RGB, RGB, RGB];
  far: RGB;
  near: RGB;
  farDawn: RGB;
  nearDawn: RGB;
  /** Lit edge, face and depth of the ground. */
  rim: RGB;
  face: RGB;
  deep: RGB;
  petals: RGB[];
  dust: RGB;
}
export const PALETTES: Record<Biome, Palette> = {
  garden: {
    sky: [[9, 12, 38], [24, 30, 72], [38, 44, 92]], dawn: [[38, 50, 112], [104, 92, 158], [248, 160, 140]],
    far: [28, 34, 82], near: [13, 17, 48], farDawn: [124, 98, 162], nearDawn: [50, 52, 106],
    rim: [104, 122, 192], face: [42, 50, 106], deep: [11, 14, 40],
    petals: [[255, 150, 170], [255, 214, 120], [150, 226, 255], [196, 164, 255]], dust: [170, 200, 255],
  },
  moth: {
    sky: [[18, 8, 34], [52, 22, 68], [96, 42, 86]], dawn: [[62, 44, 104], [168, 92, 132], [255, 186, 140]],
    far: [62, 30, 78], near: [18, 8, 32], farDawn: [148, 82, 128], nearDawn: [58, 32, 72],
    rim: [172, 104, 168], face: [62, 32, 78], deep: [16, 7, 28],
    petals: [[255, 176, 120], [255, 132, 160], [255, 220, 150], [220, 150, 255]], dust: [255, 180, 210],
  },
  glass: {
    sky: [[3, 24, 32], [8, 52, 58], [22, 88, 80]], dawn: [[18, 74, 84], [74, 146, 126], [236, 220, 150]],
    far: [16, 68, 68], near: [4, 26, 32], farDawn: [88, 156, 128], nearDawn: [20, 70, 70],
    rim: [92, 188, 164], face: [18, 70, 72], deep: [4, 22, 28],
    petals: [[255, 244, 214], [255, 158, 190], [150, 255, 214], [255, 214, 120]], dust: [170, 255, 220],
  },
  clock: {
    sky: [[22, 12, 14], [66, 34, 28], [118, 62, 40]], dawn: [[84, 48, 52], [186, 106, 76], [255, 214, 150]],
    far: [88, 48, 38], near: [28, 14, 14], farDawn: [172, 100, 74], nearDawn: [76, 40, 36],
    rim: [218, 156, 98], face: [86, 48, 38], deep: [24, 12, 12],
    petals: [[255, 206, 120], [255, 160, 110], [255, 238, 190], [200, 226, 220]], dust: [255, 206, 140],
  },
  tower: {
    sky: [[10, 14, 46], [44, 52, 116], [112, 108, 176]], dawn: [[54, 72, 150], [150, 136, 206], [255, 198, 184]],
    far: [70, 78, 146], near: [22, 26, 70], farDawn: [160, 142, 204], nearDawn: [72, 74, 140],
    rim: [168, 180, 240], face: [58, 66, 132], deep: [16, 20, 58],
    petals: [[255, 255, 255], [190, 210, 255], [255, 190, 210], [255, 226, 160]], dust: [220, 228, 255],
  },
  eclipse: {
    sky: [[3, 3, 10], [16, 8, 30], [58, 16, 44]], dawn: [[48, 62, 132], [150, 128, 190], [255, 206, 160]],
    far: [38, 14, 46], near: [8, 4, 16], farDawn: [140, 104, 160], nearDawn: [56, 46, 98],
    rim: [196, 84, 120], face: [48, 18, 50], deep: [8, 4, 14],
    petals: [[255, 236, 190], [255, 170, 190], [170, 220, 255], [220, 190, 255]], dust: [255, 150, 170],
  },
};

export interface Frame {
  width: number;
  height: number;
  camX: number;
  camY: number;
  /** 0 at night, 1 once the chapter is awake. */
  dawn: number;
  opened: number;
}

/** Sky, moon and three parallax layers, drawn in screen space. */
export function backdrop(b: Brush, biome: Biome, f: Frame) {
  const { c, clock } = b, { width, height, dawn: d } = f, p = PALETTES[biome], u = height / 900, wide = width / u;
  const g = c.createLinearGradient(0, 0, 0, height);
  p.sky.forEach((color, i) => g.addColorStop([0, 0.55, 1][i], css(mix(color, p.dawn[i], d))));
  c.fillStyle = g;
  c.fillRect(0, 0, width, height);
  c.save();
  c.scale(u, u);
  const tone = (t: number, a = 1) => css(mix(mix(p.far, p.farDawn, d), mix(p.near, p.nearDawn, d), t), a);

  if (biome !== "glass" && biome !== "clock") {
    for (let i = 0; i < 120; i++) {
      const spin = biome === "eclipse" ? clock * (4 + noise(i) * 9) : 0;
      const x = wrap(noise(i) * (wide + 200) - f.camX * 0.03 + spin, wide + 200) - 100;
      c.fillStyle = `rgba(226,234,255,${(0.35 + 0.35 * Math.sin(clock * (0.6 + noise(i + 9)) + i)) * (1 - d * 0.6)})`;
      const s = 1 + noise(i + 40) * 1.8;
      c.fillRect(x, noise(i + 80) * 580, s, s);
    }
  }
  if (biome === "garden" || biome === "tower") {
    const x = wide * (0.73 - 0.23 * f.opened);
    // She only smiles in her sleep: her eyes open once the eclipse is over.
    moon(b, x, 243 + 27 * f.opened, 112 + 70 * f.opened, d, f.opened * 0.3);
  }
  if (biome === "moth") {
    b.glow([255, 170, 150], wide / 2, 330, 620, 0.5);
    b.disc(wide / 2, 330, 235, css(mix([196, 104, 128], [255, 214, 160], d), 0.5));
    b.disc(wide / 2, 330, 222, css(mix([232, 140, 146], [255, 206, 158], d), 0.55 - d * 0.2));
  }
  if (biome === "eclipse") aurora(b, wide, d);
  if (biome === "glass") greenhouse(b, wide, f, tone);
  if (biome === "clock") works(b, wide, f, tone);

  for (let layer = 0; layer < 3; layer++) {
    const depth = [0.08, 0.17, 0.32][layer], t = layer / 2;
    const drop = clamp((f.camY - 480) * depth * 0.5, -260, 260);
    const base = 585 + layer * 88 - drop;
    const scroll = f.camX * depth;
    const line = (x: number) => base
      - Math.sin(x * 0.0031 + layer * 2.1) * (66 - layer * 14)
      - Math.sin(x * 0.0083 + layer * 4) * 24 - Math.sin(x * 0.021 + layer) * 6;
    c.fillStyle = tone(t);
    c.beginPath();
    c.moveTo(0, 900);
    for (let x = 0; x <= wide + 24; x += 24) c.lineTo(x, line(x + scroll));
    c.lineTo(wide + 24, 900);
    c.fill();
    // One silhouette per slot keeps its identity while the layer scrolls.
    const gap = [190, 250, 330][layer];
    for (let n = Math.floor(scroll / gap) - 1; n <= (scroll + wide) / gap + 1; n++) {
      const at = n * gap + noise(n + layer * 31) * gap * 0.6, seed = noise(n * 3 + layer * 17);
      silhouette(b, biome, at - scroll, line(at) + 14, 0.55 + layer * 0.32 + seed * 0.4, seed, tone(t), layer, d);
    }
    mist(b, wide, base + 60, layer, scroll, tone(t * 0.5, 1), biome);
  }
  c.restore();
}

function silhouette(b: Brush, biome: Biome, x: number, y: number, s: number, seed: number, fill: string, layer: number, dawn: number) {
  const { c, clock } = b, sway = Math.sin(clock * 0.7 + x * 0.01 + seed * 9) * 4;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = c.strokeStyle = fill;
  if (biome === "garden") {
    c.fillRect(-4, -90, 8, 100);
    for (const [dx, dy, r] of [[0, -120, 46], [-32, -92, 31], [33, -96, 33]]) b.disc(dx + sway, dy, r, fill);
  } else if (biome === "moth") {
    // Slender pines.
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(-44 + k * 8, -k * 58);
      c.lineTo(sway * (k + 1) * 0.3, -104 - k * 58);
      c.lineTo(44 - k * 8, -k * 58);
      c.fill();
    }
  } else if (biome === "glass") {
    // Giant leaves.
    for (let k = -2; k <= 2; k++) b.oval(k * 26 + sway, -72 + Math.abs(k) * 20, 15, 74, fill, k * 0.42);
  } else if (biome === "clock") {
    c.fillRect(-26, -180 - seed * 90, 52, 300);
    c.fillRect(-36, -190 - seed * 90, 72, 14);
    if (seed > 0.45) b.gear(0, -224 - seed * 90, 44, 10, clock * 0.4 * (seed > 0.7 ? 1 : -1), fill);
  } else if (biome === "tower") {
    const tall = 190 + seed * 190;
    c.fillRect(-20, -tall, 40, tall + 40);
    c.beginPath();
    c.moveTo(-30, -tall);
    c.lineTo(0, -tall - 78);
    c.lineTo(30, -tall);
    c.fill();
    if (layer < 2) for (let k = 0; k < 3; k++)
      if (noise(seed * 90 + k) > 0.4) b.box(-5, -tall + 28 + k * 46, 10, 17, 5, css(GOLD, 0.35 + dawn * 0.3));
  } else {
    // Shards torn from the ground float under the eclipse.
    const lift = 60 + seed * 190 + Math.sin(clock * 0.5 + seed * 20) * 10;
    c.beginPath();
    c.moveTo(-46, -lift);
    c.lineTo(-8, -lift - 26);
    c.lineTo(48, -lift - 6);
    c.lineTo(6, -lift + 66);
    c.fill();
  }
  c.restore();
}

function mist(b: Brush, wide: number, y: number, layer: number, scroll: number, color: string, biome: Biome) {
  const c = b.c;
  c.globalAlpha = biome === "tower" ? 0.3 : biome === "moth" ? 0.26 : 0.14;
  for (let i = 0; i < 5; i++) {
    const x = wrap(i * 460 + b.clock * (9 + layer * 7) - scroll + noise(i + layer * 5) * 200, wide + 900) - 450;
    b.oval(x, y + noise(i + layer) * 50, 380, 34 + noise(i * 3 + layer) * 26, color);
  }
  c.globalAlpha = 1;
}

function aurora(b: Brush, wide: number, dawn: number) {
  const c = b.c;
  c.globalCompositeOperation = "lighter";
  for (let k = 0; k < 3; k++) {
    const color: RGB = mix([[120, 24, 70], [70, 24, 120], [150, 50, 50]][k] as RGB, [120, 110, 160], dawn);
    const g = c.createLinearGradient(0, 120 + k * 60, 0, 520 + k * 40);
    g.addColorStop(0, css(color, 0));
    g.addColorStop(0.5, css(color, 0.3 - dawn * 0.2));
    g.addColorStop(1, css(color, 0));
    c.fillStyle = g;
    c.beginPath();
    const y = (x: number, shift: number) => 220 + k * 70 + shift + Math.sin(x * 0.004 + b.clock * (0.16 + k * 0.05) + k * 2) * 74 + Math.sin(x * 0.011 - b.clock * 0.2) * 22;
    for (let x = 0; x <= wide + 40; x += 40) c.lineTo(x, y(x, -100));
    for (let x = wide + 40; x >= 0; x -= 40) c.lineTo(x, y(x, 190));
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
}

function greenhouse(b: Brush, wide: number, f: Frame, tone: (t: number, a?: number) => string) {
  const { c, clock } = b;
  // Shafts of moonlight through the panes.
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) {
    const x = wrap(i * 330 - f.camX * 0.05, wide + 500) - 250;
    const g = c.createLinearGradient(x, 0, x - 160, 760);
    const a = 0.1 + 0.05 * Math.sin(clock * 0.4 + i * 1.8) + f.dawn * 0.08;
    g.addColorStop(0, `rgba(180,255,226,${a})`);
    g.addColorStop(1, "rgba(180,255,226,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 100, 0);
    c.lineTo(x - 80, 780);
    c.lineTo(x - 290, 780);
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
  const span = 520, scroll = f.camX * 0.07;
  for (let n = Math.floor(scroll / span) - 1; n <= (scroll + wide) / span + 1; n++) {
    const x = n * span - scroll;
    for (const r of [250, 170, 86]) b.ring(x + span / 2, 330, r, tone(0.15, 0.75), 6, Math.PI, Math.PI * 2);
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI + (k / 6) * Math.PI;
      b.line([[x + span / 2, 330], [x + span / 2 + Math.cos(a) * 250, 330 + Math.sin(a) * 250]], tone(0.15, 0.6), 4);
    }
    b.line([[x, 330], [x, 900]], tone(0.2, 0.9), 13);
    b.line([[x, 330], [x + span, 330]], tone(0.2, 0.8), 8);
    // Vines.
    for (let k = 0; k < 3; k++) {
      const vx = x + 90 + k * 160, long = 90 + noise(n * 5 + k) * 130, sway = Math.sin(clock * 0.6 + n + k) * 9;
      c.strokeStyle = tone(0.45);
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(vx, 330);
      c.quadraticCurveTo(vx, 330 + long * 0.6, vx + sway, 330 + long);
      c.stroke();
      for (let j = 1; j < 5; j++) b.oval(vx + sway * (j / 5) ** 2 + (j % 2 ? 9 : -9), 330 + (long * j) / 5, 11, 5, tone(0.45), j % 2 ? 0.5 : -0.5);
    }
  }
}

function works(b: Brush, wide: number, f: Frame, tone: (t: number, a?: number) => string) {
  const scroll = f.camX * 0.05;
  b.glow([255, 170, 90], wide / 2, 420, 760, 0.42 + f.dawn * 0.3);
  // The mechanism ticks: gears advance by notches, not continuously.
  const beat = b.clock * 1.2, tick = Math.floor(beat) + (1 - (1 - (beat % 1)) ** 6);
  for (const [x, y, r, teeth, way, t] of [
    [180, 210, 230, 22, 1, 0], [560, 430, 170, 16, -1, 0.25], [wide - 250, 250, 280, 26, -1, 0.05],
    [wide - 620, 500, 150, 14, 1, 0.35], [wide / 2, 40, 190, 18, 1, 0.12],
  ]) b.gear(x - scroll, y, r, teeth, (way * tick * Math.PI * 2) / teeth, tone(t, 0.75), 0.6);
  const swing = Math.sin(b.clock * 1.2 * Math.PI) * 0.34;
  for (const x of [wide * 0.22, wide * 0.78]) {
    b.line([[x, -20], [x + Math.sin(swing) * 520, Math.cos(swing) * 520]], tone(0.5), 9);
    b.disc(x + Math.sin(swing) * 520, Math.cos(swing) * 520, 46, tone(0.5));
    b.disc(x + Math.sin(swing) * 520, Math.cos(swing) * 520, 30, css(GOLD, 0.22));
  }
}

/** The sleeping moon opens its eyes with `opened`. */
export function moon(b: Brush, x: number, y: number, r: number, dawn: number, opened: number, asleep = true) {
  const { c, clock } = b, breath = Math.sin(clock * 0.9) * (1 - opened), lit = 0.3 + 0.7 * dawn;
  b.glow(GOLD, x, y, r * (2.5 + opened * 1.2), 0.18 + dawn * 0.4 - opened * 0.2);
  c.save();
  c.translate(x, y + breath * r * 0.02);
  c.rotate(-0.12 * (1 - opened));
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, css(mix([170, 178, 220], [255, 250, 226], lit)));
  g.addColorStop(1, css(mix([88, 96, 152], [255, 212, 146], lit)));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  const crater = css(mix([82, 90, 146], [236, 184, 122], lit), 0.35);
  for (const [cx, cy, cr] of [[-0.52, -0.42, 0.15], [0.5, -0.56, 0.1], [0.66, 0.3, 0.13], [-0.3, 0.68, 0.11]])
    b.disc(cx * r, cy * r, cr * r, crater);
  const ink = css(mix([44, 48, 100], [98, 62, 70], lit));
  for (const side of [-1, 1]) {
    if (opened < 0.35) b.ring(side * r * 0.32, -r * 0.03, r * 0.13, ink, r * 0.045, 0.15 * Math.PI, 0.85 * Math.PI);
    else b.oval(side * r * 0.32, r * 0.03, r * 0.085, r * 0.13 * clamp((opened - 0.3) * 2), ink);
    b.disc(side * r * 0.55, r * 0.26, r * 0.12, `rgba(255,140,140,${0.16 + opened * 0.25})`);
  }
  b.ring(0, r * 0.24, r * (0.09 + 0.12 * opened), ink, r * 0.045, 0.12 * Math.PI, 0.88 * Math.PI);
  c.restore();
  if (asleep && opened < 0.2) {
    c.fillStyle = "rgba(226,232,255,.6)";
    for (let i = 0; i < 3; i++) {
      const t = (clock * 0.22 + i / 3) % 1;
      c.globalAlpha = Math.sin(t * Math.PI) * 0.7;
      c.font = `600 ${r * (0.16 + t * 0.16)}px "Inter Variable", sans-serif`;
      c.fillText("z", x + r * (0.72 + t * 0.5), y - r * (0.62 + t * 0.7));
    }
    c.globalAlpha = 1;
  }
}

/** Dark, out-of-focus plants in front of everything give the frame its depth. */
export function foreground(b: Brush, biome: Biome, f: Frame) {
  const { c, clock } = b, p = PALETTES[biome], u = f.height / 900, wide = f.width / u, scroll = f.camX * 1.35;
  c.save();
  c.scale(u, u);
  const fill = css(mix(mix(p.near, [0, 0, 0], 0.45), p.nearDawn, f.dawn * 0.4), 0.92);
  for (let n = Math.floor(scroll / 620) - 1; n <= (scroll + wide) / 620 + 1; n++) {
    const x = n * 620 + noise(n + 3) * 300 - scroll, y = 930 + clamp((480 - f.camY) * 0.12, -40, 40);
    for (let k = -2; k <= 2; k++) {
      const lean = k * 0.36 + Math.sin(clock * 0.8 + n + k) * 0.04;
      b.oval(x + Math.sin(lean) * 74, y - Math.cos(lean) * 48 + Math.abs(k) * 12, 20, 82, fill, lean);
    }
  }
  c.restore();
}
