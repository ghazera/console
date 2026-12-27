// The telephones of the court: three words to slip in, a big red button, or six suspects.
import type { Main } from "./mallette";
import type { Vue } from "./vues";

export function plaidoirie(k: Main, v: Extract<Vue, { t: "proces" }>) {
  const { el } = k;
  if (v.role === "accuse") {
    const b = v.mots.map((m, i) => el("button", { class: "secret-mot", onclick: () => (k.vibre(25), k.dis({ r: "case", i })) }, m)), fin = el("button", { class: "gros vert", onclick: () => k.dis({ r: "ok" }) }, "J’ai fini"), pose = (p: boolean[]) => (b.forEach((x, i) => x.classList.toggle("oui", p[i])), fin.classList.toggle("cache", !p.every(Boolean)));
    pose(v.places);
    k.suivre((x) => x.t === "proces" && pose(x.places));
    return [el("h2", {}, "Défendez-vous, à voix haute"), el("p", { class: "aide" }, "Glissez ces mots. Touchez-les une fois dits."), el("div", { class: "a-glisser" }, ...b), fin];
  }
  if (v.role === "procureur") {
    const n = el("small", {}, ""), b = el("button", { class: "objection", onclick: () => (k.vibre([60, 40, 120]), k.dis({ r: "objecte" })) }, "Objection !"), pose = (r: number) => ((n.textContent = r ? `Encore ${r}` : "Plus d’objection. Écoutez bien."), ((b as HTMLButtonElement).disabled = !r));
    pose(v.n);
    k.suivre((x) => x.t === "proces" && pose(x.n));
    return [el("h2", {}, "3 mots bizarres vont passer"), b, n];
  }
  const pris = new Set<number>(), ok = el("button", { class: "gros rose", disabled: true, onclick: () => pris.size === 3 && k.dis({ r: "soupcon", l: [...pris] }) }, "J’accuse !") as HTMLButtonElement, l = v.mots.map((m, i) => el("button", { onclick: () => {
    if (pris.has(i)) pris.delete(i);
    else if (pris.size < 3) pris.add(i);
    l.forEach((x, q) => x.classList.toggle("pris", pris.has(q))), (ok.disabled = pris.size !== 3), k.vibre(15);
  } }, m));
  return [el("h2", {}, v.dit), el("div", { class: "choix deux six" }, ...l), ok];
}
