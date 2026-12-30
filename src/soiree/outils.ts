// What every round needs: the two of you, a question at the top, points, a vote, a belly that laughs.
import { back, box, clamp, disc, floor, lerp, max, min, sin, smooth, write, type G } from "./pinceau";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import type { Trait } from "./objets";
import { tete } from "./tetes";
import { BLAGUES, TETES, type Occasion, type Tete } from "./textes";
import { avecDe, LOOKS } from "./garde-robe";
import { EQUIPES, TEINTE } from "./camps";

/** Middle of the place where things are played. */
export const CX = 1000;
export interface Souvenir {
  haut?: Trait[];
  bas?: Trait[];
  tout?: Trait[];
  /** Already cut out and dressed; never written down anywhere. */
  photo?: HTMLCanvasElement;
  mot: string;
}
export interface Manche {
  titre: string;
  regle: string;
  /** Somebody else than Marcel explains it. */
  dit?: Occasion;
  /** Won, lost; how brilliantly, for the prizes: 0..1; whether Marcel pays more than once; `duel`: who won, when it was one against the other; `annule`: it could not take place. */
  joue: (j: Jeu, garde: (s: Souvenir) => void) => Promise<{ ok: boolean; note: number; fois?: number; annule?: boolean; duel?: Qui | -1; dette?: [number, number] }>;
}
export const autre = (i: Qui): Qui => (i ? 0 : 1);
export const nomDe = (j: Jeu, i: Qui) => (j.camps && !j.camps.seul(i) ? EQUIPES[i].replace("L", "l") : null) ?? ((j.bande && j.tels[i].prenom) || (LOOKS[j.nom(i)]?.nom ?? TETES.find((t) => t.id === j.nom(i))!.nom));
export const deNom = (j: Jeu, i: Qui) => avecDe(nomDe(j, i));
export const maj = (s: string) => s[0].toUpperCase() + s.slice(1);
export const son = (i: Qui) => ({ pan: i ? 0.35 : -0.35, rate: i ? 1.12 : 1 });
/** A question at the top of the wall. */
export const enonce = (g: G, j: Jeu, text: string, u: number, y = 190, size = 62) => {
  // A long one would climb over the little bulbs.
  if (text.length > 50 && size > 52 && y < 230) (size = 52), (y += 8);
  g.globalAlpha = smooth(u * 3);
  write(g, text, CX, y + (1 - smooth(u * 3)) * -30, { w: 860, size, rows: 3, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
  g.globalAlpha = 1;
};
/** Who chose that one, when there are more than two: everybody, in the colour of their camp. `v`: how far they have come out; `haut`: the next row goes above. */
export const electeurs = (g: G, j: Jeu, o: number, x: number, y: number, v: number, { r = 26, par = 6, joie = 0.4, haut = false } = {}) => {
  const c = j.camps; if (!c) return;
  const l = [...c.urne].filter(([, a]) => a === o).map(([k]) => k);
  l.forEach((k, a) => {
    const b = back(clamp(v * 3 - a * 0.16)), rang = floor(a / par), n = min(par, l.length - rang * par); if (b <= 0 || !j.gens[k].id) return;
    const X = x + ((a % par) - (n - 1) / 2) * r * 2.12, Y = y + rang * r * 1.95 * (haut ? -1 : 1);
    (g.fillStyle = TEINTE[c.cote(k) === 1 ? 1 : 0]), disc(g, X, Y, r * b), g.fill(), tete(g, j.gens[k].id!, X, Y, r * 0.84 * b, { t: j.scene.t + a, joie });
  });
};
/** Points won so far, as little bulbs. */
export const points = (g: G, j: Jeu, got: (boolean | null)[], y = 84) =>
  got.forEach((ok, i) => {
    const x = CX + (i - (got.length - 1) / 2) * 52;
    g.fillStyle = "rgba(0,0,0,.4)";
    disc(g, x, y, 19);
    g.fill();
    g.fillStyle = ok === null ? "rgba(255,255,255,.2)" : ok ? j.tons.frais : j.tons.vif;
    disc(g, x, y, ok === null ? 7 : 13);
    g.fill();
  });
export const compteur = (g: G, j: Jeu, n: number, but: number, y: number) => {
  const all = min(12, max(but, n));
  for (let i = 0; i < all; i++) {
    const x = CX + (i - (all - 1) / 2) * 56;
    g.fillStyle = i < n ? (i < but ? j.tons.frais : j.tons.or) : "rgba(255,255,255,.18)";
    disc(g, x, y, i < n ? 20 : 13);
    g.fill();
  }
};
/** What is left before it is lost: little hearts that go out. */
export const vies = (g: G, j: Jeu, left: number, all: number, x = 670, y = 92) => {
  for (let i = 0; i < all; i++) {
    g.globalAlpha = i < left ? 1 : 0.25;
    g.fillStyle = i < left ? j.tons.vif : "#fff";
    g.save();
    g.translate(x + i * 56, y);
    g.scale(2.1, 2.1);
    g.beginPath();
    g.moveTo(0, 9);
    g.bezierCurveTo(-14, -1, -8, -11, 0, -4.5);
    g.bezierCurveTo(8, -11, 14, -1, 0, 9);
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
};
export const feuille = (g: G, x: number, y: number, w: number, h: number) => {
  g.fillStyle = "rgba(0,0,0,.35)";
  g.fillRect(x + 8, y + 14, w, h);
  g.fillStyle = "#fffaf0";
  g.fillRect(x, y, w, h);
};
/** Four answers on the wall, and who chose what once it is known. */
export function reponses(g: G, j: Jeu, choix: readonly string[], u: number, got: [number, number] | null, depuis: number, bonne: (i: number) => boolean, y = 420) {
  choix.forEach((c, i) => {
    const x = CX + (i % 2 ? 225 : -225), at = y + (i > 1 ? 165 : 0), here = got ? DEUX.filter((k) => got[k] === i) : [], hot = !!got && bonne(i);
    carte(g, x, at, 430, 140, u - 0.15 - i * 0.09, hot ? j.tons.frais : j.tons.carte, () => {
      g.globalAlpha = got && !here.length && !hot ? 0.4 : 1;
      write(g, c, 0, 2, { w: 390, size: c.length > 32 ? 35 : 42, rows: 3, color: hot ? j.tons.nuit : j.tons.texte });
      g.globalAlpha = 1;
    }, (i - 1.5) * 0.012 + (hot ? 0.03 * sin((u - depuis) * 9) : 0));
    if (j.camps && got) electeurs(g, j, i, x, at - 76, u - depuis, { r: 23, par: 8, joie: hot ? 1 : -0.4, haut: true }); else here.forEach((k) => {
      const b = back((u - depuis) * 3 - k * 0.5);
      if (b > 0) tete(g, j.nom(k), x + (k ? 188 : -188), at - 88, 42 * b, { t: j.scene.t, joie: hot ? 1 : -0.4 });
    });
  });
}
/** Both choose in secret; -1 for the one who did not. */
export async function choisir(j: Jeu, dit: string, options: string[], s: number, plus: { tetes?: Tete[]; oui?: boolean } = {}): Promise<[number, number]> {
  const got: [number, number] = [-1, -1];
  j.fait = [false, false];
  j.tous({ t: "choix", dit, options, ...plus });
  j.ecoute = (i, r) => {
    if (r.r !== "choix" || got[i] >= 0 || !options[r.i]) return;
    got[i] = r.i;
    j.fait[i] = true;
    j.change(i, { pris: r.i });
    j.sono.jouer("pop", son(i));
  };
  j.compte(s);
  await j.jusqua(() => got[0] >= 0 && got[1] >= 0, s);
  j.compte(null);
  j.ecoute = null;
  await j.attendre(0.45);
  j.fait = [false, false];
  return got;
}
export const revele = async (j: Jeu, ok: boolean) => {
  j.joie = ok ? [1, 1] : [-0.7, -0.7];
  j.sono.jouer(ok ? "bon" : "faux", { vol: 0.8 });
  j.marcel.humeur = ok ? "choc" : "joie";
  DEUX.forEach((i) => j.signe(i, ok ? "oui" : "non"));
};
export const regardezLeMur = (j: Jeu, mot = "Regardez le mur") => j.tous({ t: "mur", mot });
/** A telephone lying on a belly. Breathing is not laughing: it learns what calm looks like, then waits for more. */
export class Ventres {
  /** While false, it only learns. */
  ouvert = false;
  readonly trace: [number[], number[]] = [[], []];
  private e = [0, 0];
  private base = [0.12, 0.12];
  private calme = [0, 0];
  private vu = 0;
  private j: Jeu;
  private rit: (i: Qui) => void;
  constructor(j: Jeu, rit: (i: Qui) => void) {
    this.j = j;
    this.rit = rit;
  }
  sent(i: Qui, e: number) {
    if (!Number.isFinite(e)) return;
    this.e[i] = max(this.e[i], clamp(e, 0, 3));
    if (!this.ouvert) this.base[i] = lerp(this.base[i], clamp(e, 0.03, 0.45), 0.08);
    else if (e > max(0.34, this.base[i] * 2.6) && this.j.temps >= this.calme[i]) {
      // One laugh is counted once, however long it is.
      this.calme[i] = this.j.temps + 4;
      this.rit(i);
    }
  }
  /** Once a picture. */
  pas(u: number) {
    if (u - this.vu < 0.05 && u >= this.vu) return;
    this.vu = u;
    DEUX.forEach((i) => (this.trace[i].push(this.e[i]), this.trace[i].length > 130 && this.trace[i].shift(), (this.e[i] *= 0.7)));
  }
  courbe(g: G, i: Qui, x: number, y: number, w: number, h: number, color: string) {
    g.strokeStyle = color;
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.beginPath();
    this.trace[i].forEach((v, k) => g.lineTo(x + (k * w) / 130, y + clamp(v, 0, 1.4) * h * sin(k * 1.7 + i) * (1 + 0.3 * sin(k * 0.6))));
    g.stroke();
  }
}
/** A joke; when the last word is not a word, it comes from behind. */
export async function blague(j: Jeu) {
  const n = j.tire("blague", BLAGUES), b = BLAGUES[n];
  await j.dire(`blague.${n}`, "doute");
  if (typeof b === "string") j.sono.jouer("roule", { vol: 0.5 });
  else {
    await j.attendre(0.45);
    j.pete(b.pet);
    await j.attendre(1.1);
  }
  await j.attendre(2.6);
}
/** A label with rounded ends. */
export function pastille(g: G, text: string, x: number, y: number, color: string, ink: string, size = 40) {
  g.font = `400 ${size}px Shrikhand, serif`;
  const w = g.measureText(text).width + size * 1.3, h = size * 1.6;
  g.fillStyle = color;
  box(g, x - w / 2, y - h / 2, w, h, h / 2);
  g.fill();
  write(g, text, x, y + 2, { size, color: ink });
}
