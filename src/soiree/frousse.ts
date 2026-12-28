// Down there: eyes that must stay open, and a scream without a sound.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { expose, Photographe } from "./cliches";
import { demande, REFUS, Visages } from "./demande";
import { LUI, nain, surgit } from "./nain";
import { bougie, charge, grain, griffe, oeil, piece, serif, vignette, visage } from "./ombre";
import { maj, nomDe, type Manche } from "./outils";
import { clamp, exp, lerp, max, min, random, sin, smooth, type G } from "./pinceau";
import { pave } from "./traits";

/** Scratched on the picture of each: he was there. */
const trace = (g: G, i: number) => griffe(g, i ? 15 : 85, 126, 74);
/** Two small eyes in a corner, open or not: what the telephone sees. */
function regards(g: G, q: Visages, y = 822) {
  for (const i of DEUX) {
    const x = i ? 1452 : 148, f = q.ferme(i), la = q.vu(i);
    if (!la) serif(g, "Où êtes-vous ?", x, y, 26, "#c4877c", 1, 210);
    else for (const s of [-1, 1]) oeil(g, x + s * 44, y, 34, f ? 0.03 : 0.95 - clamp(q.c[i] - q.base.c[i]) * 0.7, -s * 0.3);
    (g.globalAlpha = 0.7), pave(g, CAMP[i], x - 40, y + 38, 80, 3, 0), (g.globalAlpha = 1);
  }
}

