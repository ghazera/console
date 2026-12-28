// A voice caught by a telephone, and brought to the wall in one piece.
import type { Jeu, Qui } from "./jeu";
import { desserre, enOctets } from "./ondes";

/** One of them speaks. `null`: nothing came; "passe": no microphone, or no wish. */
export async function enregistre(j: Jeu, i: Qui, dit: string, ton: string, s: number): Promise<Float32Array | null | "passe"> {
  const bits: string[] = [];
  let ratees = 0;
  let voix: Float32Array | null = null, passe = false;
  j.montre(i, { t: "voix", dit, ton });
  j.ecoute = (q, r) => {
    if (q !== i) return;
    if (r.r === "passe") return void (passe = true);
    if (r.r !== "voix" || typeof r.d !== "string" || r.d.length > 50000 || !(r.sur >= 1 && r.sur <= 3) || !(r.k >= 0 && r.k < r.sur)) return;
    bits[r.k] = r.d;
    if (bits.filter((x) => x !== undefined).length < r.sur) return;
    const o = enOctets(bits.join(""));
    bits.length = 0;
    if (!o || o.length < 1500) return void j.change(i, { ton: "Encore, et plus fort !", encore: ++ratees });
    voix = desserre(o);
    j.change(i, { recu: true });
  };
  j.compte(s);
  await j.jusqua(() => !!voix || passe, s);
  j.compte(null);
  j.ecoute = null;
  return voix ?? (passe ? "passe" : null);
}
