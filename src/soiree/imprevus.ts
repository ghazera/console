// Between two rounds: tickets, a claw, balls, a power cut, a fly, a junk sale, the weather, the adverts. What comes out is a word; the evening pays.
import { chose, symbole, SYMBOLES, type Symbole } from "./choses";
import { moucheron } from "./jouets";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CARTONS, METEOS, PUBS } from "./mots-imprevus";
import type { Sort } from "./hasard";
import { autre, choisir, CX, nomDe, son } from "./outils";
import { miam } from "./pictos";
import { abs, back, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TAU, write, type G } from "./pinceau";
import { W } from "./scene";
import { tete } from "./tetes";
import type { Mode } from "./textes";

/** Without dares, their picture is somebody's turn to drink. */
const permis = (j: Jeu, l: Symbole[]): Symbole[] => (j.sansGage ? l.map((s) => (s === "gage" ? "moi" : s)) : l);
const mots = (j: Jeu, s: Symbole, i: Qui) => ({ marcel: j.mode === "nuage" ? "Marcel fume" : "Marcel boit", moi: `Pour ${nomDe(j, i)}`, autre: `Pour ${nomDe(j, autre(i))}`, bisou: "Un bisou", double: "Compte double", gage: "Un gage", rien: "Rien !" })[s];
/** What a symbol means, for the one who found it. */
const sens = (s: Symbole, i: Qui, m: Mode): Sort | null => ({ marcel: { k: "marcel", n: m === "nuage" ? 1 : 3 }, moi: { k: "un", i, n: 1 }, autre: { k: "un", i: autre(i), n: m === "nuage" ? 1 : 2 }, bisou: { k: "bisou" }, double: { k: "double" }, gage: { k: "gage" }, rien: null } as Record<Symbole, Sort | null>)[s];
const vers = (a: number, b: number, dt: number, k = 8) => lerp(a, b, 1 - exp(-dt * k));

// --- Tickets -------------------------------------------------------------------------------------------
export async function grattage(j: Jeu): Promise<Sort[]> {
  const gain = DEUX.map(() => pick(permis(j, ["marcel", "marcel", "autre", "autre", "moi", "bisou", "double", "gage", "rien"]))), p = [0, 0], fini = [false, false], cases = gain.map((s) => {
    const reste = shuffle(SYMBOLES.filter((x) => x !== s && !(j.sansGage && x === "gage")));
    return shuffle(s === "rien" ? ["rien", "rien", ...shuffle(permis(j, ["marcel", "marcel", "autre", "autre", "moi", "bisou", "gage"]))] : [s, s, s, reste[0], reste[0], reste[1], reste[1], reste[2], reste[3]]) as Symbole[];
  });
  const quand = [9e9, 9e9];
  j.scene.place = { x: 262, y: 812, k: 0.9 };
  j.tableau((g, u) => DEUX.forEach((i) => {
    const x = CX + (i ? 270 : -270), k = back(u * 1.9 - i * 0.25), v = j.temps - quand[i];
    if (k <= 0) return;
    g.save(), g.translate(x, 416), g.rotate((i ? 0.035 : -0.035) + (v > 0 && v < 0.5 ? 0.05 * sin(v * 50) : 0)), g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)", box(g, -232, -298, 480, 636, 26), g.fill();
    g.fillStyle = i ? "#2f6fb8" : "#d6336c", box(g, -240, -310, 480, 636, 26), g.fill();
    write(g, "Le Flanc’Or", 0, -252, { size: 58, color: "#ffe36b", shade: "rgba(0,0,0,.35)" });
    g.fillStyle = "#ffe9a8", box(g, -196, -200, 392, 392, 18), g.fill();
    cases[i].forEach((s, q) => {
      const cx = ((q % 3) - 1) * 126, cy = (floor(q / 3) - 1) * 126 - 4, gagne = v > 0 && s === gain[i] && s !== "rien";
      if (gagne) (g.fillStyle = "rgba(255,93,143,.3)"), disc(g, cx, cy, 58 + 4 * sin(u * 9)), g.fill();
      symbole(g, s, cx, cy, 46 * (gagne ? 1.1 + 0.08 * sin(u * 9) : 1), u);
      if (v < 0) {
        // On the wall, only the progress shows.
        const reste = clamp(1 - p[i] * 1.15 + ((q * 37) % 9) * 0.03);
        g.globalAlpha = clamp(reste * 1.6), (g.fillStyle = "#b9c0cf"), box(g, cx - 60, cy - 60, 120, 120, 10), g.fill(), (g.globalAlpha = 1);
      }
    });
    write(g, v > 0 ? mots(j, gain[i], i) : nomDe(j, i), 0, 262, { size: 50, w: 330, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.35)" });
    g.restore();
    tete(g, j.nom(i), x + (i ? 196 : -196), 706, 60, { t: j.scene.t, joie: v > 0 ? (gain[i] === "moi" || gain[i] === "rien" ? -0.8 : 1) : 0.3 });
  }));
  await j.dire(j.une("gratte"), "joie", "montre");
  j.tous((i) => ({ t: "gratte", cases: cases[i].map((s) => SYMBOLES.indexOf(s)) }));
  j.ecoute = (i, r) => {
    if (r.r !== "gratte" || fini[i]) return;
    p[i] = max(p[i], clamp(Number(r.p) || 0));
    if (!r.f) return;
    fini[i] = j.fait[i] = true, (quand[i] = j.temps);
    j.sono.jouer(gain[i] === "rien" ? "faux" : "revele", son(i));
    if (gain[i] !== "rien") j.scene.eclat(CX + (i ? 270 : -270), 400, "#ffe36b", 26, 460);
  };
  await j.jusqua(() => fini[0] && fini[1], 45);
  j.ecoute = null;
  DEUX.forEach((i) => fini[i] || ((quand[i] = j.temps), j.sono.jouer("revele", son(i))));
  j.tous((i) => ({ t: "mur", mot: mots(j, gain[i], i) }));
  j.fait = [false, false];
  await j.attendre(2);
  if (gain[0] === "rien" && gain[1] === "rien") await j.dire(j.une("gratte_rien"), "joie", "rit");
  return gain.map((s, i) => sens(s, i as Qui, j.mode)).filter((s): s is Sort => !!s);
}

