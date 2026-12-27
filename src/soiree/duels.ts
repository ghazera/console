// One against the other, with the hands: a draw at sunset, a pizza too small for two, a sausage, two boxes.
import { abs, atan2, back, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { boite, bras, chapeau, gant, nuee, PAPIERS, petoire, saucisson } from "./accessoires";
import { battement, cadre, CAMP, claque, cote, Joute, rayons, type Issue } from "./joute";
import { autre, CX, maj, nomDe, pastille, son } from "./outils";
import { miam, picto } from "./pictos";
import { TEINTES, tete } from "./tetes";
import { est, glace, yeux } from "./versions";
import { DIT, type Pet } from "./textes";

const INK = "#2b1230";
const sansPoint = (s: string) => s.replace(/\.$/, "");

// --- Prout Corral ------------------------------------------------------------------------------------------
const desert = (g: G, x: number, y: number, w: number, h: number, t: number) => {
  const sol = y + h * 0.72, ciel = g.createLinearGradient(0, y, 0, sol);
  ciel.addColorStop(0, "#4a1a55"), ciel.addColorStop(0.5, "#e8505a"), ciel.addColorStop(1, "#ffc46b");
  g.fillStyle = ciel;
  g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(255,240,180,.25)";
  disc(g, x + w / 2, sol - 60, 215 + 6 * sin(t));
  g.fill();
  g.fillStyle = "#fff0b8";
  disc(g, x + w / 2, sol - 60, 160);
  g.fill();
  g.fillStyle = "#a63a4e";
  g.beginPath();
  for (const [a, b] of [[0, 0], [0, -90], [0.05, -150], [0.17, -156], [0.2, -70], [0.27, -40], [0.36, 0]]) g.lineTo(x + a * w, sol + b);
  for (const [a, b] of [[0.66, 0], [0.74, -56], [0.78, -120], [0.92, -128], [0.96, -190], [1, -196], [1, 0]]) g.lineTo(x + a * w, sol + b);
  g.fill();
  const sable = g.createLinearGradient(0, sol, 0, y + h);
  sable.addColorStop(0, "#e58a4b"), sable.addColorStop(1, "#8a3b34");
  g.fillStyle = sable;
  g.fillRect(x, sol - 2, w, h);
  g.strokeStyle = "rgba(90,30,40,.25)";
  g.lineWidth = 4;
  for (let i = 0; i < 7; i++) g.beginPath(), g.moveTo(x, sol + 18 + i * i * 6), g.quadraticCurveTo(x + w / 2, sol + 8 + i * i * 6 + 6 * sin(i), x + w, sol + 22 + i * i * 6), g.stroke();
  for (const [a, b, r] of [[0.1, 6, 62], [0.93, 12, 72]]) g.fillStyle = "rgba(60,14,40,.35)", disc(g, x + a * w, sol + b + r * 0.8, r * 0.9, 12), g.fill(), picto(g, "cactus", x + a * w, sol + b, r, t);
};
interface Tireur {
  bas: boolean;
  /** When it shot, when it was hit; -9: not yet. */
  tir: number;
  touche: number;
}
/** Boots, a blanket, a hat, and a grudge. */
const cowboy = (g: G, j: Jeu, i: Qui, x: number, sol: number, k: Tireur, tendu: number) => {
  const { temps } = j, d = -cote(i), vise = temps - k.tir, hit = temps - k.touche, tombe = k.touche > 0 ? smooth(hit / 0.45) : 0, rebond = tombe >= 1 ? max(0, sin((hit - 0.45) * 9)) * 12 * exp(-(hit - 0.45) * 4) : 0, recul = k.tir > 0 && vise < 0.3 ? sin((vise / 0.3) * PI) * 22 : 0;
  g.fillStyle = "rgba(60,14,40,.4)";
  disc(g, x - d * tombe * 90, sol + 8, 96 + tombe * 60, 18);
  g.fill();
  g.save();
  g.translate(x - d * (recul + tombe * 60), sol - rebond);
  g.rotate(-d * tombe * 1.45);
  g.lineCap = "round";
  // Legs apart: one does not joke with that.
  for (const s of [-1, 1]) {
    g.strokeStyle = "#3a4f7a";
    g.lineWidth = 30;
    g.beginPath(), g.moveTo(s * 20, -110), g.quadraticCurveTo(s * 46, -60, s * 34, -22), g.stroke();
    g.fillStyle = "#5a2d1c";
    box(g, s * 34 - 19 + (s > 0 ? 0 : -10), -34, 48, 32, 10);
    g.fill();
  }
  const sway = tendu * 3 * sin(temps * 2 + i * 2);
  g.fillStyle = ["#c2265e", "#1c6fa0"][i];
  g.beginPath();
  g.moveTo(-34, -218), g.lineTo(34, -218), g.quadraticCurveTo(92, -150, 84 + sway, -84), g.lineTo(0, -62), g.lineTo(-84 + sway, -84), g.quadraticCurveTo(-92, -150, -34, -218);
  g.fill();
  g.strokeStyle = "#ffe3a8";
  g.lineWidth = 7;
  for (const q of [0.35, 0.62]) g.beginPath(), g.moveTo(-34 - 52 * q + sway * q, lerp(-218, -84, q)), g.lineTo(0, lerp(-206, -62, q)), g.lineTo(34 + 52 * q + sway * q, lerp(-218, -84, q)), g.stroke();
  // The arm: along the leg, then straight ahead.
  const a = k.tir > 0 ? back(vise * 9) : 0, hx = lerp(d * 66, d * 128, a), hy = lerp(-78 - (k.bas ? 0 : 26), -168, a);
  g.strokeStyle = ["#8a1744", "#134f75"][i];
  g.lineWidth = 26;
  g.beginPath(), g.moveTo(d * 40, -176), g.quadraticCurveTo(d * 88, -140, hx, hy), g.stroke();
  petoire(g, hx, hy, 1, lerp(1.45, 0, a), d);
  g.fillStyle = "#fff";
  disc(g, hx, hy + 4, 17);
  g.fill();
  tete(g, j.nom(i), 0, -286, 74, { t: j.scene.t, joie: tombe ? -1 : k.tir > 0 && vise > 0.5 ? 1 : -0.15, oeil: d });
  if (!tombe) chapeau(g, 0, -338, 74, i ? "#33466e" : "#6e2f22", d * 0.04);
  g.restore();
  // The hat takes its time coming down.
  if (tombe) chapeau(g, x - d * (60 + hit * 60), sol - 340 - 230 * sin(min(1, hit / 1.5) * PI) + min(1, hit / 1.5) * 318, 74, i ? "#33466e" : "#6e2f22", d * min(hit, 1.5) * 5);
};
export async function western(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 3), X = 474, Y = 38, L = 1064, H = 732, SOL = 700, k: Tireur[] = DEUX.map(() => ({ bas: false, tir: -9, touche: -9 })), nuit = est(j, "nuit"), LEURRES = nuit ? DIT.nuit_leurre : DIT.leurre, leurres = shuffle(LEURRES.map((_, i) => i));
  let phase: "pose" | "attend" | "feu" | "fin" = "pose", plan = 0, coupe = 0, mot = "", dit = -9, signal = -1, temps = "", de: Qui = 0, vol = -9, nl = 0;
  const xs = [X + 296, X + L - 296];
  j.marcel.habille("cowboy");
  j.scene.place = { x: 232, y: 812, k: 0.86 };
  j.tableau((g) => {
    const t = j.scene.t, now = j.temps, gros = phase === "attend" && plan > 0 && !nuit;
    cadre(g, X, Y, L, H, () => {
      g.save();
      if (gros) {
        // Eyes, very close, then hands: everybody has seen that film.
        const i = ((plan - 1) % 2) as Qui, z = 1 + (now - coupe) * 0.05;
        g.fillStyle = ["#7a1c4a", "#1b4a78"][i];
        g.fillRect(X, Y, L, H);
        g.translate(CX + 6, 404), g.scale(z, z), g.translate(-CX - 6, -404);
        if (plan < 3) tete(g, j.nom(i), CX + 6, 480, 520, { t, joie: -0.3, oeil: -cote(i) * (0.6 + 0.4 * sin(t * 1.7)), rond: false });
        else {
          const d = -cote(i);
          desert(g, X, Y - 250, L, H + 250, t);
          g.fillStyle = "#3a4f7a";
          box(g, CX - d * 60 - 170, 120, 340, 760, 80), g.fill();
          g.fillStyle = "#5a2d1c";
          box(g, CX - d * 60 - 190, 190, 380, 60, 16), g.fill();
          petoire(g, CX + d * 60, 420, 4.4, 1.45, d);
          g.save(), g.translate(CX + d * (160 + 14 * sin(t * 9)), 330 + 10 * sin(t * 7.3));
          gant(g, 0, 0, 2, d > 0 ? 2.5 : 0.6, 0.2, ["#c2265e", "#1c6fa0"][i]);
          g.restore();
        }
        g.restore();
        g.save();
        g.fillStyle = "#12060f";
        g.fillRect(X, Y, L, 120), g.fillRect(X, Y + H - 120, L, 120);
      } else {
        desert(g, X, Y, L, H, t);
        const q = (t * 0.14) % 1.6, bx = X - 80 + q * (L + 160);
        // What rolls by when nobody dares to speak.
        g.save(), g.translate(bx, SOL - 40 - abs(sin(q * 22)) * 34), g.rotate(q * 16), (g.strokeStyle = "#8a5a34"), (g.lineWidth = 4);
        for (let a = 0; a < 7; a++) disc(g, sin(a) * 6, cos(a) * 6, 38 - a * 3, 24 + a * 2, a), g.stroke();
        g.restore();
        DEUX.forEach((i) => cowboy(g, j, i, xs[i], SOL, k[i], phase === "attend" ? 1 : 0));
        if (vol > 0) {
          const u = (now - vol) / 0.34, d = -cote(de), from = xs[de] + d * 190, to = xs[1 - de];
          if (u < 1) for (let n = 0; n < 5; n++) nuee(g, lerp(from, to, clamp(u - n * 0.09)), SOL - 190 - 16 * sin(u * 9 + n), 74 - n * 10, t + n, 0.9);
          else if (now - vol < 2.4) nuee(g, to, SOL - 210 - (now - vol) * 34, 130 + (now - vol) * 34, t, max(0, 1 - (now - vol) / 2.4));
        }
      }
      // Nothing but the stars, and two people who stare.
      if (nuit && phase !== "fin") {
        g.fillStyle = "rgba(6,4,20,.955)", g.fillRect(X, Y, L, H), (g.fillStyle = "#fff");
        for (let i = 0; i < 26; i++) (g.globalAlpha = 0.25 + 0.4 * abs(sin(t * 1.3 + i * 2))), disc(g, X + ((i * 173) % L), Y + 24 + ((i * 97) % 300), 1.6 + (i % 3)), g.fill();
        g.globalAlpha = 1, (g.fillStyle = "#fff6d8"), disc(g, X + L - 150, Y + 262, 40), g.fill(), (g.fillStyle = "#0b0720"), disc(g, X + L - 132, Y + 252, 36), g.fill();
        DEUX.forEach((i) => yeux(g, xs[i] + 3 * sin(t * 2 + i), SOL - 262, 34, t + i * 3, -cote(i), phase === "attend" ? 1 : 0));
      }
      if (!nuit || phase === "fin") claque(g, mot, CX + 6, gros ? 404 : 236, now - dit, 150, phase === "feu" || phase === "fin" ? "#ffe36b" : "#fff6e2");
      if (phase === "fin" && temps) pastille(g, temps, xs[de], SOL + 36, "#fff6e2", INK, 40);
      g.restore();
    });
    if (!gros) J.affiche(g);
    if (phase === "pose") pastille(g, "Le pouce sur l’étui", CX + 6, 228, "#fff6e2", INK, 50);
  });
  j.seuls = true;
  j.tous({ t: "degaine", dit: "Pouce sur l’étui", pret: false });
  j.temoin = () => ({ phase, bas: k.map((x) => x.bas), signal });
  let faute: Qui | -1 = -1, tirs: Qui[] = [];
  j.ecoute = (i, r) => {
    if (r.r !== "pouce") return;
    const was = k[i].bas;
    k[i].bas = !!r.bas;
    if (!was || r.bas) return void (r.bas && phase === "pose" && j.sono.jouer("cran", { vol: 0.5, ...son(i) }));
    if (phase === "attend" && faute < 0) faute = i;
    else if (phase === "feu" && !tirs.includes(i)) tirs.push(i), (k[i].tir = j.temps);
  };
  while (!J.fini) {
    phase = "pose";
    k.forEach((x) => ((x.tir = x.touche = -9), 0));
    mot = "";
    vol = -9;
    faute = -1;
    tirs = [];
    j.joie = [0, 0];
    DEUX.forEach((i) => j.change(i, { dit: "Pouce sur l’étui", pret: false }));
    if (!(await j.jusqua(() => k[0].bas && k[1].bas, 45))) {
      // One of them has gone for chips: the other has all the time in the world.
      if (k[0].bas === k[1].bas) break;
      J.marque(k[0].bas ? 0 : 1);
      continue;
    }
    phase = "attend";
    plan = 0;
    DEUX.forEach((i) => j.change(i, { dit: "Attendez le signal…", pret: true }));
    j.sono.jouer("sifflote", { vol: 0.8 });
    const combien = nuit ? pick([1, 2, 2, 3]) : J.pts[0] + J.pts[1] ? pick([0, 1, 1, 2]) : 1;
    const attend = async (s: number) => {
      // The camera cannot keep still either.
      const fin = j.temps + s;
      while (faute < 0 && j.temps < fin) {
        plan = plan || nuit ? 0 : 1 + floor(random() * 4);
        coupe = j.temps;
        j.sono.jouer("boum", { vol: 0.35, rate: 0.7 });
        await j.jusqua(() => faute >= 0, min(fin - j.temps, 0.9 + random() * 0.9));
      }
    };
    await attend(2.2 + random() * 1.8);
    for (let n = 0; n < combien && faute < 0; n++) {
      const q = leurres[nl++ % leurres.length];
      mot = LEURRES[q];
      dit = j.temps;
      void j.dire(`${nuit ? "nuit_leurre" : "leurre"}.${q}`, "choc").catch(() => 0);
      await j.jusqua(() => faute >= 0, 1.1);
      if (faute < 0) await attend(1 + random() * 2.2);
    }
    if (faute >= 0) {
      const f = faute as Qui;
      phase = "fin";
      temps = "";
      mot = "Trop tôt !";
      dit = j.temps;
      k[f].tir = j.temps - 1;
      j.sono.tais();
      j.pete("mouille");
      k[f].touche = j.temps;
      J.marque(autre(f));
      await j.attendre(0.7);
      await J.commente(j.une("faux_depart"));
      await j.attendre(0.6);
      continue;
    }
    phase = "feu";
    plan = 0;
    const q = floor(random() * 2);
    mot = nuit ? "Prout !" : DIT.degaine[q];
    dit = signal = j.temps;
    if (!nuit) (j.scene.secousse = 0.3), j.sono.jouer("cloche", { vol: 0.7 });
    void j.dire(nuit ? "nuit_prout.0" : `degaine.${q}`, "choc", "montre").catch(() => 0);
    await j.jusqua(() => tirs.length > 0, 3);
    if (!tirs.length) continue;
    // Two shots in the same breath: both fall, and nobody wins.
    await j.attendre(0.025);
    const nul = tirs.length > 1;
    de = tirs[0];
    vol = k[de].tir;
    temps = `${(k[de].tir - signal).toFixed(2).replace(".", ",")} s`;
    phase = "fin";
    j.pete(pick(["rafale", "trompette", "tuba", "canard", "moteur"] as Pet[]));
    await j.attendre(0.3);
    j.scene.secousse = 0.5;
    k[1 - de].touche = j.temps;
    if (nul) k[de].touche = j.temps;
    j.sono.jouer("casse", { vol: 0.4, pan: son(autre(de)).pan, rate: 0.7 });
    if (nul) mot = "Ex æquo !", dit = j.temps;
    else J.marque(de);
    await j.attendre(1);
    if (!nul) await J.commente();
    await j.attendre(0.5);
  }
  j.marcel.habille(null);
  return J.rend();
}

