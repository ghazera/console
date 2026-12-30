// How everything down there moves. No recorded gesture: angles, written by hand, one bone after another, and joints that follow one another with a little delay.
import { abs, clamp, cos, max, min, sin } from "../pinceau";
import type { Allure } from "./betes";
import type { M4, Modele, V3 } from "./grave3d";

export type Geste = "repos" | "alerte" | "marche" | "attaque" | "garde" | "touche" | "mort" | "victoire" | "defaite" | "parle" | "assis" | "leve" | "pousse" | "souffle" | "montre" | "lance" | "peur" | "surgit";
/** What it does with its arms when it strikes. */
export type Coup = "masse" | "taille" | "dague" | "sort" | "arc" | "fiole" | "baton" | "griffes" | "poing";
export const COUPS: Record<string, Coup> = { forgeron: "masse", voleur: "dague", erudit: "sort", chasseur: "arc", moine: "baton", alchimiste: "fiole", sergent: "taille", servant: "griffes", chevalier: "taille", contrefort: "poing", aveugle: "sort", armure: "taille", dechu: "sort", tourmenteur: "masse", cuisinier: "taille", racine: "poing", ange: "sort", geolier: "masse", archiviste: "sort", roi: "taille", reine: "sort", bourreau: "masse", peste: "baton", porte: "masse", colporteur: "sort", vieux: "sort" };
/** Seconds a gesture takes. */
export const DUREE: Record<Geste, number> = { repos: 0, alerte: 0, marche: 0, attaque: 0.95, garde: 0.8, touche: 0.55, mort: 1.5, victoire: 0, defaite: 0, parle: 0, assis: 0, leve: 1.1, pousse: 1.4, souffle: 1.7, montre: 0, lance: 0.9, peur: 0, surgit: 1.2 };
const S = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, bosse = (a: number, b: number, c: number, d: number, x: number) => S(a, b, x) - S(c, d, x);

export class Corps {
  readonly os: Float32Array; private W: Float32Array; private a: Float32Array; private b: Float32Array; private ix = new Map<string, number>(); private neuf = true; private g0: Geste = "repos";
  /** What the whole body adds to where it is put. */
  dx = 0; dy = 0; dz = 0; penche = 0; roule = 0; tourne = 0; private r = [0, 0, 0, 0, 0, 0]; readonly coup: Coup; private genou: number; private anneaux: number; private pattes: string[] = []; readonly m: Modele; readonly allure: Allure; readonly graine: number;
  constructor(m: Modele, allure: Allure, graine = Math.random() * 9, coup?: Coup) {
    (this.m = m), (this.allure = allure), (this.graine = graine); const n = m.os.length; (this.os = new Float32Array(n * 12)), (this.W = new Float32Array(n * 12)), (this.a = new Float32Array(n * 3)), (this.b = new Float32Array(n * 3)), m.os.forEach((o, i) => this.ix.set(o.nom, i)), (this.coup = coup ?? COUPS[m.nom] ?? "griffes"), (this.genou = m.nom === "marcel" ? -1 : 1), (this.anneaux = m.os.filter((o) => o.nom.startsWith("anneau")).length), (this.pattes = m.os.filter((o) => /^tent\d[DG]0$/.test(o.nom)).map((o) => o.nom.slice(0, 6)));
  }
  a_(nom: string) { return this.ix.has(nom); }
  private o(nom: string, x = 0, y = 0, z = 0) { const i = this.ix.get(nom); if (i !== undefined) (this.b[i * 3] += x), (this.b[i * 3 + 1] += y), (this.b[i * 3 + 2] += z); }
  /** Both sides at once; the left one is a mirror. */
  private p(nom: string, x = 0, y = 0, z = 0) { this.o(nom + "D", x, y, z), this.o(nom + "G", x, -y, -z); }

  /** t: the time; tg: since the gesture began; v: how fast it walks; dir: where it looks, from its shoulder. */
  pose(t: number, dt: number, g: Geste, tg: number, v = 1, regard = 0, etat = 0) {
    const u = t + this.graine, p = DUREE[g] ? clamp(tg / DUREE[g]) : tg; this.b.fill(0), this.r.fill(0);
    if (this.a_("bassin")) this.debout(u, g, p, tg, v); else if (this.allure === "quatre") this.quatre(u, g, p, v); else if (this.allure === "araignee") this.araignee(u, g, p, v); else if (this.anneaux) this.serpent(u, g, p); else if (this.a_("couvercle")) this.coffre(u, g, p); else if (this.a_("oeil")) this.oeil(u, g, p); else if (this.a_("aileD")) this.vol(u, g, p); else this.masse(u, g, p);
    this.o("tete", etat * 0.25, regard * 0.6, 0), this.o("torse", 0, regard * 0.25, 0), this.o("oeil", 0, regard * 0.5, 0);
    const vif = g === "attaque" || g === "touche" || g === "garde" || g === "lance" ? 26 : g === "mort" ? 14 : 9, k = this.neuf || (g !== this.g0 && g === "surgit") ? 1 : 1 - Math.exp(-dt * vif); (this.neuf = false), (this.g0 = g);
    for (let i = 0; i < this.a.length; i++) this.a[i] += (this.b[i] - this.a[i]) * k; const q = this.r; (this.dx += (q[0] - this.dx) * k), (this.dy += (q[1] - this.dy) * k), (this.dz += (q[2] - this.dz) * k), (this.penche += (q[3] - this.penche) * k), (this.roule += (q[4] - this.roule) * k), (this.tourne += (q[5] - this.tourne) * k);
    this.chaine(); if (this.a_("jambeD") && !/flotte/.test(this.allure)) this.sol();
  }

