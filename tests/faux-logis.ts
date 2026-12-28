// A living room that does not exist, and a telephone in the middle of it: what its lens would film, whichever way it is held.
export interface Faux {
  coins: [number, number][];
  haut: number;
  oeil: number;
  /** Half the height of the picture, in focal lengths. */
  demi: number;
  /** How far the north of the telephone is from the wall of the game, radians. */
  nord: number;
}
/** To be run in a page before it loads: `camera(cap, pente, roulis)` turns the telephone, in radians. */
export function fausseCamera(p: Faux) {
  const W = 180, H = 320, c = document.createElement("canvas"), g = c.getContext("2d")!, im = g.createImageData(W, H), { sin, cos, hypot, floor, PI } = Math;
  (c.width = W), (c.height = H);
  const bruit = (a: number, b: number) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
  const teinte = (m: number, u: number, v: number, L: number): [number, number, number] => {
    // Floor boards, a rug, a ceiling with a lamp in it.
    if (m === -1) { const k = floor(u / 0.18), t = 0.8 + 0.2 * bruit(k, floor(v / 0.9 + k * 0.37)), r = hypot(u - 0.4, v - 0.3); return r < 0.95 ? (floor(r * 8) % 2 ? [150, 40, 60] : [220, 190, 150]) : [150 * t, 100 * t, 60 * t]; }
    if (m === -2) return hypot(u, v) < 0.25 ? [255, 250, 220] : [205, 205, 200];
    if (v < 0.1) return [240, 238, 230];
    const F = [[196, 214, 206], [222, 200, 170], [180, 190, 220], [214, 180, 190]][m % 4], f = 0.92 + 0.08 * ((floor(u / 0.12) + floor(v / 0.24)) % 2) + 0.05 * bruit(floor(u * 12), floor(v * 12) + m);
    const dans = (x: number, y: number, w: number, h: number) => u > x && u < x + w && v > y && v < y + h;
    if (m === 0 && dans(L * 0.2, 0.9, L * 0.6, 1.2)) return dans(L * 0.2 + 0.05, 0.95, L * 0.6 - 0.1, 1.1) ? [245, 245, 250] : [30, 30, 34];
    if (m === 1 && dans(0.7, 0, 0.9, 2.05)) return dans(1.45, 0.95, 0.08, 0.08) ? [230, 190, 60] : [104, 66, 44];
    if (m === 1 && dans(2.3, 1.1, 0.8, 0.9)) return floor((u - 2.3) * 10 + v * 6) % 2 ? [40, 90, 160] : [230, 120, 40];
    if (m === 2 && dans(1, 0.8, 1.7, 1.3)) return floor((u - 1) / 0.85) !== floor((u - 0.94) / 0.85) ? [250, 250, 250] : [120 + 60 * v, 180, 235];
    if (m === 2 && dans(3.4, 0, 0.9, 1.9)) return floor(v / 0.38) !== floor((v - 0.03) / 0.38) ? [60, 40, 30] : [80 + 150 * bruit(floor(u * 18), floor(v / 0.38)), 60 + 120 * bruit(floor(u * 18), 9), 90];
    if (m === 3 && dans(0.8, 1.2, 0.6, 0.8)) return hypot(u - 1.1, v - 1.6) < 0.22 ? [250, 220, 60] : [30, 120, 90];
    if (m === 3 && dans(2, 0, 2.1, 0.85)) return v > 0.45 && bruit(floor(u * 1.6), 3) > 0.4 ? [190, 70, 60] : [150, 50, 50];
    return [F[0] * f, F[1] * f, F[2] * f];
  };
  const etat = { cap: 0, pente: 0, roulis: 0, muet: false }, D = 180 / PI;
  const peins = () => {
    const { cap: C, pente: P, roulis: R } = etat, f = [sin(C) * cos(P), sin(P), -cos(C) * cos(P)], r0 = [cos(C), 0, sin(C)], u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]], cr = cos(R), sr = sin(R), r = r0.map((a, i) => a * cr - u0[i] * sr), u = u0.map((a, i) => a * cr + r0[i] * sr);
    const n = p.coins.length, sol = -p.oeil, toit = p.haut - p.oeil;
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
      const X = ((x + 0.5) / W * 2 - 1) * p.demi * W / H, Y = (1 - (y + 0.5) / H * 2) * p.demi, v = [0, 1, 2].map((i) => f[i] + r[i] * X + u[i] * Y);
      let d = v[1] < 0 ? sol / v[1] : toit / v[1], m = v[1] < 0 ? -1 : -2, q = v[0] * d, s = v[2] * d, L = 1;
      for (let i = 0; i < n; i++) { const a = p.coins[i], b = p.coins[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], k = v[0] * ez - v[2] * ex, t = (a[0] * ez - a[1] * ex) / k, w = (a[0] * v[2] - a[1] * v[0]) / k; if (t > 0 && t < d && w >= 0 && w <= 1) (d = t), (m = i), (L = hypot(ex, ez)), (q = w * L), (s = v[1] * t - sol); }
      const t = teinte(m, q, s, L), l = 1 / (1 + d * 0.06);
      (im.data[o] = t[0] * l), (im.data[o + 1] = t[1] * l), (im.data[o + 2] = t[2] * l), (im.data[o + 3] = 255);
    }
    g.putImageData(im, 0, 0);
  };
  const dis = () => {
    if (etat.muet) return;
    // Back to what an iPhone says: z, x', y''.
    // Never quite upright: at that very angle these three numbers no longer say which way it looks.
    const { cap: C, pente: P0, roulis: R } = etat, P = P0 || 0.004, A = C + p.nord, f = [sin(A) * cos(P), cos(A) * cos(P), sin(P)], r0 = [cos(A), -sin(A), 0], u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]], r = r0.map((a, i) => a * cos(R) - u0[i] * sin(R)), u = u0.map((a, i) => a * cos(R) + r0[i] * sin(R)), n = f.map((a) => -a);
    let beta = Math.asin(Math.max(-1, Math.min(1, u[2]))), gamma = Math.atan2(-r[2], n[2]), alpha = Math.atan2(-u[0], u[1]);
    if (gamma > PI / 2 || gamma < -PI / 2) (beta = PI - beta), (gamma = Math.atan2(r[2], -n[2])), (alpha = Math.atan2(u[0], -u[1]));
    dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: ((alpha * D) + 360) % 360, beta: beta * D, gamma: gamma * D }));
  };
  peins();
  Object.assign(window, { camera: (cap: number, pente = 0, roulis = 0) => (Object.assign(etat, { cap, pente, roulis }), peins(), dis()), orientation_: etat });
  setInterval(dis, 40);
  const flux = () => { const s = (c as HTMLCanvasElement & { captureStream(f: number): MediaStream }).captureStream(12); const id = setInterval(() => (g.putImageData(im, 0, 0), s.getTracks().every((t) => t.readyState === "ended") && clearInterval(id)), 80); return s; };
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async (o: MediaStreamConstraints) => { if (!o.video) throw new Error("no"); return flux(); }, enumerateDevices: async () => [], addEventListener: () => 0, removeEventListener: () => 0 } });
}
