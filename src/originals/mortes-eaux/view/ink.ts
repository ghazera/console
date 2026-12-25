// Pictures drawn once on a canvas: what people wrote on the walls, and the signs outside.
import * as THREE from "three";
import type { Sign } from "./outdoors";

const random = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
/** Sixteen dark drawings on white, multiplied over the wall. */
export function marksTexture() {
  const cell = 256, c = document.createElement("canvas");
  c.width = c.height = cell * 4;
  const g = c.getContext("2d")!, r = random(77);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  const RUST = "#5a1a12", INK = "#1d1a18", DAMP = "#4a4436";
  const line = (points: [number, number][], width: number, color: string, shake = 1.6) => {
    g.strokeStyle = color;
    g.lineCap = g.lineJoin = "round";
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = points[i], [x, y] = points[i + 1], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 7));
      let px = a, py = b;
      for (let k = 1; k <= n; k++) {
        const nx = a + ((x - a) * k) / n + (r() - 0.5) * shake, ny = b + ((y - b) * k) / n + (r() - 0.5) * shake;
        g.lineWidth = width * (0.65 + r() * 0.6);
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(nx, ny);
        g.stroke();
        px = nx;
        py = ny;
      }
    }
  };
  const drip = (x: number, y: number, color: string, l: number) => line([[x, y], [x + (r() - 0.5) * 4, y + l * (0.4 + r() * 0.6)]], 2.6, color, 0.7);
  const hand = (x: number, y: number, s: number, turn: number, color: string, slide = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(s, s);
    g.fillStyle = g.strokeStyle = color;
    g.lineCap = "round";
    g.globalAlpha = 0.85;
    g.beginPath();
    g.ellipse(0, 6, 15, 18, 0, 0, 7);
    g.fill();
    [[-13, -9, -19, -31], [-5, -13, -7, -43], [4, -13, 5, -45], [12, -9, 16, -37], [14, 6, 31, -8]].forEach(([a, b, u, v], i) => {
      g.lineWidth = i === 4 ? 9 : 7.5;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(u, v);
      g.stroke();
    });
    if (slide) {
      const f = g.createLinearGradient(0, 0, 0, slide);
      f.addColorStop(0, color);
      f.addColorStop(1, "rgba(120,60,50,0)");
      g.fillStyle = f;
      for (const [k, w] of [[-14, 7], [-5, 7], [4, 8], [12, 6]]) g.fillRect(k - w / 2, 0, w, slide * (0.6 + r() * 0.4));
    }
    g.restore();
  };
  const words = (text: string[], size: number, color: string) => {
    g.font = `700 ${size}px "Segoe Print", "Comic Sans MS", "Bradley Hand", cursive, sans-serif`;
    g.textAlign = "center";
    text.forEach((t, row) => {
      const wide = [...t].reduce((n, ch) => n + g.measureText(ch).width, 0);
      let x = 128 - wide / 2;
      for (const ch of t) {
        const w = g.measureText(ch).width, y = 128 + (row - (text.length - 1) / 2) * size * 1.12 + size * 0.34 + (r() - 0.5) * 7;
        g.save();
        g.translate(x + w / 2, y);
        g.rotate((r() - 0.5) * 0.22);
        g.fillStyle = g.strokeStyle = color;
        g.globalAlpha = 0.82;
        g.lineWidth = 2.4;
        g.fillText(ch, 0, 0);
        g.strokeText(ch, (r() - 0.5) * 2, (r() - 0.5) * 2);
        g.restore();
        if (ch !== " " && r() < 0.3) drip(x + w / 2, y, color, 46);
        x += w;
      }
    });
  };
  const child = (x: number, y: number, s: number, color: string, face = true) => {
    const at = (a: number, b: number): [number, number] => [x + a * s, y + b * s];
    line(Array.from({ length: 15 }, (_, i) => at(Math.cos((i / 14) * 6.3) * 13, -50 + Math.sin((i / 14) * 6.3) * 14)), 3.4, color);
    line([at(0, -36), at(0, 6)], 3.4, color);
    line([at(-19, -20), at(0, -28), at(19, -20)], 3.4, color);
    line([at(-12, 36), at(0, 6), at(12, 36)], 3.4, color);
    if (face) {
      for (const k of [-5, 5]) line([at(k, -53), at(k + 0.5, -52)], 5, color, 0.4);
      line([at(-6, -44), at(0, -41), at(6, -44)], 2.6, color);
    }
  };
  const scribble = (x: number, y: number, w: number, h: number, color: string, n = 22) => line(Array.from({ length: n }, () => [x + (r() - 0.5) * w, y + (r() - 0.5) * h] as [number, number]), 4, color, 3);
  const draw: (() => void)[] = [
    () => hand(128, 128, 2, -0.15, RUST),
    // Days, or people.
    () => {
      for (let k = 0; k < 11; k++) {
        const x = 44 + (k % 4) * 48, y = 34 + Math.floor(k / 4) * 74;
        for (let i = 0; i < 4; i++) line([[x + i * 9, y], [x + i * 9 + 2, y + 50]], 3, INK);
        if (k < 10) line([[x - 7, y + 42], [x + 36, y + 6]], 3, INK);
      }
    },
    () => {
      for (let i = 0; i < 5; i++) line([[70 + i * 26, 30 + r() * 20], [96 + i * 22, 120], [84 + i * 27, 222 - r() * 30]], 5.5 - Math.abs(i - 2), INK, 2);
    },
    () => {
      line(Array.from({ length: 21 }, (_, i) => [128 + Math.cos((i / 20) * 6.3) * 92, 128 + Math.sin((i / 20) * 6.3) * 50] as [number, number]), 6, INK);
      scribble(128, 128, 62, 62, INK, 60);
      for (const x of [90, 128, 166]) drip(x, 176, INK, 70);
    },
    () => {
      hand(92, 74, 1.5, 0.12, RUST, 100);
      hand(170, 92, 1.5, -0.1, RUST, 92);
    },
    () => {
      line([[128, 220], [128, 40]], 11, RUST);
      line([[76, 100], [128, 38], [180, 100]], 11, RUST);
      drip(128, 220, RUST, 30);
    },
    () => words(["BAISSE", "-TOI"], 66, RUST),
    () => words(["ÉTEINS"], 62, INK),
    () => words(["NE LA", "REGARDE", "PAS"], 50, RUST),
    () => words(["PAYE", "-LE"], 74, INK),
    () => words(["ILS TIRENT", "VERS", "LE HAUT"], 41, RUST),
    // A family; one of them is much taller.
    () => {
      child(56, 180, 0.9, INK);
      child(112, 188, 0.7, INK);
      child(160, 192, 0.55, INK);
      child(214, 170, 1.75, RUST, false);
      scribble(214, 82, 34, 40, RUST, 40);
    },
    () => {
      for (let i = 0; i < 9; i++) hand(40 + r() * 176, 40 + r() * 170, 0.75 + r() * 0.4, (r() - 0.5) * 2.2, r() < 0.5 ? RUST : INK, r() < 0.4 ? 70 : 0);
    },
    // A door somebody hoped for.
    () => {
      line([[74, 246], [74, 26], [182, 26], [182, 246]], 7, INK, 3);
      line(Array.from({ length: 12 }, (_, i) => [162 + Math.cos(i * 0.57) * 7, 140 + Math.sin(i * 0.57) * 7] as [number, number]), 5, INK);
      for (let i = 0; i < 12; i++) line([[104 + r() * 40, 80 + r() * 60], [104 + r() * 40, 150 + r() * 70]], 2.6, RUST, 2);
    },
    () => words(["ON EST", "ENCORE LÀ"], 44, INK),
    () => {
      child(128, 196, 1.5, INK, false);
      for (const k of [-9, 9]) {
        g.fillStyle = "#000";
        g.beginPath();
        g.ellipse(128 + k, 118, 5, 8, 0, 0, 7);
        g.fill();
      }
      line([[104, 134], [128, 146], [152, 134]], 4, RUST);
      for (let i = 0; i < 7; i++) line([[108 + i * 7, 134], [108 + i * 7, 145]], 2.4, RUST);
    },
  ];
  draw.forEach((paint, i) => {
    g.save();
    g.beginPath();
    g.rect((i % 4) * cell, Math.floor(i / 4) * cell, cell, cell);
    g.clip();
    g.translate((i % 4) * cell, Math.floor(i / 4) * cell);
    paint();
    // Years of damp have eaten parts of it.
    g.fillStyle = "#fff";
    for (let k = 0; k < 420; k++) {
      g.globalAlpha = 0.25 + r() * 0.6;
      const s = r() ** 3 * 9 + 0.8;
      g.beginPath();
      g.ellipse(r() * cell, r() * cell, s, s * (0.5 + r()), r() * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 0.1;
    g.fillStyle = DAMP;
    g.restore();
  });
  // A clear margin, so that neighbours never show at the edges.
  g.strokeStyle = "#fff";
  g.lineWidth = 10;
  for (let i = 0; i <= 4; i++) {
    g.strokeRect(i * cell, -20, 0.1, c.height + 40);
    g.strokeRect(-20, i * cell, c.width + 40, 0.1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export interface Lettering {
  group: THREE.Group;
  /** Sets how bright the good letters and the dying ones are. */
  light: (alive: number, dying: number) => void;
  dispose: () => void;
}
/** Neon tubes; some letters hold on, the others come and go. */
export function lettering(sign: Sign): Lettering {
  const high = 160, probe = document.createElement("canvas").getContext("2d")!, font = `600 112px "Playfair Display", Georgia, "Times New Roman", serif`;
  probe.font = font;
  const space = 14, letters = [...sign.text], widths = letters.map((l) => probe.measureText(l).width + space), wide = Math.ceil(widths.reduce((a, b) => a + b, 0) + 60);
  const layer = (keep: (i: number) => boolean) => {
    const c = document.createElement("canvas");
    c.width = wide;
    c.height = high;
    const g = c.getContext("2d")!;
    g.font = font;
    g.lineJoin = g.lineCap = "round";
    let x = 30;
    letters.forEach((l, i) => {
      if (keep(i)) {
        for (const [w, color, blur] of [[9, sign.color, 26], [5, sign.color, 8], [2.2, "#fff4e0", 2]] as const) {
          g.strokeStyle = g.shadowColor = color;
          g.shadowBlur = blur;
          g.lineWidth = w;
          g.strokeText(l, x, 122);
        }
      }
      x += widths[i];
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const group = new THREE.Group(), plane = new THREE.PlaneGeometry(sign.width, (sign.width * high) / wide);
  const parts = [layer((i) => sign.alive.includes(i)), layer((i) => !sign.alive.includes(i))].map((map) => {
    const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 4;
    group.add(m);
    return m;
  });
  // The rail that holds the tubes.
  const rail = new THREE.Mesh(new THREE.BoxGeometry(sign.width * 0.98, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: "#0c0d0d" }));
  rail.position.set(0, -((sign.width * high) / wide) * 0.3, -0.05);
  group.add(rail);
  group.position.set(sign.x, sign.y, sign.z);
  group.rotation.z = sign.tilt ?? 0;
  return {
    group,
    light: (alive, dying) => [alive, dying].forEach((k, i) => parts[i].material.color.setScalar(0.05 + k * 1.9)),
    dispose() {
      plane.dispose();
      rail.geometry.dispose();
      rail.material.dispose();
      parts.forEach((p) => (p.material.map!.dispose(), p.material.dispose()));
    },
  };
}
