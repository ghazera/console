// Twelve more rounds, less serious than the first ones.
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { Nuage } from "./asterion";
import { programme } from "./clips";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { embleme } from "./objets";
import { autre, blague, choisir, compteur, CX, deNom, enonce, maj, nomDe, pastille, points, regardezLeMur, reponses, revele, son, Ventres, vies } from "./outils";
import type { Son } from "./sono";
import { tete } from "./tetes";
import { binette, est } from "./versions";
import { CHAINES } from "./mots-versions";
import { PAIRES, REGLAGES } from "./mots-imprevus";
import { AVEUX, BIZARRE, BRUITAGES, CHIFFRES, MISSIONS, PETS, POEMES, THEMES, type Effet, type Pet } from "./textes";

const { round } = Math, nombre = (n: number) => String(round(n)).replace(/\B(?=(\d{3})+$)/g, " ");
const ESPECES = Object.keys(PETS) as Pet[];
const TEINTE: Record<Pet, string> = { trompette: "#ffd23f", tuba: "#c98be8", rafale: "#ff8a4c", timide: "#ffb3cf", mouille: "#7bd66b", ballon: "#5cc9ff", question: "#ff9f1c", moteur: "#a9b4c6", fantome: "#dfeaff", cathedrale: "#b794ff", canard: "#ffe45c", bouquet: "#ff5d8f" };
/** A smell with a face. */
export function bouffee(g: G, p: Pet, x: number, y: number, r: number, t: number) {
  g.save();
  g.translate(x, y + sin(t * 3) * r * 0.05);
  g.scale(r / 100, r / 100);
  g.fillStyle = TEINTE[p];
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2, q = 50 + 6 * sin(t * 2.4 + i * 1.7);
    g.moveTo(cos(a) * 46 + q, sin(a) * 34);
    g.arc(cos(a) * 46, sin(a) * 34, q, 0, TAU);
  }
  g.fill();
  g.fillStyle = "rgba(255,255,255,.35)";
  disc(g, -30, -38, 26, 15, -0.5);
  g.fill();
  g.fillStyle = "#2b1230";
  const shut = (t * 0.4 + ESPECES.indexOf(p) * 0.13) % 1 > 0.95;
  for (const k of [-1, 1]) disc(g, k * 26, -6, 9, shut ? 1.5 : 13), g.fill();
  g.strokeStyle = "#2b1230";
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  if (ESPECES.indexOf(p) % 3) g.arc(0, 20, 17, 0.15, PI - 0.15);
  else disc(g, 0, 32, 9 + 3 * sin(t * 6), 12);
  g.stroke();
  g.restore();
}

