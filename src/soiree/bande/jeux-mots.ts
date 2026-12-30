// Those where everybody answers at the same time: the flock, the finger, the jar, the exam, the cloakroom, the line, the traitor.
import { back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, shuffle, sin, smooth, TEXTE, write, type G } from "../pinceau";
import type { Tete } from "../textes";
import { marcelRond } from "../arsenal";
import { carte } from "../jeu";
import { claque, rayons } from "../joute";
import { VANNES } from "../mots-vannes";
import { pastille } from "../outils";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond, toileDe, trait } from "../traits";
import { COMBIEN, DESIGNE, type DIT_BANDE, INFILTRE, MOUTONS, QUIZ } from "./mots-bande";
import { CX, type Table } from "./table";

export interface EpreuveB {
  titre: string;
  regle: string;
  /** Not with fewer than that. */
  min: number;
  dit: keyof typeof DIT_BANDE;
  logo: (g: G, u: number) => void;
  joue: (t: Table) => Promise<void>;
}
/** How many are pointed at; the most of all, and who has it. */
const compte = <T>(m: Map<number, T>) => { const n = new Map<T, number[]>(); m.forEach((x, k) => n.set(x, [...(n.get(x) ?? []), k])); return n; };
const plus = (m: Map<number, number>, k: number, n: number) => m.set(k, (m.get(k) ?? 0) + n);

// --- The flock ------------------------------------------------------------------------------------------------
let blanc: HTMLCanvasElement | null = null, noir: HTMLCanvasElement | null = null;
const laine = (c: string, o: string, p: string) => toileDe(150, 130, (g) => {
  for (const x of [48, 66, 92, 108]) pave(g, p, x - 5, 86, 10, 34, 4);
  for (const [d, q] of [[o, 5], [c, 0]] as const) for (let i = 0; i < 11; i++) { const a = (i / 11) * 2 * PI; rond(g, d, 76 + 40 * cos(a), 62 + q + 25 * sin(a), 20); }
  rond(g, c, 76, 62, 46, 32), (g.strokeStyle = o), (g.lineWidth = 3), (g.lineCap = "round");
  for (const [x, y] of [[60, 50], [88, 46], [76, 68], [104, 66]]) g.beginPath(), g.arc(x, y, 8, 0.4, 3.4), g.stroke();
});
function mouton(g: G, who: Tete, x: number, y: number, k: number, t: number, n: boolean, joie: number) {
  blanc ??= laine("#fffaf0", "#d9cbb0", "#4a3a34"), (noir ??= laine("#3b3342", "#231c2b", "#17111d"));
  g.save(), g.translate(x, y), g.scale(k, k), g.drawImage(n ? noir : blanc, -76, -52 + 2 * sin(t * 3)), tete(g, who, -44, -26 + 3 * sin(t * 3 + 1), 32, { t, joie, rond: false }), g.restore();
}
function pre(g: G, x: number, y: number, w: number, h: number, mot: string, c: string, t: number, noir_: number) {
  g.save(), box(g, x + 5, y + 10, w, h, 30), (g.fillStyle = "rgba(0,0,0,.4)"), g.fill(), box(g, x, y, w, h, 30), g.clip();
  const f = g.createLinearGradient(0, y, 0, y + h);
  f.addColorStop(0, "#8fd8ff"), f.addColorStop(0.42, "#d6f2ff"), f.addColorStop(0.43, "#7cc84f"), f.addColorStop(1, "#4c9a36"), (g.fillStyle = f), g.fillRect(x, y, w, h);
  rond(g, "#6ab944", x + w * 0.3, y + h * 0.55, w * 0.5, h * 0.14), rond(g, "#8ed45f", x + w * 0.85, y + h * 0.58, w * 0.4, h * 0.13);
  for (let i = 0; i < 14; i++) { const a = x + ((i * 73) % w), b = y + h * 0.6 + ((i * 47) % (h * 0.36)); trait(g, "#3c8429", 3, a, b, a + 3 + 2 * sin(t * 2 + i), b - 12), i % 3 || rond(g, ["#fff", "#ffd23f", "#ff9fc4"][i % 9 === 0 ? 0 : i % 2 ? 1 : 2], a + 12, b - 4, 4); }
  if (noir_ > 0) (g.globalAlpha = noir_ * 0.55), (g.fillStyle = "#1b2140"), g.fillRect(x, y, w, h), (g.globalAlpha = noir_), [0, 1, 2, 3].forEach((i) => rond(g, "#59607e", x + w * (0.3 + 0.13 * i), y + 118 + 8 * (i % 2), 46, 30)), (g.globalAlpha = 1), [...Array(16).keys()].forEach((i) => { const q = (t * 1.6 + i * 0.21) % 1; trait(g, "rgba(170,210,255,.7)", 3, x + w * (0.24 + 0.035 * i), y + 140 + q * (h - 150), x + w * (0.24 + 0.035 * i) - 5, y + 158 + q * (h - 150)); });
  // The fence.
  for (let i = 0; i <= w / 58; i++) pave(g, "#a8713f", x + i * 58 - 4, y + h - 66, 14, 80, 4), pave(g, "#c9905a", x + i * 58 - 4, y + h - 66, 6, 80, 3);
  pave(g, "#b98049", x, y + h - 46, w, 11, 3), pave(g, "#b98049", x, y + h - 20, w, 11, 3), g.restore();
  pave(g, "rgba(0,0,0,.35)", x + 22, y - 18, w - 36, 92, 12), pave(g, c, x + 18, y - 24, w - 36, 92, 12);
  write(g, mot, x + w / 2, y + 23, { size: 40, w: w - 66, rows: 2, color: INK, lead: 1.02 });
}
const PRES = [510, 1038], PW = 488, PY = 58, PH = 476;
async function moutons(t: Table) {
  const { j } = t, du = new Map<number, number>(), tours = 3;
  for (let q = 0; q < tours; q++) {
    const i = j.tire("b_moutons", MOUTONS), [a, b] = MOUTONS[i];
    let cote: Map<number, number> | null = null, de = 0, petit = -1;
    t.sorti.clear(), (t.joie = []);
    t.pose((g) => {
      const now = j.scene.t, u = cote ? j.temps - de : 0;
      [a, b].forEach((m, s) => pre(g, PRES[s], PY, PW, PH, m, s ? "#8fdcff" : "#ffd23f", now, petit === s ? smooth((u - 1.6) * 1.6) : 0));
      pastille(g, "ou", CX + 0, 80, j.tons.vif, "#fff6e2", 36);
      if (!cote) return;
      for (const s of [0, 1]) {
        const l = [...cote].filter(([, x]) => x === s).map(([k]) => k), col = l.length > 6 ? 4 : 3;
        l.forEach((k, n) => {
          const p = t.place(k), v = clamp(u * 1.5 - 0.09 * n), x = PRES[s] + PW * ((((n % col) + 0.6) / col) * 0.94 + 0.02) + (floor(n / col) % 2) * 22, y = PY + 262 + floor(n / col) * 78, m = petit === s && u > 1.6;
          if (v < 1) return void tete(g, t.id(k), lerp(p.x, x, v), lerp(p.y, y, v) - 210 * sin(v * PI), lerp(p.r, 34, v), { t: now, joie: 0.8, rond: false });
          mouton(g, t.id(k), x + 22, y - 10 * Math.abs(sin(now * 3.4 + k)) * (m ? 0 : 1), l.length > 9 ? 0.82 : 0.96, now + k, m, m ? -0.9 : 0.9);
        });
        write(g, String(l.length), PRES[s] + PW - 52, PY + PH - 84, { size: 96 * back(u * 2 - 1.2), color: "#fff6e2", shade: "rgba(0,0,0,.5)" });
      }
      if (petit >= 0) claque(g, "Bêêê !", PRES[petit] + PW / 2, PY + 150, u - 1.7, 92, "#fff6e2", -0.06, 1.8);
    });
    j.sono.jouer("carte");
    void j.dire(`mouton_q.${i}`, "doute", "montre").catch(() => 0);
    const got = await t.choix("Choisissez votre pré", [a, b], 14);
    j.sono.tais();
    const n = [0, 1].map((s) => [...got.values()].filter((x) => x === s).length);
    t.jeu.forEach((k) => got.has(k) ? t.sorti.add(k) : (t.dis(k, "zzz"), plus(du, k, 1)));
    (cote = got), (de = j.temps), t.mur("Regardez le mur"), j.sono.jouer("bond");
    await j.attendre(1.6);
    if (n[0] && n[1] && n[0] !== n[1]) {
      petit = n[0] < n[1] ? 0 : 1, j.sono.jouer("moutons", { vol: 0.8 }), j.sono.jouer("tonnerre", { vol: 0.4 });
      got.forEach((s, k) => (s === petit ? (plus(du, k, n[petit] === 1 ? 2 : 1), n[petit] === 1 && t.convive(k).seul++) : t.points(k, 1)));
      await j.dire(t.une(n[petit] === 1 ? "b_moutons_seul" : "bande_suite"), "joie", "rit");
    } else if (n[0] === n[1]) got.forEach((_, k) => plus(du, k, 1)), await j.dire(t.une("b_moutons_egal"), "fier", "montre");
    else got.forEach((_, k) => t.points(k, 1)), await j.dire(t.une("b_moutons_tous"), "choc");
    await j.attendre(0.5);
  }
  t.sorti.clear();
  await t.sert(du);
}

