// The evening, from the first "bonsoir" to the poster: who sits where, what comes next, who drinks.
import type { Musique } from "./sono";
import { back, box, disc, max, min, PI, pick, random, shuffle, sin, smooth, TEXTE, write, type G } from "./pinceau";
import { keep, kept } from "./fil";
import { crier } from "./bruits";
import { carte, DEUX, Fini, PLACES_MAX, type Jeu, type Qui, type Tel } from "./jeu";
import { fete, type Regie } from "./bande/fete";
import { gardeClips, lisLien, MAX_CLIPS, mesClips } from "./clips";
import { HT, L } from "./corps";
import { arriere, type Compte } from "./arriere";
import { convive, propreNom, type Fete } from "./bande/table";
import { echange, podium, sort, type Colis } from "./envoi";
import { DUELS, estDuel, MANCHES, SOIREES } from "./manches";
import { affiche, NUMEROS, numero } from "./numeros";
import { betise, berce, couve, eclot, faim, nid, parle, prenom, rentre, taille } from "./berceau";
import { bille, bisou, brocante, grattage, meteo, mouche, panne, pince, pub } from "./imprevus";
import { machine, roue, type Regles, type Sort } from "./hasard";
import { accroche, apart, dialogue, gag, Guet, interdit } from "./gags";
import { prochains, restes, trame, type Memoire, type Trame } from "./trame";
import { GAGS, type Gag } from "./mots-gags";
import { chanvre } from "./pictos";
import { affiche as poster, AVENTURES, DEVANT, JEUX_M, JOURS_M, PLACES } from "./lieux";
import { MAX_MENU } from "./menu";
import { toileDe } from "./traits";
import { but, double, gobelet, joint, molette, PLAFOND, tireMises, unite, vaut, type Mise } from "./mises";
import { dessineMode, NOMS } from "./modes";
import { embleme, traits } from "./objets";
import { autre as enFace, choisir, maj, nomDe, pastille, regardezLeMur, son, type Souvenir } from "./outils";
import { ALBUM } from "./cliches";
import { BOUGIES, FROUSSES, plan, type Descente } from "./descente";
import { surgit } from "./nain";
import { ascenseur, boutique, cellier, compteBougies, coupure, disjoncteur, epilogue, souvenirs } from "./soussol";
import { Poussin, type Espece } from "./poussin";
import { MUE, RETOUR } from "./mue";
import { arrose } from "./plante";
import { qr } from "./qr";
import { enquete } from "./enquete";
import { quitte } from "./quitte";
import { ETAT, tete } from "./tetes";
import { oublieTete, tronche } from "./trombines";
import { bande, denonce, tord } from "./tordus";
import { TORDUS } from "./mots-tordus";
import { version, vue } from "./versions";
import { VERSIONS } from "./mots-versions";
import { CHANVRE, DECRETS, GAGES, GRAND_GAGE, ORDRES, PETS, PRIX, type Pet, type Mode, type Occasion, type Ronde, type Tete, TETES } from "./textes";
import { propre, type Look } from "./garde-robe";
import { compte, maison, NUITS, PAR_NUIT, type Maison } from "./maison";
import { GENS, THEMES, type Gens, type Theme } from "./mots-maison";
import { onFrappe } from "./on-frappe";
import { minute } from "./abri-jeu";
import { bobine } from "./bobine-jeu";
import { pension } from "./pension-jeu";
import { vice } from "./vice-jeu";
import { palier } from "./horreurs";
import { logis } from "./logis-jeu";
import { programmeR } from "./recre";
import { donjon, type AppelO } from "./donjon-jeu";
import { train } from "./heist-jeu";
import { taule } from "./taule-jeu";
import { recre, type SuiteR } from "./recre-jeu";
import { PAROLE, type Camp, type Jeux, type Lieu, type Reponse, type Suivi, type Vue } from "./vues";