// --- One passes wind, under the cover of something else ------------------------------------------
const FRACAS: { son: Son; mot: string; d: number }[] = [{ son: "tonnerre", mot: "Tonnerre !", d: 3.1 }, { son: "train", mot: "Un train !", d: 3.3 }, { son: "marteau", mot: "Des travaux !", d: 3 }, { son: "avion", mot: "Un avion !", d: 3.2 }];
export async function prout(j: Jeu) {
  const S = 58, VIES = 3, p = [0.3, 0.2], last = [-9, -9], vent = new Nuage(), at = j.temps;
  let left = VIES, over = false, colere = false, calme = 0, bruit = -1, debut = -9, prochain = 5.5, avant = j.temps, n = 0;
  const couvert = () => bruit >= 0 && j.temps - debut < FRACAS[bruit].d + 0.3;
  const lache = (i: Qui, seul = false) => {
    if (over) return;
    const t = j.temps;
    if (t - last[i] < 0.16) return;
    last[i] = t;
    p[i] = seul ? 0.4 : max(0, p[i] - 0.26);
    vent.souffle(CX + (i ? 300 : -300) + (i ? 80 : -80), 660, i ? 1 : -1, seul ? 14 : 5);
    j.joie[i] = 1;
    if (couvert() && !seul) return void (n++, j.sono.jouer("pet_court", { vol: 0.5, rate: 0.75 + random() * 0.7, pan: son(i).pan }));
    j.sono.jouer(`pet_${pick(["trompette", "tuba", "question", "canard", "rafale"] as const)}`, son(i));
    if (t < calme) return;
    calme = t + 3.4;
    left--;
    colere = true;
    j.signe(i, "non");
    j.scene.secousse = 0.5;
    j.sono.tais();
  };
  const step = (dt: number) => {
    const t = j.temps - at;
    vent.step(dt);
    if (over) return;
    if (bruit < 0 && t > prochain && t < S - 2) (bruit = j.tire("fracas", FRACAS)), (debut = j.temps), j.sono.jouer(FRACAS[bruit].son);
    else if (bruit >= 0 && !couvert()) (bruit = -1), (prochain = t + 4.2 + random() * 3.2);
    DEUX.forEach((i) => {
      p[i] += dt * (0.072 + t * 0.0005);
      j.joie[i] = lerp(j.joie[i], p[i] > 0.7 ? -1 : 0.2, min(1, dt * 3));
      // What is not let out goes out by itself.
      if (p[i] >= 1) lache(i, true);
    });
  };
  j.tableau((g, u) => {
    const dt = min(0.05, j.temps - avant), T = j.temps, on = couvert(), v = T - debut;
    avant = T;
    if (dt > 0) step(dt);
    vies(g, j, left, VIES, 640, 84);
    // The window, and what goes on behind it.
    const x = CX - 330, y = 122, w = 660, h = 326;
    g.save();
    box(g, x, y, w, h, 24);
    g.fillStyle = "#0d1030";
    g.fill();
    g.clip();
    g.fillStyle = "rgba(255,255,255,.7)";
    for (let i = 0; i < 30; i++) disc(g, x + ((i * 193) % w), y + ((i * 71) % 230), 1.6), g.fill();
    g.fillStyle = "#1b1f4b";
    for (let i = 0; i < 11; i++) {
      const bh = 70 + ((i * 53) % 90);
      g.fillRect(x + i * 62 - 6, y + h - bh, 58, bh);
      g.fillStyle = "#ffd76a";
      for (let k = 0; k < 4; k++) if ((i * 7 + k * 3) % 5 < 2) g.fillRect(x + i * 62 + 6 + (k % 2) * 22, y + h - bh + 14 + floor(k / 2) * 24, 11, 13);
      g.fillStyle = "#1b1f4b";
    }
    if (on && bruit === 0) {
      g.fillStyle = `rgba(214,226,255,${v % 0.7 < 0.12 || v < 0.2 ? 0.75 : 0.08})`;
      g.fillRect(x, y, w, h);
      g.fillStyle = "#fff6b0";
      const bx = CX + 160 * sin(floor(v / 0.7) * 2.3 + 1);
      if (v % 0.7 < 0.3) {
        g.beginPath();
        for (const [a, b] of [[0, 0], [46, 0], [14, 110], [54, 106], [-34, 270], [2, 140], [-38, 146]]) g.lineTo(bx + a, y + b);
        g.fill();
      }
    } else if (on && bruit === 1) {
      const tx = x + w + 40 - v * 900;
      for (let i = 0; i < 7; i++) {
        g.fillStyle = i ? "#c12a55" : "#7a1238";
        box(g, tx + i * 270, y + 170, 256, 130, i ? 12 : 34);
        g.fill();
        g.fillStyle = "#ffe9a8";
        for (let k = 0; k < 3; k++) box(g, tx + 26 + i * 270 + k * 74, y + 194, 52, 44, 8), g.fill();
      }
      g.fillStyle = "#0a0c22";
      g.fillRect(x, y + 300, w, 60);
    } else if (on && bruit === 2) {
      const hop = abs(sin(v * 38)) * 11;
      g.save();
      g.translate(CX, y + 210 - hop);
      g.fillStyle = "#ff9f1c";
      box(g, -62, -34, 124, 130, 22);
      g.fill();
      g.fillStyle = "#e9f0ff";
      g.fillRect(-62, 10, 124, 14);
      g.fillStyle = "#f0c09a";
      disc(g, 0, -66, 42);
      g.fill();
      g.fillStyle = "#ffd23f";
      g.beginPath();
      g.arc(0, -76, 48, PI, TAU);
      g.fill();
      box(g, -62, -80, 124, 12, 6);
      g.fill();
      g.fillStyle = "#c3cfdf";
      box(g, -26, 44, 52, 96, 10);
      g.fill();
      box(g, -70, 48, 140, 15, 7);
      g.fill();
      g.fillRect(-7, 130, 14, 60 + hop);
      g.restore();
      for (let i = 0; i < 9; i++) (g.fillStyle = "#c8ccd8"), disc(g, CX + cos(i * 2.4) * ((v * 260 + i * 37) % 170), y + h - 26 - ((v * 190 + i * 23) % 80), 7), g.fill();
    } else if (on) {
      const px = x - 160 + v * 320;
      g.save();
      g.translate(px, y + 130 - v * 12);
      g.rotate(-0.06);
      g.fillStyle = "#f1f4fb";
      box(g, -140, -26, 280, 52, 26);
      g.fill();
      g.beginPath();
      for (const [a, b] of [[-140, -10], [-168, -84], [-128, -84], [-90, -20]]) g.lineTo(a, b);
      g.fill();
      g.fillStyle = "#ff5d8f";
      g.beginPath();
      for (const [a, b] of [[-20, 6], [-90, 92], [-40, 92], [50, 8]]) g.lineTo(a, b);
      g.fill();
      g.fillStyle = "#2b1230";
      for (let i = 0; i < 8; i++) disc(g, -90 + i * 25, -6, 6), g.fill();
      g.restore();
    }
    g.restore();
    g.strokeStyle = on ? j.tons.or : j.tons.carte;
    g.lineWidth = 16;
    box(g, x, y, w, h, 24);
    g.stroke();
    if (on) write(g, FRACAS[bruit].mot, CX, 510 + 5 * sin(u * 30), { size: 78, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    else write(g, colere ? "Oups…" : "Chut…", CX, 510, { size: 60, color: colere ? j.tons.vif : j.tons.texte, shade: "rgba(0,0,0,.4)" });
    // Two of you, under pressure.
    DEUX.forEach((i) => {
      const hx = CX + (i ? 300 : -300), q = p[i], hot = q > 0.72, r = 74 + q * 30 + (T - last[i] < 0.2 ? -12 : 0), tr = hot ? 5 * sin(u * 44) : 0;
      g.strokeStyle = "rgba(0,0,0,.4)";
      g.lineWidth = 16;
      g.lineCap = "round";
      g.beginPath();
      g.arc(hx, 668, 124, PI * 0.75, PI * 2.25);
      g.stroke();
      g.strokeStyle = hot ? j.tons.vif : q > 0.45 ? j.tons.or : j.tons.frais;
      g.beginPath();
      g.arc(hx, 668, 124, PI * 0.75, PI * (0.75 + 1.5 * clamp(q)));
      g.stroke();
      tete(g, j.nom(i), hx + tr, 668, r, { t: j.scene.t, joie: j.joie[i] });
      g.globalAlpha = clamp((q - 0.4) * 0.7);
      g.fillStyle = "#8fd63a";
      disc(g, hx + tr, 668, r);
      g.fill();
      g.globalAlpha = 1;
      if (hot) write(g, "!", hx, 516, { size: 66, color: j.tons.vif });
    });
    vent.draw(g);
  });
  j.tous({ t: "prout" });
  j.ecoute = (i, r) => r.r === "prout" && lache(i);
  j.compte(S);
  while (left > 0 && j.reste > 0) {
    if (colere) {
      await j.dire(j.une("repere"), "choc", "secoue");
      j.marcel.humeur = "doute";
      colere = false;
      await j.attendre(0.4);
    } else {
      await j.dire(`poeme.${j.tire("poeme", POEMES)}`, "tendre");
      await j.jusqua(() => colere || left <= 0 || j.reste <= 0, 1.4);
    }
  }
  over = true;
  j.ecoute = null;
  j.compte(null);
  const ok = left > 0;
  regardezLeMur(j, ok ? "Ni vu, ni entendu" : "Démasqués");
  await j.attendre(0.6);
  return { ok, note: ok ? left / VIES : clamp((j.temps - at) / S) * 0.5 };
}

// --- Pairs, by ear ------------------------------------------------------------------------------
export async function memory(j: Jeu) {
  const N = 10, jeu = shuffle(shuffle(ESPECES).slice(0, N / 2).flatMap((p) => [p, p])), trouve = jeu.map(() => false), tourne = jeu.map(() => -9), vus: number[] = [];
  let qui: Qui = pick(DEUX), left = 12, sonne = -1, fete = -9;
  const file: number[] = [];
  const pos = (i: number) => [CX + ((i % 5) - 2) * 176, 300 + floor(i / 5) * 226] as const;
  j.tableau((g, u) => {
    const T = j.temps;
    write(g, `Au tour ${deNom(j, qui)}`, CX, 104, { size: 56, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
    jeu.forEach((p, i) => {
      const [x, y] = pos(i), open = trouve[i] || vus.includes(i), k = back(u * 2.4 - i * 0.07), f = clamp((T - tourne[i]) * 4.5), face = open ? f > 0.5 : f < 0.5 && tourne[i] > 0, w = abs(cos(f * PI)), buzz = sonne === i ? 1 : 0;
      if (k <= 0) return;
      g.save();
      g.translate(x + buzz * 4 * sin(u * 70), y);
      g.rotate((i % 3 - 1) * 0.02 + buzz * 0.03 * sin(u * 50) + (trouve[i] ? 0.03 * sin(u * 4 + i) : 0));
      g.scale(k * max(0.04, w) * (1 + buzz * 0.08), k * (1 + buzz * 0.08));
      g.fillStyle = "rgba(0,0,0,.3)";
      box(g, -72, -94, 156, 204, 22);
      g.fill();
      g.fillStyle = face ? "#fff6e2" : j.tons.carte;
      box(g, -78, -102, 156, 204, 22);
      g.fill();
      if (!face) {
        g.strokeStyle = j.tons.or;
        g.lineWidth = 4;
        box(g, -66, -90, 132, 180, 14);
        g.stroke();
        write(g, String(i + 1), 0, 4, { size: 84, color: j.tons.or });
      } else if (trouve[i]) {
        bouffee(g, p, 0, -22, 60, u + i);
        write(g, PETS[p], 0, 74, { w: 142, size: 25, rows: 2, color: "#2b1230", lead: 1 });
      } else {
        // Nothing but waves: it is for the ears.
        g.strokeStyle = "#2b1230";
        g.lineWidth = 7;
        g.lineCap = "round";
        for (let q = 0; q < 3; q++) (g.globalAlpha = buzz ? 0.35 + 0.65 * max(0, sin(u * 14 - q)) : 0.22), g.beginPath(), g.arc(-22, 0, 22 + q * 22, -0.8, 0.8), g.stroke();
        g.globalAlpha = 1;
      }
      g.restore();
    });
    const s = T - fete;
    if (s < 1.6) DEUX.forEach((i) => tete(g, j.nom(i), CX + (i ? 60 : -60), 420, 74 * back(s * 3) * (1 - smooth((s - 1.2) * 3)), { t: j.scene.t, joie: 1 }));
    write(g, left > 1 ? `Encore ${left} essais` : left ? "Dernier essai" : "", CX, 728, { size: 42, color: left < 4 ? j.tons.vif : j.tons.texte });
  });
  const montre = () => DEUX.forEach((i) => j.montre(i, { t: "grille", trouve: [...trouve], vus: [...vus], actif: i === qui }));
  const prend = async () => {
    await j.jusqua(() => file.length > 0, 30);
    const c = file.shift() ?? pick(jeu.map((_, i) => i).filter((i) => !trouve[i] && !vus.includes(i)));
    vus.push(c);
    tourne[c] = j.temps;
    j.sono.jouer("carte", { vol: 0.5 });
    montre();
    await j.attendre(0.24);
    sonne = c;
    j.sono.jouer(`pet_${jeu[c]}`, { pan: ((c % 5) - 2) * 0.3 });
    await j.attendre(0.7);
    // Whoever already knows does not have to wait for the end of the concert.
    await j.jusqua(() => file.length > 0, clamp(j.sono.longueur(`pet_${jeu[c]}`), 0.7, 2.3) - 0.7);
    sonne = -1;
    return c;
  };
  while (left > 0 && trouve.includes(false)) {
    j.joie = [0.3, 0.3];
    montre();
    // The second finger may come while the first card still sings.
    file.length = 0;
    j.ecoute = (i, r) => i === qui && r.r === "choix" && jeu[r.i] && !trouve[r.i] && !vus.includes(r.i) && !file.includes(r.i) && vus.length + file.length < 2 && file.push(r.i);
    const a = await prend(), b = await prend();
    j.ecoute = null;
    left--;
    if (jeu[a] === jeu[b]) {
      trouve[a] = trouve[b] = true;
      fete = j.temps;
      for (const c of [a, b]) j.scene.eclat(...pos(c), TEINTE[jeu[c]], 14, 380);
      await revele(j, true);
      if (random() < 0.6) await j.dire(j.une("paire"), "choc");
      else await j.attendre(0.9);
    } else {
      j.sono.jouer("glisse", { vol: 0.5 });
      await j.attendre(0.7);
      tourne[a] = tourne[b] = j.temps;
    }
    vus.length = 0;
    qui = autre(qui);
  }
  const ok = !trouve.includes(false);
  regardezLeMur(j, ok ? "Quelles oreilles" : "Plus d’essais");
  if (ok) {
    // The whole family says goodbye.
    for (let i = 0; i < N; i += 2) j.sono.jouer("pet_court", { rate: 0.7 + i * 0.09, apres: i * 0.11, vol: 0.8 });
    await j.attendre(1.5);
  }
  return { ok, note: ok ? clamp((left + 3) / 7) : trouve.filter(Boolean).length / 20 };
}

// --- He dances with his back to you ---------------------------------------------------------------
export async function soleil(j: Jeu) {
  const S = 80, loin = [0, 0], vu = [-9, -9], { mino, la } = j.scene, pas_ = [0, 0], tempo = j.marcel.tempo;
  // The version where the music lies: the floor follows the music, and only his back tells the truth.
  const ment = est(j, "ment");
  let danse = true, tourne = 0, over = false, avant = j.temps, vole = -1, prises = 0, bruit = true;
  const bouge = (i: Qui) => {
    const T = j.temps;
    if (over || loin[i] >= 1) return;
    if (danse) {
      loin[i] = min(1, loin[i] + 0.0155);
      pas_[i]++;
      if (loin[i] >= 1) j.sono.jouer("bon"), j.signe(i, "oui"), j.scene.eclat(1300, i ? 690 : 545, j.tons.or, 14);
      return;
    }
    // A hand needs a moment to stop.
    if (T - tourne < 0.95 || T - vu[i] < 3) return;
    vu[i] = T;
    prises++;
    j.joie[i] = -1;
    j.signe(i, "non");
    j.sono.jouer("faux", { vol: 0.7 });
    loin[i] = max(0, loin[i] - 0.22);
    mino.regard = -1;
    if (!j.sono.parole) void j.dire(j.une("mino_vu")).catch(() => 0);
  };
  Object.assign(la, { x: 1392, to: 1392, y: 716, k: 0.66 });
  j.tableau((g, u) => {
    const T = j.temps, dt = min(0.05, T - avant);
    avant = T;
    mino.dos = danse && vole < 0;
    j.scene.minoFait = vole >= 0 ? "vole" : danse ? "danse" : "fige";
    DEUX.forEach((i) => (j.joie[i] = lerp(j.joie[i], 0.4, dt)));
    // A disco floor, that lights up while it may.
    g.save();
    box(g, 580, 400, 950, 390, 28);
    g.fillStyle = "#170a1f";
    g.fill();
    g.clip();
    const beat = floor(T * mino.tempo);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 10; x++) {
      g.fillStyle = (ment ? bruit : danse) && vole < 0 ? ["#ff5d8f", "#ffc94d", "#2ec4a6", "#5cc9ff", "#b794ff"][(x * 3 + y * 7 + beat) % 5] : "#ff3355";
      g.globalAlpha = (ment ? bruit : danse) && vole < 0 ? 0.24 + 0.2 * abs(sin(T * mino.tempo * PI + x)) : 0.12;
      g.fillRect(584 + x * 95, 404 + y * 98, 89, 92);
    }
    g.globalAlpha = 1;
    g.restore();
    write(g, vole >= 0 ? "À vous la pizza !" : ment ? "Quand il tourne le dos !" : danse ? "Avancez !" : "Statue !", CX - (ment ? 30 : 0), 170 + (danse && !ment ? 6 * sin(u * 12) : 0), { size: vole >= 0 ? 100 : ment ? 74 : 128, color: danse || ment || vole >= 0 ? j.tons.or : j.tons.vif, shade: "rgba(0,0,0,.5)" });
    if ((ment ? bruit : danse) && vole < 0) for (let i = 0; i < 5; i++) {
      const v = (T * 0.5 + i / 5) % 1;
      g.globalAlpha = 1 - v;
      write(g, i % 2 ? "♪" : "♫", 1240 + i * 66 + 20 * sin(v * 9), 380 - v * 90, { size: 46, family: "sans-serif", color: j.tons.or });
      g.globalAlpha = 1;
    }
    // The pizza, worth every risk.
    const won = vole >= 0 ? smooth((u - vole) * 1.2) : 0, zx = lerp(1262, 930, won), zy = lerp(745, 560, won), z = 1 + won * 1.1;
    g.save();
    if (won) j.scene.dessineMino(g);
    g.translate(zx, zy);
    g.scale(z, z * (won ? lerp(0.45, 1, won) : 0.45));
    g.fillStyle = "#c9823f";
    disc(g, 0, 0, 58);
    g.fill();
    g.fillStyle = "#ffd15c";
    disc(g, 0, 0, 48);
    g.fill();
    g.fillStyle = "#e2432b";
    for (let i = 0; i < 6; i++) disc(g, cos(i * 1.9) * 28, sin(i * 1.9) * 28, 10), g.fill();
    g.fillStyle = "#3b1c10";
    for (let i = 0; i < 5; i++) disc(g, cos(i * 2.4 + 1) * 17, sin(i * 2.4 + 1) * 17, 4), g.fill();
    g.restore();
    if (!won) j.scene.dessineMino(g);
    DEUX.forEach((i) => {
      const x = lerp(650, 1190, loin[i]), y = i ? 700 : 545, hop = danse ? abs(sin(pas_[i] * 0.9)) * 16 : 0, oops = T - vu[i] < 0.8;
      g.fillStyle = "rgba(0,0,0,.35)";
      disc(g, x, y + 58, 48, 9);
      g.fill();
      tete(g, j.nom(i), x + (oops ? 7 * sin(u * 60) : 0), y - hop, 54, { t: danse ? j.scene.t : 3.3, joie: j.joie[i] });
      if (oops) write(g, "Vu !", x, y - 84, { size: 44, color: j.tons.vif });
    });
  });
  j.tous({ t: "danse" });
  j.ecoute = (i, r) => {
    if (r.r === "secoue") bouge(i);
    // Too small to advance, large enough to be seen.
    else if (r.r === "bouge" && !danse && r.e > 2.6) bouge(i);
  };
  j.compte(S);
  while (!over && j.reste > 0) {
    danse = true;
    const joue = (on: boolean) => ((bruit = on), j.sono.musique(on ? "danse" : null, !on), (j.marcel.tempo = on ? mino.tempo : 0));
    if (!ment) j.sono.musique("danse"), (j.marcel.tempo = mino.tempo);
    else joue(random() < 0.6);
    if (ment) void j.attendre(0.7 + random() * 1.6).then(() => danse && !over && joue(!bruit), () => 0);
    await j.jusqua(() => loin[0] >= 1 && loin[1] >= 1, min(j.reste + 0.05, 2.4 + random() * 3.4));
    if ((loin[0] >= 1 && loin[1] >= 1) || j.reste <= 0) break;
    danse = false;
    tourne = j.temps;
    if (ment) random() < 0.5 && joue(!bruit);
    else (j.marcel.tempo = 0), j.sono.musique(null, true), j.sono.jouer("casse", { vol: 0.25, rate: 0.6 });
    if (random() < 0.3) j.pete("question", "mino", 0.8);
    await j.attendre(min(j.reste + 0.05, 2.3 + random() * 1.4));
    mino.regard = 0;
  }
  over = true;
  j.ecoute = null;
  j.compte(null);
  const ok = loin[0] >= 1 && loin[1] >= 1;
  j.marcel.tempo = tempo;
  if (ok) {
    vole = j.temps - at0(j);
    regardezLeMur(j, "À table !");
    j.sono.musique(null, true);
    j.sono.jouer("applaudit", { vol: 0.7 });
    j.scene.fete(1000, 420, 60);
    await j.dire("mino_vole.0", "choc");
  } else regardezLeMur(j, "Il a tout mangé");
  j.sono.musique(null);
  mino.dos = false;
  Object.assign(la, { x: 1900, to: 1900, y: 836, k: 0.92 });
  return { ok, note: ok ? clamp(1 - prises * 0.12) : (loin[0] + loin[1]) / 5 };
}
/** When what hangs on the wall was hung. */
const at0 = (j: Jeu) => j.pendu;

// --- Films, and two bellies ------------------------------------------------------------------------
export async function zapping(j: Jeu) {
  const MAX = 3, N = 4, got: { i: Qui; at: number }[] = [], { ecran } = j;
  let k = 0, passe = false, titre = "Téléphone sur le ventre";
  const v = new Ventres(j, (i) => {
    if (got.length >= MAX) return;
    got.push({ i, at: j.temps });
    j.joie[i] = 1;
    j.sono.jouer("faux", { vol: 0.5 });
    j.signe(i, "non");
    j.marcel.humeur = "joie";
  });
  j.tableau((g, u) => {
    v.pas(u);
    const { x, y, w, h } = ecran.etat === "vide" ? { x: 580, y: 60, w: 840, h: 472 } : ecran.cadre;
    g.fillStyle = "#120818";
    box(g, x - 22, y - 22, w + 44, h + 44, 30);
    g.fill();
    g.strokeStyle = j.tons.or;
    g.lineWidth = 6;
    g.stroke();
    if (ecran.etat !== "joue") {
      g.save();
      box(g, x, y, w, h, 14);
      g.clip();
      // Snow, as on the televisions of long ago.
      for (let i = 0; i < 260; i++) (g.fillStyle = `rgba(255,255,255,${random() * 0.22})`), g.fillRect(x + random() * w, y + random() * h, 26, 5);
      g.restore();
      write(g, titre, x + w / 2, y + h / 2, { w: w - 40, size: 76, rows: 3, color: j.tons.texte, shade: "rgba(0,0,0,.6)" });
    }
    DEUX.forEach((i) => {
      const cx = CX + (i ? 215 : -215), cy = 728, hot = got.some((q) => q.i === i && j.temps - q.at < 1.6);
      g.fillStyle = hot ? j.tons.vif : j.tons.carte;
      box(g, cx - 205, cy - 50, 410, 100, 50);
      g.fill();
      tete(g, j.nom(i), cx - 154, cy, 42, { t: j.scene.t, joie: hot ? 1 : -0.1 });
      v.courbe(g, i, cx - 96, cy, 270, 30, hot ? "#fff" : j.tons.frais);
    });
    for (let i = 0; i < MAX; i++) (g.globalAlpha = i < got.length ? 1 : 0.4), embleme(g, "rire", 1500, 250 + i * 96, 38, i < got.length ? u : 0);
    g.globalAlpha = 1;
  });
  j.scene.place = { x: 262, y: 830, k: 0.9 };
  j.tous({ t: "calme", mot: "Sur le ventre, et pas un sourire.", non: "Clip suivant" });
  j.ecoute = (i, r) => (r.r === "bouge" ? v.sent(i, r.e) : r.r === "passe" && (passe = true));
  j.compte(6);
  await j.attendre(6);
  j.compte(null);
  v.ouvert = true;
  for (const c of programme(N)) {
    if (got.length >= MAX) break;
    titre = `Clip ${++k}`;
    await j.dire(j.une("clip"), "fier", "montre");
    passe = false;
    ecran.montre(c);
    await j.jusqua(() => ecran.etat === "joue" || ecran.etat === "panne" || passe, 12);
    if (ecran.etat === "joue") {
      const n = got.length;
      await j.jusqua(() => ecran.etat !== "joue" || passe || got.length >= MAX, 42);
      ecran.ferme();
      if (got.length > n && got.length < MAX) await j.dire(j.une("ri"), "joie", "rit");
      continue;
    }
    ecran.ferme();
    if (passe) continue;
    // No film: he has other resources.
    titre = "Hors antenne";
    await j.dire(j.une("clip_panne"), "doute");
    await blague(j);
  }
  v.ouvert = false;
  j.ecoute = null;
  const ok = got.length < MAX;
  regardezLeMur(j, ok ? "Du marbre." : "Vous avez ri.");
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  return { ok, note: 1 - got.length / MAX };
}

/** One of you answers, the other waits. -1: nothing came. */
async function repond(j: Jeu, i: Qui, dit: string, options: string[], s: number, oui = false): Promise<number> {
  let got = -1;
  j.montre(i, { t: "choix", dit, options, ...(oui && { oui: true }) });
  j.ecoute = (k, r) => k === i && r.r === "choix" && got < 0 && options[r.i] && ((got = r.i), j.change(i, { pris: r.i }), j.sono.jouer("pop", son(i)));
  j.compte(s);
  await j.jusqua(() => got >= 0, s);
  j.compte(null);
  j.ecoute = null;
  return got;
}
// --- Noises, with the mouth ------------------------------------------------------------------------
export async function bruiteur(j: Jeu) {
  const N = 6, score: (boolean | null)[] = Array(N).fill(null);
  let qui: Qui = pick(DEUX);
  for (let n = 0; n < N; n++, qui = autre(qui)) {
    const q = j.tire("bruitage", BRUITAGES), options = shuffle([BRUITAGES[q], ...shuffle(BRUITAGES.filter((_, i) => i !== q)).slice(0, 3)].map(maj)), bonne = options.indexOf(maj(BRUITAGES[q])), i = qui;
    let got: [number, number] | null = null, shown = 0;
    j.joie = [0.4, 0.4];
    j.tableau((g, u) => {
      points(g, j, score);
      if (!got) shown = u;
      tete(g, j.nom(i), CX, 232 + 5 * sin(u * 16), 92, { t: j.scene.t, joie: 0.7 });
      g.lineCap = "round";
      g.lineWidth = 9;
      g.strokeStyle = j.tons.or;
      if (!got) for (const s of [-1, 1]) for (let w = 0; w < 3; w++) {
        const v = (u * 1.3 + w / 3) % 1;
        g.globalAlpha = 1 - v;
        g.beginPath();
        g.arc(CX, 232, 112 + v * 130, s > 0 ? -0.5 : PI - 0.5, s > 0 ? 0.5 : PI + 0.5);
        g.stroke();
      }
      g.globalAlpha = 1;
      reponses(g, j, options, u, got, shown, (o) => o === bonne, 480);
    });
    j.montre(i, { t: "carte", dit: "Avec la bouche, sans un mot", mot: BRUITAGES[q], seul: true, reste: 25 });
    if (n < 1) await j.attendre(1);
    const r = await repond(j, autre(i), "C’est quoi, ce bruit ?", options, 25), ok = r === bonne;
    got = i ? [r, -1] : [-1, r];
    await j.attendre(0.4);
    score[n] = ok;
    await revele(j, ok);
    if (random() < 0.7) await j.dire(j.une(ok ? "devine" : "devine_non"), ok ? "choc" : "joie");
    await j.attendre(1);
    const good = score.filter(Boolean).length;
    if (good >= 4 || good + N - n - 1 < 4) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 4, note: n / (score.filter((x) => x !== null).length || 1) };
}

// --- Make me laugh -----------------------------------------------------------------------------------
export async function clown(j: Jeu) {
  const S = 45;
  let qui: Qui = pick(DEUX), n = 0;
  for (let k = 0; k < 2; k++, qui = autre(qui)) {
    const i = qui, o = autre(qui), mot = MISSIONS[j.tire("mission", MISSIONS)];
    let ri = -1;
    const v = new Ventres(j, (w) => w === o && ri < 0 && (ri = j.temps));
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      v.pas(u);
      g.fillStyle = "rgba(255,246,216,.14)";
      g.beginPath();
      for (const [x, y] of [[CX - 60, -10], [CX + 60, -10], [CX + 420, 560], [CX - 420, 560]]) g.lineTo(x, y);
      g.fill();
      carte(g, CX, 260, 860, 270, u, v.ouvert ? j.tons.or : j.tons.carte, () => write(g, v.ouvert ? mot : `${maj(nomDe(j, o))} s’allonge, téléphone sur le ventre`, 0, 4, { w: 780, size: 66, rows: 3, color: v.ouvert ? j.tons.nuit : j.tons.texte }), -0.012);
      tete(g, j.nom(i), CX - 300 + 34 * sin(u * 5), 520 - abs(sin(u * 5)) * 30, 92, { t: j.scene.t, joie: 1 });
      const hot = ri > 0;
      carte(g, CX + 100, 656, 700, 170, u - 0.2, hot ? j.tons.vif : j.tons.carte, () => {
        tete(g, j.nom(o), -262, 0, 60 + (hot ? 6 * sin(u * 30) : 0), { t: j.scene.t, joie: hot ? 1 : -0.4 });
        v.courbe(g, o, -180, 0, 500, 50, hot ? "#fff" : j.tons.frais);
      });
    });
    j.montre(o, { t: "calme", mot: "Sur le ventre. Résistez." });
    j.montre(i, { t: "mur", mot: "Préparez-vous…" });
    j.ecoute = (w, r) => w === o && r.r === "bouge" && v.sent(w, r.e);
    j.compte(6);
    await j.attendre(6);
    v.ouvert = true;
    j.sono.jouer("gong");
    j.montre(i, { t: "carte", dit: "Faites rire l’autre", mot, seul: true, reste: S });
    j.compte(S);
    await j.jusqua(() => ri > 0, S);
    v.ouvert = false;
    j.compte(null);
    j.ecoute = null;
    if (ri > 0) {
      n++;
      await revele(j, true);
      j.sono.jouer("applaudit", { vol: 0.7 });
      j.scene.fete(CX, 300, 50);
      await j.dire(j.une("ri"), "choc", "rit");
    } else {
      j.sono.jouer("pet_timide");
      await j.attendre(0.8);
      await j.dire("flop.2", "doute");
    }
    if (!k) regardezLeMur(j, "On inverse"), await j.dire(j.une("encore"), "joie", "montre"), await j.attendre(1);
  }
  regardezLeMur(j);
  return { ok: n > 0, note: n / 2 };
}

// --- Something is wrong with the microphone ------------------------------------------------------------
const PANNES: Record<Effet, string> = { helium: "Trop d’hélium", eau: "Sous l’eau", lent: "Piles usées", envers: "À l’envers", bouche: "La bouche pleine", abeille: "Une abeille dedans", robot: "Mode robot", caverne: "Au fond d’une grotte", telephone: "Au bout du fil", ivre: "Il a pris un coup", hoquet: "Faux contact", hache: "Dans le désordre", regle: "Déréglé" };
type Epreuve = "phrase" | "reglage" | "paire";
export async function envers(j: Jeu) {
  const ordre: Epreuve[] = shuffle(["phrase", "phrase", "reglage", "paire"] as const), score: (boolean | null)[] = ordre.map(() => null), faites: string[] = [];
  let apres = "";
  /** What his voice looks like, when it is not well. */
  const onde = (g: G, u: number, loud: number, y: number, casse = 1) => {
    g.strokeStyle = j.tons.frais, (g.lineWidth = 8), (g.lineCap = "round"), g.beginPath();
    for (let x = -330; x <= 330; x += 11) g.lineTo(CX + x, y + sin(x * 0.07 + u * 16) * (4 + loud * 46) * cos((x / 330) * 1.5) * (1 - 0.6 * casse + 0.6 * casse * sin(x * 0.19 - u * 9)));
    g.stroke();
  };
  for (let n = 0; n < ordre.length; n++) {
    j.joie = [0.3, 0.3];
    apres = "";
    const ok = await { phrase, reglage, paire }[ordre[n]]();
    score[n] = ok;
    await revele(j, ok);
    if (apres) await j.dire(apres, "fier");
    const [oui, non] = [true, false].map((x) => score.filter((s) => s === x).length);
    await j.attendre(0.5);
    if (oui > 2 || non > 1) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n > 2, note: n / score.filter((x) => x !== null).length };

  /** Badly said, and only once or twice. */
  async function phrase() {
    const q = j.tire("micro", BIZARRE, (b) => !faites.includes(b.effet)), b = BIZARRE[q], options = shuffle([b.dit, ...b.faux]), bonne = options.indexOf(b.dit);
    faites.push(b.effet);
    let got: [number, number] | null = null, shown = 0;
    j.tableau((g, u) => {
      points(g, j, score);
      if (!got) shown = u;
      write(g, got ? "Marcel a dit" : PANNES[b.effet], CX, 178, { size: 74, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
      onde(g, u, got ? 0 : j.marcel.voix, 282);
      reponses(g, j, options, u, got, shown, (i) => i === bonne, 440);
    });
    j.temoin = () => ({ k: "phrase", bonne });
    let r: [number, number] = [-1, -1], fini = false;
    const vote = choisir(j, "Qu’a dit Marcel ?", options, 28);
    vote.then((x) => ((r = x), (fini = true)), () => (fini = true));
    for (let k = 0; k < 3 && !fini; k++) await j.dire(`bizarre.${q}`, "doute", undefined, b.effet), await j.jusqua(() => fini, 2.6);
    await vote;
    if (r[0] !== r[1] && r[0] >= 0 && r[1] >= 0) {
      await j.dire("accord.0", "doute");
      r = await choisir(j, j.camps ? "La même réponse pour tous" : "Une seule réponse, à deux", options, 20);
    }
    j.sono.jouer("revele");
    got = r;
    await j.attendre(0.5);
    apres = `bizarre.${q}`;
    j.juge(bonne);
    return r[0] === bonne && r[1] === bonne;
  }
  /** A knob each: one for how high, one for how clear. By ear. */
  async function reglage() {
    const but = [(random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.5), (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.5)], main = [0, 0], T = 40, ecart = (i: Qui) => abs(main[i] - but[i]);
    let bien = 0, avant = j.temps, fini = false;
    j.sono.boutons = [-but[0], -but[1]];
    j.tableau((g, u) => {
      const dt = clamp(j.temps - avant, 0, 0.05), juste = ecart(0) < 0.09 && ecart(1) < 0.13;
      avant = j.temps;
      if (!fini) bien = juste ? bien + dt : 0;
      const mal = clamp((ecart(0) + ecart(1)) / 1.6);
      points(g, j, score);
      write(g, "Déréglé", CX, 178, { size: 74, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
      onde(g, u * (1 + (main[0] - but[0]) * 0.8), 0.25 + j.marcel.voix, 300, mal);
      DEUX.forEach((i) => {
        const x = CX + (i ? 220 : -220), y = 520, a = main[i] * 2.35, k = back(u * 2 - i * 0.2);
        g.save(), g.translate(x, y), g.scale(k, k);
        g.fillStyle = "rgba(0,0,0,.4)", disc(g, 4, 10, 118), g.fill(), (g.fillStyle = "#3b1c44"), disc(g, 0, 0, 118), g.fill();
        for (let q = 0; q <= 14; q++) (g.fillStyle = "rgba(255,255,255,.45)"), disc(g, sin(-2.35 + (q / 14) * 4.7) * 146, -cos(-2.35 + (q / 14) * 4.7) * 146, 6), g.fill();
        g.save(), g.rotate(a), (g.fillStyle = "#6d3a7a"), disc(g, 0, 0, 92), g.fill(), (g.fillStyle = i ? "#5cc9ff" : "#ff5d8f"), box(g, -9, -88, 18, 56, 9), g.fill(), g.restore();
        tete(g, j.nom(i), 0, 4, 46, { t: j.scene.t, joie: 0.3 });
        write(g, i ? "le brouillard" : "la hauteur", 0, 204, { size: 44, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
        g.restore();
      });
      if (bien > 0.15) write(g, "Bougez plus…", CX, 372, { size: 56 + 14 * min(1, bien), color: j.tons.frais, shade: "rgba(0,0,0,.45)" });
    });
    j.temoin = () => ({ k: "reglage", but, main: [...main] });
    await j.dire(j.une("reglage"), "doute");
    j.tous((i) => ({ t: "molette", dit: i ? "Le brouillard" : "La hauteur" }));
    j.ecoute = (i, r) => {
      if (r.r !== "molette") return;
      main[i] = clamp(Number(r.v) || 0, -1, 1);
      j.sono.boutons[i] = main[i] - but[i];
    };
    void j.dire(`reglage_voix.${j.tire("reglage_voix", REGLAGES)}`, "calme", undefined, "regle").catch(() => 0);
    j.compte(T);
    const ok = await j.jusqua(() => bien > 1.1, T);
    fini = true;
    j.compte(null);
    j.ecoute = null;
    j.sono.tais(), (j.sono.boutons = [0, 0]);
    j.tous({ t: "mur", mot: ok ? "Du velours" : "Aïe" });
    j.sono.jouer(ok ? "bon" : "faux");
    await j.dire(j.une(ok ? "reglage_oui" : "reglage_non"), ok ? "fier" : "doute", undefined, ok ? undefined : "robot");
    return ok;
  }
  /** Two of him at once. One each. */
  async function paire() {
    const q = j.tire("paire", PAIRES), dits = [PAIRES[q][0], PAIRES[q][1]], leurre = shuffle(PAIRES.filter((_, i) => i !== q).flat()).slice(0, 2), options = shuffle([...dits, ...leurre]), bonnes = dits.map((d) => options.indexOf(d));
    let got: [number, number] | null = null, shown = 0;
    j.tableau((g, u) => {
      points(g, j, score);
      if (!got) shown = u;
      write(g, got ? "Ils ont dit" : "Deux Marcel", CX, 178, { size: 74, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
      const v = got ? 0 : j.marcel.voix;
      onde(g, u, v, 268, 0.2), onde(g, -u * 1.2, v, 300, 1);
      reponses(g, j, options, u, got, shown, (i) => bonnes.includes(i), 440);
    });
    j.temoin = () => ({ k: "paire", bonnes });
    await j.dire(j.une("paire"), "choc");
    let r: [number, number] = [-1, -1], fini = false;
    const vote = choisir(j, "Une phrase chacun, pas la même !", options, 30);
    vote.then((x) => ((r = x), (fini = true)), () => (fini = true));
    for (let k = 0; k < 4 && !fini; k++) await j.dire(`paire_a.${q}`, "doute", undefined, undefined, `paire_b.${q}`), await j.jusqua(() => fini, 2.2);
    await vote;
    j.sono.jouer("revele");
    got = r;
    await j.attendre(0.7);
    j.juge(bonnes);
    return bonnes.includes(r[0]) && bonnes.includes(r[1]) && r[0] !== r[1];
  }
}

// --- By eye --------------------------------------------------------------------------------------------
export async function louche(j: Jeu) {
  const score: (boolean | null)[] = [null, null, null], contre = est(j, "duel");
  for (let n = 0; n < 3; n++) {
    // Against Marcel: how wrong he is decides how wrong one may be.
    const q = j.tire("chiffre", CHIFFRES), c = CHIFFRES[q], T = contre ? 1.3 + random() ** 1.6 * 2.4 : 1.7, haut = c.vrai * T <= c.max && random() < 0.5, lui = max(0, round(haut ? c.vrai * T : c.vrai / T));
    const got: (number | null)[] = [null, null], place = (v: number) => CX - 400 + 800 * (Math.log(clamp(v, 0, c.max) + 1) / Math.log(c.max + 1));
    let phase = 0, since = 0, moy = 0;
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      points(g, j, score);
      enonce(g, j, c.dit, u, 212, 70);
      const v = j.temps - since;
      if (!phase) {
        DEUX.forEach((i) => {
          const x = CX + (i ? 190 : -190);
          carte(g, x, 520, 330, 250, u - 0.2 - i * 0.1, j.fait[i] ? j.tons.frais : j.tons.carte, () => {
            tete(g, j.nom(i), 0, -34, 62, { t: j.scene.t, joie: j.fait[i] ? 1 : 0.1 });
            write(g, j.fait[i] ? "Noté" : "…", 0, 78, { size: 46, color: j.fait[i] ? j.tons.nuit : j.tons.texte });
          }, (i ? 1 : -1) * 0.015);
        });
        if (contre) binette(g, CX - 220, 740, 58 * back(u * 2 - 0.8), j.scene.t), u > 1 && write(g, "Marcel a son chiffre", CX + 80, 744, { size: 40, color: "#ff8fb4", shade: "rgba(0,0,0,.4)" });
        return;
      }
      const y = 560, bon = moy <= c.vrai * T && moy >= c.vrai / T;
      g.lineCap = "round";
      g.strokeStyle = "rgba(0,0,0,.45)";
      g.lineWidth = 26;
      g.beginPath();
      g.moveTo(CX - 400, y);
      g.lineTo(CX + 400, y);
      g.stroke();
      if (phase > 1) {
        const k = smooth(v * 2);
        g.strokeStyle = j.tons.frais;
        g.beginPath();
        g.moveTo(lerp(place(c.vrai), place(c.vrai / T), k), y);
        g.lineTo(lerp(place(c.vrai), place(min(c.max, c.vrai * T)), k), y);
        g.stroke();
        if (contre) binette(g, place(lui), y + 66, 46, j.scene.t), write(g, nombre(lui), place(lui) + (place(lui) > CX ? -150 : 150), y + 66, { size: 40, color: "#ff8fb4", shade: "rgba(0,0,0,.5)" });
        write(g, `${nombre(c.vrai)} ${c.unite}`, clamp(place(c.vrai), CX - 250, CX + 250), y + (contre ? 180 : 142), { size: 82 * back(v * 2.4), color: j.tons.frais, shade: "rgba(0,0,0,.45)" });
      }
      DEUX.forEach((i) => {
        const a = got[i];
        if (a === null) return;
        const x = lerp(place(a), place(moy), phase > 1 || v > 1.4 ? smooth((phase > 1 ? 1 : v - 1.4) * 2) : 0), k = back(v * 2.2 - i * 0.4 + (phase > 1 ? 9 : 0));
        tete(g, j.nom(i), x + (phase > 1 || v > 1.4 ? (i ? 30 : -30) : 0), y - 64, 44 * k, { t: j.scene.t, joie: phase > 1 ? (bon ? 1 : -0.7) : 0.3 });
        if (phase === 1 && v < 1.4) write(g, nombre(a), x, y - 142 - (i ? 0 : 52), { size: 46 * k, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      });
      if (phase > 1 || v > 1.7) write(g, `Votre moyenne : ${nombre(moy)}`, CX, y - 160, { size: 50, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
    });
    j.fait = [false, false];
    j.tous({ t: "nombre", dit: c.dit, max: c.max, unite: c.unite });
    j.ecoute = (i, r) => {
      if (r.r !== "nombre" || got[i] !== null || !Number.isFinite(r.v)) return;
      got[i] = clamp(round(r.v), 0, 99999999);
      j.fait[i] = true;
      j.sono.jouer("pop", son(i));
      j.montre(i, { t: "mur", mot: nombre(got[i]!) });
    };
    void j.dire(`chiffre.${q}`, "doute", "montre").catch(() => 0);
    j.compte(40);
    await j.jusqua(() => got[0] !== null && got[1] !== null, 40);
    j.compte(null);
    j.ecoute = null;
    j.fait = [false, false];
    const l = got.filter((x): x is number => x !== null);
    moy = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
    phase = 1;
    since = j.temps;
    j.sono.jouer("roule");
    await j.attendre(2.9);
    phase = 2;
    since = j.temps;
    j.sono.jouer("revele");
    await j.attendre(0.6);
    const ok = l.length > 0 && moy <= c.vrai * T && moy >= c.vrai / T;
    score[n] = ok;
    await revele(j, ok);
    await j.dire(`reponse.${q}`, "fier");
    if (contre) await j.dire(j.une(ok ? "mieux_oui" : "mieux_non"), ok ? "choc" : "joie", ok ? "secoue" : "rit");
    await j.attendre(0.7);
    if (n === 1 && score[0] === score[1]) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 2, note: n / score.filter((x) => x !== null).length };
}

// --- The truth, or a pack of lies ------------------------------------------------------------------------
export async function detecteur(j: Jeu) {
  const N = 4, score: (boolean | null)[] = Array(N).fill(null);
  let qui: Qui = pick(DEUX);
  for (let n = 0; n < N; n++, qui = autre(qui)) {
    const q = j.tire("aveu", AVEUX, (a) => (j.epice && n > 1 ? !!a.epice : !a.epice)), vrai = random() < 0.5, i = qui, o = autre(qui);
    let got = -2, shown = 0;
    j.joie = [0.2, 0.2];
    j.tableau((g, u) => {
      points(g, j, score);
      enonce(g, j, AVEUX[q].dit, u, 214, 66);
      if (got < -1) shown = u;
      const v = u - shown, flip = clamp(v * 2.2), needle = got < -1 ? 0.7 * sin(u * 3.1) * sin(u * 1.7) : lerp(0, vrai ? -0.85 : 0.85, back(v * 1.4));
      // A dial that knows nothing, but shakes with conviction.
      g.save();
      g.translate(CX, 668);
      g.fillStyle = "#fff6e2";
      g.beginPath();
      g.arc(0, 0, 250, PI, TAU);
      g.fill();
      for (const [a, b, col] of [[PI, PI * 1.42, "#2ec4a6"], [PI * 1.42, PI * 1.58, "#ffd23f"], [PI * 1.58, TAU, "#ff5d8f"]] as const) {
        g.strokeStyle = col;
        g.lineWidth = 34;
        g.beginPath();
        g.arc(0, 0, 214, a, b);
        g.stroke();
      }
      write(g, "Vrai", -120, -44, { size: 46, color: "#17806b" });
      write(g, "Pipeau", 118, -44, { size: 46, color: "#c12a55" });
      g.rotate(needle * 1.15);
      g.fillStyle = "#2b1230";
      g.beginPath();
      g.moveTo(-9, 0);
      g.lineTo(0, -206);
      g.lineTo(9, 0);
      g.fill();
      disc(g, 0, 0, 22);
      g.fill();
      g.restore();
      tete(g, j.nom(i), CX - 372, 560, 88, { t: j.scene.t, joie: got < -1 ? 0.1 : flip && !vrai ? 1 : 0.6 });
      tete(g, j.nom(o), CX + 372, 560, 88, { t: j.scene.t, joie: got < -1 ? -0.1 : j.joie[o], oeil: -1 });
      write(g, "raconte", CX - 372, 684, { size: 38, color: j.tons.or });
      write(g, "renifle", CX + 372, 684, { size: 38, color: j.tons.frais });
      if (got >= 0) pastille(g, got ? "Pipeau" : "Vrai", CX + 372, 440, got ? j.tons.vif : j.tons.frais, j.tons.nuit, 38);
    });
    j.montre(i, { t: "carte", dit: vrai ? "Dites la vérité, l’air coupable" : "Inventez tout, l’air innocent", mot: vrai ? "vrai" : "pipeau", seul: true, reste: 50 });
    void j.dire(`aveu.${q}`, "doute", "montre").catch(() => 0);
    const r = await repond(j, o, "Alors ?", ["Vrai", "Pipeau"], 50, true), ok = r === (vrai ? 0 : 1);
    j.sono.tais();
    j.sono.jouer("roule");
    await j.attendre(1.2);
    got = r;
    j.sono.jouer("revele");
    if (!vrai) j.sono.jouer("pet_question", { apres: 0.35 });
    await j.attendre(0.7);
    score[n] = ok;
    await revele(j, ok);
    await j.dire(j.une(ok ? "devine" : "devine_non"), ok ? "choc" : "joie");
    await j.attendre(0.8);
    const good = score.filter(Boolean).length;
    if (good >= 3 || good + N - n - 1 < 3) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 3, note: n / (score.filter((x) => x !== null).length || 1) };
}

// --- Words, before it blows ---------------------------------------------------------------------------------
export async function coussin(j: Jeu) {
  const chaine = est(j, "marabout"), BUT = chaine ? 12 : 14, vent = new Nuage();
  let qui: Qui = pick(DEUX), n = 0, essai = 0, gagne = false;
  for (; essai < 2 && !gagne; essai++) {
    const q = chaine ? j.tire("chaine", CHAINES) : j.tire("theme", THEMES, (x) => j.epice || !x.epice), dit = chaine ? `${CHAINES[q]}…` : THEMES[q].dit;
    let debut = -1, meche = 9, boum = -9, avant = j.temps, dernier = -9;
    n = 0;
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      const T = j.temps, dt = min(0.05, T - avant), live = debut > 0 && boum < 0, w = live ? clamp((T - debut) / meche) : 0, gone = boum > 0 ? T - boum : -1;
      avant = T;
      vent.step(dt);
      enonce(g, j, dit, u, 156, 62);
      const r = 118 + w * w * 92 - max(0, 1 - (T - dernier) * 4) * 22, shake = w > 0.6 ? (w - 0.6) * 20 : 0;
      if (gone < 0) {
        g.save();
        g.translate(CX + shake * sin(u * 70), 480 + shake * cos(u * 63));
        g.rotate(0.05 * sin(u * 3));
        g.scale(1 + 0.02 * sin(u * 5), 1 - 0.02 * sin(u * 5));
        g.fillStyle = "#b3203a";
        g.beginPath();
        g.moveTo(-26, r * 0.8);
        g.lineTo(-40, r + 62);
        g.quadraticCurveTo(0, r + 82, 40, r + 62);
        g.lineTo(26, r * 0.8);
        g.fill();
        g.fillStyle = w > 0.72 && u % 0.3 < 0.15 ? "#ff8a5c" : "#ff4d6b";
        disc(g, 0, 0, r * 1.12, r);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.3)";
        disc(g, -r * 0.45, -r * 0.5, r * 0.3, r * 0.15, -0.6);
        g.fill();
        write(g, "Prout", 0, -r * 0.12, { size: r * 0.52, color: "#ffe9d6" });
        write(g, String(BUT - n), 0, r * 0.42, { size: r * 0.42, color: "#7a1238" });
        g.restore();
      }
      vent.draw(g);
      DEUX.forEach((i) => {
        const on = i === qui && live, x = CX + (i ? 372 : -372);
        g.fillStyle = on ? j.tons.or : "rgba(0,0,0,.3)";
        disc(g, x, 480, 100 + (on ? 6 * sin(u * 10) : 0));
        g.fill();
        tete(g, j.nom(i), x, 480 - (on ? abs(sin(u * 8)) * 8 : 0), 84, { t: j.scene.t, joie: gone > 0 ? -1 : on ? (w > 0.6 ? -0.6 : 0.6) : 0.2 });
        if (on) write(g, "un mot !", x, 622, { size: 44, color: j.tons.or });
      });
      compteur(g, j, n, 0, 770);
    });
    const montre = () => DEUX.forEach((i) => j.montre(i, { t: "tampon", actif: i === qui, dit }));
    regardezLeMur(j, chaine ? "Le début de la chaîne" : "Écoutez le thème");
    await j.dire(`${chaine ? "chaine" : "theme"}.${q}`, "fier", "montre");
    await j.attendre(0.4);
    debut = j.temps;
    if (chaine) meche = 12;
    j.sono.jouer("gong");
    montre();
    j.ecoute = (i, r) => {
      if (i !== qui || r.r !== "ok" || j.temps - debut < 0.7) return;
      n++;
      dernier = debut = j.temps;
      meche = chaine ? max(6, 12 - n * 0.45) : max(4.2, 9 - n * 0.36);
      j.sono.jouer("gonfle", { rate: 0.9 + n * 0.03, pan: son(i).pan });
      if (n >= BUT) return;
      qui = autre(qui);
      montre();
    };
    await j.jusqua(() => n >= BUT || j.temps - debut > meche, 200);
    j.ecoute = null;
    gagne = n >= BUT;
    if (gagne) break;
    boum = j.temps;
    j.sono.jouer("pet_bouquet");
    j.scene.secousse = 1.4;
    for (let k = 0; k < 4; k++) vent.souffle(CX, 480, k % 2 ? 1 : -1, 20, 2 + k * 0.4);
    j.scene.eclat(CX, 480, "#ff4d6b", 30, 700);
    DEUX.forEach((i) => j.signe(i, "non"));
    regardezLeMur(j, "PROUT");
    j.marcel.humeur = "choc";
    await j.attendre(2.4);
    if (!essai) await j.dire(j.une("pardon"), "joie", "rit"), await j.attendre(0.6);
  }
  regardezLeMur(j, gagne ? "Quel débit !" : "Pouah");
  return { ok: gagne, note: gagne ? (essai ? 0.65 : 1) : n / 30 };
}
