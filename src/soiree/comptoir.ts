// The bar's games, one against the other: a glass too full, a tray, and six cups in the wind.
import { abs, back, box, clamp, disc, exp, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, write, type G } from "./pinceau";
import { gant, nuee } from "./accessoires";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP, claque, cote, Joute, rayons, type Issue } from "./joute";
import { JUS } from "./jus";
import { autre, CX, maj, nomDe, pastille, son } from "./outils";
import { tete } from "./tetes";
import { est, torchon } from "./versions";
import { DIT } from "./textes";

const INK = "#2b1230", MANCHE = ["#c2265e", "#1c6fa0"];

// --- One drop too many -----------------------------------------------------------------------------------------
type Ajout = 0 | 1 | 2;
const flotte = (g: G, k: Ajout, x: number, y: number, a: number) => {
  g.save();
  g.translate(x, y), g.rotate(a);
  if (k === 0) {
    g.fillStyle = "rgba(235,250,255,.85)", box(g, -34, -34, 68, 68, 14), g.fill();
    g.strokeStyle = "#fff", (g.lineWidth = 5), g.beginPath(), g.moveTo(-20, 8), g.lineTo(-20, -20), g.lineTo(6, -20), g.stroke();
  } else if (k === 1) {
    g.fillStyle = "#7d9a2c", disc(g, 0, 0, 34, 28), g.fill();
    g.fillStyle = "#ff3f4f", disc(g, 24, 0, 11, 13), g.fill();
    g.strokeStyle = "#d8b070", (g.lineWidth = 6), g.beginPath(), g.moveTo(-86, -22), g.lineTo(70, 16), g.stroke();
  } else {
    g.fillStyle = "#ff8fa6", box(g, -46, -30, 92, 24, 12), g.fill(), box(g, -46, 12, 92, 22, 11), g.fill();
    g.fillStyle = "#fffaf0";
    for (let i = 0; i < 6; i++) box(g, -42 + i * 14, -14, 12, 14, 4), g.fill(), box(g, -42 + i * 14, 4, 12, 13, 4), g.fill();
  }
  g.restore();
};
/** A jug, held by its handle; `v`: how far it leans. */
const carafe = (g: G, x: number, y: number, s: number, v: number, jus: string, reste: number) => {
  g.save();
  g.translate(x, y), g.scale(s, 1), g.rotate(-v * 1.75);
  g.lineJoin = g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,.75)", (g.lineWidth = 16), g.beginPath(), g.moveTo(74, -50), g.bezierCurveTo(150, -60, 150, 80, 66, 74), g.stroke();
  const corps = () => (g.beginPath(), g.moveTo(-58, -104), g.quadraticCurveTo(-40, -40, -76, 18), g.quadraticCurveTo(-96, 108, -40, 112), g.lineTo(50, 112), g.quadraticCurveTo(102, 104, 80, 18), g.quadraticCurveTo(46, -40, 56, -104), g.closePath());
  corps(), (g.fillStyle = "rgba(220,240,255,.24)"), g.fill();
  g.save(), corps(), g.clip();
  // It stays level, whatever the jug does.
  g.rotate(v * 1.75), (g.fillStyle = jus), g.fillRect(-260, lerp(60, -34, reste) + v * 26, 520, 400);
  g.restore();
  corps(), (g.strokeStyle = "rgba(255,255,255,.8)"), (g.lineWidth = 7), g.stroke();
  g.fillStyle = "rgba(255,255,255,.55)", box(g, -62, 24, 12, 58, 6), g.fill();
  g.restore();
};
export async function goutte(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 2), dt = battement(j), [jus, fonce, mousse] = JUS[j.mode], HAUT = 360, BAS = 724, R = 176, flot: [number, number] = [0, 0], doux: [number, number] = [0, 0], out: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  const cache = est(j, "cache");
  /** 1: up to the brim. A little more fits, but nobody knows how much. */
  let plein = 0.6, limite = 1.06, tour: Qui = random() < 0.5 ? 0 : 1, ouvert = false, verse = 0, vague = 0, perdu: Qui | -1 = -1, quand = -9, mot = "", la: { k: Ajout; de: number; y: number }[] = [], son_ = 0, arrive = -9;
  const peint = (g: G, u: number) => {
    const d = dt(), t = j.scene.t, now = j.temps;
    DEUX.forEach((i) => (doux[i] = lerp(doux[i], ouvert && tour === i ? flot[i] : 0, 1 - exp(-d * 9))));
    const f = ouvert ? doux[tour] : 0, debit = f < 0.04 ? 0 : 0.008 + 0.085 * f * f;
    if (ouvert && perdu < 0) {
      plein += debit * d, (verse += debit * d);
      vague = lerp(vague, 4 + 20 * f, 1 - exp(-d * 6));
      if (debit && now - son_ > (f > 0.45 ? 0.32 : 0.55)) (son_ = now), j.sono.jouer(f > 0.45 ? "verse" : "goutte", { vol: 0.35 + 0.3 * f, rate: cache ? 0.42 + 1.15 * plein : 0.85 + 0.5 * plein, ...{ pan: cote(tour) * 0.2 } });
      if (plein > limite) (perdu = tour), (quand = now);
    } else vague = lerp(vague, 2.4, 1 - exp(-d * 2));
    const bombe = clamp((plein - 0.98) / 0.12), tremble = bombe > 0.25 && perdu < 0 && !cache ? sin(t * 46) * bombe * 2.2 : 0, entre = back((now - arrive) * 2.2), dy = (1 - entre) * 500;
    // A counter, and what has already been spilt on it.
    g.fillStyle = "#4a2218", box(g, CX - 520, BAS + 6 + dy * 0.2, 1040, 200, 30), g.fill();
    g.fillStyle = "#6e3524", box(g, CX - 520, BAS + 6 + dy * 0.2, 1040, 44, 22), g.fill();
    if (perdu >= 0) g.fillStyle = jus, (g.globalAlpha = 0.85), disc(g, CX, BAS + 26, lerp(R, 480, smooth((now - quand) * 1.2)), 20), g.fill(), (g.globalAlpha = 1);
    g.save(), g.translate(tremble, dy);
    const niveau = BAS - 26 - (BAS - 26 - HAUT) * min(plein, 1), surface = (x: number) => niveau - bombe * 26 * (1 - ((x - CX) / R) ** 2) + (vague * sin(x * 0.045 + t * 7) + vague * 0.6 * sin(x * 0.021 - t * 5)) * (1 - bombe * 0.7);
    const largeur = (y: number) => R - 26 * clamp((y - HAUT) / (BAS - HAUT));
    const forme = () => (g.beginPath(), g.moveTo(CX - R, HAUT - 80), g.lineTo(CX - R, HAUT), g.lineTo(CX - largeur(BAS), BAS - 22), g.quadraticCurveTo(CX - largeur(BAS) + 6, BAS, CX - largeur(BAS) + 30, BAS), g.lineTo(CX + largeur(BAS) - 30, BAS), g.quadraticCurveTo(CX + largeur(BAS) - 6, BAS, CX + largeur(BAS), BAS - 22), g.lineTo(CX + R, HAUT), g.lineTo(CX + R, HAUT - 80), g.closePath());
    if (bombe > 0.3 && !cache) rayons(g, CX, HAUT + 60, 420, t, bombe > 0.7 ? "#ff3f63" : "#ffc94d", 0.12 + bombe * 0.12);
    g.save(), forme(), g.clip();
    g.fillStyle = "rgba(200,225,255,.13)", g.fillRect(CX - R, HAUT, R * 2, BAS - HAUT);
    const fond = g.createLinearGradient(0, niveau, 0, BAS);
    fond.addColorStop(0, jus), fond.addColorStop(1, fonce);
    g.fillStyle = fond, g.beginPath(), g.moveTo(CX - R, BAS);
    for (let x = CX - R; x <= CX + R; x += 11) g.lineTo(x, surface(x));
    g.lineTo(CX + R, BAS), g.fill();
    g.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 16; i++) {
      const q = (t * (0.12 + 0.05 * (i % 4)) + i * 0.137) % 1, y = lerp(BAS - 20, niveau + 16, q);
      disc(g, CX + 130 * sin(i * 2.4) + 7 * sin(t * 3 + i), y, 3 + (i % 3) * 1.6), g.fill();
    }
    g.strokeStyle = mousse, (g.lineWidth = 9), (g.globalAlpha = 0.9), g.beginPath();
    for (let x = CX - R; x <= CX + R; x += 11) g.lineTo(x, surface(x) + 4);
    g.stroke(), (g.globalAlpha = 1);
    g.restore();
    la.forEach((o, i) => {
      const x = CX + (i % 2 ? 66 : -58) + 6 * sin(t * 1.3 + i), but = surface(x) + 12, c = now - o.de;
      o.y = c < 0.42 ? lerp(HAUT - 420, but, (c / 0.42) ** 2) : but + 30 * exp(-(c - 0.42) * 3) * sin((c - 0.42) * 12);
      flotte(g, o.k, x, o.y, 0.3 * sin(t * 1.7 + i * 2) + (c < 0.42 ? c * 6 : 0));
    });
    // Glass, in front of what it holds.
    g.strokeStyle = "rgba(255,255,255,.85)", (g.lineWidth = 9), (g.lineJoin = "round");
    g.beginPath(), g.moveTo(CX - R, HAUT), g.lineTo(CX - largeur(BAS), BAS - 22), g.quadraticCurveTo(CX - largeur(BAS) + 6, BAS, CX - largeur(BAS) + 30, BAS), g.lineTo(CX + largeur(BAS) - 30, BAS), g.quadraticCurveTo(CX + largeur(BAS) - 6, BAS, CX + largeur(BAS), BAS - 22), g.lineTo(CX + R, HAUT), g.stroke();
    g.fillStyle = "rgba(255,255,255,.35)", box(g, CX - R + 26, HAUT + 50, 16, 210, 8), g.fill();
    if (cache) torchon(g, CX, HAUT, BAS, R, t, perdu >= 0 ? clamp((now - quand - 0.1) * 1.5) : 0);
    // The stream, from the spout to the surface.
    const s = cote(tour), bec = [CX + s * (62 - 30 * f), HAUT - 118 - 6 * f];
    if (debit) {
      const w = 3 + 22 * f * f, fin = cache ? HAUT - 34 : surface(CX + s * 20);
      g.strokeStyle = jus, (g.lineWidth = w), (g.lineCap = "round");
      if (f < 0.3) for (let i = 0; i < 3; i++) {
        const q = (t * 2.1 + i / 3) % 1;
        g.fillStyle = jus, disc(g, lerp(bec[0], CX + s * 22, q), lerp(bec[1], fin, q * q), 6, 9), g.fill();
      } else g.beginPath(), g.moveTo(bec[0], bec[1]), g.quadraticCurveTo(CX + s * 20, bec[1] + 30, CX + s * 20, fin + 8), g.stroke();
      if (random() < d * 60 * f) out.push({ x: CX + s * 20, y: fin, vx: (random() - 0.5) * 240, vy: -120 - random() * 200 * f, r: 3 + random() * 4 });
    }
    if (perdu >= 0) {
      // Over the edge, on both sides, and it takes its time.
      const c = now - quand, w = 26 * min(1, c * 6) * exp(-c * 0.5);
      for (const k of [-1, 1]) g.strokeStyle = jus, (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(), g.moveTo(CX + k * (R - 20), HAUT - 6), g.quadraticCurveTo(CX + k * (R + 26), HAUT - 10, CX + k * (R + 18), HAUT + 60), g.lineTo(CX + k * (R + 6 + 3 * sin(t * 20)), lerp(HAUT + 60, BAS + 14, clamp(c * 3))), g.stroke();
      if (random() < d * 80 * exp(-c)) out.push({ x: CX + (random() - 0.5) * R * 2, y: HAUT - 10, vx: (random() - 0.5) * 700, vy: -260 - random() * 420, r: 5 + random() * 9 });
    }
    g.fillStyle = jus;
    for (let i = out.length - 1; i >= 0; i--) {
      const o = out[i];
      o.vy += 1500 * d, (o.x += o.vx * d), (o.y += o.vy * d);
      if (o.y > BAS + 20) out.splice(i, 1);
      else disc(g, o.x, o.y, o.r), g.fill();
    }
    g.restore();
    // Whoever holds the jug, and whoever watches.
    DEUX.forEach((i) => {
      const q = cote(i), moi = tour === i && perdu < 0, x = CX + q * 392, joie = perdu === i ? -1 : perdu >= 0 ? 1 : moi ? 0.1 - (cache ? 0.3 : bombe) * 0.8 : 0.5 + (cache ? 0.3 : bombe) * 0.4;
      if (moi) (g.fillStyle = CAMP[i]), (g.globalAlpha = 0.26 + 0.1 * sin(t * 4)), disc(g, x, 470, 118), g.fill(), (g.globalAlpha = 1);
      tete(g, j.nom(i), x, 470, 88 * back(u * 2.4 - i * 0.2), { t, joie, oeil: -q * 0.6 });
      const k = smooth((moi ? 1 : 0) + (tour === i && perdu >= 0 ? 1 : 0));
      if (!k) return;
      const tx = CX + q * (166 - 34 * doux[i]), ty = HAUT - 128 - 34 * doux[i] + 3 * sin(t * 3);
      carafe(g, tx, ty, q, doux[i], jus, 0.9 - 0.25 * bombe);
      gant(g, tx + q * 112, ty + 14 + 60 * doux[i], 0.86, q > 0 ? PI + 0.5 - 0.7 * doux[i] : -0.5 + 0.7 * doux[i], 1, MANCHE[i], 230);
    });
    J.affiche(g, 86);
    if (ouvert && perdu < 0 && verse < 0.004) pastille(g, `${maj(nomDe(j, tour))} verse`, CX, 86, CAMP[tour], INK, 34);
    claque(g, mot, CX, 300, now - quand, 170, "#ffe36b");
  };
  j.tableau(peint);
  j.seuls = true;
  j.temoin = () => ({ plein, limite, tour, ouvert, perdu });
  j.ecoute = (i, r) => {
    if (r.r === "flot" && Number.isFinite(r.v)) flot[i] = clamp(r.v);
  };
  const montre = () => DEUX.forEach((i) => j.montre(i, { t: "goutte", tour: ouvert && tour === i }));
  while (!J.fini) {
    [plein, limite, perdu, la, mot, ouvert] = [0.64 + random() * 0.1, 1.045 + random() * 0.085, -1, [], "", false];
    flot[0] = flot[1] = 0;
    arrive = j.temps;
    j.joie = [0.3, 0.3];
    j.sono.jouer("glisse", { vol: 0.6 });
    await j.attendre(0.7);
    const ajouts = shuffle([0, 1, 2] as Ajout[]);
    for (let n = 0; perdu < 0; n++) {
      [ouvert, verse] = [true, 0];
      flot[tour] = 0;
      montre();
      j.compte(14);
      // It may stop when it likes, once something has fallen; or when the jug has been up for a while.
      let calme = 0, avant = j.temps;
      await j.jusqua(() => {
        const d = j.temps - avant;
        avant = j.temps;
        calme = verse > 0.004 && doux[tour] < 0.05 ? calme + d : 0;
        return perdu >= 0 || calme > 0.45 || verse > 0.2;
      }, 14);
      j.compte(null);
      if (perdu >= 0) break;
      ouvert = false;
      const rien = verse <= 0.004;
      j.montre(tour, { t: "goutte", tour: false });
      if (rien) {
        await j.dire(j.une("avare"), "fier", "montre");
        plein += 0.05, (vague = 16), j.sono.jouer("verse", { vol: 0.6 });
        if (plein > limite) (perdu = tour), (quand = j.temps);
      } else j.sono.jouer("pop", { vol: 0.4 });
      if (perdu >= 0) break;
      if (plein > 1 && n > 1 && random() < 0.4) await j.dire(j.une("tremble"), "doute");
      else if (ajouts.length && n > 0 && plein < 0.98 && random() < 0.42) {
        const k = ajouts.pop()!;
        la.push({ k, de: j.temps, y: 0 });
        j.sono.jouer("flac", { apres: 0.4, vol: 0.7 });
        const voix = j.dire(`ajout.${k}`, "fier", "montre");
        await j.attendre(0.42);
        plein = min(plein + 0.035, 1.02), (vague = 26);
        await voix;
      } else await j.attendre(0.35);
      tour = autre(tour);
    }
    j.compte(null);
    ouvert = false;
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: i === perdu ? "Oups." : "Sec !" }));
    mot = "Splash !";
    j.sono.jouer("deborde");
    j.scene.secousse = 0.6;
    J.marque(autre(perdu as Qui));
    await j.attendre(0.9);
    await J.commente(j.une("trop"), "choc");
    tour = perdu as Qui;
    await j.attendre(0.8);
  }
  return J.rend();
}

