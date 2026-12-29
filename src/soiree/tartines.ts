// Toast over a lake of melted cheese. Choose where to stand; some of it will not hold.
import type { Place } from "./cartouches";
import { bonhomme, Estrade, Gouttes, rond, toileDe } from "./estrade";
import { ORDRE_TABLE } from "./hasards";
import { part, tartine } from "./tartines-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { son } from "./outils";
import { back, box, clamp, disc, lerp, max, min, PI, random, sin, smooth, type G } from "./pinceau";
import { cede, marcelSaute, planches, type Planche } from "./planches";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

const FROMAGE = ["#ffc53a", "#ffdc72", "#f5a21c"], VIES = 3;
/** Where each toast is, and how big: three rows, going away. */
export const pose = (i: number): [number, number, number] => {
  const r = floor3(i), s = 0.78 + r * 0.17;
  return [800 + ((i % 3) - 1) * 372 * s, 372 + r * 172 + r * r * 8, s];
};
const floor3 = (i: number) => (i / 3) | 0;
const fond = () => toileDe(1600, 900, (g) => {
  const m = g.createLinearGradient(0, 0, 0, 340);
  m.addColorStop(0, "#3a1620"), m.addColorStop(1, "#7a2f26");
  g.fillStyle = m, g.fillRect(0, 0, 1600, 900);
  // The pot: copper, and a handle one would not touch.
  const c = g.createLinearGradient(0, 0, 1600, 0);
  c.addColorStop(0, "#7a3416"), c.addColorStop(0.3, "#e08a4a"), c.addColorStop(0.5, "#ffb878"), c.addColorStop(0.7, "#c8703a"), c.addColorStop(1, "#6b2c12");
  g.fillStyle = c, box(g, 20, 210, 1560, 800, 120), g.fill();
  g.fillStyle = "rgba(60,20,8,.5)", box(g, 52, 238, 1496, 800, 100), g.fill();
  for (let i = 0; i < 16; i++) rond(g, "rgba(255,220,170,.55)", 70 + i * 97, 224, 6);
});
/** Cheese that breathes. */
function lac(g: G, t: number) {
  g.save(), box(g, 56, 250, 1488, 800, 96), g.clip();
  const c = g.createLinearGradient(0, 250, 0, 900);
  c.addColorStop(0, "#d9860f"), c.addColorStop(0.35, "#ffb52e"), c.addColorStop(1, "#ffd05a");
  g.fillStyle = c, g.fillRect(0, 240, 1600, 700);
  g.strokeStyle = "rgba(255,240,180,.45)", (g.lineWidth = 7), (g.lineCap = "round");
  for (let i = 0; i < 12; i++) {
    const y = 300 + i * 52, x = 120 + ((i * 397) % 1200) + 30 * sin(t * 0.5 + i);
    g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + 60, y - 12 - 6 * sin(t + i), x + 130, y), g.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const u = (t * (0.3 + (i % 4) * 0.07) + i * 0.37) % 1, x = 100 + ((i * 251 + Math.floor(t * (0.3 + (i % 4) * 0.07) + i * 0.37) * 173) % 1400), y = 290 + ((i * 97) % 560), r = (9 + (i % 5) * 5) * smooth(u * 1.6);
    if (u < 0.86) rond(g, "#ffe08a", x, y, r, r * 0.7), rond(g, "rgba(255,255,255,.7)", x - r * 0.3, y - r * 0.3, r * 0.25);
    else g.strokeStyle = `rgba(255,235,170,${(1 - u) * 6})`, (g.lineWidth = 4), disc(g, x, y, r * (1 + (u - 0.86) * 5), r * 0.7 * (1 + (u - 0.86) * 5)), g.stroke();
  }
  g.restore();
}
/** Cheese that runs down a face. */
function coulures(g: G, x: number, y: number, r: number, u: number) {
  g.fillStyle = "#ffc53a", g.beginPath(), g.arc(x, y, r * 1.03, PI, 0);
  for (let i = 0; i <= 6; i++) {
    const q = x + r * 1.03 - (i * r * 2.06) / 6, b = y + r * (0.15 + 0.55 * Math.abs(sin(i * 2.3 + 1))) * smooth(u);
    g.quadraticCurveTo(q + r * 0.17, b, q, b), g.quadraticCurveTo(q - r * 0.17, b, q - r * 0.17, y);
  }
  g.fill();
}
export async function tartines(j: Jeu, salle: Salle, _premier: Place, maison: Maison): Promise<Place> {
  const V = maison.court ? 2 : VIES;
  const pot = fond(), gouttes = new Gouttes(), vies = [V, V, V], TOUS = ORDRE_TABLE;
  let l: Planche[] = planches(9), ou: number[] = [-1, -1, -1], arrive = [-9, -9, -9], tremble: number[] = [], trembleDe = -9, chute = Array(9).fill(1e9) as number[], neuves = j.temps, gains: { mot: string; de: number }[] = [0, 1, 2].map(() => ({ mot: "", de: -9 })), manche = 0, mange = -9, mangeur: Place | -1 = -1;
  const vit = (p: Place) => vies[p] > 0;
  const e = new Estrade(j, salle, "#ffcf3f", (g, d, t) => {
    const now = j.temps, tr = now - trembleDe;
    g.drawImage(pot, 0, 0);
    lac(g, t);
    for (let r = 0; r < 3; r++) for (let i = r * 3; i < r * 3 + 3; i++) {
      const [x0, y0, s] = pose(i), f = now - chute[i], tombe = f >= 0, la = l[i].etat >= 0 || (tombe && f < 1.6), qui = TOUS.filter((p) => ou[p] === i && arrive[p] > 0);
      const v = tremble.includes(i) && tr > 0 && !tombe ? smooth(tr / 1.4) : 0, x = x0 + v * 7 * sin(now * 61 + i), y = y0 + v * 5 * sin(now * 73 + i * 2) + 5 * sin(t * 1.6 + i * 1.9);
      const nee = clamp((now - neuves) * 2.2 - i * 0.12), monte = back(nee), fy = tombe ? 560 * f * f : 0, sous = tombe ? clamp((fy - 34 * s) / 60) : 0, a = tombe ? (i % 2 ? 1 : -1) * min(0.7, f * 1.3) : 0;
      if (la && nee > 0) {
        g.save();
        // Under the surface, nothing is seen any more.
        if (tombe) g.beginPath(), g.rect(0, 0, 1600, y0 + 74 * s), g.clip();
        else rond(g, "rgba(150,80,0,.32)", x0, y0 + 62 * s, 124 * s, 24 * s);
        tartine(g, x, y + min(fy, 220) + (1 - monte) * 90, s * monte, max(l[i].etat ? 0.55 : 0, v, tombe ? 1 : 0), a, l[i].tome && !(mangeur >= 0 && now > mange) && !sous, t);
        g.restore();
      }
      qui.forEach((p, q) => {
        const u = now - arrive[p], h = u < 0 ? -1 : 1 - clamp(u / 0.3), dx = (q - (qui.length - 1) / 2) * 96 * s, R = 54 * s;
        if (h < 0) return;
        if (!tombe) {
          const ecrase = u > 0.3 && u < 0.5 ? 1 - 0.18 * sin(((u - 0.3) / 0.2) * PI) : 1;
          g.save(), g.translate(x + dx, y - 6 * s - h * h * 620), g.scale(1 / ecrase, ecrase);
          bonhomme(g, e, p, 0, 0, R, t, { joie: v ? -0.9 : 0.5, cri: v > 0.5 ? 1 : 0 });
          g.restore();
        } else {
          const py = y0 - 6 * s + 620 * max(0, f - 0.12) ** 2 * 1.4, au = y0 + 70 * s;
          if (py < au + R) g.save(), g.beginPath(), g.rect(0, 0, 1600, au), g.clip(), bonhomme(g, e, p, x + dx, py, R, t, { a: (dx < 0 ? -1 : 1) * f * 0.9, joie: -1, cri: 1 }), g.restore();
          else {
            // Back up, dressed in cheese.
            const w = clamp((f - 1.15) * 2), b = au + 12 * s - 26 * s * back(w) + 6 * sin(t * 3 + p);
            if (w > 0) g.save(), g.beginPath(), g.rect(0, 0, 1600, au), g.clip(), e.tete(g, p, x + dx, b, R, -0.8), coulures(g, x + dx, b, R, w), g.restore(), (g.strokeStyle = "rgba(255,240,180,.8)"), (g.lineWidth = 5), disc(g, x + dx, au, R * (1.1 + 0.06 * sin(t * 4)), R * 0.2), g.stroke();
          }
        }
      });
    }
    gouttes.draw(g, d);
    // The cheese goes to whoever held on.
    if (mangeur >= 0 && now > mange && now < mange + 0.7) {
      const u = (now - mange) / 0.7, [x, y, s] = pose(ou[mangeur]);
      part(g, x, lerp(y - 34 * s, y - 130 * s, smooth(u)), s * (1 - u * 0.8), t);
    }
    TOUS.forEach((p, i) => e.plaque(g, p, 300 + i * 500, 76, { vies: vies[p], max: V, mort: !vit(p), joie: vies[p] / V, gain: gains[p].mot, gainDe: gains[p].de, tour: p < 2 && j.fait[p as Qui] && ou[p] < 0 }));
  });
  j.temoin = () => ({ jeu: "tartines", manche, vies: [...vies], l: l.map((x) => x.etat), ou: [...ou], tremble });
  await j.attendre(1.2);
  for (manche = 0; TOUS.filter(vit).length > 1; manche++) {
    // --- Everybody chooses, in secret -------------------------------------------------------------
    const choix: number[] = [-1, -1, -1], la = () => l.map((_, i) => i).filter((i) => l[i].etat >= 0);
    j.fait = [false, false];
    DEUX.forEach((i) => j.montre(i, { t: "tartines", cases: l.map((x) => x.etat), tome: l.findIndex((x) => x.tome), pris: -1, fantome: !vit(i), reste: 20 }));
    j.ecoute = (i, r) => {
      if (r.r !== "case" || choix[i] >= 0 || !(l[r.i]?.etat >= 0)) return;
      (choix[i] = r.i), (j.fait[i] = true);
      j.change(i, { pris: r.i });
      j.sono.jouer("pop", son(i));
    };
    if (manche % 2 === 0) e.dit("tartine_choix", "fier");
    j.compte(20);
    await j.jusqua(() => choix[0] >= 0 && choix[1] >= 0, 20);
    j.compte(null), (j.ecoute = null);
    await j.attendre(0.4);
    DEUX.forEach((i) => choix[i] < 0 && vit(i) && (choix[i] = la()[(random() * la().length) | 0]));
    if (vit(2)) choix[2] = marcelSaute(l);
    j.fait = [false, false];
    j.tous({ t: "mur", mot: "Tenez bon…" });
    // --- They land --------------------------------------------------------------------------------
    TOUS.filter(vit).forEach((p, k) => ((ou[p] = choix[p]), (arrive[p] = j.temps + 0.15 + k * 0.32), j.sono.jouer("atterrit", { apres: 0.3 + k * 0.32, vol: 0.7, ...(p < 2 ? son(p as Qui) : {}) })));
    await j.attendre(1.5);
    const gens = TOUS.filter(vit).map((p) => ou[p]), lourd = gens.some((x, i) => gens.indexOf(x) !== i), hante = DEUX.filter((i) => !vit(i) && choix[i] >= 0).map((i) => choix[i]);
    if (lourd) e.crie("Trop lourd !", "#ff9f6a"), j.sono.jouer("grince"), await j.attendre(1.1);
    // Whoever is already in the pot nibbles from below.
    const avant = l.map((x) => x.etat);
    hante.forEach((i) => l[i].etat === 0 && random() < 0.6 && (l[i].etat = 1));
    const n = max(1, Math.round(la().length / 3) + (TOUS.filter(vit).length === 2 ? 1 : 0)), { tremble: tr, tombe } = cede(l, gens, min(n, la().length - 1));
    (tremble = tr), (trembleDe = j.temps);
    j.sono.jouer("tremble");
    await j.attendre(2);
    // Empty ones first: the others may hope a little longer.
    const ordre = [...tombe].sort((a, b) => Number(gens.includes(a)) - Number(gens.includes(b)));
    for (const i of ordre) {
      (chute[i] = j.temps), (l[i].etat = -1);
      const [x, y, s] = pose(i);
      j.sono.jouer("craque", { vol: 0.9 });
      const dedans = TOUS.filter((p) => vit(p) && ou[p] === i);
      void j.attendre(0.42).then(() => (gouttes.jette(x, y + 66 * s, FROMAGE, 16, 420), j.sono.jouer("floc", { vol: dedans.length ? 1 : 0.5 })), () => 0);
      if (dedans.length) void j.attendre(0.62).then(() => (gouttes.jette(x, y + 66 * s, FROMAGE, 40, 760), j.sono.jouer("splatch", { vol: 0.8 })), () => 0);
      await j.attendre(dedans.length ? 0.95 : 0.4);
    }
    tremble = [];
    tr.forEach((i) => l[i].etat === 0 && (l[i].etat = 1));
    l.forEach((x, i) => x.etat === 1 && avant[i] === 0 && !tr.includes(i) && (x.etat = 0));
    const perdus = TOUS.filter((p) => vit(p) && l[ou[p]].etat < 0), saufs = TOUS.filter((p) => vit(p) && !perdus.includes(p));
    await j.attendre(0.7);
    // --- Who pays ---------------------------------------------------------------------------------
    const roi = saufs.find((p) => l[ou[p]].tome);
    if (roi !== undefined) {
      (mangeur = roi), (mange = j.temps);
      j.sono.jouer("croque");
      const n1 = vies[roi] < V;
      if (n1) vies[roi]++;
      gains[roi] = { mot: n1 ? "+1" : "Miam", de: j.temps };
      e.dit("tartine_tome");
      l[ou[roi]].tome = false;
      await j.attendre(0.8);
    }
    perdus.forEach((p) => (vies[p]--, (gains[p] = { mot: "−1", de: j.temps })));
    // Everybody at the bottom at once: nobody has won, everybody gets out.
    if (!TOUS.some(vit)) perdus.forEach((p) => (vies[p] = 1)), e.crie("Tout le monde remonte !"), j.sono.jouer("revele"), await j.attendre(1.2);
    DEUX.forEach((i) => ((j.joie[i] = perdus.includes(i) ? -0.9 : 0.8), perdus.includes(i) ? j.signe(i, "non") : vit(i) && j.signe(i, "oui")));
    if (perdus.length) e.dit(perdus.includes(2) ? "tartine_moi" : perdus.length > 1 ? "tartine_tous" : "tartine_plouf", "choc");
    else e.dit("tartine_sauf", "doute");
    await j.attendre(1);
    await e.silence();
    for (const p of perdus) await (p === 2 ? j.mode !== "nuage" && maison.marcel(1) : maison.sert(p as Qui, 1, !vit(p)));
    if (roi !== undefined && j.mode !== "nuage") for (const i of DEUX) if (i !== roi && !perdus.includes(i) && vit(i)) await maison.sert(i, 1, false);
    // --- The next toast ---------------------------------------------------------------------------
    (ou = [-1, -1, -1]), (mangeur = -1);
    if (la().length < 5 && TOUS.filter(vit).length > 1) (l = planches(9)), chute.fill(1e9), (neuves = j.temps), j.sono.jouer("grille_pain"), e.dit("tartine_neuve"), await j.attendre(1.4);
    else if (!l.some((x) => x.tome && x.etat >= 0) && la().length) l.forEach((x) => (x.tome = false)), (l[la()[(random() * la().length) | 0]].tome = true);
  }
  j.fait = [false, false];
  await e.silence();
  await e.ferme();
  return TOUS.find(vit) ?? 2;
}
