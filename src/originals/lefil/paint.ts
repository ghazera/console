// Shared drawing vocabulary for « Le Fil ».
export type RGB = [number, number, number];
export const EMBER: RGB = [255, 170, 84];
export const MIST: RGB = [104, 214, 255];
export const GOLD: RGB = [255, 226, 140];
export const WHITE: RGB = [255, 255, 255];
export const VIOLET: RGB = [150, 90, 220];
export const TINTS = [EMBER, MIST] as const;
export const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
export const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
];
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
export const wrap = (v: number, size: number) => ((v % size) + size) % size;

function sprite(color: RGB) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, css(color, 0.9));
  g.addColorStop(0.25, css(color, 0.38));
  g.addColorStop(0.6, css(color, 0.1));
  g.addColorStop(1, css(color, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return canvas;
}
const sprites = new Map<string, HTMLCanvasElement>();

export class Brush {
  readonly c: CanvasRenderingContext2D;
  clock = 0;
  constructor(c: CanvasRenderingContext2D) {
    this.c = c;
  }
  /** Soft additive halo. */
  glow(color: RGB, x: number, y: number, r: number, alpha: number) {
    if (alpha <= 0.004) return;
    const c = this.c, name = color.map((v) => v | 0).join();
    let image = sprites.get(name);
    if (!image) sprites.set(name, (image = sprite(color)));
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = clamp(alpha);
    c.drawImage(image, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  disc(x: number, y: number, r: number, fill: string) {
    const c = this.c;
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    c.fill();
  }
  oval(x: number, y: number, rx: number, ry: number, fill: string, turn = 0) {
    const c = this.c;
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), turn, 0, Math.PI * 2);
    c.fill();
  }
  ring(x: number, y: number, r: number, stroke: string, width: number, from = 0, to = Math.PI * 2) {
    const c = this.c;
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    c.arc(x, y, Math.max(0, r), from, to);
    c.stroke();
  }
  line(points: number[][], stroke: string, width: number) {
    const c = this.c;
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
  }
  box(x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
    const c = this.c;
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  gear(x: number, y: number, r: number, teeth: number, turn: number, fill: string, hole = 0.42) {
    const c = this.c, step = (Math.PI * 2) / teeth;
    c.fillStyle = fill;
    c.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a = turn + i * step;
      for (const [k, d] of [[0, 0.84], [0.14, 1], [0.42, 1], [0.56, 0.84]])
        c.lineTo(x + Math.cos(a + k * step) * r * d, y + Math.sin(a + k * step) * r * d);
    }
    c.closePath();
    c.moveTo(x + r * hole, y);
    c.arc(x, y, r * hole, 0, Math.PI * 2, true);
    c.fill();
  }
  star(x: number, y: number, r: number, turn: number, fill: string) {
    const c = this.c;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const d = k % 2 ? r * 0.47 : r, t = (k / 10) * Math.PI * 2 - Math.PI / 2 + turn;
      c.lineTo(x + Math.cos(t) * d, y + Math.sin(t) * d);
    }
    c.closePath();
    c.fillStyle = c.strokeStyle = fill;
    c.lineJoin = "round";
    c.lineWidth = r * 0.3;
    c.stroke();
    c.fill();
  }
}