// --- Do not blink -----------------------------------------------------------------------------------------------
export const PAS = 14;
/** What he does, at each step. */
const GESTES = ["droit", "droit", "tete", "main", "droit", "bras", "tete", "main", "droit", "bras", "tete", "bras"] as const;
export const clin: Manche["joue"] = async (j) => {
  const vue = { t: "oeil", quoi: "visage", dit: "Regardez-moi", cliche: 0 } as const;
  if (!(await demande(j, vue))) return REFUS;
  await charge(["allee", ...LUI]);
  const q = new Visages(j), photo = new Photographe(j, "Ne clignez pas"), pas = battement(j), cotes = Array.from({ length: PAS + 1 }, () => random() * 2 - 1);
  let n = 0, va = false, noir = -9, perdu = 0, fini = 0, dit = 0;
  const cligne = [0, 0], ferme = [false, false], absent = [0, 0];
  j.ecoute = (i, r) => (q.lit(i, r), photo.lit(i, r));
  const avance = (i: Qui) => {
    if (j.temps - noir < 0.42) return;
    n++, cligne[i]++, (noir = j.temps), (j.joie[i] = -0.8), j.sono.jouer(n % 2 ? "pas_a" : "pas_b", { vol: 0.6 + n * 0.03 }), n > 3 && j.sono.jouer("os", { vol: 0.25 + n * 0.03, apres: 0.12 }), n > PAS - 6 && j.sono.jouer("coeur_peur", { vol: 0.8 }), j.signe(i, "non");
    if (n >= PAS) perdu = j.temps;
    else if (n % 3 === 0 && !j.sono.parole && j.temps - dit > 4) (dit = j.temps), void j.dire(j.une("nain_cligne")).catch(() => 0);
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    q.pas(dt);
    if (va && !perdu && !fini) for (const i of DEUX) {
      const f = q.ferme(i);
      if (f && !ferme[i]) avance(i);
      ferme[i] = f;
      // Looking elsewhere is blinking for a long time.
      absent[i] = q.vu(i) ? 0 : absent[i] + dt;
      if (absent[i] > 2) (absent[i] = 0.6), avance(i);
    }
    // The floor goes to a point at (800, 432); he walks on it, without walking.
    const z = (n / (PAS - 3)) ** 2.1, pieds = 536 + 616 * z, h = 1.31 * (pieds - 432), secoue = n > PAS - 5 ? (random() - 0.5) * 4 : 0, lampe = n > 5 && sin(t * 3.1) * sin(t * 7.7) > 0.72 - n * 0.02 ? 0.45 : 1;
    g.save(), g.translate(secoue, secoue), piece(g, "allee", 1 + 0.012 * n + 0.01 * smooth(t - noir), 800, 432);
    // A bulb behind him: one sees that he is there, and nothing else.
    { const l = g.createRadialGradient(800, 420, 4, 800, 420, 150); l.addColorStop(0, `rgba(255,224,170,${0.6 * lampe})`), l.addColorStop(0.4, `rgba(255,196,120,${0.22 * lampe})`), l.addColorStop(1, "rgba(255,170,90,0)"), (g.fillStyle = l), g.fillRect(640, 270, 320, 300); }
    if (!fini && n < PAS - 2) nain(g, 800 + cotes[n] * 70 * z, pieds, h, 0, { pose: GESTES[min(n, GESTES.length - 1)], ombre: clamp(1.05 - z * 2.2) });
    else if (!fini) (g.fillStyle = "rgba(0,0,0,.45)"), g.fillRect(-20, -20, 1640, 940), visage(g, n > PAS - 2 ? "grand-buste-sourire" : "grand-buste", 800, 430, n > PAS - 2 ? 400 : 270, { penche: n > PAS - 2 ? 0.12 : 0 });
    g.restore(), vignette(g, 0.94, 800, 440, 940, 180);
    if (lampe < 1) (g.fillStyle = "rgba(0,0,0,.5)"), g.fillRect(0, 0, 1600, 900);
    if (t - noir < 0.18 || (fini && t - fini < 0.7)) (g.fillStyle = "#000"), g.fillRect(0, 0, 1600, 900);
    grain(g, 0.06), regards(g, q);
    if (va && !perdu) {
      serif(g, "Ne clignez pas.", 800, 66, 46, "#e9e2d2", 0.85);
      for (let i = 0; i < PAS; i++) pave(g, i < n ? "#9c2f2a" : "rgba(233,226,210,.22)", 800 + (i - (PAS - 1) / 2) * 24 - 8, 108, 16, 3, 0);
    }
    if (perdu && t - perdu > 0.5) surgit(g, 0, t - perdu - 0.5, t);
    if (!va && !fini && !perdu) serif(g, "Patrick", 800, 700, 74, "#e9e2d2", clamp(u - 1));
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "clin", n, va, perdu: !!perdu, fini: !!fini });
  j.tous({ ...vue, dit: "Regardez le mur. Ne clignez pas." });
  await j.dire(j.une("clin_go"), "choc"), (q.apprend = false), (va = true), DEUX.forEach((i) => (ferme[i] = q.ferme(i))), j.compte(40);
  await j.jusqua(() => !!perdu, 40);
  va = false, j.compte(null);
  if (perdu) {
    await j.attendre(0.5), j.sono.tais(), j.sono.jouer("surgit"), (j.scene.secousse = 1), DEUX.forEach((i) => photo.prend(i)), DEUX.forEach((i) => j.signe(i, "toc"));
    await j.attendre(1.9), await expose(j, photo, [`${maj(nomDe(j, 0))} et Patrick`, `${maj(nomDe(j, 1))} et Patrick`], trace, "#08070a");
    j.tous({ t: "mur", mot: "Il est là" });
    await j.dire(j.une("clin_non"), "doute"), await j.attendre(0.8);
    return { ok: false, note: 0.2 };
  }
  // The light goes off, and on. He is not there any more. That is worse.
  fini = j.temps, (j.ecoute = null), j.sono.jouer("eteint"), j.sono.jouer("claque_porte", { apres: 0.9, vol: 0.8, pan: -0.8 }), j.tous({ t: "mur", mot: "Vous pouvez cligner" });
  await j.attendre(1.5), await j.dire(j.une("clin_oui"), "doute");
  return { ok: true, note: clamp(1 - n / PAS / 1.4) };
};

