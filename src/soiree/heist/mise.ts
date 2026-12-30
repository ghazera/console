// The stage manager: takes what the rules say has happened, one thing after the other, and has it played on the train. Nothing is decided here.
import type { Jeu } from "../jeu";
import { abs, clamp, max, min, PI, type G } from "../pinceau";
import type { Musique, Son } from "../sono";
import { BANDITS, type BanditId } from "./bandits";
import { BUTS, TOURS } from "./manches";
import { MurH } from "./mur";
import { Etre, Plateau, SOL, TOIT, xW } from "./plateau";
import { voyage, type PaysId } from "./pays";
import { barillet, coop, magot, mallettesA, mancheE, type Etat, type Evt, type Option } from "./regles";
import type { V3 } from "../oubliettes/grave3d";

type De<K extends Evt["k"]> = Extract<Evt, { k: K }>;
export const musiquesH: Record<"titre" | "plan" | "action" | "fin", Musique> = { titre: "ouest", plan: "calcul", action: "braquage", fin: "ouest" };
/** What happens to several of them at the same instant. */
const ENSEMBLE = new Set<Evt["k"]>(["pousse", "gagne", "perd", "main", "coule", "tombe", "cavale", "depose", "contrat"]);

export class MiseH {
  readonly j: Jeu; readonly P: Plateau; readonly mur = new MurH(); e: Etat | null = null; noms: string[] = []; /** 1, or more: how fast everything moves. */ allure = 1; /** Until the end of what is being played. */ presse = false; mot: (o: string, p?: number) => void = () => {}; private der = -1; private touche = new Map<number, number>(); /** A rope between two of them. */ private corde: { a: Etre; b: Etre; t: number } | null = null; /** What the weather puts between them and us. */ private voile = { c: "210,150,90", a: 0, b: 0, vent: 0 }; private foudre: { x: number; y: number; t: number } | null = null; private suite = 0;
  constructor(j: Jeu, P: Plateau) { (this.j = j), (this.P = P), (P.bruit = (s, vol = 0.6, pan = 0, rate = 1) => this.son(s, vol, rate, pan)); }
  son(n: Son, vol = 0.6, rate = 1, pan = 0) { this.j.sono.jouer(n, { vol, rate, pan }); }
  get k() { return this.allure * (this.presse ? 3 : 1); }
  async att(s: number): Promise<void> { await this.j.attendre(s / this.k); }
  /** Until that is so; never for ever. */
  jusqua(f: () => boolean, m: number) { return this.j.jusqua(f, m); }
  E(b: number) { return this.P.E(b)!; }
  private pan(e: { x: number }) { return clamp(e.x / 18, -0.6, 0.6); }
  maj(dt: number) { this.P.maj(min(0.1, dt * this.k)), this.mur.maj(dt * (this.presse ? 2 : 1)); const v = this.voile; (v.a += clamp(v.b - v.a, -dt * 1.4, dt * 1.4)), (this.suite += dt); if (this.corde) this.corde.t += dt; if (this.foudre && (this.foudre.t += dt) > 0.45) this.foudre = null; }
  dessine(g: G) { g.drawImage(this.P.rend(), 0, 0, 1600, 900), this.temps(g), this.mur.peins(g); }
  /** Sand, lightning, a rope: a few strokes over the picture. */
  private temps(g: G) {
    const v = this.voile, t = this.suite; if (v.a > 0.01) { (g.fillStyle = `rgba(${v.c},${0.42 * v.a})`), g.fillRect(0, 0, 1600, 900); if (v.vent) { (g.strokeStyle = `rgba(255,224,170,${0.32 * v.a})`), (g.lineCap = "round"); for (let i = 0; i < 26; i++) { const y = (i * 137) % 900, L = 180 + ((i * 53) % 240), x = 1900 - ((t * (900 + ((i * 71) % 700)) + i * 311) % 2500); (g.lineWidth = 2 + (i % 4)), g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + L / 2, y - 14 + 24 * Math.sin(i + t * 2), x + L, y + 6), g.stroke(); } } }
    if (this.foudre) { const { x, y, t: u } = this.foudre, k = Math.floor(u * 14); g.save(), (g.globalAlpha = u < 0.3 ? 1 : 1 - (u - 0.3) / 0.15), (g.lineJoin = "round"); for (const [w, c] of [[26, "rgba(150,190,255,.45)"], [8, "#fffbe8"]] as const) { (g.lineWidth = w), (g.strokeStyle = c), g.beginPath(), g.moveTo(x + 120, -20); for (let i = 1; i < 9; i++) g.lineTo(x + 120 * (1 - i / 9) + 46 * Math.sin(i * 7.3 + k * 2.1), (y * i) / 9); g.lineTo(x, y), g.stroke(); } g.restore(); }
    if (this.corde) { const { a, b, t: u } = this.corde, m = a.p.ou("mainD", a.M), p = this.P.ecran(m), q0 = this.P.ecran(b.coeur), k = min(1, u * 4), q = [p[0] + (q0[0] - p[0]) * k, p[1] + (q0[1] - p[1]) * k], bas = 26 * (1 - k) + 8; for (const [w, c] of [[10, "#2a120c"], [5, "#e2b872"]] as const) { (g.lineWidth = w), (g.strokeStyle = c), g.beginPath(), g.moveTo(p[0], p[1]), g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + bas, q[0], q[1]), g.stroke(); g.beginPath(), g.ellipse(q[0], q[1], 34, 13, 0.1, 0, 7), g.stroke(); } }
  }
  private ciel(c: string, b: number, vent = 0) { const v = this.voile; (v.c = c), (v.b = b), (v.vent = vent); }
  ambiance(m: Musique) { this.j.sono.musique(m); }
  /** Which country, for round n. */
  pays(e: Etat, n = e.n): PaysId { return voyage(n, e.manches.length, e.manches.reduce((a, m) => a * 31 + m.charCodeAt(1) + m.charCodeAt(0), 7)); }

  // --- Exactly what the rules say ----------------------------------------------------------------------------------------------------------
  monte(e: Etat) { (this.e = e), this.P.monte(e.train.map((w) => w.id)); e.gars.forEach((g, b) => { const x = this.P.bandit(b, g.h); x && ((x.p.coiffe = true), this.P.pose(x, g.w, g.toit)); }); const m = this.P.marshal(); m && this.P.pose(m, e.marshal, false); e.gardes.forEach((q, v) => { const x = this.P.garde(v); x && (this.P.pose(x, q.w, false), q.ko && this.P.assomme(x, true)); }); this.synchro(e), this.P.range(true); }
  plaques(e: Etat) { const l = this.mur.plaques; this.mur.plaques = e.gars.map((g, b) => { const n = (k: string) => g.sac.filter((x) => x.k === k).length, v = l.find((p) => p.b === b); return { b, h: g.h, qui: this.noms[g.j] ?? "", balles: barillet(e, b), sur: barillet(e, b) + g.tirs, ...(e.camps ? { camp: e.camps[g.j] } : {}), bourses: n("bourse"), bijoux: n("bijou"), mallettes: n("mallette"), la: false, pense: false, gain: v?.gain ?? 0, choc: v?.choc ?? 0 }; }); }
  synchro(e: Etat) {
    this.e = e; const { P, mur } = this; this.plaques(e); const sol = e.train.flatMap((w, i) => w.sol.flatMap((l, t) => l.map((b) => ({ w: i, toit: !!t, b })))), cle = (l: { b: { id: number }; w: number; toit: boolean }[]) => l.map((o) => `${o.b.id}:${o.w}${+o.toit}`).sort().join(); if (cle(sol) !== cle(P.objets.filter((o) => !o.vers))) P.butins(sol);
    e.gars.forEach((g, b) => { const x = P.E(b); if (x && x.vu && (x.w !== g.w || x.toit !== g.toit)) P.pose(x, g.w, g.toit), P.range(true); }); const m = P.etres.get("marshal"); if (m && m.w !== e.marshal && m.libre) P.pose(m, e.marshal, false), P.range(true); e.gardes.forEach((q, v) => { const x = P.etres.get(`garde${v}`); if (!x) return; if (x.w !== q.w) P.pose(x, q.w, false), P.range(true); if (!!q.ko !== x.dort > 0) P.assomme(x, !!q.ko); }); P.brule = e.feu; this.jauges(e);
    (mur.imprevu = !!e.surprise), (mur.manche = mancheE(e)), (mur.n = e.n), (mur.sur = e.manches.length), (mur.tour = e.tour); if (mur.pile.length !== e.pile.length) { mur.pile = []; e.pile.forEach((c, i) => { mur.pose({ b: c.b, h: e.gars[c.b].h, a: c.a, cache: c.cache }, true); const p = mur.pile[i]; if (["action", "cible"].includes(e.etape) && i < e.i) (p.etat = "fait"), (p.vu = 1); }); }
    mur.action = ["action", "cible", "evenement"].includes(e.etape); mur.active = e.etape === "cible" ? e.i : e.etape === "action" ? e.i - 1 : -1;
  }
  /** What they have together, what they need, and how many bullets are left for them. */
  private jauges(e: Etat) { this.mur.jauges = coop(e) ? { mallettes: mallettesA(e), veut: e.but!.mallettes, somme: magot(e), voulu: e.but!.somme, balles: Math.max(0, e.neutres), sur: e.but!.balles } : e.camps ? { bandes: [0, 1].map((c) => e.gars.reduce((a, g) => a + (e.camps![g.j] === c ? g.sac.length : 0), 0)) as [number, number] } : null; }
  /** Whom everybody is waiting for; and what they may choose. */
  signale(e: Etat, l: readonly number[]) {
    for (const p of this.mur.plaques) { const j = e.gars[p.b].j; (p.pense = l.includes(j)), (p.la = e.etape === "plan" ? l.includes(j) && (e.couvre < 0 || p.b !== e.couvre) : e.etape === "cible" ? e.pile[e.i]?.b === p.b : false); }
    const c = new Set(e.etape === "cible" ? e.choix.flatMap((o) => (o.k === "cible" ? [o.b] : [])) : []); e.gars.forEach((_, b) => { const x = this.P.E(b); if (x) x.lueur = +c.has(b); }); const vi = new Set(e.etape === "cible" ? e.choix.flatMap((o) => (o.k === "vigile" ? [o.v] : [])) : []); e.gardes.forEach((_, v) => { const x = this.P.etres.get(`garde${v}`); if (x) x.lueur = +vi.has(v); }); const ma = this.P.etres.get("marshal"); if (ma) ma.lueur = +vi.has(-1);
  }
  /** Arrows over the cars one may go to. */
  fleches(g: G, l: readonly Option[], t: number) { for (const o of l) { if (o.k !== "wagon") continue; const [x, y] = this.P.ecran([xW(o.w) - (o.w ? 0.3 : 0), o.toit ? TOIT + 2.9 : SOL + 2.4, 0.4]), d = 7 * Math.sin(t * 5); g.save(), g.translate(x, y + d), (g.lineJoin = "round"), g.beginPath(), g.moveTo(-26, -34), g.lineTo(26, -34), g.lineTo(26, -4), g.lineTo(44, -4), g.lineTo(0, 38), g.lineTo(-44, -4), g.lineTo(-26, -4), g.closePath(), (g.lineWidth = 12), (g.strokeStyle = "#2a100a"), g.stroke(), (g.fillStyle = "#ffcb57"), g.fill(), g.restore(); } }
  large(net = false) { this.P.plan("large", { net, vif: 2.4 }); }

  // --- Playing it -----------------------------------------------------------------------------------------------------------------------------
  /** Everything in the list, in order. The list is emptied as it goes. */
  async joue(l: Evt[], e: Etat) { while (l.length) { const v = l.shift()!; if (ENSEMBLE.has(v.k)) { const q = [v]; while (l[0]?.k === v.k) q.push(l.shift()!); await this.ensemble(q, e); } else await this.un(v, e); } (this.presse = false), this.ciel(this.voile.c, 0); }
  private async libres(l: Etre[], m = 6) { await this.jusqua(() => l.every((x) => x.libre), m); }
  private face(a: Etre, b: { x: number }) { const d = b.x - a.x; a.va = abs(d) < 0.15 ? 0 : d > 0 ? PI / 2 - 0.25 : -PI / 2 + 0.25; }
  private ecran(e: Etre, h = 2.5): [number, number] { const p = this.P.ecran([e.x, e.y + h, e.z]); return [p[0], p[1]]; }
  private plaque(b: number) { return this.mur.plaques.find((p) => p.b === b); }
  private gain(b: number, k: "bourse" | "bijou" | "mallette", n = 1) { const p = this.plaque(b); if (!p) return; if (k === "bourse") p.bourses += n; else if (k === "bijou") p.bijoux += n; else p.mallettes += n; if (n > 0) p.gain = 1; else p.choc = 1; }
  /** Who suffers the most, tonight. */
  private plomb(b: number) { const n = (this.touche.get(b) ?? 0) + 1; this.touche.set(b, n); const p = this.plaque(b); if (p) p.choc = 1; if (n === 4) this.mot("wh_deux_balles", 0.8); return n; }
  oublie() { this.touche.clear(); }

  private async un(v: Evt, e: Etat): Promise<void> {
    const { P, mur } = this;
    switch (v.k) {
      case "place": { const x = P.bandit(v.b, e.gars[v.b].h); if (!x) return; x.vu = true; this.saute(x, v.w); this.son("whoosh", 0.4); await this.att(0.5); await this.libres([x], 3); P.range(); return; }
      case "manche": return this.manche(v, e);
      case "tour": return this.tour(v, e);
      case "pose": { mur.pose({ b: v.b, h: e.gars[v.b].h, a: v.a, cache: v.cache }); this.son("carte", 0.6, 0.94 + Math.random() * 0.12); if (v.couvre) mur.titre = { s: "À couvert !", sous: "", t: 0, d: 1.2 }; await this.att(0.55); return; }
      case "pioche": { const p = mur.ouPlaque(e.joueurs[v.j].gars[0]); mur.chiffre(p.x + p.w / 2, 560, `Pioche ${v.n}`, "#ffe08a", 40), this.son("papier", 0.5); await this.att(0.6); return; }
      case "passe": return;
      case "action": { (mur.action = true), (mur.active = -1), (mur.tour = 99); P.tunnel(false); if (e.pile.length) (mur.titre = { s: "À l’attaque !", sous: "", t: 0, d: 1.7 }), this.son("sifflet_loco", 0.55), this.ambiance(musiquesH.action), this.mot("wh_action", 0.5); this.large(); await this.att(1.7); return; }
      case "revele": { const c = mur.pile[v.i]; if (!c) return; (mur.active = v.i), mur.montre(c); this.son(v.cache ? "revele" : "carte", 0.5); const x = v.a === "marshal" ? P.etres.get("marshal") : this.E(v.b); P.plan("suit", { a: x, vif: 3.2 }); const b = this.E(v.b); if (v.a !== "marshal") b.geste("salue"); await this.att(v.cache ? 1.0 : 0.8); return; }
      case "rate": return this.rate(v);
      case "va": case "etage": { const x = this.E(v.b); P.plan("suit", { a: x, vif: 3.4 }); P.chemin(x, v.w, v.toit, { bond: v.k === "etage" && e.gars[v.b].h === "voltige" }); if (v.k === "etage") this.son("pas_a", 0.4); await this.att(0.2); await this.libres([x], 8); P.range(); this.fait(); await this.att(0.25); return; }
      case "tir": return this.tir(v, e);
      case "poing": return this.poing(v, e);
      case "vole": return this.vole(v);
      case "marshal": { const m = P.etres.get("marshal"); if (!m) return; P.plan("suit", { a: m, vif: 3.4 }), this.son("eperons", 0.7), this.mot("wh_marshal", 0.22); P.chemin(m, v.w, false); await this.att(0.2); await this.libres([m], 6); P.range(); this.fait(); await this.att(0.3); return; }
      case "balle": return this.balle(v);
      case "fuite": { const x = this.E(v.c); P.plan("suit", { a: x, vif: 4 }); x.mine = "oh", (x.tm = 2); P.chemin(x, v.w, true, { vite: true }); await this.att(0.2); await this.libres([x], 6); P.range(); await this.att(0.2); return; }
      case "evenement": return this.evenement(v, e);
      case "boum": case "lasso": case "poche": case "vise": case "assomme": case "garde": case "reveil": case "razzia": case "feu": case "eteint": case "detache": case "glisse": case "train": return this.autre(v, e);
      case "malle": { const m = P.etres.get("mecano"), de: V3 = m ? [m.x, m.y + 1.6, m.z] : [1, 4, 0]; P.plan("wagon", { w: v.w }); await this.att(0.7); P.lache(v.butin, v.w, false, de), this.son("lourd", 0.6), P.secousse = 0.3; await this.att(1.3); return; }
      case "bilan": { mur.invite = ""; this.large(); mur.montre(null); P.vit < 6 && (P.bvit = 14); await this.att(0.7); (mur.pile = []), (mur.active = -1), this.son("papier", 0.4); return; }
      default: return;
    }
  }
  private fait(etat: "fait" | "rate" = "fait") { const c = this.mur.pile[this.mur.active]; if (c) c.etat = etat; }
  /** Several at once: they slide, they pay, they lose things. */
  private async ensemble(l: Evt[], e: Etat) {
    const { P, mur } = this; if (l[0].k === "main") { this.son("papier", 0.5); for (let i = 0; i < 4; i++) this.j.sono.jouer("carte", { vol: 0.35, apres: 0.12 * i }); return this.att(0.5); }
    if (l[0].k === "pousse") { this.large(); await this.att(0.4); for (const v of l as De<"pousse">[]) { const x = this.E(v.c); if (abs(v.w - v.de) > 1) this.glisse(x, v.w); else P.projette(x, v.w); (x.mine = "oh"), (x.tm = 2.5), P.chapeau(x, Math.sign(xW(v.w) - xW(v.de))); await this.att(0.12); } this.son("chute", 0.8); await this.libres((l as De<"pousse">[]).map((v) => this.E(v.c)), 6); P.range(); return this.att(0.4); }
    if (l[0].k === "coule") { this.large(); await this.att(0.5); for (const v of l as De<"coule">[]) { const x = this.E(v.c), c = x.coeur; x.geste("touche", "oh", 1.8), this.gain(v.c, "bourse", -1), P.lache(v.butin, v.w, true, c); const o = P.objets[P.objets.length - 1]; (o.w = -5), (o.bx = c[0] - 3), (o.by = -4), (o.bz = 3.4); await this.att(0.12); } this.son("plouf" as Son, 0.6); await this.att(1.3); P.objets = P.objets.filter((o) => o.w !== -5); return; }
    if (l[0].k === "tombe") { const q = (l as De<"tombe">[]).map((v) => this.E(v.c)); for (const x of q) { x.toit = false; x.mine = "oh"; x.tm = 2; x.route = []; x.va_([{ x: x.x, y: SOL, z: 1.3, v: 6, g: "vole", arc: 0.5, fini: () => (P.poussiere(x.x, SOL, 0.8, 5), P.chapeau(x, -1)) }, { x: x.x, y: SOL, z: 0.6, v: 1.6, g: "releve" }]); } this.son("chute", 0.8), (P.secousse = 0.8); await this.att(0.4); await this.libres(q, 5); P.range(); return this.att(0.3); }
    if (l[0].k === "cavale") return this.cavale(l as De<"cavale">[]);
    if (l[0].k === "depose") { for (const v of l as De<"depose">[]) P.lache(v.butin, v.w, false, [xW(v.w), 1.4, 5]), this.son("piece", 0.5), await this.att(0.3); await this.att(0.8); P.bvit = 14; this.son("sifflet_loco", 0.4); return; }
    if (l[0].k === "contrat") { mur.montre(null), this.large(), (mur.contrats = { l: (l as De<"contrat">[]).map((v) => ({ h: e.gars[e.joueurs[v.j].gars[0]].h, qui: this.noms[v.j] || BANDITS[e.gars[e.joueurs[v.j].gars[0]].h].nom, s: BUTS[v.id], ok: v.ok })), t: 0 }); this.son("papier", 0.6); for (const v of l as De<"contrat">[]) await this.att(0.55), this.son(v.ok ? "piece" : ("tampon" as Son), 0.6); await this.att(3.4); mur.contrats = null; return; }
    if (l[0].k === "perd") for (const v of l as De<"perd">[]) { const x = this.E(v.c); P.plan("suit", { a: x }); await this.att(0.4); x.geste("touche", "oh", 1.6), P.lache(v.butin, v.w, true, x.coeur), this.gain(v.c, "bourse", -1), this.son("piece", 0.7); await this.att(1); }
    if (l[0].k === "gagne") { P.plan("wagon", { w: 0, toit: false, vif: 3 }); const m = P.etres.get("mecano"); m?.geste("peur", "oh", 3); await this.att(0.7); for (const v of l as De<"gagne">[]) { const x = this.E(v.c), [a, b] = this.ecran(x); P.pieces(x.coeur, 12), mur.chiffre(a, b, `+${v.v} $`), this.son("piece", 0.7), x.geste("gagne", "rire", 1.6); await this.att(0.6); x.geste("repos"); } m?.geste("repos"); }
    void e;
  }
  /** From the last car to the first, the quick way. */
  private async cavale(l: De<"cavale">[]) {
    const { P } = this, q = l.map((v) => this.E(v.c)); this.large(), this.son("galop", 0.6); await P.charge(["cheval", "cheval2", "cheval3"]); q.forEach((x, k) => { x.w = -1; P.cavalier(x, k, xW(l[k].de) - 3 - k * 2.6, 4.1 + (k % 2) * 0.9, xW(1) - k * 1.6, 8.5); }); await this.jusqua(() => P.chevaux.every((h) => abs((h.bdx ?? h.dx) - h.dx) < 0.1), 6);
    q.forEach((x, k) => { P.descend(x), (x.w = 1), (x.toit = true); x.va_([{ x: xW(1) + (k % 3) - 1, y: TOIT, z: 0.4, v: 8, g: "saute", arc: 1.4 }]); }); this.son("whoosh", 0.5); await this.libres(q, 4); P.sansChevaux(), P.range(); await this.att(0.4);
  }
  /** Everything the classic train has never seen. */
  private async autre(v: Evt, e: Etat): Promise<void> {
    const { P, mur } = this, qui = (n: number) => (n < 0 ? P.etres.get("marshal") : P.etres.get(`garde${n}`));
    if (v.k === "boum") { const x = this.E(v.b), y = v.toit ? TOIT : SOL; x.va = Math.sign(xW(v.w) - x.x) * 1.3; P.plan("large", { vif: 3 }); x.geste("montre", "rire", 1.6), this.son("allumette", 0.7); await this.att(0.7); x.geste("cogne"), this.son("whoosh", 0.6); await this.att(0.45); P.boum(xW(v.w), y), this.son("explose", 0.9); const q: Etre[] = []; for (const { c, butin } of v.l) { const z = this.E(c); q.push(z), (z.choc = 1), (z.mine = "oh"), (z.tm = 2.4), (z.toit = !v.toit), (z.route = []); P.chapeau(z, 1); if (butin) this.gain(c, "bourse", -1), P.lache(butin, v.w, v.toit, z.coeur); z.va_([{ x: xW(v.w) + (Math.random() - 0.5) * 2.6, y: v.toit ? SOL : TOIT, z: v.toit ? 1.1 : 0.5, v: 6, g: "vole", arc: v.toit ? 1.2 : 2.6, fini: () => P.poussiere(z.x, z.y, 0.6, 5) }, { x: xW(v.w), y: v.toit ? SOL : TOIT, z: 0.5, v: 1.5, g: "releve" }]); } await this.att(0.4); await this.libres(q, 5); P.range(), this.fait(); x.geste("repos"), (x.va = 0); await this.att(0.6); return; }
    if (v.k === "lasso") { const a = this.E(v.b), c = this.E(v.c), s = Math.sign(c.x - a.x) || 1, y = v.toit ? TOIT : SOL; P.plan("duo", { a, b: c, vif: 3.2 }), (a.va = s * 1.2); a.geste("montre", "malin", 2.4), this.son("whoosh", 0.6, 0.8); await this.att(0.5); this.corde = { a, b: c, t: 0 }; this.son("corde_lache" as Son, 0.7); await this.att(0.4); (c.mine = "oh"), (c.tm = 2.4), (c.w = v.w), (c.route = []); c.va_([{ x: a.x + s * 0.9, y, z: 0.6, v: 9, g: "vole", arc: 0.5, a: -s * PI / 2, fini: () => (P.poussiere(c.x, y, 0.6, 5), P.chapeau(c, -s)) }]); await this.libres([c], 4); this.corde = null; this.son("chute", 0.6), c.geste("releve"), P.range(), this.fait(); a.geste("repos"), (a.va = 0); await this.att(0.6); return; }
    if (v.k === "poche") { const a = this.E(v.b), c = this.E(v.c); P.plan("duo", { a, b: c, vif: 3.4 }), this.face(a, c), (c.va = a.va), (c.regard = 0); a.geste("montre", "malin", 1.8); await this.att(0.7); P.lache(v.butin, v.w, v.toit, c.coeur), this.gain(v.c, v.butin.k, -1), this.son("papier", 0.4); await this.att(0.15); P.prend(v.butin.id, a), this.gain(v.b, v.butin.k), this.son("piece", 0.6, 1.2); await this.att(0.6); c.geste("cherche", "oh", 1.8), this.mur.chiffre(...this.ecran(a), "Volé !", "#ffe08a", 46); await this.att(1.1); (a.va = c.va = 0), a.geste("repos"), c.geste("repos"), this.fait(); return; }
    if (v.k === "vise") { const a = this.E(v.b), c = qui(v.v); if (!c) return; P.plan("duo", { a, b: c, vif: 3.6 }), this.face(a, c), this.face(c, a); if (a.toit) a.haut = -1; a.geste("vise", "malin", 1.4), this.son("barillet", 0.45); await this.att(0.8); P.feu(a, c.coeur), this.son("revolver", 0.8), a.geste("tire"); await this.att(0.09); (c.choc = 1), P.impact(c.coeur, 0.8), P.chapeau(c, Math.sign(c.x - a.x) || 1); const p = this.plaque(v.b); if (p) p.balles = v.reste; if (v.v >= 0) P.assomme(c, true), this.son("chute", 0.6), P.etoiles(c), mur.chiffre(...this.ecran(c), "Au tapis !", "#ffe08a", 46); else { c.geste("touche", "colere", 1.6), mur.chiffre(...this.ecran(c), v.recul === null ? "Il ne bouge pas" : "Il recule", "#ffe08a", 42); if (v.recul !== null) await this.att(0.5), P.chemin(c, v.recul, false), await this.libres([c], 5); } this.fait(); await this.att(0.6); (a.haut = 0), a.geste("repos"), (a.va = 0); if (v.v < 0) c.va = 0; return; }
    if (v.k === "assomme") { const a = this.E(v.c), c = qui(v.v); if (!c) return; P.plan("duo", { a, b: c, vif: 3.8 }), this.face(a, c), this.face(c, a); a.geste("cogne", "rire", 1.4); await this.att(0.42); this.son("poing", 0.9), P.impact(c.tete, 0.85), P.chapeau(c, Math.sign(c.x - a.x) || 1), P.assomme(c, true), P.etoiles(c); await this.att(0.9); a.geste("repos"), (a.va = 0); return; }
    if (v.k === "garde") { const x = qui(v.v); if (!x) return; if (x.dort) return void P.pose(x, v.w, false); P.plan("suit", { a: x, vif: 4 }), this.son("bottes_foule" as Son, 0.35); P.chemin(x, v.w, false); await this.att(0.15); await this.libres([x], 6); P.range(); return this.att(0.15); }
    if (v.k === "reveil") { const x = qui(v.v); if (!x) return; P.plan("suit", { a: x, vif: 4 }), P.assomme(x, false); await this.att(0.7); return; }
    if (v.k === "razzia") { P.plan("wagon", { w: v.w, vif: 3 }), this.son("galop", 0.6); await P.charge(["rival", "cheval", "cheval2", "cheval3"]); const m = P.modeles.get("rival"); if (m) for (let k = 0; k < 3; k++) { const x = new Etre(`rival${k}`, "rival", m, k * 5); P.etres.set(x.id, x); P.cavalier(x, k, xW(v.w) - 15 - k * 2.4, 3.7 + (k % 2) * 1.1, xW(v.w) + 2.2 - k * 2.3, 11); } P.plan("large", { vif: 2.4 }); await this.att(1.9); const r = [0, 1, 2].flatMap((k) => P.etres.get(`rival${k}`) ?? []); for (const [k, id] of v.ids.entries()) if (r.length) P.prend(id, r[k % r.length]), await this.att(0.12); if (v.ids.length) this.son("piece", 0.7); for (const x of r) P.feu(x, [xW(v.w), SOL + 1.6, 0]), this.son("revolver", 0.6, 1 + Math.random() * 0.1), await this.att(0.16); await this.att(0.5); for (const h of P.chevaux) (h.bdx = -70), (h.v = 13); void this.j.attendre(3.4).then(() => P.sansChevaux()).catch(() => 0); return; }
    if (v.k === "feu") { P.plan("wagon", { w: v.w, vif: 3 }); await this.att(0.5); P.boum(xW(v.w), SOL - 0.4), (P.brule = v.w), this.son("allumette", 0.8), this.son("incendie" as Son, 0.7); await this.att(1.3); return; }
    if (v.k === "eteint") { (P.brule = -1), this.son("extincteur" as Son, 0.4); for (let i = 0; i < 6; i++) P.poussiere(xW(v.w) + (i - 3) * 0.7, SOL + 0.6, 0.8, 3); return this.att(0.3); }
    if (v.k === "detache") { this.son("fracas" as Son, 0.8), (P.secousse = 1); P.detache(v.id), (mur.titre = { s: "Un wagon de moins", sous: "", t: 0, d: 1.8 }); await this.att(0.25); return; }
    if (v.k === "glisse") { const o = P.objets.find((x) => x.b.id === v.id); if (o) P.objets.splice(P.objets.indexOf(o), 1), P.lache(o.b, v.w, false, [o.x, o.y, o.z]); return this.att(0.2); }
    if (v.k === "train") { (P.vnoir = 2), (P.bnoir = 1), this.son("sifflet_loco", 0.6); await this.att(0.7); (mur.pile = []), mur.montre(null); await Promise.race([P.pret(e.train.map((w) => w.id), ["garde", ...e.gars.map((g) => g.h)], [this.pays(e)]), this.j.attendre(12)]); P.pays = this.pays(e), this.monte(e), (P.entree = P.sortie = 9999), this.large(true), (P.bnoir = 0), (P.bvit = 14); (mur.titre = { s: v.n === 1 ? "Deuxième train" : "Dernier train", sous: v.n === 1 ? "Un garde à bord. Une balle de plus pour chacun." : "Deux gardes, deux mallettes. Une balle de plus pour chacun.", t: 0, d: 3.2 }), this.son("loco", 0.5), this.mot(v.n === 1 ? "wh_train2" : "wh_train3", 1); await this.att(3.1); return; }
  }
  /** A long slide, on the belly. */
  private glisse(x: Etre, w: number) { const P = this.P, s = Math.sign(xW(w) - xW(x.w)); x.w = w; x.route = []; const L = abs(xW(w) - x.x); x.va_([{ x: x.x + s * 1.2, y: TOIT, z: 0.4, v: 7, g: "vole", arc: 0.9, a: s > 0 ? -PI / 2 : PI / 2 }, { x: xW(w) - s * 0.4, y: TOIT, z: 0.4, v: max(6, L / 1.2), g: "tombe", a: s > 0 ? -PI / 2 : PI / 2, fini: () => P.poussiere(x.x, TOIT, 0.4, 5) }]); }
  /** From the ground into the moving train. */
  saute(x: Etre, w: number, delai = 0) { const P = this.P; (x.w = w), (x.toit = false), (x.x = xW(w) - 2.6), (x.y = 0.1), (x.z = 4.6 + delai), (x.route = []); x.va_([{ x: xW(w) - 0.6, y: 0.1, z: 2.4, v: 5, g: "court" }, { x: xW(w), y: SOL, z: 0.5, v: 5.5, g: "saute", arc: 1.2, fini: () => (P.poussiere(x.x, SOL, 0.6, 4), this.son("pas_a", 0.5)) }]); }

  private async rate(v: De<"rate">) {
    const { mur } = this, x = this.E(v.b), c = mur.pile[mur.active]; let dit = "wh_vise_rien";
    if (v.a === "tir") { if (v.r === "vide") (dit = "wh_vide"), x.geste("vise"), await this.att(0.6), this.son("barillet", 0.8), x.geste("vide", "oh", 1.8), await this.att(1.1); else x.geste("vise", "colere", 1.2), await this.att(0.55), x.geste("cherche", "oh", 1.8), this.son("pop", 0.4, 0.7), await this.att(1.0); }
    else if (v.a === "poing") { dit = "wh_poing_rien"; x.va = 0.9; x.geste("cogne", "colere", 0.8), await this.att(0.42), this.son("whoosh", 0.6), await this.att(0.3), x.geste("tombe", "oh", 2), this.son("chute", 0.6), this.P.poussiere(x.x, x.y, x.z, 6), this.P.chapeau(x, 1); await this.att(0.8); x.geste("releve"); await this.att(0.6); x.va = 0; }
    else { dit = "wh_vole_rien"; x.geste("ramasse"), await this.att(0.7), x.geste("cherche", "oh", 1.8), this.son("couic" as Son, 0.35), await this.att(1.0); }
    if (c) c.etat = "rate"; this.son("tampon" as Son, 0.6), this.mot(dit, 0.55); await this.att(0.75); x.geste("repos");
  }
  private async tir(v: De<"tir">, e: Etat) {
    const { P } = this, a = this.E(v.b), c = this.E(v.c), haut = v.toit !== v.toitC; P.plan("duo", { a, b: c, vif: 3.6 }), this.face(a, c), this.face(c, a); a.haut = haut ? (v.toitC ? 1 : -1) : 0; a.geste("vise", "malin", 1.4), this.son("barillet", 0.45); await this.att(0.85);
    P.feu(a, c.coeur), this.son("revolver", 0.8, 0.96 + Math.random() * 0.1, this.pan(a)), a.geste("tire"); await this.att(0.09); c.choc = 1; P.impact([c.x, c.coeur[1], c.z], 0.7), c.geste("touche", "oh", 1.8); const s = Math.sign(c.x - a.x) || 1; P.chapeau(c, s), this.plomb(v.c); const p = this.plaque(v.b); if (p) p.balles = v.reste; const [x, y] = this.ecran(c); this.mur.chiffre(x, y, "Touché !", "#ff8a5a", 46);
    if (v.recul !== null) { await this.att(0.18); P.projette(c, v.recul), P.plan("duo", { a, b: c, vif: 3 }); await this.att(0.3); await this.libres([c], 5); P.range(); } else await this.att(0.6), P.etoiles(c); this.mot("wh_feu", 0.3), this.fait(); await this.att(0.6); (a.haut = 0), a.geste("repos"), (a.va = c.va = 0); if (c.g !== "repos") c.geste("repos"); void e;
  }
  private async poing(v: De<"poing">, e: Etat) {
    const { P } = this, a = this.E(v.b), c = this.E(v.c), s = Math.sign(xW(v.w) - xW(v.de)) || 1, y = v.toit ? TOIT : SOL, x0 = clamp(c.x, xW(v.de) - 1.6, xW(v.de) + 1.6); P.plan("duo", { a, b: c, vif: 3.6 }); a.va_([{ x: x0 - s * 0.95, y, z: c.z + 0.05, v: 3.4, g: "marche" }]); await this.libres([a], 3); a.va = s * (PI / 2 - 0.25), (c.va = -s * (PI / 2 - 0.25)), (c.mine = "oh"), (c.tm = 2.2); await this.att(0.15);
    a.geste("cogne", "colere", 1.2); await this.att(0.45); this.son("poing", 0.9, 0.95 + Math.random() * 0.1, this.pan(a)), P.impact([c.x - s * 0.2, c.tete[1] - 0.1, c.z], 0.85), (c.choc = 1), P.chapeau(c, s); const p = this.plaque(v.c); if (p) p.choc = 1;
    if (v.butin) { P.lache(v.butin, v.de, v.toit, c.coeur), this.gain(v.c, v.butin.k, -1), this.son("piece", 0.7), v.butin.k === "bourse" && P.pieces(c.coeur, 7); } P.projette(c, v.w), P.plan("duo", { a, b: c, vif: 3 }); await this.att(0.3); await this.libres([c], 5); P.etoiles(c), P.range(); this.mot("wh_poing", 0.3);
    if (v.garde && v.butin) { a.geste("ramasse", "malin", 1.4), await this.att(0.45), P.prend(v.butin.id, a), this.gain(v.b, v.butin.k), this.son("piece", 0.7, 1.2); await this.att(0.6); } this.fait(); await this.att(0.5); (a.va = c.va = 0), a.geste("repos"), P.range(); void e;
  }
  private async vole(v: De<"vole">) {
    const { P } = this, x = this.E(v.b), o = P.oubjet(v.butin.id), y = v.toit ? TOIT : SOL; P.plan("suit", { a: x, vif: 3.4 }); if (o && abs(o[0] - x.x) > 0.35) x.va_([{ x: o[0] - 0.18, y, z: 0.62, v: 3.6, g: "marche" }]); await this.libres([x], 3); x.geste("ramasse", "malin", 1.6); await this.att(0.5); P.prend(v.butin.id, x), this.gain(v.b, v.butin.k), this.son(v.butin.k === "bourse" ? "piece" : v.butin.k === "bijou" ? "bing" : "revele", 0.7); await this.att(0.4); P.pieces(x.coeur, 6); const [a, b] = this.ecran(x);
    this.mur.chiffre(a, b, v.butin.k === "bourse" ? "Une bourse" : v.butin.k === "bijou" ? "Un bijou !" : "La mallette !", "#ffe08a", 44); this.fait(), this.mot(v.butin.k === "mallette" ? "wh_mallette" : v.butin.k === "bijou" ? "wh_bijou" : "wh_vole", v.butin.k === "mallette" ? 0.9 : 0.25); await this.att(0.7); P.range();
  }
  /** The marshal's; or the passengers'. */
  private async balle(v: De<"balle">) {
    const { P } = this, c = this.E(v.c), voyageurs = v.d === "revolte", m = (v.d === "garde" ? P.etres.get(`garde${v.v}`) : null) ?? P.etres.get("marshal")!;
    if (v.d === "foudre" || v.d === "embuscade" || v.d === "gang") {
      this.large(); await this.att(v.d === "foudre" ? 0.35 : 0.12); if (v.vide) return void (this.mur.chiffre(...this.ecran(c), "Clic", "#dcd2c0", 46), await this.att(0.4)); const [x, y] = this.ecran(c, 1.6);
      if (v.d === "foudre") (this.foudre = { x, y, t: 0 }), P.tonnerre(), this.son("orage", 0.8, 1.1), P.impact(c.tete, 1, [0.75, 0.86, 1]); else this.son("ricoche" as Son, 0.6, 0.9 + Math.random() * 0.2), P.grain({ k: 0, x: c.x + 4, y: c.y + 5, z: 6, s: 0.2, vx: -30, vy: -30, vz: -40, vie: 0.13, c: [1, 0.86, 0.5] }), P.impact(c.coeur, 0.7); (c.choc = 1), c.geste("touche", "oh", 1.6), P.chapeau(c, -1), this.plomb(v.c), this.mur.chiffre(x, y - 60, "Touché !", "#ff8a5a", 44); return this.att(v.d === "foudre" ? 0.8 : 0.45);
    } if (voyageurs) P.plan("wagon", { w: v.w, vif: 4 }); else P.plan("duo", { a: m, b: c, vif: 4 }); await this.att(0.35);
    if (voyageurs) { const g = [...P.etres.values()].find((e) => e.id === `gens${v.w}`); g?.geste("vise", "colere", 1); await this.att(0.35); const de: V3 = g ? [g.x, g.coeur[1], g.z] : [xW(v.w) - 1.6, SOL + 1.7, -1.2]; if (!v.vide) P.impact(de, 0.35, [1, 0.9, 0.5]), this.son("revolver", 0.7, 1.15); g?.geste("assis"); }
    else { this.face(m, c); if (v.d === "toit") m.haut = 1, (m.va = 0); m.geste("vise", "colere", 1.4); await this.att(0.5); if (!v.vide) P.feu(m, c.coeur), this.son("revolver", 0.85, 0.85, this.pan(m)), m.geste("tire"); }
    if (v.vide) { this.son("barillet", 0.8); this.mur.chiffre(...this.ecran(c), "Clic", "#dcd2c0", 46); } else { await this.att(0.08); (c.choc = 1), P.impact(c.coeur, 0.7), c.geste("touche", "oh", 1.6), P.chapeau(c, c.x > m.x ? 1 : -1), this.plomb(v.c); this.mur.chiffre(...this.ecran(c), "Touché !", "#ff8a5a", 46); if (v.d === "rencontre") this.mot("wh_rencontre", 0.4); }
    await this.att(v.d === "rencontre" ? 0.55 : 0.75); m.geste("repos"), (m.haut = 0), (m.va = c.va = 0); if (c.g === "touche") c.geste("repos");
  }
  private async evenement(v: De<"evenement">, e: Etat) {
    const { P, mur } = this; mur.montre(null); this.large(); if (v.id === "ronde") { (mur.invite = "La ronde des gardes"), this.son("sifflet_prof" as Son, 0.35); return this.att(0.9); } if (v.id === "marshal" && coop(e) && e.n) { (mur.invite = "Le marshal avance"), this.son("eperons", 0.7); return this.att(0.8); } mur.evenement = { id: v.id, t: 0, d: 3.4 / this.allure }; this.son("cloche", 0.6); const mots: Record<string, string> = { marshal: "wh_patience", potence: "wh_potence", frein: "wh_frein", mallette: "wh_seconde", revolte: "wh_revolte", tire: "wh_poches", vengeance: "wh_vengeance", otage: "wh_otage", sable: "wh_sable", pont: "wh_pont", canyon: "wh_canyon", cheval: "wh_cheval", gang: "wh_gang", feu: "wh_feu_w", gare: "wh_arret", orage: "wh_orage", mine: "wh_mine", attelage: "wh_attelage", embuscade: "wh_embuscade" }; this.mot(mots[v.id], 1); await this.att(2.1);
    if (v.id === "sable") this.ciel("214,146,84", 1.5, 1), this.son("vent_toit", 0.8, 1.2); else if (v.id === "pont") (P.pont = [16, 100]), this.son("loco", 0.5, 0.8), (P.secousse = 0.8), await this.att(1.6); else if (v.id === "canyon") P.tunnel(true), this.son("claque_porte" as Son, 0.5), void this.j.attendre(1.1).then(() => P.tunnel(false)).catch(() => 0), await this.att(0.6); else if (v.id === "gare") (P.bvit = 0), this.son("frein_loco", 0.6), this.son("cloche", 0.5); else if (v.id === "orage") this.ciel("26,30,64", 1.35), P.tonnerre(), this.son("orage", 0.6); else if (v.id === "mine") P.tunnel(true), this.son("sifflet_loco", 0.5, 0.8); else if (v.id === "gang" || v.id === "cheval") this.son("galop", 0.4);
    if (v.id === "frein") (P.bvit = 2.5), this.son("frein_loco", 0.8), (P.secousse = 1), void this.j.attendre(3).then(() => (P.bvit = 14)).catch(() => 0); if (v.id === "potence") this.son("whoosh", 0.8, 0.7), (P.secousse = 0.6); if (["tire", "vengeance", "otage"].includes(v.id)) (P.bvit = 0), this.son("frein_loco", 0.6), this.son("vapeur" as Son, 0.5); if (v.id === "marshal" || v.id === "vengeance") this.son("eperons", 0.7); await this.att(0.9); void e;
  }
  // --- Rounds ---------------------------------------------------------------------------------------------------------------------------------------
  /** A new country: the train goes through the mountain, and comes out somewhere else. */
  async passe(p: PaysId) { const { P } = this; if (P.pays === p) return; this.large(); if (P.dedans) { if (P.sortie > 900) P.decor(p), P.tunnel(false); else P.decor(p); return; } P.tunnel(true), this.son("sifflet_loco", 0.5); await this.jusqua(() => P.entree < xW(P.n - 1) - 6, 7); P.decor(p), P.tunnel(false); await this.jusqua(() => P.sortie < 900 && P.sortie < 2, 3); }
  private async manche(v: De<"manche">, e: Etat) { (this.mur.pile = []), this.mur.montre(null); this.ambiance(musiquesH.plan); const p = this.pays(e, v.n); void this.P.pret([], [], [p]); await this.passe(p); this.der = -1; }
  /** The round, held up; once per round. */
  async programme(e: Etat) { if (this.der === e.n) return; this.der = e.n; const { mur } = this, m = mancheE(e); this.synchro(e); mur.tour = 0; mur.programme = { m, n: e.n, sur: e.manches.length, t: 0 }; this.son("papier", 0.6), this.son("cloche", 0.4); if (e.n) this.mot(m.gare ? "wh_gare" : "wh_manche", 0.9); await this.att(m.ev ? 5 : 4); mur.programme = null; this.son("carte", 0.5); await this.att(0.2); }
  private async tour(v: De<"tour">, e: Etat) {
    const { P, mur } = this; if (v.i === 0) await this.programme(e); mur.tour = v.i; if (v.t === "tunnel") P.tunnel(true), this.son("sifflet_loco", 0.5); else if (P.dedans && e.mine !== e.n) P.tunnel(false); this.large(); if (v.t !== "plein") { mur.titre = { s: TOURS[v.t].nom, sous: TOURS[v.t].dit, t: 0, d: 2.2 }; if (v.t === "double") this.son("sifflet_loco", 0.5, 1.15), (P.bvit = 20); this.mot(`wh_${v.t}`, 0.45); await this.att(1.7); } if (v.t !== "double") P.bvit = 14;
  }

  // --- The opening -------------------------------------------------------------------------------------------------------------------------------------
  async film(e: Etat, dit: (id: string) => Promise<void>, passe: () => boolean) {
    const { P, mur } = this, n = e.gars.length; (mur.nu = true), (P.intro = true); P.noir = P.bnoir = 1; P.pays = "couchant"; this.monte(e); e.gars.forEach((_, b) => { const x = this.E(b); (x.vu = false), (x.w = -1); }); const l = e.gars.map((g) => g.h); P.bvit = P.vit = 15; const attend = async (s: number) => { let t = 0; await this.j.jusqua(() => (t = this.j.temps, passe()), s); void t; };
    // The desert, and something far away that smokes.
    P.cadre = "libre"; P.libre = { o: [58, 4.2, 26], v: [12, 5.2, 0], f: 0.62 }; P.cam = { o: [74, 2.2, 30], v: [24, 6.5, 0], f: 0.7 }; P.vif = 0.42; (P.bnoir = 0), (P.vnoir = 0.9); this.ambiance(musiquesH.titre), this.son("sifflet_loco", 0.35, 0.9); if (!passe()) void dit("wh_desert"); await attend(6.2);
    if (!passe()) { P.vif = 0.7; P.libre = { o: [13, 1.8, 9.5], v: [2.2, 3.1, 0], f: 0.7 }; this.son("loco", 0.5); await attend(3.2); }
    // Those who have been waiting for it; one horse each.
    if (!passe()) { const ch = ["cheval", "cheval2", "cheval3"]; await Promise.race([P.charge(ch), this.j.attendre(4)]); P.chevaux = e.gars.flatMap((_, b) => { const c = P.modeles.get(ch[b % 3]) ?? P.modeles.get("cheval"); if (!c) return []; const x = this.E(b), q = new Etre(`cheval${b}`, c.nom, c, b * 3); (q.ech = 1.15), (q.fond = q.g = "court"), P.etres.set(q.id, q); (x.vu = true), (x.fond = x.g = "selle"); return [{ e: x, c: q, dx: 4 - b * 4.4, z: 6.4 + (b % 2) * 1.2 }]; }); P.vif = 9; void dit("wh_bande");
      for (let b = 0; b < n && !passe(); b++) { const h = P.chevaux[b]; if (!h) break; P.libre = { o: [h.dx + 3.4, 2.5, h.z + 5.0], v: [h.dx - 1.0, 2.4, h.z], f: 0.6 }; P.cam = { ...P.libre, o: [h.dx + 4.2, 2.2, h.z + 5.4] }; P.vif = 1.4; mur.carton = { h: l[b], t: 0, d: 2.5 }; this.son("galop", 0.4), this.son("fouet", 0.35); await attend(2.55); } mur.carton = null; }
    // Aboard.
    if (!passe()) { P.vif = 1.6; P.libre = { o: [xW(P.n - 1) / 2 + 8, 4.4, 17], v: [xW(P.n - 1) / 2 + 1, 3, 0], f: 0.62 }; void dit("wh_monte"); for (let b = 0; b < n; b++) { const x = this.E(b), g = e.gars[b]; P.chevaux = P.chevaux.filter((c) => c.e !== x); this.saute(x, g.w || P.n - 1 - (b % 2), 0); this.son("whoosh", 0.4); await attend(0.35); } await this.jusqua(() => passe() || e.gars.every((_, b) => this.E(b).libre), 5); }
    P.chevaux = []; [...P.etres.keys()].filter((k) => k.startsWith("cheval")).forEach((k) => P.etres.delete(k)); e.gars.forEach((g, b) => { const x = this.E(b); (x.vu = e.etape !== "place"), P.pose(x, g.w, g.toit); }); P.range(passe());
    // The poster.
    P.vif = 1.1; P.plan("avant", { vif: 1.2 }); mur.titre = { s: "WESTERN HEIST", sous: "Le dernier train pour l’enfer", t: 0, d: 4.2, gros: true }; this.son("sifflet_loco", 0.8), this.son("boum", 0.5); await attend(4.1); mur.titre = null; (mur.nu = false), (P.intro = false), this.large(passe()); if (!passe()) await attend(1);
  }
  /** At the terminus: they are all on the platform, and one of them is pleased. */
  gare(e: Etat, gagnants: number[]) { const { P } = this; P.decor("ville"); (P.bvit = P.vit = 0), (P.entree = P.sortie = 9999); e.gars.forEach((g, b) => { const x = this.E(b), n = e.gars.length; (x.vu = true), (x.w = -1), (x.route = []), (x.x = -2 + (b - (n - 1) / 2) * 1.7), (x.y = 0.05), (x.z = 4.2), (x.va = x.a = 0), x.geste(gagnants.includes(g.j) ? "gagne" : "perd", gagnants.includes(g.j) ? "rire" : "oh", 999); }); P.cadre = "libre"; P.libre = { o: [-2, 3.1, 14], v: [-2, 2.4, 0], f: 0.62 }; P.cam = P.libre; }
  /** Only the winners, close. */
  podium(e: Etat, j: number) { const x = this.E(e.joueurs[j].gars[0]); if (x && e.joueurs.length < 4) (this.P.vif = 1.2), (this.P.libre = { o: [x.x + 2.2, 2.3, x.z + 6.4], v: [x.x + 2.0, 1.75, x.z], f: 0.6 }); }
  nomB(h: BanditId) { return BANDITS[h].nom; }
}
