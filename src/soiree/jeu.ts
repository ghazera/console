// The show itself: time, the two phones, Marcel's lines, and what is hung in front of the decor.
import { abs, back, box, clamp, disc, font, lines, max, min, PI, pick, sin, smooth, TAU, TEXTE, write, type G } from "./pinceau";
import { type Camps, TEINTE } from "./camps";
import { keep, kept } from "./fil";
import type { Dit } from "./corbelune/table";
import { Ecran } from "./ecran";
import type { Geste, Humeur } from "./marcel";
import { H, Scene, W } from "./scene";
import { Sono } from "./sono";
import { habille, tete, VRAIES } from "./tetes";
import type { Look } from "./garde-robe";
import { DIT, estColonel, estInvite, estMino, repliques, TETES, type Effet, type Mode, type Occasion, type Pet, type Tete } from "./textes";
import type { Ordre, Reponse, Vue } from "./vues";

export type Qui = 0 | 1;
export const DEUX: Qui[] = [0, 1];
export interface Tel {
  /** Its letter on the relay; null: the seat is empty. */
  lettre: string | null;
  /** The telephone itself, from one evening to the next. */
  qui: string | null;
  id: Tete | null;
  la: boolean;
  vue: Vue;
  n: number;
  capteurs: boolean;
  look?: Look | null;
  /** What the others call them, when there are more than two. */
  prenom?: string;
  /** Went home before the end. */
  parti?: true;
}
/** How many telephones the relay carries. */
export const PLACES_MAX = 12;
/** Thrown through the rounds when the evening stops. */
export class Fini extends Error {}
/** Only this round stops: somebody on stage has gone, and the others are waiting. */
export class Lache extends Error {}
const LINES = repliques();
export class Jeu {
  readonly scene: Scene;
  readonly sono = new Sono();
  readonly ecran = new Ecran();
  /** Seconds of the show: they stop when somebody is missing. */
  temps = 0;
  mode: Mode = "verre";
  epice = false;
  /** Dares, or nothing but what is in the glass. With water there is nothing else. */
  gages = true;
  get sansGage() {
    return !this.gages && this.mode !== "eau";
  }
  /** What a dare becomes when there are none: so much for each. */
  regle: ((recu: [number, number]) => Promise<void>) | null = null;
  /** Everybody who came. Two of them hold the stage: nearly always the only two. */
  gens: Tel[] = [this.vide(), this.vide()];
  tels: [Tel, Tel] = [this.gens[0], this.gens[1]];
  /** Two camps behind the two seats; null: one person on each. */
  camps: Camps | null = null;
  /** More than two tonight. */
  bande = false;
  /** Everybody plays at once: nobody is waited for, unless hardly anybody is left. */
  tablee = false;
  /** How many must be there, then: one is enough, down in the castle. */
  mini = 2;
  /** Drawn over everything else: what is thrown by those who watch. */
  voile: ((g: G) => void) | null = null;
  /** What is said by somebody who is not on stage; or by anybody, when everybody plays. */
  entend: ((k: number, r: Reponse) => void) | null = null;
  /** What the round does with an answer. */
  ecoute: ((i: Qui, r: Reponse) => void) | null = null;
  /** Last on the wall: what the page itself has to say. */
  enPlus: ((g: G) => void) | null = null;
  /** One of you has had enough. */
  quitte: (() => void) | null = null;
  /** What the round draws, with the seconds since it was hung. */
  private peint: ((g: G, u: number) => void) | null = null;
  pendu = 0;
  /** How low the clock hangs, when there are heads above. */
  horloge = 118;
  pendule = 1500;
  chrono: { fin: number; total: number; cache: boolean } | null = null;
  /** -1..1: how each of you takes it. */
  joie: [number, number] = [0.3, 0.3];
  fait: [boolean, boolean] = [false, false];
  montreTetes = false;
  /** Both are already somewhere in the picture: the little ones step down, unless somebody is missing. */
  seuls = false;
  /** No jokes on the wall: what is said is written plainly. */
  sobre = false;
  private bas = 0;
  /** How long a line under the picture may be, before it takes two. */
  ligne = 720;
  tampon: { mot: string; color: string; de: number } | null = null;
  /** What must not be forgotten while playing: stuck in a corner. */
  rappel: ((g: G) => void) | null = null;
  /** What is changed tonight in the round being played. */
  version = "";
  private vus: Record<string, number[]> = this.lu("soiree.vus");
  /** What he has already said, on any night: he says the rest first. */
  private dits: Record<string, number[]> = this.lu("soiree.dits");
  /** Whether the wall is kept light: one of the telephones may ask for it. */
  leger = () => false;
  /** How far the wall has been made lighter. */
  rang = () => 0;
  private waits: { test: () => boolean; end: number; yes: (x: boolean) => void; no: (e: Error) => void }[] = [];
  private envoi: (lettre: string, text: string) => void;
  private tick = 0;
  private image_ = 0;
  /** What a robot may look at when it plays in our place. */
  temoin: (() => unknown) | null = null;
  constructor(canvas: HTMLCanvasElement, envoi: (lettre: string, text: string) => void) {
    this.scene = new Scene(canvas);
    this.envoi = envoi;
    this.sono.texte = (id) => LINES[id] ?? "";
  }
  private lu(ou: string): Record<string, number[]> {
    try {
      return JSON.parse(kept(ou) ?? "{}") ?? {};
    } catch {
      return {};
    }
  }
  vide(): Tel {
    return { lettre: null, qui: null, id: null, la: false, vue: { t: "attente", mot: "" }, n: Math.floor(Math.random() * 1e6), capteurs: false };
  }
  get tons() {
    return this.scene.tons;
  }
  get marcel() {
    return this.scene.marcel;
  }
  set ambiance(m: Mode) {
    this.mode = this.sono.mode = m;
    this.scene.ambiance = m;
    this.gens.forEach((t) => this.envoieA(t));
  }
  set niveau(n: number) {
    this.marcel.niveau = this.sono.niveau = clamp(n || 0);
  }
  get niveau() {
    return this.marcel.niveau;
  }
  // --- Phones ----------------------------------------------------------------------------------
  montre(i: Qui, vue: Vue) {
    if (this.camps) return this.camps.montre(i, vue);
    const t = this.tels[i];
    t.vue = vue;
    t.n++;
    this.renvoie(i);
  }
  /** The same, for anybody in the room. */
  montreA(t: Tel, vue: Vue) {
    t.vue = vue, t.n++, this.envoieA(t);
  }
  changeA(t: Tel, part: Partial<Vue>) {
    t.vue = { ...t.vue, ...part } as Vue, this.envoieA(t);
  }
  /** The one who invited the others: the first who is still there. */
  get hote() {
    return max(0, this.gens.findIndex((t) => t.id && !t.parti && (t.la || !this.gens.some((x) => x.la && x.id && !x.parti))));
  }
  /** These two go up. */
  monte(a: number, b: number) {
    this.tels = [this.gens[a], this.gens[b]];
  }
  /** Same view, a little different: what is being written or drawn is not lost. */
  change(i: Qui, part: Partial<Vue>) {
    if (this.camps) return this.camps.change(i, part);
    const t = this.tels[i];
    t.vue = { ...t.vue, ...part } as Vue;
    this.renvoie(i);
  }
  tous(vue: Vue | ((i: Qui) => Vue)) {
    DEUX.forEach((i) => this.montre(i, typeof vue === "function" ? vue(i) : vue));
  }
  renvoie(i: Qui) {
    this.mains(i).forEach((t) => this.envoieA(t));
  }
  /** Every telephone that holds that end. */
  private mains(i: Qui): Tel[] {
    return this.camps ? this.camps.mains(i).map((k) => this.gens[k]) : [this.tels[i]];
  }
  private dis(i: Qui, o: Ordre) {
    for (const t of this.mains(i)) if (t.lettre) this.envoi(t.lettre, JSON.stringify(o));
  }
  /** Somebody else's turn to hold it; alone on one's side, one keeps it. */
  tourne(i?: Qui) {
    if (this.camps) i === undefined ? this.camps.tourne() : this.camps.passe(i);
  }
  /** The right answer, for those who all answered. */
  juge(bonnes: number | number[]) {
    this.camps?.juge(bonnes);
  }
  envoieA(t: Tel) {
    // A clock that is sent again must be right now, not as it was.
    if ("reste" in t.vue && this.chrono) t.vue = { ...t.vue, reste: this.reste } as Vue;
    if (t.lettre) this.envoi(t.lettre, JSON.stringify({ v: t.vue, n: t.n, qui: t.id ?? undefined, ton: this.mode, leger: this.leger(), looks: this.habits(), barre: this.camps?.barre(t), ...(this.bande ? { bande: (this.gens[this.hote] === t ? 1 : 2) as 1 | 2 } : {}), vrai: t.id && VRAIES[t.id] ? (VRAIES[t.id]!.on ? 1 : -1) * VRAIES[t.id]!.n : undefined, face: (this.tels[0] === t ? this.tels[1] : this.tels[1] === t ? this.tels[0] : null)?.id ?? undefined } satisfies Ordre));
  }
  private portes = "";
  /** Who wears what: put on here, and told to the telephones. */
  private habits(): [Tete, Look][] {
    const l = this.gens.flatMap((t): [Tete, Look][] => (t.id && t.look ? [[t.id, t.look]] : [])), s = JSON.stringify(l);
    if (s !== this.portes) (this.portes = s), TETES.forEach(({ id }) => habille(id, l.find(([x]) => x === id)?.[1] ?? null));
    return l;
  }
  /** A picture of what moves, for a telephone: the next one replaces it. */
  film(i: Qui, o: Extract<Ordre, { film: number[] }>) {
    this.dis(i, o);
  }
  filmA(t: Tel, o: Extract<Ordre, { film: number[] }>) {
    if (t.lettre) this.envoi(t.lettre, JSON.stringify(o));
  }
  signe(i: Qui, signe: "oui" | "non" | "toc") {
    this.dis(i, { signe });
  }
  signeA(t: Tel, signe: "oui" | "non" | "toc") {
    if (t.lettre) this.envoi(t.lettre, JSON.stringify({ signe } satisfies Ordre));
  }
  /** What the telephones will need to see: fetched while they talk. */
  prepare(i: Qui, prepare: ("visage" | "mains" | "corps")[]) {
    if (prepare.length) this.dis(i, { prepare });
  }
  /** A third telephone: no seat for it, unless it is one of you with another page. */
  plein(lettre: string, plus = false) {
    this.envoi(lettre, JSON.stringify({ v: { t: "plein", tetes: this.tels.map((t) => t.id), ...(plus ? { plus: true as const } : {}) }, n: 0, ton: this.mode } satisfies Ordre));
  }
  accuse(lettre: string, recu: number) {
    this.envoi(lettre, JSON.stringify({ recu } satisfies Ordre));
  }
  /** For the page that is open inside theirs. */
  manoir(t: Tel, manoir: Dit) { if (t.lettre) this.envoi(t.lettre, JSON.stringify({ manoir } satisfies Ordre)); }
  /** Something else covers the whole wall: no need to paint behind it. */
  cache = false;
  recharge(lettre: string) {
    this.envoi(lettre, JSON.stringify({ recharge: true } satisfies Ordre));
  }
  /** A picture, in pieces: the relay does not carry large loads. */
  image(i: Qui, url: string) {
    this.mains(i).forEach((t) => this.imageA(t, url));
  }
  imageA(t: Tel, url: string) {
    const sur = Math.ceil(url.length / 45000);
    if (t.lettre) for (let k = 0; k < sur; k++) this.envoi(t.lettre, JSON.stringify({ image: url.slice(k * 45000, (k + 1) * 45000), k, sur } satisfies Ordre));
  }
  /** As if nobody had come yet; the seats and the faces are kept. */
  remet() {
    this.ecoute = this.temoin = this.entend = this.voile = this.camps = null;
    this.tablee = false, (this.mini = 2);
    this.ecran.ferme();
    this.marcel.raccroche();
    this.scene.la.x = this.scene.la.to = this.scene.ici.x = this.scene.ici.to = 1900;
    this.scene.derriere = this.scene.piece = this.scene.noir = this.scene.plafond = null;
    this.scene.vise = { x: W / 2, y: H / 2, k: 1 };
    this.compte(null);
    this.tableau(null);
    this.fait = [false, false];
    this.joie = [0.3, 0.3];
    this.tampon = this.rappel = null;
    this.montreTetes = false;
    this.niveau = 0;
    this.scene.bu = this.scene.but = 0;
    this.marcel.suie = this.marcel.coup = this.marcel.sec = 0;
    this.marcel.verdit = -1;
    this.marcel.fige = false;
    this.marcel.arrete();
    this.marcel.habille(null);
    this.scene.fils = null;
    this.scene.place = { x: 300, y: 812, k: 0.98 };
    this.marcel.releve();
    this.marcel.humeur = "calme";
  }
  /** Whoever says it, wherever they sit. */
  recoitDe(k: number, r: Reponse) {
    // Everybody may be somewhere else than on stage: whoever may stop the evening still can.
    if (r.r === "quitte") return this.quitte?.();
    const t = this.gens[k], c = this.tablee ? null : this.camps, q = this.tablee ? -1 : this.tels.indexOf(t);
    if (c?.tient(k)) return r.r === "capteurs" ? void (t.capteurs = r.ok) : r.n === t.n ? c.recoit(c.cote(k) as Qui, k, r) : undefined;
    if (q >= 0) return this.recoit(q as Qui, r);
    if (r.r === "capteurs") t.capteurs = r.ok;
    else if (r.n === t.n) this.entend?.(k, r);
  }
  recoit(i: Qui, r: Reponse) {
    const t = this.tels[i];
    if (r.r === "quitte") return this.quitte?.();
    if (r.r === "capteurs") t.capteurs = r.ok;
    // An answer to a view that has gone means nothing any more.
    if (r.r === "capteurs" || r.n !== t.n) return;
    // "Passer" also cuts Marcel short: he is used to it.
    if (r.r === "passe") this.sono.tais();
    this.ecoute?.(i, r);
  }
  /** A card not seen yet, on this wall, on any night: then the oldest ones again. */
  tire<T>(pile: string, list: readonly T[], ok: (x: T) => boolean = () => true): number {
    return this.pioche(this.vus, "soiree.vus", pile, list.map((_, i) => i).filter((i) => ok(list[i])));
  }
  private pioche(memoire: Record<string, number[]>, ou: string, pile: string, all: number[]): number {
    const old = memoire[pile] ?? [], fresh = all.filter((i) => !old.includes(i)), i = pick(fresh.length ? fresh : old.filter((k) => all.includes(k)).slice(0, Math.ceil(all.length / 3)));
    memoire[pile] = [...old.filter((k) => k !== i), i];
    keep(ou, JSON.stringify(memoire));
    return i;
  }
  nom = (i: Qui) => this.tels[i].id ?? "loutre";
  // --- Time ------------------------------------------------------------------------------------
  get absent() {
    if (this.tablee) return this.gens.filter((t) => t.la && t.id).length < this.mini;
    if (this.camps) return DEUX.some((i) => !this.camps!.la(i).length);
    return this.montreTetes && DEUX.some((i) => !this.tels[i].la);
  }
  attendre(s: number) {
    return this.jusqua(() => false, s);
  }
  /** Waits for something, or for `s` seconds. True if it happened. */
  jusqua(test: () => boolean, s = Infinity): Promise<boolean> {
    return new Promise((yes, no) => this.waits.push({ test, end: this.temps + s, yes, no }));
  }
  arrete(e: () => Error = () => new Fini()) {
    const w = this.waits;
    this.waits = [];
    this.sono.tais();
    w.forEach((x) => x.no(e()));
  }
  /** `cache`: the round has a clock of its own to show. */
  compte(total: number | null, cache = false) {
    this.chrono = total === null ? null : { fin: this.temps + total, total, cache };
    this.tick = 0;
  }
  get reste() {
    return this.chrono ? max(0, this.chrono.fin - this.temps) : 0;
  }
  /** Hangs a picture in front of the decor; null takes it down. */
  tableau(draw: ((g: G, u: number) => void) | null) {
    this.seuls = this.sobre = false, (this.ligne = 720);
    (this.horloge = 118), (this.pendule = 1500);
    this.peint = draw;
    this.pendu = this.temps;
    this.scene.sombre = draw ? 1 : 0;
  }
  // --- Marcel ----------------------------------------------------------------------------------
  /** A line for the occasion: one never heard, as long as there is one; then those of long ago. */
  une(o: Occasion): string {
    const all = DIT[o] as readonly string[];
    // Those he has a voice for first.
    const seuls = this.bande ? all.map((s, k) => [s, k] as const).filter(([s]) => !/couple|vous deux|tous les deux|à deux|même lit|à la maison/i.test(s)).map(([, k]) => k) : [];
    const n = seuls.length ? seuls : all.map((_, k) => k), dites = n.filter((k) => this.sono.dite(`${o}.${k}`)), l = dites.length ? dites : n;
    return `${o}.${l.length < 2 ? l[0] : this.pioche(this.dits, "soiree.dits", o, l)}`;
  }
  /** `avec`: another line, said at the same time. */
  async dire(id: string, humeur?: Humeur, geste?: Geste, effet?: Effet, avec?: string) {
    if (humeur) this.marcel.humeur = humeur;
    if (geste) this.marcel.fait(geste);
    let over = false;
    void this.sono.dire(id, effet, avec).then(() => (over = true));
    await this.jusqua(() => over);
  }
  /** From where he stands, for the ears. */
  get cote() {
    return max(-0.6, min(0.6, ((this.scene.at.x - W / 2) / W) * 0.9));
  }
  /** Marcel, too, is only a bird. */
  pete(p: Pet | "court", qui: "marcel" | "mino" = "marcel", vol = 1) {
    this.sono.jouer(`pet_${p}`, { vol, pan: qui === "marcel" ? this.cote : 0.2 });
    if (qui === "marcel") this.marcel.fait("pete");
    this.scene.petDe(qui);
  }
  // --- Every picture ---------------------------------------------------------------------------
  /** How open the mouth of a passer-by is. */
  invite = 0;
  tic(dt: number) {
    if (!this.absent) (this.temps += dt), this.camps?.tic();
    this.bas += ((this.seuls && !this.absent ? 1 : 0) - this.bas) * min(1, dt * 5);
    const v = this.sono.tic(), p = this.sono.parole, him = !!p && estMino(p.id), col = !!p && estColonel(p.id), autre = !!p && estInvite(p.id);
    this.marcel.voix = him || col || autre ? 0 : v;
    this.invite = autre ? v : 0;
    this.scene.mino.voix = him ? v : 0;
    this.scene.colonel.voix = col ? v : 0;
    this.scene.step(dt);
    const now = this.waits;
    this.waits = [];
    for (const w of now) {
      if (w.test()) w.yes(true);
      else if (this.temps >= w.end) w.yes(false);
      else this.waits.push(w);
    }
    const left = Math.ceil(this.reste);
    if (this.chrono && !this.chrono.cache && left < 6 && left > 0 && left !== this.tick) this.sono.jouer("tic", { vol: 0.7, rate: left % 2 ? 1 : 0.84 });
    this.tick = left;
    // While a film is on, the projector needs its strength for the film.
    if (!this.cache && (this.ecran.etat === "vide" || ++this.image_ % 3 === 0)) this.scene.draw((g) => this.devant(g), (g) => this.dessus(g));
  }
  private devant(g: G) {
    g.save();
    this.peint?.(g, this.temps - this.pendu);
    g.restore();
    g.globalAlpha = 1;
  }
  private dessus(g: G) {
    const { tons, temps, scene: { t } } = this;
    if (this.montreTetes) for (const i of DEUX) {
      const x = 1392 + i * 118, y = 826 + this.bas * (this.camps ? 200 : 150), id = this.nom(i);
      g.globalAlpha = this.tels[i].la ? 1 : 0.35;
      g.fillStyle = this.fait[i] ? tons.frais : "rgba(0,0,0,.35)";
      disc(g, x, y, 54 + (this.fait[i] ? 3 * sin(t * 6) : 0));
      g.fill();
      tete(g, id, x, y, 47, { t, joie: this.joie[i] });
      g.globalAlpha = 1;
      if (this.camps) this.petits(g, i, x, y);
    }
    if (this.chrono && !this.chrono.cache && this.sobre) {
      // Down there the time is only a number.
      const hot = this.reste < 6;
      g.save(), (g.font = `400 ${hot ? 58 + 6 * sin(t * 12) : 46}px Georgia, serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.shadowColor = "#000"), (g.shadowBlur = 12), (g.fillStyle = hot ? "#d8574c" : "#cfc6b2"), g.fillText(String(Math.ceil(this.reste)), 1530, 58), g.restore();
    } else if (this.chrono && !this.chrono.cache) {
      const u = clamp(this.reste / this.chrono.total), x = this.pendule, y = this.horloge, hot = this.reste < 6;
      g.lineWidth = 13;
      g.strokeStyle = "rgba(0,0,0,.4)";
      disc(g, x, y, 48);
      g.fillStyle = tons.nuit;
      g.fill();
      g.stroke();
      g.strokeStyle = hot ? tons.vif : tons.or;
      g.lineCap = "round";
      g.beginPath();
      g.arc(x, y, 48, -PI / 2, -PI / 2 + TAU * u);
      g.stroke();
      write(g, String(Math.ceil(this.reste)), x, y + 4, { size: hot ? 52 + 8 * sin(t * 12) : this.reste > 99 ? 37 : 46, color: tons.texte });
    }
    this.rappel?.(g);
    this.voile?.(g);
    this.sousTitre(g);
    if (this.tampon) {
      const u = temps - this.tampon.de, k = back(u * 3.2);
      if (u > 1.9) this.tampon = null;
      else {
        g.save();
        g.translate(1010, 430);
        g.rotate(-0.09);
        g.scale(k, k);
        g.globalAlpha = 1 - smooth((u - 1.55) * 3);
        write(g, this.tampon.mot, 0, 0, { size: 190, color: this.tampon.color, shade: "rgba(0,0,0,.5)" });
        g.restore();
        g.globalAlpha = 1;
      }
    }
    this.enPlus?.(g);
    if (this.absent) {
      g.fillStyle = "rgba(0,0,0,.66)";
      g.fillRect(0, 0, W, H);
      if (this.tablee) {
        write(g, "Il n’y a plus personne", W / 2, 420, { size: 84, color: tons.texte });
        write(g, "Rallumez vos téléphones : on reprend où vous étiez.", W / 2, 510, { size: 34, family: TEXTE, weight: 500, color: tons.texte });
        return;
      }
      const i = DEUX.find((k) => !this.tels[k].la)!;
      tete(g, this.nom(i), W / 2, 360, 120, { t, joie: -0.8 });
      write(g, this.tels[i].vue.t === "photo" ? "On attend sa photo" : "Rallumez ce téléphone", W / 2, 560, { size: 74, color: tons.texte });
      write(g, this.bande ? "Sans nouvelles, on continue sans." : "Tout s’est arrêté pour vous attendre.", W / 2, 640, { size: 34, family: TEXTE, weight: 500, color: tons.texte });
    }
  }
  /** The rest of the camp, in a row above the one who holds it. */
  private petits(g: G, i: Qui, x: number, y: number) {
    const c = this.camps!, m = c.mene(i), l = c.l[i].filter((k) => k !== m && this.gens[k].id);
    l.forEach((k, a) => {
      const u = (a - (l.length - 1) / 2) * 27, z = y - 78 + abs(u) * 0.32;
      (g.globalAlpha = this.gens[k].la ? 1 : 0.35), (g.fillStyle = c.a(i, k) ? this.tons.frais : TEINTE[i]), disc(g, x + u, z, 17), g.fill(), tete(g, this.gens[k].id!, x + u, z, 14.5, { t: this.scene.t + a, joie: this.joie[i] });
    }), (g.globalAlpha = 1);
  }
  /** What he says, one sentence at a time, for those who laugh too loud to hear. */
  private sousTitre(g: G) {
    const p = this.sono.parole, text = p && LINES[p.id];
    if (!p || !text || p.cache) return;
    const bits = text.match(/[^.!?…]+[.!?…]+[\s»]*/g) ?? [text], all = bits.reduce((n, s) => n + s.length + 6, 0);
    let at = 0;
    const s = bits.find((b) => (at += b.length + 6) / all >= clamp(p.u)) ?? bits[bits.length - 1], line = s.replace(/^\.+\s*/, "").trim();
    if (!/\w/.test(line) || !this.ligne) return;
    if (this.sobre) {
      // In that house nobody writes in bubbles.
      g.save(), (g.font = "italic 400 34px Georgia, 'Times New Roman', serif"), (g.shadowColor = "#000"), (g.shadowBlur = 12), (g.fillStyle = "#f0eadc"), (g.textAlign = "center"), (g.textBaseline = "middle");
      const q = lines(g, line, 1180);
      q.forEach((x, i) => g.fillText(x, W / 2, 846 + (i - q.length + 1) * 43)), g.restore();
      return;
    }
    font(g, 30, TEXTE, 600);
    const L = this.ligne, l = lines(g, line, L), h = l.length * 38 + 20, w = min(L + 60, max(...l.map((x) => g.measureText(x).width)) + 52);
    g.fillStyle = "rgba(0,0,0,.62)";
    box(g, 880 - w / 2, 882 - h, w, h, 16);
    g.fill();
    write(g, line, 880, 882 - h / 2 + 1, { w: L, size: 30, rows: 3, family: TEXTE, weight: 600, color: "#fff", lead: 1.26 });
  }
}
/** A card that lands, a little crooked, then lies flat. */
export function carte(g: G, x: number, y: number, w: number, h: number, u: number, color: string, draw: (g: G) => void, tilt = 0) {
  const k = back(u * 2.6);
  if (k <= 0) return;
  g.save();
  g.translate(x, y + (1 - k) * 90);
  g.rotate(tilt + (1 - k) * 0.14);
  g.scale(max(0.01, k), max(0.01, k));
  g.fillStyle = "rgba(0,0,0,.3)";
  box(g, -w / 2 + 6, -h / 2 + 12, w, h, 26);
  g.fill();
  g.fillStyle = color;
  box(g, -w / 2, -h / 2, w, h, 26);
  g.fill();
  draw(g);
  g.restore();
}