  // --- On two legs ------------------------------------------------------------------------------------------------------------
  private debout(u: number, g: Geste, p: number, tg: number, v: number) {
    const G = this.genou, flotte = this.allure === "flotte", marcel = this.m.nom === "marcel", sf = sin(u * 1.7), lent = sin(u * 0.63), pantin = this.m.nom === "pantin";
    // Breath: the chest, then the shoulders, then the head.
    this.o("torse", 0.025 * sf, 0.03 * lent, 0), this.o("tete", -0.02 * sin(u * 1.7 - 0.7), 0.06 * sin(u * 0.41), 0.02 * lent), this.p("bras", 0.03 * sin(u * 1.7 - 0.4), 0, 0.05 + 0.015 * sf), this.p("avant", -0.18, 0, 0), this.o("cape", 0.05 + 0.03 * sin(u * 1.1), 0, 0.02 * lent), this.o("voile0", 0.10 * sin(u * 1.3), 0, 0.07 * sin(u * 0.9)), this.o("voile1", 0.18 * sin(u * 1.3 - 0.9), 0, 0.12 * sin(u * 0.9 - 0.8)), this.p("aile", 0, -0.12 + 0.05 * sin(u * 0.9), 0.04 * sf), this.p("plume", 0, -0.10 + 0.06 * sin(u * 0.9 - 0.5), 0), this.p("bras2", -0.5 + 0.08 * sin(u * 1.1), 0, 0.3), this.p("avant2", -0.9 + 0.1 * sin(u * 1.1 - 0.6), 0, 0);
    if (flotte) (this.r[1] = 0.10 + 0.07 * sin(u * 1.2)), this.p("cuisse", 0.18 + 0.06 * sf, 0, 0), this.p("jambe", 0.3, 0, 0);
    if (pantin) this.o("tete", 0, 0, 0.28 * Math.sign(sin(u * 0.7)) * S(0.6, 0.9, abs(sin(u * 0.7)))), this.p("bras", -0.25 + 0.2 * sin(u * 2.1), 0, 0.35), this.p("avant", -0.8, 0, 0), this.o("machoire", 0.18 * max(0, sin(u * 5)), 0, 0), (this.r[1] = 0.05 * abs(sin(u * 2.3)));
    if (marcel) this.o("cou0", 0.04 * sf, 0, 0), this.o("cou1", -0.05 * sin(u * 1.7 - 0.5), 0.05 * lent, 0), this.o("cou2", 0.05 * sin(u * 1.7 - 0.9), 0, 0), this.o("queue", 0.08 * sin(u * 2.2), 0.1 * lent, 0), this.o("lanterne", 0.10 * sin(u * 1.9), 0, 0.12 * sin(u * 1.45));
    const arme = () => { if (marcel) return; this.p("cuisse", -0.30, 0, 0.10), this.p("jambe", 0.46 * G, 0, 0), this.o("cuisseD", 0.32, 0, 0), this.o("cuisseG", -0.16, 0, 0), this.o("torse", 0.12, 0.10, 0), this.o("tete", -0.10, -0.08, 0), this.o("brasD", -0.42 + 0.05 * sin(u * 2.3), 0, 0.12), this.o("avantD", -0.75, 0, 0), this.o("brasG", -0.62 + 0.05 * sin(u * 2.3 + 1), 0, -0.10), this.o("avantG", -0.85, 0, 0); };
    switch (g) {
      case "alerte": arme(); break;
      case "marche": { const f = u * (marcel ? 5.4 : 6.6) * v, A = marcel ? 0.42 : 0.52, c = sin(f), d = sin(f + 1.9); this.o("cuisseD", -A * c - 0.06), this.o("cuisseG", A * c - 0.06), this.o("jambeD", G * (0.16 + 0.85 * max(0, d))), this.o("jambeG", G * (0.16 + 0.85 * max(0, -d))), this.o("bassin", 0, 0.08 * c, 0.03 * sin(f)), this.o("torse", 0.10, -0.12 * c, 0), this.o("tete", -0.06, 0.08 * c, 0), this.o("brasD", 0.45 * c * (marcel ? 0.1 : 1)), this.o("brasG", -0.45 * c), this.p("avant", -0.30), this.o("cape", 0.42 + 0.08 * sin(f * 2), 0, 0), marcel && (this.o("cou0", 0.16 * sin(f * 2)), this.o("cou1", -0.22 * sin(f * 2)), this.o("cou2", 0.10 * sin(f * 2)), this.o("lanterne", 0.22 * sin(f * 2 + 1), 0, 0.12 * c)); break; }
      case "attaque": arme(), this.frappe(p); break;
      case "garde": { const k = bosse(0, 0.18, 0.7, 1, p); arme(), this.p("cuisse", -0.35 * k), this.p("jambe", 0.55 * k * G), this.o("torse", 0.20 * k, -0.25 * k), this.o("brasD", -0.95 * k, 0, -0.30 * k), this.o("avantD", -0.95 * k, 0, 0), this.o("brasG", -0.90 * k, 0, 0.28 * k), this.o("avantG", -0.9 * k), this.o("tete", 0.22 * k), (this.r[2] = -0.10 * k); break; }
      case "touche": { const k = bosse(0, 0.16, 0.3, 1, p); arme(), this.o("torse", -0.62 * k, 0.40 * k, 0.12 * k), this.o("tete", -0.45 * k, 0.30 * k), this.p("bras", 0.55 * k, 0, 0.75 * k), this.p("avant", -0.35 * k), (this.r[2] = -0.38 * k), (this.r[3] = -0.12 * k); break; }
      case "mort": { const a = S(0, 0.38, p), b = S(0.34, 0.78, p); this.p("cuisse", -0.55 * a * (1 - b)), this.p("jambe", 1.75 * a * (1 - 0.8 * b) * G), this.o("torse", 0.42 * a - 0.25 * b, 0.2 * a), this.o("tete", 0.55 * a - 0.35 * b, 0.4 * b), this.p("bras", 0.25 * a - 1.0 * b, 0, 0.35 * a + 0.3 * b), this.p("avant", -0.35 * a), this.o("cape", -0.2 * b), this.p("aile", 0, 0.5 * b, -0.6 * b), marcel && (this.o("cou0", 0.8 * b), this.o("cou1", 0.4 * b)), (this.r[3] = 1.42 * b), (this.r[1] = 0.10 * b), flotte && (this.r[1] = -0.35 * b); break; }
      case "victoire": { const f = u * 5.2, s = abs(sin(f)); this.r[1] = 0.10 * s; this.p("bras", -2.45 + 0.22 * s, 0, 0.32), this.p("avant", -0.35 + 0.3 * s), this.o("tete", -0.25), this.o("torse", -0.10, 0.12 * sin(f)), this.p("cuisse", -0.16 * (1 - s)), this.p("jambe", 0.3 * (1 - s) * G); break; }
      case "defaite": { const a = S(0, 0.9, tg); this.o("cuisseD", -0.12 * a), this.o("jambeD", 1.55 * a * G), this.o("cuisseG", -1.45 * a), this.o("jambeG", 1.50 * a * G), this.o("torse", 0.50 * a), this.o("tete", 0.62 * a), this.p("bras", -0.35 * a, 0, 0.06), this.p("avant", -0.4 * a); break; }
      case "repos": break;
      case "assis": this.p("cuisse", -1.62, 0, 0.20), this.p("jambe", 1.35 * G), this.o("torse", 0.22), this.o("tete", 0.34 + 0.04 * sf), this.p("bras", -0.72, 0, 0.10), this.p("avant", -0.55); break;
      case "leve": { const a = 1 - S(0, 0.85, p); this.p("cuisse", -1.62 * a, 0, 0.2 * a), this.p("jambe", 1.35 * a * G), this.o("torse", 0.22 * a + 0.45 * bosse(0.1, 0.4, 0.5, 0.9, p)), this.o("tete", 0.34 * a - 0.2 * bosse(0.6, 0.8, 0.9, 1, p)), this.p("bras", -0.72 * a), this.p("avant", -0.55 * a); break; }
      case "parle": { const w = sin(u * 3.1) * 0.5 + sin(u * 1.9) * 0.5; if (marcel) this.o("cou1", 0.08 * sin(u * 6.5)), this.o("machoire", 0.10 + 0.22 * max(0, sin(u * 11) * sin(u * 3.7 + 1))), this.o("tete", 0.05 * sin(u * 4.3), 0.16 * w, 0.06 * w), this.o("brasG", -0.65 - 0.25 * w, 0, -0.45 - 0.2 * sin(u * 2.3)), this.o("avantG", -0.5 + 0.3 * w); else this.o("brasG", -0.55 - 0.25 * w, 0, -0.18), this.o("avantG", -0.95 + 0.25 * w), this.o("tete", 0.04 * sin(u * 5), 0.14 * w); break; }
      case "montre": this.o("brasG", -1.45, 0, -0.10), this.o("avantG", -0.05), this.o("torse", 0, 0.22, 0), marcel && this.o("machoire", 0.10 + 0.22 * max(0, sin(u * 11) * sin(u * 3.7 + 1))); break;
      case "pousse": { const k = bosse(0, 0.3, 0.8, 1, p), e = 0.05 * sin(u * 24) * bosse(0.25, 0.4, 0.55, 0.65, p); this.p("bras", -1.42 * k), this.p("avant", -0.45 * k + e), this.o("torse", 0.42 * k + e), this.o("cuisseD", 0.42 * k), this.o("jambeD", 0.25 * k * G), this.o("cuisseG", -0.62 * k), this.o("jambeG", 0.75 * k * G), this.o("tete", -0.2 * k); break; }
      case "lance": { const a = bosse(0, 0.35, 0.4, 0.55, p), h = bosse(0.42, 0.56, 0.7, 1, p); arme(), this.o("brasD", 0.35 * a - 0.95 * h), this.o("avantD", -0.75 * a + 0.55 * h), this.o("torse", -0.10 * a + 0.28 * h, 0.35 * a - 0.3 * h); break; }
      case "peur": { const w = 0.03 * sin(u * 31); this.p("cuisse", -0.42), this.p("jambe", 0.72 * G), this.o("torse", 0.24 + w, 0.15), this.p("bras", -1.15 + w, 0, -0.12), this.p("avant", -1.65), this.o("tete", 0.16 + w, -0.25); break; }
      case "souffle": { const a = bosse(0, 0.4, 0.45, 0.6, p), h = bosse(0.45, 0.6, 0.85, 1, p); arme(), this.o("torse", -0.45 * a + 0.35 * h), this.o("tete", -0.35 * a + 0.1 * h), this.p("bras", -1.7 * a - 1.35 * h, 0, 0.55 * a), this.p("avant", -0.2 * a + 0.5 * h), this.p("bras2", -1.2 * a), this.o("machoire", 0.5 * h); break; }
      case "surgit": { const a = 1 - S(0, 0.9, p); arme(), (this.r[1] = -1.75 * a), this.p("bras", -2.2 * a, 0, 0.2 * a), this.o("tete", -0.5 * a); break; }
    }
  }
  private frappe(p: number) {
    const a = bosse(0, 0.32, 0.36, 0.46, p), h = bosse(0.37, 0.46, 0.68, 1, p), G = this.genou; this.o("cuisseG", -0.30 * h), this.o("cuisseD", 0.32 * h), this.o("jambeG", 0.25 * h * G);
    switch (this.coup) {
      case "masse": this.o("brasD", -2.35 * a - 0.85 * h, 0, 0.15 * a), this.o("avantD", -0.55 * a + 0.62 * h), this.o("brasG", -1.9 * a - 0.75 * h), this.o("avantG", -0.3 * a + 0.5 * h), this.o("torse", -0.42 * a + 0.62 * h, 0.25 * a - 0.2 * h), this.o("tete", 0.1 * a - 0.3 * h); break;
      case "taille": this.o("brasD", -2.05 * a - 0.95 * h, 0, 0.55 * a - 0.5 * h), this.o("avantD", -0.5 * a + 0.68 * h), this.o("torse", -0.18 * a + 0.34 * h, 0.65 * a - 0.72 * h), this.o("brasG", 0.3 * a + 0.55 * h, 0, -0.2), this.o("tete", 0, -0.45 * a + 0.4 * h); break;
      case "dague": { const h2 = bosse(0.52, 0.6, 0.72, 0.95, p); this.o("torse", 0.32 * h + 0.1 * a, 0.7 * a - 0.75 * h + 1.1 * h2), this.o("brasD", 0.55 * a - 1.15 * h + 0.8 * h2), this.o("avantD", -0.7 * a + 0.75 * h - 0.6 * h2), this.o("brasG", 0.3 * h - 1.35 * h2), this.o("avantG", 0.75 * h2); break; }
      case "sort": this.p("bras", 0.25 * a - 0.98 * h, 0, 0.5 * a), this.p("avant", -0.55 * a + 0.6 * h), this.o("torse", -0.28 * a + 0.22 * h), this.o("tete", -0.22 * a), this.p("bras2", -0.9 * h, 0, 0.3 * a), this.p("aile", 0, 0.5 * a - 0.4 * h, 0.4 * a), this.p("plume", 0, 0.4 * a - 0.3 * h); break;
      case "arc": { const k = bosse(0.02, 0.2, 0.75, 1, p), l = bosse(0.12, 0.40, 0.44, 0.48, p); this.o("torse", 0, -0.72 * k), this.o("tete", 0, 0.62 * k), this.o("brasG", -0.88 * k, 0, -0.15 * k), this.o("avantG", 0.82 * k), this.o("brasD", -1.05 * k, -0.2 * l, 0.35 * l), this.o("avantD", -0.65 * k - 0.95 * l); break; }
      case "fiole": this.o("brasG", -2.1 * a - 0.9 * h), this.o("avantG", -0.35 * a + 0.75 * h), this.o("torse", -0.25 * a + 0.42 * h, -0.45 * a + 0.5 * h), this.o("brasD", 0.35 * h); break;
      case "baton": this.o("torse", 0.12 * h, 0.95 * a - 1.05 * h), this.o("brasD", -0.75 * a - 0.95 * h, 0, 0.55 * a - 0.25 * h), this.o("avantD", 0.35 * a + 0.55 * h), this.o("tete", 0, -0.7 * a + 0.7 * h), this.o("brasG", -0.4 * h, 0, -0.3 * a); break;
      case "poing": this.p("bras", -2.35 * a - 0.55 * h, 0, 0.25 * a), this.p("avant", 0.35 * a + 0.55 * h), this.o("torse", -0.38 * a + 0.72 * h), this.o("tete", -0.25 * a - 0.2 * h); break;
      case "griffes": { const h2 = bosse(0.50, 0.58, 0.72, 1, p); this.o("brasD", -1.65 * a - 0.45 * h, 0, 0.65 * a - 0.45 * h), this.o("avantD", 0.1 * a + 0.55 * h), this.o("brasG", -1.45 * bosse(0.15, 0.42, 0.48, 0.56, p) - 0.5 * h2, 0, -0.6 * a + 0.4 * h2), this.o("avantG", 0.5 * h2), this.o("torse", -0.25 * a + 0.52 * h, 0.4 * a - 0.45 * h + 0.6 * h2), this.o("tete", -0.35 * h), this.o("machoire", 0.5 * a + 0.3 * h), this.p("aile", 0, 0.6 * a - 0.5 * h, 0.5 * a - 0.4 * h); break; }
    }
  }

