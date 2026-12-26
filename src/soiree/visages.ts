// The rounds that look at you: your eyes, your mouth, your hands, your poker face.
import { back, box, clamp, cos, disc, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { demande, REFUS, Visages } from "./demande";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { affiche, NUMEROS, numero, type Dire, type Numero } from "./numeros";
import { oeilGeant } from "./oeil-geant";
import { autre, CX, enonce, son, vies } from "./outils";
import { gant, NOMS_SIGNES, SIGNES, vaut, type Signe, type Vu } from "./signes";
import { tete, TEINTES } from "./tetes";

/** What happens between two pictures. */
const horloge = (j: Jeu) => {
  let avant = j.temps;
  return () => {
    const dt = clamp(j.temps - avant, 0, 0.1);
    avant = j.temps;
    return dt;
  };
};
/** The show stops looking for faces that have left the picture. */
const perdu = (g: G, j: Jeu, x: number, y: number) => {
  g.globalAlpha = 0.6 + 0.4 * sin(j.temps * 9);
  write(g, "Je ne vous vois plus", x, y, { size: 28, w: 260, color: j.tons.vif });
  g.globalAlpha = 1;
};
// --- An eye on Marcel ----------------------------------------------------------------------------
export async function regard(j: Jeu) {
  if (!(await demande(j, { t: "oeil", quoi: "visage", dit: "Gardez un œil sur Marcel" }))) return REFUS;
  const D = 54, DE = 250, A = 1050, v = new Visages(j), tic = horloge(j), { marcel, scene } = j, fatigue = [0, 0], brule = [-9, -9], oignon: { i: Qui; de: number }[] = [], repos = [false, false];
  let loin = 0, joue = false, avance = false, fini = false, vole = 0, pas = 0, bouge = 0;
  const table = (g: G) => {
    const x = 1275, y = 690;
    g.fillStyle = "rgba(0,0,0,.3)";
    disc(g, x, 838, 130, 14);
    g.fill();
    g.fillStyle = "#7a4a22";
    for (const d of [-1, 1]) box(g, x + d * 88 - 9, y, 18, 146, 6), g.fill();
    g.fillStyle = "#c98646";
    box(g, x - 132, y - 14, 264, 30, 12);
    g.fill();
    g.fillStyle = "#ff5d8f";
    g.beginPath();
    g.moveTo(x - 78, y - 70);
    g.lineTo(x + 78, y - 70);
    g.quadraticCurveTo(x + 64, y - 12, x, y - 12);
    g.quadraticCurveTo(x - 64, y - 12, x - 78, y - 70);
    g.fill();
    if (vole) return;
    for (let i = 0; i < 17; i++) {
      const a = x - 62 + (i % 6) * 25 + (i > 11 ? 14 : i > 5 ? 8 : 0), b = y - 74 - Math.floor(i / 6) * 15;
      g.fillStyle = i % 2 ? "#e2a95c" : "#d09448";
      disc(g, a, b, 15, 9, i * 0.8);
      g.fill();
    }
  };
  j.tableau((g, u) => {
    const dt = tic(), T = j.temps;
    v.pas(dt);
    const shut = DEUX.map((i) => v.ferme(i)), burn = DEUX.map((i) => T < brule[i]);
    if (joue && !fini) {
      const progres = 1 - j.reste / D;
      for (const i of DEUX) {
        for (const o of oignon) if (o.i === i && T - o.de > 0.9 && T - o.de < 2.3) fatigue[i] += dt * 0.32;
        if (shut[i] || burn[i]) fatigue[i] = max(0, fatigue[i] - dt / 2.2);
        else if (v.vu(i)) fatigue[i] += dt / lerp(10, 6, progres);
        if (fatigue[i] >= 1 && !burn[i]) {
          // They close by themselves.
          brule[i] = T + 1.5;
          j.signe(i, "non");
          j.sono.jouer("faux", { vol: 0.6, ...son(i) });
        }
        if (fatigue[i] <= 0 && !repos[i]) (repos[i] = true), j.sono.jouer("bon", { vol: 0.5, ...son(i) });
        if (fatigue[i] > 0.3) repos[i] = false;
      }
      const blind = DEUX.every((i) => shut[i] || burn[i]);
      if (blind) {
        bouge += dt;
        // A blink is only a step; a nap is a stroll.
        loin = min(1, loin + (dt / lerp(7.6, 5.4, progres)) * smooth(bouge * 4));
        if ((pas += dt) > 0.24) (pas = 0), j.sono.jouer("tape", { vol: 0.5, rate: 1.5 + random() * 0.3, pan: lerp(-0.4, 0.3, loin) });
      } else if (avance && bouge > 0.45 && !j.sono.parole && random() < 0.6) void j.dire(j.une("bouge")).catch(() => 0);
      if (!blind) bouge = 0;
      avance = blind;
      marcel.fige = !blind;
      marcel.tempo = blind ? 3.4 : 0;
      marcel.humeur = blind ? "joie" : "fier";
      if (blind) scene.pose(lerp(DE, A, loin), 826, 0.64);
      if (loin >= 1) fini = true;
    }
    if (!joue) enonce(g, j, "Regardez-moi bien…", u, 560, 70);
    table(g);
    DEUX.forEach((i) => {
      const x = CX + (i ? 270 : -270), [skin] = TEINTES[j.nom(i)], f = fatigue[i], shake = f > 0.75 && !shut[i] ? 5 * sin(u * 50) : 0, down = burn[i] || shut[i] ? 1 : clamp(v.c[i] * 1.2 - 0.1, 0, 0.7);
      for (const d of [-1, 1]) oeilGeant(g, x + d * 92 + shake, 232, 84, { ferme: down, rouge: f, vers: { x: scene.place.x + 60 - x, y: 300 }, color: skin, t: u });
      g.fillStyle = "rgba(0,0,0,.4)";
      box(g, x - 150, 346, 300, 22, 11);
      g.fill();
      g.fillStyle = f > 0.75 ? j.tons.vif : f > 0.45 ? j.tons.or : j.tons.frais;
      box(g, x - 146, 350, max(14, 292 * f), 14, 7);
      g.fill();
      tete(g, j.nom(i), x - 186, 357, 32, { t: j.scene.t, joie: 0.5 - f });
      if (burn[i]) write(g, "Ça pique !", x, 232, { size: 64, color: j.tons.vif, shade: "rgba(0,0,0,.6)" });
      else if (!v.vu(i)) perdu(g, j, x, 400);
    });
    // Whoever cries first.
    for (const o of oignon) {
      const w = T - o.de, x = CX + (o.i ? 270 : -270);
      if (w > 2.6) continue;
      const k = smooth(w * 1.2);
      g.save();
      g.translate(lerp(scene.place.x, x, k), lerp(300, 250, k) - sin(k * PI) * 120);
      g.rotate(w * 5);
      g.globalAlpha = clamp((2.6 - w) * 3);
      for (const [r, c] of [[56, "#d9a066"], [44, "#f1cf9a"], [30, "#fff0d2"], [15, "#e8c48c"]] as const) (g.fillStyle = c), disc(g, 0, 6, r, r * 0.92), g.fill();
      g.fillStyle = "#6fae4c";
      box(g, -6, -76, 12, 36, 5);
      g.fill();
      g.restore();
      g.globalAlpha = 1;
      if (w > 0.9) write(g, "Un oignon !", x, 128, { size: 52, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    }
    if (joue && !fini) write(g, avance ? "Ouvrez les yeux !" : "", CX, 470, { size: 84, color: j.tons.vif, shade: "rgba(0,0,0,.5)" });
    if (vole) for (let i = 0; i < 9; i++) (g.fillStyle = "#e2a95c"), disc(g, scene.place.x + 180 + cos(i * 2.1 + u * 7) * 60, 330 + sin(i * 2.1 + u * 7) * 40, 13, 8, i), g.fill();
  });
  j.ecoute = (i, r) => v.lit(i, r);
  scene.place = { x: DE, y: 826, k: 0.64 };
  j.seuls = true;
  j.temoin = () => ({ fatigue, loin });
  await j.attendre(2.6);
  v.apprend = false;
  joue = true;
  j.compte(D);
  j.sono.jouer("gong", { vol: 0.5 });
  const quand = [D * 0.3, D * 0.55, D * 0.8];
  while (!fini && j.reste > 0) {
    await j.jusqua(() => fini || j.reste <= 0 || D - j.reste > (quand[0] ?? 1e9), 0.5);
    if (quand.length && D - j.reste > quand[0]) {
      quand.shift();
      // For the one who looks the least tired: it would be too sad otherwise.
      oignon.push({ i: (fatigue[0] < fatigue[1] ? 0 : 1) as Qui, de: j.temps });
      j.sono.jouer("glisse");
    }
  }
  const ok = loin < 1;
  fini = true;
  j.ecoute = null;
  j.compte(null);
  marcel.fige = false;
  marcel.tempo = 0;
  j.tous({ t: "mur", mot: ok ? "Vous pouvez cligner" : "Trop tard…" });
  if (ok) await j.dire(j.une("garde"), "doute");
  else {
    vole = j.temps;
    j.sono.jouer("croque");
    j.sono.jouer("croque", { apres: 0.5 });
    await j.dire("vole.0", "joie", "rit");
  }
  scene.place = { x: 300, y: 812, k: 0.98 };
  return { ok, note: 1 - loin };
}

// --- Swallow everything ----------------------------------------------------------------------------
type Miam = "cacahuete" | "crevette" | "fromage" | "or" | "slip" | "chaussette" | "poisson";
const BON: Miam[] = ["cacahuete", "crevette", "fromage"], MAUVAIS: Miam[] = ["slip", "slip", "chaussette", "poisson"];
function miam(g: G, k: Miam, x: number, y: number, r: number, a: number) {
  const f = (c: string, ...p: [number, number, number, number?, number?]) => ((g.fillStyle = c), disc(g, ...p), g.fill()), poly = (c: string, ...p: number[]) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fill();
  };
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(r / 50, r / 50);
  if (k === "cacahuete" || k === "or") {
    const [c, d] = k === "or" ? ["#ffd23f", "#fff3b0"] : ["#d9a05a", "#eec38a"];
    f(c, -20, 0, 27, 23), f(c, 21, 0, 30, 25), f(d, -24, -8, 9, 6), f(d, 17, -9, 11, 7);
    if (k === "or") for (let i = 0; i < 4; i++) f("#fff", cos(i * 1.6 + a * 3) * 58, sin(i * 1.6 + a * 3) * 44, 5);
  } else if (k === "crevette") {
    g.lineCap = "round";
    for (const [c, w] of [["#ff8a6b", 27], ["#ffb8a0", 11]] as const) (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.arc(0, 6, 27, -2.8, 1.5), g.stroke();
    poly("#ff6f52", 4, 34, -22, 24, -20, 50), f("#2b1230", -22, -8, 4);
  } else if (k === "fromage") poly("#ffcf3f", -46, 24, 46, 24, 40, -26), poly("#f0ad1f", -46, 24, 46, 24, 46, 38, -46, 38), f("#f0ad1f", 14, 4, 8), f("#f0ad1f", -10, 16, 6), f("#f0ad1f", 30, -6, 5);
  else if (k === "slip") {
    poly("#fff6e2", -52, -28, 52, -28, 48, 0, 16, 34, -16, 34, -48, 0), poly("#ff5d8f", -52, -28, 52, -28, 51, -17, -51, -17);
    g.fillStyle = "#ff3b5c";
    for (const [a1, b1] of [[-22, 0], [20, -4], [0, 16]]) f("#ff3b5c", a1 - 4, b1, 6), f("#ff3b5c", a1 + 4, b1, 6), poly("#ff3b5c", a1 - 9, b1 + 3, a1 + 9, b1 + 3, a1, b1 + 13);
  } else if (k === "chaussette") poly("#8fa3b8", -20, -48, 16, -48, 16, 10, 46, 22, 44, 42, -8, 42, -20, 22), poly("#ff5d8f", -20, -48, 16, -48, 16, -34, -20, -34), f("#5f7288", 34, 32, 12), f("rgba(140,220,90,.6)", -34 + 5 * sin(a * 9), -14, 8), f("rgba(140,220,90,.5)", 34, -20, 6);
  else {
    // A herring with an opinion.
    f("#7fb2c9", 0, 0, 44, 20), poly("#7fb2c9", 34, 0, 62, -20, 62, 20), f("#fff", -26, -4, 7), poly("#5f8ea6", -8, -18, 12, -34, 20, -16);
    g.strokeStyle = "#2b1230";
    g.lineWidth = 3;
    for (const d of [-1, 1]) g.beginPath(), g.moveTo(-26 - 4, -4 - 4 * d), g.lineTo(-26 + 4, -4 + 4 * d), g.stroke();
  }
  g.restore();
}
/** A head with a mouth one could park in. */
function gueule(g: G, j: Jeu, i: Qui, x: number, y: number, r: number, open: number, { mal = 0, joie = 0.5, plein = 0 }) {
  tete(g, j.nom(i), x, y, r, { t: j.scene.t, joie: mal ? -1 : joie });
  if (mal) (g.fillStyle = `rgba(110,190,60,${0.5 * mal})`), disc(g, x, y, r), g.fill();
  if (open < 0.12) return;
  const my = y + r * 0.42, w = r * (0.3 + 0.16 * open + plein * 0.05), h = r * (0.05 + 0.42 * open);
  g.fillStyle = "#2b1230";
  disc(g, x, my, w + 5, h + 5);
  g.fill();
  g.save();
  disc(g, x, my, w, h);
  g.clip();
  g.fillStyle = "#6b1030";
  g.fillRect(x - w, my - h, w * 2, h * 2);
  g.fillStyle = "#ff5f7e";
  disc(g, x, my + h * 0.75, w * 0.72, h * 0.5);
  g.fill();
  g.fillStyle = "#fffaf0";
  g.fillRect(x - w * 0.7, my - h - 4, w * 1.4, h * 0.34 + 4);
  g.restore();
}
export async function gobe(j: Jeu) {
  if (!(await demande(j, { t: "oeil", quoi: "visage", dit: "Votre tête, c’est la manette" }))) return REFUS;
  const D = 52, BUT = 28, R = 104, Y = 690, v = new Visages(j), tic = horloge(j), { marcel, scene } = j, x = [780, 1240], mal = [0, 0], plein = [0, 0], mange = [-9, -9], trucs: { k: Miam; x: number; y: number; vx: number; vy: number; a: number; va: number; tape?: boolean }[] = [];
  let n = 0, joue = false, prochain = 0, baguette: { x: number; y: number; de: number; part: number } | null = null, quandB = 11, dit = -9;
  const cri = (id: string) => {
    if (j.sono.parole || j.temps - dit < 5) return;
    dit = j.temps;
    void j.dire(j.une(id as "miam")).catch(() => 0);
  }, avale = (i: Qui, k: Miam) => {
    if (MAUVAIS.includes(k)) {
      n = max(0, n - 2);
      mal[i] = 1;
      j.joie[i] = -1;
      j.signe(i, "non");
      j.sono.jouer("crache", son(i));
      cri("beurk");
      return;
    }
    n += k === "or" ? 3 : 1;
    plein[i] = 1;
    mange[i] = j.temps;
    j.joie[i] = 1;
    j.signe(i, "toc");
    j.sono.jouer("croque", { ...son(i), rate: 0.95 + random() * 0.25 });
    if (k === "or") j.sono.jouer("bon"), scene.eclat(x[i], Y, "#ffd23f", 18, 380);
    if (random() < 0.12) cri("miam");
  };
  j.tableau((g, u) => {
    const dt = tic(), T = j.temps;
    v.pas(dt);
    DEUX.forEach((i) => {
      // The width of an arm is the width of the wall.
      const to = lerp(610, 1470, clamp((v.x[i] - 0.24) / 0.52));
      x[i] = lerp(x[i], joue ? to : i ? 1240 : 780, 1 - Math.exp(-dt * 11));
      mal[i] = max(0, mal[i] - dt * 0.9);
      plein[i] = max(0, plein[i] - dt * 2.2);
      j.joie[i] = lerp(j.joie[i], 0.3, dt * 1.4);
    });
    const passe = joue ? D - j.reste : 0, open = DEUX.map((i) => v.ouvre(i) && mal[i] < 0.6);
    if (joue && j.reste > 1.6 && T > prochain && (!baguette || T - baguette.de < 0)) {
      prochain = T + lerp(1.05, 0.62, passe / D);
      const k: Miam = random() < 0.09 ? "or" : random() < lerp(0.2, 0.34, passe / D) ? pick(MAUVAIS) : pick(BON), t = lerp(1.75, 1.35, passe / D), to = 650 + random() * 780, x0 = 452, y0 = 420, G0 = 1000;
      trucs.push({ k, x: x0, y: y0, vx: (to - x0) / t, vy: (Y - 30 - y0 - 0.5 * G0 * t * t) / t, a: random() * 6, va: random() * 8 - 4 });
      if (!marcel.occupe && random() < 0.5) marcel.fait("montre");
      j.sono.jouer("pop", { vol: 0.3, rate: 0.8 + random() * 0.4, pan: -0.4 });
    }
    // One loaf, two mouths.
    if (joue && !baguette && passe > quandB && j.reste > 7) (baguette = { x: 760 + random() * 480, y: -60, de: T, part: 0 }), (quandB += 14), j.sono.jouer("revele", { vol: 0.5 });
    write(g, `${n}`, CX, 120, { size: 150 + 26 * max(0, 1 - (T - max(...mange)) * 4), color: n >= BUT ? j.tons.frais : j.tons.or, shade: "rgba(0,0,0,.45)" });
    write(g, `sur ${BUT}`, CX, 206, { size: 38, color: j.tons.texte });
    if (baguette) {
      const b = baguette, w = T - b.de, L = 236;
      if (!b.part) {
        b.y = min(Y - 8, -60 + w * 420);
        const bout = [b.x - L, b.x + L], gauche = (x[0] < x[1] ? 0 : 1) as Qui, la = [gauche, autre(gauche)], pret = la.map((i, q) => Math.abs(x[i] - bout[q]) < 96 && open[i]);
        if (b.y > Y - 40 && pret[0] && pret[1]) {
          b.part = T;
          n += 5;
          for (const i of DEUX) (plein[i] = 1), (mange[i] = T), (j.joie[i] = 1), j.signe(i, "oui");
          j.sono.jouer("croque", { rate: 0.7 }), j.sono.jouer("applaudit", { vol: 0.5 }), scene.fete(b.x, Y - 100, 40);
        } else if (w > 7.5) baguette = null;
        if (w > 0.4) write(g, "À deux ! Un bout chacun", CX, 300, { size: 50, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
        bout.forEach((e, q) => {
          g.setLineDash([12, 12]);
          g.lineWidth = 5;
          g.strokeStyle = pret[q] ? j.tons.frais : "rgba(255,255,255,.6)";
          disc(g, e, Y + 6, R + 12);
          g.stroke();
          g.setLineDash([]);
        });
      } else if (T - b.part > 0.9) baguette = null;
    }
    const cote = DEUX.map((i) => i).sort((a, b) => x[a] - x[b]);
    for (const i of cote) gueule(g, j, i, x[i], Y + 8 * -plein[i], R, mal[i] < 0.6 ? clamp(v.o[i] * 1.5 - 0.1) : 0, { mal: mal[i], joie: j.joie[i], plein: plein[i] }), v.vu(i) || perdu(g, j, x[i], Y - 150);
    if (baguette) {
      const b = baguette, k = b.part ? 1 - smooth((T - b.part) * 1.6) : 1;
      g.save();
      g.translate(b.x, (b.part ? Y + 40 : b.y + 40) - 0);
      g.rotate(b.part ? 0 : 0.05 * sin(T * 3));
      g.scale(k, 1);
      g.fillStyle = "#c47a2c";
      box(g, -250, -30, 500, 60, 30);
      g.fill();
      g.fillStyle = "#eab566";
      for (let q = -4; q < 5; q++) g.save(), g.translate(q * 50, -4), g.rotate(0.6), box(g, -9, -26, 18, 48, 9), g.fill(), g.restore();
      g.restore();
    }
    for (const c of trucs) {
      const was = c.y;
      c.x += c.vx * dt;
      c.y += c.vy * dt + 500 * dt * dt;
      c.vy += 1000 * dt;
      c.a += c.va * dt;
      if (!c.tape && c.vy > 0 && c.y > Y - 30 && was < Y + 74) {
        const i = DEUX.filter((q) => Math.abs(c.x - x[q]) < (open[q] ? 86 : 78)).sort((a, b) => Math.abs(c.x - x[a]) - Math.abs(c.x - x[b]))[0];
        if (i !== undefined && open[i] && c.y > Y) (c.y = 2000), avale(i, c.k);
        else if (i !== undefined && !open[i] && c.y < Y + 10) (c.tape = true), (c.vy = -380), (c.vx = (c.x < x[i] ? -1 : 1) * 260), (c.va *= 3), j.sono.jouer("tape", { vol: 0.35, rate: 1.4 });
      }
      miam(g, c.k, c.x, c.y, c.k === "or" ? 46 : 42, c.a);
    }
    for (let q = trucs.length - 1; q >= 0; q--) if (trucs[q].y > 1000) trucs.splice(q, 1);
    if (!joue) enonce(g, j, u > 1.5 ? "Ouvrez, fermez, penchez la tête" : "Un petit essai…", u, 400, 64);
  });
  j.ecoute = (i, r) => v.lit(i, r);
  j.seuls = true;
  j.temoin = () => ({ trucs, x, baguette, n });
  await j.attendre(1.8);
  v.apprend = false;
  // A few seconds to feel how wide one's own mouth is.
  await j.attendre(2);
  joue = true;
  j.sono.musique("buffet");
  j.compte(D);
  await j.jusqua(() => j.reste <= 0, D + 1);
  j.ecoute = null;
  joue = false;
  j.compte(null);
  const ok = n >= BUT;
  j.tous({ t: "mur", mot: `${n} bouchées` });
  await j.attendre(1.2);
  return { ok, note: clamp(n / (BUT * 1.5)), ...(n >= BUT * 1.6 ? { fois: 2 } : {}) };
}

// --- Marcel says ---------------------------------------------------------------------------------
export async function signes(j: Jeu) {
  if (!(await demande(j, { t: "oeil", quoi: "mains", dit: "Montrez vos mains" }))) return REFUS;
  const VIES = 3, vu: Vu[][] = [[], []], depuis = [0, 0], bien = [false, false], { marcel } = j;
  let coeurs = VIES, tours = 10, k = 0, s: Signe = "pouce", ordre = false, de = 0, T = 5, etat: "attend" | "ordre" | "oui" | "non" = "attend", faute: Qui | -1 | 2 = -1, vexe = false, fini = false;
  j.ecoute = (i, r) => {
    if (r.r !== "main" || !Array.isArray(r.s)) return;
    const l = r.s.filter((q): q is Vu => typeof q === "string" && (q === "doigt" || (SIGNES as readonly string[]).includes(q))).slice(0, 2);
    if (l.join() !== vu[i].join()) depuis[i] = j.temps;
    vu[i] = l;
  };
  j.tableau((g, u) => {
    const w = j.temps - de;
    vies(g, j, coeurs, VIES);
    for (let q = 0; q < tours; q++) (g.fillStyle = q < k ? j.tons.or : "rgba(255,255,255,.2)"), disc(g, CX - 40 + q * 30, 92, q === k ? 10 : 7), g.fill();
    if (etat !== "attend") {
      const z = back(w * 3), shake = etat === "non" ? sin(u * 50) * 8 : 0;
      g.lineWidth = 16;
      g.strokeStyle = "rgba(0,0,0,.35)";
      disc(g, CX, 380, 214);
      g.stroke();
      if (ordre) {
        g.strokeStyle = etat === "oui" ? j.tons.frais : etat === "non" ? j.tons.vif : j.tons.or;
        g.beginPath();
        g.arc(CX, 380, 214, -PI / 2, -PI / 2 + TAU * (etat === "ordre" ? clamp(1 - w / T) : 1));
        g.stroke();
      }
      g.fillStyle = j.tons.carte;
      disc(g, CX, 380, 200);
      g.fill();
      gant(g, s, CX + shake, 372 + 5 * sin(u * 5), 138 * z, 0.05 * sin(u * 3));
      write(g, NOMS_SIGNES[s], CX, 640, { size: 66, color: j.tons.texte, shade: "rgba(0,0,0,.4)" });
      if (etat === "non") write(g, faute === 2 ? "Trop lent !" : "Marcel n’a pas dit…", CX, 380, { size: 72, color: j.tons.vif, shade: "rgba(0,0,0,.7)" });
    }
    DEUX.forEach((i) => {
      const x = CX + (i ? 372 : -372), y = 410, l = vu[i][0];
      g.fillStyle = bien[i] && etat !== "non" ? j.tons.frais : faute === i && etat === "non" ? j.tons.vif : "rgba(0,0,0,.35)";
      box(g, x - 96, y - 96, 192, 300, 34);
      g.fill();
      if (l) gant(g, l, x, y, l === "doigt" ? 30 : 64, 0.06 * sin(u * 4 + i));
      else write(g, "…", x, y, { size: 70, color: "rgba(255,255,255,.5)" });
      if (l === "doigt") {
        // Not before ten o'clock.
        g.fillStyle = "#e9c9a8";
        for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) (g.fillStyle = (a + b + Math.floor(u * 8)) % 2 ? "#e9c9a8" : "#c99b77"), g.fillRect(x - 54 + a * 18, y - 60 + b * 18, 18, 18);
      }
      tete(g, j.nom(i), x, y + 142, 46, { t: j.scene.t, joie: j.joie[i] });
    });
  });
  j.scene.place = { x: 240, y: 812, k: 0.94 };
  j.seuls = true;
  j.temoin = () => ({ s, coeurs, k });
  await j.attendre(1);
  let last: Signe | null = null;
  const pile: Signe[] = shuffle(SIGNES.filter((q) => q !== "coeur")), PIEGES = shuffle([false, false, false, false, true, true, true, true]);
  while (k < tours && coeurs > 0 && !fini) {
    if (!pile.length) pile.push(...shuffle(SIGNES));
    // The heart takes two hands: never first, never last.
    s = k === 5 ? "coeur" : pile[0] === last ? pile.splice(1, 1)[0] ?? pile.pop()! : pile.shift()!;
    last = s;
    const dit = k < 2 || s === "coeur" ? true : (PIEGES[k - 2] ?? random() < 0.5), avant = vu.map((l) => l.join());
    bien[0] = bien[1] = false;
    faute = -1;
    T = lerp(5.4, 3.1, k / tours) + (s === "coeur" || s === "jul" ? 2 : 0);
    etat = "ordre";
    ordre = false;
    de = j.temps;
    j.sono.jouer("carte", { rate: 1.1 });
    j.joie = [0.3, 0.3];
    let lu = false;
    void j.dire(`signe_${dit ? "oui" : "non"}.${SIGNES.indexOf(s)}`, "fier", "montre").then(() => ((lu = true), (ordre = true), (de = j.temps)), () => 0);
    let insulte = -1;
    const regarde = () => {
      const t = j.temps;
      for (const i of DEUX) {
        if (vu[i].join() === avant[i] && depuis[i] < de - 0.2) continue;
        avant[i] = "";
        if (vu[i][0] === "doigt" && !vexe && t - depuis[i] > 0.4) insulte = i;
        const held = t - depuis[i] > (dit ? 0.12 : 0.5);
        if (!vaut(vu[i], s) || !held || bien[i]) continue;
        if (!dit) {
          faute = i;
          continue;
        }
        const qui = s === "coeur" ? DEUX : [i];
        for (const q of qui) (bien[q] = true), (j.joie[q] = 1), j.signe(q, "oui"), j.sono.jouer("bon", { vol: 0.6, ...son(q) });
      }
      return insulte >= 0 || (dit ? bien[0] && bien[1] : faute !== -1);
    };
    await j.jusqua(() => regarde() || (lu && j.temps - de > T), 14);
    if (insulte >= 0) {
      // He will remember this.
      vexe = true;
      j.sono.tais();
      j.sono.jouer("biiip");
      await j.dire(j.une("doigt"), "choc", "secoue");
      tours = min(tours + 1, 12);
      continue;
    }
    const ok = dit ? bien[0] && bien[1] : faute === -1;
    if (!ok && dit) faute = 2;
    etat = ok ? "oui" : "non";
    de = j.temps;
    if (!ok) {
      coeurs--;
      j.sono.tais();
      j.sono.jouer("faux");
      DEUX.forEach((i) => (faute === 2 ? !bien[i] : faute === i) && (j.signe(i, "non"), (j.joie[i] = -1)));
      if (!dit) await j.dire(j.une("piege"), "joie", "rit");
      else await j.attendre(1.3);
    } else {
      j.sono.jouer("bon");
      marcel.humeur = "choc";
      if (s === "coeur") j.scene.fete(CX, 300, 50), j.sono.jouer("applaudit", { vol: 0.5 });
      if (!dit && random() < 0.5) await j.dire(j.une("resiste"), "doute");
      else await j.attendre(0.8);
    }
    k++;
  }
  fini = true;
  j.ecoute = null;
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  j.tous({ t: "mur", mot: "Repos !" });
  return { ok: coeurs > 0, note: coeurs / VIES };
}

// --- Who laughs, drinks --------------------------------------------------------------------------
export async function sourire(j: Jeu) {
  if (!(await demande(j, { t: "oeil", quoi: "visage", dit: "Faites la gueule" }))) return REFUS;
  const v = new Visages(j), tic = horloge(j), { scene, marcel } = j, cartons = [0, 0], quand = [-9, -9], monte = [0, 0], calme = [0, 0], X = 780;
  let regarde = false, actuel: Numero | null = null, depuis = 0, attend: Qui | -1 = -1;
  const programme = shuffle(NUMEROS).slice(0, 5);
  scene.place = { x: X, y: 822, k: 1.08 };
  j.tableau((g) => {
    const dt = tic();
    v.pas(dt);
    if (actuel) affiche(g, j, actuel, X + 60, j.temps - depuis), actuel.decor?.(g, j, X, 822, j.temps - depuis);
    else write(g, "Faites la gueule…", 1300, 118, { size: 56, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
    DEUX.forEach((i) => {
      const x = 1380, y = 300 + i * 270, p = v.presque(i), out = cartons[i] > 1, w = j.temps - quand[i];
      monte[i] = regarde && v.sourit(i) && !out && j.temps > calme[i] ? monte[i] + dt : max(0, monte[i] - dt * 2);
      if (monte[i] > 0.3 && attend < 0) {
        attend = i;
        monte[i] = 0;
        calme[i] = j.temps + 4.5;
      }
      g.fillStyle = "rgba(0,0,0,.38)";
      box(g, x - 170, y - 112, 340, 236, 34);
      g.fill();
      g.globalAlpha = out ? 0.5 : 1;
      tete(g, j.nom(i), x - 70, y - 12, 78, { t: j.scene.t, joie: out ? 1 : lerp(-0.2, 1, p) });
      g.globalAlpha = 1;
      // How near one is to losing it.
      g.lineWidth = 15;
      g.lineCap = "round";
      for (const [c, q] of [["rgba(255,255,255,.18)", 1], [p > 0.75 ? j.tons.vif : p > 0.4 ? j.tons.or : j.tons.frais, p]] as const) if (q > 0.02) (g.strokeStyle = c), g.beginPath(), g.arc(x - 70, y - 12, 94, PI * 0.8, PI * (0.8 + 1.4 * q)), g.stroke();
      for (let q = 0; q < 2; q++) {
        const on = cartons[i] > q, z = on && q === cartons[i] - 1 ? back(w * 3) : 1;
        g.save();
        g.translate(x + 66 + q * 46, y - 8 + q * 8);
        g.rotate(0.12 + q * 0.12 + (on ? 0 : 0));
        g.scale(z, z);
        g.fillStyle = on ? (q ? "#ff2f48" : "#ffd23f") : "rgba(255,255,255,.12)";
        box(g, -33, -50, 66, 100, 9);
        g.fill();
        g.restore();
      }
      if (out) write(g, "Au vestiaire", x, y + 96, { size: 32, color: j.tons.vif });
      else if (regarde && !v.vu(i)) perdu(g, j, x, y + 96);
    });
  });
  j.ecoute = (i, r) => v.lit(i, r);
  j.seuls = true;
  j.temoin = () => ({ cartons });
  marcel.humeur = "fier";
  await j.attendre(3.4);
  v.apprend = false;
  regarde = true;
  const siffle = async () => {
    if (attend < 0) return;
    const i = attend as Qui;
    cartons[i]++;
    quand[i] = j.temps;
    attend = -1;
    j.signe(i, "non");
    j.sono.jouer("sifflet");
    regarde = false;
    await j.dire(cartons[i] > 1 ? "carton_rouge.0" : j.une("carton"), "joie", "montre");
    await j.attendre(0.6);
    regarde = true;
  }, dit: Dire = async (id, h, ge) => {
    if (cartons[0] > 1 && cartons[1] > 1) return;
    await j.dire(id, h, ge);
    // The laugh always comes a little after.
    await j.jusqua(() => attend >= 0, 1.3);
    await siffle();
  };
  for (const n of programme) {
    if (cartons[0] > 1 && cartons[1] > 1) break;
    [actuel, depuis] = [n, j.temps];
    await numero(j, n, dit);
    await siffle();
    actuel = null;
  }
  regarde = false;
  j.ecoute = null;
  const reste = 4 - cartons[0] - cartons[1], ok = reste > 0;
  scene.la.x = scene.la.to = 1900;
  j.tous({ t: "mur", mot: ok ? "Vous pouvez rire" : "Expulsés !" });
  if (reste === 4) await j.dire("marbre.0", "doute");
  scene.place = { x: 300, y: 812, k: 0.98 };
  return { ok, note: reste / 4 };
}
