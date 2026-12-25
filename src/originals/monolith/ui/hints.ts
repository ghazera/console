// The few things the game says by itself, at the moment they help, once per player.
import { item } from "../data/items";
import { NODES } from "../data/nodes";
import type { Part } from "../input";
import { count, glides } from "../sim/bag";
import { growthNear } from "../sim/nature";
import { held, isNight, type Hero, type World } from "../sim/state";
import { near } from "./text";

export interface Hint {
  id: string;
  text: [Part | null, string][];
  when: (w: World, h: Hero) => boolean;
  done: (w: World, h: Hero) => boolean;
}
const has = (h: Hero, id: Parameters<typeof count>[1]) => count(h.bag, id) > 0;
const armed = (h: Hero) => {
  const s = held(h);
  return !!(s && item(s.id).weapon);
};
const about = (w: World, h: Hero, tool: string, r: number) => {
  let yes = false;
  growthNear(w, h.x, h.z, r, (g) => NODES[g.kind].tool === tool && (yes = true));
  return yes;
};
const stalked = (w: World, h: Hero, d: number) => w.beasts.some((b) => b.foe === h.id && b.mood !== "dead" && near(b, h) < d);
const LIST: Hint[] = [
  { id: "move", text: [["move", "Marcher"], ["look", "Regarder"]], when: (_, h) => h.stats.metres < 4, done: (_, h) => h.stats.metres > 9 },
  { id: "run", text: [["sprint", "Courir"], ["jump", "Sauter"]], when: (_, h) => h.stats.metres > 9 && h.stats.metres < 60, done: (_, h) => h.running || h.stats.metres > 90 },
  { id: "pick", text: [[null, "Branches et cailloux se ramassent"]], when: (w, h) => !has(h, "axe") && !w.known.has("axe") && h.stats.metres > 25 && !has(h, "stone"), done: (_, h) => has(h, "wood") && has(h, "stone") },
  { id: "craft", text: [["bag", "Fabriquer une hache et un pic"]], when: (w, h) => !w.known.has("axe") && count(h.bag, "wood") >= 4 && count(h.bag, "stone") >= 3, done: (w) => w.known.has("axe") },
  { id: "belt", text: [["belt", "Changer d’objet"]], when: (w) => w.known.has("axe"), done: (_, h) => armed(h) },
  { id: "chop", text: [["light", "Abattre"]], when: (w, h) => held(h)?.id === "axe" && h.stats.felled < 1 && about(w, h, "chop", 4), done: (_, h) => h.stats.felled > 0 },
  { id: "build", text: [["bag", "Marteau en main : choisir un plan"]], when: (_, h) => !!held(h) && !!item(held(h)!.id).build && h.stats.built < 1, done: (_, h) => h.stats.built > 0 },
  { id: "house", text: [[null, "Le marteau construit. Un toit, des murs, un feu."]], when: (w, h) => h.stats.built < 1 && has(h, "hammer") && count(h.bag, "wood") >= 12 && !w.flags.power, done: (_, h) => !!held(h) && !!item(held(h)!.id).build },
  { id: "eat", text: [["belt", "Prendre des baies"], ["light", "Manger : plus de vie, plus de souffle"]], when: (_, h) => !h.meals.length && h.stats.metres > 120 && has(h, "berry"), done: (_, h) => h.meals.length > 0 },
  { id: "night", text: [[null, "La nuit tombe. Une torche tient les bêtes à distance."]], when: (w, h) => isNight(w) && w.day < 2 && !h.roof, done: (w, h) => h.roof || held(h)?.id === "torch" || !isNight(w) },
  { id: "fight", text: [["dodge", "Esquiver"], ["guard", "Se garder. Au dernier moment, ça renverse."]], when: (w, h) => stalked(w, h, 14) && h.stats.kills < 2, done: (w, h) => h.guarding || h.act?.kind === "roll" || !stalked(w, h, 25) },
  { id: "heavy", text: [["heavy", "Maintenir : coup puissant"]], when: (w, h) => armed(h) && h.stats.kills > 0 && stalked(w, h, 12), done: (_, h) => h.act?.kind === "heavy" },
  { id: "swim", text: [["jump", "Remonter"], ["guard", "Plonger"]], when: (_, h) => h.state === "swim", done: (_, h) => h.state !== "swim" },
  { id: "map", text: [["map", "Carte"], ["ping", "Montrer un lieu"]], when: (w, h) => w.sites.size > 1 && h.stats.metres > 260, done: (w) => w.pins.length > 0 },
  { id: "glide", text: [["jump", "En l’air, maintenir : planer"]], when: (w, h) => glides(h) && h.y - w.land.soil(h.x, h.z) > 4, done: (_, h) => h.state === "glide" },
  { id: "stag", text: [[null, "Il charge droit devant lui. Mettez un pilier entre vous."]], when: (w, h) => w.stag.engaged && near(w.stag, h) < 45 && w.stag.shell > 0, done: (w) => w.stag.mood === "stunned" },
  { id: "signs", text: [["map", "Vos signes sont dans le journal"]], when: (w, h) => w.story.plates.size > 1 && !h.reading && Object.keys(h.lexicon).length < 2, done: (_, h) => Object.keys(h.lexicon).length > 1 },
  { id: "lock", text: [["lock", "Fixer une cible"]], when: (w, h) => h.lock === -1 && ((w.stag.engaged && near(w.stag, h) < 40) || (h.stats.kills > 1 && stalked(w, h, 10))), done: (_, h) => h.lock !== -1 },
  { id: "mate", text: [["use", "Maintenir près de l’autre pour le relever"]], when: (w, h) => w.heroes.some((o) => o.here && o !== h && o.state === "down"), done: (w, h) => !w.heroes.some((o) => o.here && o !== h && o.state === "down") },
  { id: "marsh", text: [[null, "L’air ronge. Il faut un masque pour rester."]], when: (_, h) => h.z < -640 && h.poison > 0.12, done: (_, h) => h.gear.head?.id === "mask" },
];
const said = new Set<string>();
export function hintFor(w: World, h: Hero): Hint | null {
  const n = LIST.find((o) => !said.has(`${h.id}${o.id}`) && o.when(w, h) && !o.done(w, h));
  if (n) said.add(`${h.id}${n.id}`);
  return n ?? null;
}
export const forgetHints = () => said.clear();
