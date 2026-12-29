// The evening round the table: who sits where, who plays for the absent, what each telephone is told, who drinks.
// The wall owns this and checks everything; a telephone only asks. No drawing here: the wall lends a `Scene`, the tests lend an empty one.
import { reflechit } from "./flair.ts";
import { joue, partie, possibles, pour, type Action, type Etat, type Fait, type Hasard, type Pour } from "./regles.ts";

export type Boire = "verre" | "nuage" | "rien";
export const NOM_MAX = 12, MIN = 3, MAX = 6, /** Seconds an absent player is waited for, when it is their turn. */ GRACE = 20;
export interface Joueur { /** The telephone itself. */ qui: string; /** Its letter on the relay tonight; null: gone. */ lettre: string | null; nom: string; /** Which of the six; -1: still choosing. */ s: number }
/** A seat in a game that has begun. `j`: whose; -1: the house plays it. */
export interface Place { j: number; bu: number }
export interface Gorgees { /** Seats. */ q: number[]; n: number; pourquoi: string }
/** What a telephone may ask. */
export type Demande =
  | { a: "moi"; qui: string } | { a: "nom"; nom: string } | { a: "perso"; s: number } | { a: "places"; n: number } | { a: "flair"; k: number } | { a: "boire"; m: Boire }
  | { a: "commence" } | { a: "jeu"; x: Action } | { a: "note"; c: string; v: number } | { a: "donne"; q: number } | { a: "son" } | { a: "passe" }
  | /** Still there? Answered with what it should be seeing. */ { a: "la" } | { a: "rejoue" } | { a: "salon" } | { a: "soiree" } | { a: "sors" };
export interface VueTel {
  e: "salon" | "jeu" | "plein"; toi: number; hote: boolean; muet: boolean; boire: Boire;
  gens: { nom: string; s: number; la: boolean; maison: boolean; hote: boolean; bu: number }[];
  places: number; flair: number; /** Why it cannot begin yet. */ manque: string;
  p: Pour | null; /** The wall is telling something: the telephone waits, its cards and its notes stay open. */ regarde: boolean;
  /** Something to hand out. */ don: number; /** Somebody has gone, and the table waits for them. */ attend: { nom: string; reste: number } | null;
  bois: { n: number; pourquoi: string; k: number } | null; /** There is an evening to go back to. */ soiree: boolean;
}
export type Dit = { v: VueTel } | { regarde: true } | { non: string } | { va: "soiree" };
/** What the wall does with what happens. Every promise ends when it has been seen. */
export interface Scene { salon(t: Table): void; debut(t: Table): Promise<void>; montre(faits: Fait[], t: Table): Promise<void>; bois(g: Gorgees[], t: Table): void; attend(t: Table): void; son(muet: boolean): void; soiree(): void; passe(): void }
export interface Outils { dit(lettre: string, d: Dit): void; scene: Scene; attends(ms: number): Promise<void>; garde?(texte: string | null): void; hasard?: Hasard; maintenant?: () => number; /** Came from the evening. */ soiree?: boolean }

