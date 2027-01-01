// Eight more ways to blow up, under the finger: sing, wade, remember, spell, draw, turn, recognise, pour.
import { BOUTONS, COTE, ETOILES, PAS, plie, PLEIN, sort, TOURS, type Bouton, type Geste, type Module } from "./engin";
import type { Main } from "./mallette";
import { abs, atan2, back, box, clamp, cos, disc, floor, hypot, lerp, max, min, PI, round, sin, TAU, write } from "./pinceau";
import { TEINTES } from "./rebus";
import { NOTES, plan, trogne } from "./trognes";

export interface Face {
  node: HTMLElement;
  /** The same module, a little further. `faute`: that was not it. */
  suit: (m: Module, faute?: boolean) => void;
}
export type Agis = (a: Geste, v?: number, d?: number) => void;
type M<K> = Extract<Module, { k: K }>;
const now = () => performance.now() / 1000;
/** Small lights: how far one is. */
const voyants = (k: Main, n: number) => {
  const node = k.el("div", { class: "leds" }, ...Array.from({ length: n }, () => k.el("i")));
  return { node, met: (x: number) => [...node.children].forEach((e, i) => e.classList.toggle("on", i < x)) };
};
/** Where the finger is, on what it touches: also when what it touches is turned over. */
const ou = (e: PointerEvent, c: HTMLElement): [number, number] => {
  const r = c.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * c.clientWidth, ((e.clientY - r.top) / r.height) * c.clientHeight];
};

