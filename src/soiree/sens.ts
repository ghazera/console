// Two screens of the telephone: the one that looks at you, and the one that listens.
import type { Main } from "./mallette";
import { Ouie } from "./ouie";
import { rodeur } from "./ombre";
import { enTexte, serre } from "./ondes";
import { clamp, cos, disc, lerp, max, min, PI, sin, type G } from "./pinceau";
import type { Vu } from "./signes";
import { Oeil, type Regard } from "./vision";
import type { Vue } from "./vues";

type Enfant = Node | string | null;
const floorT = Math.floor;
const mil = (x: number) => Math.round(x * 1000) / 1000;
/** Every hand has its five fingers: the points, from the wrist to each tip. */
const OS = [[0, 1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
/** Told no, or cannot: it says so, and the wall plays something else. */
const refus = (k: Main, quoi: string) => [k.el("h2", {}, `Pas de ${quoi}`), k.el("p", {}, "On passe à autre chose.")];

/** Nose, shoulders, elbows, wrists, hips, knees, ankles. */
const CORPS13 = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
// --- The one that looks ------------------------------------------------------------------------
export function regarde(k: Main, v: Extract<Vue, { t: "oeil" }>): Enfant[] {
  const { el } = k, film = el("video", { playsinline: true, muted: true, autoplay: true }), dit = el("h2", { style: "text-align:center" }, v.dit), aide = el("p", { class: "aide" }, "Dites oui à la caméra."), oeil = new Oeil(film, v.quoi === "corps"), t0 = performance.now();
  film.muted = true;
  let r: Regard | null = null, la = -1, sent = 0, signe: Vu | null = null, depuis = 0, compte = 0, dehors = 0, vu = false;
  /** Where a point of the picture is on the screen: cut to fit, and in a mirror. */
  const place = (w: number, h: number) => {
    const vw = film.videoWidth || 640, vh = film.videoHeight || 480, s = max(w / vw, h / vh);
    return { s: s * vh, at: (p: { x: number; y: number }) => [w / 2 - (p.x - 0.5) * vw * s * (v.quoi === "corps" ? -1 : 1), h / 2 + (p.y - 0.5) * vh * s] as const };
  };
  /** The dark, and who is in it: always behind the one who looks. */
  let visage = [0, 0, 0], qui: { n: number; cote: number; s: number; q: number; de: number; part: number; k: number } | null = null, cliche = v.cliche ?? 0;
  const nuit = (g: G, w: number, h: number, t: number) => {
    const n = performance.now() / 1000;
    if (v.hante && qui?.n !== v.hante[0]) qui = { n: v.hante[0], cote: v.hante[1], s: v.hante[2], q: v.hante[3], de: n, part: 0, k: v.hante[4] ?? 0 }, k.bip(90, 0.25, "sawtooth", 60);
    if (!v.hante && qui && !qui.part) qui.part = n;
    if (qui) {
      const u = (n - qui.de) / qui.s, p = qui.part ? (n - qui.part) * 3.4 : 0, R = max(46, visage[2] * 0.62 || w * 0.2), a = clamp(u * 1.15);
      if (p > 1) qui = null;
      else if (qui.k) {
        // From the front, right behind, or a red light that looks for you.
        g.globalAlpha = (1 - p) * (qui.k === 2 ? clamp(u * 5) : 0.4 + 0.6 * a);
        if (qui.k === 3) { const x = w * (0.5 + 0.42 * sin(t * 1.7)), l = g.createRadialGradient(x, h * 0.45, 8, x, h * 0.45, w * 0.6); l.addColorStop(0, "rgba(255,60,40,.75)"), l.addColorStop(1, "rgba(90,0,0,.15)"), (g.fillStyle = l), g.fillRect(0, 0, w, h); }
        else rodeur(g, w / 2, qui.k === 2 ? h * 0.3 : h * 0.44, qui.k === 2 ? w * 0.2 : w * (0.05 + 0.3 * a * a), t);
        g.globalAlpha = 1;
      }
      else g.globalAlpha = 1 - p, rodeur(g, w / 2 + qui.cote * (w * (0.62 - 0.33 * a) + p * w * 0.5), h * 0.5 - p * 40 + 5 * sin(t * 3), R * (0.7 + 0.4 * a), t), (g.globalAlpha = 1);
    }
    // The old camera of a caretaker: lines, and a date nobody has set.
    g.fillStyle = "rgba(0,20,8,.16)";
    for (let y = (t * 40) % 6; y < h; y += 6) g.fillRect(0, y, w, 2);
    const c = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.86);
    c.addColorStop(0, "rgba(0,0,0,0)"), c.addColorStop(1, "rgba(0,8,3,.86)"), (g.fillStyle = c), g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(190,255,200,.8)", (g.font = "600 13px monospace"), g.fillText("CAM 2  03:33", 14, 24);
    if (floorT(t * 2) % 2) (g.fillStyle = "#ff4040"), disc(g, w - 20, 19, 5), g.fill();
  }, prend = () => {
    const c = document.createElement("canvas"), W = 460, H = 575, vw = film.videoWidth, vh = film.videoHeight, z = max(W / vw, H / vh), g = c.getContext("2d")!;
    if (!vw) return;
    c.width = W, (c.height = H), g.translate(W, 0), g.scale(-1, 1), g.drawImage(film, (W - vw * z) / 2, (H - vh * z) / 2, vw * z, vh * z);
    const d = c.toDataURL("image/jpeg", 0.74), sur = Math.ceil(d.length / 45000);
    for (let i = 0; i < sur; i++) k.dis({ r: "photo", k: i, sur, d: d.slice(i * 45000, (i + 1) * 45000) });
  };
  const dessin = k.toile((g, w, h, t) => {
    if (v.nuit) nuit(g, w, h, t);
    if (!r) return;
    const { s, at } = place(w, h);
    if (r.face) {
      const [x, y] = at(r.face.nez);
      if (!v.nuit) bec(g, x, y, (r.face.large * s) / 150, -r.face.penche, r.face.o, t);
      else visage = [x, y, r.face.large * s];
    }
    if (r.corps) {
      // Seen from here: a puppet of light, so that one knows it is all in the picture.
      const vr = (film.videoWidth || 640) / (film.videoHeight || 480), pt = (i: number) => at({ x: r!.corps![i].x / vr, y: r!.corps![i].y });
      g.lineCap = g.lineJoin = "round";
      for (const [c, q] of [["#2b1230", 15], ["#2ec4a6", 8]] as const) {
        g.strokeStyle = c, (g.lineWidth = q);
        for (const l of [[15, 13, 11, 12, 14, 16], [11, 23, 24, 12], [23, 25, 27], [24, 26, 28]]) g.beginPath(), l.forEach((i) => r!.corps![i].v > 0.4 && g.lineTo(...pt(i))), g.stroke();
      }
    }
    // Hands get gloves: the same as his.
    g.lineCap = g.lineJoin = "round";
    for (const m of r.mains) for (const [c, q] of [["#2b1230", 0.4], ["#ff7d9f", 0.29]] as const) {
      const a = at(m[0]), b = at(m[9]);
      g.strokeStyle = g.fillStyle = c;
      g.lineWidth = Math.hypot(a[0] - b[0], a[1] - b[1]) * q;
      for (const os of OS) g.beginPath(), os.forEach((i) => g.lineTo(...at(m[i]))), g.stroke();
      g.beginPath();
      for (const i of [0, 5, 9, 13, 17]) g.lineTo(...at(m[i]));
      g.closePath();
      g.fill();
      g.stroke();
    }
  }, true), cadre = el("div", { class: `glace ${v.quoi}${v.nuit ? " nuit" : ""}` }, film, dessin);
  const envoie = (x: Regard) => {
    const t = performance.now(), f = x.face, seen = !!f || x.mains.length > 0 || !!x.corps;
    r = x;
    if (seen) la = t;
    cadre.classList.toggle("la", t - la < 500);
    if (v.quoi === "visage") {
      if (t - sent < (f ? 50 : 220)) return;
      sent = t;
      k.dis(f ? { r: "visage", la: true, x: mil(f.x), y: mil(f.y), o: mil(f.o), c: mil(f.c), s: mil(f.s), l: mil(f.l), b: mil(f.b), w: mil(f.w) } : { r: "visage", la: false, x: 0, y: 0, o: 0, c: 0, s: 0 });
      if (f) (dehors = 0), (vu = true);
      else if (++dehors === 7) aide.textContent = vu ? "Je ne vous vois plus ! Un peu de lumière ?" : "Je ne vous vois pas. Un peu de lumière ?";
      if (vu && dehors < 7) aide.textContent = "Marcel vous voit. Regardez le mur.";
      return;
    }
    if (v.quoi === "corps") {
      if (t - sent < (x.corps ? 60 : 220)) return;
      sent = t;
      const p = CORPS13.flatMap((i) => (x.corps && x.corps[i].v > 0.35 ? [Math.round(x.corps[i].x * 1000), Math.round(x.corps[i].y * 1000)] : [-1, -1])), pieds = p[22] >= 0 && p[24] >= 0;
      k.dis({ r: "corps", p });
      if (t - depuis > 500) (depuis = t), (aide.textContent = !x.corps ? "Filmez l’autre, en entier." : pieds ? "C’est cadré ! Ne bougez plus." : "Reculez : je veux voir les pieds.");
      return;
    }
    // A sign counts once it holds: a hand passes through many on its way.
    const s = x.signes[0] ?? null, key = x.signes.join(" ");
    if (key === last) compte++;
    else (last = key), (compte = 1);
    if (compte >= 3 && s !== signe) (signe = s), s && k.vibre(20);
    if (compte >= 3 && (key !== dernier || t - sent > 240)) (dernier = key), (sent = t), k.dis({ r: "main", s: x.signes });
    if (t - depuis > 400) (depuis = t), (aide.textContent = x.mains.length ? "Je vois vos mains. Regardez le mur." : "Montrez une main, à deux largeurs de main du téléphone.");
  };
  let last = "", dernier = "?";
  void oeil.ouvre(v.quoi, (u) => {
    aide.textContent = u < 1 ? `Marcel ouvre l’œil… ${Math.round(u * 100)} %` : "Encore une seconde…";
    if (performance.now() - sent > 300) (sent = performance.now()), k.dis({ r: "voit", pc: mil(min(0.99, u)) });
  }, (x) => {
    if (la === -1) (la = 0), k.dis({ r: "voit", ok: true });
    envoie(x);
  }).catch((e: unknown) => {
    // For whoever opens the console of the telephone.
    console.info("camera", e, Math.round(performance.now() - t0));
    oeil.ferme();
    k.dis({ r: "voit", ok: false });
    cadre.replaceWith(...refus(k, "caméra"));
    aide.remove();
  });
  k.fin(() => oeil.ferme());
  k.suivre((x) => {
    if (x.t !== "oeil") return;
    if (x.dit !== v.dit) dit.replaceChildren(x.dit);
    if ((x.cliche ?? 0) > cliche) (cliche = x.cliche!), prend();
    v = x;
  });
  return [dit, el("div", { class: "milieu" }, cadre), aide, el("small", { class: "secret" }, v.cliche === undefined ? "Rien n’est filmé, rien ne sort de ce téléphone." : "Photo souvenir comprise : elle va sur votre mur et vos deux téléphones, nulle part ailleurs.")];
}
/** Everybody deserves a beak. */
function bec(g: G, x: number, y: number, k: number, turn: number, open: number, t: number) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(k, k);
  g.lineJoin = "round";
  for (let i = 0; i < 5; i++) {
    g.save();
    g.translate((i - 2) * 17, -112);
    g.rotate((i - 2) * 0.26 + sin(t * 2.4 + i) * 0.06);
    g.fillStyle = i % 2 ? "#d8406f" : "#ff5480";
    g.beginPath();
    g.moveTo(-11, 14);
    g.quadraticCurveTo(-24, -36, 2, -70 + Math.abs(i - 2) * 12);
    g.quadraticCurveTo(24, -34, 11, 14);
    g.fill();
    g.restore();
  }
  g.fillStyle = "#e9b98f";
  g.beginPath();
  g.moveTo(-30, 14);
  g.quadraticCurveTo(0, 46 + open * 62, 30, 14);
  g.quadraticCurveTo(0, 20, -30, 14);
  g.fill();
  g.fillStyle = "#ffe3c4";
  g.strokeStyle = "rgba(43,18,48,.35)";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-36, -8);
  g.bezierCurveTo(-26, -42, 26, -42, 36, -8);
  g.bezierCurveTo(40, 20, 16, 30, 0, 58);
  g.bezierCurveTo(-16, 30, -40, 20, -36, -8);
  g.fill();
  g.stroke();
  g.fillStyle = "#2b1230";
  g.beginPath();
  g.moveTo(-17, 26);
  g.quadraticCurveTo(0, 14, 17, 26);
  g.quadraticCurveTo(6, 42, 0, 58);
  g.quadraticCurveTo(-6, 42, -17, 26);
  g.fill();
  for (const d of [-1, 1]) disc(g, d * 11, -12, 4, 6, d * 0.4), g.fill();
  g.restore();
}

