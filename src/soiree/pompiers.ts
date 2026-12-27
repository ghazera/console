// Everybody jumps from the sixth floor because of a gratin. You hold the sheet.
import { DEUX } from "./jeu";
import { battement, CAMP, claque } from "./joute";
import { type Manche } from "./outils";
import { abs, back, box, clamp, disc, exp, lerp, max, PI, random, shuffle, sin, smooth, write, type G } from "./pinceau";
import { bord } from "./route";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";
import type { Son } from "./sono";

const QUOI = ["mamie", "poulet", "frigo", "vache", "livreur", "cure", "chat", "bain"] as const, PIEGES = ["piano", "enclume"] as const;
export type Quoi = (typeof QUOI)[number] | (typeof PIEGES)[number] | "marcel";
/** How heavy, 0..1; how slowly it falls; its noise. */
const POIDS: Record<Quoi, [lourd: number, chute: number, cri: Son]> = { mamie: [0.3, 1, "hou"], poulet: [0.05, 0.62, "poule"], frigo: [0.85, 1.15, "lourd"], vache: [0.9, 1.05, "meuh"], livreur: [0.4, 1, "oh"], cure: [0.45, 1, "cloche"], chat: [0.1, 0.9, "chat"], bain: [0.7, 1.05, "plouf"], piano: [1, 1.2, "piano"], enclume: [1, 1.35, "gong"], marcel: [0.2, 0.8, "oh"] };
const SOL = 806, BACHE = 716;
/** Centred on (0, 0), about 120 across. */
export function tombeur(g: G, k: Quoi, t: number, peur: number) {
  const b = 9 * sin(t * 16) * peur;
  g.lineCap = g.lineJoin = "round";
  if (k === "mamie") {
    for (const s of [-1, 1]) trait(g, "#f2c9b0", 10, s * 12, 34, s * 20 + b, 62), pave(g, "#8a5a4a", s * 20 + b - 11, 58, 22, 11, 5), trait(g, "#d98aa8", 13, s * 26, -4, s * 52, -26 - b * s), rond(g, "#f2c9b0", s * 52, -28 - b * s, 8);
    forme(g, "#f3a8c4", -30, -14, 30, -14, 44, 42, -44, 42), rond(g, "#f3a8c4", 0, -6, 30, 18);
    rond(g, "#e4e0f2", 0, -42, 28, 27), rond(g, "#f2c9b0", 0, -36, 22, 23);
    for (const [x, y, c] of [[-18, -62, "#ff5d8f"], [0, -70, "#5cc9ff"], [18, -62, "#ffcf3f"]] as const) pave(g, c, x - 9, y - 7, 18, 14, 6);
    for (const s of [-1, 1]) (g.strokeStyle = "#5a3a2a"), (g.lineWidth = 3), disc(g, s * 10, -40, 8), g.stroke(), rond(g, INK, s * 10, -39, 3);
    rond(g, "#6a1f2f", 0, -23, 6, 3 + 7 * peur);
  } else if (k === "poulet") g.save(), g.scale(1.35, 1.35), g.rotate(0.3 * sin(t * 20)), rond(g, "#fffaf0", 0, 6, 32, 27), [-1, 1].forEach((s) => rond(g, "#e9e0d0", s * 32, 0 - 14 * sin(t * 30), 19, 9, s * (0.4 + 0.6 * sin(t * 30)))), rond(g, "#fffaf0", 0, -26, 18), forme(g, "#ff9f1c", -7, -24, 7, -24, 0, -12), rond(g, "#e2343f", 0, -46, 8, 7), rond(g, INK, -7, -30, 3.4), rond(g, INK, 7, -30, 3.4), g.restore();
  else if (k === "frigo") pave(g, "#eef4f8", -42, -72, 84, 144, 12), pave(g, "#cfdde6", -42, -14, 84, 6, 0), trait(g, "#8a9aa8", 7, 28, -54, 28, -26), trait(g, "#8a9aa8", 7, 28, 6, 28, 38), pave(g, "#ffcf3f", -28, -52, 22, 18, 3), rond(g, "#ff5d8f", -14, 22, 9), write(g, "Pas touche", -8, 48, { size: 14, w: 60, color: "#3a86ff" });
  else if (k === "vache") g.save(), g.translate(0, 62), bord(g, "vache", 0, t, { fuit: 0 }), g.restore();
  else if (k === "livreur") {
    for (const s of [-1, 1]) trait(g, "#2a3a6a", 13, s * 12, 28, s * 20 - b, 60), rond(g, "#fff", s * 22 - b, 62, 11, 7), trait(g, "#e2343f", 13, s * 24, -8, s * 46, -24);
    pave(g, "#e2343f", -28, -20, 56, 54, 14), rond(g, "#c98a6a", 0, -38, 23), pave(g, "#e2343f", -25, -66, 50, 22, 10), pave(g, "#b3222f", 0, -50, 34, 7, 3), rond(g, INK, -8, -36, 3), rond(g, INK, 8, -36, 3), rond(g, "#5a1a24", 0, -24, 6, 3 + 5 * peur), g.save(), g.translate(46, -40 - 16 * peur), g.rotate(0.16 * sin(t * 9)), pave(g, "#f3e2c0", -40, -9, 80, 18, 4), pave(g, "#e2343f", -16, -4, 32, 7, 2), g.restore();
  } else if (k === "cure") {
    for (const s of [-1, 1]) trait(g, "#ffc9a8", 9, s * 12, 48, s * 15 + b * 0.6, 62), pave(g, "#2ec4a6", s * 15 + b * 0.6 - 14, 62, 28, 6, 3), trait(g, "#2b2433", 13, s * 24, -10, s * 48, -30 - b * s), rond(g, "#ffc9a8", s * 48, -32 - b * s, 8);
    forme(g, "#2b2433", -26, -22, 26, -22, 42, 52, -42, 52), pave(g, "#fff", -9, -24, 18, 8, 2), rond(g, "#ffc9a8", 0, -42, 23), rond(g, "#8a8590", 0, -58, 22, 9), rond(g, INK, -8, -43, 3), rond(g, INK, 8, -43, 3), rond(g, "#7a2a3a", 0, -30, 6, 3 + 6 * peur);
  } else if (k === "chat") rond(g, "#4a4654", 0, 10, 40, 24), rond(g, "#4a4654", -34, -14, 23, 21), forme(g, "#4a4654", -54, -22, -52, -46, -36, -32), forme(g, "#4a4654", -30, -34, -16, -46, -14, -22), trait(g, "#4a4654", 11, 36, 6, 58, -14, 50, -36 + 3 * sin(t * 2)), pave(g, "#ffe36b", -47, -19, 13, 7, 3), pave(g, "#ffe36b", -30, -19, 13, 7, 3), pave(g, INK, -42, -19, 3, 7, 1), pave(g, INK, -25, -19, 3, 7, 1), rond(g, "#ff8fb0", -34, -8, 3), [-20, -4, 14, 26].forEach((x) => trait(g, "#4a4654", 10, x, 26, x, 40));
  else if (k === "bain") {
    rond(g, "#ffc9a8", -8, -36, 24), pave(g, "#ffcf3f", -34, -64, 52, 17, 9), rond(g, INK, -16, -37, 3), rond(g, INK, 1, -37, 3), rond(g, "#7a2a3a", -8, -23, 7, 3 + 6 * peur), trait(g, "#ffc9a8", 12, 14, -12, 44, -44 - b), trait(g, "#8a5a2a", 6, 40, -60 - b, 52, -26 - b);
    pave(g, "#fffaf0", -76, -20, 152, 62, 30), pave(g, "#e4dccb", -82, -26, 164, 15, 8), rond(g, "#ffcf3f", -56, 46, 9), rond(g, "#ffcf3f", 56, 46, 9);
    for (let i = 0; i < 6; i++) rond(g, "rgba(255,255,255,.92)", -58 + i * 23, -30 - 5 * sin(t * 3 + i), 15);
  } else if (k === "piano") forme(g, "#1f1a24", -78, -34, 40, -48, 82, -10, 82, 30, -78, 30), pave(g, "#fffaf0", -78, 8, 150, 20, 2), [-60, -44, -20, -4, 12, 36, 52].forEach((x) => pave(g, INK, x, 8, 8, 12, 1)), trait(g, "#1f1a24", 11, -62, 30, -62, 58), trait(g, "#1f1a24", 11, 62, 30, 62, 58);
  else if (k === "enclume") forme(g, "#4a4f5a", -74, -34, 58, -34, 58, -6, 24, 2, 24, 20, 44, 40, -40, 40, -20, 20, -20, 2, -48, -8), pave(g, "#6a707c", -74, -38, 132, 10, 4), write(g, "1 T", 8, 28, { size: 20, color: "#ffcf3f" });
  else {
    for (const s of [-1, 1]) trait(g, "#ff8fb0", 6, s * 9, 30, s * 12 + b, 66), rond(g, "#ff6f98", s * 38, -2 - 20 * sin(t * 22), 27, 12, s * (0.3 + 0.7 * sin(t * 22)));
    rond(g, "#ff8fb0", 0, 6, 32, 28), g.strokeStyle = "#ff8fb0", (g.lineWidth = 13), g.beginPath(), g.moveTo(8, -14), g.bezierCurveTo(30, -44, -18, -44, 0, -72), g.stroke(), rond(g, "#ff8fb0", 0, -78, 17, 15), forme(g, "#fff1c9", 10, -86, 34, -74, 10, -68), forme(g, INK, 24, -80, 36, -72, 22, -72), rond(g, "#fff", 2, -82, 6), rond(g, INK, 4, -82, 3);
  }
}
interface Corps { k: Quoi; x: number; y: number; vx: number; vy: number; a: number; va: number; etat: "guette" | "tombe" | "sauf" | "poubelle"; de: number; n: number; h: number }
export const pompiers: Manche["joue"] = async (j) => {
  const pas = battement(j), bout = [560, 900], cible = [560, 900], corps: Corps[] = [], ordre = shuffle(QUOI).slice(0, 7) as Quoi[], mots: { m: string; x: number; y: number; de: number; c: string }[] = [], fumee = Array.from({ length: 14 }, (_, i) => i / 14);
  // Two things nobody wants to save, somewhere in the middle.
  ordre.splice(3, 0, random() < 0.5 ? "piano" : "enclume"), ordre.splice(6, 0, random() < 0.5 ? "enclume" : "piano"), ordre.push("marcel");
  let sauves = 0, perdus = 0, troue = -9, creux = 0, vent = 0, va = false, lance = 0;
  const FEN = [170, 300, 430], ETAGES = [118, 268, 418];
  const parle = (id: string) => {
    if (!j.sono.parole) void j.dire(id, "choc").catch(() => 0);
  }, mot = (m: string, x: number, y: number, c: string) => mots.push({ m, x, y, de: j.temps, c });
  const tend = () => clamp((bout[1] - bout[0] - 170) / 230);
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    for (const i of DEUX) bout[i] = lerp(bout[i], cible[i], 1 - exp(-dt * 11));
    if (bout[1] - bout[0] < 150) { const m = (bout[0] + bout[1]) / 2; (bout[0] = m - 75), (bout[1] = m + 75); }
    if (bout[1] - bout[0] > 470) { const m = (bout[0] + bout[1]) / 2; (bout[0] = m - 235), (bout[1] = m + 235); }
    creux *= exp(-dt * 5);
    const T = tend(), trou = t - troue < 3.2, mi = (bout[0] + bout[1]) / 2;
    if (va) for (const c of corps) {
      const [lourd, chute, cri] = POIDS[c.k];
      if (c.etat === "guette") {
        if (t - c.de < 1.15) continue;
        c.etat = "tombe", (c.de = t), j.sono.jouer(cri === "piano" || cri === "gong" || cri === "plouf" ? "sifflote" : cri, { vol: 0.5, rate: c.k === "marcel" ? 1.3 : 1 });
      } else if (c.etat === "tombe") {
        c.vy += 900 * chute * dt, (c.x += (c.vx + vent) * dt), (c.y += c.vy * dt), (c.a += c.va * dt);
        if (c.x < 520) c.vx = max(c.vx, 90);
        const dans = c.x > bout[0] - 26 && c.x < bout[1] + 26, y = BACHE - 34;
        if (c.vy > 0 && c.y > y && c.y < y + 90 && dans && !trou && c.x < 1330) {
          const piege = c.k === "piano" || c.k === "enclume", force = T - lourd * 0.42;
          creux = 1;
          if (piege || force < 0.05) {
            // Through it, or too soft: it goes on its way.
            if (piege) (troue = t), (j.scene.secousse = 0.6), j.sono.jouer("coupe"), (j.joie = [-1, -1]), mot("Non !", c.x, BACHE - 90, "#ff5d5d"), parle(j.une("pompier_troue"));
            else mot("Trop mou !", c.x, BACHE - 90, "#ffcf3f"), j.sono.jouer("floc");
            c.vy *= 0.45, (c.y = y + 92);
          } else {
            // Where it lands decides where it goes; the tighter, the higher.
            c.vy = -(430 + 330 * clamp(force * 1.25)), (c.vx = clamp(210 + (c.x - mi) * 0.75, 90, 380)), (c.va = (random() - 0.5) * 9), c.n++, (c.y = y);
            j.sono.jouer("rebond", { vol: 0.8, rate: 1.25 - lourd * 0.5 }), DEUX.forEach((i) => j.signe(i, "toc")), c.n === 1 && mot(["Hop !", "Boing !", "Et hop !"][Math.floor(random() * 3)], c.x, BACHE - 120, "#fffaf0");
          }
        }
        if (c.x > 1340 && c.y > 560) {
          const piege = c.k === "piano" || c.k === "enclume";
          c.etat = "sauf", (c.de = t), piege || sauves++, (j.joie = [1, 1]), j.sono.jouer(piege ? "piano" : "bon", { vol: 0.7 }), mot(c.k === "marcel" ? "Marcel !" : piege ? "Un piano ?" : "Sauvé !", 1330, 520, "#7be0a6"), j.scene.fete(1420, 560, 24);
        } else if (c.y > SOL - 30) {
          const piege = c.k === "piano" || c.k === "enclume";
          c.etat = "poubelle", (c.de = t), (c.h = c.x), (j.scene.secousse = lourd * 0.7), j.sono.jouer(c.k === "piano" ? "piano" : c.k === "enclume" ? "gong" : "fracas", { vol: 0.7 });
          if (!piege) perdus++, (j.joie = [-0.8, -0.8]), DEUX.forEach((i) => j.signe(i, "non")), c.k !== "marcel" && random() < 0.75 && parle(j.une("pompier_rate"));
          else mot("Bien !", c.x, SOL - 160, "#7be0a6");
        }
      }
    }
    // The street, the building, the gratin.
    const ciel = g.createLinearGradient(0, 0, 0, SOL);
    ciel.addColorStop(0, "#ffb27a"), ciel.addColorStop(1, "#ffe6c0"), (g.fillStyle = ciel), g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 6; i++) pave(g, ["#e8a07a", "#d98f74", "#f0b48a"][i % 3], 560 + i * 190, 380 + 60 * sin(i * 3), 176, 500, 6);
    g.fillStyle = "#6a6470", g.fillRect(0, SOL, 1600, 100), (g.fillStyle = "#b3adb8"), g.fillRect(0, SOL, 1600, 14);
    pave(g, "#b9654a", 60, 26, 470, SOL - 20, 8), pave(g, "#8a4634", 44, 12, 502, 30, 8);
    ETAGES.forEach((y, e) => FEN.forEach((x, i) => {
      const feu = e === 0 && i === 1, qui = corps.some((c) => c.etat === "guette" && c.x === x && c.h === y);
      pave(g, "#7a3a2c", x - 58, y - 62, 116, 128, 6), pave(g, feu ? "#ffcf3f" : "#5a3a4a", x - 50, y - 54, 100, 112, 4);
      if (feu) for (let k = 0; k < 5; k++) forme(g, k % 2 ? "#ff9f1c" : "#e2343f", x - 46 + k * 20, y + 58, x - 26 + k * 20, y + 58, x - 36 + k * 20 + 5 * sin(t * 9 + k), y + 4 - 14 * abs(sin(t * 7 + k)));
      if (!qui) pave(g, "#8fd0c0", x - 80, y - 58, 24, 118, 3), pave(g, "#8fd0c0", x + 56, y - 58, 24, 118, 3);
      pave(g, "#fff1d6", x - 66, y + 58, 132, 12, 3);
    }));
    pave(g, "#5a3a2a", 250, 660, 100, SOL - 660, 6), write(g, "6 étages, 1 gratin", 295, 616, { size: 24, w: 300, color: "#fff1d6" });
    fumee.forEach((p, i) => { const q = (p + t * 0.16) % 1; g.fillStyle = `rgba(60,50,60,${0.4 * (1 - q)})`, disc(g, 300 + sin(i * 4 + t) * 30 + q * 160 + vent * q, 60 - q * 190, 22 + q * 74), g.fill(); });
    // The ambulance.
    g.save(), g.translate(1440, SOL + 6), pave(g, "#fffaf0", -130, -214, 210, 180, 16), pave(g, "#fffaf0", 60, -160, 110, 126, 20), pave(g, "#9fdcf0", 88, -146, 62, 48, 8), pave(g, "#2b2b36", -124, -196, 108, 116, 8), pave(g, "#e2343f", -130, -82, 300, 18, 0), rond(g, (t * 3) % 1 < 0.5 ? "#5cc9ff" : "#2f6fc4", 20, -224, 24, 16), pave(g, "#e2343f", 22, -168, 16, 50, 3), pave(g, "#e2343f", 5, -151, 50, 16, 3);
    for (const x of [-70, 100]) rond(g, "#241c26", x, -28, 32), rond(g, "#c9d6e6", x, -28, 13);
    corps.filter((c) => c.etat === "sauf").slice(-3).forEach((c, i) => (g.save(), g.translate(-96 + i * 32, -128 + 3 * sin(t * 6 + i)), g.scale(0.44, 0.44), tombeur(g, c.k, t, 0), g.restore()));
    g.restore();
    // The sheet, and who holds it.
    const cr = 22 + 74 * (1 - T) + creux * 74, [a, b] = bout;
    g.fillStyle = "rgba(0,0,0,.24)", disc(g, mi, SOL + 26, (b - a) / 2 + 40, 13), g.fill();
    for (const i of DEUX) {
      const x = bout[i], s = i ? 1 : -1, marche = sin(t * 16) * clamp(abs(cible[i] - bout[i]) / 40);
      for (const k of [-1, 1]) trait(g, "#241c36", 18, x + s * 44 + k * 13, SOL - 46, x + s * 44 + k * 13 + k * marche * 15, SOL + 12), rond(g, "#111", x + s * 44 + k * 13 + k * marche * 15, SOL + 16, 15, 9);
      pave(g, "#2a3350", x + s * 44 - 33, SOL - 128, 66, 90, 20), pave(g, "#ffe36b", x + s * 44 - 33, SOL - 88, 66, 10, 0), pave(g, CAMP[i], x + s * 44 - 33, SOL - 74, 66, 7, 0);
      trait(g, "#2a3350", 18, x + s * 34, SOL - 112, x, BACHE), rond(g, "#e8c9a0", x, BACHE, 12);
      tete(g, j.nom(i), x + s * 46, SOL - 164, 45, { t, joie: j.joie[i], oeil: -s * 0.5 });
      // The helmet.
      g.save(), g.translate(x + s * 46, SOL - 192), (g.fillStyle = "#e8c04a"), g.beginPath(), g.arc(0, 0, 46, PI, 0), g.fill(), pave(g, "#c99a2a", -58, -5, 116, 12, 6), pave(g, "#c99a2a", -5, -56, 10, 52, 5), rond(g, CAMP[i], 0, -21, 11), g.restore();
    }
    g.lineCap = "round", (g.fillStyle = "#ff8f3a"), g.beginPath(), g.moveTo(a, BACHE - 6), g.quadraticCurveTo(mi, BACHE + cr * 2, b, BACHE - 6), g.quadraticCurveTo(mi, BACHE + cr * 2 + 26, a, BACHE + 12), g.fill(), (g.strokeStyle = "#fff1d6"), (g.lineWidth = 5), g.beginPath(), g.moveTo(a, BACHE - 6), g.quadraticCurveTo(mi, BACHE + cr * 2, b, BACHE - 6), g.stroke();
    if (trou) rond(g, INK, mi, BACHE + cr + 6, 44, 13), write(g, "Trou !", mi, BACHE - 40, { size: 44, color: "#ff5d5d", shade: "rgba(0,0,0,.5)" });
    // How tight: green is good.
    if (va && !trou) pave(g, "rgba(0,0,0,.4)", mi - 74, SOL + 40, 148, 18, 9), pave(g, T > 0.62 ? "#7be0a6" : T > 0.3 ? "#ffcf3f" : "#ff5d5d", mi - 70, SOL + 44, max(10, 140 * T), 10, 5);
    for (const c of corps) {
      if (c.etat === "sauf") continue;
      const q = t - c.de;
      g.save();
      if (c.etat === "guette") {
        g.beginPath(), g.rect(c.x - 62, c.h - 140, 124, 200), g.clip(), g.translate(c.x, c.h + 60 - 100 * back(q * 2.4)), g.scale(0.8, 0.8), tombeur(g, c.k, t, 0.4);
      } else if (c.etat === "tombe") {
        g.save(), g.fillStyle = "rgba(0,0,0,.2)", disc(g, c.x, SOL + 12, 46 * clamp(c.y / SOL, 0.3), 8), g.fill(), g.restore(), g.translate(c.x, c.y), g.rotate(c.a), tombeur(g, c.k, t, 1);
        if (c.y < -40) g.restore(), g.save(), forme(g, "#fffaf0", c.x - 20, 46, c.x + 20, 46, c.x, 14);
      } else {
        // A dustbin, always at the right place.
        const lourd = c.k === "piano" || c.k === "enclume";
        g.globalAlpha = clamp(3.4 - q), g.translate(c.h, SOL + 8);
        if (lourd) rond(g, "#3a3442", 0, 4, 84, 15), g.translate(0, 6), g.rotate(0.12), g.scale(0.9, 0.5), g.translate(0, -36), tombeur(g, c.k, 0, 0);
        else g.save(), g.translate(0, -84 + 30 * smooth(q * 3) - 12 * abs(sin(q * 5)) * max(0, 1 - q)), g.rotate(PI + 0.16 * sin(q * 14) * max(0, 1 - q * 0.5)), g.scale(0.72, 0.72), tombeur(g, c.k, t, 0.3), g.restore(), pave(g, "#4a8a5f", -46, -72, 92, 78, 8), pave(g, "#3a6f4c", -54, -80, 108, 15, 7), trait(g, "#3a6f4c", 5, -16, -56, -16, -8), trait(g, "#3a6f4c", 5, 16, -56, 16, -8);
      }
      g.restore();
    }
    if (abs(vent) > 20) for (let i = 0; i < 9; i++) { const x = ((i * 211 + t * vent * 8) % 1700 + 1700) % 1700 - 60; trait(g, "rgba(255,255,255,.7)", 4, x, 150 + i * 56, x + 70 * Math.sign(vent), 150 + i * 56 + 5 * sin(t * 6 + i)); }
    for (let i = mots.length; i--; ) { const m = mots[i], q = t - m.de; if (q > 1.3) mots.splice(i, 1); else claque(g, m.m, m.x, m.y - q * 40, q, 62, m.c, -0.06, 0.9); }
    pave(g, "rgba(0,0,0,.45)", 1310, 26, 262, 74, 37), write(g, `${sauves}`, 1372, 64, { size: 56, color: "#7be0a6" }), write(g, "sauvés", 1470, 66, { size: 34, color: "#fffaf0" });
    if (!va) g.fillStyle = `rgba(30,8,24,${0.24 * (1 - smooth(u - 3))})`, box(g, 0, 0, 1600, 900, 0), g.fill();
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "pompiers", bout, tend: tend(), corps: corps.map((c) => ({ k: c.k, x: c.x, y: c.y, vx: c.vx, vy: c.vy, etat: c.etat })), sauves, perdus, reste: ordre.length - lance });
  j.tous((i) => ({ t: "curseur", dit: i ? "Votre bout, à droite" : "Votre bout, à gauche", axe: "x" }));
  j.ecoute = (i, r) => {
    if (r.r === "curseur") cible[i] = (i ? 890 : 620) + 340 * clamp(Number(r.x) || 0, -1, 1);
  };
  j.sono.jouer("sirene", { vol: 0.4 });
  await j.attendre(1.4), (va = true);
  for (const k of ordre) {
    lance++;
    const x = FEN[k === "marcel" ? 2 : 1 + Math.floor(random() * 2)], y = ETAGES[k === "marcel" ? 0 : Math.floor(random() * 3)], n = QUOI.indexOf(k as (typeof QUOI)[number]);
    const dit = k === "marcel" ? j.une("pompier_marcel") : n >= 0 ? `pompier_quoi.${n}` : `pompier_piege.${k === "piano" ? 0 : 1}`;
    if (k === "marcel") await j.jusqua(() => corps.every((c) => c.etat !== "tombe"), 8), await j.dire(dit, "doute"), j.sono.jouer("sirene", { vol: 0.3 });
    else void j.dire(dit, "choc").catch(() => 0);
    const c: Corps = { k, x, y, vx: 150 + random() * 60, vy: -120, a: 0, va: (random() - 0.5) * 3, etat: "guette", de: j.temps, n: 0, h: y };
    corps.push(c);
    if (lance === 5) vent = random() < 0.5 ? 55 : -45;
    if (k === "marcel") {
      await j.jusqua(() => c.etat === "sauf" || c.etat === "poubelle", 16);
      const bien = c.etat === "sauf";
      if (bien) await j.dire("pompier_vole.0", "joie", "applaudit");
      else await j.dire("pompier_ecrase.0", "doute");
    } else await j.attendre(max(2.7, 4.6 - lance * 0.22));
  }
  j.ecoute = null, (vent = 0);
  const vrais = QUOI.length, ok = sauves >= 5;
  j.tous({ t: "mur", mot: `${sauves} sauvés sur 8` }), j.sono.jouer(ok ? "gagne" : "perdu", { vol: 0.7 }), ok && j.scene.fete(800, 260, 90);
  await j.dire(j.une("pompier_fin" as Occasion), ok ? "joie" : "doute");
  return { ok, note: clamp(sauves / vrais) };
};
