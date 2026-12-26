// What a telephone becomes when it is one against the other: a holster, a circle, a slipper, a box, a potato, a racket.
import { boite, charge, nuee, PAPIERS, petoire, pomme, saucisson } from "./accessoires";
import { allure, chemin, largeur } from "./chemin";
import { surZone } from "./manettes";
import type { Main } from "./mallette";
import { miam, picto } from "./pictos";
import { abs, back, box, clamp, cos, disc, hypot, lerp, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Vue } from "./vues";

type Enfants = (Node | string | null | false | undefined)[];
type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
const now = () => performance.now() / 1000;
const titre = (k: Main, mot: string) => k.el("h2", { style: "text-align:center" }, mot), note = (k: Main, mot: string) => k.el("p", { style: "text-align:center" }, mot);
/** A finger that slides: only when it goes up. */
function versLeHaut(k: Main, z: HTMLElement, va: () => void) {
  let y0 = 0, on = false;
  surZone(k, z, {
    bas: (e) => ((y0 = e.clientY), (on = true)),
    bouge: (e) => {
      if (!on || y0 - e.clientY < 46) return;
      on = false;
      va();
    },
    haut: () => (on = false),
  });
}
const fleche = (g: G, x: number, y: number, s: number, t: number) => {
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = 0.2 + 0.6 * max(0, sin(t * 5 - i * 0.9));
    g.strokeStyle = "#fff", (g.lineWidth = s * 0.2), (g.lineCap = g.lineJoin = "round");
    g.beginPath(), g.moveTo(x - s, y - i * s * 0.75), g.lineTo(x, y - s - i * s * 0.75), g.lineTo(x + s, y - i * s * 0.75), g.stroke();
  }
  g.globalAlpha = 1;
};

