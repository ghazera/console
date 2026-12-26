// The page in your hand. It shows what the wall asks for, and answers with a finger or a gesture.
import "@fontsource/shrikhand";
import "@fontsource-variable/archivo";
import "./tel.css";
import { Capteurs } from "./capteurs";
import { Fil, kept, secret } from "./fil";
import { dessineMode, NOMS } from "./modes";
import { bouteille, embleme, traits, type Trait } from "./objets";
import { box, clamp, type G } from "./pinceau";
import { tete } from "./tetes";
import { TETES, type Mode, type Tete } from "./textes";
import { ENCRES, type Ordre, type Reponse, type Vue } from "./vues";

type Sans<T> = T extends unknown ? Omit<T, "n"> : never;
const racine = document.getElementById("tel")!, salle = location.hash.slice(1).match(/^[A-Za-z0-9]{8,40}/)?.[0] ?? kept("soiree.ma-salle") ?? "", jeton = kept(`soiree.jeton.${salle}`, () => secret(24)) ?? secret(24);
if (salle) try {
  localStorage.setItem("soiree.ma-salle", salle);
} catch {
  // A private window: the address is enough.
}
const sens = new Capteurs();
let n = -1, vue: Vue | null = null, moi: Tete | null = null, mur = false, relie = false, code = 0, fin = 0, stop: (() => void)[] = [];
const fil = salle ? new Fil(`salle=${salle}&jeton=${jeton}`, (m) => {
  if (m === "!+" || m === "!-") {
    mur = m === "!+";
    if (mur && sens.ok !== null) dis({ r: "capteurs", ok: sens.ok });
    return voile();
  }
  recois(JSON.parse(m));
}, (on, c) => {
  relie = on;
  code = c;
  if (!on) mur = false;
  voile();
}) : null;
const dis = (r: Sans<Reponse>) => fil?.say(JSON.stringify({ ...r, n }));