// --- A scream, without a sound -----------------------------------------------------------------------------------------
export const hurle: Manche["joue"] = async (j) => {
  const vue = { t: "oeil", quoi: "visage", dit: "Regardez-moi", cliche: 0 } as const;
  if (!(await demande(j, vue))) return REFUS;
  await charge(["chaufferie", ...LUI]);
  const q = new Visages(j), photo = new Photographe(j, "Le hurlement muet"), pas = battement(j), force = [0, 0], pic = [0, 0];
  let vie = 1, bougies = 3, etat: "calme" | "nous" | "gare" | "lui" | "fuit" | "gagne" = "calme", de = 0, recul = 0, vu = false, tour = 0;
  photo.qui = 5, (j.ecoute = (i, r) => (q.lit(i, r), photo.lit(i, r)));
  const va = (e: typeof etat) => ((etat = e), (de = j.temps));
  j.tableau((g) => {
    const t = j.temps, dt = pas(), s = t - de;
    q.pas(dt);
    for (const i of DEUX) {
      // Mouth, eyebrows, eyes: all of it, or nothing.
      const x = q.vu(i) ? clamp(q.o[i] * 0.62 + q.etonne(i) * 0.3 + clamp(q.w[i] - 0.05) * 0.24 - 0.08) : 0;
      force[i] = lerp(force[i], x, 1 - exp(-dt * 9));
      if (etat === "nous") {
        vie = max(0, vie - force[i] * dt * 0.068);
        // The best grimace of the evening is kept.
        if (s > 0.9 && force[i] > max(0.45, pic[i] + 0.1)) (pic[i] = force[i]), photo.prend(i);
      }
    }
    const f = etat === "nous" ? (force[0] + force[1]) / 2 : 0;
    recul = lerp(recul, etat === "fuit" ? 5 : f, 1 - exp(-dt * (etat === "fuit" ? 1.6 : 5)));
    // The boiler room, and what lives behind the boiler.
    const feu = 0.5 + 0.12 * sin(t * 9) + 0.1 * sin(t * 23), tremble = etat === "nous" ? f * 10 : etat === "lui" ? 16 : 0, R = etat === "lui" ? 330 + 14 * sin(t * 50) : etat === "gare" ? lerp(250, 300, smooth(s * 0.8)) : 250 * (1 - 0.3 * recul);
    piece(g, "chaufferie", etat === "gagne" ? 1 : 1.35, 640, 500), (g.fillStyle = `rgba(3,2,4,${etat === "gagne" ? 0.1 : 0.62 - 0.12 * feu})`), g.fillRect(0, 0, 1600, 900);
    const tele = etat === "lui" ? (sin(t * 34) > 0.3 ? "grand-buste-vrai-vide" : "grand-buste-vrai") : etat === "gare" ? (s > 0.7 ? "grand-buste-o" : "grand-buste-a") : etat === "nous" ? (f > 0.45 ? "grand-buste-ferme" : f > 0.2 ? "grand-buste-tete" : "grand-buste") : "grand-buste";
    if (etat !== "gagne") {
      const a = etat === "fuit" ? clamp(1 - s * 0.9) : etat === "calme" ? clamp(s * 0.6) : 1;
      visage(g, tele, 800 + (random() - 0.5) * tremble + (etat === "fuit" ? s * 60 : 0), 400 + 26 * recul + (random() - 0.5) * tremble, etat === "fuit" ? 250 / (1 + s * 1.6) : R, { a, penche: 0.05 * sin(t * 0.7) + (etat === "nous" ? f * 0.16 * sin(t * 13) : 0) });
      // The fire lights half of the face.
      g.save(), (g.globalCompositeOperation = "overlay"); const l = g.createLinearGradient(300, 0, 1200, 0); l.addColorStop(0, `rgba(255,130,40,${feu})`), l.addColorStop(0.55, "rgba(60,40,70,.2)"), l.addColorStop(1, "rgba(20,30,60,.5)"), (g.fillStyle = l), g.fillRect(0, 0, 1600, 900), g.restore();
    }
    if (etat === "lui") (g.fillStyle = `rgba(120,8,8,${0.1 + 0.05 * sin(t * 30)})`), g.fillRect(0, 0, 1600, 900);
    vignette(g, 0.92, 800, 420, 960, 260), grain(g, 0.07);
    // What is seen of a scream when it makes no noise.
    for (const i of DEUX) {
      const x = i ? 1392 : 208, a = force[i], cache = q.ferme(i);
      if (etat === "nous") for (let k = 0; k < 5; k++) { const u = (t * 1.5 + k / 5) % 1; (g.strokeStyle = CAMP[i]), (g.globalAlpha = (1 - u) * a * 0.7), (g.lineWidth = 2.5), g.beginPath(), g.ellipse(x + (i ? -1 : 1) * (60 + u * 430), 640 - u * 220, 20 + u * 80, 50 + u * 130, i ? 0.45 : -0.45, 0, 7), g.stroke(), (g.globalAlpha = 1); }
      if (etat === "lui" || etat === "gare") for (const k of [-1, 1]) oeil(g, x + k * 56, 676, 46, cache ? 0.03 : 0.95, -k * 0.3);
      serif(g, maj(nomDe(j, i)), x, 770, 36, CAMP[i], 0.95, 260), pave(g, "rgba(233,226,210,.16)", x - 110, 802, 220, 5, 0), pave(g, CAMP[i], x - 110, 800, max(4, 220 * a), 9, 0);
      if (!q.vu(i)) serif(g, "Où êtes-vous ?", x, 600, 30, "#d8b98a");
    }
    // How much it still wants to stay.
    pave(g, "rgba(233,226,210,.16)", 560, 40, 480, 4, 0), pave(g, "#9c2f2a", 800 - 240 * vie, 37, 480 * vie, 10, 0);
    for (let k = 0; k < 3; k++) bougie(g, 726 + k * 74, 128, 56, t + k, k < bougies, k === bougies ? s : 9);
    if (etat === "nous") serif(g, "Hurlez. En silence.", 800, 800, 70, "#e9e2d2", clamp(s * 4) * (s > 2.6 ? clamp(3.6 - s) : 1));
    if (etat === "gare") serif(g, "Fermez les yeux.", 800, 800, 84, "#e2847a", clamp(s * 6));
    if (etat === "lui") { const l = DEUX.every((i) => q.ferme(i)); serif(g, l ? "Ne regardez pas." : "Il vous voit.", 800, 800, 66, l ? "#b9c8b4" : "#ffd9d2"); if (vu) { const r = g.createRadialGradient(800, 420, 200, 800, 420, 950); r.addColorStop(0, "rgba(150,8,8,.05)"), r.addColorStop(1, `rgba(150,8,8,${0.62 + 0.2 * sin(t * 30)})`), (g.fillStyle = r), g.fillRect(0, 0, 1600, 900); } }
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "hurle", etat, vie, bougies, force, s: j.temps - de, recus: photo.recus.map((x) => !!x) });
  j.tous({ ...vue, dit: "Bouche fermée, tranquille" }), va("calme");
  await j.attendre(2), (q.apprend = false);
  while (vie > 0 && bougies > 0 && tour < 9) {
    tour++, va("nous"), j.tous({ ...vue, dit: "Hurlez. Sans un bruit." , cliche: 0 }), DEUX.forEach((i) => j.signe(i, "toc")), j.sono.jouer("coeur_peur", { vol: 0.5 });
    if (tour === 2 || tour === 4) setTimeout(() => etat === "nous" && !j.sono.parole && void j.dire(j.une("hurle_va")).catch(() => 0), 1200);
    let g0 = 0;
    await j.jusqua(() => (vie < 0.5 && !g0 && ((g0 = 1), j.sono.jouer("gemit", { vol: 0.6 })), vie <= 0), 5.2 + random() * 2.2);
    if (vie <= 0) break;
    va("gare"), DEUX.forEach((i) => j.change(i, { dit: "Fermez les yeux !" })), j.sono.jouer("inspire", { vol: 0.9, rate: 0.6 }), DEUX.forEach((i) => j.signe(i, "toc"));
    if (tour === 1) await Promise.race([j.dire(j.une("hurle_gare")).catch(() => 0), j.attendre(2.2)]);
    else await j.attendre(1.35);
    va("lui"), (vu = false), j.sono.jouer("rugit"), (j.scene.secousse = 0.9);
    const fin = j.temps + 2.1;
    while (j.temps < fin) {
      await j.attendre(0.1);
      // Half a second to understand; after that it has seen you.
      if (!vu && j.temps - de > 0.65 && DEUX.some((i) => q.vu(i) && !q.ferme(i))) (vu = true), bougies--, (vie = min(1, vie + 0.06)), j.sono.jouer("bougie"), (j.joie = [-1, -1]);
    }
    if (bougies <= 0) break;
  }
  const ok = vie <= 0;
  if (ok) {
    va("fuit"), j.sono.jouer("gemit"), j.sono.jouer("porte", { apres: 1.8 }), (j.joie = [1, 1]);
    await j.attendre(1.5), va("gagne"), j.tous({ t: "mur", mot: "Il est parti" }), await j.attendre(1.3), await j.dire(j.une("hurle_oui"), "calme"), await j.attendre(1);
  } else j.sono.jouer("surgit"), va("lui"), await j.attendre(1.6);
  const avec = await expose(j, photo, ["Hurlement nº 1", "Hurlement nº 2"], undefined, "#08070a");
  j.ecoute = null, j.tous({ t: "mur", mot: ok ? "Il est parti" : "Il est resté" });
  if (avec) j.sono.jouer(ok ? "gagne" : "ricane", { vol: 0.6 }), await j.attendre(0.8);
  if (!ok) await j.dire(j.une("hurle_non"), "doute");
  await j.attendre(avec ? 1.6 : 0.2);
  return { ok, note: clamp(ok ? 0.6 + bougies * 0.13 : (1 - vie) * 0.5) };
};
