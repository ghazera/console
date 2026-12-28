// Chance: a machine with one arm, and a wheel with ten opinions. What comes out is only a word; the evening pays.
import { abs, back, box, clamp, cos, disc, exp, floor, lerp, max, min, PI, pick, random, shuffle, sin, TAU, write, type G } from "./pinceau";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { joint, unite } from "./mises";
import { CX, son } from "./outils";
import { chanvre, miam, picto } from "./pictos";
import { tete } from "./tetes";
import type { Mode } from "./textes";

export type Sort = { k: "marcel" | "vous" | "tous"; n: number } | { k: "un"; i: 0 | 1; n: number } | { k: "double" | "gage" | "prout" | "mino" | "decret" | "rien" | "colonel" | "bisou" };
/** What is allowed tonight. `sobre`: nothing to swallow for the players right now. */
export interface Regles {
  mode: Mode;
  sobre: boolean;
  double: boolean;
  mino: boolean;
  colonel: boolean;
  /** No dares, no decrees: only what one drinks, or smokes. */
  sansGage?: boolean;
}
const doux = (s: Sort, r: Regles): Sort => r.sansGage && ["gage", "decret"].includes(sage(s, r).k) ? { k: "tous", n: 1 } : sage(s, r);
const sage = (s: Sort, r: Regles): Sort => ((s.k === "vous" || s.k === "tous") && r.sobre) || (s.k === "double" && !r.double) || (s.k === "mino" && !r.mino) || (s.k === "colonel" && !r.colonel) ? { k: s.k === "vous" ? "gage" : s.k === "double" ? "decret" : "prout" } : s;
export const nomSort = (s: Sort, mode: Mode) => ("n" in s ? `${s.n} ${unite(mode, s.n)} ${s.k === "marcel" ? "pour Marcel" : s.k === "vous" ? "pour vous" : s.k === "un" ? "pour toi" : "pour tous"}` : { double: "Compte double !", gage: "Un gage !", prout: "Prouts !", mino: "Oh non…", decret: "Un décret !", rien: "Rien !", colonel: "Au rapport !", bisou: "Un bisou !" }[s.k]);

