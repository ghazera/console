// More screens for the hand: a tape recorder, a telephone that hides, a finger that dawdles, a paper to roll.
import { herbe, roule } from "./joint";
import type { Capteurs } from "./capteurs";
import type { Main } from "./mallette";
import { surZone } from "./manettes";
import { enTexte, serre } from "./ondes";
import { Ouie } from "./ouie";
import { abs, atan2, box, clamp, cos, disc, exp, floor, lerp, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import type { Vue } from "./vues";

type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
type Enfants = (Node | string | null | false | undefined)[];
const now = () => performance.now() / 1000, mil = (x: number) => Math.round(x * 1000) / 1000, INK = "#2b1230";
const titre = (k: Main, mot: string) => k.el("h2", { style: "text-align:center" }, mot);
const ou = (z: HTMLElement, e: PointerEvent) => {
  const b = z.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top, b.width, b.height] as const;
};

// --- Three seconds of a voice ------------------------------------------------------------------------------
export function voix(k: Main, v: Dit<"voix">): Enfants {
  const ouie = new Ouie(), LONG = 3.4, aide = k.el("p", { class: "aide" }, "Maintenez, répétez, lâchez.");
  let vivante = true, etat: "ouvre" | "pret" | "part" | "perdu" | "recu" | "refus" = "ouvre", depuis = now(), tenu = 0, bouts: Float32Array[] = [], rate = 48000, stop: (() => void) | null = null, niveau = 0, lot: string[] = [], fois = 0;
  const encore = k.el("button", { class: "gros rose cache", onclick: () => ((fois = 0), envoie()) }, "Renvoyer"), va = (e: typeof etat, mot: string) => ((etat = e), (depuis = now()), (aide.textContent = mot), encore.classList.toggle("cache", e !== "perdu"));
  const envoie = () => (va("part", "Ça part au mur…"), lot.forEach((d, i) => k.dis({ r: "voix", k: i, sur: lot.length, d })));
  let coffre: ReturnType<Ouie["enregistre"]> | null = null;
  const lache = async () => {
    if (!tenu) return;
    const d = now() - tenu, l = bouts, rouvre = coffre;
    (tenu = 0), (coffre = null), (bouts = []);
    stop?.(), (stop = null);
    if (d < 0.45) return void (rouvre?.(), (aide.textContent = "Restez appuyé pendant que vous parlez."));
    va("part", "Ça part au mur…"), (lot = []);
    let o = l.length ? serre(l, rate, LONG) : new Uint8Array(0);
    // Nothing in it: the ear was asleep, but the telephone's own recorder was not.
    const b = await rouvre?.();
    if (o.length < 1500 && b) o = serre([b.x], b.rate, LONG);
    if (!vivante) return;
    if (o.length < 1500) return ouie.vit || ouie.reveille(), va("pret", ouie.vit ? "Je n’ai rien entendu. Plus fort, plus près !" : "Le micro dormait. Encore une fois ?");
    const s = enTexte(o);
    lot = Array.from({ length: Math.ceil(s.length / 45000) }, (_, i) => s.slice(i * 45000, (i + 1) * 45000));
    fois = 0;
    k.vibre([20, 40, 20]);
    envoie();
  };
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const r = min(w, h) * 0.3, x = w / 2, y = h / 2, q = tenu ? clamp((now() - tenu) / LONG) : 0, parti = etat === "part" || etat === "recu", dort = etat === "ouvre" || (etat === "pret" && !ouie.vit && !ouie.branchee), T = now() - depuis;
    niveau = lerp(niveau, tenu ? ouie.lis(false).v : 0, 0.4);
    if (q >= 1) void lache();
    // Sent, and not a word from the wall: once more by itself, then it is up to you.
    if (etat === "part" && T > 5) fois++ ? va("perdu", "Le mur n’a rien reçu.") : envoie(), (depuis = now());
    for (let i = 3; i > 0; i--) (g.fillStyle = `rgba(255,93,143,${0.16 * niveau})`), disc(g, x, y, r * (1.05 + i * 0.22 * niveau)), g.fill();
    g.fillStyle = "rgba(0,0,0,.35)", disc(g, x + 3, y + 10, r), g.fill();
    g.fillStyle = etat === "recu" ? "#2ec4a6" : dort || parti ? "#6b5a74" : "#ff5d8f", disc(g, x, y, r * (tenu ? 0.94 : 1 + 0.02 * sin(t * 4))), g.fill();
    g.strokeStyle = "#fff6e2", (g.lineWidth = r * 0.09), (g.lineCap = "round");
    if (q > 0) g.beginPath(), g.arc(x, y, r * 1.16, -PI / 2, -PI / 2 + TAU * q), g.stroke();
    else if (etat === "part" || etat === "ouvre") g.beginPath(), g.arc(x, y, r * 1.16, t * 5, t * 5 + 1.4), g.stroke();
    // A microphone, or a tick.
    if (etat === "recu") g.lineWidth = r * 0.16, (g.lineJoin = "round"), g.beginPath(), g.moveTo(x - r * 0.36, y + r * 0.04), g.lineTo(x - r * 0.08, y + r * 0.32), g.lineTo(x + r * 0.42, y - r * 0.3), g.stroke();
    else g.fillStyle = "#fff6e2", box(g, x - r * 0.18, y - r * 0.5, r * 0.36, r * 0.62, r * 0.18), g.fill(), g.beginPath(), g.arc(x, y - r * 0.06, r * 0.34, 0.15, PI - 0.15), g.moveTo(x, y + r * 0.3), g.lineTo(x, y + r * 0.5), g.stroke();
  }, true));
  void ouie.ouvre(k.son()).then(() => etat === "ouvre" && va("pret", "Maintenez, répétez, lâchez."), () => (va("refus", "Pas de micro : on passe."), k.dis({ r: "passe" })));
  surZone(k, z, { bas: () => {
    if (etat === "part" || etat === "recu" || etat === "refus" || tenu) return;
    if (etat === "ouvre") return void (aide.textContent = "Dites oui au micro.");
    if (!ouie.vit && !ouie.branchee) return ouie.reveille(), void (aide.textContent = "Je réveille le micro… une seconde.");
    encore.classList.add("cache"), (etat = "pret"), (tenu = now()), (bouts = []), k.vibre(30);
    aide.textContent = "J’écoute…";
    (stop = ouie.capte((x, r) => ((rate = r), bouts.push(x)))), (coffre = ouie.enregistre());
  }, haut: () => void lache() });
  k.fin(() => ((vivante = false), stop?.(), ouie.ferme()));
  const dit = titre(k, v.dit), ton = k.el("b", { class: `ton ${v.ton ? "" : "cache"}` }, v.ton ?? "");
  let n = v.encore ?? 0;
  k.suivre((x) => {
    if (x.t !== "voix") return;
    dit.textContent = x.dit, x.ton && ((ton.textContent = x.ton), ton.classList.remove("cache"));
    if (x.recu) return va("recu", "Reçu !");
    if ((x.encore ?? 0) !== n) (n = x.encore ?? 0), va("pret", "Trop court ou trop bas. On recommence ?");
  });
  return [dit, ton, z, aide, encore, k.el("small", { class: "secret" }, "Votre voix passe au mur, puis elle s’efface.")];
}

