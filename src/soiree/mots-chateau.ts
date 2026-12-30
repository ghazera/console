// What Marcel says down there: he reads the castle as if he had written it, and holds the lantern.
import { CHAPITRES } from "./oubliettes/chapitres.ts";
import type { Noeud } from "./oubliettes/noeuds.ts";
import { GARDIENS } from "./oubliettes/betes.ts";

/** Every sentence of a room, in the order one meets them. */
function phrases(x: Noeud | undefined, l: string[]): string[] {
  if (!x) return l; if (x.k === "recit") x.dit && !l.includes(x.dit) && l.push(x.dit), phrases(x.suite, l); else if (x.k === "choix") x.l.forEach((o) => phrases(o.fait, l)); else if (x.k === "combat") phrases(x.gagne, l), phrases(x.fuite, l); else phrases(x.oui, l), phrases(x.non, l); return l;
}
const SALLES: Record<string, string[]> = {}; for (const c of CHAPITRES) SALLES[`och_c_${c.id}`] = phrases(c.noeud, [c.recit]); for (const g of GARDIENS) SALLES[`och_g_${g.id}`] = [g.dit];
/** From what is written to what is said. */
export const VOIX_O: ReadonlyMap<string, string> = new Map(Object.entries(SALLES).flatMap(([k, l]) => l.map((s, i): [string, string] => [s, `${k}.${i}`])));
const MOTS = {
  lieu_donjon: ["Les Oubliettes. Je tiens la lanterne. C’est vous qui passez devant.", "Les Oubliettes. On en sort par le haut, ou pas."],
  och_choix: ["Six cellules, six coupables. Choisissez qui vous êtes.", "Choisissez votre prisonnier. Regardez bien son dé, c’est tout ce qu’il lui reste."],
  och_orage: ["Il était une fois un château. Il pleuvait dessus. Il l’avait mérité."],
  och_descend: ["Tout en bas, sous les caves, on range ceux qu’on préfère oublier."],
  och_cellules: ["Cette nuit, toutes les serrures ont cédé en même temps. Personne n’a demandé pourquoi. C’était une erreur."],
  och_regle: ["Si l’un de vous tombe, personne ne sort. Voilà. C’est toute la règle.", "Un mort, et c’est fini pour tout le monde. Tenez-vous la main, si ça aide."],
  och_combat: ["Lancez vos dés : chaque signe pareil au sien lui en enlève un. Un double enlève deux signes, et vous protège. Un seul peut souffler."],
  och_porte: ["Une porte. Qui l’ouvre la regrette.", "Encore une porte. Je ne fais que les compter.", "Qui ouvre ? Je demande, je ne juge pas.", "Celle-ci est froide. Les autres aussi, remarquez."],
  och_seuil: ["Après vous.", "J’éclaire. De loin.", "Je suis juste derrière. Très derrière."],
  och_doubles: ["Que des boucliers. J’applaudis sans bruit.", "Tous à l’abri. Notez l’heure, ça ne durera pas."],
  och_vaincu: ["Il ne bougera plus. J’ai vérifié avec un bâton.", "Bien. On ne va pas l’enterrer, il est chez lui.", "Fouillez-le. Moi, je tiens la lanterne."],
  och_critique: ["Quelqu’un saigne sur ma lanterne.", "Il en reste un qui tient debout par politesse.", "Soignez-le. J’ai très peu de vocabulaire funéraire."],
  och_bois: ["Le château trinque avec vous.", "Pour la douleur. C’est médicinal, au moyen âge."],
  och_mort: ["Et voilà. Le château referme la porte. Doucement, parce que c’est la nuit.", "C’est ici que l’histoire s’arrête. Moi, je connais la sortie."],
  och_libre: ["Vous êtes dehors. Je n’avais rien prévu pour ce cas-là.", "La sortie. La vraie. Respirez, c’est gratuit, ici."],
};
export const DIT_CHATEAU = { ...MOTS, ...SALLES } as typeof MOTS;
