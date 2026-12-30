// Six small trials, done with the telephones. The wall is the judge; what one needs is never all in the same hand.
import { back, clamp, cos, floor, lerp, max, min, PI, random, shuffle, sin, TAU, type G } from "../pinceau";
import type { Son } from "../sono";
import { DEVINETTES } from "./devinettes";
import type { JeuO } from "./noeuds";
import { coin, GOTHIQUE, LIVRE } from "./signes";

/** What a telephone has in front of it. */
export type MiniV =
  | { j: "runes"; l: number[]; ok: boolean; faits: number }
  | { j: "souffle"; air: number; vies: number }
  | { j: "serrure"; l: { i: number; v: number; ok: boolean }[]; dit: { i: number; v: number }[] }
  | { j: "cierges"; l: { i: number; on: boolean }[] }
  | { j: "devinette"; q: string; l: string[]; pris: number; bon: number }
  | { j: "equilibre"; cote: -1 | 0 | 1 };
export interface Mini { nom: string; regle: string; fini: boolean | null; maj(dt: number): void; peint(g: G, t: number): void; vue(k: number): MiniV; dit(k: number, x: number, y: number): void }
export interface Aide { gens: () => number[]; nom: (k: number) => string; son: (s: Son, v?: number, r?: number) => void; /** Something the telephones must see. */ change: () => void; graine?: number[] }

