// Every sentence the interface builds from the state of the world. Short ones.
import { REGIONS, SEASONS, SKIES } from "../data/climate";
import { CREATURES, type Species } from "../data/creatures";
import { item, type ItemId } from "../data/items";
import { NODES } from "../data/nodes";
import { piece } from "../data/pieces";
import { SKILLS, type Skill } from "../data/skills";
import type { Unlock } from "../data/recipes";
import { regionAt } from "../world/land";
import { hypot } from "../world/noise";
import { feedable } from "../sim/craft";
import { litAt } from "../sim/deep";
import { gauge, wired } from "../sim/power";
import { deedOf, RIGS, type RigDeed } from "../sim/rigs";
import { deedFor, tameOf, type Deed } from "../sim/tame";
import { BOWLS, WARDENS, type WardenKind } from "../sim/wardens";
import { seasonOf } from "../sim/nature";
import { airAt, clock, gateAt, held, type EventKind, type Happening, type Hero, type World } from "../sim/state";
import { weatherFelt } from "../sim/survival";

export const UNLOCKS: Record<Unlock, string> = { glider: "Planeur", stag: "Le savoir du Cerf", filter: "Tenue étanche", mother: "Le Dard", titan: "Le Fendoir", king: "Ce qui pousse en bas", leviathan: "Respirer en bas", colosse: "Garder la chaleur" };
const DEEDS: Record<Deed, string> = { feed: "Nourrir", ride: "Monter", load: "Ouvrir les sacoches", collect: "Récolter", stay: "Faire attendre", follow: "Appeler" };
const RIG_DEEDS: Record<RigDeed, string> = { drive: "Conduire", sit: "S’asseoir à côté", load: "Ouvrir", pull: "Tirer", drop: "Lâcher", fold: "Replier", charge: "Donner une braise" };
/** Heart, throat, beat: what each gate of the halls takes. */
const GIVEN = ["Donner le Cœur", "Donner la Gorge", "Donner le Battement", "Donner la Couronne", "Donner le Cristallin"], OFFERS: Record<WardenKind, string> = { mother: "6 poches de bile", titan: "6 braises", king: "4 lueurs", leviathan: "5 huiles de fond", colosse: "6 cryogènes" };
/** What the button would do right now: words, and seconds to hold. */
export function promptOf(w: World, h: Hero): { text: string; note?: string } | null {
  const t = h.target;
  if (!t) return null;
  switch (t.kind) {
    case "ally": return { text: `Relever ${w.heroes[t.id].look.name}` };
    case "growth": return { text: NODES[t.growth.kind].name };
    case "grave": return { text: "Reprendre", note: w.graves.find((g) => g.id === t.id)?.owner };
    case "water": return { text: "Boire", note: t.clean ? undefined : "Eau trouble" };
    case "fixture": {
      const f = w.land.kit.fixtures[t.id];
      switch (f.kind) {
        case "terminal": return { text: w.traces.has(f.trace!) ? "Relire" : "Lire" };
        case "forecast": return { text: "Prévisions" };
        case "crate": return { text: "Ouvrir" };
        case "cell": return { text: "Prendre la cellule" };
        case "lever": return f.rank === 9 ? { text: "Réparer la turbine", note: "6 lingots, 6 câbles" } : { text: "Tirer le levier", note: "Il y en a deux" };
        case "altar": if (BOWLS[f.rank]) return { text: WARDENS[BOWLS[f.rank]!].verb, note: w.flags.fed[BOWLS[f.rank]!] ? undefined : OFFERS[BOWLS[f.rank]!] };
          return w.flags.altar < 3 ? { text: "Poser une cellule", note: `${w.flags.altar} sur 3` } : { text: "Réveiller le Cerf" };
        case "heartlock": return { text: GIVEN[f.rank] };
        case "pour": return { text: "Verser" };
        case "flood": return { text: "Ouvrir l’eau" };
        case "winch": return { text: "Tirer le harpon" };
        case "knock": return { text: "Frapper" };
        case "brazier": return litAt(w, f) ? null : { text: "Allumer" };
        case "lift": return { text: w.lift.y > (f.y + f.to!.y) / 2 ? "Descendre" : "Monter", note: w.flags.power ? undefined : "Pas de courant" };
        case "zip": return { text: "S’accrocher" };
        case "spring": return { text: "Boire" };
        case "socket": return { text: "Démonter le filtre" };
        case "plate": return { text: "Lire" };
        case "relic": return { text: "Prendre" };
        case "asker": return { text: w.story.vows[f.ask!] ? "Écouter" : "Répondre", note: w.story.vows[f.ask!] || w.heroes.filter((o) => o.here).length < 2 ? undefined : "À deux" };
        default: return null;
      }
    }
    case "gift": return { text: "Prendre" };
    case "beast": {
      const b = w.beasts.find((o) => o.id === t.id), deed = b && deedFor(w, h, b);
      return b && deed ? { text: DEEDS[deed], note: b.pet ? b.pet.name : `${CREATURES[b.kind].name}, ${b.trust}/${tameOf(b)!.times}` } : null;
    }
    case "rig": {
      const r = w.rigs.find((o) => o.id === t.id);
      return r ? { text: RIG_DEEDS[deedOf(h, r)], note: r.kind === "buggy" ? `${Math.round(r.charge * 100)} %` : RIGS[r.kind].name } : null;
    }
    case "piece": {
      const p = w.pieces.get(t.id);
      if (!p) return null;
      const d = piece(p.piece);
      switch (d.role) {
        case "door": return { text: p.open ? "Fermer" : "Ouvrir" };
        case "light": return { text: p.open ? "Éteindre" : "Allumer" };
        case "chest": return { text: "Ouvrir" };
        case "trough": case "turret": return { text: "Remplir", note: gauge(w, p) || d.name };
        case "generator": {
          const id = feedable(h, p);
          return { text: id ? `Brûler : ${item(id).name}` : d.name, note: gauge(w, p) };
        }
        case "bench": return { text: d.name, note: "Répare aussi vos outils" };
        case "bed": return { text: h.roof ? "Dormir" : "Dormir", note: h.roof ? undefined : "Il faut un toit" };
        case "seat": return { text: "S’asseoir" };
        case "planter": return p.crop ? (p.level >= 1 ? { text: "Récolter" } : { text: item(p.crop).name, note: `${Math.floor(p.level * 100)} %` }) : { text: "Planter", note: held(h) && item(held(h)!.id).seed ? item(held(h)!.id).name : undefined };
        case "collector": return { text: "Boire", note: `${Math.floor(p.level)} gorgées` };
        case "fire": case "furnace": case "forge": case "cauldron": {
          const id = feedable(h, p), note = p.work.length ? `${item(p.work[0].id).name}, ${p.work.length}` : p.fuel > 0 ? undefined : "Éteint";
          if (id) return { text: `${item(id).cooks && d.role === "fire" ? "Cuire" : item(id).smelts && d.role === "furnace" ? "Fondre" : "Brûler"} : ${item(id).name}`, note };
          return { text: d.name, note };
        }
        default: return { text: d.name, note: wired(p) ? gauge(w, p) || undefined : undefined };
      }
    }
  }
}
/** What the thing in hand does, for the reminders under the belt. */
export function verbsOf(h: Hero): { light?: string; heavy?: string; aim?: string; guard?: string; use?: string } {
  const s = held(h), d = s && item(s.id);
  if (!d) return {};
  if (d.build) return { light: "Poser", heavy: "Démonter", guard: "Tourner", aim: "Libre" };
  if (d.bow) return { aim: "Viser", heavy: "Tendre" };
  if (d.gear) return { light: "Enfiler" };
  if (d.rig) return { light: "Poser" };
  if (d.meal) return { light: "Manger" };
  if (d.cure) return { light: "Soigner" };
  if (d.drink) return { light: "Boire" };
  return {};
}
export const EVENTS: Partial<Record<EventKind, [string, string]>> = {
  migration: ["Migration", "Les ramelins changent de vallée"], raid: ["Ils arrivent", "Vers votre camp"], titan: ["Le Géomètre", "Il traverse. Ne restez pas dessous."], outage: ["Le soleil s’éteint", "Panne. Combien de temps ?"],
  debris: ["Le plafond lâche", "Regardez en l’air"], tremor: ["Secousse", "Le Monolithe descend"], signal: ["Capsule", "Une lumière est tombée au loin"],
  casting: ["Une coulée", "La ligne tourne encore. Une minute."], bloom: ["Floraison", "Tout s’ouvre en même temps"], hush: ["Plus un bruit", "On écoute"],
};
export function toast(w: World, e: Happening): { title: string; note?: string; big?: boolean; icon?: string } | null {
  switch (e.cue) {
    case "site": return { title: e.note ?? "", big: true };
    case "event": return e.note && EVENTS[e.note as EventKind] ? { title: EVENTS[e.note as EventKind]![0], note: EVENTS[e.note as EventKind]![1] } : null;
    case "sunback": return { title: "La lumière revient" };
    case "tornado": return { title: "Tornade", note: "Mettez-vous à l’abri" };
    case "siren": return { title: "Alerte", note: `${SKIES[(e.note as keyof typeof SKIES) ?? w.air[0].next].name} dans peu de temps` };
    case "gate": return { ...[{ title: "La Porte Nord s’ouvre", note: "Le Cœur bat encore" }, { title: "La Porte Rouge s’ouvre", note: "L’air qui en sort est chaud" }, { title: "La Porte Creuse s’ouvre", note: "Il n’y a plus de lumière après" }, { title: "La Porte Basse s’ouvre", note: "L’air sent le sel" }, { title: "La Porte des Marées s’ouvre", note: "Couvrez-vous" }][regionAt(e.z)], big: true };
    case "wdead": return { title: `${WARDENS[e.note as WardenKind].name} se tait`, note: { mother: "Sa gorge respire encore un peu", titan: "Quelque chose s’est arrêté. Écoutez.", king: "Il n’y en avait qu’un", leviathan: "La mer est longue à se taire", colosse: "Quelque chose, enfin, se réchauffe" }[e.note as WardenKind], big: true };
    case "tame": return { title: e.note ?? "", note: `${CREATURES[w.beasts.find((b) => b.pet?.name === e.note)?.kind ?? "ramelin"].name}. Vous suit.` };
    case "alarm": return e.note === "sensor" ? { title: "Quelque chose approche", note: "La Veilleuse s’est allumée" } : null;
    case "vault": return { title: "La chambre forte est ouverte" };
    case "power": return e.amount < 1 ? null : { title: "Le courant revient", note: "Les ascenseurs aussi" };
    case "unlock": return { title: "Nouvelles recettes", note: UNLOCKS[e.note as Unlock] };
    case "stagdead": return { title: "Le Cerf de Fer se tait", note: "Quelque chose bat encore dans sa poitrine", big: true };
    case "level": return { title: `${SKILLS[e.note as Skill]} ${e.amount}` };
    case "learn": return e.amount === 2 ? { title: CREATURES[e.note as Species].name, note: "Au bestiaire", icon: `c-${e.note}` } : null;
    // A tool that gives up says so. A rock that does has no name.
    case "break": return e.note ? { title: `${item(e.note as ItemId).name} : cassé`, icon: `i-${e.note}` } : null;
    case "death": return { title: `${w.heroes[e.who]?.look.name} est tombé·e`, note: w.rules.death ? "Son sac est resté là-bas" : undefined };
    case "save": return { title: "Partie enregistrée" };
    case "dry": return { title: "L’encre sèche", note: "Trois signes ne changeront plus" };
    case "vow": return { title: "C’est dit", big: true };
    default: return null;
  }
}
/** The next thing worth doing. The world never says it: the journal suggests. */
export function goal(w: World): { title: string; note: string } {
  const has = (id: ItemId) => w.known.has(id), built = (id: string) => [...w.pieces.values()].some((p) => p.piece === id);
  const { fallen } = w.flags;
  if (fallen.colosse) return { title: "Rester", note: w.flags.knocks ? "Le Monolithe continue. La suite n’est pas encore ouverte." : "Il reste une porte, tout au fond. Elle n’a pas de serrure." };
  if (gateAt(w, 4) >= 0) return has("woolsuit") || has("cryogen") ? { title: "Marcher sur le Lac Zéro", note: "Six cryogènes. Il va vers ce qui est chaud." } : { title: "Tenir au froid", note: "Les grands-laine donnent la leur, si on s’y prend bien. Des feux attendent sur la route." };
  if (fallen.leviathan) return { title: "Ouvrir la Porte des Marées", note: "Elle attend un regard." };
  if (gateAt(w, 3) >= 0) return has("oil") ? { title: "Monter sur le Siphon", note: "Cinq huiles de fond. Deux harpons, en même temps." } : has("boatkit") ? { title: "Trouver de l’huile", note: "Elle dort au fond, avec ce qui la garde. Les cloches ont de l’air." } : { title: "Prendre la mer", note: "Du varech, du bois, du métal : un voilier. On n’est pas obligé d’y aller à la nage." };
  if (fallen.king) return { title: "Ouvrir la Porte Basse", note: "Elle attend une couronne." };
  if (gateAt(w, 2) >= 0) return { title: "Trouver le Trône", note: "Quatre lueurs dans la coupe. Puis regardez, tous les deux." };
  if (fallen.titan) return { title: "Ouvrir la Porte Creuse", note: "Elle attend un battement." };
  if (gateAt(w, 1) >= 0) return has("ashsuit") ? { title: "Rallumer le Creuset", note: "Six braises. Ensuite le métal, ensuite l’eau." } : { title: "Tenir à la Fonderie", note: "Des écailles de braisier, cousues à la forge, gardent au frais." };
  if (fallen.mother) return { title: "Ouvrir la Porte Rouge", note: "Elle attend une gorge." };
  if (w.flags.gate) return w.unlocks.has("filter") ? { title: "Nourrir la Bouche", note: "Au milieu du Marais, une grille respire. Six poches de bile." } : { title: "Descendre au Marais", note: "Fabriquer un masque à la forge, puis trouver la raffinerie." };
  if (w.flags.slain) return { title: "Ouvrir la Porte Nord", note: "Elle attend un cœur." };
  if (!has("axe") || !has("pick")) return { title: "Se faire des outils", note: "Branches et cailloux au sol, puis une hache et un pic." };
  if (!built("bed")) return { title: "S’abriter", note: "Quatre murs, un toit, un feu, un lit. La nuit est froide." };
  if (!has("ingot")) return { title: "Fondre du métal", note: "Un four, du charbon ou du bois, la ferraille des ruines." };
  if (w.flags.altar < 3) return { title: "Trouver trois cellules", note: "Une à la Centrale, une au Belvédère, une dans la chambre forte. La Nef les attend." };
  return { title: "Affronter le Cerf de Fer", note: "Faites-le charger contre un pilier : ses plaques cèdent." };
}
export const seasonName = (w: World) => SEASONS[seasonOf(w.day)].name;
export const regionName = (z: number) => REGIONS[regionAt(z)].name;
export function hourText(w: World) {
  const m = Math.floor(clock(w) * 24 * 60 / 10) * 10;
  return `${String(Math.floor(m / 60)).padStart(2, "0")} h ${String(m % 60).padStart(2, "0")}`;
}
export const feltText = (w: World, h: Hero) => `${Math.round(weatherFelt(w, h))} °C`;
export const skyName = (w: World, h: Hero) => SKIES[airAt(w, h.z).sky].name;
/** Everything that weighs on somebody right now, worst first. */
export function burdens(h: Hero): { id: string; name: string; bad: boolean }[] {
  const all: [boolean, string, string, boolean][] = [
    [h.bleed > 0.05, "bleed", "Saigne", true], [h.poison > 0.05, "poison", "Empoisonné", true], [h.infect > 0.25, "infect", "Infecté", true], [h.sprain > 0.05, "sprain", "Cheville foulée", true],
    [h.heat < -0.45, "cold", "Froid", true], [h.heat > 0.45, "hot", "Trop chaud", true], [h.wet > 0.35, "wet", "Trempé", true], [h.rest < 0.2, "tired", "Épuisé", true], [h.thirst < 0.25, "thirst", "Soif", true],
    [h.cosy > 0, "cosy", "Reposé", false], [h.warmth > 0.3 && h.cosy <= 0, "warm", "Au chaud", false],
  ];
  return all.filter((a) => a[0]).map(([, id, name, bad]) => ({ id, name, bad }));
}
export const near = (a: { x: number; z: number }, b: { x: number; z: number }) => hypot(a.x - b.x, a.z - b.z);
