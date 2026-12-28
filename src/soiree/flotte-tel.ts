// « Tous au fond », in the hand: two seas, one to hide in and one to empty. And a red button.
import { colle, mot } from "./encrage";
import { auHasard, at, cases, DE, dedans, EAU, COULE, LONG, N, NAVIRES, neuf, tient, TOUCHE, trajet, type Arme, type Bateau, type Navire, type Ordre } from "./flotte";
import { bassin, caisse, compte, couche, epave, flanc, marques, obus, peau, poisson } from "./flotte-dessin";
import type { Main } from "./mallette";
import { ENCRE } from "./pantins";
import { abs, back, box, clamp, disc, floor, hypot, min, PI, sin, write, type G } from "./pinceau";
import { pave, rond, trait } from "./traits";
import type { Reponse, Vue } from "./vues";

type Dit = Extract<Vue, { t: "flotte" }>;
/** Name, and what it does: few words, large. */
const ARMES: Record<Arme, [string, string]> = { tir: ["Tir", "Touchez où tirer"], salve: ["Salve", "Trois obus en ligne"], torpille: ["Torpille", "File droit, s’arrête au premier bateau"], jumelles: ["Jumelles", "Compte ce qui se cache dans le carré"], fuite: ["Fuite", "Un bateau, puis une flèche"] };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** One of the boards, where it is on the screen. */
interface Plan { moi: boolean; x: number; y: number; c: number; b: number }
export function flotte(k: Main, v: Dit): (Node | string | false)[] {
  let arme: Arme = "tir", tirs: [number, number][] = [], point: [number, number] | null = null, debout = false, chezMoi = v.ph === "place" || v.ph === "fuis", choisi: Navire | null = null, pas: [number, number] | null = null, now = 0, refus = -9, plans: Plan[] = [];
  let pose: Bateau[] = [], prise: { k: Navire; dx: number; dy: number; x: number; y: number; v: boolean; bouge: boolean } | null = null, pris = v.pret, envoye = 0, appuie = false, arrivee = -9, ph0 = v.ph;
  const bois = new Map<string, HTMLCanvasElement>(), miens = () => pose.filter((b) => v.mienne.some((q) => q.k === b.k && q.moi)), siens = () => pose.filter((b) => !miens().includes(b));
  const relit = () => { pose = v.mienne.map((b) => ({ ...neuf(b.k, b.x, b.y, b.v), pv: b.pv })); };
  relit();
  const dis = (r: Omit<Extract<Reponse, { r: "flotte" }>, "n" | "r">) => k.dis({ r: "flotte", ...r }), non = () => ((refus = now), k.vibre([18, 30, 18]), k.bip(170, 0.12, "square", 120));
  const depose = (ok = false) => { (envoye = now), dis({ a: "place", l: miens().map((b) => [b.x, b.y, b.v]), ok }); };
  const fuit = () => v.ph === "fuis" || (v.ph === "ordre" && arme === "fuite"), peut = (b: Bateau, dx: number, dy: number) => { const q = { ...b, x: b.x + dx, y: b.y + dy }; return tient(pose, q, b) && cases(q).every(([x, y]) => v.mm[at(x, y)] !== COULE); };
  /** What the button would send, if one pressed it now. */
  const ordre = (): Ordre | null => {
    if (fuit()) return choisi && pas ? { a: "fuite", b: NAVIRES.indexOf(choisi), dx: pas[0], dy: pas[1] } : null;
    if (arme === "tir") return tirs.length ? { a: "tir", p: tirs } : null;
    if (!point) return null;
    const [x, y] = point;
    return arme === "salve" ? { a: "salve", x, y, v: debout } : arme === "torpille" ? { a: "torpille", l: debout ? x : y, v: debout } : { a: "jumelles", x, y };
  };
  const complet = () => (arme === "tir" && !fuit() ? tirs.length >= min(v.obus, v.eux.filter((m) => m !== EAU && m !== TOUCHE && m !== COULE).length) : !!ordre());
  // --- Drawing
  const mireSur = (g: G, p: Plan, o: Ordre, col: string, t: number, a = 1) => {
    const X = (x: number) => p.x + p.b + (x + 0.5) * p.c, Y = (y: number) => p.y + p.b + (y + 0.5) * p.c, l = trajet(o), z = 1 + 0.06 * sin(t * 7);
    g.globalAlpha = a;
    if (o.a === "torpille") {
      const [x0, y0] = l[0], [x1, y1] = l[N - 1]; g.save(), g.setLineDash([p.c * 0.24, p.c * 0.2]), (g.lineDashOffset = -t * 60), trait(g, ENCRE, p.c * 0.2, X(x0), Y(y0), X(x1), Y(y1)), trait(g, col, p.c * 0.11, X(x0), Y(y0), X(x1), Y(y1)), g.restore();
      const u = (t * 0.6) % 1; g.save(), g.translate(X(x0 + (x1 - x0) * u), Y(y0 + (y1 - y0) * u)), o.v && g.rotate(PI / 2), colle(g, poisson(), 0, 0, 0, p.c / 105), g.restore();
    } else if (o.a === "jumelles") { const [x, y] = [o.x, o.y]; g.save(), g.beginPath(), g.rect(p.x + p.b, p.y + p.b, N * p.c, N * p.c), g.clip(), box(g, X(x) - 1.45 * p.c, Y(y) - 1.45 * p.c, 2.9 * p.c, 2.9 * p.c, p.c * 0.3), (g.fillStyle = "rgba(255,255,255,.26)"), g.fill(), (g.lineWidth = p.c * 0.15), (g.strokeStyle = ENCRE), g.stroke(), (g.lineWidth = p.c * 0.08), (g.strokeStyle = col), g.stroke(), g.restore(); }
    else for (const [i, [x, y]] of l.entries()) { const r = p.c * 0.36 * z, cx = X(x), cy = Y(y); for (const [w, c] of [[p.c * 0.17, ENCRE], [p.c * 0.09, col]] as const) { (g.lineWidth = w), (g.strokeStyle = c), disc(g, cx, cy, r), g.stroke(); for (const [a1, b1] of DIRS) trait(g, c, w, cx + a1 * r * 0.7, cy + b1 * r * 0.7, cx + a1 * r * 1.28, cy + b1 * r * 1.28); } if (o.a === "tir" && l.length > 1) write(g, String(i + 1), cx, cy + 1, { size: p.c * 0.4, color: "#fff", shade: ENCRE }); }
    g.globalAlpha = 1;
  };
  const moi_ = () => peau(v.peau)[0], fleche = (g: G, x: number, y: number, r: number, dx: number, dy: number, on: boolean) => { rond(g, ENCRE, x, y, r + 2.5), rond(g, on ? "#ffcf3f" : "#fff6e2", x, y, r), g.save(), g.translate(x, y), g.rotate(Math.atan2(dy, dx)), (g.fillStyle = ENCRE), g.beginPath(), g.moveTo(r * 0.6, 0), g.lineTo(-r * 0.32, -r * 0.55), g.lineTo(-r * 0.32, r * 0.55), g.fill(), g.restore(); };
  /** Where the four arrows are: past each end of the boat, but never off the board. */
  const fleches = (p: Plan, b: Bateau) => { const l = cases(b), cx = (l[0][0] + l[l.length - 1][0]) / 2, cy = (l[0][1] + l[l.length - 1][1]) / 2, m = LONG[b.k] / 2; return DIRS.filter(([a, d]) => peut(b, a, d)).map(([a, d]) => { const e = b.v ? (d ? m + 0.5 : 1) : a ? m + 0.5 : 1; return { a, d, x: p.x + p.b + clamp(cx + 0.5 + a * e, 0.42, N - 0.42) * p.c, y: p.y + p.b + clamp(cy + 0.5 + d * e, 0.42, N - 0.42) * p.c }; }); };
  function tableau(g: G, p: Plan, t: number) {
    const z = min(3, devicePixelRatio), cle = `${v.mode}|${p.c.toFixed(1)}|${p.b}`; let f = bois.get(cle);
    if (!f) bois.size > 5 && bois.clear(), bois.set(cle, (f = bassin(v.mode, p.c * z, p.b * z, p.b > 9)));
    g.drawImage(f, p.x - 4 / z, p.y - 4 / z, f.width / z, f.height / z);
    const x = p.x + p.b, y = p.y + p.b, R = min(1.2, (p.c * z) / 100);
    if (p.moi) {
      v.coules.forEach((b) => epave(g, b.k, b.p, x + b.x * p.c, y + b.y * p.c, p.c, b.v, t, R));
      const chute = clamp((t - arrivee) * 2.4), bouge = fuit() && choisi && pas;
      pose.forEach((b, i) => {
        const q = v.mienne.find((o) => o.k === b.k), tenu = prise?.k === b.k && prise.bouge, u = back(clamp(chute * 2 - i * 0.25)), flotte_ = 0.02 * p.c * sin(t * 2 + i); if (!q || u < 0.02) return;
        if (tenu) { const bon = tient(pose, { ...b, x: prise!.x, y: prise!.y, v: prise!.v }, b); for (const [a, d] of cases({ ...b, x: prise!.x, y: prise!.y, v: prise!.v })) dedans(a, d) && pave(g, bon ? "rgba(140,255,170,.65)" : "rgba(255,50,80,.6)", x + a * p.c + 2, y + d * p.c + 2, p.c - 4, p.c - 4, 7); g.save(), (g.globalAlpha = 0.9), couche(g, b.k, q.p, x + prise!.dx, y + prise!.dy, p.c, b.v, R), g.restore(); return; }
        const dec = bouge && choisi === b.k; if (dec) { g.save(), (g.globalAlpha = 0.35), couche(g, b.k, q.p, x + b.x * p.c, y + b.y * p.c, p.c, b.v, R), g.restore(); }
        const X = b.x + (dec ? pas![0] : 0), Y = b.y + (dec ? pas![1] : 0); if (fuit() && choisi === b.k) for (const [a, d] of cases({ ...b, x: X, y: Y })) pave(g, "rgba(255,227,107,.55)", x + a * p.c + 1, y + d * p.c + 1, p.c - 2, p.c - 2, 7);
        g.save(), (g.globalAlpha = (v.ph === "place" || fuit()) && !q.moi ? 0.55 : 1), couche(g, b.k, q.p, x + X * p.c, y + Y * p.c + flotte_ + (1 - u) * 40, p.c, b.v, R), g.restore();
        const m = Array(N * N).fill(0) as number[]; cases({ ...b, x: X, y: Y }).forEach(([a, d], n) => q.pv[n] && dedans(a, d) && (m[at(a, d)] = TOUCHE)), marques(g, m, x, y, p.c, t, R);
      });
      marques(g, v.mm.map((m) => (m === TOUCHE || m === COULE ? 0 : m)), x, y, p.c, t, R);
      if (v.bete) { const [col, l] = v.bete; (g.fillStyle = `rgba(224,36,79,${0.28 + 0.14 * sin(t * 7)})`), col ? g.fillRect(x + l * p.c, y, p.c, N * p.c) : g.fillRect(x, y + l * p.c, N * p.c, p.c); }
      const b = fuit() && choisi ? pose.find((q) => q.k === choisi) : null; if (b) for (const f of fleches(p, b)) fleche(g, f.x, f.y, p.c * 0.34, f.a, f.d, !!pas && pas[0] === f.a && pas[1] === f.d);
    } else {
      v.morts.forEach((b) => epave(g, b.k, b.p, x + b.x * p.c, y + b.y * p.c, p.c, b.v, t, R));
      g.save(), g.beginPath(), g.rect(p.x, p.y, N * p.c + p.b * 2, N * p.c + p.b * 2), g.clip(), v.vus.forEach(([a, d, n]) => compte(g, x + (a + 0.5) * p.c, y + (d + 0.5) * p.c, n, p.c, t)), g.restore(), marques(g, v.eux, x, y, p.c, t, R);
      if (v.autre) for (const o of v.autre.o) o.a !== "fuite" && mireSur(g, p, o, peau(v.peau ? 0 : 1)[0], t, 0.75);
      const o = v.ph === "ordre" ? ordre() : null; if (o && o.a !== "fuite") mireSur(g, p, o, moi_(), t);
    }
    if (v.caisse) caisse(g, x + (v.caisse[0] + 0.5) * p.c, y + (v.caisse[1] + 0.5) * p.c, p.c / 96, t);
  }
  const z = k.el("div", { class: "pave stick nu" }, k.toile((g, w, h, t) => {
    if (arrivee < 0) arrivee = t; now = t;
    const seul = v.ph !== "attend", b = seul ? min(24, w * 0.062) : 9, cote = (l: number) => (l - 2 * b - 4) / N;
    if (seul) { const c = cote(min(w, h)); plans = [{ moi: chezMoi, c, b, x: (w - c * N - 2 * b) / 2, y: (h - c * N - 2 * b) / 2 }]; }
    // Nothing to do: both of them, to watch.
    else { const haut = h > w * 1.05, c = cote(haut ? min(w, (h - 44) / 2) : min(h - 30, w / 2 - 4)), l = c * N + 2 * b; plans = haut ? [{ moi: false, c, b, x: (w - l) / 2, y: h / 2 - l - 1 }, { moi: true, c, b, x: (w - l) / 2, y: h / 2 + 22 }] : [{ moi: false, c, b, x: 0, y: (h - l) / 2 + 10 }, { moi: true, c, b, x: w - l, y: (h - l) / 2 + 10 }]; }
    const choc = t - refus < 0.35 ? 5 * sin(t * 70) * (1 - (t - refus) / 0.35) : 0;
    g.save(), g.translate(choc, 0), plans.forEach((p) => tableau(g, p, t));
    if (!seul) plans.forEach((p) => write(g, p.moi ? "Chez vous" : "En face", p.x + (p.c * N + 2 * p.b) / 2, p.y - 10, { size: 16, color: p.moi ? "#ffcf3f" : "#fff6e2" }));
    if (v.ph === "place" && pris) { const p = plans[0]; mot(g, "PRÊT", p.x + p.c * 3 + p.b, p.y + p.c * 3 + p.b, p.c * 1.5, "#ffcf3f", -0.1); }
    g.restore();
  }, true));
  // --- Fingers
  const ou = (e: PointerEvent) => { const b = z.getBoundingClientRect(), p = plans[0], X = e.clientX - b.left, Y = e.clientY - b.top; return { X, Y, x: X - p.x - p.b, y: Y - p.y - p.b, a: floor((X - p.x - p.b) / p.c), d: floor((Y - p.y - p.b) / p.c), p }; };
  const vise = () => { dis({ a: "vise", o: ordre() }), mets(); };
  z.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (!plans.length || v.ph === "attend") return;
    const { x, y, a, d, p, X, Y } = ou(e); z.setPointerCapture?.(e.pointerId);
    if (v.ph === "place") {
      if (pris) return;
      const b = miens().find((q) => cases(q).some(([m, n]) => m === a && n === d)); if (!b) return;
      return void ((prise = { k: b.k, dx: b.x * p.c, dy: b.y * p.c, x: b.x, y: b.y, v: b.v, bouge: false }), (depart = { x, y, a, d }), k.vibre(8), k.bip(420, 0.05));
    }
    if (chezMoi && fuit()) {
      const b = pose.find((q) => q.k === choisi), f = b && fleches(p, b).map((q) => ({ ...q, l: hypot(q.x - X, q.y - Y) })).sort((q, r) => q.l - r.l)[0];
      if (f && f.l < p.c * 0.55) return (pas = pas && pas[0] === f.a && pas[1] === f.d ? null : [f.a, f.d]), k.vibre(12), k.bip(560, 0.06), mets();
      const c = miens().find((q) => cases(q).some(([m, n]) => m === a && n === d)); if (c) (choisi = c.k), (pas = null), k.vibre(8), k.bip(420, 0.05), mets(); return;
    }
    if (chezMoi) return;
    if (!dedans(a, d)) return;
    appuie = true;
    if (arme === "tir") {
      const i = tirs.findIndex(([m, n]) => m === a && n === d), m = v.eux[at(a, d)];
      if (i >= 0) tirs = tirs.filter((_, n) => n !== i), (appuie = false); else if (m === EAU || m === TOUCHE || m === COULE) return (appuie = false), non(); else tirs = [...tirs, [a, d] as [number, number]].slice(-v.obus);
    } else if ((arme === "salve" || arme === "torpille") && point && point[0] === a && point[1] === d) (debout = !debout), (appuie = false); else point = [a, d];
    k.vibre(10), k.bip(500, 0.05), vise();
  });
  let rappel: ReturnType<typeof setTimeout> | undefined, depart = { x: 0, y: 0, a: 0, d: 0 };
  z.addEventListener("pointermove", (e) => {
    if (!plans.length) return; const { x, y, a, d, p } = ou(e);
    if (prise) {
      const b = pose.find((q) => q.k === prise!.k)!; if (!prise.bouge && hypot(x - depart.x, y - depart.y) < 9) return;
      (prise.bouge = true), (prise.dx = b.x * p.c + x - depart.x), (prise.dy = b.y * p.c + y - depart.y - (e.pointerType === "touch" ? 10 : 0));
      const l = b.v ? [1, LONG[b.k]] : [LONG[b.k], 1], X = clamp(Math.round(prise.dx / p.c), 0, N - l[0]), Y = clamp(Math.round(prise.dy / p.c), 0, N - l[1]);
      if (X !== prise.x || Y !== prise.y) (prise.x = X), (prise.y = Y), k.bip(340, 0.03);
      return;
    }
    if (!appuie || !dedans(a, d)) return;
    // The finger slides: the last one follows.
    if (arme === "tir") { const m = v.eux[at(a, d)], q = tirs[tirs.length - 1]; if (!q || (q[0] === a && q[1] === d) || m === EAU || m === TOUCHE || m === COULE || tirs.some(([r, s]) => r === a && s === d)) return; tirs = [...tirs.slice(0, -1), [a, d]]; }
    else if (point && (point[0] !== a || point[1] !== d)) point = [a, d]; else return;
    k.bip(400, 0.03), vise();
  });
  const fin = () => {
    appuie = false; if (!prise) return;
    const b = pose.find((q) => q.k === prise!.k)!, p = prise; prise = null;
    if (p.bouge) { if (tient(pose, { ...b, x: p.x, y: p.y }, b)) (b.x = p.x), (b.y = p.y), k.vibre(12), k.bip(520, 0.06), depose(); else non(); return; }
    // A tap: it turns around the finger, or as near as it can.
    const n = LONG[b.k], ii = b.v ? depart.d - b.y : depart.a - b.x, v2 = !b.v, x = v2 ? depart.a : depart.a - ii, y = v2 ? depart.d - ii : depart.d, l = Array.from({ length: n * 2 + 1 }, (_, i) => i - n).sort((q, r) => abs(q) - abs(r)).flatMap((q) => [0, 1, -1].map((r) => (v2 ? { x: x + r, y: y + q } : { x: x + q, y: y + r }))).find((q) => tient(pose, { k: b.k, ...q, v: v2 }, b));
    if (l) (b.x = l.x), (b.y = l.y), (b.v = v2), k.vibre(12), k.bip(620, 0.06), depose(); else non();
  };
  z.addEventListener("pointerup", fin), z.addEventListener("pointercancel", fin);
  // --- What is around
  const titre = k.el("h2", { class: "centre" }), doute = k.el("button", { class: "gros cri", onclick: () => (k.vibre([50, 40, 50]), k.bip(300, 0.16, "square"), dis({ a: "doute" }), doute.toggleAttribute("hidden", true), titre.toggleAttribute("hidden", false)) }, "Marcel ment !"), dit = k.el("p", { class: "dit-f" }), rang = k.el("div", { class: "armes" });
  const change = (a: Arme) => { if (arme === a) return; (arme = a), (tirs = []), (point = null), (pas = null), (chezMoi = a === "fuite"), (choisi = null), k.vibre(10), k.bip(480, 0.05), dis({ a: "vise", o: null }), mets(); };
  const icones: [HTMLCanvasElement, Arme][] = [], icone = (a: Arme) => { const c = k.el("canvas", {}); return icones.push([c, a]), c; };
  // Only once it can be seen.
  const grave = () => { for (let i = icones.length; i--; ) { const [c, a] = icones[i], w = c.clientWidth, h = c.clientHeight, z = min(3, devicePixelRatio); if (!w) continue; icones.splice(i, 1), (c.width = w * z), (c.height = h * z); const g = c.getContext("2d")!; g.scale(z, z), dessin(g, a, w, h); } };
  const dessin = (g: G, a: Arme, w: number, h: number) => {
    const s = min(w / 60, h / 42); g.save(), g.translate(w / 2, h / 2), g.scale(s, s);
    if (a === "tir") g.rotate(0.7), colle(g, obus(), 0, 0, 0, 0.55); else if (a === "salve") for (const i of [-1, 0, 1]) g.save(), g.translate(i * 16, i * -3), g.rotate(0.7), colle(g, obus(), 0, 0, 0, 0.36), g.restore(); else if (a === "torpille") colle(g, poisson(), 0, 0, 0, 0.36); else if (a === "fuite") colle(g, flanc("pedalo", v.peau), 0, 0, 9, 0.21);
    else { for (const i of [-1, 1]) pave(g, ENCRE, i * 11 - 9, -14, 18, 26, 6), pave(g, "#5a6a96", i * 11 - 6, -11, 12, 20, 4), rond(g, ENCRE, i * 11, 11, 11, 7), rond(g, "#9adcff", i * 11, 11, 8, 4.5); pave(g, ENCRE, -5, -5, 10, 8, 2); }
    g.restore();
  };
  const puces = new Map<Arme, HTMLButtonElement>(v.armes.map(([a]) => [a, k.el("button", { "data-arme": a, "aria-label": ARMES[a][0], onclick: () => { const n = v.armes.find(([q]) => q === a)?.[1] ?? 0; if (n) return void (non(), (dit.textContent = n < 0 ? `Votre ${{ cargo: "cargo", sous: "sous-marin", yacht: "yacht", pedalo: "pédalo" }[DE[a as Exclude<Arme, "tir">]]} est au fond` : n > 8 ? "Déjà servie" : `Encore ${n} tour${n > 1 ? "s" : ""}`)); change(a); } }, icone(a), k.el("b", {}, ARMES[a][0]), k.el("em", {}))]));
  rang.append(...puces.values());
  const petite = k.toile((g, w, h, t) => {
    // The other sea, very small: touch it to look at it.
    const c = min(w, h) / N, moi = !chezMoi, l = moi ? v.mienne : v.morts; pave(g, { verre: "#f3a62b", nuage: "#6d55cf", eau: "#2ba9e6" }[v.mode], 0, 0, c * N, c * N, 8);
    l.forEach((b) => couche(g, b.k, b.p, b.x * c, b.y * c, c, b.v, 0.4)), (moi ? v.mienne.flatMap((b) => cases(b).filter((_, i) => b.pv[i])) : v.eux.map((m, i) => [i % N, floor(i / N), m]).filter((q) => q[2] === TOUCHE)).forEach(([x, y]) => (rond(g, ENCRE, (x + 0.5) * c, (y + 0.5) * c, c * 0.36), rond(g, "#ff5a2a", (x + 0.5) * c, (y + 0.5) * c, c * (0.24 + 0.04 * sin(t * 8)))));
    (moi ? v.mm : v.eux).forEach((m, i) => m === EAU && rond(g, "rgba(255,255,255,.85)", ((i % N) + 0.5) * c, (floor(i / N) + 0.5) * c, c * 0.14));
  }, true), loupe = k.el("button", { class: "loupe-f", "aria-label": "L’autre mer", onclick: () => { if (fuit() && v.ph === "fuis") return; k.vibre(8), arme === "fuite" ? change("tir") : ((chezMoi = !chezMoi), mets()); } }, petite, k.el("small", {}));
  const feu = k.el("button", { class: "gros feu", onclick: () => {
    if (feu.disabled) return;
    if (v.ph === "place") return void ((pris = true), k.vibre(30), k.bip(520, 0.1, "triangle", 780), depose(true), mets());
    k.vibre([40, 30, 60]), k.bip(200, 0.2, "sawtooth", 60);
    dis(v.ph === "fuis" ? { a: "fuis", o: pas ? ordre() : null } : { a: "feu", o: ordre() }), (feu.disabled = true);
    // No answer, or a no: one may press again.
    clearTimeout(rappel), (rappel = setTimeout(() => boite.isConnected && mets(), 1200));
  } }), hasard = k.el("button", { class: "petit", onclick: () => { if (pris) return; k.vibre(12), k.bip(660, 0.08, "triangle", 440); const l = auHasard(miens().map((b) => b.k), siens()); if (l.every(Boolean)) (pose = pose.map((b) => l.find((q) => q.k === b.k) ?? b)), (arrivee = now), depose(); else non(); } }, "Au hasard"), boit = k.el("button", { class: "boit-f", onclick: () => (k.vibre([20, 30, 20]), dis({ a: "boit" }), boit.toggleAttribute("hidden", true)) });
  const bas = k.el("div", { class: "bas-f" }, loupe, feu, boit), boite = k.el("div", { class: "flotte" }, k.el("div", { class: "haut-f" }, titre, doute), z, dit, rang, bas, hasard);
  function mets() {
    const p = v.ph, moi = chezMoi && !fuit() && p === "ordre", l = p === "ordre" && !moi;
    titre.textContent = p === "place" ? (v.autre ? "Cachez vos deux bateaux" : "Cachez vos bateaux") : p === "fuis" ? "La bête arrive !" : p === "attend" ? (v.pret ? "On attend l’autre" : "Regardez le mur") : moi ? "Votre mer" : v.encore > 1 ? "Deux ordres !" : fuit() ? "Qui se sauve ?" : "Où est-ce qu’on tire ?";
    doute.toggleAttribute("hidden", !(v.doute && p === "ordre")), titre.toggleAttribute("hidden", v.doute && p === "ordre");
    dit.textContent = p === "place" ? (pris ? "" : "Glissez pour déplacer, touchez pour tourner") : p === "fuis" ? (choisi ? "Une case, pas plus" : "Bougez un bateau, ou priez") : p === "attend" ? "" : moi ? "Ce que l’autre sait de vous" : (arme === "salve" || arme === "torpille") && point ? "Retouchez pour tourner" : arme === "tir" && tirs.length && !complet() ? "Et un deuxième" : ARMES[arme][1];
    rang.toggleAttribute("hidden", p !== "ordre"), bas.toggleAttribute("hidden", p === "attend"), hasard.toggleAttribute("hidden", p !== "place" || pris), loupe.toggleAttribute("hidden", p !== "ordre"), (loupe.lastElementChild!.textContent = chezMoi ? "En face" : "Chez vous");
    puces.forEach((b, a) => { const n = v.armes.find(([q]) => q === a)?.[1] ?? 0; b.setAttribute("aria-pressed", String(arme === a && !n)), b.classList.toggle("vide", !!n), b.classList.toggle("morte", n < 0), (b.lastElementChild!.textContent = n < 0 ? "coulé" : n > 8 ? "fait" : n ? `${n} tour${n > 1 ? "s" : ""}` : ""); });
    boit.toggleAttribute("hidden", !v.boire || !l), boit.replaceChildren(k.el("b", {}, v.boire), k.el("small", {}, "tout recharger"));
    (feu.disabled = p === "place" ? pris : p === "fuis" ? false : moi || !complet()), (feu.textContent = p === "place" ? (pris ? "On attend l’autre" : "Prêt !") : p === "fuis" ? (pas ? "On se sauve !" : "Rester là") : arme === "fuite" ? "Fuir !" : arme === "jumelles" ? "Regarder" : "Feu !"), feu.classList.toggle("cache-f", p === "place" && pris), requestAnimationFrame(grave);
  }
  k.suivre((n) => {
    const w = n as Dit, avant = v; v = w;
    if (w.ph !== ph0 || w.encore !== avant.encore) {
      // Something else is asked: what was aimed is forgotten.
      (tirs = []), (point = null), (pas = null), (choisi = null), (chezMoi = w.ph === "place" || w.ph === "fuis"), (arme = "tir"), (prise = null), w.ph !== "place" && relit(), (ph0 = w.ph); if (w.ph === "ordre" || w.ph === "fuis") k.bip(700, 0.08, "triangle", 900);
    }
    if (w.ph !== "place") relit();
    else if (!prise && (now - envoye > 0.6 || w.pret)) relit(), (pris = w.pret);
    else if (v.autre) pose = pose.map((b) => { const q = w.mienne.find((o) => o.k === b.k); return q && !q.moi ? { ...b, x: q.x, y: q.y, v: q.v } : b; });
    mets();
  });
  // The clock is the one at the top of every page.
  const heure = setInterval(() => { const e = document.querySelector("header .temps"), s = Math.ceil(k.reste()); if (e) (e.textContent = s && v.ph !== "attend" && !(v.ph === "place" && pris) ? String(s) : ""), e.classList.toggle("court", s < 6); }, 250);
  k.fin(() => clearInterval(heure)), mets();
  return [boite];
}
