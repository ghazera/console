// Those where the whole room is on its feet: the bathroom floor of the first storey, the drawing that goes round, and forty seconds without a word.
import { back, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, TEXTE, write, type G } from "../pinceau";
import type { Tete } from "../textes";
import type { Vue } from "../vues";
import { claque } from "../joute";
import { recoitTrait, traits, type Trait } from "../objets";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, toileDe, trait } from "../traits";
import { coureur } from "./jeux-corps-dessin";
import type { EpreuveB } from "./jeux-mots";
import { MESSAGES, MIMES } from "./mots-salon";
import { CX, type Table } from "./table";

const plus = (m: Map<number, number>, k: number, n: number) => m.set(k, (m.get(k) ?? 0) + n);
// --- The tiles ------------------------------------------------------------------------------------------------
const TW = 136, TH = 100, X0 = 800, Y0 = 188;
type Dalle = { tient: number; use: number; chute: number; vx: number };
/** One storey down: Mr Lenoir, his soup, his programme. Seen from the ceiling. */
const peinsVoisin = (g: G) => {
  g.fillStyle = "#3b2a3a", g.fillRect(0, 0, 1600, 900);
  for (let i = 0; i < 26; i++) (g.fillStyle = i % 2 ? "rgba(255,190,140,.07)" : "rgba(0,0,0,.1)"), g.fillRect(i * 62, 0, 60, 900);
  rond(g, "#7a2f45", 820, 520, 560, 300), rond(g, "#93405a", 820, 520, 500, 260), (g.strokeStyle = "#d9a441"), (g.lineWidth = 8), disc(g, 820, 520, 470, 236), g.stroke();
  // The sofa, the lamp, the television, the soup.
  pave(g, "#2f5d62", 300, 150, 520, 150, 40), pave(g, "#3d757b", 330, 186, 224, 96, 24), pave(g, "#3d757b", 566, 186, 224, 96, 24), rond(g, "rgba(255,225,150,.16)", 1190, 260, 230, 150), rond(g, "#ffe3a0", 1190, 250, 62), rond(g, "#e0b45c", 1190, 250, 22);
  pave(g, "#1d1420", 520, 780, 420, 60, 10), pave(g, "#8fd3e8", 536, 786, 388, 12, 4);
  rond(g, "rgba(0,0,0,.3)", 838, 520, 178, 122), rond(g, "#a9713f", 830, 508, 172, 116), rond(g, "#f4efe2", 800, 506, 56, 42), rond(g, "#6f9a3c", 800, 506, 44, 32), rond(g, "#fff6e2", 906, 486, 24, 18);
};
/** What still holds to the wall: a mirror, a basin, a bath nobody has cleaned since Easter. */
const peinsBain = (g: G) => {
  const f = g.createLinearGradient(0, 0, 0, Y0);
  f.addColorStop(0, "#e8f4ee"), f.addColorStop(1, "#bfe0db"), (g.fillStyle = f), g.fillRect(0, 0, 1600, Y0 - 10);
  for (let x = 0; x < 34; x++) for (let y = 0; y < 4; y++) (x * 7 + y * 3) % 5 || pave(g, "rgba(80,170,180,.3)", x * 48 + 2, y * 46 + 2, 44, 42, 4), pave(g, "rgba(255,255,255,.35)", x * 48 + 2, y * 46 + 2, 44, 3, 1);
  g.fillStyle = "#5fa8ae", g.fillRect(0, Y0 - 22, 1600, 12), (g.fillStyle = "rgba(20,30,40,.45)"), g.fillRect(0, Y0 - 10, 1600, 10);
  // The bath, and its curtain.
  pave(g, "#8a97a5", 96, 14, 330, 7, 3); for (let i = 0; i < 6; i++) pave(g, i % 2 ? "#ff85a6" : "#ff9db8", 104 + i * 24, 18, 26, 118, 8);
  pave(g, "#b9cdd2", 90, 98, 350, 80, 34), pave(g, "#ffffff", 84, 90, 362, 74, 32), pave(g, "#8fd3e8", 104, 96, 322, 14, 7), rond(g, "rgba(255,255,255,.95)", 300, 92, 28, 17), rond(g, "rgba(255,255,255,.95)", 336, 95, 20, 12), rond(g, "#ffd23f", 372, 84, 15, 11), rond(g, "#ffd23f", 382, 72, 9), rond(g, "#ff8a3c", 391, 73, 5, 3);
  // The mirror, the basin, two brushes that no longer speak.
  rond(g, "#c99b4a", 800, 62, 98, 56), rond(g, "#dff3fb", 800, 62, 88, 47), (g.strokeStyle = "rgba(255,255,255,.9)"), (g.lineWidth = 7), g.beginPath(), g.moveTo(752, 76), g.lineTo(790, 34), g.moveTo(784, 80), g.lineTo(812, 48), g.stroke();
  pave(g, "#dfe9ec", 700, 132, 200, 40, 18), pave(g, "#ffffff", 694, 126, 212, 26, 13), pave(g, "#8a97a5", 792, 106, 16, 24, 5), pave(g, "#5cc9ff", 852, 104, 18, 24, 4), trait(g, "#ff5d8f", 5, 857, 106, 850, 84), trait(g, "#2ec4a6", 5, 865, 106, 874, 86);
  // And the seat of power.
  pave(g, "#eef4f5", 1216, 34, 112, 74, 14), pave(g, "#ffffff", 1210, 28, 124, 20, 9), rond(g, "#ffffff", 1272, 138, 66, 34), rond(g, "#c9d8dc", 1272, 134, 48, 21), rond(g, "#7fc9d6", 1272, 138, 36, 14), pave(g, "#8a97a5", 1392, 72, 70, 7, 3), pave(g, "#fffaf0", 1404, 62, 46, 40, 8), pave(g, "#efe3cc", 1438, 82, 14, 48, 2);
};
const peinsDalle = (g: G, pair: boolean, use: number) => {
  // A tile has a thickness: it is worth what it is worth.
  pave(g, "rgba(20,30,40,.5)", 4, 12, TW - 6, TH - 2, 10), pave(g, pair ? "#a9bcc6" : "#4f8f9c", 2, 10, TW - 4, TH - 4, 9), pave(g, pair ? "#f3f7f4" : "#86cdd6", 2, 0, TW - 4, TH - 6, 9), pave(g, "rgba(255,255,255,.5)", 12, 8, TW * 0.36, 7, 4);
  if (use > 0) trait(g, "#33454d", 3, 20, 14, 46, 34, 38, 58), trait(g, "#33454d", 3, 46, 34, 82, 26);
  if (use > 1) trait(g, "#33454d", 4, 82, 26, 96, 60), trait(g, "#33454d", 4, 46, 34, 70, 66, 62, 76), trait(g, "#33454d", 3, 10, 44, 38, 58), pave(g, "rgba(200,60,60,.2)", 2, 0, TW - 4, TH - 6, 9);
};
let voisin: HTMLCanvasElement | null = null, bain: HTMLCanvasElement | null = null, dalles: HTMLCanvasElement[] = [];
async function carrelage(t: Table, tour = 0, du = new Map<number, number>()): Promise<void> {
  const { j } = t, l = shuffle(t.jeu), n = l.length, C = n > 8 ? 11 : n > 4 ? 9 : 8, L = n > 8 ? 7 : 6, z0 = n > 8 ? 0.87 : 1, tw = TW * z0, th = TH * z0, r0 = n > 8 ? 38 : 46, tombes: number[] = [];
  const gx = X0 - (C * tw) / 2, sol: Dalle[][] = Array.from({ length: L }, () => Array.from({ length: C }, () => ({ tient: 0, use: 0, chute: 0, vx: 0 })));
  const m = new Map(l.map((k, i) => { const a = (i / n) * TAU - PI / 2; return [k, { x: C / 2 + (C / 2 - 1.1) * cos(a), y: L / 2 + (L / 2 - 1) * sin(a), vx: 0, vy: 0, dx: 0, dy: 0, fonce: -9, chute: 0, par: -1, tape: -9, sur: [0, 0] as [number, number], ou: { x: 0, y: 0 } }]; }));
  const debout = () => l.filter((k) => !m.get(k)!.chute), ici = (x: number, y: number): Dalle | null => sol[floor(y)]?.[floor(x)] ?? null;
  let de = 0, dit = 0, feu = -1, perle = 0, dernier = 0, gagne = 0;
  voisin ??= toileDe(1600, 900, peinsVoisin), (bain ??= toileDe(1600, Y0, peinsBain));
  if (!dalles.length) dalles = [0, 1].flatMap((p) => [0, 1, 2].map((u) => toileDe(TW, TH + 16, (g) => peinsDalle(g, !p, u))));
  const craque = (x: number, y: number, fort = 1) => {
    const d = sol[y]?.[x];
    if (!d || d.chute) return;
    d.use += fort, (d.tient = j.temps);
    if (d.use > 2) (d.chute = j.temps), (d.vx = random() - 0.5), j.sono.jouer("casse", { vol: 0.22, rate: 0.7 + random() * 0.5, pan: (x / C) * 2 - 1 });
    else j.sono.jouer("craque", { vol: 0.25, rate: 0.9 + random() * 0.4 });
  };
  t.pose((g) => {
    const now = j.temps, s = j.scene.t;
    g.drawImage(voisin!, 0, 0);
    // The neighbour looks up. He has seen worse: the sixth floor, in 2009.
    const vu = tombes.length ? m.get(tombes[tombes.length - 1])!.ou.x + 0 : 800;
    rond(g, "rgba(0,0,0,.3)", 838, 640, 62, 34), rond(g, "#c9b79c", 832, 632, 60, 34), tete(g, "paresseux", 832, 604, 46, { t: s, joie: tombes.length ? -0.7 : 0.1, oeil: clamp((vu - 832) / 300, -1, 1), rond: false });
    // Those who are already downstairs.
    for (const k of tombes) { const q = m.get(k)!, u = now - q.chute; if (u > 0.7) { const { x, y } = q.ou, b = 1 - clamp((u - 0.7) * 3); rond(g, "rgba(0,0,0,.35)", x, y + 26, 34, 12), tete(g, t.id(k), x, y - 24 * sin(b * PI), 32, { t: s, joie: -0.9, rond: false, oeil: 0 }); if (u < 3) [0, 1, 2].forEach((i) => rond(g, "#ffd23f", x + 38 * cos(s * 5 + i * 2.1), y - 38 + 9 * sin(s * 5 + i * 2.1), 6)); } }
    (g.fillStyle = "rgba(10,14,26,.3)"), g.fillRect(0, 0, 1600, 900), g.drawImage(bain!, 0, 0);
    for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) {
      const d = sol[y][x], u = d.chute ? now - d.chute : 0;
      if (u > 0.9) continue;
      const X = gx + x * tw, Y = Y0 + y * th, im = dalles[((x + y) % 2) * 3 + min(2, floor(d.use))], tr = !d.chute && d.use >= 2 ? 3 * sin(now * 60 + x * 3) : 0;
      if (!d.chute) { g.drawImage(im, X + tr, Y, tw, th + 16 * z0); continue; }
      const k = 1 - 0.55 * smooth(u * 1.2);
      g.save(), g.globalAlpha = clamp(1.6 - u * 1.8), g.translate(X + tw / 2, Y + th / 2 + 120 * u * u), g.rotate(d.vx * u * 3), g.scale(k, k), g.drawImage(im, -tw / 2, -th / 2, tw, th + 16 * z0), g.restore();
    }
    // By rows, the furthest first.
    [...l].sort((a, b) => m.get(a)!.y - m.get(b)!.y).forEach((k) => {
      const q = m.get(k)!, u = q.chute ? now - q.chute : 0;
      if (u > 0.7) return;
      const v = hypot(q.vx, q.vy), x = gx + q.x * tw, y = Y0 + q.y * th, f = now - q.fonce < 0.28 ? 1 : 0, z = q.chute ? 1 - 0.5 * u : 1, haut = q.chute ? -100 * u * u - 26 * sin(clamp(u * 3) * PI) : 0, bond = 7 * Math.abs(sin(now * 13 + k)) * clamp(v / 2);
      if (!q.chute) rond(g, "rgba(10,30,40,.32)", x, y + 4, r0 * 1.02, r0 * 0.4);
      g.save(), g.globalAlpha = q.chute ? clamp(1.7 - u * 1.6) : 1, g.translate(x, y - haut - bond), g.scale(z * (1 + 0.14 * f), z * (1 - 0.1 * f)), g.rotate(clamp(q.vx * 0.045, -0.3, 0.3) + (q.chute ? u * 5 * (q.vx < 0 ? -1 : 1) : 0));
      if (f) for (let i = 1; i < 4; i++) (g.globalAlpha = 0.24 - i * 0.06), rond(g, TEINTES[t.id(k)][2], -q.vx * i * 7, -r0 - q.vy * i * 5, r0 * 0.9);
      g.globalAlpha = q.chute ? clamp(1.7 - u * 1.6) : 1;
      // A towel, because this is a bathroom.
      (g.fillStyle = "#fffaf0"), box(g, -r0 * 0.62, -r0 * 1.05, r0 * 1.24, r0 * 1.02, r0 * 0.34), g.fill(), pave(g, TEINTES[t.id(k)][2], -r0 * 0.62, -r0 * 0.52, r0 * 1.24, r0 * 0.2, 0), tete(g, t.id(k), 0, -r0 * 1.72, r0, { t: s, joie: q.chute ? -1 : now - q.tape < 0.6 ? -0.8 : f ? 0.9 : 0.4, rond: false, oeil: clamp(q.vx * 0.4, -1, 1) });
      g.restore();
      if (!q.chute) pastille(g, t.court(k), x, y + 24, TEINTES[t.id(k)][2]);
    });
    if (feu > 0) claque(g, String(feu), X0, 420, now - dit, 260, "#ffd23f", 0, 0.7);
    else if (feu === 0 && now - dit < 1) claque(g, "Restez là-haut !", X0, 420, now - dit, 130, "#fff6e2", -0.05, 0.9);
    if (gagne) claque(g, debout().length ? t.nom(debout()[0]) : "Tous en bas", X0, 300, now - gagne, 170, "#ffd23f", -0.06, 2.4), (g.globalAlpha = clamp((now - gagne) * 3 - 0.6)), pave(g, "rgba(20,8,24,.82)", X0 - 290, 392, 580, 78, 39), write(g, debout().length ? "est encore propre" : "Monsieur Lenoir vous invite", X0, 433, { size: 46, w: 540, rows: 1, color: "#fff6e2" }), (g.globalAlpha = 1);
  }, false);
  const vue = (): Vue => ({ t: "bande", ph: "arene", mot: "Restez là-haut", dit: "" });
  t.montre(vue, l), j.sono.jouer("porte", { vol: 0.4 });
  for (feu = 3; feu > 0; feu--) (dit = j.temps), j.sono.jouer("bip", { vol: 0.6 }), await j.attendre(0.8);
  dit = de = dernier = j.temps, j.sono.jouer("sifflet", { vol: 0.5 });
  j.entend = (k, r) => {
    const q = m.get(k);
    if (!q || r.r !== "bande" || gagne) return;
    if (r.a === "va" && Array.isArray(r.l)) {
      const [x, y] = [Number(r.l[0]) || 0, Number(r.l[1]) || 0], d = max(1, hypot(x, y) / 100);
      return void ((q.dx = clamp(x / 100 / d, -1, 1)), (q.dy = clamp(y / 100 / d, -1, 1)));
    }
    if (r.a !== "tire") return;
    // Downstairs, there is a broom: it knocks on the ceiling.
    if (q.chute) {
      const v = debout();
      if (j.temps - q.fonce < 4.5 || !v.length) return;
      const c = m.get(pick(v))!;
      return (q.fonce = j.temps), j.sono.jouer("poc", { vol: 0.6, rate: 0.7 }), craque(clamp(floor(c.x + (random() - 0.5) * 3), 0, C - 1), clamp(floor(c.y + (random() - 0.5) * 3), 0, L - 1), 1);
    }
    if (j.temps - q.fonce < 1.3) return;
    const a = hypot(q.dx, q.dy) > 0.2 ? [q.dx, q.dy] : [q.vx, q.vy], d = hypot(a[0], a[1]) || 1;
    (q.fonce = j.temps), (q.vx = (a[0] / d) * 9), (q.vy = (a[1] / d) * 9), j.sono.jouer("bond", { vol: 0.35, rate: 1.1 });
  };
  const R = r0 / tw;
  while (debout().length > 1 && j.temps - de < 75) {
    const now = j.temps, dt = min(0.05, now - dernier || 0.016), age = now - de, v = debout();
    dernier = now;
    // It gives way on its own, faster and faster: nobody lives up there for ever.
    if (now > perle) (perle = now + max(0.16, 1.5 - age * 0.034)), craque(floor(random() * C), floor(random() * L), age > 24 ? 2 : 1);
    for (const k of v) {
      const q = m.get(k)!, f = now - q.fonce < 0.28, w = 5.2;
      if (!t.ici(k)) q.dx = q.dy = 0;
      const p = 1 - Math.exp(-dt * (f ? 1.5 : 7));
      (q.vx += (q.dx * w - q.vx) * p), (q.vy += (q.dy * w - q.vy) * p), (q.x += q.vx * dt), (q.y += q.vy * dt * 1.15);
      const c: [number, number] = [floor(q.x), floor(q.y)], d = ici(q.x, q.y);
      if (d && !d.chute && (c[0] !== q.sur[0] || c[1] !== q.sur[1])) (q.sur = c), age > 1.5 && craque(c[0], c[1], 0.5);
      else if (d && !d.chute && now - d.tient > 1.1 && age > 3) craque(c[0], c[1], 1);
      if (d && !d.chute) continue;
      // The heel still holds for a moment.
      if (d ? now - d.chute < 0.12 : q.x > -0.12 && q.x < C + 0.12 && q.y > -0.1 && q.y < L + 0.1) continue;
      (q.chute = now), tombes.push(k), (q.ou = { x: clamp(gx + q.x * tw, 330, 1290) + (random() - 0.5) * 60, y: clamp(Y0 + q.y * th + 60, 300, 780) });
      j.sono.jouer(pick(["couine", "bond", "oh"] as const), { vol: 0.4 }), j.sono.jouer("atterrit", { vol: 0.6, apres: 0.7 }), (j.scene.secousse = 0.25);
      if (q.par >= 0 && now - q.tape < 1.6) t.points(q.par, 1);
      j.montreA(t.tel(k), { t: "bande", ph: "arene", mot: "Le balai", dit: "Tapez au plafond", mort: true });
    }
    for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) {
      const p = m.get(v[a])!, q = m.get(v[b])!, dx = q.x - p.x, dy = (q.y - p.y) * 0.8, d = hypot(dx, dy) || 0.01;
      if (d > R * 1.9 || p.chute || q.chute) continue;
      const nx = dx / d, ny = dy / d, fp = now - p.fonce < 0.3, fq = now - q.fonce < 0.3, c = (fp ? 8.5 : 2.4) , e = (fq ? 8.5 : 2.4), x = R * 1.9 - d;
      (p.x -= nx * x * 0.5), (q.x += nx * x * 0.5), (p.y -= ny * x * 0.5), (q.y += ny * x * 0.5);
      (q.vx += nx * c), (q.vy += ny * c), (p.vx -= nx * e), (p.vy -= ny * e);
      if (fp) (q.tape = now), (q.par = v[a]);
      if (fq) (p.tape = now), (p.par = v[b]);
      if ((fp || fq) && now - (m.get(v[a])!.ou.x || 0) > 0.2) (p.ou.x = now), j.sono.jouer("claque", { vol: 0.4, rate: 0.8 + random() * 0.4 });
    }
    await j.attendre(0.016);
  }
  j.entend = null, (gagne = j.temps), j.sono.jouer("gagne", { vol: 0.6 });
  const v = debout();
  v.forEach((k) => (t.points(k, 3), j.montreA(t.tel(k), { t: "bande", ph: "arene", mot: "Encore propre", dit: "", fini: true })));
  tombes.forEach((k, i) => i < Math.ceil(n / 2) - (v.length > 1 ? 1 : 0) && plus(du, k, i ? 1 : 2));
  if (tombes.length > 1) t.points(tombes[tombes.length - 1], 1);
  // Too quick to have been one: again.
  if (!tour && gagne - de < 22) return void (await j.attendre(2.2), t.jeu.filter(t.ici).length > 2 ? await carrelage(t, 1, du) : await t.sert(du, "Chez le voisin"));
  await j.dire(t.une("b_carrelage_fin"), "joie", "salue"), await j.attendre(0.8);
  await t.sert(du, "Chez le voisin");
  if (v.length === 1) await t.donne(v[0], 3);
}
const pastille = (g: G, mot: string, x: number, y: number, c: string) => { (g.font = `700 22px ${TEXTE}`); const w = g.measureText(mot).width + 20; pave(g, c, x - w / 2, y - 15, w, 30, 15), write(g, mot, x, y + 1, { size: 22, family: TEXTE, weight: 700, color: INK }); };

