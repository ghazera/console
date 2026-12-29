// Two games of the playground that only get better with a crowd: the chairs, and the glass bridge where everybody knows something.
import { back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, shuffle, sin, smooth, TAU, write, type G } from "../pinceau";
import type { Vue } from "../vues";
import { claque } from "../joute";
import { murale, bal, guirlandes, marelleG, vu, type Cam } from "../recre-decors";
import { chaise } from "../recre-gens";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, toileDe, trait } from "../traits";
import { coureur } from "./jeux-corps-dessin";
import type { EpreuveB } from "./jeux-mots";
import { CX, type Table } from "./table";

const plus = (m: Map<number, number>, k: number, n: number) => m.set(k, (m.get(k) ?? 0) + n);

// --- The chairs ----------------------------------------------------------------------------------------------------------
const MX = 990, MY = 596, RX = 430, RY = 158;
/** The ballroom, a little darker, with the turntable Marcel is so proud of. */
const peinsBal = (g: G) => {
  g.drawImage(bal(), 0, 0), (g.fillStyle = "rgba(40,8,40,.34)"), g.fillRect(0, 0, 1600, 900);
  rond(g, "rgba(60,14,40,.35)", MX, MY + 26, RX + 170, RY + 96), rond(g, "rgba(255,214,140,.16)", MX, MY + 20, RX + 130, RY + 74), rond(g, "rgba(120,30,60,.5)", MX, MY + 14, RX - 90, RY - 40), (g.strokeStyle = "rgba(255,214,140,.5)"), (g.lineWidth = 5), disc(g, MX, MY + 14, RX - 110, RY - 52), g.stroke();
};
/** Somebody who has a chair: smug, legs dangling. */
const assis = (g: G, t: Table, k: number, x: number, y: number, z: number, s: number, u: number) => {
  const [c, o, h] = TEINTES[t.id(k)], b = 7 * sin(s * 5 + k);
  g.save(), g.translate(x, y - 24 * z * back(clamp(u * 4)) + 24 * z), g.scale(z, z), (g.lineCap = "round");
  g.fillStyle = h, box(g, -25, -104, 50, 54, 20), g.fill(), pave(g, "rgba(0,0,0,.14)", -25, -64, 50, 14, 7);
  trait(g, o, 14, -11, -52, -20, -44, -21 + b * 0.4, -14), trait(g, c, 14, 11, -52, 20, -44, 21 - b * 0.4, -14), rond(g, INK, -23 + b * 0.4, -10, 12, 6), rond(g, INK, 23 - b * 0.4, -10, 12, 6);
  tete(g, t.id(k), 0, -132, 38, { t: s, joie: 0.9, rond: false }), g.restore();
};
async function chaises(t: Table) {
  const { j } = t, l = shuffle(t.jeu), n = l.length, du = new Map<number, number>(), dehors: number[] = [], z = n > 8 ? 0.94 : 1.08;
  const ou = new Map(l.map((k) => [k, { x: MX, y: MY, sol: -9 }]));
  let vifs = [...l], prises: (number | null)[] = [], phase: "danse" | "stop" | "trappe" | "fin" = "danse", de = j.temps, tourne = 0, on = 0, dernier = j.temps, coussin = -1, combien = n, pet = -9, crie = -9, feinte = -9, manche = 0, coince = new Map<number, number>();
  const salle = toileDe(1600, 900, peinsBal);
  const rang = (k: number) => vifs.indexOf(k), P = (u: number, r: number): [number, number] => [MX + cos(u * TAU - PI / 2) * RX * r, MY + sin(u * TAU - PI / 2) * RY * r];
  j.scene.piece = (g) => (g.drawImage(salle, 0, 0), guirlandes(g, j.scene.t, on));
  t.pose((g) => {
    const now = j.temps, s = j.scene.t, dt = min(0.05, now - dernier), N = prises.length, w = now - de; dernier = now;
    on += ((phase === "danse" && now - feinte > 0.5 ? 1 : 0) - on) * min(1, dt * 9);
    if (phase === "danse") tourne += dt * (0.055 + 0.008 * manche) * (0.25 + 0.75 * on);
    // What plays the music: a turntable on a stool, and a needle that somebody lifts.
    g.save(), g.translate(520, 800), pave(g, "#3a1d38", -74, -30, 148, 70, 12), pave(g, "#5a2c50", -74, -30, 148, 16, 8), rond(g, "#140a18", 0, -38, 62, 20), g.save(), g.scale(1, 0.32), g.translate(0, -119), g.rotate(tourne * 60), (g.strokeStyle = "rgba(255,255,255,.18)"), (g.lineWidth = 4), g.beginPath(), g.arc(0, 0, 44, 0, 1.2), g.stroke(), g.beginPath(), g.arc(0, 0, 30, 2, 3.4), g.stroke(), rond(g, "#ff5d8f", 0, 0, 18), g.restore(), trait(g, "#e8d9b0", 6, 62, -70 - 14 * (1 - on), 20 + 10 * (1 - on), -44 - 16 * (1 - on)), g.restore();
    const cho: { y: number; f: () => void }[] = [];
    prises.forEach((k, i) => { const [x, y] = P((i + 0.5) / N, 0.74); cho.push({ y: y - 6, f: () => (rond(g, "rgba(40,8,30,.35)", x, y + 2, 44, 12), chaise(g, x, y, 1.75 * z), i === coussin && k === null && phase === "stop" && rond(g, "#ff7aa8", x, y - 62 * z, 26, 8)) }), k !== null && cho.push({ y: y + 4, f: () => assis(g, t, k, x, y - 8, z, s, now - (ou.get(k)!.sol)) }); });
    [...vifs, ...dehors].forEach((k) => {
      const q = ou.get(k)!, r = rang(k);
      if (prises.includes(k) || (r < 0 && now - q.sol > 1.5)) return;
      if (r >= 0 && phase !== "trappe") { const [x, y] = P(r / vifs.length + tourne, 1.22), v = min(1, dt * (w < 0.6 && phase === "danse" ? 7 : 22)); (q.x += (x - q.x) * v), (q.y += (y - q.y) * v); }
      const tombe = r < 0 ? now - q.sol : 0, bloque = (coince.get(k) ?? 0) > now, haut = q.y + 30;
      cho.push({ y: q.y + 28, f: () => {
        if (tombe) rond(g, "#1a0a1c", q.x, haut + 4, 70 * smooth(tombe * 5), 22 * smooth(tombe * 5));
        g.save(); if (tombe) g.beginPath(), g.rect(q.x - 160, -200, 320, haut + 206), g.clip();
        g.translate(q.x, haut + 900 * max(0, tombe - 0.3) ** 2 * 1.6), q.y > MY && g.scale(-1, 1), coureur(g, t.id(k), 0, 0, z, phase === "danse" && on > 0.5 ? (s * 1.5 + r * 0.37) % 1 : 0.08, { t: s, joie: tombe || bloque ? -1 : 0.6, tombe: bloque && !tombe ? 1 : 0, penche: phase === "danse" ? 0.1 + 0.1 * sin(s * 6 + r) : 0 }), g.restore();
        if (bloque) write(g, "Trop tôt", q.x, q.y - 128 * z, { size: 34, color: "#ff8fa3", shade: "rgba(0,0,0,.7)" });
      } });
    });
    cho.sort((a, b) => a.y - b.y).forEach((x) => x.f());
    pave(g, "rgba(20,6,26,.72)", CX - 150, 30, 480, 80, 40), write(g, phase === "fin" ? "Terminé" : `${combien} pour ${N} ${N > 1 ? "chaises" : "chaise"}`, CX + 90, 72, { size: 44, color: "#ffe3a0" });
    if (now - crie < 1.2) claque(g, "Assis !", MX, 330, now - crie, 190, "#ffd23f", -0.05, 1.2);
    if (now - pet < 1.3) { const k = prises[coussin], [x, y] = P((coussin + 0.5) / N, 0.74); if (k !== null && k !== undefined) for (let i = 0; i < 4; i++) rond(g, `rgba(170,215,90,${0.5 * (1 - (now - pet) / 1.3)})`, x + (i - 1.5) * 26 * (1 + now - pet), y - 40 - 50 * (now - pet) - (i % 2) * 14, 22 + 14 * (now - pet)); }
  }, false);
  const vue = (mot: string, fini?: true): Vue => ({ t: "bande", ph: "assis", mot, ...(fini ? { fini } : {}) });
  j.entend = (k, r) => {
    if (r.r !== "bande" || r.a !== "tire" || rang(k) < 0 || prises.includes(k)) return;
    const now = j.temps;
    if (phase === "danse" && now - de > 0.8) {
      // Nobody told them to sit: on the floor, and there they stay a while.
      if ((coince.get(k) ?? 0) > now) return;
      return void (coince.set(k, now + 1.5), j.sono.jouer("faux", { vol: 0.4, rate: 0.8 }), j.changeA(t.tel(k), { mot: "Trop tôt" } as Partial<Vue>), setTimeout(() => phase === "danse" && rang(k) >= 0 && j.changeA(t.tel(k), { mot: "" } as Partial<Vue>), 1500));
    }
    if (phase !== "stop" || (coince.get(k) ?? 0) > now) return;
    const q = ou.get(k)!, libres = prises.flatMap((x, i) => (x === null ? [i] : []));
    if (!libres.length) return;
    const c = libres.reduce((a, b) => { const d = (i: number) => { const [x, y] = P((i + 0.5) / prises.length, 0.74); return (x - q.x) ** 2 + (y - q.y) ** 2 * 4; }; return d(a) < d(b) ? a : b; });
    (prises[c] = k), (q.sol = now), j.sono.jouer("chaise_racle", { vol: 0.5, rate: 0.9 + random() * 0.3, pan: clamp((P((c + 0.5) / prises.length, 1)[0] - 800) / 700, -0.7, 0.7) }), j.changeA(t.tel(k), { mot: "Assis" } as Partial<Vue>);
    if (c === coussin) (pet = now), j.sono.jouer(random() < 0.5 ? "pet_tuba" : "pet_mouille", { vol: 0.9, apres: 0.1 }), plus(du, k, 1);
  };
  j.temoin = () => ({ jeu: "chaises", phase, vifs: [...vifs], prises: [...prises] });
  for (; vifs.length > 1; manche++) {
    const v = (combien = vifs.length);
    (prises = Array.from({ length: max(1, v - (v > 9 ? 3 : v > 5 ? 2 : 1)) }, () => null)), (coussin = v > 2 && random() < 0.6 ? floor(random() * prises.length) : -1), (phase = "danse"), (de = j.temps), coince.clear();
    t.montre(vue(""), vifs), t.mur("Regardez-les courir", dehors.filter(t.ici));
    j.sono.musique("baldingue");
    const long = 4.5 + random() * 6.5, piege = random() < 0.45 ? 2 + random() * (long - 3.2) : 99;
    await j.jusqua(() => j.temps - de > min(long, piege), long);
    if (piege < long) {
      // The needle jumps. It is nothing. Those who sat down will remember it.
      feinte = j.temps, j.sono.jouer("mange_disque", { vol: 0.55, rate: 1.3 }), j.sono.musique(null, true);
      await j.attendre(0.28), j.sono.musique("baldingue"), random() < 0.6 && void j.dire(t.une("b_chaises_feinte"), "joie").catch(() => 0);
      await j.jusqua(() => j.temps - de > long, long);
    }
    j.sono.tais(), j.sono.musique(null, true), j.sono.jouer("mange_disque", { vol: 0.8 }), (phase = "stop"), (de = crie = j.temps);
    await j.jusqua(() => prises.every((x) => x !== null) || vifs.every((k) => prises.includes(k) || !t.ici(k)), 7);
    await j.attendre(0.5);
    const debout = vifs.filter((k) => !prises.includes(k));
    phase = "trappe", j.sono.jouer("trappe", { vol: 0.8 }), j.sono.jouer("tombe_loin", { vol: 0.5, apres: 0.3 });
    debout.forEach((k) => ((ou.get(k)!.sol = j.temps), dehors.push(k), j.montreA(t.tel(k), { t: "mur", mot: "Sous la trappe" })));
    vifs = vifs.filter((k) => prises.includes(k));
    if (dehors.length <= n / 2 + 1) debout.forEach((k) => plus(du, k, manche ? 1 : 2));
    if (vifs.length > 1 && (manche === 0 || random() < 0.35)) await j.dire(t.une("b_chaises_dehors"), "joie", "rit"); else await j.attendre(1.5);
    // Everybody is already elsewhere before the chairs go.
    prises.forEach((k, i) => { if (k !== null) { const [x, y] = P((i + 0.5) / prises.length, 0.9); Object.assign(ou.get(k)!, { x, y }); } });
    if (!vifs.length) break;
  }
  phase = "fin", j.entend = null;
  const roi = vifs[0];
  if (roi !== undefined) t.points(roi, 3), j.montreA(t.tel(roi), vue("Votre chaise", true)), j.scene.eclat(MX, 420, "#ffd23f", 90, 900), j.sono.jouer("fanfaron", { vol: 0.6 });
  dehors.length && t.points(dehors[dehors.length - 1], 1);
  await j.dire(t.une(roi === undefined ? "bande_nul" : "b_chaises_fin"), "joie", "salue"), await j.attendre(0.6), (j.scene.piece = null);
  await t.sert(du, "Ceux qui sont restés debout");
  if (roi !== undefined && t.ici(roi)) await t.donne(roi, 3);
}

