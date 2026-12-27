// Down there: eyes that must stay open, something that sleeps, somebody behind you, and a scream without a sound.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { expose, Photographe } from "./cliches";
import { demande, REFUS, Visages } from "./demande";
import { EUX, LUI, nain, spectre, surgit } from "./nain";
import { bougie, charge, grain, griffe, image, oeil, piece, quelquun, serif, vignette, visage } from "./ombre";
import { maj, nomDe, son, type Manche } from "./outils";
import { abs, box, clamp, exp, floor, lerp, max, min, random, shuffle, sin, smooth, type G } from "./pinceau";
import { pave, rond } from "./traits";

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

// --- Something sleeps ---------------------------------------------------------------------------------------------
/** To be done for real, next to it. Nothing that breaks. */
const TACHES = ["Échangez vos places", "Enlevez une chaussette", "Mouchez-vous", "Levez-vous, rasseyez-vous", "Faites-vous un bisou", "Retournez un coussin", "Tapez-vous dans la main", "Riez, bouche fermée", "Dites « chaussette », sans la voix", "Buvez une gorgée d’eau", "Dansez, cinq secondes", "Croisez les bras, en même temps", "Faites le tour de vous-même", "Chatouillez l’autre", "Applaudissez avec un doigt", "Mettez-vous à genoux", "Baillez en entier", "Touchez le sol", "Faites la poule, sans le son", "Coiffez l’autre", "Remettez la chaussette", "Faites un câlin", "Éternuez pour de faux", "Marchez comme un crabe", "Montrez vos muscles", "Tirez la langue jusqu’au menton", "Portez un coussin sur la tête"];
export const dort: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Chuchotez « bonjour »", actif: true }))) return REFUS;
  await charge(["lit-0", "lit-1", "lit-oeil", "lit-debout", ...LUI]);
  const S = 75, BUT = 7, pas = battement(j), l = shuffle(TACHES).filter((x) => x !== "Remettez la chaussette"), k0 = l.indexOf("Enlevez une chaussette"), v = [0, 0], fait = [false, false], fond = [0.02, 0.02];
  if (k0 >= 0 && k0 < 9) l.splice(k0 + 3, 0, "Remettez la chaussette");
  let n = 0, jauge = 0, va = false, leve = 0, debout = 0, de = 0, sourd = 0;
  const dis = () => j.tous({ t: "micro", jeu: "cri", dit: l[n], actif: true, bouton: "C’est fait" });
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    // Its own voice does not count: the wall hears itself.
    if (j.sono.parole) sourd = t;
    if (va && !debout) {
      for (const i of DEUX) {
        const x = max(0, v[i] - fond[i] - 0.07);
        if (t - sourd > 0.35) jauge += x * dt * 1.05;
      }
      jauge = max(0, jauge - dt * 0.016);
      if (jauge >= 1) debout = t;
    }
    leve = lerp(leve, debout ? 1 : 0, 1 - exp(-dt * 7));
    // Somebody, on their back, who breathes. Near the end, the eyes are open.
    const s = sin(t * 1.15), eveil = clamp((jauge - 0.62) * 5), z = 1.32 + 0.55 * jauge * jauge + 0.006 * s;
    if (!debout) piece(g, "lit-0", z, 800, 60), piece(g, "lit-1", z, 800, 60, 0.5 + 0.5 * s), eveil > 0 && piece(g, "lit-oeil", z, 800, 60, eveil);
    else { const e = t - debout; piece(g, "lit-debout", 1.05 + 1.9 * leve + e * 0.06, 798, 150); if (e > 1.25) surgit(g, 0, e - 1.25, t); }
    // The candle does not like it either.
    (g.fillStyle = `rgba(2,2,4,${clamp(0.05 + 0.05 * sin(t * 11) + 0.05 * sin(t * 23) + (jauge > 0.7 && sin(t * 31) > 0.7 ? 0.4 : 0))})`), g.fillRect(0, 0, 1600, 900), vignette(g, 0.7, 800, 380, 1080, 420), grain(g, 0.06);
    if (va && !debout) {
      // What to do, on a piece of paper.
      const k = clamp((t - de) * 3);
      g.save(), g.translate(800, 742 + 30 * (1 - k)), g.rotate(-0.012 + 0.01 * (n % 3)), (g.globalAlpha = k), (g.shadowColor = "#000"), (g.shadowBlur = 30), pave(g, "#d8ccb0", -430, -58, 860, 116, 2), (g.shadowBlur = 0), (g.fillStyle = "rgba(90,60,30,.12)"), g.fillRect(-430, -2, 860, 3), g.restore();
      g.save(), (g.globalAlpha = k), (g.font = "italic 400 56px Georgia, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = "#2a1c12"), g.fillText(l[n], 800, 742 + 30 * (1 - k), 800), g.restore();
      DEUX.forEach((i) => fait[i] && rond(g, CAMP[i], i ? 1276 : 324, 742, 10));
    }
    // How lightly it sleeps.
    if (!debout) {
      pave(g, "rgba(233,226,210,.16)", 500, 846, 600, 4, 0), pave(g, jauge > 0.7 ? "#c4473f" : "#d8d2c2", 500, 844, max(4, 600 * clamp(jauge)), 8, 0);
      for (const i of DEUX) { const b = clamp((v[i] - fond[i]) * 2.2); (g.globalAlpha = 0.85), pave(g, CAMP[i], i ? 1120 : 480 - 130 * b, 845, 4 + 130 * b, 6, 0), (g.globalAlpha = 1); }
      for (let i = 0; i < BUT; i++) pave(g, i < n ? "#e9e2d2" : "rgba(233,226,210,.2)", 800 + (i - (BUT - 1) / 2) * 34 - 11, 54, 22, 3, 0);
    }
    if (!va && !debout) g.fillStyle = `rgba(2,2,4,${1 - smooth(u * 0.5)})`, g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "dort", n, jauge, va, debout: !!debout, tache: l[n] });
  j.sono.jouer("dort", { vol: 0.45 });
  // The room itself has a noise: it is taken away.
  const ecoute: number[][] = [[], []];
  j.ecoute = (i, r) => {
    if (r.r === "son") (v[i] = clamp(Number(r.v) || 0)), va || ecoute[i].push(v[i]);
    if (r.r !== "toc" || !va || fait[i] || debout) return;
    fait[i] = true, j.sono.jouer("pop", { vol: 0.12, ...son(i) });
    if (!fait[0] || !fait[1]) return;
    n++, (fait[0] = fait[1] = false), (de = j.temps), (sourd = j.temps);
    if (n < BUT) dis();
  };
  await j.attendre(2.2);
  DEUX.forEach((i) => (fond[i] = clamp([...ecoute[i]].sort((a, b) => a - b)[ecoute[i].length >> 1] ?? 0.02, 0, 0.3)));
  va = true, (de = j.temps), dis(), j.compte(S);
  const ronfle = setInterval(() => !debout && va && j.sono.jouer("dort", { vol: 0.16 }), 5200);
  try {
    await j.jusqua(() => !!debout || n >= BUT, S);
  } finally {
    clearInterval(ronfle);
  }
  va = false, j.compte(null);
  const ok = !debout && n >= 5;
  if (debout || !ok) {
    if (!debout) debout = j.temps;
    j.sono.jouer("os"), j.sono.jouer("reveil", { apres: 0.2, vol: 0.6 }), j.sono.jouer("surgit", { apres: 1.25 }), DEUX.forEach((i) => j.signe(i, "toc")), (j.joie = [-1, -1]), j.tous({ t: "mur", mot: "Il est réveillé" });
    await j.attendre(1.3), (j.scene.secousse = 1), await j.attendre(1.6), await j.dire(j.une("dort_non"), "choc");
    return { ok: false, note: clamp(n / BUT) * 0.5 };
  }
  j.ecoute = null, (j.joie = [1, 1]), j.tous({ t: "mur", mot: "Reculez. Doucement." });
  await j.dire(j.une("dort_oui"), "calme", undefined, "lent");
  return { ok: true, note: clamp(n / BUT - jauge * 0.3) };
};