// --- The one that listens ------------------------------------------------------------------------
export function ecoute(k: Main, v: Extract<Vue, { t: "micro" }>): Enfant[] {
  const { el } = k, ouie = new Ouie(), dit = el("h1", { style: "text-align:center" }, v.dit), aide = el("p", { class: "aide" }, "Dites oui au micro.");
  let ici = v, level = 0, f = 0, ok = false, frame = 0;
  const waves: number[] = [], rec = el("i", { class: "rec" }, "REC");
  let stop: (() => void) | null = null, bouts: Float32Array[] = [], rate = 48000;
  const envoie = (prise: number) => {
    stop?.(), (stop = null);
    if (!bouts.length) return;
    const s = enTexte(serre(bouts, rate, 6.4, true)), sur = Math.ceil(s.length / 45000);
    bouts = [];
    for (let i = 0; i < sur; i++) k.dis({ r: "voix", prise, k: i, sur, d: s.slice(i * 45000, (i + 1) * 45000) });
  };
  const cercle = k.toile((g, w, h, t) => {
    const R = min(w, h) * 0.2, cx = w / 2, cy = h / 2;
    level = lerp(level, ok ? now.v : 0, 0.35);
    waves.push(level);
    if (waves.length > 90) waves.shift();
    // The rings are what it heard a moment ago.
    for (let i = 5; i > 0; i--) {
      const q = waves[waves.length - 1 - i * 7] ?? 0;
      g.globalAlpha = 0.34 - i * 0.05;
      g.fillStyle = ici.actif ? "#ffc94d" : "#9a8aa0";
      disc(g, cx, cy, R * (1 + i * 0.3 * q + q * 0.5));
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = ici.actif ? "#ff5d8f" : "#6b5a74";
    disc(g, cx, cy, R * (1 + level * 0.35));
    g.fill();
    const m = R * (1 + level * 0.35), open = ici.actif ? clamp(level * 1.2) : 0;
    g.fillStyle = "#fff6e2";
    for (const d of [-1, 1]) disc(g, cx + d * m * 0.32, cy - m * 0.28, m * 0.17, m * (ici.actif ? 0.2 : 0.04)), g.fill();
    g.fillStyle = "#2b1230";
    if (ici.actif) for (const d of [-1, 1]) disc(g, cx + d * m * 0.32, cy - m * 0.26, m * 0.08), g.fill();
    disc(g, cx, cy + m * 0.32, m * (0.2 + 0.16 * open), m * (0.05 + 0.34 * open));
    g.fill();
    if (ici.actif && f && ici.jeu === "note") for (let i = 0; i < 4; i++) {
      const u = (t * 0.7 + i / 4) % 1;
      g.globalAlpha = 1 - u;
      g.font = `${26 + i * 4}px sans-serif`;
      g.fillStyle = "#ffc94d";
      g.fillText(i % 2 ? "♪" : "♫", cx + cos(i * 2 + t) * R * 1.4 - 10, cy - R - u * R * 1.6 - (f - 50) * 2);
    }
    g.globalAlpha = 1;
    // Where the engine purrs: neither a whisper, nor a fire brigade.
    if (ici.jeu !== "moteur") return;
    g.lineWidth = R * 0.16;
    for (const [c, a, b] of [["rgba(255,255,255,.16)", 0, 1], ["rgba(46,196,166,.55)", 0.3, 0.74]] as const) g.strokeStyle = c, g.beginPath(), g.arc(cx, cy, R * 2.3, PI * (1 + a), PI * (1 + b)), g.stroke();
    const at = PI * (1 + clamp((level / (ici.cale ?? 0.55)) * 0.52));
    g.fillStyle = "#fff";
    disc(g, cx + cos(at) * R * 2.3, cy + sin(at) * R * 2.3, R * 0.17);
    g.fill();
  }, true);
  let now = { v: 0, f: 0 };
  ouie.ouvre(k.son()).then(() => {
    ok = true;
    k.dis({ r: "voit", ok: true });
    aide.textContent = "Parlez près du téléphone.";
    frame = window.setInterval(() => {
      now = ouie.lis(ici.jeu === "note");
      f = now.f;
      k.dis({ r: "son", v: mil(now.v), f: mil(now.f) });
    }, 60);
  }, () => {
    ouie.ferme();
    k.dis({ r: "voit", ok: false });
    cercle.replaceWith(el("div", { class: "milieu" }, ...refus(k, "micro")));
    aide.remove();
  });
  k.fin(() => (clearInterval(frame), stop?.(), ouie.ferme()));
  k.suivre((x) => {
    if (x.t !== "micro") return;
    if (x.dit !== ici.dit) dit.replaceChildren(x.dit);
    if (x.actif && !ici.actif) k.vibre(40);
    if (x.garde !== ici.garde) {
      if (stop) envoie(ici.garde!);
      if (x.garde !== undefined) (bouts = []), (stop = ouie.capte((d, r) => ((rate = r), bouts.push(d))));
      rec.classList.toggle("on", x.garde !== undefined);
    }
    ici = x;
  });
  cercle.className = "ouie";
  return [dit, cercle, ...(v.disque ? [rec] : []), aide, ...(v.bouton ? [el("button", { class: "gros rose", onclick: () => (k.vibre(15), k.dis({ r: "toc" })) }, v.bouton)] : []), el("small", { class: "secret" }, v.disque ? "Enregistré pour la fin de l’épreuve, puis effacé." : "Rien n’est enregistré, rien ne sort de ce téléphone.")];
}
