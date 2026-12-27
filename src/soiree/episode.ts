// They fill in the holes without knowing what for. Then it is on television.
import { Cine } from "./cinema";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP, cote } from "./joute";
import { CASES, EPISODES, remplit } from "./mots-episodes";
import { CX, choisir, son, type Manche } from "./outils";
import { bout, habitant, lieu, TOUS } from "./papier";
import { back, box, clamp, disc, min, pick, sin, write, type G } from "./pinceau";
import { tete } from "./tetes";

const etoile = (g: G, x: number, y: number, r: number, c: string) => {
  const p: number[] = [];
  for (let i = 0; i < 10; i++) p.push(x + Math.cos(-Math.PI / 2 + (i * Math.PI) / 5) * (i % 2 ? r * 0.46 : r), y + sin(-Math.PI / 2 + (i * Math.PI) / 5) * (i % 2 ? r * 0.46 : r));
  bout(g, c, ...p);
};
/** Marcel, at his window, waiting for the programme. */
export function generique(g: G, j: Jeu, x: number, y: number, w: number, h: number, u: number, titre: string, sous: string) {
  g.save(), box(g, x, y, w, h, 40), g.clip(), g.translate(x, y), g.scale(w / 1600, h / 900);
  g.drawImage(lieu("place"), 0, 0);
  for (let i = 0; i < 4; i++) { const p = ((u * 90 + i * 520) % 2100) - 250; habitant(g, TOUS[(i * 5 + 1) % 12], p, 850, 1.5, j.scene.t, { marche: true, joie: 1 }); }
  const k = back(clamp(u * 1.8));
  g.save(), g.translate(800, 330), g.scale(k, k), g.rotate(-0.03);
  bout(g, "#ff5d8f", -560, -150, 540, -170, 580, 130, -530, 160), bout(g, "#fff6e2", -530, -125, 512, -143, 550, 108, -502, 135);
  write(g, titre, 8, -24, { size: 118, w: 960, rows: 1, color: "#2a1c26" }), write(g, sous, 8, 78, { size: 50, w: 960, rows: 1, color: "#c2426e" });
  g.restore(), g.restore();
  g.strokeStyle = "rgba(255,241,214,.9)", (g.lineWidth = 7), box(g, x, y, w, h, 40), g.stroke();
}
export const episode: Manche["joue"] = async (j) => {
  const e = EPISODES[j.tire("episodes", EPISODES)], mots: Record<string, string> = {}, de: Record<string, Qui> = {}, faites = e.cases.map(() => 0), files = DEUX.map((i) => e.cases.filter((_, k) => k % 2 === i));
  j.joie = [0.3, 0.3], (j.fait = [false, false]);
  // --- The holes --------------------------------------------------------------------------------------------
  j.tableau((g, u) => {
    generique(g, j, 452, 60, 1096, 560, u, "Saint-Glinglin", "Le feuilleton de ce soir");
    // A strip of film that fills up.
    g.fillStyle = "rgba(0,0,0,.45)", box(g, 452, 650, 1096, 150, 22), g.fill();
    for (let i = 0; i < 22; i++) (g.fillStyle = "rgba(255,246,226,.55)"), g.fillRect(470 + i * 49, 660, 22, 12), g.fillRect(470 + i * 49, 778, 22, 12);
    e.cases.forEach((_, k) => {
      const x = 522 + k * 137, ok = faites[k], b = ok ? back(clamp((j.temps - ok) * 3)) : 1, q = (k % 2) as Qui;
      g.save(), g.translate(x, 725), g.scale(b, b);
      g.fillStyle = ok ? CAMP[q] : "rgba(255,246,226,.14)", box(g, -58, -42, 116, 84, 12), g.fill();
      if (ok) tete(g, j.nom(q), 0, 0, 34, { t: j.scene.t, joie: 1 });
      else write(g, "?", 0, 3, { size: 54 + 3 * sin(u * 3 + k), color: "rgba(255,246,226,.5)" });
      g.restore();
    });
  });
  j.seuls = true;
  j.tous({ t: "mur", mot: "L’épisode de ce soir…", non: "Passer" });
  await j.attendre(0.8);
  await j.dire(j.une("episode_ecrit"), "joie", "montre");
  const n = [0, 0], demande = (i: Qui) => {
    const k = files[i][n[i]];
    if (!k) return j.fait[i] = true, j.montre(i, { t: "mur", mot: "Au montage !" });
    const c = CASES[k];
    j.montre(i, { t: "vanne", dit: c.q, de: `${n[i] + 1} sur ${files[i].length}`, bouee: c.ex[1], impose: "", max: 30, exemple: c.ex[0], idee: "Une idée ?" });
  };
  j.ecoute = (i, r) => {
    const k = files[i][n[i]];
    if (r.r !== "ecrit" || !k || typeof r.mot !== "string") return;
    const m = r.mot.replace(/\s+/g, " ").trim().slice(0, 30);
    if (!m) return;
    mots[k] = m, (de[k] = i), n[i]++, (faites[(e.cases as readonly string[]).indexOf(k)] = j.temps), j.sono.jouer("carte", son(i));
    demande(i);
  };
  j.temoin = () => ({ jeu: "episode", n, titre: e.titre });
  DEUX.forEach(demande);
  j.compte(110);
  await j.jusqua(() => n[0] >= files[0].length && n[1] >= files[1].length, 110);
  j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  for (const k of e.cases) if (!mots[k]) mots[k] = CASES[k].ex[2];
  await j.attendre(0.5);
  // --- On television ----------------------------------------------------------------------------------------
  j.tous({ t: "mur", mot: "Silence, ça tourne" });
  await j.dire(j.une("episode_part"), "fier", "montre");
  const cine = new Cine(j);
  cine.pose(), (cine.grand = 1);
  j.sono.musique("village");
  // The title, on a card held by two feathered hands.
  const depart = j.temps;
  cine.dessus = (g) => {
    const u = j.temps - depart;
    if (u > 3.6 || cine.plan) return;
    g.drawImage(lieu(e.plans[0].ou), 0, 0), (g.fillStyle = "rgba(28,13,28,.35)"), g.fillRect(0, 0, 1600, 900);
    const k = back(clamp(u * 2.2));
    g.save(), g.translate(800, 440), g.scale(k, k), g.rotate(-0.025), bout(g, "#ffcf3f", -640, -150, 630, -170, 650, 140, -620, 160), bout(g, "#fff6e2", -610, -124, 602, -142, 620, 116, -592, 134), write(g, e.titre, 4, 2, { size: 118, w: 1120, rows: 2, color: "#2a1c26" }), g.restore();
  };
  j.sono.jouer("revele");
  await j.attendre(2.8);
  let gags = 0;
  for (const p of e.plans) {
    await cine.change(p);
    for (const [qui, texte] of p.dit) {
      const l = remplit(texte, mots).map((b) => ({ m: b.m, de: b.k && de[b.k] !== undefined ? de[b.k] : undefined })), leur = l.some((x) => x.de !== undefined);
      await cine.dit(qui, l, leur ? 1.4 : 0.9);
      // A room laughs where one should.
      if (leur) j.sono.jouer("rires", { vol: 0.28 + 0.05 * min(6, gags), rate: 0.94 + 0.12 * Math.random() }), gags++, await j.attendre(0.35);
    }
    await j.attendre(0.3);
  }
  cine.tais(), (cine.grand = 0);
  j.sono.jouer("applaudit");
  await j.attendre(0.9);
  // --- How many stars? The same, or it is war ---------------------------------------------------------------
  void j.dire(j.une("episode_note"), "fier", "montre").catch(() => 0);
  let got: [number, number] = [-1, -1], vu = 0;
  j.tableau((g, u) => {
    write(g, vu ? e.titre : "Votre critique ?", CX, 130, { size: 84, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    DEUX.forEach((i) => {
      const y = 330 + i * 230, b = back(clamp(u * 2 - i * 0.3));
      if (b <= 0) return;
      g.save(), g.translate(CX, y), g.scale(b, b);
      bout(g, "#fff6e2", -470, -84, 466, -90, 478, 86, -464, 92), (g.fillStyle = CAMP[i]), disc(g, -370, 0, 74), g.fill(), tete(g, j.nom(i), -370, 0, 66, { t: u, joie: vu ? (got[i] > 2 ? 1 : got[i] > 0 ? 0.3 : -0.8) : 0.3 });
      for (let s = 0; s < 5; s++) { const q = vu ? clamp((j.temps - vu) * 3 - s * 0.35) : 0, on = vu && s <= got[i] && q > 0; etoile(g, -210 + s * 136, 4, on ? 54 * back(q) : 40, on ? "#ffb300" : "#e6dcd0"); }
      g.restore();
    });
  });
  j.seuls = true;
  got = await choisir(j, "Votre note, en secret", ["★", "★★", "★★★", "★★★★", "★★★★★"], 25);
  vu = j.temps;
  for (let s = 0; s < 5; s++) if (s <= Math.max(...got)) j.sono.jouer("pop", { rate: 0.9 + s * 0.12 }), await j.attendre(0.12);
  await j.attendre(1.2);
  const ecart = got[0] < 0 || got[1] < 0 ? 9 : Math.abs(got[0] - got[1]), ok = ecart <= 1;
  j.joie = ok ? [1, 1] : [-0.7, -0.7];
  j.sono.jouer(ok ? "bon" : "faux", { vol: 0.8 });
  if (ecart === 0) j.scene.eclat(CX + cote(pick([0, 1] as Qui[])) * 200, 420, j.tons.or, 30, 460);
  await j.dire(j.une(ecart === 0 ? "episode_pareil" : ok ? "episode_presque" : "episode_guerre"), ok ? "joie" : "choc", ok ? "applaudit" : "secoue");
  await j.attendre(0.6);
  return { ok, note: ecart === 0 ? 1 : ok ? 0.75 : 0.3, fois: ecart === 0 ? 2 : 1 };
};
