// The way in: which door, then what one does behind it. Everything is moved in place: a button is never taken away from under a finger.
import { adresse, lisLien, MAX_CLIPS, type Clip } from "./clips";
import { keep, kept } from "./fil";
import { affiche, AVENTURES, DEVANT, JEUX_M, JOURS_M, place, PLACES } from "./lieux";
import type { Main } from "./mallette";
import { MAX_MENU } from "./menu";
import { dessineMode, NOMS } from "./modes";
import { embleme } from "./objets";
import { disc, write } from "./pinceau";
import type { Mode, Ronde } from "./textes";
import type { Armoire, Camp, Vue } from "./vues";

type Dit = Extract<Vue, { t: "reglages" }>;
const ARMOIRE = "soiree.armoire", RAYONS = ["À deux", "Face à face", "Entre deux jeux", "Frissons"] as const;
let rendu = false;
/** Both telephones keep what the wall knows; and if it has forgotten, they tell it. */
function range(k: Main, v: Dit) {
  let mien: Armoire | null = null;
  try {
    mien = JSON.parse(kept(ARMOIRE) ?? "null") as Armoire | null;
  } catch {
    // Nothing worth remembering.
  }
  const quand = v.quand ?? 0;
  if (mien && mien.quand > quand) return void (rendu || ((rendu = true), k.dis({ r: "armoire", d: mien })));
  if (quand) keep(ARMOIRE, JSON.stringify({ quand, mode: v.mode, duree: v.duree, epice: v.epice, gages: v.gages !== false, camp: v.camp ?? "melange", lieu: v.lieu ?? "soiree", sans: v.sans ?? [], menu: v.menu ?? [], clips: v.clips ?? [] } satisfies Armoire));
}
const nu = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").toLowerCase();

