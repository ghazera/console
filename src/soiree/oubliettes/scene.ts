// The stage: who is standing where, what the camera looks at, what burns, what bleeds. It knows nothing of the rules.
import type { Son } from "../sono";
import { abs, clamp, cos, floor, max, min, sin, sqrt } from "../pinceau";
import { Corps, DUREE, type Coup, type Geste } from "./anime";
import { adversaire, type Allure } from "./betes";
import { FX, Grave, lisModeles, mul, place, type Acteur, type Effet, type Lampe, type M4, type Modele, type V3, type VueG } from "./grave3d";
import type { HerosId } from "./heros";
import type { Face } from "./regles";
import { batis, PIECES, type LieuG, type Salle } from "./salles";

const lisse = (t: number) => { const u = clamp(t); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, t: number) => a + (b - a) * t, angle = (a: number) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), dist = (a: V3, b: V3) => sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
export const NUEES: Record<string, number> = { rats: 7, chauves: 7, grimoires: 6, follet: 5 };
const TON: Record<string, V3> = { reflets: [0.42, 0.52, 0.62] };
const SANG_DE: Record<string, V3> = { sergent: [0.8, 0.74, 0.6], servant: [0.8, 0.74, 0.6], ossuaire: [0.8, 0.74, 0.6], contrefort: [0.6, 0.56, 0.5], gargouille: [0.6, 0.56, 0.5], armure: [0.75, 0.7, 0.6], spectre: [0.5, 0.75, 0.8], follet: [0.5, 0.9, 0.8], pantin: [0.62, 0.46, 0.3], racine: [0.35, 0.42, 0.2], ange: [0.6, 0.62, 0.66], ver: [0.5, 0.42, 0.2], grimoires: [0.85, 0.78, 0.6], bolet: [0.4, 0.75, 0.66], reflets: [0.5, 0.62, 0.72], porte: [0.75, 0.7, 0.6], archiviste: [0.3, 0.22, 0.4], reine: [0.5, 0.75, 0.8], egout: [0.3, 0.4, 0.2], peste: [0.42, 0.55, 0.16] };
export type Cadre = "large" | "eux" | "nous" | "chef" | "marcel" | "porte" | "face" | "libre";

export class Etre {
  l: Corps[]; x = 0; y = 0; z = 0; a = 0; bx = 0; bz = 0; ba = 0; vite = 2.1; g: Geste = "repos"; tg = 0; fond: Geste = "repos"; vu = 1; bvu = 1; vvu = 0.8; choc = 0; chocC: V3 = [1, 0.9, 0.8]; ton: V3 = [1, 1, 1]; terni = 0; fant = 0; trait: V3 | null = null; regard = 0; n = 1; ech = 1; mort = false; ouLa: V3[] = []; M: M4 = place(0, 0, 0); fuse = false;
  readonly id: string; readonly m: string; readonly h: number;
  constructor(id: string, m: string, modeles: Modele[], allure: Allure, h: number, coup?: Coup) { (this.id = id), (this.m = m), (this.h = h), (this.l = modeles.map((q, i) => new Corps(q, allure, i * 1.37 + (m.length % 5), coup))); }
  geste(g: Geste) { if (this.mort && g !== "mort") return; (this.g = g), (this.tg = 0); if (!DUREE[g]) this.fond = g; }
  va(x: number, z: number, vite = 2.1) { (this.bx = x), (this.bz = z), (this.vite = vite); }
  get arrive() { return abs(this.x - this.bx) + abs(this.z - this.bz) < 0.03; }
  /** Its middle. */
  get coeur(): V3 { return [this.x, this.y + this.h * 0.55, this.z]; }
  get tete(): V3 { return [this.x, this.y + this.h, this.z]; }
}
interface Part { x: number; y: number; z: number; vx: number; vy: number; vz: number; p: number; t: number; vie: number; k: number; s: number; ds: number; c: V3; o: number; a: number; va: number; g: number; h?: number; plat?: boolean; sol?: boolean }
export interface De3 { q: number; id: string; cases: number[]; k: number; t: number; de: V3; vers: V3; fini: number; s: number; w: V3; montre: number; i: number; n: number; gris: number }

