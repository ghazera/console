// One of them does not belong. The first finger on it takes the point.
import { change, ETAGERES, NIVEAUX, tenue, type Motif } from "./foule";
import { compare, Peintre, type Foule } from "./foule-dessin";
import { BOUCHES, CHAPEAUX, COUS, FONDS, LUNETTES, PELAGES } from "./garde-robe";
import { DEUX, type Qui } from "./jeu";
import { cadre, claque, Joute, rayons } from "./joute";
import { CX, son, type Manche } from "./outils";
import { back, box, clamp, floor, pick, random, shuffle, sin, smooth, TEXTE, write } from "./pinceau";
import { ORIGINE, tete } from "./tetes";
import { TETES, type Tete } from "./textes";

/** Two coats one could mistake for each other: nobody should lose because of that. */
const jumeaux = (qui: Tete) => (a: number, b: number) => {
  const c = (n: number) => /^#(..)(..)(..)/.exec(PELAGES[n].c || ORIGINE[qui][0])!.slice(1).map((x) => parseInt(x, 16)), p = c(a), q = c(b);
  return !PELAGES[a].motif && !PELAGES[b].motif && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 110;
};
const TAILLES = [PELAGES, FONDS, CHAPEAUX, LUNETTES, BOUCHES, COUS].map((l) => l.length), NOMS = ["pelage", "", "chapeau", "lunettes", "bouche", "cou"], X = 452, Y = 176, W = 1096, H = 640;
export const intrus: Manche["joue"] = async (j) => {
  const joute = new Joute(j, 3), suite: Motif[] = ["damier", ...shuffle(["files", "billard", "manege", "nuit", "pluie"] as Motif[])], vus: string[] = [j.nom(0), j.nom(1)];
  j.sono.musique("fete"), (j.seuls = !!j.camps);
  for (let tour = 0; tour < 6 && !joute.fini; tour++) {
    // --- Who, how, and what is wrong ------------------------------------------------------------------------
    const motif = suite[tour], n = NIVEAUX[motif].n, cherche = tour % 2 === 1, qui = pick(TETES.filter((t) => !vus.includes(t.id))).id, base = tenue(TAILLES, random), etage = cherche ? 2 : pick([...ETAGERES]);
    vus.push(qui);
    // Looking for a face: everybody else has one thing that is not right. Looking for the odd one: everybody else is the same.
    const looks = cherche ? [base, ...Array.from({ length: 7 }, (_, i) => change(base, ETAGERES[i % 4], TAILLES, random, jumeaux(qui)))] : [base, change(base, etage, TAILLES, random, jumeaux(qui))], ou = floor(n * (0.12 + 0.76 * random())), porte = Array.from({ length: n }, (_, i) => (i === ou ? (cherche ? 0 : 1) : cherche ? 1 + floor(random() * 7) : 0));
    const f: Foule = { qui, motif, seed: floor(random() * 1e9), looks, porte, ou }, p = new Peintre(f);
    let depart = 0, trouve: { i: Qui; de: number } | null = null, fini = 0, aide = 0, rates: { i: Qui; de: number }[] = [];
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      const now = j.temps, d = depart ? now - depart : 0;
      joute.affiche(g);
      cadre(g, X, Y, W, H, () => {
        g.save(), g.translate(X, Y);
        const c = g.createLinearGradient(0, 0, 0, H);
        c.addColorStop(0, "#ffe9b8"), c.addColorStop(1, "#ffbf7a");
        g.fillStyle = c, g.fillRect(0, 0, W, H);
        g.fillStyle = "rgba(255,255,255,.25)";
        for (let i = 0; i < 9; i++) g.fillRect(i * 134, 0, 60, H);
        if (depart) p.draw(g, W, H, d, { aide, vu: fini ? smooth((now - fini) * 2.2) : 0 });
        g.restore();
      });
      // The poster: big at first, then in its corner.
      const m = depart ? smooth(d * 2.2) : 0, k = back(clamp(u * 2.2)) * (1 - 0.66 * m);
      if (!fini) {
        g.save(), g.translate(CX + m * 462, Y + H / 2 - m * (H / 2 - 118)), g.rotate(-0.035 + 0.02 * sin(u * 2)), g.scale(k, k);
        g.fillStyle = "rgba(0,0,0,.35)", box(g, -186, -236, 388, 500, 18), g.fill();
        g.fillStyle = "#f3deb0", box(g, -196, -250, 392, 500, 18), g.fill(), (g.strokeStyle = "#7a4a22"), (g.lineWidth = 8), box(g, -182, -236, 364, 472, 12), g.stroke();
        write(g, cherche ? "Recherché" : "L’intrus", 0, -192, { size: 66, w: 330, rows: 1, color: "#7a2a1c" });
        if (cherche) tete(g, qui, 0, 10, 124, { t: u, joie: 0.3, essai: { l: base } });
        else write(g, "?", 0, 20, { size: 270, color: "#7a2a1c" });
        write(g, cherche ? "Le même. Exactement." : "Un seul est différent", 0, 196, { size: 33, w: 330, rows: 2, color: "#7a4a22", family: TEXTE, weight: 700 });
        g.restore();
      }
      if (depart && !fini && d < 1.4) claque(g, NIVEAUX[motif].dit, CX, 780, d, 62, "#fff6e2", -0.02, 1);
      if (fini) {
        const v = now - fini - 0.7;
        if (v > 0) {
          g.fillStyle = `rgba(24,8,30,${0.78 * smooth(v * 3)})`, box(g, X, Y, W, H, 44), g.fill();
          if (trouve) rayons(g, CX, 500, 520, u, j.tons.or, 0.13);
          if (cherche) tete(g, qui, CX, 510, 170 * back(v * 2), { t: u, joie: -0.6, essai: { l: base } });
          else compare(g, f, CX, 520, 150, u, etage, v);
          write(g, trouve ? "Démasqué !" : "Il était là", CX, 250, { size: 92 * back(v * 2.6), color: trouve ? j.tons.or : "#fff1d6", shade: "rgba(0,0,0,.5)" });
          if (trouve) tete(g, j.nom(trouve.i), CX + (trouve.i ? 440 : -440), 720, 70 * back(v * 2), { t: u, joie: 1 });
        }
      }
      rates = rates.filter((r) => now - r.de < 1.2);
      for (const r of rates) claque(g, "Raté", CX + (r.i ? 440 : -440), 214, now - r.de, 56, j.tons.vif, 0.06, 0.8);
    });
    j.temoin = () => ({ jeu: "intrus", ou, motif, seed: f.seed, n, depart: !!depart, cherche });
    j.tous({ t: "mur", mot: cherche ? "Retenez cette tête" : "Un seul est différent" });
    if (tour === 0) await j.attendre(1.9);
    else j.sono.jouer("carte"), await j.attendre(cherche ? 2.6 : 1.6);
    // --- Go ----------------------------------------------------------------------------------------------------
    j.sono.jouer("sifflet", { vol: 0.5 });
    const essais: { i: Qui; ms: number }[] = [];
    j.ecoute = (i, r) => {
      if (r.r !== "attrape" || fini) return;
      if (r.i === ou) essais.push({ i, ms: clamp(Number(r.ms) || 0, 0, 6e4) });
      else rates.push({ i, de: j.temps }), (j.joie[i] = -0.8), j.sono.jouer("faux", { vol: 0.45, ...son(i) });
    };
    const vue = (a: boolean) => ({ t: "foule" as const, dit: cherche ? "Où est-il ?" : "Trouvez l’intrus", ...f, looks: looks as number[][], modele: cherche, aide: a });
    j.tous(vue(false));
    depart = j.temps;
    j.compte(32);
    await j.jusqua(() => !!essais.length, 15);
    if (!essais.length) (aide = 1), j.tous(vue(true)), void j.dire(j.une("intrus_aide"), "doute").catch(() => 0), await j.jusqua(() => !!essais.length, 17);
    // Two fingers at the same time: the telephones know which one was there first.
    if (essais.length) await j.attendre(0.3);
    j.compte(null), (j.ecoute = null);
    const g0 = essais.sort((a, b) => a.ms - b.ms)[0];
    fini = j.temps;
    if (g0) (trouve = { i: g0.i, de: j.temps }), joute.marque(g0.i), j.sono.jouer("revele");
    else j.sono.jouer("perdu", { vol: 0.6 }), DEUX.forEach((i) => (j.joie[i] = -0.5));
    j.tous((i) => ({ t: "mur", mot: !g0 ? "Il était là…" : i === g0.i ? "Bien vu !" : "Trop tard" }));
    j.sono.tais();
    await j.attendre(1.5);
    await joute.commente(!g0 ? j.une("intrus_perdu") : cherche || random() < 0.4 ? j.une("intrus_trouve") : j.une(`intrus_${NOMS[etage]}` as "intrus_cou"), g0 ? "joie" : "choc");
    await j.attendre(0.7);
  }
  return joute.rend();
};
