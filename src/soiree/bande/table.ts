// The long table: who sits at it, what they are asked all together, what they drink, and how it is drawn.
import { back, box, clamp, disc, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TEXTE, write, type G } from "../pinceau";
import type { Occasion, Tete } from "../textes";
import { TETES } from "../mots-tetes";
import type { LieuB, Reponse, Vue } from "../vues";
import { LOOKS } from "../garde-robe";
import { carte, type Jeu, type Tel } from "../jeu";
import { gobelet, joint, unite } from "../mises";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, toileDe, trait } from "../traits";
import { maj, pastille } from "../outils";
import { DIT_BANDE, GAGES_B } from "./mots-bande";
import { Gradin } from "./gradin";

/** Somebody, from the first hello to the last glass of water. */
export interface Convive {
  qui: string | null;
  id: Tete | null;
  prenom?: string;
  parti?: true;
  /** Points; sips or puffs; when the last puff was. */
  pts: number;
  bu: number;
  taffe: number;
  /** On stage; pointed at; alone against all; bets won and lost; things thrown; sips given; and how often they said no. */
  scene: number;
  cible: number;
  seul: number;
  flair: [number, number];
  jets: number;
  donne: number;
  sage: number;
}
export const convive = (): Convive => ({ qui: null, id: null, pts: 0, bu: 0, taffe: 0, scene: 0, cible: 0, seul: 0, flair: [0, 0], jets: 0, donne: 0, sage: 0 });
export interface Fete {
  gens: Convive[];
  /** The doors are closed: whoever comes now waits for the next round. */
  lance: boolean;
  n: number;
  duree: number;
  ordre: string[];
  /** Where they go: a night of rounds, or the manor, all of them. */
  lieu?: LieuB;
  loi?: number | null;
  /** The last round after which there was water. */
  eau?: number;
  fini?: true;
  /** Somebody sits down: what do they look at? Somebody has a head now; or another name. Never written down. */
  vue?: (k: number) => void;
  entre?: (k: number) => void;
  change?: () => void;
}
/** Twelve letters, and nothing strange in them. */
export const propreNom = (s: unknown) => (typeof s === "string" ? s.replace(/[^\p{L}\p{N} .'’-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12) : "") || undefined;

/** The middle of what is shown above the table; where the table begins; its ends. */
export const CX = 1024, BORD = 706, GAUCHE = 500, DROITE = 1572;
const REPOS = 150e3;
export class Table {
  readonly j: Jeu;
  readonly f: Fete;
  readonly garde: () => void;
  readonly gradin: Gradin;
  /** Those who play this round. */
  jeu: number[] = [];
  joie: number[] = [];
  fait: boolean[] = [];
  /** Above the head; and when it came. */
  bulle: ({ mot: string; de: number; c?: string } | null)[] = [];
  saut: number[] = [];
  /** Not at the table for now: somewhere in the picture. */
  sorti = new Set<number>();
  /** How full the glasses are. */
  niveau: number[] = [];
  /** A light on somebody. */
  phare = -1;
  private nappe: HTMLCanvasElement | null = null;
  private ton = "";
  constructor(j: Jeu, f: Fete, garde: () => void) {
    this.j = j, this.f = f, this.garde = garde;
    this.gradin = new Gradin(this);
  }
  // --- Who ----------------------------------------------------------------------------------------
  tel = (k: number): Tel => this.j.gens[k];
  id = (k: number): Tete => this.j.gens[k].id ?? "loutre";
  nom = (k: number) => this.j.gens[k].prenom || maj(LOOKS[this.id(k)]?.nom ?? TETES.find((t) => t.id === this.id(k))!.nom);
  /** On a card, one is short. */
  court = (k: number) => maj(this.nom(k).replace(/^(?:Le |La |L['’])/, ""));
  ici = (k: number) => !!this.j.gens[k]?.id && this.j.gens[k].la && !this.j.gens[k].parti;
  get tous() {
    return this.j.gens.map((_, k) => k).filter((k) => this.ici(k));
  }
  convive = (k: number) => (this.f.gens[k] ??= convive());
  liste = (l: number[]): [number, Tete, string][] => l.map((k) => [k, this.id(k), this.nom(k)]);
  /** A new round: whoever is there is in it. */
  ouvre() {
    this.jeu = this.tous, this.sorti.clear(), (this.joie = []), (this.fait = []), (this.bulle = []), (this.phare = -1);
    this.j.tablee = true, (this.j.montreTetes = false);
  }
  points(k: number, n: number) {
    this.convive(k).pts += n;
  }
  // --- What they see --------------------------------------------------------------------------------
  montre(v: Vue | ((k: number) => Vue), l = this.tous) {
    l.forEach((k) => this.j.montreA(this.tel(k), typeof v === "function" ? v(k) : v));
  }
  mur(mot: string, l = this.tous) {
    this.montre({ t: "mur", mot }, l);
  }
  /** The same question to several: what each has answered, once all have, or when it is too late. */
  async demande<T>(vue: (k: number) => Vue, lit: (k: number, r: Reponse) => T | undefined, s: number, { qui = this.jeu, change, muet = false, encore, compte = true }: { qui?: number[]; change?: (k: number, x: T) => Partial<Vue> | null; muet?: boolean; /** Goes on listening after the last one: until this says so. */ encore?: () => boolean; compte?: boolean } = {}): Promise<Map<number, T>> {
    const { j } = this, got = new Map<number, T>();
    this.fait = [];
    if (compte) j.compte(s);
    this.montre(vue, qui.filter(this.ici));
    j.entend = (k, r) => {
      if (!qui.includes(k) || got.has(k)) return;
      const x = lit(k, r);
      if (x === undefined) return;
      got.set(k, x), (this.fait[k] = true), (this.saut[k] = j.temps);
      const v = change ? change(k, x) : null;
      if (v) j.changeA(this.tel(k), v);
      else if (!change) j.montreA(this.tel(k), { t: "mur", mot: "C’est noté" });
      if (!muet) j.sono.jouer("pop", { rate: 0.9 + 0.04 * k });
    };
    await j.jusqua(() => (encore ? encore() : qui.every((k) => got.has(k) || !this.ici(k))), s);
    j.compte(null), (j.entend = null);
    await j.attendre(0.35);
    this.fait = [];
    return got;
  }
  /** One answer among some, all at once. */
  choix(dit: string, options: string[], s: number, { oui = false, ...o }: { oui?: boolean; qui?: number[]; muet?: boolean } = {}) {
    return this.demande<number>(() => ({ t: "choix", dit, options, ...(oui ? { oui } : {}), reste: s } as Vue), (_, r) => (r.r === "choix" && options[r.i] !== undefined ? r.i : undefined), s, { ...o, change: (_, i) => ({ pris: i }) });
  }
  /** Point at somebody. */
  vote(dit: string, s: number, { qui = this.jeu, parmi = this.jeu, soi = false }: { qui?: number[]; parmi?: number[]; soi?: boolean } = {}) {
    const pour = (k: number) => (soi ? parmi : parmi.filter((x) => x !== k));
    return this.demande<number>((k) => ({ t: "bande", ph: "vote", dit, gens: this.liste(pour(k)), reste: s }), (k, r) => (r.r === "bande" && r.a === "vote" && pour(k).includes(r.v!) ? r.v : undefined), s, { qui, change: (_, v) => ({ pris: v }) as Partial<Vue> });
  }
  // --- What is on the wall -----------------------------------------------------------------------------
  /** Something above the table, or nothing; and the table. */
  pose(draw: ((g: G, u: number) => void) | null = null, banc = true) {
    this.j.tableau((g, u) => (draw && (g.save(), draw(g, u), g.restore()), banc && this.banc(g)));
    this.j.ligne = 1060, (this.j.pendule = 466), (this.j.horloge = 78);
  }
  /** Where somebody sits. */
  place(k: number): { x: number; y: number; r: number } {
    const l = this.jeu.length ? this.jeu : this.tous, i = max(0, l.indexOf(k)), n = max(1, l.length), pas = (DROITE - GAUCHE) / n, r = clamp(pas * 0.46, 38, 66);
    return { x: GAUCHE + pas * (i + 0.5), y: BORD - r * 0.94, r };
  }
  dis(k: number, mot: string | null, c?: string) {
    this.bulle[k] = mot === null ? null : { mot, de: this.j.temps, c };
  }
  private tissu() {
    const { tons } = this.j;
    if (this.nappe && this.ton === tons.carte) return this.nappe;
    this.ton = tons.carte;
    return (this.nappe = toileDe(1180, 214, (g) => {
      const f = g.createLinearGradient(0, 0, 0, 214);
      f.addColorStop(0, "#fffaf0"), f.addColorStop(0.2, "#f3e6cf"), f.addColorStop(1, "#c9b48f");
      g.fillStyle = "rgba(0,0,0,.35)", g.fillRect(8, 12, 1160, 202);
      g.fillStyle = f, box(g, 6, 4, 1168, 260, 16), g.fill();
      // Folds, and what was spilled last week.
      for (let i = 0; i < 9; i++) (g.fillStyle = `rgba(120,80,50,${0.05 + 0.04 * (i % 2)})`), g.beginPath(), g.moveTo(80 + i * 130, 40), g.lineTo(60 + i * 130 + (i % 3) * 9, 214), g.lineTo(96 + i * 130, 214), g.fill();
      g.strokeStyle = tons.vif, (g.lineWidth = 5), g.beginPath();
      for (let x = 6; x < 1174; x += 36.5) g.arc(x + 18, 24, 18, PI, 0, true);
      g.stroke(), (g.fillStyle = tons.vif), g.fillRect(6, 4, 1168, 12), (g.fillStyle = tons.or);
      for (let x = 24; x < 1174; x += 36.5) disc(g, x, 32, 4), g.fill();
      for (const [x, y, r] of [[212, 118, 22], [236, 128, 9], [905, 150, 30], [948, 146, 7]]) rond(g, "rgba(150,40,70,.13)", x, y, r, r * 0.8), rond(g, "rgba(240,225,200,.5)", x, y, r * 0.7, r * 0.55);
    }));
  }
  /** The table and everybody behind it. */
  banc(g: G) {
    const { j } = this, { t } = j.scene, l = this.jeu.length ? this.jeu : this.tous, fume = j.mode === "nuage";
    for (const k of l) {
      if (this.sorti.has(k)) continue;
      const { x, y, r } = this.place(k), id = this.id(k), h = clamp(1 - (j.temps - (this.saut[k] ?? -9)) * 2.4), yy = y - 26 * sin(h * PI) - 2 * sin(t * 2 + k * 1.7), joie = this.joie[k] ?? 0.35;
      if (this.phare === k) {
        const q = g.createLinearGradient(0, 330, 0, BORD);
        q.addColorStop(0, "rgba(255,240,190,0)"), q.addColorStop(1, "rgba(255,240,190,.42)");
        g.fillStyle = q, g.beginPath(), g.moveTo(x - r, 330), g.lineTo(x + r, 330), g.lineTo(x + r * 1.7, BORD), g.lineTo(x - r * 1.7, BORD), g.fill();
      }
      g.globalAlpha = this.ici(k) ? 1 : 0.35;
      // Shoulders, and a napkin.
      rond(g, "rgba(0,0,0,.28)", x + 3, BORD + r * 0.12, r * 1.06, r * 0.62), rond(g, TEINTES[id][2], x, BORD + r * 0.08, r * 1.02, r * 0.62);
      g.fillStyle = "#fffaf0", g.beginPath(), g.moveTo(x - r * 0.42, BORD - r * 0.36), g.lineTo(x + r * 0.42, BORD - r * 0.36), g.lineTo(x, BORD + r * 0.22), g.fill();
      tete(g, id, x, yy, r, { t: t + k * 0.6, joie, rond: false, oeil: this.phare >= 0 && this.phare !== k ? clamp((this.place(this.phare).x - x) / 300, -1, 1) : 0 });
      g.globalAlpha = 1;
    }
    g.drawImage(this.tissu(), GAUCHE - 54, BORD);
    for (const k of l) {
      const { x, r } = this.place(k), pas = (DROITE - GAUCHE) / l.length, w = min(168, pas - 8);
      if (!this.sorti.has(k)) {
        if (!fume || j.mode === "eau") gobelet(g, x + r * 0.86, BORD + 8, 52, this.niveau[k] ?? 0.7, t + k, j.mode === "eau" ? "#8fdcff" : ["#ffb347", "#ff5d8f", "#b9ec7a", "#5cc9ff"][k % 4]);
        // Two hands on the edge.
        for (const s of [-1, 1]) rond(g, TEINTES[this.id(k)][0], x + s * r * 0.52, BORD + 5, r * 0.17, r * 0.13), trait(g, TEINTES[this.id(k)][1], 1.5, x + s * r * 0.52, BORD, x + s * r * 0.52, BORD + 8);
      }
      // What they are called.
      pave(g, "rgba(60,30,20,.25)", x - w / 2 + 3, BORD + 52, w, 36, 6), pave(g, "#fff", x - w / 2, BORD + 48, w, 36, 6);
      write(g, this.court(k), x, BORD + 67, { size: 24, w: w - 10, rows: 1, color: INK });
      if (this.fait[k]) rond(g, j.tons.frais, x + r * 0.72, BORD - r * 1.6, 17), (g.lineCap = "round"), trait(g, "#fff", 5, x + r * 0.72 - 7, BORD - r * 1.6, x + r * 0.72 - 2, BORD - r * 1.6 + 6, x + r * 0.72 + 8, BORD - r * 1.6 - 7);
      const b = this.bulle[k];
      if (b) this.bul(g, b.mot, x, BORD - r * 2.05 - 14, back((j.temps - b.de) * 3.4), b.c, pas);
    }
  }
  private bul(g: G, mot: string, x: number, y: number, k: number, c = "#fffaf0", pas = 120) {
    if (k <= 0) return;
    g.save(), g.translate(x, y), g.scale(k, k), (g.font = "400 34px Shrikhand, serif");
    const w = min(max(52, g.measureText(mot).width + 28), max(74, pas * 1.02));
    pave(g, "rgba(0,0,0,.35)", -w / 2 + 3, -24, w, 52, 18), (g.fillStyle = c), box(g, -w / 2, -28, w, 52, 18), g.fill(), g.beginPath(), g.moveTo(-9, 20), g.lineTo(9, 20), g.lineTo(0, 35), g.fill();
    write(g, mot, 0, -1, { size: 34, w: w - 12, rows: 1, color: INK }), g.restore();
  }
  // --- Said out loud -----------------------------------------------------------------------------------
  une = (o: keyof typeof DIT_BANDE) => this.j.une(o as Occasion);
  /** What is played now. False: the one who invites has asked for something else. */
  async annonce(titre: string, regle: string, logo: (g: G, u: number) => void, dit: keyof typeof DIT_BANDE): Promise<boolean> {
    const { j } = this, vu = new Set<number>();
    let autre = false, fini = false;
    this.pose((g, u) => carte(g, CX, 304, 860, 456, u, j.tons.carte, () => {
      g.save(), g.translate(0, -96), g.scale(back(u * 2 - 0.3), back(u * 2 - 0.3)), logo(g, u), g.restore();
      write(g, titre, 0, 74, { w: 780, size: 86, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.35)" });
      write(g, regle, 0, 162, { w: 760, size: 34, rows: 2, family: TEXTE, weight: 600, color: j.tons.texte, lead: 1.2 });
    }, -0.008));
    j.sono.jouer("gong", { vol: 0.6 });
    this.montre((k) => ({ t: "mur", mot: titre, ok: "Compris", ...(k === j.hote ? { non: "Autre chose" } : {}) }));
    j.entend = (k, r) => {
      if (r.r === "ok" && !vu.has(k)) vu.add(k), (this.fait[k] = true), (this.saut[k] = j.temps), j.sono.jouer("pop", { vol: 0.6, rate: 0.9 + 0.04 * k }), j.montreA(this.tel(k), { t: "mur", mot: titre });
      else if (r.r === "passe" && k === j.hote) autre = true;
    };
    void j.dire(this.une(dit), "fier", "montre").then(() => (fini = true), () => 0);
    const prets = () => this.jeu.filter(this.ici).every((k) => vu.has(k));
    await j.jusqua(() => autre || prets() || (fini && j.pendu + 7 < j.temps), 26);
    if (!fini) j.sono.tais();
    j.entend = null, (this.fait = []);
    if (autre) j.sono.jouer("glisse");
    return !autre;
  }
  // --- To drink --------------------------------------------------------------------------------------------
  /** To each what is due. Small, slow for smoke, and nobody is made to. */
  async sert(du: Map<number, number>, titre?: string): Promise<void> {
    const { j } = this, { mode } = j, fume = mode === "nuage", now = Date.now(), la = [...du].filter(([k, n]) => n > 0 && this.ici(k));
    if (!la.length) return;
    if (mode === "eau") return this.gage(pick(la)[0]);
    const n = new Map<number, number>(), repos: number[] = [];
    for (const [k, x] of la) {
      const c = this.convive(k);
      if (fume && now - c.taffe < REPOS) repos.push(k);
      else n.set(k, fume ? (x > 3 ? 2 : 1) : min(4, x));
    }
    this.fait = [], this.bulle = [], (this.phare = -1);
    if (n.size) {
      const bu = new Map<number, number>(), non = new Set<number>(), reste = (k: number) => (non.has(k) ? 0 : n.get(k)! - (bu.get(k) ?? 0)), tot = [...n.values()].reduce((a, b) => a + b, 0), der: number[] = [];
      let tire = -9;
      this.pose((g, u) => {
        const fait = [...bu.values()].reduce((a, b) => a + b, 0), k = back(u * 2), q = max(0, 1 - (j.temps - tire) * 2.4), l = [...n.keys()];
        write(g, titre ?? (fume ? "On tire" : "À la vôtre"), CX, 84, { size: 76, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
        if (fume) joint(g, CX, 300, 380 * max(0.01, k), 1 - fait / tot, u, -0.4, q);
        else gobelet(g, CX, 300, 300 * max(0.01, k), (1 - fait / tot) * 0.94, u, "#ffb347", q);
        if (l.length < 3) l.forEach((x, i) => { const at = CX + (i ? 290 : -290); tete(g, this.id(x), at, 280, 84 * k, { t: j.scene.t, joie: reste(x) ? 0 : 1 }), write(g, reste(x) ? `${n.get(x)} ${unite(mode, n.get(x)!)}` : non.has(x) ? "Je passe" : (fume ? "Aaah…" : "Santé !"), at, 412, { size: 46, color: reste(x) ? j.tons.texte : j.tons.frais, shade: "rgba(0,0,0,.45)" }); });
        if (repos.length) pastille(g, `Repos : ${repos.map(this.nom).join(", ")}`, CX, 496, j.tons.frais, j.tons.nuit, 30);
      });
      n.forEach((x, k) => (this.dis(k, String(x), j.tons.or), (this.niveau[k] = 0.95), (this.joie[k] = -0.2)));
      this.montre((k) => (n.has(k) ? { t: "gorgees", mode, n: n.get(k)!, bu: 0, non: this.non } : { t: "mur", mot: repos.includes(k) ? "Repos. Un verre d’eau ?" : "Savourez…" }));
      void j.dire(this.une(repos.length && random() < 0.5 ? "bande_repos" : "bande_sers"), fume ? "tendre" : "joie", "montre").catch(() => 0);
      j.entend = (k, r) => {
        if (!n.has(k) || !reste(k)) return;
        if (r.r === "passe" && !bu.get(k)) non.add(k), this.dis(k, "Non", j.tons.frais), this.convive(k).sage++, j.montreA(this.tel(k), { t: "mur", mot: this.j.sansGage ? "Sans façon" : "Un gage, peut-être…" });
        if (r.r !== "gorgee" || j.temps - (der[k] ?? -9) < 0.35) return;
        bu.set(k, (bu.get(k) ?? 0) + 1), (der[k] = tire = this.saut[k] = j.temps), this.convive(k).bu++, (this.niveau[k] = lerp(0.1, 0.95, reste(k) / n.get(k)!));
        if (fume) this.convive(k).taffe = Date.now();
        j.sono.jouer(fume ? "bouffee" : "gorgee", { vol: 0.8, rate: 0.9 + 0.03 * k }), j.changeA(this.tel(k), { bu: bu.get(k)! });
        this.dis(k, reste(k) ? String(reste(k)) : fume ? "Aaah…" : "Santé !", reste(k) ? j.tons.or : j.tons.frais);
        if (!reste(k)) this.joie[k] = 1, j.sono.jouer("bon", { vol: 0.4, rate: 0.9 + 0.04 * k });
      };
      // Whoever has put the telephone down is not waited for all night.
      await j.jusqua(() => [...n.keys()].every((k) => !reste(k) || !this.ici(k)), fume ? 70 : 26 + 3 * max(...n.values()));
      j.entend = null, j.sono.tais(), this.garde();
      await j.attendre(0.8);
      this.bulle = [];
      if (non.size && !j.sansGage) return this.gage(pick([...non]));
      return;
    }
    // Nothing but people who have already had theirs.
    if (!j.sansGage && random() < 0.6) return this.gage(pick(repos));
    this.pose((g) => write(g, "Repos", CX, 300, { size: 120, color: j.tons.frais, shade: "rgba(0,0,0,.45)" })), this.mur("Repos. Un verre d’eau ?");
    await j.dire(this.une("bande_repos"), "tendre", "eau");
  }
  get non() {
    return this.j.sansGage ? "Je passe" : "Plutôt un gage";
  }
  /** Somebody has won the right to be unfair. */
  async donne(k: number, n: number) {
    const { j } = this, qui = this.jeu.filter((x) => x !== k && this.ici(x)), mode = j.mode;
    if (!qui.length || !this.ici(k)) return;
    if (mode === "eau") n = 1;
    if (mode === "nuage") n = min(n, 2, qui.length);
    const vers: { k: number; de: number }[] = [], mot = mode === "eau" ? "un gage" : `${n} ${unite(mode, n)}`;
    this.phare = k, (this.bulle = []), (this.joie[k] = 1);
    this.pose((g, u) => {
      write(g, `${this.nom(k)} distribue`, CX, 84, { size: 80, w: 960, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      tete(g, this.id(k), CX, 310, 128 * back(u * 2), { t: j.scene.t, joie: 1 });
      for (let i = 0; i < n; i++) {
        const v = vers[i], a = u * 1.3 + (i * 2 * PI) / n, x0 = CX + Math.cos(a) * 250, y0 = 310 + sin(a) * 96, p = v ? this.place(v.k) : null, q = v ? smooth((j.temps - v.de) * 1.7) : 0;
        if (q >= 1) continue;
        const x = p ? lerp(x0, p.x, q) : x0, y = p ? lerp(y0, p.y, q) - 180 * sin(q * PI) : y0;
        mode === "nuage" ? joint(g, x, y, 110, 1, u, -0.5) : mode === "eau" ? (pave(g, "#fffaf0", x - 34, y - 44, 68, 88, 8), write(g, "!", x, y, { size: 60, color: j.tons.vif })) : gobelet(g, x, y, 84, 0.8, u + i, "#ffb347", v ? 1 : 0);
      }
    });
    void j.dire(this.une("bande_donne"), "joie", "montre").catch(() => 0);
    this.mur(`${this.nom(k)} choisit…`, this.tous.filter((x) => x !== k));
    let l: number[] | null = null;
    j.entend = (x, r) => {
      if (x === k && r.r === "bande" && r.a === "donne" && Array.isArray(r.l)) l = r.l.filter((y) => qui.includes(y)).slice(0, n);
    };
    j.compte(22), j.montreA(this.tel(k), { t: "bande", ph: "donne", dit: `À qui, ${mot} ?`, gens: this.liste(qui), n, mode, reste: 22 });
    await j.jusqua(() => !!l || !this.ici(k), 22);
    j.compte(null), (j.entend = null), j.montreA(this.tel(k), { t: "mur", mot: "Envoyé !" });
    const du = new Map<number, number>();
    for (const x of l ?? shuffle(qui).slice(0, n)) {
      vers.push({ k: x, de: j.temps }), j.sono.jouer("glisse", { vol: 0.6 }), du.set(x, (du.get(x) ?? 0) + 1), this.convive(k).donne++;
      await j.attendre(0.28);
    }
    await j.attendre(0.5);
    du.forEach((x, y) => (this.dis(y, `+${x}`, j.tons.vif), (this.joie[y] = -0.7), (this.saut[y] = j.temps)));
    j.sono.jouer("splatch", { vol: 0.4 });
    await j.attendre(0.9);
    this.phare = -1;
    return this.sert(du);
  }
  /** Something silly, for one of them; the others throw flowers, or what they have. */
  async gage(k: number): Promise<void> {
    const { j } = this;
    if (!this.ici(k)) return;
    this.fait = [], (this.bulle = []), (this.phare = k), (this.joie[k] = -0.3);
    await j.dire(this.une("bande_gage"), "fier", "montre");
    for (let essai = 0; ; essai++) {
      const i = j.tire("gage_b", GAGES_B, (x) => (j.epice || !x.epice) && (!x.m || x.m === j.mode)), gage = GAGES_B[i], tout = gage.q === "tous";
      let fait = false, autre = false, non = false, dit = false;
      j.sono.jouer("carte");
      this.phare = tout ? -1 : k;
      this.pose((g, u) => carte(g, CX, 306, 900, 440, u, j.tons.vif, () => {
        write(g, tout ? "Tout le monde" : this.nom(k), 0, -154, { size: 60, color: j.tons.nuit }), write(g, gage.dit, 0, 36, { w: 810, size: 56, rows: 4, color: "#fff6e2" });
      }, 0.01));
      if (tout) this.montre((x) => ({ t: "mur", mot: "Tout le monde !", ...(x === k ? { ok: "C’est fait", non: "Autre chose" } : {}) }));
      else this.gradin.ouvre(this.tous.filter((x) => x !== k), `${this.nom(k)} a un gage`), j.montreA(this.tel(k), { t: "mur", mot: "À vous…", ok: "C’est fait", non: essai ? "Je passe" : "Autre chose" });
      j.entend = (x, r) => {
        if (this.gradin.recoit(x, r)) return;
        // Whoever invites may move things along.
        if (x !== k) return;
        if (r.r === "ok") fait = true;
        else if (r.r === "passe") essai && !tout ? (non = true) : (autre = true);
      };
      void j.dire(`gage_b.${i}`, "joie").then(() => (dit = true), () => 0);
      await j.jusqua(() => fait || autre || non || !this.ici(k), 90);
      if (!dit) j.sono.tais();
      j.entend = null, this.gradin.ferme();
      if (autre) { j.sono.jouer("glisse"); continue; }
      if (non) this.convive(k).sage++, this.mur("Sans façon"), await j.dire(j.une("sans_facon"), "tendre");
      else if (fait) {
        this.points(k, 1), (this.joie[k] = 1), (this.saut[k] = j.temps), this.mur("Bravo"), j.sono.jouer("applaudit", { vol: 0.7 }), j.scene.fete(CX, 300, 50), j.marcel.fait("applaudit");
        await j.attendre(1.5);
      }
      break;
    }
    this.phare = -1, this.garde();
  }
}