// --- Small things ------------------------------------------------------------------------------
type Enfant = Node | string | null | false | undefined;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...kids: Enfant[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v as EventListener);
    else if (k === "class") e.className = v as string;
    else e.setAttribute(k, v === true ? "" : String(v));
  }
  // French keeps its marks with the word before.
  e.append(...kids.filter((x): x is Node | string => !!x).map((x) => (typeof x === "string" ? x.replace(/ ([?!:;»])/g, "\u00a0$1") : x)));
  return e;
}
const maj = (s: string) => s[0].toUpperCase() + s.slice(1);
/** A canvas that knows its size, drawn once or again and again. */
function toile(draw: (g: G, w: number, h: number, t: number) => void, live = false, cls = "") {
  const c = el("canvas", { class: cls }), g = c.getContext("2d")!, t0 = performance.now();
  let id = 0;
  const frame = () => {
    const k = Math.min(3, devicePixelRatio), w = c.clientWidth, h = c.clientHeight;
    if (w && (c.width !== Math.round(w * k) || c.height !== Math.round(h * k))) (c.width = Math.round(w * k)), (c.height = Math.round(h * k));
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    if (w) draw(g, w, h, (performance.now() - t0) / 1000);
    if (live) id = requestAnimationFrame(frame);
  };
  id = requestAnimationFrame(frame);
  stop.push(() => cancelAnimationFrame(id));
  return c;
}
let audio: AudioContext | null = null;
/** iPhones do not let a page vibrate: a small sound instead. */
function bip(f: number, d = 0.09, type: OscillatorType = "triangle", to = f) {
  if (!audio || audio.state !== "running") return;
  const o = audio.createOscillator(), a = audio.createGain(), t = audio.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(0.16, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(a);
  a.connect(audio.destination);
  o.start();
  o.stop(t + d + 0.02);
}
const vibre = (p: number | number[]) => void navigator.vibrate?.(p);
function eclair(color: string) {
  const e = el("div", { class: "eclair" });
  e.style.background = color;
  document.body.append(e);
  setTimeout(() => e.remove(), 520);
}
// The first tap opens everything a page may only ask for in a tap.
let lock: { released: boolean } | null = null;
const veille = () => {
  if (document.hidden || (lock && !lock.released)) return;
  void (navigator as { wakeLock?: { request(k: "screen"): Promise<{ released: boolean }> } }).wakeLock?.request("screen").then((l) => (lock = l), () => 0);
};
document.addEventListener("click", () => {
  sens.demande();
  veille();
  audio ??= new AudioContext();
  if (audio.state !== "running") void audio.resume();
}, true);
document.addEventListener("visibilitychange", veille);
sens.change = (ok) => {
  dis({ r: "capteurs", ok });
  // What was drawn for hands that feel is drawn again for hands that touch.
  if (vue && ["calme", "trinque", "secoue", "penche"].includes(vue.t)) montre(vue);
};

// --- Orders ------------------------------------------------------------------------------------
const images: string[] = [];
let photo = "";
function recois(o: Ordre) {
  if ("signe" in o) {
    const good = o.signe !== "non";
    eclair(good ? "#2ec4a6" : "#ff3355");
    vibre(good ? 60 : [40, 60, 40]);
    if (good) bip(660, 0.1), setTimeout(() => bip(990, 0.16), 90);
    else bip(220, 0.25, "square", 110);
    return;
  }
  if ("image" in o) {
    images[o.k] = o.image;
    if (images.filter(Boolean).length === o.sur) {
      photo = images.join("");
      images.length = 0;
      if (vue?.t === "fin" && /^data:image\/jpeg;base64,/.test(photo)) montre(vue);
    }
    return;
  }
  document.body.dataset.ton = o.ton;
  moi = o.qui ?? moi;
  const same = o.n === n && vue?.t === o.v.t;
  n = o.n;
  if (!same && "reste" in o.v) fin = performance.now() + o.v.reste * 1000;
  // Something said again after a broken thread must not wipe out a drawing.
  if (same && GARDE.has(o.v.t)) return void (vue = o.v);
  vue = o.v;
  montre(o.v);
}
const GARDE = new Set<Vue["t"]>(["dessin", "ecrit", "pouce", "penche", "secoue", "calme"]);
function voile() {
  document.querySelector(".voile")?.remove();
  if (salle && relie && mur) return;
  const [a, b] = !salle ? ["Visez le mur", "Le carré affiché par le vidéoprojecteur ouvre cette page au bon endroit."] : code === 4409 ? ["Ouvert ailleurs", "Cette page est déjà ouverte dans un autre onglet."] : code === 4404 || (relie && !mur) ? ["Le mur est éteint", "Rallumez-le : on reprend où vous étiez."] : code === 4429 ? ["C’est complet", "Réessayez dans un instant."] : ["On se connecte…", ""];
  racine.after(el("div", { class: "voile" }, el("h1", {}, a), b && el("p", {}, b), code === 4409 && el("button", { class: "gros", onclick: () => location.reload() }, "Jouer ici")));
}
function menu() {
  const v = el("div", { class: "voile" }, el("h2", {}, "Arrêter la soirée ?"), el("p", {}, "La partie en cours sera oubliée."), el("button", { class: "gros", onclick: () => v.remove() }, "On continue"), el("button", { class: "petit", onclick: () => (dis({ r: "quitte" }), v.remove()) }, "Tout arrêter"));
  document.body.append(v);
}
function montre(v: Vue) {
  stop.forEach((f) => f());
  stop = [];
  sens.choc = sens.secoue = null;
  const temps = el("span", { class: "temps" });
  if ("reste" in v && v.reste > 0) {
    const tick = () => {
      const s = Math.max(0, Math.ceil((fin - performance.now()) / 1000));
      temps.textContent = String(s);
      temps.classList.toggle("court", s < 6);
    };
    tick();
    const id = setInterval(tick, 250);
    stop.push(() => clearInterval(id));
  }
  document.body.classList.toggle("nuit", v.t === "calme" && sens.ok !== false);
  racine.replaceChildren(
    el("header", { class: "tete" }, moi && toile((g, w) => tete(g, moi!, w / 2, w / 2, w / 2, { t: 3.3, joie: 0.6 })), temps, v.t !== "tete" && v.t !== "attente" && el("button", { class: "plus", "aria-label": "Menu", onclick: menu }, "⋯")),
    el("section", { class: `vue v-${v.t}` }, ...vues[v.t](v as never)),
  );
}
const milieu = (...kids: Enfant[]) => el("div", { class: "milieu" }, ...kids);
const gros = (text: string, act: () => void, cls = "") => el("button", { class: `gros ${cls}`, onclick: act }, text);
const petit = (text: string, act: () => void) => el("button", { class: "petit", onclick: act }, text);
const passe = () => dis({ r: "passe" });

// --- One screen for each request ---------------------------------------------------------------
const vues: { [K in Vue["t"]]: (v: Extract<Vue, { t: K }>) => Enfant[] } = {
  attente: (v) => [milieu(moi && toile((g, w, _, t) => tete(g, moi!, w / 2, w / 2, w / 2, { t, joie: 0.9 }), true, "embleme"), el("h2", {}, v.mot))],
  tete: (v) => [
    el("h1", {}, "Qui êtes-vous ?"),
    el("div", { class: "tetes" }, ...TETES.map((t) => el("button", { disabled: v.prises.includes(t.id), onclick: () => dis({ r: "tete", id: t.id }) }, toile((g, w, _, u) => tete(g, t.id, w / 2, w / 2, w / 2, { t: u, joie: 0.6 }), true), el("span", {}, maj(t.nom))))),
    el("small", {}, "Le téléphone va demander s’il peut sentir vos mouvements : dites oui, le jeu s’en sert."),
  ],
  reglages: (v) => [
    el("h2", {}, "Ce soir, c’est…"),
    el("div", { class: "modes" }, ...(["verre", "nuage", "eau"] as Mode[]).map((m) => el("button", { "aria-pressed": String(v.mode === m), onclick: () => dis({ r: "regle", mode: m }) }, toile((g, w) => dessineMode(g, m, w / 2, w / 2, w * 0.42, 0.4)), NOMS[m][0]))),
    el("div", { class: "rang" }, ...([[5, "Courte"], [8, "Moyenne"], [12, "Longue"]] as const).map(([d, s]) => el("button", { "aria-pressed": String(v.duree === d), onclick: () => dis({ r: "regle", duree: d }) }, s))),
    el("button", { class: "epice", "aria-pressed": String(v.epice), onclick: () => dis({ r: "regle", epice: !v.epice }) }, "Un peu épicé", el("i")),
    milieu(el("small", {}, v.mode === "eau" ? "Aucun alcool, aucun joint : seulement des gages." : "Réservé aux majeurs. Chaque gorgée, chaque taffe peut être échangée contre un gage.")),
    gros(v.prets[v.moi] ? (v.prets[1 - v.moi] ? "C’est parti !" : "On attend l’autre…") : "On est prêts", () => dis({ r: "regle", pret: !v.prets[v.moi] }), v.prets[v.moi] ? "vert enfonce" : ""),
  ],
  pret: (v) => [
    milieu(toile((g, w, h, t) => embleme(g, v.ronde, w / 2, h / 2, w * 0.4, t), true, "embleme"), el("h1", {}, v.titre), el("p", {}, v.regle)),
    gros(v.fait ? "On attend l’autre…" : "Prêt !", () => !v.fait && dis({ r: "ok" }), v.fait ? "vert enfonce" : ""),
    v.fait ? null : petit("Une autre épreuve", passe),
  ],
  choix: (v) => {
    const done = v.pris !== undefined;
    return [el("h2", {}, v.dit), el("div", { class: `choix ${done ? "fini" : ""}` }, ...v.options.map((o, i) => el("button", { class: v.pris === i ? "pris" : v.oui ? (i ? "rose" : "vert") : "", onclick: () => !done && dis({ r: "choix", i }) }, v.tetes?.[i] && toile((g, w) => tete(g, v.tetes![i], w / 2, w / 2, w / 2, { t: 3.3, joie: 0.8 })), o)))];
  },
  penche: (v) => {
    let y = 0, held = false, zero = sens.penche, sent = 0;
    const area = el("div", { class: "rail" }), gauche = v.cote === "gauche", touch = (e: PointerEvent) => {
      const b = area.getBoundingClientRect();
      y = clamp(1 - ((e.clientY - b.top) / b.height) * 2, -1, 1) * 1.15;
      held = true;
    };
    area.append(toile((g, w, h) => {
      if (!held && sens.ok) y = clamp((sens.penche - zero) / 26, -1, 1);
      y = clamp(y, -1, 1);
      const now = performance.now();
      if (now - sent > 50) (sent = now), dis({ r: "penche", y: Math.round(y * 1000) / 1000 });
      const at = h / 2 - y * h * 0.38, x = gauche ? w * 0.32 : w * 0.68;
      g.strokeStyle = "rgba(255,255,255,.14)";
      g.lineWidth = 6;
      g.lineCap = "round";
      g.setLineDash([2, 16]);
      g.beginPath();
      g.moveTo(x, h * 0.1);
      g.lineTo(x, h * 0.9);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = "#ffc94d";
      g.lineWidth = 16;
      g.beginPath();
      g.moveTo(x, at + 14);
      g.lineTo(gauche ? w + 40 : -40, h / 2 + 14 - y * h * 0.1);
      g.stroke();
      if (moi) tete(g, moi, x, at, Math.min(58, w * 0.16), { t: now / 1000, joie: 0.5 });
    }, true));
    area.addEventListener("pointerdown", (e) => (area.setPointerCapture(e.pointerId), touch(e)));
    area.addEventListener("pointermove", (e) => held && touch(e));
    for (const k of ["pointerup", "pointercancel"]) area.addEventListener(k, () => (held = false));
    return [el("h2", {}, `Côté ${gauche ? "gauche" : "droit"} du plateau`), area, sens.ok ? petit("Remettre à plat", () => (zero = sens.penche)) : el("p", { style: "text-align:center" }, "Glissez le doigt pour monter ou descendre")];
  },
  calme: (v) => {
    if (sens.ok !== false) {
      const id = setInterval(() => dis({ r: "bouge", e: Math.round(sens.lis() * 100) / 100 }), 120);
      stop.push(() => clearInterval(id));
      return [milieu(el("h2", {}, v.mot), el("small", {}, "Pensez à couper la luminosité."))];
    }
    return [milieu(el("h1", {}, "Pas un sourire"), el("p", {}, "Ce téléphone ne sent pas les mouvements. Soyez honnête.")), gros("J’ai ri", () => dis({ r: "bouge", e: 3 }), "rose")];
  },
  carte: (v) => [milieu(el("p", {}, "Mimez, sans un bruit"), el("h1", {}, maj(v.mot))), gros("Trouvé !", () => dis({ r: "carte", ok: true }), "vert"), petit("Passer", () => dis({ r: "carte", ok: false }))],
  dessin: (v) => dessin(v),
  ecrit: (v) => {
    const t = el("textarea", { maxlength: 140, rows: 3, placeholder: "…", enterkeyhint: "done" });
    return [el("h2", {}, v.dit.replace(/\.\.\.$/, "…")), t, gros("Envoyer", () => t.value.trim() && (t.blur(), dis({ r: "ecrit", mot: t.value })), "rose"), el("small", {}, "Ce sera affiché sur le mur, en très grand.")];
  },
  pouce: () => {
    const z = el("div", { class: "pouce" }, el("span", {}, "Les yeux sur la lune")), set = (bas: boolean) => {
      z.classList.toggle("bas", bas);
      dis({ r: "pouce", bas });
    };
    z.addEventListener("pointerdown", (e) => (z.setPointerCapture(e.pointerId), set(true)));
    for (const k of ["pointerup", "pointercancel"]) z.addEventListener(k, () => set(false));
    return [z];
  },
  bouteilles: (v) => [
    el("div", { class: "tour" }, `Verre ${v.tour}`),
    el("div", { class: "bouteilles" }, ...v.rang.map((b, i) => el("button", { "aria-label": `${b.couleur}, ${b.forme}, ${b.signe}`, onclick: () => dis({ r: "verse", i }) }, toile((g, w, h) => bouteille(g, b, w / 2, h - 14, Math.min(h - 34, w * 1.15))), el("b", {}, String(i + 1))))),
    el("p", { style: "text-align:center" }, "Décrivez-les, puis touchez la bonne."),
  ],
  livre: (v) => [
    el("div", { class: "tour" }, `Verre ${v.tour}`),
    milieu(el("ol", {}, ...v.regles.map((r) => {
      const [a, b] = r.split(" : ");
      return el("li", {}, `${a} : `, el("b", {}, b));
    }))),
    el("p", { style: "text-align:center" }, "La première phrase vraie donne la bouteille à verser."),
  ],
  secoue: () => {
    let k = 0;
    const bar = el("i"), hit = () => {
      k = Math.min(10, k + 1);
      bar.style.width = `${k * 10}%`;
      vibre(25);
      dis({ r: "secoue" });
    };
    sens.secoue = hit;
    const zone = milieu(el("h1", { class: "tremble" }, sens.ok === false ? "Tapotez !" : "Secouez !"), el("div", { class: "jauge" }, bar));
    zone.addEventListener("pointerdown", hit);
    return [zone];
  },
  camp: (v) => [milieu(el("p", {}, v.parle ? "Défendez, haut et fort" : v.reste ? "Écoutez. Ou faites semblant." : "Votre camp"), el("h1", {}, v.camp)), v.parle && petit("J’ai fini", () => dis({ r: "ok" }))],
  peine: (v) => [milieu(el("h1", {}, v.mot), el("p", {}, "Si le cœur vous en dit. Personne ne juge.")), gros("Avec plaisir", () => dis({ r: "peine", oui: true }), "vert"), gros(v.non, () => dis({ r: "peine", oui: false }))],
  trinque: (v) => {
    const hit = () => {
      vibre(50);
      bip(1900, 0.5, "sine", 1850);
      bip(2730, 0.4, "sine", 2700);
      dis({ r: "toc" });
    };
    sens.choc = hit;
    return [milieu(el("h1", {}, "Trinquez !"), el("p", {}, sens.ok === false ? "Appuyez tous les deux en même temps." : "Une gorgée, puis cognez doucement vos téléphones. Ou appuyez ensemble.")), gros("Tchin !", hit), petit(v.non, passe)];
  },
  mur: (v) => [milieu(moi && toile((g, w, _, t) => tete(g, moi!, w / 2, w / 2, w / 2, { t, joie: 0.6, oeil: Math.sin(t * 0.7) }), true, "embleme petite"), el("h1", {}, v.mot)), v.ok && gros(v.ok, () => dis({ r: "ok" }), "vert"), v.non && petit(v.non, passe)],
  fin: () => [
    el("h2", {}, "Votre nuit"),
    milieu(photo ? el("img", { class: "affiche", src: photo, alt: "L’affiche de votre soirée" }) : el("p", {}, "L’affiche arrive…"), el("small", {}, photo ? "Restez appuyé sur l’image pour la garder." : "")),
    el("p", { style: "text-align:center" }, "Personne ne conduit ce soir."),
    gros("Une autre partie", () => dis({ r: "ok" })),
  ],
};
/** Paper, eight pens, two sizes. What is drawn leaves in small bits, for the wall to follow. */
function dessin(v: Extract<Vue, { t: "dessin" }>): Enfant[] {
  const list: Trait[] = [], all = v.part === "tout";
  let c = 0, w = 14, cur: Trait | null = null, wait: number[] = [];
  const send = (f: boolean) => {
    if (!cur || (!wait.length && !f)) return;
    dis({ r: "trait", c: cur.c, w: cur.w, p: wait, f });
    wait = [];
  }, id = setInterval(() => send(false), 60);
  stop.push(() => (send(true), clearInterval(id)));
  const page = el("div", { class: `papier ${v.part}` }), at = (e: PointerEvent) => {
    const b = page.getBoundingClientRect();
    return [Math.round(((e.clientX - b.left) / b.width) * 1000), Math.round(((e.clientY - b.top) / b.height) * 1000)];
  };
  page.style.aspectRatio = all ? "4 / 3" : "8 / 5";
  page.append(toile((g, W, H) => traits(g, list, 0, 0, W, H), true));
  page.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    page.setPointerCapture(e.pointerId);
    cur = { c, w: c === 7 ? w * 2.4 : w, p: at(e) };
    wait = [...cur.p];
    list.push(cur);
  });
  page.addEventListener("pointermove", (e) => {
    if (!cur || !e.isPrimary) return;
    const p = at(e), l = cur.p.length;
    if (Math.hypot(p[0] - cur.p[l - 2], p[1] - cur.p[l - 1]) < 5) return;
    cur.p.push(...p);
    wait.push(...p);
  });
  for (const k of ["pointerup", "pointercancel"]) page.addEventListener(k, () => (send(true), (cur = null)));
  const pens = el("div", { class: "encres" }, ...ENCRES.map((ink, i) => {
    const b = el("button", { "aria-label": i === 7 ? "Gomme" : `Encre ${i + 1}`, "aria-pressed": String(i === c), onclick: () => ((c = i), pens.querySelectorAll("button").forEach((x, k) => x.setAttribute("aria-pressed", String(k === i)))) }, i === 7 && toile((g, s) => {
      g.fillStyle = "#ff7d9f";
      box(g, s * 0.24, s * 0.34, s * 0.52, s * 0.32, 4);
      g.fill();
    }));
    b.style.background = ink;
    return b;
  })), efface = () => {
    list.length = 0;
    cur = null;
    dis({ r: "efface" });
  }, sizes = el("div", { class: "rang" }, ...([[7, "Fin"], [14, "Moyen"], [34, "Gros"]] as const).map(([q, s]) => el("button", { "aria-pressed": String(q === w), onclick: (e: Event) => ((w = q), sizes.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === e.currentTarget)))) }, s)), el("button", { onclick: (e: Event) => (e.stopPropagation(), efface()) }, "Effacer"));
  return [
    el("h2", { style: "text-align:center" }, maj(v.mot)),
    page,
    pens,
    sizes,
    el("div", { style: "flex:1" }),
    all ? el("div", { class: "deux" }, el("button", { class: "gros rose", onclick: () => dis({ r: "carte", ok: false }) }, "Passer"), el("button", { class: "gros vert", onclick: () => dis({ r: "carte", ok: true }) }, "Trouvé !")) : gros("Fini", () => dis({ r: "ok" }), "vert"),
  ];
}
voile();
