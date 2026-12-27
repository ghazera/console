// A hotel corridor, again and again. Is it the same one?
import { DEUX, type Qui } from "./jeu";
import { battement } from "./joute";
import { nain, spectre } from "./nain";
import { son, type Manche } from "./outils";
import { abs, back, clamp, disc, lerp, max, PI, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

/** What may have changed; where to look; how to say it. */
export const ANOMALIES = {
  moustache: [300, 300, "Le portrait a une moustache"], portrait: [300, 300, "Le portrait vous suit des yeux"], envers: [300, 300, "Le portrait est à l’envers"], marcel: [300, 300, "C’est Marcel, sur le portrait"],
  numero: [512, 340, "La 14 est devenue la 41"], couleur: [512, 480, "Une porte a changé de couleur"], poignee: [560, 490, "La poignée est passée de l’autre côté"], judas: [1090, 400, "Quelqu’un regarde par le judas"], main: [1040, 520, "Une main sort de la chambre 15"], ouverte: [1090, 460, "La 15 est ouverte. Il y a du monde"],
  eteinte: [800, 180, "Une lampe est éteinte"], sol: [800, 690, "La lampe est par terre"], tapis: [800, 720, "Le tapis a changé de couleur"], sortie: [800, 330, "« SROTIE »"], fleche: [800, 330, "La flèche pointe vers le bas"],
  absent: [1250, 620, "Patrick n’est plus là"], enorme: [1250, 560, "Patrick a grandi"], dos: [1250, 620, "Patrick a pris un saucisson"], deuxp: [1250, 620, "Il y a deux Patrick"],
  cactus: [140, 620, "La plante est un cactus"], palmes: [470, 700, "Les chaussures sont des palmes"], saucisson: [1330, 330, "L’extincteur est un saucisson"], fond: [800, 440, "Il y a quelqu’un, au fond"], flamants: [650, 260, "Le papier peint a des flamants"], pendule: [690, 250, "La pendule n’a plus d’aiguilles"], chat: [900, 720, "Il y a un chat. Il n’a rien dit"],
} as const;
export type Anomalie = keyof typeof ANOMALIES;
function portrait(g: G, a: Anomalie | null, t: number) {
  pave(g, "#b08a3a", -74, -96, 148, 192, 6), pave(g, "#2f3a4a", -60, -82, 120, 164, 3);
  g.save(), a === "envers" && g.rotate(PI);
  if (a === "marcel") rond(g, "#ff8fb0", 0, 54, 40, 34), trait(g, "#ff8fb0", 19, 0, 40, 9, -10, -3, -34), rond(g, "#ff8fb0", -3, -40, 24, 21), forme(g, "#fff1c9", 14, -46, 46, -30, 14, -22), forme(g, INK, 34, -38, 48, -28, 32, -27), rond(g, "#fff", 3, -45, 8), rond(g, INK, 5, -45, 4);
  else {
    rond(g, "#4a3a5a", 0, 78, 54, 42), pave(g, "#fff", -9, 36, 18, 28, 3), rond(g, "#f0cdb4", 0, -6, 34, 42), rond(g, "#6a6470", 0, -44, 36, 17), rond(g, "#6a6470", -31, -20, 8, 22), rond(g, "#6a6470", 31, -20, 8, 22);
    const e = a === "portrait" ? 5 * sin(t * 1.7) : 0, k = a === "portrait" ? 1.7 : 1;
    for (const s of [-1, 1]) rond(g, "#fff", s * 13, -10, 7 * k), rond(g, INK, s * 13 + e, -10, 3.4), trait(g, "#6a6470", 4, s * 6, -22, s * 21, -22);
    trait(g, "#a86a5a", 4, -8, 20, 8, 20), rond(g, "#e0b49a", 0, 4, 5, 7);
    if (a === "moustache") for (const s of [-1, 1]) g.fillStyle = "#3a2418", g.beginPath(), g.moveTo(0, 9), g.quadraticCurveTo(s * 20, 0, s * 38, 4), g.quadraticCurveTo(s * 26, 22, 0, 15), g.fill();
  }
  g.restore();
}
function porte(g: G, x: number, y: number, h: number, n: string, c: string, o: { poignee?: number; judas?: boolean; main?: boolean; ouverte?: boolean; t: number }) {
  const w = h * 0.44;
  pave(g, "#e8dcc4", x - w / 2 - 10, y - h - 10, w + 20, h + 10, 4), pave(g, o.ouverte ? "#0c0710" : c, x - w / 2, y - h, w, h, 3);
  if (o.ouverte) { g.save(), g.beginPath(), g.rect(x - w / 2, y - h, w, h), g.clip(), spectre(g, 1, x + 6, y - h * 0.56, h * 0.17, o.t, 0.3 + 0.3 * sin(o.t * 2)), g.restore(), forme(g, c, x + w / 2, y - h, x + w / 2 + w * 0.42, y - h - 12, x + w / 2 + w * 0.42, y + 12, x + w / 2, y); return; }
  pave(g, "rgba(0,0,0,.16)", x - w * 0.34, y - h * 0.9, w * 0.68, h * 0.34, 3), pave(g, "rgba(0,0,0,.16)", x - w * 0.34, y - h * 0.46, w * 0.68, h * 0.36, 3);
  pave(g, "#ffcf3f", x - 24, y - h * 0.76, 48, 30, 5), write(g, n, x, y - h * 0.76 + 16, { size: 25, color: INK });
  rond(g, "#d9c06a", x + (o.poignee ?? 1) * w * 0.38, y - h * 0.45, 9);
  rond(g, o.judas ? "#fff" : "#2a1a2a", x, y - h * 0.6, o.judas ? 15 : 5), o.judas && (rond(g, "#3a86ff", x + 4 * sin(o.t * 2), y - h * 0.6, 8), rond(g, INK, x + 4 * sin(o.t * 2), y - h * 0.6, 4));
  if (o.main) for (let i = 0; i < 4; i++) trait(g, "#9dbd97", 11, x - w / 2 + 4, y - h * 0.42 + i * 14, x - w / 2 - 28 - 5 * sin(o.t * 4 + i), y - h * 0.42 + i * 15 - 4);
}
/** Everything where it should be, except perhaps one thing. */
export function lieu(g: G, a: Anomalie | null, t: number, sombre = 0) {
  g.lineCap = g.lineJoin = "round";
  g.fillStyle = "#c98f7a", g.fillRect(0, 0, 1600, 900);
  // The far wall, and four planes that run to it.
  forme(g, "#e4d6bd", 0, 0, 1600, 0, 1010, 240, 590, 240), forme(g, "#7a2f3f", 0, 900, 1600, 900, 1010, 590, 590, 590), forme(g, "#c6876f", 0, 0, 590, 240, 590, 590, 0, 900), forme(g, "#bd7d66", 1600, 0, 1010, 240, 1010, 590, 1600, 900);
  pave(g, "#d49a84", 590, 240, 420, 350, 0);
  // Wallpaper.
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) {
    const z = (i + 0.5) / 7, x = 800 + s * lerp(230, 790, z ** 1.5), h = lerp(350, 900, z ** 1.5), y = lerp(415, 450, z ** 1.5) - h / 2 + (h * (k + 0.5)) / 4, r = 7 + 13 * z;
    if (a === "flamants") trait(g, "#ff8fb0", r * 0.34, x, y + r, x + r * 0.4, y - r * 0.4, x, y - r), rond(g, "#ff8fb0", x, y + r * 0.8, r * 0.9, r * 0.6), rond(g, "#ff8fb0", x - r * 0.2, y - r, r * 0.38);
    else rond(g, "rgba(255,236,214,.3)", x, y, r * 0.8), rond(g, "rgba(150,70,60,.24)", x, y, r * 0.36);
  }
  forme(g, "#8a4a3c", 0, 900, 0, 846, 590, 566, 590, 590), forme(g, "#8a4a3c", 1600, 900, 1600, 846, 1010, 566, 1010, 590), pave(g, "#8a4a3c", 590, 566, 420, 24, 0);
  // The carpet.
  const T = a === "tapis" ? ["#2f6f7a", "#3f8a94"] : ["#a83a4a", "#c24a58"];
  forme(g, T[0], 200, 900, 1400, 900, 930, 590, 670, 590), forme(g, "#e8c98a", 240, 900, 270, 900, 684, 590, 678, 590), forme(g, "#e8c98a", 1360, 900, 1330, 900, 916, 590, 922, 590);
  for (let i = 0; i < 5; i++) { const z = ((i + 0.5) / 5) ** 1.8, y = 598 + z * 290, r = 20 + 76 * z; forme(g, T[1], 800, y - r * 0.34, 800 + r, y, 800, y + r * 0.34, 800 - r, y); }
  // Lamps on the ceiling.
  [[800, 206, 0.44], [800, 156, 0.7], [800, 74, 1.1]].forEach(([x, y, k], i) => {
    const off = a === "eteinte" && i === 1, par = a === "sol" && i === 2;
    if (par) return void (rond(g, "#fff0b8", 830, 700, 70, 26), rond(g, "#8a6a3a", 830, 688, 40, 13), trait(g, "#8a6a3a", 6, 830, 680, 850, 640, 838, 620));
    rond(g, off ? "rgba(0,0,0,.25)" : "rgba(255,240,184,.24)", x, y + 6, 190 * k, 72 * k), rond(g, "#8a6a3a", x, y - 14 * k, 60 * k, 13 * k), rond(g, off ? "#6a5a5a" : "#fff6d6", x, y, 52 * k, 22 * k);
  });
  // The end: a way out, and a clock.
  const srt = a === "sortie" ? "SROTIE" : "SORTIE";
  pave(g, "#1d7a4a", 716, 300, 168, 50, 6), write(g, srt, 782, 326, { size: 30, w: 110, rows: 1, color: "#fff" }), g.save(), g.translate(860, 325), a === "fleche" && g.rotate(PI / 2), forme(g, "#fff", 12, 0, -3, -12, -3, 12), pave(g, "#fff", -13, -4, 12, 8, 0), g.restore();
  pave(g, "#5a4a5a", 730, 366, 140, 224, 3), pave(g, "#3a2f3f", 742, 378, 56, 200, 2), pave(g, "#3a2f3f", 804, 378, 56, 200, 2);
  if (a === "fond") pave(g, "#0a0610", 742, 378, 118, 212, 2), rond(g, "#05030a", 800, 470, 27, 32), pave(g, "#05030a", 768, 498, 64, 92, 16), rond(g, "#fff", 790, 466, 5), rond(g, "#fff", 811, 466, 5), trait(g, "#05030a", 12, 830, 520, 852, 470 + 14 * sin(t * 5));
  rond(g, "#fffaf0", 660, 316, 30), (g.strokeStyle = "#8a6a3a"), (g.lineWidth = 6), disc(g, 660, 316, 30), g.stroke(), a !== "pendule" && (trait(g, INK, 4, 660, 316, 660, 294), trait(g, INK, 4, 660, 316, 674, 322));
  // Left: the plant, the portrait, number 14 and its shoes. Right: number 15, a fire extinguisher, Patrick.
  g.save(), g.translate(300, 330), g.transform(0.86, 0.12, 0, 1, 0, 0), g.scale(0.92, 1), portrait(g, a, t), g.restore();
  porte(g, 512, 690, 430, a === "numero" ? "41" : "14", a === "couleur" ? "#3a86a8" : "#5a7a4a", { poignee: a === "poignee" ? -1 : 1, t });
  porte(g, 1090, 690, 430, "15", "#5a7a4a", { poignee: -1, judas: a === "judas", main: a === "main", ouverte: a === "ouverte", t });
  if (a === "palmes") for (const x of [446, 500]) forme(g, "#2ec4a6", x - 9, 700, x + 9, 700, x + 28, 756, x - 28, 756), pave(g, "#1f9a84", x - 11, 690, 22, 22, 8);
  else for (const x of [450, 494]) rond(g, "#5a3420", x, 728, 17, 28), rond(g, "#2b1610", x, 718, 10, 13);
  pave(g, "#c96a3a", 84, 700, 116, 104, 14), pave(g, "#a8542c", 76, 690, 132, 24, 8);
  if (a === "cactus") pave(g, "#4f9a4a", 112, 520, 62, 176, 31), pave(g, "#4f9a4a", 70, 572, 30, 72, 15), pave(g, "#4f9a4a", 78, 620, 50, 26, 13), pave(g, "#4f9a4a", 184, 540, 30, 76, 15), pave(g, "#4f9a4a", 160, 592, 46, 26, 13), rond(g, "#ff5d8f", 143, 516, 16);
  else for (let i = 0; i < 9; i++) { const q = -1.3 + i * 0.32; g.save(), g.translate(142, 694), g.rotate(q + 0.02 * sin(t + i)), rond(g, i % 2 ? "#3f8a4a" : "#54a85c", 0, -92, 17, 92), g.restore(); }
  if (a === "saucisson") g.save(), g.translate(1330, 372), g.rotate(0.08), pave(g, "#8a3a30", -28, -90, 56, 172, 28), trait(g, "#e8d0a0", 5, -24, -40, 24, -26), trait(g, "#e8d0a0", 5, -26, 6, 26, 20), trait(g, "#e8d0a0", 5, 0, -90, 0, -114), [[-9, -60], [11, -10], [-7, 40], [9, 54]].forEach(([x, y]) => rond(g, "#d99a8a", x, y, 6)), g.restore();
  else pave(g, "#d92a3a", 1302, 290, 56, 150, 20), pave(g, "#2b2b36", 1314, 262, 32, 34, 6), trait(g, "#2b2b36", 10, 1346, 278, 1384, 300, 1378, 390), pave(g, "#fffaf0", 1308, 340, 44, 40, 3);
  if (a !== "absent") nain(g, 1250, a === "enorme" ? 860 : 780, a === "enorme" ? 560 : 190, 0, { pose: a === "dos" ? "saucisson" : a === "deuxp" ? "deux" : "droit" });
  if (a === "chat") rond(g, "#2b2636", 910, 744, 46, 28), rond(g, "#2b2636", 878, 712, 25, 23), forme(g, "#2b2636", 856, 704, 858, 676, 876, 692), forme(g, "#2b2636", 884, 690, 902, 676, 902, 704), pave(g, "#ffe36b", 866, 707, 12, 8, 3), pave(g, "#ffe36b", 885, 707, 12, 8, 3), trait(g, "#2b2636", 12, 950, 738, 978, 716, 968, 690 + 6 * sin(t * 2));
  const v = g.createRadialGradient(800, 430, 220, 800, 450, 1000);
  v.addColorStop(0, "rgba(20,6,26,0)"), v.addColorStop(1, `rgba(20,6,26,${0.55 + sombre})`), (g.fillStyle = v), g.fillRect(0, 0, 1600, 900);
}
export const couloir: Manche["joue"] = async (j) => {
  const N = 7, got: (boolean | null)[] = Array<null>(N).fill(null), l = shuffle(Object.keys(ANOMALIES) as Anomalie[]);
  // Four or five of them are not the same; never one right after the lesson.
  const quoi: (Anomalie | null)[] = shuffle([1, 1, 1, 1, 0, 0, random() < 0.5 ? 1 : 0]).map((x) => (x ? l.pop()! : null)), pas = battement(j);
  let a: Anomalie | null = null, n = -1, marche = 0, vote = [-1, -1], de = 0, juge = 0, ok = false, tour = 0;
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    marche = max(0, marche - dt);
    // Walking: the end of the corridor comes near, and it begins again.
    const m = marche > 0 ? 1 - marche / 1.5 : 0, z = 1 + smooth(clamp(m * 1.8)) * 3.4 * (marche > 0.68 ? 1 : 0) + (marche > 0 && marche <= 0.68 ? 0.1 * (marche / 0.68) : 0), pasH = marche > 0 ? 10 * abs(sin(m * 26)) : 2 * sin(t * 1.1);
    g.save(), g.translate(800, 440 + pasH), g.scale(tour ? -z : z, z), g.translate(-800, -440), lieu(g, a, t, 0.1 * (n / N)), g.restore();
    if (marche > 0) { const f = clamp(1 - abs(marche - 0.68) * 3.4); g.fillStyle = `rgba(8,3,12,${f})`, g.fillRect(0, 0, 1600, 900); }
    if (n >= 0 && !juge && marche <= 0) {
      pave(g, "rgba(0,0,0,.5)", 470, 26, 660, 78, 39), write(g, "C’est le même ?", 800, 68, { size: 54, color: "#fff1d6" });
      [0, 1].forEach((c) => {
        const x = c ? 1420 : 180, on = vote.includes(c);
        g.save(), g.translate(x, 800), g.scale(on ? 1.08 : 1, on ? 1.08 : 1), pave(g, "rgba(0,0,0,.45)", -154, -46, 316, 104, 40), pave(g, c ? "#ff9f1c" : "#2ec4a6", -158, -54, 316, 104, 40), write(g, c ? "Demi-tour" : "On avance", 0, 0, { size: 46, color: INK }), g.restore();
        DEUX.forEach((i) => vote[i] === c && tete(g, j.nom(i), x + (i ? 62 : -62), 704, 44, { t, joie: 0.4 }));
      });
    }
    if (n < 0 && u > 0.6) pave(g, "rgba(0,0,0,.55)", 470, 26, 660, 78, 39), write(g, "Retenez tout", 800, 68, { size: 54, color: "#ffcf3f" });
    if (juge) {
      const q = t - juge, r = a ? ANOMALIES[a] : null;
      if (r) { const k = back(q * 2.4); g.save(), g.beginPath(), g.rect(0, 0, 1600, 900), g.arc(r[0], r[1], 170 * k, 0, TAU, true), (g.fillStyle = "rgba(8,3,12,.62)"), g.fill("evenodd"), g.restore(), (g.strokeStyle = ok ? "#7be0a6" : "#ff5d5d"), (g.lineWidth = 13), disc(g, r[0], r[1], 170 * k), g.stroke(); }
      pave(g, "rgba(0,0,0,.72)", 250, 22, 1000, 92, 40), write(g, r ? r[2] : "Rien n’avait changé", 750, 70, { size: 54, w: 940, rows: 1, color: ok ? "#7be0a6" : "#ff8f8f" });
    }
    if (n >= 0) for (let i = 0; i < N; i++) { const o = got[i]; rond(g, "rgba(0,0,0,.45)", 1290 + i * 42, 46, 17), rond(g, o === null ? "rgba(255,255,255,.25)" : o ? "#7be0a6" : "#ff5d5d", 1290 + i * 42, 46, o === null ? 8 : 13); }
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "couloir", n, a, vote, juge: !!juge, marche });
  j.tous({ t: "mur", mot: "Regardez le couloir" });
  await j.attendre(8.5);
  const parle = (o: Occasion) => j.dire(j.une(o)).catch(() => undefined);
  j.ecoute = (i, r) => {
    // One may change one's mind as long as the other one hesitates.
    if (r.r !== "touche" || !r.b || juge || marche > 0 || n < 0 || (r.i !== 0 && r.i !== 1)) return;
    vote[i] = r.i, j.sono.jouer("pop", { vol: 0.6, ...son(i) });
  };
  for (n = 0; n < N; n++) {
    vote = [-1, -1], (juge = 0), (marche = 1.5);
    for (let k = 0; k < 4; k++) j.sono.jouer("poc", { vol: 0.22, apres: k * 0.3, rate: 0.6 + (k % 2) * 0.1 });
    await j.attendre(0.8), (a = quoi[n]), (tour = 0), n && random() < 0.3 && void parle("couloir_encore");
    await j.attendre(0.75), j.tous({ t: "touches", dit: "C’est le même ?", l: [["On avance", "#2ec4a6"], ["Demi-tour", "#ff9f1c"]] }), (de = j.temps);
    if (random() < 0.4) setTimeout(() => !juge && !j.sono.parole && void parle("nain_conseil"), 1700);
    j.compte(13 - n * 0.6);
    await j.jusqua(() => vote[0] >= 0 && vote[0] === vote[1] && j.temps - de > 0.6, 13 - n * 0.6), j.compte(null);
    const v = vote[0] >= 0 && vote[0] === vote[1] ? vote[0] : -1;
    ok = v === (a ? 1 : 0), (got[n] = ok), (juge = j.temps), (j.joie = ok ? [1, 1] : [-0.8, -0.8]), DEUX.forEach((i: Qui) => j.signe(i, ok ? "oui" : "non"));
    j.sono.tais(), j.sono.jouer(ok ? "bon" : a ? "surgit" : "faux", { vol: a && !ok ? 0.5 : 0.7 }), j.tous({ t: "mur", mot: ok ? "Oui !" : v < 0 ? "Pas d’accord" : "Non" });
    await j.attendre(0.7);
    if (random() < 0.7 || !ok) await parle(ok ? (a ? "couloir_vu" : "couloir_calme") : a ? "couloir_rate" : "couloir_peur");
    else await j.attendre(0.9);
    if (got.filter((x) => x === false).length > 2) break;
  }
  j.ecoute = null;
  const bons = got.filter(Boolean).length, gagne = bons >= 5;
  juge = 0, (n = -1), (a = null), j.sono.jouer(gagne ? "porte" : "ricane"), j.tous({ t: "mur", mot: gagne ? "Sortis !" : "Vous dormez ici" });
  await parle(gagne ? "couloir_oui" : "couloir_non");
  return { ok: gagne, note: bons / N };
};
