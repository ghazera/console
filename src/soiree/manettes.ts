// What the telephone becomes for the games of the fair, and for the colonel.
import type { Capteurs } from "./capteurs";
import type { Main } from "./mallette";
import { BASSE, borne, HAUTE, masque, NOMS_POIGNEES, poignee, PORTEE, POIGNEES } from "./masque";
import { chanvre, miam } from "./pictos";
import { abs, atan2, back, box, clamp, cos, disc, hypot, lerp, max, min, PI, random, shuffle, sin, TAU, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Vue } from "./vues";

type V<T extends Vue["t"]> = Extract<Vue, { t: T }>;
type Enfants = (Node | string | null | false | undefined)[];
const now = () => performance.now() / 1000;
/** Where a finger is, in the canvas it touches. */
const doigt = (c: HTMLElement, e: PointerEvent) => {
  const b = c.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top, b.width, b.height] as const;
};
export const surZone = (k: Main, z: HTMLElement, o: { bas?: (e: PointerEvent) => void; bouge?: (e: PointerEvent) => void; haut?: (e: PointerEvent) => void }) => {
  z.addEventListener("pointerdown", (e) => {
    try {
      z.setPointerCapture(e.pointerId);
    } catch {
      // A finger that is already gone.
    }
    o.bas?.(e);
  });
  z.addEventListener("pointermove", (e) => o.bouge?.(e));
  for (const n of ["pointerup", "pointercancel"] as const) z.addEventListener(n, (e) => o.haut?.(e));
  void k;
};

