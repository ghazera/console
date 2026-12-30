// The rooms where nobody is waiting with a sword; which does not mean that nobody is waiting.
import { bien, choix, dit, jet, jeu, lutte, mal, op, type Chapitre } from "./noeuds.ts";

export const chapitres2: Chapitre[] = [
  // --- Traps
  { id: "dalles", titre: "Les dalles", lieu: "couloir", cat: "piege", recit: "Un couloir de dalles bien propres. C’est le seul endroit propre du château. Réfléchissez.", noeud: choix(
    op("Avancer un par un", jet("chacun", "RD", 2, dit("Clic. Ce n’était rien. Clic. Ça non plus."), { rate: [mal(1, "rates")] })),
    op("Courir tous ensemble", jet("groupe", "R", 1, dit("Les flèches partent. Vous aussi, et vous plus vite."), { par: 0.5, non: dit("Les flèches étaient plus vieilles, mais plus nombreuses.", [mal(2, "tous")]) })),
  ) },
  { id: "murs", titre: "La pièce qui rétrécit", lieu: "cellules", cat: "piege", recit: "La porte s’est refermée. Les murs, eux, ont encore envie de se rapprocher.", noeud: jet("groupe", "F", 3, dit("Les murs calent. Quelque chose, derrière, renonce en grinçant."), { par: 1, rate: [mal(1, "tous")], non: dit("Vous sortez par la fente. Il en reste un peu de chaque côté.", [mal(1, "tous")]) }) },
  { id: "lustre", titre: "Le lustre", lieu: "trone", cat: "piege", recit: "Un lustre immense, une chaîne très mince. Et une ficelle, en travers de la porte, que l’un de vous vient de couper.", noeud: jet("ouvre", "RD", 1, dit("Le lustre s’écrase juste derrière. Joli bruit."), { non: dit("Le lustre s’écrase juste dessus.", [mal(3)]) }) },
  { id: "crue", titre: "La crue", lieu: "egouts", cat: "piege", recit: "Un grondement, au fond du tunnel. L’eau revient. Elle n’est pas seule, mais c’est surtout l’eau.", noeud: choix(
    op("Tenir la grille", jet("groupe", "F", 2, dit("La grille a tenu. Vos bras, moins."), { par: 1, rate: [mal(1, "tous")], non: dit("La grille est partie. Vous étiez dessus.", [mal(1, "tous"), { perd: 1, a: "hasard" }]) })),
    op("Plonger", jet("chacun", "RS", 1, dit("Vous ressortez de l’autre côté, propres pour la première fois depuis des mois."), { rate: [mal(2, "rates")] })),
  ) },
  { id: "aiguille", titre: "Le mécanisme", lieu: "horloge", cat: "piege", recit: "Des roues dentées grandes comme des maisons. Le chemin passe entre deux dents.", noeud: jeu("equilibre", 2, dit("Douze coups. Vous êtes sortis au onzième."), dit("Le temps passe. Sur vous.", [mal(2, "tous")])) },
  { id: "gaz", titre: "La fuite", lieu: "laboratoire", cat: "piege", recit: "Un sifflement, une odeur d’amande, et une étagère entière d’étiquettes barrées.", noeud: choix(
    op("Boucher la fuite", jet("volontaire", "FS", 2, dit("Un doigt suffit. C’était le bon doigt, dans le bon trou."), { rate: [mal(1)], non: dit("Le nuage est vert. Vous aussi.", [{ mal: "poison", n: 3, a: "tous" }]) })),
    op("Retenir son souffle", jeu("souffle", 2, dit("Personne n’a respiré. Personne n’a parlé non plus. C’était reposant."), dit("Quelqu’un a respiré.", [{ mal: "poison", n: 3, a: "tous" }]))),
  ) },
  { id: "oubliette", titre: "Le tapis", lieu: "trone", cat: "piege", recit: "Un tapis rouge. Il est très tendu. On dirait qu’il n’y a rien dessous, et c’est exactement ça.", noeud: jet("ouvre", "FD", 1, dit("Vous restez accroché au bord, par orgueil surtout."), { non: dit("Il y avait bien un fond.", [mal(2)], choix(
    op("Lancer la corde", dit("On le remonte. On fait comme si de rien n’était.", [bien(1, "ouvre")]), { si: { tag: "corde" }, prend: "corde" }),
    op("Descendre le chercher", jet("groupe", "F", 2, dit("Il est lourd, pour quelqu’un qu’on nourrissait si mal."), { par: 0.5, rate: [mal(1, "autres")] })),
  )) }) },
  // --- Riddles
  { id: "serrure", titre: "La porte aux trois verrous", lieu: "galerie", cat: "enigme", recit: "Trois verrous, une seule serrure, et quelqu’un, de l’autre côté, qui se retient de rire.", noeud: choix(
    op("Crocheter la serrure", jeu("serrure", 2, dit("Clic, clic, clic. Derrière, une réserve.", [{ objet: 1 }]), dit("La serrure a mordu.", [mal(2)]))),
    op("Se servir d’une clé", dit("Elle tourne toute seule. Derrière, une réserve.", [{ objet: 1 }]), { si: { tag: "cle" } }),
    op("Enfoncer la porte", jet("groupe", "F", 2, dit("La porte était ouverte. Elle s’ouvrait dans l’autre sens."), { par: 1, rate: [mal(1, "tous")] })),
  ) },
  { id: "runes", titre: "La porte qui parle", lieu: "bibliotheque", cat: "enigme", recit: "Des signes brûlent sur la porte. Chacun de vous en reconnaît quelques-uns. Il va falloir se parler.", noeud: jeu("runes", 2, dit("La porte s’incline. Elle vous attendait.", [{ objet: 1 }]), dit("La porte vous a corrigés.", [mal(2, "tous")])) },
  { id: "cierges", titre: "Les cierges", lieu: "chapelle", cat: "enigme", recit: "Des cierges s’allument tout seuls, l’un après l’autre. Puis s’éteignent. À vous.", noeud: jeu("cierges", 2, dit("Les cierges restent allumés. Il fait presque bon.", [bien(2)]), dit("Le noir se fait. Il se fait mal.", [mal(1, "tous"), { mal: "maudit", n: 2, a: "hasard" }])) },
  { id: "sphinx", titre: "Le portrait bavard", lieu: "galerie", cat: "enigme", recit: "Un portrait s’éclaircit la gorge. Il a une question. Il en a eu une seule, en trois cents ans, et il y tient.", noeud: jeu("devinette", 2, dit("« Oui », dit-il. Il a l’air un peu vexé.", [{ objet: 1 }]), dit("« Non. » Le cadre tombe. C’est un grand cadre.", [mal(2)])) },
  { id: "etoiles", titre: "Le ciel de cuivre", lieu: "observatoire", cat: "enigme", recit: "Un ciel mécanique, une planète de travers. Le reste du château attend qu’on la redresse.", noeud: jeu("runes", 3, dit("Le ciel repart. Par la coupole, on voit la suite.", [{ revele: 1 }, { objet: 1 }]), dit("La lune est tombée. Elle était en cuivre, mais quand même.", [mal(2, "hasard"), mal(1, "tous")])) },
  { id: "tribunal", titre: "Le tribunal", lieu: "trone", cat: "enigme", recit: "Trois juges, trois perruques, aucun visage. Ils posent les questions dans l’ordre où ils ont oublié les réponses.", noeud: jeu("devinette", 3, dit("Acquittés ! On vous rend vos affaires. Enfin, des affaires.", [{ objet: 1 }, bien(1)]), dit("Coupables. La peine est immédiate, et assez physique.", [mal(1, "tous")])) },
  { id: "crochet", titre: "Le coffre du trésorier", lieu: "horloge", cat: "tresor", recit: "Le coffre du trésorier. Le trésorier est dedans, mais il reste de la place pour autre chose.", noeud: jeu("serrure", 3, dit("Il vous a gardé deux belles pièces.", [{ objet: 2 }]), dit("L’aiguille était empoisonnée. Le trésorier le savait.", [{ mal: "poison", n: 3 }])) },
  // --- Somebody
  { id: "colporteur", titre: "Le colporteur", lieu: "escalier", cat: "marchand", la: "colporteur", recit: "Un marchand, assis sur une marche. Il vend depuis toujours. Il n’a jamais dit à qui.", noeud: choix(
    op("Payer en or", dit("Il mord la pièce. La pièce ne le mord pas. Marché conclu.", [{ objet: 2 }]), { si: { tag: "or" }, prend: "or" }),
    op("Payer de sa personne", dit("« Trois petites pintes, et je n’en parle à personne. »", [mal(3, "fort"), { objet: 1 }])),
    op("Dire non merci", dit("Il remballe. Il sourit. Il compte ses marches.")),
  ) },
  { id: "chirurgien", titre: "Le barbier", lieu: "torture", cat: "marchand", la: "colporteur", recit: "Un barbier. Il fait aussi chirurgien. Il fait surtout barbier.", noeud: choix(
    op("Donner un objet, être soigné", dit("Il coud droit. C’est la seule chose droite chez lui.", [bien(3)]), { si: { sac: true }, prend: "*" }),
    op("Juste une saignée", jet("volontaire", "S", 1, dit("Vous vous sentez plus léger.", [bien(4, "faible")]), { non: dit("Il a fait une pause au milieu.", [mal(2)]) })),
    op("Garder sa barbe", dit("Il range le rasoir. Lentement.")),
  ) },
  { id: "codetenu", titre: "Le voisin de cellule", lieu: "cellules", cat: "rencontre", la: "vieux", recit: "Un vieux prisonnier. Il creuse un tunnel depuis quarante ans. Il est sorti deux fois. Il est revenu, il avait froid.", noeud: choix(
    op("L’aider à creuser", jet("groupe", "F", 2, dit("Le tunnel débouche trois portes plus loin.", [{ avance: 1 }]), { par: 1, rate: [mal(1, "fort")], non: dit("Le tunnel débouche dans sa cellule. Il est très fier.") })),
    op("Lui demander conseil", dit("« Au prochain, passez à gauche. » Il ne dit pas de quoi.", [{ revele: 1 }])),
    op("Partager votre repas", dit("Il pleure un peu. Il vous donne ce qu’il cachait.", [{ objet: 1 }, bien(1)]), { si: { tag: "vivres" }, prend: "vivres" }),
  ) },
  { id: "enfant", titre: "La petite voix", lieu: "puits", cat: "dilemme", recit: "Du fond du puits, une petite voix demande si quelqu’un peut l’aider à remonter. Elle est très polie. Elle est très au fond.", noeud: choix(
    op("Descendre la corde", dit("C’était un enfant. Un vrai. Il connaît tous les passages.", [{ avance: 1 }, bien(1)]), { si: { tag: "corde" }, prend: "corde" }),
    op("Descendre soi-même", jet("volontaire", "FR", 2, dit("C’était un enfant. Un vrai. Il avait gardé quelque chose de brillant.", [{ objet: 1 }]), { rate: [mal(2)], non: dit("Au fond, il n’y avait qu’un écho. Il apprend vite.", [mal(1)]) })),
    op("Continuer", dit("La voix dit : « Tant pis. » Beaucoup plus près.", [{ mal: "maudit", n: 1, a: "tous" }])),
  ) },
  { id: "noces", titre: "Le banquet", lieu: "trone", cat: "dilemme", recit: "Un banquet. Les plats fument, les chaises sont tirées. Il y a exactement le nombre d’assiettes.", noeud: choix(
    op("Manger", jet("chacun", "S", 1, dit("C’était bon. Personne ne demande depuis quand c’était servi.", [bien(2)]), { rate: [{ mal: "poison", n: 3, a: "rates" }] })),
    op("Fouiller sous la table", jet("ouvre", "R", 2, dit("Quelqu’un y a laissé ses affaires, et une chaussure.", [{ objet: 1 }]), { rate: [mal(1)] })),
    op("Refuser poliment", dit("Les chaises se rangent. C’est vexé, une chaise.")),
  ) },
  { id: "balance", titre: "La balance", lieu: "sanctuaire", cat: "dilemme", recit: "Une grande balance. Sur un plateau, la sortie. Sur l’autre, rien, pour l’instant.", noeud: choix(
    op("Donner du sang", dit("La balance descend. La lumière aussi.", [mal(2, "tous"), { avance: 2 }])),
    op("Donner un objet", dit("La balance hésite, puis s’incline.", [{ avance: 1 }]), { si: { sac: true }, prend: "*" }),
    op("Ne rien donner", dit("Elle reste où elle est. Vous aussi, un moment.", [mal(1, "hasard")])),
  ) },
  { id: "jumelles", titre: "Les deux portes", lieu: "miroirs", cat: "risque", recit: "Deux portes identiques. Sur la première : « Pas celle-ci. » Sur la seconde : « Elle ment. »", noeud: choix(
    op("La première", jet("ouvre", "SR", 1, dit("Une réserve. L’écriteau était là pour les curieux.", [{ objet: 1 }]), { non: dit("L’écriteau disait vrai.", undefined, lutte([["armure"]])) })),
    op("La seconde", jet("ouvre", "FS", 1, dit("Un raccourci.", [{ avance: 1 }]), { non: dit("Elle mentait. L’autre aussi.", [mal(1, "tous")]) })),
  ) },
  // --- Strength, cunning, wisdom
  { id: "herse", titre: "La herse", lieu: "armurerie", cat: "force", recit: "Une herse. Elle pèse ce que pèsent les herses. De l’autre côté, il fait un peu moins noir.", noeud: jet("groupe", "F", 3, dit("Elle monte. Elle retombe derrière vous, pour l’élégance."), { par: 1.5, rate: [mal(1, "fort")], non: dit("Vous êtes passés dessous. L’un après l’autre. Assez vite.", [mal(1, "tous")]) }) },
  { id: "traversee", titre: "Le pont de corde", lieu: "pont", cat: "ruse", recit: "Un pont, des planches, un gouffre. Dans cet ordre, si possible.", noeud: choix(
    op("Traverser lentement", jeu("equilibre", 2, dit("De l’autre côté, vous regardez en bas. Il ne fallait pas."), dit("Une planche a cédé. Puis trois.", [mal(2, "tous")]))),
    op("Tendre une corde", dit("Une corde, deux nœuds, aucun mort.", [bien(1)]), { si: { tag: "corde" }, prend: "corde" }),
    op("Sauter", jet("chacun", "FRD", 1, dit("Vous êtes tous retombés du bon côté. Enfin, d’un côté."), { rate: [mal(2, "rates")] })),
  ) },
  { id: "autel", titre: "L’autel", lieu: "sanctuaire", cat: "sagesse", recit: "Un autel, une inscription : « Agenouillez-vous. » Dessous, plus petit : « Pas tous. »", noeud: jet("volontaire", "S", 3, dit("Une chaleur monte de la pierre. Les plaies se referment.", [bien(3)]), { rate: [mal(1)], non: dit("La pierre a pris ce qu’elle voulait.", [{ mal: "maudit", n: 2 }]) }) },
  { id: "tapisserie", titre: "Le passage", lieu: "galerie", cat: "ruse", recit: "Une tapisserie. La scène de chasse a changé depuis que vous êtes entrés : le cerf regarde le mur du fond.", noeud: jet("groupe", "R", 2, dit("Derrière la tapisserie, un passage. Le cerf avait raison.", [{ avance: 1 }]), { par: 1, rate: [mal(1, "hasard")], non: dit("Vous avez fouillé tous les murs. Il en restait un.") }) },
  { id: "forge", titre: "La forge", lieu: "armurerie", cat: "force", recit: "Une forge encore chaude. Le forgeron n’est pas loin. Il y en a même partout.", noeud: choix(
    op("Battre le fer", jet("volontaire", "F", 2, dit("Ce n’est pas droit. Mais ça coupe.", [{ objet: 1 }]), { rate: [mal(1)] })),
    op("Réparer pour de bon", dit("Un vrai travail de professionnel. Ça se voit au silence.", [{ objet: 2 }]), { si: { heros: "forgeron" } }),
  ) },
  { id: "potion", titre: "Le chaudron", lieu: "laboratoire", cat: "risque", recit: "Un chaudron bout tout seul. Une louche. Une étiquette : « Remuer », et rien d’autre.", noeud: choix(
    op("Boire", jet("volontaire", "D", 1, dit("C’est bleu à l’intérieur. Vous aussi. Vous êtes en pleine forme.", [bien(5, "ouvre"), { mal: "beni", n: 1 }]), { non: dit("Ça pique, puis ça ne pique plus. C’est ça, l’inquiétant.", [mal(2)]) })),
    op("Lire la recette d’abord", dit("Il manquait juste une feuille de menthe.", [bien(3)]), { si: { heros: "alchimiste" } }),
    op("Remplir une fiole", jet("ouvre", "R", 2, dit("Elle tient. Pour l’instant.", [{ donne: "soin" }]), { rate: [mal(1)] })),
  ) },
  // --- Finds, rest, curses
  { id: "tresorerie", titre: "La salle du trésor", lieu: "catacombes", cat: "tresor", recit: "De l’or, jusqu’aux genoux. Ce ne sont pas les vôtres. Il y a d’autres genoux.", noeud: choix(
    op("Prendre une chose, et partir", dit("Vous n’avez pas été gourmands. Quelqu’un, dans l’ombre, semble déçu.", [{ objet: 1 }])),
    op("Se servir", jet("chacun", "RD", 1, dit("Les poches sont pleines.", [{ objet: 2 }]), { rate: [mal(2, "rates")], tous: true, non: dit("Quelqu’un a fait tomber une assiette. Une seule. Tout le monde l’a entendue.", [{ objet: 1 }], lutte([["servant", 2]], { butin: false })) })),
  ) },
  { id: "source", titre: "La source", lieu: "puits", cat: "soin", recit: "Une source claire. C’est louche. Mais elle est claire.", noeud: choix(
    op("Boire chacun son tour", dit("De l’eau. Juste de l’eau. On avait oublié.", [bien(2)])),
    op("Tout laisser au plus blessé", dit("Il a tout bu. Il a bien fait.", [bien(6, "faible"), { guerit: 1, a: "faible" }])),
  ) },
  { id: "paillasse", titre: "Le dortoir des gardes", lieu: "cellules", cat: "soin", recit: "Des lits. De vrais lits. Ils sont faits. Ils sont encore tièdes.", noeud: choix(
    op("Dormir un peu", jet("ouvre", "RD", 1, dit("Une heure de sommeil. Personne n’est venu.", [bien(3)]), { non: dit("La relève est arrivée. Elle voulait ses lits.", [bien(1)], lutte([["sergent"]])) })),
    op("Monter la garde", dit("Chacun dort un œil sur deux.", [bien(1)])),
  ) },
  { id: "poupee", titre: "La poupée", lieu: "galerie", cat: "malediction", recit: "Une poupée, assise au milieu du couloir. Elle porte la même chemise que l’un de vous. Elle a la même déchirure.", noeud: choix(
    op("La brûler", dit("Elle n’a rien dit. Celui qui lui ressemblait, si.", [mal(3, "hasard")]), { si: { tag: "lumiere" } }),
    op("La recoudre", jet("volontaire", "RS", 2, dit("La déchirure se referme. Les deux.", [bien(3, "faible")]), { rate: [mal(1)], non: dit("Vous avez cousu quelqu’un d’autre.", [{ mal: "maudit", n: 2, a: "hasard" }]) })),
    op("L’enjamber", dit("Elle a tourné la tête. Juste la tête.", [{ mal: "maudit", n: 2 }])),
  ) },
  { id: "fresque", titre: "Le nom des morts", lieu: "catacombes", cat: "malediction", recit: "Un mur de noms. Le dernier n’est pas fini. Le ciseau grave encore, et il commence par la bonne lettre.", noeud: jet("ouvre", "S", 2, dit("Vous avez ajouté une lettre. Ce n’est plus vous. C’est un certain Bernarde.", [{ mal: "beni", n: 1 }]), { rate: [mal(1)], non: dit("Le nom est complet. La fièvre aussi.", [{ mal: "maudit", n: 3 }, { mal: "poison", n: 2 }]) }) },
];
