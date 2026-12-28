// One minute to empty a house, then the cellar: who eats, who drinks, who goes out, and what the wall wants. Rules only; nothing is drawn here.
import { abs, clamp, floor, max, min, shuffle, sin } from "./pinceau.ts";

export type Outil = "radio" | "lampe" | "poele" | "masque" | "trousse" | "carte" | "hache" | "cartes" | "manuel" | "cadenas" | "insecticide" | "harmonica";
export type Hote = "mamie" | "kevin" | "marcel" | "chat";
export type Truc = "conserve" | "eau" | Outil | Hote;
export const OUTILS: Outil[] = ["radio", "lampe", "poele", "masque", "trousse", "carte", "hache", "cartes", "manuel", "cadenas", "insecticide", "harmonica"], HOTES: Hote[] = ["mamie", "kevin", "marcel", "chat"];
export const POIDS: Record<Truc, number> = { conserve: 1, eau: 2, radio: 2, lampe: 1, poele: 2, masque: 2, trousse: 2, carte: 1, hache: 2, cartes: 1, manuel: 1, cadenas: 1, insecticide: 1, harmonica: 1, mamie: 4, kevin: 4, marcel: 3, chat: 2 };
export const NOMS_T: Record<Truc, string> = { conserve: "Des raviolis", eau: "De l’eau", radio: "La radio", lampe: "La lampe", poele: "La poêle", masque: "Le masque de plongée", trousse: "La trousse", carte: "La carte", hache: "La hache", cartes: "Le jeu de cartes", manuel: "Le manuel du scout", cadenas: "Le cadenas", insecticide: "L’insecticide", harmonica: "L’harmonica", mamie: "Mamie Huguette", kevin: "Kévin", marcel: "Marcel", chat: "Le chat" };
export const LOURD = 4;
type Hasard = () => number;
const tire = <T>(l: readonly T[], h: Hasard): T => l[min(l.length - 1, floor(h() * l.length))];

