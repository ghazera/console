// All or nothing: seven ways of owing twice as much. Each says what is left to drink: nothing, less, the same, or the double.
import { PLAFOND, unite } from "./mises";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { choisir, CX, enonce, son } from "./outils";
import { miam } from "./pictos";
import { back, box, clamp, cos, disc, floor, lerp, max, min, PI, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { rond, trait } from "./traits";
import { tete } from "./tetes";
import type { Occasion } from "./textes";

interface Epreuve {
  titre: string;
  regle: string;
  dit: Occasion;
  /** What is left to drink. */
  joue: (j: Jeu, n: number, double: number) => Promise<number>;
}
const abs = Math.abs;
/** What is at stake, small, while something else is going on. */
const enjeu = (g: G, j: Jeu, double: number, y: number, x = CX + 440) => {
  g.save(), g.translate(x, y), g.rotate(0.03), (g.fillStyle = "rgba(0,0,0,.45)"), box(g, -110, -44, 220, 88, 44), g.fill();
  write(g, "0", -58, 2, { size: 50, color: j.tons.frais }), write(g, "ou", 0, 0, { size: 24, color: "#fff6e2" }), write(g, String(double), 58, 2, { size: 50, color: j.tons.vif }), g.restore();
};
// --- The needles ---------------------------------------------------------------------------------------
const jauge: Epreuve["joue"] = async (j, _, double) => {
  const A = 1.05, zone = 0.3, arret: (number | null)[] = [null, null], de = j.temps, angle = (i: Qui, T: number) => A * sin((T - de) * (i ? 3.1 : 2.6) + i * 1.3);
  j.tableau((g, u) => {
    enonce(g, j, "Tous les deux dans le vert !", u, 170), enjeu(g, j, double, 300);
    DEUX.forEach((i) => {
      const x = CX + (i ? 235 : -235), y = 560, R = 190, v = arret[i] ?? angle(i, j.temps), bon = abs(v) < zone / 2;
      (g.lineWidth = 46), (g.lineCap = "butt");
      for (const [from, to, c] of [[-A - 0.12, A + 0.12, "rgba(0,0,0,.4)"], [-A, A, "#ff4358"], [-zone, zone, "#ffcc2e"], [-zone / 2, zone / 2, "#22e08f"]] as const) (g.strokeStyle = c), g.beginPath(), g.arc(x, y, R, from - PI / 2, to - PI / 2), g.stroke();
      g.save(), g.translate(x, y), g.rotate(v), (g.fillStyle = "#fff6e2"), g.beginPath(), g.moveTo(-11, 0), g.lineTo(0, -R - 30), g.lineTo(11, 0), g.fill(), g.restore();
      tete(g, j.nom(i), x, y + 6, 62, { t: u, joie: arret[i] === null ? 0 : bon ? 1 : -1 });
    });
  });
  j.sono.jouer("roule", { vol: 0.7 }), j.tous({ t: "stop" });
  j.ecoute = (i, r) => {
    if (r.r !== "stop" || arret[i] !== null) return;
    const bon = abs((arret[i] = angle(i, j.temps))!) < zone / 2;
    j.sono.jouer(bon ? "bon" : "faux", son(i)), j.signe(i, bon ? "oui" : "non"), j.montre(i, { t: "mur", mot: bon ? "Dans le vert !" : "À côté…" });
  };
  await j.jusqua(() => arret.every((x) => x !== null), 9);
  j.ecoute = null;
  // Whoever does not dare has missed.
  return arret.every((x) => x !== null && abs(x) < zone / 2) ? 0 : double;
};
// --- Three cups ----------------------------------------------------------------------------------------
const bonneteau: Epreuve["joue"] = async (j, n, double) => {
  const Y = 640, X = (k: number) => CX + (k - 1) * 290;
  let place = [0, 1, 2], leve = [0, 0, 0], leveA = [0, 0, 0], echange: { a: number; b: number; de: number; d: number; s: number } | null = null, choix: [number, number] = [-1, -1], de = -9;
  const la = floor(random() * 3);
  j.tableau((g, u) => {
    enonce(g, j, choix[0] >= 0 || choix[1] >= 0 ? "Alors ?" : "Où est la crevette ?", u, 160), enjeu(g, j, double, 290);
    g.fillStyle = "rgba(0,0,0,.3)", disc(g, CX, Y + 96, 520, 60), g.fill(), (g.fillStyle = "#1f5a50"), disc(g, CX, Y + 78, 510, 58), g.fill(), (g.fillStyle = "#2a7466"), disc(g, CX, Y + 72, 490, 50), g.fill();
    leve = leve.map((v, k) => lerp(v, leveA[k], 0.16));
    const l = [0, 1, 2].map((c) => {
      const k = place.indexOf(c);
      let x = X(k), z = 0, s = 0;
      if (echange && (k === echange.a || k === echange.b)) { const q = smooth((j.temps - echange.de) / echange.d), o = k === echange.a ? echange.b : echange.a, f = k === echange.a ? 1 : -1; (x = lerp(X(k), X(o), q)), (z = f * echange.s * sin(q * PI)), (s = (X(o) - X(k)) * sin(q * PI) * 0.0006); }
      return { c, x, z, s };
    }).sort((a, b) => a.z - b.z);
    for (const { c, x, z, s } of l) {
      const y = Y + 26 + z * 44, k = 1 + z * 0.1, h = leve[c] * 170;
      g.fillStyle = "rgba(0,0,0,.35)", disc(g, x, y + 48, 104 * k, 22), g.fill();
      if (c === la && leve[c] > 0.05) g.save(), g.translate(x, y + 10 - 8 * abs(sin(u * 6))), miam(g, "crevette", 0, 0, 46, 0.1 * sin(u * 9)), g.restore();
      g.save(), g.translate(x, y + 40 - h), g.rotate(s + leve[c] * 0.16), g.scale(k, k);
      const d = g.createLinearGradient(-100, 0, 100, 0);
      d.addColorStop(0, "#b8233f"), d.addColorStop(0.35, "#ff5d6e"), d.addColorStop(1, "#8f1830");
      g.fillStyle = d, g.beginPath(), g.moveTo(-100, 0), g.lineTo(-70, -196), g.quadraticCurveTo(0, -214, 70, -196), g.lineTo(100, 0), g.quadraticCurveTo(0, 26, -100, 0), g.fill();
      g.fillStyle = "#ffd98a", g.beginPath(), g.moveTo(-96, -26), g.quadraticCurveTo(0, 0, 96, -26), g.lineTo(100, 0), g.quadraticCurveTo(0, 26, -100, 0), g.fill();
      g.fillStyle = "rgba(255,255,255,.28)", box(g, -58, -180, 16, 130, 8), g.fill();
      g.restore();
    }
    DEUX.forEach((i) => choix[i] >= 0 && j.temps > de && tete(g, j.nom(i), X(choix[i]) + (choix[0] === choix[1] ? (i ? 60 : -60) : 0), Y - 236 + 8 * sin(u * 4 + i), 56, { t: u, joie: leveA.some(Boolean) ? (place[choix[i]] === la ? 1 : -1) : 0.3 }));
  });
  j.tous({ t: "mur", mot: "Ne la quittez pas des yeux" });
  await j.attendre(0.5), (leveA[la] = 1), j.sono.jouer("pop");
  await j.attendre(1.5), (leveA[la] = 0);
  await j.attendre(0.6);
  const tours = 8 + floor(random() * 3);
  for (let t = 0; t < tours; t++) {
    const [a, b] = shuffle([0, 1, 2]), d = lerp(0.5, 0.2, t / (tours - 1)) * (random() < 0.12 ? 1.6 : 1);
    echange = { a, b, de: j.temps, d, s: random() < 0.5 ? 1 : -1 }, j.sono.jouer("glisse", { vol: 0.5, rate: 1 + 0.05 * t });
    await j.attendre(d), ([place[a], place[b]] = [place[b], place[a]]), (echange = null);
    // Something that was not there: one looks away, and it is too late.
    if (t === tours - 3 && random() < 0.5) (leveA[place[a]] = 0.12), await j.attendre(0.16), (leveA = [0, 0, 0]);
  }
  choix = await choisir(j, "Sous lequel ?", ["À gauche", "Au milieu", "À droite"], 12), (de = j.temps);
  j.sono.jouer("roule", { vol: 0.6 }), await j.attendre(1.1);
  leveA = [1, 1, 1], j.sono.jouer("revele");
  const bons = choix.filter((c) => c >= 0 && place[c] === la).length;
  await j.attendre(1.2);
  return bons === 2 ? 0 : bons ? n : double;
};
// --- A ladder: each rung is one less, and none is solid ------------------------------------------------------
const echelle: Epreuve["joue"] = async (j, n, double) => {
  const N = max(3, n), use = Array.from({ length: N }, (_, k) => clamp(0.05 + (k * 0.5) / N + (random() - 0.5) * 0.2, 0.03, 0.62)), PASY = min(86, 470 / N), Yk = (k: number) => 770 - k * PASY;
  let k = 0, vu = 0, casse = -1, de = -9, avis: (number | null)[] = [null, null];
  const reste = (q: number) => Math.round(n * (1 - q / N));
  j.tableau((g, u) => {
    enonce(g, j, casse >= 0 ? "Crac !" : k === N ? "Tout en haut !" : `Il reste ${reste(k)}`, u, 150);
    vu = lerp(vu, k, 0.1);
    const x = CX + 40, w = 150, chute = casse >= 0 ? j.temps - de : 0;
    trait(g, "#6b3f1f", 24, x - w, 850, x - w + 34, Yk(N) - 70), trait(g, "#6b3f1f", 24, x + w, 850, x + w - 34, Yk(N) - 70), trait(g, "#a8683a", 12, x - w, 850, x - w + 34, Yk(N) - 70), trait(g, "#a8683a", 12, x + w, 850, x + w - 34, Yk(N) - 70);
    for (let q = 1; q <= N; q++) {
      const y = Yk(q), c = use[q - 1], l = w - 34 * (q / N) - 4, mort = casse === q;
      if (mort) { for (const s of [-1, 1]) g.save(), g.translate(x + s * l, y), g.rotate(s * min(1.3, chute * 5)), trait(g, "#c98a4c", 22, 0, 0, -s * l * 0.84, 0), g.restore(); }
      else {
        trait(g, "#8a5a2c", 26, x - l, y + 3, x + l, y + 3), trait(g, q <= k ? "#e8b06a" : "#c98a4c", 19, x - l, y, x + l, y);
        // One can see it, if one looks.
        if (c > 0.2) { g.strokeStyle = "#3b1f10", (g.lineWidth = 2 + c * 5), g.beginPath(), g.moveTo(x - 30 + q * 7, y - 9), g.lineTo(x - 18 + q * 7, y - 1), g.lineTo(x - 28 + q * 7, y + 3), g.lineTo(x - 14 + q * 7, y + 10), g.stroke(); }
        if (c > 0.42) { g.strokeStyle = "#3b1f10", (g.lineWidth = 4), g.beginPath(), g.moveTo(x + 40, y - 9), g.lineTo(x + 30, y), g.lineTo(x + 44, y + 9), g.stroke(); }
      }
      write(g, String(reste(q)), x + w + 74, y, { size: 44, color: q === k ? j.tons.or : q < k ? "rgba(255,255,255,.35)" : j.tons.texte });
    }
    if (casse >= 0 && chute < 1.2) for (let i = 0; i < 12; i++) rond(g, "#d9a066", x + (i - 6) * 34 * chute * 2, Yk(casse) + 500 * chute * chute + (i % 3) * 30 - 160 * chute, 7);
    DEUX.forEach((i) => { const y = Yk(vu) - 56 + (casse >= 0 ? 1400 * chute * chute : 4 * sin(u * 3 + i)); y < 1000 && tete(g, j.nom(i), x + (i ? 62 : -62), y, 54, { t: u, joie: casse >= 0 ? -1 : 0.3, turn: casse >= 0 ? chute * 5 * (i ? 1 : -1) : 0 } as never), avis[i] !== null && casse < 0 && write(g, avis[i] ? "stop" : "on monte", x + (i ? 84 : -84), y - 74, { size: 30, color: avis[i] ? "#ff85a6" : "#7be0a6" }); });
  });
  while (k < N) {
    avis = [null, null];
    j.tous({ t: "choix", dit: k ? `Il reste ${reste(k)}. On continue ?` : `Marche ${k + 1} sur ${N}`, options: k ? ["On monte", "On s’arrête là"] : ["On monte", "Je tiens l’échelle"] });
    j.ecoute = (i, r) => { if (r.r === "choix" && avis[i] === null) (avis[i] = k && r.i ? 1 : 0), j.change(i, { pris: r.i }), j.sono.jouer("pop", son(i)); };
    await j.jusqua(() => avis.every((a) => a !== null), 14), (j.ecoute = null);
    if (k && avis.some((a) => a !== 0)) return reste(k);
    j.tous({ t: "mur", mot: "On ne respire plus…" });
    const c = use[k];
    j.sono.jouer("grince", { vol: 0.5 + c, rate: 1.1 - c * 0.5 });
    await j.attendre(0.5 + c), k++;
    await j.attendre(0.45);
    if (random() < c) {
      casse = k, (de = j.temps), j.sono.jouer("craque"), j.sono.jouer("boum", { apres: 0.7 }), (j.scene.secousse = 1), DEUX.forEach((i) => j.signe(i, "non"));
      await j.attendre(1.3);
      return double;
    }
    j.sono.jouer("tic", { rate: 1 + k * 0.1 }), DEUX.forEach((i) => j.signe(i, "oui"));
    await j.attendre(0.3);
  }
  return 0;
};
// --- Higher, lower ---------------------------------------------------------------------------------------------
const NOMS = ["", "As", "2", "3", "4", "5", "6", "7", "8", "9", "10", "V", "D", "R"], SIGNES = ["♥", "♠", "♦", "♣"];
const cartes: Epreuve["joue"] = async (j, _, double) => {
  const paquet = shuffle(Array.from({ length: 52 }, (_, i) => i)), l: number[] = [paquet.pop()!], v = (c: number) => (c % 13) + 1, vues = [j.temps];
  let rate = -1, dit = "";
  j.tableau((g, u) => {
    enonce(g, j, "Trois fois de suite", u, 160), enjeu(g, j, double, 290);
    for (let k = 0; k < 4; k++) {
      const c = l[k], x = CX + (k - 1.5) * 232, y = 500 + (k === l.length - 1 ? 6 * sin(u * 3) : 0), q = c === undefined ? 0 : clamp((j.temps - vues[k]) * 3.4), s = abs(cos(q * PI)), face = q > 0.5, red = c !== undefined && floor(c / 13) % 2 === 0;
      g.save(), g.translate(x, y), g.scale(c === undefined ? 1 : max(0.02, s), 1), g.rotate((k - 1.5) * 0.03);
      g.fillStyle = "rgba(0,0,0,.35)", box(g, -96, -140, 204, 296, 20), g.fill(), (g.fillStyle = face ? "#fffaf0" : "#7a1c3a"), box(g, -102, -150, 204, 296, 20), g.fill();
      if (face) { const col = red ? "#e2343f" : "#1d0a22"; write(g, NOMS[v(c)], 0, -34, { size: 124, color: col }), write(g, SIGNES[floor(c / 13)], 0, 76, { size: 88, color: col, family: "serif" }), rate === k && ((g.fillStyle = "rgba(226,52,63,.28)"), box(g, -102, -150, 204, 296, 20), g.fill()); }
      else for (let a = -2; a < 3; a++) trait(g, "rgba(255,217,138,.4)", 4, a * 26 - 36, -136, a * 26 + 36, 132);
      g.restore();
    }
    if (dit) write(g, dit, CX, 748, { size: 64, color: j.tons.or, shade: "rgba(0,0,0,.4)" });
  });
  j.tous({ t: "mur", mot: "Première carte…" }), j.sono.jouer("carte");
  await j.attendre(1.1);
  for (let k = 0; k < 3; k++) {
    const avant = v(l[k]);
    let a = await choisir(j, `Après ${avant === 1 ? "l’as" : NOMS[avant].replace("V", "le valet").replace("D", "la dame").replace("R", "le roi")} ?`, ["Plus haut", "Plus bas"], 14);
    if (a[0] !== a[1] && a.every((x) => x >= 0)) (dit = "Mettez-vous d’accord !"), (a = await choisir(j, "D’accord, cette fois ?", ["Plus haut", "Plus bas"], 9)), (dit = "");
    const haut = (a[0] >= 0 && a[0] === a[1] ? a[0] : a[floor(random() * 2)]) !== 1;
    dit = haut ? "Plus haut…" : "Plus bas…", j.sono.jouer("roule", { vol: 0.5 });
    await j.attendre(0.9);
    // The same again is nobody's fault: another one.
    let c = paquet.pop()!;
    while (v(c) === avant) c = paquet.pop()!;
    l.push(c), vues.push(j.temps), j.sono.jouer("carte"), await j.attendre(0.7);
    const ok = v(c) > avant === haut;
    dit = ok ? ["Un !", "Deux !", "Trois !"][k] : "Raté…", j.sono.jouer(ok ? "bon" : "faux"), DEUX.forEach((i) => j.signe(i, ok ? "oui" : "non"));
    if (!ok) { rate = k + 1, await j.attendre(1); return double; }
    await j.attendre(0.7);
  }
  return 0;
};
// --- A fuse, and two thumbs -----------------------------------------------------------------------------------
const meche: Epreuve["joue"] = async (j, n, double) => {
  const T = 6 + random() * 4.5, tenu = [false, false], lache: (number | null)[] = [null, null];
  let de = -1, boum = -9;
  // It does not burn evenly: that would be too easy.
  const a1 = random() * 6, brule = (t: number) => clamp((t + 0.55 * sin(t * 1.7 + a1) - 0.55 * sin(a1)) / T);
  const P = (q: number): [number, number] => [CX - 420 + 560 * q + 60 * sin(q * 9), 560 + 90 * sin(q * 6.5) - 60 * q];
  j.tableau((g, u) => {
    const t = de < 0 ? 0 : j.temps - de, q = brule(t), saute = j.temps - boum;
    enonce(g, j, de < 0 ? "Un pouce sur le bouton" : saute < 9 ? "Boum !" : "Lâchez au dernier moment", u, 160), enjeu(g, j, double, 290);
    const cx = CX + 250, cy = 520;
    if (saute > 5) {
      for (const [c, w] of [["#2a1a14", 17], ["#d8c49a", 10]] as const) { g.strokeStyle = c, (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(); for (let k = 0; k <= 40; k++) { const z = lerp(q, 1, k / 40); g.lineTo(...P(z)); } g.stroke(); }
      // Where it ends cannot be seen: there is smoke.
      g.save(), g.translate(cx, cy + 40), g.rotate(-0.24);
      for (let k = 0; k < 3; k++) { const y = (k - 1) * 74; g.fillStyle = "#8f1830", box(g, -60, y - 36, 330, 72, 18), g.fill(), (g.fillStyle = "#e2343f"), box(g, -60, y - 36, 330, 58, 18), g.fill(), (g.fillStyle = "rgba(255,255,255,.25)"), box(g, -46, y - 28, 300, 12, 6), g.fill(); }
      g.fillStyle = "#2a1a14", g.fillRect(20, -114, 24, 226), g.fillRect(170, -114, 24, 226), write(g, "DYNAMITE", 107, 2, { size: 44, color: "#fff6e2" }), g.restore();
      const [x, y] = P(q);
      if (de >= 0) { for (let k = 0; k < 14; k++) { const a = random() * TAU, r = 14 + random() * 44; trait(g, k % 2 ? "#fff3b0" : "#ff9f1c", 4, x + 8 * cos(a), y + 8 * sin(a), x + r * cos(a), y + r * sin(a)); } rond(g, "#fff", x, y, 11); }
      for (let k = 0; k < 9; k++) { const w = (u * 0.3 + k / 9) % 1; rond(g, `rgba(210,205,220,${0.55 * (1 - w)})`, cx - 60 + 80 * sin(k * 2.2) - w * 40, cy - 10 - w * 150 + (k % 3) * 34, 46 + 40 * w); }
    } else if (saute < 1.4) for (let k = 0; k < 16; k++) rond(g, `rgba(${k % 2 ? "255,170,60" : "255,240,190"},${1 - saute / 1.4})`, cx + 420 * saute * cos(k * 2.4), cy + 320 * saute * sin(k * 2.4), 130 * (1 - saute / 2));
    DEUX.forEach((i) => { const x = CX + (i ? 160 : -160), y = 760; tenu[i] && rond(g, "rgba(255,227,107,.35)", x, y, 82 + 5 * sin(u * 12)), tete(g, j.nom(i), x, y, 62, { t: u, joie: saute < 9 && tenu[i] ? -1 : 0.4 }), lache[i] !== null && write(g, "Lâché", x, y - 88, { size: 34, color: "#7be0a6" }); });
  });
  j.tous({ t: "touches", dit: "Posez le pouce et gardez-le", l: [["Tenir", "#ff5d6e"]] });
  j.ecoute = (i, r) => {
    if (r.r !== "touche") return;
    (tenu[i] = r.b), r.b ? j.sono.jouer("tic", son(i)) : de >= 0 && boum < 0 && lache[i] === null && ((lache[i] = brule(j.temps - de)), j.sono.jouer("pop", son(i)));
  };
  if (!(await j.jusqua(() => tenu[0] && tenu[1], 14))) return (j.ecoute = null), n;
  de = j.temps, j.sono.jouer("meche");
  while (boum < 0 && !(lache[0] !== null && lache[1] !== null)) {
    await j.attendre(0.05);
    const q = brule(j.temps - de);
    if (random() < 0.12 + q * 0.3) j.sono.jouer("tic", { vol: 0.25 + q * 0.5, rate: 1 + q });
    if (q >= 1) (boum = j.temps), j.sono.jouer("kaboum"), (j.scene.secousse = 1.4), DEUX.forEach((i) => j.signe(i, "non"));
  }
  j.ecoute = null;
  if (boum > 0) return (j.marcel.suie = 1), await j.attendre(1.6), double;
  // Let go too early, it proves nothing.
  const pire = min(lache[0]!, lache[1]!);
  await j.attendre(0.8);
  return pire > 0.72 ? 0 : pire > 0.5 ? Math.ceil(n / 2) : n;
};
// --- One turns, the other listens ----------------------------------------------------------------------------------
const coffre: Epreuve["joue"] = async (j, _, double) => {
  const S = 34, but = [0, 1, 2].map((k) => (k % 2 ? 1 : -1) * (0.18 + 0.7 * random()));
  let k = 0, v = 0, vu = 0, la = 0, der = 0, ouvre = -9;
  const de = j.temps;
  j.tableau((g, u) => {
    const reste = max(0, S - (j.temps - de)), o = ouvre < 0 ? 0 : clamp((j.temps - ouvre) * 1.4);
    enonce(g, j, ouvre > 0 ? "Ouvert !" : "L’un tourne, l’autre écoute", u, 150), enjeu(g, j, double, 270);
    vu = lerp(vu, v, 0.4);
    g.fillStyle = "rgba(0,0,0,.4)", box(g, CX - 290, 236, 600, 560, 34), g.fill(), (g.fillStyle = "#4a5562"), box(g, CX - 300, 226, 600, 560, 34), g.fill(), (g.fillStyle = "#2b323c"), box(g, CX - 268, 258, 536, 496, 22), g.fill();
    if (o > 0) { g.fillStyle = "#ffd98a", g.globalAlpha = o, box(g, CX - 250, 276, 500, 460, 18), g.fill(), (g.globalAlpha = 1); for (let i = 0; i < 5; i++) miam(g, i % 2 ? "or" : "crevette", CX - 160 + i * 80, 620 - (i % 2) * 60, 50, 0.1 * sin(u * 3 + i)); }
    g.save(), g.translate(CX - 268, 0), g.scale(1 - 0.82 * smooth(o), 1), (g.fillStyle = "#66727f"), box(g, 0, 258, 536, 496, 22), g.fill();
    g.fillStyle = "rgba(255,255,255,.12)", box(g, 14, 272, 508, 60, 14), g.fill();
    g.translate(268, 520), (g.fillStyle = "#23282f"), disc(g, 0, 0, 176), g.fill(), (g.fillStyle = "#dfe5ea"), disc(g, 0, 0, 158), g.fill();
    g.save(), g.rotate(vu * 2.35);
    for (let i = 0; i < 40; i++) g.save(), g.rotate((i / 40) * TAU), trait(g, "#2b323c", i % 5 ? 2.5 : 6, 0, -150, 0, i % 5 ? -136 : -124), i % 10 === 0 && write(g, String(i), 0, -100, { size: 30, color: "#2b323c" }), g.restore();
    g.fillStyle = "#8a949e", disc(g, 0, 0, 66), g.fill(), (g.fillStyle = "#4a5562"), box(g, -12, -62, 24, 124, 10), g.fill(), g.restore();
    g.fillStyle = "#ff4358", g.beginPath(), g.moveTo(0, -156), g.lineTo(-15, -190), g.lineTo(15, -190), g.fill();
    for (let i = 0; i < 3; i++) rond(g, i < k ? "#22e08f" : "rgba(0,0,0,.45)", -64 + i * 64, 206, 15);
    g.restore();
    DEUX.forEach((i) => (tete(g, j.nom(i), CX + (i ? 400 : -400), 640, 66, { t: u, joie: 0.4 }), write(g, k % 2 === i ? "tourne" : "écoute", CX + (i ? 400 : -400), 736, { size: 34, color: j.tons.texte })));
    write(g, String(Math.ceil(reste)), CX - 420, 280, { size: 90, color: reste < 8 ? j.tons.vif : j.tons.or });
  });
  const pose = () => { la = 0, (v = 0), j.montre((k % 2) as Qui, { t: "molette", dit: "Tournez. L’autre vous guide.", de: 0 }), j.montre((1 - (k % 2)) as Qui, { t: "mur", mot: "Écoutez : plus ça bat vite, plus c’est près" }); };
  pose();
  j.ecoute = (i, r) => { if (r.r === "molette" && i === k % 2 && Number.isFinite(r.v)) { const w = clamp(r.v, -1, 1); if (floor(w * 14) !== floor(v * 14)) j.sono.jouer("cran", { vol: 0.35 }); v = w; } };
  while (k < 3 && j.temps - de < S) {
    await j.attendre(0.05);
    const d = abs(v - but[k]), pas = lerp(0.13, 1.1, clamp(d / 0.7));
    if (j.temps - der > pas) (der = j.temps), j.signe((1 - (k % 2)) as Qui, "toc");
    la = d < 0.055 ? la + 0.05 : 0;
    if (la > 0.55) (k++, j.sono.jouer("levier"), DEUX.forEach((i) => j.signe(i, "oui")), k < 3 && (await j.attendre(0.5), pose()));
  }
  j.ecoute = null;
  if (k < 3) return j.sono.jouer("alarme"), await j.attendre(1.2), double;
  ouvre = j.temps, j.sono.jouer("jackpot"), j.scene.fete(CX, 420, 60), await j.attendre(1.6);
  return 0;
};
// --- Toast, and the law ----------------------------------------------------------------------------------------------
const tartine: Epreuve["joue"] = async (j, _, double) => {
  const T = 4.6, w0 = (random() < 0.5 ? -1 : 1) * (2.3 + random() * 1.5), a0 = random() * TAU, coups = [3, 3];
  let a = a0, elan = 0, u0 = -1, pose = -9, final = 0, tape = -9;
  const Y = (t: number) => lerp(330, 742, clamp(t / T) ** 1.7);
  let der = j.temps;
  j.tableau((g, u) => {
    const now = j.temps, d = min(0.05, now - der), t = u0 < 0 ? 0 : now - u0;
    der = now;
    if (pose < 0 && u0 >= 0) (a += (w0 + elan) * d), (elan *= Math.exp(-d * 5));
    enonce(g, j, pose > 0 ? (cos(final) > 0 ? "Beurre en l’air !" : "Côté beurre…") : "Tapez : elle tourne", u, 160), enjeu(g, j, double, 290);
    // A floor that has seen worse.
    for (let i = 2; i < 12; i++) g.fillStyle = i % 2 ? "#e8dcc4" : "#b9553f", g.beginPath(), g.moveTo(CX - 520 + i * 90, 760), g.lineTo(CX - 430 + i * 90, 760), g.lineTo(CX - 430 + (i - 5.5) * 24 + i * 90, 850), g.lineTo(CX - 520 + (i - 5.5) * 24 + i * 90, 850), g.fill();
    const y = Y(t), z = pose > 0 ? final : a, s = cos(z), px = CX, q = pose > 0 ? Math.exp(-(now - pose) * 7) : 0;
    rond(g, "rgba(0,0,0,.35)", px, 790, 90 + 60 * clamp(t / T), 16);
    g.save(), g.translate(px, pose > 0 ? 772 : y), g.scale(1, pose > 0 ? 0.42 + 0.58 * q : 1), g.rotate(pose > 0 ? 0.03 : 0.06 * sin(u * 2));
    // Its thickness, then whichever face shows.
    const e = 26 * abs(sin(z)) + 8;
    g.fillStyle = "#9a5a22", box(g, -150, -120 * abs(s) - e / 2, 300, 240 * abs(s) + e, 34), g.fill();
    g.fillStyle = s > 0 ? "#e2a35a" : "#c27f3a", box(g, -142, -112 * abs(s) - e / 2, 284, 224 * abs(s) + 4, 30), g.fill();
    if (s > 0.05) g.fillStyle = "#ffe07a", box(g, -112, -86 * s - e / 2, 224, 172 * s, 26), g.fill(), (g.fillStyle = "#fff2b8"), box(g, -90, -70 * s - e / 2, 90, 26 * s, 10), g.fill(), (g.fillStyle = "#c2263c"), disc(g, 40, 10 * s - e / 2, 46, 34 * s), g.fill();
    g.restore();
    if (now - tape < 0.3) for (let i = 0; i < 8; i++) trait(g, "#fff", 5, px + 190 * cos(i * 0.8), y + 150 * sin(i * 0.8), px + 230 * cos(i * 0.8), y + 185 * sin(i * 0.8));
    if (pose > 0 && cos(final) < 0) for (let i = 0; i < 9; i++) rond(g, "#ffe07a", px + 190 * cos(i * 0.7) * (1 - q), 786 + 56 * sin(i * 0.7) * (1 - q), 13, 7);
    DEUX.forEach((i) => { const x = CX + (i ? 400 : -400); tete(g, j.nom(i), x, 560, 66, { t: u, joie: pose > 0 ? (cos(final) > 0 ? 1 : -1) : 0.3 }); for (let k = 0; k < 3; k++) rond(g, k < coups[i] ? j.tons.or : "rgba(255,255,255,.2)", x - 34 + k * 34, 656, 12); });
  });
  j.tous({ t: "touches", dit: "Trois tapes chacun, pas plus", l: [["Paf !", "#ffd35a"]] });
  await j.attendre(1.1), (u0 = j.temps), j.sono.jouer("grille_pain");
  j.ecoute = (i, r) => { if (r.r === "touche" && r.b && coups[i] && pose < 0) coups[i]--, (elan += Math.sign(w0) * 6.5), (tape = j.temps), j.sono.jouer("claque", { vol: 0.6, ...son(i) }); };
  await j.jusqua(() => j.temps - u0 >= T, T + 1), (j.ecoute = null);
  // On its edge does not exist.
  final = cos(a) >= 0 ? 0 : PI, (pose = j.temps), j.sono.jouer(final ? "splatch" : "poc"), (j.scene.secousse = 0.4);
  DEUX.forEach((i) => j.signe(i, final ? "non" : "oui"));
  await j.attendre(1.5);
  return final ? double : 0;
};
export const EPREUVES: Record<string, Epreuve> = {
  jauge: { titre: "La jauge", regle: "Deux aiguilles, deux pouces", dit: "quitte_jauge", joue: jauge },
  bonneteau: { titre: "Les trois gobelets", regle: "Où est la crevette ?", dit: "quitte_bonneteau", joue: bonneteau },
  echelle: { titre: "L’échelle", regle: "Chaque marche en enlève. Si elle tient.", dit: "quitte_echelle", joue: echelle },
  cartes: { titre: "Plus haut, plus bas", regle: "Trois fois de suite", dit: "quitte_cartes", joue: cartes },
  meche: { titre: "La mèche", regle: "Lâchez au dernier moment", dit: "quitte_meche", joue: meche },
  coffre: { titre: "Le coffre", regle: "L’un tourne, l’autre écoute", dit: "quitte_coffre", joue: coffre },
  tartine: { titre: "La tartine", regle: "Pas du côté du beurre", dit: "quitte_tartine", joue: tartine },
};
/** Offered, taken or not, played. Returns what is left to drink. */
export async function quitte(j: Jeu, n: number, force?: string): Promise<number> {
  const plafond = PLAFOND[j.mode], double = min(plafond, n * 2), noms = Object.keys(EPREUVES), nom = force ?? noms[j.tire("quitte", noms)], e = EPREUVES[nom];
  if (double <= n && !force) return n;
  void j.dire(j.une("quitte"), "fier", "montre").catch(() => 0);
  j.tableau((g, u) => {
    write(g, "Quitte ou double ?", CX - 40, 176, { size: 84, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    for (const s of [-1, 1]) {
      const v = s < 0 ? 0 : double;
      carte(g, CX + s * 210, 400, 330, 250, u - 0.2 - (s > 0 ? 0.15 : 0), s < 0 ? j.tons.frais : j.tons.vif, () => {
        write(g, String(v), 0, -30, { size: 150, color: s < 0 ? j.tons.nuit : "#fff6e2" }), write(g, unite(j.mode, v), 0, 76, { size: 44, color: s < 0 ? j.tons.nuit : "#fff6e2" });
      }, s * 0.03 + 0.02 * sin(u * 3 + s));
    }
    carte(g, CX, 676, 640, 170, u - 0.6, j.tons.carte, () => (write(g, e.titre, 0, -26, { size: 62, w: 590, rows: 1, color: j.tons.or }), write(g, e.regle, 0, 40, { size: 32, w: 590, rows: 1, color: j.tons.texte })), -0.012);
  });
  const [a, b] = force ? [0, 0] : await choisir(j, `Quitte ou double : ${e.titre.toLowerCase()} ?`, ["On tente !", "On assume"], 16, { oui: true });
  j.sono.tais();
  if (a !== 0 || b !== 0) return n;
  j.temoin = () => ({ jeu: "quitte", nom });
  void j.dire(j.une(e.dit), "fier", "montre").catch(() => 0);
  const reste = clamp(await e.joue(j, n, double), 0, double), quoi = reste === 0 ? 1 : reste < n ? 0.5 : reste > n ? -1 : 0;
  j.temoin = null as never;
  const quand = j.temps;
  j.tableau((g) => {
    const u = j.temps - quand, k = back(u * 2.4);
    g.save(), g.translate(CX, 430), g.scale(max(0.01, k), max(0.01, k)), g.rotate(-0.04);
    write(g, quoi > 0.6 ? "Quitte !" : quoi > 0 ? "Un peu moins" : quoi < 0 ? "Double !" : "Match nul", 0, 0, { size: quoi === 1 || quoi < 0 ? 190 : 130, color: quoi < 0 ? j.tons.vif : j.tons.or, shade: "rgba(0,0,0,.45)" });
    if (reste) write(g, `${reste} ${unite(j.mode, reste)}`, 0, 140, { size: 66, color: j.tons.texte });
    g.restore();
  });
  j.joie = quoi > 0 ? [1, 1] : quoi < 0 ? [-0.8, -0.8] : [0, 0];
  if (quoi > 0) j.scene.fete(CX, 300, 70), j.sono.jouer("applaudit", { vol: 0.6 });
  j.sono.jouer(quoi > 0 ? "gagne" : "perdu", { vol: 0.8 });
  await j.attendre(0.7);
  await j.dire(j.une(quoi > 0.6 ? "quitte_oui" : quoi > 0 ? "quitte_moins" : quoi < 0 ? "quitte_non" : "quitte_nul"), quoi < 0 ? "joie" : "choc");
  return reste;
}
