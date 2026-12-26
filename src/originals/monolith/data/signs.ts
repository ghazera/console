// The writing on the walls. A sign holds several meanings at once, and each player keeps
// a lexicon of their own: the same wall can say two things on the same screen.
const dot = (x: number, y: number, r = 1.7) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
export interface Sign {
  /** One stroke, on a square of 24. */
  path: string;
  senses: string[];
  /** The one sense the walls agree on, or none: some words never settle. */
  truth?: number;
}
export const SIGNS = {
  keep: { path: `M4 12.500a8 8 0 0 1 16 0${dot(12, 15.5)}`, senses: ["protéger", "retenir", "surveiller"] },
  we: { path: "M7.500 5.500v13h9v-13", senses: ["nous", "vous", "deux"] },
  sky: { path: "M4 12.500a8 8 0 0 1 16 0M4 17.500h16", senses: ["ciel", "plafond", "couvercle"] },
  sleep: { path: `M5 9h14${dot(12, 15)}`, senses: ["dormir", "mourir", "attendre"] },
  wake: { path: `M5 16h14${dot(12, 9.5)}`, senses: ["réveiller", "naître", "revenir"] },
  out: { path: `M3.500 14.500a6 6 0 1 0 12 0a6 6 0 1 0-12 0${dot(18.5, 6)}`, senses: ["dehors", "rien", "avant"] },
  hand: { path: "M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 7V3M7.700 14.500 4.200 16.500M16.300 14.500l3.500 2", senses: ["machine", "main", "aide"] },
  heart: { path: `M5 12a7 7 0 1 0 14 0a7 7 0 1 0-14 0${dot(12, 12)}`, senses: ["cœur", "moteur", "raison"] },
  end: { path: "M5 12a7 7 0 1 0 14 0a7 7 0 1 0-14 0M5 12h14", senses: ["finir", "accomplir", "arrêter"] },
  forget: { path: "M4 10c3-4 5 4 8 0s5 4 8 0M6 20 18 4", senses: ["oublier", "nettoyer", "pardonner"] },
  water: { path: "M4 9.500c3-4 5 4 8 0s5 4 8 0M4 15.500c3-4 5 4 8 0s5 4 8 0", senses: ["vent", "eau", "temps"], truth: 1 },
  fire: { path: "M12 4.500 5 19h14zM12 12v3", senses: ["montagne", "danger", "feu"], truth: 2 },
  day: { path: `M4 18.500C6.500 8 17.500 8 20 18.500${dot(12, 5.5)}`, senses: ["jour", "roue", "œil"], truth: 0 },
  many: { path: `${dot(6, 15.5)}${dot(12, 8)}${dot(18, 15.5)}`, senses: ["enfants", "beaucoup", "loin"], truth: 1 },
  one: { path: "M12 4.500v15", senses: ["debout", "homme", "un"], truth: 2 },
  door: { path: "M6 19.500v-14h12v14M12 5.500v5", senses: ["porte", "pont", "maison"], truth: 0 },
  wall: { path: "M5 5.500h14v13H5zM5 12h14", senses: ["monde", "mur", "machine"] },
  down: { path: "M12 4.500v14M6 13l6 6 6-6", senses: ["racine", "descendre", "flèche"], truth: 1 },
  up: { path: "M12 19.500v-14M6 11l6-6 6 6", senses: ["monter", "chercher", "toit"], truth: 0 },
  voice: { path: "M5.500 11a6.500 6.500 0 0 0 13 0M12 4v6", senses: ["demander", "ordonner", "chanter"] },
  no: { path: "M6 6l12 12M18 6 6 18", senses: ["ennemi", "croiser", "non"], truth: 2 },
  build: { path: "M4.500 19.500v-6h6v6zM13.500 19.500v-6h6v6zM9 10.500v-6h6v6z", senses: ["compter", "construire", "ville"], truth: 1 },
  beast: { path: "M4 11h13l3-5M6.500 11v8M15 11v8M10.700 11v4", senses: ["table", "champ", "bête"], truth: 2 },
  tree: { path: "M12 20V4.500M12 11 6 6M12 11l6-5M12 17l-4.500-3.500M12 17l4.500-3.500", senses: ["arbre", "éclair", "os"], truth: 0 },
  child: { path: "M7 19.500v-15M7 19.500h9.500v-7", senses: ["enfant", "copie", "reste"] },
  same: { path: "M5.500 9h13M5.500 15h13", senses: ["encore", "pareil", "avec"] },
  give: { path: "M10.500 6H5v12h5.500M13.500 6H19v12h-5.500", senses: ["donner", "prendre", "devoir"] },
  see: { path: `M3.500 12c4-6.500 13-6.500 17 0-4 6.500-13 6.500-17 0z${dot(12, 12, 1.4)}`, senses: ["voir", "savoir", "croire"] },
} satisfies Record<string, Sign>;
export type SignId = keyof typeof SIGNS;
export const SIGN_IDS = Object.keys(SIGNS) as SignId[];
export const sign = (id: SignId): Sign => SIGNS[id];
/** Those that end up agreed upon. */
export const SETTLED = SIGN_IDS.filter((id) => sign(id).truth !== undefined);
export type Lexicon = Partial<Record<SignId, number>>;
export const wordOf = (l: Lexicon, id: SignId): string | null => (l[id] === undefined ? null : (sign(id).senses[l[id]] ?? null));