  // --- On four --------------------------------------------------------------------------------------------------------------------
  private quatre(u: number, g: Geste, p: number, v: number) {
    const cr = this.m.nom === "crapaud", sf = sin(u * 2.4); this.o("torse", 0.02 * sf), this.o("cou", 0.05 * sin(u * 1.3), 0.12 * sin(u * 0.5)), this.o("tete", 0.05 * sin(u * 1.3 - 0.5), 0.12 * sin(u * 0.5 - 0.4), 0.05 * sin(u * 0.8)), this.o("queue", 0.12 * sin(u * 2.1), 0.35 * sin(u * 3.3)), this.o("machoire", 0.10 + 0.06 * sf);
    const pas = (f: number, A: number) => { for (const [n, m, d] of [["epauleD", "patteD", 0], ["epauleG", "patteG", Math.PI], ["hancheD", "jarretD", Math.PI], ["hancheG", "jarretG", 0]] as const) this.o(n, -A * sin(f + d)), this.o(m, 0.9 * A * max(0, sin(f + d + 1.7)) * (n[0] === "h" ? 1 : 1)); };
    switch (g) {
      case "marche": pas(u * 8 * v, cr ? 0.3 : 0.55), (this.r[1] = 0.05 * abs(sin(u * 8 * v))), this.o("cou", 0.10 * sin(u * 16 * v)); break;
      case "alerte": this.o("cou", 0.28), this.o("tete", -0.22), this.p("epaule", 0.12), this.p("patte", -0.10), (this.r[3] = 0.05), this.o("machoire", 0.14 + 0.05 * sin(u * 13)), (this.r[2] = 0.05 * sin(u * 1.9)); break;
      case "attaque": { const a = bosse(0, 0.3, 0.34, 0.46, p), h = bosse(0.34, 0.48, 0.66, 1, p); this.r[1] = -0.10 * a + 0.42 * bosse(0.32, 0.45, 0.5, 0.72, p); this.r[3] = -0.28 * h + 0.18 * a; this.o("cou", -0.35 * a + 0.20 * h), this.o("tete", -0.25 * a - 0.15 * h), this.o("machoire", 0.35 * a + 0.75 * bosse(0.32, 0.42, 0.5, 0.56, p)), this.p("epaule", 0.35 * a - 0.95 * h), this.p("patte", -0.4 * a + 0.35 * h), this.p("hanche", -0.45 * a + 0.75 * h), this.p("jarret", 0.55 * a - 0.4 * h), this.o("queue", -0.6 * h); break; }
      case "touche": { const k = bosse(0, 0.16, 0.3, 1, p); (this.r[2] = -0.4 * k), (this.r[4] = 0.25 * k), this.o("cou", -0.5 * k, 0.5 * k), this.o("machoire", 0.5 * k); break; }
      case "mort": { const b = S(0.1, 0.6, p); (this.r[4] = 1.45 * b), (this.r[1] = 0.12 * b), this.p("epaule", -0.4 * b), this.p("hanche", 0.4 * b), this.p("patte", 0.5 * b), this.o("cou", 0.2 * b), this.o("machoire", 0.35 * b); break; }
      case "souffle": { const a = bosse(0.1, 0.4, 0.8, 1, p); this.o("cou", -0.55 * a), this.o("tete", -0.45 * a), this.o("machoire", 0.6 * a); break; }
      case "surgit": this.r[1] = 1.2 * (1 - S(0, 0.45, p)); this.o("machoire", 0.5 * (1 - p)); break;
    }
  }

