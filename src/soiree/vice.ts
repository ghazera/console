// A house for sale, and who never left it: what gives them away, how each of them hunts, what they want back. Not one drawing in here.
import { guide, longe, type Pouce } from "./marche.ts";
import { battant, bouge, CACHETTES, dresse, grille, inonde, MAISONS, milieu, PAS, pente, PORTE_BAS, salleDe, TAILLES, tirage, voisines, voit, type Grille, type Maison, type Meuble, type Plan, type Point, type Porte } from "./vice-plan.ts";
export const SIGNES = ["froid", "champ", "traces", "voix", "ecrit", "image"] as const;
export type Signe = (typeof SIGNES)[number];
export const ESPECES = ["veilleuse", "locataire", "noyee", "aveugle", "plafond", "visiteur", "couturiere", "semblable"] as const;
export type Espece = (typeof ESPECES)[number];
export const RELIQUES = ["bougie", "clef", "coquille", "cloche", "miroir", "clou", "ciseaux", "boutons"] as const;
export type Relique = (typeof RELIQUES)[number];
/** What it goes by. `vit`: metres a second, when it hunts; `dure`: seconds. */
export interface Fiche { signes: [Signe, Signe, Signe]; veut: Relique; vit: number; dure: number; /** A wardrobe hides one from it. */ cache: boolean }
export const FICHES: Record<Espece, Fiche> = {
  veilleuse: { signes: ["froid", "traces", "ecrit"], veut: "bougie", vit: 3.1, dure: 30, cache: true },
  locataire: { signes: ["champ", "voix", "image"], veut: "clef", vit: 2.05, dure: 32, cache: true },
  noyee: { signes: ["froid", "voix", "traces"], veut: "coquille", vit: 2.25, dure: 30, cache: true },
  aveugle: { signes: ["champ", "traces", "voix"], veut: "cloche", vit: 2.35, dure: 34, cache: true },
  plafond: { signes: ["froid", "champ", "image"], veut: "miroir", vit: 2.3, dure: 30, cache: true },
  visiteur: { signes: ["champ", "traces", "ecrit"], veut: "clou", vit: 2.45, dure: 30, cache: true },
  couturiere: { signes: ["voix", "ecrit", "image"], veut: "ciseaux", vit: 0.98, dure: 24, cache: false },
  semblable: { signes: ["froid", "traces", "image"], veut: "boutons", vit: 2.1, dure: 32, cache: true },
};
/** Who is left, once the van has ticked and crossed: +1 seen, -1 not. */
export const restent = (n: Partial<Record<Signe, number>>): Espece[] => ESPECES.filter((e) => SIGNES.every((s) => (n[s] === 1 ? FICHES[e].signes.includes(s) : n[s] === -1 ? !FICHES[e].signes.includes(s) : true)));
export const OUTILS = ["lampe", "froid", "champ", "traces", "image", "voix", "ecrit", "sel"] as const;
export type Outil = (typeof OUTILS)[number];
/** Four people who lived there. What one finds inside says one thing at a time, and it takes all three. */
export interface Occupant { nom: string; prenom: string; f: boolean; metier: number; annee: number; mort: number }
export type Preuve = "lettre" | "outil" | "date";
export const PREUVES: readonly Preuve[] = ["lettre", "outil", "date"];
export interface Chose { k: "preuve" | "relique"; q: Preuve | Relique; x: number; z: number; y: number; salle: number; pris: boolean }
const FEMMES = ["Odile", "Rose", "Agathe", "Berthe", "Ginette", "Solange", "Mauricette", "Hortense", "Yvonne", "Paulette", "Germaine", "Lucienne", "Denise", "Suzanne", "Raymonde", "Thérèse", "Colette", "Edmée", "Francine", "Josette", "Irène", "Noëlle", "Viviane", "Zoé"];
const HOMMES = ["Octave", "Roger", "André", "Bernard", "Gaston", "Sylvain", "Marcelin", "Henri", "Yves", "Paul", "Gérard", "Lucien", "Denis", "Simon", "Raymond", "Théodore", "Claude", "Émile", "Firmin", "Joseph", "Ismaël", "Norbert", "Victor", "Zéphyrin"];
const NOMS = ["Vasseur", "Lemoine", "Garnier", "Poulain", "Marchand", "Bertin", "Colas", "Delorme", "Fabre", "Hamelin", "Jourdan", "Kerbrat", "Lacaze", "Mercier", "Noiret", "Ozanne", "Pasquier", "Quentin", "Rouvière", "Sabatier", "Tessier", "Urbain", "Verdier", "Weber"];
export const METIERS = 8, MORTS = 10;
/** « Mar-chand », « O-zanne », « Yvonne » : as one says them, the last silent e staying with the rest. */
export const syllabes = (nom: string): string[] => {
  const V = /[aeiouyéèêëïô]/i, l: string[] = []; let de = 0, k = 0;
  while (k < nom.length) {
    while (k < nom.length && !V.test(nom[k])) k++; while (k < nom.length && V.test(nom[k])) k++; let c = k; while (c < nom.length && !V.test(nom[c])) c++;
    if (c >= nom.length || /^[^aeiouyéèêëïô]+es?$/i.test(nom.slice(k))) break; const n = c - k, x = nom.slice(k, c).toLowerCase(), a = n < 2 ? k : /(?:[bcdfgptv][lr]|[cpt]h|gn)$/.test(x) ? c - 2 : c - 1; l.push(nom.slice(de, a)), (de = k = a);
  }
  return l.push(nom.slice(de)), l;
};

