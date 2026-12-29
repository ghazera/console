// The house of horrors: one corridor, fifteen doors, and somebody behind each. Marcel waits outside, on the intercom.
import { DEUX, type Jeu } from "./jeu";
import { affiche, type Affiche } from "./lieux";
import { embleme } from "./objets";
import { choisir } from "./outils";
import { abs, back, box, clamp, disc, floor, min, pick, random, sin, TEXTE, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Ronde } from "./textes";
import { toileDe } from "./traits";

export type Porte = "pension" | "vice" | "bobine" | "maison" | "cave" | Ronde;
export interface Enseigne { id: Porte; nom: string; dit?: string }
export const GRANDES: Enseigne[] = [{ id: "pension", nom: "Pension complète", dit: "Cinquante portes, sur une vieille console" }, { id: "vice", nom: "Vice caché", dit: "L’un visite la maison, l’autre reste au fourgon" }, { id: "bobine", nom: "La dernière bobine", dit: "Cinq nuits de garde dans un vieux cinéma" }, { id: "maison", nom: "N’ouvre pas", dit: "Une maison, trois nuits, des gens qui frappent" }, { id: "cave", nom: "Le sous-sol", dit: "Cinq étages, trois bougies" }];
export const SORTIE_H = "On sort";
/** `null`: they have had enough. */
export async function palier(j: Jeu, petites: Enseigne[], premier: boolean): Promise<Porte | null> {
  const all = [...GRANDES, ...petites], murs = GRANDES.map(() => toileDe(468, 354, () => 0)), fond = toileDe(1600, 900, couloir), de = j.temps, L = 5; let voix: [number, number] = [-1, -1], tour = 0, ouvre = -1, ouvreDe = 0, frappe = -1, frappeDe = -9, prochain = j.temps + 4;
  j.tableau((g) => {
    const t = j.temps, u = t - de; g.drawImage(fond, 0, 0); neons(g, t);
    // From time to time, somebody inside one of them wants out.
    if (t > prochain) (prochain = t + 3 + 5 * random()), (frappe = floor(random() * all.length)), (frappeDe = t), j.sono.jouer(pick(["toque", "murmures", "pas_gomme"] as const), { vol: 0.28, rate: 0.8 + 0.3 * random(), pan: 0.8 * random() - 0.4 });
    write(g, "La salle des horreurs", 748, 58, { size: 66, color: "#ffe9c9", shade: "#5a0e18" });
    tour = (tour + 1) % (j.leger() ? 10 : 6); if (tour < GRANDES.length) { const q = murs[tour].getContext("2d")!; q.clearRect(0, 0, 468, 354), affiche(q, GRANDES[tour].id as Affiche, 468, 354, t); }
    const secoue = (i: number) => (i === frappe && t - frappeDe < 0.7 ? 5 * sin((t - frappeDe) * 60) * (0.7 - t + frappeDe) : 0), choisi = (i: number) => (ouvre === i ? clamp((t - ouvreDe) * 2) : 0);
    GRANDES.forEach((p, i) => { const k = back(u * 2.4 - i * 0.16), x = 160 + i * 320 + secoue(i), y = 268, W = 276, H = 286; if (k <= 0) return; g.save(), g.translate(x, y), g.scale(k * (1 + 0.05 * choisi(i)), k * (1 + 0.05 * choisi(i))), (g.fillStyle = "rgba(0,0,0,.55)"), box(g, -W / 2 - 4, -H / 2 + 8, W + 22, H + 14, 16), g.fill(), (g.fillStyle = "#2a0f14"), box(g, -W / 2 - 14, -H / 2 - 14, W + 28, H + 28, 18), g.fill(), (g.fillStyle = "#b8862c"), box(g, -W / 2 - 8, -H / 2 - 8, W + 16, H + 16, 14), g.fill(), g.save(), box(g, -W / 2, -H / 2, W, H, 8), g.clip(), g.drawImage(murs[i], -154, -H / 2, 308, 233), g.restore(); (g.fillStyle = "rgba(10,3,6,.88)"), g.fillRect(-W / 2, H / 2 - 92, W, 92); write(g, p.nom, 0, H / 2 - 66, { size: 33, w: W - 16, rows: 1, color: "#ffe9c9" }), write(g, p.dit!, 0, H / 2 - 26, { size: 19, w: W - 20, rows: 2, family: TEXTE, weight: 620, color: "#e9c9b0" }), g.restore(); visages(g, i, x - 120, x + 120, y - H / 2); });
    petites.forEach((p, n) => { const i = n + GRANDES.length, r = floor(n / L), c = min(L, petites.length - r * L), k = back(u * 2.4 - 0.4 - n * 0.05), x = 800 + ((n % L) - (c - 1) / 2) * 300 + secoue(i), y = 572 + r * 210; if (k <= 0) return; g.save(), g.translate(x, y), g.scale(k, k), battant(g, n, t, choisi(i)), g.save(), g.translate(-92, -4), g.scale(0.82, 0.82), embleme(g, p.id as Ronde, 0, 0, 44, t), g.restore(), write(g, p.nom, 26, 0, { size: 28, w: 136, rows: 2, color: "#ffe9c9", lead: 1.02 }), g.restore(); visages(g, i, x - 112, x + 112, y - 70); });
    function visages(q: G, i: number, a: number, b: number, y: number) { DEUX.forEach((d) => voix[d] === i && tete(q, j.nom(d), d ? b : a, y, 36, { t: j.scene.t, joie: -0.2 })); }
  });
  j.seuls = true, j.scene.pose(-600, 884, 0.3); void j.dire(j.une(premier ? "hor_choix" : "hor_encore"), "doute", undefined, "telephone").catch(() => 0);
  voix = await choisir(j, "Quelle porte ?", [...all.map((p) => p.nom), ...(premier ? [] : [SORTIE_H])], 90); const dits = voix.filter((v) => v >= 0), reste = dits.filter((v) => v < all.length);
  if (dits.length && !reste.length) return null; const n = reste.length ? pick(reste) : 0; (ouvre = n), (ouvreDe = j.temps), j.sono.jouer("porte", { vol: 0.7, rate: 0.75 }), await j.attendre(0.9); j.tableau(null); return all[n].id;
}
/** Where the doors are: a wall that sweats, and a floor one would rather not touch. */
function couloir(g: G) {
  const q = g.createLinearGradient(0, 0, 0, 900); q.addColorStop(0, "#1a070c"), q.addColorStop(0.5, "#3c1119"), q.addColorStop(1, "#12060a"), (g.fillStyle = q), g.fillRect(0, 0, 1600, 900);
  for (let i = 0; i < 40; i++) (g.fillStyle = i % 2 ? "rgba(255,190,150,.028)" : "rgba(0,0,0,.12)"), g.fillRect(i * 40, 96, 20, 804); for (let i = 0; i < 34; i++) for (let k = 0; k < 8; k++) (g.fillStyle = "rgba(255,200,160,.035)"), disc(g, i * 48 + (k % 2) * 24, 130 + k * 96, 9, 15), g.fill();
  for (let i = 0; i < 30; i++) { const x = (i * 157) % 1600, h = 40 + ((i * 71) % 190), d = g.createLinearGradient(0, 100, 0, 100 + h); d.addColorStop(0, "rgba(90,6,14,.8)"), d.addColorStop(1, "rgba(90,6,14,0)"), (g.fillStyle = d), box(g, x, 96, 5 + (i % 4) * 4, h, 5), g.fill(); }
  (g.fillStyle = "#0e0407"), g.fillRect(0, 452, 1600, 12); const v = g.createRadialGradient(800, 430, 300, 800, 450, 1050); v.addColorStop(0, "rgba(0,0,0,0)"), v.addColorStop(1, "rgba(0,0,0,.86)"), (g.fillStyle = v), g.fillRect(0, 0, 1600, 900);
}
const neons = (g: G, t: number) => { const f = sin(t * 47) > 0.2 && sin(t * 0.9) > 0.82 ? 0.25 : 1; for (const x of [160, 480, 800, 1120, 1440]) { const q = g.createRadialGradient(x, 100, 0, x, 100, 420); q.addColorStop(0, `rgba(255,120,90,${0.26 * (x === 1120 ? f : 1)})`), q.addColorStop(1, "rgba(255,90,70,0)"), (g.fillStyle = q), g.fillRect(x - 420, 0, 840, 540); } };
/** One small door, with an eye in it that follows. */
function battant(g: G, n: number, t: number, u: number) {
  (g.fillStyle = "rgba(0,0,0,.5)"), box(g, -138, -82, 288, 184, 12), g.fill(), (g.fillStyle = "#12060a"), box(g, -142, -90, 284, 182, 12), g.fill(); if (u > 0) (g.fillStyle = `rgba(255,70,50,${0.7 * u})`), g.fill();
  g.save(), g.translate(-130, 0), g.scale(1 - 0.35 * u, 1), g.translate(130, 0); const q = g.createLinearGradient(-130, 0, 130, 0), c = ["#5b1f28", "#4a2a1a", "#2f3a3a", "#402645", "#4d3a18"][n % 5]; q.addColorStop(0, c), q.addColorStop(1, "#1a0a0d"), (g.fillStyle = q), box(g, -130, -78, 260, 158, 6), g.fill(); (g.strokeStyle = "rgba(255,220,180,.16)"), (g.lineWidth = 3), box(g, -120, -68, 240, 138, 4), g.stroke();
  const x = 108, y = -48, a = 3 * sin(t * 0.8 + n); (g.fillStyle = "#0a0305"), disc(g, x, y, 13), g.fill(); if (sin(t * 0.6 + n * 2.1) > -0.4) (g.fillStyle = "#ffe9c9"), disc(g, x, y, 9, 9 * abs(clamp(sin(t * 0.6 + n * 2.1) * 3 + 1.2))), g.fill(), (g.fillStyle = "#b3122e"), disc(g, x + a, y, 4), g.fill(); (g.fillStyle = "#b8862c"), disc(g, 112, 18, 8), g.fill(); g.restore();
}