  // --- On eight ----------------------------------------------------------------------------------------------------------------------
  private araignee(u: number, g: Geste, p: number, v: number) {
    const m = g === "marche", a = g === "attaque" ? bosse(0, 0.32, 0.36, 0.46, p) : 0, h = g === "attaque" ? bosse(0.36, 0.46, 0.66, 1, p) : 0, b = g === "mort" ? S(0.05, 0.6, p) : 0, k = g === "touche" ? bosse(0, 0.16, 0.3, 1, p) : 0;
    for (let i = 0; i < 4; i++) for (const [c, s] of [["D", 1], ["G", -1]] as const) { const f = u * (m ? 9 * v : 1.4) + i * 1.7 + (s > 0 ? 0 : 1.57), l = m ? max(0, sin(f)) : S(0.82, 1, sin(f)) * 0.5; this.o(`cuisse${i}${c}`, 0, (m ? 0.22 * cos(f) : 0.03 * sin(f)) * s, s * (0.32 * l + 0.9 * b + (i < 2 ? 0.75 * a : 0.1 * a))), this.o(`jambe${i}${c}`, 0, 0, -s * (0.12 * l + 1.5 * b + (i < 2 ? 0.3 * a - 0.35 * h : 0))); }
    this.o("abdomen", 0.06 * sin(u * 1.8) - 0.3 * a), this.o("torse", 0.04 * sin(u * 1.8 - 0.5) - 0.42 * a + 0.35 * h - 0.4 * k, 0.05 * sin(u * 0.7)), this.o("tete", 0.05 * sin(u * 2.3), 0.12 * sin(u * 0.9), 0.05 * sin(u * 1.1)), this.p("bras", -0.35 + 0.08 * sin(u * 2.2) - 1.3 * a - 0.5 * h, 0, 0.15), this.p("avant", -0.8 + 0.12 * sin(u * 2.2 - 0.6) + 0.7 * h), this.o("machoire", 0.08 + 0.10 * max(0, sin(u * 6)) + 0.5 * a);
    this.r[1] = 0.03 * sin(u * 1.8) + 0.1 * a - 0.55 * b, this.r[2] = 0.45 * h - 0.35 * k, this.r[3] = 0.2 * h; if (g === "surgit") this.r[1] = 3.4 * (1 - S(0, 0.7, p));
  }