// --- It hides, and it sings --------------------------------------------------------------------------------------
/** A small film of sound, that goes round: a chick, a chick again, and something less elegant. Played by the page itself, it is heard even when the telephone is set to silent. */
export function chanson(rate = 16000): Blob {
  const n = rate * 5, x = new Float32Array(n), cui = (at: number, d: number, a: number, b: number, vol = 0.8) => {
    let ph = 0;
    for (let i = 0; i < d * rate; i++) {
      const u = i / (d * rate), f = a + (b - a) * sin(u * PI) + 260 * sin(u * 60);
      ph += (TAU * f) / rate;
      x[floor(at * rate) + i] += (sin(ph) + 0.35 * sin(ph * 2)) * vol * sin(u * PI) ** 0.6;
    }
  };
  for (const [t, a, b] of [[0.1, 2300, 3500], [0.36, 2500, 3900], [0.62, 2200, 3300], [2.1, 2600, 4100], [2.32, 2600, 4100]]) cui(t, 0.17, a, b);
  let ph = 0, r = 0;
  for (let i = 0; i < 0.55 * rate; i++) {
    const u = i / (0.55 * rate);
    ph += (TAU * (150 - 50 * u + 24 * sin(u * 70))) / rate;
    r = r * 0.7 + (Math.random() * 2 - 1) * 0.3;
    x[floor(3.7 * rate) + i] += ((ph % TAU) / PI - 1 + r) * 0.55 * min(1, u * 14) * (1 - u) ** 0.5;
  }
  const b = new DataView(new ArrayBuffer(44 + n * 2)), s = (at: number, t: string) => [...t].forEach((c, i) => b.setUint8(at + i, c.charCodeAt(0)));
  s(0, "RIFF"), b.setUint32(4, 36 + n * 2, true), s(8, "WAVEfmt "), b.setUint32(16, 16, true), b.setUint16(20, 1, true), b.setUint16(22, 1, true), b.setUint32(24, rate, true), b.setUint32(28, rate * 2, true), b.setUint16(32, 2, true), b.setUint16(34, 16, true), s(36, "data"), b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, clamp(x[i] * 0.8, -1, 1) * 32000, true);
  return new Blob([b.buffer], { type: "audio/wav" });
}
export function cachette(k: Main, v: Dit<"cachette">, sens: Capteurs): Enfants {
  const url = URL.createObjectURL(chanson()), a = new Audio(url), nid = k.el("div", { class: "milieu" }), pose = (...l: Node[]) => nid.replaceChildren(...l);
  a.loop = true;
  let calme = 0, fini = false, id = 0;
  const trouve = () => {
    if (fini) return;
    fini = true;
    a.pause();
    document.body.classList.remove("nuit");
    k.vibre([60, 40, 160]);
    k.dis({ r: "ok" });
    pose(k.el("h1", {}, "Trouvé !"));
  };
  const chante = () => {
    document.body.classList.add("nuit");
    const noir = k.el("button", { class: "trou-noir", "aria-label": "Trouvé !", onclick: trouve }, "Cui…");
    pose(noir);
    const de = now();
    id = window.setInterval(() => {
      // Lying still, then lifted: somebody has it.
      const e = sens.ok ? sens.lis() : 0;
      calme = e < 0.12 ? calme + 0.1 : calme > 1.4 ? calme : 0;
      if (sens.ok && calme > 1.4 && e > 0.75 && now() - de > 3) trouve();
    }, 100);
  };
  if (v.phase === "chante") chante();
  else pose(k.el("h1", {}, v.mot), k.el("p", {}, "Sous un coussin, derrière un rideau… Volume à fond !"), k.el("button", { class: "gros rose", onclick: () => {
    // The finger that says "done" is also what lets it sing.
    void a.play().catch(() => 0);
    k.dis({ r: "ok" });
    chante();
  } }, "Il est caché !"));
  k.fin(() => (clearInterval(id), a.pause(), URL.revokeObjectURL(url), document.body.classList.remove("nuit")));
  return [nid];
}