export type Fait =
  | { k: "porte" | "claque" | "force" | "verrou"; p: number } | { k: "pas" | "pasElle" | "souffle" | "chute" | "racle" | "coups"; x: number; z: number; f?: number }
  | { k: "chasse" | "perdue" | "calme" | "pris" | "sauve" | "noir" | "fuite" | "dehors" | "voit" } | { k: "ampoule" | "tremble"; s: number } | { k: "silhouette"; x: number; z: number; a: number; d: number }
  | { k: "prend"; c: number } | { k: "ecrit" } | { k: "repond"; n: number } | { k: "rite"; n: number; ok: boolean } | { k: "refuse" } | { k: "sel"; p: number } | { k: "cache" | "sort"; o: number } | { k: "manif"; q: Manif; x: number; z: number };
export type Manif = "porte" | "lampe" | "plafond" | "objet" | "souffle" | "silhouette" | "tele" | "telephone" | "chaise" | "main" | "eau" | "phono" | "fourgon" | "rire";
export const MANIFS: readonly Manif[] = ["porte", "lampe", "plafond", "objet", "souffle", "silhouette", "tele", "telephone", "chaise", "main", "eau", "phono", "fourgon", "rire"];
export type Cible = { k: "porte"; p: number } | { k: "chose"; c: number } | { k: "armoire"; o: number } | { k: "cahier" } | { k: "decroche"; o: number } | { k: "delivre"; o: number } | { k: "rite" } | { k: "sortie" };
export interface Marche { avant: number; tour: number; /** Runs, as long as there is breath. */ court?: boolean }
const R = 0.24, ANGLE = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/** One looks along this. */
export const regard = (a: number): Point => ({ x: Math.sin(a), z: Math.cos(a) });

