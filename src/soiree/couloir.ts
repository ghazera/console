// The same corridor, floor after floor. One of you walks, the other one looks; it takes both to turn back.
import { BOUT, change, chemin, DEBUT, FIN, L, modele, motDe, programme, W, type Anomalie, type Contenu, type Decor } from "./couloir-plan";
import { Couloir3D, imagesDe, type Corps } from "./couloir3d";
import { keep, kept } from "./fil";
import { DEUX, type Qui } from "./jeu";
import { battement } from "./joute";
import { charge, grain, image } from "./maison-dessin";
import { son, type Manche } from "./outils";
import { abs, clamp, cos, exp, floor, lerp, max, min, PI, random, sin, smooth, type G } from "./pinceau";
import { tete } from "./tetes";
import type { Occasion } from "./textes";

const serif = (g: G, s: string, x: number, y: number, k: number, c = "#e9e2d2", a = 1) => { g.save(), (g.globalAlpha *= a), (g.font = `italic 400 ${k}px Georgia, serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.shadowColor = "#000"), (g.shadowBlur = 16), (g.fillStyle = c), g.fillText(s, x, y, 1500), g.restore(); };
/** Which place last time, and what has already been seen there: the oldest first. */
const memoire = (): { d: Decor | ""; vus: string[] } => { try { return { d: "", vus: [], ...JSON.parse(kept("soiree.couloir") ?? "{}") }; } catch { return { d: "", vus: [] }; } };
const ERREURS = 3, ETAGES = 5, PATIENCE = 40;
const PASSANTS = ["", "-sourire", "-vide", "-dos"].flatMap((v) => Array.from({ length: 8 }, (_, i) => `passant${v}-${i}`));
export const couloir: Manche["joue"] = async (j) => {
  const m = memoire(), decor: Decor = m.d ? (m.d === "hotel" ? "bains" : "hotel") : random() < 0.5 ? "hotel" : "bains", ref = modele(decor), suite = programme(decor, 18, m.vus), vus = [...m.vus];
  let trois: Couloir3D;
  const rien = { ok: true, note: 0.5, annule: true };
  try { trois = new Couloir3D(ref); } catch { return rien; }
  let pret = false, c: Contenu = ref, a: Anomalie | null = null, n = -1, etage = ETAGES, fautes = 0, bons = 0, phase: "attend" | "va" | "fin" | "perdu" = "attend";
  let s = 0, dir: 1 | -1 = 1, tour = 0, vit = 0, metres = 0, pas_ = 0, dans = 0, jambes: Qui = random() < 0.5 ? 0 : 1, marche = false, votes = [-9, -9], ax = 0, ay = 0, rx = 0, ry = 0;
  let mot = "", ton = "#e9e2d2", quand = -99, blanc = 0, peur = 0, qui = "", vieux = 0, noirci = 0, sec = 0, homme = { x: 0.55, z: -L - 1.2, pas: 0, la: false, d: 0 }, tournee = 0, cri = false;
  const pas = battement(j), entre = () => s > DEBUT + 1.4 && s < FIN + 0.2, visite = () => n === 0;
  const jouer = (q: string, vol = 1, o: { pan?: number; rate?: number; apres?: number } = {}) => j.sono.jouer(q as never, { vol, ...o });
  const dit = (x: string, k = "#e9e2d2") => ((mot = x), (ton = k), (quand = j.temps));
  const parle = (o: Occasion) => j.dire(j.une(o)).catch(() => undefined);
  const tel = () => DEUX.forEach((i) => j.montre(i, { t: "couloir", role: i === jambes ? "jambes" : "yeux", ouvert: phase === "va" && !visite() && entre(), vote: votes[i] > 0, autre: votes[i ? 0 : 1] > 0, retour: dir < 0 }));
  let dernier = "";
  /** The telephones are told only what changes. */
  const suit = () => { const k = `${phase} ${jambes} ${entre()} ${votes.map((x) => x > 0)} ${dir} ${n}`; if (k !== dernier) (dernier = k), phase === "va" && tel(); };
  const nouveau = () => {
    n++, (s = 0), (dir = 1), (tour = 0), (dans = 0), (votes = [-9, -9]), (marche = false), (homme = { x: 0.55, z: -L - 1.2, pas: 0, la: false, d: 0 }), (tournee = 0), (cri = false), (noirci = 0), (sec = 0);
    if (n) jambes = jambes ? 0 : 1;
    trois.etage = etage, (trois.sortie = etage === 0 && phase !== "perdu"), (a = n && etage ? suite.shift() ?? null : null), (c = change(ref, a));
    if (a) { const k = vus.indexOf(a); k >= 0 && vus.splice(k, 1), vus.push(a); }
    trois.monte(c, ref);
    if (etage && random() < 0.22 && n > 1) setTimeout(() => phase === "va" && !j.sono.parole && void parle("nain_conseil"), 5200);
  };
  /** At the corner: it was right, or it was not. */
  const juge = (fuite: boolean, pris = false) => {
    const ok = !pris && fuite === !!a, avant = a;
    if (n > 0) {
      ok ? (bons++, (etage = max(0, etage - 1))) : (fautes++, (etage = min(ETAGES, etage + 1)));
      dit(pris ? "Trop tard." : ok ? (avant ? motDe(avant) : "Rien n’avait changé") : avant ? motDe(avant) : "Rien n’avait changé", ok ? "#a9d8b4" : "#e08a7a");
      j.joie = ok ? [0.8, 0.8] : [-0.8, -0.8], DEUX.forEach((i) => j.signe(i, ok ? "oui" : "non")), jouer(ok ? "carillon" : "tocsin", ok ? 0.55 : 0.5, { rate: ok ? 1 : 0.8 });
      if (!pris && random() < 0.4) void parle(ok ? (avant ? "couloir_vu" : "couloir_calme") : avant ? "couloir_rate" : "couloir_peur");
    }
    if (fautes >= ERREURS) phase = "perdu";
    nouveau();
  };
  /** Something reached you. */
  const attrape = (image_: string) => { if (peur > 0) return; (peur = 1.5), (qui = image_), jouer("sursaut", 1), jouer("cor", 0.8), DEUX.forEach((i) => j.signe(i, "toc")); };
  const avance = (dt: number) => {
    const auto = dir > 0 ? s < DEBUT + 1.4 || s > FIN : s < DEBUT, court = dir < 0 ? 3.1 : 1.85, veut = phase === "attend" || peur > 0 ? 0 : phase !== "va" ? 1.5 : auto ? 2.3 : marche ? court : 0;
    if (phase === "attend") return;
    if (entre() && peur <= 0) dans += dt;
    // Turning round takes a second; then one runs.
    tour = dir < 0 ? min(1, tour + dt / 0.75) : max(0, tour - dt / 0.75);
    vit = lerp(vit, tour > 0 && tour < 1 ? 0 : veut, 1 - exp(-dt * 6)), (s += dir * vit * dt), (metres += vit * dt);
    if (floor(metres / 0.74) !== pas_) (pas_ = floor(metres / 0.74)), jouer(pas_ % 2 ? "pas_a" : "pas_b", decor === "hotel" ? 0.34 : 0.55, { rate: (decor === "hotel" ? 0.82 : 1.06) + random() * 0.08, pan: pas_ % 2 ? -0.12 : 0.12 }), c.son === "echo" && jouer("pas_b", 0.5, { rate: 0.8, apres: 0.33, pan: 0.4 }), (vieux = j.temps);
    if (c.son === "echo" && vieux && j.temps - vieux > 0.7 && marche === false) (vieux = 0), [0.1, 0.62].forEach((q) => jouer("pas_b", 0.5, { rate: 0.8, apres: q, pan: 0.4 }));
    // Things one can only hear.
    if (entre() && j.temps > sec) {
      if (c.son === "souffle") (sec = j.temps + 3.1), jouer("respire", 0.85, { pan: 0.5 * sin(j.temps), rate: 0.86 });
      if (c.son === "toc") { sec = j.temps + 2.6 + random() * 1.6; const p = c.portes[2], d = abs(p.z - chemin(s).z); jouer("toque", clamp(1.1 - d / 11, 0.12, 1), { pan: p.s * 0.6, rate: 0.9 }); }
    }
    const cam = chemin(s), h = c.passant;
    // The man: he comes towards you, passes by, and goes.
    if (h && s > DEBUT + 0.6 && etage && phase === "va") {
      if (h.mur) (homme.la = true), (homme.x = -0.5), (homme.z = -L - W + 0.42);
      else if (h.court) { homme.la = true, (homme.x = 0.1); if (s > DEBUT + 4.5) { cri || ((cri = true), jouer("cri_loin", 0.9), jouer("galop", 0.8)); homme.z += 3.9 * dt, (homme.d += 3.9 * dt), homme.z > cam.z - 0.9 && homme.z < cam.z + 1 && peur <= 0 && attrape("grand-buste-vrai-vide"); } }
      else if (homme.z < 1.7) { homme.la = true, (homme.z += 1.3 * dt), (homme.d += 1.3 * dt); if (floor(homme.d / 0.74) !== homme.pas) { homme.pas = floor(homme.d / 0.74); const q = abs(homme.z - cam.z); jouer("pas_b", 0.42 * clamp(1.2 - q / 12, 0, 1), { rate: 0.92, pan: 0.3 }); } }
      else homme.la = false;
    } else homme.la = false;
    if (c.femme && s > FIN - 4.4 && dir > 0 && !tournee) (tournee = j.temps), jouer("sursaut", 0.8), DEUX.forEach((i) => j.signe(i, "toc"));
    // The lights: out for a while; or, for those who stay too long, one after the other.
    if (c.noir && s > DEBUT + 8 && !noirci) (noirci = j.temps), jouer("eteint", 0.9), DEUX.forEach((i) => j.signe(i, "toc"));
    const q = j.temps - noirci;
    trois.jour = noirci ? (q < 1.7 ? 0 : q < 2.5 ? (sin(j.temps * 60) > 0 ? 0.8 : 0.1) : q < 4.2 ? 0 : min(1, (q - 4.2) * 1.4)) : 1;
    const file = c.lampes.map((l, i) => [c.decor === "bains" ? i : -l.z, i]).sort((x, y) => x[0] - y[0]);
    trois.force = c.lampes.map(() => 1), file.forEach(([, i], k) => { const u = dans - PATIENCE - k * 1.1; if (visite() || phase === "fin") return; if (u > 0) { trois.force[i] = u < 0.35 ? random() : 0; } else if (dans > PATIENCE - 5 && random() < 0.06) trois.force[i] = 0.4; });
    if (phase === "perdu") file.forEach(([, i], k) => (trois.force[i] = s > DEBUT + 1 + k * 1.1 ? 0 : 0.5 + 0.5 * random()));
    if (phase === "va" && dans > PATIENCE + 10 && !visite()) (dans = 0), attrape("grand-buste-o");
    if (peur > 0 && (peur -= dt) <= 0) { if (phase === "va") blanc = 1, juge(false, true); return; }
    if (votes[0] > 0 && votes[1] > 0) (votes = [-9, -9]), (dir = dir > 0 ? -1 : 1), jouer("glisse", 0.4), (quand = -99);
    votes = votes.map((x) => (x > 0 && j.temps - x > 5 ? -9 : x));
    if (phase === "va") { if (dir > 0 && s >= BOUT) juge(false); else if (dir < 0 && s <= 1.2) (tour = 0), juge(true); }
    suit();
  };
  const dessine = (g: G) => {
    const t = j.temps, p = chemin(s), k = smooth(tour), b = vit / 2, au = (phase === "va" ? 1 : 0.2);
    rx = lerp(rx, ax * au, 0.2), (ry = lerp(ry, ay * au, 0.2));
    trois.taille(j.leger());
    const corps: Corps[] = [], h = c.passant;
    if (homme.la && h) {
      const f = floor((homme.d / 1.5) * 8) % 8, loin = homme.z > p.z, dos = (h.mine === "-dos") !== loin, im = h.mur ? "passant-dos-2" : h.court ? `grand-court-${floor((homme.d / 2.3) * 8) % 8}` : dos ? `passant-dos-${f}` : `passant${h.mine === "-dos" ? "" : h.mine}-${f}`;
      corps.push({ image: im, x: homme.x, z: homme.z, h: (h.court ? 2.1 : 1.79) * h.k, ombre: 0.42, col: 0.8 });
      if (h.deux) corps.push({ image: im, x: -homme.x, z: homme.z, h: 1.79, ombre: 0.42, col: 0.8 });
    }
    if (c.femme) corps.push({ image: tournee ? "femme-vrai" : "femme-dos", x: 0.12, z: -L - 1.3, h: 1.68, ombre: 0.4, col: 0.85 });
    if (noirci && t - noirci > 1.7 && t - noirci < 2.6) corps.push({ image: "grand-bras", x: 0, z: p.z - 3.1 * (dir > 0 ? 1 : -1), h: 2.35, col: 1.5 });
    for (const q of c.portes) if (q.ouverte > 0.3) corps.push({ image: "grand-noir", x: q.s * ((W / 2) * c.large + 0.62), z: q.z - 0.06, h: 2.04, col: 2.4 });
    const bob = metres * 4.25;
    trois.rend({ x: p.x + 0.018 * b * sin(bob), y: 1.63 + 0.02 * b * abs(cos(bob)) + 0.004 * sin(t * 1.3), z: p.z, cap: p.cap + k * PI - rx * 1.85 + 0.006 * sin(t * 0.7), pente: ry * 0.72 - 0.02 + 0.004 * sin(t * 1.1), roulis: 0.006 * b * sin(bob) - rx * 0.03, champ: 0.94 }, corps, t);
    g.drawImage(trois.canvas, 0, 0, 1600, 900);
    const v = g.createRadialGradient(800, 450, 330, 800, 450, 960);
    v.addColorStop(0, "rgba(2,2,4,0)"), v.addColorStop(1, "rgba(2,2,4,.72)"), (g.fillStyle = v), g.fillRect(0, 0, 1600, 900), j.leger() || grain(g, 0.055);
    if (peur > 0) {
      const u = 1.5 - peur, i = image(qui);
      g.fillStyle = `rgba(0,0,0,${u < 0.9 ? 0.55 : 1})`, g.fillRect(0, 0, 1600, 900);
      if (i && u < 0.9) { const z = 900 * (1.25 + 0.7 * smooth(u * 4)) + 26 * random(); g.drawImage(i, 800 - (z * i.width) / i.height / 2 + 14 * (random() - 0.5), 450 - z * 0.42 + 14 * (random() - 0.5), (z * i.width) / i.height, z); }
    }
    if (blanc > 0) (g.fillStyle = `rgba(0,0,0,${blanc})`), g.fillRect(0, 0, 1600, 900), (blanc = max(0, blanc - 0.03));
    if (phase === "fin") (g.fillStyle = `rgba(255,248,230,${smooth((s - FIN + 4.5) / 3.2)})`), g.fillRect(0, 0, 1600, 900);
    if (phase === "perdu") (g.fillStyle = `rgba(0,0,0,${smooth((s - DEBUT - 8) / 3)})`), g.fillRect(0, 0, 1600, 900);
    // Few words, at the bottom; who walks, who looks.
    const u = t - quand;
    if (u < 3.6) serif(g, mot, 800, 806, 46, ton, min(1, u * 3) * clamp((3.6 - u) * 1.6));
    else if (phase === "va" && visite() && entre()) serif(g, "Retenez tout.", 800, 806, 46, "#e9e2d2", 0.9);
    else if (phase === "va" && dans > PATIENCE && !visite()) serif(g, "Ne restez pas là.", 800, 806, 46, "#e08a7a", 0.6 + 0.4 * sin(t * 6));
    if (phase === "va") {
      const q = clamp(1.4 - abs(s - DEBUT * 0.6) / 3.4);
      if (q > 0) DEUX.forEach((i) => { const x = i === jambes ? 640 : 960; g.save(), (g.globalAlpha = q), tete(g, j.nom(i), x, 650, 48, { t, joie: 0.2 }), serif(g, i === jambes ? "marche" : "regarde", x, 734, 32), g.restore(); });
      DEUX.forEach((i) => { if (votes[i] <= 0) return; const x = i ? 1330 : 270; g.save(), (g.globalAlpha = min(1, (t - votes[i]) * 4)), tete(g, j.nom(i), x, 700, 50, { t, joie: -0.3 }), serif(g, "veut faire demi-tour", x, 782, 30), g.restore(); });
      for (let i = 0; i < ERREURS; i++) (g.fillStyle = i < fautes ? "#b0382c" : "rgba(233,226,210,.28)"), g.beginPath(), g.arc(1530 - i * 30, 46, 8, 0, 7), g.fill();
    }
  };
  j.tableau((g) => {
    const dt = min(0.2, pas());
    if (!pret) return void ((g.fillStyle = "#050507"), g.fillRect(0, 0, 1600, 900));
    avance(dt), dessine(g);
  });
  (j.seuls = j.sobre = true), (j.horloge = 0);
  j.temoin = () => ({ jeu: "couloir", n, a, etage, fautes, bons, phase, entre: pret && entre(), s, dir, jambes, visite: visite(), decor, mort: trois.mort });
  j.tous({ t: "noir", mot: "Regardez le mur." });
  await Promise.race([charge([...imagesDe(ref), ...PASSANTS, ...Array.from({ length: 8 }, (_, i) => `grand-court-${i}`), "femme-dos", "femme-vrai", "grand-bras", "grand-noir", "grand-buste-vrai-vide", "grand-buste-o"]), j.attendre(14)]);
  nouveau(), (pret = true), (phase = "va"), (blanc = 1), jouer("eteint", 0.4), tel();
  j.ecoute = (i, r) => {
    if (phase !== "va") return;
    if (r.r === "marche" && i === jambes) marche = !!r.b;
    else if (r.r === "torche" && i !== jambes) (ax = clamp(r.x, -1, 1)), (ay = clamp(r.y, -1, 1));
    else if (r.r === "tourne") {
      if (visite() || !entre() || tour % 1) return;
      votes[i] = votes[i] > 0 ? -9 : j.temps, jouer("pop", 0.25, { ...son(i) }), suit();
    }
  };
  await j.jusqua(() => trois.mort || phase === "perdu" || (phase === "va" && etage === 0), 420);
  if (trois.mort) return (j.ecoute = null), (j.sobre = false), rien;
  const gagne = phase === "va" && etage === 0;
  (j.ecoute = null), (ax = ay = 0), j.sono.tais(), j.tous({ t: "noir", mot: gagne ? "La sortie." : "Trop tard." });
  if (gagne) (phase = "fin"), jouer("carillon", 0.7), await j.jusqua(() => s > FIN - 0.6, 14);
  else await j.jusqua(() => s > DEBUT + 9.5, 9), jouer("ricane", 0.7), (peur = 1.5), (qui = "grand-buste-vrai"), jouer("sursaut", 1), DEUX.forEach((i) => j.signe(i, "toc")), await j.attendre(1.1), (phase = "attend"), (blanc = 1), (peur = 0);
  await parle(gagne ? "couloir_oui" : "couloir_non");
  keep("soiree.couloir", JSON.stringify({ d: decor, vus: vus.slice(-60) })), (j.sobre = false);
  setTimeout(() => trois.ferme(), 1500);
  return { ok: gagne, note: clamp(bons / (bons + fautes || 1)) };
};

