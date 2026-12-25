export const SKILLS = {
  run: "Course", swim: "Natation", fight: "Combat", aim: "Tir", guard: "Parade", chop: "Bûcheronnage", mine: "Minage",
  cook: "Cuisine", build: "Construction", grow: "Agriculture", sneak: "Discrétion", explore: "Exploration", heal: "Médecine",
} as const;
export type Skill = keyof typeof SKILLS;
export const SKILL_IDS = Object.keys(SKILLS) as Skill[];
/** Level 0..50 from experience. The first ones come fast, and level 0 is never helpless. */
export const levelOf = (xp: number) => Math.min(50, Math.floor(Math.sqrt(xp / 4)));
export const progressOf = (xp: number) => { const l = levelOf(xp); return l >= 50 ? 1 : (xp - l * l * 4) / (((l + 1) ** 2 - l * l) * 4); };
