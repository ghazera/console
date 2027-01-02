import { expect, test } from "@playwright/test";
import { BUTS, evenement, LISTE_E, OBJETS, PHASES, PLANS, type ButId, type PlanId } from "../src/soiree/taule/choses";
import { LISTE_P, type PersoId } from "../src/soiree/taule/gens";
import { actesDe, agis, bloc, doitEtre, finale, manque, MITARD, nouvelle, pas, PLACES_SAC, punit, type Action, type Etat, type Evt } from "../src/soiree/taule/regles";
import { robot } from "../src/soiree/taule/robot";
import { chemin, LISTE_Z, POSTES, zoneEn } from "../src/soiree/taule/plan";

const des = (s: number) => () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff), partie = (n: number, graine = 5, plus: Partial<Parameters<typeof nouvelle>[0]> = {}) => nouvelle({ mode: "ensemble", joueurs: LISTE_P.slice(0, n), graine, ...plus });
/** So many seconds, and everything that happened. */
const passe = (e: Etat, s: number, fin?: (l: Evt[]) => boolean) => { const l: Evt[] = []; for (let t = 0; t < s && !e.fin; t += 0.1) { const x = pas(e, 0.1); l.push(...x); if (fin?.(x)) break; } return l; };
/** Nobody watching, nothing planned. */
const calme = (e: Etat) => ((e.gardes = []), (e.file = []), e), place = (e: Etat, p: number, z: (typeof LISTE_Z)[number]) => (([e.j[p].x, e.j[p].z] = POSTES[z][0]), (e.j[p].route = []));
/** What must always be true. */
function sain(e: Etat) {
  expect(e.alerte).toBeGreaterThanOrEqual(0); expect(e.alerte).toBeLessThanOrEqual(100); for (const J of e.j) { expect(Number.isFinite(J.x + J.z)).toBe(true); expect(J.en).toBeGreaterThanOrEqual(0); expect(J.en).toBeLessThanOrEqual(100); expect(J.sou).toBeGreaterThanOrEqual(0); expect(J.sou).toBeLessThanOrEqual(100); expect(J.sac.length).toBeLessThanOrEqual(PLACES_SAC); expect(J.tim).toBeGreaterThanOrEqual(0); expect(J.allies.includes(e.j.indexOf(J))).toBe(false); }
  for (const s of e.etapes) expect(s.mis.length).toBeLessThanOrEqual(s.besoin.length);
}
function joue(n: number, graine: number, plus: Partial<Parameters<typeof nouvelle>[0]> = {}) {
  const e = partie(n, graine, plus), h = des(graine + 1), l: Evt[] = []; for (let k = 0; k < 40000 && !e.fin; k++) { l.push(...pas(e, 0.1)); if (k % 5 === 0) for (let p = 0; p < n; p++) { const a = robot(e, p, h); if (a) l.push(...agis(e, p, a).l); } if (k % 400 === 0) sain(e), expect(() => JSON.stringify(e)).not.toThrow(); } return { e, l };
}

