// Short lines, left where somebody would have left them. Nobody explains.
export interface Trace {
  title: string;
  kind: "terminal" | "journal" | "echo";
  text: string;
}
export const TRACES = {
  cradle: { title: "Couveuse 7", kind: "terminal", text: "RÉVEIL DEMANDÉ PAR : — . DURÉE DU SOMMEIL : HORS ÉCHELLE. BONJOUR." },
  walls: { title: "Carnet mouillé", kind: "journal", text: "Marché onze jours vers le mur. Le douzième, j’ai compris qu’il y en avait un autre derrière." },
  sun: { title: "Équipe du soleil", kind: "terminal", text: "Le rail grince encore vers midi. Tant qu’on l’entend, il fera jour demain." },
  dam: { title: "Centrale", kind: "terminal", text: "TURBINE À L’ARRÊT. LE SECTEUR DORT. LES ASCENSEURS AUSSI." },
  lift: { title: "Belvédère", kind: "echo", text: "« Regarde bien. Ils ont mis une forêt ici pour qu’on oublie le plafond. Ça a marché. »" },
  hamlet: { title: "Chambre 212", kind: "journal", text: "Les enfants dessinent un ciel bleu. Personne ne leur en a parlé." },
  vault: { title: "Registre", kind: "terminal", text: "ESPÈCES CONSERVÉES : 8 704 113. ESPÈCE EN DERNIÈRE PAGE : VOUS." },
  glass: { title: "Notice du Semeur", kind: "terminal", text: "Ne pas l’éteindre. Il ne saurait pas quoi faire." },
  crater: { title: "Message gravé", kind: "journal", text: "Le ciel est tombé. Derrière, il y avait un couloir, et de la lumière dans le couloir." },
  relay: { title: "Station du relais", kind: "terminal", text: "PRÉVISIONS TRANSMISES CHAQUE JOUR. AUCUN DESTINATAIRE DEPUIS 2 911 004 JOURS." },
  nave: { title: "Dalle de la Nef", kind: "journal", text: "Ils lui ont donné un cœur pour qu’il garde la porte. Il a gardé la porte. Il a oublié le reste." },
  gate: { title: "Porte Nord", kind: "terminal", text: "CLÉ ATTENDUE : UN CŒUR." },
  lock: { title: "Couloir du sas", kind: "echo", text: "« On ne descend pas. Le Monolithe descend. Nous, on reste au même endroit. »" },
  sluice: { title: "Pancarte", kind: "journal", text: "L’eau vient d’en haut. Ne demandez pas ce qu’elle a traversé." },
  refinery: { title: "Raffinerie", kind: "terminal", text: "FILTRES SATURÉS. PERSONNEL : 0. PRODUCTION : NORMALE." },
  maw: { title: "La Bouche", kind: "echo", text: "Quelque chose respire sous la grille. Lentement. Comme on dort." },
} satisfies Record<string, Trace>;
export type TraceId = keyof typeof TRACES;
export const TRACE_IDS = Object.keys(TRACES) as TraceId[];
