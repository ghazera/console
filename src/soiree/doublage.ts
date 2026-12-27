// They lend their voices to paper people, and find out afterwards what it was about.
import { Cine } from "./cinema";
import { demande, REFUS } from "./demande";
import { DEUX, type Qui } from "./jeu";
import { CAMP, rayons } from "./joute";
import { PRISES } from "./mots-doublage";
import { relief, TAUX } from "./ondes";
import { autre, choisir, CX, maj, nomDe, type Manche } from "./outils";
import { bout, HABITANTS, patate } from "./papier";
import { back, box, clamp, disc, floor, lerp, max, min, sin, write, type G } from "./pinceau";
import { enregistre } from "./prise";
import { tete } from "./tetes";

/** The big microphone of the studio, cut out like the rest. */
const micro = (g: G, x: number, y: number, s: number, v: number, t: number) => {
  g.save(), g.translate(x, y), g.scale(s, s), g.rotate(0.04 * sin(t * 1.6));
  bout(g, "#5a5566", -7, 60, 7, 60, 9, 210, -9, 210), patate(g, "#5a5566", 0, 214, 80, 16, 12), bout(g, "#8f97ab", -58, -20, -46, 60, 46, 60, 58, -20, 40, -14, 32, 44, -32, 44, -40, -14);
  patate(g, "#ff5d8f", 0, -30, 42 * (1 + 0.06 * v), 66 * (1 + 0.06 * v), 14);
  for (let i = -1; i < 2; i++) bout(g, "#fff6e2", -34, -34 + i * 24, 34, -36 + i * 24, 34, -28 + i * 24, -34, -26 + i * 24);
  g.restore();
};
/** For the winner: a bird, in fat, standing very straight. */
const statuette = (g: G, x: number, y: number, s: number, t: number) => {
  g.save(), g.translate(x, y), g.scale(s, s), g.rotate(0.03 * sin(t * 2));
  bout(g, "#8a5a1c", -60, 130, 60, 128, 74, 178, -72, 180), bout(g, "#ffcf3f", -10, 40, 4, 40, 6, 132, -14, 132), patate(g, "#ffcf3f", 0, 10, 52, 40, 13), bout(g, "#ffcf3f", 24, 0, 44, -10, 34, -110, 14, -112), patate(g, "#ffe08a", 28, -128, 28, 24, 11), bout(g, "#e0a13a", 48, -140, 92, -122, 74, -98, 50, -118), patate(g, "#2a1c26", 32, -134, 5, 6, 7);
  g.restore();
};
export const doublage: Manche["joue"] = async (j) => {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Dites « moteur »", actif: true }))) return REFUS;
  const premier = floor(Math.random() * 2) as Qui;
  j.joie = [0.4, 0.4];
  for (let n = 0; n < 2; n++) {
    const p = PRISES[j.tire("doublages", PRISES)], pistes: (Float32Array | null)[] = [], formes: number[][] = [], role = (k: number) => ((premier + n + k) % 2) as Qui;
    let k = -1, de = j.temps;
    // --- The studio: nothing is said about the picture -----------------------------------------------------
    j.tableau((g) => {
      const now = j.temps, on = k >= 0 && k < 4, t = j.scene.t;
      bout(g, "#4a2a5a", 452, 90, 1544, 80, 1556, 800, 446, 812), bout(g, "#5c3670", 476, 116, 1520, 108, 1530, 776, 470, 786);
      for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) patate(g, "#6b4282", 590 + a * 205, 240 + b * 200, 62, 58, 4, 0.78);
      bout(g, on ? "#e2343f" : "#6b4a5a", 860, 116, 1140, 112, 1146, 186, 856, 190), write(g, on ? "On tourne" : "Studio", CX, 152, { size: 46, color: "#fff6e2" });
      const q = on ? role(k) : premier, x = lerp(690, 1310, q);
      micro(g, CX, 380, 1.1, on ? 0.5 + 0.5 * sin(t * 7) : 0, t);
      DEUX.forEach((i) => {
        const ici = on && i === q, y = 440 + (ici ? 6 * sin(t * 6) : 0);
        g.fillStyle = CAMP[i], disc(g, i ? 1310 : 690, y, ici ? 122 : 96), g.fill(), tete(g, j.nom(i), i ? 1310 : 690, y, ici ? 110 : 86, { t, joie: ici ? 1 : 0.2 });
      });
      if (on) for (let r = 0; r < 3; r++) (g.strokeStyle = `rgba(255,246,226,${0.5 * (1 - ((now * 1.3 + r / 3) % 1))})`), (g.lineWidth = 7), g.beginPath(), g.arc(x, 440, 130 + 90 * ((now * 1.3 + r / 3) % 1), q ? 2.4 : -0.75, q ? 3.9 : 0.75), g.stroke();
      // Four reels: what is already in the box.
      for (let i = 0; i < 4; i++) {
        const bx = 520 + i * 250, f = formes[i], c = CAMP[role(i)];
        g.fillStyle = i === k ? "rgba(255,246,226,.95)" : "rgba(28,13,28,.55)", box(g, bx, 680, 210, 84, 14), g.fill();
        if (f) f.forEach((v, s) => ((g.fillStyle = c), g.fillRect(bx + 14 + s * 7.6, 722 - 32 * v * min(1, (now - de) * 3 + (i < k - 1 ? 1 : 0)), 5, max(3, 64 * v * min(1, (now - de) * 3 + (i < k - 1 ? 1 : 0))))));
        else write(g, i === k ? "…" : `${i + 1}`, bx + 105, 724, { size: 46, color: i === k ? "#e2343f" : "rgba(255,246,226,.35)" });
      }
      write(g, `Scène ${n + 1} sur 2`, CX, 640, { size: 40, color: "rgba(255,246,226,.8)" });
    });
    j.seuls = true;
    j.tous({ t: "mur", mot: "Préparez vos cordes" });
    await j.dire(j.une("doublage_tourne"), "fier", "montre");
    j.temoin = () => ({ jeu: "doublage", k, titre: p.titre });
    for (let l = 0; l < 4; l++) {
      const i = role(l), [, texte, ton] = p.dit[l];
      k = l, (de = j.temps);
      j.montre(autre(i), { t: "mur", mot: "Chut, ça tourne" });
      j.sono.jouer("clochette", { rate: 1.3, vol: 0.6 });
      const x = await enregistre(j, i, texte, ton, 30);
      if (x === "passe" && !l && !n) return REFUS;
      pistes.push(x instanceof Float32Array ? x : null), formes.push(x instanceof Float32Array ? relief(x, 24) : Array.from({ length: 24 }, () => 0.06)), (de = j.temps);
      j.sono.jouer("coupe", { vol: 0.5 });
      await j.attendre(0.55);
    }
    k = 4;
    j.temoin = null;
    j.tous({ t: "mur", mot: "Admirez" });
    await j.dire(j.une("doublage_montre"), "joie", "montre");
    // --- The picture ---------------------------------------------------------------------------------------
    const cine = new Cine(j), clap = j.temps;
    cine.pose(), (cine.grand = 1);
    cine.dessus = (g) => {
      const u = j.temps - clap;
      if (cine.plan) return;
      g.fillStyle = "#1c0d1c", g.fillRect(0, 0, 1600, 900);
      const q = back(clamp(u * 2.4)), f = u > 1.5 ? 0 : 0.5 * clamp(u * 2);
      g.save(), g.translate(800, 470), g.scale(q, q), g.rotate(-0.04);
      bout(g, "#2a2433", -430, -90, 430, -100, 440, 230, -424, 240), write(g, p.titre, 0, 84, { size: 96, w: 780, rows: 2, color: "#fff6e2" });
      g.save(), g.translate(-420, -100), g.rotate(-f), bout(g, "#fff6e2", 0, -70, 850, -76, 852, -6, 0, 0);
      for (let i = 0; i < 6; i++) bout(g, "#2a2433", 40 + i * 140, -72, 104 + i * 140, -73, 74 + i * 140, -4, 10 + i * 140, -2);
      g.restore(), g.restore();
    };
    await j.attendre(1.5);
    j.sono.jouer("coupe");
    await j.attendre(1.1);
    j.sono.musique("village");
    await cine.change(p.plan);
    for (const [l, [qui, texte]] of p.dit.entries()) {
      const x = pistes[l], vite = clamp(0.62 + 0.42 * HABITANTS[qui].ton, 0.78, 1.36), d = x ? x.length / TAUX / vite : 0;
      if (x) {
        cine.montre(qui, [{ m: texte, de: undefined }], texte.length / max(0.6, d * 0.85));
        j.sono.passe(x, TAUX, false, vite);
        await j.attendre(d + 0.35);
      } else await cine.dit(qui, [{ m: texte }], 0.4);
      cine.bouche = null;
      j.sono.jouer(l === 3 ? "badum" : "rires", { vol: l === 3 ? 0.8 : 0.3 });
      await j.attendre(l === 3 ? 1.1 : 0.45);
    }
    j.sono.jouer("rires", { vol: 0.7 }), j.sono.jouer("applaudit", { vol: 0.6 });
    cine.tais(), (cine.grand = 0);
    j.sono.musique(null);
    await j.attendre(0.9);
    await j.dire(j.une("doublage_fin"), "joie", "applaudit");
  }
  // --- One statuette, two egos ------------------------------------------------------------------------------
  let roi: Qui | -1 = -1, vu = 0;
  j.tableau((g, u) => {
    const t = j.scene.t;
    if (vu && roi >= 0) rayons(g, CX, 420, 560, u, j.tons.or, 0.2);
    write(g, vu ? (roi < 0 ? "Pas d’accord !" : "Et l’Oscar est pour…") : "Un seul Oscar", CX, 120, { size: 88, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    const v = vu ? back(clamp((j.temps - vu) * 2)) : 0, sx = vu && roi >= 0 ? lerp(CX, CX + (roi ? 170 : -170), v) : CX;
    statuette(g, sx, 440 + (vu && roi < 0 ? 900 * clamp((j.temps - vu - 0.3) * 0.9) ** 2 : 0), 1.25, t);
    DEUX.forEach((i) => {
      const g0 = roi === i ? 1 + 0.3 * v : vu ? 0.86 : 1, x = CX + (i ? 380 : -380);
      g.fillStyle = CAMP[i], disc(g, x, 450, 122 * g0), g.fill(), tete(g, j.nom(i), x, 450, 110 * g0, { t, joie: vu ? (roi === i ? 1 : -0.6) : 0.4 });
      write(g, maj(nomDe(j, i)), x, 640, { size: 48, w: 340, rows: 1, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
    });
  });
  j.seuls = true;
  void j.dire(j.une("doublage_oscar"), "fier", "montre").catch(() => 0);
  const got = await choisir(j, "L’Oscar est pour…", DEUX.map((i) => maj(nomDe(j, i))), 25, { tetes: [j.nom(0), j.nom(1)] });
  j.sono.jouer("rouleau", { vol: 0.6 });
  await j.attendre(1.1);
  roi = got[0] >= 0 && got[0] === got[1] ? (got[0] as Qui) : -1, (vu = j.temps);
  j.sono.jouer(roi < 0 ? "perdu" : "gagne");
  if (roi !== -1) j.joie[roi as Qui] = 1, j.joie[autre(roi as Qui)] = -0.4, j.scene.eclat(CX + (roi ? 380 : -380), 450, j.tons.or, 34, 480);
  await j.dire(j.une(roi < 0 ? "doublage_ego" : "doublage_accord"), roi < 0 ? "choc" : "joie", roi < 0 ? "secoue" : "applaudit");
  await j.attendre(0.7);
  return { ok: true, duel: roi, note: roi < 0 ? 0.5 : 0.9 };
};
