// « Touche pas au buffet », on the wall: a lawn, a path, a tablecloth, and what is coming.
import { DEUX, type Qui } from "./jeu";
import { Nuage } from "./asterion";
import { CX, maj, nomDe, regardezLeMur, son, type Manche } from "./outils";
import { bete, noix, pelouse, piege, plat, pop, sentier } from "./pieges";
import { back, box, clamp, cos, disc, floor, lerp, max, min, PI, pick, random, sin, smooth, TAU, TEXTE, write, type G } from "./pinceau";
import { ASSIETTES, BETES, HAUT, LARGE, LETTRES, ou, PIEGES, PLACES, Siege, SUPERS, VAGUES, type Bete, type Piege } from "./siege";
import { tete } from "./tetes";
import type { Son } from "./sono";

const OX = 520, OY = 112, K = 0.98;
/** The lawn does not move. One for the day, one for the night. */
const toiles: Partial<Record<"jour" | "nuit", HTMLCanvasElement>> = {};
function herbe(nuit: boolean) {
  const key = nuit ? "nuit" : "jour";
  if (toiles[key]) return toiles[key]!;
  const c = (toiles[key] = document.createElement("canvas"));
  c.width = LARGE * 1.2;
  c.height = HAUT * 1.2;
  const g = c.getContext("2d")!;
  g.scale(1.2, 1.2);
  pelouse(g, nuit);
  return c;
}
/** Where each dish waits on the cloth. */
const TABLE: [number, number][] = [[176, 462], [54, 470], [112, 462], [176, 520], [54, 530], [114, 520], [60, 586], [140, 580]];
interface Mort {
  k: Bete;
  x: number;
  y: number;
  t: number;
  n: number;
}
export const buffet: Manche["joue"] = async (j) => {
  const nuit = j.mode === "nuage", camp: [Qui, Qui] = random() < 0.5 ? [0, 1] : [1, 0], de = (i: Qui) => (camp[0] === i ? 0 : 1) as 0 | 1, s = new Siege(nuit ? 0.85 : 1), vise: (number | null)[] = [null, null];
  const morts: Mort[] = [], traces: { x: number; y: number; t: number }[] = [], vent = new Nuage(), dit = new Map<string, number>(), { mino } = j.scene;
  let avant = 0, envoye = -9, vieux = "", vague = -9, coup = { t: -9, camp: 0 as 0 | 1, n: 1 }, mord = -9, fuite: { x: number; y: number; t: number } | null = null, la = [true, true], court = false;
  const etat = (i: Qui) => ({ postes: s.postes.map((p) => (p ? ([p.k, p.niveau] as [Piege, number]) : null)), sous: s.sous, assiettes: s.assiettes, vague: s.vague, sup: Math.ceil(max(0, s.recharge[de(i)] - s.temps)) });
  const envoie = () => DEUX.forEach((i) => j.change(i, etat(i))), bruit = (name: Son, o: { vol?: number; rate?: number; pan?: number } = {}) => {
    // Twenty peanuts at once are one noise.
    if (j.temps - (dit.get(name) ?? -9) < 0.08) return;
    dit.set(name, j.temps);
    j.sono.jouer(name, o);
  }, parle = (id: string, p = 1) => !j.sono.parole && random() < p && void j.dire(id, "choc").catch(() => 0);
  // --- Who has what --------------------------------------------------------------------------------
  j.tableau((g, u) => {
    DEUX.forEach((i) => {
      const x = CX + (i ? 245 : -245), mien = (Object.keys(PIEGES) as Piege[]).filter((k) => PIEGES[k].camp === de(i)), k = pop(u * 2 - i * 0.25);
      if (k <= 0) return;
      g.save();
      g.translate(x, 430);
      g.scale(k, k);
      g.rotate((i ? 1 : -1) * 0.012);
      g.fillStyle = j.tons.carte;
      box(g, -222, -290, 444, 600, 30);
      g.fill();
      tete(g, j.nom(i), 0, -290, 74, { t: j.scene.t, joie: 1 });
      write(g, maj(nomDe(j, i)), 0, -186, { size: 46, color: j.tons.or });
      mien.forEach((m, q) => {
        const y = -78 + q * 158;
        piege(g, m, -142, y + 6, 54, { t: u, tir: (u * 0.7 + q * 0.4) % 1.4, vise: 0.3 });
        write(g, PIEGES[m].nom, -66, y - 18, { size: 42, align: "left", color: j.tons.texte });
        write(g, PIEGES[m].dit, -66, y + 26, { size: 25, w: 270, rows: 1, align: "left", family: TEXTE, weight: 600, color: j.tons.texte });
      });
      write(g, `+ ${SUPERS[de(i)]}`, 0, 262, { size: 40, color: j.tons.vif });
      g.restore();
    });
  });
  DEUX.forEach((i) => j.montre(i, { t: "siege", camp: de(i), ...etat(i) }));
  j.sono.jouer("carte");
  await j.attendre(5.5);
  // --- The lawn --------------------------------------------------------------------------------------
  avant = j.temps;
  court = true;
  mino.dos = false;
  const entend = () => {
    for (const f of s.faits) {
      const pan = clamp(f.x / LARGE - 0.4, -0.6, 0.7);
      if (f.k === "tape") bruit("tape", { vol: 0.5, pan, rate: 0.92 + random() * 0.16 });
      else if (f.k === "crache") bruit("crache", { vol: 0.3, pan, rate: 0.9 + random() * 0.25 });
      else if (f.k === "nuage") bruit("pet_court", { vol: 0.42, pan, rate: 0.75 + random() * 0.4 });
      else if (f.k === "mort") {
        if (f.bete === "boss") {
          fuite = { x: f.x, y: f.y, t: j.temps };
          j.sono.jouer("meuh");
          j.scene.secousse = 0.6;
          void j.dire(j.une("mino_repart")).catch(() => 0);
        } else {
          bruit("flac", { vol: 0.5, pan, rate: 1.2 - BETES[f.bete!].r / 80 });
          bruit("piece", { vol: 0.35, pan });
          morts.push({ k: f.bete!, x: f.x, y: f.y, t: j.temps, n: f.n! });
          if (f.bete !== "moustique") traces.push({ x: f.x, y: f.y, t: j.temps });
          j.scene.eclat(OX + f.x * K, OY + f.y * K, pick(["#ffe36b", "#c98f4b", "#fff6e2"]), 7, 230);
        }
      } else if (f.k === "mange") {
        mord = j.temps;
        j.sono.jouer("croque", { pan: -0.2 });
        j.scene.secousse = max(j.scene.secousse, 0.4);
        j.joie = [-0.8, -0.8];
        DEUX.forEach((i) => j.signe(i, "non"));
        parle(f.bete === "boss" ? "mino_faim.1" : j.une("mange"), 0.7);
      } else if (f.k === "pet") {
        j.sono.jouer(`pet_${pick(["tuba", "cathedrale", "moteur"] as const)}`, { vol: 0.9, pan });
        vent.souffle(f.x, f.y - 40, -1, 16, 1.6);
        vent.souffle(f.x, f.y - 40, 1, 16, 1.6);
      } else if (f.k === "vague") {
        vague = j.temps;
        j.sono.jouer("vague", { vol: 0.8 });
        j.joie = [0.3, 0.3];
        if (f.n === VAGUES.length) {
          j.sono.presse(1.1);
          void (async () => {
            await j.dire(j.une("gros"), "choc");
            await j.dire("mino_faim.0");
          })().catch(() => 0);
        } else if (f.n! > 1) parle(j.une("vague"), 0.8);
      }
    }
    s.faits = [];
  };
  j.tableau((g) => {
    const T = j.temps, dt = min(0.05, T - avant);
    avant = T;
    if (court && dt > 0) {
      s.step(dt);
      entend();
      vent.step(dt);
      mino.step(dt);
      const now = JSON.stringify([s.postes.map((p) => p && [p.k, p.niveau]), s.sous, s.assiettes, s.vague]), revient = DEUX.some((i) => j.tels[i].la && !la[i]);
      la = [j.tels[0].la, j.tels[1].la];
      if ((now !== vieux && T - envoye > 0.3) || revient || T - envoye > 2) (vieux = now), (envoye = T), envoie();
    }
    g.save();
    g.translate(OX, OY);
    g.scale(K, K);
    dessine(g, T);
    g.restore();
    // --- Above the lawn ------------------------------------------------------------------------
    noix(g, 566, 62, 25, -0.5);
    write(g, String(s.sous), 604, 66, { size: 62, align: "left", color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    const reste = s.suivante - s.temps;
    write(g, s.vague ? `Vague ${s.vague} / ${VAGUES.length}` : `Ça arrive dans ${Math.max(0, Math.ceil(reste))}`, CX - 10, 66, { size: 46, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    for (let i = 0; i < ASSIETTES; i++) {
      const on = i < s.assiettes;
      g.globalAlpha = on ? 1 : 0.22;
      g.fillStyle = on ? "#fff6e2" : "#fff";
      disc(g, 1498 - i * 34, 62, 14, 14);
      g.fill();
      g.fillStyle = on ? j.tons.vif : "#888";
      disc(g, 1498 - i * 34, 62, 7.5, 7.5);
      g.fill();
    }
    g.globalAlpha = 1;
    const u = T - vague;
    if (u < 2.1) {
      const k = back(u * 2.4) * (1 - smooth((u - 1.6) * 2.2)), last = s.vague === VAGUES.length;
      g.save();
      g.translate(CX + 10, 400);
      g.rotate(-0.05);
      g.scale(k, k);
      write(g, last ? "Astérion !" : `Vague ${s.vague}`, 0, 0, { size: last ? 160 : 150, color: last ? j.tons.vif : "#fff6e2", shade: "rgba(0,0,0,.5)" });
      g.restore();
    }
  });
  function dessine(g: G, T: number) {
    g.save();
    box(g, 0, 0, LARGE, HAUT, 34);
    g.clip();
    g.drawImage(herbe(nuit), 0, 0, LARGE, HAUT);
    for (const t of traces) {
      const a = 1 - (T - t.t) / 9;
      if (a <= 0) continue;
      g.fillStyle = `rgba(90,50,20,${0.3 * a})`;
      for (let i = 0; i < 5; i++) disc(g, t.x + cos(i * 2.4) * i * 5, t.y + sin(i * 2.4) * i * 4, 11 - i * 1.4, 8 - i), g.fill();
    }
    if (traces.length > 60) traces.splice(0, 20);
    // Where they come from: an arrow, while there is still time.
    if (!s.vague) {
      g.strokeStyle = "rgba(255,255,255,.55)";
      g.lineWidth = 9;
      g.lineCap = "round";
      g.setLineDash([2, 34]);
      g.lineDashOffset = -T * 60;
      sentier(g);
      g.stroke();
      g.setLineDash([]);
    }
    // What is still on the cloth.
    TABLE.forEach(([x, y], i) => {
      const reste = i < s.assiettes;
      if (reste) plat(g, i, x, y + 2 * sin(T * 2 + i), 1 + (T - mord < 0.5 ? 0.12 * sin(T * 50 + i) : 0), 0.1 * sin(i * 3));
      else (g.fillStyle = "rgba(120,80,40,.5)"), disc(g, x - 6, y, 3), g.fill(), disc(g, x + 7, y + 5, 2.4), g.fill(), disc(g, x + 2, y - 7, 2), g.fill();
    });
    for (const n of s.nuages) {
      const u = s.temps - n.de, r = n.r * min(1, u * 2.4 + 0.2), a = min(1, (2.6 - u) * 1.4);
      for (let i = 0; i < 11; i++) {
        const w = i * 2.4 + u * 0.5, q = r * (0.2 + 0.72 * ((i * 0.618) % 1));
        g.fillStyle = i % 2 ? `rgba(182,224,82,${0.2 * a})` : `rgba(214,245,130,${0.17 * a})`;
        disc(g, n.x + cos(w) * q, n.y + sin(w) * q * 0.86, r * (0.32 + 0.1 * sin(i + u * 3)));
        g.fill();
      }
    }
    // Places: a stump and its letter, or what stands there.
    PLACES.forEach(([x, y], i) => {
      const p = s.postes[i], qui = DEUX.filter((k) => vise[k] === i);
      if (qui.length) {
        const r = p ? s.portee(p) : 150;
        g.strokeStyle = "rgba(255,246,226,.75)";
        g.lineWidth = 4;
        g.setLineDash([16, 13]);
        g.lineDashOffset = -T * 26;
        disc(g, x, y, r);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = "rgba(255,246,226,.09)";
        g.fill();
      }
      if (!p) {
        g.fillStyle = "rgba(0,0,0,.22)";
        disc(g, x, y + 6, 33, 25);
        g.fill();
        g.fillStyle = "#a9794e";
        disc(g, x, y, 32, 24);
        g.fill();
        g.fillStyle = "#e2bd8b";
        disc(g, x, y - 3, 28, 20);
        g.fill();
        write(g, LETTRES[i], x, y - 2, { size: 34, color: "#5a3a24" });
      } else {
        const u = s.temps - p.pose;
        piege(g, p.k, x, y + 4, 46 * pop(u * 3 + 0.2), { t: T + i, tir: p.k === "ventilo" ? 9 : s.temps - p.tir, vise: p.vise, niveau: p.niveau, assomme: p.assomme > s.temps });
        write(g, LETTRES[i], x + 40, y + 28, { size: 26, color: "#fff6e2", shade: "rgba(0,0,0,.6)" });
        if (p.k === "ventilo" && p.assomme < s.temps) {
          g.strokeStyle = "rgba(223,246,255,.5)";
          g.lineWidth = 3.5;
          g.lineCap = "round";
          for (let k = 0; k < 6; k++) {
            const v = (T * 0.8 + k / 6) % 1, a = (k * TAU) / 6 + T * 0.25, r = lerp(46, s.portee(p), v);
            g.globalAlpha = sin(v * PI) * 0.9;
            g.beginPath();
            g.arc(x, y, r, a, a + 0.5);
            g.stroke();
          }
          g.globalAlpha = 1;
        }
        if (p.k === "coussin" && s.souffle(i)) write(g, "×2", x - 40, y - 42, { size: 26, color: "#e6ff9a", shade: "rgba(0,0,0,.5)" });
      }
      qui.forEach((k, q) => tete(g, j.nom(k), x + (qui.length > 1 ? (q ? 26 : -26) : 0), y - 62 - 5 * Math.abs(sin(T * 4)), 23, { t: T, joie: 0.8 }));
    });
    g.restore();
    g.strokeStyle = j.tons.or;
    g.lineWidth = 7;
    box(g, 0, 0, LARGE, HAUT, 34);
    g.stroke();
    // He is taller than the lawn.
    g.save();
    g.beginPath();
    g.rect(0, -90, LARGE, HAUT + 90);
    g.clip();
    // Those who walk: the farthest first, so that legs do not cross heads.
    for (const b of [...s.marcheurs].sort((a, c) => ou(a.d).y - ou(c.d).y)) {
      const q = ou(b.d), x = q.x + (b.k === "boss" ? 0 : -sin(q.a) * b.cote), y = q.y + (b.k === "boss" ? 0 : cos(q.a) * b.cote), m = BETES[b.k], ouch = max(0, 1 - (s.temps - b.mal) * 7), fige = b.fige > s.temps;
      if (b.k === "boss") {
        const gauche = cos(q.a) < -0.1 ? 1 : -1;
        mino.allure = fige ? "danse" : "marche";
        mino.tempo = 2.3;
        g.fillStyle = "rgba(0,0,0,.3)";
        disc(g, x, y + 26, 46, 11);
        g.fill();
        g.save();
        g.translate(x, y + 26);
        g.scale(0.23 * gauche * (1 + ouch * 0.05), 0.23 * (1 - ouch * 0.04));
        mino.draw(g);
        g.restore();
      } else bete(g, b.k, x, y, q.a, T * (b.lent > s.temps ? 0.55 : 1) + b.ne * 3, { gaz: b.gaz > s.temps, fige, mal: ouch });
      if (b.lent > s.temps) {
        g.strokeStyle = "rgba(223,246,255,.7)";
        g.lineWidth = 2.5;
        g.beginPath();
        for (const k of [-1, 1]) g.moveTo(x - 12, y - m.r - 12 + k * 3), g.quadraticCurveTo(x, y - m.r - 20 + k * 3, x + 12, y - m.r - 12 + k * 3);
        g.stroke();
      }
      if (b.pv < b.plein) {
        const w = b.k === "boss" ? 110 : m.r * 2, yy = y + (b.k === "boss" ? 40 : -m.r - 18);
        g.fillStyle = "rgba(0,0,0,.55)";
        box(g, x - w / 2 - 2, yy - 2, w + 4, 10, 5);
        g.fill();
        g.fillStyle = b.pv / b.plein > 0.4 ? "#7be05a" : "#ff5d6f";
        box(g, x - w / 2, yy, max(3, w * (b.pv / b.plein)), 6, 3);
        g.fill();
      }
    }
    if (fuite) {
      const u = T - fuite.t;
      if (u > 3.4) fuite = null;
      else {
        mino.allure = "marche";
        g.save();
        g.translate(fuite.x + max(0, u - 0.5) ** 1.5 * 420, fuite.y + 26 - Math.abs(sin(u * 9)) * 16);
        g.rotate(0.12 * sin(u * 14));
        g.scale(-0.23, 0.23);
        mino.draw(g);
        g.restore();
      }
    }
    for (const n of s.noix) noix(g, n.x, n.y, 9, T * 14 + n.x);
    vent.draw(g);
    for (const m of morts) {
      const u = T - m.t;
      if (u > 0.9) continue;
      if (u < 0.3 && m.k !== "boss") {
        g.save();
        g.globalAlpha = 1 - u / 0.3;
        g.translate(m.x, m.y + 8);
        g.scale(1 + u * 2.4, max(0.05, 1 - u * 3.4));
        bete(g, m.k, 0, -8, 0, T);
        g.restore();
      }
      g.globalAlpha = 1 - smooth((u - 0.5) * 2.4);
      write(g, `+${m.n}`, m.x, m.y - 30 - 46 * smooth(u * 1.3), { size: 32, color: "#ffe36b", shade: "rgba(0,0,0,.55)" });
      g.globalAlpha = 1;
    }
    if (morts.length > 40) morts.splice(0, 20);
    g.restore();
    // The two great ideas.
    g.save();
    box(g, 0, 0, LARGE, HAUT, 34);
    g.clip();
    const v = T - coup.t;
    if (v < 1.1) {
      if (coup.camp) {
        const r = v * 1500;
        for (let i = 0; i < 3; i++) {
          g.strokeStyle = `rgba(182,224,82,${0.55 * (1 - v / 1.1)})`;
          g.lineWidth = 90 - i * 24;
          disc(g, -60, 300, max(1, r - i * 130));
          g.stroke();
        }
        g.fillStyle = `rgba(182,224,82,${0.22 * (1 - v / 1.1)})`;
        g.fillRect(0, 0, LARGE, HAUT);
      } else {
        const x = lerp(-260, LARGE + 280, smooth(v * 1.15));
        g.save();
        g.translate(x, 310);
        g.rotate(0.16 * sin(v * 12));
        g.fillStyle = "#fff6e2";
        const bord = (q: number) => 34 * sin(q * 0.02 + v * 15);
        g.beginPath();
        for (let q = -330; q <= 330; q += 30) g.lineTo(-105 + bord(q), q);
        for (let q = 330; q >= -330; q -= 30) g.lineTo(105 + bord(q), q);
        g.fill();
        g.fillStyle = "rgba(47,125,214,.6)";
        for (let q = -330; q < 330; q += 60) g.fillRect(-105 + bord(q), q, 210, 28);
        for (const w of [-75, -5, 65]) g.fillRect(w, -330, 24, 660);
        g.restore();
      }
      if (coup.n > 1 && v < 1) write(g, "Ensemble !", LARGE / 2, 300, { size: 150 * back(v * 3), color: "#ffe36b", shade: "rgba(0,0,0,.5)" });
    }
    if (T - mord < 0.5) {
      g.fillStyle = `rgba(255,40,70,${0.34 * (1 - (T - mord) / 0.5)})`;
      g.fillRect(0, 0, LARGE, HAUT);
    }
    g.restore();
  }
  j.ecoute = (i, r) => {
    if (r.r !== "siege" || s.fini !== null) return;
    const c = floor(Number(r.c));
    if (r.a === "vise") vise[i] = PLACES[c] ? c : null;
    else if (r.a === "super") {
      const n = s.super(de(i));
      if (!n) return;
      coup = { t: j.temps, camp: de(i), n };
      j.scene.secousse = 0.4 * n;
      if (de(i)) j.pete("cathedrale");
      else j.sono.jouer("glisse", { rate: 0.7 }), j.sono.jouer("spray", { apres: 0.1 });
      if (n > 1) j.sono.jouer("double"), j.scene.fete(CX, 300, 50);
      envoie();
    } else if (PLACES[c] && (r.a === "pose" ? !!r.k && s.pose(de(i), c, r.k) : r.a === "monte" && s.monte(c))) {
      j.sono.jouer("pose", son(i));
      if (r.a === "monte") j.sono.jouer("bon", { vol: 0.5, rate: 1.1 });
      j.scene.eclat(OX + PLACES[c][0] * K, OY + PLACES[c][1] * K, "#ffe36b", 10, 240);
      envoie();
    }
  };
  await j.jusqua(() => s.fini !== null, 300);
  j.ecoute = null;
  vise.fill(null);
  const ok = s.fini === true, a = s.assiettes;
  regardezLeMur(j, ok ? "Buffet sauvé !" : "Plus une miette…");
  j.sono.presse(1);
  if (ok) {
    j.sono.jouer("bon");
    j.joie = [1, 1];
    for (const [x, y] of [[700, 250], [1300, 300]]) j.scene.fete(x, y, 45);
  }
  await j.attendre(ok ? 1.4 : 0.8);
  await j.dire(j.une(ok ? "buffet_oui" : "buffet_non"), ok ? "joie" : "choc");
  court = false;
  await j.attendre(0.4);
  return { ok, note: ok ? 0.5 + 0.5 * (a / ASSIETTES) : 0.12 * s.vague };
};
