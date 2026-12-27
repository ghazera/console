// Telephones that hold something: a button or two, an udder, a torch in the dark.
import type { Capteurs } from "./capteurs";
import type { Main } from "./mallette";
import { surZone } from "./manettes";
import { abs, box, clamp, cos, disc, lerp, max, min, PI, sin, type G } from "./pinceau";
import type { Vue } from "./vues";

type Dit<K extends Vue["t"]> = Extract<Vue, { t: K }>;
type Enfants = (Node | string | null | false | undefined)[];
const mil = (x: number) => Math.round(x * 1000) / 1000, now = () => performance.now() / 1000;
const titre = (k: Main, mot: string) => k.el("h2", { style: "text-align:center" }, mot);

/** Pressed, let go: nothing else, but at once. */
export function touches(k: Main, v: Dit<"touches">): Enfants {
  const dit = titre(k, v.dit), rang = k.el("div", { class: "commandes" });
  let l = "";
  const pose = (x: Dit<"touches">) => {
    dit.textContent = x.dit;
    if (l === (l = JSON.stringify(x.l))) return;
    rang.replaceChildren(...x.l.map(([mot, c], i) => {
      const b = k.el("button", { class: "commande", style: `--c:${c}` }, k.el("span", {}, mot));
      let tenu = false;
      const va = (oui: boolean) => (e: Event) => {
        e.preventDefault();
        if (tenu === oui) return;
        tenu = oui, b.classList.toggle("bas", oui), oui && k.vibre(18), k.dis({ r: "touche", i, b: oui });
      };
      b.addEventListener("pointerdown", (e) => {
        va(true)(e);
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
          // Already gone: it was a very quick finger.
        }
      });
      for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(q, va(false));
      return b;
    }));
  };
  pose(v);
  // Another button under the same thumb: it says so by jumping.
  k.suivre((x) => x.t === "touches" && (x.l.map(([m]) => m).join() !== v.l.map(([m]) => m).join() && k.vibre([30, 40, 30]), (v = x), pose(x)));
  return [dit, rang];
}
/** Down on one side, then on the other. */
export function pis(k: Main, v: Dit<"pis">): Enfants {
  const tire = [0, 0], lait: { x: number; y: number; de: number }[] = [], doigts = new Map<number, { i: 0 | 1; y: number; h: number; fait: boolean }>();
  let dernier = -1;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const cx = w / 2;
    g.fillStyle = "#fbe3d6", g.beginPath(), g.moveTo(0, 0), g.lineTo(w, 0), g.lineTo(w, h * 0.2), g.bezierCurveTo(w * 0.86, h * 0.42, w * 0.14, h * 0.42, 0, h * 0.2), g.fill();
    g.fillStyle = "#3b2a2a", disc(g, w * 0.08, h * 0.05, w * 0.2, h * 0.1), g.fill(), disc(g, w * 0.94, h * 0.12, w * 0.16, h * 0.12), g.fill();
    for (const i of [0, 1] as const) {
      const x = cx + (i ? 1 : -1) * w * 0.22, d = [...doigts.values()].find((q) => q.i === i), a = d ? clamp((d.h - d.y) / (h * 0.3)) : 0;
      tire[i] = lerp(tire[i], a, 0.4);
      const l = h * (0.24 + 0.13 * tire[i]), q = w * 0.095 * (1 - 0.16 * tire[i]), haut = h * 0.27;
      g.fillStyle = "#f59ab0", g.beginPath(), g.moveTo(x - q * 1.5, haut), g.quadraticCurveTo(x - q, haut + l * 0.4, x - q * 0.8, haut + l), g.arc(x, haut + l, q * 0.8, PI, 0, true), g.quadraticCurveTo(x + q, haut + l * 0.4, x + q * 1.5, haut), g.fill();
      g.fillStyle = "rgba(255,255,255,.35)", disc(g, x - q * 0.4, haut + l * 0.45, q * 0.22, l * 0.24), g.fill();
      if (dernier !== i && !d) g.globalAlpha = 0.5 + 0.4 * sin(t * 6), (g.fillStyle = "#fff"), g.beginPath(), g.moveTo(x - 16, haut + l + 40), g.lineTo(x + 16, haut + l + 40), g.lineTo(x, haut + l + 66 + 6 * sin(t * 6)), g.fill(), (g.globalAlpha = 1);
    }
    for (let i = lait.length; i--; ) {
      const q = lait[i], u = t - q.de;
      if (u > 0.5) lait.splice(i, 1);
      else (g.fillStyle = "#fffdf6"), disc(g, q.x, q.y + u * u * h * 2.4, 5, 18 * (1 - u)), g.fill();
    }
  }, true));
  const la = (e: PointerEvent) => {
    const r = z.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r.width, r.height];
  };
  let t0 = 0;
  surZone(k, z, {
    bas: (e) => {
      const [x, y, w] = la(e);
      doigts.set(e.pointerId, { i: x < w / 2 ? 0 : 1, y, h: y, fait: false }), (t0 = now());
    },
    bouge: (e) => {
      const d = doigts.get(e.pointerId);
      if (!d) return;
      const [, y, w, h] = la(e);
      d.h = max(d.h, y);
      if (d.fait || d.h - d.y < h * 0.17) return;
      d.fait = true;
      // The same one twice gives nothing much: it needs time.
      const bon = dernier !== d.i ? 1 : 0.25;
      dernier = d.i, k.vibre(14), k.bip(180 + 60 * d.i, 0.05, "sine", 420), k.dis({ r: "pis", i: d.i, v: bon * clamp(0.5 / max(0.12, now() - t0), 0.6, 1) });
      const xx = w / 2 + (d.i ? 1 : -1) * w * 0.22;
      for (let i = 0; i < 3; i++) lait.push({ x: xx + (i - 1) * 5, y: h * 0.62, de: performance.now() / 1000 + i * 0.03 });
    },
    haut: (e) => doigts.delete((e as PointerEvent).pointerId),
  });
  const dit = titre(k, v.dit);
  k.suivre((x) => x.t === "pis" && ((v = x), (dit.textContent = x.dit)));
  return [dit, z, k.el("p", { class: "souffle" }, "Glissez vers le bas, un côté puis l’autre")];
}
/** Pointed at the wall like a torch, or with a finger where it cannot be felt. */
export function torche(k: Main, v: Dit<"torche">, sens: Capteurs): Enfants {
  let x = 0, y = 0, tenu = false, der = 0, sent = "", ox: number | null = null, oy = 0, a = 0, b = 0, vu = false, dep: [number, number, number, number] | null = null;
  const tourne = (e: DeviceOrientationEvent) => {
    if (e.alpha === null || e.beta === null) return;
    vu = true, (a = e.alpha), (b = e.beta);
  };
  addEventListener("deviceorientation", tourne);
  k.fin(() => removeEventListener("deviceorientation", tourne));
  const suit = () => {
    if (!vu || sens.ok === false) return;
    if (ox === null) (ox = a), (oy = b);
    // Forty degrees from one side of the wall to the other; what goes beyond moves the middle along.
    let d = ((ox - a + 540) % 360) - 180;
    if (abs(d) > 24) (ox = a + 24 * Math.sign(d)), (d = 24 * Math.sign(d));
    let q = b - oy;
    if (abs(q) > 16) (oy = b - 16 * Math.sign(q)), (q = 16 * Math.sign(q));
    x = lerp(x, d / 22, 0.45), (y = lerp(y, -q / 14, 0.45));
  };
  const z = k.el("div", { class: "pave torche" }, k.toile((g, w, h, t) => {
    suit();
    if (t - der > 0.045) {
      const s = `${mil(x)} ${mil(y)} ${tenu}`;
      if (s !== sent) (der = t), (sent = s), k.dis({ r: "torche", x: mil(clamp(x, -1, 1)), y: mil(clamp(y, -1, 1)), b: tenu });
    }
    lampe(g, w, h, t, tenu && v.pile > 0.01, v.pile, x, y);
  }, true));
  surZone(k, z, {
    bas: (e) => {
      tenu = true, (der = 0), (dep = [e.clientX, e.clientY, x, y]), k.vibre(12);
      // The first press says where the middle of the wall is.
      if (vu && ox === null) (ox = a), (oy = b);
    },
    bouge: (e) => {
      if (!dep || (vu && sens.ok !== false)) return;
      const r = z.getBoundingClientRect();
      x = clamp(dep[2] + ((e.clientX - dep[0]) / r.width) * 2.4, -1, 1), (y = clamp(dep[3] + ((e.clientY - dep[1]) / r.height) * 2.4, -1, 1));
    },
    haut: () => ((tenu = false), (der = 0), (dep = null)),
  });
  const dit = titre(k, v.dit);
  k.suivre((q) => q.t === "torche" && ((v = q), (dit.textContent = q.dit)));
  return [dit, z, k.el("button", { class: "petit", onclick: () => ((ox = null), (x = y = 0)) }, "Recentrer")];
}
function lampe(g: G, w: number, h: number, t: number, on: boolean, pile: number, x: number, y: number) {
  const cx = w / 2, m = min(w, h), r = m * 0.17;
  g.fillStyle = "#0c0710", g.fillRect(0, 0, w, h);
  g.save(), g.translate(cx, h * 0.62), g.rotate(x * 0.3);
  if (on) {
    const c = g.createLinearGradient(0, -r, 0, -h * 0.7);
    c.addColorStop(0, "rgba(255,240,180,.85)"), c.addColorStop(1, "rgba(255,240,180,0)");
    g.fillStyle = c, g.beginPath(), g.moveTo(-r, -r * 0.9), g.lineTo(-r * 3 - 6 * cos(t * 30), -h * 0.7 + y * 20), g.lineTo(r * 3, -h * 0.7 + y * 20), g.lineTo(r, -r * 0.9), g.fill();
  }
  g.fillStyle = "#e2343f", box(g, -r * 1.05, -r * 0.95, r * 2.1, r * 0.8, r * 0.2), g.fill(), (g.fillStyle = "#b3222f"), box(g, -r * 0.62, -r * 0.2, r * 1.24, h * 0.32, r * 0.22), g.fill();
  g.fillStyle = on ? "#fff6c9" : "#5a4a3a", disc(g, 0, -r * 0.95, r * 1.02, r * 0.24), g.fill(), (g.fillStyle = on ? "#ffcf3f" : "#7a2030"), disc(g, 0, r * 0.7, r * 0.3), g.fill();
  g.restore();
  // The battery: five bars that go.
  for (let i = 0; i < 5; i++) (g.fillStyle = pile * 5 > i + 0.1 ? (pile < 0.3 ? "#ff5d5d" : "#7be0a6") : "rgba(255,255,255,.12)"), box(g, cx - 82 + i * 34, 18, 28, 16, 5), g.fill();
}