export class Visite {
  readonly plan: Plan; readonly g: Grille; readonly maison: Maison; readonly no: number; readonly graine: number;
  readonly espece: Espece; readonly fiche: Fiche; /** Where it lives. */ readonly chambre: number;
  readonly occupants: Occupant[]; readonly vrai: number; readonly choses: Chose[] = [];
  t = 0; nerfs = 0; phase: "visite" | "rite" | "fuite" | "fini" = "visite"; fin: "" | "ok" | "perdu" = "";
  moi = { x: 0, z: 0, a: 0, /** How fast, now. */ v: 0, pas: 0, souffle: 1, cache: -1, lampe: true, fait: 0 };
  outil: Outil = "lampe"; sel = 1; lum: boolean[]; grille2: boolean[]; eau = true;
  elle = { x: 0, z: 0, a: 0, la: false, chasse: false, fige: false, reste: 0, vue: 0, but: { x: 0, z: 0 }, attend: 0, force: 0, forceP: -1, entendu: 0 };
  cahier: { x: number; z: number; salle: number; de: number; ecrit: boolean; /** Read. */ lu: boolean } | null = null;
  /** Who is shut in a wardrobe, and for how much longer it will be quiet. */
  captif: { o: number; reste: number } | null = null; prises = 0;
  relique: Relique | null = null; preuves = new Set<Preuve>(); photos = 0;
  rite = { n: 0, coup: 0, bat: 0, rage: 0, tenu: false, juste: true, sien: true, dernier: 0 }; /** How far the dark has come, in squares, from its room. */ ombre = -8;
  faits: Fait[] = []; private rnd: ReturnType<typeof tirage>; private champ: Float32Array | null = null; private champT = 0; private prochain = 13; private derniere: Manif[] = []; private repos = 0; private loin: Float32Array | null = null; private temp = 17; private essais = 0; readonly dur: number; /** How many rooms the old meter will light, how long one can run, how steady one is. */ readonly lumieres: number; readonly souffle: number; readonly calme: number;
  constructor(maison: Maison, graine: number, no: number, plus: { espece?: Espece; sel?: number; dur?: number; deja?: readonly Espece[]; lumieres?: number; souffle?: number; calme?: number } = {}) {
    (this.lumieres = plus.lumieres ?? 3), (this.souffle = plus.souffle ?? 1), (this.calme = plus.calme ?? 1);
    (this.maison = maison), (this.graine = graine), (this.no = no), (this.plan = dresse(maison, graine)), (this.g = grille(this.plan)), (this.rnd = tirage(graine * 31 + 7)), (this.sel = plus.sel ?? 1), (this.dur = plus.dur ?? 1);
    const { rnd: q, plan: p } = this, libres = ESPECES.filter((e) => !plus.deja?.includes(e)); (this.espece = plus.espece ?? q.un(libres.length ? libres : ESPECES)), (this.fiche = FICHES[this.espece]);
    const e = p.entree; (this.moi.x = e.x), (this.moi.z = e.z), (this.moi.a = e.a), (this.lum = p.salles.map(() => false)), (this.grille2 = p.salles.map(() => true));
    // Its room: never the one behind the front door, and rather far.
    const d = inonde(this.g, e, () => true), loin = (s: number) => { const m = milieu(p.salles[s]); let b = 1e9; for (let i = 0; i < 60; i++) { const c = this.g.i(m.x + (q.r() - 0.5) * 2, m.z + (q.r() - 0.5) * 2); b = Math.min(b, d[c]); } return b; };
    const l = p.salles.filter((s) => s.k !== "couloir" && s.k !== "hall").map((s) => [s.id, loin(s.id)] as const).sort((a, b) => b[1] - a[1]); this.chambre = q.un(l.slice(0, Math.max(3, Math.ceil(l.length * 0.6))))[0];
    const m = this.sol(this.chambre); (this.elle.x = m.x), (this.elle.z = m.z);
    // Two initials, two trades, two dates: four people, and only one who has all three.
    const f = !(["locataire", "aveugle", "visiteur"] as Espece[]).includes(this.espece) && (this.espece !== "semblable" || q.r() < 0.5), P = f ? FEMMES : HOMMES, i = q.i(P.length), i2 = q.un(P.map((_, k) => k).filter((k) => P[k][0] !== P[i][0])), m1 = q.i(METIERS), m2 = (m1 + 1 + q.i(METIERS - 1)) % METIERS, a1 = 1921 + q.i(50), a2 = a1 + (q.r() < 0.5 ? -1 : 1) * (6 + q.i(9)), noms = q.mele(NOMS), morts = q.mele(Array.from({ length: MORTS }, (_, k) => k)), meme = P.map((_, k) => k).filter((k) => k !== i && k !== i2 && P[k][0] === P[i][0]);
    const autre = (P === FEMMES ? HOMMES : FEMMES).find((n) => n[0] === P[i][0]) ?? P[i], pr = meme.length ? P[q.un(meme)] : autre, o = (prenom: string, k: number, metier: number, annee: number): Occupant => ({ prenom, nom: noms[k], f: FEMMES.includes(prenom), metier, annee, mort: morts[k] });
    const tous = [o(P[i], 0, m1, a1), o(P[i2], 1, m1, a1), o(pr, 2, m2, a1), o(P === FEMMES ? HOMMES.find((n) => n[0] === P[i][0]) ?? pr : FEMMES.find((n) => n[0] === P[i][0]) ?? pr, 3, m1, a2)], v0 = tous[0]; (this.occupants = q.mele(tous)), (this.vrai = this.occupants.indexOf(v0));
    // What there is to find, on the furniture, each in a different room.
    const socles = p.poses.filter((x) => PORTE_BAS[x.m] !== undefined && !(p.salles[salleDe(p, x.x, x.z)]?.k === "bains")), salles = q.mele([...new Set(socles.map((x) => salleDe(p, x.x, x.z)))].filter((s) => s >= 0)), pris = new Set<number>(), autres = q.mele(RELIQUES.filter((x) => x !== this.fiche.veut)).slice(0, 2);
    const met = (k: Chose["k"], quoi: Chose["q"], n: number) => { const s = salles[n % salles.length]; let c = socles.map((_, z) => z).filter((z) => !pris.has(z) && salleDe(p, socles[z].x, socles[z].z) === s && this.touche(socles[z])); if (!c.length) c = socles.map((_, z) => z).filter((z) => !pris.has(z) && this.touche(socles[z])); if (!c.length) c = socles.map((_, z) => z); const z = q.un(c), x = socles[z]; pris.add(z); this.choses.push({ k, q: quoi, x: x.x, z: x.z, y: PORTE_BAS[x.m]!, salle: salleDe(p, x.x, x.z), pris: false }); };
    PREUVES.forEach((x, n) => met("preuve", x, n)), q.mele([this.fiche.veut, ...autres]).forEach((x, n) => met("relique", x, n + 3));
  }
  /** Can a hand reach it from where feet can stand? */
  private touche(o: Point): boolean { return !!this.approche(o); }
  /** Where to stand for that: on the right side of the wall. */
  approche(o: Point): Point | null { this.loin ??= inonde(this.g, this.plan.entree, () => true); for (let a = 0; a < 12; a++) for (const r of [0.55, 0.8, 1.05]) { const x = o.x + r * Math.cos((a / 12) * 6.283), z = o.z + r * Math.sin((a / 12) * 6.283); if (x > 0 && z > 0 && x < this.plan.L && z < this.plan.P && this.loin[this.g.i(x, z)] < 1e9 && salleDe(this.plan, x, z) === salleDe(this.plan, o.x, o.z)) return { x, z }; } return null; }
  /** Somewhere to stand in that room. */
  sol(s: number): Point { const q = this.plan.salles[s], m = milieu(q); this.loin ??= inonde(this.g, this.plan.entree, () => true); let b: Point = m, k = 1e9; for (let z = q.z0 + 0.35; z < q.z1 - 0.3; z += PAS) for (let x = q.x0 + 0.35; x < q.x1 - 0.3; x += PAS) if (this.loin[this.g.i(x, z)] < 1e9) { const d = Math.hypot(x - m.x, z - m.z); if (d < k) (k = d), (b = { x, z }); } return b; }
  get salle() { return salleDe(this.plan, this.moi.x, this.moi.z); }
  get salleElle() { return salleDe(this.plan, this.elle.x, this.elle.z); }
  get distance() { return Math.hypot(this.elle.x - this.moi.x, this.elle.z - this.moi.z); }
  get occupant() { return this.occupants[this.vrai]; }
  /** Metres between one's heels and the dark. */
  get talon() { return this.phase === "fuite" && this.loin ? (this.loin[this.g.i(this.moi.x, this.moi.z)] - this.ombre) * PAS : 99; }
  /** Metres of nothing, straight ahead. */
  devant(max = 5) { const r = regard(this.moi.a); for (let d = 0.35; d < max; d += 0.15) { const x = this.moi.x + r.x * d, z = this.moi.z + r.z * d; if (x <= 0 || z <= 0 || x >= this.plan.L || z >= this.plan.P || this.g.plein[this.g.i(x, z)] || this.plan.portes.some((p) => p.ouverte < 0.4 && Math.hypot(p.x - x, p.z - z) < 0.4)) return d; } return max; }
  /** Is this point in the picture, and nothing in front of it? */
  regarde(b: Point, large = 0.62, loin = 11) { const dx = b.x - this.moi.x, dz = b.z - this.moi.z, d = Math.hypot(dx, dz); return d < loin && Math.abs(ANGLE(Math.atan2(dx, dz) - this.moi.a)) < large && voit(this.plan, this.moi, b); }
  // --- What the tools say ---
  /** Degrees. It takes a while for a thermometer to believe it. */
  get degres() { return Math.round(this.temp * 10) / 10; }
  private vraiTemp() { const s = this.salle, c = s === this.chambre, v = voisines(this.plan, this.chambre).includes(s); return c ? (this.fiche.signes.includes("froid") ? -4.5 : 6.5) : v ? 12.5 : 17 - (s % 3) * 0.7; }
  /** 0 to 5. Only some of them ever make it reach the end. */
  get aiguille() { const s = this.salle, b = 0.35 + 0.3 * Math.sin(this.t * 1.7) + 0.2 * Math.sin(this.t * 4.1); if (this.elle.chasse) return Math.min(4.6, 1 + 9 / (1 + this.distance)); if (s === this.chambre) return this.fiche.signes.includes("champ") ? 4.2 + 0.8 * Math.abs(Math.sin(this.t * 0.9)) : 2.2 + b; return (voisines(this.plan, this.chambre).includes(s) ? 1.4 : 0.4) + b; }
  /** Calls out: 0 nobody, 1 a breath, 2 and more: which answer. */
  appelle(): number { this.nerfs += 3; this.essais++; const ici = this.salle === this.chambre; if (!ici) return this.rnd.r() < 0.3 ? 1 : 0; if (!this.fiche.signes.includes("voix")) return this.essais % 3 === 2 ? 1 : 0; if (this.lum[this.chambre] || (this.rnd.r() < 0.4 && this.essais % 3)) return 1; const n = 2 + this.rnd.i(6); this.faits.push({ k: "repond", n }); this.nerfs += 3; return n; }
  /** Takes the picture. What comes out was not there. */
  photo(): "rien" | "forme" | "elle" { this.nerfs += 2; if (this.elle.la && this.regarde(this.elle, 0.7)) { this.photos++; return "elle"; } if (this.salle === this.chambre && this.fiche.signes.includes("image")) { this.photos++; return "forme"; } return "rien"; }
  poseCahier(): boolean { if (this.cahier || this.salle < 0) return false; const r = regard(this.moi.a), p = bouge(this.plan, this.moi.x, this.moi.z, r.x * 0.6, r.z * 0.6, 0.1); this.cahier = { x: p.x, z: p.z, salle: this.salle, de: this.t, ecrit: false, lu: false }; return true; }
  lampe(oui: boolean) { if (this.moi.lampe !== oui) this.moi.lampe = oui; }
  /** Salt, across the nearest door. */
  verse(): boolean { if (this.sel <= 0) return false; const p = this.plan.portes.find((q) => Math.hypot(q.x - this.moi.x, q.z - this.moi.z) < 1.25 && q.b >= 0); if (!p) return false; this.sel--, (p.sel = 16), this.faits.push({ k: "sel", p: p.id }); return true; }
  // --- What the van does ---
  allume(s: number): boolean { if (!this.plan.salles[s] || !this.grille2[s] || this.phase === "fuite") return false; if (!this.lum[s] && this.lum.filter(Boolean).length >= this.lumieres) return false; this.lum[s] = !this.lum[s]; return true; }
  /** The house telephone rings somewhere: they all go and see. */
  sonne(s: number) { const m = this.sol(s); if (this.elle.chasse && this.fiche.vit > 1) (this.elle.but = m), (this.elle.entendu = 4.5), (this.champ = null); return m; }
  // --- Within reach ---
  aPortee(): Cible | null {
    const { x, z, a, cache } = this.moi, r = regard(a), p = this.plan; if (this.phase === "fini") return null; if (cache >= 0) return { k: "armoire", o: cache };
    const note = (o: Point, loin: number, d0 = 0) => { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); if (d > loin) return 1e9; const c = (dx * r.x + dz * r.z) / (d || 1); return c < 0.35 && d > 0.45 ? 1e9 : d * (1.6 - c) + d0; }; let m = 1e9, b: Cible | null = null; const prend = (n: number, c: Cible) => { if (n < m) (m = n), (b = c); };
    this.choses.forEach((c, i) => !c.pris && prend(note(c, 1.35, -0.7), { k: "chose", c: i })); if (this.cahier && !this.cahier.lu && this.cahier.ecrit) prend(note(this.cahier, 1.2, -0.4), { k: "cahier" });
    p.poses.forEach((o, i) => { if (CACHETTES.includes(o.m)) { const f = { x: o.x + Math.sin(o.a) * 0.35, z: o.z + Math.cos(o.a) * 0.35 }; prend(note(f, 1.15), this.captif?.o === i ? { k: "delivre", o: i } : { k: "armoire", o: i }); } });
    for (const q of p.portes) prend(note(q, 1.3, q.ouverte > 0.5 ? 0.35 : -0.1), q.id === p.seuil ? { k: "sortie" } : { k: "porte", p: q.id });
    if (this.phase === "visite" && this.relique && this.salle === this.chambre && m > 0.5 && !this.elle.chasse) return { k: "rite" };
    return b;
  }
  agit(): Cible | null {
    const c = this.aPortee(); if (!c) return null; const { moi } = this;
    if (c.k === "porte") { const p = this.plan.portes[c.p]; if (p.verrou > 0) return this.faits.push({ k: "verrou", p: c.p }), c; (p.veut = p.veut > 0.5 ? 0 : 1), this.faits.push({ k: "porte", p: c.p }); }
    else if (c.k === "chose") { const o = this.choses[c.c]; o.pris = true; if (o.k === "preuve") this.preuves.add(o.q as Preuve); else { if (this.relique) { const vieux = this.choses.find((q) => q.k === "relique" && q.q === this.relique); vieux && ((vieux.pris = false), (vieux.x = o.x), (vieux.z = o.z), (vieux.y = o.y), (vieux.salle = o.salle)); } this.relique = o.q as Relique; } (this.nerfs += 3), this.faits.push({ k: "prend", c: c.c }); }
    else if (c.k === "cahier") this.cahier!.lu = true;
    else if (c.k === "armoire") { const o = this.plan.poses[c.o]; if (moi.cache >= 0) (moi.cache = -1), (moi.x = o.x + Math.sin(o.a) * 0.72), (moi.z = o.z + Math.cos(o.a) * 0.72), (moi.a = o.a), this.faits.push({ k: "sort", o: c.o }); else (moi.cache = c.o), (moi.a = o.a), (moi.v = 0), this.faits.push({ k: "cache", o: c.o }); const b = bouge(this.plan, moi.x, moi.z, 0, 0); if (moi.cache < 0) (moi.x = b.x), (moi.z = b.z); }
    else if (c.k === "delivre") (this.captif = null), (this.nerfs = Math.max(20, this.nerfs - 25)), this.faits.push({ k: "sauve" });
    else if (c.k === "sortie") { if (this.phase === "fuite") (this.phase = "fini"), (this.fin = "ok"), this.faits.push({ k: "dehors" }); else this.faits.push({ k: "verrou", p: this.plan.seuil }); }
    return c;
  }
  // --- The last thing one does in there: the object, its room, its name three times ---
  commence(nom: number): boolean { if (this.phase !== "visite" || !this.relique || this.salle !== this.chambre || this.elle.chasse) return false; (this.phase = "rite"), (this.rite = { n: 0, coup: 0, bat: 0, rage: 0, tenu: true, juste: this.relique === this.fiche.veut && nom === this.vrai, sien: nom === this.vrai, dernier: this.t }); this.lum[this.chambre] = false; return true; }
  /** Seconds between two beats: her heart, or yours. */
  get battue() { return 1.05 - 0.14 * this.rite.n; }
  /** One syllable said: on the beat, or not. What one hears comes a little late, and so does the thumb. */
  dit(): boolean { if (this.phase !== "rite") return false; const b = this.battue, e = Math.abs((((this.rite.bat - 0.1) / b + 1.5) % 1) - 0.5) * b, ok = e < 0.25 && this.t - this.rite.dernier > b * 0.5; if (ok) this.rite.dernier = this.t; if (ok) { if (++this.rite.coup >= 4) (this.rite.coup = 0), (this.rite.n += 1), this.faits.push({ k: "rite", n: this.rite.n, ok: true }), this.rite.n >= 3 && this.acheve(); } else (this.rite.rage += 11), this.faits.push({ k: "rite", n: this.rite.n, ok: false }); return ok; }
  private acheve() { if (!this.rite.juste) return this.rompt(true); (this.phase = "fuite"), (this.ombre = -16), (this.elle.la = false), (this.elle.chasse = false), this.faits.push({ k: "fuite" }); this.lum.fill(false); const p = this.plan, d = inonde(this.g, this.moi, () => true); let c: Porte | null = null; /* One door on the way home is shut for good, when there is another way. */ const l = p.portes.filter((q) => q.b >= 0 && q.a !== this.chambre && q.b !== this.chambre); for (const q of this.rnd.mele(l)) { const o = inonde(this.g, this.moi, (i) => i !== q.id)[this.g.i(p.entree.x, p.entree.z)]; if (o < 1e9 && o > d[this.g.i(p.entree.x, p.entree.z)] + 3 && o < 130) { c = q; break; } } if (c) (c.veut = 0), (c.verrou = 99); this.loin = inonde(this.g, this.moi, () => true); }
  private rompt(refus: boolean) { (this.phase = "visite"), (this.nerfs = 100), refus && this.faits.push({ k: "refuse" }); if (refus) { const o = this.choses.find((q) => q.k === "relique" && q.q === this.relique); if (o && this.relique !== this.fiche.veut) (o.pris = false), (this.relique = null); } this.chasse(); }
  // --- It ---
  chasse() { const e = this.elle, m = this.sol(this.chambre); if (this.phase !== "visite" || e.chasse) return; (e.chasse = e.la = true), (e.fige = false), (e.reste = this.fiche.dure * (0.85 + 0.15 * this.dur)), (e.x = m.x), (e.z = m.z), (e.attend = 1.6), (e.but = { x: this.moi.x, z: this.moi.z }), (e.entendu = 6), (e.force = 0), (e.forceP = -1); if (this.distance < 2.6) { const l = voisines(this.plan, this.chambre), q = this.sol(l.length ? this.rnd.un(l) : this.chambre); if (Math.hypot(q.x - this.moi.x, q.z - this.moi.z) > this.distance) (e.x = q.x), (e.z = q.z); e.attend = 2.6; } (this.champ = null), this.faits.push({ k: "chasse" }); if (this.fiche !== FICHES.semblable) this.lum.fill(false); }
  private lache(k: "calme" | "perdue") { const e = this.elle; (e.chasse = e.la = e.fige = false), (this.nerfs = k === "perdue" ? 18 : 24), (this.repos = this.t + 34 / this.dur), (this.prochain = this.t + 9), this.faits.push({ k }); const m = this.sol(this.chambre); (e.x = m.x), (e.z = m.z); }
  prend() { if (this.captif || this.phase === "fini") return; this.prises++; this.elle.chasse = this.elle.la = false; this.faits.push({ k: "pris" }); }
  /** The other one goes in: where the first one is, and how long for. */
  releve(): boolean { const p = this.plan; if (this.prises > 2) return (this.phase = "fini"), (this.fin = "perdu"), false; const d = inonde(this.g, p.entree, () => true), l = p.poses.map((o, i) => ({ o, i })).filter(({ o }) => CACHETTES.includes(o.m)).map(({ o, i }) => ({ i, d: d[this.g.i(o.x + Math.sin(o.a) * 0.7, o.z + Math.cos(o.a) * 0.7)] })).filter((x) => x.d < 1e9).sort((a, b) => b.d - a.d); if (!l.length) return (this.phase = "fini"), (this.fin = "perdu"), false; (this.captif = { o: this.rnd.un(l.slice(0, 3)).i, reste: 80 }), (this.phase = "visite"); const e = p.entree; this.moi = { ...this.moi, x: e.x, z: e.z, a: e.a, v: 0, cache: -1, souffle: 1, lampe: true }, (this.nerfs = 30), (this.repos = this.t + 22), (this.prochain = this.t + 8); return true; }
  private ouvre = (i: number): boolean => { const p = this.plan.portes[i]; return !(p.sel > 0 && this.espece !== "couturiere") && !(this.espece === "visiteur" && p.ouverte < 0.45) && p.verrou <= 0 && i !== this.plan.seuil; };
  private poursuit(dt: number) {
    const e = this.elle, m = this.moi, k = this.espece, d = this.distance, vu = voit(this.plan, e, m) && m.cache < 0; e.reste -= dt; if (e.reste <= 0) return this.lache("calme"); if (e.attend > 0) return void (e.attend -= dt); e.entendu = Math.max(0, e.entendu - dt); e.fige = false;
    // Does it know where one is?
    const bruit = m.v > 0.25; let sait = m.cache < 0 && (vu || d < 2 || (bruit && d < 7)); if (k === "aveugle") sait = bruit && m.cache < 0 && d < 15; if (k === "plafond") sait = m.cache < 0 && ((m.lampe && (vu || d < 9)) || d < 1.1); if (k === "couturiere") sait = true;
    if (sait) (e.but = { x: m.x, z: m.z }), (e.vue = 1.4); else e.vue = Math.max(0, e.vue - dt);
    if (k === "locataire") { const s = this.salle; if (s !== this.chambre && !voisines(this.plan, this.chambre).includes(s) && s >= 0) { if ((e.force += dt) > 2.2) return this.lache("perdue"); } else e.force = 0; }
    let v = this.fiche.vit * (0.9 + 0.1 * this.dur); if (k === "veilleuse" && this.regarde(e, 0.6, 12) && m.cache < 0) return void (e.fige = true); if (k === "noyee" && !this.eau) v *= 0.42; if (k === "semblable" && this.salleElle >= 0 && this.lum[this.salleElle]) return void (e.fige = true);
    // It saw one get into the wardrobe.
    if (m.cache >= 0 && this.fiche.cache && e.vue > 0 && d < 1.3) return this.prend(); if (m.cache >= 0 && !this.fiche.cache && d < 0.7) return this.prend();
    if (k === "couturiere") { const dx = m.x - e.x, dz = m.z - e.z, q = Math.hypot(dx, dz) || 1; (e.x += (dx / q) * v * dt), (e.z += (dz / q) * v * dt), (e.a = Math.atan2(dx, dz)); }
    else {
      if (Math.hypot(e.but.x - e.x, e.but.z - e.z) < 0.35 && !sait) { e.attend = k === "aveugle" ? 1.5 : 0.8; const l = voisines(this.plan, Math.max(0, this.salleElle)); (e.but = this.sol(this.rnd.r() < 0.35 && this.salle >= 0 && m.cache < 0 ? this.salle : l.length ? this.rnd.un(l) : this.chambre)), (this.champ = null); return; }
      if (!this.champ || (this.champT -= dt) <= 0) (this.champ = inonde(this.g, e.but, this.ouvre)), (this.champT = 0.3);
      const n = pente(this.g, this.champ, e); let c: Point = n ?? e.but; if (d < 1.2 && vu) c = m; if (!n && this.champ[this.g.i(e.x, e.z)] > 1e8) { /* No way through: it stands there, and it knocks. */ if ((e.force += dt) > 1.3) (e.force = 0), this.faits.push({ k: "coups", x: e.x, z: e.z }); const o = this.sol(this.chambre); if (this.rnd.r() < dt * 0.25) e.but = o; return; }
      const p = this.plan.portes.find((q) => q.ouverte < 0.45 && Math.hypot(q.x - e.x, q.z - e.z) < 0.55 && Math.hypot(q.x - c.x, q.z - c.z) < 0.55); if (p) { if (e.forceP !== p.id) (e.forceP = p.id), (e.force = 0), this.faits.push({ k: "force", p: p.id }); if ((e.force += dt) < 1.15) return; (p.veut = 1), (p.ouverte = Math.max(p.ouverte, 0.5)), (e.forceP = -1), (e.force = 0), this.faits.push({ k: "claque", p: p.id }); }
      const dx = c.x - e.x, dz = c.z - e.z, q = Math.hypot(dx, dz) || 1, s = Math.min(q, v * dt); (e.x += (dx / q) * s), (e.z += (dz / q) * s), (e.a += ANGLE(Math.atan2(dx, dz) - e.a) * Math.min(1, dt * 9));
    }
    if (this.distance < 0.62 && m.cache < 0 && !(k === "aveugle" && !bruit)) this.prend();
  }
  /** Something happens that has no reason to. */
  manifeste(voulue?: Manif): Manif | null {
    const m = this.moi, p = this.plan, s = this.salle, pres = (l: Meuble[]) => p.poses.find((o) => l.includes(o.m) && Math.hypot(o.x - m.x, o.z - m.z) < 6 && Math.hypot(o.x - m.x, o.z - m.z) > 0.8), porte = p.portes.filter((q) => q.b >= 0 && q.verrou <= 0 && Math.hypot(q.x - m.x, q.z - m.z) < 6 && Math.hypot(q.x - m.x, q.z - m.z) > 0.9);
    const loin = (): Point | null => { for (let k = 0; k < 70; k++) { const a = m.a + (this.rnd.r() - 0.5) * 0.9, d = 2.4 + this.rnd.r() * 5.6, b = { x: m.x + Math.sin(a) * d, z: m.z + Math.cos(a) * d }; if (salleDe(p, b.x, b.z) < 0 || this.g.plein[this.g.i(b.x, b.z)] || !this.regarde(b, 0.5, 9)) continue; return b; } return null; };
    const peut: Partial<Record<Manif, () => Point | null>> = { porte: () => (porte.length ? porte[0] : null), lampe: () => (s >= 0 && this.lum[s] ? milieu(p.salles[s]) : null), plafond: () => ({ x: m.x + 1.5, z: m.z - 1 }), objet: () => pres(["chevet", "table", "ronde", "bureau", "plan", "basse", "etagere", "valise"]) ?? null, souffle: () => ({ x: m.x - Math.sin(m.a) * 0.5, z: m.z - Math.cos(m.a) * 0.5 }), silhouette: loin, tele: () => pres(["tele"]) ?? null, telephone: () => pres(["chevet", "bureau"]) ?? null, chaise: () => pres(["chaise", "fauteuil", "roulant"]) ?? null, main: () => porte.find((q) => q.ouverte > 0.5 && this.regarde(q, 0.5, 6)) ?? null, eau: () => pres(["lavabo", "baignoire", "plan"]) ?? null, phono: () => pres(["phono", "piano", "radio"]) ?? null, fourgon: () => (this.t > 60 ? { x: m.x, z: m.z } : null), rire: () => (this.nerfs > 40 ? { x: this.elle.x, z: this.elle.z } : null) };
    for (const q of voulue ? [voulue] : this.rnd.mele(MANIFS.filter((x) => !this.derniere.includes(x)))) {
      const o = peut[q]?.(); if (!o) continue; this.derniere = [...this.derniere.slice(-5), q]; this.nerfs += q === "silhouette" ? 7 : 4;
      if (q === "porte") { const d = p.portes.find((x) => x.x === o.x && x.z === o.z)!; (d.veut = d.veut > 0.5 ? 0 : 1), this.faits.push({ k: d.veut ? "porte" : "claque", p: d.id }); } if (q === "lampe") (this.lum[s] = false), this.rnd.r() < 0.3 && (this.grille2[s] = false), this.faits.push({ k: "ampoule", s });
      if (q === "silhouette") { const a = Math.atan2(m.x - o.x, m.z - o.z); this.faits.push({ k: "silhouette", x: o.x, z: o.z, a, d: 1.1 + this.rnd.r() * 1.1 }); } this.faits.push({ k: "manif", q, x: o.x, z: o.z }); return q;
    }
    return null;
  }
  /** From the thumb to the feet: `y` ahead. The house helps: towards the middle of a door, and along a wall rather than into it. */
  mene(dt: number, pouce: Pouce, x: number, y: number, court: boolean, aide = true) {
    const P = pouce.lis(x, y, dt), m = this.moi, libre = aide && m.cache < 0 && this.phase !== "rite", G = libre ? guide(m.x, m.z, m.a, P.av, P.droit, this.plan.portes, dt) : { da: 0, dx: 0, dz: 0 }, x0 = m.x, z0 = m.z, a0 = m.a + P.da;
    this.pas(dt, { avant: P.av < 0 ? P.av / 0.6 : P.av, tour: dt > 0 ? (P.da + G.da) / (2.3 * dt) : 0, court }); if (!libre) return;
    if (P.av > 0.3) { const w = 1.5 * P.av * dt; m.a = ANGLE(m.a + longe(m.a, Math.sin(a0) * w, Math.cos(a0) * w, m.x - x0, m.z - z0, dt)); } if (G.dx || G.dz) { const b = bouge(this.plan, m.x, m.z, G.dx, G.dz, R); (m.x = b.x), (m.z = b.z); }
  }
  pas(dt: number, c: Marche) {
    if (this.phase === "fini") return; this.t += dt; const m = this.moi, p = this.plan;
    for (const q of p.portes) { const v = q.veut - q.ouverte; if (v) q.ouverte = Math.abs(v) < 0.02 ? q.veut : q.ouverte + Math.sign(v) * Math.min(Math.abs(v), dt * (q.veut ? 2.6 : 4.2)); q.sel = Math.max(0, q.sel - (this.elle.chasse ? dt : 0)); if (q.verrou > 0 && q.verrou < 90) q.verrou -= dt; }
    // Feet.
    const bouge2 = m.cache < 0 && this.phase !== "rite" && !(this.captif && this.captif.reste <= -9), court = !!c.court && m.souffle > 0.02 && c.avant > 0.3, vise = bouge2 ? c.avant * (c.avant < 0 ? 0.95 : court ? 2.75 : 1.62) : 0;
    m.v += (Math.abs(vise) - m.v) * Math.min(1, dt * 7); m.souffle = Math.max(0, Math.min(1, m.souffle + (court && m.v > 1.8 ? -dt / (5.5 * this.souffle) : dt / 9))); if (m.cache < 0) m.a = ANGLE(m.a + c.tour * 2.3 * dt * (this.phase === "rite" ? 0.3 : 1));
    if (bouge2 && m.v > 0.03) { const r = regard(m.a), s = Math.sign(vise) || 1, b = bouge(p, m.x, m.z, r.x * m.v * s * dt, r.z * m.v * s * dt, R), d = Math.hypot(b.x - m.x, b.z - m.z); (m.x = b.x), (m.z = b.z), (m.fait += d), (m.v = Math.min(m.v, d / dt + 0.3)); if (m.fait - m.pas > (court ? 0.95 : 0.72)) (m.pas = m.fait), this.faits.push({ k: "pas", x: m.x, z: m.z, f: court ? 1 : 0.5 }); }
    this.temp += (this.vraiTemp() - this.temp) * Math.min(1, dt / 2.6);
    const h = this.cahier; if (h && !h.ecrit && h.salle === this.chambre && this.fiche.signes.includes("ecrit") && this.t - h.de > 13 && Math.hypot(h.x - m.x, h.z - m.z) > 2) (h.ecrit = true), (this.nerfs += 3), this.faits.push({ k: "ecrit" });
    if (this.captif && (this.captif.reste -= dt) <= 0) { this.captif = null; this.prises = 9; (this.phase = "fini"), (this.fin = "perdu"); return; }
    if (this.phase === "rite") {
      const r = this.rite; (r.bat += dt), (r.rage += r.tenu ? -dt * 1.5 : dt * 20); if (this.t - r.dernier > this.battue * 3.2) r.rage += dt * 14; r.rage = Math.max(0, r.rage); (this.elle.la = r.n > 0 || r.rage > 30), this.elle.la && ((this.elle.x = m.x + Math.sin(m.a) * (3.1 - 0.62 * r.n - 0.014 * r.rage)), (this.elle.z = m.z + Math.cos(m.a) * (3.1 - 0.62 * r.n - 0.014 * r.rage)), (this.elle.a = m.a + Math.PI)); if (r.rage >= 100) this.elle.la = false, this.rompt(false); return;
    }
    if (this.phase === "fuite") { this.ombre += dt * (6.6 + 0.8 * this.dur); if (this.loin && this.loin[this.g.i(m.x, m.z)] < this.ombre) { this.prises++; this.faits.push({ k: "noir" }), (this.phase = "fini"), (this.fin = "ok"); } return; }
    if (this.elle.chasse) return this.poursuit(dt);
    // Nerves: the dark, its room, time.
    const s = this.salle; this.nerfs = Math.max(0, Math.min(100, this.nerfs + dt * this.dur * this.calme * (0.42 + (s >= 0 && !this.lum[s] ? 0.22 : -0.35) + (s === this.chambre ? 0.4 : 0))));
    if (this.nerfs > 64 && this.t > 70 / Math.min(1, this.dur) && this.t > this.repos && m.cache < 0 && this.rnd.r() < dt * (this.nerfs - 58) * 0.006) return this.chasse();
    if (this.t > this.prochain) (this.prochain = this.t + 9 + this.rnd.r() * 11 - Math.min(4, this.nerfs / 25)), this.manifeste();
  }
}
export { battant, MAISONS, TAILLES, voit };
