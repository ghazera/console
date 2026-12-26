// One sheet holds the picture of everything: items, pieces, creatures. Pictures are cut
// out of it with CSS, so that a bag full of things costs a single image.
import { SPECIES, type Species } from "../data/creatures";
import { ITEM_IDS, type ItemId } from "../data/items";
import { PIECE_IDS, type PieceId } from "../data/pieces";
import type { WardenKind } from "../sim/wardens";
import url from "../assets/icons.webp";

export const COLUMNS = 13;
export type Picture = `i-${ItemId}` | `p-${PieceId}` | `c-${Species}` | "c-stag" | `c-${WardenKind}`;
/** Key, and name of the model it is drawn from. */
export const SHEET: [Picture, string][] = [
  ...ITEM_IDS.map((id): [Picture, string] => [`i-${id}`, `i-${id}`]),
  ...PIECE_IDS.map((id): [Picture, string] => [`p-${id}`, id]),
  ...SPECIES.map((id): [Picture, string] => [`c-${id}`, id]),
  ["c-stag", "stag"], ["c-mother", "mother"], ["c-titan", "smelter"], ["c-king", "king"], ["c-leviathan", "leviathan"], ["c-colosse", "colosse"],
];
const ROWS = Math.ceil(SHEET.length / COLUMNS), AT = new Map(SHEET.map(([key], i) => [key, i]));
/** Values for a square box of any size. */
export function cut(key: Picture) {
  const i = AT.get(key) ?? 0;
  return { backgroundImage: `url(${url})`, backgroundSize: `${COLUMNS * 100}% ${ROWS * 100}%`, backgroundPosition: `${((i % COLUMNS) / (COLUMNS - 1)) * 100}% ${(Math.floor(i / COLUMNS) / (ROWS - 1)) * 100}%` };
}
export const cutText = (key: Picture) => {
  const c = cut(key);
  return `background-image:${c.backgroundImage};background-size:${c.backgroundSize};background-position:${c.backgroundPosition}`;
};
export const itemPicture = (id: ItemId): Picture => `i-${id}`;
export const piecePicture = (id: PieceId): Picture => `p-${id}`;
