// The egg, from the nest to the first word: kept warm, cracked, fed, rocked. It is his; you do the work.
import { DEUX, type Jeu, type Qui } from "./jeu";
import { coquille } from "./jouets";
import { choisir, CX, pastille, son } from "./outils";
import { miam, type Miam } from "./pictos";
import { abs, back, box, clamp, cos, disc, exp, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write } from "./pinceau";
import { ESPECES, NICHEE, Poussin, PRENOMS, type Espece } from "./poussin";
import { tete } from "./tetes";

const X = 1010, Y = 838;
const TEINTE: Record<Espece, string> = { flamant: "Le rose", dragon: "Le vert", veau: "Le brun", canard: "Le jaune", disco: "Le mauve", crevette: "L’orange", fantome: "Le pâle" };
/** Three eggs, one is taken, the others roll away. */
export async function nid(j: Jeu): Promise<Espece> {
  const l = shuffle(NICHEE).slice(0, 3), noms = l.map((e) => TEINTE[e]);
  let pris = -1, de = 0;
  j.tableau((g, u) => {
    l.forEach((e, i) => {
      const v = pris < 0 ? 0 : j.temps - de, x = CX + (i - 1) * 270 + (pris >= 0 && i !== pris ? (i < pris ? -1 : 1) * v * v * 900 : pris === i ? lerp(0, X - CX - (i - 1) * 270, smooth(v)) : 0), k = back(u * 2 - i * 0.3);
      if (k <= 0) return;
      g.save(), g.translate(x, 560 + (pris === i ? smooth(v) * 100 : 0)), g.scale(k, k), g.rotate(pris >= 0 && i !== pris ? (i < pris ? -v : v) * 4 : 0.1 * sin(u * 9 + i * 2) * max(0, sin(u * 1.7 + i)));
      coquille(g, ESPECES[e][0], 104, u);
      g.restore();
      if (pris < 0) write(g, noms[i], x, 752, { size: 48, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
    });
  });
  const vote = async (dit: string, s: number) => choisir(j, dit, noms, s);
  let r = await vote("Lequel on garde ?", 22);
  if (r[0] !== r[1]) await j.dire("accord.0", "doute"), (r = await vote("Le même, tous les deux", 15));
  // Nobody agrees: the egg decides.
  pris = r[0] === r[1] && r[0] >= 0 ? r[0] : pick(r.filter((x) => x >= 0).concat(0)), (de = j.temps);
  j.tous({ t: "mur", mot: noms[pris] });
  j.sono.jouer("roule", { vol: 0.5 }), j.sono.jouer("bon", { apres: 0.6 });
  await j.attendre(1.1);
  return l[pris];
}
/** Two telephones, two bellies, and nobody moves. */
export async function couve(j: Jeu, f: Poussin) {
  const e = [0, 0], dit = [0, 0];
  let chaud = 0.12, avant = j.temps, froid = -9, sent = 0, plein = false;
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.05), bien = DEUX.every((i) => e[i] < 0.9 && j.temps - dit[i] < 1.4);
    avant = j.temps;
    chaud = clamp(chaud + dt * (bien ? 0.075 : -0.09));
    f.bouge = bien ? 0.35 * sin(u * 2.2) : sin(u * 40) * 0.7;
    write(g, "Au chaud", CX, 150, { size: 92, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    // A thermometer, lying down.
    g.fillStyle = "rgba(0,0,0,.45)", box(g, CX - 300, 230, 600, 56, 28), g.fill();
    g.fillStyle = `hsl(${lerp(205, 8, chaud)},88%,62%)`, box(g, CX - 290, 240, max(36, 580 * chaud), 36, 18), g.fill();
    for (let i = 0; i < 5; i++) {
      const q = (u * 0.4 + i / 5) % 1;
      g.strokeStyle = `rgba(255,170,90,${chaud * 0.7 * (1 - q)})`, (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath();
      for (let k = 0; k < 9; k++) g.lineTo(X - 80 + i * 40 + 9 * sin(k * 0.9 + u * 3), Y - 230 - q * 150 - k * 9);
      g.stroke();
    }
    DEUX.forEach((i) => {
      const x = CX + (i ? 330 : -330), mal = e[i] >= 0.9;
      tete(g, j.nom(i), x + (mal ? 7 * sin(u * 60) : 0), 420, 92, { t: j.scene.t, joie: mal ? -0.9 : 0.8, oeil: i ? -1 : 1 });
      if (mal) pastille(g, "Ça bouge !", x, 560, j.tons.vif, "#fff6e2", 38);
    });
  });
  void j.dire(j.une("couve"), "tendre").catch(() => 0);
  const vue = (c: number) => j.tous({ t: "oeuf", couleur: ESPECES[f.espece][0], casse: false, chaud: c });
  vue(0.1);
  j.ecoute = (i, r) => {
    if (r.r !== "bouge") return;
    // One jolt is forgiven; a dance is not.
    e[i] = lerp(e[i], min(4, Math.max(0, Number(r.e) || 0)), 0.45), (dit[i] = j.temps);
  };
  await j.attendre(1.2);
  await j.jusqua(() => {
    if (abs(chaud - sent) > 0.08) (sent = chaud), DEUX.forEach((i) => j.change(i, { chaud: Math.round(chaud * 100) / 100 }));
    if (j.temps - froid > 7 && !j.sono.parole && DEUX.some((i) => e[i] >= 1.4)) (froid = j.temps), void j.dire(j.une("couve_froid"), "choc").catch(() => 0);
    return (plein = chaud >= 1);
  }, 45);
  j.ecoute = null;
  f.bouge = 0;
  j.sono.jouer("coeur");
  return plein;
}
/** Somebody is knocking. */
export async function eclot(j: Jeu, f: Poussin) {
  let coups = 0, der = -9;
  const BUT = 18, ouvre = { de: -1 };
  j.tableau((g, u) => {
    const q = max(0, 1 - (j.temps - der) * 5);
    f.bouge = f.sorti ? 0 : q * sin(u * 50);
    if (!f.sorti) f.fele = clamp(coups / BUT);
    if (ouvre.de >= 0) f.coquilles(g, j.temps - ouvre.de);
    else write(g, "Toc toc !", CX, 260, { size: 120 + 26 * q, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
  });
  j.scene.sombre = 0;
  void j.dire(j.une("casse_oeuf"), "choc").catch(() => 0);
  j.tous({ t: "oeuf", couleur: ESPECES[f.espece][0], casse: true, chaud: 1 });
  j.ecoute = (i, r) => {
    if (r.r !== "secoue" || coups >= BUT) return;
    coups++, (der = j.temps);
    j.sono.jouer("cran", { ...son(i), rate: 0.7 + coups * 0.035 });
    if (!(coups % 4)) j.scene.eclat(X, Y - 110, ESPECES[f.espece][0], 6, 240);
  };
  await j.jusqua(() => coups >= BUT, 14);
  coups = BUT;
  j.ecoute = null;
  j.sono.jouer("oeuf");
  await j.attendre(0.9);
  f.sorti = 1, (ouvre.de = j.temps), (f.content = 1);
  j.scene.fete(X, 640, 70);
  j.sono.jouer(f.espece === "veau" ? "meuh" : f.espece === "disco" ? "revele" : f.espece === "dragon" ? "flambe" : "piou", { apres: 0.3, rate: f.espece === "veau" ? 1.7 : 1 });
  j.tous({ t: "mur", mot: "Oh !" });
  j.marcel.humeur = "tendre";
  await j.attendre(1.5);
  await j.dire(`naissance.${NICHEE.indexOf(f.espece)}`, "choc", "montre");
}
export async function prenom(j: Jeu, f: Poussin) {
  const l = shuffle(PRENOMS).slice(0, 4);
  void j.dire("prenom.0", "tendre").catch(() => 0);
  const got = await choisir(j, "On l’appelle…", l, 20), [a, b] = got.map((i, q) => l[i] ?? l[got[q ? 0 : 1]] ?? l[0]);
  f.nom = a === b ? a : `${a}-${b}`;
  j.tous({ t: "mur", mot: f.nom });
  f.content = 1;
  j.sono.jouer("bon"), j.sono.jouer("piou", { apres: 0.4 });
  j.tableau((g, u) => write(g, f.nom, CX, 330, { size: 130 * back(u * 2), w: 1000, rows: 2, color: j.tons.or, shade: "rgba(0,0,0,.5)" }));
  j.scene.sombre = 0;
  await j.dire(a === b ? "prenom_ok.0" : "prenom_deux.0", "joie");
}
/** Middle of the stage, large; afterwards back by his father. */
async function avance(j: Jeu, f: Poussin, k: number) {
  f.vers = X - 90;
  const k0 = f.k, de = j.temps;
  await j.jusqua(() => ((f.k = lerp(k0, k, smooth((j.temps - de) / 1.6))), abs(f.x - f.vers) < 4 && j.temps - de > 1.6), 6);
}
export async function rentre(j: Jeu, f: Poussin) {
  f.vers = 108, (f.bec = 0), (f.dort = false);
  const k0 = f.k, k1 = taille(f.age), de = j.temps;
  await j.jusqua(() => ((f.k = lerp(k0, k1, smooth((j.temps - de) / 1.4))), j.temps - de > 1.4), 3);
}
export const taille = (age: number) => 0.62 + age * 0.05;

// --- Fed ------------------------------------------------------------------------------------------------
/** He runs about with his beak open; you pull, and let go. */
export async function faim(j: Jeu, f: Poussin): Promise<boolean> {
  const vol: { k: Miam; x: number; y: number; vx: number; vy: number; a: number; i: Qui; sol: number }[] = [], BUT = 6, T = 34, vise = [{ x: 0, y: 0 }, { x: 0, y: 0 }], sort = [0, 0], miams: Miam[] = ["crevette", "fromage", "cacahuete", "poisson", "chaussette"];
  let mange = 0, avant = j.temps, but = X - 90, change = 0, mot = "", dit = -9;
  const depart = (i: Qui) => [CX + (i ? 350 : -350), 610] as const, bouche = () => [f.x + 6 * f.k, f.y - 128 * f.k] as const;
  await avance(j, f, 1.15);
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.05), T1 = j.temps;
    avant = T1;
    if (T1 > change) (change = T1 + 1.3 + random() * 1.4), (but = CX - 230 + random() * 460);
    f.vers = but;
    const [bx, by] = bouche(), pres = vol.some((v) => v.sol < 0 && hypot(v.x - bx, v.y - by) < 260);
    f.bec = lerp(f.bec, pres ? 1 : 0.25 + 0.2 * sin(u * 8), min(1, dt * 12));
    for (let q = vol.length; q--;) {
      const v = vol[q];
      if (v.sol >= 0) {
        if (T1 - v.sol > 1.2) vol.splice(q, 1);
        continue;
      }
      v.vy += 1500 * dt, (v.x += v.vx * dt), (v.y += v.vy * dt), (v.a += dt * 6);
      if (hypot(v.x - bx, v.y - by) < 62 && v.vy > -200) {
        vol.splice(q, 1), mange++, (f.content = 0.5), (mot = v.k === "chaussette" ? "Même la chaussette !" : pick(["Miam !", "Gloups !", "Encore !"])), (dit = T1);
        j.sono.jouer("croque", son(v.i)), j.scene.eclat(bx, by, "#ffe36b", 12, 300);
      } else if (v.y > 826) (v.y = 826), (v.sol = T1), j.sono.jouer("splatch", { vol: 0.35, ...son(v.i) });
    }
    write(g, "À table !", CX, 118, { size: 84, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    for (let i = 0; i < BUT; i++) miam(g, "crevette", CX + (i - (BUT - 1) / 2) * 74, 212, i < mange ? 30 : 20, i < mange ? 0.2 * sin(u * 5 + i) : 0), i >= mange && ((g.fillStyle = "rgba(20,5,30,.55)"), disc(g, CX + (i - (BUT - 1) / 2) * 74, 212, 32), g.fill());
    DEUX.forEach((i) => {
      const [x, y] = depart(i), a = vise[i];
      tete(g, j.nom(i), x, y + 76, 54, { t: j.scene.t, joie: 0.7, oeil: i ? -1 : 1 });
      if (a.y > 0.08) {
        // Where it would go, for the first half of the way.
        const vx = -a.x * 900 + (i ? -1 : 1) * 200, vy = -500 - a.y * 850;
        g.fillStyle = "#fff6e2";
        for (let q = 1; q < 9; q++) disc(g, x + vx * q * 0.055, y + vy * q * 0.055 + 750 * (q * 0.055) ** 2, 8 - q * 0.6), g.fill();
      }
      if (T1 - sort[i] > 0.35) miam(g, miams[(floor(sort[i] * 7) + i) % miams.length], x - a.x * -40, y + a.y * 40, 38, 0.2 * sin(u * 3));
    });
    for (const v of vol) (g.globalAlpha = v.sol < 0 ? 1 : 1 - (T1 - v.sol) / 1.2), miam(g, v.k, v.x, v.y, 34, v.a), (g.globalAlpha = 1);
    if (T1 - dit < 0.8) write(g, mot, f.x, f.y - 300 * f.k - (T1 - dit) * 60, { size: 56, color: "#ffe36b", shade: "rgba(0,0,0,.5)" });
  });
  j.scene.sombre = 0.12;
  j.temoin = () => ({ x: f.x, but, depart: DEUX.map(depart), bouche: bouche() });
  await j.dire(j.une("faim"), "choc", "montre");
  j.tous({ t: "fronde", tour: true, dit: "Tirez, lâchez !" });
  let coup = 0;
  j.ecoute = (i, r) => {
    if (r.r !== "fronde") return;
    const x = clamp(Number(r.x) || 0, -1, 1), y = clamp(Number(r.y) || 0);
    vise[i] = { x, y };
    if (!r.f) return;
    const [x0, y0] = depart(i);
    vol.push({ k: miams[(floor(sort[i] * 7) + i) % miams.length], x: x0, y: y0, vx: -x * 900 + (i ? -1 : 1) * 200, vy: -500 - y * 850, a: 0, i, sol: -1 });
    vise[i] = { x: 0, y: 0 }, (sort[i] = j.temps);
    j.sono.jouer("bond", son(i));
    coup++;
    // The band is drawn again: a new number, a new sling.
    j.montre(i, { t: "fronde", tour: true, dit: coup % 2 ? "Encore !" : "Tirez, lâchez !" });
  };
  j.compte(T);
  await j.jusqua(() => mange >= BUT, T);
  j.compte(null);
  j.ecoute = null, (j.temoin = null);
  const ok = mange >= BUT;
  f.bec = 0;
  j.tous({ t: "mur", mot: ok ? "Repu !" : "Il boude" });
  j.sono.jouer(ok ? "bon" : "faux");
  if (ok) (f.content = 1), j.scene.fete(f.x, 520, 50);
  await j.dire(j.une(ok ? "faim_oui" : "faim_non"), ok ? "tendre" : "doute");
  return ok;
}
const floor = Math.floor;

// --- Rocked ---------------------------------------------------------------------------------------------
export async function berce(j: Jeu, f: Poussin): Promise<boolean> {
  const x = [0, 0], T = 32, W0 = 1.55;
  let dodo = 0.1, avant = j.temps, larme = 0, pleure = 0;
  await avance(j, f, 1);
  const but = () => sin(j.temps * W0), bien = (i: Qui) => abs(x[i] - but()) < 0.52;
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.05), b = but(), n = DEUX.filter(bien).length;
    avant = j.temps;
    dodo = clamp(dodo + dt * (n === 2 ? 0.085 : n ? 0.01 : -0.07));
    f.dort = dodo > 0.6, (f.bec = dodo < 0.6 ? 0.5 + 0.4 * sin(u * 11) : 0.1);
    f.x = X - 90 + b * 150, (f.vers = f.x), (f.bouge = b * 0.6);
    // The moon shows the way.
    const mx = CX + b * 330, my = 290 - 60 * cos(b * 1.2);
    g.strokeStyle = "rgba(255,255,255,.18)", (g.lineWidth = 8), g.setLineDash([3, 20]), g.beginPath();
    for (let q = -1; q <= 1.01; q += 0.1) g.lineTo(CX + q * 330, 290 - 60 * cos(q * 1.2));
    g.stroke(), g.setLineDash([]);
    const h = g.createRadialGradient(mx, my, 20, mx, my, 150);
    h.addColorStop(0, "rgba(255,240,180,.55)"), h.addColorStop(1, "rgba(255,240,180,0)"), (g.fillStyle = h), g.fillRect(mx - 150, my - 150, 300, 300);
    g.fillStyle = "rgba(10,6,30,.75)", disc(g, mx, my, 74), g.fill(), (g.fillStyle = "#fff0b8"), disc(g, mx, my, 62), g.fill(), (g.fillStyle = "#e9d28a"), disc(g, mx - 18, my - 14, 11), g.fill(), disc(g, mx + 20, my + 16, 15), g.fill();
    DEUX.forEach((i) => {
      const y = i ? 482 : 400, ok = bien(i);
      g.fillStyle = "rgba(0,0,0,.35)", box(g, CX - 372, y - 8, 744, 16, 8), g.fill();
      tete(g, j.nom(i), CX + clamp(x[i], -1, 1) * 330, y, 46, { t: j.scene.t, joie: ok ? 1 : -0.5 });
      if (ok) (g.strokeStyle = j.tons.frais), (g.lineWidth = 6), disc(g, CX + clamp(x[i], -1, 1) * 330, y, 56), g.stroke();
    });
    g.fillStyle = "rgba(0,0,0,.45)", box(g, CX - 250, 116, 500, 40, 20), g.fill(), (g.fillStyle = "#a9c4ff"), box(g, CX - 243, 123, max(26, 486 * dodo), 26, 13), g.fill();
    write(g, f.dort ? "Zzz" : "Ouiiin !", f.x + 120, f.y - 250 - 10 * sin(u * 4), { size: f.dort ? 60 : 76, color: f.dort ? "#cfe0ff" : "#ffe36b", shade: "rgba(0,0,0,.5)" });
    if (!f.dort) for (let q = 0; q < 6; q++) (larme = (u * 1.4 + q / 6) % 1), (g.fillStyle = "#7fd4ff"), disc(g, f.x + (q % 2 ? 1 : -1) * (30 + larme * 110), f.y - 150 + larme * larme * 120 - larme * 60, 8), g.fill();
  });
  j.scene.sombre = 0.2;
  j.temoin = () => ({ but: but(), dodo });
  await j.dire("dodo.0", "choc");
  j.tous({ t: "curseur", dit: "Bercez, comme la lune", axe: "x", penche: true });
  j.ecoute = (i, r) => r.r === "curseur" && (x[i] = clamp(Number(r.x) || 0, -1, 1));
  j.compte(T);
  await j.jusqua(() => {
    if (!f.dort && j.temps - pleure > 1.7) (pleure = j.temps), j.sono.jouer("piou", { rate: 0.8 + random() * 0.3, vol: 0.6 });
    return dodo >= 1;
  }, T);
  j.compte(null);
  j.ecoute = null, (j.temoin = null);
  const ok = dodo >= 1;
  f.bouge = 0, (f.dort = ok), (f.bec = 0);
  j.tous({ t: "mur", mot: ok ? "Chuuut…" : "Tant pis" });
  if (ok) j.sono.jouer("ronfle", { vol: 0.4, rate: 1.6 });
  await j.dire(j.une(ok ? "dodo_oui" : "dodo_non"), ok ? "tendre" : "doute");
  f.dort = false;
  return ok;
}