/** Something that smells, and is pleased with itself. */
function nuage(g: G, x: number, y: number, r: number, t: number) {
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.fillStyle = "#8fc94f";
  for (const [a, b, c] of [[-22, 6, 24], [4, -12, 28], [26, 8, 22], [0, 16, 26]]) disc(g, a, b + 2 * sin(t * 4 + a), c), g.fill();
  g.fillStyle = "rgba(255,255,255,.35)";
  disc(g, -4, -24, 13, 7, -0.3), g.fill();
  g.fillStyle = "#2b1230";
  for (const k of [-1, 1]) disc(g, k * 10, 0, 3.6, 5), g.fill();
  g.strokeStyle = "#2b1230";
  g.lineWidth = 4;
  g.lineCap = "round";
  g.beginPath(), g.arc(0, 8, 8, 0.2, PI - 0.2), g.stroke();
  g.restore();
}
/** Horns, a ring, and a heart on what he wears. */
function taureau(g: G, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.lineCap = "round";
  g.strokeStyle = "#f4e3bf";
  g.lineWidth = 11;
  for (const k of [-1, 1]) g.beginPath(), g.moveTo(k * 22, -18), g.quadraticCurveTo(k * 50, -18, k * 44, -46), g.stroke();
  g.fillStyle = "#8a5132";
  disc(g, 0, 0, 32, 34), g.fill();
  for (const k of [-1, 1]) disc(g, k * 36, -8, 13, 7, k * 0.4), g.fill();
  g.fillStyle = "#d99b6c";
  disc(g, 0, 20, 25, 17), g.fill();
  g.fillStyle = "#2b1230";
  for (const k of [-1, 1]) disc(g, k * 13, -7, 5, 6.5), g.fill(), disc(g, k * 9, 17, 4, 5), g.fill();
  g.strokeStyle = "#ffc531";
  g.lineWidth = 5;
  g.beginPath(), g.arc(0, 26, 9, 0.2, PI - 0.2), g.stroke();
  g.restore();
}
type Signe = "crevette" | "boire" | "prout" | "mino" | "sept" | "slip" | "special";
const SIGNES: Signe[] = ["crevette", "boire", "prout", "mino", "sept", "slip", "special"];
function dessineSigne(g: G, s: Signe, mode: Mode, x: number, y: number, r: number, t: number) {
  if (s === "crevette" || s === "slip") miam(g, s, x, y, r * 0.95, 0);
  else if (s === "prout") nuage(g, x, y, r, t);
  else if (s === "mino") taureau(g, x, y + r * 0.1, r);
  else if (s === "sept") write(g, "7", x, y + r * 0.08, { size: r * 2.1, color: "#ff2f48", shade: "#8e1c2f" });
  else if (s === "special") mode === "nuage" ? chanvre(g, x, y + r * 0.45, r * 1.25, 0.06 * sin(t * 2), "#3fae5a") : picto(g, "couronne", x, y, r, t);
  else if (mode === "nuage") joint(g, x, y, r * 2, 1, t, -0.5);
  else {
    g.save();
    g.translate(x, y);
    g.scale(r / 50, r / 50);
    g.fillStyle = mode === "eau" ? "#4cc4f5" : "#ff5d8f";
    g.beginPath(), g.moveTo(0, -46), g.bezierCurveTo(48, 6, 32, 44, 0, 44), g.bezierCurveTo(-32, 44, -48, 6, 0, -46), g.fill();
    g.fillStyle = "rgba(255,255,255,.6)";
    disc(g, -12, 14, 6, 12, 0.5), g.fill();
    g.restore();
  }
}
/** Three of a kind, or two. */
const trois = (s: Signe, m: Mode): Sort => ({ crevette: { k: "marcel", n: m === "nuage" ? 3 : 6 }, boire: { k: "tous", n: m === "nuage" ? 1 : 2 }, prout: { k: "prout" }, mino: { k: "mino" }, sept: { k: "double" }, slip: { k: "gage" }, special: m === "nuage" ? { k: "colonel" } : { k: "marcel", n: 4 } } as Record<Signe, Sort>)[s];
const deux = (s: Signe, m: Mode): Sort => ({ crevette: { k: "marcel", n: m === "nuage" ? 1 : 2 }, boire: { k: "vous", n: 1 }, prout: { k: "marcel", n: 1 }, mino: { k: "decret" }, sept: { k: "marcel", n: m === "nuage" ? 2 : 3 }, slip: { k: "decret" }, special: { k: "marcel", n: m === "nuage" ? 1 : 2 } } as Record<Signe, Sort>)[s];

