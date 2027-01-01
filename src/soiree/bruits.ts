// The rounds that listen: an engine for two mouths, and a singing contest nobody wins.
import { box, clamp, cos, disc, lerp, max, min, PI, random, shuffle, sin, smooth, write, type G } from "./pinceau";
import { demande, REFUS } from "./demande";
import { disque, Magneto } from "./disque";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CX, enonce, pastille, vies } from "./outils";
import { at, justesse } from "./ouie";
import { tete, TEINTES } from "./tetes";
import type { Reponse } from "./vues";

/** What the two telephones hear. Each also hears the other one, further away. */
class Oreilles {
  v = [0, 0];
  f = [0, 0];
  /** How loud each of you is when it is just right. */
  cale = [0.55, 0.55];
  lisse = [0, 0];
  private j: Jeu;
  private sourd = -9;
  constructor(j: Jeu) {
    this.j = j;
  }
  lit(i: Qui, r: Reponse) {
    if (r.r !== "son") return;
    const v = Number(r.v), f = Number(r.f);
    this.v[i] = Number.isFinite(v) ? clamp(v, 0, 1.3) : 0;
    this.f[i] = Number.isFinite(f) && f > 20 && f < 110 ? f : 0;
  }
  /** The voice of `i`, once that of the other is taken away: 1 is just right. */
  voix(i: Qui): number {
    const o = i ? 0 : 1, a = this.lisse[i], b = this.lisse[o];
    return b - a > 0.17 ? 0 : a / this.cale[i];
  }
  pas(dt: number) {
    // Marcel is loud too: nobody is blamed while he speaks.
    if (this.j.sono.parole) this.sourd = this.j.temps + 0.45;
    for (const i of DEUX) this.lisse[i] = lerp(this.lisse[i], this.v[i], 1 - Math.exp(-dt * (this.v[i] > this.lisse[i] ? 24 : 11)));
  }
  get muet() {
    return this.j.temps < this.sourd;
  }
}
// --- The heist -------------------------------------------------------------------------------------
function palais(g: G) {
  g.fillStyle = "#d9c39a";
  g.fillRect(880, 214, 700, 624);
  g.fillStyle = "#c4ab7d";
  for (const y of [214, 470]) g.fillRect(864, y, 732, 22);
  g.fillStyle = "#5b6b86";
  g.beginPath();
  for (const [x, y] of [[872, 214], [926, 134], [1548, 134], [1600, 214]]) g.lineTo(x, y);
  g.fill();
  for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) {
    const x = 960 + c * 160, y = r ? 520 : 262, here = !r && !c;
    g.fillStyle = "#b39a6c";
    g.fillRect(x - 12, y - 12, 104, 184);
    g.fillStyle = here ? "#ffe9a8" : (c * 3 + r * 5) % 4 === 1 ? "#8a7a52" : "#2f3b57";
    g.fillRect(x, y, 80, 160);
    g.fillStyle = "#e9d9b4";
    g.fillRect(x + 37, y, 6, 160), g.fillRect(x, y + 76, 80, 6);
  }
  // A pyramid, for those who had not recognised it.
  g.globalAlpha = 0.75;
  for (const [a, c] of [[0, "#a8dcea"], [1, "#6fb3cc"]] as const) {
    g.fillStyle = c;
    g.beginPath();
    for (const [x, y] of a ? [[1450, 640], [1590, 838], [1450, 838]] : [[1450, 640], [1450, 838], [1310, 838]]) g.lineTo(x, y);
    g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,.6)";
  g.lineWidth = 2;
  for (let i = 1; i < 6; i++) g.beginPath(), g.moveTo(1450 - i * 23.3, 640 + i * 33), g.lineTo(1450 + i * 23.3, 640 + i * 33), g.stroke();
  g.globalAlpha = 1;
}
function couronne(g: G, x: number, y: number, k: number, a: number, t: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  g.fillStyle = "#ffd23f";
  g.beginPath();
  for (const [px, py] of [[-46, 20], [-54, -30], [-26, -8], [0, -48], [26, -8], [54, -30], [46, 20]]) g.lineTo(px, py);
  g.fill();
  box(g, -48, 12, 96, 20, 6);
  g.fill();
  for (const [px, py, c] of [[-54, -32, "#ff3b5c"], [0, -50, "#5cc9ff"], [54, -32, "#22e08f"], [0, 22, "#ff3b5c"]] as const) (g.fillStyle = c), disc(g, px, py, 8), g.fill();
  g.fillStyle = "#fff";
  const s = max(0, sin(t * 5)) ** 5 * 13;
  g.beginPath();
  for (let i = 0; i < 8; i++) g.lineTo(-24 + cos((i * PI) / 4) * (i % 2 ? s * 0.3 : s), -4 + sin((i * PI) / 4) * (i % 2 ? s * 0.3 : s));
  g.fill();
  g.restore();
}
export async function louvre(j: Jeu) {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "moteur", dit: "Vrrrr…", actif: true }))) return REFUS;
  const o = new Oreilles(j), { scene, marcel } = j, { la, mino } = scene, X = 905, BAS = 742, HAUT = 330, h = [0, 0], TOUT = 105;
  let phase: "essai" | "monte" | "code" | "descend" | "fini" = "essai", chut = -9, prochain = 0, eveil = 0, vie = 3, penche = 0, tombe = -9, reveil = -9, ronfle = 0, avant = j.temps, prise = false, crie = 0, essai = [0, 0];
  const pics: number[][] = [[], []], rate = (quoi: "bruit" | "chute") => {
    vie--;
    eveil = 0;
    reveil = j.temps;
    penche = 0;
    if (quoi === "chute") (tombe = j.temps), j.sono.jouer("casse");
    h[0] = h[1] = clamp(min(h[0], h[1]) + (phase === "descend" ? 0.12 : -0.12));
    j.joie = [-0.9, -0.9];
    DEUX.forEach((i) => j.signe(i, "non"));
    j.sono.jouer("alarme", { vol: 0.6, apres: quoi === "chute" ? 0.4 : 0 });
    scene.minoFait = "fige";
    prochain = j.temps + 9;
    void (async () => {
      if (quoi === "chute" && random() < 0.6) await j.dire(j.une("bijou"), "doute");
      await j.dire(j.une("mino_reveil"));
      scene.minoFait = "dort";
    })().catch(() => 0);
  };
  scene.pose(300);
  marcel.habille("gilet");
  marcel.regard = { x: 700, y: -500 };
  Object.assign(la, { x: 1250, to: 1250, y: 842, k: 0.6 });
  scene.minoFait = "dort";
  mino.dos = false;
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.1), libre = T - reveil > 2.6;
    avant = T;
    o.pas(dt);
    const muet = o.muet, silence = T - chut > 0 && T - chut < 3.1, val = DEUX.map((i) => (muet ? 0 : o.voix(i)));
    if (phase === "essai" && !muet) DEUX.forEach((i) => o.lisse[i] > 0.2 && val[i] > 0 && (pics[i].push(o.lisse[i]), (essai[i] += dt)));
    if ((phase === "monte" || phase === "descend") && libre) {
      const sens = phase === "monte" ? 1 : -1, vite = phase === "monte" ? 1 / 13 : 1 / 10;
      if (silence) {
        // Everything that breathes too loudly is held against you.
        if (T - chut > 0.75 && !muet) for (const i of DEUX) if (o.lisse[i] > 0.24) eveil += dt * 0.75;
      } else {
        DEUX.forEach((i) => {
          const on = clamp((val[i] - 0.32) / 0.4);
          h[i] = clamp(h[i] + sens * on * vite * dt - (on ? 0 : sens * 0.006 * dt));
          if (val[i] > 1.62) eveil += dt * 0.55;
          j.joie[i] = lerp(j.joie[i], on ? 0.9 : 0, dt * 5);
        });
        if (T > prochain) {
          chut = T;
          prochain = T + 11 + random() * 5;
          void j.dire(j.une("chut"), "choc").catch(() => 0);
          DEUX.forEach((i) => j.change(i, { dit: "Chut !", actif: false }));
        }
      }
      eveil = max(0, eveil - dt * 0.05);
      if (eveil >= 1) rate("bruit");
      const ecart = h[0] - h[1];
      penche += (ecart * 3.4 - penche * 0.6) * dt * 1.6;
      if (Math.abs(ecart) > 0.17) rate("chute");
      if (chut > 0 && T - chut > 3.1) (chut = -9), DEUX.forEach((i) => j.change(i, { dit: "Vrrrr…", actif: true }));
    }
    if (phase === "code" && !muet) crie = DEUX.every((i) => o.lisse[i] > 0.26) ? crie + dt : max(0, crie - dt * 0.5);
    ronfle += dt;
    if (ronfle > 3.4 && phase !== "fini" && libre) (ronfle = 0), scene.minoFait === "dort" && j.sono.jouer("ronfle", { vol: 0.07, pan: 0.3 });

    palais(g);
    // The ladder, and what goes up it.
    const yy = (q: number) => lerp(BAS, HAUT, q), a = [X - 128, yy(h[0])], b = [X + 128, yy(h[1])], tilt = Math.atan2(b[1] - a[1], b[0] - a[0]), mx = X, my = (a[1] + b[1]) / 2;
    g.strokeStyle = "#e8452f";
    g.lineWidth = 11;
    for (const s of [-1, 1]) g.beginPath(), g.moveTo(X + s * 128, 838), g.lineTo(X + s * 128, 268), g.stroke();
    g.lineWidth = 5;
    for (let y = 290; y < 838; y += 40) g.beginPath(), g.moveTo(X - 128, y), g.lineTo(X + 128, y), g.stroke();
    const secoue = DEUX.some((i) => val[i] > 0.32) && !silence ? sin(u * 70) * 2.4 : 0;
    g.save();
    g.translate(mx, my + secoue);
    g.rotate(tilt);
    g.fillStyle = "#ffb21f";
    box(g, -152, 0, 304, 26, 8);
    g.fill();
    g.fillStyle = "#3b2a10";
    for (let q = -2; q < 3; q++) g.beginPath(), g.moveTo(q * 62 - 12, 26), g.lineTo(q * 62 + 10, 26), g.lineTo(q * 62 + 26, 0), g.lineTo(q * 62 + 4, 0), g.fill();
    DEUX.forEach((i) => tete(g, j.nom(i), i ? 92 : -92, -52, 48, { t: j.scene.t, joie: j.joie[i] }));
    if (prise && phase !== "fini" && T - tombe > 1.6) couronne(g, clamp(penche, -1, 1) * 60, -34, 0.8, penche * 0.5, u);
    g.restore();
    if (prise && T - tombe < 1.6) couronne(g, X + (T - tombe) * 60, yy(h[0]) + (T - tombe) ** 2 * 900, 0.8, (T - tombe) * 7, u);
    if (!prise) couronne(g, 1000, 372, 0.62, 0, u);
    // Two voices, two needles.
    DEUX.forEach((i) => {
      const x = 640, y = 330 + i * 190, q = clamp(val[i] / 2), bon = val[i] > 0.42 && val[i] < 1.55;
      g.fillStyle = "rgba(0,0,0,.4)";
      box(g, x - 92, y - 78, 186, 156, 26);
      g.fill();
      g.lineWidth = 17;
      g.lineCap = "butt";
      for (const [from, to, c] of [[0, 0.21, "rgba(255,255,255,.2)"], [0.21, 0.78, j.tons.frais], [0.78, 1, j.tons.vif]] as const) (g.strokeStyle = c), g.beginPath(), g.arc(x, y + 34, 66, PI * (1 + from), PI * (1 + to)), g.stroke();
      g.lineCap = "round";
      g.lineWidth = 7;
      g.strokeStyle = "#fff6e2";
      g.beginPath();
      g.moveTo(x, y + 34);
      g.lineTo(x + cos(PI * (1 + q)) * 60, y + 34 + sin(PI * (1 + q)) * 60);
      g.stroke();
      tete(g, j.nom(i), x, y + 36, 27, { t: j.scene.t, joie: bon ? 1 : 0 });
    });
    scene.dessineMino(g);
    const cx = la.x + 8, cy = 842 - 0.6 * (scene.minoFait === "dort" ? 512 : 560) + sin(mino.tempo ? 0 : u * 1.5) * 4;
    if (scene.minoFait === "dort") for (let i = 0; i < 3; i++) {
      const v = (u * 0.4 + i / 3) % 1;
      g.globalAlpha = sin(v * PI);
      write(g, "Z", cx + 90 + v * 60, cy - v * 110, { size: 28 + i * 9, color: "#fff" });
      g.globalAlpha = 1;
    }
    g.fillStyle = "rgba(0,0,0,.45)";
    box(g, 1140, 444, 220, 24, 12);
    g.fill();
    g.fillStyle = eveil > 0.6 ? j.tons.vif : j.tons.or;
    if (eveil > 0.03) box(g, 1144, 448, max(16, 212 * clamp(eveil)), 16, 8), g.fill();
    vies(g, j, vie, 3, 610, 92);
    if (silence || (phase === "monte" && T - chut < 0.4)) write(g, "Chut !", CX, 170, { size: 170 + 6 * sin(u * 9), color: j.tons.vif, shade: "rgba(0,0,0,.6)" });
    else if (phase === "essai") enonce(g, j, "Un essai : vrrrr !", u, 150, 84);
    else if (phase === "code") {
      g.fillStyle = "rgba(10,6,20,.9)";
      box(g, 760, 230, 560, 320, 30);
      g.fill();
      write(g, "Mot de passe", CX + 40, 296, { size: 44, color: j.tons.texte });
      write(g, "Criez : Louvre !", CX + 40, 494, { size: 46, color: j.tons.or });
      g.fillStyle = "#1c2c22";
      box(g, 810, 342, 460, 92, 14);
      g.fill();
      write(g, "LOUVRE".slice(0, Math.ceil(clamp(crie / 0.7) * 6)) || "______", CX + 40, 392, { size: 66, color: "#7dff9b" });
    } else if (u % 7 < 2.4 && libre && phase !== "fini") write(g, phase === "monte" ? "Ensemble : vrrrr !" : "Tout doux, on redescend…", CX, 150, { size: 62, color: j.tons.or, shade: "rgba(0,0,0,.6)" });
  });
  j.ecoute = (i, r) => o.lit(i, r);
  j.seuls = true;
  j.temoin = () => ({ h, vie, eveil, phase });
  // Everybody has their own engine: it is tuned first.
  await j.attendre(0.6);
  await j.jusqua(() => essai[0] > 0.9 && essai[1] > 0.9, 14);
  DEUX.forEach((i) => {
    const l = pics[i].sort((a, b) => a - b);
    if (l.length > 8) o.cale[i] = clamp(l[Math.floor(l.length * 0.6)], 0.28, 0.85);
    j.change(i, { cale: o.cale[i] });
  });
  phase = "monte";
  prochain = j.temps + 8;
  j.sono.jouer("bon", { vol: 0.5 });
  j.compte(TOUT);
  const perdu = () => vie <= 0 || j.reste <= 0;
  await j.jusqua(() => perdu() || (h[0] > 0.985 && h[1] > 0.985));
  if (!perdu()) {
    phase = "code";
    DEUX.forEach((i) => j.change(i, { dit: "Louvre !", actif: true }));
    await j.dire("code.0", "doute");
    await j.jusqua(() => crie > 0.7 || j.reste <= 0, 14);
    j.sono.jouer("piece");
    j.sono.jouer("trappe", { vol: 0.5, apres: 0.2 });
    await j.dire("code_oui.0", "choc");
    prise = true;
    scene.eclat(1000, 372, "#ffd23f", 26, 420);
    DEUX.forEach((i) => j.change(i, { dit: "Vrrrr…", actif: true }));
    phase = "descend";
    prochain = j.temps + 5;
    await j.jusqua(() => perdu() || (h[0] < 0.015 && h[1] < 0.015));
  }
  const ok = !perdu();
  phase = "fini";
  j.compte(null);
  j.ecoute = null;
  j.sono.tais();
  j.tous({ t: "mur", mot: ok ? "À nous la couronne !" : "Police !" });
  if (ok) {
    marcel.habille("casse");
    marcel.humeur = "joie";
    scene.fete(500, 300, 60);
    await j.dire("couronne.0", "joie", "applaudit");
  } else {
    j.sono.jouer("alarme", { vol: 0.7 });
    j.sono.jouer("alarme", { vol: 0.7, apres: 0.8 });
    scene.minoFait = "fige";
    await j.attendre(1.6);
  }
  marcel.habille(null);
  marcel.regard = { x: 400, y: -300 };
  la.x = la.to = 1900;
  la.y = 838;
  return { ok, note: ok ? 0.4 + 0.2 * vie : 0.2 };
}