// --- The claw --------------------------------------------------------------------------------------------
export async function pince(j: Jeu): Promise<Sort[]> {
  const prix = shuffle(permis(j, ["marcel", "marcel", "autre", "moi", "double", "gage", "bisou"])), betes = shuffle(["loutre", "homard", "chevre", "hibou", "meduse", "ours", "renard", "grenouille", "manchot", "cochon", "panda", "licorne", "requin", "paresseux", "raton", "lama"] as const).slice(0, 7), X0 = CX - 300, PAS = 92, toys = prix.map((s, i) => ({ s, qui: betes[i], x: X0 + 48 + i * PAS + (random() - 0.5) * 22, y: 640, a: (random() - 0.5) * 0.7, vy: 0 }));
  let qui: Qui = pick(DEUX), but = 0, x = CX, y = 150, phase: "va" | "descend" | "monte" | "porte" | "fin" = "va", pris = -1, serre = 0, lache = -1, avant = j.temps, essai = 0, gagne: Symbole | null = null, montre = 0;
  j.scene.place = { x: 232, y: 812, k: 0.84 };
  j.tableau((g, u) => {
    const T = j.temps, dt = clamp(T - avant, 0, 0.05), k = back(u * 1.7);
    avant = T;
    if (phase === "va") x = vers(x, CX + but * 285, dt, 5);
    const bras = serre;
    if (phase === "descend" && (y += dt * 330) > 548) {
      y = 548;
      serre = min(1, serre + dt * 3);
      if (serre >= 1) {
        const n = toys.map((t, i) => [abs(t.x - x), i]).sort((a, b) => a[0] - b[0])[0];
        phase = "monte";
        if (n && n[0] < 40) {
          pris = n[1];
          // Badly held, it will let go on the way.
          lache = random() < 0.16 + n[0] / 80 ? 230 + random() * 230 : -1;
          j.sono.jouer("bond");
        }
      }
    }
    if (phase === "monte" && (y -= dt * 230) <= 190) (y = 190), (phase = "porte");
    if (phase === "porte" && ((x = vers(x, CX + 372, dt, 3)), abs(x - CX - 372) < 6 || pris < 0)) phase = "fin";
    if (pris >= 0 && phase !== "fin") {
      const t = toys[pris];
      t.x = x, (t.y = y + 92), (t.a = 0.12 * sin(T * 9));
      if (lache > 0 && y < lache) (t.vy = 10), (pris = -1), j.sono.jouer("pop", { rate: 0.6 });
    }
    for (const t of toys) if (t.vy) {
      t.vy += dt * 1700, (t.y += t.vy * dt);
      if (t.y > 640) (t.y = 640), (t.vy = t.vy > 260 ? -t.vy * 0.3 : 0);
    }
    if (phase === "fin" && pris >= 0) toys[pris].y = min(706, toys[pris].y + dt * 900);
    g.save(), g.translate(CX, 460), g.scale(k, k), g.translate(-CX, -460);
    g.fillStyle = "rgba(0,0,0,.4)", box(g, CX - 420, 74, 850, 708, 40), g.fill();
    g.fillStyle = "#7a3fb8", box(g, CX - 430, 60, 860, 708, 40), g.fill();
    g.fillStyle = "#9a5bd6", box(g, CX - 430, 60, 860, 74, 40), g.fill();
    write(g, "La Pince à Marcel", CX, 100, { size: 48, color: "#ffe36b", shade: "rgba(0,0,0,.35)" });
    const fond = g.createLinearGradient(0, 140, 0, 700);
    fond.addColorStop(0, "#2a1a52"), fond.addColorStop(1, "#5a3a9c");
    g.fillStyle = fond, box(g, CX - 396, 142, 792, 552, 18), g.fill();
    for (let i = 0; i < 9; i++) (g.fillStyle = floor(u * 4 + i) % 3 ? "#ffd76a" : "#fff6c8"), disc(g, CX - 380 + i * 95, 730, 8), g.fill();
    g.fillStyle = "#1a0f33", box(g, CX + 318, 560, 108, 142, 12), g.fill();
    write(g, "Sortie", CX + 372, 724, { size: 26, color: "#ffe36b" });
    toys.forEach((t, i) => {
      if (phase === "fin" && i === pris) return;
      g.save(), g.translate(t.x, t.y), g.rotate(t.a);
      tete(g, t.qui, 0, -6, 50, { t: 1 + i, joie: 0.7 });
      symbole(g, t.s, 24, 28, 30, u);
      g.restore();
    });
    // The claw, and its cable.
    g.strokeStyle = "#d5dbea", (g.lineWidth = 8), g.beginPath(), g.moveTo(x, 142), g.lineTo(x, y), g.stroke();
    g.fillStyle = "#aab4cc", box(g, x - 34, 142, 68, 22, 6), g.fill(), box(g, x - 22, y - 8, 44, 34, 9), g.fill();
    g.lineWidth = 11, (g.lineCap = "round"), (g.strokeStyle = "#e9edf7");
    for (const s of [-1, 0, 1]) g.beginPath(), g.moveTo(x + s * 14, y + 22), g.quadraticCurveTo(x + s * lerp(66, 46, bras), y + 48, x + s * lerp(58, 22, bras), y + 92), g.stroke();
    g.strokeStyle = "rgba(255,255,255,.13)", (g.lineWidth = 26), g.beginPath(), g.moveTo(CX - 330, 170), g.lineTo(CX - 390, 420), g.stroke();
    g.restore();
    DEUX.forEach((i) => tete(g, j.nom(i), CX + (i === qui ? -330 : 20), 830, 42, { t: j.scene.t, joie: phase === "va" ? 0.4 : 0.9 }));
    write(g, "guide", CX - 226, 832, { size: 40, color: j.tons.texte }), write(g, "lâche", CX + 120, 832, { size: 40, color: j.tons.texte });
    if (gagne) {
      const q = back((T - montre) * 2.4);
      g.fillStyle = "rgba(10,4,24,.6)", g.fillRect(CX - 430, 60, 860, 708);
      tete(g, toys[pris].qui, CX, 340, 130 * q, { t: u, joie: 1 }), symbole(g, gagne, CX + 96, 430, 62 * q, u);
      write(g, mots(j, gagne, qui), CX, 590, { size: 84 * q, color: "#ffe36b", shade: "rgba(0,0,0,.5)" });
    }
  });
  await j.dire(j.une("pince"), "joie", "montre");
  for (; essai < 3 && !gagne; essai++) {
    phase = "va", (y = 190), (serre = 0), (pris = -1), (lache = -1), (but = 0);
    j.montre(qui, { t: "curseur", dit: "Guidez la pince", axe: "x" });
    j.montre(autre(qui), { t: "mur", mot: "Au bon moment…", ok: "Lâchez !" });
    let go = false;
    j.ecoute = (i, r) => {
      if (i === qui && r.r === "curseur") but = clamp(Number(r.x) || 0, -1, 1);
      if (i !== qui && r.r === "ok") go = true;
    };
    j.compte(20);
    await j.jusqua(() => go, 20);
    j.compte(null);
    j.ecoute = null;
    j.tous({ t: "mur", mot: "Ne respirez plus…" });
    j.sono.jouer("roule", { vol: 0.4 });
    phase = "descend";
    await j.jusqua(() => phase === "fin", 14);
    if (pris >= 0) (gagne = toys[pris].s), (montre = j.temps), j.sono.jouer("jackpot"), j.scene.fete(CX, 330, 80);
    else j.sono.jouer("faux");
    await j.dire(j.une(gagne ? "pince_oui" : "pince_non"), gagne ? "choc" : "joie", gagne ? "applaudit" : "rit");
    if (!gagne) qui = autre(qui);
  }
  await j.attendre(1.2);
  const s = gagne && sens(gagne, qui, j.mode);
  return s ? [s] : [];
}

