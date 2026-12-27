// The photo booth, with a jury: what the telephone read in the face decides, and Brigitte.
import { CORPS, HT, L, portrait } from "./corps";
import { DEUX, carte, type Jeu, type Qui } from "./jeu";
import { notes, trait, TRAITS } from "./juges";
import { HUMEURS } from "./mots-jury";
import { embleme } from "./objets";
import { CX, maj, nomDe, regardezLeMur, son, type Souvenir } from "./outils";
import { back, box, clamp, disc, max, shuffle, sin, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { GRIMACES } from "./textes";

/** A judge, holding up a number. */
export function pancarte(g: G, qui: number, x: number, y: number, r: number, n: number | null, k: number, t: number) {
  if (k <= 0) return;
  g.save(), g.translate(x, y), g.scale((r / 60) * k, (r / 60) * k), g.rotate(0.05 * sin(t * 3 + qui * 2) + (qui - 1) * 0.06);
  const f = (c: string, px: number, py: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, px, py, rx, ry, a), g.fill());
  g.fillStyle = "#c98f52", box(g, -6, 30, 12, 60, 5), g.fill();
  f("rgba(0,0,0,.35)", 4, 6, 58), f("#fff6e2", 0, 0, 58), f(["#ff5d8f", "#94603c", "#ffc531"][qui], 0, 0, 50), f("#fff6e2", 0, 0, 43);
  if (n !== null) write(g, String(n), 0, 4, { size: 66, color: "#2b1230" });
  // Who it is, on the edge.
  g.translate(-44, -46), g.scale(0.62, 0.62);
  if (!qui) f("#ff6f96", 0, 0, 30, 27), f("#ffe3c4", 26, 6, 17, 11, 0.4), f("#2b1230", 36, 15, 10, 8, 0.9), f("#fff", 4, -7, 9), f("#2b1230", 6, -6, 5), f("#d8406f", -8, -30, 7, 13, -0.3), f("#d8406f", 4, -33, 7, 13, 0.2);
  else if (qui === 1) {
    g.strokeStyle = "#fff0cf", (g.lineWidth = 11), (g.lineCap = "round");
    for (const s of [-1, 1]) g.beginPath(), g.moveTo(s * 20, -16), g.quadraticCurveTo(s * 46, -20, s * 40, -44), g.stroke();
    f("#8a5132", 0, 0, 32, 30), f("#d9a679", 0, 15, 20, 13), f("#fff", -11, -7, 8), f("#fff", 11, -7, 8), f("#2b1230", -10, -6, 4), f("#2b1230", 12, -6, 4), f("#2b1230", -6, 13, 3), f("#2b1230", 6, 13, 3);
  } else f("#ff3f55", -4, -33, 8, 11), f("#ff3f55", 7, -31, 7, 9), f("#fff", 0, 0, 30, 31), f("#ff9f1c", 29, 3, 13, 7), f("#ff3f55", 24, 17, 6, 9), f("#2b1230", 10, -7, 5), f("#fff", 12, -9, 1.8);
  g.restore();
}
export async function photo(j: Jeu, garde: (s: Souvenir) => void) {
  const corps = shuffle(CORPS), total = [0, 0], pots = [0, 0], chefs: (HTMLCanvasElement | null)[] = [null, null], mieux = [-1, -1];
  let vraies = 0;
  for (let k = 0; k < 2; k++) {
    const q = j.tire("grimace", GRIMACES), mot = GRIMACES[q], got: (HTMLImageElement | null)[] = [null, null], mines: (number[] | null)[] = [null, null], bits: string[][] = [[], []], done = [false, false], note: number[][] = [[], []];
    let dev = 0, rates = 0, tirages: HTMLCanvasElement[] = [], vote = -1, somme = -1;
    j.tableau((g, u) => {
      if (!tirages.length) {
        carte(g, CX, 300, 860, 330, u, j.tons.carte, () => {
          write(g, k ? "Dernière pose" : "Faites la tête", 0, -100, { size: 44, color: j.tons.or });
          write(g, mot, 0, 24, { w: 770, size: 76, rows: 3, color: j.tons.texte });
        }, -0.012);
        DEUX.forEach((i) => {
          const x = CX + (i ? 200 : -200);
          embleme(g, "photo", x, 610, done[i] ? 60 : 84 + 3 * sin(u * 5 + i), u);
          tete(g, j.nom(i), x + 92, 560, 42, { t: j.scene.t, joie: done[i] ? 1 : 0.2 });
          if (k) write(g, String(total[i]), x - 118, 612, { size: 64, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
        });
        return;
      }
      DEUX.forEach((i) => {
        const v = u - dev - i * 1.1;
        if (v < 0) return;
        const z = back(v * 1.8), x = CX + (i ? 232 : -232);
        g.save();
        g.translate(x, 344 + (1 - z) * 260);
        g.rotate((i ? 0.03 : -0.03) + (1 - z) * (i ? 0.7 : -0.7) + 0.01 * sin(u * 2 + i));
        g.scale(0.94, 0.94);
        g.fillStyle = "rgba(0,0,0,.4)", g.fillRect(-194, -290, 404, 578);
        g.fillStyle = "#fffaf0", g.fillRect(-202, -300, 404, 578);
        g.drawImage(tirages[i], -184, -282, 368, (368 * HT) / L);
        write(g, maj(nomDe(j, i)), 0, 246, { size: 40, color: "#2b1230" });
        g.restore();
        g.fillStyle = `rgba(255,255,255,${0.9 * max(0, 1 - v * 3)})`, g.fillRect(-400, -100, 2400, 1100);
        if (vote >= 0) {
          const w = j.temps - vote - i * 1.5;
          for (let n = 0; n < 3; n++) pancarte(g, n, x + (n - 1) * 132, 706, 58, note[i][n] ?? null, back((w - n * 0.34) * 3), u);
        }
        if (somme >= 0) {
          const w = back((j.temps - somme) * 2.4 - i * 0.3), n = total[i];
          if (w > 0) g.save(), g.translate(x - 176, 112), g.scale(w, w), (g.fillStyle = "rgba(0,0,0,.4)"), disc(g, 4, 7, 62), g.fill(), (g.fillStyle = j.tons.or), disc(g, 0, 0, 62), g.fill(), write(g, String(n), 0, 4, { size: 62, color: "#2b1230" }), g.restore();
        }
      });
    });
    j.tous({ t: "photo", dit: mot });
    j.ecoute = (i, r) => {
      if (done[i]) return;
      if (r.r === "passe") return void (done[i] = j.fait[i] = true);
      if (r.r === "mine") return void (Array.isArray(r.v) && r.v.length === TRAITS.length && (mines[i] = r.v.map((x) => clamp(Number(x) || 0))));
      if (r.r !== "photo" || typeof r.d !== "string" || !(r.sur >= 1 && r.sur <= 8) || !(r.k >= 0 && r.k < r.sur) || r.d.length > 50000) return;
      if (!r.k) bits[i] = [];
      bits[i][r.k] = r.d;
      if (bits[i].filter((x) => x !== undefined).length < r.sur) return;
      const url = bits[i].join("");
      bits[i] = [];
      // Never a word lost: a picture that is none is asked for again.
      const ratee = () => !done[i] && j.change(i, { encore: ++rates });
      if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) return ratee();
      const img = new Image();
      img.onerror = ratee;
      img.onload = () => {
        if (done[i]) return;
        got[i] = img;
        done[i] = j.fait[i] = true;
        j.sono.jouer("photo", son(i));
        j.montre(i, { t: "mur", mot: "Dans la boîte" });
      };
      img.src = url;
    };
    j.compte(90);
    await j.jusqua(() => done[0] && done[1], 90);
    j.compte(null);
    j.ecoute = null;
    j.fait = [false, false];
    regardezLeMur(j, "Le jury regarde…");
    j.sono.jouer("roule");
    await j.attendre(1.3);
    dev = j.temps - j.pendu;
    tirages = DEUX.map((i) => portrait(corps[(k * 2 + i) % corps.length], got[i], j.nom(i)));
    j.sono.jouer("photo");
    j.sono.jouer("photo", { apres: 1.1, pan: 0.4 });
    await j.attendre(2.2);
    DEUX.forEach((i) => got[i] && (vraies++, garde({ photo: tirages[i], mot })));
    if (!k) await j.dire(j.une("jury"), "fier", "montre");
    DEUX.forEach((i) => (note[i] = got[i] ? notes(mines[i], HUMEURS[q]) : [0, 0, 0]));
    vote = j.temps;
    for (const i of DEUX) {
      for (let n = 0; n < 3; n++) j.sono.jouer("pose", { apres: 0.1 + n * 0.34, rate: 0.9 + n * 0.12, pan: i ? 0.4 : -0.1 });
      const de = j.temps;
      if (got[i]) await j.dire(j.une(trait(mines[i])), "choc", i ? "rit" : "montre");
      await j.jusqua(() => j.temps - de > 1.5, 2);
    }
    DEUX.forEach((i) => {
      const s = note[i].reduce((a, b) => a + b, 0);
      total[i] += s;
      if (got[i] && s > mieux[i]) (mieux[i] = s), (chefs[i] = tirages[i]);
    });
    somme = j.temps;
    j.sono.jouer("adjuge");
    j.joie = total[0] === total[1] ? [0.5, 0.5] : total[0] > total[1] ? [1, -0.4] : [-0.4, 1];
    await j.attendre(1.8);
    // The jury can be bought; not every night, and not when nobody drinks.
    if (k && j.mode === "verre" && Math.abs(total[0] - total[1]) < 9) {
      await j.dire(j.une("corruption"), "doute", "montre");
      const PRIX = 3, vue = (i: Qui) => j.montre(i, pots[i] < PRIX ? { t: "mur", mot: pots[i] ? `+${pots[i]}` : "Le jury est à vendre", ok: "1 gorgée = 1 point" } : { t: "mur", mot: "Il a tout pris !" });
      DEUX.forEach(vue);
      j.ecoute = (i, r) => {
        if (r.r !== "ok" || pots[i] >= PRIX) return;
        pots[i]++, total[i]++;
        j.sono.jouer("piece", { ...son(i), rate: 1 + pots[i] * 0.1 });
        j.scene.eclat(CX + (i ? 56 : -408), 112, "#ffe36b", 10, 260);
        somme = j.temps - 0.25;
        vue(i);
      };
      j.compte(9);
      await j.jusqua(() => pots[0] >= PRIX && pots[1] >= PRIX, 9);
      j.compte(null);
      j.ecoute = null;
      if (pots[0] + pots[1]) await j.dire(j.une("corrompu"), "fier");
    }
  }
  const roi: Qui | -1 = !vraies || total[0] === total[1] ? -1 : total[0] > total[1] ? 0 : 1;
  const img = roi >= 0 ? chefs[roi] : null;
  if (roi >= 0 && img) {
    j.sono.jouer("suspense");
    regardezLeMur(j, "Et la plus belle…");
    j.tableau((g, u) => {
      const v = u - 1.6, z = back(v * 1.7);
      if (v < 0) return void write(g, "La plus belle grimace…", CX, 400, { size: 92, w: 900, rows: 2, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      g.save(), g.translate(CX, 400), g.rotate(u * 0.2);
      for (let i = 0; i < 14; i++) (g.fillStyle = i % 2 ? "rgba(255,201,77,.2)" : "rgba(255,93,143,.16)"), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, 900, (i / 14) * TAU, ((i + 1) / 14) * TAU), g.fill();
      g.restore();
      // A golden frame, for the Louvre.
      g.save(), g.translate(CX, 404), g.scale(z, z), g.rotate(-0.02 + 0.01 * sin(u * 2));
      g.fillStyle = "rgba(0,0,0,.4)", g.fillRect(-222, -306, 470, 660), (g.fillStyle = "#c98a1c"), box(g, -238, -322, 476, 656, 14), g.fill(), (g.fillStyle = "#ffd257"), box(g, -226, -310, 452, 632, 10), g.fill(), (g.fillStyle = "#8a5a10"), g.fillRect(-196, -280, 392, 526);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) (g.fillStyle = "#ffe9a0"), disc(g, a * 214, b * 300 + 6, 26), g.fill(), (g.fillStyle = "#c98a1c"), disc(g, a * 214, b * 300 + 6, 13), g.fill();
      g.drawImage(img, -188, -272, 376, (376 * HT) / L);
      g.fillStyle = "#fff6e2", box(g, -170, 254, 340, 54, 8), g.fill(), write(g, maj(nomDe(j, roi as Qui)), 0, 283, { size: 40, w: 320, rows: 1, color: "#2b1230" });
      g.restore();
    });
    await j.attendre(1.6);
    j.sono.jouer("clairon"), j.sono.jouer("applaudit", { vol: 0.7 });
    j.scene.fete(CX, 280, 90);
    j.joie = roi ? [-0.7, 1] : [1, -0.7];
    await j.dire(j.une("jury_gagne"), "choc", "applaudit");
    await j.attendre(1);
  }
  const reste = Math.abs(total[0] - total[1]);
  return { ok: vraies > 0, note: clamp(0.5 + reste / 30), duel: roi, dette: pots as [number, number] };
}