// --- The finger -----------------------------------------------------------------------------------------------
const doigt = (g: G, x0: number, y0: number, x1: number, y1: number, v: number, c: string) => {
  const mx = (x0 + x1) / 2, my = min(y0, y1) - 60 - Math.abs(x1 - x0) * 0.22, at = (q: number) => [(1 - q) ** 2 * x0 + 2 * q * (1 - q) * mx + q * q * x1, (1 - q) ** 2 * y0 + 2 * q * (1 - q) * my + q * q * y1];
  g.lineCap = "round", (g.strokeStyle = c), (g.lineWidth = 9), g.beginPath(), g.moveTo(x0, y0);
  for (let i = 1; i <= 14; i++) { const [x, y] = at((v * i) / 14); g.lineTo(x, y); }
  g.stroke();
  const [x, y] = at(v), [px, py] = at(max(0, v - 0.05));
  g.save(), g.translate(x, y), g.rotate(Math.atan2(y - py, x - px)), pave(g, "#fff", -16, -12, 26, 24, 9), pave(g, "#fff", 4, -10, 26, 10, 5), pave(g, "rgba(0,0,0,.14)", -12, 3, 16, 3, 1), g.restore();
};
/** What somebody who is wanted looks like. */
function avis(g: G, who: Tete, nom: string, n: number, u: number, t: number, x: number, y: number, haut: string) {
  const k = back(u * 2);
  g.save(), g.translate(x, y - (1 - k) * 200), g.rotate(-0.035 + (1 - k) * 0.4), g.scale(max(0.01, k) * 0.92, max(0.01, k) * 0.92);
  pave(g, "rgba(0,0,0,.4)", -150, -196, 316, 414, 6), pave(g, "#f0dcae", -158, -206, 316, 414, 6);
  for (let i = 0; i < 7; i++) rond(g, "rgba(150,100,40,.14)", -130 + ((i * 83) % 260), -180 + ((i * 131) % 350), 14 + (i % 3) * 12);
  write(g, haut, 0, -166, { size: 40, w: 290, rows: 1, color: "#6b2a1a" }), pave(g, "#d8bd82", -112, -132, 224, 210, 4), g.save(), box(g, -112, -132, 224, 210, 4), g.clip(), rond(g, TEINTES[who][2], 0, 92, 100, 66), tete(g, who, 0, -14, 88, { t, joie: -0.6, rond: false }), g.restore();
  write(g, nom, 0, 114, { size: 50, w: 280, rows: 1, color: "#6b2a1a" }), write(g, `${n} voix`, 0, 166, { size: 38, color: "#b3202f" }), rond(g, "#c0392b", 0, -196, 9), rond(g, "#ff8a7a", -3, -199, 3), g.restore();
}
async function designe(t: Table) {
  const { j } = t, du = new Map<number, number>();
  for (let q = 0; q < 3; q++) {
    const i = j.tire("b_designe", DESIGNE, (x) => j.epice || !x.epice), { dit } = DESIGNE[i];
    let got: Map<number, number> | null = null, de = 0, tetes: number[] = [], fin = 9e9;
    t.joie = [], (t.bulle = []);
    t.pose((g, u) => {
      const now = j.scene.t, v = got ? j.temps - de : 0, bas = j.temps > fin;
      carte(g, CX, bas ? 122 : 262, bas ? 900 : 860, bas ? 132 : 300, u, j.tons.carte, () => write(g, dit, 0, 0, { size: bas ? 44 : 68, w: bas ? 850 : 780, rows: bas ? 2 : 4, color: j.tons.texte }), bas ? 0 : 0.01);
      if (got && !bas) [...got].forEach(([k, c], n) => { const a = t.place(k), b = t.place(c), x = clamp(v * 1.7 - n * 0.1); x > 0 && doigt(g, a.x, a.y - a.r, b.x + 5 * sin(k * 3), b.y - b.r - 14, smooth(x), TEINTES[t.id(k)][2]); });
      if (bas) rayons(g, CX, 398, 300, now, j.tons.or, 0.25), tetes.slice(0, 3).forEach((k, n) => avis(g, t.id(k), t.nom(k), [...got!.values()].filter((x) => x === k).length, j.temps - fin - n * 0.2, now, CX + (n - (min(3, tetes.length) - 1) / 2) * 320, 378, "C’était sûr"));
    });
    j.sono.jouer("carte"), void j.dire(`designe_q.${i}`, "doute", "montre").catch(() => 0);
    const l = await t.vote(dit, 20, { soi: true });
    j.sono.tais(), (got = l), (de = j.temps), t.mur("Regardez le mur");
    if (!l.size) continue;
    l.forEach((_, k) => j.sono.jouer("claque", { vol: 0.2, apres: 0.06 * k, rate: 1 + 0.04 * k }));
    await j.attendre(1.2 + l.size * 0.07);
    const n = compte(l), top = max(...[...n.values()].map((x) => x.length));
    n.forEach((x, k) => (t.dis(k, `×${x.length}`, x.length === top ? j.tons.vif : undefined), (t.convive(k).cible += x.length)));
    await j.attendre(1.3);
    (tetes = [...n].filter(([, x]) => x.length === top).map(([k]) => k)), (fin = j.temps), j.sono.jouer("adjuge");
    tetes.forEach((k) => (plus(du, k, min(3, top)), (t.joie[k] = -0.8), (t.saut[k] = j.temps)));
    await j.dire(t.une([...l].some(([k, c]) => k === c) && random() < 0.7 ? "b_designe_soi" : top >= max(3, l.size * 0.6) ? "b_designe_fort" : "bande_suite"), "joie", "rit");
    await j.attendre(0.5);
  }
  await t.sert(du);
}

