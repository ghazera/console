// One against the other, with the head: a finger that must not slip, what one knows of the other, a potato, a beard.
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { bras, pomme } from "./accessoires";
import { allure, chemin, largeur } from "./chemin";
import { demande, REFUS, Visages } from "./demande";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP, claque, cote, Joute, rayons, type Issue } from "./joute";
import { autre, CX, deNom, nomDe, pastille, son } from "./outils";
import { TEINTES, tete } from "./tetes";
import { est } from "./versions";
import { CONNAIS, PATATES, PITRERIES } from "./mots-duels";
import { DIT } from "./textes";

const INK = "#2b1230";

// --- A finger that must not slip -----------------------------------------------------------------------------
export async function colle(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 2), tic = battement(j), la = [false, false], ou = [[0.5, 0.5, 0], [0.5, 0.5, 0]], vu = [[0.5, 0.5, 0], [0.5, 0.5, 0]], hors = [-9, -9], ordres = shuffle([...DIT.colle_dit.map((_, i) => `colle_dit.${i}`), ...(j.epice ? DIT.colle_epice.map((_, i) => `colle_epice.${i}`) : [])]);
  let graine = 1, s = 0, niveau = 0, on = false, perdu: Qui | -1 = -1, quand = -9, no = 0, mot = "", dit = -9;
  j.tableau((g, u) => {
    const dt = tic(), t = j.scene.t, now = j.temps, W2 = 262, H2 = 452;
    if (on && perdu < 0) s += dt * allure(niveau);
    DEUX.forEach((i) => {
      const x = CX + cote(i) * 215, y = 446, chute = perdu === i ? smooth((now - quand) * 1.6) : 0, danger = clamp(vu[i][2]), k = back(u * 2 - i * 0.2);
      if (k <= 0) return;
      for (let q = 0; q < 3; q++) vu[i][q] += (ou[i][q] - vu[i][q]) * min(1, dt * 18);
      g.save();
      g.translate(x + (danger > 0.6 && !chute ? 5 * sin(t * 50) : 0), y + chute * 40);
      g.rotate(cote(i) * (0.03 + chute * 0.22));
      g.scale(k, k);
      g.globalAlpha = 1 - chute * 0.4;
      g.fillStyle = "rgba(0,0,0,.35)", box(g, -W2 / 2 + 6, -H2 / 2 + 14, W2, H2, 42), g.fill();
      g.fillStyle = "#12060f", box(g, -W2 / 2, -H2 / 2, W2, H2, 42), g.fill();
      g.fillStyle = perdu === i ? "#6d1026" : ["#5a1738", "#123f5c"][i], box(g, -W2 / 2 + 11, -H2 / 2 + 11, W2 - 22, H2 - 22, 32), g.fill();
      g.save(), box(g, -W2 / 2 + 11, -H2 / 2 + 11, W2 - 22, H2 - 22, 32), g.clip();
      const at = (p: number[]) => [(p[0] - 0.5) * (W2 - 30), (p[1] - 0.5) * (H2 - 30)] as const;
      if (on) {
        // The road it came by.
        g.strokeStyle = "rgba(255,255,255,.18)", (g.lineWidth = 7), (g.lineCap = "round"), g.beginPath();
        for (let q = 0; q < 24; q++) g.lineTo(...at(chemin(graine, max(0, s - q * 0.07))));
        g.stroke();
      }
      const [px, py] = at(on ? vu[i] : [0.5, 0.5]), r = largeur(niveau) * 0.82, z = on ? 1 : 1 + 0.08 * sin(t * 5);
      g.fillStyle = la[i] ? CAMP[i] : "rgba(255,255,255,.35)", disc(g, px, py, r * z), g.fill();
      g.strokeStyle = danger > 0.6 ? "#ffe36b" : "#fff", (g.lineWidth = 6), g.stroke();
      if (la[i]) {
        // A fingertip, and it is sweating.
        g.fillStyle = "#ffd9c2", box(g, px - 17, py - 12, 34, 190, 17), g.fill();
        g.fillStyle = "#ffb9a6", box(g, px - 11, py - 8, 22, 24, 10), g.fill();
        if (niveau > 2) for (let q = 0; q < 3; q++) (g.fillStyle = "#9fe3ff"), disc(g, px - 20 + q * 20, py + 30 + ((t * 70 + q * 33) % 90), 4, 6), g.fill();
      }
      g.restore();
      g.restore();
      tete(g, j.nom(i), x + cote(i) * 206, 590, 74, { t, joie: perdu === i ? -1 : perdu >= 0 ? 1 : 0.4 - danger * 1.2 - (niveau > 4 ? 0.3 : 0), oeil: -cote(i) * 0.5 });
      if (!on && perdu < 0) pastille(g, la[i] ? "C’est bon" : "Posez le doigt", x, 720, la[i] ? j.tons.frais : "#fff6e2", INK, 32);
    });
    J.affiche(g);
    if (on && perdu < 0) write(g, `${floor(now - dit)} s`, CX, 92, { size: 46, color: niveau > 5 ? j.tons.vif : j.tons.or, shade: "rgba(0,0,0,.45)" });
    claque(g, mot, CX, 420, now - quand, 170, j.tons.vif);
  });
  j.seuls = true;
  j.temoin = () => ({ on, niveau, s, la, graine });
  while (!J.fini) {
    graine = 1 + floor(random() * 9000);
    [s, niveau, on, perdu, mot] = [0, 0, false, -1, ""];
    la[0] = la[1] = false;
    ou.forEach((p) => ((p[0] = p[1] = 0.5), (p[2] = 0)));
    j.joie = [0.3, 0.3];
    j.tous({ t: "colle", graine, niveau: 0, actif: false });
    j.ecoute = (i, r) => {
      if (r.r !== "colle") return;
      const was = la[i];
      la[i] = !!r.la;
      if ([r.x, r.y, r.d].every(Number.isFinite)) (ou[i][0] = clamp(r.x)), (ou[i][1] = clamp(r.y)), (ou[i][2] = clamp(r.d));
      if (!on && la[i] && !was) j.sono.jouer("pop", son(i));
      if (on && !r.la && perdu < 0) (perdu = i), (quand = j.temps);
      if (!r.la) hors[i] = j.temps;
    };
    const pose = await j.jusqua(() => la[0] && la[1] && j.temps - max(hors[0], hors[1]) > 0.9, 45);
    if (!pose && la[0] === la[1]) break;
    if (!pose) {
      J.marque(la[0] ? 0 : 1);
      continue;
    }
    on = true;
    dit = j.temps;
    DEUX.forEach((i) => j.change(i, { actif: true }));
    j.sono.jouer("gong", { vol: 0.7 });
    let parle = false, prochain = j.temps + 4;
    while (perdu < 0) {
      await j.jusqua(() => perdu >= 0, 0.5);
      if (perdu >= 0 || parle || j.temps < prochain) continue;
      niveau++;
      DEUX.forEach((i) => j.change(i, { niveau }));
      parle = true;
      void j.dire(ordres[no++ % ordres.length], "joie", "montre").then(() => ((parle = false), (prochain = j.temps + 3.2)), () => 0);
    }
    j.sono.tais();
    mot = "Lâché !";
    j.sono.jouer("ressort");
    J.marque(autre(perdu as Qui));
    j.scene.secousse = 0.3;
    await j.attendre(0.8);
    await J.commente(j.une("lache"));
    await j.attendre(0.5);
  }
  return J.rend();
}

