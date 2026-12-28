// Three games to be played with the lights off: six cameras, a voice in the telephone, and a dark crossroads.
import { charge, grain, image, piece, serif, vignette, visage, bougie } from "./ombre";
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { maj, nomDe, son, type Manche } from "./outils";
import { abs, clamp, exp, floor, lerp, max, min, pick, random, shuffle, sin, smooth, type G } from "./pinceau";
import { pave, rond, toileDe } from "./traits";
import { DIT, type Occasion } from "./textes";
import type { Vue } from "./vues";

const texte = (id: string) => { const [o, n] = id.split("."); return (DIT[o as Occasion] as readonly string[])[+n].replace(/\.\.\. /g, ""); };

const VIES = 3;
/** The snow of an old screen: made once, then only moved about. */
let neige: HTMLCanvasElement | null = null, lignes: HTMLCanvasElement | null = null;
const laNeige = () => (neige ??= toileDe(256, 256, (g) => { const d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v, (d.data[i + 3] = 255); } g.putImageData(d, 0, 0); }));
const lesLignes = () => (lignes ??= toileDe(4, 520, (g) => { g.fillStyle = "rgba(0,0,0,.24)"; for (let y = 0; y < 520; y += 5) g.fillRect(0, y, 4, 2); }));
function brouille(g: G, x: number, y: number, w: number, h: number, a: number) {
  if (a <= 0) return;
  g.save(), (g.globalAlpha *= a), g.beginPath(), g.rect(x, y, w, h), g.clip(), (g.imageSmoothingEnabled = false);
  const dx = floor(random() * 256), dy = floor(random() * 256), n = laNeige();
  for (let i = -1; i < w / 512 + 1; i++) for (let k = -1; k < h / 512 + 1; k++) g.drawImage(n, x + i * 512 + dx, y + k * 512 + dy, 512, 512);
  g.restore();
}
// --- The cameras ------------------------------------------------------------------------------------------------
type Quoi = "qui" | "obj" | "por" | "lum";
/** What can go wrong in each room; each of them is a photograph. */
export const PIECES: { id: string; nom: string; a: string[] }[] = [
  { id: "salon", nom: "Salon", a: ["obj1", "obj2", "por1", "lum1", "lum2", "qui1", "qui2"] },
  { id: "cuisine", nom: "Cuisine", a: ["obj1", "obj2", "por1", "por2", "lum1", "lum2", "qui1", "qui2"] },
  { id: "couloir", nom: "Couloir", a: ["obj1", "obj2", "por1", "por2", "lum1", "qui1", "qui2"] },
  { id: "chambre", nom: "Chambre", a: ["obj1", "obj2", "por1", "lum1", "qui1", "qui2"] },
  { id: "cave", nom: "Cave", a: ["obj1", "obj2", "por1", "lum1", "qui1", "qui2"] },
  { id: "jardin", nom: "Jardin", a: ["obj1", "obj2", "por1", "por2", "lum1", "lum2", "qui1", "qui2"] },
];
export const NUIT = 96, CALME = 15, TROP = 4;
export const guet: Manche["joue"] = async (j) => {
  await charge([...PIECES.flatMap((p) => ["rien", ...p.a].map((a) => `veille-${p.id}-${a}`)), "veille-vous-rien", "veille-vous-un", "veille-vous-deux"]);
  const pas = battement(j), cam = [0, 1], coupe = [-9, -9], bien = [0, 0], saut = [-9, -9], mot = ["", ""], motDe = [-9, -9], vues: Record<string, number> = {}, deja = new Set<string>();
  const etat: ({ a: string; de: number } | null)[] = PIECES.map(() => null);
  let va = false, de = 0, prochaine = CALME, perdu = false, chez = -1, chezDe = 0, alarme = 0, dernier = "";
  const heure = () => (va || perdu ? clamp((j.temps - de) / NUIT) : 0), actives = () => etat.filter(Boolean).length;
  const dit = (i: Qui) => (j.temps - coupe[i] < 0 ? "Plus d’image…" : !va ? "Retenez tout" : "Quelque chose a changé ? Signalez-le");
  const vue = (i: Qui): Vue => ({ t: "guet", dit: dit(i), cam: cam[i], autre: cam[1 - i], n: bien[i], l: PIECES.map((p) => p.nom), ouvert: va, coupe: j.temps < coupe[i] || undefined });
  const montre = () => DEUX.forEach((i) => j.change(i, vue(i)));
  /** One more thing is not as it was: never under their eyes. */
  const derange = () => {
    const l = PIECES.map((_, k) => k).filter((k) => !etat[k] && k !== cam[0] && k !== cam[1]);
    if (!l.length) return void (prochaine = 1.5);
    const k = l.sort((a, b) => (vues[a] ?? -99) - (vues[b] ?? -99) + (random() - 0.5) * 12)[0], tard = heure() > 0.4, pool = PIECES[k].a.filter((a) => !deja.has(k + a) && (tard || !a.startsWith("qui")));
    const a = pick((tard && random() < 0.55 && pool.filter((x) => x.startsWith("qui")).length ? pool.filter((x) => x.startsWith("qui")) : pool.length ? pool : PIECES[k].a) as string[]);
    etat[k] = { a, de: j.temps }, deja.add(k + a), (dernier = a), (prochaine = lerp(9.5, 5, heure()) + random() * 2);
    if (a.startsWith("por")) j.sono.jouer("porte", { vol: 0.12, pan: random() - 0.5 });
    else if (a.startsWith("qui")) j.sono.jouer("pas_a", { vol: 0.14, pan: random() - 0.5 });
  };
  const ecran = (g: G, i: number, x: number, y: number, w: number, h: number) => {
    const t = j.temps, p = PIECES[cam[i]], a = etat[cam[i]], im = image(chez >= 0 ? `veille-vous-${["rien", "un", "deux"][chez]}` : `veille-${p.id}-${a?.a ?? "rien"}`), s = t - saut[i], c = t < coupe[i];
    pave(g, "#17171a", x - 22, y - 22, w + 44, h + 44, 18), pave(g, "#000", x - 6, y - 6, w + 12, h + 12, 6);
    g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip();
    if (im && !c) { const d = s < 0.25 ? (random() - 0.5) * 46 : random() < 0.01 ? 7 : 0; g.drawImage(im, x + d, y, w, h); }
    brouille(g, x, y, w, h, c ? 0.62 : s < 0.32 ? 0.85 - s * 2.4 : 0.055), g.drawImage(lesLignes(), x, y, w, h);
    (g.fillStyle = "rgba(200,225,255,.05)"), g.fillRect(x, y + ((t * 60) % (h + 160)) - 160, w, 120);
    const H = floor(heure() * 360), r = "rgba(226,234,226,.95)", b = g.createLinearGradient(0, y, 0, y + 74); b.addColorStop(0, "rgba(0,0,0,.72)"), b.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = b), g.fillRect(x, y, w, 74);
    (g.font = "700 26px 'Courier New', monospace"), (g.textBaseline = "middle"), (g.textAlign = "left"), (g.fillStyle = r), g.fillText(c ? "SIGNAL PERDU" : chez >= 0 ? "CAM 7  ICI" : `CAM ${cam[i] + 1}  ${p.nom.toUpperCase()}`, x + 22, y + 32), (g.textAlign = "right"), g.fillText(`0${min(6, floor(H / 60))}:${String(H % 60).padStart(2, "0")}`, x + w - 46, y + 32), t % 1 < 0.5 && rond(g, "#d0382e", x + w - 26, y + 31, 7);
    const m = t - motDe[i];
    if (m < 1.7) serif(g, mot[i], x + w / 2, y + h - 54, 40, bon[i] ? "#cfe6c8" : "#e2847a", clamp((1.7 - m) * 3));
    g.restore();
  };
  const bon = [true, true];
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    if (va && !perdu && chez < 0) {
      for (const i of DEUX) vues[cam[i]] = t;
      prochaine -= dt, prochaine <= 0 && derange(), (alarme = lerp(alarme, clamp((actives() - 1.6) / (TROP - 1.6)), 1 - exp(-dt * 2)));
      if (actives() >= TROP && etat.every((x) => !x || t - x.de > 3.5)) perdu = true;
      for (const i of DEUX) if (coupe[i] > 0 && t > coupe[i]) (coupe[i] = -9), (saut[i] = t), j.change(i, vue(i));
    }
    (g.fillStyle = "#070708"), g.fillRect(0, 0, 1600, 900);
    const l = g.createRadialGradient(800, 380, 100, 800, 380, 1000); l.addColorStop(0, "rgba(120,140,160,.13)"), l.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900);
    ecran(g, 0, 40, 116, 744, 512), ecran(g, 1, 816, 116, 744, 512);
    for (const i of DEUX) { const x = i ? 1188 : 412; serif(g, maj(nomDe(j, i)), x, 690, 36, CAMP[i]); for (let k = 0; k < bien[i]; k++) pave(g, CAMP[i], x + (k - (bien[i] - 1) / 2) * 24 - 8, 722, 16, 4, 0); }
    // How badly the house is doing.
    if (va && chez < 0) (g.globalAlpha = 0.3 + 0.7 * alarme * (0.7 + 0.3 * sin(t * 8))), serif(g, actives() >= TROP - 1 ? "Trop de choses ont changé !" : alarme > 0.3 ? "Il se passe des choses" : "", 800, 786, 40, "#e2847a"), (g.globalAlpha = 1);
    if (!va && !perdu && chez < 0) serif(g, "Retenez tout.", 800, 786, 48);
    if (perdu) (g.fillStyle = `rgba(0,0,0,${0.35 + 0.3 * random()})`), g.fillRect(0, 0, 1600, 900);
    if (chez >= 0 && t - chezDe > 1e6) return;
    vignette(g, 0.55), grain(g, 0.05), u < 1 && ((g.fillStyle = `rgba(2,2,4,${1 - u})`), g.fillRect(0, 0, 1600, 900));
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "guet", va, perdu, cam: [...cam], etat: etat.map((x) => x && x.a), bien: [...bien], heure: heure(), chez, coupe: coupe.map((x) => j.temps < x) });
  j.tous(vue);
  j.ecoute = (i, r) => {
    if (perdu || chez >= 0 || j.temps < coupe[i]) return;
    if (r.r === "cam" && PIECES[r.i] && r.i !== cam[i]) (cam[i] = r.i), (saut[i] = j.temps), j.sono.jouer("camera", { vol: 0.32, ...son(i) }), montre();
    if (r.r === "signale" && va) {
      const e = etat[cam[i]], ok = !!e && e.a.slice(0, 3) === (r.q as Quoi);
      (bon[i] = ok), (motDe[i] = j.temps), (saut[i] = j.temps);
      if (ok) (mot[i] = pick(["C’est noté.", "Bien vu.", "Voilà. Comme avant."])), (etat[cam[i]] = null), bien[i]++, (j.joie[i] = 0.8), j.signe(i, "oui"), j.sono.jouer("camera", { vol: 0.5, ...son(i) });
      else (mot[i] = "Non. L’image coupe."), (coupe[i] = j.temps + 5), j.signe(i, "non"), j.sono.jouer("parasites", { vol: 0.4, ...son(i) });
      montre();
    }
  };
  // First, the house as it is.
  await j.attendre(17), (va = true), (de = j.temps), (prochaine = 1.2), montre(), j.compte(NUIT);
  await j.jusqua(() => perdu || heure() > 0.55, NUIT), !perdu && void j.dire(j.une("guet_tard"), "calme", undefined, "lent").catch(() => 0);
  await j.jusqua(() => perdu, NUIT * 0.42), j.compte(null);
  if (perdu) {
    j.sono.jouer("neon"), j.sono.jouer("surgit", { apres: 0.9, vol: 0.8 }), (j.joie = [-1, -1]), j.tous({ t: "mur", mot: "Plus d’image" }), await j.attendre(1), (j.scene.secousse = 1), DEUX.forEach((i) => ((coupe[i] = j.temps + 9), j.signe(i, "toc")));
    await j.attendre(0.8), await j.dire(j.une("guet_non"), "choc");
    return { ok: false, note: clamp((bien[0] + bien[1]) / 14) * 0.5 };
  }
  // Six in the morning, or nearly. There was one more camera.
  va = false, j.ecoute = null, (coupe[0] = coupe[1] = j.temps + 1.3), j.sono.tais(), j.sono.jouer("parasites", { vol: 0.5 }), j.tous({ t: "mur", mot: "Regardez le mur" });
  await j.attendre(1.3), (coupe[0] = coupe[1] = -9);
  for (const [n, s, b] of [[0, 3, "camera"], [1, 1.9, "respire"], [2, 1.5, "approche"]] as const) (chez = n), (chezDe = j.temps), (saut[0] = saut[1] = j.temps), j.sono.jouer(b, { vol: 0.6 }), await j.attendre(s);
  j.sono.jouer("surgit", { vol: 0.9 }), (j.scene.secousse = 1), (coupe[0] = coupe[1] = j.temps + 9), DEUX.forEach((i) => j.signe(i, "toc")), await j.attendre(1);
  void dernier, (j.joie = [1, 1]), await j.dire(j.une("guet_oui"), "calme", undefined, "lent");
  return { ok: true, note: clamp(0.5 + (bien[0] + bien[1]) / 24) };
};

