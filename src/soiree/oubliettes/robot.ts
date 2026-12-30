// Somebody to play when nobody does: hundreds of escapes before the first real one, and a hand for a telephone that has gone to sleep.
import { attendus, chapitre, cibles, exposes, objet, peutReposer, possible, utile, utilisables, type Action, type Etat, type Trait } from "./regles.ts";
import type { Noeud } from "./noeuds.ts";
import { HEROS } from "./heros.ts";

/** How likely one hero is to throw one of those faces. */
const part = (e: Etat, q: number, but: string) => HEROS[e.gens[q].h].de.filter((f) => (but.includes("D") && f.d) || but.includes(f.t)).length / 6;
/** What a branch is worth, roughly, in points of life. */
function valeur(e: Etat, x: Noeud | undefined, prof = 0): number {
  if (!x || prof > 4) return 0; const n = e.gens.length, bas = Math.min(...e.gens.map((p) => p.pv)), cher = bas < 5 ? 2.2 : 1, suite = (y?: Noeud) => valeur(e, y, prof + 1);
  const fx = (l: { pv?: number; a?: string; objet?: number; avance?: number; mal?: string }[] | undefined) => (l ?? []).reduce((s, f) => s + (f.pv ? (f.pv > 0 ? Math.min(f.pv, e.gens.reduce((m, p) => m + p.max - p.pv, 0)) : f.pv * cher) * (f.a === "tous" ? n : f.a === "autres" ? n - 1 : 1) : 0) + (f.objet ? 2.5 * f.objet : 0) + (f.avance ? 2.5 * f.avance : 0) + (f.mal ? (f.mal === "beni" ? 2 : -2 * (f.a === "tous" ? n : 1)) : 0), 0);
  switch (x.k) {
    case "recit": return fx(x.fx as never) + suite(x.suite);
    case "choix": return Math.max(...x.l.map((o) => suite(o.fait)));
    case "jet": { const p = x.qui === "groupe" ? 0.55 : x.qui === "volontaire" ? Math.max(...e.gens.map((_, q) => part(e, q, x.but))) : e.gens.reduce((s, _, q) => s + part(e, q, x.but), 0) / n, r = 1 - (1 - p) ** x.essais, m = x.qui === "chacun" ? n : 1; return r * suite(x.oui) + (1 - r) * suite(x.non ?? x.oui) + (1 - p) * m * fx((x.rate ?? []).map((f) => ({ ...f, a: "a" in f && f.a === "rates" ? "un" : ("a" in f ? f.a : "un") })) as never) * (x.essais > 1 ? 1.4 : 1); }
    case "jeu": return 0.68 * suite(x.oui) + 0.32 * suite(x.non);
    case "combat": return -2.2 * n * 0.7 * cher + 2.5 + suite(x.gagne);
  }
}
/** What a sensible prisoner would do. */
export function avis(e: Etat, q: number, h: () => number = Math.random): Action {
  const p = e.gens[q], c = e.combat, j = e.jet;
  switch (e.etape) {
    case "porte": {
      const g = p.sac.findIndex((x, i) => utile(e, q, i) && objet(x.o).fait!.some((f) => f.k === "soin" && f.sur !== "soi" ? Math.min(...e.gens.map((y) => y.pv - y.max)) <= -f.n && Math.min(...e.gens.map((y) => y.pv)) < 8 : f.k === "soin" ? p.max - p.pv >= f.n && p.pv < 9 : f.k === "purge" || f.k === "regarde"));
      return g >= 0 ? { a: "objet", i: g } : { a: "ouvre" };
    }
    case "recit": return { a: "suite" };
    case "choix": { const x = e.noeud as Extract<Noeud, { k: "choix" }>, l = x.l.map((o, i) => ({ i, v: possible(e, i) ? valeur(e, o.fait) - (o.prend ? 1.5 : 0) + 0.8 * h() : -99 })).sort((a, b) => b.v - a.v); return { a: "vote", i: l[0].i }; }
    case "volontaire": return { a: "va" };
    case "jet":
      if (j!.pret.every((x) => x)) { const i = utilisables(e, q).find((k) => !objet(p.sac[k].o).prix || p.pv > 8); return j!.ok[q] || i === undefined ? { a: "garde" } : { a: "objet", i, t: ([...((e.noeud as Extract<Noeud, { k: "jet" }>).but)] as Trait[]).find((t) => (t as string) !== "D") }; }
      return { a: "lance" };
    case "jeu": return { a: "jeu", ok: h() < 0.68 };
    case "garde": {
      const deg = c!.l.reduce((s, b) => s + (b.mort ? 0 : b.deg), 0), reste = c!.l.reduce((s, b) => s + (b.mort ? 0 : b.s.length), 0), utiles = c!.l.some((b) => !b.mort && exposes(b).some((t) => part(e, q, t) > 0.3));
      if (peutReposer(e, q) && p.pv < p.max && (p.pv <= deg + 2 || (p.pv < p.max * 0.55 && reste > 3) || (!utiles && p.pv < p.max - 1)) && p.pv <= Math.min(...e.gens.map((y) => y.pv)) + 1) return { a: "repos" };
      return { a: "lance" };
    }
    case "frappe": {
      const l = cibles(e, q), deg = c!.l.reduce((s, b) => s + (b.mort ? 0 : b.deg), 0), reste = c!.l.reduce((s, b) => s + (b.mort ? 0 : b.s.length), 0), dur = c!.boss || reste > e.gens.length * 2;
      if (l.length) return { a: "frappe", b: l.slice().sort((a, b) => c!.l[a].s.length - c!.l[b].s.length)[0] };
      for (const i of utilisables(e, q)) {
        const o = objet(p.sac[i].o), f = o.fait![0], gratuit = !!o.parCombat && !o.prix; if (o.prix && p.pv < o.prix + 6) continue;
        if (f.k === "pare" && (gratuit || dur || p.pv <= deg + 1)) return { a: "objet", i };
        if ((f.k === "coup" || f.k === "fige" || f.k === "tourne" || f.k === "double") && (gratuit || dur || reste <= 2)) return { a: "objet", i, b: c!.l.findIndex((b) => !b.mort) };
        if (f.k === "relance" && (gratuit || dur)) return { a: "objet", i, sur: q };
        if (f.k === "soin" && p.pv <= deg + 1) return { a: "objet", i, sur: q };
        if (f.k === "fuite" && p.pv <= deg) return { a: "objet", i };
      }
      return { a: "fini" };
    }
    case "butin": {
      const o = 0; if (p.sac.length < 2) return { a: "prend", o };
      if (e.gens.some((y) => y.sac.length < 2)) return { a: "suite" };
      const i = p.sac.findIndex((x) => !objet(x.o).fait && !objet(x.o).passif); return i >= 0 ? { a: "prend", o, i } : { a: "laisse", o };
    }
  }
  return { a: "suite" };
}
/** Who opens the next door: whoever has the most to lose, and can afford it. */
export const volontaire = (e: Etat, but?: string) => e.gens.map((p, q) => ({ q, v: p.pv + (but ? 14 * part(e, q, but) : 0) })).sort((a, b) => b.v - a.v)[0].q;
export function prochain(e: Etat, h: () => number = Math.random): [number, Action] {
  const l = attendus(e); let q = l[Math.floor(h() * l.length)] ?? 0;
  if (e.etape === "porte") { q = e.gens.findIndex((_, i) => avis(e, i, h).a === "objet"); if (q < 0) q = volontaire(e); }
  if (e.etape === "volontaire") q = volontaire(e, (e.noeud as Extract<Noeud, { k: "jet" }>).but);
  if (e.etape === "butin") q = Math.max(0, e.gens.findIndex((p) => p.sac.length < 2));
  if (e.etape === "garde") { const r = e.gens.findIndex((_, i) => avis(e, i, h).a === "repos"); if (r >= 0) q = r; }
  return [q, avis(e, q, h)];
}
export { chapitre };
