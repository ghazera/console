// Huguette, two buckets, and what she thinks about it.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque } from "./joute";
import { autre, maj, nomDe, son, type Manche } from "./outils";
import { abs, clamp, disc, exp, lerp, max, PI, random, sin, smooth, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { INK, pave, rond, trait } from "./traits";

/** Her head, at (0, 0). `face`: 0 looks away, 1 stares at you; `reve`: far away. */
function mufle(g: G, t: number, o: { face: number; oreille: number; bouche: number; reve: number; colere: number }) {
  const f = o.face, m = 9 * sin(t * 3.2) * (1 - f);
  g.save(), g.translate((1 - f) * 40, 8 * sin(t * 1.4)), g.rotate((1 - f) * 0.12), (g.lineCap = g.lineJoin = "round");
  for (const s of [-1, 1]) g.save(), g.translate(s * 118, -62), g.rotate(s * (0.24 + 0.5 * o.oreille * abs(sin(t * 26)))), rond(g, "#f3e6d6", s * 38, 0, 50, 27), rond(g, "#f7b8c4", s * 40, 3, 32, 14), g.restore();
  for (const s of [-1, 1]) (g.strokeStyle = "#e2d2ac"), (g.lineWidth = 24), g.beginPath(), g.moveTo(s * 66, -124), g.quadraticCurveTo(s * 112, -150, s * 98, -196), g.stroke();
  g.fillStyle = "#fffaf0", g.beginPath(), g.moveTo(-112, -110), g.quadraticCurveTo(0, -168, 112, -110), g.quadraticCurveTo(124, 10, 78, 78), g.lineTo(-78, 78), g.quadraticCurveTo(-124, 10, -112, -110), g.fill();
  g.fillStyle = "#4a332e", g.beginPath(), g.moveTo(24, -146), g.quadraticCurveTo(122, -126, 114, -46), g.quadraticCurveTo(100, 16, 46, -6), g.quadraticCurveTo(12, -60, 24, -146), g.fill();
  for (let i = -2; i < 3; i++) rond(g, "#c98f5a", i * 17, -142 + abs(i) * 5, 14, 25, i * 0.2);
  // Lids that weigh a ton, unless she has noticed something.
  for (const s of [-1, 1]) {
    const x = s * 50 + (1 - f) * 16, l = 0.5 - 0.42 * f + 0.2 * o.reve;
    rond(g, "#fff", x, -48, 27, 29), rond(g, INK, x + (1 - f) * 13, -46 - o.reve * 15, 14 - 3 * f, 15 - 3 * f), rond(g, "#fff", x + (1 - f) * 13 - 5, -52 - o.reve * 15, 4);
    g.save(), g.beginPath(), disc(g, x, -48, 28.5, 30.5), g.clip(), (g.fillStyle = s > 0 ? "#6a4a42" : "#e6d6c4"), g.fillRect(x - 32, -80, 64, 62 * l), g.restore();
    for (const k of [-1, 0, 1]) trait(g, INK, 4, x + k * 13, -80 + 62 * l, x + k * 19, -92 + 62 * l);
    if (o.colere) trait(g, INK, 11, x - s * 24, -78, x + s * 26, -96);
  }
  rond(g, "#f7a8b8", 0, 74, 92, 58), rond(g, "#f9c0cc", -20, 56, 50, 24);
  for (const s of [-1, 1]) rond(g, "#a85a6c", s * 34, 62, 11, 15);
  if (o.bouche > 0.06) rond(g, "#6a2434", m, 104, 34, 5 + 23 * o.bouche), pave(g, "#fffaf0", m - 20, 98, 40, 9, 4);
  else g.strokeStyle = "#a85a6c", (g.lineWidth = 7), g.beginPath(), g.moveTo(-32 + m, 103), g.quadraticCurveTo(m, 110, 32 + m, 101), g.stroke();
  g.save(), g.translate(46 + m, 100), g.rotate(0.3 + 0.14 * sin(t * 3)), trait(g, "#6fae4e", 6, 0, 0, 54, 5), rond(g, "#fffaf0", 60, 5, 13), rond(g, "#ffcf3f", 60, 5, 6), g.restore();
  g.restore();
}
export const traite: Manche["joue"] = async (j) => {
  const pas = battement(j), plein: [number, number] = [0, 0], puni = [-9, -9], jet = [-9, -9], cote = [0, 0], cadence = [0, 0], gros = [-9, -9];
  let etat: "ailleurs" | "tique" | "regarde" | "raconte" = "ailleurs", de = 0, face = 0, va = false, roi: Qui | -1 = -1, tape: Qui | -1 = -1, vite = -9;
  const parle = async (id: string) => j.dire(id).catch(() => undefined), verse = (i: Qui, q: number) => {
    plein[i] = clamp(plein[i] + q);
    if (plein[i] >= 1 && roi < 0) roi = i;
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    face = lerp(face, etat === "regarde" ? 1 : etat === "tique" ? 0.12 : 0, 1 - exp(-dt * (etat === "regarde" ? 26 : 8)));
    for (const i of DEUX) cadence[i] *= exp(-dt * 1.6);
    // A barn, some straw, the light between the planks.
    g.fillStyle = "#7a4a2e", g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 17; i++) (g.fillStyle = i % 2 ? "#865335" : "#7f4e31"), g.fillRect(i * 96, 0, 92, 700);
    g.fillStyle = "rgba(255,226,150,.13)";
    for (let i = 0; i < 5; i++) g.beginPath(), g.moveTo(120 + i * 330, 0), g.lineTo(190 + i * 330, 0), g.lineTo(20 + i * 330, 900), g.lineTo(-150 + i * 330, 900), g.fill();
    pave(g, "#5a3420", 0, 118, 1600, 26, 0), g.fillStyle = "#d9b45a", g.fillRect(0, 690, 1600, 210);
    for (let i = 0; i < 60; i++) trait(g, i % 2 ? "#e9c878" : "#c39a3f", 5, (i * 137) % 1600, 712 + ((i * 53) % 180), ((i * 137) % 1600) + 44, 704 + ((i * 53) % 180));
    // All of her: a hill with legs.
    const r = 5 * sin(t * 1.4), coup = tape >= 0 ? clamp(1 - (t - puni[tape as Qui]) * 2.4) : 0;
    for (const [x, k] of [[470, 0], [1130, 1], [590, -1], [1010, -1]] as const) { const l = k === tape ? coup * 130 : 0; trait(g, k < 0 ? "#e0cfbb" : "#fffaf0", 66, x, 520, x + (k ? 1 : -1) * l, 712 - l * 0.7), pave(g, "#4a332e", x + (k ? 1 : -1) * l - 38, 700 - l * 0.7, 76, 34, 10); }
    rond(g, "#fffaf0", 800, 400 + r, 456, 216), rond(g, "#4a332e", 520, 344 + r, 122, 92, 0.3), rond(g, "#4a332e", 1140, 412 + r, 104, 118, -0.3), rond(g, "#4a332e", 860, 250 + r, 132, 48), rond(g, "#f7b8c4", 800, 584 + r, 190, 74);
    for (const x of [668, 742, 858, 932]) { const i = x > 800 ? 1 : 0, q = t - jet[i] < 0.13 && (x === 742 || x === 858 ? cote[i] === 1 : cote[i] === 0) ? 12 : 0; pave(g, "#f59ab0", x - 17, 622 + r, 34, 56 + q, 17); }
    g.strokeStyle = "#fffaf0", (g.lineWidth = 22), (g.lineCap = "round"), g.beginPath(), g.moveTo(1236, 330 + r), g.bezierCurveTo(1350, 330, 1330, 470, 1370 + 26 * sin(t * 2.4), 520), g.stroke(), rond(g, "#4a332e", 1372 + 26 * sin(t * 2.4), 540, 25, 36);
    g.save(), g.translate(800, 262), g.scale(1.18, 1.18), mufle(g, t, { face, oreille: etat === "tique" ? 1 : 0, bouche: j.invite, reve: etat === "raconte" ? 1 : 0, colere: coup > 0 ? 1 : 0 }), g.restore();
    if (etat === "raconte") for (let i = 0; i < 3; i++) rond(g, "rgba(255,250,240,.85)", 990 + i * 34, 150 - i * 30, 9 + i * 7);
    if (etat === "regarde") g.strokeStyle = "rgba(255,93,93,.75)", (g.lineWidth = 16), g.strokeRect(8, 8, 1584, 884), write(g, "On ne bouge plus", 800, 60, { size: 54, color: "#ff8f8f", shade: "rgba(0,0,0,.6)" });
    else if (etat === "raconte") write(g, "Elle raconte. Lait double !", 800, 60, { size: 54, color: "#ffe36b", shade: "rgba(0,0,0,.6)" });
    for (const i of DEUX) {
      const s = i ? 1 : -1, x = 800 + s * 128, bx = 800 + s * 236, ko = t - puni[i] < 1.5, w = ko ? 900 * (t - puni[i]) : 0, vol = ko ? max(0, 1 - (t - puni[i]) / 1.5) : 0;
      // The squirt, in an arc.
      if (t - jet[i] < 0.16) g.strokeStyle = etat === "raconte" ? "#ffe9a8" : "#ffffff", (g.lineWidth = etat === "raconte" ? 11 : 7), g.beginPath(), g.moveTo(x, 690), g.quadraticCurveTo(bx - s * 30, 690, bx, 770), g.stroke();
      // The bucket: what matters.
      g.save(), g.translate(bx + s * w * 0.35 * vol, 868 - 190 * sin(PI * clamp((t - puni[i]) / 1.5)) * (ko ? 1 : 0)), g.rotate(ko ? s * (t - puni[i]) * 9 : 0);
      g.save(), g.beginPath(), g.moveTo(-66, -116), g.lineTo(66, -116), g.lineTo(50, 0), g.lineTo(-50, 0), g.closePath(), (g.fillStyle = "#8fa3b5"), g.fill(), g.clip(), (g.fillStyle = "#fffdf6"), g.fillRect(-70, -112 * plein[i], 140, 120), (g.fillStyle = "rgba(255,255,255,.7)"), disc(g, 8 * sin(t * 5), -112 * plein[i], 60, 5), g.fill(), g.restore();
      trait(g, "#c9d6e6", 7, -66, -116, -50, 0, 50, 0, 66, -116), (g.strokeStyle = "#6a7c8e"), (g.lineWidth = 6), g.beginPath(), g.arc(0, -116, 62, PI, 0), g.stroke(), g.restore();
      const hx = 800 + s * 620, hy = 610 + (etat === "regarde" && !ko ? 16 : 7 * sin(t * (5 + cadence[i] * 3)));
      pave(g, "#8a5a2a", hx - 74, 790, 148, 22, 8), trait(g, "#8a5a2a", 14, hx - 50, 806, hx - 62, 880), trait(g, "#8a5a2a", 14, hx + 50, 806, hx + 62, 880), pave(g, CAMP[i], hx - 58, hy + 66, 116, 130, 36);
      if (!ko) for (const k of [0, 1]) trait(g, CAMP[i], 26, hx - s * 40, hy + 98, hx - s * 150, hy + 80 + (t - jet[i] < 0.13 && cote[i] === k ? 34 : 0)), rond(g, "#ffd9b8", hx - s * 156, hy + 80 + (t - jet[i] < 0.13 && cote[i] === k ? 34 : 0), 16);
      g.save(), g.translate(hx, hy), ko && g.rotate(0.24 * sin(t * 16)), tete(g, j.nom(i), 0, 0, 86, { t, joie: ko ? -1 : etat === "regarde" ? 0 : j.joie[i], oeil: etat === "regarde" ? s : -s * 0.6 }), g.restore();
      // Nothing to see here: whistling.
      if (etat === "regarde" && !ko) write(g, "♪", hx - s * 90, hy - 60 - 12 * sin(t * 6), { size: 50, color: "#fffaf0" });
      pave(g, "rgba(0,0,0,.4)", hx - 110, 500 - 40, 220, 26, 13), pave(g, CAMP[i], hx - 106, 464, max(18, 212 * plein[i]), 18, 9);
      if (t - gros[i] < 1) claque(g, "Paf !", hx - s * 200, 520, t - gros[i], 84, "#ff8f8f", -0.1, 0.7);
    }
    if (roi >= 0) write(g, `${maj(nomDe(j, roi as Qui))} a fini !`, 800, 450, { size: 100, w: 1300, color: CAMP[roi as Qui], shade: "rgba(0,0,0,.65)" });
    if (!va) g.fillStyle = `rgba(20,6,26,${0.3 * (1 - smooth(u))})`, g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "traite", etat, plein, puni, va, roi });
  j.tous({ t: "pis", dit: "Attendez…" });
  await parle(j.une("vache_debut"));
  j.tous({ t: "pis", dit: "Tirez !" }), (va = true), (de = j.temps), j.sono.jouer("cloche", { vol: 0.5 });
  j.ecoute = (i, r) => {
    if (r.r !== "pis" || !va || roi >= 0 || j.temps - puni[i] < 1.5) return;
    // She has seen everything. Kicked, and a third of it on the floor.
    if (etat === "regarde" && j.temps - de > 0.22) {
      tape = i, (puni[i] = gros[i] = j.temps), (plein[i] *= 0.68), (j.joie[i] = -1), (j.scene.secousse = 0.6), j.signe(i, "non"), j.sono.jouer("seau", son(i)), j.scene.eclat(800 + (i ? 236 : -236), 760, "#fffdf6", 26, 380);
      if (!j.sono.parole || random() < 0.6) void parle(j.une("vache_tape"));
      return;
    }
    // Seven a second is a champion; beyond that, it is only froth.
    const v = clamp(Number(r.v) || 0) * clamp((j.temps - jet[i]) / 0.14, 0.15, 1);
    jet[i] = j.temps, (cote[i] = r.i === 1 ? 1 : 0), (cadence[i] += 1), (j.joie[i] = 0.7), j.sono.jouer("giclee", { vol: 0.42, pan: i ? 0.4 : -0.4, rate: 0.85 + 0.5 * plein[i] + random() * 0.08 }), verse(i, 0.0145 * v * (etat === "raconte" ? 2 : 1));
    if (cadence[i] > 11 && !j.sono.parole && j.temps - vite > 14) (vite = j.temps), void parle(j.une("vache_vite"));
  };
  const fin = j.temps + 85;
  let n = 0, histoire = 1 + Math.floor(random() * 2);
  while (roi < 0 && j.temps < fin) {
    etat = "ailleurs", (de = j.temps);
    if (!(await j.jusqua(() => roi >= 0, 2.2 + random() * 3.4)) || roi < 0) {
      if (n === histoire) {
        // Her life, in one sentence. Nobody has ever had so much milk.
        etat = "raconte", (de = j.temps), (histoire += 3 + Math.floor(random() * 2)), j.sono.jouer("etoiles", { vol: 0.4 });
        await parle(j.une("vache_raconte")), await j.attendre(0.4);
      } else {
        etat = "tique", (de = j.temps), j.sono.jouer("tic", { vol: 0.7 });
        await j.attendre(0.42 + random() * 0.4);
        // Sometimes it was only a fly.
        if (roi < 0 && random() > 0.24) {
          etat = "regarde", (de = j.temps);
          const mot = random() < 0.62 ? parle(j.une("vache_regarde")) : null;
          await j.attendre(1.1 + random() * 1.7);
          if (mot) await mot;
        }
      }
    }
    n++;
  }
  j.ecoute = null, (etat = "ailleurs");
  if (roi < 0) roi = plein[0] === plein[1] ? -1 : plein[0] > plein[1] ? 0 : 1;
  if (roi >= 0) (j.joie[roi as Qui] = 1), (j.joie[autre(roi as Qui)] = -0.8);
  j.sono.jouer("gagne", { vol: 0.7 }), j.scene.fete(800, 300, 80);
  j.tous((i) => ({ t: "mur", mot: i === roi ? "Plein !" : "Même pas la moitié d’un café" }));
  await j.attendre(1);
  await parle(j.une("vache_fin")), await j.dire(j.une("traite_fin"), "joie", "rit");
  return { ok: true, duel: roi, note: clamp(0.5 + abs(plein[0] - plein[1])) };
};