// --- Sumo on a pizza -----------------------------------------------------------------------------------------
interface Lutteur {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Butter: the more there is, the further one slides. */
  gras: number;
  fonce: number;
  gros: number;
  eau: number;
  cible: number;
}
const PIZZA = { x: 1006, y: 452, r: 322, k: 0.62 };
const pizza = (g: G, parts: { bas: number; tremble: number }[], t: number) => {
  const { x, y, r, k } = PIZZA;
  // The edges first, then the tops: nobody sees under their neighbour.
  for (const haut of [false, true]) parts.forEach((p, i) => {
    if (p.bas >= 1) return;
    const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU, m = (a + b) / 2, d = p.bas * 90;
    g.save();
    g.globalAlpha = 1 - p.bas ** 2;
    g.translate(x + cos(m) * d + (p.tremble ? 4 * sin(t * 60 + i) : 0), y + sin(m) * d * k + p.bas * 70);
    g.scale(1, k);
    const tranche = (q: number, h: number, color: string) => {
      g.fillStyle = color;
      g.beginPath(), g.moveTo(cos(m) * 2, sin(m) * 2 + h), g.arc(0, h, q, a, b), g.fill();
    };
    if (!haut) return tranche(r, 44, "#8a4a1c"), g.restore();
    tranche(r, 0, p.tremble ? "#ffb35c" : "#e39a3f"), tranche(r * 0.9, 0, "#d8402f"), tranche(r * 0.86, 0, p.tremble && sin(t * 20) > 0 ? "#fff0a8" : "#ffcf5c");
    g.fillStyle = "#c93a2c";
    for (const [q, s] of [[0.62, 0.02], [0.42, 0.2], [0.72, -0.24]]) disc(g, cos(m + s) * r * q, sin(m + s) * r * q, r * 0.088), g.fill();
    g.fillStyle = "#4e9a3a";
    disc(g, cos(m - 0.12) * r * 0.55, sin(m - 0.12) * r * 0.55, r * 0.05, r * 0.024, m), g.fill();
    g.strokeStyle = "rgba(120,50,20,.35)";
    g.lineWidth = 4;
    g.beginPath(), g.moveTo(0, 0), g.lineTo(cos(a) * r, sin(a) * r), g.stroke();
    g.restore();
  });
  g.globalAlpha = 1;
};
/** Ice, on the slices that are still there. */
const givree = (g: G, bas: number[], t: number) => {
  g.save(), g.beginPath();
  bas.forEach((b, i) => b < 0.05 && (g.moveTo(PIZZA.x, PIZZA.y), g.ellipse(PIZZA.x, PIZZA.y, PIZZA.r + 20, (PIZZA.r + 20) * PIZZA.k, 0, (i / 8) * TAU, ((i + 1) / 8) * TAU), g.closePath()));
  g.clip(), glace(g, PIZZA.x, PIZZA.y, PIZZA.r, PIZZA.k, t), g.restore();
};
export async function sumo(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 3), tic = battement(j), { r: R, k: K } = PIZZA, gens: Lutteur[] = DEUX.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, gras: 0, fonce: -9, gros: -9, eau: -9, cible: 0 })), parts = Array.from({ length: 8 }, () => ({ bas: 0, tremble: false, coule: false }));
  const givre = est(j, "givre");
  let on = false, noye: Qui | -1 = -1, champi: { x: number; y: number; de: number } | null = null, mot = "", dit = -9, choc = -9, cx = 0, cy = 0;
  const rayon = (i: Qui) => (j.temps < gens[i].gros ? 92 : 62), poids = (i: Qui) => (j.temps < gens[i].gros ? 2.4 : 1), sur = (p: { x: number; y: number }) => floor((((atan2(p.y, p.x) + TAU) % TAU) / TAU) * 8) % 8;
  const ecran = (p: { x: number; y: number }) => [PIZZA.x + p.x, PIZZA.y + p.y * K] as const;
  const place = () => {
    gens.forEach((p, i) => Object.assign(p, { x: i ? 150 : -150, y: 0, vx: 0, vy: 0, gras: 0, fonce: -9, gros: -9, eau: -9 }));
    parts.forEach((p) => Object.assign(p, { bas: 0, tremble: false, coule: false }));
    champi = null;
    noye = -1;
  };
  place();
  const bouge = (dt: number) => {
    const now = j.temps;
    for (const i of DEUX) {
      const p = gens[i];
      if (p.eau > 0) continue;
      p.x += p.vx * dt, p.y += p.vy * dt;
      const f = exp(-dt * (now - p.fonce < 0.18 ? 0.6 : givre ? 0.75 : 3.1));
      p.vx *= f, p.vy *= f;
      if (champi && hypot(p.x - champi.x, p.y - champi.y) < rayon(i) + 24 && now - champi.de > 0.4) {
        champi = null;
        p.gros = now + 6;
        j.sono.jouer("gonfle", son(i));
        j.scene.eclat(...ecran(p), "#ffe36b", 20, 360);
      }
      if (on && (hypot(p.x, p.y) > R + 8 || parts[sur(p)].coule)) {
        p.eau = now;
        if (noye < 0) noye = i;
        j.sono.jouer("plouf", { pan: son(i).pan, rate: poids(i) > 1 ? 0.75 : 1 });
        const [x, y] = ecran(p);
        j.scene.eclat(x, y, "#bfefff", 30, 480), j.scene.eclat(x, y, "#5cd6ff", 20, 340);
      }
    }
    const [a, b] = gens, dx = b.x - a.x, dy = b.y - a.y, d = max(1, hypot(dx, dy)), touche = rayon(0) + rayon(1);
    if (a.eau > 0 || b.eau > 0 || d >= touche) return;
    const nx = dx / d, ny = dy / d, ma = poids(0), mb = poids(1), v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, over = (touche - d) / 2;
    a.x -= nx * over, a.y -= ny * over, b.x += nx * over, b.y += ny * over;
    if (v <= 0) return;
    // Whoever was faster pushes; whoever is buttered flies.
    const va = a.vx * nx + a.vy * ny, vb = -(b.vx * nx + b.vy * ny), dur = v > 260, impA = (2 * mb * v) / (ma + mb), impB = (2 * ma * v) / (ma + mb), fa = 0.55 + a.gras / 90 + (vb > va ? 0.35 : 0), fb = 0.55 + b.gras / 90 + (va > vb ? 0.35 : 0);
    a.vx -= nx * impA * fa, a.vy -= ny * impA * fa, b.vx += nx * impB * fb, b.vy += ny * impB * fb;
    if (!dur) return;
    if (va >= vb) b.gras = min(150, b.gras + v * 0.02);
    if (vb >= va) a.gras = min(150, a.gras + v * 0.02);
    [cx, cy] = ecran({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    choc = now;
    j.scene.secousse = max(j.scene.secousse, min(0.7, v / 1800));
    j.sono.jouer("claque", { rate: 0.8 + random() * 0.4, vol: clamp(v / 900, 0.3, 1) });
    j.scene.eclat(cx, cy - 40, "#ffe36b", 12, 380);
    DEUX.forEach((i) => j.signe(i, "toc"));
  };
  j.tableau((g, u) => {
    const dt = tic(), now = j.temps;
    for (let n = 0; n < 2; n++) bouge(dt / 2);
    parts.forEach((p) => (p.bas = clamp(p.bas + (p.coule ? dt * 1.8 : 0))));
    const w = g.createLinearGradient(0, 180, 0, 780);
    w.addColorStop(0, "#1b86a8"), w.addColorStop(1, "#0a3d63");
    g.fillStyle = "rgba(0,0,0,.35)";
    disc(g, 1006, 484, 560, 330), g.fill();
    g.fillStyle = "#e6c98d";
    disc(g, 1006, 472, 556, 322), g.fill();
    g.fillStyle = w;
    disc(g, 1006, 472, 534, 302), g.fill();
    g.strokeStyle = "rgba(255,255,255,.2)";
    g.lineWidth = 4;
    for (let i = 0; i < 3; i++) disc(g, 1006, 480, R + 26 + ((u * 0.3 + i / 3) % 1) * 110, (R + 26 + ((u * 0.3 + i / 3) % 1) * 110) * K), (g.globalAlpha = 1 - ((u * 0.3 + i / 3) % 1)), g.stroke();
    g.globalAlpha = 1;
    // The audience floats, and is hungry.
    for (let i = 0; i < 5; i++) {
      const a = u * 0.16 + (i / 5) * TAU, x = 1006 + cos(a) * 470, y = 474 + sin(a) * 262;
      g.save(), g.translate(x, y + 4 * sin(u * 3 + i)), g.scale(sin(a) > 0 ? 1 : -1, 1), picto(g, "canard", 0, 0, 34, u + i), g.restore();
    }
    pizza(g, parts.map((p) => ({ bas: p.bas, tremble: p.tremble ? 1 : 0 })), u);
    if (givre) givree(g, parts.map((p) => p.bas), u);
    if (champi) {
      const [x, y] = ecran(champi), s = back((now - champi.de) * 3), q = y - 26 - 8 * abs(sin(u * 4));
      g.fillStyle = "rgba(0,0,0,.25)", disc(g, x, y, 26 * s, 10 * s), g.fill();
      g.fillStyle = "#fff6e2", box(g, x - 13 * s, q - 4, 26 * s, 34 * s, 10), g.fill();
      g.fillStyle = "#ff3b5c", g.beginPath(), g.ellipse(x, q, 36 * s, 34 * s, 0, PI, TAU), g.fill();
      g.fillStyle = "#fff";
      for (const [a, b, c] of [[-17, -12, 7], [6, -21, 8], [22, -7, 5]]) disc(g, x + a * s, q + b * s, c * s), g.fill();
    }
    [...DEUX].sort((a, b) => gens[a].y - gens[b].y).forEach((i) => {
      const p = gens[i], [x, y] = ecran(p), s = rayon(i) / 62, [skin, dark] = TEINTES[j.nom(i)], w2 = now - p.eau;
      if (p.eau > 0 && w2 > 0.5) return;
      const v = hypot(p.vx, p.vy), q = min(0.32, v / 2400), a = atan2(p.vy * K, p.vx), choque = max(0, 1 - (now - choc) * 4) * 0.16;
      g.fillStyle = "rgba(60,10,20,.32)", disc(g, x, y + 6, 58 * s, 24 * s), g.fill();
      g.save();
      g.translate(x, y - 34 * s + (p.eau > 0 ? w2 * 160 : 0));
      if (p.eau > 0) (g.globalAlpha = 1 - w2 * 2), g.scale(1 - w2, 1 - w2);
      g.rotate(a), g.scale(1 + q, 1 - q), g.rotate(-a);
      g.scale(s * (1 + choque), s * (1 - choque));
      for (const d of [-1, 1]) (g.fillStyle = dark), disc(g, d * 26, 34, 18, 11), g.fill(), (g.fillStyle = skin), disc(g, d * 56, -8 + 5 * sin(u * 6 + d), 16, 22, d * 0.5), g.fill();
      g.fillStyle = skin, disc(g, 0, 0, 54, 44), g.fill();
      g.fillStyle = CAMP[i], g.beginPath(), g.ellipse(0, 6, 54, 36, 0, 0.12, PI - 0.12), g.fill();
      g.fillStyle = "rgba(0,0,0,.18)", box(g, -12, 8, 24, 38, 8), g.fill();
      if (p.gras > 12) (g.fillStyle = `rgba(255,236,140,${min(0.6, p.gras / 160)})`), disc(g, -18, -14, 14, 9, -0.4), g.fill(), disc(g, 24, 2, 9, 6), g.fill();
      tete(g, j.nom(i), 0, -58, 44, { t: j.scene.t, joie: v > 500 && now - p.fonce > 0.25 ? -1 : j.joie[i] });
      g.restore();
      g.globalAlpha = 1;
      if (p.gras > 20 && p.eau < 0) write(g, `${Math.round(p.gras)} % de beurre`, x, y - 152 * s, { size: 25, color: p.gras > 90 ? "#ff8a9c" : "#ffe9a8", shade: "rgba(0,0,0,.6)" });
    });
    J.affiche(g, 84);
    claque(g, mot, 1006, 724, now - dit, 112, j.tons.or);
  });
  j.scene.place = { x: 232, y: 812, k: 0.86 };
  j.seuls = true;
  j.tous({ t: "saute" });
  j.ecoute = (i, r) => {
    const p = gens[i];
    if (r.r !== "saute" || !on || p.eau > 0 || !Number.isFinite(r.a) || j.temps - p.fonce < 0.42) return;
    p.fonce = j.temps;
    const elan = givre ? 560 : 900, vmax = givre ? 760 : 9999;
    p.vx += cos(r.a) * elan, p.vy += sin(r.a) * elan;
    const v = hypot(p.vx, p.vy);
    if (v > vmax) p.vx *= vmax / v, p.vy *= vmax / v;
    j.sono.jouer("fouet", { vol: 0.5, ...son(i) });
  };
  j.temoin = () => ({ on, gens, parts: parts.map((p) => p.coule || p.tremble), champi });
  while (!J.fini) {
    place();
    j.joie = [0.2, 0.2];
    for (const m of ["Hakkeyoi…", "Poussez !"]) (mot = m), (dit = j.temps), j.sono.jouer(m[0] === "P" ? "gong" : "boum", { vol: 0.7 }), await j.attendre(m[0] === "P" ? 0.2 : 1);
    on = true;
    const T = j.temps, ordre = shuffle([...Array(8).keys()]);
    let mange = 0, pousse = false;
    while (noye < 0) {
      await j.jusqua(() => noye >= 0, 0.4);
      const u = j.temps - T;
      if (!pousse && u > 4) (pousse = true), (champi = { x: (random() - 0.5) * 260, y: (random() < 0.5 ? -1 : 1) * (90 + random() * 80), de: j.temps }), j.sono.jouer("pop", { rate: 0.7 });
      // The ducks help themselves: there is less and less floor.
      if (u > 9 + mange * 4.2 && mange < 7 && noye < 0) {
        const p = parts[ordre[mange++]];
        p.tremble = true;
        j.sono.jouer("croque", { vol: 0.8 });
        void j.attendre(1.7).then(() => ((p.coule = true), j.sono.jouer("coule", { vol: 0.5 })), () => 0);
      }
    }
    await j.attendre(0.12);
    on = false;
    const [a, b] = gens, deux = a.eau > 0 && b.eau > 0 && abs(a.eau - b.eau) < 0.06;
    if (deux) (mot = "Tous les deux !"), (dit = j.temps), await j.attendre(1.6);
    else J.marque(autre(noye as Qui)), await j.attendre(0.9), await J.commente();
    await j.attendre(0.4);
  }
  return J.rend();
}

// --- The last sausage ---------------------------------------------------------------------------------------------
export async function saucissonnade(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 3), VOL = 0.62, FEINTE = 0.5;
  let voleur: Qui = random() < 0.5 ? 0 : 1, geste: { k: "vol" | "feinte"; de: number } | null = null, tape = -9, bloque = -9, issue: "chipe" | "pris" | null = null, depuis = -9, on = false, mot = "", dit = -9;
  const approche = (now: number) => {
    // For the first quarter of a second, a feint and a theft are the same thing.
    if (issue === "chipe") return 1 - smooth((now - depuis) * 2.4);
    if (issue === "pris") return max(0, 1 - (now - depuis) * 1.4);
    if (!geste) return 0.02 * sin(now * 3);
    const u = now - geste.de;
    return geste.k === "vol" ? smooth(u / (VOL * 0.92)) : u < 0.25 ? smooth(u / (VOL * 0.92)) : smooth(0.25 / (VOL * 0.92)) * (1 - smooth((u - 0.25) / 0.25));
  };
  j.tableau((g) => {
    const now = j.temps, t = j.scene.t, s = cote(voleur), def = autre(voleur), a = approche(now), Y = 596;
    DEUX.forEach((i) => {
      const x = CX + cote(i) * 285, v = i === voleur, w = now - depuis;
      tete(g, j.nom(i), x, 330 + 6 * sin(t * 2 + i), 122, { t, oeil: -cote(i), joie: issue ? (issue === "chipe") === v ? 1 : -1 : v ? 0.35 : -0.2, rond: false });
      if (issue === "pris" && v) for (let q = 0; q < 3; q++) (g.fillStyle = "#5cd6ff"), disc(g, x + (q - 1) * 70, 330 - 40 + ((w * 160 + q * 40) % 120), 8, 12), g.fill();
      if (!v && now < bloque) for (let q = 0; q < 4; q++) picto(g, "lune", x + cos(t * 5 + q * 1.57) * 90, 210 + sin(t * 5 + q * 1.57) * 22, 17, t);
    });
    // A tablecloth, of course.
    g.save();
    g.beginPath(), g.moveTo(560, 470), g.lineTo(1440, 470), g.lineTo(1530, 780), g.lineTo(470, 780), g.closePath();
    g.fillStyle = "#fff6e2", g.fill(), g.clip();
    g.fillStyle = "rgba(226,46,72,.55)";
    for (let i = -7; i < 8; i += 2) g.beginPath(), g.moveTo(CX + i * 58 - 29, 470), g.lineTo(CX + i * 58 + 29, 470), g.lineTo(CX + i * 72 + 36, 780), g.lineTo(CX + i * 72 - 36, 780), g.fill();
    for (const [y, h] of [[492, 30], [562, 38], [646, 48], [752, 60]]) g.fillRect(470, y, 1070, h);
    g.restore();
    g.fillStyle = "rgba(60,20,30,.3)", disc(g, CX, Y + 30, 214, 58), g.fill();
    g.fillStyle = "#a8703a", box(g, CX - 200, Y - 46, 400, 92, 40), g.fill();
    g.fillStyle = "#c98f52", box(g, CX - 194, Y - 48, 388, 78, 36), g.fill();
    const porte = issue === "chipe", hx = CX + s * lerp(252, 74, a), hy = Y + 26 - 32 * a - sin(a * PI) * 34;
    if (!porte) saucisson(g, CX, Y - 22, 1, 0.03 * sin(t * 5) * (on ? 1 : 0), t);
    else if (now - depuis < 0.9) saucisson(g, hx - s * 60, hy - 12, 1, s * 0.3, t);
    bras(g, CX + s * 408, 492, hx, hy, 1.1, (geste && a > 0.7) || porte ? 1 : 0.1, CAMP[voleur], 34);
    // The other hand holds a slipper.
    const q = now - tape, coup = q < 0.12 ? smooth(q / 0.12) : now < bloque && !issue ? 1 : 1 - smooth((q - 0.3) * 4), ax = CX - s * lerp(118, 112, coup), ay = lerp(318, Y - 34, coup) + (now < bloque ? 3 * sin(t * 40) : 6 * sin(t * 3));
    bras(g, CX - s * 340, 452, ax, ay, 1.05, 1, CAMP[def], lerp(60, -40, coup));
    g.save(), g.translate(ax + s * 26, ay - 6), g.scale(s, 1), g.rotate(lerp(-1.25, 0.16, coup));
    g.fillStyle = "#2f5d8a", box(g, -4, -30, 176, 60, 30), g.fill();
    g.fillStyle = "#7fb2e0", box(g, 58, -34, 112, 68, 34), g.fill();
    g.fillStyle = "#fff6e2", disc(g, 122, 0, 19), g.fill();
    g.restore();
    if (on && !issue) pastille(g, "vole", CX + s * 285, 486, CAMP[voleur], INK, 32), pastille(g, "garde", CX - s * 285, 486, CAMP[def], INK, 32);
    J.affiche(g);
    claque(g, mot, CX, 214, now - dit, 130, issue === "chipe" ? j.tons.or : "#fff6e2");
  });
  j.seuls = true;
  j.temoin = () => ({ voleur, geste: geste && { k: geste.k, u: j.temps - geste.de }, on, bloque: j.temps < bloque });
  j.ecoute = (i, r) => {
    if (r.r !== "gant" || !on || issue) return;
    const now = j.temps;
    if (i === voleur && (r.a === "vol" || r.a === "feinte")) {
      if (geste) return;
      geste = { k: r.a, de: now };
      j.sono.jouer("fouet", { vol: 0.6, ...son(i) });
    } else if (i !== voleur && r.a === "tape" && now >= bloque && now - tape > 0.35) {
      tape = now;
      j.sono.jouer("claque");
      j.scene.secousse = 0.35;
      if (geste?.k === "vol") (issue = "pris"), (depuis = now);
      else (bloque = now + 1.15), j.signe(i, "non"), j.sono.jouer("ressort", { apres: 0.08 });
    }
  };
  while (!J.fini) {
    geste = issue = null;
    tape = bloque = -9;
    mot = "";
    const v = voleur, d = autre(v);
    j.joie = [0.2, 0.2];
    j.montre(v, { t: "vole", role: "main" });
    j.montre(d, { t: "vole", role: "tape" });
    await j.attendre(1);
    on = true;
    const T = j.temps;
    while (!issue) {
      await j.jusqua(() => !!issue || (!!geste && j.temps - geste.de > (geste.k === "vol" ? VOL : FEINTE)), 0.5);
      if (issue) break;
      if (geste && j.temps - (geste as { de: number }).de > ((geste as { k: string }).k === "vol" ? VOL : FEINTE)) {
        if ((geste as { k: string }).k === "vol") (issue = "chipe"), (depuis = j.temps);
        else geste = null;
      } else if (!geste && j.temps - T > 13) break;
    }
    on = false;
    if (issue === "chipe") (mot = "Chipé !"), (dit = j.temps), J.marque(v), j.scene.fete(CX, 420, 30), await j.attendre(0.6), await J.commente(j.une("chipe"), "choc");
    else if (issue === "pris") (mot = "Paf !"), (dit = j.temps), J.marque(d), j.scene.eclat(CX, 560, "#ffe36b", 26, 460), await j.attendre(0.6), await J.commente(j.une("tape"));
    else (mot = "Trop lent !"), (dit = j.temps), J.marque(d), await j.attendre(0.4), await J.commente("timide.0");
    await j.attendre(0.4);
    voleur = d;
  }
  return J.rend();
}

