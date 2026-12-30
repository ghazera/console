// « C'est qui ? », as the wall sees it: twenty-four people behind little shutters, and three of you who hide.
// Or two: then each has a wall of their own, side by side, and Marcel only asks.
import { marcelRond } from "./arsenal";
import type { Place } from "./cartouches";
import { a as porte, accuse, AFFICHES, cibles, commune as laMeme, corrige, COURTS, flair, ment, mensonge, offre, ose, ouvre, paie, pense, PLACES, planche, repond, seul, suivant, THEMES, TRAITS, utiles, verite, type Idee24 } from "./cestqui";
import { dos24, H, icone24, L, tirage } from "./cestqui-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP, claque, rayons, type Issue } from "./joute";
import { unite } from "./mises";
import { maj, son } from "./outils";
import { back, box, clamp, floor, lerp, max, min, pick, random, sin, smooth, write, type G } from "./pinceau";
import { ruban, Salle } from "./salle";
import { tete } from "./tetes";
import type { Occasion } from "./textes";
import { pave, rond, toileDe } from "./traits";
import type { Maison } from "./tromblon";
import type { Vue } from "./vues";

/** The wall of shutters: where it hangs, how far apart they are, how big a photograph is on it. */
const X0 = 64, Y0 = 92, CW = 142, CH = 177, K = 0.645, PW = L * K, PH = H * K, MX = X0 + CW * 4 - 7, TROP = 32;
/** Two of them, smaller: six by four. The one on the left is where the left one looks for the other. */
const K2 = 0.497, PW2 = L * K2, PH2 = H * K2, CW2 = 109, CH2 = 137, XD = [902, 44], YD = 92, MD = [1230, 372];
/** Where each of you hides, on the table. */
const COIN: [number, number][] = [[214, 757], [636, 757], [1058, 757]], COIN2: [number, number][] = [[262, 757], [1226, 757], [800, 757]];
type Vu24 = Extract<Vue, { t: "cestqui" }>;
interface Proces { p: Place; c: Place; id: number; de: number; dit: number; quoi: "" | "oui" | "non" }
export async function cestqui(j: Jeu, salle: Salle, premier: Place, maison: Maison | null, duel = false): Promise<Place> {
  // Which evening it is decides who was there.
  const lieu = j.une("cest_theme"), theme = Number(lieu.split(".")[1]) % THEMES.length, graine = floor(random() * 1e6), t = ouvre(planche(graine, theme), premier, duel), fume = j.mode === "nuage", { mode } = j;
  // Whoever is being looked for: their wall, and where it hangs.
  const [pw, ph] = duel ? [PW2, PH2] : [PW, PH], coins = duel ? COIN2 : COIN, CX = duel ? 800 : 640, mx = (p: Place) => (duel ? MD[p] : MX);
  const casier = (i: number, p: Place): [number, number] => (duel ? [XD[p] + (i % 6) * CW2, YD + floor(i / 6) * CH2] : [X0 + (i % 8) * CW, Y0 + floor(i / 8) * CH]);
  const volets = (duel ? [0, 1] : [0]).map(() => t.l.map(() => ({ v: false, de: -9 }))), pan1 = (p: Place) => volets[duel ? p : 0], murs: Place[] = duel ? [0, 1] : [2], cols = duel ? 6 : 8;
  const photo = (id: number, k = 1.3) => tirage(t.l[id], graine, theme, mode, k);
  let mots = "", motDe = -9, couleur = "#ffe36b", bulle: { p: Place; mot: string; de: number; fort?: boolean } | null = null, vise: Place = 2, change = -9, fini = -1 as Place | -1, finDe = 0;
  /** What is being asked, and what was said to it. */
  let demande: { de: Place; a: Place; q: number; le: number; r: boolean | null; rle: number; faux?: number; /** Asked of both at once: what each said. */ tous?: [Place, boolean][] } | null = null, proces: Proces | null = null, sue = -9, barre = -9, dos: HTMLCanvasElement | null = null, fond: HTMLCanvasElement | null = null;
  const dors = [-9, -9, -9], crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), dit = (p: Place, mot: string, fort = false) => (bulle = { p, mot, de: j.temps, fort });
  const parle = (o: Occasion, chance = 1) => (random() < chance ? j.dire(j.une(o)).catch(() => undefined) : Promise.resolve());
  /** Up, or down: one after the other, and one hears each of them. */
  const bouge = (p: Place, ids: number[], v: boolean, pas = 0.05, avant = 0) => {
    const volet = pan1(p);
    let n = 0;
    for (const i of ids) {
      if (volet[i].v === v) continue;
      const d = avant + n++ * pas;
      (volet[i].v = v), (volet[i].de = j.temps + d), j.sono.jouer("volet", { apres: d + (v ? 0 : 0.2), vol: n > 10 ? 0.35 : 0.6, rate: (v ? 1.25 : 0.86) + 0.05 * (i % 6), pan: duel ? (p ? -0.5 : 0.5) + ((i % cols) - 2.5) / 14 : ((i % cols) - 3.5) / 9 });
    }
    return avant + n * pas + 0.35;
  };
  /** Whose wall this is, from now on. */
  const montre = (p: Place) => {
    if (vise !== p) change = j.temps;
    vise = p;
    const up: number[] = [], bas: number[] = [];
    t.l.forEach((x) => (t.reste[p].includes(x.id) ? up : bas).push(x.id));
    return max(bouge(p, bas, false, 0.018), bouge(p, up, true, 0.03, 0.05));
  };
  // --- The picture ----------------------------------------------------------------------------------
  const pan = (g: G) => {
    // The board itself never changes: made once.
    const w = duel ? 676 : 1156, h = duel ? 574 : 594;
    pave(g, "rgba(0,0,0,.45)", 8, 12, w + 12, h + 12, 16), pave(g, "#3a1a14", 0, 0, w + 12, h + 12, 16), pave(g, "#7a4326", 6, 6, w, h, 12);
    g.save(), box(g, 6, 6, w, h, 12), g.clip();
    for (let i = 0; i < 26; i++) (g.fillStyle = i % 2 ? "rgba(40,10,0,.12)" : "rgba(255,210,150,.07)"), g.fillRect(6, 6 + i * 23 + 6 * sin(i * 3.1), w, 9 + 5 * sin(i * 1.7));
    g.restore();
    const [ox, oy] = duel ? [XD[1] - 18, 22] : [40, 22];
    t.l.forEach((_, i) => { const [x, y] = casier(i, 1), a = x - ox, b = y - oy; pave(g, "rgba(20,4,10,.85)", a - 4, b - 4, pw + 8, ph + 8, 8), pave(g, "#2b1018", a, b, pw, ph, 5), rond(g, "rgba(255,220,180,.16)", a + pw / 2, b + 18, 5); });
  };
  const tableau = (g: G, now: number, T: number) => {
    (fond ??= toileDe(duel ? 700 : 1184, 626, pan)), (dos ??= toileDe(L, H, dos24));
    murs.forEach((mur) => {
      const p = duel ? mur : vise, m = mx(p), qui = (1 - p) as Qui, actif = !duel || fini >= 0 || t.tour === qui;
      g.drawImage(fond!, duel ? XD[p] - 18 : 40, 22);
      // Whose face is being looked for.
      const e = duel ? 1 : clamp((now - change) * 3), w = duel ? 500 : 560;
      pave(g, duel ? (actif ? "#ffe36b" : CAMP[qui]) : "#ffe9a8", m - w / 2, 28, w, 54, 12), pave(g, "#1d0a22", m - w / 2 + 4, 32, w - 8, 46, 9);
      write(g, fini >= 0 ? AFFICHES[THEMES[theme]] : `C’est qui, ${salle.nom(p)} ?`, m, 57 + 16 * (1 - e), { size: duel ? 32 : 36, w: w - 40, rows: 1, color: duel && !actif ? "#cdbcd2" : "#ffe36b" });
      const q = demande && demande.r === null && (demande.a === p || demande.tous) ? demande.q : -1, peu = t.reste[p].length < 4 && fini < 0;
      t.l.forEach((x, i) => {
        const [px, py] = casier(i, p), o = pan1(p)[i], v = clamp((now - o.de) / (o.v ? 0.3 : 0.26)), k = o.v ? back(v) : 1 - v * v, by = py + ph;
        // Down: only the edge of the shutter is left, and a hole.
        if (k < 0.98) g.save(), (g.globalAlpha = 1 - max(0, k)), pave(g, "#7d2744", px - 1, by - 15, pw + 2, 17, 4), pave(g, "#f3c9a0", px + 6, by - 11, pw - 12, 2.5, 1), pave(g, "rgba(0,0,0,.35)", px - 1, by - 1, pw + 2, 4, 2), g.restore();
        if (k <= 0.02) return;
        const oui = q >= 0 && porte(x, q), tremble = peu ? 0.7 * sin(T * 31 + i * 2) : 0;
        if (q >= 0 && !oui) g.globalAlpha = 0.42;
        if (oui || (peu && o.v)) (g.fillStyle = oui ? "#ffe36b" : `rgba(255,93,143,${0.55 + 0.35 * sin(T * 5)})`), box(g, px - 6, by - ph * k - 6 + tremble, pw + 12, ph * k + 12, 9), g.fill();
        g.drawImage(photo(i), px + tremble, by - ph * k, pw, ph * k);
        if (k < 1) (g.fillStyle = `rgba(20,4,16,${0.65 * (1 - k)})`), g.fillRect(px, by - ph * k, pw, ph * k);
        g.globalAlpha = 1;
      });
    });
  };
  const coin = (g: G, p: Place, now: number, T: number) => {
    const [x, y] = coins[p], n = t.reste[duel ? 1 - p : p].length, vu = t.vu[p], tour = t.tour === p && fini < 0, c = p === 2 ? "#ff9ac0" : CAMP[p], k = back((now - debut) * 1.6 - 0.3 - p * 0.15), h = 140, w = 398, un = n === 1 && !vu;
    if (k <= 0) return;
    g.save(), g.translate(x, y + (1 - k) * 200);
    if (tour) (g.fillStyle = `rgba(255,227,107,${0.55 + 0.25 * sin(T * 5)})`), box(g, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 32), g.fill();
    pave(g, "rgba(0,0,0,.4)", -w / 2 + 4, -h / 2 + 9, w, h, 26), pave(g, c, -w / 2, -h / 2, w, h, 26), pave(g, vu ? "#3a2a3e" : "#24102c", -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 22);
    p === 2 ? marcelRond(g, -w / 2 + 64, 2, 46, T) : tete(g, j.nom(p as Qui), -w / 2 + 64, 2, 48, { t: T, joie: j.joie[p] });
    write(g, maj(salle.nom(p)), -w / 2 + 124, -40, { w: 168, size: 30, rows: 1, color: c, align: "left" });
    if (vu) write(g, "Trouvé", -w / 2 + 124, 14, { w: 160, size: 40, rows: 1, color: "#cdbcd2", align: "left" });
    else write(g, `${n}`, -w / 2 + 124, 18, { size: un ? 76 + 5 * sin(T * 8) : 70, color: un ? "#ff5d8f" : "#fff6e2", align: "left" }), write(g, n > 1 ? "têtes" : "tête", -w / 2 + (n > 9 ? 230 : 176), 36, { size: 21, color: "#cdbcd2", align: "left" });
    // Face down, until somebody finds it.
    const s = t.secret[p], kk = 0.45, choisi = s >= 0;
    g.translate(w / 2 - 58, 0), g.rotate(0.07 + 0.012 * sin(T * 2 + p));
    if (choisi) (g.fillStyle = "rgba(0,0,0,.4)"), g.fillRect((-L * kk) / 2 + 4, (-H * kk) / 2 + 6, L * kk, H * kk), g.drawImage(vu ? photo(s) : dos!, (-L * kk) / 2, (-H * kk) / 2, L * kk, H * kk);
    else (g.strokeStyle = "rgba(255,255,255,.35)"), (g.lineWidth = 3), g.setLineDash([9, 8]), box(g, (-L * kk) / 2, (-H * kk) / 2, L * kk, H * kk, 6), g.stroke(), g.setLineDash([]);
    if (vu) tampon(g, "Vu", 0, 0, 1, 34, "#e0244f");
    g.restore();
    if (now - dors[p] < 2.2) for (let i = 0; i < 3; i++) { const v = ((now - dors[p]) * 0.7 + i / 3) % 1; (g.globalAlpha = 1 - v), write(g, "z", x - 130 + 40 * v, y - 60 - 90 * v, { size: 30 + 40 * v, color: "#cfe0ff", shade: "rgba(10,10,40,.6)" }), (g.globalAlpha = 1); }
  };
  const tampon = (g: G, mot: string, x: number, y: number, u: number, size: number, c: string) => {
    if (u <= 0) return;
    const k = lerp(2.6, 1, smooth(u * 1.02));
    g.save(), g.translate(x, y), g.rotate(-0.17), g.scale(k, k), (g.globalAlpha = min(1, u * 2)), (g.font = `400 ${size}px Shrikhand, serif`);
    const w = g.measureText(mot).width + size * 0.9, h = size * 1.42;
    pave(g, "rgba(255,246,226,.9)", -w / 2, -h / 2, w, h, size * 0.2), (g.strokeStyle = c), (g.lineWidth = size * 0.1), box(g, -w / 2 + size * 0.09, -h / 2 + size * 0.09, w - size * 0.18, h - size * 0.18, size * 0.14), g.stroke(), write(g, mot, 0, size * 0.04, { size, color: c }), g.restore();
  };
  const visage = (g: G, p: Place, x: number, y: number, r: number, T: number) => (p === 2 ? marcelRond(g, x, y, r, T) : tete(g, j.nom(p as Qui), x, y, r, { t: T, joie: 0.4 }));
  const question = (g: G, now: number, T: number) => {
    if (!demande) return;
    const d = demande, u = now - d.le, k = back(u * 3), sort = d.r === null ? 0 : smooth((now - d.rle - 2.3) * 3), y = 650, xq = duel ? 800 : MX;
    if (k <= 0 || sort >= 1) return;
    g.save(), g.globalAlpha = 1 - sort, g.translate(xq, y), g.scale(max(0.01, min(1.08, k)), max(0.01, k));
    g.font = "400 46px Shrikhand, serif";
    const mot = `${COURTS[TRAITS[d.q]]} ?`, w = min(620, g.measureText(mot).width) + 344;
    pave(g, "rgba(0,0,0,.5)", -w / 2 + 4, -39 + 8, w, 78, 39), pave(g, "#fff6e2", -w / 2, -39, w, 78, 39), visage(g, d.de, -w / 2 + 42, 0, 33, T), visage(g, d.a, w / 2 - 42, 0, 33, T), d.tous && visage(g, 0, w / 2 - 88, 0, 33, T);
    rond(g, "#f2dcc0", -w / 2 + 124, 0, 35), icone24(g, d.q, -w / 2 + 124, 0, 60, mode), write(g, mot, 44, 2, { w: 620, size: 46, rows: 1, color: "#1d0a22" }), g.restore();
    // What one stands to lose, before the answer.
    if (d.r === null) for (const p of d.tous ? DEUX : [d.a]) {
      const o = t.reste[p].filter((i) => porte(t.l[i], d.q)).length, n = t.reste[p].length - o, x = duel ? mx(p) + 202 : 1098;
      pave(g, "rgba(255,227,107,.95)", x, 34, 92, 42, 21), write(g, `${o}`, x + 24, 56, { size: 28, color: "#1d0a22" }), pave(g, "#4a2a44", x + 42, 34, 50, 42, 21), write(g, `${n}`, x + 67, 56, { size: 28, color: "#cdbcd2" });
    } else if (d.faux !== undefined && now > d.faux) tampon(g, "Faux !", xq + 268, y + 4, (now - d.faux) * 4, 54, "#e0244f");
  };
  const accusation = (g: G, now: number, T: number) => {
    if (!proces) return;
    const { p, c, id, de, quoi, dit: le } = proces, u = now - de, v = smooth(u * 2.4), [cx, cy] = casier(id, c), dx = CX - 640, k = lerp(duel ? K2 : K, 1.62, v), x = lerp(cx + pw / 2 - dx, 470, v), y = lerp(cy + ph / 2, 348, v), w = now - le;
    (g.fillStyle = `rgba(12,2,16,${0.8 * v})`), g.fillRect(-1600, -900, 4800, 2700), g.save(), g.translate(dx, 0);
    if (quoi === "oui") rayons(g, 641, 348, 700, T * 2, "#ffcf3f", 0.32 * min(1, w * 3));
    write(g, `C’est qui, ${salle.nom(c)} ?`, 640, 82 - 60 * (1 - v), { size: 54, w: 900, rows: 1, color: "#ffe36b", shade: "rgba(0,0,0,.6)" });
    visage(g, p, 196, 348, 78 * v, T), write(g, "accuse", 196, 462, { size: 34, color: `rgba(255,241,214,${v})` });
    // The one pointed at; and what is hidden, which only turns over if it is that one.
    const tombe = quoi === "non" ? smooth((w - 1.1) * 2.2) : 0, secoue = quoi ? 0 : 3.2 * smooth(u - 0.6) * sin(T * 47);
    g.save(), g.translate(x + secoue, y + (H * k) / 2), g.scale(1, max(0.02, 1 - tombe)), g.drawImage(photo(id, 1.7), (-L * k) / 2, -H * k, L * k, H * k), g.restore();
    if (quoi === "non" && !tombe) tampon(g, "Raté", x, y, w * 5, 92, "#e0244f");
    const o = quoi === "oui" ? clamp(w * 2.6) : 0, s = Math.cos(o * Math.PI), kk = 1.62 * v, bx = 812, non = quoi === "non" ? 12 * sin(w * 26) * max(0, 1 - w * 1.4) : 0;
    g.save(), g.translate(bx + non, 348 + (1 - v) * 500), g.scale(max(0.02, Math.abs(s)), 1), g.drawImage(s < 0 ? photo(t.secret[c], 1.7) : dos!, (-L * kk) / 2, (-H * kk) / 2, L * kk, H * kk), g.restore();
    if (quoi === "oui") tampon(g, "C’est ça !", 641, 348, (w - 0.45) * 5, 104, "#1f9a62");
    else if (!quoi) write(g, "=", 641, 348, { size: 110 + 10 * sin(T * 9), color: `rgba(255,241,214,${v})` });
    g.restore();
  };
  let debut = j.temps;
  const peint = (g: G, u: number) => {
    const now = j.temps, T = j.scene.t, m = j.marcel, b = j.scene.bec;
    // What he looks at when he has something on his conscience: everything, but not you.
    m.regard = now - sue < 3 ? { x: 500 * sin(now * 9), y: -560 } : duel ? { x: 700 * sin(now * 0.7) + (t.tour ? 500 : -500), y: -60 } : { x: -900, y: demande?.a === 2 ? 60 : -420 };
    salle.table(g), salle.ombre(g), tableau(g, now, T), (duel ? DEUX : PLACES).forEach((p) => coin(g, p, now, T));
    if (now - sue < 3) for (let i = 0; i < 4; i++) {
      const v = ((now - sue) * 0.75 + i * 0.27) % 1, x = b.x - 54 + i * 26 + 5 * sin(i * 9), y = b.y - 62 + 96 * v * v;
      (g.globalAlpha = 1 - v), (g.fillStyle = "#8fd8ff"), g.beginPath(), g.moveTo(x, y - 15), g.quadraticCurveTo(x + 9, y, x, y + 7), g.quadraticCurveTo(x - 9, y, x, y - 15), g.fill(), (g.globalAlpha = 1);
    }
    question(g, now, T), accusation(g, now, T);
    if (demande && demande.r !== null && demande.faux === undefined) (demande.tous ?? [[demande.a, demande.r] as const]).forEach(([p, r]) => claque(g, r ? "Oui" : "Non", mx(p), 330, now - demande!.rle, duel ? 190 : 250, r ? "#7be0a6" : "#ff7a8f", -0.05, 0.75));
    if (barre > 0 && now - barre < 2.6) claque(g, "Personne !", mx(vise), 340, now - barre, duel ? 116 : 170, "#ff5d8f", -0.05, 2.2);
    if (bulle && now - bulle.de < 2.2) { const { p, mot, de, fort } = bulle, [x, y] = coins[p]; ruban(g, mot, p === 2 ? 1330 : duel ? x : x + 40, (p === 2 ? 210 : y - 190) + 4 * sin(T * 4), now - de, fort ? 66 : 48, fort ? "#ff3f63" : "#fff6e2", fort ? "#fff6e2" : "#1d0a22"); }
    if (fini >= 0) gagne(g, now, T);
    salle.verre(g, u), claque(g, mots, duel ? 800 : MX, 172, now - motDe, 124, couleur);
  };
  /** The last one that nobody found: larger than life. */
  const gagne = (g: G, now: number, T: number) => {
    const w = now - finDe, v = smooth(w * 1.6), o = clamp((w - 0.7) * 2.4), s = Math.cos(o * Math.PI), p = fini as Place, k = 1.9 * v, faux = mensonge(t, p);
    (g.fillStyle = `rgba(12,2,16,${0.78 * v})`), g.fillRect(-1600, -900, 4800, 2700), g.save(), g.translate(CX - 640, 0), rayons(g, 640, 380, 760, T * 2, p === 2 ? "#ff9ac0" : CAMP[p], 0.34 * v);
    g.save(), g.translate(640, 384 + (1 - v) * 400), g.scale(max(0.02, Math.abs(s)), 1), g.rotate(0.02 * sin(T * 2)), g.drawImage(s < 0 ? photo(t.secret[p], 1.9) : dos!, (-L * k) / 2, (-H * k) / 2, L * k, H * k), g.restore();
    write(g, `${maj(salle.nom(p))}, c’était cette tête !`, 640, 82, { size: 58, w: 1050, rows: 1, color: "#ffe36b", shade: "rgba(0,0,0,.6)" });
    if (o >= 1) tampon(g, "Introuvable", 640, 716, (w - 1.3) * 5, 74, "#1f9a62");
    if (faux && avoue > 0) { const q = back((now - avoue) * 3); if (q > 0) g.save(), g.translate(1006, 250), g.scale(q, q), g.rotate(0.06), pave(g, "#fff6e2", -150, -74, 300, 148, 20), icone24(g, faux.q, -92, 0, 88, mode), write(g, faux.r ? "« Oui »" : "« Non »", 46, -20, { size: 44, color: "#1d0a22" }), write(g, "Faux !", 46, 32, { size: 40, color: "#e0244f" }), g.restore(); }
    g.restore();
  };
  let avoue = 0;
  // --- The telephones -------------------------------------------------------------------------------
  let etape: "choix" | "joue" | "repond" | "apres" | "rien" = "choix", idee: Idee24 | null = null, reponse: boolean | null = null, passe = false, cri: Place | null = null;
  /** Whose last word may be doubted now, and who has already doubted it. */
  let doute: { c: Place[]; deja: Place[] } | null = null;
  const doutable = (i: Qui): Place | -1 => (doute && !doute.deja.includes(i) ? doute.c.find((c) => c !== i) ?? -1 : -1), aRepondre = (i: Qui) => etape === "repond" && !!demande && (demande.tous ? tous[i] === null : demande.a === i);
  /** What each said to the same question. */
  let tous: [boolean | null, boolean | null] = [null, null];
  const main = DEUX.map((i) => offre(t.l, i ? [] : [])), regard: [Place, Place] = [2, 2];
  main[1] = offre(t.l, main[0]);
  const vue = (i: Qui): Vu24 => {
    const moi = t.tour === i, l = cibles(t, i);
    if (!l.includes(regard[i])) regard[i] = l[0] ?? 2;
    return {
      t: "cestqui", mode, graine, theme, moi: t.secret[i], offre: main[i], reste: t.reste[i].length, vu: t.vu[i], vise: regard[i], qui: t.tour === 2 ? "Marcel" : salle.nom(t.tour),
      etape: etape === "choix" ? (t.secret[i] < 0 ? "choix" : "attend") : aRepondre(i) ? "repond" : moi && (etape === "joue" || etape === "apres") ? etape : "attend",
      cibles: l.map((p) => ({ p, nom: maj(salle.nom(p)), reste: t.reste[p] })), demande: demande && aRepondre(i) ? { q: demande.q, vrai: verite(t, i, demande.q), qui: maj(salle.nom(demande.de)) } : null, ment: !t.menti[i],
      crie: doutable(i) >= 0 ? maj(salle.nom(doutable(i) as Place)) : "",
    };
  };
  const envoie = (neuf = false) => DEUX.forEach((i) => (neuf ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "cestqui", t, etape, theme, vise, demande, doute: !!doute, proces: !!proces, crie: cri, fini });
  j.ecoute = (i, r) => {
    if (r.r !== "cestqui") return;
    const id = Number(r.id), p = Number(r.p) as Place;
    if (r.a === "choix") return void (etape === "choix" && t.secret[i] < 0 && main[i].includes(id) && ((t.secret[i] = id), j.sono.jouer("carte", son(i)), j.signe(i, "oui"), envoie()));
    if (r.a === "crie") return void (doutable(i) >= 0 && cri === null && !proces && (cri = i));
    if (r.a === "repond") {
      if (!demande || !aRepondre(i) || (!demande.tous && reponse !== null)) return;
      const vrai = verite(t, i, demande.q), v = typeof r.v === "boolean" && (!t.menti[i] || r.v === vrai) ? r.v : vrai;
      return void (demande.tous ? ((tous[i] = v), j.sono.jouer("carte", son(i)), envoie()) : (reponse = v));
    }
    if (t.tour !== i || idee || (etape !== "joue" && etape !== "apres")) return;
    if (r.a === "passe") return void (etape === "apres" && (passe = true));
    if (!cibles(t, i).includes(p)) return;
    if (r.a === "vise") return void (etape === "joue" && regard[i] !== p && ((regard[i] = p), montre(p), envoie()));
    if (r.a === "demande" && etape === "joue" && utiles(t, p).includes(Number(r.q))) idee = { a: "demande", p, q: Number(r.q) };
    else if (r.a === "accuse" && t.reste[p].includes(id)) idee = { a: "accuse", p, id };
  };
  // --- What it costs --------------------------------------------------------------------------------
  /** On the spot. Smoke only for what matters: the rest costs a turn. */
  const regle = async (p: Place, n: number, gros: boolean) => {
    const avant = etape;
    etape = "rien";
    // Without a glass in reach, a mistake costs time.
    if (!maison || (fume && (!gros || (p < 2 && !maison.libre())))) t.saute[p]++, dit(p, "Passe un tour"), await j.attendre(1);
    else if (p === 2) await (n > 2 ? maison.marcel(min(3, n)) : (j.marcel.fait(fume ? "tire" : j.mode === "eau" ? "eau" : "boit"), j.sono.jouer(fume ? "taffe" : "glou", { apres: 0.4 }), j.attendre(1.4)));
    else await maison.donne(p as Qui, fume ? 1 : n);
    etape = avant, envoie(true);
  };
  const somme = (n: number, fois = 1, gros = true) => (!maison ? "" : fume ? (gros ? `1 ${unite(j.mode, 1)}` : "") : `${n} ${unite(j.mode, n)}${fois > 1 ? ` ×${fois}` : ""}`);
  /** The answer is turned over, and everybody is counted again. */
  const retourne = async (c: Place) => {
    const faux = mensonge(t, c);
    if (demande && faux && demande.a === c && demande.q === faux.q) (demande.rle = j.temps), (demande.faux = j.temps);
    else if (faux) demande = { de: faux.de, a: c, q: faux.q, le: j.temps, r: faux.r, rle: j.temps + 0.6, faux: j.temps + 0.6 };
    j.sono.jouer("tampon", { apres: demande?.le === j.temps ? 0.6 : 0 }), salle.secoue(1);
    const { leve, tombe } = corrige(t, c);
    vise !== c && montre(c), await j.attendre(0.5), bouge(c, tombe, false, 0.03), await j.attendre(max(0.4, bouge(c, leve, true, 0.05)));
  };
  const crier = async (p: Place) => {
    const c = doute!.c.find((x) => x !== p)!, bon = !!mensonge(t, c);
    doute!.deja.push(p), dit(p, "Mensonge !", true), j.sono.tais(), j.sono.jouer("sifflet"), salle.secoue(0.8), envoie();
    if (p === 2) await parle("cest_crie");
    else await j.attendre(0.9);
    if (!bon) {
      if (p < 2) j.signe(p as Qui, "non"), (j.joie[p as Qui] = -0.8);
      crie("C’était vrai", "#7be0a6"), j.sono.jouer("faux", { vol: 0.7 }), await parle("cest_vrai"), await regle(p, paie.crie, false);
      return;
    }
    if (p < 2) j.signe(p as Qui, "oui"), (j.joie[p as Qui] = 1);
    if (c < 2) j.signe(c as Qui, "non"), (j.joie[c as Qui] = -0.9);
    crie("Un mensonge !", "#ff5d8f"), j.sono.jouer("oh"), doute = null;
    await Promise.all([retourne(c), parle(c === 2 ? "cest_menti_moi" : "cest_menti")]);
    crie(somme(paie.ment), "#ffe36b"), await regle(c, paie.ment, true);
  };
  // --- One question ---------------------------------------------------------------------------------
  const demandeA = async (p: Place, c: Place, q: number) => {
    etape = "rien", idee = null, reponse = null, montre(c);
    demande = { de: p, a: c, q, le: j.temps, r: null, rle: 0 }, (bulle = null), j.sono.jouer("revele", { vol: 0.5 });
    const vrai = verite(t, c, q);
    if (c < 2) (etape = "repond"), j.signe(c as Qui, "toc");
    envoie();
    const lu = parle(`cest_${TRAITS[q]}` as Occasion);
    let r = vrai;
    if (c === 2) {
      await lu;
      const faux = ment(t, q);
      if (faux) r = !vrai;
      if (random() < (faux ? 0.8 : 0.13)) (sue = j.temps), j.sono.jouer("sifflote", { vol: 0.55, apres: 0.5 });
      await j.attendre(0.35);
    } else {
      j.compte(14), await j.jusqua(() => reponse !== null, 14), j.compte(null);
      r = reponse ?? vrai, await Promise.race([lu, j.attendre(2.4)]);
    }
    etape = "rien", j.sono.tais();
    demande.r = r, demande.rle = j.temps, j.sono.jouer(r ? "gong" : "clou", { vol: 0.7 }), j.scene.secousse = 0.2;
    const dire = c === 2 ? j.dire(j.une(r ? "cest_oui" : "cest_non"), r ? "doute" : "calme").catch(() => undefined) : null;
    await j.attendre(0.75);
    const tombe = repond(t, p, c, q, r), n = t.reste[c].length;
    envoie();
    const s = bouge(c, tombe.sort((x, y) => (x % cols) - (y % cols) || x - y), false, min(0.07, 0.9 / max(1, tombe.length)));
    if (tombe.length > 7) j.sono.jouer("ecroule", { vol: 0.35, apres: 0.3 }), salle.secoue(1);
    await Promise.all([dire, j.attendre(s)]);
    doute = { c: [c], deja: [c] };
    if (n < 4) void parle("cest_reste", 0.5);
    else if (tombe.length > 9) void parle("cest_chute", 0.45);
    else if (tombe.length < 3) void parle("cest_rien", 0.5);
  };
  /** Marcel asks: the same thing, of both of you, at once. */
  const demandeTous = async () => {
    const q = laMeme(t);
    if (q < 0) return;
    etape = "rien", doute = null, idee = null, tous = [null, null], (bulle = null);
    demande = { de: 2, a: 1, q, le: j.temps, r: null, rle: 0, tous: [] }, crie(j.camps ? "Pour tout le monde !" : "Pour vous deux !", "#ff9ac0"), j.sono.jouer("revele"), salle.secoue(0.5), etape = "repond";
    DEUX.forEach((i) => j.signe(i, "toc")), envoie();
    const lu = parle(`cest_${TRAITS[q]}` as Occasion);
    j.compte(14), await j.jusqua(() => tous[0] !== null && tous[1] !== null, 14), j.compte(null);
    await Promise.race([lu, j.attendre(2.4)]);
    etape = "rien", j.sono.tais();
    const r = DEUX.map((i) => [i as Place, tous[i] ?? verite(t, i, q)] as [Place, boolean]);
    demande.r = r[0][1], demande.tous = r, demande.rle = j.temps, j.sono.jouer("gong", { vol: 0.7 }), j.scene.secousse = 0.25;
    await j.attendre(0.75);
    let s = 0;
    for (const [c, v] of r) { const l = repond(t, 2, c, q, v); (s = max(s, bouge(c, l, false, min(0.07, 0.9 / max(1, l.length))))); }
    envoie(), await j.attendre(s);
    // Each may doubt the other.
    doute = { c: [0, 1], deja: [] }, cri = null, envoie(), j.compte(6);
    await j.jusqua(() => cri !== null, 6), j.compte(null);
    if (cri !== null) await crier(cri);
    demande = null, doute = null, cri = null;
  };
  const pointe = async (p: Place, c: Place, id: number) => {
    const debout = t.reste[c].length;
    etape = "rien", idee = null, doute = null, demande = null, montre(c), envoie();
    proces = { p, c, id, de: j.temps, dit: 0, quoi: "" }, j.sono.tais(), j.sono.jouer("pose"), j.sono.jouer("roule", { apres: 0.3, vol: 0.8 }), salle.secoue(0.6);
    DEUX.forEach((i) => j.signe(i, "toc"));
    await Promise.all([parle(p === 2 ? "cest_accuse_moi" : "cest_accuse"), j.attendre(2.2)]);
    const s = accuse(t, c, id);
    proces.dit = j.temps, proces.quoi = s === "oui" ? "oui" : "non";
    if (s === "oui") {
      const fois = flair(debout);
      j.sono.jouer("gong"), j.sono.jouer("tampon", { apres: 0.45 }), j.sono.jouer("applaudit", { apres: 0.7, vol: 0.6 }), (j.scene.secousse = 0.5), j.scene.fete(CX, 340, 60);
      if (p < 2) j.signe(p as Qui, "oui"), (j.joie[p as Qui] = 1);
      if (c < 2) j.signe(c as Qui, "non"), (j.joie[c as Qui] = -0.9);
      await Promise.all([j.attendre(1.9), j.attendre(0.8).then(() => parle(fois > 1 ? "cest_flair" : c === 2 ? "cest_trouve_moi" : fume ? "cest_trouve_nuage" : "cest_trouve"))]);
      proces = null, crie(fois > 1 ? `Au flair !${maison ? ` ${somme(paie.vu, fois)}` : ""}` : somme(paie.vu), "#ffe36b"), maison && (await regle(c, paie.vu * fois, true));
      return;
    }
    j.sono.jouer("tampon"), j.sono.jouer("faux", { apres: 0.15 }), (j.scene.secousse = 0.3);
    if (p < 2) j.signe(p as Qui, "non"), (j.joie[p as Qui] = -0.8);
    (pan1(c)[id].v = false), (pan1(c)[id].de = j.temps - 1);
    if (s === "non") {
      await Promise.all([j.attendre(1.7), parle(p === 2 ? "cest_rate_moi" : "cest_rate")]);
      proces = null, crie(somme(paie.rate, 1, false), "#ff9a5c"), await regle(p, paie.rate, false);
      return;
    }
    // Nobody left at all: it was not the one who pointed who was wrong.
    await j.attendre(1.7), (proces = null), (barre = j.temps), j.sono.jouer("oh"), await j.attendre(0.5);
    await parle(c === 2 ? "cest_vide_moi" : "cest_vide");
    if (c < 2) j.signe(c as Qui, "non"), (j.joie[c as Qui] = -0.9);
    await retourne(c), crie(somme(paie.vide), "#ff5d8f"), await regle(c, paie.vide, true);
  };
  // --- The game -------------------------------------------------------------------------------------
  j.tableau(peint), (j.seuls = true), (j.ligne = 1100), duel ? (j.scene.pose(800, 884, 0.6), (j.horloge = 757)) : j.scene.pose(1352, 806, 0.88), j.sono.musique("suspects");
  envoie(true);
  // They are photographed one by one: a few each time, the projector is in no hurry.
  const pret = (async () => { await j.attendre(0.4); for (let i = 0; i < 24; i++) photo(i), murs.forEach((p) => bouge(p, [i], true, 0)), i % 6 === 0 && j.sono.jouer("photo", { vol: 0.35 }), await j.attendre(0.09); })();
  await Promise.all([pret, j.dire(lieu, "fier", "montre").catch(() => undefined)]);
  if (t.secret[0] < 0 || t.secret[1] < 0) void parle("cest_choix");
  j.compte(TROP), await j.jusqua(() => t.secret[0] >= 0 && t.secret[1] >= 0, TROP), j.compte(null);
  DEUX.forEach((i) => t.secret[i] < 0 && (t.secret[i] = pick(main[i])));
  if (!duel) t.secret[2] = pick(offre(t.l, [t.secret[0], t.secret[1]]));
  j.sono.jouer("carte"), await j.attendre(0.6);
  for (let tour = 1; seul(t) < 0; tour++) {
    // Every other time each has played, he puts his beak in.
    if (duel && tour % 4 === 1 && tour > 1) await demandeTous(), await j.attendre(0.4);
    const p = t.tour, f = j.niveau;
    demande = null, doute = null, idee = null, passe = false, cri = null;
    if (p === 2) {
      etape = "rien", envoie();
      const i = pense(t, 2, f);
      montre(i.p), j.marcel.humeur = "doute", await j.attendre(0.9 + random() * 0.6);
      idee = i;
    } else {
      etape = "joue", vue(p as Qui), montre(regard[p]), envoie(), j.signe(p as Qui, "toc"), dit(p, "À vous !");
      j.compte(TROP), await j.jusqua(() => !!idee, TROP), j.compte(null);
      // Asleep: a question all the same.
      idee ??= pense(t, p, 0.5);
    }
    const i = idee as Idee24;
    if (i.a === "accuse") await pointe(p, i.p, i.id);
    else {
      await demandeA(p, i.p, i.q);
      // Then one may point at somebody, or let it go; and the others may doubt.
      const c = i.p, de = j.temps, flaire = !duel && p !== 2 && c < 2 && random() < (mensonge(t, c) ? 0.36 - 0.14 * f : 0.04) ? de + 0.7 + random() * 1.4 : 1e9, long = p === 2 ? 3 : 16;
      let vas = p === 2 && ose(t.reste[c].length, f);
      idee = null, passe = false, cri = null, etape = p === 2 ? "rien" : "apres", envoie();
      if (p < 2) j.compte(long);
      await j.jusqua(() => cri !== null || !!idee || (passe && j.temps - de > 2.2) || j.temps > flaire, long);
      const q = cri as Place | null;
      if (q !== null || (j.temps > flaire && !(idee as Idee24 | null))) {
        j.compte(null), await crier(q ?? 2), (cri = null), (demande = null);
        // Whoever was about to point still may, with what is left.
        if (p < 2) (etape = "apres"), (idee = null), (passe = false), envoie(), j.compte(14), await j.jusqua(() => !!idee || passe, 14);
        else vas = ose(t.reste[c].length, f);
      }
      j.compte(null);
      const v = idee as Idee24 | null;
      if (v?.a === "accuse") await pointe(p, v.p, v.id);
      else if (vas) await pointe(2, c, pick(t.reste[c]));
    }
    if (seul(t) >= 0) break;
    etape = "rien", doute = null;
    for (const d of suivant(t)) (dors[d] = j.temps), dit(d, "Passe"), j.sono.jouer("ronfle", { vol: 0.4 }), await j.attendre(1.1);
  }
  // --- The one that nobody found --------------------------------------------------------------------
  const roi = seul(t) as Place, faux = mensonge(t, roi);
  (demande = null), (proces = null), (doute = null), (bulle = null), (j.ecoute = null), j.compte(null), (fini = roi), (finDe = j.temps), j.sono.jouer("roule", { vol: 0.5 }), j.sono.jouer("tampon", { apres: 1.4 });
  if (roi < 2) j.joie[roi as Qui] = 1;
  DEUX.forEach((i) => j.montre(i, { t: "mur", mot: i === roi ? "Introuvable !" : "Alors, c’était qui ?" }));
  await j.attendre(1.1), j.sono.jouer("gong"), j.scene.fete(CX, 340, 70);
  await Promise.all([j.dire(j.une(roi === 2 ? "cest_fin_moi" : duel ? "cest_fin_duel" : "cest_fin"), roi === 2 ? "fier" : "choc"), j.attendre(2)]);
  if (faux) (avoue = j.temps), j.sono.jouer("revele"), await j.dire(j.une("cest_avoue"), "doute"), await j.attendre(0.8);
  j.scene.pose(730, 800, 0.96), (j.ligne = 720), (j.horloge = 118);
  return roi;
}
/** The same, between two rounds: nothing is poured, a mistake costs a turn, and whoever finds the other sends the lot. */
export async function visages(j: Jeu): Promise<Issue> {
  const salle = new Salle(j);
  j.marcel.habille(null), (j.scene.piece = (g, t) => salle.mur_(g, t));
  const roi = await cestqui(j, salle, random() < 0.5 ? 0 : 1, null, true);
  return salle.sort(), { ok: true, duel: roi as Qui, note: 0.8 };
}