interface Rouleau {
  /** In symbols. */
  p: number;
  bande: Signe[];
  /** From, how far, since when, how long; or still running. */
  arret: { de: number; d: number; t: number; s: number } | null;
  fini: boolean;
}
const V = 13;
/** The one-armed bandit. Returns what it says, and whether that was the big one. */
export async function machine(j: Jeu, r: Regles): Promise<{ sort: Sort; trois: boolean }> {
  const { mode } = r, rouleaux: Rouleau[] = [0, 1, 2].map(() => ({ p: floor(random() * 7), bande: shuffle(SIGNES), arret: null, fini: true }));
  let bras = 0, brasVers = 0, tire = [false, false], fin: { sort: Sort; de: number; gros: boolean } | null = null, avant = j.temps, tourne = false, lampes = 0;
  const X = CX + 10, Y = 440;
  j.scene.place = { x: 232, y: 812, k: 0.84 };
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.05), k = back(u * 1.8), gagne = fin && fin.sort.k !== "rien";
    avant = T;
    bras += (brasVers - bras) * (1 - exp(-dt * 14));
    lampes += dt * (gagne ? 14 : tourne ? 9 : 2.4);
    rouleaux.forEach((x) => {
      if (x.arret) {
        const { de, d, t, s } = x.arret, q = clamp((T - t) / s);
        x.p = de + d * (1 - (1 - q) ** 3) + (q >= 1 ? 0.13 * sin((T - t - s) * 26) * exp(-(T - t - s) * 9) : 0);
      } else if (!x.fini) x.p += V * dt;
    });
    g.save();
    g.translate(X, Y + 340);
    g.scale(k, k);
    g.translate(-X, -Y - 340);
    // The arm.
    const ax = X + 456, ay = Y + 86, la = -1.15 + bras * 2.2, tx = ax + 60 + 34 * cos(la), ty = ay + sin(la) * 176;
    g.fillStyle = "#8c5a14", box(g, X + 396, ay - 46, 78, 92, 18), g.fill();
    g.strokeStyle = "#9aa1b0", (g.lineWidth = 24), (g.lineCap = "round");
    g.beginPath(), g.moveTo(ax + 12, ay), g.lineTo(tx, ty), g.stroke();
    g.strokeStyle = "rgba(255,255,255,.6)", (g.lineWidth = 6);
    g.beginPath(), g.moveTo(ax + 8, ay - 4), g.lineTo(tx - 5, ty), g.stroke();
    g.fillStyle = "#ff2f48", disc(g, tx, ty, 38), g.fill();
    g.fillStyle = "rgba(255,255,255,.6)", disc(g, tx - 12, ty - 13, 10, 6, -0.6), g.fill();
    // The body: a cabaret of its own.
    g.fillStyle = "rgba(0,0,0,.4)", box(g, X - 412, Y - 322, 836, 690, 70), g.fill();
    g.fillStyle = "#c98f2a", box(g, X - 420, Y - 336, 840, 690, 74), g.fill();
    g.fillStyle = "#b3173f", box(g, X - 398, Y - 314, 796, 646, 58), g.fill();
    g.fillStyle = "#d92a55", box(g, X - 398, Y - 314, 796, 130, 58), g.fill();
    for (const s of [-1, 1]) {
      // Feathers, brass ones.
      for (let i = 0; i < 4; i++) (g.fillStyle = i % 2 ? "#ffd76a" : "#e0a836"), g.beginPath(), g.moveTo(X + s * 60, Y - 330), g.quadraticCurveTo(X + s * (120 + i * 62), Y - 400 - (3 - i) * 14, X + s * (150 + i * 74), Y - 336 + i * 6), g.lineTo(X + s * 60, Y - 320), g.fill();
    }
    write(g, "Le Bandit Plumé", X, Y - 246, { size: 74, color: "#ffe9a8", shade: "rgba(60,0,20,.7)" });
    for (let i = 0; i < 44; i++) {
      const [w, h] = [812, 662], per = 2 * (w + h), q = (i / 44) * per, [bx, by] = q < w ? [q, 0] : q < w + h ? [w, q - w] : q < 2 * w + h ? [2 * w + h - q, h] : [0, per - q], on = gagne ? sin(lampes * 1.6 + i * PI) > 0 : floor(i - lampes * 1.6 + 4400) % 4 === 0;
      const cx = X - w / 2 + bx, cy = Y - 322 + by, dx = min(abs(cx - (X - w / 2)), abs(cx - (X + w / 2))), dy = min(abs(cy - (Y - 322)), abs(cy - (Y + 340)));
      if (dx < 46 && dy < 46) continue;
      if (on) (g.fillStyle = "rgba(255,230,120,.4)"), disc(g, cx, cy, 16), g.fill();
      g.fillStyle = on ? "#fff6c8" : "#8c4a1c", disc(g, cx, cy, 8), g.fill();
    }
    // Three windows.
    g.fillStyle = "#5c0a22", box(g, X - 356, Y - 170, 712, 306, 30), g.fill();
    rouleaux.forEach((x, i) => {
      const cx = X + (i - 1) * 232, w = 212, h = 270, cy = Y - 17;
      g.save();
      box(g, cx - w / 2, cy - h / 2, w, h, 18), (g.fillStyle = "#fff8e8"), g.fill(), g.clip();
      const n = floor(x.p), f = x.p - n, vite = !x.fini && !x.arret;
      for (let q = -1; q < 3; q++) {
        const s = x.bande[(((n - q + 1) % 7) + 7) % 7], y = cy + (q - 1 + f) * 172;
        if (vite) g.globalAlpha = 0.55;
        dessineSigne(g, s, mode, cx, y, 66, u);
        if (vite) (g.globalAlpha = 0.25), dessineSigne(g, s, mode, cx, y - 46, 66, u), (g.globalAlpha = 1);
      }
      // A drum is round.
      const o = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
      o.addColorStop(0, "rgba(60,10,30,.7)"), o.addColorStop(0.24, "rgba(60,10,30,.06)"), o.addColorStop(0.76, "rgba(60,10,30,.06)"), o.addColorStop(1, "rgba(60,10,30,.7)");
      g.fillStyle = o;
      g.fillRect(cx - w / 2, cy - h / 2, w, h);
      g.restore();
      if (i !== 1 && !fin) tete(g, j.nom(i ? 1 : 0), cx, Y + 158, 40, { t: j.scene.t, joie: x.fini && tourne ? 1 : 0.3 });
    });
    for (const s of [-1, 1]) (g.fillStyle = "#ffd23f"), g.beginPath(), g.moveTo(X + s * 366, Y - 17), g.lineTo(X + s * 392, Y - 34), g.lineTo(X + s * 392, Y), g.fill();
    g.fillStyle = "#5c0a22", box(g, X - 300, Y + 214, 600, 92, 24), g.fill();
    if (fin) {
      const b = back((T - fin.de) * 3);
      g.save(), g.translate(X, Y + 260), g.scale(b, b);
      write(g, nomSort(fin.sort, mode), 0, 0, { size: 62, w: 570, rows: 1, color: fin.gros ? "#fff6c8" : "#ffd76a" });
      g.restore();
    } else if (!tourne) write(g, "Tirez !", X, Y + 260, { size: 58, color: `rgba(255,215,106,${0.6 + 0.4 * sin(u * 6)})` });
    g.restore();
  });
  j.seuls = true;
  void j.dire(j.une("machine"), "fier", "montre").catch(() => 0);
  let out: { sort: Sort; trois: boolean } = { sort: { k: "rien" }, trois: false };
  for (let essai = 0; essai < 2; essai++) {
    // --- Written beforehand: a machine has principles.
    const x = random(), sorte = x < 0.3 ? 3 : x < 0.86 || essai ? 2 : 0, [a, b, c] = shuffle(SIGNES), encore = !essai && sorte === 0 && random() < 0.7;
    const but: Signe[] = sorte === 3 ? [a, a, a] : sorte === 2 ? (random() < 0.6 ? [a, b, a] : shuffle([a, a, b])) : encore ? [a, b, a] : [a, b, c];
    tire = [false, false];
    tourne = false;
    fin = null;
    j.tous({ t: "levier" });
    j.ecoute = (i, m) => {
      if (m.r !== "levier" || tire[i]) return;
      tire[i] = j.fait[i] = true;
      brasVers = tire[0] && tire[1] ? 1 : 0.35;
      j.sono.jouer("levier", { vol: tire[0] && tire[1] ? 1 : 0.5, ...son(i) });
      j.change(i, { tire: true });
    };
    j.temoin = () => ({ machine: true });
    await j.jusqua(() => tire[0] && tire[1], 16);
    j.ecoute = null;
    j.fait = [false, false];
    j.sono.tais();
    if (!(tire[0] && tire[1])) j.sono.jouer("levier");
    brasVers = 1;
    await j.attendre(0.35);
    brasVers = 0;
    tourne = true;
    rouleaux.forEach((q) => ((q.arret = null), (q.fini = false)));
    j.sono.jouer("roule", { vol: 0.35 });
    let cran = true;
    void (async () => {
      while (cran) j.sono.jouer("tic", { vol: 0.14, rate: 1.5 + random() * 0.3 }), await j.attendre(0.09);
    })().catch(() => 0);
    const stoppe = (i: number, s: Signe, moins: number) => {
      const q = rouleaux[i], de = q.p, k = q.bande.indexOf(s);
      // The next time this picture comes to the middle, once it had room to slow down.
      let to = Math.ceil(de + moins);
      while (((to % 7) + 7) % 7 !== k) to++;
      const d = to - de, dure = (3 * d) / V;
      q.arret = { de, d, t: j.temps, s: dure };
      void j.attendre(dure * 0.86).then(() => ((q.fini = true), j.sono.jouer("rouleau", { rate: 0.9 + i * 0.12, pan: (i - 1) * 0.3 })), () => 0);
      return dure;
    };
    await j.attendre(0.8);
    const parti = [false, false];
    let long = 0;
    const vas = (i: Qui) => {
      if (parti[i]) return;
      parti[i] = true;
      long = max(long, j.temps + stoppe(i ? 2 : 0, but[i ? 2 : 0], 2.6));
      j.montre(i, { t: "mur", mot: "…" });
    };
    j.tous({ t: "stop" });
    j.ecoute = (i, m) => m.r === "stop" && vas(i);
    await j.jusqua(() => parti[0] && parti[1], 6);
    DEUX.forEach(vas);
    j.ecoute = null;
    await j.jusqua(() => j.temps > long, 6);
    const pareil = but[0] === but[2];
    if (pareil) j.sono.jouer("roule", { vol: 0.8 }), (j.joie = [0.9, 0.9]), (j.marcel.humeur = "choc");
    await j.attendre(pareil ? 0.7 : 0.15);
    await j.attendre(stoppe(1, but[1], pareil ? 11 : 3) + (pareil ? 0.35 : 0.2));
    cran = false;
    if (encore) {
      j.sono.jouer("faux", { vol: 0.7 });
      j.joie = [-0.4, -0.4];
      fin = { sort: { k: "rien" }, de: j.temps, gros: false };
      await j.dire("machine_encore.0", "choc", "secoue");
      continue;
    }
    const paire = but.find((s, i) => but.indexOf(s) !== i);
    out = { sort: sorte === 3 ? doux(trois(a, mode), r) : paire ? doux(deux(paire, mode), r) : { k: "rien" }, trois: sorte === 3 };
    fin = { sort: out.sort, de: j.temps, gros: out.trois };
    break;
  }
  if (out.sort.k === "rien") j.sono.jouer("faux"), (j.joie = [-0.4, -0.4]);
  else if (out.trois) j.sono.jouer("jackpot"), j.scene.fete(X, 330, 120), (j.joie = [1, 1]), (j.scene.secousse = 0.4);
  else j.sono.jouer("bon"), j.scene.eclat(X, 420, "#ffd76a", 26, 460), (j.joie = [0.8, 0.8]);
  j.tous({ t: "mur", mot: nomSort(out.sort, mode) });
  j.temoin = null;
  await j.attendre(out.trois ? 1.2 : 0.6);
  return out;
}