test("la prison : on peut aller partout, et chaque plan se tient", () => {
  for (const z of LISTE_Z) for (const q of POSTES[z]) expect(chemin(18, 12, q[0], q[1]).length || (q[0] === 18 && q[1] === 12), z).toBeTruthy();
  for (const id of Object.keys(PLANS) as PlanId[]) { const e = partie(4, 3, { plan: id }); expect(e.etapes.length).toBe(PLANS[id].etapes.length); expect(manque(e).every((o) => OBJETS[o])).toBe(true); }
  expect(LISTE_E.length).toBeGreaterThanOrEqual(40);
});
for (const n of [1, 2, 4, 8]) test(`la prison : des parties entières à ${n}, et elles finissent`, () => {
  const fins = [1, 2, 3, 4, 5].map((g) => joue(n, g * 31, { duree: "courte" })); for (const { e, l } of fins) { expect(e.fin, "une fin").not.toBeNull(); expect(e.fin!.points.length).toBe(n); expect([...e.fin!.rang].sort((a, b) => a - b)).toEqual(e.j.map((_, i) => i)); expect(l.filter((x) => x.k === "event").length).toBeGreaterThan(0); } expect(fins.some((x) => x.e.fin!.gagne)).toBe(true);
});
test("la prison : la même graine redonne la même partie, même reprise au milieu", () => {
  const a = joue(3, 77, { duree: "courte" }).e, b = joue(3, 77, { duree: "courte" }).e; expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  const e = partie(3, 9); passe(e, 50); const f = JSON.parse(JSON.stringify(e)) as Etat; passe(e, 50), passe(f, 50); expect(JSON.stringify(f)).toBe(JSON.stringify(e));
});
test("la prison : deux actions au même instant, chacune pour son compte", () => {
  const e = calme(partie(2)); expect(agis(e, 0, { t: "va", z: "cour" }).ok).toBe(true); expect(agis(e, 1, { t: "va", z: "cantine" }).ok).toBe(true); passe(e, 14); expect(zoneEn(e.j[0].x, e.j[0].z)).toBe("cour"); expect(zoneEn(e.j[1].x, e.j[1].z)).toBe("cantine");
  // the last thing on Tarif's table: the first one has it
  e.etal = ["cafe"]; for (const p of [0, 1]) place(e, p, "cour"), (e.j[p].tim = 9), (e.j[p].sac = []); expect(agis(e, 1, { t: "achete", o: "cafe" }).ok).toBe(true); expect(agis(e, 0, { t: "achete", o: "cafe" }).ok).toBe(false); expect(e.j[0].tim).toBe(9); expect(e.j[1].sac).toEqual(["cafe"]);
});
test("la prison : donner, fabriquer, cacher", () => {
  const e = calme(partie(2)); place(e, 0, "cour"), place(e, 1, "cantine"); e.j[0].sac = ["drap", "ficelle", "cafe"]; expect(agis(e, 0, { t: "donne", c: 1, i: 2 }).ok, "trop loin").toBe(false); place(e, 1, "cour"); expect(agis(e, 0, { t: "donne", c: 1, i: 2 }).ok).toBe(true); expect(e.j[1].sac).toEqual(["cafe"]); expect(e.j[0].sac).toEqual(["drap", "ficelle"]);
  expect(agis(e, 0, { t: "donne", c: 0, i: 0 }).ok, "à soi-même").toBe(false); expect(agis(e, 0, { t: "combine", i: 0, k: 0 }).ok).toBe(false); expect(agis(e, 0, { t: "combine", i: 0, k: 1 }).ok).toBe(true); expect(e.j[0].sac).toEqual(["corde"]);
  expect(agis(e, 0, { t: "cache", i: 0 }).ok).toBe(false); place(e, 0, bloc(0)); expect(agis(e, 0, { t: "cache", i: 0 }).ok).toBe(true); expect(e.j[0].cache).toEqual(["corde"]); expect(agis(e, 0, { t: "reprend", i: 0 }).ok).toBe(true); expect(e.j[0].sac).toEqual(["corde"]);
});
test("la prison : une capacité sert une fois par jour", () => {
  for (const h of LISTE_P) { const e = partie(2, 5, { joueurs: [h, h === "cousin" ? "armoire" : "cousin"] as PersoId[] }); (e.j[0].sac = ["cafe"]), (e.file = [{ id: LISTE_E.find((x) => evenement(x).ennui)!, j: 2, ph: 2, t: 5 }]); const a: Action = { t: "pouvoir", c: h === "bricole" ? 0 : 1 }; expect(agis(e, 0, a).ok, h).toBe(true); expect(agis(e, 0, a).ok, h).toBe(false); }
  const e = partie(2, 5, { joueurs: ["armoire", "cousin"] }); e.j[1].sou = 60; agis(e, 0, { t: "pouvoir", c: 1 }); expect(e.j[1].sou).toBe(20); expect(e.j[0].sou).toBe(16);
});
test("la prison : le mitard, et ce qu'on y fait", () => {
  const e = calme(partie(2)), l: Evt[] = []; e.j[0].sac = ["cuillere"]; punit(e, 0, l); expect(l.some((x) => x.k === "mitard")).toBe(true); expect(e.j[0].mitard).toBe(MITARD); expect(e.j[0].sac).toEqual([]);
  expect(agis(e, 0, { t: "va", z: "cour" }).ok).toBe(true); const jeu = e.j[0].jeu!; expect(jeu.pour).toBe("mitard"); expect(agis(e, 0, { t: "jeu", n: jeu.n, s: 1 }).ok, "trop vite pour être vrai").toBe(false); passe(e, 2); const av = e.j[0].mitard; expect(agis(e, 0, { t: "jeu", n: jeu.n, s: 1 }).ok).toBe(true); expect(e.j[0].mitard).toBeLessThan(av - 7);
  const r = passe(e, MITARD); expect(r.some((x) => x.k === "sort" && x.p === 0)).toBe(true); expect(e.j[0].mitard).toBeLessThanOrEqual(0); expect(agis(e, 0, { t: "va", z: "cour" }).ok).toBe(true);
});
test("la prison : le jour se lève, et tout le monde recommence", () => {
  const e = calme(partie(2)); e.j[0].pouvoir = false; (e.ph = PHASES.length - 1), (e.tph = PHASES[e.ph].d - 0.5); const l = passe(e, 2); expect(l.some((x) => x.k === "jour")).toBe(true); expect(e.jour).toBe(1); expect(e.ph).toBe(0); expect(e.j[0].pouvoir).toBe(true); expect(doitEtre(e, 0)).toBe("cour");
});
test("la prison : tous les événements passent sans casser la partie", () => {
  for (const id of LISTE_E) { const e = partie(4, 11); passe(e, 3); e.file = [{ id, j: 0, ph: e.ph, t: e.tph + 0.2 }]; const l: Evt[] = [], h = des(3); for (let k = 0; k < 900 && !e.fin; k++) { l.push(...pas(e, 0.1)); if (k % 5 === 0) for (let p = 0; p < 4; p++) { const a = robot(e, p, h); if (a) agis(e, p, a); } } expect(l.some((x) => x.k === "event" && x.id === id), id).toBe(true); sain(e); }
});
test("la prison : l'évasion réussit, ou rate", () => {
  const va = (bien: boolean) => { const e = partie(4, 21), l: Evt[] = []; e.etapes.forEach((s) => (s.fait = true)); finale(e, l); for (let k = 0; k < 2000 && !e.fin; k++) { for (const [p, J] of e.j.entries()) { if (J.jeu && J.jeu.d - J.jeu.t > 3) agis(e, p, { t: "jeu", n: J.jeu.n, s: bien ? 0.9 : 0 }); if (e.finale!.ph === "cour") agis(e, p, { t: "court", oui: !bien || e.finale!.phare === "noir" }); } l.push(...pas(e, 0.1)); } return { e, l }; };
  const a = va(true); expect(a.e.fin).toMatchObject({ gagne: true, pourquoi: "sortis" }); expect(a.e.fin!.libres.length).toBe(4); expect(a.l.some((x) => x.k === "chute")).toBe(false); const b = va(false); expect(b.e.fin).toMatchObject({ gagne: false, pourquoi: "pris", libres: [] });
});
test("la prison : trois descentes, ou plus de jours, et c'est perdu", () => {
  const e = partie(2); e.descentes = 2; e.alerte = 99; const l: Evt[] = []; punit(e, 0, l); expect(e.fin).toMatchObject({ gagne: false, pourquoi: "descentes" }); const f = calme(partie(2)); (f.jour = f.jours - 1), (f.ph = PHASES.length - 1), (f.tph = PHASES[f.ph].d - 0.3); passe(f, 2); expect(f.fin).toMatchObject({ gagne: false, pourquoi: "temps" });
});
test("la prison : un but secret se gagne et rapporte", () => {
  const vus = new Set<ButId>(); for (let g = 1; g < 9; g++) { const { e, l } = joue(4, g * 13, { duree: "courte" }); for (const x of l) if (x.k === "but") vus.add(x.id), expect(e.j[x.p].buts.find((b) => b.id === x.id)?.ok).toBe(true); e.fin!.buts.forEach((b) => b.forEach((i) => vus.add(i))), e.fin!.buts.forEach((b, p) => expect(e.fin!.points[p]).toBeGreaterThanOrEqual(b.reduce((a, i) => a + BUTS[i].pts, 0))); } expect(vus.size).toBeGreaterThan(2);
  const e = calme(partie(2)), l: Evt[] = []; e.j[0].buts = [{ id: "genereux" }, { id: "client" }], place(e, 0, "cour"), place(e, 1, "cour"), (e.j[0].tim = 40); for (let k = 0; k < 3; k++) (e.etal = ["cafe"]), (e.j[1].sac = []), l.push(...agis(e, 0, { t: "achete", o: "cafe" }).l, ...agis(e, 0, { t: "donne", c: 1, i: 0 }).l); expect(l.flatMap((x) => (x.k === "but" && x.p === 0 ? [x.id] : [])).sort()).toEqual(["client", "genereux"]);
});
test("la prison : la balance, les alliances et les refus", () => {
  const e = partie(4, 8, { mode: "balance", trahir: true }); expect(e.traitre).toBeGreaterThanOrEqual(0); const autre = (e.traitre + 1) % 4; expect(agis(e, autre, { t: "traitre", k: "alerte" }).ok).toBe(false); const a = e.alerte; expect(agis(e, e.traitre, { t: "traitre", k: "alerte" }).ok).toBe(true); expect(e.alerte).toBeGreaterThan(a); expect(agis(e, e.traitre, { t: "traitre", k: "alerte" }).ok, "une fois par jour").toBe(false);
  expect(agis(e, 0, { t: "allie", c: 1 }).ok).toBe(true); expect(e.j[0].allies).toEqual([]); expect(agis(e, 1, { t: "allie", c: 0 }).ok).toBe(true); expect(e.j[0].allies).toEqual([1]); expect(agis(e, 0, { t: "rompt", c: 1 }).ok).toBe(true); expect(e.j[1].allies).toEqual([]);
  for (const x of [null, {}, { t: "va", z: "lune" }, { t: "achete", o: "fusee" }, { t: "donne", c: 99, i: 0 }, { t: "donne", c: 1, i: -4 }, { t: "jeu", n: 1, s: NaN }, { t: "cache", i: 1e9 }, { t: "vote", c: 2 }, { t: "court", oui: true }]) expect(agis(e, 0, x as never).ok, JSON.stringify(x)).toBe(false); expect(partie(3).traitre).toBe(-1); expect(agis(partie(3), 0, { t: "denonce", c: 1 }).ok).toBe(false); expect(actesDe(e, 0, "cour").length).toBeGreaterThan(0);
});
