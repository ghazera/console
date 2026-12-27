// Two trolleys, two grandmothers, six places, and one button that never does the same thing.
import { chariot, decor, LANE, truc } from "./caddie-dessin";
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque } from "./joute";
import { appuie, avance, depart, LONG, ouEst, TERRAINS, trace, type Coureur, type Fait } from "./piste";
import { autre, maj, nomDe, son, type Manche } from "./outils";
import { abs, back, box, clamp, random, smooth, write } from "./pinceau";
import type { Son } from "./sono";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { pave } from "./traits";

const BRUIT: Record<Fait, [Son, number]> = { chute: ["fracas", 0.9], saute: ["ressort", 0.35], pose: ["atterrit", 0.35], pirouette: ["patin", 0.6], bosse: ["bond", 0.6], bouquet: ["etoiles", 0.6], pousse: ["pose", 0.4], change: ["glisse", 0.5] };
export const caddie: Manche["joue"] = async (j) => {
  const c = trace(), but = c.lieux.length * LONG, q: [Coureur, Coureur] = [depart(), depart()], lu = [0, 0], entre: [number, number] = [-9, -9], pas = battement(j), notes: { i: Qui; n: number; de: number }[] = [];
  let annonce = true, parti = 0, roi: Qui | -1 = -1, fini = 0, tete0: Qui | -1 = -1, dit = -9;
  const crie = (o: Occasion, force = false) => {
    if (!force && (j.sono.parole || j.temps - dit < 2.4)) return;
    dit = j.temps, void j.dire(j.une(o)).catch(() => 0);
  };
  const vue = (i: Qui) => {
    const T = TERRAINS[c.lieux[lu[i]]];
    j.change(i, { t: "touches", dit: T.nom, l: [[T.mot, T.c]] });
  };
  const sonne = (i: Qui, f: Fait) => {
    const [n, vol] = BRUIT[f];
    j.sono.jouer(n, { vol, ...son(i) });
    if (f === "chute") j.joie[i] = -0.9, j.signe(i, "non"), (j.scene.secousse = 0.5), crie(q[i].gateau && random() < 0.5 ? "mamie_gateau" : "mamie_chute");
    if (f === "bouquet") crie("mamie_bouquet", true);
    if (f === "pirouette") notes.push({ i, n: q[i].elan > j.temps - 0.1 ? 9.5 : 6, de: j.temps });
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    if (parti && !fini) for (const i of DEUX) {
      const avant = lu[i];
      for (const f of avance(c, q[i], dt, t, q[autre(i)].x - q[i].x)) {
        if (f !== "change") { sonne(i, f); continue; }
        lu[i] = ouEst(c, q[i].x), (entre[i] = t);
        if (lu[i] === avant) continue;
        vue(i);
        // The first to arrive brings the music along.
        if (lu[i] > lu[autre(i)]) j.sono.musique(TERRAINS[c.lieux[lu[i]]].musique), j.sono.jouer("revele", { vol: 0.4 }), crie(`mamie_${c.lieux[lu[i]]}` as Occasion, true);
      }
      if (q[i].x >= but && roi < 0) (roi = i), (fini = t);
    }
    const devant: Qui = q[0].x >= q[1].x ? 0 : 1;
    if (parti && !fini && tete0 !== devant && abs(q[0].x - q[1].x) > 120) (tete0 >= 0 && crie("mamie_double")), (tete0 = devant), (j.joie[devant] = 0.9), (j.joie[autre(devant)] = -0.4);
    for (const i of DEUX) {
      const me = q[i], y0 = i ? 900 - LANE : 0, sol = LANE - 74, l = c.lieux[ouEst(c, me.x)], cam = me.x;
      g.save(), g.beginPath(), g.rect(0, y0, 1600, LANE), g.clip(), g.translate(0, y0);
      if (l === "pente") g.translate(800, sol), g.rotate(0.07), g.scale(1.1, 1.1), g.translate(-800, -sol);
      decor(g, l, cam, sol, t);
      const X = 470;
      c.trucs.forEach((o, n) => {
        const x = o.x - cam + X;
        if (x > -200 && x < 1800 && c.lieux[ouEst(c, o.x)] === l) truc(g, o.k, x, sol, t, me.touche.has(n) && o.k !== "bosse" && o.k !== "trou" && o.k !== "cratere" && o.k !== "flaque" ? t - me.touche.get(n)! : -1);
      });
      const seuil = (ouEst(c, me.x) + 1) * LONG - cam + X;
      if (seuil < 1800) {
        // A way out: what is behind it is another world.
        const n = ouEst(c, me.x) + 1, T = n < c.lieux.length ? TERRAINS[c.lieux[n]] : null;
        pave(g, "rgba(0,0,0,.35)", seuil + 8, 40, 330, sol - 30, 20), pave(g, T?.c ?? "#fff6e2", seuil, 30, 330, sol - 30, 20), pave(g, "#1d0a22", seuil + 22, 104, 286, sol - 104, 14);
        // Seen from here already.
        if (T) g.save(), g.beginPath(), g.rect(seuil + 26, 108, 278, sol - 108), g.clip(), decor(g, c.lieux[n], n * LONG + (n * 700) % 400, sol, t), (g.fillStyle = "rgba(29,10,34,.18)"), g.fillRect(seuil, 100, 330, sol), g.restore();
        write(g, T?.nom ?? "Caisse 4", seuil + 165, 70, { size: 38, w: 300, rows: 1, color: "#1d0a22" });
      }
      const roule = me.y > 0 ? clamp(me.y / 160) : 0;
      chariot(g, X, sol - me.y, { id: j.nom(i), t, rot: me.rot, vole: roule, gateau: me.gateau, bouquet: me.bouquet, prout: l === "lune" && me.tient && !!parti, bouche: j.invite, v: me.v, c: CAMP[i], chute: t - me.chute });
      if (t - me.elan < 1.1) for (let k = 0; k < 7; k++) g.fillStyle = "rgba(255,255,255,.65)", g.fillRect(((k * 337 - t * 2600) % 1800 + 1800) % 1800 - 100, 60 + k * 44, 190, 5);
      notes.filter((n) => n.i === i && t - n.de < 1.3).forEach((n) => {
        const k = back((t - n.de) * 4);
        for (let z = 0; z < 3; z++) pave(g, "#fffaf0", 640 + z * 118, 196 - 60 * k, 100, 92, 12), write(g, String(n.n - z * 0.5).replace(".", ","), 690 + z * 118, 242 - 60 * k, { size: 52, color: "#b3122f" });
      });
      if (parti) claque(g, `${TERRAINS[l].mot} !`, 900, 150, t - entre[i], 104, "#fff6e2", -0.04, 1.1);
      g.restore();
    }
    // Between the two, how far they are.
    g.fillStyle = "#1d0a22", g.fillRect(0, LANE, 1600, 900 - 2 * LANE);
    pave(g, "#1d0a22", 330, 428, 940, 44, 22);
    c.lieux.forEach((l, n) => (g.globalAlpha = 0.9, pave(g, TERRAINS[l].c, 352 + n * 150, 441, 144, 18, 9), (g.globalAlpha = 1)));
    for (const i of shuffleStable(devant)) tete(g, j.nom(i), 352 + 896 * clamp(q[i].x / but), 450, 33, { t, joie: j.joie[i] });
    if (annonce) {
      const k = smooth(u * 3);
      if (k > 0) g.globalAlpha = k, write(g, `${maj(nomDe(j, 0))}  contre  ${nomDe(j, 1)}`, 800, 330, { size: 74, w: 1400, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.7)" }), (g.globalAlpha = 1);
    }
    if (fini) {
      const v = t - fini;
      g.fillStyle = `rgba(20,6,26,${0.55 * smooth(v * 2)})`, box(g, 0, 0, 1600, 900, 0), g.fill();
      write(g, `${maj(nomDe(j, roi as Qui))} passe en caisse !`, 800, 440, { size: 108 * back(v * 2.4), w: 1500, rows: 2, color: CAMP[roi as Qui], shade: "rgba(0,0,0,.7)" });
    }
  });
  j.seuls = true, j.montreTetes = true;
  j.temoin = () => ({ jeu: "caddie", c, q, parti: !!parti, fini: !!fini, lieu: lu.map((n) => c.lieux[n]) });
  j.tous({ t: "touches", dit: TERRAINS.rayon.nom, l: [[TERRAINS.rayon.mot, TERRAINS.rayon.c]] });
  j.sono.jouer("caddie", { vol: 0.5 });
  await j.dire(j.une("mamie_depart"));
  annonce = false;
  for (const n of [3, 2, 1]) j.sono.jouer("bip", { rate: 0.8 }), (j.tampon = { mot: String(n), color: "#ffcf3f", de: j.temps }), await j.attendre(0.62);
  j.sono.jouer("sifflet", { vol: 0.6 }), (j.tampon = { mot: "Partez !", color: "#2ec4a6", de: j.temps }), (parti = j.temps);
  j.ecoute = (i, r) => {
    if (r.r !== "touche" || r.i !== 0) return;
    const f = appuie(c, q[i], r.b === true, j.temps);
    if (f) sonne(i, f);
  };
  await j.jusqua(() => !!fini, 150);
  j.ecoute = null;
  if (!fini) (roi = q[0].x >= q[1].x ? 0 : 1), (fini = j.temps);
  const r = roi as Qui;
  j.joie[r] = 1, (j.joie[autre(r)] = -0.9), j.sono.jouer("caisse"), j.sono.jouer("gagne", { apres: 0.3, vol: 0.7 }), j.scene.fete(800, 300, 90);
  j.tous((i) => ({ t: "mur", mot: i === r ? "Première en caisse !" : "Elle boude." }));
  await j.attendre(0.9);
  await j.dire(j.une("mamie_gagne"));
  await j.dire(j.une("caddie_caisse"), "joie", "rit");
  const ecart = abs(q[0].x - q[1].x);
  return { ok: true, duel: r, note: clamp(0.55 + ecart / 6000) };
};
/** Whoever is ahead is drawn last. */
const shuffleStable = (devant: Qui): Qui[] => [autre(devant), devant];