// --- The big voice ---------------------------------------------------------------------------------
type Air = { titre: string; points: [number, number][] };
const AIRS: Air[] = [
  { titre: "La sirène des pompiers", points: [[0, 0], [0.8, 0], [0.9, -7], [1.7, -7], [1.8, 0], [2.6, 0], [2.7, -7], [3.5, -7], [3.6, 0], [4.4, 0], [4.5, -7], [5.3, -7]] },
  { titre: "Le loup, un soir de lune", points: [[0, -6], [1.2, 5], [3.4, 6], [4.2, 1], [5.4, -5]] },
  { titre: "Le pet triste", points: [[0, 3], [1, 4], [2.4, 0], [3.6, -4], [5.4, -9]] },
  { titre: "La fusée, trois, deux, un…", points: [[0, -7], [1.6, -5], [3.4, 1], [5.2, 9]] },
  { titre: "Le moustique, la nuit", points: [[0, 5], [1, 7], [1.7, 1], [2.6, 7], [3.4, 1], [4.4, 8], [5.4, -4]] },
  { titre: "Le manège", points: [[0, -4], [0.9, 4], [1.8, -4], [2.7, 4], [3.6, -4], [4.5, 4], [5.4, -4]] },
  { titre: "Le démarreur, un matin d’hiver", points: [[0, -5], [0.9, 1], [1.2, -6], [2.1, 2], [2.4, -6], [3.4, 4], [3.8, 0], [5.4, 7]] },
];
function fauteuil(g: G, x: number, y: number, k: number, tour: number) {
  // `tour`: 0 seen from behind, 1 facing you: then only its arms are in front of him.
  const w = Math.abs(cos(min(1, tour) * PI)), devant = tour > 0.5;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = "#3a0c18";
  box(g, -34, -120, 68, 116, 10);
  g.fill();
  disc(g, 0, -4, 150, 20);
  g.fill();
  if (!devant) {
    g.save();
    g.scale(max(0.05, w), 1);
    const red = g.createLinearGradient(-190, 0, 190, 0);
    red.addColorStop(0, "#8e1027");
    red.addColorStop(0.45, "#f0304b");
    red.addColorStop(1, "#8e1027");
    g.fillStyle = red;
    box(g, -200, -770, 400, 670, 120);
    g.fill();
    g.strokeStyle = "rgba(0,0,0,.25)";
    g.lineWidth = 9;
    box(g, -166, -736, 332, 602, 96);
    g.stroke();
    g.fillStyle = "#ffe9a8";
    write(g, "M", 0, -470, { size: 210, color: "#ffd9a0" });
    g.restore();
  } else {
    g.fillStyle = "#d02640";
    box(g, -216, -250, 74, 170, 30);
    g.fill();
    box(g, 142, -250, 74, 170, 30);
    g.fill();
    g.fillStyle = "#8e1027";
    box(g, -210, -120, 420, 60, 26);
    g.fill();
  }
  g.restore();
}
export async function chante(j: Jeu) {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "note", dit: "Écoutez…", actif: false, disque: true }))) return REFUS;
  const bande = new Magneto(), o = new Oreilles(j), { scene, marcel } = j, BUT = 2, X0 = 640, X1 = 1500, Y = 440, DEMI = 15.5, notes: [number, number][][] = [[], []], got: (boolean | null)[] = [null, null, null];
  let air = AIRS[0], de = -1, etat: "titre" | "modele" | "chante" | "note" = "titre", tour = 0, cible = 0, avant = j.temps, scores = [0, 0], cales: (number | null)[] = [null, null], total = 0, best = 0;
  scene.pose(300);
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.1), D = air.points[air.points.length - 1][0], t = T - de, sx = (q: number) => lerp(X0, X1, q / D), sy = (s: number) => Y - s * DEMI;
    avant = T;
    o.pas(dt);
    tour = lerp(tour, cible, 1 - Math.exp(-dt * 5));
    fauteuil(g, 300, 838, 0.98, tour);
    for (let q = 0; q < 3; q++) (g.fillStyle = got[q] === null ? "rgba(255,255,255,.2)" : got[q] ? j.tons.frais : j.tons.vif), disc(g, CX + (q - 1) * 56, 70, got[q] === null ? 9 : 16), g.fill();
    write(g, air.titre, CX + 40, 150, { size: 62, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    g.fillStyle = "rgba(0,0,0,.36)";
    box(g, X0 - 50, Y - 200, X1 - X0 + 100, 400, 34);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.08)";
    g.lineWidth = 2;
    for (let s = -10; s <= 10; s += 4) g.beginPath(), g.moveTo(X0 - 30, sy(s)), g.lineTo(X1 + 30, sy(s)), g.stroke();
    g.lineCap = g.lineJoin = "round";
    const chante = etat === "chante", joue = etat === "modele";
    for (const [w, c] of [[62, "rgba(255,201,77,.2)"], [18, j.tons.or]] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (const [q, s] of air.points) g.lineTo(sx(q), sy(s));
      g.stroke();
    }
    if ((chante || joue) && t >= 0 && t <= D) {
      g.fillStyle = "#fff";
      const x = sx(t);
      g.globalAlpha = 0.5;
      g.fillRect(x - 2, Y - 196, 4, 392);
      g.globalAlpha = 1;
      disc(g, x, sy(at(air.points, t)), 19 + 3 * sin(u * 12));
      g.fill();
    }
    if (chante && t >= 0 && t <= D) for (const i of DEUX) {
      const f = o.voix(i) > 0 ? o.f[i] : 0, l = notes[i];
      if (!f || (l.length && t - l[l.length - 1][0] < 0.05)) continue;
      l.push([t, f]);
      cales[i] = l.length > 4 ? justesse(l.slice(-70), air.points).cale : f - at(air.points, t);
    }
    // What was really sung.
    DEUX.forEach((i) => {
      const c = cales[i], [skin] = TEINTES[j.nom(i)], l = notes[i];
      if (c === null) return;
      for (let q = 0; q < l.length; q++) {
        const e = l[q][1] - c - at(air.points, l[q][0]), y = sy(clamp(l[q][1] - c, -12.5, 12.5)), ok = Math.abs(e) < 2.1;
        g.globalAlpha = ok ? 1 : 0.55;
        g.fillStyle = skin;
        disc(g, sx(l[q][0]), y, ok ? 9 : 5);
        g.fill();
      }
      g.globalAlpha = 1;
      const z = l[l.length - 1];
      if (chante && z && t - z[0] < 0.3) tete(g, j.nom(i), sx(z[0]) + 34, sy(clamp(z[1] - c, -12.5, 12.5)), 27, { t: j.scene.t, joie: 1 });
    });
    if (joue) write(g, "Écoutez…", CX + 60, 706, { size: 56, color: j.tons.texte });
    if (chante && t > -0.1 && t < D + 0.2 && u % 1 < 0.6) g.fillStyle = "#ff3b4e", disc(g, X1 + 14, Y - 168, 11), g.fill(), write(g, "REC", X1 - 34, Y - 167, { size: 26, color: "#ff3b4e" });
    if (chante) write(g, t < 0 ? String(Math.ceil(-t)) : "Chantez !", CX + 60, 710, { size: t < 0 ? 110 : 70 + 4 * sin(u * 10), color: j.tons.vif, shade: "rgba(0,0,0,.4)" });
    if (etat === "note") DEUX.forEach((i) => {
      const x = CX + 60 + (i ? 190 : -190), k = smooth((T - total) * 1.4), n = Math.round(scores[i] * 100 * k);
      tete(g, j.nom(i), x - 132, 712, 48, { t: j.scene.t, joie: scores[i] * 2 - 0.8 });
      write(g, `${n} %`, x + 34, 716, { size: 76, color: scores[i] >= 0.5 ? j.tons.frais : j.tons.vif, shade: "rgba(0,0,0,.4)" });
    });
    if (cible && tour > 0.9) pastille(g, "Je me retourne !", 330, 120, j.tons.vif, "#fff6e2", 40);
  });
  j.ecoute = (i, r) => (r.r === "voix" ? bande.lit(i, r) : o.lit(i, r));
  j.temoin = () => ({ points: air.points, t: etat === "chante" ? j.temps - de : -9, scores });
  const airs = shuffle(AIRS).slice(0, 3);
  let n = 0;
  for (let k = 0; k < 3; k++) {
    // Nothing left to win, or nothing left to lose.
    if (n >= BUT || n + 3 - k < BUT) break;
    air = airs[k];
    notes[0] = [], (notes[1] = []);
    cales = [null, null];
    const D = air.points[air.points.length - 1][0];
    etat = "titre";
    cible = 0;
    j.sono.jouer("carte");
    await j.attendre(1.2);
    etat = "modele";
    de = j.temps;
    j.sono.chante(air.points, 57, 0.42);
    await j.attendre(D + 0.5);
    DEUX.forEach((i) => j.change(i, { dit: "Chantez !", actif: true }));
    etat = "chante";
    de = j.temps + 2.2;
    for (let q = 0; q < 3; q++) j.sono.jouer("tic", { apres: q * 0.7, vol: 0.6 });
    // The tape runs from the first note: it will be played back with the others.
    bande.prises.push({ titre: air.titre, points: air.points, note: 0, voix: [null, null] });
    await j.attendre(2.15);
    DEUX.forEach((i) => j.change(i, { garde: k }));
    await j.attendre(D + 0.2);
    DEUX.forEach((i) => j.change(i, { dit: "Écoutez…", actif: false, garde: undefined }));
    // Sixteen notes a second, if one never breathes: breathing is allowed.
    scores = DEUX.map((i) => clamp(justesse(notes[i], air.points).part / max(28, max(notes[0].length, notes[1].length, 42) * 0.86)));
    etat = "note";
    total = j.temps;
    j.sono.jouer("roule", { vol: 0.5 });
    await j.attendre(1.5);
    const moyenne = (scores[0] + scores[1]) / 2, ok = moyenne >= 0.45;
    best = max(best, moyenne);
    bande.prises[k].note = moyenne;
    got[k] = ok;
    j.joie = [scores[0] * 2 - 0.8, scores[1] * 2 - 0.8];
    if (ok) {
      n++;
      cible = 1;
      marcel.humeur = "choc";
      j.sono.jouer("revele"), j.sono.jouer("applaudit", { vol: 0.6, apres: 0.3 });
      scene.fete(300, 200, 50);
      await j.attendre(0.6);
      await j.dire(j.une("tourne"), "choc", "applaudit");
    } else {
      j.sono.jouer("faux", { vol: 0.7 });
      await j.dire(j.une("tourne_non"), "doute");
    }
    await j.attendre(0.5);
  }
  j.temoin = () => ({ disque: bande.prises.map((p) => p.voix.map((x) => x?.length ?? 0)) });
  await disque(j, bande, (g) => fauteuil(g, 300, 838, 0.98, tour));
  j.ecoute = null;
  j.tous({ t: "mur", mot: "Merci…" });
  return { ok: n >= BUT, note: clamp(best * (n >= BUT ? 1 : 0.6)) };
}

