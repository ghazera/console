// The threads of an evening. Each comes back several times between the rounds, a little further each time, and leaves something behind: a leg in the ceiling, a word one may not say, a pizza that is late.
import { crevette, DEGUISEMENTS, etage, jambe, livreur, maman, mobile, perduOu, pizza, plafond, poule, scooter, trou, type Bulle, type Deguisement, type Pose } from "./gens";
import type { Sort } from "./hasard";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { cadre, claque, rayons } from "./joute";
import { DIALOGUES, GARNITURES, INTERDITS, SECRETS, SOUVENIRS, SUITES, TEXTOS, DIT_GAGS, type Gag } from "./mots-gags";
import { embleme } from "./objets";
import { autre, choisir, CX, pastille, son } from "./outils";
import { abs, back, box, clamp, disc, exp, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { lu, type Memoire, type Trame } from "./trame";

const INK = "#2b1230";
/** What stays on the wall for the rest of the night. */
export function accroche(j: Jeu, t: Trame | undefined) {
  j.scene.plafond = t && (t.jambe !== undefined || t.trou) ? (g, T) => (t.jambe !== undefined ? jambe(g, 505, 18, 0.86, T, t.jambe, j.scene.secousse) : trou(g, 505, 18, T)) : null;
}
const seul = (j: Jeu, x = 780, k = 1.08) => (j.tableau(null), (j.scene.place = { x, y: 822, k }));
/** A line that may be cut short, with something for the telephones. */
const mur = (j: Jeu, mot: string, non = "Passer") => j.tous({ t: "mur", mot, non });

// --- The shrimp ---------------------------------------------------------------------------------------
type Cache = { x: number; y: number; a: number; dx: number; dy: number; devant?: true };
/** Around the card: behind an edge, over his head, at the top of the wall. Where it hides, and which way it comes out. */
const CACHES: Cache[] = [
  { x: 720, y: 196, a: -0.15, dx: 0, dy: -92 }, { x: 1290, y: 190, a: 0.2, dx: 0, dy: -92 }, { x: 1370, y: 330, a: 1.2, dx: 88, dy: 0 }, { x: 1370, y: 560, a: 1.4, dx: 84, dy: 10 }, { x: 640, y: 610, a: -1.3, dx: -86, dy: 0 }, { x: 760, y: 650, a: PI - 0.2, dx: 0, dy: 88 }, { x: 1240, y: 650, a: PI + 0.2, dx: 0, dy: 88 },
  { x: 1110, y: -70, a: PI, dx: 0, dy: 116, devant: true }, { x: 1662, y: 470, a: -0.9, dx: -112, dy: 0, devant: true }, { x: 92, y: 968, a: 0.3, dx: 0, dy: -128, devant: true }, { x: 600, y: 968, a: -0.2, dx: 0, dy: -124, devant: true },
];
const TIENT = 2.6;
/** Watches one card. It is there, or it is not: the button is always the same. */
export class Guet {
  /** When it comes out, on the clock of the show; Infinity: not this time. */
  de: number;
  vu: Qui | -1 = -1;
  readonly essais: [boolean, boolean] = [false, false];
  private c: Cache = pick(CACHES);
  private d: Deguisement = pick(DEGUISEMENTS);
  private j: Jeu;
  private t: Trame;
  private quand = -9;
  private rate = -9;
  private quiRate: Qui = 0;
  constructor(j: Jeu, t: Trame, la: boolean) {
    this.j = j;
    this.t = t;
    this.de = la ? j.temps + 1.1 + random() * 4 : Infinity;
  }
  get la() {
    return this.j.temps >= this.de && this.j.temps < this.de + TIENT;
  }
  get attendue() {
    return this.de < Infinity && this.vu < 0 && this.j.temps < this.de + TIENT;
  }
  /** Both are ready: it comes now, or it would not have come. */
  presse() {
    if (this.j.temps < this.de && this.de < Infinity) this.de = this.j.temps + 0.12;
  }
  /** Reaction time is part of it: a little grace, for the way from one screen to the other. */
  tape(i: Qui): "oui" | "non" | null {
    const { j, t } = this;
    if (this.essais[i] || this.vu >= 0) return null;
    this.essais[i] = true;
    if (j.temps >= this.de && j.temps < this.de + TIENT + 0.5) {
      this.vu = i, (this.quand = j.temps), t.pris[i]++, t.du[autre(i)]++;
      j.sono.jouer("double"), j.signe(i, "oui"), j.signe(autre(i), "non");
      j.joie[i] = 1, (j.joie[autre(i)] = -0.8);
      const [x, y] = this.ou(1);
      j.scene.eclat(x, y, "#ff8552", 26, 460);
      return "oui";
    }
    this.rate = j.temps, (this.quiRate = i), t.du[i]++;
    j.sono.jouer("faux", { vol: 0.7, ...son(i) }), j.signe(i, "non");
    j.joie[i] = -0.8;
    return "non";
  }
  private ou(k: number): [number, number] {
    return [this.c.x + this.c.dx * k, this.c.y + this.c.dy * k];
  }
  peint(g: G, devant: boolean) {
    const { j } = this, u = j.temps - this.de;
    if (!!this.c.devant === devant && u > 0) {
      const pris = this.vu >= 0 ? j.temps - this.quand : 0, k = this.vu >= 0 ? 1 : smooth(u * 4) * smooth((TIENT - u) * 4);
      if (k > 0 && pris < 1.6) {
        const [x, y] = this.ou(k);
        // Caught, it flies off, not at all pleased.
        crevette(g, x + (this.c.x < CX ? -1 : 1) * pris * 340, y - pris * 700 + pris * pris * 1100, 62 + 34 * smooth(pris * 5), j.scene.t, this.d, this.c.a * (pris ? 0 : 1) + 0.12 * sin(u * 7) + pris * 9);
      }
    }
    if (!devant) return;
    claque(g, "Crevette !", CX, 330, this.vu >= 0 ? j.temps - this.quand : -1, 150, "#ffe36b");
    claque(g, "Rien du tout !", CX, 330, j.temps - this.rate, 120, j.tons.vif);
    if (this.vu >= 0 || j.temps - this.rate < 1.8) {
      const i = this.vu >= 0 ? this.vu : this.quiRate, k = back((j.temps - (this.vu >= 0 ? this.quand : this.rate)) * 3);
      if (k > 0) tete(g, j.nom(i as Qui), CX, 490, 84 * k, { t: j.scene.t, joie: this.vu >= 0 ? 1 : -0.9 });
    }
  }
}
/** The law, once a night; and what it looks like. */
async function loi(j: Jeu) {
  seul(j, 430, 1);
  mur(j, "Ouvrez l’œil");
  const l = shuffle(DEGUISEMENTS.slice(1)).slice(0, 3);
  j.tableau((g, u) => {
    l.forEach((d, i) => {
      const k = back(u * 1.8 - i * 0.35);
      if (k > 0) crevette(g, 820 + i * 240, 440 + (1 - k) * 420, 104, j.scene.t + i, d, 0.08 * sin(u * 3 + i * 2));
    });
    write(g, "Vue ? Tapez !", CX + 60, 670, { size: 92 * max(0.01, back(u * 1.6 - 0.7)), color: j.tons.or, shade: "rgba(0,0,0,.45)" });
  });
  j.sono.jouer("pop", { rate: 1.4 }), j.sono.jouer("pop", { rate: 1.6, apres: 0.2 }), j.sono.jouer("pop", { rate: 1.8, apres: 0.4 });
  await j.dire(j.une("crevette_loi"), "fier", "montre");
}

// --- The man upstairs ----------------------------------------------------------------------------------
const PLANCHER = 392;
/** His room comes down from the top of the wall; ours is what is left. */
function chezLui(j: Jeu, o: () => Parameters<typeof etage>[4], extra?: (g: G, u: number) => void) {
  const m = { choc: 0, parti: Infinity };
  j.scene.place = { x: 300, y: 834, k: 0.86 };
  let avant = j.temps;
  const poudre: { x: number; y: number; v: number; r: number }[] = [];
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.05), sort = clamp((j.temps - m.parti) * 1.8), dy = -(1 - smooth(u * 1.6)) * 520 - sort * sort * 560;
    avant = j.temps;
    if (m.choc > 0.9) for (let i = 0; i < 5; i++) poudre.push({ x: 560 + random() * 900, y: PLANCHER + 36, v: 40 + random() * 160, r: 3 + random() * 6 });
    m.choc *= exp(-dt * 5);
    g.save(), g.translate(0, dy);
    etage(g, j.scene.t, PLANCHER, m.choc, { ...o(), parle: j.invite });
    // Plaster, all over the party.
    g.fillStyle = "rgba(255,250,240,.75)";
    for (const p of poudre) (p.v += 500 * dt), (p.y += p.v * dt), disc(g, p.x, p.y, p.r), g.fill();
    while (poudre.length && (poudre[0].y > 900 || poudre.length > 160)) poudre.shift();
    g.restore();
    extra?.(g, u);
  });
  j.seuls = true;
  j.marcel.regard = { x: 640, y: -560 };
  return m;
}
const quitte = async (j: Jeu, m: { parti: number }) => {
  m.parti = j.temps;
  j.sono.jouer("glisse", { vol: 0.5, rate: 0.8 });
  await j.attendre(0.6);
  j.tableau(null), (j.scene.place = { x: 300, y: 812, k: 0.98 }), (j.marcel.regard = { x: 400, y: -300 });
};
const boum = (j: Jeu, m: { choc: number }, vol = 0.8) => ((m.choc = 1), (j.scene.secousse = max(j.scene.secousse, 0.35)), j.sono.jouer("boum", { vol, rate: 1.15 + random() * 0.2, pan: 0.2 }));
async function voisin(j: Jeu, t: Trame, pas: number): Promise<Sort[]> {
  const etat: Parameters<typeof etage>[4] = { lit: true, joie: -0.4 };
  if (pas === 0) {
    // He was asleep. He says.
    mur(j, "Chut…");
    const m = chezLui(j, () => etat);
    await j.attendre(1);
    j.marcel.humeur = "choc";
    boum(j, m, 0.5), await j.attendre(0.7);
    Object.assign(etat, { lit: false, tient: "balai", bras: [0.4, 2.1] as [number, number], joie: -1, x: 1010 });
    for (let i = 0; i < 4; i++) boum(j, m), (etat.saute = 26), await j.attendre(0.12), (etat.saute = 0), await j.attendre(i < 2 ? 0.45 : 0.22);
    await j.dire(j.une("voisin_crie"));
    await j.dire(j.une("plafond_1"), "doute", "secoue");
    void j.dire("plafond_choix.0", "doute", "montre").catch(() => 0);
    const r = await choisir(j, "Le voisin du dessus tape. Vous…", ["On s’excuse", "On tape plus fort"], 16, { oui: true }), fort = r.includes(1);
    if (fort) {
      const touche: [number, number] = [0, 0], bat = [-9, -9];
      void j.dire("plafond_fort.0", "joie", "montre").catch(() => 0);
      j.tous({ t: "cogne", dit: "Plus fort que lui !", mot: "BOUM" });
      j.ecoute = (i, a) => {
        if (a.r !== "toc") return;
        touche[i]++, (bat[i] = j.temps), (m.choc = min(1, m.choc + 0.35)), j.sono.jouer("poc", { ...son(i), vol: 0.8 });
      };
      const vieux = etat.saute;
      j.rappel = (g) => DEUX.forEach((i) => {
        const x = CX + (i ? 240 : -240), q = max(0, 1 - (j.temps - bat[i]) * 5);
        tete(g, j.nom(i), x, 640 - q * 46, 92 + q * 12, { t: j.scene.t, joie: 0.9 }), write(g, String(touche[i]), x, 790, { size: 70, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      });
      j.compte(5, true);
      await j.jusqua(() => false, 5.5);
      j.compte(null), (j.ecoute = null), (j.rappel = null), (etat.saute = vieux);
      const [a, b] = touche;
      await j.dire("voisin_vexe.0");
      await quitte(j, m);
      // The lazy one pays for the noise of the other.
      return a === b ? [{ k: "marcel", n: 1 }] : [{ k: "un", i: a < b ? 0 : 1, n: 1 }];
    }
    Object.assign(etat, { tient: undefined, joie: 0.6, bras: [0.3, 0.5] });
    j.sono.jouer("bon");
    await j.dire("voisin_pardon.0");
    await j.dire("plafond_excuse.0", "tendre");
    await quitte(j, m);
    return [];
  }
  if (pas === 1) {
    const n = j.tire("lettre", DIT_GAGS.voisin_lettre), REP = [["Désolés. On chuchotera", "Fermez vos oreilles", "Venez, il reste une chaise", "Le flamant dit : pouet"], ["Pardon, monsieur le lustre", "Qu’il apprenne à danser", "On l’invite, votre lustre", "Quel lustre ? Quel voisin ?"], ["C’était la télé. Pardon", "Notez, notez", "C’est Astérion. Montez le voir", "Meuh"]][n];
    let ouvre = Infinity, reponse = -1, scelle = -9;
    seul(j, 330, 0.95);
    mur(j, "Du courrier !");
    j.sono.jouer("papier");
    j.tableau((g, u) => {
      const k = smooth(u * 1.4), o = smooth((j.temps - ouvre) * 1.6), r = reponse >= 0 ? smooth((j.temps - scelle) * 1.4) : 0;
      g.save(), g.translate(CX + 40, lerp(980, 430, k)), g.rotate(-0.03 + (1 - k) * 0.4);
      if (o < 0.5) {
        g.fillStyle = "rgba(0,0,0,.35)", box(g, -210 + 6, -130 + 12, 420, 260, 14), g.fill();
        g.fillStyle = "#efe2c4", box(g, -210, -130, 420, 260, 14), g.fill();
        g.strokeStyle = "#c9b48a", (g.lineWidth = 6), g.beginPath(), g.moveTo(-204, -122), g.lineTo(0, 24), g.lineTo(204, -122), g.stroke();
        g.fillStyle = "#c0304a", disc(g, 0, 20, 34), g.fill(), write(g, "P", 0, 24, { size: 40, color: "#ffd9df" });
      } else {
        const s = smooth(o * 2 - 1);
        g.scale(1, max(0.02, s));
        g.fillStyle = "rgba(0,0,0,.35)", g.fillRect(-392, -316, 800, 650), (g.fillStyle = "#fffaf0"), g.fillRect(-400, -330, 800, 650);
        g.fillStyle = "rgba(90,140,220,.25)";
        for (let i = 0; i < 9; i++) g.fillRect(-400, -238 + i * 62, 800, 3);
        write(g, DIT_GAGS.voisin_lettre[n], 0, -20, { w: 690, size: 43, rows: 8, color: "#2a3f7a", lead: 1.42 });
      }
      if (r) g.save(), g.translate(20, 210), g.rotate(-0.06), g.scale(lerp(1.6, 1, r), lerp(1.6, 1, r)), (g.globalAlpha = r), pastille(g, REP[reponse], 0, 0, "#ff5d8f", "#fff6e2", 50), g.restore(), (g.globalAlpha = 1);
      g.restore();
    });
    await j.attendre(1);
    await j.dire(j.une("plafond_lettre"), "doute", "montre");
    ouvre = j.temps, j.sono.jouer("papier", { rate: 1.2 });
    await j.attendre(0.9);
    await j.dire(`voisin_lettre.${n}`);
    const got = await choisir(j, "On lui répond quoi ?", REP, 25), l = got.filter((x) => x >= 0);
    if (!l.length) l.push(pick([0, 1, 2, 3]));
    if (l.length > 1 && l[0] !== l[1]) await j.dire("plafond_double.0", "joie", "rit"), (reponse = l.includes(1) ? 1 : l.includes(3) ? 3 : max(...l));
    else reponse = l[0];
    scelle = j.temps, j.sono.jouer("adjuge", { vol: 0.7 }), (j.scene.secousse = 0.2);
    await j.attendre(1.3);
    const m = chezLui(j, () => ({ table: true, tient: "stylo", x: 1240, bras: [0.6, 1.1], joie: [0.4, -1, 0.8, -0.2][reponse] }));
    await j.attendre(1);
    await j.dire(`voisin_repond.${reponse}`);
    await quitte(j, m);
    return got[0] === got[1] ? [{ k: "marcel", n: 1 }] : [{ k: "vous", n: 1 }];
  }
  if (pas === 2) {
    // He wanted to make them stop. The floor stopped first.
    Object.assign(etat, { lit: false, x: 1000, joie: -1, bras: [2.2, 2.2] as [number, number] });
    let agite = 0;
    mur(j, "Vous entendez ?");
    const m = chezLui(j, () => etat, (g) => {
      if (etat.troue) jambe(g, 1000 + (t.jambe === 2 ? 4 * sin(j.scene.t * 30) : 0), PLANCHER + 32, 1.1, j.scene.t, t.jambe ?? 0, agite);
    });
    await j.attendre(0.9);
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 9; k++) (etat.saute = 86 * sin((k / 9) * PI)), await j.attendre(0.045);
      etat.saute = 0, boum(j, m);
      await j.attendre(0.16);
    }
    for (let k = 0; k < 8; k++) (etat.saute = 128 * sin((k / 12) * PI)), await j.attendre(0.045);
    Object.assign(etat, { troue: true, buste: true, saute: 0, bras: [1.3, 1.3], joie: -0.8 });
    boum(j, m, 1), j.sono.jouer("vitre", { vol: 0.5, rate: 0.7 }), j.sono.jouer("craque");
    j.scene.secousse = 1, j.scene.eclat(1000, PLANCHER + 40, "#fffaf0", 40, 560);
    j.marcel.humeur = "choc";
    await j.attendre(0.9);
    await j.dire("voisin_coince.0");
    await j.dire("plafond_jambe.0", "choc", "montre");
    const got = await choisir(j, "Cette jambe…", ["On tire", "On pousse", "On chatouille", "On accroche sa veste"], 18), l = got.filter((x) => x >= 0), q = l.length ? (l.length > 1 && l[0] !== l[1] ? pick(l) : l[0]) : 2;
    t.jambe = q + 1, (agite = q === 2 ? 1.4 : 0.8);
    j.sono.jouer(q === 0 ? "pop" : q === 1 ? "badum" : q === 2 ? "rires" : "glisse"), (m.choc = 0.6);
    if (q === 2) etat.joie = 1;
    await j.dire(`voisin_jambe.${q}`);
    agite = 0;
    await j.dire(j.une("plafond_reste"), "doute");
    await quitte(j, m);
    accroche(j, t);
    return got[0] === got[1] ? [{ k: "marcel", n: 1 }] : [];
  }
  if (pas === 3) return rythme(j, t);
  // --- The whole of him.
  const la = { x: CX + 20, y: 840, tombe: 0, danse: false, dehors: 0 };
  seul(j, 330, 0.95), (t.jambe = undefined), (t.trou = true);
  mur(j, "Ça craque…");
  j.tableau((g) => {
    if (la.danse) rayons(g, la.x, 560, 620, j.scene.t, j.tons.or, 0.13);
    if (!la.tombe) return;
    const u = j.temps - la.tombe, h = max(0, 1 - u * 2.6), b = la.danse ? sin(j.scene.t * 7.8) : 0, au = u < 1.5;
    if (u < 1.2) g.fillStyle = `rgba(255,250,240,${0.6 * (1 - u / 1.2)})`, disc(g, la.x, 820, 120 + u * 340, 60 + u * 60), g.fill();
    const pose: Pose = { parle: j.invite, joie: la.danse ? 1 : u < 4 ? -0.2 : 0.5, vers: -0.6, nu: true, bras: la.danse ? [1.7 + b * 0.7, 1.7 - b * 0.7] : au ? [1.5, 1.5] : [0.25, 0.3], pied: la.danse ? [max(0, b) * 46, max(0, -b) * 46] : la.dehors ? [max(0, sin(j.scene.t * 9)) * 26, max(0, -sin(j.scene.t * 9)) * 26] : [0, 0], penche: la.danse ? b * 0.12 : au ? 0.12 * sin(u * 16) * exp(-u * 2) : 0 };
    plafond(g, la.x + la.dehors, la.y - h * h * 900, 1.12, j.scene.t, pose);
  });
  j.seuls = true;
  j.sono.jouer("craque"), await j.attendre(0.8);
  j.sono.jouer("craque", { rate: 0.8 }), (j.scene.secousse = 0.4), await j.attendre(0.7);
  la.tombe = j.temps, accroche(j, t);
  await j.attendre(0.36);
  j.sono.jouer("boum"), j.sono.jouer("vitre", { vol: 0.4, rate: 0.6 }), (j.scene.secousse = 1.2), j.scene.eclat(la.x, 800, "#fffaf0", 40, 620);
  j.marcel.humeur = "choc";
  await j.attendre(1);
  await j.dire(j.une("plafond_tombe"), "choc", "montre");
  await j.dire("voisin_arrive.0");
  await j.dire(j.une("voisin_avoue"));
  void j.dire("plafond_invite.0", "tendre").catch(() => 0);
  const r = await choisir(j, "Monsieur Plafond, on…", ["Le garde un peu", "Le remonte"], 16, { oui: true });
  if (r.includes(0)) {
    la.danse = true, j.sono.musique("danse"), j.scene.fete(CX, 300, 90);
    const voix = j.dire("voisin_danse.0", "joie", "danse");
    j.tous({ t: "cogne", dit: "Faites-le danser !", mot: "Hop" });
    let hop = 0;
    j.ecoute = (i, a) => {
      if (a.r !== "toc") return;
      if (++hop % 8 === 0) j.scene.fete(CX + (i ? 260 : -260), 420, 20);
      j.sono.jouer("pop", { ...son(i), vol: 0.5, rate: 0.9 + (hop % 6) * 0.1 });
    };
    await voix;
    j.marcel.fait("danse");
    await j.attendre(5.5);
    j.ecoute = null, (la.danse = false), j.sono.musique("apero"), j.sono.jouer("applaudit", { vol: 0.7 });
  } else await j.dire("voisin_reste.0"), await j.attendre(0.3);
  mur(j, "Bonne nuit, voisin");
  await j.dire(j.une("voisin_part"));
  for (let k = 0; k < 20; k++) (la.dehors = (k / 20) ** 1.3 * 900), k % 4 === 0 && j.sono.jouer("poc", { vol: 0.4, pan: 0.3 + k * 0.03 }), await j.attendre(0.07);
  await j.dire(j.une("plafond_adieu"), "tendre");
  return [{ k: "tous", n: 1 }];
}
/** He is bored, up there: he kicks, and it goes back to him from the two of you. Left and right. */
async function rythme(j: Jeu, t: Trame): Promise<Sort[]> {
  // When, in beats, and whose side.
  const AIRS: [number, Qui][][] = [[[0, 0], [1, 1], [2, 0], [3, 1]], [[0, 0], [0.5, 0], [1.5, 1], [2.5, 1], [3, 0]], [[0, 1], [0.5, 1], [1, 0], [2, 1], [2.5, 0], [3, 0]], [[0, 0], [1, 1], [1.5, 1], [2, 0], [3, 0], [3.5, 1]], [[0, 0], [0.75, 1], [1.5, 0], [2.5, 1], [3, 1], [3.5, 0]]];
  const B = 0.62, l = [AIRS[0], ...shuffle(AIRS.slice(1)).slice(0, 2)], score: (boolean | null)[] = [null, null, null], bat: [number, number] = [-9, -9];
  let air = l[0], phase: "ecoute" | "vous" | "" = "", de = 0, coup = -9, frappes: [number, Qui][] = [];
  const x0 = 720, pasX = 640 / 4, quoi = t.jambe ?? 0;
  t.jambe ??= 0, (j.scene.plafond = null);
  mur(j, "Écoutez là-haut");
  j.scene.place = { x: 300, y: 834, k: 0.86 };
  j.tableau((g, u) => {
    const T = j.scene.t, k = max(0, 1 - (j.temps - coup) * 6), now = (j.temps - de) / B;
    g.save(), g.translate(CX, 16 - (1 - smooth(u * 2)) * 300), jambe(g, 0, 0, 1.25, T, quoi, 0.1 + k * 0.9), g.restore();
    score.forEach((s, i) => ((g.fillStyle = s === null ? "rgba(255,255,255,.2)" : s ? j.tons.frais : j.tons.vif), disc(g, CX + (i - 1) * 46 + 330, 96, s === null ? 9 : 14), g.fill()));
    // Two lines, one each; the notes are where one must strike.
    DEUX.forEach((i) => {
      const y = 470 + i * 150, q = max(0, 1 - (j.temps - bat[i]) * 5);
      g.fillStyle = "rgba(0,0,0,.34)", box(g, x0 - 56, y - 56, 4 * pasX + 72, 112, 56), g.fill();
      tete(g, j.nom(i), x0 - 116, y, 52 + q * 10, { t: T, joie: 0.4 + q * 0.6 });
      air.filter(([, w]) => w === i).forEach(([b]) => {
        const hit = phase === "vous" && frappes.some(([f, w]) => w === i && abs(f - b * B) < 0.3), joue = phase === "ecoute" && now >= b;
        g.fillStyle = hit ? j.tons.frais : joue ? j.tons.or : "rgba(255,255,255,.26)", disc(g, x0 + b * pasX, y, 27 + (joue ? 12 * max(0, 1 - (now - b) * 2) : 0) + (hit ? 4 : 0)), g.fill();
      });
    });
    if (phase) {
      const px = x0 + clamp(now, -0.3, 4) * pasX;
      g.strokeStyle = "rgba(255,241,214,.85)", (g.lineWidth = 7), (g.lineCap = "round"), g.beginPath(), g.moveTo(px, 404), g.lineTo(px, 686), g.stroke();
    }
    write(g, phase === "vous" ? "À vous !" : "Écoutez…", CX + 30, 760, { size: 70, color: phase === "vous" ? j.tons.or : j.tons.texte, shade: "rgba(0,0,0,.45)" });
  });
  j.seuls = true;
  await j.dire(j.une("plafond_rythme"), "doute", "montre");
  for (let n = 0; n < 3; n++) {
    air = l[n], (frappes = []), (phase = "ecoute"), (de = j.temps + 0.7);
    j.tous({ t: "cogne", dit: "Chacun sa ligne", mot: "Toc", repos: true });
    for (const [b, w] of air) await j.jusqua(() => j.temps >= de + b * B), (coup = bat[w] = j.temps), j.sono.jouer("poc", { vol: 1, rate: w ? 1.25 : 0.85, pan: w ? 0.4 : -0.4 });
    await j.attendre(B * 1.4);
    phase = "vous", (de = Infinity);
    j.tous({ t: "cogne", dit: "À vous !", mot: "Toc" });
    j.temoin = () => ({ k: "rythme", air, B, phase, de });
    j.ecoute = (i, a) => {
      if (a.r !== "toc") return;
      // The first knock starts the clock: nobody has to guess when to begin.
      if (de === Infinity) de = j.temps;
      frappes.push([j.temps - de, i]), (bat[i] = coup = j.temps);
      j.sono.jouer("poc", { vol: 0.9, rate: i ? 1.25 : 0.85, pan: i ? 0.4 : -0.4 });
    };
    await j.jusqua(() => de < Infinity && j.temps > de + (air[air.length - 1][0] + 1) * B, 11);
    j.ecoute = null;
    const libres = frappes.slice();
    const bons = air.filter(([b, w]) => {
      const k = libres.findIndex(([f, q]) => q === w && abs(f - b * B) < 0.3);
      return k >= 0 && libres.splice(k, 1);
    }).length;
    score[n] = bons >= air.length - (n ? 2 : 1) && libres.length < 3;
    phase = "", j.sono.jouer(score[n] ? "bon" : "faux", { vol: 0.8 }), DEUX.forEach((i) => j.signe(i, score[n] ? "oui" : "non"));
    j.joie = score[n] ? [1, 1] : [-0.5, -0.5];
    await j.attendre(0.8);
  }
  j.temoin = null;
  const ok = score.filter(Boolean).length > 1;
  mur(j, ok ? "Quel groupe !" : "Euh…");
  if (ok) j.sono.jouer("applaudit", { vol: 0.6 }), j.scene.fete(CX, 300, 60);
  await j.dire(ok ? j.une("voisin_bravo") : "voisin_rate.0");
  j.tableau(null), accroche(j, t);
  return ok ? [{ k: "marcel", n: 2 }] : [{ k: "vous", n: 1 }];
}

