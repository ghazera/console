// The battle on the table: one against the other, or two against the flamingo.
import { Bataille, type Bruit, type Camp, deckAuHasard, DECKS, FICHES, LARGE, pense } from "./bataille";
import { bandeau, champ, type Scene } from "./combat-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import type { Place } from "./cartouches";
import type { Maison } from "./tromblon";
import { autre, maj, nomDe, type Manche } from "./outils";
import { abs, back, box, clamp, max, random, shuffle, smooth, write } from "./pinceau";
import type { Son } from "./sono";
import type { Occasion } from "./textes";
import { carteDe, type Famille, NOMS_CARTES } from "./troupes";

const NOMS_DECKS: Record<string, [string, string]> = { ruee: ["La ruée", "Petits, rapides, nombreux"], costauds: ["Les costauds", "Lents, mais on les sent passer"], siege: ["Le siège", "On s’installe, on attend"], ciel: ["Le grand ciel", "Par-dessus la rivière"], malin: ["Les malins", "On gèle, on pousse, on file"] };
const BRUIT: Record<Bruit["k"], [Son, number, number]> = { pose: ["invoque", 0.4, 1], coup: ["epee", 0.22, 1.2], tir: ["poc", 0.28, 1], mort: ["pop", 0.3, 0.7], tour: ["effondre", 0.9, 1], roi: ["effondre", 1, 0.8], sort: ["splatch", 0.6, 1] };
const ecrit = (g: CanvasRenderingContext2D) => (s: string, x: number, y: number, w: number) => write(g, s, x, y, w < 0 ? { size: -w, color: "#fff", shade: "rgba(0,0,0,.45)" } : { size: w * 0.17, w, rows: 1, color: "#fff", shade: "rgba(0,0,0,.5)" });
async function combat(j: Jeu, ensemble: boolean) {
  const mode = j.mode, f: Famille = mode, trois = shuffle(DECKS).slice(0, 3), quand = j.temps;
  j.seuls = true, j.montreTetes = false;
  // --- Which hand ---
  j.tableau((g) => {
    const u = j.temps - quand;
    g.fillStyle = "#1a0b22", g.fillRect(0, 0, 1600, 900);
    write(g, ensemble ? "Vos cartes, contre les siennes" : "Choisissez vos cartes", 800, 78, { size: 74, color: "#ffcf3f" });
    trois.forEach((d, n) => {
      const y = 152 + n * 246, k = back(clamp((u - n * 0.25) * 2.4)), [nom, dit] = NOMS_DECKS[d.id];
      g.save(), g.translate((1 - k) * -1600, 0), (g.fillStyle = "rgba(255,255,255,.07)"), box(g, 40, y, 1520, 226, 34), g.fill();
      write(g, String(n + 1), 104, y + 112, { size: 104, color: "rgba(255,207,63,.9)" }), write(g, nom, 292, y + 88, { size: 50, w: 280, rows: 1, color: "#fff6e2" }), write(g, dit, 292, y + 144, { size: 26, w: 270, rows: 2, color: "#cdb9d0" });
      d.l.forEach((c, i) => carteDe(g, f, c, FICHES[c].prix, 446 + i * 138, y + 22, 126, 182, j.temps, { nom: NOMS_CARTES[f][c][0], ecrit: ecrit(g) }));
      g.restore();
    });
  });
  void j.dire(j.une(ensemble ? "alliance_choix" : "bataille_choix")).catch(() => 0);
  const c = [-1, -1];
  j.tous({ t: "choix", dit: "Quelles cartes ?", options: trois.map((d) => NOMS_DECKS[d.id][0]) });
  j.ecoute = (i, r) => { if (r.r === "choix" && c[i] < 0 && trois[r.i]) (c[i] = r.i), j.change(i, { pris: r.i }), j.sono.jouer("carte"); };
  await j.jusqua(() => c.every((x) => x >= 0), 32), (j.ecoute = null);
  const deck = DEUX.map((i) => trois[c[i] < 0 ? i : c[i]].l), dur = 1.12 + 0.05 * clamp(j.niveau, 0, 4);
  const b = new Bataille(ensemble ? [{ camp: 0, deck: deck[0], debit: 0.6 }, { camp: 0, deck: deck[1], debit: 0.6 }, { camp: 1, deck: deckAuHasard(), debit: dur }] : [{ camp: 0, deck: deck[0] }, { camp: 1, deck: deck[1] }]);
  // --- The battle ---
  const s: Scene = { t: 0, mode, familles: [f, ensemble ? "marcel" : f], noms: [j.nom(0), j.nom(1)], ensemble, effets: [], joie: [0.3, 0.3] }, dt = battement(j), der: Record<string, number> = {};
  let parti = 0, fin = 0, dit = -9, pensee = 0, vu = false, sig = ["", ""], tante = false;
  const crie = (o: Occasion, force = false) => { if (!force && (j.sono.parole || j.temps - dit < 9)) return; (dit = j.temps), void j.dire(j.une(o)).catch(() => 0); };
  const camp = (i: Qui): Camp => (ensemble ? 0 : i);
  const main = (i: Qui, neuf = false) => {
    const q = b.joueurs[i], v = { t: "arene" as const, f, main: q.main, suite: q.pile[0], mousse: Math.round(q.mousse * 100) / 100, debit: parti ? b.debit(q) : 0, camp: camp(i), tours: b.tours.map((o) => !o.mort), gorgees: q.gorgees };
    const cle = JSON.stringify([v.main, v.debit, v.tours, v.gorgees]);
    if (cle === sig[i] && !neuf) return;
    (sig[i] = cle), neuf ? j.montre(i, v) : j.change(i, v);
  };
  const entend = (e: Bruit) => {
    const [n, vol, rate] = BRUIT[e.k], t = j.temps, cle = e.k + (e.c === "gel" ? "g" : ""), pan = clamp((e.x / LARGE - 0.5) * 1.4, -0.8, 0.8);
    if (e.k !== "tir") s.effets.push({ k: e.k, x: e.x, y: e.y, de: t, camp: e.camp });
    if (t - (der[cle] ?? -9) > (e.k === "coup" || e.k === "tir" ? 0.16 : 0.05)) (der[cle] = t), j.sono.jouer(e.k === "sort" ? (e.c === "gel" ? "vitre" : e.c === "elan" ? "clairon" : "splatch") : n, { vol, rate: rate * (0.9 + 0.2 * random()), pan });
    if (e.k === "tour" || e.k === "roi") {
      const g = e.camp ? 0 : 1;
      (j.scene.secousse = e.k === "roi" ? 1.4 : 0.8), (s.joie[g] = 1), (s.joie[1 - g] = -0.9);
      DEUX.forEach((i) => j.signe(i, camp(i) === e.camp ? "non" : "oui"));
      if (e.k === "tour") crie(ensemble ? (e.camp ? "alliance_tour" : "alliance_aie") : "bataille_tour", true);
    }
    if (e.k === "pose" && e.c === "tank" && ensemble && e.camp && !tante) (tante = true), crie("alliance_tante", true);
  };
  j.tableau((g) => {
    const d = dt();
    s.t = j.temps;
    if (parti && !fin) {
      for (let k = 0; k < 2; k++) b.pas(d / 2);
      for (const e of b.bruits.splice(0)) entend(e);
      if (ensemble && j.temps - pensee > 0.8) { pensee = j.temps; const p = pense(b, 2, 0.8); if (p) b.joue(2, p.c, p.x, p.y); }
      if (b.double && !vu) (vu = true), j.sono.jouer("cor", { vol: 0.8 }), crie("bataille_double", true);
      DEUX.forEach((i) => main(i));
      if (b.fini !== null) fin = j.temps;
    }
    s.effets = s.effets.filter((e) => j.temps - e.de < 0.8);
    champ(g, b, s), bandeau(g, b, s);
    if (!parti) { g.fillStyle = "rgba(14,4,18,.5)", box(g, 0, 390, 1600, 170, 0), g.fill(), write(g, ensemble ? "Vous deux contre Marcel" : `${maj(nomDe(j, 0))} contre ${nomDe(j, 1)}`, 800, 474, { size: 92, w: 1500, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.6)" }); }
    if (fin) {
      const u = j.temps - fin - 0.7, w = b.fini as Camp | -1;
      g.fillStyle = `rgba(14,4,18,${0.62 * smooth(u * 2)})`, box(g, 0, 0, 1600, 900, 0), g.fill();
      if (u > 0) write(g, w < 0 ? "Personne." : ensemble ? (w ? "Marcel gagne" : "Marcel est à terre !") : `${maj(nomDe(j, w as Qui))} gagne la table !`, 800, 440, { size: 124 * back(u * 2.2), w: 1500, rows: 2, color: w < 0 ? "#fff6e2" : w ? "#5cc9ff" : "#ff85a6", shade: "rgba(0,0,0,.7)" }), write(g, `${b.couronnes(0)} – ${b.couronnes(1)}`, 800, 590, { size: 84 * smooth(u * 2 - 0.5), color: "#ffcf3f" });
    }
  });
  j.temoin = () => ({ jeu: "bataille", b, parti: !!parti, fini: b.fini, ensemble, conseil: DEUX.map((i) => (parti && !fin ? pense(b, i, 0.7) : null)) });
  DEUX.forEach((i) => main(i, true));
  for (const n of [3, 2, 1]) j.sono.jouer("bip", { rate: 0.8 }), (j.tampon = { mot: String(n), color: "#ffcf3f", de: j.temps }), await j.attendre(0.7);
  j.sono.jouer("cor"), (j.tampon = { mot: "À table !", color: "#2ec4a6", de: j.temps }), (parti = j.temps);
  j.ecoute = (i, r) => {
    if (r.r === "arene") {
      const ok = Number.isInteger(r.c) && r.c >= 0 && r.c < 4 && b.joue(i, r.c, r.x, r.y);
      if (!ok) j.signe(i, "non"), main(i, true);
    }
    if (r.r === "arene_bois" && b.boit(i)) j.sono.jouer(mode === "nuage" ? "taffe" : "gorgee"), DEUX.includes(i) && s.effets.push({ k: "pose", x: camp(i) ? LARGE - 1.2 : 1.2, y: 5, de: j.temps, camp: camp(i) }), crie("bataille_bois");
  };
  await j.jusqua(() => !!fin, b.duree + 20), (j.ecoute = null);
  if (!fin) fin = j.temps;
  return b;
}
const conclus = async (j: Jeu, w: Camp | -1, ensemble: boolean) => {
  const bon = ensemble ? w === 0 : w >= 0;
  j.tous((i) => ({ t: "mur", mot: w < 0 ? "Égalité" : (ensemble ? 0 : i) === w ? "Gagné !" : "Perdu…" }));
  j.sono.jouer(bon ? "gagne" : "perdu", { apres: 0.5 }), bon && j.scene.fete(800, 260, 100);
  await j.attendre(2.4);
  await j.dire(j.une(ensemble ? (w === 0 ? "alliance_ok" : "alliance_rate") : w < 0 ? "bataille_nul" : "bataille_gagne"), bon ? "choc" : "joie");
};
export const bataille: Manche["joue"] = async (j) => {
  const b = await combat(j, false), w = (b.fini ?? -1) as Qui | -1;
  if (w >= 0) (j.joie[w as Qui] = 1), (j.joie[autre(w as Qui)] = -0.9);
  await conclus(j, w, false);
  return { ok: true, duel: w, note: w < 0 ? 0.5 : clamp(0.6 + 0.13 * abs(b.couronnes(0) - b.couronnes(1))) };
};
export const alliance: Manche["joue"] = async (j) => {
  const b = await combat(j, true), ok = b.fini === 0;
  j.joie = ok ? [1, 1] : [-0.8, -0.8];
  await conclus(j, b.fini ?? -1, true);
  return { ok, note: clamp(ok ? 0.65 + 0.12 * b.couronnes(0) : max(0.1, 0.18 * b.couronnes(0))) };
};

/** The same, in the back room: each tower costs something. */
export async function baston(j: Jeu, maison: Maison, ensemble: boolean): Promise<Place> {
  const b = await combat(j, ensemble), w = b.fini ?? -1;
  if (!ensemble && w >= 0) (j.joie[w as Qui] = 1), (j.joie[autre(w as Qui)] = -0.9);
  if (ensemble) j.joie = w === 0 ? [1, 1] : [-0.8, -0.8];
  await conclus(j, w, ensemble);
  if (ensemble) {
    if (w === 0) return j.mode !== "nuage" && (await maison.marcel(1 + b.couronnes(0))), (random() < 0.5 ? 0 : 1) as Place;
    if (maison.libre()) for (const i of DEUX) await maison.donne(i, j.mode === "nuage" ? 1 : 1 + b.couronnes(1));
    return 2;
  }
  if (w === -1) return 2;
  if (maison.libre()) await maison.donne(autre(w as Qui), j.mode === "nuage" ? 1 : 1 + b.couronnes(w));
  return w as Place;
}
