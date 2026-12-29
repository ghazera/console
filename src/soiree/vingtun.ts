// Twenty-one, with a rule that makes friends: the card one does not want goes to the neighbour.
import type { Place } from "./cartouches";
import { carteJeu } from "./crocodile";
import { donne, enVie, finie, joue, pense21, somme, verdict, vingt, voisin } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, claque, rayons } from "./joute";
import { son } from "./outils";
import { abs, box, clamp, cos, lerp, max, min, PI, random, sin, smooth, write, type G } from "./pinceau";
import { ruban, TETE_X, TETE_Y, type Etat, type Salle } from "./salle";
import type { Maison } from "./tromblon";

const TEINTES = ["#2ec4a6", "#2ec4a6", "#39a9db", "#39a9db", "#7a6ff0", "#7a6ff0", "#c25fd0", "#ff5d8f", "#ff5d8f", "#ff7a2a", "#e2343f"];
/** One to eleven. `face`: 0 its back, 1 its front. */
export function carte21(g: G, n: number, x: number, y: number, h: number, a: number, face: number) {
  if (face <= 0.5) return carteJeu(g, "slip", x, y, h, a, face, 0);
  const k = abs(cos(face * PI)), c = TEINTES[n - 1] ?? "#2b1230";
  g.save();
  g.translate(x, y), g.rotate(a), g.scale(max(0.03, k) * (h / 100), h / 100);
  g.fillStyle = "rgba(0,0,0,.35)", box(g, -33, -46, 70, 100, 9), g.fill();
  g.fillStyle = "#2b1230", box(g, -37, -52, 74, 104, 10), g.fill();
  g.fillStyle = "#fff8ea", box(g, -34, -49, 68, 98, 8), g.fill();
  g.strokeStyle = c, (g.lineWidth = 3), box(g, -28, -43, 56, 86, 6), g.stroke();
  write(g, `${n}`, 0, 3, { size: n > 9 ? 46 : 56, color: c });
  write(g, `${n}`, -19, -33, { size: 14, color: c }), write(g, `${n}`, 19, 35, { size: 14, color: c });
  g.restore();
}
const OU = [[300, 742], [1300, 742], [800, 664]] as const, PIOCHE = [800, 786] as const;
export async function vingtun(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const V = maison.court ? 1 : 2, t = vingt(V, premier), dt = battement(j);
  let donnee = -9, vol: { p: Place; de: number; x: number; y: number } | null = null, bulle: { p: Place; mot: string; de: number; fort: boolean } | null = null, mots = "", motDe = -9, couleur = "#ffe36b", vu = [-9, -9, -9], ouvert = [false, false, false], marque: Place[] = [], arret = true;
  const crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), dit = (p: Place, mot: string, fort = false) => (bulle = { p, mot, de: j.temps, fort });
  const place = (p: Place, i: number, n: number) => {
    const [x, y] = OU[p], h = p === 2 ? 92 : 124, q = i - (n - 1) / 2;
    return { x: x + q * h * min(0.8, 3 / max(3, n)), y: y + q * q * 2, h, a: q * 0.05 };
  };
  j.tableau((g, u) => {
    const now = j.temps, T = j.scene.t, e: Etat = { vies: t.vies, max: V, tour: arret ? -1 : t.tour, main: [null, null, null] };
    dt();
    salle.joueurs(g, e, u), salle.table(g), salle.poches(g, e);
    for (let i = 0; i < min(6, t.pioche.length); i++) carteJeu(g, "slip", PIOCHE[0] + i * 1.5, PIOCHE[1] - i * 3, 104, 0.04, 0, 0);
    ([2, 0, 1] as Place[]).forEach((p) => {
      const l = t.mains[p], n = l.length, dernier = vol?.p === p ? n - 1 : -1;
      if (!t.vies[p] || !n) return;
      const mal = marque.includes(p);
      l.forEach((c, i) => {
        const o = place(p, i, n), v = i === dernier ? smooth((now - vol!.de) * 2.6) : smooth((now - donnee) * 2.4 - i * 0.5 - (p === 2 ? 0.25 : p * 0.5)), [x0, y0] = i === dernier ? [vol!.x, vol!.y] : PIOCHE;
        if (v <= 0) return;
        const face = i ? (i === dernier && vol!.y > 780 ? clamp(v * 1.6 - 0.4) : i === dernier ? 1 : clamp(v * 2 - 1)) : smooth((now - vu[p]) * 3);
        carte21(g, c, lerp(x0, o.x, v) + (mal ? 3 * sin(T * 40 + i) : 0), lerp(y0, o.y, v) - 90 * sin(v * PI), o.h, o.a + (1 - v) * 4, face);
      });
      // What one may count: everything but the hidden one.
      const v = now - donnee - 1.6;
      if (v < 0) return;
      const s = ouvert[p] ? somme(l) : somme(l.slice(1)), x = OU[p][0] + (p === 2 ? -226 : 0), y = p === 2 ? 672 : 842, trop = s > 21, pile = ouvert[p] && s === 21;
      g.fillStyle = mal ? "#ff3f63" : pile ? "#ffd23f" : "rgba(20,8,24,.8)", box(g, x - 66, y - 27, 132, 54, 27), g.fill();
      write(g, ouvert[p] ? `${s}` : `${s} + ?`, x, y + 1, { size: ouvert[p] ? 42 : 32, color: mal ? "#fff6e2" : pile ? "#1d0a22" : trop ? "#ff85a6" : "#ffe9a8" });
      if (t.stop[p] && !arret) write(g, "reste", x + (p === 2 ? 0 : 106), y + (p === 2 ? 40 : 1), { size: 24, color: "rgba(255,241,214,.75)" });
    });
    salle.ombre(g);
    if (mots && now - motDe < 1.4) rayons(g, 800, 300, 420, T, couleur, 0.2 * (1 - (now - motDe) / 1.4));
    if (bulle && now - bulle.de < 2.2) {
      const { p, mot, de, fort } = bulle;
      ruban(g, mot, p === 2 ? 1070 : TETE_X[p] + (p ? -236 : 236), (p === 2 ? 226 : TETE_Y[p] - 104) + 5 * sin(T * 4), now - de, fort ? 60 : 46, fort ? "#ff3f63" : "#fff6e2", fort ? "#fff6e2" : "#1d0a22");
    }
    salle.verre(g, u);
    claque(g, mots, 800, 300, now - motDe, 140, couleur);
  });
  j.seuls = true;
  // --- The telephones --------------------------------------------------------------------------------
  let action: "carte" | "reste" | "refile" | null = null;
  const vue = (i: Qui) => {
    const v = voisin(t, i), moi = !arret && t.tour === i && t.vies[i] > 0;
    return { t: "vingt" as const, tour: moi, qui: t.tour === 2 ? "Marcel" : salle.nom(t.tour), main: [...t.mains[i]], refile: !t.refile[i] && t.mains[i].length > 2 && v !== null ? salle.nom(v) : "", vies: t.vies[i], stop: t.stop[i] };
  };
  const envoie = (neuf = false) => DEUX.forEach((i) => (neuf ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "vingt", t, arret });
  j.ecoute = (i, r) => {
    if (r.r === "vingt" && !arret && t.tour === i && t.vies[i] && !action && (r.a === "carte" || r.a === "reste" || r.a === "refile")) action = r.a;
  };
  while (enVie(t).length > 1) {
    donne(t), (donnee = j.temps), (vol = null), (bulle = null), (vu = [1e9, 1e9, 1e9]), (ouvert = [false, false, false]), (marque = []), (arret = true);
    for (let i = 0; i < enVie(t).length * 2; i++) j.sono.jouer("carte", { apres: i * 0.17, vol: 0.55 });
    envoie(true);
    await j.attendre(1.5);
    (arret = false), (action = null);
    envoie();
    while (!finie(t)) {
      const p = t.tour;
      if (p === 2) {
        await j.attendre(1.3);
        action = pense21(t, j.niveau);
        if (action !== "refile" && random() < 0.4) await j.dire(`vu_moi.${action === "carte" ? 0 : 1}`, "doute");
      } else {
        j.compte(35);
        await j.jusqua(() => !!action, 35);
        j.compte(null);
      }
      // Asleep: it is wiser to stay.
      const v = voisin(t, p), de = place(p, t.mains[p].length - 1, t.mains[p].length), fait = joue(t, p, action ?? "reste") ?? joue(t, p, "reste")!;
      action = null;
      if (fait.a === "carte") (vol = { p, de: j.temps, x: PIOCHE[0], y: PIOCHE[1] }), dit(p, "Carte !"), j.sono.jouer("carte", p < 2 ? son(p as Qui) : {});
      else if (fait.a === "reste") dit(p, "Je reste"), j.sono.jouer("tape", { vol: 0.6 });
      else {
        (vol = { p: v!, de: j.temps, x: de.x, y: de.y }), dit(p, "Cadeau !", true), j.sono.jouer("glisse"), j.sono.jouer("coule", { vol: 0.4 });
        salle.secoue(1);
        if (p < 2) j.joie[p as Qui] = 1;
        if (v! < 2) (j.joie[v as Qui] = -0.8), j.signe(v as Qui, "non");
      }
      envoie();
      if (fait.a === "refile") await j.dire(j.une("vu_refile"), "joie", "rit");
      else await j.attendre(0.8);
    }
    // --- Cards on the table ---------------------------------------------------------------------------------
    arret = true;
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: "On retourne…" }));
    j.sono.jouer("roule", { vol: 0.6 });
    await j.attendre(0.8);
    for (const p of enVie(t)) {
      vu[p] = j.temps;
      j.sono.jouer("carte", { rate: 0.8 });
      await j.attendre(0.45);
      ouvert[p] = true;
      const s = somme(t.mains[p]);
      j.sono.jouer(s > 21 ? "casse" : s === 21 ? "jackpot" : "pose", { vol: 0.7 });
      if (s > 21) dit(p, "Trop !", true), salle.secoue(1);
      if (p < 2) j.joie[p as Qui] = s > 21 ? -0.8 : s > 17 ? 0.8 : 0;
      await j.attendre(0.75);
    }
    const { perdants, gagnants } = verdict(t), pile = gagnants.some((p) => somme(t.mains[p]) === 21), n = pile ? 4 : 2;
    marque = perdants;
    if (!perdants.length) {
      crie("Égalité !");
      await j.dire(j.une("vu_egal"), "doute");
      continue;
    }
    if (pile) crie(j.mode === "nuage" ? "21 pile !" : "21 pile ! ×2"), j.scene.fete(800, 260, 70), await j.dire(j.une("vu_pile"), "choc", "applaudit");
    const saute = perdants.some((p) => somme(t.mains[p]) > 21);
    for (const p of perdants) {
      t.vies[p]--;
      j.sono.jouer("claque", { vol: 0.7 });
      if (p < 2) (j.joie[p as Qui] = -1), j.signe(p as Qui, "non");
    }
    if (!pile) crie(saute ? "Trop loin !" : "Trop court !", "#ff5d8f");
    await j.dire(j.une(saute ? "vu_saute" : "vu_perd"), perdants.includes(2) ? "choc" : "joie", perdants.includes(2) ? "secoue" : "rit");
    for (const p of perdants) await (p === 2 ? maison.marcel(n) : maison.sert(p as Qui, n, !t.vies[p]));
    for (const p of perdants) if (p < 2 && !t.vies[p] && enVie(t).length > 1) await j.dire("fantome_table.0", "tendre", "salue");
    t.tour = perdants[0];
    j.joie = [t.vies[0] ? 0.3 : -1, t.vies[1] ? 0.3 : -1];
    j.marcel.humeur = "calme";
  }
  j.ecoute = null;
  return enVie(t)[0];
}
