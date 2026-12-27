// What a telephone becomes behind the bar: a jug, a tray, a rubber band, a forehead, an ear, a paddle, a clock.
import type { Capteurs } from "./capteurs";
import { JUS } from "./jus";
import { surZone } from "./manettes";
import type { Main } from "./mallette";
import { Ouie } from "./ouie";
import { abs, box, clamp, cos, disc, hypot, lerp, max, min, PI, sin, TAU, write } from "./pinceau";
import { tete } from "./tetes";
import type { Mode } from "./textes";
import type { Vue } from "./vues";

type Enfants = (Node | string | null | false | undefined)[];
type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
const INK = "#2b1230", now = () => performance.now() / 1000, mil = (x: number) => Math.round(x * 1000) / 1000;
const ton = () => (document.body.dataset.ton ?? "verre") as Mode;
const titre = (k: Main, mot: string) => k.el("h2", { style: "text-align:center" }, mot), note = (k: Main, mot: string) => k.el("p", { style: "text-align:center" }, mot);
const attend = (k: Main, mot: string, dit = ""): Enfants => [k.el("div", { class: "milieu" }, k.toile((g, w, _, t) => k.moi() && tete(g, k.moi()!, w / 2, w / 2, w / 2, { t, joie: 0.4 }), true, "embleme"), k.el("h2", {}, mot), dit && k.el("p", {}, dit))];

