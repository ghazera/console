// Where a point of the plan falls in the picture: the picture was taken once, from up there, and everything obeys it.
export const LARGE = 45, CX = 12.4, CY = 7.4, Z0 = 0.35, LOIN = 70, IW = 16, IH = 9;
const E = (46 * Math.PI) / 180;
export const c45 = Math.SQRT1_2, sinE = Math.sin(E), cosE = Math.cos(E);
/** 0..1 across the picture, and how far it is. */
export function pose(x: number, y: number, z = 0): [number, number, number] {
  const a = x - CX, b = y - CY, h = z - Z0;
  return [0.5 + ((a - b) * c45) / LARGE, 0.5 + (((a + b) * c45 * sinE - h * cosE) * IW) / (LARGE * IH), LOIN - (a + b) * c45 * cosE - h * sinE];
}
/** The point of the floor one sees there. */
export function sol(u: number, v: number): [number, number] {
  const p = ((u - 0.5) * LARGE) / c45, h = -Z0, q = (((v - 0.5) * LARGE * IH) / IW + h * cosE) / (c45 * sinE);
  return [CX + (p + q) / 2, CY + (q - p) / 2];
}
