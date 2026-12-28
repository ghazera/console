// "May I see you? May I hear you?" Both telephones must say yes; if not, something else is played.
import { clamp, lerp, max, min, sin, write, type G } from "./pinceau";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { oeilGeant } from "./oeil-geant";
import { CX, son } from "./outils";
import { tete, TEINTES } from "./tetes";
import type { Reponse, Vue } from "./vues";

/** What a round answers when it could not take place. */
export const REFUS = { ok: false, note: 0, annule: true };
function oreille(g: G, x: number, y: number, r: number, color: string, k: number, t: number) {
  g.save();
  g.translate(x, y);
  g.scale((k * r) / 100, r / 100);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-34, 78);
  g.bezierCurveTo(-60, 40, -86, -98, 8, -98);
  g.bezierCurveTo(96, -98, 84, 6, 44, 34);
  g.bezierCurveTo(24, 54, 34, 96, -6, 96);
  g.bezierCurveTo(-20, 96, -30, 90, -34, 78);
  g.fill();
  g.strokeStyle = "rgba(43,18,48,.45)";
  g.lineWidth = 11;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-26, 4);
  g.bezierCurveTo(-34, -72, 56, -78, 52, -20);
  g.bezierCurveTo(48, 12, 10, 0, 10, 34);
  g.stroke();
  g.lineWidth = 8;
  for (let i = 0; i < 3; i++) (g.strokeStyle = `rgba(255,255,255,${0.7 - ((t * 0.9 + i / 3) % 1) * 0.7})`), g.beginPath(), g.arc(120, -10, 20 + ((t * 0.9 + i / 3) % 1) * 90, 2.4, 3.9), g.stroke();
  g.restore();
}
export async function demande(j: Jeu, vue: Extract<Vue, { t: "oeil" | "micro" }>): Promise<boolean> {
  const ok: (boolean | null)[] = [null, null], pc = [0, 0], oeil = vue.t === "oeil";
  let bouge = j.temps;
  j.joie = [0.3, 0.3];
  j.fait = [false, false];
  j.tableau((g, u) => {
    write(g, oeil ? "Marcel veut vous voir" : "Marcel tend l’oreille", CX, 150, { size: 80, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    DEUX.forEach((i) => {
      const x = CX + (i ? 245 : -245), [skin] = TEINTES[j.nom(i)], open = ok[i] ? 1 : 0.12 + pc[i] * 0.6;
      if (oeil) oeilGeant(g, x, 420, 150, { ferme: ok[i] && (u * 0.4 + i * 0.5) % 1 > 0.94 ? 1 : 1 - open, vers: { x: 90 * sin(u * 1.4), y: 40 }, color: skin, t: u });
      else oreille(g, x, 420, 140 * (ok[i] ? 1 + 0.03 * sin(u * 8) : 0.86), skin, i ? 1 : -1, ok[i] ? u : 0);
      tete(g, j.nom(i), x, 640, 48, { t: j.scene.t, joie: ok[i] ? 1 : 0 });
      write(g, ok[i] ? "C’est bon !" : pc[i] ? `${Math.round(pc[i] * 100)} %` : "Dites oui sur le téléphone", x, 726, { size: ok[i] || pc[i] ? 40 : 30, w: 380, color: ok[i] ? j.tons.frais : j.tons.texte });
    });
  });
  j.tous(vue);
  j.ecoute = (i, r) => {
    if (r.r === "voit" && r.ok === undefined) (bouge = j.temps), (pc[i] = max(pc[i], clamp(Number(r.pc) || 0)));
    else if (r.r === "voit" ? r.ok : r.r === "visage" || r.r === "main" || r.r === "son") {
      if (ok[i]) return;
      bouge = j.temps;
      ok[i] = j.fait[i] = true;
      j.sono.jouer("pop", son(i));
    } else if (r.r === "voit") ok[i] = false;
  };
  // Marcel waits as long as something is still coming.
  await j.jusqua(() => ok.includes(false) || (!!ok[0] && !!ok[1]) || j.temps - bouge > 45);
  j.ecoute = null;
  j.fait = [false, false];
  if (ok[0] && ok[1]) return j.attendre(0.7).then(() => true);
  j.tableau(null);
  j.tous({ t: "mur", mot: "Tant pis !" });
  await j.dire(oeil ? "refus_camera.0" : "refus_micro.0", "doute");
  return false;
}
/** The two faces, as the telephones measure them. Everybody's eyes and mouth are different: it learns them first. */
export class Visages {
  x = [0.5, 0.5];
  y = [0.5, 0.5];
  o = [0, 0];
  c = [0, 0];
  s = [0, 0];
  /** Eyebrows, eyes wide open, and which way it is turned, -1..1. */
  b = [0, 0];
  w = [0, 0];
  l = [0, 0];
  readonly base = { c: [0.12, 0.12], s: [0.05, 0.05], b: [0.08, 0.08] };
  private la = [-9, -9];
  private cible = { x: [0.5, 0.5], y: [0.5, 0.5], o: [0, 0], c: [0, 0], s: [0, 0], b: [0, 0], w: [0, 0], l: [0, 0] };
  private j: Jeu;
  /** While true, it learns what a resting face looks like. */
  apprend = true;
  private vus: { c: number[]; s: number[]; b: number[] }[] = [{ c: [], s: [], b: [] }, { c: [], s: [], b: [] }];
  constructor(j: Jeu) {
    this.j = j;
  }
  lit(i: Qui, r: Reponse) {
    if (r.r !== "visage" || !r.la) return;
    const { cible, vus } = this;
    for (const k of ["x", "y", "o", "c", "s"] as const) {
      const v = Number(r[k]);
      if (Number.isFinite(v)) cible[k][i] = clamp(v);
    }
    for (const k of ["b", "w", "l"] as const) {
      const v = Number(r[k]);
      if (Number.isFinite(v)) cible[k][i] = clamp(v, -1, 1);
    }
    this.la[i] = this.j.temps;
    // Whoever was already trying their eyebrows while it learned: they rest lower than it thought.
    if (!this.apprend) return void (this.base.b[i] += min(0, max(0, cible.b[i]) - this.base.b[i]) * 0.06);
    for (const k of ["c", "s", "b"] as const) {
      const l = vus[i][k];
      l.push(cible[k][i]);
      if (l.length > 60) l.shift();
      // The middle one: a blink or a giggle does not count.
      this.base[k][i] = clamp([...l].sort((a, b) => a - b)[l.length >> 1], 0, 0.5);
    }
  }
  /** Follows, without shaking; once a picture. */
  pas(dt: number) {
    const k = 1 - Math.exp(-dt * 16);
    for (const q of ["x", "y", "o", "c", "s", "b", "w", "l"] as const) for (const i of DEUX) this[q][i] = lerp(this[q][i], this.cible[q][i], q === "x" || q === "y" ? k : k * 1.4 > 1 ? 1 : k * 1.4);
  }
  vu = (i: Qui) => this.j.temps - this.la[i] < 0.9;
  depuis = (i: Qui) => this.j.temps - this.la[i];
  ferme = (i: Qui) => this.vu(i) && this.cible.c[i] > clamp(this.base.c[i] + 0.28, 0.36, 0.72);
  ouvre = (i: Qui) => this.vu(i) && this.cible.o[i] > 0.34;
  sourit = (i: Qui) => this.vu(i) && this.cible.s[i] > clamp(this.base.s[i] + 0.3, 0.38, 0.8);
  /** 0..1: how surprised they look. */
  etonne = (i: Qui) => (this.vu(i) ? clamp((this.b[i] - this.base.b[i] - 0.06) / 0.34) : 0);
  /** Turned that far, as it was last seen. */
  cap = (i: Qui) => this.cible.l[i];
  /** 0..1: how near a smile is. */
  presque = (i: Qui) => (this.vu(i) ? clamp((this.s[i] - this.base.s[i]) / 0.3) : 0);
}