// --- The house -----------------------------------------------------------------------------------------
export const PIECES = ["salon", "cuisine", "chambre", "bain", "bureau", "garage", "enfant", "buanderie", "veranda", "bar"] as const;
export type PieceM = (typeof PIECES)[number];
export const G0 = 80, G1 = 1520, SOLS = [772, 424] as const, ESC = 742, TRAPPE = 868, LARGEUR = 300;
/** Where a room begins: four on each floor, and the stairs in the middle. */
export const bord = (c: number) => (c < 2 ? G0 + c * LARGEUR : 920 + (c - 2) * LARGEUR);
/** Places to put things in a room: how far in, how high. */
export const POSES: [number, number][] = [[52, 0], [116, 74], [188, 0], [250, 74]];
export interface Pose { k: Truc; x: number; e: 0 | 1; h: number; /** Taken: by whom, or gone for good. */ par: 0 | 1 | null; la: boolean; vx?: number; vy?: number; vole?: number }
export interface Coureur { x: number; e: 0 | 1; vx: number; vers: 1 | -1; charge: number[]; tombe: number; monte: number; de: 0 | 1; dedans: boolean; pas: number; mx: number; my: number; surpris: number }
export type FaitR = { f: "prend" | "lourd" | "trappe" | "lance" | "attrape" | "tombe" | "marche" | "saute"; i: 0 | 1; x: number; e: 0 | 1; k?: Truc };
/** The minute. `mx`, `my`: where the thumb leans. */
export class Rafle {
  pieces: PieceM[];
  poses: Pose[] = [];
  gens: [Coureur, Coureur];
  /** What one slips on, if one runs. */
  pieges: { x: number; e: 0 | 1; k: "skate" | "banane" | "canard"; pris: number }[] = [];
  sauves: Truc[] = [];
  temps = 0;
  faits: FaitR[] = [];
  constructor(h: Hasard = Math.random) {
    this.pieces = shuffle([...PIECES]).slice(0, 8);
    const places = shuffle(this.pieces.flatMap((_, c) => POSES.map(([x, q]) => ({ x: bord(c % 4) + x, e: (c < 4 ? 0 : 1) as 0 | 1, h: q, c })))), bas = places.filter((p) => !p.h), haut = places.filter((p) => p.h);
    // People stand on the floor, one to a room; the rest is where there is room left.
    const vu = new Set<number>();
    for (const k of HOTES) { const i = bas.findIndex((p) => !vu.has(p.c)), p = bas.splice(i, 1)[0]; vu.add(p.c), this.poses.push({ k, x: p.x, e: p.e, h: 0, par: null, la: true }); }
    const reste = shuffle([...bas, ...haut]), choses: Truc[] = [...Array<Truc>(7).fill("conserve"), ...Array<Truc>(7).fill("eau"), ...shuffle(OUTILS).slice(0, 10)];
    choses.forEach((k, i) => { const p = reste[i]; this.poses.push({ k, x: p.x, e: p.e, h: p.h, par: null, la: true }); });
    const qui = (x: number): Coureur => ({ x, e: 0, vx: 0, vers: 1, charge: [], tombe: 0, monte: 0, de: 0, dedans: false, pas: 0, mx: 0, my: 0, surpris: 0 });
    this.gens = [qui(690), qui(960)];
    for (const [e, a, b] of [[0, 130, 340], [0, 400, 620], [0, 1010, 1440], [1, 130, 340], [1, 400, 620], [1, 1010, 1440]] as const) this.pieges.push({ x: a + h() * (b - a), e, k: tire(["skate", "banane", "canard"] as const, h), pris: 0 });
  }
  poids(i: number) { return this.gens[i].charge.reduce((n, q) => n + POIDS[this.poses[q].k], 0); }
  /** What the hand would take, here and now. */
  proche(i: number): number {
    const m = this.gens[i];
    if (m.dedans || m.tombe > 0 || m.monte > 0) return -1;
    let r = -1, d = 66;
    this.poses.forEach((p, q) => { if (p.la && p.par === null && p.vole === undefined && p.e === m.e && abs(p.x - m.x) < d) (d = abs(p.x - m.x)), (r = q); });
    return r;
  }
  auTrou = (i: number) => { const m = this.gens[i]; return !m.dedans && !m.monte && m.e === 0 && abs(m.x - TRAPPE) < 74; };
  /** One button: put down what one has, take what is there; or jump in. */
  prend(i: 0 | 1) {
    const m = this.gens[i];
    if (m.dedans || m.tombe > 0 || m.monte > 0) return;
    if (this.auTrou(i)) {
      if (!m.charge.length) return;
      for (const q of m.charge) (this.poses[q].la = false), this.sauves.push(this.poses[q].k), this.faits.push({ f: "trappe", i, x: TRAPPE, e: 0, k: this.poses[q].k });
      m.charge = [];
      return;
    }
    const q = this.proche(i);
    if (q < 0) return;
    if (this.poids(i) + POIDS[this.poses[q].k] > LOURD) return void this.faits.push({ f: "lourd", i, x: m.x, e: m.e, k: this.poses[q].k });
    (this.poses[q].par = i), m.charge.push(q), (m.surpris = 0.24), this.faits.push({ f: "prend", i, x: m.x, e: m.e, k: this.poses[q].k });
  }
  /** The last thing taken flies: to the hole, down the stairwell, or into the arms of the other one. */
  lance(i: 0 | 1) {
    const m = this.gens[i], q = m.charge[m.charge.length - 1];
    if (q === undefined || m.dedans || m.tombe > 0 || m.monte > 0) return;
    const p = this.poses[q];
    m.charge.pop(), Object.assign(p, { par: null, x: m.x + m.vers * 30, e: m.e, h: 130, vole: i, vx: m.vers * (560 + abs(m.vx) * 0.5) / (POIDS[p.k] > 2 ? 1.8 : 1), vy: 250 }), this.faits.push({ f: "lance", i, x: m.x, e: m.e, k: p.k });
  }
  /** At the edge, and nothing else to do up there. */
  saute(i: 0 | 1) {
    if (!this.auTrou(i)) return;
    this.prend(i), (this.gens[i].dedans = true), this.faits.push({ f: "saute", i, x: TRAPPE, e: 0 });
  }
  pas(dt: number) {
    this.temps += dt;
    for (const i of [0, 1] as const) {
      const m = this.gens[i];
      if (m.dedans) continue;
      m.surpris = max(0, m.surpris - dt);
      if (m.tombe > 0) { (m.tombe = max(0, m.tombe - dt)), (m.x = clamp(m.x + m.vx * dt * 0.5, G0 + 24, G1 - 24)), (m.vx *= 1 - min(1, dt * 4)); continue; }
      if (m.monte > 0) { if ((m.monte -= dt) <= 0) (m.monte = 0), (m.e = m.de ? 0 : 1); continue; }
      const v = 330 * (1 - 0.13 * this.poids(i)), but = abs(m.mx) < 0.14 || m.surpris > 0 ? 0 : m.mx * v;
      m.vx += clamp(but - m.vx, -3200 * dt, 2600 * dt);
      if (abs(m.vx) > 12) m.vers = m.vx > 0 ? 1 : -1;
      (m.x = clamp(m.x + m.vx * dt, G0 + 24, G1 - 24)), (m.pas += abs(m.vx) * dt);
      // The stairs: near enough, and the thumb leans up or down.
      if (abs(m.x - ESC) < 58 && abs(m.my) > 0.55 && abs(m.my) > abs(m.mx) && (m.my < 0) === (m.e === 0)) { (m.de = m.e), (m.monte = 0.55 + 0.12 * this.poids(i)), (m.x = ESC), (m.vx = 0), this.faits.push({ f: "marche", i, x: ESC, e: m.e }); continue; }
      for (const p of this.pieges) if (p.pris <= 0 && p.e === m.e && abs(p.x - m.x) < 24 && abs(m.vx) > 190) {
        (p.pris = 6), (m.tombe = 1.15), this.faits.push({ f: "tombe", i, x: m.x, e: m.e });
        const q = m.charge.pop();
        if (q !== undefined) Object.assign(this.poses[q], { par: null, x: m.x, e: m.e, h: 90, vole: 2, vx: m.vers * 260, vy: 260 });
        break;
      }
    }
    for (const p of this.pieges) p.pris = max(0, p.pris - dt);
    for (const p of this.poses) if (p.vole !== undefined && p.la) {
      (p.x += p.vx! * dt), (p.vy! -= 1150 * dt), (p.h += p.vy! * dt);
      if (p.x < G0 + 20 || p.x > G1 - 20) (p.x = clamp(p.x, G0 + 20, G1 - 20)), (p.vx! *= -0.4);
      // Somebody with free arms, in the way.
      for (const i of [0, 1] as const) { const m = this.gens[i]; if (p.vole !== i && m.e === p.e && !m.dedans && !m.tombe && !m.monte && abs(m.x - p.x) < 44 && p.h < 190 && this.poids(i) + POIDS[p.k] <= LOURD) { (p.vole = undefined), (p.par = i), (p.h = 0), m.charge.push(this.poses.indexOf(p)), this.faits.push({ f: "attrape", i, x: m.x, e: m.e, k: p.k }); break; } }
      if (p.vole === undefined) continue;
      if (p.h <= 0) {
        if (abs(p.x - TRAPPE) < 62) {
          // Upstairs there is a hole above the hole.
          if (p.e) { (p.e = 0), (p.h = SOLS[0] - SOLS[1]), (p.vy = -200), (p.vx! *= 0.15), (p.x = TRAPPE); continue; }
          (p.la = false), (p.vole = undefined), this.sauves.push(p.k), this.faits.push({ f: "trappe", i: 0, x: TRAPPE, e: 0, k: p.k });
        } else if (abs(p.vy!) > 260) (p.h = 0), (p.vy = abs(p.vy!) * 0.3), (p.vx! *= 0.5);
        else (p.h = 0), (p.vole = undefined);
      }
    }
  }
}

