// Seven things that should not go tic: what each looks like, what moves on it, and how it ends.
import { back, box, clamp, cos, disc, lerp, max, min, PI, sin, TAU, write, type G } from "./pinceau";

export interface Etat {
  T: number;
  /** 0 calm, 1 the last second. */
  stress: number;
  /** 1 on a beep, then down. */
  on: number;
  /** Which are done, and when. */
  fait: boolean[];
  bon: number[];
  /** Time left, 0..1. */
  u: number;
  /** Since it was opened. */
  ouvre: number | null;
  mal: number;
}
export interface Modele {
  id: string;
  nom: string;
  /** Middle of the clock, and its height. */
  heure: [number, number, number];
  /** Where the lamps go: middle, height, room for each. */
  lampes: [number, number, number];
  plaque: string;
  /** Where the flag comes out, and what it says. */
  mat: [number, number, string];
  boum: { mot: string; tons: string[] };
  /** On the telephone: light, middle, dark, very dark. */
  tons: [string, string, string, string];
  fond: (g: G) => void;
  derriere?: (g: G, e: Etat) => void;
  devant?: (g: G, e: Etat) => void;
}
const pente = (g: G, y0: number, y1: number, ...c: string[]) => {
  const l = g.createLinearGradient(0, y0, 0, y1);
  return c.forEach((x, i) => l.addColorStop(i / (c.length - 1), x)), l;
}, cote = (g: G, x0: number, x1: number, ...c: string[]) => {
  const l = g.createLinearGradient(x0, 0, x1, 0);
  return c.forEach((x, i) => l.addColorStop(i / (c.length - 1), x)), l;
}, pose = (g: G, fill: string | CanvasGradient, f: () => void) => {
  (g.fillStyle = fill), f(), g.fill();
}, trait = (g: G, c: string, w: number, f: () => void) => {
  (g.strokeStyle = c), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath(), f(), g.stroke();
};
/** A black window for the clock. */
const vitre = (g: G, [x, y, h]: [number, number, number], bord: string) => {
  const w = h * 3.7, k = h * 1.42;
  pose(g, bord, () => box(g, x - w / 2 - 9, y - k / 2 - 9, w + 18, k + 18, 20)), pose(g, "#130a12", () => box(g, x - w / 2, y - k / 2, w, k, 13));
  pose(g, "rgba(255,255,255,.07)", () => (g.beginPath(), g.moveTo(x - w / 2 + 12, y - k / 2 + 4), g.lineTo(x - w * 0.12, y - k / 2 + 4), g.lineTo(x - w * 0.26, y + k / 2 - 4), g.lineTo(x - w / 2 + 12, y + k / 2 - 4)));
};
const oeil = (g: G, x: number, y: number, r: number, e: Etat, k = 1) => {
  const clin = e.ouvre === null && (e.T + k) % 3.4 < 0.12, content = e.ouvre !== null && e.ouvre > 0.8;
  if (clin || content) return trait(g, "#1e1624", r * 0.28, () => (content ? g.arc(x, y + r * 0.3, r * 0.7, PI * 1.15, PI * 1.85) : (g.moveTo(x - r * 0.7, y), g.lineTo(x + r * 0.7, y))));
  pose(g, "#fff", () => disc(g, x, y, r, r * (1 + 0.14 * e.stress)));
  const a = e.T * 0.9, d = r * 0.36;
  pose(g, "#1e1624", () => disc(g, x + d * sin(a * (1 + e.stress * 3)), y + d * 0.5 * cos(a * 1.7), r * (0.56 - 0.26 * e.stress))), pose(g, "#fff", () => disc(g, x + d * sin(a * (1 + e.stress * 3)) - r * 0.16, y + d * 0.5 * cos(a * 1.7) - r * 0.18, r * 0.14));
};
const goutte = (g: G, x: number, y: number, e: Etat, k: number) => {
  if (e.stress < 0.3 || e.ouvre !== null) return;
  const u = (e.T * 0.7 + k) % 1;
  (g.globalAlpha = clamp((1 - u) * 3) * clamp(u * 6)), pose(g, "#8fdcff", () => (g.beginPath(), g.moveTo(x, y + u * 60 - 13), g.quadraticCurveTo(x + 9, y + u * 60 + 4, x, y + u * 60 + 6), g.quadraticCurveTo(x - 9, y + u * 60 + 4, x, y + u * 60 - 13))), (g.globalAlpha = 1);
};
const vapeur = (g: G, x: number, y: number, dx: number, e: Etat, force: number) => {
  for (let i = 0; i < 6; i++) {
    const u = (e.T * (0.7 + force) + i / 6) % 1;
    (g.globalAlpha = 0.42 * (1 - u) * clamp(force * 2)), pose(g, "#eef3f7", () => disc(g, x + dx * u * 120 + 8 * sin(e.T * 5 + i), y - u * (90 + 60 * force), 9 + 30 * u));
  }
  g.globalAlpha = 1;
};

