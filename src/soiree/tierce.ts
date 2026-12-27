// Four flamingos, one straight line, and three ways to be a bad loser.
import type { Place } from "./cartouches";
import { COUPS, COUREURS, coup, court, depart, POINTS, type Coup, type Coureur } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, claque, rayons } from "./joute";
import { marcelRond } from "./arsenal";
import { son } from "./outils";
import { back, box, cos, disc, exp, lerp, max, min, pick, PI, random, sin, smooth, TAU, write, type G } from "./pinceau";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";
import { tete } from "./tetes";

const FONCE = ["#c2265e", "#1c6fa0", "#c98a12", "#2c9c68"], INK = "#1d0a22";
const trait = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c, (g.lineWidth = w), g.beginPath(), g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
/** A racer, seen from the side, on its feet at (x, y). `v`: how fast, 1 is a good pace. */
export function coureur(g: G, i: number, x: number, y: number, s: number, t: number, { v = 0, glisse = 0, aime = 0, file = 0 } = {}) {
  const c = COUREURS[i].c, f = FONCE[i], ph = t * (5 + 9 * min(2, v)), va = min(1, v), tombe = glisse > 0;
  g.save();
  g.translate(x, y), g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,.3)", disc(g, 0, 2, 40, 8), g.fill();
  if (file > 0) for (let k = 0; k < 4; k++) g.globalAlpha = 0.6, trait(g, "#fff6e2", 4, -60 - ((t * 400 + k * 37) % 70), -120 + k * 28, -100 - ((t * 400 + k * 37) % 70), -120 + k * 28), (g.globalAlpha = 1);
  g.lineCap = g.lineJoin = "round";
  if (tombe) g.translate(0, -20), g.rotate(-1.75 + 0.12 * sin(t * 20)), g.translate(20, 40);
  const saut = tombe ? 0 : -8 * Math.abs(sin(ph)) * va;
  // Far leg, near leg: a knee that bends the wrong way, as they do.
  for (const k of [1, 0]) {
    const a = tombe ? 1.1 * sin(t * 18 + k * PI) : 0.85 * va * sin(ph + k * PI), up = max(0, cos(ph + k * PI)) * va, hx = 2 + k * 6, hy = -62 + saut, kx = hx + 26 * sin(a) - 6, ky = hy + 30 - 8 * up, fx = kx + 26 * sin(a - 0.75 * up) + 4, fy = tombe ? ky + 28 : min(0, ky + 32 - 22 * up);
    trait(g, k ? f : c, 6.5, hx, hy, kx, ky, fx, fy), trait(g, k ? f : c, 6, fx, fy, fx + 13, fy);
    if (i === 1 && !k) trait(g, "#fff8ea", 11, kx - 2, ky - 4, kx + 2, ky + 4);
  }
  g.translate(0, saut);
  // Tail, body, wing, and the number everybody has bet on.
  for (const k of [-1, 0, 1]) g.fillStyle = f, disc(g, -36, -84 + k * 9, 18, 8, 0.35 * k + 0.1 * sin(ph)), g.fill();
  g.fillStyle = c, disc(g, 0, -82, 38, 25, -0.12), g.fill();
  g.fillStyle = "rgba(255,255,255,.22)", disc(g, -2, -92, 26, 11, -0.12), g.fill();
  g.fillStyle = "#fff8ea", box(g, -18, -98, 32, 30, 6), g.fill(), write(g, `${i + 1}`, -2, -82, { size: 26, color: INK });
  const px = 62 + 7 * sin(ph * 2) * va + (aime ? 0 : 6 * va), py = -158 + 4 * cos(ph * 2) * va;
  g.strokeStyle = c, (g.lineWidth = 13), g.beginPath(), g.moveTo(28, -92), g.bezierCurveTo(62, -96, 20, -140, px - 6, py), g.stroke();
  g.fillStyle = c, disc(g, px, py, 17, 15), g.fill();
  g.fillStyle = "#fff1d6", g.beginPath(), g.moveTo(px + 11, py - 8), g.quadraticCurveTo(px + 36, py - 4, px + 33, py + 13), g.quadraticCurveTo(px + 22, py + 8, px + 11, py + 8), g.fill();
  g.fillStyle = INK, g.beginPath(), g.moveTo(px + 30, py - 1), g.quadraticCurveTo(px + 39, py + 6, px + 31, py + 17), g.quadraticCurveTo(px + 28, py + 9, px + 27, py + 3), g.fill();
  if (aime > 0) coeur(g, px + 4, py - 3, 9, "#ff2f55");
  else {
    const o = file > 0 ? 8.5 : 6;
    g.fillStyle = "#fff", disc(g, px + 3, py - 4, o), g.fill(), (g.fillStyle = INK), disc(g, px + 5 + (tombe ? sin(t * 30) * 2 : 0), py - 4, file > 0 ? 2 : 3), g.fill();
  }
  // Each has a style.
  if (i === 0) g.fillStyle = "#1c6fa0", g.beginPath(), g.arc(px - 1, py - 9, 15, PI, 0), g.fill(), g.fillRect(px, py - 12, 26, 4);
  else if (i === 2) trait(g, "#e2343f", 6, px - 16, py - 9, px + 12, py - 11), trait(g, "#e2343f", 4, px - 16, py - 9, px - 34, py - 9 + 6 * sin(t * 17), px - 48, py - 6 + 9 * sin(t * 17 + 1));
  else if (i === 3) g.fillStyle = "#7a3aa8", disc(g, px, py - 14, 22, 5), g.fill(), g.beginPath(), g.arc(px - 1, py - 15, 13, PI, 0), g.fill(), (g.fillStyle = "#ffd23f"), disc(g, px + 9, py - 19, 5), g.fill(), (g.fillStyle = "#7a3aa8"), box(g, 24, -70 + 4 * sin(ph), 22, 18, 4), g.fill(), trait(g, "#7a3aa8", 3, 28, -70 + 4 * sin(ph), 35, -82, 42, -70 + 4 * sin(ph));
  else if (i === 1) g.fillStyle = "#fff8ea", disc(g, px - 4, py - 13, 13, 5, -0.2), g.fill();
  g.restore();
  if (tombe) for (let k = 0; k < 3; k++) write(g, "✦", x + 40 * s * cos(t * 5 + (k * TAU) / 3), y - 120 * s + 12 * s * sin(t * 5 + (k * TAU) / 3), { size: 26 * s, color: "#ffe36b" });
  if (aime > 0) for (let k = 0; k < 3; k++) {
    const q = (t * 0.8 + k / 3) % 1;
    g.globalAlpha = 1 - q, coeur(g, x + 66 * s + 22 * sin(q * 6 + k * 2), y - 180 * s - q * 70, 11 + 5 * q, "#ff5d8f"), (g.globalAlpha = 1);
  }
}
const coeur = (g: G, x: number, y: number, r: number, c: string) => {
  g.fillStyle = c, g.beginPath(), g.moveTo(x, y + r), g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.45), g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r), g.fill();
};
/** What one throws at them. */
export function farce(g: G, k: Coup, x: number, y: number, r: number, a = 0) {
  g.save();
  g.translate(x, y), g.rotate(a), g.scale(r / 50, r / 50), (g.lineCap = "round");
  if (k === "banane") {
    g.fillStyle = "#c98a12", g.beginPath(), g.moveTo(-38, -22), g.quadraticCurveTo(-20, 42, 40, 22), g.quadraticCurveTo(-2, 14, -22, -30), g.fill();
    g.fillStyle = "#ffd23f", g.beginPath(), g.moveTo(-36, -26), g.quadraticCurveTo(-18, 30, 40, 18), g.quadraticCurveTo(4, 6, -18, -34), g.fill();
    g.fillStyle = "#6b4a16", box(g, -34, -40, 16, 14, 4), g.fill(), disc(g, 40, 20, 5), g.fill();
  } else if (k === "cafe") {
    trait(g, "#fff8ea", 7, 24, -8, 42, -6, 40, 14, 22, 16);
    g.fillStyle = "#fff8ea", g.beginPath(), g.moveTo(-32, -18), g.lineTo(28, -18), g.quadraticCurveTo(26, 34, -2, 34), g.quadraticCurveTo(-30, 34, -32, -18), g.fill();
    g.fillStyle = "#5a2d14", disc(g, -2, -18, 29, 7), g.fill();
    for (const q of [-14, 8]) g.strokeStyle = "rgba(255,248,234,.7)", (g.lineWidth = 5), g.beginPath(), g.moveTo(q, -30), g.quadraticCurveTo(q + 9, -38, q, -46), g.stroke();
  } else coeur(g, 0, 0, 34, "#ff2f55"), (g.fillStyle = "rgba(255,255,255,.6)"), disc(g, -15, -13, 8, 5, -0.6), g.fill();
  g.restore();
}
const X0 = 250, X1 = 1370, Y = (i: number) => 372 + i * 132, ECH = (i: number) => 0.86 + i * 0.05;
/** The course, once: grass, rails, and a public that came for the snacks. */
function piste() {
  const c = document.createElement("canvas");
  c.width = 1600, c.height = 900;
  const g = c.getContext("2d")!, ciel = g.createLinearGradient(0, 0, 0, 330);
  ciel.addColorStop(0, "#2b1a5a"), ciel.addColorStop(0.6, "#a03c78"), ciel.addColorStop(1, "#ff9a5a");
  g.fillStyle = ciel, g.fillRect(0, 0, 1600, 330);
  g.fillStyle = "#ffd98a", disc(g, 1210, 214, 74), g.fill();
  g.fillStyle = "#3b1c44", box(g, 60, 128, 1480, 150, 20), g.fill();
  const gens = ["#ff85a6", "#ffb3c8", "#f2638a", "#ffd0b0", "#ff9ec0"];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) {
    const x = 96 + i * 56 + r * 24, y = 180 + r * 48;
    g.fillStyle = gens[(i * 7 + r * 3) % 5], g.fillRect(x - 4, y, 8, 46), disc(g, x, y, 15, 14), g.fill(), (g.fillStyle = "#1d0a22"), g.beginPath(), g.moveTo(x + (i % 3 ? 11 : -11), y - 3), g.lineTo(x + (i % 3 ? 26 : -26), y + 5), g.lineTo(x + (i % 3 ? 11 : -11), y + 8), g.fill(), (g.fillStyle = "#fff"), disc(g, x + (i % 3 ? 3 : -3), y - 3, 4), g.fill();
  }
  g.fillStyle = "#fff6e2", g.fillRect(0, 266, 1600, 12);
  for (let i = 0; i < 21; i++) g.fillRect(i * 80, 266, 8, 34);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? "#2f8a4e" : "#37985a", g.fillRect(0, i ? Y(i) - 100 : 292, 1600, 140);
    g.fillStyle = "rgba(255,255,255,.28)", i && g.fillRect(0, Y(i) - 102, 1600, 4);
  }
  g.fillStyle = "#2a7a46", g.fillRect(0, Y(3) + 32, 1600, 140);
  g.fillStyle = "#fff6e2", g.fillRect(0, Y(3) + 40, 1600, 12);
  for (let i = 0; i < 21; i++) g.fillRect(i * 80 + 30, Y(3) + 40, 10, 60);
  for (let r = 0; r < 34; r++) for (let q = 0; q < 3; q++) g.fillStyle = (r + q) % 2 ? INK : "#fff6e2", g.fillRect(X1 + 34 + q * 15, 292 + r * 15, 15, 15);
  for (let i = 0; i < 90; i++) g.fillStyle = "rgba(20,70,40,.35)", g.fillRect((i * 173) % 1600, 300 + ((i * 97) % 500), 3, 11);
  return c;
}
export async function tierce(j: Jeu, salle: Salle, _premier: Place, maison: Maison): Promise<Place> {
  const pts = [0, 0, 0], dt = battement(j), fond = piste();
  let l: Coureur[] = depart(), mises: number[] = [-1, -1, -1], coups = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], part = -1, vols: { k: Coup; i: number; p: Place; de: number }[] = [], mots = "", motDe = -9, couleur = "#ffe36b", manche = 0, rangs = false, gagne = [0, 0, 0], ouvert = -9, sort = -9, elan = 0;
  const crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), px = (c: Coureur) => lerp(X0, X1, min(1.09, c.x));
  const tetePlace = (g: G, p: Place, x: number, y: number, r: number, joie = 0.4) => (p === 2 ? marcelRond(g, x, y, r, j.scene.t) : tete(g, j.nom(p as Qui), x, y, r, { t: j.scene.t, joie }));
  const court_ = () => part > 0 && j.temps > part && !l.every((c) => c.arrive);
  j.tableau((g, u) => {
    const now = j.temps, d = dt(), T = j.scene.t, k = back((now - ouvert) * 1.5) * (sort > 0 ? 1 - smooth((now - sort) * 2) : 1), roule = part > 0 && now > part;
    // Thrown, then felt: a trick takes a moment to get there.
    vols = vols.filter((f) => {
      if (now - f.de < 0.42) return true;
      if (coup(l, f.k, f.i)) {
        j.sono.jouer(f.k === "banane" ? "glisse" : f.k === "cafe" ? "velours" : "coeur", { vol: 0.9 });
        if (f.k === "banane") j.sono.jouer("splatch", { apres: 0.15, vol: 0.6 });
        j.scene.eclat(px(l[f.i]) + 30, Y(f.i) - 70, f.k === "banane" ? "#ffd23f" : f.k === "cafe" ? "#fff6e2" : "#ff5d8f", 14, 320);
      }
      return false;
    });
    if (roule) court(l, d);
    salle.joueurs(g, {}, u + 2), salle.table(g);
    salle.ombre(g);
    if (k <= 0) return void (salle.verre(g, u), claque(g, mots, 800, 380, now - motDe, 140, couleur));
    g.save();
    g.translate(800, 450), g.scale(0.94 * k, 0.94 * k), g.translate(-800, -450 + 20);
    g.fillStyle = "#ffcf3f", box(g, -16, -16, 1632, 932, 34), g.fill();
    g.save(), box(g, 0, 0, 1600, 900, 24), g.clip();
    g.drawImage(fond, 0, 0);
    // A public that gets up when it is close.
    const devant = max(...l.map((c) => c.x));
    elan = lerp(elan, roule && devant > 0.72 ? 1 : 0, 1 - exp(-d * 4));
    for (let i = 0; i < 9; i++) g.fillStyle = `rgba(255,240,200,${0.5 * elan * Math.abs(sin(T * 11 + i * 2.1))})`, disc(g, 130 + i * 172, 196 + 16 * sin(i * 4.1), 12), g.fill();
    // Who has what, on the board.
    ([0, 2, 1] as Place[]).forEach((p, i) => {
      const x = 340 + i * 460;
      g.fillStyle = "rgba(20,8,24,.82)", box(g, x - 150, 26, 300, 84, 42), g.fill();
      tetePlace(g, p, x - 104, 68, 36, gagne[p] > 1 ? 1 : 0.3);
      write(g, `${pts[p]}`, x + 2, 70, { size: 62, color: "#ffe36b" });
      if (mises[p] >= 0 && (part > 0 || p === 2)) g.fillStyle = COUREURS[mises[p]].c, box(g, x + 58, 42, 66, 52, 14), g.fill(), write(g, `${mises[p] + 1}`, x + 91, 69, { size: 38, color: INK });
      if (rangs && gagne[p]) write(g, `+${gagne[p]}`, x + 2, 140, { size: 52 * back((now - motDe) * 3), color: "#7be0a6", shade: "rgba(0,0,0,.6)" });
    });
    l.forEach((c, i) => {
      const y = Y(i), x = px(c), s = ECH(i), vite = roule ? (c.arrive && c.x > 1.07 ? 0 : c.v * 26) : 0;
      if (part < 0) write(g, COUREURS[i].nom, 560 + 10 * i, y - 40, { size: 50, color: "#fff6e2", shade: "rgba(0,0,0,.45)", align: "left" });
      coureur(g, i, x, y, s, T + i * 0.7, { v: vite, glisse: c.glisse, aime: c.aime, file: c.file });
      const la = ([0, 1, 2] as Place[]).filter((p) => mises[p] === i && part > 0);
      la.forEach((p, q) => tetePlace(g, p, x - 30 - (q - (la.length - 1) / 2) * 50, y - 146 * s, 25, 0.6));
      if (c.arrive) {
        const col = ["#ffd23f", "#e4e4ee", "#e0915a", "#7a6f86"][c.arrive - 1];
        g.fillStyle = col, disc(g, x - 104, y - 66, 40), g.fill(), write(g, `${c.arrive}`, x - 104, y - 63, { size: 50, color: INK });
      }
    });
    for (const f of vols) {
      const v = (now - f.de) / 0.42, x0 = f.p === 2 ? 800 : f.p ? 1500 : 100;
      farce(g, f.k, lerp(x0, px(l[f.i]) + 40, v), lerp(f.p === 2 ? 60 : 860, Y(f.i) - 60, v) - 160 * sin(v * PI), 46, v * 7);
    }
    if (part > 0 && now < part) write(g, `${Math.ceil(part - now)}`, 800, 520, { size: 300 * (1 + 0.3 * ((part - now) % 1)), color: "#ffe36b", shade: "rgba(0,0,0,.6)" });
    if (rangs) rayons(g, 1300, 300, 300, T, "#ffe36b", 0.12);
    g.restore();
    claque(g, mots, 800, 470, now - motDe, 170, couleur, -0.05, 1.8);
    g.restore();
    salle.verre(g, u);
  });
  j.seuls = true;
  ouvert = j.temps;
  j.sono.jouer("revele");
  const noms = COUREURS.map((c) => c.nom), vue = (i: Qui) => ({ t: "tierce" as const, noms, mien: mises[i], coups: coups[i].map((x) => !!x) });
  let parle = false;
  const dit = (id: string) => {
    if (parle) return;
    parle = true;
    void j.dire(j.une(id as never), "choc", "montre").catch(() => 0).then(() => (parle = false));
  };
  const lance = (p: Place, k: number, i: number) => {
    if (!court_() || coups[p][k] || !l[i] || l[i].arrive || !COUPS[k]) return;
    coups[p][k] = 1;
    vols.push({ k: COUPS[k], i, p, de: j.temps });
    j.sono.jouer("fouet", { vol: 0.7, ...(p < 2 ? son(p as Qui) : {}) });
    if (p < 2) j.change(p as Qui, vue(p as Qui));
    if (random() < 0.6) dit(`course_${COUPS[k]}`);
  };
  j.temoin = () => ({ jeu: "tierce", manche, part, court: court_(), mises, coups, l: l.map((c) => ({ x: c.x, r: c.arrive })), pts });
  for (manche = 0; manche < 3; manche++) {
    (l = depart()), (coups = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]), (part = -1), (rangs = false), (gagne = [0, 0, 0]), (mises = [-1, -1, Math.floor(random() * 4)]), (vols = []);
    const r = await choisirMise(j, noms);
    r.forEach((x, i) => (mises[i] = x >= 0 ? x : Math.floor(random() * 4)));
    DEUX.forEach((i) => j.montre(i, vue(i)));
    j.ecoute = (i, x) => x.r === "tierce" && Number.isInteger(x.o) && Number.isInteger(x.c) && lance(i, x.c, x.o);
    part = j.temps + 3;
    for (let k = 0; k < 3; k++) j.sono.jouer("tic", { apres: k, vol: 0.9 });
    await j.attendre(3);
    j.sono.jouer("sifflet"), j.sono.jouer("sabots", { vol: 0.8 });
    dit("course_part");
    // Marcel does not cheat more than anybody: three times.
    const plan = [0, 1, 2].map((k) => ({ k, a: 0.18 + random() * 0.62 })), fin = j.temps + 50;
    let galop = j.temps + 1.4, foule = false;
    while (!l.every((c) => c.arrive) && j.temps < fin) {
      await j.attendre(0.12);
      const tri = l.map((c, i) => ({ i, x: c.x, la: !c.arrive })).filter((c) => c.la).sort((a, b) => b.x - a.x), tete_ = tri.find((c) => c.i !== mises[2]);
      for (const f of plan) if (!coups[2][f.k] && tri[0] && tri[0].x > f.a) lance(2, f.k, f.k === 1 ? mises[2] : tete_?.i ?? tri[0].i);
      if (j.temps > galop) (galop = j.temps + 1.5), j.sono.jouer("sabots", { vol: 0.45 });
      if (!foule && tri[0]?.x > 0.72) (foule = true), j.sono.jouer("applaudit", { vol: 0.5 });
      const un = l.find((c) => c.arrive === 1);
      if (un && !rangs) (rangs = true), (motDe = -9), j.sono.jouer("photo"), j.scene.fete(1200, 300, 60), crie(`${COUREURS[l.indexOf(un)].nom} !`);
    }
    l.forEach((c) => c.arrive || (c.arrive = 1 + l.filter((x) => x.arrive).length));
    j.ecoute = null;
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: `${["", "Premier !", "Deuxième", "Troisième", "Dernier…"][l[mises[i]].arrive]}` }));
    const rang = mises.map((m) => l[m].arrive);
    ([0, 1, 2] as Place[]).forEach((p) => ((gagne[p] = POINTS[rang[p]]), (pts[p] += gagne[p])));
    DEUX.forEach((i) => ((j.joie[i] = rang[i] === 1 ? 1 : rang[i] > 2 ? -0.7 : 0.3), j.signe(i, rang[i] < 3 ? "oui" : "non")));
    j.marcel.humeur = rang[2] < 3 ? "joie" : "choc";
    motDe = max(motDe, j.temps - 1.2);
    j.sono.jouer(rang[0] === 1 || rang[1] === 1 ? "gagne" : "bon");
    await j.jusqua(() => !parle, 4);
    await j.dire(j.une("course_arrive"), "joie", "applaudit");
    // The one whose bird came in last pays for the grain.
    const pire = max(...rang), perd = ([0, 1, 2] as Place[]).filter((p) => rang[p] === pire);
    if (perd.length < 3 && j.mode !== "nuage" && manche < 2) for (const p of perd) await (p === 2 ? maison.marcel(1) : maison.sert(p as Qui, 1, false));
  }
  sort = j.temps;
  await j.attendre(0.6);
  // A tie: the last race decides, then luck.
  const haut = max(...pts), ex = ([0, 1, 2] as Place[]).filter((p) => pts[p] === haut), mieux = max(...ex.map((p) => gagne[p]));
  return pick(ex.filter((p) => gagne[p] === mieux));
}
/** Two secret bets, and all the time one needs to look at their knees. */
async function choisirMise(j: Jeu, noms: string[]): Promise<[number, number]> {
  const got: [number, number] = [-1, -1];
  j.fait = [false, false];
  j.tous({ t: "tierce", noms, mien: -1, coups: [] });
  j.ecoute = (i, r) => {
    if (r.r !== "tierce" || r.c !== -1 || got[i] >= 0 || !noms[r.o]) return;
    (got[i] = r.o), (j.fait[i] = true);
    j.change(i, { mien: r.o });
    j.sono.jouer("pop", son(i));
  };
  j.compte(25);
  await j.jusqua(() => got[0] >= 0 && got[1] >= 0, 25);
  j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  await j.attendre(0.3);
  return got;
}
