// « N'ouvre pas. » A house, a road, three nights. People knock, and some of them are people.
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { appelle, carnet, chasse, decide, dort, ENDROITS, evenement, issue, maison, marque, plein, suivant, visite, DEMANDES, type Demande, type Evenement, type Maison, type Visite } from "./maison";
import { charge, ecris, entree, existe, fenetre, grain, image, judas, marches, nuit, oublie, pouls, pres, table, vitre, type Convive, type Entree } from "./maison-dessin";
import { excuses, GENS, LISTE, MARQUES, PERSONNES, THEMES, TICS, type Cle, type Gens, type Theme } from "./mots-maison";
import { unite } from "./mises";
import type { Manche } from "./outils";
import { clamp, exp, lerp, max, min, pick, random, smooth, type G } from "./pinceau";
import type { Effet, Occasion } from "./textes";
import type { Ecrit, Vue } from "./vues";

const HEURES = ["22 h 10", "0 h 35", "3 h 05"], NUIT = ["Première nuit", "Deuxième nuit", "Dernière nuit"], AVIS = 62;
type Ou = "entree" | "judas" | "table" | "fenetre" | "marches" | "noir" | "bilan";
export interface Suite { bu?: (i: Qui) => void; garde?: () => void }
const nomDe = (q: Gens) => PERSONNES[q].nom;
const deNom = (q: Gens) => (/^[AEIOUYÉ]/.test(nomDe(q)) && q !== "yvon" ? "d’" : "de ") + nomDe(q);
/** Everything that may be shown of somebody tonight. */
const images = (v: Visite) => {
  const q = v.qui, l = ["sombre", "clair", "sombre-a", "sombre-o", "sombre-ferme", "clair-a", "clair-o", "clair-ferme", "clair-sourire", "vrai", "jour"].map((k) => `${q}-${k}`);
  for (const e of ["yeux", "dents", "mains"] as const) l.push(pris(v, e));
  return l;
};
function pris(v: Visite, e: "yeux" | "dents" | "mains") {
  const m = marque(v, e), n = `${v.qui}-${e}-${m ? m.split("_")[1] : "normal"}`;
  return existe(n) ? n : `${v.qui}-${e}-normal`;
}
export async function onFrappe(j: Jeu, m: Maison, { bu, garde }: Suite = {}) {
  const pas = battement(j), v = vitre(m.theme), e: Entree = { vue: "clair", avance: 0, secoue: 0, lampe: 1, radio: 0 };
  let ou_: Ou = "noir", voile = 1, vers = 1, vite = 2.4, sous: { dit: string; de: number } | null = null, coin = "", centre = "", cde = 0, gros: { n: string; de: number; fin: number; titre: string } | null = null, coeur: { de: number; fin: number; a: number; b: number } | null = null, coups: [number, number] = [-9, -9], lampeur: Qui = 0;
  let convives: (Convive | null)[] = [], dehors: { qui: Gens; miroir: boolean; u: number; lui: "sombre" | "vrai" } | null = null, haut: string | null = null, hautDe = 0, montre = 0, votes: [string, string] = ["", ""], phase = "radio", courant: Visite | null = null, droit = DEMANDES, clair = false, vise = -1, bilanDe = 0;
  const lampe = { x: 800, y: 400, on: false };
  // --- Pictures ---
  const feuille = (g: G, t: number) => {
    nuit(g);
    const l = m.file.slice(0, m.n), N = l.length, col = N > 5 ? 5 : N, w = N > 5 ? 262 : 330, u = j.temps - bilanDe;
    l.forEach((p, k) => {
      const a = smooth((u - 0.6 - k * 0.75) / 0.5);
      if (a <= 0) return;
      const r = Math.floor(k / col), dans = r ? N - col : col, x = 800 + (k % col - (dans - 1) / 2) * (w + 26), y = N > 5 ? 235 + r * 330 : 380, i = image(`${p.qui}-${p.autre ? "vrai" : "clair"}`), s = p.autre && a < 1 ? 14 * (1 - a) : 0;
      g.save(), (g.globalAlpha = a * (p.autre ? 0.95 + 0.05 * Math.sin(t * 23 + k) : 1)), g.beginPath(), g.rect(x - w / 2, y - w / 2, w, w * 0.92), g.clip(), (g.fillStyle = p.autre ? "#140606" : "#12151b"), g.fillRect(x - w / 2, y - w / 2, w, w), i && g.drawImage(i, x - w * 0.72 + s, y - w * 0.66, w * 1.44, w * 1.44), g.restore();
      const sort = m.pris.includes(p) ? "pas vu au matin" : m.chasses.includes(p) ? "chassé par vous" : m.dehors.includes(p) ? "laissé dehors" : "à l’intérieur";
      ecris(g, nomDe(p.qui), x, y + w * 0.5 + 2, 27, `rgba(233,226,210,${a})`), ecris(g, `${p.autre ? "pas humain" : "humain"}, ${sort.replace("chassé", "mis dehors").replace("laissé dehors", "resté dehors")}`, x, y + w * 0.5 + 32, 19, p.autre ? `rgba(214,92,78,${a})` : `rgba(170,164,150,${a})`, { it: true });
    });
    const f = smooth((u - 1.4 - N * 0.75) / 0.8);
    if (f > 0 && l.some((p) => p.autre && p.tic)) ecris(g, `Il y avait autre chose à voir. ${TICS[m.theme]}`, 800, 838, 29, `rgba(233,226,210,${0.85 * f})`, { it: true });
    grain(g, 0.06);
  };
  j.tableau((g) => {
    const t = j.temps, dt = pas();
    voile = lerp(voile, vers, 1 - exp(-dt * vite)), (e.secoue = max(0, e.secoue - dt * 2.6)), (v.buee = max(0, v.buee - dt * 0.32));
    v.lx = lerp(v.lx, lampe.x, 1 - exp(-dt * 14)), (v.ly = lerp(v.ly, lampe.y, 1 - exp(-dt * 14))), (v.lampe = lerp(v.lampe, lampe.on ? 1 : 0, 1 - exp(-dt * 16))), (v.bouche = courant ? j.invite : 0);
    if (v.vrai >= 0) v.vrai += dt;
    if (ou_ === "entree") entree(g, e, t);
    else if (ou_ === "judas") judas(g, v, t);
    else if (ou_ === "table") convives.forEach((c, k) => c && (c.vise = k === vise)), table(g, convives, t);
    else if (ou_ === "fenetre") fenetre(g, dehors?.qui ?? null, dehors?.u ?? 0, !!dehors?.miroir, dehors?.lui ?? "sombre", t);
    else if (ou_ === "marches") marches(g, haut, clamp((t - hautDe) / 2), t);
    else if (ou_ === "bilan") feuille(g, t);
    else nuit(g), grain(g, 0.05);
    if (gros) { const a = min(clamp((t - gros.de) / 0.45), clamp((gros.fin - t) / 0.45)); a > 0 ? pres(g, gros.n, a, v.lx, v.ly, t, gros.titre) : t > gros.fin && (gros = null); }
    if (coeur) {
      const a = min(clamp((t - coeur.de) / 0.5), clamp((coeur.fin - t) / 0.5)), u = t - coeur.de - 0.7;
      for (const [k, T, d] of [[0, coeur.a, 0], [1, coeur.b, 0.37]] as const) if (T > 0 && u > d) { const n = Math.floor((u - d) / T), q = (u - d) - n * T; if (q < dt * 1.5 && t - coups[k] > 0.2 && t < coeur.fin - 0.3) (coups[k] = t), j.sono.jouer("coeur", { vol: 0.95, rate: k ? 1.14 : 0.94, pan: k ? 0.3 : 0 }); }
      a > 0 ? pouls(g, a, coeur.a > 0 ? t - coups[0] : -1, coeur.b > 0 ? t - coups[1] : -1, t) : t > coeur.fin && (coeur = null);
    }
    voile > 0.004 && nuit(g, voile);
    if (centre) ecris(g, centre, 800, 440, 54, `rgba(233,226,210,${smooth((t - cde) / 0.9)})`, { w: 1200 });
    if (coin) ecris(g, coin, 60, 52, 24, "rgba(200,192,174,.62)", { align: "left", it: true });
    if (sous) ecris(g, sous.dit, 800, 822, 33, `rgba(240,234,220,${smooth((t - sous.de) / 0.25)})`, { it: true, w: 1240 });
    if (montre > 0 && t < montre) ecris(g, `Une question de plus : une ${unite(j.mode, 1)} chacun.`, 800, 760, 28, "rgba(214,166,92,.95)", { it: true });
  });
  j.seuls = j.sobre = true;
  // --- Small tools ---
  const va = async (o: Ou, s = 0.45) => { (vers = 1), (vite = 9), await j.attendre(s), (ou_ = o), (centre = ""), (vers = 0), (vite = 3); };
  const ecrit = (s: string) => ((centre = s), (cde = j.temps));
  const parle = (id: string, effet?: Effet) => j.dire(id, undefined, undefined, effet);
  const dit = (q: Gens, c: Cle, effet?: Effet) => parle(j.une(`${q}_${c}` as Occasion), effet);
  const radio = async (o: string) => (void (e.radio = 1), parle(o.includes(".") ? o : j.une(o as Occasion), "telephone"));
  const notes = (): Ecrit[] => carnet(m).map(({ m: x, ...r }) => ({ dit: MARQUES[x], ...r }));
  const cout = `une ${unite(j.mode, 1)} chacun`;
  const fiche = () => { if (!courant || !clair) return null; const p = PERSONNES[courant.qui]; return { qui: courant.qui, nom: p.nom, age: p.age, metier: p.metier, vu: p.vu, ...(p.cicatrice ? { cicatrice: p.cicatrice } : {}) }; };
  const face = (i: Qui): Vue => ({ t: "judas", role: i === lampeur ? "lampe" : "carnet", ouvert: phase === "porte", droit, cout, faites: courant ? [...courant.vu] : [], notes: notes(), fiche: fiche(), vote: votes[i] as "", autre: votes[i ? 0 : 1] as "", plein: plein(m) });
  const envoie = () => DEUX.forEach((i) => j.change(i, face(i)));
  const veille = (mot: string, passe?: 1) => j.tous({ t: "noir", mot, ...(passe ? { passe } : {}) });
  const ecoute = (): Jeu["ecoute"] => {
    const non = new Set<Qui>();
    return (i, r) => { if (r.r === "passe") non.add(i), non.size > 1 && (non.clear(), j.sono.tais()); };
  };
  j.temoin = () => ({ jeu: "maison", phase, lampeur, nuit: m.nuit, n: m.n, droit, plein: plein(m), v: courant && { qui: courant.qui, autre: courant.autre, marques: courant.marques, vu: courant.vu }, notes: carnet(m), table: m.dedans.map((x) => ({ qui: x.qui, autre: x.autre, marques: x.marques, vu: x.vu })) });
  // --- What the radio has to say ---
  async function bulletin() {
    phase = "radio", (courant = null), (e.vue = "clair"), (e.avance = 0), await va("entree");
    lampeur = (m.n % 2) as Qui, (coin = m.nuits > 1 ? NUIT[m.nuit] : THEMES[m.theme].titre), veille("La radio s’allume.", 1), j.ecoute = ecoute();
    j.sono.jouer("parasites", { vol: 0.35 }), await j.attendre(1.1);
    const signes = carnet(m).filter((x) => x.neuf), dicte = async () => { j.montre(lampeur ? 0 : 1, { ...face(lampeur ? 0 : 1) }); for (const x of signes) await radio(`radio_signe.${LISTE.indexOf(x.m)}`), await j.attendre(0.35); };
    if (m.nuit === 0) await radio(`radio_${m.theme}`), await dicte(), await radio("radio_regle");
    else if (m.nuit === 1) await radio("radio_nuit"), m.faux && (await radio(`radio_faux.${LISTE.indexOf(m.faux)}`)), await dicte();
    else await radio("radio_derniere");
    j.sono.jouer("parasites", { vol: 0.22 }), (e.radio = 0.25), (j.ecoute = null);
  }
  /** Shown, heard, or told. */
  async function repond(p: Visite, d: Demande, matin = false) {
    const x = marque(p, d);
    p.vu.includes(d) || p.vu.push(d);
    if (d === "recit") return dit(p.qui, x ? "erreur" : "recit");
    if (!matin) await dit(p.qui, d);
    if (d === "souffle") {
      j.sono.jouer("respire", { vol: 0.8 }), await j.attendre(0.5);
      if (!x) for (let k = 0; k < 8; k++) (v.buee = min(1.15, v.buee + 0.2)), await j.attendre(0.09);
      await j.attendre(x ? 2 : 1.5);
    } else if (d === "coeur") {
      const T = x === "coeur_lent" ? 2.3 : x === "coeur_rien" ? 0 : 0.86;
      coeur = { de: j.temps, fin: j.temps + 6.2, a: T, b: x === "coeur_double" ? 1.13 : 0 }, (coups = [-9, -9]), x === "coeur_rien" && j.sono.jouer("craque", { vol: 0.3, apres: 2 }), await j.attendre(6.2);
    } else gros = { n: pris(p, d), de: j.temps, fin: j.temps + 4.2, titre: "" }, j.sono.jouer("lampe", { vol: 0.4 }), await j.attendre(4.1);
    if (matin || !x) return;
    // Living people have a reason. The others often have one too.
    const k = excuses(p.qui).indexOf(x);
    if (k >= 0 && (!p.autre || random() < 0.75)) await parle(`${p.qui}_excuse.${k}`);
    else await dit(p.qui, "esquive");
  }
  async function visage(p: Visite) {
    v.vrai = 0, j.sono.jouer("sursaut", { vol: 1 }), (j.scene.secousse = 1), DEUX.forEach((i) => j.signe(i, "non"));
    await j.attendre(0.85), (vers = 1), (vite = 60), await j.attendre(0.25), (v.qui = null), (v.vrai = -1), void p;
  }
  // --- Somebody at the door ---
  async function frappe(p: Visite, i: number) {
    const q = p.qui;
    courant = null, (phase = "attente"), (e.vue = "clair"), (e.avance = 0), (votes = ["", ""]), (droit = DEMANDES), (clair = false), (lampe.on = false);
    ou_ !== "entree" && (await va("entree")), (vers = 0), (coin = m.nuits > 1 ? `${NUIT[m.nuit]}, ${HEURES[i] ?? HEURES[2]}` : HEURES[i] ?? ""), veille("…");
    const prets = charge(images(p));
    await j.attendre(1.4 + random() * 2.2);
    const fort = random();
    for (let k = 0; k < (fort < 0.3 ? 1 : 2); k++) (e.secoue = 0.7), j.sono.jouer(fort < 0.22 ? "ongles" : fort < 0.7 ? "toque" : "toque_vite", { vol: 0.95 }), DEUX.forEach((x) => j.signe(x, "toc")), await j.attendre(1.5);
    veille("On frappe."), await j.jusqua(() => image(`${q}-sombre`) !== null, 6), void prets;
    const de = j.temps;
    while (j.temps - de < 1.5) (e.avance = smooth((j.temps - de) / 1.5)), await j.attendre(0.016);
    lampeur = (m.n % 2) as Qui, (v.qui = q), (v.la = 0), (v.presse = 0), (v.vrai = -1), (v.sourire = false), (v.buee = 0), (v.miroir = p.marques.includes("face_miroir")), (v.tic = p.tic), (v.noir = 0), (courant = p);
    await va("judas", 0.3), (e.avance = 0), j.sono.jouer("gravier", { vol: 0.5 });
    const d2 = j.temps;
    while (v.la < 1) (v.la = clamp((j.temps - d2) / 3.1)), await j.attendre(0.016);
    phase = "salut", DEUX.forEach((x) => j.montre(x, face(x))), (lampe.x = 800), (lampe.y = 400);
    const file: Demande[] = [];
    j.ecoute = (x, r) => {
      if (r.r === "torche" && x === lampeur) (lampe.x = 800 + 420 * clamp(Number(r.x) || 0, -1, 1)), (lampe.y = 450 + 420 * clamp(Number(r.y) || 0, -1, 1)), r.b === true && !lampe.on && j.sono.jouer("lampe", { vol: 0.35 }), (lampe.on = r.b === true);
      else if (phase !== "porte") return;
      else if (r.r === "demande" && x === lampeur && ENDROITS.includes(r.e) && !p.vu.includes(r.e) && !file.length) {
        if (droit > 0) droit--;
        else (montre = j.temps + 3.4), j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { vol: 0.6 }), DEUX.forEach((y) => bu?.(y));
        file.push(r.e);
      } else if (r.r === "porte" && (r.v === "ferme" || (r.v === "ouvre" && !plein(m)))) (votes[x] = votes[x] === r.v ? "" : r.v), envoie();
    };
    await dit(q, "salut");
    phase = "porte", (clair = true), envoie();
    let reste = AVIS, der = j.temps, dits = 0, accord = -1;
    for (;;) {
      const now = j.temps;
      reste -= now - der, (der = now), (v.presse = clamp(1 - reste / AVIS));
      if (votes[0] && votes[0] === votes[1]) { if (accord < 0) accord = now; if (now - accord > 0.7) break; } else accord = -1;
      if (reste <= 0) break;
      const d = file.shift();
      if (d) { phase = "ecoute", envoie(), await repond(p, d), (phase = "porte"), envoie(), (der = j.temps); continue; }
      if (dits < 2 && reste < AVIS * (dits ? 0.24 : 0.55)) { dits > 0 && j.sono.jouer("toque_vite", { vol: 0.8 }); await parle(`${q}_presse.${dits++}`); continue; }
      await j.jusqua(() => file.length > 0 || (!!votes[0] && votes[0] === votes[1]), 0.4);
    }
    const ouvre = accord >= 0 && votes[0] === "ouvre";
    phase = "suite", (j.ecoute = null), (lampe.on = false), decide(m, ouvre), veille(ouvre ? "Vous ouvrez." : accord >= 0 ? "Vous n’ouvrez pas." : "Trop tard.");
    if (ouvre) {
      vers = 1, (vite = 8), j.sono.jouer("verrou", { vol: 0.9 }), await j.attendre(0.8), j.sono.jouer("porte", { vol: 0.8 });
      e.vue = "ouvert", (e.radio = 0), await va("entree", 0.3), await j.attendre(0.7), await dit(q, "merci"), await j.attendre(0.3);
      j.sono.jouer("claque_porte", { vol: 0.9 }), (vers = 1), (vite = 40), await j.attendre(0.25), (e.vue = "clair"), (e.secoue = 1), (vers = 0), (vite = 3), j.sono.jouer("verrou", { vol: 0.7, apres: 0.5 }), await j.attendre(1.2);
    } else if (p.autre) {
      const u = random();
      if (u < 0.68) await dit(q, "siffle"), u < 0.46 && (await j.attendre(0.7), await visage(p));
      else await dit(q, "refus");
      // No footsteps. There is simply nobody there any more.
      (vers = 1), (vite = 30), await j.attendre(1);
    } else {
      if (accord >= 0) await dit(q, "refus");
      j.sono.jouer("gravier", { vol: 0.5 });
      const d = j.temps;
      while (v.la > 0) (v.la = clamp(1 - (j.temps - d) / 2.8)), await j.attendre(0.016);
      if (random() < 0.4) await j.attendre(1), j.sono.jouer("cri_loin", { vol: 0.5, pan: 0.6 }), await j.attendre(1.6);
    }
    courant = null, (v.qui = null), garde?.();
  }
  // --- Between two of them ---
  async function arrive(x: Evenement) {
    phase = "evenement", (j.ecoute = null);
    if (x === "appel") {
      const p = appelle(m);
      await va("entree"), veille("Le téléphone sonne."), await j.attendre(0.6);
      for (let k = 0; k < 2; k++) j.sono.jouer("sonnerie", { vol: 0.7, pan: 0.6 }), await j.attendre(1.7);
      j.sono.jouer("combine", { vol: 0.8, pan: 0.5 }), await j.attendre(0.6);
      if (p) await dit(p.qui, "appel", "telephone");
      else j.sono.jouer("respire", { vol: 0.8 }), (sous = { dit: "Personne ne parle. Quelqu’un respire.", de: j.temps }), await j.attendre(4), (sous = null);
      j.sono.jouer("combine", { vol: 0.6 }), await j.attendre(1.2);
    } else if (x === "conseil") {
      await va("entree"), veille("La radio s’est rallumée toute seule."), j.sono.jouer("parasites", { vol: 0.5 }), await j.attendre(1), await radio("radio_conseil"), (e.radio = 0.25);
      const n = suivant(m);
      if (n && random() < 0.8) m.file[m.n] = visite(n.qui, true, m.vrais);
      await j.attendre(0.8);
    } else if (x === "coupure") {
      const p = m.dedans.find((y) => y.autre);
      await va("entree"), veille("Écoutez la radio."), await radio("radio_coupure"), await charge(["noir", "escalier", ...(p ? [`${p.qui}-sombre`] : [])]);
      j.sono.jouer("eteint"), (vers = 1), (vite = 60), await j.attendre(0.4), (e.vue = "noir"), (e.radio = 0.8), (vers = 0), (vite = 2), veille("Le courant est coupé."), await j.attendre(2.4);
      (haut = p ? `${p.qui}-sombre` : null), (hautDe = j.temps + 1.2), await va("marches"), p && j.sono.jouer("etage", { vol: 0.9 }), await j.attendre(5.4);
      (haut = null), (vers = 1), (vite = 40), j.sono.jouer("courant", { vol: 0.7 }), await j.attendre(0.7), (e.vue = "clair"), (e.radio = 0.25), await va("entree", 0.1), await j.attendre(0.8);
    } else {
      const p = m.dehors[m.dehors.length - 1];
      await charge(["fenetre", `${p.qui}-sombre`, `${p.qui}-vrai`]), (dehors = { qui: p.qui, miroir: p.marques.includes("face_miroir"), u: 0, lui: "sombre" });
      await va("fenetre"), veille("La fenêtre."), await j.attendre(1.6), j.sono.jouer("ongles", { vol: 0.8 });
      const de = j.temps;
      while (j.temps - de < 3.6) (dehors.u = clamp((j.temps - de) / 2.6)), await j.attendre(0.016);
      if (p.autre) (dehors.lui = "vrai"), j.sono.jouer("sursaut", { vol: 0.9 }), (j.scene.secousse = 0.8), await j.attendre(0.5), (vers = 1), (vite = 60), await j.attendre(0.7);
      else { const d = j.temps; while (dehors.u > 0) (dehors.u = clamp(1 - (j.temps - d) / 2)), await j.attendre(0.016); }
      dehors = null;
    }
  }
  // --- Seven o'clock ---
  async function matin() {
    phase = "nuit", (coin = ""), veille("Vous dormez."), await va("noir", 0.8), ecrit("Vous dormez."), j.sono.musique(null);
    await charge(["matin", "matin-table", ...m.dedans.flatMap((p) => [`${p.qui}-jour`, `${p.qui}-vrai`, pris(p, "yeux"), pris(p, "dents"), pris(p, "mains")])]);
    const la = m.dedans.slice(), avant = m.visites, partis = dort(m);
    await j.attendre(1.6), (centre = "");
    if (partis.length || m.visites > avant) j.sono.jouer("etage", { vol: 0.8 }), await j.attendre(2.4), j.sono.jouer("porte", { vol: 0.5 }), await j.attendre(1.2);
    if (partis.length) j.sono.jouer("lutte", { vol: 0.75 }), await j.attendre(2.6);
    else if (m.visites > avant) j.sono.jouer("toque", { vol: 0.9 }), await j.attendre(1), ecrit("Ça s’est arrêté devant votre chambre."), await j.attendre(2.6);
    else await j.attendre(1);
    j.sono.musique("matin"), (coin = "7 h 00"), (convives = la.slice(0, 5).map((p) => (partis.includes(p) ? null : { qui: p.qui, miroir: p.marques.includes("face_miroir"), part: 0, parle: 0, vise: false })));
    await va("table", 0.8), veille("Il fait jour."), await radio("radio_matin");
    for (const p of partis) (sous = { dit: `La chaise ${deNom(p.qui)} est vide.`, de: j.temps }), await j.attendre(2.4);
    sous = null;
    if (!m.dedans.length) return void (!partis.length && ((sous = { dit: "Il n’y a personne à table.", de: j.temps }), await j.attendre(2.4), (sous = null)));
    const parlent = m.dedans.slice().sort(() => random() - 0.5).slice(0, partis.length ? 2 : 1);
    for (const p of parlent) { const c = convives.find((x) => x?.qui === p.qui)!; (c.parle = 1), await dit(p.qui, "table"), (c.parle = 0), await j.attendre(0.3); }
    // Two things may be looked at; then somebody goes, or nobody.
    droit = 2, (votes = ["", ""]), (phase = "table");
    const vue = (i: Qui): Vue => ({ t: "tablee", ouvert: phase === "table", droit, gens: la.slice(0, 5).map((p) => ({ qui: p.qui, nom: nomDe(p.qui), la: m.dedans.includes(p) })), notes: notes(), vote: votes[i], autre: votes[i ? 0 : 1] }), dis = () => DEUX.forEach((i) => j.change(i, vue(i))), file: [Demande, Gens][] = [];
    DEUX.forEach((i) => j.montre(i, vue(i)));
    j.ecoute = (i, r) => {
      if (phase !== "table") return;
      const la2 = "q" in r && m.dedans.find((p) => p.qui === r.q);
      if (r.r === "vise" && la2) vise = la.indexOf(la2);
      else if (r.r === "demande" && la2 && droit > 0 && !file.length && ["yeux", "dents", "mains", "coeur"].includes(r.e)) droit--, file.push([r.e, la2.qui]);
      else if (r.r === "chasse" && (la2 || r.q === "")) (votes[i] = votes[i] === (r.q || "-") ? "" : r.q || "-"), dis();
    };
    const fin = j.temps + 75;
    let accord = -1;
    while (j.temps < fin) {
      const f = file.shift();
      if (f) { const p = m.dedans.find((x) => x.qui === f[1])!; (phase = "ecoute"), (vise = la.indexOf(p)), dis(), await repond(p, f[0], true), (phase = "table"), dis(); continue; }
      if (votes[0] && votes[0] === votes[1]) { if (accord < 0) accord = j.temps; if (j.temps - accord > 0.7) break; } else accord = -1;
      await j.jusqua(() => file.length > 0, 0.25);
    }
    const q = accord >= 0 && votes[0] !== "-" ? (votes[0] as Gens) : null;
    phase = "suite", (j.ecoute = null), veille(q ? `${nomDe(q)} s’en va.` : "Personne ne sort."), (vise = q ? la.findIndex((p) => p.qui === q) : -1);
    if (q) {
      const p = chasse(m, q), c = convives.find((x) => x?.qui === q)!;
      if (p.autre) await j.attendre(1.1), (gros = { n: `${q}-vrai`, de: j.temps - 0.4, fin: j.temps + 1.2, titre: "" }), j.sono.jouer("sursaut", { vol: 1 }), (j.scene.secousse = 1), DEUX.forEach((i) => j.signe(i, "non")), await j.attendre(1.1);
      else (c.parle = 1), await dit(q, "perdu"), (c.parle = 0);
      const d = j.temps;
      while (c.part < 1) (c.part = clamp((j.temps - d) / (p.autre ? 0.2 : 1.4))), await j.attendre(0.016);
      j.sono.jouer("claque_porte", { vol: 0.8 }), (vise = -1), (sous = { dit: p.autre ? `Ce n’était pas ${nomDe(q)}.` : `C’était bien ${nomDe(q)}.`, de: j.temps }), await j.attendre(2.8), (sous = null);
    } else await j.attendre(0.8);
    vise = -1;
  }
  // --- The whole of it ---
  try {
    await charge([`perron-${THEMES[m.theme].image}`, "clair"]), void charge(["ouvert", "matin", "matin-table"]);
    if (!m.n && m.nuits > 1) j.tous({ t: "noir", mot: "Éteignez la lumière." }), await j.attendre(0.8), ecrit("N’ouvre pas."), await j.attendre(3.2), ecrit(THEMES[m.theme].dit), await j.attendre(2.8);
    else veille("…");
    for (; m.nuit < m.nuits; ) {
      j.sono.musique("maison"), await bulletin();
      const quand = m.nuits < 2 ? 9 : pick([1, 2]);
      while (m.n < (m.nuit + 1) * m.parNuit) {
        const i = m.n - m.nuit * m.parNuit;
        if (i === quand) { const x = evenement(m); x && (await arrive(x)); }
        const p = suivant(m)!, apres = m.file[m.n + 1];
        j.sono.musique("visite"), apres && void charge(images(apres)), await frappe(p, i);
        oublie((n) => !/^[a-z]+-(sombre|clair|vrai|yeux|dents|mains)/.test(n) || [...m.dedans, ...m.dehors.slice(-2), ...(apres ? [apres] : [])].some((y) => n.startsWith(y.qui + "-")));
      }
      if (m.nuits > 1) await matin();
      m.nuit++, garde?.();
    }
    phase = "fin", (coin = ""), j.sono.musique("maison"), veille("Fin de l’alerte."), await charge(m.file.slice(0, m.n).map((p) => `${p.qui}-${p.autre ? "vrai" : "clair"}`));
    const k = issue(m);
    if (m.nuits > 1) (e.vue = "clair"), (e.avance = 0), await va("entree"), await radio(`radio_${k}`);
    await va("bilan"), (bilanDe = j.temps + 0.2), m.file.slice(0, m.n).forEach((p, i) => j.sono.jouer(p.autre ? "os" : "tic", { vol: p.autre ? 0.6 : 0.3, apres: 0.9 + i * 0.75 }));
    await j.attendre(5 + m.n * 0.75);
    // The sheet of the night: it can be kept.
    const c = document.createElement("canvas"), q = c.getContext("2d")!;
    (c.width = 1280), (c.height = 720), q.scale(0.8, 0.8), feuille(q, 0);
    // The last bulletin is not for everybody. It is for you.
    if (m.nuits > 1 && (!kept("soiree.vous") || random() < 0.2)) keep("soiree.vous", "1"), (coin = ""), await va("noir", 0.8), j.sono.musique(null), j.sono.jouer("parasites", { vol: 0.4 }), veille("Regardez le mur."), await j.attendre(1.2), await parle("radio_vous.0", "telephone"), await j.attendre(1.6), j.sono.jouer("toque", { vol: 1 }), DEUX.forEach((i) => j.signe(i, "toc")), veille("On frappe."), await j.attendre(3);
    vers = 1, (vite = 5), await j.attendre(0.6);
    return { issue: k, feuille: c.toDataURL("image/jpeg", 0.84) };
  } finally {
    j.ecoute = null, (j.temoin = null), (j.sobre = false), oublie(() => false);
  }
}
/** One night, three knocks: in the middle of an ordinary evening. */
export const judasManche: Manche["joue"] = async (j) => {
  const l = Object.keys(THEMES) as Theme[], gens: Gens[] = [];
  for (let k = 0; k < 3; k++) gens.push(GENS[j.tire("maison.gens", GENS, (q) => !gens.includes(q))]);
  const m = maison({ theme: l[j.tire("maison.theme", l)], gens, nuits: 1 });
  await onFrappe(j, m);
  const bon = m.dedans.filter((v) => !v.autre).length + m.dehors.filter((v) => v.autre).length;
  j.tableau(null), (j.seuls = false), j.sono.musique("velours");
  await j.dire(j.une(bon > 1 ? "judas_oui" : "judas_non"), bon > 1 ? "fier" : "choc");
  return { ok: bon > 1, note: bon / 3 };
};
