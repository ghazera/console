// The seven of them. Names, colours, and the one thing each can do that the others cannot.
export type BanditId = "fantome" | "tireur" | "dame" | "corbeau" | "cogneur" | "voltige" | "docteur";
export interface Bandit { nom: string; c: string; /** The same, for dark grounds. */ clair: string; dit: string; don: string; mot: string; prime: string; h: number }
export const BANDITS: Record<BanditId, Bandit> = {
  fantome: { nom: "Le Fantôme", c: "#3d3a4a", clair: "#b9b4d0", dit: "Personne ne l’a vu. Lui non plus.", don: "Au premier tour de la manche, votre carte peut se jouer cachée.", mot: "Première carte cachée", prime: "Vif, mort, ou entre les deux", h: 1.84 },
  tireur: { nom: "Le Tireur", c: "#c4552d", clair: "#f08a52", dit: "Il a raté son mariage. C’est la seule fois.", don: "Votre balle repousse sa cible d’un wagon.", mot: "Ses balles repoussent", prime: "Vif, et de dos", h: 1.8 },
  dame: { nom: "La Dame", c: "#9c2447", clair: "#ee6f8f", dit: "Tout le monde lui tient la porte, même les gendarmes.", don: "On ne peut pas vous viser, ni vous frapper, s’il y a quelqu’un d’autre à portée.", mot: "Visée en dernier", prime: "Vive, avec ses gants", h: 1.74 },
  corbeau: { nom: "Le Corbeau", c: "#2f6f78", clair: "#6cc3cc", dit: "Il porte le deuil de ses deux prochains clients.", don: "Vous pouvez tirer à travers le toit, dans votre propre wagon.", mot: "Tire à travers le toit", prime: "Mort, il l’est déjà un peu", h: 1.92 },
  cogneur: { nom: "Le Cogneur", c: "#5f7d2e", clair: "#a9cc62", dit: "Il a serré la main d’un cheval. Le cheval s’en souvient.", don: "D’un coup de poing, vous pouvez garder la bourse qui tombe.", mot: "Garde la bourse qui tombe", prime: "Vif. À plusieurs.", h: 1.98 },
  voltige: { nom: "La Voltige", c: "#d49a1f", clair: "#ffd25e", dit: "Renvoyée du cirque : elle montait plus haut que le chapiteau.", don: "En changeant d’étage, vous pouvez passer au wagon d’à côté.", mot: "Change d’étage en diagonale", prime: "Vive, si on l’attrape", h: 1.66 },
  docteur: { nom: "Le Docteur", c: "#3f62a8", clair: "#7fa6f0", dit: "Il a perdu son diplôme au poker. Il en a gagné trois autres.", don: "Vous commencez chaque manche avec une carte de plus.", mot: "Une carte de plus", prime: "Vif : il a encore des patients", h: 1.8 },
};
/** Where everybody is on the same side, three of them need another talent. */
export const DONS_COOP: Partial<Record<BanditId, string>> = { fantome: "Le marshal ne vous tire pas dessus : il ne vous a pas vu.", dame: "Les gardes ne vous tirent pas dessus.", cogneur: "Un garde sur votre chemin finit au tapis, sans une balle.", tireur: "Un garde que vous touchez reste au tapis une manche de plus." };
export const MOTS_COOP: Partial<Record<BanditId, string>> = { fantome: "Le marshal le rate toujours", dame: "Les gardes la saluent", cogneur: "Assomme les gardes", tireur: "Endort les gardes longtemps" };
export const LISTE_B = Object.keys(BANDITS) as BanditId[];
/** The official game for two sets these three apart, and gives each of them one of the others. */
export const A_PART: readonly BanditId[] = ["fantome", "docteur", "dame"], AVEC: readonly BanditId[] = ["corbeau", "tireur", "cogneur"];
