// Words and time: a forehead, a pair of lips, a boast, and a clock without hands.
import { abs, back, box, clamp, cos, disc, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { gant } from "./accessoires";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP, claque, cote, Joute, rayons, type Issue } from "./joute";
import { ENCHERES, FRONTS, LEVRES, SECONDES } from "./mots-comptoir";
import { autre, CX, enonce, maj, nomDe, pastille, points, regardezLeMur, revele, son, vies } from "./outils";
import { tete } from "./tetes";
import { chiffres, est } from "./versions";
import { DIT } from "./textes";

const INK = "#2b1230", MANCHE = ["#c2265e", "#1c6fa0"];
type Fin = { ok: boolean; note: number };
const sansPoint = (s: string) => s.replace(/\.$/, "");

// --- On the forehead ----------------------------------------------------------------------------------------------
export async function front(j: Jeu): Promise<Fin> {
  const BUT = 8, pile = shuffle([...FRONTS.l, ...(j.epice ? FRONTS.epice : [])]), manieres = shuffle([...DIT.maniere.map((_, i) => `maniere.${i}`), ...(j.epice ? DIT.maniere_epice.map((_, i) => `maniere_epice.${i}`) : [])]);
  let porte: Qui = random() < 0.5 ? 0 : 1, eu = 0, mot = "", dit = "", de = -9, last = { mot: "", ok: false, de: -9 }, ouvert = false, pret = false, no = 0;
  const texte = (id: string) => sansPoint((id.startsWith("maniere_epice") ? DIT.maniere_epice : DIT.maniere)[Number(id.split(".")[1])]);
  j.tableau((g, u) => {
    const t = j.scene.t, now = j.temps;
    DEUX.forEach((i) => {
      const s = cote(i), x = CX + s * 270, y = 560, k = back(u * 2.2 - i * 0.2), moi = porte === i;
      if (k <= 0) return;
      tete(g, j.nom(i), x, y, 142 * k, { t, joie: moi ? j.joie[i] : 0.5 + 0.4 * sin(t * 6) * (ouvert ? 1 : 0), oeil: moi ? 0.5 * sin(t * 1.3) : -s * 0.7 });
      if (moi) {
        // A telephone where nobody but its owner cannot read it.
        const w = back((now - de) * 3 + 0.4), a = now - last.de < 0.5 ? (last.ok ? 1 : -1) * 0.35 * sin(((now - last.de) / 0.5) * PI) : 0.02 * sin(t * 3);
        g.save(), g.translate(x, y - 104), g.rotate(a), g.scale(1, w > 0 ? 1 : 0.01);
        g.fillStyle = "rgba(0,0,0,.35)", box(g, -128, -50, 262, 126, 24), g.fill();
        g.fillStyle = "#12060f", box(g, -132, -60, 264, 124, 24), g.fill();
        g.fillStyle = CAMP[i], box(g, -121, -49, 242, 102, 16), g.fill();
        write(g, ouvert ? "? ? ?" : pret ? "Prêt" : "Ici !", 0, 4, { size: 58, color: INK });
        g.restore();
        gant(g, x + s * 150, y - 40, 0.9, s > 0 ? PI + 0.5 : -0.5, 0.9, MANCHE[i], 150);
      } else if (ouvert) {
        // The other one has a lot to say.
        for (let q = 0; q < 3; q++) {
          const f = (t * 1.1 + q / 3) % 1;
          g.globalAlpha = 1 - f, (g.strokeStyle = CAMP[i]), (g.lineWidth = 12), (g.lineCap = "round"), g.beginPath(), g.arc(x - s * 110, y + 36, 40 + f * 74, s > 0 ? PI - 0.6 : -0.6, s > 0 ? PI + 0.6 : 0.6), g.stroke();
        }
        g.globalAlpha = 1;
      }
    });
    if (dit) {
      const v = back((now - de) * 2.6);
      carte(g, CX, 238, 860, 150, 1, j.tons.vif, () => write(g, dit, 0, 2, { size: 58 * v, w: 800, rows: 2, color: "#fff6e2" }), 0.01 * sin(t * 2));
    } else if (!ouvert) enonce(g, j, `${maj(nomDe(j, porte))} : le téléphone sur le front`, u, 220, 58);
    // What has just gone.
    const c = now - last.de;
    if (last.mot && c < 2.2) (g.globalAlpha = 1 - smooth((c - 1.7) * 2)), pastille(g, last.mot, CX, 408 - 26 * smooth(c), last.ok ? j.tons.frais : "#8a7a90", INK, 44), (g.globalAlpha = 1);
    for (let i = 0; i < BUT; i++) {
      const x = CX + (i - (BUT - 1) / 2) * 62, on = i < eu;
      g.fillStyle = on ? j.tons.or : "rgba(255,255,255,.18)", disc(g, x, 780, on ? 23 : 14), g.fill();
      if (on) write(g, "✓", x, 782, { size: 26, color: INK });
    }
    if (eu > BUT) write(g, `+${eu - BUT}`, CX + 290, 780, { size: 44, color: j.tons.or });
  });
  j.seuls = true;
  j.temoin = () => ({ porte, mot, eu, ouvert, pret });
  const D = 45, donne = (reste: number) => DEUX.forEach((i) => j.montre(i, { t: "front", role: i === porte ? "porte" : "souffle", mot, dit, pret: ouvert, reste }));
  for (let tour = 0; tour < 2; tour++) {
    if (tour) await j.dire("echange_front.0", "joie", "montre");
    [ouvert, pret, mot, dit] = [false, false, "", ""];
    de = j.temps;
    donne(D);
    j.ecoute = (i, r) => {
      if (r.r === "front" && r.a === "pret" && i === porte) pret = true;
    };
    j.compte(25);
    await j.jusqua(() => pret, 25);
    j.compte(null);
    for (const k of [3, 2, 1]) j.sono.jouer("tic", { rate: 1 + (3 - k) * 0.12 }), await j.attendre(0.6);
    j.sono.jouer("gong", { vol: 0.7 });
    [ouvert, mot] = [true, pile.pop()!];
    let vus = 0, fini = false, prochain = 0;
    const fin = j.temps + D, change = () => {
      dit = texte(manieres[no % manieres.length]), (de = j.temps);
      void j.dire(manieres[no++ % manieres.length], "fier", "montre").catch(() => 0);
    };
    j.ecoute = (i, r) => {
      // Either of the two may say so: the one who wears it, or the one who reads it.
      if (r.r !== "front" || r.a === "pret" || fini || j.temps < prochain) return;
      prochain = j.temps + 0.45;
      const ok = r.a === "oui";
      last = { mot, ok, de: j.temps };
      j.sono.jouer(ok ? "bon" : "glisse", { vol: 0.8, ...son(i) });
      if (ok) eu++, j.scene.eclat(CX, 400, j.tons.or, 22, 380), j.signe(porte, "oui");
      j.joie[porte] = ok ? 1 : -0.2;
      mot = pile.pop() ?? pick(FRONTS.l);
      if (++vus % 3 === 0 && fin - j.temps > 8) change();
      donne(max(1, fin - j.temps));
    };
    change();
    donne(D);
    j.compte(D);
    await j.attendre(D);
    fini = true;
    j.compte(null);
    ouvert = false;
    dit = "";
    j.sono.tais();
    j.sono.jouer("gong");
    last = { mot, ok: false, de: j.temps };
    j.tous({ t: "mur", mot: "Stop !" });
    await j.attendre(1.2);
    porte = autre(porte);
  }
  j.ecoute = null;
  const ok = eu >= BUT;
  j.joie = ok ? [1, 1] : [-0.4, -0.4];
  await j.dire(j.une(ok ? "front_oui" : "front_non"), ok ? "choc" : "joie", ok ? "applaudit" : "rit");
  return { ok, note: clamp(eu / 14) };
}