// --- The cellar -----------------------------------------------------------------------------------------
export type Id = "a" | "b" | Hote;
export type Fin = "faim" | "soif" | "fievre" | "dehors" | "parti" | "crevette";
export interface Perso { id: Id; faim: number; soif: number; blues: number; mal: number; fin: Fin | null; /** Back on that day. */ dehors: number; pull?: boolean }
export const SOIF = 4, FAIM = 6, BLUES = 5, PORTIONS = 2, JOURS = 14;
export type Issue = "armee" | "poulain" | "glaces" | "soleil" | "morts" | "crevettes";
export interface Abri {
  jour: number; gens: Perso[]; eau: number; vivres: number; outils: Outil[]; casses: Outil[];
  /** Three ways out, three steps each. */
  armee: number; poulain: number; glaces: number;
  vus: string[]; file: { id: string; jour: number }[]; journal: string[]; sortis: number; issue: Issue | null; graine: number;
}
/** What has gone down the hole, and who. Whoever was late has breathed the cloud. */
export function abri(sauves: readonly Truc[], retard: [boolean, boolean], h: Hasard = Math.random): Abri {
  const p = (id: Id): Perso => ({ id, faim: 0, soif: 0, blues: 0, mal: 0, fin: null, dehors: 0 }), gens = [p("a"), p("b"), ...HOTES.filter((k) => sauves.includes(k)).map(p)];
  retard.forEach((r, i) => r && ((gens[i].mal = 1), (gens[i].blues = 1)));
  const n = (k: Truc) => sauves.filter((x) => x === k).length;
  return { jour: 0, gens, eau: n("eau") * PORTIONS, vivres: n("conserve") * PORTIONS, outils: OUTILS.filter((k) => sauves.includes(k)), casses: [], armee: 0, poulain: 0, glaces: 0, vus: [], file: [], journal: [], sortis: 0, issue: null, graine: h() };
}
export const la = (a: Abri) => a.gens.filter((p) => !p.fin && !p.dehors), joueurs = (a: Abri) => a.gens.slice(0, 2).filter((p) => !p.fin), qui = (a: Abri, id: Id) => a.gens.find((p) => p.id === id);
export const peut = (a: Abri, k: Outil) => a.outils.includes(k) && !a.casses.includes(k);
/** The cat only drinks. Marcel only drinks too, but for other reasons. */
export const mange = (id: Id) => id !== "marcel" && id !== "chat";
export function sert(a: Abri, id: Id, quoi: "eau" | "vivres"): boolean {
  const p = qui(a, id);
  if (!p || p.fin || p.dehors || a[quoi] <= 0 || (quoi === "vivres" && !mange(id))) return false;
  const k = quoi === "eau" ? "soif" : "faim";
  if (p[k] <= 0) return false;
  // Mamie does wonders with a tin of ravioli.
  a[quoi]--, (p[k] = max(0, p[k] - (quoi === "eau" ? 3 : qui(a, "mamie") && !qui(a, "mamie")!.fin ? 5 : 3)));
  return true;
}
export type Nouvelle = { id: Id; quoi: "mort" | "revient" | "guerit" | "malade" | "part" };
/** The night falls, and does what nights do. */
export function nuit(a: Abri, h: Hasard = Math.random, jours = JOURS): Nouvelle[] {
  const l: Nouvelle[] = [], fin = (p: Perso, f: Fin) => ((p.fin = f), l.push({ id: p.id, quoi: f === "parti" || f === "crevette" ? "part" : "mort" }));
  a.jour++;
  for (const p of a.gens) {
    if (p.fin) continue;
    if (p.dehors) { if (p.dehors > a.jour) continue; p.dehors = 0; if (h() < 0.12) { fin(p, "dehors"); continue; } l.push({ id: p.id, quoi: "revient" }); }
    p.soif += p.id === "chat" ? 0.5 : 1, (p.faim += mange(p.id) ? 1 : 0);
    if (p.mal) { p.mal++; if (p.mal > 6 && h() < 0.3) { fin(p, "fievre"); continue; } if (p.mal > 2 && h() < 0.25) (p.mal = 0), l.push({ id: p.id, quoi: "guerit" }); }
    if (p.soif > SOIF) fin(p, "soif");
    else if (p.faim > FAIM) fin(p, "faim");
    else if (p.blues >= BLUES && p.id !== "chat") fin(p, p.id === "a" || p.id === "b" ? "crevette" : "parti");
  }
  // Those who are left count each other.
  if (l.some((x) => x.quoi === "mort")) for (const p of la(a)) p.blues = min(BLUES - 1, p.blues + 1);
  const v = joueurs(a);
  if (!v.length) a.issue = a.gens.slice(0, 2).every((p) => p.fin === "crevette") ? "crevettes" : "morts";
  else if (a.armee >= 3 && a.jour >= 7) a.issue = "armee";
  else if (a.poulain >= 3) a.issue = "poulain";
  else if (a.glaces >= 3) a.issue = "glaces";
  else if (a.jour >= jours) a.issue = "soleil";
  return l;
}

