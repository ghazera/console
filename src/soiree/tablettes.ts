// What one holds under the table: toast, oysters, singers, a kick, dice, a crane.
import { de } from "./des";
import { avecDe } from "./garde-robe";
import { chanteur, TONS_CHANT } from "./chorale-dessin";
import { huitre } from "./huitres-dessin";
import type { Main } from "./mallette";
import { back, box, clamp, disc, max, min, PI, sin, TAU, write, type G } from "./pinceau";
import { combien, etale, mini, monte, permis } from "./planches";
import { ou } from "./jouets";
import { surZone } from "./manettes";
import { tete } from "./tetes";
import { tartine } from "./tartines-dessin";
import type { Vue } from "./vues";

const maj = (s: string) => s[0].toUpperCase() + s.slice(1);
type Enfants = (Node | string | null | false | undefined)[];
type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;

export function tartines(k: Main, v: Dit<"tartines">): Enfants {
  const h = k.el("h2", { class: "centre" }, "");
  const dit = () => (h.textContent = v.pris >= 0 ? "Chut…" : v.fantome ? "Laquelle grignoter ?" : "Où sautez-vous ?");
  const l = v.cases.map((c, i) => k.el("button", { disabled: c < 0, "aria-label": `Tartine ${i + 1}`, onclick: () => {
    if (v.pris >= 0) return;
    v = { ...v, pris: i };
    k.vibre(35), k.bip(440, 0.1), k.dis({ r: "case", i }), marque();
  } }, k.toile((g, w, H, t) => {
    if (c < 0) return void ((g.fillStyle = "#ffc53a"), disc(g, w / 2, H / 2 + 6, w * 0.2, w * 0.05), g.fill());
    const s = min(w / 270, H / 190);
    tartine(g, w / 2, H * 0.56 + (v.pris === i ? 0 : 2 * sin(t * 1.7 + i)), s, c ? 0.55 : 0, 0, v.tome === i && v.pris !== i, t);
    if (v.pris === i) tete(g, k.moi() ?? "loutre", w / 2, H * 0.42, min(w, H) * 0.3 * back(t * 0 + 1), { t, joie: 0.7 });
  }, true)));
  const marque = () => (dit(), l.forEach((b, i) => (b.className = v.pris < 0 ? "" : v.pris === i ? "pris" : "loin")));
  marque();
  k.suivre((x) => x.t === "tartines" && ((v = x), marque()));
  return [h, k.el("div", { class: "pain" }, ...l), k.el("small", { class: "centre" }, v.fantome ? "Vous êtes dans la fondue. Vengez-vous." : "À deux sur la même : trop lourd.")];
}
export function huitres(k: Main, v: Dit<"huitres">): Enfants {
  let l: number[] = [], jus = false;
  const h = k.el("h2", { class: "centre" }, ""), ok = k.el("button", { class: "gros vert", onclick: () => {
    if (!v.tour || !permis(p, v.la, l) || (v.deux && l.length < 2 && double())) return;
    k.vibre([30, 40, 60]), k.dis({ r: "huitre", l, c: jus }), (v = { ...v, tour: false }), marque();
  } }, "Gober"), citron = k.el("button", { class: "agrume", onclick: () => ((jus = !jus), k.vibre(20), k.bip(jus ? 900 : 500, 0.1), marque()) }, k.toile((g, w, H) => rondelle(g, w / 2, H / 2, min(w, H) * 0.44)), k.el("span", {}, "Citron : le suivant en gobe deux"));
  let p = etale(v.rangs);
  /** Is there still a pair to take? */
  const double = () => p.some((_, a) => p.some((__, b) => b > a && permis(p, v.la, [a, b])));
  const z = k.el("div", { class: "pave" }, k.toile((g, w, H, t) => {
    const s = taille(w, H);
    p.forEach(([x, y], i) => huitre(g, w / 2 + x * s, H / 2 + y * s, s * 0.43, i, { vide: !v.la[i], choisie: l.includes(i), t, louche: v.la.filter(Boolean).length <= 3 ? 1 / v.la.filter(Boolean).length : 0, terne: !v.tour }));
  }, true));
  const taille = (w: number, H: number) => min(w / (max(...v.rangs) + 0.25), H / (v.rangs.length * 0.866 + 0.35));
  surZone(k, z, { bas: (e) => {
    if (!v.tour) return;
    const [x, y, w, H] = ou(z, e), s = taille(w, H), i = p.findIndex(([a, b]) => Math.hypot(w / 2 + a * s - x, H / 2 + b * s - y) < s * 0.48);
    if (i < 0 || !v.la[i]) return;
    // A third one, or one that does not touch: it starts again from there.
    l = l.includes(i) ? l.filter((q) => q !== i) : permis(p, v.la, [...l, i]) ? [...l, i] : [i];
    k.vibre(18), k.bip(l.length > 1 ? 620 : 480, 0.07), marque();
  } });
  const marque = () => {
    h.textContent = !v.tour ? (v.qui ? `Au tour ${avecDe(v.qui)}…` : "Bon appétit…") : v.deux && double() ? "Citron ! Il en faut deux." : "Une, ou deux qui se touchent";
    ok.disabled = !v.tour || !permis(p, v.la, l) || (v.deux && l.length < 2 && double());
    ok.textContent = l.length > 1 ? "Gober les deux" : "Gober";
    citron.hidden = !v.citron || !v.tour, citron.setAttribute("aria-pressed", String(jus));
  };
  marque();
  k.suivre((x) => {
    if (x.t !== "huitres") return;
    if (x.rangs.join() !== v.rangs.join()) p = etale(x.rangs);
    if (x.tour && !v.tour) k.vibre([60, 50, 60]), (jus = false);
    v = x, (l = l.filter((i) => v.la[i])), marque();
  });
  return [h, z, citron, ok];
}
function rondelle(g: G, x: number, y: number, r: number) {
  for (const [c, q] of [["#e8b80a", 1], ["#fff6c4", 0.86]] as const) (g.fillStyle = c), disc(g, x, y, r * q), g.fill();
  g.fillStyle = "#ffdf3a";
  for (let i = 0; i < 8; i++) g.beginPath(), g.moveTo(x + r * 0.1 * Math.cos((i + 0.5) * TAU / 8), y + r * 0.1 * sin((i + 0.5) * TAU / 8)), g.arc(x, y, r * 0.76, (i * TAU) / 8 + 0.07, ((i + 1) * TAU) / 8 - 0.07), g.fill();
}
export function chorale(k: Main, v: Dit<"chorale">): Enfants {
  const h = k.el("h2", { class: "centre" }, ""), pas = k.el("div", { class: "perles" }), grille = k.el("div", { class: "choeur" });
  let chante = [-9, -9, -9, -9], T = 0, faits = v.faits;
  const range = () => grille.replaceChildren(...v.ordre.map((c) => {
    const b = k.el("button", { "aria-label": ["Rouge", "Jaune", "Vert", "Bleu"][c] }, k.toile((g, w, H, t) => (T = t, chanteur(g, c, w / 2, H * 0.6, min(w, H) * 0.42, t, clamp(1 - (t - chante[c]) * 2.6))), true));
    b.style.background = TONS_CHANT[c][2];
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!v.joue || v.faux || faits >= v.n) return;
      chante = chante.map((x, i) => (i === c ? T : x)), faits++;
      k.vibre(22), k.bip(523 * [1, 1.26, 1.498, 2][c], 0.2, "triangle"), k.dis({ r: "note", i: c }), marque();
    });
    return b;
  }));
  const marque = () => {
    h.textContent = v.dit;
    pas.replaceChildren(...Array.from({ length: v.n }, (_, i) => k.el("i", { class: v.faux && i === faits - 1 ? "faux" : i < faits ? "la" : "" })));
    grille.className = `choeur ${v.joue && !v.faux ? "" : "dort"}`;
  };
  range(), marque();
  k.suivre((x) => {
    if (x.t !== "chorale") return;
    const tourne = x.ordre.join() !== v.ordre.join(), neuf = x.joue !== v.joue;
    v = x;
    if (neuf || x.faux) faits = x.faits;
    if (tourne) range();
    marque();
  });
  return [h, pas, grille];
}
export function plinko(k: Main, v: Dit<"plinko">, vise: (v: { dit: string }) => Enfants): Enfants {
  if (v.phase === "vise") return vise({ dit: "Je saute d’ici" });
  const coup = (d: -1 | 1) => k.el("button", { class: "hanche", "aria-label": d < 0 ? "Un coup vers la gauche" : "Un coup vers la droite", onclick: () => {
    if (!v.hanche) return;
    v = { ...v, hanche: false }, k.vibre([80, 30, 40]), k.bip(140, 0.18, "square", 60), k.dis({ r: "hanche", d }), l.forEach((b) => (b.disabled = true));
  } }, k.toile((g, w, H, t) => {
    const x = w / 2 + d * (6 + 7 * sin(t * 6)), y = H / 2, s = min(w, H) * 0.26;
    g.fillStyle = "#fff1d6", g.beginPath(), g.moveTo(x + d * s, y), g.lineTo(x - d * s * 0.5, y - s), g.lineTo(x - d * s * 0.5, y + s), g.fill();
  }, true));
  const l = ([-1, 1] as const).map(coup);
  l.forEach((b) => (b.disabled = !v.hanche));
  k.suivre((x) => x.t === "plinko" && ((v = x), l.forEach((b) => (b.disabled = !v.hanche))));
  return [k.el("h2", { class: "centre" }, "Un coup de hanche ?"), k.el("div", { class: "hanches" }, ...l), k.el("small", { class: "centre" }, "Un seul par chute. Toute la table le sent.")];
}
export function bluff(k: Main, v: Dit<"bluff">): Enfants {
  let face = 0, n = 0;
  const h = k.el("h2", { class: "centre" }, ""), miens = k.el("div", { class: "gobelet" }), dernier = k.el("p", { class: "pari" }), faces = k.el("div", { class: "faces" }), nb = k.el("b", {}, ""), moins = k.el("button", { "aria-label": "Un de moins", onclick: () => pousse(-1) }, "−"), plus = k.el("button", { "aria-label": "Un de plus", onclick: () => pousse(1) }, "+"), ok = k.el("button", { class: "gros vert", onclick: () => {
    if (!v.tour || !monte(v.pari, { n, v: face }, v.total)) return;
    k.vibre(40), k.dis({ r: "pari", a: "monte", c: n, v: face }), (v = { ...v, tour: false }), marque();
  } }, "J’annonce"), non = k.el("button", { class: "gros rose", onclick: () => {
    if (!v.tour || !v.pari) return;
    k.vibre([60, 40, 90]), k.dis({ r: "pari", a: "menteur", c: 0, v: 0 }), (v = { ...v, tour: false }), marque();
  } }, "Menteur !");
  const pousse = (d: number) => ((n = clamp(n + d, mini(v.pari, face), v.total)), k.vibre(12), k.bip(400 + n * 40, 0.06), marque());
  const dessin = (q: number, garde = false) => k.toile((g, w, H) => de(g, q, w / 2, H / 2, min(w, H) * 0.86, 0, garde));
  const choisit = (f: number) => ((face = f), (n = max(mini(v.pari, f), min(n, v.total))), k.vibre(12), marque());
  const range = () => {
    miens.replaceChildren(...v.des.map((d) => dessin(d, d === 1)));
    // The best guess to start from: what one has, and the smallest claim allowed.
    const mieux = [2, 3, 4, 5, 6].filter((f) => mini(v.pari, f) <= v.total).sort((a, b) => combien([v.des], b) - mini(v.pari, b) - (combien([v.des], a) - mini(v.pari, a)))[0] ?? 6;
    face = mieux, (n = mini(v.pari, mieux));
    faces.replaceChildren(...[2, 3, 4, 5, 6].map((f) => k.el("button", { "aria-label": `Des ${f}`, onclick: () => choisit(f) }, dessin(f))));
  };
  const marque = () => {
    h.textContent = v.tour ? "À vous" : v.qui ? `${v.qui} réfléchit…` : "…";
    dernier.replaceChildren(...(v.pari ? [k.el("span", {}, `${v.pari.qui} : au moins ${v.pari.n}`), dessin(v.pari.v)] : [k.el("span", {}, `${v.total} dés sur la table. Les as valent tout.`)]));
    faces.querySelectorAll("button").forEach((b, i) => (b.setAttribute("aria-pressed", String(i + 2 === face)), (b.disabled = !v.tour || mini(v.pari, i + 2) > v.total)));
    nb.textContent = `Au moins ${n}`;
    ok.disabled = !v.tour || !monte(v.pari, { n, v: face }, v.total), (non.disabled = !v.tour || !v.pari), (moins.disabled = !v.tour || n <= mini(v.pari, face)), (plus.disabled = !v.tour || n >= v.total);
  };
  range(), marque();
  k.suivre((x) => {
    if (x.t !== "bluff") return;
    if (x.tour && !v.tour) k.vibre([60, 50, 60]);
    const neuf = x.des.join() !== v.des.join() || x.tour !== v.tour || x.pari?.n !== v.pari?.n || x.pari?.v !== v.pari?.v;
    v = x;
    if (neuf) range();
    marque();
  });
  return [h, miens, dernier, faces, k.el("div", { class: "pas mise" }, moins, nb, plus), k.el("div", { class: "paire" }, non, ok)];
}
export function grue(k: Main, v: Dit<"grue">): Enfants {
  const b = k.el("button", { class: "lache" }, k.toile((g, w, H, t) => {
    const s = min(w, H), y = H * 0.44 + (v.tour ? 0.03 * s * sin(t * 5) : 0);
    g.strokeStyle = "#fff1d6", (g.lineWidth = s * 0.045), (g.lineCap = "round"), g.beginPath(), g.moveTo(w / 2, 0), g.lineTo(w / 2, y - s * 0.2), g.stroke();
    g.beginPath(), g.arc(w / 2, y - s * 0.06, s * 0.13, -PI / 2, PI * 0.8), g.stroke();
    write(g, v.tour ? "Lâcher !" : "…", w / 2, y + s * 0.3, { size: s * 0.17, color: v.tour ? "#2b1230" : "#fff1d6" });
    if (v.tour) (g.strokeStyle = "rgba(43,18,48,.3)"), (g.lineWidth = 4), box(g, 12, 12, w - 24, H - 24, 30), g.stroke();
  }, true)), h = k.el("h2", { class: "centre" }, "");
  const marque = () => ((h.textContent = v.tour ? "Bien au milieu…" : v.qui ? `${maj(v.qui)} vise…` : "C’est parti…"), (b.disabled = !v.tour));
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (!v.tour) return;
    k.vibre(60), k.bip(300, 0.16, "square", 90), k.dis({ r: "ok" }), (v = { ...v, tour: false }), marque();
  });
  marque();
  k.suivre((x) => {
    if (x.t !== "grue") return;
    if (x.tour && !v.tour) k.vibre([50, 40, 50]);
    v = x, marque();
  });
  return [h, b];
}
