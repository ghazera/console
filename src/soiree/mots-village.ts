// Saint-Glinglin, four hundred souls, one roundabout; and the crowd one gets lost in.
import { ACCUSATIONS, OBJECTIONS } from "./mots-proces.ts";

export const DIT_VILLAGE = {
  intrus: ["L'intrus ! Une foule, et quelqu'un qui n'a rien à faire là. Premier doigt dessus, premier servi.", "Ils se ressemblent tous. Sauf un. Trouvez-le avant l'autre.", "Une foule, un intrus, deux doigts. Pas les vôtres dans l'œil de l'autre."],
  intrus_aide: ["Vous dormez ? Il fait des signes, là !", "Je vais demander à l'intrus de sauter. Voilà. Il saute."],
  intrus_perdu: ["Personne ! Il est rentré chez lui, avec vos papiers.", "Il était là. Il vous regardait. Il pleurait un peu."],
  intrus_trouve: ["Dans le mille ! Et dans l'œil !", "Attrapé ! Il nie tout.", "Quel œil ! L'autre, il est décoratif ?", "Au poste ! Et sans discuter !"],
  intrus_chapeau: ["C'était le chapeau ! Toujours se méfier des chapeaux.", "Le chapeau ! Ça ne trompe pas. Enfin, si, ça trompe."],
  intrus_lunettes: ["Les lunettes ! Un détail, et c'est la prison.", "C'était dans les lunettes. Et vous, il vous en faut ?"],
  intrus_bouche: ["C'était la bouche ! On ne se méfie jamais assez des bouches.", "Un truc louche au niveau du bec. Je connais."],
  intrus_cou: ["Autour du cou ! C'est là que la mode frappe en premier.", "Le cou ! J'en ai beaucoup, je suis expert."],
  intrus_pelage: ["Le poil ! Ce n'était pas le bon poil !", "Une couleur de travers. On appelle ça un coup de soleil."],
  // --- The serial, written from the sofa
  episode: ["Ce soir, l'épisode est écrit par vous. Donc, il sera mauvais. Je me régale déjà.", "Je demande des mots, sans dire pourquoi. Après, on regarde les dégâts, à la télé.", "Saint-Glinglin, le feuilleton ! Il manque des mots partout. À vous de salir."],
  episode_ecrit: ["Chacun remplit ses trous. Sans demander pourquoi.", "Des mots ! Vite ! Le plus bête sera le meilleur.", "Remplissez, remplissez. L'auteur est parti avec la caisse."],
  episode_part: ["Baissez la lumière. Ça commence. Je décline toute responsabilité.", "Silence dans la salle ! C'est vous qui avez écrit ça.", "Le feuilleton préféré de ma tante. Paix à son âme."],
  episode_note: ["Votre note ! En secret. Si vous êtes d'accord, je paye.", "Combien d'étoiles ? La même que l'autre, sinon ça va chauffer."],
  episode_pareil: ["La même note ! Deux cerveaux, une seule bêtise. Je paye, et deux fois.", "Exactement pareil ! C'est beau, un couple qui a mauvais goût ensemble."],
  episode_presque: ["À une étoile près. La presse est unanime. Presque.", "Pas tout à fait pareil, mais on ne va pas divorcer pour une étoile. J'encaisse."],
  episode_guerre: ["Vous n'avez pas vu le même film. Ce soir, quelqu'un dort dans la baignoire.", "Quel désaccord ! La critique est divisée. Moi, je suis servi. Et vous aussi."],
  // --- Dubbing
  doublage: ["Le doublage ! Vous dites la phrase, dans votre téléphone, avec le ton demandé. L'image, vous la verrez après.", "Prêtez votre voix à des gens en papier. Ils n'ont rien demandé.", "Aujourd'hui, vous êtes acteurs. Enfin, vous êtes payés pareil."],
  doublage_tourne: ["On enregistre ! Du ton, du corps, de la salive !", "Micro ! Et je veux y croire !", "Attention, ça tourne. Personne ne respire."],
  doublage_montre: ["Et maintenant, l'image. Asseyez-vous bien.", "Je monte, je colle, et voilà le chef-d'œuvre.", "Mesdames, messieurs, la version originale. Hélas."],
  doublage_fin: ["J'ai pleuré. Des oreilles.", "Le cinéma français est entre de bonnes mains. Lesquelles, je ne sais pas.", "Quel jeu ! Quelle diction ! Quel dommage !"],
  doublage_oscar: ["Qui mérite la statuette ? Votez. L'honnêteté est facultative.", "Un seul Oscar pour deux ego. À vous."],
  doublage_accord: ["Vous êtes d'accord ! La statuette est à toi. Elle est en saindoux.", "Tout le monde a voté pareil. C'est louche, mais c'est réglé."],
  doublage_ego: ["Chacun a voté pour soi. C'est donc de vrais acteurs.", "Pas d'accord ! Pas d'Oscar ! Rendez les costumes !"],
  // --- The court
  proces: ["La cour ! L'un se défend, avec trois mots cachés à placer. L'autre crie « objection », et doit les retrouver.", "Le tribunal de Saint-Glinglin est ouvert. Mentez, mais avec des mots imposés.", "Un accusé, un procureur, trois mots secrets. Et moi, je juge. Pauvres de vous."],
  accuse_de: ACCUSATIONS.map((a) => `On vous reproche ${a}.`),
  objection: OBJECTIONS,
  proces_parle: ["La parole est à la défense. Et à la mauvaise foi.", "Expliquez-vous. J'ai toute la nuit, et une bouteille.", "Allez-y. Tout ce que vous direz sera répété à votre mère."],
  proces_soupcon: ["Procureur ! Quels étaient les trois mots louches ?", "Il y avait trois mots cachés là-dedans. Lesquels ?"],
  proces_malin: ["Personne n'a rien vu ! Un vrai talent. Quel gâchis.", "Trois mots, ni vu ni connu. Vous feriez un excellent ministre."],
  proces_grille: ["Grillé ! Sur toute la ligne !", "Le procureur a tout entendu. Au trou !"],
  proces_moyen: ["Moitié coupable, moitié innocent. Au milieu, la prison.", "Quelques mots sont passés. La justice est aveugle, et un peu sourde."],
  // --- The burp of the century
  rot: ["Le rot du siècle ! Un micro, un village, et vous. Soufflez-moi tout ça.", "Celui qui détruit le plus de maisons a gagné. Avec la bouche. Je précise.", "On rote, ou on fait semblant. Le village, lui, ne fera pas la différence."],
  rot_va: ["À toi ! Pense à quelque chose de lourd !", "Inspire. Et maintenant, l'opéra !", "Allez ! Du fond ! Du très fond !"],
  rot_geant: ["Mais c'était un bâtiment, ça ! Il en reste, du village ?", "J'ai senti le vent. Et le menu.", "On l'a entendu à Vesoul. Ils portent plainte.", "Une naissance ! C'était une naissance !"],
  rot_moyen: ["Honnête. On sent le travail, et le saucisson.", "Pas mal ! Deux tuiles, et un volet.", "Ça, c'est un rot de gendre idéal."],
  rot_petit: ["C'était quoi, ça ? Un papillon ?", "Même la vache n'a pas levé la tête.", "On dirait une bouteille qui regrette."],
  rot_fin: ["Il ne reste rien. Bravo. Vous rendrez les clés.", "Saint-Glinglin, mille ans d'histoire. Dix secondes de saucisson."],
  rot_egal: ["Égalité ! Le village est détruit équitablement."],
} as const;