// --- Waiter! ------------------------------------------------------------------------------------------------------
export async function garcon(j: Jeu): Promise<Issue> {
  const dt = battement(j), [jus, fonce] = JUS[j.mode], reste: [number, number] = [1, 1], pos = [[0, 0], [0, 0]], vu = [[0, 0], [0, 0]], bouge = [0, 0], sait = [false, false], coups = [0, 0], choc = [-9, -9], pret = [false, false], flaque: { x: number; r: number; de: number }[] = [];
  let ordre = "", de = -9, n = 0, mot = "", motDe = -9;
  const N = 6, ids = shuffle([...DIT.service.map((_, i) => `service.${i}`), ...(j.epice ? DIT.service_epice.map((_, i) => `service_epice.${i}`) : [])]);
  if (j.epice) ids.unshift(...ids.splice(ids.findIndex((x) => x.startsWith("service_epice")), 1));
  const liste = shuffle(ids.slice(0, N));
  j.joie = [0.4, 0.4];
  j.tableau((g, u) => {
    const d = dt(), t = j.scene.t, now = j.temps, [a, b] = reste, devant = abs(a - b) < 0.03 ? -1 : a > b ? 0 : 1;
    // Black and white tiles, for a very good house.
    for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) (g.fillStyle = (i + k) % 2 ? "rgba(255,241,214,.16)" : "rgba(0,0,0,.22)"), g.beginPath(), g.moveTo(CX - 540 + i * 90 - k * 12, 720 + k * 40), g.lineTo(CX - 450 + i * 90 - k * 12, 720 + k * 40), g.lineTo(CX - 462 + i * 90 - k * 12, 760 + k * 40), g.lineTo(CX - 552 + i * 90 - k * 12, 760 + k * 40), g.fill();
    for (const f of flaque) g.fillStyle = jus, (g.globalAlpha = 0.7), disc(g, f.x, 780, f.r * back((now - f.de) * 3), f.r * 0.16), g.fill(), (g.globalAlpha = 1);
    DEUX.forEach((i) => {
      const s = cote(i), x = CX + s * 262, k = back(u * 2 - i * 0.25);
      for (let q = 0; q < 2; q++) vu[i][q] += (pos[i][q] - vu[i][q]) * min(1, d * 14);
      if (k <= 0) return;
      const [px, py] = vu[i], pas = clamp(bouge[i] / 4), y = 640 - abs(sin(t * 8)) * 22 * pas, tremble = now - choc[i] < 0.4 ? 10 * sin(now * 60) : 0;
      g.save(), g.translate(x, y + (1 - k) * 420);
      // Waistcoat, apron, bow tie.
      g.fillStyle = "rgba(0,0,0,.35)", disc(g, 0, 150 + (640 - y), 120, 18), g.fill();
      g.strokeStyle = INK, (g.lineWidth = 34), (g.lineCap = "round");
      for (const q of [-1, 1]) g.beginPath(), g.moveTo(q * 34, 90), g.lineTo(q * 40, 146 + (q > 0 ? 1 : -1) * 10 * pas * sin(t * 8)), g.stroke();
      g.fillStyle = MANCHE[i], g.beginPath(), g.moveTo(-60, -66), g.quadraticCurveTo(-112, 20, -84, 104), g.lineTo(84, 104), g.quadraticCurveTo(112, 20, 60, -66), g.fill();
      g.fillStyle = "#fffaf0", g.beginPath(), g.moveTo(-34, -70), g.lineTo(34, -70), g.lineTo(0, 24), g.fill(), box(g, -70, 40, 140, 84, 14), g.fill();
      for (const q of [-1, 1]) g.fillStyle = INK, g.beginPath(), g.moveTo(0, -56), g.lineTo(q * 34, -74), g.lineTo(q * 34, -38), g.fill();
      const perd = reste[i] < 0.04;
      tete(g, j.nom(i), 0, -152, 88, { t, joie: perd ? -1 : now - choc[i] < 1 ? -0.7 : j.joie[i], oeil: s * 0.7 });
      // The tray leans the way the glass goes.
      const lean = clamp(px, -1, 1) * 0.26, bx = s * 128, by = -128 + tremble * 0.4;
      g.save(), g.translate(bx, by), g.rotate(lean + tremble * 0.004);
      gant(g, 0, 40, 0.92, -PI / 2, 0.15, MANCHE[i], 190);
      g.fillStyle = "#8f9bb0", box(g, -122, 2, 244, 22, 11), g.fill();
      g.fillStyle = "#dfe6f2", disc(g, 0, 4, 122, 17), g.fill();
      g.fillStyle = "#c3cddd", disc(g, 0, 4, 98, 11), g.fill();
      const gx = clamp(px, -1.05, 1.05) * 88, gy = 2 + clamp(py, -1, 1) * 7, h = 118;
      g.translate(gx, gy);
      g.fillStyle = "rgba(0,0,0,.2)", disc(g, 0, 0, 38, 7), g.fill();
      const verre = () => (g.beginPath(), g.moveTo(-40, -h), g.lineTo(40, -h), g.lineTo(28, 0), g.lineTo(-28, 0), g.closePath());
      g.save(), verre(), g.clip();
      g.fillStyle = "rgba(220,240,255,.2)", g.fillRect(-60, -h, 120, h);
      const lv = -h * 0.92 * reste[i], pente = -lean * 90 + 5 * sin(t * 9) * (0.3 + pas);
      const f = g.createLinearGradient(0, lv, 0, 0);
      f.addColorStop(0, jus), f.addColorStop(1, fonce);
      g.fillStyle = f, g.beginPath(), g.moveTo(-50, 4), g.lineTo(-50, lv - pente), g.lineTo(50, lv + pente), g.lineTo(50, 4), g.fill();
      g.restore();
      verre(), (g.strokeStyle = "rgba(255,255,255,.9)"), (g.lineWidth = 5), g.stroke();
      g.restore();
      g.restore();
      // What is left, in figures.
      const w = 250;
      g.fillStyle = "rgba(0,0,0,.45)", box(g, x - w / 2 - 6, 806, w + 12, 36, 18), g.fill();
      g.fillStyle = CAMP[i], box(g, x - w / 2, 812, max(24, w * reste[i]), 24, 12), g.fill();
      if (devant === i && n > 0) write(g, "En tête", x, 330, { size: 34, color: CAMP[i], shade: "rgba(0,0,0,.5)" });
    });
    if (ordre) {
      const v = now - de;
      write(g, ordre, CX, 192, { w: 960, size: 60 * back(v * 3), rows: 2, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    }
    for (let i = 0; i < N; i++) g.fillStyle = i < n ? j.tons.or : "rgba(255,255,255,.22)", disc(g, CX + (i - (N - 1) / 2) * 40, 84, i < n ? 12 : 8), g.fill();
    claque(g, mot, CX, 400, now - motDe, 130, j.tons.vif);
  });
  j.seuls = true;
  j.temoin = () => ({ reste, n, ordre, pret, bouge });
  let compte = false;
  j.tous({ t: "garcon", coup: 0, service: false });
  j.ecoute = (i, r) => {
    if (r.r !== "garcon" || ![r.x, r.y, r.v, r.e].every(Number.isFinite)) return;
    pos[i] = [clamp(r.x, -1.1, 1.1), clamp(r.y, -1.1, 1.1)];
    sait[i] = r.e >= 0;
    bouge[i] = lerp(bouge[i], max(0, r.e), 0.12);
    pret[i] = hypot(r.x, r.y) < 0.7;
    if (!compte) return;
    const v = clamp(min(reste[i], r.v)), perdu = reste[i] - v;
    if (perdu > 0.03) {
      choc[i] = j.temps;
      j.sono.jouer("flac", { vol: clamp(0.3 + perdu * 3), ...son(i) });
      flaque.push({ x: CX + cote(i) * (262 + (random() - 0.3) * 160), r: 24 + perdu * 320, de: j.temps });
      if (flaque.length > 14) flaque.shift();
    }
    if (reste[i] > 0.04 && v <= 0.04) (mot = "Renversé !"), (motDe = j.temps), j.sono.jouer("casse", son(i)), j.signe(i, "non");
    reste[i] = v;
  };
  j.compte(20);
  let depuis = j.temps;
  await j.jusqua(() => (pret[0] && pret[1] ? j.temps - depuis > 1 : ((depuis = j.temps), false)), 20);
  j.compte(null);
  compte = true;
  DEUX.forEach((i) => j.change(i, { service: true }));
  j.sono.jouer("clochette");
  await j.attendre(0.8);
  let grogne = false;
  for (const id of liste) {
    if (reste[0] <= 0.04 && reste[1] <= 0.04) break;
    n++;
    ordre = sansPoint(id.startsWith("service_epice") ? DIT.service_epice[Number(id.split(".")[1])] : DIT.service[Number(id.split(".")[1])]);
    de = j.temps;
    j.sono.jouer("clochette", { vol: 0.8 });
    const pic = [0, 0];
    await j.dire(id, "fier", "montre");
    await j.jusqua(() => (DEUX.forEach((i) => (pic[i] = max(pic[i], bouge[i]))), false), 3.6 + 0.2 * n);
    // He watches. Those who did nothing get a nudge.
    const mous = DEUX.filter((i) => sait[i] && pic[i] < 0.5 && reste[i] > 0.04);
    if (mous.length) {
      mous.forEach((i) => j.change(i, { coup: ++coups[i] }));
      mous.forEach((i) => (choc[i] = j.temps));
      j.sono.jouer("tape");
      if (!grogne) (grogne = true), await j.dire(j.une("mou"), "choc", "montre");
      else await j.attendre(0.5);
    } else if (random() < 0.25 && max(...choc) > de) await j.dire(j.une("renverse"), "joie", "rit");
    ordre = "";
    await j.attendre(0.35);
  }
  compte = false;
  j.sono.jouer("gong", { vol: 0.7 });
  const e = reste[0] - reste[1], duel: Qui | -1 = abs(e) < 0.03 ? -1 : e > 0 ? 0 : 1;
  const roi = duel as Qui;
  mot = duel < 0 ? "Égalité !" : `${maj(nomDe(j, roi))} !`, (motDe = j.temps);
  j.joie = duel < 0 ? [0.4, 0.4] : duel ? [-0.8, 1] : [1, -0.8];
  if (duel >= 0) j.scene.eclat(CX + cote(roi) * 262, 480, CAMP[roi], 40, 480);
  j.tous({ t: "mur", mot: "Fin de service" });
  await j.attendre(1.8);
  return { ok: true, duel, note: duel < 0 ? 0.5 : clamp(0.55 + reste[roi] * 0.45) };
}
const sansPoint = (s: string) => s.replace(/\.$/, "");

// --- Six cups in the wind ---------------------------------------------------------------------------------------------
/** On the table: x from -1 to 1, z from 0 (us) to 1 (far away). */
const RANGS: [number, number][] = [[0, 0.62], [-0.17, 0.745], [0.17, 0.745], [-0.34, 0.87], [0, 0.87], [0.34, 0.87]];
const vue = (x: number, z: number, h = 0): [number, number, number] => {
  const s = lerp(1, 0.52, z);
  return [CX + x * 470 * s, 820 - 385 * ((1 - s) / 0.48) - h * s, s];
};
/** From how far it is pulled, to where it lands. */
export const vise = (x: number, y: number): [x: number, z: number] => [clamp(-x * 0.95, -1.1, 1.1), 0.2 + clamp(y) * 0.98];
export async function pong(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 3), [jus, fonce] = JUS[j.mode], la = RANGS.map(() => true), saute = RANGS.map(() => -9), tire: [number, number] = [0, 0], doux: [number, number] = [0, 0], dt = battement(j);
  // The cups that go for a walk: all together, and they wait while one of them is being filled.
  const bouge = est(j, "bouge"), R = RANGS.map(([x, z]) => [x, z] as [number, number]);
  let marche = 0;
  let tour: Qui = random() < 0.5 ? 0 : 1, vent = 0, soupir = -9, tient = false, lache = false, mot = "", motDe = -9, vol: { de: number; s: number; a: [number, number]; b: [number, number]; h: number; vent: number } | null = null, repos: [number, number] | null = null, coule: { i: number; de: number } | null = null, couleur = "#ffe36b";
  const balle = (g: G, x: number, z: number, h: number) => {
    const [px, py, s] = vue(x, z), r = 25 * s;
    g.fillStyle = "rgba(0,0,0,.3)", disc(g, px, py, r * (1 - min(0.5, h / 900)), r * 0.34), g.fill();
    g.fillStyle = "#e9e0f5", disc(g, px, py - h * s - r * 0.8, r), g.fill();
    g.fillStyle = "#fff", disc(g, px - r * 0.2, py - h * s - r, r * 0.68), g.fill();
    g.strokeStyle = CAMP[tour], (g.lineWidth = 4 * s), disc(g, px, py - h * s - r * 0.8, r), g.stroke();
  };
  const gobelet = (g: G, i: number, now: number, t: number) => {
    const [x, z] = R[i], c = coule?.i === i ? now - coule.de : -1, [px, py, s] = vue(x, z), part = !la[i] ? smooth((now - saute[i]) * 1.6) : 0, h = 128 * s, w = 62 * s;
    if (part >= 1) return;
    g.save(), g.translate(px, py - part * 460), g.rotate(part * 2.4 * (x >= 0 ? 1 : -1)), (g.globalAlpha = 1 - part * part);
    if (c >= 0) g.translate(5 * sin(c * 50) * max(0, 1 - c * 2), 0);
    g.fillStyle = "rgba(0,0,0,.32)", disc(g, 5, 2, w * 0.95, w * 0.26), g.fill();
    const q = g.createLinearGradient(-w, 0, w, 0);
    q.addColorStop(0, "#ff5d6f"), q.addColorStop(0.35, "#ff7d86"), q.addColorStop(1, "#b81d3a");
    g.fillStyle = q, g.beginPath(), g.moveTo(-w, -h), g.lineTo(-w * 0.74, 0), g.quadraticCurveTo(0, w * 0.26, w * 0.74, 0), g.lineTo(w, -h), g.fill();
    g.strokeStyle = "rgba(120,10,40,.35)", (g.lineWidth = 3 * s);
    for (const k of [0.38, 0.64]) g.beginPath(), g.moveTo(-w * lerp(1, 0.74, k), -h * (1 - k)), g.quadraticCurveTo(0, -h * (1 - k) + w * 0.24, w * lerp(1, 0.74, k), -h * (1 - k)), g.stroke();
    g.fillStyle = "#fff6e2", disc(g, 0, -h, w * 1.05, w * 0.33), g.fill();
    g.fillStyle = fonce, disc(g, 0, -h + 2, w * 0.88, w * 0.25), g.fill();
    g.fillStyle = jus, disc(g, 0, -h + 5 + 1.5 * sin(t * 3 + i), w * 0.8, w * 0.2), g.fill();
    g.restore(), (g.globalAlpha = 1);
  };
  j.tableau((g, u) => {
    const d = dt(), t = j.scene.t, now = j.temps, k = smooth(u * 1.6);
    if (bouge && !coule) (marche += d), R.forEach((p, i) => ((p[0] = RANGS[i][0] + 0.4 * sin(marche * 0.95)), (p[1] = RANGS[i][1] + 0.05 * sin(marche * 1.9))));
    DEUX.forEach((q) => (doux[q] = lerp(doux[q], tire[q], 1 - exp(-d * 20))));
    g.save(), g.translate(0, (1 - k) * 500);
    // The table goes away from us.
    const c = [vue(-1.06, -0.06), vue(1.06, -0.06), vue(1.06, 1.05), vue(-1.06, 1.05)];
    g.fillStyle = "rgba(0,0,0,.35)", g.beginPath(), c.forEach(([x, y]) => g.lineTo(x, y + 26)), g.fill();
    const bois = g.createLinearGradient(0, 430, 0, 840);
    bois.addColorStop(0, "#1b6f63"), bois.addColorStop(1, "#2ea08c");
    g.fillStyle = "#0f4a44", g.beginPath(), c.forEach(([x, y]) => g.lineTo(x, y + 16)), g.fill();
    g.fillStyle = bois, g.beginPath(), c.forEach(([x, y]) => g.lineTo(x, y)), g.fill();
    g.strokeStyle = "rgba(255,255,255,.75)", (g.lineWidth = 6), (g.lineJoin = "round"), g.beginPath(), [vue(-0.98, 0), vue(0.98, 0), vue(0.98, 1), vue(-0.98, 1)].forEach(([x, y]) => g.lineTo(x, y)), g.closePath(), g.stroke();
    g.lineWidth = 4, g.beginPath(), g.moveTo(...(vue(0, 0).slice(0, 2) as [number, number])), g.lineTo(...(vue(0, 1).slice(0, 2) as [number, number])), g.stroke();
    // His wind, as thick as it is strong.
    const f = clamp((now - soupir) * 1.4);
    if (vent) for (let i = 0; i < 7; i++) {
      const q = (t * (0.3 + abs(vent)) + i / 7) % 1, x = vent > 0 ? lerp(-1.25, 1.25, q) : lerp(1.25, -1.25, q), [px, py, s] = vue(x, 0.3 + 0.09 * i, 90 + 26 * sin(i * 3 + t));
      nuee(g, px, py, (22 + 64 * abs(vent)) * s, t + i, 0.85 * f * sin(q * PI) * (0.45 + abs(vent)));
    }
    const vole = vol && now >= vol.de, q = vole ? clamp((now - vol!.de) / vol!.s) : 0, bx = vole ? lerp(vol!.a[0], vol!.b[0], q) + vol!.vent * q * q : 0, bz = vole ? lerp(vol!.a[1], vol!.b[1], q) : 0, bh = vole ? 4 * vol!.h * q * (1 - q) : 0;
    const devant = (z: number) => !vole || bz <= z;
    [3, 4, 5, 1, 2, 0].forEach((i, n) => {
      // The ball goes behind what is nearer than it is.
      if (vole && n && !devant(R[i][1]) && devant(R[[3, 4, 5, 1, 2, 0][n - 1]][1])) balle(g, bx, bz, bh);
      gobelet(g, i, now, t);
    });
    if (vole && devant(0.62)) balle(g, bx, bz, bh);
    else if (vole && bz > 0.87 && q < 1) balle(g, bx, bz, bh);
    // Where it would go, if there were no wind: only the beginning.
    if (tient || lache) {
      const y = doux[1], x = doux[0], [ax, az] = vise(x, y), h = 210 + 130 * y;
      if (tient && y > 0.05) for (let i = 1; i < 9; i++) {
        const e = i * 0.062, [px, py, s] = vue(ax * e, az * e, 4 * h * e * (1 - e));
        g.fillStyle = CAMP[tour], (g.globalAlpha = 1 - i * 0.1), disc(g, px, py, 10 * s), g.fill();
      }
      g.globalAlpha = 1;
      if (tient) {
        const [px, py] = vue(x * 0.18, 0), by = py + y * 34;
        g.strokeStyle = "#ffcf8a", (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.moveTo(CX - 74, 812), g.lineTo(px, by - 16), g.lineTo(CX + 74, 812), g.stroke();
        balle(g, x * 0.18, -y * 0.09, 0);
      }
    }
    if (repos) balle(g, repos[0], repos[1], 0);
    g.restore();
    // The wind, for those who do not have the nose for it.
    const force = abs(vent) < 0.05 ? 0 : abs(vent) < 0.17 ? 1 : abs(vent) < 0.29 ? 2 : 3;
    g.fillStyle = "rgba(0,0,0,.42)", box(g, CX - 150, 158, 300, 62, 31), g.fill();
    if (!force) write(g, "Pas un souffle", CX, 190, { size: 32, color: "#fff6e2" });
    else for (let i = 0; i < 3; i++) {
      const s = vent > 0 ? 1 : -1, x = CX + s * (i - 1) * 76 + s * 5 * sin(t * 6 - i), on = i < force;
      g.strokeStyle = on ? "#b6e052" : "rgba(255,255,255,.2)", (g.lineWidth = 13), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(x - s * 13, 171), g.lineTo(x + s * 13, 189), g.lineTo(x - s * 13, 207), g.stroke();
    }
    J.affiche(g);
    claque(g, mot, CX, 340, now - motDe, 140, couleur);
  });
  j.seuls = true;
  j.temoin = () => ({ tour, vent, la, tient, pts: J.pts });
  const crie = (m: string, c = "#ffe36b") => ((mot = m), (motDe = j.temps), (couleur = c));
  j.ecoute = (i, r) => {
    if (r.r !== "fronde" || i !== tour || !tient || ![r.x, r.y].every(Number.isFinite)) return;
    tire[0] = clamp(r.x, -1, 1), (tire[1] = clamp(r.y));
    if (r.f && r.y > 0.08) (tient = false), (lache = true);
  };
  /** Which one is under it; `r`: how wide a mouth. */
  const sous = (x: number, z: number, r: number) => R.findIndex(([a, b], i) => la[i] && hypot((x - a) / 1, (z - b) * 1.45) < r);
  for (let n = 0; n < 16 && !J.fini; n++) {
    if (la.every((x) => !x)) la.fill(true);
    // A new wind each time each of you has played.
    if (n % 2 === 0) {
      vent = n ? pick([-1, 1]) * (0.08 + random() * 0.3) : pick([-1, 1]) * 0.1;
      soupir = j.temps;
      j.pete(pick(["ballon", "mouille", "trompette", "question"] as const), "marcel", 0.7);
      if (n && random() < 0.5) await j.dire(j.une("brise"), "tendre");
      else await j.attendre(0.7);
    }
    tire[0] = tire[1] = 0, (repos = null), (tient = true), (lache = false);
    j.montre(tour, { t: "fronde", tour: true, dit: "Tirez, lâchez !" });
    j.montre(autre(tour), { t: "fronde", tour: false, dit: "Déconcentrez l’autre" });
    j.joie = tour ? [0.5, 0.2] : [0.2, 0.5];
    j.compte(20);
    await j.jusqua(() => lache, 20);
    j.compte(null);
    // Asleep? It goes anyway, more or less.
    if (!lache) tire[0] = random() - 0.5, (tire[1] = random());
    tient = false, (lache = true);
    const [ax, az] = vise(tire[0], tire[1]), h = 210 + 130 * tire[1];
    j.sono.jouer("ressort", { vol: 0.6, ...son(tour) });
    vol = { de: j.temps, s: 0.95, a: [0, 0], b: [ax, az], h, vent };
    lache = false;
    await j.attendre(0.95);
    let [x, z] = [ax + vent, az], i = sous(x, z, 0.105), bords = 0;
    for (; i < 0 && bords < 2; bords++) {
      if (abs(x) > 1.04 || z > 1.04) break;
      const bord = sous(x, z, 0.19) >= 0, nx = x + (bord ? (random() - 0.5) * 0.3 : vent * 0.2), nz = z + (bord ? random() * 0.16 : 0.13);
      j.sono.jouer(bord ? "cran" : "balle", { vol: 0.8, rate: bord ? 1.3 : 1 + bords * 0.1 });
      vol = { de: j.temps, s: 0.36, a: [x, z], b: [nx, nz], h: bord ? 130 : 80, vent: 0 };
      await j.attendre(0.36);
      [x, z] = [nx, nz];
      i = sous(x, z, 0.105);
    }
    vol = null;
    if (i >= 0) {
      coule = { i, de: j.temps };
      j.sono.jouer("dedans");
      const [px, py, s] = vue(...R[i]);
      j.scene.eclat(px, py - 128 * s, jus, 26, 420);
      crie(bords ? "Ricochet !" : "Plouf !");
      J.marque(tour);
      await j.attendre(0.7);
      la[i] = false, (saute[i] = j.temps), (coule = null);
      await J.commente(j.une("dedans"));
    } else {
      if (abs(x) > 1.04 || z > 1.04) j.sono.jouer("sifflote", { vol: 0.35, rate: 1.4 });
      else (repos = [x, z]), j.sono.jouer("balle", { vol: 0.5 });
      j.joie[tour] = -0.6, (j.joie[1 - tour] = 0.8);
      if (random() < 0.4) await j.dire(j.une("dehors"), "joie", "rit");
      else await j.attendre(0.7);
    }
    tour = autre(tour);
  }
  return J.rend();
}
