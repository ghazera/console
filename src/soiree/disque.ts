// What was sung, pressed on a record and played back: kept in this page only, and gone with the game.
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP } from "./joute";
import { desserre, enOctets, relief, TAUX } from "./ondes";
import { CX } from "./outils";
import { back, box, clamp, disc, floor, lerp, max, min, PI, pick, sin, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Reponse } from "./vues";

export interface Prise {
  titre: string;
  points: [number, number][];
  /** How well it went, 0..1. */
  note: number;
  voix: (Float32Array | null)[];
}
/** Takes arrive in pieces, from two telephones, sometimes after the next song has begun. */
export class Magneto {
  prises: Prise[] = [];
  private lots = new Map<string, string[]>();
  lit(i: Qui, r: Reponse) {
    if (r.r !== "voix" || r.prise === undefined) return;
    const p = this.prises[r.prise];
    if (!p || p.voix[i] || typeof r.d !== "string" || r.d.length > 50000 || !(r.sur >= 1 && r.sur <= 3) || !(r.k >= 0 && r.k < r.sur)) return;
    const c = `${i}.${r.prise}`, l = this.lots.get(c) ?? [];
    l[r.k] = r.d, this.lots.set(c, l);
    if (l.filter((x) => x !== undefined).length < r.sur) return;
    this.lots.delete(c);
    const o = enOctets(l.join(""));
    if (o && o.length > TAUX / 2) p.voix[i] = desserre(o);
  }
  get pleines() {
    return this.prises.filter((p) => p.voix.some(Boolean));
  }
}
const ALBUMS = ["Live au salon", "Best of, hélas", "Les voisins ont appelé", "Sans retouche", "Déconseillé aux chiens", "Enregistré debout", "Le premier et le dernier", "Plutôt crier"];
const REMIX: { mot: string; vite: number; tourne?: true }[] = [{ mot: "Version écureuil", vite: 1.6 }, { mot: "Version ogre", vite: 0.68 }, { mot: "À l’envers", vite: 1, tourne: true }];