// --- Outside ------------------------------------------------------------------------------------------
/** What comes at whoever walks out there. `bas`: jump over it; `haut`: get under it; the rest is worth taking. */
export type Rencontre = { x: number; k: "crevette" | "flaque" | "caddie" | "mouette" | "branche" | "eau" | "conserve" | "outil" | "glace"; h: 0 | 1; pris?: boolean };
export const BAS = ["crevette", "flaque", "caddie"] as const, HAUT = ["mouette", "branche"] as const;
export const estPiege = (k: Rencontre["k"]) => (BAS as readonly string[]).includes(k) || (HAUT as readonly string[]).includes(k);
export const ALLURE = 520, CHEMIN = 30;
/** The road out and back: further each time, and closer together. */
export function chemin(n: number, h: Hasard = Math.random): Rencontre[] {
  const l: Rencontre[] = [], fin = ALLURE * CHEMIN;
  let x = 1500, dernier = "";
  while (x < fin - 500) {
    const u = x / fin, pas = 720 - 50 * min(4, n) - 160 * u;
    const mal = h() < 0.76;
    if (mal) { let k = tire([...BAS, ...HAUT], h); if (k === dernier) k = tire([...BAS, ...HAUT], h); (dernier = k), l.push({ x, k, h: (HAUT as readonly string[]).includes(k) ? 1 : 0 }); if (h() < 0.2) l.push({ x: x + 10, k: h() < 0.5 ? "eau" : "conserve", h: (HAUT as readonly string[]).includes(k) ? 0 : 1 }); }
    else l.push({ x, k: h() < 0.52 ? "eau" : "conserve", h: h() < 0.5 ? 1 : 0 });
    x += pas * (0.85 + 0.4 * h());
  }
  // Two things worth the walk, late, one of them awkward.
  l.push({ x: fin * 0.55, k: "outil", h: 1 }, { x: fin * 0.86, k: "glace", h: 1 });
  return l.filter((p, i) => p.k === "outil" || p.k === "glace" || !l.some((q, j) => j !== i && (q.k === "outil" || q.k === "glace") && abs(q.x - p.x) < 330)).sort((p, q) => p.x - q.x);
}
export interface Marche { d: number; y: number; vy: number; baisse: number; coeurs: number; touche: number; sac: Rencontre["k"][]; fini: boolean }
export const marche = (): Marche => ({ d: 0, y: 0, vy: 0, baisse: 0, coeurs: 3, touche: 0, sac: [], fini: false });
export const saute = (m: Marche) => { if (m.y <= 0 && !m.fini) (m.vy = 940), (m.y = 1), (m.baisse = 0); }, baisse = (m: Marche) => { if (!m.fini) (m.baisse = 0.62), m.y > 0 && (m.vy = -1100); };
export function avance(m: Marche, l: Rencontre[], dt: number): { k: "mal" | "bon"; r: Rencontre }[] {
  const f: { k: "mal" | "bon"; r: Rencontre }[] = [];
  if (m.fini) return f;
  (m.d += ALLURE * (m.touche > 0.6 ? 0.45 : 1) * dt), (m.touche = max(0, m.touche - dt)), (m.baisse = max(0, m.baisse - dt));
  if (m.y > 0) (m.vy -= 2500 * dt), (m.y += m.vy * dt), m.y <= 0 && ((m.y = 0), (m.vy = 0));
  for (const r of l) {
    if (r.pris || abs(r.x - m.d) > (estPiege(r.k) ? 46 : 60)) continue;
    if (estPiege(r.k)) { const evite = r.h ? m.baisse > 0 && m.y <= 0 : m.y > 62; if (evite || m.touche > 0) continue; (r.pris = true), m.coeurs--, (m.touche = 1.2), f.push({ k: "mal", r }); if (m.coeurs <= 0) m.fini = true; }
    else if (r.h ? m.y > 70 : m.y < 90) (r.pris = true), m.sac.push(r.k), f.push({ k: "bon", r });
  }
  if (m.d >= ALLURE * CHEMIN) m.fini = true;
  return f;
}
/** The knocks through the wall: when each one falls, in seconds. */
export const toque = (n: number, h: Hasard = Math.random): number[] => { const l = [0]; for (let i = 1; i < n; i++) l.push(l[i - 1] + tire([0.28, 0.28, 0.56, 0.84], h)); return l; };
/** Whether the answer sounds like the question. */
export const pareil = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => abs(x - a[0] - (b[i] - b[0]) * 1) < 0.24 + 0.05 * i);
/** Where the station is, tonight: it does not stay in place. */
export const onde = (graine: number, t: number) => 0.5 + 0.38 * sin(graine * 40 + t * 0.22) * (0.8 + 0.2 * sin(t * 0.6));
