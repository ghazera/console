import { expect, test } from "@playwright/test";
import { A_PART, BANDITS, LISTE_B, type BanditId } from "../src/soiree/heist/bandits";
import { BOURSES, BUTS, EVENEMENTS, laManche, MANCHES, SURPRISES, WAGONS, type EvenementId } from "../src/soiree/heist/manches";
import { amis, ATOUTS, BALLES, barillet, BUTIN_COOP, cachable, complete, compte, gardesVus, magot, tenu, tours, equipes, frappes, joue, MODES_H, NEUTRES, nouvelle, options, peutPasser, peutPiocher, queue, qui, viseurs, type Acte, type Etat, type Evt, type ModeH } from "../src/soiree/heist/regles";
import { robot } from "../src/soiree/heist/robot";

const des = (s: number) => () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff);
/** A train of four cars and an engine, everybody inside the last one, empty hands, no loot but what a test puts there. */
function train(l: BanditId[], ou: [number, boolean][], marshal = 0): Etat {
  const e = nouvelle({ mode: "classique", joueurs: l.map((h) => [h]), graine: 5 }); while (e.train.length < 5) e.train.push({ id: 0, sol: [[], []] }); e.train.length = 5; e.train.forEach((w) => (w.sol = [[], []])); e.marshal = marshal; e.gars.forEach((g, i) => ([g.w, g.toit] = ou[i])); return e;
}
/** Those cards, one after the other; whoever must choose does as told. */
function agit(e: Etat, pile: [number, Acte][], dit: number[] = []): Evt[] {
  (e.pile = pile.map(([b, a]) => ({ b, a, cache: false }))), (e.i = 0), (e.etape = "action"), (e.attend = []); const f: Evt[] = [];
  for (let k = 0; k < 60 && e.etape !== "evenement"; k++) { if (e.etape === "cible") f.push(...joue(e, e.attend[0], { a: "choix", i: dit.shift() ?? 0 })); else { if (!e.pile[e.i]) break; f.push(...joue(e, -1, { a: "suite" })); } } return f;
}
const ou = (e: Etat, b: number) => [e.gars[b].w, e.gars[b].toit], cibles = (e: Etat, b: number) => viseurs(e, b).sort(), wagons = (e: Etat, b: number, a: Acte) => options(e, b, a).map((o) => (o.k === "wagon" ? `${o.w}${o.toit ? "^" : ""}` : o.k));
/** What must always be true. */
function sain(e: Etat, butins: number) {
  const R = MODES_H[e.mode]; if (R.surprise || R.coop) { const l = [...e.gars.flatMap((g) => g.sac), ...e.train.flatMap((w) => w.sol.flat())]; expect(new Set(l.map((x) => x.id)).size).toBe(l.length); for (const p of e.joueurs) { const c = [...p.pioche, ...p.main, ...(p.tient ? [p.tient] : []), ...e.pile.filter((x) => p.gars.includes(x.b))]; expect(c.filter((x) => x.a !== "balle" && !(ATOUTS as readonly string[]).includes(x.a)).length).toBe(p.gars.length > 1 ? 11 : 10); } for (const g of e.gars) expect(g.w >= 0 && g.w < e.train.length).toBe(true); for (const g of e.gardes) expect(g.w >= 0 && g.w < e.train.length).toBe(true); return; }
  const gars = e.gars.flatMap((g) => g.sac), sol = e.train.flatMap((w) => w.sol.flat()); expect(new Set([...gars, ...sol].map((x) => x.id)).size).toBe(gars.length + sol.length); expect(gars.length + sol.length).toBe(butins + e.mallettes - 1);
  const cartes = [...e.joueurs.flatMap((p) => [...p.pioche, ...p.main, ...(p.tient ? [p.tient] : [])]), ...e.pile]; expect(cartes.filter((c) => c.a !== "balle").length).toBe(e.joueurs.length * (e.joueurs[0].gars.length > 1 ? 11 : 10));
  const balles = cartes.filter((c) => "de" in c); expect(balles.filter((c) => "de" in c && c.de < 0).length).toBe(NEUTRES - e.neutres); expect(balles.length).toBe(e.gars.reduce((a, g) => a + g.recu, 0)); e.gars.forEach((g, b) => { expect(g.tirs).toBeLessThanOrEqual(BALLES), expect(balles.filter((c) => "de" in c && c.de === b).length).toBe(g.tirs); expect(g.w >= 0 && g.w <= queue(e)).toBe(true); });
  if (e.etape !== "cible") expect(e.gars.some((g) => !g.toit && g.w === e.marshal && e.n + e.i > 0)).toBe(false);
}
/** A whole game. */
function partie(mode: ModeH, joueurs: BanditId[][], graine: number, betes = false): { e: Etat; f: Evt[]; coups: number } {
  const e = nouvelle({ mode, joueurs, graine }), h = des(graine + 77), f: Evt[] = []; let coups = 0; const butins = e.gars.length + e.train.reduce((a, w) => a + w.sol[0].length, 0);
  while (e.etape !== "fin") {
    if (++coups > 2500) throw new Error(`bloqué : ${e.etape}`); let r: Evt[];
    if (e.attend.length) { const j = e.attend[Math.floor(h() * e.attend.length)]; if (betes) { r = []; for (let k = 0; k < 400 && !r.length; k++) { const x = h(), i = Math.floor(h() * 12) - 1; r = joue(e, j, x < 0.15 ? { a: "pioche" } : x < 0.2 ? { a: "passe" } : x < 0.45 ? { a: "choix", i } : x < 0.55 ? { a: "garde", i } : x < 0.65 ? { a: "place", i } : { a: "carte", i, cache: h() < 0.5 }); } expect(r.length, `personne ne peut rien : ${e.etape}`).toBeGreaterThan(0); } else { const a = robot(e, j, h)!; r = joue(e, j, a); expect(r.length, `${e.etape} ${JSON.stringify(a)}`).toBeGreaterThan(0); } }
    else r = joue(e, -1, { a: "suite" }), expect(r.length, e.etape).toBeGreaterThan(0);
    f.push(...r); if (coups % 23 === 0) sain(e, butins);
  } sain(e, butins); return { e, f, coups };
}
const gang = (n: number, g = 0) => Array.from({ length: n }, (_, i) => [LISTE_B[(i + g) % LISTE_B.length]] as BanditId[]);

