// Down there: eyes that must stay open, a thing that sleeps, somebody behind you, and a scream without a sound.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque } from "./joute";
import { expose, Photographe } from "./cliches";
import { demande, REFUS, Visages } from "./demande";
import { nain, POSES, spectre, surgit } from "./nain";
import { maj, nomDe, son, type Manche } from "./outils";
import { abs, back, box, clamp, disc, exp, floor, lerp, max, min, PI, random, shuffle, sin, smooth, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { forme, INK, pave, rond, trait } from "./traits";
import { oeilGeant } from "./oeil-geant";

/** The edges of the picture go away. */
export function penombre(g: G, k: number, x = 800, y = 480, r = 860) {
  const c = g.createRadialGradient(x, y, r * 0.2, x, y, r);
  c.addColorStop(0, "rgba(4,2,8,0)"), c.addColorStop(1, `rgba(4,2,8,${k})`), (g.fillStyle = c), g.fillRect(0, 0, 1600, 900);
}
/** Two small eyes in a corner, open or not: what the telephone sees. */
function regards(g: G, q: Visages, t: number, y = 800) {
  for (const i of DEUX) {
    const x = i ? 1420 : 180, f = q.ferme(i), la = q.vu(i);
    pave(g, "rgba(0,0,0,.5)", x - 118, y - 60, 236, 120, 44), pave(g, CAMP[i], x - 118, y + 48, 236, 8, 4);
    if (!la) write(g, "Où êtes-vous ?", x, y, { size: 30, w: 210, rows: 1, color: "#ff8f8f" });
    else for (const s of [-1, 1]) oeilGeant(g, x + s * 48, y, 34, { ferme: f ? 1 : clamp(q.c[i] - q.base.c[i]) * 0.8, vers: { x: 0, y: -10 }, t, color: CAMP[i] });
  }
}

// --- Do not blink -----------------------------------------------------------------------------------------------
function allee(g: G, t: number, eclat: number) {
  const c = g.createLinearGradient(0, 0, 0, 900);
  c.addColorStop(0, "#0b0a1a"), c.addColorStop(0.46, "#1a1a2e"), c.addColorStop(1, "#0d0c14"), (g.fillStyle = c), g.fillRect(0, 0, 1600, 900);
  // A corridor of garden walls, a lamp at the end, and a lawn nobody mows.
  forme(g, "#17241c", -40, 900, 640, 404, 960, 404, 1640, 900), forme(g, "#2a2620", 420, 900, 748, 404, 852, 404, 1180, 900);
  for (let i = 0; i < 9; i++) { const z = i / 9, y = 404 + 496 * z ** 2.1; trait(g, "rgba(0,0,0,.35)", 2 + z * 7, 800 - 52 - 330 * z ** 2.1, y, 800 + 52 + 330 * z ** 2.1, y); }
  forme(g, "#22202e", -40, -40, 640, 250, 640, 404, -40, 900), forme(g, "#1d1b28", 1640, -40, 960, 250, 960, 404, 1640, 900);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = (i / 6) ** 1.9, x = 800 + s * (164 + z * 640), b = 404 + z * 470, h = 60 + 330 * z; rond(g, "#0f1a14", x, b - h * 0.25, h * 0.34, h * 0.42), rond(g, "#14231a", x + s * h * 0.12, b - h * 0.42, h * 0.24, h * 0.3); }
  const l = 0.7 + 0.3 * eclat;
  pave(g, "#3a3648", 790, 190, 20, 214, 4), rond(g, `rgba(255,226,150,${0.16 * l})`, 800, 190, 190), rond(g, `rgba(255,226,150,${0.26 * l})`, 800, 190, 90), rond(g, "#fff0b8", 800, 190, 20);
  g.fillStyle = `rgba(150,160,190,.06)`;
  for (let i = 0; i < 5; i++) disc(g, ((i * 420 + t * 26) % 2100) - 200, 560 + (i % 3) * 90, 330, 52), g.fill();
}
export const PAS = 14;
export const clin: Manche["joue"] = async (j) => {
  const vue = { t: "oeil", quoi: "visage", dit: "Regardez-moi", cliche: 0 } as const;
  if (!(await demande(j, vue))) return REFUS;
  const q = new Visages(j), photo = new Photographe(j, "Ne clignez pas"), pas = battement(j), poses = shuffle(POSES.filter((p) => p !== "droit"));
  let n = 0, va = false, noir = -9, perdu = 0, fini = false, dit = 0;
  const cligne = [0, 0], ferme = [false, false], absent = [0, 0];
  j.ecoute = (i, r) => (q.lit(i, r), photo.lit(i, r));
  const avance = (i: Qui) => {
    if (j.temps - noir < 0.42) return;
    n++, cligne[i]++, (noir = j.temps), (j.joie[i] = -0.8), j.sono.jouer("couine", { vol: 0.7, rate: 0.9 + n * 0.03 }), n > PAS - 5 && j.sono.jouer("coeur_peur", { vol: 0.8 }), j.signe(i, "non");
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
    const p = n / PAS, z = p ** 1.7, secoue = n > PAS - 4 ? (random() - 0.5) * 5 : 0;
    g.save(), g.translate(secoue, secoue), allee(g, t, sin(t * 13) * (n > 8 ? 1 : 0.2));
    // He is always looking at you, and always doing something else.
    if (!fini) nain(g, 800 + (n % 2 ? 1 : -1) * 90 * z * (n > 1 ? 1 : 0), 420 + 470 * z, 78 + 800 * z, n ? t * 0.06 + n : 0, { pose: n ? poses[(n - 1) % poses.length] : "droit", mot: ["Coucou", "C’est moi", "Sel ?", "Bisou"][n % 4], bouche: j.sono.parole ? j.invite : 0 });
    g.restore(), penombre(g, 0.9, 800, 470, 900);
    if (t - noir < 0.16) g.fillStyle = "#000", g.fillRect(0, 0, 1600, 900);
    regards(g, q, t);
    if (va && !perdu) {
      write(g, "Ne clignez pas", 800, 70, { size: 56, color: "#fff1d6", shade: "rgba(0,0,0,.6)" });
      for (let i = 0; i < PAS; i++) rond(g, i < n ? "#e2343f" : "rgba(255,255,255,.2)", 800 + (i - (PAS - 1) / 2) * 30, 128, i < n ? 9 : 6);
    }
    if (perdu && t - perdu > 0.5) surgit(g, 0, t - perdu - 0.5, t);
    if (!va && !fini && !perdu) write(g, "Patrick", 800, 560, { size: 90 * back(u - 0.6), color: "#fff1d6", shade: "rgba(0,0,0,.7)" });
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "clin", n, va, perdu: !!perdu, fini });
  j.tous({ ...vue, dit: "Regardez le mur. Ne clignez pas." });
  await j.dire(j.une("clin_go"), "choc"), (q.apprend = false), (va = true), DEUX.forEach((i) => (ferme[i] = q.ferme(i))), j.compte(40);
  await j.jusqua(() => !!perdu, 40);
  va = false, j.compte(null);
  if (perdu) {
    await j.attendre(0.5), j.sono.tais(), j.sono.jouer("surgit"), (j.scene.secousse = 1), DEUX.forEach((i) => photo.prend(i)), DEUX.forEach((i) => j.signe(i, "toc"));
    await j.attendre(1.7), await expose(j, photo, [`${maj(nomDe(j, 0))} et Patrick`, `${maj(nomDe(j, 1))} et Patrick`], (g, i) => nain(g, i ? 20 : 82, 128, 58, 0, {}));
    j.tous({ t: "mur", mot: "Il est là" });
    await j.dire(j.une("clin_non"), "doute"), await j.attendre(0.8);
    return { ok: false, note: 0.2 };
  }
  // He is not there any more. That is worse.
  fini = true, (j.ecoute = null), j.sono.jouer("ricane", { apres: 0.7, vol: 0.7, pan: -0.8 }), j.tous({ t: "mur", mot: "Vous pouvez cligner" });
  await j.dire(j.une("clin_oui"), "doute");
  return { ok: true, note: clamp(1 - n / PAS / 1.4) };
};