function platine(g: G, x: number, y: number, r: number, a: number, bras: number, tetes: () => void) {
  (g.fillStyle = "rgba(0,0,0,.35)"), box(g, x - r * 1.3 + 8, y - r * 1.16 + 14, r * 2.95, r * 2.32, 34), g.fill();
  (g.fillStyle = "#7a3f22"), box(g, x - r * 1.3, y - r * 1.16, r * 2.95, r * 2.32, 34), g.fill();
  (g.fillStyle = "#96522f"), box(g, x - r * 1.3 + 9, y - r * 1.16 + 7, r * 2.95 - 18, r * 2.32 - 24, 28), g.fill();
  (g.strokeStyle = "rgba(60,25,10,.28)"), (g.lineWidth = 3);
  for (let i = 0; i < 7; i++) g.beginPath(), g.moveTo(x - r * 1.22, y - r * 0.9 + i * r * 0.3), g.bezierCurveTo(x - r * 0.4, y - r * 0.98 + i * r * 0.3, x + r * 0.7, y - r * 0.8 + i * r * 0.3, x + r * 1.57, y - r * 0.9 + i * r * 0.3), g.stroke();
  (g.fillStyle = "#2a1a16"), disc(g, x, y, r * 1.05), g.fill(), (g.fillStyle = "#121015"), disc(g, x, y, r), g.fill();
  g.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) (g.strokeStyle = i % 3 ? "rgba(255,255,255,.07)" : "rgba(255,255,255,.15)"), disc(g, x, y, r * (0.5 + i * 0.055)), g.stroke();
  // The light stays where it is; only the label turns.
  for (const d of [-0.7, PI - 0.7]) (g.fillStyle = "rgba(255,255,255,.1)"), g.beginPath(), g.moveTo(x, y), g.arc(x, y, r * 0.98, d, d + 0.42), g.fill();
  g.save(), g.translate(x, y), g.rotate(a), (g.fillStyle = "#ffcf33"), disc(g, 0, 0, r * 0.44), g.fill(), (g.strokeStyle = "#e2343f"), (g.lineWidth = 5), disc(g, 0, 0, r * 0.4), g.stroke(), tetes(), g.restore();
  (g.fillStyle = "#fff6e2"), disc(g, x, y, 6), g.fill();
  const bx = x + r * 1.34, by = y - r * 0.78;
  g.save(), g.translate(bx, by), (g.fillStyle = "#3a2018"), disc(g, 0, 0, 34), g.fill(), (g.fillStyle = "#c9ced8"), disc(g, 0, 0, 23), g.fill();
  g.rotate(lerp(-0.14, lerp(0.3, 0.62, bras), bras < 0 ? 0 : 1)), (g.strokeStyle = "#e9edf4"), (g.lineWidth = 11), (g.lineCap = "round"), g.beginPath(), g.moveTo(0, 0), g.lineTo(0, r * 1.06), g.lineTo(-r * 0.16, r * 1.3), g.stroke();
  g.translate(-r * 0.16, r * 1.3), g.rotate(0.45), (g.fillStyle = "#2b2f3a"), box(g, -13, -8, 26, 44, 7), g.fill(), g.restore();
}
/** Everything is heard again, then once more in a way nobody asked for. They may ask for another. */
export async function disque(j: Jeu, m: Magneto, fond: (g: G) => void) {
  // The last one may still be on its way.
  await j.jusqua(() => m.prises.every((p) => p.voix.every(Boolean)), 2.5);
  const l = m.pleines;
  if (!l.length) return;
  const album = pick(ALBUMS), R = 160, DX = CX - 20, DY = 376;
  let p = l[0], de = Infinity, D = 1, vite = 1, mot = "", tourne = false, formes: number[][] = [], a = 0, avant = j.temps, prete = -1, vol = [0, 0];
  const N = 76;
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.1), t = T - de, joue = t >= 0 && t <= D, q = clamp(t / D);
    avant = T, (a += dt * (joue ? 3.4 * vite * (tourne ? -1 : 1) : 0.5)), (prete = lerp(prete, joue ? 1 : 0, 1 - Math.exp(-dt * 7)));
    fond(g);
    write(g, album, CX, 104, { size: 68, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    vol = DEUX.map((i) => lerp(vol[i], joue ? (formes[i]?.[min(N - 1, floor((tourne ? 1 - q : q) * N))] ?? 0) : 0, 1 - Math.exp(-dt * 20)));
    const k = back(u * 2.4);
    g.save(), g.translate(DX, DY), g.scale(k, k), g.translate(-DX, -DY);
    platine(g, DX, DY, R, a, joue ? q : prete > 0.5 ? 0 : -1, () => DEUX.forEach((i) => tete(g, j.nom(i), (i ? 1 : -1) * R * 0.19, 0, R * 0.17, { t: 0, joie: 1 })));
    g.restore();
    DEUX.forEach((i) => {
      const x = CX + (i ? 388 : -362), y = 430 - 26 * vol[i], r = 62 + 18 * vol[i];
      if (joue) for (let n = 0; n < 3; n++) {
        const w = (T * 0.9 + n / 3 + i * 0.4) % 1;
        if (vol[i] < 0.12) continue;
        (g.globalAlpha = (1 - w) * min(1, vol[i] * 2)), write(g, n % 2 ? "♪" : "♫", x + sin(w * 5 + n * 2) * 30 + (i ? 50 : -50), y - 70 - w * 130, { size: 46, color: CAMP[i] }), (g.globalAlpha = 1);
      }
      tete(g, j.nom(i), x, y, r, { t: j.scene.t, joie: joue ? 0.2 + vol[i] : 0.6 });
      // Nothing came from this one: it is said, kindly.
      if (!p.voix[i] && de < Infinity) write(g, "a mimé", x, y + 118, { size: 30, color: "rgba(255,246,226,.7)" });
    });
    // Both voices on one ribbon.
    const X = CX - 400, L = 800 / N;
    (g.fillStyle = "rgba(0,0,0,.36)"), box(g, X - 24, 612, 848, 148, 26), g.fill();
    formes.forEach((f, i) => f.forEach((v, n) => ((g.globalAlpha = (tourne ? 1 - n / N : n / N) <= q || !joue ? 1 : 0.32), (g.fillStyle = CAMP[i]), g.fillRect(X + n * L, i ? 688 : 684 - max(3, v * 58), L * 0.66, max(3, v * 58)))));
    g.globalAlpha = 1;
    if (joue) (g.fillStyle = "#fff"), g.fillRect(X + 800 * (tourne ? 1 - q : q), 622, 4, 128);
    if (mot) write(g, mot, CX, 800, { size: 44, w: 860, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.4)" });
  });
  const passe = async (x: Prise, dit: string, v = 1, envers = false) => {
    (p = x), (mot = dit), (vite = v), (tourne = envers), (formes = x.voix.map((f) => (f ? relief(f, N) : [])));
    D = max(...x.voix.map((f) => (f ? f.length / TAUX : 0))) / v;
    j.sono.jouer("gramo", { vol: 0.4 });
    await j.attendre(0.7);
    de = j.temps;
    for (const f of x.voix) if (f) j.sono.passe(f, TAUX, envers, v);
    // The tune is underneath, to be fair to them.
    if (v === 1 && !envers) j.sono.chante(x.points, 45, 0.1);
    await j.attendre(D + 0.25);
    de = Infinity;
  };
  j.tous({ t: "mur", mot: "C’est vous, ça" });
  j.sono.jouer("roule", { vol: 0.5 });
  await j.dire(j.une("chante_disque"), "fier", "montre");
  for (const [n, x] of l.entries()) await passe(x, `Face ${"ABC"[n]} : ${x.titre}`), j.sono.jouer(n % 2 ? "applaudit" : "rires", { vol: 0.5 }), await j.attendre(0.5);
  await j.dire(j.une("chante_remix"), "joie", "montre");
  const fort = [...l].sort((x, y) => y.note - x.note)[0];
  let n = floor(Math.random() * REMIX.length);
  // Again, as long as they ask; three ways, then it is over.
  for (let fois = 0; fois < 3; fois++, n++) {
    const r = REMIX[n % REMIX.length];
    let encore = false;
    j.ecoute = (_, q) => void (q.r === "ok" && (encore = true));
    await passe(fois ? l[(l.indexOf(fort) + fois) % l.length] : fort, r.mot, r.vite, !!r.tourne);
    j.sono.jouer("rires", { vol: 0.6 });
    if (fois === 2) break;
    (encore = false), j.tous({ t: "mur", mot: "Une autre version ?", ok: "Encore !" });
    await j.jusqua(() => encore, 4.5);
    j.tous({ t: "mur", mot: "C’est vous, ça" });
    if (!encore) break;
  }
  j.ecoute = null;
  m.prises = [];
  await j.dire(j.une("chante_adieu"), "doute");
}
