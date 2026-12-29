// Those where one moves: the pressure cooker, the last train, the rope over the soup. And, between two, the lamp that lies.
import { box, clamp, cos, disc, floor, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, TEXTE, write, type G } from "../pinceau";
import type { Tete } from "../textes";
import type { Vue } from "../vues";
import { claque } from "../joute";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, toileDe, trait } from "../traits";
import type { EpreuveB } from "./jeux-mots";
import { cocotte, coureur } from "./jeux-corps-dessin";
import { CX, type Table } from "./table";

const plus = (m: Map<number, number>, k: number, n: number) => m.set(k, (m.get(k) ?? 0) + n);
// --- The cooker ------------------------------------------------------------------------------------------------
async function marmite(t: Table) {
  const { j } = t, du = new Map<number, number>(), manches = t.jeu.length > 7 ? 3 : 2, cuits = new Set<number>();
  const autour = (k: number) => { const l = t.jeu, a = -PI / 2 + (l.indexOf(k) / l.length) * TAU; return { x: 1030 + 470 * cos(a), y: 432 + 306 * sin(a), r: clamp(620 / l.length, 56, 82), px: 1030 + 250 * cos(a), py: 424 + 132 * sin(a) }; };
  for (let m = 0; m < manches; m++) {
    const l = shuffle(t.jeu.filter(t.ici));
    if (l.length < 2) break;
    const dure = 15 + random() * 15 - m * 2, de0 = j.temps;
    let qui = l.find((k) => !cuits.has(k)) ?? l[0], de = -1, vol = -9, boum = 0, vis = 0, bruit = 0, passes = 0;
    const tours = () => (passes < 5 ? 2 : 3), colere = () => clamp((j.temps - de0) / dure) ** 1.6, vue = (k: number): Vue => ({ t: "bande", ph: "cocotte", moi: k === qui, tours: tours(), gens: k === qui ? t.liste(l.filter((x) => x !== k && t.ici(x))) : [] });
    t.pose((g) => {
      const now = j.scene.t, v = clamp((j.temps - vol) * 2.6), a = autour(qui), b = de >= 0 ? autour(de) : a, cx = lerp(b.px, a.px, v), cy = lerp(b.py, a.py, v) - 150 * sin(v * PI), f = colere();
      rond(g, "rgba(20,8,24,.55)", 1030, 446, 590, 402), rond(g, "#7a4526", 1030, 446, 362, 212), rond(g, "#93572f", 1030, 434, 362, 212), rond(g, "rgba(255,255,255,.07)", 960, 390, 210, 96);
      for (let i = 0; i < 6; i++) rond(g, "#fffaf0", 1030 + 262 * cos(i * 1.05), 436 + 138 * sin(i * 1.05), 46, 27), rond(g, "#e8dcc4", 1030 + 262 * cos(i * 1.05), 436 + 138 * sin(i * 1.05), 29, 16);
      for (const k of [...t.jeu].sort((x, y) => autour(x).y - autour(y).y)) {
        const p = autour(k), chaud = k === qui && !boum, mort = boum && k === qui;
        chaud && rond(g, `rgba(255,90,60,${0.25 + 0.3 * f + 0.1 * sin(now * 9)})`, p.x, p.y, p.r * 1.45);
        g.globalAlpha = t.ici(k) ? 1 : 0.35, rond(g, TEINTES[t.id(k)][2], p.x, p.y + p.r * 0.72, p.r * 1.05, p.r * 0.62), tete(g, t.id(k), p.x, p.y + 3 * sin(now * 2 + k), p.r, { t: now + k, joie: mort ? -1 : chaud ? -0.8 : 0.7, rond: false, oeil: clamp((cx - p.x) / 200, -1, 1) }), (g.globalAlpha = 1);
        if (cuits.has(k) || mort) for (const [x, y, r] of [[-0.4, -0.5, 0.3], [0.35, 0.1, 0.24], [-0.1, 0.4, 0.2]]) rond(g, "rgba(30,20,25,.55)", p.x + x * p.r, p.y + y * p.r, r * p.r);
        pastille(g, t.court(k), p.x, p.y + p.r * 1.05 + 12, chaud ? "#ff8a5c" : "#fffaf0");
      }
      if (!boum) cocotte(g, cx, cy, 0.96 + 0.16 * sin(v * PI), now, f, v < 1 ? 1 : vis / tours(), v < 1 ? v * TAU : 0);
      else {
        const u = j.temps - boum, p = autour(qui);
        for (let i = 0; i < 22; i++) { const q = i * 2.399, d = 420 * smooth(u * 2) * (0.4 + 0.6 * ((i * 37) % 10) / 10); rond(g, ["#e4383f", "#ff9f1c", "#8d5a3b", "#7bd66b"][i % 4], p.x + d * cos(q), p.y + d * 0.7 * sin(q) + u * u * 130, 22 - (i % 5) * 3); }
        u < 0.22 && rond(g, "rgba(255,250,220,.9)", p.x, p.y, 700 * (u + 0.1)), claque(g, "Boum !", 1030, 420, u, 210, "#ffd23f", -0.08, 1.7);
      }
    }, false);
    t.montre(vue, l), j.sono.jouer("flambe", { vol: 0.5 });
    j.entend = (k, r) => {
      if (r.r !== "bande" || k !== qui || boum || j.temps - vol < 0.3) return;
      if (r.a === "tour") vis = min(tours(), vis + 1), j.sono.jouer("cran", { rate: 0.8 + vis * 0.15 });
      else if (r.a === "passe" && vis >= tours() && l.includes(r.v!) && r.v !== k && t.ici(r.v!)) (de = k), (qui = r.v!), (vol = j.temps), (vis = 0), passes++, j.sono.jouer("bond"), t.montre(vue, [de, qui]);
    };
    // The whistle, closer and closer; and nobody keeps it by going away.
    while (j.temps - de0 < dure) {
      const f = colere();
      if (j.temps > bruit) (bruit = j.temps + lerp(1.5, 0.22, f)), j.sono.jouer("vapeur", { vol: 0.15 + 0.3 * f, rate: 1 + 0.4 * f }), j.sono.jouer("tic", { vol: 0.5 + 0.4 * f, rate: 0.8 + f }), f > 0.55 && j.sono.jouer("sifflet", { vol: 0.05 + 0.12 * f, rate: 0.7 + 0.5 * f });
      if (!t.ici(qui)) { const reste = l.filter((k) => k !== qui && t.ici(k)); if (!reste.length) break; (de = qui), (qui = pick(reste)), (vol = j.temps), (vis = 0), t.montre(vue, [qui]); }
      await j.attendre(0.08);
    }
    boum = j.temps, (j.entend = null), cuits.add(qui), plus(du, qui, 2), l.forEach((k) => k !== qui && t.points(k, 1));
    j.sono.jouer("kaboum", { vol: 0.8 }), (j.scene.secousse = 1), j.montreA(t.tel(qui), { t: "bande", ph: "cocotte", moi: false, tours: 0, gens: [], mort: true }), t.mur("Ouf", l.filter((k) => k !== qui));
    await j.attendre(0.9), await j.dire(t.une("b_cocotte_boum"), "joie", "rit"), await j.attendre(0.5);
  }
  await t.sert(du, "Bien cuit");
}

