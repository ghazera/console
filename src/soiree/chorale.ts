// They sing, you give it back: the right way round, or not. The longer the song, the longer the glass.
import type { Place } from "./cartouches";
import { chanteur, croche, TONS_CHANT } from "./chorale-dessin";
import { Estrade, forme, pave, rond, toileDe } from "./estrade";
import { ORDRE_TABLE } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { unite } from "./mises";
import { son } from "./outils";
import { back, box, clamp, floor, lerp, max, min, PI, random, shuffle, sin, smooth, write } from "./pinceau";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

export const HAUTS = [1, 1.26, 1.498, 2], NOMS_CHANT = ["rouge", "jaune", "vert", "bleu"], VIES = 2;
export type Sens = { k: "endroit" } | { k: "envers" } | { k: "sans"; c: number };
/** What must be given back. */
export const attendu = (l: number[], s: Sens) => (s.k === "envers" ? [...l].reverse() : s.k === "sans" ? l.filter((x) => x !== s.c) : [...l]);
/** Never three times the same in a row, and never a song on one note. */
export function chanson(n: number, h: () => number = Math.random): number[] {
  const l: number[] = [];
  while (l.length < n) {
    const x = floor(h() * 4);
    if (l.length > 1 && l[l.length - 1] === x && l[l.length - 2] === x) continue;
    l.push(x);
  }
  if (n > 2 && l.every((x) => x === l[0])) l[n - 1] = (l[0] + 1) % 4;
  return l;
}
const opera = () => toileDe(1600, 900, (g) => {
  const m = g.createLinearGradient(0, 0, 0, 900);
  m.addColorStop(0, "#2a0d33"), m.addColorStop(0.7, "#5a1840"), m.addColorStop(1, "#2a0d22");
  g.fillStyle = m, g.fillRect(0, 0, 1600, 900);
  for (let i = 0; i < 20; i++) {
    const x = i * 80, q = g.createLinearGradient(x, 0, x + 80, 0);
    q.addColorStop(0, "#7a1230"), q.addColorStop(0.45, "#c22a4e"), q.addColorStop(1, "#5a0c24");
    g.fillStyle = q, g.fillRect(x, 0, 81, 610);
  }
  g.fillStyle = "rgba(20,4,20,.35)", g.fillRect(0, 0, 1600, 150);
  // A stage of three steps.
  for (const [y, c, d] of [[560, "#e0a13a", "#8a5a16"], [612, "#c98a2a", "#7a4c10"], [664, "#a86e1c", "#5f390a"]] as const) g.fillStyle = d, box(g, 90 - (y - 560), y + 14, 1420 + (y - 560) * 2, 60, 22), g.fill(), (g.fillStyle = c), box(g, 90 - (y - 560), y, 1420 + (y - 560) * 2, 44, 22), g.fill();
  g.fillStyle = "#1c0718", g.fillRect(0, 716, 1600, 200);
});
export async function chorale(j: Jeu, salle: Salle, _premier: Place, maison: Maison): Promise<Place> {
  const fond = opera(), TOUS = ORDRE_TABLE, vies = [VIES, VIES, VIES], vit = (p: Place) => vies[p] > 0, nuage = j.mode === "nuage";
  /** Where each singer stands, and where it comes from. */
  let ordre = [0, 1, 2, 3], d_ou = [0, 1, 2, 3], bouge = -9, note = [-9, -9, -9, -9], faute = -9, chant: number[] = [], sens: Sens = { k: "endroit" }, but: number[] = [], n = 4, tour = 0, panneau = 1e9, donne: number[][] = [[], [], []], etat: ("" | "ok" | "non")[] = ["", "", ""], gains = [0, 1, 2].map(() => ({ mot: "", de: -9 })), notes: { x: number; y: number; c: string; de: number; a: number }[] = [], vire = -9, chantee = 0, dure = 1;
  const X = (i: number) => 292 + i * 339, prix = () => (nuage ? 1 : max(1, floor((n - 1) / 2)));
  const joue = (c: number, vol = 1) => {
    note[c] = j.temps;
    notes.push({ x: X(ordre.indexOf(c)) + 60, y: 300, c: TONS_CHANT[c][0], de: j.temps, a: random() - 0.5 });
    j.sono.jouer("chante", { rate: HAUTS[c], vol, pan: (ordre.indexOf(c) - 1.5) / 2.4 });
  };
  const e = new Estrade(j, salle, "#ffcf3f", (g, _, t) => {
    const now = j.temps;
    g.drawImage(fond, 0, 0);
    ordre.forEach((c, i) => {
      const u = smooth((now - bouge) / 0.8), x = lerp(X(d_ou.indexOf(c)), X(i), u), y = 420 - 70 * sin(clamp((now - bouge) / 0.8) * PI), o = clamp(1 - (now - note[c]) / max(0.3, dure * 0.95)), absent = sens.k === "sans" && sens.c === c && now - panneau > 0 && now - vire < 99;
      g.globalAlpha = 0.16 + 0.5 * o, forme(g, TONS_CHANT[c][0], x - 40, 0, x + 40, 0, x + 170, 590, x - 170, 590), (g.globalAlpha = 1);
      rond(g, "rgba(20,4,20,.4)", x, 566, 112, 18);
      if (absent) g.globalAlpha = 0.25;
      chanteur(g, c, x, y, 128, t, faute > 0 && now - faute < 1 ? 0 : o, now - faute < 1.6);
      g.globalAlpha = 1;
    });
    notes = notes.filter((m) => now - m.de < 1.1);
    for (const m of notes) {
      const u = (now - m.de) / 1.1;
      g.globalAlpha = 1 - u, croche(g, m.x + 40 * sin(u * 7 + m.a * 5), m.y - 170 * u, 1.5 + u, m.c, m.a), (g.globalAlpha = 1);
    }
    // Which way round.
    const p = now - panneau;
    if (p > 0) {
      const k = back(min(1, p * 2.6)), mot = sens.k === "endroit" ? "À l’endroit" : sens.k === "envers" ? "À l’envers !" : `Sans le ${NOMS_CHANT[sens.c]} !`, c = sens.k === "endroit" ? "#7be0a6" : sens.k === "envers" ? "#ff85a6" : TONS_CHANT[sens.c][0];
      g.save(), g.translate(800, 176), g.scale(max(0.01, k), max(0.01, k)), g.rotate(sens.k === "envers" ? -0.05 + (1 - smooth(p * 1.4)) * PI : -0.02);
      pave(g, "rgba(0,0,0,.4)", -372, -52, 752, 124, 30), pave(g, c, -376, -62, 752, 124, 30), write(g, mot, 0, 3, { size: 84, w: 700, rows: 1, color: "#2b1230" }), g.restore();
    } else if (chant.length) {
      // How long it is, without a colour.
      const w = min(46, 760 / chant.length);
      chant.forEach((_c, i) => rond(g, i < chantee ? "#ffe36b" : "rgba(255,241,214,.25)", 800 + (i - (chant.length - 1) / 2) * w, 176, w * 0.32));
    }
    pave(g, "rgba(20,4,20,.75)", 610, 30, 380, 64, 32), write(g, `Enjeu : ${prix()} ${unite(j.mode, prix())}`, 800, 63, { size: 38, w: 350, rows: 1, color: "#ffe36b" });
    TOUS.forEach((q, i) => {
      const x = 300 + i * 500;
      e.plaque(g, q, x, 776, { vies: vies[q], max: VIES, mort: !vit(q), joie: etat[q] === "non" ? -1 : etat[q] === "ok" ? 1 : 0.4, gain: gains[q].mot, gainDe: gains[q].de }, 300);
      if (!vit(q) || !but.length || j.temps - gains[q].de < 2) return;
      const w = min(30, 340 / but.length);
      but.forEach((_c, k) => rond(g, etat[q] === "non" && k === donne[q].length - 1 ? "#ff3f63" : k < donne[q].length ? "#7be0a6" : "rgba(255,241,214,.2)", x + (k - (but.length - 1) / 2) * w, 856, w * 0.32));
    });
    if (now - vire < 0.5) g.fillStyle = `rgba(255,60,90,${0.3 * (1 - (now - vire) * 2)})`, g.fillRect(0, 0, 1600, 900);
  });
  const vue = (i: Qui, joue_: boolean, dit: string, reste = 0) => ({ t: "chorale" as const, ordre: [...ordre], joue: joue_, dit, n: but.length, faits: donne[i].length, faux: etat[i] === "non", reste });
  j.temoin = () => ({ jeu: "chorale", n, but, donne, etat, vies, sens, ordre });
  await j.attendre(1.1);
  for (;; tour++) {
    // --- They sing ----------------------------------------------------------------------------------
    (chant = chanson(n)), (sens = { k: "endroit" }), (but = []), (donne = [[], [], []]), (etat = ["", "", ""]), (panneau = 1e9), (chantee = 0);
    if (tour > 0) {
      const r = random();
      if (r < 0.34 || tour === 1) sens = { k: "envers" };
      else if (r < 0.52 && tour > 2) {
        const c = floor(random() * 4);
        if (chant.filter((x) => x === c).length && chant.some((x) => x !== c)) sens = { k: "sans", c };
      }
    }
    DEUX.forEach((i) => j.montre(i, vit(i) ? vue(i, false, "Écoutez…") : { t: "mur", mot: "Vous n’avez plus de voix…" }));
    if (tour % 3 === 0) e.dit("chorale_ecoute", "fier"), await e.silence();
    await j.attendre(0.5);
    dure = max(0.36, 0.68 - tour * 0.045);
    for (const c of chant) joue(c), chantee++, await j.attendre(dure);
    await j.attendre(0.35);
    // From time to time they change places: a colour is not a place.
    if (tour > 2 && random() < 0.55) {
      (d_ou = ordre), (ordre = shuffle(ordre)), (bouge = j.temps);
      j.sono.jouer("glisse"), e.crie("Ils bougent !", "#fff1d6");
      await j.attendre(1);
    }
    but = attendu(chant, sens);
    panneau = j.temps;
    j.sono.jouer(sens.k === "endroit" ? "bon" : "retour");
    // --- One gives it back ---------------------------------------------------------------------------
    const s = 3.5 + but.length * 1.15, ordre0 = sens.k === "endroit" ? "À vous !" : sens.k === "envers" ? "À l’envers !" : `Sans le ${NOMS_CHANT[sens.c]} !`;
    DEUX.forEach((i) => vit(i) && j.montre(i, vue(i, true, ordre0, s)));
    const met = (p: Place, c: number) => {
      if (etat[p] || !vit(p)) return;
      donne[p].push(c);
      const bon = but[donne[p].length - 1] === c;
      if (p < 2) j.sono.jouer("pop", { vol: 0.3, ...son(p as Qui) });
      if (!bon) (etat[p] = "non"), (vire = j.temps), j.sono.jouer("couac", { vol: 0.8 }), p < 2 && (j.signe(p as Qui, "non"), (j.joie[p as Qui] = -1));
      else if (donne[p].length === but.length) (etat[p] = "ok"), j.sono.jouer("clochette", { vol: 0.8 }), p < 2 && (j.signe(p as Qui, "oui"), (j.joie[p as Qui] = 1));
      if (p < 2 && etat[p]) j.change(p as Qui, vue(p as Qui, true, bon ? "Juste !" : "Couac !"));
    };
    j.ecoute = (i, r) => r.r === "note" && r.i >= 0 && r.i < 4 && met(i, r.i);
    // Marcel has a small head: beyond six, he hums.
    const rate = vit(2) && random() < clamp((n - 4) * 0.075 + (sens.k === "endroit" ? 0.03 : 0.11)) ? floor(random() * but.length) : -1, pas = lerp(0.95, 0.65, random());
    let prochain = j.temps + 1.4;
    j.compte(s);
    const fin = j.temps + s;
    while (j.temps < fin && TOUS.some((p) => vit(p) && !etat[p])) {
      await j.attendre(0.08);
      if (vit(2) && !etat[2] && j.temps > prochain) (prochain = j.temps + pas), met(2, donne[2].length === rate ? (but[rate] + 1 + floor(random() * 3)) % 4 : but[donne[2].length]);
    }
    j.compte(null), (j.ecoute = null);
    TOUS.forEach((p) => vit(p) && !etat[p] && ((etat[p] = "non"), p < 2 && j.signe(p as Qui, "non")));
    // Once more, as it should have been.
    const perdus = TOUS.filter((p) => vit(p) && etat[p] === "non");
    if (perdus.length) {
      await j.attendre(0.7);
      (chantee = 0), (faute = j.temps - 1);
      j.tous({ t: "mur", mot: "C’était…" });
      for (const c of but) joue(c, 0.8), await j.attendre(0.3);
      await j.attendre(0.4);
      perdus.forEach((p) => (vies[p]--, (gains[p] = { mot: "−1", de: j.temps })));
      if (!TOUS.some(vit)) perdus.forEach((p) => (vies[p] = 1)), e.crie("On rechante !"), j.sono.jouer("revele"), await j.attendre(1.2);
      e.dit(perdus.includes(2) ? "chorale_moi" : perdus.length > 1 ? "chorale_tous" : "chorale_faux", "choc");
      await j.attendre(0.8), await e.silence();
      const du = prix(), l = perdus.filter((p) => p < 2) as Qui[];
      if (perdus.includes(2) && !nuage) await maison.marcel(du);
      for (const i of l) await maison.sert(i, du, !vit(i));
    } else j.sono.jouer("applaudit", { vol: 0.5 }), e.crie("Bravo !", "#7be0a6"), tour % 2 === 1 && e.dit("chorale_juste"), await j.attendre(1.3), await e.silence();
    if (TOUS.filter(vit).length < 2) break;
    n = min(14, n + 1);
  }
  await e.silence();
  await e.ferme();
  return TOUS.find(vit) ?? 2;
}