// --- The glass bridge --------------------------------------------------------------------------------------------------------
async function pont(t: Table) {
  const { j } = t, file = shuffle(t.jeu), n = file.length, R = clamp(n + (n < 5 ? 1 : 0), 4, 9), du = new Map<number, number>(), bon = Array.from({ length: R }, () => (random() < 0.5 ? 0 : 1) as 0 | 1);
  // Everybody has seen one slab, and one only. Never the first: it would be too easy to be believed.
  const lots = shuffle(Array.from({ length: R }, (_, r) => r)), su = new Map(file.map((k, i) => [k, lots[i % R]]));
  const casse = bon.map(() => [false, false] as [boolean, boolean]), sait: (0 | 1 | null)[] = bon.map(() => null), eclats: { r: number; c: number; u: number }[] = [], ciel = murale(1600, 520, "#ff8f63", "#ffe3ad");
  const cam: Cam = { x: 0, y: 5.2, z: -12, h: 260, f: 900 }, rz = (r: number) => (r < 0 ? -1.4 : r >= R ? R * 3 + 2.8 : r * 3 + 2.05), cx = (c: number) => (c ? 1.55 : -1.55);
  const pos = new Map(file.map((k, i) => [k, { x: ((i % 4) - 1.5) * 1.35, z: -1.6 - floor(i / 4) * 0.95, y: 0, ax: 0, az: 0, bx: 0, bz: 0, de: -9, tombe: 0 }]));
  let dernier = j.temps, qui = -1, rang = 0, attend = false, fini = false, delit: { l: number[]; de: number } | null = null, temps = 0;
  const saute = (k: number, x: number, z: number) => Object.assign(pos.get(k)!, { ax: pos.get(k)!.x, az: pos.get(k)!.z, bx: x, bz: z, de: j.temps });
  t.pose((g) => {
    const now = j.temps, s = j.scene.t, dt = min(0.05, now - dernier); dernier = now;
    for (const x of eclats) x.u = min(1, x.u + dt * 0.8);
    for (const p of pos.values()) { const u = clamp((now - p.de) / 0.45); if (now - p.de < 0.6) (p.x = lerp(p.ax, p.bx, u)), (p.z = lerp(p.az, p.bz, u)), (p.y = 5 * u * (1 - u)); }
    const but = (qui >= 0 && !fini ? pos.get(qui)!.z : fini ? rz(R) : -1) - 10.6; cam.z += (but - cam.z) * min(1, dt * (but < cam.z ? 7 : 2.4));
    marelleG(g, cam, s, R, casse, sait, eclats, ciel);
    [...pos].filter(([, p]) => p.z > cam.z + 1.6 && (!p.tombe || now - p.tombe < 1.5)).sort((a, b) => b[1].z - a[1].z).forEach(([k, p]) => {
      const f = p.tombe ? now - p.tombe : 0, q = vu(cam, p.x, p.z, p.y - 9 * f * f), K = (q.k * 1.9) / 165, moi = k === qui && !f;
      g.save(), g.translate(q.x, q.y), g.rotate(f * 2.2), coureur(g, t.id(k), 0, 0, K, p.y > 0.1 ? 0.25 : 0.08, { t: s, joie: f ? -1 : moi ? -0.1 : 0.5, penche: 0, saute: p.y > 0.1 ? 0.05 : 0 }), g.restore();
      if (moi) { const h = q.y - 176 * K - 26 - 8 * sin(s * 5); (g.fillStyle = "#ffd23f"), g.beginPath(), g.moveTo(q.x - 18, h - 20), g.lineTo(q.x + 18, h - 20), g.lineTo(q.x, h + 4), g.fill(); }
    });
    // Who is still to go, and who is not.
    file.forEach((k, q) => { const p = pos.get(k)!, moi = k === qui && !fini, y = 96 + q * min(66, 730 / n); g.globalAlpha = p.tombe ? 0.35 : 1, moi && rond(g, "#ffd23f", 74, y, 33), tete(g, t.id(k), 74, y, 27, { t: s, joie: p.tombe ? -1 : moi ? -0.1 : 0.4 }), (g.globalAlpha = 1), p.tombe && trait(g, "#ff5d8f", 6, 52, y - 20, 96, y + 20); });
    if (attend && qui >= 0) pave(g, "rgba(14,8,34,.7)", 420, 34, 860, 96, 48), tete(g, t.id(qui), 474, 82, 44, { t: s, joie: 0.2, oeil: sin(s * 2) }), write(g, `${t.nom(qui)} : la ${rang * 2 + 1}, ou la ${rang * 2 + 2} ?`, 540, 84, { size: 48, w: 620, rows: 1, color: "#fffdf4", align: "left" }), write(g, String(max(0, Math.ceil(temps - now))), 1222, 84, { size: 56, color: temps - now < 4 ? "#ff7a8a" : "#ffd23f" });
    if (delit) {
      // It was known. By whom, everybody would like to hear.
      const u = back(clamp((now - delit.de) * 3)), w = 420 + delit.l.length * 110;
      g.save(), g.translate(CX - 90, 300), g.scale(u, u), g.rotate(-0.02), pave(g, "rgba(0,0,0,.4)", -w / 2 + 8, -86, w, 190, 20), pave(g, "#fff6e2", -w / 2, -96, w, 190, 20), delit.l.forEach((k, i) => tete(g, t.id(k), (i - (delit!.l.length - 1) / 2) * 128, -26, 52, { t: s, joie: -0.3, oeil: sin(s * 3 + i) })), write(g, delit.l.length > 1 ? "C’était pourtant su" : `${t.nom(delit.l[0])} le savait`, 0, 62, { size: 46, w: w - 40, rows: 1, color: "#c2185b" }), g.restore();
    }
  }, false);
  t.montre((k) => ({ t: "bande", ph: "pont", rang: 0, su: [su.get(k)! + 1, bon[su.get(k)!]], mot: "Retenez" }), file), await j.attendre(5.5);
  const vues = () => t.montre((k) => ({ t: "bande", ph: "pont", rang: rang + 1, su: [su.get(k)! + 1, bon[su.get(k)!]], mot: k === qui ? "" : su.get(k) === rang ? "C’est la vôtre" : "", ...(k === qui ? { moi: true as const } : {}) }), file.filter((k) => !pos.get(k)!.tombe));
  j.temoin = () => ({ jeu: "pont", qui, rang, attend, bon, saufs: file.filter((k) => !pos.get(k)!.tombe).length });
  // One slab each, more or less: the bridge is long, and everybody must have been the one everybody looks at.
  const part = Math.ceil(R / n), essais = new Map(file.map((k) => [k, 0])), la = new Map(file.map((k) => [k, -1]));
  while (rang < R) {
    const suite = file.filter((k) => !pos.get(k)!.tombe && t.ici(k)).sort((a, b) => essais.get(a)! - essais.get(b)! || file.indexOf(a) - file.indexOf(b))[0];
    if (suite === undefined) break;
    (qui = suite), essais.set(qui, essais.get(qui)! + 1);
    // Over what is known already, without a thought.
    if (la.get(qui)! < 0) saute(qui, 0, -0.6), await j.attendre(0.5);
    const pas = rang - la.get(qui)! > 5 ? 0.3 : 0.42;
    for (let r = la.get(qui)! + 1; r < rang; r++) saute(qui, cx(sait[r]!), rz(r)), j.sono.jouer("vitre_tient", { vol: 0.35, rate: 1 + r * 0.05, apres: 0.35 }), await j.attendre(pas);
    for (let vivant = true, m = 0; vivant && rang < R && m < part; m++) {
      let c = -1;
      const S = 12;
      vues(), (attend = true), (temps = j.temps + S);
      j.entend = (k, r) => { if (k === qui && r.r === "bande" && r.a === "pari" && (r.v === 0 || r.v === 1) && c < 0) (c = r.v), j.sono.jouer("pop"); };
      await j.jusqua(() => c >= 0 || !t.ici(qui), S);
      j.entend = null, (attend = false);
      if (c < 0) c = random() < 0.5 ? 0 : 1, j.sono.jouer("coup_air", { vol: 0.6 }), await j.dire(t.une("b_pont_pousse"), "joie", "montre");
      saute(qui, cx(c), rz(rang)), j.sono.jouer("bottes_stop", { vol: 0.35, rate: 1.5 }), await j.attendre(0.55);
      if (c === bon[rang]) {
        sait[rang] = bon[rang], la.set(qui, rang), j.sono.jouer("vitre_tient", { vol: 0.8, rate: 1 + rang * 0.05 }), j.sono.jouer("bon", { vol: 0.35 }), t.points(qui, 1), rang++, await j.attendre(0.45);
        // On its slab, but on the side: the next one has to get past.
        if (m === part - 1 && rang < R) saute(qui, cx(c) * 1.3, rz(rang - 1) + 0.5), j.montreA(t.tel(qui), { t: "mur", mot: "Ne bougez plus" }), await j.attendre(0.3);
        continue;
      }
      vivant = false, (casse[rang][c ? 1 : 0] = true), (sait[rang] = bon[rang]), eclats.push({ r: rang, c, u: 0 }), (pos.get(qui)!.tombe = j.temps), j.sono.jouer("vitre_casse", { vol: 0.9 }), j.sono.jouer("tombe_loin", { vol: 0.7, apres: 0.2 }), (j.scene.secousse = 0.4), plus(du, qui, 1);
      j.montreA(t.tel(qui), { t: "mur", mot: "En bas" }), await j.attendre(1.3);
      const savait = file.filter((k) => k !== qui && su.get(k) === rang && t.ici(k));
      if (savait.length) {
        delit = { l: savait, de: j.temps }, j.sono.jouer("revele", { vol: 0.6 });
        await j.dire(t.une("b_pont_savait"), "fier", "montre");
        const v = await t.choix(savait.length > 1 ? "On vous l’avait dit ?" : `${t.nom(savait[0])} vous l’avait dit ?`, ["Oui, hélas", "Non"], 8, { qui: [qui] });
        if (v.get(qui) === 1) savait.forEach((k) => plus(du, k, 1)), j.sono.jouer("faux", { vol: 0.5 }), await j.attendre(0.4);
        delit = null, j.montreA(t.tel(qui), { t: "mur", mot: "En bas" });
      }
      rang++;
    }
  }
  j.entend = null;
  const saufs = file.filter((k) => !pos.get(k)!.tombe && t.ici(k));
  fini = true, t.mur("Regardez le mur");
  for (const [q, k] of saufs.entries()) { const p = pos.get(k)!; Object.assign(p, { x: ((q % 5) - 2) * 1.1, z: rz(R) + floor(q / 5) * 0.8, y: 0, de: -9 }), t.points(k, 2); }
  await j.attendre(0.9), j.sono.jouer(saufs.length ? "fanfaron" : "perdu", { vol: 0.55 }), await j.dire(t.une(saufs.length ? "b_pont_ok" : "b_pont_fin"), saufs.length ? "joie" : "doute", "montre"), await j.attendre(0.6);
  await t.sert(du, "En bas du pont");
}

