// A crane, a pallet, and everything one should never pile up.
import type { Place } from "./cartouches";
import { Estrade, pave, rond, toileDe, trait } from "./estrade";
import { ORDRE_TABLE, suivant } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { son } from "./outils";
import { OBJETS, palette } from "./objets-pile";
import { abs, back, clamp, exp, lerp, max, min, PI, random, shuffle, sin, write, type G } from "./pinceau";
import { balance, cadence, marcelPose, tient, type Pose } from "./planches";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

const VIES = 2, SOL = 790, CX = 800;
const port = () => toileDe(1600, 1800, (g) => {
  const m = g.createLinearGradient(0, 0, 0, 1800);
  m.addColorStop(0, "#1a1646"), m.addColorStop(0.45, "#5a2f7a"), m.addColorStop(0.72, "#e2628a"), m.addColorStop(0.86, "#ffb46a");
  g.fillStyle = m, g.fillRect(0, 0, 1600, 1800);
  g.fillStyle = "#fff6d8";
  for (let i = 0; i < 90; i++) disc(g, (i * 397) % 1600, (i * 211) % 900, i % 6 ? 2 : 4);
  rond(g, "#ffe9b0", 1240, 1380, 92);
  // Roofs, then the quay.
  for (let i = 0; i < 15; i++) {
    const x = i * 116 - 30, h = 90 + ((i * 83) % 150);
    g.fillStyle = i % 2 ? "#4a2560" : "#5c2f6e", g.fillRect(x, 1640 - h, 112, h + 40), g.beginPath(), g.moveTo(x - 6, 1640 - h), g.lineTo(x + 56, 1590 - h), g.lineTo(x + 118, 1640 - h), g.fill();
    for (let k = 0; k < 4; k++) (i * 7 + k * 3) % 4 && (pave(g, "#ffd98a", x + 18 + (k % 2) * 44, 1660 - h + ((k / 2) | 0) * 42, 26, 26, 4));
  }
  g.fillStyle = "#2a1838", g.fillRect(0, 1660, 1600, 140);
  g.fillStyle = "#3d2450", g.fillRect(0, 1660, 1600, 14);
  for (let i = 0; i < 14; i++) g.fillStyle = i % 2 ? "#ffd23f" : "#2a1838", g.fillRect(i * 118, 1680, 118, 14);
});
const disc = (g: G, x: number, y: number, r: number) => (g.beginPath(), g.arc(x, y, r, 0, PI * 2), g.fill());
interface Eclat {
  k: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  sol: boolean;
}
export async function pile(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const V = maison.court ? 1 : VIES;
  const fond = port(), TOUS = ORDRE_TABLE, vies = [V, V, V], vit = (p: Place) => vies[p] > 0, base: Pose = { k: -1, p: 2, x: 0, w: 176, h: 0, m: 99 };
  let l: Pose[] = [base], tour: Place = premier, sac: number[] = [], prend = 0, suite = 0, etat: "grue" | "tombe" | "pose" | "ecroule" | "" = "", de0 = j.temps, tx = 0, ty = 0, vy = 0, cam = 0, choc = -9, debris: Eclat[] = [], gains = [0, 1, 2].map(() => ({ mot: "", de: -9 })), penche = 0, lent = 0, phase = 0, poussieres: { x: number; de: number; y: number }[] = [];
  const tire = () => {
    if (!sac.length) sac = shuffle(OBJETS.map((_, i) => i));
    return sac.pop()!;
  };
  const haut = () => l.reduce((a, p) => a + p.h, 0), n = () => l.length - 1;
  /** How far the pile leans at height `h`: it swings, and the top swings most. */
  const devie = (h: number) => {
    const u = j.temps - choc, r = (0.012 + 0.03 * abs(penche)) * sin(j.temps * 2.1) + penche * 0.045 + 0.05 * exp(-u * 2.4) * sin(u * 11);
    return r * h * (0.35 + h / 1300);
  };
  const grueX = () => balance(n()) * sin(phase);
  const e = new Estrade(j, salle, "#ffcf3f", (g, d, t) => {
    const now = j.temps, H = haut();
    lent = lerp(lent, etat === "ecroule" ? max(0, H - 300) * 0.5 : max(0, H - 300), 1 - exp(-d * 2.6)), (cam = lent);
    if (etat === "grue") phase += d * cadence(n());
    g.drawImage(fond, 0, -900 + min(900, cam * 0.5));
    g.save(), g.translate(CX, SOL + cam);
    rond(g, "rgba(0,0,0,.35)", 0, 44, 240, 16), palette(g);
    // The pile, floor after floor.
    let y = 0;
    for (const p of l) {
      if (p.k < 0) continue;
      const q = now - choc, ecrase = p === l[l.length - 1] && q < 0.25 ? 1 - 0.14 * sin((q / 0.25) * PI) : 1;
      g.save(), g.translate(p.x + devie(y), -y), g.rotate((devie(y + p.h) - devie(y)) / p.h), g.scale(1 / ecrase, ecrase), OBJETS[p.k].peins(g, t), g.restore();
      y += p.h;
    }
    // What is coming down.
    if (etat === "tombe") {
      (vy += 2600 * d), (ty += vy * d);
      g.save(), g.translate(tx, -ty * -1), OBJETS[prend].peins(g, t), g.restore();
    }
    for (const b of debris) {
      if (!b.sol) (b.vy += 1500 * d), (b.x += b.vx * d), (b.y += b.vy * d), (b.a += b.va * d);
      if (!b.sol && b.y > 30) (b.sol = true), (b.y = 30), poussieres.push({ x: b.x, y: 30, de: now });
      const o = OBJETS[b.k];
      g.save(), g.translate(b.x, b.y - o.h / 2), g.rotate(b.a), g.translate(0, o.h / 2), o.peins(g, t), g.restore();
    }
    poussieres = poussieres.filter((p) => now - p.de < 0.9);
    for (const p of poussieres) for (let k = 0; k < 7; k++) {
      const u = (now - p.de) / 0.9;
      g.globalAlpha = 0.5 * (1 - u), rond(g, "#ffe9d0", p.x + (k - 3) * 44 * (0.4 + u), p.y - 18 * u - (k % 2) * 14, 24 * (0.6 + u)), (g.globalAlpha = 1);
    }
    g.restore();
    // The crane, always above.
    if (etat === "grue") {
      const x = CX + grueX(), o = OBJETS[prend], a = 0.1 * Math.cos(phase), nee = back(clamp((now - de0) * 2)), y0 = 176 - (1 - nee) * 300;
      trait(g, "#ffcf3f", 16, 0, 26, 1600, 26), trait(g, "#1d0a22", 4, 0, 26, 1600, 26);
      pave(g, "#e2343f", x - 40, 10, 80, 34, 8);
      g.save(), g.translate(x, 40), g.rotate(a * 0.4), trait(g, "#fff1d6", 5, 0, 0, 0, y0 - 60), (g.strokeStyle = "#fff1d6"), (g.lineWidth = 8), g.beginPath(), g.arc(0, y0 - 46, 14, -PI / 2, PI), g.stroke();
      trait(g, "#c9b28a", 4, 0, y0 - 34, -o.w * 0.8, y0), trait(g, "#c9b28a", 4, 0, y0 - 34, o.w * 0.8, y0), g.translate(0, y0 + o.h), o.peins(g, t), g.restore();
      // Where it would land.
      const yy = SOL + cam - H;
      g.globalAlpha = 0.28, g.setLineDash([6, 18]), trait(g, "#fff", 4, x, y0 + o.h + 60, x, yy), g.setLineDash([]), (g.globalAlpha = 0.4), rond(g, "#1d0a22", x, yy, o.w, 7), (g.globalAlpha = 1);
    }
    TOUS.forEach((p, i) => e.plaque(g, p, 190, 176 + i * 122, { vies: vies[p], max: V, mort: !vit(p), tour: p === tour && (etat === "grue" || etat === "tombe"), joie: vies[p] ? 0.4 : -1, gain: gains[p].mot, gainDe: gains[p].de }, 260));
    pave(g, "rgba(20,8,30,.72)", 1330, 156, 236, 190, 34), write(g, "Ensuite", 1448, 186, { size: 32, color: "#ffe36b" });
    const s = OBJETS[suite], z = min(110 / s.h, 84 / s.w);
    g.save(), g.translate(1448, 328), g.scale(z, z), s.peins(g, t), g.restore();
    pave(g, "rgba(20,8,30,.72)", 1330, 362, 236, 92, 34), write(g, `${n()}`, 1400, 410, { size: 62, color: "#fff1d6" }), write(g, n() > 1 ? "étages" : "étage", 1490, 410, { size: 26, w: 130, rows: 1, color: "#ffe36b" });
  });
  j.temoin = () => ({ jeu: "pile", n: n(), tour, etat, vies, x: grueX(), but: l[l.length - 1].x + devie(haut()), penche });
  (prend = tire()), (suite = tire());
  await j.attendre(1.1);
  while (TOUS.filter(vit).length > 1) {
    // --- Up in the air ----------------------------------------------------------------------------------
    (etat = "grue"), (de0 = j.temps), (phase = random() * 6);
    j.sono.jouer("grue", { vol: 0.7 });
    DEUX.forEach((i) => (vit(i) ? j.montre(i, { t: "grue", tour: tour === i, qui: tour === i ? "" : salle.nom(tour) }) : j.montre(i, { t: "mur", mot: "Reculez un peu…" })));
    if (n() && random() < 0.28) e.dit(n() > 7 ? "pile_haut" : "pile_monte", "doute");
    let lacheLa = false;
    if (tour === 2) {
      await j.attendre(0.9 + random() * 1.4);
      const but = marcelPose(l[l.length - 1].x + devie(haut()), n()), fin = j.temps + 6;
      while (j.temps < fin && abs(grueX() - but) > 13) await j.attendre(0.016);
    } else {
      const moi = tour as Qui;
      j.ecoute = (i, r) => i === moi && r.r === "ok" && (lacheLa = true);
      j.compte(12);
      await j.jusqua(() => lacheLa && j.temps - de0 > 0.35, 12);
      j.compte(null), (j.ecoute = null);
    }
    // --- Down --------------------------------------------------------------------------------------------
    const o = OBJETS[prend], H = haut();
    (tx = grueX()), (ty = -(SOL + cam - (176 + 40 + o.h))), (vy = 60), (etat = "tombe");
    j.sono.jouer("fouet", { vol: 0.5 });
    const dessus = l[l.length - 1], rate = () => abs(tx - devie(H) - dessus.x) >= dessus.w + o.w - 6;
    let loupe = false;
    while (ty < -H) {
      await j.attendre(0.012);
      if (ty >= -H && (loupe = rate())) break;
    }
    const p = tour;
    let tombe = loupe;
    if (loupe) {
      // Beside it: all the way down.
      debris.push({ k: prend, x: tx, y: ty, vx: tx > 0 ? 90 : -90, vy, a: 0, va: tx > 0 ? 2 : -2, sol: false }), (etat = "pose");
      await j.attendre(0.5);
      j.sono.jouer("casse"), j.scene.eclat(CX + tx, 780, "#ffe9d0", 18, 300);
      e.crie("À côté !", "#ff9f6a");
    } else {
      l.push({ k: prend, p, x: tx - devie(H), w: o.w * 0.94, h: o.h, m: o.m }), (choc = j.temps), (etat = "pose");
      j.sono.jouer("lourd", { rate: clamp(1.25 - o.m * 0.05, 0.8, 1.2) }), j.sono.jouer(o.nom === "Une vache" ? "meuh" : "pop", { vol: 0.5, apres: 0.1, ...(p < 2 ? son(p as Qui) : {}) });
      poussieres.push({ x: tx, y: -H, de: j.temps });
      const v = tient(l);
      penche = v.penche;
      if (!v.ok) {
        // It hesitates, then it goes.
        tombe = true;
        j.sono.jouer("grince");
        const de1 = j.temps;
        while (j.temps - de1 < 0.75) (penche = v.penche * (1 + (j.temps - de1) * 1.6)), await j.attendre(0.02);
        let y = 0;
        const garde: Pose[] = [];
        l.forEach((q, i) => {
          if (i < v.ou) garde.push(q);
          else debris.push({ k: q.k, x: q.x + devie(y), y: -y, vx: v.penche * (120 + (i - v.ou) * 46) + (random() - 0.5) * 90, vy: -random() * 120, a: v.penche * 0.1, va: v.penche * (0.8 + random() * 2.6), sol: false });
          y += q.h;
        });
        (l = garde), (etat = "ecroule"), (penche = 0);
        j.sono.jouer("ecroule"), e.crie("Patatras !", "#ff85a6");
        await j.attendre(2);
      } else {
        if (abs(v.penche) > 0.72) e.crie("Ça penche…", "#ffcf6a"), j.sono.jouer("grince", { vol: 0.6 }), e.dit("pile_penche", "choc");
        await j.attendre(0.65);
      }
    }
    (prend = suite), (suite = tire());
    if (tombe) {
      vies[p]--, (gains[p] = { mot: "−1", de: j.temps });
      DEUX.forEach((i) => ((j.joie[i] = i === p ? -1 : 0.8), i === p && j.signe(i, "non")));
      j.tous({ t: "mur", mot: p === 2 ? "C’est Marcel !" : "Oups…" });
      e.dit(p === 2 ? "pile_moi" : loupe ? "pile_cote" : "pile_tombe", "choc");
      await j.attendre(1), await e.silence();
      if (p === 2) j.mode !== "nuage" && (await maison.marcel(1));
      else await maison.sert(p as Qui, vit(p) ? 1 : 2, !vit(p));
      debris = [];
      // A new start: nobody inherits somebody else's ruin.
      if (!loupe) l = [base];
      penche = l.length > 1 ? tient(l).penche : 0;
    }
    tour = suivant(tour, vit)!;
  }
  await e.silence();
  await e.ferme();
  return TOUS.find(vit)!;
}