// --- The shrimp, or the pants ---------------------------------------------------------------------------------------
export async function boites(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 3);
  let sait: Qui = random() < 0.5 ? 0 : 1, dedans: ("crevette" | "slip")[] = ["crevette", "slip"], pris = -1, ouvert = -9, chapeau: Qui | -1 = -1;
  j.tableau((g, u) => {
    const t = j.scene.t, now = j.temps, o = ouvert > 0 ? now - ouvert : -1;
    DEUX.forEach((i) => {
      const x = CX + cote(i) * 420, menteur = i === sait, y = 470 + 6 * sin(t * 1.8 + i * 2);
      tete(g, j.nom(i), x, y, 98, { t, oeil: -cote(i), joie: j.joie[i], rond: false });
      if (o < 0) pastille(g, menteur ? "sait tout" : "choisit", x, 600, menteur ? j.tons.or : "#fff6e2", INK, 32);
      // Whoever knows, talks; perhaps too much.
      if (menteur && pris < 0) for (let k = 0; k < 3; k++) (g.fillStyle = "#fff6e2"), disc(g, x - cote(i) * (70 + k * 26), y - 96 - k * 26 + 4 * sin(t * 5 + k), 9 + k * 7), g.fill();
      if (chapeau === i && o > 1) picto(g, "slip", x, y - 92 - 260 * max(0, 1 - (o - 1) * 3), 78, t);
    });
    PAPIERS.forEach((c, k) => {
      const x = CX + (k ? 160 : -160), mine = pris === k, s = back(u * 2 - k * 0.2), q = mine ? clamp(o * 3) : o > 1.7 ? clamp((o - 1.7) * 3) : 0;
      if (mine && o > 0.1) rayons(g, x, 360, 330, t, dedans[k] === "crevette" ? "#ffe36b" : "#b6e052", 0.4 * min(1, o * 2));
      g.globalAlpha = pris >= 0 && !mine && o < 1.7 ? 0.45 : 1;
      if (s > 0) boite(g, x, 540, 1.02 * s * (mine ? 1.06 : 1), c, q, t + k, mine);
      g.globalAlpha = 1;
      if (q > 0.5) {
        const v = mine ? o - 0.2 : o - 1.9, up = back(v * 2.2);
        if (dedans[k] === "crevette") miam(g, "crevette", x, 440 - 130 * up, (mine ? 92 : 58) * up, 0.12 * sin(t * 4));
        else if (!mine || o < 1) picto(g, "slip", x, 440 - 130 * up, (mine ? 100 : 60) * up, t), mine && nuee(g, x, 330, 120, t, 0.6);
      }
    });
    if (o < 0) write(g, pris < 0 ? `${maj(sansPoint(nomDe(j, sait)))} a regardé dedans.` : "Alors…", CX, 214, { size: 58, w: 800, rows: 2, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    J.affiche(g);
  });
  j.seuls = true;
  j.temoin = () => ({ sait, dedans, pris });
  while (!J.fini) {
    const s = sait, c = autre(s);
    dedans = shuffle(["crevette", "slip"] as const);
    pris = -1;
    ouvert = -9;
    chapeau = -1;
    j.joie = [0.2, 0.2];
    j.montre(s, { t: "boites", dedans, dit: "Dites ce que vous voulez." });
    j.montre(c, { t: "boites", dit: "Vrai, ou pas ? Posez des questions." });
    j.sono.jouer("carte");
    j.ecoute = (i, r) => {
      if (i === c && r.r === "choix" && (r.i === 0 || r.i === 1) && pris < 0) pris = r.i;
    };
    await j.jusqua(() => pris >= 0, 75);
    j.ecoute = null;
    if (pris < 0) pris = floor(random() * 2);
    j.tous({ t: "mur", mot: "On ouvre…" });
    j.sono.jouer("roule", { vol: 0.7 });
    await j.attendre(1.5);
    ouvert = j.temps;
    const or = dedans[pris] === "crevette";
    j.sono.jouer(or ? "revele" : "pet_mouille");
    if (or) j.scene.fete(CX + (pris ? 160 : -160), 340, 60);
    else chapeau = c;
    J.marque(or ? c : s);
    await j.attendre(1.1);
    if (!or) j.sono.jouer("flac", { vol: 0.8, ...son(c) });
    await j.attendre(0.4);
    await J.commente(j.une(or ? "bluff_or" : "bluff_slip"), "choc");
    await j.attendre(0.8);
    sait = c;
  }
  return J.rend();
}
