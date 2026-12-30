import { expect, test } from "@playwright/test";
import { BETES, GARDIENS } from "../src/soiree/oubliettes/betes";
import { CHAPITRES } from "../src/soiree/oubliettes/chapitres";
import { DEVINETTES } from "../src/soiree/oubliettes/devinettes";
import { HEROS, LISTE_H, type HerosId } from "../src/soiree/oubliettes/heros";
import { OBJETS } from "../src/soiree/oubliettes/objets";
import { attendus, cibles, joue, MODES_O, nouvelle, peutReposer, PV, type Action, type Etat, type Evt, type Face, type ModeO } from "../src/soiree/oubliettes/regles";
import { prochain } from "../src/soiree/oubliettes/robot";

/** The same dice every time. */
const des = (s: number) => () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff);
const F = { t: "F" } as Face, FF = { t: "F", d: true } as unknown as Face, R = { t: "R" } as Face;
/** A room with one beast in it, both prisoners ready. */
function duel(n = 2, s = "FFRS", deg = 2): Etat {
  const e = nouvelle({ mode: "classique", heros: LISTE_H.slice(0, n), graine: 7 }); (e.etape = "garde"), (e.ouvre = 0), (e.noeud = { k: "combat", l: [["rats"]] } as never), (e.apres = "porte");
  const f = () => e.gens.map(() => false); e.combat = { l: [{ b: "rats", s: [...s] as never, max: s.length, deg, dons: [], m: 0 }], tour: 1, boss: false, phase: 1, repos: -1, avant: -1, des: e.gens.map(() => null), pret: f(), fini: f(), pare: f(), fige: false, vise: -1, nul: null, butin: true };
  return e;
}
/** The dice have landed, and here is what they say. */
const pose = (e: Etat, l: Face[]) => { const c = e.combat!; (e.etape = "frappe"), l.forEach((f, q) => { (c.des[q] = { f, n: (f as { d?: boolean }).d ? 2 : 1 }), (c.pret[q] = true), (c.pare[q] = !!(f as { d?: boolean }).d); }); };

