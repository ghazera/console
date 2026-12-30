// An evening for three to twelve: the room fills up, then one thing after another, some for everybody, some for two of you while the others bet.
import type { Musique } from "../sono";
import { back, box, clamp, disc, floor, max, min, pick, random, shuffle, sin, smooth, TEXTE, write, type G } from "../pinceau";
import { carte, Fini, Lache, type Jeu } from "../jeu";
import { rayons } from "../joute";
import { affiche as vignette, MONTEES, monte } from "../arriere";
import { MANCHES } from "../manches";
import { tireMises, unite, vaut } from "../mises";
import { dessineMode, NOMS } from "../modes";
import { embleme } from "../objets";
import { maj, pastille } from "../outils";
import type { Ronde, Tete } from "../textes";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, toileDe, trait } from "../traits";
import type { Vue } from "../vues";
import { meteo, pub } from "../imprevus";
import { CORPS_B, lampe } from "./jeux-corps";
import { type EpreuveB, MOTS_B } from "./jeux-mots";
import { COUR_B } from "./jeux-cour";
import { SALON_B } from "./jeux-salon";
import { DISCRETS, LOIS, TITRES, TOURNEES } from "./mots-bande";
import { CX, Table, type Fete } from "./table";

/** What everybody plays. */
export const EPREUVES: Record<string, EpreuveB> = { ...MOTS_B, ...CORPS_B, ...SALON_B, ...COUR_B };
/** One against the other, while the others watch: those one can follow from the back of the room. */
const FACES: Ronde[] = ["western", "sumo", "colle", "saucisson", "boites", "patate", "barbichette", "goutte", "garcon", "pong", "enchere", "photo", "limbo", "jacques", "piou", "escargots", "vannes", "doublage", "proces", "rot", "caddie", "traite", "sourcils", "hante", "foot"];
/** Two of you against Marcel. */
const PAIRES_B: Ronde[] = ["shaker", "plateau", "mime", "dessin", "memory", "louche", "bruiteur", "bombe", "gobe", "signes", "sourire", "louvre", "chante", "cartes", "nenuphars", "lifting", "guimauve", "front", "secondes", "statues", "verlan", "fringale", "gps", "pompiers", "rire", "hurle", "detecteur", "torches"];
const FONDS_B: Record<string, Musique | null> = { moutons: "yeye", designe: "suspense", combien: "suspense", quiz: "buffet", vestiaire: "velours", replique: "velours", infiltre: "suspense", cocotte: "bombe", metro: "cavale", hisse: "hisse", carrelage: "cavale", frigo: null, message: "yeye", quarante: "buffet", chaises: null, pont: "suspense" };
const DUREES = [5, 10, 16, 24], MIN = 3;
export interface Regie {
  code: boolean[][];
  garde: () => void;
  note: () => void;
  fond: (m: Musique | null) => void;
  sans: Set<string>;
  jouees: () => Partial<Record<Ronde, number>>;
  joue: (r: Ronde) => void;
  affiche: (url: string) => void;
  deux: () => void;
  /** The investigation, everybody at once. False: it would not open. */
  manoir: (neuve: boolean, dedans: () => void) => Promise<boolean>;
}
/** The order of the night: everybody most of the time; two of you one time in three; and never the same thing twice, as long as there is something else. */
export function programme(n: number, gens: number, regie: Pick<Regie, "sans" | "jouees">): string[] {
  const joues = regie.jouees(), neuf = <T extends string>(l: T[]) => l.map((r) => [r, (joues[r as Ronde] ?? 0) + random() * 0.9] as const).sort((a, b) => a[1] - b[1]).map(([r]) => r);
  const nat = () => shuffle(Object.keys(EPREUVES).filter((r) => EPREUVES[r].min <= gens)), faces = neuf<string>([...FACES.filter((r) => !regie.sans.has(r)), ...Object.keys(MONTEES).map((x) => `t:${x}`)]), paires = neuf(PAIRES_B.filter((r) => !regie.sans.has(r)));
  let pile = nat();
  const out: string[] = [], calme = new Set(["infiltre", "replique", "quiz"]);
  for (let i = 0; i < n; i++) {
    // One warms up all together, and that is how it ends too.
    const deux = i % 3 === 2 && i < n - 1;
    if (deux) {
      const x = (floor(i / 3) % 3 === 2 ? paires.shift() ?? faces.shift() : faces.shift() ?? paires.shift());
      if (x) { out.push(x); continue; }
    }
    if (!pile.length) pile = nat();
    let k = i === 0 ? pile.findIndex((r) => r === "moutons" || r === "designe") : pile.findIndex((r) => !(calme.has(r) && calme.has(out[i - 1])) && r !== out[i - 1]);
    if (k < 0) k = 0;
    out.push(...pile.splice(k, 1));
  }
  return out;
}
export async function fete(j: Jeu, f: Fete, o: Regie) {
  const t = new Table(j, f, o.garde);
  f.change = () => 0;
  j.montreTetes = false;
  for (;;) {
    if (!f.lance) await salle(j, f, t, o);
    if (f.lieu !== "manoir") break;
    // One comes back from there among the chairs, and chooses again.
    f.vue = (k) => j.gens[k].vue.t === "manoir" || j.montreA(j.gens[k], { t: "manoir" }), (f.entre = () => void j.sono.jouer("porte", { vol: 0.4 })), (f.change = () => 0);
    await o.manoir(!f.n, () => (f.n = 1)), (f.lance = false), (f.n = 0), o.garde();
  }
  const attend = (k: number) => (t.gradin.pour(k), j.gens[k].vue.t === "bande" && (j.gens[k].vue as { ph: string }).ph === "gradin") || j.montreA(j.gens[k], salon(j, f, t, k, true));
  f.vue = (k) => {
    const v = j.gens[k].vue;
    // Back after a sleep, in the middle of something of theirs: it is still there.
    if (!t.jeu.includes(k) || v.t === "attente" || v.t === "tete") attend(k);
  };
  f.entre = () => (j.sono.jouer("porte", { vol: 0.4 }), void (j.sono.parole || j.dire(t.une("bande_arrive"), "joie", "salue").catch(() => 0)));
  f.change = () => 0;
  let vides = 0;
  while (f.n < f.ordre.length) {
    if (t.tous.length < 2) j.tablee = true, t.pose((g) => write(g, "On attend du monde", CX, 300, { size: 90, color: j.tons.texte, shade: "rgba(0,0,0,.45)" })), await j.jusqua(() => t.tous.length > 1);
    if (f.n) await entracte(j, f, t, o);
    const r = f.ordre[f.n], loi = f.loi;
    const joue = r in EPREUVES ? await commune(j, f, t, o, r) : await scene(j, f, t, o, r as Ronde);
    j.voile = null;
    if (!joue && vides++ < 6) {
      // Something else, then.
      const reste = Object.keys(EPREUVES).filter((x) => EPREUVES[x].min <= t.tous.length && !f.ordre.slice(max(0, f.n - 3), f.n + 1).includes(x));
      f.ordre[f.n] = pick(reste.length ? reste : ["moutons"]), o.garde();
      continue;
    }
    vides = 0;
    if (loi != null) await tribunal(j, f, t, loi);
    f.n++, o.garde();
  }
  await fin(j, f, t, o);
}

