// Twelve evenings in Saint-Glinglin, with holes in them. What goes in the holes comes from the sofa.
import type { Lieu, Qui, Tableau } from "./papier";

export interface Case {
  q: string;
  /** Shown as an example, then given to whoever has no idea, then used if nothing comes. */
  ex: readonly [string, string, string];
}
/** `voix`: the one who tells the story. */
export type Replique = readonly [Qui | "voix", string];
export interface Plan {
  ou: Lieu;
  qui: Tableau["qui"];
  trucs?: Tableau["trucs"];
  dit: readonly Replique[];
}
export interface Episode {
  titre: string;
  cases: readonly (keyof typeof CASES)[];
  plans: readonly Plan[];
}
export const CASES = {
  animal: { q: "Un animal, avec «\u00a0un\u00a0» ou «\u00a0une\u00a0»", ex: ["une loutre", "un ornithorynque", "une chèvre enceinte"] },
  objet: { q: "Un objet, avec «\u00a0un\u00a0» ou «\u00a0une\u00a0»", ex: ["un tire-bouchon", "une ventouse", "un moule à gaufres"] },
  plat: { q: "Un plat, avec «\u00a0un\u00a0» ou «\u00a0une\u00a0»", ex: ["une raclette", "un gratin de lundi", "une choucroute froide"] },
  metier: { q: "Un métier, sans «\u00a0un\u00a0»", ex: ["plombier", "dresseur de moules", "contrôleur de train"] },
  lieu: { q: "Un endroit, avec « à » ou « chez »", ex: ["chez le coiffeur", "à la préfecture", "chez ma belle-mère"] },
  corps: { q: "Un morceau du corps, avec « le » ou « la »", ex: ["le genou", "la moustache", "le gros orteil"] },
  cri: { q: "Un cri de guerre", ex: ["Banzaï !", "À table !", "Rendez-moi mon dentier !"] },
  nombre: { q: "Un nombre idiot", ex: ["quarante-douze", "huit et demi", "un milliard"] },
  verbe: { q: "Un verbe", ex: ["ronfler", "éplucher des oignons", "danser la polka"] },
  prenom: { q: "Un prénom que plus personne ne donne", ex: ["Gontran", "Adalbert", "Cunégonde"] },
  excuse: { q: "Une excuse bidon", ex: ["j'avais piscine", "le chien l'a mangé", "c'était la pleine lune"] },
  liquide: { q: "Quelque chose qui se boit, avec « du » ou « de la »", ex: ["du pastis", "de la soupe froide", "de l'eau de moules"] },
  adjectif: { q: "Un adjectif", ex: ["mou", "légèrement moisi", "majestueux"] },
  chanson: { q: "Un titre de chanson qui n'existe pas", ex: ["« Mon slip est parti »", "« Ne me coiffe pas »", "« Allô Gérard »"] },
  insulte: { q: "Une insulte de grand-mère", ex: ["Espèce de courgette !", "Vieux paillasson !", "Tête de flan !"] },
  odeur: { q: "Une odeur, avec « le » ou « la »", ex: ["la chaussette tiède", "le chien mouillé", "le vestiaire du mardi"] },
  nuit: { q: "Ce que quelqu'un fait la nuit, avec « vous »", ex: ["vous parlez à l'aspirateur", "vous comptez vos fourchettes", "vous dansez avec le manteau"] },
  mot: { q: "Un mot qui n'existe pas, avec « le » ou « la »", ex: ["la flouquine", "le schmurtz", "la glaviole"] },
} satisfies Record<string, Case>;
const P = (ou: Lieu, qui: Tableau["qui"], dit: readonly Replique[], trucs?: Tableau["trucs"]): Plan => ({ ou, qui, dit, trucs }), T = { tourne: true };
/** Never move one: what has been seen goes by its place. */
export const EPISODES: readonly Episode[] = [
  { titre: "Le trou du rond-point", cases: ["nombre", "objet", "odeur", "animal", "cri", "prenom", "metier", "mot"], plans: [
    P("rondpoint", [["maire", 420], ["mamie", 880, T], ["gamin", 1190, T]], [["maire", "Mes chers Glinglinois ! Un trou est apparu cette nuit. Il fait {nombre} mètres."], ["mamie", "Moi, j'y ai perdu {objet}."], ["gamin", "Et ça sent {odeur}."]], [["cone", 640, 850, 1.7]]),
    P("rondpoint", [["gendarme", 480, { joie: -0.6 }], ["maire", 1130, T]], [["gendarme", "J'ai envoyé {animal} en éclaireur. On a juste entendu : « {cri} »"], ["maire", "Qui était ce héros ?"], ["gendarme", "On l'appelait {prenom}. Dans le civil, {metier}."]], [["cone", 760, 850, 1.7], ["cone", 880, 850, 1.7]]),
    P("place", [["pigeon", 520, { joie: 1 }], ["maire", 1100, T]], [["pigeon", "C'est moi qui creuse. Je cherche {mot}."], ["maire", "Et alors ?"], ["pigeon", "C'était dans ma poche."], ["voix", "Le trou a été inauguré samedi."]]),
  ] },
  { titre: "Le docteur a une nouvelle", cases: ["animal", "corps", "adjectif", "plat", "liquide", "verbe", "nombre", "excuse"], plans: [
    P("hopital", [["docteur", 470, { joie: 1 }], ["tonton", 1120, { ...T, joie: -0.7 }]], [["docteur", "J'ai vos radios. Vous avez {animal} dans {corps}."], ["tonton", "C'est grave ?"], ["docteur", "C'est surtout {adjectif}."]]),
    P("hopital", [["tonton", 470], ["docteur", 1120, T]], [["tonton", "J'ai pourtant mangé léger : {plat}, et {liquide}."], ["docteur", "À midi ?"], ["tonton", "Non, en me levant."], ["docteur", "Il va falloir {verbe}. {nombre} fois par jour."]]),
    P("place", [["mamie", 470, { joie: -0.7 }], ["docteur", 1110, T]], [["mamie", "Dites, vous l'avez, votre diplôme ?"], ["docteur", "Oui, mais {excuse}."], ["voix", "Le patient va bien. {animal} aussi."]]),
  ] },
  { titre: "Le mariage de Raymonde", cases: ["prenom", "metier", "lieu", "insulte", "objet", "chanson", "animal", "cri"], plans: [
    P("salle", [["cure", 760, { joie: 0.6 }], ["vache", 430, { joie: 1 }], ["tonton", 1190, T]], [["cure", "Nous sommes réunis pour unir Raymonde et {prenom}, {metier}."], ["vache", "Meuh."], ["cure", "Elle dit oui. Elle veut vivre {lieu}."]], [["coeur", 800, 330, 1.6]]),
    P("salle", [["mamie", 430, { joie: -1 }], ["cure", 800], ["gendarme", 1170, T]], [["mamie", "Je m'oppose ! Il m'a dit : « {insulte} »"], ["cure", "Et vous, mon adjudant ?"], ["gendarme", "Moi, il m'a volé {objet}."], ["cure", "Musique ! C'est {chanson}."]]),
    P("champ", [["vache", 620, { joie: 1 }], ["cure", 1130, T]], [["voix", "Les invités avaient fait un cadeau : {animal}."], ["vache", "{cri}"], ["cure", "C'était son premier mot."]], [["gateau", 380, 850, 2]]),
  ] },
  { titre: "Réunion de parents d’élèves", cases: ["verbe", "nombre", "excuse", "animal", "mot", "adjectif", "objet", "lieu"], plans: [
    P("salle", [["coach", 440], ["gamin", 860, { joie: -0.5 }], ["boulangere", 1190, T]], [["coach", "Épreuve du jour : {verbe}. Titouan-Enzo a eu {nombre} sur vingt."], ["gamin", "C'est normal, {excuse}."], ["coach", "Et il a amené {animal} en classe."]]),
    P("salle", [["gamin", 560, { joie: 1 }], ["boulangere", 1120, T]], [["gamin", "C'était pour l'exposé sur {mot}."], ["boulangere", "Chez nous, il est {adjectif}."], ["gamin", "Et la maîtresse, elle, elle a {objet} dans son sac."]]),
    P("place", [["gendarme", 470], ["stagiaire", 1130, T]], [["gendarme", "On a retrouvé la maîtresse."], ["stagiaire", "Où ça ?"], ["gendarme", "{lieu}. Elle refuse de revenir."], ["voix", "Il passe en classe supérieure. Personne n'ose le garder."]]),
  ] },
  { titre: "Ils viennent d’ailleurs", cases: ["plat", "objet", "cri", "nombre", "corps", "metier", "animal", "adjectif"], plans: [
    P("place", [["maire", 400, { joie: 1 }], ["gendarme", 1230, T]], [["maire", "Bienvenue sur Terre ! Voici {plat}, et {objet}."], ["voix", "La créature répond : « {cri} »"], ["gendarme", "Ça veut dire « bonjour ». Ou « j'ai faim »."]], [["soucoupe", 820, 560, 2.4]]),
    P("hopital", [["docteur", 470], ["mamie", 1130, { ...T, joie: 1 }]], [["docteur", "Ils ont {nombre} jambes. Et pour {corps}, ils s'arrangent entre eux."], ["mamie", "J'en veux un ! Celui-là, il est {metier}, ça se voit."], ["docteur", "Il est surtout {adjectif}, madame."]]),
    P("lune", [["pigeon", 500, { joie: 1 }], ["maire", 1120, { ...T, joie: -0.8 }]], [["pigeon", "Au fond, ils voulaient juste {animal}."], ["maire", "Et ils sont repartis avec quoi ?"], ["pigeon", "Le rond-point."], ["voix", "On ne l'a jamais regretté."]], [["soucoupe", 830, 420, 1.8]]),
  ] },
  { titre: "Chez Bernard, on mange", cases: ["animal", "plat", "odeur", "liquide", "nombre", "objet", "insulte", "excuse"], plans: [
    P("cuisine", [["boulangere", 470, { joie: -0.7 }], ["tonton", 1130, { ...T, joie: 1 }]], [["boulangere", "Garçon ! Il y a {animal} dans mon assiette."], ["tonton", "C'est le plat du jour : {plat}."], ["boulangere", "Ça sent {odeur}."]]),
    P("cuisine", [["tonton", 470, { joie: 1 }], ["boulangere", 1130, T]], [["tonton", "Avec ça, je conseille {liquide}. Pressé par mes pieds."], ["boulangere", "Et ça fait combien ?"], ["tonton", "{nombre} euros. Et je vous rends {objet}."]]),
    P("hopital", [["boulangere", 520, { plat: 0.8, joie: -1 }], ["tonton", 1130, T]], [["boulangere", "{insulte}"], ["tonton", "C'est pas moi, {excuse}."], ["voix", "Le guide lui a mis deux étoiles. Une par survivant."]]),
  ] },
  { titre: "Les obsèques de Firmin", cases: ["verbe", "animal", "adjectif", "objet", "chanson", "cri", "lieu", "prenom"], plans: [
    P("champ", [["cure", 420, { joie: -0.6 }], ["mamie", 1080, T], ["stagiaire", 1330, T]], [["cure", "Il aimait {verbe}. Il aimait aussi {animal}."], ["mamie", "C'était un homme {adjectif}."], ["stagiaire", "Il me devait {objet}."]], [["cercueil", 760, 850, 2.3]]),
    P("champ", [["coach", 380], ["maire", 780, { joie: 1 }, 1.75, 730], ["mamie", 1190, { ...T, joie: -1 }]], [["coach", "Une chanson, choisie par le défunt : {chanson}."], ["maire", "{cri}"], ["mamie", "Firmin ! Tu n'es pas mort ?"], ["maire", "Non. Je faisais la sieste {lieu}."]], [["cercueil", 760, 850, 2.3]]),
    P("champ", [["cure", 460], ["gendarme", 1130, T]], [["cure", "Bon. On l'enterre quand même ?"], ["gendarme", "On a payé les petits fours."], ["voix", "Repose en paix, {prenom}. Enfin, Firmin."]], [["cercueil", 790, 850, 2.3]]),
  ] },
  { titre: "Mamie fait le buzz", cases: ["nombre", "corps", "objet", "mot", "cri", "animal", "nuit", "metier"], plans: [
    P("cuisine", [["stagiaire", 440], ["mamie", 1130, { ...T, joie: 1 }]], [["stagiaire", "Mamie ! Tu as {nombre} abonnés ?"], ["mamie", "Je leur montre {corps}. Ils en redemandent."], ["stagiaire", "Et tu leur vends {objet} ?!"]]),
    P("cuisine", [["mamie", 480, { joie: 1 }], ["coach", 1120, T]], [["mamie", "Et aussi {mot}. Moins vingt pour cent, avec le code « {cri} »"], ["coach", "La marque vous adore ! Pour la suite, il leur faut {animal}."], ["mamie", "J'ai ça au congélateur."]]),
    P("place", [["gendarme", 470], ["mamie", 1120, T]], [["gendarme", "Madame, on sait tout. La nuit, {nuit}."], ["mamie", "C'est pour mon public."], ["voix", "Elle a été élue {metier} de l'année."]]),
  ] },
  { titre: "La fusée municipale", cases: ["objet", "nombre", "verbe", "plat", "lieu", "cri", "excuse", "animal"], plans: [
    P("place", [["maire", 420, { joie: 1 }], ["gamin", 1180, T]], [["maire", "Grâce à vos impôts, et avec {objet}, Saint-Glinglin part dans l'espace !"], ["gamin", "On décolle quand ?"], ["maire", "Dans {nombre} secondes. Quelqu'un sait {verbe} ?"]], [["fusee", 800, 830, 2.7]]),
    P("lune", [["boulangere", 470, { joie: -0.6 }], ["gendarme", 1130, T]], [["boulangere", "Allô la Terre ? On a oublié {plat}."], ["gendarme", "Demi-tour ! On se gare {lieu}."], ["boulangere", "Attendez. Il y a quelqu'un."]], [["fusee", 810, 830, 2.2, 0.2]]),
    P("lune", [["pigeon", 500, { joie: 1 }], ["maire", 1130, { ...T, joie: -0.8 }]], [["pigeon", "{cri}"], ["maire", "Que faites-vous sur ma lune ?"], ["pigeon", "Je suis parti plus tôt, {excuse}."], ["voix", "Un petit pas pour l'homme. Un grand pas pour {animal}."]]),
  ] },
  { titre: "Le casse du siècle", cases: ["objet", "nombre", "animal", "prenom", "metier", "verbe", "odeur", "cri"], plans: [
    P("cuisine", [["cure", 470], ["vache", 1080, { ...T, joie: 0.6 }]], [["cure", "Chut ! Moi, je prends {objet}."], ["vache", "Et moi, {nombre} camemberts."], ["cure", "On avait dit : discrets. Et toi, tu amènes {animal} !"]]),
    P("cuisine", [["mamie", 420, { joie: -0.8 }], ["vache", 860, T], ["cure", 1210, T]], [["mamie", "Qui est là ?"], ["vache", "Personne. Juste {prenom}, {metier}."], ["mamie", "À trois heures du matin ?"], ["cure", "On passait pour {verbe}, madame."]]),
    P("tribunal", [["gendarme", 440], ["cure", 900, { joie: -1 }], ["vache", 1210, { ...T, joie: -1 }]], [["gendarme", "On vous a retrouvés à l'odeur : {odeur}."], ["cure", "{cri}"], ["voix", "Ils ont pris trois ans. Et le frigo."]]),
  ] },
  { titre: "Le stage de Zénon", cases: ["adjectif", "corps", "animal", "mot", "liquide", "insulte", "verbe", "nombre"], plans: [
    P("champ", [["coach", 420, { joie: 1 }], ["tonton", 870, T], ["docteur", 1220, T]], [["coach", "Fermez les yeux. Vous êtes {adjectif}."], ["tonton", "Ma femme dit pareil."], ["coach", "Respirez avec {corps}. Et maintenant, devenez {animal} !"]]),
    P("champ", [["docteur", 430, { joie: 1 }], ["tonton", 840], ["coach", 1230, T]], [["docteur", "Ça marche ! Je sens {mot} qui monte."], ["tonton", "Moi, je sens {liquide}."], ["coach", "Dites un mot gentil à votre voisin."], ["tonton", "{insulte}"]]),
    P("champ", [["coach", 800, { a: Math.PI, joie: 1 }, 1.75, 440], ["tonton", 380], ["docteur", 1240, T]], [["coach", "Et pour finir, il faut {verbe}. Tous ensemble."], ["voix", "Le stage coûte {nombre} euros. La dignité n'est pas remboursée."]]),
  ] },
  { titre: "La statue du maire", cases: ["objet", "corps", "adjectif", "nombre", "animal", "cri", "metier", "chanson"], plans: [
    P("place", [["maire", 420, { joie: 1 }], ["boulangere", 1150, T]], [["maire", "Voici ma statue ! Dans sa main, {objet}."], ["boulangere", "Il manque {corps}."], ["maire", "C'est de l'art {adjectif}, madame."]], [["trone", 800, 860, 2.4]]),
    P("place", [["stagiaire", 420], ["maire", 830], ["pigeon", 1220, T]], [["stagiaire", "Elle a coûté combien ?"], ["maire", "{nombre} euros, et {animal}."], ["pigeon", "Une statue ? Pour moi ? Oh, il ne fallait pas."], ["maire", "{cri}"]]),
    P("place", [["gendarme", 430], ["pigeon", 1130, { ...T, joie: 1 }]], [["pigeon", "Trop tard."], ["gendarme", "Le sculpteur était {metier}. Ça se sent."], ["voix", "Toutes les heures, la statue chante {chanson}."]], [["trone", 780, 860, 2.4]]),
  ] },
];
/** Cut into pieces: what was written by the author, and what comes from the sofa. */
export interface Bout {
  m: string;
  /** Which hole it fills. */
  k?: string;
}
export function remplit(texte: string, mots: Record<string, string>): Bout[] {
  const out: Bout[] = [];
  let avant = "";
  for (const p of texte.split(/(\{[a-z]+\})/)) {
    if (!p) continue;
    const k = /^\{([a-z]+)\}$/.exec(p)?.[1];
    if (!k) out.push({ m: p }), (avant = p);
    else {
      let m = (mots[k] ?? "…").trim();
      // Their full stop is not ours; but a cry stays a cry.
      if (k !== "cri" && k !== "insulte") m = m.replace(/[.,;:]+$/, "");
      // A capital where a sentence starts, none where it goes on.
      if (!avant || /[.!?]\s*$/.test(avant)) m = m[0].toUpperCase() + m.slice(1);
      else if (/^(Un|Une|Le|La|Les|Du|De|Des|À|Chez|L['’])\b/.test(m) && !/«\s*$/.test(avant)) m = m[0].toLowerCase() + m.slice(1);
      out.push({ m, k }), (avant = m);
    }
  }
  return out;
}
