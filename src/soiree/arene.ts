// The same battle, in the hand: smaller, simpler, one's own side always at the bottom. And four cards to throw on it.
import { FICHES, HAUT, LARGE, limite, PONTS, RIVE, TOUTES, type Camp, type Carte } from "./bataille";
import { marcelRond } from "./arsenal";
import { canon, CAMPS, corps, TABLES } from "./combat-dessin";
import type { Vraie } from "./decks";
import { carte, colle, combattant, eclats, etoile, image, planche, POCHE, pouf } from "./encrage";
import { keep, kept } from "./fil";
import type { Main } from "./mallette";
import { ENCRE, fil, plein, teinte } from "./pantins";
import { abs, back, box, clamp, disc, floor, hypot, lerp, max, min, PI, sin, smooth, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { NOMS_CARTES } from "./troupes";
import { pave, rond, toileDe } from "./traits";
import type { Ordre, Vue } from "./vues";

type Dit = Extract<Vue, { t: "arene" }>;
type Film = Extract<Ordre, { film: number[] }>;
interface Lui { k: Carte; camp: Camp; d: number; x: number; y: number; x0: number; y0: number; pv: number; de: number; ne: number; coup: number; pas: number; s: 1 | -1; vu: number }
const RETARD = 0.14;
export function arene(k: Main, v: Dit): (Node | string)[] {
  // `prise`: the card in the hand; `doigt`: where it is held, or null when it only waits for a tap; `leve`: how far above the finger it floats.
  let prise = -1, doigt: { x: number; y: number } | null = null, debut = { x: 0, y: 0 }, tenue = false, id = -1, mousse = v.mousse, recu = 0, now = 0, W = 1, H = 1, refus = -9, manque = 0, appris = kept("soiree.arene") === "1", fond: HTMLCanvasElement | null = null, cleFond = "", secousse = -9, dit0 = "";
  const sorti = [0, 0, 0, 0], arrive = [-9, -9, -9, -9], eux = new Map<number, Lui>(), tours = [100, 100, 100, 100, 100, 100], touche = [-9, -9, -9, -9, -9, -9], mode = v.f === "marcel" ? "verre" : v.f, aPeindre: (() => void)[] = [];
  let posees: { x: number; y: number; de: number; c: Vraie }[] = [], faits: { k: string; camp: Camp; x: number; y: number; de: number }[] = [];
  const lieu = () => { const cw = min((W - 26) / 4, 104, (H * 0.235) / 1.42), ch = cw * 1.42, ey = H - ch - 50, fh = ey - 48; return { cw, ch, fh, ey, cy: H - ch - 8, gx: (W - (cw * 4 + 18)) / 2 }; };
  const reste = () => min(10, mousse + v.debit * (now - recu));
  // Along the table, and across it, seen from one's own end.
  const HAUTB = 44, BAS = 18, ici = (x: number, y: number): [number, number] => { const { fh } = lieu(), l = fh - HAUTB - BAS; return v.camp ? [W * (1 - y / HAUT), HAUTB + (l * x) / LARGE] : [(W * y) / HAUT, HAUTB + l * (1 - x / LARGE)]; };
  const vers = (X: number, Y: number): [number, number] => { const { fh } = lieu(), u = clamp((Y - HAUTB) / (fh - HAUTB - BAS)), w = clamp(X / W); return v.camp ? [u * LARGE, (1 - w) * HAUT] : [(1 - u) * LARGE, w * HAUT]; };
  /** Where it would really land. */
  const borne = (c: Carte, x: number, y: number): [number, number] => { const f = FICHES[c]; (x = clamp(x, 0.6, LARGE - 0.6)), (y = clamp(y, 0.5, HAUT - 0.5)); if ((!f.sort || f.roule) && !f.partout) { const L = limite(v.camp, y, v.tours); x = v.camp ? max(LARGE - L, x) : min(L, x); } return [x, y]; };
  const unite = () => W / HAUT;
  function decor(): HTMLCanvasElement {
    const { fh } = lieu(), cle = `${W}|${fh}`;
    if (fond && cle === cleFond) return fond;
    const z = min(3, devicePixelRatio), T = TABLES[mode], [, ym] = ici(RIVE, 5), h = (0.8 * (fh - HAUTB - BAS)) / LARGE, moi = CAMPS[v.camp], lui = CAMPS[v.camp ? 0 : 1];
    cleFond = cle;
    return (fond = toileDe(W * z, fh * z, (g) => {
      g.scale(z, z);
      for (const [y0, y1, c] of [[0, ym, lui], [ym, fh, moi]] as const) { (g.fillStyle = T.sol[0]), g.fillRect(0, y0, W, y1 - y0); for (let y = floor(y0 / 26); y * 26 < y1; y++) for (let x = 0; x < W / 26; x++) if ((x + y) % 2) (g.fillStyle = T.sol[2]), g.fillRect(x * 26, max(y0, y * 26), 26, min(26, y1 - y * 26)); (g.globalCompositeOperation = "color"), (g.fillStyle = c), (g.globalAlpha = 0.7), g.fillRect(0, y0, W, y1 - y0), (g.globalCompositeOperation = "source-over"), (g.globalAlpha = 0.12), g.fillRect(0, y0, W, y1 - y0), (g.globalAlpha = 1); }
      for (const p of PONTS) { const [x] = ici(9, p), l = unite() * 0.62; (g.globalAlpha = 0.6), pave(g, T.voie, x - l, HAUTB + 10, l * 2, fh - HAUTB - BAS - 14, l), (g.globalAlpha = 1); }
      (g.fillStyle = ENCRE), g.fillRect(0, ym - h - 5, W, h * 2 + 10), (g.fillStyle = T.eau[0]), g.fillRect(0, ym - h, W, h * 2), (g.fillStyle = T.eau[2]);
      for (const s of [-1, 1]) for (let x = 0; x <= W / 9; x++) disc(g, x * 9, ym + s * h, 6, 3 + 2 * sin(x * 2.1)), g.fill();
      for (const p of PONTS) { const [x] = ici(9, p), l = unite() * 0.72; pave(g, ENCRE, x - l - 3, ym - h - 9, l * 2 + 6, h * 2 + 18, 6); for (let i = 0; i < 5; i++) pave(g, i % 2 ? T.pont[0] : T.pont[1], x - l, ym - h - 6 + (i * (h * 2 + 12)) / 5, l * 2, (h * 2 + 12) / 5 - 1.5, 2); }
    }));
  }
  const NOMS = NOMS_CARTES[v.f], piece = (camp: Camp) => (v.ensemble && camp ? "marcel" : v.f), echelle = (c: Carte) => (unite() / 82) * (c === "tank" ? 1.3 : c === "essaim" || c === "bout" || c === "nuee" ? 1.45 : 1.32);
  function tour(g: G, n: number, t: number) {
    const camp = (n > 2 ? 1 : 0) as Camp, roi = n % 3 === 2, wx = roi ? 1.25 : 3.1, [x, y0] = ici(camp ? LARGE - wx : wx, roi ? 5 : PONTS[n % 3]), y = y0 + 8, z = (unite() / 82) * 0.88, pv = tours[n], sec = t - touche[n] < 0.2 ? 1 : 0;
    if (!v.tours[n]) { rond(g, "rgba(30,8,40,.45)", x, y, 26 * z * 2, 10); for (let i = 0; i < 6; i++) g.save(), g.translate(x - 22 + i * 9, y - 3 - ((i * 7) % 9)), g.rotate(i), pave(g, ENCRE, -7, -5, 14, 10, 2), pave(g, "#9a8a9a", -5, -3, 10, 6, 1), g.restore(); return; }
    rond(g, "rgba(30,8,40,.32)", x + 2, y + 2, (roi ? 96 : 74) * z, 26 * z), g.save(), g.translate(x + sec * 2 * sin(t * 90), y), g.scale(z, z), colle(g, corps(mode, roi, camp, pv < 34 ? 2 : pv < 67 ? 1 : 0), 0, 0, 0, 1);
    if (!roi) g.save(), g.translate(0, -112), g.rotate((camp === v.camp ? -1 : 1) * PI * 0.5), colle(g, canon(camp), 0, 0, 0, 1), g.restore();
    g.restore();
    if (roi) { const r = 50 * z; if (v.ensemble && camp) (g.fillStyle = ENCRE), disc(g, x, y - 112 * z, r + 3), g.fill(), marcelRond(g, x, y - 112 * z, r, t, 0.3); else for (const [i, w] of (v.ensemble ? [-0.74, 0.74] : [0]).entries()) (g.fillStyle = ENCRE), disc(g, x + w * r, y - 112 * z, r * 0.92 + 3), g.fill(), tete(g, v.noms[v.ensemble ? i : camp], x + w * r, y - 112 * z, r * 0.92, { t, joie: 0.3 }); }
    if (pv < 99.5) { const w = roi ? 58 : 42; pave(g, ENCRE, x - w / 2 - 2, y + 3, w + 4, 9, 4), pave(g, "#5a3a55", x - w / 2, y + 5, w, 5, 2), pave(g, pv < 30 ? "#ffcf3f" : CAMPS[camp], x - w / 2, y + 5, max(3, (w * pv) / 100), 5, 2); }
  }
  function guerrier(g: G, p: Lui, t: number) {
    const u = clamp((t - p.de) / RETARD), wx = lerp(p.x0, p.x, u), wy = lerp(p.y0, p.y, u), [x, y] = ici(wx, wy), F = FICHES[p.k], z = echelle(p.k), va = hypot(p.x - p.x0, p.y - p.y0) > 0.03 && !(p.d & 2), coup = t - p.coup, f = piece(p.camp), bas = y + 10, r = F.r * unite() * 0.8, ne = t - p.ne;
    if (va) p.pas += 0.016;
    if (p.d & 16) { for (let i = 0; i < 4; i++) rond(g, i % 2 ? "#9a6038" : "#7d4a28", x - 12 + i * 8, bas - 2 + 2 * sin(t * 20 + i * 2), 8, 6); return; }
    rond(g, "rgba(30,8,40,.3)", x, bas, r, r * 0.42), (g.strokeStyle = CAMPS[p.camp]), (g.lineWidth = 2.5), disc(g, x, bas, r, r * 0.42), g.stroke();
    if (p.d & 64) rond(g, "rgba(120,220,120,.85)", x, bas + 1, r * 1.1, r * 0.4); if (p.d & 4) etoile(g, x, bas - 18, 24, "rgba(255,225,90,.45)", t * 2, 10, 0.7, 0);
    const chute = ne < 0.3 ? (1 - ne / 0.3) ** 2 * 60 : 0, tape = coup < 0.26 ? sin((coup / 0.26) * PI) : 0;
    p.d & 32 && (g.globalAlpha = 0.6), g.save(), g.translate(x, bas - chute - (va ? 2 * abs(sin(p.pas * 14)) : 0) + (p.camp === v.camp ? -1 : 1) * 6 * tape * (F.portee < 1.2 ? 1 : -0.4)), g.rotate(p.s * 0.16 * tape), g.scale(1 + 0.12 * tape, 1 - 0.08 * tape), combattant(g, f, p.k, image(p.pas * 6, coup, va, t, POCHE), 0, 0, z, p.s, POCHE), g.restore(), (g.globalAlpha = 1);
    if (p.d & 2) (g.globalAlpha = 0.6), box(g, x - r, bas - r * 2.4, r * 2, r * 2.6, 6), plein(g, "#b6ecff", 2.5), (g.globalAlpha = 1);
    if (p.pv < 99) { const w = p.k === "tank" ? 34 : 24, h = bas - (F.vole ? 74 : p.k === "tank" ? 82 : F.r < 0.35 ? 36 : 66) * (unite() / 36); pave(g, ENCRE, x - w / 2 - 1.5, h - 1.5, w + 3, 7, 3), pave(g, CAMPS[p.camp], x - w / 2, h, max(2, (w * p.pv) / 100), 4, 2); }
  }
  /** What would happen, if it were let go now. */
  function fantome(g: G, c: Vraie, X: number, Y: number, t: number) {
    const [vx, vy] = vers(X, Y), [wx, wy] = borne(c, vx, vy), [x, y] = ici(wx, wy), F = FICHES[c], u = unite(), kx = u, ky = ((lieu().fh - HAUTB - BAS) / LARGE), cher = F.prix > reste();
    const cercle = (r: number, col: string) => { g.save(), (g.fillStyle = col), (g.globalAlpha = 0.24), disc(g, x, y, r * kx, r * ky), g.fill(), (g.globalAlpha = 1), g.setLineDash([9, 7]), (g.lineDashOffset = -t * 22), (g.strokeStyle = col), (g.lineWidth = 3), g.stroke(), g.restore(); };
    if (F.roule) { const s = v.camp ? -1 : 1, [, y2] = ici(clamp(wx + s * F.portee, 0, LARGE), wy), l = F.r * kx; (g.fillStyle = "rgba(255,227,107,.32)"), g.fillRect(x - l, y2, l * 2, y - y2), g.beginPath(), g.moveTo(x - 14, y2 + 14), g.lineTo(x, y2 - 2), g.lineTo(x + 14, y2 + 14), (g.strokeStyle = "#ffe36b"), (g.lineWidth = 5), g.stroke(); }
    else if (F.sort) cercle(F.r, c === "elan" || c === "double" ? "#8dffb0" : "#ffe36b");
    else {
      if (F.portee > 1.2) cercle(F.portee, "#fff");
      if (F.vite) {
        // Which way it will go.
        const s = v.camp ? -1 : 1, la = wy < HAUT / 2 ? 0 : 1, n = (v.camp ? 0 : 3) + la, cible = v.tours[n] ? ([v.camp ? 3.1 : LARGE - 3.1, PONTS[la]] as const) : ([v.camp ? 1.25 : LARGE - 1.25, 5] as const), l: [number, number][] = [[x, y]];
        if ((v.camp ? wx > RIVE : wx < RIVE) && !F.vole && !F.saute) l.push(ici(RIVE - s * 1.2, PONTS[la]), ici(RIVE + s * 1.2, PONTS[la])); l.push(ici(cible[0], cible[1]));
        g.save(), (g.lineCap = g.lineJoin = "round"), g.setLineDash([1, 13]), (g.lineDashOffset = -t * 40); for (const [w, q] of [[9, "rgba(20,8,30,.6)"], [5, "#fff6e2"]] as const) { (g.lineWidth = w), (g.strokeStyle = q), g.beginPath(), l.forEach(([a, b]) => g.lineTo(a, b)), g.stroke(); } g.restore();
        const [a, b] = l[l.length - 1]; (g.strokeStyle = "#fff6e2"), (g.lineWidth = 3), disc(g, a, b - 14, 24 + 3 * sin(t * 6)), g.stroke();
      }
    }
    const bas = y + 10; rond(g, "rgba(20,8,30,.4)", x, bas, u * 0.55, u * 0.2), (g.globalAlpha = cher ? 0.4 : 0.92);
    const n = min(3, max(1, F.n)); for (let i = 0; i < n; i++) combattant(g, v.f, c, POCHE.m + POCHE.c, x + (n > 1 ? [-15, 15, 0][i] : 0), bas + (i === 2 ? 5 : 0) + (F.roule ? 12 : 0), echelle(c) * 1.1, 1, POCHE);
    g.globalAlpha = 1;
  }
  const z = k.el("div", { class: "pave stick nu" }, k.toile((g, w, h, t) => {
    if (!recu) recu = t; (W = w), (H = h), (now = t);
    if (aPeindre.length) aPeindre.shift()!();
    const { cw, ch, fh, ey, cy, gx } = lieu(), m = reste(), c = prise >= 0 ? (v.main[prise] as Vraie) : null, F = c && FICHES[c], partout = !!F && ((F.sort && !F.roule) || !!F.partout), choc = t - secousse < 0.35 ? 4 * (1 - (t - secousse) / 0.35) : 0;
    g.save(), box(g, 0, 0, W, fh, 18), g.clip(), g.save(), g.translate(choc * sin(t * 90), choc * sin(t * 70)), g.drawImage(decor(), 0, 0, W, fh);
    // Where it may go, and where it may not.
    if (c) {
      const p = 0.5 + 0.5 * sin(t * 5), zones: [number, number, number, number][] = [];
      if (partout) zones.push([0, 0, W, fh]);
      else for (const la of [0, 1]) { const wy = la ? HAUT * 0.75 : HAUT * 0.25, L = limite(v.camp, wy, v.tours), [, y] = ici(v.camp ? LARGE - L : L, wy), [x0] = ici(0, la * 5), [x1] = ici(0, la * 5 + 5); zones.push([min(x0, x1), y - 4, W / 2, fh - y + 4]), (g.fillStyle = "rgba(20,8,34,.62)"), g.fillRect(min(x0, x1), 0, W / 2, y - 4); }
      for (const [x, y, l, q] of zones) (g.fillStyle = `rgba(120,255,170,${0.1 + 0.12 * p})`), g.fillRect(x, y, l, q);
      if (!partout) { g.save(), g.setLineDash([12, 8]), (g.lineDashOffset = -t * 30), (g.strokeStyle = "#8dffb0"), (g.lineWidth = 4), g.beginPath(); const [a, b] = zones.sort((q, r) => q[0] - r[0]); g.moveTo(0, a[1]), g.lineTo(W / 2, a[1]), g.lineTo(W / 2, b[1]), g.lineTo(W, b[1]), g.stroke(), g.restore(); }
    }
    for (const [n] of tours.entries()) if ((n > 2 ? 1 : 0) !== v.camp && (n % 3 !== 2 || true)) tour(g, n, t);
    const l = [...eux.values()].sort((a, b) => (v.camp ? a.x - b.x : b.x - a.x) + ((FICHES[a.k].vole ? 9 : 0) - (FICHES[b.k].vole ? 9 : 0)));
    for (const n of [0, 1, 2]) tour(g, v.camp ? n + 3 : n, t);
    l.forEach((p) => guerrier(g, p, t));
    faits = faits.filter((e) => t - e.de < 0.8);
    for (const e of faits) { const [x, y] = ici(e.x, e.y), u = (t - e.de) / 0.8; if (e.k === "mort") pouf(g, x, y, 34, u * 1.6, 5); else if (e.k === "coup") u < 0.25 && etoile(g, x, y - 10, 13 * back(u * 9), "#fff", e.x, 7, 0.45, 2.5); else if (e.k === "boum" || e.k === "tour" || e.k === "roi") u < 0.4 && etoile(g, x, y - 8, 52 * back(u * 6), "#ffcf3f", 1, 11, 0.6, 4), pouf(g, x, y, 70, u, 8, "#fff1dc"); else if (e.k === "sort") eclats(g, x, y, 60, u, 10, CAMPS[e.camp]); else if (e.k === "pose") (g.strokeStyle = CAMPS[e.camp]), (g.lineWidth = 4 * (1 - u)), disc(g, x, y, 12 + 44 * u, 8 + 28 * u), g.stroke(); }
    posees = posees.filter((q) => t - q.de < 0.5 && ![...eux.values()].some((p) => p.camp === v.camp && p.ne > q.de && hypot(p.x - q.x, p.y - q.y) < 1.4));
    for (const q of posees) { const [x, y] = ici(q.x, q.y); combattant(g, v.f, q.c, POCHE.m + POCHE.c, x, y + 10 - 30 * (1 - smooth((t - q.de) / 0.2)), echelle(q.c) * 1.1, 1, POCHE); }
    const vise = doigt && c && doigt.y < ey - 30 ? doigt : null, haut = vise ? min(46, hypot(vise.x - debut.x, vise.y - debut.y) * 0.6) : 0;
    if (vise && c) fantome(g, c, vise.x, vise.y - haut, t);
    g.restore();
    if (c && !vise && !partout) { const [, y] = ici(v.camp ? LARGE - 5 : 5, 5); g.globalAlpha = 0.75 + 0.25 * sin(t * 5), write(g, "Posez ici", W / 2, y + 4, { size: 30, color: "#fff", shade: "rgba(10,40,20,.8)" }), (g.globalAlpha = 1); }
    else if (c && !vise) write(g, "N’importe où", W / 2, fh * 0.5, { size: 30, color: "#fff", shade: "rgba(10,40,20,.8)" });
    // Until one card has been put down, a hand shows how.
    if (!appris && v.parti && prise < 0) { const u = (t * 0.55) % 1.25, q = smooth(clamp((u - 0.15) / 0.6)), [, by] = ici(v.camp ? LARGE - 6 : 6, 5), X = lerp(gx + cw * 0.5, W * 0.3, q), Y = lerp(fh + 90, by, q); g.globalAlpha = u > 1 ? 0 : 1; if (q > 0.05) combattant(g, v.f, v.main[0], POCHE.m + POCHE.c, X, Y - 6, echelle(v.main[0]), 1, POCHE); main(g, X + 4, Y + 6, 1.1 - 0.12 * (u > 0.12 && u < 0.85 ? 1 : 0)), (g.globalAlpha = 1), write(g, "Glissez une carte ici", W / 2, by - 58, { size: 26, w: W * 0.9, rows: 1, color: "#fff", shade: "rgba(20,8,30,.8)" }); }
    if (!v.parti) (g.fillStyle = "rgba(20,8,34,.45)"), g.fillRect(0, 0, W, fh), write(g, "Votre camp est en bas", W / 2, fh * 0.72, { size: 26, w: W * 0.9, rows: 1, color: "#fff" });
    g.restore(), box(g, 0, 0, W, fh, 18), (g.strokeStyle = ENCRE), (g.lineWidth = 4), g.stroke();
    // The line that says what one is holding, or what comes next.
    const y = fh + 6, dur = t - refus < 1.6;
    pave(g, dur ? "#c2263c" : "rgba(0,0,0,.36)", 0, y, W, 38, 12);
    if (dur) write(g, manque > 0 ? `Il manque ${manque}` : "Pas là", W / 2, y + 20, { size: 21, color: "#fff" });
    else if (c) write(g, NOMS[c][0], 12, y + 13, { size: 17, color: "#ffcf3f", align: "left" }), write(g, NOMS[c][1], 12, y + 28.5, { size: 13.5, w: W - 24, rows: 1, color: "#fff6e2", family: "'Archivo Variable', sans-serif", weight: 600, align: "left" });
    else { const s = v.suite as Vraie; carte(g, v.f, s, 9, y + 3, 22, { nom: "" }), write(g, `Ensuite : ${NOMS[s][0]}`, 42, y + 20, { size: 16, w: W - 60, rows: 1, color: "rgba(255,246,226,.85)", align: "left" }); }
    // What is left to spend.
    pave(g, ENCRE, 20, ey, W - 20, 22, 11), pave(g, "#4a2a62", 23, ey + 3, W - 26, 16, 8); const pas = (W - 40) / 10;
    for (let q = 0; q < 10; q++) { const o = clamp(m - q); if (o > 0.04) pave(g, o < 1 ? "#7a3fae" : "#c46cff", 34 + q * pas, ey + 4, max(3, (pas - 3) * o), 14, 5), o === 1 && pave(g, "rgba(255,255,255,.5)", 37 + q * pas, ey + 6, pas - 10, 3, 1.5); if (c && F && q === F.prix - 1) (g.fillStyle = "#fff"), g.fillRect(34 + (q + 1) * pas - 2.5, ey + 1, 3, 20); }
    rond(g, ENCRE, 17, ey + 11, 18, 18), rond(g, "#a24be8", 17, ey + 11, 14.5, 14.5), write(g, String(floor(m)), 17, ey + 12, { size: 20, color: "#fff" });
    v.main.forEach((q, i) => {
      sorti[i] = lerp(sorti[i], prise === i ? 1 : 0, 0.3); if (prise === i && vise) return;
      const a = clamp((t - arrive[i]) * 4), prix = FICHES[q].prix, x = gx + i * (cw + 6), Y = cy - 11 * sorti[i] + (1 - back(a)) * 50 + (dur && prise === i ? 0 : 0) + (dur && refus > 0 && prise === i ? 3 * sin(t * 60) * (t - refus < 0.4 ? 1 : 0) : 0), plus = m >= prix;
      if (prise === i) box(g, x - 4, Y - 4, cw + 4, ch + 4, 14), (g.fillStyle = "#ffe36b"), g.fill();
      carte(g, v.f, q as Vraie, x + 3, Y + 3, cw - 9, { paye: plus ? 1 : m / prix });
      if (!plus) write(g, `${Math.ceil((prix - m) / max(0.1, v.debit || 0.5))} s`, x + cw / 2, Y + ch * 0.45, { size: 22, color: "#fff", shade: ENCRE });
    });
  }, true));
  /** A glove, one finger out. */
  function main(g: G, x: number, y: number, s: number) { g.save(), g.translate(x, y), g.scale(s, s), g.rotate(-0.2); const doigts = (c: string, b: number) => { (g.fillStyle = c), box(g, -6 - b, -4 - b, 13 + b * 2, 34 + b * 2, 7), g.fill(), box(g, -10 - b, 16 - b, 34 + b * 2, 28 + b * 2, 11), g.fill(); }; doigts(ENCRE, 3.5), doigts("#fff6e2", 0), [7, 14].forEach((q) => fil(g, teinte("#fff6e2", -0.35), 2, q, 18, q, 28)), g.restore(); }
  const ou = (e: PointerEvent) => { const b = z.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H }; };
  const non = (q: number) => ((refus = now), (manque = q), k.vibre([20, 30, 20]), k.bip(180, 0.12, "square", 120));
  const lache = (p: { x: number; y: number }) => {
    const { ey } = lieu(), c = v.main[prise] as Vraie | undefined;
    if (!c || p.y > ey - 30) return;
    const F = FICHES[c]; if (F.prix > reste()) return void non(Math.ceil(F.prix - reste()));
    const haut = min(46, hypot(p.x - debut.x, p.y - debut.y) * 0.6), [x, y] = ((q) => borne(c, q[0], q[1]))(vers(p.x, p.y - haut));
    (mousse = reste() - F.prix), (recu = now), posees.push({ x, y, de: now, c }), appris || ((appris = true), keep("soiree.arene", "1"));
    k.vibre(25), k.bip(300, 0.1, "triangle", 520), k.dis({ r: "arene", c: prise, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }), (prise = -1);
  };
  z.addEventListener("pointerdown", (e) => {
    e.preventDefault(); const p = ou(e), { cw, cy, ey, gx } = lieu(); if (!v.parti || id >= 0) return;
    (id = e.pointerId), (debut = p); try { z.setPointerCapture(id); } catch { /* Already gone. */ }
    if (p.y > cy - 14) { const i = clamp(floor((p.x - gx) / (cw + 6)), 0, 3); (tenue = prise === i), (prise = i), (doigt = p), k.vibre(10); }
    else if (prise >= 0 && p.y < ey - 30) doigt = p;
  });
  z.addEventListener("pointermove", (e) => { if (e.pointerId === id && doigt) doigt = ou(e); });
  z.addEventListener("pointerup", (e) => { if (e.pointerId !== id) return; const p = ou(e), { cy } = lieu(); if (doigt) { if (debut.y > cy - 14 && hypot(p.x - debut.x, p.y - debut.y) < 14) tenue && (prise = -1); else if (debut.y > cy - 14 && p.y > lieu().ey - 30) prise = -1; else lache(p); } (doigt = null), (id = -1); });
  z.addEventListener("pointercancel", () => ((doigt = null), (id = -1)));
  k.film((o: Film) => {
    const l = o.film, vus = new Set<number>();
    for (let i = 0; i + 5 < l.length; i += 6) {
      const [n, q, d, x_, y_, pv] = l.slice(i, i + 6), x = x_ / 20, y = y_ / 20, a = eux.get(n); vus.add(n);
      if (!a) { eux.set(n, { k: TOUTES[q], camp: (d & 1) as Camp, d, x, y, x0: x, y0: y, pv, de: now, ne: now, coup: -9, pas: n * 0.3, s: 1, vu: now }); continue; }
      const u = clamp((now - a.de) / RETARD); (a.x0 = lerp(a.x0, x, 0) + (a.x - a.x0) * u), (a.y0 = a.y0 + (a.y - a.y0) * u), (a.x = x), (a.y = y), (a.pv = pv), (a.de = now);
      if (d & 8 && !(a.d & 8)) a.coup = now; const dx = (v.camp ? -1 : 1) * (a.y - a.y0); if (abs(dx) > 0.04) a.s = dx > 0 ? 1 : -1; a.d = d;
    }
    for (const n of eux.keys()) if (!vus.has(n)) eux.delete(n);
    o.tours.forEach((p, i) => { if (p < tours[i] - 0.2) touche[i] = now; tours[i] = p; });
    for (const [q, camp, x, y] of o.faits) { faits.push({ k: q, camp: camp as Camp, x: x / 20, y: y / 20, de: now }); if (q === "tour" || q === "roi") (secousse = now), k.vibre([40, 40, 80]); }
    if (id < 0 || abs(o.mousse - reste()) > 1.2) (mousse = o.mousse), (recu = now);
  });
  // Its sheets are drawn one by one, before they are needed.
  const vues = new Set<Carte>(), prevoit = () => { for (const c of [...v.main, v.suite]) if (!vues.has(c)) vues.add(c), aPeindre.push(() => planche(v.f, c, POCHE)), aPeindre.push(() => carte(g0, v.f, c as Vraie, 0, 0, 10)); }, g0 = document.createElement("canvas").getContext("2d")!;
  prevoit();
  const mot = k.el("span", {}), points = k.el("i", {}), bois = k.el("button", { class: "gros boire" }, mot, points);
  const dit = () => { const q = v.f === "nuage" ? "Une taffe" : v.f === "eau" ? "Une gorgée d’eau" : "Une gorgée", s = `${v.gorgees}`; if (s === dit0) return; (dit0 = s), (mot.textContent = v.gorgees ? `${q} = +4` : "Plus rien à boire"), (points.textContent = "●".repeat(v.gorgees) + "○".repeat(3 - v.gorgees)), bois.toggleAttribute("disabled", !v.gorgees); };
  bois.addEventListener("click", () => { if (v.gorgees && v.parti) k.vibre(30), k.dis({ r: "arene_bois" }); });
  dit();
  k.suivre((q) => { if (q.t !== "arene") return; if (prise >= 0 && q.main[prise] !== v.main[prise]) (prise = -1), (doigt = null); q.main.forEach((c, i) => { if (c !== v.main[i]) arrive[i] = now; }), (v = q), (mousse = q.mousse), (recu = now), prevoit(), dit(); });
  return [z, bois];
}