// --- Behind you -----------------------------------------------------------------------------------------------------
export const hante: Manche["joue"] = async (j) => {
  const vue = { t: "oeil", quoi: "visage", dit: "Regardez-vous", nuit: true, cliche: 0 } as const;
  if (!(await demande(j, vue))) return REFUS;
  await charge(["allee", "cave-flou", ...EUX]);
  const q = new Visages(j), photo = new Photographe(j, "Derrière vous"), pas = battement(j), VIES = 3, vie = [VIES, VIES], eu = [-9, -9], ok = [-9, -9];
  const la: ({ cote: -1 | 1; de: number; s: number; qui: number } | null)[] = [null, null], attend = [2.4, 3], serie = [0, 0], qui = [0, 0];
  let va = false, num = 0, fini = false, dit = -9;
  j.ecoute = (i, r) => (q.lit(i, r), photo.lit(i, r));
  const parle = (id: string) => {
    if (j.sono.parole || j.temps - dit < 5) return;
    dit = j.temps, void j.dire(id).catch(() => 0);
  };
  j.tableau((g) => {
    const t = j.temps, dt = pas();
    q.pas(dt);
    if (va && !fini) for (const i of DEUX) {
      const f = la[i];
      if (!f) {
        // Straight ahead first: nobody waits with their head turned.
        attend[i] -= dt * (q.vu(i) ? (abs(q.cap(i)) < 0.2 ? 1 : 0.25) : 1);
        if (attend[i] > 0) continue;
        const s = clamp(3.1 - serie[i] * 0.2, 1.35, 3.1), cote = random() < 0.5 ? -1 : 1, x = floor(random() * 6);
        la[i] = { cote, de: t, s, qui: x }, j.change(i, { hante: [++num, cote, s, x] }), j.sono.jouer((["chuchote", "respire", "raclement"] as const)[floor(random() * 3)], { vol: 0.5, pan: (i ? 0.5 : -0.5) + cote * 0.4 });
        continue;
      }
      if (q.vu(i) && q.cap(i) * f.cote > 0.26 && t - f.de > 0.18) {
        ok[i] = t, serie[i]++, (la[i] = null), (attend[i] = 1 + random() * 1.8), (j.joie[i] = 0.9), j.change(i, { hante: undefined }), j.signe(i, "oui"), j.sono.jouer("glisse", { vol: 0.5, pan: i ? 0.5 : -0.5 });
        if (random() < 0.4) parle(j.une("hante_ok"));
      } else if (t - f.de > f.s) {
        qui[i] = f.qui, (eu[i] = t), vie[i]--, (serie[i] = max(0, serie[i] - 2)), (la[i] = null), (attend[i] = 3), (j.joie[i] = -1), j.change(i, { hante: undefined }), j.signe(i, "non"), (j.scene.secousse = 0.8), j.sono.jouer("surgit", { vol: 0.8, pan: i ? 0.4 : -0.4 });
        photo.prend(i);
        if (vie[i] <= 0) fini = true;
        else setTimeout(() => parle(j.une("hante_eu")), 900);
      }
    }
    // Two screens of a night watchman who has gone home.
    (g.fillStyle = "#060607"), g.fillRect(0, 0, 1600, 900);
    for (const i of DEUX) {
      const x = i ? 1190 : 410, y = 410, e = t - eu[i], f = la[i], b = f ? clamp((t - f.de) / f.s) : 0;
      const m = g.createLinearGradient(0, y - 300, 0, y + 300); m.addColorStop(0, "#2a2a2c"), m.addColorStop(0.1, "#17171a"), m.addColorStop(1, "#0c0c0e"), pave(g, m as never, x - 360, y - 296, 720, 592, 26), pave(g, "#020302", x - 336, y - 272, 672, 528, 18);
      g.save(), box(g, x - 324, y - 260, 648, 504, 30), g.clip(), g.translate(x, y - 8);
      const saute = b > 0.02 && random() < 0.1 + 0.3 * b ? (random() - 0.5) * 60 : 0, d = image(i ? "allee" : "cave-flou");
      if (d) g.drawImage(d, -448 + saute, -262, 896, 520);
      // The one who watches, from behind; and somebody, further, and then not so far.
      if (b > 0) { const k = 0.35 + 0.65 * b * b; g.save(), (g.globalAlpha = 0.25 + 0.75 * b), quelquun(g, 0, 300 + 160 * k, 620 * k, "#020302", "#dfe6d6", 0.1 * sin(t * 0.9)), g.restore(); }
      g.save(), g.translate(q.cap(i) * 70, 0), (g.fillStyle = "#040504"), (g.shadowColor = "#000"), (g.shadowBlur = 30), g.beginPath(), g.ellipse(0, 150, 74 * (1 - 0.18 * abs(q.cap(i))), 100, 0, 0, 7), g.fill(), g.beginPath(), g.ellipse(0, 350, 210, 130, 0, 0, 7), g.fill(), g.restore();
      if (e < 1.5) (g.fillStyle = "#030403"), g.fillRect(-330, -270, 660, 540), spectre(g, qui[i], (random() - 0.5) * 16, 10 + (random() - 0.5) * 16, 210 + 60 * smooth(e * 6), t, 1);
      g.save(), (g.globalCompositeOperation = "multiply"), (g.fillStyle = "#8fd8a0"), g.fillRect(-330, -270, 660, 540), g.restore(), (g.fillStyle = "rgba(40,120,60,.09)"), g.fillRect(-330, -270, 660, 540);
      g.fillStyle = "rgba(0,0,0,.26)";
      for (let k = 0; k < 46; k++) g.fillRect(-330, -270 + k * 12 + ((t * 40) % 12), 660, 4);
      if (b > 0.02 || e < 0.4) for (let k = 0; k < 7; k++) g.fillStyle = `rgba(214,240,220,${0.08 + 0.2 * b})`, g.fillRect(-330, -270 + ((k * 173 + floor(t * 24) * 91) % 540), 660, 2 + 10 * random() * b);
      const r = g.createRadialGradient(0, 0, 160, 0, 0, 430); r.addColorStop(0, "rgba(0,0,0,0)"), r.addColorStop(1, "rgba(0,4,1,.9)"), (g.fillStyle = r), g.fillRect(-330, -270, 660, 540);
      (g.font = "600 21px 'Courier New', monospace"), (g.textAlign = "left"), (g.fillStyle = "rgba(200,232,206,.85)"), g.fillText(`CAM ${i + 1}  03:33:${String(floor(t) % 60).padStart(2, "0")}`, -290, -220), t % 1 < 0.5 && rond(g, "#c4372f", 286, -227, 7);
      if (b > 0) serif(g, "Derrière vous", 0, 208, 46 + 4 * sin(t * 18) * b, b > 0.6 ? "#e2847a" : "#dfeadf");
      else if (t - ok[i] < 1) serif(g, "Personne.", 0, 208, 40, "#b9d8bf", 1 - (t - ok[i]));
      else if (!q.vu(i) && va) serif(g, "Où êtes-vous ?", 0, 208, 38, "#d8b98a");
      g.restore();
      serif(g, maj(nomDe(j, i)), x - 190, 800, 38, CAMP[i], 0.95, 230);
      for (let k = 0; k < VIES; k++) bougie(g, x + 10 + k * 74, 850, 62, t + k, k < vie[i], k === vie[i] ? e : 9);
    }
    vignette(g, 0.6), grain(g, 0.06);
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "hante", va, fini, vie, la: la.map((f) => f && { ...f }), recus: photo.recus.map((x) => !!x) });
  j.tous({ ...vue, dit: "Tournez la tête vers lui" });
  await j.attendre(1.8), (q.apprend = false), (va = true);
  await j.jusqua(() => fini, 100);
  fini = true, (va = false), await j.attendre(1.7), (j.ecoute = (i, r) => photo.lit(i, r));
  const duel: Qui | -1 = vie[0] === vie[1] ? -1 : vie[0] > vie[1] ? 0 : 1;
  if (await expose(j, photo, [`${maj(nomDe(j, 0))}, la preuve`, `${maj(nomDe(j, 1))}, la preuve`], trace, "#08070a")) j.sono.jouer("ricane"), await j.attendre(1.2);
  j.ecoute = null, j.tous((i) => ({ t: "mur", mot: i === duel ? "Même pas peur" : "Rallumez la lumière" }));
  await j.dire(j.une("hante_fin"), "joie", "rit"), await j.attendre(0.8);
  return { ok: true, duel, note: clamp(0.5 + abs(vie[0] - vie[1]) / 6) };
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
