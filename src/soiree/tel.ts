// The page in your hand. It shows what the wall asks for, and answers with a finger or a gesture.
import "@fontsource/shrikhand";
import "@fontsource-variable/archivo";
import "./tel.css";
import { Capteurs } from "./capteurs";
import { Fil, kept, secret } from "./fil";
import { dessineMode, NOMS } from "./modes";
import { adresse, lisLien, MAX_CLIPS, type Clip } from "./clips";
import { OVALE } from "./corps";
import { pas } from "./dedale";
import { ecoute, regarde } from "./sens";
import { prepare } from "./vision";
import { panier } from "./panier";
import { gazette, mallette, type Main } from "./mallette";
import { broche, cartes, lance, levier, lifting, ordre, saute } from "./manettes";
import { boites, colle, degaine, envoi, patate, vole } from "./gants";
import { gobelet, joint, unite } from "./mises";
import { bouteille, coussinPeteur, embleme, traits, type Trait } from "./objets";
import { box, clamp, disc, type G } from "./pinceau";
import { tete } from "./tetes";
import { TETES, type Mode, type Tete } from "./textes";
import { ENCRES, type Ordre, type Reponse, type Vue } from "./vues";

type Sans<T> = T extends unknown ? Omit<T, "n"> : never;
// An application on the home screen may start with an empty memory: a cookie travels better than the rest.
const vieux = /(?:^|; )soiree=([A-Za-z0-9]{8,40})\.([A-Za-z0-9]{8,40})/.exec(document.cookie) ?? [];
const racine = document.getElementById("tel")!, salle = location.hash.slice(1).match(/^[A-Za-z0-9]{8,40}/)?.[0] ?? kept("soiree.ma-salle") ?? vieux[1] ?? "", jeton = kept(`soiree.jeton.${salle}`, () => (salle === vieux[1] ? vieux[2] : secret(24))) ?? secret(24);
if (salle) try {
  document.cookie = `soiree=${salle}.${jeton};path=/soiree/;max-age=15552000;samesite=strict${location.protocol === "https:" ? ";secure" : ""}`;
  localStorage.setItem("soiree.ma-salle", salle);
} catch {
  // A private window: the address is enough.
}
const sens = new Capteurs();
let n = -1, vue: Vue | null = null, moi: Tete | null = null, mur = false, relie = false, code = 0, fin = 0, stop: (() => void)[] = [], suite: ((v: Vue) => void) | null = null;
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
  // A mark never starts a line. The unbreakable space of the title font is far too wide: the word holds it instead.
  for (const x of kids) if (typeof x === "string") x.split(/(\S+ [?!:;»])/).forEach((bit, i) => bit && e.append(i % 2 ? Object.assign(document.createElement("nobr"), { textContent: bit }) : bit));
  else if (x) e.append(x);
  return e;
}
const maj = (s: string) => s[0].toUpperCase() + s.slice(1);
/** A canvas that knows its size, drawn once or again and again. */
function toile(draw: (g: G, w: number, h: number, t: number) => void, live = false, cls = "") {
  const c = el("canvas", { class: cls }), g = c.getContext("2d")!, t0 = performance.now();
  let id = 0, la = false;
  const frame = () => {
    // Taken off the page, it rests: tabs come and go.
    if (!c.isConnected && la) return;
    la = c.isConnected;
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
/** A very small wind, for a very small loudspeaker. */
function pet(long?: number) {
  if (!audio || audio.state !== "running") return;
  const t = audio.currentTime, d = long ?? 0.16 + Math.random() * 0.2, f = 90 + Math.random() * 90, o = audio.createOscillator(), w = audio.createOscillator(), k = audio.createGain(), a = audio.createGain(), l = audio.createBiquadFilter();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(f, t);
  o.frequency.linearRampToValueAtTime(f * (0.7 + Math.random() * 0.8), t + d);
  w.frequency.value = 27;
  k.gain.value = 24;
  w.connect(k);
  k.connect(o.frequency);
  l.frequency.value = 1500;
  a.gain.setValueAtTime(0.24, t);
  a.gain.linearRampToValueAtTime(0.001, t + d);
  o.connect(l);
  l.connect(a);
  a.connect(audio.destination);
  for (const x of [o, w]) x.start(), x.stop(t + d);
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
  if (vue && ["calme", "trinque", "secoue", "penche", "danse"].includes(vue.t)) montre(vue);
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
  if ("prepare" in o) return void prepare(o.prepare);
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
  if ((!same || SUIVIES.has(o.v.t)) && "reste" in o.v) fin = performance.now() + o.v.reste * 1000;
  // Something said again after a broken thread must not wipe out a drawing.
  if (same && GARDE.has(o.v.t)) return (vue = o.v), suite?.(o.v);
  vue = o.v;
  montre(o.v);
}
const GARDE = new Set<Vue["t"]>(["dessin", "ecrit", "pouce", "penche", "secoue", "calme", "plan", "fleches", "danse", "prout", "nombre", "photo", "bombe", "journal", "siege", "oeil", "micro", "cartes", "lifting", "ordre", "degaine", "colle"]);
/** A mistake costs time: their clock is set again each time. */
const SUIVIES = new Set<Vue["t"]>(["plan", "fleches", "bombe", "journal"]);
function voile() {
  document.querySelector(".voile:not(.feuille)")?.remove();
  if (salle && relie && mur) return;
  const [a, b] = !salle ? ["Visez le mur", "Le carré affiché par le vidéoprojecteur ouvre cette page au bon endroit."] : code === 4409 ? ["Ouvert ailleurs", "Cette page est déjà ouverte dans un autre onglet."] : code === 4404 || (relie && !mur) ? ["Le mur est éteint", "Rallumez-le : on reprend où vous étiez."] : code === 4429 ? ["C’est complet", "Réessayez dans un instant."] : ["On se connecte…", navigator.onLine ? "" : "Pas de réseau, pour l’instant."];
  racine.after(el("div", { class: "voile" }, el("h1", {}, a), b && el("p", {}, b), code === 4409 && el("button", { class: "gros", onclick: () => location.reload() }, "Jouer ici"), !salle && el("button", { class: "gros", onclick: vise }, "Viser"), code === 4404 && el("button", { class: "petit", onclick: vise }, "Viser un autre mur")));
}
/** The square on the wall, read from inside the application. */
function vise() {
  const film = el("video", {}), dit = el("small", {}, ""), v = el("div", { class: "voile feuille visee" }, el("h2", {}, "Visez le carré"), el("div", { class: "oeilleton" }, film), dit, el("button", { class: "petit", onclick: () => (stop?.(), v.remove()) }, "Retour"));
  let stop: (() => void) | null = null;
  document.body.append(v);
  void import("./visee").then((m) => m.vise(film, (text) => {
    const [, ou, la] = /^(https?:\/\/[^/]+)\/soiree\/t#([A-Za-z0-9]{8,40})$/.exec(text) ?? [];
    if (ou !== location.origin) return !(dit.textContent = "Ce carré-là mène ailleurs.");
    vibre(60);
    location.hash = la;
    location.reload();
    return true;
  })).then((f) => (v.isConnected ? (stop = f) : f()), () => (dit.textContent = "Il me faut l’appareil photo. Ou visez avec celui du téléphone."));
}
// --- On the home screen ------------------------------------------------------------------------
type Demande = Event & { prompt(): Promise<unknown> };
const pomme = "standalone" in navigator, posee = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || !!(navigator as { standalone?: boolean }).standalone;
let demande: Demande | null = null;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  demande = e as Demande;
});
// An iPhone keeps the address as it is, with the room in it, as long as no manifest says otherwise.
if (!pomme) document.head.append(el("link", { rel: "manifest", href: `${import.meta.env.BASE_URL}manette.json` }));
if (import.meta.env.PROD && "serviceWorker" in navigator) void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: `${import.meta.env.BASE_URL}t` }).catch(() => 0);
function pose() {
  if (demande) return void demande.prompt();
  const v = el("div", { class: "voile" }, el("img", { src: `${import.meta.env.BASE_URL}icone-192.png`, alt: "", class: "icone" }), el("h2", {}, "Marcel, à portée de pouce"), el("ol", { class: "etapes" }, el("li", {}, el("span", {}, pomme ? "Dans Safari : Partager" : "Le menu du navigateur"), pomme && partage()), el("li", {}, el("span", {}, pomme ? "Sur l’écran d’accueil" : "Installer l’application"))), el("button", { class: "gros", onclick: () => v.remove() }, "Compris"));
  document.body.append(v);
}
const partage = () => toile((g, w, h) => {
  g.strokeStyle = "#5cd6ff", (g.lineWidth = w * 0.08), (g.lineCap = g.lineJoin = "round");
  g.beginPath(), g.moveTo(w * 0.34, h * 0.4), g.lineTo(w * 0.2, h * 0.4), g.lineTo(w * 0.2, h * 0.9), g.lineTo(w * 0.8, h * 0.9), g.lineTo(w * 0.8, h * 0.4), g.lineTo(w * 0.66, h * 0.4), g.stroke();
  g.beginPath(), g.moveTo(w * 0.5, h * 0.64), g.lineTo(w * 0.5, h * 0.1), g.moveTo(w * 0.33, h * 0.26), g.lineTo(w * 0.5, h * 0.1), g.lineTo(w * 0.67, h * 0.26), g.stroke();
}, false, "partage");
function menu() {
  const v = el("div", { class: "voile" }, el("h2", {}, "Arrêter la soirée ?"), el("p", {}, "La partie en cours sera oubliée."), el("button", { class: "gros", onclick: () => v.remove() }, "On continue"), el("button", { class: "petit", onclick: () => (dis({ r: "quitte" }), v.remove()) }, "Tout arrêter"), !posee && el("button", { class: "petit", onclick: () => (v.remove(), pose()) }, "Installer l’appli"));
  document.body.append(v);
}
/** The list of clips, while it is open. */
let liste: ((l: Clip[]) => void) | null = null;
function nosClips(l: Clip[]) {
  const champ = el("input", { type: "url", placeholder: "Collez un lien", autocomplete: "off", enterkeyhint: "done" }), dit = el("small", {}, ""), rang = el("div", { class: "clips" }), v = el("div", { class: "voile feuille" }), ajoute = () => {
    if (!champ.value.trim()) return champ.focus();
    const c = lisLien(champ.value);
    if (typeof c === "string") return void (dit.textContent = c);
    dis({ r: "clip", lien: champ.value.slice(0, 400) });
    champ.value = "";
    champ.blur();
    dit.textContent = "Ajouté.";
  };
  champ.addEventListener("keydown", (e) => e.key === "Enter" && ajoute());
  liste = (all) => rang.replaceChildren(...all.map((c, i) => {
    const b = el("button", { "aria-label": `Enlever le clip ${i + 1}`, onclick: () => (dis({ r: "clip", ote: i }), (dit.textContent = "Enlevé.")) }, c.k === "y" ? el("img", { src: `https://i.ytimg.com/vi/${c.id}/mqdefault.jpg`, alt: "", referrerpolicy: "no-referrer" }) : el("span", {}, c.k === "w" ? "Twitch" : "TikTok"), el("b", {}, "✕"));
    b.dataset.lien = adresse(c);
    return b;
  }));
  liste(l);
  v.append(el("h2", {}, "Nos clips"), el("p", {}, "YouTube, Twitch ou TikTok. Ils passeront dans le zapping."), champ, el("button", { class: "gros vert", onclick: ajoute }, "Ajouter"), dit, rang, el("button", { class: "petit", onclick: () => ((liste = null), v.remove()) }, "Retour"));
  document.body.append(v);
}
function montre(v: Vue) {
  if (v.t === "reglages") liste?.(v.clips ?? []);
  else if (liste) (liste = null), document.querySelector(".feuille")?.remove();
  stop.forEach((f) => f());
  stop = [];
  suite = null;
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
  // A white screen is a lamp: faces are easier to see.
  document.body.classList.toggle("jour", v.t === "oeil");
  racine.replaceChildren(
    el("header", { class: "tete" }, moi && toile((g, w) => tete(g, moi!, w / 2, w / 2, w / 2, { t: 3.3, joie: 0.6 })), temps, v.t !== "tete" && v.t !== "attente" && el("button", { class: "plus", "aria-label": "Menu", onclick: menu }, "⋯")),
    el("section", { class: `vue v-${v.t}` }, ...vues[v.t](v as never)),
  );
}
const milieu = (...kids: Enfant[]) => el("div", { class: "milieu" }, ...kids);
const gros = (text: string, act: () => void, cls = "") => el("button", { class: `gros ${cls}`, onclick: act }, text);
const petit = (text: string, act: () => void) => el("button", { class: "petit", onclick: act }, text);
const passe = () => dis({ r: "passe" });
const main: Main = { el, toile, dis, moi: () => moi, bip, pet, vibre, son: () => audio, reste: () => Math.max(0, (fin - performance.now()) / 1000), suivre: (f) => (suite = f), fin: (f) => stop.push(f) };

