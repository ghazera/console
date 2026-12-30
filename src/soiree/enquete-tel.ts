// The manor in the hand: its own page, inside this one, under the head of whoever holds the telephone. It has no thread of its own.
import type { PontTel } from "./corbelune/pont";
import type { Dit } from "./corbelune/table";
import type { Main } from "./mallette";
import { tete } from "./tetes";

let entend: ((d: Dit) => void) | null = null;
/** From the wall, whatever is on the screen now. */
export const duManoir = (d: Dit) => entend?.(d);
export function enqueteTel(k: Main): (Node | null)[] {
  const pont: PontTel = {
    dis: (d) => (d.a === "la" ? k.dis({ r: "guette" }) : k.dis({ r: "manoir", d })), ecoute: (f) => (entend = f),
    tete: (g, id, c) => tete(g, id, c / 2, c * 0.54, c * 0.45, { t: 3.3, joie: 0.7 }),
    // Inside another page, a page does not know where the edges of the glass are.
    bords: () => { const s = getComputedStyle(document.getElementById("bords") ?? document.body); return [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]; },
  };
  (window as unknown as { pontTel?: PontTel }).pontTel = pont, k.fin(() => ((entend = null), delete (window as unknown as { pontTel?: PontTel }).pontTel));
  return [k.el("i", { id: "bords", "aria-hidden": "true" }), k.el("iframe", { src: "./m", title: "Le manoir de Corbelune" })];
}
