// The stage manager: takes what the rules say has happened, one thing after the other, and has it played. Nothing is decided here.
import type { Jeu } from "../jeu";
import { clamp, floor, max, min, random, type G } from "../pinceau";
import type { Son } from "../sono";
import { adversaire, DONS } from "./betes";
import { FX, type V3 } from "./grave3d";
import { HEROS, type HerosId } from "./heros";
import { Mur, type Pancarte } from "./mur";
import { NOM_C, type Noeud } from "./noeuds";
import { chapitre, objet, type Adv, type Etat, type Evt, type Face, type Trait } from "./regles";
import { caseDe, Scene, type Etre } from "./scene";
import type { LieuG } from "./salles";
import type { Musique } from "../sono";

/** Where the prisoners stand, by how many they are; then what faces them. */
const RANG: Record<number, [number, number][]> = { 1: [[-1.3, 0.4]], 2: [[-1.0, 0.75], [-2.05, -0.3]], 3: [[-0.8, 0.8], [-1.65, -0.45], [-2.5, 0.75]], 4: [[-0.75, 0.7], [-1.45, -0.4], [-2.15, 0.85], [-2.85, -0.45]] }, FACE: Record<number, [number, number][]> = { 1: [[2.25, -0.1]], 2: [[1.6, 0.55], [3.05, -0.5]], 3: [[1.35, 0.75], [2.45, -0.5], [3.45, 0.6]], 4: [[1.2, 0.8], [2.05, -0.55], [2.95, 0.75], [3.75, -0.5]] };
const TROUS: Partial<Record<HerosId, 1>> = { erudit: 1, chasseur: 1, alchimiste: 1 }, MARCEL: [number, number] = [-3.8, 0.35];
/** Each beast has one voice; some share it, an octave apart. */
const CRI: Record<string, [Son, number]> = { rats: ["raclement", 1.9], sergent: ["os", 0.9], goule: ["rale", 1.1], tisseuse: ["pen_cri2", 1.2], chevalier: ["epee", 0.8], contrefort: ["dalle", 0.7], gargouille: ["raclement", 0.8], aveugle: ["murmures", 1], spectre: ["gemit", 1], loup: ["grogne", 0.9], armure: ["vis_ch_clefs", 0.8], dechu: ["murmures", 0.7], tourmenteur: ["corde_grince", 0.8], mimique: ["machoire", 0.8], egout: ["deborde", 0.7], ossuaire: ["os", 0.6], chauves: ["couine", 1.3], charognard: ["poule", 0.55], vouivre: ["spray", 1], cuisinier: ["hache", 1], pantin: ["claquettes", 0.8], pleureuse: ["pen_pleure", 1], racine: ["ecroule", 1.2], bolet: ["pet_fantome", 0.8], follet: ["hululement", 1.4], ange: ["lustre_tombe", 1], crapaud: ["croque", 0.5], ver: ["raclement", 0.55], grimoires: ["papier", 0.8], veilleur: ["tampon", 1], geolier: ["vis_ch_clefs", 0.7], dogues: ["grogne", 0.7], reflets: ["verre", 0.6], servant: ["os", 1.2], roi: ["pen_cri1", 0.6], reine: ["cri_salon", 0.8], bourreau: ["rugit", 0.8], dragon: ["rugit", 0.6], archiviste: ["murmures", 0.6], devoreur: ["rugit", 0.45], peste: ["rale", 0.6], porte: ["verrou", 0.5] } as never;
/** One card that goes from one place to another. */
/** Each lord has a tune of their own. */
const CHEFS: Record<string, Musique> = { roi: "monstre", reine: "esprit", bourreau: "guet", dragon: "cavale", archiviste: "suspects", devoreur: "pcombles", peste: "torche", porte: "rituel" };
export const musiques: { calme: Musique[]; lutte: Musique[]; chef: Musique; titre: Musique; mort: Musique; libre: Musique } = { calme: ["veillee", "crepuscule"], lutte: ["bataille", "traque"], chef: "monstre", titre: "rituel", mort: "soussol", libre: "aube" };

export class Mise {
  readonly mur = new Mur(); readonly sc: Scene; readonly j: Jeu; e: Etat | null = null; /** Somebody would like it to go faster. */ vite = false; /** Where the voice for that sentence is. */ voix: (s: string) => string | null = () => null; /** Marcel, in passing. */ mot: (o: string, p?: number) => void = () => {};
  private la: "" | "la" = ""; dedans = ""; private nb = 0; fini = false;
  constructor(j: Jeu, sc: Scene) { (this.j = j), (this.sc = sc), (sc.ouMontre = (q) => { const o = this.mur.ou(q); return [o.x + o.w / 2, 672]; }), (sc.bruit = (n, v, p) => this.son(n, v ?? 1, 1, p ?? 0)); }
  son(n: Son, vol = 1, rate = 1, pan = 0, apres = 0) { this.j.sono.jouer(n, { vol, rate, pan, apres }); }
  att(s: number) { return this.j.attendre(s); }
  H(q: number) { return this.sc.etres.get(`h${q}`); }
  B(i: number) { return this.sc.etres.get(`b${i}`); }
  private P(i: number) { return this.mur.ennemis.find((x) => x.id === `b${i}`); }
  get lui() { return this.sc.etres.get("marcel"); }
  private get n() { return this.e?.gens.length ?? 2; }
  dessine(g: G) { this.sc.dessine(g, 1600, 900), this.mur.peins(g, this.sc); }
  maj(dt: number) { const p = this.j.sono.parole; if (this.mur.recit && this.dit && p?.id === this.dit) this.mur.recit.u = p.u; this.sc.maj(dt), this.mur.maj(dt); }
  private dit = "";