  // --- Without any ------------------------------------------------------------------------------------------------------------------------
  private serpent(u: number, g: Geste, p: number) {
    const n = this.anneaux, a = g === "attaque" ? bosse(0, 0.34, 0.37, 0.47, p) : g === "souffle" ? bosse(0, 0.38, 0.42, 0.55, p) : 0, h = g === "attaque" ? bosse(0.37, 0.47, 0.64, 1, p) : g === "souffle" ? 0.55 * bosse(0.42, 0.55, 0.85, 1, p) : 0, b = g === "mort" ? S(0, 0.75, p) : 0, k = g === "touche" ? bosse(0, 0.16, 0.3, 1, p) : 0, e = g === "surgit" ? 1 - S(0, 0.85, p) : 0;
    for (let i = 0; i < n; i++) { const q = i / (n - 1), w = q * q; this.o("anneau" + i, 0.030 * sin(u * 1.5 - i * 0.7) + (-1.25 * a * w + 1.15 * h * w - 0.7 * k * w + 1.0 * b * q) * (3.2 / n), 0.085 * sin(u * 1.1 - i * 0.55) * (0.3 + q), (0.05 * sin(u * 0.8 - i * 0.6) + 0.35 * b * (i % 2 ? 1 : -0.6)) * q); }
    this.o("tete", 0.08 * sin(u * 1.5 - n * 0.7) + 0.55 * a - 0.55 * h + 0.3 * b, 0.12 * sin(u * 0.9)), this.o("machoire", 0.06 + 0.05 * sin(u * 2.2) + 0.55 * a + 0.75 * h + 0.3 * k + (g === "souffle" ? 0.7 * bosse(0.4, 0.5, 0.88, 1, p) : 0)), this.p("aile", 0.1 * sin(u * 1.1), 0.12 * sin(u * 1.1 - 0.4) + 0.35 * a - 0.35 * h, 0.12 * sin(u * 1.3) + 0.55 * a - 0.4 * h - 0.6 * b), this.p("bout", 0, 0, 0.16 * sin(u * 1.3 - 0.8) + 0.3 * a - 0.3 * h - 0.5 * b), this.p("bras", 0.08 * sin(u * 1.6) - 0.6 * a - 0.5 * h), this.p("avant", 0.1 * sin(u * 1.6 - 0.6) + 0.3 * h);
    this.r[2] = 0.30 * h - 0.2 * k, this.r[1] = -2.4 * e;
  }

