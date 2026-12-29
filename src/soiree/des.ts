// Four, two, one: a cup, three dice, and whoever throws worst drinks.
import type { Place } from "./cartouches";
import { enVie, ORDRE_TABLE, pense421, roule, vaut } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, claque, rayons } from "./joute";
import { son } from "./outils";
import { abs, back, box, clamp, disc, floor, lerp, max, min, PI, random, sin, smooth, write, type G } from "./pinceau";
import { ruban, TETE_X, type Etat, type Salle } from "./salle";
import type { Maison } from "./tromblon";

const POINTS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
/** One die: a face, what one sees of its side, and its pips. No face: it has not been thrown. */
export function de(g: G, n: number, x: number, y: number, s: number, a = 0, garde = false) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(0,0,0,.34)", disc(g, 3, s * 0.6, s * 0.58, s * 0.16), g.fill();
  g.rotate(a);
  if (garde) g.fillStyle = "#ffd23f", box(g, -s * 0.6, -s * 0.6, s * 1.2, s * 1.32, s * 0.3), g.fill();
  g.fillStyle = "#c9a77f", box(g, -s / 2, -s / 2 + s * 0.13, s, s, s * 0.22), g.fill();
  g.fillStyle = n ? "#fff8ea" : "#e6d6bd", box(g, -s / 2, -s / 2, s, s, s * 0.22), g.fill();
  g.fillStyle = "rgba(255,255,255,.75)", box(g, -s * 0.38, -s * 0.43, s * 0.76, s * 0.09, s * 0.04), g.fill();
  if (!n) write(g, "?", 0, 2, { size: s * 0.62, color: "#b08e66" });
  for (const [px, py] of POINTS[n] ?? []) g.fillStyle = n === 1 ? "#e2343f" : "#2b1230", disc(g, px * s * 0.26, py * s * 0.26, s * (n === 1 ? 0.17 : 0.095)), g.fill();
  g.restore();
}
const poly = (g: G, c: string, ...p: number[]) => {
  g.fillStyle = c, g.beginPath(), g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
};
/** Old leather, and it has heard everything. */
export function cornet(g: G, x: number, y: number, h: number, a: number) {
  g.save();
  g.translate(x, y), g.rotate(a), g.scale(h / 100, h / 100);
  poly(g, "#4a2415", -44, -50, 44, -50, 34, 52, -34, 52);
  poly(g, "#8a4a2a", -38, -46, 38, -46, 29, 48, -29, 48);
  poly(g, "#a9623a", -38, -46, -14, -46, -12, 48, -29, 48);
  g.fillStyle = "#2a1109", disc(g, 0, -48, 42, 11), g.fill();
  g.strokeStyle = "#e0a86a", (g.lineWidth = 2.6), g.setLineDash([6, 5]), g.beginPath(), g.moveTo(-35, -24), g.lineTo(35, -24), g.moveTo(-31, 34), g.lineTo(31, 34), g.stroke(), g.setLineDash([]);
  g.restore();
}
/** Where the good ones are laid down once it is over. */
const RANGE = [[262, 736], [1338, 736], [560, 694]] as const, S = 104, MILIEU = [800, 786] as const;
export async function des(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const V = maison.court ? 1 : 2, vies = [V, V, V], t = { vies }, dt = battement(j), fini: (number[] | null)[] = [null, null, null], range = [0, 0, 0], secoue = { p: -1 as Place | -1, de: -9 };
  let tour: Place = premier, d = [0, 0, 0], garde = [false, false, false], reste = 3, lance = -9, jete = [false, false, false], numero = 0, mots = "", motDe = -9, couleur = "#ffe36b", bulle = "", bulleDe = -9, pire: Place[] = [];
  /** Where each one ends up; what shows on it while it tumbles. */
  const la = [[-150, 0], [0, 8], [150, -4]], angle = [0, 0, 0];
  const crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), souffle = (m: string) => ((bulle = m), (bulleDe = j.temps));
  const etat = (): Etat => ({ vies, max: V, tour, main: [null, null, null] });
  let en = false;
  j.tableau((g, u) => {
    const now = j.temps, T = j.scene.t, e = etat();
    dt();
    salle.joueurs(g, e, u), salle.table(g), salle.poches(g, e);
    // What each of them has made, in front of them.
    ([2, 0, 1] as Place[]).forEach((p) => {
      const f = fini[p];
      if (!f || !vies[p]) return;
      const v = smooth((now - range[p]) * 2.4), [x, y] = RANGE[p], s = lerp(S, p === 2 ? 50 : 66, v), mal = pire.includes(p);
      f.forEach((n, i) => de(g, n, lerp(MILIEU[0] + la[i][0], x + (i - 1) * s * 1.14, v) + (mal ? 3 * sin(T * 40 + i) : 0), lerp(MILIEU[1] + la[i][1], y, v) - 70 * sin(v * PI), s, lerp(angle[i], 0.05 * (i - 1), v)));
      if (v >= 1) ruban(g, vaut(f).nom, x, p === 2 ? y - 58 : y + 74, now - range[p] - 0.4, p === 2 ? 30 : 36, mal ? "#ff3f63" : "#fff6e2", mal ? "#fff6e2" : "#1d0a22");
    });
    if (en) {
      const v = now - lance, [ox, oy] = tour === 2 ? [800, 610] : [TETE_X[tour], 660];
      if (secoue.p === tour) {
        const w = now - secoue.de, k = clamp(w * 6), out = clamp((w - 0.62) * 5);
        cornet(g, lerp(ox, MILIEU[0], 0.42) + 22 * sin(w * 46) * (1 - out), lerp(oy, MILIEU[1], 0.42) - 60 + 10 * sin(w * 61) * (1 - out), 150 * back(k), 0.25 * sin(w * 38) * (1 - out) + out * (tour === 1 ? -2 : 2));
      }
      d.forEach((n, i) => {
        const neuf = jete[i], w = neuf ? clamp((v - i * 0.05) / 0.95) : 1, x1 = MILIEU[0] + la[i][0], y1 = MILIEU[1] + la[i][1];
        if (secoue.p === tour && neuf) return;
        // Three bounces, each one lower.
        const saut = w < 1 ? abs(sin(w * PI * 3)) * (1 - w) * 210 : 0, face = w < 0.8 ? 1 + (floor(now * 15 + i * 2.3) % 6) : n;
        de(g, face, lerp(lerp(ox, MILIEU[0], 0.42), x1, smooth(min(1, w * 1.25))), lerp(oy, y1, smooth(min(1, w * 1.25))) - saut, S * (n ? 1 : 0.86), angle[i] + (i % 2 ? -1 : 1) * (1 - w) ** 1.6 * 11, garde[i] && w >= 1);
      });
      if (reste < 3 && now - lance > 1.05 && secoue.p !== tour) {
        const q = vaut(d);
        write(g, q.nom, 800, 672, { size: 52 * back((now - lance - 1.05) * 4), color: q.n >= 680 ? "#ffe36b" : q.n ? "#fff1d6" : "#ff85a6", shade: "rgba(0,0,0,.7)" });
      }
      for (let i = 0; i < 3; i++) g.fillStyle = i < reste ? "#ffd23f" : "rgba(255,255,255,.18)", disc(g, 776 + i * 24, 874, 8), g.fill();
    }
    salle.ombre(g);
    if (mots && now - motDe < 1.4) rayons(g, 800, 300, 420, T, couleur, 0.2 * (1 - (now - motDe) / 1.4));
    if (bulle && now - bulleDe < 2.4) ruban(g, bulle, 800, 560, now - bulleDe, 44);
    salle.verre(g, u);
    claque(g, mots, 800, 300, now - motDe, 140, couleur);
  });
  j.seuls = true;
  // --- The telephones ---------------------------------------------------------------------------------
  let action: { a: "lance" | "stop"; g: boolean[] } | null = null;
  const bat = () => fini.reduce((m, f) => max(m, f ? vaut(f).n : -1), -1), meilleur = () => fini.reduce<number[] | null>((m, f) => (f && (!m || vaut(f).n > vaut(m).n) ? f : m), null);
  const vue = (i: Qui) => {
    const moi = tour === i && en, b = meilleur();
    return { t: "des" as const, tour: moi, qui: tour === 2 ? "Marcel" : salle.nom(tour), des: moi ? [...d] : [...(fini[i] ?? [0, 0, 0])], garde: moi ? [...garde] : [false, false, false], reste: moi ? reste : 0, roule: numero, vies: vies[i], bat: b ? vaut(b).nom : "" };
  };
  const envoie = (neuf = false) => DEUX.forEach((i) => (neuf ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "des", vies, tour, reste, en, d });
  j.ecoute = (i, r) => {
    if (r.r === "des" && en && tour === i && !action && (r.a === "lance" ? reste > 0 : reste < 3) && Array.isArray(r.g)) action = { a: r.a === "lance" ? "lance" : "stop", g: [0, 1, 2].map((k) => !!r.g[k] && d[k] > 0) };
  };
  const jette = async () => {
    (jete = garde.map((k) => !k)), (secoue.p = tour), (secoue.de = j.temps);
    const s = tour < 2 ? son(tour as Qui) : {};
    j.sono.jouer("secoue", { vol: 0.8, ...s });
    for (let k = 0; k < 5; k++) j.sono.jouer("tic", { apres: k * 0.11, vol: 0.5, rate: 0.7 + 0.1 * random() });
    await j.attendre(0.74);
    (d = roule(d, garde)), reste--, numero++, (secoue.p = -1), (lance = j.temps);
    for (let k = 0; k < 3; k++) if (jete[k]) (angle[k] = 0.5 * (random() - 0.5)), (la[k][1] = -14 + 30 * random());
    for (let k = 0; k < 6; k++) j.sono.jouer("bond", { apres: 0.12 + k * 0.13, vol: 0.55 - k * 0.07, rate: 1.7 + 0.3 * random() });
    await j.attendre(1.1);
    const v = vaut(d);
    if (v.n >= 680) j.sono.jouer("bon", { vol: 0.7 }), j.scene.eclat(800, 760, "#ffe36b", 18, 420);
  };
  while (enVie(t).length > 1) {
    const vifs = enVie(t), de0 = ORDRE_TABLE.indexOf(vies[tour] ? tour : vifs[0]), ordre = [0, 1, 2].map((k) => ORDRE_TABLE[(de0 + k) % 3]).filter((p) => vies[p] > 0);
    fini.fill(null), (pire = []);
    for (const p of ordre) {
      (tour = p), (d = [0, 0, 0]), (garde = [false, false, false]), (jete = [false, false, false]), (reste = 3), (en = true), (action = null), (lance = -9);
      envoie(true);
      if (p === 2) {
        await j.dire(j.une("de_moi"), "fier", "montre");
        for (;;) {
          await jette();
          const idee = pense421(d, reste, bat());
          if (idee.stop) break;
          garde = idee.garde;
          j.sono.jouer("pose", { vol: 0.5 });
          await j.attendre(0.8);
        }
      } else {
        j.joie[p as Qui] = 0.5;
        while (reste) {
          action = null;
          j.compte(40);
          await j.jusqua(() => !!action, 40);
          j.compte(null);
          const a = action as { a: "lance" | "stop"; g: boolean[] } | null;
          // Asleep: the cup falls over by itself, once.
          if (a?.a === "stop" || (!a && reste < 3)) break;
          garde = a && !a.g.every(Boolean) ? a.g : [false, false, false];
          await jette();
          // What was kept stays kept, unless one lets it go.
          if (!reste) garde = [false, false, false];
          envoie();
        }
      }
      fini[p] = [...d].sort((a, b) => b - a), (range[p] = j.temps), (en = false);
      envoie();
      const v = vaut(d);
      if (p < 2) j.joie[p as Qui] = v.n >= 680 ? 1 : v.n < 420 ? -0.6 : 0.2;
      if (v.n === 1000) crie("421 !"), j.scene.fete(800, 260, 80), j.sono.jouer("jackpot", { vol: 0.8 }), await j.dire(j.une("de_421"), "choc", "applaudit");
      else if (v.n === 0) crie("Nénette !", "#ff85a6"), j.sono.jouer("perdu", { vol: 0.6 }), await j.dire(j.une("de_nenette"), p === 2 ? "choc" : "joie", "rit");
      else if (p < 2 && (v.n >= 680 || (v.n < 440 && random() < 0.6))) await j.dire(j.une(v.n >= 680 ? "de_beau" : "de_nul"), v.n >= 680 ? "choc" : "joie");
      else await j.attendre(0.9);
    }
    // --- The worst of them -----------------------------------------------------------------------------
    const n = ordre.map((p) => vaut(fini[p]!).n), bas = min(...n), haut = max(...n);
    if (bas === haut) {
      souffle("Égalité…");
      await j.dire(j.une("vu_egal"), "doute");
      tour = ordre[1] ?? ordre[0];
      continue;
    }
    const paie = vaut(fini[ordre[n.indexOf(haut)]]!).paie;
    pire = ordre.filter((_, k) => n[k] === bas);
    j.sono.jouer("revele");
    await j.attendre(0.7);
    salle.secoue(1);
    for (const p of pire) {
      vies[p]--;
      j.sono.jouer("coeur"), j.sono.jouer("claque", { vol: 0.6 });
      if (p < 2) (j.joie[p as Qui] = -1), j.signe(p as Qui, "non");
    }
    if (pire.length > 1) souffle(pire.map((p) => salle.nom(p)).join(" et "));
    crie(j.mode === "nuage" ? "Aïe !" : `Paie ×${paie}`, "#ff5d8f");
    await j.dire(j.une("de_perd"), pire.includes(2) ? "choc" : "joie", pire.includes(2) ? "secoue" : "rit");
    for (const p of pire) await (p === 2 ? maison.marcel(paie) : maison.sert(p as Qui, paie, !vies[p]));
    for (const p of pire) if (p < 2 && !vies[p] && enVie(t).length > 1) await j.dire("fantome_table.0", "tendre", "salue");
    tour = pire[0];
    j.joie = [vies[0] ? 0.3 : -1, vies[1] ? 0.3 : -1];
    j.marcel.humeur = "calme";
  }
  j.ecoute = null;
  return enVie(t)[0];
}