  // --- What is on the cards ------------------------------------------------------------------------------------------------
  /** Exactly what the rules say: only when nothing is left to be played. */
  synchro(e: Etat, qui: string[][] = []) {
    this.e = e; const m = this.mur; if (m.cartes.length !== e.gens.length) m.cartes = e.gens.map((p, q) => ({ h: p.h, qui: qui[q] ?? [], pv: p.pv, vpv: p.pv, max: p.max, sac: [], maux: [], choc: 0, gain: 0, signe: "", pare: 0, ouvre: false, mort: false, vise: false, pas: false }));
    e.gens.forEach((p, q) => { const c = m.cartes[q]; (c.pv = p.pv), (c.max = p.max), (c.sac = p.sac.map((x) => ({ o: x.o, u: x.u }))), (c.maux = p.maux.map((x) => ({ ...x }))), (c.vise = !!e.combat && e.combat.vise === q); });
    (m.n = e.combat?.boss ? 1e3 : e.etape === "porte" ? e.n + 1 : e.n), (m.total = e.total), (m.rang = e.rang), (m.mode = e.mode), (m.apres = e.su ? `Derrière : ${NOM_C[e.su as keyof typeof NOM_C].toLowerCase()}` : "");
    e.combat?.l.forEach((b, i) => { const p = this.P(i); if (p && !b.mort && p.s.filter((x) => !x.part).map((x) => x.t).join("") !== b.s.join("")) this.symboles(p, b.s); p && (p.nul = e.combat!.nul); });
  }
  signes(f: (q: number) => "" | "pret" | "repos" | "attend") { this.mur.cartes.forEach((c, q) => (c.signe = f(q))); }
  private symboles(p: Pancarte, s: readonly Trait[]) { p.s = s.map((t) => ({ t, k: 0, part: 0 })); }

  // --- Going somewhere --------------------------------------------------------------------------------------------------------
  async noir(oui: boolean, v = 2.6) { (this.sc.vnoir = v), (this.sc.bnoir = oui ? 1 : 0); await this.j.jusqua(() => (oui ? this.sc.noir > 0.99 : this.sc.noir < 0.02), 1.2); }
  /** Everything that may stand in the next room, fetched while they talk. */
  prepare(e: Etat): Promise<void> { const id = e.pile[0]; if (!id) return this.sc.pret(`g_${e.gardien}` as LieuG, [e.gardien, "servant"]); const c = chapitre(id), l = new Set<string>(c.la ? [c.la] : []); const va = (x?: Noeud) => { if (!x) return; if (x.k === "recit") va(x.suite); else if (x.k === "choix") x.l.forEach((o) => va(o.fait)); else if (x.k === "combat") x.l.forEach(([b]) => l.add(b)), va(x.gagne), va(x.fuite); else va(x.oui), va(x.non); }; va(c.noeud); l.delete("reflets"), l.has("coffre") && (l.delete("coffre"), l.add("mimique")); return this.sc.pret(c.lieu, [...l]); }
  /** Everybody, at their place; or a little behind, about to walk there. */
  pose(gens: readonly { h: HerosId; pv: number }[], recul = 0, a = 1.05) { const l = RANG[gens.length] ?? RANG[4]; [...this.sc.etres.keys()].forEach((k) => this.sc.ote(k)); gens.forEach((p, q) => { const [x, z] = l[q], e = this.sc.heros(`h${q}`, p.h, x - recul, z, a); e && recul && e.va(x, z, 1.9); }); const m = this.sc.marcel(MARCEL[0] - recul, MARCEL[1], 0.9); m && recul && m.va(...MARCEL, 1.9); this.nb = 0; }
  chez(q: number): [number, number] { return (RANG[this.n] ?? RANG[4])[q]; }
  ambiance(k: "calme" | "lutte" | "chef" | "titre") { const g = k === "chef" && this.e ? CHEFS[this.e.gardien] : undefined, l = g ?? musiques[k], n = Array.isArray(l) ? l[this.e ? (this.e.n + this.e.vus.length) % l.length : 0] : l; this.j.sono.musique(n); }
  /** Back from a page that was closed: the room, and what was left standing in it. */
  async reprend(e: Etat) {
    this.e = e; const { sc, mur } = this, c = e.combat, id = e.vus[e.vus.length - 1], lieu = (c?.boss ? `g_${e.gardien}` : id ? chapitre(id).lieu : "cellules") as LieuG; await Promise.race([Promise.all([sc.pret(lieu, ["marcel", ...e.gens.map((p) => p.h), ...(c?.l.map((b) => b.b).filter((b) => b !== "reflets") ?? [])]), this.prepare(e)]), this.att(12)]);
    (mur.cartes = []), (mur.ennemis = []), (mur.nu = false), this.pose(e.gens), sc.entre(lieu, e.n * 7), this.synchro(e); if (c) { this.nb = c.l.length; const p = FACE[min(4, c.l.length)]; c.l.forEach((b, i) => { if (b.mort) return; const [x, z] = c.boss ? [2.35, -0.35] : p[min(3, i)]; this.dresse(i, b, x, z); }); this.ambiance(c.boss ? "chef" : "lutte"); c.des.forEach((d, q) => d && e.etape === "frappe" && this.lance(q, d.f, q, e.gens.length)); } else this.ambiance("calme"); await this.noir(false);
  }
  /** In front of the next door. */
  async seuil(e: Etat) { if (this.sc.lieu === "seuil") return; this.mur.recit = this.mur.choix = this.mur.epreuve = this.mur.butin = null; await this.noir(true); await Promise.race([this.sc.pret("seuil"), this.att(6)]); this.mur.ennemis = [], this.pose(e.gens, 1.4), this.sc.entre("seuil", e.n + 1), this.ambiance("calme"), this.pas(3); await this.noir(false); }
  private pas(n: number) { for (let i = 0; i < n; i++) this.son(i % 2 ? "vis_pas" : "vis_pas2", 0.3, 0.8 + 0.2 * random(), -0.4 + 0.2 * i, i * 0.33); }

