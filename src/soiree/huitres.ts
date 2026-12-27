// A tray for three. One, or two that touch; and nobody wants the last.
import type { Place } from "./cartouches";
import { Estrade, forme, Gouttes, pave, rond, toileDe, trait } from "./estrade";
import { ORDRE_TABLE, suivant } from "./hasards";
import { huitre, surprise, type Surprise } from "./huitres-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { son } from "./outils";
import { back, clamp, cos, lerp, PI, random, shuffle, sin, smooth, TAU, write } from "./pinceau";
import { coupsHuitres, etale, marcelGobe, permis, PLATEAUX } from "./planches";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

const S = 150, CY = 506, ASSIS = [[196, 520], [1404, 520], [800, 0]] as const;
const plateau = () => toileDe(1600, 900, (g) => {
  const m = g.createRadialGradient(800, 480, 100, 800, 480, 950);
  m.addColorStop(0, "#2f6f8a"), m.addColorStop(1, "#123246");
  g.fillStyle = m, g.fillRect(0, 0, 1600, 900);
  // A tablecloth that has seen the sea.
  g.fillStyle = "rgba(255,255,255,.05)";
  for (let i = 0; i < 20; i++) g.fillRect(i * 84, 0, 42, 900), g.fillRect(0, i * 84, 1600, 42);
  rond(g, "rgba(0,0,0,.3)", 806, 536, 520, 350), rond(g, "#9fb0bb", 800, 516, 520, 350), rond(g, "#e3ebef", 800, 508, 508, 340), rond(g, "#b9c8d0", 800, 512, 478, 316), rond(g, "#dff1f8", 800, 514, 470, 310);
  // Ice, seaweed, half lemons.
  for (let i = 0; i < 170; i++) {
    const a = i * 2.399, q = Math.sqrt(i / 170) * 0.94, x = 800 + 460 * q * cos(a), y = 514 + 300 * q * sin(a), r = 14 + ((i * 7) % 16);
    g.save(), g.translate(x, y), g.rotate(i), (g.fillStyle = i % 3 ? "rgba(255,255,255,.5)" : "rgba(160,215,235,.55)"), g.fillRect(-r / 2, -r / 2, r, r * 0.8), g.restore();
  }
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.1, x = 800 + 440 * cos(a), y = 514 + 285 * sin(a);
    for (let k = 0; k < 3; k++) (g.strokeStyle = k % 2 ? "#2f8f5a" : "#1f6b45"), (g.lineWidth = 9), g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + 40 * cos(a + k - 1), y + 30 * sin(a + k), x + 62 * cos(a + (k - 1) * 0.7), y + 52 * sin(a + (k - 1) * 0.7)), g.stroke();
  }
});
export async function huitres(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const fond = plateau(), gouttes = new Gouttes(), TOUS = ORDRE_TABLE, avale: { i: number; p: Place; de: number }[] = [], ventre = [-9, -9, -9], vert = [1e9, 1e9, 1e9], citron = [true, true, true];
  let rangs = PLATEAUX.grand, pos = etale(rangs), la = pos.map(() => true), sous: Surprise[] = [], tour: Place = premier, joueurs: Place[] = [...TOUS], servi = j.temps, ouvre = pos.map(() => -9), montre: { k: Surprise; de: number; x: number; y: number } | null = null, force = false, hors: Place[] = [], reflechit = -9;
  const garnit = () => {
    sous = pos.map(() => "");
    const l = shuffle(pos.map((_, i) => i));
    (["perle", "crabe", "chaussette", "citron", "perle"] as Surprise[]).slice(0, rangs === PLATEAUX.grand ? 5 : 3).forEach((k, i) => (sous[l[i]] = k));
  };
  garnit();
  const e = new Estrade(j, salle, "#cfe0e8", (g, d, t) => {
    const now = j.temps, reste = la.filter(Boolean).length;
    g.drawImage(fond, 0, 0);
    pos.forEach(([a, b], i) => {
      const nee = clamp((now - servi) * 2.4 - i * 0.07), x = 800 + a * S, y = CY + b * S, o = clamp((now - ouvre[i]) * 3.2);
      if (nee <= 0) return;
      const parti = !la[i] && o >= 1;
      huitre(g, x, y - (1 - back(nee)) * 260, 64, i, { vide: parti, ouvre: la[i] ? 0 : o, t: t + i, louche: reste <= 3 && la[i] ? 1 / reste : 0, dedans: parti ? "" : sous[i] });
    });
    // What has been opened goes to a mouth.
    for (const f of avale) {
      const u = (now - f.de - 0.42) / 0.42;
      if (u < 0 || u > 1) continue;
      const [a, b] = pos[f.i] ?? [0, 0], x0 = 800 + a * S, y0 = CY + b * S, [x1, y1] = f.p === 2 ? [800, 84] : ASSIS[f.p], q = smooth(u), x = lerp(x0, x1, q), y = lerp(y0, y1, q) - 170 * sin(u * PI);
      rond(g, "#c9d2c0", x, y, 30 * (1 - 0.4 * u), 21 * (1 - 0.4 * u), u * 5), rond(g, "#eef0dc", x - 3, y - 3, 21 * (1 - 0.4 * u), 14 * (1 - 0.4 * u), u * 5);
      if (random() < 0.5) gouttes.jette(x, y, ["#dff6ff", "#fff"], 1, 80);
    }
    gouttes.draw(g, d);
    // Them, on each side, with a napkin; and him, above.
    TOUS.forEach((p) => {
      const [x, y] = p === 2 ? [800, 100] : ASSIS[p], m = now - ventre[p], v = clamp((now - vert[p]) * 1.4), actif = tour === p && now - servi > 1.6, R = p === 2 ? 66 : 104, gros = m < 0.35 ? 1 + 0.12 * sin((m / 0.35) * PI) : 1, mort = hors.includes(p);
      g.save(), g.translate(x, y + (actif ? 5 * sin(t * 5) : 0)), (g.globalAlpha = mort ? 0.5 : 1);
      if (actif) rond(g, `rgba(255,227,107,${0.3 + 0.1 * sin(t * 5)})`, 0, 0, R * 1.3);
      if (p < 2) forme(g, "#fffaf0", -R * 0.7, R * 0.72, R * 0.7, R * 0.72, R * 0.86, R * 1.62, -R * 0.86, R * 1.62), trait(g, "#e2343f", 5, -R * 0.78, R * 1.4, R * 0.78, R * 1.4);
      g.scale(gros, 1 / gros), g.rotate(v > 0 && v < 1 ? 0.1 * sin(now * 40) : 0);
      e.tete(g, p, 0, 0, R, v ? -1 : actif ? 0.8 : 0.35);
      if (v) g.globalAlpha = 0.5 * v * (mort ? 0.6 : 1), rond(g, "#9ac23a", 0, 0, R), (g.globalAlpha = 1);
      if (citron[p] && !mort && p < 2) surprise(g, "citron", R * 0.86, -R * 0.78, 30, t);
      g.restore();
      if (citron[2] && p === 2 && !mort) surprise(g, "citron", 894, 62, 22, t);
    });
    g.globalAlpha = 1;
    pave(g, "rgba(12,30,44,.82)", 1364, 792, 210, 82, 41), write(g, `${reste}`, 1430, 834, { size: 58, color: reste <= 3 ? "#ff85a6" : "#ffe36b" }), huitre(g, 1510, 832, 28, 3, { t });
    if (montre) {
      const u = now - montre.de, k = back(u * 3) * (1 - smooth((u - 1.5) / 0.3));
      if (k > 0) surprise(g, montre.k, lerp(montre.x, 800, smooth(u * 2)), lerp(montre.y, 470, smooth(u * 2)), 24 + 90 * k, t);
    }
    if (force && now - reflechit < 1.6) for (let i = 0; i < 7; i++) rond(g, "rgba(255,226,60,.9)", 800 + 240 * cos(i * 0.9 + t * 3), 470 + 150 * sin(i * 0.9 + t * 3), 9 + 5 * sin(t * 7 + i));
  });
  const nom = (p: Place) => salle.nom(p), vue = (i: Qui, reste: number) => ({ t: "huitres" as const, rangs, la: [...la], tour: tour === i, qui: tour === i ? "" : nom(tour), deux: force && tour === i, citron: citron[i] && !hors.includes(i), reste });
  j.temoin = () => ({ jeu: "huitres", la: [...la], rangs, tour, joueurs, hors, force });
  await j.attendre(2);
  let perdant: Place = 2;
  for (;;) {
    // --- One tray -----------------------------------------------------------------------------------
    while (la.some(Boolean)) {
      DEUX.forEach((i) => (hors.includes(i) ? j.montre(i, { t: "mur", mot: "Vous digérez…" }) : j.montre(i, vue(i, 25))));
      let pris: number[] = [], jus = false;
      const paire = coupsHuitres(pos, la).some((c) => c.length > 1), bon = (l: number[]) => permis(pos, la, l) && (!force || !paire || l.length > 1);
      if (tour === 2) {
        await e.silence(2.5);
        await j.attendre(1.1 + random() * 0.9);
        pris = marcelGobe(pos, la, joueurs.length);
        if (!bon(pris)) pris = coupsHuitres(pos, la).filter((c) => c.length > 1)[0];
        jus = citron[2] && la.filter(Boolean).length < 9 && random() < 0.4;
      } else {
        const moi = tour as Qui;
        j.ecoute = (i, r) => {
          if (i !== moi || r.r !== "huitre" || pris.length || !Array.isArray(r.l) || !bon(r.l) || new Set(r.l).size !== r.l.length) return;
          (pris = [...r.l]), (jus = !!r.c && citron[moi]);
        };
        j.compte(25);
        await j.jusqua(() => !!pris.length, 25);
        j.compte(null), (j.ecoute = null);
        if (!pris.length) pris = coupsHuitres(pos, la).filter(bon)[0];
      }
      force = false;
      for (const i of pris) {
        (la[i] = false), (ouvre[i] = j.temps), avale.push({ i, p: tour, de: j.temps });
        const p = tour;
        j.sono.jouer("coquille", p < 2 ? son(p as Qui) : {}), j.sono.jouer("slurp", { apres: 0.36, ...(p < 2 ? son(p as Qui) : { pan: 0 }) });
        void j.attendre(0.85).then(() => (ventre[p] = j.temps), () => 0);
        await j.attendre(0.4);
      }
      DEUX.forEach((i) => !hors.includes(i) && j.montre(i, { ...vue(i, 0), tour: false }));
      await j.attendre(0.6);
      const fini = !la.some(Boolean);
      // --- What was inside -----------------------------------------------------------------------------
      if (!fini) for (const i of pris) {
        const k = sous[i];
        if (!k) continue;
        montre = { k, de: j.temps, x: 800 + pos[i][0] * S, y: CY + pos[i][1] * S };
        const autres = DEUX.filter((q) => q !== tour);
        if (k === "perle") {
          j.sono.jouer("clochette"), e.crie("Une perle !", "#f4e9ff"), e.dit("huitre_perle");
          await j.attendre(1.7), await e.silence();
          for (const q of autres) await maison.sert(q, 1, false);
          if (tour !== 2 && j.mode !== "nuage") await maison.marcel(1);
        } else if (k === "crabe") {
          j.sono.jouer("claque"), e.crie("Un crabe !", "#ff9f6a"), e.dit("huitre_crabe", "choc");
          await j.attendre(1.7), await e.silence();
          if (tour === 2) j.mode !== "nuage" && (await maison.marcel(1));
          else await maison.sert(tour as Qui, 1, false);
        } else if (k === "citron") (citron[tour] = true), j.sono.jouer("bon"), e.crie("Un citron !", "#ffdf3a"), await j.attendre(1.5);
        else j.sono.jouer("splatch"), e.crie("Une chaussette ?", "#fff6e2"), e.dit("huitre_chaussette", "choc"), await j.attendre(1.6), await e.silence();
        montre = null;
      }
      if (fini) {
        perdant = tour;
        break;
      }
      if (jus) (citron[tour] = false), (force = true), (reflechit = j.temps), j.sono.jouer("spray"), e.crie("Citron !", "#ffdf3a"), e.dit("huitre_citron", "fier"), await j.attendre(0.9);
      tour = suivant(tour, (p) => joueurs.includes(p))!;
      if (la.filter(Boolean).length === 3) e.dit("huitre_trois", "doute");
    }
    // --- The last one ---------------------------------------------------------------------------------
    vert[perdant] = j.temps + 0.3;
    j.sono.jouer("couac", { apres: 0.3 }), e.crie("Pas fraîche !", "#c4e04a");
    if (perdant < 2) j.signe(perdant as Qui, "non"), (j.joie[perdant as Qui] = -1);
    await j.attendre(1.2);
    j.sono.jouer("rot"), j.scene.eclat(perdant === 2 ? 800 : ASSIS[perdant][0], perdant === 2 ? 130 : ASSIS[perdant][1], "#b8d050", 30, 420);
    await j.attendre(0.9);
    await j.dire(j.une((perdant === 2 ? "huitre_moi" : "huitre_perd") as never), "choc", "montre");
    if (perdant === 2) j.mode !== "nuage" && (await maison.marcel(2));
    else await maison.sert(perdant as Qui, 2, true);
    (joueurs = joueurs.filter((p) => p !== perdant)), hors.push(perdant);
    if (joueurs.length < 2) break;
    // --- And one more, for those who still can ---------------------------------------------------------
    (rangs = PLATEAUX.petit), (pos = etale(rangs)), (la = pos.map(() => true)), (ouvre = pos.map(() => -9)), garnit();
    (servi = j.temps), avale.splice(0), (tour = joueurs[(random() * joueurs.length) | 0]);
    j.sono.jouer("revele"), e.crie("Le petit plateau");
    await e.silence();
    e.dit("huitre_deux", "fier");
    await j.attendre(1.8);
  }
  await e.silence();
  await e.ferme();
  return joueurs[0];
}