// --- The pizza -----------------------------------------------------------------------------------------
async function commande(j: Jeu, t: Trame): Promise<Sort[]> {
  let pris: [number, number] = [-1, -1], tombe = [Infinity, Infinity, Infinity];
  const MOI = { mot: "Des anchois", dit: "", miam: "poisson" as const };
  seul(j, 300, 0.95);
  mur(j, "Marcel a faim");
  j.tableau((g, u) => {
    const k = back(u * 1.6), T = j.scene.t;
    g.save(), g.translate(CX + 30, 430), g.scale(max(0.01, k), max(0.01, k) * 0.92);
    g.fillStyle = "rgba(0,0,0,.35)", disc(g, 8, 26, 316, 300), g.fill(), (g.fillStyle = "#e9e4ee"), disc(g, 0, 0, 312, 296), g.fill();
    pizza(g, 0, 0, 272, T, 8, [...DEUX.filter((i) => pris[i] >= 0 && j.temps > tombe[i]).map((i) => ({ k: GARNITURES[pris[i]], u: j.temps - tombe[i] })), ...(j.temps > tombe[2] ? [{ k: MOI, u: j.temps - tombe[2] }] : [])]);
    g.restore();
    const der = [0, 1, 2].filter((i) => j.temps > tombe[i]).pop();
    if (der !== undefined) pastille(g, der === 2 ? MOI.mot : GARNITURES[pris[der]].mot, CX + 30, 764, j.tons.or, j.tons.nuit, 46);
  });
  j.seuls = true;
  void j.dire(j.une("pizza_faim"), "tendre", "montre").catch(() => 0);
  const choix: [number[], number[]] = [[], []];
  for (let k = 0; k < 8; k++) choix[k % 2].push(j.tire("garniture", GARNITURES));
  j.fait = [false, false];
  DEUX.forEach((i) => j.montre(i, { t: "choix", dit: "Sur la pizza, je veux…", options: choix[i].map((n) => GARNITURES[n].mot) }));
  j.ecoute = (i, r) => {
    if (r.r !== "choix" || pris[i] >= 0 || choix[i][r.i] === undefined) return;
    pris[i] = choix[i][r.i], (j.fait[i] = true), j.change(i, { pris: r.i }), j.sono.jouer("pop", son(i));
  };
  await j.jusqua(() => pris[0] >= 0 && pris[1] >= 0, 25);
  j.ecoute = null;
  pris = DEUX.map((i) => (pris[i] >= 0 ? pris[i] : pick(choix[i]))) as [number, number];
  t.garn = pris, (t.parts = 8), (j.fait = [false, false]);
  j.sono.tais();
  mur(j, "Il appelle…");
  j.marcel.fait("phone"), j.sono.jouer("bip"), j.sono.jouer("bip", { apres: 0.4 });
  await j.attendre(1);
  await j.dire(j.une("pizza_allo"), "fier");
  // In no order: whose idea it was remains to be seen.
  const o = random() < 0.5 ? DEUX : ([1, 0] as Qui[]);
  for (const [k, i] of o.entries()) {
    if (k) await j.dire("pizza_avec.0", "fier");
    tombe[i] = j.temps + 0.2, j.sono.jouer("splatch", { apres: 0.55, vol: 0.6 });
    await j.dire(`garniture.${pris[i]}`, k ? "doute" : "choc");
  }
  tombe = [tombe[0], tombe[1], j.temps + 0.2], j.sono.jouer("splatch", { apres: 0.55, vol: 0.6 });
  await j.dire("pizza_moi.0", "choc");
  j.marcel.raccroche();
  return [];
}
/** A call from somewhere else: him on one side, that place on the other. */
function appel(j: Jeu, ou: number, extra?: (g: G, u: number) => void) {
  j.scene.place = { x: 300, y: 822, k: 0.98 };
  j.marcel.fait("phone");
  j.tableau((g, u) => {
    const k = back(u * 1.8);
    g.save(), g.translate(CX + 60, 370), g.scale(max(0.01, k), max(0.01, k)), g.rotate(0.012);
    cadre(g, -430, -290, 860, 580, () => (g.save(), g.scale(1.34, 1.34), perduOu(g, ou, j.scene.t, j.invite), g.restore()), 40);
    g.restore();
    extra?.(g, u);
  });
  j.seuls = true;
}
async function perdu(j: Jeu, t: Trame): Promise<Sort[]> {
  const n = j.tire("perdu", DIT_GAGS.livreur_perdu);
  j.tableau(null), mur(j, "Ça sonne");
  j.sono.jouer("sonnerie");
  await j.attendre(1.9);
  appel(j, n);
  await j.dire(`livreur_perdu.${n}`);
  const got = await choisir(j, "Marcel lui dit…", ["Tout droit !", "Demandez votre chemin", "Suivez l’odeur de Marcel", "Ne bougez plus"], 18), l = got.filter((x) => x >= 0), q = l.length ? pick(l) : 0;
  mur(j, ["Tout droit !", "Demandez !", "Suivez l’odeur !", "Ne bougez plus !"][q]);
  await j.dire(`livreur_suit.${q}`);
  if (q === 3) t.parts = max(1, (t.parts ?? 8) - 1);
  j.marcel.raccroche(), j.sono.jouer("pop", { rate: 0.6 });
  await j.dire(j.une("pizza_attente"), "doute", "secoue");
  return got[0] === got[1] && got[0] >= 0 ? [{ k: "marcel", n: 1 }] : [];
}
/** Streets, hens, and one scooter with two drivers. */
async function guide(j: Jeu, t: Trame): Promise<Sort[]> {
  const L = 8, Hh = 5, S = 34, x0 = 560, y0 = 196, dx = 128, dy = 132, px = (c: number) => x0 + c * dx, py = (r: number) => y0 + r * dy, axe = pick(DEUX);
  // Works, here and there; there is always a way round.
  const ferme = new Set<string>(), lien = (a: number, b: number) => [min(a, b), max(a, b)].join("-"), id = (c: number, r: number) => r * L + c, sorties = (n: number) => [0, 1, 2, 3].filter((d) => va(n, d) !== n);
  function va(n: number, d: number) {
    const c = n % L, r = floor(n / L), q = c + [0, 1, 0, -1][d], s = r + [-1, 0, 1, 0][d], m = id(q, s);
    return q < 0 || s < 0 || q >= L || s >= Hh || ferme.has(lien(n, m)) ? n : m;
  }
  const depart = id(0, Hh - 1), but = id(L - 1, 0), chemin = () => {
    const vus = new Map([[depart, 0]]), file = [depart];
    for (const n of file) for (let d = 0; d < 4; d++) { const m = va(n, d); if (!vus.has(m)) vus.set(m, vus.get(n)! + 1), file.push(m); }
    return vus.get(but) ?? 99;
  };
  for (let k = 0; k < 60 && ferme.size < 11; k++) {
    const n = floor(random() * L * Hh), d = pick([1, 2]), m = va(n, d), s = lien(n, m);
    if (m === n || n === depart || m === but) continue;
    ferme.add(s);
    if (chemin() > 15 || sorties(n).length < 2 || sorties(m).length < 2) ferme.delete(s);
  }
  let ici = depart, vx = px(0), vy = py(Hh - 1), sens = 1, bloque = 0, choc = -9, arrive = -9, bouge = -9;
  const poules = [0, 1, 2, 3].map(() => { let n = 0; do n = floor(random() * L * Hh); while (n === depart || n === but || (n % L) + (Hh - 1 - floor(n / L)) < 3); return { n, x: px(n % L), y: py(floor(n / L)), a: j.temps + random() * 2, d: 1 }; });
  j.scene.place = { x: 226, y: 834, k: 0.84 };
  let avant = j.temps;
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.05), T = j.scene.t;
    avant = j.temps;
    const k = smooth(u * 1.8);
    g.save(), g.translate(0, (1 - k) * 700);
    g.fillStyle = "rgba(0,0,0,.4)", box(g, x0 - 92, y0 - 78, (L - 1) * dx + 196, (Hh - 1) * dy + 172, 40), g.fill();
    g.fillStyle = "#6fae6a", box(g, x0 - 98, y0 - 90, (L - 1) * dx + 196, (Hh - 1) * dy + 172, 40), g.fill();
    g.strokeStyle = "#565b72", (g.lineWidth = 44), (g.lineCap = "round"), (g.lineJoin = "round"), g.beginPath();
    for (let r = 0; r < Hh; r++) g.moveTo(px(0), py(r)), g.lineTo(px(L - 1), py(r));
    for (let c = 0; c < L; c++) g.moveTo(px(c), py(0)), g.lineTo(px(c), py(Hh - 1));
    g.stroke();
    g.strokeStyle = "rgba(255,241,214,.5)", (g.lineWidth = 4), g.setLineDash([12, 16]), g.stroke(), g.setLineDash([]);
    // Roofs, trees, a pond.
    for (let r = 0; r < Hh - 1; r++) for (let c = 0; c < L - 1; c++) {
      const x = px(c) + dx / 2, y = py(r) + dy / 2, q = (c * 7 + r * 13) % 6;
      if (q === 4) g.fillStyle = "#5cc9ff", disc(g, x, y, 31, 27), g.fill(), (g.fillStyle = "rgba(255,255,255,.5)"), disc(g, x - 9, y - 8, 9, 4), g.fill();
      else if (q === 2) for (const [a, b] of [[-15, -12], [16, -6], [-2, 16]]) g.fillStyle = "#3f8f4a", disc(g, x + a, y + b, 17), g.fill(), (g.fillStyle = "#58ac5e"), disc(g, x + a - 4, y + b - 5, 10), g.fill();
      else g.fillStyle = "rgba(0,0,0,.22)", box(g, x - 28, y - 24, 64, 58, 5), g.fill(), (g.fillStyle = ["#e2584a", "#d98a3a", "#8a55b8", "#3a86ff", "#c0486e", "#e2584a"][q]), box(g, x - 32, y - 30, 64, 58, 5), g.fill(), (g.fillStyle = "rgba(255,255,255,.22)"), g.fillRect(x - 32, y - 30, 64, 28), (g.fillStyle = "#5b341f"), g.fillRect(x + 10, y - 22, 12, 12);
    }
    for (const s of ferme) {
      const [a, b] = s.split("-").map(Number), x = (px(a % L) + px(b % L)) / 2, y = (py(floor(a / L)) + py(floor(b / L))) / 2;
      g.save(), g.translate(x, y), g.fillStyle = "#1d0a22", box(g, -30, -13, 60, 26, 5), g.fill(), g.beginPath(), g.rect(-28, -11, 56, 22), g.clip(), (g.fillStyle = "#ffd23f");
      for (let i = -3; i < 4; i++) g.beginPath(), g.moveTo(i * 20, 12), g.lineTo(i * 20 + 10, 12), g.lineTo(i * 20 + 24, -12), g.lineTo(i * 20 + 14, -12), g.fill();
      g.restore();
    }
    // Home: a pink light, and somebody dancing in it.
    const hx = px(L - 1), hy = py(0);
    rayons(g, hx, hy, 74 + 6 * sin(T * 4), T, "#ff5d8f", 0.5);
    g.fillStyle = "#ff5d8f", box(g, hx - 27, hy - 24, 54, 48, 8), g.fill(), (g.fillStyle = "#fff6e2"), g.beginPath(), g.moveTo(hx - 36, hy - 20), g.lineTo(hx, hy - 52), g.lineTo(hx + 36, hy - 20), g.fill(), (g.fillStyle = "#ffe36b"), box(g, hx - 11, hy - 10, 22, 34, 5), g.fill();
    for (const p of poules) {
      if (j.temps > p.a && arrive < 0) { const o = sorties(p.n), m = va(p.n, pick(o.length ? o : [0])); if (m !== but && m !== depart) p.n = m; p.a = j.temps + 1.3 + random() * 1.4; }
      const tx = px(p.n % L), ty = py(floor(p.n / L));
      if (abs(tx - p.x) > 2) p.d = tx > p.x ? 1 : -1;
      p.x += clamp(tx - p.x, -90 * dt, 90 * dt), (p.y += clamp(ty - p.y, -90 * dt, 90 * dt));
      poule(g, p.x, p.y, 27, T + p.n, p.d);
      if (arrive < 0 && j.temps > bloque && j.temps - choc > 1.6 && Math.hypot(p.x - vx, p.y - vy) < 42) {
        choc = j.temps, (bloque = j.temps + 1.3), (t.parts = max(1, (t.parts ?? 8) - 1));
        j.sono.jouer("couac"), j.sono.jouer("badum", { apres: 0.1 }), (j.scene.secousse = 0.4), DEUX.forEach((i) => j.signe(i, "non"));
        j.scene.eclat(vx, vy, "#fff", 22, 340);
        p.a = j.temps + 0.2;
        if (!j.sono.parole) void j.dire(j.une("livreur_poule")).catch(() => 0);
      }
    }
    const e = 1 - exp(-dt * 14);
    vx = lerp(vx, px(ici % L), e), (vy = lerp(vy, py(floor(ici / L)), e));
    const f = j.temps < bloque ? 0.3 * sin(j.temps * 26) : 0;
    g.save(), g.translate(vx, vy + 14), g.rotate(f), scooter(g, 0, 0, 0.36, T, abs(px(ici % L) - vx) + abs(py(floor(ici / L)) - vy) > 5 ? 1 : 0, sens), livreur(g, -8 * sens, -14, 0.17, T, { parle: 0, joie: j.temps < bloque ? -1 : 0.8 }), g.restore();
    g.restore();
    claque(g, "Cot !", vx, vy - 76, j.temps - choc, 74, "#ffe36b", 0.08, 0.8);
  });
  j.seuls = true, (j.horloge = 88);
  j.sono.musique("suspense");
  DEUX.forEach((i) => j.montre(i, { t: "fleches", axe: (i === axe ? 0 : 1) as 0 | 1, reste: S }));
  j.temoin = () => ({ k: "guide", ici, but, L, va, poules: poules.map((p) => p.n), axe });
  await j.dire("pizza_guide.0", "choc", "montre");
  j.compte(S);
  j.ecoute = (i, r) => {
    if (r.r !== "va" || arrive > 0 || j.temps < bloque || j.temps - bouge < 0.17 || (i === axe ? r.d % 2 !== 1 : r.d % 2 !== 0)) return;
    const m = va(ici, r.d);
    if (r.d % 2) sens = r.d === 1 ? 1 : -1;
    if (m === ici) return void j.sono.jouer("cran", { vol: 0.4, ...son(i) });
    ici = m, (bouge = j.temps), j.sono.jouer("roule", { vol: 0.25, rate: 1.7 });
    if (ici === but) arrive = j.temps;
  };
  await j.jusqua(() => arrive > 0, S);
  j.ecoute = j.temoin = null, j.compte(null);
  const ok = arrive > 0;
  j.sono.jouer(ok ? "gagne" : "perdu", { vol: 0.8 });
  mur(j, ok ? "Il arrive !" : "Il est où ?");
  if (ok) await j.attendre(0.4), j.scene.fete(px(L - 1), py(0), 60), await j.dire("livreur_la.0");
  else (t.parts = max(1, (t.parts ?? 8) - 2)), await j.dire("livreur_tard.0");
  j.sono.musique("apero");
  return ok ? [{ k: "marcel", n: 2 }] : [{ k: "vous", n: 1 }];
}
const PARIS = [8, 6, 4, 2, 1];
async function pari(j: Jeu, t: Trame): Promise<Sort[]> {
  j.tableau(null), mur(j, "Encore lui");
  j.sono.jouer("sonnerie");
  await j.attendre(1.9);
  appel(j, 0);
  t.parts = max(1, (t.parts ?? 8) - pick([1, 2, 2, 3]));
  await j.dire(j.une("livreur_mange"));
  j.marcel.raccroche();
  void j.dire("pizza_pari.0", "doute", "montre").catch(() => 0);
  const got = await choisir(j, "Combien de parts vont arriver ?", ["Huit. J’ai confiance", "Six", "Quatre", "Deux", "Une. Mordue"], 18);
  t.paris = got.map((x) => (x < 0 ? pick(PARIS) : PARIS[x])) as [number, number];
  j.tableau((g, u) => DEUX.forEach((i) => {
    const x = CX + (i ? 250 : -210), k = back(u * 2 - i * 0.25);
    if (k <= 0) return;
    pizza(g, x, 470, 178 * k, j.scene.t, t.paris![i]), tete(g, j.nom(i), x, 220, 74 * k, { t: j.scene.t, joie: 0.5 }), write(g, `${t.paris![i]}`, x, 730, { size: 110 * k, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
  }));
  j.seuls = true, mur(j, "C’est noté"), j.sono.jouer("adjuge", { vol: 0.6 });
  await j.attendre(2.2);
  return [];
}
async function arrivee(j: Jeu, t: Trame): Promise<Sort[]> {
  const parts = clamp(t.parts ?? 8, 1, 8), du: [number, number] = [0, 0], garn = (t.garn ?? [0, 1]).map((n) => GARNITURES[n]);
  let vient = 0, ouvre = Infinity, part = -9, feu = -9, tot = -1 as Qui | -1, roi = -1 as Qui | -1, sorti = 0, sauve = 0;
  seul(j, 300, 0.95);
  mur(j, "On sonne !");
  j.sono.jouer("sonnerie", { rate: 1.3 });
  await j.dire("pizza_sonne.0", "choc");
  vient = j.temps;
  j.tableau((g) => {
    const T = j.scene.t, k = smooth((j.temps - vient) * 0.9), o = smooth((j.temps - ouvre) * 1.8), s = smooth(sorti ? (j.temps - sorti) * 0.8 : 0), marche = (k < 1 || (s > 0 && s < 1)) && !!vient, p = sin(T * 10);
    livreur(g, lerp(lerp(1760, 1310, k), 1790, s), 846, 1.02, T, { parle: j.invite, joie: 0.7, vers: -0.7, tient: o > 0.1 ? undefined : "boite", bras: o > 0.1 ? [0.5, 0.3 + (s ? 0 : 1.9)] : [0.75, 0.75], pied: marche ? [max(0, p) * 30, max(0, -p) * 30] : [0, 0] });
    if (o <= 0.02) return;
    g.save(), g.translate(lerp(1220, 860, o), lerp(620, 470, o)), g.scale(lerp(0.3, 1, o), lerp(0.3, 1, o)), g.rotate(-0.03);
    g.fillStyle = "rgba(0,0,0,.4)", box(g, -262, -246, 540, 540, 14), g.fill(), (g.fillStyle = "#e9dcc3"), box(g, -270, -262, 540, 540, 14), g.fill(), (g.fillStyle = "#d9c7a4"), box(g, -250, -242, 500, 500, 8), g.fill();
    pizza(g, 0, 8, 226, T, parts, [...garn.map((x) => ({ k: x, u: 9 })), { k: { mot: "", dit: "", miam: "poisson" as const }, u: 9 }]);
    if (feu > 0 && roi < 0 && tot < 0) rayons(g, 0, 8, 330, T, "#ffe36b", 0.35);
    g.restore();
    if (part > 0) {
      write(g, `${parts} part${parts > 1 ? "s" : ""} !`, 860, 118, { size: 104 * max(0.01, back((j.temps - part) * 2.6)), color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      if (t.paris) DEUX.forEach((i) => {
        const x = 545 + i * 630, q = back((j.temps - part) * 2 - 0.5);
        if (q > 0) tete(g, j.nom(i), x, 700, 62 * q, { t: T, joie: abs(t.paris![i] - parts) <= abs(t.paris![1 - i] - parts) ? 1 : -0.8 }), write(g, `${t.paris![i]}`, x, 806, { size: 62, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
      });
    }
    claque(g, tot >= 0 ? "Trop tôt !" : "Mienne !", 930, 300, tot >= 0 || roi >= 0 ? j.temps - max(feu, 0) - sauve : -1, 150, tot >= 0 ? j.tons.vif : "#ffe36b");
    if (roi >= 0) tete(g, j.nom(roi as Qui), 860, 600, 110, { t: T, joie: 1 });
  });
  j.seuls = true;
  for (let i = 0; i < 3; i++) j.sono.jouer("poc", { apres: i * 0.35, vol: 0.4, pan: 0.7 - i * 0.15 });
  await j.attendre(1.2);
  await j.dire(j.une("livreur_arrive"));
  await j.dire("pizza_ouvre.0", "doute", "montre");
  ouvre = j.temps, j.sono.jouer("grince", { vol: 0.6 });
  await j.attendre(1);
  part = j.temps, j.sono.jouer("revele");
  await j.attendre(1.6);
  if (t.paris) {
    const e = t.paris.map((x) => abs(x - parts));
    if (e[0] !== e[1]) du[e[0] > e[1] ? 0 : 1]++, j.signe(e[0] > e[1] ? 0 : 1, "non"), j.sono.jouer("bon");
    await j.attendre(1);
  }
  // The best one goes to whoever is quick, not to whoever is hungry.
  part = -9;
  j.tous({ t: "stop", mot: "Ma part !" });
  j.ecoute = (i, r) => {
    if (r.r !== "stop" || tot >= 0 || roi >= 0) return;
    if (feu < 0) (tot = i), (feu = j.temps);
    else (roi = i), (sauve = j.temps - feu);
  };
  j.temoin = () => ({ k: "part", feu });
  await Promise.race([j.dire(j.une("pizza_derniere"), "doute"), j.jusqua(() => tot >= 0)]);
  if (tot < 0) await j.jusqua(() => tot >= 0, 0.5 + random() * 2.2);
  if (tot < 0) feu = j.temps, j.sono.jouer("gong"), void j.dire("pizza_top.0", "choc", "montre").catch(() => 0), DEUX.forEach((i) => j.signe(i, "toc")), await j.jusqua(() => roi >= 0, 6);
  j.ecoute = j.temoin = null;
  const T = tot as number, R = roi as number;
  if (T >= 0) j.sono.tais(), du[T]++, j.sono.jouer("faux"), await j.dire("pizza_tot.0", "joie", "rit");
  else if (R >= 0) du[1 - R]++, j.sono.jouer("croque"), j.sono.jouer("bon"), j.scene.fete(860, 400, 60), (j.joie[R] = 1), (j.joie[1 - R] = -0.7), await j.attendre(1.3);
  mur(j, "Bon appétit");
  void j.attendre(0.6).then(() => (sorti = j.temps)).catch(() => 0);
  await j.dire(j.une("livreur_part"));
  await j.dire(j.une("pizza_fin"), "tendre");
  return [...DEUX.filter((i) => du[i]).map((i): Sort => ({ k: "un", i, n: du[i] })), { k: "marcel", n: 1 }];
}

// --- His messages --------------------------------------------------------------------------------------
async function textos(j: Jeu): Promise<Sort[]> {
  const x = TEXTOS[j.tire("texto", TEXTOS)], bulles: Bulle[] = [], decale = { y: 0 };
  let ecrit = false, note = 0;
  j.scene.place = { x: 400, y: 822, k: 1 };
  j.tableau((g, u) => {
    const k = smooth(u * 1.8);
    g.save(), g.translate(1080, 440 + (1 - k) * 700), g.rotate(0.02 + (1 - k) * 0.2 + 0.006 * sin(u * 1.4)), mobile(g, 0, 0, 640, 800, x.qui, x.c, x.rond, bulles, j.temps, ecrit, decale), g.restore();
  });
  j.seuls = true;
  j.temoin = () => ({ k: "textos", bulles });
  mur(j, "Un message !");
  const bip = () => (j.sono.jouer("bip", { vol: 0.5, rate: 1.5 }), j.sono.jouer("bip", { vol: 0.5, rate: 2, apres: 0.12 })), recu = async (mot: string) => {
    ecrit = true, await j.attendre(min(1.5, 0.5 + mot.length * 0.022)), (ecrit = false), bulles.push({ mot, moi: false, de: j.temps }), j.sono.jouer("pop", { vol: 0.6, rate: 0.8 });
    await j.attendre(min(2.2, 0.55 + mot.length * 0.036));
  };
  bip(), (j.marcel.regard = { x: 700, y: -330 });
  await j.attendre(0.5);
  await j.dire(j.une("texto_bip"), "doute");
  let pire = 0;
  for (const p of x.pas) {
    for (const m of p.lui) await recu(m);
    // Not always in the same order: the good one is not a place.
    const o = shuffle([0, 1, 2]), got = await choisir(j, "Marcel répond…", o.map((i) => p.choix[i][0]), 22), l = got.filter((q) => q >= 0).map((q) => p.choix[o[q]]);
    if (!l.length) l.push(pick(p.choix));
    const diff = l.length > 1 && l[0] !== l[1], r = l.reduce((a, b) => (b[2] < a[2] ? b : a));
    if (diff && pire++ < 1) await j.dire("texto_pas.0", "joie", "rit");
    note += r[2];
    mur(j, "Envoyé");
    bulles.push({ mot: r[0], moi: true, de: j.temps }), j.sono.jouer("glisse", { vol: 0.5, rate: 1.6 });
    j.marcel.humeur = r[2] > 0 ? "fier" : r[2] ? "choc" : "doute";
    await j.attendre(1.1);
    await recu(r[1]);
  }
  const ok = note > 0;
  await recu(ok ? x.bien : x.mal);
  j.sono.jouer(ok ? "gagne" : "perdu", { vol: 0.7 }), DEUX.forEach((i) => j.signe(i, ok ? "oui" : "non"));
  if (ok) j.scene.fete(400, 300, 50);
  await j.dire(j.une(ok ? "texto_bien" : "texto_mal"), ok ? "tendre" : "choc");
  j.temoin = null, (j.marcel.regard = { x: 400, y: -300 });
  return ok ? [{ k: "marcel", n: 2 }] : [{ k: "vous", n: 1 }];
}

// --- The word one may not say --------------------------------------------------------------------------
const panneau = (g: G, j: Jeu, mot: string, u: number, y = 430) => {
  const k = u < 0.18 ? lerp(2.4, 1, smooth(u / 0.18)) : 1;
  g.save(), g.translate(CX + 40, y), g.rotate(-0.05), g.scale(k, k), (g.globalAlpha = min(1, u * 9));
  g.font = "400 150px Shrikhand, serif";
  const s = min(150, (150 * 720) / max(720, g.measureText(mot).width)), w = max(420, (g.measureText(mot).width * s) / 150 + 190);
  g.fillStyle = "rgba(0,0,0,.4)", box(g, -w / 2 + 8, -122, w, 272, 34), g.fill(), (g.fillStyle = "#fffaf0"), box(g, -w / 2, -136, w, 272, 34), g.fill();
  g.strokeStyle = j.tons.vif, (g.lineWidth = 17), box(g, -w / 2 + 17, -119, w - 34, 238, 24), g.stroke();
  write(g, mot, 0, 8, { size: s, color: INK });
  // Crossed out, by somebody who means it.
  const v = smooth((u - 0.5) * 3);
  g.lineWidth = 19, (g.lineCap = "round"), g.beginPath(), g.moveTo(-w / 2 + 62, 66), v > 0 && (g.lineTo(lerp(-w / 2 + 62, w / 2 - 62, v), lerp(66, -58, v)), g.stroke());
  g.restore(), (g.globalAlpha = 1);
};
export const interdit = (t: Trame | undefined) => (t?.mot === undefined ? null : INTERDITS[t.mot].mot);
async function mot(j: Jeu, t: Trame, pas: number, dernier: boolean): Promise<Sort[]> {
  const nouveau = async (id: string) => {
    seul(j, 300, 0.95), mur(j, "Un mot interdit");
    await j.dire(id, "fier", "montre");
    const n = j.tire("interdit", INTERDITS, (x) => (!x.epice || j.epice) && x !== INTERDITS[t.mot ?? -1]);
    t.mot = n;
    j.sono.jouer("adjuge"), (j.scene.secousse = 0.4);
    j.tableau((g, u) => (write(g, "Mot interdit", CX + 40, 186, { size: 66, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), panneau(g, j, INTERDITS[n].mot, u)));
    j.tous({ t: "mur", mot: `Interdit : ${INTERDITS[n].mot}` });
    await j.attendre(0.5);
    await j.dire(`interdit_mot.${n}`, "joie");
    await j.attendre(0.5);
  };
  if (!pas || t.mot === undefined) return await nouveau(j.une("interdit_loi")), [];
  const m = INTERDITS[t.mot].mot, vu: [number, number] = [0, 0];
  let dit: [number, number] | null = null, de = 0;
  seul(j, 260, 0.9), mur(j, "L’heure des comptes");
  j.tableau((g, u) => {
    panneau(g, j, m, u + 1, 268);
    DEUX.forEach((i) => {
      const x = CX + 40 + (i ? 230 : -230), n = dit ? dit[i] : 0;
      if (dit) vu[i] = min(n, floor((j.temps - de) * 3));
      tete(g, j.nom(i), x, 590, 104 * max(0.01, back(u * 2 - i * 0.2)), { t: j.scene.t, joie: dit ? (n ? -0.8 : 0.9) : 0.1, oeil: dit ? 0 : i ? -0.7 : 0.7 });
      if (dit) write(g, vu[i] > 2 ? "3 +" : `${vu[i]}`, x, 780, { size: 110, color: n ? j.tons.vif : j.tons.frais, shade: "rgba(0,0,0,.5)" });
    });
  });
  j.seuls = true;
  void j.dire(j.une("interdit_compte"), "doute", "montre").catch(() => 0);
  const r = await choisir(j, `L’autre a dit « ${m} » combien de fois ?`, ["Jamais", "Une fois", "Deux fois", "Trois, au moins"], 20);
  j.sono.tais();
  dit = [max(0, r[1]), max(0, r[0])], (de = j.temps);
  for (let k = 1; k <= max(...dit); k++) j.sono.jouer("tic", { apres: k / 3 }), j.sono.jouer("poc", { apres: k / 3, vol: 0.5 });
  await j.attendre(max(...dit) / 3 + 0.8);
  const total = dit[0] + dit[1];
  await j.dire(total ? j.une("interdit_paye") : "interdit_zero.0", total ? "joie" : "doute", total ? "rit" : "secoue");
  if (!dernier) await nouveau(j.une("interdit_plus"));
  else t.mot = undefined;
  const plaf = j.mode === "nuage" ? 1 : 3, d = dit;
  return DEUX.filter((i) => d[i]).map((i): Sort => ({ k: "un", i, n: min(plaf, d[i]) }));
}

// --- Secret missions -----------------------------------------------------------------------------------
const enveloppe = (g: G, x: number, y: number, k: number, ouvre: number, c: string) => {
  g.save(), g.translate(x, y), g.scale(k, k);
  g.fillStyle = "rgba(0,0,0,.35)", box(g, -150, -88, 312, 204, 14), g.fill(), (g.fillStyle = c), box(g, -156, -100, 312, 204, 14), g.fill();
  g.fillStyle = "rgba(0,0,0,.16)", g.beginPath(), g.moveTo(-152, -96), g.lineTo(0, lerp(22, -190, ouvre)), g.lineTo(152, -96), g.fill();
  g.fillStyle = "#c0304a", disc(g, 0, lerp(14, -150, ouvre), 26), g.fill();
  g.restore();
};
async function missions(j: Jeu, t: Trame, pas: number): Promise<Sort[]> {
  if (pas < 2) {
    if (!t.secrets) {
      const ok = (x: (typeof SECRETS)[number]) => !x.epice || j.epice;
      t.secrets = [j.tire("secret", SECRETS, ok), j.tire("secret", SECRETS, ok)];
    }
    const lu: [boolean, boolean] = [false, false], s = t.secrets;
    seul(j, 300, 0.95);
    j.tableau((g, u) => {
      DEUX.forEach((i) => {
        const x = CX + 30 + (i ? 220 : -220), k = back(u * 2 - i * 0.25);
        if (k > 0) enveloppe(g, x, 470, k * 1.2, lu[i] ? 1 : 0, i ? "#5cc9ff" : "#ff9dbb"), tete(g, j.nom(i), x, 260, 74 * k, { t: j.scene.t, joie: lu[i] ? 0.9 : 0.1, oeil: (i ? 1 : -1) * 0.7 });
      });
      write(g, "Ultra secret", CX + 30, 706, { size: 88, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    });
    j.seuls = true;
    j.sono.jouer("papier");
    j.tous((i) => ({ t: "secret", dit: SECRETS[s[i]].dit }));
    j.ecoute = (i, r) => {
      if (r.r !== "ok" || lu[i]) return;
      lu[i] = j.fait[i] = true, j.sono.jouer("pop", son(i)), j.montre(i, { t: "mur", mot: "Pas un mot." });
    };
    const voix = j.dire(j.une(pas ? "mission_rappel" : "mission_donne"), "doute", "montre");
    await Promise.all([voix, j.jusqua(() => lu[0] && lu[1], pas ? 14 : 40)]);
    j.ecoute = null;
    await j.attendre(0.4), (j.fait = [false, false]);
    return [];
  }
  const s = t.secrets!, devine: [number, number] = [-1, -1], fait: [number, number] = [-1, -1], du: [number, number] = [0, 0], qui = { i: -1, de: 0, mot: "", c: "" };
  seul(j, 260, 0.9), mur(j, "Bas les masques");
  j.tableau((g, u) => {
    const i = qui.i;
    if (i < 0) {
      DEUX.forEach((q) => enveloppe(g, CX + 40 + (q ? 220 : -220), 470, 1.2 * max(0.01, back(u * 2 - q * 0.25)), 0, q ? "#5cc9ff" : "#ff9dbb"));
      return write(g, "Missions secrètes", CX + 20, 210, { size: 78, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    }
    const v = j.temps - qui.de, k = back(v * 2);
    tete(g, j.nom(i as Qui), CX + 40, 176, 84, { t: j.scene.t, joie: v > 2.4 ? (du[i] ? -0.7 : 1) : 0.1 });
    if (k > 0) {
      g.save(), g.translate(CX + 40, 480), g.rotate(-0.02), g.scale(k, k), (g.fillStyle = "rgba(0,0,0,.35)"), g.fillRect(-382, -176, 780, 380), (g.fillStyle = "#fffaf0"), g.fillRect(-390, -190, 780, 380);
      write(g, "Mission", 0, -136, { size: 38, color: "#b3243f" }), write(g, SECRETS[s[i]].dit, 0, 22, { w: 690, size: 58, rows: 4, color: INK }), g.restore();
    }
    claque(g, qui.mot, CX + 60, 728, v - 2.4, 128, qui.c, -0.06, 9);
  });
  j.seuls = true;
  await j.dire(j.une("mission_fin"), "fier", "montre");
  const o = DEUX.map((i) => {
    const vrai = s[autre(i)], l = [vrai];
    while (l.length < 3) { const n = floor(random() * SECRETS.length); if (!l.includes(n) && n !== s[i] && (!SECRETS[n].epice || j.epice)) l.push(n); }
    return shuffle(l);
  });
  j.fait = [false, false];
  DEUX.forEach((i) => j.montre(i, { t: "choix", dit: "La mission de l’autre ?", options: o[i].map((n) => SECRETS[n].dit) }));
  j.ecoute = (i, r) => {
    if (r.r !== "choix") return;
    if (devine[i] < 0 && o[i][r.i] !== undefined) devine[i] = o[i][r.i], j.sono.jouer("pop", son(i)), j.montre(i, { t: "choix", dit: `Et la tienne : ${SECRETS[s[i]].dit}`, options: ["Mission accomplie", "Pas du tout"], oui: true });
    else if (devine[i] >= 0 && fait[i] < 0 && r.i < 2) fait[i] = r.i ? 0 : 1, (j.fait[i] = true), j.sono.jouer("pop", son(i)), j.change(i, { pris: r.i });
  };
  j.compte(50);
  await j.jusqua(() => fait[0] >= 0 && fait[1] >= 0, 50);
  j.compte(null), (j.ecoute = null), (j.fait = [false, false]);
  mur(j, "Regardez le mur");
  for (const i of DEUX) {
    const vu = devine[autre(i)] === s[i], ok = fait[i] === 1;
    // Seen, it is worth nothing; done and unseen, it is a work of art.
    if (ok && !vu) du[autre(i)] += 2;
    else du[i]++;
    Object.assign(qui, { i, de: j.temps, mot: !ok ? "Pas faite" : vu ? "Grillé !" : "Réussie !", c: ok && !vu ? "#ffe36b" : j.tons.vif });
    j.sono.jouer("papier"), j.sono.jouer("roule", { apres: 0.9, vol: 0.5 });
    await j.attendre(2.4);
    j.sono.jouer(ok && !vu ? "gagne" : "perdu", { vol: 0.7 }), j.signe(i, ok && !vu ? "oui" : "non");
    if (ok && !vu) j.scene.fete(CX, 300, 60);
    await j.dire(!ok ? "mission_non.0" : j.une(vu ? "mission_vu" : "mission_oui"), ok && !vu ? "choc" : "joie", ok && !vu ? "applaudit" : "rit");
    await j.attendre(0.5);
  }
  const plaf = j.mode === "nuage" ? 1 : 3;
  return DEUX.filter((i) => du[i]).map((i): Sort => ({ k: "un", i, n: min(plaf, du[i]) }));
}

// --- Stories in five times, and things he has not forgotten -------------------------------------------
/** A thought, above his head. */
const pensee = (g: G, j: Jeu, u: number, draw: () => void) => {
  const k = back(u * 1.8), { bec } = j.scene;
  if (k <= 0) return;
  g.fillStyle = "rgba(255,250,240,.95)";
  disc(g, bec.x + 54, bec.y - 84, 13 * k), g.fill(), disc(g, bec.x + 104, bec.y - 126, 22 * k), g.fill();
  g.save(), g.translate(bec.x + 330, 300 + 6 * sin(u * 1.6)), g.scale(k, k);
  for (const [x, y, r] of [[-140, 10, 92], [-66, -66, 104], [60, -72, 110], [148, 0, 98], [64, 66, 104], [-70, 72, 100], [0, 0, 130]]) disc(g, x, y, r), g.fill();
  draw(), g.restore();
};
async function histoire(j: Jeu, t: Trame, m: Memoire): Promise<boolean> {
  const ou = lu<Record<string, number>>(m, "soiree.suites", {}), fin = (s: string) => (ou[s] ?? 0) % 5;
  // The one already begun goes on; then the one told least.
  if (!t.histoire || !(t.histoire in DIT_GAGS)) t.histoire = SUITES.filter((s) => fin(s) > 0)[0] ?? shuffle(SUITES).sort((a, b) => (ou[a] ?? 0) - (ou[b] ?? 0))[0];
  const s = t.histoire, n = fin(s);
  m.garde("soiree.suites", JSON.stringify({ ...ou, [s]: (ou[s] ?? 0) + 1 }));
  if (n === 4) t.histoire = undefined;
  seul(j, 560, 1.12), mur(j, n ? "À suivre…" : "Marcel se confie");
  await j.attendre(0.4);
  await j.dire(`${s}.${n}`, n === 4 ? "fier" : pick(["doute", "tendre", "fier"] as const), pick(["montre", undefined, undefined]));
  j.sono.jouer(n === 4 ? "applaudit" : "roule", { vol: 0.45 });
  await j.attendre(n === 4 ? 1.1 : 0.6);
  return true;
}
async function souvenir(j: Jeu, t: Trame, n: number): Promise<boolean> {
  const la = SOUVENIRS.map((s, k) => [s, k] as const).filter(([s, k]) => !t.dits.includes(k) && t.faits.some(([r, ok, q]) => r === s.r && q < n - 1 && (s.ok === undefined || s.ok === ok)));
  if (!la.length) return false;
  const k = j.tire("souvenir", SOUVENIRS, (x) => la.some(([s]) => s === x));
  t.dits.push(k);
  seul(j, 400, 1.06), mur(j, "Marcel repense à un truc");
  j.tableau((g, u) => pensee(g, j, u, () => embleme(g, SOUVENIRS[k].r, 0, 0, 104, u)));
  j.seuls = true;
  j.sono.jouer("revele", { vol: 0.35, rate: 0.8 });
  await j.dire(`souvenir.${k}`, "doute");
  await j.attendre(0.5);
  return true;
}

// --- All of them ---------------------------------------------------------------------------------------
export async function gag(j: Jeu, t: Trame, [, g, pas]: Trame["suite"][number], fin = false): Promise<Sort[]> {
  t.vus = [...new Set([...(t.vus ?? []), g])];
  const l = await (g === "voisin" ? voisin(j, t, pas) : g === "pizza" ? [commande, perdu, guide, pari, arrivee][t.garn ? pas : 0](j, t) : g === "textos" ? textos(j) : g === "interdit" ? mot(j, t, pas, fin || !t.suite.some((x) => x[1] === "interdit")) : g === "missions" ? missions(j, t, pas) : Promise.resolve([]));
  j.tableau(null);
  j.temoin = j.ecoute = j.rappel = null;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  return l;
}
/** A few seconds of him, now and then: the law of the shrimp, a story, a memory. */
export async function apart(j: Jeu, t: Trame, m: Memoire, n: number, sans: (g: Gag) => boolean): Promise<boolean> {
  if (n === 1 && t.crevette) return await loi(j), true;
  if (n < 2 || n - t.dernier < 2) return false;
  const l = [() => !sans("souvenirs") && souvenir(j, t, n), () => !sans("suites") && histoire(j, t, m)];
  for (const f of random() < 0.5 ? l : l.reverse()) if (await f()) return (t.dernier = n), true;
  return false;
}
/** A call on speaker: he should have known better. */
export async function dialogue(j: Jeu) {
  const k = j.tire("dialogue", DIALOGUES), d = DIALOGUES[k], qui = d.find(([q]) => q !== "marcel")![0];
  j.scene.place = { x: 420, y: 822, k: 1.08 };
  mur(j, qui === "maman" ? "C’est sa mère" : "C’est… la pizza", "Raccrocher");
  j.tableau((g, u) => {
    const q = back(u * 1.8), T = j.scene.t;
    if (q <= 0) return;
    // Her end of the line.
    for (let i = 0; i < 3; i++) g.strokeStyle = `rgba(255,241,214,${0.4 * j.invite * (1 - i / 3)})`, (g.lineWidth = 8), disc(g, 1130, 400, 292 + i * 34 + 8 * sin(T * 9 + i)), g.stroke();
    g.save(), g.translate(1130, 400), g.scale(q, q);
    g.fillStyle = "rgba(0,0,0,.4)", disc(g, 6, 14, 268), g.fill();
    g.save(), disc(g, 0, 0, 262), g.clip();
    if (qui === "maman") {
      g.fillStyle = "#d9b8e8", g.fillRect(-270, -270, 540, 540), (g.fillStyle = "#c9a2dc");
      for (let x = -4; x < 5; x++) for (let y = -4; y < 5; y++) disc(g, x * 64 + (y % 2) * 32, y * 58, 12), g.fill();
      g.save(), g.translate(-6, 0), g.scale(1.55, 1.55), maman(g, T, j.invite), g.restore();
    } else g.save(), g.translate(-20, 20), g.scale(1.3, 1.3), perduOu(g, 0, T, j.invite), g.restore();
    g.restore();
    g.strokeStyle = "rgba(255,241,214,.9)", (g.lineWidth = 9), disc(g, 0, 0, 262), g.stroke(), g.restore();
  });
  for (const [i, [q]] of d.entries()) await j.dire(`${q === "marcel" ? "" : `${q}_`}dialogue_${k}.${i}`, q === "marcel" ? pick(["choc", "doute", "tendre"] as const) : undefined), i < d.length - 1 && (await j.attendre(0.12));
}
