// More than one person behind each of the two seats: the same telephone in several hands, and several answers that become one.
import type { Jeu, Qui, Tel } from "./jeu";
import { max } from "./pinceau";
import type { Reponse, Vue } from "./vues";

/** How a round made for two is shared by two camps. Nothing: everybody holds the same thing, at the same time. */
export interface Partage {
  /** What only one of the camp can have in hand: the others watch, until it is their turn. */ seul?: Vue["t"][];
  /** What everybody sees, but only one of the camp steers. */ mene?: Reponse["r"][];
  /** Even without the hand, anybody may do that. */ libre?: (r: Reponse) => boolean;
  /** Every so many seconds, it goes to the next one. */ relais?: number;
  /** After that has been said, it goes to the next one. */ tour?: (r: Reponse) => boolean;
  /** One ballot box for everybody: the two camps give the same answer. */ uni?: true;
}
export const EQUIPES = ["L’équipe rose", "L’équipe bleue"] as const, TEINTE = ["#ff5d8f", "#5cc9ff"] as const;
type Mesure = Extract<Reponse, { r: "penche" | "molette" | "flot" | "garcon" | "curseur" }>;
const ATTENTE = 4;
/** Those who only look, or tell: there is nothing to steer on there. */
const SANS_MAIN = (v: Vue) => v.t === "plan" || (v.t === "judas" && v.role === "carnet") || (v.t === "flash" && v.role === "jambes");
export class Camps {
  readonly l: [number[], number[]];
  readonly p: Partage;
  private j: Jeu;
  private nom: (k: number) => string;
  /** What those who wait are looking at. */ private repos: (k: number) => void;
  /** Chairs: what each has just chosen; how often they were right; how often they were not. */
  readonly dits = new Map<number, number>();
  readonly juste = new Map<number, number>();
  readonly faux = new Map<number, number>();
  /** The last ballot, as long as it is on the wall: who wanted what. */ readonly urne = new Map<number, number>();
  /** A photograph, a private question: only for the one the wall shows, and nobody takes their place meanwhile. */ prive = false;
  /** Whose faces are being played with: the scissors may go round, they stay. */ acteurs: [number, number] | null = null;
  prenom = (i: Qui) => this.nom(this.acteurs?.[i] ?? this.mene(i));
  private votes: [Map<number, number>, Map<number, number>] = [new Map(), new Map()];
  /** This camp has spoken: too late for the others. */ private clos = [false, false];
  /** From when on a majority is enough. */ private des = [Infinity, Infinity];
  private assez: [Set<number>, Set<number>] = [new Set(), new Set()];
  private mesures = [new Map<number, Mesure>(), new Map<number, Mesure>()];
  private pouces: [Set<number>, Set<number>] = [new Set(), new Set()];
  private bas = [false, false];
  private coups = [0, 0];
  private traits = new Map<number, number[]>();
  /** The doors one would like open, or shut; and what the camp has said of them. */ private portes: [Map<number, string>, Map<number, string>] = [new Map(), new Map()];
  private porte = ["", ""];
  private main = 0;
  /** Whose telephone will not listen, or see. */ private sourds = new Set<number>();
  /** What each hears, or shakes: how loud, and when. */ private forces = [new Map<number, [number, number]>(), new Map<number, [number, number]>()];
  /** Who keeps a finger on it, whether it is their turn or not. */ private tenus = new Set<number>();
  constructor(j: Jeu, l: [number[], number[]], p: Partage = {}, repos: (k: number) => void = () => 0, nom: (k: number) => string = () => "") {
    (this.j = j), (this.l = l), (this.p = p), (this.repos = repos), (this.nom = nom), (this.main = j.temps);
    j.tels = [this.premier(0), this.premier(1)];
  }
  private tel = (k: number): Tel => this.j.gens[k];
  private premier = (i: Qui) => this.tel(this.la(i)[0] ?? this.l[i][0]);
  /** Those of a camp who are really there. */
  la = (i: Qui) => this.l[i].filter((k) => this.tel(k).la && this.tel(k).id && !this.tel(k).parti);
  cote = (k: number): Qui | -1 => (this.l[0].includes(k) ? 0 : this.l[1].includes(k) ? 1 : -1);
  /** The chair of the one the wall shows. */
  mene = (i: Qui) => this.j.gens.indexOf(this.j.tels[i]);
  /** Only one of them holds it, at the moment. */ seul = (i: Qui) => this.prive || !!this.p.seul?.includes(this.j.tels[i].vue.t);
  mains = (i: Qui): number[] => (this.seul(i) ? [this.mene(i)] : this.l[i]);
  /** Has already answered. */ a = (i: Qui, k: number) => this.votes[i].has(k);
  tient = (k: number) => { const i = this.cote(k); return i >= 0 && this.mains(i as Qui).includes(k); };
  montre(i: Qui, vue: Vue) {
    if (vue.t === "choix") this.l[i].forEach((k) => this.urne.delete(k));
    this.votes[i].clear(), (this.clos[i] = false), (this.des[i] = Infinity), this.assez[i].clear(), this.mesures[i].clear(), this.pouces[i].clear(), (this.bas[i] = false);
    this.portes[i].clear(), (this.porte[i] = "");
    if (!this.j.tels[i].la) this.passe(i, false);
    const un = this.prive || !!this.p.seul?.includes(vue.t), m = this.mene(i);
    this.l[i].forEach((k) => (!un || k === m ? this.j.montreA(this.tel(k), vue) : this.repos(k)));
  }
  change(i: Qui, part: Partial<Vue>) {
    // What one has chosen oneself stays on one's own telephone.
    this.mains(i).forEach((k) => { const v = this.votes[i].get(k); this.j.changeA(this.tel(k), v !== undefined && "pris" in part ? { ...part, pris: v } as Partial<Vue> : part); });
  }
  /** Who steers, for that telephone: nobody in particular, oneself, or somebody. */
  barre(t: Tel): string | undefined {
    const k = this.j.gens.indexOf(t), i = this.cote(k); if (i === -1 || !this.p.mene || this.prive || t.vue.t === "mur" || t.vue.t === "choix" || t.vue.t === "bande" || SANS_MAIN(t.vue) || this.la(i).length < 2) return;
    return this.j.tels[i] === t ? "" : this.nom(this.mene(i));
  }
  /** It goes to the next one of that camp. `donne`: with what was on it. */
  passe(i: Qui, donne = true) {
    const l = this.la(i), a = this.mene(i); if (!l.length) return;
    const b = l[(l.indexOf(a) + 1) % l.length]; if (b === a) return;
    const un = this.seul(i), vue = this.tel(a).vue; this.j.tels[i] = this.tel(b);
    if (un) donne && this.j.montreA(this.tel(b), vue), this.repos(a);
    // The same picture, but now somebody else steers.
    else if (this.p.mene) {
      this.l[i].forEach((k) => this.j.envoieA(this.tel(k))), this.j.signeA(this.tel(b), "toc");
      if (this.p.mene.includes("marche")) this.dit(i, { r: "marche", n: 0, b: this.tenus.has(b) });
    }
  }
  tourne() { this.passe(0), this.passe(1); }
  /** That was the right one: who had it? */
  juge(bonnes: number | number[]) {
    this.dits.forEach((x, k) => { const m = (typeof bonnes === "number" ? x === bonnes : bonnes.includes(x)) ? this.juste : this.faux; m.set(k, (m.get(k) ?? 0) + 1); }), this.dits.clear();
  }
  // --- What they say ------------------------------------------------------------------------------
  recoit(i: Qui, k: number, r: Reponse) {
    if (this.seul(i)) return this.dit(i, r);
    if (r.r === "marche") r.b ? this.tenus.add(k) : this.tenus.delete(k);
    if (this.p.mene?.includes(r.r) && this.mene(i) !== k && !this.p.libre?.(r)) return;
    const n = max(1, this.la(i).length);
    switch (r.r) {
      case "choix": {
        const v = this.votes[i]; if (this.clos[i] || v.has(k)) return;
        v.set(k, r.i), this.dits.set(k, r.i), this.urne.set(k, r.i), this.j.changeA(this.tel(k), { pris: r.i } as Partial<Vue>), this.j.sono.jouer("pop", { vol: 0.6, rate: 0.9 + 0.05 * v.size, pan: i ? 0.35 : -0.35 });
        if (this.tous(i)) this.tranche(i); else if (this.compte(i)[1] > this.votants(i).length / 2) this.des[i] = Math.min(this.des[i], this.j.temps + ATTENTE);
        return;
      }
      // Finished: most of them must have said so. The others go on, meanwhile.
      case "ok": {
        const a = this.assez[i]; if (this.clos[i] || a.has(k)) return; a.add(k);
        if (a.size > n / 2 || n < 2) return a.clear(), this.dit(i, r);
        return this.j.montreA(this.tel(k), { t: "mur", mot: "On attend votre équipe" });
      }
      // One of them would not be heard, or seen: the others will do.
      case "voit": if (r.ok === false) { this.sourds.add(k); if (this.la(i).some((x) => !this.sourds.has(x))) return; } this.dit(i, r); return;
      case "son": case "bouge": {
        const f = this.forces[i], t = this.j.temps, v = r.r === "son" ? r.v : r.e; f.set(k, [Number(v) || 0, t]);
        // As often as one alone would, and as loud as the loudest. Shaking, there is always one who scratches: the second one, then.
        if (k !== [...f].filter(([, x]) => t - x[1] < 0.4)[0]?.[0]) return;
        const l = [...f.values()].filter((x) => t - x[1] < 0.25).map((x) => x[0]).sort((a, b) => b - a), x = l[r.r === "bouge" && l.length > 3 ? 1 : 0] ?? 0; return this.dit(i, r.r === "son" ? { ...r, v: x } : { ...r, e: x });
      }
      // Six thumbs do not walk six times as fast.
      case "pas": this.dit(i, { ...r, d: r.d / n }); return;
      case "passe": this.assez[i].add(k); if (this.assez[i].size >= Math.ceil(n / 2)) this.assez[i].clear(), this.j.sono.tais(), this.dit(i, r); return;
      case "penche": case "molette": case "flot": case "garcon": case "curseur": {
        const m = this.mesures[i]; m.set(k, r); const l = [...m.values()].filter((x) => x.r !== "curseur" || x.b !== false), moy = (f: string) => l.reduce((s, x) => s + (Number((x as unknown as Record<string, number>)[f]) || 0), 0) / max(1, l.length);
        if (r.r === "curseur") return this.dit(i, { ...r, x: moy("x"), y: moy("y"), b: l.length > 0 });
        return this.dit(i, { ...r, ...(r.r === "penche" ? { y: moy("y") } : r.r === "garcon" ? { x: moy("x"), y: moy("y"), v: moy("v"), e: moy("e") } : { v: moy("v") }) } as Reponse);
      }
      // A thumb is down when most of them are.
      case "pouce": { const p = this.pouces[i]; r.bas ? p.add(k) : p.delete(k); const bas = p.size > n / 2; if (bas !== this.bas[i]) (this.bas[i] = bas), this.dit(i, { ...r, bas }); return; }
      // As many of them as there are hands: it would go much too fast.
      case "secoue": if (this.coups[i]++ % n === 0) this.dit(i, r); return;
      // One of them has it wrong: all of them do. Right, it takes most of them.
      case "ordre": if (this.tel(k).vue.t === "ordre" && (this.tel(k).vue as { k: string }).k === "tourne") return this.dit(i, r); if (!r.ok) return this.clos[i] ? undefined : ((this.clos[i] = true), this.dit(i, r)); this.assez[i].add(k); if (this.assez[i].size > n / 2 && !this.clos[i]) (this.clos[i] = true), this.dit(i, r); return;
      // A door: what most of them want, now; one may change one's mind.
      case "porte": case "tourne": {
        const p = this.portes[i], v = r.r === "porte" ? r.v : "oui"; p.get(k) === v ? p.delete(k) : p.set(k, v);
        const m = ["ouvre", "ferme", "oui"].find((x) => [...p.values()].filter((y) => y === x).length > n / 2) ?? ""; if (m === this.porte[i]) return;
        // What it was is taken back, the way one alone would do it.
        const avant = this.porte[i]; this.porte[i] = m; return this.dit(i, r.r === "tourne" ? r : { ...r, v: (m || avant) as "ouvre" });
      }
      case "efface": if (this.mene(i) === k) this.dit(i, r); return;
      // Two people drawing at once must not tie their lines together.
      case "trait": { const p = [...(this.traits.get(k) ?? []), ...r.p]; if (r.f) this.traits.delete(k), this.dit(i, { ...r, p }); else this.traits.set(k, p); return; }
      default: this.dit(i, r);
    }
  }
  private dit(i: Qui, r: Reponse) { this.j.ecoute?.(i, r); if (this.p.tour?.(r)) this.passe(i); }
  private votants = (i: Qui) => (this.p.uni ? [...this.la(0), ...this.la(1)] : this.la(i));
  private vote = (k: number) => this.votes[0].get(k) ?? this.votes[1].get(k);
  private tous = (i: Qui) => this.votants(i).every((k) => this.vote(k) !== undefined);
  /** What most of them want, and how many they are. */
  private compte(i: Qui): [number, number] {
    const n = new Map<number, number>(); (this.p.uni ? [...this.votes[0].values(), ...this.votes[1].values()] : [...this.votes[i].values()]).forEach((x) => n.set(x, (n.get(x) ?? 0) + 1));
    return [...n].reduce<[number, number]>((a, b) => (b[1] > a[1] ? b : a), [-1, 0]);
  }
  private tranche(i: Qui) {
    const [x] = this.compte(i), l = this.p.uni ? ([0, 1] as Qui[]).filter((q) => !this.clos[q]) : [i];
    l.forEach((q) => (this.clos[q] = true)), x >= 0 && l.forEach((q) => this.dit(q, { r: "choix", n: 0, i: x }));
  }
  tic() {
    const { j } = this, tard = !!j.chrono && j.reste < 0.4;
    for (const i of [0, 1] as Qui[]) {
      if (!this.clos[i] && this.compte(i)[1] && (tard || j.temps > this.des[i] || this.tous(i))) this.tranche(i);
      if (!j.tels[i].la && this.la(i).length) this.passe(i);
    }
    if (this.prive) this.main = j.temps;
    if (this.p.relais && j.temps - this.main > this.p.relais) (this.main = j.temps), this.tourne();
  }
}
