// The fuses are in the cellar. Five floors, three candles, a lift with opinions, and a shop on the way out.
import { BOUGIES, type Descente } from "./descente";
import { ALBUM, tirage, type Cliche } from "./cliches";
import { keep, kept } from "./fil";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { nain, POSES, spectre } from "./nain";
import { son } from "./outils";
import { abs, back, clamp, exp, floor, lerp, min, pick, random, sin, smooth, write, type G } from "./pinceau";
import { iris } from "./salle";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { forme, INK, pave, rond, trait } from "./traits";

export function bougie(g: G, x: number, y: number, h: number, t: number, on: boolean, u = 9) {
  pave(g, "#fff1c9", x - h * 0.14, y - h, h * 0.28, h, h * 0.06), rond(g, "#ffe3a0", x - h * 0.1, y - h * 0.86, h * 0.07, h * 0.16), pave(g, "#8a7a5a", x - h * 0.3, y - 4, h * 0.6, 9, 4), trait(g, INK, 3, x, y - h, x, y - h - 8);
  if (on) rond(g, "rgba(255,190,90,.16)", x, y - h * 1.2, h * 1.1), rond(g, "#ff9f1c", x + 1.5 * sin(t * 12 + x), y - h * 1.26, h * 0.12, h * 0.27), rond(g, "#fff6c9", x, y - h * 1.18, h * 0.06, h * 0.13);
  else for (let i = 0; i < 3; i++) { const q = (min(u, 9) * 0.6 + i / 3) % 1; if (u < 5) rond(g, `rgba(210,205,225,${0.4 * (1 - q)})`, x + 8 * sin(q * 7), y - h * 1.1 - q * h * 1.3, 4 + q * 10); }
}
/** The cellar, behind Marcel and behind the cards. */
export function cellier(d: () => Descente) {
  let avant = 3, soufflee = -9;
  return (g: G, t: number) => {
    const n = d().bougies, on = !d().fini;
    if (n !== avant) (avant = n), (soufflee = t);
    g.fillStyle = "#1c1526", g.fillRect(-1600, -900, 4800, 2700);
    for (let r = 0; r < 9; r++) for (let i = -1; i < 11; i++) pave(g, (r * 5 + i * 3 + 30) % 4 ? "#2a2036" : "#30253e", i * 168 + (r % 2) * 84 + 3, r * 84 + 3, 162, 78, 7);
    g.fillStyle = "#17101f", g.fillRect(-1600, 740, 4800, 900);
    for (let i = 0; i < 12; i++) trait(g, "#221830", 5, i * 150 - 40, 742, i * 190 - 290, 900);
    trait(g, "#3a2f48", 34, -40, 92, 1060, 92, 1060, -40), trait(g, "#4a3d5a", 10, -40, 84, 1050, 84), rond(g, "#3a2f48", 420, 92, 28), rond(g, "#3a2f48", 1060, 92, 28);
    const q = (t * 0.5) % 1;
    rond(g, "#8fc6e0", 420, 124 + q * q * 620, 5, 9);
    // A shelf, with what is left of the light.
    pave(g, "#5a3a2a", 60, 318, 350, 18, 4), pave(g, "#4a2f22", 90, 336, 14, 46, 2), pave(g, "#4a2f22", 366, 336, 14, 46, 2);
    for (let i = 0; i < BOUGIES; i++) bougie(g, 130 + i * 105, 318, 84, t, i < n, t - soufflee);
    const lum = 0.36 + 0.2 * n / BOUGIES + 0.02 * sin(t * 9), v = g.createRadialGradient(240, 260, 60, 640, 460, 1250);
    v.addColorStop(0, "rgba(6,3,10,0)"), v.addColorStop(1, `rgba(6,3,10,${1.04 - lum})`), on && ((g.fillStyle = v), g.fillRect(-1600, -900, 4800, 2700));

  };
}
/** The dark, all at once; only the eyes of a flamingo are left. */
export async function coupure(j: Jeu) {
  let de = -1;
  j.scene.place = { x: 800, y: 822, k: 1.12 };
  j.tous({ t: "mur", mot: "Regardez le mur", non: "Passer" }), j.tableau(null);
  await j.attendre(1.1);
  de = j.temps, j.sono.musique(null, true), j.sono.jouer("eteint"), (j.scene.secousse = 0.2);
  j.scene.noir = (g, t) => {
    const u = j.temps - de, a = u < 0.5 && floor(u * 22) % 2 ? 0.2 : 0.97;
    g.fillStyle = `rgba(4,2,8,${a})`, g.fillRect(-1600, -900, 4800, 2700);
    if (a < 0.5) return;
    const cl = (t * 0.27) % 1 > 0.95 ? 0.1 : 1, dx = 14 * sin(t * 0.9);
    for (const s of [-1, 1]) rond(g, "#fffdf6", 840 + s * 25, 330, 20, 24 * cl), rond(g, INK, 840 + s * 25 + dx * 0.5, 332, 8, 10 * cl);
    // And two others, lower, that were not there.
    if (u > 3.4) for (const s of [-1, 1]) rond(g, "#ffd76a", 1240 + s * 13, 700, 9, 10 * ((t * 0.4) % 1 > 0.96 ? 0.1 : 1)), rond(g, INK, 1240 + s * 13 - 3, 700, 4);
  };
  await j.attendre(1.2);
  await j.dire(j.une("sous_noir"), "doute"), j.sono.jouer("ricane", { vol: 0.4, pan: 0.7 }), await j.attendre(0.5);
}
/** Down we go. `n`: which floor, from 1; 0: back up. */
export async function ascenseur(j: Jeu, n: number) {
  const pas = battement(j), monte = n === 0, S = 3.4, qui = pick([0, 2, 3, 4]), pose = monte || n === 1 ? "droit" : pick(POSES.filter((p) => p !== "geant" && p !== "couche" && p !== "envers"));
  let ouvre = 0, va = 0, ferme = 0, arrive = false, parle = false;
  j.tous({ t: "mur", mot: monte ? "On remonte" : "On descend…" });
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    va = lerp(va, arrive ? 0 : 1, 1 - exp(-dt * 3)), (ouvre = lerp(ouvre, arrive ? 1 : 0, 1 - exp(-dt * 4)));
    const s = 4 * va * sin(t * 31), k = monte ? 1 - clamp(u / S) : clamp(u / S), aig = (monte ? 5 * k : n - 1 + k) / 5;
    g.fillStyle = "#0b0712", g.fillRect(0, 0, 1600, 900), g.save(), g.translate(0, s);
    // What goes by behind the grille: a wall, a floor, a wall, somebody.
    g.save(), g.beginPath(), g.rect(330, 120, 940, 690), g.clip();
    const defile = (monte ? 1 : -1) * u * 620 * va;
    for (let i = -1; i < 9; i++) { const y = (((i * 130 + defile) % 1170) + 1170) % 1170 - 130; pave(g, i % 3 ? "#2a2036" : "#33284a", 330, y, 940, 122, 4); }
    if (!arrive) { const y = (((900 + defile * 1) % 2600) + 2600) % 2600 - 500; pave(g, "#ffcf3f", 330, y, 940, 26, 0), pave(g, "#06030a", 400, y - 420, 800, 420, 6), spectre(g, qui, 800, y - 190, 120, t, 0.2); }
    else pave(g, "#05030a", 330, 120, 940, 690, 0), monte && pave(g, "#ffe9a8", 330, 120, 940, 690, 0);
    g.restore();
    // The grille slides open.
    g.strokeStyle = "#8a7a5a", (g.lineWidth = 7);
    for (const c of [-1, 1]) for (let i = 0; i < 6; i++) { const w = 470 * (1 - 0.86 * ouvre), x0 = c < 0 ? 330 : 1270, a = x0 - c * (i / 6) * w, b = x0 - c * ((i + 1) / 6) * w; for (let y = 120; y < 800; y += 172.5) g.beginPath(), g.moveTo(a, y), g.lineTo(b, y + 172.5), g.moveTo(b, y), g.lineTo(a, y + 172.5), g.stroke(); }
    // The cabin.
    pave(g, "#4a2f3a", 190, 60, 144, 800, 10), pave(g, "#4a2f3a", 1266, 60, 144, 800, 10), pave(g, "#5a3a46", 190, 20, 1220, 104, 14), pave(g, "#3a2430", 150, 806, 1300, 100, 8);
    for (const x of [262, 1338]) pave(g, "#6a4652", x - 42, 160, 84, 280, 10), pave(g, "#6a4652", x - 42, 470, 84, 300, 10);
    g.fillStyle = "#3a2430", g.beginPath(), g.ellipse(800, 138, 256, 136, 0, Math.PI, 0), g.fill(), (g.fillStyle = "#fff1c9"), g.beginPath(), g.ellipse(800, 130, 236, 120, 0, Math.PI, 0), g.fill();
    for (let i = 0; i <= 5; i++) { const a = Math.PI * (1.17 + 0.66 * (i / 5)); write(g, i ? `−${i}` : "0", 800 + 172 * Math.cos(a), 128 + 92 * Math.sin(a), { size: 34, color: i === n && arrive ? "#e2343f" : INK }); }
    { const a = Math.PI * (1.17 + 0.66 * clamp(aig)); trait(g, "#e2343f", 9, 800, 112, 800 + 116 * Math.cos(a), 118 + 74 * Math.sin(a)), rond(g, INK, 800, 114, 15); }
    for (let i = 0; i < 6; i++) rond(g, i === n ? "#ffcf3f" : "#3a2430", 1338, 512 + i * 44, 15), write(g, i ? String(-i).replace("-", "−") : "0", 1338, 513 + i * 44, { size: 17, color: i === n ? INK : "#c9a9b4" });
    const l = 0.8 + 0.2 * sin(t * 37) * (random() < 0.9 ? 1 : -3);
    rond(g, `rgba(255,240,190,${0.1 * l})`, 800, 380, 520, 430);
    // The two of you, very straight; and he, between.
    for (const i of DEUX) { const x = i ? 1090 : 510, y = 640 + 5 * va * sin(t * 13 + i); pave(g, CAMP[i], x - 80, y + 60, 160, 220, 50), tete(g, j.nom(i), x, y, 104, { t, joie: parle ? -0.6 : j.joie[i], oeil: parle ? (i ? -1 : 1) : 0 }); }
    if (!monte || u > 1.2) nain(g, 800, 830, 330, t, { pose, bouche: parle ? j.invite : 0, mot: "Moi", oeil: parle ? sin(t * 0.8) : 0 });
    g.restore();
    const f = 1 - smooth(clamp(u / 0.5));
    if (f > 0) g.fillStyle = `rgba(5,3,10,${f})`, g.fillRect(0, 0, 1600, 900);
    if (ferme) iris(g, 1 - (t - ferme) / 0.55, 800, 460);
  });
  j.seuls = true;
  j.sono.jouer("ascenseur", { vol: 0.8, rate: monte ? 1.15 : 1 });
  await j.attendre(0.8);
  // He has things to say, in lifts.
  if (!monte && (n === 1 || random() < 0.75)) await j.attendre(0.7), (parle = true), await j.dire(j.une("nain_lift")), await j.attendre(0.35), (parle = false);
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
    g.fillStyle = ok ? `rgba(255,248,220,${clamp((t - ok) * 2)})` : "#0b0712";
    if (ok) { g.save(), (g.fillStyle = "#0b0712"), g.fillRect(0, 0, 1600, 900), g.restore(), (g.fillStyle = `rgba(255,248,220,${clamp((t - ok - 0.4) * 1.6)})`); }
    g.fillRect(0, 0, 1600, 900), rond(g, "rgba(255,190,90,.12)", 800, 450, 620);
    pave(g, "#4a4f5a", 560, 120, 480, 620, 26), pave(g, "#5c626e", 584, 144, 432, 572, 18), pave(g, "#2b2b36", 760, 220, 80, 420, 40), forme(g, "#ffcf3f", 640, 250, 690, 170, 740, 250), write(g, "!", 690, 224, { size: 50, color: INK });
    const y = 270 + 320 * bas;
    trait(g, "#8a96a8", 40, 800, 430, 800, y), pave(g, "#e2343f", 640, y - 38, 320, 76, 38), pave(g, "rgba(255,255,255,.3)", 660, y - 26, 280, 18, 9);
    for (const i of DEUX) { const x = i ? 1230 : 370, on = tenu[i]; tete(g, j.nom(i), x, 420, 100, { t, joie: ok ? 1 : 0.2, oeil: i ? -1 : 1 }), trait(g, CAMP[i], 34, x + (i ? -70 : 70), 540, i ? 930 : 670, on || ok ? y : y + 150), rond(g, "#ffd9b8", i ? 930 : 670, on || ok ? y : y + 150, 26); }
    write(g, ok ? "Lumière !" : "Ensemble !", 800, 820, { size: 92 * back(u * 2), color: ok ? "#e2343f" : "#fff1d6" });
    if (t - rate < 0.8) write(g, "En même temps…", 800, 70, { size: 52, color: "#ffcf3f" });
  });
  j.seuls = true;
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
    if (fin === "nain") return void nain(g, 1000, 830, 420 * k, t, { pose: "chaussette", bouche: j.invite });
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
  j.sono.jouer(fin === "nain" ? "couine" : "clochette", { vol: 0.6 });
  await j.attendre(0.8), await j.dire(dit), await j.attendre(0.6);
  if (fin === "urssaf") j.marcel.fait("tombe"), j.sono.jouer("boum", { vol: 0.6 }), await j.attendre(1.2), j.marcel.releve();
}
/** The best ones of tonight, one per person and per place, the last ones first. */
const garde = () => [...ALBUM].reverse().slice(0, 4);
const devant = (c: Cliche) => (c.ou === "Le hurlement muet" ? undefined : c.ou === "Ne clignez pas" ? (g: G) => nain(g, 84, 128, 58, 0) : (g: G) => spectre(g, c.qui, c.i ? 18 : 82, 34, 20, 0, 0.6));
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
    pave(g, "#7a1f4a", 0, 0, 1600, 76, 0), write(g, "Boutique souvenirs", 800, 42, { size: 58, color: "#ffe9a8" }), ampoules(g, t), pave(g, "#c98f4f", 0, 820, 1600, 90, 0);
    l.forEach((c, i) => tirage(g, c, 800 + (i - (l.length - 1) / 2) * (l.length > 2 ? 385 : 560), 420 + (i % 2) * 26, l.length > 2 ? 400 : 500, (i % 2 ? 1 : -1) * 0.04, u - 0.4 - i * 0.55, c.ou, devant(c)));
    nain(g, 70, 866, 170, t, { pose: "pancarte", mot: "14 €" });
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
  write(g, `${new Date(Date.now() - 6 * 3600e3).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}  ·  La Nuit du Flamant`, W / 2, 846, { size: 34, color: "#fff1d6" }), nain(g, 1110, 880, 190, 0);
  return c.toDataURL("image/jpeg", 0.84);
}
