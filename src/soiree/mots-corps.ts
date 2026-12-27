// The games where the telephone films the other from head to toe.
import type { Pose } from "./pantin";

/** What the hole in the wall looks like. Arm and forearm, left then right; thigh and shin, left then right; how the trunk leans. */
export const POSES: { mot: string; p: Pose; dur?: true }[] = [
  { mot: "L’avion", p: [-90, -90, 90, 90, -6, -4, 6, 4, 0] },
  { mot: "Le grand Y", p: [-145, -150, 145, 150, -6, -4, 6, 4, 0] },
  { mot: "La star du disco", p: [-48, 42, 142, 144, -34, -22, 34, 22, -16] },
  { mot: "Le cactus", p: [-90, 180, 90, 180, -5, -3, 5, 3, 0] },
  { mot: "La statue de la Liberté", p: [-32, 60, 172, 176, -5, -3, 5, 3, 0] },
  { mot: "Le policier", p: [-90, -90, 90, 180, -8, -4, 8, 4, 0] },
  { mot: "L’étoile de mer", p: [-128, -130, 128, 130, -30, -30, 30, 30, 0] },
  { mot: "La théière", p: [-48, 44, 112, 158, -8, -4, 8, 4, 0] },
  { mot: "L’Égyptien", p: [-90, 0, 90, 180, -8, -4, 8, 4, 0], dur: true },
  { mot: "Le flamant", p: [-82, -88, 82, 88, -2, 0, 58, -34, 0], dur: true },
  { mot: "Le crabe", p: [-88, -170, 88, 170, -46, -4, 46, 4, 0], dur: true },
  { mot: "La tour de Pise", p: [-120, -150, 120, 90, -4, -4, 8, 4, 24], dur: true },
  { mot: "Le plongeon", p: [128, 126, 150, 148, -10, -4, 10, 4, 26], dur: true },
  { mot: "La danseuse", p: [-150, 165, 150, -165, -4, -2, 62, -28, 0], dur: true },
];
/** What Marcel asks for: the way to check it is in the same order, in `juges.ts`. */
export const ORDRES = ["Les mains en l’air", "Un seul bras en l’air", "Accroupi !", "Les mains sur la tête", "Les bras en croix", "Sur une patte", "Les mains sur les hanches", "Les jambes écartées", "Penché sur le côté", "Montre tes muscles"] as const;
export const DIT_CORPS = {
  statues: ["Un mur arrive. Il est en mousse. Enfin, je crois. L'un filme, l'autre passe dans le trou.", "Prenez la forme du trou. Sinon, c'est le trou qui prend la vôtre.", "Un filme, un se tord. Moi, je compte les morceaux."],
  jacques: ["Marcel a dit ! Si je ne dis pas « Marcel a dit », on ne bouge pas. Ma mère faisait pareil.", "Faites ce que je dis. Mais seulement si je dis que je le dis. C'est clair ?", "Obéissez-moi. Sauf quand il ne faut pas."],
  limbo: ["Limbo ! Sous la barre, sans toucher le sol. Le dos vous écrira demain.", "Plus bas ! Plus bas ! La barre ne juge pas. Moi, si.", "Une barre, deux genoux, zéro dignité. Limbo !"],
  cadre: ["Reculez. Je veux voir les pieds. C'est professionnel.", "On cadre l'artiste, de la tête aux pieds.", "Encore un pas en arrière. Attention à la table basse."],
  cadre_non: ["Je ne vois personne. Allumez une lampe. Ou venez.", "Ce que je vois là, c'est un radiateur."],
  mur_oui: ["Ça passe !", "Comme dans du beurre !", "Pile dans le trou !", "Quelle souplesse ! J'ai mal pour vous."],
  mur_non: ["Splatch !", "Le mur a gagné.", "Et un poster. Un !", "Il reste une chaussure."],
  jac_dit: ["Marcel a dit...", "Marcel... a dit...", "Alors, Marcel a dit..."],
  jac_piege: ["Je n'ai pas dit « Marcel a dit » !", "Piège ! Il est vieux, mais il marche toujours.", "Qui vous a demandé quelque chose ?"],
  jac_sage: ["Bien vu. On ne m'écoute pas comme ça.", "Pas bougé ! Un vrai menhir."],
  jac_ordre: ["Les mains en l'air !", "Un bras en l'air ! Un seul !", "Accroupi !", "Les mains sur la tête !", "Les bras en croix !", "Sur une patte !", "Les mains sur les hanches !", "Les jambes écartées !", "Penché sur le côté !", "Montre tes muscles !"],
  limbo_oui: ["Dessous ! Quelle anguille !", "Ça passe ! Au ras du nombril !", "Mais où sont passés vos os ?"],
  limbo_non: ["La barre a gagné.", "Clong. C'était le front, ça ?", "On appelle un ostéopathe ?"],
} as const;