/** Full of something that stays level, whatever one does; it runs out by the top. */
export function goutte(k: Main, v: Dit<"goutte">, sens: Capteurs): Enfants {
  if (!v.tour) return attend(k, "Ne respirez plus…");
  let appui = false, f = 0, sent = -1, der = 0, a = 0, bip = 0;
  const [jus, fonce, mousse] = JUS[ton()];
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const [x, y] = sens.ok ? sens.ciel() : [0, 1], bord = hypot(x, y) < 0.12 ? [0, 1] : [x, y], but = appui ? 0.62 : sens.ok ? clamp((0.1 - y) / 0.75) : 0;
    f = lerp(f, but, 0.18);
    // Down, on this screen.
    const vers = Math.atan2(-bord[0], bord[1]);
    a += Math.atan2(sin(vers - a), cos(vers - a)) * 0.16;
    if (t - der > 0.05 && abs(f - sent) > 0.004) (der = t), (sent = f), k.dis({ r: "flot", v: mil(f < 0.03 ? 0 : f) });
    if (f > 0.05 && t - bip > 0.34 - 0.2 * f) (bip = t), k.bip(520 + 240 * f, 0.05, "sine", 300), k.vibre(8);
    const R = hypot(w, h);
    g.save(), g.translate(w / 2, h / 2), g.rotate(a);
    const n = lerp(-h * 0.12, -h * 0.02, f), c = g.createLinearGradient(0, n, 0, R * 0.6);
    c.addColorStop(0, jus), c.addColorStop(1, fonce);
    g.fillStyle = c, g.beginPath(), g.moveTo(-R, R);
    for (let q = -R; q <= R; q += 14) g.lineTo(q, n + (6 + 9 * f) * sin(q * 0.022 + t * 4) + 4 * sin(q * 0.05 - t * 6));
    g.lineTo(R, R), g.fill();
    g.strokeStyle = mousse, (g.lineWidth = 7), g.beginPath();
    for (let q = -R; q <= R; q += 14) g.lineTo(q, n + (6 + 9 * f) * sin(q * 0.022 + t * 4) + 4 * sin(q * 0.05 - t * 6));
    g.stroke();
    g.fillStyle = "rgba(255,255,255,.4)";
    for (let i = 0; i < 12; i++) {
      const q = (t * 0.16 + i * 0.13) % 1;
      disc(g, w * 0.4 * sin(i * 2.7), lerp(R * 0.5, n + 14, q), 3 + (i % 4)), g.fill();
    }
    g.restore();
    // The neck of the bottle: this is where it comes out.
    g.fillStyle = "#12060f", g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.36, 0), g.quadraticCurveTo(w * 0.34, 40, 0, 74), g.fill(), g.beginPath(), g.moveTo(w, 0), g.lineTo(w * 0.64, 0), g.quadraticCurveTo(w * 0.66, 40, w, 74), g.fill();
    if (f > 0.04) for (let i = 0; i < 4; i++) g.globalAlpha = 0.8, (g.fillStyle = "#fff"), disc(g, w / 2 + 12 * sin(i * 2), 40 - ((t * 90 + i * 14) % 56), 3 + 3 * f), g.fill(), (g.globalAlpha = 1);
    else write(g, sens.ok ? "Penchez" : "Appuyez", w / 2, h * 0.2, { size: 42, color: "#fff6e2", shade: "rgba(0,0,0,.5)" }), write(g, "Au moins une goutte", w / 2, h * 0.2 + 46, { size: 24, w: w - 30, color: "#ffe9a8", shade: "rgba(0,0,0,.5)" });
  }, true));
  surZone(k, z, { bas: () => (appui = true), haut: () => (appui = false) });
  k.vibre([40, 60, 40]);
  k.fin(() => sent > 0 && k.dis({ r: "flot", v: 0 }));
  return [titre(k, "À vous de verser"), z];
}
/** A tray seen from above, and a glass that would rather be elsewhere. */
export function garcon(k: Main, v: Dit<"garcon">, sens: Capteurs): Enfants {
  // The longer the evening, the wetter the tray.
  let ouvert = now(), x = 0, y = 0, vx = 0, vy = 0, reste = 1, t0 = now(), der = 0, coup = v.coup, service = v.service, doigt: [number, number] | null = null, choc = -9, e = 0;
  const [jus, fonce] = JUS[ton()], gouttes: [number, number, number][] = [], dit = titre(k, service ? "Ne renversez rien !" : "À plat, sur la main");
  const perd = (n: number, fort = 1) => {
    choc = now(), k.vibre(35), k.bip(300, 0.12, "sine", 120);
    if (!service || reste <= 0) return;
    reste = max(0, reste - n);
    for (let i = 0; i < 3; i++) gouttes.push([x + (Math.random() - 0.5) * 0.5, y + (Math.random() - 0.5) * 0.5, 0.03 + Math.random() * 0.05 * fort]);
    if (reste < 0.04) reste = 0, k.bip(1400, 0.3, "triangle", 300);
  };
  const z = k.el("div", { class: "pave plat" }, k.toile((g, w, h, t) => {
    const n = now(), d = min(0.05, n - t0), R = min(w, h) * 0.46, cx = w / 2, cy = h / 2;
    t0 = n;
    let [ax, ay] = [0, 0];
    if (sens.ok) {
      // A glass does not slide at the first breath: it holds on, then it goes.
      const [a, b] = sens.ciel(), q = hypot(a, b), f = (max(0, q - 0.06) / (q || 1)) * (7 + min(6, 0.12 * (n - ouvert)));
      (ax = -a * f), (ay = b * f);
    } else {
      // No gravity here: a drunken floor, and a finger to put things right.
      (ax = 1.5 * sin(t * 0.9) + 1.1 * sin(t * 2.3 + 1)), (ay = 1.4 * cos(t * 1.1) + 1.2 * sin(t * 1.9));
      if (doigt) (ax += (doigt[0] - x) * 5), (ay += (doigt[1] - y) * 5);
    }
    vx += ax * d, (vy += ay * d), (vx *= Math.exp(-d * 2)), (vy *= Math.exp(-d * 2));
    x += vx * d, (y += vy * d);
    const r = hypot(x, y);
    if (r > 0.8) {
      const [nx, ny] = [x / r, y / r], s = vx * nx + vy * ny;
      if (s > 0.12) perd(0.03 + 0.11 * min(1.4, s), s);
      x = nx * 0.8, (y = ny * 0.8);
      if (s > 0) (vx -= nx * s * 1.45), (vy -= ny * s * 1.45);
    }
    if (n - der > 0.08) {
      der = n;
      e = sens.ok ? sens.lis() : -1;
      // A jolt is a jolt, even in the middle.
      if (e > 11) perd(0.05);
      k.dis({ r: "garcon", x: mil(x), y: mil(y), v: mil(reste), e: mil(e) });
    }
    g.fillStyle = "rgba(0,0,0,.35)", disc(g, cx + 6, cy + 12, R), g.fill();
    const c = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
    c.addColorStop(0, "#f4f7fc"), c.addColorStop(1, "#9aa6bb");
    g.fillStyle = c, disc(g, cx, cy, R), g.fill();
    g.strokeStyle = n - choc < 0.25 ? "#ff3f63" : "#77839a", (g.lineWidth = R * 0.05), disc(g, cx, cy, R * 0.965), g.stroke();
    g.strokeStyle = "rgba(90,105,130,.35)", (g.lineWidth = 3), disc(g, cx, cy, R * 0.3), g.stroke(), disc(g, cx, cy, R * 0.62), g.stroke();
    g.fillStyle = jus, (g.globalAlpha = 0.75);
    for (const [a, b, q] of gouttes) disc(g, cx + a * R, cy + b * R, q * R * 1.6, q * R * 1.3), g.fill();
    g.globalAlpha = 1;
    if (gouttes.length > 40) gouttes.splice(0, 3);
    const gx = cx + x * R, gy = cy + y * R, q = R * 0.2;
    g.fillStyle = "rgba(0,0,0,.25)", disc(g, gx + 5, gy + 9, q * 1.05), g.fill();
    g.fillStyle = "rgba(255,255,255,.55)", disc(g, gx, gy, q * 1.08), g.fill();
    if (reste > 0) g.fillStyle = fonce, disc(g, gx, gy, q * 0.92), g.fill(), (g.fillStyle = jus), disc(g, gx - vx * 5, gy - vy * 5, q * lerp(0.4, 0.86, reste)), g.fill();
    else write(g, "Vide", gx, gy, { size: q * 0.7, color: INK });
    g.strokeStyle = "#fff", (g.lineWidth = 4), disc(g, gx, gy, q * 1.02), g.stroke();
    // How much is left, all around.
    g.strokeStyle = "#2ec4a6", (g.lineWidth = R * 0.05), (g.lineCap = "round"), g.beginPath(), g.arc(cx, cy, R * 0.965, -PI / 2, -PI / 2 + TAU * max(0.001, reste)), g.stroke();
  }, true));
  const la = (ev: PointerEvent) => {
    const b = z.getBoundingClientRect(), R = min(b.width, b.height) * 0.46;
    doigt = [(ev.clientX - b.left - b.width / 2) / R, (ev.clientY - b.top - b.height / 2) / R];
  };
  surZone(k, z, { bas: la, bouge: (ev) => doigt && la(ev), haut: () => (doigt = null) });
  k.suivre((q) => {
    if (q.t !== "garcon") return;
    if (q.coup > coup) (vx += (Math.random() - 0.5) * 3), (vy += (Math.random() - 0.5) * 3), perd(0.1);
    if (q.service && !service) dit.replaceChildren("Ne renversez rien !"), k.vibre(60), (ouvert = now());
    [coup, service] = [q.coup, q.service];
  });
  return [dit, z, sens.ok ? note(k, "Obéissez à Marcel.") : note(k, "Retenez le verre du doigt, et obéissez.")];
}
/** Pull back, let go. The other one may make faces. */
export function fronde(k: Main, v: Dit<"fronde">): Enfants {
  if (!v.tour) return attend(k, v.dit, "Grimaces, chatouilles : tout est bon.");
  let p0: [number, number] | null = null, x = 0, y = 0, parti = -9, der = 0, cran = 0;
  const [jus] = JUS[ton()], z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const u = now() - parti, L = min(w * 0.42, h * 0.5), cx = w / 2, cy = h * 0.4, bx = cx + x * L * 0.8, by = cy + y * L;
    for (let i = 0; i < 3; i++) g.globalAlpha = 0.16 - i * 0.04, (g.fillStyle = jus), disc(g, cx, cy, L * (0.4 + i * 0.22)), g.fill();
    g.globalAlpha = 1;
    // Two posts, one band, and how hard it is pulled.
    g.strokeStyle = "#8a4b22", (g.lineWidth = 22), (g.lineCap = "round");
    for (const s of [-1, 1]) g.beginPath(), g.moveTo(cx + s * L * 0.62, cy + L * 0.12), g.lineTo(cx + s * L * 0.55, cy - L * 0.34), g.stroke();
    g.strokeStyle = "#ffcf8a", (g.lineWidth = 12 - 6 * y), g.beginPath(), g.moveTo(cx - L * 0.55, cy - L * 0.3), g.lineTo(u < 1 ? cx : bx, u < 1 ? cy - L * 0.3 + 14 * sin(u * 60) * Math.exp(-u * 6) : by + 10), g.lineTo(cx + L * 0.55, cy - L * 0.3), g.stroke();
    const vy = u < 1 ? by - u * h * 2.4 : by;
    if (u > 1 && parti > 0) return;
    g.fillStyle = "rgba(0,0,0,.3)", disc(g, bx + 5, vy + 9, L * 0.16), g.fill();
    g.fillStyle = "#e9e0f5", disc(g, bx, vy, L * 0.16), g.fill();
    g.fillStyle = "#fff", disc(g, bx - 4, vy - 5, L * 0.12), g.fill();
    if (!p0 && u > 1) for (let i = 0; i < 3; i++) {
      g.globalAlpha = 0.25 + 0.6 * max(0, sin(t * 5 - i * 0.9)), (g.strokeStyle = "#fff"), (g.lineWidth = 7), (g.lineJoin = "round"), g.beginPath(), g.moveTo(cx - 20, cy + L * 0.36 + i * 20), g.lineTo(cx, cy + L * 0.36 + 16 + i * 20), g.lineTo(cx + 20, cy + L * 0.36 + i * 20), g.stroke();
    }
    g.globalAlpha = 1;
    if (p0) write(g, `${Math.round(y * 100)} %`, cx, h - 34, { size: 32, color: "#ffe9a8" });
  }, true));
  const dis = (f: boolean) => k.dis({ r: "fronde", x: mil(x), y: mil(y), f });
  surZone(k, z, {
    bas: (e) => parti < 0 && (p0 = [e.clientX, e.clientY]),
    bouge: (e) => {
      if (!p0) return;
      const L = min(z.clientWidth, z.clientHeight) * 0.46;
      x = clamp((e.clientX - p0[0]) / L, -1, 1), (y = clamp((e.clientY - p0[1]) / L));
      if (abs(y - cran) > 0.1) (cran = y), k.vibre(6), k.bip(140 + 260 * y, 0.03, "square");
      if (now() - der > 0.04) (der = now()), dis(false);
    },
    haut: () => {
      if (!p0) return;
      p0 = null;
      // Hardly pulled: it does not count.
      if (y <= 0.1) return (x = y = 0), dis(false);
      parti = now(), k.vibre(50), k.bip(200, 0.25, "triangle", 900), dis(true);
    },
  });
  return [titre(k, v.dit), z];
}
/** Sideways on a forehead: huge letters for the one opposite, and a nod to answer. */
export function front(k: Main, v: Dit<"front">, sens: Capteurs): Enfants {
  const dit = (a: "pret" | "oui" | "non") => {
    k.dis({ r: "front", a });
    if (a === "oui") k.vibre(60), k.bip(660, 0.1), setTimeout(() => k.bip(990, 0.16), 90);
    else if (a === "non") k.vibre([20, 40, 20]), k.bip(300, 0.16, "square", 180);
  };
  if (v.role === "souffle") {
    if (!v.pret) return attend(k, "Vous faites deviner", "Le mot sera sur son front.");
    const mot = k.el("h1", { style: "text-align:center" }, v.dit);
    k.suivre((x) => x.t === "front" && mot.replaceChildren(x.dit));
    return [k.el("div", { class: "milieu" }, k.el("p", {}, "Faites deviner"), mot), k.el("button", { class: "gros vert", onclick: () => dit("oui") }, "Trouvé !"), k.el("button", { class: "petit", onclick: () => dit("non") }, "Passer")];
  }
  let ici = v, arme = false, bon = 0, flash = -9, quoi = false, pose = v.pret;
  const c = k.toile((g, w, h) => {
    const [x, y, z] = sens.haut, droit = w > h, u = now() - flash, plein = u < 0.5;
    g.fillStyle = plein ? (quoi ? "#2ec4a6" : "#8a7a90") : "#ff5d8f", g.fillRect(0, 0, w, h);
    // The page may not have turned with the telephone: the letters do.
    g.save(), g.translate(w / 2, h / 2);
    if (!droit) g.rotate(x > 0 ? PI / 2 : -PI / 2);
    const L = max(w, h) - 48, H = min(w, h);
    if (!ici.pret) write(g, pose ? "Prêt !" : "Sur votre front", 0, -H * 0.08, { size: 64, w: L, rows: 2, color: "#fff6e2" }), !pose && write(g, sens.ok ? "À l’horizontale, écran vers l’autre" : "Puis touchez l’écran", 0, H * 0.24, { size: 28, w: L, color: INK });
    else {
      write(g, plein ? (quoi ? "Trouvé !" : "On passe") : ici.mot, 0, -4, { size: min(118, L / 4.6), w: L, rows: 3, color: "#fff6e2" });
      write(g, String(Math.ceil(k.reste())), L / 2 - 20, -H / 2 + 44, { size: 42, color: INK });
      if (!sens.ok) write(g, "Trouvé ◂ ▸ Passer", 0, H / 2 - 34, { size: 26, color: INK });
    }
    g.restore();
    if (!sens.ok) return;
    if (!ici.pret) {
      // Upright, on its side, for long enough.
      const la = abs(z) < 0.45 && abs(x) > 0.65 && abs(y) < 0.6;
      bon = la ? bon + 1 : 0;
      if (bon > 24 && !pose) (pose = true), dit("pret");
      return;
    }
    // Screen to the floor: found. Screen to the sky: next one.
    if (abs(z) < 0.4) arme = true;
    if (arme && abs(z) > 0.72) (arme = false), (quoi = z < 0), (flash = now()), dit(quoi ? "oui" : "non");
  }, true, "front");
  surZone(k, c, { bas: (e) => {
    if (!ici.pret) return void (!pose && ((pose = true), dit("pret")));
    if (sens.ok || now() - flash < 0.6) return;
    const b = c.getBoundingClientRect();
    quoi = b.width > b.height ? e.clientX - b.left < b.width / 2 : e.clientY - b.top > b.height / 2, (flash = now()), dit(quoi ? "oui" : "non");
  } });
  k.suivre((x) => x.t === "front" && ((ici = x), x.pret && !v.pret && k.vibre(80)));
  return [c];
}
/** It listens, and it does not like what it hears. */
export function levres(k: Main, v: Dit<"levres">): Enfants {
  const ouie = new Ouie(), aide = k.el("small", { class: "secret" }, "Dites oui au micro.");
  let niveau = 0, fort = 0, id = 0, der = -9;
  const c = k.toile((g, w, h, t) => {
    const q = clamp(niveau * 1.6), col = q > 0.75 ? "#ff3f63" : q > 0.4 ? "#ffc94d" : "#2ec4a6", n = 24, p = w / n;
    for (let i = 0; i < n; i++) {
      const a = (0.08 + q * (0.5 + 0.5 * sin(i * 1.9 + t * 13))) * h * 0.46;
      g.fillStyle = col, box(g, i * p + p * 0.2, h / 2 - a, p * 0.6, a * 2, p * 0.3), g.fill();
    }
  }, true, "onde");
  ouie.ouvre(k.son()).then(() => {
    aide.textContent = "Il écoute. Rien ne sort de ce téléphone.";
    id = window.setInterval(() => {
      niveau = lerp(niveau, ouie.lis(false).v, 0.5);
      fort = niveau > 0.46 ? fort + 1 : 0;
      if (fort > 3 && now() - der > 2) (der = now()), (fort = 0), k.vibre([60, 40, 60]), k.dis({ r: "bruit" });
    }, 60);
  }, () => {
    ouie.ferme();
    aide.textContent = "Pas de micro : parole d’honneur, pas un bruit.";
    c.remove();
  });
  k.fin(() => (clearInterval(id), ouie.ferme()));
  return [k.el("div", { class: "milieu" }, k.el("p", {}, "Articulez, sans un bruit"), k.el("h1", {}, v.mot)), c, aide];
}
/** One more. And one more. And one day, a proof. */
export function enchere(k: Main, v: Dit<"enchere">): Enfants {
  const theme = k.el("p", { style: "text-align:center" }, v.dit);
  if (v.phase === "attend") return attend(k, v.n ? `Vous : ${v.n}` : "L’autre commence", v.dit);
  if (v.phase === "monte") {
    let n = v.n + 1, dit = false;
    const chiffre = k.el("b", { class: "chiffre" }, String(n)), change = (d: number) => {
      n = clamp(n + d, v.n + 1, min(40, v.n + 10));
      chiffre.replaceChildren(String(n)), va.replaceChildren(`J’en cite ${n}`), k.vibre(8), k.bip(300 + n * 30, 0.05);
    };
    const va = k.el("button", { class: "gros vert", onclick: () => !dit && ((dit = true), k.vibre(25), k.dis({ r: "enchere", a: "plus", v: n })) }, `J’en cite ${n}`);
    k.vibre([40, 60, 40]);
    return [
      titre(k, v.n ? `L’autre en cite ${v.n}` : "À vous d’ouvrir"), theme,
      k.el("div", { class: "pas" }, k.el("button", { "aria-label": "Moins", onclick: () => change(-1) }, "−"), chiffre, k.el("button", { "aria-label": "Plus", onclick: () => change(1) }, "+")),
      va, v.n ? k.el("button", { class: "gros rose", onclick: () => !dit && ((dit = true), k.vibre(70), k.dis({ r: "enchere", a: "defi" })) }, "Prouve-le !") : null,
    ];
  }
  const compte = k.el("b", { class: "chiffre" }, `${v.vu} / ${v.n}`);
  k.suivre((x) => x.t === "enchere" && compte.replaceChildren(`${x.vu} / ${x.n}`));
  if (v.phase === "cite") return [titre(k, "Citez, à voix haute !"), theme, k.el("div", { class: "milieu" }, compte), note(k, "L’autre compte.")];
  return [titre(k, "Comptez !"), theme, k.el("button", { class: "gros grand vert", "aria-label": "Un de plus", onclick: () => (k.vibre(25), k.bip(700, 0.08), k.dis({ r: "enchere", a: "un" })) }, compte), k.el("button", { class: "petit", onclick: () => k.dis({ r: "enchere", a: "moins" }) }, "Non, pas celui-là")];
}
/** Nothing to see. Only to feel. */
export function instinct(k: Main, v: Dit<"instinct">): Enfants {
  let fait = v.pris;
  const b = k.el("button", { class: "gros grand rose", onclick: () => {
    if (fait) return;
    fait = true, k.vibre(60), k.bip(520, 0.12), k.dis({ r: "stop" });
    b.classList.add("enfonce"), b.replaceChildren("Chut…");
  } }, fait ? "Chut…" : "Maintenant !");
  k.suivre(() => 0);
  return [titre(k, v.dit), b];
}
