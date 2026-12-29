// The crime, acted out: five ways of coming in, twelve ways of doing it, and nobody ever leaves in one piece. Ink, slapstick, and a great deal of red.
import { abat, acteur, coup, course, entre, innocent, leve, pasSournois, peur, pousse, repos, rire, silhouette, sournois, titube, tourne, type Os, type Role } from "./acteurs";
import { ARMES, type Arme, type Piece } from "./affaire";
import { lentille, plateau } from "./demeure";
import { arme } from "./macabre";
import { cou_, ENCRE, eclab, fil, gicle, haut, mare, OS, plein, SANG, SANG2, tete, tranche, tube, type Pantin } from "./pantins";
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, sin, smooth, TAU, write, type G } from "./pinceau";

export interface Crime { /** Nobody yet: a shape with teeth. */ qui: Pantin | null; victime: Pantin; piece: Piece; arme: Arme; /** Which way in, and what the other one was doing. */ n: number }
/** Seconds: in, up, the thing itself, and then the bow. */
export const ENTREE = 2.7, LEVE = 0.7, ACTE = 4.6, SALUT = 1.6, DUREE = ENTREE + LEVE + ACTE + SALUT, COUP = ENTREE + LEVE;
const h1 = (n: number) => { const x = sin(n * 71.3 + 5.1) * 43758.5; return x - floor(x); }, K = 2.05, X0 = 610, VX = 900, Y = 828;
/** Where each one is held: from the middle of the picture, and how it is turned. */
export const PRISE: Record<Arme, [number, number, number]> = { hachoir: [-0.18, 0.28, 0.5], rasoir: [0.12, 0.25, -0.5], tronconneuse: [-0.3, -0.1, 0.4], scie: [0, -0.24, 2.2], pic: [-0.17, 0.27, 0.55], crochet: [0.12, -0.25, 2.8], perceuse: [-0.2, 0.18, 0.1], cloueuse: [-0.18, 0.1, 0.1], masse: [-0.1, 0.33, 0.35], fer: [0, -0.24, 3], broyeur: [0, 0.2, 0], moulin: [-0.1, 0.25, 0] };
const GROS: Arme[] = ["broyeur", "moulin"];
export const tientArme = (o: Arme, t: number, sang = false, k = 1) => (g: G) => { const [x, y, a] = PRISE[o], r = (GROS.includes(o) ? 120 : 190) * k; g.save(), g.rotate(a), arme(g, o, -x * r, -y * r, r, 0, ARMES[o].bruit ? t : 0, sang), g.restore(); };
const organe = (g: G, i: number, r: number) => { const q = i % 6; if (q === 0) disc(g, 0, 0, r * 0.7), plein(g, "#fffdf6", 4), disc(g, r * 0.16, 0, r * 0.3), plein(g, "#3f9ac0", 3); else if (q === 1) box(g, -r, -r * 0.2, r * 2, r * 0.4, 6), plein(g, OS, 4), disc(g, -r, 0, r * 0.32), plein(g, OS, 4), disc(g, r, 0, r * 0.32), plein(g, OS, 4); else if (q === 2) cou_(g, () => { g.moveTo(0, r * 0.9), g.bezierCurveTo(-r * 1.4, 0, -r * 0.6, -r, 0, -r * 0.3), g.bezierCurveTo(r * 0.6, -r, r * 1.4, 0, 0, r * 0.9); }, "#d0121c", 4); else if (q === 3) tube(g, "#f08a98", r * 0.6, -r, 0, 0, -r, 0, r, r, 0); else if (q === 4) box(g, -r * 0.6, -r * 0.5, r * 1.2, r, 6), plein(g, "#fffbe4", 4), fil(g, ENCRE, 3, 0, -r * 0.5, 0, r * 0.5); else cou_(g, () => { for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, d = r * (0.7 + 0.4 * h1(k + i)); k ? g.lineTo(cos(a) * d, sin(a) * d) : g.moveTo(cos(a) * d, sin(a) * d); } g.closePath(); }, "#e2394a", 4); };
/** Thrown out, falling, and it lands where it lands. */
const jaillit = (g: G, x: number, y: number, e: number, n: number, s: number, f = 1) => { for (let i = 0; i < n; i++) { const a = -PI * (0.1 + 0.8 * h1(i * 3 + s)), v = (420 + 460 * h1(i + s)) * f, q = min(e - 0.04 * i, 1.5); if (q <= 0) continue; const X = x + cos(a) * v * q, Z = min(Y + 20 + 40 * h1(i), y + sin(a) * v * q + 900 * q * q); g.save(), g.translate(X, Z), g.rotate(Z > Y ? h1(i) * 6 : q * 9 + i), organe(g, i + s, 20 + 14 * h1(i * 7)), g.restore(); } };
const poussiere = (g: G, x: number, y: number, e: number, n = 9, c = "#e9dff5") => { if (e < 0 || e > 0.6) return; for (let i = 0; i < n; i++) { const a = -PI * (i / (n - 1)), d = 60 + 260 * smooth(e / 0.6); disc(g, x + cos(a) * d * 1.3, y + sin(a) * d * 0.4, 34 * (1 - e / 0.6) + 4), plein(g, c, 4); } };
/** One white line, very thin. */
const eclat = (g: G, x0: number, y0: number, x1: number, y1: number, e: number) => { if (e < 0 || e > 0.16) return; const w = 26 * (1 - e / 0.16); (g.fillStyle = "#fff"), g.beginPath(), g.moveTo(x0, y0), g.lineTo((x0 + x1) / 2 + w * 0.3, (y0 + y1) / 2 - w), g.lineTo(x1, y1), g.lineTo((x0 + x1) / 2 - w * 0.3, (y0 + y1) / 2 + w), g.closePath(), g.fill(); };

interface Scene { g: G; c: Crime; t: number; /** The victim, standing, as they would like to stay. */ v: (o?: Os, r?: Role, x?: number, y?: number, k?: number) => void; H: number }
/** What whoever did it is doing meanwhile. */
interface Geste { x?: number; o: Os; r?: Role; vide?: boolean; z?: number }
const bande = (g: G, y0: number, y1: number, f: () => void) => { g.save(), g.beginPath(), g.rect(-2000, y0, 5000, y1 - y0), g.clip(), f(), g.restore(); };

