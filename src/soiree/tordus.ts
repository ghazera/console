// One rule too many: how it is drawn, how it is stuck on the wall, and how one tells on the other.
import { DEUX, type Jeu } from "./jeu";
import { possibles, TORDUS } from "./mots-tordus";
import { choisir, CX } from "./outils";
import { back, box, max, sin, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Ronde } from "./textes";

/** The number of the rule for this round, if there is one. */
export function tord(j: Jeu, r: Ronde): number | null {
  const l = possibles(r, j.mode === "nuage", j.epice);
  return l.length ? j.tire("tordu", TORDUS, (t) => l.includes(t)) : null;
}
/** A strip of tape across the card. */
export function bande(g: G, mot: string, x: number, y: number, u: number, size = 46) {
  const k = back(u * 3);
  if (k <= 0) return;
  g.save();
  g.translate(x, y), g.rotate(-0.045 + 0.05 * max(0, 1 - u * 3) + 0.006 * sin(u * 3)), g.scale(k, k);
  g.font = `400 ${size}px Shrikhand, serif`;
  const w = g.measureText(mot).width + size * 1.5, h = size * 1.5;
  g.fillStyle = "rgba(0,0,0,.35)", box(g, -w / 2 + 5, -h / 2 + 8, w, h, 8), g.fill();
  g.fillStyle = "#ffd23f", box(g, -w / 2, -h / 2, w, h, 8), g.fill();
  // Black and yellow, as on anything one should not touch.
  g.save(), box(g, -w / 2, -h / 2, w, h, 8), g.clip(), (g.fillStyle = "#1d0a22");
  for (const y0 of [-h / 2, h / 2 - 9]) for (let i = -w / 2 - 20; i < w / 2 + 20; i += 30) g.beginPath(), g.moveTo(i, y0 + 9), g.lineTo(i + 9, y0), g.lineTo(i + 24, y0), g.lineTo(i + 15, y0 + 9), g.fill();
  g.restore();
  write(g, mot, 0, 2, { size, color: "#1d0a22" });
  g.restore();
}
/** Did the other one play by the rule? Who is sold: a sip, or a hug. */
export async function denonce(j: Jeu, k: number): Promise<[number, number]> {
  const { mot } = TORDUS[k];
  let vendu: [boolean, boolean] = [false, false], fini = 0;
  j.sono.jouer("suspense", { vol: 0.5 });
  j.tableau((g, u) => {
    write(g, "Il y a eu triche ?", CX, 150, { size: 96, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    bande(g, mot, CX, 270, u - 0.2, 50);
    DEUX.forEach((i) => {
      const x = CX + (i ? 230 : -230), v = back(u * 2 - i * 0.2), pris = fini > 0 && vendu[i], q = fini ? back((j.temps - fini) * 3) : 0;
      if (v <= 0) return;
      tete(g, j.nom(i), x, 510 + 6 * sin(u * 3 + i), 118 * v, { t: j.scene.t, joie: fini ? (pris ? -0.9 : 0.8) : 0, oeil: fini ? 0 : (i ? -1 : 1) * sin(u * 1.4) });
      if (pris) {
        // Bars, and quickly.
        g.strokeStyle = "#1d0a22", (g.lineWidth = 15), g.lineCap = "round";
        for (let b = -2; b < 3; b++) g.beginPath(), g.moveTo(x + b * 52, 510 - 150 * q), g.lineTo(x + b * 52, 510 + 150 * q), g.stroke();
      }
      if (fini) write(g, pris ? "Coupable" : "Innocent", x, 706, { size: 56 * max(0.01, q), color: pris ? j.tons.vif : j.tons.frais, shade: "rgba(0,0,0,.45)" });
    });
  });
  void j.dire(j.une("tordu_qui"), "doute", "montre").catch(() => 0);
  const r = await choisir(j, `« ${mot} » : l’autre a triché ?`, ["Irréprochable", "Je dénonce !"], 14);
  j.sono.tais();
  vendu = [r[1] === 1, r[0] === 1];
  fini = j.temps;
  j.sono.jouer(vendu[0] || vendu[1] ? "adjuge" : "bon");
  DEUX.forEach((i) => ((j.joie[i] = vendu[i] ? -0.9 : 0.8), j.signe(i, vendu[i] ? "non" : "oui")));
  const n = vendu.filter(Boolean).length;
  await j.dire(j.une(!n ? "tordu_non" : n > 1 ? "tordu_deux" : "tordu_oui"), n ? "joie" : "doute", n ? "rit" : "secoue");
  if (n && j.mode === "nuage") {
    await j.dire(j.une("tordu_calin"), "tendre", "montre");
    j.tous({ t: "mur", mot: "Câlin !" });
    const de = j.temps;
    j.tableau((g, u) => {
      const b = 1 + 0.07 * Math.abs(sin(u * 5));
      DEUX.forEach((i) => tete(g, j.nom(i), CX + (i ? 92 : -92) * (1 - 0.15 * Math.min(1, u)), 430, 124 * b, { t: j.scene.t, joie: 1 }));
      write(g, String(Math.max(1, Math.ceil(5 - (j.temps - de)))), CX, 690, { size: 130 * b, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    });
    for (let i = 0; i < 5; i++) j.sono.jouer("coeur", { apres: i, vol: 0.7 });
    await j.attendre(5);
    j.sono.jouer("bon");
    return [0, 0];
  }
  return [vendu[0] ? 1 : 0, vendu[1] ? 1 : 0];
}