// --- "No!" -------------------------------------------------------------------------------------------
/** Both shout at the same time. Null when nobody may listen. */
export async function crier(j: Jeu, dit: string, titre: string, s: number): Promise<boolean | null> {
  j.sono.musique(null);
  if (!(await demande(j, { t: "micro", jeu: "cri", dit, actif: true }))) return null;
  const o = new Oreilles(j);
  let force = 0, avant = j.temps;
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.1);
    avant = j.temps;
    o.pas(dt);
    const la = DEUX.map((i) => o.lisse[i]), deux = !o.muet && la.every((v) => v > 0.45);
    force = clamp(force + (deux ? dt / 0.9 : -dt * 0.25));
    write(g, titre, CX, 170, { size: 82, w: 900, rows: 2, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    write(g, dit, CX + 6 * sin(u * 40) * force, 440, { size: 150 + 190 * force + 10 * sin(u * 8), color: j.tons.vif, shade: "rgba(0,0,0,.5)" });
    DEUX.forEach((i) => {
      const x = CX + (i ? 330 : -330);
      for (let q = 3; q > 0; q--) (g.globalAlpha = 0.2), (g.fillStyle = j.tons.or), disc(g, x, 640, 62 + q * 34 * la[i]), g.fill();
      g.globalAlpha = 1;
      tete(g, j.nom(i), x, 640, 60 + 12 * la[i], { t: j.scene.t, joie: la[i] > 0.45 ? 1 : 0 });
    });
  });
  j.ecoute = (i, r) => o.lit(i, r);
  j.compte(s);
  const ok = await j.jusqua(() => force >= 1, s);
  j.compte(null);
  j.ecoute = null;
  return ok;
}
