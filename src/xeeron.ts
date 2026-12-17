// One 100-unit die for the menu, the Windows icon and the cinematic mesh.
export const facets = [
  [[1,9],[29,9],[48,32],[34,48]],
  [[71,9],[99,9],[66,48],[52,32]],
  [[99,91],[71,91],[52,68],[66,52]],
  [[29,91],[1,91],[34,52],[48,68]],
  [[50,37],[61,50],[50,63],[39,50]],
] as const;
export const facetPaint = ["lime", "ice", "lime", "ice", "pearl"];
export const wordmark = [
  "M4 3L34 37M34 3L4 37",
  "M86 3H56V37H86M56 20H80",
  "M138 3H108V37H138M108 20H132",
  "M160 37V3H181C196 3 196 21 181 21H164M177 21L192 37",
  "M231 3C206 3 206 37 231 37C256 37 256 3 231 3Z",
  "M271 37V3L303 37V3",
];
export const gradients = {
  lime: ["#e6ffa0","#99f360","#35ce99"],
  ice: ["#a6fffa","#42d6e8","#558afa"],
  pearl: ["#ffffff","#e9fff8","#9deeed"],
};
