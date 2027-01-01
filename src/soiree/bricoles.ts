// Four games with controllers nobody expected: a voice played backwards, two knobs for one pencil, a kiss that is measured, a telephone that hides.
import { demande, REFUS } from "./demande";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP, Joute } from "./joute";
import { FIGURES, INVERSES, OU_BISOU, VERLAN, type Inverse } from "./mots-bricoles";
import { desserre, enOctets, relief, semblable, TAUX } from "./ondes";
import { autre, choisir, CX, maj, nomDe, points, reponses, revele, son, type Manche } from "./outils";
import { abs, back, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { habitant, HABITANTS } from "./papier";
import { Poussin } from "./poussin";
import { tete } from "./tetes";
import { echange, est } from "./versions";

// --- The tape, from the end ------------------------------------------------------------------------------------
/** A reel that turns, either way. */
function bobine(g: G, x: number, y: number, r: number, a: number, c: string) {
  g.fillStyle = "rgba(0,0,0,.35)", disc(g, x + 4, y + 8, r), g.fill(), (g.fillStyle = "#3b1c44"), disc(g, x, y, r), g.fill(), (g.fillStyle = c), disc(g, x, y, r * 0.86), g.fill();
  g.fillStyle = "#2b1230";
  for (let i = 0; i < 3; i++) disc(g, x + cos(a + (i / 3) * TAU) * r * 0.5, y + sin(a + (i / 3) * TAU) * r * 0.5, r * 0.22), g.fill();
  g.fillStyle = "#fff6e2", disc(g, x, y, r * 0.14), g.fill();
}
function courbe(g: G, l: number[], x: number, y: number, w: number, h: number, c: string, u = -1) {
  const n = l.length, d = w / n;
  l.forEach((v, i) => {
    g.globalAlpha = u >= 0 && i / n > u ? 0.3 : 1;
    g.fillStyle = c, box(g, x - w / 2 + i * d + d * 0.16, y - max(4, v * h) / 2, d * 0.68, max(4, v * h), d * 0.3), g.fill();
  });
  g.globalAlpha = 1;
}
/** Whoever is on the tape, leaning on the machine. */
const invite = (g: G, j: Jeu, qui: Inverse, u: number) => habitant(g, qui, 1484, 842 + 260 * (1 - back(u * 3)), 1.34, j.scene.t, { parle: j.invite > 0.06, joie: 0.6, tourne: true });
export const verlan: Manche["joue"] = async (j) => {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Dites « bla »", actif: true }))) return REFUS;
  const TOURS = 4, got: (boolean | null)[] = Array<null>(TOURS).fill(null);
  let somme = 0;
  // Three out of four are somebody else: a voice to imitate, not only words.
  const gens = Object.keys(INVERSES) as Inverse[], sien_ = floor(random() * TOURS);
  for (let n = 0; n < TOURS; n++) {
    const qui = n === sien_ ? null : gens[j.tire("verlan.qui", gens)], phrases: readonly string[] = qui ? INVERSES[qui] : VERLAN, i = (n % 2) as Qui, k = j.tire(qui ? `verlan.${qui}` : "verlan", phrases), id = qui ? `vl${qui}_mot.${k}` : `verlan_mot.${k}`, modele = await j.sono.onde(id), vrai = modele ? relief(modele.x) : Array.from({ length: 48 }, (_, q) => 0.2 + 0.7 * abs(sin(q * 0.7 + k)));
    let etat = 0, quand = j.temps, dure = 1, sien: number[] | null = null, voix: Float32Array | null = null, passe = false;
    const va = (e: number, d = 1) => ((etat = e), (quand = j.temps), (dure = d));
    j.tableau((g, u) => {
      const v = j.temps - quand, tourne = etat === 1 ? -v * 6 : etat === 2 ? 0 : etat === 4 ? -v * 7 : v * 0.4;
      points(g, j, got, 790);
      g.fillStyle = "rgba(0,0,0,.35)", box(g, CX - 414, 128, 836, 580, 44), g.fill(), (g.fillStyle = j.tons.carte), box(g, CX - 420, 116, 840, 580, 44), g.fill();
      bobine(g, CX - 250, 240, 88, tourne, "#ff5d8f"), bobine(g, CX + 250, 240, 88, tourne, "#5cc9ff");
      if (qui) invite(g, j, qui, u);
      write(g, ["", qui ? HABITANTS[qui].nom : "Écoutez bien…", `À ${nomDe(j, i)}`.replace("À le ", "Au "), "", "À l’endroit !", "Ça disait quoi ?"][etat] || "…", CX, 240, { size: 50, w: 300, rows: 2, color: j.tons.or });
      // Marcel's, then theirs, which will be turned round.
      courbe(g, vrai, CX, 430, 720, 100, etat === 1 ? j.tons.or : "rgba(255,255,255,.28)", etat === 1 ? 1 - clamp(v / dure) : -1);
      if (etat === 1 && v < dure) (g.fillStyle = "#fff"), g.fillRect(CX + 360 - 720 * clamp(v / dure), 366, 5, 128);
      if (sien) {
        const q = etat === 4 ? smooth(v * 2) : etat > 4 ? 1 : 0;
        g.save(), g.translate(CX, 590), g.scale(1 - 2 * q || 0.01, 1), courbe(g, sien, 0, 0, 720, 120, CAMP[i]), g.restore();
        if (etat === 4 && v > 0.5 && v < 0.5 + dure) (g.fillStyle = "#fff"), g.fillRect(CX - 360 + 720 * clamp((v - 0.5) / dure), 520, 5, 140);
      } else if (etat === 2) for (let q = 0; q < 5; q++) (g.fillStyle = CAMP[i]), disc(g, CX - 80 + q * 40, 590, 7 + 5 * max(0, sin(u * 5 - q * 0.7))), g.fill();
      tete(g, j.nom(i), CX - 380, 590, 54, { t: u, joie: etat === 2 ? 1 : 0.3 });
    });
    const joue = async () => (va(1, j.sono.duree(id) + 0.1), await j.dire(id as never, "calme", "montre", "envers"));
    j.tous({ t: "mur", mot: "Écoutez…" });
    if (qui) j.sono.jouer("pop"), await j.dire(j.une("verlan_invite"), "doute", "montre");
    await j.attendre(0.4);
    await joue();
    await j.attendre(0.35);
    await joue();
    va(2);
    // It can be heard again: the other one is in charge of that.
    let rejoue = false;
    const bits: string[] = [];
    let ratees = 0;
    j.montre(i, { t: "voix", dit: "Imitez ça !" });
    j.montre(autre(i), { t: "mur", mot: "Pas de fou rire", ok: "Réécouter" });
    j.ecoute = (q, r) => {
      if (q !== i) return void (r.r === "ok" && (rejoue = true));
      if (r.r === "passe") return void (passe = true);
      if (r.r !== "voix" || typeof r.d !== "string" || r.d.length > 50000 || !(r.sur >= 1 && r.sur <= 3) || !(r.k >= 0 && r.k < r.sur)) return;
      bits[r.k] = r.d;
      if (bits.filter((x) => x !== undefined).length < r.sur) return;
      const o = enOctets(bits.join(""));
      bits.length = 0;
      if (!o || o.length < 1500) return void j.change(i, { dit: "Encore, plus fort !", encore: ++ratees });
      voix = desserre(o);
      j.change(i, { recu: true });
    };
    j.temoin = () => ({ quoi: "verlan", bon: phrases[k], qui: i, voix: qui });
    j.compte(40);
    const fin = j.temps + 40;
    while (!voix && !passe && j.temps < fin) {
      await j.jusqua(() => !!voix || passe || rejoue, fin - j.temps);
      if (rejoue && !voix) (rejoue = false), await joue(), va(2);
    }
    j.compte(null);
    j.ecoute = null;
    const x = voix as Float32Array | null;
    if (!x) {
      got[n] = false;
      if (passe && !n) return REFUS;
      await j.dire(j.une("verlan_non"), "doute");
      continue;
    }
    sien = relief(x);
    j.tous({ t: "mur", mot: "On retourne…" });
    j.sono.jouer("rouleau", { vol: 0.5 });
    await j.dire(j.une("verlan_retourne"), "choc", "montre");
    const passe2 = async () => {
      const d = x.length / TAUX;
      va(4, d);
      await j.attendre(0.5);
      j.sono.passe(x, TAUX, true);
      await j.attendre(d + 0.3);
    };
    await passe2();
    va(5);
    const faux = shuffle(phrases.filter((_, q) => q !== k)).slice(0, 3), opt = shuffle([phrases[k], ...faux]), ok = opt.indexOf(phrases[k]);
    let vu: [number, number] | null = null, de = 0;
    const debut = j.temps;
    j.tableau((g, u) => {
      points(g, j, got, 790);
      write(g, "Ça disait quoi ?", CX, 170, { size: 84, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      const l = sien!, v = (j.temps - debut) % (x.length / TAUX + 2.6);
      g.save(), g.translate(CX, 268), g.scale(-1, 1), courbe(g, l, 0, 0, 620, 74, CAMP[i], -1), g.restore();
      void v;
      if (qui) invite(g, j, qui, u);
      reponses(g, j, opt, u, vu, de, (q) => q === ok, 420);
    });
    void (async () => {
      await j.attendre(3.4);
      if (!vu) j.sono.passe(x, TAUX, true);
    })().catch(() => 0);
    const vote = await choisir(j, "Ça disait quoi ?", opt, 22);
    vu = vote, (de = j.temps - j.pendu);
    const bon = vote.includes(ok);
    got[n] = bon;
    somme += (bon ? 0.7 : 0) + 0.3 * semblable(vrai, [...sien].reverse());
    await revele(j, bon);
    // The truth, said the right way round.
    await j.dire(id as never, "fier", "montre");
    await j.dire(j.une(bon ? "verlan_oui" : "verlan_non"), "joie", bon ? "applaudit" : "rit");
    await j.attendre(0.4);
  }
  const bons = got.filter(Boolean).length;
  return { ok: bons >= 3, note: clamp(somme / TOURS) };
};

// --- Two knobs, one pencil -----------------------------------------------------------------------------------------
/** Points all along a line, a small step apart. */
export function seme(l: [number, number][], w: number, h: number, pas = 14): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 1; i < l.length; i++) {
    const [ax, ay, bx, by] = [l[i - 1][0] * w, l[i - 1][1] * h, l[i][0] * w, l[i][1] * h], n = max(1, Math.ceil(hypot(bx - ax, by - ay) / pas));
    for (let k = 0; k < n; k++) out.push([lerp(ax, bx, k / n), lerp(ay, by, k / n)]);
  }
  out.push([l[l.length - 1][0] * w, l[l.length - 1][1] * h]);
  return out;
}
export const ardoise: Manche["joue"] = async (j) => {
  const troque = est(j, "mains"), W = 330, H = 200, cy = 384, notes: number[] = [], but = [0, 0], a = [0, 0];
  const suite = [j.tire("figure", FIGURES, (f) => FIGURES.indexOf(f) < 3), j.tire("figure", FIGURES, (f) => FIGURES.indexOf(f) > 2 && FIGURES.indexOf(f) < 7), j.tire("figure", FIGURES, (f) => FIGURES.indexOf(f) > 6)];
  for (let n = 0; n < 3; n++) {
    const f = FIGURES[suite[n]], pts = seme(f.l, W, H), vus = pts.map(() => false), trace: [number, number][] = [];
    let baisse = false, fini = 0, propre = 0, encre = 0, secoue = 0, part = 0;
    let h = n % 2 as Qui, seuil = troque ? 0.34 : 9, mue = -9;
    const montre = () => j.tous((i) => ({ t: "molette", dit: i === h ? "◀  Les côtés  ▶" : "▲  La hauteur  ▼", ...(mue > 0 ? { de: but[i] } : {}) }));
    montre();
    j.ecoute = (i, r) => r.r === "molette" && (but[i] = clamp(Number(r.v) || 0, -1, 1));
    j.temoin = () => ({ quoi: "ardoise", pts: pts.map(([x, y]) => [x / W, y / H]), baisse, part, h, vus: vus.lastIndexOf(true), libre: vus.indexOf(false) });
    j.tableau((g, u) => {
      for (const i of DEUX) a[i] = lerp(a[i], but[i], 0.3);
      const x = a[h] * W * 1.06, y = a[1 - h] * H * 1.06, [sx, sy] = pts[0], b = secoue ? 26 * sin((j.temps - secoue) * 34) * max(0, 1 - (j.temps - secoue) * 1.4) : 0, sable = secoue ? clamp((j.temps - secoue) * 1.8) : 0;
      if (!baisse && !fini && hypot(x - sx, y - sy) < 24) (baisse = true), j.sono.jouer("pop"), j.signe(0, "toc"), j.signe(1, "toc");
      if (baisse && !fini) {
        const l = trace[trace.length - 1];
        if (!l || hypot(l[0] - x, l[1] - y) > 5) {
          // Everything between the last point and this one counts, or a quick hand would leave holes.
          const m = l ? Math.ceil(hypot(l[0] - x, l[1] - y) / 9) : 1;
          for (let q = 1; q <= m; q++) {
            const px = l ? lerp(l[0], x, q / m) : x, py = l ? lerp(l[1], y, q / m) : y;
            let pres = 99;
            pts.forEach(([ax, ay], k) => {
              const d = hypot(ax - px, ay - py);
              pres = min(pres, d);
              if (d < 25) vus[k] = true;
            });
            encre++, (propre += pres < 34 ? 1 : 0);
          }
          trace.push([x, y]);
          part = vus.filter(Boolean).length / pts.length;
          if (part > seuil) {
            // Whoever was going sideways now goes up: the pencil stays where it is.
            seuil = seuil > 0.5 ? 9 : 0.68, (h = autre(h)), (mue = j.temps), but.reverse(), a.reverse(), montre();
            j.sono.jouer("cloche", { vol: 0.8 }), DEUX.forEach((i) => j.signe(i, "toc"));
            if (!j.sono.parole) void j.dire(j.une("troc"), "choc").catch(() => 0);
          }
        }
      }
      g.save(), g.translate(CX + b, cy + 20 + abs(b) * 0.2), g.rotate(b * 0.002);
      // The toy: a red frame, two white knobs, a grey screen.
      g.fillStyle = "rgba(0,0,0,.4)", box(g, -462, -266, 940, 640, 54), g.fill(), (g.fillStyle = "#e2343f"), box(g, -470, -280, 940, 640, 54), g.fill(), (g.fillStyle = "rgba(255,255,255,.14)"), box(g, -450, -264, 900, 20, 10), g.fill();
      g.fillStyle = "#7a1522", box(g, -396, -244, 792, 470, 30), g.fill(), (g.fillStyle = "#cfd2c6"), box(g, -386, -234, 772, 450, 24), g.fill();
      write(g, f.mot, 0, 294, { size: 56, w: 480, rows: 1, color: "#ffe9a8" });
      for (const s of [0, 1]) {
        const i = (s ? 1 - h : h) as Qui, X = s ? 384 : -384;
        g.fillStyle = "rgba(0,0,0,.3)", disc(g, X + 3, 300, 52), g.fill(), (g.fillStyle = "#fffaf0"), disc(g, X, 292, 52), g.fill();
        g.save(), g.translate(X, 292), g.rotate(a[i] * 2.35), (g.fillStyle = "#d8d2c2");
        for (let q = 0; q < 12; q++) g.save(), g.rotate((q / 12) * TAU), g.fillRect(-4, -52, 8, 9), g.restore();
        g.restore(), tete(g, j.nom(i), X, 292, 34, { t: u, joie: 0.4 });
      }
      g.translate(0, -10);
      // The model, very pale; then the line, as dark as they can.
      g.lineJoin = g.lineCap = "round", (g.globalAlpha = 1 - sable), (g.strokeStyle = "rgba(60,70,90,.24)"), (g.lineWidth = 24), g.beginPath(), pts.forEach(([X, Y]) => g.lineTo(X, Y)), g.stroke();
      if (trace.length) (g.strokeStyle = "#2f3440"), (g.lineWidth = 8), g.beginPath(), trace.forEach(([X, Y]) => g.lineTo(X, Y)), g.stroke();
      g.globalAlpha = 1;
      if (!baisse) {
        const q = 1 + 0.25 * sin(u * 7);
        g.fillStyle = "rgba(255,93,143,.35)", disc(g, sx, sy, 34 * q), g.fill(), (g.fillStyle = "#ff5d8f"), disc(g, sx, sy, 15), g.fill();
      }
      if (!secoue) (g.fillStyle = "#2f3440"), disc(g, x, y, baisse ? 9 : 12), g.fill(), (g.strokeStyle = "#ff5d8f"), (g.lineWidth = 4), disc(g, x, y, 20 + 2 * sin(u * 6)), g.stroke();
      g.restore();
      if (fini) write(g, `${Math.round(notes[n] * 100)} %`, CX, 384, { size: 170 * back((j.temps - fini) * 2.6) * (1 - sable), color: notes[n] > 0.7 ? "#12806c" : "#d8264f", shade: "rgba(255,255,255,.5)" });
      else if (!baisse) write(g, j.camps ? "Au point rose, tout le monde" : "Au point rose, tous les deux", CX, 64, { size: 46, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
      else g.fillStyle = "rgba(0,0,0,.35)", box(g, CX - 260, 52, 520, 24, 12), g.fill(), (g.fillStyle = part > 0.7 ? j.tons.frais : j.tons.or), box(g, CX - 256, 56, 512 * part, 16, 8), g.fill();
      echange(g, CX, 384, 110, j.temps - mue, "#ff5d8f");
      points(g, j, [0, 1, 2].map((k) => (notes[k] === undefined ? null : notes[k] > 0.7)), 806);
    });
    j.compte(44);
    await j.jusqua(() => part > 0.95, 44);
    j.compte(null);
    j.ecoute = j.temoin = null;
    notes[n] = clamp(part * 1.04 - (encre ? (1 - propre / encre) * 0.35 : 0));
    fini = j.temps;
    const bon = notes[n] > 0.7;
    await revele(j, bon);
    await j.dire(j.une(bon ? "ardoise_oui" : "ardoise_non"), bon ? "choc" : "joie", bon ? "applaudit" : "rit");
    secoue = j.temps;
    j.sono.jouer("secoue");
    if (n < 2) j.tous({ t: "mur", mot: n ? "On échange encore" : "On échange les boutons" });
    await j.attendre(1.1);
  }
  const m = notes.reduce((s, v) => s + v, 0) / 3;
  return { ok: notes.filter((v) => v > 0.7).length >= 2, note: clamp(m) };
};

// --- Measured kisses -----------------------------------------------------------------------------------------------------
/** Follows a level, sixteen times a second: how loud, how long, how many. */
export class Bisous {
  haut = 0;
  long = 0;
  n = 0;
  private cours = 0;
  private bas = 9;
  private avant = 0;
  private dernier = 0;
  /** True when a new one is heard. */
  lit(v: number, t: number): boolean {
    const dt = this.avant ? clamp(t - this.avant, 0, 0.3) : 0.06;
    this.avant = t;
    this.haut = max(this.haut, v);
    this.cours = v > 0.13 ? this.cours + dt : this.cours > 0 && t - this.dernier < 0.22 ? this.cours : 0;
    if (v > 0.13) this.dernier = t;
    this.long = max(this.long, this.cours);
    const claque = v > 0.26 && this.bas > 0.05;
    this.bas = v < 0.19 ? this.bas + dt : v > 0.26 ? 0 : this.bas;
    if (claque) this.n++;
    return claque;
  }
}
export function levres(g: G, x: number, y: number, r: number, o: number, c = "#ff3f6e") {
  g.save(), g.translate(x, y), g.scale(r / 100, r / 100);
  g.fillStyle = "#5e1024", disc(g, 0, 4, 58, 10 + 34 * o), g.fill();
  g.fillStyle = c, g.beginPath(), g.moveTo(-100, 0), g.bezierCurveTo(-70, -40 - 26 * o, -34, -62 - 26 * o, 0, -34 - 26 * o), g.bezierCurveTo(34, -62 - 26 * o, 70, -40 - 26 * o, 100, 0), g.bezierCurveTo(60, -10 - 26 * o, -60, -10 - 26 * o, -100, 0), g.fill();
  g.beginPath(), g.moveTo(-100, 0), g.bezierCurveTo(-64, 72 + 30 * o, 64, 72 + 30 * o, 100, 0), g.bezierCurveTo(60, 14 + 30 * o, -60, 14 + 30 * o, -100, 0), g.fill();
  g.fillStyle = "rgba(255,255,255,.4)", disc(g, -30, 34 + 26 * o, 22, 7, 0.12), g.fill(), disc(g, -40, -30 - 24 * o, 12, 5, -0.5), g.fill();
  g.restore();
}
export const smack: Manche["joue"] = async (j) => {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Faites « mouah »", actif: true }))) return REFUS;
  const d = new Joute(j, 2), EPREUVES = [{ id: "smack_fort", mot: "Le plus sonore", s: 6 }, { id: "smack_long", mot: "Le plus long", s: 11 }, { id: "smack_vite", mot: "La rafale", s: 7 }] as const;
  for (let n = 0; !d.fini && n < 5; n++) {
    const e = EPREUVES[n % 3], score = [0, 0], fait = [false, false], premier = (n % 2) as Qui, lieu = OU_BISOU[j.tire("bisou_ou", OU_BISOU, (x) => !x.epice || j.epice)].mot, marques: [number, number, number, number, Qui][] = [];
    const dit = (i: Qui) => (e.id === "smack_fort" ? `${Math.round(score[i] * 110)}` : e.id === "smack_long" ? score[i].toFixed(1).replace(".", ",") : `${score[i]}`), unite = e.id === "smack_fort" ? "décibisous" : e.id === "smack_long" ? "secondes" : "bisous";
    let qui: Qui = premier, v = 0, on = false, b = new Bisous(), lisse = 0;
    j.tableau((g, u) => {
      d.affiche(g);
      lisse = lerp(lisse, on ? v : 0, 0.35);
      for (const [x, y, a, de, i] of marques) {
        const w = back((j.temps - de) * 5);
        g.save(), g.translate(x, y), g.rotate(a), (g.globalAlpha = 0.55), levres(g, 0, 0, 44 * w, 0.1, CAMP[i]), g.restore();
      }
      write(g, e.mot, CX, 214, { size: 78, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      write(g, lieu, CX, 288, { size: 46, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
      for (let q = 3; q > 0; q--) (g.fillStyle = `rgba(255,93,143,${0.13 * lisse})`), disc(g, CX, 484, 130 + q * 60 * lisse), g.fill();
      levres(g, CX, 484, 130 + 30 * lisse + 3 * sin(u * 3), on ? 0.15 + lisse * 0.8 : 0.08, CAMP[qui]);
      DEUX.forEach((i) => {
        const x = CX + (i ? 330 : -330), ici = i === qui && on;
        g.fillStyle = ici ? CAMP[i] : "rgba(0,0,0,.35)", box(g, x - 120, 650, 240, 116, 30), g.fill();
        write(g, fait[i] || ici ? dit(i) : "?", x, 696, { size: 72, color: ici ? j.tons.nuit : j.tons.texte });
        write(g, unite, x, 744, { size: 24, color: ici ? j.tons.nuit : j.tons.texte });
        tete(g, j.nom(i), x, 604, 50 + (ici ? 5 * sin(u * 8) : 0), { t: u, joie: ici ? 1 : 0.2 });
      });
    });
    await j.dire(`${e.id}.0`, "fier", "montre");
    for (const i of [premier, autre(premier)]) {
      qui = i, (b = new Bisous()), (v = 0);
      j.montre(i, { t: "micro", jeu: "cri", dit: `Un bisou ${lieu} !`, actif: true });
      j.montre(autre(i), { t: "micro", jeu: "cri", dit: "Micro près du bisou", actif: false });
      await j.attendre(1.5);
      j.sono.jouer("clochette", { rate: 1.2 });
      on = true;
      // Both telephones listen: the nearest is right.
      const l = [0, 0], t = [0, 0];
      j.ecoute = (q, r) => {
        if (r.r !== "son" || !on) return;
        (l[q] = clamp(Number(r.v) || 0, 0, 1.2)), (t[q] = j.temps);
        if (q !== i && j.temps - t[i] < 0.12) return;
        v = max(l[0], l[1]);
        const n0 = b.lit(v, j.temps);
        score[i] = e.id === "smack_fort" ? b.haut : e.id === "smack_long" ? b.long : b.n;
        if (n0) marques.push([CX + (random() - 0.5) * 760, 330 + random() * 380, random() - 0.5, j.temps, i]), j.signe(i, "toc");
      };
      j.temoin = () => ({ quoi: "smack", qui: i, id: e.id });
      j.compte(e.s);
      await j.jusqua(() => e.id === "smack_long" && v < 0.08 && j.temps - t[i] < 0.3 && b.long > 1.2, e.s);
      j.compte(null);
      on = false, (j.ecoute = j.temoin = null), (fait[i] = true);
      const fort = e.id === "smack_fort" ? b.haut > 0.6 : e.id === "smack_long" ? b.long > 2.4 : b.n > 6;
      if (fort || random() < 0.6) await j.dire(j.une(fort ? "smack_bravo" : "smack_mou"), fort ? "choc" : "joie", fort ? "applaudit" : "rit");
      await j.attendre(0.3);
    }
    const [p, q] = score.map((x) => Math.round(x * 100));
    if (p === q) await j.dire(j.une("smack_egal"), "doute");
    else d.marque(p > q ? 0 : 1), await d.commente();
    await j.attendre(0.5);
  }
  return d.rend();
};

/** Everybody's chick: the one that is not adopted yet. */
const PIOU = new Poussin();
function poussin(g: G, x: number, y: number, r: number) {
  Object.assign(PIOU, { x, y: y + r * 0.8, vers: x, k: r / 86, sorti: 1 });
  PIOU.step(1 / 60), PIOU.draw(g);
}
// --- The lost chick ------------------------------------------------------------------------------------------------------------
export const perdu: Manche["joue"] = async (j) => {
  j.sono.musique(null);
  const temps = [0, 0], MAX = 80;
  for (const c of DEUX) {
    // `c` looks for it; the other one hides their own telephone.
    const cache = autre(c);
    let etat = 0, quand = j.temps, pose = false, trouve = false, abandon = false;
    j.tableau((g, u) => {
      const v = j.temps - quand;
      if (etat === 0) {
        write(g, `${maj(nomDe(j, c))} ferme les yeux`, CX, 130, { size: 70, w: 940, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
        tete(g, j.nom(c), CX - 230, 420, 170, { t: u, joie: 0.3 });
        // Two hands over the eyes; one finger is cheating.
        for (const s of [-1, 1]) {
          const o = s > 0 ? max(0, sin(u * 1.1)) ** 8 * 26 : 0;
          g.fillStyle = "#fff6e2", box(g, CX - 230 + s * 66 - 58, 360 - o, 116, 74, 36), g.fill(), (g.fillStyle = "rgba(43,18,48,.25)");
          for (let q = 0; q < 3; q++) g.fillRect(CX - 230 + s * 66 - 30 + q * 27, 366 - o, 4, 56);
        }
        write(g, `${maj(nomDe(j, cache))} cache son téléphone`, CX + 240, 560, { size: 42, w: 400, rows: 2, color: j.tons.texte });
        poussin(g, CX + 240, 440 - abs(sin(u * 6)) * 22, 96);
      } else {
        const s = floor(min(v, MAX)), chaud = (v % 5) / 5;
        write(g, etat === 2 ? (trouve ? "Trouvé !" : "Perdu…") : "Cui-cui ?", CX, 130, { size: 96, color: etat === 2 ? (trouve ? j.tons.frais : j.tons.vif) : j.tons.or, shade: "rgba(0,0,0,.5)" });
        for (let q = 0; q < 3; q++) (g.strokeStyle = `rgba(255,214,90,${etat === 1 ? 0.5 * (1 - ((chaud * 3 + q / 3) % 1)) : 0})`), (g.lineWidth = 9), disc(g, CX + 220, 420, 90 + ((chaud * 3 + q / 3) % 1) * 190), g.stroke();
        poussin(g, CX + 220, 430 - (etat === 2 && trouve ? abs(sin(u * 9)) * 50 : 0), 120);
        tete(g, j.nom(c), CX - 230 + 60 * sin(u * 1.3) * (etat === 1 ? 1 : 0), 420, 120, { t: u, joie: etat === 2 ? (trouve ? 1 : -1) : 0 });
        // A magnifying glass, for the detective.
        g.save(), g.translate(CX - 160 + 60 * sin(u * 1.3), 490), g.rotate(0.5 + 0.2 * sin(u * 2)), (g.strokeStyle = "#c98f52"), (g.lineWidth = 20), (g.lineCap = "round"), g.beginPath(), g.moveTo(0, 62), g.lineTo(0, 140), g.stroke(), (g.strokeStyle = "#ffe9a8"), (g.lineWidth = 12), disc(g, 0, 0, 56), g.stroke(), (g.fillStyle = "rgba(180,230,255,.35)"), disc(g, 0, 0, 50), g.fill(), g.restore();
        write(g, `${etat === 2 ? Math.round(temps[c]) : s} s`, CX, 676, { size: 110, color: j.tons.texte, shade: "rgba(0,0,0,.5)" });
        if (c && etat) tete(g, j.nom(0), CX + 330, 700, 40, { t: u, joie: 0 }), write(g, `${Math.round(temps[0])} s`, CX + 416, 704, { size: 44, color: CAMP[0] });
      }
    });
    j.montre(c, { t: "mur", mot: "Fermez les yeux !" });
    j.montre(cache, { t: "cachette", phase: "cache", mot: "Cachez-moi !" });
    j.ecoute = (i, r) => {
      if (i === cache && r.r === "ok") pose ? (trouve = etat === 1) : (pose = true);
      if (i === c && r.r === "ok" && etat === 1) abandon = true;
    };
    j.temoin = () => ({ quoi: "perdu", etat, cache, c });
    await j.dire(j.une("perdu_ferme"), "fier", "montre");
    j.compte(40);
    if (!(await j.jusqua(() => pose, 40))) return c ? { ok: true, note: 0.5, duel: 0 } : REFUS;
    j.compte(null);
    await j.attendre(2.5);
    trouve = false;
    j.montre(c, { t: "mur", mot: "Tendez l’oreille", ok: "J’abandonne" });
    j.sono.jouer("sifflet");
    etat = 1, (quand = j.temps);
    void j.dire(j.une("perdu_cherche"), "joie", "montre").catch(() => 0);
    let dit = 16;
    while (!trouve && !abandon && j.temps - quand < MAX) {
      await j.jusqua(() => trouve || abandon || j.temps - quand > dit, MAX);
      if (!trouve && !abandon && j.temps - quand > dit) (dit += 17), void j.dire(j.une("perdu_froid"), "doute", "rit").catch(() => 0);
    }
    temps[c] = trouve ? j.temps - quand : MAX;
    etat = 2;
    j.ecoute = j.temoin = null;
    j.joie[c] = trouve ? 1 : -1;
    j.sono.jouer(trouve ? "bon" : "faux"), trouve && j.scene.fete(CX, 300, 50);
    regarde(j);
    await j.dire(j.une(trouve ? "perdu_oui" : "perdu_non"), trouve ? "joie" : "doute", trouve ? "applaudit" : "rit");
    if (!c) await j.dire(j.une("encore"), "calme", "montre");
  }
  const roi: Qui | -1 = abs(temps[0] - temps[1]) < 0.5 ? -1 : temps[0] < temps[1] ? 0 : 1;
  return { ok: true, duel: roi, note: clamp(1 - min(...temps) / MAX) };
};
const regarde = (j: Jeu) => j.tous({ t: "mur", mot: "Regardez le mur" });
void son, void PI;