const OR = "#f3d58c", got = (g: G, n: number) => (g.font = `400 ${n}px ${GOTHIQUE}`), liv = (g: G, n: number) => (g.font = `400 ${n}px ${LIVRE}`);
function mot(g: G, s: string, x: number, y: number, c = "#f4e7c9", bord = 6) { (g.textAlign = "center"), (g.textBaseline = "middle"), (g.lineJoin = "round"), (g.lineWidth = bord), (g.strokeStyle = "rgba(8,5,4,.9)"), g.strokeText(s, x, y), (g.fillStyle = c), g.fillText(s, x, y); }
const halo = (g: G, x: number, y: number, r: number, c: string, a: number) => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(${c},${a})`), q.addColorStop(1, `rgba(${c},0)`), (g.fillStyle = q), g.fillRect(x - r, y - r, 2 * r, 2 * r); };
/** Six marks nobody can name: each made of strokes on a small grid. */
const RUNES = ["M-20 -34 L-20 34 M-20 -34 L22 -10 L-20 8", "M0 -36 L0 36 M-24 -20 L24 12 M24 -20 L-24 12", "M-24 34 L0 -34 L24 34 M-14 8 L14 8", "M-22 -34 L22 0 L-22 34 M22 -34 L22 34", "M-24 0 L0 -32 L24 0 L0 32 Z M0 -32 L0 32", "M-22 -34 L-22 34 M22 -34 L22 34 M-22 -8 L22 8"];
export function rune(g: G, i: number, x: number, y: number, r: number, c: string) { g.save(), g.translate(x, y), g.scale(r / 40, r / 40), (g.strokeStyle = c), (g.lineWidth = 8), (g.lineCap = g.lineJoin = "round"), g.stroke(new Path2D(RUNES[i])), g.restore(); }
const coeurs = (g: G, n: number, y = 226) => { for (let i = 0; i < n; i++) halo(g, 800 + (i - (n - 1) / 2) * 46, y, 26, "255,190,90", 0.8), (g.fillStyle = "#ffe2a0"), g.beginPath(), g.ellipse(800 + (i - (n - 1) / 2) * 46, y, 6, 12, 0, 0, TAU), g.fill(); };
const temps = (g: G, u: number) => { (g.fillStyle = "rgba(0,0,0,.6)"), coin(g, 560, 664, 480, 14, 7), g.fill(), (g.fillStyle = u < 0.25 ? "#ff6a3a" : OR), coin(g, 562, 666, max(10, 476 * clamp(u)), 10, 5), g.fill(); };

function runes(a: Aide, dur: number): Mini {
  const L = 3 + dur, suite = Array.from({ length: L }, () => floor(random() * 6)); for (let i = 1; i < L; i++) if (suite[i] === suite[i - 1]) suite[i] = (suite[i] + 1 + floor(random() * 4)) % 6;
  let t = 0, faits = 0, vies = 3, rate = 0, vu = -1, montre = true; const PAS = 0.95, DE = 1.6;
  const m: Mini = {
    nom: "Les runes", regle: "Retenez l’ordre. Chacun n’a qu’une partie des runes.", fini: null,
    maj(dt) { (t += dt), (rate = max(0, rate - dt)); if (!montre) { if (t > 42) m.fini = false; return; } const i = floor((t - DE) / PAS); if (i !== vu && i >= 0 && i < L) (vu = i), a.son("magie", 0.5, 0.8 + 0.12 * suite[i]); if (t > DE + L * PAS + 0.2) (montre = false), (t = 0), a.change(); },
    peint(g) {
      (g.fillStyle = "rgba(0,0,0,.42)"), g.fillRect(0, 0, 1600, 900); coeurs(g, vies); if (montre) { const u = (t - DE) / PAS, i = floor(u); if (u >= 0 && i < L) { const k = sin(PI * clamp(u - i)); halo(g, 800, 420, 210, "120,190,255", 0.6 * k), rune(g, suite[i], 800, 420, 105 * (0.9 + 0.1 * k), `rgba(210,235,255,${k})`); } else got(g, 54), mot(g, "Regardez", 800, 420, OR); return; }
      suite.forEach((r, i) => { const x = 800 + (i - (L - 1) / 2) * 118, on = i < faits; (g.fillStyle = "rgba(10,8,12,.8)"), coin(g, x - 48, 360, 96, 116, 10), g.fill(), (g.strokeStyle = rate ? "#ff5a3a" : on ? "#9fd0ff" : "rgba(216,178,94,.6)"), (g.lineWidth = 3), g.stroke(); if (on) halo(g, x, 418, 80, "120,190,255", 0.5), rune(g, r, x, 418, 34, "#dcefff"); }); temps(g, 1 - t / 42);
    },
    vue(k) { const l = a.gens(), i = max(0, l.indexOf(k)), n = max(1, l.length); return { j: "runes", l: [0, 1, 2, 3, 4, 5].filter((r) => (n > 6 ? r === i % 6 : r % n === i)), ok: !montre, faits }; },
    dit(_k, x) { if (montre || m.fini !== null) return; if (suite[faits] === x) { faits++, a.son("magie", 0.6, 0.8 + 0.12 * x); if (faits === L) m.fini = true; } else { vies--, (rate = 0.5), (faits = 0), a.son("faux", 0.6); if (!vies) m.fini = false; } a.change(); },
  }; return m;
}
function souffle(a: Aide, dur: number): Mini {
  // It goes by; and goes by again. In between, one breathes.
  const N = 2 + dur, tient = new Map<number, number>(), air = new Map<number, number>(); let t = 0, n = 0, vies = 2, oeil = -1, prochain = 3.2, puni = false, dernier = 0, choc = 0, faute = 0; const DUREE = 2.1 + 0.35 * dur;
  const m: Mini = {
    nom: "Retenez votre souffle", regle: "Le pouce appuyé quand il passe. Relâchez pour respirer.", fini: null,
    maj(dt) {
      (t += dt), (choc = max(0, choc - dt)); const l = a.gens();
      for (const k of l) { let v = air.get(k) ?? 1; v = clamp(v + (tient.get(k) ? -dt / 4.6 : dt / 2.6)); if (!v && tient.get(k)) tient.set(k, 0), a.son("inspire", 0.8); air.set(k, v); }
      if (oeil < 0) { if (t > prochain - 1.1 && dernier !== n + 1) (dernier = n + 1), a.son("vis_pas", 0.8, 0.6); if (t > prochain) (oeil = 0), (puni = false), a.son("chuchote", 0.7, 0.6); }
      else { oeil += dt / DUREE; if (oeil > 0.18 && oeil < 0.85 && !puni && l.filter((k) => !tient.get(k)).length > floor(l.length / 5)) faute += dt; if (faute > 0.35) { (faute = 0), (puni = true), vies--, (choc = 0.8), a.son("rale", 0.8, 0.7); if (!vies) m.fini = false; } if (oeil >= 1) { (oeil = -1), n++, (prochain = t + 2.6 + random() * 2.2); if (n >= N && m.fini === null) m.fini = true; } }
      if (t - dit > 0.25) (dit = t), a.change();
    },
    peint(g) {
      (g.fillStyle = "rgba(0,0,0,.45)"), g.fillRect(0, 0, 1600, 900); coeurs(g, vies); if (oeil >= 0) { const x = lerp(-160, 1760, oeil), h = 330; halo(g, x, h, 340, choc ? "255,70,40" : "190,220,255", 0.42); for (const s of [-1, 1]) halo(g, x + s * 34, h - 20, 34, choc ? "255,60,30" : "255,250,220", 1); (g.fillStyle = "rgba(2,3,5,.86)"), g.beginPath(), g.ellipse(x, h + 170, 120, 220, 0, 0, TAU), g.fill(); }
      got(g, 46), mot(g, choc ? "Il vous a entendus" : oeil >= 0 ? "Ne respirez plus" : prochain - t < 1.1 ? "Il arrive" : "Respirez", 800, 300, choc ? "#ff6a4a" : OR); const l = a.gens(); l.forEach((k, i) => { const x = 800 + (i - (l.length - 1) / 2) * min(150, 1300 / l.length), v = air.get(k) ?? 1; (g.fillStyle = "rgba(0,0,0,.6)"), g.beginPath(), g.arc(x, 580, 34, 0, TAU), g.fill(), (g.strokeStyle = v < 0.25 ? "#ff6a4a" : "#a9d4f0"), (g.lineWidth = 9), g.beginPath(), g.arc(x, 580, 29, -PI / 2, -PI / 2 + TAU * v), g.stroke(); if (tient.get(k)) (g.fillStyle = "#a9d4f0"), g.beginPath(), g.arc(x, 580, 12, 0, TAU), g.fill(); liv(g, 24), mot(g, a.nom(k), x, 634, "#f4e7c9", 5); });
    },
    vue: (k) => ({ j: "souffle", air: Math.round((air.get(k) ?? 1) * 20) / 20, vies }), dit(k, x) { tient.set(k, x && (air.get(k) ?? 1) > 0.05 ? 1 : 0); },
  }; let dit = 0; return m;
}
function serrure(a: Aide, dur: number): Mini {
  const n0 = a.gens().length, N = n0 < 2 ? 3 : clamp(n0 * (n0 < 4 ? 2 : 1), 4, 6), but = Array.from({ length: N }, () => 0.12 + 0.76 * random()), v = but.map(() => 0.5), depuis = but.map(() => 0), ok = but.map(() => false), LIM = 62 - 8 * dur; let t = 0;
  const seul = () => a.gens().length < 2, m: Mini = {
    nom: "La serrure", regle: n0 < 2 ? "Le repère n’apparaît que par instants. Montez les goupilles." : "La bonne hauteur de vos goupilles est sur le téléphone d’un autre.", fini: null,
    maj(dt) { t += dt; but.forEach((b, i) => { if (ok[i]) return; depuis[i] = Math.abs(v[i] - b) < 0.055 ? depuis[i] + dt : 0; if (depuis[i] > 0.75) (ok[i] = true), (v[i] = b), a.son("verrou", 0.7, 1.1), a.change(); }); if (ok.every((x) => x)) m.fini = true; else if (t > LIM) m.fini = false; },
    peint(g) {
      const w = N * 118 + 60; (g.fillStyle = "#241a12"), coin(g, 800 - w / 2, 250, w, 380, 18), g.fill(), (g.strokeStyle = "#a8804a"), (g.lineWidth = 5), g.stroke(); (g.fillStyle = "#0b0806"), coin(g, 800 - w / 2 + 22, 420, w - 44, 60, 8), g.fill();
      but.forEach((b, i) => { const x = 800 + (i - (N - 1) / 2) * 118, y = (q: number) => 600 - 300 * q; (g.fillStyle = "#0d0a08"), coin(g, x - 30, 280, 60, 330, 8), g.fill(), (g.fillStyle = ok[i] ? "#e8c06a" : "#8d8478"), coin(g, x - 25, y(v[i]), 50, 608 - y(v[i]), 6), g.fill(), (g.fillStyle = "rgba(255,255,255,.18)"), g.fillRect(x - 19, y(v[i]) + 6, 8, 596 - y(v[i])); if (ok[i]) halo(g, x, y(v[i]), 70, "255,200,90", 0.5); if (seul() && !ok[i] && (t + i * 0.7) % 3.4 < 0.75) (g.fillStyle = "#ffdf90"), g.fillRect(x - 38, y(b) - 3, 76, 6); got(g, 34), mot(g, String(i + 1), x, 648, OR); }); temps(g, 1 - t / LIM);
    },
    vue(k) { const l = a.gens(), n = max(1, l.length), i = max(0, l.indexOf(k)), a1 = (p: number, r: number) => (n > N ? r % N === p : p % n === r); return { j: "serrure", l: but.flatMap((_, p) => (a1(p, i) ? [{ i: p, v: v[p], ok: ok[p] }] : [])), dit: n < 2 ? [] : but.flatMap((b, p) => ((n > N ? p === ((i % N) + 1) % N : a1(p, (i + n - 1) % n)) && !ok[p] ? [{ i: p, v: b }] : [])) }; },
    dit(_k, i, y) { if (v[i] === undefined || ok[i] || !(y >= 0 && y <= 1)) return; if (Math.abs(y - v[i]) > 0.09) a.son("tic", 0.25, 0.7 + y); v[i] = y; },
  }; return m;
}
function cierges(a: Aide, dur: number): Mini {
  const N = 7, on = Array<boolean>(N).fill(true), bascule = (i: number) => { for (const d of [-1, 0, 1]) on[(i + d + N) % N] = !on[(i + d + N) % N]; }; shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 1 + dur).forEach(bascule); let t = 0; const LIM = 80 - 10 * dur, vif = Array<number>(N).fill(1);
  const m: Mini = {
    nom: "Les cierges", regle: "Chacun entraîne ses deux voisins. Il les faut tous allumés.", fini: null,
    maj(dt) { t += dt; on.forEach((x, i) => (vif[i] += ((x ? 1 : 0) - vif[i]) * min(1, dt * 9))); if (on.every((x) => x)) m.fini = true; else if (t > LIM) m.fini = false; },
    peint(g, T) {
      on.forEach((_, i) => { const b = (i / N) * TAU - PI / 2, x = 800 + 330 * cos(b), y = 440 + 135 * sin(b), k = vif[i]; (g.fillStyle = "#e9d8b0"), coin(g, x - 15, y - 34, 30, 78, 6), g.fill(), (g.fillStyle = "rgba(60,30,10,.35)"), g.fillRect(x + 4, y - 30, 9, 70); if (k > 0.03) halo(g, x, y - 56, 90 * k, "255,180,80", 0.65), (g.fillStyle = "#fff0b8"), g.beginPath(), g.ellipse(x + 2 * sin(T * 5 + i), y - 54, 8 * k, 20 * k, 0, 0, TAU), g.fill(); got(g, 32), mot(g, String(i + 1), x, y + 18, "#3a200c", 0); }); temps(g, 1 - t / LIM);
    },
    vue(k) { const l = a.gens(), n = max(1, l.length), i = max(0, l.indexOf(k)); return { j: "cierges", l: on.flatMap((x, c) => ((n > N ? i % N === c : c % n === i) ? [{ i: c, on: x }] : [])) }; },
    dit(_k, i) { if (!(i >= 0 && i < N) || m.fini !== null) return; bascule(i), a.son(on[i] ? "allumette" : "eteint", 0.6), a.change(); },
  }; return m;
}
function devinette(a: Aide, dur: number): Mini {
  const N = dur > 2 ? 3 : 1, il = N > 1 ? 2 : 1, l = shuffle(DEVINETTES.map((_, i) => i).filter((i) => !a.graine?.includes(i))), pile = [...l, ...shuffle([...(a.graine ?? [])])].slice(0, N); let no = 0, justes = 0, t = 0, fin = 0, ordre: string[] = [], bon = 0, votes = new Map<number, number>(), pris = -1; const LIM = 45;
  const pose = () => { const [, ...r] = DEVINETTES[pile[no]]; (ordre = shuffle([...r])), (bon = ordre.indexOf(r[0])), (votes = new Map()), (pris = -1), (t = fin = 0), a.change(); }, m: Mini = {
    nom: "La devinette", regle: N > 1 ? "Deux bonnes réponses sur trois. La majorité l’emporte." : "Une seule réponse. La majorité l’emporte.", fini: null,
    maj(dt) {
      t += dt; const g = a.gens(); if (pris < 0 && (t > LIM || (g.length && g.every((k) => votes.has(k))))) { const c = ordre.map((_, i) => [...votes.values()].filter((x) => x === i).length); (pris = votes.size ? c.indexOf(max(...c)) : 9), (fin = t), pris === bon && justes++, a.son(pris === bon ? "bon" : "faux", 0.7, 0.8), a.change(); }
      if (pris >= 0 && t > fin + 2.2) { no++; if (justes >= il) m.fini = true; else if (no - justes > N - il || no >= N) m.fini = false; else pose(); }
    },
    peint(g) {
      (g.fillStyle = "rgba(14,9,7,.9)"), coin(g, 270, 210, 1060, 190, 14), g.fill(), (g.strokeStyle = "rgba(216,178,94,.8)"), (g.lineWidth = 3), g.stroke(); const q = DEVINETTES[pile[min(no, N - 1)]][0]; liv(g, 40); const mots = q.split(" "), li: string[] = [""]; for (const w of mots) { const s = `${li[li.length - 1]} ${w}`.trim(); g.measureText(s).width > 980 ? li.push(w) : (li[li.length - 1] = s); } li.forEach((s, i) => mot(g, s, 800, 305 + (i - (li.length - 1) / 2) * 48));
      ordre.forEach((s, i) => { const x = i % 2 ? 1075 : 525, y = 462 + floor(i / 2) * 92, k = back(t * 2.4 - i * 0.2); if (k <= 0) return; const v = pris >= 0 && i === bon, f = pris === i && i !== bon; g.save(), g.translate(x, y), g.scale(k, k), (g.fillStyle = v ? "#4d7a3a" : f ? "#8f2a1c" : "#e3cf9f"), coin(g, -250, -36, 500, 72, 8), g.fill(), got(g, 40), mot(g, s, 0, 0, v || f ? "#fff4d8" : "#2a170c", 0); if (pris >= 0) { const n = [...votes.values()].filter((z) => z === i).length; if (n) got(g, 34), mot(g, String(n), 220, 0, v || f ? "#fff" : "#7a2a14", 0); } g.restore(); }); if (pris < 0) temps(g, 1 - t / LIM);
    },
    vue: (k) => ({ j: "devinette", q: DEVINETTES[pile[min(no, N - 1)]][0], l: ordre, pris: votes.get(k) ?? -1, bon: pris >= 0 ? bon : -1 }),
    dit(k, i) { if (pris >= 0 || !ordre[i]) return; votes.set(k, i), a.son("pop", 0.4), a.change(); },
  }; pose(); return m;
}
function equilibre(a: Aide, dur: number): Mini {
  let x = 0, v = 0, t = -1.6, vent = 0, but = 0, chg = 0, dit = 0; const cote = new Map<number, number>(), LIM = 11 + 2 * dur, m: Mini = {
    nom: "La poutre", regle: "Tenez à gauche ou à droite pour compenser. Tous ensemble.", fini: null,
    maj(dt) {
      t += dt; if (t < 0) return; if (t > chg) (chg = t + 1.3 + random() * 1.4), (but = (random() < 0.5 ? -1 : 1) * (0.55 + 0.45 * random()) * (0.5 + 0.1 * dur)), a.son("whoosh", 0.35, 0.6); vent += (but - vent) * min(1, dt * 2); const l = a.gens(), p = l.reduce((s, k) => s + (cote.get(k) ?? 0), 0) / max(1, l.length);
      (v += (vent + 0.8 * x + 1.75 * p) * dt), (v *= Math.exp(-dt * 1.5)), (x += v * dt); if (Math.abs(x) >= 1) m.fini = false; else if (t > LIM) m.fini = true; if (t - dit > 0.6) (dit = t);
    },
    peint(g, T) {
      (g.fillStyle = "rgba(0,0,0,.4)"), g.fillRect(0, 190, 1600, 520); g.save(), g.translate(800, 610), (g.strokeStyle = "#5a3a20"), (g.lineWidth = 26), (g.lineCap = "round"), g.beginPath(), g.moveTo(-620, 6), g.lineTo(620, 6), g.stroke(), (g.strokeStyle = "#8a5f36"), (g.lineWidth = 8), g.beginPath(), g.moveTo(-620, 0), g.lineTo(620, 0), g.stroke(); g.rotate(x * 0.75);
      // One silhouette for everybody: they are roped together.
      (g.fillStyle = "#0a0706"), (g.strokeStyle = Math.abs(x) > 0.6 ? "#ff6a3a" : "#d8b25e"), (g.lineWidth = 3), g.beginPath(), g.moveTo(-20, 0), g.lineTo(-26, -120), g.lineTo(-22, -190), g.lineTo(22, -190), g.lineTo(26, -120), g.lineTo(20, 0), g.lineTo(6, 0), g.lineTo(0, -96), g.lineTo(-6, 0), g.closePath(), g.fill(), g.stroke(), g.beginPath(), g.arc(0, -218, 25, 0, TAU), g.fill(), g.stroke(), (g.lineWidth = 15), (g.strokeStyle = "#0a0706"), g.beginPath(), g.moveTo(-150, -150 + 24 * sin(T * 3)), g.quadraticCurveTo(0, -196, 150, -150 - 24 * sin(T * 3)), g.stroke(); g.restore();
      const k = vent / 0.9; (g.strokeStyle = "rgba(200,225,240,.5)"), (g.lineWidth = 3); for (let i = 0; i < 16; i++) { const u = (T * 0.7 * Math.sign(k || 1) + i * 0.137 + 9) % 1, X = 1600 * u, Y = 240 + ((i * 97) % 340); g.beginPath(), g.moveTo(X, Y), g.lineTo(X + 130 * k, Y + 5), g.stroke(); } got(g, 44); if (t < 0) mot(g, "En équilibre", 800, 270, OR); else temps(g, 1 - t / LIM);
    },
    vue: (k) => ({ j: "equilibre", cote: (cote.get(k) ?? 0) as -1 | 0 | 1 }), dit(k, c) { cote.set(k, c < 0 ? -1 : c > 0 ? 1 : 0); },
  }; return m;
}
export const mini = (j: JeuO, dur: number, a: Aide): Mini => ({ runes, souffle, serrure, cierges, devinette, equilibre })[j](a, dur);