// --- The last train ---------------------------------------------------------------------------------------------------
function obstacle(g: G, n: number, x: number, y: number, k: number, t: number) {
  g.save(), g.translate(x, y), g.scale(k, k), rond(g, "rgba(0,0,0,.25)", 0, 2, 30, 6);
  if (n === 0) pave(g, "#7a3b2a", -27, -42, 54, 42, 7), pave(g, "#a4553d", -27, -42, 54, 12, 6), trait(g, INK, 5, -10, -42, -10, -52, 10, -52, 10, -42);
  else if (n === 1) for (const a of [-0.9, -0.2, 0.6]) g.save(), g.translate(0, -10), g.rotate(a), rond(g, "#ffd23f", 19, 0, 20, 7), g.restore();
  else rond(g, "#8f98ad", 0, -16, 21, 14), rond(g, "#6d7690", -16 , -14, 14, 6, -0.4), rond(g, "#6fc3a0", 15, -30, 9), rond(g, "#8f98ad", 18, -37 + 2 * sin(t * 8), 9), rond(g, "#fff", 21, -39, 3.4), trait(g, "#ff9f1c", 4, 26, -36, 33, -35), trait(g, "#ff7a5c", 3, -3, -3, -3, 0, 5, -3, 5, 0);
  g.restore();
}
let quai: HTMLCanvasElement | null = null, rame: HTMLCanvasElement | null = null;
/** The wall of the station, tiled; and the yellow line. */
const peinsQuai = (g: G) => {
  const f = g.createLinearGradient(0, 0, 0, 900);
  f.addColorStop(0, "#f7f4ea"), f.addColorStop(0.36, "#dcd6c4"), f.addColorStop(0.37, "#8b8794"), f.addColorStop(1, "#5a5666"), (g.fillStyle = f), g.fillRect(0, 0, 1600, 900);
  g.strokeStyle = "rgba(120,110,90,.22)", (g.lineWidth = 2);
  for (let y = 0; y < 320; y += 26) for (let x = (y / 26) % 2 ? -32 : 0; x < 1600; x += 64) g.strokeRect(x, y, 64, 26);
  pave(g, "#1c3f94", 420, 70, 470, 92, 8), write(g, "Dernier Verre", 655, 118, { size: 54, w: 440, rows: 1, color: "#fff" });
  for (const [x, c, m] of [[60, "#ff5d8f", "Dormir debout, enfin."], [950, "#2ec4a6", "Raclette. La crème de jour."]] as const) pave(g, INK, x, 40, 300, 224, 6), pave(g, c, x + 10, 50, 280, 204, 4), write(g, m, x + 150, 152, { size: 42, w: 250, rows: 3, color: "#fff6e2" });
  pave(g, "#ffd23f", 0, 326, 1600, 13, 0), g.fillStyle = "rgba(255,255,255,.06)";
  for (let i = 0; i < 9; i++) g.fillRect(i * 200 - 60, 339, 90, 561);
};
/** The end of a train, with its doors: they are drawn over it. */
const peinsRame = (g: G) => {
  pave(g, "#127a5e", 0, 0, 560, 700, 26), pave(g, "#e9f5ee", 0, 292, 560, 60, 0), pave(g, "#0c5c46", 0, 640, 560, 60, 0);
  for (const x of [292, 430]) pave(g, "#0b2f3a", x, 70, 112, 178, 16), pave(g, "#ffe9a8", x + 7, 77, 98, 164, 12);
  pave(g, "#ffe9a8", 40, 60, 210, 590, 14), pave(g, "#d8b765", 40, 500, 210, 150, 0), trait(g, "#b7bccb", 8, 145, 60, 145, 650);
};
async function metro(t: Table) {
  const { j } = t, l = t.jeu, n = l.length, BUT = 62, du = new Map<number, number>(), ecart = n > 1 ? min(150, 470 / (n - 1)) : 0, k0 = clamp(ecart / (n > 6 ? 62 : 88), 0.54, 1.12), haches = shuffle([0.3, 0.62]);
  const c = new Map(l.map((k) => [k, { p: 0, a: 0, pas: 0, tombe: 0, saut: -9, reste: haches.map((h, i) => ({ ou: h + (random() - 0.5) * 0.06, n: floor(random() * 3), vu: false, i })), arrive: 0, dit: "" }]));
  const y = (i: number) => 862 - (n - 1 - i) * ecart, X = (p: number) => 470 + p * 760, dedans: number[] = [];
  let feu = -1, ferme = 0, part = 0;
  quai ??= toileDe(1600, 900, peinsQuai), (rame ??= toileDe(560, 700, peinsRame));
  t.pose((g) => {
    const now = j.scene.t, d = part ? (j.temps - part) ** 2 * 260 : 0, o = ferme ? 1 - smooth((j.temps - ferme) * 1.4) : 1;
    g.drawImage(quai!, 0, 0), g.drawImage(rame!, 1230 + d, 200);
    // Those who made it, behind the windows; and the doors.
    dedans.forEach((k, i) => tete(g, t.id(k), 1230 + d + (i < 4 ? 80 + (i % 2) * 110 : 350 + (i % 2) * 136), 200 + (i < 4 ? 170 + floor(i / 2) * 130 : 160 + floor((i - 4) / 2) * 0), i < 4 ? 44 : 38, { t: now, joie: 1, rond: false }));
    for (const s of [0, 1]) pave(g, "#1b9873", 1230 + d + (s ? lerp(145, 236, o) : lerp(40, -50, o)), 256, 106, 594, 8), pave(g, "#bfe9f5", 1230 + d + (s ? lerp(145, 236, o) : lerp(40, -50, o)) + 16, 290, 74, 210, 12);
    if (ferme && sin(now * 20) > 0) pave(g, "#ff3b3b", 1250 + d, 218, 200, 20, 8);
    [...c.entries()].forEach(([k, x], i) => {
      if (x.arrive) return;
      x.a += (x.p - x.a) * 0.2;
      const yy = y(i), dx = n > 6 && i % 2 ? 74 : 0, u = j.temps - x.saut, saute = u < 0.62 ? sin((u / 0.62) * PI) : 0, chute = x.tombe > j.temps ? 1 : 0;
      x.reste.forEach((h) => obstacle(g, h.n, X(h.ou) + dx + (h.vu && chute ? 22 : 0), yy, k0, now + h.i));
      coureur(g, t.id(k), (X(x.a) + dx), yy, k0, x.pas / 4, { saute, tombe: chute, joie: chute ? -1 : ferme ? -0.9 : 0.4, t: now }), pastille(g, t.court(k), (X(x.a) + dx) - 66 * k0 - 44, yy - 26 * k0, TEINTES[t.id(k)][2]);
      chute && [0, 1, 2].forEach((q) => rond(g, "#ffd23f", (X(x.a) + dx) + 60 + 26 * cos(now * 6 + q * 2.1), yy - 60 + 9 * sin(now * 6 + q * 2.1), 6));
    });
    if (feu > 0) claque(g, String(feu), 800, 360, j.pendu ? (j.temps - depuis) : 0, 260, "#ffd23f", 0, 0.7);
    else if (feu === 0) claque(g, "Courez !", 800, 330, j.temps - depuis, 190, "#fff6e2", -0.06, 0.8);
  }, false);
  let depuis = j.temps;
  t.montre({ t: "bande", ph: "court", mot: "attend" }, l), j.sono.jouer("train", { vol: 0.6 });
  for (feu = 3; feu > 0; feu--) (depuis = j.temps), j.sono.jouer("bip", { vol: 0.6 }), await j.attendre(0.8);
  depuis = j.temps, j.sono.jouer("sifflet", { vol: 0.5 }), t.montre({ t: "bande", ph: "court" }, l);
  const vus = new Map<number, number>();
  j.entend = (k, r) => {
    const x = c.get(k);
    if (!x || r.r !== "bande" || x.arrive || ferme) return;
    if (r.a === "saute") {
      if (j.temps - x.saut < 0.75 || x.tombe > j.temps) return;
      // Over what lies there, if there is something: a jump goes further than a step.
      const h = x.reste.find((q) => !q.vu && q.ou >= x.p && q.ou - x.p < 0.11);
      if (h) (h.vu = true), (x.p = h.ou + 0.035);
      return (x.saut = j.temps), j.sono.jouer("bond", { vol: 0.3, rate: 0.9 + 0.05 * k });
    }
    if (r.a !== "pas" || typeof r.v !== "number") return;
    // So many steps since the last time it said so; nobody has six legs.
    const d = clamp(r.v - (vus.get(k) ?? 0), 0, 5);
    vus.set(k, r.v);
    if (x.tombe > j.temps) return;
    x.pas += d;
    x.p = min(1, x.p + d / BUT);
    for (const h of x.reste) if (!h.vu && x.p >= h.ou - 0.006) h.vu = true, (x.p = h.ou), (x.tombe = j.temps + 1.15), j.sono.jouer("casse", { vol: 0.25 }), j.sono.jouer("couine", { vol: 0.4 });
    if (x.p >= 1) x.arrive = j.temps, dedans.push(k), t.points(k, max(1, 4 - dedans.length)), j.sono.jouer("bon", { vol: 0.6, rate: 0.9 + 0.05 * dedans.length }), j.changeA(t.tel(k), { mot: "", fini: dedans.length === 1 ? "Première place assise" : "Dedans !" } as Partial<Vue>);
  };
  const places = max(1, min(n - 1, Math.round(n * 0.62)));
  const guide = j.temps + 34;
  while (dedans.length < places && j.temps < guide) {
    c.forEach((x, k) => {
      const h = x.reste.find((q) => !q.vu && q.ou - x.p < 0.1 && q.ou >= x.p), dit = x.arrive ? x.dit : x.tombe > j.temps ? "tombe" : h ? "saute" : "";
      if (dit !== x.dit) (x.dit = dit), j.changeA(t.tel(k), { mot: dit || undefined } as Partial<Vue>);
    });
    await j.attendre(0.05);
  }
  ferme = j.temps, (j.entend = null), j.sono.jouer("alarme", { vol: 0.4 }), j.sono.jouer("claque_porte", { apres: 0.6, vol: 0.7 });
  const rates = l.filter((k) => !dedans.includes(k));
  rates.forEach((k) => (plus(du, k, 1), t.ici(k) && j.montreA(t.tel(k), { t: "bande", ph: "court", fini: "À pied…" })));
  const der = rates.filter(t.ici).sort((a, b) => c.get(a)!.p - c.get(b)!.p)[0];
  der !== undefined && plus(du, der, 1);
  await j.attendre(1), (part = j.temps), j.sono.jouer("train", { vol: 0.8 });
  await j.dire(t.une("b_metro_ferme"), "joie", "salue"), await j.attendre(0.6);
  await t.sert(du, "Restés à quai");
  if (dedans.length) await t.donne(dedans[0], 2);
}
const pastille = (g: G, mot: string, x: number, y: number, c: string) => { (g.font = `700 22px ${TEXTE}`); const w = g.measureText(mot).width + 20; pave(g, c, x - w / 2, y - 15, w, 30, 15), write(g, mot, x, y + 1, { size: 22, family: TEXTE, weight: 700, color: INK }); };

