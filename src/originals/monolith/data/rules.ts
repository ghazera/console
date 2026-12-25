export type ModeId = "creative" | "calm" | "normal" | "hard" | "extreme" | "custom";
/** Every number can be changed when the world is created. 1 is the reference. */
export interface Rules {
  mode: ModeId;
  harm: number;
  yield: number;
  storms: number;
  boss: number;
  /** 0 keeps everything, 1 drops the bag, 2 also costs skills. */
  death: 0 | 1 | 2;
  hunger: number;
  raids: number;
  decay: number;
  pace: number;
  /** Minutes in a whole day. */
  day: number;
}
const m = (mode: ModeId, harm: number, give: number, storms: number, boss: number, death: 0 | 1 | 2, hunger: number, raids: number, decay: number, pace: number): Rules => ({ mode, harm, yield: give, storms, boss, death, hunger, raids, decay, pace, day: 22 });
export const MODES: Record<ModeId, { name: string; note: string; rules: Rules }> = {
  calm: { name: "Exploration paisible", note: "Les bêtes vous laissent venir.", rules: m("calm", 0.4, 1.5, 0.6, 0.7, 0, 0.5, 0, 0, 1.5) },
  normal: { name: "Survie", note: "L’équilibre voulu.", rules: m("normal", 1, 1, 1, 1, 1, 1, 1, 1, 1) },
  hard: { name: "Survie difficile", note: "La nuit compte.", rules: m("hard", 1.45, 0.9, 1.3, 1.25, 1, 1.25, 1.4, 1.2, 1) },
  extreme: { name: "Survie extrême", note: "Le Monolithe ne vous aime pas.", rules: m("extreme", 2, 0.8, 1.7, 1.5, 2, 1.5, 1.8, 1.5, 0.9) },
  creative: { name: "Créatif", note: "Construire sans compter.", rules: m("creative", 0, 1, 0.5, 1, 0, 0, 0, 0, 1) },
  custom: { name: "Personnalisé", note: "Vos réglages.", rules: m("custom", 1, 1, 1, 1, 1, 1, 1, 1, 1) },
};
/** What the custom mode offers, and the steps of each dial. */
export const DIALS: { key: Exclude<keyof Rules, "mode">; name: string; steps: number[]; labels?: string[] }[] = [
  { key: "harm", name: "Dégâts ennemis", steps: [0, 0.5, 1, 1.5, 2] },
  { key: "yield", name: "Ressources", steps: [0.5, 1, 1.5, 2, 3] },
  { key: "storms", name: "Catastrophes", steps: [0, 0.5, 1, 1.5, 2] },
  { key: "boss", name: "Gardien", steps: [0.6, 0.8, 1, 1.25, 1.5] },
  { key: "death", name: "Mort", steps: [0, 1, 2], labels: ["Garder tout", "Laisser le sac", "Sac et savoir"] },
  { key: "hunger", name: "Faim et soif", steps: [0, 0.5, 1, 1.5, 2] },
  { key: "raids", name: "Raids", steps: [0, 0.5, 1, 1.5, 2] },
  { key: "decay", name: "Usure des bâtiments", steps: [0, 0.5, 1, 1.5, 2] },
  { key: "pace", name: "Progression", steps: [0.5, 1, 1.5, 2, 3] },
  { key: "day", name: "Durée d’un jour", steps: [12, 18, 22, 30, 45], labels: ["12 min", "18 min", "22 min", "30 min", "45 min"] },
];