// --- The room fills up ----------------------------------------------------------------------------------------------
const salon = (j: Jeu, f: Fete, t: Table, k: number, attend = false): Vue => ({ t: "bande", ph: "salle", gens: j.gens.flatMap((x, i): [Tete, string][] => (x.id && !x.parti ? [[x.id, t.nom(i)]] : [])), hote: k === j.hote, lieu: f.lieu ?? "soiree", mode: j.mode, duree: f.duree, epice: j.epice, gages: j.gages, min: MIN, ...(attend ? { attend: true as const } : {}) });
async function salle(j: Jeu, f: Fete, t: Table, o: Regie) {
  const code = o.code, n = code.length, arrive: number[] = [], gens = () => j.gens.map((x, k) => ({ x, k })).filter(({ x }) => x.id && !x.parti), carre = toileDe(400, 400, (g) => { (g.fillStyle = "#1d0a22"); const c = 400 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code[y][x]) g.fillRect(x * c, y * c, c + 0.6, c + 0.6); });
  let part = false, deux = false, hote = -1;
  const montre = () => { hote = j.hote; j.gens.forEach((x, k) => x.id && !x.parti && (x.vue.t === "bande" && (x.vue as { ph: string }).ph === "salle" ? j.changeA(x, salon(j, f, t, k)) : j.montreA(x, salon(j, f, t, k)))); };
  f.vue = (k) => (j.montreA(j.gens[k], salon(j, f, t, k)), montre());
  f.entre = (k) => { arrive[k] = j.temps, j.sono.jouer("clochette", { vol: 0.6 }), j.scene.eclat(900, 300, TEINTES[j.gens[k].id!][2], 20, 420), j.sono.parole || void j.dire(t.une("bande_arrive"), "joie", "salue").catch(() => 0); };
  f.change = montre;
  o.fond("apero"), (j.tablee = false), (j.montreTetes = false);
  j.gens.forEach((x, k) => x.la && (x.id ? j.montreA(x, salon(j, f, t, k)) : j.montreA(x, { t: "tete", prises: j.gens.flatMap((y) => (y.id ? [y.id] : [])) })));
  j.tableau((g, u) => {
    const l = gens(), now = j.scene.t, col = l.length > 9 ? 4 : 3, L = max(1, Math.ceil(max(l.length, 3) / col)), r = L > 2 ? 56 : 66;
    write(g, "En bande", 1040, 92, { size: 96, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    carte(g, 706, 420, 372, 372, u, "#fff", () => g.drawImage(carre, -160, -160, 320, 320)), write(g, "Chacun vise avec son téléphone", 706, 656, { size: 32, w: 380, rows: 2, family: TEXTE, weight: 650, color: j.tons.texte });
    for (let i = 0; i < max(l.length, 3); i++) {
      const x = 1000 + 560 * (((i % col) + 0.5) / col), y = (L > 2 ? 226 : 250) + floor(i / col) * (L > 2 ? 182 : 216), p = l[i];
      if (!p) { g.setLineDash([14, 12]), (g.strokeStyle = "rgba(255,241,214,.5)"), (g.lineWidth = 5), disc(g, x, y, r - 6 + 2 * sin(now * 3 + i)), g.stroke(), g.setLineDash([]); continue; }
      const q = back((j.temps - (arrive[p.k] ?? -9)) * 2.4);
      rond(g, "rgba(0,0,0,.3)", x + 4, y + 7, r * q), (g.globalAlpha = p.x.la ? 1 : 0.4), tete(g, p.x.id!, x, y + 3 * sin(now * 2 + i), r * q, { t: now + i, joie: 0.9 }), (g.globalAlpha = 1);
      write(g, t.nom(p.k), x, y + r + 34, { size: 28, w: 560 / col - 8, rows: 1, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      if (p.k === j.hote) pastille(g, "invite", x + r * 0.62, y - r * 0.86, j.tons.or, INK, 20);
    }
    const mot = l.length < MIN ? `Encore ${MIN - l.length}` : `${l.length} à table`;
    pastille(g, mot, 1280, 790, l.length < MIN ? "rgba(0,0,0,.45)" : j.tons.frais, l.length < MIN ? j.tons.texte : j.tons.nuit, 44);
    g.save(), g.translate(706, 790), dessineMode(g, j.mode, -110, 0, 44, u), write(g, `${NOMS[j.mode][0]} · ${f.lieu === "manoir" ? "L’enquête" : f.duree}`, 26, 2, { size: 40, w: 230, rows: 1, color: j.tons.texte }), g.restore();
  });
  j.entend = (k, r) => {
    if (r.r !== "salle" || k !== j.hote) return;
    if (r.deux) return void (deux = true);
    if (r.mode && r.mode !== j.mode && r.mode in NOMS) (j.ambiance = r.mode), o.fond("apero"), j.sono.jouer("glisse");
    if (r.duree && DUREES.includes(r.duree)) f.duree = r.duree;
    if (r.lieu === "soiree" || r.lieu === "manoir") f.lieu = r.lieu;
    if (r.epice !== undefined) j.epice = !!r.epice;
    if (r.gages !== undefined) j.gages = !!r.gages;
    if (r.part && t.tous.length >= MIN) part = true;
    else j.sono.jouer("pop", { vol: 0.5 });
    o.note(), o.garde(), montre();
  };
  // Everybody is somebody who is not on stage.
  j.tels = [j.vide(), j.vide()];
  void j.dire(t.une("bande_bonsoir"), "joie", "salue").catch(() => 0);
  let dit = 0, de = j.temps;
  while (!part && !deux) {
    await j.jusqua(() => part || deux || j.hote !== hote, 24);
    if (j.hote !== hote) { montre(); continue; }
    if (part || deux) break;
    if (dit++ < 3 && t.tous.length < MIN && j.temps - de > 20) await j.dire(t.une("bande_manque"), "doute", "montre"), (de = j.temps);
  }
  j.entend = null;
  if (deux) throw o.deux(), new Fini();
  j.gens.forEach((x) => !x.id && x.lettre === null && (x.parti = true));
  if (f.lieu === "manoir") return (f.lance = true), (f.n = 0), (f.ordre = []), j.sono.jouer("gong"), o.garde();
  f.lance = true, (f.n = 0), (f.ordre = programme(f.duree, t.tous.length, o)), (f.loi = null), o.garde();
  t.ouvre(), t.mur("C’est parti !"), j.sono.jouer("gong"), j.sono.jouer("applaudit", { vol: 0.6 });
  t.pose((g, u) => (write(g, "Bonne soirée", CX, 250 + 6 * sin(u * 3), { size: 134 * back(u * 2), color: j.tons.or, shade: "rgba(0,0,0,.45)" }), write(g, j.mode === "eau" ? "Rien que des gages." : "On peut toujours dire non. Et personne ne conduit.", CX, 390, { size: 38, family: TEXTE, weight: 600, color: j.tons.texte })));
  j.scene.fete(CX, 200, 100), t.jeu.forEach((k) => ((t.saut[k] = j.temps + 0.12 * k), (t.joie[k] = 1)));
  await j.attendre(2.8);
}

// --- Everybody ------------------------------------------------------------------------------------------------------------
async function commune(j: Jeu, f: Fete, t: Table, o: Regie, r: string): Promise<boolean> {
  const e = EPREUVES[r];
  t.ouvre();
  if (t.jeu.length < e.min) return false;
  ruban(j, f), o.fond("apero");
  if (!(await t.annonce(e.titre, e.regle, e.logo, e.dit))) return false;
  o.fond(FONDS_B[r] ?? "apero"), o.joue(r as Ronde);
  await e.joue(t);
  o.fond("apero"), (j.tablee = true);
  return true;
}
/** The law of the moment, stuck in a corner. */
function ruban(j: Jeu, f: Fete) {
  const l = f.loi == null ? null : LOIS[f.loi];
  j.rappel = l ? (g) => {
    g.save(), g.translate(248, 852), g.rotate(-0.02), pave(g, "rgba(0,0,0,.4)", -226, -30, 460, 72, 8), pave(g, "#ffd23f", -232, -36, 460, 72, 8), write(g, l.dit, -2, 1, { size: 27, w: 430, rows: 2, color: INK, lead: 1.05 }), g.restore();
  } : null;
}

// --- Two of you, and a gallery -----------------------------------------------------------------------------------------------
/** A table of the back room, brought upstairs: two of you and Marcel. */
const montee = (j: Jeu, t: Table, o: Regie, nom: string, de: () => [number, number]): Pick<(typeof MANCHES)[Ronde], "titre" | "regle" | "joue"> => ({
  titre: nom, regle: MONTEES[nom], joue: async () => {
    const c = (i: 0 | 1) => t.convive(de()[i]), roi = await monte(j, {
      bu: (i) => void c(i).bu++, taffe: () => [0, 1].forEach((i) => (c(i as 0 | 1).taffe = Date.now())), sobre: () => Date.now() - max(c(0).taffe, c(1).taffe) < 150e3, fond: o.fond,
      marcel: async (n) => { for (let i = 0; i < min(2, n); i++) j.marcel.fait(j.mode === "verre" ? "boit" : j.mode === "nuage" ? "tire" : "eau"), j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { apres: 0.4 }), await j.attendre(1.7); },
    }, nom);
    return { ok: roi !== 2, note: roi === 2 ? 0 : 1, ...(roi < 2 ? { duel: roi as 0 | 1 } : {}) };
  },
});
async function scene(j: Jeu, f: Fete, t: Table, o: Regie, r: Ronde): Promise<boolean> {
  const salle = r.startsWith("t:") ? r.slice(2) : "", m = salle ? montee(j, t, o, salle, () => [a, b]) : MANCHES[r], face = !!salle || FACES.includes(r);
  // Sometimes nobody bets: one is behind one's own.
  const logo = (g: G, x: number, y: number, k: number, u: number) => (salle ? (g.save(), g.translate(x, y), g.scale(k / 150, k / 150), rond(g, j.tons.nuit, 0, 0, 150), g.beginPath(), g.arc(0, 0, 150, 0, 7), g.clip(), g.translate(0, 34), vignette(g, salle, u), g.restore()) : embleme(g, r, x, y, k, u));
  t.ouvre();
  if (t.jeu.length < 3) return false;
  // Those who have been up there least.
  const [a, b] = shuffle(t.jeu).sort((x, y) => t.convive(x).scene - t.convive(y).scene), l = t.jeu.filter((k) => k !== a && k !== b), mises = tireMises(j.mode, 4)[1], n = min(4, vaut(mises));
  ruban(j, f), o.fond(face ? "duel" : "apero"), j.sono.jouer("roule");
  const camps = face && !salle && t.jeu.length > 5 && random() < 0.5 ? new Map(shuffle(l).map((k, i) => [k, i % 2 as 0 | 1])) : null;
  let arret = 0;
  const de = j.temps, tourne = (i: number, but: number) => { const L = t.jeu.length, u = clamp((j.temps - de) / (2.3 + i * 0.5)); return t.jeu[(t.jeu.indexOf(but) + floor((1 - (1 - (1 - u) ** 3)) * L * 3 + 0.5)) % L]; };
  if (face) j.marcel.habille("arbitre");
  t.pose((g, u) => {
    const v = arret ? j.temps - arret : 0;
    write(g, m.titre, CX, 76, { size: 74, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    [a, b].forEach((k, i) => {
      const x = CX + (i ? 270 : -270), q = tourne(i, k);
      rond(g, "rgba(0,0,0,.35)", x + 5, 320, 152), rond(g, arret ? (i ? "#5cc9ff" : "#ff5d8f") : j.tons.or, x, 312, 150), rond(g, j.tons.nuit, x, 312, 136);
      tete(g, t.id(q), x, 312, 136 * (arret ? 1 + 0.16 * clamp(1 - v * 3) : 1), { t: j.scene.t, joie: arret ? (i ? -0.2 : 0.4) : 0, oeil: i ? -0.8 : 0.8 });
      if (arret) write(g, t.nom(k), x, 500, { size: 60, w: 460, rows: 1, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    });
    logo(g, CX, 312, 84 * back(u * 2), u), arret && write(g, face ? "contre" : "avec", CX, 500, { size: 38, color: j.tons.or });
  });
  t.mur("Qui va monter ?"), void j.dire(t.une(camps ? "bande_camps" : salle ? "bande_montee" : face ? "bande_duel" : "bande_duo"), "fier", "montre").catch(() => 0);
  for (let i = 0; i < 12; i++) j.sono.jouer("tic", { apres: 0.02 * i * i, vol: 0.6 });
  await j.attendre(2.9), (arret = j.temps), (t.phare = a), j.sono.jouer("adjuge"), [a, b].forEach((k) => ((t.saut[k] = j.temps), t.convive(k).scene++));
  await j.jusqua(() => !j.sono.parole, 5), await j.attendre(0.6);
  // --- What do the others think?
  t.phare = -1;
  const noms: [string, string] = [t.nom(a), t.nom(b)], paris: [string, string] = salle ? ["L’un des deux", "Marcel"] : face ? noms : ["Ils y arrivent", "Ils se ratent"];
  let ok = 0, autre = false;
  const vus = new Set<number>(), choix = new Map<number, number>();
  t.gradin.ouvre(l, m.titre, [a, b], camps ? undefined : paris, 15, camps ? (k) => `Vous êtes avec ${noms[camps.get(k)!]}` : undefined), camps?.forEach((c, k) => (t.gradin.mises.set(k, c), t.dis(k, noms[c], c ? "#5cc9ff" : "#ff5d8f"))), [a, b].forEach((k) => j.montreA(t.tel(k), { t: "pret", ronde: r, titre: m.titre, regle: m.regle, enjeu: j.mode === "eau" ? "En jeu : un gage" : `En jeu : ${n} ${unite(j.mode, n)}` }));
  j.entend = (k, x) => {
    if (t.gradin.recoit(k, x)) return void (t.gradin.mises.has(k) && !choix.has(k) && (choix.set(k, 1), (t.fait[k] = true)));
    if (k !== a && k !== b) return;
    if (x.r === "ok" && !vus.has(k)) vus.add(k), ok++, (t.fait[k] = true), j.changeA(t.tel(k), { fait: true } as Partial<Vue>), j.sono.jouer("pop");
    else if (x.r === "passe") autre = true;
  };
  t.pose((g, u) => {
    carte(g, CX, 292, 880, 440, u, j.tons.carte, () => {
      logo(g, 0, -112, 96, u), write(g, m.titre, 0, 30, { w: 800, size: 80, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.35)" }), write(g, m.regle, 0, 112, { w: 780, size: 34, rows: 2, family: TEXTE, weight: 600, color: j.tons.texte, lead: 1.2 });
      [a, b].forEach((k, i) => tete(g, t.id(k), i ? 352 : -352, -104, 66, { t: j.scene.t, joie: 0.3, rond: false, oeil: i ? -0.8 : 0.8 }));
    });
    if (camps) return;
    const s = [...t.gradin.mises.values()], p = s.filter((x) => !x).length;
    paris.forEach((q, i) => pastille(g, `${q} : ${i ? s.length - p : p}`, CX + (i ? 226 : -226), 552, i ? "#5cc9ff" : "#ff5d8f", INK, 32));
  });
  j.compte(16), await j.jusqua(() => autre || !t.ici(a) || !t.ici(b) || (ok > 1 && l.every((k) => !!camps || t.gradin.mises.has(k) || !t.ici(k))), 16), j.compte(null);
  if (ok < 2 && !autre) await j.jusqua(() => autre || ok > 1 || !t.ici(a) || !t.ici(b), 30);
  j.entend = null;
  if (autre || !t.ici(a) || !t.ici(b)) return t.gradin.ferme(), (j.voile = null), j.marcel.habille(null), false;
  t.gradin.clos(l), j.sono.jouer("cloche"), (t.fait = []);
  if (!camps) await j.dire(t.une("bande_paris"), "fier", "montre");
  t.bulle = [];
  // --- On stage. The round knows nothing of the others.
  j.tablee = false, j.monte(a, b), (j.montreTetes = true), (j.joie = [0.4, 0.4]), (j.fait = [false, false]), (j.version = "");
  j.entend = (k, x) => void t.gradin.recoit(k, x);
  const veille = setInterval(() => { if (j.absent) manque++; else manque = 0; if (manque > 25) j.arrete(() => new Lache()); }, 1000);
  let manque = 0, res: Awaited<ReturnType<typeof m.joue>> | null = null, lache = false;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  try {
    res = await m.joue(j, () => 0);
  } catch (e) {
    if (e instanceof Fini) throw e;
    if (!(e instanceof Lache)) console.error(e);
    lache = true;
  } finally {
    clearInterval(veille), t.gradin.ferme(), (j.entend = null);
  }
  const niveau = j.niveau, mode = j.mode;
  j.remet(), (j.niveau = niveau), (j.mode = mode), t.ouvre(), ruban(j, f), o.fond("apero");
  if (lache || !res || res.annule) return t.mur("On oublie ça"), await j.attendre(0.8), lache;
  o.joue(r);
  // --- Who pays?
  const du = new Map<number, number>(), roi = res.duel === undefined ? -2 : res.duel, juste = salle ? (res.ok ? 0 : 1) : roi === -2 ? (res.ok ? 0 : 1) : roi, plus = (k: number, x: number) => du.set(k, (du.get(k) ?? 0) + x);
  const gagnent = roi === -2 ? (res.ok ? [a, b] : []) : roi === 0 ? [a] : roi === 1 ? [b] : [], perdent = roi === -2 ? (res.ok ? [] : [a, b]) : roi === 0 ? [b] : roi === 1 ? [a] : [a, b];
  gagnent.forEach((k) => (t.points(k, 3), (t.joie[k] = 1), (t.saut[k] = j.temps))), perdent.forEach((k) => (plus(k, roi === -1 ? 1 : n), (t.joie[k] = -0.9)));
  t.gradin.mises.forEach((x, k) => {
    const c = t.convive(k);
    if (juste < 0) return;
    if (camps) return x === juste ? (t.points(k, 2), t.dis(k, "Gagné", j.tons.frais), void (t.joie[k] = 1)) : (plus(k, min(2, n)), t.dis(k, "Perdu", j.tons.vif), void (t.joie[k] = -0.6));
    if (x === juste) c.flair[0]++, t.points(k, 1), t.dis(k, "Gagné", j.tons.frais), (t.joie[k] = 1);
    else c.flair[1]++, plus(k, 1), t.dis(k, "Perdu", j.tons.vif), (t.joie[k] = -0.6);
  });
  t.pose((g, u) => {
    const k = back(u * 2), q = gagnent.length ? gagnent : [a, b];
    rayons(g, CX, 290, 380, j.scene.t, gagnent.length ? j.tons.or : j.tons.vif, 0.22);
    q.forEach((x, i) => tete(g, t.id(x), CX + (i - (q.length - 1) / 2) * 300, 280 + 9 * sin(u * 7 + i), 140 * max(0.01, k), { t: j.scene.t, joie: gagnent.length ? 1 : -0.9, rond: false }));
    write(g, roi === -1 ? "Égalité !" : camps && gagnent.length ? `Le camp de ${t.nom(gagnent[0])} !` : salle && !gagnent.length ? "Marcel gagne !" : gagnent.length ? (roi === -2 ? "Bravo !" : `${t.nom(gagnent[0])} gagne !`) : "Raté !", CX, 506, { size: 100, w: 960, rows: 1, color: gagnent.length ? j.tons.or : j.tons.vif, shade: "rgba(0,0,0,.45)" });
  });
  t.mur("Regardez le mur"), j.sono.jouer(gagnent.length ? "gagne" : "perdu"), gagnent.length && (j.sono.jouer("applaudit", { vol: 0.6 }), j.scene.fete(CX, 260, 90));
  await j.dire(t.une(roi === -1 ? "bande_nul" : gagnent.length ? "bande_gagne" : "bande_perd"), gagnent.length ? "joie" : "doute", gagnent.length ? "applaudit" : "rit");
  await j.attendre(0.4);
  await t.sert(du, juste < 0 ? undefined : camps ? `Le camp de ${noms[1 - juste]}` : "Les perdants, et leurs amis");
  if (gagnent.length) await t.donne(pick(gagnent), 2);
  return true;
}

// --- Between two ------------------------------------------------------------------------------------------------------------------
async function entracte(j: Jeu, f: Fete, t: Table, o: Regie) {
  t.ouvre(), ruban(j, f), o.fond("apero");
  // Water, now and then, for everybody: it is a rule, not a joke.
  if (f.n - (f.eau ?? 0) >= 5) return (f.eau = f.n), await palmares(j, f, t), void (await eau(j, t));
  const l: (() => Promise<unknown>)[] = [() => lampe(t), () => tournee(j, t)];
  if (f.loi == null && f.n < f.ordre.length - 1) l.push(() => loi(j, f, t));
  if (!j.sansGage) l.push(() => t.gage(pick(t.jeu)), () => t.gage(pick(t.jeu)));
  const court: (() => Promise<unknown>)[] = [() => meteo(j), () => pub(j)], u = random();
  if (u < 0.22) return;
  if (u < 0.34) return void (j.monte(t.jeu[0], t.jeu[1] ?? t.jeu[0]), t.mur("Regardez le mur"), await pick(court)(), (j.tels = [j.vide(), j.vide()]), t.ouvre());
  await pick(l)();
}
async function loi(j: Jeu, f: Fete, t: Table) {
  const i = j.tire("b_loi", LOIS, (x) => !x.m || x.m === j.mode);
  j.sono.jouer("adjuge");
  t.pose((g, u) => carte(g, CX, 300, 860, 420, u, "#f7ecd2", () => {
    write(g, "Nouvelle loi", 0, -146, { size: 58, color: "#b3243f" }), trait(g, "#b3243f", 4, -190, -108, 190, -108), write(g, LOIS[i].dit, 0, 10, { size: 66, w: 760, rows: 3, color: INK });
    const k = back(u * 2 - 1.4);
    if (k > 0) g.save(), g.translate(318, 138), g.rotate(-0.25), g.scale(k, k), (g.strokeStyle = "#b3243f"), (g.lineWidth = 7), disc(g, 0, 0, 58), g.stroke(), write(g, "Vu", 0, 2, { size: 46, color: "#b3243f" }), g.restore();
  }, -0.015));
  t.mur("Nouvelle loi"), await j.dire(t.une("bande_loi"), "fier", "montre"), await j.dire(`loi_b.${i}`, "fier");
  f.loi = i, ruban(j, f), await j.attendre(0.8);
}
async function tribunal(j: Jeu, f: Fete, t: Table, i: number) {
  t.ouvre(), (f.loi = null), (j.rappel = null);
  if (t.jeu.length < 3) return;
  t.pose((g, u) => (write(g, "Qui a craqué ?", CX, 150, { size: 110, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), carte(g, CX, 370, 760, 210, u, "#f7ecd2", () => write(g, LOIS[i].dit, 0, 0, { size: 52, w: 690, rows: 2, color: INK }), 0.012)));
  void j.dire(t.une("bande_tribunal"), "fier", "montre").catch(() => 0);
  const votes = await t.vote("Qui a craqué ?", 16, { soi: true }), n = new Map<number, number>();
  votes.forEach((k) => n.set(k, (n.get(k) ?? 0) + 1));
  const top = max(0, ...n.values()), l = [...n].filter(([, x]) => x === top).map(([k]) => k);
  t.mur("Regardez le mur"), n.forEach((x, k) => t.dis(k, `×${x}`)), j.sono.jouer("adjuge"), await j.attendre(1);
  // One voice is a grudge; two are proof.
  if (top < 2 || l.length > 2) return void (await j.dire(t.une("bande_innocent"), "doute", "secoue"));
  l.forEach((k) => ((t.joie[k] = -1), (t.saut[k] = j.temps))), await t.sert(new Map(l.map((k) => [k, 2])), "Pris sur le fait");
}
async function tournee(j: Jeu, t: Table) {
  const i = j.tire("b_tournee", TOURNEES), mot = `${j.mode === "nuage" ? "Une taffe" : j.mode === "eau" ? "Un gage" : "Une gorgée"} pour ceux qui…`;
  j.sono.jouer("piece");
  t.pose((g, u) => (write(g, mot, CX, 150, { size: 74, w: 960, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), carte(g, CX, 356, 880, 260, u - 0.3, j.tons.vif, () => write(g, `…${TOURNEES[i]}`, 0, 0, { size: 62, w: 800, rows: 3, color: "#fff6e2" }), -0.012)));
  void j.dire(t.une("bande_tournee"), "joie", "montre").then(() => j.dire(`tournee_b.${i}`, "joie")).catch(() => 0);
  const got = await t.choix(`…${TOURNEES[i]} ?`, ["C’est moi", "Pas moi"], 14, { oui: true }), l = [...got].filter(([, x]) => !x).map(([k]) => k);
  l.forEach((k) => ((t.saut[k] = j.temps), t.dis(k, "Moi", j.tons.or)));
  await j.attendre(1);
  if (l.length) await t.sert(new Map(l.map((k) => [k, 1])), "Santé, les honnêtes");
  else await j.dire(t.une("b_combien_zero"), "choc", "secoue");
}
async function eau(j: Jeu, t: Table) {
  const bu = new Set<number>();
  t.fait = [], (t.bulle = []);
  t.pose((g, u) => {
    write(g, "De l’eau", CX, 110, { size: 110, color: j.tons.frais, shade: "rgba(0,0,0,.45)" });
    const q = 1 - bu.size / max(1, t.jeu.length);
    pave(g, "rgba(210,240,255,.2)", CX - 96, 200, 192, 300, 34), g.save(), box(g, CX - 88, 208, 176, 284, 28), g.clip(), (g.fillStyle = "#6fd0ff"), g.beginPath(), g.moveTo(CX - 100, 500);
    for (let i = 0; i <= 12; i++) g.lineTo(CX - 100 + i * 17, 492 - 262 * smooth(min(1, u)) * q + 6 * sin(u * 4 + i * 0.9));
    g.lineTo(CX + 104, 500), g.fill(), g.restore(), (g.strokeStyle = "rgba(235,250,255,.85)"), (g.lineWidth = 7), box(g, CX - 96, 200, 192, 300, 34), g.stroke();
    [0, 1, 2].forEach((i) => rond(g, "rgba(255,255,255,.7)", CX - 40 + i * 40, 460 - ((u * 60 + i * 70) % 220) * q, 6 + i));
  });
  t.montre({ t: "mur", mot: "Un verre d’eau", ok: "C’est bu", non: "Plus tard" }), void j.dire(t.une("bande_eau"), "tendre", "eau").catch(() => 0);
  j.entend = (k, r) => {
    if ((r.r !== "ok" && r.r !== "passe") || bu.has(k)) return;
    bu.add(k), r.r === "ok" && ((t.fait[k] = true), (t.saut[k] = j.temps), j.sono.jouer("glou", { vol: 0.5 })), j.montreA(t.tel(k), { t: "mur", mot: r.r === "ok" ? "Bien" : "Plus tard, alors" });
  };
  await j.jusqua(() => t.jeu.every((k) => bu.has(k) || !t.ici(k)), 25), (j.entend = null), await j.attendre(0.6);
}
/** Where everybody stands. */
async function palmares(j: Jeu, f: Fete, t: Table) {
  const l = [...t.jeu].sort((a, b) => t.convive(b).pts - t.convive(a).pts).slice(0, 12), top = max(1, t.convive(l[0]).pts), L = min(52, 440 / l.length);
  t.mur("Le classement"), j.sono.jouer("rouleau", { vol: 0.4 });
  t.pose((g, u) => {
    write(g, `Après ${f.n} épreuves`, CX, 70, { size: 62, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    l.forEach((k, i) => {
      const y = 134 + i * L, v = smooth(u * 1.3 - 0.1 * (l.length - i)), w = 120 + (640 * t.convive(k).pts * v) / top;
      pave(g, "rgba(0,0,0,.35)", 640, y, 800, L - 8, 14), pave(g, i ? TEINTES[t.id(k)][2] : j.tons.or, 640, y, w, L - 8, 14), tete(g, t.id(k), 640 + w, y + (L - 8) / 2, L * 0.52, { t: j.scene.t, joie: i ? 0.4 : 1, rond: false });
      write(g, t.nom(k), 620, y + (L - 8) / 2, { size: min(30, L * 0.62), align: "right", color: j.tons.texte }), write(g, String(floor(t.convive(k).pts * v)), 1476, y + (L - 8) / 2, { size: min(36, L * 0.7), color: j.tons.or });
    });
  });
  await j.attendre(4.6);
}

// --- The end -------------------------------------------------------------------------------------------------------------------------------
/** What each will be remembered for: nobody goes home without something. */
export function titres(t: Table, l: number[]): Map<number, string> {
  const out = new Map<number, string>(), c = t.convive, meilleur = (titre: string, f: (k: number) => number, min_ = 1) => {
    const x = l.filter((k) => !out.has(k)).sort((a, b) => f(b) - f(a))[0];
    if (x !== undefined && f(x) >= min_) out.set(x, TITRES[titre]);
  };
  meilleur("roi", (k) => c(k).pts), meilleur("cible", (k) => c(k).cible, 2), meilleur("soif", (k) => c(k).bu, 2), meilleur("mouton", (k) => c(k).seul), meilleur("bavard", (k) => c(k).jets, 6), meilleur("pari", (k) => c(k).flair[0] - c(k).flair[1], 1), meilleur("donneur", (k) => c(k).donne, 2), meilleur("scene", (k) => c(k).scene), meilleur("sage", (k) => c(k).sage);
  const reste = shuffle(DISCRETS);
  l.forEach((k) => out.has(k) || out.set(k, reste.pop()!));
  return out;
}
async function fin(j: Jeu, f: Fete, t: Table, o: Regie) {
  t.ouvre(), (j.rappel = null), o.fond(null);
  const l = [...t.jeu].sort((a, b) => t.convive(b).pts - t.convive(a).pts), noms = titres(t, l);
  if (!l.length) return;
  t.pose(null), t.mur("C’est la fin…"), j.sono.jouer("roule"), await j.dire(t.une("bande_fin"), "tendre", "montre");
  const trois = l.slice(0, 3);
  let vu = 0, de = j.temps;
  o.fond("fete"), trois.forEach((k) => t.sorti.add(k));
  t.pose((g, u) => {
    trois.forEach((k, i) => {
      const x = CX + [0, -290, 290][i], h = [250, 176, 118][i], la = vu > 2 - i, v = la ? back((j.temps - de) * 2 + (vu - (3 - i))) : 0;
      pave(g, "rgba(0,0,0,.35)", x - 126, 574 - h, 264, h + 40, 12), pave(g, ["#ffd23f", "#cfd6e4", "#d99a5c"][i], x - 132, 566 - h, 264, h + 40, 12), pave(g, "rgba(255,255,255,.35)", x - 132, 566 - h, 264, 14, 8), write(g, String(i + 1), x, 566 - h + 62, { size: 84, color: "rgba(43,18,48,.75)" });
      if (!la) return;
      if (!i) rayons(g, x, 200, 330, u, "#ffd23f", 0.3);
      rond(g, TEINTES[t.id(k)][2], x, 566 - h, 66 * v, 46 * v), tete(g, t.id(k), x, 566 - h - 82 + 7 * sin(u * 6 + i), (i ? 76 : 92) * v, { t: j.scene.t, joie: 1, rond: false }), write(g, t.nom(k), x, 566 - h + 126, { size: 34, w: 240, rows: 1, color: INK });
      if (!i) { const y = 566 - h - 182 + 7 * sin(u * 6); (g.fillStyle = "#ffc94d"), g.beginPath(); for (const [a, b] of [[-54, 34], [-62, -26], [-28, 4], [0, -44], [28, 4], [62, -26], [54, 34]]) g.lineTo(x + a * v, y + b * v); g.fill(), rond(g, "#e4383f", x, y + 14, 8 * v); }
    });
  });
  for (vu = 1; vu <= trois.length + (3 - trois.length); vu++) (de = j.temps), j.sono.jouer(vu === 3 ? "gagne" : "bon", { rate: 0.85 + 0.1 * vu }), vu === 3 && (j.scene.fete(CX, 180, 130), j.sono.jouer("applaudit", { vol: 0.8 })), await j.attendre(vu === 3 ? 0.6 : 1.4);
  vu = 3, await j.dire(t.une("bande_roi"), "joie", "applaudit"), await j.attendre(1.2);
  // --- The poster, that everybody takes home.
  const c = document.createElement("canvas");
  (c.width = 1200), (c.height = 900), affiche(c.getContext("2d")!, j, t, l, noms);
  t.pose((g, u) => {
    const k = back(u * 1.6);
    g.save(), g.translate(1040, 430), g.rotate(0.015 + (1 - k) * 0.4), g.scale(max(0.01, k * 0.84), max(0.01, k * 0.84)), (g.fillStyle = "rgba(0,0,0,.4)"), g.fillRect(-590, -436, 1200, 900), g.drawImage(c, -600, -450), g.restore();
  }, false);
  j.sono.jouer("papier"), t.mur("Votre affiche arrive"), await j.dire(t.une("bande_adieu"), "tendre", "salue");
  const image = c.toDataURL("image/jpeg", 0.82);
  let encore = false;
  o.affiche(image), (f.fini = true), o.garde(), t.montre({ t: "fin", image: true }), t.tous.forEach((k) => j.imageA(t.tel(k), image));
  j.entend = (_, r) => r.r === "ok" && (encore = true);
  j.tablee = false;
  await j.jusqua(() => encore), (j.entend = null), o.affiche("");
  // The same people, another evening: they are already sitting down.
  Object.assign(f, { lance: false, n: 0, ordre: [], loi: null, eau: 0 }), delete f.fini, f.gens.forEach((x) => Object.assign(x, { pts: 0, bu: 0, scene: 0, cible: 0, seul: 0, flair: [0, 0], jets: 0, donne: 0, sage: 0 })), o.garde();
  throw new Fini();
}
function affiche(g: G, j: Jeu, t: Table, l: number[], noms: Map<number, string>) {
  const { tons } = j, n = l.length, col = n < 5 ? n : n < 9 ? 4 : 4, L = Math.ceil(n / col), w = 1120 / col, h = 624 / L, r = min(w * 0.27, h * 0.3);
  (g.fillStyle = tons.fond), g.fillRect(0, 0, 1200, 900), g.save(), g.translate(600, 480), rayons(g, 0, 0, 900, 0.3, tons.vif, 0.14), g.restore();
  (g.strokeStyle = tons.or), (g.lineWidth = 10), g.strokeRect(24, 24, 1152, 852), write(g, "La Nuit du Flamant", 600, 96, { size: 88, color: tons.or, shade: "rgba(0,0,0,.45)" });
  write(g, `${n} à table. ${maj(new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }))}.`, 600, 164, { size: 34, family: TEXTE, weight: 650, color: tons.texte });
  l.forEach((k, i) => {
    const m = floor(i / col), dans = m === L - 1 ? n - m * col : col, x = 600 + ((i % col) - (dans - 1) / 2) * w, y = 196 + h * (m + 0.36);
    rond(g, "rgba(0,0,0,.35)", x + 5, y + 8, r), tete(g, t.id(k), x, y, r, { t: 1.2 + i, joie: 0.9 });
    write(g, t.nom(k), x, y + r * 1.32 + 14, { size: 36, w: w - 16, rows: 1, color: tons.texte, shade: "rgba(0,0,0,.4)" }), write(g, noms.get(k)!, x, y + r * 1.32 + 46, { size: 23, w: w - 22, rows: 1, family: TEXTE, weight: 650, color: tons.or, lead: 1.1 });
  });
  write(g, "Personne n’a conduit.", 600, 846, { size: 28, family: TEXTE, weight: 650, color: tons.texte });
}
