// About one another: whom one knows, whom one is tied to, and who wrote that.
import { back, clamp, cos, floor, lerp, max, min, PI, random, shuffle, sin, smooth, TEXTE, write, type G } from "../pinceau";
import { menottes } from "../arsenal";
import { carte } from "../jeu";
import { claque, rayons } from "../joute";
import { CONNAIS } from "../mots-duels";
import { pastille } from "../outils";
import { TEINTES, tete } from "../tetes";
import { INK, pave, rond } from "../traits";
import type { Vue } from "../vues";
import type { EpreuveB } from "./jeux-mots";
import { BILLETS, DUOS_B } from "./mots-bande";
import { CX, type Table } from "./table";

const plus = (m: Map<number, number>, k: number, n: number) => m.set(k, (m.get(k) ?? 0) + n);

// --- What one knows of somebody -----------------------------------------------------------------------------------------
const CASES = ["#ff5d8f", "#ffb02e", "#2ec4a6", "#5cc9ff"];
/** Questions made for two lovers are left to them. */
const POUR_TOUS = (x: { dit: string; moi: string }) => !/autre|à deux/i.test(x.dit + x.moi);
async function connu(t: Table) {
  const { j } = t, du = new Map<number, number>(), sujets = shuffle(t.jeu).slice(0, 4);
  for (const k of sujets) {
    if (!t.ici(k)) continue;
    const i = j.tire("connais_q", CONNAIS, (x) => POUR_TOUS(x) && (j.epice || !x.epice)), q = CONNAIS[i];
    let got: Map<number, number> | null = null, vrai = -1, de = 9e9;
    t.joie = [], (t.bulle = []), t.sorti.clear(), t.sorti.add(k);
    t.pose((g, u) => {
      const now = j.scene.t, v = j.temps - de, h = back(u * 2);
      // Under the lamp, whoever has something to hide.
      const f = g.createRadialGradient(CX - 380, 210, 20, CX - 380, 210, 250);
      f.addColorStop(0, "rgba(255,236,170,.5)"), f.addColorStop(1, "rgba(255,236,170,0)"), (g.fillStyle = f), g.fillRect(CX - 640, -40, 520, 520);
      if (v > 0) rayons(g, CX - 380, 210, 210, now, j.tons.or, 0.25);
      tete(g, t.id(k), CX - 380, 196 + (1 - h) * -200, 112 + 2 * sin(now * 3), { t: now, joie: v > 0 ? 1 : t.fait[k] ? 0.6 : 0, rond: false }), pastille(g, t.nom(k), CX - 380, 346, j.tons.vif, "#fff6e2", 40);
      write(g, q.dit, CX + 130, 196, { size: 70, w: 720, rows: 3, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      q.options.forEach((o, n) => {
        const x = CX + (n % 2 ? 266 : -266), y = 456 + (n > 1 ? 118 : 0), bon = v > 0 && n === vrai, terne = v > 0 && n !== vrai, qui = got ? [...got].filter(([, z]) => z === n).map(([z]) => z) : [];
        carte(g, x, y, bon ? 536 : 514, bon ? 112 : 100, u - 0.2 - n * 0.08, bon ? CASES[n] : terne ? "#4a2148" : CASES[n], () => write(g, o, 0, qui.length ? -14 : 0, { size: qui.length ? 38 : 44, w: 480, rows: 1, color: terne ? "rgba(255,246,226,.5)" : n === 1 ? INK : "#fff", family: TEXTE, weight: 700 }), bon ? 0.012 * sin(now * 8) : 0);
        qui.forEach((z, m) => {
          const p = t.place(z), w = clamp((v + 1.9) * 1.7 - m * 0.05), px = x + (m - (qui.length - 1) / 2) * min(44, 460 / qui.length), py = y + 28;
          if (w > 0) tete(g, t.id(z), lerp(p.x, px, smooth(w)), lerp(p.y, py, smooth(w)) - 120 * sin(w * PI), lerp(p.r, 23, smooth(w)), { t: now, joie: v < 0 ? 0.2 : bon ? 1 : -0.8 });
        });
      });
    });
    j.sono.jouer("carte"), void j.dire(`connais_q.${i}`, "doute", "montre").catch(() => 0);
    const l = await t.demande<number>((x) => ({ t: "choix", dit: x === k ? q.moi : `${t.nom(k)}. ${q.dit}`, options: q.options, ...(x === k ? { ruban: "C’est de vous qu’on parle" } : {}) }) as Vue, (_, r) => (r.r === "choix" && q.options[r.i] !== undefined ? r.i : undefined), 20, { change: (_, x) => ({ pris: x }) });
    j.sono.tais();
    // Whoever says nothing about themselves pays for it, and that is all.
    if (!l.has(k)) { plus(du, k, 1), t.mur("Aucun commentaire"), await j.dire(t.une("bande_suite")); continue; }
    (vrai = l.get(k)!), l.delete(k), l.forEach((_, z) => t.sorti.add(z)), (got = l), (de = j.temps + 1.9), t.mur("Regardez le mur");
    l.forEach((_, z) => j.sono.jouer("pop", { vol: 0.3, apres: 0.05 * z, rate: 0.9 + 0.04 * z })), j.sono.jouer("rouleau", { vol: 0.5, apres: 0.5 });
    await j.attendre(1.9);
    const bons = [...l].filter(([, z]) => z === vrai).map(([z]) => z);
    j.sono.jouer(bons.length ? "revele" : "perdu", { vol: 0.7 }), bons.forEach((z) => t.points(z, 2)), t.points(k, bons.length ? 1 : 0);
    t.jeu.forEach((z) => z !== k && !bons.includes(z) && plus(du, z, 1));
    if (!bons.length) plus(du, k, 1);
    await j.dire(t.une(!bons.length ? "b_connu_rien" : bons.length === l.size && l.size > 1 ? "b_connu_tous" : "bande_suite"), bons.length ? "joie" : "doute", bons.length ? "rit" : "montre");
    await j.attendre(0.9);
  }
  t.sorti.clear();
  await t.sert(du);
}

// --- The pair, and the chain ----------------------------------------------------------------------------------------------
/** From one head to another: heavy, and it hangs. */
function chaine(g: G, x0: number, y0: number, x1: number, y1: number, v: number, t: number) {
  const n = max(4, floor(Math.hypot(x1 - x0, y1 - y0) / 24)), creux = min(26, 10 + 0.03 * Math.abs(x1 - x0)) + 4 * sin(t * 2.2), at = (q: number) => [lerp(x0, x1, q), lerp(y0, y1, q) + creux * 4 * q * (1 - q)];
  for (let i = 0; i <= n; i++) {
    if (i / n > v) break;
    const [x, y] = at(i / n), [a, b] = at(min(1, i / n + 0.02));
    g.save(), g.translate(x, y), g.rotate(Math.atan2(b - y, a - x || 0.01)), (g.lineWidth = 6), (g.strokeStyle = i % 2 ? "#8a93ad" : "#d7dcea"), g.beginPath(), g.ellipse(0, 0, 14, i % 2 ? 3 : 8, 0, 0, 7), g.stroke(), g.restore();
  }
}
async function duo(t: Table) {
  const { j } = t, du = new Map<number, number>(), liens: [number, number, number][] = [];
  /** Above the heads: from one collar to the other, and never two at the same height. */
  const fers = (g: G, now: number, v: (d: number) => number) => liens.forEach(([a, b, d], n) => { const p = t.place(a), z = t.place(b), h = 20 + n * 24, k = v(d); if (k <= 0) return; for (const q of [p, z]) (g.strokeStyle = "#d7dcea"), (g.lineWidth = 5), g.beginPath(), g.moveTo(q.x, q.y - q.r + 4), g.lineTo(q.x, q.y - q.r - h), g.stroke(), rond(g, "#ff8fb8", q.x, q.y - q.r - h, 9); chaine(g, p.x, p.y - p.r - h, z.x, z.y - z.r - h, k, now); });
  const cle = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);
  /** Those who are on the same chain, near or far. */
  const attaches = (k: number) => { const l = new Set([k]); for (let n = -1; n !== l.size; ) { n = l.size; for (const [a, b] of liens) if (l.has(a) || l.has(b)) l.add(a), l.add(b); } return [...l]; };
  for (let q = 0; q < 3; q++) {
    const i = j.tire("b_duo", DUOS_B, (x) => j.epice || !x.epice), { dit } = DUOS_B[i];
    let got: [number, [number, number]][] | null = null, de = 0, elus: [number, number] | null = null, fin = 9e9, voix = 0;
    t.joie = [], (t.bulle = []);
    t.pose((g, u) => {
      const now = j.scene.t, v = got ? j.temps - de : 0, bas = j.temps > fin, w = j.temps - fin;
      fers(g, now, (d) => clamp((j.temps - d) * 1.6));
      carte(g, CX, bas ? 106 : 252, 900, bas ? 124 : 290, u, j.tons.carte, () => write(g, dit, 0, 0, { size: bas ? 44 : 66, w: bas ? 850 : 800, rows: bas ? 2 : 4, color: j.tons.texte }));
      // Each vote ties two heads with a ribbon.
      if (got && !bas) got.forEach(([k, [a, b]], n) => {
        const x = clamp(v * 1.6 - n * 0.1), p = t.place(a), z = t.place(b), y = min(p.y, z.y) - p.r - 70 - n * 13;
        if (x <= 0) return;
        g.globalAlpha = 0.9, (g.strokeStyle = TEINTES[t.id(k)][2]), (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.moveTo(p.x, p.y - p.r);
        for (let m = 1; m <= 12; m++) { const s = (m / 12) * smooth(x), c = 4 * s * (1 - s); g.lineTo(lerp(p.x, z.x, s), lerp(p.y - p.r, z.y - z.r, s) - (p.y - p.r - y) * c); }
        g.stroke(), (g.globalAlpha = 1);
      });
      if (!bas || !elus) return;
      rayons(g, CX, 360, 320, now, j.tons.vif, 0.28);
      elus.forEach((k, s) => {
        const x = CX + (s ? 1 : -1) * lerp(420, 170, smooth(w * 2.4)), r = 116;
        tete(g, t.id(k), x, 330 + 6 * sin(now * 7 + s * 2), r, { t: now, joie: s ? -0.3 : 0.5, rond: false }), write(g, t.nom(k), x, 488, { size: 52, w: 320, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      });
      const c = back(w * 2.4 - 1);
      if (c > 0) menottes(g, CX, 400 - (1 - c) * 260, 1.7 * min(1.2, c), now);
      claque(g, "Clic.", CX, 250, w - 0.6, 84, "#fff6e2", -0.05, 1.7);
      if (voix) pastille(g, `${voix} voix`, CX, 552, j.tons.nuit, j.tons.or, 32);
    });
    j.sono.jouer("carte"), void j.dire(`duo_q.${i}`, "doute", "montre").catch(() => 0);
    const l = await t.demande<[number, number]>(() => ({ t: "bande", ph: "vote", dit, gens: t.liste(t.jeu), paire: true, reste: 24 }), (_, r) => { const x = r.r === "bande" && r.a === "donne" && Array.isArray(r.l) ? r.l.slice(0, 2) : []; return x.length === 2 && x[0] !== x[1] && x.every((z) => t.jeu.includes(z)) ? [x[0], x[1]] : undefined; }, 24, { change: () => ({ fini: true }) as Partial<Vue> });
    j.sono.tais(), (got = [...l]), (de = j.temps), t.mur("Regardez le mur");
    if (!l.size) continue;
    got.forEach((_, n) => j.sono.jouer("ressort", { vol: 0.22, apres: 0.06 * n, rate: 1 + 0.05 * n }));
    await j.attendre(1.5 + l.size * 0.09);
    // The same two names first; then whoever is named most.
    const paires = new Map<string, number>(), noms = new Map<number, number>();
    got.forEach(([, [a, b]]) => (paires.set(cle(a, b), (paires.get(cle(a, b)) ?? 0) + 1), plus(noms, a, 1), plus(noms, b, 1)));
    const note = (s: string) => { const [a, b] = s.split(",").map(Number); return paires.get(s)! * 20 + noms.get(a)! + noms.get(b)! + random(); };
    const [a, b] = [...paires.keys()].sort((x, y) => note(y) - note(x))[0].split(",").map(Number);
    (elus = [a, b]), (voix = paires.get(cle(a, b))!), (fin = j.temps), j.sono.jouer("glisse"), j.sono.jouer("verrou", { apres: 0.55 }), t.convive(a).cible++, t.convive(b).cible++;
    liens.push([a, b, j.temps + 1]), (t.joie[a] = t.joie[b] = -0.6);
    const tous = new Set([...attaches(a), ...attaches(b)]);
    t.montre((k) => ({ t: "mur", mot: k === a || k === b ? `Menottes : avec ${t.nom(k === a ? b : a)}` : tous.has(k) ? "Même chaîne, même peine" : "Regardez le mur" }));
    await j.attendre(1.1);
    tous.forEach((k) => (plus(du, k, 1), (t.saut[k] = j.temps))), j.sono.jouer("casse", { vol: 0.25 });
    await j.dire(t.une(tous.size > 2 ? "b_duo_chaine" : "b_duo_clic"), "joie", "rit");
    await j.attendre(0.6);
  }
  t.pose((g) => fers(g, j.scene.t, () => 1));
  await t.sert(du);
}

// --- The little note ------------------------------------------------------------------------------------------------------
/** An envelope: closed, or its flap up and what it holds coming out. */
function enveloppe(g: G, x: number, y: number, s: number, r: number, ouvre: number, c: string) {
  g.save(), g.translate(x, y), g.rotate(r), g.scale(s, s);
  pave(g, "rgba(0,0,0,.3)", -96, -58, 200, 130, 10);
  if (ouvre > 0) (g.fillStyle = "#e6cfa2"), g.beginPath(), g.moveTo(-98, -60), g.lineTo(0, -60 - 78 * ouvre), g.lineTo(98, -60), g.fill(), pave(g, "#fffaf0", -78, -40 - 84 * ouvre, 156, 100, 6);
  pave(g, "#fff1d0", -100, -62, 200, 130, 10);
  (g.fillStyle = "#f3dfb4"), g.beginPath(), g.moveTo(-98, 66), g.lineTo(-10, -4), g.lineTo(10, -4), g.lineTo(98, 66), g.fill();
  if (ouvre <= 0) (g.fillStyle = "#ead2a0"), g.beginPath(), g.moveTo(-98, -60), g.lineTo(0, 18), g.lineTo(98, -60), g.fill(), rond(g, c, 0, 10, 20), rond(g, "rgba(255,255,255,.35)", -5, 5, 7);
  g.restore();
}
async function billet(t: Table) {
  const { j } = t, du = new Map<number, number>(), i = j.tire("b_billet", BILLETS, (x) => j.epice || !x.epice), { dit } = BILLETS[i], tour = shuffle(t.jeu), pour = (k: number) => tour[(tour.indexOf(k) + 1) % tour.length];
  const lettres: { de: number; a: number; mot: string; dit: number }[] = [];
  let phase: "ecrit" | "trie" | "lit" = "ecrit", depuis = 0, lue = 0, su = 9e9;
  t.pose((g, u) => {
    const now = j.scene.t, v = j.temps - depuis;
    if (phase === "ecrit") {
      write(g, dit, CX, 190, { size: 80, w: 940, rows: 3, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      const n = t.jeu.filter((k) => t.fait[k]).length;
      // They pile up as they are written.
      for (let q = 0; q < n; q++) enveloppe(g, CX + ((q * 137) % 420) - 210, 452 - floor(q / 5) * 26, 0.8, ((q * 53) % 40) / 100 - 0.2, 0, TEINTES[t.id(t.jeu.filter((k) => t.fait[k])[q])][2]);
      if (!n) enveloppe(g, CX, 440 + 8 * sin(u * 3), 1, 0.05 * sin(u * 2), 0, "#ff5d8f");
      return;
    }
    if (phase === "trie") {
      write(g, "Vous avez du courrier", CX, 190, { size: 92, w: 1000, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" }), write(g, "Qui vous a écrit ça ?", CX, 290, { size: 50, color: j.tons.texte });
      lettres.forEach((l, n) => { const p = t.place(l.a), w = clamp(v * 1.4 - n * 0.09), h = smooth(w); w > 0 && enveloppe(g, lerp(CX, p.x, h), lerp(400, p.y - p.r - 58, h) - 160 * sin(w * PI), 0.62, 0.4 * sin(w * PI * 2), l.dit === -2 ? clamp(v - 1) : 1, TEINTES[t.id(l.a)][2]); });
      return;
    }
    const l = lettres[lue]; if (!l) return;
    const w = j.temps - su, bon = l.dit === l.de;
    pastille(g, `Pour ${t.nom(l.a)}`, CX - 330, 70, j.tons.vif, "#fff6e2", 38), tete(g, t.id(l.a), CX - 330, 186, 62, { t: now, joie: w > 0 ? (bon ? 1 : -0.6) : 0.3, rond: false });
    carte(g, CX + 90, 250, 720, 330, v, "#fffaf0", () => { write(g, dit, 0, -112, { size: 34, w: 660, rows: 1, color: "#a07a52", family: TEXTE, weight: 700 }), write(g, l.mot, 0, 26, { size: 66, w: 660, rows: 3, color: "#b3243f" }); }, 0.02);
    if (l.dit >= 0) { const d = back(v * 2.4 - 1.6); d > 0 && (write(g, "accuse", CX - 196, 512, { size: 34, color: j.tons.texte, align: "center" }), tete(g, t.id(l.dit), CX - 60, 508, 48 * d, { t: now, joie: -0.4 })); }
    else write(g, "n’accuse personne", CX - 130, 512, { size: 34, color: j.tons.texte });
    if (w > 0) rayons(g, CX + 260, 500, 150, now, bon ? j.tons.vif : j.tons.frais, 0.35), tete(g, t.id(l.de), CX + 260, 498, 84 * back(w * 2.6), { t: now, joie: bon ? -0.7 : 1, rond: false }), write(g, bon ? "Démasqué !" : `C’était ${t.nom(l.de)}`, CX + 260, 612, { size: 42, w: 420, rows: 1, color: bon ? j.tons.or : j.tons.frais, shade: "rgba(0,0,0,.5)" });
  });
  void j.dire(`billet.${i}`, "tendre", "montre").catch(() => 0);
  const ecrits = await t.demande<string>((k) => ({ t: "ecrit", dit, ruban: `Pour ${t.nom(pour(k))}`, reste: 70 }) as Vue, (_, r) => (r.r === "ecrit" && r.mot.trim() ? r.mot.replace(/\s+/g, " ").trim().slice(0, 90) : undefined), 70);
  j.sono.tais(), t.jeu.forEach((k) => !ecrits.has(k) && plus(du, k, 1)), ecrits.forEach((mot, k) => lettres.push({ de: k, a: pour(k), mot, dit: -2 }));
  if (!lettres.length) return t.sert(du);
  (phase = "trie"), (depuis = j.temps), t.mur("Le courrier arrive…"), lettres.forEach((_, n) => j.sono.jouer("papier", { vol: 0.35, apres: 0.09 * n, rate: 0.9 + 0.04 * n }));
  void j.dire(t.une("b_billet_voir"), "fier", "montre").catch(() => 0), await j.attendre(1.2);
  // Everybody opens theirs, at the same time: one name among a few.
  const choix = new Map(lettres.map((l) => [l.a, shuffle([l.de, ...shuffle(t.jeu.filter((k) => k !== l.de && k !== l.a)).slice(0, 3)])])), recus = lettres.map((l) => l.a);
  t.montre({ t: "mur", mot: "Pas de lettre pour vous" }, t.jeu.filter((k) => !recus.includes(k)));
  const dits = await t.demande<number>((k) => ({ t: "choix", dit: `« ${lettres.find((l) => l.a === k)!.mot} »`, options: choix.get(k)!.map(t.nom), tetes: choix.get(k)!.map(t.id), ruban: "Qui vous a écrit ça ?" }) as Vue, (k, r) => (r.r === "choix" ? choix.get(k)?.[r.i] : undefined), 22, { qui: recus, change: (k, x) => ({ pris: choix.get(k)!.indexOf(x) }) as Partial<Vue> });
  lettres.forEach((l) => (l.dit = dits.get(l.a) ?? -1)), t.mur("Regardez le mur"), (phase = "lit");
  for (lue = 0; lue < lettres.length; lue++) {
    const l = lettres[lue], bon = l.dit === l.de;
    (depuis = j.temps), (su = 9e9), (t.phare = l.a), j.sono.jouer("papier", { vol: 0.6, rate: 0.92 + 0.04 * lue });
    await j.attendre(1.7 + min(1.6, l.mot.length * 0.03));
    (su = j.temps), j.sono.jouer(bon ? "adjuge" : "ricane", { vol: 0.6 }), t.points(bon ? l.a : l.de, 2), plus(du, bon ? l.de : l.a, 1), (t.joie[l.a] = bon ? 1 : -0.6), (t.joie[l.de] = bon ? -0.7 : 1);
    if (lue === 1 || lue === lettres.length - 1) void j.dire(t.une(bon ? "b_billet_su" : "bande_suite"), "joie", "rit").catch(() => 0);
    await j.attendre(1.7);
  }
  t.phare = -1;
  await t.sert(du);
}

export const NOUS_B: Record<string, EpreuveB> = {
  connu: { titre: "On vous connaît", regle: "Quelqu’un répond en secret. Les autres devinent. Qui se trompe paie.", min: 3, dit: "b_connu", joue: connu, logo: (g, u) => (tete(g, "panda", 0, 8, 66, { t: u, joie: 0.1, rond: false, oeil: sin(u * 2) }), write(g, "?", -112, 0, { size: 96, color: "#ffd23f" }), write(g, "?", 112, 0, { size: 96, color: "#8fdcff" })) },
  duo: { titre: "La paire", regle: "Montrez deux personnes. Le duo élu est menotté, et paie ensemble.", min: 4, dit: "b_duo", joue: duo, logo: (g, u) => (tete(g, "renard", -104, -6, 56, { t: u, joie: 0.4, rond: false }), tete(g, "chevre", 104, -6, 56, { t: u, joie: -0.5, rond: false }), menottes(g, 0, 26, 1.05, u)) },
  billet: { titre: "Le petit mot", regle: "Écrivez à quelqu’un, sans signer. Démasqué, on paie.", min: 3, dit: "b_billet", joue: billet, logo: (g, u) => enveloppe(g, 0, 6 + 5 * sin(u * 2.4), 1, 0.06 * cos(u * 2), 0, "#ff5d8f") },
};
