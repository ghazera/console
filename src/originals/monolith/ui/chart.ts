// The map: ground drawn once in slices, then covered by what nobody has seen yet.
import type { Land } from "../world/land";
import { HALLS, SAS } from "../world/land";
import { hypot } from "../world/noise";
import { TINTS } from "../data/looks";
import { CHART, type World } from "../sim/state";
import { pathOf, type Mark } from "./marks";

const STEP = 3, SPAN = { x: -450, z: -1380, w: 900, h: 1840 }, COLS = SPAN.w / STEP, ROWS = Math.ceil(SPAN.h / STEP);
const SITES: Partial<Record<string, Mark>> = { cradle: "capsule", nave: "stag", gate: "gate" };
export class Chart {
  private art = document.createElement("canvas");
  private fog = document.createElement("canvas");
  private row = 0;
  private above = new Float32Array(COLS);
  private seenAt = -1;
  private land: Land;
  constructor(land: Land) {
    this.land = land;
    this.art.width = COLS;
    this.art.height = ROWS;
    this.fog.width = CHART.w;
    this.fog.height = CHART.h;
  }
  /** Draws rows until time is up. Says whether everything is there. */
  work(ms: number): boolean {
    if (this.row >= ROWS) return true;
    const until = performance.now() + ms, g = this.art.getContext("2d")!, { land } = this;
    while (this.row < ROWS && performance.now() < until) {
      const line = g.createImageData(COLS, 1), z = SPAN.z + (this.row + 0.5) * STEP;
      let left = 0;
      for (let i = 0; i < COLS; i++) {
        const x = SPAN.x + (i + 0.5) * STEP, a = hypot(x - HALLS[0].x, z - HALLS[0].z) < HALLS[0].r, b = hypot(x - HALLS[1].x, z - HALLS[1].z) < HALLS[1].r, sas = Math.abs(x) < SAS.half && z < SAS.from + 12 && z > SAS.to - 12;
        if (!a && !b && !sas) {
          const rim = Math.min(hypot(x, z) - HALLS[0].r, hypot(x - HALLS[1].x, z - HALLS[1].z) - HALLS[1].r);
          line.data.set(rim < 11 ? [58, 60, 57, 255] : [0, 0, 0, 0], i * 4);
          this.above[i] = left = 0;
          continue;
        }
        const h = land.soil(x, z), level = land.waterAt(z), deep = level - h, base = b && !a ? -16 : 0, k = Math.max(0, Math.min(1, (h - base) / 46)), lit = Math.max(-1, Math.min(1, ((h - left) + (h - this.above[i])) * 0.42));
        let c: number[];
        if (deep > 0.15) c = [38 - deep * 4, 104 - deep * 11, 112 - deep * 9];
        else {
          c = b && !a ? [96 + k * 60, 98 + k * 50, 66 + k * 50] : [98 + k * 84, 118 + k * 58, 74 + k * 72];
          if (land.roadAt(x, z) < 2.4) c = [188, 172, 134];
          // A line for every six metres climbed.
          const up = Math.floor(h / 6), edge = i && (Math.floor(left / 6) !== up || Math.floor(this.above[i] / 6) !== up);
          c = c.map((v) => v * (1 + lit * 0.34) * (edge ? 0.76 : 1));
        }
        if (sas && !a && !b) c = [120, 116, 104];
        line.data.set([...c, 255], i * 4);
        this.above[i] = left = h;
      }
      g.putImageData(line, 0, this.row++);
    }
    return this.row >= ROWS;
  }
  private veil(w: World) {
    const n = w.seen.reduce((a, b) => a + b, 0);
    if (n === this.seenAt) return;
    this.seenAt = n;
    const g = this.fog.getContext("2d")!, d = g.createImageData(CHART.w, CHART.h);
    w.seen.forEach((v, i) => (d.data[i * 4 + 3] = v ? 255 : 0));
    g.putImageData(d, 0, 0);
  }
  /** Draws onto a panel's canvas. `view` is the point in the middle and the pixels per metre. */
  draw(canvas: HTMLCanvasElement, w: World, view: { x: number; z: number; zoom: number }, who: number, unit: number) {
    const g = canvas.getContext("2d")!, { width: W, height: H } = canvas, s = view.zoom, at = (x: number, z: number): [number, number] => [W / 2 + (x - view.x) * s, H / 2 + (z - view.z) * s];
    this.veil(w);
    g.clearRect(0, 0, W, H);
    g.save();
    const [x0, y0] = at(SPAN.x, SPAN.z);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    // First what was seen, then the ground only there.
    const [fx, fy] = at(CHART.x, CHART.z);
    g.drawImage(this.fog, fx, fy, CHART.w * CHART.cell * s, CHART.h * CHART.cell * s);
    g.globalCompositeOperation = "source-in";
    g.drawImage(this.art, x0, y0, SPAN.w * s, ROWS * STEP * s);
    g.restore();
    const dot = (x: number, z: number, icon: Mark, ink: string, back: string, big = 1) => {
      const [u, v] = at(x, z), r = unit * 0.78 * big;
      if (u < -r || v < -r || u > W + r || v > H + r) return;
      g.beginPath();
      g.arc(u, v, r, 0, 7);
      g.fillStyle = back;
      g.fill();
      g.save();
      g.translate(u - r * 0.72, v - r * 0.72);
      g.scale((r * 1.44) / 24, (r * 1.44) / 24);
      g.strokeStyle = ink;
      g.lineWidth = 2.1;
      g.lineCap = g.lineJoin = "round";
      g.stroke(new Path2D(pathOf(icon)));
      g.restore();
    };
    g.font = `600 ${unit * 0.82}px "Archivo Variable", sans-serif`;
    g.textAlign = "center";
    const label = (text: string, x: number, z: number, dy: number) => {
      const [u, v] = at(x, z);
      g.lineWidth = unit * 0.28;
      g.strokeStyle = "#101716d0";
      g.strokeText(text, u, v + dy);
      g.fillStyle = "#f1ebdc";
      g.fillText(text, u, v + dy);
    };
    for (const p of w.land.sites) if (p.major && w.sites.has(p.index)) {
      dot(p.x, p.z, SITES[p.id] ?? "site", "#141b1a", "#ece6d6");
      label(p.name, p.x, p.z, unit * 1.75);
    }
    let beds = 0;
    for (const p of w.pieces.values()) if (p.piece === "bed" && beds++ < 12) dot(p.x, p.z, "bed", "#141b1a", "#d8b46a", 0.85);
    for (const p of w.pieces.values()) if (p.piece === "beacon") dot(p.x, p.z, "camp", "#141b1a", "#9fe0d2", 0.85);
    for (const p of w.graves) dot(p.x, p.z, "grave", "#f1ebdc", "#7c2f26");
    if (w.capsule) dot(w.capsule.x, w.capsule.z, "capsule", "#0f1b1c", "#7fe0ff");
    if (w.twister) dot(w.twister.x, w.twister.z, "danger", "#141b1a", "#ef7a30", 1.2);
    if (w.trouble?.kind === "raid") dot(w.trouble.x, w.trouble.z, "danger", "#f1ebdc", "#a8352a", 1.2);
    for (const p of w.pins) {
      const [u, v] = at(p.x, p.z), r = unit * 0.7;
      g.fillStyle = TINTS[(w.heroes[p.by]?.look.tint ?? 0) % TINTS.length];
      g.strokeStyle = "#101716";
      g.lineWidth = unit * 0.12;
      g.beginPath();
      g.moveTo(u, v);
      g.lineTo(u - r * 0.75, v - r * 1.3);
      g.arc(u, v - r * 1.6, r * 0.8, Math.PI * 0.85, Math.PI * 0.15);
      g.closePath();
      g.fill();
      g.stroke();
    }
    for (const h of w.heroes) if (h.here) {
      const [u, v] = at(h.x, h.z), r = unit * (h.id === who ? 0.95 : 0.8);
      g.save();
      g.translate(u, v);
      g.rotate(Math.PI - h.eyeYaw);
      g.beginPath();
      g.moveTo(0, -r);
      g.lineTo(r * 0.72, r * 0.8);
      g.lineTo(0, r * 0.42);
      g.lineTo(-r * 0.72, r * 0.8);
      g.closePath();
      g.fillStyle = TINTS[h.look.tint % TINTS.length];
      g.strokeStyle = h.id === who ? "#fffaf0" : "#101716";
      g.lineWidth = unit * 0.16;
      g.stroke();
      g.fill();
      g.restore();
    }
  }
}