const MODES: Mode[] = ["verre", "nuage", "eau"], CX = 1000;
const SAGE: Record<Mode, string> = { verre: "Entre adultes. De petites gorgées, et de l’eau.", nuage: "Entre adultes. Jamais les deux le même soir.", eau: "Pour ceux qui conduisent, ou pas." };
const DUREES = [5, 10, 16, 24], LIEUX: Lieu[] = PLACES.map((p) => p.id);
/** How long the end of the world lasts, for each length of evening. */
const JOURS_DE: Record<number, number> = JOURS_M;
const CAMPS: Record<Camp, string> = { marcel: "contre Marcel", melange: "avec des duels", duel: "l’un contre l’autre" };
const FOND: Partial<Record<Ronde, Musique | null>> = { guet: "guet", allo: "guet", flash: "sourd", judas: "visite", shaker: "suspense", plateau: "suspense", mime: "suspense", dessin: "suspense", rire: null, souffle: "lagune", mot: "velours", question: "velours", prout: null, memory: null, labyrinthe: "suspense", soleil: null, zapping: null, bruiteur: null, clown: "suspense", envers: null, louche: "suspense", detecteur: "velours", coussin: "suspense", bombe: null, buffet: "buffet", regard: "suspense", gobe: null, signes: "suspense", sourire: null, louvre: null, chante: null, cartes: "fete", nenuphars: "fete", lifting: "fete", guimauve: "lagune", colonel: "marche", western: null, sumo: "duel", colle: "suspense", saucisson: "duel", boites: "velours", connais: "velours", patate: null, barbichette: "duel", goutte: "suspense", garcon: "marche", pong: "duel", enchere: "duel", front: "fete", levres: null, secondes: "velours", photo: "fete", statues: "suspense", verlan: null, ardoise: "velours", philo: "velours", roule: "lagune", fringale: "danse", limbo: "fete", jacques: "marche", smack: null, piou: null, escargots: "lagune", intrus: "fete", vannes: "velours", episode: "village", doublage: null, proces: null, rot: null, caddie: "rayon", foot: "fete", broyeur: "suspense", film: null, service: "cuisine", bataille: "bataille", cestqui: "suspects", alliance: "bataille", flotte: "large", armada: "large", gps: "route", pompiers: "pompe", traite: "ferme", sourcils: "yeye", hante: "soussol", esprit: "esprit", torches: "torche", clin: "soussol", dort: "sourd", couloir: "couloir", hurle: "monstre" };
const TEMPO: Partial<Record<Musique, number>> = { apero: 112 / 60, suspense: 126 / 60, nuage: 72 / 60, velours: 84 / 60, lagune: 0, danse: 124 / 60, buffet: 138 / 60, fete: 132 / 60, marche: 92 / 60, duel: 104 / 60, salle: 88 / 60, ferme: 88 / 60, yeye: 152 / 60 };
const RECOMPENSE: Record<Ronde, keyof typeof PRIX> = { guet: "vigiles", allo: "espions", flash: "vigiles", judas: "savants", telepathie: "telepathes", nous: "telepathes", mime: "mimes", shaker: "barmans", rire: "marbre", plateau: "equilibre", dessin: "artistes", monstre: "artistes", mot: "poetes", question: "poetes", souffle: "zen", flan: "savants", prout: "espions", memory: "nez", labyrinthe: "amis", soleil: "amis", zapping: "marbre", bruiteur: "mimes", clown: "clowns", photo: "mannequins", envers: "nez", louche: "savants", detecteur: "espions", coussin: "clowns", bombe: "demineurs", buffet: "gardiens", regard: "vigiles", gobe: "gloutons", signes: "mimes", sourire: "marbre", louvre: "voleurs", chante: "divas", cartes: "forains", nenuphars: "forains", lifting: "artistes", guimauve: "forains", colonel: "soldats", western: "rivaux", sumo: "rivaux", colle: "rivaux", saucisson: "rivaux", boites: "rivaux", connais: "rivaux", patate: "rivaux", barbichette: "rivaux", goutte: "rivaux", garcon: "rivaux", pong: "rivaux", enchere: "rivaux", front: "mimes", levres: "espions", secondes: "telepathes", statues: "mimes", verlan: "nez", ardoise: "artistes", philo: "savants", roule: "artistes", fringale: "gloutons", limbo: "rivaux", jacques: "rivaux", smack: "rivaux", piou: "rivaux", escargots: "rivaux", intrus: "rivaux", vannes: "rivaux", episode: "artistes", doublage: "divas", proces: "rivaux", rot: "divas", caddie: "rivaux", foot: "rivaux", broyeur: "artistes", film: "artistes", service: "gloutons", bataille: "rivaux", cestqui: "rivaux", alliance: "gardiens", armada: "gardiens", flotte: "rivaux", gps: "amis", pompiers: "equilibre", traite: "rivaux", sourcils: "rivaux", hante: "rivaux", esprit: "rivaux", torches: "vigiles", clin: "vigiles", dort: "espions", couloir: "vigiles", hurle: "mimes" };
/** What a round needs of the telephones: without it, another one is played. */
type Sens = "camera" | "micro";
const SENS: Partial<Record<Ronde, Sens>> = { doublage: "micro", rot: "micro", regard: "camera", gobe: "camera", signes: "camera", sourire: "camera", louvre: "micro", chante: "micro", barbichette: "camera", statues: "camera", jacques: "camera", limbo: "camera", smack: "micro", verlan: "micro", sourcils: "camera", hante: "camera", clin: "camera", hurle: "camera", dort: "micro" };
const MODELES: Partial<Record<Ronde, "visage" | "mains" | "corps">> = { photo: "visage", regard: "visage", gobe: "visage", sourire: "visage", signes: "mains", barbichette: "visage", statues: "corps", jacques: "corps", limbo: "corps", sourcils: "visage", hante: "visage", clin: "visage", hurle: "visage", foot: "visage", broyeur: "visage", film: "visage" };
/** The twelve of the first night: whoever has already played knows them. */
const PREMIERES: Ronde[] = ["telepathie", "shaker", "plateau", "rire", "mime", "nous", "flan", "monstre", "dessin", "souffle", "question", "mot"];
const IMPREVUS = {
  roue: "La roue de Marcel", machine: "La machine à sous", grattage: "Les tickets à gratter", pince: "La pince à peluches", bille: "La planche à billes", panne: "Les pannes de courant", mouche: "La mouche", brocante: "Le vide-grenier", poussin: "L’œuf", bebe: "La vie du petit",
  mino: "Les visites d’Astérion", colonel: "Les visites du colonel", numero: "Les numéros en costume", telephone: "Les coups de fil", pensee: "Les pensées de Marcel", quoi: "Une nouvelle à annoncer", meteo: "La météo", pub: "La page de pub", pet: "Les instants de poésie",
};
/** What an evening keeps in mind, and this wall from one evening to the next. */
const memoire: Memoire = { garde: (k, v) => (v === undefined ? kept(k) : (keep(k, v), v)) };
/** Those that give something away. */
const FETES = ["roue", "machine", "grattage", "pince", "bille", "panne", "mouche", "brocante"] as const;
type Imprevu = keyof typeof IMPREVUS;
interface Partie {
  mode: Mode;
  epice: boolean;
  duree: number;
  ordre: Ronde[];
  n: number;
  /** What each round is worth, drawn beforehand. */
  mises: Mise[];
  /** Sips, puffs: his, then yours. */
  marcel: number;
  nous: [number, number];
  notes: [Ronde, number][];
  souvenirs: Souvenir[];
  /** When the last puffs were offered: they need time. */
  taffe: number;
  /** The last round after which he offered a deal. */
  quitte: number;
  /** What already interrupted the show. */
  farces: Imprevu[];
  /** How much of a plant he has been: 0..3; and whether it has come up again. */
  larve?: number;
  vomi?: boolean;
  /** The name of Marcel's son, once he is there. */
  fils: string;
  /** What it is, and how old: 0..3. */
  petit?: { espece: Espece; age: number };
  /** The government has already forced its way through. */
  force: boolean;
  tetes: [Tete, Tete];
  /** Whose telephone sits where. */
  quis?: (string | null)[];
  camp: Camp;
  /** `false`: nobody dares anybody to do anything tonight. */
  gages?: boolean;
  /** Duels won, by each of you. */
  duels: [number, number];
  /** Turned down tonight: not offered again. */
  ecartes?: Ronde[];
  /** Not a night of rounds: the back room, and what was won there. */
  salle?: Compte | null;
  /** Nor this one: what is under the cabaret, and what is left of the light. */
  cave?: Descente | null;
  /** Nor this one, least of all. */
  maison?: (Maison & { fini?: true }) | null;
  /** Somewhere else altogether: which place, how many times, and how it went. */
  ailleurs?: { l: "abri" | "horreurs" | "chezvous" | "recre" | "manoir" | "donjon" | "train" | "taule"; n: number; /** Only one person tonight. */ seul?: true; fini?: true; recre?: SuiteR } | null;
  /** More than two of you: everything is kept in there. */
  fete?: Fete;
  /** What comes back all evening long. */
  gags?: Trame;
  vu: number;
}
/** Somebody at the mirror: seen in large, while they try things on. */
function loge(g: G, j: Jeu, i: Qui, k: number) {
  const x = CX + (i ? 260 : -260), y = 420 + (1 - smooth(k)) * 700, t = j.scene.t;
  g.save();
  g.translate(x, y);
  g.rotate((1 - k) * (i ? 0.3 : -0.3));
  g.fillStyle = "rgba(0,0,0,.45)", box(g, -218, -244, 436, 520, 60), g.fill();
  g.fillStyle = j.tons.or, box(g, -222, -258, 444, 520, 60), g.fill();
  g.fillStyle = "#3a1440", box(g, -196, -232, 392, 468, 40), g.fill();
  for (let n = 0; n < 18; n++) {
    const a = n < 5 ? [-209, -190 + n * 92] : n < 10 ? [209, -190 + (n - 5) * 92] : n < 14 ? [-138 + (n - 10) * 92, -245] : [-138 + (n - 14) * 92, 249];
    g.fillStyle = (n + Math.floor(t * 3)) % 3 ? "#fff6d0" : "#ffb648", disc(g, a[0], a[1], 9), g.fill();
  }
  tete(g, j.nom(i), 0, 0, 142, { t, joie: 0.75 + 0.25 * sin(t * 1.6) });
  write(g, maj(nomDe(j, i)), 0, 192, { size: 50, w: 350, rows: 1, color: j.tons.texte });
  g.restore();
}
export class Soiree {
  private j: Jeu;
  private p: Partie | null = null;
  private url: string;
  private code: boolean[][];
  /** What one of the two telephones said no to: it is not asked twice. */
  private refus = new Set<Sens>();
  /** The last round that had a rule too many. */
  private tordue = 0;
  /** What you never want to see again: rounds, and what happens between them ("i:roue"). */
  private sans = new Set<string>(kept("soiree.sans")?.split(" ").filter(Boolean));
  /** What the phones are sent when it is over. */
  affiche = "";
  /** How fine the wall is, and how to change it. */
  image: { readonly legere: boolean; change(legere: boolean): void } = { legere: false, change: () => 0 };
  constructor(j: Jeu, url: string) {
    this.j = j;
    this.url = url;
    this.code = qr(this.url);
    j.quitte = () => {
      this.oublie();
      j.arrete();
    };
    j.regle = (recu) => (this.p ? this.sert(this.p, recu) : Promise.resolve());
    // The seats are given back before anybody knocks: the first to answer is not always the first who sat.
    this.p = this.relis();
    this.p?.quis?.forEach((q, i) => (j.tels[i].qui = q));
    if (this.p?.fete) this.attable(this.p.fete);
  }
  private garde() {
    if (this.p) (this.p.vu = Date.now()), (this.p.quis = this.j.gens.slice(0, 2).map((t) => t.qui)), this.p.fete && this.j.gens.forEach((t, k) => Object.assign((this.p!.fete!.gens[k] ??= convive()), { qui: t.qui, id: t.id, prenom: t.prenom, parti: t.parti })), keep("soiree.partie", JSON.stringify(this.p, (k, v) => (k === "photo" ? undefined : v)));
  }
  private oublie() {
    this.p = null;
    keep("soiree.partie", null);
  }
  // --- Phones come and go ----------------------------------------------------------------------
  private debout = new Map<string, number>();
  private lus = new Map<string, { s: number; m: number; vu: number; bat: boolean; qui: string | null; look: Look | null }>();
  /** The page of the wall is older than that of a telephone. */
  vieux = false;
  get enJeu() {
    return !!this.p;
  }
  arrive(lettre: string) {
    const i = this.j.gens.findIndex((t) => t.lettre === lettre), l = this.lus.get(lettre);
    // What it said last is remembered: it may say it again.
    if (l) (l.vu = Date.now()), (l.bat = false);
    if (i >= 0) this.assied(lettre, i);
    // It is about to say who it is. An old page says nothing.
    else this.debout.set(lettre, Date.now()), setTimeout(() => this.debout.has(lettre) && this.place(lettre, null), 1500);
  }
  /** The seat that is his; or a free one; or that of somebody who has left. */
  private place(lettre: string, qui: string | null) {
    const { gens } = this.j, libre = (f: (t: Tel) => boolean) => gens.findIndex(f);
    let i = qui ? libre((t) => t.qui === qui) : -1;
    if (i < 0) i = libre((t) => t.lettre === lettre && (!t.qui || !qui));
    if (i < 0) i = libre((t) => !t.lettre && !t.qui);
    // More than two of you: one more chair.
    if (i < 0 && this.j.bande && gens.length < PLACES_MAX) i = gens.push(this.j.vide()) - 1;
    if (i < 0) i = libre((t) => !t.la && !(t.lettre && Date.now() - (this.lus.get(t.lettre)?.vu ?? 0) < 4000));
    if (i >= 0) return this.assied(lettre, i, qui);
    gens.forEach((t) => t.lettre === lettre && ((t.lettre = null), (t.la = false)));
    if (!this.debout.has(lettre)) this.debout.set(lettre, Date.now());
    this.j.plein(lettre, !this.p);
  }
  private assied(lettre: string, i: number, qui?: string | null) {
    const { gens } = this.j, t = gens[i], avant = t.lettre;
    gens.forEach((x, k) => k !== i && x.lettre === lettre && ((x.lettre = null), (x.la = false)));
    this.debout.delete(lettre);
    if (avant && avant !== lettre) this.debout.set(avant, Date.now()), t.la && this.j.plein(avant, !this.p);
    t.lettre = lettre;
    if (qui !== undefined) t.qui = qui;
    if (this.lus.has(lettre)) t.look = this.lus.get(lettre)!.look;
    t.la = true;
    if (this.p) this.garde();
    // Whoever has said good night stays gone, even when their thread breaks and comes back.
    if (this.j.bande && !(t.parti && avant === lettre)) this.chaise(i);
    this.j.envoieA(t);
    if (!this.j.bande) this.prepare(i as Qui);
    if (this.affiche && t.vue.t === "fin") this.j.imageA(t, this.affiche);
  }
  /** What is needed to recognise a face weighs a few megabytes: it comes while they play something else. */
  private prepare(i: Qui) {
    const { p } = this;
    if (p && !this.refus.has("camera")) this.j.prepare(i, [...new Set(p.ordre.slice(p.n).flatMap((r) => MODELES[r] ?? []))]);
  }
  part(lettre: string) {
    const t = this.j.gens.find((x) => x.lettre === lettre);
    if (t) t.la = false;
    this.debout.delete(lettre);
    const l = this.lus.get(lettre);
    if (l) l.bat = false;
  }
  /** Every second: a telephone that has gone quiet is not there, whatever its thread says; and whoever stands may sit. */
  veille() {
    const now = Date.now();
    for (const t of this.j.gens) {
      const l = t.lettre && this.lus.get(t.lettre);
      if (t.la && l && l.bat && now - l.vu > 9000) t.la = false;
    }
    for (const [lettre, depuis] of this.debout) {
      const i = this.j.bande ? -1 : this.j.gens.findIndex((t) => !t.la && now - (this.lus.get(t.lettre ?? "")?.vu ?? 0) > 6000);
      if (i >= 0 && now - depuis > 6000 && this.lus.get(lettre)?.bat) return this.assied(lettre, i, this.lus.get(lettre)!.qui);
    }
  }
  recoit(lettre: string, text: string) {
    let r: Reponse & Suivi;
    try {
      r = JSON.parse(text);
    } catch {
      return;
    }
    if (!r || typeof r !== "object") return;
    const { j } = this;
    let l = this.lus.get(lettre);
    if (!l) this.lus.set(lettre, (l = { s: -1, m: -1, vu: 0, bat: false, qui: null, look: null }));
    l.vu = Date.now();
    if (r.r === "moi") {
      if (r.v < PAROLE) return j.recharge(lettre);
      if (r.v > PAROLE) this.vieux = true;
      const qui = typeof r.qui === "string" ? r.qui.slice(0, 16) : null;
      l.qui = qui;
      // The same person from the home screen: another memory, but the same clothes.
      l.look = propre(r.look) ?? (qui ? j.gens.find((t) => t.qui === qui)?.look : null) ?? null;
      j.gens.forEach((t) => t.lettre === lettre && (t.look = l!.look));
      return void (j.gens.some((t) => t.lettre === lettre && t.la && t.qui === qui) || this.place(lettre, qui));
    }
    // Said twice because the thread broke in between: heard once.
    if (typeof r._m === "number") {
      const s = r._s ?? 0, d = Math.min(typeof r._d === "number" ? r._d : r._m, r._m);
      // Another page, or things it has itself given up: we start from the oldest it still has.
      if (l.s !== s || d > l.m + 1) (l.s = s), (l.m = d - 1);
      const suivant = r._m === l.m + 1;
      if (suivant) l.m = r._m;
      j.accuse(lettre, l.m);
      // Already heard; or something before it has been lost, and will be said again.
      if (!suivant) return;
    }
    // One finger too many: there are more than two of you.
    if (r.r === "place" && r.i < 0) return void (!this.p && this.debout.has(lettre) && this.elargis());
    if (r.r === "place") return void (j.gens[r.i] && this.debout.has(lettre) && this.assied(lettre, r.i, l.qui));
    const i = j.gens.findIndex((t) => t.lettre === lettre);
    if (r.r === "bat") {
      l.bat = true;
      j.accuse(lettre, l.m);
      if (i < 0) return void (this.debout.has(lettre) && j.plein(lettre, !this.p));
      // It came back without a word, or it is looking at something that is over.
      if (!j.gens[i].la) this.assied(lettre, i);
      else if (r.n !== j.gens[i].n) j.envoieA(j.gens[i]);
      return;
    }
    if (i < 0) return;
    if (r.r === "look") return this.robe(i, l, r);
    if (r.r === "tronche") return void (j.gens[i].id && tronche(j.gens[i].id!, r, () => (r.a === "photo" && j.sono.jouer("photo", { vol: 0.6 }), j.envoieA(j.gens[i]))));
    if (r.r === "legere") return void (r.oui !== this.image.legere && this.image.change(!!r.oui));
    if (r.r === "dort") return void (j.gens[i].la = false);
    if (!j.gens[i].la) j.gens[i].la = true;
    if (j.bande && this.convie(i, r)) return;
    j.recoitDe(i, r);
  }
  /** What was worn before going to the mirror: he only talks about what has changed. */
  private avant: string[] = ["", ""];
  /** Things to say to those who are still arriving. */
  private hello: string[] = [];
  // --- More than two of you ----------------------------------------------------------------------
  /** Asked for by a third telephone, or by the poster: the wall starts again, with more chairs. */
  private large = false;
  private elargis() {
    this.large = true, this.j.arrete();
  }
  private attable(f: Fete) {
    const { j } = this;
    j.bande = true;
    while (j.gens.length < f.gens.length) j.gens.push(j.vide());
    f.gens.forEach((c, k) => Object.assign(j.gens[k], { qui: c.qui, id: c.id, prenom: c.prenom, parti: c.parti }));
    j.monte(0, 1);
  }
  /** Those who were standing at the door, not knowing whether there was a chair: there is one. Not the second page of somebody already here. */
  private leve() {
    for (const lettre of [...this.debout.keys()]) {
      const qui = this.lus.get(lettre)?.qui ?? null;
      if (!qui || !this.j.gens.some((t) => t.la && t.qui === qui)) this.place(lettre, qui);
    }
  }
  /** Somebody sits down among the others: who are they, and what are they looking at? */
  private chaise(k: number) {
    const { j } = this, t = j.gens[k];
    delete t.parti;
    if (!t.id) t.vue = { t: "tete", prises: j.gens.flatMap((x) => (x.id ? [x.id] : [])) }, t.n++;
    else if (t.vue.t === "attente" || t.vue.t === "tete" || t.vue.t === "mur") this.p?.fete?.vue?.(k);
  }
  /** What any of them may say at any time. True: heard. */
  private convie(k: number, r: Reponse): boolean {
    const { j } = this, t = j.gens[k], f = this.p?.fete;
    if (r.r === "quitte") {
      if (k === j.hote) return false;
      t.parti = true, j.montreA(t, { t: "mur", mot: "Bonne nuit !", ok: "Je reviens" }), j.sono.jouer("porte", { vol: 0.5 }), this.garde();
      return true;
    }
    if (t.parti) {
      if (r.r === "ok") this.chaise(k), j.envoieA(t);
      return true;
    }
    if (r.r === "tete" && !t.id) {
      if (r.n !== t.n || !TETES.some((x) => x.id === r.id)) return true;
      if (j.gens.some((x) => x.id === r.id)) return j.montreA(t, { t: "tete", prises: j.gens.flatMap((x) => (x.id ? [x.id] : [])) }), true;
      // The head of somebody who had photographs, in another evening.
      oublieTete(r.id), (t.id = r.id), (t.vue = { t: "attente", mot: "" }), j.sono.jouer("carte"), this.garde();
      f?.vue?.(k), f?.entre?.(k);
      const prises = j.gens.flatMap((x) => (x.id ? [x.id] : []));
      j.gens.forEach((x) => !x.id && x.vue.t === "tete" && j.changeA(x, { prises } as Partial<Vue>));
      return true;
    }
    if (r.r === "bande" && r.a === "nom") {
      t.prenom = propreNom(r.s), this.garde(), f?.change?.();
      return true;
    }
    return !t.id;
  }
  private robe(i: number, l: { look: Look | null }, r: Extract<Reponse, { r: "look" }>) {
    const { j } = this, t = j.gens[i], look = propre(r.look);
    if (!look) return;
    const tout = (x: Look | null | undefined) => [...(x?.l ?? Array<number>(6).fill(0)), ...(x?.p ?? [0, 0, 0])], porte = tout(t.look), libre = r.id && t.id && r.id !== t.id && TETES.some((x) => x.id === r.id) && !j.gens.some((x) => x.id === r.id);
    this.avant[i] ||= porte.join();
    if (JSON.stringify(look) !== JSON.stringify(t.look)) j.sono.jouer("pop", { vol: 0.5, rate: i ? 1.12 : 1 });
    t.look = l.look = look;
    if (libre) {
      oublieTete(t.id!), oublieTete(r.id!);
      t.id = r.id!;
      if (this.p) i < 2 && (this.p.tetes[i] = t.id), this.garde(), this.score();
      this.hello.splice(0, 9, j.une(`tete_${t.id}`));
    }
    if (r.f) {
      const vieux = this.avant[i].split(",").map(Number), porte = tout(look), neuf = ([2, 4, 3, 5, 7, 6, 0, 8] as const).find((k) => porte[k] && porte[k] !== vieux[k]);
      this.avant[i] = "";
      if (neuf !== undefined) this.hello.splice(0, 9, `look_${neuf}.${porte[neuf] - 1}`);
    }
    j.gens.forEach((x) => j.envoieA(x)), this.p?.fete?.change?.();
  }
  // --- The night -------------------------------------------------------------------------------
  async vit() {
    for (;;) {
      try {
        await this.nuit();
      } catch (e) {
        if (!(e instanceof Fini)) {
          // Better a round lost than an evening.
          console.error(e);
          if (this.p) this.p.fete ? this.p.fete.n++ : this.p.n++, this.garde();
          // Whatever fails at once must not fail a thousand times a second.
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
      this.j.remet();
    }
  }
  private relis(): Partie | null {
    try {
      const p: Partie = JSON.parse(kept("soiree.partie") ?? "null");
      if (!p || Date.now() - p.vu > 4 * 3600e3 || (p.n >= p.ordre.length && !p.salle && (!p.cave || p.cave.fini) && (!p.maison || p.maison.fini) && (!p.ailleurs || p.ailleurs.fini) && (!p.fete || p.fete.fini)) || !p.ordre.every((r) => r in MANCHES) || p.mises?.length !== p.ordre.length) return null;
      // Faces are never written down: after a reload they are gone.
      return { ...p, ailleurs: p.ailleurs ?? (p.cave || p.maison ? { l: "horreurs", n: 1 } : null), camp: p.camp ?? "marcel", duels: p.duels ?? [0, 0], fils: p.fils ?? "", force: !!p.force, farces: p.farces ?? [], souvenirs: p.souvenirs.filter((s) => s.haut || s.tout || !("photo" in s)) };
    } catch {
      return null;
    }
  }
  private fond(name: Musique | null) {
    // Under the ground there is only one music, until the light comes back.
    if (this.p?.cave && !this.p.cave.fini && name && ["apero", "duel", "suspense", "velours"].includes(name)) name = "soussol";
    if (this.p?.maison && !this.p.maison.fini && name) name = "maison";
    const n: Musique | null = this.j.mode === "nuage" && name && ["apero", "suspense", "velours", "fete", "marche", "village"].includes(name) ? "nuage" : name;
    this.j.sono.musique(n);
    this.j.marcel.tempo = (n && TEMPO[n]) || 0;
  }
  private async nuit() {
    const { j } = this;
    if (this.large) this.large = false, this.p = this.neuve(), this.attable(this.p.fete!), this.leve(), this.garde();
    if (this.p?.fete) return this.banquet(this.p, this.p.fete);
    this.p ??= this.relis();
    if (this.p) {
      j.tels.forEach((t, i) => (t.id = i && this.p!.ailleurs?.seul ? null : this.p!.tetes[i]));
      DEUX.forEach((i) => j.renvoie(i));
      j.ambiance = this.p.mode;
      j.epice = this.p.epice;
      j.gages = this.p.gages !== false;
      this.score();
      if (this.p.fils) this.adopte(this.p);
      accroche(j, this.p.gags);
      await this.accueil();
    } else {
      this.fond("apero");
      await this.accueil();
      if (this.seul) this.isole();
      else await this.reglages();
      if (!this.p!.salle && !this.p!.cave && !this.p!.maison && !this.p!.ailleurs) await this.ouverture();
    }
    j.montreTetes = true;
    const p = this.p!;
    if (p.salle) await this.derriere(p);
    if (p.ailleurs?.l === "horreurs") return this.horreurs(p, p.ailleurs);
    if (p.ailleurs?.l === "chezvous") return this.salon(p, p.ailleurs);
    if (p.ailleurs?.l === "recre") return this.cour(p, p.ailleurs);
    if (p.ailleurs?.l === "manoir") return this.corbelune(p.ailleurs);
    if (p.ailleurs?.l === "donjon" || p.ailleurs?.l === "train" || p.ailleurs?.l === "taule") return this.oubliettes(p.ailleurs);
    if (p.ailleurs) return this.dernieres(p, p.ailleurs);
    while (p.n < p.ordre.length) {
      if (p.n && p.n % (p.duree > 12 ? 5 : 4) === 0) await this.pause();
      else {
        const long = await this.fils(p);
        if (p.n > 1 && random() < (long ? 0.3 : p.n === 2 ? 1 : 0.75)) await this.imprevu(p);
      }
      await this.manche(p);
      p.n++;
      this.garde();
    }
    // What was begun comes to an end.
    if (p.gags) {
      this.fond("apero");
      for (const x of restes(p.gags)) await this.fil(p, x, true);
      this.garde();
    }
    await this.finale(p);
  }
  /** Somebody who is alone tonight: one place only, but a whole castle. */
  private seul = false;
  private isole() {
    const { j } = this; (this.seul = false), (this.p = { ...this.neuve(), fete: undefined, ailleurs: { l: "donjon", n: 0, seul: true } }), (j.ambiance = this.p.mode);
    if (!j.gens[0].id) j.gens.reverse(), j.monte(0, 1);
    this.p.tetes = [j.gens[0].id!, j.gens[0].id!], this.garde();
  }
  /** Down, with a lantern; or aboard, with a mask. Then one chooses a door again. */
  private async oubliettes(m: NonNullable<Partie["ailleurs"]>) {
    await (m.l === "train" ? this.wagons : m.l === "taule" ? this.prison : this.chateau)(!m.n, () => (m.n = max(1, m.n)));
    this.oublie();
  }
  private chateau = (neuve: boolean, dedans: () => void) => donjon(this.j, this.appel(neuve, dedans));
  private wagons = (neuve: boolean, dedans: () => void) => train(this.j, this.appel(neuve, dedans));
  private prison = (neuve: boolean, dedans: () => void) => taule(this.j, this.appel(neuve, dedans));
  private appel = (neuve: boolean, dedans: () => void): AppelO => ({ neuve, dedans: () => (dedans(), this.garde()), fond: (x) => this.j.sono.musique(x), bu: (k, n) => { const p = this.p; if (!p) return; if (p.fete) p.fete.gens[k] && (p.fete.gens[k].bu += n); else if (k < 2) p.nous[k] += n; this.score(), this.garde(); }, marcel: async (n) => { if (this.p) (this.p.marcel += n), this.score(); this.j.sono.jouer(this.j.mode === "nuage" ? "taffe" : "glou", { apres: 1 }); } });
  /** An evening with nothing in it yet but chairs. */
  private neuve(): Partie {
    const { j } = this, duree = DUREES.find((d) => d >= Number(kept("soiree.duree"))) ?? 10;
    j.epice = kept("soiree.epice") === "1", (j.gages = kept("soiree.gages") !== "0"), (j.ambiance = MODES.find((m) => m === kept("soiree.mode")) ?? j.mode);
    return { mode: j.mode, epice: j.epice, gages: j.gages, duree, ordre: [], n: 0, mises: [], marcel: 0, nous: [0, 0], notes: [], souvenirs: [], taffe: 0, quitte: -9, farces: [], fils: "", force: false, tetes: ["loutre", "ours"], camp: "melange", duels: [0, 0], vu: Date.now(), fete: { gens: j.gens.map(({ qui, id, prenom, parti }) => ({ ...convive(), qui, id, prenom, parti })), lance: false, n: 0, duree, ordre: [] } };
  }
  private async banquet(p: Partie, f: Fete) {
    const { j } = this;
    this.attable(f), (j.ambiance = p.mode), (j.epice = p.epice), (j.gages = p.gages !== false), this.score();
    try {
      await fete(j, f, this.regie(p, f));
    } catch (e) {
      // Whoever invited the others stops everything: back among the chairs; from there, two of them stay.
      if (e instanceof Fini && !this.p && j.bande && !this.large) f.lance ? (this.large = true) : this.resserre();
      throw e;
    }
    this.oublie();
    this.resserre();
  }
  private regie(p: Partie, f: Fete): Regie {
    const { j } = this;
    return {
      code: this.code,
      garde: () => ((p.mode = j.mode), (p.epice = j.epice), (p.gages = j.gages), (p.duree = f.duree), this.score(), this.garde()),
      note: () => (this.quand = Date.now(), ([["quand", String(this.quand)], ["mode", j.mode], ["duree", String(f.duree)], ["epice", j.epice ? "1" : "0"], ["gages", j.gages ? "1" : "0"]] as const).forEach(([k, x]) => keep(`soiree.${k}`, x))),
      fond: (n) => this.fond(n),
      sans: this.sans,
      jouees: () => this.jouees(),
      joue: (r) => { const l = this.jouees(); keep("soiree.jouees", JSON.stringify({ ...l, [r]: (l[r] ?? 0) + 1 })); },
      affiche: (url) => (this.affiche = url),
      deux: () => this.resserre(),
      manoir: (neuve, dedans) => this.entre(neuve, this.url, dedans),
      donjon: (neuve, dedans) => this.chateau(neuve, dedans),
      train: (neuve, dedans) => this.wagons(neuve, dedans),
      taule: (neuve, dedans) => this.prison(neuve, dedans),
      abri: (_, dedans) => (dedans(), this.famille(p, f)),
    };
  }
  /** Back to two chairs: the first two, or those who are still there. */
  private resserre() {
    const { j } = this, la = [...j.gens.filter((t) => t.la && t.id && !t.parti), ...j.gens].filter((t, i, l) => l.indexOf(t) === i), reste = la.slice(0, 2), sortis = la.slice(2);
    this.oublie(), (j.bande = false), (j.gens = [reste[0] ?? j.vide(), reste[1] ?? j.vide()]), j.gens.forEach((t) => delete t.parti), j.monte(0, 1);
    sortis.forEach((t) => t.lettre && (this.debout.set(t.lettre, Date.now()), j.plein(t.lettre, true)));
  }
  private coupe = (g: Gag) => this.sans.has(`g:${g}`);
  /** What comes back, before a round. True: it took its time. */
  private async fils(p: Partie): Promise<boolean> {
    const t = p.gags;
    if (!t) return false;
    const l = prochains(t, p.n);
    let long = false;
    for (const x of l) (long ||= x[1] !== "missions"), await this.fil(p, x);
    if (l.length < 2) await apart(this.j, t, memoire, p.n, this.coupe);
    this.j.tableau(null);
    this.garde();
    return long;
  }
  private async fil(p: Partie, x: Trame["suite"][number], fin = false) {
    this.j.joie = [0.4, 0.4];
    await this.lots(p, await gag(this.j, p.gags!, x, fin));
  }
  /** The lights go out, and the fuses are five floors down. */
  private async dessous(p: Partie, d: Descente) {
    const { j } = this;
    if (!p.n) {
      ALBUM.length = 0;
      await coupure(j);
      j.scene.piece = cellier(() => d), (j.scene.noir = null);
      j.scene.pose(300), this.fond("soussol");
      await j.dire(j.une("sous_regle"), "doute", "montre");
    } else j.scene.piece = cellier(() => d), this.fond("soussol");
    while (p.n < p.ordre.length && d.bougies > 0) {
      this.fond("soussol");
      await ascenseur(j, p.n + 1);
      j.tableau(null);
      await this.manche(p);
      this.fond("soussol");
      const rate = this.ratee;
      p.n++;
      await compteBougies(j, d, rate, () => this.garde());
    }
    p.n = p.ordre.length;
    if (d.bougies > 0) await disjoncteur(j);
    else {
      j.scene.noir = (g) => ((g.fillStyle = "rgba(4,2,8,.96)"), g.fillRect(-1600, -900, 4800, 2700));
      j.tableau(null), j.tous({ t: "mur", mot: "…" }), j.sono.jouer("neon", { vol: 0.5 });
      await j.dire(j.une("sous_perdu"), "doute"), j.sono.jouer("respire", { vol: 0.8 }), await j.attendre(1.3);
      const la = j.temps;
      j.scene.noir = (g, t) => surgit(g, 0, j.temps - la, t), j.sono.jouer("surgit"), (j.scene.secousse = 0.8), DEUX.forEach((i) => j.signe(i, "toc")), await j.attendre(1.6);
      // Somebody upstairs has found the switch.
      j.sono.jouer("courant"), await j.attendre(0.7);
    }
    d.fini = true, (j.scene.noir = null), this.fond(null);
    await ascenseur(j, 0);
    j.scene.piece = null, j.scene.pose(300), j.tableau(null), this.fond("apero"), this.garde();
    if (d.bougies > 0) j.scene.fete(800, 220, 90), await j.dire(j.une("sous_oui"), "joie", "rit");
    await epilogue(j);
    await boutique(j);
    j.tableau(null);
  }
  /** Another road, another weather, other people: the ones seen the least. */
  private batit() {
    const { j } = this, l = Object.keys(THEMES) as Theme[], gens: Gens[] = [];
    for (let k = 0; k < NUITS * PAR_NUIT; k++) gens.push(GENS[j.tire("maison.gens", GENS, (q) => !gens.includes(q))]);
    return maison({ theme: l[j.tire("maison.theme", l)], gens: shuffle(gens) });
  }
  /** The house at the end of the road. Marcel does not come. */
  private async isolee(p: Partie, m: NonNullable<Partie["maison"]>, dedans = false) {
    const { j } = this;
    if (!m.n) j.tous({ t: "noir", mot: "Regardez le mur." }), await j.dire(j.une("maison_marcel"), "doute", "secoue");
    const { feuille } = await onFrappe(j, m, { bu: (i) => void p.nous[i]++, garde: () => this.garde() }), { erreurs, sauves } = compte(m), n = min(erreurs, PLAFOND[p.mode] - 1);
    m.fini = true, this.garde(), j.tableau(null), (j.seuls = false), j.scene.pose(300), (j.scene.place = { x: 800, y: 822, k: 1.12 }), this.fond("velours");
    j.tous({ t: "mur", mot: "C’est fini. Rallumez." }), await j.dire(j.une("maison_retour"), "doute");
    if (n) await this.lots(p, DEUX.map((i) => ({ k: "un" as const, i, n })));
    else await this.lots(p, [{ k: "marcel", n: max(1, min(sauves, PLAFOND[p.mode])) }]);
    await this.rideau(feuille, dedans);
  }
  /** Thirteen doors, as many times as they dare. A wall that comes back finds the one that was open. */
  private async horreurs(p: Partie, m: NonNullable<Partie["ailleurs"]>) {
    const { j } = this, petites = FROUSSES.filter((r) => !this.sans.has(r)).map((r) => ({ id: r, nom: MANCHES[r].titre }));
    for (;;) {
      if (p.cave && !p.cave.fini) await this.dessous(p, p.cave), await this.cliches();
      else if (p.maison && !p.maison.fini) await this.isolee(p, p.maison, true);
      else {
        this.fond("sourd");
        const x = await palier(j, petites, !m.n);
        if (!x) break;
        m.n++;
        if (x === "bobine" || x === "vice" || x === "pension") {
          const v = await (x === "vice" ? vice : x === "pension" ? pension : bobine)(j, { bu: (i, n) => ((p.nous[i] += n), this.score()), fond: (q) => j.sono.musique(q) });
          this.retour(), v.marcel && (await this.lots(p, [{ k: "marcel", n: min(v.marcel, PLAFOND[p.mode]) }]));
        } else if (x === "maison") (p.maison = this.batit()), this.garde(), await this.isolee(p, p.maison, true);
        else if (x === "cave") { const deja = this.jouees(); (p.cave = { bougies: BOUGIES }), (p.ordre = plan((r) => deja[r] ?? 0, (r) => this.sans.has(r))), (p.mises = tireMises(j.mode, p.ordre.length)), (p.n = 0), this.garde(), await this.dessous(p, p.cave), await this.cliches(); }
        else { (p.ordre = [x]), (p.mises = tireMises(j.mode, 1)), (p.n = 0), (j.montreTetes = true), this.retour(), await this.manche(p), p.n++; }
      }
      (p.cave = p.maison = null), (p.ordre = []), (p.mises = []), (p.n = 0), (p.taffe = 0), this.retour(), this.garde();
    }
    m.fini = true, this.retour(), this.garde(), await j.dire(j.une("hor_salue"), "tendre", "salue"), await this.finale(p);
  }
  /** From down there one brings back pictures. */
  private async cliches() {
    const s = souvenirs();
    if (s) await this.rideau(s, true);
  }
  /** Back in the light, and Marcel where he always stands. */
  private retour() {
    const { j } = this;
    j.tableau(null), (j.scene.piece = null), (j.scene.noir = null), (j.seuls = false), (j.montreTetes = true), j.scene.pose(300), (j.scene.place = { x: 800, y: 822, k: 1.12 }), this.fond("velours");
  }
  /** What the page has to say, when something covers it. */
  souci = () => "";
  /** The investigation: another page, inside this one. Then one chooses a door again. */
  private async corbelune(m: NonNullable<Partie["ailleurs"]>) {
    await this.entre(!m.n, null, () => (m.n = max(1, m.n)));
    this.oublie();
  }
  private entre = (neuve: boolean, lien: string | null, dedans: () => void) => enquete(this.j, { neuve, lien, fond: (x) => this.fond(x), souci: () => this.souci(), dedans: () => (dedans(), this.garde()) });
  /** A hundred raincoats, and what is left of them in the evening. */
  private async cour(p: Partie, m: NonNullable<Partie["ailleurs"]>) {
    const { j } = this; m.recre ??= { l: programmeR(p.duree), n: 0, reg: null }, this.garde();
    await recre(j, {
      suite: m.recre,
      fond: (x) => j.sono.musique(x),
      lots: async (v) => {
        m.n++, this.retour(), this.garde();
        const l: Sort[] = v.marcel ? [{ k: "marcel", n: v.marcel }] : [];
        for (const i of DEUX) if (v.eux[i]) l.push({ k: "un", i, n: v.eux[i] });
        p.taffe = 0, await this.lots(p, l), this.garde();
      },
    });
    m.fini = true, this.retour(), this.garde(), await this.finale(p);
  }
  /** Four games, in the room where they are sitting. */
  private async salon(p: Partie, m: NonNullable<Partie["ailleurs"]>) {
    const { j } = this;
    await logis(j, {
      fond: (x) => j.sono.musique(x),
      lots: async (v) => {
        m.n++, this.retour(), this.garde();
        const l: Sort[] = v.marcel ? [{ k: "marcel", n: v.marcel }] : [];
        for (const i of DEUX) if (v.eux[i]) l.push({ k: "un", i, n: v.eux[i] });
        p.taffe = 0, await this.lots(p, l), this.garde();
      },
    }, !m.n);
    m.fini = true, this.retour(), this.garde(), await this.finale(p);
  }
  /** The same, all of them: up to four in the house, two on the bench, and everybody votes. */
  private async famille(p: Partie, f: Fete): Promise<boolean> {
    const { j } = this, chacun = () => j.gens.flatMap((t, k) => (t.id && !t.parti ? [k] : []));
    for (;;) {
      const no = Number(kept("soiree.minutes") ?? 0) + 1; j.montreTetes = false, (j.tablee = true);
      await minute(j, { no, jours: JOURS_DE[f.duree] ?? 12, bande: { marcel: (n) => ((p.marcel += n), this.score(), j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { apres: 1 })) }, bu: (k, n) => { f.gens[k] && (f.gens[k].bu += n); }, fond: (x) => j.sono.musique(x) });
      keep("soiree.minutes", String(no)), this.fond("velours"), this.garde(), (j.tablee = true);
      const voix = new Map<number, number>(), vue = (k: number) => ({ t: "choix" as const, dit: "Une autre maison ?", options: ["On y va", "On rentre"], pris: voix.get(k) }), vus = new Set<number>();
      j.tableau((g) => { chacun().forEach((k) => vus.has(k) || (vus.add(k), j.montreA(j.gens[k], vue(k)))); write(g, "Une autre maison ?", 1024, 300, { size: 96, w: 1000, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), write(g, `${voix.size} sur ${chacun().filter((k) => j.gens[k].la).length}`, 1024, 430, { size: 52, color: j.tons.texte }); });
      j.entend = (k, r) => { if (r.r === "choix" && !voix.has(k)) voix.set(k, r.i), j.changeA(j.gens[k], { pris: r.i } as Partial<Vue>), j.sono.jouer("pop", { vol: 0.5 }); };
      j.scene.pose(300), void j.dire(j.une("min_encore"), "doute", "phone").catch(() => 0);
      await j.jusqua(() => { const la = chacun().filter((k) => j.gens[k].la); return la.length > 0 && la.every((k) => voix.has(k)); }, 45), (j.entend = null), j.tableau(null);
      if ([...voix.values()].filter((x) => !x).length * 2 <= voix.size) break;
    }
    j.tablee = false; return true;
  }
  /** The end of the world, as many times as you like. */
  private async dernieres(p: Partie, m: NonNullable<Partie["ailleurs"]>) {
    const { j } = this;
    for (;;) {
      const no = Number(kept("soiree.minutes") ?? 0) + 1, v = await minute(j, { no, jours: JOURS_DE[p.duree] ?? 12, bu: (i, n) => ((p.nous[i] += n), this.score()), fond: (x) => j.sono.musique(x) });
      keep("soiree.minutes", String(no)), m.n++, (j.montreTetes = true), j.scene.pose(300), (j.scene.place = { x: 800, y: 822, k: 1.12 }), this.fond("velours"), this.garde();
      const l: Sort[] = v.marcel ? [{ k: "marcel", n: v.marcel }] : [];
      for (const i of DEUX) if (v.eux[i]) l.push({ k: "un", i, n: v.eux[i] });
      p.taffe = 0, await this.lots(p, l), this.garde();
      void j.dire(j.une("min_encore"), "doute", "phone").catch(() => 0);
      if ((await choisir(j, "Une autre maison ?", ["On y va", "On rentre"], 60)).some((x) => x)) break;
    }
    m.fini = true, this.garde(), await j.dire(j.une("min_salue"), "tendre", "salue"), await this.finale(p);
  }
  /** Whether the last round went wrong: one candle. */
  private ratee = false;
  private async derriere(p: Partie) {
    const { j } = this;
    await arriere(j, {
      compte: p.salle!,
      bu: (i) => void p.nous[i]++,
      marcel: async (n) => {
        for (let i = 0; i < n; i++) {
          j.marcel.fait(j.mode === "verre" ? "boit" : j.mode === "nuage" ? "tire" : "eau");
          j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { apres: 0.4 });
          await j.attendre(i < n - 1 ? 1.7 : 2.3);
        }
        p.marcel += n;
        this.score();
      },
      sobre: () => p.mode === "nuage" && this.sobre(p),
      taffe: () => void (p.taffe = Date.now()),
      garde: () => ((p.duels = [p.salle!.score[0], p.salle!.score[1]]), this.score(), this.garde()),
      fond: (n) => this.fond(n),
    });
  }
  private adopte(p: Partie) {
    const f = (this.j.scene.fils = new Poussin());
    f.sorti = 1;
    f.nom = p.fils;
    f.espece = p.petit?.espece ?? "flamant";
    f.age = p.petit?.age ?? 0;
    f.k = taille(f.age);
  }
  /** What he must drink to fall: a duel is not his business. */
  private but(p: Partie) {
    return but(p.mises.filter((_, i) => !estDuel(p.ordre[i])));
  }
  private score() {
    const { j, p } = this;
    ETAT.fume = j.mode === "nuage";
    ETAT.n = {};
    if (p?.fete && j.mode !== "eau") p.fete.gens.forEach((c) => c.id && (ETAT.n[c.id] = min(1, c.bu / 14)));
    else if (p && j.mode !== "eau") DEUX.forEach((i) => (ETAT.n[j.nom(i)] = min(1, p.nous[i] / 14)));
    j.scene.bu = p?.marcel ?? 0;
    j.scene.but = p ? this.but(p) : 0;
    // When he only keeps the score, he helps himself behind your back.
    j.niveau = !p ? 0 : p.fete ? (p.fete.lance ? min(0.85, (p.fete.n / max(1, p.fete.ordre.length)) * 0.85) : 0) : p.ailleurs ? min(1, p.ailleurs.n * 0.22 + p.marcel / 20) : p.salle || !p.ordre.length ? min(1, p.marcel / 14) : j.scene.but ? p.marcel / j.scene.but : max(p.marcel / 12, (p.n / p.ordre.length) * 0.8);
  }
  // --- Come in -----------------------------------------------------------------------------------
  private async accueil() {
    const { j } = this, code = this.code, n = code.length, resume = !!this.p, ready = () => this.seul || (!!this.p?.ailleurs?.seul ? j.tels.some((t) => t.la && t.id) : j.tels.every((t) => t.la && t.id));
    if (ready()) return;
    j.tableau((g, u) => {
      const q = 400;
      write(g, "Furamingo", 1050, 132, { size: 92, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      carte(g, 900, 470, q + 60, q + 60, u, "#fff", () => {
        const c = q / n;
        g.fillStyle = "#1d0a22";
        // Whole pixels, or thin white lines confuse the camera.
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code[y][x]) g.fillRect(-q / 2 + x * c, -q / 2 + y * c, c + 0.6, c + 0.6);
      });
      write(g, "Visez avec l’appareil photo", 900, 744, { size: 36, family: TEXTE, weight: 650, color: j.tons.texte });
      if (!resume) write(g, "À deux, ou jusqu’à douze", 900, 796, { size: 34, color: j.tons.frais });
      DEUX.forEach((i) => {
        const t = j.tels[i], x = 1340, y = 345 + i * 250, k = back(u * 2 - 0.4 - i * 0.2);
        g.globalAlpha = t.la ? 1 : 0.5;
        if (t.id) tete(g, t.id, x, y, 100 * k, { t: j.scene.t, joie: t.la ? 0.9 : -0.4 });
        else {
          g.setLineDash([18, 14]);
          g.strokeStyle = t.la ? j.tons.frais : j.tons.texte;
          g.lineWidth = 6;
          disc(g, x, y, 92 * k + (t.la ? 4 * sin(u * 6) : 0));
          g.stroke();
          g.setLineDash([]);
          write(g, t.la ? "…" : `${i + 1}`, x, y + 4, { size: 74, color: j.tons.texte });
        }
        g.globalAlpha = 1;
      });
    });
    const asks = () => DEUX.forEach((i) => !j.tels[i].id && j.montre(i, { t: "tete", prises: j.tels.flatMap((t) => (t.id ? [t.id] : [])) }));
    asks();
    if (resume) DEUX.forEach((i) => j.montre(i, { t: "attente", mot: "On reprend dès que vous êtes deux." }));
    const hello = (this.hello = [] as string[]);
    j.ecoute = (i, r) => {
      if (r.r === "seul" && !resume && j.tels[i].id && !j.tels[1 - i].id) return void (this.seul = true);
      if (r.r !== "tete" || j.tels.some((t) => t.id === r.id)) return;
      j.tels[i].id = r.id;
      j.marcel.humeur = "joie";
      j.sono.jouer("carte");
      hello.push(j.une(`tete_${r.id}`));
      if (j.tels.every((t) => t.id)) hello.push(j.une("duo"));
      const deux = j.tels.every((t) => t.id);
      DEUX.forEach((k) => (k === i || deux) && j.montre(k, { t: "attente", mot: deux ? "Vous voilà !" : "Il manque quelqu’un…", ...(deux ? {} : { seul: true as const }) }));
      asks();
    };
    let quiet = j.temps, asleep = false, told = 0;
    void j.sono.dire("").catch(() => 0);
    // The two of you are there: the doors open at once, he will finish his sentence in front of them.
    while (!ready()) {
      const heard = await j.jusqua(() => !!hello.length || ready() || j.tels.some((t) => t.la) === asleep, 26);
      if (hello.length) {
        await Promise.race([j.dire(hello.shift()!, "joie", "salue"), j.jusqua(ready)]);
        quiet = j.temps;
      } else if (asleep && j.tels.some((t) => t.la)) {
        asleep = false;
        await j.dire("sommeil.0", "choc");
        j.marcel.humeur = "calme";
      } else if (!heard && j.temps - quiet > 150) {
        asleep = true;
        j.marcel.humeur = "dort";
        await j.jusqua(() => j.tels.some((t) => t.la));
      } else if (!heard && told < 4) {
        told++;
        await j.dire(j.tels.some((t) => t.la) ? "attente.2" : pick(["attente.0", "attente.1"]), "doute", "montre");
      }
    }
    j.ecoute = null;
  }
  /** When what you like last changed here. */
  private quand = Number(kept("soiree.quand")) || (kept("soiree.clips") || kept("soiree.sans") ? 1 : 0);
  private async reglages() {
    const { j } = this, prets = [false, false], coulisse = [0, 0], su = <T extends string>(key: string, l: readonly T[], d: T) => l.find((x) => x === kept(key)) ?? d;
    let duree = DUREES.find((d) => d >= Number(kept("soiree.duree"))) ?? 10, camp = su("soiree.camp", Object.keys(CAMPS) as Camp[], "melange"), lieu = su("soiree.lieu", LIEUX, "soiree"), menu = (kept("soiree.menu") ?? "").split(" ").filter((x): x is Ronde => x in MANCHES), choisi = false, change = j.temps;
    j.epice = kept("soiree.epice") === "1";
    j.gages = kept("soiree.gages") !== "0";
    j.ambiance = su("soiree.mode", MODES, j.mode);
    const jeux = () => rayons(j.mode, this.jouees()), show = () => DEUX.forEach((i) => j.change(i, { t: "reglages", mode: j.mode, duree, epice: j.epice, gages: j.gages, camp, lieu, choisi, prets: [...prets], moi: i, clips: mesClips(), jeux: jeux(), sans: [...this.sans], menu, quand: this.quand }));
    /** Kept here at once; the telephones keep it too. */
    const note = () => {
      this.quand = Date.now(), keep("soiree.quand", String(this.quand));
      for (const [k, x] of [["mode", j.mode], ["duree", String(duree)], ["epice", j.epice ? "1" : "0"], ["gages", j.gages ? "1" : "0"], ["camp", camp], ["lieu", lieu], ["menu", menu.join(" ")], ["sans", [...this.sans].join(" ")]] as const) keep(`soiree.${k}`, x);
    };
    // Six posters that move: one is painted again at each picture, the others wait their turn.
    const AFF = [...PLACES, AVENTURES], murs = AFF.map((p) => ({ p, c: toileDe(468, 354, (g) => poster(g, p.id, 468, 354, 2)) }));
    let tour = 0;
    const cadre = (g: G, n: number, x: number, y: number, w: number, k: number, on: boolean, u: number) => {
      const h = w * 0.756;
      if (k <= 0) return;
      g.save(), g.translate(x, y), g.scale(k, k), g.rotate(0.012 * sin(u * 1.1 + n * 2) + (n % 2 ? 0.012 : -0.012));
      g.fillStyle = "rgba(0,0,0,.4)", box(g, -w / 2 - 5, -h / 2 + 8, w + 20, h + 10, 26), g.fill();
      g.fillStyle = on ? j.tons.or : "#fff6e2", box(g, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 26), g.fill();
      g.save(), box(g, -w / 2, -h / 2, w, h, 19), g.clip(), g.drawImage(murs[n].c, -w / 2, -h / 2, w, h), g.restore(), g.restore();
    };
    j.tableau((g, u) => {
      const v = u - (change - arrivee), n = PLACES.findIndex((p) => p.id === lieu);
      tour = (tour + 1) % (choisi ? 3 : DEVANT.length);
      const q = choisi ? (tour ? -1 : n) : AFF.findIndex((p) => p.id === DEVANT[tour].id);
      if (q >= 0) murs[q].c.getContext("2d")!.clearRect(0, 0, 468, 354), poster(murs[q].c.getContext("2d")!, AFF[q].id, 468, 354, j.scene.t);
      if (!choisi) {
        write(g, "On va où ?", 1064, 84, { size: 92, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
        const L = DEVANT.length > 8 ? 5 : 4, W = L > 4 ? 192 : 232, pas = L > 4 ? 212 : 256, cx = 1040;
        DEVANT.forEach((p, i) => {
          // The last row, when it is short, sits in the middle.
          const r = Math.floor(i / L), n = min(L, DEVANT.length - r * L), x = cx + ((i % L) - (n - 1) / 2) * pas, y = (L > 4 ? 262 : 274) + r * (L > 4 ? 270 : 316);
          cadre(g, AFF.findIndex((a) => a.id === p.id), x, y, W, back(v * 2.2 - i * 0.13), false, u);
          if (v > 0.3 + i * 0.06) write(g, p.nom, x, y + W * (L > 4 ? 0.58 : 0.56), { size: L > 4 ? 28 : 31, w: pas - 8, rows: 1, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
        });
      } else {
        const p = PLACES[n], N = lieu === "carte" ? menu.length : 0;
        cadre(g, n, 836, 326, 452, back(v * 2.4), true, u);
        write(g, p.nom, 836, 562, { size: 78, w: 560, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), write(g, p.dit, 836, 632, { size: 31, w: 470, rows: 2, family: TEXTE, weight: 600, color: j.tons.texte, lead: 1.2 });
        const k = back(v * 2.2 - 0.3);
        if (k > 0) {
          g.save(), g.translate(1310, 236), g.scale(k, k), g.rotate(0.014), carte(g, 0, 0, 380, 212, 9, j.tons.or, () => { dessineMode(g, j.mode, -108, 0, 72, u), write(g, NOMS[j.mode][0], 62, -18, { size: 62, w: 210, rows: 1, color: j.tons.nuit }), write(g, NOMS[j.mode][1], 62, 44, { size: 24, w: 210, rows: 2, family: TEXTE, weight: 650, color: j.tons.nuit }); }), g.restore();
          const l = lieu === "soiree" ? [`${duree} épreuves`, maj(CAMPS[camp])] : lieu === "manoir" ? ["De deux à douze"] : lieu === "donjon" || lieu === "taule" ? ["De un à douze"] : lieu === "train" ? ["De deux à douze"] : lieu === "abri" ? [`${JOURS_DE[duree]} jours`] : lieu === "recre" ? [`${JEUX_M[duree]} épreuves`] : [];
          if (j.epice && !["manoir", "donjon", "train", "taule", "horreurs", "abri", "chezvous", "recre"].includes(lieu)) l.push("Un peu épicé");
          if (j.sansGage && !["manoir", "donjon", "train", "taule", "abri", "chezvous", "recre"].includes(lieu)) l.push("Sans gages");
          l.forEach((mot, i) => { const b = back(v * 2.2 - 0.5 - i * 0.12); if (b > 0) g.save(), g.translate(1310, 400 + i * 74), g.scale(b, b), pastille(g, mot, 0, 0, j.tons.carte, j.tons.texte, 38), g.restore(); });
          // What has been ordered, in order.
          if (lieu === "carte") {
            const y0 = 392 + l.length * 74;
            if (!N) write(g, "Cochez sur vos téléphones", 1310, y0 + 30, { size: 40, w: 380, rows: 2, color: j.tons.texte });
            menu.slice(0, 5).forEach((r, i) => write(g, `${i + 1}. ${MANCHES[r].titre}`, 1310, y0 + i * 48, { size: 34, w: 390, rows: 1, color: j.tons.texte }));
            if (N > 5) write(g, `et ${N - 5} de plus`, 1310, y0 + 252, { size: 30, family: TEXTE, weight: 650, color: j.tons.or });
          }
        }
        write(g, SAGE[j.mode], 1000, 752, { size: 26, family: TEXTE, weight: 550, color: j.tons.texte });
      }
      DEUX.forEach((i) => {
        coulisse[i] += ((this.avant[i] ? 1 : 0) - coulisse[i]) * 0.14;
        if (coulisse[i] > 0.01) loge(g, j, i, coulisse[i]);
      });
    });
    const arrivee = j.temps;
    change = arrivee;
    j.montreTetes = true;
    j.fait = [false, false];
    show();
    j.ecoute = (i, r) => {
      if (r.r === "clip") {
        const l = mesClips(), c = typeof r.lien === "string" ? lisLien(r.lien.slice(0, 400)) : null;
        if (c && typeof c === "object" && l.length < MAX_CLIPS && !l.some((x) => x.id === c.id)) gardeClips([...l, c]), j.sono.jouer("carte");
        else if (r.ote !== undefined && l[r.ote]) gardeClips(l.filter((_, k) => k !== r.ote)), j.sono.jouer("glisse", { vol: 0.5 });
        return note(), show();
      }
      if (r.r === "armoire") {
        // This wall has forgotten, or it is another one: what the telephone remembers is worth more than nothing.
        const d = r.d;
        if (!d || typeof d !== "object" || !(d.quand > this.quand)) return show();
        const mots = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === "string" && /^[\w:-]{1,24}$/.test(s)) : []);
        if (Array.isArray(d.clips)) gardeClips(d.clips.filter((c) => c && typeof c === "object" && "ywt".includes(c.k) && /^[\w-]{4,120}$/.test(String(c.id))).map((c) => ({ k: c.k, id: c.id, ...(Number(c.de) > 0 ? { de: Number(c.de) } : {}), ...(c.haut ? { haut: true as const } : {}) })));
        this.sans = new Set(mots(d.sans).slice(0, 300)), (menu = mots(d.menu).filter((x): x is Ronde => x in MANCHES).slice(0, MAX_MENU));
        if (MODES.includes(d.mode)) j.ambiance = d.mode;
        if (DUREES.includes(d.duree)) duree = d.duree;
        if (d.camp in CAMPS) camp = d.camp;
        if (!choisi && LIEUX.includes(d.lieu)) lieu = d.lieu;
        (j.epice = !!d.epice), (j.gages = d.gages !== false), note(), (this.quand = d.quand), keep("soiree.quand", String(d.quand));
        return show();
      }
      if (r.r !== "regle") return;
      if (Array.isArray(r.jeux)) {
        const la = new Set(jeux().map(([x]) => x));
        r.jeux.forEach((x) => la.has(x) && (r.off ? this.sans.add(x) : this.sans.delete(x)));
        return j.sono.jouer("pop", { vol: 0.6 }), note(), show();
      }
      if (Array.isArray(r.menu)) {
        const la = new Set(jeux().filter((x) => x[2] !== 2).map(([x]) => x)), plus = r.menu.length > menu.length;
        menu = [...new Set(r.menu)].filter((x): x is Ronde => la.has(x)).slice(0, MAX_MENU);
        if (!menu.length) prets[0] = prets[1] = false, (j.fait = [false, false]);
        return j.sono.jouer(plus ? "carte" : "glisse", { vol: 0.6 }), note(), show();
      }
      if (r.pret !== undefined) {
        // An order with nothing in it is not an order; and nobody is ready before a door has been chosen.
        if (!choisi || (r.pret && lieu === "carte" && !menu.length)) return show();
        if (r.pret && !prets[i]) j.sono.jouer("carte");
        (prets[i] = !!r.pret), (j.fait = [prets[0], prets[1]]);
        return show();
      }
      if (r.mode && MODES.includes(r.mode) && r.mode !== j.mode) (j.ambiance = r.mode), this.fond("apero"), j.sono.jouer("glisse");
      if (r.duree && DUREES.includes(r.duree)) duree = r.duree;
      if (r.epice !== undefined) j.epice = !!r.epice;
      if (r.gages !== undefined) j.gages = !!r.gages;
      if (r.camp && r.camp in CAMPS) camp = r.camp;
      if (r.lieu === "bande") return this.elargis();
      if (r.lieu && LIEUX.includes(r.lieu)) (lieu = r.lieu), (choisi = true), (change = j.temps), j.sono.jouer("revele", { vol: 0.5 }), this.hello.splice(0, 9, j.une(`lieu_${lieu}`));
      if (r.retour && choisi) (choisi = false), (change = j.temps), j.sono.jouer("glisse"), this.hello.splice(0, 9);
      // Whoever said yes said yes to something else.
      (prets[0] = prets[1] = false), (j.fait = [false, false]), j.sono.jouer("pop"), note(), show();
    };
    this.hello = [...this.hello.slice(-1), j.une("ou_va")];
    let invite = true;
    // He finishes his sentence first.
    await j.jusqua(() => !j.sono.parole || (prets[0] && prets[1]), 6);
    while (!(prets[0] && prets[1])) {
      const la = await j.jusqua(() => (prets[0] && prets[1]) || !!this.hello.length, invite ? 14 : undefined);
      if (this.hello.length) await j.dire(this.hello.shift()!, "joie", "montre");
      // Nobody has changed anything: do they know?
      else if (!la) (invite = false), j.tels.some((t) => t.look) || (await j.dire(j.une("look_invite"), "fier", "montre"));
    }
    j.ecoute = null;
    j.fait = [false, false];
    note();
    if (lieu === "carte") duree = menu.length;
    // What you have played least comes first.
    const { debut, suite } = SOIREES[j.mode], deja = this.jouees(), neuf = (l: Ronde[]) => l.map((r) => [r, (deja[r] ?? 0) + random() * 0.9] as const).sort((a, b) => a[1] - b[1]).map(([r]) => r), first = neuf(this.garnie(debut, suite))[0], rest = neuf(this.garnie(suite.filter((r) => r !== first)));
    // One in three is a duel, never the first: one warms up together.
    const joutes = neuf(this.garnie(DUELS)), sansDuel = camp === "melange" && DUELS.every((r) => this.sans.has(r)), k = camp === "melange" && !sansDuel ? Math.min(joutes.length, Math.round(duree / 3)) : 0;
    let ordre: Ronde[] = camp === "duel" ? shuffle(joutes.slice(0, duree)) : espace([first, ...shuffle(rest.slice(0, duree - 1 - k))]);
    // A round only comes back once all the others have been played.
    while (ordre.length < duree - k) ordre = [...ordre, ...ordre.slice(0, duree - k - ordre.length)];
    ordre = lieu === "carte" ? [...menu] : ["salle", "horreurs", "manoir", "donjon", "train", "taule", "abri", "chezvous", "recre"].includes(lieu) ? [] : mele(ordre, shuffle(joutes.slice(0, k)));
    this.tordue = 0;
    this.p = { mode: j.mode, epice: j.epice, gages: j.gages, duree, ordre, n: 0, mises: tireMises(j.mode, ordre.length), marcel: 0, nous: [0, 0], notes: [], souvenirs: [], taffe: 0, quitte: -9, farces: [], fils: "", force: false, tetes: [j.tels[0].id!, j.tels[1].id!], camp: lieu === "salle" ? "duel" : ["horreurs", "donjon", "train", "taule", "abri", "chezvous", "recre", "carte"].includes(lieu) ? "melange" : camp, duels: [0, 0], salle: lieu === "salle" ? { score: [0, 0, 0], parties: {} } : null, cave: null, maison: null, ailleurs: lieu === "abri" || lieu === "manoir" || lieu === "donjon" || lieu === "train" || lieu === "taule" || lieu === "horreurs" || lieu === "chezvous" || lieu === "recre" ? { l: lieu, n: 0 } : null, ...(lieu !== "soiree" && !(lieu === "carte" && menu.length > 4) ? {} : { gags: trame(memoire, ordre.length, this.coupe) }), vu: 0 };
    this.garde();
    this.score();
    this.refus.clear();
    DEUX.forEach((i) => this.prepare(i));
  }
  /** Without what you have crossed out; unless you have crossed out everything. */
  private garnie(...piles: Ronde[][]): Ronde[] {
    return piles.map((l) => l.filter((r) => !this.sans.has(r))).find((l) => l.length) ?? piles[0];
  }
  private jouees(): Partial<Record<Ronde, number>> {
    try {
      const l = JSON.parse(kept("soiree.jouees") ?? "null");
      if (l && typeof l === "object") return l;
    } catch {
      // As if it were the first night.
    }
    return kept("soiree.vus") ? Object.fromEntries(PREMIERES.map((r) => [r, 1])) : {};
  }
  private async ouverture() {
    const { j } = this;
    j.tableau(null);
    j.scene.place = { x: 800, y: 822, k: 1.16 };
    j.tous({ t: "mur", mot: "Regardez le mur", non: "Passer" });
    j.sono.jouer("applaudit", { vol: 0.7 });
    j.scene.fete(800, 200, 110);
    await j.attendre(0.5);
    await j.dire(j.une(this.p?.camp === "duel" ? "ouverture_duel" : `ouverture_${j.mode}`), "joie", "salue");
    j.scene.place = { x: 300, y: 812, k: 0.98 };
    await j.attendre(0.5);
  }
  // --- One round -------------------------------------------------------------------------------
  /** Another round than this one, and one they can play. */
  private rechange(p: Partie, r: Ronde): Ronde | null {
    const ici: Ronde[] = p.cave || p.ailleurs ? FROUSSES : estDuel(r) ? DUELS : SOIREES[p.mode].suite, deja = this.jouees(), peut = (l: Ronde[]) => l.filter((x) => x !== r && !this.refus.has(SENS[x]!) && !this.sans.has(x) && !p.ordre.includes(x));
    // Neither played tonight, nor to come, nor turned down; then the other kind; then those only turned down.
    const neuf = (l: Ronde[]) => peut(l).filter((x) => !p.ecartes?.includes(x)), l = [neuf(ici), p.camp === "melange" ? neuf(SOIREES[p.mode].suite) : [], peut(ici)].find((x) => x.length);
    if (l) {
      const min = Math.min(...l.map((x) => deja[x] ?? 0));
      return pick(l.filter((x) => (deja[x] ?? 0) === min));
    }
    // Everything has been seen tonight: the one that is coming, or else the oldest.
    return p.n + 1 < p.ordre.length ? null : p.ordre.find((x) => x !== r && estDuel(x) === estDuel(r) && !this.refus.has(SENS[x]!)) ?? null;
  }
  private async manche(p: Partie) {
    const { j } = this;
    for (;;) {
      if (this.refus.has(SENS[p.ordre[p.n]]!)) p.ordre[p.n] = this.rechange(p, p.ordre[p.n]) ?? "telepathie";
      const r = p.ordre[p.n], m = MANCHES[r], ok = [false, false], [n0, fois] = p.mises[p.n], pose = fois > 1 ? 1.7 : 0, duel = estDuel(r), enjeu = (n: number) => `${duel ? "À envoyer" : "En jeu"} : ${n} ${unite(j.mode, n)}`;
      // Never the first ones, never two in a row.
      const vn = this.sans.has("i:version") ? null : version(r, this.jouees()[r] ?? 0), vers = vn === null ? null : VERSIONS[vn];
      const tordu = !vers && !p.cave && !p.ailleurs && p.n > this.tordue + 1 && !this.sans.has("i:tordu") && random() < 0.5 ? tord(j, r) : null;
      const regle = vers?.regle ?? m.regle, ruban = vers?.mot ?? (tordu === null ? undefined : TORDUS[tordu].mot);
      let other = false, parti = false, crie = false;
      const t = p.gags, guet = t?.crevette ? new Guet(j, t, random() < 0.45) : null, mot = interdit(t);
      j.rappel = null, (j.montreTetes = true);
      this.fond(duel ? "duel" : "apero");
      j.joie = [0.4, 0.4];
      j.fait = [false, false];
      j.marcel.humeur = "calme";
      if (duel) j.marcel.habille("arbitre");
      j.sono.jouer("gong", { vol: 0.7 });
      j.tableau((g, u) => {
        guet?.peint(g, false);
        write(g, `${p.n + 1} / ${p.ordre.length}`, CX, 96, { size: 40, color: j.tons.or });
        carte(g, CX, ruban ? 402 : 420, 820, 540, u, j.tons.carte, () => {
          embleme(g, r, 0, -115, 128 * back(u * 2 - 0.3), u);
          write(g, m.titre, 0, 82, { w: 740, size: 98, rows: 1, color: j.tons.texte, shade: "rgba(0,0,0,.35)" });
          write(g, regle, 0, 186, { w: 700, size: 36, rows: 2, family: TEXTE, weight: 600, color: j.tons.texte, lead: 1.2 });
        }, -0.012);
        // Face to face, on either side of the card.
        if (duel) DEUX.forEach((i) => {
          const s = i ? 1 : -1, q = back(u * 2.2 - 0.5 - i * 0.15);
          if (q > 0) tete(g, j.nom(i), CX + s * (300 + 200 * (1 - q)), 226 + 5 * sin(u * 5 + i * 2), 78 * q, { t: j.scene.t, oeil: -s, joie: -0.2, rond: false });
        });
        if (ruban) bande(g, ruban, CX, 688, u - pose - (vers ? 0.4 : 0.9));
        const k = back(u * 2 - 0.9), n = u < pose ? n0 : n0 * fois;
        if (k > 0) g.save(), g.translate(CX, ruban ? 770 : 748), g.scale(k, k), pastille(g, enjeu(n), 0, 0, u < pose || fois < 2 ? j.tons.or : j.tons.vif, fois > 1 && u >= pose ? "#fff6e2" : j.tons.nuit, 44), g.restore();
        if (pose && u > 0.35) molette(g, CX + 392, 186, 74, fois, u - 0.35, pose - 0.35, u);
        guet?.peint(g, true);
      });
      DEUX.forEach((i) => j.montre(i, { t: "pret", ronde: r, titre: m.titre, regle, enjeu: enjeu(n0), ...(ruban ? { tordu: ruban } : {}), ...(guet ? { crevette: 1 as const } : {}), ...(mot ? { interdit: mot } : {}) }));
      j.ecoute = (i, a) => {
        if (a.r === "ok" && !ok[i]) {
          ok[i] = j.fait[i] = true;
          j.sono.jouer("pop", { rate: i ? 1.12 : 1 });
          j.change(i, { fait: true });
        } else if (a.r === "crevette" && guet && !parti) {
          const vu = guet.tape(i);
          if (!vu) return;
          DEUX.forEach((q) => (q === i || vu === "oui") && j.change(q, { crevette: 0 }));
          crie = true, void j.dire(j.une(vu === "oui" ? "crevette_oui" : "crevette_non"), vu === "oui" ? "choc" : "joie", vu === "oui" ? "applaudit" : "rit").then(() => (crie = false), () => 0);
        } else if (a.r === "passe") other = true;
      };
      let said = false;
      void (async () => {
        if (pose) {
          for (let k = 0; k < 11; k++) j.sono.jouer("tic", { apres: 0.4 + 0.012 * k * k, vol: 0.6, rate: 1.1 });
          await j.attendre(pose);
          if (parti || crie) return;
          j.sono.jouer("double");
          j.scene.eclat(CX + 392, 186, "#ffe36b", 24, 520);
          DEUX.forEach((i) => j.change(i, { enjeu: enjeu(n0 * fois) }));
          await j.dire(p.n === p.ordre.length - 1 && p.n ? "derniere.0" : j.une(fois > 2 ? "triple" : "double"), "choc");
        }
        if (duel && !parti && !crie && (!(p.duels[0] + p.duels[1]) || random() < 0.35) && p.camp !== "duel") await j.dire(j.une("duel"), "fier", "montre");
        if (vers && !parti && !crie) j.sono.jouer("revele", { vol: 0.5 }), await j.dire(`version.${vn}`, "fier", "montre");
        else if (!parti && !crie) await j.dire(j.une((this.jouees()[r] ?? 0) > 2 && random() < 0.4 && !m.dit ? "deja_vu" : (m.dit ?? (r as Occasion))), "fier", "montre");
        if (tordu !== null && !parti && !crie) j.sono.jouer("adjuge", { vol: 0.6 }), await j.dire(`tordu.${tordu}`, "joie", "montre");
        said = true;
      })().catch(() => 0);
      // Marcel is cut short when both are ready: they know the game by now.
      await j.jusqua(() => other || (ok[0] && ok[1]));
      // It shows itself now, or it was not there.
      if (guet && !other) guet.presse(), await j.jusqua(() => !guet.attendue && !crie);
      parti = true;
      if (!said) j.sono.tais();
      if (guet && !other && guet.de < Infinity && guet.vu < 0 && t!.pris[0] + t!.pris[1] === 0 && random() < 0.5) await j.dire(j.une("crevette_ratee"), "fier");
      j.ecoute = null;
      j.fait = [false, false];
      if (other) {
        j.sono.jouer("glisse");
        const next = this.rechange(p, r), vus = this.jouees();
        p.ecartes = [...(p.ecartes ?? []), r];
        // Turned down is as good as seen: it will not come first tomorrow.
        keep("soiree.jouees", JSON.stringify({ ...vus, [r]: (vus[r] ?? 0) + 1 }));
        if (next) p.ordre[p.n] = next;
        else if (p.n + 1 < p.ordre.length) [p.ordre[p.n], p.ordre[p.n + 1]] = [p.ordre[p.n + 1], r];
        this.garde();
        DEUX.forEach((i) => this.prepare(i));
        await j.attendre(0.3);
        continue;
      }
      if (tordu !== null) this.tordue = p.n;
      if (ruban) {
        const de = j.temps;
        j.rappel = (g) => bande(g, ruban, 236, 862, j.temps - de, 27);
      }
      j.version = vers?.id ?? "";
      this.fond(r in FOND ? FOND[r]! : "apero");
      const res = await m.joue(j, (s) => {
        p.souvenirs.push(s);
        // The poster has room for a few, and the memory of a projector too.
        if (p.souvenirs.length > 14) p.souvenirs.shift();
      });
      j.compte(null);
      j.ecoute = null;
      j.ecran.ferme();
      j.rappel = null;
      j.version = "";
      if (vers && !res.annule) vue(vn!);
      if (res.annule) {
        this.refus.add(SENS[r]!);
        continue;
      }
      p.notes.push([r, res.note]);
      this.ratee = res.duel === undefined ? !res.ok : false;
      t?.faits.push([r, res.duel === undefined ? res.ok : null, p.n]);
      const deja = this.jouees();
      keep("soiree.jouees", JSON.stringify({ ...deja, [r]: (deja[r] ?? 0) + 1 }));
      if (tordu !== null) {
        j.marcel.habille(null);
        this.fond("velours");
        const du = await denonce(j, tordu);
        if (du[0] || du[1]) await this.sert(p, du);
        if (duel) j.marcel.habille("arbitre");
      }
      // And what a shrimp costs.
      if (t && (t.du[0] || t.du[1])) {
        const du = t.du;
        (t.du = [0, 0]), await this.lots(p, DEUX.filter((i) => du[i]).map((i) => ({ k: "un" as const, i, n: p.mode === "nuage" ? 1 : du[i] })));
      }
      // What was promised to the jury is due.
      if (res.dette && (res.dette[0] || res.dette[1])) await this.sert(p, res.dette);
      if (res.duel !== undefined) await this.tranche(p, res.duel);
      else await this.verdict(p, res.ok, res.fois ?? 1);
      j.marcel.habille(null);
      return;
    }
  }
  /** One of you has won: the other one is served. */
  private async tranche(p: Partie, roi: Qui | -1) {
    const { j } = this, n = vaut(p.mises[p.n]);
    j.tableau(null);
    j.marcel.habille("arbitre");
    this.fond("duel");
    if (roi < 0) {
      j.tous({ t: "mur", mot: "Égalité !" });
      j.joie = [0.6, 0.6];
      j.tampon = { mot: "Égalité !", color: j.tons.or, de: j.temps };
      j.sono.jouer("revele");
      await j.dire(j.une("duel_nul"), "doute", "secoue");
      return this.marcelBoit(p, n, p.mises[p.n][1]);
    }
    const q = roi as Qui, perd = enFace(q);
    p.duels[q]++;
    this.score();
    j.tous((i) => ({ t: "mur", mot: i === q ? "Gagné !" : "Perdu…" }));
    j.joie[q] = 1;
    j.joie[perd] = -0.9;
    j.sono.jouer("gagne");
    j.sono.jouer("applaudit", { vol: 0.6 });
    j.scene.fete(CX, 330, 100);
    j.tableau((g, u) => {
      const k = back(u * 2);
      tete(g, j.nom(q), CX, 360 + 10 * sin(u * 7), 150 * max(0.01, k), { t: j.scene.t, joie: 1 });
      write(g, `${maj(nomDe(j, q))} gagne !`, CX, 620, { size: 110, w: 1000, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    });
    await j.dire(j.une("duel_gagne"), "joie", "applaudit");
    const deja = p.nous[0] + p.nous[1], autre = j.sansGage ? 0 : this.sobre(p) ? 1 : p.mode === "verre" ? 0.12 + 0.01 * deja : 0.15 + 0.05 * deja, quoi: Colis = random() < autre ? "gage" : p.mode === "nuage" ? "taffe" : "gorgee";
    const recu = await echange(j, q, quoi === "gage" ? 1 : n, quoi);
    if (quoi === "gage") return sort(j, recu[0] ? 0 : 1);
    await this.sert(p, recu);
  }
  /** To each what each has received. */
  private async sert(p: Partie, recu: [number, number]) {
    const { j } = this, { mode } = j, fume = mode === "nuage";
    // Puffs one after the other: one at a time, and slowly.
    if (fume && j.sansGage && Date.now() - p.taffe < 2 * 60e3) recu = [min(1, recu[0]), min(1, recu[1])];
    const left = [...recu], vu = [1, 1], at = [-9, -9], non = [false, false], deux = recu[0] > 0 && recu[1] > 0;
    this.fond("apero");
    if (fume) p.taffe = Date.now();
    void j.dire(j.une(deux ? "a_vous_deux" : "a_toi"), fume ? "tendre" : "joie", "montre").catch(() => 0);
    j.tableau((g, u) => {
      DEUX.forEach((i) => {
        const n = recu[i], x = CX + (deux ? (i ? 235 : -235) : n ? 0 : i ? 390 : -390), k = back(u * 2 - i * 0.2), q = max(0, 1 - (j.temps - at[i]) * 2);
        if (!n) return void tete(g, j.nom(i), x, 560, 96, { t: j.scene.t, joie: 1, oeil: i ? -1 : 1 });
        vu[i] += (left[i] / n - vu[i]) * 0.12;
        write(g, `${n} ${unite(mode, n)}`, x, 140, { size: deux ? 66 : 92, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
        if (fume) joint(g, x, 420, 340 * max(0.01, k), vu[i], u, -0.55, q);
        else gobelet(g, x, 410, 310 * max(0.01, k), vu[i] * 0.94, u, i ? "#5cc9ff" : "#ff5d8f", q);
        tete(g, j.nom(i), x, 660, 70, { t: j.scene.t, joie: left[i] ? 0.1 : 1 });
        write(g, left[i] ? String(left[i]) : non[i] ? (j.sansGage ? "Sans façon" : "Un gage !") : fume ? "Aaah…" : "Santé !", x + (left[i] ? 122 : 0), left[i] ? 664 : fume ? 574 : 425, { size: left[i] ? 92 + 34 * q : 58, color: left[i] ? j.tons.texte : j.tons.frais, shade: "rgba(0,0,0,.45)" });
      });
    });
    DEUX.forEach((i) => j.montre(i, recu[i] ? { t: "gorgees", mode, n: recu[i], bu: 0, non: this.non } : { t: "mur", mot: "Savourez…" }));
    j.ecoute = (i, r) => {
      if (r.r === "passe" && left[i] === recu[i] && left[i]) (non[i] = true), (left[i] = 0), j.montre(i, { t: "mur", mot: j.sansGage ? "Sans façon" : "Un gage, donc…" });
      if (r.r !== "gorgee" || !left[i] || j.temps - at[i] < 0.35) return;
      left[i]--;
      at[i] = j.temps;
      p.nous[i]++;
      j.sono.jouer(fume ? "bouffee" : "gorgee", son(i));
      j.change(i, { bu: recu[i] - left[i] });
      if (left[i]) return;
      j.fait[i] = true;
      j.joie[i] = 1;
      j.sono.jouer("bon", { vol: 0.6, ...son(i) });
    };
    await j.jusqua(() => !(left[0] || left[1]), fume ? 420 : 150);
    j.ecoute = null;
    j.sono.tais();
    this.score();
    this.garde();
    await j.attendre(1.1);
    j.fait = [false, false];
    if (j.sansGage) return non[0] || non[1] ? this.decline(p) : undefined;
    for (const i of DEUX) if (non[i]) await sort(j, i);
  }
  /** What the small button says: something else, or simply no. */
  private get non() {
    return this.j.sansGage ? "Je passe" : "Plutôt un gage";
  }
  /** No is no; and nothing is lost. */
  private async decline(p: Partie) {
    await this.j.dire(this.j.une("sans_facon"), "tendre", "montre");
    await this.marcelBoit(p, 1, 1);
  }
  private async verdict(p: Partie, ok: boolean, plus: number) {
    const { j } = this, { mode } = j, mise = p.mises[p.n], n = vaut(mise);
    j.tableau(null);
    this.fond("apero");
    j.tous({ t: "mur", mot: ok ? "Gagné !" : "Raté…", non: "Passer" });
    j.joie = ok ? [1, 1] : [-0.8, -0.8];
    j.tampon = { mot: ok ? "Gagné !" : "Raté…", color: ok ? j.tons.or : j.tons.vif, de: j.temps };
    j.sono.jouer(ok ? "gagne" : "perdu");
    if (ok) {
      j.sono.jouer("applaudit", { vol: 0.6 });
      j.scene.fete(CX, 330, 100);
      if (j.scene.fils) j.scene.fils.content = 1;
      await j.dire(j.une("gagne"), "choc", "applaudit");
      if (!p.force && p.n > 1 && !this.refus.has("micro") && random() < 0.16) {
        const x = await this.censure(p);
        if (!x) return;
        plus = max(plus, x);
      }
      await this.marcelBoit(p, n * plus, mise[1] * plus);
      // What goes in must come out.
      if (random() < 0.22) {
        await j.attendre(0.5);
        j.pete(pick(["trompette", "canard", "question", "moteur"] as const));
        await j.attendre(1.5);
        await j.dire(j.une("pardon"), "doute");
      } else if (mode === "verre" && j.niveau > 0.3 && random() < 0.7) j.marcel.fait("hoquet"), j.sono.jouer("hoquet");
      await j.attendre(1);
      return;
    }
    await j.dire(j.une("perdu"), "joie", "rit");
    let reste = n;
    if (mode !== "eau" && p.n - p.quitte > 1 && random() < 0.36) {
      p.quitte = p.n;
      reste = await quitte(j, n);
      if (!reste) return;
    }
    // The more there has been, the more often it is something else.
    const deja = p.nous[0] + p.nous[1], autre = mode === "eau" || (mode === "nuage" && Date.now() - p.taffe < 4.5 * 60e3) ? 1 : mode === "verre" ? 0.18 + 0.012 * deja : 0.2 + 0.05 * deja;
    if (j.sansGage || random() >= autre) return this.boire(p, reste);
    await this.gage();
    if (mode === "eau" && mise[1] > 1) await this.gage();
  }
  /** Article forty-nine, third paragraph. Returns what his debt is multiplied by. */
  private async censure(p: Partie): Promise<number> {
    const { j } = this;
    p.force = true;
    this.fond(null);
    j.tous({ t: "mur", mot: "Article 49.3" });
    j.tableau((g, u) => {
      const k = back(u * 3);
      g.save();
      g.translate(CX, 400);
      g.rotate(-0.1);
      g.scale(k * (1 + 0.02 * sin(u * 6)), k * (1 + 0.02 * sin(u * 6)));
      g.strokeStyle = j.tons.vif;
      g.lineWidth = 16;
      box(g, -330, -150, 660, 300, 34);
      g.stroke();
      write(g, "49.3", 0, 8, { size: 225, color: j.tons.vif });
      g.restore();
    });
    j.sono.jouer("marteau", { vol: 0.35 });
    j.joie = [-0.6, -0.6];
    await j.dire("censure.0", "fier", "secoue");
    await j.dire("censure_appel.0", "doute");
    const ok = await crier(j, "Non !", "Motion de censure", 9);
    j.tableau(null);
    this.fond("apero");
    if (ok === null) return this.refus.add("micro"), 1;
    j.tous({ t: "mur", mot: ok ? "Renversé !" : "Adopté." });
    j.joie = ok ? [1, 1] : [-0.8, -0.8];
    j.sono.jouer(ok ? "gagne" : "perdu");
    if (ok) j.scene.secousse = 0.8, j.scene.fete(CX, 330, 80);
    await j.dire(ok ? "censure_oui.0" : "censure_non.0", ok ? "choc" : "joie", ok ? "secoue" : "rit");
    return ok ? 2 : 0;
  }
  /** He pays, one after the other, and one counts. */
  private async marcelBoit(p: Partie, n: number, fois: number) {
    const { j } = this, { mode, scene } = j, fume = mode === "nuage";
    let bu = 0, le = -9;
    j.tableau((g, u) => {
      write(g, `${n} ${unite(mode, n)} pour Marcel`, CX, 190, { size: 86, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      if (fois > 1) molette(g, CX + 440, 300, 62, fois, u + 1, 0, u);
      const cols = min(n, 6);
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 6), w = min(cols, n - row * 6), x = CX + ((i % 6) - (w - 1) / 2) * 118, y = 420 + row * 128, on = i < bu, k = i === bu - 1 ? back((j.temps - le) * 4) : 1;
        this.goutte(g, x, y, on ? 46 * (0.6 + 0.4 * k) : 34, on, u + i);
      }
    });
    const { fils } = scene;
    if (fils) fils.cache = mode !== "eau";
    for (let from = 0; from < n; ) {
      const lot = min(n - from, 6), pas = fume ? 2.1 / lot : min(0.42, 1.9 / lot);
      j.marcel.fait(mode === "verre" ? "boit" : fume ? "tire" : "eau");
      await j.attendre(fume ? 0.8 : 0.95);
      for (let i = 0; i < lot; i++) {
        bu++;
        le = j.temps;
        // Counted at once: a wall that is switched off must not forget.
        p.marcel++;
        this.score();
        j.sono.jouer(fume ? "bouffee" : "gorgee", { pan: j.cote, rate: 0.96 + 0.04 * bu });
        j.sono.jouer("pop", { vol: 0.4, rate: 0.9 + bu * 0.09 });
        await j.attendre(pas);
      }
      this.garde();
      from += lot;
      await j.attendre(fume ? 1.6 : 0.75);
    }
    j.sono.jouer("carte");
    scene.eclat(scene.at.x + 178 * scene.at.k, 760, j.tons.or, 12, 260);
    await j.attendre(0.5);
    j.tableau(null);
    // It went down the wrong way.
    if (fume && random() < 0.55) {
      j.marcel.fait("tousse");
      j.sono.jouer("toux", { pan: j.cote });
      await j.attendre(1.7);
      await j.dire(j.une("toux"), "tendre");
    }
    await this.effet(p);
    if (fils) {
      fils.cache = false;
      if (random() < 0.3) j.marcel.regard = { x: -260, y: 0 }, await j.dire(j.une("fils"), "tendre"), (j.marcel.regard = { x: 400, y: -300 }), (fils.content = 1), j.sono.jouer("piou", { pan: -0.6, vol: 0.7 });
    }
  }
  /** What it does to him: a noise, an accident, or leaves. */
  private async effet(p: Partie) {
    const { j } = this, { marcel: m } = j, n = j.niveau, x = random();
    if (j.mode === "nuage") {
      const l = p.larve ?? 0;
      if (l < 1 && n > 0.24) (p.larve = 1), j.sono.jouer("pousse"), await j.attendre(0.8), await j.dire(j.une("plante_un"), "doute");
      else if (l < 2 && n > 0.48) (p.larve = 2), j.sono.jouer("pousse"), await j.dire(l === 1 ? "plante_deux.0" : j.une("plante_deux"), "tendre");
      else if ((l < 3 && n > 0.68) || (l >= 3 && x < 0.16)) await this.larve(p, l < 3);
      else if (n > 0.4 && x < 0.5) await j.dire(j.une("fume_loin"), "doute");
      return;
    }
    if (j.mode === "eau") return void (n > 0.4 && x < 0.45 && (await j.dire(j.une("eau_loin"), "doute")));
    if (n > 0.55 && (x < 0.3 || !p.vomi)) {
      p.vomi = true;
      await j.dire(j.une("vomi_avant"), "choc");
      m.fait("vomit"), j.sono.jouer("vomit", { apres: 1.2, pan: j.cote }), j.sono.jouer("splatch", { apres: 1.9, vol: 0.8, pan: j.cote }), j.sono.jouer("splatch", { apres: 2.4, vol: 0.6, rate: 0.8, pan: j.cote });
      await j.attendre(4.3);
      await j.dire(j.une("vomi"), "tendre");
    } else if (n > 0.16 && x < 0.5) m.fait("rote"), j.sono.jouer(n > 0.6 ? "rot_geant" : "rot", { apres: 0.4, pan: j.cote }), (j.scene.secousse = n > 0.6 ? 0.7 : 0.3), await j.attendre(1.7), await j.dire(j.une("rote"), "tendre");
    else if (n > 0.35 && x < 0.8) await j.dire(j.une("bu_loin"), "doute");
  }
  /** The pot. He stays there for a moment; somebody waters him. */
  private async larve(p: Partie, premiere: boolean) {
    const { j } = this, { marcel: m, scene } = j;
    p.larve = 3;
    let eau = -9;
    j.tableau((g) => {
      const a = j.temps - eau;
      if (a < 3.4) arrose(g, scene.place.x + 250, 128, min(1, a * 2) * min(1, (3.4 - a) * 2), a);
    });
    j.tous({ t: "mur", mot: "Il se passe quelque chose…" });
    const son = (n: Parameters<typeof j.sono.jouer>[0], apres: number, o: { vol?: number; rate?: number } = {}) => j.sono.jouer(n, { apres, pan: j.cote, ...o });
    m.releve(), (m.sec = 1), (m.verdit = 1);
    // One noise for each thing he does.
    son("tremble", 0, { vol: 0.4 }), son("slurp", 0.42, { rate: 1.3 }), son("gonfle", MUE.vert, { vol: 0.7 }), son("pousse", MUE.vert + 0.2, { rate: 0.8 }), son("pop", MUE.jaillit), son("pousse", MUE.jaillit), son("bond", MUE.saute), son("freins", MUE.saute - 0.05, { vol: 0.5 }), son("lourd", MUE.pose), son("floc", MUE.pose + 0.03), son("poc", MUE.plante), son("pose", 3.36, { vol: 0.6 });
    await j.attendre(MUE.jaillit);
    scene.secousse = 0.25;
    await j.attendre(MUE.pose - MUE.jaillit);
    scene.secousse = 0.6;
    await j.attendre(0.9);
    await j.dire(premiere ? "larve.0" : j.une("larve"), "tendre");
    j.tous({ t: "touches", dit: "Arrosez Marcel", l: [["Arroser", "#5cc9ff"]] });
    let n = 0;
    j.ecoute = (_, r) => r.r === "touche" && r.b && (n++, eau < 0 && (eau = j.temps), j.sono.jouer("goutte", { rate: 0.9 + 0.05 * n }));
    await j.jusqua(() => n >= 4, 8);
    j.ecoute = null, (m.sec = 0), regardezLeMur(j);
    j.sono.jouer("verse"), son("etoiles", 0.5, { vol: 0.6 });
    await j.attendre(2.4);
    m.verdit = -1, son("tremble", 0, { vol: 0.7 }), son("casse", RETOUR.casse), son("pop", RETOUR.casse), son("bond", RETOUR.casse, { vol: 0.7 }), son("atterrit", RETOUR.pose), son("secoue", RETOUR.pose + 0.05, { vol: 0.7 });
    await j.attendre(RETOUR.casse);
    (scene.secousse = 0.5), scene.eclat(scene.at.x, 560, "#6ccf7d", 24, 520);
    await j.attendre(RETOUR.fini - RETOUR.casse);
    j.tableau(null);
    await j.dire(j.une("larve_apres"), "tendre");
  }
  /** Who was better at it; and, when there was nothing else, what it costs the other. */
  private async sacre(p: Partie, tout: boolean) {
    const { j } = this, [a, b] = p.duels, roi: Qui | -1 = a > b ? 0 : b > a ? 1 : -1;
    j.marcel.releve();
    j.scene.place = { x: 260, y: 812, k: 0.9 };
    // In the back room there are three to count, and the house often wins.
    if (p.salle && p.salle.score[2] > max(a, b)) {
      this.fond("duel");
      j.tableau((g, u) => write(g, "La maison gagne !", CX, 420, { size: 130 * back(u * 2), w: 1000, rows: 2, color: j.tons.or, shade: "rgba(0,0,0,.5)" }));
      j.sono.jouer("clairon");
      j.marcel.habille("pharaon");
      await j.dire("tromblon_marcel.0", "fier", "rit");
      await j.attendre(1);
      j.tableau(null);
      j.marcel.habille(null);
      return this.gage(true);
    }
    if (roi < 0) {
      this.fond("apero");
      j.tableau(null);
      await j.dire("champion_nul.0", "doute", "secoue");
      return tout ? this.gage(true) : undefined;
    }
    const q = roi as Qui;
    this.fond("duel");
    j.seuls = true;
    j.tableau((g, u) => podium(g, j, q, u, p.duels));
    j.seuls = true;
    j.tous((i) => ({ t: "mur", mot: i === q ? "Votre Majesté" : "Très digne" }));
    j.sono.jouer("clairon");
    j.sono.jouer("applaudit", { apres: 0.6 });
    for (let i = 0; i < 3; i++) j.scene.fete(620 + i * 380, 220, 50);
    await j.dire(j.une(tout ? (j.sansGage ? "fin_duel_sec" : "fin_duel") : "champion"), "joie", "applaudit");
    await j.attendre(1.4);
    if (tout) j.sansGage || (await sort(j, enFace(q), "Le gage du trône"));
    if (tout && j.sansGage) await this.sert(p, q ? [this.grand, 0] : [0, this.grand]);
  }
  /** One sip, or one puff: to come, or done. */
  private goutte(g: G, x: number, y: number, r: number, on: boolean, t: number) {
    const { mode, tons } = this.j;
    g.fillStyle = "rgba(0,0,0,.35)";
    disc(g, x, y, r * 1.12);
    g.fill();
    g.save();
    g.translate(x, y);
    g.globalAlpha = on ? 1 : 0.3;
    if (mode === "nuage") {
      g.strokeStyle = on ? "#e9fff6" : "#fff";
      g.lineWidth = r * 0.3;
      disc(g, 0, 0, r * (0.62 + 0.04 * sin(t * 3)), r * (0.62 - 0.04 * sin(t * 3)));
      g.stroke();
    } else {
      g.fillStyle = on ? (mode === "eau" ? "#5cd6ff" : tons.vif) : "#fff";
      g.beginPath();
      g.moveTo(0, -r * 0.86);
      g.bezierCurveTo(r * 0.95, r * 0.1, r * 0.6, r * 0.8, 0, r * 0.8);
      g.bezierCurveTo(-r * 0.6, r * 0.8, -r * 0.95, r * 0.1, 0, -r * 0.86);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.55)";
      disc(g, -r * 0.2, r * 0.3, r * 0.1, r * 0.2, 0.5);
      g.fill();
    }
    g.restore();
  }
  /** Your turn: counted one by one on your own telephone. */
  private async boire(p: Partie, n: number): Promise<void> {
    const { j } = this, { mode } = j, fume = mode === "nuage";
    if (fume && j.sansGage && Date.now() - p.taffe < 2 * 60e3) n = 1;
    const left = [n, n], vu = [1, 1], at = [-9, -9];
    let non = false;
    if (fume) (p.taffe = Date.now()), void j.dire(`${this.j.scene.colonelLa ? "col_taffe" : "bouffee"}${j.sansGage && !(j.scene.colonelLa && n > 1) ? "_sec" : ""}.${n - 1}`, "tendre").catch(() => 0);
    else if (!(await this.trinque(n))) return j.sansGage ? this.decline(p) : this.gage();
    j.tableau((g, u) => {
      write(g, `${n} ${unite(mode, n)} chacun`, CX, 140, { size: 92, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      DEUX.forEach((i) => {
        const x = CX + (i ? 235 : -235), to = left[i] / n, k = back(u * 2 - i * 0.2), q = max(0, 1 - (j.temps - at[i]) * 2);
        vu[i] += (to - vu[i]) * 0.12;
        if (fume) joint(g, x, 420, 330 * max(0.01, k), vu[i], u, i ? -0.5 : -0.62, q);
        else gobelet(g, x, 410, 300 * max(0.01, k), vu[i] * 0.94, u, i ? "#5cc9ff" : "#ff5d8f", q);
        tete(g, j.nom(i), x, 660, 66, { t: j.scene.t, joie: left[i] ? 0.3 : 1 });
        write(g, left[i] ? String(left[i]) : fume ? "Aaah…" : "Santé !", x + (left[i] ? 118 : 0), left[i] ? 664 : fume ? 574 : 425, { size: left[i] ? 92 + 34 * q : 58, color: left[i] ? j.tons.texte : j.tons.frais, shade: "rgba(0,0,0,.45)" });
      });
    });
    DEUX.forEach((i) => j.montre(i, { t: "gorgees", mode, n, bu: 0, non: this.non }));
    j.ecoute = (i, r) => {
      if (r.r === "passe") non = true;
      if (r.r !== "gorgee" || !left[i] || j.temps - at[i] < 0.35) return;
      left[i]--;
      at[i] = j.temps;
      p.nous[i]++;
      j.sono.jouer(fume ? "bouffee" : "gorgee", son(i));
      j.change(i, { bu: n - left[i] });
      if (left[i]) return;
      j.fait[i] = true;
      j.joie[i] = 1;
      j.sono.jouer("bon", { vol: 0.6, ...son(i) });
    };
    await j.jusqua(() => non || !(left[0] || left[1]), fume ? 420 : 150);
    j.ecoute = null;
    j.sono.tais();
    this.garde();
    if (non && left[0] === n && left[1] === n) return (j.fait = [false, false]), j.sansGage ? this.decline(p) : this.gage();
    if (!fume) j.sono.jouer("trinque", { vol: 0.7 });
    j.tous({ t: "mur", mot: fume ? "Doucement…" : "Santé !" });
    await j.attendre(1.3);
    j.fait = [false, false];
  }
  /** Glasses meet, by way of telephones. */
  private async trinque(n: number): Promise<boolean> {
    const { j } = this, at = [-9, -9];
    let done = -1, non = false;
    j.tableau((g, u) => {
      const v = done < 0 ? 0 : u - done, k = done < 0 ? 0 : v < 0.12 ? v / 0.12 : 1 - smooth((v - 0.12) * 1.4) * 0.5;
      write(g, done < 0 ? "Trinquez !" : "Tchin !", CX, 170, { size: 130, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      DEUX.forEach((i) => {
        const s = i ? 1 : -1, near = j.temps - at[i] < 0.7 ? 1 : 0;
        g.save();
        g.translate(CX + s * (250 - 118 * k - near * 24), 560 + 8 * sin(u * 3 + i));
        g.rotate(s * (0.12 - 0.3 * k));
        g.scale(1.5, 1.5);
        g.fillStyle = "rgba(255,255,255,.35)";
        g.beginPath();
        for (const [x, y] of [[-66, -110], [66, -110], [7, -30], [7, 60], [40, 74], [-40, 74], [-7, 60], [-7, -30]]) g.lineTo(x, y);
        g.fill();
        g.fillStyle = i ? "#5cc9ff" : "#ff5d8f";
        g.beginPath();
        g.moveTo(-54, -94 + 7 * sin(u * 8));
        g.lineTo(54, -94 - 7 * sin(u * 8));
        g.lineTo(3, -36);
        g.lineTo(-3, -36);
        g.fill();
        g.restore();
        tete(g, j.nom(i), CX + s * 400, 660, 58, { t: j.scene.t, joie: done < 0 ? 0.5 : 1 });
      });
    });
    j.tous({ t: "trinque", non: this.non });
    j.ecoute = (i, r) => {
      if (r.r === "toc") {
        at[i] = j.temps;
        j.sono.jouer("pop", { rate: 1.4, vol: 0.5 });
      } else if (r.r === "passe") non = true;
    };
    void j.dire(`gorgee.${n - 1}`, "joie", "montre").catch(() => 0);
    await j.jusqua(() => non || Math.abs(at[0] - at[1]) < 0.8 && at[0] > 0, 22);
    j.ecoute = null;
    if (non) return false;
    done = 0;
    const base = j.temps;
    j.sono.tais();
    j.tous({ t: "mur", mot: "Tchin !" });
    j.tableau((g) => this.tchin(g, j.temps - base));
    j.sono.jouer("trinque");
    j.scene.eclat(CX, 440, "#ffd23f", 26, 560);
    j.scene.eclat(CX, 440, "#ffffff", 14, 420);
    j.joie = [1, 1];
    await j.attendre(1.5);
    return true;
  }
  private tchin(g: G, v: number) {
    const { j } = this, hit = v < 0.1 ? v / 0.1 : 1 - smooth((v - 0.1) * 1.2) * 0.35;
    write(g, "Tchin !", CX, 180, { size: 150 * back(v * 4 + 0.4), color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    for (const s of [-1, 1]) {
      g.save();
      g.translate(CX + s * (210 - 100 * hit), 560);
      g.rotate(s * (0.1 - 0.26 * hit));
      g.scale(1.5, 1.5);
      g.fillStyle = "rgba(255,255,255,.35)";
      g.beginPath();
      for (const [x, y] of [[-66, -110], [66, -110], [7, -30], [7, 60], [40, 74], [-40, 74], [-7, 60], [-7, -30]]) g.lineTo(x, y);
      g.fill();
      g.fillStyle = s > 0 ? "#5cc9ff" : "#ff5d8f";
      const low = smooth((v - 0.7) * 0.9) * 26, tip = 10 * sin(v * 16) * max(0, 1 - v);
      g.beginPath();
      g.moveTo(-54 + low * 0.9, -94 + low + tip);
      g.lineTo(54 - low * 0.9, -94 + low - tip);
      g.lineTo(3, -36);
      g.lineTo(-3, -36);
      g.fill();
      g.restore();
    }
    DEUX.forEach((i) => tete(g, j.nom(i), CX + (i ? 400 : -400), 640, 62, { t: j.scene.t, joie: 1 }));
  }
  /** Both phones have one button; the first to press goes on for two. */
  private async accord(mot: string, ok: string, s: number) {
    const { j } = this;
    let go = false;
    j.tous({ t: "mur", mot, ok });
    j.ecoute = (_, r) => r.r === "ok" && (go = true);
    await j.jusqua(() => go, s);
    j.ecoute = null;
    j.sono.tais();
    j.tous({ t: "mur", mot: "…" });
  }
  /** The last round of a night without dares. */
  private get grand() {
    return this.j.mode === "nuage" ? 2 : 5;
  }
  private async gage(grand = false): Promise<void> {
    const { j } = this;
    if (j.sansGage && this.p) return this.boire(this.p, grand ? this.grand : j.mode === "nuage" ? 1 : 2);
    if (!grand) await j.dire(j.une("gage_annonce"), "fier", "montre");
    for (;;) {
      const list = grand ? GRAND_GAGE.map((dit) => ({ dit })) : GAGES, i = j.tire(grand ? "grand_gage" : "gage", list as { dit: string; epice?: true }[], (x) => j.epice || !x.epice);
      let other = false, go = false;
      j.sono.jouer("carte");
      j.tableau((g, u) =>
        carte(g, CX, 420, 860, 520, u, grand ? j.tons.or : j.tons.vif, () => {
          write(g, grand ? "Le grand gage" : "Gage", 0, -190, { size: 66, color: j.tons.nuit });
          write(g, list[i].dit, 0, 40, { w: 760, size: 62, rows: 5, color: grand ? j.tons.nuit : "#fff6e2" });
        }, 0.014));
      j.tous({ t: "mur", mot: "À vous…", ok: "C’est fait", non: grand ? undefined : "Un autre" });
      j.ecoute = (_, r) => {
        if (r.r === "ok") go = true;
        else if (r.r === "passe") other = true;
      };
      let said = false;
      void j.dire(`${grand ? "grand_gage" : "gage"}.${i}`, "joie").then(() => (said = true), () => 0);
      await j.jusqua(() => go || other, 240);
      if (!said) j.sono.tais();
      j.ecoute = null;
      if (!other) break;
    }
    j.joie = [1, 1];
    j.sono.jouer("applaudit", { vol: 0.7 });
    j.scene.fete(CX, 300, 50);
    j.marcel.humeur = "joie";
    j.marcel.fait("applaudit");
    j.tous({ t: "mur", mot: "Bravo" });
    await j.attendre(1.6);
  }
  private async pause() {
    const { j } = this;
    this.fond("velours");
    j.tableau((g, u) => {
      const k = smooth(u / 7);
      write(g, "Pause", CX, 150, { size: 130, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      g.save();
      g.translate(CX, 500);
      g.beginPath();
      for (const [x, y] of [[-130, -230], [130, -230], [104, 230], [-104, 230]]) g.lineTo(x, y);
      g.fillStyle = "rgba(255,255,255,.2)";
      g.fill();
      g.clip();
      g.fillStyle = "#5cd6ff";
      g.beginPath();
      const top = 216 - 390 * k;
      g.moveTo(-140, 240);
      for (let x = -140; x <= 140; x += 14) g.lineTo(x, top + 8 * sin(x * 0.04 + u * 4) * (1.2 - k));
      g.lineTo(140, 240);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 12; i++) {
        const y = 216 - ((u * 60 + i * 47) % 390);
        if (y > top) disc(g, ((i * 61) % 190) - 95 + 6 * sin(u * 2 + i), y, 4 + (i % 4)), g.fill();
      }
      g.restore();
    });
    void j.dire(j.une("pause"), "tendre", "eau").catch(() => 0);
    await this.accord("Un verre d’eau", "C’est bu", 150);
  }
  /** Between two rounds, the show does not always go as planned. */
  private async imprevu(p: Partie) {
    const { j } = this, n = (k: Imprevu) => p.farces.filter((f) => f === k).length, last = p.farces[p.farces.length - 1] as Imprevu | undefined, long = p.duree > 12, fete = (k?: Imprevu) => (FETES as readonly string[]).includes(k ?? ""), proche = (r: Ronde) => p.ordre[p.n] === r || p.ordre[p.n - 1] === r;
    const non: Partial<Record<Imprevu, boolean>> = {
      poussin: !!p.fils || p.farces.length < 2,
      bebe: !p.fils || last === "poussin" || n("bebe") > 4,
      quoi: n("quoi") > 0,
      numero: n("numero") > 1 || proche("sourire"),
      pensee: j.niveau < 0.15,
      mino: n("mino") > (long ? 2 : 0) || proche("labyrinthe"),
      telephone: n("telephone") > (long ? 1 : 0),
      colonel: p.mode !== "nuage" || n("colonel") > (long ? 3 : 1) || proche("colonel"),
      pet: n("pet") > 1,
      meteo: n("meteo") > 1,
      pub: n("pub") > 2,
    };
    const all = (Object.keys(IMPREVUS) as Imprevu[]).filter((k) => k !== last && !this.sans.has(`i:${k}`) && !non[k] && !(fete(k) && fete(last) && random() < 0.6));
    // Everything is switched off: then straight on.
    if (!all.length) return;
    // The fair is what one came for; and what has not been seen, tonight or the other nights, comes first.
    const vus: Partial<Record<Imprevu, number>> = JSON.parse(kept("soiree.farces") ?? "{}"), moins = min(...all.map((k) => vus[k] ?? 0));
    const poids = (k: Imprevu) => (k === "poussin" ? 5 : k === "bebe" ? 4 : fete(k) || k === "colonel" ? 3 : 1) * (n(k) ? 1 : 3) * ((vus[k] ?? 0) <= moins + 1 ? 2 : 1), urne = all.flatMap((k) => Array<Imprevu>(poids(k)).fill(k)), k = pick(urne);
    p.farces.push(k);
    keep("soiree.farces", JSON.stringify({ ...vus, [k]: (vus[k] ?? 0) + 1 }));
    const lots = (f: (j: Jeu) => Promise<Sort[]>) => async () => {
      this.fond("fete");
      const l = await f(j);
      this.fond("apero");
      j.scene.place = { x: 300, y: 812, k: 0.98 };
      await this.lots(p, l);
    };
    await { pensee: () => this.pensee(), pet: () => this.pet(), mino: () => this.visite(), telephone: () => this.telephone(), poussin: () => this.poussin(p), bebe: () => this.bebe(p), quoi: () => this.quoi(p), numero: () => this.numero(), roue: () => this.hasard(p, false), machine: () => this.hasard(p, true), colonel: () => this.colonel(p), grattage: lots(grattage), pince: lots(pince), bille: lots(bille), panne: lots(panne), mouche: lots(mouche), brocante: lots(brocante), meteo: lots(meteo), pub: lots(pub) }[k]();
    j.tableau(null);
    j.temoin = null;
    j.scene.place = { x: 300, y: 812, k: 0.98 };
    await j.attendre(0.4);
  }
  /** Several things at once: what is for him, then what is for each of you, then the rest. */
  private async lots(p: Partie, l: Sort[]) {
    const { j } = this, a = l.reduce((n, s) => n + (s.k === "marcel" ? s.n : 0), 0), recu: [number, number] = [0, 0], fait = new Set<string>();
    for (const s of l) if (s.k === "un") recu[s.i] += s.n;
    if (a) await j.dire(j.une("lot_marcel"), "choc", "secoue"), await this.marcelBoit(p, a, 1);
    if (recu[0] || recu[1]) {
      if (!this.sobre(p) || j.sansGage) await this.sert(p, recu);
      else for (const i of DEUX) if (recu[i]) await sort(j, i);
    }
    for (const s of l) {
      if (s.k === "marcel" || s.k === "un" || fait.has(s.k)) continue;
      fait.add(s.k);
      const y: Sort = s.k === "vous" && this.sobre(p) && !j.sansGage ? { k: "gage" } : s.k === "double" && !double(p.mises[p.n], p.mode) ? { k: "decret" } : s, x: Sort = j.sansGage && (y.k === "gage" || y.k === "decret") ? { k: "vous", n: 1 } : y;
      if (x.k !== "decret" && x.k !== "colonel") await j.dire(j.une(`lot_${x.k}` as Occasion), "joie", "montre");
      await this.paie(p, x);
    }
    j.joie = [0.4, 0.4];
  }
  /** Puffs need time, water needs none. */
  private sobre(p: Partie) {
    return p.mode === "eau" || (p.mode === "nuage" && Date.now() - p.taffe < 4.5 * 60e3);
  }
  /** The wheel, or the machine; then whatever it said. */
  private async hasard(p: Partie, bras: boolean) {
    const { j } = this, r: Regles = { mode: p.mode, sansGage: j.sansGage, sobre: this.sobre(p) && !j.sansGage, double: !!double(p.mises[p.n], p.mode), mino: p.farces.filter((f) => f === "mino").length < 3, colonel: p.mode === "nuage" && p.ordre[p.n] !== "colonel" };
    this.fond("fete");
    const tire = bras ? await machine(j, r) : { sort: await roue(j, r), trois: false }, { sort: s } = tire;
    this.fond("apero");
    const rien = s.k === "rien" && bras ? "machine_rien" : s.k === "marcel" && tire.trois ? "jackpot" : null;
    if (s.k !== "decret" && s.k !== "colonel") await j.dire(j.une(rien ?? (`lot_${s.k}` as Occasion)), s.k === "marcel" || s.k === "mino" ? "choc" : "joie", s.k === "marcel" ? "secoue" : "montre");
    j.scene.place = { x: 300, y: 812, k: 0.98 };
    await this.paie(p, s);
    j.joie = [0.4, 0.4];
  }
  private async paie(p: Partie, s: Sort) {
    const { j } = this;
    if (s.k === "marcel") return this.marcelBoit(p, s.n, 1);
    if (s.k === "vous") return this.boire(p, s.n);
    if (s.k === "tous") return await this.marcelBoit(p, s.n, 1), this.boire(p, s.n);
    if (s.k === "gage") return this.gage();
    if (s.k === "bisou") return bisou(j);
    if (s.k === "mino") return void p.farces.push("mino"), this.visite();
    if (s.k === "colonel") return void p.farces.push("colonel"), this.colonel(p);
    if (s.k === "double") {
      p.mises[p.n] = double(p.mises[p.n], p.mode) ?? p.mises[p.n];
      this.score();
      return this.garde();
    }
    j.tableau(null);
    if (s.k === "prout") {
      j.tous({ t: "mur", mot: "Concert privé" });
      this.fond(null);
      for (const k of shuffle(Object.keys(PETS) as Pet[]).slice(0, 3)) j.pete(k), await j.attendre(j.sono.longueur(`pet_${k}`) + 0.25);
      this.fond("apero");
    } else if (s.k === "decret") {
      const i = j.tire("decret", DECRETS);
      j.sono.jouer("carte");
      j.tableau((g, u) => carte(g, CX, 420, 880, 500, u, j.tons.frais, () => {
        write(g, "Décret", 0, -176, { size: 72, color: j.tons.nuit });
        write(g, DECRETS[i], 0, 44, { w: 780, size: 60, rows: 4, color: j.tons.nuit });
      }, -0.012));
      j.tous({ t: "mur", mot: "C’est la loi.", ok: "Compris" });
      let ok = false;
      j.ecoute = (_, m) => m.r === "ok" && (ok = true);
      await j.dire(`decret.${i}`, "fier", "montre");
      await j.jusqua(() => ok, 6);
      j.ecoute = null;
      j.tableau(null);
    }
  }
  /** A visit from the army. */
  private async colonel(p: Partie) {
    const { j } = this, { scene } = j, col = scene.colonel, { ici } = scene;
    j.tableau(null);
    this.fond("marche");
    scene.place = { x: 330, y: 822, k: 1 };
    j.tous({ t: "mur", mot: "Garde à vous !", non: "Passer" });
    j.marcel.humeur = "choc";
    j.marcel.regard = { x: 700, y: -200 };
    col.brule = p.farces.filter((f) => f === "colonel").length * 0.22;
    col.pose = "repos";
    Object.assign(ici, { x: 1790, to: 1010, y: 838, k: 0.98, vite: 330 });
    j.sono.jouer("clairon");
    await j.jusqua(() => ici.x <= ici.to + 2, 5);
    col.pose = "salut";
    this.fond(null);
    await j.dire(j.une("col_entre"));
    ici.to = 660, ici.vite = 420;
    scene.place = { x: 214, y: 822, k: 0.82 };
    await j.jusqua(() => ici.x <= ici.to + 2, 3);
    col.pose = "hanches";
    if (random() < 0.5 || (j.sansGage && this.sobre(p)) || p.farces.filter((f) => f === "colonel").length > 1 && random() < 0.4) await this.instruction(p);
    else await this.mission(p);
    j.tableau(null);
    col.pose = "salut";
    j.tous({ t: "mur", mot: "Rompez !", non: "Passer" });
    await j.dire(j.une("col_sort"));
    this.fond("marche");
    col.pose = "repos";
    Object.assign(ici, { to: 1900, vite: 520 });
    scene.place = { x: 300, y: 812, k: 0.98 };
    await j.jusqua(() => ici.x > 1620, 3);
    this.fond("apero");
    await j.dire(j.une("apres_colonel"), "doute", "secoue");
    ici.x = 1900;
    j.marcel.regard = { x: 400, y: -300 };
    j.marcel.humeur = "calme";
  }
  /** Botany, with a drill sergeant. */
  private async instruction(p: Partie) {
    const { j } = this, col = j.scene.colonel, i = j.tire("chanvre", CHANVRE), { dit, vrai } = CHANVRE[i], X = 1140;
    let got: [number, number] | null = null, de = 0;
    await j.dire(j.une("col_quiz"));
    col.pose = "pointe";
    j.sono.jouer("carte");
    j.tableau((g, u) => {
      carte(g, X, 312, 760, 372, u, "#4c6a2f", () => {
        chanvre(g, 300, 170, 190, 0.2, "rgba(255,255,255,.08)", "rgba(0,0,0,0)");
        write(g, "Instruction", 0, -136, { size: 46, color: "#ffc531" });
        write(g, dit, 0, 26, { w: 680, size: 58, rows: 4, color: "#fff6e2", shade: "rgba(0,0,0,.35)" });
      }, 0.01);
      if (!got) de = u;
      ["Vrai", "Faux"].forEach((mot, k) => {
        const x = X + (k ? 185 : -185), bon = vrai === !k, hot = !!got && bon;
        carte(g, x, 640, 330, 120, u - 0.3 - k * 0.1, hot ? j.tons.or : got ? "#3a4a28" : k ? "#8e1c2f" : "#2f7d4a", () => write(g, mot, 0, 4, { size: 68, color: hot ? j.tons.nuit : "#fff6e2" }), hot ? 0.03 * sin((u - de) * 9) : 0);
        if (got) DEUX.forEach((q) => got![q] === k && tete(g, j.nom(q), x + (q ? 128 : -128), 566, 42 * back((u - de) * 3), { t: j.scene.t, joie: bon ? 1 : -0.6 }));
      });
    });
    const parle = j.dire(`col_fait.${i}`).catch(() => 0), r = await choisir(j, dit, ["Vrai", "Faux"], 18, { oui: true });
    await parle;
    got = r;
    const ok = r.every((x) => x === (vrai ? 0 : 1));
    j.joie = r.map((x) => (x === (vrai ? 0 : 1) ? 1 : -0.7)) as [number, number];
    j.sono.jouer(ok ? "bon" : "faux");
    DEUX.forEach((q) => j.signe(q, r[q] === (vrai ? 0 : 1) ? "oui" : "non"));
    col.pose = ok ? "salut" : "crie";
    if (!ok) col.colere = 1;
    await j.dire(ok ? "col_juste.0" : j.une("col_faux"));
    col.pose = "hanches";
    await j.dire(`col_suite.${i}`);
    await j.attendre(0.4);
    if (ok) {
      col.pose = "pointe";
      await j.dire("col_juste.1");
      col.pose = "salut";
      await this.marcelBoit(p, 1, 1);
    } else if (!j.sansGage && (this.sobre(p) || random() < 0.35)) await this.gage();
    else await this.boire(p, 1);
  }
  /** Orders of the day: some with a puff, some with only one's dignity. */
  private async mission(p: Partie) {
    const { j } = this, col = j.scene.colonel, sobre = this.sobre(p);
    await j.dire(j.une("col_ordre"));
    col.pose = "crie";
    for (;;) {
      const i = j.tire("ordres", ORDRES, (x) => (j.sansGage ? !!x.taffes : !sobre || !x.taffes)), { dit, taffes } = ORDRES[i];
      let fait = false, autre = false;
      j.sono.jouer("sifflet", { vol: 0.4 });
      j.tableau((g, u) =>
        carte(g, 1140, 420, 760, 520, u, "#4c6a2f", () => {
          chanvre(g, -290, 230, 210, -0.2, "rgba(255,255,255,.08)", "rgba(0,0,0,0)");
          write(g, "Ordre du jour", 0, -196, { size: 58, color: "#ffc531" });
          write(g, dit, 0, 34, { w: 680, size: 58, rows: 5, color: "#fff6e2", shade: "rgba(0,0,0,.35)" });
        }, 0.012));
      j.tous({ t: "mur", mot: "À vos ordres !", ok: "Mission accomplie", non: "Une autre" });
      j.ecoute = (_, m) => {
        if (m.r === "ok") fait = true;
        else if (m.r === "passe") autre = true;
      };
      void j.dire(`col_mission.${i}`).then(() => (col.pose = "hanches"), () => 0);
      await j.jusqua(() => fait || autre, 240);
      j.sono.tais();
      j.ecoute = null;
      if (autre) continue;
      if (taffes && fait) {
        p.taffe = Date.now();
        p.nous = [p.nous[0] + taffes, p.nous[1] + taffes];
        this.score();
        this.garde();
      }
      break;
    }
    j.joie = [1, 1];
    col.pose = "salut";
    j.sono.jouer("applaudit", { vol: 0.5 });
    j.scene.fete(1010, 260, 50);
    await j.dire(j.une("col_oui"));
  }
  private async pet() {
    const { j } = this;
    j.tableau(null);
    this.fond(null);
    j.scene.place = { x: 780, y: 822, k: 1.12 };
    j.tous({ t: "mur", mot: "Un instant de poésie", non: "Passer" });
    j.marcel.humeur = "fier";
    await j.attendre(1.3);
    const k = pick(Object.keys(PETS) as Pet[]);
    j.pete(k);
    await j.attendre(j.sono.longueur(`pet_${k}`) + 0.5);
    await j.dire(j.une("pardon"), "doute");
    this.fond("apero");
  }
  private async telephone() {
    const { j } = this;
    j.tableau(null);
    this.fond(null);
    j.scene.place = { x: 780, y: 822, k: 1.12 };
    j.tous({ t: "mur", mot: "C’est pour Marcel", non: "Raccrocher" });
    j.marcel.humeur = "choc";
    j.sono.jouer("sonnerie");
    await j.attendre(2.3);
    j.marcel.fait("phone");
    await j.attendre(0.5);
    if (random() < 0.7) await dialogue(j);
    else await j.dire(j.une("telephone"), "tendre");
    j.tableau(null);
    j.marcel.raccroche();
    j.sono.jouer("pop", { rate: 0.6 });
    this.fond("apero");
  }
  /** An egg, where there was none. */
  private async poussin(p: Partie) {
    const { j } = this, { scene } = j, { la, mino } = scene, f = new Poussin();
    j.tableau(null);
    this.fond(null);
    scene.place = { x: 330, y: 822, k: 1 };
    j.tous({ t: "mur", mot: "Mais… qu’est-ce que c’est ?" });
    j.marcel.humeur = "choc";
    j.marcel.regard = { x: 700, y: 100 };
    j.sono.jouer("pose");
    void j.dire(j.une("oeuf"), "choc").catch(() => 0);
    f.espece = await nid(j);
    f.x = f.vers = 1010;
    f.k = 1.25;
    scene.fils = f;
    this.fond("velours");
    await couve(j, f);
    this.fond(null);
    await eclot(j, f);
    // His first visitor.
    if (f.espece === "flamant" || f.espece === "veau") {
      Object.assign(la, { x: 1800, to: 1330, y: 838, k: 0.92, vite: 520 });
      scene.minoFait = "pose";
      mino.regard = -0.8;
      mino.dos = false;
      for (let i = 0; i < 3; i++) j.sono.jouer("sabots", { apres: i * 0.4, pan: 0.7 - i * 0.15, rate: 0.85 });
      await j.jusqua(() => la.x <= la.to + 2, 3);
      await j.dire(f.espece === "veau" ? "mino_veau.0" : "mino_chauve.0", "choc");
      j.sono.jouer("roule", { vol: 0.4 });
      scene.minoFait = "content";
      await j.attendre(1);
      if (f.espece === "flamant") await j.dire(j.une("chauve"), "doute", "secoue");
      Object.assign(la, { to: 1900, vite: 560 });
    }
    await prenom(j, f);
    p.fils = f.nom;
    p.petit = { espece: f.espece, age: 0 };
    j.tableau(null);
    // He goes and stands by his father, and will not leave.
    j.scene.place = { x: 300, y: 812, k: 0.98 };
    void rentre(j, f).catch(() => 0);
    this.garde();
    await j.attendre(1.6);
    j.marcel.regard = { x: 400, y: -300 };
    this.fond("apero");
  }
  /** What children do: eat, cry, speak, and grow. */
  private async bebe(p: Partie) {
    const { j } = this, f = j.scene.fils, l = ["faim", "mot", "dodo", "betise"] as const, n = p.farces.filter((x) => x === "bebe").length - 1;
    if (!f) return;
    j.tableau(null);
    j.scene.place = { x: 250, y: 816, k: 0.9 };
    j.marcel.regard = { x: 700, y: 60 };
    // Fed first; what comes after depends on the evening.
    const quoi = n < 1 ? (random() < 0.6 ? "faim" : "mot") : l[(n + (p.petit?.age ?? 0)) % 4];
    this.fond(quoi === "faim" ? "fete" : quoi === "dodo" ? "velours" : null);
    const ok = quoi === "faim" ? await faim(j, f) : quoi === "dodo" ? await berce(j, f) : (await (quoi === "mot" ? parle : betise)(j, f), null);
    j.tableau(null);
    j.scene.sombre = 0;
    if (f.age < 3 && ok !== false) {
      f.age++;
      f.content = 1;
      p.petit = { espece: f.espece, age: f.age };
      j.scene.fete(f.x, 520, 50);
      j.sono.jouer("revele"), j.sono.jouer("piou", { apres: 0.4, rate: 1.1 - f.age * 0.14 });
      await j.dire(`grandit.${f.age - 1}`, "tendre", "montre");
    }
    void rentre(j, f).catch(() => 0);
    this.garde();
    j.marcel.regard = { x: 400, y: -300 };
    this.fond("apero");
    await j.attendre(0.8);
    if (ok !== null) await this.lots(p, [ok ? { k: "marcel", n: p.mode === "nuage" ? 1 : 3 } : { k: "vous", n: 1 }]);
  }
  /** Do not answer. */
  private async quoi(p: Partie) {
    const { j } = this;
    j.tableau(null);
    this.fond(null);
    j.scene.place = { x: 480, y: 822, k: 1.05 };
    j.tous({ t: "mur", mot: "Marcel a une nouvelle" });
    await j.attendre(0.6);
    await j.dire("quoi.0", "fier");
    const got = await choisir(j, "Vous répondez…", ["Quoi ?", "Hein ?", "Non merci"], 14), k = got.includes(0) ? 0 : got.includes(1) ? 1 : 2, mot = ["Quoicoubeh !", "Apagnan !", ""][k];
    if (k < 2) {
      j.sono.jouer("double");
      j.scene.fete(CX, 330, 70);
      j.tableau((g, u) => {
        g.save();
        g.translate(CX + 60, 400);
        g.rotate(-0.08 + 0.05 * sin(u * 12));
        write(g, mot, 0, 0, { size: 170 * back(u * 3), color: j.tons.or, shade: "rgba(0,0,0,.5)" });
        g.restore();
      });
      j.tous({ t: "mur", mot });
      j.joie = [-0.8, -0.8];
      if (j.scene.fils) j.scene.fils.content = 1;
      j.marcel.fait("rit");
      await j.dire(k ? "apagnan.0" : "quoicoubeh.0", "joie", "applaudit");
    } else {
      j.joie = [1, 1];
      j.tous({ t: "mur", mot: "Bien joué" });
      await j.dire("quoi_non.0", "doute");
      await this.marcelBoit(p, 1, 1);
    }
    j.tableau(null);
    this.fond("apero");
  }
  /** Two minutes of glory, in costume. */
  private async numero() {
    const { j } = this, n = NUMEROS[j.tire("numero", NUMEROS)], de = j.temps;
    this.fond(null);
    j.scene.place = { x: 800, y: 822, k: 1.1 };
    j.tableau((g) => (affiche(g, j, n, 860, j.temps - de), n.decor?.(g, j, 800, 822, j.temps - de)));
    j.tous({ t: "mur", mot: n.titre, non: "Passer" });
    await numero(j, n, (id, h, ge) => j.dire(id, h, ge));
    j.sono.jouer("applaudit", { vol: 0.6 });
    if (j.scene.fils) j.scene.fils.content = 1;
    await j.attendre(1.2);
    if (j.scene.la.to > 1700) j.scene.la.x = 1900;
    j.tableau(null);
    this.fond("apero");
  }
  /** He was not invited. */
  private async visite() {
    const { j } = this, { scene } = j, { la, mino } = scene;
    j.tableau(null);
    this.fond(null);
    scene.place = { x: 330, y: 822, k: 1 };
    j.tous({ t: "mur", mot: "Qui a ouvert la porte ?", non: "Passer" });
    j.marcel.humeur = "doute";
    j.marcel.regard = { x: 700, y: -300 };
    Object.assign(la, { x: 1800, to: 1010, y: 838, k: 0.98, vite: 360 });
    scene.minoFait = "pose";
    mino.regard = -0.7;
    mino.dos = false;
    for (let i = 0; i < 4; i++) j.sono.jouer("sabots", { apres: i * 0.55, pan: 0.7 - i * 0.2, rate: 0.8 });
    await j.jusqua(() => la.x <= la.to + 2, 4);
    await j.dire(j.une("mino_entre"), "choc");
    this.fond("danse");
    mino.tempo = TEMPO.danse!;
    scene.minoFait = "danse";
    scene.fete(1010, 260, 60);
    for (const [k, wait, dos] of [["trompette", 3.6, false], ["rafale", 2.6, true], ["bouquet", 3, true]] as const) {
      await j.attendre(wait);
      mino.dos = dos;
      j.marcel.humeur = dos ? "choc" : "joie";
      j.pete(k, "mino");
    }
    await j.attendre(2.6);
    mino.dos = false;
    this.fond("apero");
    j.sono.jouer("applaudit", { vol: 0.8 });
    scene.minoFait = "content";
    await j.dire(j.une("mino_sort"));
    Object.assign(la, { to: 1900, vite: 480 });
    for (let i = 0; i < 4; i++) j.sono.jouer("sabots", { apres: i * 0.45, pan: 0.2 + i * 0.2 });
    await j.attendre(1.7);
    await j.dire(j.une("apres_mino"), "doute");
    j.marcel.regard = { x: 400, y: -300 };
    j.marcel.humeur = "calme";
  }
  /** Something that goes through his head, which is not in good shape. */
  private async pensee() {
    const { j } = this, n = j.niveau;
    j.tableau(null);
    j.scene.place = { x: 780, y: 822, k: 1.12 };
    j.tous({ t: "mur", mot: "Marcel réfléchit", non: "Passer" });
    await j.attendre(0.7);
    if (j.mode === "verre") j.marcel.fait("hoquet"), j.sono.jouer("hoquet");
    // It shows, and he knows it.
    if (j.mode !== "eau" && n > 0.35 && random() < 0.5) {
      const id = j.une(j.mode === "nuage" ? "rouge" : "cravate");
      await j.dire(id === "cravate.0" && n < 0.75 ? "cravate.2" : id, "doute", "secoue");
    } else await j.dire(j.une(`${j.mode}_${n > 0.75 ? 3 : n > 0.42 ? 2 : 1}` as Occasion), n > 0.6 ? "doute" : "tendre");
    j.scene.place = { x: 300, y: 812, k: 0.98 };
    await j.attendre(0.5);
  }
  // --- The end ---------------------------------------------------------------------------------
  private async finale(p: Partie) {
    const { j } = this, enjeu = this.but(p), won = enjeu > 0 && p.marcel >= enjeu;
    j.montreTetes = true;
    j.scene.place = { x: 800, y: 822, k: 1.12 };
    j.tableau(null);
    j.tous({ t: "mur", mot: "C’est la fin…" });
    this.fond(null);
    j.sono.jouer("roule");
    await j.attendre(1.6);
    if (won) {
      this.fond("velours");
      await j.dire(`fin_${j.mode}.0`, "doute");
      j.marcel.fait("tombe");
      await j.attendre(0.7);
      j.sono.jouer("boum", { vol: 0.6 });
      j.scene.secousse = 1;
      j.sono.jouer("gagne", { apres: 0.5 });
      j.sono.jouer("applaudit", { apres: 0.7 });
      for (let i = 0; i < 4; i++) j.scene.fete(420 + i * 260, 220, 60), await j.attendre(0.5);
      await j.attendre(1.5);
    } else if (enjeu) {
      this.fond("apero");
      await j.dire(j.sansGage ? j.une("fin_sec") : `fin_${j.mode}.1`, "fier", "applaudit");
      j.scene.place = { x: 300, y: 812, k: 0.98 };
      await this.gage(true);
    }
    // Nobody is crowned at the end of the world, and nobody owes a dare.
    if (p.duels[0] + p.duels[1] || (!enjeu && !p.ailleurs)) await this.sacre(p, !enjeu);
    // --- What is left of it.
    const best = new Map<keyof typeof PRIX, number>();
    for (const [r, note] of p.notes) best.set(RECOMPENSE[r], max(best.get(RECOMPENSE[r]) ?? 0, note));
    let prix = [...best].filter(([, n]) => n > 0.6).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
    if (!prix.length) prix = ["courage"];
    // Asleep where he fell, unless there was somebody to crown.
    j.scene.place = won && !(p.duels[0] + p.duels[1]) ? { x: 455, y: 842, k: 0.72 } : { x: 260, y: 820, k: 0.9 };
    this.fond("velours");
    j.montreTetes = false;
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 900;
    const page = c.getContext("2d")!;
    let shown = 0;
    // Painted once per prize: the wall then only has to hang it.
    peinsAffiche(page, j, p, prix, shown);
    j.tableau((g, u) => {
      const k = back(u * 1.6);
      g.save();
      g.translate(1060, 420);
      g.rotate(0.02 + (1 - k) * 0.4);
      g.scale(k * 0.81, k * 0.81);
      g.fillStyle = "rgba(0,0,0,.4)";
      g.fillRect(-590, -436, 1200, 900);
      g.drawImage(c, -600, -450);
      g.restore();
    });
    j.sono.jouer("papier");
    j.tous({ t: "mur", mot: "Votre nuit", non: "Passer" });
    if (!won) await j.dire(j.une("bilan"), "fier", "montre");
    for (const k of prix) {
      peinsAffiche(page, j, p, prix, ++shown);
      j.sono.jouer("bon", { rate: 0.9 + shown * 0.1 });
      await j.dire(`prix.${k}`, "tendre");
      await j.attendre(0.4);
    }
    await j.dire(j.une("adieu"), "tendre");
    await this.rideau(c.toDataURL("image/jpeg", 0.82));
  }
  private async rideau(image: string, suite = false) {
    const { j } = this;
    this.affiche = image;
    this.oublie();
    let again = false;
    j.tous({ t: "fin", image: true, suite });
    DEUX.forEach((i) => j.image(i, this.affiche));
    j.ecoute = (_, r) => r.r === "ok" && (again = true);
    await j.jusqua(() => again);
    j.ecoute = null;
    this.affiche = "";
  }
}
/** All there is, shelf by shelf; and how often each has been played. */
function rayons(mode: Mode, joues: Partial<Record<Ronde, number>>): Jeux {
  const l = SOIREES[mode], tout = [...new Set([...l.debut, ...l.suite])], range = (r: Ronde[], q: 0 | 1 | 3): Jeux => r.map((x) => [x, MANCHES[x].titre, q, SENS[x] === "camera" ? "c" : SENS[x] === "micro" ? "m" : "", joues[x] ?? 0]), peu = (id: string, t: string): Jeux[number] => [id, t, 2, "", 0];
  return [...range(tout.filter((r) => !FROUSSES.includes(r)), 0), ...range(DUELS.filter((r) => !FROUSSES.includes(r)), 1), ...(Object.keys(IMPREVUS) as Imprevu[]).filter((k) => mode === "nuage" || k !== "colonel").map((k) => peu(`i:${k}`, IMPREVUS[k])), peu("i:version", "Les versions inédites"), peu("i:tordu", "Les règles tordues"), ...(Object.keys(GAGS) as Gag[]).map((k) => peu(`g:${k}`, GAGS[k])), ...range(FROUSSES, 3)];
}
/** Slips the duels in, as far from each other as they can be, and never first. */
function mele(ordre: Ronde[], duels: Ronde[]): Ronde[] {
  if (!duels.length) return ordre;
  const n = ordre.length + duels.length, pas = (n - 1) / duels.length, de = random() * (pas - 1), ou = duels.map((_, i) => 1 + Math.floor(de + i * pas)), out: Ronde[] = [];
  const reste = [...ordre], d = [...duels];
  for (let i = 0; i < n; i++) out.push((ou.includes(i) ? d.shift() : reste.shift()) ?? reste.shift() ?? d.shift()!);
  return out;
}
/** Never two rounds with a pen, nor two lying down, nor two on your feet, one after the other. */
function espace(ordre: Ronde[]): Ronde[] {
  const kind: Partial<Record<Ronde, string>> = { episode: "vote", dessin: "trait", monstre: "trait", telepathie: "vote", nous: "vote", flan: "vote", louche: "vote", mot: "doux", souffle: "doux", bombe: "roles", labyrinthe: "roles", regard: "tete", gobe: "tete", signes: "tete", sourire: "tete", louvre: "voix", chante: "voix", question: "parle", detecteur: "parle", rire: "ventre", zapping: "ventre", clown: "ventre", memory: "oreille", envers: "oreille", bruiteur: "oreille", soleil: "debout", shaker: "debout", plateau: "debout", statues: "corps", limbo: "corps", jacques: "corps", smack: "voix", verlan: "voix", ardoise: "trait" };
  const out = [...ordre];
  for (let i = 1; i < out.length; i++) {
    if (!kind[out[i]] || kind[out[i]] !== kind[out[i - 1]]) continue;
    const k = out.findIndex((r, n) => n > i && kind[r] !== kind[out[i - 1]]);
    if (k > 0) [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
}
/** The poster of the night: kept on the wall a moment, and on two telephones. */
function peinsAffiche(g: G, j: Jeu, p: Partie, prix: (keyof typeof PRIX)[], shown: number) {
  const { tons } = j, W = 1200, H = 900;
  g.fillStyle = tons.fond;
  g.fillRect(0, 0, W, H);
  g.save();
  g.translate(W / 2, 250);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)";
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 1200, (i * PI) / 12, ((i + 1) * PI) / 12);
    g.fill();
  }
  g.restore();
  g.strokeStyle = tons.or;
  g.lineWidth = 8;
  g.strokeRect(20, 20, W - 40, H - 40);
  write(g, "Furamingo", W / 2, 96, { size: 92, color: tons.or, shade: "rgba(0,0,0,.4)" });
  const date = new Date(Date.now() - 6 * 3600e3).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  write(g, date, W / 2, 166, { size: 30, family: TEXTE, weight: 600, color: tons.texte });
  DEUX.forEach((i) => tete(g, j.nom(i), W / 2 + (i ? 84 : -84), 290, 88, { t: 3.3, joie: 1 }));
  if (p.fils) write(g, `Et ${p.fils}, ${{ flamant: "chauve", dragon: "qui a brûlé le rideau", veau: "qui a les yeux d’Astérion", canard: "qui signe des autographes", disco: "qui brille", crevette: "qu’on ne mangera pas", fantome: "qui traverse les murs" }[p.petit?.espece ?? "flamant"]}.`, W - 210, 240, { w: 280, size: 34, rows: 3, color: tons.or });
  write(g, `Marcel : ${p.marcel} ${unite(p.mode, p.marcel)}${p.mode === "eau" ? " d’eau" : `   ·   Vous : ${p.nous[0]} et ${p.nous[1]}`}`, W / 2, 410, { size: 34, color: tons.texte });
  if (p.duels[0] + p.duels[1]) DEUX.forEach((i) => write(g, String(p.duels[i]), W / 2 + (i ? 232 : -232), 294, { size: 92, color: p.duels[i] >= p.duels[1 - i] ? tons.or : tons.texte }));
  prix.slice(0, shown).forEach((k, i) => {
    const x = W / 2 + (i - (prix.length - 1) / 2) * 350, y = 482;
    g.fillStyle = [tons.vif, tons.frais, tons.or][i % 3];
    box(g, x - 162, y - 34, 324, 68, 34);
    g.fill();
    write(g, PRIX[k].titre, x, y + 2, { w: 290, size: 36, rows: 1, color: tons.nuit });
  });
  // Drawings first, then the sweetest words.
  const art = p.souvenirs.filter((s) => s.haut || s.tout || s.photo), words = p.souvenirs.filter((s) => !s.haut && !s.tout && !s.photo), wall = [...art.filter((s) => s.photo).slice(-2), ...art.filter((s) => s.haut).slice(-1), ...art.filter((s) => s.tout).slice(-4)].slice(0, words.length ? 3 : 4);
  const slots = wall.length + min(2, words.length);
  wall.forEach((s, i) => {
    const w = 236, x = W / 2 + (i - (slots - 1) / 2) * 268, y = 690, turn = [-0.05, 0.04, -0.03, 0.05][i % 4];
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.fillStyle = "rgba(0,0,0,.35)";
    g.fillRect(-w / 2 + 5, -148, w, 296);
    g.fillStyle = "#fffaf0";
    g.fillRect(-w / 2, -156, w, 296);
    if (s.photo) {
      const ww = w - 24;
      g.drawImage(s.photo, 0, 0, L, HT * 0.74, -ww / 2, -146, ww, (ww * HT * 0.74) / L);
    } else if (s.tout) traits(g, s.tout, -w / 2 + 12, -120, w - 24, ((w - 24) * 3) / 4);
    else {
      const ww = 176, h = 110;
      traits(g, s.haut!, -ww / 2, -146, ww, h);
      traits(g, s.bas!, -ww / 2, -36, ww, h);
    }
    write(g, s.mot, 0, s.photo ? 103 : 110, { w: w - 20, size: s.photo ? 23 : 25, rows: 2, color: "#2b1230" });
    g.restore();
  });
  words.slice(-2).forEach((s, i) => {
    const x = W / 2 + (wall.length + i - (slots - 1) / 2) * 268;
    g.save();
    g.translate(x, 690);
    g.rotate(i ? -0.04 : 0.045);
    g.fillStyle = tons.vif;
    box(g, -122, -140, 244, 270, 14);
    g.fill();
    write(g, `« ${s.mot} »`, 0, -5, { w: 210, size: 36, rows: 6, color: "#fff6e2" });
    g.restore();
  });
  if (!slots) write(g, "Rien à encadrer. Tout à raconter.", W / 2, 690, { size: 50, color: tons.texte });
}
