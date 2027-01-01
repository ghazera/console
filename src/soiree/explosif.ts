// « La bombe »: one has it under the eyes, the other one only has the newspaper. The wall shows its back.
import { bombeNue, fond, MODELES, type Etat, type Modele } from "./bombes";
import { agit, BOUTONS, chemin, COTE, engin, horloge, MALICES, PLACES, PLEIN, RUBRIQUES, SONDES, type Engin, type Genre, type Geste, type Malice, type Piege } from "./engin";
import { keep, kept } from "./fil";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { autre, CX, pastille, regardezLeMur, type Manche } from "./outils";
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, TEXTE, write, type G } from "./pinceau";
import { glyphe, segments, TEINTES } from "./rebus";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { NOMS, plan } from "./trognes";

const BX = CX, BY = 350;
/** What makes it worse tonight, and what to do about it. */
const PIRE: Record<Malice, [string, string]> = {
  gaz: ["Elle gonfle", "Lâchez la pression, souvent."],
  jus: ["Elle se charge", "Tenez le doigt pour la décharger."],
  sonde: ["Elle pose des questions", "Répondez, et répondez bien."],
  noir: ["Elle coupe la lumière", "Promenez le doigt pour y voir."],
  bougeotte: ["Elle a la bougeotte", "Elle change de face toute seule."],
  fond: ["Elle a un double fond", "Tout n’est pas montré."],
};
interface Vu {
  T: number;
  e: Engin;
  m: Modele;
  malice: Malice | null;
  /** How many modules are to be seen. */
  la: number;
  s: number;
  u: number;
  /** 0 calm, 1 the last second. */
  stress: number;
  fautes: number;
  /** 0..1, or nothing to watch. */
  gaz: number | null;
  /** When it was opened, when it began to swell for good. */
  ouvre: number | null;
  mort: number | null;
  bip: number;
  mal: number;
  bon: number[];
  /** When the drawer opened. */
  tiroir: number;
  /** What was just done, for those who watch. */
  dit: [string, string, number] | null;
}
/** What wants something, on its side. */
function flanc(g: G, v: Vu) {
  const { T } = v, u = v.gaz ?? 0, chaud = u > 0.72, x = 432, y = 10 + 3 * sin(T * 5);
  if (v.malice === "gaz") {
    const r = 44 + 52 * u;
    (g.strokeStyle = "#33422a"), (g.lineWidth = 17), g.beginPath(), g.moveTo(215, 60), g.bezierCurveTo(300, 90, 360, 60, x, y + 16), g.stroke();
    (g.fillStyle = chaud ? "#ff8b3d" : "#8fc93a"), disc(g, x + r * 0.5 + (chaud ? 3 * sin(T * 58) : 0), y, r * (1 + 0.04 * sin(T * 9) * u), r * (0.94 - 0.03 * sin(T * 9) * u)), g.fill(), (g.fillStyle = "rgba(255,255,255,.4)"), disc(g, x + r * 0.16, y - r * 0.4, r * 0.24, r * 0.13, -0.6), g.fill();
    write(g, chaud ? "Pfff !" : "gaz", x + r * 0.5, y + 3, { size: chaud ? 36 : 28, color: "#1f2b0c" });
  }
  if (v.malice === "jus") {
    // A coil that hums, and arcs that look for somewhere to go.
    (g.fillStyle = "#2b3a52"), box(g, x - 34, 70, 120, 60, 12), g.fill(), (g.fillStyle = "#c97a35");
    for (let i = 0; i < 7; i++) box(g, x + 4 - i * 1.5, 56 - i * 17, 44 + i * 3, 12, 6), g.fill();
    (g.fillStyle = chaud ? "#ff5a4a" : "#dfe6f0"), disc(g, x + 26, -76, 44, 26), g.fill(), (g.fillStyle = "rgba(255,255,255,.6)"), disc(g, x + 12, -86, 15, 5), g.fill();
    (g.strokeStyle = chaud ? "#ffd0c0" : "#a8dcff"), (g.lineWidth = 3 + 4 * u), (g.lineJoin = "round");
    for (let k = 0; k < floor(1 + u * 5); k++) {
      const a = -PI * 0.95 + ((floor(T * 13) * 0.37 + k * 0.61) % 1) * PI * 0.9, l = 50 + 120 * u;
      g.beginPath(), g.moveTo(x + 26 + cos(a) * 40, -76 + sin(a) * 24);
      for (let i = 1; i < 5; i++) g.lineTo(x + 26 + cos(a) * (40 + (l * i) / 4) + 15 * sin(floor(T * 24) * 3 + i * 5 + k), -76 + sin(a) * (24 + (l * i) / 4) + 15 * cos(floor(T * 24) * 2 + i * 3 + k));
      g.stroke();
    }
  }
  if (v.malice === "sonde") {
    const q = v.gaz !== null;
    (g.strokeStyle = "#59606e"), (g.lineWidth = 9), g.beginPath(), g.moveTo(240, 60), g.quadraticCurveTo(320, 110, x, 60), g.stroke(), (g.fillStyle = "#d9d2bf"), box(g, x - 46, -62 + (q ? 3 * sin(T * 40) * u : 0), 164, 132, 18), g.fill(), (g.fillStyle = "#0f2413"), box(g, x - 32, -48, 136, 92, 14), g.fill();
    write(g, q ? "?" : "…", x + 36, 0, { size: q ? 84 + 10 * sin(T * 8) : 60, color: chaud ? "#ff6a5c" : "#9dff8a" });
  }
}
function dessine(g: G, v: Vu) {
  const { T, stress, e, m } = v, on = clamp(1 - (T - v.bip) * 5), mal = clamp(1 - (T - v.mal) * 1.6), mort = v.ouvre !== null, u = v.gaz ?? 0, enfle = v.mort === null ? 0 : (T - v.mort) ** 2, gros = (v.malice === "gaz" ? u * 0.05 : 0) + enfle * 0.32;
  const saut = v.malice === "bougeotte" && !mort ? max(0, sin(((T % 7) - 6) * PI)) : 0, tir = clamp((T - v.tiroir) * 2.4);
  g.save();
  g.translate(BX + mal * 14 * sin(T * 74) + enfle * 9 * sin(T * 90), BY + mal * 9 * cos(T * 61) + 5 * sin(T * 1.7) - saut * 42);
  g.rotate(0.012 * sin(T * 1.3) + mal * 0.03 * sin(T * 50) + u ** 4 * 0.012 * sin(T * 47) + saut * 0.07 * sin(T * 9) + enfle * 0.04 * sin(T * 70));
  g.scale(1 + gros + on * 0.012 * (1 + stress), 1 + gros * 1.3 + on * 0.012 * (1 + stress));
  if (v.malice) flanc(g, v);
  const etat: Etat = { T, stress, on, fait: e.fait.slice(0, v.la), bon: v.bon, u: v.u, ouvre: mort ? T - v.ouvre! : null, mal };
  bombeNue(g, m, etat);
  // The clock.
  const hot = v.s < 30, ink = mort ? "#3df0a4" : hot ? "#ff3b4e" : "#ffb52e", [hx, hy, hh] = m.heure;
  if (!mort || (T - v.ouvre!) % 0.7 < 0.45) segments(g, horloge(v.s), hx, hy, hh, ink, "rgba(255,255,255,.05)"), (g.globalAlpha = 0.12 + 0.18 * on), (g.fillStyle = ink), disc(g, hx, hy, hh * 1.7, hh * 0.5), g.fill(), (g.globalAlpha = 1);
  // One lamp for each thing to solve.
  const [lx, ly, lw] = m.lampes, pas = min(134, lw / v.la);
  e.modules.slice(0, v.la).forEach((mod, i) => {
    const neuf = i === v.la - 1 && T - v.tiroir < 1 ? back(tir) : 1, x = lx + (i - (v.la - 1) / 2) * pas, ok = e.fait[i], w = clamp((T - (v.bon[i] ?? -9)) * 2.2), r = 12 + (ok ? 16 * (1 - w) : 0);
    g.save(), g.translate(x, ly), g.scale(neuf, neuf), (g.fillStyle = m.plaque), box(g, -pas / 2 + 4, -36, pas - 8, 72, 14), g.fill(), (g.strokeStyle = "rgba(255,255,255,.28)"), (g.lineWidth = 2), g.stroke();
    (g.fillStyle = ok ? "#22e08f" : "#ff2f48"), (g.globalAlpha = 0.28), disc(g, 0, -13, r * 1.9), g.fill(), (g.globalAlpha = 1), disc(g, 0, -13, r), g.fill(), (g.fillStyle = "rgba(255,255,255,.55)"), disc(g, -r * 0.3, -13 - r * 0.35, r * 0.26), g.fill();
    write(g, NOMS[mod.k], 0, 20, { size: pas < 115 ? 20 : 23, family: TEXTE, weight: 750, color: "#ffe3c2" });
    // Solved: a ring goes, and sparks.
    if (ok && w < 1) {
      (g.strokeStyle = `rgba(120,255,190,${1 - w})`), (g.lineWidth = 8 * (1 - w)), disc(g, 0, -13, 20 + 130 * w), g.stroke(), (g.fillStyle = "#c8ffe4");
      for (let q = 0; q < 10; q++) disc(g, cos(q * 0.63) * 130 * w, -13 + sin(q * 0.63) * 90 * w + 60 * w * w, 5 * (1 - w)), g.fill();
    }
    g.restore();
  });
  // Mistakes.
  for (let i = 0; i < 3; i++) {
    const x = -470, y = -100 + i * 92, bad = i < v.fautes, k = bad && i === v.fautes - 1 ? 1 + mal * 0.7 : 1;
    (g.fillStyle = "rgba(0,0,0,.45)"), disc(g, x, y, 39 * k), g.fill(), (g.strokeStyle = bad ? "#ff2f48" : "rgba(255,255,255,.25)"), (g.lineWidth = (bad ? 13 : 7) * k), (g.lineCap = "round"), g.beginPath();
    for (const s of [-1, 1]) g.moveTo(x - 15 * k, y - s * 15 * k), g.lineTo(x + 15 * k, y + s * 15 * k);
    g.stroke();
  }
  // It was a joke.
  if (mort) {
    const w0 = T - v.ouvre!, k = back((w0 - 0.9) * 2.6), [ax, ay, dit] = m.mat, h = 92 * k, w = (dit.length > 9 ? 330 : 250) * k;
    if (w0 > 0.9) {
      const y0 = ay - h;
      (g.strokeStyle = "#c98a1c"), (g.lineWidth = 11), g.beginPath(), g.moveTo(ax, ay), g.lineTo(ax, y0), g.stroke(), (g.fillStyle = "#fff6e2"), g.beginPath();
      for (let i = 0; i <= 10; i++) g.lineTo(ax + (i / 10) * w, y0 + 9 * sin(i * 0.8 - T * 7) * (i / 10));
      for (let i = 10; i >= 0; i--) g.lineTo(ax + (i / 10) * w, y0 + 92 * k + 9 * sin(i * 0.8 - T * 7) * (i / 10));
      g.fill(), g.save(), g.translate(ax + w * 0.52, y0 + 48 * k + 4 * sin(4 - T * 7)), g.rotate(0.05 * sin(T * 7 + 2)), write(g, dit, 0, 0, { w: w * 0.9, rows: 1, size: max(1, 56 * k), color: "#ff3b4e" }), g.restore();
    }
  }
  g.restore();
  if (v.dit && T - v.dit[2] < 2.2) {
    const d = T - v.dit[2], k = back(d * 5) * (1 - clamp((d - 1.9) * 4));
    if (k > 0) g.save(), g.translate(BX, 590), g.scale(k, k), pastille(g, v.dit[0], 0, 0, v.dit[1], "#1e1624", 36), g.restore();
  }
}
/** The light that turns, and the blood that beats. */
function danger(g: G, T: number, stress: number, on: number) {
  g.save();
  for (const k of [0, PI]) {
    const a = T * (1.9 + stress * 2.2) + k, face = sin(a);
    if (face < 0) continue;
    const x = BX + cos(a) * 1500, w = 330 * face + 60, l = g.createRadialGradient(BX, BY - 190, 20, BX, BY - 190, 1100);
    l.addColorStop(0, `rgba(255,50,70,${(0.22 + 0.4 * stress) * face})`);
    l.addColorStop(1, "rgba(255,50,70,0)");
    g.fillStyle = l;
    g.beginPath();
    g.moveTo(BX, BY - 190);
    g.lineTo(x - w, BY + 700);
    g.lineTo(x + w, BY + 700);
    g.lineTo(x + w * 2, BY - 500);
    g.fill();
  }
  if (stress > 0.35) {
    const v = g.createRadialGradient(800, 430, 420, 800, 430, 1000);
    v.addColorStop(0, "rgba(255,20,50,0)");
    v.addColorStop(1, `rgba(255,20,50,${(stress - 0.35) * (0.25 + 0.75 * on)})`);
    g.fillStyle = v;
    g.fillRect(0, 0, 1600, 900);
  }
  g.restore();
}
/** Who has what; and words that travel between them. */
function voix(g: G, j: Jeu, T: number, qui: Qui, stress: number) {
  DEUX.forEach((i) => {
    const x = CX + (i === qui ? -300 : 300), y = 676;
    tete(g, j.nom(i), x, y, 56, { t: j.scene.t, joie: 0.3 - stress * 1.3 });
    write(g, i === qui ? "a la bombe" : "a le journal", x, y + 84, { size: 32, color: i === qui ? "#ff9a3d" : "#f4ead2", shade: "rgba(0,0,0,.4)" });
  });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const u = (T * 0.34 + i / 9) % 1, x = CX + s * lerp(-215, 215, u), y = 676 + s * 13 + 9 * sin(u * 26 + T * 3 * s) * sin(u * PI);
    g.globalAlpha = 0.75 * sin(u * PI);
    g.fillStyle = s > 0 ? "#ff9a3d" : "#f4ead2";
    disc(g, x, y, 5.5);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** What should have been done: one learns, or one argues. */
function corrige(g: G, e: Engin, m: number, y: number) {
  const mod = e.modules[m], cle = e.cles[m];
  write(g, NOMS[mod.k], -250, y, { size: 36, color: "#ff9a3d" });
  const dit = (t: string) => write(g, t, 70, y, { w: 460, size: 34, rows: 2, family: TEXTE, weight: 650, color: "#fff6e2" }), ronds = (l: readonly string[], n?: (i: number) => string) => l.forEach((c, i) => {
    const x = 70 + (i - (l.length - 1) / 2) * 84;
    (g.fillStyle = TEINTES[c as "rouge"]), disc(g, x, y, 28), g.fill(), n && write(g, n(i), x, y + 1, { size: 32, color: "#1e1624" });
  });
  if (mod.k === "fils" && cle.k === "fils") mod.fils.forEach((c, i) => {
    const p = 390 / mod.fils.length, x = 70 + (i - (mod.fils.length - 1) / 2) * p;
    (g.fillStyle = TEINTES[c]), box(g, x - p * 0.4, y - 9, p * 0.8, 18, 9), g.fill();
    if (i === cle.i) (g.strokeStyle = "#fff6e2"), (g.lineWidth = 5), disc(g, x, y, p * 0.53, 27), g.stroke();
  });
  else if (cle.k === "signes") cle.ordre.forEach((s, i) => glyphe(g, s, -70 + i * 92, y, 31, "#fff6e2"));
  else if (cle.k === "bouton") dit(cle.long ? "tenir, et lâcher au bon chiffre" : "un petit coup sec");
  else if (cle.k === "radio") dit(`station ${cle.station}`);
  else if (mod.k === "mots" && cle.k === "mots") dit(`${mod.ecran}  →  ${mod.touches[cle.bons[mod.etape]]}`);
  else if (mod.k === "chorale" && cle.k === "chorale") ronds(mod.suite.map((c) => cle.vers[c]));
  else if (cle.k === "memoire" && mod.k === "memoire") dit(`${PLACES[cle.etapes[mod.etape].bon]}, le ${mod.touches[cle.etapes[mod.etape].bon]}`);
  else if (cle.k === "code") dit(cle.mot);
  else if (cle.k === "coffre") dit(cle.combinaison.join("  ·  "));
  else if (mod.k === "suspect" && cle.k === "suspect") dit(`${mod.noms[cle.i]}, évidemment`);
  else if (cle.k === "fioles") ronds(cle.recette.map(([c]) => c), (i) => String(cle.recette[i][1]));
  else if (cle.k === "etoiles") {
    const at = (p: number) => [32 + (p % 4) * 26, y - 39 + (p >> 2) * 26] as const;
    (g.strokeStyle = "#ffd23f"), (g.lineWidth = 6), (g.lineCap = g.lineJoin = "round"), g.beginPath(), cle.chemin.forEach((p) => g.lineTo(...at(p))), g.stroke(), (g.fillStyle = "#fff6e2"), cle.chemin.forEach((p) => (disc(g, ...at(p), 6), g.fill()));
  } else if (mod.k === "marais" && cle.k === "marais") {
    const s = 98, x0 = 21, c = s / COTE;
    plan(g, x0, y - s / 2, s, mod.reperes, cle.murs, "#fff6e2", "#8fd14f");
    let p = mod.moi;
    (g.strokeStyle = "#ff8fb3"), (g.lineWidth = 5), g.beginPath(), g.moveTo(x0 + ((p % COTE) + 0.5) * c, y - s / 2 + (floor(p / COTE) + 0.5) * c);
    for (const d of chemin(cle.murs, mod.moi, mod.but)) (p += [-COTE, 1, COTE, -1][d]), g.lineTo(x0 + ((p % COTE) + 0.5) * c, y - s / 2 + (floor(p / COTE) + 0.5) * c);
    g.stroke();
  }
}
const exp2 = (x: number) => Math.exp(-x * 2);
async function boum(j: Jeu, v: Vu) {
  const { e, m } = v, { mot, tons } = m.boum;
  j.sono.musique(null, true);
  j.tous({ t: "mur", mot: "Oh non…" });
  v.mort = j.temps, (v.s = 0);
  j.sono.jouer("biiip");
  await j.attendre(0.95);
  const l = Array.from({ length: 30 }, (_, i) => ({ a: random() * TAU, v: 120 + random() * 520, r: 50 + random() * 90, c: i % 3 ? "#2c232c" : "#4a3b42", f: i % 5 === 0 })), taches = Array.from({ length: 11 }, () => ({ x: 480 + random() * 1080, y: 60 + random() * 640, r: 26 + random() * 60, c: pick(tons), t: 0.12 + random() * 0.5, a: random() * TAU }));
  // The thing itself, in twelve pieces.
  const bouts = Array.from({ length: 12 }, (_, i) => ({ x: i % 4, y: floor(i / 4), vx: ((i % 4) - 1.5) * 300 + (random() - 0.5) * 260, vy: -520 - random() * 520 + floor(i / 4) * 130, w: (random() - 0.5) * 13 })), image = fond(m);
  j.sono.jouer("kaboum"), j.sono.jouer("splatch", { apres: 0.35, vol: 0.7 }), j.sono.jouer("ecroule", { apres: 0.6, vol: 0.5 });
  if (m.id === "canard") j.sono.jouer("pet_canard", { apres: 0.1 });
  j.scene.secousse = 1.7;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  j.marcel.suie = 1;
  j.marcel.humeur = "choc";
  j.joie = [-1, -1];
  DEUX.forEach((i) => j.signe(i, "non"));
  for (const c of tons) j.scene.eclat(BX, BY, c, 26, 900);
  j.tous({ t: "mur", mot });
  const rate = e.fait.flatMap((f, i) => (f ? [] : [i])).slice(0, 4);
  j.tableau((g, u) => {
    const out = 1 - exp2(u * 1.7);
    if (u < 0.9) (g.strokeStyle = `rgba(255,240,200,${1 - u / 0.9})`), (g.lineWidth = 60 * (1 - u / 0.9) + 2), disc(g, BX, BY, 1500 * out), g.stroke();
    // What sticks to the wall, and runs down it.
    for (const t of taches) {
      const k = back((u - t.t) * 5);
      if (k <= 0) continue;
      (g.fillStyle = t.c), (g.globalAlpha = 0.85), disc(g, t.x, t.y, t.r * k, t.r * 0.86 * k), g.fill();
      for (let q = 0; q < 6; q++) disc(g, t.x + cos(t.a + q) * t.r * 1.2 * k, t.y + sin(t.a + q) * t.r * 1.1 * k, t.r * (0.12 + 0.05 * (q % 3)) * k), g.fill();
      const d = min(120, (u - t.t) * 26 * (1 + (t.r % 7) / 5));
      box(g, t.x - 6, t.y, 12, t.r * 0.8 + d, 6), g.fill();
    }
    g.globalAlpha = 1;
    for (const p of l) {
      const life = p.f ? 0.8 : 3.4, k = clamp(1 - u / life);
      if (!k) continue;
      (g.globalAlpha = (p.f ? 1 : 0.62) * k), (g.fillStyle = p.f ? (u < 0.3 ? "#fff3b0" : "#ff9f1c") : p.c), disc(g, BX + cos(p.a) * p.v * out, BY + sin(p.a) * p.v * 0.7 * out - u * 46, p.r * (0.7 + out * 1.3)), g.fill();
    }
    g.globalAlpha = 1;
    if (u < 2.4) for (const b of bouts) {
      const x = BX - 300 + b.x * 200 + b.vx * u, y = BY - 200 + b.y * 200 + b.vy * u + 900 * u * u;
      if (y > 1050) continue;
      g.save(), g.translate(x, y), g.rotate(b.w * u), g.drawImage(image, b.x * 300, b.y * 300, 300, 300, -88, -88, 176, 176), g.restore();
    }
    carte(g, CX, 390, 700, 120 + rate.length * 108, (u - 1.5) * 0.9, "#1e1624", () => {
      const top = -(rate.length * 108) / 2;
      write(g, "Il fallait…", 0, top - 8, { size: 48, color: "#ffcf33" });
      rate.forEach((q, i) => corrige(g, e, q, top + 78 + i * 108));
    }, -0.015);
    if (u < 1.6) write(g, mot, CX, 380, { size: 230 * back(u * 4), w: 1050, rows: 1, color: "#fff6e2", shade: "rgba(60,10,0,.6)" });
    if (u < 0.5) (g.fillStyle = `rgba(255,255,255,${(1 - u / 0.5) ** 1.5})`), g.fillRect(-100, -100, 1800, 1100);
  });
  await j.attendre(1.9);
  await j.dire(j.une("saute"), "doute");
  await j.attendre(2.6);
}
/** Hooks go by on a rail, each with something that ticks: one of them stops here. */
async function tirage(j: Jeu, m: number, malice: Malice | null, qui: Qui) {
  const N = MODELES.length, tours = 2 * N, D = 3.1, pas = 430, calme = { stress: 0, on: 0, fait: [false, false, false], bon: [], u: 1, ouvre: null, mal: 0 };
  let dernier = -1;
  const ou = (u: number) => tours * (1 - (1 - clamp(u / D)) ** 2.6);
  let pire = Infinity;
  j.sono.jouer("roule", { vol: 0.5 });
  j.tableau((g, u) => {
    const p = ou(u), arret = clamp((u - D) * 2.4), cran = floor(p + 0.5), T = j.temps;
    if (cran !== dernier) (dernier = cran), j.sono.jouer("cran", { vol: 0.35 + 0.4 * clamp(u / D), rate: 0.9 + 0.3 * clamp(u / D) });
    danger(g, T, 0.25 * arret, 0);
    write(g, u < D ? "Tirage au sort" : MODELES[m].nom, CX, 104, { size: u < D ? 64 : 64 + 30 * back((u - D) * 4), color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    g.save(), g.beginPath(), g.rect(CX - 540, 130, 1080, 470), g.clip();
    (g.fillStyle = "#59606e"), g.fillRect(CX - 540, 162, 1080, 13), (g.fillStyle = "rgba(255,255,255,.3)"), g.fillRect(CX - 540, 162, 1080, 3);
    for (let i = -2; i <= 2; i++) {
      // It ends on the one that was drawn.
      const n = cran + i, d = n - p, q = (((m - tours + n) % N) + N) % N, x = CX + d * pas, k = (0.5 - 0.17 * min(1.4, abs(d))) * (1 + 0.32 * arret * (n === tours ? 1 : 0)), bal = 0.13 * sin(T * 4.2 + n) * (1 - arret * 0.7) + (u < D ? -0.12 * (1 - clamp(u / D)) : 0);
      if (k <= 0.05 || (arret > 0.9 && n !== tours && abs(d) > 1.2)) continue;
      g.save(), (g.globalAlpha = n === tours ? 1 : 1 - 0.75 * arret), g.translate(x, 168), g.rotate(bal), (g.strokeStyle = "#c9ced8"), (g.lineWidth = 6), g.beginPath(), g.moveTo(0, 0), g.lineTo(0, 96), g.stroke(), (g.fillStyle = "#8894a8"), disc(g, 0, 0, 13), g.fill(), g.translate(0, 96 + 296 * k), g.scale(k, k), bombeNue(g, MODELES[q], { ...calme, T }), g.restore();
    }
    g.restore();
    if (malice && j.temps > pire) {
      const k = back((j.temps - pire) * 3.2), [a, b] = PIRE[malice];
      if (k > 0) g.save(), g.translate(CX, 668), g.rotate(-0.02), g.scale(k, k), (g.fillStyle = "#1e1624"), box(g, -370, -62, 740, 124, 26), g.fill(), (g.strokeStyle = "#ff4358"), (g.lineWidth = 6), g.stroke(), write(g, a, 0, -20, { size: 48, w: 690, rows: 1, color: "#ff6a78" }), write(g, b, 0, 31, { size: 30, w: 690, rows: 1, family: TEXTE, weight: 650, color: "#fff6e2" }), g.restore();
    }
  });
  j.montre(qui, { t: "mur", mot: "À vous la bombe. Laquelle ?" });
  j.montre(autre(qui), { t: "mur", mot: "À vous le journal." });
  void j.dire(j.une("bombe_tire"), "fier", "montre").catch(() => 0);
  await j.attendre(D);
  j.sono.jouer("bing"), (j.scene.secousse = 0.35);
  await j.attendre(0.25);
  await j.dire(j.une(`bombe_${MODELES[m].id}` as Occasion), "choc");
  if (malice) {
    (pire = j.temps), j.sono.jouer("alarme", { vol: 0.4 });
    await j.attendre(0.5);
    await j.dire(j.une(`bombe_${malice}` as Occasion), "doute");
    await j.attendre(0.9);
  }
  await j.attendre(0.4);
}
async function une(j: Jeu, e: Engin, modele: number, malice: Malice | null, qui: Qui, S: number): Promise<{ ok: boolean; reste: number }> {
  const lit = autre(qui), pression = malice === "gaz" || malice === "jus", sonde = malice === "sonde", v: Vu = { T: 0, e, m: MODELES[modele], malice, la: e.modules.length - (malice === "fond" ? 1 : 0), s: S, u: 1, stress: 0, fautes: 0, gaz: pression ? 0 : null, ouvre: null, mort: null, bip: -9, mal: -9, bon: [], tiroir: -9, dit: null };
  let fin: boolean | null = null, court = false, prochain = 0, plein = sonde ? 14 : 24, gaz = 0, question: number | null = null, presse = false, la = true, pose = j.temps;
  const questions = shuffle(SONDES.map((_, i) => i)), ennui = (): Piege | undefined => {
    const t: [number, number] = [max(0, plein - (j.temps - gaz)), plein];
    return pression ? { k: malice as "gaz" | "jus", t } : sonde ? { k: "sonde", q: question === null ? null : SONDES[question][0], t } : undefined;
  };
  // What is under the drawer is not sent: a curious telephone would find it.
  const etat = () => {
    const piege = ennui();
    return { modele, malice, boite: e.boite, modules: e.modules.slice(0, v.la), fait: e.fait.slice(0, v.la), fautes: v.fautes, reste: j.reste, ...(piege ? { piege } : {}) };
  };
  const envoie = () => (j.change(qui, etat()), j.change(lit, { reste: j.reste, faits: e.modules.flatMap((m, i) => (e.fait[i] ? [m.k] : [])) }));
  const dit = (t: string, c: string) => (v.dit = [t, c, j.temps]);
  const faute = (t = "Raté") => {
    dit(`${t}, moins dix secondes`, "#ff6a78");
    if (fin !== null) return;
    v.fautes++;
    v.mal = j.temps;
    j.sono.jouer("alarme");
    j.signe(qui, "non");
    j.scene.secousse = max(j.scene.secousse, 0.6);
    j.joie = [-0.8, -0.8];
    if (j.chrono) j.chrono.fin -= 10;
    if (v.fautes > 2) fin = false;
    else if (random() < 0.6) void j.dire(j.une("faute"), "choc").catch(() => 0);
  };
  j.temoin = () => ({ dit: v.dit && v.dit[0], gaz: v.gaz, fautes: v.fautes });
  j.marcel.regard = { x: 700, y: -300 };
  j.tableau((g) => {
    const T = j.temps, left = court ? j.reste : v.s, dt = T - v.T;
    v.T = T;
    if (court && fin === null) {
      v.s = Math.ceil(left);
      v.u = clamp(left / S);
      v.stress = lerp(v.stress, clamp(1 - left / S) ** 2 * 0.6 + clamp(1 - left / 30) * 0.4, clamp(dt * 2));
      if (pression) {
        v.gaz = clamp((T - gaz) / plein);
        if (v.gaz >= 1) (gaz = T), faute(malice === "gaz" ? "Trop de pression" : "Trop chargée"), envoie();
      }
      if (sonde) {
        v.gaz = question === null ? null : clamp((T - gaz) / plein);
        if (T - gaz >= plein) {
          const tard = question !== null;
          // It thinks, it asks, it does not like to wait.
          (question = tard ? null : questions.push(questions.shift()!) && questions[questions.length - 1]), (gaz = T), (plein = tard ? 11 + random() * 6 : 11), (v.gaz = null);
          if (tard) faute("Elle attendait une réponse");
          else j.sono.jouer("sonnerie", { vol: 0.4, pan: 0.4 });
          envoie();
        }
      }
      if (T >= prochain) {
        // Faster, higher: nothing new, but it works.
        prochain = T + (left < 10 ? 0.25 : left < 30 ? 0.5 : 1);
        v.bip = T;
        j.sono.jouer("bip", { vol: 0.3 + 0.35 * v.stress, rate: left < 10 ? 1.25 : left < 30 ? 1.1 : 1 });
      }
      if (left < 31 && !presse) (presse = true), j.sono.presse(1.14), void j.dire(j.une("presse"), "choc").catch(() => 0);
      // A phone that comes back must know where the gas is.
      if (j.tels[qui].la !== la && (la = j.tels[qui].la)) envoie();
    }
    danger(g, T, v.ouvre === null ? v.stress : 0, clamp(1 - (T - v.bip) * 4));
    const u = T - pose, chute = u < 0.55 ? 1 - (u / 0.55) ** 2 : abs(sin((u - 0.55) * 7)) * 0.05 * max(0, 1 - (u - 0.55) * 1.6);
    g.save();
    g.translate(0, -chute * 720);
    dessine(g, v);
    g.restore();
    if (v.ouvre === null) voix(g, j, T, qui, v.stress);
  });
  j.sono.jouer("boum", { apres: 0.5, vol: 0.6 });
  j.montre(qui, { t: "mur", mot: "Tu as la bombe. Décris tout !" });
  j.montre(lit, { t: "mur", mot: "Tu as le journal. Cherche, explique !" });
  await j.attendre(0.55);
  j.scene.secousse = 0.5;
  // He knows about parcels.
  j.scene.place = { x: 175, y: 838, k: 0.84 };
  j.marcel.humeur = "doute";
  await j.attendre(2.2);
  j.sono.musique("bombe");
  j.compte(S, true);
  court = true;
  gaz = j.temps;
  j.montre(qui, { t: "bombe", ...etat() });
  j.montre(lit, { t: "journal", journal: e.journal, modele, faits: [], reste: j.reste });
  j.ecoute = (i, r) => {
    if (i !== qui || r.r !== "bombe" || fin !== null) return;
    const vu = typeof r.v === "number" && Number.isFinite(r.v) ? Math.floor(r.v) : 0;
    if (r.a === "purge") {
      if (sonde) {
        if (question === null) return;
        const juste = SONDES[question][1] === !!vu;
        (question = null), (gaz = j.temps), (plein = 12 + random() * 7), (v.gaz = null);
        if (juste) j.sono.jouer("bing", { vol: 0.6 }), dit("Elle est contente", "#9dff8a");
        else faute("Mauvaise réponse");
        return fin === null ? envoie() : undefined;
      }
      // Too early, there is nothing to let out.
      if (!pression || (v.gaz ?? 0) < 0.35) return;
      gaz = j.temps;
      plein = max(13, plein - 2);
      if (malice === "gaz") j.sono.jouer("cloque", { pan: 0.4 }), j.scene.vent.souffle(BX + 430, BY, 1, 12, 1.2);
      else j.sono.jouer("gresille", { pan: 0.4 }), j.scene.eclat(BX + 440, BY - 70, "#a8dcff", 18, 420);
      return envoie();
    }
    if (r.m >= v.la) return;
    // What the clock was showing over there, if it is believable.
    const now = Math.ceil(j.reste), tenu = typeof r.d === "number" ? clamp(r.d, 0, 999) : 0, x = agit(e, r.m, r.a, r.a === "lache" && abs(vu - now) > 2 ? now : vu, tenu);
    if (x === "rien") return;
    if (r.a === "coupe") j.sono.jouer("coupe");
    const mod = e.modules[r.m], fait = raconte(e, r.m, r.a, vu);
    if (x === "faute") faute(fait);
    else if (x === "fait") {
      v.bon[r.m] = j.temps;
      j.sono.jouer("bon", { vol: 0.8 });
      j.signe(qui, "oui");
      j.joie = [0.9, 0.9];
      dit(`${NOMS[mod.k]} : réglé`, "#22e08f");
      if (e.fait.every(Boolean)) fin = true;
      else if (e.fait.slice(0, v.la).every(Boolean)) {
        // One breathes too soon.
        (v.la = e.modules.length), (v.tiroir = j.temps), j.sono.jouer("trappe", { apres: 0.1 }), j.sono.jouer("grince", { vol: 0.6 }), (j.scene.secousse = 0.5), dit("Double fond ! Il en restait une", "#ffcf33"), void j.dire(j.une("bombe_tiroir"), "choc").catch(() => 0);
        if (j.chrono) j.chrono.fin += 25;
      }
    } else j.sono.jouer("pop", { vol: 0.5 });
    if (fin === null) envoie();
  };
  await j.jusqua(() => fin !== null || j.reste <= 0);
  const reste = j.reste, ok = fin === true;
  fin ??= false;
  j.ecoute = null;
  j.compte(null);
  j.sono.tais();
  if (!ok) return await boum(j, v), { ok, reste: 0 };
  // Nobody breathes.
  j.sono.musique(null, true);
  j.sono.jouer("desarme");
  if (v.m.id === "grille") j.sono.jouer("grille_pain", { apres: 0.3 });
  if (v.m.id === "canard") j.sono.jouer("pet_canard", { apres: 1.2 });
  v.ouvre = j.temps;
  regardezLeMur(j, "…");
  await j.attendre(1.7);
  // The flag is out.
  j.sono.jouer("pet_timide");
  j.scene.fete(BX, 180, 100);
  j.sono.jouer("applaudit", { vol: 0.7, apres: 0.3 });
  j.sono.jouer("revele", { vol: 0.6, apres: 0.2 });
  j.joie = [1, 1];
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  regardezLeMur(j, "Désamorcée !");
  await j.attendre(0.7);
  await j.dire(j.une("desamorce"), "choc");
  await j.attendre(0.6);
  return { ok, reste };
}
/** For those who watch: what the finger has just done. */
function raconte(e: Engin, m: number, a: Geste | "purge", n: number): string {
  const x = e.modules[m];
  if (!x) return "Raté";
  if (x.k === "fils") return `Fil ${x.fils[n]} coupé`;
  if (x.k === "bouton") return "Bouton lâché trop tôt, ou trop tard";
  if (x.k === "radio") return `Pas la station ${n}`;
  if (x.k === "mots") return `Pas « ${x.touches[n]} »`;
  if (x.k === "chorale") return `Fausse note, le ${BOUTONS[n]}`;
  if (x.k === "marais") return "Dans la haie";
  if (x.k === "memoire") return `Pas le ${x.touches[n]}`;
  if (x.k === "code") return `« ${x.roues.map((r, i) => r[floor(n / 5 ** i) % 5]).join("")} », non`;
  if (x.k === "coffre") return `Pas le ${n}`;
  if (x.k === "suspect") return `${x.noms[n]} est innocent`;
  if (x.k === "fioles") return `Pas de ${BOUTONS[floor(n / (PLEIN + 1))]} jusqu’à ${n % (PLEIN + 1)}`;
  return a === "trace" ? "Ce n’est pas cette étoile-là" : "Pas ce signe";
}
/** Drawn from what this wall has not seen yet, then from the oldest. */
function prochaine(j: Jeu, n: number, premiere: boolean): { genres: Genre[]; modele: number; malice: Malice | null } {
  const force = JSON.parse(kept("soiree.bombe") ?? "null") as { genres?: Genre[][]; modele?: number; malice?: (Malice | null)[] } | null, douces: Malice[] = ["sonde", "noir", "bougeotte"];
  const malice = force?.malice ? force.malice[n] : premiere && !n ? null : MALICES[j.tire("bombe.malice", MALICES, (m) => n > 0 || douces.includes(m))];
  const genres = force?.genres?.[n] ?? [], but = 3 + n;
  while (!force?.genres && genres.length < but) genres.push(RUBRIQUES[j.tire("bombe.genre", RUBRIQUES, (g) => !genres.includes(g))]);
  return { genres, malice, modele: force?.modele ?? j.tire("bombe.modele", MODELES) };
}
/** Both are played, whatever happens: everybody must have held one. Two saved, and Marcel pays twice. */
export const bombe: Manche["joue"] = async (j) => {
  const lent = j.mode === "nuage" ? 1.3 : 1, deja = Number(kept("soiree.bombes") ?? 0) || 0;
  let qui = pick(DEUX), sauves = 0, avance = 0;
  keep("soiree.bombes", String(deja + 1));
  for (const n of [0, 1]) {
    const { genres, modele, malice } = prochaine(j, n, !deja), S = Math.round((n ? 220 : 170) * lent);
    if (n) {
      const from = qui;
      qui = autre(qui);
      j.sono.musique(null);
      j.tableau((g, u) => {
        const k = smooth((u - 0.7) * 1.4);
        write(g, "On échange !", CX, 210, { size: 110, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
        DEUX.forEach((i) => {
          const s = i === from ? -1 : 1, a = PI * k;
          tete(g, j.nom(i), CX + s * 210 * cos(a), 460 + s * 90 * sin(a), 96, { t: j.scene.t, joie: 0.8 });
        });
        for (const s of [-1, 1]) write(g, s < 0 ? "a la bombe" : "a le journal", CX + s * 210, 620, { size: 40, color: s < 0 ? "#ff9a3d" : "#f4ead2" });
      });
      j.sono.jouer("glisse", { apres: 0.7 });
      regardezLeMur(j, "On échange !");
      await j.dire(j.une("echange"), "fier", "montre");
      await j.attendre(0.5);
    }
    await tirage(j, modele, malice, qui);
    const r = await une(j, engin(genres), modele, malice, qui, S);
    if (r.ok) sauves++, (avance += r.reste / S);
  }
  j.marcel.regard = { x: 400, y: -300 };
  return { ok: sauves > 0, note: sauves ? min(1, 0.42 + 0.24 * sauves + 0.3 * avance) : 0.2, fois: sauves > 1 ? 2 : 1 };
};