// --- The drawing that goes round -------------------------------------------------------------------------------------
type Page = { k: number; mot?: string; trait?: Trait[] };
/** What fits through a door: every other point, once there are many. */
const mince = (l: Trait[]): Trait[] => {
  const tot = l.reduce((a, x) => a + x.p.length, 0), q = Math.ceil(tot / 3600);
  return q < 2 ? l : l.map((x) => ({ ...x, p: x.p.filter((_, i) => floor(i / 2) % q === 0 || i >= x.p.length - 2) }));
};
async function message(t: Table) {
  const { j } = t, l = shuffle(t.jeu), n = l.length, tours = n > 4 ? 4 : n > 3 ? 4 : 2, du = new Map<number, number>();
  const pages: { sujet: number; dit: string; p: Page[] }[] = l.map(() => { const i = j.tire("b_messages", MESSAGES); return { sujet: i, dit: MESSAGES[i], p: [] }; });
  let quoi = "dessine", montre = -1, page = 0, de = j.temps;
  t.pose((g, u) => {
    const now = j.scene.t;
    if (montre < 0) {
      write(g, quoi === "dessine" ? "Dessinez" : "C’est quoi, ça ?", CX, 130, { size: 110, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      // The sheets go round the table.
      for (let i = 0; i < min(n, 8); i++) { const a = u * 0.8 + (i / min(n, 8)) * TAU, x = CX + 330 * cos(a), y = 380 + 90 * sin(a), z = 0.75 + 0.25 * sin(a); g.save(), g.translate(x, y), g.rotate(0.12 * sin(now * 2 + i * 2)), g.scale(z, z), pave(g, "rgba(0,0,0,.3)", -56, -68, 118, 144, 6), pave(g, "#fffaf0", -60, -74, 118, 144, 6), trait(g, ["#ff5d8f", "#5cc9ff", "#ffb02e", "#2ec4a6"][i % 4], 7, -36, 20 - 20 * sin(i), -10, -30, 14, 20, 34, -14 * cos(i)), g.restore(); }
      return;
    }
    const c = pages[montre], w = 612, h = 459, v = j.temps - de, cur = page ? c.p[page - 1] : null, tour = back(min(1, v * 2.6));
    [...c.p].slice(0, page).forEach((x, i) => tete(g, t.id(x.k), CX - 376, 116 + i * 108, i === page - 1 ? 50 : 38, { t: now, joie: i === page - 1 ? 0.9 : 0.2 }));
    g.save(), g.translate(CX + 40, 278), g.rotate(((page * 37) % 7 - 3) * 0.008), g.scale(max(0.01, tour), 1);
    pave(g, "rgba(0,0,0,.35)", -w / 2 + 8, -h / 2 + 12, w, h, 8), pave(g, "#fffaf0", -w / 2, -h / 2, w, h, 8);
    if (cur?.trait) g.save(), box(g, -w / 2, -h / 2, w, h, 8), g.clip(), traits(g, cur.trait, -w / 2, -h / 2, w, h), g.restore();
    else write(g, cur ? (cur.mot ? `« ${cur.mot} »` : "…") : c.dit, 0, 0, { size: 84, w: w - 80, rows: 5, color: cur ? INK : "#c2185b" });
    pave(g, "rgba(255,220,120,.75)", -56, -h / 2 - 16, 112, 34, 2), g.restore();
    pastille(g, cur ? `${t.nom(cur.k)} ${cur.trait ? "a dessiné" : "a vu"}` : "Au départ", CX + 40, 545, j.tons.or);
  });
  for (let q = 0; q < tours; q++) {
    const dessine = q % 2 === 0, S = dessine ? 50 : 36, qui = (k: number) => pages[(l.indexOf(k) + q) % n];
    (quoi = dessine ? "dessine" : "devine");
    if (q) void j.dire(t.une("b_message_tour"), "joie", "montre").catch(() => 0);
    if (dessine) {
      const encre = new Map(l.map((k) => [k, { l: [] as Trait[], o: { on: false } }]));
      await t.demande<true>((k) => ({ t: "dessin", mot: qui(k).p.length ? qui(k).p[qui(k).p.length - 1].mot || "Rien. Faites avec." : qui(k).dit, part: "tout", reste: S }), (k, r) => {
        const e = encre.get(k)!;
        if (r.r === "trait") recoitTrait(e.l, e.o as never, r);
        else if (r.r === "efface") (e.l = []), (e.o = { on: false });
        return r.r === "ok" ? true : undefined;
      }, S, { qui: l });
      l.forEach((k) => qui(k).p.push({ k, trait: mince(encre.get(k)!.l) }));
    } else {
      const got = await t.demande<string>((k) => ({ t: "bande", ph: "devine", l: qui(k).p[qui(k).p.length - 1].trait!, reste: S } as never), (_, r) => (r.r === "ecrit" && r.mot.trim() ? r.mot.replace(/\s+/g, " ").trim().slice(0, 60) : undefined), S, { qui: l });
      l.forEach((k) => (qui(k).p.push({ k, mot: got.get(k) }), got.has(k) || plus(du, k, 1)));
    }
    if (l.filter(t.ici).length < 2) return;
  }
  // Out loud, one after the other. Not all of them when there are twelve: it is a party, not a museum.
  t.mur("Regardez le mur"), await j.dire(t.une("b_message_voir"), "fier", "montre");
  const vus = shuffle(pages.map((_, i) => i).filter((i) => pages[i].p.some((x) => x.trait?.length))).slice(0, n > 8 ? 4 : n > 5 ? 5 : n);
  for (const i of vus) {
    (montre = i), (page = 0), (de = j.temps), j.sono.jouer("carte", { vol: 0.6 });
    await j.dire(`message_q.${pages[i].sujet}`, "fier", "montre").catch(() => 0), await j.attendre(0.4);
    for (page = 1; page <= pages[i].p.length; page++) {
      (de = j.temps), t.phare = pages[i].p[page - 1].k, j.sono.jouer(pages[i].p[page - 1].trait ? "carte" : "pop", { vol: 0.6, rate: 0.9 + page * 0.05 });
      if (page > 1 && random() < 0.7) j.sono.jouer("rires", { vol: 0.35, apres: 0.7 });
      await j.attendre(pages[i].p[page - 1].trait ? 3.6 : 2.8);
    }
    page = pages[i].p.length, (t.phare = -1);
    const parmi = [...new Set(pages[i].p.map((x) => x.k))].filter(t.ici);
    if (parmi.length > 1) {
      const v = await t.vote("Qui a tout gâché ?", 12, { parmi, soi: true }), c = parmi.map((k) => [...v.values()].filter((x) => x === k).length), top = max(...c);
      if (top) { const k = parmi[c.indexOf(top)]; plus(du, k, 1), t.dis(k, "Coupable", j.tons.vif), (t.joie[k] = -0.8), j.sono.jouer("faux", { vol: 0.5 }), await j.attendre(1.3), t.dis(k, null); }
      t.mur("Regardez le mur");
    }
  }
  montre = -1, (quoi = "devine");
  await t.sert(du, "Les beaux-arts");
}

// --- Three in the morning -----------------------------------------------------------------------------------------------
const peinsCuisine = (g: G) => {
  // Moonlight, a floor that creaks, and at the end of it, the fridge.
  const f = g.createLinearGradient(0, 0, 0, 900);
  f.addColorStop(0, "#0d1436"), f.addColorStop(0.46, "#1a2454"), (g.fillStyle = f), g.fillRect(0, 0, 1600, 420);
  for (let i = 0; i < 13; i++) for (let k = 0; k < 3; k++) pave(g, `rgba(150,180,255,${0.035 + 0.02 * ((i * 7 + k * 5) % 3)})`, 760 + i * 66, 214 + k * 66, 60, 60, 5);
  // The window, and what is left of the moon.
  pave(g, "#0a1030", 1130, 50, 250, 190, 12), pave(g, "#33508f", 1142, 62, 226, 166, 6), rond(g, "#f4f0d0", 1300, 118, 34), rond(g, "#33508f", 1286, 110, 30), pave(g, "#0a1030", 1249, 56, 12, 178, 2), pave(g, "#0a1030", 1138, 138, 238, 10, 2);
  // A shelf: a pan, jars, a clock that says three.
  pave(g, "#3c2a4a", 800, 176, 270, 16, 5), rond(g, "#1f2b57", 860, 150, 30), rond(g, "#2a3a70", 860, 150, 23), pave(g, "#1f2b57", 884, 143, 58, 13, 6), pave(g, "#41579a", 962, 128, 36, 48, 8), pave(g, "#54407e", 1010, 118, 40, 58, 8), rond(g, "#dfe5ff", 1480, 130, 48), rond(g, "#8d99d8", 1480, 130, 40), trait(g, "#141a3a", 6, 1480, 130, 1480, 100), trait(g, "#141a3a", 7, 1480, 130, 1504, 130);
  // Where he sleeps: a poster of himself, a night light, a rug.
  pave(g, "#2c3a72", 70, 70, 150, 200, 6), pave(g, "#46305e", 80, 80, 130, 180, 3), rond(g, "#ff8fb3", 138, 190, 34, 24), trait(g, "#ff8fb3", 9, 160, 180, 176, 140, 152, 116), rond(g, "#ff8fb3", 148, 114, 12), rond(g, "rgba(255,205,120,.13)", 330, 380, 170, 120), rond(g, "#ffcf7a", 398, 352, 15), pave(g, "#8d99d8", 388, 362, 20, 14, 3);
  g.fillStyle = "#24304f", g.fillRect(0, 400, 1600, 22);
  const s = g.createLinearGradient(0, 420, 0, 900);
  s.addColorStop(0, "#3a3357"), s.addColorStop(1, "#231c3d"), (g.fillStyle = s), g.fillRect(0, 422, 1600, 478);
  for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? "rgba(255,220,255,.045)" : "rgba(0,0,0,.12)"), g.fillRect(0, 422 + i * i * 6, 1600, 6 + i * 6);
  rond(g, "#4a2f5e", 300, 822, 220, 52), rond(g, "#6b4580", 300, 822, 190, 42);
  for (let i = 0; i < 26; i++) (g.fillStyle = "rgba(0,0,0,.22)"), g.fillRect((i * 197) % 1590, 430 + ((i * 83) % 460), 4, 26 + (i % 4) * 9);
  // Moonlight on the floor.
  (g.fillStyle = "rgba(170,195,255,.1)"), g.beginPath(), g.moveTo(1010, 422), g.lineTo(1200, 422), g.lineTo(1090, 900), g.lineTo(820, 900), g.fill();
};
const peinsFrigo = (g: G, ouvre: number, t: number) => {
  g.save(), g.translate(560, 500), rond(g, "rgba(0,0,0,.35)", 10, 6, 120, 22);
  pave(g, "#c9d3e6", -92, -330, 184, 336, 22), pave(g, "#e9eef8", -92, -330, 172, 330, 20);
  if (ouvre > 0) {
    pave(g, "#fff6cf", -78, -204, 150, 194, 10);
    for (const y of [-142, -78]) pave(g, "#c9b98a", -78, y, 150, 6, 2);
    pave(g, "#ffb347", -62, -178, 54, 36, 6), rond(g, "#e4383f", 30, -160, 16), rond(g, "#7bb661", 56, -156, 12), pave(g, "#f4d35e", -60, -110, 66, 32, 8), pave(g, "#8fc1e3", 28, -122, 22, 44, 6), rond(g, "#c05a7a", -30, -36, 26, 18), pave(g, "#fffaf0", 16, -58, 44, 44, 6);
  }
  // The door swings towards us.
  const k = 1 - 0.8 * ouvre; g.save(), g.translate(-84, 0), g.scale(k, 1), pave(g, "#f7faff", 0, -210, 164, 206, 12), pave(g, "#b9c4da", 138, -160, 10, 74, 5), pave(g, "#ff8fb3", 30, -178, 34, 26, 3), pave(g, "#ffd76a", 74, -140, 28, 34, 3), g.restore();
  pave(g, "#f7faff", -84, -322, 164, 102, 12), pave(g, "#b9c4da", 54, -300, 10, 54, 5), pave(g, "#7bdcb5", -60, -296, 46, 30, 3), rond(g, `rgba(120,255,160,${0.5 + 0.4 * sin(t * 2)})`, 66, -306, 4), g.restore();
};
let cuisine: HTMLCanvasElement | null = null;
async function frigo(t: Table) {
  const { j } = t, l = shuffle(t.jeu), n = l.length, du = new Map<number, number>(), VA = n > 6 ? 1430 : 1400, FIN = 690, arrives: number[] = [];
  const m = new Map(l.map((k, i) => [k, { u: 0, v: 0, tient: false, pas: random(), vu: -9, fois: 0, but: 0, y: 484 + (i + 0.5) * (400 / n), fin: 0 }])), zoom = clamp(1.28 - n * 0.045, 0.74, 1.1);
  let etat: "ronfle" | "doute" | "oeil" = "ronfle", de = j.temps, budget = 4.5, bruit = 0, parti = 0, ferme = 0, dernier = j.temps, ronfle = 0, craque = 0, dit = -9, hesite = 0.75;
  cuisine ??= toileDe(1600, 900, peinsCuisine);
  const X = (u: number) => lerp(VA, FIN, u);
  j.marcel.humeur = "dort", (j.scene.piece = (g) => g.drawImage(cuisine!, 0, 0));
  t.pose((g) => {
    const now = j.temps, s = j.scene.t, w = now - de, ouvre = arrives.length ? back(clamp((now - m.get(arrives[0])!.fin) * 2.5)) : 0;
    if (etat !== "oeil") (g.fillStyle = "rgba(8,10,44,.24)"), g.fillRect(0, 0, 1600, 900);
    if (ouvre > 0) { const q = g.createRadialGradient(560, 400, 20, 560, 400, 460); q.addColorStop(0, "rgba(255,240,180,.5)"), q.addColorStop(1, "rgba(255,240,180,0)"), (g.fillStyle = q), g.fillRect(100, 0, 960, 860); }
    peinsFrigo(g, clamp(ouvre), s);
    // What one hears of him.
    if (etat === "ronfle") for (let i = 0; i < 3; i++) { const v = (s * 0.42 + i / 3) % 1; g.globalAlpha = sin(v * PI), write(g, "Z", 420 + v * 70 + 12 * sin(v * 9), 250 - v * 140, { size: 40 + 44 * v, color: "#b9c8ff" }), (g.globalAlpha = 1); }
    else if (etat === "doute") write(g, "…", 430, 190, { size: 130, color: "#ffd23f" });
    if (etat === "oeil") {
      const a = 0.1 * sin(w * 4), k = clamp(w * 6);
      g.save(), g.translate(392, 236), g.rotate(a + 0.36);
      const q = g.createLinearGradient(0, 0, 1300, 0); q.addColorStop(0, `rgba(255,245,190,${0.62 * k})`), q.addColorStop(1, "rgba(255,245,190,0.06)"), (g.fillStyle = q), g.beginPath(), g.moveTo(0, -16), g.lineTo(1400, -430), g.lineTo(1400, 560), g.lineTo(0, 16), g.fill(), g.restore(), rond(g, "#fffbe0", 392, 236, 24);
    }
    [...l].sort((a, b) => m.get(a)!.y - m.get(b)!.y).forEach((k) => {
      const q = m.get(k)!, vu = now - q.vu;
      if (q.fin) return;
      const x = X(q.u) - (l.indexOf(k) % (n > 6 ? 4 : 3)) * (n > 6 ? 96 : 78) * (1 - q.u), marche = q.v > 0.2;
      // On tiptoe, that is to say: badly.
      g.save(), g.translate(x, q.y), g.scale(-1, 1), coureur(g, t.id(k), 0, 0, zoom, q.pas, { t: s, joie: vu < 1.4 ? -1 : etat === "oeil" ? -0.4 : 0.5, penche: vu < 1.4 ? -0.2 : marche ? 0.24 : 0.04 }), g.restore();
      if (vu < 1.4) write(g, "Vu !", x, q.y - 170 * zoom - 20 * vu, { size: (n > 6 ? 34 : 46) * back(vu * 4), color: "#ff5d6c", shade: "rgba(0,0,0,.7)" });
      pastille(g, t.court(k), x + 62 * zoom + 26, q.y - 26 * zoom, TEINTES[t.id(k)][2]);
    });
    arrives.forEach((k, i) => { const v = clamp((now - m.get(k)!.fin) * 3), a = i % 6; tete(g, t.id(k), 482 + a * 58 - (i > 5 ? 26 : 0), (i > 5 ? 610 : 545) + 6 * sin(s * 6 + i), 36 * back(v), { t: s, joie: 1, rond: false }), i || write(g, "♛", 482, 494, { size: 40, family: "sans-serif", color: "#ffd23f" }); });
    if (parti && now - parti < 1.4) claque(g, "Sur la pointe des pieds", 1010, 300, now - parti, 84, "#fff6e2", -0.04, 1.3);
    if (ferme) claque(g, "Il est réveillé !", 1000, 300, now - ferme, 130, "#ffd23f", -0.05, 2.2);
  }, false);
  t.montre(() => ({ t: "bande", ph: "frigo", mot: "" }), l), j.sono.jouer("horloge", { vol: 0.4 });
  await j.attendre(1.4), (parti = de = dernier = j.temps);
  j.entend = (k, r) => {
    const q = m.get(k);
    if (q && r.r === "bande" && r.a === "va") q.tient = !!r.v;
  };
  const S = 70, assez = n < 5 ? n - 1 : n - Math.ceil(n / 4);
  while (arrives.length < assez && j.temps - parti < S && l.some((k) => !m.get(k)!.fin && t.ici(k))) {
    const now = j.temps, dt = min(0.05, now - dernier), w = now - de;
    dernier = now;
    let bouge = 0;
    for (const k of l) {
      const q = m.get(k)!;
      if (q.fin) continue;
      if (!t.ici(k)) q.tient = false;
      const veut = q.tient && now - q.vu > 1.6 ? 1 : 0;
      q.v += (veut - q.v) * (1 - Math.exp(-dt * (veut ? 5 : 11)));
      if (now - q.vu < 0.9) q.u = max(q.but, q.u - dt * 0.55);
      else q.u += q.v * dt * 0.082;
      q.pas = (q.pas + dt * 1.9 * q.v) % 1, q.v > 0.4 && bouge++;
      if (q.u >= 1) {
        q.fin = now, arrives.push(k), t.points(k, arrives.length === 1 ? 3 : 1), j.sono.jouer(arrives.length === 1 ? "decroche" : "pop", { vol: 0.6 }), j.sono.jouer("croque", { vol: 0.5, apres: 0.4 });
        j.montreA(t.tel(k), { t: "bande", ph: "frigo", mot: "", fini: arrives.length === 1 ? "Le premier au frigo" : "Servez-vous" });
      } else if (etat === "oeil" && w > 0.28 && q.v > 0.32 && now - q.vu > 1.6) {
        q.vu = now, (q.but = q.u * 0.6), q.fois++, (j.scene.secousse = 0.15), j.sono.jouer("faux", { vol: 0.5, rate: 0.9 + 0.04 * k }), j.changeA(t.tel(k), { mot: "vu" } as Partial<Vue>);
        const id = k; setTimeout(() => m.get(id) && !m.get(id)!.fin && j.changeA(t.tel(id), { mot: "" } as Partial<Vue>), 1500);
      }
    }
    // The more of them creep, the more the floor creaks, the sooner he wakes.
    bruit = lerp(bruit, bouge / n, 0.06);
    if (bouge && now > craque) (craque = now + 0.35 + random() * 0.7 / bouge), j.sono.jouer(random() < 0.3 ? "pas_parquet" : "craque", { vol: 0.16, rate: 0.8 + random() * 0.4 });
    if (etat === "ronfle") {
      budget -= dt * (0.55 + 1.05 * bruit);
      if (now > ronfle) (ronfle = now + 1.9), j.sono.jouer("ronfle", { vol: 0.5, rate: 0.9 + random() * 0.15 });
      if (budget <= 0) (etat = "doute"), (de = now), j.sono.jouer("hoquet", { vol: 0.35, rate: 0.7 });
    } else if (etat === "doute") {
      if (w > hesite) {
        // Sometimes it was only a dream.
        const faux = random() < 0.22;
        (etat = faux ? "ronfle" : "oeil"), (de = now), (budget = 1.6 + random() * 3.4), (hesite = 0.32 + random() * 0.6), (ronfle = faux ? now : now + 9);
        if (!faux) (j.marcel.humeur = "choc"), j.sono.jouer("revele", { vol: 0.55 });
      }
    } else if (w > 1.5 + (dit > de ? 1 : 0) && !j.sono.parole) (etat = "ronfle"), (de = now), (ronfle = now + 0.4), (j.marcel.humeur = "dort");
    else if (w > 0.75 && dit < de && l.some((k) => m.get(k)!.vu > de) && random() < 0.4) (dit = now), void j.dire(t.une("b_frigo_vu"), "choc").catch(() => 0);
    else if (dit < de && w > 0.75) dit = de;
    await j.attendre(0.016);
  }
  j.entend = null, (etat = "oeil"), (de = ferme = j.temps), (j.marcel.humeur = "choc"), j.sono.jouer("coq", { vol: 0.5 });
  const reste = l.filter((k) => !m.get(k)!.fin).sort((a, b) => m.get(a)!.u - m.get(b)!.u);
  reste.forEach((k, i) => plus(du, k, i ? 1 : 2)), t.mur("Regardez le mur");
  await j.attendre(1.1), await j.dire(t.une("b_frigo_fin"), "choc", "montre");
  (j.marcel.humeur = "joie"), (j.scene.piece = null);
  await t.sert(du, "Le ventre vide");
  if (arrives.length) await t.donne(arrives[0], 3);
}

// --- Forty seconds ---------------------------------------------------------------------------------------------------
const CAMPS = [["Les Olives", "#c5e063"], ["Les Cornichons", "#5cc9ff"]] as const;
async function quarante(t: Table) {
  const { j } = t, l = shuffle(t.jeu), camp = new Map(l.map((k, i) => [k, i % 2])), eq = [0, 1].map((s) => l.filter((k) => camp.get(k) === s)), pts = [0, 0], S = 40, du = new Map<number, number>();
  let qui = -1, mot = "", quand = -9, tour = 0;
  t.pose((g, u) => {
    const now = j.scene.t;
    [0, 1].forEach((s) => { const x = CX + (s ? 270 : -270), on = qui >= 0 && camp.get(qui) === s; pave(g, on ? CAMPS[s][1] : "rgba(20,8,24,.5)", x - 236, 36, 472, 74, 37), write(g, CAMPS[s][0], x - 40, 75, { size: 44, w: 340, rows: 1, color: on ? INK : CAMPS[s][1] }), write(g, String(pts[s]), x + 186, 75, { size: 56, color: on ? INK : "#fff6e2" }); });
    if (qui < 0) return void eq.forEach((e, s) => e.forEach((k, i) => tete(g, t.id(k), CX + (s ? 270 : -270) + ((i % 3) - 1) * 130 * (e.length > 2 ? 1 : 0.8), 230 + floor(i / 3) * 130, 54 * back(u * 2 - i * 0.12), { t: now, joie: 0.8 })));
    // The one who may not talk. In a spotlight, with the wrong shoes.
    rond(g, "rgba(255,240,190,.12)", CX, 560, 250, 40), tete(g, t.id(qui), CX, 370 + 8 * sin(now * 5), 150, { t: now, joie: 0.7, oeil: sin(now * 1.3) }), write(g, `${t.nom(qui)}, sans un mot`, CX, 584, { size: 52, w: 900, rows: 1, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    const v = j.temps - quand;
    if (v < 1.4) write(g, mot, CX, 240 - 40 * v, { size: 96 * back(v * 3), w: 980, rows: 1, color: "#ffd23f", shade: "rgba(0,0,0,.7)" });
  });
  l.forEach((k) => t.dis(k, CAMPS[camp.get(k)!][0].slice(4), CAMPS[camp.get(k)!][1])), t.montre((k) => ({ t: "mur", mot: CAMPS[camp.get(k)!][0] }), l);
  await j.attendre(3.2), (t.bulle = []);
  const passages = eq[0].length > 2 ? 4 : 4;
  for (tour = 0; tour < passages; tour++) {
    const s = tour % 2, e = eq[s].filter(t.ici);
    if (!e.length) continue;
    const k = e[floor(tour / 2) % e.length];
    (qui = k), (t.phare = k), t.mur("À vous de deviner", e.filter((x) => x !== k)), t.mur("Surveillez-les", eq[1 - s]);
    await t.demande(() => ({ t: "pret", mot: "Sans un mot, sans un bruit" } as never), (_, r) => (r.r === "ok" ? true : undefined), 12, { qui: [k], compte: false });
    let i = 0, der = j.temps;
    const donne = () => ((i = j.tire("b_mimes", MIMES, (x) => (j.epice || !x.epice) && (!x.m || x.m === j.mode))), (der = j.temps), j.montreA(t.tel(k), { t: "bande", ph: "carton", mot: MIMES[i].dit, n: pts[s] }));
    donne(), j.compte(S), j.sono.jouer("gong", { vol: 0.5 });
    j.entend = (x, r) => {
      if (x !== k || r.r !== "bande" || (r.a !== "dit" && r.a !== "passe") || j.temps - der < 0.6) return;
      if (r.a === "dit") pts[s]++, (mot = MIMES[i].dit), (quand = j.temps), j.sono.jouer("bon", { rate: 1 + 0.05 * pts[s] }), eq[s].forEach((y) => (t.saut[y] = j.temps));
      else j.sono.jouer("glisse", { vol: 0.6 });
      donne();
    };
    await j.jusqua(() => j.reste <= 0 || !t.ici(k), S + 1);
    j.entend = null, j.compte(null), j.sono.jouer("gong"), t.mur("Regardez le mur"), (t.phare = -1);
    if (tour < passages - 1) await j.dire(t.une("b_quarante_suite"), "joie", "montre");
  }
  qui = -1;
  const d = pts[0] - pts[1];
  if (!d) return void (await j.dire(t.une("bande_nul"), "doute", "montre"), l.forEach((k) => plus(du, k, 1)), await t.sert(du, "Tout le monde"));
  const g = d > 0 ? 0 : 1;
  eq[g].forEach((k) => (t.points(k, 2), (t.joie[k] = 1))), eq[1 - g].forEach((k) => (plus(du, k, min(3, Math.abs(d))), (t.joie[k] = -0.7))), j.scene.eclat(CX, 300, CAMPS[g][1], 60, 700), j.sono.jouer("gagne", { vol: 0.6 });
  await j.attendre(1.6), await t.sert(du, CAMPS[1 - g][0]);
}

export const SALON_B: Record<string, EpreuveB> = {
  carrelage: { titre: "Le carrelage", regle: "Il ne tient plus. Courez, poussez, restez en haut.", min: 3, dit: "b_carrelage", joue: carrelage, logo: (g, u) => ([0, 1, 2].forEach((i) => (g.save(), g.translate((i - 1) * 108 - 52, 26 + (i === 2 ? 40 * smooth(clamp(sin(u * 1.4))) : 0)), g.rotate(i === 2 ? 0.2 * smooth(clamp(sin(u * 1.4))) : 0), g.scale(0.92, 0.92), peinsDalle(g, i % 2 === 0, i), g.restore())), tete(g, "ours", -100, -10, 36, { t: u, joie: 0.6, rond: false }), tete(g, "cochon", 108, -10 + 44 * smooth(clamp(sin(u * 1.4))), 36, { t: u, joie: -0.7, rond: false })) },
  frigo: { titre: "Le frigo", regle: "Marcel dort. Tenez pour avancer. S’il ne ronfle plus, lâchez.", min: 3, dit: "b_frigo", joue: frigo, logo: (g, u) => (g.save(), g.scale(0.42, 0.42), g.translate(-560, -340), peinsFrigo(g, 0.5 + 0.5 * sin(u * 1.5), u), g.restore(), write(g, "Z", 108, -20 + 8 * sin(u * 2), { size: 50, color: "#b9c8ff" }), write(g, "z", 140, -54 + 8 * sin(u * 2 + 1), { size: 34, color: "#b9c8ff" })) },
  message: { titre: "Le message", regle: "On dessine, on fait passer, on devine, on fait passer.", min: 3, dit: "b_message", joue: message, logo: (g, u) => [0, 1, 2].forEach((i) => (g.save(), g.translate((i - 1) * 120, 6 * sin(u * 2 + i)), g.rotate((i - 1) * 0.1), pave(g, "#fffaf0", -46, -56, 92, 112, 6), i === 1 ? write(g, "?", 0, 4, { size: 70, color: "#c2185b" }) : trait(g, i ? "#5cc9ff" : "#ff5d8f", 7, -26, 24, -8, -22, 10, 18, 26, -20), g.restore())) },
  quarante: { titre: "Quarante secondes", regle: "Deux équipes. L’un mime, son camp devine.", min: 4, dit: "b_quarante", joue: quarante, logo: (g, u) => (tete(g, "manchot", 0, 0, 58, { t: u, joie: 0.5, oeil: sin(u * 2) }), write(g, "chut", 104, -34, { size: 34, color: "#ffd23f" })) },
};
export type { Tete };