  // --- What is told ------------------------------------------------------------------------------------------------------------
  async conte(s: string, plus = 0) {
    const id = this.voix(s), m = this.lui; this.vite = false; this.mur.dis(s), m?.geste("parle"); let fini = false; this.dit = id ?? ""; if (id) void this.j.sono.dire(id).then(() => (fini = true));
    await this.j.jusqua(() => fini || this.vite, id ? 40 : 1.4 + s.length / 18); if (this.vite) this.j.sono.tais(); (this.dit = ""), this.mur.recit && ((this.mur.recit.fini = true), (this.mur.recit.u = undefined)), m?.geste("repos"); await this.j.jusqua(() => this.vite, 0.35 + plus);
  }

  // --- One thing after the other --------------------------------------------------------------------------------------------------
  /** Takes the first of the list, and whatever comes with it. */
  async joue(f: Evt[], e: Etat): Promise<void> {
    this.e ??= e; const x = f.shift()!, { mur, sc } = this, c = (q: number) => mur.cartes[q];
    switch (x.k) {
      case "va": return this.son("tic", 0.35, 0.8);
      case "avance": if (x.n) mur.annonce(x.n > 0 ? "Un raccourci" : "Vous tournez en rond", x.n > 0 ? "#f3d58c" : "#e98a6a"), this.son(x.n > 0 ? "trouvaille" : "recule", 0.7), await this.att(1.3); return;
      case "ouvre": return this.ouvre(x.q);
      case "salle": return this.salle(x.id, e);
      case "gardien": return this.gardien(x.b, e);
      case "recit": return this.conte(x.s, x.fx ? 0 : 0.5);
      case "choisi": if (mur.choix) (mur.choix.pris = x.i), (mur.choix.tp = 0), (mur.invite = ""), this.son("tampon", 0.7), await this.att(1.0), (mur.choix = null); mur.recit = null; return;
      case "repos": { const h = this.H(x.q); h?.geste("assis"), (c(x.q).signe = "repos"), this.son("inspire", 0.5, 0.9); return; }
      case "des": return this.des(x.l, e);
      case "relance": case "change": this.lance(x.q, x.f, 0, 1), this.son("des_roulent", 0.6, 1.2), await this.att(1.35), x.f.d && this.leve(x.q); return;
      case "combat": return this.combat(x.l, x.boss, e);
      case "tour": sc.des.forEach((d) => (d.fini ||= 0.01)), mur.cartes.forEach((k) => (k.vise = false)), mur.ennemis.forEach((p) => (p.nul = null)); for (let q = 0; q < this.n; q++) { const h = this.H(q); if (h?.fond === "assis") h.geste("leve"); h && (h.fond = "alerte"); } sc.regarde("large"); if (x.n > 1) await this.att(0.35); return;
      case "don": return this.don(x, e, f);
      case "pousse": { const p = this.P(x.b); if (p) { const i = p.s.findIndex((s) => !s.part && "FRS".indexOf(s.t) > "FRS".indexOf(x.t)); p.s.splice(i < 0 ? p.s.length : i, 0, { t: x.t, k: 0, part: 0 }); } this.son("pop", 0.5, 0.6), await this.att(0.4); return; }
      case "arrive": { this.nb = max(this.nb, x.b + 1); await sc.charge(["servant"]).catch(() => 0); const l = this.vivants().length, [a, z] = FACE[4][min(3, l)]; this.dresse(x.b, x.l, a, z), this.son("os", 0.9, 0.8, 0.4), await this.att(0.9); return; }
      case "frappe": return this.frappe(x, f);
      case "esquive": return this.esquive(x.q, x.b);
      case "tombe": return this.tombe(x.b);
      case "victoire": return this.victoire(e);
      case "riposte": return this.riposte(x, f, e);
      case "pare": this.pare(x.q), await this.att(0.4); return;
      case "pv": this.pv(x.q, x.n); while (f[0]?.k === "pv" && (f[0].n > 0) === (x.n > 0)) { const y = f.shift() as typeof x; this.pv(y.q, y.n); } await this.att(x.n < 0 ? 0.75 : 0.6); return;
      case "mal": { const k = c(x.q); (k.maux = k.maux.filter((m) => m.k !== x.m)), x.n && k.maux.push({ k: x.m, n: x.n }); if (!x.n) return; const h = this.H(x.q), t: V3 = x.m === "beni" ? [1.4, 1.1, 0.5] : x.m === "poison" ? [0.5, 0.9, 0.25] : x.m === "maudit" ? [0.7, 0.3, 0.9] : [1.1, 0.5, 0.2], o = mur.ou(x.q); mur.chiffre(o.x + o.w / 2, 700, { beni: "Béni", poison: "Empoisonné", maudit: "Maudit", fievre: "Fiévreux" }[x.m], x.m === "beni" ? "#ffe28a" : x.m === "poison" ? "#a8d868" : "#cf9af0", 46), h && (x.m === "beni" ? sc.soigne(h, t) : (sc.fumee(h.coeur, t, 10, 0.4), h.geste("touche"))), this.son(x.m === "beni" ? "clochette" : "vomit", x.m === "beni" ? 0.7 : 0.35, 0.8), await this.att(0.8); return; }
      case "objet": { const h = this.H(x.q); mur.brandit(x.q, x.o), h?.geste("lance"), h && sc.brille(h.tete, 4, [2, 1.5, 0.8], 0.5), this.son("trouvaille", 0.6, 1.1), await this.att(0.85); return; }
      case "use": { const k = c(x.q), i = k.sac.findIndex((s) => s.o === x.o); if (i >= 0) k.sac.splice(i, 1); return; }
      case "butin": (mur.recit = null), (mur.butin = { l: [...x.l], t: 0, pris: new Map() }), this.son("revele", 0.7), sc.regarde("nous", [this.chez(0)[0] + 0.9, 1.25, 0.4], 1.6), await this.att(0.7 + 0.25 * x.l.length); return;
      case "prend": { const i = this.trouve(x.o); if (i >= 0) mur.butin!.pris.set(i, { q: x.q, t: 0 }); this.son("pose", 0.7), this.H(x.q)?.geste("lance"), await this.att(0.62), c(x.q).sac.push({ o: x.o, u: objet(x.o).u }), (c(x.q).gain = 1), await this.att(0.15); return; }
      case "perd": { const i = this.trouve(x.o), k = c(x.q), s = k.sac.findIndex((y) => y.o === x.o); if (s >= 0) { k.sac.splice(s, 1), mur.vole(x.o, x.q, null), this.son("dechire", 0.4, 0.8); } else if (i >= 0) mur.butin!.pris.set(i, { q: -1, t: 0 }), this.son("tombe_loin", 0.4, 1.4); await this.att(0.5); return; }
      case "donne": { const a = c(x.q), b = c(x.sur), i = a.sac.findIndex((y) => y.o === x.o); i >= 0 && a.sac.splice(i, 1), mur.vole(x.o, x.q, x.sur), this.son("carte", 0.6), await this.att(0.6), b.sac.push({ o: x.o, u: objet(x.o).u }); return; }
      case "su": (mur.apres = `Derrière : ${NOM_C[x.s as keyof typeof NOM_C].toLowerCase()}`), mur.annonce(NOM_C[x.s as keyof typeof NOM_C], "#a9c4e8", 1.8), this.son("revele", 0.6, 0.8), await this.att(1.2); return;
      case "essai": mur.annonce(x.ok ? "Réussi" : "Raté", x.ok ? "#f3d58c" : "#ff6a4a", 1.25), this.son(x.ok ? "bon" : "faux", 0.7, 0.8), (x.l.length ? x.l : x.ok ? [...mur.cartes.keys()] : []).forEach((q) => { const h = this.H(q); h && sc.onde(h.coeur, [1.2, 0.95, 0.45], 0.7); }), await this.att(1.05), sc.des.forEach((d) => (d.fini ||= 0.01)), (mur.epreuve = null), (mur.jeu = null); return;
      case "fuite": mur.annonce("Fuyez", "#f3d58c", 1.2), this.pas(6), mur.cartes.forEach((_, q) => { const h = this.H(q); h?.va(-6.5, h.z, 4.6); }), this.lui?.va(-7.5, 0.4, 4.6), await this.att(0.9), await this.noir(true), (mur.ennemis = []), this.vivants().forEach((b) => sc.ote(b.id)), this.pose(e.gens), await this.noir(false); return;
      case "phase": { const p = this.P(0), b = this.B(0); (sc.eclair = 1), (sc.secousse = 1), this.son("tonnerre", 0.9), b?.geste("surgit"), sc.regarde("chef", b ? [b.x, b.h * 0.55, b.z] : null, 6), (mur.titre = { s: "Il n’a pas fini", sous: "", t: 0, d: 2 }), await this.att(1.1), p && this.symboles(p, x.s), this.son(...(CRI[p ? e.gardien : ""] ?? ["rugit", 0.6])), await this.att(1.2), sc.regarde("large"); return; }
      case "fin": return x.issue === "mort" ? this.mort(x.q ?? 0) : this.dehors(e);
    }
  }
  private trouve(o: string) { const b = this.mur.butin; return b ? b.l.findIndex((x, i) => x === o && !b.pris.has(i)) : -1; }
  private vivants(): Etre[] { return Array.from({ length: this.nb }, (_, i) => this.B(i)).filter((b): b is Etre => !!b && !b.mort); }

