// « La bombe »: one has it under the eyes, the other one only has the newspaper. The wall shows its back.
import { agit, engin, horloge, RUBRIQUES, type Engin, type Genre } from "./engin";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { autre, CX, regardezLeMur, type Manche } from "./outils";
import { abs, back, box, clamp, cos, disc, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, TEXTE, write, type G } from "./pinceau";
import { glyphe, segments, TEINTES } from "./rebus";
import { tete } from "./tetes";

const BX = CX, BY = 350, NOMS: Record<Genre, string> = { fils: "Fils", signes: "Signes", bouton: "Bouton", radio: "Radio", mots: "Mots" };
/** What does not move, painted once: a projector has better things to do. */
let coffre: HTMLCanvasElement | null = null;
function paquet() {
  if (coffre) return coffre;
  coffre = document.createElement("canvas");
  coffre.width = 1200;
  coffre.height = 675;
  const g = coffre.getContext("2d")!;
  g.scale(1.5, 1.5);
  g.translate(400, 225);
  // Five sticks of something.
  for (let i = 0; i < 5; i++) {
    const y = -152 + i * 62, l = g.createLinearGradient(0, y, 0, y + 58);
    l.addColorStop(0, "#ff7a70");
    l.addColorStop(0.35, "#e5283f");
    l.addColorStop(1, "#7d0f2a");
    g.fillStyle = l;
    box(g, -372, y, 744, 58, 12);
    g.fill();
    for (const k of [-1, 1]) {
      g.fillStyle = "#f3c98f";
      disc(g, k * 368, y + 29, 14, 28);
      g.fill();
      g.strokeStyle = "#b4793f";
      g.lineWidth = 3;
      for (const r of [0.35, 0.7]) disc(g, k * 368, y + 29, 14 * r, 28 * r), g.stroke();
    }
    g.save();
    g.globalAlpha = 0.85;
    for (const x of [-305, 305]) write(g, i % 2 ? "PRRT" : "PROUT", x, y + 31, { size: 23, color: "#ffe3c2" });
    g.restore();
  }
  for (const x of [-232, 232]) {
    g.fillStyle = "#1e1624";
    box(g, x - 25, -162, 50, 330, 8);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.08)";
    for (let y = -150; y < 160; y += 14) g.fillRect(x - 25, y, 50, 3);
  }
  // The box, and what one paints on such a box.
  g.fillStyle = "rgba(0,0,0,.4)";
  box(g, -214, -140, 440, 300, 28);
  g.fill();
  const o = g.createLinearGradient(-200, -150, 200, 150);
  o.addColorStop(0, "#ffac4f");
  o.addColorStop(0.55, "#ee6f22");
  o.addColorStop(1, "#b54812");
  g.fillStyle = o;
  box(g, -220, -150, 440, 300, 28);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = "#ffcf33";
  g.fillRect(-220, 110, 440, 40);
  g.fillStyle = "#1e1624";
  for (let x = -240; x < 240; x += 44) {
    g.beginPath();
    for (const [a, b] of [[x, 150], [x + 22, 150], [x + 46, 110], [x + 24, 110]]) g.lineTo(a, b);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,.28)";
  g.fillRect(-220, -150, 440, 6);
  g.restore();
  for (const [x, y] of [[-198, -128], [198, -128], [-198, 90], [198, 90]]) {
    g.fillStyle = "#7c3208";
    disc(g, x, y, 9);
    g.fill();
    g.fillStyle = "#ffd9a8";
    disc(g, x - 1.5, y - 1.5, 6.5);
    g.fill();
  }
  g.fillStyle = "#6e2c09";
  box(g, -178, -128, 356, 138, 18);
  g.fill();
  g.fillStyle = "#130a12";
  box(g, -170, -120, 340, 122, 13);
  g.fill();
  return coffre;
}
interface Vu {
  T: number;
  e: Engin;
  s: number;
  /** 0 calm, 1 the last second. */
  stress: number;
  fautes: number;
  /** 0..1, or nothing to release. */
  gaz: number | null;
  /** When it was opened, when the last beep was, when it was hurt. */
  ouvre: number | null;
  bip: number;
  mal: number;
  bon: number[];
}
function dessine(g: G, v: Vu) {
  const { T, stress, e } = v, on = clamp(1 - (T - v.bip) * 5), mal = clamp(1 - (T - v.mal) * 1.6), mort = v.ouvre !== null, gros = (v.gaz ?? 0) * 0.05;
  g.save();
  g.translate(BX + mal * 14 * sin(T * 74), BY + mal * 9 * cos(T * 61) + 5 * sin(T * 1.7));
  g.rotate(0.012 * sin(T * 1.3) + mal * 0.03 * sin(T * 50) + (v.gaz ?? 0) ** 4 * 0.012 * sin(T * 47));
  g.scale(1 + gros + on * 0.012 * (1 + stress), 1 + gros * 1.4 + on * 0.012 * (1 + stress));
  // What inflates, on the side.
  if (v.gaz !== null) {
    const u = v.gaz, r = 44 + 52 * u, x = 412 + r * 0.5, y = -6 + 3 * sin(T * 5);
    g.strokeStyle = "#33422a";
    g.lineWidth = 17;
    g.beginPath();
    g.moveTo(215, 40);
    g.bezierCurveTo(300, 70, 370, 40, x - r * 0.5, y + 16);
    g.stroke();
    g.fillStyle = u > 0.75 ? "#ff8b3d" : "#8fc93a";
    disc(g, x + (u > 0.75 ? 3 * sin(T * 58) : 0), y, r * (1 + 0.04 * sin(T * 9) * u), r * (0.94 - 0.03 * sin(T * 9) * u));
    g.fill();
    g.fillStyle = "rgba(255,255,255,.4)";
    disc(g, x - r * 0.34, y - r * 0.4, r * 0.24, r * 0.13, -0.6);
    g.fill();
    write(g, u > 0.75 ? "Pfff !" : "gaz", x, y + 3, { size: u > 0.75 ? 36 : 28, color: "#1f2b0c" });
  }
  // Wires that go from one side to the other, for no reason.
  (["rouge", "bleu", "jaune", "vert"] as const).forEach((c, i) => {
    const s = i % 2 ? 1 : -1, y = -110 + i * 52, sag = 60 + 8 * sin(T * 1.9 + i);
    for (const [w, col] of [[15, "rgba(0,0,0,.35)"], [11, TEINTES[c]]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(s * 210, y);
      g.bezierCurveTo(s * (360 + sag), y - 40, s * (375 + sag * 0.6), y + 120, s * 345, y + 96);
      g.stroke();
    }
  });
  // Two bells, a light, and something that hits them.
  const agite = mort ? 0 : on * (0.3 + 0.7 * stress);
  for (const k of [-1, 1]) {
    g.save();
    g.translate(k * 118, -158);
    g.rotate(k * 0.22 + agite * 0.16 * sin(T * 88 + k));
    g.fillStyle = "#8a5a13";
    g.fillRect(-6, -10, 12, 26);
    g.fillStyle = "#ffcf4a";
    g.beginPath();
    g.arc(0, -8, 48, PI, TAU);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.5)";
    disc(g, -18, -30, 9, 15, 0.6);
    g.fill();
    g.fillStyle = "#c98a1c";
    box(g, -52, -13, 104, 12, 6);
    g.fill();
    g.restore();
  }
  g.fillStyle = "#1e1624";
  box(g, -44, -170, 88, 24, 8);
  g.fill();
  g.fillStyle = mort ? "#22e08f" : `rgb(${150 + 105 * on},${30 + 40 * on},${50 + 20 * on})`;
  g.beginPath();
  g.arc(0, -168, 34, PI, TAU);
  g.fill();
  g.drawImage(paquet(), -400, -225, 800, 450);
  // The clock.
  const hot = v.s < 30, ink = mort ? "#3df0a4" : hot ? "#ff3b4e" : "#ffb52e";
  if (!mort || (T - v.ouvre!) % 0.7 < 0.45) {
    segments(g, horloge(v.s), 0, -59, 88, ink, "rgba(255,255,255,.05)");
    g.globalAlpha = 0.14 + 0.2 * on;
    g.fillStyle = ink;
    disc(g, 0, -59, 150, 46);
    g.fill();
    g.globalAlpha = 1;
  }
  // One lamp for each thing to solve.
  e.modules.forEach((m, i) => {
    const x = (i - (e.modules.length - 1) / 2) * 134, ok = e.fait[i], u = clamp((T - (v.bon[i] ?? -9)) * 2.2), r = 13 + (ok ? 16 * (1 - u) : 0);
    g.fillStyle = "#3a1606";
    box(g, x - 62, 22, 124, 74, 14);
    g.fill();
    g.fillStyle = ok ? "#22e08f" : "#ff2f48";
    g.globalAlpha = 0.28;
    disc(g, x, 45, r * 1.9);
    g.fill();
    g.globalAlpha = 1;
    disc(g, x, 45, r);
    g.fill();
    write(g, NOMS[m.k], x, 78, { size: 23, family: TEXTE, weight: 750, color: "#ffe3c2" });
  });
  // Mistakes.
  for (let i = 0; i < 3; i++) {
    const x = -455, y = -100 + i * 92, bad = i < v.fautes, k = bad && i === v.fautes - 1 ? 1 + mal * 0.7 : 1;
    g.fillStyle = "rgba(0,0,0,.45)";
    disc(g, x, y, 39 * k);
    g.fill();
    g.strokeStyle = bad ? "#ff2f48" : "rgba(255,255,255,.25)";
    g.lineWidth = (bad ? 13 : 7) * k;
    g.lineCap = "round";
    g.beginPath();
    for (const s of [-1, 1]) g.moveTo(x - 15 * k, y - s * 15 * k), g.lineTo(x + 15 * k, y + s * 15 * k);
    g.stroke();
  }
  // It was a joke.
  if (mort) {
    const u = T - v.ouvre!, k = back((u - 0.9) * 2.6), h = 210 * k;
    if (u > 0.9) {
      g.strokeStyle = "#c98a1c";
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(0, -196);
      g.lineTo(0, -196 - h * 0.44);
      g.stroke();
      const w = 250 * k, y0 = -196 - h * 0.44;
      g.fillStyle = "#fff6e2";
      g.beginPath();
      for (let i = 0; i <= 10; i++) g.lineTo((i / 10) * w, y0 + 9 * sin(i * 0.8 - T * 7) * (i / 10));
      for (let i = 10; i >= 0; i--) g.lineTo((i / 10) * w, y0 + 92 * k + 9 * sin(i * 0.8 - T * 7) * (i / 10));
      g.fill();
      g.save();
      g.translate(w * 0.52, y0 + 48 * k + 4 * sin(4 - T * 7));
      g.rotate(0.05 * sin(T * 7 + 2));
      write(g, "Pouet !", 0, 0, { size: max(1, 58 * k), color: "#ff3b4e" });
      g.restore();
    }
  }
  g.restore();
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
  write(g, NOMS[mod.k], -250, y, { size: 38, color: "#ff9a3d" });
  const dit = (t: string) => write(g, t, 70, y, { w: 460, size: 34, rows: 2, family: TEXTE, weight: 650, color: "#fff6e2" });
  if (mod.k === "fils" && cle.k === "fils") mod.fils.forEach((c, i) => {
    g.fillStyle = TEINTES[c];
    box(g, -110 + i * 78, y - 9, 62, 18, 9);
    g.fill();
    if (i !== cle.i) return;
    g.strokeStyle = "#fff6e2";
    g.lineWidth = 5;
    disc(g, -79 + i * 78, y, 42, 27);
    g.stroke();
  });
  else if (cle.k === "signes") cle.ordre.forEach((s, i) => glyphe(g, s, -70 + i * 92, y, 31, "#fff6e2"));
  else if (cle.k === "bouton") dit(cle.long ? "tenir, et lâcher au bon chiffre" : "un petit coup sec");
  else if (cle.k === "radio") dit(`station ${cle.station}`);
  else if (mod.k === "mots") dit(`${mod.ecran}  →  ${e.journal.mots.find(([a]) => a === mod.ecran)![1]}`);
}
async function boum(j: Jeu, e: Engin) {
  j.sono.musique(null, true);
  j.tous({ t: "mur", mot: "Oh non…" });
  j.sono.jouer("biiip");
  await j.attendre(0.95);
  const l = Array.from({ length: 34 }, (_, i) => ({ a: random() * TAU, v: 120 + random() * 520, r: 50 + random() * 90, c: i % 3 ? "#2c232c" : "#4a3b42", f: i % 5 === 0 }));
  j.sono.jouer("kaboum");
  j.scene.secousse = 1.6;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  j.marcel.suie = 1;
  j.marcel.humeur = "choc";
  j.joie = [-1, -1];
  DEUX.forEach((i) => j.signe(i, "non"));
  for (const c of ["#ff9f1c", "#ff3b4e", "#ffd23f", "#2b1230"]) j.scene.eclat(BX, BY, c, 26, 900);
  j.tous({ t: "mur", mot: "Boum." });
  const rate = e.fait.flatMap((f, i) => (f ? [] : [i]));
  j.tableau((g, u) => {
    const out = 1 - exp2(u * 1.7);
    if (u < 0.9) {
      g.strokeStyle = `rgba(255,240,200,${1 - u / 0.9})`;
      g.lineWidth = 60 * (1 - u / 0.9) + 2;
      disc(g, BX, BY, 1500 * out);
      g.stroke();
    }
    for (const p of l) {
      const life = p.f ? 0.8 : 3.4, k = clamp(1 - u / life);
      if (!k) continue;
      g.globalAlpha = (p.f ? 1 : 0.62) * k;
      g.fillStyle = p.f ? (u < 0.3 ? "#fff3b0" : "#ff9f1c") : p.c;
      disc(g, BX + cos(p.a) * p.v * out, BY + sin(p.a) * p.v * 0.7 * out - u * 46, p.r * (0.7 + out * 1.3));
      g.fill();
    }
    g.globalAlpha = 1;
    carte(g, CX, 390, 680, 120 + rate.length * 108, (u - 1.5) * 0.9, "#1e1624", () => {
      const top = -(rate.length * 108) / 2;
      write(g, "Il fallait…", 0, top - 8, { size: 48, color: "#ffcf33" });
      rate.forEach((m, i) => corrige(g, e, m, top + 78 + i * 108));
    }, -0.015);
    if (u < 1.6) write(g, "Boum !", CX, 380, { size: 230 * back(u * 4), color: "#fff6e2", shade: "rgba(60,10,0,.6)" });
    if (u < 0.5) {
      g.fillStyle = `rgba(255,255,255,${(1 - u / 0.5) ** 1.5})`;
      g.fillRect(-100, -100, 1800, 1100);
    }
  });
  await j.attendre(1.9);
  await j.dire(j.une("saute"), "doute");
  await j.attendre(2.4);
}
const exp2 = (x: number) => Math.exp(-x * 2);
async function une(j: Jeu, e: Engin, qui: Qui, S: number, pression: boolean): Promise<{ ok: boolean; reste: number }> {
  const lit = autre(qui), v: Vu = { T: 0, e, s: S, stress: 0, fautes: 0, gaz: pression ? 0 : null, ouvre: null, bip: -9, mal: -9, bon: [] };
  let fin: boolean | null = null, court = false, prochain = 0, plein = 24, gaz = 0, presse = false, la = true, pose = j.temps;
  const etat = () => ({ modules: e.modules, fait: e.fait, fautes: v.fautes, reste: j.reste, ...(pression ? { gaz: [max(0, plein - (j.temps - gaz)), plein] as [number, number] } : {}) });
  const envoie = () => (j.change(qui, etat()), j.change(lit, { reste: j.reste }));
  const faute = () => {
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
  j.marcel.regard = { x: 700, y: -300 };
  j.tableau((g) => {
    const T = j.temps, left = court ? j.reste : v.s, dt = T - v.T;
    v.T = T;
    if (court && fin === null) {
      v.s = Math.ceil(left);
      v.stress = lerp(v.stress, clamp(1 - left / S) ** 2 * 0.6 + clamp(1 - left / 30) * 0.4, clamp(dt * 2));
      if (pression) {
        v.gaz = clamp((T - gaz) / plein);
        if (v.gaz >= 1) (gaz = T), faute(), envoie();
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
  await j.attendre(3);
  j.sono.musique("bombe");
  j.compte(S, true);
  court = true;
  gaz = j.temps;
  j.montre(qui, { t: "bombe", ...etat() });
  j.montre(lit, { t: "journal", journal: e.journal, reste: j.reste });
  j.ecoute = (i, r) => {
    if (i !== qui || r.r !== "bombe" || fin !== null) return;
    const vu = typeof r.v === "number" && Number.isFinite(r.v) ? Math.floor(r.v) : 0;
    if (r.a === "purge") {
      // Too early, there is nothing to let out.
      if (!pression || (v.gaz ?? 0) < 0.4) return;
      gaz = j.temps;
      plein = max(13, plein - 2);
      j.sono.jouer("cloque", { pan: 0.4 });
      j.scene.vent.souffle(BX + 430, BY, 1, 12, 1.2);
      return envoie();
    }
    // What the clock was showing over there, if it is believable.
    const now = Math.ceil(j.reste), tenu = typeof r.d === "number" ? clamp(r.d, 0, 999) : 0, x = agit(e, r.m, r.a, r.a === "lache" && abs(vu - now) > 2 ? now : vu, tenu);
    if (x === "rien") return;
    if (r.a === "coupe") j.sono.jouer("coupe");
    if (x === "faute") faute();
    else if (x === "fait") {
      v.bon[r.m] = j.temps;
      j.sono.jouer("bon", { vol: 0.8 });
      j.signe(qui, "oui");
      j.joie = [0.9, 0.9];
      if (e.fait.every(Boolean)) fin = true;
    } else j.sono.jouer("pop", { vol: 0.5 });
    if (fin === null) envoie();
  };
  await j.jusqua(() => fin !== null || j.reste <= 0);
  const reste = j.reste, ok = fin === true;
  fin ??= false;
  j.ecoute = null;
  j.compte(null);
  j.sono.tais();
  if (!ok) return await boum(j, e), { ok, reste: 0 };
  // Nobody breathes.
  j.sono.musique(null, true);
  j.sono.jouer("desarme");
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
/** Both are played, whatever happens: everybody must have held one. Two saved, and Marcel pays twice. */
export const bombe: Manche["joue"] = async (j) => {
  const l = shuffle(RUBRIQUES), lent = j.mode === "nuage" ? 1.3 : 1;
  let qui = pick(DEUX), sauves = 0, avance = 0;
  for (const [n, [genres, s]] of ([[l.slice(0, 2), 120], [l.slice(2), 170]] as [Genre[], number][]).entries()) {
    const S = s * lent;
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
    const r = await une(j, engin(genres), qui, S, !!n);
    if (r.ok) sauves++, (avance += r.reste / S);
  }
  j.marcel.regard = { x: 400, y: -300 };
  return { ok: sauves > 0, note: sauves ? min(1, 0.42 + 0.24 * sauves + 0.3 * avance) : 0.2, fois: sauves > 1 ? 2 : 1 };
};
