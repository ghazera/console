// Somebody who plays by themselves: for the trials, and for whoever has gone to the kitchen. It sees what a person in that chair would see, nothing more.
import { amis, barillet, compte, coop, gardesVus, joue, jouable, mallettesA, options, peutPasser, peutPiocher, queue, viseurs, type Action, type Etat, type Option } from "./regles.ts";

const copie = (e: Etat): Etat => JSON.parse(JSON.stringify(e));
/** What that chair is worth: what they carry, as far as they know, and a little for being well placed. */
export function vaut(e: Etat, j: number): number {
  const sait = e.joueurs[j].sait, sac = (k: number) => e.gars.filter((g) => g.j === k).reduce((a, g) => a + g.plus + g.sac.reduce((q, x) => q + (x.k === "bourse" && !sait.includes(x.id) ? 333 : x.v), 0), 0), autres = e.joueurs.map((_, k) => (k === j ? 0 : sac(k)));
  // Together: the pot, the suitcases that are in a bag, and every bullet costs everybody.
  if (coop(e)) { let v = e.gars.reduce((a, g) => a + g.sac.reduce((q, x) => q + (x.k === "bourse" && !sait.includes(x.id) ? 333 : x.v), 0), 0) + 1500 * mallettesA(e) + 260 * e.neutres + 90 * e.gardes.filter((g) => g.ko).length; for (const g of e.gars) if (g.j === j) { const but = e.train.flatMap((w, i) => w.sol.flatMap((l) => l.filter((x) => x.k === "mallette").map(() => i))); if (but.length) v -= 70 * Math.min(...but.map((w) => Math.abs(w - g.w))); v += 0.15 * (e.train[g.w]?.sol[+g.toit] ?? []).reduce((a, x) => a + x.v, 0); } return v; }
  const bande = e.camps ? e.joueurs.flatMap((_, k) => (k !== j && e.camps![k] === e.camps![j] ? [k] : [])) : [];
  let v = sac(j) + 0.9 * bande.reduce((a, k) => a + sac(k), 0) - 0.25 * Math.max(0, ...autres.filter((_, k) => !bande.includes(k))); for (const g of e.gars) if (g.j === j) { const sol = (w: number) => (e.train[w]?.sol[0] ?? []).reduce((a, x) => a + (x.k === "bourse" ? 333 : x.v), 0); v += g.tirs * 90 - g.recu * 45 + 0.12 * sol(g.w) + (g.toit ? 10 : 0) + (g.w === e.marshal && !g.toit ? -100 : 0); }
  return v;
}
/** Everything that is known to be coming, played out. */
function deroule(e: Etat, j: number, h: () => number): Etat { for (let k = 0; k < 90 && (e.etape === "action" || e.etape === "cible"); k++) { if (e.etape === "action") { if (!e.pile[e.i]) break; joue(e, -1, { a: "suite" }); } else { const q = e.attend[0]; joue(e, q, { a: "choix", i: q === j ? meilleur(e, q, h) : Math.floor(h() * e.choix.length) }); } } return e; }
const goute = (o: Option, e: Etat, j: number): number => { if (o.k === "butin") return o.v ?? 333; if (o.k === "garde") return +o.oui; if (o.k === "vigile") return 60; if (o.k === "cible") return (e.pile[e.i] && amis(e, e.pile[e.i].b, o.b) ? 0 : e.gars[o.b].sac.length * 100) + (e.gars[o.b].j === j ? -999 : 0); const b = e.pile[e.i]?.b, l = e.train[o.w].sol[+o.toit].length; return l * 60 + (o.w === e.marshal && !o.toit ? -200 : 0) - (b === undefined ? 0 : Math.abs(o.w - queue(e) / 2) * 4); };
const meilleur = (e: Etat, j: number, h: () => number) => { let k = 0, m = -Infinity; e.choix.forEach((o, i) => { const v = goute(o, e, j) + h() * 40; if (v > m) (m = v), (k = i); }); return k; };
export function robot(e: Etat, j: number, h: () => number = Math.random): Action | null {
  if (!e.attend.includes(j)) return null; const p = e.joueurs[j];
  if (e.etape === "place") return { a: "place", i: h() < 0.5 ? 0 : 1 };
  if (e.etape === "garde") { const i = p.pioche.findIndex((c) => c.a === (h() < 0.6 ? "vole" : "va")); return { a: "garde", i }; }
  if (e.etape === "cible") {
    if (e.choix.length === 1) return { a: "choix", i: 0 }; let k = 0, m = -Infinity;
    e.choix.forEach((o, i) => { const c = copie(e); c.surprise = null; c.graine = Math.floor(h() * 1e9); c.pile = c.pile.filter((x, n) => n <= c.i || !x.cache || e.gars[x.b].j === j); joue(c, j, { a: "choix", i }); const v = vaut(deroule(c, j, h), j) + goute(o, e, j) * 0.1 + h() * 30; if (v > m) (m = v), (k = i); }); return { a: "choix", i: k };
  }
  if (e.etape !== "plan") return null;
  const l = p.main.map((c, i) => ({ c, i })).filter(({ c }) => jouable(e, j, c)), vus = new Set<string>(); let mieux: Action | null = null, m = -Infinity;
  for (const { c, i } of l) {
    if (c.a === "balle") continue; const cle = c.a + c.b; if (vus.has(cle)) continue; vus.add(cle); let v = 0; const N = 3;
    for (let n = 0; n < N; n++) { const q = copie(e); (q.surprise = null), (q.graine = Math.floor(h() * 1e9)), (q.pile = [...q.pile.filter((x) => !x.cache || e.gars[x.b].j === j), { b: c.b, a: c.a, cache: false }]), (q.i = 0), (q.etape = "action"), (q.attend = []); v += vaut(deroule(q, j, h), j) / N; }
    // A gun with nobody around may still find somebody; a theft where there is nothing will not.
    if (c.a === "tir" && barillet(e, c.b) && !viseurs(e, c.b).length && !gardesVus(e, c.b).length) v += coop(e) ? -40 : 15; if (c.a === "lasso" || c.a === "dynamite" || c.a === "poche") v += 60; if (c.a === "vole" && !options(e, c.b, "vole").length) v -= 10; v += h() * 45; if (v > m) (m = v), (mieux = { a: "carte", i, ...(h() < 0.6 ? { cache: true } : {}) });
  }
  if (e.couvre >= 0) return mieux ?? { a: "passe" };
  // Few cards worth playing: better look for others while there are turns left.
  if (peutPiocher(e, j) && (!mieux || (vus.size < 3 && p.main.length < 9 && h() < 0.55))) return { a: "pioche" };
  return mieux ?? (peutPasser(e, j) ? { a: "passe" } : { a: "pioche" });
}
export { compte };
