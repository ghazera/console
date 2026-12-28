// What the winner sends, sip by sip; and what the other may send back. Then a dare, chosen by whoever has won.
import { charge, gant } from "./accessoires";
import { back, box, clamp, disc, lerp, max, min, PI, random, sin, smooth, write, type G } from "./pinceau";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { CAMP, claque, cote, rayons } from "./joute";
import { GAGES_DUEL } from "./mots-duels";
import { autre, CX, nomDe, pastille, son } from "./outils";
import { tete } from "./tetes";

export type Colis = "gorgee" | "taffe" | "gage";
const Y = 456, R = 112, PRES = 400;
/** Never more than that in the air: what is left makes them heavier. */
const TIRS = 4;
/** The rules, heard to the end, once. */
let appris = false;
/** Plays the rally. Returns what each has received: together, never more than what was at stake. */
export async function echange(j: Jeu, de: Qui, n: number, quoi: Colis): Promise<[number, number]> {
  const recu: [number, number] = [0, 0], quand = [-9, -9], tape = [-9, -9], tot = [-9, -9];
  const poids = Array.from({ length: min(n, TIRS) }, (_, i) => Math.floor((n + i) / min(n, TIRS))), pose: number[][] = [[], []];
  let reste = poids.length, balle: { vers: Qui; part: number; dure: number; k: number; perdu: boolean; p: number } | null = null, renvoye = false, mot = "", dit = -9, record = 0;
  /** One of them, and what it weighs. */
  const lourd = (g: G, x: number, y: number, r: number, t: number, p: number) => {
    charge(g, quoi, x, y, r * (1 + 0.12 * (p - 1)), t);
    if (p > 1) write(g, `×${p}`, x, y + r * 0.34, { size: r * 1.05, color: quoi === "taffe" ? "#1d0a22" : "#fff6e2" });
  };
  const x = (i: Qui) => CX + cote(i) * PRES, fenetre = (k: number) => 0.15 * 0.94 ** k;
  j.tableau((g) => {
    const t = j.scene.t, now = j.temps;
    write(g, quoi === "gage" ? "Un gage à envoyer" : reste || balle ? unites(n - recu[0] - recu[1], quoi) : "Livré !", CX, 128, { size: 82, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    DEUX.forEach((i) => {
      const cible = balle?.vers === i, u = now - quand[i], avale = u < 0.5 ? sin((u / 0.5) * PI) : 0, coup = max(0, 1 - (now - tape[i]) * 4), s = cote(i);
      if (cible) rayons(g, x(i), Y, 250, t, CAMP[i], 0.22);
      tete(g, j.nom(i), x(i) + s * coup * 16, Y + 5 * sin(t * 2.2 + i), R * (1 + 0.13 * avale), { t, oeil: -s * 0.8, joie: u < 1.2 ? -0.9 : cible ? -0.35 : 0.8, rond: false });
      // A racket, in front of the face.
      g.save();
      g.translate(x(i) - s * (132 - coup * 26), Y + 74 - coup * 46), g.rotate(-s * (0.35 - coup * 1.1)), g.scale(0.62, 0.62);
      g.fillStyle = "#8a4a2a", box(g, -11, 60, 22, 96, 9), g.fill();
      g.fillStyle = "#2b1230", disc(g, 0, 0, 62, 72), g.fill();
      g.fillStyle = CAMP[i], disc(g, 0, 0, 54, 64), g.fill();
      g.fillStyle = "rgba(255,255,255,.25)", disc(g, -14, -20, 26, 30), g.fill();
      gant(g, 0, 112, 0.86, -PI / 2, 1, CAMP[i], 70);
      g.restore();
      pose[i].forEach((p, k, l) => lourd(g, x(i) + (k - (l.length - 1) / 2) * 66, Y + 206, 25 * (k === l.length - 1 ? back(u * 3) : 1), t + k, p));
      if (now - tot[i] < 0.8) pastille(g, "Trop tôt", x(i), Y - 172, j.tons.vif, "#fff6e2", 34);
    });
    if (balle) {
      const { vers, part, dure, k } = balle, u = (now - part) / dure, a = x(autre(vers)) - cote(autre(vers)) * 96, b = x(vers) - cote(vers) * 74, q = clamp(u), haut = lerp(250, 90, clamp(k / 6)), at = (p: number) => [lerp(a, b, p), Y - 24 - sin(p * PI) * haut] as const;
      // A ring that closes: when it is on the other one, slap.
      const r = lerp(R + 190, R + 14, q), pret = (u - 1) * dure > -fenetre(k);
      g.lineWidth = pret ? 17 : 9;
      g.strokeStyle = pret ? "#ffe36b" : "rgba(255,255,255,.75)";
      disc(g, x(vers), Y, r), g.stroke();
      g.lineWidth = 5, (g.strokeStyle = "rgba(255,227,107,.6)"), disc(g, x(vers), Y, R + 14), g.stroke();
      for (let i = 5; i > 0; i--) (g.globalAlpha = 0.34 - i * 0.05), charge(g, quoi, ...at(max(0, q - i * 0.045)), 34 - i * 4, t);
      g.globalAlpha = 1;
      const [bx, by] = at(q);
      lourd(g, bx, by, 42 + 5 * sin(t * 20), t, balle.p);
    } else if (reste) for (let i = 0; i < reste; i++) lourd(g, x(de) + cote(de) * (150 + 46 * (i % 2)), Y - 60 + i * 56, 26 + (i ? 0 : 5 * sin(t * 7)), t + i, poids[poids.length - reste + i]);
    if (record > 2) write(g, `${record} renvois`, CX, 742, { size: 40, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    claque(g, mot, CX, 330, now - dit, 118, "#ffe36b", -0.06, 0.8);
  });
  j.scene.place = { x: 210, y: 812, k: 0.82 };
  j.seuls = true;
  j.temoin = () => ({ balle: balle && { vers: balle.vers, dans: balle.part + balle.dure - j.temps }, reste, recu });
  let regle = false;
  void j.dire(j.une(quoi === "gage" ? "envoi_gage" : `envoi_${quoi}`), "joie", "montre").then(() => (regle = true), () => (regle = true));
  let lance = false;
  j.ecoute = (i, r) => {
    if (r.r !== "gant") return;
    if (r.a === "envoie" && i === de && !balle && reste) lance = true;
    if (r.a !== "pare" || !balle || balle.vers !== i || balle.perdu) return;
    const { k } = balle, ecart = j.temps - (balle.part + balle.dure);
    tape[i] = j.temps;
    // A telephone and a projector are always a little late: so is the end of the window.
    if (ecart < -fenetre(k)) return void ((balle.perdu = true), (tot[i] = j.temps), j.sono.jouer("fouet", { vol: 0.5, ...son(i) }));
    if (k > 9) return;
    record = max(record, k + 1);
    renvoye = true;
    balle = { vers: autre(i), part: j.temps, dure: max(0.56, balle.dure * 0.9), k: k + 1, perdu: false, p: balle.p };
    j.sono.jouer("retour", { rate: 0.92 + 0.06 * k, pan: son(i).pan });
    j.scene.eclat(x(i) - cote(i) * 110, Y, "#ffe36b", 16, 420);
    j.scene.secousse = max(j.scene.secousse, 0.2);
    j.signe(i, "oui");
    mot = k ? pickMot(k) : "Renvoyé !";
    dit = j.temps;
    if (k === 0 && random() < 0.75) void j.dire(j.une("renvoi"), "choc").catch(() => 0);
    else if (k === 4) void j.dire(j.une("rallye"), "choc", "secoue").catch(() => 0);
  };
  let premier = true;
  while (reste) {
    lance = false;
    DEUX.forEach((i) => j.montre(i, { t: "envoi", role: i === de ? "lance" : "pare", quoi }));
    // The first one waits for the end of the rules; a shy hand is helped.
    await j.jusqua(() => lance && (appris || regle), premier ? 14 : 5);
    appris = true;
    premier = false;
    reste--;
    record = 0;
    balle = { vers: autre(de), part: j.temps, dure: 1.08, k: 0, perdu: false, p: poids[poids.length - reste - 1] };
    j.montre(de, { t: "envoi", role: "pare", quoi });
    j.sono.jouer("fouet", { ...son(de) });
    for (;;) {
      await j.jusqua(() => !!balle && j.temps > balle.part + balle.dure + 0.2);
      const b = balle!;
      if (j.temps <= b.part + b.dure + 0.2) continue;
      balle = null;
      recu[b.vers] += b.p;
      pose[b.vers].push(b.p);
      quand[b.vers] = j.temps;
      j.joie[b.vers] = -0.7;
      j.signe(b.vers, "non");
      j.sono.jouer(quoi === "gage" ? "tape" : quoi === "taffe" ? "bouffee" : "flac", son(b.vers));
      j.scene.eclat(x(b.vers), Y, quoi === "taffe" ? "#e9fff6" : quoi === "gage" ? "#fff6e2" : "#ff5d8f", 20, 380);
      break;
    }
    await j.attendre(0.45);
  }
  j.ecoute = j.temoin = null;
  j.tous({ t: "envoi", role: "attend", quoi });
  await j.attendre(0.4);
  // The one who sent it all may well have drunk it all.
  if (recu[de] > recu[autre(de)]) await j.dire(j.une("ironie"), "choc", "rit");
  else if (!renvoye || random() < 0.5) await j.dire(j.une("avale"), "joie");
  j.scene.place = { x: 300, y: 812, k: 0.98 };
  return recu;
}
const unites = (n: number, quoi: Colis) => `${n} ${quoi === "taffe" ? "taffe" : "gorgée"}${n > 1 ? "s" : ""}`;
const pickMot = (k: number) => ["Encore !", "Re-paf !", "Oh !", "Aïe aïe aïe !", "C’est long !", "Inouï !"][(k - 1) % 6];

/** Two dares, and the other one chooses. Whoever must do it can always ask for others. */
export async function sort(j: Jeu, qui: Qui, titre = "Gage") {
  const maitre = autre(qui);
  if (j.sansGage) return j.regle?.([qui ? 0 : j.mode === "nuage" ? 1 : 3, qui ? (j.mode === "nuage" ? 1 : 3) : 0]);
  for (let tour = 0; ; tour++) {
    const ok = (x: (typeof GAGES_DUEL)[number]) => j.epice || !x.epice, a = j.tire("gage_duel", GAGES_DUEL, ok), b = j.tire("gage_duel", GAGES_DUEL, (x) => ok(x) && x !== GAGES_DUEL[a]), l = [a, b];
    let pris = -1, depuis = 0, fait = false, non = false;
    j.sono.jouer("carte"), j.sono.jouer("carte", { apres: 0.16 });
    j.tableau((g, u) => {
      const t = j.scene.t, v = pris < 0 ? 0 : smooth((u - depuis) * 2.6);
      if (pris < 0) write(g, `${nomDe(j, maitre)} choisit.`.replace(/^./, (c) => c.toUpperCase()), CX, 118, { size: 62, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
      l.forEach((n, i) => {
        const mine = pris === i, s = i ? 1 : -1;
        if (pris >= 0 && !mine && v >= 1) return;
        g.save();
        g.globalAlpha = pris >= 0 && !mine ? 1 - v : 1;
        g.translate(CX + s * 262 * (mine ? 1 - v : 1), 416 + (pris >= 0 && !mine ? v * 260 : 0));
        g.scale(mine ? lerp(1, 1.36, v) : 1, mine ? lerp(1, 1.12, v) : 1);
        carte(g, 0, 0, 484, 470, u - i * 0.16, [j.tons.vif, j.tons.frais][i], () => {
          write(g, pris < 0 ? `${i + 1}` : titre, 0, -178, { size: 62, w: 420, rows: 1, color: j.tons.nuit });
          write(g, GAGES_DUEL[n].dit, 0, 34, { w: 430, size: 46, rows: 7, color: i ? j.tons.nuit : "#fff6e2" });
        }, s * 0.02 + 0.008 * sin(t * 2 + i));
        g.restore();
      });
      tete(g, j.nom(qui), CX, 730, 62 * back(u * 2), { t, joie: pris < 0 ? -0.7 : 0.2 });
    });
    j.montre(maitre, { t: "choix", dit: "Son gage ?", options: l.map((n) => GAGES_DUEL[n].dit) });
    j.montre(qui, { t: "mur", mot: "Votre sort se décide…" });
    j.ecoute = (i, r) => i === maitre && r.r === "choix" && l[r.i] !== undefined && pris < 0 && ((pris = r.i), j.change(i, { pris: r.i }));
    if (!tour) await j.dire(j.une("choisis"), "fier", "montre");
    await j.jusqua(() => pris >= 0, 30);
    if (pris < 0) pris = random() < 0.5 ? 0 : 1;
    depuis = j.temps - j.pendu;
    j.sono.jouer("revele", { vol: 0.7 });
    j.montre(maitre, { t: "mur", mot: "Profitez…", ok: "C’est fait" });
    j.montre(qui, { t: "mur", mot: "À vous…", ok: "C’est fait", non: "Un autre" });
    j.ecoute = (i, r) => {
      if (r.r === "ok") fait = true;
      else if (r.r === "passe" && i === qui) non = true;
    };
    let said = false;
    void j.dire(`gage_duel.${l[pris]}`, "joie").then(() => (said = true), () => 0);
    await j.jusqua(() => fait || non, 240);
    if (!said) j.sono.tais();
    j.ecoute = null;
    if (!non) break;
  }
  j.joie = [1, 1];
  j.sono.jouer("applaudit", { vol: 0.7 });
  j.scene.fete(CX, 300, 50);
  j.marcel.fait("applaudit");
  j.tous({ t: "mur", mot: "Bravo" });
  await j.attendre(1.5);
}
/** A crown, a throne of light, and someone at the foot of it. */
export function podium(g: G, j: Jeu, roi: Qui, u: number, pts: [number, number]) {
  const t = j.scene.t, k = back(u * 1.8);
  rayons(g, CX, 360, 430, t, j.tons.or, 0.3 * clamp(u * 2));
  tete(g, j.nom(roi), CX, 380, 168 * max(0.01, k), { t, joie: 1 });
  g.save();
  g.translate(CX, 214 - 260 * (1 - smooth((u - 0.7) * 3)));
  g.rotate(0.05 * sin(t * 2));
  g.fillStyle = "#ffcf3f";
  g.beginPath(), g.moveTo(-96, 34);
  for (let i = 0; i < 5; i++) g.lineTo(-104 + i * 52, -52 - (i % 2 ? 0 : 20)), i < 4 && g.lineTo(-78 + i * 52, -4);
  g.lineTo(96, 34), g.fill();
  ["#ff3b5c", "#5cd6ff", "#2ec4a6", "#5cd6ff", "#ff3b5c"].forEach((c, i) => ((g.fillStyle = c), disc(g, -104 + i * 52, -56 - (i % 2 ? 0 : 20), 11 + 2 * sin(t * 5 + i)), g.fill()));
  g.fillStyle = "#e0a020", box(g, -98, 22, 196, 22, 8), g.fill();
  g.restore();
  // The other one is very brave.
  const q = smooth((u - 1.2) * 1.6);
  if (q > 0) tete(g, j.nom(autre(roi)), CX + 330, 610 + (1 - q) * 200, 84, { t, joie: -0.5 }), write(g, "Très digne", CX + 330, 726, { size: 30, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
  if (u > 0.7) write(g, `${max(...pts)} à ${min(...pts)}`, CX, 640, { size: 110, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
}
