// The back room: a lamp that swings, a table with three chairs, and a slate where the evening is counted.
import { bras, chapeau } from "./accessoires";
import { creme, marcelRond, menottes, outil } from "./arsenal";
import type { Outil, Place } from "./cartouches";
import { H, W } from "./scene";
import type { Jeu, Qui } from "./jeu";
import { CAMP } from "./joute";
import { back, box, clamp, cos, disc, exp, floor, lerp, max, min, random, sin, smooth, TAU, write, type G } from "./pinceau";
import { gobelet, joint, unite } from "./mises";
import { nomDe, son } from "./outils";
import { tete } from "./tetes";

const INK = "#1d0a22";
/** Where each head is; Marcel's moves. */
export const TETE_X = [262, 1338, 800] as const, TETE_Y = [398, 398, 236] as const;
/** What lies in front of each. */
export const DEVANT = [[250, 742], [1350, 742], [800, 688]] as const;
export const BORD = (x: number) => 836 - 206 * Math.sqrt(max(0, 1 - ((x - 800) / 900) ** 2));
export interface Etat {
  vies?: number[];
  max?: number;
  outils?: Outil[][];
  lie?: boolean[];
  tour?: Place | -1;
  /** Where each hand goes, when it is not lying on the table. */
  main?: ([number, number] | null)[];
}
export class Salle {
  readonly j: Jeu;
  /** Games won: left, right, Marcel. */
  readonly score = [0, 0, 0];
  /** When each face received something, and how much. */
  readonly recu = [-99, -99, -99];
  readonly fort = [false, false, false];
  /** Things that have just been put down: when, for each place in each pocket. */
  private poses: number[][] = [[], [], []];
  private elan = 0;
  private angle = 0;
  private vite = 0;
  private avant = 0;
  private mur: HTMLCanvasElement | null = null;
  private halo: HTMLCanvasElement | null = null;
  private mains: [number, number][] = [[150, 716], [1450, 716], [700, 640]];
  constructor(j: Jeu) {
    this.j = j;
  }
  entre() {
    const { scene } = this.j;
    scene.piece = (g, t) => this.fond(g, t);
    scene.pose(730, 800, 0.96);
    scene.vise = { x: W / 2, y: H / 2, k: 1 };
    this.j.marcel.habille(null);
  }
  /** Only the room, without its slate. */
  mur_(g: G, t: number) {
    this.nu = true, this.fond(g, t);
  }
  private nu = false;
  sort() {
    this.j.scene.piece = null;
    this.j.scene.vise = { x: W / 2, y: H / 2, k: 1 };
    this.j.scene.pose(300);
  }
  /** The lamp does not like noise. */
  secoue(n = 1) {
    this.vite += (random() < 0.5 ? -1 : 1) * n * 1.4;
    this.elan = 1;
  }
  /** What is being drunk, by whom: beside the head, and the game waits. */
  private boisson: { n: number; left: number; vu: number; at: number; de: number }[] | null = null;
  /** So many sips, or puffs, for some; the others watch. `compte`: each one that goes down. */
  async boit(qui: Qui[], n: number, compte: (i: Qui) => void) {
    const { j } = this, { mode } = j, fume = mode === "nuage", avant = j.ecoute, l = [0, 1].map((i) => ({ n: qui.includes(i as Qui) ? n : 0, left: qui.includes(i as Qui) ? n : 0, vu: 1, at: -9, de: j.temps }));
    this.boisson = l;
    ([0, 1] as Qui[]).forEach((i) => j.montre(i, l[i].n ? { t: "gorgees", mode, n, bu: 0, non: "Passer" } : { t: "mur", mot: `${n} ${unite(mode, n)} pour ${nomDe(j, (1 - i) as Qui)}` }));
    j.ecoute = (i, r) => {
      const b = l[i];
      if (r.r === "passe") b.left = 0;
      if (r.r !== "gorgee" || !b.left || j.temps - b.at < 0.35) return;
      b.left--, (b.at = j.temps);
      compte(i);
      j.sono.jouer(fume ? "bouffee" : "gorgee", son(i));
      j.change(i, { bu: n - b.left });
    };
    await j.jusqua(() => l.every((b) => !b.left), fume ? 240 : 75);
    j.ecoute = avant;
    await j.attendre(0.7);
    this.boisson = null;
  }
  tete(p: Place): { x: number; y: number } {
    if (p === 2) return this.j.scene.bec;
    return { x: TETE_X[p], y: TETE_Y[p] };
  }
  nom(p: Place) {
    return p === 2 ? "Marcel" : nomDe(this.j, p as Qui);
  }
  /** Closer to somebody, or back to the whole table. */
  approche(p: Place | null, k = 1.32) {
    if (p === null) return void (this.j.scene.vise = { x: W / 2, y: H / 2, k: 1 });
    const { x, y } = this.tete(p), a = W / 2 / k, b = H / 2 / k;
    this.j.scene.vise = { x: clamp(x, a, W - a), y: clamp(y + 70, b, H - b), k };
  }
  private peins() {
    const c = (this.mur = document.createElement("canvas"));
    c.width = W, c.height = H;
    const g = c.getContext("2d", { alpha: false })!, ciel = g.createLinearGradient(0, 0, 0, H);
    ciel.addColorStop(0, "#2a1430"), ciel.addColorStop(0.7, "#4a2038"), ciel.addColorStop(1, "#1a0a18");
    g.fillStyle = ciel;
    g.fillRect(0, 0, W, H);
    let n = 5;
    const h = () => (n = (n * 16807) % 2147483647) / 2147483647;
    // Bricks, a few of them missing.
    for (let r = 0; r < 14; r++) for (let q = -1; q < 17; q++) {
      const x = q * 100 + (r % 2 ? 50 : 0), y = r * 46, v = h();
      if (v < 0.09) continue;
      g.fillStyle = `rgba(${150 + v * 50},${66 + v * 26},${70 + v * 22},${0.22 + v * 0.2})`;
      box(g, x + 3, y + 3, 94, 40, 6), g.fill();
      g.fillStyle = "rgba(255,220,200,.05)", box(g, x + 6, y + 5, 88, 7, 3), g.fill();
    }
    g.fillStyle = "#2b1424", g.fillRect(0, 610, W, 290);
    g.fillStyle = "#5c3040", g.fillRect(0, 602, W, 14);
    // The door one came in by: there is light under it.
    g.fillStyle = "#1a0b18", box(g, 1010, 150, 210, 470, 10), g.fill();
    g.fillStyle = "#6a2f36", box(g, 1022, 162, 186, 458, 6), g.fill();
    g.fillStyle = "#52222c";
    for (const [a, b, w, q] of [[1040, 186, 150, 180], [1040, 392, 150, 200]]) box(g, a, b, w, q, 6), g.fill();
    g.fillStyle = "#ffcf3f", disc(g, 1186, 398, 9), g.fill();
    g.fillStyle = "#ffe9a8", g.fillRect(1024, 612, 182, 7);
    g.fillStyle = "#fff6e2", box(g, 1070, 232, 90, 62, 6), g.fill();
    write(g, "Sortie", 1115, 254, { size: 24, color: "#b3122f" }), write(g, "(non)", 1115, 279, { size: 17, color: INK });
    // Crates and bottles, and somebody's old slip drying.
    for (const [x, y, w] of [[54, 512, 150], [70, 420, 124], [1460, 512, 150]]) {
      g.fillStyle = "#2a130f", box(g, x - 4, y - 4, w + 8, 104, 6), g.fill();
      g.fillStyle = "#8a5a34", box(g, x, y, w, 96, 4), g.fill();
      g.strokeStyle = "#5c3820", (g.lineWidth = 6), g.beginPath(), g.moveTo(x, y + 32), g.lineTo(x + w, y + 32), g.moveTo(x, y + 64), g.lineTo(x + w, y + 64), g.stroke();
    }
    for (const [i, [x, y]] of ([[82, 420], [118, 420], [158, 420], [1482, 512], [1522, 512], [1562, 512]] as const).entries()) {
      g.fillStyle = ["#2f7d5a", "#8a2f45", "#c98f2e", "#2f6d8a", "#8a2f45", "#2f7d5a"][i];
      box(g, x - 12, y - 58, 24, 58, 6), g.fill(), box(g, x - 5, y - 84, 10, 30, 3), g.fill();
      g.fillStyle = "rgba(255,255,255,.28)", box(g, x - 8, y - 52, 5, 40, 2), g.fill();
    }
    g.strokeStyle = "rgba(255,241,214,.35)", (g.lineWidth = 3), g.beginPath(), g.moveTo(1240, 128), g.quadraticCurveTo(1400, 176, 1600, 120), g.stroke();
    g.fillStyle = "#f3e6d0", g.beginPath(), g.moveTo(1420, 158), g.lineTo(1520, 150), g.lineTo(1516, 176), g.quadraticCurveTo(1484, 190, 1480, 218), g.lineTo(1464, 220), g.quadraticCurveTo(1456, 192, 1424, 184), g.fill();
    g.fillStyle = "#ff5d8f";
    for (const [x, y] of [[1448, 170], [1494, 166], [1471, 194]]) disc(g, x, y, 5), g.fill();
    // The slate.
    g.fillStyle = "#6e3a1e", box(g, 402, 118, 268, 226, 10), g.fill();
    g.fillStyle = "#1f3a36", box(g, 414, 130, 244, 202, 5), g.fill();
    g.fillStyle = "rgba(255,255,255,.06)", disc(g, 500, 200, 90, 40, -0.3), g.fill();
    const o = (this.halo = document.createElement("canvas"));
    o.width = W / 4, o.height = H / 4;
    const q = o.getContext("2d")!, v = q.createRadialGradient(200, 128, 70, 200, 128, 262);
    v.addColorStop(0, "rgba(10,4,16,0)"), v.addColorStop(0.55, "rgba(10,4,16,.34)"), v.addColorStop(1, "rgba(10,4,16,.8)");
    q.fillStyle = v;
    q.fillRect(0, 0, W / 4, H / 4);
  }
  private fond(g: G, t: number) {
    if (!this.mur) this.peins();
    const dt = clamp(t - this.avant, 0, 0.05), { j } = this;
    this.avant = t;
    this.vite += (-this.angle * 9 - this.vite * 0.55 + 0.32 * sin(t * 1.9)) * dt;
    this.angle += this.vite * dt;
    this.elan = max(0, this.elan - dt * 1.6);
    g.drawImage(this.mur!, -40, -22, W + 80, H + 45);
    // A sign with a loose contact.
    const on = sin(t * 0.9) > -0.96 && (sin(t * 31) > -0.2 || sin(t * 0.63) < 0.93) ? 1 : 0.25;
    g.globalAlpha = on;
    g.lineCap = g.lineJoin = "round";
    for (const [w, c] of [[17, "rgba(255,70,140,.22)"], [7, "#ff5d9c"], [2.5, "#ffe3ee"]] as const) {
      g.strokeStyle = c, (g.lineWidth = w);
      // A bird on one leg, as well as one can bend glass.
      g.beginPath(), g.moveTo(222, 214), g.lineTo(222, 158), g.moveTo(222, 158), g.bezierCurveTo(150, 156, 168, 88, 222, 96), g.bezierCurveTo(282, 102, 272, 158, 222, 158), g.moveTo(258, 112), g.bezierCurveTo(306, 84, 246, 62, 268, 34), g.bezierCurveTo(282, 16, 314, 26, 306, 52), g.lineTo(326, 60), g.moveTo(222, 214), g.lineTo(240, 214), g.moveTo(222, 184), g.lineTo(190, 196), g.stroke();
    }
    g.globalAlpha = 1;
    if (this.nu) return this.lampe(g, t);
    // What has been won so far, in chalk.
    write(g, "Ardoise", 536, 156, { size: 27, color: "rgba(255,255,255,.75)" });
    ([0, 1, 2] as Place[]).forEach((p, i) => {
      const y = 196 + i * 48;
      if (p === 2) marcelRond(g, 440, y, 19, t);
      else tete(g, j.nom(p as Qui), 440, y, 19, { t, joie: 0.3 });
      g.strokeStyle = "rgba(255,255,255,.85)", (g.lineWidth = 4);
      for (let k = 0; k < min(15, this.score[p]); k++) {
        const x = 474 + floor(k / 5) * 60 + (k % 5) * 11;
        g.beginPath(), k % 5 === 4 ? (g.moveTo(x - 50, y + 11), g.lineTo(x - 2, y - 11)) : (g.moveTo(x, y - 13), g.lineTo(x + 2, y + 13)), g.stroke();
      }
    });
    this.lampe(g, t);
  }
  private lampe(g: G, t: number) {
    const a = this.angle * 0.55, l = 128, x = 800 + sin(a) * l, y = cos(a) * l;
    g.strokeStyle = "#120810", (g.lineWidth = 6), g.beginPath(), g.moveTo(800, -30), g.lineTo(x, y - 30), g.stroke();
    // Smoke, in what light there is.
    g.fillStyle = "rgba(255,226,180,.05)";
    for (let i = 0; i < 6; i++) disc(g, 800 + 420 * sin(t * 0.13 + i * 1.7), 250 + 120 * sin(t * 0.19 + i * 2.3), 190 + 30 * i, 44 + 6 * i, 0.1 * sin(t * 0.2 + i)), g.fill();
    const c = g.createLinearGradient(x, y, x - sin(a) * 700, 800);
    c.addColorStop(0, `rgba(255,220,140,${0.36 + 0.1 * this.elan * sin(t * 40)})`), c.addColorStop(1, "rgba(255,210,130,.04)");
    g.fillStyle = c;
    g.beginPath(), g.moveTo(x - 58, y + 14), g.lineTo(x + 58, y + 14), g.lineTo(x + 640 - sin(a) * 800, 900), g.lineTo(x - 640 - sin(a) * 800, 900), g.fill();
    g.save();
    g.translate(x, y), g.rotate(-a);
    g.fillStyle = "#fff3c4", disc(g, 0, 16, 26, 22), g.fill();
    g.fillStyle = "#1f5a50", g.beginPath(), g.moveTo(-14, -34), g.lineTo(14, -34), g.quadraticCurveTo(30, -8, 84, 16), g.lineTo(-84, 16), g.quadraticCurveTo(-30, -8, -14, -34), g.fill();
    g.fillStyle = "rgba(255,255,255,.22)", g.beginPath(), g.moveTo(-10, -28), g.lineTo(-2, -28), g.quadraticCurveTo(-12, -4, -44, 10), g.lineTo(-62, 10), g.quadraticCurveTo(-22, -8, -10, -28), g.fill();
    g.fillStyle = "#ffe9a8", g.fillRect(-84, 13, 168, 6);
    g.restore();
  }
  /** The two of you, in your chairs; the table comes after. */
  joueurs(g: G, e: Etat, u: number) {
    const { j } = this, { t } = j.scene, now = j.temps;
    ([0, 1] as Qui[]).forEach((p) => {
      const s = p ? 1 : -1, x = TETE_X[p], y = TETE_Y[p], mort = !!e.vies && !e.vies[p], k = back(u * 1.8 - 0.2 - p * 0.12), choc = exp(-max(0, now - this.recu[p]) * 6), dy = (1 - k) * 420;
      g.save();
      g.translate(s * choc * 46, dy + (mort ? 16 + 9 * sin(t * 1.6 + p) : 0)), g.globalAlpha = mort ? 0.5 : 1;
      // The chair, then a jacket, then who wears it.
      g.fillStyle = "#2a130f", box(g, x - 122, y + 18, 244, 330, 40), g.fill();
      g.fillStyle = "#6a2f36", box(g, x - 110, y + 30, 220, 320, 32), g.fill();
      const c = ["#c2265e", "#1c6fa0"][p], f = ["#8a1744", "#134f75"][p];
      g.fillStyle = INK, g.beginPath(), g.moveTo(x - 128, 720), g.quadraticCurveTo(x - 136, y + 104, x - 46, y + 82), g.lineTo(x + 46, y + 82), g.quadraticCurveTo(x + 136, y + 104, x + 128, 720), g.fill();
      g.fillStyle = c, g.beginPath(), g.moveTo(x - 121, 720), g.quadraticCurveTo(x - 128, y + 112, x - 42, y + 90), g.lineTo(x + 42, y + 90), g.quadraticCurveTo(x + 128, y + 112, x + 121, 720), g.fill();
      g.fillStyle = "#fff6e2", g.beginPath(), g.moveTo(x - 32, y + 88), g.lineTo(x + 32, y + 88), g.lineTo(x, y + 190), g.fill();
      g.fillStyle = f, g.beginPath(), g.moveTo(x - 44, y + 86), g.lineTo(x - 4, y + 200), g.lineTo(x - 58, y + 170), g.fill(), g.beginPath(), g.moveTo(x + 44, y + 86), g.lineTo(x + 4, y + 200), g.lineTo(x + 58, y + 170), g.fill();
      if (e.tour === p && !mort) g.fillStyle = `rgba(255,220,130,${0.3 + 0.1 * sin(t * 5)})`, disc(g, x, y, 146 + 6 * sin(t * 5)), g.fill();
      g.fillStyle = CAMP[p], disc(g, x, y, 122), g.fill();
      tete(g, j.nom(p), x, y, 114, { t, joie: mort ? -1 : j.joie[p], oeil: -s * (e.tour === p ? 0.3 : 0.8) });
      creme(g, x, y + 4, 112, now - this.recu[p], 12, this.fort[p]);
      // Gone, but not far.
      if (mort) (g.globalAlpha = 1), (g.strokeStyle = `rgba(255,236,150,${0.75 + 0.2 * sin(t * 3)})`), (g.lineWidth = 11), disc(g, x, y - 146, 62, 17), g.stroke();
      g.restore();
      g.globalAlpha = 1;
    });
    const b = j.scene.bec;
    creme(g, b.x, b.y, 88, now - this.recu[2], 12, this.fort[2]);
    // A drop of what he has had shows less on him than on you.
    if (e.vies && !e.vies[2]) chapeau(g, b.x - 20, b.y - 84, 58, "#2b1230", 0.12);
  }
  /** What somebody is drinking, in front of everything. */
  verre(g: G, u: number) {
    const { j } = this, now = j.temps, fume = j.mode === "nuage";
    this.boisson?.forEach((b, p) => {
      if (!b.n) return;
      const s = p ? 1 : -1, v = back((now - b.de) * 2.6), q = max(0, 1 - (now - b.at) * 2), gx = TETE_X[p] - s * 262, gy = 390;
      b.vu += (b.left / b.n - b.vu) * 0.12;
      if (fume) joint(g, gx, gy, 250 * max(0.01, v), b.vu, u, s > 0 ? -0.5 : -0.6, q);
      else gobelet(g, gx, gy, 236 * max(0.01, v), b.vu * 0.94, u, p ? "#5cc9ff" : "#ff5d8f", q);
      write(g, b.left ? `${b.left} ${unite(j.mode, b.left)}` : fume ? "Aaah…" : "Santé !", gx, gy + 172, { size: 58, color: "#ffe36b", shade: "rgba(0,0,0,.7)" });
    });
  }
  table(g: G) {
    g.fillStyle = "rgba(0,0,0,.45)", disc(g, 800, 852, 916, 214), g.fill();
    g.fillStyle = "#3a1a14", disc(g, 800, 846, 912, 212), g.fill();
    g.fillStyle = "#8a4a2a", disc(g, 800, 836, 906, 208), g.fill();
    const drap = g.createRadialGradient(800 - this.angle * 260, 800, 60, 800, 830, 820);
    drap.addColorStop(0, "#3f9a6e"), drap.addColorStop(0.5, "#22664e"), drap.addColorStop(1, "#123a34");
    g.fillStyle = drap, disc(g, 800, 840, 868, 190), g.fill();
    g.strokeStyle = "rgba(255,233,168,.28)", (g.lineWidth = 4), disc(g, 800, 844, 800, 164), g.stroke();
  }
  /** Hands on the felt, or wherever they are wanted. */
  bras(g: G, e: Etat, dt: number) {
    ([0, 1, 2] as Place[]).forEach((p) => {
      const but = e.main?.[p], [rx, ry] = p === 2 ? [676, 660] : p ? [1470, 718] : [130, 718], [x, y] = but ?? [rx, ry], m = this.mains[p], k = 1 - exp(-dt * 11);
      m[0] = lerp(m[0], x, k), m[1] = lerp(m[1], y, k);
      if (e.vies && !e.vies[p]) return;
      const c = p === 2 ? "#f2638a" : ["#c2265e", "#1c6fa0"][p], [sx, sy] = p === 2 ? [752, 560] : [TETE_X[p] + (but ? (p ? -92 : 92) : p ? 96 : -96), 560];
      if (p < 2 || but) bras(g, sx, sy, m[0], m[1], p === 2 ? 0.72 : 0.86, but ? 0.75 : 0.2, c, but ? 46 : 60);
      if (e.lie?.[p]) menottes(g, m[0], m[1] - 6, p === 2 ? 1 : 1.25, this.j.scene.t);
    });
  }
  /** Hearts, and what is still in each one's pockets. */
  poches(g: G, e: Etat) {
    const { j } = this, { t } = j.scene, fume = j.mode === "nuage";
    ([0, 1, 2] as Place[]).forEach((p) => {
      const [x, y] = DEVANT[p];
      if (e.vies) {
        const n = e.max ?? 0, hx = p === 2 ? (e.outils ? 800 : 958) : x, hy = p === 2 ? 634 : 596;
        g.fillStyle = "rgba(20,8,24,.72)", box(g, hx - n * 21 - 14, hy - 23, n * 42 + 28, 46, 23), g.fill();
        for (let i = 0; i < n; i++) {
          const on = i < e.vies[p];
          g.save(), g.translate(hx + (i - (n - 1) / 2) * 42, hy - 1), g.scale(on ? 1.75 : 1.2, on ? 1.75 : 1.2);
          g.fillStyle = on ? "#ff4d74" : "rgba(255,255,255,.22)";
          g.beginPath(), g.moveTo(0, 9), g.bezierCurveTo(-14, -1, -8, -11, 0, -4.5), g.bezierCurveTo(8, -11, 14, -1, 0, 9), g.fill(), g.restore();
        }
      }
      const l = e.outils?.[p] ?? [], q = this.poses[p];
      while (q.length < l.length) q.push(j.temps + 0.08 * (q.length % 4));
      q.length = l.length;
      l.forEach((k, i) => {
        const v = back((j.temps - q[i]) * 3), r = p === 2 ? 30 : 38, px = x + (i - (l.length - 1) / 2) * r * 2.3;
        if (v <= 0) return;
        g.fillStyle = "rgba(0,0,0,.3)", disc(g, px, y + r * 0.95, r * 0.9, r * 0.22), g.fill();
        outil(g, k, px, y - (1 - v) * 120, r * min(1, v), t + i, fume);
      });
    });
  }
  /** What the lamp does not reach. */
  ombre(g: G) {
    if (this.halo) g.drawImage(this.halo, -80 - this.angle * 90, -45, W + 160, H + 90);
  }
}
/** A black page with a hole that opens, or closes. */
export function iris(g: G, u: number, x = 800, y = 420) {
  if (u >= 1) return;
  g.fillStyle = "#08040c";
  g.beginPath();
  g.rect(-W, -H, W * 3, H * 3);
  const r = 1100 * smooth(u) ** 1.6;
  if (r > 1) g.moveTo(x + r, y), g.arc(x, y, r, 0, TAU, true);
  g.fill("evenodd");
}
/** A word on a ribbon, above the table. */
export function ruban(g: G, mot: string, x: number, y: number, u: number, size = 46, c = "#fff6e2", ink = INK) {
  const k = back(u * 3);
  if (k <= 0) return;
  g.save();
  g.translate(x, y), g.scale(min(1.1, max(0.01, k)), max(0.01, k)), g.rotate(-0.02);
  g.font = `400 ${size}px Shrikhand, serif`;
  const w = g.measureText(mot).width + size * 1.5, h = size * 1.55;
  g.fillStyle = "rgba(0,0,0,.4)", box(g, -w / 2 + 4, -h / 2 + 8, w, h, 12), g.fill();
  g.fillStyle = c, g.beginPath(), g.moveTo(-w / 2 - 22, -h / 2), g.lineTo(w / 2 + 22, -h / 2), g.lineTo(w / 2, 0), g.lineTo(w / 2 + 22, h / 2), g.lineTo(-w / 2 - 22, h / 2), g.lineTo(-w / 2, 0), g.fill();
  write(g, mot, 0, 2, { size, color: ink });
  g.restore();
}
