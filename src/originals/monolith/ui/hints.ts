// The few things the game says by itself, at the moment they help, once per player.
import { item } from "../data/items";
import { NODES } from "../data/nodes";
import type { Part } from "../input";
import { count, glides } from "../sim/bag";
import { growthNear } from "../sim/nature";
import { held, isNight, type Hero, type World } from "../sim/state";
import { tameOf } from "../sim/tame";
import { wired } from "../sim/power";
import { wardenUp } from "../sim/wardens";
import { regionAt } from "../world/land";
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
  { id: "limb", text: [["light", "Un bras coincé se tranche"]], when: (w, h) => w.wardens.mother.limbs.some((l) => l.state === "stuck" && near(l, h) < 20), done: (w) => w.wardens.mother.cut > 0 || w.wardens.mother.mood === "stunned" },
  { id: "leaf", text: [[null, "Une feuille chacun"]], when: (w, h) => w.wardens.mother.pads.length > 1 && near(w.wardens.mother, h) < 40, done: (w) => !w.wardens.mother.pads.length },
  { id: "melt", text: [["use", "Leviers : le métal sur lui, puis l’eau"]], when: (w, h) => w.wardens.titan.engaged && w.wardens.titan.mood !== "dead" && near(w.wardens.titan, h) < 40, done: (w) => w.wardens.titan.mood === "stunned" },
  { id: "both", text: [[null, "Le vrai, vous le voyez tous les deux"]], when: (w, h) => w.wardens.king.shades.length > 0 && w.heroes.filter((o) => o.here).length > 1 && near(w.wardens.king, h) < 45, done: (w) => !w.wardens.king.shades.length },
  { id: "beat", text: [[null, "Un seul ne respire pas comme les autres"]], when: (w, h) => w.wardens.king.shades.length > 0 && w.heroes.filter((o) => o.here).length < 2 && near(w.wardens.king, h) < 45, done: (w) => !w.wardens.king.shades.length },
  { id: "hot", text: [[null, "Trop chaud pour rester. Les écailles de braisier gardent au frais."]], when: (_, h) => regionAt(h.z) === 2 && h.heat > 0.3, done: (_, h) => h.heat < 0.1 },
  { id: "sail", text: [["move", "Barrer"], ["sprint", "Toute la voile"]], when: (w, h) => h.ride?.seat === 0 && w.rigs.some((r) => r.id === h.ride!.id && r.kind === "boat"), done: (_, h) => h.since > 9 || h.state !== "ride" },
  { id: "bell", text: [[null, "Les cloches, au fond, gardent de l’air"]], when: (_, h) => regionAt(h.z) === 4 && h.air < 0.55, done: (_, h) => h.air > 0.95 },
  { id: "winch", text: [["use", "Les deux harpons, quand il est en l’air"]], when: (w, h) => w.wardens.leviathan.engaged && (w.wardens.leviathan.mood === "leap" || w.wardens.leviathan.mood === "held") && near(w.wardens.leviathan, h) < 60, done: (w) => w.wardens.leviathan.mood === "stunned" },
  { id: "lee", text: [[null, "Une vague : derrière un croisillon"]], when: (w, h) => !!w.wardens.leviathan.wave && near(w.wardens.leviathan, h) < 80, done: (w) => !w.wardens.leviathan.wave },
  { id: "coldfeet", text: [[null, "Le froid entre. Un feu, de la laine, quelque chose de chaud."]], when: (_, h) => regionAt(h.z) === 5 && h.heat < -0.35, done: (_, h) => h.heat > -0.1 },
  { id: "crackice", text: [["use", "Il va vers les feux. Là où la glace a déjà craqué, elle cède."]], when: (w, h) => w.wardens.colosse.engaged && w.wardens.colosse.mood === "prowl" && near(w.wardens.colosse, h) < 50, done: (w) => w.wardens.colosse.mood === "stunned" },
  { id: "tame", text: [["crouch", "S’accroupir, nourriture en main, et attendre"]], when: (w, h) => !!held(h) && !h.crouch && w.beasts.some((b) => !b.pet && near(b, h) < 24 && b.mood !== "chase" && !!tameOf(b)?.eats.includes(held(h)!.id)), done: (_, h) => h.crouch },
  { id: "wire", text: [[null, "Un relais tout près, et le courant passe"]], when: (w, h) => !w.grid.cables.length && [...w.pieces.values()].some((p) => wired(p) && near(p, h) < 9), done: (w) => w.grid.cables.length > 0 },
  { id: "drive", text: [["move", "Conduire"], ["sprint", "Plus vite"], ["jump", "Freiner"]], when: (w, h) => h.ride?.seat === 0 && w.rigs.some((r) => r.id === h.ride!.id && r.kind === "buggy"), done: (_, h) => h.since > 9 || h.state !== "ride" },
  { id: "lock", text: [["lock", "Fixer une cible"]], when: (w, h) => h.lock === -1 && ((w.stag.engaged && near(w.stag, h) < 40) || !!wardenUp(w) || (h.stats.kills > 1 && stalked(w, h, 10))), done: (_, h) => h.lock !== -1 },
  { id: "mate", text: [["use", "Maintenir près de l’autre pour le relever"]], when: (w, h) => w.heroes.some((o) => o.here && o !== h && o.state === "down"), done: (w, h) => !w.heroes.some((o) => o.here && o !== h && o.state === "down") },
  { id: "marsh", text: [[null, "L’air ronge. Il faut un masque pour rester."]], when: (_, h) => regionAt(h.z) === 1 && h.poison > 0.12, done: (_, h) => h.gear.head?.id === "mask" },
];
const said = new Set<string>();
export function hintFor(w: World, h: Hero): Hint | null {
  const n = LIST.find((o) => !said.has(`${h.id}${o.id}`) && o.when(w, h) && !o.done(w, h));
  if (n) said.add(`${h.id}${n.id}`);
  return n ?? null;
}
export const forgetHints = () => said.clear();