// Which side of the die shows which face, and how to turn it so that it is seen.
const HAUT: V3[] = [[0, 0, Math.PI / 2], [0, 0, -Math.PI / 2], [0, 0, 0], [Math.PI, 0, 0], [-Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0]], FACE: V3[] = [[0, -Math.PI / 2, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0], [-Math.PI / 2, 0, 0], [0, 0, 0], [0, Math.PI, 0]];
type Q4 = [number, number, number, number];
const qa = (x: number, y: number, z: number, a: number): Q4 => { const l = sqrt(x * x + y * y + z * z) || 1, s = sin(a / 2) / l; return [x * s, y * s, z * s, cos(a / 2)]; }, qm = (a: Q4, b: Q4): Q4 => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], qe = (v: V3): Q4 => qm(qa(0, 1, 0, v[1]), qm(qa(1, 0, 0, v[0]), qa(0, 0, 1, v[2]))), qs = (a: Q4, b: Q4, t: number): Q4 => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, r = a.map((q, i) => q * (1 - t) + b[i] * s * t) as Q4, l = sqrt(r[0] ** 2 + r[1] ** 2 + r[2] ** 2 + r[3] ** 2) || 1; return r.map((q) => q / l) as Q4; };
const qM = ([x, y, z, w]: Q4, p: V3, s: number): M4 => new Float32Array([(1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0, 2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0, 2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0, p[0], p[1], p[2], 1]);
const bas = (m: V3): Q4 => qe(m);
/** Where a face is in the atlas: three symbols, then the same three with a shield. */
export const caseDe = (f: Face) => "FRS".indexOf(f.t) + (f.d ? 3 : 0);

export class Scene {
  readonly g: Grave; readonly modeles = new Map<string, Modele>(); private cours = new Map<string, Promise<void>>(); private url: (nom: string) => string | undefined;
  lieu: LieuG | "" = ""; graine = 0; salle: Salle | null = null; etres = new Map<string, Etre>(); des: De3[] = []; private parts: Part[] = []; private pluie: { x: number; y: number; z: number; v: number }[] = []; private brumes: { x: number; y: number; z: number; s: number; g: number; v: number }[] = []; private grains: { x: number; y: number; z: number; g: number }[] = [];
  t = 0; eclair = 0; private prochain = 5; secousse = 0; flash = 0; flashC: V3 = [1, 0.9, 0.7]; noir = 0; bnoir = 0; vnoir = 2.4; leger = false; /** For the slowest screens. */ menue = false; lumiere = 1; blumiere = 1; teinte: V3 | null = null;
  cadre: Cadre = "large"; cible: V3 | null = null; libre: { o: V3; v: V3; f: number } | null = null; cam = { o: [0, 2, 8] as V3, v: [0, 1.3, 0] as V3, f: 0.68 }; vifCam = 2.4; private bref: { p: V3; r: number; c: V3; t: number; d: number; suit?: () => V3 }[] = []; private plus: { a: Acteur; t: number; d: number }[] = []; private traits: { m: string | null; de: V3; vers: V3; t: number; d: number; c: V3; k: "sort" | "fleche" | "fiole" | "crachat"; fin?: () => void; arc: number }[] = [];
  /** Where a die goes and shows itself, on a picture of 1600 by 900. */ ouMontre: (q: number, i: number, n: number) => [number, number] = (_, i, n) => [800 + (i - (n - 1) / 2) * 150, 760];
  bruit: (nom: Son, vol?: number, pan?: number) => void = () => {}; vue: VueG | null = null; porte = 0; bporte = 0; private lampes: Lampe[] = [];
  constructor(atlas: HTMLCanvasElement, url: (nom: string) => string | undefined) { (this.g = new Grave(atlas)), (this.url = url); }

  // --- What has to come from the server ------------------------------------------------------------------------------------------
  charge(noms: readonly string[]): Promise<void> {
    return Promise.all(noms.map((n) => { if (this.modeles.has(n)) return; let p = this.cours.get(n); if (!p) { const u = this.url(n); p = (u ? this.lis(u, 0) : Promise.reject(new Error(n))).then((m) => { this.modeles.set(n, { ...m, nom: n }), this.cours.delete(n); }).catch(() => { this.cours.delete(n); }); this.cours.set(n, p); } return p; })).then(() => {});
  }
  private lis(u: string, n: number): Promise<Modele> { return fetch(u).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => lisModeles(b)[0]).catch((e) => { if (n > 3) throw e; return new Promise<void>((r) => setTimeout(r, 400 * 2 ** n)).then(() => this.lis(u, n + 1)); }); }
  /** For a room; and for those who will be in it. */
  pret(l: LieuG, gens: readonly string[] = []) { return this.charge([...PIECES[l], ...gens]); }
  private met(n: string) { const m = this.modeles.get(n); if (m) this.g.ajoute(m); return m; }

  // --- Going somewhere ------------------------------------------------------------------------------------------------------------
  entre(l: LieuG, graine: number) {
    (this.lieu = l), (this.graine = graine); const { q, s } = batis(l, graine, (n) => this.modeles.get(n)); this.g.salle(q), (this.salle = s); for (const o of s.mobiles) this.met(o.m); (this.parts = []), (this.traits = []), (this.bref = []), (this.plus = []), (this.des = []), (this.porte = this.bporte = 0), (this.teinte = null), (this.lumiere = this.blumiere = 1);
    const c = [...s.feux].filter((f) => f.l).sort((a, b) => (b.l! * (b.r ?? 5)) / (1 + abs(b.x) * 0.1) - (a.l! * (a.r ?? 5)) / (1 + abs(a.x) * 0.1)); this.lampes = [...s.lampes.map((x) => ({ ...x })), ...c.map((f) => ({ p: [f.x, f.y + f.s * 0.6, f.z + 0.12] as V3, r: f.r ?? 5, c: (f.c ?? [1.55, 0.86, 0.36]).map((v) => v * f.l!) as unknown as V3 }))].sort((a, b) => b.r * (b.c[0] + b.c[1]) - a.r * (a.c[0] + a.c[1]));
    const p = s.pluie; this.pluie = p ? Array.from({ length: p.n }, () => ({ x: p.x + (Math.random() - 0.5) * 2 * p.l, y: Math.random() * 6, z: p.z + (Math.random() - 0.5) * 2 * p.p, v: 8 + Math.random() * 3 })) : []; this.brumes = Array.from({ length: s.brouillard }, () => ({ x: (Math.random() - 0.5) * 16, y: 0.1 + Math.random() * 0.7, z: -4 + Math.random() * 8, s: 1.2 + Math.random() * 1.6, g: Math.random(), v: 0.08 + Math.random() * 0.14 })); this.grains = Array.from({ length: 46 }, () => ({ x: (Math.random() - 0.5) * 11, y: Math.random() * 4, z: -3 + Math.random() * 7, g: Math.random() * 9 }));
    this.cadre = "large"; this.libre = null; const k = this.vise(); this.cam = { o: k.o, v: k.v, f: k.f }; const garde = new Set([...s.mobiles.map((o) => o.m), ...[...this.etres.values()].map((e) => e.m), ...[...this.etres.values()].flatMap((e) => e.l.map((q) => q.m.nom))]); this.g.oublie(garde);
  }
  heros(id: string, h: HerosId, x: number, z: number, a = 1.05) { const m = this.met(h); if (!m) return null; const e = new Etre(id, h, [m], "droit", { forgeron: 1.86, voleur: 1.72, erudit: 1.84, chasseur: 1.95, moine: 1.8, alchimiste: 1.74 }[h]); this.met1(e, x, z, a); return e; }
  marcel(x: number, z: number, a = 0.9) { const m = this.met("marcel"); if (!m) return null; const e = new Etre("marcel", "marcel", [m], "droit", 1.86); this.met1(e, x, z, a); return e; }
  passant(id: string, nom: string, x: number, z: number, a = -0.8) { const m = this.met(nom); if (!m) return null; const e = new Etre(id, nom, [m], "droit", nom === "vieux" ? 1.5 : 1.75); this.met1(e, x, z, a); return e; }
  bete(id: string, b: string, x: number, z: number, n = 1, heros: readonly HerosId[] = [], a = -0.95) {
    const d = adversaire(b), l = b === "reflets" ? heros.map((h) => this.met(h)!).filter(Boolean) : [this.met(b)!].filter(Boolean); if (!l.length) return null;
    const nu = NUEES[b], e = new Etre(id, b, nu ? Array.from({ length: nu }, () => l[0]) : b === "dogues" ? [l[0], l[0]] : l, d.allure === "nuee" ? "quatre" : d.allure, d.h); (e.n = n), (e.fond = e.g = b === "mimique" ? "assis" : "repos"), (e.ton = TON[b] ?? [1, 1, 1]), (e.terni = b === "reflets" ? 1 : 0), (e.fant = b === "spectre" ? 0.75 : b === "pleureuse" ? 0.35 : b === "follet" ? 0.3 : 0), this.met1(e, x, z, a); return e;
  }
  private met1(e: Etre, x: number, z: number, a: number) { (e.x = e.bx = x), (e.z = e.bz = z), (e.a = e.ba = a), this.etres.set(e.id, e); }
  ote(id: string) { this.etres.delete(id); }
  /** Where the others of a swarm are, around the first. */
  private ecart(e: Etre, i: number): { x: number; y: number; z: number; a: number; s: number; vu: number } {
    const n = e.l.length; if (n === 1) return { x: 0, y: 0, z: 0, a: 0, s: 1, vu: 1 }; const la = i < e.n ? 1 : 0;
    if (e.m === "reflets") { const k = i - (n - 1) / 2; return { x: k * 0.85, y: 0, z: -abs(k) * 0.35 + (i % 2) * 0.3, a: 0, s: 1, vu: 1 }; } if (e.m === "dogues") return { x: i ? 0.75 : -0.35, y: 0, z: i ? -0.65 : 0.4, a: i ? 0.12 : -0.1, s: i ? 0.94 : 1, vu: 1 };
    if (e.m === "rats") { const a = i * 2.4, r = i ? 0.45 + 0.13 * i : 0; return { x: r * cos(a) + 0.08 * sin(this.t * 1.7 + i * 2), y: 0, z: r * 0.8 * sin(a) + 0.08 * cos(this.t * 1.3 + i), a: 0.5 * sin(this.t * 0.8 + i * 1.9), s: 1.15 + 0.2 * sin(i * 5), vu: la }; }
    const a = this.t * (e.m === "follet" ? 0.7 : 1.1) + (i * Math.PI * 2) / n, r = (e.m === "grimoires" ? 1.0 : 0.75) + 0.2 * sin(this.t * 0.9 + i * 2); return { x: r * cos(a), y: 1.15 + 0.5 * sin(this.t * 1.2 + i * 1.7) + (i % 3) * 0.28, z: r * 0.7 * sin(a), a: e.m === "grimoires" ? 0.6 * sin(this.t + i) : 0.5 * sin(a), s: e.m === "follet" ? 1.5 : e.m === "chauves" ? 1.05 : 0.72, vu: la };
  }
  /** Fewer of them: they fall. */
  reste(id: string, n: number) { const e = this.etres.get(id); if (!e || !NUEES[e.m]) return; for (let i = n; i < e.n && i < e.l.length; i++) { const p = this.ecart(e, i); this.eclate([e.x + p.x, e.y + p.y + 0.15, e.z + p.z], SANG_DE[e.m] ?? [0.7, 0.06, 0.06], 7, 1.8); } e.n = max(0, n); }

  // --- The camera --------------------------------------------------------------------------------------------------------------------
  private vise(): { o: V3; v: V3; f: number } {
    const s = this.salle; if (!s) return { o: [0, 2, 8], v: [0, 1.3, 0], f: 0.68 }; if (this.libre && this.cadre === "libre") return this.libre; const [ox, oy, oz] = s.oeil, [vx, vy, vz] = s.vise, c = this.cible ?? [0, 1.2, 0], b = this.t; const l = { o: [ox + 0.10 * sin(b * 0.21), oy + 0.05 * sin(b * 0.17), oz + 0.08 * sin(b * 0.13)] as V3, v: [vx + 0.05 * sin(b * 0.19), vy, vz] as V3, f: s.champ };
    switch (this.cadre) {
      case "eux": return { o: [c[0] - 1.9 + 0.1 * sin(b * 0.3), max(0.9, c[1] * 0.75), c[2] + 4.6], v: [c[0] - 0.35, c[1], c[2]], f: 0.62 };
      case "nous": return { o: [c[0] + 1.6 + 0.1 * sin(b * 0.3), max(1.0, c[1] * 1.0), c[2] + 4.2], v: [c[0] + 0.25, c[1] - 0.05, c[2]], f: 0.60 };
      case "face": return { o: [c[0] + 0.35 * sin(b * 0.4), c[1] + 0.05, c[2] + 2.6], v: [c[0], c[1], c[2]], f: 0.55 };
      case "marcel": return { o: [c[0] + 1.35, 1.75, c[2] + 3.4], v: [c[0] + 0.45, 1.5, c[2]], f: 0.56 };
      case "chef": return { o: [c[0] - 2.6 + 1.0 * sin(b * 0.35), 0.55, c[2] + 5.0], v: [c[0] - 0.2, c[1], c[2]], f: 0.70 };
      case "porte": return { o: [c[0] - 0.25, 1.65, c[2] + 3.9], v: [c[0], 1.35, c[2]], f: 0.60 };
      default: return l;
    }
  }
  regarde(k: Cadre, c: V3 | null = null, vif = 2.4) { (this.cadre = k), (this.cible = c), (this.vifCam = vif); }
  coupe() { const k = this.vise(); this.cam = { o: k.o, v: k.v, f: k.f }; }

  // --- What flies --------------------------------------------------------------------------------------------------------------------------
  part(p: Partial<Part> & { x: number; y: number; z: number; k: number }) { if (this.parts.length < 420) this.parts.push({ vx: 0, vy: 0, vz: 0, p: 0, t: 0, vie: 1, s: 0.1, ds: 0, c: [1, 1, 1], o: 1, a: 0, va: 0, g: Math.random(), ...p }); }
  eclate(p: V3, c: V3, n = 14, v = 2.6, k: number = FX.sang, s = 0.09) { for (let i = 0; i < (this.leger ? n / 2 : n); i++) { const a = Math.random() * 6.28, h = Math.random() * 1.5 - 0.35, w = v * (0.4 + Math.random()); this.part({ x: p[0], y: p[1], z: p[2], vx: cos(a) * w, vy: h * w + 0.6, vz: sin(a) * w * 0.7, p: k === FX.halo ? 1.5 : 7.5, vie: 0.5 + Math.random() * 0.5, k, s: s * (0.6 + Math.random() * 0.9), ds: -s * 0.5, c, o: 1, a: Math.random() * 6, sol: k === FX.sang }); } }
  tache(x: number, z: number, c: V3, s = 0.35) { this.part({ x, y: 0.02 + Math.random() * 0.01, z, k: FX.sang, s, c, o: 0.85, vie: 26, plat: true, a: Math.random() * 6 }); }
  coup(p: V3, sens = 1, c: V3 = [1, 0.95, 0.85], s = 0.95) { this.part({ x: p[0], y: p[1], z: p[2] + 0.35, k: FX.taille, s, c, vie: 0.26, a: sens > 0 ? -0.5 : 3.6, va: sens * 5, o: 1 }), this.part({ x: p[0], y: p[1], z: p[2] + 0.4, k: FX.impact, s: s * 0.75, ds: 1.6, c: [1, 0.92, 0.75], vie: 0.2, o: 1 }); this.brille(p, 4, [2.2, 1.6, 0.9], 0.22); }
  onde(p: V3, c: V3, s = 0.8, plat = false) { this.part({ x: p[0], y: p[1], z: p[2] + (plat ? 0 : 0.45), k: FX.onde, s: 0.15, ds: s * 2.4, c, vie: 0.42, o: 1, plat }); }
  pare(e: Etre) { const p = e.coeur; this.onde([p[0] + 0.25, p[1] + 0.1, p[2]], [0.95, 0.85, 0.55], 0.75), this.eclate([p[0] + 0.35, p[1] + 0.15, p[2] + 0.3], [1.4, 1.0, 0.4], 12, 3.2, FX.halo, 0.05), this.brille(p, 3.5, [2, 1.6, 0.8], 0.3); }
  brille(p: V3, r: number, c: V3, d: number, suit?: () => V3) { this.bref.push({ p, r, c, t: 0, d, suit }); }
  fumee(p: V3, c: V3 = [0.32, 0.28, 0.25], n = 8, s = 0.5) { for (let i = 0; i < n; i++) this.part({ x: p[0] + (Math.random() - 0.5) * 0.7, y: p[1] + Math.random() * 0.3, z: p[2] + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 0.9, vy: 0.3 + Math.random() * 0.6, k: FX.fumee, s: s * (0.6 + Math.random() * 0.6), ds: 0.7, c, o: 0.6, vie: 0.9 + Math.random() * 0.7 }); }
  soigne(e: Etre, c: V3 = [1.2, 0.95, 0.45]) { for (let i = 0; i < 16; i++) { const a = i * 0.8, r = 0.35 + Math.random() * 0.15; this.part({ x: e.x + r * cos(a), y: 0.1 + Math.random() * 0.4, z: e.z + r * sin(a), vy: 0.9 + Math.random() * 0.9, p: -0.4, k: FX.halo, s: 0.05 + Math.random() * 0.05, c, vie: 0.9 + Math.random() * 0.5, o: 1 }); } this.onde([e.x, 0.05, e.z], c, 0.7, true), this.brille([e.x, 1, e.z], 3.5, [c[0] * 1.3, c[1] * 1.3, c[2] * 1.3], 0.8); }
  tir(de: V3, vers: V3, k: "sort" | "fleche" | "fiole" | "crachat", c: V3, d = 0.26, fin?: () => void) { this.traits.push({ m: null, de, vers, t: 0, d, c, k, fin, arc: k === "fiole" ? 0.7 : k === "crachat" ? 0.35 : k === "fleche" ? 0.08 : 0 }); }
  sangDe(m: string): V3 { return SANG_DE[m] ?? [0.62, 0.05, 0.05]; }

  // --- Dice ----------------------------------------------------------------------------------------------------------------------------------
  /** `cases`: the six faces of that die; k: the one it will stop on. */
  jette(q: number, id: string, cases: number[], k: number, i: number, n: number) { const e = this.etres.get(id), de: V3 = e ? [e.x + 0.3, e.y + 1.2, e.z + 0.4] : [-3, 1.2, 1], x = (i - (n - 1) / 2) * 0.8 + 0.25 * (Math.random() - 0.5); this.des = this.des.filter((d) => d.q !== q || d.id !== id); this.des.push({ q, id, cases, k, t: -i * 0.07, de, vers: [x + 0.2, 0.16, 2.5 + 0.35 * (Math.random() - 0.5)], fini: 0, s: 0.16, w: [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], montre: 0, i, n, gris: 0 }); }
  private rendDe(d: De3): Acteur | null {
    if (d.t < 0) return null; const v = clamp(d.t / 0.85), rebond = v < 0.55 ? mix(d.de[1], d.vers[1], (v / 0.55) ** 2) + 0.55 * sin((v / 0.55) * Math.PI) * 0.6 : d.vers[1] + abs(sin(((v - 0.55) / 0.45) * Math.PI * 2)) * 0.28 * (1 - v) * 2, pv = 1 - (1 - v) ** 1.6, sol: V3 = [mix(d.de[0], d.vers[0], pv), max(d.s, rebond), mix(d.de[2], d.vers[2], pv)], tour = (1 - v) ** 1.5 * 17, qh = qm(qa(d.w[0], d.w[1] * 0.4, d.w[2], tour), qm(qa(0, 1, 0, d.w[1] * 0.6), bas(HAUT[d.k])));
    // Then it comes up and shows itself.
    const m = lisse((d.t - 1.05) / 0.42), { o, v: c } = this.cam, f = [c[0] - o[0], c[1] - o[1], c[2] - o[2]], fl = sqrt(f[0] ** 2 + f[1] ** 2 + f[2] ** 2), F = f.map((x) => x / fl) as unknown as V3, dr = [-F[2], 0, F[0]].map((x) => x / (sqrt(F[0] ** 2 + F[2] ** 2) || 1)) as unknown as V3, ht: V3 = [dr[1] * F[2] - dr[2] * F[1], dr[2] * F[0] - dr[0] * F[2], dr[0] * F[1] - dr[1] * F[0]], K = 3.1, zoom = Math.tan(this.cam.f / 2) / Math.tan(0.34), [px, py] = this.ouMontre(d.q, d.i, d.n), ha = 2 * K * Math.tan(this.cam.f / 2), X = ((px - 800) / 900) * ha, Y = (0.5 - py / 900 + 0.006 * sin(this.t * 2 + d.i)) * ha, air: V3 = [o[0] + F[0] * K + dr[0] * X + ht[0] * Y, o[1] + F[1] * K + dr[1] * X + ht[1] * Y, o[2] + F[2] * K + dr[2] * X + ht[2] * Y], lacet = Math.atan2(-F[0], -F[2]), tang = Math.asin(clamp(F[1], -1, 1)), qf = qm(qm(qa(0, 1, 0, lacet + 0.10 * sin(this.t * 1.1 + d.i)), qa(1, 0, 0, tang + 0.07 * sin(this.t * 1.4 + d.i * 2))), bas(FACE[d.k])), s = mix(d.s, 0.142 * zoom, m) * (1 - 0.9 * lisse(d.fini / 0.35)), p: V3 = [mix(sol[0], air[0], m), mix(sol[1], air[1], m) + 0.35 * sin(m * Math.PI), mix(sol[2], air[2], m)];
    (d.montre = m); const l = m * 0.62 * (1 - d.gris * 0.7); return { m: "*de", M: qM(qs(qh, qf, m), p, s * mix(1, 0.72 * zoom, m)), faces: d.cases, choc: [l, l * 0.95, l * 0.82], terni: d.gris, ombre: m < 0.5, vu: 1 };
  }
  /** Where it shows itself, on the picture. */
  ouDe(d: De3): V3 { const a = this.rendDe(d); return a ? [a.M[12], a.M[13], a.M[14]] : [0, 0, 0]; }

  // --- Time ------------------------------------------------------------------------------------------------------------------------------------
  maj(dt: number) {
    const s = this.salle; if (!s) return; this.t += dt; const { t } = this;
    for (const e of this.etres.values()) {
      const dx = e.bx - e.x, dz = e.bz - e.z, d = sqrt(dx * dx + dz * dz); if (d > 0.02) { const p = min(d, e.vite * dt); (e.x += (dx / d) * p), (e.z += (dz / d) * p); }
      const bouge = d > 0.05, vers = bouge && e.g !== "attaque" && e.vite < 5 ? Math.atan2(dx, dz) : e.ba; e.a += angle(vers - e.a) * (1 - Math.exp(-dt * 7)); e.tg += dt; if (DUREE[e.g] && e.tg > DUREE[e.g] && e.g !== "mort") (e.g = e.fond), (e.tg = 0);
      e.choc = max(0, e.choc - dt * 4.5), (e.vu += clamp(e.bvu - e.vu, -dt * e.vvu, dt * e.vvu)); if (e.g === "mort" && e.tg > 1.25 && e.fuse) (e.bvu = 0), (e.vvu = 0.75);
      const g: Geste = bouge && !DUREE[e.g] ? "marche" : e.g; e.l.forEach((c, i) => c.pose(t, dt, g, e.tg, clamp(e.vite / 2.1, 0.5, 2), i ? 0 : e.regard, 0)); e.M = this.matrice(e, 0);
    }
    for (const d of this.des) (d.t += dt), d.fini && (d.fini += dt); this.des = this.des.filter((d) => d.fini < 0.4);
    for (const p of this.parts) { (p.t += dt), (p.vy -= p.p * dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.z += p.vz * dt), (p.a += p.va * dt), (p.s = max(0.004, p.s + p.ds * dt)); if (p.sol && p.y < 0.02) { p.t = p.vie; if (Math.random() < 0.35) this.tache(p.x, p.z, p.c, 0.05 + Math.random() * 0.09); } } this.parts = this.parts.filter((p) => p.t < p.vie);
    for (const q of this.traits) { q.t += dt; const u = clamp(q.t / q.d), p: V3 = [mix(q.de[0], q.vers[0], u), mix(q.de[1], q.vers[1], u) + q.arc * sin(u * Math.PI), mix(q.de[2], q.vers[2], u)]; if (q.k !== "fleche") this.part({ x: p[0], y: p[1], z: p[2], k: FX.halo, s: 0.13, ds: -0.2, c: q.c, vie: 0.35, o: 0.9 }); if (q.t >= q.d && q.t - dt < q.d) this.eclate(q.vers, q.c, 14, 2.6, FX.halo, 0.07), this.onde(q.vers, q.c, 0.7), this.brille(q.vers, 5, [q.c[0] * 2, q.c[1] * 2, q.c[2] * 2], 0.35), q.fin?.(); } this.traits = this.traits.filter((q) => q.t < q.d);
    for (const b of this.bref) b.t += dt; this.bref = this.bref.filter((b) => b.t < b.d); for (const a of this.plus) a.t += dt; this.plus = this.plus.filter((a) => a.t < a.d);
    const pl = s.pluie; if (pl) for (const g of this.pluie) { g.y -= g.v * dt; if (g.y < 0) { if (Math.random() < 0.3) this.part({ x: g.x, y: 0.03, z: g.z, k: FX.onde, s: 0.02, ds: 0.35, c: [0.55, 0.6, 0.68], vie: 0.28, o: 0.5, plat: true }); (g.y = 5 + Math.random()), (g.x = pl.x + (Math.random() - 0.5) * 2 * pl.l), (g.z = pl.z + (Math.random() - 0.5) * 2 * pl.p); } }
    for (const b of this.brumes) { b.x += b.v * dt; if (b.x > 9) b.x = -9; } if (s.braises && Math.random() < dt * 12) this.part({ x: s.braises[0] + (Math.random() - 0.5) * 1.2, y: s.braises[1], z: s.braises[2] + Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.6, vy: 0.9 + Math.random(), vz: Math.random() * 0.4, p: -0.2, k: FX.halo, s: 0.022, c: [1.8, 0.75, 0.2], vie: 1.4 + Math.random(), o: 1 });
    this.eclair = max(0, this.eclair - dt * 3.4); if (s.eclairs && t > this.prochain) { this.eclair = 0.9 + Math.random() * 0.3; if (Math.random() < 0.6) setTimeout(() => (this.eclair = 0.8), 170); this.prochain = t + 7 + Math.random() * 12; this.bruit("tonnerre", 0.35 + Math.random() * 0.3); }
    (this.secousse = max(0, this.secousse - dt * 2.6)), (this.flash = max(0, this.flash - dt * 3)), (this.noir += clamp(this.bnoir - this.noir, -dt * this.vnoir, dt * this.vnoir)), (this.porte += (this.bporte - this.porte) * (1 - Math.exp(-dt * 1.7))), (this.lumiere += (this.blumiere - this.lumiere) * (1 - Math.exp(-dt * 2.5)));
    const b = this.vise(), k = 1 - Math.exp(-dt * this.vifCam), c = this.cam; this.cam = { o: c.o.map((x, i) => mix(x, b.o[i], k)) as unknown as V3, v: c.v.map((x, i) => mix(x, b.v[i], k)) as unknown as V3, f: mix(c.f, b.f, k) };
  }
  private matrice(e: Etre, i: number): M4 { const o = this.ecart(e, i), c = e.l[i], a = e.a + c.tourne, C = cos(a), S0 = sin(a); return place(e.x + o.x * cos(e.a) + o.z * sin(e.a) + c.dx * C + c.dz * S0, e.y + o.y + c.dy, e.z - o.x * sin(e.a) + o.z * cos(e.a) - c.dx * S0 + c.dz * C, a + o.a, e.ech * o.s, c.penche, c.roule); }
  /** Where a hand is, for a spell to leave from. */
  main(e: Etre, os = "mainD"): V3 { return e.l[0].a_(os) ? e.l[0].ou(os, e.M) : e.l[0].a_("tete") ? e.l[0].ou("tete", e.M, 0, 0, 0.2) : e.coeur; }
  lanterne(): V3 { const m = this.etres.get("marcel"); return m ? m.l[0].ou("lanterne", m.M, 0, -0.26, 0) : [-4, 2, 2]; }

  /** Everything, on a canvas. */
  dessine(x: CanvasRenderingContext2D, W: number, H: number) {
    const s = this.salle; if (!s) return; const { t } = this, A: Acteur[] = [], E: Effet[] = [], lu = this.lumiere, lan = this.lanterne(), tr = (i: number) => 1 + 0.10 * sin(t * 9.1 + i * 2.3) + 0.07 * sin(t * 17.3 + i * 4.1) + 0.05 * sin(t * 5.3 + i);
    for (const o of s.mobiles) A.push({ m: o.m, M: o.M(t), ton: o.ton, terni: o.terni, vu: o.vu });
    if (this.lieu === "seuil") { const p = this.porte * 1.75; this.met("vantail"), A.push({ m: "vantail", M: place(0.545, 0.02, -2.88, p, 1.24, 0, 0, 1.18) }); if (this.porte > 0.02) E.push({ k: FX.rai, x: 1.35, y: 1.1, z: -1.7, s: 1.1 * this.porte, h: 1.5, c: [1.0, 0.76, 0.42, 0.5 * this.porte], g: 0.3 }); }
    for (const e of this.etres.values()) e.l.forEach((c, i) => {
      const o = this.ecart(e, i), vu = e.vu * o.vu; if (vu <= 0.01) return; const M = this.matrice(e, i), k = e.choc, reflet = e.m === "reflets"; A.push({ m: c.m.nom, M: reflet ? mul(M, place(0, 0, 0)) : M, os: c.os, vu, ton: e.ton, terni: e.terni, fant: reflet ? 0.45 : e.fant, trait: e.trait ?? undefined, choc: [e.chocC[0] * k + 0.10, e.chocC[1] * k + 0.085, e.chocC[2] * k + 0.07], ombre: e.m !== "marcel" });
      // A soft dark spot under whoever stands: the big light may be elsewhere.
      if (!e.fant && !NUEES[e.m]) E.push({ k: FX.fumee, x: M[12], y: 0.025, z: M[14], s: 0.55 * e.ech * (e.h > 2.2 ? 1.5 : 1), c: [0, 0, 0, 0.55 * vu], g: 0.5, plat: true }); if (e.m === "follet") E.push({ k: FX.halo, x: M[12], y: M[13] + 0.1, z: M[14], s: 0.55, c: [0.35, 0.85, 0.8, 0.6 * vu] }, { k: FX.flamme, x: M[12], y: M[13] + 0.15, z: M[14], s: 0.26, h: 1.5, c: [0.4, 1.0, 0.95, 0.9 * vu], g: i / 7 });
    });
    for (const d of this.des) { const a = this.rendDe(d); a && A.push(a); }
    s.feux.forEach((f, i) => { const c = f.c ?? [1.55, 0.86, 0.36], k = tr(i) * lu; if (k > 0.05) E.push({ k: FX.flamme, x: f.x, y: f.y + f.s * 0.75, z: f.z, s: f.s * (0.9 + 0.12 * tr(i + 3)), h: 1.55, c: [c[0], c[1], c[2], min(1, k)], g: (i * 0.37) % 1 }), (f.s > 0.15 || i % 3 === 0) && E.push({ k: FX.halo, x: f.x, y: f.y + f.s * 0.5, z: f.z + 0.05, s: f.s * 4.6 + 0.12, c: [c[0], c[1], c[2], 0.20 * k] }); });
    E.push({ k: FX.halo, x: lan[0], y: lan[1], z: lan[2], s: 0.75 * tr(1), c: [1.3, 0.78, 0.34, 0.42] }, { k: FX.halo, x: lan[0], y: lan[1], z: lan[2] + 0.03, s: 0.16, c: [1.6, 1.3, 0.8, 0.9] });
    for (const e of s.fixes) E.push({ ...e, c: [e.c[0], e.c[1], e.c[2], e.c[3] * (0.85 + 0.15 * sin(t * 0.4 + e.x)) * (0.3 + 0.7 * lu) + this.eclair * 0.2] });
    for (const b of this.brumes) { const q = s.climat.brume; E.push({ k: FX.fumee, x: b.x, y: b.y, z: b.z, s: b.s, h: 0.5, c: [q[0] * 3.4, q[1] * 3.4, q[2] * 3.4, 0.30], g: b.g }); }
    for (const g of this.grains) { const y = (g.y + t * 0.05 + 0.2 * sin(t * 0.3 + g.g)) % 4, X = g.x + 0.4 * sin(t * 0.17 + g.g), l = 0.16 + 0.4 * max(0, 1 - dist([X, y, g.z], lan) / 4.5); E.push({ k: FX.halo, x: X, y, z: g.z, s: 0.016, c: [s.poussiere[0], s.poussiere[1], s.poussiere[2], l * (0.6 + 0.4 * sin(t * 0.9 + g.g * 3))] }); }
    for (const g of this.pluie) E.push({ k: FX.pluie, x: g.x, y: g.y, z: g.z, s: 0.012, h: 22, c: [0.62, 0.70, 0.82, 0.34] });
    for (const p of this.parts) { const v = p.t / p.vie; E.push({ k: p.k, x: p.x, y: p.y, z: p.z, s: p.s, h: p.h, a: p.a, c: [p.c[0], p.c[1], p.c[2], p.o * (p.k === FX.fumee ? sin(v * Math.PI) : 1 - v * v)], g: p.g, plat: p.plat }); }
    for (const q of this.traits) { const u = clamp(q.t / q.d), dx = q.vers[0] - q.de[0], dy = q.vers[1] - q.de[1], p: V3 = [mix(q.de[0], q.vers[0], u), mix(q.de[1], q.vers[1], u) + q.arc * sin(u * Math.PI), mix(q.de[2], q.vers[2], u)]; q.k === "fleche" ? E.push({ k: FX.trait, x: p[0], y: p[1], z: p[2], s: 0.02, h: 18, a: Math.atan2(dy, dx) - Math.PI / 2, c: [1, 0.92, 0.7, 1] }) : E.push({ k: FX.halo, x: p[0], y: p[1], z: p[2], s: 0.42, c: [...q.c, 0.9] as [number, number, number, number] }, { k: FX.halo, x: p[0], y: p[1], z: p[2], s: 0.13, c: [1.5, 1.4, 1.2, 1] }); }
    // Five lamps at most: first whatever has just burst, then the strongest of the room.
    const bl: Lampe[] = this.bref.map((b) => { const k = 1 - b.t / b.d; return { p: b.suit?.() ?? b.p, r: b.r, c: [b.c[0] * k, b.c[1] * k, b.c[2] * k] as V3 }; }), li = [...bl.slice(-2), ...this.lampes.map((q, i) => ({ p: q.p, r: q.r, c: q.c.map((v) => v * tr(i) * lu) as unknown as V3 }))].slice(0, 5), k = this.secousse * this.secousse, c = this.cam, S1 = (f: number) => (sin(t * f) + sin(t * f * 1.7 + 2)) * 0.06 * k, cl = s.climat, q = this.teinte;
    const vers: V3 = [c.v[0] + 0.9, 0.75, -1.2], kc = 3.6 * s.lanterne * tr(7) * (0.35 + 0.65 * lu);
    this.vue = { t, oeil: [c.o[0] + S1(31), c.o[1] + S1(37), c.o[2]], vise: [c.v[0] + S1(41), c.v[1] + S1(29), c.v[2]], champ: c.f, roule: S1(23) * 0.25, cle: { p: [lan[0] - 0.2, lan[1] + 0.75, lan[2] + 2.9], r: 20, c: [1.32 * kc, 0.90 * kc, 0.52 * kc] }, vers, lampes: li, climat: { ...cl, haut: cl.haut.map((v, i) => v * (0.3 + 0.7 * lu) * (q ? q[i] : 1)) as unknown as V3, bas: cl.bas.map((v, i) => v * (0.3 + 0.7 * lu) * (q ? q[i] : 1)) as unknown as V3 }, acteurs: A, effets: E, eclair: this.eclair * (cl.ciel ? 1 : 0.25), choc: [this.flash * this.flashC[0] * 0.5, this.flash * this.flashC[1] * 0.5, this.flash * this.flashC[2] * 0.5] };
    this.menue ? this.g.taille(true, 768, 432) : this.g.taille(this.leger), this.g.rend(this.vue), x.drawImage(this.g.toile, 0, 0, W, H); if (this.noir > 0.004) (x.fillStyle = `rgba(6,4,4,${this.noir})`), x.fillRect(0, 0, W, H);
  }
  ecran(p: V3, W = 1600, H = 900) { return this.vue ? this.g.ecran(this.vue, p, W, H) : ([W / 2, H / 2, 9] as [number, number, number]); }
}
void floor;
