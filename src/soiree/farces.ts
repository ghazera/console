// Twelve more rounds, less serious than the first ones.
import { abs, back, box, clamp, cos, disc, exp, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, TEXTE, write, type G } from "./pinceau";
import { Nuage } from "./asterion";
import { programme } from "./clips";
import { CORPS, HT, L, portrait } from "./corps";
import { aventure, distances, pas } from "./dedale";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { embleme } from "./objets";
import { autre, blague, choisir, compteur, CX, deNom, enonce, maj, nomDe, pastille, points, regardezLeMur, reponses, revele, son, Ventres, vies, type Souvenir } from "./outils";
import type { Son } from "./sono";
import { tete } from "./tetes";
import { AVEUX, BIZARRE, BRUITAGES, CHIFFRES, GRIMACES, MISSIONS, PETS, POEMES, THEMES, type Pet } from "./textes";

const { round } = Math, nombre = (n: number) => String(round(n)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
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

// --- A throne, no paper --------------------------------------------------------------------------
function rouleau(g: G, x: number, y: number, r: number) {
  g.fillStyle = "#fff";
  box(g, x - r * 0.75, y - r * 0.6, r * 1.5, r * 1.3, r * 0.2);
  g.fill();
  disc(g, x, y - r * 0.6, r * 0.75, r * 0.34);
  g.fillStyle = "#eef2fa";
  g.fill();
  g.fillStyle = "#b08a5e";
  disc(g, x, y - r * 0.6, r * 0.26, r * 0.12);
  g.fill();
  g.fillStyle = "#fff";
  g.fillRect(x + r * 0.45, y - r * 0.5, r * 0.3, r * 1.7);
}
export async function labyrinthe(j: Jeu) {
  const S = 99, l = 7, h = 5, A = 112, X = CX - (l * A) / 2, Y = 122, { m, depart, papier, trone, trous } = aventure(l, h), centre = (c: number) => [X + (c % l + 0.5) * A, Y + (floor(c / l) + 0.5) * A] as const;
  let jambes: Qui = pick(DEUX), ici = depart, but = papier, base = depart, a = false, fin: boolean | null = null, fou = -9, mord = -9, tombe = -9, dernier = -9, prochain = 7, avant = j.temps;
  const at = j.temps, pos = [...centre(depart)], pieds: number[] = [depart], cogne: { c: number; d: number; t: number }[] = [], vent = new Nuage(), ouverts = new Set<number>();
  const montre = () => {
    j.montre(jambes, { t: "fleches", reste: j.reste });
    j.montre(autre(jambes), { t: "plan", l, murs: m.murs.join(""), ici, but, trous, papier: a, reste: j.reste });
  };
  const arrive = async () => {
    if (!a) {
      a = true;
      base = papier;
      but = trone;
      jambes = autre(jambes);
      j.sono.jouer("papier");
      j.scene.eclat(...centre(papier), "#ffffff", 20, 420);
      DEUX.forEach((i) => j.signe(i, "oui"));
      montre();
      void j.dire(j.une("encore"), "joie").catch(() => 0);
    } else fin = true;
  };
  const va = (d: number) => {
    const T = j.temps;
    if (fin !== null || T - dernier < 0.15 || T - tombe < 1) return;
    dernier = T;
    if (T - fou < 6) d = (d + 2) % 4;
    const n = pas(m, ici, d);
    if (n === ici) {
      mord = T;
      cogne.push({ c: ici, d, t: T });
      j.sono.jouer("pop", { rate: 0.55, vol: 0.8 });
      j.scene.secousse = max(j.scene.secousse, 0.25);
      return;
    }
    ici = n;
    pieds.push(n);
    j.sono.jouer("sabots", { vol: 0.35, rate: 1.5 + random() * 0.3 });
    if (trous.includes(n)) {
      tombe = T;
      ouverts.add(n);
      j.sono.jouer("trappe");
      j.signe(jambes, "non");
      if (j.chrono) j.chrono.fin -= 6;
      ici = base;
    }
    j.change(autre(jambes), { ici });
    if (n === but) void arrive();
  };
  j.tableau((g, u) => {
    const T = j.temps, dt = min(0.05, T - avant), [tx, ty] = T - tombe < 0.55 ? centre([...ouverts].pop()!) : centre(ici), chute = clamp((T - tombe) / 0.55), W2 = l * A, H2 = h * A;
    avant = T;
    vent.step(dt);
    const k = 1 - exp(-dt * 16);
    pos[0] = lerp(pos[0], tx, k);
    pos[1] = lerp(pos[1], ty, k);
    if (fin === null && T - at > prochain) {
      // He calls for help, in his own way; and it is strong enough to turn heads.
      const [mx, my] = centre(trone), far = Math.hypot(mx - pos[0], my - pos[1]) / A;
      prochain = T - at + 15 + random() * 5;
      fou = T;
      j.sono.jouer(`pet_${pick(["tuba", "cathedrale", "mouille", "moteur"] as const)}`, { vol: clamp(1.25 - far * 0.11, 0.3, 1), pan: clamp((mx - pos[0]) / 400, -0.9, 0.9) });
      vent.souffle(mx, my, mx > pos[0] ? -1 : 1, 26, 2.2);
      if (random() < 0.75) void j.dire(j.une("mino_secours")).catch(() => 0);
    }
    g.save();
    g.fillStyle = "#1a0d1f";
    box(g, X - 16, Y - 16, W2 + 32, H2 + 32, 22);
    g.fill();
    g.clip();
    for (let c = 0; c < l * h; c++) {
      const [x, y] = centre(c);
      g.fillStyle = (c + floor(c / l)) % 2 ? "#7b5a73" : "#8a6780";
      g.fillRect(x - A / 2, y - A / 2, A, A);
      g.fillStyle = "rgba(0,0,0,.12)";
      const s = (c * 37) % 5;
      if (s === 0) disc(g, x + 22, y + 26, 12, 7), g.fill();
      if (s === 1) g.fillRect(x - 36, y - 30, 22, 5), g.fillRect(x - 30, y - 22, 12, 5);
      if (ouverts.has(c)) (g.fillStyle = "#140a18"), disc(g, x, y, 36, 30), g.fill();
    }
    pieds.slice(-14).forEach((c, i, all) => {
      const [x, y] = centre(c);
      g.globalAlpha = (i / all.length) * 0.3;
      g.fillStyle = "#fff6e2";
      disc(g, x - 9, y + 24, 6, 9);
      g.fill();
      disc(g, x + 9, y + 32, 6, 9);
      g.fill();
    });
    g.globalAlpha = 1;
    if (!a) rouleau(g, centre(papier)[0], centre(papier)[1] + 4 * sin(u * 4), 28);
    g.strokeStyle = "#e9cfa8";
    g.lineWidth = 13;
    g.lineCap = "round";
    g.beginPath();
    for (let c = 0; c < l * h; c++) {
      const [x, y] = centre(c), d = A / 2;
      if (!(m.murs[c] & 1) && c % l < l - 1) g.moveTo(x + d, y - d), g.lineTo(x + d, y + d);
      if (!(m.murs[c] & 2) && c < l * (h - 1)) g.moveTo(x - d, y + d), g.lineTo(x + d, y + d);
    }
    g.stroke();
    // One candle, for all that.
    const q = 1 + 0.03 * sin(u * 11) + 0.02 * sin(u * 23), [px, py] = pos, big = fin ? 900 : 178 * q, dark = g.createRadialGradient(px, py, big * 0.25, px, py, big);
    dark.addColorStop(0, "rgba(15,6,20,0)");
    dark.addColorStop(0.6, "rgba(15,6,20,.5)");
    dark.addColorStop(1, "rgba(15,6,20,.985)");
    g.fillStyle = dark;
    g.fillRect(X - 20, Y - 20, W2 + 40, H2 + 40);
    for (const b of cogne) {
      const v = 1 - (T - b.t) / 5;
      if (v <= 0) continue;
      const [x, y] = centre(b.c), d = A / 2, [ax, ay, bx, by] = [[-d, -d, d, -d], [d, -d, d, d], [-d, d, d, d], [-d, -d, -d, d]][b.d];
      g.globalAlpha = v;
      g.strokeStyle = j.tons.vif;
      g.lineWidth = 13;
      g.beginPath();
      g.moveTo(x + ax, y + ay);
      g.lineTo(x + bx, y + by);
      g.stroke();
    }
    g.globalAlpha = 1;
    const kick = max(0, 1 - (T - mord) * 6) * 9, size = chute < 1 ? 38 * (1 - smooth(chute * 1.2)) : 38 * back((T - tombe - 0.55) * 4);
    g.save();
    g.translate(px + kick * sin(u * 60), py);
    g.rotate(T - fou < 6 ? 0.5 * sin(u * 5) : chute < 1 ? chute * 5 : 0);
    tete(g, j.nom(jambes), 0, 0, max(1, size), { t: j.scene.t, joie: T - fou < 6 ? -1 : 0.5 });
    if (a) rouleau(g, 30, 22, 15);
    g.restore();
    vent.draw(g);
    g.restore();
    g.strokeStyle = j.tons.or;
    g.lineWidth = 7;
    box(g, X - 16, Y - 16, W2 + 32, H2 + 32, 22);
    g.stroke();
    const sick = T - fou < 6;
    write(g, sick ? "Ça tourne ! Tout est à l’envers !" : a ? "Au trône !" : "Trouvez le papier", CX, 64, { size: 50, color: sick ? "#b6e052" : j.tons.or, shade: "rgba(0,0,0,.45)" });
    write(g, `Jambes : ${nomDe(j, jambes)}   ·   Plan : ${nomDe(j, autre(jambes))}`, CX, 736, { size: 32, family: TEXTE, weight: 650, color: j.tons.texte });
  });
  j.compte(S);
  montre();
  j.ecoute = (i, r) => i === jambes && r.r === "va" && [0, 1, 2, 3].includes(r.d) && va(r.d);
  await j.jusqua(() => fin !== null || j.reste <= 0, S + 1);
  j.ecoute = null;
  j.compte(null);
  const ok = !!fin, d = distances(m, ici)[but];
  fin = ok;
  regardezLeMur(j, ok ? "Sauvé !" : "Trop tard…");
  const { la, mino } = j.scene;
  mino.allure = "assis";
  j.sono.jouer(ok ? "bon" : "faux");
  const t0 = j.temps;
  let vu = t0;
  j.tableau((g, u) => {
    const dt = min(0.05, j.temps - vu);
    vu = j.temps;
    mino.allure = ok && u > 0.5 ? "content" : "assis";
    mino.step(dt);
    g.save();
    box(g, CX - 380, 60, 760, 700, 30);
    g.fillStyle = "#3f7f95";
    g.fill();
    g.clip();
    g.strokeStyle = "rgba(255,255,255,.14)";
    g.lineWidth = 3;
    for (let x = 0; x < 11; x++) g.strokeRect(CX - 380 + x * 76, 60, 0, 520);
    for (let y = 0; y < 8; y++) g.strokeRect(CX - 380, 60 + y * 74, 760, 0);
    g.fillStyle = "#2a5a6c";
    g.fillRect(CX - 380, 590, 760, 200);
    g.save();
    g.translate(CX, 712);
    g.scale(0.92, 0.92);
    mino.draw(g);
    g.restore();
    if (ok) rouleau(g, CX + 210, 250 + min(1, u * 1.4) * 40 - abs(sin(u * 5)) * 22, 40);
    g.restore();
  });
  la.x = la.to = 1900;
  await j.dire(ok ? j.une("mino_merci") : "mino_secours.2", ok ? "choc" : "doute");
  await j.attendre(0.8);
  return { ok, note: ok ? 0.65 + 0.35 * clamp(1 - (t0 - at) / S) : clamp(0.4 - d * 0.03) };
}

// --- He dances with his back to you ---------------------------------------------------------------
export async function soleil(j: Jeu) {
  const S = 80, loin = [0, 0], vu = [-9, -9], { mino, la } = j.scene, pas_ = [0, 0], tempo = j.marcel.tempo;
  let danse = true, tourne = 0, over = false, avant = j.temps, vole = -1, prises = 0;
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
      g.fillStyle = danse && vole < 0 ? ["#ff5d8f", "#ffc94d", "#2ec4a6", "#5cc9ff", "#b794ff"][(x * 3 + y * 7 + beat) % 5] : "#ff3355";
      g.globalAlpha = danse && vole < 0 ? 0.24 + 0.2 * abs(sin(T * mino.tempo * PI + x)) : 0.12;
      g.fillRect(584 + x * 95, 404 + y * 98, 89, 92);
    }
    g.globalAlpha = 1;
    g.restore();
    write(g, vole >= 0 ? "À vous la pizza !" : danse ? "Avancez !" : "Statue !", CX, 170 + (danse ? 6 * sin(u * 12) : 0), { size: vole >= 0 ? 100 : 128, color: danse || vole >= 0 ? j.tons.or : j.tons.vif, shade: "rgba(0,0,0,.5)" });
    if (danse && vole < 0) for (let i = 0; i < 5; i++) {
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
    j.sono.musique("danse");
    j.marcel.tempo = mino.tempo;
    await j.jusqua(() => loin[0] >= 1 && loin[1] >= 1, min(j.reste + 0.05, 2.4 + random() * 3.4));
    if ((loin[0] >= 1 && loin[1] >= 1) || j.reste <= 0) break;
    danse = false;
    tourne = j.temps;
    j.marcel.tempo = 0;
    j.sono.musique(null, true);
    j.sono.jouer("casse", { vol: 0.25, rate: 0.6 });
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

// --- Say cheese --------------------------------------------------------------------------------------
export async function photo(j: Jeu, garde: (s: Souvenir) => void) {
  let vraies = 0;
  const corps = shuffle(CORPS);
  for (let k = 0; k < 2; k++) {
    const mot = GRIMACES[j.tire("grimace", GRIMACES)], got: (HTMLImageElement | null)[] = [null, null], bits: string[][] = [[], []], done = [false, false];
    let dev = 0, rates = 0, tirages: HTMLCanvasElement[] = [];
    j.tableau((g, u) => {
      if (!tirages.length) {
        carte(g, CX, 300, 860, 330, u, j.tons.carte, () => {
          write(g, "Faites la tête", 0, -100, { size: 44, color: j.tons.or });
          write(g, mot, 0, 24, { w: 770, size: 76, rows: 3, color: j.tons.texte });
        }, -0.012);
        DEUX.forEach((i) => {
          const x = CX + (i ? 200 : -200);
          embleme(g, "photo", x, 610, done[i] ? 60 : 84 + 3 * sin(u * 5 + i), u);
          tete(g, j.nom(i), x + 92, 560, 42, { t: j.scene.t, joie: done[i] ? 1 : 0.2 });
        });
        return;
      }
      DEUX.forEach((i) => {
        const v = u - dev - i * 1.1;
        if (v < 0) return;
        const z = back(v * 1.8), x = CX + (i ? 222 : -222);
        g.save();
        g.translate(x, 400 + (1 - z) * 260);
        g.rotate((i ? 0.035 : -0.035) + (1 - z) * (i ? 0.7 : -0.7) + 0.012 * sin(u * 2 + i));
        g.scale(1.02, 1.02);
        g.fillStyle = "rgba(0,0,0,.4)";
        g.fillRect(-194, -290, 404, 606);
        g.fillStyle = "#fffaf0";
        g.fillRect(-202, -300, 404, 606);
        g.drawImage(tirages[i], -184, -282, 368, (368 * HT) / L);
        write(g, maj(nomDe(j, i)), 0, 260, { size: 42, color: "#2b1230" });
        g.restore();
        g.fillStyle = `rgba(255,255,255,${0.9 * max(0, 1 - v * 3)})`;
        g.fillRect(-400, -100, 2400, 1100);
      });
    });
    j.tous({ t: "photo", dit: mot });
    j.ecoute = (i, r) => {
      if (done[i]) return;
      if (r.r === "passe") return void (done[i] = j.fait[i] = true);
      if (r.r !== "photo" || typeof r.d !== "string" || !(r.sur >= 1 && r.sur <= 8) || !(r.k >= 0 && r.k < r.sur) || r.d.length > 50000) return;
      if (!r.k) bits[i] = [];
      bits[i][r.k] = r.d;
      if (bits[i].filter((x) => x !== undefined).length < r.sur) return;
      const url = bits[i].join("");
      bits[i] = [];
      // Never a word lost: a picture that is none is asked for again.
      const ratee = () => !done[i] && j.change(i, { encore: ++rates });
      if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) return ratee();
      const img = new Image();
      img.onerror = ratee;
      img.onload = () => {
        if (done[i]) return;
        got[i] = img;
        done[i] = j.fait[i] = true;
        j.sono.jouer("photo", son(i));
        j.montre(i, { t: "mur", mot: "Dans la boîte" });
      };
      img.src = url;
    };
    j.compte(90);
    await j.jusqua(() => done[0] && done[1], 90);
    j.compte(null);
    j.ecoute = null;
    j.fait = [false, false];
    regardezLeMur(j);
    j.sono.jouer("roule");
    await j.attendre(1.3);
    dev = j.temps - at0(j);
    tirages = DEUX.map((i) => portrait(corps[(k * 2 + i) % corps.length], got[i], j.nom(i)));
    j.sono.jouer("photo");
    j.sono.jouer("photo", { apres: 1.1, pan: 0.4 });
    await j.attendre(1.9);
    j.joie = [1, 1];
    j.sono.jouer("applaudit", { vol: 0.7 });
    j.scene.fete(CX, 280, 60);
    await j.dire(j.une("clic"), "choc", "montre");
    DEUX.forEach((i) => got[i] && (vraies++, garde({ photo: tirages[i], mot })));
    await j.attendre(2.4);
  }
  return { ok: true, note: vraies ? 1 : 0.4 };
}

// --- Something is wrong with the microphone ------------------------------------------------------------
const PANNES = { helium: "Trop d’hélium", eau: "Sous l’eau", lent: "Piles usées", envers: "À l’envers", bouche: "La bouche pleine" };
export async function envers(j: Jeu) {
  const score: (boolean | null)[] = [null, null, null], faites: string[] = [];
  for (let n = 0; n < 3; n++) {
    const q = j.tire("micro", BIZARRE, (b) => !faites.includes(b.effet)), b = BIZARRE[q], options = shuffle([b.dit, ...b.faux]), bonne = options.indexOf(b.dit);
    faites.push(b.effet);
    let got: [number, number] | null = null, shown = 0;
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      points(g, j, score);
      if (!got) shown = u;
      const loud = got ? 0 : j.marcel.voix;
      write(g, got ? "Marcel a dit" : PANNES[b.effet], CX, 178, { size: 74, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
      g.strokeStyle = j.tons.frais;
      g.lineWidth = 8;
      g.lineCap = "round";
      g.beginPath();
      for (let x = -330; x <= 330; x += 11) g.lineTo(CX + x, 282 + sin(x * 0.07 + u * 16) * (4 + loud * 46) * cos((x / 330) * 1.5) * (0.6 + 0.4 * sin(x * 0.19 - u * 9)));
      g.stroke();
      reponses(g, j, options, u, got, shown, (i) => i === bonne, 440);
    });
    let r: [number, number] = [-1, -1];
    const dit = () => j.dire(`bizarre.${q}`, "doute", undefined, b.effet), vote = choisir(j, "Qu’a dit Marcel ?", options, 28);
    let fini = false;
    vote.then((x) => ((r = x), (fini = true)), () => (fini = true));
    for (let k = 0; k < 3 && !fini; k++) await dit(), await j.jusqua(() => fini, 2.6);
    await vote;
    if (r[0] !== r[1] && r[0] >= 0 && r[1] >= 0) {
      await j.dire("accord.0", "doute");
      r = await choisir(j, "Une seule réponse, à deux", options, 20);
    }
    const ok = r[0] === bonne && r[1] === bonne;
    j.sono.jouer("revele");
    got = r;
    await j.attendre(0.5);
    score[n] = ok;
    await revele(j, ok);
    await j.dire(`bizarre.${q}`, "fier");
    await j.attendre(0.8);
    if (n === 1 && score[0] === score[1]) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 2, note: n / score.filter((x) => x !== null).length };
}

// --- By eye --------------------------------------------------------------------------------------------
export async function louche(j: Jeu) {
  const score: (boolean | null)[] = [null, null, null], T = 1.7;
  for (let n = 0; n < 3; n++) {
    const q = j.tire("chiffre", CHIFFRES), c = CHIFFRES[q], got: (number | null)[] = [null, null], place = (v: number) => CX - 400 + 800 * (Math.log(clamp(v, 0, c.max) + 1) / Math.log(c.max + 1));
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
        write(g, `${nombre(c.vrai)} ${c.unite}`, clamp(place(c.vrai), CX - 250, CX + 250), y + 142, { size: 82 * back(v * 2.4), color: j.tons.frais, shade: "rgba(0,0,0,.45)" });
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
  const BUT = 14, vent = new Nuage();
  let qui: Qui = pick(DEUX), n = 0, essai = 0, gagne = false;
  for (; essai < 2 && !gagne; essai++) {
    const q = j.tire("theme", THEMES, (x) => j.epice || !x.epice), { dit } = THEMES[q];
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
    regardezLeMur(j, "Écoutez le thème");
    await j.dire(`theme.${q}`, "fier", "montre");
    await j.attendre(0.4);
    debut = j.temps;
    j.sono.jouer("gong");
    montre();
    j.ecoute = (i, r) => {
      if (i !== qui || r.r !== "ok" || j.temps - debut < 0.7) return;
      n++;
      dernier = debut = j.temps;
      meche = max(4.2, 9 - n * 0.36);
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