// --- Cards --------------------------------------------------------------------------------------------
export function cartes(k: Main, v: V<"cartes">): Enfants {
  const dos = v.ote.map((ote, i) => k.el("button", { disabled: ote, class: ote ? "ok" : "", "aria-label": `Carte ${i + 1}`, onclick: () => (k.vibre(15), k.dis({ r: "choix", i })) }, String(i + 1)));
  const suit = (x: Vue) => {
    if (x.t !== "cartes") return;
    dos.forEach((b, i) => (b.classList.toggle("vu", x.pris === i), b.classList.toggle("autre", x.autre === i)));
  };
  suit(v);
  k.suivre(suit);
  const g = k.el("div", { class: "grille tapis" }, ...dos);
  g.style.gridTemplateColumns = `repeat(${v.n / 2}, 1fr)`;
  return [k.el("h2", { style: "text-align:center" }, v.dit), g, k.el("p", { style: "text-align:center" }, "Il y en a deux : une chacun. Parlez-vous !")];
}
// --- Hops -----------------------------------------------------------------------------------------------
export function saute(k: Main): Enfants {
  let de: [number, number] | null = null, fait = false, a = 0, at = -9;
  const va = (x: number, y: number) => {
    a = atan2(y, x);
    at = now();
    fait = true;
    k.vibre(18);
    k.bip(420, 0.09, "triangle", 760);
    k.dis({ r: "saute", a: Math.round(a * 100) / 100 });
  };
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const u = now() - at, R = min(w, h) * 0.3, x = w / 2, y = h / 2;
    g.strokeStyle = "rgba(255,255,255,.12)";
    g.lineWidth = 3;
    for (let i = 0; i < 3; i++) disc(g, x, y, R * (0.8 + ((t * 0.25 + i / 3) % 1) * 0.9)), g.stroke();
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU, d = R * (1.16 + 0.05 * sin(t * 4));
      g.save();
      g.translate(x + cos(q) * d, y + sin(q) * d);
      g.rotate(q);
      g.fillStyle = "rgba(255,255,255,.25)";
      g.beginPath(), g.moveTo(14, 0), g.lineTo(-8, -13), g.lineTo(-8, 13), g.fill();
      g.restore();
    }
    const e = u < 0.4 ? sin((u / 0.4) * PI) : 0;
    g.save();
    g.translate(x + cos(a) * e * R * 0.7, y + sin(a) * e * R * 0.7);
    if (u < 0.4) g.rotate(a), g.scale(1 + 0.25 * e, 1 - 0.16 * e), g.rotate(-a);
    tete(g, k.moi() ?? "loutre", 0, 0, R * 0.62, { t, joie: u < 0.4 ? 1 : 0.4 });
    g.restore();
  }, true));
  surZone(k, z, {
    bas: (e) => (de = [e.clientX, e.clientY]) && (fait = false),
    bouge: (e) => {
      if (!de || fait) return;
      const x = e.clientX - de[0], y = e.clientY - de[1];
      if (hypot(x, y) > 24) va(x, y);
    },
    haut: (e) => {
      if (de && !fait && e.type === "pointerup") {
        const [x, y, w, h] = doigt(z, e);
        if (hypot(x - w / 2, y - h / 2) > 26) va(x - w / 2, y - h / 2);
      }
      de = null;
    },
  });
  return [z, k.el("p", { style: "text-align:center" }, "Glissez pour sauter. Les yeux sur le mur !")];
}
// --- A face to pull ------------------------------------------------------------------------------------
export function lifting(k: Main, v: V<"lifting">): Enfants {
  const miens = v.part ? BASSE : HAUTE, p = [...v.p], tenus = new Map<number, { i: number; dx: number; dy: number }>(), envoye = new Map<number, number>();
  let ech = 1, ox = 0, oy = 0;
  const z = k.toile((g, w, h, t) => {
    ech = min(w / 278, h / 330);
    ox = w / 2 - 22 * ech, oy = h / 2 - 4 * ech;
    g.save();
    g.translate(ox, oy);
    g.scale(ech, ech);
    masque(g, p, t, false);
    // The other half is somebody else's business.
    g.restore();
    g.fillStyle = "rgba(20,8,28,.42)";
    const m = oy - 8 * ech;
    if (v.part) g.fillRect(0, 0, w, m);
    else g.fillRect(0, m, w, h - m);
    g.save();
    g.translate(ox, oy);
    g.scale(ech, ech);
    for (const i of miens) poignee(g, p, i, t, [...tenus.values()].some((x) => x.i === i), 12);
    g.restore();
  }, true, "visage"), la = (e: PointerEvent) => {
    const [x, y] = doigt(z, e);
    return [(x - ox) / ech, (y - oy) / ech] as const;
  };
  k.suivre((x) => {
    if (x.t !== "lifting") return;
    // Mine are where my fingers are, whatever the wall remembers.
    (v.part ? HAUTE : BASSE).forEach((i) => ((p[i * 2] = x.p[i * 2]), (p[i * 2 + 1] = x.p[i * 2 + 1])));
  });
  const dis = (i: number, force = false) => {
    const t = now();
    if (!force && t - (envoye.get(i) ?? 0) < 0.06) return;
    envoye.set(i, t);
    k.dis({ r: "tire", h: i, x: Math.round(p[i * 2] * 1000) / 1000, y: Math.round(p[i * 2 + 1] * 1000) / 1000 });
  };
  surZone(k, z, {
    bas: (e) => {
      const [x, y] = la(e), pos = (i: number) => [POIGNEES[i][0] + p[i * 2] * PORTEE, POIGNEES[i][1] + p[i * 2 + 1] * PORTEE] as const;
      const i = miens.filter((q) => ![...tenus.values()].some((m) => m.i === q)).map((q) => [q, hypot(pos(q)[0] - x, pos(q)[1] - y)] as const).sort((a, b) => a[1] - b[1])[0];
      if (!i || i[1] > 62) return;
      tenus.set(e.pointerId, { i: i[0], dx: pos(i[0])[0] - x, dy: pos(i[0])[1] - y });
      k.vibre(12);
    },
    bouge: (e) => {
      const m = tenus.get(e.pointerId);
      if (!m) return;
      const [x, y] = la(e);
      [p[m.i * 2], p[m.i * 2 + 1]] = borne((x + m.dx - POIGNEES[m.i][0]) / PORTEE, (y + m.dy - POIGNEES[m.i][1]) / PORTEE);
      dis(m.i);
    },
    haut: (e) => {
      const m = tenus.get(e.pointerId);
      if (m) dis(m.i, true), tenus.delete(e.pointerId), k.bip(300 + random() * 200, 0.12, "triangle", 620);
    },
  });
  return [k.el("h2", { class: "serre", style: "text-align:center" }, `Tirez ${NOMS_POIGNEES[miens[0]]}, ${NOMS_POIGNEES[miens[1]]}…`), z, k.el("p", { style: "text-align:center" }, "Comme le modèle, sur le mur.")];
}
// --- A skewer ---------------------------------------------------------------------------------------------
export function broche(k: Main): Enfants {
  let tenu = -1, a0 = 0, a = 0, reste = 0, cran = 0, envoi = 0;
  const angle = (e: PointerEvent) => {
    const [x, y, w, h] = doigt(z, e);
    return atan2(y - h / 2, x - w / 2);
  }, dis = (p: boolean) => (k.dis({ r: "broche", d: Math.round(reste * 1000) / 1000, p }), (reste = 0), (envoi = now()));
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const R = min(w, h) * 0.36, x = w / 2, y = h / 2, on = tenu >= 0;
    if (on && now() - envoi > 0.05) dis(true);
    if (on) {
      const f = g.createRadialGradient(x, y + R, 10, x, y + R * 0.6, R * 1.9);
      f.addColorStop(0, "rgba(255,150,50,.65)"), f.addColorStop(1, "rgba(255,110,30,0)");
      g.fillStyle = f;
      g.fillRect(0, 0, w, h);
    }
    g.save();
    g.translate(x, y);
    g.strokeStyle = "rgba(0,0,0,.35)";
    g.lineWidth = R * 0.34;
    disc(g, 0, 5, R), g.stroke();
    g.strokeStyle = on ? "#ffb347" : "rgba(255,255,255,.2)";
    g.lineWidth = R * 0.26;
    disc(g, 0, 0, R), g.stroke();
    g.rotate(a);
    g.strokeStyle = "rgba(43,18,48,.45)";
    g.lineWidth = 4;
    for (let i = 0; i < 24; i++) g.beginPath(), g.moveTo(cos((i / 24) * TAU) * R * 0.92, sin((i / 24) * TAU) * R * 0.92), g.lineTo(cos((i / 24) * TAU) * R * 1.08, sin((i / 24) * TAU) * R * 1.08), g.stroke();
    g.fillStyle = "#8a5a34";
    box(g, 0, -R * 0.07, R, R * 0.14, R * 0.07), g.fill();
    g.fillStyle = "#fffaf4";
    disc(g, 0, 0, R * 0.36), g.fill();
    g.fillStyle = "#ffd23f";
    disc(g, R, 0, R * 0.2 * (on ? 1.12 : 1 + 0.06 * sin(t * 4))), g.fill();
    g.fillStyle = "rgba(255,255,255,.6)";
    disc(g, R * 0.94, -R * 0.06, R * 0.06), g.fill();
    g.restore();
  }, true));
  surZone(k, z, {
    bas: (e) => tenu < 0 && ((tenu = e.pointerId), (a0 = angle(e)), k.vibre(12), dis(true)),
    bouge: (e) => {
      if (e.pointerId !== tenu) return;
      const b = angle(e), d = ((b - a0 + PI * 3) % TAU) - PI;
      a0 = b;
      a += d;
      reste += d;
      cran += abs(d);
      if (cran > 0.42) (cran = 0), k.vibre(6), k.bip(1500, 0.02, "square");
    },
    haut: (e) => e.pointerId === tenu && ((tenu = -1), dis(false)),
  });
  k.fin(() => tenu >= 0 && dis(false));
  return [k.el("h2", { style: "text-align:center" }, "Tournez, tournez…"), z, k.el("p", { style: "text-align:center" }, "Le doigt posé : dans le feu. Le doigt levé : à l’abri.")];
}
// --- An arm to pull, a wheel to throw ----------------------------------------------------------------------
export function levier(k: Main, v: V<"levier">): Enfants {
  let y0 = -1, u = v.tire ? 1 : 0, parti = !!v.tire;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    if (y0 < 0) u += ((parti && now() - lache < 0.3 ? 1 : 0) - u) * 0.16;
    const x = w / 2, y1 = h * 0.8, yb = lerp(h * 0.2, h * 0.76, u), R = min(w * 0.17, h * 0.11);
    g.lineCap = "round";
    g.fillStyle = "rgba(0,0,0,.35)";
    box(g, x - R * 1.5, y1 - R * 0.4, R * 3, R * 1.5, 16), g.fill();
    g.fillStyle = "#c98f2a";
    box(g, x - R * 1.4, y1 - R * 0.6, R * 2.8, R * 1.4, 14), g.fill();
    g.strokeStyle = "#8f97a6";
    g.lineWidth = R * 0.44;
    g.beginPath(), g.moveTo(x, y1), g.lineTo(x, yb), g.stroke();
    g.strokeStyle = "rgba(255,255,255,.5)";
    g.lineWidth = R * 0.1;
    g.beginPath(), g.moveTo(x - R * 0.1, y1 - 8), g.lineTo(x - R * 0.1, yb), g.stroke();
    g.fillStyle = "#ff3b4e";
    disc(g, x, yb, R * (parti ? 1 : 1.04 + 0.05 * sin(t * 5))), g.fill();
    g.fillStyle = "rgba(255,255,255,.6)";
    disc(g, x - R * 0.34, yb - R * 0.36, R * 0.24, R * 0.16, -0.6), g.fill();
    if (!parti) for (let i = 0; i < 3; i++) (g.fillStyle = `rgba(255,255,255,${0.5 * ((t * 1.4 - i * 0.2 + 9) % 1)})`), g.beginPath(), g.moveTo(x + R * 2 - 13, h * 0.36 + i * 30), g.lineTo(x + R * 2 + 13, h * 0.36 + i * 30), g.lineTo(x + R * 2, h * 0.36 + i * 30 + 18), g.fill();
  }, true));
  let lache = -9;
  const tire = () => {
    if (parti) return;
    parti = true;
    lache = now();
    k.vibre([40, 30, 80]);
    k.bip(180, 0.16, "square", 90);
    k.dis({ r: "levier" });
  };
  surZone(k, z, {
    bas: (e) => !parti && (y0 = e.clientY),
    bouge: (e) => {
      if (y0 < 0 || parti) return;
      u = clamp((e.clientY - y0) / (z.clientHeight * 0.45));
      if (u > 0.82) (y0 = -1), tire();
    },
    haut: () => (y0 = -1),
  });
  return [k.el("h2", { style: "text-align:center" }, "Tirez le levier !"), z];
}
export function lance(k: Main): Enfants {
  let p: [number, number, number][] = [], fait = -9, v = 0;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const R = min(w, h) * 0.44, u = now() - fait;
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(fait > 0 ? v * 9 * (1 - Math.exp(-u * 1.1)) : 0.12 * sin(t * 2));
    for (let i = 0; i < 10; i++) (g.fillStyle = ["#ff5d8f", "#ffc94d", "#2ec4a6", "#5cc9ff", "#a56bff"][i % 5]), g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, R, (i / 10) * TAU, ((i + 1) / 10) * TAU), g.fill();
    g.fillStyle = "#fff6e2";
    disc(g, 0, 0, R * 0.2), g.fill();
    for (let i = 0; i < 10; i++) (g.fillStyle = "#fff6e2"), disc(g, cos((i / 10) * TAU) * R * 0.95, sin((i / 10) * TAU) * R * 0.95, R * 0.035), g.fill();
    g.restore();
  }, true));
  surZone(k, z, {
    bas: (e) => (p = [[e.clientX, e.clientY, now()]]),
    bouge: (e) => p.length && (p.push([e.clientX, e.clientY, now()]), p.length > 6 && p.shift()),
    haut: (e) => {
      if (p.length < 2 || fait > 0 || e.type !== "pointerup") return void (p = []);
      const [x, y, t0] = p[0], [x1, y1, t1] = p[p.length - 1], d = hypot(x1 - x, y1 - y) / max(0.016, t1 - t0);
      p = [];
      if (d < 160) return;
      v = clamp(d / 2600, 0.12, 1);
      fait = now();
      k.vibre(40);
      k.bip(260, 0.4, "triangle", 900);
      k.dis({ r: "lance", v: Math.round(v * 100) / 100 });
    },
  });
  return [k.el("h2", { style: "text-align:center" }, "Lancez la roue !"), z, k.el("p", { style: "text-align:center" }, "Un grand coup de doigt. À deux, elle va plus vite.")];
}