  // --- Doors ------------------------------------------------------------------------------------------------------------------------
  private async ouvre(q: number) {
    const { sc, mur } = this, h = this.H(q); (mur.invite = ""), (mur.apres = ""), mur.cartes.forEach((c, i) => ((c.pas = i === q), (c.signe = "")));
    h?.va(0.55, -1.75, 2.6), sc.regarde("porte", [0.75, 1.3, -2.2], 2.2), this.pas(3); await this.j.jusqua(() => !h || h.arrive, 1.7); if (h) (h.ba = Math.PI - 0.25), h.geste("pousse"); this.son("poignee", 0.6, 0.8); await this.att(0.35); this.son("pen_porte", 0.8, 0.72, 0.1), (sc.bporte = 1), (sc.blumiere = 1.15); await this.att(0.95); this.mot("och_seuil", 0.16); await this.noir(true, 1.9);
  }
  private async salle(id: string, e: Etat) {
    const { sc, mur } = this, c = chapitre(id); this.dedans = id; await Promise.race([this.prepare({ ...e, pile: [id] }), this.att(9)]); this.pose(e.gens, 2.2), sc.entre(c.lieu, e.n * 7 + e.r % 97), (this.la = "");
    if (c.la) { const p = c.la === "colporteur" || c.la === "vieux", b = p ? sc.passant("la", c.la, 1.9, 0) : sc.bete("la", c.la === "coffre" ? "mimique" : c.la, 2.25, -0.1, 7, e.gens.map((g) => g.h)); if (b) this.la = "la"; }
    (mur.titre = { s: c.titre, sous: "", t: 0, d: 2.7 }), (mur.n = e.n), this.son("pen_claque", 0.45, 0.7), this.pas(4), void this.noir(false, 1.5); this.ambiance("calme"); await this.att(1.9); const l = this.la && sc.etres.get("la"); if (l && c.la !== "coffre") (l.regard = -0.3), sc.regarde("eux", [l.x, l.y + l.h * 0.55 + (l.h > 2.4 ? 0.2 : 0), l.z], 1.5); else sc.regarde("marcel", [MARCEL[0], 1.4, MARCEL[1]], 1.3); mur.cartes.forEach((k) => (k.pas = false)); await this.conte(c.recit); sc.regarde("large", null, 1.8);
  }