/** What is written, and where; the walls are raised in `world/chapters.ts`. */
export const PLATES = {
  pods: ["we", "sleep"], pods2: ["one", "one", "wake", "we"], springs: ["water", "give", "we"], turbine: ["water", "down", "fire", "up"], hoist: ["up", "see", "tree", "many"], watch: ["day", "up", "day", "down"],
  lid: ["sky", "no", "sky"], rail: ["hand", "keep", "day"], beds: ["we", "many", "sleep"], hearth: ["fire", "keep", "we"], ledger: ["beast", "many", "we", "end"], seeds: ["tree", "give", "we"], lone: ["one", "tree", "give", "water"],
  fallen: ["sky", "down", "out", "door"], mast: ["one", "voice", "out", "no"], nave: ["beast", "give", "heart"], guard: ["beast", "keep", "door"], dark: ["fire", "no", "see", "many"], gate: ["door", "give", "heart"], shore: ["down", "same", "down", "see"],
  statue: ["we", "build", "we"], cairn: ["we", "no", "we", "child"], order: ["we", "voice", "keep", "we"],
  sas: ["we", "no", "down", "wall", "down"], spill: ["water", "down", "forget"], filter: ["water", "forget", "water"], jars: ["forget", "keep"], cranes: ["build", "end", "no", "build"], mouth: ["sleep", "no", "wake"], fed: ["we", "voice", "forget", "give"],
  embers: ["fire", "wake", "wall"], melt: ["out", "fire", "wall"], pulse: ["heart", "keep", "sky"], sheet: ["day", "one", "sky", "one"], ovens: ["fire", "give", "out"], line: ["one", "same", "one", "same", "no", "same"], hollowed: ["out", "end", "give"], under: ["down", "no", "see"],
  bottom: ["down", "end", "we", "same"], chord: ["many", "voice", "one"], drowned: ["water", "keep", "forget"], cribs: ["we", "child", "we", "same"], mirror: ["we", "see", "we"], crown: ["no", "one", "keep", "we"],
  basin: ["sky", "water", "down", "water"], landing: ["we", "out", "no", "end"], hole: ["water", "see", "water"], answer: ["fire", "voice", "up", "same"], crossing: ["we", "out", "same", "we"], streets: ["build", "water", "give", "sleep"], both: ["sky", "same", "sky"], tide: ["water", "end", "see"],
  snowed: ["day", "keep", "day"], cabinets: ["many", "one", "sleep", "same"], engine: ["heart", "no", "fire"], stock: ["day", "many", "forget", "no"], bloomed: ["tree", "wake", "no"], zero: ["sleep", "keep", "we"], last: ["door", "out", "voice"],
} satisfies Record<string, SignId[]>;
export type PlateId = keyof typeof PLATES;
export const PLATE_IDS = Object.keys(PLATES) as PlateId[];
export const plateOf = (id: PlateId): SignId[] => PLATES[id];
