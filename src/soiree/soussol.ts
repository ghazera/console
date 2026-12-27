// The fuses are in the cellar. Five floors, three candles, a lift with opinions, and a shop on the way out.
import { BOUGIES, type Descente } from "./descente";
import { ALBUM, tirage, type Cliche } from "./cliches";
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { EUX, LUI, nain } from "./nain";
import { bougie, charge, grain, griffe, image, piece, quelquun, serif, vignette, visage } from "./ombre";
import { maj, nomDe, son } from "./outils";
import { abs, back, clamp, exp, floor, lerp, max, min, pick, random, sin, smooth, write, type G } from "./pinceau";
import type { Occasion } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

/** Everything that lives in the cellar, fetched while the wall is dark. */
export const descends = () => charge(["cave-flou", "cave", "allee", "cabine", "grille", "lit-0", "lit-1", "lit-oeil", "lit-debout", "chaufferie", ...LUI, ...EUX]);
/** The cellar, behind Marcel and behind the cards. */
export function cellier(d: () => Descente) {
  let avant = 3, soufflee = -9;
  return (g: G, t: number) => {
    const n = d().bougies, on = !d().fini;
    if (n !== avant) (avant = n), (soufflee = t);
    (g.fillStyle = "#050506"), g.fillRect(-1600, -900, 4800, 2700), piece(g, "cave-flou", 1.06, 800, 450);
    const lum = 0.3 + 0.13 * n + 0.02 * sin(t * 9) + 0.02 * sin(t * 21), v = g.createRadialGradient(270, 300, 60, 560, 420, 1150);
    v.addColorStop(0, "rgba(4,3,5,0)"), v.addColorStop(1, `rgba(4,3,5,${clamp(1.12 - lum * 0.6)})`), on && ((g.fillStyle = v), g.fillRect(-1600, -900, 4800, 2700)), on && ((g.fillStyle = `rgba(4,3,5,${clamp(0.62 - lum)})`), g.fillRect(-1600, -900, 4800, 2700));
    // On the shelf, what is left of the light.
    for (let i = 0; i < BOUGIES; i++) bougie(g, 130 + i * 118, 338, 92, t + i, i < n, i === n ? t - soufflee : 9);
  };
}
/** The dark, all at once; only the eyes of a flamingo are left. */
export async function coupure(j: Jeu) {
  let de = -1;
  j.scene.place = { x: 800, y: 822, k: 1.12 };
  j.tous({ t: "mur", mot: "Regardez le mur", non: "Passer" }), j.tableau(null), void descends();
  await j.attendre(1.1);
  de = j.temps, j.sono.musique(null, true), j.sono.jouer("eteint"), (j.scene.secousse = 0.2);
  j.scene.noir = (g, t) => {
    const u = j.temps - de, a = u < 0.5 && floor(u * 22) % 2 ? 0.2 : 0.97;
    g.fillStyle = `rgba(4,2,8,${a})`, g.fillRect(-1600, -900, 4800, 2700);
    if (a < 0.5) return;
    const cl = (t * 0.27) % 1 > 0.95 ? 0.1 : 1, dx = 14 * sin(t * 0.9);
    for (const s of [-1, 1]) rond(g, "#fffdf6", 840 + s * 25, 330, 20, 24 * cl), rond(g, INK, 840 + s * 25 + dx * 0.5, 332, 8, 10 * cl);
    // And somebody, higher, who was not there.
    if (u > 3.4) visage(g, "grand-buste-noir", 1270, 250, 130, { a: clamp((u - 3.4) * 0.7) * 0.9 });
  };
  await j.attendre(1.2);
  await j.dire(j.une("sous_noir"), "doute"), j.sono.jouer("respire", { vol: 0.7, pan: 0.7 }), await j.attendre(1);
}
/** Down we go. `n`: which floor, from 1; 0: back up. */
export async function ascenseur(j: Jeu, n: number) {
  await descends();
  const pas = battement(j), monte = n === 0, qui = floor(random() * 5);
  let ouvre = 0, va = 0, ferme = 0, arrive = false, parle = 0;
  j.tous({ t: "mur", mot: monte ? "On remonte" : "On descend…" });
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    va = lerp(va, arrive ? 0 : 1, 1 - exp(-dt * 3)), (ouvre = lerp(ouvre, arrive ? 1 : 0, 1 - exp(-dt * 3)));
    const s = 2.4 * va * sin(t * 31), X = 498, Y = 150, W = 604, H = 668, lum = parle && t - parle < 0.5 ? 0 : 0.86 + 0.14 * sin(t * 37) * (random() < 0.92 ? 1 : -3);
    (g.fillStyle = "#050506"), g.fillRect(0, 0, 1600, 900), g.save(), g.translate(0, s);
    // What goes by behind the grille: a wall, a floor, a wall, somebody.
    g.save(), g.beginPath(), g.rect(X, Y, W, H), g.clip();
    const defile = (monte ? 1 : -1) * u * 560 * va;
    for (let i = -1; i < 14; i++) for (let k = 0; k < 6; k++) { const y = (((i * 62 + defile) % 868) + 868) % 868 - 62; (g.fillStyle = ["#1b1512", "#211a16", "#17120f", "#1e1713"][(i * 3 + k * 5 + 20) % 4]), g.fillRect(X + k * 122 - (i % 2 ? 61 : 0), Y + y, 118, 58); }
    if (!arrive) {
      const y = (((700 + defile) % 2300) + 2300) % 2300 - 620;
      (g.fillStyle = "#2a2521"), g.fillRect(X, Y + y - 24, W, 44), (g.fillStyle = "#040405"), g.fillRect(X + 24, Y + y - 600, W - 48, 578), quelquun(g, 800, Y + y - 24, 500, "#0b0b0d", "#c9cfc2", 0.12);
      if (qui === 1) visage(g, "grand-buste-noir", 940, Y + y - 380, 90);
    } else if (monte) { const l = g.createRadialGradient(800, 470, 40, 800, 470, 520); l.addColorStop(0, "#fff0cc"), l.addColorStop(1, "#c99a52"), (g.fillStyle = l), g.fillRect(X, Y, W, H); }
    else { const d = image(n === 5 ? "chaufferie" : "allee"); (g.fillStyle = "#040405"), g.fillRect(X, Y, W, H), d && ((g.globalAlpha = 0.35 + 0.65 * ouvre), g.drawImage(d, 800 - H * 0.9, Y, H * 1.8, H), (g.globalAlpha = 1)); }
    // The grille folds on one side.
    const gr = image("grille"), w = W * (1 - 0.84 * ouvre);
    if (gr) g.drawImage(gr, X, Y, w, H), (g.fillStyle = `rgba(4,3,4,${0.45 * (1 - ouvre)})`), g.fillRect(X, Y, w, H);
    g.restore();
    const c = image("cabine");
    if (c) g.drawImage(c, 0, 0, 1600, 900);
    // Which floor it says; which button is lit.
    pave(g, "#0c0a08", 1330, 170, 110, 92, 6), (g.font = "700 62px 'Courier New', monospace"), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = "#ff9a3c"), (g.shadowColor = "#ff7a1c"), (g.shadowBlur = 16), g.fillText(monte ? (arrive ? "0" : "−1") : `−${arrive ? n : max(0, n - 1) || 0}`.replace("−0", "0"), 1385, 219), (g.shadowBlur = 0);
    if (!monte) { const h = g.createRadialGradient(1156, 370 + (n - 1) * 46, 2, 1156, 370 + (n - 1) * 46, 46); h.addColorStop(0, "rgba(255,190,90,.9)"), h.addColorStop(1, "rgba(255,150,40,0)"), (g.fillStyle = h), g.fillRect(1100, 320 + (n - 1) * 46, 112, 100); }
    // He was there before you. He gives you his back; when he speaks he does not, any more.
    if (!monte && u > 0.4) nain(g, 800, 1010, 900, t, { pose: parle ? (n % 2 ? "tete" : "droit") : "dos" });
    (g.fillStyle = `rgba(3,2,3,${clamp(1.02 - lum)})`), g.fillRect(-20, -20, 1640, 940), g.restore();
    vignette(g, 0.8, 800, 420, 1000), grain(g, 0.06);
    const f = 1 - smooth(clamp(u / 0.5));
    if (f > 0) g.fillStyle = `rgba(3,2,3,${f})`, g.fillRect(0, 0, 1600, 900);
    if (ferme) g.fillStyle = `rgba(3,2,3,${clamp((t - ferme) / 0.5)})`, g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = j.sobre = true;
  j.sono.jouer("ascenseur", { vol: 0.8, rate: monte ? 1.15 : 1 });
  await j.attendre(0.8);
  // He has things to say, in lifts.
  if (!monte && (n === 1 || random() < 0.75)) await j.attendre(1), j.sono.jouer("eteint", { vol: 0.5 }), (parle = j.temps), await j.attendre(0.7), await j.dire(j.une("nain_lift")), await j.attendre(0.6);
  else await j.attendre(1.6);
  arrive = true, j.sono.jouer("arrive"), await j.attendre(0.2);
  await j.dire(monte ? j.une("gps_monte") : `gps_etage.${clamp(n - 1, 0, 4)}`);
  if (!monte) j.sono.jouer("porte", { vol: 0.5 });
  ferme = j.temps, await j.attendre(0.6);
}
/** One less; or not. */
export async function compteBougies(j: Jeu, d: Descente, rate: boolean, garde: () => void) {
  j.tableau(null), j.tous({ t: "mur", mot: rate ? "Une bougie en moins" : "Toutes allumées" });
  if (!rate) return garde(), random() < 0.5 ? j.dire(j.une("sous_tient"), "calme") : undefined;
  j.scene.vise = { x: 420, y: 360, k: 1.7 }, await j.attendre(0.7);
  // Blown out for good, even if the wall is switched off right now.
  d.bougies--, garde(), j.sono.jouer("bougie"), (j.joie = [-0.7, -0.7]), await j.attendre(0.9);
  j.scene.vise = { x: 800, y: 450, k: 1 };
  if (d.bougies > 0) await j.dire(j.une("sous_souffle"), "doute");
}
/** The big lever: both, at the same time. True once it is down. */
export async function disjoncteur(j: Jeu) {
  const at = [-9, -9], tenu = [false, false];
  let bas = 0, ok = 0, rate = -9;
  j.tableau((g, u) => {
    const t = j.temps;
    bas = lerp(bas, ok ? 1 : 0, 0.2);
    piece(g, "cave", 1.7, 1010, 430), (g.fillStyle = `rgba(4,3,5,${ok ? 0.72 * (1 - clamp((t - ok - 0.3) * 3)) : 0.72 + 0.05 * sin(t * 9)})`), g.fillRect(0, 0, 1600, 900);
    const y = 270 + 320 * bas, m = g.createLinearGradient(560, 120, 1040, 740);
    m.addColorStop(0, "#5b6066"), m.addColorStop(0.35, "#3a3e43"), m.addColorStop(0.7, "#2a2d31"), m.addColorStop(1, "#17191c"), (g.shadowColor = "#000"), (g.shadowBlur = 60), pave(g, m as never, 560, 120, 480, 620, 10), (g.shadowBlur = 0);
    (g.strokeStyle = "rgba(255,255,255,.12)"), (g.lineWidth = 2), g.strokeRect(576, 136, 448, 588), g.save(), g.beginPath(), g.rect(560, 120, 480, 620), g.clip();
    // The rust runs down from the screws.
    for (let i = 0; i < 26; i++) { const x = 566 + ((i * 187) % 470), h = 60 + ((i * 53) % 240), y0 = i % 3 ? 120 : 120 + ((i * 97) % 380), r = g.createLinearGradient(0, y0, 0, y0 + h); r.addColorStop(0, `rgba(112,58,24,${0.12 + 0.05 * (i % 4)})`), r.addColorStop(1, "rgba(112,58,24,0)"), (g.fillStyle = r), g.fillRect(x, y0, 5 + (i % 5) * 5, h); }
    g.restore(), (g.fillStyle = "#07080a"), g.fillRect(764, 214, 72, 432);
    for (const [x, q] of [[594, 154], [1006, 154], [594, 706], [1006, 706]]) rond(g, "#1a1c1f", x, q, 9), rond(g, "#6b7076", x - 1.5, q - 1.5, 6);
    serif(g, "OUVERT", 676, 182, 28, "#c9c2b0", 0.7), serif(g, "FERMÉ", 676, 668, 28, "#c9c2b0", 0.7), serif(g, "danger de mort", 926, 668, 22, "#c4473f", 0.8);
    const l = g.createLinearGradient(780, 0, 820, 0); l.addColorStop(0, "#3d4146"), l.addColorStop(0.4, "#b9bfc4"), l.addColorStop(1, "#33373b"), (g.fillStyle = l), g.fillRect(784, min(430, y), 32, abs(430 - y));
    const p = g.createLinearGradient(0, y - 34, 0, y + 34); p.addColorStop(0, "#b3322c"), p.addColorStop(0.3, "#8a1f1c"), p.addColorStop(1, "#3a0c0b"), (g.shadowColor = "#000"), (g.shadowBlur = 24), pave(g, p as never, 640, y - 34, 320, 68, 34), (g.shadowBlur = 0), pave(g, "rgba(255,220,200,.28)", 668, y - 24, 264, 8, 4);
    for (const i of DEUX) { const on = tenu[i] || !!ok, x = i ? 902 : 698; (g.strokeStyle = CAMP[i]), (g.lineWidth = on ? 8 : 3), (g.globalAlpha = on ? 1 : 0.4 + 0.3 * sin(t * 5)), g.beginPath(), g.arc(x, y, on ? 46 : 60, 0, 7), g.stroke(), (g.globalAlpha = 1), serif(g, maj(nomDe(j, i)), i ? 1230 : 370, 450, 44, CAMP[i], on ? 1 : 0.5); }
    if (ok) (g.fillStyle = `rgba(255,246,222,${clamp((t - ok - 0.5) * 1.6)})`), g.fillRect(0, 0, 1600, 900);
    else vignette(g, 0.85), grain(g, 0.06), serif(g, t - rate < 1 ? "En même temps…" : "Ensemble.", 800, 824, 60, "#e9e2d2", clamp(u * 2));
  });
  j.seuls = j.sobre = true;
  void j.dire(j.une("sous_courant"), "choc").catch(() => 0);
  j.tous({ t: "touches", dit: "Tous les deux, d’un coup", l: [["Baisse !", "#e2343f"]] });
  j.temoin = () => ({ jeu: "levier", ok: !!ok });
  j.ecoute = (i, r) => {
    if (r.r !== "touche" || ok) return;
    tenu[i] = r.b === true;
    if (!r.b) return;
    at[i] = j.temps, j.sono.jouer("cran", { vol: 0.6, ...son(i) });
    if (abs(at[0] - at[1]) < 0.45) (ok = j.temps), j.sono.jouer("levier"), j.sono.jouer("courant", { apres: 0.2 }), (j.scene.secousse = 0.6), DEUX.forEach((q) => j.signe(q, "oui"));
    else if (at[(1 - i) as Qui] > 0) rate = j.temps;
  };
  await j.jusqua(() => !!ok, 25), (ok ||= j.temps), (j.ecoute = null), j.sono.tais(), await j.attendre(1.7);
}
const FINS = ["maman", "urssaf", "nain"] as const;
/** Who is waiting upstairs. Never the same one twice in a row. */
export async function epilogue(j: Jeu) {
  const vu = kept("soiree.fins"), fin = pick(FINS.filter((f) => f !== vu)), dit = j.une(({ maman: "maman_sous", urssaf: "gps_urssaf", nain: "nain_fin" } as Record<string, Occasion>)[fin]);
  keep("soiree.fins", fin);
  j.tableau((g, u) => {
    const t = j.temps, k = back(u * 1.8);
    // The light is on, everybody is upstairs. He too.
    if (fin === "nain") return void ((g.fillStyle = `rgba(3,3,5,${0.55 + 0.05 * sin(t * 13)})`), g.fillRect(-1600, -900, 4800, 2700), visage(g, "grand-buste", 1060, 330, 150 + 20 * smooth(u * 0.2), { a: clamp(u * 1.4) }));
    // On the doorstep.
    pave(g, "#5a3a2a", 770, 120, 460, 740, 12), pave(g, "#0f1a2e", 800, 150, 400, 700, 6);
    for (let i = 0; i < 12; i++) rond(g, "#fff6c9", 820 + ((i * 97) % 360), 170 + ((i * 53) % 260), 2 + (i % 2));
    g.save(), g.beginPath(), g.rect(800, 150, 400, 700), g.clip(), g.translate(1000, 470 + 400 * (1 - k));
    if (fin === "maman") {
      pave(g, "#ff9fc0", -110, 210, 220, 240, 90), trait(g, "#ff8fb0", 58, 0, 260, 24, 140, -10, 40), rond(g, "#ff8fb0", -4, 0, 76, 66), forme(g, "#fff1c9", 50, -34, 150, 8, 48, 34), forme(g, INK, 112, -10, 152, 9, 108, 12);
      for (const [x, y, c] of [[-50, -52, "#5cc9ff"], [-10, -72, "#ffcf3f"], [32, -58, "#5cc9ff"]] as const) pave(g, c, x - 20, y - 15, 40, 30, 12);
      for (const s of [-1, 1]) (g.strokeStyle = "#7a2a5a"), (g.lineWidth = 6), g.beginPath(), g.arc(14 + s * 24, -8, 20, 0, 7), g.stroke(), rond(g, "#fff", 14 + s * 24, -8, 17), rond(g, INK, 18 + s * 24, -6, 7);
      j.invite > 0.1 && rond(g, "#7a2a3a", 56, 42, 22, 6 + 18 * j.invite);
    } else {
      pave(g, "#3a4256", -130, 130, 260, 400, 60), forme(g, "#fff", -40, 130, 40, 130, 0, 250), forme(g, "#e2343f", -12, 140, 12, 140, 18, 230, 0, 256, -18, 230), rond(g, "#e8c8b0", 0, 0, 92, 104), pave(g, "#2b2b36", -96, -112, 192, 62, 30);
      for (const s of [-1, 1]) pave(g, "#2b2b36", s * 40 - 30, -26, 60, 38, 8), pave(g, "#cfe6f2", s * 40 - 24, -20, 48, 26, 5), rond(g, INK, s * 40, -7, 4);
      rond(g, "#7a3a3a", 0, 52, 24, 3 + 17 * j.invite), pave(g, "#8a5a2a", 78, 300, 130, 96, 10), pave(g, "#fffaf0", -190, 226, 120, 150, 6), [0, 1, 2, 3].forEach((i) => trait(g, "#8a96a8", 5, -174, 252 + i * 28, -88, 252 + i * 28));
    }
    g.restore();
  });
  j.sono.jouer(fin === "nain" ? "respire" : "clochette", { vol: 0.6 });
  await j.attendre(0.8), await j.dire(dit), await j.attendre(0.6);
  if (fin === "urssaf") j.marcel.fait("tombe"), j.sono.jouer("boum", { vol: 0.6 }), await j.attendre(1.2), j.marcel.releve();
}
/** The best ones of tonight, one per person and per place, the last ones first. */
const garde = () => [...ALBUM].reverse().slice(0, 4);
const devant = (c: Cliche) => (c.ou === "Le hurlement muet" ? undefined : (g: G) => griffe(g, c.i ? 15 : 85, 126, 74));
/** One goes out through the shop, as everywhere. False: there was nothing to sell. */
export async function boutique(j: Jeu) {
  const l = garde();
  if (!l.length) return false;
  j.sono.musique("boutique");
  const ampoules = (g: G, t: number) => { for (let i = 0; i < 27; i++) rond(g, (i + floor(t * 4)) % 3 ? "#ffcf3f" : "#fff6e2", 60 + i * 57, 92, 9); };
  j.tableau((g, u) => {
    const t = j.temps;
    g.fillStyle = "#ff7fa8", g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 16; i += 2) (g.fillStyle = "#ff93b6"), g.fillRect(i * 100, 0, 100, 900);
    // The shopkeeper.
    nain(g, 800, 1010, 900, t, { pose: "droit" });
    pave(g, "#7a1f4a", 0, 0, 1600, 76, 0), write(g, "Boutique souvenirs", 800, 42, { size: 58, color: "#ffe9a8" }), ampoules(g, t), pave(g, "#c98f4f", 0, 820, 1600, 90, 0);
    l.forEach((c, i) => tirage(g, c, 800 + (i - (l.length - 1) / 2) * (l.length > 2 ? 385 : 560), 420 + (i % 2) * 26, l.length > 2 ? 400 : 500, (i % 2 ? 1 : -1) * 0.04, u - 0.4 - i * 0.55, c.ou, devant(c)));
    write(g, "14 €", 1500, 850, { size: 46, color: "#3a1a14" });
  });
  j.seuls = true, j.tous({ t: "mur", mot: "Regardez-vous" });
  for (let i = 0; i < l.length; i++) j.sono.jouer("photo", { apres: 0.5 + i * 0.55, vol: 0.5 });
  await j.dire(j.une("sous_boutique"), "joie"), await j.attendre(0.6 + l.length * 0.3), await j.dire(j.une("sous_photo"), "fier"), await j.attendre(1.4);
  return true;
}
/** The same, on one sheet: what the telephones keep. Empty if there is nothing. */
export function souvenirs(): string {
  const l = garde();
  if (!l.length) return "";
  const c = document.createElement("canvas"), g = c.getContext("2d")!, W = 1200, H = 900;
  (c.width = W), (c.height = H), (g.fillStyle = "#1a0f24"), g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) rond(g, "rgba(255,200,120,.05)", (i * 331) % W, (i * 173) % H, 150);
  write(g, "On a survécu au sous-sol", W / 2, 70, { size: 68, color: "#ffcf3f" });
  l.forEach((p, i) => tirage(g, p, W / 2 + (i - (l.length - 1) / 2) * (l.length > 2 ? 282 : 440), 440 + (i % 2) * 20, l.length > 2 ? 300 : 430, (i % 2 ? 1 : -1) * 0.035, 9, p.ou, devant(p)));
  write(g, `${new Date(Date.now() - 6 * 3600e3).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}  ·  La Nuit du Flamant`, W / 2, 846, { size: 34, color: "#fff1d6" }), griffe(g, 1130, 890, 200);
  return c.toDataURL("image/jpeg", 0.84);
}
