// Four games for a slow evening: who thought that, a paper for two thumbs, the slowest race there is, and food falling from the sky.
import { escargot } from "./bidules";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { PENSEES } from "./mots-fumette";
import { PLUIE } from "./pluie";
import { herbe, roule as peau, volutes } from "./joint";
import { choisir, CX, electeurs, maj, nomDe, points, revele, son, type Manche } from "./outils";
import { abs, back, box, clamp, cos, disc, exp, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { echange, est } from "./versions";

// --- A great mind, or a sofa ---------------------------------------------------------------------------------
function buste(g: G, x: number, y: number, r: number, t: number, k: number) {
  g.save(), g.translate(x, y), g.scale(r / 100, r / 100), (g.globalAlpha = k);
  const f = (c: string, px: number, py: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, px, py, rx, ry, a), g.fill());
  g.fillStyle = "#b9b3a6", box(g, -62, 92, 124, 34, 8), g.fill(), (g.fillStyle = "#e9e4d8"), box(g, -46, 60, 92, 40, 20), g.fill();
  f("#d8d2c4", 0, 34, 54, 52), f("#f1ece0", 0, -16, 52, 60);
  for (let i = 0; i < 9; i++) f("#d8d2c4", (i - 4) * 12, 38 + 16 * cos((i - 4) * 0.4) + 2 * sin(t * 2 + i), 11, 17);
  for (let i = 0; i < 9; i++) f("#d8d2c4", sin((i - 4) * 0.42) * 54, -20 - cos((i - 4) * 0.42) * 56, 15);
  for (const s of [-1, 1]) f("#b9b3a6", s * 20, -18, 9, 7), (g.fillStyle = "#c9c3b5"), box(g, s * 20 - 16, -38 + 2 * sin(t * 1.4), 32, 8, 4), g.fill();
  f("#d8d2c4", 0, 2, 9, 15), (g.strokeStyle = "#a79f8f"), (g.lineWidth = 5), (g.lineCap = "round"), g.beginPath(), g.moveTo(-13, 26), g.lineTo(13, 26), g.stroke();
  g.restore();
}
function perche(g: G, x: number, y: number, r: number, t: number, k: number) {
  g.save(), g.translate(x, y + 6 * sin(t * 1.6)), g.scale(r / 100, r / 100), (g.globalAlpha = k);
  g.fillStyle = "#b9e8c8";
  for (let i = 0; i < 8; i++) disc(g, cos((i / 8) * TAU) * 62, sin((i / 8) * TAU) * 40 + 4 * sin(t * 2 + i), 38), g.fill();
  g.fillStyle = "#d9f7e2", disc(g, 0, 0, 66, 50), g.fill();
  for (const s of [-1, 1]) (g.fillStyle = "#fff"), disc(g, s * 24, -8, 18), g.fill(), (g.fillStyle = "#ff8f8f"), disc(g, s * 24 + 4 * sin(t), -6, 11), g.fill(), (g.fillStyle = "#2b1230"), disc(g, s * 24 + 4 * sin(t), -6, 6), g.fill(), (g.fillStyle = "#b9e8c8"), g.fillRect(s * 24 - 20, -28, 40, 14);
  g.strokeStyle = "#2b1230", (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath(), g.arc(4, 14, 18, 0.2, PI - 0.4), g.stroke();
  g.restore();
}
export const philo: Manche["joue"] = async (j) => {
  const N = 7, got: (boolean | null)[] = Array<null>(N).fill(null);
  let bons = 0;
  // About as many of each, in no order.
  const vrais = shuffle([1, 1, 1, 0, 0, 0, random() < 0.5 ? 1 : 0]);
  for (let n = 0; n < N; n++) {
    const k = j.tire("pensee", PENSEES, (x) => !!x.qui === !!vrais[n]), q = PENSEES[k];
    let vote: [number, number] | null = null, de = 0;
    j.tableau((g, u) => {
      const v = vote ? j.temps - de : 0, bas = back(u * 2.4);
      points(g, j, got, 74);
      g.save(), g.translate(CX, 292 + (1 - bas) * 60), g.rotate(-0.008);
      g.fillStyle = "rgba(0,0,0,.35)", box(g, -424, -146, 860, 306, 30), g.fill(), (g.fillStyle = "#fff6e2"), box(g, -430, -156, 860, 306, 30), g.fill();
      write(g, `« ${q.dit} »`, 0, vote && v > 0.6 ? -24 : 0, { size: 50, w: 780, rows: 4, color: "#2b1230", lead: 1.12 });
      if (vote && v > 0.6) write(g, q.qui ?? "Un type perché", 0, 108, { size: 40 * back((v - 0.6) * 3), color: q.qui ? "#9a6b1f" : "#1d8f6a" });
      g.restore();
      [0, 1].forEach((c) => {
        const x = CX + (c ? 230 : -230), bon = vote && !!q.qui === !c, z = vote ? (bon ? 1.16 + 0.03 * sin(u * 8) : 0.86) : 1;
        (c ? perche : buste)(g, x, 580, 104 * z, u, vote && !bon ? 0.4 : 1);
        write(g, c ? "Perché" : "Philosophe", x, 750, { size: 44, color: bon ? j.tons.frais : j.tons.texte, shade: "rgba(0,0,0,.5)" });
        if (vote && j.camps) electeurs(g, j, c, x, 652, v, { joie: bon ? 1 : -0.6 }); else if (vote) DEUX.forEach((i) => vote![i] === c && tete(g, j.nom(i), x + (i ? 116 : -116), 660, 44 * back(v * 3), { t: u, joie: bon ? 1 : -0.6 }));
      });
    });
    j.tous({ t: "mur", mot: "Écoutez le sage" });
    j.temoin = () => ({ quoi: "philo", bon: q.qui ? 0 : 1 });
    const lit = j.dire(`pensee.${k}` as never, "calme", "montre").catch(() => 0);
    await j.attendre(0.8);
    const r = choisir(j, "Alors ?", ["Philosophe", "Perché"], 24);
    const got2 = await r;
    void lit;
    vote = got2, (de = j.temps);
    const ok = got2.every((x) => x === (q.qui ? 0 : 1)), un = got2.some((x) => x === (q.qui ? 0 : 1));
    got[n] = ok, ok && bons++, j.juge(q.qui ? 0 : 1);
    j.sono.jouer("roule", { vol: 0.5 });
    await j.attendre(0.65);
    await revele(j, ok);
    DEUX.forEach((i) => (j.joie[i] = got2[i] === (q.qui ? 0 : 1) ? 1 : -0.7));
    if (random() < 0.5) await j.dire(j.une(ok || un ? "philo_oui" : "philo_non"), ok ? "choc" : "joie");
    await j.dire(`pensee_suite.${k}` as never, "fier", "montre");
    await j.attendre(0.3);
  }
  j.temoin = null;
  return { ok: bons >= 4, note: clamp(bons / N + 0.1) };
};

// --- Two thumbs, one paper ---------------------------------------------------------------------------------------
/** How thick it is at a given point, once rolled that much: 1 at first, .3 when it is tight. */
const epais = (p: number) => 0.24 + 0.76 * exp(-p * 1.5);
const MODELES = [{ mot: "Le classique", a: 1, b: 1 }, { mot: "La trompette", a: 1.25, b: 0.45 }, { mot: "Le cure-dent", a: 1.4, b: 1.4 }, { mot: "La carotte", a: 0.5, b: 1.2 }, { mot: "Le nem", a: 0.42, b: 0.42 }] as const;
export const roule: Manche["joue"] = async (j) => {
  const suite = [0, ...shuffle([1, 2, 3, 4]).slice(0, 2)], notes: number[] = [];
  for (let n = 0; n < 3; n++) {
    const m = MODELES[suite[n]], p = [0, 0], vu = [0, 0], miettes: number[][] = [], fait = [false, false];
    let pas: "roule" | "colle" | "tortille" = "roule", etape = [0, 0], fini = 0, allume = 0, tombe = 0, avant = 0;
    const cible = [m.a, m.b], ecart = (i: Qui) => abs(epais(p[i]) - epais(cible[i]));
    j.tableau((g, u) => {
      const dt = min(0.05, u - avant);
      avant = u;
      for (const i of DEUX) vu[i] = lerp(vu[i], p[i], 0.2);
      // Askew: it falls out of the wide end.
      if (pas === "roule" && !fini && abs(vu[0] - vu[1] - (m.a - m.b) * min(1, (vu[0] + vu[1]) / (m.a + m.b))) > 0.3 && random() < 0.35) {
        const i = vu[0] < vu[1] ? 0 : 1;
        miettes.push([CX + (i ? 330 : -330), 430, (i ? 1 : -1) * random() * 4, -random() * 4, random() * 6]), (tombe += dt);
      }
      write(g, m.mot, CX, 110, { size: 80, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      // What it should look like, once done.
      const X0 = CX - 330, X1 = CX + 330, D = X1 - X0, large = (q: number, i: Qui) => (i ? 128 : 78) * epais(q), serre = (i: Qui) => { const but = large(cible[i], i), r = large(vu[i], i); return r > but ? but + (r - but) * 0.6 : r; };
      g.save(), (g.fillStyle = "rgba(255,255,255,.1)"), box(g, CX - 200, 168, 400, 120, 30), g.fill(), g.translate(CX - 160, 228), peau(g, 280, 0.42 * large(m.a, 0), 0.42 * large(m.b, 1), { t: u, feu: false }), g.restore();
      const y = 470 + 4 * sin(u * 2), ra = serre(0), rb = serre(1), carton = min(ra, large(m.a, 0)), R = (x: number) => lerp(ra, rb, (x - X0) / D);
      // A tray, for what falls.
      g.fillStyle = "rgba(0,0,0,.28)", box(g, CX - 420, y + 100, 840, 24, 12), g.fill();
      const ferme = pas === "roule" ? 0 : pas === "colle" ? 1 : 2, ouvre = (i: Qui) => (ferme === 2 || fini ? 0 : ferme ? 1 - clamp(etape[i]) : clamp(1 - vu[i] / cible[i], 0, 1) * 1.9 + 1), pa = 34 * ouvre(0), pb = 34 * ouvre(1), tors = ferme === 2 || fini ? clamp((etape[0] + etape[1]) / 2) : 0;
      if (allume) {
        const v = j.temps - allume, k = clamp(v * 2);
        g.save(), g.translate(X0 - 30, y), peau(g, D + 60, ra, rb, { t: u, chaud: 0.5 + 0.5 * sin(v * 3) * k, filtre: 0.17 }), g.restore(), volutes(g, X1 + 60, y - 20, 330, u, k * 1.4);
      } else {
        // The sheet, standing up behind: thin, see-through, with a strip of gum along the top.
        const o0 = X0 + 74, bord = (x: number) => { const q = (x - o0) / (X1 - o0); return y - R(x) * 0.55 - R(x) * 0.45 - lerp(pa, pb, q) - 5 * sin(q * 7 + u) * min(1, lerp(pa, pb, q) / 60); };
        if (pa + pb > 1) {
          const q = g.createLinearGradient(0, y - 190, 0, y); q.addColorStop(0, "rgba(255,253,246,.96)"), q.addColorStop(1, "rgba(214,202,172,.96)");
          const feuille = () => { g.beginPath(), g.moveTo(o0, y); for (let i = 0; i <= 16; i++) { const x = lerp(o0, X1, i / 16); g.lineTo(x, bord(x)); } g.lineTo(X1, y), g.closePath(); };
          g.fillStyle = q, feuille(), g.fill(), g.save(), feuille(), g.clip(), (g.strokeStyle = "rgba(140,120,80,.16)"), (g.lineWidth = 2), g.beginPath();
          for (let i = 1; i < 14; i++) { const x = lerp(o0, X1, i / 14); g.moveTo(x, y), g.lineTo(x + 6 * sin(i * 4), y - 260); } g.stroke(), g.restore();
          // The gum: it shines once licked, from both ends at once.
          for (let i = 0; i < 16; i++) { const a = lerp(o0, X1, i / 16), b = lerp(o0, X1, (i + 1) / 16), z = (i + 0.5) / 16, mouille = ferme === 1 && (z < etape[0] / 2 || z > 1 - etape[1] / 2); g.strokeStyle = mouille ? "rgba(120,205,255,.95)" : "rgba(196,160,96,.75)", (g.lineWidth = mouille ? 11 : 7), g.beginPath(), g.moveTo(a, bord(a) + 7), g.lineTo(b, bord(b) + 7), g.stroke(); }
        }
        // What goes in: a long heap, lower and lower as the paper closes on it.
        const plein = pas === "roule" ? clamp(1.1 - (vu[0] + vu[1]) / (m.a + m.b)) : 0;
        if (plein > 0.02) for (let i = 0; i < 64; i++) { const x = o0 + 14 + ((i * 97) % (X1 - o0 - 28)), z = R(x); herbe(g, x, y - z * 0.8 - (14 + 46 * plein) * (((i * 37) % 10) / 10), 13 + (i % 4) * 4, i); }
        // The roll itself, turning under the thumbs: its tip, its paper, its open end.
        g.save(), g.translate(X0, y), peau(g, D, ra, rb, { t: u, feu: false, tortillon: tors, filtre: 0.15, carton });
        g.strokeStyle = "rgba(120,96,60,.3)", (g.lineWidth = 3);
        if (pas === "roule") for (let i = 0; i < 4; i++) { const q = (((i / 4 + (vu[0] + vu[1]) * 1.6) % 1) + 1) % 1, z = -cos(q * PI); g.globalAlpha = sin(q * PI), g.beginPath(), g.moveTo(D * 0.16, lerp(ra, rb, 0.16) * z), g.quadraticCurveTo(D * 0.5, lerp(ra, rb, 0.5) * z + 5, D, rb * z), g.stroke(); }
        g.restore();
      }
      for (const c of miettes) (c[3] += 0.35), (c[0] += c[2]), (c[1] += c[3]), c[1] < 860 && ((g.fillStyle = "#6fae4e"), disc(g, c[0], c[1], 7 + (c[4] % 4)), g.fill());
      // One gauge each: where it is, where to stop.
      DEUX.forEach((i) => {
        const x = CX + (i ? 490 : -490), ok = pas === "roule" ? ecart(i) < 0.07 : etape[i] >= 0.98;
        tete(g, j.nom(i), x, 282, 50, { t: u, joie: ok ? 1 : 0.1 });
        const H = 250, y0 = 590, val = pas === "roule" ? clamp(p[i] / 1.6) : clamp(etape[i]);
        g.fillStyle = "rgba(0,0,0,.4)", box(g, x - 15, y0 - H, 30, H, 15), g.fill();
        if (pas === "roule") (g.fillStyle = j.tons.frais), box(g, x - 15, y0 - H * clamp((cible[i] + 0.16) / 1.6), 30, (H * 0.32) / 1.6, 8), g.fill();
        g.fillStyle = ok ? "#fff" : CAMP[i], disc(g, x, y0 - 14 - (H - 28) * val, 19), g.fill();
      });
      if (fini) write(g, `${Math.round(notes[n] * 20)} / 20`, CX, 700, { size: 110 * back((j.temps - fini) * 2.6), color: notes[n] > 0.62 ? j.tons.frais : j.tons.vif, shade: "rgba(0,0,0,.5)" });
      else write(g, pas === "roule" ? "Dans le vert, et stop !" : pas === "colle" ? "On lèche…" : "On tortille…", CX, 700, { size: 46, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
      points(g, j, [0, 1, 2].map((k) => (notes[k] === undefined ? null : notes[k] > 0.62)), 800);
    });
    j.temoin = () => ({ quoi: "roule", pas, cible, p, etape });
    j.ecoute = (i, r) => {
      if (r.r !== "rouleau") return;
      const v = clamp(Number(r.p) || 0, 0, 1.6);
      if (pas === "roule") (p[i] = v), (fait[i] = ecart(i) < 0.07);
      else etape[i] = max(etape[i], v);
    };
    j.tous((i) => ({ t: "rouleau", pas: "roule", dit: i ? "Le bout droit" : "Le bout gauche" }));
    j.sono.jouer("papier");
    if (n) await j.attendre(0.3);
    // It is over when both have stopped in the green, or when time is.
    j.compte(16);
    let calme = j.temps, la = "";
    await j.jusqua(() => {
      const s = `${p}`;
      if (s !== la || !fait[0] || !fait[1]) (la = s), (calme = j.temps);
      return j.temps - calme > 1;
    }, 16);
    j.compte(null);
    notes[n] = undefined as never;
    for (const [e, mot, id] of [["colle", "Léchez du doigt  →", "roule_colle"], ["tortille", "Tortillez !", "roule_tortille"]] as const) {
      pas = e, (etape = [0, 0]);
      j.tous({ t: "rouleau", pas: e, dit: mot });
      j.sono.jouer(e === "colle" ? "glisse" : "papier", { rate: 1.2 });
      if (!n) void j.dire(j.une(id), "joie", "montre").catch(() => 0);
      await j.jusqua(() => etape[0] >= 0.98 && etape[1] >= 0.98, 7);
    }
    const e = ecart(0) + ecart(1), laisse = (2 - clamp(etape[0]) - clamp(etape[1])) / 2;
    notes[n] = clamp(1 - e * 1.5 - min(0.25, tombe * 0.25) - laisse * 0.2);
    j.ecoute = j.temoin = null;
    fini = j.temps, (allume = j.temps + 0.0001);
    const v = notes[n], bon = v > 0.62;
    j.sono.jouer("craie"), j.sono.jouer("flambe", { vol: 0.5, apres: 0.2 });
    await revele(j, bon);
    regardez(j);
    await j.dire(`roule_note.${v > 0.92 ? floor(random() * 2) : v > 0.62 ? 2 : v > 0.42 ? pick([3, 4]) : 5}` as never, bon ? "fier" : "joie", bon ? "applaudit" : "rit");
    await j.attendre(0.6);
  }
  const m = notes.reduce((s, v) => s + v, 0) / 3;
  return { ok: notes.filter((v) => v > 0.62).length >= 2, note: clamp(m) };
};
const regardez = (j: Jeu) => j.tous({ t: "mur", mot: "Regardez le mur" });

// --- The slowest race there is ----------------------------------------------------------------------------------------
export const escargots: Manche["joue"] = async (j) => {
  const x = [0, 0], vu = [0, 0], la = [false, false], parti = [0, 0], bouge = [0, 0], issue = ["", ""], C = ["#ff5d8f", "#5cc9ff"], MAX = 50;
  let depart = 0, secoue = 0, cri = "", fin = 0;
  j.sono.musique("lagune");
  j.tableau((g, u) => {
    const t = secoue ? max(0, 1 - (j.temps - secoue) * 1.6) : 0;
    g.save(), g.translate(10 * t * sin(u * 60), 6 * t * cos(u * 51));
    write(g, depart ? "Le dernier gagne" : "Doigt sur l’escargot…", CX, 92, { size: 62, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    DEUX.forEach((i) => {
      const y = 300 + i * 230, x0 = CX - 400, L = 760;
      vu[i] = lerp(vu[i], x[i], 0.12);
      g.fillStyle = i ? "#2f5d3a" : "#376b43", box(g, x0 - 50, y - 76, L + 120, 176, 40), g.fill(), (g.fillStyle = "rgba(255,255,255,.07)");
      for (let k = 0; k < 30; k++) g.fillRect(x0 - 40 + ((k * 73) % (L + 90)), y - 60 + ((k * 41) % 130), 3, 12);
      // The finish, which nobody wants to reach.
      for (let k = 0; k < 8; k++) (g.fillStyle = k % 2 ? "#fff6e2" : "#2b1230"), g.fillRect(x0 + L, y - 76 + k * 22, 16, 22), (g.fillStyle = k % 2 ? "#2b1230" : "#fff6e2"), g.fillRect(x0 + L + 16, y - 76 + k * 22, 16, 22);
      const px = x0 + vu[i] * L, vit = max(0, 1 - (j.temps - bouge[i]) / 1.4), etat = issue[i];
      g.fillStyle = "rgba(200,245,215,.4)", box(g, x0 - 40, y + 44, max(12, px - x0 + 10), 16, 8), g.fill();
      escargot(g, px, y, 60, C[i], u + i, { va: vit, dort: etat === "dort" });
      tete(g, j.nom(i), px - 10, y - 74 + (etat ? 0 : 3 * sin(u * 2 + i)), 36, { t: u, joie: etat ? -1 : 0.2 });
      if (etat) write(g, { dort: "Zzz…", tombe: "Tombé !", fini: "Trop vite !" }[etat] ?? "", px + 130, y - 66, { size: 46, color: j.tons.or, shade: "rgba(0,0,0,.6)" });
      else if (depart) {
        // How long before it falls asleep.
        g.strokeStyle = "rgba(0,0,0,.4)", (g.lineWidth = 9), disc(g, x0 + L + 62, y, 25), g.stroke();
        g.strokeStyle = vit > 0.45 ? j.tons.frais : j.tons.vif, g.beginPath(), g.arc(x0 + L + 62, y, 25, -PI / 2, -PI / 2 + TAU * clamp(vit)), g.stroke();
      }
    });
    g.restore();
    if (t > 0) write(g, cri, CX, 420, { size: 170 * back((1 - t) * 6), w: 900, rows: 2, color: j.tons.vif, shade: "rgba(0,0,0,.6)" });
  });
  j.temoin = () => ({ quoi: "escargots", depart, x });
  j.ecoute = (i, r) => {
    if (r.r !== "bave" || fin) return;
    const p = clamp(Number(r.x) || 0);
    la[i] = !!r.b;
    if (!parti[i] && r.b) (parti[i] = j.temps), j.sono.jouer("pop", son(i)), (j.fait[i] = true);
    if (!depart) return void (x[i] = 0, parti[i] && ((bouge[i] = j.temps), (base[i] = p)));
    const q = clamp((p - base[i]) / (1 - base[i]));
    if (q > x[i] + 0.0015) (x[i] = q), (bouge[i] = j.temps);
    if (!issue[i] && !r.b) issue[i] = "tombe";
    if (!issue[i] && x[i] >= 0.985) issue[i] = "fini";
  };
  const base = [0, 0];
  j.fait = [false, false];
  j.tous({ t: "bave", dit: "Le plus lentement possible" });
  await j.jusqua(() => la[0] && la[1], 25);
  j.fait = [false, false];
  for (const k of [0, 1, 2]) j.sono.jouer("bip", { apres: k * 0.6 });
  await j.attendre(1.8);
  j.sono.jouer("coupe");
  depart = j.temps, (bouge[0] = bouge[1] = depart + 1.2);
  j.compte(MAX);
  let prochain = 9 + random() * 4, crie = false;
  const tick = () => {
    for (const i of DEUX) if (!issue[i] && j.temps - bouge[i] > 1.4) issue[i] = la[i] || !parti[i] ? "dort" : "tombe";
    return !!issue[0] || !!issue[1];
  };
  while (!tick() && j.temps - depart < MAX) {
    await j.jusqua(() => tick() || j.temps - depart > prochain, MAX - (j.temps - depart));
    if (issue[0] || issue[1] || j.temps - depart >= MAX) break;
    if (!crie) {
      // Somebody wants them to hurry.
      const k = j.une("course_bouh");
      cri = ["Bouh !", "Un hérisson !", "Salade !"][Number(k.split(".")[1])] ?? "Bouh !";
      secoue = j.temps, j.sono.jouer("tonnerre", { vol: 0.7 }), j.signe(0, "toc"), j.signe(1, "toc");
      void j.dire(k, "choc", "rit").catch(() => 0);
    } else void j.dire(j.une("course_calme"), "calme", "montre").catch(() => 0);
    crie = !crie;
    prochain = j.temps - depart + 8 + random() * 4;
  }
  fin = j.temps;
  j.compte(null);
  j.ecoute = j.temoin = null;
  const [a, b] = issue, roi: Qui | -1 = a && b ? (a === b && abs(x[0] - x[1]) > 0.02 ? (x[0] < x[1] ? 0 : 1) : -1) : a ? 1 : b ? 0 : abs(x[0] - x[1]) < 0.004 ? -1 : x[0] < x[1] ? 0 : 1, pire = (a || b) as "dort" | "tombe" | "fini" | "";
  j.joie = roi < 0 ? [0.3, 0.3] : roi ? [-1, 1] : [1, -1];
  j.sono.jouer(pire === "dort" ? "ronfle" : pire === "tombe" ? "plouf" : "sifflet");
  regardez(j);
  if (pire) await j.dire(j.une(`course_${pire}`), "choc", "rit");
  if (roi >= 0) write0(j, roi as Qui), await j.attendre(1.2);
  return { ok: true, duel: roi, note: clamp(0.5 + (j.temps - depart) / MAX / 2) };
};
const write0 = (j: Jeu, i: Qui) => (j.scene.fete(CX, 300 + i * 200, 50), (j.tampon = { mot: `${maj(nomDe(j, i))} !`, color: CAMP[i], de: j.temps }));

// --- Food from the sky ----------------------------------------------------------------------------------------------------
export const fringale: Manche["joue"] = async (j) => {
  /** `v`, `vx`: its speed; `b`: the one it falls back to after a bounce; `n`: how many times it has bounced. */
  type Chute = { k: number; x: number; y: number; v: number; vx: number; b: number; a: number; r: number; n: number };
  const pos = [-0.4, 0.4], but = [-0.4, 0.4], pile: number[][] = [[], []], chutes: Chute[] = [], quand = [-9, -9], rate = [-9, -9], dt = battement(j), DUREE = 45, inclin = [0, 0], X = (v: number) => CX + v * 410, SOL = 704;
  let bons = 0, sales = 0, perdus = 0, debut = 0, prochain = 0, fini = false, sac: number[] = [], ou = 0;
  const bonnet = shuffle([0, 1]);
  const troque = est(j, "echange") ? [13 + random() * 3, 25 + random() * 3, 35 + random() * 2] : [];
  let [sucre] = bonnet, mue = -9;
  const veut = (i: Qui) => (i === sucre ? 0 : 1), genre = (c: Chute) => PLUIE[c.k][0];
  j.sono.musique("danse");
  const hautDe = (i: Qui) => 618 - min(9, pile[i].length) * 26;
  /** It is over this plate, or already in the pile: close enough is enough. */
  const dessus = (c: Chute, i: Qui) => c.v > 0 && c.y >= hautDe(i) && c.y <= SOL && abs(c.x - X(pos[i])) < 106;
  j.tableau((g, u) => {
    const d = dt(), v = debut ? j.temps - debut : 0;
    if (debut && !fini && troque.length && v > troque[0]) {
      // Each keeps the plate, and gets what the other one had on it.
      troque.shift(), (sucre = 1 - sucre), (mue = j.temps), pile.reverse(), DEUX.forEach((i) => (j.signe(i, "toc"), j.change(i, { dit: veut(i) ? "Le salé pour vous" : "Le sucré pour vous", assiette: veut(i) })));
      j.sono.jouer("sifflet", { vol: 0.8 }), j.sono.parole || void j.dire(j.une("troc"), "choc").catch(() => 0);
    }
    if (debut && !fini && v > prochain && v < DUREE - 1.6) {
      prochain = v + max(0.6, 1.2 - v * 0.015);
      // To each their turn: never five cakes in a row.
      if (!sac.length) sac = shuffle([0, 1, 0, 1, 2]);
      const kind = sac.pop()!, l = PLUIE.map((_, k) => k).filter((k) => PLUIE[k][0] === kind), vite = 205 + v * 3.2 + random() * 40;
      let x = ou;
      while (abs(x - ou) < 170) x = (random() - 0.5) * 800;
      (ou = x), chutes.push({ k: pick(l), x: CX + x, y: -60, v: vite, vx: 0, b: vite, a: random() * 6, r: (random() - 0.5) * 3, n: 0 });
    }
    // An open fridge, up there.
    g.fillStyle = "rgba(255,240,190,.1)", g.beginPath(), g.moveTo(CX - 180, 40), g.lineTo(CX + 180, 40), g.lineTo(CX + 520, 860), g.lineTo(CX - 520, 860), g.fill();
    DEUX.forEach((i) => {
      const x0 = pos[i];
      pos[i] = lerp(pos[i], but[i], 1 - exp(-d * 16));
      inclin[i] = lerp(inclin[i], clamp((pos[i] - x0) * 9, -0.35, 0.35), 0.16);
    });
    for (let n = chutes.length - 1; n >= 0; n--) {
      const c = chutes[n];
      (c.v = min(c.b, c.v + 1150 * d)), (c.y += c.v * d), (c.x = clamp(c.x + c.vx * d, CX - 430, CX + 430)), (c.a += c.r * d);
      const la = DEUX.filter((i) => dessus(c, i)), q = la.find((i) => genre(c) === veut(i)) ?? la[0];
      if (q === undefined) {
        if (c.y > 900) chutes.splice(n, 1), genre(c) < 2 && perdus++;
        continue;
      }
      const ok = genre(c) === veut(q);
      if (!ok && genre(c) < 2) {
        // Not for this one: off it goes, towards the other plate.
        if (c.n++ > 2) continue;
        (c.v = -470), (c.vx = clamp((X(pos[1 - q]) - c.x) * 1.05, -330, 330)), (c.r *= -2), (quand[q] = j.temps), j.sono.jouer("ressort", { vol: 0.45, ...son(q), rate: 1.2 + 0.15 * c.n });
        continue;
      }
      chutes.splice(n, 1), pile[q].push(c.k);
      if (pile[q].length > 9) pile[q].shift();
      if (ok) bons++, (quand[q] = j.temps), j.sono.jouer("croque", { vol: 0.6, ...son(q), rate: 0.9 + min(0.5, bons * 0.02) }), j.scene.eclat(c.x, c.y, CAMP[q], 9, 220);
      else sales++, (rate[q] = j.temps), j.sono.jouer("faux", { vol: 0.5, ...son(q) }), j.signe(q, "non");
      j.joie[q] = ok ? 1 : -1;
    }
    for (const c of chutes) g.save(), g.translate(c.x, c.y), g.rotate(sin(c.a) * 0.5), g.scale(1.25, 1.25), PLUIE[c.k][1](g, u), g.restore();
    DEUX.forEach((i) => {
      const x = X(pos[i]), y = 690, a = inclin[i], saut = max(0, 1 - (j.temps - quand[i]) * 5);
      g.save(), g.translate(x, y + 60);
      // The higher it is, the more it leans.
      tete(g, j.nom(i), 0, 14, 60 + 6 * saut, { t: u, joie: j.temps - rate[i] < 0.8 ? -1 : j.joie[i] });
      g.translate(0, -66 + 9 * saut), g.rotate(a * 0.4), (g.fillStyle = "rgba(0,0,0,.3)"), disc(g, 3, 8, 104, 16), g.fill(), (g.fillStyle = "#fffaf0"), disc(g, 0, 0, 104, 16), g.fill(), (g.fillStyle = CAMP[i]), disc(g, 0, -3, 74, 10), g.fill();
      pile[i].forEach((k, n) => {
        const h = -24 - n * 26;
        g.save(), g.translate(-a * n * n * 2.6 + 3 * sin(u * 2 + n), h), g.rotate(-a * n * 0.05 + ((k * 7) % 5) * 0.05 - 0.1), g.scale(0.92, 0.72), PLUIE[k][1](g, 0), g.restore();
      });
      g.restore();
      const w = CX + (i ? 296 : -330);
      g.fillStyle = CAMP[i], box(g, w - 130, 40, 260, 78, 39), g.fill(), tete(g, j.nom(i), w - 88, 79, 32, { t: u, joie: 0.6 }), write(g, veut(i) ? "Le salé" : "Le sucré", w + 34, 82, { size: 40, color: j.tons.nuit });
    });
    write(g, String(bons), CX, 86, { size: 100, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    echange(g, CX, 330, 96, j.temps - mue, j.tons.or);
    if (sales) write(g, `− ${sales}`, CX, 156, { size: 44, color: j.tons.vif, shade: "rgba(0,0,0,.5)" });
  });
  j.seuls = true;
  j.temoin = () => ({ quoi: "fringale", sucre, pos, bons, sales, perdus, chutes: chutes.map((c) => ({ g: genre(c), x: (c.x - CX) / 410, y: c.y })) });
  j.ecoute = (i, r) => r.r === "curseur" && (but[i] = clamp(Number(r.x) || 0, -1, 1));
  j.tous((i) => ({ t: "curseur", dit: veut(i) ? "Le salé pour vous" : "Le sucré pour vous", axe: "x", assiette: veut(i), x: but[i] }));
  await j.attendre(1.8);
  j.sono.jouer("cloche");
  debut = j.temps;
  j.compte(DUREE);
  await j.attendre(DUREE);
  fini = true;
  j.compte(null);
  j.ecoute = j.temoin = null;
  const net = bons - sales, part = clamp(net / max(1, bons + perdus) + 0.02), ok = part > 0.5;
  regardez(j);
  await revele(j, ok);
  if (ok) j.scene.fete(CX, 260, 70);
  await j.dire(j.une(ok ? "fringale_oui" : "fringale_non"), ok ? "choc" : "joie", ok ? "applaudit" : "rit");
  await j.attendre(0.5);
  return { ok, note: clamp(part * 1.15) };
};
void smooth;
