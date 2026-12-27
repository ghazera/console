// Two birds that only fly as long as they look surprised.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque, Joute } from "./joute";
import { demande, REFUS, Visages } from "./demande";
import { autre, son, type Manche } from "./outils";
import { abs, back, box, clamp, disc, floor, random, sin, smooth, TAU, write, type G } from "./pinceau";
import { tete, TEINTES } from "./tetes";
import { coeur, forme, pave, rond, trait } from "./traits";

const X = [430, 590], HAUT = 176, BAS = 820, TROU = 330;
interface Porte { x: number; y: number; vu: [boolean, boolean]; genre: number }
/** Their own head, two small wings, and eyebrows that say everything. */
function oiseau(g: G, x: number, y: number, r: number, t: number, o: { id: Parameters<typeof tete>[1]; b: number; joie: number; a: number; c: string; ko: boolean }) {
  g.save(), g.translate(x, y), g.rotate(o.a);
  for (const s of [-1, 1]) g.save(), g.translate(s * r * 0.86, r * 0.18), g.scale(s, 1), g.rotate(-0.9 * o.b + 0.42 * sin(t * (8 + 26 * o.b))), rond(g, o.c, r * 0.5, 0, r * 0.62, r * 0.25), rond(g, "rgba(255,255,255,.5)", r * 0.62, r * 0.02, r * 0.36, r * 0.12), g.restore();
  for (const s of [-1, 1]) trait(g, "#ff9f1c", 6, s * r * 0.24, r * 0.84, s * r * 0.24, r * 1.12, s * r * 0.4, r * 1.2);
  tete(g, o.id, 0, 0, r, { t, joie: o.ko ? -1 : o.joie });
  g.fillStyle = TEINTES[o.id][1] ?? "#3a2030";
  // Higher than a forehead allows.
  for (const s of [-1, 1]) g.save(), g.translate(s * r * 0.36, -r * (0.42 + 0.85 * o.b)), g.rotate(s * (0.24 - 0.5 * o.b) * -1), (g.fillStyle = "#2b1626"), box(g, -r * 0.27, -r * 0.085, r * 0.54, r * 0.17, r * 0.08), g.fill(), g.restore();
  g.restore();
}
export const sourcils: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "oeil", quoi: "visage", dit: "Regardez-moi" }))) return REFUS;
  const q = new Visages(j), pas = battement(j), J = new Joute(j, 10), y = [500, 500], vy = [0, 0], ko = [-9, -9], portes: Porte[] = [], bonus: { x: number; y: number; pris: number; qui: number; de: number }[] = [];
  let va = false, dist = 0, prochaine = 760, vit = 250, der = 500, mot = 0, fini = false;
  j.ecoute = (i, r) => q.lit(i, r);
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    q.pas(dt);
    if (va && !fini) {
      vit = 250 + 95 * smooth(dist / 9000), (dist += vit * dt);
      for (const p of portes) p.x -= vit * dt;
      for (const b of bonus) b.x -= vit * dt;
      while (portes.length && portes[0].x < -200) portes.shift();
      if (dist > prochaine) {
        prochaine += 640 - 90 * smooth(dist / 9000);
        const c = clamp(der + (random() - 0.5) * 420, HAUT + TROU / 2 + 30, BAS - TROU / 2 - 20);
        portes.push({ x: 1760, y: c, vu: [false, false], genre: floor(random() * 3) });
        for (let k = 0; k < 2; k++) if (random() < 0.62) bonus.push({ x: 1950 + k * 130, y: clamp(c + (random() - 0.5) * 300, HAUT + 60, BAS - 60), pris: 0, qui: -1, de: 0 });
        der = c;
      }
      for (const i of DEUX) {
        const e = q.etonne(i), assomme = t - ko[i] < 0.8;
        // Raised, it climbs; relaxed, it sinks. Slowly enough for a forehead.
        vy[i] += ((assomme ? 200 : 330 - 640 * e) - vy[i]) * clamp(dt * 4.2), (y[i] = clamp(y[i] + vy[i] * dt, HAUT, BAS));
        for (const p of portes) {
          const d = p.x - X[i];
          if (abs(d) < 92 && abs(y[i] - p.y) > TROU / 2 - 34 && !p.vu[i]) {
            p.vu[i] = true, (ko[i] = t), (vy[i] = y[i] < p.y ? 260 : -260), (j.joie[i] = -1), (j.scene.secousse = 0.3), j.signe(i, "non"), j.sono.jouer("poc", son(i));
            if (J.pts[i] > 0) J.pts[i]--;
            if (!j.sono.parole && random() < 0.5) void j.dire(j.une("sourcils_paf")).catch(() => 0);
          } else if (d < -100 && !p.vu[i]) (p.vu[i] = true), J.marque(i);
        }
        for (const b of bonus) if (!b.pris && abs(b.x - X[i]) < 66 && abs(b.y - y[i]) < 70) (b.pris = t), (b.qui = i), J.marque(i), j.sono.jouer("etoiles", { vol: 0.4 });
      }
      if (J.fini) fini = true;
      if (t - mot > 11 && !j.sono.parole) (mot = t), void j.dire(j.une("sourcils_va"), "joie").catch(() => 0);
    }
    // A sky from a record sleeve: rings, clouds, and a sun that dances.
    g.fillStyle = "#ffb8d0", g.fillRect(0, 0, 1600, 900);
    for (let i = 7; i > 0; i--) (g.fillStyle = i % 2 ? "#ffd27a" : "#ff9f6a"), disc(g, 1180, 900, i * 128 + 10 * sin(t * 5)), g.fill();
    for (let i = 0; i < 6; i++) { const x = ((i * 330 - dist * 0.25) % 1980 + 1980) % 1980 - 190, h = 210 + ((i * 97) % 260); for (const [a, b, c] of [[-50, 8, 42], [0, -12, 58], [54, 10, 40]]) rond(g, "rgba(255,250,240,.92)", x + a, h + b, c, c * 0.8); }
    for (const p of portes) for (const s of [-1, 1]) {
      const a = p.y + (s * TROU) / 2, c = ["#2ec4a6", "#3a86ff", "#b34fae"][p.genre];
      g.save(), g.translate(p.x, a), g.scale(1, s), pave(g, c, -58, 0, 116, 900, 0), pave(g, "rgba(255,255,255,.28)", -44, 20, 20, 900, 10), pave(g, "rgba(0,0,0,.16)", 26, 20, 32, 900, 0), pave(g, c, -78, 0, 156, 46, 14), pave(g, "rgba(255,255,255,.35)", -70, 7, 140, 11, 5), g.restore();
      // They are surprised too.
      rond(g, "#fff", p.x - 20, a + s * 92, 15), rond(g, "#fff", p.x + 20, a + s * 92, 15), rond(g, "#1d0a22", p.x - 24, a + s * 92, 7), rond(g, "#1d0a22", p.x + 16, a + s * 92, 7);
    }
    for (const b of bonus) { const e = b.pris ? (t - b.pris) * 3 : 0; if (e < 1 && b.x > -80) (g.globalAlpha = 1 - e), coeur(g, b.x, b.y - e * 90 + 8 * sin(t * 4 + b.x * 0.01), 30 + e * 30, "#ff3f6e"), (g.globalAlpha = 1); }
    for (const i of [1, 0] as Qui[]) {
      const la = q.vu(i), assomme = t - ko[i] < 0.8;
      if (!va) y[i] = 520 + 20 * sin(t * 2 + i) - 170 * q.etonne(i);
      g.globalAlpha = la ? 1 : 0.45;
      oiseau(g, X[i], y[i], 62, t, { id: j.nom(i), b: q.etonne(i), joie: j.joie[i], a: clamp(vy[i] / 900, -0.4, 0.4) + (assomme ? (t - ko[i]) * TAU / 0.8 : 0), c: CAMP[i], ko: assomme });
      g.globalAlpha = 1;
      if (!la) write(g, "Je ne vous vois plus", X[i], y[i] + 112, { size: 28, color: "#7a1f3f" });
    }
    g.fillStyle = "#7fc86a", g.fillRect(0, 880, 1600, 20);
    J.affiche(g, 78), (j.horloge = 78);
    if (!va) {
      const k = back(clamp(u * 2));
      write(g, "Levez les sourcils !", 1040, 330, { size: 92 * k, w: 900, rows: 2, color: "#7a1f3f" });
      forme(g, "#7a1f3f", 1040 - 30, 470 - 12 * sin(t * 6), 1070, 470 - 12 * sin(t * 6), 1040, 420 - 12 * sin(t * 6));
    }
    if (fini) claque(g, "Terminé !", 800, 440, 0.5, 150, "#fffaf0", -0.05, 2);
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "sourcils", y, va, fini, portes: portes.map((p) => [p.x, p.y]), pts: J.pts, e: DEUX.map((i) => q.etonne(i)) });
  j.tous({ t: "oeil", quoi: "visage", dit: "Levez les sourcils" });
  await j.attendre(1.6), (q.apprend = false);
  // Nobody starts before both have shown that they can be surprised.
  await j.jusqua(() => DEUX.every((i) => q.etonne(i) > 0.55), 9);
  for (const n of [3, 2, 1]) j.sono.jouer("bip", { rate: 0.8 }), (j.tampon = { mot: String(n), color: "#ff5d8f", de: j.temps }), await j.attendre(0.6);
  j.sono.jouer("plume"), (va = true), (mot = j.temps - 6), y.fill(480);
  await j.jusqua(() => fini, 62);
  fini = true, (j.ecoute = null);
  const r = J.rend();
  if (r.duel >= 0) (j.joie[r.duel as Qui] = 1), (j.joie[autre(r.duel as Qui)] = -0.7);
  j.sono.jouer("gagne", { vol: 0.7 }), j.scene.fete(800, 280, 80), j.tous((i) => ({ t: "mur", mot: i === r.duel ? "Quel front !" : "Front à muscler" }));
  await j.attendre(0.8), await j.dire(j.une("sourcils_fin"), "joie", "rit");
  return r;
};
