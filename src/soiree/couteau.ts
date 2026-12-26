// How the packs of sounds are cut: the build and the wall use the same knife.
/** Bytes in one piece. */
export const MORCEAU = 256 * 1024;
export const nomMorceau = (url: string, i: number) => url.replace(/\.bin$/, `-${String(i).padStart(3, "0")}.bin`);
/** Which pieces hold these bytes. */
export function lesquels(at: number, n: number): number[] {
  const out: number[] = [];
  for (let i = Math.floor(at / MORCEAU); i * MORCEAU < at + n; i++) out.push(i);
  return out;
}
