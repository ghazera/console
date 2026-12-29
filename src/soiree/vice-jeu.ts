// An estate agency that sells houses with somebody in them. One goes in with a torch, the other stays in the van with the plan; then they swap.
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement } from "./joute";
import { Pouce } from "./marche";
import { unite } from "./mises";
import { NOM_M, RAYON, type Achat } from "./mots-vice";
import { choisir, maj, nomDe } from "./outils";
import { abs, atan2, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, random, round, sin, smooth, TAU, TEXTE, write, type G } from "./pinceau";
import type { Musique, Son } from "./sono";
import type { Mode, Occasion } from "./textes";
import { toileDe } from "./traits";
import { ESPECES, OUTILS, regard, RELIQUES, SIGNES, syllabes, Visite, type Cible, type Espece, type Fait, type Outil, type Preuve, type Relique } from "./vice";
import { Corps, vire } from "./vice-corps";
import { annonce, bande, cadreCam, cahier, CRI_E, dehors, dossier, lames, nomDit, PAS_E, polaroid, quatre, rayon, souvenir, tenu, type Route } from "./vice-dessin";
import { HAUT, MAISONS, milieu, voisines, type Genre, type Maison, type Plan } from "./vice-plan";
import { charge, Maison3, type Etre, type Habit, type Lampe, type Marque, type Objet, type Vue3 } from "./vice3d";
import type { Vue } from "./vues";

export interface AppelV { bu: (i: Qui, n: number) => void; fond: (m: Musique | null) => void }
export interface BilanV { maisons: number; marcel: number; fini: boolean }
type VV = Extract<Vue, { t: "vice" }>;
/** What being caught costs. */
const PEINE: Record<Mode, number> = { verre: 2, nuage: 1, eau: 2 };
/** How each thing is held up: tipped, how big, how high. */
const MAIN: Record<Relique, [number, number, number]> = { bougie: [0.25, 1, -0.05], clef: [1.2, 1.5, 0], coquille: [0.5, 0.8, 0.03], cloche: [0.3, 1.5, -0.02], miroir: [1.25, 1.3, 0.08], clou: [1.2, 1.6, 0], ciseaux: [1.2, 1.6, 0], boutons: [0.5, 1.6, 0] };
const FINESSES: [number, number][] = [[960, 540], [800, 450], [640, 360], [512, 288]];
const BASE: Record<Genre, Habit> = { couloir: { mur: "kaki", bas: "bois", sol: "parquet" }, hall: { mur: "sang", bas: "bois", sol: "damier" }, salon: { mur: "rideau", bas: "bois", sol: "parquet" }, cuisine: { mur: "platre", bas: "faience", sol: "damier" }, manger: { mur: "sang", bas: "bois", sol: "parquet" }, chambre: { mur: "kaki", sol: "planches" }, bains: { mur: "platre", bas: "faience", sol: "lino" }, bureau: { mur: "rideau", sol: "moquette" }, linge: { mur: "platre", sol: "pierre" }, debarras: { mur: "planches", sol: "pierre" } };
const TONS: Record<Maison, Partial<Record<Genre, Partial<Habit>>> & { t: [number, number, number] }> = {
  pavillon: { t: [1, 1, 1] }, appartement: { t: [1, 0.95, 0.9], couloir: { mur: "rideau", sol: "moquette" }, chambre: { mur: "sang", sol: "parquet" }, linge: { mur: "kaki", bas: undefined, sol: "lino" } },
  ferme: { t: [1, 0.96, 0.86], couloir: { mur: "platre", bas: "planches", sol: "pierre" }, manger: { mur: "platre", bas: "planches", sol: "planches" }, cuisine: { mur: "platre", bas: "faience", sol: "pierre" }, salon: { mur: "kaki", bas: "planches", sol: "planches" }, chambre: { mur: "rideau", sol: "planches" } },
  clinique: { t: [0.86, 1, 0.96], couloir: { mur: "platre", bas: "faience", sol: "lino" }, chambre: { mur: "platre", bas: "faience", sol: "lino" }, manger: { mur: "platre", bas: "faience", sol: "lino" }, bureau: { mur: "kaki", bas: "bois", sol: "lino" }, linge: { mur: "faience", sol: "pierre" } },
  manoir: { t: [0.94, 0.9, 0.96], couloir: { mur: "sang", bas: "bois", sol: "moquette" }, manger: { mur: "kaki", bas: "bois", sol: "parquet" }, chambre: { mur: "rideau", bas: "bois", sol: "moquette" }, bureau: { mur: "bois", sol: "parquet" } },
};
const habille = (p: Plan, m: Maison): Habit[] => p.salles.map((s) => ({ ...BASE[s.k], ...TONS[m][s.k], teinte: TONS[m].t }));
/** Hands, feet, words, scratches. Some of them only show under the right lamp. */
export function marquage(v: Visite): Marque[] {
  const l: Marque[] = [], p = v.plan, h = (n: number) => { const x = sin((v.graine + 1) * 13.7 + n * 91.3) * 43758.5; return x - floor(x); }; let n = 0;
  const pose = (s: number, k: number, y: number, t: number, uv: boolean) => {
    const r = p.salles[s]; for (let e = 0; e < 14; e++) {
      const c = floor(h(n++) * 4), long = c < 2 ? r.z1 - r.z0 : r.x1 - r.x0, u = 0.3 + h(n++) * (long - 0.6), x = c === 0 ? r.x0 : c === 1 ? r.x1 : r.x0 + u, z = c === 2 ? r.z0 : c === 3 ? r.z1 : r.z0 + u;
      if (p.portes.some((q) => hypot(q.x - x, q.z - z) < 0.62 + t / 2) || p.fenetres.some((q) => hypot(q.x - x, q.z - z) < 0.75 + t / 2) || p.poses.some((q) => hypot(q.x - x, q.z - z) < 0.9 && (q.m === "armoire" || q.m === "etagere" || q.y > 0.5))) continue;
      const E = 0.045; l.push({ x: c === 0 ? x + E : c === 1 ? x - E : x, z: c === 2 ? z + E : c === 3 ? z - E : z, y, n: (["x+", "x-", "z+", "z-"] as const)[c], a: (h(n++) - 0.5) * (k > 5 && k < 12 ? 0.16 : 1.1), t, k, uv }); return;
    }
  };
  if (v.fiche.signes.includes("traces")) { for (let i = 0; i < 9; i++) pose(v.chambre, floor(h(n++) * 4), 0.5 + h(n++) * 1.7, 0.24 + 0.05 * h(n++), true); for (const s of voisines(p, v.chambre)) pose(s, 0, 1.2 + 0.5 * h(n++), 0.24, true); }
  // What everybody can see: scratches here and there, a word in its room or next to it.
  const mots = [6, 7, 8, 9, 10, 11]; pose(v.chambre, mots[floor(h(n++) * 6)], 1.5, 0.86, false); for (let i = 0; i < p.salles.length; i++) h(n++) < 0.62 && pose(i, 12 + floor(h(n++) * 4), 0.5 + 0.9 * h(n++), 0.62, false); for (let i = 0; i < 3; i++) pose(floor(h(n++) * p.salles.length), 2 + floor(h(n++) * 2), 1.1 + 0.5 * h(n++), 0.34, false);
  return l;
}

