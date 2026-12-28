// Behind you: four of them, and none is sent away in the same manner. And then somebody mixes up the cables.
import { expose, Photographe } from "./cliches";
import { demande, REFUS, Visages } from "./demande";
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { EUX, spectre } from "./nain";
import { bougie, charge, grain, griffe, image, quelquun, serif, vignette } from "./ombre";
import { maj, nomDe, type Manche } from "./outils";
import { abs, box, clamp, floor, hypot, lerp, max, random, sin, smooth } from "./pinceau";
import { pave, rond } from "./traits";

/** Look at him; do not look at her; do not move; do not be there. */
export const GESTES4 = ["regard", "yeux", "fige", "cache"] as const;
const ORDRES = ["Regardez-le", "Fermez les yeux", "Ne bougez plus", "Baissez-vous !"], BRUITS = ["chuchote", "gemit", "renifle", "raclement"] as const, FAIT = ["Il recule.", "Elle est passée.", "Il est parti.", "Il ne vous a pas vus."];
export const S_HANTE = 100, CABLES = 46;
interface La { k: 0 | 1 | 2 | 3; cote: -1 | 1; de: number; s: number; qui: number; tient: number; x: number; y: number; l: number }
export const hante: Manche["joue"] = async (j) => {
  const vue = { t: "oeil", quoi: "visage", dit: "Regardez-vous", nuit: true, cliche: 0 } as const;
  if (!(await demande(j, vue))) return REFUS;
  await charge(["allee", "cave-flou", ...EUX]);
  const q = new Visages(j), photo = new Photographe(j, "Derrière vous"), pas = battement(j), VIES = 3, vie = [VIES, VIES], eu = [-9, -9], ok = [-9, -9], okk = [0, 0];
  const la: (La | null)[] = [null, null], attend = [2.2, 3], serie = [0, 0], qui = [0, 0], connus = [new Set<number>([0]), new Set<number>([0])];
  let va = false, num = 0, fini = false, dit = -9, t0 = 0, melange = false, bruite = -9;
  j.ecoute = (i, r) => (q.lit(i, r), photo.lit(i, r));
  const parle = (id: string) => {
    if (j.sono.parole || j.temps - dit < 5) return;
    dit = j.temps, void j.dire(id).catch(() => 0);
  };
  const va4 = (i: Qui, f: La) => {
    // With the cables mixed up, only the other one knows.
    j.change(i, { hante: melange ? undefined : [++num, f.cote, f.s, f.qui, f.k], dit: melange ? "Écoutez l’autre !" : ORDRES[f.k] });
    j.sono.jouer(BRUITS[f.k], { vol: 0.6, pan: (i ? 0.5 : -0.5) + (f.k ? 0 : f.cote * 0.4) });
  };
  const gagne = (i: Qui, f: La) => {
    ok[i] = j.temps, (okk[i] = f.k), serie[i]++, (la[i] = null), (attend[i] = lerp(1.6, 0.7, clamp((j.temps - t0) / S_HANTE)) + random() * 1.5), (j.joie[i] = 0.9), j.change(i, { hante: undefined, dit: "Regardez-vous" }), j.signe(i, "oui"), j.sono.jouer("glisse", { vol: 0.5, pan: i ? 0.5 : -0.5 });
    if (random() < 0.25) parle(j.une("hante_ok"));
  };
  const touche = (i: Qui, f: La) => {
    qui[i] = f.qui, (eu[i] = j.temps), vie[i]--, (serie[i] = max(0, serie[i] - 2)), (la[i] = null), (attend[i] = 3), (j.joie[i] = -1), j.change(i, { hante: undefined, dit: "Regardez-vous" }), j.signe(i, "non"), (j.scene.secousse = 0.8), j.sono.jouer("surgit", { vol: 0.8, pan: i ? 0.4 : -0.4 }), photo.prend(i);
    if (vie[i] <= 0) fini = true;
    else setTimeout(() => !fini && parle(j.une("hante_eu")), 900);
  };
  j.tableau((g) => {
    const t = j.temps, dt = pas(), T = va ? t - t0 : 0;
    q.pas(dt);
    if (va && !fini) {
      const m = T > CABLES && T < CABLES + 24;
      if (m !== melange) (melange = m), (bruite = t), j.sono.jouer("parasites", { vol: 0.5 }), m && parle(j.une("hante_cables"));
      for (const i of DEUX) {
        const f = la[i];
        if (!f) {
          // Straight ahead first: nobody waits with their head turned.
          attend[i] -= dt * (q.vu(i) ? (abs(q.cap(i)) < 0.2 && !q.ferme(i) ? 1 : 0.25) : 0.4);
          if (attend[i] > 0 || !q.vu(i)) continue;
          // One more kind every ten seconds.
          const n = 1 + (T > 9 ? 1 : 0) + (T > 21 ? 1 : 0) + (T > 33 ? 1 : 0), neuf = [1, 2, 3].find((k) => k < n && !connus[i].has(k)), k = (neuf ?? floor(random() * n)) as La["k"], plus = neuf ? 1.4 : 0, vite = serie[i] * 0.14 + T * 0.006;
          connus[i].add(k), (la[i] = { k, cote: random() < 0.5 ? -1 : 1, de: t, s: (k === 3 ? 4.2 : k === 2 ? 3.1 : k === 1 ? clamp(3.3 - vite, 2.2, 4) : clamp(2.9 - vite, 1.25, 4)) + plus + (melange ? 1 : 0), qui: floor(random() * 6), tient: 0, x: q.x[i], y: q.y[i], l: q.cap(i) }), va4(i, la[i]!);
          continue;
        }
        const u = t - f.de;
        if (f.k === 0) { if (q.vu(i) && q.cap(i) * f.cote > 0.26 && u > 0.18) gagne(i, f); else if (u > f.s) touche(i, f); }
        else if (f.k === 1) {
          f.tient = q.ferme(i) ? f.tient + dt : 0;
          if (f.tient > 0.9 && u > 1) gagne(i, f); else if (u > f.s) touche(i, f);
        } else if (f.k === 2) {
          // A second to understand; then not a hair.
          if (u < 1.1) (f.x = q.x[i]), (f.y = q.y[i]), (f.l = q.cap(i));
          else if (!q.vu(i) || hypot(q.x[i] - f.x, q.y[i] - f.y) > 0.075 || abs(q.cap(i) - f.l) > 0.24) touche(i, f);
          else if (u > f.s) gagne(i, f);
        } else if (q.depuis(i) > 0.75) gagne(i, f);
        else if (u > f.s) touche(i, f);
      }
    }
    // Two screens of a night watchman who has gone home.
    (g.fillStyle = "#060607"), g.fillRect(0, 0, 1600, 900);
    for (const c of DEUX) {
      const i = (melange ? 1 - c : c) as Qui, x = c ? 1190 : 410, y = 410, e = t - eu[i], f = la[i], b = f ? clamp((t - f.de) / f.s) : 0;
      const m = g.createLinearGradient(0, y - 300, 0, y + 300); m.addColorStop(0, "#2a2a2c"), m.addColorStop(0.1, "#17171a"), m.addColorStop(1, "#0c0c0e"), pave(g, m as never, x - 360, y - 296, 720, 592, 26), pave(g, "#020302", x - 336, y - 272, 672, 528, 18);
      g.save(), box(g, x - 324, y - 260, 648, 504, 30), g.clip(), g.translate(x, y - 8);
      const saute = (b > 0.02 && random() < 0.1 + 0.3 * b) || t - bruite < 0.5 ? (random() - 0.5) * 60 : 0, d = image(i ? "allee" : "cave-flou");
      if (d) g.drawImage(d, -448 + saute, -262, 896, 520), g.save(), (g.globalCompositeOperation = "lighter"), (g.globalAlpha = 0.6), g.drawImage(d, -448 + saute, -262, 896, 520), g.restore();
      if (f && f.k === 0) { const k = 0.35 + 0.65 * b * b; g.save(), (g.globalAlpha = 0.3 + 0.7 * b), quelquun(g, f.cote * lerp(215, 95, b), 300 + 160 * k, 620 * k, "#020302", "#dfe6d6", 0.1 * sin(t * 0.9)), g.restore(); }
      if (f && f.k === 2) g.save(), (g.globalAlpha = clamp((t - f.de) * 1.6)), quelquun(g, 0, 470, 700, "#010201", "#dfe6d6", 0), g.restore();
      g.save(), g.translate(q.cap(i) * 70, q.vu(i) ? 0 : 190), (g.fillStyle = "#040504");
      // A soft edge, without asking the projector for a shadow.
      for (const [e, o] of [[18, 0.25], [9, 0.45], [0, 1]]) (g.globalAlpha = o), g.beginPath(), g.ellipse(0, 150, (74 + e) * (1 - 0.18 * abs(q.cap(i))), 100 + e, 0, 0, 7), g.fill(), g.beginPath(), g.ellipse(0, 350, 210 + e, 130 + e, 0, 0, 7), g.fill();
      g.restore();
      // She comes from the front, and only wants to be looked at.
      if (f && f.k === 1) g.save(), (g.globalAlpha = 0.35 + 0.65 * b), spectre(g, f.qui, 14 * sin(t * 1.7), -20 + 30 * b, 34 + 190 * b * b, t, 0.5 * b), g.restore();
      if (f && f.k === 3) { const a = sin((t - f.de) * 1.5) * 260, l = g.createRadialGradient(a, 40, 10, a, 40, 330); l.addColorStop(0, `rgba(255,70,50,${0.5 + 0.3 * b})`), l.addColorStop(1, "rgba(120,0,0,0)"), (g.fillStyle = l), g.fillRect(-330, -270, 660, 540); }
      if (e < 1.5) (g.fillStyle = "#030403"), g.fillRect(-330, -270, 660, 540), spectre(g, qui[i], (random() - 0.5) * 16, 10 + (random() - 0.5) * 16, 210 + 60 * smooth(e * 6), t, 1);
      if (!f || f.k !== 3) g.save(), (g.globalCompositeOperation = "multiply"), (g.fillStyle = "#8fd8a0"), g.fillRect(-330, -270, 660, 540), g.restore();
      (g.fillStyle = "rgba(40,120,60,.09)"), g.fillRect(-330, -270, 660, 540), (g.fillStyle = "rgba(0,0,0,.26)");
      for (let k = 0; k < 46; k++) g.fillRect(-330, -270 + k * 12 + ((t * 40) % 12), 660, 4);
      if (b > 0.02 || e < 0.4 || t - bruite < 0.7) for (let k = 0; k < 7; k++) g.fillStyle = `rgba(214,240,220,${0.08 + 0.2 * max(b, t - bruite < 0.7 ? 1 : 0)})`, g.fillRect(-330, -270 + ((k * 173 + floor(t * 24) * 91) % 540), 660, 2 + 10 * random() * b);
      const r = g.createRadialGradient(0, 0, 160, 0, 0, 430); r.addColorStop(0, "rgba(0,0,0,0)"), r.addColorStop(1, "rgba(0,4,1,.9)"), (g.fillStyle = r), g.fillRect(-330, -270, 660, 540);
      (g.font = "600 21px 'Courier New', monospace"), (g.textAlign = "left"), (g.fillStyle = "rgba(200,232,206,.85)"), g.fillText(melange ? "CAM ?  --:--:--" : `CAM ${c + 1}  03:33:${String(floor(t) % 60).padStart(2, "0")}`, -290, -220), t % 1 < 0.5 && rond(g, "#c4372f", 286, -227, 7);
      if (f) serif(g, ORDRES[f.k], 0, 208, (connus[i].size < 5 && f.s > 3 ? 54 : 46) + 3 * sin(t * 18) * b, b > 0.6 ? "#e2847a" : "#dfeadf");
      else if (t - ok[i] < 1) serif(g, FAIT[okk[i]], 0, 208, 40, "#b9d8bf", 1 - (t - ok[i]));
      else if (!q.vu(i) && va) serif(g, "Où êtes-vous ?", 0, 208, 38, "#d8b98a");
      g.restore();
      serif(g, maj(nomDe(j, i)), x - 190, 800, 38, CAMP[i], 0.95, 230);
      for (let k = 0; k < VIES; k++) bougie(g, x + 10 + k * 74, 850, 62, t + k, k < vie[i], k === vie[i] ? e : 9);
    }
    if (melange) serif(g, "Les câbles sont mélangés. Prévenez l’autre !", 800, 62, 42, "#e2c07a", 0.8 + 0.2 * sin(t * 5));
    vignette(g, 0.4), grain(g, 0.06);
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "hante", va, fini, vie, melange, depuis: va ? j.temps - t0 : 0, la: la.map((f) => f && { ...f }), recus: photo.recus.map((x) => !!x) });
  j.tous(vue);
  await j.attendre(1.8), (q.apprend = false), (va = true), (t0 = j.temps);
  await j.jusqua(() => fini, S_HANTE);
  fini = true, (va = false), (la[0] = la[1] = null), (melange = false), await j.attendre(1.7), (j.ecoute = (i, r) => photo.lit(i, r));
  const duel: Qui | -1 = vie[0] === vie[1] ? -1 : vie[0] > vie[1] ? 0 : 1;
  if (await expose(j, photo, [`${maj(nomDe(j, 0))}, la preuve`, `${maj(nomDe(j, 1))}, la preuve`], (g, i) => griffe(g, i ? 15 : 85, 126, 74), "#08070a")) j.sono.jouer("ricane"), await j.attendre(1.2);
  j.ecoute = null, j.tous((i) => ({ t: "mur", mot: i === duel ? "Même pas peur" : "Rallumez la lumière" }));
  await j.dire(j.une("hante_fin"), "joie", "rit"), await j.attendre(0.8);
  return { ok: true, duel, note: clamp(0.5 + abs(vie[0] - vie[1]) / 6) };
};