// --- What do you know of me? ------------------------------------------------------------------------------------
export async function connais(j: Jeu): Promise<Issue> {
  const FOIS = 3, J = new Joute(j, FOIS);
  let premier: Qui = random() < 0.5 ? 0 : 1;
  const manche = async (sujet: Qui) => {
    const n = j.tire("connais_q", CONNAIS, (x) => j.epice || !x.epice), q = CONNAIS[n], devin = autre(sujet), got: [number, number] = [-1, -1];
    let montre = false, depuis = 0;
    j.joie = [0.3, 0.3];
    j.sono.jouer("carte");
    j.tableau((g, u) => {
      const t = j.scene.t, x0 = CX - 415, b = back(u * 2.4);
      if (b > 0) {
        rayons(g, x0, 262, 150, t, CAMP[sujet], 0.25);
        tete(g, j.nom(sujet), x0, 262, 84 * b, { t, joie: j.joie[sujet] });
        pastille(g, `à propos ${deNom(j, sujet)}`, x0, 370, CAMP[sujet], INK, 24);
      }
      g.globalAlpha = smooth(u * 3);
      write(g, q.dit, CX + 90, 262, { w: 700, size: 62, rows: 3, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      g.globalAlpha = 1;
      q.options.forEach((c, i) => {
        const x = CX + (i % 2 ? 225 : -225), y = 480 + (i > 1 ? 165 : 0), w = u - depuis, vrai = montre && got[sujet] === i, dev = montre && w > 1.1 && got[devin] === i;
        carte(g, x, y, 430, 140, u - 0.2 - i * 0.09, vrai ? j.tons.frais : dev ? j.tons.vif : j.tons.carte, () => {
          g.globalAlpha = montre && !vrai && !dev ? 0.4 : 1;
          write(g, c, 0, 2, { w: 390, size: c.length > 18 ? 38 : 44, rows: 2, color: vrai ? j.tons.nuit : j.tons.texte });
          g.globalAlpha = 1;
        }, (i - 1.5) * 0.012 + (vrai ? 0.02 * sin(w * 8) : 0));
        for (const [k, on, d] of [[sujet, vrai, 0], [devin, dev, 1.1]] as const) if (on) {
          const s = back((w - d) * 3);
          if (s > 0) tete(g, j.nom(k), x + (k === sujet ? -188 : 188), y - 72, 46 * s, { t, joie: got[0] === got[1] ? 1 : k === devin ? -0.9 : 0.2 });
        }
      });
      J.affiche(g);
    });
    j.fait = [false, false];
    j.montre(sujet, { t: "choix", dit: q.moi, options: q.options });
    j.montre(devin, { t: "choix", dit: `Que répond ${nomDe(j, sujet)} ?`, options: q.options });
    j.ecoute = (i, r) => {
      if (r.r !== "choix" || got[i] >= 0 || !q.options[r.i]) return;
      got[i] = r.i;
      j.fait[i] = true;
      j.change(i, { pris: r.i });
      j.sono.jouer("pop", son(i));
    };
    void j.dire(`connais_q.${n}`, "fier", "montre").catch(() => 0);
    await j.jusqua(() => got[0] >= 0 && got[1] >= 0, 40);
    j.ecoute = null;
    j.sono.tais();
    await j.attendre(0.4);
    j.fait = [false, false];
    if (got[sujet] < 0) return void (await j.dire(j.une("connais_non"), "doute"));
    j.sono.jouer("roule", { vol: 0.5 });
    await j.attendre(0.8);
    montre = true;
    depuis = j.temps - j.pendu;
    j.sono.jouer("revele");
    await j.attendre(1.2);
    const ok = got[0] === got[1];
    if (ok) {
      J.marque(devin);
      j.joie = [1, 1];
      j.scene.eclat(CX, 480, j.tons.frais, 30, 460);
    } else j.sono.jouer("faux", { vol: 0.7 }), j.signe(devin, "non"), (j.joie[devin] = -0.8), (j.joie[sujet] = 0.1);
    await j.attendre(0.4);
    await J.commente(j.une(ok ? "connais_oui" : "connais_non"), ok ? "choc" : "joie");
    await j.attendre(1);
  };
  for (let n = 0; n < FOIS && !J.fini; n++) {
    await manche(premier);
    await manche(autre(premier));
    // It is settled: the other cannot catch up any more.
    if (abs(J.pts[0] - J.pts[1]) > FOIS - 1 - n) break;
    premier = autre(premier);
  }
  // As good as each other: one more each.
  if (J.tete < 0 && J.pts[0] < FOIS) await manche(premier), await manche(autre(premier));
  return J.rend();
}

// --- The hot potato -----------------------------------------------------------------------------------------------
export async function patate(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 2), VOL = 0.5;
  let main: Qui = random() < 0.5 ? 0 : 1, vol = -9, recu = -9, T = 0, fuse = 20, on = false, boum = -9, theme = 0, conteste: [number, number] = [2, 2], mot = "", dit = -9, dernier = false;
  const purees: { x: number; y: number; r: number; de: number }[] = [], zappe = est(j, "theme");
  let lancers = 0, mue = -9;
  /** Every third throw, he gets bored; and gives a little time, all the same. */
  const ennui = () => {
    if (!zappe || ++lancers % 3) return;
    theme = j.tire("patate_mot", PATATES, (x) => j.epice || !x.epice);
    (mue = j.temps), (T += 1.6), (dernier = false);
    j.sono.jouer("cloche", { vol: 0.8 }), j.sono.tais();
    void j.dire(`patate_mot.${theme}`, "choc", "montre").catch(() => 0);
  };
  const montre = () => {
    j.montre(main, { t: "patate", moi: true, dit: PATATES[theme].dit, jokers: dernier ? conteste[main] : 0 });
    j.montre(autre(main), { t: "patate", moi: false, dit: PATATES[theme].dit, jokers: 0 });
  };
  j.tableau((g, u) => {
    const t = j.scene.t, now = j.temps, k = on ? clamp((now - T) / fuse) : 0, chaud = on ? 0.2 + 0.8 * k * k : 0;
    if (chaud > 0.4) (g.globalAlpha = (chaud - 0.4) * 0.5 * (0.6 + 0.4 * sin(t * 14))), (g.fillStyle = "#ff3a1a"), box(g, 470, 30, 1080, 760, 60), g.fill(), (g.globalAlpha = 1);
    const place = (i: Qui) => [CX + cote(i) * 300, 540] as const, w = (now - vol) / VOL;
    DEUX.forEach((i) => {
      const [x, y] = place(i), tient = on && main === i && w >= 1, brule = tient ? 1 : 0;
      tete(g, j.nom(i), x + (brule ? 3 * sin(t * 30) : 0), y + 72, 104, { t, joie: boum > 0 ? j.joie[i] : tient ? -0.4 - 0.6 * k : 0.7, oeil: -cote(i) * (tient ? 0 : 0.9), rond: false });
      for (const d of [-1, 1]) bras(g, x + d * 62, y + 172, x + d * (on && main === i ? 88 : 150), y + (on && main === i ? -30 : 74) + (tient ? 9 * abs(sin(t * 13 + d)) : 5 * sin(t * 3 + d + i)), 0.62, 0.1, CAMP[i], 60);
    });
    carte(g, CX, 206, 760, 128, min(u, now - mue), j.tons.or, () => write(g, PATATES[theme].dit.replace(/\.$/, ""), 0, 2, { w: 700, size: 50, rows: 2, color: j.tons.nuit }), -0.008);
    if (on) {
      const [bx, by] = place(main), [ax, ay] = place(autre(main)), q = clamp(w), x = lerp(ax, bx, q), y = lerp(ay, by, q) - 118 - sin(q * PI) * 96;
      pomme(g, x, y + (w >= 1 ? -26 * abs(sin(t * 6.5)) : 0), 78 * (1 + 0.24 * k), t, chaud, clamp(k * 1.4 - 0.2), w < 1 ? cote(main) * q * TAU : 0.1 * sin(t * 8));
    }
    for (const p of purees) {
      const v = now - p.de;
      g.fillStyle = "#ffe08a", disc(g, p.x, p.y + v * v * 26, p.r, p.r * (1 + min(1.2, v * 0.5))), g.fill();
      g.fillStyle = "rgba(255,255,255,.5)", disc(g, p.x - p.r * 0.3, p.y - p.r * 0.3 + v * v * 26, p.r * 0.25), g.fill();
    }
    J.affiche(g);
    claque(g, mot, CX, 400, now - dit, 170, j.tons.vif);
  });
  j.seuls = true;
  j.temoin = () => ({ main, on, vol: j.temps - vol < VOL, reste: fuse - (j.temps - T) });
  j.ecoute = (i, r) => {
    if (!on || j.temps - vol < VOL) return;
    if (r.r === "lance" && i === main && j.temps - recu > 0.55) {
      main = autre(main);
      vol = j.temps;
      recu = j.temps + VOL;
      dernier = true;
      j.sono.jouer("fouet", { ...son(i), vol: 0.8 });
      void j.attendre(VOL).then(() => j.sono.jouer("tape", son(main)), () => 0);
      ennui();
      montre();
    } else if (r.r === "gant" && r.a === "conteste" && i === main && conteste[i] > 0 && dernier) {
      // "That one was said already!" It goes back where it came from.
      conteste[i]--;
      dernier = false;
      main = autre(i);
      vol = j.temps;
      recu = j.temps + VOL;
      j.sono.jouer("sifflet", { vol: 0.6 });
      mot = "Refusé !";
      dit = j.temps;
      void j.dire(j.une("deja"), "joie", "montre").catch(() => 0);
      montre();
    }
  };
  while (!J.fini) {
    theme = j.tire("patate_mot", PATATES, (x) => j.epice || !x.epice);
    j.joie = [0.4, 0.4];
    conteste = [2, 2];
    boum = -9;
    dernier = false;
    mot = "";
    purees.length = 0;
    j.pendu = j.temps;
    j.sono.jouer("carte");
    j.tous({ t: "mur", mot: PATATES[theme].dit });
    await j.dire(`patate_mot.${theme}`, "fier", "montre");
    on = true;
    T = j.temps;
    fuse = (zappe ? 15 : 11) + random() * 15;
    lancers = 0;
    vol = -9;
    recu = j.temps;
    montre();
    j.sono.jouer("meche", { vol: 0.5 });
    while (j.temps - T < fuse) {
      const k = (j.temps - T) / fuse;
      j.sono.jouer("tic", { rate: 0.9 + k * 0.7, vol: 0.4 + k * 0.6 });
      await j.attendre(min(lerp(0.75, 0.13, k), max(0.02, fuse - (j.temps - T))));
    }
    on = false;
    const perd: Qui = main, x = CX + cote(perd) * 300;
    boum = j.temps;
    j.sono.jouer("kaboum", { vol: 0.8 });
    j.sono.jouer("flac", { apres: 0.15 });
    j.scene.secousse = 1;
    for (let i = 0; i < 26; i++) purees.push({ x: x + cos(i * 2.4) * (40 + random() * 210), y: 470 + sin(i * 2.4) * (40 + random() * 190), r: 12 + random() * 34, de: j.temps });
    j.scene.eclat(x, 460, "#ffe08a", 50, 760), j.scene.eclat(x, 460, "#ff8a2b", 26, 620);
    J.marque(autre(perd));
    j.tous((i) => ({ t: "mur", mot: i === perd ? "Purée…" : "Ouf !" }));
    await j.attendre(1);
    await J.commente(j.une("puree"), "choc");
    await j.attendre(0.5);
    // Whoever has just been covered in it starts again.
    main = perd;
  }
  return J.rend();
}

// --- By the beard ---------------------------------------------------------------------------------------------------
const barbiche = (g: G, x: number, y: number, r: number, tire: number, t: number, color: string) => {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - r * 0.3, y + r * 0.72);
  g.quadraticCurveTo(x, y + r * 0.92, x + r * 0.3, y + r * 0.72);
  g.quadraticCurveTo(x + r * 0.2 + tire * r * 0.4, y + r * 1.2, x + tire * r * 0.75 + 4 * sin(t * 4), y + r * 1.42);
  g.quadraticCurveTo(x - r * 0.2, y + r * 1.18, x - r * 0.3, y + r * 0.72);
  g.fill();
};
export async function barbichette(j: Jeu): Promise<Issue | typeof REFUS> {
  if (!(await demande(j, { t: "oeil", quoi: "visage", dit: "Faites la gueule" }))) return REFUS;
  const J = new Joute(j, 1), v = new Visages(j), tic = battement(j), monte = [0, 0], blagues = shuffle(PITRERIES.filter((x) => j.epice || !x.epice)), tombe = [false, false];
  let garde: Qui[] = [], rit: Qui | -1 = -1, mot = "", dit = -9, titre = "", fin = 0, total = 1, k = 0;
  j.tableau((g) => {
    const dt = tic(), t = j.scene.t, now = j.temps;
    v.pas(dt);
    DEUX.forEach((i) => {
      const s = cote(i), x = CX + s * 262, p = v.presque(i), surveille = garde.includes(i), y = 390 + 5 * sin(t * 2 + i);
      monte[i] = surveille && v.sourit(i) ? monte[i] + dt : max(0, monte[i] - dt * 2);
      if (monte[i] > 0.28 && rit < 0) rit = i;
      if (surveille) rayons(g, x, y, 260, t, CAMP[i], 0.2);
      tete(g, j.nom(i), x, y, 142, { t, joie: rit === i ? 1 : surveille ? lerp(-0.35, 0.8, p) : garde.length ? 1 : 0.2, oeil: -s, rond: false });
      barbiche(g, x, y, 142, -s * 0.8, t, TEINTES[j.nom(i)][1]);
      if (!surveille) return;
      // A jaw that gives way, as an arc.
      g.lineWidth = 17, (g.lineCap = "round");
      for (const [c, q] of [["rgba(255,255,255,.18)", 1], [p > 0.75 ? j.tons.vif : p > 0.4 ? j.tons.or : j.tons.frais, p]] as const) if (q > 0.02) (g.strokeStyle = c), g.beginPath(), g.arc(x, y, 176, PI * 1.12, PI * (1.12 + 0.76 * q)), g.stroke();
      if (!v.vu(i)) pastille(g, "Je ne vous vois plus !", x, y - 218, j.tons.vif, "#fff6e2", 28);
    });
    // Each holds the other's, as the song goes.
    DEUX.forEach((i) => bras(g, CX + cote(i) * 236, 622, CX + cote(autre(i)) * 172, 556 + (i ? 12 : -8) + 5 * sin(t * 4 + i), 0.72, 0.9, CAMP[i], i ? 66 : 20));
    if (titre) write(g, titre, CX, 214, { size: 46, w: 640, rows: 2, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    if (garde.length && rit < 0) {
      const q = clamp((fin - now) / total);
      g.fillStyle = "rgba(0,0,0,.4)", box(g, CX - 260, 700, 520, 24, 12), g.fill();
      g.fillStyle = q < 0.25 ? j.tons.vif : j.tons.or, box(g, CX - 260, 700, max(24, 520 * q), 24, 12), g.fill();
    }
    claque(g, mot, CX, 420, now - dit, 170, j.tons.or);
  });
  j.seuls = true;
  j.ecoute = (i, r) => v.lit(i, r);
  j.temoin = () => ({ garde, rit, tombe });
  j.marcel.humeur = "fier";
  titre = "Pas un sourire…";
  await j.attendre(3);
  const passe = async (qui: Qui[], s: number) => {
    rit = -1;
    monte[0] = monte[1] = 0;
    j.sono.jouer("gong", { vol: 0.6 });
    total = s;
    fin = j.temps + s;
    garde = qui;
    while (rit < 0 && j.temps < fin) {
      const b = blagues[k++ % blagues.length];
      DEUX.forEach((i) => j.change(i, { dit: qui.includes(i) && qui.length < 2 ? "Pas un sourire !" : b.dit }));
      j.sono.jouer("pop", { vol: 0.4 });
      await j.jusqua(() => rit >= 0, min(7, fin - j.temps));
    }
    garde = [];
    if (rit < 0) return;
    const p = rit as Qui;
    tombe[p] = true;
    j.sono.jouer("sifflet");
    j.sono.jouer("claque", { apres: 0.25 });
    mot = "Ça a ri !";
    dit = j.temps;
    j.scene.secousse = 0.4;
    j.signe(p, "non");
  };
  const debut: Qui = random() < 0.5 ? 0 : 1;
  for (const i of [debut, autre(debut)]) {
    titre = `${nomDe(j, autre(i))} fait l’idiot, ${nomDe(j, i)} résiste.`;
    titre = titre[0].toUpperCase() + titre.slice(1);
    j.change(i, { dit: "Pas un sourire !" });
    j.change(autre(i), { dit: "Faites l’idiot !" });
    await j.attendre(2.6);
    // What a face looks like when it is trying: now, not a minute ago.
    v.apprend = false;
    await passe([i], 22);
    await j.attendre(0.5);
    await j.dire(j.une(tombe[i] ? "rigole" : "tient"), tombe[i] ? "joie" : "doute", tombe[i] ? "rit" : undefined);
    v.apprend = true;
    await j.attendre(0.8);
  }
  if (tombe[0] === tombe[1]) {
    tombe[0] = tombe[1] = false;
    titre = "Le premier qui rira…";
    DEUX.forEach((i) => j.change(i, { dit: "Regardez-vous." }));
    await j.dire("face.0", "fier", "montre");
    v.apprend = false;
    await passe([0, 1], 32);
    await j.attendre(0.5);
    if (tombe[0] !== tombe[1]) await j.dire(j.une("rigole"), "joie", "rit");
  }
  if (tombe[0] !== tombe[1]) J.marque(tombe[0] ? 1 : 0);
  await j.attendre(0.8);
  return J.rend();
}
