// Three liars, twenty cards, and a crocodile who believes nobody.
import { carteJeu, crocodile, dent } from "./crocodile";
import type { Place } from "./cartouches";
import { gant } from "./accessoires";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, claque, rayons } from "./joute";
import { maj, son } from "./outils";
import { accuse, DENTS, distribue, doit, flaire, NOMS_CARTES, pose, presse, tapis, vivants, vraie, type Carte } from "./menteurs";
import { back, box, exp, lerp, max, min, pick, random, sin, smooth, write, type G } from "./pinceau";
import { ruban, TETE_X, TETE_Y, type Etat, type Salle } from "./salle";
import type { Maison } from "./tromblon";

const CROC = { x: 800, y: 520, s: 0.92 };
const combien = (n: number, c: Carte) => `${n} ${NOMS_CARTES[c][n > 1 ? 1 : 0]}`;
export async function menteur(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const V = maison.court ? 1 : 2, t = tapis(V, premier), dt = battement(j);
  let bulle: { p: Place; mot: string; de: number; fort?: boolean } | null = null, montre: { de: number; cartes: Carte[] } | null = null, mots = "", motDe = -9, couleur = "#ffe36b", donne = -9, posees = -9;
  /** The beast: how far it has come up, and how wide it yawns. */
  const c = { la: 0, vers: 0, ouvre: 0, baille: 1, dort: 1, colere: 0, doigt: null as null | { p: Place; i: number; de: number; mord: number } };
  const crie = (m: string, col = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = col));
  const etat = (): Etat => ({ vies: t.vies, max: V, tour: c.vers ? (c.doigt?.p ?? -1) : t.tour, main: [null, null, null] });
  // --- The picture -------------------------------------------------------------------------------
  const eventail = (g: G, p: Place, now: number) => {
    const l = t.mains[p], [x, y] = p === 2 ? [800, 634] : [TETE_X[p] + (p ? -30 : 30), 700], h = p === 2 ? 78 : 104;
    l.forEach((k, i) => {
      const q = i - (l.length - 1) / 2, v = back((now - donne) * 2.6 - i * 0.18 - (p === 2 ? 0.15 : p * 0.3));
      if (v > 0) carteJeu(g, k, lerp(800, x + q * h * 0.42, min(1, v)), lerp(720, y + q * q * h * 0.035, min(1, v)), h, q * 0.13, 0, 0);
    });
  };
  const peint = (g: G, u: number) => {
    const d = dt(), now = j.temps, T = j.scene.t, e = etat();
    c.la = lerp(c.la, c.vers, 1 - exp(-d * 6));
    c.ouvre = lerp(c.ouvre, c.baille, 1 - exp(-d * (c.baille ? 5 : 40)));
    c.colere = max(0, c.colere - d * 0.7);
    salle.joueurs(g, e, u);
    salle.table(g);
    salle.poches(g, e);
    ([2, 0, 1] as Place[]).forEach((p) => t.vies[p] && eventail(g, p, now));
    // What one is supposed to put down, on the edge of the light.
    const k = back((now - donne) * 2 - 0.9);
    if (k > 0) {
      g.save(), g.translate(520, 764), g.scale(k, k);
      g.fillStyle = "rgba(20,8,24,.55)", box(g, -56, -40, 246, 80, 40), g.fill();
      carteJeu(g, t.table, 0, 0, 96, -0.08, 1, T);
      write(g, "Table", 108, -13, { size: 24, color: "rgba(255,241,214,.8)" }), write(g, maj(NOMS_CARTES[t.table][1]), 112, 16, { size: 29, w: 146, rows: 1, color: "#ffe9a8" });
      g.restore();
    }
    // The pile, then the last claim on top of it.
    for (let i = 0; i < min(14, t.tas); i++) carteJeu(g, "slip", 800 + 26 * sin(i * 5.3), 786 + 9 * sin(i * 3.1) - i * 1.5, 84, 0.5 * sin(i * 7.7), 0, 0);
    if (t.pose && !montre) t.pose.cartes.forEach((x, i, l) => {
      const v = smooth((now - posees) * 3.4 - i * 0.25), [ox, oy] = t.pose!.qui === 2 ? [800, 600] : [TETE_X[t.pose!.qui], 690];
      carteJeu(g, x, lerp(ox, 800 + (i - (l.length - 1) / 2) * 74, v), lerp(oy, 758, v) - 70 * sin(v * 3.14), 98, 0.1 * (i - (l.length - 1) / 2) + (1 - v) * 3, 0, 0);
    });
    salle.ombre(g);
    if (c.la > 0.01) {
      const y = lerp(1180, CROC.y, c.la), mord = c.doigt && c.doigt.mord > 0 ? now - c.doigt.mord : -1;
      g.fillStyle = `rgba(8,3,12,${0.45 * c.la})`, g.fillRect(-1600, -900, 4800, 2700);
      if (mord >= 0) rayons(g, CROC.x, y, 720, T * 2, "#ff3f63", 0.3);
      crocodile(g, CROC.x + (mord >= 0 && mord < 0.6 ? 16 * sin(mord * 60) : 0), y, CROC.s, { dents: t.dents, ouvre: c.ouvre, dort: c.dort, t: T, colere: c.colere });
      if (c.doigt) {
        const { p, i, de } = c.doigt, [dx, dy] = dent(i, DENTS), v = smooth((now - de) * 2.6), mord_ = mord >= 0, s = p === 1 ? 1 : -1;
        const gx = lerp(CROC.x + s * 700, CROC.x + dx * CROC.s, v), gy = lerp(y + 60, y + (dy - 64) * CROC.s, v) + (mord_ ? 14 * sin(mord * 50) * max(0, 1 - mord) : 0);
        g.save(), g.translate(gx + (p === 1 ? 34 : -34), gy - 20), gant(g, 0, 0, 0.9, p === 1 ? 2.75 : 0.4, 0.75, p === 2 ? "#f2638a" : ["#c2265e", "#1c6fa0"][p], 420), g.restore();
      }
    }
    if (montre) {
      const n = montre.cartes.length;
      g.fillStyle = `rgba(8,3,12,${0.62 * smooth((now - montre.de) * 3)})`, g.fillRect(-1600, -900, 4800, 2700);
      montre.cartes.forEach((x, i) => {
        const v = now - montre!.de - 0.5 - i * 0.75, f = smooth(v * 3), ok = vraie(t, x), px = 800 + (i - (n - 1) / 2) * 236, q = min(1, back((now - montre!.de) * 3));
        if (f >= 1) rayons(g, px, 440, 190, T, ok ? "#2ec4a6" : "#ff3f63", 0.35);
        carteJeu(g, x, px, lerp(758, 440, q), lerp(98, 296, q), 0.03 * sin(T * 2 + i), f, T);
        if (f >= 1) write(g, ok ? "Vrai" : "Faux", px, 628, { size: 58 * back((v - 0.33) * 4), color: ok ? "#7be0a6" : "#ff5d8f", shade: "rgba(0,0,0,.6)" });
      });
    } else if (bulle && !c.vers) {
      const { p, mot, de, fort } = bulle, v = back((now - de) * 3.4), x = p === 2 ? 1060 : TETE_X[p] + (p ? -236 : 236), y = p === 2 ? 226 : TETE_Y[p] - 104;
      if (now - de < 6) ruban(g, mot, x, y + 5 * sin(T * 4), v > 0 ? now - de : 0, fort ? 72 : 46, fort ? "#ff3f63" : "#fff6e2", fort ? "#fff6e2" : "#1d0a22");
    }
    salle.verre(g, u);
    claque(g, mots, 800, 250, now - motDe, 150, couleur);
  };
  // --- The telephones ------------------------------------------------------------------------------
  const vue = (i: Qui) => {
    const vit = t.vies[i] > 0, tour = t.tour === i && vit;
    return {
      t: "menteur" as const, tour, qui: t.tour === 2 ? "Marcel" : tour ? "" : salle.nom(t.tour), table: t.table, main: [...t.mains[i]], vies: t.vies[i], max: V, doit: tour && doit(t),
      dernier: t.pose ? { qui: t.pose.qui === i ? "Vous" : maj(salle.nom(t.pose.qui)), n: t.pose.cartes.length, moi: t.pose.qui === i } : null,
      // The dead see through cards.
      ...(vit || !t.pose ? {} : { vu: [...t.pose.cartes] }),
    };
  };
  const envoie = (neuf = false) => DEUX.forEach((i) => (neuf ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.tableau(peint);
  j.seuls = true;
  let action: { a: "accuse"; de: Place } | { a: "pose"; c: number[] } | null = null, choix = -1, doigtDe: Qui | -1 = -1;
  j.temoin = () => ({ jeu: "menteur", t, croc: c.vers, doigtDe });
  j.ecoute = (i, r) => {
    if (r.r === "dent" && doigtDe === i && choix < 0 && t.dents[r.i] === false) choix = r.i;
    if (r.r !== "menteur" || action || !t.vies[i] || t.tour !== i) return;
    if (r.a === "accuse" && accuse(t, i)) action = { a: "accuse", de: i };
    if (r.a === "pose" && Array.isArray(r.c) && !doit(t)) action = { a: "pose", c: r.c.slice(0, 3) };
  };
  while (vivants(t).length > 1) {
    // --- Five cards each -----------------------------------------------------------------------------
    distribue(t);
    donne = j.temps;
    bulle = null;
    for (let i = 0; i < 12; i++) j.sono.jouer("carte", { apres: i * 0.07, vol: 0.5, rate: 0.95 + 0.02 * (i % 5) });
    DEUX.forEach((i) => j.montre(i, t.vies[i] ? { t: "mur", mot: "Cinq cartes…" } : { t: "mur", mot: "Fantôme" }));
    await j.dire(`table_${t.table}.0`, "fier", "montre");
    // From here on, a finger may be quicker than Marcel's tongue.
    action = null;
    envoie(true);
    let duel: { ment: boolean; perd: Place; n: number } | null = null;
    while (!duel) {
      const p = t.tour;
      if (p === 2) {
        await j.attendre(1.1 + random());
        const idee = flaire(t, 2, j.niveau);
        action = idee.a === "accuse" ? { a: "accuse", de: 2 } : idee;
        if (idee.a === "accuse" && random() < 0.6) await j.dire(j.une("hesite"), "doute");
      } else {
        j.compte(50);
        await j.jusqua(() => !!action, 50);
        j.compte(null);
      }
      const fait = (action as { a: "accuse"; de: Place } | { a: "pose"; c: number[] } | null) ?? (doit(t) || (t.pose && random() < 0.5) ? { a: "accuse" as const, de: p } : { a: "pose" as const, c: [0] });
      if (fait.a === "accuse") {
        duel = accuse(t, p);
        bulle = { p, mot: "Menteur !", de: j.temps, fort: true };
        j.sono.jouer("claque");
        salle.secoue(1);
        if (p === 2) await j.dire(j.une("accuse"), "choc", "montre");
        else j.sono.jouer("gong", { vol: 0.6 }), await j.attendre(1.1);
        break;
      }
      action = null;
      if (!pose(t, fait.c)) {
        envoie();
        continue;
      }
      const n = t.pose!.cartes.length;
      posees = j.temps;
      bulle = { p, mot: `${combien(n, t.table)} !`, de: j.temps };
      for (let i = 0; i < n; i++) j.sono.jouer("carte", { apres: i * 0.08, ...(p < 2 ? son(p as Qui) : {}) });
      if (p < 2) j.joie[p as Qui] = 0.7;
      envoie();
      if (p === 2) await j.dire(`pose.${n - 1}`, random() < 0.5 ? "fier" : "tendre");
      else await j.attendre(0.7);
    }
    // --- Was it true? ----------------------------------------------------------------------------------
    const { ment, perd, n } = duel!, cartes = t.pose!.cartes;
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: "Voyons ça…" }));
    j.sono.jouer("roule", { vol: 0.7 });
    montre = { de: j.temps, cartes };
    bulle = null;
    for (let i = 0; i < n; i++) {
      await j.attendre(i ? 0.75 : 0.85);
      j.sono.jouer(vraie(t, cartes[i]) ? "bon" : "faux", { vol: 0.7, rate: 1 + i * 0.08 });
    }
    await j.attendre(0.5);
    crie(ment ? "Mensonge !" : "C’était vrai !", ment ? "#ff5d8f" : "#7be0a6");
    DEUX.forEach((i) => t.vies[i] && (j.joie[i] = perd === i ? -0.9 : 0.8));
    j.marcel.humeur = perd === 2 ? "choc" : "joie";
    if (!ment && cartes.includes("joker") && random() < 0.5) await j.dire("joker.0", "fier", "montre");
    else await j.dire(j.une(ment ? "mensonge" : "verite"), perd === 2 ? "choc" : "joie", "montre");
    montre = null;
    t.pose = null;
    t.tas = 0;
    // --- The crocodile -----------------------------------------------------------------------------------
    c.vers = 1, (c.baille = 1), (c.dort = 1), (c.doigt = null);
    t.mains = [[], [], []];
    j.sono.jouer("grogne", { vol: 0.7 });
    bulle = null;
    j.montre(0, { t: "mur", mot: perd === 0 ? "À vous…" : "Regardez bien" }), j.montre(1, { t: "mur", mot: perd === 1 ? "À vous…" : "Regardez bien" });
    await j.attendre(0.9);
    let mordu = false;
    for (let k = 0; k < n && !mordu; k++) {
      const libres = t.dents.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0);
      choix = -1;
      if (perd === 2) {
        await j.attendre(0.8);
        choix = pick(libres);
      } else {
        doigtDe = perd as Qui;
        j.montre(perd as Qui, { t: "croco", dents: [...t.dents], n: n - k });
        j.compte(25);
        await j.jusqua(() => choix >= 0, 25);
        j.compte(null);
        doigtDe = -1;
        if (choix < 0) choix = pick(libres);
        j.montre(perd as Qui, { t: "mur", mot: "Doucement…" });
      }
      const i = choix;
      c.doigt = { p: perd, i, de: j.temps, mord: -9 };
      for (let b = 0; b < 3; b++) j.sono.jouer("coeur", { apres: b * 0.42, vol: 0.55 + b * 0.15 });
      await j.attendre(1.35);
      const avant = [...t.dents];
      mordu = !!presse(t, i, perd);
      if (mordu) {
        // Its own teeth again, once it has let go.
        const neuf = { dents: t.dents, mauvaise: t.mauvaise };
        t.dents = avant;
        c.doigt.mord = j.temps, (c.baille = 0), (c.dort = 0), (c.colere = 1);
        j.sono.jouer("machoire"), j.sono.jouer("grogne", { apres: 0.1 });
        salle.secoue(2);
        j.scene.secousse = 1;
        j.scene.eclat(CROC.x + dent(i, DENTS)[0], CROC.y + 60, "#ffe36b", 30, 520);
        crie("Clac !", "#ff5d8f");
        if (perd < 2) j.signe(perd as Qui, "non"), (j.joie[perd as Qui] = -1);
        await j.attendre(0.6);
        await j.dire(j.une(perd === 2 ? "menteur_marcel" : "croque"), perd === 2 ? "choc" : "joie", perd === 2 ? "secoue" : "rit");
        c.baille = 1;
        c.doigt = null;
        await j.attendre(0.35);
        c.vers = 0;
        await j.attendre(0.4);
        Object.assign(t, neuf);
        const sorti = !t.vies[perd];
        if (perd === 2) await maison.marcel(2);
        else await maison.sert(perd as Qui, 2, sorti);
        if (sorti && vivants(t).length > 1 && perd < 2) await j.dire("fantome.0", "tendre", "salue");
      } else {
        j.sono.jouer("dent");
        c.dort = 0.75 + 0.25 * random();
        if (random() < 0.7) await j.dire(j.une("dent"), "tendre");
        else await j.attendre(0.5);
        c.doigt = null;
        await j.attendre(0.25);
      }
    }
    c.vers = 0;
    c.doigt = null;
    // Whoever was wrong starts again; or the next one, if there is nobody left to do it.
    t.tour = t.vies[perd] ? perd : vivants(t)[0];
    j.joie = [t.vies[0] ? 0.3 : -1, t.vies[1] ? 0.3 : -1];
    j.marcel.humeur = "calme";
    await j.attendre(0.5);
  }
  j.ecoute = null;
  await j.dire("menteur_perdu.0", "joie", "applaudit");
  return vivants(t)[0];
}
