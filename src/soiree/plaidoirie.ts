// The telephones of the court: three words to slip in, three to catch in flight, or six suspects.
import type { Main } from "./mallette";
import type { Vue } from "./vues";

export function plaidoirie(k: Main, v: Extract<Vue, { t: "proces" }>) {
  const { el } = k;
  /** What has been touched, before the wall has said so. */
  const cases = (l: HTMLElement[], pose: (p: boolean[]) => void) => {
    let p = [...v.places], quand = -9999, retard = 0;
    l.forEach((b, i) => b.addEventListener("click", () => ((quand = performance.now()), (p = p.map((x, q) => (q === i ? !x : x))), k.vibre(25), k.bip(p[i] ? 740 : 420, 0.08), k.dis({ r: "case", i }), pose(p))));
    const lit = (x: boolean[]) => {
      clearTimeout(retard);
      if (performance.now() - quand < 700) return void (retard = window.setTimeout(() => lit(x), 720));
      (p = [...x]), pose(p);
    };
    pose(p), k.fin(() => clearTimeout(retard));
    return lit;
  };
  if (v.role === "accuse") {
    const b = v.mots.map((m) => el("button", { class: "secret-mot" }, m)), fin = el("button", { class: "gros vert", onclick: () => k.dis({ r: "ok" }) }, "J’ai fini"), aide = el("p", { class: "aide" }), lit = cases(b, (p) => {
      const n = p.filter(Boolean).length;
      b.forEach((x, i) => (x.classList.toggle("oui", p[i]), x.setAttribute("aria-pressed", String(p[i]))));
      fin.classList.toggle("cache", n < 3), (aide.textContent = n === 3 ? "Tout est passé. Finissez votre phrase." : n ? `Encore ${3 - n}. Discrètement.` : "Glissez ces 3 mots dans votre baratin. Un mot dit ? Touchez-le.");
    });
    k.suivre((x) => x.t === "proces" && lit(x.places));
    return [el("h2", {}, "Défendez-vous à voix haute"), aide, el("div", { class: "a-glisser" }, ...b), fin];
  }
  if (v.role === "procureur") {
    const s = ["Mot 1", "Mot 2", "Mot 3"].map((m) => el("button", { class: "oreille" }, el("b", {}, m), el("small", {}, ""))), lit = cases(s, (p) => s.forEach((x, i) => (x.classList.toggle("oui", p[i]), x.setAttribute("aria-pressed", String(p[i])), (x.lastElementChild!.textContent = p[i] ? "entendu !" : "louche ?"))));
    const n = el("small", {}, ""), b = el("button", { class: "objection", onclick: () => (k.vibre([60, 40, 120]), k.dis({ r: "objecte" })) }, "Objection !"), pose = (r: number) => ((n.textContent = r ? `Une question piège, et ${r === 1 ? "c’est la dernière" : "il vous en reste 2"}` : "Plus d’objection. Écoutez bien."), ((b as HTMLButtonElement).disabled = !r));
    pose(v.n);
    k.suivre((x) => x.t === "proces" && (pose(x.n), lit(x.places)));
    return [el("h2", {}, "3 mots bizarres vont passer"), el("p", { class: "aide" }, "Dès que vous en entendez un, touchez une case. Retenez-le : il faudra les retrouver."), el("div", { class: "oreilles" }, ...s), b, n];
  }
  const pris = new Set<number>(), ok = el("button", { class: "gros rose", disabled: true, onclick: () => pris.size === 3 && k.dis({ r: "soupcon", l: [...pris] }) }, "") as HTMLButtonElement, dit = () => ((ok.disabled = pris.size !== 3), (ok.textContent = pris.size === 3 ? "J’accuse !" : `Encore ${3 - pris.size}`)), l = v.mots.map((m, i) => el("button", { onclick: () => {
    // A fourth one takes the place of the first.
    if (pris.has(i)) pris.delete(i);
    else pris.size === 3 && pris.delete([...pris][0]), pris.add(i);
    l.forEach((x, q) => (x.classList.toggle("pris", pris.has(q)), x.setAttribute("aria-pressed", String(pris.has(q))))), k.vibre(15), k.bip(620, 0.06), dit();
  } }, m));
  dit();
  return [el("h2", {}, v.dit), el("p", { class: "aide" }, "Touchez-en trois."), el("div", { class: "choix deux six" }, ...l), ok];
}