const propre = (t: unknown) => String(t ?? "").replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e]/g, "").replace(/\s+/g, " ").trim().slice(0, NOM_MAX).trim();
/** After three rounds of the table everything counts twice, after six three times. */
export const fois = (e: Etat) => (e.tour > 6 * e.sieges.length ? 3 : e.tour > 3 * e.sieges.length ? 2 : 1);
/** A picture that fails must never stop a game. */
const rate = (e: unknown) => console.warn("scène", e);
export class Table {
  joueurs: Joueur[] = []; places = 4; /** 0: the house daydreams; 1: it takes notes. */ flair = 0; boire: Boire = "rien"; muet = false;
  etat: Etat | null = null; sieges: Place[] = [];
  /** Something is being shown: nobody may act. */ occupe = false;
  /** Seat and how much it still has to give. */ don: { q: number; n: number } | null = null;
  private bois = new Map<number, { n: number; pourquoi: string; k: number }>(); private k = 0;
  private o: Outils; private r: Hasard; private tour = 0; /** When the one we wait for went away. */ private depuis = 0; private bouge = 0;
  constructor(o: Outils) { (this.o = o), (this.r = o.hasard ?? Math.random); }
  private get t() { return (this.o.maintenant ?? Date.now)(); }
  // --- Who is here --------------------------------------------------------------------------------
  get hote() { const i = this.joueurs.findIndex((j) => j.lettre && j.nom); return i < 0 ? this.joueurs.findIndex((j) => j.lettre) : i; }
  la = (j: number) => !!this.joueurs[j]?.lettre;
  private de = (lettre: string) => this.joueurs.findIndex((j) => j.lettre === lettre);
  /** The seat of a player, in the game being played. */
  siege = (j: number) => this.sieges.findIndex((p) => p.j === j);
  nomDe(q: number) { const p = this.sieges[q]; return p.j < 0 ? "" : this.joueurs[p.j].nom; }
  part(lettre: string) {
    const i = this.de(lettre); if (i < 0) return;
    this.joueurs[i].lettre = null;
    // Before the game a chair that is empty is free again, once the phone has had time to wake up.
    if (!this.etat) void this.o.attends(15000).then(() => { const j = this.joueurs[i]; if (!this.etat && j && !j.lettre) (this.joueurs = this.joueurs.filter((x) => x !== j)), this.dis(), this.o.scene.salon(this); });
    this.dis(), this.etat ? this.o.scene.attend(this) : this.o.scene.salon(this), this.suite();
  }
  /** The thread to the relay is cut: nobody is there. */
  personne() { this.joueurs.forEach((j) => (j.lettre = null)); }
  private non = (lettre: string, non: string) => this.o.dit(lettre, { non });
  // --- What they ask ------------------------------------------------------------------------------
  recoit(lettre: string, texte: string) {
    let d: Demande; try { d = JSON.parse(texte); } catch { return; }
    if (!d || typeof d !== "object") return;
    if (d.a === "moi") return this.arrive(lettre, String(d.qui ?? "").slice(0, 24));
    const i = this.de(lettre); if (i < 0) return this.o.dit(lettre, { v: this.vue(-1) });
    if (d.a === "la") return this.o.dit(lettre, { v: this.vue(i) });
    const j = this.joueurs[i], hote = i === this.hote;
    switch (d.a) {
      case "nom": { const n = propre(d.nom); if (!n) return this.non(lettre, "Il faut un nom"); if (this.joueurs.some((x, k) => k !== i && x.nom.toLowerCase() === n.toLowerCase())) return this.non(lettre, "Quelqu’un s’appelle déjà comme ça"); j.nom = n; break; }
      case "perso": if (this.etat) return; if (d.s !== -1 && (!Number.isInteger(d.s) || d.s < 0 || d.s > 5)) return; if (this.joueurs.some((x, k) => k !== i && x.s === d.s && d.s >= 0)) return this.non(lettre, "Déjà pris"), this.dis(); j.s = d.s; break;
      case "places": if (!hote || this.etat || !Number.isInteger(d.n)) return; this.places = Math.max(MIN, Math.min(MAX, d.n)); break;
      case "flair": if (!hote || this.etat) return; this.flair = d.k ? 1 : 0; break;
      case "boire": if (!hote || !["verre", "nuage", "rien"].includes(d.m)) return; this.boire = d.m; break;
      case "son": (this.muet = !this.muet), this.o.scene.son(this.muet); break;
      case "passe": return void (hote && this.o.scene.passe());
      case "sors": if (this.etat) return; this.joueurs.splice(i, 1), this.o.dit(lettre, { v: this.vue(-1) }); break;
      case "commence": if (!hote || this.etat) return; if (this.manque()) return this.non(lettre, this.manque()); return void this.commence();
      case "jeu": return void this.agit(this.siege(i), d.x, lettre);
      case "note": { const s = this.etat?.sieges[this.siege(i)]; if (!s || !/^([sa][0-5]|p[0-8])$/.test(d.c)) return; if (d.v > 0 && d.v < 4) s.notes[d.c] = Math.floor(d.v); else delete s.notes[d.c]; return this.garde(); }
      case "donne": { const q = this.siege(i); if (this.don?.q !== q || q < 0 || !this.sieges[d.q] || d.q === q) return; const n = this.don.n; (this.don = null), this.verse([{ q: [d.q], n, pourquoi: `de la part de ${j.nom}` }]); break; }
      case "rejoue": if (!hote || !this.etat?.fini) return; return void this.commence();
      case "salon": if (!hote || !this.etat) return; this.ferme(); break;
      case "soiree": if (!hote || !this.o.soiree || (this.etat && !this.etat.fini)) return; this.joueurs.forEach((x) => x.lettre && this.o.dit(x.lettre, { va: "soiree" })); return this.garde(null), this.o.scene.soiree();
      default: return;
    }
    this.garde(), this.dis(), this.etat || this.o.scene.salon(this);
  }
  /** Back to choosing. The one place where a game is thrown away. */
  ferme() { this.tour++, (this.etat = null), (this.sieges = []), (this.occupe = false), (this.don = null), this.bois.clear(), (this.joueurs = this.joueurs.filter((j) => j.lettre)), this.o.scene.salon(this); }
  private arrive(lettre: string, qui: string) {
    if (qui.length < 6) return;
    // One letter, one telephone: whoever had it before has gone.
    this.joueurs.forEach((x) => x.lettre === lettre && x.qui !== qui && (x.lettre = null));
    let j = this.joueurs.find((x) => x.qui === qui);
    if (!j) {
      if (this.etat || this.joueurs.length >= MAX) return this.o.dit(lettre, { v: this.vue(-1) });
      this.joueurs.push((j = { qui, lettre, nom: "", s: -1 })), (this.places = Math.max(this.places, this.joueurs.length));
    }
    (j.lettre = lettre), this.garde(), this.dis(), this.etat ? this.o.scene.attend(this) : this.o.scene.salon(this), this.suite();
  }
  manque() { const l = this.joueurs.filter((j) => j.lettre); return !l.length ? "Personne n’est là" : l.some((j) => !j.nom) ? "Quelqu’un n’a pas dit son nom" : l.some((j) => j.s < 0) ? "Quelqu’un n’a pas choisi son personnage" : ""; }
  // --- What they are told -------------------------------------------------------------------------
  vue(i: number): VueTel {
    const e = this.etat, q = this.siege(i), h = this.hote, g = (j: number) => ({ nom: this.joueurs[j].nom, s: this.joueurs[j].s, la: this.la(j), maison: false, hote: j === h, bu: 0 }), t = this.attendu();
    return {
      e: i < 0 || (e && q < 0) ? "plein" : e ? "jeu" : "salon", toi: e ? q : i, hote: i >= 0 && i === h, muet: this.muet, boire: this.boire, places: Math.max(this.places, this.joueurs.length), flair: this.flair, manque: e ? "" : this.manque(),
      gens: e ? this.sieges.map((p, k) => (p.j < 0 ? { nom: "", s: e.sieges[k].s, la: true, maison: true, hote: false, bu: 0 } : { ...g(p.j), s: e.sieges[k].s, bu: p.bu })) : this.joueurs.map((_, j) => g(j)),
      p: e && q >= 0 ? pour(e, q) : null, regarde: this.occupe, don: this.don && this.don.q === q && q >= 0 ? this.don.n : 0, bois: this.bois.get(q) ?? null, soiree: !!this.o.soiree,
      attend: t >= 0 && !this.libre(t) && !this.la(this.sieges[t].j) ? { nom: this.nomDe(t), reste: this.reste() } : null,
    };
  }
  dis() { this.joueurs.forEach((j, i) => j.lettre && this.o.dit(j.lettre, { v: this.vue(i) })); }
  // --- The game -----------------------------------------------------------------------------------
  async commence() {
    const tous = this.joueurs.filter((j) => j.lettre && j.s >= 0); if (!tous.length) return;
    this.joueurs = tous;
    // The players sit anywhere; the house takes the chairs that are left, with whoever nobody chose.
    const libres = [0, 1, 2, 3, 4, 5].filter((s) => !tous.some((j) => j.s === s)).sort(() => this.r() - 0.5), n = Math.max(MIN, this.places, tous.length), qui = [...tous.map((j, i) => [j.s, i]), ...libres.slice(0, n - tous.length).map((s) => [s, -1])].sort((a, b) => a[0] - b[0]);
    this.tour++, (this.etat = partie(qui.map(([s]) => s), this.r)), (this.sieges = qui.map(([, j]) => ({ j, bu: 0 }))), (this.don = null), this.bois.clear(), (this.occupe = true), this.garde(), this.dis();
    const t = this.tour; await this.o.scene.debut(this).catch(rate); if (t !== this.tour) return;
    (this.occupe = false), this.dis(), this.suite();
  }
  /** Seat whose move it is; -1: nobody's. */
  attendu() { const e = this.etat; return !e || e.fini ? -1 : e.phase === "refute" ? e.cherche : e.q; }
  /** The house plays this seat. */
  private libre = (q: number) => this.sieges[q].j < 0;
  private reste() { return Math.max(0, Math.ceil(GRACE - (this.t - this.depuis) / 1000)); }
  private async agit(q: number, x: Action, lettre?: string) {
    const e = this.etat; if (!e || q < 0 || !x || typeof x !== "object") return;
    if (this.occupe) return lettre && this.non(lettre, "Un instant");
    const r = joue(e, q, x, this.r); if (!r.ok) return lettre && (this.non(lettre, r.non), this.o.dit(lettre, { v: this.vue(this.sieges[q].j) }));
    (this.occupe = true), this.bouge++, (this.depuis = 0), this.garde();
    // Something went by that is not worth stopping for: the next question comes at once.
    if (r.faits.length) this.joueurs.forEach((j) => j.lettre && this.o.dit(j.lettre, { regarde: true }));
    const t = this.tour; if (r.faits.length) await this.o.scene.montre(r.faits, this).catch(rate); if (t !== this.tour) return;
    this.compte(q, r.faits, e), (this.occupe = false), this.garde(), this.dis(), this.suite();
  }
  /** What must happen next, when it is not for somebody who is here to say. */
  suite() {
    const q = this.attendu(), e = this.etat; if (!e || q < 0 || this.occupe) return;
    // Nobody left in the room: the house does not finish the evening alone.
    if (!this.joueurs.some((j) => j.lettre)) return this.o.scene.attend(this);
    const n = ++this.bouge, t = this.tour, bon = () => n === this.bouge && t === this.tour && !this.occupe && this.attendu() === q, apres = (ms: number, f: () => void) => void this.o.attends(ms).then(() => bon() && f());
    // Nothing to show: no need to ask.
    if (e.phase === "refute" && !possibles(e, q).length) return apres(250, () => this.agit(q, { a: "rien" }));
    const pense = () => { const x = reflechit(pour(e, q), this.r, this.flair ? 0.08 : 0.45); x && this.agit(q, x); };
    if (this.libre(q)) return apres(e.phase === "vue" ? 300 : e.phase === "refute" ? 1300 : e.phase === "fin" ? 500 : 1000, pense);
    if (this.la(this.sieges[q].j)) return void (this.depuis = 0);
    // Somebody we were waiting for has gone: a moment for them to come back, then the house holds their hand.
    if (!this.depuis) this.depuis = this.t;
    this.o.scene.attend(this), this.dis(), apres(Math.max(500, this.depuis + GRACE * 1000 - this.t), pense);
  }
  // --- What is drunk ------------------------------------------------------------------------------
  private compte(q: number, faits: Fait[], e: Etat) {
    if (this.boire === "rien") return;
    const k = fois(e), tous = e.sieges.map((_, i) => i), l: Gorgees[] = [];
    for (const f of faits) {
      if (f.f === "des" && f.d[0] === f.d[1] && this.sieges[q].j >= 0) this.don = { q, n: 2 * k };
      else if (f.f === "suppose") { const s = e.sieges.findIndex((x) => x.s === f.h[0]); if (s >= 0 && s !== q) l.push({ q: [s], n: k, pourquoi: "on vous soupçonne" }); }
      else if (f.f === "montre") l.push({ q: [f.a], n: k, pourquoi: "votre hypothèse ne tient pas" });
      else if (f.f === "personne") l.push({ q: tous.filter((s) => s !== e.q), n: 2 * k, pourquoi: "personne n’a rien pu répondre" });
      else if (f.f === "accuse" && !f.juste) l.push({ q: [f.q], n: 5 * k, pourquoi: "ce n’était pas ça" });
      else if (f.f === "fin" && f.gagnant >= 0) l.push({ q: tous.filter((s) => s !== f.gagnant), n: 3 * k, pourquoi: "l’affaire s’est résolue sans vous" });
      else if (f.f === "tour" && this.don && this.don.q !== e.q) this.don = null;
    }
    this.verse(l);
  }
  private verse(l: Gorgees[]) {
    const vrais = l.map((g) => ({ ...g, q: g.q.filter((q) => this.sieges[q].j >= 0) })).filter((g) => g.q.length); if (!vrais.length) return;
    for (const g of vrais) for (const q of g.q) (this.sieges[q].bu += g.n), this.bois.set(q, { n: g.n, pourquoi: g.pourquoi, k: ++this.k });
    this.o.scene.bois(vrais, this);
  }
  // --- A page that is reloaded --------------------------------------------------------------------
  private garde(rien?: null) { this.o.garde?.(rien === null ? null : JSON.stringify({ v: 1, le: (this.o.maintenant ?? Date.now)(), joueurs: this.joueurs.map((j) => ({ ...j, lettre: null })), places: this.places, flair: this.flair, boire: this.boire, muet: this.muet, etat: this.etat, sieges: this.sieges })); }
  /** Takes up where the page stopped. False: there was nothing, or nothing one could use. */
  reprend(texte: string | null, neuve = false): boolean {
    try {
      const d = JSON.parse(texte ?? ""); if (d?.v !== 1 || !Array.isArray(d.joueurs)) return false;
      // Over, and one comes in again; or left there days ago: that one is forgotten.
      if (neuve && (!d.etat || d.etat.fini || this.t - (d.le ?? 0) > 432e5)) return false;
      (this.joueurs = d.joueurs), (this.places = d.places), (this.flair = d.flair), (this.boire = d.boire), (this.muet = !!d.muet), (this.etat = d.etat ?? null), (this.sieges = d.sieges ?? []);
      // Whoever does not come back to the drawing room leaves their chair.
      if (!this.etat) void this.o.attends(15000).then(() => { if (!this.etat && this.joueurs.some((j) => !j.lettre)) (this.joueurs = this.joueurs.filter((j) => j.lettre)), this.dis(), this.o.scene.salon(this); });
      return !!this.etat;
    } catch { return false; }
  }
}