export function accueil(k: Main, v0: Dit): (Node | string | null)[] {
  const { el, dis } = k;
  let v = v0;
  const suit: ((x: Dit) => void)[] = [], tap = (f: () => void) => () => (k.vibre(12), f());
  void (navigator.storage as StorageManager | undefined)?.persist?.().catch(() => 0);
  const regle = (r: Partial<Omit<Extract<import("./vues").Reponse, { r: "regle" }>, "r" | "n">>) => dis({ r: "regle", ...r });

  // --- The doors ---------------------------------------------------------------------------------------
  const portes: [string, HTMLElement][] = [], ouverte = (p: { id: (typeof DEVANT)[number]["id"]; nom: string }, f: () => void) => { const b = el("button", { class: "porte", "aria-label": p.nom, onclick: tap(f) }, k.toile((g, w, h) => affiche(g, p.id, w, h, 2.2), p.id === "aventures"), el("span", {}, p.nom)); portes.push([p.id, b]); return b; };
  // The long ones have a landing of their own; which one is open is nobody else’s business.
  const grandes = el("div", { class: "affiches grandes", hidden: true }, ...PLACES.filter((p) => p.grande).map((p) => ouverte(p, () => regle({ lieu: p.id })))), devant = el("div", { class: "affiches" }, ...DEVANT.map((p) => ouverte(p, () => (p.id === "aventures" ? palier(true) : regle({ lieu: p.id }))))), titre0 = el("h1", {}, "On va où ?"), revient = el("button", { class: "petit", hidden: true, onclick: tap(() => palier(false)) }, "Les autres lieux");
  const palier = (la: boolean) => { (grandes.hidden = revient.hidden = !la), (devant.hidden = la), (titre0.textContent = la ? AVENTURES.nom : "On va où ?"), scrollTo(0, 0); };
  suit.push((x) => portes.forEach(([id, b]) => b.setAttribute("aria-pressed", String(id === (x.lieu ?? "soiree") || (id === "aventures" && !!place(x.lieu ?? "soiree").grande)))));
  const page0 = el("div", { class: "portes" }, titre0, devant, grandes, revient); if (place(v0.lieu ?? "soiree").grande) palier(true);

  // --- Behind the door --------------------------------------------------------------------------------------
  const nom = el("b", {}), dit = el("small", {}), bandeau = el("button", { class: "bandeau", "aria-label": "Changer de lieu", onclick: tap(() => regle({ retour: true })) }, k.toile((g, w, h, t) => page1.hidden || affiche(g, v.lieu ?? "soiree", w, h, t), true), el("span", { class: "titre-b" }, nom, dit), el("em", {}, "Changer"));
  suit.push((x) => { const p = place(x.lieu ?? "soiree"); (nom.textContent = p.nom), (dit.textContent = p.dit); });
  const modes = (["verre", "nuage", "eau"] as Mode[]).map((m) => el("button", { onclick: tap(() => regle({ mode: m })) }, k.toile((g, w) => dessineMode(g, m, w / 2, w / 2, w * 0.42, 0.4)), NOMS[m][0]));
  suit.push((x) => modes.forEach((b, i) => b.setAttribute("aria-pressed", String((["verre", "nuage", "eau"] as Mode[])[i] === x.mode))));
  const MOTS_D: Record<number, string> = { 5: "Courte", 10: "Normale", 16: "Longue", 24: "Folle" }, durees = ([[5, "Courte"], [10, "Normale"], [16, "Longue"], [24, "Folle"]] as const).map(([d, s]) => [d, el("button", { onclick: tap(() => regle({ duree: d })) }, el("b", {}, String(d)), s)] as const), camps = ([["marcel", "Contre", "Marcel"], ["melange", "Un peu", "des deux"], ["duel", "L’un contre", "l’autre"]] as const).map(([c, a, b]) => [c as Camp, el("button", { class: "camp", onclick: tap(() => regle({ camp: c })) }, el("span", {}, a), el("span", {}, b))] as const);
  const rangD = el("div", { class: "rang" }, ...durees.map(([, b]) => b)), rangC = el("div", { class: "rang" }, ...camps.map(([, b]) => b));
  const inter = (mot: string, sous: string, act: () => void) => { const s = el("small", {}, sous), b = el("button", { class: "epice", onclick: tap(act) }, el("span", {}, mot, s), el("i")); return { b, s }; };
  const epice = inter("Un peu épicé", "", () => regle({ epice: !v.epice })), gages = inter("Gages", "", () => regle({ gages: v.gages === false }));
  const nJeux = el("em", {}), nClips = el("em", {}), jeux = el("button", { onclick: () => ouvre(catalogue(false)) }, "Vos jeux", nJeux), clips = el("button", { onclick: () => ouvre(videos()) }, "Nos clips", nClips), duo = el("div", { class: "rang duo" }, jeux, clips);
  const nMenu = el("em", {}), liste = el("div", { class: "plats" }), menu = el("button", { class: "gros rose", onclick: () => ouvre(catalogue(true)) }, "Choisir les jeux "), carte = el("div", { class: "menu-c" }, menu, liste);
  menu.append(nMenu);
  suit.push((x) => {
    const l = x.lieu ?? "soiree", s = l === "soiree", c = l === "carte", jours = l === "abri", recre = l === "recre";
    (rangD.hidden = !s && !jours && !recre), (rangC.hidden = !s), (duo.hidden = !(s || c)), (jeux.hidden = c), (carte.hidden = !c);
    durees.forEach(([d, b]) => (b.setAttribute("aria-pressed", String(d === x.duree)), (b.firstChild!.textContent = String(jours ? JOURS_M[d] : recre ? JEUX_M[d] : d)), (b.lastChild!.textContent = jours ? "jours" : MOTS_D[d]))), camps.forEach(([q, b]) => b.setAttribute("aria-pressed", String(q === (x.camp ?? "melange"))));
    epice.b.setAttribute("aria-pressed", String(x.epice)), gages.b.setAttribute("aria-pressed", String(x.gages !== false)), (gages.b.hidden = x.mode === "eau" || l === "manoir" || l === "donjon" || l === "train" || l === "taule" || l === "chezvous" || recre || jours), (epice.b.hidden = l === "manoir" || l === "donjon" || l === "train" || l === "taule" || l === "horreurs" || l === "chezvous" || recre || jours);
    gages.s.textContent = x.gages === false ? (x.mode === "nuage" ? "Aucun : on perd, on fume." : "Aucun : on perd, on boit.") : `Parfois, à la place d’une ${x.mode === "nuage" ? "taffe" : "gorgée"}`;
    const on = (x.jeux ?? []).filter((j) => j[2] !== 2 && !(x.sans ?? []).includes(j[0])).length, m = x.menu ?? [];
    (nJeux.textContent = String(on)), (nClips.textContent = x.clips?.length ? `${x.clips.length} / ${MAX_CLIPS}` : "＋"), (nMenu.textContent = m.length ? String(m.length) : "");
    liste.replaceChildren(...m.map((id, i) => el("button", { "aria-label": `Enlever ${x.jeux?.find((j) => j[0] === id)?.[1] ?? id}`, onclick: () => regle({ menu: m.filter((_, q) => q !== i) }) }, el("i", {}, String(i + 1)), x.jeux?.find((j) => j[0] === id)?.[1] ?? id, el("u", {}, "✕"))));
  });
  const note = el("small", { class: "note-m" }), page1 = el("div", { class: "derriere" }, bandeau, el("div", { class: "modes" }, ...modes), rangD, rangC, carte, epice.b, gages.b, duo, note);
  suit.push((x) => (note.textContent = x.mode === "eau" ? (x.lieu === "manoir" ? "Rien à boire, rien à fumer : seulement un mort." : x.lieu === "donjon" ? "Rien à boire, rien à fumer. Il fait froid, c’est tout." : x.lieu === "train" ? "Rien à boire, rien à fumer. Du plomb, en revanche." : x.lieu === "taule" ? "Rien à boire, rien à fumer. C’est le règlement." : "Aucun alcool, aucun joint : seulement des gages.") : "Réservé aux majeurs. On peut toujours passer son tour."));

  // --- Ready -------------------------------------------------------------------------------------------------
  let quand = 0;
  const pret = el("button", { class: "gros", onclick: () => {
    if (v.prets[v.moi]) return;
    // Seen at once; the wall will say the same thing in a moment.
    (quand = performance.now()), k.vibre(30), k.bip(660, 0.1, "triangle", 880), (v = { ...v, prets: v.prets.map((p, i) => p || i === v.moi) }), regle({ pret: true }), pied(v);
  } }), attends = el("button", { class: "petit", onclick: () => performance.now() - quand > 700 && regle({ pret: false }) }, "Attendez, je change un truc"), bas = el("div", { class: "pied" }, pret, attends);
  const pied = (x: Dit) => {
    const moi = x.prets[x.moi], lui = x.prets[1 - x.moi], vide = x.lieu === "carte" && !(x.menu ?? []).length;
    pret.textContent = moi ? (lui ? "C’est parti !" : "On attend l’autre…") : vide ? "Choisissez un jeu" : lui ? "On y va ?" : "On est prêts";
    pret.setAttribute("aria-label", moi ? "On attend l’autre" : "On est prêts");
    pret.classList.toggle("vert", moi || lui), pret.classList.toggle("enfonce", moi), (pret.disabled = vide && !moi), (attends.hidden = !moi || lui);
  };
  suit.push(pied);

  // --- Sheets over the page ---------------------------------------------------------------------------------------
  let feuille: { v: HTMLElement; suit: (x: Dit) => void } | null = null;
  const ferme = () => (feuille?.v.remove(), (feuille = null));
  function ouvre(f: { v: HTMLElement; suit: (x: Dit) => void }) {
    ferme(), (feuille = f), document.body.append(f.v), f.suit(v);
  }
  k.fin(ferme);
  /** All there is: looked for, sorted, crossed out; or ordered, one by one. */
  function catalogue(commande: boolean) {
    let sorte = 0, tri = 0, cherche = "", touche = -9999, retard = 0, sans = new Set(v.sans ?? []), ordre = [...(v.menu ?? [])];
    const l = (v.jeux ?? []).filter((j) => !commande || j[2] !== 2), champ = el("input", { type: "search", placeholder: "Chercher un jeu", autocomplete: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "search", "aria-label": "Chercher un jeu" }), compte = el("em", {}), rien = el("p", { class: "aide" }, "Rien à ce nom. Même Marcel a cherché.");
    const lignes = l.map(([id, titre, r, s, fois]) => {
      const b = el("button", { class: "ligne-j", onclick: () => {
        k.vibre(10), (touche = performance.now());
        if (commande) ordre = ordre.includes(id) ? ordre.filter((x) => x !== id) : ordre.length < MAX_MENU ? [...ordre, id] : ordre;
        else sans.has(id) ? sans.delete(id) : sans.add(id);
        commande ? regle({ menu: ordre }) : regle({ jeux: [id], off: sans.has(id) }), marque();
      } }, k.toile((g, w, h) => (id.includes(":") ? ((g.fillStyle = id[0] === "g" ? "#ff5d8f" : "#ffc94d"), disc(g, w / 2, h / 2, w * 0.42), g.fill(), write(g, id[0] === "g" ? "∞" : "!", w / 2, h / 2 + 1, { size: w * 0.62, color: "#1d0a22" })) : embleme(g, id as Ronde, w / 2, h / 2, w * 0.4, 1))), el("span", {}, titre, el("small", {}, [RAYONS[r], s === "c" ? "caméra" : s === "m" ? "micro" : "", fois ? `joué ${fois} fois` : r === 2 ? "" : "jamais joué"].filter(Boolean).join(" · "))), el("i"));
      return { id, titre, r, s, fois, b, cle: nu(titre) };
    });
    const SORTES: [string, (x: (typeof lignes)[number]) => boolean][] = [["Tous", () => true], ["À deux", (x) => x.r === 0], ["Face à face", (x) => x.r === 1], ["Frissons", (x) => x.r === 3], ...(commande ? [] : [["Entre deux jeux", (x) => x.r === 2]] as [string, (x: (typeof lignes)[number]) => boolean][]), ["Jamais joués", (x) => !x.fois && x.r !== 2], ["Caméra", (x) => x.s === "c"], ["Micro", (x) => x.s === "m"], [commande ? "Choisis" : "Masqués", (x) => (commande ? ordre.includes(x.id) : sans.has(x.id))]];
    const TRIS: [string, (a: (typeof lignes)[number], b: (typeof lignes)[number]) => number][] = [["A → Z", () => 0], ["Les moins joués", (a, b) => a.fois - b.fois], ["Les plus joués", (a, b) => b.fois - a.fois]];
    const rayon = el("div", { class: "lignes" }), puces = SORTES.map(([s], i) => el("button", { onclick: () => ((sorte = i), k.vibre(8), pose()) }, s)), trieur = el("button", { class: "trieur", "aria-label": "Trier", onclick: () => ((tri = (tri + 1) % TRIS.length), k.vibre(8), pose()) }), tout = el("button", { class: "petit", onclick: () => {
      const la = vus().map((x) => x.id), off = !la.every((id) => sans.has(id));
      la.forEach((id) => (off ? sans.add(id) : sans.delete(id))), regle({ jeux: la, off }), marque();
    } });
    const alpha = [...lignes].sort((a, b) => a.titre.localeCompare(b.titre, "fr")), vus = () => alpha.filter((x) => SORTES[sorte][1](x) && nu(cherche).split(" ").every((m) => x.cle.includes(m))).sort(TRIS[tri][1]);
    function marque() {
      lignes.forEach((x) => { const n = ordre.indexOf(x.id); x.b.setAttribute("aria-pressed", String(commande ? n >= 0 : !sans.has(x.id))), (x.b.lastElementChild!.textContent = commande && n >= 0 ? String(n + 1) : ""); });
      compte.textContent = commande ? `${ordre.length}` : `${lignes.filter((x) => !sans.has(x.id)).length} / ${lignes.length}`;
      const la = vus();
      (tout.hidden = commande || !la.length), (tout.textContent = la.every((x) => sans.has(x.id)) ? `Remettre ces ${la.length}` : `Masquer ces ${la.length}`);
    }
    function pose() {
      const la = vus();
      puces.forEach((b, i) => b.setAttribute("aria-pressed", String(i === sorte))), (trieur.textContent = TRIS[tri][0]);
      rayon.replaceChildren(...(la.length ? la.map((x) => x.b) : [rien])), marque();
    }
    champ.addEventListener("input", () => ((cherche = champ.value.trim()), pose()));
    champ.addEventListener("keydown", (e) => e.key === "Enter" && champ.blur());
    const f = el("div", { class: `voile feuille catalogue ${commande ? "commande-c" : ""}` }, el("div", { class: "tete-c" }, el("h2", {}, commande ? "À la carte" : "Vos jeux", compte), champ, el("div", { class: "puces" }, ...puces), el("div", { class: "outils-c" }, trieur, tout)), rayon, el("button", { class: "gros vert", onclick: ferme }, "C’est bon"));
    // In the page before the first drawing: what is not there is not drawn.
    rayon.append(...alpha.map((x) => x.b)), setTimeout(pose, 0), marque();
    // While a finger goes down the list, the finger is right: the wall has the last word a moment later.
    const lit = (x: Dit) => {
      clearTimeout(retard);
      if (performance.now() - touche < 600) return void (retard = window.setTimeout(() => lit(v), 650));
      (sans = new Set(x.sans ?? [])), (ordre = [...(x.menu ?? [])]), marque();
    };
    return { v: f as HTMLElement, suit: lit };
  }
  /** Links, and nothing else: they are played where they are. */
  function videos() {
    const champ = el("input", { type: "url", placeholder: "Collez un lien", autocomplete: "off", enterkeyhint: "done" }), mot = el("small", {}, ""), rang = el("div", { class: "clips" }), ajoute = () => {
      if (!champ.value.trim()) return champ.focus();
      const c = lisLien(champ.value);
      if (typeof c === "string") return void (mot.textContent = c);
      if (v.clips?.some((x) => x.id === c.id)) return (champ.value = ""), void (mot.textContent = "Il y est déjà.");
      if ((v.clips?.length ?? 0) >= MAX_CLIPS) return void (mot.textContent = `${MAX_CLIPS} clips, c’est complet. Enlevez-en un.`);
      dis({ r: "clip", lien: champ.value.slice(0, 400) }), (champ.value = ""), champ.blur(), (mot.textContent = "Ajouté. Gardé sur vos deux téléphones.");
    };
    champ.addEventListener("keydown", (e) => e.key === "Enter" && ajoute());
    const tuile = (c: Clip, i: number) => {
      const b = el("button", { "aria-label": `Enlever le clip ${i + 1}`, onclick: () => (dis({ r: "clip", ote: i }), (mot.textContent = "Enlevé.")) }, c.k === "y" ? el("img", { src: `https://i.ytimg.com/vi/${c.id}/mqdefault.jpg`, alt: "", referrerpolicy: "no-referrer" }) : el("span", {}, c.k === "w" ? "Twitch" : "TikTok"), el("b", {}, "✕"));
      b.dataset.lien = adresse(c);
      return b;
    };
    let sig = "";
    return { v: el("div", { class: "voile feuille" }, el("h2", {}, "Nos clips"), el("p", {}, "YouTube, Twitch ou TikTok. Ils passent dans le zapping."), champ, el("button", { class: "gros vert", onclick: ajoute }, "Ajouter"), mot, rang, el("button", { class: "petit", onclick: ferme }, "Retour")) as HTMLElement, suit: (x: Dit) => {
      const s = JSON.stringify(x.clips ?? []);
      if (s !== sig) (sig = s), rang.replaceChildren(...(x.clips ?? []).map(tuile));
    } };
  }

  // --- What the wall says ---------------------------------------------------------------------------------------------
  const pose = (x: Dit) => {
    const avant = v;
    v = x;
    range(k, x);
    if (!!page1.hidden === !!x.choisi) (page0.hidden = !!x.choisi), (page1.hidden = bas.hidden = !x.choisi), page1.scrollTo?.(0, 0);
    // Whoever has gone back to the doors, or left, has no use for what lay on top.
    if (!x.choisi || (x.lieu !== avant.lieu && feuille)) ferme();
    suit.forEach((f) => f(x)), feuille?.suit(x);
  };
  (page1.hidden = bas.hidden = true), pose(v0);
  k.suivre((x) => x.t === "reglages" && pose(x));
  return [page0, page1, bas];
}
