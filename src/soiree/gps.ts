// Off on holiday: one has the wheel, the other has the pedal, and the GPS is hurt.
import { DEUX, type Qui } from "./jeu";
import { battement } from "./joute";
import { autre, nomDe, points, son, type Manche } from "./outils";
import { abs, back, box, clamp, exp, lerp, max, min, pick, random, shuffle, sin, smooth, write } from "./pinceau";
import { boitier, route, voiture, type Obstacle, type Pays } from "./route";
import { itineraire, type Fourche } from "./itineraire";
import type { Occasion } from "./textes";
import { INK, pave } from "./traits";

const BONS: Pays[] = ["champs", "tournesols", "soir", "village"], FOUS = ["mer", "salon", "frigo"] as const;
export const gps: Manche["joue"] = async (j) => {
  const F = itineraire((o) => j.une(o)), got: (boolean | null)[] = F.map(() => null), pas = battement(j), folies = shuffle(FOUS), biens = shuffle(BONS), betes: Obstacle[] = [];
  let pos = 0, x = 0, v = 0, vol = 0, gaz = false, pilote: Qui = random() < 0.5 ? 0 : 1, pays: Pays = biens[0], n = 0, eclair = -9, choc = -9, retour = 0, klaxon = -9, roule = false, fini = false, humeur = 0.4, dite = -1, lent = 0, avertit = -9, prochaine = 260, attend = false;
  const parle = (id: string, h: number) => {
    humeur = h, j.sono.tais(), void j.dire(id).catch(() => 0);
  };
  const vues = () => {
    j.montre(pilote, { t: "curseur", dit: "Le volant", axe: "x", penche: true, volant: true });
    j.montre(autre(pilote), { t: "touches", dit: "Les pédales", l: [["Accélère", "#2ec4a6"], ["Klaxon", "#ffcf3f"]] });
  };
  /** The bends: long, and never the same. */
  const courbe = (p: number) => (n < F.length && F[n].z - p < 200 ? 0.2 : 1) * 4.6e-4 * (sin(p * 0.0061) + 0.6 * sin(p * 0.0137 + 2));
  j.tableau((g, u) => {
    const t = j.temps, dt = pas(), f = F[n] as Fourche | undefined;
    if (roule && !fini) {
      const cible = attend ? 34 : gaz ? 64 : 12, hors = abs(x) > 1.08;
      v = lerp(v, hors ? min(cible, 24) : cible, 1 - exp(-dt * (gaz ? 0.9 : 1.4))), (pos += v * dt);
      x += (vol * 1.55 * clamp(v / 50, 0.25, 1.1) - courbe(pos) * v * v * 0.42) * dt, (x = clamp(x, -1.5, 1.5));
      if (hors && random() < dt * 5) j.sono.jouer("secoue", { vol: 0.2 });
      if (v < 18 && !attend) lent += dt;
      else lent = 0;
      if (lent > 5 && !j.sono.parole) (lent = -6), parle(j.une("gps_lent"), -0.6);
      // The animals: on the good roads only. A horn, and they remember they had something to do.
      if (!retour && pos > prochaine && f && f.z - pos > 330) (prochaine = pos + 260 + random() * 160), betes.push({ k: random() < 0.5 ? "mouton" : "vache", z: 200, x: random() * 1.3 - 0.65, fuit: 0 }, ...(random() < 0.5 ? [{ k: "mouton" as const, z: 214, x: random() * 1.3 - 0.65, fuit: 0 }] : []));
      for (const b of betes) {
        b.z -= v * dt;
        if (b.fuit) (b.fuit += dt), (b.x += (b.x > 0 ? 1 : -1) * dt * 1.5);
        else if (t - klaxon < 0.25 && b.z < 130) (b.fuit = 0.01), j.sono.jouer(b.k === "vache" ? "meuh" : "moutons", { vol: 0.4 });
        if (!b.tape && b.z < 13 && b.z > 5 && abs(b.x - x) < 0.42) {
          b.tape = true, (b.fuit ||= 0.01), (choc = t), (v *= 0.25), j.scene.secousse = 0.5;
          j.sono.jouer("freins", { vol: 0.6 }), j.sono.jouer("moutons", { apres: 0.2 }), (j.joie = [-0.6, -0.6]), DEUX.forEach((i) => j.signe(i, "non"));
          if (!j.sono.parole) parle(j.une("gps_aie"), -1);
        }
      }
      while (betes.length && betes[0].z < 2) betes.shift();
      if (retour && pos > retour) (retour = 0), (eclair = t), (pays = biens[n % 4]), j.sono.jouer("glisse");
      if (f && dite < n && f.z - pos < 470 && !retour) (dite = n), (avertit = t), parle(f.dit, f.sorte === "boude" ? -1 : f.sorte === "pas" ? -0.4 : 0.3), DEUX.forEach((i) => j.signe(i, "toc"));
      if (f && pos >= f.z) {
        const ou = x < 0 ? -1 : 1, ok = ou === f.bon;
        got[n] = ok, (eclair = t), (x *= 0.3), (betes.length = 0), n++, (prochaine = pos + 240);
        j.joie = ok ? [1, 1] : [-0.8, -0.8], j.sono.jouer(ok ? "bon" : "faux", { vol: 0.6 }), DEUX.forEach((i) => j.signe(i, ok ? "oui" : "non"));
        if (ok) (pays = biens[n % 4]), parle(j.une("gps_bien"), 0.8);
        else {
          const k = folies[(got.filter((q) => q === false).length - 1) % 3];
          pays = k, (retour = pos + 270), j.sono.jouer(k === "mer" ? "plongeon" : k === "frigo" ? "porte" : "fracas"), parle(j.une(`gps_${k}` as Occasion), -1);
        }
        if (n >= F.length) fini = true;
      }
    }
    const d = f ? f.z - pos : null, tremble = t - choc < 0.5 || (abs(x) > 1.08 && v > 14) ? (random() - 0.5) * 10 : 0;
    g.save(), g.translate(tremble, tremble);
    route(g, pays, pos, x, courbe(pos + 40), t, { fourche: d !== null && d < 240 && !retour ? d : null, betes, vache: f?.sorte === "vache" ? f.bon : 0 });
    voiture(g, 800 + vol * 34, 874, vol, t, { v, choc: t - choc, tetes: DEUX.map((i) => ({ id: j.nom(i), joie: j.joie[i] })), pilote, pays });
    g.restore();
    if (pays === "mer") g.fillStyle = "rgba(20,120,170,.22)", g.fillRect(0, 0, 1600, 900);
    // The two boards, as soon as there is something to choose.
    if (f && dite === n && !fini) {
      const k = back((t - avertit) * 2.2), vache = f.sorte === "vache";
      for (const s of [0, 1]) {
        const cx = s ? 1130 : 470, on = (x < 0 ? 0 : 1) === s;
        g.save(), g.translate(cx, 126 - (1 - k) * 220), g.scale(on ? 1.05 : 0.95, on ? 1.05 : 0.95);
        pave(g, "rgba(0,0,0,.35)", -232, -58, 472, 134, 20), pave(g, "#fffaf0", -238, -66, 476, 132, 20), pave(g, "#2f6fc4", -228, -56, 456, 112, 14);
        write(g, vache ? (s ? "→" : "←") : s ? `${f.noms[1]}  →` : `←  ${f.noms[0]}`, 0, 2, { size: 58, w: 420, rows: 1, color: "#fffaf0" }), g.restore();
      }
    }
    boitier(g, 200, 690, 104, t, { humeur, bouche: j.invite, mot: f && dite === n && !fini ? `${max(0, Math.round((d ?? 0) / 10) * 10)} m` : retour ? "Demi-tour" : "Tout droit", fleche: 0 });
    // The clock: how fast, and whose hands.
    g.save(), g.translate(-200, 0), points(g, j, got, 44), g.restore();
    g.fillStyle = "rgba(0,0,0,.45)", box(g, 1310, 764, 262, 104, 30), g.fill(), write(g, `${Math.round(v * 1.7)}`, 1392, 818, { size: 70, color: "#fffaf0", align: "center" }), write(g, "km/h", 1516, 828, { size: 28, color: "#ffcf3f" });
    if (t - klaxon < 0.5) write(g, "Tut tut !", 800, 470, { size: 70 + 20 * sin(t * 40), color: "#ffcf3f", shade: "rgba(0,0,0,.6)" });
    const e = (t - eclair) / 0.55;
    if (e < 1) g.fillStyle = `rgba(255,255,255,${1 - smooth(e)})`, g.fillRect(0, 0, 1600, 900);
    if (!roule) (g.fillStyle = `rgba(20,6,26,${0.5 - 0.2 * smooth(u)})`), g.fillRect(0, 0, 1600, 900), DEUX.forEach((i) => write(g, `${nomDe(j, i)} : ${i === pilote ? "le volant" : "les pédales"}`, 800, 360 + i * 110, { size: 74, w: 1300, rows: 1, color: i ? "#5cc9ff" : "#ff5d8f", shade: "rgba(0,0,0,.6)" }));
    if (attend) g.fillStyle = "rgba(20,6,26,.45)", g.fillRect(0, 300, 1600, 210), write(g, "On échange !", 800, 405, { size: 120, color: "#ffcf3f", shade: INK });
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "gps", pos, x, v, pilote, n, bon: F[n]?.bon, z: F[n]?.z, c: courbe(pos), betes: betes.map((b) => [b.z, b.x, b.fuit]), fini, attend, retour });
  // Whoever already has a foot down keeps it down.
  j.ecoute = (i, r) => {
    if (r.r === "curseur" && i === pilote) vol = clamp(Number(r.x) || 0, -1, 1);
    if (r.r === "touche" && i !== pilote) {
      if (r.i === 0) (gaz = r.b === true), gaz && j.sono.jouer("levier", { vol: 0.25, ...son(i) });
      if (r.i === 1 && r.b === true && j.temps - klaxon > 0.4) (klaxon = j.temps), j.sono.jouer("klaxon", { vol: 0.7, rate: pick([0.96, 1, 1.05]) });
    }
  };
  vues();
  await j.dire(j.une("gps_bonjour"));
  j.sono.jouer("levier", { vol: 0.6 }), (roule = true);
  // Half way, they change places. The car waits for nobody.
  await j.jusqua(() => fini || (n >= 2 && !retour && pos > F[1].z + 90), 80);
  if (!fini) {
    attend = true, (vol = 0), (gaz = false), (x *= 0.4), (pilote = autre(pilote)), vues();
    j.sono.jouer("roule", { vol: 0.5 }), j.sono.tais(), await j.dire(j.une("gps_echange")), await j.attendre(0.3), (attend = false);
  }
  await j.jusqua(() => fini, 95);
  fini = true, (j.ecoute = null);
  const bons = got.filter(Boolean).length, ok = bons >= 3;
  await j.attendre(1.1), await j.jusqua(() => !j.sono.parole, 6);
  j.tous({ t: "mur", mot: ok ? "Arrivés !" : "Perdus" }), (humeur = ok ? 1 : -1), j.sono.jouer(ok ? "gagne" : "perdu", { vol: 0.7 }), ok && j.scene.fete(800, 260, 80);
  await j.dire(j.une(ok ? "gps_fin_oui" : "gps_fin_non"));
  return { ok, note: bons / F.length };
};