test("le contenu : dix-huit bourses, six wagons, dix-sept cartes manche, les bons tours", () => {
  expect(BOURSES.length).toBe(18), expect(BOURSES.reduce((a, b) => a + b, 0)).toBe(6000), expect(WAGONS.map((w) => [w.bourses, w.bijoux])).toEqual([[1, 0], [1, 1], [0, 3], [3, 0], [4, 1], [3, 1]]);
  expect([MANCHES.petites.length, MANCHES.grandes.length, MANCHES.gares.length]).toEqual([7, 7, 3]); expect(MANCHES.petites.map((m) => m.tours.length)).toEqual([4, 4, 4, 4, 5, 3, 5]); expect(MANCHES.gares.every((m) => m.tours.join() === "plein,plein,tunnel,plein")).toBe(true); expect(Object.keys(BANDITS).length).toBe(7);
});
test("la mise en place : un wagon par joueur, une bourse de 250 chacun, un sur deux dans la queue", () => {
  for (let n = 3; n <= 6; n++) for (let g = 0; g < 20; g++) { const e = nouvelle({ mode: "classique", joueurs: gang(n, g), graine: g * 31 + n }); expect(e.train.length).toBe(n + 1); expect(e.gars.map((x) => x.sac.map((y) => y.v))).toEqual(Array(n).fill([250])); const l = e.gars.map((_, k) => e.gars[(e.premier + k) % n].w); expect(l).toEqual(l.map((_, k) => n - (k % 2))); expect(e.manches.length).toBe(5), expect(laManche(e.manches[4]).gare).toBe(true); expect(e.manches.slice(0, 4).every((m) => m[0] === (n > 4 ? "g" : "p"))).toBe(true); expect(e.joueurs.every((p) => p.pioche.length === 10)).toBe(true); }
  const s = equipes(des(4)); for (const l of s) expect(A_PART.includes(l[0]) && !A_PART.includes(l[1])).toBe(true); const e = nouvelle({ mode: "classique", joueurs: s.slice(0, 2), graine: 3 }); expect(e.train.length).toBe(4), expect(e.joueurs.every((p) => p.pioche.length === 11 && p.pioche.filter((c) => c.a === "marshal").length === 1)).toBe(true); expect(nouvelle({ mode: "duel", joueurs: gang(2), graine: 1 }).train.length).toBe(4);
});
test("les déplacements : un wagon dedans, trois sur le toit, jamais hors du train", () => {
  const e = train(["tireur", "voltige"], [[4, false], [2, true]]); expect(wagons(e, 0, "va")).toEqual(["3"]), expect(wagons(e, 1, "va")).toEqual(["0^", "1^", "3^", "4^"]); expect(wagons(e, 0, "etage")).toEqual(["4^"]), expect(wagons(e, 1, "etage")).toEqual(["2", "1", "3"]);
  (e.gars[0].w = 1), (e.gars[0].toit = true); expect(wagons(e, 0, "va")).toEqual(["0^", "2^", "3^", "4^"]); expect(wagons(e, 0, "etage")).toEqual(["1"]); const f = agit(e, [[1, "etage"]], [2]); expect(ou(e, 1)).toEqual([3, false]), expect(f.some((x) => x.k === "etage")).toBe(true);
});
test("les tirs : wagon voisin dedans, premier en vue sur le toit, à travers le toit pour le Corbeau", () => {
  const e = train(["tireur", "cogneur", "corbeau", "docteur"], [[2, false], [3, false], [2, true], [0, true]]); expect(cibles(e, 0)).toEqual([1]); expect(cibles(e, 1)).toEqual([0]); expect(cibles(e, 2)).toEqual([0, 3]); (e.gars[1].toit = true), (e.gars[1].w = 1); expect(cibles(e, 3)).toEqual([1]), expect(cibles(e, 2)).toEqual([0, 1]), expect(cibles(e, 0)).toEqual([]);
  // Nobody at the same place, and two cars away is too far inside.
  e.gars.forEach((g) => ((g.w = 2), (g.toit = false))); expect(cibles(e, 0)).toEqual([]), (e.gars[1].w = 4), expect(cibles(e, 0)).toEqual([]);
});
test("une balle va dans les cartes de l’autre ; un barillet vide ne fait rien ; le Tireur repousse", () => {
  const e = train(["cogneur", "docteur", "tireur"], [[2, false], [3, false], [0, true]]); agit(e, [[0, "tir"]]); expect([e.gars[0].tirs, e.gars[1].recu, e.joueurs[1].pioche[0]]).toEqual([1, 1, { a: "balle", de: 0 }]); expect(ou(e, 1)).toEqual([3, false]); e.gars[0].tirs = 6; const f = agit(e, [[0, "tir"]]); expect(f.find((x) => x.k === "rate")).toMatchObject({ r: "vide" }), expect(e.gars[1].recu).toBe(1);
  const t = train(["tireur", "docteur"], [[2, false], [3, false]]); agit(t, [[0, "tir"]]), expect(ou(t, 1)).toEqual([4, false]); t.gars[0].w = 3; agit(t, [[0, "tir"]]), expect(ou(t, 1)).toEqual([4, false]); expect(t.gars[0].tirs).toBe(2);
  // Pushed into the marshal's car: his bullet too, and up on the roof.
  const m = train(["tireur", "docteur"], [[3, false], [2, false]], 1); agit(m, [[0, "tir"]]); expect(ou(m, 1)).toEqual([1, true]), expect(m.gars[1].recu).toBe(2);
});
test("la Dame : la dernière qu’on vise, mais elle cache quand même les autres", () => {
  const e = train(["docteur", "dame", "cogneur", "tireur"], [[2, false], [1, false], [3, false], [0, true]]); expect(cibles(e, 0)).toEqual([2]); e.gars[2].w = 4; expect(cibles(e, 0)).toEqual([1]); e.gars.forEach((g) => ((g.w = 2), (g.toit = true))); expect(frappes(e, 0).sort()).toEqual([2, 3]); (e.gars[2].w = 0), (e.gars[3].w = 0); expect(frappes(e, 0)).toEqual([1]);
  (e.gars[1].w = 1), expect(cibles(e, 0)).toEqual([1]);
});
test("le poing : un butin tombe, l’autre recule, et le Cogneur peut garder une bourse", () => {
  const e = train(["docteur", "tireur", "cogneur"], [[2, false], [2, false], [4, true]]); agit(e, [[0, "poing"]], [1]); expect(ou(e, 1)).toEqual([3, false]), expect(e.train[2].sol[0].map((x) => x.v)).toEqual([250]), expect(e.gars[1].sac).toEqual([]);
  // At the end of the train there is only one way.
  (e.gars[1].w = 4), (e.gars[1].toit = true), (e.gars[1].sac = [{ id: 90, k: "bijou", v: 500 }, { id: 91, k: "bourse", v: 400 }]); agit(e, [[2, "poing"]], [1, 0]); expect(ou(e, 1)).toEqual([3, true]), expect(e.gars[2].sac.map((x) => x.v)).toEqual([250, 400]), expect(e.train[4].sol[1]).toEqual([]); e.gars[1].w = 4; agit(e, [[2, "poing"]]); expect(e.train[4].sol[1].map((x) => x.k)).toEqual(["bijou"]); e.gars[1].w = 4; const f = agit(e, [[2, "poing"]]); expect(f.find((x) => x.k === "poing")).toMatchObject({ butin: null, w: 3 });
});
test("le braquage : à sa place seulement, et les bourses se ressemblent toutes", () => {
  const e = train(["docteur", "tireur"], [[2, false], [2, true]]); e.train[2].sol[0].push({ id: 90, k: "bourse", v: 300 }, { id: 91, k: "bourse", v: 500 }, { id: 92, k: "bijou", v: 500 }); const o = options(e, 0, "vole"); expect(o).toEqual([{ k: "butin", id: 90, t: "bourse", v: undefined, n: 2 }, { k: "butin", id: 92, t: "bijou", v: 500, n: 1 }]); expect(agit(e, [[1, "vole"]]).find((x) => x.k === "rate")).toMatchObject({ r: "rien" });
  agit(e, [[0, "vole"]], [0]), expect(e.gars[0].sac.map((x) => x.v)).toEqual([250, 300]), expect(e.joueurs[0].sait).toContain(90), expect(e.joueurs[1].sait).not.toContain(90);
});
test("le marshal : il tire et l’on monte ; sans assez de balles, personne n’en prend", () => {
  const e = train(["docteur", "tireur", "dame"], [[1, false], [1, false], [2, false]]); agit(e, [[2, "marshal"]]); expect(e.marshal).toBe(1), expect([ou(e, 0), ou(e, 1)]).toEqual([[1, true], [1, true]]), expect(e.neutres).toBe(11), expect(e.joueurs[0].pioche[0]).toEqual({ a: "balle", de: -1 }); agit(e, [[0, "etage"]]); expect(ou(e, 0)).toEqual([1, true]), expect(e.gars[0].recu).toBe(2); agit(e, [[2, "va"]], [0]); expect(ou(e, 2)).toEqual([1, true]);
  const f = train(["docteur", "tireur"], [[1, false], [1, false]]); f.neutres = 1; agit(f, [[0, "marshal"]]); expect([f.neutres, f.gars[0].recu, f.gars[1].recu, f.gars[0].toit]).toEqual([1, 0, 0, true]);
});
test("un plan qui tombe à l’eau reste à l’eau, et les cartes se jouent dans l’ordre", () => {
  const e = train(["docteur", "cogneur"], [[2, false], [2, false]]); const f = agit(e, [[1, "va"], [0, "poing"], [0, "va"]], [0, 1]); expect(f.filter((x) => ["va", "rate"].includes(x.k)).map((x) => x.k)).toEqual(["va", "rate", "va"]), expect(ou(e, 0)).toEqual([3, false]), expect(e.gars[0].stats.rate).toBe(1);
});
test("les événements de fin de manche", () => {
  const fin = (id: string, e: Etat) => { (e.manches[0] = id), (e.pile = []), (e.i = 0), (e.etape = "action"); return joue(e, -1, { a: "suite" }); };
  let e = train(["docteur", "tireur", "dame"], [[1, true], [2, false], [4, true]], 1); fin("p1", e); expect([e.gars[0].recu, e.marshal, e.gars[1].toit, e.gars[1].recu, e.gars[2].recu]).toEqual([1, 2, true, 1, 0]); e = train(["docteur", "tireur"], [[1, true], [2, false]], 4); fin("p1", e), expect(e.marshal).toBe(4);
  e = train(["docteur", "tireur", "dame"], [[1, true], [2, false], [0, true]]); fin("p2", e), expect([0, 1, 2].map((b) => ou(e, b))).toEqual([[4, true], [2, false], [4, true]]); e = train(["docteur", "tireur", "dame"], [[1, true], [2, false], [0, true]]); fin("p3", e), expect([0, 1, 2].map((b) => ou(e, b))).toEqual([[0, true], [2, false], [0, true]]);
  e = train(["docteur"], [[1, true]], 3); fin("p4", e), expect(e.train[3].sol[0].map((x) => x.v)).toEqual([1000]); e = train(["docteur", "tireur"], [[1, true], [2, false]]); fin("p5", e), expect([e.gars[0].recu, e.gars[1].recu]).toEqual([0, 1]);
  e = train(["docteur", "tireur", "dame"], [[1, false], [2, false], [2, false]]); for (const w of [1, 2]) e.train[w].sol[0].push({ id: 80 + w, k: "bourse", v: 300 }); fin("s1", e), expect(e.gars.map((g) => g.sac.length)).toEqual([2, 1, 1]);
  e = train(["docteur", "tireur"], [[1, true], [2, true]], 1); e.gars[0].sac.push({ id: 80, k: "bourse", v: 300 }); fin("s2", e), expect(e.gars.map((g) => g.sac.map((x) => x.v))).toEqual([[300], [250]]), expect(e.train[1].sol[1].map((x) => x.v)).toEqual([250]); e = train(["docteur", "tireur", "dame"], [[0, true], [0, true], [1, false]]); fin("s3", e), expect(e.gars.map((g) => g.plus)).toEqual([250, 250, 0]);
});
test("les tours : tunnel, pleine vapeur, aiguillage, et chacun son tour d’être le premier", () => {
  const pose = (id: string, n: number) => { const e = nouvelle({ mode: "classique", joueurs: [["docteur"], ["tireur"], ["dame"], ["cogneur"]].slice(0, n) as BanditId[][], graine: 9 }); (e.manches[0] = id), (e.premier = 1); joue(e, -1, { a: "suite" }); const l: [number, boolean][] = []; while (e.etape === "plan") { const j = qui(e); expect(joue(e, (j + 1) % n, { a: "pioche" })).toEqual([]); const r = joue(e, j, { a: "carte", i: 0 }), c = r.find((x) => x.k === "pose"); if (c?.k === "pose") l.push([c.j, c.cache]); else break; } return { l, e }; };
  expect(pose("p1", 3).l.map((x) => x[0])).toEqual([1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 0, 2]), expect(pose("p1", 3).l.map((x) => x[1])).toEqual([0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0].map(Boolean)); expect(pose("p6", 3).l.map((x) => x[0])).toEqual([1, 2, 0, 1, 1, 2, 2, 0, 0, 1, 2, 0]);
  const { e } = pose("p3", 4); expect(e.etape).toBe("action"), expect(e.joueurs[0].main).toEqual([]); while (e.etape !== "manche") e.attend.length ? joue(e, e.attend[0], { a: "choix", i: 0 }) : joue(e, -1, { a: "suite" }); expect([e.n, e.premier]).toEqual([1, 2]);
});
test("six cartes en main, sept pour le Docteur, trois de plus si l’on pioche, et une balle ne se joue pas", () => {
  const e = nouvelle({ mode: "classique", joueurs: [["docteur"], ["fantome"], ["dame"]], graine: 12 }); (e.manches[0] = "p3"), (e.premier = 0), e.joueurs[0].pioche.push({ a: "balle", de: -1 }); joue(e, -1, { a: "suite" }); expect(e.joueurs.map((p) => p.main.length)).toEqual([7, 6, 6]); joue(e, 0, { a: "pioche" }), expect(e.joueurs[0].main.length).toBe(10); e.joueurs[0].main[0] = { a: "balle", de: -1 };
  // The ghost hides at the first turn only, and not if they have drawn.
  expect([cachable(e, 1), cachable(e, 2)]).toEqual([true, false]); expect(joue(e, 1, { a: "carte", i: 0, cache: true })[0]).toMatchObject({ k: "pose", cache: true }); expect(joue(e, 2, { a: "carte", i: 0, cache: true })[0]).toMatchObject({ cache: false }); expect(joue(e, 0, { a: "carte", i: 0 })).toEqual([]); (e.joueurs[0].main = [{ a: "balle", de: -1 }]), (e.joueurs[0].pioche = []); expect([peutPiocher(e, 0), peutPasser(e, 0)]).toEqual([false, true]); expect(joue(e, 0, { a: "passe" }).length).toBeGreaterThan(0); expect(cachable(e, 1)).toBe(false);
});
test("à deux : on place ses deux bandits, on garde une carte, et un tir couvre l’autre", () => {
  const e = nouvelle({ mode: "classique", joueurs: [["dame", "tireur"], ["docteur", "corbeau"]], graine: 21 }); expect(e.etape).toBe("place"); joue(e, 1, { a: "place", i: 1 }), expect(joue(e, 1, { a: "place", i: 0 })).toEqual([]); joue(e, 0, { a: "place", i: 0 }); expect(e.gars.map((g) => g.w)).toEqual([3, 2, 2, 3]); expect(e.etape).toBe("garde");
  const i = e.joueurs[0].pioche.findIndex((c) => c.a === "tir"), t = e.joueurs[0].pioche[i]; joue(e, 0, { a: "garde", i }), joue(e, 1, { a: "garde", i: -1 }); (e.manches[0] = "p3"), (e.premier = 0); joue(e, -1, { a: "suite" }); expect(e.joueurs.map((p) => p.main.length)).toEqual([7, 7]), expect(e.joueurs[0].main[0]).toEqual(t); const b = (t as { b: number }).b;
  (e.joueurs[0].main = [t, { a: "marshal", b: 1 - b }, { a: "vole", b }, { a: "vole", b: 1 - b }]); joue(e, 0, { a: "carte", i: 0 }); expect([qui(e), e.couvre]).toEqual([0, b]); expect(joue(e, 0, { a: "carte", i: 0 })).toEqual([]), expect(joue(e, 0, { a: "carte", i: 1 })).toEqual([]), expect(joue(e, 0, { a: "pioche" })).toEqual([]); expect(joue(e, 0, { a: "carte", i: 2 })[0]).toMatchObject({ couvre: true }); expect(qui(e)).toBe(1);
});
test("le compte : l’as de la gâchette, ses égalités, les balles sur son propre camp, et le moins troué des plus riches", () => {
  const e = train(["docteur", "tireur", "dame"], [[1, false], [2, false], [3, false]]); (e.gars[0].tirs = e.gars[1].tirs = 2), (e.gars[0].recu = 3), (e.gars[1].recu = 1); let s = compte(e); expect(s.map((x) => [x.total, x.gagne])).toEqual([[1250, false], [1250, true], [250, false]]); e.gars[2].sac.push({ id: 80, k: "mallette", v: 1000 }, { id: 81, k: "bijou", v: 500 }); s = compte(e); expect(s[2]).toMatchObject({ mallettes: 1000, bijoux: 500, sacs: 250, total: 1750, gagne: true }); e.gars.forEach((g) => (g.tirs = 0)); expect(compte(e).every((x) => !x.prime)).toBe(true);
  const d = nouvelle({ mode: "classique", joueurs: [["dame", "tireur"], ["docteur", "corbeau"]], graine: 2 }); (d.gars[0].tirs = 3), (d.gars[2].tirs = 2), d.joueurs[0].pioche.push({ a: "balle", de: 0 }, { a: "balle", de: 0 }); expect(compte(d).map((x) => x.prime)).toEqual([0, 1000]);
});
test("la même graine donne le même train, et une partie rechargée continue pareil", () => {
  const a = nouvelle({ mode: "classique", joueurs: gang(4), graine: 99 }), b = nouvelle({ mode: "classique", joueurs: gang(4), graine: 99 }); expect(a).toEqual(b); joue(a, -1, { a: "suite" }); const c: Etat = JSON.parse(JSON.stringify(b)); joue(c, -1, { a: "suite" }), expect(c).toEqual(a);
});
test("des parties entières : trois à six joueurs, les deux variantes à deux, au hasard et en réfléchissant", () => {
  test.setTimeout(120_000); let ev = new Set<string>(), rates = new Set<string>(), gagne = 0;
  for (let g = 0; g < 126; g++) { const n = 3 + (g % 4), l: [ModeH, BanditId[][]] = g % 7 === 0 ? ["classique", equipes(des(g + 1)).slice(0, 2)] : g % 7 === 1 ? ["duel", gang(2, g)] : g % 7 === 2 ? ["express", gang(n, g)] : ["classique", gang(n, g)], { e, f } = partie(l[0], l[1], g * 977 + 3, g % 9 !== 0); f.forEach((x) => (x.k === "evenement" && ev.add(x.id), x.k === "rate" && rates.add(x.r))); expect(f.filter((x) => x.k === "bilan").length).toBe(MODES_H[l[0]].manches); expect(e.scores!.some((s) => s.gagne)).toBe(true); gagne += Math.max(...e.scores!.map((s) => s.total)); }
  expect(ev.size).toBe(8), expect([...rates].sort()).toEqual(["personne", "rien", "vide"].filter((x) => rates.has(x))), expect(rates.has("rien") && rates.has("personne")).toBe(true); expect(gagne / 126).toBeGreaterThan(900);
});