// --- The wheel ------------------------------------------------------------------------------------------
const TEINTES: Record<Sort["k"], string> = { marcel: "#ff4f87", vous: "#5cc9ff", tous: "#a56bff", double: "#ffc531", gage: "#ff8a2b", prout: "#8fc94f", mino: "#8a5132", decret: "#2ec4a6", rien: "#5a4766", colonel: "#4c6a2f", bisou: "#ff7aa8", un: "#5cc9ff" };
export async function roue(j: Jeu, r: Regles): Promise<Sort> {
  const { mode } = r, N = mode === "nuage", l: Sort[] = ([{ k: "marcel", n: N ? 1 : 2 }, { k: "vous", n: 1 }, { k: "double" }, { k: "prout" }, { k: "marcel", n: N ? 2 : 4 }, { k: "tous", n: 1 }, { k: "decret" }, { k: "marcel", n: 1 }, { k: N ? "colonel" : "mino" }, { k: "bisou" }, { k: "gage" }] as Sort[]).map((s) => doux(s, r)), n = l.length, pas = TAU / n;
  let a = random() * TAU, jet: { de: number; v: number; t: number } | null = null, elan = [0, 0], languette = 0, last = 0, fin = -1, de = -9, avant = j.temps;
  const F = 2.05, X = CX + 20, Y = 446, R = 318, sous = () => (((floor((-PI / 2 - a) / pas) % n) + n) % n);
  j.scene.place = { x: 232, y: 812, k: 0.84 };
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.05), k = back(u * 1.7);
    avant = T;
    if (jet) {
      const q = min(T - jet.t, jet.v / F);
      a = jet.de + jet.v * q - (F * q * q) / 2;
    } else a += 0.12 * dt;
    // The leather tongue: every nail pushes it.
    const c = floor((a + PI / 2) / pas);
    if (jet && c !== last) (languette = 1), j.sono.jouer("cran", { vol: 0.7, rate: 0.92 + random() * 0.16 });
    last = c;
    languette *= exp(-dt * 11);
    g.save();
    g.translate(X, Y);
    g.scale(k, k);
    g.fillStyle = "#6b3d1c";
    g.beginPath(), g.moveTo(-60, 40), g.lineTo(60, 40), g.lineTo(150, 408), g.lineTo(-150, 408), g.fill();
    g.fillStyle = "rgba(0,0,0,.4)", disc(g, 8, 18, R + 34), g.fill();
    g.fillStyle = "#c98f2a", disc(g, 0, 0, R + 32), g.fill();
    g.fillStyle = "#7a1638", disc(g, 0, 0, R + 18), g.fill();
    g.save();
    g.rotate(a);
    l.forEach((s, i) => {
      const from = i * pas, on = fin === i, near = fin >= 0 && !on;
      g.fillStyle = TEINTES[s.k];
      g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, R, from, from + pas + 0.004), g.fill();
      if (i % 2) (g.fillStyle = "rgba(255,255,255,.12)"), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, R, from, from + pas), g.fill();
      if (on) (g.fillStyle = `rgba(255,255,255,${0.25 + 0.25 * sin(T * 12)})`), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, R, from, from + pas), g.fill();
      g.save();
      g.rotate(from + pas / 2);
      g.globalAlpha = near ? 0.55 : 1;
      const x = R * 0.74;
      g.translate(x, 0), g.rotate(PI / 2);
      g.fillStyle = "rgba(255,248,232,.94)", disc(g, 0, 0, 54), g.fill();
      if (s.k === "marcel") plume(g, 0, 0, 40);
      else if (s.k === "vous" || s.k === "tous") dessineSigne(g, "boire", mode, 0, 0, 36, u);
      else if (s.k === "prout") nuage(g, 0, 2, 36, u);
      else if (s.k === "mino") taureau(g, 0, 4, 38);
      else if (s.k === "colonel") chanvre(g, 0, 18, 46, 0, "#3fae5a");
      else if (s.k === "double") write(g, "×2", 0, 3, { size: 52, color: "#8e1c2f" });
      else if (s.k === "gage") write(g, "?", 0, 3, { size: 74, color: "#c4501a" });
      else if (s.k === "decret") write(g, "§", 0, 1, { size: 66, color: "#0f6e5c", family: "serif", weight: 700 });
      if ("n" in s) (g.fillStyle = "#2b1230"), disc(g, 40, -38, 23), g.fill(), write(g, String(s.n), 40, -36, { size: 34, color: "#fff6e2" });
      if (s.k === "tous") write(g, "tous", 0, 74, { size: 26, color: "#2b1230" });
      g.restore();
    });
    for (let i = 0; i < n; i++) (g.fillStyle = "#ffe9a8"), disc(g, cos(i * pas) * (R + 8), sin(i * pas) * (R + 8), 9), g.fill();
    g.restore();
    g.fillStyle = "#c98f2a", disc(g, 0, 0, 62), g.fill();
    g.fillStyle = "#fff6e2", disc(g, 0, 0, 50), g.fill();
    plume(g, 0, 0, 34);
    g.save();
    g.translate(0, -R - 44);
    g.rotate(0.75 * languette);
    g.fillStyle = "#2b1230", g.beginPath(), g.moveTo(-24, -26), g.lineTo(24, -26), g.lineTo(0, 62), g.fill();
    g.fillStyle = "#ffe9a8", disc(g, 0, -22, 13), g.fill();
    g.restore();
    g.restore();
    DEUX.forEach((i) => {
      const x = X + (i ? 428 : -428), y = 226;
      tete(g, j.nom(i), x, y, 62, { t: j.scene.t, joie: jet ? 0.8 : j.fait[i] ? 1 : 0.2 });
      if (!elan[i]) return;
      g.fillStyle = "rgba(0,0,0,.35)", box(g, x - 74, y + 84, 148, 20, 10), g.fill();
      g.fillStyle = "#ffd76a", box(g, x - 74, y + 84, max(20, 148 * elan[i]), 20, 10), g.fill();
    });
    if (fin >= 0) {
      const b = back((T - de) * 3);
      g.save(), g.translate(X, 460), g.rotate(-0.05), g.scale(b, b);
      write(g, nomSort(l[fin], mode), 0, 0, { size: 104, w: 980, rows: 1, color: "#fff6e2", shade: "rgba(20,0,20,.85)" });
      g.restore();
    }
  });
  j.seuls = true;
  j.tous({ t: "lance" });
  void j.dire(j.une("roue"), "fier", "montre").catch(() => 0);
  j.ecoute = (i, m) => {
    if (m.r !== "lance" || elan[i] || !Number.isFinite(m.v)) return;
    elan[i] = clamp(m.v, 0.12, 1);
    j.fait[i] = true;
    j.sono.jouer("gronde", { vol: 0.5 + 0.5 * elan[i], ...son(i) });
  };
  j.temoin = () => ({ roue: true });
  await j.jusqua(() => !!elan[0] && !!elan[1], 14);
  j.ecoute = null;
  j.sono.tais();
  elan = elan.map((x) => x || 0.3);
  j.tous({ t: "mur", mot: "Elle tourne…" });
  j.sono.jouer("gronde");
  last = floor((a + PI / 2) / pas);
  jet = { de: a, v: lerp(6.5, 12.5, (elan[0] + elan[1]) / 2) + random() * 1.4, t: j.temps };
  // It never stops on a nail: nobody wants to argue.
  const bout = jet.de + (jet.v * jet.v) / (2 * F), q = (((-PI / 2 - bout) / pas) % 1 + 1) % 1;
  if (q < 0.08 || q > 0.92) jet.v += 0.05 * pick([1, 1.4]);
  j.marcel.humeur = "choc";
  await j.attendre(jet.v / F + 0.25);
  fin = sous();
  de = j.temps;
  j.fait = [false, false];
  j.temoin = null;
  const s = l[fin];
  j.joie = s.k === "gage" || s.k === "vous" ? [-0.3, -0.3] : [1, 1];
  j.sono.jouer("bon");
  j.scene.eclat(X, 130, "#ffd76a", 26, 460);
  j.tous({ t: "mur", mot: nomSort(s, mode) });
  await j.attendre(0.9);
  return s;
}
/** Marcel's signature. */
function plume(g: G, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.rotate(0.5);
  g.scale(r / 50, r / 50);
  g.fillStyle = "#ff5480";
  g.beginPath(), g.moveTo(0, 54), g.bezierCurveTo(-34, 24, -30, -36, 4, -56), g.bezierCurveTo(30, -30, 30, 24, 0, 54), g.fill();
  g.fillStyle = "#ffa9c0";
  g.beginPath(), g.moveTo(0, 40), g.bezierCurveTo(-14, 14, -10, -26, 4, -50), g.bezierCurveTo(4, -20, 6, 14, 0, 40), g.fill();
  g.strokeStyle = "#a3204d";
  g.lineWidth = 4;
  g.lineCap = "round";
  g.beginPath(), g.moveTo(0, 62), g.quadraticCurveTo(-3, 0, 4, -44), g.stroke();
  g.restore();
}
