// Four games for a slow evening: who thought that, a paper for two thumbs, the slowest race there is, and food falling from the sky.
import { escargot } from "./bidules";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { PENSEES } from "./mots-fumette";
import { choisir, CX, maj, nomDe, points, revele, son, type Manche } from "./outils";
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
        if (vote) DEUX.forEach((i) => vote![i] === c && tete(g, j.nom(i), x + (i ? 116 : -116), 660, 44 * back(v * 3), { t: u, joie: bon ? 1 : -0.6 }));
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
    got[n] = ok, ok && bons++;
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
      const forme = (y: number, a: number, b: number, s: number, plein: boolean) => {
        const L = 330 * s, ra = 104 * s * epais(a), rb = 104 * s * epais(b);
        g.beginPath(), g.moveTo(CX - L, y - ra), g.lineTo(CX + L, y - rb), g.quadraticCurveTo(CX + L + 24 * s, y, CX + L, y + rb), g.lineTo(CX - L, y + ra), g.quadraticCurveTo(CX - L - 24 * s, y, CX - L, y - ra), g.closePath();
        plein ? g.fill() : g.stroke();
      };
      // What it should look like.
      g.save(), (g.fillStyle = "rgba(255,255,255,.12)"), box(g, CX - 190, 168, 380, 120, 30), g.fill(), (g.fillStyle = "#fffaf0"), forme(228, m.a, m.b, 0.42, true), g.restore();
      const y = 470 + 4 * sin(u * 2);
      g.save();
      g.fillStyle = "rgba(0,0,0,.35)", g.translate(6, 14), forme(y, vu[0], vu[1], 1, true), g.translate(-6, -14);
      g.fillStyle = "#fffaf0", forme(y, vu[0], vu[1], 1, true);
      g.clip();
      // It turns: lines on the paper, green inside while it is open.
      for (let i = 0; i < 6; i++) {
        const q = (((i / 6 + (vu[0] + vu[1]) * 1.6) % 1) + 1) % 1;
        g.strokeStyle = `rgba(43,18,48,${0.05 + 0.09 * sin(q * PI)})`, (g.lineWidth = 5), g.beginPath(), g.moveTo(CX - 360, y - 104 * epais(vu[0]) * cos(q * PI)), g.lineTo(CX + 360, y - 104 * epais(vu[1]) * cos(q * PI)), g.stroke();
      }
      const ouvert = pas === "roule" ? clamp(1 - (vu[0] + vu[1]) / (m.a + m.b)) : 0;
      for (let i = 0; i < 60; i++) if (i / 60 < ouvert + 0.02) (g.fillStyle = i % 3 ? "#6fae4e" : "#93cf62"), disc(g, CX - 320 + ((i * 97) % 640), y - 50 + ((i * 37) % 80), 8 + (i % 5)), g.fill();
      if (pas === "colle") (g.fillStyle = "rgba(120,210,255,.7)"), g.fillRect(CX - 340, y - 9, 340 * clamp(etape[0]), 18), g.fillRect(CX + 340 - 340 * clamp(etape[1]), y - 9, 340 * clamp(etape[1]), 18);
      g.restore();
      // The ends: a filter on one side, a twist on the other.
      if (pas !== "roule" || fini) {
        const rb = 104 * epais(vu[1]), ra = 104 * epais(vu[0]), q = pas === "tortille" || fini ? clamp((etape[0] + etape[1]) / 2) : 0;
        g.fillStyle = "#e8b36a", box(g, CX - 352, y - ra, 46, ra * 2, 10), g.fill();
        g.fillStyle = "#fffaf0", g.beginPath(), g.moveTo(CX + 326, y - rb), g.quadraticCurveTo(CX + 370, y - rb * (1 - q * 0.85), CX + 420, y - 9), g.lineTo(CX + 420, y + 9), g.quadraticCurveTo(CX + 370, y + rb * (1 - q * 0.85), CX + 326, y + rb), g.fill();
      }
      if (allume) {
        const v = j.temps - allume, k = clamp(v * 2);
        g.fillStyle = "#ff7a2a", disc(g, CX + 420, y, 15 * k + 3 * sin(u * 14)), g.fill(), (g.fillStyle = "#ffe36b"), disc(g, CX + 420, y, 7 * k), g.fill();
        for (let i = 0; i < 9; i++) {
          const q = (v * 0.34 + i / 9) % 1;
          g.fillStyle = `rgba(230,240,235,${0.32 * (1 - q) * k})`, disc(g, CX + 420 + 46 * sin(q * 7 + i), y - 20 - q * 330, 14 + q * 46), g.fill();
        }
      }
      for (const c of miettes) (c[3] += 0.35), (c[0] += c[2]), (c[1] += c[3]), c[1] < 860 && ((g.fillStyle = "#6fae4e"), disc(g, c[0], c[1], 7 + (c[4] % 4)), g.fill());
      // One gauge each: where it is, where to stop.
      DEUX.forEach((i) => {
        const x = CX + (i ? 410 : -410), ok = pas === "roule" ? ecart(i) < 0.07 : etape[i] >= 0.98;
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
/** Twenty things that fall. 0: sweet, 1: salty, 2: not food. */
export const PLUIE: [number, (g: G, t: number) => void][] = (() => {
  const f = (g: G, c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill()), b = (g: G, c: string, x: number, y: number, w: number, h: number, r = 6) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill()), p = (g: G, c: string, ...l: number[]) => {
    g.fillStyle = c, g.beginPath();
    for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]);
    g.closePath(), g.fill();
  };
  return [
    [0, (g) => (f(g, "#e8a35c", 0, 4, 40, 34), f(g, "#ff7fb0", 0, -2, 37, 28), f(g, "#3a1440", 0, 0, 13, 9), [[-22, -10, "#fff"], [18, -14, "#5cc9ff"], [24, 6, "#ffe36b"], [-14, 14, "#8dffbf"], [6, 18, "#fff"]].forEach(([x, y, c]) => b(g, c as string, (x as number) - 5, y as number, 10, 4, 2)))],
    [0, (g) => (p(g, "#d9954e", -20, 0, 20, 0, 0, 46), f(g, "#fff0c9", 0, -8, 25), f(g, "#ff9ac2", 0, -28, 19), f(g, "#e2343f", 6, -46, 8))],
    [0, (g) => (f(g, "#c98a4b", 0, 0, 36), [[-14, -10], [12, -14], [18, 10], [-8, 14], [2, -1]].forEach(([x, y]) => f(g, "#4a2412", x, y, 6)))],
    [0, (g) => (b(g, "#5a2a16", -36, -26, 72, 52, 7), [0, 1, 2].forEach((i) => [0, 1].forEach((k) => b(g, "#7a3d22", -32 + i * 23, -22 + k * 24, 19, 20, 4))), p(g, "#d8264f", -38, 0, 38, 0, 38, 30, -38, 30))],
    [0, (g) => (p(g, "#ffd9a0", -36, 22, 36, 22, 28, -8, -28, -8), f(g, "#fff6e2", 0, -14, 30, 15), f(g, "#e2343f", 0, -30, 9), p(g, "#ff7fb0", -34, 8, 34, 8, 33, 14, -33, 14))],
    [0, (g) => (f(g, "#ff4d5e", 0, 4, 28, 32), f(g, "#ff4d5e", -14, -8, 18), f(g, "#ff4d5e", 14, -8, 18), p(g, "#4caf50", -16, -24, 16, -24, 0, -12), [[-10, 2], [10, 2], [0, 14], [-4, -8]].forEach(([x, y]) => f(g, "#ffe9a8", x, y, 2.6, 4)))],
    [0, (g, t) => ([0, 1, 2].forEach((i) => f(g, ["#ff5d8f", "#ffc531", "#5cd6a0"][i], -20 + i * 20, 6 + 2 * sin(t * 5 + i), 14, 22)), [0, 1, 2].forEach((i) => f(g, ["#ff5d8f", "#ffc531", "#5cd6a0"][i], -20 + i * 20, -18, 11)))],
    [1, (g) => (p(g, "#ffc94d", -38, -24, 38, -24, 0, 42), p(g, "#d9954e", -42, -32, 42, -32, 38, -20, -38, -20), f(g, "#d8264f", -10, -8, 8), f(g, "#d8264f", 12, -6, 7), f(g, "#d8264f", 0, 14, 7))],
    [1, (g) => (p(g, "#ffd257", -38, 18, 38, 18, 38, -4, -20, -24), p(g, "#ffe487", -38, -2, 38, -4, -20, -24), [[-18, 8, 6], [10, 6, 8], [28, 12, 4]].forEach(([x, y, r]) => f(g, "#e0a52e", x, y, r)))],
    [1, (g) => (b(g, "#a8362f", -40, -14, 80, 28, 14), [[-20, 0], [2, 5], [22, -3], [-6, -6]].forEach(([x, y]) => f(g, "#f3d9cf", x, y, 4)), f(g, "#e9e4d8", -38, 0, 6, 12))],
    [1, (g) => (p(g, "#e2343f", -26, -4, 26, -4, 20, 40, -20, 40), [-18, -9, 0, 9, 18].forEach((x, i) => b(g, "#ffd257", x - 4, -34 + (i % 2) * 8, 8, 36, 2)))],
    [1, (g) => (b(g, "#5f9e3a", -13, -38, 26, 76, 13), [[-4, -20], [5, -6], [-3, 10], [4, 24]].forEach(([x, y]) => f(g, "#87c25a", x, y, 3.4)))],
    [1, (g) => (f(g, "#d9954e", 0, -14, 38, 22), b(g, "#6fae4e", -38, -6, 76, 8, 4), b(g, "#7a3a1f", -36, 1, 72, 13, 6), b(g, "#ffd257", -38, 12, 76, 6, 3), b(g, "#d9954e", -36, 18, 72, 15, 8))],
    [1, (g) => (f(g, "#fffaf0", 0, 0, 40, 32, 0.2), f(g, "#fffaf0", -16, 14, 20), f(g, "#ffb52e", 3, -3, 15), f(g, "rgba(255,255,255,.7)", -2, -8, 4))],
    [2, (g) => (p(g, "#8a9ad8", -16, -40, 14, -40, 14, 6, 40, 18, 36, 36, -16, 32), b(g, "#fff", -18, -42, 34, 12, 4), b(g, "#ff5d8f", -16, -22, 30, 6, 2), f(g, "#e9c79a", 26, 26, 6))],
    [2, (g) => (b(g, "#8de0d0", -36, -20, 72, 44, 18), write(g, "savon", 0, 2, { size: 20, color: "#1d6b5e" }), [[-24, -28], [6, -34], [26, -28]].forEach(([x, y], i) => f(g, "rgba(255,255,255,.75)", x, y, 8 + i * 2)))],
    [2, (g) => (b(g, "#2b2b36", -15, -42, 30, 84, 9), f(g, "#e2343f", 0, -30, 6), [0, 1, 2].forEach((i) => [0, 1].forEach((k) => f(g, "#8a8a9c", -6 + k * 12, -12 + i * 14, 4))))],
    [2, (g) => (f(g, "#c9ced9", 0, 0, 32), f(g, "#8f97a8", 0, 0, 24), f(g, "#c9ced9", 0, 0, 9), [0, 1, 2, 3, 4, 5].forEach((i) => f(g, "#c9ced9", 34 * cos((i / 6) * TAU), 34 * sin((i / 6) * TAU), 7)))],
  ];
})();
export const fringale: Manche["joue"] = async (j) => {
  type Chute = { k: number; x: number; y: number; v: number; a: number; r: number };
  const pos = [-0.4, 0.4], but = [-0.4, 0.4], pile: number[][] = [[], []], chutes: Chute[] = [], quand = [-9, -9], rate = [-9, -9], dt = battement(j), DUREE = 45, inclin = [0, 0], X = (v: number) => CX + v * 430;
  let bons = 0, sales = 0, perdus = 0, debut = 0, prochain = 0, fini = false;
  const bonnet = shuffle([0, 1]);
  const troque = est(j, "echange") ? [13 + random() * 3, 25 + random() * 3, 35 + random() * 2] : [];
  let [sucre] = bonnet, mue = -9;
  const veut = (i: Qui) => (i === sucre ? 0 : 1);
  j.sono.musique("danse");
  const hautDe = (i: Qui) => 640 - min(9, pile[i].length) * 26;
  j.tableau((g, u) => {
    const d = dt(), v = debut ? j.temps - debut : 0;
    if (debut && !fini && troque.length && v > troque[0]) {
      troque.shift(), (sucre = 1 - sucre), (mue = j.temps), DEUX.forEach((i) => ((pile[i].length = 0), j.signe(i, "toc"), j.change(i, { dit: veut(i) ? "Le salé pour vous" : "Le sucré pour vous" })));
      j.sono.jouer("sifflet", { vol: 0.8 }), j.sono.parole || void j.dire(j.une("troc"), "choc").catch(() => 0);
    }
    if (debut && !fini && v > prochain && v < DUREE - 1.6) {
      prochain = v + max(0.5, 1.25 - v * 0.017);
      const r = random(), kind = r < 0.2 ? 2 : r < 0.6 ? 0 : 1, l = PLUIE.map((_, k) => k).filter((k) => PLUIE[k][0] === kind);
      chutes.push({ k: pick(l), x: CX + (random() - 0.5) * 860, y: -60, v: 215 + v * 3.6 + random() * 50, a: random() * 6, r: (random() - 0.5) * 3 });
    }
    // An open fridge, up there.
    g.fillStyle = "rgba(255,240,190,.1)", g.beginPath(), g.moveTo(CX - 180, 40), g.lineTo(CX + 180, 40), g.lineTo(CX + 520, 860), g.lineTo(CX - 520, 860), g.fill();
    DEUX.forEach((i) => {
      const x0 = pos[i];
      pos[i] = lerp(pos[i], but[i], 1 - exp(-d * 11));
      inclin[i] = lerp(inclin[i], clamp((pos[i] - x0) * 9, -0.35, 0.35), 0.16);
    });
    for (let n = chutes.length - 1; n >= 0; n--) {
      const c = chutes[n], y0 = c.y;
      c.y += c.v * d, (c.a += c.r * d);
      const genre = PLUIE[c.k][0];
      for (const i of [0, 1] as Qui[]) {
        const h = hautDe(i) - 22;
        if (y0 < h && c.y >= h && abs(c.x - X(pos[i])) < 88) {
          chutes.splice(n, 1);
          const ok = genre === veut(i);
          pile[i].push(c.k);
          if (pile[i].length > 9) pile[i].shift();
          if (ok) bons++, (quand[i] = j.temps), j.sono.jouer("croque", { vol: 0.6, ...son(i), rate: 0.9 + min(0.5, bons * 0.02) }), j.scene.eclat(c.x, h, CAMP[i], 7, 180);
          else if (j.temps - mue < 1.4) j.sono.jouer("pop", { vol: 0.4 });
          else sales++, (rate[i] = j.temps), j.sono.jouer("faux", { vol: 0.5, ...son(i) }), j.signe(i, "non");
          j.joie[i] = ok ? 1 : -1;
          break;
        }
      }
      if (c.y > 900) chutes.splice(n, 1), genre < 2 && perdus++;
    }
    for (const c of chutes) g.save(), g.translate(c.x, c.y), g.rotate(sin(c.a) * 0.5), g.scale(1.15, 1.15), PLUIE[c.k][1](g, u), g.restore();
    DEUX.forEach((i) => {
      const x = X(pos[i]), y = 690, a = inclin[i];
      g.save(), g.translate(x, y + 60);
      // The higher it is, the more it leans.
      tete(g, j.nom(i), 0, 14, 60 + (j.temps - quand[i] < 0.2 ? 6 : 0), { t: u, joie: j.temps - rate[i] < 0.8 ? -1 : j.joie[i] });
      g.translate(0, -66), g.rotate(a * 0.4), (g.fillStyle = "rgba(0,0,0,.3)"), disc(g, 3, 8, 92, 15), g.fill(), (g.fillStyle = "#fffaf0"), disc(g, 0, 0, 92, 15), g.fill(), (g.fillStyle = CAMP[i]), disc(g, 0, -3, 66, 9), g.fill();
      pile[i].forEach((k, n) => {
        const h = -24 - n * 26;
        g.save(), g.translate(-a * n * n * 2.6 + 3 * sin(u * 2 + n), h), g.rotate(-a * n * 0.05 + ((k * 7) % 5) * 0.05 - 0.1), g.scale(0.92, 0.72), PLUIE[k][1](g, 0), g.restore();
      });
      g.restore();
      const w = CX + (i ? 296 : -330);
      g.fillStyle = CAMP[i], box(g, w - 130, 40, 260, 78, 39), g.fill(), tete(g, j.nom(i), w - 88, 79, 32, { t: u, joie: 0.6 }), write(g, veut(i) ? "Le salé" : "Le sucré", w + 26, 82, { size: 42, color: j.tons.nuit });
    });
    write(g, String(bons), CX, 86, { size: 100, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    echange(g, CX, 330, 96, j.temps - mue, j.tons.or);
    if (sales) write(g, `− ${sales}`, CX, 156, { size: 44, color: j.tons.vif, shade: "rgba(0,0,0,.5)" });
  });
  j.temoin = () => ({ quoi: "fringale", sucre, pos, chutes: chutes.map((c) => ({ g: PLUIE[c.k][0], x: (c.x - CX) / 430, y: c.y })) });
  j.ecoute = (i, r) => r.r === "curseur" && (but[i] = clamp(Number(r.x) || 0, -1, 1));
  j.tous((i) => ({ t: "curseur", dit: veut(i) ? "Le salé pour vous" : "Le sucré pour vous", axe: "x", penche: true }));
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