test.describe("Les Oubliettes : les règles", () => {
  test("le compte y est : salles, monstres, gardiens, objets, prisonniers", () => {
    expect(CHAPITRES.length).toBeGreaterThanOrEqual(60), expect(new Set(CHAPITRES.map((c) => c.id)).size).toBe(CHAPITRES.length); expect(BETES.length).toBeGreaterThanOrEqual(30), expect(GARDIENS.length).toBeGreaterThanOrEqual(8), expect(OBJETS.length).toBeGreaterThanOrEqual(50), expect(DEVINETTES.length).toBeGreaterThanOrEqual(12);
    expect(LISTE_H).toHaveLength(6); for (const h of LISTE_H) expect(HEROS[h].de).toHaveLength(6); expect(new Set(LISTE_H.map((h) => JSON.stringify(HEROS[h].de))).size).toBe(6);
    expect([1, 2, 3, 4].map(PV)).toEqual([18, 18, 14, 12]);
  });
  test("chaque descente est neuve : pas deux fois la même porte, jamais la même suite", () => {
    const vues = new Set<string>(); for (let g = 0; g < 120; g++) for (const mode of ["classique", "rapide", "cauchemar"] as ModeO[]) { const e = nouvelle({ mode, heros: ["forgeron", "voleur"] as HerosId[], graine: g * 97 + 3 }); expect(e.pile).toHaveLength(MODES_O[mode].n), expect(new Set(e.pile).size).toBe(e.pile.length), expect(GARDIENS.some((b) => b.id === e.gardien)).toBe(true); vues.add(e.pile.join()); }
    expect(vues.size).toBe(360);
    const e = nouvelle({ mode: "classique", heros: LISTE_H.slice(0, 2), graine: 5 }), f = nouvelle({ mode: "classique", heros: LISTE_H.slice(0, 2), graine: 5 }); expect(e).toEqual(f);
  });
  test("les dés : un simple retire un symbole, un double en retire deux et protège", () => {
    const e = duel(); pose(e, [FF, R]); expect(cibles(e, 0)).toEqual([0]); joue(e, 0, { a: "frappe", b: 0 }); expect(e.combat!.l[0].s.join("")).toBe("FRS"); joue(e, 0, { a: "frappe", b: 0 }); expect(e.combat!.l[0].s.join("")).toBe("RS"); expect(joue(e, 0, { a: "frappe", b: 0 })).toEqual([]);
    const pv = e.gens.map((p) => p.pv), l = joue(e, 1, { a: "frappe", b: 0 }); expect(l.some((x) => x.k === "riposte")).toBe(true); expect(e.gens.map((p) => p.pv)).toEqual([pv[0], pv[1] - 2]); expect(e.etape).toBe("garde");
    // One hits what is there, not what one would like.
    const x = duel(2, "SS"); pose(x, [F, R]); expect(cibles(x, 0)).toEqual([]); expect(joue(x, 0, { a: "frappe", b: 0 })).toEqual([]);
  });
  test("souffler : un seul à la fois, jamais tout seul, un point rendu, et rien ne vous touche", () => {
    const e = duel(3, "SSSSSSSS"); e.gens[0].pv = 5; joue(e, 0, { a: "repos" }); expect(peutReposer(e, 1)).toBe(false); expect(joue(e, 1, { a: "repos" })).toEqual([]); joue(e, 1, { a: "lance" }); expect(e.etape).toBe("garde"); const l = joue(e, 2, { a: "lance" }); expect(l.filter((x) => x.k === "des")).toHaveLength(1), expect((l.find((x) => x.k === "des") as Extract<Evt, { k: "des" }>).l.map((x) => x[0])).toEqual([1, 2]); expect(e.gens[0].pv).toBe(6);
    const s = duel(1); expect(peutReposer(s, 0)).toBe(false);
    const m = duel(); joue(m, 0, { a: "repos" }); expect(m.gens[0].pv).toBe(m.gens[0].max);
  });
  test("deux doigts sur le même bouton ne font qu’un geste", () => {
    const e = duel(); expect(joue(e, 0, { a: "lance" }).length).toBeGreaterThan(0), expect(joue(e, 0, { a: "lance" })).toEqual([]); expect(e.etape).toBe("garde"); expect(attendus(e)).toEqual([1]); expect(joue(e, 9, { a: "lance" })).toEqual([]); expect(joue(e, 1, { a: "ouvre" })).toEqual([]);
  });
  test("deux mains : prendre, échanger, donner, jeter, et ce qui se boit disparaît", () => {
    const e = nouvelle({ mode: "classique", heros: LISTE_H.slice(0, 2), graine: 3 }); (e.etape = "butin"), (e.apres = "porte"), (e.butin = ["epee", "soin", "dague"]); joue(e, 0, { a: "prend", o: 0 }), joue(e, 0, { a: "prend", o: 0 }); expect(joue(e, 0, { a: "prend", o: 0 })).toEqual([]); expect(e.gens[0].sac).toHaveLength(2);
    joue(e, 0, { a: "prend", o: 0, i: 0 }); expect(e.gens[0].sac.map((x) => x.o).sort()).toEqual(["dague", "soin"]); expect(e.etape).not.toBe("butin");
    e.gens[1].pv = 4; const i = e.gens[0].sac.findIndex((x) => x.o === "soin"); joue(e, 0, { a: "donne", i, sur: 1 }); expect(e.gens[1].sac.map((x) => x.o)).toEqual(["soin"]); joue(e, 1, { a: "objet", i: 0, sur: 1 }); expect(e.gens[1].pv).toBeGreaterThan(4), expect(e.gens[1].sac).toHaveLength(0); joue(e, 0, { a: "jette", i: 0 }); expect(e.gens[0].sac).toHaveLength(0);
  });
  test("un seul tombe, et c’est fini pour tous", () => {
    const e = duel(2, "SSSS", 3); e.gens[1].pv = 2; pose(e, [F, F]); const l = joue(e, 0, { a: "fini" }).concat(joue(e, 1, { a: "fini" })); void l; expect(e.issue).toBe("mort"), expect(e.gens[1].pv).toBe(0), expect(e.mort).toBe(1); expect(joue(e, 0, { a: "lance" })).toEqual([]);
  });
  for (const n of [1, 2, 3, 4]) test(`trois cents parties à ${n} : aucune ne se bloque, et l’on peut en sortir`, () => {
    test.setTimeout(90000); const h = des(n * 71 + 9); let libres = 0; const boss = new Set<string>(), salles = new Set<string>(), mode: ModeO[] = ["classique", "rapide", "cauchemar"];
    for (let k = 0; k < 300; k++) {
      const e = nouvelle({ mode: mode[k % 3], heros: [...LISTE_H].sort(() => h() - 0.5).slice(0, Math.max(2, n)), graine: k * 7919 + n }); let i = 0, refus = 0;
      while (!e.issue) { if (++i > 6000) throw new Error(`sans fin : ${e.etape}`); const [q, x] = prochain(e, h) as [number, Action], l = joue(e, q, x); if (l.length) refus = 0; else if (++refus > 30) throw new Error(`bloqué : ${e.etape} ${JSON.stringify(x)}`); for (const y of l) if (y.k === "salle") salles.add(y.id); else if (y.k === "gardien") boss.add(y.b); for (const p of e.gens) if (p.pv < 0 || p.pv > p.max || p.sac.length > 2) throw new Error("incohérent"); }
      // What is kept in the wall can be put down and taken up again.
      if (k === 0) expect(JSON.parse(JSON.stringify(e))).toEqual(e); if (e.issue === "libre") libres++;
    }
    expect(libres).toBeGreaterThan(75), expect(libres).toBeLessThan(230), expect(salles.size).toBe(CHAPITRES.length), expect(boss.size).toBe(GARDIENS.length);
  });
});