// --- Something sleeps ---------------------------------------------------------------------------------------------
/** To be done for real, next to it. Nothing that breaks. */
const TACHES = ["Échangez vos places", "Enlevez une chaussette", "Mouchez-vous", "Levez-vous, rasseyez-vous", "Faites-vous un bisou", "Retournez un coussin", "Tapez-vous dans la main", "Riez, bouche fermée", "Dites « chaussette », sans la voix", "Buvez une gorgée d’eau", "Dansez, cinq secondes", "Croisez les bras, en même temps", "Faites le tour de vous-même", "Chatouillez l’autre", "Applaudissez avec un doigt", "Mettez-vous à genoux", "Baillez en entier", "Touchez le sol", "Faites la poule, sans le son", "Coiffez l’autre", "Remettez la chaussette", "Faites un câlin", "Éternuez pour de faux", "Marchez comme un crabe", "Montrez vos muscles", "Tirez la langue jusqu’au menton", "Portez un coussin sur la tête"];
function dormeur(g: G, t: number, reveil: number, leve: number) {
  const s = sin(t * 1.15), r = 12 * s, o = clamp(reveil);
  g.save(), g.translate(800, 640 - leve * 130), g.scale(1 + leve * 0.24, 1 + leve * 0.24), (g.lineCap = g.lineJoin = "round");
  // A hill of fur, a tiny blanket, a teddy bear.
  rond(g, "#2c4a3a", 0, 40 - r * 0.6, 500, 260 + r), rond(g, "#355a46", -30, 20 - r * 0.6, 430, 214 + r);
  for (let i = 0; i < 15; i++) forme(g, "#2c4a3a", -460 + i * 64, 6 - 170 * sin((i / 14) * PI) - r, -420 + i * 64, 6 - 170 * sin((i / 14) * PI) - r, -444 + i * 64 + 6 * s, -48 - 178 * sin((i / 14) * PI) - r);
  forme(g, "#fff1c9", -300, -150 - r, -350, -260 - r, -232, -184 - r), forme(g, "#fff1c9", 60, -186 - r, 120, -290 - r, 138, -160 - r);
  g.save(), g.translate(-130, -30 - r * 0.8);
  [[-120, 0, 44], [66, -8, 54], [-28, -84, 34]].forEach(([x, y, k], i) => {
    const ouvre = clamp(o * 2.4 - (i === 2 ? 0 : 1 + i * 0.3));
    rond(g, "#24402f", x, y, k + 9), ouvre > 0.05 ? (rond(g, "#ffe36b", x, y, k, k * ouvre), rond(g, INK, x + 9 * sin(t * 2), y, k * 0.36, k * 0.42 * ouvre)) : ((g.strokeStyle = "#12241a"), (g.lineWidth = 9), g.beginPath(), g.arc(x, y - 8, k * 0.8, 0.3, PI - 0.3), g.stroke());
  });
  const b = leve ? 1 : 0.16 + 0.16 * (s + 1) * 0.5;
  rond(g, "#170b12", -20, 108, 128, 18 + 74 * b);
  for (let i = 0; i < 7; i++) forme(g, "#fffaf0", -122 + i * 32, 96 - 34 * b, -98 + i * 32, 96 - 34 * b, -110 + i * 32, 122 - 20 * b);
  g.restore();
  if (!leve) {
    // What it blows: a bubble.
    rond(g, "rgba(190,230,255,.32)", -70 + 14, 6 - r, 24 + 30 * (0.5 + 0.5 * s)), rond(g, "rgba(255,255,255,.6)", -66, -8 - r, 7);
  }
  g.fillStyle = "#c95a7a", g.beginPath(), g.moveTo(-480, 270), g.quadraticCurveTo(-330, 100 - r, 0, 120 - r), g.quadraticCurveTo(360, 96 - r, 500, 270), g.fill();
  for (let i = 0; i < 6; i++) rond(g, "#ffd7e2", -330 + i * 134, 210 - 46 * sin(((i + 0.6) / 6) * PI) - r, 17);
  g.save(), g.translate(330, 104 - r), g.rotate(0.24), rond(g, "#b9814a", 0, 0, 48, 54), rond(g, "#b9814a", 0, -62, 38, 34), rond(g, "#b9814a", -30, -90, 14), rond(g, "#b9814a", 30, -90, 14), rond(g, "#e8c8a0", 0, -54, 18, 13), rond(g, INK, -13, -70, 4), rond(g, INK, 13, -70, 4), rond(g, INK, 0, -60, 5, 4), g.restore();
  g.restore();
}
export const dort: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Chuchotez « bonjour »", actif: true }))) return REFUS;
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
    const c = g.createLinearGradient(0, 0, 0, 900);
    c.addColorStop(0, "#141022"), c.addColorStop(1, "#241a2a"), (g.fillStyle = c), g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 26; i++) pave(g, i % 3 ? "#1d1730" : "#211a36", (i % 9) * 190 - 60 + ((i / 9) | 0) * 60, ((i / 9) | 0) * 150 + 20, 176, 136, 8);
    rond(g, "rgba(255,190,110,.1)", 1390, 250, 300), pave(g, "#5a3a2a", 1330, 330, 120, 26, 8), rond(g, "#fff0b8", 1390, 292, 11, 22 + 4 * sin(t * 11)), pave(g, "#fffaf0", 1376, 308, 28, 26, 4);
    dormeur(g, t, debout ? 1 : jauge * 0.9 + 0.08 * sin(t), leve);
    penombre(g, 0.8, 800, 560, 980);
    if (!debout && va) for (let i = 0; i < 3; i++) { const q = (t * 0.32 + i / 3) % 1; g.globalAlpha = sin(q * PI), write(g, "Z", 980 + q * 190 + 20 * sin(q * 8), 420 - q * 250, { size: 44 + q * 60, color: "#bfd6ff" }), (g.globalAlpha = 1); }
    if (va && !debout) {
      // What to do, on a piece of paper.
      const k = back((t - de) * 3);
      g.save(), g.translate(800, 128), g.rotate(-0.016), g.scale(k, k), pave(g, "rgba(0,0,0,.4)", -452, -64, 914, 142, 14), pave(g, "#fff6e2", -458, -74, 916, 142, 14), write(g, l[n], 0, 0, { size: 68, w: 860, rows: 1, color: "#3a1a34" }), g.restore();
      DEUX.forEach((i) => fait[i] && tete(g, j.nom(i), i ? 1330 : 270, 128, 46 * back(1), { t, joie: 1 }));
    }
    // How near it is to getting up.
    pave(g, "rgba(0,0,0,.55)", 330, 828, 940, 46, 23), pave(g, jauge > 0.7 ? "#ff5d5d" : jauge > 0.4 ? "#ffcf3f" : "#7be0a6", 336, 834, max(34, 928 * clamp(jauge)), 34, 17);
    for (const i of DEUX) { const x = i ? 1400 : 200, b = clamp((v[i] - fond[i]) * 2.2); rond(g, "rgba(0,0,0,.5)", x, 822, 58), rond(g, CAMP[i], x, 822, 20 + 36 * b), write(g, "chut", x, 822, { size: 24, color: "#fffaf0" }); }
    for (let i = 0; i < BUT; i++) rond(g, i < n ? "#7be0a6" : "rgba(255,255,255,.2)", 800 + (i - (BUT - 1) / 2) * 36, 236, i < n ? 11 : 7);
    if (debout) { const e = t - debout; e < 0.12 && ((g.fillStyle = "#fff"), g.fillRect(0, 0, 1600, 900)), claque(g, "BONJOUR", 800, 210, e - 0.5, 170, "#ff5d5d", -0.06, 3); }
    if (!va && !debout) g.fillStyle = `rgba(4,2,8,${0.5 * (1 - smooth(u))})`, g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = true;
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
    j.sono.jouer("reveil"), j.scene.secousse = 1, DEUX.forEach((i) => j.signe(i, "toc")), (j.joie = [-1, -1]), j.tous({ t: "mur", mot: "Il est debout" });
    await j.attendre(2.6), await j.dire(j.une("dort_non"), "choc");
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
        la[i] = { cote, de: t, s, qui: x }, j.change(i, { hante: [++num, cote, s, x] }), j.sono.jouer(random() < 0.5 ? "chuchote" : "couine", { vol: 0.5, pan: (i ? 0.5 : -0.5) + cote * 0.4 });
        continue;
      }
      if (q.vu(i) && q.cap(i) * f.cote > 0.26 && t - f.de > 0.18) {
        ok[i] = t, serie[i]++, (la[i] = null), (attend[i] = 1 + random() * 1.8), (j.joie[i] = 0.9), j.change(i, { hante: undefined }), j.signe(i, "oui"), j.sono.jouer("hululement", { vol: 0.5, rate: 1.2 + random() * 0.4, ...{ pan: i ? 0.5 : -0.5 } });
        if (random() < 0.4) parle(j.une("hante_ok"));
      } else if (t - f.de > f.s) {
        qui[i] = f.qui, (eu[i] = t), vie[i]--, (serie[i] = max(0, serie[i] - 2)), (la[i] = null), (attend[i] = 3), (j.joie[i] = -1), j.change(i, { hante: undefined }), j.signe(i, "non"), (j.scene.secousse = 0.8), j.sono.jouer("surgit", { vol: 0.8, pan: i ? 0.4 : -0.4 });
        photo.prend(i);
        if (vie[i] <= 0) fini = true;
        else setTimeout(() => parle(j.une("hante_eu")), 900);
      }
    }
    // Two screens of a night watchman who has resigned.
    g.fillStyle = "#0a0a10", g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 12; i++) pave(g, "#101018", 20 + (i % 6) * 264, 20 + ((i / 6) | 0) * 440, 250, 420, 6);
    for (const i of DEUX) {
      const x = i ? 1190 : 410, y = 420, e = t - eu[i], b = clamp((la[i] ? (t - la[i]!.de) / la[i]!.s : 0));
      pave(g, "#2b2b36", x - 362, y - 312, 724, 624, 40), pave(g, "#17171f", x - 336, y - 286, 672, 540, 22);
      g.save(), box(g, x - 324, y - 274, 648, 516, 26), g.clip(), g.translate(x, y - 16);
      const n = g.createRadialGradient(0, 0, 60, 0, 0, 420);
      n.addColorStop(0, "#2f5a3c"), n.addColorStop(1, "#071208"), (g.fillStyle = n), g.fillRect(-330, -270, 660, 540);
      // Their own silhouette; and what comes, without saying from where.
      rond(g, "#0c1c12", 0, 330, 270, 200);
      if (b > 0) g.globalAlpha = 0.12 + 0.3 * b, rond(g, "#9ff0b0", 0, -20, 190 + 60 * sin(t * 9) * b, 200), (g.globalAlpha = 1);
      tete(g, j.nom(i), q.cap(i) * 34, 40, 128, { t, joie: e < 1.4 ? -1 : b > 0.5 ? -0.4 : j.joie[i], oeil: clamp(q.cap(i) * 3, -1, 1) });
      g.fillStyle = "rgba(80,255,130,.13)", g.fillRect(-330, -270, 660, 540);
      if (e < 1.3) g.save(), g.translate((random() - 0.5) * 22, 20), spectre(g, qui[i], 0, 0, 40 + 210 * back(clamp(e * 6)), t, 1), g.restore();
      g.fillStyle = "rgba(0,0,0,.2)";
      for (let k = 0; k < 40; k++) g.fillRect(-330, -270 + k * 14 + ((t * 60) % 14), 660, 4);
      if (b > 0.02 || e < 0.3) for (let k = 0; k < 6; k++) g.fillStyle = `rgba(220,255,225,${0.1 + 0.2 * b})`, g.fillRect(-330, -270 + ((k * 173 + floor(t * 24) * 91) % 540), 660, 3 + 12 * random() * b);
      write(g, `CAM ${i + 1}   03:33`, -200, -238, { size: 24, w: 260, rows: 1, color: "#b9ffc8" }), (t * 2) % 2 < 1 && rond(g, "#ff4040", 288, -238, 9);
      if (b > 0) write(g, "Derrière vous !", 0, -170, { size: 54 + 8 * sin(t * 18), color: b > 0.6 ? "#ff6b6b" : "#e9ffee", shade: "rgba(0,0,0,.6)" });
      else if (t - ok[i] < 1) claque(g, "Parti !", 0, -160, t - ok[i], 66, "#b9ffc8", -0.05, 0.7);
      else if (!q.vu(i) && va) write(g, "Où êtes-vous ?", 0, -170, { size: 44, color: "#ffcf3f" });
      g.restore();
      for (let k = 0; k < VIES; k++) { const on = k < vie[i]; g.globalAlpha = on ? 1 : 0.2, forme(g, "#fff1c9", x - 70 + k * 54, 802, x - 46 + k * 54, 802, x - 46 + k * 54, 846, x - 70 + k * 54, 846), on && rond(g, "#ffcf3f", x - 58 + k * 54, 788 + sin(t * 9 + k) * 2, 8, 15), (g.globalAlpha = 1); }
      write(g, maj(nomDe(j, i)), x - 220, 822, { size: 40, w: 230, rows: 1, color: CAMP[i] });
    }
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "hante", va, fini, vie, la: la.map((f) => f && { ...f }), recus: photo.recus.map((x) => !!x) });
  j.tous({ ...vue, dit: "Tournez la tête vers lui" });
  await j.attendre(1.8), (q.apprend = false), (va = true);
  await j.jusqua(() => fini, 100);
  fini = true, (va = false), await j.attendre(1.7), (j.ecoute = (i, r) => photo.lit(i, r));
  const duel: Qui | -1 = vie[0] === vie[1] ? -1 : vie[0] > vie[1] ? 0 : 1;
  if (await expose(j, photo, [`${maj(nomDe(j, 0))}, la preuve`, `${maj(nomDe(j, 1))}, la preuve`], (g, i) => spectre(g, qui[i], i ? 18 : 82, 34, 20, 0, 0.6))) j.sono.jouer("ricane"), await j.attendre(1.2);
  j.ecoute = null, j.tous((i) => ({ t: "mur", mot: i === duel ? "Même pas peur" : "Rallumez la lumière" }));
  await j.dire(j.une("hante_fin"), "joie", "rit"), await j.attendre(0.8);
  return { ok: true, duel, note: clamp(0.5 + abs(vie[0] - vie[1]) / 6) };
};