// --- As slowly as possible --------------------------------------------------------------------------------------------
export function escargot(g: G, x: number, y: number, r: number, c: string, t: number, o: { va?: number; dort?: boolean } = {}) {
  g.save(), g.translate(x, y), g.scale(r / 60, r / 60);
  const e = 4 * sin(t * 3) * (o.va ?? 1);
  g.fillStyle = "#f6d9a8", g.beginPath(), g.moveTo(-74 - e, 40), g.quadraticCurveTo(-50, 16, 0, 18), g.quadraticCurveTo(44, 18, 48, -18), g.quadraticCurveTo(52, -44, 74, -36), g.quadraticCurveTo(100, -28, 88, 4), g.quadraticCurveTo(80, 40, 46 + e, 40), g.closePath(), g.fill();
  g.strokeStyle = "#f6d9a8", (g.lineWidth = 7), (g.lineCap = "round");
  for (const s of [0, 1]) g.beginPath(), g.moveTo(68 + s * 14, -30), g.lineTo(66 + s * 26 + 2 * sin(t * 2 + s), -66), g.stroke(), (g.fillStyle = "#fff"), disc(g, 66 + s * 26 + 2 * sin(t * 2 + s), -70, 10), g.fill(), (g.fillStyle = INK), o.dort ? g.fillRect(58 + s * 26, -71, 16, 4) : (disc(g, 69 + s * 26 + 2 * sin(t * 2 + s), -70, 5), g.fill());
  g.strokeStyle = INK, (g.lineWidth = 4), g.beginPath(), g.arc(82, -8, 9, 0.2, PI - 0.6), g.stroke();
  g.fillStyle = "rgba(0,0,0,.2)", disc(g, -12, -14, 50), g.fill(), (g.fillStyle = c), disc(g, -14, -20, 50), g.fill();
  g.strokeStyle = "rgba(43,18,48,.45)", (g.lineWidth = 8), g.beginPath();
  for (let i = 0; i < 40; i++) g.lineTo(-14 + cos(i * 0.36) * (42 - i), -20 + sin(i * 0.36) * (42 - i));
  g.stroke();
  g.fillStyle = "rgba(255,255,255,.35)", disc(g, -32, -44, 11, 7, -0.6), g.fill();
  g.restore();
}
export function bave(k: Main, v: Dit<"bave">): Enfants {
  let x = 0, vite = 0, tenu = false, der = 0, avant = 0, debut = 0, parti = false, fini = false;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const hg = h - 150, y = h - 75 - x * hg, L = min(110, w * 0.34);
    g.fillStyle = "rgba(255,255,255,.08)", box(g, w / 2 - L / 2, 30, L, h - 60, L / 2), g.fill();
    // What it leaves behind.
    g.fillStyle = "rgba(190,240,210,.5)", box(g, w / 2 - 13, y, 26, h - 75 - y + 10, 13), g.fill(), (g.fillStyle = "rgba(255,255,255,.35)");
    for (let i = 0; i < x * 24; i++) disc(g, w / 2 + 7 * sin(i * 7), h - 70 - i * (hg / 24), 3.5), g.fill();
    for (let i = 0; i < 6; i++) (g.fillStyle = i % 2 ? "#fff6e2" : INK), g.fillRect(w / 2 - L / 2 + (i * L) / 6, 66, L / 6, 9);
    if (t - avant > 0.12) {
      const q = parti ? max(0, x - debut) / (t - avant) : 0;
      vite = lerp(vite, q, 0.45), (debut = x), (avant = t);
    }
    if (parti && !fini && t - der > 0.12) (der = t), k.dis({ r: "bave", x: mil(x), v: Math.round(vite * 1e4) / 1e4, b: tenu }), x >= 1 && (fini = true);
    g.save(), g.translate(w / 2, y), g.rotate(-PI / 2), escargot(g, 0, 0, min(52, L * 0.46), "#ff5d8f", t, { va: vite * 20 }), g.restore();
    if (!tenu) write(g, parti ? "Il est tombé !" : "Doigt sur l’escargot", w / 2, h * 0.4, { size: 30, w: w * 0.8, rows: 2, color: "#ffc94d" });
  }, true));
  let prise = 0;
  surZone(k, z, { bas: (e) => {
    const [, py, , h] = ou(z, e);
    if (fini || abs(py - (h - 75 - x * (h - 150))) > 90) return;
    (tenu = true), (prise = py + x * (h - 150)), (parti = true), k.vibre(12);
  }, bouge: (e) => {
    if (!tenu || fini) return;
    const [, py, , h] = ou(z, e);
    x = clamp(max(x, (prise - py) / (h - 150)));
  }, haut: () => (tenu = false) });
  return [titre(k, v.dit), z];
}