// --- The jar ----------------------------------------------------------------------------------------------------
function bocal(g: G, x: number, y: number, t: number, billes: { oui: boolean; de: number }[], now: number) {
  rond(g, "rgba(0,0,0,.35)", x + 6, y + 190, 150, 22), pave(g, "rgba(210,240,255,.16)", x - 140, y - 170, 280, 356, 60);
  g.save(), box(g, x - 132, y - 162, 264, 342, 54), g.clip();
  billes.forEach((b, i) => {
    const u = clamp((now - b.de) * 2.1), n = i % 4, h = floor(i / 4), px = x - 90 + n * 60 + (h % 2) * 14 - 6, py = y + 146 - h * 56, r = 27, yy = lerp(y - 330, py, u < 0.7 ? (u / 0.7) ** 2 : 1 - 0.09 * sin(((u - 0.7) / 0.3) * PI));
    rond(g, b.oui ? "#c98a12" : "#565066", px, yy + 3, r), rond(g, b.oui ? "#ffcf3f" : "#8f88a3", px, yy, r - 2), rond(g, "rgba(255,255,255,.65)", px - 9, yy - 10, 8, 5, -0.5);
  });
  g.restore();
  g.strokeStyle = "rgba(235,250,255,.75)", (g.lineWidth = 6), box(g, x - 140, y - 170, 280, 356, 60), g.stroke(), trait(g, "rgba(255,255,255,.5)", 10, x - 112, y - 90, x - 112, y + 92);
  pave(g, "#b98049", x - 152, y - 196, 304, 34, 10), pave(g, "#d8a468", x - 152, y - 196, 304, 12, 8), rond(g, "rgba(255,255,255,.1)", x, y - 200 + 3 * sin(t), 40, 5);
}
async function combien(t: Table) {
  const { j } = t, du = new Map<number, number>(), rois: number[] = [];
  for (let q = 0; q < 2; q++) {
    const i = j.tire("b_combien", COMBIEN, (x) => j.epice || !x.epice), phrase = `Combien, ici, ont déjà ${COMBIEN[i].dit} ?`, billes: { oui: boolean; de: number }[] = [];
    let fini = 0;
    t.bulle = [], (t.joie = []);
    t.pose((g, u) => {
      const now = j.scene.t;
      write(g, phrase, 1216, 210, { size: 62, w: 620, rows: 4, color: j.tons.texte, shade: "rgba(0,0,0,.4)" }), bocal(g, 726, 332 + (1 - back(u * 2)) * 300, now, billes, j.temps);
      const oui = billes.filter((b) => b.oui && j.temps - b.de > 0.45).length;
      if (billes.length || fini) write(g, String(oui), 1216, 446, { size: 190 * (fini ? 1 + 0.05 * sin(now * 6) : 1), color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    });
    j.sono.jouer("carte"), void j.dire(`combien_q.${i}`, "doute", "montre").catch(() => 0);
    const vrai = await t.choix(`Avez-vous déjà ${COMBIEN[i].dit} ? Personne ne saura.`, ["Oui", "Non"], 16, { oui: true });
    j.sono.tais();
    if (!vrai.size) continue;
    const n = vrai.size, oui = [...vrai.values()].filter((x) => x === 0).length;
    const pari = await t.demande<number>(() => ({ t: "bande", ph: "nombre", dit: "Combien ont dit oui ?", sous: `sur ${n}`, de: 0, a: n, reste: 14 }), (_, r) => (r.r === "bande" && r.a === "nombre" && r.v! >= 0 && r.v! <= n ? floor(r.v!) : undefined), 14, { change: (_, v) => ({ pris: v }) as Partial<import("../vues").Vue> });
    t.mur("Regardez le mur"), pari.forEach((v, k) => t.dis(k, String(v)));
    await j.dire(t.une("b_combien_dit"), "fier", "montre");
    // One by one, and nobody knows whose.
    for (const b of shuffle([...Array(n).keys()].map((x) => x < oui))) billes.push({ oui: b, de: j.temps }), j.sono.jouer(b ? "bing" : "poc", { apres: 0.34, vol: 0.7, rate: b ? 1 + 0.05 * billes.length : 0.8 }), await j.attendre(max(0.3, 0.62 - n * 0.025));
    await j.attendre(0.7), (fini = 1);
    const ecart = (k: number) => Math.abs(pari.get(k)! - oui), l = [...pari.keys()], pire = max(0, ...l.map(ecart));
    l.forEach((k) => (ecart(k) ? (t.joie[k] = ecart(k) === pire ? -0.9 : 0) : (t.dis(k, String(oui), j.tons.frais), (t.joie[k] = 1), (t.saut[k] = j.temps), t.points(k, 2), rois.push(k))));
    t.jeu.forEach((k) => (!pari.has(k) || (pire && ecart(k) === pire)) && (plus(du, k, 1), pari.has(k) && t.dis(k, String(pari.get(k)), j.tons.vif)));
    j.sono.jouer(l.some((k) => !ecart(k)) ? "bon" : "faux");
    await j.dire(t.une(!oui ? "b_combien_zero" : oui === n ? "b_combien_tous" : "bande_suite"), oui ? "joie" : "choc", "rit");
  }
  await t.sert(du);
  if (rois.length) await t.donne(rois[floor(random() * rois.length)], 2);
}

// --- The exam -----------------------------------------------------------------------------------------------------
async function quiz(t: Table) {
  const { j } = t, du = new Map<number, number>(), score = new Map<number, number>(t.jeu.map((k) => [k, 0])), tours = 5;
  for (let q = 0; q < tours; q++) {
    const i = j.tire("b_quiz", QUIZ), [dit, juste, ...faux] = QUIZ[i], l = shuffle([juste, ...faux]), bonne = l.indexOf(juste), vite: number[] = [];
    let got: Map<number, number> | null = null, de = 0;
    t.joie = [];
    t.pose((g, u) => {
      const v = got ? j.temps - de : 0;
      write(g, `${q + 1} / ${tours}`, 1480, 66, { size: 40, color: j.tons.or }), write(g, dit, CX, 150, { size: 64, w: 860, rows: 2, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      l.forEach((c, k) => {
        const x = CX + (k % 2 ? 250 : -250), y = 312 + floor(k / 2) * 150, ok = !!got && k === bonne, la = got ? [...got].filter(([, z]) => z === k).map(([z]) => z) : [];
        g.globalAlpha = got && !ok ? 0.55 : 1;
        carte(g, x, y, 476, 122, u - 0.15 - k * 0.09, ok ? j.tons.frais : ["#7a2a5a", "#2a4a7a", "#7a5a1a", "#2a6a4a"][k], () => write(g, c, 0, la.length ? -16 : 0, { size: 46, w: 430, rows: la.length ? 1 : 2, color: ok ? j.tons.nuit : "#fff6e2" }), ok ? 0.02 * sin(v * 9) : 0), (g.globalAlpha = 1);
        la.forEach((z, m) => { const b = back(v * 3 - m * 0.16), pas = min(52, 430 / la.length); b > 0 && tete(g, t.id(z), x + (m - (la.length - 1) / 2) * pas, y + 32, min(25, pas * 0.52) * b, { t: j.scene.t, joie: ok ? 1 : -0.7 }); });
      });
    });
    j.sono.jouer("carte"), void j.dire(`quiz_q.${i}`, "fier", "montre").catch(() => 0);
    const x = await t.demande<number>(() => ({ t: "choix", dit, options: l, reste: 15 } as never), (k, r) => (r.r === "choix" && l[r.i] ? (r.i === bonne && vite.push(k), r.i) : undefined), 15, { change: (_, n) => ({ pris: n }) });
    (got = x), (de = j.temps), t.mur(juste), j.sono.jouer(vite.length ? "bon" : "faux");
    vite.forEach((k, m) => (score.set(k, score.get(k)! + max(1, 3 - m)), (t.joie[k] = 1), (t.saut[k] = j.temps + 0.08 * m)));
    t.jeu.forEach((k) => !vite.includes(k) && (t.joie[k] = -0.7));
    score.forEach((n, k) => t.dis(k, String(n)));
    if (vite.length) await j.attendre(2.1);
    else await j.dire(t.une("b_quiz_facile"), "doute", "secoue");
  }
  const l = [...score].filter(([k]) => t.ici(k)).sort((a, b) => b[1] - a[1]);
  if (!l.length) return;
  const bas = l[max(0, l.length - max(1, Math.round(l.length / 3)))][1];
  l.forEach(([k, n], i) => (i < 3 && n > bas && t.points(k, 3 - i), n <= bas && (plus(du, k, n ? 1 : 2), (t.joie[k] = -0.9), t.dis(k, String(n), j.tons.vif))));
  await j.attendre(0.8);
  await t.sert(du, "Le fond de la classe");
  if (l[0][1] > bas) await t.donne(l[0][0], 2);
}

// --- The cloakroom ---------------------------------------------------------------------------------------------------
function manteau(g: G, who: Tete, x: number, y: number, k: number, a: number) {
  const [, , c] = TEINTES[who], [p] = TEINTES[who];
  g.save(), g.translate(x, y), g.rotate(a), g.scale(k, k);
  g.fillStyle = "rgba(0,0,0,.3)", g.beginPath(), g.moveTo(-24, 6), g.quadraticCurveTo(6, -14, 34, 6), g.lineTo(66, 172), g.lineTo(-46, 172), g.fill();
  g.fillStyle = c, g.beginPath(), g.moveTo(-28, 0), g.quadraticCurveTo(0, -22, 28, 0), g.lineTo(56, 166), g.lineTo(-56, 166), g.fill();
  g.fillStyle = "rgba(0,0,0,.14)", g.beginPath(), g.moveTo(-28, 0), g.lineTo(-74, 118), g.lineTo(-52, 126), g.lineTo(-22, 60), g.fill(), g.beginPath(), g.moveTo(28, 0), g.lineTo(74, 118), g.lineTo(52, 126), g.lineTo(22, 60), g.fill();
  trait(g, "rgba(0,0,0,.35)", 4, 0, 6, 0, 166), [40, 78, 116].forEach((q) => rond(g, "#fffaf0", 9, q, 5)), (g.fillStyle = p), g.beginPath(), g.moveTo(-28, 0), g.lineTo(0, 34), g.lineTo(28, 0), g.quadraticCurveTo(0, -20, -28, 0), g.fill(), g.restore();
}
async function vestiaire(t: Table) {
  const { j } = t, du = new Map<number, number>();
  for (let q = 0; q < 2; q++) {
    const N = clamp(t.jeu.length + (t.jeu.length > 6 ? 0 : 1), 4, 9);
    let got: Map<number, number> | null = null, de = 0, vus = 99, roi = -1;
    const tombe = new Map<number, number>(), X = (n: number) => 540 + ((n - 0.5) * 1000) / N;
    t.joie = [], (t.bulle = []);
    t.pose((g) => {
      const now = j.scene.t, u = got ? j.temps - de : 0;
      pave(g, "#5a3520", 520, 60, 1040, 476, 16), [...Array(10).keys()].forEach((i) => pave(g, i % 2 ? "#6b4128" : "#734730", 520 + i * 104, 60, 102, 476, 4)), pave(g, "#3c2214", 510, 96, 1060, 34, 8), pave(g, "#8d5c38", 510, 90, 1060, 30, 8);
      for (let n = 1; n <= N; n++) {
        const x = X(n), l = got ? [...got].filter(([, z]) => z === n).map(([k]) => k) : [], c = tombe.get(n), chute = c === undefined ? 0 : j.temps - c, w = min(1, 1.1 * (1000 / N / 128)), bon = roi >= 0 && got!.get(roi) === n;
        if (bon) rayons(g, x, 250, 190, now, "#ffe08a", 0.5);
        const montre = got && n >= vus;
        l.forEach((k, m) => {
          const v = clamp(u * 1.6 - m * 0.12), y = lerp(-160, 158, smooth(v)) + min(236, chute * chute * 900), a = c === undefined ? 0.05 * sin(now * 2 + n + m) + (m - (l.length - 1) / 2) * 0.12 : (m - (l.length - 1) / 2) * 0.5 + (m % 2 ? 0.3 : -0.3) * min(1, chute * 2);
          manteau(g, t.id(k), x + (m - (l.length - 1) / 2) * 16, y, w * (c === undefined ? 1 : 0.92), a);
          if (montre) tete(g, t.id(k), x + (m - (l.length - 1) / 2) * min(44, (1000 / N) * 0.5), c === undefined ? 470 : 208, 25, { t: now, joie: bon ? 1 : c === undefined ? 0.2 : -0.9 });
        });
        g.save(), g.translate(x, 108), g.rotate(chute ? min(1.3, chute * 5) : 0), rond(g, "#d9a441", 0, 8, 11), trait(g, "#d9a441", 9, 0, 10, 0, 40, 16, 46, 20, 34), g.restore(), pastille(g, String(n), x, 72, bon ? j.tons.frais : "#ffe9b0", INK, 36);
      }
      if (got && ![...got.values()].length) write(g, "Personne", CX, 330, { size: 90, color: j.tons.texte });
    });
    j.sono.jouer("cran");
    const l = await t.demande<number>(() => ({ t: "bande", ph: "nombre", dit: "Votre crochet", sous: "Le plus petit, mais seul dessus.", de: 1, a: N, reste: 16 }), (_, r) => (r.r === "bande" && r.a === "nombre" && r.v! >= 1 && r.v! <= N ? floor(r.v!) : undefined), 16, { change: (_, v) => ({ pris: v }) as Partial<import("../vues").Vue> });
    t.jeu.forEach((k) => !l.has(k) && plus(du, k, 1));
    (got = l), (de = j.temps), t.mur("Regardez le mur"), j.sono.jouer("rouleau", { vol: 0.5 });
    await j.attendre(1.7);
    const n = compte(l);
    // From the largest to the smallest: hope goes down with it.
    for (let x = N; x >= 1; x--) {
      vus = x;
      const la = n.get(x);
      if (!la) continue;
      if (la.length > 1) j.sono.jouer("craque", { vol: 0.7 }), await j.attendre(0.3), tombe.set(x, j.temps), j.sono.jouer("boum", { vol: 0.35 }), la.forEach((k) => ((t.joie[k] = -0.9), (t.saut[k] = j.temps), plus(du, k, 1)));
      else j.sono.jouer("clochette", { vol: 0.6 });
      await j.attendre(0.75);
    }
    roi = [...n].filter(([, x]) => x.length === 1).sort((a, b) => a[0] - b[0])[0]?.[1][0] ?? -1;
    if (roi >= 0) t.joie[roi] = 1, (t.saut[roi] = j.temps), t.points(roi, 2), j.sono.jouer("bon"), await j.dire(t.une(tombe.size ? "b_vestiaire_casse" : "bande_suite"), "joie", "rit"), await t.donne(roi, 2);
    else await j.dire(t.une("b_vestiaire_rien"), "choc", "secoue");
  }
  await t.sert(du);
}

// --- The line ----------------------------------------------------------------------------------------------------------
async function replique(t: Table) {
  const { j } = t, genre = random(), i = j.tire("vannes", VANNES, (x) => (genre < 0.5) === (x.k === "mot") && (j.epice || !x.epice) && (j.mode === "nuage" || !x.nuage)), v = VANNES[i], du = new Map<number, number>();
  const dit = v.k === "sms" ? `${v.de} : « ${v.q} »` : v.k === "avis" ? `Une étoile pour ${v.q}` : v.k === "sigle" ? `${v.q} Ça veut dire quoi ?` : v.q, figure = (g: G, k: number, x: number, y: number, r: number, joie: number) => (k < 0 ? marcelRond(g, x, y, r, j.scene.t, joie) : tete(g, t.id(k), x, y, r, { t: j.scene.t, joie }));
  let cartes: { k: number; mot: string; voix: number[] }[] = [], de = 0, fin = 9e9, vues_ = 0;
  t.pose((g, u) => {
    const now = j.scene.t, n = cartes.length, haut = n ? 78 : 230;
    write(g, dit, CX, haut, { size: n ? 50 : 84, w: n ? 980 : 900, rows: n ? 1 : 4, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    if (!n) return void [0, 1, 2].forEach((q) => rond(g, j.tons.texte, CX + (q - 1) * 46, 470 + 12 * sin(u * 6 - q * 0.7), 12));
    const col = n < 4 ? 1 : n < 7 ? 2 : 3, L = Math.ceil(n / col), w = 1040 / col - 16, h = min(150, 440 / L - 12);
    cartes.forEach((c, m) => {
      if (m >= vues_) return;
      const x = CX - 520 + (1040 / col) * ((m % col) + 0.5), y = 122 + (h + 12) * (floor(m / col) + 0.5), top = max(1, ...cartes.map((z) => z.voix.length)), ouvert = j.temps > fin, bon = ouvert && c.voix.length === top;
      carte(g, x, y, w, h, j.temps - de - 0, bon ? "#ffd23f" : "#fffaf0", () => {
        write(g, c.mot, ouvert ? 34 : 0, 0, { size: 42, w: w - (ouvert ? 130 : 44), rows: 3, color: INK });
        if (ouvert) figure(g, c.k, -w / 2 + 44, 0, 34, bon ? 1 : c.voix.length ? 0.4 : -0.8);
      }, ((m * 37) % 7 - 3) * 0.004);
      if (ouvert) c.voix.forEach((z, q) => { const b = back((j.temps - fin) * 3 - q * 0.2); b > 0 && tete(g, t.id(z), x + w / 2 - 22 - q * 32, y + h / 2 - 4, 19 * b, { t: now, joie: 0.9 }); });
    });
  });
  void j.dire(v.voix === undefined ? j.une("vannes_sigle") : `vanne.${v.voix}`, "doute", "montre").catch(() => 0);
  const got = await t.demande<string>(() => ({ t: "ecrit", dit, reste: 75 } as never), (_, r) => (r.r === "ecrit" && r.mot.trim() ? r.mot.replace(/\s+/g, " ").trim().slice(0, 90) : undefined), 75);
  t.jeu.forEach((k) => !got.has(k) && plus(du, k, 1));
  if (!got.size) return t.sert(du);
  // He plays too. Laughing at his costs something.
  cartes = shuffle<[number, string]>([...got, [-1, v.r[floor(random() * v.r.length)].replace(/^« | »$/g, "")]]).map(([k, mot]) => ({ k, mot, voix: [] })), t.mur("Lisez le mur");
  for (let n = 1; n <= cartes.length; n++) (vues_ = n), (de = n === 1 ? j.temps : de), j.sono.jouer("carte", { rate: 0.9 + 0.04 * n }), await j.attendre(1.1 + cartes[n - 1].mot.length * 0.03);
  if (cartes.length > 1) {
    void j.dire(random() < 0.6 ? "vannes_vote.2" : t.une("b_replique_vote"), "fier", "montre").catch(() => 0);
    const pour = (k: number) => cartes.map((_, n) => n).filter((n) => cartes[n].k !== k), votes = await t.demande<number>((k) => ({ t: "choix", dit: "La plus drôle ?", options: pour(k).map((n) => cartes[n].mot), reste: 28 } as never), (k, r) => (r.r === "choix" ? pour(k)[r.i] : undefined), 28, { change: (k, n) => ({ pris: pour(k).indexOf(n) }) });
    votes.forEach((n, k) => cartes[n].voix.push(k));
    t.mur("Qui a écrit quoi ?"), j.sono.jouer("rouleau", { vol: 0.5 }), await j.attendre(1), (fin = j.temps), j.sono.jouer("rires", { vol: 0.7 });
    const top = max(...cartes.map((c) => c.voix.length));
    cartes.forEach((c) => c.k >= 0 && ((t.joie[c.k] = c.voix.length === top && top ? 1 : c.voix.length ? 0.4 : -0.8), t.points(c.k, min(4, c.voix.length)), c.voix.length || plus(du, c.k, 1)));
    await j.attendre(3.4 + cartes.length * 0.35);
    const rois = cartes.filter((c) => top && c.k >= 0 && c.voix.length === top), lui = cartes.find((c) => c.k < 0)!;
    if (lui.voix.length) lui.voix.forEach((k) => (plus(du, k, 1), t.dis(k, "+1", j.tons.vif))), await j.dire(j.une("vannes_marcel"), "joie", "rit");
    await t.sert(du);
    if (rois.length) await t.donne(rois[floor(random() * rois.length)].k, 3);
  } else await t.sert(du);
}

// --- The traitor -------------------------------------------------------------------------------------------------------
async function infiltre(t: Table) {
  const { j } = t, i = j.tire("b_infiltre", INFILTRE), [a, b] = shuffle(INFILTRE[i]), l = shuffle(t.jeu), traitre = l[floor(random() * l.length)], mot = (k: number) => (k === traitre ? b : a), du = new Map<number, number>();
  let parle = -1, passe = 0, fin = 9e9, pris = -1;
  t.pose((g, u) => {
    const now = j.scene.t, v = j.temps - fin;
    if (v < 0) {
      // A lamp over a dark table.
      const q = g.createRadialGradient(CX, 150, 10, CX, 300, 460);
      q.addColorStop(0, "rgba(255,236,170,.75)"), q.addColorStop(1, "rgba(255,236,170,0)"), (g.fillStyle = q), g.beginPath(), g.moveTo(CX - 60, 130), g.lineTo(CX + 60, 130), g.lineTo(CX + 470, 600), g.lineTo(CX - 470, 600), g.fill(), trait(g, "#1d0a22", 6, CX, 0, CX, 80), (g.fillStyle = j.tons.vif), g.beginPath(), g.moveTo(CX - 26, 76), g.lineTo(CX + 26, 76), g.lineTo(CX + 82, 136), g.lineTo(CX - 82, 136), g.fill();
      if (parle >= 0) tete(g, t.id(parle), CX, 306, 104 + 3 * sin(now * 6), { t: now, joie: 0.4, rond: false }), write(g, t.nom(parle), CX, 456, { size: 74, w: 700, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.5)" }), write(g, "Un indice, à voix haute", CX, 522, { size: 34, family: TEXTE, weight: 650, color: j.tons.texte });
      else for (let n = 0; n < 5; n++) g.save(), g.translate(CX + (n - 2) * 150, 330 + 10 * sin(u * 2 + n)), g.rotate((n - 2) * 0.05), pave(g, "rgba(0,0,0,.35)", -52, -74, 112, 156, 10), pave(g, n === 2 ? j.tons.vif : "#fffaf0", -56, -78, 112, 156, 10), write(g, "?", 0, 4, { size: 96, color: n === 2 ? "#fff6e2" : INK }), g.restore();
      return;
    }
    const k = traitre, bon = pris === traitre;
    rayons(g, CX - 230, 300, 320, now, bon ? j.tons.frais : j.tons.vif, 0.3), avis(g, t.id(k), t.nom(k), passe, v, now, CX - 230, 308, bon ? "On vous a vu" : "Bien joué");
    [[a, "Tous les autres", "#fffaf0"], [b, "Le traître", "#ffb3c4"]].forEach(([m, d, c], n) => carte(g, CX + 230, 200 + n * 220, 420, 178, v - 0.5 - n * 0.3, c, () => (write(g, m, 0, 14, { size: 60, w: 380, rows: 2, color: INK }), write(g, d, 0, -62, { size: 26, family: TEXTE, weight: 700, color: "#8a4a5a" })), n ? 0.02 : -0.02));
  });
  await t.demande(() => ({ t: "bande", ph: "mot", mot: "", dit: "" }), () => undefined, 0.01, { compte: false });
  const vu = new Set<number>();
  t.montre((k) => ({ t: "bande", ph: "mot", mot: mot(k), dit: "Rien que pour vous" }), t.jeu);
  j.entend = (k, r) => r.r === "bande" && r.a === "dit" && !vu.has(k) && (vu.add(k), (t.fait[k] = true), j.sono.jouer("pop", { rate: 0.9 + 0.04 * k }));
  j.compte(20), await j.jusqua(() => t.jeu.every((k) => vu.has(k) || !t.ici(k)), 20), j.compte(null), (j.entend = null), (t.fait = []);
  for (let tour = 0; tour < (l.length < 6 ? 2 : 1); tour++) for (const k of l) {
    if (!t.ici(k)) continue;
    let dit = false;
    parle = t.phare = k, j.sono.jouer("clochette", { vol: 0.6 }), j.montreA(t.tel(k), { t: "bande", ph: "mot", mot: mot(k), dit: "Un indice, à voix haute", parle: true });
    j.entend = (x, r) => x === k && r.r === "bande" && r.a === "dit" && (dit = true);
    j.compte(22), await j.jusqua(() => dit || !t.ici(k), 22), j.compte(null), (j.entend = null), j.montreA(t.tel(k), { t: "bande", ph: "mot", mot: mot(k), dit: "Rien que pour vous" }), t.dis(k, "…");
  }
  parle = t.phare = -1, (t.bulle = []);
  void j.dire(t.une("b_infiltre_vote"), "doute", "montre").catch(() => 0);
  const votes = await t.vote("Qui a un autre mot ?", 30), n = compte(votes), top = max(0, ...[...n.values()].map((x) => x.length)), tetes = [...n].filter(([, x]) => x.length === top).map(([k]) => k);
  pris = tetes.length === 1 ? tetes[0] : -1, (passe = n.get(traitre)?.length ?? 0);
  t.mur("Regardez le mur"), n.forEach((x, k) => t.dis(k, `×${x.length}`)), j.sono.jouer("roule"), await j.attendre(1.9);
  fin = j.temps, j.sono.jouer(pris === traitre ? "gagne" : "perdu");
  if (pris === traitre) plus(du, traitre, 3), t.jeu.forEach((k) => k !== traitre && votes.get(k) === traitre && t.points(k, 2)), (t.joie[traitre] = -1);
  else t.points(traitre, 4), (t.joie[traitre] = 1), t.jeu.forEach((k) => k !== traitre && plus(du, k, 1));
  await j.dire(t.une(pris === traitre ? "b_infiltre_oui" : "b_infiltre_non"), pris === traitre ? "choc" : "joie", "rit"), await j.attendre(1.4);
  await t.sert(du);
  if (pris !== traitre) await t.donne(traitre, 2);
}

// --- What each card shows ------------------------------------------------------------------------------------------------
export const MOTS_B: Record<string, EpreuveB> = {
  moutons: { titre: "Les moutons", regle: "L’un ou l’autre ? Le plus petit troupeau paie.", min: 3, dit: "b_moutons", joue: moutons, logo: (g, u) => (mouton(g, "chevre", -60, 6, 1.1, u, false, 1), mouton(g, "renard", 86, 20, 0.86, u + 1, true, -0.8)) },
  designe: { titre: "Tout le monde te voit", regle: "Qui, ici ? Montrez quelqu’un. Le plus désigné paie.", min: 3, dit: "b_designe", joue: designe, logo: (g, u) => (tete(g, "hibou", 0, 0, 62, { t: u, joie: -0.5, rond: false }), [-1, 1].forEach((s) => (g.save(), g.scale(s, 1), doigt(g, -200, 44, -78 + 6 * sin(u * 5), 0, 1, "#ff5d8f"), g.restore()))) },
  combien: { titre: "Le bocal", regle: "Avouez en secret. Puis devinez combien ont dit oui.", min: 3, dit: "b_combien", joue: combien, logo: (g, u) => (g.scale(0.5, 0.5), bocal(g, 0, 6, u, [true, false, true, true, false].map((oui) => ({ oui, de: -9 })), 0)) },
  quiz: { titre: "Culture générale", regle: "Cinq questions. Les derniers de la classe paient.", min: 3, dit: "b_quiz", joue: quiz, logo: (g, u) => (g.rotate(0.03 * sin(u * 2)), (g.fillStyle = INK), g.beginPath(), g.moveTo(-118, -20), g.lineTo(0, -70), g.lineTo(118, -20), g.lineTo(0, 30), g.fill(), pave(g, INK, -62, 0, 124, 56, 10), trait(g, "#ffc94d", 6, 0, -20, 92, 4, 92, 52), rond(g, "#ffc94d", 92, 60, 13, 17)) },
  vestiaire: { titre: "Le vestiaire", regle: "Un crochet chacun. Le plus petit gagne, s’il y est seul.", min: 3, dit: "b_vestiaire", joue: vestiaire, logo: (g, u) => (pave(g, "#8d5c38", -150, -84, 300, 26, 8), manteau(g, "renard", -78, -60, 0.8, 0.06 * sin(u * 2)), manteau(g, "grenouille", 78, -60, 0.8, 0.06 * sin(u * 2 + 2))) },
  replique: { titre: "La réplique", regle: "Une question, une bêtise chacun. On vote. Les bides paient, et Marcel joue aussi.", min: 3, dit: "b_replique", joue: replique, logo: (g, u) => (pave(g, "#fffaf0", -120, -70, 190, 106, 26), pave(g, "#ff9fc4", -30, -14, 170, 84, 24), [0, 1, 2].forEach((i) => rond(g, INK, -65 + i * 40, -18 + 5 * sin(u * 6 - i), 9)), write(g, "Ha !", 56, 28, { size: 46, color: INK })) },
  infiltre: { titre: "L’infiltré", regle: "Tous le même mot, sauf quelqu’un. Un indice chacun, puis on vote.", min: 4, dit: "b_infiltre", joue: infiltre, logo: (g, u) => (tete(g, "raton", 0, 10, 70, { t: u, joie: 0.2, rond: false, oeil: sin(u * 2) }), (g.fillStyle = INK), disc(g, 0, -46, 104, 17), g.fill(), pave(g, INK, -56, -112, 112, 66, 16), pave(g, "#ff5d8f", -56, -66, 112, 13, 2)) },
};
