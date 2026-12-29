// One blunderbuss, three chairs. Cream or wind: whoever still has a face at the end has won.
import { cartouche, NOMS_OUTILS, outil, pouet, tarte, tromblon as arme } from "./arsenal";
import { charge, cibles, compte, debout, dresse, NIVEAUX, pense, sert, suivant, tire, utilise, VISE, type Coup, type Outil, type Place } from "./cartouches";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, claque, rayons } from "./joute";
import { son } from "./outils";
import { atan2, back, clamp, cos, exp, lerp, max, min, PI, pick, random, sin, smooth, type G } from "./pinceau";
import { ruban, type Salle } from "./salle";

const INK = "#1d0a22", s_ = (n: number) => (n > 1 ? "s" : "");
/** Where the hand holds it, for each seat; and where it sleeps. */
const TIENT = [[470, 596], [1130, 596], [800, 560]] as const, REPOS = [800, 768] as const;
export interface Maison {
  /** One of you has been hit: so many sips, or not. Resolves once it is done. */
  sert: (i: Qui, n: number, sorti: boolean) => Promise<void>;
  marcel: (n: number) => Promise<void>;
  /** Both of you, together. */
  tous: (n: number) => Promise<void>;
  /** Whether something may be offered now: a puff needs time. */
  libre: () => boolean;
  /** So many sips, or puffs, whatever the hour. */
  donne: (i: Qui, n: number) => Promise<void>;
  /** Others are watching: one heart less each. */
  court?: true;
}
export async function tromblon(j: Jeu, salle: Salle, niveau: number, premier: Place, maison: Maison): Promise<Place> {
  const niv = NIVEAUX[min(niveau, 2)], t = dresse(maison.court ? 1 : niv.vies, premier), dt = battement(j);
  let vise: Place | -1 = -1, tient: Place | -1 = -1, charges = 0, mots = "", motDe = -9, haut = 330, dit = "", ditDe = -9;
  /** The weapon, as it moves. */
  const a = { x: REPOS[0] as number, y: REPOS[1] as number, t: -0.12, k: 1, gros: 0, ouvre: 0, recul: 0 };
  /** What is flying: from where, to where, since when. */
  let tir: { de: [number, number]; vers: [number, number]; coup: Coup; quand: number; angle: number } | null = null, etale: { l: Coup[]; de: number; sort: number } | null = null, objet: { k: Outil; p: Place; de: number; vu?: Coup; rang?: number } | null = null, ejecte: { c: Coup; de: number } | null = null, tension = 0;
  const pointe = (p: Place): [number, number] => {
    const { x, y } = salle.tete(p);
    return [x, y + 10];
  };
  const etat = () => ({ vies: t.vies, max: t.max, outils: t.outils, lie: t.lie, tour: tient, main: ([0, 1, 2] as Place[]).map((p) => (tient === p ? ([a.x, a.y + 6] as [number, number]) : null)) });
  const peint = (g: G, u: number) => {
    const d = dt(), now = j.temps, T = j.scene.t, e = etat(), [hx, hy] = tient === -1 ? REPOS : TIENT[tient as Place], tremble = tension * 5;
    let but = tient < 0 ? -0.12 : tient === 0 ? -0.5 : tient === 1 ? PI + 0.5 : -PI / 2 - 0.35;
    if (vise >= 0) {
      const [x, y] = pointe(vise as Place);
      // On oneself: the weapon goes the long way round.
      but = atan2(y - hy, x - hx);
    }
    const k = 1 - exp(-d * 9);
    let da = but - a.t;
    while (da > PI) da -= PI * 2;
    while (da < -PI) da += PI * 2;
    // Pointed at oneself, it is held at arm's length.
    const soi = vise >= 0 && vise === tient, lx = soi ? (tient === 2 ? 40 : tient ? -90 : 90) : 0, ly = soi ? 44 : 0;
    a.t += da * k, (a.x = lerp(a.x, hx + lx, k)), (a.y = lerp(a.y, hy + ly, k)), (a.gros = lerp(a.gros, t.double ? 1 : 0, 1 - exp(-d * 12)));
    a.recul = max(0, a.recul - d * 3.4), (a.ouvre = lerp(a.ouvre, etale || ejecte ? 1 : 0, 1 - exp(-d * 12))), (a.k = lerp(a.k, tient < 0 ? 0.92 : 0.98, k));
    salle.joueurs(g, e, u);
    salle.table(g);
    // What has already left, on the felt: whoever counts knows.
    t.parties.forEach((c, i) => cartouche(g, c, 1010 + i * 42, 806 - 4 * sin(i * 5), 23, 0.12 * sin(i * 7) + 0.05, true));
    // And how many have not, yet.
    if (!etale) t.file.forEach((_, i) => cartouche(g, null, 590 - i * 42, 806 + 4 * sin(i * 5), 23, 0.08 * sin(i * 9 + 1)));
    salle.poches(g, e);
    salle.bras(g, e, d);
    const r = a.recul * 60;
    arme(g, a.x - cos(a.t) * r + tremble * sin(T * 61), a.y - sin(a.t) * r + tremble * cos(T * 53), a.k, a.t + a.recul * 0.25 * (cos(a.t) < 0 ? 1 : -1), a);
    if (tir) {
      const q = (now - tir.quand) / 0.13;
      if (tir.coup === "tarte" && q < 1) tarte(g, lerp(tir.de[0], tir.vers[0], q), lerp(tir.de[1], tir.vers[1], q) - 40 * sin(q * PI), 56, tir.angle + q * 6);
      if (tir.coup === "prout") pouet(g, tir.de[0], tir.de[1], tir.angle, now - tir.quand, T);
      const f = now - tir.quand;
      if (f < 0.16) rayons(g, tir.de[0], tir.de[1], 190 * (1 - f / 0.2), T * 9, tir.coup === "tarte" ? "#ffe36b" : "#cdf07a", 0.9);
    }
    if (ejecte) {
      const q = now - ejecte.de;
      if (q < 1.5) cartouche(g, ejecte.c, a.x + q * 150, a.y - 60 - 520 * q + 460 * q * q, 48, q * 11);
      else ejecte = null;
    }
    salle.ombre(g);
    if (etale) {
      const n = etale.l.length, [ta, pr] = compte(etale.l), v = now - etale.de, w = etale.sort > 0 ? now - etale.sort : -1;
      etale.l.forEach((c, i) => {
        const e = back(v * 2.4 - i * 0.2), into = w < 0 ? 0 : smooth(w * 3.2 - i * 0.35), x = lerp(800 + (i - (n - 1) / 2) * 104, a.x + 30, into), y = lerp(470, a.y - 10, into) - 120 * sin(into * PI);
        if (e > 0 && into < 1) cartouche(g, w > 0 ? null : c, x, y - (1 - min(1, e)) * 160, lerp(74, 26, into) * max(0.01, min(1.08, e)), 0.05 * sin(T * 3 + i) + into * 5);
      });
      const q = back(v * 2.4 - n * 0.2) * (w < 0 ? 1 : max(0, 1 - w * 4));
      if (q > 0) {
        g.save(), g.translate(800, 612), g.scale(q, q);
        ruban(g, `${ta} tarte${s_(ta)}`, -170, 0, 9, 54, "#ff3f63", "#fff6e2"), ruban(g, `${pr} prout${s_(pr)}`, 170, 0, 9, 54, "#86c53d", INK);
        g.restore();
      }
    }
    if (objet) {
      const v = now - objet.de, q = min(1, back(v * 3)) * (1 - smooth((v - 1.9) * 4)), [x, y] = objet.p === 2 ? [800, 420] : [objet.p ? 1130 : 470, 380];
      if (q > 0) {
        g.save(), g.translate(x, y), g.scale(q, q);
        rayons(g, 0, 0, 190, T, "#ffe9a8", 0.22);
        outil(g, objet.k, 0, 0, 92 + 4 * sin(T * 8), T, j.mode === "nuage");
        ruban(g, NOMS_OUTILS[objet.k][1], 0, 132, v, 34);
        g.restore();
      }
    }
    if (tension > 0.05) g.fillStyle = `rgba(8,3,12,${0.4 * tension})`, g.fillRect(-1600, -900, 4800, 2700);
    if (dit && !etale && !objet && now - ditDe < 2.6) ruban(g, dit, 800, 742, now - ditDe, 40);
    salle.verre(g, u);
    claque(g, mots, 800, haut, now - motDe, 150, "#ffe36b");
  };
  const crie = (m: string) => ((mots = m), (motDe = j.temps)), annonce = (m: string) => ((dit = m), (ditDe = j.temps));
  // --- The telephones -----------------------------------------------------------------------------
  let vues = 0;
  const vue = (i: Qui) => {
    const mort = !t.vies[i], tour = t.tour === i && !mort, sait = t.sait[i];
    return {
      t: "tromblon" as const, tour, qui: t.tour === 2 ? "Marcel" : t.tour === i ? "" : salle.nom(t.tour), vies: t.vies[i], max: t.max,
      outils: t.outils[i].map((k) => ({ k, bon: tour && sert(t, i, k), ...(VISE.includes(k) ? { sur: cibles(t, i, k) } : {}) })),
      cibles: tour ? [i, ...debout(t).filter((p) => p !== i)].map((p) => ({ p, tete: p === 2 ? null : j.nom(p as Qui) })) : [],
      // From the other side, one sees what comes next.
      vise: tour ? vise : -1, file: t.file.map((c, k) => (mort && !k ? c : sait[k])), double: t.double,
    };
  };
  const montre = (neuf = false) => {
    if (neuf || !vues++) DEUX.forEach((i) => j.montre(i, vue(i)));
    else DEUX.forEach((i) => j.change(i, vue(i)));
  };
  // --- Loading it ---------------------------------------------------------------------------------
  const recharge = async () => {
    tient = vise = -1;
    dit = "";
    salle.approche(null);
    const l = charges ? niv.outils : niveau ? niv.outils : 0;
    charge(t, l);
    if (l) j.sono.jouer("carte", { vol: 0.8 });
    // Shown sorted: the order is nobody's business.
    etale = { l: [...t.file].sort((x, y) => (x < y ? 1 : -1)), de: j.temps, sort: -1 };
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: "Comptez les cartouches" }));
    t.file.forEach((_, i) => j.sono.jouer("pose", { apres: 0.12 + i * 0.09, rate: 0.9 + i * 0.05, vol: 0.8 }));
    if (charges === 1 && !niveau) void j.dire("tromblon_objets.1", "fier", "montre").catch(() => 0);
    else void j.dire(j.une("charge"), "fier", "montre").catch(() => 0);
    await j.attendre(2.6 + t.file.length * 0.16);
    etale.sort = j.temps;
    t.file.forEach((_, i) => j.sono.jouer("cartouche", { apres: 0.2 + i * 0.11, rate: 0.94 + 0.02 * i }));
    await j.attendre(0.6 + t.file.length * 0.11);
    etale = null;
    j.sono.jouer("culasse");
    salle.secoue(0.3);
    await j.attendre(0.35);
    charges++;
  };
  // --- One shot -----------------------------------------------------------------------------------
  const feu = async (cible: Place) => {
    const de = t.tour, soi = cible === de;
    vise = cible;
    dit = "";
    haut = cible === 2 ? 520 : 300;
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: cible === i ? (soi ? "Fermez les yeux…" : "C’est pour vous…") : "Chut…" }));
    j.sono.jouer("chien");
    salle.approche(cible, 1.34);
    const attente = t.file.length < 2 && random() < 0.5 ? 0.9 : 1.1 + random() * 1.5;
    // Nobody breathes.
    for (let i = 0; i < 5; i++) j.sono.jouer("coeur", { apres: (i * attente) / 5, vol: 0.45 + i * 0.12, rate: 1 + i * 0.05 });
    const depart = j.temps;
    if (cible === 2) j.marcel.humeur = "choc";
    else j.joie[cible as Qui] = -0.5;
    await j.jusqua(() => ((tension = clamp((j.temps - depart) / attente)), false), attente);
    const fort = t.double, r = tire(t, cible), [vx, vy] = pointe(cible), l = (fort ? 290 : 205) * a.k;
    tension = 0;
    tir = { de: [a.x + cos(a.t) * l, a.y + sin(a.t) * l], vers: [vx, vy], coup: r.coup, quand: j.temps, angle: a.t };
    a.recul = r.coup === "tarte" ? 1 : 0.35;
    if (r.coup === "tarte") {
      j.sono.jouer("tromblon", { rate: fort ? 0.82 : 1 });
      await j.attendre(0.12);
      j.sono.jouer("splatch", { rate: fort ? 0.85 : 0.95 + random() * 0.1 });
      salle.recu[cible] = j.temps;
      salle.fort[cible] = r.degats > 1;
      salle.secoue(r.degats > 1 ? 2.2 : 1.3);
      j.scene.secousse = r.degats > 1 ? 1 : 0.7;
      j.scene.eclat(vx, vy, "#fff6e2", fort ? 46 : 28, 620);
      crie(r.degats > 1 ? "Double tarte !" : "Tarte !");
      if (cible < 2) (j.joie[cible as Qui] = -1), j.signe(cible as Qui, "non");
      else j.marcel.fait("secoue"), (j.marcel.humeur = "choc");
      DEUX.forEach((i) => i !== cible && t.vies[i] && (j.joie[i] = 0.9));
    } else {
      j.sono.jouer("chien", { rate: 1.4, vol: 0.6 });
      j.sono.jouer(pick(["pet_trompette", "pet_question", "pet_timide", "pet_canard", "pet_tuba"] as const), { rate: fort ? 0.8 : 1 });
      salle.secoue(0.5);
      crie("Prout !");
      if (cible < 2) j.joie[cible as Qui] = soi ? 1 : 0.6;
      else j.marcel.humeur = "joie";
    }
    await j.attendre(0.75);
    const id = r.coup === "prout" ? (soi ? "prout_soi" : "prout_autre") : r.degats > 1 ? "tarte_double" : cible === 2 ? "tarte_marcel" : soi ? "tarte_soi" : de < 2 && random() < 0.75 ? "traitre" : "tarte";
    if (r.sorti || random() < (r.coup === "prout" ? 0.55 : 0.8)) await j.dire(j.une(r.sorti && cible < 2 ? "sorti" : id), r.coup === "prout" && soi ? "joie" : cible === 2 ? "choc" : "joie", cible === 2 ? "secoue" : "montre");
    salle.approche(null);
    if (r.degats) {
      if (cible === 2) await maison.marcel(r.degats);
      else await maison.sert(cible as Qui, r.degats, r.sorti);
      if (r.sorti && cible < 2 && debout(t).length > 1) await j.dire("fantome.0", "tendre", "salue");
    }
    j.joie = [t.vies[0] ? 0.2 : -1, t.vies[1] ? 0.2 : -1];
    j.marcel.humeur = "calme";
    vise = -1;
    if (debout(t).length > 1 && !r.rejoue) {
      tient = -1;
      for (const p of suivant(t)) {
        annonce(p === 2 ? "Marcel passe son tour" : `${salle.nom(p)} : on passe son tour`.replace(/^./, (c) => c.toUpperCase()));
        j.sono.jouer("faux", { vol: 0.5 });
        await j.attendre(1.5);
      }
    }
    vues = 0;
  };
  const sort = async (k: Outil, sur: Place | null) => {
    const p = t.tour, e = utilise(t, p, k, sur);
    if (!e) return;
    objet = { k, p, de: j.temps };
    j.sono.jouer("carte");
    j.sono.jouer(({ loupe: "bip", biere: "gorgee", entonnoir: "levier", menottes: "culasse", camembert: "croque", telephone: "sonnerie", main: "glisse", spatule: "bond" } as const)[k], { apres: 0.18, vol: 0.8 });
    if (e.ejecte) ejecte = { c: e.ejecte, de: j.temps + 0.25 }, j.sono.jouer("piece", { apres: 1.1, rate: 0.7, vol: 0.6 });
    montre();
    if (p === 2) await j.dire(j.une(`objet_${k}`), k === "loupe" ? "doute" : "fier");
    await j.attendre(p === 2 ? 0.7 : k === "biere" ? 1.5 : 1);
    objet = null;
    montre();
  };
  // --- The game -----------------------------------------------------------------------------------
  j.tableau(peint);
  j.seuls = true;
  let action: { a: "feu"; c: Place } | { a: "outil"; k: Outil; c: Place | null } | null = null, nargue = -9;
  j.temoin = () => ({ jeu: "tromblon", t, vise, tient, pret: !action && !etale && !objet });
  j.ecoute = (i, r) => {
    if (r.r === "tromblon" && r.a === "nargue") {
      // Those who wait are allowed to be unbearable.
      if (t.tour === i && t.vies[i]) return;
      if (j.temps - nargue < 0.9) return;
      nargue = j.temps;
      return j.sono.jouer(pick(["pet_court", "pet_ballon", "gong", "sifflote", "meuh", "toux", "coeur"] as const), { vol: 0.55, ...son(i) });
    }
    if (t.tour !== i || !t.vies[i] || action) return;
    if (r.r === "outil" && sert(t, i, r.k)) action = { a: "outil", k: r.k, c: r.c === undefined ? null : (r.c as Place) };
    if (r.r !== "tromblon" || r.c === undefined || !debout(t).includes(r.c as Place)) return;
    if (r.a === "vise" && vise !== r.c) (vise = r.c as Place), j.sono.jouer("cran", { vol: 0.7 }), montre();
    if (r.a === "feu") action = { a: "feu", c: r.c as Place };
  };
  while (debout(t).length > 1) {
    if (!t.file.length) await recharge();
    const p = t.tour;
    if (tient !== p) (tient = p), (vise = -1), j.sono.jouer("glisse", { vol: 0.6 }), annonce(p === 2 ? "Marcel" : salle.nom(p).replace(/^./, (c) => c.toUpperCase()));
    action = null;
    montre();
    if (p === 2) {
      if (random() < 0.4) void j.dire(j.une("a_marcel"), "doute").catch(() => 0);
      await j.attendre(1);
      const idee = pense(t, 2, j.niveau);
      if (idee.a === "outil") {
        await sort(idee.k, idee.c);
        continue;
      }
      // He hesitates out loud: it is half of the pleasure.
      const autres = debout(t).filter((q) => q !== idee.c);
      if (random() < 0.6) {
        for (const q of [pick(autres), ...(random() < 0.4 ? [pick(autres)] : [])]) (vise = q), j.sono.jouer("cran", { vol: 0.6 }), await j.attendre(0.6);
        if (random() < 0.5) await j.dire(j.une("hesite"), "doute");
      }
      vise = idee.c;
      j.sono.jouer("cran", { vol: 0.8 });
      if (random() < 0.45) await j.dire(j.une(idee.c === 2 ? "se_vise" : "vise_vous"), "fier");
      else await j.attendre(0.7);
      await feu(idee.c);
      continue;
    }
    j.compte(45);
    j.fait = [false, false];
    await j.jusqua(() => !!action, 45);
    j.compte(null);
    const fait = action as { a: "feu"; c: Place } | { a: "outil"; k: Outil; c: Place | null } | null;
    if (!fait) {
      void j.dire("trop_long.0", "choc").catch(() => 0);
      await feu(vise >= 0 ? (vise as Place) : p);
    } else if (fait.a === "outil") await sort(fait.k, fait.c);
    else await feu(fait.c);
  }
  j.ecoute = null;
  tient = vise = -1;
  dit = "";
  return debout(t)[0];
}
