// Telephones at night: one that listens while the thumb slides, one that watches the watchmen, one that whispers, one that flashes.
import table from "./allo.json";
import alloUrl from "./allo.bin?url";
import type { Main } from "./mallette";
import { Ouie } from "./ouie";
import { clamp, hypot, lerp, max, min, PI, random, sin, TAU, type G } from "./pinceau";
import type { Vue } from "./vues";

type Dit<K extends Vue["t"]> = Extract<Vue, { t: K }>;
type Enfants = (Node | string | null | false)[];
const mil = (x: number) => Math.round(x * 1000) / 1000;
const mots = (g: G, s: string, x: number, y: number, k: number, a = 1, w = 900) => { (g.font = `italic 400 ${k}px Georgia, serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = `rgba(233,226,210,${a})`), g.fillText(s, x, y, w); };
/** A thumb print, warm where it is pressed. */
function empreinte(g: G, x: number, y: number, r: number, a: number, on: boolean) {
  g.save(), g.translate(x, y), (g.strokeStyle = on ? `rgba(255,214,150,${a})` : `rgba(233,226,210,${a * 0.6})`), (g.lineWidth = max(1.5, r * 0.055));
  g.beginPath(), g.ellipse(0, 0, r * 0.74, r, 0, 0, TAU), g.clip(), (g.lineCap = "round");
  // Loops around the middle, open towards the wrist.
  for (let k = 0; k < 6; k++) { const a = r * (0.1 + 0.14 * k), b = r * (0.14 + 0.165 * k), d = r * (0.95 - 0.06 * k); g.beginPath(), g.moveTo(-a * 1.05, d), g.quadraticCurveTo(-a * 1.12, r * 0.3, -a, 0), g.ellipse(0, 0, a, b, 0, Math.PI, TAU), g.quadraticCurveTo(a * 1.02, r * 0.4, a * 0.7, d), g.stroke(); }
  g.restore();
}
/** Boards, seen from above: they go by as the thumb slides. */
function planches(g: G, w: number, h: number, y: number, c: string) {
  const H = h / 5;
  for (let k = -1; k < 6; k++) {
    const q = Math.floor(-y / H) + k, Y = k * H + (((y % H) + H) % H);
    (g.fillStyle = c), (g.globalAlpha = 0.55 + 0.25 * sin(q * 12.9)), g.fillRect(0, Y, w, H - 3), (g.globalAlpha = 0.22), (g.strokeStyle = "#000"), (g.lineWidth = 1.6);
    for (let i = 0; i < 4; i++) { const v = Y + H * (0.18 + 0.2 * i); g.beginPath(), g.moveTo(0, v + 3 * sin(q * 3 + i)), g.quadraticCurveTo(w * 0.5, v + 9 * sin(q * 5 + i * 2), w, v + 3 * sin(q * 7 + i)), g.stroke(); }
    (g.globalAlpha = 0.6), (g.fillStyle = "#0a0806"), g.beginPath(), g.arc(w * (0.08 + 0.03 * sin(q)), Y + H * 0.5, 3, 0, TAU), g.arc(w * (0.92 + 0.03 * sin(q * 2)), Y + H * 0.5, 3, 0, TAU), g.fill();
  }
  g.globalAlpha = 1;
}
// --- The house of the blind man ------------------------------------------------------------------------
export function chut(k: Main, v: Dit<"chut">): Enfants {
  const { el } = k, ouie = new Ouie(), corps = el("div", { class: "chut" }), dit = el("h2", {}, v.dit), secret = el("small", { class: "secret" }, "Rien n’est enregistré.");
  let ici = v, id = 0, niveau = 0, phase: string = "", reste = 0;
  ouie.ouvre(k.son()).then(() => { id = window.setInterval(() => { (niveau = ouie.lis(false).v), k.dis({ r: "son", v: mil(niveau), f: 0 }); }, 60); }, () => ouie.ferme());
  k.fin(() => (clearInterval(id), clearInterval(reste), ouie.ferme()));
  /** Something a thumb slides on; or stays on. */
  const pave = (dessin: (g: G, w: number, h: number, t: number, s: { x: number; y: number; on: boolean; d: number; vite: number }) => void, mode: "glisse" | "tourne" | "tient") => {
    const s = { x: 0, y: 0, on: false, d: 0, vite: 0 }, z = el("div", { class: "pave oeilleton-nuit" }, k.toile((g, w, h, t) => dessin(g, w, h, t, s), true));
    let ox = 0, oy = 0, cumul = 0, der = 0, qui = -1, ax = 0, ay = 0;
    const envoie = (tout = false) => {
      const n = performance.now(), dt = (n - der) / 1000;
      if (dt < 0.07 && !tout) return;
      s.vite = lerp(s.vite, cumul / max(0.03, dt), 0.6);
      if (cumul > 0.0015) k.dis({ r: "pas", d: mil(min(0.2, cumul)), v: mil(s.vite) }), s.vite > 1.35 && k.vibre(12);
      (cumul = 0), (der = n);
    };
    z.addEventListener("pointerdown", (e) => { e.preventDefault(); if (qui >= 0) return; (qui = e.pointerId), (s.on = true), (ox = ax = e.clientX), (oy = ay = e.clientY), (s.x = e.offsetX), (s.y = e.offsetY), (der = performance.now()), (cumul = 0), k.vibre(6); try { z.setPointerCapture(e.pointerId); } catch { /* Already gone. */ } });
    z.addEventListener("pointermove", (e) => {
      if (e.pointerId !== qui) return;
      const b = z.getBoundingClientRect(), dx = (e.clientX - ox) / b.height, dy = (e.clientY - oy) / b.height;
      (s.x = e.clientX - b.left), (s.y = e.clientY - b.top);
      if (mode === "tient") { if (hypot(e.clientX - ax, e.clientY - ay) > 42) k.dis({ r: "lache" }), (ax = e.clientX), (ay = e.clientY); return void ((ox = e.clientX), (oy = e.clientY)); }
      let d = hypot(dx, dy);
      if (mode === "tourne") {
        // Around the middle, clockwise only.
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2, a = Math.atan2(oy - cy, ox - cx), q = Math.atan2(e.clientY - cy, e.clientX - cx);
        d = max(0, Math.atan2(Math.sin(q - a), Math.cos(q - a)) / TAU) * 0.9;
      }
      (s.d += mode === "glisse" ? dy : d), (cumul += d), (ox = e.clientX), (oy = e.clientY), envoie();
    });
    for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) z.addEventListener(q, (e) => { if ((e as PointerEvent).pointerId !== qui) return; envoie(true), (qui = -1), (s.on = false), (s.vite = 0), mode === "tient" && k.dis({ r: "lache" }); });
    return z;
  };
  const pose = () => {
    phase = ici.phase, clearInterval(reste), (reste = 0);
    if (phase === "tache") {
      const b = el("button", { class: "battant fait", onclick: () => (k.vibre(8), k.dis({ r: "toc" }), b.setAttribute("aria-pressed", "true"), (b.firstElementChild!.textContent = "On attend l’autre")) }, el("b", {}, "C’est fait"));
      return corps.replaceChildren(dit, el("div", { class: "veille" }, el("p", {}, "En vrai. Sans un bruit.")), el("div", { class: "battants un" }, b));
    }
    if (phase === "appel") {
      // It really rings. Fingers on the glass smother it: the more, the faster.
      let mu = 0, der = performance.now();
      const doigts = new Set<number>(), z = el("div", { class: "sonne" }, el("b", {}, "Maman"), el("span", {}, "Appel entrant"), k.toile((g, w, h, t) => {
        const r = min(w, h) * 0.3;
        for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; (g.strokeStyle = `rgba(160,235,180,${(1 - u) * 0.6 * (1 - mu)})`), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, h / 2, r * (0.6 + 1.1 * u), 0, TAU), g.stroke(); }
        (g.strokeStyle = "#f2ecdc"), (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath(), g.arc(w / 2, h / 2, r * 0.62, -PI / 2, -PI / 2 + TAU * mu + 0.001), g.stroke(), mots(g, doigts.size ? "Encore" : "Toute la main", w / 2, h / 2, 26);
      }, true));
      z.addEventListener("pointerdown", (e) => { e.preventDefault(), doigts.add(e.pointerId); });
      for (const q of ["pointerup", "pointercancel"]) z.addEventListener(q, (e) => doigts.delete((e as PointerEvent).pointerId));
      let n = 0;
      reste = window.setInterval(() => {
        const t = performance.now(), dt = (t - der) / 1000;
        der = t, (mu = clamp(mu + dt * (doigts.size ? 0.28 + 0.2 * doigts.size : -0.25)));
        if (mu >= 1) return clearInterval(reste), k.vibre(30), k.dis({ r: "toc" }), void z.classList.add("tu");
        if (n++ % 14 < 7) k.bip(n % 2 ? 880 : 1108, 0.07, "triangle"), k.vibre(20);
      }, 90);
      return corps.replaceChildren(dit, z);
    }
    if (phase === "marche") return corps.replaceChildren(dit, pave((g, w, h, t, s) => {
      const non = ici.stop, trop = s.vite > 1.35;
      planches(g, w, h, s.d * h, non ? "#33201d" : trop ? "#5a2f20" : "#3b2e20");
      const l = g.createRadialGradient(w / 2, h * 0.5, 20, w / 2, h * 0.5, h * 0.72); l.addColorStop(0, "rgba(0,0,0,.1)"), l.addColorStop(1, "rgba(0,0,0,.92)"), (g.fillStyle = l), g.fillRect(0, 0, w, h);
      if (non) (g.fillStyle = `rgba(120,16,12,${0.22 + 0.08 * sin(t * 6)})`), g.fillRect(0, 0, w, h);
      if (s.on) empreinte(g, s.x, s.y - 10, 58, 0.95, true);
      else for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; empreinte(g, w / 2, h * (0.25 + 0.5 * u), 40, sin(u * PI) * 0.6, false); }
      mots(g, non ? "STOP" : trop ? "Trop vite" : "", w / 2, h * 0.12, 38, 1, w * 0.9);
    }, "glisse"));
    if (phase === "cle") return corps.replaceChildren(dit, pave((g, w, h, _, s) => {
      const r = min(w, h) * 0.34, a = s.d * TAU / 0.9;
      const l = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, r * 1.7); l.addColorStop(0, "#4b3a22"), l.addColorStop(1, "#08080a"), (g.fillStyle = l), g.fillRect(0, 0, w, h);
      (g.strokeStyle = s.vite > 1.5 ? "#a03a2c" : "rgba(233,226,210,.25)"), (g.lineWidth = 3), g.setLineDash([3, 13]), g.beginPath(), g.arc(w / 2, h / 2, r, 0, TAU), g.stroke(), g.setLineDash([]);
      g.save(), g.translate(w / 2, h / 2), g.rotate(a), (g.strokeStyle = "#caa765"), (g.lineWidth = r * 0.12), g.beginPath(), g.ellipse(0, -r * 0.55, r * 0.3, r * 0.27, 0, 0, TAU), g.stroke(), (g.fillStyle = "#caa765"), g.fillRect(-r * 0.055, -r * 0.3, r * 0.11, r * 0.62), g.fillRect(0, r * 0.14, r * 0.2, r * 0.07), g.fillRect(0, r * 0.25, r * 0.15, r * 0.07), g.restore();
      s.on && empreinte(g, s.x, s.y, 44, 0.9, true), s.vite > 1.5 && mots(g, "Trop vite", w / 2, h * 0.1, 34);
    }, "tourne"));
    if (phase === "immobile") return corps.replaceChildren(dit, pave((g, w, h, t, s) => {
      (g.fillStyle = "#050507"), g.fillRect(0, 0, w, h);
      const b = 0.5 + 0.5 * sin(t * 1.4), x = s.on ? s.x : w / 2, y = s.on ? s.y : h / 2, l = g.createRadialGradient(x, y, 4, x, y, 150 + 30 * b); l.addColorStop(0, s.on ? "rgba(255,190,110,.32)" : "rgba(160,30,20,.3)"), l.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = l), g.fillRect(0, 0, w, h);
      empreinte(g, x, y, 70, s.on ? 0.95 : 0.4 + 0.4 * b, s.on), s.on || mots(g, "Votre pouce, ici", w / 2, h / 2 + 118, 25);
    }, "tient"));
    if (phase === "crie") return corps.replaceChildren(dit, k.toile((g, w, h, t) => {
      const c = ici.stop, r = min(w, h) * 0.17;
      (g.fillStyle = c ? "#2a0a08" : "#0a0a0d"), g.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { const q = r * (1 + i * 0.42 * (0.35 + niveau)); (g.strokeStyle = c ? `rgba(226,120,106,${0.7 - i * 0.1})` : `rgba(233,226,210,${0.75 - i * 0.12})`), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, h / 2, q + 5 * sin(t * 13 + i) * niveau, 0, TAU), g.stroke(); }
      mots(g, c ? "Chut !" : "Plus fort", w / 2, h / 2, 32);
    }, true, "crieur"));
    corps.replaceChildren(el("div", { class: "veille" }, el("p", {}, ici.dit)));
  };
  pose(), k.suivre((x) => {
    if (x.t !== "chut") return;
    const autre = x.phase !== ici.phase || (x.phase === "tache" && x.dit !== ici.dit);
    if (x.stop && !ici.stop) k.vibre([40, 40, 40]);
    (ici = x), dit.replaceChildren(x.dit), corps.classList.toggle("stop", !!x.stop), autre && pose();
  });
  return [corps, secret];
}
// --- The watchmen ------------------------------------------------------------------------------------------
const SIGNALE = [["qui", "Quelqu’un"], ["obj", "Un objet"], ["por", "Une porte"], ["lum", "La lumière"]] as const;
export function guet(k: Main, v: Dit<"guet">): Enfants {
  const { el } = k, cams = v.l.map((s, i) => el("button", { class: "ecran-g", onclick: () => (k.vibre(8), k.bip(1900, 0.03, "square"), k.dis({ r: "cam", i })) }, el("i", {}, String(i + 1)), el("b", {}, s))), dit = el("p", { class: "droit" }, v.dit);
  const sig = SIGNALE.map(([q, s]) => el("button", { class: "battant", onclick: () => (k.vibre(18), k.dis({ r: "signale", q })) }, el("b", {}, s)));
  const pose = (x: Dit<"guet">) => {
    dit.textContent = x.dit;
    cams.forEach((b, i) => (b.setAttribute("aria-pressed", String(i === x.cam)), b.classList.toggle("autre", i === x.autre)));
    for (const b of sig) (b as HTMLButtonElement).disabled = !x.ouvert || !!x.coupe;
    boite.classList.toggle("coupe", !!x.coupe);
  };
  const boite = el("div", { class: "guet" }, el("div", { class: "ecrans" }, ...cams), dit, el("div", { class: "battants" }, ...sig));
  return pose(v), k.suivre((x) => x.t === "guet" && pose(x)), [boite];
}
// --- Somebody on the line -----------------------------------------------------------------------------------
const TABLE = table as Record<string, number[]>;
let pack: Promise<ArrayBuffer | null> | null = null;
const lit = () => (pack ??= fetch(alloUrl).then((r) => (r.ok ? r.arrayBuffer() : null), () => null));
function oreille(k: Main, v: Dit<"allo"> & { role: "oreille" }): Enfants {
  const { el } = k, dit = el("h2", {}, v.dit), lu = el("p", { class: "murmure" }, ""), son = k.son();
  let q = v, parle = 0, src: AudioBufferSourceNode | null = null;
  const joue = async () => {
    const t = q.k && TABLE[q.k], num = q.num, b = t && son ? await lit() : null;
    if (!b || !t || !son || num !== q.num) return void (q.k && !b && (lu.textContent = q.mot));
    const a = await new Promise<AudioBuffer | null>((yes) => void son.decodeAudioData(b.slice(t[0], t[0] + t[1]), yes, () => yes(null)));
    if (!a || num !== q.num) return void (a || (lu.textContent = q.mot));
    src?.stop(), (src = son.createBufferSource()), (src.buffer = a), src.connect(son.destination), src.start(), (parle = performance.now() + a.duration * 1000);
  };
  const z = k.toile((g, w, h, t) => {
    (g.fillStyle = "#050507"), g.fillRect(0, 0, w, h);
    const on = performance.now() < parle, r = min(w, h) * 0.13;
    for (let i = 0; i < 5; i++) { const u = (t * (on ? 0.8 : 0.16) + i / 5) % 1; (g.strokeStyle = on ? `rgba(196,90,74,${(1 - u) * 0.8})` : `rgba(233,226,210,${(1 - u) * 0.22})`), (g.lineWidth = 2.5), g.beginPath(), g.arc(w / 2, h * 0.36, r * (1 + 2.1 * u), 0, TAU), g.stroke(); }
    (g.fillStyle = on ? "#c45a4a" : "#3a3d47"), g.beginPath(), g.arc(w / 2, h * 0.36, r * (on ? 0.9 + 0.12 * random() : 0.8), 0, TAU), g.fill();
    mots(g, "Le téléphone à l’oreille", w / 2, h * 0.86, 22, 0.7, w * 0.92);
  }, true, "ligne");
  const encore = el("button", { class: "battant", onclick: () => void joue() }, el("b", {}, "Réécouter")), ecrit = el("button", { class: "battant", onclick: () => (lu.textContent = q.mot) }, el("b", {}, "Je n’entends rien"));
  void lit(), void joue();
  k.suivre((x) => { if (x.t !== "allo" || x.role !== "oreille") return; const neuf = x.num !== q.num; (q = x), dit.replaceChildren(x.dit), neuf && ((lu.textContent = ""), k.vibre(30), void joue()); });
  k.fin(() => src?.stop());
  return [dit, z, lu, el("div", { class: "battants" }, encore, ecrit)];
}
function portes(k: Main, v: Dit<"allo"> & { role: "portes" }): Enfants {
  const { el } = k, dit = el("h2", {}, v.dit), l = v.la.map((p, i) => el("button", { class: "huis", onclick: () => (k.vibre(24), k.bip(140, 0.09, "square", 70), k.dis({ r: "case", i })) }, el("b", {}, p.nom), ...p.quoi.map((s) => el("span", {}, s)))), pose = (x: Dit<"allo">) => {
    if (x.role !== "portes") return;
    dit.replaceChildren(x.dit), l.forEach((b, i) => (b.setAttribute("aria-pressed", String(i === x.tenu)), ((b as HTMLButtonElement).disabled = !x.ouvert)));
  };
  return pose(v), k.suivre((x) => x.t === "allo" && pose(x)), [dit, el("div", { class: "maison-p" }, ...l), el("p", { class: "droit" }, "Un seul verrou. Touchez la bonne porte.")];
}
export const allo = (k: Main, v: Dit<"allo">): Enfants => (v.role === "oreille" ? oreille(k, v) : portes(k, v));
// --- In the dark -----------------------------------------------------------------------------------------------
export function flash(k: Main, v: Dit<"flash">): Enfants {
  const { el } = k, dit = el("h2", {}, v.dit);
  if (v.role === "flash") {
    let q = v, tire = -9;
    const b = el("button", { class: "flasheur", onclick: () => { if (!q.pile || !q.ouvert) return; (tire = performance.now()), k.vibre(40), k.bip(2600, 0.05, "square", 700), k.dis({ r: "toc" }); } }, k.toile((g, w, h, t) => {
      const u = (performance.now() - tire) / 1000, r = min(w, h) * 0.3, on = q.ouvert && q.pile > 0;
      (g.fillStyle = "#08080b"), g.fillRect(0, 0, w, h);
      const l = g.createRadialGradient(w / 2, h * 0.42, r * 0.2, w / 2, h * 0.42, r); l.addColorStop(0, on ? "#f7f2e2" : "#4a4a4e"), l.addColorStop(0.7, on ? "#b9b6aa" : "#2c2c30"), l.addColorStop(1, "#1a1a1e"), (g.fillStyle = l), g.beginPath(), g.arc(w / 2, h * 0.42, r, 0, TAU), g.fill(), (g.strokeStyle = "#5d5f68"), (g.lineWidth = 8), g.stroke();
      for (let i = 0; i < 12; i++) (g.fillStyle = i < q.pile ? "#e8c37a" : "#24262c"), g.fillRect(w / 2 + (i - 6) * 19 + 4, h * 0.86, 11, 24);
      if (u < 0.5) (g.fillStyle = `rgba(255,255,255,${1 - u * 2})`), g.fillRect(0, 0, w, h);
      void t;
    }, true));
    return k.suivre((x) => { if (x.t === "flash" && x.role === "flash") (q = x), dit.replaceChildren(x.dit); }), [dit, b];
  }
  let q = v, vx = 0;
  const l = ["À gauche", "Tout droit", "À droite"].map((s, i) => el("button", { class: "battant", onclick: () => (k.vibre(20), k.dis({ r: "case", i })) }, el("b", {}, s)));
  const z = el("div", { class: "pave oeilleton-nuit" }, k.toile((g, w, h, t) => {
    // The flame leans away from the way out: the air comes from there.
    vx = lerp(vx, q.sortie < 0 ? 0 : 1 - q.sortie, 0.05);
    const x = w / 2, y = h * 0.62, s = min(w, h) * 0.24, a = vx * (0.75 + 0.12 * sin(t * 7)) + 0.07 * sin(t * 11), haut = s * (1.5 + (q.sortie === 1 ? 0.35 * sin(t * 9) : 0.1 * sin(t * 13)));
    (g.fillStyle = "#050507"), g.fillRect(0, 0, w, h);
    const l2 = g.createRadialGradient(x, y - s, 6, x, y - s, s * 3.2); l2.addColorStop(0, "rgba(255,180,90,.4)"), l2.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = l2), g.fillRect(0, 0, w, h);
    (g.fillStyle = "#7d7360"), g.fillRect(x - s * 0.28, y, s * 0.56, h - y), (g.strokeStyle = "#0a0806"), (g.lineWidth = 3), g.beginPath(), g.moveTo(x, y), g.lineTo(x, y - s * 0.2), g.stroke();
    const X = x + Math.sin(a) * haut, Y = y - s * 0.1 - Math.cos(a) * haut, f = g.createLinearGradient(x, y, X, Y); f.addColorStop(0, "rgba(120,150,255,.7)"), f.addColorStop(0.3, "#fff4d2"), f.addColorStop(0.75, "#ffb552"), f.addColorStop(1, "rgba(255,150,60,0)"), (g.fillStyle = f);
    g.beginPath(), g.moveTo(X, Y), g.quadraticCurveTo(x + s * 0.34 + vx * s * 0.3, y - s * 0.6, x, y - s * 0.08), g.quadraticCurveTo(x - s * 0.34 + vx * s * 0.3, y - s * 0.6, X, Y), g.fill();
  }, true)), pose = (x: Dit<"flash">) => { if (x.role === "jambes") (q = x), dit.replaceChildren(x.dit), l.forEach((b) => ((b as HTMLButtonElement).disabled = !x.ouvert)); };
  return pose(v), k.suivre((x) => x.t === "flash" && pose(x)), [dit, z, el("div", { class: "battants trois" }, ...l)];
}
