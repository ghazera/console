// Three games for a whole body: a wall with a hole in it, a bar to go under, and Marcel says.
import { demande, REFUS } from "./demande";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { FAIT, MONTRE } from "./juges";
import { ORDRES, POSES } from "./mots-corps";
import { autre, CX, maj, nomDe, points, son, type Manche } from "./outils";
import { modele, pantin, pose, ressemble, Suit, taille, vu, type Corps13 } from "./pantin";
import { back, box, clamp, disc, floor, lerp, max, PI, random, shuffle, sin, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { DIT } from "./textes";

/** One films, the other moves; the wall shows a puppet. */
class Plateau {
  suit = new Suit();
  qui: Qui = 0;
  private bat: () => number;
  private j: Jeu;
  constructor(j: Jeu) {
    this.j = j;
    this.bat = battement(j);
  }
  pas = () => this.suit.pas(this.bat());
  /** Changes who moves, and waits until the feet can be seen. False: nobody came. */
  async cadre(i: Qui): Promise<boolean> {
    const { j } = this, filme = autre(i);
    this.qui = i;
    this.suit = new Suit();
    j.joie = [0.3, 0.3];
    j.ecoute = (q, r) => q === filme && r.r === "corps" && this.suit.lit(r.p, j.temps);
    j.montre(filme, { t: "oeil", quoi: "corps", dit: "Filmez-moi ça" });
    j.montre(i, { t: "oeil", quoi: "corps", dit: "Posez-moi. À vous de jouer !" });
    let bon = 0;
    j.tableau((g, u) => {
      this.pas();
      bon = this.suit.entier(j.temps) ? bon + 1 / 60 : max(0, bon - 1 / 30);
      const q = clamp(bon / 1.2);
      write(g, `${maj(nomDe(j, i))}, en scène !`, CX, 130, { size: 76, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      // The frame of the picture, and what must be in it.
      g.strokeStyle = this.suit.la(j.temps) ? j.tons.frais : "rgba(255,255,255,.3)", (g.lineWidth = 8);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.beginPath(), g.moveTo(CX + a * 260, 440 + b * 170), g.lineTo(CX + a * 260, 440 + b * 230), g.lineTo(CX + a * 200, 440 + b * 230), g.stroke();
      const c = this.suit.c && this.suit.la(j.temps) ? pose(this.suit.c, CX, 652, 400) : pose(modele(POSES[floor(u / 1.1) % 3].p), CX, 652, 400);
      if (this.suit.la(j.temps)) pantin(g, c, j.nom(i), 400, u, { joie: 0.4 + q * 0.6 });
      else g.globalAlpha = 0.3, pantin(g, c, j.nom(i), 400, u, { ombre: "#fff6e2" }), (g.globalAlpha = 1);
      write(g, this.suit.la(j.temps) ? (q > 0 ? "Ne bougez plus…" : "Reculez : les pieds !") : `${maj(nomDe(j, filme))} filme`, CX, 738, { size: 44, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      if (q > 0) g.fillStyle = "rgba(255,255,255,.2)", box(g, CX - 160, 774, 320, 14, 7), g.fill(), (g.fillStyle = j.tons.frais), box(g, CX - 160, 774, 320 * q, 14, 7), g.fill();
    });
    void j.dire(j.une("cadre"), "calme", "montre").catch(() => 0);
    if (!(await j.jusqua(() => bon > 1.2, 40))) return await j.dire(j.une("cadre_non"), "doute"), false;
    j.sono.jouer("bon", son(i));
    j.marcel.humeur = "joie";
    await j.attendre(0.4);
    return true;
  }
}
const puce = (g: G, j: Jeu, i: Qui) => (g.fillStyle = CAMP[i], disc(g, CX - 492, 92, 52), g.fill(), tete(g, j.nom(i), CX - 492, 92, 46, { t: j.scene.t, joie: j.joie[i] }));

// --- A wall is coming -----------------------------------------------------------------------------------------
/** Between a glance and a contortion. */
export const PASSE = 0.6;
export const statues: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "oeil", quoi: "corps", dit: "Un filme, un bouge" }))) return REFUS;
  const p = new Plateau(j), got: (boolean | null)[] = Array<null>(8).fill(null), TEINTE = ["#ff8a3d", "#5cc9ff", "#b794ff", "#2ec4a6"];
  let n = 0, somme = 0;
  for (const i of DEUX) {
    if (!(await p.cadre(i))) return n ? { ok: false, note: 0.2 } : REFUS;
    const facile = j.tire("pose", POSES, (x) => !x.dur), suite = [facile, j.tire("pose", POSES, (x) => !x.dur), j.tire("pose", POSES), j.tire("pose", POSES, (x) => !!x.dur)];
    for (let k = 0; k < 4; k++, n++) {
      const { mot, p: but } = POSES[suite[k]], T = [7.5, 6.8, 6.2, 5.8][k], color = TEINTE[(k + i) % 4], ici = n;
      let choc = -1, juste = 0, ok = false, bruit = -1;
      const eclats: number[][] = [];
      const debut = j.temps;
      j.temoin = () => ({ quoi: "pose", c: modele(but), qui: i });
      j.tableau((g, u) => {
        p.pas();
        const c = p.suit.c;
        juste = c && p.suit.la(j.temps) ? lerp(juste, ressemble(c, but), 0.16) : lerp(juste, 0, 0.05);
        // A road that comes from far away.
        const v = clamp(u / T), z = lerp(0.46, 1, v ** 2.1), sol = 716;
        g.fillStyle = "rgba(255,255,255,.05)", g.beginPath(), g.moveTo(CX - 60, 380), g.lineTo(CX + 60, 380), g.lineTo(CX + 420, 800), g.lineTo(CX - 420, 800), g.fill();
        g.strokeStyle = "rgba(255,255,255,.12)", (g.lineWidth = 4);
        for (let a = 0; a < 7; a++) {
          const q = ((a / 7 + u * 0.22) % 1) ** 2, y = 380 + q * 420;
          g.beginPath(), g.moveTo(CX - 60 - 360 * q, y), g.lineTo(CX + 60 + 360 * q, y), g.stroke();
        }
        const pied = (s: number) => lerp(560, sol, clamp((s - 0.46) / 0.54)), mur = (s: number, a: number) => {
          const w = 760 * s, h = 570 * s, x = CX - w / 2, y = pied(s) + 24 * s - h;
          g.save(), (g.globalAlpha = a);
          g.fillStyle = "rgba(0,0,0,.35)", g.fillRect(x + 14 * s, y + 14 * s, w, h);
          g.fillStyle = color, box(g, x, y, w, h, 26 * s), g.fill();
          // Foam bricks.
          g.fillStyle = "rgba(255,255,255,.13)";
          for (let r = 0; r < 6; r++) for (let b = 0; b < 5; b++) if ((r + b) % 2) box(g, x + (b / 5) * w + 5 * s, y + (r / 6) * h + 5 * s, w / 5 - 10 * s, h / 6 - 10 * s, 10 * s), g.fill();
          pantinTrou(g, pose(modele(but), CX, pied(s), 420 * s, 0.89), 420 * s, "#170a1f", juste >= PASSE ? "#8dffbf" : "#fff6e2", 1);
          g.restore();
        };
        if (choc < 0) mur(z, 1);
        else if (ok) mur(z + (j.temps - choc) * 2.6, max(0, 1 - (j.temps - choc) * 1.7));
        if (c) {
          // In front of the hole, and of the same size: either it fits, or it sticks out.
          const w = choc < 0 ? 0 : j.temps - choc, plat = !ok && choc >= 0 ? clamp(w * 6) : 0, y = pied(z), H = 420 * z;
          g.save(), g.translate(CX, y), g.scale(1 + plat * 0.35, 1 - plat * 0.55), g.translate(-CX, -y);
          pantin(g, pose(c, CX, y, H, p.suit.debout || undefined), j.nom(i), H, u, { joie: choc < 0 ? juste * 2 - 0.6 : ok ? 1 : -1 });
          g.restore();
        }
        for (const e of eclats) (e[3] += 0.7), (e[0] += e[2]), (e[1] += e[3]), (g.fillStyle = color), box(g, e[0], e[1], e[4], e[4] * 0.7, 6), g.fill();
        if (choc < 0) {
          write(g, mot, CX, 92, { size: 68, w: 760, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
          // How near it is.
          g.fillStyle = "rgba(0,0,0,.4)", box(g, CX - 200, 142, 400, 24, 12), g.fill();
          g.fillStyle = juste >= PASSE ? j.tons.frais : j.tons.or, box(g, CX - 196, 146, 392 * clamp(juste), 16, 8), g.fill();
          g.fillStyle = "#fff", g.fillRect(CX - 196 + 392 * PASSE - 2, 138, 4, 32);
        } else write(g, ok ? "Ça passe !" : "Splatch !", CX, 104, { size: 118 * back((j.temps - choc) * 3), color: ok ? j.tons.frais : j.tons.vif, shade: "rgba(0,0,0,.5)" });
        puce(g, j, i);
        points(g, j, got, 794);
      });
      while (j.temps - debut < T) {
        const v = (j.temps - debut) / T;
        if (floor(v * 9) !== bruit) (bruit = floor(v * 9)), j.sono.jouer("gronde", { vol: 0.14 + v * 0.4, rate: 0.8 + v * 0.5 });
        await j.attendre(0.12);
      }
      ok = juste >= PASSE;
      choc = j.temps;
      got[ici] = ok;
      somme += clamp(juste);
      j.temoin = null;
      if (!ok) for (let a = 0; a < 26; a++) eclats.push([CX - 300 + random() * 600, 200 + random() * 420, (random() - 0.5) * 22, -6 - random() * 14, 40 + random() * 60]);
      j.sono.jouer(ok ? "bon" : "splatch", son(i));
      if (ok) j.sono.jouer("applaudit", { vol: 0.4 });
      else j.sono.jouer("bombe", { vol: 0.35, rate: 1.4 });
      j.joie[i] = ok ? 1 : -1;
      j.signe(i, ok ? "oui" : "non");
      await j.dire(j.une(ok ? "mur_oui" : "mur_non"), "joie", ok ? "applaudit" : "rit");
      await j.attendre(0.35);
    }
    if (!i) await j.dire(j.une("encore"), "calme", "montre");
  }
  j.ecoute = null;
  const bons = got.filter(Boolean).length;
  return { ok: bons >= 5, note: clamp(somme / 8 + 0.1) };
};
/** The hole: a body of darkness, with a line of light around it. */
function pantinTrou(g: G, c: Corps13, h: number, noir: string, bord: string, gros: number) {
  const m = (e: number, s: string) => {
    g.lineCap = g.lineJoin = "round", (g.strokeStyle = g.fillStyle = s);
    const l = (q: number[], w: number) => (g.lineWidth = w, g.beginPath(), q.forEach((i) => g.lineTo(c[i][0], c[i][1])), g.stroke());
    l([7, 9, 11], h * 0.15 + e), l([8, 10, 12], h * 0.15 + e), l([1, 3, 5], h * 0.135 + e), l([2, 4, 6], h * 0.135 + e);
    g.lineWidth = h * 0.13 + e, g.beginPath(), [1, 2, 8, 7].forEach((i) => g.lineTo(c[i][0], c[i][1])), g.closePath(), g.fill(), g.stroke();
    disc(g, c[0][0], c[0][1] - h * 0.02, h * 0.13 + e / 2), g.fill();
  };
  m(h * 0.03 * gros, bord), m(0, noir);
}

// --- Under the bar ------------------------------------------------------------------------------------------------
const BARRES = [0.86, 0.76, 0.67, 0.59, 0.52, 0.46, 0.4, 0.34];
export const limbo: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "oeil", quoi: "corps", dit: "Un filme, un bouge" }))) return REFUS;
  const p = new Plateau(j), fait = [0, 0], record: (Corps13 | null)[] = [null, null];
  for (const i of DEUX) {
    if (!(await p.cadre(i))) return i ? { ok: true, note: 0.5, duel: 0 } : REFUS;
    let barre = 1, but = BARRES[0], tenu = 0, etat = 0, quand = 0, haut = 1, terre = false;
    const debout = () => p.suit.debout || 0.7;
    j.tableau((g, u) => {
      p.pas();
      const c = p.suit.c, H = 480, sol = 720, dt = 1 / 60;
      barre = lerp(barre, but, 0.08);
      if (c) {
        const h = taille(c);
        if (h) haut = lerp(haut, h / debout(), 0.3);
        // Hands or bottom on the floor: that would be crawling.
        const bas = max(vu(c, 11) ? c[11][1] : 0, vu(c, 12) ? c[12][1] : 0), prof = [c[5], c[6]].some((q) => q[0] > -5 && q[1] > bas - 0.045 * debout()) || max(c[7][1], c[8][1]) > bas - 0.06 * debout();
        terre = prof;
      }
      if (etat === 1) tenu = haut < but - 0.012 && !terre && p.suit.la(j.temps) ? tenu + dt : max(0, tenu - dt * 0.6);
      // Two torches, and the bar between them.
      const y = sol - barre * H;
      for (const s of [-1, 1]) {
        const x = CX + s * 300;
        g.fillStyle = "#6b3f22", box(g, x - 11, 200, 22, sol - 190, 8), g.fill();
        for (let a = 0; a < 5; a++) (g.fillStyle = "rgba(255,255,255,.14)"), g.fillRect(x - 11, 240 + a * 100, 22, 8);
        for (let a = 0; a < 4; a++) (g.fillStyle = ["#ff4d2e", "#ff8a1f", "#ffc531", "#fff3b0"][a]), disc(g, x + 4 * sin(u * 9 + a + s), 178 - a * 5 - 5 * sin(u * 11 + a), 30 - a * 7, 46 - a * 10), g.fill();
        g.fillStyle = "rgba(255,150,40,.1)", disc(g, x, 178, 130 + 10 * sin(u * 7 + s)), g.fill();
      }
      const bouge = etat === 3 ? 8 * sin(u * 40) * max(0, 1 - (j.temps - quand) * 2) : 0;
      const plateau = () => {
        g.fillStyle = "rgba(0,0,0,.3)", box(g, CX - 306, y - 4 + bouge, 612, 24, 12), g.fill();
        for (let a = 0; a < 12; a++) (g.fillStyle = a % 2 ? "#fff6e2" : etat === 2 ? j.tons.frais : j.tons.vif), g.fillRect(CX - 306 + a * 51, y - 10 + bouge, 51, 20);
        if (tenu > 0 && etat === 1) (g.fillStyle = j.tons.frais), g.fillRect(CX - 306, y - 10, 612 * clamp(tenu / 0.7), 20);
      };
      g.strokeStyle = "rgba(255,255,255,.2)", (g.lineWidth = 6), g.beginPath(), g.moveTo(CX - 420, sol + 14), g.lineTo(CX + 420, sol + 14), g.stroke();
      if (c) pantin(g, pose(c, CX, sol + 6, H, debout()), j.nom(i), H, u, { joie: etat === 3 ? -1 : etat === 2 ? 1 : 0.3 });
      plateau();
      write(g, `${Math.round(barre * 100)}`, CX + 372, y + 2, { size: 60, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      if (terre && etat === 1) write(g, "On ne rampe pas !", CX, 130, { size: 60, color: j.tons.vif, shade: "rgba(0,0,0,.5)" });
      else write(g, etat === 2 ? "Dessous !" : etat === 3 ? "Clong !" : "Plus bas…", CX, 130, { size: 76, color: etat === 2 ? j.tons.frais : etat === 3 ? j.tons.vif : j.tons.or, shade: "rgba(0,0,0,.5)" });
      puce(g, j, i);
      // The mark to beat.
      if (i && fait[0]) {
        const q = sol - BARRES[fait[0] - 1] * H;
        g.setLineDash([14, 12]), (g.strokeStyle = CAMP[0]), (g.lineWidth = 4), g.beginPath(), g.moveTo(CX - 300, q), g.lineTo(CX + 300, q), g.stroke(), g.setLineDash([]);
        tete(g, j.nom(0), CX - 356, q, 34, { t: u, joie: 0 });
      }
    });
    j.sono.musique("fete");
    for (let k = 0; k < BARRES.length; k++) {
      but = BARRES[k];
      tenu = 0;
      etat = 0;
      j.sono.jouer("glisse", { rate: 1 - k * 0.05 });
      await j.attendre(0.9);
      j.temoin = () => ({ quoi: "limbo", but, c: modele(POSES[1].p), qui: i });
      etat = 1;
      const s = 7.5 - k * 0.2;
      j.compte(s);
      const ok = await j.jusqua(() => tenu > 0.7, s);
      j.compte(null);
      etat = ok ? 2 : 3;
      quand = j.temps;
      j.temoin = null;
      if (!ok) {
        j.sono.jouer("cloche", { rate: 0.7 }), j.sono.jouer("sabots", { vol: 0.5 });
        j.joie[i] = -0.8;
        await j.dire(j.une("limbo_non"), "joie", "rit");
        break;
      }
      fait[i] = k + 1;
      record[i] = p.suit.c && p.suit.c.map(([x, y]) => [x, y]);
      j.joie[i] = 1;
      j.signe(i, "oui");
      j.sono.jouer("bon", { rate: 1 + k * 0.06 });
      j.scene.eclat(CX, 400, "#ffe36b", 14, 300);
      if (k % 2) await j.dire(j.une("limbo_oui"), "choc", "applaudit");
      else await j.attendre(0.5);
      // Beaten already: no need to break one's back.
      if (i && fait[1] > fait[0] + 1) break;
    }
    if (!i) await j.dire(j.une("encore"), "calme", "montre");
  }
  j.ecoute = null;
  const roi: Qui | -1 = fait[0] === fait[1] ? -1 : fait[0] > fait[1] ? 0 : 1;
  return { ok: true, duel: roi, note: clamp(max(...fait) / BARRES.length + 0.15) };
};

// --- Marcel says ----------------------------------------------------------------------------------------------------
export const jacques: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "oeil", quoi: "corps", dit: "Un filme, un bouge" }))) return REFUS;
  const p = new Plateau(j), pts = [0, 0], N = 8;
  for (const i of DEUX) {
    if (!(await p.cadre(i))) return i ? { ok: true, note: 0.5, duel: 0 } : REFUS;
    const suite = shuffle(ORDRES.map((_, k) => k)), got: (boolean | null)[] = Array<null>(N).fill(null), pieges = new Set(shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 3));
    let mot = "", dit = true, etat = 0, quand = 0, q = 0, tenu = 0, reste = 1;
    j.tableau((g, u) => {
      p.pas();
      const c = p.suit.c;
      if (etat === 1 && c && p.suit.la(j.temps)) tenu = FAIT[q](c, p.suit.debout || 0.7) ? tenu + 1 / 60 : max(0, tenu - 1 / 30);
      const v = j.temps - quand;
      if (mot) {
        const k = back(v * 3.4), fond = etat === 2 ? j.tons.frais : etat === 3 ? j.tons.vif : j.tons.carte;
        g.save(), g.translate(CX, 142), g.scale(k, k), (g.fillStyle = "rgba(0,0,0,.35)"), box(g, -404, -66, 820, 152, 34), g.fill(), (g.fillStyle = fond), box(g, -410, -76, 820, 152, 34), g.fill();
        if (etat > 1) write(g, dit ? "Marcel a dit" : "Il n’a rien dit", 0, -42, { size: 34, color: etat > 1 ? j.tons.nuit : j.tons.or });
        write(g, etat === 3 && !dit ? "C’était un piège !" : mot, 0, etat > 1 ? 18 : 2, { size: 64, w: 760, rows: 1, color: etat > 1 ? j.tons.nuit : j.tons.texte });
        g.restore();
        if (etat === 1) (g.fillStyle = "rgba(255,255,255,.18)"), box(g, CX - 300, 232, 600, 12, 6), g.fill(), (g.fillStyle = reste < 0.35 ? j.tons.vif : j.tons.or), box(g, CX - 300, 232, 600 * clamp(reste), 12, 6), g.fill();
      }
      if (c) pantin(g, pose(c, CX, 722, 352, p.suit.debout || undefined), j.nom(i), 352, u, { joie: etat === 3 ? -1 : etat === 2 ? 1 : 0.2 });
      if (etat === 2) for (let a = 0; a < 10; a++) (g.strokeStyle = `rgba(255,227,107,${max(0, 0.7 - v)})`), (g.lineWidth = 9), g.beginPath(), g.moveTo(CX + sin((a / 10) * TAU) * (230 + v * 120), 530 + sin((a / 10) * TAU + PI / 2) * (230 + v * 120)), g.lineTo(CX + sin((a / 10) * TAU) * (280 + v * 160), 530 + sin((a / 10) * TAU + PI / 2) * (280 + v * 160)), g.stroke();
      puce(g, j, i);
      points(g, j, got, 776);
      if (i) tete(g, j.nom(0), CX + 462, 88, 40, { t: u, joie: 0 }), write(g, String(pts[0]), CX + 532, 92, { size: 56, color: CAMP[0], shade: "rgba(0,0,0,.4)" });
    });
    for (let n = 0; n < N; n++) {
      // Never what is being done already.
      const at = suite.findIndex((x) => !p.suit.c || !FAIT[x](p.suit.c, p.suit.debout || 0.7));
      q = suite.splice(max(0, at), 1)[0];
      dit = !pieges.has(n);
      etat = 0, tenu = 0, mot = "";
      if (dit) await j.dire(`jac_dit.${n % DIT.jac_dit.length}` as never, "calme", "montre");
      mot = ORDRES[q], (quand = j.temps), (etat = 1), (reste = 1);
      const s = max(2.6, 4.6 - n * 0.22), t0 = j.temps;
      j.temoin = () => ({ quoi: "jacques", c: modele(MONTRE[dit ? q : 7]), q, dit, qui: i });
      void j.dire(`jac_ordre.${q}` as never, "fier", "montre").catch(() => 0);
      const fait = await j.jusqua(() => ((reste = 1 - (j.temps - t0) / s), tenu > 0.28), s), bon = fait === dit;
      j.temoin = null;
      etat = bon ? 2 : 3, (quand = j.temps);
      got[n] = bon;
      if (bon) pts[i]++;
      j.joie[i] = bon ? 1 : -0.8;
      j.signe(i, bon ? "oui" : "non");
      j.sono.jouer(bon ? "bon" : "faux", { vol: 0.8, ...son(i) });
      if (!dit && (!bon || random() < 0.5)) await j.dire(j.une(bon ? "jac_sage" : "jac_piege"), bon ? "fier" : "joie", bon ? "montre" : "rit");
      else await j.attendre(0.75);
    }
    if (!i) await j.dire(j.une("encore"), "calme", "montre");
  }
  j.ecoute = null;
  return { ok: true, duel: pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1, note: clamp(max(...pts) / N) };
};