// --- The rope --------------------------------------------------------------------------------------------------------------
const EQUIPES = [["Les Tire-bouchons", "#ff5d8f"], ["Les Décapsuleurs", "#5cc9ff"]] as const;
async function corde(t: Table) {
  const { j } = t, l = shuffle(t.jeu), camp = new Map(l.map((k, i) => [k, (i % 2) as 0 | 1])), eq = [0, 1].map((s) => l.filter((k) => camp.get(k) === s)), du = new Map<number, number>();
  let ou = 0, vit = 0, bat = 0, pas = 1.7, perdu = -1, fin = 0, montre = 0;
  const coup = new Map<number, { de: number; note: number }>(), force = [0, 0], X0 = 800, zoom = clamp(1.72 - l.length * 0.052, 1.1, 1.42);
  t.pose((g) => {
    const now = j.scene.t, d = ou * 150, u = fin ? j.temps - fin : 0, q = (j.temps - bat) / pas;
    const f = g.createLinearGradient(0, 0, 0, 900);
    f.addColorStop(0, "#2a1747"), f.addColorStop(0.62, "#a2476e"), f.addColorStop(0.63, "#6b8f3a"), f.addColorStop(1, "#40601f"), (g.fillStyle = f), g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 9; i++) rond(g, `rgba(255,210,150,${0.05 + 0.02 * (i % 3)})`, 180 * i + 60, 560, 150, 46);
    for (let i = 0; i < 15; i++) trait(g, "#2b1230", 3, i * 114, 60 + 26 * sin(i * 2), i * 114 + 57, 92 + 20 * sin(i * 2 + 1), i * 114 + 114, 60 + 26 * sin(i * 2 + 2)), rond(g, ["#ffd23f", "#ff5d8f", "#5cc9ff"][i % 3], i * 114 + 57, 104 + 20 * sin(i * 2 + 1), 13 + 2 * sin(now * 4 + i));
    g.save(), g.translate(X0, 780), g.scale(zoom, zoom), g.translate(-X0, -742);
    // Onion soup.
    rond(g, "#4a2a16", X0, 742, 196, 62), rond(g, "#b8792c", X0, 736, 180, 52), [0, 1, 2, 3, 4, 5].forEach((i) => ((g.strokeStyle = "rgba(255,226,150,.75)"), (g.lineWidth = 5), disc(g, X0 - 120 + i * 48, 736 + 18 * sin(i * 2.3 + now), 15, 7), g.stroke())), [0, 1, 2].forEach((i) => rond(g, "#f0c36a", X0 - 80 + i * 78, 728 + 5 * sin(now * 1.7 + i), 26, 11));
    [0, 1, 2, 3].forEach((i) => { const v = (now * 0.4 + i * 0.25) % 1; rond(g, `rgba(255,255,255,${0.22 * (1 - v)})`, X0 - 90 + i * 60 + 12 * sin(now * 2 + i), 690 - v * 120, 14 + 22 * v); });
    const tendu = 7 * sin(now * 30) * clamp(1 - q * 3);
    g.lineCap = "round", trait(g, "#7a5230", 15, X0 - 640 + d, 640 + tendu, X0 + d, 632 - tendu, X0 + 640 + d, 640 + tendu), trait(g, "#d9b27a", 8, X0 - 640 + d, 638 + tendu, X0 + d, 630 - tendu, X0 + 640 + d, 638 + tendu), pave(g, "#e4383f", X0 + d - 9, 600, 18, 66, 4), (g.fillStyle = "#e4383f"), g.beginPath(), g.moveTo(X0 + d + 9, 604), g.lineTo(X0 + d + 58, 622), g.lineTo(X0 + d + 9, 640), g.fill();
    eq.forEach((e, s) => e.forEach((k, i) => {
      const sens = s ? 1 : -1, large = min(94, 440 / e.length), c = coup.get(k), v = c ? clamp((j.temps - c.de) * 2.2) : 1, tire = sin(v * PI) * (c && c.note > 0 ? 1 : 0.25);
      let x = X0 + d + sens * (176 + large * (i + 0.5)), y = 700 + (i % 2) * 18, a = sens * (0.24 + 0.22 * tire);
      if (fin && s === perdu) { const w = clamp(u * 1.3 - i * 0.16); (x = lerp(x, X0 + (i - (e.length - 1) / 2) * 54, w)), (y = lerp(y, 752, w) - 130 * sin(w * PI)), (a = -sens * w * 1.1); if (w >= 1) return void tete(g, t.id(k), x, 716 + 5 * sin(now * 3 + i), 32, { t: now, joie: -1, rond: false }); }
      g.save(), g.translate(x, y), g.rotate(a), rond(g, "rgba(0,0,0,.25)", 0, 4, 32, 7), (g.lineCap = "round"), trait(g, TEINTES[t.id(k)][1], 14, -8, -46, -sens * 24 - 6, 0), trait(g, TEINTES[t.id(k)][0], 14, 8, -46, -sens * 16 + 8, 0), (g.fillStyle = EQUIPES[s][1]), box(g, -25, -104, 50, 64, 20), g.fill(), trait(g, TEINTES[t.id(k)][0], 12, 0, -82, -sens * 32, -70), tete(g, t.id(k), 0, -132, min(38, large * 0.48), { t: now + k, joie: fin ? (s === perdu ? -1 : 1) : tire > 0.4 ? -0.7 : 0.3, rond: false, oeil: -sens }), g.restore();
      if (c && v < 1) write(g, c.note > 0.8 ? "Hop !" : c.note > 0 ? "Bof" : "Trop tôt", x, y - 210 - 30 * v, { size: 30, color: c.note > 0.8 ? "#ffd23f" : "#fff6e2", shade: "rgba(0,0,0,.6)" });
      if (!fin && j.temps - montre < 5) write(g, t.nom(k), x, y + 30, { size: 22, w: large - 4, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.6)" });
    }));
    g.restore();
    // The beat: a ring that closes; when it is shut, one pulls.
    if (!fin && bat) {
      const v = 1 - clamp(q), hop = clamp(1 - q * 4);
      rond(g, "rgba(20,8,24,.5)", X0, 300, 128), (g.strokeStyle = "#fff6e2"), (g.lineWidth = 9), disc(g, X0, 300, 66 + 116 * (1 - clamp(q))), v < 1 && g.stroke(), rond(g, hop > 0 ? "#ffd23f" : "#ff5d8f", X0, 300, 66 * (1 + 0.24 * hop)), write(g, hop > 0 ? "Hisse !" : "Ho…", X0, 303, { size: hop > 0 ? 42 : 40, color: INK });
    }
    [0, 1].forEach((s) => (pave(g, "rgba(20,8,24,.55)", s ? 1040 : 120, 176, 440, 84, 42), write(g, EQUIPES[s][0], s ? 1260 : 340, 219, { size: 48, w: 400, rows: 1, color: EQUIPES[s][1] })));
    if (fin) claque(g, "Plouf !", X0, 380, u - 0.7, 190, "#ffd23f", -0.07, 1.8);
  }, false);
  montre = j.temps, l.forEach((k) => j.montreA(t.tel(k), { t: "bande", ph: "hisse", camp: camp.get(k)!, dit: EQUIPES[camp.get(k)!][0] }));
  await j.attendre(2.4);
  j.entend = (k, r) => {
    const s = camp.get(k);
    if (s === undefined || r.r !== "bande" || r.a !== "tire" || !bat || fin || (coup.get(k)?.de ?? -9) > j.temps - pas * 0.55) return;
    // As close to a beat as one can be: the one that has just come, or the next.
    const e = min(Math.abs(j.temps - bat), Math.abs(j.temps - bat - pas)), note = e < 0.2 ? 1 : e < 0.36 ? 0.45 : -0.15;
    coup.set(k, { de: j.temps, note }), (force[s] += note / eq[s].length), j.sono.jouer(note > 0.8 ? "corde_grince" : "poc", { vol: 0.35, rate: 0.8 + 0.04 * k });
    j.changeA(t.tel(k), { dit: note > 0.8 ? "Parfait" : note > 0 ? "Presque" : "Trop tôt" } as Partial<Vue>);
  };
  const de = j.temps;
  bat = j.temps;
  while (Math.abs(ou) < 1 && j.temps - de < 38) {
    j.sono.jouer("boum", { vol: 0.3, rate: 1.3 }), j.sono.jouer("hanche", { vol: 0.5 }), j.sono.jouer("poc", { vol: 0.4, apres: pas / 2 });
    const fini = bat + pas;
    while (j.temps < fini) {
      // What was given in this beat is spent during it.
      const d = force[1] - force[0];
      vit = lerp(vit, d * 0.16, 0.12), (ou = clamp(ou + vit * 0.075 * (1 + (j.temps - de) / 14), -1, 1)), (force[0] *= 0.94), (force[1] *= 0.94);
      if (Math.abs(ou) >= 1) break;
      await j.attendre(0.04);
    }
    bat = fini, (pas = max(1.05, pas * 0.965));
  }
  perdu = ou > 0 ? 0 : 1, (fin = j.temps), (j.entend = null), t.mur("Regardez le mur"), j.sono.jouer("plouf", { apres: 0.7 }), j.sono.jouer("vague", { apres: 0.7, vol: 0.5 }), j.sono.jouer("applaudit", { apres: 1, vol: 0.6 });
  eq[perdu].forEach((k) => plus(du, k, 1)), eq[1 - perdu].forEach((k) => t.points(k, 2));
  await j.attendre(1.4), await j.dire(t.une("b_hisse_fin"), "joie", "rit"), await j.attendre(0.7);
  await t.sert(du, "À la soupe");
}