  // --- Dice ----------------------------------------------------------------------------------------------------------------------------
  private lance(q: number, f: Face, i: number, n: number) { const h = this.e!.gens[q].h, d = HEROS[h].de, l = d.map((_, k) => k).filter((k) => d[k].t === f.t && !!d[k].d === !!f.d), k = l.length ? l[floor(random() * l.length)] : 0, cases = d.map(caseDe); if (!l.length) cases[0] = caseDe(f); this.sc.jette(q, `h${q}`, cases, k, i, n); this.H(q)?.geste("lance"); }
  private async des(l: [number, Face][], e: Etat) {
    void e; this.sc.des = [], (this.mur.invite = ""), l.forEach(([q, f], i) => this.lance(q, f, i, l.length)), this.mur.cartes.forEach((c) => c.signe !== "repos" && (c.signe = "")), this.son("des_roulent", 0.95, 1, 0), l.length > 2 && this.son("des_roulent", 0.6, 0.86, 0.2, 0.08); await this.att(1.55 + 0.07 * l.length); const d = l.filter(([, f]) => f.d); d.forEach(([q]) => this.leve(q)); if (d.length === l.length && l.length > 1) this.mot("och_doubles", 0.6); if (d.length) await this.att(0.35);
  }
  /** A double: the shield is up, for this round. */
  private leve(q: number) { this.mur.cartes[q].pare = 1; this.son("ressort", 0.25, 1.4), this.son("epee", 0.55, 1.25); const h = this.H(q); h && this.sc.onde(h.coeur, [1.0, 0.85, 0.5], 0.8); }

