// « La broyeuse »: an office machine has eaten your faces. Each puts the other back together, strip by strip.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque } from "./joute";
import { marcelRond } from "./arsenal";
import { autre, deNom, maj, nomDe, son, type Manche } from "./outils";
import { abs, back, clamp, floor, lerp, min, PI, random, sin, smooth, TAU, write, type G } from "./pinceau";
import { melee, recolle, TOURS, type Bande } from "./tirages";
import { forme, INK, pave, rond, toileDe, trait } from "./traits";
import { cause, modele, pose, trombine, trombineDe, type PoseT } from "./trombines";

const LARGE = 640, HAUT = 440, X = [60, 900], Y = 392;
export const broyeur: Manche["joue"] = async (j) => {
  await pose(j, TOURS.map((k) => k.p), "Une photo pour le dossier", "#1c2430");
  const pas = battement(j), musee: { c: HTMLCanvasElement; juste: boolean; i: Qui; b: Bande[]; n: number }[] = [];
  let tour = -1, l: Bande[][] = [[], []], pris = [-1, -1], offre = [-1, -1], juste = [-1, -1], images: HTMLCanvasElement[] = [], phase: "mange" | "sort" | "joue" | "fini" | "expo" = "mange", de = j.temps, faim = 0, limite = 0, joue = false, but = -9;
  const k = () => TOURS[Math.max(0, tour)];
  /** The portrait, as it goes in: a head on a colour that is only theirs. */
  const portrait = (q: 0 | 1 | 2, p: PoseT) => toileDe(LARGE, HAUT, (g) => {
    const f = q === 2 ? ["#ffd1dd", "#ffb3c6"] : q ? ["#2f9fd8", "#55bdf0"] : ["#e2436f", "#ff6d92"];
    (g.fillStyle = f[0]), g.fillRect(0, 0, LARGE, HAUT), (g.fillStyle = f[1]);
    for (let a = 0; a < 14; a += 2) g.beginPath(), g.moveTo(LARGE / 2, HAUT / 2), g.arc(LARGE / 2, HAUT / 2, 600, (a * TAU) / 14, ((a + 1) * TAU) / 14), g.fill();
    if (q === 2) return marcelRond(g, LARGE / 2, HAUT / 2 + 20, 190, 1);
    // Wide, so that every strip has something of theirs on it.
    g.save(), g.translate(LARGE / 2, HAUT / 2 + 6), g.scale(1.62, 1), trombine(g, trombineDe(j, q, p), modele(j, q), 0, 0, 204, { t: 1, bouche: p === "peur" ? 0.5 : 0 }), g.restore();
  });
  const place = (i: Qui, s: number, m: number) => ({ x: X[i] + (LARGE * (s + 0.5)) / m, y: Y + HAUT / 2 });
  const bande = (g: G, b: Bande, w: number) => {
    const p = LARGE / k().n;
    g.save(), g.translate(b.x, b.y), g.rotate(b.a), (g.fillStyle = "rgba(0,0,0,.35)"), g.fillRect(-w / 2 + 5, -HAUT / 2 + 8, w - 4, HAUT), (g.fillStyle = "#fffaf0"), g.fillRect(-w / 2 + 1, -HAUT / 2, w - 2, HAUT), images[b.q] && g.drawImage(images[b.q], b.n * p, 0, p, HAUT, -w / 2 + 3, -HAUT / 2 + 4, w - 6, HAUT - 8), g.restore();
  };
  const machine = (g: G, T: number) => {
    const u = j.temps - de, broie = phase === "mange" && u < 2.4 ? 1 : 0, dx = broie * 5 * sin(T * 80), parle = j.sono.parole ? cause(T) : 0, reste = limite - j.temps, faimU = phase === "joue" && reste < 12 ? 1 : 0;
    g.save(), g.translate(800 + dx, 178 + broie * 3 * sin(T * 61));
    // The two portraits go in together: she has never been careful.
    if (phase === "mange" && images.length) DEUX.forEach((i) => { const y = lerp(-330, 40, smooth(u / 2.3)); g.save(), g.beginPath(), g.rect(-400, -400, 800, 306), g.clip(), g.translate((i ? 1 : -1) * 92, y - 130), g.rotate(0.03 * sin(T * 30 + i) * broie), (g.fillStyle = "#fffaf0"), g.fillRect(-86, -62, 172, 124), g.drawImage(images[i], -81, -57, 162, 112), g.restore(); });
    pave(g, INK, -236, -108, 472, 262, 34), pave(g, "#c9c6b8", -226, -98, 452, 242, 26), pave(g, "#e2dfd2", -226, -98, 452, 60, 26), pave(g, INK, -196, -92, 392, 17, 8);
    for (let q = 0; q < 5; q++) trait(g, "rgba(29,10,34,.22)", 5, 128 + q * 17, 92, 128 + q * 17, 128);
    // Two tired eyes, a slot, a sticker that says who she belongs to.
    for (const s of [-1, 1]) { const ex = s * 74, cl = clamp(0.36 + 0.1 * sin(T * 0.8) + (sin(T * 1.3) > 0.985 ? 1 : 0) - 0.34 * faimU); rond(g, INK, ex, -4, 42), rond(g, "#fffdf5", ex, -4, 35), rond(g, INK, ex + 11 * sin(T * 0.7) + (phase === "joue" ? 8 * sin(T * 0.31) : 0), 6, 13), (g.fillStyle = "#b4b1a2"), g.beginPath(), g.arc(ex, -4, 38, PI, TAU), g.lineTo(ex + 38, -4 + 34 * cl), g.lineTo(ex - 38, -4 + 34 * cl), g.fill(), trait(g, INK, 6, ex - 38, -3 + 34 * cl, ex + 38, -3 + 34 * cl), rond(g, "rgba(120,110,150,.4)", ex, 38, 27, 6); }
    const mh = 9 + 30 * parle + 9 * broie * abs(sin(T * 40)); pave(g, INK, -112, 62, 224, 14 + mh, 9); for (let q = 0; q < 11; q++) forme(g, "#8d8a7c", -108 + q * 20, 64, -90 + q * 20, 64, -99 + q * 20, 72 + mh * 0.32);
    rond(g, INK, 192, -52, 11), rond(g, faimU && sin(T * 14) > 0 ? "#ff3d3d" : phase === "joue" ? "#57c98a" : "#ffb02e", 192, -52, 7.5), g.save(), g.translate(-168, 112), g.rotate(-0.1), pave(g, "#ffe36b", -50, -17, 100, 34, 5), write(g, "COMPTA", 0, 1, { size: 21, color: INK, family: "'Archivo Variable', sans-serif", weight: 900 }), g.restore();
    trait(g, INK, 9, 226, 100, 300, 112, 330, 60, 420, 74), g.restore();
  };
  j.tableau((g) => {
    const T = j.scene.t, dt = pas(), u = j.temps - de, f = min(1, dt * 11), q = k();
    // An open-plan office, at night, with the plant nobody waters.
    const c = g.createLinearGradient(0, 0, 0, 900); c.addColorStop(0, "#2c3a4e"), c.addColorStop(1, "#46586c"), (g.fillStyle = c), g.fillRect(0, 0, 1600, 900);
    for (let a = 0; a < 5; a++) pave(g, sin(T * 9 + a * 7) > 0.985 ? "#7d8ba0" : "#dff1ff", 60 + a * 330, -16, 190, 30, 6), (g.fillStyle = "rgba(223,241,255,.05)"), g.beginPath(), g.moveTo(60 + a * 330, 14), g.lineTo(250 + a * 330, 14), g.lineTo(330 + a * 330, 900), g.lineTo(-20 + a * 330, 900), g.fill();
    for (const [x, w] of [[30, 280], [1290, 280]]) { pave(g, "#25303f", x, 96, w, 190, 8); for (let r = 0; r < 3; r++) for (let o = 0; o < 4; o++) pave(g, ["#d8a24a", "#7a9ab8", "#b86a5a", "#8aa86a"][(r * 3 + o * 5 + (x > 500 ? 1 : 0)) % 4], x + 14 + o * 66, 108 + r * 60, 54, 48, 3), pave(g, "#fff6e2", x + 24 + o * 66, 118 + r * 60, 34, 12, 2); }
    (g.fillStyle = "#33424f"), g.fillRect(0, 862, 1600, 38), machine(g, T);
    if (phase === "expo") return expo(g, T, u);
    DEUX.forEach((i) => {
      const ok = juste[i] >= 0, v = ok ? j.temps - juste[i] : 0, m = l[i].length || q.n, w = LARGE / m;
      pave(g, INK, X[i] - 24, Y - 24, LARGE + 48, HAUT + 48, 18), pave(g, ok ? "#ffcf3f" : CAMP[i], X[i] - 17, Y - 17, LARGE + 34, HAUT + 34, 14), pave(g, "#1a2230", X[i], Y, LARGE, HAUT, 4);
      l[i].forEach((b, s) => { const p = place(i, s, m), h = pris[i] === s, o = offre[i] === s, a = (b.v ? PI : 0) + (h || o ? 0.035 * sin(T * 9) : 0); if (phase === "sort" || (phase === "mange" && u > 0)) { const z = u - 0.2 - s * 0.09 - i * 0.05; if (phase === "mange" || z < 0) return; const e = min(1, f * 0.8); (b.x += (p.x - b.x) * e), (b.y += (p.y - b.y) * e), (b.a += (a - b.a) * e); return; } (b.x += (p.x + (o ? (i ? -1 : 1) * 40 : 0) - b.x) * f), (b.y += (p.y - (h ? 46 : 0) - (o ? 84 : 0) - b.y) * f), (b.a += (a - b.a) * f); });
      // What is held goes over the rest.
      if (phase !== "mange") for (const haut of [false, true]) l[i].forEach((b, s) => { if ((pris[i] === s || offre[i] === s) !== haut || (phase === "sort" && u - 0.2 - s * 0.09 - i * 0.05 < 0)) return; bande(g, b, ok ? w + 6 : w), haut && ((g.strokeStyle = offre[i] === s ? "#5cf0a8" : "#ffe36b"), (g.lineWidth = 7), g.save(), g.translate(b.x, b.y), g.rotate(b.a), g.strokeRect(-w / 2, -HAUT / 2, w, HAUT), g.restore()); });
      if (!ok && phase === "joue") for (let s = 0; s < m; s++) rond(g, INK, place(i, s, m).x, 850, 19), rond(g, pris[i] === s ? "#ffe36b" : offre[i] === s ? "#5cf0a8" : "#fffaf0", place(i, s, m).x, 850, 15), write(g, String(s + 1), place(i, s, m).x, 851, { size: 21, color: INK });
      // Whole again: it has things to say about it.
      if (ok) { const z = back(v * 2.2), qui = autre(i); g.save(), g.beginPath(), g.rect(X[i], Y, LARGE, HAUT), g.clip(), g.globalAlpha = clamp(v * 3 - 0.6), images[qui] && ((g.fillStyle = qui ? "#2f9fd8" : "#e2436f"), g.fillRect(X[i], Y, LARGE, HAUT)), trombine(g, trombineDe(j, qui, q.p), j.nom(qui), X[i] + LARGE / 2, Y + HAUT / 2 + 8, 208 * lerp(0.9, 1, z), { t: T, joie: 1, bouche: v < 2.6 ? cause(T, i) : 0.05, penche: 0.05 * sin(T * 3 + i) }), g.restore(), (g.globalAlpha = 1); claque(g, "Recollé !", X[i] + LARGE / 2, Y + HAUT - 44, v - 0.2, 74, "#ffe36b", -0.06, 99); }
      else write(g, `La tête ${deNom(j, autre(i))}`, X[i] + LARGE / 2, 338, { size: 32, color: CAMP[i], shade: "rgba(0,0,0,.7)" });
    });
    if (offre[0] >= 0 !== offre[1] >= 0 && phase === "joue") { const i: Qui = offre[0] >= 0 ? 0 : 1; write(g, "En échange de quoi ?", 800, 600 + 5 * sin(T * 5), { size: 30, w: 150, rows: 4, color: CAMP[i], shade: "rgba(0,0,0,.8)" }); }
    if (but > 0) claque(g, "Miam.", 800, 330, j.temps - but, 90, "#ff8fb0", 0.05, 0.9);
    write(g, `${Math.max(1, tour + 1)} / ${TOURS.length}`, 800, 770, { size: 40, color: "#fff6e2", shade: "rgba(0,0,0,.6)" });
  });
  /** The eight portraits, as she gives them back. */
  const expo = (g: G, T: number, u: number) => musee.forEach((m, n) => {
    const c = floor(n / 2), x = 215 + c * 390, y = m.i ? 730 : 480, z = back((u - n * 0.12) * 2), w = 330, h = 227; if (u < n * 0.12) return;
    g.save(), g.translate(x, y), g.scale(z, z), g.rotate(0.03 * sin(n * 5) + 0.008 * sin(T * 2 + n)), (g.fillStyle = "rgba(0,0,0,.35)"), g.fillRect(-w / 2 - 4, -h / 2 + 4, w + 20, h + 20), (g.fillStyle = "#fffaf0"), g.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20), g.drawImage(m.c, -w / 2, -h / 2, w, h), rond(g, INK, 0, -h / 2 - 6, 9), rond(g, "#ff4f6d", 0, -h / 2 - 8, 6.5);
    if (!m.juste) g.rotate(-0.16), pave(g, INK, -118, -30, 236, 60, 8), pave(g, "#ff4f6d", -113, -25, 226, 50, 6), write(g, "À PEU PRÈS", 0, 2, { size: 32, color: "#fffdf5" });
    g.restore();
  });
  /** What the frame looks like, whatever state it is in. */
  const cliche = (i: Qui) => toileDe(330, 227, (g) => { const m = l[i].length, w = 330 / m, p = LARGE / k().n; (g.fillStyle = "#1a2230"), g.fillRect(0, 0, 330, 227), l[i].forEach((b, s) => { g.save(), g.translate((s + 0.5) * w, 113.5), b.v && g.rotate(PI), images[b.q] && g.drawImage(images[b.q], b.n * p, 0, p, HAUT, -w / 2 + 0.5, -113.5, w - 1, 227), g.restore(); }); });
  const vue = (i: Qui) => juste[i] >= 0 ? { t: "mur" as const, mot: "Recollé", ok: "oui" } : { t: "bandes" as const, m: l[i].length, pris: pris[i], tourne: k().envers > 0, donne: k().mele > 0, offre: offre[i], tend: offre[autre(i)] >= 0, juste: false, autre: maj(nomDe(j, autre(i))) };
  const voit = () => DEUX.forEach((i) => (j.tels[i].vue.t === "bandes" && juste[i] < 0 ? j.change(i, vue(i)) : j.montre(i, vue(i))));
  const juge = () => DEUX.forEach((i) => { if (juste[i] < 0 && recolle(l[i], i, k().n)) (juste[i] = j.temps), (pris[i] = offre[i] = -1), j.sono.jouer("gagne", { vol: 0.7, ...son(i) }), j.scene.eclat(X[i] + LARGE / 2, Y + 200, "#ffe36b", 40), j.signe(i, "oui"), !j.sono.parole && juste[autre(i)] < 0 && void j.dire(j.une("broy_juste")).catch(() => 0); });
  j.seuls = true, (j.ligne = 1400), (j.montreTetes = false);
  j.temoin = () => ({ jeu: "broyeur", tour, phase, joue, juste: juste.map((x) => x >= 0), l: l.map((b) => b.map((x) => [x.q, x.n, x.v])), pris, offre, n: k().n, reste: limite - j.temps });
  j.ecoute = (i, r) => {
    if (r.r !== "bandes" || !joue || juste[i] >= 0) return;
    const s = floor(r.i);
    if (r.a === "touche") {
      if (!(s >= 0 && s < l[i].length)) return;
      if (offre[i] === s) offre[i] = -1;
      else if (pris[i] < 0) (pris[i] = s), j.sono.jouer("carte", { vol: 0.5, ...son(i) });
      else if (pris[i] === s) pris[i] = -1;
      else { const a = pris[i], b = l[i][a]; offre[i] = -1, (l[i][a] = l[i][s]), (l[i][s] = b), (pris[i] = -1), j.sono.jouer("papier", { vol: 0.6, ...son(i) }); }
    } else if (pris[i] < 0) return;
    else if (r.a === "tourne") (l[i][pris[i]].v = !l[i][pris[i]].v), j.sono.jouer("papier", { ...son(i), vol: 0.6, rate: 1.3 });
    else if (r.a === "donne") {
      const b = l[i][pris[i]];
      if (b.q === 2) { l[i].splice(pris[i], 1), (pris[i] = -1), (offre[i] = -1), (but = j.temps), j.sono.jouer("hache", { vol: 0.5 }); }
      else { (offre[i] = pris[i]), (pris[i] = -1), j.sono.jouer("carte", { ...son(i), vol: 0.5, rate: 0.8 }); const o = autre(i); if (offre[o] >= 0) { const x = l[i][offre[i]], y = l[o][offre[o]]; (l[i][offre[i]] = y), (l[o][offre[o]] = x), (offre = [-1, -1]), j.sono.jouer("tranche", { vol: 0.5 }), j.sono.jouer("papier", { vol: 0.7 }); } }
    }
    juge(), voit();
  };
  let bon = 0;
  for (tour = 0; tour < TOURS.length; tour++) {
    const q = k(); (joue = false), (images = [portrait(0, q.p), portrait(1, q.p), portrait(2, q.p)]), (l = melee(q)), (pris = [-1, -1]), (offre = [-1, -1]), (juste = [-1, -1]), (phase = "mange"), (de = j.temps);
    l.forEach((b) => b.forEach((x) => ((x.x = 800), (x.y = 260), (x.a = (random() - 0.5) * 2))));
    j.tous({ t: "mur", mot: "Elle mange" });
    j.sono.jouer("machine", { vol: 0.55 }), j.sono.jouer("dechire", { vol: 0.7, apres: 0.35 }), j.sono.jouer("dechire", { vol: 0.6, apres: 1.2, rate: 0.85 });
    await j.attendre(2.4), (phase = "sort"), (de = j.temps), j.sono.jouer("papier", { vol: 0.8 });
    await Promise.all([j.attendre(1.5), j.dire(j.une(q.dit)).catch(() => 0)]);
    (phase = "joue"), (de = j.temps), (joue = true), (faim = 0), (limite = j.temps + q.t), voit(), j.compte(q.t);
    await j.jusqua(() => { if (!faim && limite - j.temps < 11 && !j.sono.parole) (faim = 1), void j.dire(j.une("broy_faim")).catch(() => 0); return juste[0] >= 0 && juste[1] >= 0; }, q.t);
    joue = false, j.compte(null);
    const ok = juste.map((x) => x >= 0); (bon += Number(ok[0]) + Number(ok[1])), DEUX.forEach((i) => musee.push({ c: cliche(i), juste: ok[i], i, b: l[i], n: q.n }));
    offre = [-1, -1], (pris = [-1, -1]), (phase = "fini");
    if (ok[0] && ok[1]) await j.attendre(2.6);
    else j.sono.jouer("perdu", { vol: 0.6 }), j.tous((i) => ({ t: "mur", mot: ok[i] ? "Recollé" : "À peu près" })), await j.dire(j.une("broy_rate")), await j.attendre(1);
  }
  tour = TOURS.length - 1, (phase = "expo"), (de = j.temps), j.sono.jouer("revele", { vol: 0.6 }), j.tous({ t: "mur", mot: "Vos portraits" }), (j.ecoute = null);
  const ok = bon >= 6; await j.attendre(1.6), j.sono.jouer(ok ? "gagne" : "perdu", { vol: 0.7 }), await j.dire(j.une(ok ? "broy_gagne" : "broy_perdu")), await j.attendre(2.2);
  return { ok, note: bon / 8 };
};