// --- Balls ------------------------------------------------------------------------------------------------
export async function bille(j: Jeu): Promise<Sort[]> {
  const cases: Symbole[] = shuffle(permis(j, ["marcel", "moi", "autre", "double", "gage", "bisou", "marcel"])), L = 760, X = CX - L / 2, Y0 = 210, clous: [number, number][] = [], B = DEUX.map((i) => ({ x: 0, y: 176, vx: 0, vy: 0, etat: 0 as 0 | 1 | 2, ou: -1, i }));
  for (let r = 0; r < 7; r++) for (let q = 0; q < 8 - (r % 2); q++) clous.push([X + 54 + (r % 2 ? 47 : 0) + q * 93, Y0 + 40 + r * 56]);
  const eclat = clous.map(() => 0);
  let avant = j.temps;
  j.scene.place = { x: 232, y: 812, k: 0.84 };
  j.tableau((g, u) => {
    const dt = clamp(j.temps - avant, 0, 0.05), k = back(u * 1.8);
    avant = j.temps;
    for (const b of B) {
      if (!b.etat) (b.x = CX + sin(u * 1.5 + b.i * PI) * (L / 2 - 80)), (b.y = 176);
      else if (b.etat === 1) for (let n = 0; n < 4; n++) {
        const h = dt / 4;
        b.vy += 1150 * h, (b.x += b.vx * h), (b.y += b.vy * h);
        clous.forEach(([cx, cy], q) => {
          const d = hypot(b.x - cx, b.y - cy);
          if (d > 32) return;
          const nx = (b.x - cx) / d, ny = (b.y - cy) / d, v = b.vx * nx + b.vy * ny;
          b.x = cx + nx * 32, (b.y = cy + ny * 32);
          if (v < 0) (b.vx -= 1.55 * v * nx - (random() - 0.5) * 60), (b.vy -= 1.55 * v * ny), eclat[q] < 0.2 && j.sono.jouer("bip", { vol: 0.35, rate: 1 + (cy - Y0) / 260, pan: (b.x - CX) / 500 }), (eclat[q] = 1);
        });
        if (b.x < X + 22) (b.x = X + 22), (b.vx = abs(b.vx) * 0.6);
        if (b.x > X + L - 22) (b.x = X + L - 22), (b.vx = -abs(b.vx) * 0.6);
        // Walls between the holes.
        if (b.y > 626) {
          const w = L / 7, q = clamp(floor((b.x - X) / w), 0, 6);
          b.ou = q, (b.x = clamp(b.x, X + q * w + 26, X + (q + 1) * w - 26));
          if (b.y > 706) (b.y = 706), (b.etat = 2), j.sono.jouer("dedans", son(b.i)), j.scene.eclat(b.x, 690, "#ffe36b", 16, 320);
        }
      }
    }
    g.save(), g.translate(CX, 460), g.scale(k, k), g.translate(-CX, -460);
    g.fillStyle = "rgba(0,0,0,.4)", box(g, X - 26, 124, L + 60, 668, 36), g.fill();
    g.fillStyle = "#1c5f7a", box(g, X - 34, 110, L + 68, 668, 36), g.fill();
    g.fillStyle = "#0f3a52", box(g, X - 6, 140, L + 12, 612, 20), g.fill();
    const w = L / 7;
    cases.forEach((s, q) => {
      const la = B.some((b) => b.etat === 2 && b.ou === q);
      g.fillStyle = la ? "#ffc94d" : q % 2 ? "#23708f" : "#1b5a75", g.fillRect(X + q * w, 634, w, 114);
      symbole(g, s, X + (q + 0.5) * w, 694, 36 * (la ? 1.1 + 0.06 * sin(u * 9) : 1), u);
      if (q) (g.fillStyle = "#e9edf7"), box(g, X + q * w - 4, 620, 8, 128, 4), g.fill();
    });
    clous.forEach(([x, y], q) => {
      eclat[q] = max(0, eclat[q] - dt * 3);
      g.fillStyle = eclat[q] > 0.05 ? "#ffe36b" : "#cfe6f2", disc(g, x, y, 10 + eclat[q] * 5), g.fill();
    });
    for (const b of B) tete(g, j.nom(b.i), b.x, b.y, 23, { t: j.scene.t, joie: b.etat === 1 ? -0.8 : 0.5 });
    g.restore();
  });
  await j.dire(j.une("plinko"), "joie", "montre");
  j.tous({ t: "mur", mot: "Au bon endroit…", ok: "Lâchez !" });
  j.ecoute = (i, r) => {
    const b = B[i];
    if (r.r !== "ok" || b.etat) return;
    b.etat = 1, (b.vx = (random() - 0.5) * 60);
    j.sono.jouer("pop", son(i));
    j.montre(i, { t: "mur", mot: "Et maintenant, on prie" });
  };
  j.compte(20);
  await j.jusqua(() => B.every((b) => b.etat), 20);
  j.compte(null);
  B.forEach((b) => b.etat || ((b.etat = 1), (b.vx = 40)));
  await j.jusqua(() => B.every((b) => b.etat === 2), 14);
  j.ecoute = null;
  j.sono.jouer("revele");
  j.tous((i) => ({ t: "mur", mot: B[i].ou < 0 ? "…" : mots(j, cases[B[i].ou], i) }));
  await j.attendre(1.8);
  return B.map((b) => (b.ou < 0 ? null : sens(cases[b.ou], b.i, j.mode))).filter((s): s is Sort => !!s);
}