  // --- Fights ----------------------------------------------------------------------------------------------------------------------------
  private dresse(i: number, a: Adv, x: number, z: number, deja?: Etre | null) {
    const { sc } = this, id = `b${i}`; if (deja) { sc.ote(deja.id); const n = sc.bete(id, a.b, deja.x, deja.z, a.s.length, this.e!.gens.map((g) => g.h)); n && (n.va(x, z, 1.6), n.geste("alerte")); } else { const b = sc.bete(id, a.b, x, z, a.s.length, this.e!.gens.map((g) => g.h)); b && ((b.fond = "alerte"), b.geste("surgit"), sc.fumee([x, 0.2, z], undefined, 6)); }
    const d = adversaire(a.b); this.mur.ennemis.push({ id, nom: d.nom, s: a.s.map((t) => ({ t, k: 0, part: 0 })), deg: a.deg, dons: a.dons, nul: null, mort: 0, boss: !!d.boss, vu: 0, x: 0, y: 0 });
  }
  private async combat(l: Adv[], boss: boolean, e: Etat) {
    const { sc, mur } = this; mur.ennemis = [], (this.nb = l.length), (mur.butin = null), (mur.epreuve = null); await Promise.race([sc.charge(l.map((b) => b.b).filter((b) => b !== "reflets")).catch(() => 0), this.att(6)]);
    const la = sc.etres.get("la"), p = FACE[min(4, l.length)]; if (!boss) this.ambiance("lutte"); l.forEach((b, i) => { const [x, z] = boss ? [2.35, -0.35] : p[min(3, i)]; this.dresse(i, b, x, z, i === 0 && la && la.m === b.b ? la : null); }); if (la && la.m !== l[0].b) (la.bvu = 0); this.la = "";
    for (let q = 0; q < this.n; q++) { const h = this.H(q); h && ((h.fond = "alerte"), h.geste("alerte")); }
    const c = CRI[l[0].b] ?? ["grogne", 1]; this.son(c[0], 0.9, c[1], 0.35); if (!boss) { const b = this.B(0); (sc.secousse = 0.5), sc.regarde("eux", b ? [b.x, b.y + b.h * 0.55, b.z] : null, 4.5), await this.att(1.25), sc.regarde("large", null, 2.4); }
    const dons = [...new Set(l.flatMap((b) => b.dons))]; if (dons.length) mur.dis(dons.slice(0, 2).map((d) => `${DONS[d][0]}. ${DONS[d][1]}`).join(" ")), mur.recit && (mur.recit.fini = true); else mur.recit = null; void e; await this.att(0.4);
  }
  private frappeur(q: number) { const h = this.H(q); return h && { h, loin: !!TROUS[h.m as HerosId] }; }
  private async frappe(x: Extract<Evt, { k: "frappe" }>, f: Evt[]) {
    const { sc, mur } = this, a = this.frappeur(x.q), b = this.B(x.b), c: V3 = x.t === "F" ? [1.6, 0.6, 0.28] : x.t === "R" ? [0.5, 1.2, 0.55] : [0.45, 0.8, 1.7]; if (mur.recit?.fini) mur.recit = null; mur.invite = ""; if (!a || !b) return this.ote(x);
    // Thrown, or shot: it does not have to come closer.
    const loin = a.loin || !!x.o, h = a.h, but = (): V3 => [b.x - 0.25, b.y + b.h * 0.55, b.z + 0.2], touche = () => { this.ote(x), b.geste("touche"), (b.choc = 1), (b.chocC = [c[0] * 1.2, c[1] * 1.2, c[2] * 1.2]), sc.coup(b.coeur, 1, [1, 0.95, 0.85], b.h > 2.4 ? 1.35 : 1), sc.eclate(b.coeur, sc.sangDe(b.m), 13, 2.8), (sc.secousse = max(sc.secousse, 0.42)), this.son(x.t === "F" ? "coup" : x.t === "R" ? "coup_lame" : "magie", 0.85, 0.9 + 0.2 * random(), 0.35); };
    if (loin) { h.geste("attaque"); await this.att(0.40); const m = sc.main(h); this.son(h.m === "chasseur" && !x.o ? "tire" : h.m === "alchimiste" && !x.o ? "whoosh" : "siphon", 0.6, 1.1, -0.2); let la = false; sc.tir(m, but(), x.o ? "sort" : h.m === "chasseur" ? "fleche" : h.m === "alchimiste" ? "fiole" : "sort", c, 0.24, () => (la = true)); await this.j.jusqua(() => la, 0.6), touche(); if (x.o) this.son("pop", 0.4, 0.7); }
    else {
      const larg = b.h > 2.4 ? 1.55 : 1.15, d = abs2(h.x, h.z, b.x - larg, b.z + 0.25); h.va(b.x - larg, b.z + 0.25, max(6, d / 0.42)), h.geste("attaque"), this.son("whoosh", 0.4, 1, -0.1); await this.att(max(0.42, min(0.5, d / 8))), touche(); const suit = f[0]; if (!(suit?.k === "frappe" && suit.q === x.q)) { const [hx, hz] = this.chez(x.q); void this.att(0.26).then(() => h.va(hx, hz, 7)).catch(() => 0); }
    }
    this.gris(x); await this.att(f[0]?.k === "tombe" ? 0.08 : f[0]?.k === "frappe" ? 0.24 : 0.36);
  }
  /** The die that has given everything goes grey. */
  private gris(x: { q: number }) { const d = this.sc.des.find((k) => k.q === x.q), c = this.e?.combat; if (d && (!c || !c.des[x.q] || c.des[x.q]!.n <= 0)) d.gris = 1; }
  private ote(x: { b: number; t: Trait }) { const p = this.P(x.b), s = p?.s.find((y) => y.t === x.t && !y.part); if (s) s.part = 0.01; this.sc.reste(`b${x.b}`, p ? p.s.filter((y) => !y.part).length : 0); }
  private async esquive(q: number, i: number) { const { sc } = this, a = this.frappeur(q), b = this.B(i); if (!a || !b) return; const { h } = a, x = b.bx, z = b.bz; h.geste("attaque"); if (!a.loin) h.va(b.x - 1.15, b.z + 0.2, 8); await this.att(0.34); b.va(x + 0.9, z - 0.35, 9), this.son("whoosh", 0.7, 1.4, 0.4), this.mur.chiffre(...this.sur(b, 0), "Esquivé", "#cfe0f0", 48); await this.att(0.5); b.va(x, z, 3), h.va(...this.chez(q), 7), this.gris({ q }), sc.regarde("large"); await this.att(0.25); }
  private sur(b: Etre, d = 0): [number, number] { const p = this.sc.ecran([b.x, b.y + b.h * 0.7, b.z]); return [clamp(p[0] + d, 90, 1510), clamp(p[1], 160, 640)]; }
  private async tombe(i: number) {
    const { sc } = this, b = this.B(i), p = this.P(i); if (p) p.mort = 0.01; if (!b) return; b.geste("mort"), (b.mort = b.fuse = true), sc.reste(b.id, 0), sc.eclate(b.coeur, sc.sangDe(b.m), 26, 3.6), sc.fumee([b.x, 0.3, b.z], undefined, 9, 0.6), (sc.secousse = 0.8); const c = CRI[b.m] ?? ["rale", 0.8]; this.son(c[0], 0.8, c[1] * 0.75, 0.35), this.son("corps_tombe", 0.8, b.h > 2.2 ? 0.7 : 1, 0.35, 0.45); if (this.mur.ennemis.some((q) => q.boss)) (sc.flash = 0.9), (sc.eclair = 1), await this.att(0.9); await this.att(0.62);
  }
  private async victoire(e: Etat) {
    const { sc, mur } = this, chef = mur.ennemis.some((p) => p.boss); sc.des.forEach((d) => (d.fini ||= 0.01)), (mur.recit = null), (mur.invite = ""); for (let q = 0; q < this.n; q++) { const h = this.H(q); h && ((h.fond = "repos"), h.geste("victoire")); } this.son(chef ? "fanfare" : "gagne", chef ? 0.8 : 0.5, 0.85), sc.regarde("nous", [this.chez(0)[0] - 0.4, 1.2, 0.3], 2.6); if (chef) mur.annonce("Il est tombé", "#f3d58c", 2.2); else this.mot("och_vaincu", 0.4); await this.att(chef ? 2.4 : 1.25); for (let q = 0; q < this.n; q++) this.H(q)?.geste("repos"); (mur.ennemis = []), this.ambiance("calme"), sc.regarde("large", null, 2), void e;
  }
  private async riposte(x: Extract<Evt, { k: "riposte" }>, f: Evt[], e: Etat) {
    const { sc, mur } = this, b = this.B(x.b); mur.invite = ""; if (!b) return; if (!x.l.length) { sc.onde(b.coeur, [0.6, 0.85, 1.4], 1), mur.chiffre(...this.sur(b), "Figé", "#a9c4e8", 50), this.son("glacon", 0.6), await this.att(0.5); return; }
    // What follows belongs to that blow.
    const pv: Extract<Evt, { k: "pv" | "pare" }>[] = []; while (f[0]?.k === "pv" || f[0]?.k === "pare") pv.push(f.shift() as (typeof pv)[number]); const cri = CRI[b.m] ?? ["grogne", 1], feu = this.souffle; this.souffle = false; this.son(cri[0], 0.6, cri[1], 0.4);
    const un = x.l.length === 1, cx = un ? this.chez(x.l[0][0]) : [this.chez(0)[0] + 0.1, 0.25], ex = b.bx, ez = b.bz;
    if (feu) { b.geste("souffle"); await this.att(0.62); this.son("flambe", 1, 0.7); const o = sc.main(b, "tete"); for (let i = 0; i < 26; i++) void this.att(i * 0.022).then(() => { const q = this.chez(i % this.n); sc.part({ x: o[0], y: o[1], z: o[2], vx: (q[0] - o[0]) * 1.9 + random() - 0.5, vy: (1.0 - o[1]) * 1.7 + random() * 0.6, vz: (q[1] - o[2]) * 1.9, k: FX.flamme, s: 0.24, ds: 0.6, c: b.m === "dragon" ? [1.8, 0.8, 0.25] : [0.7, 1.3, 0.4], vie: 0.62, o: 0.9 }); }).catch(() => 0); sc.brille([0, 1.2, 0.6], 8, [3, 1.5, 0.5], 0.9), await this.att(0.42); }
    else if (["sort"].includes(b.l[0]?.coup ?? "")) { b.geste("attaque"); await this.att(0.42); const m = sc.main(b), cl: V3 = b.m === "reine" ? [0.6, 1.1, 1.4] : b.m === "ange" ? [1.4, 1.3, 1.1] : [1.0, 0.4, 1.3]; this.son("magie", 0.7, 0.7, 0.2), x.l.forEach(([q]) => { const h = this.H(q); h && sc.tir(m, h.coeur, "sort", cl, 0.26); }), await this.att(0.26); }
    else { const r = b.h > 2.4 ? 1.75 : 1.2, vx = cx[0] + r, d = abs2(b.x, b.z, vx, cx[1]); b.va(vx, cx[1], max(5.5, d / 0.44)), b.geste("attaque"), this.son("whoosh", 0.5, 0.7, 0.1), await this.att(0.46); }
    (sc.secousse = max(sc.secousse, 0.3)); for (const [q, , p] of x.l) if (p) this.pare(q); let gros = 0; for (const y of pv) y.k === "pv" ? (this.pv(y.q, y.n), (gros = max(gros, -y.n))) : this.pare(y.q); if (gros) (sc.secousse = clamp(0.45 + gros * 0.14)), gros > 3 && (sc.flash = 0.35), this.son("coup", 0.9, 0.7), this.son("hachis", 0.35, 1.2);
    await this.att(0.38); if (!feu) b.va(ex, ez, 5); b.fond = "alerte"; const bas = this.mur.cartes.findIndex((c) => c.pv > 0 && c.pv <= 3); if (gros && bas >= 0) this.mot("och_critique", 0.3); void e; await this.att(0.34);
  }
  private souffle = false;
  private pare(q: number) { const h = this.H(q); this.mur.cartes[q].pare = 1; if (h) h.geste("garde"), this.sc.pare(h); this.son("epee", 0.8, 0.95 + 0.1 * random(), -0.3); }
  private pv(q: number, n: number) {
    const { sc, mur } = this, k = mur.cartes[q], h = this.H(q), o = mur.ou(q); k.pv = clamp(k.pv + n, 0, k.max); if (n < 0) { (k.choc = 1), mur.chiffre(o.x + o.w / 2, 706, `−${-n}`, "#ff5a3c", 56 + 7 * min(6, -n)); if (h) h.geste(k.pv ? "touche" : "mort"), (h.choc = 1), (h.chocC = [1.6, 0.25, 0.15]), sc.eclate(h.coeur, [0.7, 0.05, 0.05], 8 + 3 * -n, 2.4), sc.tache(h.x + 0.2, h.z + 0.2, [0.4, 0.03, 0.03], 0.14 + 0.05 * -n); this.son("coup", 0.6, 1.1, -0.3), this.son("vis_souffle", 0.3, 1.2, -0.3); } else { (k.gain = 1), mur.chiffre(o.x + o.w / 2, 706, `+${n}`, "#ffe28a"), h && sc.soigne(h), this.son("clochette", 0.6, 1.1, -0.3); }
  }
  private async don(x: Extract<Evt, { k: "don" }>, e: Etat, f: Evt[]) {
    const { mur, sc } = this, b = this.B(x.b), p = this.P(x.b), dit = (s: string, c = "#e9b98a") => b && mur.chiffre(...this.sur(b), s, c, 46);
    switch (x.d) {
      case "hache": mur.cartes.forEach((c, q) => (c.vise = q === x.q)), b?.geste("montre"), this.son("ciseaux", 0.7, 0.5), await this.att(0.9), b?.geste("alerte"); return;
      case "interdit": case "visages": mur.ennemis.forEach((q) => (q.nul = x.t ?? null)), b?.geste("surgit"), this.son(x.d === "interdit" ? "dechire" : "vis_rire", 0.7, 0.7), mur.annonce(`${{ F: "La force", R: "La ruse", S: "La sagesse" }[x.t ?? "F"]} ne compte pas`, "#e9b98a", 1.6), await this.att(1.2); return;
      case "mue": p && this.symboles(p, x.s ?? []), this.son("retour", 0.5, 0.7), b && sc.fumee(b.coeur, [0.5, 0.35, 0.6], 6), await this.att(0.5); return;
      case "souffle": (this.souffle = true), dit("Il inspire"), this.son("aspire", 0.8, 0.6), await this.att(0.6); return;
      case "hate": { dit("Trop vite !"), b && (b.va(this.chez(e.ouvre)[0] + 1.2, this.chez(e.ouvre)[1], 9), b.geste("attaque")), this.son("whoosh", 0.7, 0.8), await this.att(0.45); while (f[0]?.k === "pv" || f[0]?.k === "pare") { const y = f.shift()!; y.k === "pv" ? this.pv(y.q, y.n) : y.k === "pare" && this.pare(y.q); } await this.att(0.4); const [a, z] = FACE[min(4, max(1, this.nb))][min(3, x.b)]; b?.va(a, z, 5), await this.att(0.4); return; }
      case "vole": dit("Volé"), this.son("piecette", 0.6), await this.att(0.4); return;
      case "vorace": case "repousse": dit(x.d === "vorace" ? "Il se repaît" : "Il se referme", "#ff9a7a"), b && sc.soigne(b, [1.2, 0.25, 0.2]), await this.att(0.35); return;
      case "releve": b?.geste("montre"), dit("Debout, les morts", "#bfe0ea"), this.son("invoque", 0.6), await this.att(0.8), b?.geste("alerte"); return;
      default: return;
    }
  }