const ACTES: Record<Arme, (s: Scene, T: number) => Geste> = {
  // Like a loaf.
  hachoir({ g, c, t, v, H }, T) {
    const N = 7, P = 0.4, h = (H * K) / N, haut_ = Y - H * K, faits = floor(T / P + 0.45), tombe = smooth((T - N * P - 0.3) / 0.7); mare(g, VX, Y + 6, 60 + 46 * min(N, faits), 3, 0.2);
    for (let i = N - 1; i >= 0; i--) { const ok = faits > i, dx = ok ? 26 * sin(i * 2.3 + 1) + 5 * sin(t * 9 + i) * (1 - tombe) : 0, bas = tombe * (N - 1 - i) * h * 0.58, y = haut_ + i * h; g.save(), g.translate(dx + tombe * (h1(i) - 0.5) * 300, bas); bande(g, i ? y : -400, y + h + (i === N - 1 ? 40 : 0), () => v(entre(peur(t), repos(t), ok ? 1 : 0), { humeur: ok ? -0.3 : -1, regard: ok ? [sin(t * 3 + i), 0.4] : [-1, 0], mort: tombe > 0.9 })); if (ok && i) tranche(g, VX - 4, y, (i < 3 ? 50 : 62) * (c.victime.gros ?? 1), 15, 0, c.victime.peau, [[0.1, 0]]); g.restore(); if (ok) gicle(g, VX + dx, y + bas, i % 2 ? -0.5 : PI + 0.5, 120 * (1 - tombe) + 20, t, i); }
    return { o: faits < N ? coup(((T / P + 0.45) % 1) * 0.68, t) : entre(abat(t), repos(t), tombe), x: 640 };
  },
  // Nothing happens. Then it does.
  rasoir({ g, c, t, v, H }, T) {
    const pas = smooth(T / 0.3), e = T - 1.9, ny = Y - (H - 88) * K, k = clamp(e / 0.8), sol = e > 0.8;
    if (e < 0) { v(T < 0.4 ? peur(t) : T < 1.2 ? { ...repos(t), nx: 14, ny: -62 } : repos(t), { humeur: T < 0.4 ? -1 : 0.6, regard: [sin(T * 6), 0] }); T > 0.7 && fil(g, SANG, 4 + 5 * clamp(T - 0.9), VX - 26, ny + 6, VX + 34, ny - 6); }
    else {
      mare(g, VX + 40, Y + 8, 90 + 210 * clamp(e / 2.2), 5, 0.2); const cherche = e > 1.2; v(cherche ? { ...titube(t), nx: 60, ny: -30 + 12 * sin(t * 7), mx: 46, my: -36 + 12 * sin(t * 8), r: 0.4 } : repos(t), { sans: ["tete"] }, VX - (cherche ? 60 * smooth((e - 1.2) / 1.4) : 0));
      const X = VX + 10 + 230 * smooth(k) + (sol ? 40 * min(1, e - 0.8) : 0), Z = sol ? Y - 60 : ny - 70 - 60 * sin(k * PI * 0.6) + (Y - ny) * k * k; g.save(), g.translate(X, Z), g.rotate(0.22 * smooth(e * 5) + 2.6 * k + (sol ? 3.1 * min(1, (e - 0.8) * 1.4) : 0)), g.scale(K, K), tranche(g, 0, c.victime.h, 14, 7, 0, c.victime.peau), tete(g, c.victime, t, { humeur: sol ? -0.2 : -1, regard: [-1, 0], parle: e > 1.7 ? 1 : 0, sang: 0.4 }), g.restore();
    }
    eclat(g, 520, ny + 60, 1300, ny - 70, T - 0.1);
    return { x: lerp(X0, 1240, pas), o: T < 0.35 ? { ...abat(t), pan: 26 } : { ...repos(t), nx: 30, ny: -40 + 6 * sin(t * 8), mx: 22, my: -34 }, r: { vers: 1, humeur: T > 2 ? 1 : 0.2 } };
  },
  // Right down the middle.
  tronconneuse({ g, t, v, H }, T) {
    const D = 1.5, k = clamp(T / D), y = Y - (H + 24) * K + (H + 10) * K * k, e = T - D, o = max(0, e);
    if (e < 0) { v(peur(t, 3), { humeur: -1, regard: [0, -1], sang: k }); fil(g, SANG2, 16, VX + 4, Y - (H + 20) * K, VX + 4, y), fil(g, SANG, 8, VX + 4, Y - (H + 20) * K, VX + 4, y), gicle(g, VX, y, -2.4, 230, t), gicle(g, VX, y, -0.7, 230, t, 4), jaillit(g, VX, y, (T * 1.4) % 0.9, 7, floor(T * 1.4)); for (let i = 0; i < 9; i++) { const a = h1(i + floor(t * 20)) * TAU; fil(g, "#ffe07a", 5, VX + cos(a) * 30, y + sin(a) * 30, VX + cos(a) * 110, y + sin(a) * 110); } }
    else {
      mare(g, VX, Y + 8, 180 + 160 * clamp(e / 2), 7, 0.2); for (const s of [-1, 1]) {
        const a = smooth(o / 0.5), saut = s < 0 && e > 1.3 && e < 2.7, dx = s * (34 + 120 * a) + (s < 0 && e > 1.3 ? -190 * clamp((e - 1.3) / 1.4) : 0), z = saut ? 60 * abs(sin((e - 1.3) * 6.7)) : 0, tb = s > 0 ? smooth((e - 1.5) / 0.35) : 0; g.save(), g.translate(VX + 4 + dx, Y - z), g.rotate(s * (0.13 * a + 0.05 * sin(t * 4 + s)) + tb * 1.36), g.translate(-VX - 4, -Y), g.save(), g.beginPath(), g.rect(s < 0 ? -1000 : VX + 4, -600, s < 0 ? VX + 1004 : 2000, 1700), g.clip(), v(repos(t, s), { humeur: -0.2, regard: [-s, 0], ombre: false, mort: tb > 0.9 }), g.restore();
        // What there was inside.
        const X = VX + 4, h = (H - 16) * K; cou_(g, () => { g.moveTo(X, Y - h), g.bezierCurveTo(X - s * 24, Y - h * 0.86, X - s * 20, Y - h * 0.62, X - s * 6, Y - h * 0.56), g.bezierCurveTo(X - s * 34, Y - h * 0.48, X - s * 30, Y - h * 0.3, X, Y - h * 0.27), g.closePath(); }, "#e2394a", 5); cou_(g, () => g.ellipse(X - s * 7, Y - h * 0.86, 8, 24, 0, 0, TAU), "#ffb9c4", 4); for (let i = 0; i < 4; i++) fil(g, OS, 8, X - s * 2, Y - h * (0.5 - i * 0.05), X - s * 17, Y - h * (0.48 - i * 0.05)); tube(g, "#f08a98", 12, X - s * 6, Y - h * 0.33, X - s * 30, Y - h * 0.3 + 30 * a, X - s * 12, Y - h * 0.27 + 60 * a), g.restore(); gicle(g, X + dx, Y - h * 0.6, s < 0 ? -0.4 : PI + 0.4, 90, t, s + 2); }
    }
    return { x: 630, o: e < 0 ? { ...pousse(t, 1), nx: 62, ny: -96 + 74 * k, mx: 48, my: -92 + 70 * k, r: 0.12 + 0.3 * k } : repos(t) };
  },
  // The legs are not aware of it.
  scie({ g, c, t, v, H }, T) {
    const y = Y - H * 0.33 * K, e = T - 1.1, V = c.victime;
    if (e < 0) { v(peur(t, 3), { humeur: -1 }), gicle(g, VX, y, -0.5, 240, t), gicle(g, VX, y, PI + 0.5, 240, t, 3), jaillit(g, VX, y, (T * 1.5) % 0.9, 6, floor(T * 1.5) + 3); return { x: 640, o: { ...pousse(t, 1), nx: 70, ny: -16, mx: 54, my: -20 } }; }
    mare(g, VX, Y + 8, 130 + 130 * clamp(e / 2), 4, 0.2);
    // Off they go, round the back, and return.
    const L = smooth((e - 0.35) / 1.3), r = smooth((e - 1.75) / 0.9), x = VX + 330 * L - 430 * r, tape = e > 2.65, m = (L > 0 && L < 1) || (r > 0 && r < 1), vers = r > 0 ? -1 : 1, z = tape ? 0 : 0; g.save(), g.translate(x - VX, 0), bande(g, y, 1200, () => v(m ? course(t * 1.7, 0.4) : tape ? { ...repos(t), bx: 62, by: -58, bq: -0.7 } : repos(t), { vers, z })), tranche(g, VX - 2, y + 4, 44 * (V.gros ?? 1), 15, 0, V.peau, [[0, 0]]), gicle(g, VX, y, -PI / 2, 70, t), g.restore();
    const k = clamp(e / 0.5), rampe = max(0, e - 1) * 34; g.save(), g.translate(VX - 40 * k - rampe, y + (Y - y - 26) * k * k), g.rotate(-1.32 * smooth(k)), g.translate(-VX, -y), bande(g, -600, y + 2, () => v({ ...repos(t), nx: 30 + 16 * sin(t * 5), ny: -84, mx: -4 - 16 * sin(t * 5), my: -92, th: 0.25 }, { humeur: -0.4, ombre: false, regard: [0, -1] })), tranche(g, VX, y, 44 * (V.gros ?? 1), 14, 0, V.peau), g.restore(); for (let i = 0; i < 3; i++) tube(g, i % 2 ? "#f08a98" : "#e8707f", 17, VX - 30 - rampe + 20 * i, Y - 14, VX + 30 + 24 * i, Y - 46 + 10 * i, VX + 70 + 26 * i, Y - 6 + 6 * i);
    const bobo = tape ? smooth((e - 2.65) / 0.12) : 0; return { x: 590 - 70 * bobo, z: 70 * bobo * max(0, 1 - (e - 2.65) * 3), o: bobo ? { ...titube(t * 3), r: 0.4 } : { ...rire(t) }, r: { humeur: bobo ? -0.8 : 1, vers: 1 } };
  },
  // On the rocks.
  pic({ g, c, t, v }, T) {
    const V = c.victime, k = haut(V) / 236, hx = VX + 6, hy = Y - (76 + 62 + 14) * k * K - V.h * 0.94 * K, ouvre = smooth((T - 1) / 0.4), bu = smooth((T - 3.1) / 1.2), boing = 0.24 * sin(T * 40) * max(0, 1 - T * 1.6);
    v({ ...repos(t), th: 0, nx: 34, ny: 2 + 6 * boing }, { humeur: T < 0.8 ? -1 : -0.1, regard: [T > 0.2 ? 0.8 * sin(t * 2) : -1, bu], sang: 0.5 });
    if (T < 1) g.save(), g.translate(hx - V.l * K + 6, hy + 4), g.rotate(boing), arme(g, c.arme, -60, 0, 250, PI / 2 + 0.55, 0, true), g.restore(), gicle(g, hx + V.l * K, hy, -0.2, 150 * (1 - T), t);
    if (ouvre > 0) {
      const w = V.l * K * 0.92, y = hy - V.h * K * 0.52; g.save(), disc(g, hx, y, w, 30), plein(g, "#f2b8a4", 6), disc(g, hx, y, w * 0.86, 24), plein(g, "#8f0a18", 4), (g.fillStyle = "#e2394a"), disc(g, hx, y + 3 + 14 * bu, w * 0.78, 19 * (1 - 0.6 * bu)), g.fill();
      // Two cubes, one olive, a straw, a small umbrella.
      [0, 1, 2].forEach((i) => { const q = clamp((T - 1.4 - i * 0.22) / 0.26); if (q > 0) g.save(), g.translate(hx - 34 + i * 36, lerp(y - 420, y - 14 + 3 * sin(t * 4 + i) + 16 * bu, q * q)), g.rotate(q * 2 + i), box(g, -19, -19, 38, 38, 8), plein(g, "rgba(205,240,255,.92)", 5), fil(g, "#fff", 5, -9, -9, 5, -9), g.restore(); });
      if (T > 2.2) { const q = back((T - 2.2) * 3); g.save(), g.translate(hx + 30, y), g.scale(q, q), fil(g, ENCRE, 17, 0, 6, -34, -150, -74, -160), fil(g, "#ffcf3f", 10, 0, 6, -34, -150, -74, -160), g.translate(36, -6), g.rotate(0.35), fil(g, "#8a5a3a", 7, 0, 0, 0, -110), cou_(g, () => { g.moveTo(-58, -96), g.quadraticCurveTo(0, -168, 58, -96), g.quadraticCurveTo(38, -108, 20, -96), g.quadraticCurveTo(0, -108, -20, -96), g.quadraticCurveTo(-38, -108, -58, -96); }, "#ff5a9a", 5), g.restore(); }
      g.translate(hx + w, y), g.rotate(1.9 * ouvre), g.translate(-hx - w, -y), g.beginPath(), g.rect(hx - w * 2.6, y - 500, w * 5.2, 500), g.clip(), g.translate(hx, hy), g.scale(K, K), tete(g, V, 0.4, { humeur: -0.1 }), g.restore();
    }
    return { x: T > 2.9 ? lerp(X0, 700, smooth((T - 2.9) / 0.4)) : X0, o: T < 0.25 ? abat(t) : T > 2.9 ? { ...repos(t), r: 0.3, th: 0.1, hx: 4 } : { ...repos(t), nx: 60, ny: -90 + 8 * sin(T * 14) }, vide: true, r: { regard: [1, 0.2], humeur: 0.8 } };
  },
  // Hung to dry.
  crochet({ g, c, t, v, H }, T) {
    const k = smooth((T - 0.5) / 0.7), zip = smooth((T - 1.7) / 0.5), tour = T > 3 ? (T - 3) * 5 : 0, z = 150 * k, b = 0.16 * sin(T * 3.4) * k, x = VX + 40, cy = Y - (H - 78) * K - z; fil(g, ENCRE, 13, x, -20, x, cy - 40), fil(g, "#c8a060", 7, x, -20, x, cy - 40); mare(g, x, Y + 10, 40 + 190 * zip, 8, 0.2);
    g.save(), g.translate(x, -20), g.rotate(b), g.translate(-x, 20); v({ ...repos(t), hy: -76, ax: -9 + 8 * sin(t * 9) * k, ay: -4 + 10 * k, bx: 10 - 8 * sin(t * 9) * k, by: 10 * k, aq: 0.9 * k, bq: 0.9 * k, mx: -34, my: 6 - 70 * (1 - k), nx: 34, ny: 6 - 70 * (1 - k), th: 0.34 * k }, { humeur: T > 2.4 ? -0.2 : -1, z, ombre: false, vers: cos(tour), mort: T > 2.6 }, x); arme(g, c.arme, x + 16, cy - 6, 230, 0, 0, true);
    if (zip > 0) { const y0 = Y - z - 142 * K, h = 88 * K * zip; cou_(g, () => { g.moveTo(x, y0), g.quadraticCurveTo(x + 46 * zip * cos(tour), y0 + h / 2, x + 4, y0 + h), g.quadraticCurveTo(x - 46 * zip * cos(tour), y0 + h / 2, x, y0); }, "#a01228", 6); for (let i = 0; i < 4; i++) fil(g, OS, 7, x - 22 * zip, y0 + h * (0.2 + i * 0.14), x + 22 * zip, y0 + h * (0.2 + i * 0.14)); const f = clamp((T - 2) / 0.8), B = lerp(y0 + h * 0.8, Y - 10, f * f); for (let i = 0; i < 5; i++) { const w = 38 * sin(t * 4 + i); tube(g, i % 2 ? "#f08a98" : "#e8707f", 16, x + i * 7 - 14, y0 + h * 0.8, x + w + i * 12 - 24, (y0 + h + B) / 2, x + i * 22 - 44, B - abs(sin(t * 5 + i)) * 40 * (1 - f)); } if (f > 0.4) jaillit(g, x, y0 + h, T - 2.3, 6, 5, 0.5); }
    g.restore(); if (T < 0.6) gicle(g, x, cy, -0.6, 180, t);
    return { x: 640, o: T < 0.4 ? coup(0.55 + T * 0.4, t) : T < 1.3 ? { ...pousse(t, 1), nx: 44, ny: -60 + 30 * sin(T * 16), mx: 40, my: -60 - 30 * sin(T * 16), r: -0.2, hx: -8 } : T < 2.3 ? { ...repos(t), nx: 70, ny: lerp(-120, -40, zip), r: 0.24 } : rire(t), vide: true };
  },
  // It turns the other one instead.
  perceuse({ g, c, t, v, H }, T) {
    const vrille = clamp(1.6 - T), a = T < 1.6 ? T * T * 16 : 0, trous = clamp((T - 0.9) / 0.9), boit = T > 2.3; mare(g, VX, Y + 8, 60 + 130 * trous, 6, 0.2);
    v(T < 1.6 ? { ...peur(t, 2), mx: -62, my: -60, nx: 62, ny: -60, pan: 14 } : boit ? { ...repos(t), nx: 30, ny: -84, th: T < 3.1 ? -0.28 : 0 } : titube(t), { vers: T < 1.6 ? cos(a) : -1, humeur: T < 1.6 ? -1 : 0.1, regard: [0.2, T > 3.1 ? 1 : 0], sang: 0.7, tient: boit ? (q) => { box(q, -13, -34, 26, 40, 5), plein(q, "rgba(190,230,255,.85)", 3), (q.fillStyle = "#5ab0e0"), box(q, -10, -34 + 36 * clamp((T - 2.4) / 0.7), 20, 38 * (1 - clamp((T - 2.4) / 0.7)), 4), q.fill(); } : undefined });
    if (T < 1.6) { gicle(g, VX + 20, Y - (H - 60) * K, -PI / 2 - 0.4 + sin(a), 220 * vrille, t), gicle(g, VX - 10, Y - H * 0.5 * K, PI + sin(a), 200, t, 3); }
    // One can see the wallpaper.
    [[0.62, -12], [0.52, 16], [0.42, -8], [0.8, 22], [0.35, 14], [0.7, 4]].forEach(([h, dx], i) => { if (trous * 6 < i) return; const x = VX + dx * (c.victime.gros ?? 1) * 1.4, y = Y - H * h * K; disc(g, x, y, 21), plein(g, "#a01228", 5), disc(g, x, y, 13), plein(g, "#fff3c8", 3); if (T > 2.9) { const s = i % 2 ? 1 : -1, L = 150 * clamp((T - 2.9) * 3) * (0.9 + 0.1 * sin(t * 20 + i)); fil(g, ENCRE, 15, x, y, x + s * L * 0.7, y - 20, x + s * L * 1.1, y + 130), fil(g, i % 3 ? "#8fd8ff" : "#ff8a98", 9, x, y, x + s * L * 0.7, y - 20, x + s * L * 1.1, y + 130); } });
    return { x: T < 1.6 ? 640 : 600, o: T < 1.6 ? { ...pousse(t, 1), nx: 64, ny: -96, mx: 50, my: -86 } : boit && T < 3 ? { ...repos(t), nx: 58, ny: -50 } : T > 3 ? rire(t) : repos(t) };
  },
  // A picture.
  cloueuse({ g, c, t, v, H }, T) {
    const n = min(9, floor(T / 0.26)), m = smooth(T / 0.3), cadre = T - 2.7, x = VX + 90 * m, y = Y - 96 * m, X: Os = { ...repos(t), hx: 0, hy: -78, r: 0, ax: -40, ay: -10, aq: -0.6, bx: 42, by: -10, bq: 0.6, mx: -72, my: -92, nx: 74, ny: -92, th: T > 2.6 ? 0.3 : 0.05 * sin(t * 30), e: 0 }; mare(g, x, Y + 12, 30 * m + 90 * clamp(T / 3), 9, 0.2);
    if (cadre > 0) { const w = 330, h = 330, q = cadre < 0.3 ? (cadre / 0.3) ** 2 : 1, a = 0.09 * (1 - smooth((T - 3.6) / 0.3)), Z = lerp(-900, 0, q) - 26 * abs(sin(min(PI, max(0, cadre - 0.3) * 14))) * max(0, 1 - cadre), D = y - (H * K) / 2 - 10; g.save(), g.translate(x, D + Z), g.rotate(a), box(g, -w, -h, 2 * w, 2 * h, 10), plein(g, "#c79a3a", 8), box(g, -w + 34, -h + 34, 2 * w - 68, 2 * h - 68, 4), plein(g, "#6f2f56", 6), (g.strokeStyle = "#ffe08a"), (g.lineWidth = 6), box(g, -w + 16, -h + 16, 2 * w - 32, 2 * h - 32, 6), g.stroke(), box(g, -120, h - 32, 240, 52, 8), plein(g, "#ffe08a", 5), write(g, "Nature morte", 0, h - 3, { size: 34, w: 220, rows: 1, color: ENCRE }), g.restore(); poussiere(g, x, y + 100, cadre - 0.3); }
    v(X, { humeur: T > 2.6 ? 0 : -1, mort: T > 2.6, ombre: false, sang: 0.5 }, x, y); const q = haut(c.victime) / 236; [[-72, 88], [74, 90], [-40, 4], [42, 4], [0, 96], [-18, 60], [20, 56], [2, 26], [4, 170]].slice(0, n).forEach(([a, b], i) => { const N = x + a * q * K * 0.92, M = y - (b + 58 * (b > 60 ? 1 : 0)) * q * K * (b > 60 && b < 100 ? 0.98 : 0.9); disc(g, N, M, 13), plein(g, "#c8d0dc", 5), disc(g, N - 3, M - 4, 4), plein(g, "#fff", 0), T < i * 0.26 + 0.6 && gicle(g, N, M, i, 90, t, i); });
    return { x: T > 3.2 ? lerp(X0, 700, smooth((T - 3.2) / 0.3)) : X0, o: T < 2.4 ? { ...pousse(t, 0.4 + 0.6 * abs(sin(T * 12))), nx: 66, ny: -70 + 26 * sin(n * 2) } : T > 3.3 ? { ...repos(t), nx: 74, ny: -88, mx: 50, my: -90, th: 0.24 * sin(T * 6) } : repos(t), vide: T > 3.3 };
  },
  // Into the floor.
  masse({ g, c, t, v, H }, T) {
    const D = [0.1, 0.95, 1.8], n = D.filter((d) => T > d).length, der = n ? T - D[n - 1] : 9, bas = [0, 0.34, 0.66, 0.86][n] * H * K, e = T - 2.75, rebond = 10 * sin(der * 34) * max(0, 1 - der * 3), bosse = n * 9;
    if (e < 0) {
      cou_(g, () => g.ellipse(VX, Y + 8, n ? 128 : 0, n ? 24 : 0, 0, 0, TAU), "#1a0d24", 5); g.save(), g.beginPath(), g.rect(-200, -900, 2400, 900 + Y + 12), g.clip(), v(n ? { ...repos(t), nx: 62, ny: -34, mx: -62, my: -34 } : peur(t), { humeur: n > 2 ? -0.2 : -1, regard: [0, -1], ombre: false, sang: 0.25 * n }, VX, Y + bas + rebond); if (n) { const hy = Y + bas + rebond - (H - 18) * K; cou_(g, () => { g.moveTo(VX - 34, hy + 22), g.bezierCurveTo(VX - 30, hy - 14 - bosse * 3, VX + 40, hy - 14 - bosse * 3, VX + 44, hy + 22); }, "#f07a8a", 5); for (let i = 0; i < 5; i++) { const a = t * 4 + (i / 5) * TAU; g.save(), g.translate(VX + cos(a) * 110, hy - 40 + sin(a) * 26), g.rotate(a), cou_(g, () => { for (let q = 0; q < 10; q++) { const r = q % 2 ? 8 : 19, b = (q / 10) * TAU; q ? g.lineTo(cos(b) * r, sin(b) * r) : g.moveTo(cos(b) * r, sin(b) * r); } g.closePath(); }, "#ffcf3f", 4), g.restore(); } } g.restore();
      cou_(g, () => { g.moveTo(VX - 132, Y + 6); for (let i = 0; i <= 10; i++) g.lineTo(VX - 132 + 26.4 * i, Y + 30 - (i % 2 ? 16 : 0)); g.lineTo(VX + 132, Y + 6), g.quadraticCurveTo(VX, Y + 34, VX - 132, Y + 6); }, "#6a4420", 4), poussiere(g, VX, Y, der);
      const pr = D[n] ?? 9, u = pr - T; return { x: 660, o: u < 0.62 ? leve(1 - u / 0.62, t) : entre(abat(t), repos(t), smooth((der - 0.12) / 0.2)) };
    }
    // And one more, for the head.
    const q = back(min(1, e * 4)); mare(g, VX, Y + 14, 300 * q, 3, 0.2), eclab(g, VX - 260, Y - 330, 60 * q, 4, 1.4 * clamp(e)), eclab(g, VX + 300, Y - 420, 76 * q, 7, 1.8 * clamp(e)), cou_(g, () => g.ellipse(VX, Y + 6, 150 * q, 17, 0, 0, TAU), c.victime.poil, 5), jaillit(g, VX, Y - 20, e, 12, 9); for (const s of [-1, 1]) { const Q = VX + s * (54 + 16 * sin(t * 5 + s)), Z = Y - 150 * q - 24 * sin(t * 7 + s); (g.strokeStyle = ENCRE), (g.lineWidth = 9), g.beginPath(), g.moveTo(VX + s * 40, Y); for (let i = 1; i <= 12; i++) g.lineTo(lerp(VX + s * 40, Q, i / 12) + (i % 2 ? 15 : -15), lerp(Y, Z, i / 12)); g.stroke(), disc(g, Q, Z, 34), plein(g, "#fffdf6", 6), disc(g, Q + 10 * sin(t * 3), Z + 6, 10), plein(g, ENCRE, 0); }
    return { x: 630, o: e < 0.25 ? abat(t) : rire(t) };
  },
  // Folded, and put away.
  fer({ g, c, t, v }, T) {
    const k = smooth(T / 0.5), e = T - 2.4, x = VX + 60; if (e < 0) {
      const w = 1 + 0.9 * k, h = lerp(1, 0.13, k), ix = x + 210 * sin(T * 4.2); g.save(), g.translate(x, Y), g.scale(w, h), g.translate(-x, -Y), v(peur(t), { humeur: -1, ombre: false, regard: [0, 0] }, x, Y), g.restore(); for (let i = 0; i < 7; i++) { const u = (t * 0.9 + i / 7) % 1; (g.fillStyle = `rgba(255,255,255,${0.5 * (1 - u)})`), disc(g, ix + 60 * sin(i * 4) + 30 * u, Y - 60 - 330 * u, 20 + 60 * u), g.fill(); } for (const s of [-1, 1]) gicle(g, x + s * 190 * k, Y - 10, s < 0 ? PI + 0.4 : -0.4, 120 * k, t, s + 2);
      return { x: ix - 170, o: { ...abat(t), hx: 10 + 6 * sin(T * 8) } };
    }
    // As thin as a shirt.
    const pli = clamp((e - 0.5) / 1.1), etage = floor(pli * 3), pose_ = smooth((e - 1.7) / 0.3), W = 250, B = 330, hh = B / 2 ** etage, P = c.victime, X = x + 40 * pose_, Z = lerp(Y - 210, Y - 46, pose_); mare(g, x, Y + 10, 150, 3, 0.16); g.save(), g.translate(X, Z), g.rotate(0.04 * sin(t * 4) * (1 - pose_));
    if (!etage) { g.save(), g.scale(1 - 0.05 * abs(sin(t * 3)), 1), g.translate(0, B * 0.52), g.scale(1.35, 0.74), acteur(g, P, 0, 0, K * 0.92, 0.4, { ...repos(0), nx: 70, ny: -60, mx: -70, my: -60 }, { mort: true, ombre: false }), g.restore(); }
    else { for (let i = 0; i < 2 ** etage; i++) box(g, -W / 2 + 3 * (i % 2), -i * 9, W, hh * 0.5, 9), plein(g, i % 2 ? P.habit : P.bas, 5); const top = -(2 ** etage - 1) * 9; g.save(), box(g, -W / 2, top, W, hh * 0.5, 9), g.clip(), g.translate(0, top + hh * 0.26), g.scale(1.3, 0.62), tete(g, P, 0.4, { mort: true }), g.restore(); if (pose_ > 0.9) box(g, -14, top - 4, 28, hh * 0.5 + 9 * 2 ** etage, 4), plein(g, "#ff5a9a", 4), disc(g, -20, top - 4, 20, 13, 0.5), plein(g, "#ff5a9a", 4), disc(g, 20, top - 4, 20, 13, -0.5), plein(g, "#ff5a9a", 4); }
    g.restore(); return { x: 640, o: pose_ ? { ...abat(t), r: 0.4 } : { ...repos(t), nx: 72, ny: -66 + 20 * sin(e * 9), mx: 60, my: -60 + 20 * sin(e * 9 + 2), r: 0.14 }, vide: true };
  },
  // Feet last.
  broyeur({ g, c, t, v, H }, T) {
    const x = 1010, y = Y - 210, k = clamp((T - 0.2) / 2.5), marche = T < 3.1, s = marche ? 5 * sin(t * 61) : 0, gueule = y - 130; for (let i = 0; i < 6; i++) { const q = clamp(k * 6 - i); q > 0 && eclab(g, 1340 + 44 * (i % 3) + 30 * i, 190 + 84 * ((i * 2) % 5), 72 * q, i + 2, 0.6 + 1.6 * k); }
    if (k < 1) { g.save(), g.beginPath(), g.rect(-300, -900, 2400, 900 + gueule + 20), g.clip(), g.translate(x - 110 + s, gueule + 30 + H * K * 1.02 * (k - 0.06)), g.rotate(PI), v({ ...course(t * 3.4, 1), r: 0.1, mx: -60, my: -20, nx: 60, ny: -20 }, { ombre: false, humeur: -1 }, 0, H * K * 0.98), g.restore(); gicle(g, x - 110, gueule, -2.2, 160, t), gicle(g, x - 110, gueule, -0.9, 160, t, 3); }
    g.save(), g.translate(s, s * 0.6), arme(g, c.arme, x, y, 560, 0, marche ? t : 0, k > 0.1), g.restore(); if (marche && k > 0.08) for (let i = 0; i < 26; i++) { const u = (t * 1.5 + i / 26) % 1, a = -0.55 + 0.4 * h1(i); g.save(), g.translate(x + 200 + 620 * u, y - 70 + 620 * u * sin(a) + 520 * u * u), g.rotate(u * 12 + i), i % 5 ? (box(g, -8, -5, 16, 10, 2), plein(g, [SANG, "#ff8a98", c.victime.habit, c.victime.bas][i % 4], 2)) : organe(g, i, 13), g.restore(); }
    // All that is left, and it is neat.
    const f = T - 3.3; if (f > 0) { const q = f < 0.3 ? 0 : back((f - 0.3) * 4); mare(g, x + 260, Y + 14, 170, 4, 0.18), g.save(), g.translate(x + 260, Y - 48 * q - (f < 0.6 ? 90 * sin(PI * clamp(f / 0.6)) : 0)), g.scale(q || 0.2, q || 0.2), box(g, -62, -52, 124, 104, 8), plein(g, "#d23a4a", 7); for (let i = 0; i < 8; i++) (g.fillStyle = i % 3 ? "#ff9aa6" : OS), disc(g, -44 + (i % 4) * 29, -30 + floor(i / 4) * 56, 9, 6, i), g.fill(); box(g, -10, -52, 20, 104, 2), plein(g, "#ffcf3f", 4), disc(g, -22, -62, 23, 14, 0.5), plein(g, "#ffcf3f", 5), disc(g, 22, -62, 23, 14, -0.5), plein(g, "#ffcf3f", 5), g.restore(); }
    // An umbrella: one is not an animal.
    const o = smooth((T - 0.5) / 0.3); return { x: 620, o: T < 0.4 ? pousse(t, 1) : marche ? { ...repos(t), nx: 34, ny: -70 } : rire(t), vide: true, r: { tient: marche && o > 0 ? (q) => { q.save(), fil(q, ENCRE, 9, 0, 20, 0, -150), fil(q, "#8a5a3a", 5, 0, 20, 0, -150), cou_(q, () => { q.moveTo(-100 * o, -120), q.quadraticCurveTo(0, -230, 100 * o, -120), q.quadraticCurveTo(66 * o, -138, 34 * o, -120), q.quadraticCurveTo(0, -138, -34 * o, -120), q.quadraticCurveTo(-66 * o, -138, -100 * o, -120); }, "#5a3f9a", 5), eclab(q, 40, -160, 16, 3, 0.6), q.restore(); } : undefined } };
  },
  // Sausages. One of them has a look.
  moulin({ g, c, t, v, H }, T) {
    const x = 980, y = Y - 190, k = clamp(T / 3), a = T * 8, s = T < 3.2 ? 4 * sin(a) : 0, G_ = y - 150; box(g, x - 170, Y - 26, 340, 30, 6), plein(g, "#8a5a3a", 5);
    if (k < 1) { g.save(), g.beginPath(), g.rect(-300, -900, 2400, 900 + G_ + 16), g.clip(), g.save(), g.translate(x - 20, G_ + H * K * 0.96 * k), g.scale(1 - 0.35 * k, 1), v({ ...repos(t), nx: 66, ny: -84 + 14 * sin(t * 14), mx: -66, my: -84 + 14 * sin(t * 15), th: 0.1 * sin(t * 16), e: 0.06 * sin(a) }, { ombre: false, humeur: -1, regard: [0, 1] }, 0, 0), g.restore(), g.restore(), gicle(g, x - 20, G_, -0.8, 110, t), gicle(g, x - 20, G_, PI + 0.8, 110, t, 2); }
    // The string of them, out and down and along.
    const n = floor(k * 9), voie = (q: number): [number, number, number] => { const d = q * 74; return d < 170 ? [x + 150 + d, y + 6 + d * d * 0.0052, 0.3 + d * 0.006] : d < 330 ? [x + 320, y + 156 + (d - 170) * 0.55, PI / 2] : [x + 320 + (d - 330) * 0.9, Y - 22, 0]; };
    for (let i = n; i >= 0; i--) { const q = k * 9 - i; if (q < 0) continue; const [X, Z, A] = voie(q), [X2, Z2] = voie(q + 0.5); i < n && fil(g, "#8f3a4a", 6, X, Z, X2, Z2); g.save(), g.translate(X, Z), g.rotate(A), box(g, -33, -20, 66, 40, 20), plein(g, i % 2 ? "#e8707f" : "#d95a6c", 5), (g.fillStyle = "rgba(255,255,255,.35)"), box(g, -20, -13, 34, 7, 4), g.fill(); for (const w of [-1, 1]) disc(g, w * 9, -2, 8.5), plein(g, "#fffdf6", 3), (g.fillStyle = ENCRE), disc(g, w * 9 + 3 * sin(t * 2 + i), -1, 3), g.fill(); fil(g, ENCRE, 3, -7, 12, 0, 9 + (i % 3) * 2, 8, 12), i === 0 && (cou_(g, () => { g.moveTo(-20, -18), g.quadraticCurveTo(0, -44, 20, -18), g.closePath(); }, c.victime.poil, 4)); g.restore(); }
    g.save(), g.translate(s, 0), arme(g, c.arme, x, y, 440, 0, 0, k > 0.05), g.restore(); g.save(), g.translate(x - 176, y - 10), g.rotate(a), box(g, -9, -76, 18, 84, 8), plein(g, "#c8d0dc", 5), disc(g, 0, -76, 15), plein(g, "#e2394a", 5), g.restore();
    return { x: x - 330, o: T < 3.2 ? tourne(a - PI / 2, t) : { ...rire(t), nx: 60, ny: -60 }, vide: true };
  },
};
/** Which of these have more than one noise in them: seconds, name. */
export const BRUITAGE: Record<Arme, [number, string, number?][]> = {
  hachoir: [0, 1, 2, 3, 4, 5, 6].map((i): [number, string, number] => [0.02 + i * 0.4, "hachis", 0.9 + (i % 3) * 0.08]).concat([[3.1, "morceaux", 1]]), rasoir: [[0.02, "rasoir_siffle"], [1.9, "eclabousse"], [2.7, "tete_roule"], [3.4, "geyser"]],
  tronconneuse: [[0, "carnage"], [1.5, "eclabousse"], [3.1, "morceaux"]], scie: [[0, "carnage", 1.15], [1.1, "eclabousse"], [1.6, "corps_tombe"], [3.75, "coup_pied"]], pic: [[0, "perce"], [1.0, "bocal_ouvre"], [1.45, "glacons"], [3.1, "paille"]],
  crochet: [[0.02, "perce"], [0.5, "corde_grince"], [1.7, "tissu"], [2.0, "boyaux"]], perceuse: [[0, "perceuse_os"], [1.6, "eclabousse"], [2.9, "fuite"]], cloueuse: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i): [number, string, number] => [0.02 + i * 0.26, "clou", 0.95 + (i % 3) * 0.05]).concat([[3.0, "cadre_tombe", 1]]),
  masse: [[0.1, "masse_sol"], [0.95, "masse_sol", 0.92], [1.8, "masse_sol", 0.84], [2.75, "ecrase"], [2.9, "ressort"]], fer: [[0, "vapeur"], [1.1, "vapeur", 1.1], [2.9, "tissu"], [4.1, "carte"]], broyeur: [[0.1, "broyeur_corps"], [3.6, "clochette"]], moulin: [[0, "manivelle"], [0.9, "boyaux"], [1.9, "manivelle", 1.1], [3.2, "eclabousse"]],
};
/** What the other one was busy with. */
const occupe = (n: number, t: number, e: number): [Os, Role] => {
  const o = repos(t);
  if (n % 3 === 0) return [{ ...o, nx: 38, ny: -50, mx: 20, my: -48, th: -0.12 }, { devant: (q) => { q.save(), q.translate(30, -52), q.rotate(-0.12), box(q, -34, -30, 68, 54, 3), plein(q, "#fff8e6", 3.4), fil(q, ENCRE, 5, -26, -20, 24, -20); for (let i = 0; i < 4; i++) fil(q, "#9a8aa0", 2.6, -26, -8 + i * 8, i % 2 ? 4 : 24, -8 + i * 8); q.restore(); }, regard: [0.6, 0.6] }];
  if (n % 3 === 1) { const b = smooth(abs(sin(e * 1.7)) * 2 - 1); return [{ ...o, nx: lerp(36, 26, b), ny: lerp(-34, -82, b), th: -0.24 * b }, { tient: (q) => { q.rotate(-1.4), cou_(q, () => { q.moveTo(-13, -14), q.lineTo(13, -14), q.quadraticCurveTo(12, 8, 0, 8), q.quadraticCurveTo(-12, 8, -13, -14); }, "#fff8ec", 3), disc(q, 16, -4, 6), (q.strokeStyle = ENCRE), (q.lineWidth = 4), q.stroke(); }, humeur: 0.45 }]; }
  return [{ ...course(e * 0.9, 0.06), ax: -13, ay: -8 - 12 * max(0, sin(e * 9)), bx: 15, by: -8 - 12 * max(0, -sin(e * 9)), aq: 0, bq: 0, nx: 40, ny: -30 + 14 * sin(e * 9), mx: -40, my: -30 - 14 * sin(e * 9), th: 0.12 * sin(e * 9) }, { humeur: 0.7, parle: 0.4 }];
};
/** `e`: seconds in. `fige`: seconds at which it all stops, in grey, waiting for somebody to say no. */
export function meurtre(g: G, c: Crime, e: number, t: number) {
  const V = c.victime, H = haut(V), T = e - COUP, dedans = T >= 0, salut = smooth((T - ACTE) / 0.5), sec = dedans && T < 0.22 ? (0.22 - T) * 130 : 0, S = (a: number, b: number) => smooth((e - a) / (b - a));
  const v: Scene["v"] = (o = repos(t), r = {}, x = VX, y = Y, k = K) => acteur(g, V, x, y, k, t, o, { vers: 1, ...r });
  g.save(), g.translate(sec * sin(t * 71), sec * cos(t * 83)); const z = 1 + 0.1 * S(0.4, COUP) - 0.07 * S(COUP + 0.4, COUP + 1) + 0.34 * salut, fx = lerp(800, 660, salut), fy = lerp(640, 560, salut); g.translate(800, lerp(640, 520, salut)), g.scale(z, z), g.translate(-fx, -fy), plateau(g, c.piece);
  (g.fillStyle = `rgba(24,8,44,${0.3 + 0.22 * S(1.6, COUP) - 0.16 * S(COUP, COUP + 0.3)})`), g.fillRect(-300, -300, 2200, 1500);
  const assassin = (x: number, o: Os, r: Role = {}, vide = false) => { const q: Role = { humeur: 1, regard: [0.9, -0.1], sang: dedans ? min(1.4, 0.5 + T * 0.4) : 0, tient: vide ? undefined : tientArme(c.arme, t, dedans), ...r }; c.qui ? acteur(g, c.qui, x, Y + 10, K, t, o, q) : silhouette(g, x, Y + 10, K, t, o, q); };
  if (!dedans) {
    const n = c.n % 5, haut_ = S(ENTREE, COUP), vu = S(1.15, 1.25) * (1 - S(1.75, 1.85)), Lu = haut_ > 0.1, [ov, rv] = occupe(c.n >> 1, t, e), pv = () => v(Lu ? entre(ov, peur(t), smooth(haut_ * 2)) : ov, { ...rv, ...(Lu ? { humeur: -1, regard: [-1, 0] as [number, number], tient: undefined, devant: undefined } : {}), vers: vu > 0.5 || Lu ? -1 : 1 });
    // It is much bigger on the wall.
    if (haut_ > 0) g.save(), (g.globalAlpha = 0.5 * haut_), silhouette(g, 380, 860, 3 + 0.4 * haut_, t, leve(haut_, t)), g.restore();
    if (n === 0) { // On tiptoe; and when somebody turns round, one is looking at the ceiling.
      const av = e < 1.15 ? e : e < 1.85 ? 1.15 : e - 0.7, x = lerp(60, X0, clamp(av / (ENTREE - 0.7))), ph = ((x - 60) / K / pasSournois) * 1.4; pv(), vu > 0.5 ? (assassin(x, innocent(t), { humeur: 0, regard: [-0.6, -1] }, true), write(g, "♪", x + 40 + 10 * sin(t * 6), Y - 560 - 40 * vu, { size: 70, color: "#ffcf3f", shade: ENCRE })) : assassin(x, haut_ ? leve(haut_, t) : sournois(ph), {});
    } else if (n === 1) { // From above.
      const d = S(0.5, 1.2), sa = clamp((e - 1.9) / 0.5); pv(); if (sa <= 0) { const y = lerp(-420, 60, d); fil(g, "#fffdf6", 4, X0, -300, X0, y - 60); g.save(), g.translate(X0, y + 420), g.scale(1, -1), g.translate(-X0, -Y), c.qui ? acteur(g, c.qui, X0, Y, K * 0.94, t, { ...repos(t), nx: 30, ny: -104, mx: -30, my: -104 }, { humeur: 1, ombre: false, regard: [1, 0] }) : silhouette(g, X0, Y, K * 0.94, t, repos(t)), g.restore(); } else assassin(X0, sa < 1 ? { ...repos(t), hy: -58, e: -0.1 * sin(PI * sa), ax: -26, bx: 30, r: 0.3 } : leve(haut_, t), { z: 420 * (1 - sa * sa) });
    } else if (n === 2) { // Out of the floor, slowly.
      const m = smooth((e - 0.4) / 1.9), y = (1 - m) * 640; cou_(g, () => g.ellipse(X0, Y + 14, 130 * S(0.1, 0.4), 22 * S(0.1, 0.4), 0, 0, TAU), "#12001c", 5), g.save(), g.beginPath(), g.rect(-300, -900, 2400, 900 + Y + 16), g.clip(), g.translate(0, y), assassin(X0, m < 1 ? { ...repos(t), th: 0.16 * sin(e * 3) } : leve(haut_, t), { ombre: false, regard: [1, 0] }), g.restore(), pv();
    } else if (n === 3) { // That lamp was not there.
      const sauts = clamp((e - 0.5) / 1.7) * 4, i = min(3, floor(sauts)), f = sauts - i, x = lerp(150, X0, (i + smooth(f)) / 4), z = 70 * sin(PI * f) * (sauts < 4 ? 1 : 0), ote = S(2.2, 2.6); pv(), assassin(x, haut_ ? leve(haut_, t) : { ...repos(t), nx: 14, ny: 6, mx: -14, my: 6, th: 0, r: 0 }, { z, regard: [1, 0] }, !haut_); if (c.qui || 1) g.save(), g.translate(x + 6 + 300 * ote, Y - z - (c.qui ? haut(c.qui) : 280) * K * 0.86 - 300 * sin(ote * PI * 0.7)), g.rotate(ote * 4 + 0.04 * sin(t * 9) * (z > 0 ? 1 : 0)), cou_(g, () => { g.moveTo(-60, -110), g.lineTo(60, -110), g.lineTo(118, 60), g.lineTo(-118, 60), g.closePath(); }, "#ffe08a", 7), fil(g, "rgba(200,120,40,.6)", 5, -112, 42, 112, 42), (g.fillStyle = "rgba(255,240,170,.16)"), ote < 0.1 && (g.beginPath(), g.moveTo(-118, 60), g.lineTo(118, 60), g.lineTo(230, 620), g.lineTo(-230, 620), g.fill()), g.restore();
    } else { // An old friend, with two glasses.
      const x = lerp(-60, X0 + 60, smooth(e / 1.3)), trinque = S(1.3, 1.6), verre = (q: G) => { cou_(q, () => { q.moveTo(-14, -52), q.lineTo(14, -52), q.quadraticCurveTo(12, -22, 0, -20), q.quadraticCurveTo(-12, -22, -14, -52); }, "rgba(255,225,140,.9)", 3), fil(q, ENCRE, 4, 0, -20, 0, 2), fil(q, ENCRE, 4, -10, 2, 10, 2); }; v(Lu ? entre({ ...repos(t), nx: 60, ny: -56 }, peur(t), smooth(haut_ * 2)) : { ...repos(t), nx: 36 + 24 * trinque, ny: -40 - 16 * trinque }, { vers: -1, humeur: Lu ? -1 : 0.8, tient: Lu ? undefined : verre, parle: e < 2 ? 0.7 : 0, regard: [0.4, 0] }), assassin(x, haut_ ? leve(haut_, t) : trinque > 0 ? { ...repos(t), nx: 60, ny: -56, r: 0.06 } : course((x + 60) / K / foulee05, 0.5), haut_ ? {} : { tient: verre, humeur: trinque > 0.9 ? 1 : 0.2, parle: trinque < 0.9 ? 1 : 0, regard: [0.8, 0] });
    }
  } else {
    const G_ = ACTES[c.arme]({ g, c, t, v, H }, min(T, ACTE)); assassin(salut > 0 ? lerp(G_.x ?? X0, 560, salut) : (G_.x ?? X0), salut > 0 ? entre(G_.o, (c.n >> 2) % 2 ? rire(t) : { ...repos(t), nx: 20, ny: -96, th: 0.1 * sin(t * 2) }, salut) : G_.o, { z: G_.z, ...G_.r, ...(salut > 0.5 ? { humeur: 1, regard: [0, 0] as [number, number] } : {}) }, G_.vide || salut > 0);
    if (T < 0.09) (g.fillStyle = T < 0.045 ? "#fff" : SANG), (g.globalAlpha = 0.86), g.fillRect(-300, -300, 2300, 1600), (g.globalAlpha = 1);
  }
  g.restore(); if (dedans) for (let i = 0; i < 2; i++) lentille(g, i * 3 + c.n, clamp((T - 0.1 - i * 2.2) / 2), 0.62);
}
const foulee05 = 112 + 146 * 0.5;