export function faceChorale(k: Main, mod: M<"chorale">, agis: Agis): Face {
  let m = mod, t0 = now() + 0.4, chante = -1, touche = -9, dit = -1;
  const PAS_S = 0.62, pads = BOUTONS.map((c, i) => k.el("button", { "aria-label": `Voix ${c}`, onclick: () => (allume(i, 0.26), (touche = now()), k.vibre(15), agis("chante", i)) })), leds = voyants(k, TOURS);
  const allume = (i: number, s: number) => {
    const b = pads[i];
    b.classList.add("on"), k.bip(NOTES[BOUTONS[i]], s * 1.2, "triangle"), k.bip(NOTES[BOUTONS[i]] * 2, s * 0.8, "sine");
    const id = setTimeout(() => b.classList.remove("on"), s * 1000);
    k.fin(() => clearTimeout(id));
  };
  pads.forEach((b, i) => b.style.setProperty("--ink", TEINTES[BOUTONS[i]]));
  // It sings, waits, and sings again; not while one answers.
  const portee = k.toile((g, w, h) => {
    const T = now(), l = m.suite.length, u = T - t0, tour = l * PAS_S + 1.9;
    if (T - touche < 2.6) (t0 = T + 0.5), (chante = -1);
    else if (u >= 0) {
      const i = floor((u % tour) / PAS_S), n = floor(u / tour) * 10 + i;
      if (i < l && n !== dit) (dit = n), allume(BOUTONS.indexOf(m.suite[i]), 0.4);
      chante = i < l ? i : -1;
    }
    (g.strokeStyle = "rgba(255,255,255,.16)"), (g.lineWidth = 1.5);
    for (let i = 0; i < 4; i++) g.beginPath(), g.moveTo(10, h * (0.26 + i * 0.16)), g.lineTo(w - 10, h * (0.26 + i * 0.16)), g.stroke();
    for (let i = 0; i < l; i++) {
      const x = w / 2 + (i - (l - 1) / 2) * min(54, w / 6), y = h * 0.5 + (i === chante ? -6 : 0), r = min(12, h * 0.16);
      g.fillStyle = i < m.n ? "#22e08f" : i === chante ? "#fff6e2" : "#8f86a0", disc(g, x, y + r, r, r * 0.8, -0.3), g.fill(), g.fillRect(x + r * 0.78, y - r * 1.4, 3, r * 2.3);
    }
  }, true, "portee");
  leds.met(m.etape);
  return { node: k.el("div", { class: "m-chorale" }, k.el("div", { class: "tete-m" }, portee, leds.node), k.el("div", { class: "pads" }, ...pads)), suit: (x, faute) => {
    if (x.k !== "chorale") return;
    if (x.etape !== m.etape || faute) (touche = -9), (t0 = now() + 1.1);
    (m = x), leds.met(x.etape);
  } };
}
export function faceMarais(k: Main, mod: M<"marais">, agis: Agis): Face {
  let m = mod, x = mod.moi % COTE, y = floor(mod.moi / COTE), mur: [number, number] | null = null, aie = -9, dir = 1;
  const cases = Array.from({ length: COTE * COTE }, (_, i) => k.el("button", { "data-case": String(i), "aria-label": `${"ABCDE"[i % COTE]}${floor(i / COTE) + 1}`, onclick: () => {
    const dx = (i % COTE) - (m.moi % COTE), dy = floor(i / COTE) - floor(m.moi / COTE);
    if ((!dx && !dy) || (dx && dy)) return;
    const d = dx ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
    k.bip(260, 0.07, "sine", 420), k.vibre(12), agis("va", d);
  } })), eau = k.toile((g, w, h, t) => {
    const s = min(w - 26, h - 26), c = s / COTE, x0 = (w - s) / 2 + 9, y0 = (h - s) / 2 + 9, mx = m.moi % COTE, my = floor(m.moi / COTE);
    if (mx !== x) dir = mx > x ? 1 : -1;
    (x = abs(mx - x) < 0.02 ? mx : lerp(x, mx, 0.2)), (y = abs(my - y) < 0.02 ? my : lerp(y, my, 0.2));
    const l = g.createLinearGradient(0, y0, 0, y0 + s);
    l.addColorStop(0, "#1f5a55"), l.addColorStop(1, "#123a40"), (g.fillStyle = l), box(g, x0 - 5, y0 - 5, s + 10, s + 10, 12), g.fill();
    (g.strokeStyle = "rgba(160,240,220,.12)"), (g.lineWidth = 2);
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.05 + i / 9) % 1, a = x0 + ((i * 83) % 100) / 100 * s * 0.8;
      g.beginPath(), g.moveTo(a, y0 + u * s), g.quadraticCurveTo(a + c * 0.2, y0 + u * s - 5, a + c * 0.4, y0 + u * s), g.stroke();
    }
    for (let i = 0; i < COTE; i++) write(g, "ABCDE"[i], x0 + c * (i + 0.5), y0 - 14, { size: 14, color: "#1d2430", family: "'Archivo Variable', sans-serif", weight: 800 }), write(g, String(i + 1), x0 - 14, y0 + c * (i + 0.5), { size: 14, color: "#1d2430", family: "'Archivo Variable', sans-serif", weight: 800 });
    plan(g, x0, y0, s, m.reperes, null, "#d8fff0", "#a6f04e");
    // The prawn, over there; and where one could try to go.
    const bx = x0 + ((m.but % COTE) + 0.5) * c, by = y0 + (floor(m.but / COTE) + 0.5) * c + 2 * sin(t * 4);
    (g.fillStyle = "rgba(255,120,92,.28)"), disc(g, bx, by, c * (0.42 + 0.05 * sin(t * 4))), g.fill(), (g.strokeStyle = "#ff8a6c"), (g.lineWidth = c * 0.17), (g.lineCap = "round"), g.beginPath(), g.arc(bx, by, c * 0.18, -2.3, 1.7), g.stroke(), (g.lineWidth = 2), g.beginPath(), g.moveTo(bx - c * 0.12, by - c * 0.14), g.lineTo(bx - c * 0.36, by - c * 0.22), g.stroke();
    PAS.forEach((p, d) => {
      if (sort(m.moi, d)) return;
      const q = m.moi + p, a = x0 + ((q % COTE) + 0.5) * c, b = y0 + (floor(q / COTE) + 0.5) * c, r = c * 0.13;
      g.save(), g.translate(a, b), g.rotate((d * PI) / 2), (g.globalAlpha = 0.4 + 0.2 * sin(t * 5)), (g.fillStyle = "#fff6e2"), g.beginPath(), g.moveTo(0, -r), g.lineTo(r, r * 0.7), g.lineTo(-r, r * 0.7), g.fill(), g.restore();
    });
    const u = (now() - aie) * 3, cx = x0 + (x + 0.5) * c, cy = y0 + (y + 0.5) * c, [vx, vy] = mur && u < 1 ? [[0, -1], [1, 0], [0, 1], [-1, 0]][mur[1]] : [0, 0], cogne = sin(clamp(u) * PI) * c * 0.34;
    g.save(), g.translate(cx + vx * cogne, cy + vy * cogne - abs(sin(t * 3)) * 2), g.scale((dir * c) / 60, c / 60), (g.lineCap = "round");
    // Him, wading.
    (g.strokeStyle = "#ff8fb3"), (g.lineWidth = 3.4), g.beginPath(), g.moveTo(-3, 8), g.lineTo(-3, 23), g.moveTo(4, 8), g.lineTo(4, 23), g.stroke(), (g.fillStyle = "#ff7ba6"), disc(g, -3, 3, 15, 10), g.fill(), (g.strokeStyle = "#ff7ba6"), (g.lineWidth = 6.5), g.beginPath(), g.moveTo(9, 1), g.bezierCurveTo(22, -8, 2, -14, 9, -22), g.stroke(), disc(g, 11, -22, 6.5), g.fill(), (g.fillStyle = "#2b1230"), g.beginPath(), g.moveTo(15, -25), g.lineTo(25, -19), g.lineTo(15, -18), g.fill(), (g.fillStyle = "#fff"), disc(g, 12, -24, 2.4), g.fill(), g.restore();
    if (mur && u < 4) {
      const a = x0 + (mur[0] % COTE) * c, b = y0 + floor(mur[0] / COTE) * c, [p, q, r, z] = [[a, b, a + c, b], [a + c, b, a + c, b + c], [a, b + c, a + c, b + c], [a, b, a, b + c]][mur[1]];
      (g.globalAlpha = clamp(4 - u)), (g.strokeStyle = "#ff3b4e"), (g.lineWidth = c * 0.16), g.beginPath(), g.moveTo(p, q), g.lineTo(r, z), g.stroke(), (g.globalAlpha = 1);
    }
  }, true);
  const grille = k.el("div", { class: "cases" }, ...cases), node = k.el("div", { class: "m-marais" }, eau, grille), cale = () => {
    const w = node.clientWidth, h = node.clientHeight, s = min(w - 26, h - 26);
    Object.assign(grille.style, { width: `${s}px`, height: `${s}px`, left: `${(w - s) / 2 + 9}px`, top: `${(h - s) / 2 + 9}px` });
  }, vu = new ResizeObserver(cale);
  vu.observe(node), k.fin(() => vu.disconnect());
  return { node, suit: (z, faute) => {
    if (z.k !== "marais") return;
    if (faute && z.mur) (mur = z.mur), (aie = now());
    m = z;
  } };
}
export function faceMemoire(k: Main, mod: M<"memoire">, agis: Agis): Face {
  let etape = mod.etape;
  const lu = k.el("output", {}, String(mod.ecran)), leds = voyants(k, 3), touches = k.el("div", { class: "quatre-m" }), peint = (m: M<"memoire">) => ((lu.textContent = String(m.ecran)), leds.met(m.etape), touches.replaceChildren(...m.touches.map((n, i) => k.el("button", { "aria-label": `Touche ${n}`, onclick: () => (k.bip(300 + n * 90, 0.07, "square"), k.vibre(15), agis("memo", i)) }, String(n)))));
  peint(mod);
  return { node: k.el("div", { class: "m-memoire" }, k.el("div", { class: "cristaux" }, lu, leds.node), touches), suit: (m) => {
    if (m.k !== "memoire" || m.etape === etape) return;
    // One by one they go down, and come back up in another order.
    (etape = m.etape), [...touches.children].forEach((b, i) => b.animate([{ transform: "none" }, { transform: "translateY(130%)" }], { duration: 160, delay: i * 45, fill: "forwards", easing: "ease-in" }));
    const id = setTimeout(() => (peint(m), [...touches.children].forEach((b, i) => b.animate([{ transform: "translateY(130%)" }, { transform: "none" }], { duration: 260, delay: i * 55, fill: "backwards", easing: "cubic-bezier(.2,1.5,.4,1)" }))), 320);
    k.fin(() => clearTimeout(id));
  } };
}
export function faceCode(k: Main, mod: M<"code">, agis: Agis): Face {
  const at = [...mod.debut], cols = mod.roues.map((r, i) => {
    const bande = k.el("div", { class: "rouleau-l" }, ...[...r].map((l) => k.el("b", {}, l))), va = (d: number) => {
      (at[i] = (at[i] + d + 5) % 5), pose(), k.bip(d > 0 ? 520 : 440, 0.05, "square"), k.vibre(10);
    }, pose = () => (bande.style.transform = `translateY(${-at[i] * 20}%)`), fente = k.el("div", { class: "fente" }, bande);
    // Up or down with the thumb too.
    let y0 = 0;
    fente.addEventListener("pointerdown", (e) => ((y0 = e.clientY), fente.setPointerCapture(e.pointerId)));
    fente.addEventListener("pointermove", (e) => {
      if (!fente.hasPointerCapture(e.pointerId) || abs(e.clientY - y0) < 34) return;
      va(e.clientY < y0 ? 1 : -1), (y0 = e.clientY);
    });
    pose();
    return k.el("div", { class: "colonne-l" }, k.el("button", { "aria-label": `Lettre ${i + 1}, précédente`, onclick: () => va(-1) }, "▲"), fente, k.el("button", { "aria-label": `Lettre ${i + 1}, suivante`, onclick: () => va(1) }, "▼"));
  });
  return { node: k.el("div", { class: "m-code" }, k.el("div", { class: "roues" }, ...cols), k.el("button", { class: "envoie", onclick: () => agis("code", at.reduce((n, v, i) => n + v * 5 ** i, 0)) }, "C’est ce mot")), suit: () => 0 };
}
export function faceEtoiles(k: Main, mod: M<"etoiles">, agis: Agis): Face {
  let trace: number[] = [], doigt: [number, number] | null = null, rate = -9, envoye = false, trop = -9;
  const nes = Array.from({ length: 16 }, () => -9), point = (i: number, w: number, h: number): [number, number] => {
    const s = min(w, h) * 0.98, c = s / 4;
    return [(w - s) / 2 + ((i % 4) + 0.5) * c, (h - s) / 2 + (floor(i / 4) + 0.5) * c];
  }, ciel = k.toile((g, w, h, t) => {
    const T = now(), l = g.createLinearGradient(0, 0, 0, h), rouge = clamp(1 - (T - rate) * 1.6);
    l.addColorStop(0, "#141b4a"), l.addColorStop(1, "#2d1650"), (g.fillStyle = l), g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) (g.globalAlpha = 0.25 + 0.25 * sin(t * 2 + i * 1.7)), (g.fillStyle = "#fff"), g.fillRect(((i * 137) % 100) / 100 * w, ((i * 61) % 97) / 97 * h, 1.6, 1.6);
    g.globalAlpha = 1;
    const q = trace.map((i) => point(i, w, h)), c = min(w, h) / 4;
    if (doigt && !envoye && q.length) q.push(doigt);
    if (q.length > 1) for (const [lw, col] of [[c * 0.24, rouge ? `rgba(255,59,78,${0.4 * rouge})` : "rgba(255,210,63,.22)"], [c * 0.075, rouge ? "#ff3b4e" : "#ffe9a0"]] as const) (g.strokeStyle = col), (g.lineWidth = lw), (g.lineCap = g.lineJoin = "round"), g.beginPath(), q.forEach(([x, y]) => g.lineTo(x, y)), g.stroke();
    for (let i = 0; i < 16; i++) {
      const [x, y] = point(i, w, h), on = trace.includes(i), u = back((T - nes[i]) * 4), r = c * (on ? 0.12 + 0.07 * u : 0.085 + 0.012 * sin(t * 3 + i * 2));
      if (on) (g.fillStyle = "rgba(255,220,110,.25)"), disc(g, x, y, r * 2.1), g.fill();
      (g.fillStyle = on ? (rouge ? "#ff8a92" : "#fff3b0") : "#b9b4e8"), g.beginPath();
      for (let p = 0; p < 10; p++) g.lineTo(x + cos(-PI / 2 + (p * PI) / 5 + (on ? 0.3 * sin(t * 2) : 0)) * (p % 2 ? r * 0.45 : r) * 1.5, y + sin(-PI / 2 + (p * PI) / 5 + (on ? 0.3 * sin(t * 2) : 0)) * (p % 2 ? r * 0.45 : r) * 1.5);
      g.fill();
    }
  }, true), reste = k.el("small", {}, `${ETOILES} étoiles, d’un seul trait`), compte = () => (reste.textContent = trace.length ? (trace.length < ETOILES ? `encore ${ETOILES - trace.length}` : "lâchez") : now() - trop < 1.5 ? `il en faut ${ETOILES}` : `${ETOILES} étoiles, d’un seul trait`), prend = (e: PointerEvent) => {
    const [x, y] = ou(e, ciel), w = ciel.clientWidth, h = ciel.clientHeight, c = min(w, h) / 4;
    doigt = [x, y];
    for (let i = 0; i < 16; i++) {
      const [a, b] = point(i, w, h);
      if (hypot(a - x, b - y) > c * 0.37) continue;
      const n = trace.length, last = trace[n - 1];
      // Going back rubs it out.
      if (n > 1 && trace[n - 2] === i) trace.pop(), k.bip(400, 0.05), compte();
      else if (!trace.includes(i) && n < ETOILES && (!n || (abs((last % 4) - (i % 4)) < 2 && abs(floor(last / 4) - floor(i / 4)) < 2))) trace.push(i), (nes[i] = now()), k.bip(520 + n * 90, 0.1, "sine"), k.vibre(12), compte();
    }
  }, lache = () => {
    if (!doigt || envoye) return;
    doigt = null;
    if (trace.length === ETOILES) (envoye = true), agis("trace", plie(trace));
    else (trop = trace.length > 1 ? now() : -9), (trace = []), compte();
  };
  ciel.addEventListener("pointerdown", (e) => {
    if (envoye) return;
    ciel.setPointerCapture(e.pointerId), (trace = []), prend(e);
  });
  ciel.addEventListener("pointermove", (e) => {
    if (!doigt || envoye) return;
    // A quick finger skips stars: what is between two moves counts too.
    for (const x of e.getCoalescedEvents?.() ?? []) prend(x);
    prend(e);
  });
  for (const x of ["pointerup", "pointercancel"]) ciel.addEventListener(x, lache);
  return { node: k.el("div", { class: "m-etoiles" }, k.el("div", { class: "enseigne" }, k.el("b", {}, mod.nom), reste), ciel), suit: (_, faute) => {
    if (!faute || !envoye) return;
    rate = now();
    const id = setTimeout(() => ((trace = []), (envoye = false), compte()), 700);
    k.fin(() => clearTimeout(id));
  } };
}
export function faceCoffre(k: Main, mod: M<"coffre">, agis: Agis): Face {
  const N = 12, leds = voyants(k, 3);
  // `a`: how far it is turned; the number under the mark is the one that counts.
  let a = 0, vu = 0, prev: number | null = null, presse = -9, etape = mod.etape, tourne = 0;
  const lu = () => ((round((-a / TAU) * N) % N) + N) % N, bouton = k.toile((g, w, h) => {
    const r = min(w, h) * 0.47, x = w / 2, y = h / 2 + 5, pas = TAU / N, b = clamp(1 - (now() - presse) * 5);
    // It falls into its notch when one lets go.
    if (prev === null) a = lerp(a, round(a / pas) * pas, 0.3);
    if (lu() !== vu) (vu = lu()), k.bip(1900, 0.02, "square", 900), k.vibre(8);
    (g.fillStyle = "rgba(0,0,0,.35)"), disc(g, x, y + 7, r), g.fill();
    const l = g.createLinearGradient(x - r, y - r, x + r, y + r);
    ["#e8edf4", "#7f8a9c", "#cfd7e2", "#5c6678"].forEach((c, i) => l.addColorStop(i / 3, c)), (g.fillStyle = l), disc(g, x, y, r), g.fill(), (g.fillStyle = "#1a141f"), disc(g, x, y, r * 0.93), g.fill();
    g.save(), g.translate(x, y), g.rotate(a);
    for (let i = 0; i < N * 5; i++) {
      const v = (i / (N * 5)) * TAU, gros = i % 5 === 0;
      (g.strokeStyle = gros ? "#fff6e2" : "rgba(255,246,226,.4)"), (g.lineWidth = gros ? 3.4 : 1.6), g.beginPath(), g.moveTo(sin(v) * r * 0.91, -cos(v) * r * 0.91), g.lineTo(sin(v) * r * (gros ? 0.82 : 0.86), -cos(v) * r * (gros ? 0.82 : 0.86)), g.stroke();
    }
    for (let i = 0; i < N; i++) g.save(), g.rotate((i / N) * TAU), write(g, String(i), 0, -r * 0.69, { size: r * (i === vu ? 0.24 : 0.18), color: i === vu ? "#ffcf33" : "#fff6e2" }), g.restore();
    // The knob, with a grip all around.
    for (let i = 0; i < 22; i++) (g.fillStyle = i % 2 ? "#8894a8" : "#c6cfdb"), g.beginPath(), g.arc(0, 0, r * 0.52, (i / 22) * TAU, ((i + 1) / 22) * TAU), g.lineTo(0, 0), g.fill();
    g.restore();
    const c = g.createRadialGradient(x - r * 0.12, y - r * 0.14, 2, x, y, r * 0.42);
    c.addColorStop(0, "#ffffff"), c.addColorStop(0.5, "#c3cbd8"), c.addColorStop(1, "#6b7588"), (g.fillStyle = c), disc(g, x, y, r * (0.42 - 0.02 * b)), g.fill(), write(g, "OK", x, y + 1, { size: r * 0.24, color: "#2a2030" });
    (g.fillStyle = "#ff3b4e"), g.beginPath(), g.moveTo(x, y - r * 0.9), g.lineTo(x - r * 0.08, y - r * 1.05), g.lineTo(x + r * 0.08, y - r * 1.05), g.fill();
  }, true), angle = (e: PointerEvent) => {
    const [x, y] = ou(e, bouton);
    return atan2(y - bouton.clientHeight / 2 - 5, x - bouton.clientWidth / 2);
  };
  bouton.dataset.lu = "0";
  bouton.addEventListener("pointerdown", (e) => (bouton.setPointerCapture(e.pointerId), (prev = angle(e)), (tourne = 0)));
  bouton.addEventListener("pointermove", (e) => {
    if (prev === null) return;
    const v = angle(e), d = ((v - prev + PI * 3) % TAU) - PI;
    (a += d), (tourne += abs(d)), (prev = v), (bouton.dataset.lu = String(lu()));
  });
  bouton.addEventListener("pointerup", (e) => {
    if (prev === null) return;
    prev = null;
    const [x, y] = ou(e, bouton);
    // In the middle, without turning: that is a yes.
    if (tourne < 0.12 && hypot(x - bouton.clientWidth / 2, y - bouton.clientHeight / 2 - 5) < min(bouton.clientWidth, bouton.clientHeight) * 0.24) (presse = now()), k.bip(220, 0.08, "square", 120), k.vibre(25), agis("coffre", lu());
  });
  bouton.addEventListener("pointercancel", () => (prev = null));
  leds.met(etape);
  return { node: k.el("div", { class: "m-coffre" }, k.el("div", { class: "tete-m" }, k.el("small", {}, "Tournez, puis OK. Trois fois."), leds.node), bouton), suit: (m) => {
    if (m.k !== "coffre") return;
    if (m.etape > etape) k.bip(90, 0.16, "sawtooth", 60);
    (etape = m.etape), leds.met(etape);
  } };
}
export function faceSuspect(k: Main, mod: M<"suspect">, agis: Agis): Face {
  return { node: k.el("div", { class: "m-suspect" }, k.el("div", { class: "photo-s" }, k.toile((g, w, h) => {
    const r = min(w / 3.1, h / 4.1);
    (g.fillStyle = "#cfd8d3"), g.fillRect(0, 0, w, h), (g.fillStyle = "rgba(43,31,26,.22)");
    for (let i = 1; i < 8; i++) g.fillRect(0, (i * h) / 8, w, i % 2 ? 1 : 2);
    trogne(g, mod.traits, w / 2, h * 0.56, r);
  })), k.el("div", { class: "noms-s" }, ...mod.noms.map((n, i) => k.el("button", { onclick: () => (k.bip(500, 0.06), k.vibre(15), agis("suspect", i)) }, n)))), suit: () => 0 };
}
export function faceFioles(k: Main, mod: M<"fioles">, agis: Agis): Face {
  let m = mod, verse: Bouton | null = null, niveau = mod.verse.length ? mod.verse[mod.verse.length - 1][1] : 0, couleur: Bouton = "rouge", attend = false, vide = false;
  const base = () => (m.verse.length ? m.verse[m.verse.length - 1][1] : 0), bulles = Array.from({ length: 14 }, (_, i) => i / 14), lu = k.el("output", {}, "0");
  let avant = now();
  const verre = k.toile((g, w, h, t) => {
    const T = now(), dt = min(0.05, T - avant), H = h * 0.8, W = min(w * 0.56, H * 0.82), x0 = (w - W) / 2 - w * 0.03, y1 = h * 0.94, y = (n: number) => y1 - (n / PLEIN) * H * 0.93;
    avant = T;
    if (verse) niveau = min(PLEIN, niveau + dt * 2.3);
    else if (vide) (niveau = max(base(), niveau - dt * 9)), niveau === base() && (vide = false);
    const dit = String(round(niveau));
    if (lu.textContent !== dit) (lu.textContent = dit), verse && (k.bip(240 + niveau * 60, 0.05, "sine"), k.vibre(8));
    const corps = () => (g.beginPath(), g.moveTo(x0, y1 - H), g.lineTo(x0, y1 - 14), g.quadraticCurveTo(x0, y1, x0 + 14, y1), g.lineTo(x0 + W - 14, y1), g.quadraticCurveTo(x0 + W, y1, x0 + W, y1 - 14), g.lineTo(x0 + W, y1 - H));
    corps(), (g.fillStyle = "rgba(255,255,255,.13)"), g.fill(), g.save(), corps(), g.clip();
    // Layer upon layer: oil and water, and whatever that is.
    let bas = 0;
    const couches: [Bouton, number][] = [...m.verse, ...(niveau > base() + 0.01 ? [[couleur, niveau] as [Bouton, number]] : [])];
    couches.forEach(([c, n], i) => {
      const last = i === couches.length - 1, vague = (verse ? 3.4 : 1.6) * (last ? 1 : 0.5);
      (g.fillStyle = TEINTES[c]), g.beginPath(), g.moveTo(x0, y(bas) + (i ? 3 : 20));
      for (let q = 0; q <= 14; q++) g.lineTo(x0 + (q / 14) * W, y(n) + vague * sin(q * 0.9 + t * 4 + i));
      g.lineTo(x0 + W, y(bas) + (i ? 3 : 20)), g.fill(), (bas = n);
    });
    (g.fillStyle = "rgba(255,255,255,.4)");
    for (const b of bulles) {
      const u = (t * (0.18 + b * 0.2) + b * 3) % 1, yy = lerp(y1, y(niveau), u);
      if (niveau > 0.4) disc(g, x0 + W * (0.12 + ((b * 7.7) % 0.76)) + 3 * sin(t * 4 + b * 20), yy, 1.6 + 2.6 * b), g.fill();
    }
    g.restore();
    if (verse) {
      const x = x0 + W * (0.2 + 0.2 * m0(verse));
      (g.fillStyle = TEINTES[verse]), g.fillRect(x - 5 + sin(t * 30), 0, 10, y(niveau));
      for (let i = 0; i < 5; i++) disc(g, x + 18 * sin(t * 20 + i * 2), y(niveau) - abs(sin(t * 14 + i)) * 13, 3), g.fill();
    }
    (g.strokeStyle = "rgba(255,255,255,.85)"), (g.lineWidth = 4), (g.lineCap = "round"), corps(), g.stroke();
    for (let n = 1; n <= PLEIN; n++) {
      const gros = n % 5 === 0, yy = y(n);
      (g.strokeStyle = "#fff"), (g.lineWidth = gros ? 3 : 2), g.beginPath(), g.moveTo(x0 + W, yy), g.lineTo(x0 + W + (gros ? 15 : 10), yy), g.stroke(), (gros || h > 190 || round(niveau) === n) && write(g, String(n), x0 + W + 28, yy, { size: gros ? 19 : 15, color: round(niveau) === n ? "#ffcf33" : "#fff", family: "'Archivo Variable', sans-serif", weight: 800 });
    }
    (g.fillStyle = "rgba(255,255,255,.3)"), box(g, x0 + 9, y1 - H + 12, 7, H * 0.6, 4), g.fill();
  }, true);
  const m0 = (c: Bouton) => mod.robinets.indexOf(c), lache = () => {
    if (!verse) return;
    verse = null;
    const n = round(niveau);
    // Not one mark more: nothing was poured.
    if (n <= base()) return void (vide = true);
    (niveau = n), (attend = true), agis("verse", BOUTONS.indexOf(couleur) * (PLEIN + 1) + n);
  }, robinets = mod.robinets.map((c) => {
    const b = k.el("button", { "aria-label": `Robinet ${c}`, "data-robinet": c }, k.el("i"));
    b.style.setProperty("--ink", TEINTES[c]);
    b.addEventListener("pointerdown", (e) => {
      if (verse || attend || vide) return;
      b.setPointerCapture(e.pointerId), (verse = couleur = c), b.classList.add("bas"), k.vibre(15);
    });
    for (const x of ["pointerup", "pointercancel"]) b.addEventListener(x, () => (b.classList.remove("bas"), lache()));
    return b;
  });
  k.fin(lache);
  return { node: k.el("div", { class: "m-fioles" }, k.el("div", { class: "enseigne" }, k.el("b", {}, mod.nom), lu), verre, k.el("div", { class: "robinets" }, ...robinets)), suit: (z, faute) => {
    if (z.k !== "fioles") return;
    if (z.verse.length !== m.verse.length) attend = false;
    else if (faute && attend) (attend = false), (vide = true), k.pet(0.4);
    m = z;
  } };
}
