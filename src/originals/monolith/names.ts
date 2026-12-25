// Names for worlds, and seeds out of anything somebody types.
import { hash } from "./world/noise";

const FIRST = ["Seuil", "Nef", "Puits", "Voûte", "Racine", "Écluse", "Cendre", "Halte", "Strate", "Veille", "Dalle", "Lisière"];
const LAST = ["sans ciel", "d’Orval", "des Lucarnes", "du Treizième", "aux Fougères", "endormie", "d’Anselme", "sous la Pluie", "de Laiton", "des Lointains", "du Silence", "de Mirabel"];
export const worldName = (dice = Math.random()) => `${FIRST[Math.floor(hash(1, dice * 1e6) * FIRST.length)]} ${LAST[Math.floor(hash(2, dice * 1e6) * LAST.length)]}`;
export const freshSeed = () => String(Math.floor(Math.random() * 9e5) + 1e5);
/** Digits are used as they are; words are turned into a number. */
export function seedOf(text: string) {
  const s = text.trim();
  if (/^\d{1,9}$/.test(s)) return Number(s) || 1;
  let h = 7;
  for (let i = 0; i < s.length; i++) h = Math.floor(hash(h, s.charCodeAt(i), i) * 0x7fffffff);
  return h || 1;
}
