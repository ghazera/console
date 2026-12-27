// Two crafts that ask for a light hand: a face to be pulled, a marshmallow to be turned.
import { back, box, clamp, cos, disc, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { BASSE, borne, cadre, HAUTE, masque, modele, neutre, ressemble, type Forme } from "./masque";
import { bilanGuimauve, CRAME, CUIT, guimauveNeuve, PARTS, rotit, type Guimauve } from "./cuisson";
import { autre, CX, points, son } from "./outils";
import { tete } from "./tetes";
import { est, rafale } from "./versions";

// --- A new face -------------------------------------------------------------------------------------
const TITRES = ["Marcel au réveil", "Marcel et le fisc", "Marcel amoureux", "Marcel a marché sur un Lego", "Marcel en photo d’identité", "Marcel goûte les huîtres", "Marcel a vu sa facture", "Marcel fait un selfie", "Marcel sort de chez le dentiste", "Marcel, dimanche soir"];
export async function lifting(j: Jeu) {
  const S = [24, 22, 26], memoire = est(j, "memoire"), BUT = memoire ? 0.68 : 0.74, titres = shuffle(TITRES), notes: number[] = [], score: (boolean | null)[] = [null, null, null];
  let but = neutre(), lui: Forme = neutre(), vu: Forme = neutre(), de = j.temps, cache = false, compte = -1, montre = -9, cri = 0, haut: Qui = pick(DEUX), avant = j.temps, n = 0;
  const vit: Forme = neutre();
  j.scene.place = { x: 214, y: 812, k: 0.8 };
  j.tableau((g) => {
    const T = j.temps, u = T - de, dt = clamp(T - avant, 0, 0.05);
    avant = T;
    // Rubber: it goes past the mark, then comes back.
    for (let i = 0; i < 16; i++) (vit[i] += ((lui[i] - vu[i]) * 260 - vit[i] * 17) * dt), (vu[i] += vit[i] * dt);
    points(g, j, score, 810);
    write(g, titres[n], CX + 10, 128, { size: 56, w: 790, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
    const pan = (x: number, f: Forme, fond: string, nom: string, voile: boolean, t: number) => {
      cadre(g, x, 456, 440, 500, u - (x > 1000 ? 0.12 : 0), fond, () => {
        g.fillStyle = "rgba(255,255,255,.1)";
        for (let i = 0; i < 12; i++) g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 420, (i / 12) * TAU, ((i + 0.5) / 12) * TAU), g.fill();
        g.save();
        g.translate(-14, -6);
        g.scale(1.55, 1.55);
        masque(g, f, t);
        g.restore();
        if (!voile) return;
        const k = smooth((T - cacheDe) * 2.4);
        g.fillStyle = "#5a1236";
        for (let i = 0; i < 8; i++) (g.fillStyle = i % 2 ? "#8e1c4c" : "#a82459"), g.fillRect(-222 + i * 55.5, -252, 57, 504 * k);
        write(g, "?", 0, lerp(-400, 6, k), { size: 260, color: "#ffd76a" });
      });
      g.fillStyle = "#c98f2a";
      box(g, x - 96, 726, 192, 40, 8);
      if (u > 0.4) g.fill(), write(g, nom, x, 747, { size: 27, color: "#2b1230" });
    };
    pan(744, but, "#3f7f8c", "Le modèle", cache, 0.2);
    pan(1284, vu, "#7a4a8c", "Marcel", false, T);
    // Who holds what: a head on each half.
    DEUX.forEach((i) => tete(g, j.nom(i), 1546, i === haut ? 330 : 590, 36, { t: j.scene.t, joie: j.joie[i] }));
    g.strokeStyle = "rgba(255,255,255,.35)";
    g.lineWidth = 3;
    g.setLineDash([10, 10]);
    g.beginPath(), g.moveTo(1068, 462), g.lineTo(1504, 462);
    if (compte < 0) g.stroke();
    g.setLineDash([]);
    if (compte >= 0) {
      const e = smooth((T - montre) / 1.3), v = Math.round(compte * 100 * e), k = back((T - montre) * 3), good = compte >= BUT;
      g.save();
      g.translate(CX + 14, 470);
      g.rotate(-0.08);
      g.scale(k, k);
      g.fillStyle = "rgba(0,0,0,.35)";
      disc(g, 6, 12, 118);
      g.fill();
      g.fillStyle = e < 1 ? "#fff6e2" : good ? j.tons.frais : j.tons.vif;
      disc(g, 0, 0, 118 + (e >= 1 ? 6 * max(0, 1 - (T - montre - 1.3) * 3) : 0));
      g.fill();
      write(g, `${v} %`, 0, 6, { size: 82, color: "#2b1230" });
      g.restore();
    }
  });
  j.seuls = true;
  let cacheDe = -9;
  for (n = 0; n < 3; n++) {
    but = modele();
    lui = neutre();
    de = j.temps;
    cache = false;
    compte = -1;
    haut = autre(haut);
    j.joie = [0.4, 0.4];
    j.sono.jouer("carte");
    if (n === 2 && !memoire) void j.dire("de_memoire.0", "fier").catch(() => 0);
    let dit = 0, sale = false;
    j.tous((i) => ({ t: "lifting", part: i === haut ? 0 : 1, p: lui.map((x) => Math.round(x * 100) / 100), dit: titres[n], reste: S[n] }));
    j.ecoute = (i, r) => {
      if (r.r !== "tire" || !(i === haut ? HAUTE : BASSE).includes(r.h) || !Number.isFinite(r.x + r.y)) return;
      const [x, y] = borne(r.x, r.y), d = Math.abs(lui[r.h * 2] - x) + Math.abs(lui[r.h * 2 + 1] - y);
      [lui[r.h * 2], lui[r.h * 2 + 1]] = [x, y];
      sale = true;
      cri += d;
      if (cri > 0.5 && j.temps - dit > 0.12) (cri = 0), (dit = j.temps), j.sono.jouer("tire", { vol: 0.4, rate: 0.8 + random() * 0.7, pan: 0.35 });
    };
    j.temoin = () => ({ but, haut, lui });
    j.compte(S[n]);
    const fin = j.temps + S[n];
    let plainte = fin - S[n] * 0.55;
    while (j.temps < fin) {
      await j.attendre(0.16);
      // Each sees the other's half move: a few times a second is plenty.
      if (sale) (sale = false), DEUX.forEach((i) => j.change(i, { p: lui.map((x) => Math.round(x * 100) / 100) }));
      if ((n === 2 || memoire) && !cache && fin - j.temps < S[n] - (memoire ? 5 - n * 0.6 : 7)) (cache = true), (cacheDe = j.temps), j.sono.jouer("glisse", { rate: 0.8 });
      if (j.temps > plainte) (plainte = 1e9), n < 2 && void j.dire(j.une("tire_moi"), "choc", "secoue").catch(() => 0);
      if (fin - j.temps > 1.6 && ressemble(but, lui) > 0.985) break;
    }
    j.compte(null);
    j.ecoute = null;
    j.tous({ t: "mur", mot: "Alors ?" });
    if (cache) (cache = false), j.sono.jouer("glisse");
    j.sono.jouer("roule", { vol: 0.5 });
    await j.attendre(0.4);
    const v = ressemble(but, lui), ok = v >= BUT;
    compte = v;
    montre = j.temps;
    for (let k = 0; k < 12; k++) j.sono.jouer("tic", { apres: k * 0.1, rate: 0.9 + k * 0.05, vol: 0.4 });
    await j.attendre(1.35);
    notes.push(v);
    score[n] = ok;
    j.joie = ok ? [1, 1] : [-0.6, -0.6];
    j.sono.jouer(ok ? "bon" : "faux");
    DEUX.forEach((i) => j.signe(i, ok ? "oui" : "non"));
    if (ok) j.scene.fete(1284, 380, 40);
    await j.dire(j.une(ok ? "lifte" : "lifte_non"), ok ? "tendre" : "choc");
    await j.attendre(0.4);
    if (score.filter((x) => x === false).length > 1) break;
  }
  n = min(n, 2);
  j.temoin = null;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  return { ok: score.filter(Boolean).length > 1, note: notes.reduce((a, b) => a + b, 0) / 3 };
}

// --- By the fire --------------------------------------------------------------------------------------
const couleur = (c: number) => {
  const arrets: [number, number[]][] = [[0, [255, 250, 243]], [0.4, [255, 232, 190]], [CUIT, [246, 190, 104]], [0.95, [214, 132, 56]], [CRAME, [132, 70, 32]], [1.6, [52, 32, 30]], [9, [30, 22, 26]]];
  const i = max(1, arrets.findIndex(([x]) => x >= c)), [x0, a] = arrets[i - 1], [x1, b] = arrets[i], k = clamp((c - x0) / (x1 - x0));
  return `rgb(${a.map((v, q) => Math.round(lerp(v, b[q], k))).join(",")})`;
};
/** Seen along the skewer: all its skin at once. */
export function dessineGuimauve(g: G, m: Guimauve, x: number, y: number, r: number, t: number) {
  const { crame, dore } = bilanGuimauve(m), mal = m.feu > 0.3 || crame > 0.3;
  g.save();
  g.translate(x, y);
  // Its other end, further away.
  g.fillStyle = "rgba(0,0,0,.25)";
  disc(g, r * 0.2, -r * 0.16, r * 1.04);
  g.fill();
  for (let i = 0; i < PARTS; i++) {
    const a = m.a + (i / PARTS) * TAU, d = TAU / PARTS / 2 + 0.03;
    g.fillStyle = couleur(m.c[i]);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, r, a - d, a + d);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,.18)";
  disc(g, -r * 0.3, -r * 0.62, r * 0.3, r * 0.13, -0.4);
  g.fill();
  g.fillStyle = "#fffaf4";
  disc(g, 0, 0, r * 0.7);
  g.fill();
  g.fillStyle = "rgba(255,190,200,.35)";
  disc(g, 0, r * 0.12, r * 0.6, r * 0.5);
  g.fill();
  // It does not turn with the rest: it would be sick.
  const INK = "#2b1230";
  g.fillStyle = g.strokeStyle = INK;
  g.lineWidth = r * 0.055;
  g.lineCap = "round";
  for (const d of [-1, 1]) {
    if (mal) g.beginPath(), g.moveTo(d * r * 0.34, -r * 0.2), g.lineTo(d * r * 0.16, -r * 0.1), g.lineTo(d * r * 0.34, 0), g.stroke();
    else if (dore > 0.6) g.beginPath(), g.arc(d * r * 0.25, -r * 0.06, r * 0.1, PI, 0), g.stroke();
    else disc(g, d * r * 0.25, -r * 0.1, r * 0.075, (t * 0.4 + x) % 1 > 0.95 ? r * 0.015 : r * 0.1), g.fill();
    g.fillStyle = "rgba(255,120,150,.55)";
    disc(g, d * r * 0.42, r * 0.1, r * 0.1, r * 0.07);
    g.fill();
    g.fillStyle = INK;
  }
  g.beginPath();
  if (mal) disc(g, 0, r * 0.24, r * 0.12, r * (0.1 + 0.04 * sin(t * 30))), g.fill();
  else g.arc(0, r * 0.1, r * 0.16, 0.2, PI - 0.2), g.stroke();
  // The part that burns, burns.
  if (m.feu > 0.05) for (let i = 0; i < PARTS; i++) if (m.c[i] > CRAME) flamme(g, cos(m.a + (i / PARTS) * TAU) * r * 0.98, sin(m.a + (i / PARTS) * TAU) * r * 0.98, r * 0.42 * m.feu, t * 1.7 + i, 0);
  g.restore();
}
function flamme(g: G, x: number, y: number, h: number, t: number, vent: number) {
  for (const [k, c] of [[1, "#ff5a1f"], [0.68, "#ff9f1c"], [0.36, "#ffe36b"]] as const) {
    const w = h * 0.4 * k, e = h * k * (1 + 0.14 * sin(t * 9 + k * 4)), dx = vent * h * 0.7 * k + sin(t * 6 + k * 2) * h * 0.09;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.9, y - e * 0.5, x + dx, y - e);
    g.quadraticCurveTo(x + w * 1.05, y - e * 0.45, x + w, y);
    g.quadraticCurveTo(x, y + w * 0.7, x - w, y);
    g.fill();
  }
}
export async function guimauve(j: Jeu) {
  const S = [32, 30], score: (boolean | null)[] = [null, null, null, null], tempete = est(j, "tempete");
  let bourrasque = 0;
  let m = DEUX.map(guimauveNeuve), avant = j.temps, feu = 1, alerte = -9, ouvert = false, vent = 0, ventVers = 0, flambee = false, juge = -9, tour = 0, gresille = 0, cran = [0, 0];
  const haut = (h: number) => lerp(330, 474, smooth(h));
  j.scene.place = { x: 216, y: 812, k: 0.82 };
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.05), montee = clamp((T - alerte) / 0.9);
    avant = T;
    // Before it jumps, a fire crouches.
    feu = lerp(feu, flambee ? (montee < 1 ? 0.5 : 2.5) : 1, 1 - Math.exp(-dt * (flambee && montee >= 1 ? 16 : 5)));
    if (tempete && ouvert && T > bourrasque) {
      bourrasque = T + 3.2 + random() * 1.6, (ventVers = -Math.sign(ventVers || random() - 0.5) * (0.9 + random() * 0.7));
      j.sono.jouer("expire", { vol: 0.7, rate: 0.7 + random() * 0.3, pan: -Math.sign(ventVers) * 0.4 }), (j.scene.secousse = max(j.scene.secousse, 0.12));
    }
    vent = lerp(vent, ventVers, 1 - Math.exp(-dt * (tempete ? 3 : 1.6)));
    if (ouvert) m.forEach((x, i) => {
      const f0 = x.feu;
      rotit(x, dt, (tour ? 0.31 : 0.27) * (feu > 1.4 ? feu * 1.8 : 1), vent * 0.8);
      if (x.feu > f0 + 0.5) j.sono.jouer("flambe", { vol: 0.8, ...son(i as Qui) }), j.signe(i as Qui, "non");
    });
    if (ouvert && m.some((x) => x.h > 0.6) && (gresille -= dt) < 0) (gresille = 0.5), j.sono.jouer("gresille", { vol: 0.35 * min(1.6, feu), rate: 0.9 + random() * 0.25 });
    points(g, j, score, 96);
    // Night, a ring of stones, and the only light there is.
    const glow = g.createRadialGradient(CX, 690, 30, CX, 640, 560);
    glow.addColorStop(0, `rgba(255,170,70,${0.42 + 0.1 * sin(u * 11) + 0.12 * (feu - 1)})`), glow.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = glow;
    g.fillRect(420, 90, 1180, 760);
    for (let i = 0; i < 11; i++) flamme(g, CX - 330 + i * 66, 742, (118 + 46 * sin(i * 1.7) + 14 * sin(u * 7 + i * 2)) * lerp(1, feu, 0.8) * (1 - Math.abs(i - 5) * 0.07), u + i * 0.7, vent);
    g.lineCap = "round";
    for (const [a, b, c] of [[-300, 40, "#5b341f"], [-120, -30, "#6e4128"], [120, 34, "#5b341f"], [290, -26, "#6e4128"]] as const) (g.strokeStyle = c), (g.lineWidth = 34), g.beginPath(), g.moveTo(CX + a - 90, 756 + b * 0.3), g.lineTo(CX + a + 90, 756 - b * 0.3), g.stroke(), (g.strokeStyle = `rgba(255,${120 + 40 * sin(u * 5 + a)},40,.8)`), (g.lineWidth = 6), g.stroke();
    for (let i = 0; i < 13; i++) (g.fillStyle = i % 2 ? "#6d6474" : "#837a8b"), disc(g, CX - 408 + i * 68, 792 + 6 * sin(i * 2.4), 40, 25), g.fill();
    for (let i = 0; i < 16; i++) {
      const v = (u * (0.22 + (i % 5) * 0.05) + i * 0.37) % 1;
      g.fillStyle = `rgba(255,${170 + (i % 3) * 30},90,${(1 - v) * 0.9})`;
      disc(g, CX - 330 + ((i * 97) % 660) + vent * 260 * v + sin(v * 9 + i) * 16, 700 - v * 420, 3.4 * (1 - v * 0.5));
      g.fill();
    }
    DEUX.forEach((i) => {
      const x = CX + (i ? 190 : -190), y = haut(m[i].h) + 3 * sin(u * 2 + i * 2), b = bilanGuimauve(m[i]), R = 101;
      // The skewer goes away from you, towards your hand.
      g.strokeStyle = "#8a5a34";
      g.lineWidth = 13;
      g.beginPath();
      g.moveTo(x + (i ? 40 : -40), y - 34);
      g.lineTo(x + (i ? 210 : -210), y - 154);
      g.stroke();
      dessineGuimauve(g, m[i], x, y, R, u);
      const hx = x + (i ? 206 : -206), hy = y - 150;
      tete(g, j.nom(i), hx, hy, 54, { t: j.scene.t, joie: m[i].feu > 0.3 ? -1 : j.joie[i] });
      // How much of it is right.
      g.lineWidth = 11;
      for (const [c, q0, q1] of [["rgba(255,255,255,.2)", 0, 1], ["#ffb347", 0, b.dore], ["#3a2430", 1 - b.crame, 1]] as const) if (q1 - q0 > 0.01) (g.strokeStyle = c), g.beginPath(), g.arc(hx, hy, 66, -PI / 2 + q0 * TAU, -PI / 2 + q1 * TAU), g.stroke();
      // The first time, one is told when to stop.
      if (ouvert && !tour && !flambee && m[i].bas && b.dore >= 0.92) write(g, "Stop !", x, y - 8, { size: 64 + 5 * sin(u * 12), color: j.tons.or, shade: "rgba(0,0,0,.7)" });
      if (juge > 0) {
        const k = back((T - juge - i * 0.5) * 3.4), ok = b.dore >= 0.7 && b.crame < 0.2;
        if (k > 0) g.save(), g.translate(x, y - 8), g.rotate(i ? 0.12 : -0.12), g.scale(k, k), write(g, ok ? "Dorée !" : b.crame >= 0.2 ? "Cramée !" : "Pas cuite !", 0, 0, { size: 74, w: 330, rows: 1, color: ok ? j.tons.or : j.tons.vif, shade: "rgba(0,0,0,.75)" }), g.restore();
      }
    });
    if (tempete) rafale(g, vent, T);
    if (flambee) write(g, "Lâchez !", CX, 214, { size: 108 + 8 * sin(u * 30), color: j.tons.vif, shade: "rgba(0,0,0,.7)" });
    else if (Math.abs(ventVers) > 0.1 && ouvert) write(g, ventVers > 0 ? "Vent  →" : "←  Vent", CX, 158, { size: 42, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
  });
  j.seuls = true;
  for (tour = 0; tour < 2; tour++) {
    m = DEUX.map(guimauveNeuve);
    juge = -9;
    vent = ventVers = 0;
    j.joie = [0.5, 0.5];
    cran = [0, 0];
    j.tous({ t: "broche", reste: S[tour] });
    j.ecoute = (i, r) => {
      if (r.r !== "broche" || !Number.isFinite(r.d)) return;
      const d = clamp(r.d, -1.2, 1.2);
      m[i].bas = r.p;
      m[i].a += d;
      cran[i] += Math.abs(d);
      if (cran[i] > 0.7) (cran[i] = 0), j.sono.jouer("tic", { vol: 0.16, rate: 1.7 + random() * 0.3, ...{ pan: son(i).pan } });
    };
    j.temoin = () => ({ m, flambee, vent });
    ouvert = true;
    j.compte(S[tour]);
    const fin = j.temps + S[tour], quand = tour ? [5, 11.5, 18, 24] : [8.5, 17, 24.5];
    if (tour && !tempete) quand.splice(1, 0, 8.5);
    // Both golden, and both out of the fire: nobody has to wait.
    let servi = -1;
    const pret = () => {
      if (m.some((x) => x.bas || bilanGuimauve(x).dore < 0.92)) return (servi = -1), false;
      if (servi < 0) servi = j.temps;
      return j.temps - servi > 1.3;
    };
    while (j.temps < fin) {
      const next = quand.shift() ?? S[tour];
      if ((await j.jusqua(pret, max(0.01, fin - S[tour] + next - j.temps))) || next === S[tour]) break;
      if (tour && !tempete && next === 8.5) {
        ventVers = pick([-1, 1]);
        j.sono.jouer("expire", { vol: 0.6 });
        void j.dire("vent.0", "doute").catch(() => 0);
        continue;
      }
      flambee = true;
      alerte = j.temps;
      j.sono.jouer("alarme", { vol: 0.35, rate: 1.2 });
      if (next < 10 && !tour) void j.dire(j.une("flambe"), "choc").catch(() => 0);
      await j.attendre(0.95);
      j.sono.jouer("flambe");
      j.scene.secousse = 0.3;
      await j.attendre(1.5);
      flambee = false;
    }
    ouvert = false;
    j.ecoute = null;
    j.compte(null);
    m.forEach((x) => ((x.bas = false), (x.feu = 0), (x.h = 0)));
    j.tous({ t: "mur", mot: "À point ?" });
    j.sono.jouer("roule", { vol: 0.4 });
    await j.attendre(0.5);
    juge = j.temps;
    let bons = 0;
    for (const i of DEUX) {
      await j.attendre(0.2);
      const b = bilanGuimauve(m[i]), ok = b.dore >= 0.7 && b.crame < 0.2;
      score[tour * 2 + i] = ok;
      bons += Number(ok);
      j.joie[i] = ok ? 1 : -0.8;
      j.signe(i, ok ? "oui" : "non");
      j.sono.jouer(ok ? "bon" : "faux", son(i));
      if (ok) j.scene.eclat(CX + (i ? 190 : -190), 340, j.tons.or, 26, 380);
      await j.attendre(0.35);
    }
    await j.dire(j.une(bons ? "dore" : "crame"), bons ? "tendre" : "choc");
    await j.attendre(0.5);
    if (score.filter((x) => x === false).length > 1) break;
  }
  j.temoin = null;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  const n = score.filter(Boolean).length;
  return { ok: n > 2, note: n / 4 };
}