  // --- A box -------------------------------------------------------------------------------------------------------------------------------
  private coffre(u: number, g: Geste, p: number) {
    // Shut, it is a chest like any other.
    const dort = g === "repos" || g === "assis", a = g === "attaque" ? bosse(0, 0.3, 0.42, 0.48, p) : 0, h = g === "attaque" ? bosse(0.3, 0.44, 0.6, 1, p) : 0, k = g === "touche" ? bosse(0, 0.16, 0.3, 1, p) : 0, b = g === "mort" ? S(0, 0.5, p) : 0, o = dort ? 0 : g === "surgit" ? S(0, 0.3, p) : 1, f = abs(sin(u * 4.4));
    this.o("couvercle", 0.62 * (1 - o) - (0.16 + 0.12 * sin(u * 2.6)) * o - 0.55 * a - 0.3 * k - 0.6 * b), [0, 1, 2, 3].forEach((i) => this.o("langue" + i, (0.10 * sin(u * 3 - i * 0.9) + 0.2 * h * (i ? 0.4 : -1)) * o + (1 - o) * (i ? 1.0 : -0.4), 0.25 * sin(u * 2.1 - i * 0.8) * o)), this.p("epaule", 0.25 * sin(u * 8.8) * o * (g === "marche" ? 1 : 0.15)), this.p("hanche", -0.25 * sin(u * 8.8) * o * (g === "marche" ? 1 : 0.15));
    this.r[1] = (g === "marche" ? 0.16 * f : 0.015 * sin(u * 2.6)) * o + 0.55 * bosse(0.3, 0.43, 0.46, 0.62, p) * +(g === "attaque"), this.r[2] = 0.35 * h - 0.4 * k, this.r[3] = -0.35 * a + 0.38 * h - 0.3 * k, this.r[4] = 0.06 * sin(u * 2.2) * o + 0.9 * b;
  }