export const MODELES: Modele[] = [
  {
    id: "colis", nom: "Le Colis", heure: [0, -59, 88], lampes: [0, 59, 420], plaque: "#3a1606", mat: [0, -196, "Pouet !"], boum: { mot: "Boum !", tons: ["#ff9f1c", "#ff3b4e", "#ffd23f", "#2b1230"] }, tons: ["#ff9a3d", "#d8591f", "#a83d12", "#6b260a"],
    fond(g) {
      // Five sticks of something.
      for (let i = 0; i < 5; i++) {
        const y = -152 + i * 62;
        pose(g, pente(g, y, y + 58, "#ff7a70", "#e5283f", "#b51b36", "#7d0f2a"), () => box(g, -372, y, 744, 58, 12));
        for (const k of [-1, 1]) {
          pose(g, "#f3c98f", () => disc(g, k * 368, y + 29, 14, 28));
          for (const r of [0.35, 0.7]) trait(g, "#b4793f", 3, () => disc(g, k * 368, y + 29, 14 * r, 28 * r));
        }
        g.globalAlpha = 0.85;
        for (const x of [-311, 311]) write(g, i % 2 ? "PRRT" : "PROUT", x, y + 31, { size: 20, color: "#ffe3c2" });
        g.globalAlpha = 1;
      }
      for (const x of [-244, 244]) {
        pose(g, "#1e1624", () => box(g, x - 22, -162, 44, 330, 8)), (g.fillStyle = "rgba(255,255,255,.08)");
        for (let y = -150; y < 160; y += 14) g.fillRect(x - 22, y, 44, 3);
      }
      pose(g, "rgba(0,0,0,.4)", () => box(g, -214, -140, 440, 300, 28));
      const o = g.createLinearGradient(-200, -150, 200, 150);
      o.addColorStop(0, "#ffac4f"), o.addColorStop(0.55, "#ee6f22"), o.addColorStop(1, "#b54812");
      pose(g, o, () => box(g, -220, -150, 440, 300, 28)), g.save(), g.clip(), (g.fillStyle = "#ffcf33"), g.fillRect(-220, 114, 440, 36), (g.fillStyle = "#1e1624");
      for (let x = -240; x < 240; x += 44) {
        g.beginPath();
        for (const [a, b] of [[x, 150], [x + 22, 150], [x + 46, 114], [x + 24, 114]]) g.lineTo(a, b);
        g.fill();
      }
      (g.fillStyle = "rgba(255,255,255,.28)"), g.fillRect(-220, -150, 440, 6), g.restore();
      for (const x of [-198, 198]) pose(g, "#7c3208", () => disc(g, x, -128, 9)), pose(g, "#ffd9a8", () => disc(g, x - 1.5, -129.5, 6.5));
      vitre(g, this.heure, "#6e2c09");
    },
    derriere(g, { T, on, stress, ouvre }) {
      const agite = ouvre !== null ? 0 : on * (0.3 + 0.7 * stress);
      for (const k of [-1, 1]) {
        g.save(), g.translate(k * 118, -158), g.rotate(k * 0.22 + agite * 0.16 * sin(T * 88 + k)), (g.fillStyle = "#8a5a13"), g.fillRect(-6, -10, 12, 26);
        pose(g, "#ffcf4a", () => (g.beginPath(), g.arc(0, -8, 48, PI, TAU))), pose(g, "rgba(255,255,255,.5)", () => disc(g, -18, -30, 9, 15, 0.6)), pose(g, "#c98a1c", () => box(g, -52, -13, 104, 12, 6)), g.restore();
      }
      pose(g, "#1e1624", () => box(g, -44, -170, 88, 24, 8)), pose(g, ouvre !== null ? "#22e08f" : `rgb(${150 + 105 * on},${30 + 40 * on},${50 + 20 * on})`, () => (g.beginPath(), g.arc(0, -168, 34, PI, TAU)));
    },
  },
  {
    id: "gateau", nom: "Le Gâteau", heure: [0, -26, 74], lampes: [0, 132, 480], plaque: "#7a2647", mat: [0, -150, "Joyeux rien !"], boum: { mot: "Splatch !", tons: ["#fff6e2", "#ff9ec4", "#ff4d7d", "#8a4b2a"] }, tons: ["#ffb3cf", "#ee5f92", "#b83368", "#6d1b3d"],
    fond(g) {
      pose(g, "rgba(0,0,0,.3)", () => disc(g, 0, 212, 350, 26)), pose(g, pente(g, 180, 226, "#f6f8fb", "#a9b2c2"), () => disc(g, 0, 198, 345, 28)), pose(g, "#dfe5ee", () => disc(g, 0, 193, 320, 20));
      // From the bottom up: sponge, icing that runs, and what one sprinkles on it.
      for (const [w, y, h, a, b, c] of [[600, 62, 134, "#ffd9e6", "#ff9ec4", "#d9608f"], [450, -84, 150, "#fff3d9", "#ffe0ac", "#d9ab66"], [260, -152, 72, "#ffd9e6", "#ff9ec4", "#d9608f"]] as const) {
        pose(g, cote(g, -w / 2, w / 2, b, a, b, c), () => box(g, -w / 2, y, w, h, 24)), pose(g, "#fff6fa", () => {
          g.beginPath(), g.moveTo(-w / 2 - 6, y + 12), g.quadraticCurveTo(-w / 2, y - 14, -w / 2 + 26, y - 14), g.lineTo(w / 2 - 26, y - 14), g.quadraticCurveTo(w / 2, y - 14, w / 2 + 6, y + 12);
          const n = Math.round(w / 46), p = (w + 12) / n;
          for (let i = 0; i < n; i++) {
            const x = w / 2 + 6 - i * p, d = 20 + ((i * 37 + w) % 5) * 5;
            g.bezierCurveTo(x, y + d + 12, x - p, y + d + 12, x - p, y + 14);
          }
        });
        for (let i = 0; i < (h > 100 ? w / 17 : 0); i++) {
          const x = -w / 2 + 24 + ((i * 71) % (w - 48)), z = y + 44 + ((i * 43) % max(8, h - 60));
          g.save(), g.translate(x, z), g.rotate(i * 1.7), pose(g, ["#ff4d7d", "#3dc6c0", "#ffcc2e", "#8b6bff"][i % 4], () => box(g, -7, -2.6, 14, 5.2, 2.6)), g.restore();
        }
      }
      vitre(g, this.heure, "#c98a4a");
    },
    devant(g, e) {
      // One candle for each thing to solve: solving blows it out.
      const n = e.fait.length;
      e.fait.forEach((ok, i) => {
        const x = (i - (n - 1) / 2) * min(62, 210 / n), h = 40 + 34 * e.u, y = -164, vent = 5 * sin(e.T * 7 + i * 2) * (0.4 + e.stress);
        pose(g, cote(g, x - 9, x + 9, "#8be0ff", "#fff", "#4aa8dc"), () => box(g, x - 8, y - h, 16, h, 5));
        for (let q = 0; q < h / 15; q++) trait(g, "#ff5d8f", 4, () => (g.moveTo(x - 7, y - q * 15 - 2), g.lineTo(x + 7, y - q * 15 - 9)));
        trait(g, "#3a2430", 3, () => (g.moveTo(x, y - h), g.lineTo(x + vent * 0.2, y - h - 9)));
        if (!ok && e.ouvre === null) {
          const k = 1 + 0.25 * e.on;
          (g.globalAlpha = 0.25), pose(g, "#ffb52e", () => disc(g, x, y - h - 24, 34 * k)), (g.globalAlpha = 1);
          for (const [c, r] of [["#ff7a1c", 1], ["#ffd23f", 0.68], ["#fff6e2", 0.34]] as const) pose(g, c, () => (g.beginPath(), g.moveTo(x + vent, y - h - 8 - 40 * r * k), g.quadraticCurveTo(x + 15 * r, y - h - 14, x, y - h - 6), g.quadraticCurveTo(x - 15 * r, y - h - 14, x + vent, y - h - 8 - 40 * r * k)));
        } else if (e.T - (e.bon[i] ?? -9) < 3) for (let q = 0; q < 4; q++) {
          const u = clamp((e.T - e.bon[i] - q * 0.16) / 2.4);
          if (u > 0) (g.globalAlpha = 0.5 * (1 - u)), pose(g, "#e8e4ee", () => disc(g, x + 12 * sin(u * 9 + q), y - h - 14 - u * 90, 6 + 13 * u)), (g.globalAlpha = 1);
        }
      });
    },
  },
  {
    id: "cocotte", nom: "La Cocotte", heure: [0, 14, 82], lampes: [0, 128, 450], plaque: "#7c1522", mat: [0, -178, "C’est cuit !"], boum: { mot: "Pschiiit !", tons: ["#ffb52e", "#ff4b3a", "#8fd14f", "#e8edf4"] }, tons: ["#ff6a5c", "#d32a35", "#961626", "#570a16"],
    fond(g) {
      pose(g, "rgba(0,0,0,.3)", () => disc(g, 0, 214, 320, 22));
      for (const k of [-1, 1]) pose(g, pente(g, -40, 60, "#4b4250", "#1c1520"), () => box(g, k > 0 ? 236 : -346, -36, 110, 58, 26)), pose(g, "#0d0910", () => box(g, k > 0 ? 268 : -326, -18, 58, 22, 11));
      pose(g, cote(g, -270, 270, "#8d1424", "#ff5a50", "#e5303d", "#b51f2f", "#6a0d1b"), () => (g.beginPath(), g.moveTo(-268, -74), g.lineTo(268, -74), g.lineTo(262, 150), g.quadraticCurveTo(256, 206, 200, 206), g.lineTo(-200, 206), g.quadraticCurveTo(-256, 206, -262, 150), g.closePath()));
      pose(g, "rgba(255,255,255,.3)", () => box(g, -238, -48, 20, 190, 10)), pose(g, pente(g, -92, -58, "#f4f7fb", "#98a2b3", "#d6dce6"), () => box(g, -284, -92, 568, 34, 15));
      for (const [x, y] of [[-206, 176], [206, 176]]) pose(g, "rgba(0,0,0,.25)", () => disc(g, x, y, 6));
      vitre(g, this.heure, "#7c1522");
    },
    devant(g, e) {
      // The lid dances on what boils under it.
      const f = 0.25 + 0.75 * e.stress, saut = e.ouvre === null ? max(0, sin(e.T * (13 + 14 * f))) * 9 * f : 118 * back(e.ouvre * 2.4), tour = (e.ouvre === null ? 0.012 * f * sin(e.T * 21) : 0.5 * clamp(e.ouvre * 3));
      if (e.ouvre === null) for (const k of [-1, 1]) vapeur(g, k * 268, -80, k, e, f * 0.7);
      g.save(), g.translate(e.ouvre === null ? 0 : 150 * clamp(e.ouvre * 3), -86 - saut), g.rotate(tour);
      pose(g, cote(g, -270, 270, "#99a3b4", "#fbfdff", "#cdd5e0", "#8791a3"), () => (g.beginPath(), g.moveTo(-262, 0), g.bezierCurveTo(-230, -74, 230, -74, 262, 0), g.closePath())), pose(g, "rgba(255,255,255,.7)", () => disc(g, -120, -34, 62, 7, -0.2));
      pose(g, "#1c1520", () => box(g, -76, -76, 152, 26, 13)), pose(g, "#3a3140", () => box(g, -66, -72, 132, 8, 4)), g.restore();
      if (e.ouvre !== null) return;
      // The valve turns, and whistles.
      g.save(), g.translate(150, -140 - saut), g.rotate(0.12 * sin(e.T * (9 + 30 * e.stress))), pose(g, "#59606e", () => box(g, -7, 0, 14, 26, 4)), pose(g, pente(g, -28, 4, "#ffe08a", "#c98a1c"), () => box(g, -20 * cos(e.T * (4 + 14 * f)) - 6, -26, 40 * cos(e.T * (4 + 14 * f)) + 12, 30, 7)), g.restore(), vapeur(g, 150, -168 - saut, 0.12, e, 0.35 + 0.65 * f);
    },
  },
  {
    id: "canard", nom: "Le Canard", heure: [-46, 40, 78], lampes: [-46, 142, 420], plaque: "#a35a06", mat: [-160, -86, "Coin."], boum: { mot: "Coin !", tons: ["#ffd23f", "#ff8a1c", "#fff6e2", "#6fd3e8"] }, tons: ["#ffd84a", "#f0a51c", "#c06f0b", "#6e3c05"],
    fond(g) {
      pose(g, "rgba(80,190,220,.35)", () => disc(g, -10, 200, 390, 34)), pose(g, "rgba(200,245,255,.4)", () => disc(g, -10, 196, 330, 20));
      const c = g.createRadialGradient(-120, -70, 20, -30, 60, 380);
      c.addColorStop(0, "#fff0a0"), c.addColorStop(0.35, "#ffd23f"), c.addColorStop(1, "#dd8d10");
      pose(g, c, () => (g.beginPath(), g.moveTo(-388, -92), g.bezierCurveTo(-398, 40, -350, 205, -140, 205), g.lineTo(110, 205), g.bezierCurveTo(300, 205, 330, 50, 236, -20), g.bezierCurveTo(130, -90, 20, -86, -90, -76), g.bezierCurveTo(-190, -64, -270, -10, -388, -92)));
      trait(g, "rgba(170,90,0,.35)", 7, () => (g.moveTo(-352, -34), g.quadraticCurveTo(-318, 0, -272, -2), g.moveTo(-346, 0), g.quadraticCurveTo(-322, 22, -290, 24)));
      pose(g, "rgba(200,120,0,.28)", () => (g.beginPath(), g.moveTo(118, 42), g.bezierCurveTo(200, 20, 250, 60, 262, 24), g.bezierCurveTo(286, 110, 220, 166, 128, 146), g.closePath()));
      pose(g, "rgba(255,255,255,.4)", () => disc(g, -196, -28, 60, 11, 0.06)), vitre(g, this.heure, "#b56a0c");
    },
    devant(g, e) {
      // He has understood. He turns to look, then he looks away.
      const h = 5 * sin(e.T * 1.6) - 14 * e.mal, t = 0.05 * sin(e.T * 1.1) + 0.05 * e.stress * sin(e.T * 26);
      g.save(), g.translate(196, -110 + h), g.rotate(t);
      const c = g.createRadialGradient(-36, -44, 12, 0, 0, 128);
      c.addColorStop(0, "#fff0a0"), c.addColorStop(0.45, "#ffd23f"), c.addColorStop(1, "#e2940f"), pose(g, c, () => disc(g, 0, 0, 122, 116));
      trait(g, "#ffd23f", 15, () => (g.moveTo(-14, -108), g.quadraticCurveTo(-34, -150, -58, -140), g.moveTo(6, -110), g.quadraticCurveTo(2, -152, -20, -164)));
      oeil(g, 22, -30, 25, e), oeil(g, 78, -34, 21, e, 1);
      const ouvre = e.ouvre !== null ? 0.6 + 0.4 * sin(e.T * 16) : e.on * (0.25 + 0.6 * e.stress);
      pose(g, "#c4500a", () => (g.beginPath(), g.moveTo(58, 26), g.quadraticCurveTo(120, 34 + 44 * ouvre, 158, 26 + 38 * ouvre), g.quadraticCurveTo(110, 66 + 34 * ouvre, 58, 44))), pose(g, pente(g, -8, 40, "#ffad4d", "#ee6a12"), () => (g.beginPath(), g.moveTo(50, 8), g.quadraticCurveTo(104, -18, 170, 12), g.quadraticCurveTo(176, 30, 158, 32), g.quadraticCurveTo(100, 38, 52, 38), g.closePath()));
      pose(g, "rgba(255,90,60,.35)", () => disc(g, 6, 22, 21, 14)), goutte(g, -58, -60, e, 0.2), goutte(g, -86, -24, e, 0.7), g.restore();
    },
  },
  {
    id: "jukebox", nom: "Le Juke-box", heure: [0, -2, 80], lampes: [0, 86, 380], plaque: "#2a1140", mat: [0, -222, "Encore une ?"], boum: { mot: "Couac !", tons: ["#ff4fa3", "#3de0ff", "#ffd23f", "#8b4bff"] }, tons: ["#b678ff", "#7b3fd0", "#4d2093", "#2a0f57"],
    fond(g) {
      pose(g, "rgba(0,0,0,.3)", () => disc(g, 0, 224, 270, 20));
      const arche = (k: number) => (g.beginPath(), g.moveTo(-230 + k, 214), g.lineTo(-230 + k, -60), g.bezierCurveTo(-230 + k, -270 + k * 1.3, 230 - k, -270 + k * 1.3, 230 - k, -60), g.lineTo(230 - k, 214), g.closePath());
      pose(g, cote(g, -230, 230, "#6b3413", "#d88640", "#b4642a", "#6b3413"), () => arche(0)), pose(g, "#3a1a0a", () => arche(15)), pose(g, pente(g, -220, 214, "#48206b", "#25103d"), () => arche(48));
      // The records, behind the glass.
      pose(g, "#160a26", () => (g.beginPath(), g.moveTo(-160, -72), g.bezierCurveTo(-150, -196, 150, -196, 160, -72), g.closePath()));
      pose(g, "#17121c", () => disc(g, 0, -92, 74, 30));
      for (const r of [0.85, 0.66, 0.48]) trait(g, "rgba(255,255,255,.12)", 2, () => disc(g, 0, -92, 74 * r, 30 * r));
      pose(g, "#ff4fa3", () => disc(g, 0, -92, 21, 8)), (g.fillStyle = "#b4642a");
      for (let x = -150; x <= 150; x += 25) pose(g, pente(g, 142, 206, "#ffd9a0", "#a35a1e"), () => box(g, x - 5, 142, 10, 62, 4));
      vitre(g, this.heure, "#ffcf4a");
    },
    devant(g, e) {
      const chemin = (k: number) => (g.moveTo(-230 + k, 204), g.lineTo(-230 + k, -60), g.bezierCurveTo(-230 + k, -270 + k * 1.3, 230 - k, -270 + k * 1.3, 230 - k, -60), g.lineTo(230 - k, 204)), mort = e.ouvre !== null, h = mort ? e.T * 220 : e.T * (40 + 200 * e.stress);
      for (const [w, a] of [[34, 0.22], [19, 1], [6, 0.7]] as const) (g.globalAlpha = a * (0.72 + 0.28 * e.on)), trait(g, w === 6 ? "#fff" : e.stress > 0.75 && !mort ? `hsl(350,100%,${50 + 18 * e.on}%)` : `hsl(${(300 + h) % 360},95%,62%)`, w, () => chemin(31));
      // Bubbles go up in the tubes.
      for (let i = 0; i < 12; i++) {
        const u = (e.T * (0.16 + 0.3 * e.stress) + i / 6) % 1, k = i < 6 ? -1 : 1;
        (g.globalAlpha = 0.85 * sin(u * PI)), pose(g, "#fff", () => disc(g, k * 199 + 3 * sin(e.T * 6 + i), lerp(200, -70, u), 3.5 + (i % 3)));
      }
      (g.globalAlpha = 1), g.save(), g.translate(96, -128), g.rotate(0.5 + 0.06 * sin(e.T * 3) + 0.1 * e.stress * sin(e.T * 31)), pose(g, "#d6dce6", () => box(g, -4, 0, 8, 54, 4)), pose(g, "#ff4fa3", () => box(g, -9, 46, 18, 15, 4)), g.restore();
      if (e.ouvre === null && e.stress < 0.75) for (let i = 0; i < 3; i++) {
        const u = (e.T * 0.33 + i / 3) % 1, x = (i - 1) * 190 + 18 * sin(u * 8);
        (g.globalAlpha = 0.8 * sin(u * PI)), write(g, i % 2 ? "♪" : "♫", x, -190 - u * 70, { size: 40, family: "sans-serif", color: ["#3de0ff", "#ffd23f", "#ff4fa3"][i] }), (g.globalAlpha = 1);
      }
    },
  },
  {
    id: "nain", nom: "Le Nain", heure: [0, 76, 74], lampes: [0, 172, 430], plaque: "#16365e", mat: [150, -170, "Merci, je rentre."], boum: { mot: "Plaf !", tons: ["#e5303d", "#3d7bd0", "#f4ead2", "#4c9a45"] }, tons: ["#6aa8ff", "#2f6cc0", "#1d468a", "#0f2650"],
    fond(g) {
      for (let i = 0; i < 26; i++) trait(g, i % 2 ? "#3f8a3a" : "#5bb04f", 7, () => (g.moveTo(-300 + i * 24, 222), g.quadraticCurveTo(-300 + i * 24 + (i % 3) * 4, 200, -308 + i * 24 + (i % 5) * 5, 178 + (i % 4) * 7)));
      for (const k of [-1, 1]) pose(g, "#3a2414", () => box(g, k * 104 - 74, 184, 148, 40, 20));
      pose(g, cote(g, -250, 250, "#1b4380", "#5c9bf0", "#2f6cc0", "#17376b"), () => (g.beginPath(), g.moveTo(-120, -40), g.bezierCurveTo(-290, 10, -270, 210, -170, 212), g.lineTo(170, 212), g.bezierCurveTo(270, 210, 290, 10, 120, -40), g.closePath()));
      vitre(g, this.heure, "#ffcf4a");
    },
    devant(g, e) {
      // Head, beard, nose, and a hat that has ideas of its own.
      const h = 4 * sin(e.T * 1.8) - 8 * e.mal, chapeau = e.ouvre === null ? 0 : 60 * back(e.ouvre * 2.2);
      g.save(), g.translate(0, -82 + h), g.rotate(0.03 * sin(e.T * 1.3) + 0.03 * e.stress * sin(e.T * 30));
      pose(g, pente(g, -40, 110, "#fffdf6", "#cfc8bb"), () => (g.beginPath(), g.moveTo(-112, -34), g.bezierCurveTo(-150, 40, -86, 92, -44, 84), g.quadraticCurveTo(0, 112, 44, 84), g.bezierCurveTo(86, 92, 150, 40, 112, -34), g.closePath()));
      pose(g, "#f3b48b", () => disc(g, 0, -30, 104, 56));
      for (const k of [-1, 1]) pose(g, "rgba(255,80,70,.35)", () => disc(g, k * 66, -12, 21, 13)), oeil(g, k * 38, -36, 21, e, k + 1), pose(g, "#fffdf6", () => disc(g, k * 40, -68 - 8 * e.stress, 27, 9, k * (0.25 - 0.55 * e.stress)));
      pose(g, "#fffdf6", () => (g.beginPath(), g.moveTo(0, 6), g.bezierCurveTo(-30, -10, -84, 14, -92, 40), g.bezierCurveTo(-60, 34, -24, 44, 0, 24), g.bezierCurveTo(24, 44, 60, 34, 92, 40), g.bezierCurveTo(84, 14, 30, -10, 0, 6)));
      const c = g.createRadialGradient(-8, -10, 2, 0, 0, 30);
      c.addColorStop(0, "#ffb29a"), c.addColorStop(1, "#e0604e"), pose(g, c, () => disc(g, 0, -4, 28, 23));
      if (e.stress > 0.4 && e.ouvre === null) pose(g, "#6b1a24", () => disc(g, 0, 48, 17, 9 + 7 * e.stress));
      goutte(g, -98, -60, e, 0.1), goutte(g, 98, -54, e, 0.6);
      g.translate(0, -chapeau), g.rotate(-chapeau * 0.004);
      const p = 14 * sin(e.T * 2.1);
      pose(g, cote(g, -130, 130, "#a5141f", "#ff5a50", "#d8232f", "#8c0f1a"), () => (g.beginPath(), g.moveTo(-122, -66), g.bezierCurveTo(-90, -160, -30, -176, 24 + p, -214), g.bezierCurveTo(30 + p * 0.5, -150, 104, -130, 122, -66), g.quadraticCurveTo(0, -100, -122, -66))), pose(g, "#fffdf6", () => disc(g, 26 + p, -212, 15)), trait(g, "#8c0f1a", 11, () => (g.moveTo(-118, -68), g.quadraticCurveTo(0, -101, 118, -68))), g.restore();
    },
  },
  {
    id: "grille", nom: "Le Grille-pain", heure: [0, 0, 84], lampes: [0, 104, 440], plaque: "#2b3240", mat: [-190, -110, "C’est prêt !"], boum: { mot: "Cramé !", tons: ["#ffb52e", "#c9782e", "#3a2216", "#e8edf4"] }, tons: ["#c3cddb", "#8693a8", "#5b677c", "#333c4c"],
    fond(g) {
      pose(g, "rgba(0,0,0,.3)", () => disc(g, 0, 208, 330, 22));
      for (const k of [-1, 1]) pose(g, "#1c1520", () => box(g, k * 210 - 44, 178, 88, 30, 10));
      pose(g, pente(g, -140, 190, "#ffffff", "#c6d0de", "#8a96aa", "#dfe6ef", "#77839a"), () => box(g, -290, -130, 580, 318, 74)), pose(g, "#b9322f", () => box(g, -290, 146, 580, 42, 20)), pose(g, "rgba(255,255,255,.75)", () => box(g, -246, -108, 380, 12, 6));
      vitre(g, this.heure, "#59657a"), pose(g, "#2b3240", () => box(g, 300, -80, 13, 190, 6));
    },
    derriere(g, e) {
      // The slices come up as things get solved.
      const n = e.fait.filter(Boolean).length / max(1, e.fait.length), chaud = 0.3 + 0.7 * e.stress;
      [-120, 120].forEach((x, i) => {
        const saut = e.ouvre === null ? 0 : 210 * max(0, sin(clamp(e.ouvre / 1.3) * PI)) + 40 * clamp(e.ouvre), y = -128 - 66 * n - saut + 4 * e.on * sin(e.T * 50), brun = clamp(1 - e.u);
        g.save(), g.translate(x, y), g.rotate(e.ouvre === null ? 0 : (i ? 1 : -1) * 0.3 * sin(clamp(e.ouvre / 1.3) * PI));
        for (const [k, c] of [[1, `rgb(${lerp(190, 60, brun)},${lerp(120, 30, brun)},${lerp(50, 14, brun)})`], [0.86, `rgb(${lerp(255, 120, brun)},${lerp(222, 70, brun)},${lerp(150, 34, brun)})`]] as const) pose(g, c, () => (g.beginPath(), g.moveTo(-86 * k, 130), g.lineTo(-86 * k, 6), g.bezierCurveTo(-122 * k, -10 * k, -100 * k, -62 * k, -58 * k, -56 * k), g.lineTo(58 * k, -56 * k), g.bezierCurveTo(100 * k, -62 * k, 122 * k, -10 * k, 86 * k, 6), g.lineTo(86 * k, 130), g.closePath()));
        g.restore();
        if (e.ouvre === null) (g.globalAlpha = 0.5 * chaud), pose(g, "#ff6a1c", () => disc(g, x, -126, 112, 20 + 6 * e.on)), (g.globalAlpha = 1);
      });
      if (e.stress > 0.3 && e.ouvre === null) vapeur(g, 0, -140, 0.1, e, e.stress);
    },
    devant(g, e) {
      // The lever goes down with the time.
      const y = e.ouvre === null ? lerp(76, -66, e.u) : lerp(76, -66, back(e.ouvre * 3));
      pose(g, "#1c1520", () => box(g, 286, y - 15, 62, 30, 12)), pose(g, "rgba(255,255,255,.25)", () => box(g, 294, y - 10, 46, 6, 3));
    },
  },
];
const toiles = new Map<string, HTMLCanvasElement>();
/** What does not move, painted once: a projector has better things to do. */
export function fond(m: Modele): HTMLCanvasElement {
  let c = toiles.get(m.id);
  if (!c) toiles.set(m.id, (c = document.createElement("canvas"))), (c.width = 1200), (c.height = 900), ((g) => (g.scale(1.5, 1.5), g.translate(400, 300), m.fond(g)))(c.getContext("2d")!);
  return c;
}
export const CALME: Etat = { T: 0, stress: 0, on: 0, fait: [false, false, false], bon: [], u: 1, ouvre: null, mal: 0 };
export function bombeNue(g: G, m: Modele, e: Etat) {
  m.derriere?.(g, e), g.drawImage(fond(m), -400, -300, 800, 600), m.devant?.(g, e);
}