// --- Without a sound -----------------------------------------------------------------------------------------------
/** A mouth, very close. */
const bouche = (g: G, x: number, y: number, s: number, o: number, l: number, color: string) => {
  const w = s * lerp(1, 0.62, l), h = s * (0.1 + 0.5 * o);
  g.fillStyle = "#5e1024", g.beginPath(), g.ellipse(x, y, w * 0.86, h, 0, 0, TAU), g.fill();
  if (o > 0.15) g.save(), g.beginPath(), g.ellipse(x, y, w * 0.86, h, 0, 0, TAU), g.clip(), (g.fillStyle = "#fffaf0"), box(g, x - w * 0.6, y - h - 8, w * 1.2, s * 0.2, 10), g.fill(), (g.fillStyle = "#ff7d95"), disc(g, x, y + h * 0.95, w * 0.5, h * 0.55), g.fill(), g.restore();
  g.strokeStyle = color, (g.lineWidth = s * 0.2), (g.lineJoin = "round"), g.beginPath(), g.moveTo(x - w, y), g.bezierCurveTo(x - w * 0.6, y - h - s * 0.16, x - w * 0.2, y - h - s * 0.24, x, y - h - s * 0.08), g.bezierCurveTo(x + w * 0.2, y - h - s * 0.24, x + w * 0.6, y - h - s * 0.16, x + w, y), g.bezierCurveTo(x + w * 0.5, y + h + s * 0.26, x - w * 0.5, y + h + s * 0.26, x - w, y), g.closePath(), g.stroke();
  g.strokeStyle = "rgba(255,255,255,.4)", (g.lineWidth = s * 0.05), (g.lineCap = "round"), g.beginPath(), g.moveTo(x - w * 0.3, y + h + s * 0.13), g.quadraticCurveTo(x, y + h + s * 0.2, x + w * 0.3, y + h + s * 0.13), g.stroke();
};
export async function levres(j: Jeu): Promise<Fin> {
  const N = 5, jeux = shuffle(LEVRES.filter((x) => !x.epice || j.epice)), got: (boolean | null)[] = Array(N).fill(null);
  // When it is spicy, let there be some spice.
  if (j.epice) jeux.sort((a, b) => Number(!!b.epice) - Number(!!a.epice)).splice(2, jeux.length, ...shuffle(jeux.slice(2)));
  const l = shuffle(jeux.slice(0, N));
  let parle: Qui = random() < 0.5 ? 0 : 1, coeurs_ = 3, bonne = 0, choix = -1, vu = false, tour = 0, bruit = -9, options: string[] = [], de = 0;
  j.tableau((g, u) => {
    const t = j.scene.t, now = j.temps, i = parle, c = now - bruit, f = c < 1.4 ? 1 - c / 1.4 : 0;
    vies(g, j, coeurs_, 3);
    points(g, j, got, 92);
    if (!vu) {
      const o = 0.5 + 0.5 * sin(t * 7) * sin(t * 2.3), L = 0.5 + 0.5 * sin(t * 3.1);
      // A sound wave with a big cross on it.
      g.fillStyle = CAMP[i], (g.globalAlpha = 0.18), disc(g, CX, 430, 280 + 8 * sin(t * 4)), g.fill(), (g.globalAlpha = 1);
      bouche(g, CX, 430, 190 * back(u * 2), o, L, f ? "#8a1744" : i ? "#4aa8e8" : "#ff5d8f");
      write(g, "Sans le son", CX, 208, { size: 74, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      write(g, `${maj(nomDe(j, i))} articule, l’autre lit`, CX, 690, { size: 40, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
      DEUX.forEach((q) => tete(g, j.nom(q), CX + cote(q) * 420, 600, 82, { t, joie: q === i ? (f ? -1 : 0.2) : 0.6, oeil: -cote(q) * 0.9 }));
      if (f) (g.globalAlpha = f), rayons(g, CX, 430, 460, t * 3, "#ff3f63", 0.5), (g.globalAlpha = 1);
      claque(g, "Chut !", CX, 430, c, 200, "#ff5d8f");
    } else options.forEach((o, k) => {
      const v = now - de, ok = k === bonne, y = 250 + k * 136, la = choix === k;
      carte(g, CX, y, 780, 116, v * 1.2 - k * 0.1, ok ? j.tons.frais : j.tons.carte, () => {
        g.globalAlpha = ok || la ? 1 : 0.4;
        write(g, o, 0, 2, { w: 720, size: 42, rows: 1, color: ok ? INK : j.tons.texte });
        g.globalAlpha = 1;
      }, ok ? 0.012 * sin(t * 8) : 0);
      if (la) tete(g, j.nom(autre(parle)), CX + 432, y, 56 * back(v * 3 - 0.6), { t, joie: ok ? 1 : -0.8 });
    });
  });
  j.seuls = true;
  j.temoin = () => ({ parle, bonne, choix, tour, vies: coeurs_, options });
  for (; tour < N && coeurs_ > 0; tour++) {
    const k = l[tour];
    options = shuffle(k.l);
    bonne = floor(random() * 4);
    [choix, vu] = [-1, false];
    j.joie = [0.4, 0.4];
    // Not a word from him either: the telephone listens.
    j.montre(parle, { t: "levres", mot: options[bonne] });
    j.montre(autre(parle), { t: "choix", dit: "Que dit cette bouche ?", options });
    let ferme = j.temps + 0.6, parti: Promise<unknown> | null = null;
    j.ecoute = (i, r) => {
      if (i !== parle && r.r === "choix" && choix < 0 && options[r.i]) return (choix = r.i), j.change(i, { pris: r.i }), j.sono.jouer("pop", son(i));
      if (i !== parle || r.r !== "bruit" || j.temps < ferme || choix >= 0) return;
      coeurs_--, (bruit = j.temps), (ferme = j.temps + 4);
      j.sono.jouer("faux", { vol: 0.8 });
      j.signe(i, "non");
      j.scene.secousse = 0.3;
      parti = j.dire(j.une("bruit"), "choc", "montre").then(() => (ferme = j.temps + 0.8), () => 0);
    };
    j.compte(30);
    await j.jusqua(() => choix >= 0 || coeurs_ <= 0, 30);
    j.compte(null);
    j.ecoute = null;
    await parti;
    const ok = choix === bonne;
    [vu, de] = [true, j.temps];
    got[tour] = ok;
    j.sono.jouer("revele");
    j.montre(parle, { t: "mur", mot: "Alors ?" });
    await j.attendre(0.8);
    void revele(j, ok);
    await j.dire(j.une(ok ? "levres_oui" : "levres_non"), ok ? "choc" : "joie", ok ? "applaudit" : "rit");
    await j.attendre(0.6);
    regardezLeMur(j);
    j.tourne(parle), (parle = autre(parle));
  }
  const n = got.filter(Boolean).length;
  return { ok: n >= 3 && coeurs_ > 0, note: clamp(n / N - (3 - coeurs_) * 0.08) };
}

// --- I can name more ---------------------------------------------------------------------------------------------------
const marteau = (g: G, x: number, y: number, s: number, a: number) => {
  g.save(), g.translate(x, y), g.scale(s, s), g.rotate(a);
  g.fillStyle = "#8a4b22", box(g, -11, -20, 22, 210, 10), g.fill();
  g.fillStyle = "#5a2d14", box(g, -92, -74, 184, 84, 18), g.fill();
  g.fillStyle = "#ffcf3f", box(g, -74, -80, 20, 96, 6), g.fill(), box(g, 54, -80, 20, 96, 6), g.fill();
  g.fillStyle = "rgba(255,255,255,.2)", box(g, -46, -64, 92, 14, 7), g.fill();
  g.restore();
};
export async function enchere(j: Jeu): Promise<Issue> {
  const J = new Joute(j, 2), themes = shuffle(ENCHERES.map((_, i) => i).filter((i) => !ENCHERES[i].epice || j.epice)), quand: [number, number] = [-9, -9], dt = battement(j);
  let tour: Qui = random() < 0.5 ? 0 : 1, n = 0, dernier: Qui | -1 = -1, theme = "", de = 0, phase: "monte" | "cite" | "fin" = "monte", vu = 0, coup = -9, mot = "", motDe = -9, couleur = "#ffe36b", bat = 0, dite = [0, 0];
  j.tableau((g, u) => {
    const d = dt(), t = j.scene.t, now = j.temps;
    bat = max(0, bat - d);
    write(g, "Je peux citer…", CX, 186, { size: 40, color: "rgba(255,241,214,.75)", shade: "rgba(0,0,0,.4)" });
    write(g, theme, CX, 262, { size: 62 * back((now - de) * 2.6), w: 900, rows: 2, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
    // A desk, for the hammer.
    const c = now - coup, frappe = c < 0.5 ? (c < 0.12 ? lerp(-0.9, 0.35, c / 0.12) : lerp(0.35, -0.5, smooth((c - 0.12) / 0.38))) : -0.5 + 0.05 * sin(t * 2);
    g.fillStyle = "#4a2218", box(g, CX - 150, 724, 300, 150, 22), g.fill();
    g.fillStyle = "#6e3524", box(g, CX - 172, 708, 344, 36, 16), g.fill();
    if (c < 0.6) rayons(g, CX - 40, 700, 220, t * 3, j.tons.or, 0.5 * (1 - c / 0.6));
    marteau(g, CX + 66, 640 + (c < 0.12 ? 20 : 0), 0.66, frappe - 0.9);
    DEUX.forEach((i) => {
      const s = cote(i), x = CX + s * 330, y = 600, k = back(u * 2.2 - i * 0.2), leve = back((now - quand[i]) * 3), actif = phase === "monte" ? tour === i : dernier === i;
      if (k <= 0) return;
      if (actif) (g.fillStyle = CAMP[i]), (g.globalAlpha = 0.24 + 0.08 * sin(t * 5)), disc(g, x + s * 30, y + 20, 156), g.fill(), (g.globalAlpha = 1);
      tete(g, j.nom(i), x + s * 40, y + 20, 112 * k, { t, joie: phase === "cite" && dernier === i ? (sin(t * 8) > 0 ? 0.8 : -0.1) : j.joie[i], oeil: -s * 0.6 });
      // A paddle, with a promise on it.
      if (!dite[i]) return;
      const haut = dernier === i ? 1 : 0.35, py = y - 60 - 120 * haut * leve, px = x - s * 78, a = s * 0.12 + 0.04 * sin(t * 3 + i);
      g.save(), g.translate(px, py), g.rotate(a), (g.globalAlpha = dernier === i ? 1 : 0.55);
      g.fillStyle = "#d9a15e", box(g, -11, 40, 22, 150, 9), g.fill();
      g.fillStyle = "rgba(0,0,0,.3)", disc(g, 5, 9, 86), g.fill();
      g.fillStyle = "#fff6e2", disc(g, 0, 0, 84), g.fill();
      g.strokeStyle = CAMP[i], (g.lineWidth = 12), disc(g, 0, 0, 74), g.stroke();
      write(g, String(dite[i]), 0, 5, { size: 84, color: INK });
      g.restore(), (g.globalAlpha = 1);
      gant(g, px + s * 6, py + 178, 0.72, -PI / 2, 1, MANCHE[i], 150);
    });
    if (phase !== "monte") {
      const p = 1 + 0.3 * bat;
      g.fillStyle = "rgba(0,0,0,.5)", box(g, CX - 130, 408, 260, 128, 40), g.fill();
      write(g, `${vu} / ${n}`, CX, 474, { size: 84 * p, color: vu >= n ? j.tons.frais : j.tons.or, shade: "rgba(0,0,0,.4)" });
    }
    J.affiche(g, 74);
    claque(g, mot, CX, 420, now - motDe, 140, couleur);
  });
  j.seuls = true;
  j.temoin = () => ({ tour, n, dernier, phase, vu, theme });
  const crie = (m: string, c = "#ffe36b") => ((mot = m), (motDe = j.temps), (couleur = c));
  for (let tours = 0; !J.fini; tours++) {
    const k = themes[tours % themes.length];
    [n, dernier, phase, vu, dite, theme, de, mot] = [0, -1, "monte", 0, [0, 0], ENCHERES[k].dit.replace(/^D/, "d").replace(/ ?!$/, ""), j.temps, ""];
    j.joie = [0.4, 0.4];
    j.tous({ t: "mur", mot: "Écoutez le thème" });
    await j.dire(`enchere_q.${k}`, "fier", "montre");
    let defi = false, bouge = 0;
    const montre = () => DEUX.forEach((i) => j.montre(i, { t: "enchere", phase: i === tour ? "monte" : "attend", dit: theme, n, vu: 0 }));
    montre();
    j.ecoute = (i, r) => {
      if (r.r !== "enchere" || phase !== "monte" || i !== tour || defi) return;
      if (r.a === "defi" && n > 0) return void (defi = true);
      if (r.a !== "plus" || !Number.isFinite(r.v) || r.v! <= n || r.v! > 40) return;
      n = Math.round(r.v!), (dernier = i), (dite[i] = n), (quand[i] = j.temps), bouge++;
      j.sono.jouer("bond", { vol: 0.7, ...son(i) });
      j.joie[i] = 0.9, (j.joie[1 - i] = n > 6 ? -0.4 : 0.2);
      tour = autre(tour);
      montre();
    };
    for (;;) {
      const avant = bouge;
      j.compte(20);
      await j.jusqua(() => defi || bouge !== avant, 20);
      if (defi || bouge === avant) break;
    }
    j.compte(null);
    // Nobody dared to say anything at all.
    if (dernier < 0) [n, dernier, dite[tour]] = [3, tour, 3];
    const c = dernier as Qui, juge = autre(c);
    phase = "cite";
    coup = j.temps;
    j.sono.jouer("adjuge");
    crie("Des preuves !");
    j.montre(c, { t: "enchere", phase: "cite", dit: theme, n, vu: 0 }), j.montre(juge, { t: "enchere", phase: "compte", dit: theme, n, vu: 0 });
    j.joie[c] = -0.2, (j.joie[juge] = 0.9);
    j.ecoute = (i, r) => {
      if (r.r !== "enchere" || i !== juge || (r.a !== "un" && r.a !== "moins")) return;
      vu = clamp(vu + (r.a === "un" ? 1 : -1), 0, n);
      bat = 1;
      j.sono.jouer(r.a === "un" ? "piece" : "faux", { vol: 0.7, rate: 0.9 + 0.5 * (vu / n) });
      DEUX.forEach((q) => j.change(q, { vu }));
    };
    // Already counting while he talks: a finger does not wait for him.
    await j.dire(j.une("preuves"), "fier", "montre");
    const s = min(45, 18 + n * 2.4);
    j.compte(s);
    await j.jusqua(() => vu >= n, s);
    j.compte(null);
    j.ecoute = null;
    phase = "fin";
    const ok = vu >= n;
    coup = j.temps;
    j.sono.jouer("adjuge");
    crie(ok ? "Adjugé !" : "Du vent !", ok ? "#7be0a6" : "#ff5d8f");
    J.marque(ok ? c : juge);
    j.tous({ t: "mur", mot: ok ? "Le compte est bon" : "Il en manque" });
    await j.attendre(0.5);
    await J.commente(j.une(ok ? "enchere_oui" : "enchere_non"), ok ? "choc" : "joie");
    tour = juge;
    await j.attendre(0.6);
  }
  return J.rend();
}

// --- A clock without hands ------------------------------------------------------------------------------------------------
export async function secondes(j: Jeu): Promise<Fin> {
  const N = 5, epices = shuffle(SECONDES.map((_, i) => i).filter((i) => SECONDES[i].epice)), sages = shuffle(SECONDES.map((_, i) => i).filter((i) => !SECONDES[i].epice)), l = shuffle(j.epice ? [...epices.slice(0, 2), ...sages.slice(0, 3)] : sages.slice(0, N)), got: (boolean | null)[] = Array(N).fill(null), pris: [number, number] = [-1, -1], faux = shuffle(DIT.compte_faux.map((_, i) => i));
  const ment = est(j, "horloge");
  let k = SECONDES[l[0]], top = -1, vu = -9, n = 0, allure = 1;
  /** It runs, it stops, it jumps; and it goes past the right number, of course, at the wrong time. */
  const horloge = (g: G, c: number) => {
    const v = c * allure + 0.9 * sin(c * 1.9) + (floor(c / 2.3) % 3 === 2 ? 3 : 0), s = floor(max(0, v)), cent = floor((v - floor(v)) * 100);
    g.fillStyle = "rgba(0,0,0,.4)", box(g, CX - 244, 408, 500, 210, 30), g.fill(), (g.fillStyle = j.tons.or), box(g, CX - 250, 398, 500, 210, 30), g.fill(), (g.fillStyle = "#1a0510"), box(g, CX - 232, 416, 464, 174, 18), g.fill();
    chiffres(g, s, CX - 66, 503, 118, "#ff3b4e"), chiffres(g, max(0, cent), CX + 128, 526, 70, "#ff8a5c");
  };
  const cadran = (g: G, x: number, y: number, r: number, t: number, fou: boolean) => {
    g.fillStyle = "rgba(0,0,0,.35)", disc(g, x + 6, y + 14, r), g.fill();
    g.fillStyle = j.tons.or, disc(g, x, y, r), g.fill();
    g.fillStyle = "#fff6e2", disc(g, x, y, r * 0.88), g.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + (fou ? 0.5 * sin(t * 0.9 + i) : 0), q = r * 0.72 + (fou ? 9 * sin(t * 2 + i * 2) : 0);
      write(g, String(((i + 11) % 12) + 1), x + sin(a) * q, y - cos(a) * q + 2, { size: r * 0.17, color: INK });
    }
    // Two hands, that agree on nothing.
    for (const [w, h, v] of [[13, 0.44, -1.7], [8, 0.62, 3.1]]) g.save(), g.translate(x, y), g.rotate(fou ? t * v + sin(t * 1.7) * 2 : v), (g.fillStyle = INK), box(g, -w / 2, -r * h, w, r * h + 14, w / 2), g.fill(), g.restore();
    g.fillStyle = "#ff5d8f", disc(g, x, y, 15), g.fill();
  };
  j.tableau((g, u) => {
    const t = j.scene.t, now = j.temps, c = now - vu;
    points(g, j, got, 78);
    enonce(g, j, k.court, u, 168, 74);
    write(g, `${k.n} secondes`, CX, 246, { size: 54, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    if (vu < 0) {
      if (ment && top >= 0) horloge(g, now - top);
      else cadran(g, CX, 510, 210 * back(u * 2), t, true);
      DEUX.forEach((i) => tete(g, j.nom(i), CX + cote(i) * (330 - (top >= 0 ? 26 : 0)), 560, 96, { t, joie: pris[i] >= 0 ? 0.9 : 0.4, oeil: -cote(i) }));
      if (top < 0) return;
      for (let i = 0; i < 4; i++) {
        const q = (t * 0.45 + i / 4) % 1;
        g.globalAlpha = sin(q * PI), write(g, "♥", CX + (i % 2 ? 1 : -1) * (230 + 24 * sin(t * 2 + i)), 520 - q * 200, { size: 34 + i * 6, color: "#ff5d8f" }), (g.globalAlpha = 1);
      }
      DEUX.forEach((i) => pris[i] >= 0 && pastille(g, "Stop !", CX + cote(i) * 330, 694, CAMP[i], INK, 36));
      return;
    }
    // Two runners on the same line, and where they should have stopped.
    const M = max(k.n * 1.7, pris[0] + 1, pris[1] + 1), X0 = CX - 440, L = 880, but = X0 + (k.n / M) * L;
    g.fillStyle = "rgba(46,196,166,.28)", box(g, but - (1.2 / M) * L, 330, (2.4 / M) * L, 400, 20), g.fill();
    g.strokeStyle = j.tons.frais, (g.lineWidth = 8), g.setLineDash([18, 14]), g.beginPath(), g.moveTo(but, 330), g.lineTo(but, 730), g.stroke(), g.setLineDash([]);
    write(g, `${k.n} s`, but, 306, { size: 40, color: j.tons.frais, shade: "rgba(0,0,0,.4)" });
    DEUX.forEach((i) => {
      const y = 435 + i * 190, q = smooth(c / 1.5), x = X0 + (min(M, pris[i] * q) / M) * L;
      g.strokeStyle = "rgba(255,255,255,.2)", (g.lineWidth = 12), (g.lineCap = "round"), g.beginPath(), g.moveTo(X0, y), g.lineTo(X0 + L, y), g.stroke();
      g.strokeStyle = CAMP[i], g.beginPath(), g.moveTo(X0, y), g.lineTo(x, y), g.stroke();
      tete(g, j.nom(i), x, y - 4 - 16 * abs(sin(c * 9)) * (q < 1 ? 1 : 0), 62, { t, joie: q < 1 ? 0.5 : abs(pris[i] - k.n) < 1.2 ? 1 : -0.6, oeil: 1 });
      if (q >= 1) write(g, `${pris[i].toFixed(1).replace(".", ",")} s`, x, y + 92, { size: 46 * back((c - 1.5) * 4), color: "#fff6e2", shade: "rgba(0,0,0,.5)" });
    });
  });
  j.seuls = true;
  j.temoin = () => ({ top, n, pris, but: k.n });
  for (; n < N; n++) {
    k = SECONDES[l[n]];
    [top, vu] = [-1, -9], (pris[0] = pris[1] = -1);
    j.joie = [0.4, 0.4];
    regardezLeMur(j, "Écoutez Marcel");
    await j.dire(`seconde.${l[n]}`, k.epice ? "tendre" : "fier", "montre");
    await j.attendre(0.5);
    DEUX.forEach((i) => j.montre(i, { t: "instinct", dit: `Appuyez après ${k.n} secondes`, pris: false }));
    await j.dire("top.0", "joie", "montre");
    top = j.temps;
    allure = pick([0.62, 0.7, 1.4, 1.55]);
    j.sono.jouer("gong", { vol: 0.8 });
    let tac = 0;
    j.ecoute = (i, r) => {
      if (r.r !== "stop" || pris[i] >= 0 || j.temps - top < 0.6) return;
      pris[i] = j.temps - top;
      j.change(i, { pris: true });
      j.sono.jouer("pop", son(i));
    };
    // He helps.
    const aide = faux[n];
    let parle: Promise<unknown> | null = null;
    const quand = 1 + random() * k.n * 0.3;
    await j.jusqua(() => {
      if (ment && floor((j.temps - top) * allure + 0.3 * sin(j.temps * 2)) > tac) tac++, j.sono.jouer("tic", { vol: 0.5, rate: 0.8 });
      if (aide !== undefined && !parle && j.temps - top > quand && pris.some((p) => p < 0)) parle = j.dire(`compte_faux.${aide}`, "fier", "montre").catch(() => 0);
      return pris[0] >= 0 && pris[1] >= 0;
    }, k.n * 2 + 4);
    j.ecoute = null;
    j.sono.tais();
    await parle;
    DEUX.forEach((i) => pris[i] < 0 && (pris[i] = j.temps - top));
    vu = j.temps;
    regardezLeMur(j);
    j.sono.jouer("roule", { vol: 0.6 });
    await j.attendre(1.7);
    const e = DEUX.map((i) => abs(pris[i] - k.n)), ok = (e[0] + e[1]) / 2 <= 1.2;
    got[n] = ok;
    void revele(j, ok);
    await j.dire(j.une(ok ? "secondes_oui" : "secondes_non"), ok ? "choc" : "joie", ok ? "applaudit" : "rit");
    await j.attendre(0.5);
  }
  const bons = got.filter(Boolean).length;
  return { ok: bons >= 3, note: bons / N };
}