// --- The lamp that lies ---------------------------------------------------------------------------------------------------------
/** Everybody presses; the last one pays, and those who could not wait. */
export async function lampe(t: Table) {
  const { j } = t, COUL = [["Rouge", "#e4383f"], ["Bleu", "#3a86ff"], ["Jaune", "#ffd23f"], ["Rose", "#ff7db0"], ["Vert", "#2fc46b"]] as const, du = new Map<number, number>();
  let c = 0, mot = "Rouge", de = j.temps, vert = 0;
  const ordre: number[] = [], tot = new Set<number>();
  t.pose((g) => {
    const u = j.temps - de, k = 1 + 0.12 * clamp(1 - u * 5), h = COUL[c][1];
    pave(g, INK, CX - 190, 40, 380, 470, 60), pave(g, "#3a2a4a", CX - 176, 54, 352, 442, 50);
    const q = g.createRadialGradient(CX, 226, 20, CX, 226, 330);
    q.addColorStop(0, h), q.addColorStop(1, "rgba(0,0,0,0)"), (g.globalAlpha = 0.45), (g.fillStyle = q), disc(g, CX, 226, 330), g.fill(), (g.globalAlpha = 1), rond(g, h, CX, 226, 130 * k), rond(g, "rgba(255,255,255,.35)", CX - 46, 172, 38, 24, -0.6), write(g, mot, CX, 440, { size: 78, color: "#fff6e2" });
  });
  t.montre({ t: "stop", mot: "Vert" }, t.jeu), void j.dire(t.une("bande_reflexe"), "fier", "montre").catch(() => 0);
  j.entend = (k, r) => {
    if (r.r !== "stop" || ordre.includes(k) || tot.has(k) || !t.jeu.includes(k)) return;
    if (!vert) return tot.add(k), t.dis(k, "Non !", j.tons.vif), (t.joie[k] = -1), (t.saut[k] = j.temps), j.sono.jouer("faux", { vol: 0.5 }), void j.montreA(t.tel(k), { t: "mur", mot: "Pas encore…" });
    ordre.push(k), t.dis(k, String(ordre.length), ordre.length === 1 ? j.tons.or : undefined), (t.saut[k] = j.temps), j.sono.jouer("pop", { rate: 1 + 0.05 * ordre.length }), j.montreA(t.tel(k), { t: "mur", mot: `${ordre.length}` });
  };
  await j.jusqua(() => !j.sono.parole, 7);
  // It changes its mind; what is written has nothing to do with it.
  for (let i = 0, n = 3 + floor(random() * 5); i < n; i++) {
    (c = (c + 1 + floor(random() * 3)) % 4), (mot = pick(["Vert", "Verre", "Vers", "Ver", ...COUL.map((x) => x[0])])), (de = j.temps), j.sono.jouer("cran", { vol: 0.6 });
    await j.attendre(0.55 + random() * 1.1);
  }
  (c = 4), (mot = pick(["Rouge", "Bleu", "Non", "Attendez", "Vert"])), (vert = de = j.temps), j.sono.jouer("bing");
  const reste = () => t.jeu.filter((k) => t.ici(k) && !tot.has(k) && !ordre.includes(k));
  await j.jusqua(() => reste().length <= (tot.size ? 0 : 1), 5);
  j.entend = null;
  const der = reste().length ? reste() : tot.size ? [] : ordre.slice(-1);
  tot.forEach((k) => plus(du, k, 1)), der.forEach((k) => (plus(du, k, 1), t.dis(k, "Der !", j.tons.vif), (t.joie[k] = -0.9)));
  ordre[0] !== undefined && t.points(ordre[0], 1), t.mur("Regardez le mur"), j.sono.jouer("adjuge");
  await j.attendre(1.5);
  await t.sert(du, "Trop tôt, trop tard");
}
export const CORPS_B: Record<string, EpreuveB> = {
  cocotte: { titre: "La cocotte", regle: "Vissez le couvercle, passez-la à quelqu’un. Vite.", min: 3, dit: "b_cocotte", joue: marmite, logo: (g, u) => cocotte(g, 0, 30, 0.86, u, 0.5 + 0.5 * sin(u)) },
  metro: { titre: "Le dernier métro", regle: "Un pied, l’autre pied. Sautez ce qui traîne. Il n’y a pas de place pour tous.", min: 3, dit: "b_metro", joue: metro, logo: (g, u) => (coureur(g, "manchot", -70, 72, 0.96, u * 1.6, { t: u }), coureur(g, "cochon", 70, 72, 0.96, u * 1.6 + 0.4, { t: u, joie: -0.6 })) },
  hisse: { titre: "Ho hisse", regle: "Deux équipes, une corde. Tirez quand le cercle se ferme. Ensemble.", min: 4, dit: "b_hisse", joue: corde, logo: (g, u) => (trait(g, "#7a5230", 16, -190, 6 + 3 * sin(u * 20), 190, 6 - 3 * sin(u * 20)), trait(g, "#d9b27a", 9, -190, 4, 190, 4), pave(g, "#e4383f", -9 + 14 * sin(u * 2), -28, 18, 66, 4), tete(g, "renard", -120, -10, 44, { t: u, joie: -0.5, rond: false }), tete(g, "ours" as Tete, 120, -10, 44, { t: u, joie: -0.5, rond: false })) },
};