// --- The colonel ---------------------------------------------------------------------------------------------
/** Things that are not the leaf he wants. */
function autreFeuille(g: G, k: number, x: number, y: number, r: number, a: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(r / 100, r / 100);
  g.fillStyle = ["#58a14c", "#e0702f", "#3e9a72"][k % 3];
  g.strokeStyle = "rgba(0,0,0,.25)";
  g.lineWidth = 6;
  if (k % 3 === 0) for (let i = 0; i < 4; i++) g.save(), g.rotate((i / 4) * TAU + 0.78), g.beginPath(), g.moveTo(0, 0), g.bezierCurveTo(-70, -30, -52, -96, 0, -62), g.bezierCurveTo(52, -96, 70, -30, 0, 0), g.fill(), g.restore();
  else if (k % 3 === 1) {
    // A maple: it looks innocent, too.
    g.beginPath();
    [[0, -100], [16, -56], [44, -72], [38, -34], [88, -34], [64, -4], [76, 14], [26, 26], [8, 32], [-8, 32], [-26, 26], [-76, 14], [-64, -4], [-88, -34], [-38, -34], [-44, -72], [-16, -56]].forEach(([p, q]) => g.lineTo(p, q));
    g.fill();
  } else {
    g.beginPath(), g.moveTo(0, -100), g.bezierCurveTo(78, -50, 60, 40, 0, 52), g.bezierCurveTo(-60, 40, -78, -50, 0, -100), g.fill();
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) g.beginPath(), g.moveTo(0, 20 - i * 26), g.lineTo(d * (44 - i * 6), -2 - i * 26), g.stroke();
  }
  g.beginPath(), g.moveTo(0, -70), g.lineTo(0, 78), g.stroke();
  g.restore();
}
interface Cible {
  x: number;
  y: number;
  a: number;
  k: number;
  bon: boolean;
  pris: number;
}
const CONSIGNES: Record<string, [string, string]> = {
  secoue: ["Secouez !", "Comme un shaker"], statue: ["Plus un geste !", "Ne respirez même pas"], retourne: ["Face contre terre !", "L’écran vers le sol"], debout: ["Garde à vous !", "Le téléphone bien droit"], coups: ["", "Pas un de plus"], rien: ["Ne touchez à rien !", ""],
  feuille: ["Trouvez la feuille !", "La bonne"], roule: ["Roulez !", "Le pouce vers le haut, encore et encore"], tourne: ["Faites tourner !", ""], boulettes: ["Boulettes !", "Éteignez tout, vite !"], chips: ["Des chips !", "Pas le savon"],
};
export function ordre(k: Main, v: V<"ordre">, sens: Capteurs): Enfants {
  const t0 = now(), sent = sens.ok !== false;
  let fini: boolean | null = null, n = 0, dernier = -9, tient = 0, moi = v.moi, passe = -9;
  const finit = (ok: boolean) => {
    if (fini !== null) return;
    fini = ok;
    k.dis({ r: "ordre", ok });
    // The wall answers with a sign; this one is only for the hand.
    k.vibre(ok ? 30 : 160);
  };
  // What must not be done is a success once time is up; the rest is not.
  const garde = v.k === "statue" || v.k === "rien", fin = setTimeout(() => finit(garde || (v.k === "coups" && n === v.n)), max(0.5, v.s - 0.12) * 1000);
  k.fin(() => clearTimeout(fin));
  let [titre, sous] = CONSIGNES[v.k];
  if (v.k === "coups") titre = `${["", "", "Deux", "Trois", "", "Cinq"][v.n] ?? v.n} coups !`;
  const tete = k.el("h1", { style: "text-align:center" }, titre), bas = k.el("p", { style: "text-align:center" }, sous), toile = (f: (g: G, w: number, h: number, t: number) => void) => k.el("div", { class: "pave" }, k.toile(f, true));
  const coche = (g: G, w: number, h: number) => {
    if (fini === null) return;
    g.fillStyle = fini ? "rgba(46,196,166,.9)" : "rgba(255,51,85,.9)";
    disc(g, w / 2, h / 2, min(w, h) * 0.24), g.fill();
    g.strokeStyle = "#fff";
    g.lineWidth = 14;
    g.lineCap = "round";
    const r = min(w, h) * 0.1;
    g.beginPath();
    if (fini) g.moveTo(w / 2 - r, h / 2), g.lineTo(w / 2 - r * 0.2, h / 2 + r * 0.8), g.lineTo(w / 2 + r, h / 2 - r * 0.8);
    else g.moveTo(w / 2 - r, h / 2 - r), g.lineTo(w / 2 + r, h / 2 + r), g.moveTo(w / 2 + r, h / 2 - r), g.lineTo(w / 2 - r, h / 2 + r);
    g.stroke();
  };
  const petard = (g: G, x: number, y: number, l: number, a: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = "#d9a45b", box(g, -l / 2, -l * 0.06, l * 0.22, l * 0.12, 4), g.fill();
    g.fillStyle = "#fbf6ea", g.beginPath(), g.moveTo(-l * 0.3, -l * 0.06), g.lineTo(l * 0.44, -l * 0.1), g.lineTo(l * 0.44, l * 0.1), g.lineTo(-l * 0.3, l * 0.06), g.fill();
    g.fillStyle = "#ff6a2b", disc(g, l * 0.45, 0, l * 0.06, l * 0.095), g.fill();
    g.fillStyle = "#ffd23f", disc(g, l * 0.46, 0, l * 0.03, l * 0.05), g.fill();
    g.restore();
  };

  if (v.k === "secoue") {
    const BUT = 7, tape = () => {
      if (fini !== null) return;
      n++;
      dernier = now();
      k.vibre(20);
      if (n >= BUT) finit(true);
    };
    sens.secoue = tape;
    if (!sent) sous = "Tapotez !", (bas.textContent = sous);
    const z = toile((g, w, h) => {
      const u = max(0, 1 - (now() - dernier) * 5);
      petard(g, w / 2 + sin(now() * 60) * 10 * u, h / 2, w * 0.72, -0.5 + sin(now() * 45) * (0.06 + 0.25 * u));
      g.fillStyle = "rgba(0,0,0,.35)", box(g, 20, h - 34, w - 40, 20, 10), g.fill();
      g.fillStyle = "#7be0a6", box(g, 20, h - 34, max(20, ((w - 40) * n) / BUT), 20, 10), g.fill();
      coche(g, w, h);
    });
    surZone(k, z, { bas: () => sens.ok !== true && tape() });
    return [tete, z, bas];
  }
  if (v.k === "statue") {
    let mal = 0;
    sens.lis();
    const id = setInterval(() => {
      const e = sens.lis();
      if (now() - t0 < 0.9) return;
      mal = max(mal * 0.8, e);
      if (e > 2.4) finit(false);
    }, 90);
    k.fin(() => clearInterval(id));
    const z = toile((g, w, h) => {
      const R = min(w, h) * 0.3, s = clamp(mal / 2.4);
      g.strokeStyle = s > 0.6 ? "#ff3355" : "#7be0a6";
      g.lineWidth = 12;
      disc(g, w / 2, h / 2, R), g.stroke();
      g.fillStyle = "#fff6e2";
      disc(g, w / 2 + sin(now() * 23) * s * R, h / 2 + cos(now() * 19) * s * R, R * 0.22), g.fill();
      coche(g, w, h);
    });
    surZone(k, z, { bas: () => now() - t0 > 0.9 && finit(false) });
    return [tete, z, bas];
  }
  if (v.k === "retourne" || v.k === "debout") {
    const plat = v.k === "retourne", bon = () => (plat ? abs(sens.penche) > 128 : abs(sens.penche) > 70 && abs(sens.penche) < 112), id = setInterval(() => {
      if (!sent || sens.ok === null) return;
      tient = bon() ? tient + 0.06 : 0;
      if (tient > 0.24) finit(true);
    }, 60);
    k.fin(() => clearInterval(id));
    const z = toile((g, w, h, t) => {
      const R = min(w, h) * 0.32, a = plat ? PI * clamp(((t * 0.8) % 1.6) * 1.4) : lerp(-0.9, 0, back(((t * 0.7) % 1.4) * 1.5));
      g.save();
      g.translate(w / 2, h / 2);
      if (plat) g.scale(1, max(0.05, abs(cos(a))));
      else g.rotate(a);
      g.fillStyle = "#1c1022", box(g, -R * 0.55, -R, R * 1.1, R * 2, R * 0.16), g.fill();
      g.fillStyle = plat && cos(a) < 0 ? "#3b3244" : "#7be0a6", box(g, -R * 0.47, -R * 0.9, R * 0.94, R * 1.8, R * 0.1), g.fill();
      if (plat && cos(a) < 0) (g.fillStyle = "#8f97a6"), disc(g, -R * 0.28, -R * 0.7, R * 0.12), g.fill();
      g.restore();
      coche(g, w, h);
    });
    return [tete, z, sent ? bas : k.el("button", { class: "gros vert", onclick: () => finit(true) }, "C’est fait, chef")];
  }
  if (v.k === "coups") {
    const z = toile((g, w, h) => {
      const u = max(0, 1 - (now() - dernier) * 4), R = min(w, h) * 0.3;
      g.fillStyle = "rgba(0,0,0,.3)", disc(g, w / 2, h / 2 + 12, R * 1.06), g.fill();
      g.fillStyle = "#a83d12", disc(g, w / 2, h / 2, R * (1 - 0.1 * u)), g.fill();
      g.fillStyle = "#f3dfb8", disc(g, w / 2, h / 2 - 6, R * 0.88 * (1 - 0.1 * u)), g.fill();
      for (let i = 0; i < v.n; i++) (g.fillStyle = i < n ? "#7be0a6" : "rgba(255,255,255,.25)"), disc(g, w / 2 + (i - (v.n - 1) / 2) * 44, h - 24, 15), g.fill();
      coche(g, w, h);
      if (fini === null && n === v.n && now() - dernier > 0.75) finit(true);
    });
    surZone(k, z, { bas: () => {
      if (fini !== null) return;
      n++;
      dernier = now();
      k.vibre(30);
      k.bip(130, 0.16, "sine", 60);
      if (n > v.n) finit(false);
    } });
    return [tete, z, bas];
  }
  if (v.k === "rien") {
    const b = k.el("button", { class: "arret tente", onpointerdown: () => finit(false) }, "Appuyez");
    return [tete, k.el("div", { class: "milieu" }, b), bas];
  }
  if (v.k === "roule") {
    let y = -1, d = 0;
    const BUT = 3.4, z = toile((g, w, h) => {
      const u = clamp(d / BUT), l = w * 0.86, e = lerp(h * 0.3, h * 0.07, u), cy = h * 0.62 - u * h * 0.12;
      // The sheet, less and less of it.
      g.fillStyle = "#fbf6ea", g.beginPath(), g.moveTo(w / 2 - l / 2, cy), g.lineTo(w / 2 + l / 2, cy), g.lineTo(w / 2 + l / 2, cy - (1 - u) * h * 0.44), g.lineTo(w / 2 - l / 2, cy - (1 - u) * h * 0.44), g.fill();
      g.fillStyle = "rgba(255,190,90,.6)", g.fillRect(w / 2 - l / 2, cy - (1 - u) * h * 0.44, l, 5);
      g.fillStyle = "#e9dfc8", box(g, w / 2 - l / 2, cy - e * 0.3, l, e * 0.75, e * 0.36), g.fill();
      for (let i = 0; i < 26 * (1 - u); i++) (g.fillStyle = i % 3 ? "#5c9a48" : "#8a6a3a"), disc(g, w / 2 - l * 0.44 + ((i * 71) % 100) * 0.0088 * l, cy - e * 0.28 - (i % 4) * 5, 10, 6, i), g.fill();
      g.strokeStyle = "rgba(140,110,70,.4)", (g.lineWidth = 3);
      for (let i = 0; i < 3; i++) g.beginPath(), g.moveTo(w / 2 - l / 2 + 8, cy + e * (0.02 + i * 0.12) + ((d * 40) % 8)), g.lineTo(w / 2 + l / 2 - 8, cy + e * (0.02 + i * 0.12) + ((d * 40) % 8)), g.stroke();
      coche(g, w, h);
    });
    surZone(k, z, {
      bas: (e) => (y = e.clientY),
      bouge: (e) => {
        if (y < 0 || fini !== null) return;
        const up = (y - e.clientY) / z.clientHeight;
        y = e.clientY;
        if (up > 0) (d += up), (n += up), n > 0.12 && ((n = 0), k.vibre(5));
        if (d >= BUT) finit(true);
      },
      haut: () => (y = -1),
    });
    return [tete, z, bas];
  }
  if (v.k === "tourne") {
    let x0 = -1, dx = 0;
    const z = toile((g, w, h, t) => {
      if (moi) petard(g, w / 2 + dx, h / 2 + 8 * sin(t * 5), w * 0.7 * back((now() - passe) * 4), -0.2);
      else {
        const u = now() - passe;
        if (u < 0.3) petard(g, w / 2 + (dx >= 0 ? 1 : -1) * u * w * 4, h / 2, w * 0.7, -0.2 + u * 6);
        for (let i = 0; i < 3; i++) (g.fillStyle = `rgba(255,255,255,${0.2 + 0.4 * ((t * 2 + i / 3) % 1 > 0.6 ? 1 : 0)})`), disc(g, w / 2 + (i - 1) * 40, h / 2, 11), g.fill();
      }
      bas.textContent = fini !== null ? "" : moi ? "Glissez pour le passer !" : "Attendez…";
      coche(g, w, h);
    }), donne = () => {
      if (!moi || now() - passe < 0.3) return;
      moi = false;
      passe = now();
      k.vibre(25);
      k.dis({ r: "ordre", ok: true });
    };
    passe = -9;
    k.suivre((x) => {
      if (x.t !== "ordre" || x.moi === moi) return;
      if (x.moi) (moi = true), (dx = 0), (passe = now()), k.vibre(25), k.bip(520, 0.1, "triangle", 880);
    });
    surZone(k, z, {
      bas: (e) => (x0 = e.clientX),
      bouge: (e) => x0 >= 0 && moi && ((dx = e.clientX - x0), abs(dx) > 70 && ((x0 = -1), donne())),
      haut: () => ((x0 = -1), moi && (dx = 0)),
    });
    return [tete, z, bas];
  }
  // --- Something to find, or to put out -----------------------------------------------------------------
  const feu = v.k === "boulettes", chips = v.k === "chips", l: Cible[] = shuffle(feu ? [1, 1, 1, 1, 1, 1] : chips ? [1, 1, 1, 1, 0, 0] : [1, 0, 0, 0, 0, 0]).map((bon, i) => ({ x: (i % 2 ? 0.72 : 0.28) + (random() - 0.5) * 0.12, y: (floorDiv(i) + 0.5) / 3 + (random() - 0.5) * 0.08, a: random() * TAU, k: i, bon: !!bon, pris: -9 }));
  const lieu = (c: Cible, w: number, h: number, t: number) => [c.x * w + (feu ? 0 : 18 * sin(t * 1.7 + c.k * 2)), c.y * h + (feu ? 0 : 14 * cos(t * 1.4 + c.k))] as const;
  let T = 0;
  const z = toile((g, w, h, t) => {
    T = t;
    const R = min(w * 0.17, h * 0.13);
    if (feu) {
      g.fillStyle = "#7a3f5e", box(g, 0, 0, w, h, 26), g.fill();
      g.strokeStyle = "rgba(0,0,0,.2)", (g.lineWidth = 5);
      g.beginPath(), g.moveTo(w / 2, 10), g.lineTo(w / 2, h - 10), g.stroke();
    }
    for (const c of l) {
      const [x, y] = lieu(c, w, h, t), u = now() - c.pris;
      if (feu) {
        if (c.pris > 0) (g.fillStyle = "#241420"), disc(g, x, y, R * 0.3), g.fill(), u < 0.8 && ((g.fillStyle = `rgba(220,220,230,${0.5 * (1 - u / 0.8)})`), disc(g, x, y - u * 60, R * (0.4 + u)), g.fill());
        else {
          const q = 1 + clamp((now() - t0) / v.s) * 0.8;
          g.fillStyle = "rgba(20,8,16,.6)", disc(g, x, y, R * 0.6 * q), g.fill();
          g.fillStyle = `rgba(255,120,30,${0.6 + 0.3 * sin(t * 9 + c.k)})`, disc(g, x, y, R * 0.5 * q), g.fill();
          g.fillStyle = "#ffe36b", disc(g, x, y, R * 0.24), g.fill();
        }
      } else if (c.pris > 0) u < 0.4 && ((g.strokeStyle = "#fff"), (g.lineWidth = 6), disc(g, x, y, R * (1 + u * 2)), g.stroke());
      else if (chips) {
        if (c.bon) {
          g.save(), g.translate(x, y), g.rotate(c.a + 0.2 * sin(t * 2 + c.k));
          g.fillStyle = "#c98a2a", disc(g, 0, 4, R, R * 0.74), g.fill();
          g.fillStyle = "#f3bd45", disc(g, 0, 0, R, R * 0.72), g.fill();
          g.strokeStyle = "#d99a2c", (g.lineWidth = 4), g.beginPath(), g.arc(-R * 0.1, R * 0.9, R, -2.3, -0.9), g.stroke();
          for (let i = 0; i < 5; i++) (g.fillStyle = "rgba(255,255,255,.7)"), disc(g, cos(i * 2.2) * R * 0.5, sin(i * 2.2) * R * 0.34, 2.4), g.fill();
          g.restore();
        } else if (c.k % 2) miam(g, "chaussette", x, y, R * 0.9, 0);
        else {
          g.fillStyle = "#8fd6ff", box(g, x - R, y - R * 0.55, R * 2, R * 1.1, R * 0.4), g.fill();
          g.fillStyle = "#d3f0ff", box(g, x - R * 0.7, y - R * 0.34, R * 1.4, R * 0.5, R * 0.24), g.fill();
        }
      } else if (c.bon) chanvre(g, x, y + R * 0.3, R * 1.25, 0.25 * sin(t * 2 + c.k));
      else autreFeuille(g, c.k, x, y, R * 1.05, 0.3 * sin(t * 1.6 + c.k));
    }
    coche(g, w, h);
  });
  // For the robots, who cannot see.
  z.dataset.cibles = JSON.stringify(l.map((c) => [c.x, c.y, c.bon]));
  surZone(k, z, { bas: (e) => {
    if (fini !== null) return;
    const [x, y, w, h] = doigt(z, e), c = l.filter((q) => q.pris < 0).map((q) => [q, hypot(lieu(q, w, h, T)[0] - x, lieu(q, w, h, T)[1] - y)] as const).sort((a, b) => a[1] - b[1])[0];
    if (!c || c[1] > min(w * 0.26, h * 0.19)) return;
    c[0].pris = now();
    k.vibre(20);
    k.bip(feu ? 900 : 620, 0.1, "triangle", feu ? 200 : 900);
    if (!c[0].bon) return finit(false);
    if (l.every((q) => !q.bon || q.pris > 0)) finit(true);
  } });
  return [tete, z, bas];
}
const floorDiv = (i: number) => Math.floor(i / 2);
