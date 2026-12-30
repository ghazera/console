// The Oubliettes, in the room: who holds which prisoner, whose turn it is, and what must be played before anybody may touch anything again.
import { keep, kept } from "./fil";
import { LOOKS } from "./garde-robe";
import type { Jeu, Tel } from "./jeu";
import { battement } from "./joute";
import { unite } from "./mises";
import { VOIX_O } from "./mots-chateau";
import { maj } from "./outils";
import { back, clamp, min, sin, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import { TETES, type Occasion } from "./textes";
import { BETES, GARDIENS } from "./oubliettes/betes";
import { mini, type Mini } from "./oubliettes/epreuves";
import { HEROS, LISTE_H, type HerosId } from "./oubliettes/heros";
import { Mise, musiques } from "./oubliettes/mise";
import { calque, vide } from "./oubliettes/mur";
import type { Noeud } from "./oubliettes/noeuds";
import { OBJETS } from "./oubliettes/objets";
import { attendus, cibles, joue, MODES_O, nouvelle, peutReposer, possible, utilisables, type Action, type Etat, type Evt, type ModeO } from "./oubliettes/regles";
import { Scene } from "./oubliettes/scene";
import { atlas, coin, facette, fontes, GOTHIQUE, herosG, images, LIVRE } from "./oubliettes/signes";
import type { DitO, MainO, VueO } from "./oubliettes/vue";

export interface AppelO { /** Another escape; or the one that was going on when the page was reloaded. */ neuve: boolean; dedans(): void; fond(m: Musique | null): void; /** So many sips for that chair. */ bu(k: number, n: number): void; marcel(n: number): Promise<void> }
const MODELES = import.meta.glob("./oubliettes/m/*.bin", { query: "?url", eager: true, import: "default" }) as Record<string, string>, CLE = "soiree.donjon", ENCOURS = "soiree.donjon.partie";
/** What is remembered from one night to the next. */
interface Carnet { parties: number; libres: number; portes: number; betes: string[]; objets: string[]; gardiens: string[]; vus: string[]; regle?: 1; records: Partial<Record<ModeO, number>>; enigmes?: number[] }
interface Garde { e: Etat; mains: string[][]; vu: number; perdu: number[] }
const nomDe = (t: Tel) => t.prenom || (t.id ? maj(LOOKS[t.id]?.nom ?? TETES.find((x) => x.id === t.id)!.nom) : "…"), lis = <T,>(k: string): T | null => { try { return JSON.parse(kept(k) ?? "null"); } catch { return null; } };
/** A name for those who come back often. */
const TITRES: [number, string][] = [[0, "Nouveaux venus"], [1, "Pensionnaires"], [3, "Habitués du cachot"], [6, "Rats de donjon"], [10, "Terreurs du geôlier"], [18, "Propriétaires des lieux"]];
const got = (g: G, n: number) => (g.font = `400 ${n}px ${GOTHIQUE}`), liv = (g: G, n: number) => (g.font = `400 ${n}px ${LIVRE}`);

/** Down, and perhaps out. False: this wall cannot show it. */
export async function donjon(j: Jeu, o: AppelO): Promise<boolean> {
  const carnet: Carnet = { parties: 0, libres: 0, portes: 0, betes: [], objets: [], gardiens: [], vus: [], records: {}, ...lis<Carnet>(CLE) }, note = () => keep(CLE, JSON.stringify(carnet)), son = (s: Son, vol = 0.6, rate = 1) => j.sono.jouer(s, { vol, rate }), dis = (x: string, h?: "doute" | "fier" | "joie") => j.dire(j.une(x as Occasion), h).catch((e) => { if (e?.constructor?.name === "Fini") return; throw e; });
  let e: Etat | null = null, file: Evt[] = [], mains: string[][] = [], ph: VueO["ph"] = "cachot", montree = "", serie = 0, noeud: Noeud | null = null, M: Mise | null = null, m: Mini | null = null, vite = false, perdu: number[] = [], choix: "encore" | "rentre" | "" = "", mode: ModeO = (kept("soiree.donjon.mode") as ModeO | null) ?? "rapide", part = false, reprend = false, resultat: string[] = [], libre = false;
  if (!(mode in MODES_O)) mode = "rapide"; const pris = new Map<string, HerosId[]>(), pretes = new Set<string>(), votes: Map<string, number>[] = [], doit = new Map<string, [string, number]>(), depuis: number[] = [];
  // --- Who is there -------------------------------------------------------------------------------------------------------------
  const cle = (k: number) => j.gens[k].qui ?? `chaise ${k}`, la = () => j.gens.flatMap((t, k) => (t.id && !t.parti && t.la ? [k] : [])), tous = () => j.gens.flatMap((t, k) => (t.id && !t.parti ? [k] : [])), seul = () => tous().length < 2;
  /** Those who may act for prisoner `q`; when nobody has been there for a while, whoever is left. */
  const pour = (q: number): number[] => { const l = la().filter((k) => mains[q]?.includes(cle(k))); if (l.length) return (depuis[q] = j.temps), l; return j.temps - (depuis[q] ?? (depuis[q] = j.temps)) > 20 ? la() : []; }, tient = (q: number) => { const l = pour(q); return l.length ? l[(e?.n ?? 0) % l.length] : -1; };
  const noms = () => mains.map((l) => tous().filter((k) => l.includes(cle(k))).map((k) => nomDe(j.gens[k])));
  /** Which moment this is. */
  const epoque = (x: Etat) => { if (x.noeud !== noeud) (noeud = x.noeud), serie++; return [x.n, x.rang, x.etape, x.combat?.tour ?? 0, x.jet?.essai ?? 0, x.jet?.pret.every((y) => y) ? 1 : 0, serie].join("."); };
  // --- What each of them sees ----------------------------------------------------------------------------------------------------------
  const consigne = (x: Etat): string => { const n = x.noeud; switch (x.etape) { case "porte": return x.pile.length ? "Qui ouvre la porte ?" : "Derrière, c’est le gardien. Qui ouvre ?"; case "choix": return "Décidez ensemble"; case "volontaire": return "Qui s’y colle ?"; case "jet": return x.jet!.pret.every((y) => y) ? "Relancer, ou laisser faire" : n?.k === "jet" && n.qui === "groupe" ? "Tous ensemble : lancez" : "Lancez le dé"; case "garde": return "Lancez vos dés. Un seul peut souffler."; case "frappe": return "Frappez"; case "butin": return "Qui prend quoi ?"; default: return ""; } };
  const main = (x: Etat, q: number, k: number): MainO => { const c = x.combat, jt = x.jet, d = x.etape === "frappe" ? c?.des[q] : x.etape === "jet" ? jt?.des[q] : null; return { q, tient: tient(q) === k, qui: tient(q) >= 0 ? nomDe(j.gens[tient(q)]) : "", de: d ? { ...d.f, n: d.n, nul: !!c && c.nul === d.f.t } : null, cibles: cibles(x, q), util: utilisables(x, q), repos: peutReposer(x, q), repose: c?.repos === q, pret: x.etape === "garde" ? !!c?.pret[q] : x.etape === "jet" ? !!jt?.pret[q] : false, fini: x.etape === "frappe" ? !!c?.fini[q] : x.etape === "jet" ? !!jt?.ok[q] : false, vote: votes[q]?.get(cle(k)) ?? -1 }; };
  const vue = (k: number): VueO => {
    const hote = k === j.hote, moi = cle(k), dette = doit.get(moi), commun = dette ? { doit: dette[0], doitDe: dette[1] } : {};
    if (ph === "cachot") { const l = LISTE_H.map((h): [HerosId, string[]] => [h, tous().filter((q) => pris.get(cle(q))?.includes(h)).map((q) => nomDe(j.gens[q]))]), g = lis<Garde>(ENCOURS); return { t: "donjon", ph, hote, mode, pris: l, mes: pris.get(moi) ?? [], seul: seul(), min: 2, max: 4, pretes: pretes.has(moi), manque: tous().filter((q) => !pretes.has(cle(q))).length, vol: [...j.sono.volumes] as [number, number, number], ...(g?.e && !g.e.issue && Date.now() - g.vu < 7 * 864e5 && g.e.gens.length ? { suite: `${MODES_O[g.e.mode].nom}, porte ${g.e.n + 1}` } : {}), ...(carnet.parties ? { connus: { b: [...carnet.betes, ...carnet.gardiens], o: carnet.objets } } : {}), carnet: carnet.parties ? `${carnet.libres} ${carnet.libres > 1 ? "évasions" : "évasion"} sur ${carnet.parties}. Bestiaire ${carnet.betes.length}/${BETES.length}, gardiens ${carnet.gardiens.length}/${GARDIENS.length}, objets ${carnet.objets.length}/${OBJETS.length}.` : "" }; }
    if (ph === "film" || !e) return { t: "donjon", ph: "film", hote }; if (ph === "fin") return { t: "donjon", ph, hote, libre, bilan: resultat, ...commun };
    const x = e, mes = x.gens.map((_, q) => q).filter((q) => pour(q).includes(k)), n = x.noeud;
    return { t: "donjon", ph, hote, tour: montree, occupe: montree !== epoque(x), etape: x.etape, dit: m ? m.regle : consigne(x), gens: x.gens.map((p) => ({ h: p.h, pv: p.pv, max: p.max, sac: p.sac, maux: p.maux })), moi: mes.map((q) => main(x, q, k)), ...(x.etape === "choix" && n?.k === "choix" ? { options: n.l.map((y, i) => ({ dit: y.dit, ok: possible(x, i) })) } : {}), ...(x.combat ? { ennemis: x.combat.l.flatMap((b, i) => (b.mort ? [] : [{ i, nom: [...BETES, ...GARDIENS].find((y) => y.id === b.b)!.nom, b: b.b, s: b.s, deg: b.deg }])) } : {}), ...(x.etape === "butin" ? { butin: x.butin } : {}), ...(m ? { mini: m.vue(k) } : {}), ...commun };
  };
  /** Somebody who comes in the middle: a head first, then a prisoner of whoever has two, or a hand with somebody else's. */
  const accueille = () => { if (!j.bande) j.gens.forEach((t) => { if (t.la && !t.id && t.vue.t !== "tete") j.montreA(t, { t: "tete", prises: j.gens.flatMap((x) => (x.id ? [x.id] : [])) }); }); if (ph === "cachot" || !e) return; for (const k of tous()) { const c = cle(k); if (mains.some((l) => l.includes(c))) continue; const d = mains.findIndex((l, i) => l.length === 1 && mains.some((x, n) => n < i && x.includes(l[0]))); if (d >= 0) mains[d] = [c]; else mains.reduce((a, l) => (l.length < a.length ? l : a)).push(c); garde(), M?.mur.cartes.forEach((x, q) => (x.qui = noms()[q] ?? [])); } };
  let vues: string[] = []; const montre = () => (accueille(), tous()).forEach((k) => { const t = j.gens[k], v = vue(k), s = JSON.stringify(v); if (t.vue.t !== "donjon" || (t.vue as VueO).ph !== v.ph) (vues[k] = s), j.montreA(t, v); else if (vues[k] !== s) (vues[k] = s), (t.vue = v), j.envoieA(t); });
  const garde = () => { if (e) keep(ENCOURS, e.issue ? null : JSON.stringify({ e, mains, vu: Date.now(), perdu } satisfies Garde)); };
  // --- What they ask for ------------------------------------------------------------------------------------------------------------------
  const agis = (q: number, a: Action): boolean => { if (!e) return false; const avant = e.n, l = joue(e, q, a); if (!l.length) return false; for (const x of l) { if (x.k === "pv" && x.n < 0) perdu[x.q] = (perdu[x.q] ?? 0) - x.n; if (x.k === "salle" && !carnet.vus.includes(x.id)) carnet.vus.push(x.id); } if (e.n !== avant) carnet.vus = carnet.vus.slice(-40), note(); file.push(...l), garde(); if (e.etape !== "choix" || l.some((x) => x.k === "choisi")) votes.length = 0; return true; };
  const vote = (k: number, i: number) => { if (!e || !possible(e, i)) return; e.gens.forEach((_, q) => { if (!e || e.etape !== "choix") return; const l = pour(q); if (!l.includes(k)) return; (votes[q] ??= new Map()).set(cle(k), i); const v = l.map((x) => votes[q].get(cle(x))); if (v.some((x) => x === undefined)) return; const n = v.map((x) => v.filter((y) => y === x).length), haut = Math.max(...n), t = votes[q].get(cle(tient(q))), id = n[v.indexOf(t)] === haut ? t! : v[n.indexOf(haut)]!; agis(q, { a: "vote", i: id }); }); };
  const recoit = (k: number, r: { q?: number; tour?: string; a: DitO }) => {
    const a = r.a, qui = cle(k), t = j.gens[k]; if (!a || typeof a !== "object") return;
    if (a.a === "vol") return void (k === j.hote && [0, 1, 2].includes(a.i) && (j.sono.volume(a.i, clamp(Number(a.v) || 0)), a.i === 1 && son("clochette", 0.6), montre()));
    if (ph === "cachot") {
      if (a.a === "mode" && k === j.hote && a.m in MODES_O) (mode = a.m), keep("soiree.donjon.mode", mode), son("papier");
      else if (a.a === "heros" && a.h in HEROS) { const l = pris.get(qui) ?? [], n = tous().length, autres = new Set(tous().filter((q) => q !== k).flatMap((q) => pris.get(cle(q)) ?? [])); if (l.includes(a.h)) pris.set(qui, l.filter((h) => h !== a.h)); else { if ((n < 5 && autres.has(a.h)) || (!autres.has(a.h) && autres.size >= 4)) return j.signeA(t, "non"); pris.set(qui, [...l, a.h].slice(n < 2 ? -2 : -1)); } pretes.delete(qui), son("vis_ch_clefs" as Son, 0.35); }
      else if (a.a === "pret") { if ((pris.get(qui)?.length ?? 0) < (seul() ? 2 : 1)) return j.signeA(t, "non"); pretes.has(qui) ? pretes.delete(qui) : pretes.add(qui), son("verrou", 0.5); }
      else if (a.a === "reprend" && k === j.hote) reprend = true; const l = tous(); part = l.length > 0 && l.every((q) => pretes.has(cle(q))) && new Set(l.flatMap((q) => pris.get(cle(q)) ?? [])).size >= 2; return montre();
    }
    if (ph === "fin") return void (a.a === "encore" ? (choix = "encore") : a.a === "rentre" && (choix = "rentre"));
    if (a.a === "passe") return void ((vite = true), M && (M.vite = true)); if (!e || ph !== "jeu") return;
    if (a.a === "j") return void (m && m.fini === null && m.dit(k, Number(a.x), Number(a.y)));
    // Said about a moment that has gone: too late.
    const vu = epoque(e); if (r.tour !== vu || montree !== vu) return; if (a.a === "vote") return vote(k, a.i), montre(); const q = r.q ?? -1; if (!e.gens[q] || a.a === "jeu" || a.a === "suite" || !pour(q).includes(k)) return; if (tient(q) !== k) return j.signeA(t, "toc");
    if (agis(q, a as Action)) son("pop", 0.3); else j.signeA(t, "non"); montre();
  };
  // --- The first page: six of them, and what their dice are worth ----------------------------------------------------------------------------------
  const cellules = (g: G, t: number) => {
    (g.fillStyle = "rgba(6,4,4,.5)"), g.fillRect(0, 0, 1600, 900), (g.textAlign = "center"), (g.textBaseline = "middle"), got(g, 96), (g.lineWidth = 12), (g.strokeStyle = "rgba(8,5,4,.9)"), g.strokeText("Les Oubliettes", 800, 82), (g.fillStyle = "#f3d58c"), g.fillText("Les Oubliettes", 800, 82), liv(g, 34), (g.fillStyle = "#e8d8b4"), g.fillText(`${MODES_O[mode].nom} : ${MODES_O[mode].dit.toLowerCase()}`, 800, 150);
    const W = 236, l = tous(); LISTE_H.forEach((h, i) => {
      const x = 800 + (i - 2.5) * (W + 18), H = HEROS[h], q = l.filter((k) => pris.get(cle(k))?.includes(h)), on = q.length > 0, y = 196 - (on ? 10 : 0), u = back(clamp(t * 1.6 - i * 0.12)); if (u <= 0) return; g.save(), g.translate(x, y + 250), g.scale(u, u), g.translate(0, -250);
      g.drawImage(calque(`cellule ${h}`, W, 520, (c) => { (c.fillStyle = "rgba(14,9,7,.93)"), coin(c, 2, 2, W - 4, 516, 12), c.fill(), (c.strokeStyle = "rgba(216,178,94,.7)"), (c.lineWidth = 2), c.stroke(), c.save(), coin(c, 12, 12, W - 24, 262, 8), c.clip(), herosG(c, h, 12, 12, W - 24, 262), c.restore(), got(c, 36), (c.textAlign = "center"), (c.fillStyle = "#f3d58c"), c.fillText(H.nom, W / 2, 312); H.de.forEach((f, n) => facette(c, f, W / 2 + ((n % 3) - 1) * 64, 352 + Math.floor(n / 3) * 62, 26)); liv(c, 20), (c.fillStyle = "#e8d8b4"); const mots = H.dit.split(" "), li = [""]; for (const w of mots) { const s = `${li[li.length - 1]} ${w}`.trim(); c.measureText(s).width > W - 26 ? li.push(w) : (li[li.length - 1] = s); } li.slice(0, 3).forEach((s, n) => c.fillText(s, W / 2, 458 + n * 22)); }), -W / 2, 0, W, 520);
      if (on) (g.strokeStyle = H.c), (g.lineWidth = 7), coin(g, -W / 2, 0, W, 520, 12), g.stroke(), got(g, 32), (g.lineWidth = 7), (g.strokeStyle = "rgba(8,5,4,.95)"), (g.textAlign = "center"), q.slice(0, 3).forEach((k, n) => { const s = nomDe(j.gens[k]) + (pretes.has(cle(k)) ? " ✓" : ""); g.strokeText(s, 0, 552 + n * 32), (g.fillStyle = pretes.has(cle(k)) ? "#b6e39a" : "#fff0d0"), g.fillText(s, 0, 552 + n * 32); }); g.restore();
    }); liv(g, 32), (g.fillStyle = "#e8d8b4"), (g.textAlign = "center"), g.fillText(seul() ? "Seul en bas : choisissez deux prisonniers." : l.length > 4 ? "Quatre prisonniers au plus : mettez-vous à plusieurs dessus." : "Chacun son prisonnier. Si l’un tombe, tout le monde tombe.", 800, 860 + 2 * sin(t * 2));
  };
  // --- The night it began ----------------------------------------------------------------------------------------------------------------------------
  const phrase = async (id: string, sc: Scene) => { if (vite) return; const u = j.une(id as Occasion), s = j.sono.texte(u); M!.mur.dis(s); let fini = false; void j.sono.dire(u).then(() => (fini = true)); await j.jusqua(() => fini || vite, 14); void sc; M!.mur.dis(null); };
  const film = async (gens: Etat["gens"]) => {
    const { sc, mur } = M!; (ph = "film"), (vite = false), montre(), (mur.jeu = null), (mur.nu = true), (mur.cartes = []), (mur.invite = ""); await M!.noir(true, 3); await Promise.race([sc.pret("cour"), j.attendre(6)]); [...sc.etres.keys()].forEach((k) => sc.ote(k)), sc.entre("cour", 3), j.sono.musique("orage" as Musique), son("tonnerre", 0.9), (sc.eclair = 1), await M!.noir(false, 0.8); await phrase("och_orage", sc); if (!vite) (sc.eclair = 1), son("tonnerre", 0.7, 0.8), await j.jusqua(() => vite, 1);
    if (!vite) { await M!.noir(true, 1.8), await Promise.race([sc.pret("escalier"), j.attendre(5)]), sc.entre("escalier", 2), j.sono.musique(musiques.titre), void M!.noir(false, 1.2), (sc.blumiere = 0.75); void j.attendre(1.6).then(() => (son("eteint", 0.6), (sc.blumiere = 0.35))).catch(() => 0); await phrase("och_descend", sc), son("eteint", 0.7, 0.8), (sc.blumiere = 0.1), await j.jusqua(() => vite, 0.9); }
    await M!.noir(true, 2.4), await Promise.race([sc.pret("cellules", ["marcel", ...gens.map((p) => p.h)]), j.attendre(8)]); M!.pose(gens), sc.entre("cellules", 4); gens.forEach((_, q) => { const h = M!.H(q); h && ((h.fond = "assis"), h.geste("assis")); }); await M!.noir(false, 1.1); son("vis_ch_clefs" as Son, 0.6, 0.7); await phrase("och_cellules", sc); son("verrou", 0.9, 0.6), (sc.secousse = 0.5), await j.jusqua(() => vite, 0.5), son("pen_porte", 0.8, 0.7); gens.forEach((_, q) => { const h = M!.H(q); h && ((h.fond = "repos"), h.geste("leve")); }); (mur.titre = { s: "Les Oubliettes", sous: "", t: 0, d: 3, gros: true }), son("cloche", 0.6, 0.6); await j.jusqua(() => vite, 2.9); (mur.titre = null), (mur.nu = false); if (!vite || !carnet.regle) (vite = false), await phrase("och_regle", sc);
  };
  // --- Each moment, once everything before it has been seen --------------------------------------------------------------------------------------------------
  const prepare = async (x: Etat) => {
    const { mur, sc } = M!, n = x.noeud, but = n?.k === "jet" ? n : null; mur.invite = ""; if (x.etape !== "choix") mur.choix = null; if (x.etape !== "jet" && x.etape !== "volontaire") mur.epreuve = null; if (x.etape !== "butin") mur.butin = null; if (x.etape !== "frappe" && x.etape !== "jet") sc.des.forEach((d) => (d.fini ||= 0.01));
    switch (x.etape) {
      case "porte": mur.recit = null; await trinque(x); await M!.seuil(x), void M!.prepare(x); if (x.n && Math.random() < 0.3) M!.mot("och_porte"); break;
      case "choix": if (n?.k === "choix") mur.choix = { l: n.l.map((y, i) => ({ s: y.dit, ok: possible(x, i) })), votes: [...x.votes], pris: -1, t: 0, tp: 0 }; break;
      case "volontaire": case "jet": if (!mur.epreuve && but) mur.epreuve = { but: but.but, reste: null, dit: "", t: 0 }; if (mur.epreuve && but) (mur.epreuve.reste = but.qui === "groupe" && x.jet ? [...x.jet.reste] : null), (mur.epreuve.dit = but.qui === "volontaire" ? "Un volontaire." : but.qui === "ouvre" ? `${HEROS[x.gens[x.ouvre].h].nom}, seul.` : but.qui === "groupe" ? "À vous tous, il faut :" : "Chacun pour soi."), but.essais > 1 && (mur.epreuve.dit += ` Essai ${min(but.essais, (x.jet?.essai ?? 0) + 1)} sur ${but.essais}.`); mur.recit = null; break;
      case "garde": if (!carnet.regle) (carnet.regle = 1), note(), await dis("och_combat"); if (x.combat && x.combat.tour > 1) mur.recit = null; break;
      case "butin": mur.butin ??= { l: [...x.butin], t: 0, pris: new Map() }; break;
    } mur.invite = consigne(x);
  };
  const signes = (x: Etat) => { const l = attendus(x), c = x.combat, v = M!.mur.choix; v && (v.votes = [...x.votes]); M!.signes((q) => (["garde", "jet", "choix", "frappe"].includes(x.etape) ? (c?.repos === q ? "repos" : l.includes(q) ? "attend" : "pret") : "")); };
  /** What the last room has cost: drunk at the door, never more than two at once. */
  const trinque = async (x: Etat) => { if (j.mode === "eau" || !perdu.some((n) => n > 0)) return void (perdu = []); const fume = j.mode === "nuage", l: string[] = []; x.gens.forEach((p, q) => { const w = perdu[q] ?? 0, n = fume ? (w > 3 ? 1 : 0) : w > 3 ? 2 : w > 0 ? 1 : 0; if (!n) return; l.push(`${HEROS[p.h].nom} : ${n} ${unite(j.mode, n)}`); tous().forEach((k) => { if (!mains[q].includes(cle(k)) || doit.get(cle(k))?.[1] === x.n) return; doit.set(cle(k), [`${n} ${unite(j.mode, n)}`, x.n]), o.bu(k, n); }); }); (perdu = []), garde(); if (!l.length) return; M!.mur.dis(l.join("   ")), M!.mur.recit && (M!.mur.recit.fini = true), son(fume ? "taffe" : "glou", 0.5), montre(); if (Math.random() < 0.18) M!.mot("och_bois"); await j.attendre(2.2), M!.mur.dis(null); };
  const petite = async (x: Extract<Noeud, { k: "jeu" }>): Promise<boolean> => { const { mur } = M!; mur.recit = null; let bouge = false; m = mini(x.j, x.dur, { gens: () => la(), nom: (k) => nomDe(j.gens[k]), son: (s, v = 0.6, r = 1) => son(s, v, r), change: () => (bouge = true), graine: carnet.enigmes }); const jeu = m; mur.titre = { s: jeu.nom, sous: jeu.regle, t: 0, d: 3.4 }; await j.attendre(3.4); let t0 = j.temps; (mur.jeu = (g) => jeu.peint(g, j.temps)), (mur.invite = jeu.regle), montre(); while (jeu.fini === null) { await j.jusqua(() => j.temps - t0 > 0.03); const dt = min(0.1, j.temps - t0); (t0 = j.temps), jeu.maj(dt); if (bouge) (bouge = false), montre(); } await j.attendre(0.7); (m = null), (mur.jeu = null), (mur.invite = ""); return jeu.fini; };
  // --- Everything that happens, in order --------------------------------------------------------------------------------------------------------------------------
  const vit = async () => {
    const X = e!; M!.synchro(X, noms()), (M!.mur.nu = false);
    for (;;) {
      if (file.length) { montre(); while (file.length) await M!.joue(file, X); M!.synchro(X, noms()); }
      if (X.issue) break; const v = epoque(X); if (v !== montree) { if (X.etape !== "recit" && X.etape !== "jeu") await prepare(X); montree = epoque(X); } if (file.length) continue; signes(X), montre();
      if (X.etape === "recit") { await j.attendre(0.15), agis(0, { a: "suite" }); continue; } if (X.etape === "jeu" && X.noeud?.k === "jeu") { const ok = await petite(X.noeud); agis(0, { a: "jeu", ok }); continue; }
      let de = j.temps; await j.jusqua(() => { if (j.temps - de > 1) (de = j.temps), signes(X), montre(); return file.length > 0 || epoque(X) !== montree; });
    }
  };
  j.montreTetes = false, (j.tablee = true), (j.mini = 1), (j.ecoute = null), j.tableau(null), (j.seuls = j.sobre = true), (j.ligne = 0), j.scene.pose(-600, 884, 0.3), o.fond(null);
  j.entend = (k, r) => { if (r.r === "donjon") recoit(k, r); else if (r.r === "tete" && !j.gens[k].id && TETES.some((x) => x.id === r.id) && !j.gens.some((x) => x.id === r.id)) (j.gens[k].id = r.id), son("carte"), montre(); }; const pas = battement(j);
  try {
    let sc: Scene; try { sc = new Scene(atlas(), (n) => MODELES[`./oubliettes/m/${n}.bin`]); } catch (x) { console.error(x), tous().forEach((k) => j.montreA(j.gens[k], { t: "mur", mot: "Cet écran ne sait pas afficher les Oubliettes." })), await j.attendre(5); return false; }
    const N = (M = new Mise(j, sc)); (N.voix = (s) => VOIX_O.get(s) ?? null), (N.mot = (oc, p = 1) => { if (Math.random() < p && !j.sono.parole) void dis(oc); }); sc.noir = sc.bnoir = 1;
    j.scene.piece = (g) => { const dt = pas(); (sc.leger = j.leger()), (sc.menue = j.rang() > 3), N.maj(dt); if (sc.salle) N.dessine(g); else (g.fillStyle = "#070505"), g.fillRect(0, 0, 1600, 900), N.mur.peins(g, null), write(g, "On descend…", 800, 450, { size: 40, color: "#c9a662" }); };
    j.temoin = () => ({ jeu: "donjon", ph, e, file, montree, mains, mise: N, mini: m, agis, joue: (q: number, a: Action) => agis(q, a), noms: noms(), fin: (i: "libre" | "mort") => { if (e) (e.issue = i), (e.etape = "fin"), file.push({ k: "fin", issue: i, q: 0 }); } });
    await Promise.race([Promise.all([fontes(), images()]), j.attendre(8)]); o.dedans(); let premiere = !o.neuve;
    for (;;) {
      const g = lis<Garde>(ENCOURS); let vieux: Garde | null = premiere && g?.e && !g.e.issue ? g : null; premiere = false;
      if (!vieux) {
        (ph = "cachot"), pretes.clear(), (part = reprend = false), (e = null), (montree = ""); await Promise.race([sc.pret("cellules", ["marcel"]), j.attendre(8)]); [...sc.etres.keys()].forEach((k) => sc.ote(k)), sc.entre("cellules", 4), sc.marcel(-6.2, 0.6), (N.mur.nu = true), (N.mur.cartes = []); const t0 = j.temps; (N.mur.jeu = (q) => cellules(q, j.temps - t0)), o.fond(musiques.titre), montre(), await N.noir(false, 1.5), void dis("och_choix");
        let de = j.temps, foule = tous().join(); await j.jusqua(() => { if (j.temps - de > 0.5) { de = j.temps; const s = tous().join(); if (s !== foule) (foule = s), (part = false); montre(); } return part || reprend; }); if (reprend) vieux = lis<Garde>(ENCOURS); N.mur.jeu = null;
      }
      file = [], (perdu = []), (depuis.length = 0), (montree = ""), doit.clear();
      if (vieux) { (e = vieux.e), (mains = vieux.mains), (perdu = vieux.perdu ?? []); const la2 = tous().map(cle); la2.filter((q) => !mains.some((l) => l.includes(q))).forEach((q) => { const l = mains.map((z, i) => [z.filter((y) => la2.includes(y)).length, i]).sort((a, b) => a[0] - b[0])[0][1]; mains[l].push(q); }); await N.reprend(e); }
      else { const l = LISTE_H.filter((h) => tous().some((k) => pris.get(cle(k))?.includes(h))); mains = l.map((h) => tous().filter((k) => pris.get(cle(k))?.includes(h)).map(cle)); e = nouvelle({ mode, heros: l, graine: Math.floor(Math.random() * 2 ** 31), sans: carnet.vus.slice(-30), gardiens: carnet.gardiens.slice(-4) }); (N.e = e), carnet.parties++, note(), garde(), await film(e.gens); }
      (ph = "jeu"), (N.e = e), await vit();
      // --- Out; or not
      const X: Etat = e; (libre = X.issue === "libre"), (carnet.libres += libre ? 1 : 0), (carnet.portes += X.n), (carnet.betes = [...new Set([...carnet.betes, ...X.stats.tues])]), (carnet.objets = [...new Set([...carnet.objets, ...X.stats.objets])]), (carnet.gardiens = [...new Set([...carnet.gardiens.filter((b) => !X.stats.gardiens.includes(b)), ...X.stats.gardiens])]), (carnet.records[X.mode] = Math.max(carnet.records[X.mode] ?? 0, X.score)), note(), keep(ENCOURS, null);
      const vaillant = X.gens.reduce((a, p) => (p.coups > a.coups ? p : a)), titre = [...TITRES].reverse().find(([n]) => carnet.libres >= n)![1]; resultat = [`${X.n} ${X.n > 1 ? "portes ouvertes" : "porte ouverte"}, ${X.stats.tues.length} ${X.stats.tues.length > 1 ? "monstres tombés" : "monstre tombé"}`, `${HEROS[vaillant.h].nom} a porté ${vaillant.coups} ${vaillant.coups > 1 ? "coups" : "coup"}`, `Score : ${X.score}. Record : ${carnet.records[X.mode]}`, `Vous êtes : ${titre}`];
      if (j.mode !== "eau" && !libre) { const n = j.mode === "nuage" ? 1 : 2; tous().forEach((k) => (doit.set(cle(k), [`${n} ${unite(j.mode, n)}`, 999]), o.bu(k, n))), resultat.push(`Chacun : ${n} ${unite(j.mode, n)}`); } if (libre && j.mode !== "eau") resultat.push("Marcel boit la sienne, et celle du gardien"), void o.marcel(2).catch(() => 0);
      (ph = "fin"), (choix = ""), (N.mur.nu = true), (N.mur.titre = null); const t1 = j.temps; N.mur.jeu = (q) => { const u = j.temps - t1; (q.fillStyle = `rgba(6,4,4,${0.55 * clamp(u)})`), q.fillRect(0, 0, 1600, 900), (q.textAlign = "center"), (q.textBaseline = "middle"), got(q, 110), (q.fillStyle = libre ? "#f3d58c" : "#d8452e"), q.fillText(libre ? "Évadés" : "Oubliés", 800, 230); resultat.forEach((s, i) => { (q.globalAlpha = clamp(u * 2 - 0.6 - i * 0.5)), liv(q, 42), (q.fillStyle = "#f4e7c9"), q.fillText(s, 800, 370 + i * 64); }), (q.globalAlpha = 1); }; void N.noir(false, 1); montre(), void dis(libre ? "och_libre" : "och_mort");
      let de = j.temps; await j.jusqua(() => { if (j.temps - de > 1) (de = j.temps), montre(); return !!choix; }, 300); if ((choix as string) !== "encore") return true; N.mur.jeu = null, (N.mur.ennemis = []), await N.noir(true, 2);
    }
  } finally {
    M?.sc.g.detruit(), vide(), (j.scene.piece = null), (j.temoin = null), (j.entend = null), (j.seuls = j.sobre = j.tablee = false), (j.mini = 2), j.tableau(null), j.sono.tais(), j.scene.pose(300), o.fond(null);
  }
}