// --- Said, and done -----------------------------------------------------------------------------------------
export async function parle(j: Jeu, f: Poussin) {
  let mot = -1, de = 0;
  await avance(j, f, 1.2);
  j.tableau((g, u) => {
    const k = mot < 0 ? 0 : back((j.temps - de) * 2.2);
    f.bec = mot < 0 ? max(0, sin(u * 5)) * 0.8 : 0.5 + 0.5 * abs(sin(u * 13)) * exp(-(j.temps - de));
    const x = f.x + 40, y = f.y - 470;
    g.fillStyle = "#fff6e2", box(g, x - 250, y - 90, 500, 170, 60), g.fill(), g.beginPath(), g.moveTo(x - 60, y + 70), g.lineTo(x - 40, y + 140), g.lineTo(x + 20, y + 70), g.fill();
    if (mot < 0) for (let i = 0; i < 3; i++) (g.fillStyle = "#2b1230"), disc(g, x + (i - 1) * 70, y - 6 - 16 * max(0, sin(u * 5 - i * 0.7)), 17), g.fill();
    else write(g, MOTS_PETIT[mot], x, y - 4, { size: 82 * k, w: 440, rows: 1, color: "#b3123f" });
  });
  j.scene.sombre = 0.1;
  j.tous({ t: "mur", mot: "Chut…", non: "Passer" });
  await j.dire(j.une("premier_mot"), "tendre");
  await j.attendre(0.7);
  const id = j.une("mot_petit");
  mot = Number(id.split(".")[1]) || 0, (de = j.temps);
  for (let i = 0; i < 3; i++) j.sono.jouer("piou", { apres: i * 0.18, rate: 1 + i * 0.14 });
  if (mot === 2) j.sono.jouer("biiip", { vol: 0.6 });
  f.content = 0.6;
  await j.attendre(1);
  await j.dire(id, mot === 1 ? "fier" : "choc", mot === 2 ? "applaudit" : "secoue");
}
const MOTS_PETIT = ["Astérion", "Apéro", "#@&!!", "Bof"];
export async function betise(j: Jeu, f: Poussin) {
  const id = j.une("betise"), n = Number(id.split(".")[1]) || 0;
  await avance(j, f, 0.95);
  j.tableau((g, u) => {
    const k = back(u * 1.8);
    g.save(), g.translate(CX, 380), g.scale(k, k), g.rotate(-0.02);
    g.fillStyle = "rgba(0,0,0,.35)", box(g, -290, -220, 600, 460, 22), g.fill(), (g.fillStyle = "#fff6e2"), box(g, -300, -232, 600, 460, 22), g.fill();
    if (n === 1) {
      // You two, by a child.
      g.lineWidth = 9, (g.lineCap = "round");
      DEUX.forEach((i) => {
        const x = i ? 130 : -130;
        g.strokeStyle = i ? "#3d8bff" : "#ff4358", g.beginPath(), g.moveTo(x, 20), g.lineTo(x, 140), g.moveTo(x - 60, 60), g.lineTo(x + 66, 50), g.moveTo(x, 140), g.lineTo(x - 40, 200), g.moveTo(x, 140), g.lineTo(x + 44, 196), g.stroke();
        tete(g, j.nom(i), x, -50, 74, { t: 0, joie: -0.3, rond: false });
      });
      g.fillStyle = "#ffcc2e", disc(g, 240, -170, 40), g.fill();
      write(g, "vou deu", 0, -186, { size: 44, color: "#2fc46b" });
    } else if (n === 0) for (let i = 0; i < 4; i++) {
      g.fillStyle = ["#ff5d8f", "#5cc9ff", "#ffc94d", "#7be0a6"][i], g.beginPath(), g.moveTo(-190 + i * 120, 150), g.lineTo(-190 + i * 120, 20), g.quadraticCurveTo(-165 + i * 120, 52 + (i % 2) * 14, -140 + i * 120, 16), g.lineTo(-140 + i * 120, 150), g.fill();
    } else if (n === 2) for (let i = 0; i < 3; i++) {
      g.save(), g.translate(-180 + i * 180, 0), g.rotate((i - 1) * 0.1), (g.fillStyle = "#c9a56a"), box(g, -78, -120, 156, 220, 6), g.fill(), (g.fillStyle = "#6b4a2a"), g.fillRect(-64, -106, 128, 150), (g.fillStyle = "#ff8fb0"), disc(g, 0, -16, 34, 30), g.fill(), (g.fillStyle = ["#2b1230", "#a56bff", "#ffc94d"][i]), disc(g, 0, -48, 44, 22 + i * 6), g.fill(), (g.fillStyle = "#fff"), disc(g, -10, -18, 9), g.fill(), disc(g, 14, -18, 9), g.fill(), g.restore();
    } else (g.fillStyle = "#1fb5a5"), g.beginPath(), g.moveTo(0, -30), g.lineTo(-140, -100), g.lineTo(-140, 80), g.closePath(), g.fill(), g.beginPath(), g.moveTo(0, -30), g.lineTo(140, -100), g.lineTo(140, 80), g.closePath(), g.fill(), disc(g, 0, -20, 34, 42), g.fill(), write(g, "Vendu : 2 €", 0, 160, { size: 64, color: "#b3123f" });
    g.restore();
  });
  j.scene.sombre = 0.1;
  j.sono.jouer("carte");
  j.tous({ t: "mur", mot: "Qui a fait ça ?", non: "Passer" });
  f.content = 0.8;
  await j.attendre(0.8);
  await j.dire(id, "choc", "secoue");
  await j.attendre(0.6);
}
void TAU, void PI;