// --- A paper, two thumbs ---------------------------------------------------------------------------------------------------
export function rouleau(k: Main, v: Dit<"rouleau">): Enfants {
  let pas = v.pas, p = 0, der = 0, sent = -1, y0: number | null = null, a0: number | null = null, tour = 0, cran = 0;
  const h1 = titre(k, v.dit), z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    if (t - der > 0.05 && abs(p - sent) > 0.002) (der = t), (sent = p), k.dis({ r: "rouleau", p: mil(p) });
    const cx = w / 2, cy = h / 2, R = min(w * (pas === "tortille" ? 0.34 : 0.42), 190), q = pas === "roule" ? exp(-p * 1.3) : 0.12, r0 = 13 + 15 * q, r1 = 22 + 32 * q, L = R * 2, o0 = L * 0.17, rr = (x: number) => lerp(r0, r1, x / L);
    g.save(), g.translate(cx - R, cy), (g.fillStyle = "rgba(0,0,0,.28)"), box(g, 0, r1 + 12, L, 12, 6), g.fill();
    // The sheet behind, what is in it, and the gum that has to be licked.
    const pan = pas === "roule" ? 16 + 70 * q : pas === "colle" ? 16 * (1 - p * 0.7) : 0, bord = (x: number) => -rr(x) - pan - 3 * sin(x * 0.02 + t);
    if (pan) {
      const f = g.createLinearGradient(0, -r1 - pan, 0, 0); f.addColorStop(0, "#fffdf6"), f.addColorStop(1, "#d6caac"), (g.fillStyle = f), g.beginPath(), g.moveTo(o0, 0);
      for (let i = 0; i <= 12; i++) { const x = lerp(o0, L, i / 12); g.lineTo(x, bord(x)); } g.lineTo(L, 0), g.fill();
      for (let i = 0; i < 16; i++) { const a = lerp(o0, L, i / 16), b = lerp(o0, L, (i + 1) / 16), m = pas === "colle" && (i + 0.5) / 16 < p; g.strokeStyle = m ? "#78cdff" : "rgba(196,160,96,.8)", (g.lineWidth = m ? 8 : 5), g.beginPath(), g.moveTo(a, bord(a) + 4), g.lineTo(b, bord(b) + 4), g.stroke(); }
      if (pas === "roule") for (let i = 0; i < 34; i++) { const x = o0 + 10 + ((i * 53) % (L - o0 - 20)); herbe(g, x, -rr(x) * 0.8 - 40 * q * (((i * 37) % 10) / 10), 7 + (i % 4) * 2, i); }
    }
    roule(g, L, r0, r1, { t, feu: false, tortillon: pas === "tortille" ? clamp(p) : 0, filtre: 0.16, carton: min(r0, 15) });
    // It turns under the thumb.
    if (pas === "roule") { g.strokeStyle = "rgba(120,96,60,.4)", (g.lineWidth = 2); for (let i = 0; i < 4; i++) { const u = (((i / 4 + tour * 0.35) % 1) + 1) % 1, z = cos(u * PI); g.globalAlpha = sin(u * PI), g.beginPath(), g.moveTo(o0, rr(o0) * z), g.lineTo(L, r1 * z), g.stroke(); } g.globalAlpha = 1; }
    g.restore();
    if (pas === "tortille") { const a = p * 9 + t * 2, z = min(R * 0.95, h * 0.42); (g.globalAlpha = 0.75), (g.strokeStyle = g.fillStyle = "#ffc94d"), (g.lineWidth = 8), (g.lineCap = "round"), g.beginPath(), g.arc(cx, cy, z, a, a + 1.5), g.stroke(), g.beginPath(), g.arc(cx + z * cos(a + 1.5), cy + z * sin(a + 1.5), 11, 0, TAU), g.fill(), (g.globalAlpha = 1); }
    else {
      g.fillStyle = "#ffc94d";
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.9 + i / 3) % 1;
        g.globalAlpha = sin(u * PI) * 0.8;
        g.beginPath();
        if (pas === "roule") g.moveTo(cx, cy - r1 - pan - 22 - u * 60 - 18), g.lineTo(cx - 18, cy - r1 - pan - 22 - u * 60), g.lineTo(cx + 18, cy - r1 - pan - 22 - u * 60);
        else g.moveTo(cx - 60 + u * 120 + 18, cy + r1 + 44), g.lineTo(cx - 60 + u * 120, cy + r1 + 26), g.lineTo(cx - 60 + u * 120, cy + r1 + 62);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (floor(p * 14) !== cran) (cran = floor(p * 14)), k.vibre(6), k.bip(420 + p * 260, 0.025, "sine");
  }, true));
  surZone(k, z, { bas: (e) => {
    const [px, py, w, h] = ou(z, e);
    y0 = py, (a0 = atan2(py - h / 2, px - w / 2));
  }, bouge: (e) => {
    const [px, py, w, h] = ou(z, e);
    if (y0 === null || a0 === null) return;
    if (pas === "roule") {
      // Only upwards: that is how it closes. Back down, the thumb comes back for nothing.
      const d = y0 - py;
      if (d > 0) (p = min(1.6, p + d / (h * 3.1))), (tour += d / 120);
    } else if (pas === "colle") {
      const R = min(w * 0.42, 190), q = (px - (w / 2 - R)) / (R * 2);
      if (abs(py - h / 2) < 90 && q > p && q < p + 0.22) p = clamp(q);
    } else {
      const a = atan2(py - h / 2, px - w / 2);
      p = min(1, p + abs(atan2(sin(a - a0), cos(a - a0))) / (TAU * 3)), (a0 = a);
    }
    y0 = py;
  }, haut: () => (y0 = a0 = null) });
  k.suivre((x) => {
    if (x.t !== "rouleau") return;
    if (x.pas !== pas) (pas = x.pas), (p = 0), (sent = -1), (tour = 0);
    h1.textContent = x.dit;
  });
  return [h1, z];
}