export async function vice(j: Jeu, h: AppelV): Promise<BilanV> {
  const CLE = "soiree.vice", ids = [j.nom(0), j.nom(1)] as [ReturnType<Jeu["nom"]>, ReturnType<Jeu["nom"]>], pas = battement(j), son = (s: Son, vol = 0.7, rate = 1, pan = 0, apres = 0) => j.sono.jouer(s, { vol, rate, pan, apres });
  const note = JSON.parse(kept(CLE) ?? "{}") as { no?: number; argent?: number; achats?: Partial<Record<Achat, number>>; vus?: Espece[]; fini?: boolean; total?: number }, garde = () => keep(CLE, JSON.stringify(note)), a = (k: Achat) => note.achats?.[k] ?? 0, bilan: BilanV = { maisons: 0, marcel: 0, fini: false };
  let plan: "vide" | "dehors" | "annonce" | "maison" | "coupe" | "dossier" | "rayon" = "vide", planDe = j.temps, etape = "entree", M: Maison3 | null = null, v: Visite | null = null, corps: Corps | null = null, dedans: Qui = 0, cours = false, tremble = 0, eclat = 0, blanc = 0, casse = 0, rouge = 0, eclair = 0, titre = "", sous = "", depuis = 0, patte = 0;
  const route: Route = { maison: "pavillon", graine: 1, van: 0, eclair: 0, lumiere: 0, ids }; let photo: HTMLCanvasElement | null = null, bonne: HTMLCanvasElement | null = null, photoDe = -99, gros: { k: Preuve | "cahier"; de: number; n: number } | null = null, carte: [number, number] | null = null;
  /** The camera on one's chest: it follows, a little late. */
  const cam = { a: 0, ta: 0, tang: 0, roule: 0, x: 0, y: 1.53, z: 0, vire: 0, f: 1 }; let sil: { x: number; z: number; a: number; de: number; d: number } | null = null, prise: { de: number; a0: number; a1: number } | null = null, elleV = 0, elleX = 0, elleZ = 0, poseN = 0, vuE = 0, telly: { x: number; z: number; de: number; s: number } | null = null;
  const vers = (p: typeof plan) => ((plan = p), (planDe = j.temps), (peintDe = -1));
  const boucles: ReturnType<Jeu["sono"]["boucle"]>[] = [], tourne = (l: Son[], vol = 0) => { const b = j.sono.boucle(l, vol); boucles.push(b); return b; }, silence = () => { boucles.splice(0).forEach((b) => b.coupe()), (elleSon = null), (pluie = null), (noirSon = null); }; let elleSon: ReturnType<typeof tourne> | null = null, pluie: ReturnType<typeof tourne> | null = null, noirSon: ReturnType<typeof tourne> | null = null;
  const coupe = () => { elleSon?.coupe(), noirSon?.coupe(), (elleSon = noirSon = null); };
  const pluit = (vol: number) => (pluie ??= tourne(["vis_pluie"])).regle(vol);
  // --- The engine, as fine as this wall can bear ---------------------------------------------------------------------------------
  let rang = clamp(+(kept("soiree.vice.n") ?? (j.leger() ? 2 : 1)) || 0, 0, 3), ema = 20, lent = 0, avantP = 0, peint3 = -1, fixe = false, refait = false;
  const mesure = (dt: number) => { const n = performance.now(), d = n - avantP; avantP = n; if (d > 400 || d <= 0 || fixe || !M) return; ema += (d - ema) * 0.06; lent = ema > 38 ? lent + dt : max(0, lent - dt * 0.5); if (lent > 1.6 && rang < 3) rang++, (lent = 0), (ema = 26), M.taille(...FINESSES[rang]), keep("soiree.vice.n", String(rang)); };
  const moteur = async (): Promise<boolean> => { if (M && !M.perdu) return true; try { M = new Maison3(await charge(), ...FINESSES[rang], j.leger() ? 256 : 512); if (v) await M.invite(v.espece), M.dresse(v.plan, habille(v.plan, v.maison), marquage(v)); return true; } catch { M = null; return false; } };
  const feuille = toileDe(1600, 900, () => 0), fg = feuille.getContext("2d")!; let peintDe = -1;
  // --- The picture ---------------------------------------------------------------------------------------------------------------
  const lampes = (V: Visite, t: number): Lampe[] => { const l: Lampe[] = [], c = V.elle.chasse; V.lum.forEach((on, s) => { if (!on) return; const m = milieu(V.plan.salles[s]), k = c ? (sin(t * 37 + s) > 0.2 ? 1 : 0.15) : sin(t * 2.3 + s * 5) > 0.985 ? 0.4 : 1; l.push({ x: m.x, y: 2.22, z: m.z, r: 7, c: [1.9 * k, 1.35 * k, 0.75 * k], salle: s }); }); if (telly && t - telly.de < 7) { const k = 0.5 + 0.5 * random(); l.push({ x: telly.x, y: 0.9, z: telly.z, r: 4.5, c: [0.55 * k, 0.75 * k, 1.15 * k], salle: telly.s }); } if (prise) { /* A camera has a small light of its own. */ const r = regard(cam.a), u = t - prise.de, k = (0.75 + 0.25 * random()) * (random() < 0.06 ? 0.2 : 1) * min(1, u * 9); l.push({ x: cam.x - r.x * 0.1, y: 1.5, z: cam.z - r.z * 0.1, r: 2.1, c: [1.15 * k, 1.2 * k, 1.3 * k], salle: V.salle }); } if (V.phase === "rite") { const r = regard(cam.a), k = 0.8 + 0.2 * sin(t * 9) + 0.1 * random(); l.push({ x: cam.x + r.x * 0.5, y: 1.2, z: cam.z + r.z * 0.5, r: 3.6, c: [1.5 * k, 0.85 * k, 0.34 * k], salle: V.salle }); if (V.elle.la) l.push({ x: cam.x + r.x * (elleD - 0.6) + cos(cam.a) * 0.5, y: 1.9, z: cam.z + r.z * (elleD - 0.6) - sin(cam.a) * 0.5, r: 2.4, c: [0.75, 0.85, 1.05], salle: V.salle }); } return l; };
  const objets = (V: Visite): Objet[] => { const l: Objet[] = []; V.choses.forEach((c, i) => !c.pris && l.push({ m: c.k === "relique" ? c.q : c.q === "lettre" ? "mouchoir" : c.q === "outil" ? "boite" : "medaille", x: c.x, y: c.y, z: c.z, a: i * 1.7 })); if (V.cahier) l.push({ m: "cahier", x: V.cahier.x, y: 0.012, z: V.cahier.z, a: 0.6 }); for (const p of V.plan.portes) if (p.sel > 0) l.push({ m: "sel", x: p.x, y: 0.004, z: p.z, a: p.axe ? PI / 2 : 0 }); if (V.phase === "rite" && V.relique) { const r = regard(cam.a), k = smooth((j.temps - riteDe) * 1.4), [p, s, dy] = MAIN[V.relique]; l.push({ m: V.relique, x: cam.x + r.x * 0.62 - cos(cam.a) * 0.29, y: cam.y - 0.6 + 0.42 * k + dy + 0.012 * sin(j.temps * 1.7), z: cam.z + r.z * 0.62 + sin(cam.a) * 0.29, a: cam.a + PI - 0.2 + 0.2 * sin(j.temps * 0.6), s: s * 0.9, penche: p }); } return l; };
  let riteDe = 0, elleD = 4;
  /** Who can be seen, and how. */
  const etres = (V: Visite, t: number, dt: number): Etre[] => {
    if (!corps) return []; const e = V.elle, k = V.espece, haut = k === "plafond";
    if (prise) { // It is all the camera has left to see.
      corps.anime({ t, dt, v: 0, allure: "attaque", u: clamp((t - prise.de) / 1.2), n: 0, regard: [0, 0] }); const q = corps.tete, A = cam.a + PI, d = lerp(1.15, 0.6, smooth((t - prise.de) * 3.4)), wx = cos(A) * q[0] + sin(A) * q[2], wz = -sin(A) * q[0] + cos(A) * q[2]; return [{ e: k, corps, x: cam.x + sin(cam.a) * d - wx, y: cam.y + 0.05 - q[1], z: cam.z + cos(cam.a) * d - wz, a: A, vu: 1 }];
    }
    if (V.phase === "rite" && e.la) { /* Each time the name is said, it is closer. */ const d = (elleD = lerp(elleD, min(max(0.95, V.devant(4) - 0.2), max(1.05, [4, 2.5, 1.55, 1.1][min(3, V.rite.n)] - V.rite.rage / 160)), clamp(dt * 1.6))), r = regard(V.moi.a); vuE = lerp(vuE, clamp(0.35 + 0.3 * V.rite.n + V.rite.rage / 120), dt * 3); corps.anime({ t, dt, v: 0, allure: "rite", n: 2, regard: [0, 0.2 + 0.6 * V.rite.n] }); return [{ e: k, corps, x: V.moi.x + r.x * d, y: haut ? HAUT - 0.02 : 0, z: V.moi.z + r.z * d, a: V.moi.a + PI, roule: haut ? PI : undefined, vu: vuE }]; }
    if (e.chasse) {
      const d = hypot(e.x - elleX, e.z - elleZ), vi = dt > 0 ? d / dt : 0; (elleV = lerp(elleV, min(vi, 4), min(1, dt * 8))), (elleX = e.x), (elleZ = e.z); if (k === "veilleuse" && !e.fige && d > 0) (poseN += d) > 50 && (poseN = 0); const am = atan2(V.moi.x - e.x, V.moi.z - e.z); let r = am - e.a; while (r > PI) r -= TAU; while (r < -PI) r += TAU; vuE = e.attend > 0 ? clamp(1.2 - e.attend) : k === "veilleuse" || k === "semblable" ? 1 : V.distance < 2.4 ? 1 : sin(t * 11 + 3 * sin(t * 3.7)) > -0.25 ? 1 : 0.12;
      corps.anime({ t, dt, v: e.fige ? 0 : elleV, allure: e.fige && k === "veilleuse" ? "fige" : elleV > 0.15 ? "marche" : "debout", n: k === "veilleuse" ? floor(poseN / 0.9) : k === "semblable" ? smooth((3.4 - V.distance) / 2) : 0, regard: [clamp(r, -1, 1), 0.1] }); return [{ e: k, corps, x: e.x, y: haut ? HAUT - 0.02 : 0, z: e.z, a: e.a, roule: haut ? PI : undefined, vu: vuE }];
    }
    if (sil) { const u = t - sil.de; if (u > sil.d) sil = null; else { corps.anime({ t, dt, v: 0, allure: "debout", n: 1, regard: [0, 0] }); return [{ e: k, corps, x: sil.x, y: haut ? HAUT - 0.02 : 0, z: sil.z, a: sil.a, roule: haut ? PI : undefined, vu: clamp((sil.d - u) * 4) * 0.94 }]; } }
    return [];
  };
  const regle = (V: Visite, t: number, dt: number) => {
    const m = V.moi, b = (m.fait / 0.72) * PI, k = 1 - exp(-dt * 16), c = m.cache >= 0 ? V.plan.poses[m.cache] : null; let da = m.a - cam.a; while (da > PI) da -= TAU; while (da < -PI) da += TAU; (cam.vire = lerp(cam.vire, dt > 0 ? da * 5 : 0, min(1, dt * 7))), (cam.a += da * k), (cam.ta = vire(cam.ta, m.a + 0.05 * sin(t * 0.83) + 0.03 * sin(t * 2.1) + clamp(da, -0.4, 0.4) * 0.5, dt * 10));
    const px = c ? c.x + sin(c.a) * 0.15 : m.x, pz = c ? c.z + cos(c.a) * 0.15 : m.z, l = c ? 1 - exp(-dt * 7) : 1; (cam.x = lerp(cam.x, px, l)), (cam.z = lerp(cam.z, pz, l)); const mar = min(1, m.v / 1.4), souf = 0.008 * sin(t * (1.6 + V.nerfs * 0.02)); (cam.y = 1.53 + souf + 0.03 * mar * abs(cos(b)) - (c ? 0.12 : 0)), (cam.roule = lerp(cam.roule, clamp(-cam.vire * 0.05, -0.05, 0.05) + 0.012 * mar * sin(b), min(1, dt * 9))), (cam.tang = lerp(cam.tang, V.phase === "rite" ? -0.05 : -0.085 + 0.012 * mar * cos(b * 2), min(1, dt * 5)));
    // A torch at arm's length burns the picture: the camera closes its eye.
    const dev = min(V.devant(4), V.elle.chasse && V.regarde(V.elle, 0.5) ? V.distance : 9), panne = V.elle.chasse && sin(t * 19 + 5 * sin(t * 2.7)) > 0.72 ? 0.18 : 1, vise = !m.lampe || c ? 0 : (0.4 + 0.27 * min(dev, 2.4)) * (a("lampe") ? 1.3 : 1) * panne * (V.phase === "rite" ? 0.24 : 1); cam.f = vise < cam.f - 0.4 ? vise : lerp(cam.f, vise, min(1, dt * 12));
  };
  const vue = (V: Visite, t: number, E: Etre[]): Vue3 => ({ t, x: cam.x + sin(cam.a + PI / 2) * 0.014 * sin((V.moi.fait / 0.72) * PI), y: cam.y, z: cam.z, a: cam.a, tangue: prise ? 0 : cam.tang, roule: prise ? 0.16 * sin(t * 31) * exp(-(t - prise.de) * 2) : cam.roule, champ: prise ? 0.72 : V.moi.cache >= 0 ? 0.95 : 1.12 + 0.05 * min(1, V.moi.v / 2.7), salle: max(0, V.salle), torche: { a: prise ? cam.a : cam.ta, tangue: prise ? 0.04 : -0.13 + 0.03 * sin(t * 1.13), f: prise ? 0.62 : cam.f, uv: V.outil === "traces" && !prise ? 1 : 0 }, lampes: lampes(V, t), portes: V.plan.portes, etres: E, objets: objets(V), nerfs: V.nerfs / 100, casse: clamp(casse + (V.elle.chasse ? max(0, 0.35 - V.distance * 0.06) : 0)), noir: 0, rouge, eclat, eclair });
  /** Where that is in the picture. */
  const ecran = (x: number, y: number, z: number): [number, number, number] => { const dx = x - cam.x, dz = z - cam.z, p = dx * sin(cam.a) + dz * cos(cam.a), l = -dx * cos(cam.a) + dz * sin(cam.a), f = 450 / Math.tan(0.56); return [800 + (f * l) / p, 450 - f * ((y - cam.y) / p - Math.tan(cam.tang)), p]; };
  const maison = (o: G, t: number) => {
    const V = v; if (!V) return void pasDeSignal(o, t); if (!M || M.perdu) { pasDeSignal(o, t); if (!refait) (refait = true), void moteur().then(() => (refait = false)); return; }
    if (t - peint3 > (j.leger() ? 0.042 : 0.026) || t < peint3) { const d = clamp(t - peint3, 0, 0.1); (peint3 = t), prise || regle(V, t, d), prise && (cam.a = vire(cam.a, prise.a1, smooth((t - prise.de) * 6))), M.peint(vue(V, t, etres(V, t, d))); }
    o.drawImage(M.toile, -8, -6, 1616, 912); if (prise) return void cadreCam(o, t, cadre(V));
    if (V.moi.cache >= 0) lames(o, t, clamp((t - cacheDe) * 3)); const agite = V.elle.chasse ? 0.5 + 0.5 * random() : 0;
    // Something small catches the light.
    if (V.moi.lampe && V.moi.cache < 0 && !gros) for (const c of [...V.choses.filter((q) => !q.pris), ...(V.cahier && V.cahier.ecrit && !V.cahier.lu ? [{ x: V.cahier.x, y: 0.03, z: V.cahier.z }] : [])]) { const [x, y, p] = ecran(c.x, c.y + 0.05, c.z); if (p < 0.4 || p > 4.2 || x < 60 || x > 1540 || !V.regarde(c, 0.7, 4.4)) continue; const u = (t * 0.55 + c.x) % 1, k = u < 0.24 ? sin((u / 0.24) * PI) : 0; if (k <= 0) continue; const r = (26 + 30 / p) * k; o.save(), o.translate(x, clamp(y, 80, 840)), o.rotate(u * 2), (o.fillStyle = `rgba(255,246,214,${0.9 * k})`), o.beginPath(); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, w = i % 2 ? 0.12 : 1; o.lineTo(r * w * cos(q), r * w * sin(q)); } o.fill(), o.restore(); }
    if (V.moi.cache < 0 && V.phase !== "rite" && V.phase !== "fini") tenu(o, V.outil, t, (V.moi.fait / 0.72) * PI, agite);
    if (V.phase === "rite") { const b = V.battue, u = (V.rite.bat / b) % 1, k = max(exp(-u * 5), exp(-(1 - u) * 9)); o.save(), (o.strokeStyle = `rgba(255,190,96,${0.25 + 0.5 * k})`), (o.lineWidth = 6 + 10 * k), disc(o, 800, 716, 210 + 90 * (1 - k), 74 + 26 * (1 - k)), o.globalAlpha = 0.5, o.stroke(), o.restore(), nomDit(o, lettres, V.rite.coup, V.rite.n, k); }
    if (V.phase === "fuite") { const d = V.talon, k = clamp((4 - d) / 4); if (k > 0) { const q = o.createRadialGradient(800, 450, lerp(700, 120, k), 800, 450, lerp(1100, 620, k)); q.addColorStop(0, "rgba(0,0,0,0)"), q.addColorStop(1, `rgba(0,0,0,${0.5 + 0.5 * k})`), (o.fillStyle = q), o.fillRect(-10, -10, 1620, 920); } }
    cadreCam(o, t, cadre(V)); if (titre && t - depuis < 2.6) { const k = clamp((t - depuis) * 4) * clamp((2.6 - t + depuis) * 3); o.save(), (o.globalAlpha = k), write(o, titre, 800, 400, { size: 130, color: "#fff1d6", shade: "rgba(0,0,0,.7)" }), sous && write(o, sous, 800, 510, { size: 40, family: TEXTE, weight: 650, color: "#ffe9b0", shade: "rgba(0,0,0,.7)" }), o.restore(); }
    if (photo && t - photoDe < 5.2) { const u = t - photoDe, k = smooth(u * 2.2) * smooth((5.2 - u) * 2.5); polaroid(o, photo, 330, 640 + 420 * (1 - k), 390, clamp((u - 0.7) / 1.6), -0.07 + 0.02 * sin(t)); }
    if (gros) { const L = gros.k === "cahier" ? 3.6 : 3.2, u = (t - gros.de) / L; if (u >= 1) gros = null; else if (gros.k === "cahier") cahier(o, u, t, gros.n); else souvenir(o, gros.k, V.occupant, u, t); }
  };
  let cacheDe = 0, lettres: string[] = [];
  const cadre = (V: Visite) => ({ qui: maj(nomDe(j, dedans)), adresse: NOM_M[V.maison][0], duree: V.t, piles: 1 });
  const pasDeSignal = (o: G, t: number) => { (o.fillStyle = "#07090c"), o.fillRect(0, 0, 1600, 900); for (let i = 0; i < 160; i++) (o.fillStyle = `rgba(210,220,230,${0.04 + 0.2 * random()})`), o.fillRect(random() * 1600, random() * 900, 40 + random() * 300, 2 + random() * 4); if (t % 1 < 0.6) write(o, "Signal perdu", 800, 430, { size: 62, family: TEXTE, weight: 700, color: "rgba(236,240,232,.8)" }); };
  const planche = (t: number) => {
    const g = fg, u = t - planDe; g.save(), (g.globalAlpha = 1);
    if (plan === "dehors") { (route.eclair = eclair), dehors(g, route, t), bande(g, t, 0.8); if (titre) { const k = clamp((t - depuis) * 1.2) * clamp((9 - t + depuis) * 1.4); g.globalAlpha = k; write(g, titre, 800 + (random() < 0.05 ? 12 : 0), 210, { size: 190, color: "#fff1d6", shade: "rgba(0,0,0,.8)" }), sous && write(g, sous, 800, 336, { size: 42, family: TEXTE, weight: 650, color: "#ffb648", shade: "rgba(0,0,0,.8)" }); g.globalAlpha = 1; } }
    else if (plan === "annonce") annonce(g, route.maison, note.no ?? 0, u, t, !note.fini);
    else if (plan === "rayon") rayon(g, note.argent ?? 0, note.achats ?? {}, t);
    else if (plan === "dossier" && v) dossier(g, { maison: v.maison, no: no_, espece: v.espece, occupant: v.occupant, paie, sans: v.prises === 0, signes: 3, ids, photo: bonne }, clamp(u / 5), t);
    else if (plan === "coupe") { pasDeSignal(g, t); if (carte) DEUX.forEach((i) => { const n = carte![i]; if (n) write(g, `${maj(nomDe(j, i))} : ${n} ${unite(j.mode, n)}`, 800, 590 + (carte![0] && carte![1] ? i * 92 : 0), { size: 66, color: "#ffb648", shade: "rgba(0,0,0,.8)" }); }); bande(g, t, 1.6); }
    else (g.fillStyle = "#04060a"), g.fillRect(0, 0, 1600, 900); g.restore();
  };
  let no_ = 0, paie = 0;
  const decor = (o: G) => {
    const t = j.temps, dt = pas(); if (cours && v) { if (!gros) avance(v, dt); evenements(v), bruits(v, dt); }
    (tremble = max(0, tremble - dt)), (eclat = max(0, eclat - dt * 9)), (blanc = max(0, blanc - dt * 1.8)), (casse = max(0, casse - dt * 0.9)), (eclair = eclair > 0.02 ? eclair * exp(-dt * 7) + (eclair > 0.3 && random() < 0.2 ? 0.3 : 0) : 0); o.save(), (o.fillStyle = "#04060a"), o.fillRect(-1600, -900, 4800, 2700); if (tremble > 0) o.translate((random() - 0.5) * 40 * tremble, (random() - 0.5) * 30 * tremble);
    o.save(), o.beginPath(), o.rect(-8, -6, 1616, 912), o.clip(); if (plan === "maison") mesure(dt), maison(o, t); else { if (t - peintDe > (j.leger() ? 0.09 : 0.045) || t < peintDe || peintDe < 0) (peintDe = t), planche(t); o.drawImage(feuille, -8, -6, 1616, 912); } if (blanc > 0) (o.fillStyle = `rgba(236,242,250,${blanc})`), o.fillRect(-20, -20, 1640, 940); o.restore(), o.restore();
  };
  // --- What the hand says ----------------------------------------------------------------------------------------------------------
  const main = { x: 0, y: 0, c: false, de: 0, demi: 0, vibre: 0, oeil: null as number | null }, pouce = new Pouce(); let tenuDe = 0, tel = 0, frappe = 0, frappes = 0, noirVan = 0, reponse = 0, reponseN = 0, imageN = 0, imageK = 0, coches = SIGNES.map(() => 0), soupcon = -1, appelle = 0;
  const avance = (V: Visite, dt: number) => {
    const t = j.temps, vieux = t - main.de > 0.7, y = vieux ? 0 : main.y, x = vieux ? 0 : main.x; if (main.demi) { const s = Math.sign(main.demi) * min(abs(main.demi), dt * (V.phase === "rite" ? 2.4 : 8.5)); (V.moi.a += s), (main.demi -= s); } if (V.phase === "rite" && tenuDe === 0 && t - riteDe > 2.6) V.rite.tenu = false;
    V.mene(dt, pouce, x, y, main.c && !vieux, !main.demi); (tel = max(0, tel - dt)), (noirVan = max(0, noirVan - dt)); if (frappe && (frappe -= dt) <= 0) frappe = 0;
  };
  const tir = async (V: Visite) => {
    if (t0() - photoDe < 3.4 || !M || M.perdu) return; const k = V.photo(); (photoDe = t0()), (eclat = 1.6), (blanc = 0.35), son("vis_photo", 0.8), (imageN = (imageN + 1) % 90), (imageK = k === "rien" ? 0 : k === "forme" ? 1 : 2);
    // The film saw something the eye did not.
    let E: Etre[] = []; if (corps && k !== "rien") { const e = V.elle, d = min(2.3, max(0.95, V.devant(4) - 0.25)), r = regard(cam.a + 0.16), x = k === "elle" ? e.x : cam.x + r.x * d, z = k === "elle" ? e.z : cam.z + r.z * d, haut = V.espece === "plafond"; k === "forme" && corps.anime({ t: t0(), dt: 0.2, v: 0, allure: "debout", n: 1, regard: [0, 0] }); E = [{ e: V.espece, corps, x, y: haut ? HAUT - 0.02 : 0, z, a: atan2(cam.x - x, cam.z - z), roule: haut ? PI : undefined, vu: k === "elle" ? 1 : 0.62 }]; }
    const q = vue(V, t0(), E); (q.eclat = 1.1), (q.torche = { ...q.torche, f: 0.5, uv: 0 }), (q.casse = 0), (q.nerfs = 0), M.peint(q); const p = toileDe(480, 336, (g) => g.drawImage(M!.toile, 0, 0, M!.toile.width, M!.toile.height, -58, 0, 597, 336)); photo = p; if (k !== "rien") (bonne = p), V.fiche.signes.includes("image") || k === "elle" ? marcel("vice_photo", 2.4) : 0;
  }, t0 = () => j.temps;
  /** He says it once, when nobody speaks. */
  const dits = new Map<Occasion, number>(); const marcel = (o: Occasion, apres = 0, encore = 1e9) => { const l = dits.get(o); if (l !== undefined && t0() - l < encore) return; dits.set(o, t0()); void j.jusqua(() => !j.sono.parole, apres + 4).then(() => j.attendre(apres)).then(() => (cours ? dire(o, true) : 0)).catch(() => 0); };
  const dire = (o: Occasion, radio = false) => j.dire(j.une(o), undefined, undefined, radio ? "telephone" : undefined).catch(() => 0);
  const ou = (x: number, z: number): [pan: number, vol: number] => { const dx = x - cam.x, dz = z - cam.z, d = hypot(dx, dz); return [d < 0.3 ? 0 : clamp(((-dx * cos(cam.a) + dz * sin(cam.a)) / d) * 0.85, -0.85, 0.85), 1 / (1 + d * 0.32)]; };
  const vocal = (V: Visite) => (V.occupant.f ? "defunte" : "defunt"), ils = (V: Visite, q: "ici" | "chasse" | "nom" | "non", n: number) => void j.dire(`${vocal(V)}_${q}.${n}`, undefined, undefined, q === "ici" ? "telephone" : undefined).catch(() => 0);
  const agit = (i: Qui, q: Parameters<NonNullable<Jeu["ecoute"]>>[1]) => {
    const V = v; if (!V || !cours) return; if (q.r === "manche") { if (i === dedans) (main.x = clamp(+q.x || 0, -1, 1)), (main.y = clamp(+q.y || 0, -1, 1)), (main.c = hypot(+q.x || 0, +q.y || 0) > 1.06), (main.de = t0()); return; } if (q.r === "regard") { if (i !== dedans || !Number.isFinite(q.v)) return; if (main.oeil !== null && abs(q.v - main.oeil) < 1.6 && V.moi.cache < 0 && V.phase !== "rite") (V.moi.a -= q.v - main.oeil), (main.demi = 0); main.oeil = q.v; return; } if (q.r !== "vice") return; const x = +(q.x ?? 0) || 0, y = +(q.y ?? 0) || 0;
    if (i === dedans) switch (q.a) {
      case "outil": if ((OUTILS as readonly string[]).includes(q.q ?? "")) (V.outil = q.q as Outil), son("vis_lampe", 0.3, 1.3, 0.3); return;
      case "lampe": V.lampe(!V.moi.lampe), son("vis_lampe", 0.6); return;
      case "photo": return void tir(V);
      case "radio": if (t0() - appelle < 3) return; (appelle = t0()), son("vis_radio", 0.5); { const n = V.appelle(); (reponse = n), (reponseN = (reponseN + 1) % 90); if (n === 1) son("vis_murmure", 0.35, 1, 0.3, 1.6); } return;
      case "cahier": V.poseCahier() ? son("vis_ramasse", 0.5) : j.signe(i, "non"); return;
      case "sel": V.verse() || j.signe(i, "non"); return;
      case "dos": if (!main.demi && V.moi.cache < 0) main.demi = PI; return;
      case "tient": (tenuDe = t0()), (V.rite.tenu = !!x); return;
      case "agit": agir(V, i); return;
    } else switch (q.a) {
      case "lum": { const s = floor(clamp(x, 0, V.plan.salles.length - 1)), pleines = !V.lum[s] && V.lum.filter(Boolean).length >= V.lumieres; if (noirVan > 0) return j.signe(i, "non"); if (V.allume(s)) son("vis_disjoncteur", 0.35, 1.1, ...[ou(milieu(V.plan.salles[s]).x, milieu(V.plan.salles[s]).z)[0]] as [number]); else j.signe(i, "non"), pleines && marcel("vice_plomb", 0, 120); return; }
      case "eau": (V.eau = !V.eau), son("vis_eau", 0.55); return;
      case "sonne": { if (tel > 0 || noirVan > 0) return j.signe(i, "non"); tel = 24; const s = floor(clamp(x, 0, V.plan.salles.length - 1)), m = V.sonne(s), [p, l] = ou(m.x, m.z); son("telephone_vieux", 0.2 + 0.8 * l, 1, p); return; }
      case "coche": coches[floor(clamp(x, 0, 5))] = floor(clamp(y, 0, 2)); return;
      case "soupcon": soupcon = floor(clamp(x, -1, 7)); return;
      case "ouvre": if (!frappe) return; frappe = 0; if (x) (noirVan = 9), (V.nerfs = min(100, V.nerfs + 22)), son("sursaut", 0.7), (tremble = 0.4), j.signe(i, "toc"), boit(1, i), marcel("vice_ouvert", 0.4, 60); return;
      case "attend": if (etape === "noms") (etape = "visite"), postes(); return;
      case "nom": if (etape !== "noms") return; nommer(V, floor(clamp(x, 0, 3)), i); return;
      case "dit": if (V.phase !== "rite" || gros) return; V.dit() ? (son("vis_coeur", 0.7, 1.25), j.signe(i, "oui")) : (son("neon", 0.5, 0.7), j.signe(i, "non"), (casse = max(casse, 0.3))); return;
    }
  };
  const agir = (V: Visite, i: Qui) => { if (V.phase === "rite") return; const o = V.moi.cache, c = V.agit(); if (!c) return j.signe(i, "non"); if (c.k === "rite") { if (etape !== "noms") (etape = "noms"), Object.assign(phs[dedans ? 0 : 1], { ph: "noms", dit: "" }), j.montre(dedans ? 0 : 1, phs[dedans ? 0 : 1]), son("vis_monte", 0.35); } else if (c.k === "cahier") (gros = { k: "cahier", de: t0(), n: floor(V.graine * 3 + V.no) }), marcel("vice_ecrit", 1); if (o !== V.moi.cache) cacheDe = t0(); };
  const nommer = (V: Visite, n: number, i: Qui) => { if (!V.commence(n)) { change(i, { dit: "Dans sa chambre, l’objet en main." }); return j.signe(i, "non"); } { /* It will need room to stand in front of them. */ const a = V.moi.a; let b = 0, m = -1; for (let q = 0; q < 24; q++) { const d = (q > 12 ? q - 24 : q) * (PI / 12); V.moi.a = a + d; const l = V.devant(3.4) - 0.12 * abs(d); if (l > m) (m = l), (b = d); } (V.moi.a = a), (main.demi = b); } (etape = "rite"), (riteDe = t0()), (tenuDe = 0), (vuE = 0), (elleD = 4), (lettres = quatre(V.occupants[n], syllabes)), h.fond("rituel"), montre((k) => ({ ph: "rite", role: k === dedans ? 0 : 1, lettres })), DEUX.forEach((k) => j.signe(k, "toc")), marcel("vice_rite", 0, 200); };
  // --- What the telephones know -----------------------------------------------------------------------------------------------------
  let phs: [VV, VV] = [{ t: "vice", ph: "mur", mot: "" }, { t: "vice", ph: "mur", mot: "" }], filDe = 0;
  const montre = (f: Partial<VV> | ((i: Qui) => Partial<VV>)) => { phs = DEUX.map((i) => ({ t: "vice", ph: "mur", mot: "", ici: i, ...(typeof f === "function" ? f(i) : f) })) as typeof phs; DEUX.forEach((i) => j.montre(i, phs[i])); }, change = (i: Qui, p: Partial<VV>) => { Object.assign(phs[i], p), j.change(i, p as Partial<Vue>); }, mur = (mot = "Regardez l’écran.", passe = false) => montre({ ph: "mur", mot, passe });
  const boit = (n: number, i: Qui) => { h.bu(i, n), j.signe(i, "toc"), change(i, { doit: `${n} ${unite(j.mode, n)}`, doitDe: (phs[i].doitDe ?? 0) + 1 }); };
  let assez = [false, false]; const libre = () => { assez = [false, false]; j.ecoute = (i, q) => { if (q.r === "vice" && q.a === "passe" && !assez[i]) (assez[i] = true), j.signe(i, "oui"), change(i, { pret: true }), assez[0] && assez[1] && j.sono.tais(); }; }, passe = () => assez[0] && assez[1];
  const poste = (i: Qui): Partial<VV> => (v ? { ph: i === dedans ? "dedans" : "fourgon", role: i === dedans ? 0 : 1, maison: v.maison, graine: v.graine, gens: v.occupants, lumieres: v.lumieres, coches, soupcon, no: v.no } : {});
  const postes = () => montre(poste);
  const code = (c: Cible | null, V: Visite) => (!c ? 0 : c.k === "porte" ? (V.plan.portes[c.p].veut > 0.5 ? 2 : 1) : c.k === "chose" ? 3 : c.k === "armoire" ? (V.moi.cache >= 0 ? 5 : 4) : c.k === "cahier" ? 6 : c.k === "delivre" ? 7 : c.k === "rite" ? 8 : c.k === "sortie" ? 9 : 0);
  /** In the order of FILV. */
  const filme = (V: Visite): number[] => { const r = (x: number) => round(x * 100) / 100, bits = (l: ArrayLike<unknown>) => Array.from(l).reduce((s: number, x, i) => s + (x ? 2 ** i : 0), 0), P = V.plan.portes, d = V.espece === "semblable" && (V.elle.chasse || V.nerfs > 45); return [r(V.moi.x), r(V.moi.z), r(V.moi.a), V.salle, ["visite", "rite", "fuite", "fini"].indexOf(V.phase), round(V.nerfs), +V.elle.chasse, bits(P.map((p) => p.veut > 0.5)), bits(V.lum), bits(V.grille2.map((x) => !x)), V.degres, r(V.aiguille), code(V.aPortee(), V), V.sel, V.cahier ? (V.cahier.ecrit ? 2 : 1) : 0, V.relique ? RELIQUES.indexOf(V.relique) : -1, bits((["lettre", "outil", "date"] as const).map((k) => V.preuves.has(k))), r(V.moi.souffle), +(V.moi.cache >= 0), V.captif ? round(V.captif.reste) : -1, V.rite.n, V.rite.coup, round(V.rite.rage), r(V.battue), +V.eau, round(tel), d ? r(V.elle.x) : -1, d ? r(V.elle.z) : -1, r(V.t), r(V.ombre), P.findIndex((p) => p.verrou > 90), +V.moi.lampe, frappe ? frappes : 0, bits(P.map((p) => p.sel > 0)), reponseN * 10 + reponse, imageN * 10 + imageK, r(V.rite.bat), V.captif ? V.captif.o : -1, round(noirVan)]; };
  // --- What happens -------------------------------------------------------------------------------------------------------------------
  let pied = 0, peurDe = 0, coupsDe = 0, avantPhase: Visite["phase"] = "visite", refus = false;
  const evenements = (V: Visite) => { for (const f of V.faits.splice(0)) fait(V, f); const t = t0(); if (V.phase !== avantPhase) { if (avantPhase === "rite" && V.phase === "visite") rompu(V); avantPhase = V.phase; } if (t - filDe > 0.12 || t < filDe) { filDe = t; const film = filme(V); DEUX.forEach((i) => j.film(i, { film, tours: [], mousse: 0, faits: [] })); } };
  const rompu = (V: Visite) => { etape = "visite"; if (!refus) boit(1, dedans), marcel("vice_rompt", 0.2, 30); refus = false; postes(); void V; };
  const fait = (V: Visite, f: Fait) => {
    const aP = (n: number) => { const p = V.plan.portes[n]; return p ? ou(p.x, p.z) : ([0, 0.5] as [number, number]); };
    switch (f.k) {
      case "porte": { const [p, l] = aP(f.p), o = V.plan.portes[f.p]?.veut > 0.5; son(o ? "vis_porte" : "vis_claque", (o ? 0.55 : 0.4) * l + 0.08, 0.92 + 0.16 * random(), p); break; }
      case "claque": { const [p, l] = aP(f.p); son("vis_claque", 0.35 + 0.65 * l, 0.9 + 0.2 * random(), p), l > 0.4 && (tremble = max(tremble, 0.3)); break; }
      case "force": { const [p, l] = aP(f.p); son("vis_force", 0.25 + 0.75 * l, 1, p); break; } case "verrou": son("vis_verrou", 0.8), V.phase === "visite" && f.p === V.plan.seuil && marcel("vice_porte", 0.3, 60); break;
      case "pas": son(pied++ % 2 ? "vis_pas" : "vis_pas2", 0.13 + 0.2 * (f.f ?? 0), 0.94 + 0.12 * random(), pied % 2 ? 0.1 : -0.1); break;
      case "coups": { const [p, l] = ou(f.x, f.z); son("vis_coups", 0.3 + 0.7 * l, 1, p); break; }
      case "chasse": (gros = null), (sil = null), (telly = null), (elleX = V.elle.x), (elleZ = V.elle.z), (vuE = 0), son("vis_disjoncteur", 0.8, 0.8), son("vis_monte", 0.7), h.fond("traque"), (casse = 0.8), (elleSon = tourne([PAS_E[V.espece]])), DEUX.forEach((i) => j.signe(i, "non")); if (etape === "noms") (etape = "visite"), postes(); random() < 0.55 ? marcel("vice_chasse", 1.4, 20) : void j.attendre(1.8).then(() => cours && V.elle.chasse && !j.sono.parole && ils(V, "chasse", floor(random() * 3))).catch(() => 0); break;
      case "calme": case "perdue": elleSon?.coupe(), (elleSon = null), h.fond("veillee"), son("respire", 0.4), marcel(f.k === "calme" ? "vice_calme" : "vice_perdue", 1, 40); break;
      case "pris": elleSon?.coupe(), (elleSon = null); if (patte > 0) { patte--, V.prises--, (V.nerfs = 20), (eclat = 2.4), (blanc = 0.8), (casse = 1), (tremble = 0.9), son(CRI_E[V.espece], 0.8), h.fond("veillee"), (titre = "Raté"), (sous = "La patte de lapin tombe en poussière."), (depuis = t0()), DEUX.forEach((i) => j.signe(i, "toc")); break; } (cours = false), (prise = { de: t0(), a0: cam.a, a1: atan2(V.elle.x - cam.x, V.elle.z - cam.z) }); break;
      case "sauve": h.fond("veillee"), son("vis_cache", 0.7), son("vis_part", 0.4), marcel("vice_sauve", 0.3, 5), DEUX.forEach((i) => j.signe(i, "oui")), (titre = "Vous l’avez"), (sous = "Direction le fourgon, sans vous."), (depuis = t0()); break;
      case "prend": { const c = V.choses[f.c]; son("vis_ramasse", 0.8), j.signe(dedans, "oui"); if (c.k === "preuve") (gros = { k: c.q as Preuve, de: t0(), n: 0 }), son("vis_silhouette", 0.2, 1.3), marcel("vice_preuve", 2, 90); else marcel("vice_relique", 0.4, 60); if (V.preuves.size === 3 && V.relique) marcel("vice_pret", 5); break; }
      case "ecrit": { const [p, l] = ou(V.cahier!.x, V.cahier!.z); son("vis_ecrit", 0.3 + 0.7 * l, 1, p); break; }
      case "repond": void j.attendre(1.5).then(() => cours && ils(V, "ici", clamp(f.n - 2, 0, 5))).catch(() => 0); (casse = 0.35); break;
      case "rite": if (f.ok) son("vis_coeur", 1, 0.8), son("murmures", 0.25 + 0.15 * f.n, 0.8), (tremble = 0.2 * f.n), (casse = 0.2 * f.n), f.n < 3 ? (V.rite.juste ? ils(V, "nom", (f.n - 1) % 2) : !V.rite.sien ? ils(V, "non", f.n - 1) : ils(V, f.n < 2 ? "nom" : "non", f.n < 2 ? 0 : 2)) : 0; break;
      case "refuse": (refus = true), boit(PEINE[j.mode], dedans ? 0 : 1), marcel("vice_refuse", 0.2, 5); break;
      case "sel": son("vis_sel", 0.8); break; case "cache": case "sort": son("vis_cache", f.k === "cache" ? 0.6 : 0.45, f.k === "cache" ? 1 : 1.15), (cacheDe = t0()); break;
      case "silhouette": (sil = { x: f.x, z: f.z, a: f.a, de: t0(), d: f.d }), son("vis_silhouette", 0.55), j.signe(dedans, "toc"); break;
      case "ampoule": son("vis_ampoule", 0.7), (casse = max(casse, 0.25)); break;
      case "fuite": (etape = "fuite"), h.fond("traque"), son("vis_part", 0.9), son("vis_monte", 0.8, 0.8, 0, 1), (tremble = 1), (casse = 0.7), (noirSon = tourne(["vis_noir"], 0.3)), (titre = "Dehors !"), (sous = ""), (depuis = t0()), postes(), marcel("vice_fuite", 0, 5), DEUX.forEach((i) => j.signe(i, "toc")); break;
      case "noir": boit(1, dedans), son("vis_noir", 0.9), son("vis_claque", 0.8), (blanc = 0), (casse = 1); break; case "dehors": son("vis_porte", 0.8, 1.3), (blanc = 0.5); break;
      case "manif": { const [p, l] = ou(f.x, f.z); if (f.q === "plafond") son("vis_plafond", 0.5, 1, p); else if (f.q === "objet") son("vis_ramasse", 0.4 + 0.5 * l, 0.7, p), son("vis_claque", 0.12, 1.5, p, 0.12); else if (f.q === "souffle") son("vis_murmure", 0.6, 1, random() < 0.5 ? 0.7 : -0.7); else if (f.q === "tele") (telly = { x: f.x, z: f.z, de: t0(), s: V.salle }), son("vis_tele", 0.35 + 0.5 * l, 1, p); else if (f.q === "telephone") son("telephone_vieux", 0.2 + 0.4 * l, 0.92, p); else if (f.q === "chaise") son("vis_chaise", 0.4 + 0.5 * l, 1, p); else if (f.q === "eau") son("vis_eau", 0.5, 0.9, p); else if (f.q === "phono") son("boite1", 0.18 + 0.3 * l, 0.7, p); else if (f.q === "rire") son("vis_rire", 0.35, 1, p); else if (f.q === "main") { const q = V.plan.portes.find((d) => d.x === f.x && d.z === f.z); if (q) (q.veut = 0), son("vis_porte", 0.6, 0.8, p), son("vis_murmure", 0.25, 0.8, p, 0.6); } else if (f.q === "fourgon") (frappe = 9), (frappes = (frappes % 90) + 1), son("vis_fourgon", 0.85), void j.attendre(1.7).then(() => (cours && frappe ? dire("autre_fourgon", true) : 0)).catch(() => 0), marcel("vice_fourgon", 2.5); break; }
    }
  };
  let nerfN = 0;
  const bruits = (V: Visite, dt: number) => {
    const t = t0(); pluit(0.09); if (V.phase === "fini") return; if (elleSon) { const [p, l] = ou(V.elle.x, V.elle.z); void p, elleSon.regle(V.elle.fige || V.elle.attend > 0 ? 0.03 : clamp(0.12 + 1.1 * l * l + (V.distance < 3 ? 0.25 : 0), 0, 1), 0.95 + 0.1 * l); }
    if (noirSon) noirSon.regle(clamp(0.25 + (5 - V.talon) * 0.16, 0.2, 1));
    // The heart, which everybody hears.
    const peur = V.elle.chasse ? clamp(1.1 - V.distance / 9, 0.4, 1) : clamp((V.nerfs - 45) / 60), rythme = lerp(1.25, 0.42, peur); if (peur > 0.05 && V.phase !== "rite" && t - peurDe > rythme) (peurDe = t), son("vis_coeur", 0.2 + 0.6 * peur, 0.9 + 0.3 * peur), V.elle.chasse && j.signe(dedans, "toc"); if (V.phase === "rite") { const n = floor(V.rite.bat / V.battue + 0.02); if (n !== nerfN) (nerfN = n), son("vis_coeur", 0.75); }
    if (V.captif && t - coupsDe > 5.4) { coupsDe = t; const o = V.plan.poses[V.captif.o], [p, l] = ou(o.x, o.z); son("vis_coups", 0.12 + 0.6 * l, 1.25, p), son("respire", 0.08 + 0.3 * l, 1.1, p, 0.9); }
    if (V.moi.cache >= 0 && t - souffleDe > 3.2) (souffleDe = t), son("vis_souffle", 0.5); if (V.elle.chasse) return; const s = V.salle === V.chambre; if (s) entree += dt; if (s && entree > 5 && V.outil === "froid" && V.degres < 0) marcel("vice_froid"); if (s && V.outil === "champ" && V.aiguille > 4) marcel("vice_champ"); if (s && entree > 7 && V.outil === "traces" && V.fiche.signes.includes("traces")) marcel("vice_traces"); if (V.nerfs > 58) marcel("vice_nerfs", 0, 90); if (V.t > 75 && entree < 1) marcel("vice_aide", 0, 150); if (random() < dt * 0.02) eclair = 1;
  };
  let souffleDe = 0, entree = 0;
  // --- The night -----------------------------------------------------------------------------------------------------------------------
  j.tableau(null), (j.scene.piece = decor), (j.seuls = j.sobre = true), (j.montreTetes = false), j.scene.pose(-600, 884, 0.3), h.fond(null);
  j.temoin = () => ({ jeu: "vice", etape, plan, v, phs, dedans, note, cam, coches, main, M, agit, corps, prises: v?.prises, faute: (q: Outil) => (v && (v.outil = q), 0), finesse: (n: number) => ((fixe = true), (rang = n), M?.taille(...FINESSES[n])), fait: (f: Fait) => v?.faits.push(f), fil: v ? filme(v) : [] });
  const pretes = async (mot: string, dit: string) => { const la = [false, false], av = etape; etape = "service"; montre((i) => ({ ...poste(i), ph: "service", mot, dit })); j.ecoute = (i, q) => { if (q.r === "vice" && q.a === "pret" && !la[i]) (la[i] = true), change(i, { pret: true }), son("pop", 0.4); }; await j.jusqua(() => la[0] && la[1], 90); etape = av; };
  /** The van arrives; behind the picture, the house is built. */
  const arrive = async () => { (titre = ""), (route.van = 0), (route.lumiere = 0), (route.vide = false), vers("dehors"), pluit(0.3), son("vis_moteur", 0.6); const de = t0(); void j.jusqua(() => { const u = (t0() - de) / 3.4; (route.van = clamp(u, 0.001, 1)), (route.lumiere = clamp((t0() - de - 4.2) * 3)); return u > 2.6; }, 11).catch(() => 0); void j.attendre(5.2).then(() => ((eclair = 1), son("tonnerre", 0.35))).catch(() => 0); };
  try {
    vers("vide"), mur("Installez-vous."), h.fond("agence"), libre(); const ok = moteur(); if (!(await ok)) { (titre = ""), (plan = "coupe"), mur("Cet écran ne sait pas afficher ce jeu."); await j.attendre(5); return bilan; }
    (route.maison = MAISONS[(note.no ?? 0) % 5]), (route.graine = 1 + (note.total ?? 0)), (route.lumiere = 1), (route.sans = false), (titre = "Vice caché"), (sous = "Flamant Immobilier"), (depuis = t0()), vers("dehors"), pluit(0.25), mur("Installez-vous.", true); void j.attendre(2).then(() => ((eclair = 1), son("tonnerre", 0.3))).catch(() => 0); await j.jusqua(passe, 2); if (!passe()) await dire(note.no || note.fini ? "vice_revient" : "vice_entre"); await j.jusqua(passe, 1); titre = "";
    if (note.no || note.fini) { etape = "reprise"; const l = note.fini ? ["Une maison de plus", "Tout recommencer"] : [`Maison ${(note.no ?? 0) + 1}`, "Tout recommencer"], q = await choisir(j, note.fini ? "Cinq maisons vendues." : note.no === 1 ? "Une maison vendue." : `${note.no} maisons vendues.`, l, 60); if (q[0] === 1 && q[1] === 1) (note.no = 0), (note.fini = false), (note.argent = 0), (note.achats = {}), (note.vus = []), garde(); }
    dedans = ((note.total ?? 0) % 2) as Qui;
    for (;;) {
      // ---------------------------------------------------------------- An address
      const no = (no_ = note.no ?? 0), ordre = MAISONS[no % 5]; etape = "annonce"; (route.maison = ordre), h.fond("agence"), pluit(0.12), son("papier", 0.5), vers("annonce"), libre(), mur("Regardez l’annonce.", true); await dire(no < 5 && !note.fini ? (`vice_${ordre}` as Occasion) : "vice_encore"), await j.jusqua(passe, 1.6);
      const graine = floor(random() * 9000) + 1, vus = note.vus ?? []; v = new Visite(ordre, graine, no, { deja: vus.length >= ESPECES.length ? vus.slice(-3) : vus, sel: 1 + a("sel"), lumieres: 3 + a("fusible"), souffle: a("semelles") ? 1.6 : 1, calme: a("tisane") ? 0.75 : 1, dur: [0.68, 0.95, 1.1, 1.2, 1.3][min(no, 4)] }); (route.graine = graine), (patte = a("patte")), (bonne = photo = null), (coches = SIGNES.map(() => 0)), (soupcon = -1), dits.clear(), (entree = 0);
      etape = "arrive"; h.fond(null), libre(), mur("On arrive.", true), await arrive(); await j.attendre(0.4); const V = v; await M!.invite(V.espece), (corps = new Corps(V.espece, M!.squelette(V.espece)!)), M!.dresse(V.plan, habille(V.plan, V.maison), marquage(V)); if (!no && !note.total) { if (!passe()) await dire("vice_regle"); if (!passe()) await dire("vice_signes"); } else await j.jusqua(passe, 4.6);
      for (;;) {
        // ---------------------------------------------------------------- One goes in
        await pretes(V.captif ? "La relève" : NOM_M[ordre][0], V.captif ? "Quatre-vingts secondes pour ouvrir l’armoire." : "");
        (prise = null), (sil = null), (telly = null), (gros = null), (carte = null), (casse = 0.6), (rouge = 0), (main.x = main.y = main.demi = 0), (frappe = 0), (noirVan = 0), (refus = false), (avantPhase = V.phase), Object.assign(cam, { a: V.moi.a, ta: V.moi.a, x: V.moi.x, z: V.moi.z, tang: 0, roule: 0 }); vers("maison"), h.fond("veillee"), pluit(0.09), son("vis_porte", 0.6), son("vis_claque", 0.8, 0.9, 0, 1.4), son("vis_verrou", 0.6, 1, 0, 2.1), (titre = V.captif ? "La relève" : ""), (sous = V.captif ? "Suivez les coups." : ""), (depuis = t0()); etape = "visite"; postes(), (j.ecoute = agit), (cours = true); if (!V.captif && !no) marcel("vice_porte", 2.6, 60);
        await j.jusqua(() => !!prise || V.phase === "fini"); (cours = false), (j.ecoute = null); coupe(), j.sono.tais();
        if (!prise) break;
        // ---------------------------------------------------------------- Caught
        etape = "pris"; h.fond(null), mur(""), son(CRI_E[V.espece], 1), son("surgit", 0.4), (tremble = 1.1), (casse = 0.3), DEUX.forEach((i) => j.signe(i, "toc")); void j.jusqua(() => { const u = prise ? t0() - prise.de : 2; (casse = clamp(0.08 + u * u * 0.32)), (rouge = clamp((u - 0.95) * 1.6) * 0.8); return u > 1.6 || !prise; }, 2).catch(() => 0); await j.attendre(1.55); const n = PEINE[j.mode]; (carte = null), (casse = 0), (rouge = 0), vers("coupe"), son("vis_radio", 0.7), await j.attendre(1.1); if (V.releve()) { carte = dedans ? [0, n] : [n, 0]; boit(n, dedans), await dire("vice_pris"), await j.attendre(0.6); dedans = (dedans ? 0 : 1) as Qui; await dire("vice_releve", true); continue; }
        break;
      }
      silence(), (prise = null), h.fond(null);
      if (V.fin !== "ok") {
        // ---------------------------------------------------------------- Sold with the furniture
        etape = "perdu"; const n = PEINE[j.mode]; (carte = [n, n]), vers("coupe"), mur("Contrat annulé."), son("vis_rire", 0.6); DEUX.forEach((i) => boit(n, i)); await dire("vice_perdu"), await j.attendre(0.8); etape = "encore"; const q = await choisir(j, "On y retourne ?", ["Même adresse", "On rentre"], 90); if (q.some((x) => x === 1)) break; dedans = (dedans ? 0 : 1) as Qui; continue;
      }
      // ---------------------------------------------------------------- Sold
      etape = "dehors"; bilan.maisons++, (note.total = (note.total ?? 0) + 1), (note.vus = [...(note.vus ?? []), V.espece].slice(-8)); const propre = V.prises === 0; (bilan.marcel += propre ? 3 : 2), (paie = 3 + min(4, floor(no / 2)) + (propre ? 2 : 0) + min(2, V.photos)), (note.argent = (note.argent ?? 0) + paie); (route.van = 1), (route.lumiere = 0), (route.vide = true), vers("dehors"), pluit(0.22), h.fond("aube"), libre(), mur("Dehors.", true), son("vis_part", 0.6); await dire(propre ? "vice_dehors" : V.prises > 2 ? "vice_avale" : "vice_dehors"), await j.jusqua(passe, 0.8);
      etape = "dossier"; vers("dossier"), h.fond("agence"), libre(), mur("Dossier classé.", true); void j.attendre(4.4).then(() => { son("vis_tampon", 0.9), (tremble = 0.25); }).catch(() => 0); await j.jusqua(() => passe() && t0() - planDe > 5.2, 12);
      if (no >= 4 && !note.fini) (note.fini = true), (bilan.fini = true), (bilan.marcel += 3), (note.no = 5), garde(), (route.sans = true), (route.lumiere = 1), (route.van = 0), vers("dehors"), h.fond(null), mur("Cinq sur cinq."), await dire("vice_fin"), await j.attendre(0.8); else (note.no = no + 1), garde();
      // ---------------------------------------------------------------- The cupboard, then another address
      etape = "boutique"; vers("rayon"), h.fond("agence"), silence(); const pret = [false, false], etal = () => ({ argent: note.argent ?? 0, achats: { ...(note.achats ?? {}) } }); montre(() => ({ ph: "boutique", mot: "Le placard de l’agence", ...etal() })); j.ecoute = (i, q) => { if (q.r !== "vice") return; if (q.a === "pret" && !pret[i]) (pret[i] = true), change(i, { pret: true }), son("pop", 0.4); else if (q.a === "achete") { const k = q.q as Achat, r = RAYON[k]; if (!r || a(k) >= r[3] || (note.argent ?? 0) < r[2]) return j.signe(i, "non"); (note.argent = (note.argent ?? 0) - r[2]), (note.achats = { ...(note.achats ?? {}), [k]: a(k) + 1 }), garde(), son("caisse", 0.6), j.signe(i, "oui"), DEUX.forEach((x) => change(x, etal())); } }; void dire("vice_boutique"); await j.jusqua(() => pret[0] && pret[1], 90); j.ecoute = null;
      etape = "encore"; const q = await choisir(j, "Une autre maison ?", [NOM_M[MAISONS[(note.no ?? 0) % 5]][1], "On rentre"], 90); if (q.some((x) => x === 1)) break; dedans = (dedans ? 0 : 1) as Qui;
    }
  } finally { silence(), (cours = false), (j.ecoute = null), (j.scene.piece = null), (j.seuls = j.sobre = false), (j.temoin = null), (feuille.width = feuille.height = 1), (M as Maison3 | null)?.ferme(), (M = null), h.fond(null); }
  return bilan;
}