// --- A scream, without a sound -----------------------------------------------------------------------------------------
export const hurle: Manche["joue"] = async (j) => {
  const vue = { t: "oeil", quoi: "visage", dit: "Regardez-moi", cliche: 0 } as const;
  if (!(await demande(j, vue))) return REFUS;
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
    const c = g.createRadialGradient(800, 420, 60, 800, 420, 980);
    c.addColorStop(0, etat === "lui" ? "#7a1424" : etat === "nous" ? "#3a4a7a" : "#3a1a34"), c.addColorStop(1, "#08040e"), (g.fillStyle = c), g.fillRect(0, 0, 1600, 900);
    // Pipes, and a boiler that would rather not be here.
    for (let i = 0; i < 7; i++) trait(g, "#1d1422", 40, i * 260 + 20, -10, i * 260 + 20, 190 + (i % 3) * 60, i * 260 + 150, 190 + (i % 3) * 60, i * 260 + 150, 900);
    const R = 236 * (1 - 0.16 * recul) * (etat === "lui" ? 1.34 + 0.05 * sin(t * 50) : etat === "gare" ? 1 + 0.2 * smooth(s) : 1), tremble = etat === "nous" ? f * 26 : etat === "lui" ? 12 : 0;
    g.save(), g.translate((random() - 0.5) * tremble, (random() - 0.5) * tremble), etat === "fuit" && g.translate(recul * 330, 0);
    if (etat !== "gagne") spectre(g, 5, 800, 400 + 40 * recul, max(20, R), t, etat === "lui" ? 1 : etat === "gare" ? 0.3 + 0.3 * smooth(s) : etat === "nous" ? 0.5 * f : 0.12);
    else {
      // It has handed in its notice.
      const x = 620 + s * 130, y = 690 - 16 * abs(sin(s * 6)), a = 0.12 * sin(s * 6);
      rond(g, "rgba(0,0,0,.4)", x, 772, 92, 13), g.save(), g.translate(x, y), g.rotate(a), spectre(g, 5, 0, 0, 74, t, 0.1), pave(g, "#8a5a2a", 66, 14, 84, 62, 9), pave(g, "#6a4320", 90, 2, 36, 15, 6), pave(g, "#ffcf3f", 100, 38, 16, 12, 2), g.restore();
      if (s > 0.7) write(g, "C’était un CDD", x, y - 140, { size: 40, color: "#fffaf0", shade: "rgba(0,0,0,.6)" });
    }
    // It is only small, really.
    if ((etat === "nous" && f > 0.4) || etat === "fuit") for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; rond(g, "#8fdcff", 800 + k * (90 + u * 150), 350 - 90 * sin(u * PI) + u * 170, 13, 19); }
    g.restore();
    // What is seen of a scream when it makes no noise.
    for (const i of DEUX) {
      const x = i ? 1360 : 240, y = 690, a = force[i];
      if (etat === "nous") for (let k = 0; k < 4; k++) { const u = (t * 1.7 + k / 4) % 1; g.strokeStyle = CAMP[i], (g.globalAlpha = (1 - u) * a), (g.lineWidth = 9), g.beginPath(), g.ellipse(x + (i ? -1 : 1) * (120 + u * 330), y - 40 - u * 190, 30 + u * 90, 60 + u * 120, i ? 0.5 : -0.5, 0, 7), g.stroke(), (g.globalAlpha = 1); }
      rond(g, "rgba(0,0,0,.45)", x, y + 118, 120, 18);
      const cache = q.ferme(i);
      tete(g, j.nom(i), x, y, 112 * (1 + 0.16 * a), { t, joie: etat === "lui" && !cache ? -1 : 0.4 - a, oeil: i ? -1 : 1 });
      if (etat === "nous" && a > 0.12) rond(g, "#4a0f1c", x, y + 46, 20 + 26 * a, 10 + 54 * a), rond(g, "#ff7d9f", x, y + 62 + 30 * a, 13 + 15 * a, 6 + 12 * a);
      if (etat === "lui" || etat === "gare") for (const k of [-1, 1]) cache ? pave(g, "#ffd9b8", x + k * 40 - 32, y - 40, 64, 56, 24) : rond(g, "#fff", x + k * 40, y - 14, 22);
      pave(g, "rgba(0,0,0,.5)", x - 104, y + 146, 208, 26, 13), pave(g, CAMP[i], x - 100, y + 150, max(18, 200 * a), 18, 9);
      if (!q.vu(i)) write(g, "Où êtes-vous ?", x, y - 160, { size: 34, color: "#ffcf3f" });
    }
    pave(g, "rgba(0,0,0,.55)", 430, 30, 740, 40, 20), pave(g, "#e2343f", 436, 36, max(28, 728 * vie), 28, 14), write(g, "Son courage", 800, 51, { size: 26, color: "#fffaf0" });
    for (let k = 0; k < 3; k++) { const x = 740 + k * 60; pave(g, "#fff1c9", x - 11, 104, 22, 44, 5), k < bougies ? rond(g, "#ffcf3f", x, 90 + 2 * sin(t * 9 + k), 8, 16) : rond(g, "rgba(200,200,220,.3)", x + 5 * sin(t * 3), 84, 6, 14); }
    if (etat === "nous") claque(g, "Hurlez !", 800, 640, s, 130, "#fffaf0", -0.05, 1), s > 1.4 && write(g, "En silence", 800, 752, { size: 44, color: "#bfd6ff" });
    if (etat === "gare") claque(g, "Fermez les yeux !", 800, 640, s, 110, "#ffcf3f", 0.03, 1.4);
    if (etat === "lui") { const l = DEUX.every((i) => q.ferme(i)); write(g, l ? "Pas là…" : "Il vous voit !", 800, 830, { size: 60, color: l ? "#7be0a6" : "#ff8f8f" }); if (vu) (g.fillStyle = `rgba(255,30,50,${0.25 + 0.15 * sin(t * 30)})`), g.fillRect(0, 0, 1600, 900); }
  });
  j.seuls = true;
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
    await j.attendre(1.5), va("gagne"), j.tous({ t: "mur", mot: "Il est parti" }), await j.attendre(1.3), await j.dire(j.une("hurle_oui"), "joie"), await j.attendre(1.5), j.scene.fete(800, 300, 80);
  } else j.sono.jouer("surgit"), va("lui"), await j.attendre(1.6);
  const avec = await expose(j, photo, ["Hurlement nº 1", "Hurlement nº 2"], undefined, "#1a1030");
  j.ecoute = null, j.tous({ t: "mur", mot: ok ? "Il est parti" : "Il est resté" });
  if (avec) j.sono.jouer(ok ? "gagne" : "ricane", { vol: 0.6 }), await j.attendre(0.8);
  if (!ok) await j.dire(j.une("hurle_non"), "doute");
  await j.attendre(avec ? 1.6 : 0.2);
  return { ok, note: clamp(ok ? 0.6 + bougies * 0.13 : (1 - vie) * 0.5) };
};