/** A thumb on the holster. It fires in the hand at once: the wall only says who was first. */
export function degaine(k: Main, v: Dit<"degaine">): Enfants {
  let bas = false, tir = -9;
  const dit = titre(k, v.dit), z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const u = now() - tir, ciel = g.createLinearGradient(0, 0, 0, h), s = min(w / 300, h / 420), feu = u < 0.9;
    ciel.addColorStop(0, "#5a1d5c"), ciel.addColorStop(1, "#ff9a5c");
    g.fillStyle = ciel;
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2 + (feu ? 0 : bas ? 1.5 * sin(t * 40) : 0), h / 2 + (bas ? 8 : 0));
    g.scale(s, s);
    // Leather, stitches, and the thing itself.
    g.fillStyle = "#3b1a12", box(g, -150, -160, 300, 54, 14), g.fill();
    g.fillStyle = "#ffcf3f", box(g, -34, -166, 68, 66, 12), g.fill();
    g.fillStyle = "#3b1a12", box(g, -20, -152, 40, 38, 6), g.fill();
    if (!feu) petoire(g, 34, -108, 2.4, PI / 2, 1);
    g.fillStyle = "#6e3a1e";
    g.beginPath(), g.moveTo(-86, -70), g.quadraticCurveTo(0, -30, 86, -70), g.lineTo(66, 130), g.quadraticCurveTo(0, 190, -66, 130), g.closePath(), g.fill();
    g.setLineDash([10, 9]), (g.strokeStyle = "#ffd9a0"), (g.lineWidth = 4);
    g.beginPath(), g.moveTo(-72, -46), g.lineTo(-54, 122), g.quadraticCurveTo(0, 170, 54, 122), g.lineTo(72, -46), g.stroke(), g.setLineDash([]);
    picto(g, "canard", 0, 58, 40, t);
    if (feu) nuee(g, 0, -120 - u * 90, 90 + u * 120, t, 1 - u / 0.9);
    g.restore();
    if (bas) (g.strokeStyle = "#2ec4a6"), (g.lineWidth = 12), box(g, 6, 6, w - 12, h - 12, 26), g.stroke();
  }, true));
  surZone(k, z, {
    bas: () => ((bas = true), k.vibre(12), k.bip(180, 0.05, "square"), k.dis({ r: "pouce", bas: true })),
    haut: () => {
      if (!bas) return;
      bas = false;
      k.dis({ r: "pouce", bas: false });
      if (v.pret) (tir = now()), k.pet(0.4), k.vibre(60);
    },
  });
  k.suivre((x) => x.t === "degaine" && ((v = x), dit.replaceChildren(x.dit)));
  return [dit, z, note(k, "Au signal : lâchez !")];
}
/** The circle walks; at least one finger must be in it. */
export function colle(k: Main, v: Dit<"colle">): Enfants {
  const doigts = new Map<number, [number, number]>();
  let s = 0, avant = now(), dehors = 0, la = false, sent = 0, perdu = false;
  const dit = titre(k, "Un doigt dans le rond"), z = k.el("div", { class: "pave" });
  const ou = () => (v.actif ? chemin(v.graine, s) : ([0.5, 0.5] as [number, number]));
  z.append(k.toile((g, w, h, t) => {
    const n = now(), dt = min(0.1, n - avant);
    avant = n;
    if (v.actif && !perdu) s += dt * allure(v.niveau);
    const [ux, uy] = ou(), x = ux * w, y = uy * h, r = largeur(v.niveau) * min(1, w / 340), near = [...doigts.values()].map(([a, b]) => hypot(a - x, b - y)), d = near.length ? min(...near) : 999, dedans = d < r * 1.12 + 4;
    dehors = dedans ? 0 : dehors + dt;
    const ok = dedans || (la && dehors < 0.22);
    if (ok !== la || n - sent > 0.1) {
      if (ok !== la) k.vibre(ok ? 15 : [60, 40, 60]), k.bip(ok ? 520 : 200, ok ? 0.06 : 0.3, ok ? "triangle" : "sawtooth", ok ? 760 : 70);
      if (la && !ok && v.actif) perdu = true;
      la = ok;
      sent = n;
      const q = (a: number) => Math.round(a * 1000) / 1000;
      k.dis({ r: "colle", la, x: q(ux), y: q(uy), d: q(clamp(d / (r * 1.12 + 4))) });
    }
    if (v.actif) {
      // Where it is about to go: a little mercy.
      g.strokeStyle = "rgba(255,255,255,.22)", (g.lineWidth = 9), (g.lineCap = "round"), g.beginPath();
      for (let i = 0; i < 9; i++) {
        const [a, b] = chemin(v.graine, s + i * 0.055);
        g.lineTo(a * w, b * h);
      }
      g.stroke();
    }
    const bat = 1 + 0.05 * sin(t * (4 + v.niveau));
    g.fillStyle = la ? "rgba(46,196,166,.35)" : "rgba(255,255,255,.14)", disc(g, x, y, r * 1.35 * bat), g.fill();
    g.fillStyle = perdu ? "#7a2338" : la ? "#2ec4a6" : "#ffc94d", disc(g, x, y, r), g.fill();
    g.strokeStyle = "#fff", (g.lineWidth = 5), g.stroke();
    if (!la) tete(g, k.moi() ?? "loutre", x, y, r * 0.8, { t, joie: perdu ? -1 : 0.6 });
  }, true));
  const at = (e: PointerEvent): [number, number] => {
    const b = z.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  z.addEventListener("pointerdown", (e) => (z.setPointerCapture(e.pointerId), doigts.set(e.pointerId, at(e))));
  z.addEventListener("pointermove", (e) => doigts.has(e.pointerId) && doigts.set(e.pointerId, at(e)));
  for (const n of ["pointerup", "pointercancel"] as const) z.addEventListener(n, (e) => doigts.delete(e.pointerId));
  k.suivre((x) => {
    if (x.t !== "colle") return;
    if (x.actif && !v.actif) (s = 0), k.vibre(40), dit.replaceChildren("Ne lâchez pas !");
    v = x;
  });
  return [dit, z, note(k, "L’autre main fait ce qu’elle veut.")];
}
export function vole(k: Main, v: Dit<"vole">): Enfants {
  if (v.role === "main") {
    let au = -9;
    const bouton = (a: "feinte" | "vol", mot: string, cls: string) => k.el("button", { class: `gros grand ${cls}`, onclick: () => now() - au > 0.55 && ((au = now()), k.vibre(25), k.bip(a === "vol" ? 340 : 520, 0.12, "triangle", a === "vol" ? 900 : 420), k.dis({ r: "gant", a })) }, mot);
    return [titre(k, "Volez le saucisson"), k.toile((g, w, h, t) => saucisson(g, w / 2, h / 2, min(w / 330, h / 100), 0.05 * sin(t * 3), t), true, "bande"), k.el("div", { class: "etage" }, bouton("feinte", "Feinte", ""), bouton("vol", "Je le prends !", "rose"))];
  }
  let at = -9;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h) => {
    const u = now() - at, p = u < 0.5 ? 1 - u / 0.5 : 0, s = min(w / 260, h / 420);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-0.16), g.scale(s * (1 - 0.1 * p), s * (1 - 0.1 * p));
    g.fillStyle = "rgba(0,0,0,.3)", box(g, -82, -158 + 14, 172, 340, 86), g.fill();
    g.fillStyle = "#2f5d8a", box(g, -86, -166, 172, 340, 86), g.fill();
    g.fillStyle = "#24496d", box(g, -66, -146, 132, 300, 66), g.fill();
    g.fillStyle = "#7fb2e0", g.beginPath(), g.moveTo(-96, -40), g.quadraticCurveTo(-96, -190, 0, -190), g.quadraticCurveTo(96, -190, 96, -40), g.quadraticCurveTo(0, -4, -96, -40), g.fill();
    g.fillStyle = "#fff6e2", disc(g, 0, -108, 34), g.fill();
    g.restore();
    if (p > 0) for (let i = 0; i < 8; i++) (g.fillStyle = "#ffe36b"), disc(g, w / 2 + cos((i / 8) * TAU) * (1 - p) * w * 0.6, h / 2 + sin((i / 8) * TAU) * (1 - p) * w * 0.6, 12 * p), g.fill();
  }, true));
  surZone(k, z, { bas: () => ((at = now()), k.vibre(45), k.bip(150, 0.08, "square", 70), k.dis({ r: "gant", a: "tape" })) });
  return [titre(k, "Tapez sur la main !"), z, note(k, "Seulement si on le prend pour de vrai. Les yeux sur le mur.")];
}
export function boites(k: Main, v: Dit<"boites">): Enfants {
  if (v.dedans) {
    const d = v.dedans;
    return [titre(k, "Secret !"), k.el("div", { class: "secrets" }, ...d.map((x, i) => k.toile((g, w, h, t) => {
      const s = min(w / 300, h / 330);
      boite(g, w / 2, h * 0.68, s, PAPIERS[i], 1, t, false);
      const y = h * 0.68 - s * 180 + 6 * sin(t * 3 + i);
      if (x === "crevette") miam(g, "crevette", w / 2, y, 66 * s, 0.1 * sin(t * 2));
      else picto(g, "slip", w / 2, y, 72 * s, t);
    }, true))), k.el("p", { class: "milieu" }, v.dit), note(k, "Ne montrez pas cet écran.")];
  }
  let pris = false;
  return [titre(k, "Quelle boîte ?"), k.el("div", { class: "secrets" }, ...PAPIERS.map((c, i) => {
    const b = k.el("button", { "aria-label": i ? "La bleue" : "La rouge", onclick: () => !pris && ((pris = true), k.vibre(30), b.classList.add("pris"), k.dis({ r: "choix", i })) }, k.toile((g, w, h, t) => boite(g, w / 2, h * 0.56, min(w / 300, h / 330), c, 0, t + i, true), true));
    return b;
  })), k.el("p", { class: "milieu" }, v.dit)];
}
export function patate(k: Main, v: Dit<"patate">): Enfants {
  if (!v.moi) return [k.el("div", { class: "milieu" }, k.el("p", {}, v.dit), k.el("h1", {}, "Préparez un mot…"))];
  let at = -9;
  const z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const u = now() - at, p = u < 1.5 ? min(1, u * 2.6) : 0;
    if (!p) fleche(g, w / 2, h * 0.24, min(w, h) * 0.08, t);
    pomme(g, w / 2, h * 0.6 - p * h * 1.1 - 8 * abs(sin(t * 6)), min(w * 0.27, h * 0.2), t, 0.7, 0.6, p * 6 + 0.06 * sin(t * 9));
  }, true)), va = () => {
    if (now() - at < 0.8) return;
    at = now();
    k.vibre(30);
    k.bip(300, 0.16, "triangle", 900);
    k.dis({ r: "lance", v: 1 });
  };
  versLeHaut(k, z, va);
  return [titre(k, v.dit), z, note(k, "Dites un mot, puis lancez !"), v.jokers > 0 && k.el("button", { class: "petit", onclick: () => k.dis({ r: "gant", a: "conteste" }) }, `Déjà dit ! (${v.jokers})`)];
}
export function envoi(k: Main, v: Dit<"envoi">): Enfants {
  if (v.role === "attend") return [k.el("div", { class: "milieu" }, k.el("h1", {}, "Ça vole…"))];
  let at = -9;
  const lance = v.role === "lance", z = k.el("div", { class: "pave" }, k.toile((g, w, h, t) => {
    const u = now() - at, R = min(w, h) * 0.2;
    if (lance) {
      const p = u < 2 ? min(1, u * 2.8) : 0;
      if (!p) fleche(g, w / 2, h * 0.26, R * 0.4, t);
      if (p < 1) charge(g, v.quoi, w / 2, h * 0.62 - p * h, R * (1 - p * 0.3), t);
      return;
    }
    const p = u < 0.35 ? 1 - u / 0.35 : 0, s = back(1 - p * 0.4);
    // A racket: what else?
    g.save();
    g.translate(w / 2, h * 0.46), g.rotate(0.2 - p * 0.5), g.scale(s, s);
    g.fillStyle = "#8a4a2a", box(g, -R * 0.2, R * 1.2, R * 0.4, R * 1.5, R * 0.14), g.fill();
    g.fillStyle = "#ff5d8f", disc(g, 0, 0, R * 1.5, R * 1.62), g.fill();
    g.fillStyle = "rgba(255,255,255,.2)", disc(g, -R * 0.3, -R * 0.4, R * 0.9, R * 1), g.fill();
    write(g, "Paf !", 0, 4, { size: R * 0.8, color: "#fff6e2" });
    g.restore();
    if (p) (g.strokeStyle = "#ffe36b"), (g.lineWidth = 10 * p), disc(g, w / 2, h * 0.46, lerp(R * 3, R * 1.6, p)), g.stroke();
  }, true));
  const va = () => {
    if (now() - at < (lance ? 1.2 : 0.3)) return;
    at = now();
    k.vibre(lance ? 30 : 45);
    k.bip(lance ? 300 : 620, lance ? 0.2 : 0.07, "triangle", lance ? 1000 : 300);
    k.dis({ r: "gant", a: lance ? "envoie" : "pare" });
  };
  if (lance) versLeHaut(k, z, va);
  else surZone(k, z, { bas: va });
  return [titre(k, lance ? "Envoyez !" : "Renvoyez !"), z, note(k, lance ? "Un coup de doigt vers le haut." : "Tapez quand l’anneau se ferme, sur le mur.")];
}

