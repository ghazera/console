// A board, a drop of wood, two fingers, two words; and a plumber who has been dead since 1987.
import { DEUX, type Qui } from "./jeu";
import { LETTRES, MOTS_MORTS } from "./alphabet";
import { battement, CAMP } from "./joute";
import { autre, son, type Manche } from "./outils";
import { abs, back, box, clamp, cos, disc, exp, hypot, lerp, max, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { INK, pave, rond, toileDe, trait } from "./traits";

function planche(g: G) {
  g.fillStyle = "#1a0f1f", g.fillRect(0, 0, 1600, 900), pave(g, "#3a1f2a", 0, 730, 1600, 170, 0);
  pave(g, "rgba(0,0,0,.5)", 70, 200, 1470, 664, 60), pave(g, "#7a4a24", 60, 184, 1480, 664, 60), pave(g, "#c98f4f", 76, 200, 1448, 632, 50);
  for (let i = 0; i < 24; i++) (g.strokeStyle = i % 2 ? "rgba(110,60,20,.16)" : "rgba(255,220,160,.13)"), (g.lineWidth = 5), g.beginPath(), g.moveTo(80, 216 + i * 26), g.bezierCurveTo(500, 196 + i * 27, 1000, 240 + i * 25, 1520, 212 + i * 26), g.stroke();
  g.strokeStyle = "#5a3012", (g.lineWidth = 6), box(g, 98, 222, 1404, 588, 38), g.stroke();
  for (const [c, [x, y]] of Object.entries(LETTRES)) write(g, c, x, y, { size: 74, color: "#4a2410" });
  // A sun, a moon, and a tap.
  g.save(), g.translate(190, 740), rond(g, "#4a2410", 0, 0, 27);
  for (let i = 0; i < 8; i++) g.rotate(TAU / 8), pave(g, "#4a2410", -4, -52, 8, 16, 3);
  g.restore(), rond(g, "#4a2410", 1410, 740, 38), rond(g, "#c98f4f", 1426, 728, 34), write(g, "Oui", 420, 280 - 8, { size: 44, color: "#4a2410" }), write(g, "Non", 1180, 272, { size: 44, color: "#4a2410" }), write(g, "Fuite", 800, 780, { size: 40, color: "#4a2410" });
}
/** Somebody in overalls, seen through. */
function plombier(g: G, x: number, y: number, r: number, t: number, bouche: number) {
  g.save(), g.translate(x, y + 9 * sin(t * 1.3)), g.scale(r / 100, r / 100), (g.lineCap = g.lineJoin = "round"), (g.globalAlpha = 0.86);
  g.fillStyle = "#bfe0ea", g.beginPath(), g.moveTo(-104, 40), g.quadraticCurveTo(-70, 0, 0, 0), g.quadraticCurveTo(70, 0, 104, 40), g.bezierCurveTo(120, 150, 70, 190, 40 + 16 * sin(t * 2), 260), g.bezierCurveTo(0, 210, -30, 230, -60 + 12 * sin(t * 2.4), 250), g.bezierCurveTo(-90, 190, -118, 150, -104, 40), g.fill();
  pave(g, "#7fb0c4", -54, 34, 108, 110, 16), trait(g, "#7fb0c4", 15, -48, 40, -58, 4), trait(g, "#7fb0c4", 15, 48, 40, 58, 4), pave(g, "#a5cbd8", -30, 62, 60, 40, 8);
  rond(g, "#d5edf3", 0, -52, 58, 62), g.fillStyle = "#8fbccc", g.beginPath(), g.arc(0, -78, 60, PI, 0), g.fill(), pave(g, "#8fbccc", -8, -86, 88, 14, 7);
  for (const s of [-1, 1]) rond(g, "#fff", s * 22, -56, 14, 12), rond(g, "#2a4a5a", s * 22 + 3 * sin(t), -54, 5), trait(g, "#6a98aa", 7, s * 10, -76, s * 36, -72);
  rond(g, "#f0b8b0", 0, -36, 14, 12);
  // The moustache does all the work.
  for (const s of [-1, 1]) g.fillStyle = "#6a98aa", g.beginPath(), g.moveTo(0, -26), g.quadraticCurveTo(s * 30, -38 - 6 * bouche, s * 46, -14), g.quadraticCurveTo(s * 24, -8, 0, -14), g.fill();
  rond(g, "#2a4a5a", 0, -8 + 4 * bouche, 12, 2 + 13 * bouche);
  trait(g, "#d5edf3", 24, 92, 60, 132, 20 + 10 * sin(t * 1.7)), g.save(), g.translate(136, 8 + 10 * sin(t * 1.7)), g.rotate(0.5), pave(g, "#e2343f", -9, -20, 18, 96, 8), (g.strokeStyle = "#8a96a8"), (g.lineWidth = 15), g.beginPath(), g.arc(0, -40, 24, 0.5, PI - 0.5, true), g.stroke(), g.restore();
  g.restore();
}
export const esprit: Manche["joue"] = async (j) => {
  const pas = battement(j), fond = toileDe(1600, 900, planche), mots = shuffle(MOTS_MORTS).slice(0, 2);
  // Not the same first letters: that would be too easy to guess.
  if (mots[0][0] === mots[1][0]) mots[1] = pick(MOTS_MORTS.filter((m) => m[0] !== mots[0][0]));
  const la = [0, 0], tire = [[0, 0], [0, 0]], P = { x: 800, y: 560, vx: 0, vy: 0, a: 0 }, eu = [-9, -9], S = 100;
  let va = false, roi: Qui | -1 = -1, sur = "", depuis = 0, esprit = [0, 0], prochain = 9, flamme = 1, vu = "";
  const vue = (i: Qui) => ({ t: "curseur", dit: "Votre mot, lettre après lettre", axe: "xy", mot: `${mots[i].slice(0, la[i])}${la[i] < 6 ? `›${mots[i].slice(la[i])}` : ""}` }) as const;
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    if (va && roi < 0) {
      // Both pull; whoever pulls harder is right. Now and then, a third hand.
      if (t > prochain && esprit[0] === 0 && esprit[1] === 0) {
        const a = random() * TAU;
        esprit = [cos(a) * 0.95, sin(a) * 0.95], (prochain = t + 1.7), j.sono.jouer("hululement", { vol: 0.4 }), !j.sono.parole && void j.dire(j.une("fantome_tire")).catch(() => 0);
      } else if (t > prochain && (esprit[0] || esprit[1])) (esprit = [0, 0]), (prochain = t + 8 + random() * 7);
      const fx = tire[0][0] + tire[1][0] + esprit[0], fy = tire[0][1] + tire[1][1] + esprit[1], f = 1 - exp(-dt * 3.4);
      P.vx = lerp(P.vx, fx * 330, f), (P.vy = lerp(P.vy, fy * 300, f)), (P.x = clamp(P.x + P.vx * dt, 170, 1430)), (P.y = clamp(P.y + P.vy * dt, 286, 760));
      const c = Object.keys(LETTRES).reduce((a, b) => (hypot(LETTRES[a][0] - P.x, LETTRES[a][1] - P.y) < hypot(LETTRES[b][0] - P.x, LETTRES[b][1] - P.y) ? a : b)), d = hypot(LETTRES[c][0] - P.x, LETTRES[c][1] - P.y);
      if (c !== sur || d > 46) (sur = d <= 46 ? c : ""), (depuis = 0), d > 60 && (vu = "");
      else depuis += dt;
      if (sur && depuis > 0.5 && vu !== sur) {
        vu = sur;
        // The same letter may serve both.
        for (const i of DEUX) if (mots[i][la[i]] === sur) {
          la[i]++, (eu[i] = t), (j.joie[i] = 1), j.signe(i, "oui"), j.sono.jouer("cloche", { vol: 0.7, ...son(i) }), j.change(i, { mot: vue(i).mot }), j.scene.eclat(P.x, P.y, CAMP[i], 20, 240);
          if (la[i] >= 6 && roi < 0) roi = i;
        }
      }
    }
    const v = hypot(P.vx, P.vy);
    P.a = lerp(P.a, clamp(P.vx / 900, -0.4, 0.4), 0.08), (flamme = lerp(flamme, esprit[0] || esprit[1] ? 0.4 : 1, 0.06));
    g.drawImage(fond, 0, 0);
    plombier(g, 800, 118, 74, t, j.invite);
    for (const x of [120, 1480]) pave(g, "#efe3c8", x - 18, 86, 36, 104, 7), rond(g, `rgba(255,200,90,${0.13 * flamme})`, x, 70, 130), rond(g, "#ff9f1c", x + 2 * sin(t * 13), 66, 11 * flamme, 26 * flamme), rond(g, "#fff6c9", x, 74, 5 * flamme, 12 * flamme);
    if (sur) rond(g, "rgba(255,236,160,.55)", LETTRES[sur][0], LETTRES[sur][1], 50 * clamp(depuis * 3)), write(g, sur, LETTRES[sur][0], LETTRES[sur][1], { size: 84, color: "#7a1f2f" });
    // The drop, its glass eye, and the two fingers on it.
    g.save(), g.translate(P.x, P.y + 26), g.rotate(P.a), g.fillStyle = "rgba(0,0,0,.35)", disc(g, 8, 20, 96, 78), g.fill(), (g.fillStyle = "#8a4a2a"), g.beginPath(), g.moveTo(0, -112), g.bezierCurveTo(44, -60, 96, -20, 90, 34), g.bezierCurveTo(84, 92, -84, 92, -90, 34), g.bezierCurveTo(-96, -20, -44, -60, 0, -112), g.fill(), (g.strokeStyle = "#5a2a14"), (g.lineWidth = 6), g.stroke();
    (g.fillStyle = "rgba(210,240,245,.42)"), disc(g, 0, -24, 40), g.fill(), (g.strokeStyle = "#e8c98a"), (g.lineWidth = 7), disc(g, 0, -24, 40), g.stroke(), g.restore();
    if (sur) write(g, sur, LETTRES[sur][0], LETTRES[sur][1], { size: 84, color: "#7a1f2f" });
    for (const i of DEUX) {
      const s = i ? 1 : -1, x = P.x + s * 44, y = P.y + 76, hx = 800 + s * 690, hy = 850, k = hypot(tire[i][0], tire[i][1]);
      g.lineCap = "round", g.strokeStyle = CAMP[i], (g.lineWidth = 46), g.beginPath(), g.moveTo(hx, 930), g.quadraticCurveTo(lerp(hx, x, 0.4), 960, x + s * 26, y + 34), g.stroke(), trait(g, "#ffd9b8", 24, x + s * 26, y + 34, x + tire[i][0] * 9, y + tire[i][1] * 9), rond(g, "#ffd9b8", x + s * 34, y + 44, 30, 26);
      tete(g, j.nom(i), hx, hy - 60, 66, { t, joie: j.joie[i], oeil: -s });
      // How far each one is: never the word itself.
      for (let q = 0; q < 6; q++) { const on = q < la[i], p = on && q === la[i] - 1 ? back((t - eu[i]) * 3) : 1, bx = 800 + s * (300 + (i ? q : 5 - q) * 58); pave(g, "rgba(0,0,0,.45)", bx - 24, 96, 48, 58, 8), on ? (pave(g, CAMP[i], bx - 24 * p, 125 - 29 * p, 48 * p, 58 * p, 8), write(g, mots[i][q], bx, 127, { size: 40, color: INK })) : rond(g, "rgba(255,255,255,.25)", bx, 125, 6); }
      if (k > 0.8) write(g, "C’est pas moi", hx - s * 40, hy - 160 - 6 * sin(t * 9), { size: 32, w: 220, rows: 1, color: "#ffe9c9" });
    }
    if (esprit[0] || esprit[1]) for (let k = 0; k < 3; k++) { const q = (t * 1.3 + k / 3) % 1; g.globalAlpha = 0.5 * (1 - q), (g.strokeStyle = "#bfe0ea"), (g.lineWidth = 9), disc(g, P.x, P.y, 90 + q * 130), g.stroke(), (g.globalAlpha = 1); }
    if (v > 60 && random() < dt * 2.4) j.sono.jouer("raclement", { vol: 0.22, rate: 0.8 + v / 900 });
    if (roi >= 0) { g.fillStyle = "rgba(20,6,26,.6)", g.fillRect(0, 380, 1600, 190), write(g, `${mots[roi as Qui]} !`, 800, 478, { size: 150, color: CAMP[roi as Qui] }); }
    if (!va) (g.fillStyle = `rgba(8,3,12,${0.5 * (1 - smooth(u - 1))})`), g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "esprit", lettres: LETTRES, mots, la, P: { x: P.x, y: P.y }, va, roi });
  j.ecoute = (i, r) => {
    if (r.r === "curseur") { const x = clamp(Number(r.x) || 0, -1, 1), y = clamp(Number(r.y) || 0, -1, 1), n = max(1, hypot(x, y)); tire[i] = r.b === false ? [0, 0] : [x / n, y / n]; }
  };
  j.tous((i) => vue(i)), j.sono.jouer("hululement", { vol: 0.6 });
  await j.dire(j.une("fantome_salut"));
  va = true, (prochain = j.temps + 9), j.compte(S);
  await j.jusqua(() => roi >= 0, S), j.compte(null), (j.ecoute = null);
  if (roi < 0) roi = la[0] === la[1] ? -1 : la[0] > la[1] ? 0 : 1;
  va = false, roi >= 0 && ((j.joie[roi as Qui] = 1), (j.joie[autre(roi as Qui)] = -0.8)), j.sono.jouer("gagne", { vol: 0.6 });
  j.tous((i) => ({ t: "mur", mot: i === roi ? "L’esprit vous a choisi" : `Il voulait dire ${mots[autre(i)]}` }));
  await j.attendre(1.2), await j.dire(j.une("fantome_fin")), await j.dire(j.une("esprit_fin"), "doute");
  return { ok: true, duel: roi, note: clamp(0.5 + abs(la[0] - la[1]) / 8) };
};
