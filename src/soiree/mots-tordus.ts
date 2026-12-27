// One more rule, on top of the others: what makes an old game a new one.
import type { Ronde } from "./textes";

/** `ou`: where it makes sense. A finger, a voice, or anywhere. `dur`: not on a quiet evening. */
export interface Tordu {
  mot: string;
  ou: "doigt" | "voix" | "tout";
  dur?: true;
  epice?: true;
}
export const TORDUS: Tordu[] = [
  { mot: "De l’autre main", ou: "doigt" },
  { mot: "Au petit doigt", ou: "doigt" },
  { mot: "Main dans la main", ou: "doigt" },
  { mot: "Une main sur la tête", ou: "doigt" },
  { mot: "Un œil fermé", ou: "doigt" },
  { mot: "Avec le nez", ou: "doigt" },
  { mot: "En chuchotant", ou: "voix" },
  { mot: "Avec un accent", ou: "voix" },
  { mot: "En chantant", ou: "voix" },
  { mot: "Comme au théâtre", ou: "voix" },
  { mot: "La langue dehors", ou: "voix" },
  { mot: "Coin à chaque phrase", ou: "voix" },
  { mot: "En se vouvoyant", ou: "voix" },
  { mot: "Ni oui, ni non", ou: "voix" },
  { mot: "En colère", ou: "voix" },
  { mot: "Sur une patte", ou: "tout", dur: true },
  { mot: "Un genou à terre", ou: "tout", dur: true },
  { mot: "Épaule contre épaule", ou: "tout" },
  { mot: "Interdit de sourire", ou: "tout" },
  { mot: "Sans montrer les dents", ou: "tout" },
  { mot: "Un bisou par erreur", ou: "tout" },
  { mot: "Rire de méchant", ou: "tout" },
  { mot: "Tout au ralenti", ou: "tout" },
  { mot: "Joue contre joue", ou: "tout" },
  { mot: "Main sur son genou", ou: "tout", epice: true },
  { mot: "Regard de braise", ou: "tout", epice: true },
];
export const DIT_TORDUS = {
  // Same order as above: each one is called by its number.
  tordu: [
    "Petite règle en plus : de l'autre main. L'autre. Non, l'autre.",
    "Et au petit doigt, uniquement. On reste distingués.",
    "Et vous vous tenez la main. Ça en laisse une chacun, j'ai compté.",
    "Et une main sur la tête, tout du long. Pour garder les idées.",
    "Et un œil fermé. Le même que moi. Le bon.",
    "Et vous jouez avec le nez. Désinfectez le nez.",
    "Et tout en chuchotant. Les voisins dorment. Ou alors ils écoutent.",
    "Et avec un accent ! N'importe lequel, mais on le tient jusqu'au bout.",
    "Et tout ce que vous dites, vous le chantez.",
    "Et on déclame ! Comme au théâtre. Chaque mot est une tragédie.",
    "Et la langue dehors. Tout le temps. Oui, même pour parler. Surtout pour parler.",
    "Et chaque phrase se termine par coin. C'est clair ? Coin.",
    "Et on se vouvoie. On s'appelle Excellence. Un peu de tenue.",
    "Et interdit de dire oui, ou non. C'est compris ? Raté.",
    "Et tout le monde est très, très fâché. Pour rien. Comme en voiture.",
    "Et sur une patte. Comme moi. Vous allez voir, c'est l'enfer.",
    "Et un genou à terre. Attention, ça peut ressembler à une demande.",
    "Et épaule contre épaule. Si ça se décolle, je le saurai.",
    "Et interdit de sourire. C'est un enterrement. Celui de votre dignité.",
    "Et sans montrer les dents. Lèvres rentrées. Voilà. Magnifique.",
    "Et à chaque erreur, un bisou. Vous allez faire exprès, je vous vois venir.",
    "Et à chaque réussite, un rire de méchant. Profond. Du ventre.",
    "Et tous vos gestes au ralenti. Comme dans un film très cher.",
    "Et joue contre joue. Je ne regarde pas. Je regarde.",
    "Et une main sur le genou de l'autre. Le genou. On a dit le genou.",
    "Et on ne se quitte pas des yeux, avec le regard de braise. Attention aux rideaux.",
  ],
  tordu_qui: ["Alors ? Quelqu'un a triché ? Dénoncez. C'est anonyme. Vous êtes deux.", "C'est l'heure de la délation. Un petit geste civique.", "Vous avez respecté la règle en plus ? Moi, j'ai vu des choses."],
  tordu_oui: ["Dénoncé ! L'amour est mort.", "Merci pour cette belle lâcheté.", "Balancé sans trembler ! Vous feriez un bon voisin."],
  tordu_deux: ["Vous vous dénoncez tous les deux. C'est beau, la confiance.", "Double dénonciation ! On devrait vous étudier."],
  tordu_non: ["Personne ? Comme c'est loyal. Comme c'est louche.", "Deux innocents. Je n'y crois pas une seconde."],
  tordu_calin: ["Coupable ! La peine : un câlin de cinq secondes. Appliquez.", "Le tribunal ordonne un câlin. Immédiat. Avec les bras."],
} as const;

/** Where a finger is enough, and where one has to speak. Nowhere else: a camera or a microphone has rules of its own. */
const DOIGT: Ronde[] = ["telepathie", "nous", "flan", "philo", "louche", "dessin", "monstre", "souffle", "cartes", "nenuphars", "memory", "ardoise", "fringale", "roule", "colonel", "buffet", "western", "sumo", "saucisson", "escargots", "intrus", "vannes", "episode", "pong", "goutte", "connais", "secondes"];
const VOIX: Ronde[] = ["shaker", "bombe", "labyrinthe", "detecteur", "question", "coussin", "patate", "enchere", "front", "flan", "philo", "louche", "envers"];
/** Both eyes are on the paper, or both hands are busy: a nose would not do. */
const NEZ: Ronde[] = ["telepathie", "nous", "flan", "philo", "connais", "cartes"];
export const possibles = (r: Ronde, nuage: boolean, epice: boolean) => TORDUS.filter((t) => ((t.ou !== "voix" && DOIGT.includes(r)) || (t.ou !== "doigt" && VOIX.includes(r))) && !(t.dur && nuage) && !(t.epice && !epice) && !(t.mot === "Avec le nez" && !NEZ.includes(r)) && !(t.mot === "Regard de braise" && r !== "question" && r !== "detecteur" && r !== "coussin"));
