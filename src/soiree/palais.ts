// The labyrinth: one has the plan, the other one the legs; two floors, and never the same ones.
import { chose, habitant, type Chose } from "./choses";
import { Nuage } from "./asterion";
import { distances, pas } from "./dedale";
import { avance, bougeHaie, etage, perce, vers, voisin, voit, type Etage } from "./etages";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { COURSES, DECORS, LUBIES, MAMIE, TROUVAILLES, type Course, type Decor, type Habitant, type Lubie } from "./mots-palais";
import { autre, CX, maj, nomDe, regardezLeMur } from "./outils";
import { abs, back, box, clamp, cos, disc, exp, floor, hypot, lerp, max, min, PI, pick, random, shuffle, sin, smooth, TEXTE, write, type G } from "./pinceau";
import { tete } from "./tetes";

const L = 8, H = 5, A = 106, X = CX - (L * A) / 2, Y = 124, LARGE = L * A, HAUT = H * A;
const centre = (c: number) => [X + (c % L + 0.5) * A, Y + (floor(c / L) + 0.5) * A] as const;
/** Two tiles, the walls, how thick, and the frame. */
const PEAUX: Record<Decor, [string, string, string, number, string]> = {
  palais: ["#7b5a73", "#8a6780", "#e9cfa8", 13, "#ffc94d"],
  frigo: ["#c7e6f2", "#d8f0f8", "#ffffff", 15, "#5cc9ff"],
  jardin: ["#6fb35f", "#7bc06a", "#1f6b3a", 26, "#a6e36a"],
  manoir: ["#4c3f6b", "#574879", "#a893d6", 13, "#b794ff"],
  metro: ["#c3cad6", "#d3d9e3", "#2f5fb8", 15, "#ffd23f"],
  egouts: ["#4f7360", "#587f6a", "#a9b89f", 17, "#7be0a6"],
  musee: ["#a94a3c", "#b85646", "#ffe0a8", 13, "#ffc94d"],
  boite: ["#2a1440", "#33194c", "#ff6bd6", 11, "#ff5dd8"],
  grenier: ["#8a6238", "#976d42", "#e6cba0", 14, "#ffb648"],
};
const RAILS = ["#ff5d8f", "#ffc94d", "#5cc9ff"];
/** What does not move is painted once: the floor, then the walls. */
function sol(e: Etage): HTMLCanvasElement {
  const c = document.createElement("canvas"), K = 1.2, g = c.getContext("2d")!, [a, b, m, w] = PEAUX[e.decor];
  c.width = LARGE * K, (c.height = HAUT * K);
  g.setTransform(K, 0, 0, K, -X * K, -Y * K);
  for (let i = 0; i < L * H; i++) {
    const [x, y] = centre(i), n = (i * 37 + floor(i / L) * 11) % 7;
    g.fillStyle = (i + floor(i / L)) % 2 ? a : b;
    g.fillRect(x - A / 2, y - A / 2, A, A);
    if (e.decor === "grenier") {
      g.fillStyle = "rgba(60,30,10,.28)";
      for (let k = 1; k < 4; k++) g.fillRect(x - A / 2, y - A / 2 + (k * A) / 4, A, 2);
    } else if (e.decor === "jardin") {
      g.strokeStyle = "rgba(30,90,40,.45)", (g.lineWidth = 3), g.beginPath();
      for (let k = 0; k < 4; k++) g.moveTo(x - 34 + ((n * 13 + k * 23) % 68), y + 20 - ((n + k * 17) % 48)), g.lineTo(x - 30 + ((n * 13 + k * 23) % 68), y + 9 - ((n + k * 17) % 48));
      g.stroke();
      if (n === 2) g.fillStyle = "#ffd3e2", disc(g, x + 20, y - 18, 7), g.fill(), (g.fillStyle = "#ffc94d"), disc(g, x + 20, y - 18, 3), g.fill();
    } else if (e.decor === "metro") {
      g.strokeStyle = "rgba(60,80,120,.16)", (g.lineWidth = 2), g.strokeRect(x - A / 2, y - A / 2, A / 2, A / 2), g.strokeRect(x, y, A / 2, A / 2);
    } else {
      g.fillStyle = "rgba(0,0,0,.12)";
      if (n === 0) disc(g, x + 22, y + 26, 12, 7), g.fill();
      if (n === 1) g.fillRect(x - 36, y - 30, 22, 5), g.fillRect(x - 30, y - 22, 12, 5);
      if (n === 3 && e.decor === "manoir") disc(g, x, y, 34), g.fill(), (g.fillStyle = b), disc(g, x, y, 26), g.fill();
    }
    if (e.glace.includes(i)) {
      g.fillStyle = "#86cdee", box(g, x - A / 2 + 3, y - A / 2 + 3, A - 6, A - 6, 12), g.fill();
      g.strokeStyle = "rgba(255,255,255,.85)", (g.lineWidth = 6), (g.lineCap = "round"), g.beginPath(), g.moveTo(x - 28, y - 4), g.lineTo(x - 4, y - 28), g.moveTo(x - 8, y + 14), g.lineTo(x + 24, y - 18), g.stroke();
    }
    if (e.courants.some(([k]) => k === i)) g.fillStyle = "#2f9c86", box(g, x - A / 2 + 5, y - A / 2 + 5, A - 10, A - 10, 14), g.fill();
    const gare = e.gares.findIndex((p) => p.includes(i));
    if (gare >= 0) {
      g.fillStyle = RAILS[gare], box(g, x - 34, y - 40, 68, 80, 14), g.fill();
      g.fillStyle = "rgba(20,14,40,.85)", box(g, x - 26, y - 30, 52, 70, 9), g.fill();
      g.fillStyle = RAILS[gare], g.fillRect(x - 2, y - 30, 4, 70);
    }
  }
  g.strokeStyle = m, (g.lineWidth = w), (g.lineCap = "round"), g.beginPath();
  for (let i = 0; i < L * H; i++) {
    const [x, y] = centre(i), d = A / 2;
    if (!(e.murs[i] & 1) && i % L < L - 1) g.moveTo(x + d, y - d), g.lineTo(x + d, y + d);
    if (!(e.murs[i] & 2) && i < L * (H - 1)) g.moveTo(x - d, y + d), g.lineTo(x + d, y + d);
  }
  g.stroke();
  if (e.decor === "jardin") {
    g.strokeStyle = "#2f8a4c", (g.lineWidth = 12), g.setLineDash([2, 17]), g.stroke(), g.setLineDash([]);
  }
  if (e.porte) {
    const [[x1, y1], [x2, y2]] = e.porte.map((k) => centre(k)), x = (x1 + x2) / 2, y = (y1 + y2) / 2, v = x1 !== x2;
    g.save(), g.translate(x, y), v || g.rotate(PI / 2);
    g.fillStyle = "#7a4522", box(g, -11, -A / 2 + 5, 22, A - 10, 6), g.fill(), (g.fillStyle = "#ffc94d"), disc(g, 0, 8, 8), g.fill();
    g.restore();
  }
  return c;
}
/** A hole of light in the dark: made once for each size. */
const lueurs = new Map<number, HTMLCanvasElement>();
function nuit(g: G, x: number, y: number, r: number) {
  const n = Math.round(r / 12) * 12, R = 240;
  let c = lueurs.get(n);
  if (!c) {
    c = document.createElement("canvas"), (c.width = c.height = R * 2);
    const h = c.getContext("2d")!, d = h.createRadialGradient(R, R, R * 0.25, R, R, R);
    d.addColorStop(0, "rgba(15,6,20,0)"), d.addColorStop(0.6, "rgba(15,6,20,.5)"), d.addColorStop(1, "rgba(15,6,20,.985)");
    h.fillStyle = d, h.fillRect(0, 0, R * 2, R * 2);
    lueurs.set(n, c);
  }
  g.fillStyle = "rgba(15,6,20,.985)";
  const a = X - 20, b = Y - 20, w = LARGE + 40, h = HAUT + 40;
  // One point too much on each side: no light through the seams.
  g.fillRect(a, b, w, max(0, y - r - b + 1)), g.fillRect(a, y + r - 1, w, max(0, b + h - y - r)), g.fillRect(a, y - r, max(0, x - r - a + 1), r * 2), g.fillRect(x + r - 1, y - r, max(0, a + w - x - r), r * 2);
  g.drawImage(c, x - r, y - r, r * 2, r * 2);
}
interface Vivant {
  k: Habitant;
  c: number;
  x: number;
  y: number;
  /** When it moves next; which way it looks. */
  va: number;
  d: number;
  pas: number;
}
export async function palais(j: Jeu) {
  const course = j.tire("course", Object.keys(COURSES) as Course[]), quoi = (Object.keys(COURSES) as Course[])[course], [nom, but2] = COURSES[quoi], decors = Object.keys(DECORS) as Decor[], lubies = Object.keys(LUBIES) as Lubie[], de = j.temps;
  let jambes: Qui = pick(DEUX), cadeau = false, gagne = false, reste = 0, loin = 9;
  for (let n = 0; n < 2; n++) {
    const decor = decors[j.tire("decor", decors)], lubie = n ? lubies[j.tire("lubie", lubies)] : null, e = etage(decor, n ? 1 : 2);
    // Before anything: where, what for, and what is wrong this time.
    const pret: [boolean, boolean] = [false, false], [titre] = DECORS[decor];
    j.fait = pret;
    j.tableau((g, u) => {
      carte(g, CX, 392, 860, lubie ? 520 : 480, u, j.tons.carte, () => {
        write(g, n ? "2e étage" : "1er étage", 0, -198, { size: 38, color: j.tons.texte });
        write(g, titre, 0, -134, { w: 780, size: 82, rows: 1, color: PEAUX[decor][4] });
        chose(g, quoi, lubie ? -270 : 0, lubie ? 60 : 20 + 5 * sin(u * 3), lubie ? 74 : 92, u);
        if (lubie) write(g, LUBIES[lubie][0], 110, 30, { w: 520, size: 74, rows: 2, color: j.tons.vif }), write(g, but2, 110, 158, { w: 500, size: 44, rows: 1, color: j.tons.texte });
        else write(g, `Trouvez ${nom}`, 0, 178, { w: 780, size: 64, rows: 1, color: j.tons.texte });
      }, -0.012);
    });
    j.scene.sombre = 1;
    j.tous({ t: "mur", mot: titre, ok: "On y va" });
    j.ecoute = (i, r) => {
      if (r.r !== "ok" || pret[i]) return;
      pret[i] = true;
      j.change(i, { ok: undefined });
      if (pret[0] && pret[1]) j.sono.tais();
    };
    j.sono.jouer("carte");
    const dits = [n ? `decor.${decors.indexOf(decor)}` : `course.${course}`, n ? `lubie.${lubies.indexOf(lubie!)}` : `decor.${decors.indexOf(decor)}`];
    for (const d of dits) if (!pret[0] || !pret[1]) await j.dire(d, "doute", "montre");
    await j.jusqua(() => pret[0] && pret[1], 1.2);
    j.ecoute = null;
    j.fait = [false, false];
    if (n) jambes = autre(jambes);
    const r = await monte(j, e, lubie, quoi, jambes, n, reste);
    cadeau ||= r.cadeau;
    if (!r.ok) {
      loin = r.loin + (n ? 0 : 8);
      break;
    }
    reste = r.reste;
    if (n) gagne = true;
    else {
      j.sono.jouer("bon");
      j.scene.fete(CX, 300, 50);
      await j.dire(j.une("palais_etage"), "joie", "applaudit");
    }
  }
  if (!gagne) await j.dire(j.une("palais_perdu"), "doute");
  await fin(j, quoi, course, gagne);
  return { ok: gagne, note: gagne ? 0.65 + 0.35 * clamp(1 - (j.temps - de) / 210) : clamp(0.42 - loin * 0.02, 0.05), fois: gagne && cadeau ? 2 : 1 };
}
async function monte(j: Jeu, e: Etage, lubie: Lubie | null, quoi: Course, debut: Qui, n: number, bonus: number) {
  const T = () => j.temps, S = (n ? 62 : 80) + min(18, bonus * 0.5), sortie = e.buts[e.buts.length - 1], t0 = T(), boite = e.decor === "boite", somnambule = lubie === "somnambule", siamois = lubie === "siamois";
  let jambes = debut, ici = e.depart, base = e.depart, cle = false, ou = n ? -1 : e.buts[0], peau = sol(e), avant = t0, dernier = -9, bloque = 0, fou = -9, mord = -9, tombe = -9, lampe = -9, siffle = -9, piste = -9, haie = t0 + 9, gong = t0 + 14, vent = t0 + 8, pioche = false, cadeau = false, pouvoir = e.gens.some((x) => x.k === "fantome") ? 3 : 0, fini: boolean | null = null, cap = -1, dort = t0 + 1.2, bouge = -9, entre = t0, invisible = t0, bulle: { mot: string; de: number; x: number; y: number } | null = null, mot: { m: string; de: number } | null = null;
  const pos = [...centre(ici)], file: number[] = [], pieds: number[] = [ici], cogne: { c: number; d: number; t: number }[] = [], ouverts = new Set<number>(), souffle = new Nuage(), colle = new Map<number, number>(), gens: Vivant[] = e.gens.map((x, i) => ({ ...x, x: centre(x.c)[0], y: centre(x.c)[1], va: t0 + 2 + i * 0.4, d: 1, pas: e.ronde.length - 1 }));
  const but = () => (ou >= 0 ? ou : sortie), parle = (id: string, h?: Parameters<Jeu["dire"]>[1]) => void (j.sono.parole || j.dire(id, h).catch(() => 0)), dit = (m: string) => (mot = { m, de: T() });
  /** Green, orange, red: only where one dances. */
  const feu = () => (boite ? ((T() - t0) % 5.6 < 3.5 ? 0 : (T() - t0) % 5.6 < 4.2 ? 1 : 2) : 0);
  const vue = () => gens.map((x) => [x.k, x.c, x.d] as [Habitant, number, number]);
  const plan = () => ({ e: { decor: e.decor, l: e.l, h: e.h, murs: e.murs, trous: e.trous, glace: e.glace, courants: e.courants, gares: e.gares, porte: e.porte, cle: e.cle, toiles: e.toiles, bonus: e.bonus }, ici, but: but(), quoi: (ou >= 0 ? quoi : n ? "asterion" : "escalier") as Chose | "asterion", cle, gens: vue(), pouvoir });
  const montre = () => {
    if (siamois) return j.tous((i) => ({ t: "fleches", axe: (i === jambes ? 0 : 1) as 0 | 1, pouvoir, reste: j.reste }));
    j.montre(jambes, { t: "fleches", dort: somnambule || undefined, reste: j.reste });
    j.montre(autre(jambes), { t: "plan", ...plan(), vue: lubie ?? "", dit: lubie === "meugle" ? "Meuglez !" : "Guidez à la voix", reste: j.reste });
  };
  const suit = () => (siamois ? pouvoir && DEUX.forEach((i) => j.change(i, { pouvoir })) : j.change(autre(jambes), plan()));
  const perd = (s: number) => j.chrono && (j.chrono.fin -= s);
  /** Back to where one was sure of oneself. */
  const renvoie = (son: Parameters<Jeu["sono"]["jouer"]>[0], s = 5) => {
    j.sono.jouer(son);
    DEUX.forEach((i) => j.signe(i, "non"));
    j.scene.secousse = max(j.scene.secousse, 0.4);
    perd(s);
    dit(`- ${s} secondes`);
    ici = base;
    bloque = T() + 0.9;
    cap = -1;
  };
  const libre = (loinDe: number, d: number) => {
    const all = e.murs.map((_, i) => i).filter((c) => c !== e.cle && c !== but() && !e.trous.includes(c) && !e.gares.flat().includes(c) && !gens.some((x) => x.c === c)), far = all.filter((c) => abs((c % L) - (loinDe % L)) + abs(floor(c / L) - floor(loinDe / L)) >= d);
    return pick(far.length ? far : all);
  };
  const place = (x: Vivant, c: number) => ((x.c = c), ([x.x, x.y] = centre(c)));
  const croise = (x: Vivant) => {
    const [bx, by] = centre(x.c);
    if (x.k === "mamie") {
      bulle = { mot: pick(MAMIE), de: T(), x: bx, y: by };
      bloque = T() + 2.6;
      cap = -1;
      j.sono.jouer("pop", { rate: 0.7 });
      setTimeoutJeu(2.6, () => place(x, libre(ici, 3)));
    } else if (x.k === "souris") {
      j.sono.jouer("coule");
      if (ou < 0) {
        const v = (c: number) => vers(e, c).loin(ici, cle), cand = shuffle(e.murs.map((_, i) => i)).filter((c) => !e.trous.includes(c) && !e.gares.flat().includes(c) && c !== sortie && v(c) >= 3 && v(c) <= 8 && vers(e, sortie).loin(c, cle) >= 0);
        if (cand.length) (ou = cand[0]), dit("Volé !"), DEUX.forEach((i) => j.signe(i, "non"));
      } else (fou = T()), dit("Ça tourne !");
      place(x, libre(ici, 4));
    } else if (x.k === "facteur") {
      piste = T();
      j.sono.jouer("papier");
      dit("Un tuyau !");
      place(x, libre(ici, 4));
    } else if (x.k === "double") {
      j.sono.jouer("double");
      dit("On échange !");
      jambes = autre(jambes);
      place(x, libre(ici, 4));
      montre();
    } else if (x.k === "fantome") {
      renvoie("gronde");
      parle(j.une("palais_fantome"), "choc");
      place(x, libre(base, 5));
      x.va = T() + 4;
    } else if (x.k === "gardien") {
      if (T() < invisible) return;
      // He writes his report: time enough to get away.
      (invisible = T() + 4), (x.va = T() + 2.2);
      renvoie("sifflet");
      dit("Pris !");
    }
  };
  const taches: { t: number; f: () => void }[] = [], setTimeoutJeu = (s: number, f: () => void) => taches.push({ t: T() + s, f });
  const va = (d: number, seul = false) => {
    const now = T();
    if (fini !== null || now < bloque || (!seul && now - dernier < 0.14)) return;
    dernier = now;
    if (now - fou < 6) d = (d + 2) % 4;
    if (feu() === 2) return renvoie("sifflet"), dit("Vu !"), undefined;
    const t = e.toiles.includes(ici) ? (colle.get(ici) ?? 0) + 1 : 9;
    if (t < 3) {
      colle.set(ici, t), (mord = now), j.sono.jouer("ressort", { vol: 0.5, rate: 1 + t * 0.2 });
      return;
    }
    let w = avance(e, ici, d, cle);
    const devant = voisin(e, ici, d, cle), bete = gens.find((x) => x.k === "mouton" && x.c === devant && devant !== ici);
    if (!w.length || bete) {
      if (!bete && pioche && perce(e, ici, d)) {
        pioche = false, (peau = sol(e)), j.sono.jouer("casse"), j.scene.eclat(...centre(ici), "#e9cfa8", 26, 420), suit();
        w = avance(e, ici, d, cle);
      } else {
        mord = now;
        if (seul) cap = -1;
        if (bete) (bulle = { mot: "Bêêê", de: now, x: centre(bete.c)[0], y: centre(bete.c)[1] }), j.sono.jouer("meuh", { rate: 1.7, vol: 0.7 }), (bete.va = 0);
        else cogne.push({ c: ici, d, t: now }), j.sono.jouer("pop", { rate: 0.55, vol: 0.8 });
        j.scene.secousse = max(j.scene.secousse, 0.2);
        return;
      }
    }
    // As far as the goal, not beyond it.
    const stop = w.indexOf(but());
    if (stop >= 0) w = w.slice(0, stop + 1);
    file.push(...w);
    pieds.push(...w);
    ici = w[w.length - 1];
    j.sono.jouer("sabots", { vol: 0.35, rate: 1.5 + random() * 0.3 });
    if (w.length > 1) j.sono.jouer(e.gares.some((g) => g.includes(ici)) ? "train" : "glisse", { vol: 0.6 });
    if (w.includes(e.cle) && !cle) (cle = true), j.sono.jouer("piece"), dit("La clé !"), j.scene.eclat(...centre(e.cle), "#ffc94d", 18, 380);
    for (const c of w) {
      const b = e.bonus.findIndex(([k]) => k === c);
      if (b < 0) continue;
      const [[, k]] = e.bonus.splice(b, 1);
      j.sono.jouer("bon"), dit(TROUVAILLES[k]), j.scene.eclat(...centre(c), j.tons.or, 22, 420), DEUX.forEach((i) => j.signe(i, "oui"));
      if (k === "lampe") lampe = now;
      if (k === "sablier" && j.chrono) j.chrono.fin += 12;
      if (k === "sifflet") siffle = now;
      if (k === "pioche") pioche = true;
      if (k === "cadeau") cadeau = true;
    }
    if (e.trous.includes(ici)) {
      tombe = now, ouverts.add(ici);
      file.length = 0;
      renvoie("trappe");
    } else if (ici === but()) {
      if (ou >= 0) {
        ou = -1, (base = ici);
        j.sono.jouer("papier"), j.scene.eclat(...centre(ici), "#ffffff", 20, 420), DEUX.forEach((i) => j.signe(i, "oui"));
        dit(n ? "Récupéré !" : `${maj(nom_(quoi))} !`);
        parle(j.une("encore"), "joie");
      } else return void (fini = true);
    }
    for (const x of gens) if (w.includes(x.c) && x.k !== "mouton" && x.k !== "gardien") croise(x);
    for (const x of gens) if (x.k === "gardien" && now - siffle > 6 && voit(e, x.c, x.d, ici)) croise(x);
    suit();
  };
  const vit = (now: number) => {
    let change = false;
    for (const q of [...taches]) if (now >= q.t) taches.splice(taches.indexOf(q), 1), q.f(), (change = true);
    for (const x of gens) {
      if (now < x.va || now - siffle < 6 || now < bloque) continue;
      const libres = [0, 1, 2, 3].map((d) => [d, pas(e, x.c, d)]).filter(([, c]) => c !== x.c && !e.gares.flat().includes(c));
      if (x.k === "mamie") continue;
      change = true;
      if (x.k === "fantome") {
        x.va = now + (siamois || lubie === "boussole" ? 2.1 : 1.45);
        const dx = (ici % L) - (x.c % L), dy = floor(ici / L) - floor(x.c / L);
        x.c += abs(dx) > abs(dy) ? Math.sign(dx) : Math.sign(dy) * L;
      } else if (x.k === "gardien") {
        const [from, sens] = [abs(x.pas) % (e.ronde.length * 2 - 2), e.ronde.length - 1], at = (q: number) => e.ronde[q <= sens ? q : sens * 2 - q];
        x.pas = (from + 1) % (sens * 2);
        const c = at(x.pas), d = [0, 1, 2, 3].find((q) => pas(e, x.c, q) === c) ?? x.d;
        x.va = now + 0.85, (x.c = c), (x.d = d);
      } else if (libres.length) {
        // A sheep that is in the way does not come closer.
        const l = x.k === "mouton" ? libres.filter(([, c]) => c !== ici) : libres, q = pick(l.length ? l : libres);
        if (q[1] === ici && x.k === "mouton") continue;
        x.c = q[1], (x.d = q[0]);
        x.va = now + { souris: 1.15, mouton: 2.4, facteur: 0.75, double: 1.1 }[x.k as "souris"];
      }
      if (x.k === "gardien" ? voit(e, x.c, x.d, ici) : x.c === ici && x.k !== "mouton") croise(x);
    }
    if (e.decor === "jardin" && now > haie) {
      haie = now + 8.5;
      if (bougeHaie(e, ici, but(), cle)) (peau = sol(e)), (bouge = now), j.sono.jouer("fouet", { vol: 0.6 }), dit("Une haie a bougé"), (change = true);
    }
    if (lubie === "relais" && now > gong) (gong = now + 13), (jambes = autre(jambes)), j.sono.jouer("gong"), dit("On échange !"), montre();
    if (somnambule && cap >= 0 && now > dort && !e.toiles.includes(ici)) (dort = now + 0.62), feu() < 2 && va(cap, true);
    if (e.decor === "palais" && now > vent) {
      // He calls for help, in his own way; and it is strong enough to turn heads.
      const [mx, my] = centre(sortie), d = hypot(mx - pos[0], my - pos[1]) / A;
      vent = now + 15 + random() * 5, (fou = now);
      j.sono.jouer(`pet_${pick(["tuba", "cathedrale", "mouille", "moteur"] as const)}`, { vol: clamp(1.25 - d * 0.11, 0.3, 1), pan: clamp((mx - pos[0]) / 400, -0.9, 0.9) });
      souffle.souffle(mx, my, mx > pos[0] ? -1 : 1, 26, 2.2);
      if (random() < 0.7) parle(j.une("mino_secours"));
    } else if (e.decor !== "palais" && now > vent + 10) (vent = now + 14), random() < 0.6 && parle(j.une("mino_attend"));
    if (change) suit();
  };
  j.tableau((g, u) => {
    const now = T(), dt = min(0.05, now - avant), malade = now - fou < 6, f = feu(), or = PEAUX[e.decor][4];
    avant = now;
    if (fini === null) vit(now);
    souffle.step(dt);
    // Feet follow the path, cell after cell; doors are crossed at once.
    for (let v = dt * 1500; v > 0 && file.length; ) {
      const [x, y] = centre(file[0]), d = hypot(x - pos[0], y - pos[1]);
      if (d <= v) {
        v -= d, (pos[0] = x), (pos[1] = y);
        const c = file.shift()!, g1 = e.gares.find((p) => p.includes(c));
        if (g1 && file[0] !== undefined && g1.includes(file[0])) ([pos[0], pos[1]] = centre(file.shift()!)), j.scene.eclat(pos[0], pos[1], RAILS[e.gares.indexOf(g1)], 14, 300);
      } else (pos[0] += ((x - pos[0]) / d) * v), (pos[1] += ((y - pos[1]) / d) * v), (v = 0);
    }
    const chute = clamp((now - tombe) / 0.55);
    if (!file.length && chute >= 1) {
      const [x, y] = centre(ici), k = 1 - exp(-dt * 14);
      pos[0] = lerp(pos[0], x, k), (pos[1] = lerp(pos[1], y, k));
    }
    for (const x of gens) {
      const [tx, ty] = centre(x.c), k = 1 - exp(-dt * 9);
      x.x = lerp(x.x, tx, k), (x.y = lerp(x.y, ty, k));
    }
    const [px, py] = chute < 1 ? centre([...ouverts].pop()!) : pos;
    g.save();
    g.fillStyle = "#1a0d1f";
    box(g, X - 16, Y - 16, LARGE + 32, HAUT + 32, 22);
    g.fill();
    g.clip();
    g.drawImage(peau, X, Y, LARGE, HAUT);
    const R = now - lampe < 7 ? 900 : A * (siamois ? 2.7 : lubie === "boussole" ? 2.3 : 1.72) * (1 + 0.02 * sin(u * 11) + 0.015 * sin(u * 23)), pres = (c: number, plus = 0) => hypot(centre(c)[0] - px, centre(c)[1] - py) < R + 50 + plus;
    if (boite) {
      const temps = floor(now * 2.4);
      for (let c = 0; c < L * H; c++) {
        if (!pres(c)) continue;
        const [x, y] = centre(c);
        g.globalAlpha = f === 2 ? 0.62 : f ? 0.4 + 0.35 * sin(u * 26) : 0.5;
        g.fillStyle = f === 2 ? "#ff2f48" : f ? "#ff9f1c" : ["#ff5d8f", "#ffc94d", "#2ec4a6", "#5cc9ff", "#b794ff"][(c * 3 + floor(c / L) * 4 + temps) % 5];
        box(g, x - A / 2 + 9, y - A / 2 + 9, A - 18, A - 18, 10), g.fill();
      }
      g.globalAlpha = 1;
    }
    g.strokeStyle = "rgba(230,255,240,.8)", (g.lineWidth = 7), (g.lineCap = g.lineJoin = "round");
    for (const [c, d] of e.courants) if (pres(c)) {
      const [x, y] = centre(c);
      g.save(), g.translate(x, y), g.rotate((d * PI) / 2), g.beginPath();
      for (let i = 0; i < 2; i++) {
        const q = 24 - ((u * 46 + i * 26) % 52);
        g.moveTo(-16, q + 9), g.lineTo(0, q - 7), g.lineTo(16, q + 9);
      }
      g.stroke(), g.restore();
    }
    for (const c of e.toiles) if (pres(c) && (colle.get(c) ?? 0) < 3) chose(g, "araignee", ...centre(c), 50);
    for (const c of ouverts) (g.fillStyle = "#140a18"), disc(g, ...centre(c), 38, 31), g.fill();
    pieds.slice(-14).forEach((c, i, all) => {
      const [x, y] = centre(c);
      g.globalAlpha = (i / all.length) * 0.3;
      g.fillStyle = "#fff6e2";
      disc(g, x - 9, y + 24, 6, 9), g.fill(), disc(g, x + 9, y + 32, 6, 9), g.fill();
    });
    g.globalAlpha = 1;
    if (e.cle >= 0 && !cle) chose(g, "cle", centre(e.cle)[0], centre(e.cle)[1] + 4 * sin(u * 4), 30, u);
    for (const [c, k] of e.bonus) if (pres(c)) chose(g, k, centre(c)[0], centre(c)[1] + 4 * sin(u * 3 + c), 27, u);
    if (ou >= 0) chose(g, quoi, centre(ou)[0], centre(ou)[1] + 5 * sin(u * 4), 34, u);
    if (!n) chose(g, "escalier", ...centre(sortie), 34, u);
    else corne(g, ...centre(sortie), 34, u);
    for (const x of gens) {
      if (x.k === "gardien") {
        // His torch is seen from afar.
        g.fillStyle = "rgba(255,240,170,.34)";
        g.save(), g.translate(x.x, x.y), g.rotate((x.d * PI) / 2), g.beginPath(), g.moveTo(0, 0), g.lineTo(-A * 0.62, -A * 2), g.lineTo(A * 0.62, -A * 2), g.fill(), g.restore();
      }
      if (x.k === "double") tete(g, j.nom(jambes), x.x, x.y + 5 * sin(u * 6), 33, { t: j.scene.t + 1.4, joie: -0.6 });
      else habitant(g, x.k, x.x, x.y + 4 * sin(u * 5 + x.c), 34, u, x.d);
      if (now - siffle < 6) write(g, "z", x.x + 24, x.y - 30 - 6 * sin(u * 3), { size: 34, color: "#fff" });
    }
    if (now - lampe >= 7) nuit(g, px, py, R);
    // Two eyes in the dark, a little too near.
    for (const x of gens) if ((x.k === "fantome" || x.k === "gardien") && now - lampe >= 7) {
      const d = hypot(x.x - px, x.y - py);
      if (d < R * 0.8 || (x.k === "fantome" && d > A * 3.4)) continue;
      g.fillStyle = x.k === "gardien" ? "#ffe9a8" : "#e9f4ff";
      for (const s of [-1, 1]) disc(g, x.x + s * 11, x.y - 10, 6, 8), g.fill();
    }
    for (const b of cogne) {
      const v = 1 - (now - b.t) / 5;
      if (v <= 0) continue;
      const [x, y] = centre(b.c), d = A / 2, [ax, ay, bx, by] = [[-d, -d, d, -d], [d, -d, d, d], [-d, d, d, d], [-d, -d, -d, d]][b.d];
      g.globalAlpha = v, (g.strokeStyle = j.tons.vif), (g.lineWidth = 13), g.beginPath(), g.moveTo(x + ax, y + ay), g.lineTo(x + bx, y + by), g.stroke();
    }
    g.globalAlpha = 1;
    const kick = max(0, 1 - (now - mord) * 6) * 9, size = chute < 1 ? 38 * (1 - smooth(chute * 1.2)) : 38 * back((now - max(tombe + 0.55, entre)) * 4);
    g.save();
    g.translate(px + kick * sin(u * 60), py);
    if (now < invisible) g.globalAlpha = 0.55 + 0.35 * sin(u * 20);
    g.rotate(malade ? 0.5 * sin(u * 5) : chute < 1 ? chute * 5 : somnambule ? 0.12 * sin(u * 4) : 0);
    tete(g, j.nom(jambes), siamois ? -13 : 0, 0, max(1, siamois ? size * 0.8 : size), { t: j.scene.t, joie: malade || now < bloque ? -1 : 0.5 });
    if (siamois) tete(g, j.nom(autre(jambes)), 17, 0, max(1, size * 0.8), { t: j.scene.t + 1, joie: 0.4 });
    if (ou < 0) chose(g, quoi, 32, 24, 19, u);
    if (cle && e.porte) chose(g, "cle", -32, 24, 17, u);
    g.restore();
    if (now - piste < 7 && fini === null) {
      const d = vers(e, but()).route(ici, cle);
      if (d >= 0) {
        const q = 58 + 8 * sin(u * 9), r = (d * PI) / 2;
        g.save(), g.translate(px + sin(r) * q, py - cos(r) * q), g.rotate(r), (g.fillStyle = "#ffe45c"), g.beginPath(), g.moveTo(0, -22), g.lineTo(20, 12), g.lineTo(-20, 12), g.fill(), g.restore();
      }
    }
    souffle.draw(g);
    g.restore();
    g.strokeStyle = f === 2 ? "#ff2f48" : or;
    g.lineWidth = f === 2 ? 13 : 7;
    const jig = now - bouge < 0.5 ? 4 * sin(u * 70) : 0;
    box(g, X - 16 + jig, Y - 16, LARGE + 32, HAUT + 32, 22);
    g.stroke();
    if (bulle && now - bulle.de < 2.6) {
      const k = back((now - bulle.de) * 4), bx = clamp(bulle.x, X + 150, X + LARGE - 150), by = max(Y + 40, bulle.y - 74);
      g.save(), g.translate(bx, by), g.scale(k, k), (g.fillStyle = "#fff"), box(g, -160, -36, 320, 72, 30), g.fill(), g.beginPath(), g.moveTo(-14, 32), g.lineTo(14, 32), g.lineTo(clamp(bulle.x - bx, -90, 90), 58), g.fill();
      write(g, bulle.mot, 0, 2, { w: 290, size: 34, rows: 2, color: "#2b1230" }), g.restore();
    }
    const haut = malade ? "Ça tourne ! Tout est à l’envers !" : f === 2 ? "On ne bouge plus !" : ou >= 0 ? (n ? `Rattrapez ${nom_(quoi)} !` : `Trouvez ${nom_(quoi)}`) : n ? COURSES[quoi][1] : "À l’escalier !";
    write(g, haut, CX, 62, { w: 800, rows: 1, size: 50, color: malade ? "#b6e052" : f === 2 ? "#ff5d6e" : j.tons.or, shade: "rgba(0,0,0,.45)" });
    write(g, siamois ? `${maj(nomDe(j, jambes))} : gauche, droite   ·   ${maj(nomDe(j, autre(jambes)))} : haut, bas` : `Jambes : ${nomDe(j, jambes)}   ·   Plan : ${nomDe(j, autre(jambes))}`, CX, 706, { size: 32, family: TEXTE, weight: 650, color: j.tons.texte });
    if (pioche) chose(g, "pioche", X + 20, 706, 24, u);
    if (cadeau) chose(g, "cadeau", X + 72, 706, 24, u);
    if (mot && now - mot.de < 1.7) {
      const v = now - mot.de;
      g.globalAlpha = clamp((1.7 - v) * 3);
      write(g, mot.m, clamp(px, X + 190, X + LARGE - 190), max(Y + 40, py - 78 - v * 16), { size: 50 * back(v * 5), color: "#fff", shade: "rgba(0,0,0,.6)" });
      g.globalAlpha = 1;
    }
  });
  j.compte(S);
  montre();
  j.temoin = () => ({ ici, but: but(), route: vers(e, but()).route(ici, cle), jambes, siamois, fou: T() - fou < 6, feu: feu(), decor: e.decor, lubie, fini });
  j.ecoute = (i, r) => {
    if (r.r === "va" && [0, 1, 2, 3].includes(r.d)) {
      if (siamois ? r.d % 2 === (i === jambes ? 0 : 1) : i !== jambes) return;
      if (somnambule) return void ((cap = r.d), j.sono.jouer("pop", { vol: 0.4 }));
      va(r.d);
    } else if (r.r === "pouvoir" && pouvoir > 0) {
      const x = gens.find((q) => q.k === "fantome");
      if (!x) return;
      pouvoir--;
      j.sono.jouer("gronde", { rate: 1.5 });
      dit("Bouh !");
      place(x, libre(ici, 5)), (x.va = T() + 4);
      suit();
    }
  };
  await j.jusqua(() => fini !== null || j.reste <= 0, 400);
  const ok = !!fini, laisse = j.reste;
  fini = ok;
  j.ecoute = j.temoin = null;
  j.compte(null);
  j.sono.jouer(ok ? "bon" : "faux");
  regardezLeMur(j, ok ? (n ? "Sauvé !" : "On monte !") : "Trop tard…");
  await j.attendre(0.7);
  return { ok, reste: laisse, cadeau, loin: max(0, distances(e, ici)[but()]) };
}
const nom_ = (q: Course) => COURSES[q][0];
/** Himself, seen from above, waiting. */
export function corne(g: G, x: number, y: number, r: number, t: number) {
  g.save(), g.translate(x, y + 2 * sin(t * 4)), g.scale(r / 50, r / 50);
  g.strokeStyle = "#fff1d6", (g.lineWidth = 11), (g.lineCap = "round");
  for (const s of [-1, 1]) g.beginPath(), g.moveTo(s * 20, -22), g.quadraticCurveTo(s * 48, -24, s * 40, -50), g.stroke();
  g.fillStyle = "#7a4a34", disc(g, 0, 0, 34, 38), g.fill();
  g.fillStyle = "#e0b08c", disc(g, 0, 20, 24, 18), g.fill();
  g.fillStyle = "#2b1230";
  for (const s of [-1, 1]) disc(g, s * 13, -8, 5, 6), g.fill(), disc(g, s * 8, 20, 4, 5), g.fill();
  g.restore();
}
// --- His place ---------------------------------------------------------------------------------------
const CHEZ: Record<Course, 0 | 1 | 2 | 3 | 4> = { papier: 0, slip: 0, cles: 1, telecommande: 2, chargeur: 2, lunettes: 2, croquettes: 2, doudou: 3, cafe: 4, pizza: 4, briquet: 4, tirebouchon: 4 };
function chez(g: G, k: 0 | 1 | 2 | 3 | 4, quoi: Course) {
  const [m, s] = [["#3f7f95", "#2a5a6c"], ["#8c6a9c", "#5b4068"], ["#b5674f", "#6b3a34"], ["#3d4a86", "#28305c"], ["#e0a94c", "#8d5f2c"]][k], x0 = CX - 380;
  g.fillStyle = m, g.fillRect(x0, 60, 760, 540), (g.fillStyle = s), g.fillRect(x0, 590, 760, 200);
  g.fillStyle = "rgba(255,255,255,.12)";
  if (k === 0) {
    for (let x = 0; x < 11; x++) g.fillRect(x0 + x * 76, 60, 3, 530);
    for (let y = 0; y < 8; y++) g.fillRect(x0, 60 + y * 74, 760, 3);
    if (quoi === "slip") {
      g.strokeStyle = "#dfe9f2", (g.lineWidth = 12), (g.lineCap = "round"), g.beginPath(), g.moveTo(x0 + 90, 590), g.lineTo(x0 + 90, 170), g.quadraticCurveTo(x0 + 96, 130, x0 + 160, 134), g.stroke();
      g.fillStyle = "#dfe9f2", box(g, x0 + 132, 130, 66, 20, 10), g.fill();
    }
  } else if (k === 1) {
    g.fillStyle = "#5a3421", box(g, x0 + 60, 170, 190, 420, 10), g.fill(), (g.fillStyle = "#744830"), box(g, x0 + 84, 200, 142, 150, 8), g.fill(), box(g, x0 + 84, 380, 142, 180, 8), g.fill(), (g.fillStyle = "#ffc94d"), disc(g, x0 + 226, 390, 10), g.fill();
    write(g, "34", x0 + 155, 150, { size: 34, color: "#ffc94d" });
    g.fillStyle = "#c9823f", box(g, x0 + 60, 612, 200, 40, 8), g.fill(), write(g, "Meuh", x0 + 160, 634, { size: 28, color: "#fff1d6" });
  } else if (k === 2) {
    g.fillStyle = "#7d3f6b", box(g, x0 + 90, 360, 580, 250, 50), g.fill(), (g.fillStyle = "#98518a"), box(g, x0 + 130, 470, 500, 130, 30), g.fill(), (g.fillStyle = "#7d3f6b"), box(g, x0 + 50, 440, 110, 180, 40), g.fill(), box(g, x0 + 600, 440, 110, 180, 40), g.fill();
    g.fillStyle = "#ffe9a8", g.beginPath(), g.moveTo(x0 + 640, 130), g.lineTo(x0 + 700, 130), g.lineTo(x0 + 728, 210), g.lineTo(x0 + 612, 210), g.fill();
  } else if (k === 3) {
    g.fillStyle = "#fff2c9", disc(g, x0 + 610, 170, 56), g.fill(), (g.fillStyle = m), disc(g, x0 + 586, 156, 50), g.fill();
    g.fillStyle = "#8d5a3b", box(g, x0 + 90, 330, 580, 90, 24), g.fill(), (g.fillStyle = "#fff6ea"), box(g, x0 + 110, 420, 540, 190, 30), g.fill(), (g.fillStyle = "#ff9fc4"), box(g, x0 + 110, 500, 540, 130, 26), g.fill();
  } else {
    g.fillStyle = "#fff1d6", box(g, x0 + 60, 130, 200, 150, 10), g.fill(), (g.fillStyle = "#8fd3ee"), g.fillRect(x0 + 74, 144, 80, 122), g.fillRect(x0 + 166, 144, 80, 122);
    g.fillStyle = "#6b3f22", box(g, x0 + 30, 470, 700, 34, 10), g.fill(), g.fillRect(x0 + 70, 500, 26, 130), g.fillRect(x0 + 664, 500, 26, 130);
    if (quoi === "briquet") {
      g.fillStyle = "#ffb3cf", box(g, x0 + 540, 390, 150, 82, 14), g.fill(), (g.fillStyle = "#fff"), box(g, x0 + 540, 384, 150, 26, 12), g.fill();
      for (let i = 0; i < 4; i++) (g.fillStyle = ["#5cc9ff", "#ffc94d", "#2ec4a6", "#ff5d8f"][i]), g.fillRect(x0 + 562 + i * 32, 348, 9, 38);
    }
    if (quoi === "tirebouchon") g.fillStyle = "#1f5f3a", box(g, x0 + 590, 330, 52, 142, 16), g.fill(), g.fillRect(x0 + 605, 280, 22, 60), (g.fillStyle = "#fff1d6"), box(g, x0 + 594, 380, 44, 50, 4), g.fill();
  }
}
async function fin(j: Jeu, quoi: Course, k: number, ok: boolean) {
  const { la, mino } = j.scene, trone = quoi === "papier", lieu = CHEZ[quoi];
  mino.dos = false;
  mino.regard = 0;
  let vu = j.temps;
  if (ok) j.scene.fete(CX, 300, 70);
  j.tableau((g, u) => {
    const dt = min(0.05, j.temps - vu);
    vu = j.temps;
    mino.allure = ok && u > 0.5 ? (quoi === "doudou" && u > 3 ? "dort" : "content") : trone ? "assis" : ok ? "pose" : "fige";
    mino.step(dt);
    g.save();
    box(g, CX - 380, 60, 760, 700, 30);
    g.clip();
    chez(g, lieu, quoi);
    g.save();
    g.translate(CX, 712), g.scale(0.92, 0.92);
    mino.draw(g);
    g.restore();
    if (ok) {
      const a = min(1, u * 1.4);
      g.save(), g.translate(CX + 235, 235 + a * 40 - abs(sin(u * 5)) * 22), g.rotate(0.12 * sin(u * 4)), chose(g, quoi, 0, 0, 62 * back(u * 2), u), g.restore();
    }
    g.restore();
    g.strokeStyle = ok ? j.tons.or : j.tons.vif, (g.lineWidth = 8), box(g, CX - 380, 60, 760, 700, 30), g.stroke();
  });
  la.x = la.to = 1900;
  await j.dire(ok ? `mino_course.${k}` : j.une("mino_secours"), ok ? "choc" : "doute");
  await j.attendre(0.7);
}