  // --- An eye --------------------------------------------------------------------------------------------------------------------------------
  private oeil(u: number, g: Geste, p: number) {
    const a = g === "attaque" || g === "souffle" ? bosse(0, 0.35, 0.4, 0.5, p) : 0, h = g === "attaque" || g === "souffle" ? bosse(0.4, 0.5, 0.75, 1, p) : 0, k = g === "touche" ? bosse(0, 0.16, 0.3, 1, p) : 0, b = g === "mort" ? S(0, 0.6, p) : 0, cil = S(0.965, 1, sin(u * 0.9));
    this.o("oeil", 0.10 * sin(u * 0.7) + 0.6 * b, 0.32 * sin(u * 0.53) * S(-0.2, 0.2, sin(u * 0.31)) * (1 - h)), this.o("paupiere", 0.9 * cil + 0.55 * a - 0.35 * h + 0.9 * k + 1.2 * b); for (let i = 0; i < 9; i++) this.o("tige" + i, 0.14 * sin(u * 1.4 + i * 1.3) - 0.35 * a + 0.4 * h, 0, 0.16 * sin(u * 1.1 + i * 0.9)), this.o("bout" + i, 0.22 * sin(u * 1.4 + i * 1.3 - 0.8) + 0.3 * h, 0.15 * sin(u * 0.8 + i)); for (let i = 0; i < 5; i++) this.o("nerf" + i, 0.12 * sin(u * 1.2 + i * 0.8), 0, 0.10 * sin(u * 0.9 + i)), this.o("fil" + i, 0.2 * sin(u * 1.2 + i * 0.8 - 0.9), 0, 0.16 * sin(u * 0.9 + i - 0.8));
    this.r[1] = 0.10 * sin(u * 1.1) - 0.35 * b, this.r[2] = -0.25 * a + 0.4 * h - 0.4 * k, this.r[4] = 0.05 * sin(u * 0.8) + 0.5 * b;
  }

  // --- With wings ------------------------------------------------------------------------------------------------------------------------------
  private vol(u: number, g: Geste, p: number) {
    const gros = this.m.nom === "charognard", perche = gros && (g === "repos" || g === "assis"), f = u * (gros ? 6.5 : this.m.nom === "chauves" ? 21 : 13), a = g === "attaque" ? bosse(0, 0.3, 0.34, 0.46, p) : 0, h = g === "attaque" ? bosse(0.34, 0.48, 0.62, 1, p) : 0, k = g === "touche" ? bosse(0, 0.16, 0.3, 1, p) : 0, b = g === "mort" ? S(0, 0.55, p) : 0, A = perche ? 0 : (gros ? 0.55 : 0.75) * (1 - 0.8 * b);
    if (perche) this.p("aile", 0.2, 0.55, -0.95), this.p("bout", 0, 1.0, -0.4); else this.p("aile", 0.12 * cos(f), 0.35 * h, A * sin(f) + 0.12 + 0.4 * a - 0.5 * b), this.p("bout", 0, 0.2 * h, A * 0.75 * sin(f - 0.9) - 0.6 * b);
    this.o("cou", 0.10 * sin(u * 1.3) + (perche ? 0.2 * S(0.8, 1, sin(u * 0.9)) : 0) - 0.4 * a + 0.4 * h, 0.2 * sin(u * 0.6)), this.o("tete", 0.08 * sin(u * 1.7), 0.25 * sin(u * 0.8)), this.o("machoire", 0.06 + 0.6 * a + 0.3 * h + 0.4 * k), this.o("queue", 0.1 * sin(u * 2)), this.p("cuisse", perche ? 0 : 0.7 - 1.3 * h);
    this.r[1] = (gros ? (perche ? 0 : 0.75) : 0) + (perche ? 0 : 0.07 * sin(f - 1) + 0.06 * sin(u * 1.3)) + 0.35 * a - 0.35 * h - (gros ? 0.7 : 1.4) * b, this.r[2] = 0.3 * h - 0.4 * k, this.r[3] = perche ? 0 : -0.25 + 0.35 * h, this.r[4] = 0.10 * sin(u * 1.7) + 1.1 * b + 0.4 * k;
  }

