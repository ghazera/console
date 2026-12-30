// Western Heist, in the room: who holds which bandit, whose turn it is, and what must be played before anybody may touch anything again. The rules are elsewhere, and so is the train.
import type { AppelO } from "./donjon-jeu";
import { keep, kept } from "./fil";
import { LOOKS } from "./garde-robe";
import { Fini, type Jeu, type Tel } from "./jeu";
import { battement } from "./joute";
import { unite } from "./mises";
import { maj } from "./outils";
import { back, clamp, min, sin, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import { TETES, type Occasion } from "./textes";
import { BANDITS, LISTE_B, type BanditId } from "./heist/bandits";
import { laManche, WAGONS } from "./heist/manches";
import { MiseH, musiquesH } from "./heist/mise";
import { afficheC, mot, tampon, vide } from "./heist/mur";
import { Plateau } from "./heist/plateau";
import { BALLES, cachable, equipes, joue, jouable, MODES_H, nouvelle, peutPasser, peutPiocher, tours, type Action, type Carte, type Etat, type Evt, type ModeH, type Option } from "./heist/regles";
import { robot } from "./heist/robot";
import { bit, fontes, images, rye } from "./heist/signes";
import type { AfficheV, CarteV, DitT, OptionV, VueT } from "./heist/vue";

const MODELES = import.meta.glob("./heist/m/*.bin", { query: "?url", eager: true, import: "default" }) as Record<string, string>, CLE = "soiree.train", ENCOURS = "soiree.train.partie";
/** What is remembered from one night to the next. */
interface Carnet { parties: number; record: number; de: string; regle?: 1; vite?: 1 }
/** `mains`: who holds each player; nobody: the house does. */
interface Garde { e: Etat; mains: string[][]; vu: number; plomb: number[] }
const nomDe = (t: Tel) => t.prenom || (t.id ? maj(LOOKS[t.id]?.nom ?? TETES.find((x) => x.id === t.id)!.nom) : "…"), lis = <T,>(k: string): T | null => { try { return JSON.parse(kept(k) ?? "null"); } catch { return null; } };
const POUR: Record<string, string> = { va: "où courir", etage: "où grimper", tir: "sur qui tirer", poing: "la suite", vole: "quoi ramasser", marshal: "où va le marshal" };

/** The last train. False: this wall cannot show it. */
export async function train(j: Jeu, o: AppelO): Promise<boolean> {
  const carnet: Carnet = { parties: 0, record: 0, de: "", ...lis<Carnet>(CLE) }, note = () => keep(CLE, JSON.stringify(carnet)), son = (s: Son, vol = 0.6, rate = 1) => j.sono.jouer(s, { vol, rate }), dis = (x: string) => j.dire(j.une(x as Occasion)).catch((x2) => { if (!(x2 instanceof Fini)) throw x2; });
  let e: Etat | null = null, file: Evt[] = [], mains: string[][] = [], ph: VueT["ph"] = "film", montree = "", M: MiseH | null = null, vite = false, plomb: number[] = [], choix: "revanche" | "encore" | "rentre" | "" = "", mode: ModeH = (kept("soiree.train.mode") as ModeH | null) ?? "classique", part = false, reprend = false, bots = -1, teams = equipes(Math.random), fini: AfficheV[] = [], prix: { h: BanditId; titre: string; dit: string }[] = [], remplace = new Set<number>(), revanche: BanditId[][] | null = null;
  if (!(mode in MODES_H)) mode = "classique"; const pris = new Map<string, number>(), pretes = new Set<string>(), doit = new Map<string, [string, number]>(), depuis: number[] = [];
  // --- Who is there ---------------------------------------------------------------------------------------------------------------
  const cle = (k: number) => j.gens[k].qui ?? `chaise ${k}`, la = () => j.gens.flatMap((t, k) => (t.id && !t.parti && t.la ? [k] : [])), tous = () => j.gens.flatMap((t, k) => (t.id && !t.parti ? [k] : []));
  const tables = () => min(6, tous().length), botsMin = () => (tous().length < 2 ? 1 : 0), lesBots = () => clamp(bots < 0 ? (tous().length < 2 ? 3 : 0) : bots, botsMin(), 6 - tables()), total = () => tables() + lesBots(), leMode = (): ModeH => (mode === "duel" && total() !== 2 ? "classique" : mode), enPaires = () => MODES_H[leMode()].paires && total() === 2, affiches = (): BanditId[][] => (enPaires() ? teams : LISTE_B.map((h) => [h]));
  /** The people who hold player `q`; nobody there for a while: the house plays, and gives the seat back at once. */
  const pour = (q: number): number[] => { const l = la().filter((k) => mains[q]?.includes(cle(k))); if (l.length) (depuis[q] = j.temps), remplace.delete(q); return l; }, maison = (q: number) => { if (!mains[q]?.length) return true; if (pour(q).length) return false; if (j.temps - (depuis[q] ??= j.temps) < 25) return false; if (!remplace.has(q)) remplace.add(q), void dis("wh_robot"); return true; };
  /** Several on one bandit: each their turn. */
  const tient = (q: number) => { const l = pour(q); return l.length ? l[((e?.n ?? 0) * 7 + (e?.tour ?? 0) + (e?.etape === "cible" ? e.i : 0)) % l.length] : -1; };
  const noms = () => mains.map((l) => tous().filter((k) => l.includes(cle(k))).map((k) => nomDe(j.gens[k])).join(", ")), nomJ = (q: number) => noms()[q] || (e ? BANDITS[e.gars[e.joueurs[q].gars[0]].h].nom : "…");
  const epoque = (x: Etat) => [x.n, x.etape, x.tour, x.rang, x.reste, x.couvre, x.i, x.poing ? `${x.poing.c}/${x.poing.butin}/${x.poing.garde}` : "", x.graine].join(".");
  /** Six bandits already have somebody: the others share one of those. */
  const plein = (k: number) => tous().length > 6 && new Set(tous().flatMap((q) => (q !== k && pris.has(cle(q)) ? [pris.get(cle(q))] : []))).size >= 6;
  // --- What each of them sees ---------------------------------------------------------------------------------------------------------------
  const carteV = (x: Etat, c: Carte, i: number, ok: boolean): CarteV => (c.a === "balle" ? { i, h: "fantome", a: "balle", de: c.de < 0 ? null : x.gars[c.de].h, ok: false } : { i, h: x.gars[c.b].h, a: c.a, ok });
  const wagonNom = (x: Etat, w: number) => (w ? WAGONS[x.train[w].id].nom : "La locomotive");
  /** A choice, in words and with an arrow: the engine is on the right, on the wall as in the hand. */
  const optionV = (x: Etat, y: Option): OptionV => {
    if (y.k === "cible") { const g = x.gars[y.b]; return { s: BANDITS[g.h].nom, sous: noms()[g.j] || undefined, ic: "oui", h: g.h }; } if (y.k === "garde") return y.oui ? { s: "Je garde la bourse", ic: "oui" } : { s: "Je la laisse tomber", ic: "non" };
    if (y.k === "butin") return { s: y.t === "bourse" ? (y.v === undefined ? "Une bourse, fermée" : `La bourse de ${y.v} $`) : y.t === "bijou" ? "Un bijou (500 $)" : "La mallette (1000 $)", ic: y.t, n: y.n };
    const c = x.pile[x.i], de = c.a === "marshal" ? x.marshal : c.a === "poing" ? x.gars[x.poing!.c].w : x.gars[c.b].w, d = de - y.w, haut = c.a === "etage"; return { s: wagonNom(x, y.w), sous: d === 0 ? (y.toit ? "Sur le toit" : "À l’intérieur") : `${Math.abs(d) === 1 ? "Un wagon" : `${Math.abs(d)} wagons`} vers ${d > 0 ? "l’avant" : "l’arrière"}${haut ? (y.toit ? ", sur le toit" : ", à l’intérieur") : ""}`, ic: d === 0 ? (y.toit ? "haut" : "bas") : d > 0 ? "droite" : "gauche" };
  };
  const consigne = (x: Etat): [string, string] => {
    const q = x.attend[0], a = nomJ(q ?? 0); if (x.etape === "plan") return [x.couvre >= 0 ? `${a} : l’autre bandit peut suivre` : `${a} pose une carte`, ""]; if (x.etape === "place") return ["Qui monte en queue de train ?", ""]; if (x.etape === "garde") return ["Mettez une carte de côté", ""];
    if (x.etape === "cible") { const c = x.pile[x.i], b = BANDITS[x.gars[c.b].h].nom, t = x.choix[0]?.k; return [`${a} choisit ${c.a === "poing" ? (t === "cible" ? "qui cogner" : t === "butin" ? "ce qui tombe" : t === "garde" ? "si la bourse tombe" : "où ça atterrit") : POUR[c.a]}`, a === b ? "" : b]; } return ["", ""];
  };
  const vue = (k: number): VueT => {
    const hote = k === j.hote, moi = cle(k), d = doit.get(moi), commun = d ? { doit: d[0], doitDe: d[1] } : {};
    if (ph === "quai") { const l = affiches(), n = tous().length, g = lis<Garde>(ENCOURS); return { t: "train", ph, hote, mode: leMode(), modes: (Object.keys(MODES_H) as ModeH[]).filter((m) => m !== "duel" || total() === 2), paires: enPaires(), choix: l.map((h, i) => { const q = tous().filter((y) => pris.get(cle(y)) === i); return { h, qui: q.map((y) => nomDe(j.gens[y])), libre: q.includes(k) || (q.length ? n > 6 : !plein(k)) }; }), mien: pris.get(moi) ?? -1, bots: lesBots(), botsMin: botsMin(), botsMax: 6 - tables(), pretes: pretes.has(moi), manque: tous().filter((q) => !pretes.has(cle(q))).length, vol: [...j.sono.volumes] as [number, number, number], vite: !!carnet.vite, ...(g?.e && g.e.etape !== "fin" && Date.now() - g.vu < 7 * 864e5 && g.e.gars?.length ? { suite: `${MODES_H[g.e.mode].nom}, manche ${g.e.n + 1}` } : {}), palmares: carnet.record ? `Record : ${carnet.record} $, par ${carnet.de}` : "" }; }
    if (ph === "film" || !e) return { t: "train", ph: "film", hote, passe: !!e }; if (ph === "fin") return { t: "train", ph, hote, fin: fini.map((f, i) => ({ ...f, moi: !!mains[i]?.includes(moi) })), prix, ...commun };
    const x = e, q = mains.findIndex((l) => l.includes(moi)), m = laManche(x.manches[x.n]), J = q < 0 ? null : x.joueurs[q], a = q >= 0 && x.attend.includes(q), occupe = montree !== epoque(x), t = a && tient(q) === k, nq = noms(), n = (l: Etat["gars"][0]["sac"], s: string) => l.filter((y) => y.k === s).length;
    return { t: "train", ph, hote, tour: montree, occupe, etape: x.etape, j: q, aMoi: a, tient: t, ...(a && !t && tient(q) >= 0 ? { qui: nomDe(j.gens[tient(q)]) } : {}), dit: a ? "" : x.attend.length && !occupe ? consigne(x)[0] : "", gars: x.gars.map((g) => ({ h: g.h, j: g.j, qui: nq[g.j], balles: BALLES - g.tirs, bourses: n(g.sac, "bourse"), bijoux: n(g.sac, "bijou"), mallettes: n(g.sac, "mallette"), w: g.w, toit: g.toit })), marshal: x.marshal, long: x.train.length, miens: J?.gars ?? [], manche: { nom: m.nom, n: x.n, sur: x.manches.length, tours: m.tours, tour: x.etape === "plan" ? x.tour : 99, ev: m.ev },
      pile: x.pile.map((c, i) => ({ h: x.gars[c.b].h, a: c.cache && !J?.gars.includes(c.b) && !(["action", "cible"].includes(x.etape) && i <= x.i) ? null : c.a })), ...(J ? { sac: J.gars.map((b) => ({ h: x.gars[b].h, l: x.gars[b].sac.map((y) => ({ k: y.k, v: y.v })), plus: x.gars[b].plus })), main: J.main.map((c, i) => carteV(x, c, i, jouable(x, q, c))) } : {}),
      ...(t && J && !occupe ? { pioche: peutPiocher(x, q) ? min(3, J.pioche.length) : 0, passe: peutPasser(x, q), cache: cachable(x, q), couvre: x.couvre >= 0, ...(x.etape === "place" ? { place: J.gars.map((b) => x.gars[b].h) } : {}), ...(x.etape === "garde" ? { paquet: J.pioche.map((c, i) => carteV(x, c, i, true)).filter((c, i, l) => l.findIndex((y) => y.a === c.a && y.h === c.h && y.de === c.de) === i) } : {}), ...(x.etape === "cible" ? { options: x.choix.map((y) => optionV(x, y)), carte: { a: x.pile[x.i].a, h: x.gars[x.pile[x.i].b].h } } : {}) } : {}), ...commun };
  };
  /** Somebody who comes in the middle: a head first, then a seat the house was keeping, or a hand with somebody else's. */
  const accueille = () => { if (!j.bande) j.gens.forEach((t) => { if (t.la && !t.id && t.vue.t !== "tete") j.montreA(t, { t: "tete", prises: j.gens.flatMap((x) => (x.id ? [x.id] : [])) }); }); if (ph === "quai" || !e) return; for (const k of tous()) { const c = cle(k); if (mains.some((l) => l.includes(c))) continue; const libre = mains.findIndex((l) => !l.length); if (libre >= 0) mains[libre] = [c]; else mains.reduce((a, l) => (l.length < a.length ? l : a)).push(c); garde(); if (M) (M.noms = noms()), M.plaques(e); } };
  let vues: string[] = []; const montre = () => (accueille(), tous()).forEach((k) => { const t = j.gens[k], v = vue(k), s = JSON.stringify(v); if (t.vue.t !== "train" || (t.vue as VueT).ph !== v.ph) (vues[k] = s), j.montreA(t, v); else if (vues[k] !== s) (vues[k] = s), (t.vue = v), j.envoieA(t); });
  const garde = () => { if (e) keep(ENCOURS, e.etape === "fin" ? null : JSON.stringify({ e, mains, vu: Date.now(), plomb } satisfies Garde)); };
  // --- What they ask for ------------------------------------------------------------------------------------------------------------------------
  const agis = (q: number, a: Action): boolean => { if (!e) return false; const l = joue(e, q, a); if (!l.length) return false; for (const v of l) if (v.k === "tir" || (v.k === "balle" && !v.vide)) { const w = e.gars[v.c].j; plomb[w] = (plomb[w] ?? 0) + 1; } file.push(...l), garde(); return true; };
  const recoit = (k: number, r: { tour?: string; a: DitT }) => {
    const a = r.a, qui = cle(k), t = j.gens[k]; if (!a || typeof a !== "object") return;
    if (a.a === "vol") return void (k === j.hote && [0, 1, 2].includes(a.i) && (j.sono.volume(a.i, clamp(Number(a.v) || 0)), a.i === 1 && son("clochette", 0.6), montre())); if (a.a === "vite") return void (k === j.hote && ((carnet.vite = a.oui ? 1 : undefined), note(), M && (M.allure = a.oui ? 1.7 : 1), montre()));
    if (ph === "quai") {
      if (a.a === "mode" && k === j.hote && a.m in MODES_H) { if (a.m === "duel" && total() !== 2) return j.signeA(t, "non"); (mode = a.m), keep("soiree.train.mode", mode), son("papier"); }
      else if (a.a === "bots" && k === j.hote) (bots = clamp(Math.round(Number(a.n) || 0), botsMin(), 6 - tables())), son("pop", 0.4);
      else if (a.a === "melange" && k === j.hote && enPaires()) (teams = equipes(Math.random)), pris.clear(), pretes.clear(), son("carte");
      else if (a.a === "bandit") { const l = affiches(); if (!l[a.i]) return; const d = tous().filter((q) => q !== k && pris.get(cle(q)) === a.i); if (pris.get(qui) === a.i) return; if (d.length ? tous().length <= 6 : plein(k)) return j.signeA(t, "non"); pris.set(qui, a.i); pretes.delete(qui), son("eperons", 0.5); }
      else if (a.a === "pret") { if (pris.get(qui) === undefined) return j.signeA(t, "non"); pretes.has(qui) ? pretes.delete(qui) : pretes.add(qui), son("barillet", 0.5); }
      else if (a.a === "reprend" && k === j.hote) reprend = true; verifie(); return montre();
    }
    if (ph === "fin") return void (a.a === "revanche" || a.a === "encore" || a.a === "rentre" ? (choix = a.a) : 0); if (a.a === "accelere") return void ((vite = true), M && file.length + +(e ? montree !== epoque(e) : 0) && (M.presse = true)); if (!e || ph !== "jeu") return;
    // Said about a moment that has gone: too late.
    const vu = epoque(e); if (r.tour !== vu || montree !== vu) return; const q = mains.findIndex((l) => l.includes(qui)); if (q < 0 || !e.attend.includes(q) || !["place", "garde", "carte", "pioche", "passe", "choix"].includes(a.a)) return; if (tient(q) !== k) return j.signeA(t, "toc"); if (!agis(q, a as Action)) j.signeA(t, "non"); montre();
  };
  /** Posters that no longer exist, two people too many: whatever the last to come in has changed. */
  let forme = ""; const verifie = () => { const f = enPaires() ? "2" : "1"; if (f !== forme) { if (forme) pris.clear(), pretes.clear(); forme = f; } if (tous().length <= 6) { const vus = new Set<number>(); for (const k of tous()) { const p = pris.get(cle(k)); if (p === undefined) continue; if (vus.has(p)) pris.delete(cle(k)), pretes.delete(cle(k)); else vus.add(p); } } const l = tous(); part = l.length > 0 && l.every((q) => pretes.has(cle(q)) && pris.get(cle(q)) !== undefined) && new Set(l.map((q) => pris.get(cle(q)))).size + lesBots() >= 2; };
  // --- The platform: their posters on a wall --------------------------------------------------------------------------------------------------------------
  const quai = (g: G, t: number) => {
    (g.fillStyle = "rgba(38,12,6,.48)"), g.fillRect(0, 0, 1600, 900), (g.textAlign = "center"), (g.textBaseline = "middle"), rye(g, 104), mot(g, "Western Heist", 800, 88, "#ffb648", 20), bit(g, 33, true), mot(g, enPaires() ? "À deux : chacun prend une équipe de deux bandits." : tous().length > 6 ? "À plus de six, on partage les bandits." : "Chacun choisit son bandit.", 800, 166, "#fff0cc", 8);
    const l = affiches(), p2 = enPaires(), W = p2 ? 236 : 210, H = p2 ? 400 : 372; l.forEach((h, i) => {
      const n = p2 ? 3 : 4, r = p2 ? 0 : i < 4 ? 0 : 1, c = p2 ? i : r ? i - 4 : i, nr = p2 ? 3 : r ? 3 : 4, ech = p2 ? 1 : 0.86, lar = p2 ? W * 2 + 34 : W * ech + 38, x = 800 + (c - (nr - 1) / 2) * lar, y = p2 ? 250 : 206 + r * (H * ech + 14), q = tous().filter((k) => pris.get(cle(k)) === i), u = back(clamp(t * 1.8 - i * 0.1)); if (u <= 0) return; void n;
      g.save(), g.translate(x, y), g.rotate(0.022 * sin(i * 4.1) + (q.length ? 0.012 * sin(t * 2 + i) : 0)), g.scale(u * ech * (q.length ? 1.04 : 1), u * ech * (q.length ? 1.04 : 1)); h.forEach((b, k) => { const X = (k - (h.length - 1) / 2) * (W + 4) - W / 2; if (q.length) (g.fillStyle = "rgba(255,206,96,.9)"), g.fillRect(X - 7, -7, W + 14, H + 14); g.drawImage(afficheC(b, W, H, BANDITS[b].mot, `${1000 + LISTE_B.indexOf(b) * 250} $`), X, 0, W, H); });
      if (q.length) { const s = q.slice(0, 3).map((k) => nomDe(j.gens[k])).join(", "); tampon(g, s, 0, H * 0.46, 40), q.every((k) => pretes.has(cle(k))) && (bit(g, 26, true), mot(g, "Prêt", 0, H - 6, "#c8f09a", 9)); } g.restore();
    }); const b = lesBots(); if (b) bit(g, 28, true), mot(g, `Avec ${b} ${b > 1 ? "bandits joués" : "bandit joué"} par la maison`, 800, 878, "#ffe0a0", 8);
  };
  // --- What a round has cost ----------------------------------------------------------------------------------------------------------------------------------
  const trinque = async (x: Etat) => { const p = plomb; (plomb = []), garde(); if (j.mode === "eau" || !p.some((n) => n > 0)) return; const fume = j.mode === "nuage", gare = x.n === x.manches.length - 1, l: string[] = []; p.forEach((n, q) => { if (!mains[q]?.length || !n) return; const w = fume ? (n > 1 ? 1 : 0) : min(3, min(2, n) * (gare ? 2 : 1)); if (!w) return; l.push(`${nomJ(q)} : ${w} ${unite(j.mode, w)}`); tous().forEach((k) => { if (mains[q].includes(cle(k))) doit.set(cle(k), [`${w} ${unite(j.mode, w)}`, x.n]), o.bu(k, w); }); }); if (!l.length) return; M!.mur.titre = { s: gare && !fume ? "Compte double" : "Ça se soigne", sous: l.join("   "), t: 0, d: 3.4 }; son(fume ? "taffe" : "glou", 0.5), montre(), void (Math.random() < 0.6 && dis(fume ? "wh_souffle" : "wh_bois")); await j.attendre(3.3); };
  // --- Everything that happens, in order ----------------------------------------------------------------------------------------------------------------------------
  const vit = async () => {
    const X = e!, m = M!; m.mur.nu = false; m.synchro(X), m.P.range(true); let dernier = j.temps, prochain = 0;
    for (;;) {
      if (file.length) { const bilan = file.some((v) => v.k === "bilan"); montre(); await m.joue(file, X); if (file.length) continue; m.synchro(X); if (bilan) await trinque(X); } if (X.etape === "fin") return;
      const v = epoque(X); if (v !== montree) { if (["plan", "place", "garde"].includes(X.etape)) m.large(); if (X.etape === "garde" || X.etape === "place") m.mur.montre(null); (montree = v), (dernier = j.temps), (prochain = j.temps + 0.9 + Math.random() * 0.9); const [a, b] = consigne(X); (m.mur.invite = a), (m.mur.sousinvite = b); if (X.etape === "cible" && X.choix.some((y) => y.k === "wagon")) m.mur.montre(null); if (X.etape === "place") void dis("wh_place"); else if (X.etape === "garde") void dis("wh_garde"); if (X.etape === "cible") { const w = X.choix.filter((y): y is Extract<Option, { k: "wagon" }> => y.k === "wagon"); if (w.length) m.P.plan(w.length > 2 || Math.max(...w.map((y) => y.w)) - Math.min(...w.map((y) => y.w)) > 2 ? "large" : "wagon", { w: X.pile[X.i].a === "marshal" ? X.marshal : X.poing ? X.gars[X.poing.c].w : X.gars[X.pile[X.i].b].w, toit: w[0].toit, vif: 3 }), w.length && (m.P.cadre = "large"); else if (X.choix[0]?.k === "cible") m.large(); } }
      m.signale(X, X.attend), montre(); if (["manche", "action", "evenement"].includes(X.etape)) { (m.mur.invite = ""), await j.attendre(0.06), agis(-1, { a: "suite" }); continue; }
      let de = j.temps; await j.jusqua(() => {
        if (j.temps - de > 0.7) { (de = j.temps), m.signale(X, X.attend), montre(); if (j.temps - dernier > 50 && X.attend.some((q) => !maison(q))) (dernier = j.temps), void dis("wh_attend"); } if (j.temps > prochain) for (const q of [...X.attend]) if (maison(q)) { const a = robot(X, q, Math.random); (prochain = j.temps + 0.7 / m.allure); if (a && agis(q, a)) break; } return file.length > 0 || epoque(X) !== montree;
      }); (m.mur.invite = m.mur.sousinvite = ""), X.gars.forEach((_, b) => { const y = m.P.E(b); y && (y.lueur = 0); });
    }
  };
  /** Six ways of being remembered. They are worth nothing. */
  const lesPrix = (x: Etat): typeof prix => { const g = x.gars, l: [string, (y: (typeof g)[0]) => number, (n: number) => string][] = [["Roi du plan raté", (y) => y.stats.rate, (n) => `${n} cartes jouées pour rien`], ["Bagarre générale", (y) => y.stats.poings, (n) => `${n} coups de poing`], ["Passoire officielle", (y) => y.recu, (n) => `${n} balles reçues`], ["Doigts de fée", (y) => y.stats.vols, (n) => `${n} butins ramassés`], ["Chouchou du marshal", (y) => y.stats.marshal, (n) => `${n} rencontres`], ["Semelles usées", (y) => y.stats.pas, (n) => `${n} déplacements`]], pris2 = new Map<BanditId, number>(); return l.flatMap(([titre, f, s]) => { const m = Math.max(...g.map(f)), c = g.filter((y) => f(y) === m); if (m < 2 || c.length > 1 || (pris2.get(c[0].h) ?? 0) > 1) return []; pris2.set(c[0].h, (pris2.get(c[0].h) ?? 0) + 1); return [{ h: c[0].h, titre, dit: s(m) }]; }).slice(0, 5); };
  j.montreTetes = false, (j.tablee = true), (j.mini = 1), (j.ecoute = null), j.tableau(null), (j.seuls = j.sobre = true), (j.ligne = 0), j.scene.pose(-600, 884, 0.3), o.fond(null);
  j.entend = (k, r) => { if (r.r === "train") recoit(k, r); else if (r.r === "tete" && !j.gens[k].id && TETES.some((x) => x.id === r.id) && !j.gens.some((x) => x.id === r.id)) (j.gens[k].id = r.id), son("carte"), montre(); }; const pas = battement(j);
  try {
    let P: Plateau; try { P = new Plateau((n) => MODELES[`./heist/m/${n}.bin`]); } catch (x) { console.error(x), tous().forEach((k) => j.montreA(j.gens[k], { t: "mur", mot: "Cet écran ne sait pas afficher Western Heist." })), await j.attendre(5); return false; }
    const N = (M = new MiseH(j, P)); (N.allure = carnet.vite ? 1.7 : 1), (N.mot = (oc, p = 1) => { if (Math.random() < p && !j.sono.parole) void dis(oc); }); P.noir = P.bnoir = 1; let pret = false;
    j.scene.piece = (g) => { const dt = pas(); (P.leger = j.leger()), (P.menue = j.rang() > 3); if (pret) { N.maj(dt), N.dessine(g); if (e?.etape === "cible" && ph === "jeu" && montree === epoque(e)) N.fleches(g, e.choix, j.temps); } else (g.fillStyle = "#1c0f0c"), g.fillRect(0, 0, 1600, 900), write(g, "Le train arrive…", 800, 450, { size: 40, color: "#e6b04a" }); };
    j.temoin = () => ({ jeu: "train", ph, e, file, montree, mains, mise: N, agis, joue: (q: number, a: Action) => agis(q, a), noms: noms(), pris, carnet });
    o.dedans(), montre(); await Promise.race([Promise.all([fontes(), images(), P.pret([-1, 1, 2, 0], ["fantome"], ["couchant"])]), j.attendre(20)]); let premiere = !o.neuve;
    for (;;) {
      const g = lis<Garde>(ENCOURS); let vieux: Garde | null = premiere && g?.e && g.e.etape !== "fin" ? g : null; premiere = false; let joueurs: BanditId[][] | null = revanche;
      if (!vieux && !joueurs) {
        (ph = "quai"), pretes.clear(), (part = reprend = false), (e = null), (montree = ""), (forme = ""); P.pays = "couchant"; P.monte([-1, 1, 2, 0]); (P.vit = P.bvit = 13), (N.mur.nu = true), (N.mur.fin = null), (N.mur.pile = []), (N.mur.plaques = []); P.cadre = "avant", (P.vif = 1), (P.cam = { o: [16, 3, 11], v: [0, 3, 0], f: 0.62 }), (P.bnoir = 0); pret = true; const t0 = j.temps; N.mur.jeu = (q) => quai(q, j.temps - t0); o.fond(musiquesH.titre as Musique), verifie(), montre(), void dis("wh_choix");
        let de = j.temps, foule = ""; await j.jusqua(() => { if (j.temps - de > 0.5) { de = j.temps; const s = tous().join(); if (s !== foule) (foule = s), verifie(); montre(); } return part || reprend; }); if (reprend) vieux = lis<Garde>(ENCOURS); N.mur.jeu = null;
      }
      file = [], (depuis.length = 0), (montree = ""), doit.clear(), remplace.clear(), (revanche = null), N.oublie(), (N.mur.fin = null), (vite = false);
      if (vieux) { (e = vieux.e), (mains = vieux.mains), (plomb = vieux.plomb ?? []); (ph = "film"), montre(); accueille(); await Promise.race([P.pret(e.train.map((w) => w.id), e.gars.map((x) => x.h), [N.pays(e)]), j.attendre(15)]); (N.noms = noms()), (P.pays = N.pays(e)), N.monte(e), (P.bnoir = 0), (P.bvit = 14), (pret = true), N.large(true), (P.vif = 2.4), o.fond((["action", "cible"].includes(e.etape) ? musiquesH.action : musiquesH.plan) as Musique); if (e.etape === "plan" && tours(e)[e.tour] === "tunnel") P.tunnel(true); }
      else {
        if (!joueurs) { const l = affiches(), choisis = [...new Set(tous().map((k) => pris.get(cle(k))!))]; joueurs = choisis.map((i) => l[i]); mains = choisis.map((i) => tous().filter((k) => pris.get(cle(k)) === i).map(cle)); const reste = l.filter((_, i) => !choisis.includes(i)).sort(() => Math.random() - 0.5); for (let i = lesBots(); i > 0 && reste.length; i--) joueurs.push(reste.pop()!), mains.push([]); }
        const md = joueurs[0].length > 1 || mode !== "duel" || joueurs.length !== 2 ? (mode === "duel" ? "classique" : mode) : "duel"; e = nouvelle({ mode: md, joueurs, graine: Math.floor(Math.random() * 2 ** 31) }); (plomb = []), carnet.parties++, note(), garde(); (ph = "film"), montre(); (P.vnoir = 3), (P.bnoir = 1); await Promise.race([P.pret(e.train.map((w) => w.id), e.gars.map((x) => x.h), ["couchant", N.pays(e, 1)]), j.attendre(15)]); (N.noms = noms()); await j.attendre(0.4); (pret = true), (vite = carnet.parties > 1 && joueurs === null);
        await N.film(e, dis as (id: string) => Promise<void>, () => vite); if (!carnet.regle) (carnet.regle = 1), note(); void dis("wh_regle"); o.fond(musiquesH.plan as Musique);
      }
      (ph = "jeu"), await vit();
      // --- The terminus: hands up, bags open
      const X: Etat = e, sc = X.scores!, tot = Math.max(...sc.map((s) => s.total)); prix = lesPrix(X); fini = sc.map((s, q): AfficheV => ({ h: X.joueurs[q].gars.map((b) => X.gars[b].h), nom: nomJ(q), moi: false, gagne: s.gagne, total: s.total, lignes: [{ s: "Bourses", v: s.sacs }, { s: "Bijoux", v: s.bijoux }, { s: "Mallette", v: s.mallettes }, ...(sc.some((y) => y.plus) ? [{ s: "Négociation", v: s.plus }] : []), { s: "Fine gâchette", v: s.prime }] }));
      const roi = sc.find((s) => s.gagne)!; if (tot > carnet.record && mains[roi.j]?.length) (carnet.record = tot), (carnet.de = nomJ(roi.j)); note(), keep(ENCOURS, null); (N.mur.nu = true), N.mur.montre(null), (N.mur.titre = null), (P.vnoir = 3), (P.bnoir = 1), await j.attendre(0.6); N.gare(X, sc.filter((s) => s.gagne).map((s) => s.j)), (P.bnoir = 0), o.fond(musiquesH.fin as Musique), son("sifflet_loco", 0.6), void dis("wh_fin"); (ph = "fin"), (choix = ""), montre(); await j.attendre(2.6); N.mur.fin = { l: fini, prix, t: 0 }; const d = N.mur.dureeFin(), nl = fini[0].lignes.length; for (let i = 0; i < nl; i++) await j.attendre(i ? 1.15 : 1.2), son("piece", 0.6, 0.9 + i * 0.08), fini[0].lignes[i].s === "Fine gâchette" && void dis("wh_tireur"); await j.attendre(Math.max(0.2, d - 1.2 - (nl - 1) * 1.15)); son("tampon" as Son, 0.9), son("applaudit", 0.6), N.podium(X, roi.j), void dis("wh_gagne");
      if (j.mode !== "eau") { const n = j.mode === "nuage" ? 1 : 2; X.joueurs.forEach((_, q) => { if (!sc[q].gagne) tous().forEach((k) => mains[q].includes(cle(k)) && (doit.set(cle(k), [`${n} ${unite(j.mode, n)}`, 999]), o.bu(k, n))); }); }
      montre(); let de = j.temps; await j.jusqua(() => { if (j.temps - de > 1) (de = j.temps), montre(); return !!choix; }, 300); if ((choix as string) === "revanche") { revanche = X.joueurs.map((p) => p.gars.map((b) => X.gars[b].h)); } else if ((choix as string) !== "encore") return true; (P.vnoir = 3), (P.bnoir = 1), (N.mur.fin = null); await j.attendre(0.5);
    }
  } finally {
    M?.P.g.detruit(), vide(), (j.scene.piece = null), (j.temoin = null), (j.entend = null), (j.seuls = j.sobre = j.tablee = false), (j.mini = 2), j.tableau(null), j.sono.tais(), j.scene.pose(300), o.fond(null);
  }
}

