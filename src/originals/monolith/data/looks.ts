// Faces and clothes. A look is only a few numbers, so that a save stays small.
import type { Look } from "../sim/state";

export const TINTS = ["#d9682c", "#2f8f8a", "#d6a92f", "#a8364a", "#5f8f4a", "#6f62ad", "#c9c2b0", "#3c4654"];
export const SKINS = ["#ffffff", "#f1c9a6", "#d3986c", "#a86c46", "#7c4a30", "#573323"];
export const HAIRS = ["#6a4426", "#2a1c16", "#c9742e", "#d9b878", "#b8c4d0", "#8f3a4e"];
export const STYLES = ["Mèches", "Chignon", "Tresse", "Boucles", "Lâchés", "Crête"];
export const OUTFITS = ["Combinaison", "Écharpe", "Poncho", "Renforts"];
/** Style and colour share one number. */
export const hairOf = (n: number) => ({ style: n % 6, color: HAIRS[Math.floor(n / 6) % 6] });
export const LOOKS: Look[] = [
  { name: "Ada", suit: 1, skin: 1, hair: 1, tint: 0 },
  { name: "Sol", suit: 0, skin: 2, hair: 6, tint: 1 },
];