  // --- And the rest ---------------------------------------------------------------------------------------------------------------------------------
  private masse(u: number, g: Geste, p: number) {
    const a = g === "attaque" || g === "souffle" ? bosse(0, 0.34, 0.37, 0.47, p) : 0, h = g === "attaque" || g === "souffle" ? bosse(0.37, 0.47, 0.66, 1, p) : 0, k = g === "touche" ? bosse(0, 0.16, 0.3, 1, p) : 0, b = g === "mort" ? S(0, 0.8, p) : 0, e = g === "surgit" ? 1 - S(0, 0.85, p) : 0, sf = sin(u * 1.5);
    this.o("corps", 0.03 * sf, 0, 0.03 * sin(u * 0.9)), this.o("torse", 0.06 * sin(u * 1.5 - 0.5) - 0.35 * a + 0.45 * h - 0.4 * k + 0.7 * b, 0.06 * sin(u * 0.7), 0.05 * sin(u * 1.1)), this.o("tete", 0.06 * sin(u * 1.5 - 1) - 0.3 * a + 0.1 * h + 0.4 * b, 0.12 * sin(u * 0.6)), this.o("machoire", 0.10 + 0.07 * sin(u * 2) + 0.65 * a + 0.35 * h + 0.3 * b), this.p("bras", -0.25 + 0.12 * sin(u * 1.3) - 1.5 * a - 0.75 * h, 0, 0.2 + 0.35 * a - 0.4 * b), this.p("avant", -0.35 + 0.12 * sin(u * 1.3 - 0.7) + 0.35 * h), this.p("main", 0.2 * sin(u * 1.3 - 1.3));
    this.pattes.forEach((n, i) => { const c = n[5] === "D" ? 1 : -1, d = i * 1.1; for (let j = 0; j < 4; j++) this.o(`${n}${j}`, (0.10 + 0.06 * j) * sin(u * 1.3 + d - j * 0.8) - 0.32 * a + 0.36 * h + 0.2 * b, 0, c * ((0.10 + 0.05 * j) * sin(u * 1.0 + d * 1.7 - j * 0.9) + 0.25 * a - 0.3 * b)); });
    this.r[2] = 0.45 * h - 0.3 * k, this.r[1] = (g === "marche" ? 0.06 * abs(sin(u * 5)) : 0) - 2.2 * e - 0.5 * b, this.r[4] = 0.03 * sin(u * 0.9);
  }

  // --- The skeleton -----------------------------------------------------------------------------------------------------------------------------------
  private chaine() {
    const { W, a, os } = this, l = this.m.os;
    for (let i = 0; i < l.length; i++) {
      const b = l[i], o = i * 12, cx = cos(a[i * 3]), sx = sin(a[i * 3]), cy = cos(a[i * 3 + 1]), sy = sin(a[i * 3 + 1]), cz = cos(a[i * 3 + 2]), sz = sin(a[i * 3 + 2]), r0 = cy * cz + sy * sx * sz, r1 = -cy * sz + sy * sx * cz, r2 = sy * cx, r3 = cx * sz, r4 = cx * cz, r5 = -sx, r6 = -sy * cz + cy * sx * sz, r7 = sy * sz + cy * sx * cz, r8 = cy * cx;
      if (b.pere < 0) W[o] = r0, W[o + 1] = r1, W[o + 2] = r2, W[o + 3] = b.x, W[o + 4] = r3, W[o + 5] = r4, W[o + 6] = r5, W[o + 7] = b.y, W[o + 8] = r6, W[o + 9] = r7, W[o + 10] = r8, W[o + 11] = b.z;
      else { const q = b.pere * 12, P = l[b.pere], x = b.x - P.x, y = b.y - P.y, z = b.z - P.z; for (let k = 0; k < 3; k++) { const e = q + k * 4, A = W[e], B = W[e + 1], C = W[e + 2]; W[o + k * 4] = A * r0 + B * r3 + C * r6, W[o + k * 4 + 1] = A * r1 + B * r4 + C * r7, W[o + k * 4 + 2] = A * r2 + B * r5 + C * r8, W[o + k * 4 + 3] = A * x + B * y + C * z + W[e + 3]; } }
      for (let k = 0; k < 3; k++) { const e = o + k * 4; os[e] = W[e], os[e + 1] = W[e + 1], os[e + 2] = W[e + 2], os[e + 3] = W[e + 3] - W[e] * b.x - W[e + 1] * b.y - W[e + 2] * b.z; }
    }
  }
  private h(i: number, x: number, y: number, z: number) { const o = i * 12 + 4, { os } = this; return os[o] * x + os[o + 1] * y + os[o + 2] * z + os[o + 3]; }
  /** Feet, knees, seat: whatever is lowest rests on the ground. */
  private sol() {
    let b = 9; for (const c of ["D", "G"]) { const i = this.ix.get("jambe" + c)!, j = this.m.os[i]; b = min(b, this.h(i, j.x, 0.01, j.z * 0.3), this.h(i, j.x, 0.01, 0.14) + 0.02, this.h(i, j.x, j.y - 0.03, j.z + 0.02) - 0.05); } const q = this.ix.get("bassin")!, B = this.m.os[q]; b = min(b, this.h(q, 0, B.y - 0.15, -0.05) - 0.02);
    if (abs(b) < 4) for (let i = 0; i < this.m.os.length; i++) this.os[i * 12 + 7] -= b, this.W[i * 12 + 7] -= b;
  }
  /** Where a bone is, once the body stands at M. */
  ou(nom: string, M: M4, dx = 0, dy = 0, dz = 0): V3 { const i = this.ix.get(nom) ?? 0, b = this.m.os[i], o = i * 12, { os } = this, X = b.x + dx, Y = b.y + dy, Z = b.z + dz, x = os[o] * X + os[o + 1] * Y + os[o + 2] * Z + os[o + 3], y = os[o + 4] * X + os[o + 5] * Y + os[o + 6] * Z + os[o + 7], z = os[o + 8] * X + os[o + 9] * Y + os[o + 10] * Z + os[o + 11]; return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; }
}
