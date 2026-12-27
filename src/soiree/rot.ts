// A village, a microphone, and what one had for dinner.
import { Cine } from "./cinema";
import { demande, REFUS } from "./demande";
import { DEUX, type Qui } from "./jeu";
import { CAMP, cote } from "./joute";
import { autre, CX, son, type Manche } from "./outils";
import { arbre, bout, CHOSES, habitant, maison, patate, type Qui as Habitant } from "./papier";
import { back, clamp, cos, disc, floor, lerp, max, min, random, sin, write, type G } from "./pinceau";
import { degats, Rot, titre } from "./rots";
import { tete } from "./tetes";
import { rond } from "./traits";

interface Objet {
  x: number;
  y: number;
  /** How it is held to the ground: the light ones go first. */
  poids: number;
  peins: (g: G, t: number, peur: number) => void;
  /** Meuh, or crash. */
  bruit: "vitre" | "ecroule" | "meuh" | "couac" | "bois";
  vol?: { de: number; vx: number; vy: number; vr: number };
  /** Built again, just now. */
  de?: number;
}
const gens = (q: Habitant, s = 1.05) => (g: G, t: number, peur: number) => habitant(g, q, 0, 0, s, t, { joie: peur > 0.05 ? -1 : 0.6, parle: peur > 0.3 });
const village = (): Objet[] => [
  { x: 560, y: 664, poids: 5, bruit: "ecroule", peins: (g) => maison(g, -80, 0, 160, 180, "#f0d6a8", "#c25a3a", { mot: "PAIN" }) },
  { x: 770, y: 664, poids: 8, bruit: "ecroule", peins: (g) => (bout(g, "#e8dcc8", -55, -330, 55, -328, 57, 0, -56, 0), bout(g, "#6b7a9c", -70, -324, 0, -470, 69, -322), bout(g, "#ffd23f", -5, -520, 5, -520, 5, -466, -5, -466), bout(g, "#ffd23f", -20, -506, 20, -506, 20, -497, -20, -497), patate(g, "#fff8ea", 0, -268, 30, 30, 13), bout(g, "#7a4a2a", -23, -80, 23, -80, 23, 0, -23, 0)) },
  { x: 1070, y: 664, poids: 9, bruit: "ecroule", peins: (g) => (maison(g, -125, 0, 250, 250, "#ffe9b8", "#5c6a8a", { mot: "MAIRIE" }), bout(g, "#2f5fd0", 2, -430, 24, -430, 24, -390, 2, -390), bout(g, "#fff", 24, -430, 46, -430, 46, -390, 24, -390), bout(g, "#e2343f", 46, -430, 68, -430, 68, -390, 46, -390), bout(g, "#8f97ab", -3, -432, 3, -432, 3, -350, -3, -350)) },
  { x: 1340, y: 664, poids: 4, bruit: "ecroule", peins: (g) => maison(g, -75, 0, 150, 160, "#d9b3e0", "#8a4a6a") },
  { x: 1510, y: 668, poids: 5, bruit: "vitre", peins: (g) => maison(g, -65, 0, 130, 210, "#bfe0d2", "#3a6a5a", { mot: "BAR" }) },
  { x: 665, y: 668, poids: 3, bruit: "bois", peins: (g) => arbre(g, 0, 0, 1) },
  { x: 912, y: 668, poids: 3, bruit: "bois", peins: (g) => arbre(g, 0, 0, 0.85) },
  { x: 1240, y: 668, poids: 3, bruit: "bois", peins: (g) => arbre(g, 0, 0, 1.1) },
  { x: 640, y: 780, poids: 1, bruit: "vitre", peins: (g) => (g.save(), g.scale(1.3, 1.3), CHOSES.cone(g), g.restore()) },
  { x: 760, y: 800, poids: 2, bruit: "meuh", peins: gens("vache") },
  { x: 900, y: 790, poids: 1, bruit: "couac", peins: gens("pigeon", 0.95) },
  { x: 1030, y: 805, poids: 2, bruit: "couac", peins: gens("maire") },
  { x: 1170, y: 790, poids: 2, bruit: "couac", peins: gens("mamie") },
  { x: 1320, y: 810, poids: 3, bruit: "vitre", peins: (g) => (g.save(), g.scale(1.25, 1.25), CHOSES.tracteur(g), g.restore()) },
  { x: 1470, y: 800, poids: 2, bruit: "couac", peins: gens("gendarme") },
];
export const rot: Manche["joue"] = async (j) => {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Faites « beuh »", actif: true }))) return REFUS;
  const premier = floor(random() * 2) as Qui, ESSAIS = 3, notes: number[][] = [[], []], l = village(), debris: { x: number; y: number; vx: number; vy: number; de: number; c: string; r: number }[] = [], vagues: { de: number; f: number }[] = [];
  let qui: Qui = premier, v = 0, lisse = 0, on = false, r = new Rot(), dit = "", ditDe = -9, marcel = 0, avant = j.temps;
  const total = (i: Qui) => notes[i].reduce((a, x) => a + x, 0), virgule = (x: number) => x.toFixed(1).replace(".", ",");
  const debout = () => l.filter((o) => !o.vol).sort((a, b) => a.poids - b.poids);
  const envole = (o: Objet, f: number) => {
    o.vol = { de: j.temps, vx: 420 + 90 * f + 260 * random(), vy: -520 - 60 * f - 260 * random(), vr: (random() - 0.35) * 9 };
    j.sono.jouer(o.bruit === "meuh" ? "meuh" : o.bruit === "couac" ? "couac" : o.bruit === "vitre" ? "vitre" : o.bruit === "bois" ? "craque" : "ecroule", { vol: 0.8, pan: (o.x - 800) / 1000 });
    if (o.poids > 3) j.sono.jouer("vitre", { vol: 0.5 });
    for (let i = 0; i < 9 + o.poids * 2; i++) debris.push({ x: o.x + (random() - 0.5) * 120, y: o.y - random() * 40 * o.poids, vx: 200 + 700 * random(), vy: -200 - 600 * random(), de: j.temps, c: ["#c25a3a", "#fff6e2", "#5c6a8a", "#ffcf3f", "#8a5a2a"][i % 5], r: 7 + 16 * random() });
  };
  /** Mille ans d'histoire, back on its feet in a second. */
  const rebatit = () => l.filter((o) => o.vol).forEach((o, k) => ((o.vol = undefined), (o.de = j.temps + 0.1 + k * 0.045), k % 3 || void j.attendre(0.1 + k * 0.045).then(() => j.sono.jouer("poc", { vol: 0.4, rate: 0.9 + 0.03 * k })).catch(() => 0)));
  const cine = new Cine(j);
  cine.plan = { ou: "terrain", qui: [] };
  cine.cadre = { x: 452, y: 176, w: 1096, h: 616 };
  cine.dessus = (g, t) => {
    const now = j.temps, d = clamp(now - avant, 0, 0.05), souffle = on ? lisse : 0;
    avant = now, (lisse = lerp(lisse, on ? v : 0, 1 - Math.exp(-d * 14)));
    if (on && lisse > 0.14 && (!vagues.length || now - vagues[vagues.length - 1].de > 0.09)) vagues.push({ de: now, f: lisse });
    if (on) cine.tremble = max(cine.tremble, lisse * 0.55);
    for (const o of l) {
      const p = o.vol;
      if (p) {
        const u = now - p.de, x = o.x + p.vx * u, y = o.y + p.vy * u + 620 * u * u, k = 1 + u * 0.25;
        if (u > 2.6) continue;
        g.save(), g.translate(x, y - 60), g.rotate(p.vr * u), g.scale(k, k), g.translate(0, 60), o.peins(g, t, 1), g.restore();
      } else {
        const loin = clamp((o.x - 300) / 1300), f = souffle * (1 - 0.4 * loin);
        const bas = 560 * (1 - back(clamp((now - (o.de ?? -9)) * 2.6)));
        if (now < (o.de ?? -9)) continue;
        g.save(), g.translate(o.x + (f > 0.1 ? 5 * f * sin(now * 60 + o.x) : 0), o.y + bas), g.transform(1, 0, -0.32 * f * (o.poids < 4 ? 1.3 : 0.6), 1, 0, 0), o.peins(g, t, f), g.restore();
      }
    }
    // Wind you could cut with a knife: green, of course.
    for (const w of vagues) {
      const u = now - w.de, a = clamp(1 - u / 1.1);
      if (a <= 0) continue;
      g.save(), g.translate(330, 600), (g.strokeStyle = `rgba(168,224,106,${0.75 * a * w.f})`), (g.lineWidth = 16 + 40 * w.f * (1 - a)), (g.lineCap = "round"), g.beginPath(), g.arc(0, 0, 60 + u * 1250, -0.5, 0.42), g.stroke(), g.restore();
      if (w.f > 0.3) for (let i = 0; i < 3; i++) { const q = -0.45 + ((w.de * 997 + i * 0.31) % 0.85), R = 80 + u * (900 + i * 190); g.globalAlpha = a * 0.8, patate(g, i % 2 ? "#c9ef8f" : "#a8e06a", 330 + cos(q) * R, 600 + sin(q) * R, 14 + 26 * w.f, 12 + 20 * w.f, 9, w.de), (g.globalAlpha = 1); }
    }
    while (vagues.length && now - vagues[0].de > 1.2) vagues.shift();
    for (const p of debris) { const u = now - p.de; if (u < 1.8) g.save(), g.translate(p.x + p.vx * u, p.y + p.vy * u + 700 * u * u), g.rotate(u * 9 + p.r), g.fillStyle = p.c, g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.8), g.restore(); }
    // The instrument.
    const gonfle = on ? 1 + 0.2 * souffle : 1, x = 190, y = 610, R = 150 * gonfle * back(clamp((now - tour) * 2.6));
    if (!marcel) {
      g.save(), g.translate(x + (on ? 6 * souffle * sin(now * 70) : 0), y), rond(g, "rgba(30,14,30,.3)", 0, 210, 130, 22), rond(g, CAMP[qui], 0, 0, R * 1.1), tete(g, j.nom(qui), 0, 0, R, { t, joie: on ? 1 : 0.3 });
      if (souffle > 0.05) { const o = clamp(souffle * 1.3); g.save(), g.translate(R * 0.06, R * 0.4), g.fillStyle = "#4a0f22", disc(g, 0, 0, R * (0.14 + 0.3 * o), R * (0.08 + 0.36 * o)), g.fill(), rond(g, "#ff5d7a", 0, R * 0.2 * o, R * 0.2 * o, R * 0.1 * o), g.restore(); }
      g.restore();
    }
    // Its measure, on the side of the picture.
    const f = r.force, h = 560;
    bout(g, "#fff6e2", 1492, 130, 1572, 126, 1574, 726, 1490, 730);
    for (let i = 0; i <= 10; i++) g.fillStyle = "#2a1c26", g.fillRect(1496, 712 - (i / 10) * h - 2, i % 5 ? 14 : 28, 4);
    const c = f > 8 ? "#e2343f" : f > 5 ? "#ff9f1c" : "#7bbf4a", hh = (f / 10) * h;
    if (on || dit) bout(g, c, 1530, 712 - hh, 1562, 712 - hh + 5, 1563, 714, 1529, 714), write(g, virgule(f), 1532, 712 - hh - 26, { size: 44, color: "#2a1c26" });
    if (dit) { const q = back(clamp((now - ditDe) * 3.4)); g.save(), g.translate(800, 210), g.scale(q, q), g.rotate(-0.03), bout(g, "#ff5d8f", -548, -100, 540, -106, 554, 100, -542, 106), bout(g, "#fff6e2", -526, -80, 520, -84, 532, 78, -520, 84), write(g, dit, 0, 4, { size: 92, w: 980, rows: 1, color: "#2a1c26" }), g.restore(); }
  };
  let tour = j.temps;
  cine.autour = (g) => {
    j.horloge = 236;
    DEUX.forEach((i) => {
      const x = CX + cote(i) * 480, ici = i === qui && !marcel;
      g.fillStyle = ici ? CAMP[i] : "rgba(0,0,0,.42)", bout(g, ici ? CAMP[i] : "#3a1f36", i ? x - 380 : x - 52, 52, i ? x + 52 : x + 380, 50, i ? x + 54 : x + 382, 134, i ? x - 378 : x - 54, 132);
      rond(g, CAMP[i], x, 92, 52), tete(g, j.nom(i), x, 92, 46, { t: j.scene.t, joie: j.joie[i] });
      for (let k = 0; k < ESSAIS; k++) write(g, notes[i][k] === undefined ? "–" : virgule(notes[i][k]), x - cote(i) * (100 + k * 64), 95, { size: 32, color: ici ? "#2a1c26" : "#ffd9e6" });
      write(g, virgule(total(i)), x - cote(i) * 318, 95, { size: 50, color: ici ? "#2a1c26" : "#ffcf3f" });
    });
  };
  cine.pose();
  for (let e = 0; e < ESSAIS * 2; e++) {
    qui = ((premier + e) % 2) as Qui, (r = new Rot()), (v = 0), (dit = ""), (tour = j.temps);
    const i = qui;
    rebatit();
    j.montre(i, { t: "micro", jeu: "cri", dit: "Rotez !", actif: true });
    j.montre(autre(i), { t: "micro", jeu: "cri", dit: "Tendez le micro", actif: false });
    if (e < 2) await j.dire(j.une("rot_va"), "joie", "montre");
    else await j.attendre(0.9);
    j.sono.jouer("clochette", { rate: 1.2 });
    await j.attendre(0.35);
    on = true, (vagues.length = 0);
    const s = [0, 0], q = [-9, -9];
    let partis = 0;
    j.ecoute = (k, m) => {
      if (m.r !== "son" || !on) return;
      (s[k] = clamp(Number(m.v) || 0, 0, 1.2)), (q[k] = j.temps);
      // Both listen; the telephone in the right hand gives the beat.
      if (k !== i && j.temps - q[i] < 0.12) return;
      v = max(s[0], s[1]);
      r.lit(v, j.temps);
      for (; partis < degats(r.force, l.length) && debout().length; partis++) envole(debout()[0], r.force), j.signe(i, "toc");
    };
    j.temoin = () => ({ jeu: "rot", qui: i, on, force: r.force, reste: debout().length });
    j.compte(9);
    await j.jusqua(() => r.force > 0.8 && r.vide > 0.8, 9);
    j.compte(null);
    on = false, (j.ecoute = null);
    const f = Math.round(r.force * 10) / 10;
    notes[i].push(f), (dit = titre(f)), (ditDe = j.temps);
    j.joie[i] = f > 6 ? 1 : f > 3 ? 0.3 : -0.7;
    j.sono.jouer(f > 6 ? "oh" : f > 2.6 ? "bon" : "couac", { vol: 0.8, ...son(i) });
    j.tous((k) => ({ t: "mur", mot: k === i ? `${virgule(f)} sur 10` : f > 6 ? "Respect." : "À vous de faire mieux" }));
    if (f > 6) j.sono.jouer("applaudit", { vol: 0.6 });
    await j.attendre(0.9);
    if (e < 2 || f > 6 || f < 2 || random() < 0.4) await j.dire(j.une(f > 6 ? "rot_geant" : f > 2.6 ? "rot_moyen" : "rot_petit"), f > 6 ? "choc" : "joie", f > 6 ? "applaudit" : "rit");
    await j.attendre(0.5);
  }
  // --- And the bird finishes the job ------------------------------------------------------------------------
  marcel = 1, (dit = ""), (r = new Rot()), rebatit();
  j.tous({ t: "mur", mot: "Reculez." });
  await j.attendre(1.2);
  j.marcel.fait("hoquet");
  j.sono.jouer("rot_geant");
  cine.tremble = 1;
  for (const o of debout()) await j.attendre(min(0.16, 1.4 / l.length)), envole(o, 9), vagues.push({ de: j.temps, f: 1 });
  await j.attendre(0.7);
  dit = "Pardon.", (ditDe = j.temps);
  await j.dire(j.une("rot_fin"), "fier", "salue");
  const [a, b] = DEUX.map((i) => Math.round(total(i) * 10)), roi: Qui | -1 = a > b ? 0 : b > a ? 1 : -1;
  if (roi < 0) await j.dire(j.une("rot_egal"), "doute", "montre");
  else j.joie[roi as Qui] = 1, j.joie[autre(roi as Qui)] = -0.6;
  return { ok: true, duel: roi, note: clamp(max(a, b) / 300) };
};