  // --- Lords -----------------------------------------------------------------------------------------------------------------------------------
  private async gardien(id: string, e: Etat) {
    const { sc, mur } = this, d = adversaire(id); this.dedans = `g_${id}`; await Promise.race([this.prepare({ ...e, pile: [] }), this.att(10)]); this.j.sono.musique(null, true), this.pose(e.gens, 1.6), sc.entre(`g_${id}` as LieuG, 5), (mur.nu = true), (mur.n = 1e3); const b = sc.bete("la", id, 2.35, -0.35, 1, []); b && (b.regard = 0); (sc.blumiere = sc.lumiere = 0.25), sc.regarde("chef", [2.35, d.h * 0.42, -0.35], 1), sc.coupe(); await this.att(0.4); this.son("pen_vide", 0.5, 0.6); await this.noir(false, 0.8); this.pas(3); await this.att(0.6);
    (sc.eclair = 1), (sc.blumiere = 1), (sc.secousse = 0.7), this.son("tonnerre", 1, 0.9), this.ambiance("chef"), b?.geste("surgit"); const c = CRI[id] ?? ["rugit", 0.6]; this.son(c[0], 1, c[1], 0.2, 0.5); await this.att(0.7); (mur.titre = { s: d.nom, sous: "", t: 0, d: 3.2, gros: true }), sc.regarde("face", [2.35, d.h * 0.8, -0.35], 0.9); await this.att(3.0); sc.regarde("eux", [2.0, d.h * 0.5, 0], 1.2), await this.conte(d.dit); sc.regarde("large", null, 1.5), (mur.nu = false);
  }