// --- Hello? --------------------------------------------------------------------------------------------------------
/** What he sees, hears or smells, where he is; and what is written on the plan. */
export const INDICES: Record<string, string> = { horloge: "L’horloge", gaz: "La gazinière", bain: "La baignoire", lit: "Le lit", manteaux: "Les manteaux", piano: "Le piano", fenetre: "La fenêtre", miroir: "Le miroir", carrelage: "Le carrelage", frigo: "Le frigo", poupees: "Les poupées", livres: "Les livres", lessive: "La lessive", bougies: "Les bougies", tapis: "Le tapis" };
export const NOMS_P = ["Porte 1", "Porte 2", "Porte 3", "Porte 4"];
/** Four rooms, three things in each: every second thing is in two of them. */
export function plan4(): string[][] {
  const l = shuffle(Object.keys(INDICES)), p: string[][] = [[], [], [], []];
  // Two that are shared by two doors, around the house; one that is only there.
  for (let k = 0; k < 4; k++) p[k].push(l[k]), p[(k + 1) % 4].push(l[k]);
  for (let k = 0; k < 4; k++) p[k].push(l[4 + k]);
  return p.map(shuffle);
}
/** What he says, before he tries door `k`: first what leaves a doubt, then what does not. */
export function aveux(p: string[][], k: number, clair = true): string[] {
  const doubles = p[k].filter((x) => p.filter((q) => q.includes(x)).length > 1), seul = p[k].find((x) => !doubles.includes(x))!;
  return clair || random() < 0.5 ? [pick(doubles), seul] : shuffle(doubles);
}
export const COUPS = 6;
export const allo: Manche["joue"] = async (j) => {
  await charge(["veille-couloir-yeux", "aveugle-debout", "grand-buste-vrai", "grand-buste-vrai-vide", "noir", "ouvert"]);
  const pas = battement(j);
  let vies = VIES, n = 0, la = 0, tenu = -1, but = -1, ouvert = false, choc = -9, tape = -9, x = 0, titre = "", un: Qui = 0, p = plan4(), fin = false, num = 0, tension = 0;
  // Where each door is on the wall, from the left to the right.
  const PORTES = [[446, 620], [590, 440], [1046, 440], [1372, 700]];
  j.tableau((g, u) => {
    const t = j.temps, dt = pas(), e = t - choc, q = t - tape;
    tension = lerp(tension, ouvert ? 1 : 0, 1 - exp(-dt * 1.4)), (x = lerp(x, tenu < 0 ? 0 : (tenu - 1.5) / 1.5, 1 - exp(-dt * 3)));
    piece(g, "veille-couloir-yeux", 1.06 + 0.03 * tension + 0.008 * sin(t * 0.8), 800 - x * 60, 420), (g.fillStyle = `rgba(3,4,10,${0.2 + 0.14 * tension + (sin(t * 27) > 0.96 ? 0.25 : 0)})`), g.fillRect(0, 0, 1600, 900);
    // Twice, between two flickers: at the end of the corridor.
    if (la > 0 && t - la < 0.9) { const s = t - la, im = image("aveugle-debout"); if (s < 0.12 || (s > 0.5 && s < 0.58)) (g.fillStyle = "rgba(0,0,0,.9)"), g.fillRect(0, 0, 1600, 900); else if (im && s < 0.5) g.save(), (g.globalAlpha = 0.9), g.drawImage(im, 800 - (400 * im.width) / im.height / 2, 330, (400 * im.width) / im.height, 400), g.restore(); }
    // The door that is held has a little light on it.
    if (tenu >= 0) { const [X, H] = PORTES[tenu], l = g.createRadialGradient(X, 470, 10, X, 470, H * 0.7), k = q < 0.8 ? 0.35 + 0.35 * sin(t * 60) : 0.32; l.addColorStop(0, `rgba(255,196,120,${k})`), l.addColorStop(1, "rgba(255,170,90,0)"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900); }
    for (let k = 0; k < 4; k++) { const [X, H] = PORTES[k], on = k === tenu; serif(g, String(k + 1), X, 480 - H * 0.58, 40 + H * 0.05, on ? "#ffd79a" : "#cfc6b2", on ? 1 : 0.85); if (on) pave(g, "#caa765", X - 24, 470, 48, 12, 2), rond(g, "#caa765", X + 24, 476, 9); }
    vignette(g, 0.7, 800, 440, 1080, 320), grain(g, 0.06);
    if (e < 2.1) {
      (g.fillStyle = "#030304"), g.fillRect(0, 0, 1600, 900);
      if (e > 0.35) visage(g, e % 0.17 < 0.05 ? "grand-buste-vrai" : "grand-buste-vrai-vide", 800 + (random() - 0.5) * 20, 420 + (random() - 0.5) * 20, 280 + 260 * smooth((e - 0.35) * 3), { a: clamp((2 - e) * 4), penche: 0.05 * sin(t * 41) });
      return;
    }
    for (let k = 0; k < VIES; k++) bougie(g, 740 + k * 60, 96, 46, t + k, k < vies, k === vies ? e : 9);
    serif(g, titre, 800, 770, 48);
    for (let k = 0; k < COUPS; k++) pave(g, k < n ? "#e9e2d2" : "rgba(233,226,210,.2)", 800 + (k - (COUPS - 1) / 2) * 34 - 11, 836, 22, 3, 0);
    if (u < 1) (g.fillStyle = `rgba(2,2,4,${1 - u})`), g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "allo", n, but, tenu, ouvert, vies, un, fin, plan: p, dit: titre });
  const portes = (): Vue => ({ t: "allo", role: "portes", dit: ouvert ? "Quelle porte ?" : "Écoutez l’autre", la: p.map((q, k) => ({ nom: NOMS_P[k], quoi: q.map((s) => INDICES[s]) })), tenu, ouvert });
  /** A whisper, for one ear only. */
  const souffle = (id: string) => { const k = j.une(id as Occasion); num++, j.change(un, { t: "allo", role: "oreille", dit: "Répétez ce qu’il dit", k, mot: texte(k), num } as Vue), j.sono.jouer("chuchote", { vol: 0.1, ...son(un) }); };
  j.ecoute = (i, r) => {
    if (r.r !== "case" || i === un || !ouvert || !(r.i >= 0 && r.i < 4) || r.i === tenu) return;
    tenu = r.i, j.sono.jouer("verrou", { vol: 0.5, pan: (tenu - 1.5) / 1.6 }), j.change(i, portes());
  };
  const roles = async (i: Qui) => {
    un = i, (tenu = -1), (p = plan4()), (titre = `${maj(nomDe(j, un))}, le téléphone à l’oreille.`), j.montre(un, { t: "allo", role: "oreille", dit: "Il va appeler", k: "", mot: "", num: ++num }), j.montre(un ? 0 : 1, portes());
    j.sono.jouer("sonnerie", { vol: 0.4, ...son(un) }), await j.attendre(2.6), souffle("nain_allo_salut"), await j.attendre(4.2);
  };
  for (n = 0; n < COUPS && vies > 0; n++) {
    if (n === 0 || n === COUPS / 2) await roles(n ? (un ? 0 : 1) : random() < 0.5 ? 0 : 1);
    const autre = [0, 1, 2, 3].filter((k) => k !== but), dure = 13.5 - n * 1.1;
    but = pick(autre), (tenu = -1), (ouvert = true), (titre = "Il est derrière une porte."), j.montre(un ? 0 : 1, portes());
    const [a, b] = aveux(p, but, n < 4);
    souffle(`nain_allo_${a}`), j.compte(dure), j.sono.jouer("pas_a", { vol: 0.25 });
    await j.attendre(dure * 0.42), souffle(`nain_allo_${b}`), await j.attendre(dure * 0.36), j.sono.jouer("pas_b", { vol: 0.4 }), (n === 1 || n === 4) && ((la = j.temps), j.sono.jouer("neon", { vol: 0.5 })), await j.attendre(dure * 0.22);
    ouvert = false, j.compte(null), (titre = ""), (tape = j.temps), j.change(un ? 0 : 1, portes()), j.sono.jouer("poignee", { vol: 0.9, pan: (but - 1.5) / 1.6 }), await j.attendre(1.3);
    if (tenu === but) {
      titre = pick(["Fermé.", "Il n’insiste pas.", "Il s’en va."]), DEUX.forEach((i) => j.signe(i, "oui")), (j.joie = [0.8, 0.8]), j.sono.jouer("toque", { vol: 0.5, pan: (but - 1.5) / 1.6 }), souffle("nain_allo_ferme"), await j.attendre(2.8);
    } else {
      vies--, (choc = j.temps), j.sono.jouer("porte", { vol: 0.8, pan: (but - 1.5) / 1.6 }), j.sono.jouer("surgit", { apres: 0.35, vol: 0.9 }), DEUX.forEach((i) => j.signe(i, "toc")), (j.scene.secousse = 1.2), (j.joie = [-1, -1]), await j.attendre(2.4), (titre = `C’était la porte ${but + 1}.`), vies > 0 && souffle("nain_allo_ouvert"), await j.attendre(2.6);
    }
  }
  fin = true, j.ecoute = null, (titre = ""), j.tous({ t: "mur", mot: vies > 0 ? "Raccrochez" : "Il est entré" });
  await j.dire(j.une(vies > 0 ? "allo_oui" : "allo_non"), vies > 0 ? "calme" : "choc", undefined, "lent");
  return { ok: vies > 0, note: vies > 0 ? 0.55 + 0.15 * vies : 0.2 };
};

