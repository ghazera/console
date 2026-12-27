// Five boards of nails, and three heads that fall through them.
import type { Place } from "./cartouches";
import { Estrade, INK, pave, rond, toileDe, trait } from "./estrade";
import { ORDRE_TABLE } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { son } from "./outils";
import { back, clamp, cos, floor, lerp, max, min, PI, pick, random, sin, smooth, TAU, write, type G } from "./pinceau";
import { CASES, cases, FOND, hanche, HAUT, lache, LARGE, planche, RB, rebondit, type Bille, type Case } from "./planches";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

const X0 = 300, Y0 = 158, NIVEAUX = ["Échauffement", "Les tambours", "Les moulins", "La grande roue", "Tout à la fois"], COUL = { pts: ["#33507a", "#3f7a5a", "#c98a1c", "#e2487a"], bois: "#8a2a4a", donne: "#2f8a8a", vole: "#6a3fb0", double: "#ff9f1c" };
const teinte = (c: Case) => (c.k === "pts" ? (c.n < 0 ? COUL.bois : c.n < 1 ? "#3a3148" : c.n < 3 ? COUL.pts[0] : c.n < 6 ? COUL.pts[1] : COUL.pts[3]) : COUL[c.k]);
const mot = (c: Case) => (c.k === "pts" ? (c.n > 0 ? `+${c.n}` : c.n < 0 ? `−${-c.n}` : "0") : c.k === "bois" ? `Bois ${c.n}` : c.k === "donne" ? `Donne ${c.n}` : c.k === "vole" ? `Vole ${c.n}` : "×2");
const decor = () => toileDe(1600, 900, (g) => {
  const m = g.createLinearGradient(0, 0, 0, 900);
  m.addColorStop(0, "#152a5a"), m.addColorStop(1, "#3a1a5a");
  g.fillStyle = m, g.fillRect(0, 0, 1600, 900);
  g.globalAlpha = 0.16;
  for (let i = 0; i < 24; i += 2) g.fillStyle = "#ffe36b", g.beginPath(), g.moveTo(800, 480), g.arc(800, 480, 1100, (i * TAU) / 24, ((i + 1) * TAU) / 24), g.fill();
  g.globalAlpha = 1;
  // The cabinet.
  pave(g, "rgba(0,0,0,.4)", X0 - 34, Y0 - 10, LARGE + 80, HAUT + 60, 46), pave(g, "#ff5d8f", X0 - 42, Y0 - 26, LARGE + 84, HAUT + 66, 46), pave(g, "#ffcf3f", X0 - 26, Y0 - 12, LARGE + 52, HAUT + 38, 34);
  const v = g.createLinearGradient(0, Y0, 0, Y0 + HAUT);
  v.addColorStop(0, "#123a5e"), v.addColorStop(1, "#1a1646");
  g.fillStyle = v, g.fillRect(X0, Y0, LARGE, HAUT);
  g.fillStyle = "rgba(255,255,255,.05)";
  for (let i = 0; i < 9; i++) g.beginPath(), g.moveTo(X0 + i * 130, Y0), g.lineTo(X0 + i * 130 + 50, Y0), g.lineTo(X0 + i * 130 - 210, Y0 + HAUT), g.lineTo(X0 + i * 130 - 260, Y0 + HAUT), g.fill();
});
export async function plinko(j: Jeu, salle: Salle, _premier: Place, maison: Maison): Promise<Place> {
  const fond = decor(), TOUS = ORDRE_TABLE, sobre = j.mode === "nuage", pts = [0, 0, 0], vise = [0, 0, 0], VMAX = LARGE / 2 - RB - 8;
  let niveau = 0, b = planche(0), l: Bille[] = [], fentes = cases(0, sobre), touche = new Map<number, number>(), etincelles: { x: number; y: number; de: number; c: string }[] = [], tombe = false, roule = 0, secousse = -9, cote: -1 | 1 = 1, gains = [0, 1, 2].map(() => ({ mot: "", de: -9 })), pose = [-9, -9, -9], hanches = [true, true, true], rampe = -9, monte = j.temps, dernier = -9;
  const e = new Estrade(j, salle, "#ff5d8f", (g, d, t) => {
    const now = j.temps, s = now - secousse, dx = s < 0.5 ? cote * 26 * sin(s * 26) * (1 - s * 2) : 0;
    if (tombe) {
      roule += d;
      for (const c of rebondit(l, b, roule, d)) {
        if (c.gros) j.sono.jouer("bing", { rate: 0.9 + 0.12 * min(4, c.b.bing), vol: 0.75 }), etincelles.push({ x: c.x, y: c.y, de: now, c: "#ffe36b" });
        else if (now - dernier > 0.035) (dernier = now), j.sono.jouer("clou", { rate: 0.75 + 0.9 * (1 - c.y / HAUT) + random() * 0.12, vol: 0.2 + 0.5 * c.f, pan: (c.x / LARGE - 0.5) * 1.2 });
        if (c.f > 0.55) etincelles.push({ x: c.x, y: c.y, de: now, c: "#fff" });
        b.clous.forEach((k, i) => Math.hypot(k.x - c.x, k.y - c.y) < k.r + 6 && touche.set(i, now));
      }
    }
    g.save(), g.translate(dx, Math.abs(dx) * 0.2), g.rotate(dx * 0.0006);
    g.drawImage(fond, 0, 0);
    // Bulbs all around.
    for (let i = 0; i < 38; i++) {
      const u = i < 13 ? [X0 - 8 + (i * (LARGE + 16)) / 12, Y0 - 5] : i < 25 ? [X0 - 13, Y0 + 40 + (i - 13) * 54] : [X0 + LARGE + 13, Y0 + 40 + (i - 25) * 54];
      rond(g, (i + floor(t * (tombe ? 9 : 3))) % 3 ? "#fff6d0" : "#ff7aa8", u[0], u[1], 6);
    }
    g.save(), g.beginPath(), g.rect(X0, Y0 - 60, LARGE, HAUT + 60), g.clip(), g.translate(X0, Y0);
    const nee = clamp((now - monte) * 1.6);
    b.moulins.forEach((m) => {
      g.save(), g.translate(m.x, m.y), g.scale(back(nee), back(nee)), g.rotate(roule * m.v), (g.lineCap = "round");
      for (let k = 0; k < 4; k++) g.save(), g.rotate((k * PI) / 2), trait(g, "rgba(0,0,0,.35)", 20, 0, 6, m.r, 6), trait(g, k % 2 ? "#5cc9ff" : "#ff5d8f", 18, 0, 0, m.r, 0), trait(g, "rgba(255,255,255,.4)", 5, 12, -4, m.r - 4, -4), g.restore();
      rond(g, "#ffe36b", 0, 0, 20), rond(g, INK, 0, 0, 8), g.restore();
    });
    b.clous.forEach((c, i) => {
      const u = now - (touche.get(i) ?? -9), k = back(clamp(nee * 2 - (c.y / HAUT) * 1)), chaud = clamp(1 - u * 2.5);
      if (c.gros) {
        const r = c.r * k * (1 + 0.18 * chaud);
        rond(g, "rgba(0,0,0,.35)", c.x + 4, c.y + 8, r), rond(g, "#fff6e2", c.x, c.y, r), rond(g, chaud > 0.1 ? "#ffe36b" : "#e2487a", c.x, c.y, r * 0.8), rond(g, "#fff6e2", c.x, c.y, r * 0.5), write(g, "+1", c.x, c.y + 2, { size: 30, color: "#e2487a" });
      } else {
        if (chaud > 0) (g.globalAlpha = chaud * 0.7), rond(g, "#ffe36b", c.x, c.y, 26 * chaud + 10), (g.globalAlpha = 1);
        rond(g, "rgba(0,0,0,.35)", c.x + 2, c.y + 4, c.r * k), rond(g, chaud > 0 ? "#fff" : "#ffd98a", c.x, c.y, c.r * k), rond(g, "#fff", c.x - 3, c.y - 3, 3 * k);
      }
    });
    // Where one hopes to land.
    const w = LARGE / CASES;
    fentes.forEach((c, i) => {
      const dedans = l.some((x) => x.case === i), h = HAUT - FOND;
      g.fillStyle = teinte(c), g.fillRect(i * w, FOND + 8, w, h);
      if (dedans) (g.globalAlpha = 0.35 + 0.25 * sin(t * 12)), (g.fillStyle = "#fff"), g.fillRect(i * w, FOND + 8, w, h), (g.globalAlpha = 1);
      write(g, mot(c), i * w + w / 2, HAUT - 30, { size: c.k === "pts" || c.k === "double" ? 46 : 27, w: w - 14, rows: 2, color: "#fff6e2", shade: "rgba(0,0,0,.4)" });
      g.fillStyle = "#ffcf3f", g.fillRect(i * w - 4, FOND + 6, 8, h);
    });
    // Three heads.
    if (!tombe && now > rampe) TOUS.forEach((p) => {
      const x = LARGE / 2 + vise[p] * VMAX, q = p === 2 || pose[p] > 0;
      g.globalAlpha = 0.3, (g.lineCap = "round"), g.setLineDash([4, 16]), trait(g, "#fff", 5, x, 30, x, 240), g.setLineDash([]), (g.globalAlpha = 1);
      e.tete(g, p, x, 14 + (q ? 0 : 5 * sin(t * 6 + p)), RB * 1.14, q ? 0.8 : 0.2);
      if (q) rond(g, "#7be0a6", x + 26, -10, 9);
    });
    for (const x of l) {
      const ecrase = x.choc < 0.14 ? 1 - 0.22 * x.fort * sin((x.choc / 0.14) * PI) : 1;
      g.save(), g.translate(x.x, x.y), rond(g, "rgba(0,0,0,.3)", 5, 9, RB), g.rotate(x.a), g.scale(1 / ecrase, ecrase), e.tete(g, x.p, 0, 0, RB, x.choc < 0.3 ? -1 : x.case >= 0 ? 0.8 : 0.1), g.restore();
      (g.strokeStyle = x.p === 2 ? "#ff5d8f" : x.p ? "#5cc9ff" : "#ffe36b"), (g.lineWidth = 4), g.beginPath(), g.arc(x.x, x.y, RB + 1, 0, TAU), g.stroke();
    }
    etincelles = etincelles.filter((q) => now - q.de < 0.35);
    for (const q of etincelles) for (let k = 0; k < 6; k++) {
      const u = (now - q.de) / 0.35, a = k * 1.05;
      trait(g, q.c, 4 * (1 - u), q.x + cos(a) * (10 + 30 * u), q.y + sin(a) * (10 + 30 * u), q.x + cos(a) * (18 + 42 * u), q.y + sin(a) * (18 + 42 * u));
    }
    g.restore();
    g.restore();
    TOUS.forEach((p, i) => {
      const [x, y] = [[150, 330], [150, 560], [1450, 330]][p === 2 ? 1 : p === 0 ? 0 : 2];
      void i;
      cartouche(g, p, x, y, t);
    });
    write(g, NIVEAUX[niveau], 800, 74, { size: 62, color: "#ffe36b", shade: "rgba(0,0,0,.45)" });
    for (let i = 0; i < 5; i++) rond(g, i < niveau ? "#7be0a6" : i === niveau ? "#ffe36b" : "rgba(255,255,255,.22)", 1450 + (i - 2) * 34, 560, i === niveau ? 13 : 9);
  });
  const cartouche = (g: G, p: Place, x: number, y: number, t: number) => {
    const devant = pts[p] === max(...pts) && pts[p] > 0, u = j.temps - gains[p].de;
    pave(g, "rgba(12,8,34,.72)", x - 104, y - 100, 208, 214, 34);
    if (devant) (g.strokeStyle = "#ffe36b"), (g.lineWidth = 5), g.stroke();
    e.tete(g, p, x, y - 30, 54, devant ? 0.9 : 0.2);
    write(g, `${pts[p]}`, x, y + 74, { size: 66 * (u < 0.4 ? 1 + 0.4 * sin((u / 0.4) * PI) : 1), color: "#ffe36b" });
    if (u < 2 && gains[p].mot) (g.globalAlpha = 1 - smooth((u - 1.4) / 0.6)), write(g, gains[p].mot, x, y - 118 - 16 * u, { size: 52 * clamp(back(u * 3), 0.01, 1.2), color: /^−/.test(gains[p].mot) ? "#ff85a6" : "#7be0a6", shade: "rgba(0,0,0,.6)" }), (g.globalAlpha = 1);
    void t;
  };
  const gagne = (p: Place, n: number) => {
    if (!n) return;
    (pts[p] = max(0, pts[p] + n)), (gains[p] = { mot: n > 0 ? `+${n}` : `−${-n}`, de: j.temps });
    j.sono.jouer(n > 0 ? "piece" : "faux", { vol: 0.8, ...(p < 2 ? son(p as Qui) : {}) });
  };
  j.temoin = () => ({ jeu: "plinko", niveau, tombe, pts, cases: l.map((x) => x.case), vise });
  for (niveau = 0; niveau < 5; niveau++) {
    (b = planche(niveau)), (fentes = cases(niveau, sobre)), (l = []), (touche = new Map()), (tombe = false), (roule = 0), (monte = j.temps), (rampe = j.temps + 0.7), (pose = [-9, -9, -9]), (hanches = [true, true, true]);
    j.sono.jouer("roule", { vol: 0.6 });
    vise[2] = random() * 1.8 - 0.9;
    j.fait = [false, false];
    if (niveau) e.crie(NIVEAUX[niveau], "#fff1d6");
    DEUX.forEach((i) => ((vise[i] = 0), j.montre(i, { t: "plinko", phase: "vise", hanche: true, pris: false, reste: 15 })));
    j.ecoute = (i, r) => {
      if (pose[i] > 0) return;
      if (r.r === "curseur" && Number.isFinite(r.x)) vise[i] = clamp(r.x, -1, 1);
      else if (r.r === "ok") (pose[i] = j.temps), (j.fait[i] = true), j.sono.jouer("pop", son(i)), j.montre(i, { t: "mur", mot: "Accrochez-vous…" });
    };
    j.compte(15);
    const errer = j.temps;
    while (j.temps - errer < 15 && !(pose[0] > 0 && pose[1] > 0)) await j.attendre(0.1), (vise[2] = clamp(vise[2] + (random() - 0.5) * 0.12, -0.95, 0.95));
    j.compte(null), (j.fait = [false, false]);
    // On the last board, two each.
    const jette = () => {
      l.push(...([0, 2, 1] as Place[]).map((p) => lache(p, LARGE / 2 + vise[p] * VMAX)));
      // Three in the same place would be stuck there.
      l.forEach((a, i) => l.forEach((c, q) => q > i && a.case < 0 && c.case < 0 && Math.hypot(a.x - c.x, a.y - c.y) < RB * 2 && ((c.x = clamp(c.x + RB * 2.1 * (c.x > LARGE / 2 ? -1 : 1), RB, LARGE - RB)), (c.y -= 14))));
    };
    jette(), (tombe = true);
    j.sono.jouer("trappe", { vol: 0.8 });
    DEUX.forEach((i) => j.montre(i, { t: "plinko", phase: "tombe", hanche: true, pris: false, reste: 0 }));
    const pousse = (p: Place, d: -1 | 1) => {
      if (!hanches[p] || !l.some((x) => x.case < 0)) return;
      (hanches[p] = false), (secousse = j.temps), (cote = d);
      hanche(l, d), j.sono.jouer("hanche"), j.scene.eclat(d > 0 ? 300 : 1300, 500, "#ffe36b", 10, 260);
      if (random() < 0.4) e.dit("plinko_hanche", "choc");
    };
    j.ecoute = (i, r) => r.r === "hanche" && (r.d === 1 || r.d === -1) && pousse(i, r.d);
    const quand = j.temps + 1 + random() * 2.6, fin = j.temps + 16;
    if (niveau === 4) void j.attendre(1.5).then(jette, () => 0);
    let mal = 0;
    await j.attendre(niveau === 4 ? 1.8 : 0.4);
    while (l.some((x) => x.case < 0 || x.vy) && j.temps < fin) {
      await j.attendre(0.1);
      if (j.temps > quand && hanches[2]) {
        const moi = l.find((x) => x.p === 2 && x.case < 0);
        if (moi) pousse(2, moi.x > LARGE / 2 ? 1 : -1);
        else hanches[2] = false;
      }
      if (j.temps > fin - 5 && j.temps - mal > 1) (mal = j.temps), l.forEach((x) => x.case < 0 && ((x.vx = (random() - 0.5) * 700), (x.vy = -160)));
    }
    l.forEach((x) => x.case < 0 && ((x.case = clamp(floor(x.x / (LARGE / CASES)), 0, 9)), (x.vy = 0)));
    j.ecoute = null;
    j.tous({ t: "mur", mot: "Et alors ?" });
    await j.attendre(0.5);
    // --- What it is worth ------------------------------------------------------------------------------
    const boit: number[] = [0, 0, 0];
    for (const x of [...l].sort((a, c) => a.x - c.x)) {
      const c = fentes[x.case], bing = min(3, x.bing);
      if (c.k === "pts") gagne(x.p, c.n + bing);
      else if (c.k === "double") gagne(x.p, pts[x.p] ? pts[x.p] + bing : bing), e.crie("Doublé !", "#ff9f1c"), j.sono.jouer("double");
      else if (c.k === "vole") {
        const chez = pick(TOUS.filter((p) => p !== x.p && pts[p] === max(...TOUS.filter((q) => q !== x.p).map((q) => pts[q])))), n = min(c.n, pts[chez]);
        if (n) gagne(chez, -n), gagne(x.p, n + bing), e.crie("Au voleur !", "#c9a6ff");
        else gagne(x.p, 1 + bing);
      } else if (c.k === "bois") (boit[x.p] += c.n), gagne(x.p, bing), (gains[x.p] = { mot: mot(c), de: j.temps });
      else TOUS.forEach((p) => p !== x.p && (boit[p] += c.n)), gagne(x.p, bing), (gains[x.p] = { mot: mot(c), de: j.temps });
      if (c.k === "pts" && c.n >= 8) j.scene.fete(X0 + x.x, 700, 60), j.sono.jouer("jackpot", { vol: 0.7 }), e.dit("plinko_gros");
      await j.attendre(0.75);
    }
    if (!e.parle && random() < 0.5) e.dit(l.every((x) => fentes[x.case].k === "bois" || (fentes[x.case] as { n: number }).n < 2) ? "plinko_rate" : "plinko_tombe");
    await e.silence();
    // At the end of each board, all at once: one glass is quicker than five.
    if (boit[2]) await maison.marcel(min(3, boit[2]));
    for (const i of DEUX) if (boit[i]) await maison.sert(i, min(4, boit[i]), false);
  }
  await j.attendre(0.4);
  const haut = max(...pts), ex = TOUS.filter((p) => pts[p] === haut);
  await e.ferme();
  return pick(ex);
}
/** On the poster. */
export function vignette(g: G, tete: (g: G, x: number, y: number, r: number, a: number) => void, t: number) {
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - (r % 2); k++) rond(g, "#ffd98a", -130 + k * 52 + (r % 2) * 26, -104 + r * 38, 7);
  const u = (t * 0.5) % 1, y = lerp(-126, 26, u);
  tete(g, 26 * sin(floor(u * 4) * 2.1 + smooth((u * 4) % 1) * 2), y - 14 * Math.abs(sin(u * 4 * PI)), 26, t * 3);
  for (let i = 0; i < 5; i++) pave(g, ["#e2487a", "#33507a", "#c98a1c", "#33507a", "#e2487a"][i], -145 + i * 58, 44, 54, 26, 6);
}
