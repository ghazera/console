// Somebody who plays for the house. It is given what a seat may know (`Pour`), never the table.
import { chemins, estSalle, PASSAGE, SALLE, type Case } from "./plan.ts";
import { cartesDe, LISTES, TOUTES, type Action, type Carte, type Hasard, type Hyp, type Pour } from "./regles.ts";

/** For every card, where it may still be: a seat, or the envelope (`n`). */
export function deduit(v: Pour): Map<Carte, Set<number>> {
  const n = v.table.length, m = new Map<Carte, Set<number>>(), tous = Array.from({ length: n + 1 }, (_, i) => i);
  for (const c of TOUTES) m.set(c, new Set(tous.filter((i) => i !== v.moi)));
  for (const c of v.main) m.set(c, new Set([v.moi])); for (const { c, de } of v.vues) m.set(c, new Set([de]));
  for (const l of v.histo) for (const s of l.passes) for (const c of cartesDe(l.h)) { const q = m.get(c)!; q.size > 1 && q.delete(s); }
  const un = v.histo.filter((l) => l.r >= 0 && l.r !== v.moi && l.q !== v.moi), fausses = v.fautes.map((f) => cartesDe(f.h));
  for (let encore = true; encore; ) {
    encore = false; const fixe = (c: Carte, x: number) => { const q = m.get(c)!; if (q.size > 1 && q.has(x)) m.set(c, new Set([x])), (encore = true); }, ote = (c: Carte, x: number) => { const q = m.get(c)!; if (q.size > 1 && q.delete(x)) encore = true; };
    for (const l of LISTES) { const q = TOUTES.filter((c) => c[0] === l), sur = q.find((c) => m.get(c)!.size === 1 && m.get(c)!.has(n)); if (sur) q.forEach((c) => c !== sur && ote(c, n)); else { const p = q.filter((c) => m.get(c)!.has(n)); p.length === 1 && fixe(p[0], n); } }
    v.table.forEach((t, s) => { const p = TOUTES.filter((c) => m.get(c)!.has(s)), sur = p.filter((c) => m.get(c)!.size === 1); if (sur.length === t.n && p.length > t.n) p.forEach((c) => !sur.includes(c) && ote(c, s)); else if (p.length === t.n && sur.length < t.n) p.forEach((c) => fixe(c, s)); });
    for (const l of un) { const p = cartesDe(l.h).filter((c) => m.get(c)!.has(l.r)); p.length === 1 && fixe(p[0], l.r); }
    // A wrong accusation says that its three cards are not all in there.
    for (const f of fausses) { const p = f.filter((c) => !(m.get(c)!.size === 1 && m.get(c)!.has(n))); p.length === 1 && ote(p[0], n); }
  }
  return m;
}
const reste = (m: Map<Carte, Set<number>>, l: string, n: number) => TOUTES.filter((c) => c[0] === l && m.get(c)!.has(n));
/** What it is sure of, or nothing. */
export function certitude(v: Pour): Hyp | null { const m = deduit(v), l = LISTES.map((x) => reste(m, x, v.table.length)); return l.every((x) => x.length === 1) ? (l.map(([c]) => +c.slice(1)) as unknown as Hyp) : null; }
/** One thing to do now. `mou`: 0..1, how often it does not look at its notes. */
export function reflechit(v: Pour, r: Hasard = Math.random, mou = 0): Action | null {
  const n = v.table.length, au = <T>(l: readonly T[]) => l[Math.floor(r() * l.length)];
  if (v.doit) { if (!v.choix.length) return { a: "rien" }; const deja = v.choix.find((c) => v.histo.some((l) => l.q === v.q && l.r === v.moi && cartesDe(l.h).includes(c))); return { a: "montre", c: deja ?? au(v.choix) }; }
  if (v.q !== v.moi || !v.peut.length) return null;
  if (v.phase === "vue") return { a: "vu" };
  const sur = certitude(v); if (sur && v.peut.includes("accuse")) return { a: "accuse", h: sur };
  const m = deduit(v), R = LISTES.map((l) => reste(m, l, n)), ici = v.ou[v.s], mienne = (l: string) => v.main.filter((c) => c[0] === l), note = (p: number) => (R[1].includes(`p${p}`) ? 3 : mienne("p").includes(`p${p}`) && R[1].length === 1 ? 2 : 0) + r() * 0.8;
  if (v.phase === "des") {
    if (v.peut.includes("reste") && R[1].includes(`p${ici - SALLE}`)) return { a: "reste" };
    if (v.peut.includes("passage") && R[1].includes(`p${PASSAGE[ici - SALLE]}`)) return { a: "passage" };
    return v.peut.includes("des") ? { a: "des" } : { a: "fin" };
  }
  if (v.phase === "marche") {
    if (!v.cases.length) return { a: "fin" };
    const salles = v.cases.filter(estSalle); if (salles.length) return { a: "va", c: salles.map((c) => [c, note(c - SALLE)] as const).sort((a, b) => b[1] - a[1])[0][0] };
    // No room within reach: towards the nearest one that may still be it.
    const but = (c: Case) => { const l = chemins(c, 40, new Set()); let d = 99; for (let p = 0; p < 9; p++) if (SALLE + p !== ici) d = Math.min(d, (l.get(SALLE + p)?.length ?? 99) + (R[1].includes(`p${p}`) ? 0 : 6)); return d; };
    return { a: "va", c: v.cases.map((c) => [c, but(c) + r() * 0.1] as const).sort((a, b) => a[1] - b[1])[0][0] };
  }
  if (v.phase === "piece") {
    // Once a name is known, one asks with one's own card, to learn about the rest.
    const choix = (i: 0 | 2) => { const l = LISTES[i], autre = R[i ? 0 : 2].length; return +(r() < mou ? au(TOUTES.filter((c) => c[0] === l)) : R[i].length === 1 && autre > 1 && mienne(l).length ? au(mienne(l)) : au(R[i])).slice(1); };
    return { a: "suppose", s: choix(0), w: choix(2) };
  }
  return { a: "fin" };
}
