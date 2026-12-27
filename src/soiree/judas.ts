// Two telephones behind one door. One holds the lamp and asks; the other holds the notebook and knows what to look for.
import type { Main } from "./mallette";
import type { Demande } from "./maison";
import { clamp, hypot, lerp, sin, TAU } from "./pinceau";
import type { Vue } from "./vues";

type Dit<K extends Vue["t"]> = Extract<Vue, { t: K }>;
type Enfants = (Node | string | null | false)[];
const PHOTOS = import.meta.glob("./images/*-jour.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const photo = (q: string) => PHOTOS[`./images/${q}-jour.webp`] ?? "";
const MOTS: Record<Demande, string> = { yeux: "Vos yeux", dents: "Vos dents", mains: "Vos mains", souffle: "Soufflez", coeur: "Votre cœur", recit: "Racontez" };
const mil = (x: number) => Math.round(x * 100) / 100;
export const noir = (k: Main, v: Dit<"noir">): Enfants => {
  const p = k.el("p", {}, v.mot);
  k.suivre((q) => q.t === "noir" && (p.textContent = q.mot));
  return [k.el("div", { class: "veille" }, p), v.passe ? k.el("button", { class: "petit", onclick: (e: Event) => ((e.target as HTMLElement).style.opacity = ".3", k.dis({ r: "passe" })) }, "Passer") : null];
};
/** The two of you must want the same thing. */
function porte(k: Main, v: Dit<"judas">) {
  const b = (x: "ouvre" | "ferme", mot: string) => k.el("button", { class: `battant ${x}`, onclick: () => (k.vibre(x === "ouvre" ? 24 : 12), k.dis({ r: "porte", v: x })) }, k.el("b", {}, mot), k.el("small", {}, ""));
  const A = b("ouvre", "Ouvrir"), B = b("ferme", "Laisser dehors"), pose = (q: Dit<"judas">) => {
    for (const [e, x] of [[A, "ouvre"], [B, "ferme"]] as const) {
      e.setAttribute("aria-pressed", String(q.vote === x)), e.classList.toggle("autre", q.autre === x);
      e.lastElementChild!.textContent = x === "ouvre" && q.plein ? "Plus de chaise" : q.vote === x && q.autre !== x ? "On attend l’autre" : q.autre === x ? "L’autre veut ça" : "";
      (e as HTMLButtonElement).disabled = !q.ouvert || (x === "ouvre" && q.plein);
    }
  };
  pose(v);
  return { pose, node: k.el("div", { class: "battants" }, A, B) };
}
function lampe(k: Main, v: Dit<"judas">): { node: Node; pose: (q: Dit<"judas">) => void } {
  let x = 0, y = -0.1, vx = 0, vy = 0, tenu = false, der = 0, sent = "";
  const z = k.el("div", { class: "pave oeilleton-nuit" }, k.toile((g, w, h, t) => {
    const s = `${mil(x)} ${mil(y)} ${tenu}`;
    if ((s !== sent && t - der > 0.045) || (tenu && t - der > 0.8)) (der = t), (sent = s), k.dis({ r: "torche", x: mil(x), y: mil(y), b: tenu });
    vx = lerp(vx, x, 0.4), (vy = lerp(vy, y, 0.4));
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 12;
    g.fillStyle = "#050507", g.fillRect(0, 0, w, h);
    g.save(), g.beginPath(), g.arc(cx, cy, R, 0, TAU), g.clip(), (g.fillStyle = "#0b0d13"), g.fillRect(0, 0, w, h);
    const X = cx + vx * R, Y = cy + vy * R, l = g.createRadialGradient(X, Y, 2, X, Y, R * 0.62), a = tenu ? 0.92 + 0.08 * sin(t * 31) : 0.07;
    l.addColorStop(0, `rgba(255,238,206,${a})`), l.addColorStop(0.35, `rgba(255,226,180,${0.42 * a})`), l.addColorStop(1, "rgba(255,220,170,0)"), (g.fillStyle = l), g.fillRect(0, 0, w, h);
    g.restore(), (g.strokeStyle = "#5b4520"), (g.lineWidth = 7), g.beginPath(), g.arc(cx, cy, R, 0, TAU), g.stroke(), (g.strokeStyle = "rgba(255,220,150,.3)"), (g.lineWidth = 1.5), g.beginPath(), g.arc(cx, cy, R + 3, 3.3, 5.1), g.stroke();
    if (!tenu) (g.fillStyle = `rgba(233,226,210,${0.5 + 0.2 * sin(t * 2)})`), (g.font = "italic 400 19px Georgia, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("Le doigt ici, c’est la lampe", cx, cy + R * 0.55);
  }, true));
  const va = (e: PointerEvent) => { const r = z.getBoundingClientRect(), R = Math.min(r.width, r.height) / 2 - 12, a = (e.clientX - r.left - r.width / 2) / R, b = (e.clientY - r.top - r.height / 2) / R, d = Math.max(1, hypot(a, b)); (x = clamp(a / d, -1, 1)), (y = clamp(b / d, -1, 1)); };
  z.addEventListener("pointerdown", (e) => { e.preventDefault(), (tenu = true), (der = 0), va(e), k.vibre(8); try { z.setPointerCapture(e.pointerId); } catch { /* Already gone. */ } });
  z.addEventListener("pointermove", (e) => tenu && va(e));
  for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) z.addEventListener(q, () => ((tenu = false), (der = 0)));
  const droit = k.el("p", { class: "droit" }, ""), l = (Object.keys(MOTS) as Demande[]).map((e) => k.el("button", { onclick: () => (k.vibre(10), k.dis({ r: "demande", e })) }, MOTS[e]));
  const pose = (q: Dit<"judas">) => {
    droit.textContent = q.droit > 1 ? `Encore ${q.droit} demandes` : q.droit ? "Encore une demande" : `Une demande de plus : ${q.cout}`;
    droit.classList.toggle("cher", !q.droit);
    (Object.keys(MOTS) as Demande[]).forEach((e, i) => { (l[i] as HTMLButtonElement).disabled = !q.ouvert || q.faites.includes(e); });
  };
  pose(v);
  return { pose, node: k.el("div", { class: "lampe-nuit" }, z, droit, k.el("div", { class: "demandes" }, ...l)) };
}
function carnet(k: Main, v: Dit<"judas">): { node: Node; pose: (q: Dit<"judas">) => void } {
  const notes = k.el("ol", { class: "notes" }), fiche = k.el("div", { class: "registre" });
  let vu = "", qui = "";
  const pose = (q: Dit<"judas">) => {
    const s = JSON.stringify(q.notes), f = JSON.stringify(q.fiche);
    if (s !== vu) (vu = s), notes.replaceChildren(...q.notes.map((n) => k.el("li", { class: `${n.barre ? "barre" : ""} ${n.neuf ? "neuf" : ""}` }, n.dit)));
    if (f !== qui) (qui = f), fiche.replaceChildren(...(q.fiche ? [k.el("img", { src: photo(q.fiche.qui), alt: "" }), k.el("div", {}, k.el("b", {}, q.fiche.nom), k.el("span", {}, `${q.fiche.age} ans, ${q.fiche.metier}`), k.el("span", {}, `Dernière fois : ${q.fiche.vu}`), q.fiche.cicatrice ? k.el("span", {}, `Cicatrice ${q.fiche.cicatrice}`) : null)] : [k.el("p", {}, "Registre : personne à ce nom, pour l’instant.")]));
  };
  pose(v);
  return { pose, node: k.el("div", { class: "carnet" }, k.el("h2", {}, "Ce qu’on sait d’eux"), notes, k.el("p", { class: "regle" }, "Un seul signe ne prouve rien."), fiche) };
}
export function judas(k: Main, v: Dit<"judas">): Enfants {
  const haut = v.role === "lampe" ? lampe(k, v) : carnet(k, v), bas = porte(k, v);
  k.suivre((q) => { if (q.t === "judas" && q.role === v.role) haut.pose(q), bas.pose(q); });
  return [haut.node, bas.node];
}
/** Seven in the morning. Everybody is at the table; count them. */
export function tablee(k: Main, v: Dit<"tablee">): Enfants {
  let vise = v.gens.find((x) => x.la)?.qui ?? "";
  const notes = k.el("ol", { class: "notes courtes" }), gens = k.el("div", { class: "tablee" }), droit = k.el("p", { class: "droit" }, ""), quoi = k.el("div", { class: "demandes" }), dehors = k.el("button", { class: "battant ferme" }, k.el("b", {}, ""), k.el("small", {}, "")), garde = k.el("button", { class: "battant ouvre", onclick: () => (k.vibre(12), k.dis({ r: "chasse", q: "" })) }, k.el("b", {}, "Garder tout le monde"), k.el("small", {}, ""));
  dehors.addEventListener("click", () => vise && (k.vibre([20, 60, 20]), k.dis({ r: "chasse", q: vise })));
  let q = v;
  const pose = () => {
    notes.replaceChildren(...q.notes.filter((n) => !n.barre).map((n) => k.el("li", {}, n.dit)));
    gens.replaceChildren(...q.gens.map((x) => { const b = k.el("button", { "aria-pressed": String(x.qui === vise), class: x.qui === q.autre ? "autre" : "", onclick: () => ((vise = x.qui), k.vibre(6), k.dis({ r: "vise", q: vise }), pose()) }, k.el("img", { src: photo(x.qui), alt: "" }), k.el("span", {}, x.nom)); (b as HTMLButtonElement).disabled = !x.la; return b; }));
    const nom = q.gens.find((x) => x.qui === vise)?.nom ?? "";
    droit.textContent = q.droit > 1 ? `Vous pouvez vérifier ${q.droit} choses` : q.droit ? "Une dernière vérification" : "Il faut décider";
    quoi.replaceChildren(...(["yeux", "dents", "mains", "coeur"] as const).map((e) => { const b = k.el("button", { onclick: () => (k.vibre(10), k.dis({ r: "demande", e, q: vise })) }, MOTS[e]); (b as HTMLButtonElement).disabled = !q.ouvert || !q.droit || !vise; return b; }));
    dehors.firstElementChild!.textContent = nom ? `Mettre ${nom} dehors` : "Mettre dehors", (dehors as HTMLButtonElement).disabled = !q.ouvert || !vise, (garde as HTMLButtonElement).disabled = !q.ouvert;
    dehors.setAttribute("aria-pressed", String(!!vise && q.vote === vise)), garde.setAttribute("aria-pressed", String(q.vote === "-"));
    dehors.classList.toggle("autre", !!vise && q.autre === vise), garde.classList.toggle("autre", q.autre === "-");
    dehors.lastElementChild!.textContent = vise && q.autre === vise ? "L’autre veut ça" : q.vote === vise && vise ? "On attend l’autre" : "", (garde.lastElementChild!.textContent = q.autre === "-" ? "L’autre veut ça" : q.vote === "-" ? "On attend l’autre" : "");
  };
  pose(), k.suivre((n) => { if (n.t === "tablee") (q = n), q.gens.some((x) => x.qui === vise && x.la) || (vise = q.gens.find((x) => x.la)?.qui ?? ""), pose(); });
  return [notes, gens, droit, quoi, k.el("div", { class: "battants" }, garde, dehors)];
}
/** The corridor: one of you has the legs, the other one the eyes; both can want to turn back. */
export function couloir(k: Main, v: Dit<"couloir">): Enfants {
  const demi = k.el("button", { class: "battant ferme demi", onclick: () => (k.vibre([14, 40, 14]), k.dis({ r: "tourne" })) }, k.el("b", {}, "Demi-tour"), k.el("small", {}, ""));
  const pose = (q: Dit<"couloir">) => {
    (demi as HTMLButtonElement).disabled = !q.ouvert, demi.setAttribute("aria-pressed", String(q.vote)), demi.classList.toggle("autre", q.autre);
    demi.firstElementChild!.textContent = q.retour ? "Se retourner" : "Demi-tour", (demi.lastElementChild!.textContent = q.vote ? "On attend l’autre" : q.autre ? "L’autre veut faire demi-tour" : "");
  };
  let haut: HTMLElement;
  if (v.role === "jambes") {
    let bas = false, d = 0;
    const m = k.el("button", { class: "marcher" }, k.toile((g, w, h, t) => {
      g.clearRect(0, 0, w, h), (d += bas ? 0.016 : 0);
      for (let i = 0; i < 4; i++) {
        const u = (d * 0.9 + i / 4) % 1, x = w / 2 + (i % 2 ? 1 : -1) * w * 0.11, y = h * (0.06 + u * 0.62), a = bas ? Math.sin(u * Math.PI) * 0.75 : i > 1 ? 0 : 0.34, z = Math.min(w, h) * 0.075;
        g.fillStyle = `rgba(233,226,210,${a})`, g.beginPath(), g.ellipse(x, bas ? y : h * 0.36 - i * h * 0.09, z * 0.55, z, 0, 0, TAU), g.ellipse(x, (bas ? y : h * 0.36 - i * h * 0.09) + z * 1.5, z * 0.38, z * 0.42, 0, 0, TAU), g.fill();
      }
      void t;
    }, true), k.el("b", {}, "Marcher"), k.el("small", {}, "Le doigt appuyé"));
    const va = (b: boolean) => { if (b === bas) return; (bas = b), m.classList.toggle("bas", b), b && k.vibre(10), k.dis({ r: "marche", b }); };
    m.addEventListener("pointerdown", (e) => { e.preventDefault(), va(true); try { m.setPointerCapture(e.pointerId); } catch { /* Already gone. */ } });
    for (const q of ["pointerup", "pointercancel", "lostpointercapture", "contextmenu"]) m.addEventListener(q, () => va(false));
    haut = m;
  } else {
    let x = 0, y = 0, bx = 0, by = 0, px = 0, py = 0, tenu = false, leve = 0, der = 0, dit = "";
    haut = k.el("div", { class: "pave oeilleton-nuit" }, k.toile((g, w, h, t) => {
      // Left alone, the eyes come back to the middle.
      if (!tenu && t - leve > 1) (x = lerp(x, 0, 0.07)), (y = lerp(y, 0, 0.07));
      const s = `${mil(x)} ${mil(y)}`;
      if (s !== dit && t - der > 0.045) (der = t), (dit = s), k.dis({ r: "torche", x: mil(x), y: mil(y), b: tenu });
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4;
      g.fillStyle = "#050507", g.fillRect(0, 0, w, h), (g.strokeStyle = "rgba(233,226,210,.25)"), (g.lineWidth = 2);
      const L = Math.min(w * 0.44, h * 0.7);
      g.save(), g.beginPath(), g.moveTo(cx - L, cy), g.quadraticCurveTo(cx, cy - L * 0.98, cx + L, cy), g.quadraticCurveTo(cx, cy + L * 0.98, cx - L, cy), g.clip(), (g.fillStyle = "#cfc6b2"), g.fillRect(0, 0, w, h);
      const X = cx + x * L * 0.52, Y = cy - y * L * 0.2, r = R * 0.52, i = g.createRadialGradient(X, Y, r * 0.2, X, Y, r);
      i.addColorStop(0, "#1b1612"), i.addColorStop(0.42, "#1b1612"), i.addColorStop(0.46, "#6d5a36"), i.addColorStop(0.92, "#3c3524"), i.addColorStop(1, "#17130d"), (g.fillStyle = i), g.beginPath(), g.arc(X, Y, r, 0, TAU), g.fill();
      (g.fillStyle = "rgba(255,255,255,.75)"), g.beginPath(), g.arc(X - r * 0.28, Y - r * 0.3, r * 0.12, 0, TAU), g.fill();
      const o = g.createLinearGradient(0, cy - L * 0.5, 0, cy + L * 0.5); o.addColorStop(0, "rgba(0,0,0,.72)"), o.addColorStop(0.4, "rgba(0,0,0,.05)"), o.addColorStop(1, "rgba(0,0,0,.4)"), (g.fillStyle = o), g.fillRect(0, 0, w, h), g.restore();
      if (!tenu) (g.fillStyle = `rgba(233,226,210,${0.5 + 0.2 * sin(t * 2)})`), (g.font = "italic 400 19px Georgia, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("Glissez pour regarder autour", cx, h - 26);
      leve = tenu ? t : leve;
    }, true));
    haut.addEventListener("pointerdown", (e) => { e.preventDefault(), (tenu = true), (px = e.clientX), (py = e.clientY), (bx = x), (by = y); try { haut.setPointerCapture(e.pointerId); } catch { /* Already gone. */ } });
    haut.addEventListener("pointermove", (e) => { if (tenu) (x = clamp(bx + (e.clientX - px) / (haut.clientWidth * 0.42), -1, 1)), (y = clamp(by - (e.clientY - py) / (haut.clientHeight * 0.42), -1, 1)); });
    for (const q of ["pointerup", "pointercancel", "lostpointercapture"]) haut.addEventListener(q, () => (tenu = false));
  }
  pose(v), k.suivre((q) => { if (q.t === "couloir" && q.role === v.role) pose(q); });
  return [haut, k.el("div", { class: "battants un" }, demi)];
}
/** One window lit, at the end of a road. */
export function maisonnette(g: CanvasRenderingContext2D, w: number, h: number) {
  const u = Math.min(w, h) / 100, X = w / 2, Y = h * 0.62;
  g.save(), g.translate(X, Y), g.scale(u, u), (g.fillStyle = "#0a0c12"), g.beginPath(), g.arc(0, -12, 47, 0, TAU), g.fill();
  (g.fillStyle = "#1a2030"), g.beginPath(), g.arc(0, -12, 47, 0.35, Math.PI - 0.35), g.fill(), (g.fillStyle = "#05060a"), g.beginPath(), g.moveTo(-24, 18), g.lineTo(-24, -12), g.lineTo(-29, -12), g.lineTo(0, -36), g.lineTo(29, -12), g.lineTo(24, -12), g.lineTo(24, 18), g.fill();
  (g.fillStyle = "#ffc46a"), g.fillRect(5, -7, 11, 12), (g.fillStyle = "#05060a"), g.fillRect(10, -7, 1.4, 12), g.fillRect(5, -1.6, 11, 1.4), (g.fillStyle = "#2a1c12"), g.fillRect(-16, -8, 12, 26), (g.fillStyle = "#ffc46a"), g.beginPath(), g.arc(-10, -1, 1.1, 0, TAU), g.fill(), g.restore();
}
