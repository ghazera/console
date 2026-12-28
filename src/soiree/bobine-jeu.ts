// Five nights in an empty cinema, from the first cartoon to the last picture: the clock, the noises, who gets caught, and what it costs.
import { ENVIES, Garde, HEURES, NUITS, PIECE, type Cauchemar, type Envie, type Fait } from "./bobine";
import { oublieDecors, passage, poste } from "./bobine-decors";
import { carton, court, dehors, DUREE_SAUT, fenetre, oubliePellicule, pasLa, pellicule, poupee, saut, type Court } from "./bobine-films";
import { iris, type Monstre } from "./bobine-gens";
import type { Frisson } from "./bobine-vie";
import { B, boite, G2, G4, G5, N, rond, trace } from "./gomme";
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { unite } from "./mises";
import { choisir } from "./outils";
import { back, clamp, cos, exp, floor, lerp, max, min, PI, pick, random, sin, smooth, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import type { Mode, Occasion } from "./textes";
import { toileDe } from "./traits";
import type { Vue } from "./vues";

export interface AppelB { bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
export interface BilanB { nuits: number; marcel: number; fini: boolean }
type VB = Extract<Vue, { t: "bobine" }>;
const NOMS_NUIT = ["Première nuit", "Deuxième nuit", "Troisième nuit", "Quatrième nuit", "Dernière nuit", "Sixième nuit"], FILMS: [Court, Occasion[]][] = [["danse", ["speaker_danse", "speaker_danse2", "speaker_danse3"]], ["studio", ["speaker_studio", "speaker_studio2", "speaker_studio3"]], ["fete", ["speaker_fete", "speaker_fete2", "speaker_fete3"]], ["petits", ["speaker_petits", "speaker_petits2"]], ["film", ["speaker_film", "speaker_film2"]]];
const AIRS: Musique[] = ["garde", "garde", "foire", "berceaux", "projo", "projo"], REGLES: Record<Monstre, Occasion> = { sourire: "bob_sourire", cocotte: "bob_cocotte", asticots: "bob_asticots", brouillon: "bob_brouillon", hector: "bob_hector", boniface: "bob_boniface", nourrice: "bob_nourrice", fin: "bob_fin" };
const CRIS: Record<Monstre | "noir", Son> = { sourire: "cri_sourire", cocotte: "cri_poule", asticots: "rampe", brouillon: "cri_crayon", hector: "cri_cheval", boniface: "cri_cochon", nourrice: "cri_nourrice", fin: "cri_fin", noir: "cri_sourire" };
/** What being caught costs each of you; the one who could have done something, one more. */
const PEINE: Record<Mode, number> = { verre: 2, nuage: 1, eau: 2 };
/** In the order of FIL. */
export const filme = (g: Garde): number[] => { const r = (x: number) => Math.round(x * 100) / 100, a = g.asticots; return [g.heure, r(g.courant), g.cam, +g.ecran, r(g.neige), g.la("sourire") ? g.sourire.ou : 99, g.la("asticots") && a.dort <= 0 ? a.tuyau : -1, r(a.u), r(g.hector.boite), !g.la("hector") ? 0 : g.hector.galop ? 2 + g.hector.c : 1, g.boniface.la ? ENVIES.indexOf(g.boniface.envie) : -1, g.lits.qui, +g.lits.faux, r(g.fin.lumiere), +g.portes[0] + 2 * +g.portes[1], +g.lampes[0] + 2 * +g.lampes[1], r(g.volee), g.brouillon.la ? r(g.brouillon.fini) + 0.01 : 0, r(g.brouillon.gomme[0]), r(g.brouillon.gomme[1]), r(g.pieces[0]), r(g.pieces[1]), r(g.panne), r(g.nourrice.la), g.yeux]; };

export async function bobine(j: Jeu, h: AppelB): Promise<BilanB> {
  const CLE = "soiree.bobine", ids = [j.nom(0), j.nom(1)] as [ReturnType<Jeu["nom"]>, ReturnType<Jeu["nom"]>], pas = battement(j), son = (s: Son, vol = 0.7, rate = 1, pan = 0, apres = 0) => j.sono.jouer(s, { vol, rate, pan, apres });
  const note = JSON.parse(kept(CLE) ?? "{}") as { nuit?: number; fini?: boolean; prises?: number }, garde_ = () => keep(CLE, JSON.stringify(note)), bilan: BilanB = { nuits: 0, marcel: 0, fini: false };
  let plan: "film" | "carton" | "poste" | "saut" | "dehors" | "vide" = "vide", planDe = j.temps, carte: { titre: string; sous: string; eux?: number[] } = { titre: "", sous: "" }, projete: { k: Court; n: number; de: number } = { k: "danse", n: 0, de: 0 }, g = new Garde(0), court2 = false, gel = 0, tremble = 0, attaque: Monstre | "noir" = "sourire", attaqueDe = 0, sang = 0, etape = "entree", usure = 0.35, blanc = 0, releve = -9, teinte = 0, frisson: Frisson | null = null, prochain = 0;
  const vantail: [number, number] = [0, 0], lueur: [number, number] = [0, 0], vers = (p: typeof plan) => ((plan = p), (planDe = j.temps), (peintDe = -1));
  const boucles: ReturnType<Jeu["sono"]["boucle"]>[] = [], tourne = (l: Son[], pan = 0) => { const b = j.sono.boucle(l, 0, 1, pan); boucles.push(b); return b; };
  let poule: ReturnType<typeof tourne> | null = null, boite2: ReturnType<typeof tourne> | null = null, crayon: ReturnType<typeof tourne> | null = null; const silence = () => { boucles.splice(0).forEach((b) => b.coupe()), (poule = boite2 = crayon = null); };
  // The picture is painted twelve times a second, like theirs; the film it is on moves all the time.
  const feuille = toileDe(1600, 900, () => 0), fg = feuille.getContext("2d")!; let peintDe = -1;
  const peint = (t: number) => {
    const u = t - planDe; fg.save(), (fg.globalAlpha = 1);
    if (plan === "film") court(fg, projete.k, projete.n, t - projete.de, t, ids);
    else if (plan === "carton") { carton(fg, u, carte.titre, carte.sous, carte.eux && { haut: -170 }); carte.eux?.forEach((n, i) => { const x = i ? 1210 : 390; fg.save(), fg.translate(x, 740), fg.scale(0.95, 0.95), poupee(fg, ids[i], i, t, { joie: -0.9, danse: 0.12 }), fg.restore(), write(fg, `${n} ${unite(j.mode, n)}`, 800 + (i ? 1 : -1) * 150, 610, { size: 58, w: 270, rows: 2, color: B }); }); }
    else if (plan === "poste") {
      poste(fg, { g, t, vantail, lueur, vie: frisson }); const o = g.nourrice;
      if (g.la("fin")) iris(fg, 800, 430, lerp(120, 1060, smooth(g.fin.lumiere / 100)), t, { dents: clamp(1.15 - g.fin.lumiere / 85), opaque: 0.97 });
      if (o.la) { pasLa(fg, 0.42 * clamp(o.la / 2)); if (o.la > 2.2) passage(fg, (o.la - 2.2) / 5.8, t, clamp((o.la - 3.4) / 1.4) * (o.la > 5.6 ? 0.2 : 0.9)); }
      if (g.panne) noirTotal(fg, g.panne, t);
      tableau(fg, t);
    } else if (plan === "saut") poste(fg, { g, t, vantail, lueur, vie: frisson }), saut(fg, attaque, t - attaqueDe, t);
    else if (plan === "dehors") dehors(fg, u, t, ids, note.fini === true, teinte);
    else (fg.fillStyle = "#060506"), fg.fillRect(0, 0, 1600, 900);
    if (releve > -9 && t - releve < 3.4) { const k = back(clamp((t - releve) * 3)) * clamp((3.4 - t + releve) * 4); pasLa(fg, 0.6 * min(1, k)), fg.save(), fg.translate(800, 430), fg.scale(k, k); for (const i of DEUX) fg.save(), fg.translate(i ? 260 : -260, 190), fg.scale(1.2, 1.2), poupee(fg, ids[i], i, t, { danse: 0.3, joie: 0 }), fg.restore(), write(fg, g.yeux === i ? "LES YEUX" : "LES MAINS", i ? 260 : -260, 252, { size: 54, color: B }); write(fg, "La relève", 0, -280, { size: 120, color: B }), fg.restore(); }
    fg.restore();
  };
  /** Nothing left but him, and what he hums. */
  const noirTotal = (o: G, p: number, t: number) => { pasLa(o, 0.93 * clamp(p * 1.4)); if (p < 3) return; const u = clamp((p - 3) / 7), on = sin(t * 5.2) > -0.35 + 0.5 * sin(t * 1.7); if (!on) return; const y = 372, k = 0.5 + 0.5 * u; for (const s of [-1, 1]) (o.fillStyle = `rgba(243,238,225,${k})`), o.beginPath(), o.arc(212 + s * 20, y, 6.5, 0, 7), o.fill(); for (let i = 0; i < 11; i++) (o.fillStyle = `rgba(243,238,225,${k * clamp(u * 11 - i + 2)})`), o.beginPath(), o.rect(212 - 62 + i * 11.4, y + 34 + 14 * (1 - ((i - 5) / 5) ** 2), 9.4, 17), o.fill(); };
  /** The clock, the meter, and who has which job. */
  const tableau = (o: G, t: number) => {
    const c = g.courant / 100, bas = g.courant < 25 && !g.panne; boite(o, 590, 768, 420, 160, 24, "#8a8276", 6), boite(o, 806, 783, 184, 76, 10, "#171313", 5), write(o, `${g.heure} h`, 898, 821, { size: 60, color: B }); for (let i = 0; i < 6; i++) boite(o, 806 + i * 31.4, 868, 27, 11, 4, G4, 2), i <= g.heure && boite(o, 806 + i * 31.4, 868, 27 * (i < g.heure ? 1 : clamp((g.t / g.n.duree) * HEURES - i)), 11, 4, B, 0);
    // An old dial, with a needle that trembles.
    o.save(), o.translate(696, 850), o.beginPath(), o.arc(0, -6, 66, PI, 2 * PI), o.closePath(), (o.fillStyle = "#e6dfcf"), o.fill(), (o.strokeStyle = N), (o.lineWidth = 5), o.stroke(); o.beginPath(), o.arc(0, -6, 56, PI, PI + 0.25 * PI), (o.strokeStyle = N), (o.lineWidth = 12), (o.lineCap = "butt"), o.stroke(); const a = PI + PI * clamp(c) + 0.02 * sin(t * 31) * g.conso; trace(o, 6, bas && t % 0.5 < 0.25 ? G2 : N, 0, -6, 56 * cos(a), -6 + 56 * sin(a)), rond(o, 0, -6, 8, 8, N, 0); const n = min(6, Math.round(g.conso / 0.55)); for (let i = 0; i < 6; i++) rond(o, -75 + i * 30, 22, 8, 8, i < n ? B : G4, 3); o.restore();
    for (const i of DEUX) { const x = i ? 1524 : 76; o.save(), o.globalAlpha = 1, rond(o, x, 830, 62, 62, G5, 6), o.beginPath(), o.arc(x, 830, 58, 0, 7), o.clip(), o.translate(x, 1010), o.scale(0.84, 0.84), poupee(o, ids[i], i, t, { joie: c < 0.25 ? -0.6 : -0.1 }), o.restore(); if (sang > 0) o.save(), (o.globalAlpha = 0.6), rond(o, x, 830, 62, 62, N, 0), o.restore(); o.save(), o.translate(i ? 1430 : 170, 850), metier(o, g.yeux === i ? 0 : 1), o.restore(); }
  };
  const metier = (o: G, r: 0 | 1) => { rond(o, 0, 0, 34, 34, B, 5); if (!r) o.beginPath(), o.moveTo(-22, 0), o.quadraticCurveTo(0, -20, 22, 0), o.quadraticCurveTo(0, 20, -22, 0), o.closePath(), (o.strokeStyle = N), (o.lineWidth = 5), o.stroke(), rond(o, 0, 0, 7, 7, N, 0); else boite(o, -15, -20, 30, 40, 3, G2, 4), trace(o, 3, N, -15, -7, 15, -7), trace(o, 3, N, -15, 6, 15, 6); };
  const decor = (o: G) => {
    const t = j.temps, dt = pas(), leger = j.leger();
    if (court2 && plan === "poste") { if (gel > 0) gel -= dt; else g.pas(dt); evenements(), bruits(dt); }
    for (const c of [0, 1] as const) (vantail[c] = lerp(vantail[c], +g.portes[c], 1 - exp(-dt * 16))), (lueur[c] = lerp(lueur[c], g.lampes[c] ? 0.8 + 0.2 * random() : 0, 1 - exp(-dt * 30)));
    if (t - peintDe > (plan === "saut" ? 0.03 : leger ? 0.12 : 0.078) || t < peintDe || peintDe < 0) (peintDe = t), peint(t);
    tremble = max(0, tremble - dt); o.save(), (o.fillStyle = "#060506"), o.fillRect(-1600, -900, 4800, 2700), fenetre(o, t, plan === "dehors" ? 0.3 : 1); if (tremble > 0) o.translate((random() - 0.5) * 44 * tremble, (random() - 0.5) * 34 * tremble); o.drawImage(feuille, -8, -6, 1616, 912), o.restore();
    pellicule(o, t, plan === "dehors" ? 0.1 : usure, leger); if (blanc > 0) (blanc = max(0, blanc - dt * 1.6)), (o.fillStyle = `rgba(243,238,225,${blanc})`), o.fillRect(-20, -20, 1640, 940);
  };
  // --- What the telephones know ------------------------------------------------------------------------------------------
  let phs: [VB, VB] = [{ t: "bobine", ph: "mur", mot: "" }, { t: "bobine", ph: "mur", mot: "" }], dernierFil = 0;
  const montre = (f: Partial<VB> | ((i: Qui) => Partial<VB>)) => { phs = DEUX.map((i) => ({ t: "bobine", ph: "mur", mot: "", ici: i, ...(typeof f === "function" ? f(i) : f) })) as typeof phs; DEUX.forEach((i) => j.montre(i, phs[i])); }, change = (i: Qui, p: Partial<VB>) => { Object.assign(phs[i], p), j.change(i, p as Partial<Vue>); }, mur = (mot = "Regardez l’écran.", passe = false) => montre({ ph: "mur", mot, passe });
  const dire = (o: Occasion, tel = false) => j.dire(j.une(o), undefined, undefined, tel ? "telephone" : undefined).catch(() => 0), glisse = (o: Occasion, tel = false) => { if (!j.sono.parole) void dire(o, tel); };
  const boit = (n: number, i: Qui) => { h.bu(i, n), j.signe(i, "toc"), change(i, { doit: `${n} ${unite(j.mode, n)}`, doitDe: (phs[i].doitDe ?? 0) + 1 }); };
  let assez = [false, false]; const libre = () => { assez = [false, false]; j.ecoute = (i, q) => { if (q.r === "bobine" && q.a === "passe" && !assez[i]) (assez[i] = true), j.signe(i, "oui"), change(i, { pret: true }), assez[0] && assez[1] && j.sono.tais(); }; }, passe = () => assez[0] && assez[1];
  const releves = (i: Qui): Partial<VB> => ({ ph: "poste", role: g.yeux === i ? 0 : 1, nuit: g.no, plans: g.n.plans, gens: g.n.gens.map(([m]) => m), cout: `1 ${unite(j.mode, 1)}`, mot: "" });
  const agit = (i: Qui, q: Parameters<NonNullable<Jeu["ecoute"]>>[1]) => {
    if (q.r === "bouge") return void (g.nourrice.la > 0 && g.bouge(i, clamp(+q.e || 0, 0, 40) / 3.2)); if (q.r !== "bobine" || !court2) return;
    const x = +(q.x ?? 0) || 0, y = +(q.y ?? 0) || 0, yeux = g.yeux === i, c = (x ? 1 : 0) as 0 | 1;
    if (q.a === "pose") return void g.pose(i, !!x); if (q.a === "frotte") return void g.frotte(i, clamp(x, 0, 0.2));
    if (q.a === "remonte") { if (yeux || g.la("fin")) g.remonte(clamp(x, 0, 12)); return; }
    if (q.a === "piece") { if ((g.courant < 40 || g.panne) && g.piece(i, PIECE[j.mode])) boit(1, i), son("piece_compteur", 0.8), glisse(j.mode === "nuage" ? "bob_piece_nuage" : "bob_piece_verre", true); return; }
    if (yeux) { if (q.a === "cam") g.regarde(floor(clamp(x, 0, 3))); else if (q.a === "ecran") g.allume(!!x); return; }
    if (q.a === "porte") { const v = !!y; if (g.panne || g.portes[c] === v) return; g.porte(c, v), son(v ? "volet_bas" : "volet_haut", 0.75, 1, c ? 0.6 : -0.6); if (v) tremble = max(tremble, 0.16); }
    else if (q.a === "lampe") { const v = !!y, a = g.lampes[c]; g.lampe(c, v); if (g.lampes[c] && !a) son("ampoule_on", 0.55, 1, c ? 0.6 : -0.6); } else if (q.a === "souffle") g.souffle(floor(clamp(x, 0, 2))); else if (q.a === "berce") g.berce(floor(clamp(x, 0, 5))); else if (q.a === "sert" && (ENVIES as readonly string[]).includes(q.q ?? "")) g.sert(q.q as Envie);
  };
  // --- What is heard ---------------------------------------------------------------------------------------------------------
  let gensLa = new Set<Monstre>(), souffleDe = 0;
  const evenements = () => {
    for (const f of g.faits.splice(0)) {
      const p = f.c === undefined ? 0 : f.c ? 0.65 : -0.65; fait(f, p);
      if (f.k === "pris") return;
    }
    const t = j.temps; if (t - dernierFil > 0.12 || t < dernierFil) { dernierFil = t; const film = filme(g); DEUX.forEach((i) => j.film(i, { film, tours: [], mousse: 0, faits: [] })); }
  };
  const fait = (f: Fait, p: number) => {
    switch (f.k) {
      case "pas": if (f.qui === "asticots") son("rampe", 0.5, 1, ((f.n ?? 1) - 1) * 0.7); else { son("pas_gomme", 0.22 + 0.5 * (f.n ?? 0), 1, -0.6); if ((f.n ?? 0) > 0.4 && random() < 0.5) glisse("sourire_loin"); } break;
      case "arrive": son("pas_gomme", 0.95, 1.12, p), (souffleDe = j.temps); break;
      case "toque": son("toc_volet", 0.85, 1, p); break;
      case "repart": if (f.qui === "sourire") son("pas_gomme", 0.4, 0.92, p, 0.3), random() < 0.6 && glisse("sourire_ferme"); else if (f.qui === "cocotte") son("poule3", 0.55, 0.9, p); else if (f.qui === "hector") son("galop", 0.3, 1.25, p); break;
      case "silence": poule?.regle(0); break;
      case "chante": poule ??= tourne(["poule1", "poule2", "poule3"], 0.65); break;
      case "souffle": son("coup_air", 0.75, 1, ((f.n ?? 1) - 1) * 0.6); break;
      case "vole": son("ampoule_vole", 0.9), DEUX.forEach((i) => j.signe(i, "non")); break;
      case "crayon": crayon = tourne(["crayon_mur"]), DEUX.forEach((i) => j.signe(i, "toc")); break;
      case "gomme": crayon?.coupe(), (crayon = null), son("gommage", 0.8); break;
      case "galop": son("galop", 0.95, 1, p), (tremble = max(tremble, 0.3)); break;
      case "faim": son("cochon_faim", 0.85); break;
      case "mange": f.n ? son("cochon_mange", 0.9) : (son("cochon_faim", 1, 0.8), (tremble = 0.3)); break;
      case "pleure": son("bebe_vieux", 0.75, g.lits.faux ? 0.72 : 1, ((f.n ?? 0) % 3) * 0.5 - 0.5); break;
      case "berce": son("poule1", 0.12, 1.5); break;
      case "mord": son("bebe_mord", 1), (tremble = 0.5), j.signe(g.mains, "non"); break;
      case "entre": son("ronde", 1), poule?.regle(0), boite2?.regle(0), h.fond("sourd"); break;
      case "sort": h.fond(AIRS[g.no]); break;
      case "casse": son("neon", 0.6), son("murmures", 0.4); break;
      case "noir": son("noir_total", 1), (tremble = 0.25), poule?.regle(0), boite2?.regle(0), crayon?.regle(0), f.qui ? son("iris_dents", 0.9) : (h.fond(null), glisse("bob_noir", true)); break;
      case "lumiere": if (f.qui !== "fin" && !g.panne) h.fond(AIRS[g.no]); break;
      case "heure": son("cloche_nuit", 0.6); if (f.n === 5) glisse("bob_cinq", true); break;
      case "releve": (releve = j.temps), (gel = 4.2), son("bobine_part", 0.6), DEUX.forEach((i) => j.montre(i, Object.assign(phs[i], releves(i), { mot: "" }))), void j.jusqua(() => !j.sono.parole, 3).then(() => dire("bob_releve", true)).catch(() => 0); break;
    }
  };
  /** Those who are new tonight are introduced, once in a lifetime, then once in a while. */
  const accueille = () => { const l: Occasion[] = []; for (const [m, q] of g.n.gens) if (q <= g.heure && !gensLa.has(m)) { gensLa.add(m); if (!vus.has(m)) l.push(REGLES[m]), m === "nourrice" && g.no === 3 && l.push("bob_lits"), vus.add(m); } return l; }, vus = new Set<Monstre>();
  const bruits = (dt: number) => {
    const calmes = !g.panne && !g.nourrice.la && !g.brouillon.la && !g.hector.galop && !g.boniface.la && g.sourire.ou < g.n.plans.length && !(g.la("cocotte") && g.cocotte.u >= 1);
    // When nothing happens, something nearly does.
    if ((prochain -= dt) <= 0) { prochain = 13 + 13 * random(); if (calmes) (frisson = { k: pick(g.heure ? (["noir", "passe", "main", "yeux", "tasse"] as const) : (["passe", "yeux", "tasse"] as const)), de: j.temps, c: random() < 0.5 ? 0 : 1, n: floor(random() * 12) }), frisson.k === "noir" ? son("neon", 0.6) : frisson.k === "tasse" ? son("toc_volet", 0.16, 1.7, 0.4) : son("murmures", 0.16, 0.8 + 0.3 * random(), frisson.c ? 0.6 : -0.6); }
    const c = g.cocotte, calme = g.nourrice.la > 0 || g.panne > 0; if (poule) poule.regle(calme || c.attend > 0 || c.feinte > 0 || c.u >= 1 ? 0 : 0.1 + 0.62 * c.u, 0.96 + 0.1 * c.u);
    if (g.la("hector")) (boite2 ??= tourne(["boite1", "boite2"])).regle(calme || g.hector.galop ? 0 : 0.34, lerp(0.42, 1, clamp(g.hector.boite / 55)));
    crayon?.regle(calme ? 0 : 0.3 + 0.6 * g.brouillon.fini); if (g.sourire.ou >= g.n.plans.length && souffleDe && j.temps - souffleDe > 1.5) (souffleDe = 0), g.portes[0] || (random() < 0.6 && glisse("sourire_porte"));
    if (g.panne > 4 && g.panne < 4.1) glisse("sourire_noir"); if (g.courant < 25 && g.courant > 24.8) glisse("bob_bas", true);
  };
  // --- The evening -----------------------------------------------------------------------------------------------------------
  j.tableau(null), (j.scene.piece = decor), (j.seuls = j.sobre = true), (j.montreTetes = false), j.scene.pose(-600, 884, 0.3), h.fond(null);
  j.temoin = () => ({ jeu: "bobine", etape, plan, g, phs, attaque, note, saute: (t: number) => (g.t = max(g.t, t)), fil: filme(g) });
  const pretes = async (mot: string, dit: string) => { etape = "service"; const la = [false, false]; montre((i) => ({ ...releves(i), ph: "service", mot, dit })); j.ecoute = (i, q) => { if (q.r === "bobine" && q.a === "pret" && !la[i]) (la[i] = true), change(i, { pret: true }), son("pop", 0.4); }; await j.jusqua(() => la[0] && la[1], 90); };
  try {
    vers("vide"), mur("Installez-vous."), son("bobine_part", 0.8), await j.attendre(1.2), libre();
    (carte = { titre: "La dernière bobine", sous: "Cinéma Rigolo" }), vers("carton"), h.fond("bobine"), mur("Installez-vous.", true); await dire(note.nuit || note.fini ? "bob_revient" : "bob_entre"), await j.jusqua(passe, 1.2);
    let no = clamp(note.nuit ?? 0, 0, 4); if (no || note.fini) { etape = "reprise"; const l = note.fini ? ["La sixième nuit", "Tout revoir"] : [`Nuit ${no + 1}`, "Depuis le début"], q = await choisir(j, note.fini ? "Vous en êtes sortis. Et pourtant." : no === 1 ? "Vous avez tenu une nuit." : `Vous avez tenu ${no} nuits.`, l, 60); if (q[0] === 1 && q[1] === 1) no = 0; else if (note.fini) no = 5; }
    for (;;) {
      // ---------------------------------------------------------------- A cartoon, a card, a telephone call
      etape = "film"; if (no < 5) { const [k, l] = FILMS[no]; h.fond("bobine"), (usure = 0.3 + no * 0.14), libre(), mur("Le film commence.", true), (projete = { k, n: 0, de: j.temps }), (blanc = 0.8), vers("film"), son("public_1932", 0.25, 1, 0, 1); for (let n = 0; n < l.length && !passe(); n++) (projete = { k, n, de: j.temps }), (peintDe = -1), n && son("bobine_part", 0.16, 1.6), await dire(l[n]), await j.jusqua(passe, n === l.length - 1 ? 2.4 : 0.8); }
      g = new Garde(no as Cauchemar, random), (vantail[0] = vantail[1] = 0), (usure = 0.25 + no * 0.1); h.fond(null), son("cloche_nuit", 0.7), (carte = { titre: NUITS[no].nom, sous: NOMS_NUIT[no] }), vers("carton"), mur(NOMS_NUIT[no]), await dire(`speaker_nuit${no}` as Occasion), await j.attendre(0.7);
      let depart = 0, rates = 0; vers("poste"), h.fond(AIRS[no]), gensLa.clear(); libre(), mur("Marcel appelle.", true); son("ampoule_on", 0.6), await j.attendre(0.4), await dire(`bob_nuit${no}` as Occasion, true);
      for (;;) {
        // ---------------------------------------------------------------- Until six, or until somebody
        g = new Garde(no as Cauchemar, random, depart, rates, note.fini ? 1.08 : 1), gensLa.clear(), (sang = 0), (frisson = null), (prochain = 12), vers("poste"), h.fond(AIRS[no]); if (rates >= 3) { g.courant = min(100, g.courant + 18); if (rates === 3) await dire("bob_aide", true); }
        if (!rates) { for (const o of accueille()) if (!passe()) await dire(o, true); } else accueille(); await pretes(NOMS_NUIT[no], depart ? "On reprend à trois heures." : "Tenez jusqu’à six heures.");
        etape = "nuit", montre((i) => releves(i)), (j.ecoute = agit), (gel = 1), (court2 = true), g.la("cocotte") && (poule = tourne(["poule1", "poule2", "poule3"], 0.65)); const nouveaux = () => { for (const o of accueille()) void dire(o, true); }; let vu = g.heure;
        await j.jusqua(() => { if (g.heure !== vu) { vu = g.heure; if (!g.gagne) nouveaux(); if (g.la("cocotte") && !poule) poule = tourne(["poule1", "poule2", "poule3"], 0.65); } return !!g.pris || g.gagne; }); court2 = false, (j.ecoute = null), silence(), j.sono.tais();
        if (g.gagne) break;
        // ---------------------------------------------------------------- Caught
        etape = "saut", (attaque = g.panne ? "noir" : g.pris!), (attaqueDe = j.temps), h.fond(null), mur(""), son(CRIS[attaque], 1), attaque !== "sourire" && attaque !== "noir" && son("surgit", 0.35), (tremble = 0.9), vers("saut"); DEUX.forEach((i) => j.signe(i, "toc")); await j.attendre(DUREE_SAUT); vers("vide"), (sang = 1), rates++, (note.prises = (note.prises ?? 0) + 1), garde_(), await j.attendre(0.7);
        DEUX.forEach((i) => boit(PEINE[j.mode] + (g.fautif === i ? 1 : 0), i)), (carte = { titre: attaque === "noir" ? "Plus de courant" : NOMS_PRIS[attaque], sous: "", eux: DEUX.map((i) => PEINE[j.mode] + (g.fautif === i ? 1 : 0)) }), vers("carton"); await dire(`bob_pris_${attaque}` as Occasion), await j.attendre(1);
        depart = max(depart, g.heure >= 3 ? 3 : 0), await dire(depart ? "bob_reprend3" : "bob_reprend");
      }
      // ---------------------------------------------------------------- Six o'clock
      etape = "six", bilan.nuits++, (bilan.marcel += 2), h.fond(null); for (let i = 0; i < 3; i++) son("cloche_nuit", 0.8, 1, 0, i * 0.9); (carte = { titre: "Six heures", sous: "" }), (blanc = 0.6), vers("carton"), mur("Six heures."); DEUX.forEach((i) => j.signe(i, "oui")), await j.attendre(2.6);
      if (no < 4) { (note.nuit = no + 1), garde_(), h.fond("aube"), (teinte = 0.12 + no * 0.1), vers("dehors"), await dire(`bob_six${no}` as Occasion), await dire("bob_encore"); etape = "encore"; const q = await choisir(j, "Une autre nuit ?", [`Nuit ${no + 2}`, "On rentre"], 90); if (q.some((x) => x === 1)) { mur("À demain."), await dire("bob_dehors"); break; } no++; continue; }
      // ---------------------------------------------------------------- There were two missing
      etape = "fin"; if (no === 4) { h.fond("bobine"), (usure = 0.9), libre(), mur("La dernière image."), (projete = { k: "fin", n: 0, de: j.temps }), (blanc = 1), vers("film"), son("public_1932", 0.5, 1, 0, 0.6), await dire("speaker_fin"), await j.attendre(1.4), (projete = { k: "fin", n: 1, de: j.temps }), await dire("speaker_fin2"), son("public_1932", 0.5, 0.8), await j.attendre(2.6), h.fond(null), son("pellicule_feu", 0.9), (blanc = 1), (carte = { titre: "Fin", sous: "" }), vers("carton"), await j.attendre(2.6); }
      (note.fini = true), (note.nuit = 0), garde_(), (bilan.fini = true), (bilan.marcel += 4), h.fond("aube"), (teinte = 0), vers("dehors"), (usure = 0.05), mur("Dehors."); const la = j.temps; void j.jusqua(() => { teinte = smooth((j.temps - la) / 5); return teinte >= 1; }, 7); await j.attendre(2.2), await dire("bob_six4"), await j.attendre(1.2), h.fond(null), await dire("sourire_fin"), await j.attendre(1);
      break;
    }
  } finally { silence(), (court2 = false), (j.ecoute = null), (j.scene.piece = null), (j.seuls = j.sobre = false), (j.temoin = null), (feuille.width = feuille.height = 1), oublieDecors(), oubliePellicule(), h.fond(null); }
  return bilan;
}
const NOMS_PRIS: Record<Monstre, string> = { sourire: "Monsieur Sourire", cocotte: "Cocotte", asticots: "Les Asticots", brouillon: "Le Brouillon", hector: "Hector", boniface: "Boniface", nourrice: "La Nourrice", fin: "Fin" };