// --- The lights go out ---------------------------------------------------------------------------------------
export async function panne(j: Jeu): Promise<Sort[]> {
  let jus = 0, avant = j.temps, retour = -1, gresille = 0;
  const part = [0, 0], S = 26;
  const noir = (g: G, t: number) => {
    // Nothing but eyes.
    const dt = clamp(j.temps - avant, 0, 0.05);
    avant = j.temps;
    if (retour < 0) jus = max(0, jus - dt * 0.045);
    gresille = max(0, gresille - dt * 4);
    g.fillStyle = "#05020a", g.fillRect(-W, -900, W * 3, 2700);
    const oeil = (x: number, y: number, r: number, ferme: boolean, dx = 0) => {
      for (const s of [-1, 1]) (g.fillStyle = "#fff"), disc(g, x + s * r * 1.15, y, r, ferme ? 2 : r * 1.1), g.fill(), !ferme && ((g.fillStyle = "#05020a"), disc(g, x + s * r * 1.15 + dx * r * 0.45, y + r * 0.1, r * 0.45), g.fill());
    };
    oeil(j.scene.place.x + 178, 196, 32, (t * 0.4) % 1 > 0.94, sin(t * 0.9));
    DEUX.forEach((i) => oeil(CX + (i ? 270 : -50), 500 + 5 * sin(t * 3 + i), 23 + 5 * part[i], (t * 0.5 + i * 0.4) % 1 > 0.95, i ? -0.7 : 0.7));
    oeil(1560, 330, 11, sin(t * 0.7) > 0.4, -1);
    // The bulb, and what is left in the wire.
    const v = gresille > 0 ? jus * (0.35 + 0.65 * abs(sin(t * 47))) : jus * 0.25, x = CX + 110, y = 190;
    g.strokeStyle = "#2a2036", (g.lineWidth = 6), g.beginPath(), g.moveTo(x, -20), g.lineTo(x, y - 60), g.stroke();
    const h = g.createRadialGradient(x, y, 10, x, y, 90 + 420 * v);
    h.addColorStop(0, `rgba(255,225,120,${0.2 + v * 0.75})`), h.addColorStop(1, "rgba(255,225,120,0)");
    g.fillStyle = h, g.fillRect(x - 520, y - 520, 1040, 1040);
    g.fillStyle = "#6d768c", box(g, x - 20, y - 66, 40, 34, 7), g.fill(), (g.strokeStyle = "rgba(255,255,255,.5)"), (g.lineWidth = 5), disc(g, x, y + 4, 44), g.stroke();
    g.strokeStyle = `rgba(255,${150 + 90 * jus},90,${0.25 + 0.75 * min(1, v * 2)})`, (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath();
    for (let q = 0; q < 7; q++) g.lineTo(x - 18 + q * 6, y + (q % 2 ? 10 : -8));
    g.stroke();
  };
  j.tableau((g, u) => {
    if (retour >= 0) return;
    g.fillStyle = "rgba(255,255,255,.14)", box(g, CX - 260, 610, 740, 40, 20), g.fill();
    g.fillStyle = jus > 0.7 ? "#7be0a6" : "#ffc94d", box(g, CX - 254, 616, max(28, 728 * jus), 28, 14), g.fill();
    write(g, u < 3 ? "Oh." : "Secouez les téléphones !", CX + 110, 710, { size: 56, color: "#fff1d6" });
  });
  j.sono.musique(null, true);
  j.sono.jouer("coule"), j.sono.jouer("coupe");
  j.scene.noir = noir;
  j.tous({ t: "mur", mot: "…" });
  await j.attendre(1.1);
  await j.dire(j.une("panne"), "choc");
  j.tous({ t: "secoue", reste: S });
  j.ecoute = (i, r) => {
    if (r.r !== "secoue" || jus >= 1) return;
    jus = min(1, jus + 0.013), (part[i] = 1), (gresille = 1);
    DEUX.forEach((q) => (part[q] *= 0.9));
    if (random() < 0.3) j.sono.jouer("gresille", { vol: 0.5, rate: 0.8 + jus * 0.6 });
  };
  void j.dire("panne_aide.0", "choc").catch(() => 0);
  j.compte(S);
  let mot = false;
  await j.jusqua(() => {
    if (!mot && jus > 0.45 && !j.sono.parole) (mot = true), void j.dire(j.une("panne_noir"), "doute").catch(() => 0);
    return jus >= 1;
  }, S);
  j.compte(null);
  j.ecoute = null;
  const ok = jus >= 1;
  retour = j.temps;
  j.sono.jouer(ok ? "bon" : "faux");
  j.scene.noir = null;
  j.tous({ t: "mur", mot: ok ? "Lumière !" : "Tant pis" });
  if (ok) j.scene.fete(CX, 260, 60);
  await j.dire(j.une(ok ? "panne_oui" : "panne_non"), ok ? "joie" : "doute", ok ? "applaudit" : undefined);
  return ok ? [{ k: "marcel", n: j.mode === "nuage" ? 1 : 2 }] : [{ k: "gage" }];
}

// --- A fly ------------------------------------------------------------------------------------------------
export async function mouche(j: Jeu): Promise<Sort[]> {
  let chez: Qui = pick(DEUX), depuis = j.temps, vol = -9, tue: Qui | -1 = -1, sauts = 0;
  const vue = () => j.tous((i) => ({ t: "mouche", la: i === chez, vite: 0.7 + min(0.5, sauts * 0.06) })), saute = () => {
    chez = autre(chez), (vol = depuis = j.temps), sauts++;
    j.sono.jouer("avion", { vol: 0.35, rate: 2.4 });
    vue();
  };
  j.tableau((g, u) => {
    const T = j.temps, v = clamp((T - vol) / 0.45), x = (i: Qui) => CX + (i ? 300 : -300);
    write(g, tue < 0 ? "La mouche" : "Splatch !", CX, 130, { size: 92, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    DEUX.forEach((i) => {
      const la = i === chez && v >= 1;
      g.save(), g.translate(x(i), 420), g.rotate((i ? 0.05 : -0.05) + (la ? 0.02 * sin(u * 30) : 0));
      g.fillStyle = "rgba(0,0,0,.4)", box(g, -112, -206, 236, 436, 36), g.fill(), (g.fillStyle = "#17101f"), box(g, -120, -216, 236, 436, 36), g.fill(), (g.fillStyle = la ? "#7be0a6" : "#3a2a4c"), box(g, -108, -204, 212, 412, 26), g.fill();
      if (tue === i) for (let q = 0; q < 10; q++) (g.fillStyle = "#a6d94c"), disc(g, cos(q * 0.63) * 62, sin(q * 0.63) * 62, 24 - (q % 3) * 5), g.fill();
      if (la) moucheron(g, tue < 0 ? 60 * sin(u * 5) : 0, tue < 0 ? 120 * cos(u * 3.4) : 0, 52, tue < 0 ? u * 5 : 0.4, u, tue >= 0);
      g.restore();
      tete(g, j.nom(i), x(i), 706, 66, { t: j.scene.t, joie: tue === i ? 1 : tue >= 0 ? -1 : la ? -0.6 : 0.5, oeil: la ? 0 : i ? -1 : 1 });
    });
    if (v < 1) moucheron(g, lerp(x(autre(chez)), x(chez), v), 380 - 190 * sin(v * PI), 48, chez ? PI / 2 : -PI / 2, u);
  });
  await j.dire(j.une("mouche"), "choc", "montre");
  depuis = j.temps;
  vue();
  j.ecoute = (i, r) => {
    if (r.r !== "mouche" || i !== chez || tue >= 0) return;
    if (r.ok) (tue = i), j.sono.jouer("splatch", son(i));
    else if (random() < 0.45) saute();
  };
  j.compte(40);
  await j.jusqua(() => {
    if (tue < 0 && j.temps - depuis > 4.2 - min(1.8, sauts * 0.25)) saute();
    return tue >= 0;
  }, 40);
  j.compte(null);
  j.ecoute = null;
  const roi = tue as number;
  if (roi < 0) {
    j.tous({ t: "mur", mot: "Partie…" });
    await j.dire(j.une("mouche_non"), "doute");
    return [];
  }
  j.scene.fete(CX + (roi ? 300 : -300), 400, 50);
  await j.attendre(0.6);
  await j.dire(j.une("mouche_oui"), "joie", "applaudit");
  return [{ k: "un", i: autre(roi as Qui), n: 1 }];
}

// --- Three boxes ----------------------------------------------------------------------------------------------
export async function brocante(j: Jeu): Promise<Sort[]> {
  const l = [0, 1, 2].map(() => j.tire("carton", CARTONS, (x) => !j.sansGage || !["gage", "decret"].includes(x.sort))), c = l.map((k) => CARTONS[k]);
  let ouvert = -1, de = 0;
  j.scene.place = { x: 232, y: 812, k: 0.84 };
  j.tableau((g, u) => {
    write(g, ouvert < 0 ? "Vide-grenier" : c[ouvert].nom, CX, 150, { size: 86, w: 900, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    for (let i = 0; i < 3; i++) {
      const k = back(u * 2 - i * 0.25), x = CX + (i - 1) * 280, v = ouvert === i ? j.temps - de : -1, q = ouvert >= 0 && ouvert !== i ? 0.4 : 1;
      if (k <= 0) continue;
      g.save(), (g.globalAlpha = q), g.translate(x, 560), g.scale(k, k), g.rotate(v < 0 ? 0.03 * sin(u * 3 + i * 2) : 0);
      g.fillStyle = "rgba(0,0,0,.3)", disc(g, 0, 124, 140, 16), g.fill();
      g.fillStyle = "#c98f52", g.fillRect(-118, -96, 236, 216), (g.fillStyle = "#b67c40"), g.fillRect(-118, -96, 40, 216);
      g.fillStyle = "#e6c08a", g.fillRect(-14, -96, 28, v < 0 ? 216 : 0);
      if (v < 0) (g.fillStyle = "#dba768"), g.beginPath(), g.moveTo(-132, -96), g.lineTo(132, -96), g.lineTo(112, -132), g.lineTo(-112, -132), g.fill(), write(g, "?", 0, 26, { size: 130, color: "#7a4a1c" });
      else for (const s of [-1, 1]) (g.fillStyle = "#dba768"), g.beginPath(), g.moveTo(s * 118, -96), g.lineTo(s * 190, -150), g.lineTo(s * 100, -176), g.lineTo(s * 20, -96), g.fill();
      g.restore(), (g.globalAlpha = 1);
      if (v >= 0) {
        const m = { gage: "gage", marcel: "marcel", vous: "moi", double: "double", prout: "rien", decret: "gage", bisou: "bisou" }[c[i].sort] as Symbole;
        symbole(g, m, x, 420 - 40 * back(v * 2) + 6 * sin(u * 4), 92 * back(v * 2), u);
      }
      write(g, "ABC"[i], x, 740, { size: 52, color: j.tons.texte });
    }
  });
  await j.dire(j.une("brocante"), "fier", "montre");
  let r = await choisir(j, "Quel carton ? Ensemble !", ["A", "B", "C"], 25);
  if (r[0] !== r[1]) {
    await j.dire("accord.0", "doute");
    r = await choisir(j, "Le même, tous les deux", ["A", "B", "C"], 18);
  }
  if (r[0] !== r[1] || r[0] < 0) {
    j.tous({ t: "mur", mot: "Vendu à personne" });
    await j.dire(j.une("brocante_non"), "fier");
    return [];
  }
  await j.dire(j.une("marche"), "fier");
  ouvert = r[0], (de = j.temps);
  j.sono.jouer("carte"), j.sono.jouer("revele", { apres: 0.2 });
  j.scene.eclat(CX + (ouvert - 1) * 280, 440, "#ffe36b", 30, 480);
  j.tous({ t: "mur", mot: c[ouvert].nom });
  await j.dire(`carton.${l[ouvert]}`, "choc", "montre");
  const s = c[ouvert].sort;
  return [s === "marcel" ? { k: "marcel", n: j.mode === "nuage" ? 2 : 4 } : s === "vous" ? { k: "vous", n: 1 } : { k: s }];
}

// --- The weather, and the adverts --------------------------------------------------------------------------
function ecran(g: G, u: number, dedans: () => void) {
  const k = back(u * 1.8);
  g.save(), g.translate(CX + 20, 410), g.scale(k, k);
  g.strokeStyle = "#8a93a8", (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.moveTo(-40, -300), g.lineTo(-130, -390), g.moveTo(40, -300), g.lineTo(130, -390), g.stroke();
  g.fillStyle = "rgba(0,0,0,.4)", box(g, -440, -288, 900, 640, 50), g.fill(), (g.fillStyle = "#7a4a2c"), box(g, -450, -304, 900, 640, 50), g.fill(), (g.fillStyle = "#17101f"), box(g, -420, -274, 840, 580, 44), g.fill();
  box(g, -404, -258, 808, 548, 36), g.clip(), dedans();
  g.fillStyle = "rgba(255,255,255,.05)";
  for (let y = -258; y < 290; y += 12) g.fillRect(-404, y + ((u * 30) % 12), 808, 3);
  g.restore();
}
export async function meteo(j: Jeu): Promise<Sort[]> {
  const n = j.tire("meteo", METEOS), m = METEOS[n];
  j.scene.place = { x: 268, y: 812, k: 0.94 };
  j.tableau((g, u) => ecran(g, u, () => {
    const s = g.createLinearGradient(0, -258, 0, 290);
    s.addColorStop(0, m.ciel === "soleil" ? "#ff9f43" : m.ciel === "brume" ? "#7c8aa5" : "#3d6fc4"), s.addColorStop(1, m.ciel === "soleil" ? "#ffd76a" : "#9cc4f0");
    g.fillStyle = s, g.fillRect(-404, -258, 808, 548);
    // The country: a sofa.
    g.fillStyle = "#3f8f5a", box(g, -250, 40, 500, 150, 40), g.fill(), box(g, -290, 80, 90, 130, 30), g.fill(), box(g, 200, 80, 90, 130, 30), g.fill(), (g.fillStyle = "#57ad72"), box(g, -196, 116, 392, 84, 24), g.fill();
    DEUX.forEach((i) => tete(g, j.nom(i), i ? 90 : -90, 92, 52, { t: j.scene.t, joie: m.ciel === "bois" ? -0.8 : 0.7 }));
    for (let i = 0; i < 16; i++) {
      const q = (u * 0.42 + ((i * 37) % 16) / 16) % 1, x = -380 + ((i * 317) % 760) + 20 * sin(u * 2 + i), y = -250 + q * 480;
      if (m.ciel === "crevette") miam(g, "crevette", x, y, 26, u * 2 + i);
      else if (m.ciel === "chips") (g.fillStyle = "#ffcf5a"), disc(g, x, y, 24, 16, u * 2 + i), g.fill(), (g.strokeStyle = "#e0a030"), (g.lineWidth = 3), g.stroke();
      else if (m.ciel === "coussin") g.save(), g.translate(x, y), g.rotate(u * 1.6 + i), (g.fillStyle = ["#ff8fb0", "#ffd76a", "#8fe3c8"][i % 3]), box(g, -30, -24, 60, 48, 16), g.fill(), (g.fillStyle = "rgba(255,255,255,.5)"), disc(g, 0, 0, 6), g.fill(), g.restore();
      else if (m.ciel === "assiette") (g.fillStyle = "#fff"), disc(g, x, y, 28, 11 + 15 * abs(sin(u * 3 + i)), 0.3), g.fill(), (g.fillStyle = "#c9d6ea"), disc(g, x, y, 17, 6 + 9 * abs(sin(u * 3 + i)), 0.3), g.fill();
      else if (m.ciel === "miette") for (let a = 0; a < 3; a++) (g.fillStyle = a ? "#f2b85a" : "#d08a34"), disc(g, x + a * 23 - 20, y + ((a * 47) % 60), 5 + ((i + a) % 3) * 2), g.fill();
      else if (m.ciel === "coeur") symbole(g, "bisou", x, 250 - q * 480, 24, u);
      else if (m.ciel === "neige") (g.fillStyle = "#fff"), disc(g, x, y, 7 + (i % 3) * 3), g.fill();
      else if (m.ciel === "bois") write(g, "z", x, 200 - q * 420, { size: 40 + (i % 3) * 14, color: "#fff" });
      else if (m.ciel === "vent" || m.ciel === "brume") (g.strokeStyle = m.ciel === "vent" ? "rgba(214,240,150,.8)" : "rgba(255,255,255,.4)"), (g.lineWidth = m.ciel === "vent" ? 8 : 34), (g.lineCap = "round"), g.beginPath(), g.moveTo(-460 + q * 900, -200 + (i % 8) * 56), g.quadraticCurveTo(-400 + q * 900, -230 + (i % 8) * 56, -330 + q * 900, -200 + (i % 8) * 56), g.stroke();
      else {
        g.save(), g.translate(-240, -140), g.rotate(u * 0.5 + (i / 16) * TAU), (g.fillStyle = "#fff2a8"), g.fillRect(80, -7, 46, 14), g.restore();
        if (!i) (g.fillStyle = "#fff2a8"), disc(g, -240, -140, 66), g.fill();
      }
    }
    g.fillStyle = "rgba(20,14,50,.82)", g.fillRect(-404, 216, 808, 74), write(g, m.titre, 0, 254, { size: 46, w: 760, rows: 1, color: "#ffe36b" });
  }));
  j.sono.jouer("bip"), j.sono.jouer("bip", { apres: 0.25 }), j.sono.jouer("biiip", { apres: 0.5, vol: 0.4 });
  j.tous({ t: "mur", mot: "La météo", non: "Zapper" });
  await j.dire(`meteo.${n}`, "fier", "montre");
  await j.attendre(1.2);
  return [];
}
export async function pub(j: Jeu): Promise<Sort[]> {
  const n = j.tire("pub", PUBS), p = PUBS[n];
  j.scene.place = { x: 268, y: 812, k: 0.94 };
  j.tableau((g, u) => ecran(g, u, () => {
    g.fillStyle = "#ff5d8f", g.fillRect(-404, -258, 808, 548);
    g.fillStyle = "#ff86ad";
    for (let i = 0; i < 12; i++) g.save(), g.rotate((i / 12) * TAU + u * 0.25), g.beginPath(), g.moveTo(0, 0), g.lineTo(700, -90), g.lineTo(700, 90), g.fill(), g.restore();
    const z = 1 + 0.05 * sin(u * 6);
    g.save(), g.translate(-90, -10), g.scale(z, z), g.rotate(0.06 * sin(u * 3));
    produit(g, p.objet, u, j), g.restore();
    write(g, p.nom, 0, 226, { size: 76, w: 760, rows: 1, color: "#fff6e2", shade: "rgba(90,0,40,.6)" });
    const q = back(u * 2 - 2.4);
    if (q > 0) {
      g.save(), g.translate(235, -84), g.rotate(0.14 + 0.05 * sin(u * 8)), g.scale(q, q), (g.fillStyle = "#ffe36b"), g.beginPath();
      for (let i = 0; i < 24; i++) g.lineTo(cos((i / 24) * TAU) * (i % 2 ? 104 : 132), sin((i / 24) * TAU) * (i % 2 ? 104 : 132));
      g.fill(), write(g, p.prix, 0, 4, { w: 180, size: 54, rows: 2, color: "#b3123f" }), g.restore();
    }
  }));
  j.sono.jouer("revele"), j.sono.jouer("piece", { apres: 1.6 });
  j.tous({ t: "mur", mot: "La pub", non: "Zapper" });
  await j.dire(`pub.${n}`, "fier", "montre");
  await j.attendre(1.2);
  return [];
}
function produit(g: G, k: (typeof PUBS)[number]["objet"], t: number, j: Jeu) {
  const f = (c: string, x: number, y: number, rx: number, ry = rx, a = 0) => ((g.fillStyle = c), disc(g, x, y, rx, ry, a), g.fill()), b = (c: string, x: number, y: number, w: number, h: number, r = 12) => ((g.fillStyle = c), box(g, x, y, w, h, r), g.fill());
  if (k === "telecommande") return chose(g, "telecommande", 0, 0, 150, t);
  if (k === "spray") {
    b("#fff1d6", -52, -80, 104, 200, 22), b("#e0a836", -52, -6, 104, 70, 0), b("#c9d2e6", -26, -126, 52, 48, 8), f("#d99b3c", 0, 28, 34, 22), f("#7a3f12", 0, 14, 34, 9);
    for (let i = 0; i < 7; i++) g.globalAlpha = 0.7 - ((t * 1.4 + i / 7) % 1) * 0.7, f("#ffe9a8", 40 + ((t * 1.4 + i / 7) % 1) * 170, -108 + (i - 3) * 14 * ((t * 1.4 + i / 7) % 1), 9 + ((t * 1.4 + i / 7) % 1) * 18);
    g.globalAlpha = 1;
  } else if (k === "crevette") {
    miam(g, "crevette", -10, 30, 118, 0.2 * sin(t * 3));
    // A wireless prawn still looks for its network.
    g.strokeStyle = "#fff", g.lineCap = "round", g.lineWidth = 13;
    for (let i = 0; i < 3; i++) (g.globalAlpha = (t * 1.6) % 4 > i ? 1 : 0.25), g.beginPath(), g.arc(-10, -96, 26 + i * 27, -PI * 0.78, -PI * 0.22), g.stroke();
    g.globalAlpha = 1;
  } else if (k === "flacon") {
    b("#c9823f", -24, -142, 48, 44, 8), b("rgba(255,255,255,.45)", -22, -104, 44, 50, 6), b("rgba(255,255,255,.45)", -84, -62, 168, 192, 44), b("#a56bff", -72, -10 + 5 * sin(t * 3), 144, 128, 34), b("#fff6e2", -70, 8, 140, 70, 10), write(g, "PAS MOI", 0, 45, { size: 32, w: 124, rows: 1, color: "#5a2d8c" });
    for (let i = 0; i < 4; i++) f("rgba(255,255,255,.6)", -40 + i * 26, 96 - ((t * 40 + i * 31) % 90), 5 + (i % 2) * 3);
  } else if (k === "pull") {
    b("#2ec4a6", -168, -46, 336, 172, 40), b("#28b092", -226, -30, 84, 140, 34), b("#28b092", 142, -30, 84, 140, 34), b("#fff6e2", -168, 30, 336, 26, 0), b("#ff5d8f", -168, 62, 336, 14, 0);
    DEUX.forEach((i) => (b("#28b092", (i ? 72 : -72) - 40, -66, 80, 32, 14), tete(g, j.nom(i), i ? 72 : -72, -112 + 5 * sin(t * 4 + i * 2), 66, { t, joie: i ? -0.3 : 0.6, oeil: i ? -1 : 1, rond: false })));
  } else if (k === "reveil") {
    const q = 5 * sin(t * 30) * ((t % 2.4) < 0.4 ? 1 : 0);
    f("#ffb02e", -66 + q, -92, 36, 28, -0.6), f("#ffb02e", 66 + q, -92, 36, 28, 0.6), b("#8a93a8", -74, 88, 30, 44, 10), b("#8a93a8", 44, 88, 30, 44, 10), f("#ff5d8f", q, 8, 116), f("#fff6e2", q, 8, 94);
    f("#2b1230", -32 + q, -8, 10, 13), f("#2b1230", 32 + q, -8, 10, 13), f("rgba(255,93,143,.5)", -56 + q, 26, 17, 10), f("rgba(255,93,143,.5)", 56 + q, 26, 17, 10);
    (g.strokeStyle = "#2b1230"), (g.lineWidth = 7), (g.lineCap = "round"), g.beginPath(), g.arc(q, 58, 20, PI * 1.15, PI * 1.85), g.stroke(), f("#6cc8ff", 88 + q, -36 + ((t * 30) % 40), 8, 12), write(g, "pardon", -186, -92, { size: 38, color: "#fff" });
  } else if (k === "canape") b("#3a5fb8", -170, -70, 340, 130, 40), b("#5279d6", -150, 0, 300, 80, 24), b("#3a5fb8", -200, -20, 70, 120, 30), b("#3a5fb8", 130, -20, 70, 120, 30), f("#fff", -40, -30, 17), f("#fff", 40, -30, 17), f("#2b1230", -36 + 6 * sin(t), -28, 8), f("#2b1230", 44 + 6 * sin(t), -28, 8), b("#2b1230", -50, 20, 100, 26, 13);
  else if (k === "tong") for (const s of [-1, 1]) {
    g.save(), g.translate(s * 74, 0), g.rotate(s * 0.16), f("#2ec4a6", 0, 0, 56, 118), f("#46dcbf", 0, 0, 44, 104), (g.strokeStyle = "#fff"), (g.lineWidth = 16), (g.lineCap = "round"), g.beginPath(), g.moveTo(-40, 4), g.quadraticCurveTo(-10, -20, 0, -58), g.quadraticCurveTo(10, -20, 40, 4), g.stroke();
    for (let i = 0; i < 8; i++) f("#fff", cos(i) * 40, 96 + sin(i * 2) * 10, 14);
    g.restore();
  } else if (k === "nuage") b("#8a93a8", -120, -34, 200, 68, 16), b("#6d768c", 60, -22, 70, 44, 8), symbole(g, "rien", -150, 0, 46), write(g, "chut", 130, -80, { size: 56, color: "#fff" });
  else if (k === "corne") b("#fff6e2", -160, -60, 210, 130, 12), b("#c9823f", 50, -20, 110, 90, 12), f("#2b1230", -100, 78, 30), f("#2b1230", 100, 78, 30), f("#8a93a8", -100, 78, 13), f("#8a93a8", 100, 78, 13), (g.strokeStyle = "#8a5132"), (g.lineWidth = 16), (g.lineCap = "round"), g.beginPath(), g.moveTo(-100, 0), g.quadraticCurveTo(-140, -10, -126, -42), g.moveTo(-20, 0), g.quadraticCurveTo(20, -10, 6, -42), g.stroke(), f("#8a5132", -60, 14, 42, 38);
  else if (k === "eau") b("rgba(255,255,255,.35)", -70, -110, 140, 230, 18), b("#5cc9ff", -60, -40 + 6 * sin(t * 3), 120, 150, 14), f("rgba(255,255,255,.7)", -24, 40, 8), f("rgba(255,255,255,.7)", 20, 10, 11);
  else b("#fff", -92, -30, 184, 120, 26), b("#a56bff", -100, -76, 200, 56, 18), f("#fff", 0, -92, 60 + 4 * sin(t * 4), 24), f("#fff", 0, -118, 34, 20), write(g, "LUNDI", 0, 32, { size: 50, color: "#a56bff" }), (g.strokeStyle = "#ff2f48"), (g.lineWidth = 11), g.beginPath(), g.moveTo(-82, 62), g.lineTo(82, 0), g.stroke();
}
/** "Kiss": said, done, and applauded. */
export async function bisou(j: Jeu) {
  let ok = false;
  j.tableau((g, u) => {
    symbole(g, "bisou", CX, 380, 150 + 10 * sin(u * 5), u);
    DEUX.forEach((i) => tete(g, j.nom(i), CX + (i ? 1 : -1) * lerp(330, 118, smooth(u * 0.5)), 420, 104, { t: j.scene.t, joie: 1, oeil: i ? -1 : 1, rond: false }));
    write(g, "Un bisou !", CX, 660, { size: 120, color: j.tons.vif, shade: "rgba(0,0,0,.45)" });
  });
  j.tous({ t: "mur", mot: "Allez…", ok: "C’est fait" });
  j.sono.jouer("coeur");
  j.ecoute = (_, r) => r.r === "ok" && (ok = true);
  await j.jusqua(() => ok, 60);
  j.ecoute = null;
  j.sono.jouer("applaudit", { vol: 0.6 });
  j.scene.fete(CX, 330, 60);
  await j.attendre(1);
}
