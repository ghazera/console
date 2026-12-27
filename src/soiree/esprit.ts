// A board, a piece of wood, two fingers, two secret words. And somebody else, who writes as well.
import { DEUX, type Qui } from "./jeu";
import { LETTRES, MOTS_MORTS, SIENS } from "./alphabet";
import { battement, CAMP } from "./joute";
import { EUX, spectre, SPECTRES, surgit } from "./nain";
import { bougie, charge, grain, piece, serif, vignette } from "./ombre";
import { autre, maj, nomDe, son, type Manche } from "./outils";
import { abs, back, box, clamp, cos, exp, floor, hypot, lerp, max, min, pick, random, shuffle, sin, smooth, TAU, type G } from "./pinceau";
import { toileDe } from "./traits";

const VIEUX = "Georgia, 'Times New Roman', serif";
/** Burnt into the wood, a long time ago. */
function brule(g: G, s: string, x: number, y: number, k: number, a = 0.86) {
  (g.font = `700 ${k}px ${VIEUX}`), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = `rgba(196,150,96,${0.2 * a})`), g.fillText(s, x + 1.5, y + 2.5), (g.fillStyle = `rgba(14,7,3,${a})`), g.fillText(s, x, y);
}
const HAUT = 300;
function planche(g: G) {
  // The table first, then the board: walnut, worn where the hands go.
  const s = g.createLinearGradient(0, 250, 0, 900); s.addColorStop(0, "rgba(12,8,7,0)"), s.addColorStop(0.12, "#120b09"), s.addColorStop(1, "#1c110c"), (g.fillStyle = s), g.fillRect(0, 250, 1600, 650);
  g.save(), (g.shadowColor = "#000"), (g.shadowBlur = 46), (g.shadowOffsetY = 18), (g.fillStyle = "#24140b"), box(g, 92, HAUT, 1416, 570, 26), g.fill(), g.restore();
  g.save(), box(g, 98, HAUT + 4, 1404, 560, 24), g.clip();
  const b = g.createRadialGradient(800, 560, 60, 800, 600, 860); b.addColorStop(0, "#8a5a32"), b.addColorStop(0.5, "#663d20"), b.addColorStop(1, "#2c190d"), (g.fillStyle = b), g.fillRect(0, HAUT, 1600, 600);
  for (let i = 0; i < 260; i++) {
    const y = HAUT + random() * 580, d = 10 * sin(i * 1.7), n = random();
    (g.strokeStyle = n < 0.62 ? `rgba(26,12,5,${0.05 + 0.2 * random()})` : `rgba(214,160,104,${0.03 + 0.07 * random()})`), (g.lineWidth = 0.6 + 2.6 * random() * random()), g.beginPath(), g.moveTo(90, y), g.bezierCurveTo(480, y + d, 1080, y - d * 1.4, 1510, y + d * 0.6), g.stroke();
  }
  // Knots, rings of glasses, scratches, wax.
  for (const [x, y, r] of [[318, 792, 30], [1296, 404, 22], [1090, 806, 16]]) for (let k = 5; k > 0; k--) (g.strokeStyle = "rgba(20,9,4,.32)"), (g.lineWidth = 2.4), g.beginPath(), g.ellipse(x, y, (r * k) / 3, (r * k) / 6.5, 0.1, 0, TAU), g.stroke();
  (g.strokeStyle = "rgba(12,6,3,.3)"), (g.lineWidth = 5), g.beginPath(), g.arc(1330, 766, 58, 0.3, 5.6), g.stroke();
  for (let i = 0; i < 46; i++) { const x = 130 + random() * 1340, y = HAUT + 20 + random() * 530, a = random() * TAU, l = 14 + 60 * random() * random(); (g.strokeStyle = random() < 0.5 ? "rgba(224,176,120,.16)" : "rgba(10,5,2,.34)"), (g.lineWidth = 1.2), g.beginPath(), g.moveTo(x, y), g.lineTo(x + l * cos(a), y + l * 0.5 * sin(a)), g.stroke(); }
  for (const [c, [x, y]] of Object.entries(LETTRES)) brule(g, c, x, y, 74, 0.7 + 0.25 * random());
  brule(g, "Oui", 246, 372, 46), brule(g, "Non", 1354, 372, 46), brule(g, "Au revoir", 800, 818, 42);
  g.strokeStyle = "rgba(14,7,3,.7)", (g.lineWidth = 3), box(g, 124, HAUT + 28, 1352, 512, 14), g.stroke(), g.restore();
  const v = g.createRadialGradient(800, 570, 260, 800, 590, 900); v.addColorStop(0, "rgba(4,2,2,0)"), v.addColorStop(1, "rgba(4,2,2,.82)"), (g.fillStyle = v), g.fillRect(0, 262, 1600, 638);
}
/** A hand that comes out of the dark, one finger down. */
function main(g: G, s: number, x: number, y: number, c: string, serre: number) {
  const bx = 800 + s * 560, px = x + s * 74, py = y + 122, a = Math.atan2(960 - py, bx - px);
  g.save(), (g.lineCap = "round"), (g.lineJoin = "round"), (g.shadowColor = "rgba(0,0,0,.8)"), (g.shadowBlur = 26), (g.shadowOffsetY = 16);
  // The sleeve, the cuff, the back of the hand.
  g.strokeStyle = "#0c0a0d", (g.lineWidth = 104), g.beginPath(), g.moveTo(bx + 60 * cos(a), 1010), g.lineTo(px + 74 * cos(a), py + 74 * sin(a)), g.stroke(), (g.shadowBlur = 0), (g.shadowOffsetY = 0);
  g.strokeStyle = c, (g.globalAlpha = 0.55), (g.lineCap = "butt"), (g.lineWidth = 98), g.beginPath(), g.moveTo(px + 62 * cos(a), py + 62 * sin(a)), g.lineTo(px + 52 * cos(a), py + 52 * sin(a)), g.stroke(), (g.globalAlpha = 1), (g.lineCap = "round");
  const peau = g.createLinearGradient(x, y, px + 40 * cos(a), py + 60); peau.addColorStop(0, "#a47b5e"), peau.addColorStop(0.35, "#6a4832"), peau.addColorStop(0.8, "#24150f"), peau.addColorStop(1, "#120a08");
  g.strokeStyle = peau, (g.lineWidth = 70), g.beginPath(), g.moveTo(px + 34 * cos(a), py + 34 * sin(a)), g.lineTo(px - 4 * s, py - 6), g.stroke();
  // Folded fingers, and the one that touches.
  for (let k = 3; k > 0; k--) (g.lineWidth = 25), g.beginPath(), g.moveTo(px + s * (4 + k * 13), py - 14), g.quadraticCurveTo(px + s * (2 + k * 15), py - 46 + k * 7, px + s * (-6 + k * 14), py - 30 + k * 9), g.stroke(), (g.strokeStyle = "rgba(30,16,10,.5)"), (g.lineWidth = 2), g.beginPath(), g.moveTo(px + s * (-4 + k * 13), py - 8), g.quadraticCurveTo(px + s * (-5 + k * 15), py - 36 + k * 7, px + s * (-12 + k * 14), py - 28 + k * 9), g.stroke(), (g.strokeStyle = peau);
  (g.lineWidth = 24), g.beginPath(), g.moveTo(px - s * 12, py - 14), g.quadraticCurveTo(px - s * 22, py - 74 - 10 * serre, x + s * 8, y + 8), g.stroke();
  (g.fillStyle = "rgba(214,178,150,.5)"), g.beginPath(), g.ellipse(x + s * 9, y + 5, 7.5, 10, s * -0.5, 0, TAU), g.fill(), g.restore();
}
/** The thing one pushes; or not. */
function goutte(g: G, x: number, y: number, a: number, sur: string, u: number) {
  g.save(), g.translate(x, y), g.rotate(a), (g.shadowColor = "rgba(0,0,0,.85)"), (g.shadowBlur = 30), (g.shadowOffsetY = 20);
  const c = g.createLinearGradient(-90, -110, 90, 110); c.addColorStop(0, "#c9b48c"), c.addColorStop(0.45, "#8e7650"), c.addColorStop(1, "#4a3922");
  (g.fillStyle = c), g.beginPath(), g.moveTo(0, -128), g.bezierCurveTo(30, -78, 104, -34, 98, 34), g.bezierCurveTo(92, 100, -92, 100, -98, 34), g.bezierCurveTo(-104, -34, -30, -78, 0, -128), g.closePath(), g.arc(0, 0, 44, 0, TAU, true), g.fill("evenodd");
  (g.shadowBlur = 0), (g.shadowOffsetY = 0), (g.strokeStyle = "rgba(255,236,196,.35)"), (g.lineWidth = 2.5), g.beginPath(), g.moveTo(0, -124), g.bezierCurveTo(-30, -76, -102, -34, -95, 34), g.stroke();
  // Through the glass, the letter is larger than it was.
  const v = g.createRadialGradient(-12, -14, 4, 0, 0, 46); v.addColorStop(0, "rgba(255,232,190,.2)"), v.addColorStop(0.75, "rgba(255,214,160,.12)"), v.addColorStop(1, "rgba(8,4,2,.55)"), (g.fillStyle = v), g.beginPath(), g.arc(0, 0, 44, 0, TAU), g.fill();
  g.rotate(-a), sur && brule(g, sur, 0, 2, 74 + 14 * u, 1), g.rotate(a);
  (g.strokeStyle = "#3a2b18"), (g.lineWidth = 6), g.beginPath(), g.arc(0, 0, 45, 0, TAU), g.stroke(), (g.strokeStyle = "rgba(255,238,200,.4)"), (g.lineWidth = 2), g.beginPath(), g.arc(0, 0, 47, 3.5, 5.2), g.stroke(), g.restore();
}
export const esprit: Manche["joue"] = async (j) => {
  await charge(["cave-flou", ...EUX]);
  const pas = battement(j), fond = toileDe(1600, 900, planche), mots = shuffle(MOTS_MORTS).slice(0, 2), sien = SIENS[j.tire("esprit.sien", SIENS)], qui = floor(random() * SPECTRES);
  // Not the same first letters: that would be too easy to guess.
  if (mots[0][0] === mots[1][0]) mots[1] = pick(MOTS_MORTS.filter((m) => m[0] !== mots[0][0]));
  const la = [0, 0], tire = [[0, 0], [0, 0]], P = { x: 800, y: 650, vx: 0, vy: 0, a: 0 }, eu = [-9, -9], S = 100;
  let va = false, roi: Qui | -1 = -1, sur = "", depuis = 0, prochain = 9, jusqu = 0, il = 0, ilDe = -9, flamme = 1, vu = "", la_ = 0, fini = 0, peur = 0, premier = true;
  const vue = (i: Qui) => ({ t: "curseur", dit: "Votre mot, lettre après lettre", axe: "xy", mot: `${mots[i].slice(0, la[i])}${la[i] < 6 ? `›${mots[i].slice(la[i])}` : ""}` }) as const;
  j.tableau((g, u) => {
    const t = j.temps, dt = pas(), lui = va && t < jusqu;
    if (va && roi < 0 && !fini) {
      // Both pull; whoever pulls harder is right. Now and then a third hand, and it knows where it is going.
      if (t > prochain && !lui) {
        (jusqu = t + 2.9 + 0.1 * il), (prochain = jusqu + 4 + random() * 3), (vu = ""), (depuis = 0), j.sono.jouer("gemit", { vol: 0.5 }), DEUX.forEach((i) => j.signe(i, "toc"));
        if (!j.sono.parole) void j.dire(j.une("fantome_tire")).catch(() => 0);
      }
      const but = LETTRES[sien[il]], h = hypot(but[0] - P.x, but[1] - P.y), force = lui ? 1.12 + 0.05 * il : 0, k = min(1, h / 60) * force;
      const fx = tire[0][0] + tire[1][0] + ((but[0] - P.x) / (h || 1)) * k, fy = tire[0][1] + tire[1][1] + ((but[1] - P.y) / (h || 1)) * k, f = 1 - exp(-dt * 3.4);
      P.vx = lerp(P.vx, fx * 330, f), (P.vy = lerp(P.vy, fy * 300, f)), (P.x = clamp(P.x + P.vx * dt, 170, 1430)), (P.y = clamp(P.y + P.vy * dt, 372, 806));
      const c = Object.keys(LETTRES).reduce((a, b) => (hypot(LETTRES[a][0] - P.x, LETTRES[a][1] - P.y) < hypot(LETTRES[b][0] - P.x, LETTRES[b][1] - P.y) ? a : b)), d = hypot(LETTRES[c][0] - P.x, LETTRES[c][1] - P.y);
      if (c !== sur || d > 46) (sur = d <= 46 ? c : ""), (depuis = 0), d > 60 && (vu = "");
      else depuis += dt;
      if (sur && depuis > 0.5 && vu !== sur) {
        vu = sur;
        if (lui && sien[il] === sur) {
          il++, (ilDe = t), (jusqu = min(jusqu, t + 0.3)), j.sono.jouer("ongles", { vol: 0.7 }), (peur = 1);
          if (il >= sien.length) fini = t;
        }
        // The same letter may serve everybody.
        for (const i of DEUX) if (mots[i][la[i]] === sur) {
          la[i]++, (eu[i] = t), j.signe(i, "oui"), j.sono.jouer("cloche", { ...son(i), vol: 0.5, rate: 0.7 }), j.change(i, { mot: vue(i).mot });
          if (la[i] >= 6 && roi < 0 && !fini) roi = i;
        }
      }
    }
    const v = hypot(P.vx, P.vy);
    P.a = lerp(P.a, clamp(P.vx / 900, -0.4, 0.4), 0.08), (flamme = lerp(flamme, lui ? 0.16 : 1, 0.05)), (la_ = lerp(la_, lui ? 1 : 0.12 * min(3, il), 0.03)), (peur = lerp(peur, 0, 0.04));
    // The cellar; and whoever stands on the other side of the table.
    (g.fillStyle = "#050406"), g.fillRect(0, 0, 1600, 900), piece(g, "cave-flou", 1.12, 800, 300, 0.34 + 0.2 * flamme);
    if (la_ > 0.02) g.save(), (g.globalAlpha = la_ * (0.72 + 0.28 * (random() < 0.06 ? 0 : 1))), spectre(g, qui, 800 + 6 * sin(t * 0.7), 196 - 14 * la_ + 26 * peur, 104 + 34 * la_ + 16 * peur, t, lui ? 0.3 : 0), g.restore();
    const n = g.createLinearGradient(0, 0, 0, 330); n.addColorStop(0, "rgba(4,3,5,.55)"), n.addColorStop(0.5, "rgba(4,3,5,.05)"), n.addColorStop(1, "rgba(4,3,5,.75)"), (g.fillStyle = n), g.fillRect(0, 0, 1600, 330);
    g.drawImage(fond, 0, 0);
    // Two candles make all the light there is.
    for (const x of [196, 1404]) { const l = g.createRadialGradient(x, 250, 10, x, 330, 620); l.addColorStop(0, `rgba(255,176,86,${0.34 * flamme})`), l.addColorStop(1, "rgba(255,140,50,0)"), g.save(), (g.globalCompositeOperation = "lighter"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900), g.restore(), bougie(g, x, 306, 96 + 20 * flamme, t + x, !fini && (flamme > 0.3 || sin(t * 40 + x) > -0.4), fini ? t - fini : 9); }
    if (flamme < 0.95) (g.fillStyle = `rgba(2,2,6,${0.42 * (1 - flamme)})`), g.fillRect(0, 0, 1600, 900);
    // What he has written stays in the wood.
    if (il) {
      g.save(), g.translate(800, 350), (g.font = `italic 700 52px ${VIEUX}`), (g.textAlign = "center"), (g.textBaseline = "middle");
      for (let k = 0; k < sien.length; k++) { const x = (k - (sien.length - 1) / 2) * 50, z = k === il - 1 ? clamp((t - ilDe) * 2) : 1; k < il ? ((g.fillStyle = `rgba(190,38,32,${0.92 * z})`), g.save(), g.translate(x, 0), g.rotate(0.09 * sin(k * 5)), g.scale(1 + 0.5 * (1 - z), 1 + 0.5 * (1 - z)), g.fillText(sien[k], 0, 0), g.restore()) : ((g.fillStyle = "rgba(190,38,32,.4)"), g.fillRect(x - 17, 24, 34, 3)); }
      g.restore();
    }
    goutte(g, P.x, P.y, P.a, sur, clamp(depuis * 2));
    for (const i of DEUX) {
      const s = i ? 1 : -1, k = hypot(tire[i][0], tire[i][1]);
      main(g, s, P.x + s * 58 + tire[i][0] * 5, P.y + 62 + tire[i][1] * 5, CAMP[i], k);
      const x = 800 + s * 540;
      serif(g, maj(nomDe(j, i)), x, 50, 38, CAMP[i], 0.95, 280);
      // How far each one is: never the word itself.
      for (let q = 0; q < 6; q++) { const on = q < la[i], z = on && q === la[i] - 1 ? back((t - eu[i]) * 3) : 1, bx = x + (q - 2.5) * 40; (g.fillStyle = on ? CAMP[i] : "rgba(233,226,210,.28)"), g.fillRect(bx - 14, 92 - (on ? 5 * z : 1), 28, on ? 10 * z : 2.5); }
    }
    if (v > 60 && random() < dt * 2.4) j.sono.jouer("raclement", { vol: 0.24, rate: 0.7 + v / 1100 });
    vignette(g, 0.6, 800, 520, 1050, 360), grain(g, 0.06);
    if (lui && premier) serif(g, "Quelqu’un d’autre écrit. Retenez-le.", 800, 772, 42);
    if (roi >= 0) { const z = smooth((t - eu[roi]) * 1.4); (g.fillStyle = `rgba(3,2,4,${0.72 * z})`), g.fillRect(0, 0, 1600, 900), serif(g, mots[roi as Qui].toLowerCase(), 800, 440, 150, CAMP[roi as Qui], z), serif(g, maj(nomDe(j, roi as Qui)), 800, 560, 44, "#e9e2d2", z); }
    if (fini) { const z = t - fini; (g.fillStyle = `rgba(3,2,4,${0.94 * smooth(z * 2)})`), g.fillRect(0, 0, 1600, 900), z < 2.5 && serif(g, sien.toLowerCase(), 800, 440, 170 + z * 14, "#b8322b", smooth(z * 1.6)), z >= 2.5 && surgit(g, qui, z - 2.5, t); }
    if (!va && roi < 0 && !fini) (g.fillStyle = `rgba(3,2,4,${0.85 * (1 - smooth((u - 0.6) * 0.7))})`), g.fillRect(0, 0, 1600, 900);
  });
  (j.seuls = j.sobre = true);
  j.temoin = () => ({ jeu: "esprit", lettres: LETTRES, mots, la, il, sien, lui: j.temps < jusqu, P: { x: P.x, y: P.y }, va, roi, fini: !!fini });
  j.ecoute = (i, r) => {
    if (r.r === "curseur") { const x = clamp(Number(r.x) || 0, -1, 1), y = clamp(Number(r.y) || 0, -1, 1), n = max(1, hypot(x, y)); tire[i] = r.b === false ? [0, 0] : [x / n, y / n]; }
  };
  j.tous((i) => vue(i)), j.sono.jouer("bougie", { vol: 0.6 }), j.sono.jouer("respire", { vol: 0.4, apres: 1.4 });
  await j.dire(j.une("fantome_salut"));
  va = true, (prochain = j.temps + 7), j.compte(S);
  while (roi < 0 && !fini && j.reste > 0) { await j.jusqua(() => roi >= 0 || fini > 0 || (premier && jusqu > 0 && j.temps > jusqu), 1); if (premier && jusqu > 0 && j.temps > jusqu) premier = false; }
  j.compte(null), (j.ecoute = null);
  if (fini) {
    j.tous({ t: "noir", mot: "" }), j.sono.tais(), j.sono.musique(null), j.sono.jouer("eteint", { vol: 0.8 });
    await j.jusqua(() => j.temps - fini > 2.5, 4), j.sono.jouer("surgit", { vol: 1 }), DEUX.forEach((i) => j.signe(i, "non")), (j.scene.secousse = 1);
    await j.attendre(1.6), await j.dire(j.une("esprit_lui"), "choc");
    return { ok: false, note: 0.2 };
  }
  if (roi < 0) roi = la[0] === la[1] ? -1 : la[0] > la[1] ? 0 : 1, roi >= 0 && (eu[roi as Qui] = j.temps);
  va = false, j.sono.jouer("cloche", { vol: 0.6, rate: 0.5 });
  j.tous((i) => ({ t: "mur", mot: i === roi ? "Il vous a choisi" : `Il fallait écrire « ${mots[autre(i)].toLowerCase()} »` }));
  await j.attendre(1.2), await j.dire(j.une("fantome_fin")), await j.dire(j.une("esprit_fin"), "doute");
  return { ok: true, duel: roi, note: clamp(0.5 + abs(la[0] - la[1]) / 8) };
};
