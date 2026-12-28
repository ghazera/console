// A round under the orders of Colonel Toncar: fourteen of them, shouted, and three lives.
import { abs, back, box, clamp, disc, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write } from "./pinceau";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CX, son, vies } from "./outils";
import { chanvre } from "./pictos";
import { tete } from "./tetes";
import { KAKI, PAPIER } from "./toncar";
import type { Consigne } from "./vues";

const DITS: Record<Consigne, string> = { secoue: "Secouez !", statue: "Plus un geste !", retourne: "Face contre terre !", debout: "Garde à vous !", coups: "", rien: "Ne touchez à rien !", feuille: "Trouvez la feuille !", roule: "Roulez !", tourne: "Faites tourner !", boulettes: "Boulettes !", chips: "Des chips !" };
const COUPS = [[2, "Deux coups !"], [3, "Trois coups !"], [5, "Cinq coups !"]] as const;
/** Extra seconds, for what takes a moment. */
const PLUS: Partial<Record<Consigne, number>> = { tourne: 1.6, retourne: 0.8, debout: 0.5, boulettes: 0.6, chips: 0.6, roule: 0.4 };
interface Mission {
  k: Consigne;
  n: number;
  dit: string;
  voix: string;
}
const mission = (k: Consigne): Mission => {
  if (k !== "coups") return { k, n: 0, dit: DITS[k], voix: `col_${k}.0` };
  const i = floor(random() * 3);
  return { k, n: COUPS[i][0], dit: COUPS[i][1], voix: `col_coups.${i}` };
};
export async function colonel(j: Jeu) {
  const N = 14, { scene } = j, col = scene.colonel, facile: Consigne[] = ["secoue", "coups", "feuille", "rien"], reste: Consigne[] = [];
  let left = 3, n = 0, ordres: [Mission, Mission] | null = null, etat: (boolean | null)[] = [null, null], de = -9, T0 = 5, passes = 0, chez: Qui = 0, vol = -9, bons = 0, note: number[] = [0, 0];
  const BUT_PASSES = 5;
  scene.place = { x: 226, y: 812, k: 0.8 };
  j.marcel.humeur = "doute";
  Object.assign(scene.ici, { x: 1000, to: 1000, y: 836, k: 0.94 });
  col.brule = 0;
  col.pose = "hanches";
  // His flag, behind him.
  scene.derriere = (g, t) => {
    g.save();
    g.translate(CX, 470);
    g.fillStyle = "rgba(0,0,0,.35)";
    box(g, -520, -396, 1052, 716, 34), g.fill();
    g.fillStyle = "#d4782a";
    box(g, -526, -406, 1052, 716, 34), g.fill();
    g.save();
    box(g, -526, -406, 1052, 716, 34), g.clip();
    g.rotate(t * 0.05);
    for (let i = 0; i < 14; i++) (g.fillStyle = i % 2 ? "rgba(255,226,140,.34)" : "rgba(150,40,10,.16)"), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 820, (i / 14) * TAU, ((i + 1) / 14) * TAU), g.fill();
    g.restore();
    chanvre(g, 0, 70, 350, 0.03 * sin(t), "#8f2f1c", "rgba(255,200,120,.16)");
    g.restore();
  };
  j.tableau((g, u) => {
    const T = j.temps;
    vies(g, j, left, 3, 610, 744);
    write(g, `${min(N, n + 1)} / ${N}`, 1452, 744, { size: 44, color: "#ffe9a8", shade: "rgba(0,0,0,.4)" });
    if (!ordres) return;
    const seul = ordres[0].k === ordres[1].k, k = back((T - de) * 4.2), r = clamp(j.reste / T0), hot = r < 0.34;
    const bandeau = (x: number, w: number, dit: string) => {
      g.save();
      g.translate(x, 150);
      g.rotate(-0.02 + (hot ? 0.008 * sin(u * 55) : 0));
      g.scale(k, k);
      g.fillStyle = "rgba(0,0,0,.4)";
      box(g, -w / 2 + 6, -54, w, 124, 22), g.fill();
      g.fillStyle = "#fff6e2";
      box(g, -w / 2, -64, w, 124, 22), g.fill();
      write(g, dit, 0, -6, { size: 88, w: w - 50, rows: 1, color: "#8e1c2f" });
      g.fillStyle = "rgba(43,18,48,.16)";
      box(g, -w / 2 + 24, 40, w - 48, 9, 4.5), g.fill();
      g.fillStyle = hot ? "#ff3355" : KAKI;
      if (r > 0.02) box(g, -w / 2 + 24, 40, (w - 48) * r, 9, 4.5), g.fill();
      g.restore();
    };
    if (seul) bandeau(CX, 760, ordres[0].dit);
    else DEUX.forEach((i) => bandeau(CX + (i ? 256 : -256), 478, ordres![i].dit));
    DEUX.forEach((i) => {
      const x = CX + (i ? 352 : -352), e = etat[i], y = 486 + (e === null ? 0 : e ? -10 * abs(sin(T * 9)) : 0);
      g.fillStyle = e === null ? "rgba(0,0,0,.32)" : e ? "#7be0a6" : "#ff3355";
      disc(g, x, y, 102), g.fill();
      tete(g, j.nom(i), x, y, 88, { t: j.scene.t, joie: e === null ? 0.1 : e ? 1 : -1 });
      if (e !== null) write(g, e ? "✓" : "✗", x + (i ? 78 : -78), y - 78, { size: 92, color: e ? "#7be0a6" : "#ff3355", shade: "rgba(0,0,0,.6)", family: "sans-serif", weight: 900 });
      else if (ordres![i].k === "tourne") write(g, `${passes} / ${BUT_PASSES}`, x, y + 142, { size: 44, color: "#ffe9a8", shade: "rgba(0,0,0,.5)" });
    });
    // It goes round: that is the whole point of it.
    if (ordres[0].k === "tourne" && etat[0] === null) {
      const v = smooth((T - vol) / 0.32), x = lerp(chez ? -1 : 1, chez ? 1 : -1, v);
      g.save();
      g.translate(CX + x * 300, 560 - sin(v * PI) * 170);
      g.rotate(-0.5 + v * TAU);
      g.fillStyle = "#d9a45b", box(g, -62, -8, 34, 16, 4), g.fill();
      g.fillStyle = PAPIER, g.beginPath(), g.moveTo(-30, -8), g.lineTo(54, -13), g.lineTo(54, 13), g.lineTo(-30, 8), g.fill();
      g.fillStyle = "#ff6a2b", disc(g, 56, 0, 9, 13), g.fill();
      g.fillStyle = "#ffd23f", disc(g, 58, 0, 5, 7), g.fill();
      g.restore();
    }
  });
  j.seuls = true;
  const tirage = (chacun: boolean): Consigne => {
    // Passing it on takes two: when only that is left, a new pile.
    const va = (k: Consigne) => k !== ordres?.[0].k && !(chacun && k === "tourne");
    if (!reste.some(va)) reste.push(...shuffle(["secoue", "statue", "retourne", "debout", "coups", "rien", "feuille", "roule", "boulettes", "chips", "tourne"] as Consigne[]));
    return reste.splice(reste.findIndex(va), 1)[0];
  };
  await j.attendre(0.6);
  col.pose = "crie";
  await j.dire(j.une("col_entre"));
  j.sono.jouer("clairon");
  await j.attendre(1.1);
  for (n = 0; n < N && left > 0; n++) {
    if (n === 5 || n === 10) {
      ordres = null;
      col.pose = "crie";
      j.sono.jouer("clairon", { rate: 1.12, vol: 0.8 });
      await j.dire(n === 5 ? "col_vite.0" : "col_vite.1");
    }
    const chacun = n > 6 && random() < 0.45, avant = ordres?.[0].k, a = mission(n < 2 ? facile.filter((k) => k !== avant)[floor(random() * 3)] : tirage(chacun));
    let b = a;
    if (chacun) do b = mission(tirage(true)); while (b.k === a.k);
    ordres = [a, b];
    etat = [null, null];
    note = [j.temps, j.temps];
    passes = 0;
    chez = pick(DEUX);
    vol = -9;
    de = j.temps;
    T0 = lerp(6.4, 3.9, n / (N - 1)) + max(PLUS[a.k] ?? 0, PLUS[b.k] ?? 0) + (chacun ? 0.7 : 0);
    col.pose = pick(["pointe", "crie"] as const);
    j.joie = [0.2, 0.2];
    j.sono.jouer("sifflet", { vol: 0.35, rate: 1 + n * 0.02 });
    j.tous((i) => ({ t: "ordre", k: ordres![i].k, n: ordres![i].n, s: T0, moi: chez === i }));
    j.ecoute = (i, r) => {
      if (r.r !== "ordre" || etat[i] !== null) return;
      if (ordres![i].k === "tourne" && r.ok) {
        if (chez !== i || j.temps - vol < 0.3) return;
        chez = i ? 0 : 1;
        vol = j.temps;
        passes++;
        j.sono.jouer("glisse", { rate: 1.3 + passes * 0.08, vol: 0.7, pan: chez ? 0.4 : -0.4 });
        if (passes < BUT_PASSES) return DEUX.forEach((q) => j.change(q, { moi: chez === q }));
        etat = [true, true];
        return DEUX.forEach((q) => j.signe(q, "oui"));
      }
      etat[i] = r.ok;
      note[i] = j.temps;
      j.joie[i] = r.ok ? 1 : -1;
      j.signe(i, r.ok ? "oui" : "non");
      j.sono.jouer(r.ok ? "pop" : "faux", son(i));
    };
    j.temoin = () => ({ ordres, etat, chez });
    j.compte(T0, true);
    void j.dire(chacun ? "col_chacun.0" : a.voix).catch(() => 0);
    // A telephone also has a clock: it says so when time is up.
    await j.jusqua(() => etat[0] !== null && etat[1] !== null, T0 + 0.7);
    j.compte(null);
    j.ecoute = null;
    const ok = etat[0] === true && etat[1] === true;
    etat = etat.map((x) => x === true);
    DEUX.forEach((i) => (j.joie[i] = etat[i] ? 1 : -1));
    j.tous({ t: "mur", mot: ok ? "Repos !" : "Aïe" });
    if (ok) {
      bons++;
      col.pose = "salut";
      j.sono.jouer("bon", { vol: 0.7, rate: 1 + n * 0.03 });
      scene.eclat(CX, 330, "#ffe9a8", 14, 320);
      if (n % 4 === 1) await j.dire(j.une("col_oui"));
      else await j.attendre(0.62);
    } else {
      left--;
      col.colere = 1;
      col.brule = (3 - left) / 3;
      col.pose = "crie";
      scene.secousse = 0.4;
      j.sono.jouer("flambe", { vol: 0.6 });
      await j.dire(j.une("col_non"));
      await j.attendre(0.3);
    }
  }
  n = N - 1;
  ordres = null;
  j.temoin = null;
  const ok = left > 0;
  col.pose = ok ? "salut" : "crie";
  if (ok) j.sono.jouer("clairon"), scene.fete(CX, 300, 70);
  j.tous({ t: "mur", mot: ok ? "Décorés !" : "Au canapé !" });
  await j.dire(ok ? "col_gagne.0" : "col_perdu.0");
  await j.attendre(0.4);
  scene.derriere = null;
  col.marche = true;
  col.pose = "repos";
  Object.assign(scene.ici, { to: 1900, vite: 900 });
  scene.place = { x: 300, y: 812, k: 0.98 };
  return { ok, note: (bons / N) * (ok ? 1 : 0.6) };
}