// --- One screen for each request ---------------------------------------------------------------
const vues: { [K in Vue["t"]]: (v: Extract<Vue, { t: K }>) => Enfant[] } = {
  oeil: (v) => regarde(main, v),
  cartes: (v) => cartes(main, v),
  saute: () => saute(main),
  lifting: (v) => lifting(main, v),
  broche: () => broche(main),
  ordre: (v) => ordre(main, v, sens),
  levier: (v) => levier(main, v),
  lance: () => lance(main),
  degaine: (v) => degaine(main, v),
  colle: (v) => colle(main, v),
  vole: (v) => vole(main, v),
  boites: (v) => boites(main, v),
  patate: (v) => patate(main, v),
  envoi: (v) => envoi(main, v),
  micro: (v) => ecoute(main, v),
  attente: (v) => [milieu(moi && toile((g, w, _, t) => tete(g, moi!, w / 2, w / 2, w / 2, { t, joie: 0.9 }), true, "embleme"), el("h2", {}, v.mot))],
  tete: (v) => [
    el("h1", {}, "Qui êtes-vous ?"),
    el("div", { class: "tetes" }, ...TETES.map((t) => el("button", { disabled: v.prises.includes(t.id), onclick: () => dis({ r: "tete", id: t.id }) }, toile((g, w, _, u) => tete(g, t.id, w / 2, w / 2, w / 2, { t: u, joie: 0.6 }), true), el("span", {}, maj(t.nom))))),
    el("small", {}, "Le téléphone va demander s’il peut sentir vos mouvements : dites oui, le jeu s’en sert."),
    !posee && petit("Installer l’appli", pose),
  ],
  reglages: (v) => [
    el("h2", {}, "Ce soir, c’est…"),
    el("div", { class: "modes" }, ...(["verre", "nuage", "eau"] as Mode[]).map((m) => el("button", { "aria-pressed": String(v.mode === m), onclick: () => dis({ r: "regle", mode: m }) }, toile((g, w) => dessineMode(g, m, w / 2, w / 2, w * 0.42, 0.4)), NOMS[m][0]))),
    el("div", { class: "rang" }, ...([[5, "Courte"], [10, "Normale"], [16, "Longue"], [24, "Folle"]] as const).map(([d, s]) => el("button", { "aria-pressed": String(v.duree === d), onclick: () => dis({ r: "regle", duree: d }) }, el("b", {}, String(d)), s))),
    el("div", { class: "rang" }, ...([["marcel", "Contre", "Marcel"], ["melange", "Un peu", "des deux"], ["duel", "L’un contre", "l’autre"]] as const).map(([c, a, b]) => el("button", { class: "camp", "aria-pressed": String((v.camp ?? "melange") === c), onclick: () => dis({ r: "regle", camp: c }) }, el("span", {}, a), el("span", {}, b)))),
    el("button", { class: "epice", "aria-pressed": String(v.epice), onclick: () => dis({ r: "regle", epice: !v.epice }) }, "Un peu épicé", el("i")),
    el("button", { class: "epice", onclick: () => nosClips(v.clips ?? []) }, "Nos clips", el("em", {}, v.clips?.length ? `${v.clips.length} / ${MAX_CLIPS}` : "＋")),
    milieu(el("small", {}, v.mode === "eau" ? "Aucun alcool, aucun joint : seulement des gages." : "Réservé aux majeurs. Chaque gorgée, chaque taffe peut être échangée contre un gage.")),
    gros(v.prets[v.moi] ? (v.prets[1 - v.moi] ? "C’est parti !" : "On attend l’autre…") : "On est prêts", () => dis({ r: "regle", pret: !v.prets[v.moi] }), v.prets[v.moi] ? "vert enfonce" : ""),
  ],
  pret: (v) => [
    milieu(toile((g, w, h, t) => embleme(g, v.ronde, w / 2, h / 2, w * 0.4, t), true, "embleme"), el("h1", {}, v.titre), el("p", {}, v.regle), el("p", { class: "enjeu" }, v.enjeu)),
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
      return [milieu(el("h2", {}, v.mot), el("small", {}, "Pensez à couper la luminosité.")), v.non && petit(v.non, passe)];
    }
    return [milieu(el("h1", {}, "Pas un sourire"), el("p", {}, "Ce téléphone ne sent pas les mouvements. Soyez honnête.")), gros("J’ai ri", () => dis({ r: "bouge", e: 3 }), "rose"), v.non && petit(v.non, passe)];
  },
  carte: (v) => [milieu(el("p", {}, v.dit ?? "Mimez, sans un bruit"), el("h1", {}, maj(v.mot))), ...(v.seul ? [] : [gros("Trouvé !", () => dis({ r: "carte", ok: true }), "vert"), petit("Passer", () => dis({ r: "carte", ok: false }))])],
  prout: () => {
    let at = -9, n = 0;
    const z = el("button", { class: "prout", "aria-label": "Prout" }, toile((g, w, h, t) => {
      const v = performance.now() / 1000 - at, r = Math.min(w * 0.36, h * 0.3) * (1 - 0.22 * Math.max(0, 1 - v * 5)) * (1 + 0.02 * Math.sin(t * 3));
      for (let i = 0; i < 6 && v < 0.9; i++) {
        g.globalAlpha = (1 - v / 0.9) * 0.6;
        g.fillStyle = "#b6e052";
        disc(g, w / 2 + Math.cos(i * 1.3 + n) * v * w * 0.2, h * 0.5 + r * 1.3 + v * (50 + i * 16), 12 + v * 46);
        g.fill();
      }
      g.globalAlpha = 1;
      coussinPeteur(g, w / 2, h * 0.42, r, "Prout");
    }, true));
    z.addEventListener("pointerdown", () => {
      at = performance.now() / 1000;
      n++;
      pet();
      vibre(30);
      dis({ r: "prout" });
    });
    return [z, el("p", { style: "text-align:center" }, "Plusieurs fois, pendant les grands bruits. Les yeux sur le mur.")];
  },
  grille: (v) => [
    el("h2", { style: "text-align:center" }, v.actif ? (v.vus.length ? "Et sa moitié ?" : "Retournez-en une") : "Écoutez bien…"),
    el("div", { class: `grille ${v.actif ? "" : "sourd"}` }, ...v.trouve.map((ok, i) => el("button", { disabled: ok || v.vus.includes(i) || !v.actif, class: ok ? "ok" : v.vus.includes(i) ? "vu" : "", onclick: () => dis({ r: "choix", i }) }, String(i + 1)))),
  ],
  plan: () => [
    toile((g, w, h) => {
      const v = vue as Extract<Vue, { t: "plan" }>, m = { l: v.l, h: v.murs.length / v.l, murs: [...v.murs].map(Number) }, a = Math.min(w / m.l, h / m.h), x = (w - a * m.l) / 2, y = (h - a * m.h) / 2, c = (i: number) => [x + ((i % m.l) + 0.5) * a, y + (Math.floor(i / m.l) + 0.5) * a] as const, t = performance.now() / 1000;
      g.fillStyle = "#fff6e2";
      box(g, x - 6, y - 6, a * m.l + 12, a * m.h + 12, 12);
      g.fill();
      for (const i of v.trous) {
        g.fillStyle = "#2b1230";
        disc(g, ...c(i), a * 0.3, a * 0.24);
        g.fill();
      }
      const [bx, by] = c(v.but), [px, py] = c(v.ici), k = 1 + 0.1 * Math.sin(t * 5);
      g.fillStyle = "rgba(46,196,166,.4)";
      disc(g, bx, by, a * 0.44 * k);
      g.fill();
      if (v.papier) {
        g.fillStyle = "#5b7fa8";
        box(g, bx - a * 0.2, by - a * 0.32, a * 0.4, a * 0.24, 3);
        g.fill();
        disc(g, bx, by + a * 0.08, a * 0.26, a * 0.2);
        g.fill();
        g.fillStyle = "#fff";
        disc(g, bx, by + a * 0.05, a * 0.17, a * 0.11);
        g.fill();
      } else {
        g.fillStyle = "#5b7fa8";
        box(g, bx - a * 0.2, by - a * 0.24, a * 0.4, a * 0.46, 4);
        g.fill();
        g.fillStyle = "#fff";
        disc(g, bx, by - a * 0.2, a * 0.18, a * 0.09);
        g.fill();
      }
      g.strokeStyle = "#7a1238";
      g.lineWidth = Math.max(3, a * 0.1);
      g.lineCap = "round";
      g.beginPath();
      for (let i = 0; i < m.murs.length; i++) {
        const [cx, cy] = c(i), d = a / 2;
        if (pas(m, i, 1) === i) g.moveTo(cx + d, cy - d), g.lineTo(cx + d, cy + d);
        if (pas(m, i, 2) === i) g.moveTo(cx - d, cy + d), g.lineTo(cx + d, cy + d);
      }
      g.moveTo(x + a * m.l, y);
      g.lineTo(x, y);
      g.lineTo(x, y + a * m.h);
      g.stroke();
      g.fillStyle = "#ff5d8f";
      disc(g, px, py, a * 0.26 * k);
      g.fill();
      g.strokeStyle = "#fff";
      g.lineWidth = 3;
      g.stroke();
    }, true, "plan"),
    el("div", { class: "legende" }, el("span", { class: "vous" }, "l’autre"), el("span", { class: "la" }, (vue as Extract<Vue, { t: "plan" }>).papier ? "le trône" : "le papier"), el("span", { class: "trou" }, "un trou !")),
    el("h2", { style: "text-align:center" }, "Guidez à la voix"),
  ],
  fleches: () => {
    const b = (d: number, cls: string, dit: string) => {
      const e = el("button", { class: cls, "aria-label": dit }, toile((g, w) => {
        g.translate(w / 2, w / 2);
        g.rotate((d * Math.PI) / 2);
        g.fillStyle = "#2b1230";
        g.beginPath();
        for (const [x, y] of [[0, -0.3], [0.28, 0.02], [0.1, 0.02], [0.1, 0.28], [-0.1, 0.28], [-0.1, 0.02], [-0.28, 0.02]]) g.lineTo(x * w, y * w);
        g.fill();
      }));
      let id = 0;
      const va = () => (vibre(15), dis({ r: "va", d })), lache = () => clearInterval(id);
      e.addEventListener("pointerdown", (ev) => (e.setPointerCapture(ev.pointerId), va(), clearInterval(id), (id = window.setInterval(va, 330))));
      for (const k of ["pointerup", "pointercancel"]) e.addEventListener(k, lache);
      stop.push(lache);
      return e;
    };
    return [el("h2", { style: "text-align:center" }, "Vous êtes les jambes"), el("div", { class: "croix" }, b(0, "n", "Haut"), b(3, "o", "Gauche"), b(1, "e", "Droite"), b(2, "s", "Bas"))];
  },
  danse: () => {
    const z = milieu(el("h1", {}, sens.ok === false ? "Tapotez…" : "Secouez…"), el("p", {}, "…tant qu’il danse. Les yeux sur le mur !"), toile((g, w, h, t) => embleme(g, "soleil", w / 2, h / 2, w * 0.4, t * 2), true, "embleme")), hit = () => (vibre(15), dis({ r: "secoue" }));
    sens.secoue = hit;
    const id = setInterval(() => sens.ok && dis({ r: "bouge", e: Math.round(sens.lis() * 100) / 100 }), 120);
    stop.push(() => clearInterval(id));
    // Fingers only count when the telephone feels nothing.
    z.addEventListener("pointerdown", () => sens.ok !== true && hit());
    return [z];
  },
  nombre: (v) => {
    let s = "";
    const lu = el("output", {}, "…"), max = String(v.max).length + 1, ecris = () => (lu.textContent = s ? s.replace(/\B(?=(\d{3})+$)/g, "\u00a0") : "…"), k = (t: string, act: () => void, dit = t) => el("button", { "aria-label": dit, onclick: () => (act(), ecris()) }, t), chiffre = (c: string) => k(c, () => s.length < max && (s = String(Number(s + c))));
    return [
      el("h2", { class: "serre" }, v.dit),
      el("div", { class: "lu" }, lu, el("small", {}, v.unite)),
      el("div", { class: "touches" }, ..."123456789".split("").map(chiffre), k("⌫", () => (s = s.slice(0, -1)), "Effacer"), chiffre("0"), el("button", { class: "vert", onclick: () => s && dis({ r: "nombre", v: Number(s) }) }, "OK")),
    ];
  },
  photo: (v) => appareil(v),
  tampon: (v) => [el("p", { style: "text-align:center" }, v.dit), v.actif ? el("button", { class: "tampon", onclick: () => (vibre(30), dis({ r: "ok" })) }, el("span", {}, "Un mot…"), "puis ici !") : milieu(el("h1", {}, "À l’autre !"), el("p", {}, "Cherchez déjà votre mot."))],
  bombe: (v) => mallette(main, v),
  journal: (v) => gazette(main, v),
  siege: (v) => panier(main, v),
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
    el("div", { class: "tour" }, `Cocktail ${v.tour}`),
    el("div", { class: "bouteilles" }, ...v.rang.map((b, i) => el("button", { "aria-label": `${b.couleur}, ${b.forme}, ${b.signe}`, onclick: () => dis({ r: "verse", i }) }, toile((g, w, h) => bouteille(g, b, w / 2, h - 14, Math.min(h - 34, w * 1.15))), el("b", {}, String(i + 1))))),
    el("p", { style: "text-align:center" }, "Décrivez-les, puis touchez la bonne."),
  ],
  livre: (v) => [
    el("div", { class: "tour" }, `Cocktail ${v.tour}`),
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
  gorgees: (v) => {
    const reste = v.n - v.bu, fume = v.mode === "nuage";
    let vu = (reste + (v.bu ? 1 : 0)) / v.n, tire = v.bu ? 1 : 0;
    if (!reste) return [milieu(el("h1", {}, fume ? "Aaah…" : "Santé !"))];
    return [
      el("h2", {}, v.bu ? `Encore ${reste}` : `${v.n} ${unite(v.mode, v.n)}`),
      el("button", { class: "avale", "aria-label": `Une ${unite(v.mode, 1)}`, onclick: () => (vibre(35), dis({ r: "gorgee" })) }, toile((g, w, h, t) => {
        vu += (reste / v.n - vu) * 0.1;
        tire *= 0.96;
        if (fume) joint(g, w / 2, h * 0.58, w * 0.8, vu, t, -0.5, tire);
        else gobelet(g, w / 2, h / 2, Math.min(h * 0.86, w * 1.02), vu * 0.94, t, moi ? "#5cc9ff" : "#ff5d8f", tire);
      }, true)),
      el("p", {}, `Touchez à chaque ${unite(v.mode, 1)}`),
      petit(v.non, passe),
    ];
  },
  stop: () => [milieu(el("button", { class: "arret", onclick: (e: Event) => ((e.currentTarget as HTMLButtonElement).disabled = true, vibre(50), bip(330, 0.12, "square"), dis({ r: "stop" })) }, "Stop"))],
  trinque: (v) => {
    const hit = () => {
      vibre(50);
      bip(1900, 0.5, "sine", 1850);
      bip(2730, 0.4, "sine", 2700);
      dis({ r: "toc" });
    };
    sens.choc = hit;
    return [milieu(el("h1", {}, "Trinquez !"), el("p", {}, sens.ok === false ? "Appuyez tous les deux en même temps." : "Cognez doucement vos téléphones. Ou appuyez ensemble.")), gros("Tchin !", hit), petit(v.non, passe)];
  },
  mur: (v) => [milieu(moi && toile((g, w, _, t) => tete(g, moi!, w / 2, w / 2, w / 2, { t, joie: 0.6, oeil: Math.sin(t * 0.7) }), true, "embleme petite"), el("h1", {}, v.mot)), v.ok && gros(v.ok, () => dis({ r: "ok" }), "vert"), v.non && petit(v.non, passe)],
  fin: () => [
    el("h2", {}, "Votre nuit"),
    milieu(photo ? el("img", { class: "affiche", src: photo, alt: "L’affiche de votre soirée" }) : el("p", {}, "L’affiche arrive…"), el("small", {}, photo ? "Restez appuyé sur l’image pour la garder." : "")),
    el("p", { style: "text-align:center" }, "Personne ne conduit ce soir."),
    gros("Une autre partie", () => dis({ r: "ok" })),
  ],
};
/** A face in an oval. It goes to the wall, and nowhere else. */
function appareil(v: Extract<Vue, { t: "photo" }>): Enfant[] {
  const W = 360, H = 450, film = el("video", { playsinline: true, muted: true, autoplay: true }), compte = el("b", {}), cadre = el("div", { class: "cadre" }, film, el("i"), compte), rang = el("div", { class: "milieu" }, cadre), fichier = el("input", { type: "file", accept: "image/*", capture: "user", hidden: true });
  let flux: MediaStream | null = null, parti = false, fini = false;
  film.muted = true;
  Object.assign((cadre.querySelector("i") as HTMLElement).style, { left: `${(OVALE.x - OVALE.rx) * 100}%`, top: `${(OVALE.y - OVALE.ry) * 100}%`, width: `${OVALE.rx * 200}%`, height: `${OVALE.ry * 200}%` });
  const envoie = (img: CanvasImageSource, w: number, h: number, miroir: boolean) => {
    const c = el("canvas"), g = c.getContext("2d")!, z = Math.max(W / w, H / h);
    c.width = W;
    c.height = H;
    if (miroir) g.translate(W, 0), g.scale(-1, 1);
    g.drawImage(img, (W - w * z) / 2, (H - h * z) / 2, w * z, h * z);
    cadre.replaceChildren(c);
    let url = "";
    for (let q = 0.8; q > 0.2 && (!url || url.length > 130000); q -= 0.15) url = c.toDataURL("image/jpeg", q);
    const sur = Math.ceil(url.length / 45000);
    for (let k = 0; k < sur; k++) dis({ r: "photo", k, sur, d: url.slice(k * 45000, (k + 1) * 45000) });
  };
  const bouton = gros("Photo !", () => {
    if (parti) return;
    if (!flux) return fichier.click();
    parti = true;
    let n = 3;
    const pas = () => {
      if (fini) return;
      if (n) return void ((compte.textContent = String(n--)), bip(620, 0.08), setTimeout(pas, 750));
      compte.textContent = "";
      eclair("#fff");
      bip(1500, 0.05, "square");
      envoie(film, film.videoWidth, film.videoHeight, true);
    };
    pas();
  }, "rose");
  fichier.addEventListener("change", () => {
    const f = fichier.files?.[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => (envoie(img, img.width, img.height, false), URL.revokeObjectURL(img.src));
    img.src = URL.createObjectURL(f);
  });
  stop.push(() => ((fini = true), flux?.getTracks().forEach((t) => t.stop())));
  // Without a camera on the page, the telephone has its own.
  void ((navigator.mediaDevices as MediaDevices | undefined)?.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } }, audio: false }) ?? Promise.reject<MediaStream>(new Error("no camera"))).then((s) => {
    flux = s;
    if (fini) return s.getTracks().forEach((t) => t.stop());
    film.srcObject = s;
    void film.play().catch(() => 0);
  }, () => cadre.classList.add("vide"));
  return [el("h2", { class: "serre", style: "text-align:center" }, v.dit), rang, fichier, bouton, petit("Sans ma tête", passe)];
}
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