  // --- The end ----------------------------------------------------------------------------------------------------------------------------------
  private async mort(q: number) {
    const { sc, mur } = this, h = this.H(q); mur.recit = mur.choix = mur.epreuve = null; (mur.invite = ""), (mur.nu = true), this.j.sono.musique(null, true), this.son("vis_coeur", 0.8, 0.7), h && ((h.geste("mort")), (h.mort = true)); mur.cartes[q] && (mur.cartes[q].mort = true); sc.regarde("face", h ? [h.x + 0.4, 0.65, h.z] : null, 1.6), (sc.blumiere = 0.4); await this.att(1.5); for (let i = 0; i < this.n; i++) if (i !== q) { const o = this.H(i); o && ((o.fond = "defaite"), o.geste("defaite")); }
    this.vivants().forEach((b) => (b.fond = "repos")), sc.regarde("large", null, 0.7), this.son("eteint", 0.8), (sc.blumiere = 0.22), await this.att(0.9), this.son("eteint", 0.7, 0.9), (sc.blumiere = 0.08), await this.att(0.6), (mur.titre = { s: "Le château vous garde", sous: "", t: 0, d: 4, gros: true }), this.son("cloche", 0.7, 0.5); await this.att(3.6), await this.noir(true, 1.2);
  }
  private async dehors(e: Etat) {
    const { sc, mur } = this; (mur.nu = true), (mur.invite = ""), (mur.recit = null); await this.noir(true, 1.6), await Promise.race([sc.pret("cour"), this.att(8)]); this.j.sono.musique(musiques.libre), this.pose(e.gens, 3.4), sc.entre("cour", 9); await this.noir(false, 0.7); this.pas(8); await this.att(2.2); for (let q = 0; q < this.n; q++) { const h = this.H(q); h && ((h.fond = "victoire"), h.geste("victoire")); } (mur.titre = { s: "Libres", sous: "Le château est derrière vous. Il a l’air vexé.", t: 0, d: 4.4, gros: true }), this.son("fanfare", 0.7, 0.9); await this.att(4.6);
  }
}
const abs2 = (a: number, b: number, c: number, d: number) => Math.hypot(a - c, b - d);