export const COUR_B: Record<string, EpreuveB> = {
  chaises: { titre: "Les chaises", regle: "La musique s’arrête, on s’assoit. Pas avant.", min: 3, dit: "b_chaises", joue: chaises, logo: (g, u) => { const a = clamp(sin(u * 2) * 3); [-1, 1].forEach((s) => chaise(g, s * 76, 52, 1.7)), tete(g, "lama", -76, -34, 40, { t: u, joie: 0.9, rond: false }), tete(g, "renard", 0 + 20 * a, -20, 36, { t: u, joie: -0.6, rond: false }), tete(g, "panda", 76, -34, 40, { t: u, joie: 0.9, rond: false }); } },
  pont: { titre: "Le pont de verre", regle: "Une dalle sur deux casse. Chacun en connaît une bonne. Chacun peut mentir.", min: 3, dit: "b_pont", joue: pont, logo: (g, u) => { [0, 1].forEach((c) => [0, 1].forEach((r) => { const w = 92 - r * 22, x = (c ? 1 : -1) * (54 - r * 12), y = 40 - r * 56, ko = c === 1 && r === 1; g.save(), g.translate(x, y), g.rotate(ko ? 0.2 * sin(u * 3) : 0), pave(g, ko ? "rgba(255,140,160,.75)" : "rgba(160,220,245,.8)", -w / 2, -18, w, 36, 6), pave(g, "rgba(255,255,255,.6)", -w / 2 + 8, -12, w * 0.3, 6, 3), g.restore(); })), tete(g, "manchot", -54, -4, 38, { t: u, joie: -0.2, oeil: sin(u * 2), rond: false }); } },
};