// --- The crossroads ----------------------------------------------------------------------------------------------------
export const CARREFOURS = 7, PILE = 12;
export const flash: Manche["joue"] = async (j) => {
  await charge(["carrefour", "aveugle-debout", "aveugle-tend", "grand-buste-vrai", "grand-buste-vrai-vide", "ouvert"]);
  const pas = battement(j), X = [372, 800, 1228];
  let vies = VIES, n = 0, pile = PILE, eclair = -9, lui = 1, pres = 0, sortie = 0, choc = -9, marche = -9, vers = 0, ouvert = false, bouge = 0, vu = { lui: 1, pres: 0 }, titre = "", fin = false, craie = 0;
  const fautes: number[][] = [];
  const un: Qui = random() < 0.5 ? 0 : 1, deux: Qui = un ? 0 : 1;
  const flashe = (): Vue => ({ t: "flash", role: "flash", dit: "Un éclair. Pas plus.", pile, ouvert }), jambes = (): Vue => ({ t: "flash", role: "jambes", dit: "La flamme fuit la sortie", sortie, ouvert });
  /** What the flash shows: the crossroads, and who stands there. */
  const scene = (g: G, a: number, v: typeof vu) => {
    piece(g, "carrefour", 1, 800, 450, a);
    const im = image(v.pres > 1 ? "aveugle-tend" : "aveugle-debout");
    if (im) { const h = [330, 430, 600, 860][min(3, v.pres)], w = (h * im.width) / im.height, y = [640, 690, 800, 1010][min(3, v.pres)]; g.save(), (g.globalAlpha *= a), g.drawImage(im, X[v.lui] + (800 - X[v.lui]) * 0.13 * v.pres - w / 2, y - h, w, h), g.restore(); }
    (g.globalAlpha = a * 0.5), serif(g, "| ".repeat(craie), 800, 560, 30, "#e9e2d2"), (g.globalAlpha = 1);
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = pas(), e = t - eclair, c = t - choc, m = t - marche;
    (g.fillStyle = "#020203"), g.fillRect(0, 0, 1600, 900);
    if (ouvert && t > bouge && e > 0.4) {
      // He goes from one passage to the other: only the ear can tell.
      const la = lui;
      lui = pick([0, 1, 2].filter((k) => k !== lui)), (bouge = t + lerp(6.2, 3.6, n / CARREFOURS) + random() * 1.6), j.sono.jouer(random() < 0.5 ? "pas_a" : "pas_b", { vol: 0.5 + 0.12 * pres, pan: (lui - 1) * 0.8 }), void la;
    }
    void dt;
    // The eye gets used to it: three holes, darker than the rest.
    if (e > 0.26 && !fin) piece(g, "carrefour", 1 + 0.006 * sin(t * 0.5), 800 + 5 * sin(t * 0.33), 450, (0.15 + 0.02 * sin(t * 2.3)) * clamp((m - 1.2) * 2));
    // Half a blink of light; then what stays in the eye.
    if (e < 0.26) scene(g, 1, vu), (g.fillStyle = `rgba(255,255,255,${clamp(0.5 - e * 4)})`), g.fillRect(0, 0, 1600, 900);
    else if (e < 2.2) { const a = 0.36 * (1 - (e - 0.26) / 1.94); g.save(), scene(g, a, vu), (g.globalCompositeOperation = "multiply"), (g.fillStyle = "#6fae8e"), g.fillRect(0, 0, 1600, 900), g.restore(); }
    if (m < 1.5) { const q = smooth(m / 1.5), y = 8 * abs(sin(m * 9)); g.save(), (g.globalAlpha = 0.07 * (1 - q)), piece(g, "carrefour", 1 + 1.6 * q, X[vers], 450 + y), g.restore(); }
    if (fin) piece(g, "ouvert", 1.04 + 0.2 * clamp(m / 5), 700, 470, clamp(m - 0.8));
    if (c < 2) {
      (g.fillStyle = "#020203"), g.fillRect(0, 0, 1600, 900);
      if (c > 0.12) visage(g, c % 0.16 < 0.05 ? "grand-buste-vrai" : "grand-buste-vrai-vide", 800 + (random() - 0.5) * 24, 420 + (random() - 0.5) * 24, 300 + 280 * smooth((c - 0.12) * 4), { a: clamp((1.9 - c) * 4), penche: 0.06 * sin(t * 40) });
      if (c > 0.12 && c < 0.2) (g.fillStyle = "rgba(255,255,255,.8)"), g.fillRect(0, 0, 1600, 900);
      return;
    }
    for (let k = 0; k < VIES; k++) bougie(g, 740 + k * 60, 96, 46, t + k, k < vies, k === vies ? c : 9);
    serif(g, titre, 800, 770, 46), !fin && [0, 1, 2].forEach((k) => serif(g, ["À gauche", "Tout droit", "À droite"][k], X[k], 660, 30, "#cfc6b2", ouvert ? 0.8 : 0));
    for (let k = 0; k < CARREFOURS; k++) pave(g, k < n ? "#e9e2d2" : "rgba(233,226,210,.2)", 800 + (k - (CARREFOURS - 1) / 2) * 34 - 11, 836, 22, 3, 0);
    grain(g, 0.05), u < 0.6 && ((g.fillStyle = `rgba(2,2,4,${1 - u / 0.6})`), g.fillRect(0, 0, 1600, 900));
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "flash", n, lui, sortie, pres, pile, ouvert, vies, un, fin, encore: bouge - j.temps, fautes });
  j.montre(un, flashe()), j.montre(deux, jambes());
  let choix = -1;
  j.ecoute = (i, r) => {
    if (!ouvert) return;
    if (r.r === "toc" && i === un && pile > 0 && j.temps - eclair > 0.7) {
      // He saw it too.
      pile--, (eclair = j.temps), (vu = { lui, pres }), (pres = min(3, pres + (random() < 0.6 ? 1 : 0))), j.sono.jouer("photo", { vol: 0.8 }), j.sono.jouer("claquement", { apres: 0.5, vol: 0.4, pan: (lui - 1) * 0.8 }), j.change(un, flashe());
      if (bouge - j.temps < 1.1) bouge = j.temps + 1.1 + random();
    }
    if (r.r === "case" && i === deux && r.i >= 0 && r.i < 3 && choix < 0) choix = r.i;
  };
  titre = `${maj(nomDe(j, un))} éclaire. ${maj(nomDe(j, deux))} avance.`, await j.attendre(3.6);
  while (n < CARREFOURS && vies > 0) {
    // Never the same way out, and he is often in it.
    const l = [0, 1, 2].filter((k) => k !== sortie || !n);
    sortie = pick(l), (lui = random() < 0.6 ? sortie : pick([0, 1, 2])), (pres = min(1, floor(n / 4))), (choix = -1), (ouvert = true), (titre = n ? "" : "Il est là, quelque part."), (bouge = j.temps + 3 + random() * 3), (craie = n), j.change(un, flashe()), j.change(deux, jambes()), j.sono.jouer("respire", { vol: 0.35, pan: (lui - 1) * 0.8 });
    const s = j.temps, trop = 19 - n;
    await j.jusqua(() => choix >= 0, trop);
    const c = choix, tard = c < 0;
    ouvert = false, (titre = ""), j.change(un, flashe()), j.change(deux, jambes());
    if (tard || c === lui) {
      fautes.push([c, lui, sortie, Math.round(j.temps - s)]);
      vies--, (choc = j.temps), j.sono.jouer("approche", { vol: 0.6 }), j.sono.jouer("surgit", { apres: 0.12, vol: 0.9 }), DEUX.forEach((i) => j.signe(i, "toc")), (j.scene.secousse = 1.2), (j.joie = [-1, -1]), await j.attendre(2.5), (titre = tard ? "Trop lent. Il vous a trouvés." : "Il était là."), await j.attendre(1.4);
    } else {
      vers = c, (marche = j.temps), j.sono.jouer(c === 1 ? "pas_a" : "pas_b", { vol: 0.35, pan: (c - 1) * 0.6 }), await j.attendre(1.5);
      if (c === sortie) n++, DEUX.forEach((i) => j.signe(i, "oui")), (j.joie = [0.7, 0.7]);
      else (titre = "Un mur. Demi-tour."), j.sono.jouer("pose", { vol: 0.5 }), (pile = max(0, pile - 1)), await j.attendre(1.3);
    }
    // A little light for those who have none left.
    if (!pile && n < CARREFOURS) pile = 2, (titre = "Deux éclairs, au fond de la poche.");
  }
  fin = vies > 0, (ouvert = false), (titre = ""), (marche = j.temps), j.ecoute = null, j.tous({ t: "mur", mot: fin ? "La sortie" : "Il vous a" });
  if (fin) j.sono.jouer("porte", { vol: 0.5 }), (j.joie = [1, 1]);
  await j.dire(j.une(fin ? "flash_oui" : "flash_non"), fin ? "calme" : "choc", undefined, "lent");
  return { ok: fin, note: fin ? 0.55 + 0.15 * vies : n / CARREFOURS / 2 };
};