// --- Ours: chaos, two gangs, the big job, the last three trains -------------------------------------------------------------------
/** The same little train, in another way of playing. */
const autre = (mode: ModeH, l: BanditId[], ou: [number, boolean][], marshal = 0, camps?: number[]): Etat => { const e = nouvelle({ mode, joueurs: l.map((h) => [h]), graine: 5, camps }); while (e.train.length < 5) e.train.push({ id: 0, sol: [[], []] }); e.train.length = 5; e.train.forEach((w) => (w.sol = [[], []])); (e.marshal = marshal), (e.gardes = []), e.gars.forEach((g, i) => ([g.w, g.toit] = ou[i])); return e; };
/** That event, just before the first card. */
const frappe = (e: Etat, id: EvenementId): Evt[] => { (e.pile = [{ b: 0, a: "marshal", cache: false }]), (e.i = 0), (e.etape = "action"), (e.attend = []), (e.surprise = { id, i: 0 }); return joue(e, -1, { a: "suite" }); };
const lieux = (e: Etat) => e.gars.map((g) => `${g.w}${g.toit ? "^" : ""}`);
test("le classique ne connaît ni garde, ni imprévu, ni carte spéciale", () => {
  for (const m of ["classique", "express", "duel"] as ModeH[]) for (let g = 0; g < 8; g++) { const { e, f } = partie(m, gang(m === "duel" ? 2 : 4, g), g * 13 + 1); expect([e.gardes.length, e.but, e.camps, e.contrats.length, e.vues.length]).toEqual([0, null, null, 0, 0]); expect(f.some((x) => (x.k === "evenement" && (SURPRISES as readonly string[]).includes(x.id)) || (x.k === "pose" && (ATOUTS as readonly string[]).includes(x.a)))).toBe(false); }
});
test("les onze imprévus font ce qui est écrit", () => {
  const T: [number, boolean][] = [[2, true], [4, false], [4, true]], H: BanditId[] = ["docteur", "tireur", "dame"]; let e = autre("chaos", H, T); frappe(e, "sable"), expect(lieux(e)).toEqual(["3^", "4", "4^"]); e = autre("chaos", H, T); frappe(e, "pont"), expect(e.gars.map((g) => g.sac.length)).toEqual([0, 1, 0]); e = autre("chaos", H, T, 2); frappe(e, "canyon"), expect(lieux(e)).toEqual(["2^", "4", "4"]), expect(e.gars.map((g) => g.recu)).toEqual([1, 0, 0]);
  e = autre("chaos", H, T); frappe(e, "cheval"), expect(lieux(e)).toEqual(["2^", "1^", "1^"]); e = autre("chaos", H, T); e.train[4].sol = [[{ id: 90, k: "bourse", v: 300 }, { id: 91, k: "mallette", v: 1000 }], [{ id: 92, k: "bijou", v: 500 }]]; frappe(e, "gang"), expect(e.train[4].sol.flat().map((x) => x.id)).toEqual([91]), expect(e.gars.map((g) => g.recu)).toEqual([0, 1, 1]);
  e = autre("chaos", H, T); frappe(e, "gare"), expect(e.train.map((w) => w.sol[0].length)).toEqual([0, 1, 1, 1, 1]); e = autre("chaos", H, [[2, true], [2, true], [4, true]]); frappe(e, "orage"), expect(e.gars.map((g) => g.recu)).toEqual([1, 1, 0]); e = autre("chaos", H, [[2, false], [2, false], [4, true]]); frappe(e, "embuscade"), expect(e.gars.map((g) => g.recu)).toEqual([0, 0, 1]);
  // The dark is for the next round; the fire goes on until the end of it.
  e = autre("chaos", H, T); e.manches[1] = "p3"; frappe(e, "mine"), expect(tours(e)).toEqual(laManche(e.manches[0]).tours); e.n = 1; expect(tours(e)).toEqual(["tunnel", "tunnel", "tunnel", "tunnel"]);
  e = autre("chaos", H, [[1, false], [2, false], [3, false]]); frappe(e, "feu"); expect(e.feu).toBeGreaterThan(0); e.feu = 2; e.gars[1].toit = false; const f = agit(e, [[0, "va"]], [1]); expect(lieux(e)[0]).toBe("2^"), expect(f.some((x) => x.k === "fuite")).toBe(true), expect(e.gars[0].recu).toBe(0);
  // The last car goes, with what lies in it; people and suitcases stay.
  e = autre("chaos", H, T, 3); e.train[4].sol[0] = [{ id: 90, k: "bourse", v: 300 }, { id: 91, k: "mallette", v: 1000 }]; frappe(e, "attelage"); expect(e.train.length).toBe(4), expect(lieux(e)).toEqual(["2^", "3^", "3^"]), expect(e.gars[1].recu).toBe(1), expect(e.train[3].sol[0].map((x) => x.id)).toEqual([91]);
  for (const x of SURPRISES) expect(EVENEMENTS[x].dit.length).toBeGreaterThan(10);
});
test("le chaos : une carte spéciale par manche, qui ne revient pas ; dynamite, lasso, poches", () => {
  let e = nouvelle({ mode: "chaos", joueurs: gang(3), graine: 8 }); joue(e, -1, { a: "suite" }); for (const p of e.joueurs) expect(p.main.filter((c) => (ATOUTS as readonly string[]).includes(c.a)).length).toBe(1); expect(e.surprise).not.toBe(null);
  e = autre("chaos", ["docteur", "tireur", "dame"], [[2, false], [3, false], [3, false]]); agit(e, [[0, "dynamite"]], [1]); expect(lieux(e)).toEqual(["2", "3^", "3^"]), expect(e.gars.map((g) => g.sac.length)).toEqual([1, 0, 0]), expect(e.train[3].sol[0].length).toBe(2);
  e = autre("chaos", ["docteur", "tireur", "dame"], [[1, true], [4, true], [3, false]]); expect(options(e, 0, "lasso")).toEqual([{ k: "cible", b: 1 }]); agit(e, [[0, "lasso"]]); expect(lieux(e)[1]).toBe("1^"); agit(e, [[0, "poche"]]); expect(e.gars.map((g) => g.sac.length)).toEqual([2, 0, 1]);
});
test("les équipes : on ne vise pas les siens, et c’est le magot de la bande qui compte", () => {
  const e = autre("equipes", ["docteur", "tireur", "corbeau", "cogneur"], [[2, false], [3, false], [3, false], [2, false]], 0, [0, 0, 1, 1]); expect(cibles(e, 0)).toEqual([2]), expect(frappes(e, 0)).toEqual([3]), expect(amis(e, 0, 1)).toBe(true); (e.gars[0].sac = [{ id: 90, k: "mallette", v: 1000 }]), (e.gars[2].sac = [{ id: 91, k: "bijou", v: 500 }]); expect(compte(e).map((s) => s.gagne)).toEqual([true, true, false, false]); (e.gars[3].tirs = 2), expect(compte(e).map((s) => s.gagne)).toEqual([false, false, true, true]);
});
test("le Grand Braquage : gardes, marshal qui recule, balles comptées, gagné ou perdu ensemble", () => {
  const n = nouvelle({ mode: "braquage", joueurs: gang(4), graine: 3 }); expect([n.gardes.length, n.mallettes, n.but!.somme, n.neutres]).toEqual([3, 3, ...BUTIN_COOP[2]]); expect(n.train.flatMap((w) => w.sol.flat()).filter((x) => x.k === "mallette").length).toBe(3);
  const e = autre("braquage", ["docteur", "tireur", "corbeau", "voltige"], [[2, false], [4, false], [3, true], [2, false]], 1); e.gardes = [{ w: 3, ko: 0 }]; expect(gardesVus(e, 0)).toEqual([0, -1]), expect(viseurs(e, 0)).toEqual([]), expect(gardesVus(e, 2)).toEqual([0]); agit(e, [[1, "tir"]]); expect(e.gardes[0].ko).toBe(2); agit(e, [[0, "tir"]]); expect([e.marshal, barillet(e, 0)]).toEqual([0, 5]);
  // A friend is thrown, not robbed.
  agit(e, [[0, "poing"]], [1]); expect(lieux(e)[3]).toBe("3"), expect(e.gars[3].sac.length).toBe(1);
  const g = autre("braquage", ["docteur", "dame", "cogneur", "fantome"], [[2, false], [2, false], [2, true], [2, true]], 4); g.gardes = [{ w: 3, ko: 0 }]; const b0 = g.neutres; agit(g, [[0, "va"]], [1]); expect([lieux(g)[0], g.gars[0].recu, g.neutres]).toEqual(["3^", 1, b0 - 1]); agit(g, [[1, "va"]], [1]); expect([lieux(g)[1], g.gars[1].recu]).toEqual(["3^", 0]); (g.gars[2].w = 3), agit(g, [[2, "etage"]]); expect([lieux(g)[2], g.gars[2].recu, g.gardes[0].ko]).toEqual(["3", 0, 1]); (g.gars[3].w = 4), agit(g, [[3, "etage"]]); expect([lieux(g)[3], g.gars[3].recu]).toEqual(["4^", 0]);
  // The last bullet ends it for everybody.
  (g.neutres = 1), (g.gardes[0].ko = 0), (g.gars[2].toit = true), (g.gars[0].toit = true); agit(g, [[0, "etage"], [0, "va"]]); joue(g, -1, { a: "suite" }); expect([g.etape, g.perdu, g.scores!.some((s) => s.gagne)]).toEqual(["fin", "balles", false]);
});
test("Dernier Train : trois trains, des gardes en plus, des balles comptées, un contrat secret chacun", () => {
  const { e, f } = partie("dernier", gang(3), 21); expect(f.filter((x) => x.k === "train").length).toBe(2), expect(f.filter((x) => x.k === "contrat").length).toBe(9), expect([e.voie, e.gardes.length]).toEqual([2, 2]); const a = nouvelle({ mode: "dernier", joueurs: gang(4), graine: 6 }); expect(barillet(a, 0)).toBe(3), expect(new Set(a.contrats).size).toBe(4), expect(a.contrats.every((c) => BUTS[c])).toBe(true);
  a.contrats[0] = "tete"; a.gars[0].w = 0; expect(tenu(a, 0)).toBe(true); a.contrats[0] = "propre"; expect(tenu(a, 0)).toBe(true); a.gars[0].recu++; expect(tenu(a, 0)).toBe(false); joue(a, -1, { a: "suite" }); const j = qui(a), m = a.joueurs[j].main.length; joue(a, j, { a: "pioche" }); expect(a.joueurs[j].main.length).toBe(m + 2);
});
test("des parties entières dans les quatre modes en plus : rien ne se bloque, rien ne se perd en route", () => {
  test.setTimeout(120_000); const vus = new Set<string>(), issues = new Set<string>(); for (let g = 0; g < 96; g++) { const m = (["chaos", "equipes", "braquage", "dernier"] as ModeH[])[g % 4], n = m === "equipes" ? 4 + 2 * (g % 3 ? 0 : 1) : 2 + (Math.floor(g / 4) % 5), { e, f } = partie(m, m === "chaos" && n === 2 ? equipes(des(g + 1)).slice(0, 2) : gang(n, g), g * 911 + 5, g % 3 === 0); for (const x of f) if (x.k === "evenement") vus.add(x.id); if (m === "braquage") issues.add(e.perdu || "ok"), expect(e.scores!.every((s) => s.gagne === !e.perdu)).toBe(true); if (e.perdu === "") expect(m !== "braquage" || magot(e) >= e.but!.somme).toBe(true); }
  expect(SURPRISES.filter((x) => !vus.has(x))).toEqual([]), expect(issues.size).toBeGreaterThan(1);
});
test("une partie rangée avant ces modes se rouvre", () => { const e = nouvelle({ mode: "classique", joueurs: gang(3), graine: 4 }), v = JSON.parse(JSON.stringify(e)); for (const k of ["gardes", "feu", "feuN", "mine", "surprise", "vues", "camps", "but", "perdu", "voie", "contrats", "depuis"]) delete v[k]; expect(complete(v)).toEqual(e); });
