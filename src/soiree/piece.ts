// A coin on a sheet of paper, over a glass. Everybody burns a hole; the last hole is one too many.
import type { Place } from "./cartouches";
import { Estrade, Gouttes, INK, pave, rond } from "./estrade";
import { sort } from "./envoi";
import { ORDRE_TABLE } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { PLAFOND, unite } from "./mises";
import { deNom, maj, nomDe, son } from "./outils";
import { DEFIS, gagnant, MATIERES, Papier, type Defi, type Trou } from "./papier-feu";
import { CREUX, feu, monnaie, PLAT, Rendu, verreDevant, verreFond } from "./papier-dessin";
import { annonce, bouffee, dessous, dessus, mouche, pattes, rappel, souffle } from "./piece-evts-dessin";
import { Bazar, EVTS, LISTE_EVTS, possibles, type Evt } from "./piece-evts";
import { back, clamp, cos, exp, lerp, max, min, pick, random, shuffle, sin, smooth, sqrt, write, type G } from "./pinceau";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

const X = 800, Y = 432, R = 410;
/** Said elsewhere, and just as true here. */
const DEJA: Partial<Record<Evt, string>> = { pattes: "piece_tremble.0", eternue: "pile_penche.1", glacon: "ajout.0", fugue: "service_feu.0", pansement: "look_7.6" };
/** Across, in millimetres, for a sheet of eight centimetres. */
const mm = (t: Trou) => (80 * sqrt(t.aire / 1000)).toFixed(1).replace(".", ",") + " mm";
export async function piece(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const mat = pick(MATIERES), p = new Papier(mat), rendu = new Rendu(p), gouttes = new Gouttes(), fume = j.mode === "nuage", outil = fume ? ("joint" as const) : j.mode === "verre" ? ("allumette" as const) : ("encens" as const);
  const eau = { verre: "#c98a2a", nuage: "#4a7a52", eau: "#3a8fc4" }[j.mode];
  // Never twice the same sheet: it does not say how much it holds.
  p.poids = 0.54 + 0.2 * random();
  let lourd = p.poids;
  let main = { x: 0.6, y: 0.2, b: false }, bout = { x: 0.6, y: -1.6, h: 260 }, tour: Place | -1 = -1, tenu = 0, reste = 9, quoi: Defi = "petit", pieces = 1, pot = 1, noir = 0, nuit = false, secousse = 0, chute = -1, zoom = 0, tension = 0, bat = 0, tangue = 0, acc = 0, brulant = false;
  /** A joint burns slower than a match. */
  const frein = outil === "allumette" ? 1 : 0.86;
  let trous: ({ aire: number; relie: number; pres: number; x: number; y: number } | null)[] = [null, null, null], montre = -1, bandeau = "", bandeDe = -9;
  // What happens without being asked.
  const b = new Bazar(p), eux = { x: 0, y: 0, b: false }, bouffees: { de: number; cote: number }[] = [];
  let evt: Evt | null = null, evtDe = -9, dure: Evt | null = null, dernier: Evt | null = null, sage = 0, face = 0, saute = -9, colle: { x: number; y: number; a: number; de: number } | null = null;
  const sol = (x: number, y: number) => ({ x: X + R * x, y: Y + R * PLAT * y - R * CREUX * hauteur(p, x, y) });
  const gagnes = [0, 0, 0], defiDe = { q: "" as string, de: -9 };
  j.sono.musique("braise");
  const e = new Estrade(j, salle, "#e8c89a", (g, d, t) => {
    const now = j.temps;
    // --- What happens ---
    acc = min(0.05, acc + d);
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      if (tour >= 0) {
        const tremble = 0.004 + 0.012 * tenu * 0.35 + (tour < 2 ? 0.006 * j.sono.niveau : 0), air = b.air, envers = dure === "miroir" ? -1 : 1, mx = envers * main.x + air.x, my = (dure === "mains" ? eux.y : main.y) + air.y, ml = max(1, Math.hypot(mx, my) / 0.95), k = brulant ? 0.16 : 0.24;
        tangue += 1 / 60;
        bout.x = lerp(bout.x, mx / ml + tremble * sin(tangue * 7.3) + tremble * 0.6 * sin(tangue * 17), k), (bout.y = lerp(bout.y, my / ml + tremble * cos(tangue * 6.1) + tremble * 0.6 * sin(tangue * 13), k));
        const bas = main.b && (dure !== "mains" || eux.b) && reste > 0 && !p.piece.tombe;
        bout.h = lerp(bout.h, bas ? 0 : 58, bas ? 0.35 : 0.16);
        brulant = bas && bout.h < 9;
        if (brulant) {
          (tenu += 1 / 60), outil === "allumette" && (reste -= 1 / 60);
          // What has been added is felt while somebody burns: it is always one hole too many.
          (p.poids = min(lourd, p.poids + 0.1 / 60)), p.brule(bout.x, bout.y, tenu * frein, 1 / 60);
        } else if (!bas) tenu = 0;
      } else bout.h = lerp(bout.h, 420, 0.06), (brulant = false);
      b.pas(1 / 60, brulant ? bout : null, tour >= 0 && main.b && bout.h < 30), p.pas(1 / 60);
      for (const f of b.faits.splice(0)) f === "meche" ? (j.sono.jouer("meche", { vol: 0.8 }), j.sono.jouer("flambe", { vol: 0.5 }), e.dit("piece_ev_meche", "choc")) : f === "cuite" ? (j.sono.jouer("brule", { vol: 0.9 }), j.sono.jouer("splatch", { vol: 0.35 }), e.crie("Grillée !", "#ffb347")) : f === "eteinte" ? j.sono.jouer("eteint", { vol: 0.7 }) : f === "arrivee" ? j.sono.jouer("pose", { vol: 0.6 }) : 0;
    }
    tension = lerp(tension, p.piece.tombe ? 0 : p.tension, 0.08);
    if (p.piece.tombe && chute < 0) (chute = now), (secousse = 1), j.sono.jouer("dechire"), j.sono.jouer("piece_verre", { apres: 0.22 }), salle.secoue(2);
    secousse *= exp(-d * 5), (noir = lerp(noir, nuit ? 1 : 0, 1 - exp(-d * 5)));
    // --- What is seen ---
    const fond = g.createRadialGradient(X - 160, 240, 60, X, 470, 980);
    fond.addColorStop(0, "#6a3a30"), fond.addColorStop(0.45, "#38202c"), fond.addColorStop(1, "#130a16");
    g.fillStyle = fond, g.fillRect(0, 0, 1600, 900);
    zoom = lerp(zoom, brulant || montre >= 0 ? 1 : 0, 1 - exp(-d * 2.4));
    const zx = X + R * bout.x, zy = Y + R * PLAT * bout.y, k = 1 + 0.13 * zoom;
    g.save();
    g.translate(lerp(X, zx, 0.5), lerp(Y, zy, 0.5)), g.scale(k, k), g.translate(-lerp(X, zx, 0.5) + secousse * 14 * sin(now * 70), -lerp(Y, zy, 0.5) + secousse * 10 * cos(now * 63));
    g.fillStyle = "rgba(0,0,0,.42)", g.beginPath(), g.ellipse(X + 40, Y + R * 0.98, R * 1.12, R * 0.5, 0, 0, 7), g.fill();
    const u = chute < 0 ? -1 : now - chute, eclab = u > 0.2 ? exp(-(u - 0.2) * 1.6) : 0;
    verreFond(g, X, Y, R, t, eau, eclab);
    if (u >= 0) {
      // It turns over, once, and the glass takes it.
      const f = min(1, u / 0.32), q = p.piece;
      if (u < 1.6) g.globalAlpha = u > 0.32 ? max(0, 1 - (u - 0.32) * 1.1) * 0.7 : 1, monnaie(g, X, Y, R, { ...q, z: q.z - 0.62 * f * f - max(0, u - 0.32) * 0.1, ax: q.ax + 1.2 * f, r: q.r * (1 - 0.16 * f) }, pieces, u * 5), (g.globalAlpha = 1);
      if (u > 0.2 && u - d <= 0.2) gouttes.jette(X + R * q.x, Y + 40, [eau, "#fff", eau], 46, 900);
    }
    rendu.draw(g, X, Y, R, now), dessous(g, b, sol);
    verreDevant(g, X, Y, R, eau, mat);
    if (u < 0) {
      const w = clamp((now - saute) / 0.5), q = p.piece, s = sol(q.x, q.y), L = b.pattes;
      if (L) pattes(g, X + R * q.x, Y + R * PLAT * q.y - R * CREUX * q.z, R * q.r, t, L.u, L.x > q.x ? 1 : -1);
      monnaie(g, X, Y, R, w < 1 || L ? { ...q, z: q.z + (w < 1 ? 0.3 * sin(w * 3.14) : 0) + (L ? 0.035 + 0.012 * sin(t * 34) : 0) } : q, pieces, w < 1 ? w * 6.28 : 0);
      if (b.mouche?.assise) mouche(g, s.x + 16, Y + R * PLAT * q.y - R * CREUX * q.z - pieces * 15 - 12, 1, 0.5, t, false);
    }
    dessus(g, b, sol, t);
    gouttes.draw(g, d);
    // The holes that count, and what each measures.
    if (montre >= 0) trous.forEach((h, i) => {
      if (!h) return;
      const q = back((now - montre) * 2.6 - i * 0.35);
      if (q <= 0) return;
      const hx = X + R * h.x, hy = Y + R * PLAT * h.y + R * CREUX * 0.06, dx = i === 0 ? -1 : i === 1 ? 1 : 0, ex = hx + dx * 150, ey = hy - 96 - (dx ? 0 : 40);
      g.strokeStyle = "#fff6e2", (g.lineWidth = 4), g.beginPath(), g.moveTo(hx, hy), g.lineTo(ex, ey), g.stroke();
      g.save(), g.translate(ex, ey), g.scale(q, q), pave(g, INK, -112, -32, 224, 64, 32), e.tete(g, i as Place, -84, 0, 34, 0.5), write(g, h.aire < 0 ? "—" : mm(h as Trou), 28, 2, { size: 40, color: "#ffe36b" }), g.restore();
    });
    if (colle) { const s = sol(colle.x, colle.y); g.save(), g.translate(s.x, s.y - 26 + 5 * sin(t * 4)), g.transform(1, 0, 0, PLAT, 0, 0), g.rotate(colle.a), (g.globalAlpha = 0.92), pave(g, "rgba(20,8,20,.3)", -R * 0.21 + 10, -R * 0.085 + 34, R * 0.42, R * 0.17, R * 0.06), pave(g, "#e9b487", -R * 0.21, -R * 0.085, R * 0.42, R * 0.17, R * 0.06), pave(g, "#f8e4d0", -R * 0.075, -R * 0.085, R * 0.15, R * 0.17, 4), g.restore(); }
    if (bout.h < 400) feu(g, outil, X + R * bout.x, Y + R * PLAT * bout.y - R * CREUX * hauteur(p, bout.x, bout.y), bout.h, t, { bas: brulant, reste: clamp(reste / 9), cote: bout.x > 0.1 ? -1 : 1 });
    for (const q of bouffees) bouffee(g, now - q.de, q.cote, X + R * bout.x, Y + R * PLAT * bout.y);
    g.restore();
    if (b.vent) souffle(g, b.vent.a, b.vent.f, t);
    // Dark, but for what burns.
    if (noir > 0.02) {
      const lx = X + R * bout.x, ly = Y + R * PLAT * bout.y, l = g.createRadialGradient(lx, ly, 20, lx, ly, brulant ? 300 : 210);
      l.addColorStop(0, `rgba(10,4,12,${0.12 * noir})`), l.addColorStop(0.5, `rgba(10,4,12,${0.78 * noir})`), l.addColorStop(1, `rgba(8,3,10,${0.965 * noir})`);
      g.fillStyle = l, g.fillRect(0, 0, 1600, 900);
      const o = g.createRadialGradient(lx, ly, 0, lx, ly, 260);
      o.addColorStop(0, `rgba(255,140,50,${0.3 * noir})`), o.addColorStop(1, "rgba(255,110,30,0)"), (g.globalCompositeOperation = "overlay"), (g.fillStyle = o), g.fillRect(lx - 260, ly - 260, 520, 520), (g.globalCompositeOperation = "source-over");
    }
    // The closer it is, the louder the heart.
    if (tension > 0.55) {
      const q = (tension - 0.55) / 0.45;
      if (now - bat > lerp(1.1, 0.5, q)) (bat = now), j.sono.jouer("coeur", { vol: 0.3 + 0.6 * q });
      const a = q * (0.34 + 0.3 * exp(-(now - bat) * 5)), l = g.createRadialGradient(X, 450, 420, X, 450, 960);
      l.addColorStop(0, "rgba(180,10,30,0)"), l.addColorStop(1, `rgba(160,8,30,${a})`);
      g.fillStyle = l, g.fillRect(0, 0, 1600, 900);
    }
    // --- Who, what, how much ---
    ORDRE_TABLE.forEach((q) => {
      const [x, y] = q === 0 ? [128, 760] : q === 1 ? [1472, 760] : [128, 128], actif = tour === q, r = 74 + (actif ? 10 + 3 * sin(t * 5) : 0);
      if (actif) rond(g, `rgba(255,190,80,${0.34 + 0.12 * sin(t * 6)})`, x, y, r * 1.3);
      e.tete(g, q, x, y, r, chute >= 0 ? (perdant === q ? -1 : 0.9) : actif && tension > 0.6 ? -0.4 : 0.35);
      for (let i = 0; i < gagnes[q]; i++) rond(g, "#8a5d1a", x - 40 + i * 26, y + r + 18, 13), rond(g, "#ffd35a", x - 41 + i * 26, y + r + 16, 11);
    });
    const v = back((now - defiDe.de) * 2.4);
    if (defiDe.q && v > 0) g.save(), g.translate(1384, 196), g.scale(max(0.01, v), max(0.01, v)), g.rotate(0.03), pave(g, "#c2263c", -176, -66, 352, 132, 22), write(g, DEFIS[defiDe.q as Defi].mot, 0, -16, { size: 50, w: 330, rows: 1, color: "#fff6e2" }), write(g, DEFIS[defiDe.q as Defi].dit, 0, 34, { size: 25, w: 330, rows: 1, color: "#ffd9a0", family: "'Archivo Variable', sans-serif", weight: 700 }), g.restore();
    if (dure) rappel(g, dure, now - evtDe - 2, t);
    // His own head, larger than the glass, and what comes out of it.
    if (face > 0) { const q = now - face, k = q < 1.7 ? smooth(q * 1.6) : 1 - smooth((q - 2.3) * 2), ah = clamp((q - 0.5) / 1.1), tchi = q > 1.7 ? exp(-(q - 1.7) * 6) : 0; if (q > 3) face = 0; else g.save(), g.translate(lerp(-260, 230, k) - 70 * ah * (q < 1.7 ? 1 : 0) + 150 * tchi, 520 - 30 * ah * (q < 1.7 ? 1 : 0)), g.rotate(-0.34 * ah * (q < 1.7 ? 1 : 0) + 0.5 * tchi), e.tete(g, 2, 0, 0, 190, q < 1.7 ? -0.5 : -1), g.restore(); }
    // The pot.
    g.save(), g.translate(1384, 322), pave(g, "rgba(18,8,20,.82)", -132, -42, 264, 84, 42), write(g, `Pot : ${pot}`, 0, 2, { size: 46 + 10 * exp(-(now - potDe) * 4), color: "#ffe36b" }), g.restore();
    if (evt) annonce(g, evt, now - evtDe, t);
    const w = now - bandeDe;
    if (bandeau && w < 1.9) (g.globalAlpha = smooth(w * 5) * (1 - smooth((w - 1.5) / 0.4))), write(g, bandeau, X, 96, { size: 54, w: 900, rows: 1, color: "#fff6e2", shade: "rgba(0,0,0,.7)" }), (g.globalAlpha = 1);
  });
  let perdant: Place = 2, potDe = -9, ordre = [0, 1, 2].map((i) => ((premier + i) % 3) as Place), fini = false, n = 0;
  const nom = (q: Place) => salle.nom(q), dis = (mot: string) => ((bandeau = mot), (bandeDe = j.temps));
  const vue = (i: Qui, s: number) => ({ t: "braise" as const, tour: tour === i, dit: DEFIS[quoi].dit, qui: tour < 0 ? "Regardez le mur" : `${maj(nom(tour as Place))} brûle…`, trous: p.resume(), piece: [Math.round(p.piece.x * 100) / 100, Math.round(p.piece.y * 100) / 100] as [number, number], outil, noir: quoi === "noir", reste: s, ...(b.poudre.length ? { poudre: b.poudre.filter((q, k) => q.f === 0 && k % 2 === 0).map((q) => [Math.round(q.x * 100) / 100, Math.round(q.y * 100) / 100] as [number, number]) } : {}) });
  j.temoin = () => ({ jeu: "piece", tour, quoi, pot, tension: p.tension, piece: { ...p.piece }, trous: p.trous(), conseil: tour >= 0 && tour < 2 ? conseil : null, brulant, mat: mat.id, n, evt, dure, mouche: b.mouche, fugue: b.fugue, poudre: b.poudre.length, glacon: b.glacon, joue: (x: Evt) => void (voulu = x), brise: (x: number) => p.allume(x, 0.3 * x, 0.12) });
  let voulu: Evt | null = null;
  let conseil: { x: number; y: number; s: number } | null = null;
  if (mat.id !== "mouchoir" && mat.id !== "sopalin") e.dit(`piece_${mat.id === "nappe" ? "nappe" : mat.id}`, "fier");
  else e.dit("piece_papier", "fier");
  await j.attendre(1.4);
  /** Something comes in: chosen, said, and, when it does not last, played. False: the coin fell. */
  const arrive = async (q: Place, peut: boolean): Promise<boolean> => {
    evt = dure = null;
    const l = possibles(b, q, { noir: quoi === "noir", paie: !fume && maison.libre(), trous: p.trous() }).filter((x) => x !== dernier);
    if (!voulu && (!peut || (random() > 0.62 && sage < 1))) return void sage++, true;
    let c = voulu ?? (l.includes("pansement") && p.tension > 0.6 && random() < 0.5 ? ("pansement" as const) : LISTE_EVTS[j.tire("piece.evts", LISTE_EVTS, (x) => l.includes(x))]);
    voulu = null;
    if (!c || !({ poudre: () => b.trace(), glacon: () => b.glace(), pattes: () => b.marche(), fugue: () => b.sauve(j.camps ? j.gens.length : 2) } as Partial<Record<Evt, () => boolean>>)[c]?.() && ["poudre", "glacon", "pattes", "fugue"].includes(c)) c = "vent";
    // It waits until it has been announced.
    const garde = { fugue: b.fugue, pattes: b.pattes, glacon: b.glacon };
    c === "fugue" ? (b.fugue = null) : c === "pattes" ? (b.pattes = null) : c === "glacon" && (b.glacon = null);
    (sage = 0), (dernier = evt = c), (evtDe = j.temps), j.sono.jouer("suspense_coup", { vol: 0.55 }), j.sono.jouer("glisse", { vol: 0.4 });
    DEUX.forEach((i) => j.montre(i, { t: "mur", mot: EVTS[c].mot }));
    await e.silence(2), e.dit(DEJA[c] ?? `piece_ev_${c}`, c === "fugue" || c === "eternue" ? "choc" : "fier");
    await j.attendre(2.05);
    if (chute >= 0) return (perdant = 2), false;
    if (EVTS[c].tour) return (dure = c), c === "vent" ? b.leve() : c === "mouche" && b.invite(), c === "pari" && (await mise(q as Qui)), true;
    if (c === "glacon") (b.glacon = garde.glacon), await j.attendre(0.4), j.sono.jouer("glacon", { vol: 0.9 }), (secousse = 0.4), await j.attendre(1.1);
    else if (c === "poudre") j.sono.jouer("crayon_mur", { vol: 0.4 }), await j.attendre(0.6);
    else if (c === "pattes") {
      b.pattes = garde.pattes, j.sono.jouer("piece");
      let pas = 0;
      await j.jusqua(() => { if (b.pattes && b.pattes.u > 0.9 && j.temps - pas > 0.13) (pas = j.temps), j.sono.jouer("piecette", { vol: 0.16, rate: 1.5 + 0.3 * random() }); return !b.pattes || chute >= 0; }, 7);
      await j.attendre(0.5);
    } else if (c === "eternue") {
      face = j.temps, j.sono.jouer("renifle", { vol: 0.8, rate: 1.7, apres: 0.2 }), await j.attendre(1.7);
      j.sono.jouer("spray", { vol: 0.9 }), j.sono.jouer("coup_air", { vol: 0.8 }), salle.secoue(1.4), (secousse = 1), (saute = j.temps), b.atchoum(), DEUX.forEach((i) => j.signe(i, "toc"));
      for (let k = 0; k < 4; k++) gouttes.jette(X - 260 + k * 170, Y - 40, ["#d9f3ff", "#ffffff"], 12, 620);
      await j.attendre(0.45), j.sono.jouer("piece"), await j.attendre(0.9), await e.silence(2), e.dit("pardon.1", "doute"), await j.attendre(0.5);
    } else if (c === "fugue") {
      b.fugue = garde.fugue, j.sono.jouer("allumette", { vol: 0.5 });
      DEUX.forEach((i) => j.montre(i, { ...vue(i, 7), qui: "Soufflez dessus !", souffle: 99 }));
      let bruit = 0;
      j.ecoute = (i, r) => { if (r.r !== "vent" || !b.fugue) return; b.souffle(); if (j.temps - bruit > 0.16) (bruit = j.temps), j.sono.jouer("coup_air", { vol: 0.4, ...son(i), rate: 1.5 + 0.5 * random() }), bouffees.push({ de: j.temps, cote: i ? 1 : -1 }), bouffees.length > 4 && bouffees.shift(); };
      bout.h = 400;
      await j.jusqua(() => !b.fugue || !!b.fugue.eteinte || chute >= 0, 8), (j.ecoute = null);
      chute < 0 && (dis("Éteinte !"), e.dit("quitte_oui.1", "fier")), await j.attendre(1);
    } else if (c === "pansement") {
      const i = (gagnes[0] === gagnes[1] ? (q < 2 ? q : Math.floor(random() * 2)) : gagnes[0] < gagnes[1] ? 0 : 1) as Qui;
      let pose: { x: number; y: number } | null = null;
      j.montre(i, { ...vue(i, 15), tour: true, dit: "Rebouchez un trou", pose: true }), j.montre((1 - i) as Qui, { t: "mur", mot: `${maj(nom(i))} a le pansement` });
      let vise = { x: 0.5, y: 0.4 };
      j.ecoute = (k, r) => { if (k !== i || r.r !== "braise" || pose || !Number.isFinite(r.x + r.y)) return; const l = max(1, Math.hypot(r.x, r.y) / 0.9); vise = { x: r.x / l, y: r.y / l }; colle = { ...vise, a: colle?.a ?? 0, de: -1 }; if (r.b) pose = vise; };
      colle = { ...vise, a: random() - 0.5, de: -1 }, j.compte(15), await j.jusqua(() => !!pose, 15), j.compte(null), (j.ecoute = null);
      const o = pose ?? vise;
      p.colle(o.x, o.y, colle.a), (colle = null), (secousse = 0.25), j.sono.jouer("tape", { vol: 0.7 }), j.sono.jouer("papier", { vol: 0.5 }), DEUX.forEach((k) => j.signe(k, "oui")), dis("Comme neuf"), await j.attendre(1.1);
    }
    if (chute >= 0) return (perdant = 2), false;
    return true;
  };
  /** The other one bets on that hand. */
  let pari: { qui: Qui; tient: boolean } | null = null;
  const mise = async (q: Qui) => {
    const a = (1 - q) as Qui, options = ["Ça tient", "Ça tombe"];
    let pris = -1;
    j.montre(a, { t: "choix", dit: `La main ${deNom(j, q)}`, options }), j.montre(q, { t: "mur", mot: `${maj(nom(a))} parie sur vous…` });
    j.ecoute = (k, r) => k === a && r.r === "choix" && options[r.i] && (pris = r.i);
    await j.jusqua(() => pris >= 0, 12), (j.ecoute = null);
    pari = pris < 0 ? null : { qui: a, tient: !pris };
    pari && (j.sono.jouer("jet", { vol: 0.5 }), dis(`${maj(nom(a))} : ${options[pris].toLowerCase()}`)), await j.attendre(0.9);
  };
  /** What it was worth, once the hand is gone. */
  const solde = async (q: Place, tient: boolean) => {
    const c = dure, m = b.mouche;
    dure = null;
    if (c === "mouche" && q < 2 && tient) {
      const cuite = !!m?.cuite, posee = b.repose();
      if (cuite) { e.dit("piece_ev_grillee", "joie"), await j.attendre(0.8); if (maison.libre()) await maison.donne((1 - q) as Qui, fume ? 1 : 2); else (pot = min(PLAFOND[j.mode], pot + 1)), (potDe = j.temps); }
      else if (posee) (lourd += 0.025), dis("Elle s’installe"), j.sono.jouer("pose", { vol: 0.4 }), e.dit("piece_ev_posee", "doute"), await j.attendre(1.2);
    } else b.repose();
    const x = pari; pari = null;
    if (x && c === "pari") {
      const juste = x.tient === tient, paie = (juste ? 1 - x.qui : x.qui) as Qui;
      dis(juste ? "Pari gagné" : "Pari perdu"), j.sono.jouer(juste ? "gagne" : "perdu", { vol: 0.5 }), await j.attendre(0.8);
      // Whoever has let it fall already has the whole pot to drink.
      if (tient || paie === x.qui) await maison.donne(paie, 1); else (pot = min(PLAFOND[j.mode], pot + 1)), (potDe = j.temps);
    }
  };
  /** One hole. False: it is over. */
  const souffles = [0, 0], der = [-9, -9];
  const ventile = (l: Qui[], n: number, _: number) => { souffles[0] = souffles[1] = 0; if (dure === "souffle") l.forEach((k) => ((souffles[k] = n), j.change(k, { souffle: n, qui: "Soufflez au mauvais moment" } as never))); };
  const expire = (k: Qui) => {
    if (dure !== "souffle" || souffles[k] <= 0 || j.temps - der[k] < 0.5) return;
    souffles[k]--, (der[k] = j.temps), b.pousseDe(k ? 1 : -1, tour === 2 ? 0.8 : 1), bouffees.push({ de: j.temps, cote: k ? 1 : -1 }), bouffees.length > 4 && bouffees.shift();
    j.sono.jouer("coup_air", { vol: 0.8, ...son(k), rate: 1.2 }), j.change(k, { souffle: souffles[k] } as never);
  };
  const brule = async (q: Place, encore = false): Promise<boolean> => {
    (tour = q), (tenu = 0), (reste = 9), (eux.x = 0), (eux.y = 0.35), (eux.b = false), (main = { x: q === 0 ? -0.62 : q === 1 ? 0.62 : 0.1, y: q === 2 ? -0.5 : 0.35, b: false });
    p.marque(), (conseil = p.conseille(quoi, 0.6));
    j.sono.jouer(outil === "allumette" ? "allumette" : "bougie", { vol: 0.7, ...(q < 2 ? son(q as Qui) : {}) });
    let sifflait = false;
    const chaud = () => { if (brulant && !sifflait) (sifflait = true), j.sono.jouer("brule", { vol: 0.8 }); if (!brulant) sifflait = false; };
    if (q === 2) {
      DEUX.forEach((i) => j.montre(i, vue(i, 0))), ventile([0, 1], 2, 0), (j.ecoute = (k, r) => void (r.r === "vent" && expire(k)));
      if (random() < 0.4 && !encore) e.dit("piece_moi", "fier");
      const c = p.conseille(quoi, 0.45 + 0.4 * random()), t0 = j.temps, a = { ...main }, dure = 1.3 + random();
      // He looks for the right place, changes his mind, and goes.
      while (j.temps - t0 < dure && chute < 0) { const u = smooth((j.temps - t0) / dure); main.x = lerp(a.x, c.x, u) + 0.16 * sin(u * 6) * (1 - u), (main.y = lerp(a.y, c.y, u) + 0.12 * cos(u * 5) * (1 - u)); await j.attendre(0.03); }
      main = { x: c.x, y: c.y, b: true };
      await j.jusqua(() => brulant || chute >= 0, 2), chaud();
      await j.jusqua(() => tenu * frein > c.s || chute >= 0, 4);
      (main.b = false), (j.ecoute = null);
    } else {
      const i = q as Qui;
      let brulait = false, lache = false;
      const deux = dure === "mains", autre = (1 - i) as Qui;
      DEUX.forEach((k) => j.montre(k, { ...vue(k, 24), ...(k === i ? (dure === "miroir" ? { aveugle: true, dit: "Tout est à l’envers" } : deux ? { axe: "x" as const, dit: "Vous : à gauche, à droite" } : dure === "mouche" ? { dit: "Grillez la mouche" } : {}) : deux ? { tour: true, axe: "y" as const, dit: "Vous : en haut, en bas" } : {}) }));
      ventile([autre], 3, i ? -1 : 1);
      j.ecoute = (k, r) => {
        if (r.r === "vent") return expire(k);
        if (deux && k === autre && r.r === "braise" && !lache && Number.isFinite(Number(r.y))) { (eux.y = clamp(Number(r.y), -0.95, 0.95)), (eux.b = !!r.b); if (brulait && !r.b) lache = true; return; }
        if (k !== i || r.r !== "braise" || lache) return;
        const x = Number(r.x), y = Number(r.y), l = max(1, Math.hypot(x, y) / 0.95);
        if (!Number.isFinite(x + y)) return;
        main = { x: x / l, y: y / l, b: !!r.b };
        if (brulait && !r.b) lache = true;
      };
      j.compte(24);
      await j.jusqua(() => ((brulait ||= brulant), chaud(), lache || chute >= 0 || (brulait && reste <= 0)), 24);
      j.compte(null), (j.ecoute = null), (main.b = false);
    }
    // It goes on by itself, for a moment: nobody breathes.
    await j.attendre(0.35);
    await j.jusqua(() => chute >= 0 || (!p.braise && !brulant), 2.6);
    await j.attendre(p.tension > 0.7 ? 1 : 0.45);
    if (chute >= 0) return (perdant = q), false;
    const t = p.mesure();
    tour = -1;
    if (!t) {
      if (encore) return dis("Rien du tout"), true;
      dis("Même pas un trou !"), j.sono.jouer("faux", { vol: 0.5 }), e.dit("piece_rien", "doute");
      await j.attendre(1.1);
      return brule(q, true);
    }
    const avant = trous[q];
    trous[q] = avant && quoi === "double" ? { ...t, aire: avant.aire + t.aire } : t;
    if (t.relie > 1) {
      e.crie("Trous reliés !", "#7be0a6"), j.sono.jouer("gagne", { vol: 0.5 }), e.dit("piece_lien", "choc");
      await j.attendre(1.5);
      if (!fume) for (const k of DEUX) if (k !== q) await maison.sert(k, 1, false);
      if (!fume && q !== 2) await maison.marcel(1);
    } else if (quoi === "petit" && t.aire < 1.1) dis("Minuscule !"), e.dit("piece_minus", "choc");
    else if (t.aire > 16) dis("Énorme !"), e.dit("piece_enorme", "choc");
    else if (p.tension > 0.72) e.dit("piece_tremble", "choc");
    return true;
  };
  while (!fini) {
    // --- What is asked of the hole ---
    n++, (montre = -1), (trous = [null, null, null]), (nuit = false);
    if (n > 2) {
      // Nothing lasts for ever: it weighs more.
      pieces = min(5, pieces + 1), (lourd += 0.03), j.sono.jouer("piece"), e.dit("piece_ajoute", "fier"), dis("Et une pièce de plus");
      await j.attendre(1.5);
      if (chute >= 0) { perdant = 2; break; }
    }
    const l = shuffle((["petit", "grand", "pres", "noir", "double", ...(p.trous() > 2 ? ["relie", "relie"] : [])] as Defi[]).filter((q) => q !== quoi || n === 1)), offre = [...new Set(n === 1 ? (["petit", "grand"] as Defi[]) : l)].slice(0, 2), chef = ordre[0];
    if (chef === 2) quoi = pick(offre);
    else {
      let pris = -1;
      j.montre(chef as Qui, { t: "choix", dit: "Quel défi ?", options: offre.map((q) => DEFIS[q].mot) }), j.montre((1 - chef) as Qui, { t: "mur", mot: `${maj(nom(chef))} choisit le défi…` });
      j.ecoute = (i, r) => i === chef && r.r === "choix" && offre[r.i] && (pris = r.i);
      await j.jusqua(() => pris >= 0, 15), (j.ecoute = null);
      quoi = offre[max(0, pris)];
    }
    (defiDe.q = quoi), (defiDe.de = j.temps), j.sono.jouer("revele", { vol: 0.7 });
    await e.silence(3), e.dit(`piece_${quoi}`, "fier");
    await j.attendre(1);
    nuit = quoi === "noir";
    // --- Each in turn ---
    for (const q of ordre) {
      if (!(await arrive(q, n > 1 || q !== ordre[0]))) { fini = true; break; }
      for (let k = 0; k < (quoi === "double" ? 2 : 1) && !fini; k++) { fini = !(await brule(q)); if (!k) (tour = -1), await solde(q, !fini); }
      if (fini) break;
    }
    nuit = false, (tour = -1);
    if (fini) break;
    // --- Who had the finest one ---
    (montre = j.temps), DEUX.forEach((i) => j.montre(i, { t: "mur", mot: "On mesure…" }));
    j.sono.jouer("roule", { vol: 0.5 });
    await j.attendre(1.9);
    if (chute >= 0) { perdant = ordre[2]; break; }
    const roi = gagnant(quoi, trous);
    if (roi < 0) e.crie("Personne", "#fff6e2"), await j.attendre(1.2);
    else {
      gagnes[roi]++;
      e.crie(`${maj(nom(roi as Place))} !`), j.sono.jouer("gagne", { vol: 0.7 });
      const m = min(PLAFOND[j.mode], quoi === "double" || quoi === "relie" ? 2 : 1), libre = maison.libre();
      await j.attendre(1.1);
      if (roi === 2) {
        if (libre && random() < 0.5 && !fume) { const i = trous[0] && trous[1] && gagnant(quoi, [trous[0], trous[1], null]) === 0 ? 1 : 0; e.dit("piece_marcel_envoie", "joie"), await maison.donne(i as Qui, m); }
        else (pot = min(PLAFOND[j.mode], pot * 2)), (potDe = j.temps), e.dit("piece_marcel_pot", "fier"), await j.attendre(1.2);
      } else {
        const i = roi as Qui, a = (1 - i) as Qui, choix = [...(libre ? (fume ? [`Une taffe pour ${nomDe(j, a)}`, `Un turbo pour ${nomDe(j, a)}`] : [`${m + 1} ${unite(j.mode, m + 1)} pour ${nomDe(j, a)}`]) : []), ...(fume ? [] : [`${m + 2} pour Marcel`]), ...(j.sansGage ? [] : [`Un gage pour ${nomDe(j, a)}`]), `Au pot, doublé (${min(PLAFOND[j.mode], pot * 2)})`];
        let pris = -1;
        j.montre(i, { t: "choix", dit: "Vous envoyez quoi ?", options: choix }), j.montre(a, { t: "mur", mot: "Souriez. Ça aide." });
        j.ecoute = (q, r) => q === i && r.r === "choix" && choix[r.i] && (pris = r.i);
        await j.jusqua(() => pris >= 0, 25), (j.ecoute = null);
        const mot = choix[pris < 0 ? choix.length - 1 : pris];
        j.sono.jouer("revele");
        if (/^Au pot/.test(mot)) (pot = min(PLAFOND[j.mode], pot * 2)), (potDe = j.temps), e.dit("piece_pot", "choc"), await j.attendre(1.4);
        else if (/Marcel/.test(mot)) await maison.marcel(m + 2);
        else if (/gage/.test(mot)) await sort(j, a);
        else e.dit("piece_envoie", "joie"), await maison.donne(a, fume ? (/turbo/.test(mot) ? 2 : 1) : m + 1);
      }
    }
    ordre = [ordre[1], ordre[2], ordre[0]];
    await e.silence(3);
  }
  // --- Too many -----------------------------------------------------------------------------------------
  nuit = false, (tour = -1);
  await j.attendre(0.7);
  e.crie("Plouf !", "#ff85a6");
  if (perdant < 2) j.signe(perdant as Qui, "non"), (j.joie[perdant as Qui] = -1);
  else DEUX.forEach((i) => j.signe(i, "oui"));
  await j.attendre(1.5);
  await e.silence(), e.dit(perdant === 2 ? "piece_tombe_moi" : "piece_tombe", perdant === 2 ? "choc" : "joie");
  await e.silence(7);
  if (perdant === 2) !fume && (await maison.marcel(min(3, pot)));
  else if (maison.libre()) await maison.donne(perdant as Qui, pot);
  await e.ferme();
  const l = ORDRE_TABLE.filter((q) => q !== perdant), haut = max(...l.map((q) => gagnes[q]));
  return pick(l.filter((q) => gagnes[q] === haut));
}
/** How low the sheet hangs there. */
function hauteur(p: Papier, x: number, y: number) {
  const n = Math.sqrt(p.z.length), i = Math.round(((y + 1) * (n - 1)) / 2) * n + Math.round(((x + 1) * (n - 1)) / 2);
  return p.z[i] ?? 0;
}
/** Its poster: a small one, that never falls. */
export function vignettePiece(g: G, t: number) {
  const r = 128;
  g.save(), g.translate(0, -40);
  g.fillStyle = "rgba(255,255,255,.2)", g.beginPath(), g.moveTo(-r, 0), g.lineTo(-r * 0.76, 116), g.lineTo(r * 0.76, 116), g.lineTo(r, 0), g.fill();
  rond(g, "#c2263c", 0, 9, r * 1.04, r * 0.44), rond(g, "#fffaf0", 0, 0, r, r * 0.42);
  for (const [x, y, q] of [[-0.6, 0.1, 10], [0.5, -0.4, 7], [0.62, 0.2, 13], [-0.2, 0.62, 8], [-0.36, -0.6, 6]]) rond(g, "#6b3a1a", x * r, y * r * 0.42, q * 1.4, q * 0.8), rond(g, "#241018", x * r, y * r * 0.42, q, q * 0.55);
  monnaie(g, 0, 0, r, { x: 0, y: 0, z: 0, ax: 0, ay: 0, r: 0.3 });
  g.save(), g.translate(-0.2 * r, 0.62 * r * 0.42), g.scale(0.5, 0.5), feu(g, "joint", 0, 0, 10 + 8 * sin(t * 2), t), g.restore();
  g.restore();
}
