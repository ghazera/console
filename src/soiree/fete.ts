// As at the fair: cards that move about, lily pads that sink.
import { back, box, clamp, cos, disc, lerp, max, min, PI, pick, shuffle, sin, smooth, TAU, write, abs, hypot, type G } from "./pinceau";
import { voisin } from "./cuisson";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { compteur, CX, son } from "./outils";
import { nenuphar, nomPicto, picto, PICTOS, type Picto } from "./pictos";
import { tete } from "./tetes";
import { crocodile } from "./crocodile";
import { est } from "./versions";
import { COULEURS_EAU, NOMS_PICTOS } from "./textes";

// --- Cards: seen, turned over, shuffled ------------------------------------------------------------
interface Carte {
  k: Picto;
  /** Where it lies, where it comes from, since when, and on which side it goes round. */
  la: number;
  de: number;
  t0: number;
  dure: number;
  bord: number;
  face: boolean;
  tourne: number;
  trouve: boolean;
  /** Shown because nobody found it. */
  regret: boolean;
}
const PLANCHES = [{ n: 8, voir: 4.6, melange: 1, demande: 1 }, { n: 10, voir: 5.8, melange: 2, demande: 2 }, { n: 12, voir: 7.2, melange: 3, demande: 2 }];
export async function cartes(j: Jeu) {
  const BUT = 7, TOTAL = 10;
  let jeu: Carte[] = [], dit = "", bon = 0, de = 0, got: [number, number] = [-1, -1], pose = [-9, -9];
  const lieu = (i: number) => {
    const col = jeu.length / 2, w = min(196, 1010 / col);
    return [CX + 26 + ((i % col) - (col - 1) / 2) * w, i < col ? 318 : 592] as const;
  }, ou = (c: Carte) => {
    const e = smooth((j.temps - c.t0) / c.dure), [x0, y0] = lieu(c.de), [x1, y1] = lieu(c.la), n = hypot(x1 - x0, y1 - y0) || 1, a = sin(e * PI) * c.bord;
    return { x: lerp(x0, x1, e) - ((y1 - y0) / n) * a * 88, y: lerp(y0, y1, e) + ((x1 - x0) / n) * a * 88, k: 1 + 0.12 * sin(e * PI), va: e < 1 && e > 0 };
  }, tourne = (c: Carte, face: boolean) => c.face !== face && ((c.face = face), (c.tourne = j.temps));
  j.tableau((g) => {
    const T = j.temps, u = T - de, W = min(158, 1010 / max(4, jeu.length / 2) - 16), H = W * 1.42;
    if (dit) write(g, dit, CX, 108, { size: 74 * back((T - quand) * 3), w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    compteur(g, j, bon, TOTAL, 790);
    [...jeu].sort((a, b) => a.t0 - b.t0).forEach((c) => {
      const { x, y, k, va } = ou(c), pop = back(u * 2.6 - c.la * 0.12), f = clamp((T - c.tourne) * 4.6), front = f > 0.5 ? c.face : !c.face, w = max(0.03, abs(cos(f * PI)));
      if (pop <= 0) return;
      g.save();
      g.translate(x, y + (1 - pop) * 80);
      g.rotate(((c.la % 3) - 1) * 0.018 + (c.trouve ? 0.03 * sin(T * 4 + c.la) : 0));
      g.scale(w * k * pop, k * pop);
      g.fillStyle = "rgba(0,0,0,.32)";
      box(g, -W / 2 + 7 * k, -H / 2 + 12 * k * k, W, H, 20);
      g.fill();
      g.fillStyle = front ? (c.trouve ? "#d9ffe9" : c.regret ? "#d8ccd8" : "#fff6e2") : "#fff6e2";
      box(g, -W / 2, -H / 2, W, H, 20);
      g.fill();
      if (front) {
        if (c.trouve) (g.lineWidth = 9), (g.strokeStyle = j.tons.frais), g.stroke();
        g.globalAlpha = c.regret ? 0.55 : 1;
        picto(g, c.k, 0, 0, W * 0.4, T);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = "#ff5d8f";
        box(g, -W / 2 + 9, -H / 2 + 9, W - 18, H - 18, 13);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.2)";
        for (let q = -3; q < 4; q++) g.beginPath(), g.moveTo(q * 36 - 9, -H / 2 + 9), g.lineTo(q * 36 + 9, -H / 2 + 9), g.lineTo(Math.min(W / 2 - 9, q * 36 + 9), H / 2 - 9), g.lineTo(Math.max(-W / 2 + 9, q * 36 - 9), H / 2 - 9), g.fill();
        if (!va) write(g, String(c.la + 1), 0, 5, { size: W * 0.6, color: "#fff6e2", shade: "rgba(90,0,40,.55)" });
      }
      g.restore();
    });
    DEUX.forEach((i) => {
      if (got[i] < 0) return;
      const [x, y] = lieu(got[i]), b = back((T - pose[i]) * 4), both = got[0] === got[1] ? (i ? 26 : -26) : 0;
      tete(g, j.nom(i), x + (i ? W * 0.36 : -W * 0.36) + both * 0.3, y - H / 2 - 4, 40 * b, { t: j.scene.t, joie: 0.7 });
    });
    if (got[0] >= 0 && got[0] === got[1]) write(g, "Chacun la sienne !", CX + 20, 455, { size: 60, color: j.tons.vif, shade: "rgba(0,0,0,.6)" });
  });
  let quand = -9;
  const titre = (s: string) => ((dit = s), (quand = j.temps));
  j.seuls = true;
  for (const p of PLANCHES) {
    const k = shuffle(PICTOS).slice(0, p.n / 2), ordre = shuffle([...k, ...k]);
    jeu = ordre.map((x, i) => ({ k: x, la: i, de: i, t0: -9, dure: 1, bord: 1, face: true, tourne: -9, trouve: false, regret: false }));
    de = j.temps;
    got = [-1, -1];
    titre("Retenez tout");
    j.tous({ t: "mur", mot: "Retenez tout" });
    for (let i = 0; i < p.n; i++) j.sono.jouer("carte", { apres: 0.05 + i * 0.046, vol: 0.35, rate: 1 + i * 0.03, pan: ((i % (p.n / 2)) / (p.n / 2)) - 0.3 });
    j.compte(p.voir);
    await j.attendre(p.voir);
    j.compte(null);
    titre("");
    jeu.forEach((c) => tourne(c, false));
    j.sono.jouer("glisse");
    await j.attendre(0.45);
    // Marcel's feather is quicker than the eye. Not by much.
    titre("Suivez bien…");
    j.tous({ t: "mur", mot: "Suivez bien" });
    void j.dire(j.une("melange"), "fier", "montre").catch(() => 0);
    const bouge: Picto[] = [];
    for (let m = 0; m < p.melange; m++) {
      const [a, b] = shuffle(jeu.filter((c) => !bouge.includes(c.k))).slice(0, 2), dure = lerp(0.95, 0.62, m / 2);
      bouge.push(a.k, b.k);
      const [x, y] = [a.la, b.la], bord = pick([-1, 1]);
      Object.assign(a, { de: x, la: y, t0: j.temps, dure, bord });
      Object.assign(b, { de: y, la: x, t0: j.temps, dure, bord });
      j.sono.jouer("glisse", { rate: 1.1 + m * 0.12, vol: 0.7 });
      await j.attendre(dure + 0.12);
      j.sono.jouer("carte", { vol: 0.5 });
    }
    // Mostly the ones that have moved: that is where it hurts.
    const demandes = shuffle(bouge.slice(0, p.demande + 1)).slice(0, p.demande);
    for (const q of demandes) {
      got = [-1, -1];
      pose = [-9, -9];
      const nom = nomPicto(NOMS_PICTOS[q]), question = `Où est ${nom} ?`;
      titre(question);
      void j.dire(`picto.${q}`, "joie").catch(() => 0);
      const vue = (i: Qui) => ({ t: "cartes" as const, dit: question, n: p.n, ote: jeu.slice().sort((a, b) => a.la - b.la).map((c) => c.trouve), pris: got[i], autre: got[i ? 0 : 1] });
      j.tous(vue);
      let change = j.temps;
      j.ecoute = (i, r) => {
        if (r.r !== "choix" || got[i] === r.i || jeu.find((c) => c.la === r.i)?.trouve !== false) return;
        got[i] = r.i;
        pose[i] = change = j.temps;
        j.sono.jouer("pop", son(i));
        DEUX.forEach((d) => j.change(d, { pris: got[d], autre: got[d ? 0 : 1] }));
      };
      j.temoin = () => ({ q, ou: jeu.filter((c) => c.k === q).map((c) => c.la) });
      j.compte(14);
      await j.jusqua(() => got[0] >= 0 && got[1] >= 0 && got[0] !== got[1] && j.temps - change > 1.1, 14);
      j.compte(null);
      j.ecoute = null;
      j.tous({ t: "mur", mot: nom[0].toUpperCase() + nom.slice(1) + " !" });
      j.sono.jouer("roule", { vol: 0.4 });
      await j.attendre(0.5);
      let n = 0;
      const choisies = [...new Set(got)].filter((x) => x >= 0).map((x) => jeu.find((c) => c.la === x)!);
      for (const c of choisies) {
        tourne(c, true);
        j.sono.jouer("carte");
        await j.attendre(0.28);
        const ok = c.k === q, [x, y] = lieu(c.la);
        if (ok) (c.trouve = true), n++, bon++, j.scene.eclat(x, y, j.tons.or, 20, 360);
        j.sono.jouer(ok ? "bon" : "faux", { vol: 0.7, rate: 1 + n * 0.12 });
        DEUX.forEach((i) => got[i] === c.la && (j.signe(i, ok ? "oui" : "non"), (j.joie[i] = ok ? 1 : -0.8)));
        await j.attendre(0.42);
      }
      const manque = jeu.filter((c) => c.k === q && !c.trouve);
      manque.forEach((c) => ((c.regret = true), tourne(c, true)));
      j.marcel.humeur = n > 1 ? "choc" : "joie";
      await j.dire(j.une(n > 1 ? "oeil" : "oeil_non"));
      await j.attendre(0.35);
      jeu.forEach((c) => (!c.trouve && tourne(c, false), (c.regret = false)));
      got = [-1, -1];
      titre("");
      await j.attendre(0.4);
    }
    if (bon >= BUT && p === PLANCHES[2]) break;
  }
  j.temoin = null;
  return { ok: bon >= BUT, note: bon / TOTAL };
}

// --- Lily pads: only the right one floats ------------------------------------------------------------
interface Feuille {
  x: number;
  y: number;
  r: number;
  c: number;
  s: Picto;
  turn: number;
  /** 0: it floats. 1: gone. */
  bas: number;
  coule: boolean;
  /** How far it dips when somebody lands. */
  dip: number;
  v: number;
  mue: number;
}
type Appel = { k: "couleur" | "mot" | "sauf" | "chacun"; c: number; encre: number } | { k: "signe"; s: Picto };
const GRILLE: [number, number, number][] = [[770, 300, 88], [1010, 286, 88], [1250, 300, 88], [645, 462, 100], [885, 450, 100], [1130, 450, 100], [1372, 462, 100], [745, 636, 112], [1008, 648, 112], [1272, 636, 112]];
export async function nenuphars(j: Jeu) {
  const VAGUES = 12, BOUEES = 5, SAUT = 0.27;
  const teintes = shuffle([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]), signes = shuffle(PICTOS).slice(0, 5), marques = shuffle([...signes, ...signes]);
  const l: Feuille[] = GRILLE.map(([x, y, r], i) => ({ x, y, r, c: teintes[i], s: marques[i], turn: i * 1.7, bas: 0, coule: false, dip: 0, v: 0, mue: -9 }));
  const gens = DEUX.map((i) => ({ sur: i ? 5 : 4, de: i ? 5 : 4, t0: -9, file: -1, eau: -9, canard: 0, sens: 1 }));
  // Something with teeth, under one of the good ones.
  const croco = est(j, "croco");
  let sous = -1, sousDe = -9, happe = -9, ou_ = [0, 0];
  let appel: Appel | null = null, dit = -9, T0 = 4, ploufs = 0, vague = 0, avant = j.temps, ouvert = false;
  const enLAir = (p: (typeof gens)[0]) => j.temps - p.t0 < SAUT, saute = (i: Qui, vers: number) => {
    const p = gens[i];
    if (vers < 0 || j.temps - p.eau < 1.5) return;
    if (enLAir(p)) return void (p.file = vers);
    p.sens = l[vers].x < l[p.sur].x ? -1 : 1;
    Object.assign(p, { de: p.sur, sur: vers, t0: j.temps, file: -1 });
    j.sono.jouer("bond", { vol: 0.5, rate: (i ? 1.15 : 1) * (0.94 + 0.1 * Math.random()), pan: (l[vers].x - 1000) / 700 });
  }, tombe = (i: Qui) => {
    const p = gens[i], f = l[p.sur];
    p.eau = j.temps;
    p.canard = 1;
    p.file = -1;
    ploufs++;
    j.joie[i] = -1;
    j.signe(i, "non");
    j.sono.jouer("plouf", { pan: (f.x - 1000) / 700, rate: i ? 1.1 : 0.95 });
    j.scene.eclat(f.x, f.y - 20, "#bfefff", 26, 420);
    j.scene.eclat(f.x, f.y - 10, "#5cd6ff", 16, 300);
  };
  const lac = (g: G, u: number) => {
    const w = g.createLinearGradient(0, 200, 0, 780);
    w.addColorStop(0, "#1c7f86"), w.addColorStop(0.55, "#12616f"), w.addColorStop(1, "#0a3d50");
    g.fillStyle = "rgba(0,0,0,.35)";
    disc(g, 1006, 492, 566, 330);
    g.fill();
    g.fillStyle = "#c9a566";
    disc(g, 1006, 480, 560, 322);
    g.fill();
    g.fillStyle = "#4f8f4a";
    disc(g, 1006, 474, 552, 314);
    g.fill();
    g.fillStyle = w;
    disc(g, 1006, 480, 530, 296);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.16)";
    g.lineWidth = 3;
    g.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const a = i * 2.399, q = 0.35 + ((i * 37) % 60) / 100, x = 1006 + cos(a) * 480 * q + sin(u * 0.7 + i) * 10, y = 480 + sin(a) * 262 * q, d = 16 + 12 * sin(u * 1.3 + i * 2);
      g.beginPath();
      g.moveTo(x - d, y);
      g.quadraticCurveTo(x, y - 6, x + d, y);
      g.stroke();
    }
  };
  const panneau = (g: G, u: number) => {
    if (!appel) return;
    const k = back((j.temps - dit) * 4), reste = clamp(j.reste / T0), hot = reste < 0.3;
    g.save();
    g.translate(CX + 6, 92);
    g.scale(k, k);
    g.rotate(hot ? 0.012 * sin(u * 60) : 0);
    g.fillStyle = "rgba(0,0,0,.35)";
    box(g, -250, -66, 512, 144, 30);
    g.fill();
    g.fillStyle = "#fff6e2";
    box(g, -256, -76, 512, 144, 30);
    g.fill();
    const color = appel.k === "signe" ? "" : COULEURS_EAU[appel.c][1], nom = appel.k === "signe" ? "" : COULEURS_EAU[appel.c][0];
    if (appel.k === "signe") picto(g, appel.s, -112, -4, 56, u), write(g, nomPicto(NOMS_PICTOS[appel.s]), 60, -2, { size: 48, w: 280, rows: 1, color: "#2b1230" });
    else if (appel.k === "mot") write(g, "Lisez !", 0, -46, { size: 26, color: "#8a6a80" }), write(g, nom.toUpperCase(), 0, 8, { size: 92, color: COULEURS_EAU[appel.encre][1] });
    else {
      const x = appel.k === "couleur" ? 0 : 128;
      if (appel.k !== "couleur") write(g, appel.k === "sauf" ? "Tout sauf" : "Un chacun", -92, 0, { size: 54, w: 204, rows: 1, color: appel.k === "sauf" ? "#e02348" : "#2b1230" });
      nenuphar(g, x, 0, 78, color, -0.6);
      if (appel.k === "sauf") (g.strokeStyle = "#e02348"), (g.lineWidth = 13), (g.lineCap = "round"), g.beginPath(), g.moveTo(x - 56, 38), g.lineTo(x + 56, -44), g.stroke();
      if (appel.k === "couleur") write(g, nom, x, 2, { size: 44, color: "#fff", shade: "rgba(0,0,0,.4)" });
    }
    // A fuse, along the bottom.
    g.fillStyle = "rgba(43,18,48,.16)";
    box(g, -230, 48, 460, 10, 5);
    g.fill();
    g.fillStyle = hot ? "#ff3355" : "#2ec4a6";
    box(g, -230, 48, 460 * reste, 10, 5);
    if (reste > 0.02) g.fill();
    g.restore();
  };
  j.tableau((g, u) => {
    const now = j.temps, dt = clamp(now - avant, 0, 0.05);
    avant = now;
    lac(g, u);
    const warn = appel && j.chrono && j.reste < T0 * 0.3;
    l.forEach((f, i) => {
      f.bas = clamp(f.bas + (f.coule ? dt * 3.4 : -dt * 3));
      f.v += (-f.dip * 170 - f.v * 9) * dt;
      f.dip += f.v * dt;
      if (f.bas >= 1) return;
      const m = now - f.mue, turn = m < 0.4 ? abs(cos((m / 0.4) * PI)) : 1, tremble = i === sous ? 7 * sin(u * 46) : warn && !f.coule ? 2.2 * sin(u * 55 + i) : 0, bob = sin(u * 1.5 + i * 1.9) * 3 + f.dip * 26 + f.bas * 34, k = 1 - f.bas * 0.35;
      g.globalAlpha = 1 - f.bas ** 2;
      // Rings on the water around it.
      g.strokeStyle = "rgba(210,250,255,.25)";
      g.lineWidth = 3;
      disc(g, f.x, f.y + 8, f.r * (1.1 + 0.05 * sin(u * 2 + i)) + abs(f.dip) * 40, f.r * 0.63 + abs(f.dip) * 22);
      g.stroke();
      g.save();
      g.translate(f.x + tremble, f.y + bob);
      g.scale(k, k * max(0.06, turn));
      nenuphar(g, 0, 0, f.r, COULEURS_EAU[f.c][1], f.turn + 0.05 * sin(u + i));
      g.scale(1, 0.72);
      picto(g, f.s, 0, 0, f.r * 0.42, u);
      g.restore();
      g.globalAlpha = 1;
      if (f.bas > 0.05) for (let b = 0; b < 5; b++) (g.fillStyle = "rgba(220,250,255,.6)"), disc(g, f.x + sin(b * 2.4 + i) * f.r * 0.6, f.y + 14 - ((u * 60 + b * 23) % 50), 4 + (b % 3) * 2), g.fill();
    });
    if (sous >= 0) {
      const f = l[sous], c = now - sousDe;
      // Two eyes beside the leaf, and bubbles that come from no fish.
      for (let b = 0; b < 7; b++) (g.fillStyle = "rgba(220,250,255,.75)"), disc(g, f.x + cos(b * 2.3) * f.r * 1.2, f.y + 12 + sin(b * 2.3) * f.r * 0.7 - ((u * 46 + b * 17) % 30), 5 + (b % 3) * 3), g.fill();
      const h = back(c * 2.4) * 16;
      for (const s of [-1, 1]) (g.fillStyle = "#3f9a4e"), disc(g, f.x + s * 21, f.y + f.r * 0.72 + 12 - h, 17, 16), g.fill(), (g.fillStyle = "#ffe14d"), disc(g, f.x + s * 21, f.y + f.r * 0.72 + 9 - h, 10), g.fill(), (g.fillStyle = "#0e2a1c"), disc(g, f.x + s * 21 + 2 * sin(u * 3), f.y + f.r * 0.72 + 9 - h, 3, 9), g.fill();
    }
    [...DEUX].sort((a, b) => l[gens[a].sur].y - l[gens[b].sur].y).forEach((i) => {
      const p = gens[i], w = now - p.eau;
      if (w < 1.25) {
        // Bubbles, then nothing. Then a duck.
        for (let b = 0; b < 6; b++) (g.fillStyle = `rgba(220,250,255,${0.7 * (1.25 - w)})`), disc(g, l[p.sur].x + sin(b * 2 + u * 3) * 26, l[p.sur].y + 6 - ((u * 70 + b * 17) % 46), 5 + (b % 3) * 3), g.fill();
        return;
      }
      const a = clamp((now - p.t0) / SAUT), A = l[p.de], B = l[p.sur], both = gens[0].sur === gens[1].sur && a >= 1 ? (i ? 30 : -30) : 0, x = lerp(A.x, B.x, a) + both, sol = lerp(A.y, B.y, a) + B.dip * 26 * a, h = sin(a * PI) * 92, land = a >= 1 ? max(0, 1 - (now - p.t0 - SAUT) * 6) : 0, back_ = w < 1.7 ? back((w - 1.25) * 2.6) : 1, R = 47 * back_;
      if (a >= 1 && p.t0 > 0 && land > 0.8 && B.v < 0.4) B.v = 2.6;
      g.fillStyle = "rgba(0,0,0,.3)";
      disc(g, x, sol + 4, 34 * (1 - h / 200), 13 * (1 - h / 200));
      g.fill();
      g.save();
      g.translate(x, sol - h - 6);
      g.rotate(p.sens * sin(a * PI) * 0.24);
      g.scale(1 + land * 0.22 - (h / 92) * 0.08, 1 - land * 0.26 + (h / 92) * 0.12);
      g.fillStyle = "#2b1230";
      for (const d of [-1, 1]) disc(g, d * 17, -2 + (h > 4 ? 6 : 0), 11, 7), g.fill();
      tete(g, j.nom(i), 0, -50, R, { t: j.scene.t, joie: j.joie[i] });
      if (p.canard) picto(g, "canard", 4, -108, 25 * back_, u);
      g.restore();
    });
    if (now - happe < 1.1) {
      const c = now - happe, k = smooth(c * 6) * (1 - smooth((c - 0.75) * 3.4));
      if (k > 0.02) crocodile(g, ou_[0], ou_[1] + 40 * (1 - k) - 20, 0.36 * k, { dents: Array(7).fill(false), ouvre: c < 0.2 ? 1 : max(0, 1 - (c - 0.2) * 9), dort: 0, t: u, colere: 1 });
    }
    panneau(g, u);
    for (let i = 0; i < BOUEES; i++) {
      const on = i < BOUEES - ploufs, x = 736 + (i - 2) * 50, y = 846;
      g.globalAlpha = on ? 1 : 0.22;
      g.lineWidth = 11;
      for (let q = 0; q < 8; q++) (g.strokeStyle = q % 2 ? "#fff6e2" : "#ff4358"), g.beginPath(), g.arc(x, y, 14, (q / 8) * TAU + (on ? u * 0.4 : 0), ((q + 1) / 8) * TAU + (on ? u * 0.4 : 0)), g.stroke();
      g.globalAlpha = 1;
    }
    write(g, `${min(VAGUES, vague + 1)} / ${VAGUES}`, 1480, 846, { size: 40, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
    // The next hop, if a finger was quicker than the legs.
    DEUX.forEach((i) => gens[i].file >= 0 && !enLAir(gens[i]) && saute(i, gens[i].file));
  });
  j.scene.place = { x: 232, y: 812, k: 0.86 };
  j.seuls = true;
  j.tous({ t: "saute" });
  j.ecoute = (i, r) => {
    if (r.r === "saute" && ouvert && Number.isFinite(r.a)) saute(i, voisin(l, enLAir(gens[i]) ? gens[i].sur : gens[i].sur, r.a));
  };
  j.temoin = () => ({ l: l.map((f) => ({ x: f.x, y: f.y, ok: sur(f) && l[sous] !== f })), gens: gens.map((p) => p.sur), appel, reste: j.reste });
  const sur = (f: Feuille) => !appel || (appel.k === "signe" ? f.s === appel.s : appel.k === "sauf" ? f.c !== appel.c : f.c === appel.c);
  await j.attendre(1.2);
  ouvert = true;
  // First, only to feel the water.
  await j.attendre(2.6);
  let dejaChacun = false;
  const DEBUT: Appel["k"][] = ["couleur", "couleur", "signe", "sauf", "mot", "chacun"];
  for (vague = 0; vague < VAGUES && ploufs < BOUEES; vague++) {
    if (vague && vague % 2 === 0) {
      const c = shuffle(l.map((f) => f.c)), s = vague > 5 ? shuffle(l.map((f) => f.s)) : l.map((f) => f.s);
      j.sono.jouer("glisse", { vol: 0.7 });
      l.forEach((f, i) => (f.mue = j.temps + i * 0.02));
      await j.attendre(0.22);
      l.forEach((f, i) => ((f.c = c[i]), (f.s = s[i])));
      await j.attendre(0.3);
    }
    const k = DEBUT[vague] ?? pick(["couleur", "signe", "mot", "mot", "chacun", "sauf"] as const), ici = gens.map((p) => l[p.sur].c), c = pick([0, 1, 2, 3, 4].filter((x) => (k === "sauf" ? ici.includes(x) : !ici.includes(x))));
    appel = k === "signe" ? { k, s: pick(signes.filter((x) => gens.every((p) => l[p.sur].s !== x))) } : { k, c, encre: pick([0, 1, 2, 3, 4].filter((x) => x !== c)) };
    dit = j.temps;
    T0 = lerp(4.9, 2.5, vague / (VAGUES - 1)) * (k === "sauf" ? 0.72 : k === "chacun" ? (dejaChacun ? 1.12 : 1.5) : 1);
    j.compte(T0, true);
    j.sono.jouer("pop", { rate: 0.8 });
    j.marcel.humeur = "joie";
    // The word is to be read: he keeps quiet, for once.
    if (k !== "mot") void j.dire(appel.k === "signe" ? `picto.${appel.s}` : k === "chacun" && !dejaChacun ? "chacun.0" : k === "sauf" ? `sauf.${c}` : `teinte.${c}`, "joie", "montre").catch(() => 0);
    if (k === "chacun") dejaChacun = true;
    for (let b = 0; b < 3; b++) j.sono.jouer("tic", { apres: T0 * (0.7 + b * 0.1), rate: 1 + b * 0.12, vol: 0.8 });
    const bonnes = l.map((_, i) => i).filter((i) => sur(l[i])), la = croco && vague && k !== "chacun" && bonnes.length > 1;
    if (la) {
      await j.attendre(T0 * 0.28);
      // Under a leaf somebody has already chosen, if there is one.
      const prises = bonnes.filter((i) => gens.some((p) => p.sur === i));
      (sous = pick(prises.length ? prises : bonnes)), (sousDe = j.temps);
      j.sono.jouer("cloque", { vol: 0.8, rate: 0.7 });
      if (!j.sono.parole && Math.random() < 0.4) void j.dire(j.une("croco_la"), "choc").catch(() => 0);
      await j.attendre(T0 * 0.72);
    } else await j.attendre(T0);
    j.compte(null);
    const seul = appel.k === "chacun" && gens[0].sur === gens[1].sur;
    l.forEach((f, i) => (f.coule = !sur(f) || i === sous || (seul && i === gens[0].sur)));
    j.sono.jouer("coule");
    const mordu = sous >= 0 && gens.some((p) => p.sur === sous);
    if (sous >= 0) (ou_ = [l[sous].x, l[sous].y]), (happe = j.temps), (sous = -1), j.sono.jouer("machoire"), j.sono.jouer("croque", { rate: 0.6, apres: 0.2 });
    ouvert = false;
    await j.attendre(0.16);
    let n = 0;
    DEUX.forEach((i) => (l[gens[i].sur].coule ? (tombe(i), n++) : ((j.joie[i] = 1), j.signe(i, "oui"))));
    appel = null;
    await j.attendre(0.75);
    l.forEach((f) => (f.coule = false));
    if (n && ploufs < BOUEES) {
      j.marcel.humeur = "joie";
      if (mordu) await j.dire(j.une("croco_miam"), "choc", "rit");
      else if (vague % 2 || n > 1) await j.dire(j.une("plouf"), "joie", "rit");
      else await j.attendre(0.7);
    } else if (!n) j.sono.jouer("bon", { vol: 0.55, rate: 1 + vague * 0.03 });
    j.joie = [0.5, 0.5];
    if (vague === 5 && ploufs < BOUEES) await j.dire(j.une("accelere"), "fier");
    else await j.attendre(0.45);
    ouvert = true;
  }
  j.ecoute = j.temoin = null;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  const ok = ploufs < BOUEES;
  await j.attendre(0.5);
  return { ok, note: ok ? 1 - ploufs * 0.12 : (vague / VAGUES) * 0.4 };
}
