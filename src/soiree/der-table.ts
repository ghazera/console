// La Der, as the wall sees it: three hands, four colours, and whatever Marcel is doing behind his back.
import type { Place } from "./cartouches";
import { ardoise, dessus, donne, encaisse, jouable, jouables, joue, muet, NOMS_FAMILLES, passe, pense, pioche, suivant, type CarteD, type Robe, type Idee } from "./der";
import { carteDer, ronde, TEINTE } from "./der-dessin";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { battement, claque, rayons } from "./joute";
import { maj, son } from "./outils";
import { abs, back, clamp, exp, lerp, max, min, PI, pick, random, sin, smooth, write, type G } from "./pinceau";
import { ruban, TETE_X, TETE_Y, type Salle } from "./salle";
import { unite } from "./mises";
import type { Occasion } from "./textes";
import { pave, rond } from "./traits";
import type { Maison } from "./tromblon";
import type { Vue } from "./vues";

type Pos = [x: number, y: number, h: number, a: number];
interface Vol { c: CarteD | null; a: Pos; b: Pos; de: number; s: number; f0: number; f1: number; tours: number }
const POT: Pos = [862, 764, 182, 0.06], PIOCHE: Pos = [662, 772, 146, -0.05], TROP = 25;
/** Where each hand is held, and how big its cards are. */
const siege = (p: Place): [number, number, number] => (p === 2 ? [800, 616, 84] : [TETE_X[p] + (p ? -30 : 30), 700, 112]);
type Acte = Idee | { a: "garde" };
export async function der(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const t = donne(premier, undefined, j.camps ? 4 : undefined), dt = battement(j), fume = j.mode === "nuage", vols: Vol[] = [];
  let mots = "", motDe = -9, couleur = "#ffe36b", debut = j.temps, flash = -9, fini = false, sens = 1, dette = 0;
  let bulle: { p: Place; mot: string; de: number; fort?: boolean } | null = null, mouv: { de: number; depuis: Place[] } | null = null, dodo: { p: Place; de: number } | null = null;
  /** The card he has just put away, and since when. */
  let triche: { c: CarteD; de: number } | null = null, triches = 0, oubli = 1e9;
  const seul = [1e9, 1e9, 1e9], faux = [-9, -9], payer: { p: Place; n: number; mot?: Occasion }[] = [];
  let tape: { de: number; feu: number; v: (number | null)[] } | null = null;
  const crie = (m: string, c = "#ffe36b") => ((mots = m), (motDe = j.temps), (couleur = c)), dit = (p: Place, mot: string, fort = false) => (bulle = { p, mot, de: j.temps, fort });
  const parle = (o: Occasion, chance = 1) => (random() < chance && !j.sono.parole ? j.dire(j.une(o)).catch(() => undefined) : Promise.resolve());
  const vole = (c: CarteD | null, a: Pos, b: Pos, s: number, f0: number, f1: number, apres = 0, tours = 1) => void vols.push({ c, a, b, de: j.temps + apres, s, f0, f1, tours });
  // --- The picture ----------------------------------------------------------------------------------
  const main = (g: G, p: Place, now: number, T: number) => {
    const l = t.mains[p], n = l.length, [x1, y1, h] = siege(p), pas = min(h * 0.4, (p === 2 ? 330 : 300) / max(1, n)), v0 = clamp((now - debut) * 1.6 - (p === 2 ? 0.2 : p * 0.4));
    let x = x1, y = y1;
    if (mouv && now - mouv.de < 1.3) {
      const q = smooth((now - mouv.de) / 1.2), [a, b] = siege(mouv.depuis[p]);
      (x = lerp(a, x1, q)), (y = lerp(b, y1, q) - 150 * sin(q * PI));
    }
    const vers = vols.filter((o) => o.b[0] === x1 && o.b[1] === y1 && now < o.de + o.s).length;
    l.slice(0, max(0, n - vers)).forEach((c, i, m) => {
      const q = i - (m.length - 1) / 2, v = back(v0 * 1.7 - i * 0.12);
      if (v <= 0) return;
      const montre = fini ? smooth((now - motDe) * 2 - i * 0.08) : 0;
      carteDer(g, c, lerp(PIOCHE[0], x + q * pas, min(1, v)), lerp(PIOCHE[1], y + (q * q * pas * pas) / 900, min(1, v)), h, clamp(q * 0.1, -0.6, 0.6), montre, T, { fume });
    });
    if (v0 < 1 || !n) return;
    // How many: the only thing one should watch.
    const bx = p === 2 ? x + 236 : x, by = p === 2 ? y : y + 84, seulement = n === 1;
    pave(g, seulement ? "#ff3f63" : "rgba(20,8,24,.82)", bx - (seulement ? 62 : 34), by - 24, seulement ? 124 : 68, 48, 24);
    write(g, seulement ? (t.dit[p] ? "Der !" : "1") : `${n}`, bx, by + 1, { size: seulement ? 34 + 2 * sin(T * 9) : 34, color: "#fff6e2" });
  };
  const peint = (g: G, u: number) => {
    const now = j.temps, T = j.scene.t, d = dt();
    veille(now), (sens = lerp(sens, t.sens, 1 - exp(-d * 5))), (dette = lerp(dette, t.dette, 1 - exp(-d * 8)));
    // One card too many, and it is not in his hand.
    if (triche) {
      const e = now - triche.de, b = j.scene.bec, v = smooth(e * 1.2) * (1 - smooth((e - 2.9) * 3));
      if (v > 0) g.save(), g.beginPath(), g.rect(b.x - 200, b.y - 330, 300, 262), g.clip(), carteDer(g, null, b.x - 46 + 3 * sin(T * 5), b.y - 60 - 66 * v, 92, -0.24 + 0.05 * sin(T * 6), 0, T), g.restore();
    }
    salle.joueurs(g, { tour: fini ? -1 : t.tour, main: [null, null, null] }, u), salle.table(g), ronde(g, t.couleur, t.sens, T, sens);
    // The pile, and the pot: the last one is the one that counts.
    for (let i = 0; i < min(7, 1 + (t.pioche.length >> 3)); i++) carteDer(g, null, PIOCHE[0] + i * 1.4, PIOCHE[1] - i * 3, PIOCHE[2], PIOCHE[3], 0, T);
    const enVol = vols.filter((o) => o.b === POT && now < o.de + o.s).length, pot = t.pot.slice(0, t.pot.length - enVol).slice(-4);
    pot.forEach((c, i) => {
      const haut = i === pot.length - 1, k = haut ? 1 + 0.16 * max(0, 1 - (now - flash) * 5) : 1;
      carteDer(g, c, POT[0] + 13 * sin(c.id * 2.1) * (haut ? 0.3 : 1), POT[1] + 7 * sin(c.id * 3.7), POT[2] * k, POT[3] + 0.34 * sin(c.id * 7.7) * (haut ? 0.3 : 1), 1, T, { fume, couleur: c.c < 0 && haut ? t.couleur : -1, eteint: !haut });
    });
    ([2, 0, 1] as Place[]).forEach((p) => main(g, p, now, T));
    for (let i = vols.length; i--; ) {
      const o = vols[i], v = (now - o.de) / o.s;
      if (v >= 1) { vols.splice(i, 1); continue; }
      if (v < 0) continue;
      const q = smooth(v), [x, y, h, a] = o.a, [x2, y2, h2, a2] = o.b;
      carteDer(g, o.c, lerp(x, x2, q), lerp(y, y2, q) - 130 * sin(q * PI), lerp(h, h2, q) * (1 + 0.25 * sin(q * PI)), lerp(a, a2, q) + (1 - q) * o.tours * PI, lerp(o.f0, o.f1, clamp(q * 1.5 - 0.2)), T, { fume });
    }
    salle.ombre(g);
    // What has been piled up, and burns.
    if (dette > 0.4) {
      const n = Math.round(dette), k = 1 + 0.06 * sin(T * 13), x = 1010, y = 716, l = g.createRadialGradient(x, y, 8, x, y, 130);
      l.addColorStop(0, "rgba(255,120,40,.75)"), l.addColorStop(1, "rgba(255,60,40,0)"), (g.fillStyle = l), g.fillRect(x - 130, y - 130, 260, 260), g.save(), g.translate(x + 2 * sin(T * 41), y), g.rotate(-0.07), g.scale(k, k), write(g, `+${n}`, 0, 0, { size: 92 + min(40, n * 4), color: "#fff1d6", shade: "rgba(120,10,20,.85)" }), g.restore();
    }
    if (dodo && now - dodo.de < 2.4) {
      const [x, y] = dodo.p === 2 ? [j.scene.bec.x + 90, j.scene.bec.y - 60] : [TETE_X[dodo.p], TETE_Y[dodo.p] - 60];
      for (let i = 0; i < 4; i++) { const v = ((now - dodo.de) * 0.8 + i / 4) % 1; (g.globalAlpha = 1 - v), write(g, "z", x + 40 * v + 16 * sin(v * 7 + i), y - 130 * v, { size: 34 + 46 * v, color: "#cfe0ff", shade: "rgba(10,10,40,.6)" }), (g.globalAlpha = 1); }
    }
    if (bulle && now - bulle.de < 2.2) {
      const { p, mot, de, fort } = bulle;
      ruban(g, mot, p === 2 ? 1070 : TETE_X[p] + (p ? -236 : 236), (p === 2 ? 226 : TETE_Y[p] - 104) + 5 * sin(T * 4), now - de, fort ? 66 : 46, fort ? "#ff3f63" : "#fff6e2", fort ? "#fff6e2" : "#1d0a22");
    }
    if (tape) {
      const e = now - tape.de, on = tape.feu > 0, w = on ? now - tape.feu : 0;
      (g.fillStyle = on ? `rgba(120,8,30,${0.5 * (1 - smooth(w - 1.2))})` : "rgba(10,3,14,.6)"), g.fillRect(-1600, -900, 4800, 2700);
      if (on) rayons(g, 800, 440, 760, T * 3, "#ffcf3f", 0.35);
      const k = on ? back(w * 5) * (1 + 0.04 * sin(T * 40)) : 0.55 + 0.03 * sin(T * 5);
      rond(g, "rgba(0,0,0,.4)", 806, 456, 250 * k), rond(g, on ? "#ff3f63" : "#4a3350", 800, 440, 250 * k), rond(g, on ? "#ff7a8f" : "#5d4364", 800, 424, 214 * k), write(g, on ? "Tapez !" : e < 0.4 ? "" : "Attendez…", 800, 432, { size: (on ? 120 : 92) * k, color: "#fff6e2", shade: "rgba(0,0,0,.4)" });
      tape.v.forEach((v, p) => { if (v === null) return; const x = p === 2 ? 800 : TETE_X[p], y = p === 2 ? 780 : 640; pave(g, v < 0 ? "#ff3f63" : "#fff6e2", x - 130, y - 38, 260, 76, 38), write(g, v < 0 ? "Trop tôt" : `${(v / 1000).toFixed(2).replace(".", ",")} s`, x, y + 2, { size: 46, color: v < 0 ? "#fff6e2" : "#1d0a22" }); });
    }
    salle.verre(g, u), claque(g, mots, 800, 300, now - motDe, 140, couleur);
  };
  // --- The telephones -------------------------------------------------------------------------------
  let action: Acte | null = null, ouvert = false;
  const mien = (i: Qui) => t.mains[i];
  const vue = (i: Qui): Extract<Vue, { t: "der" }> => {
    const tour = ouvert && t.tour === i && t.roi < 0, n = t.dette, combien = fume ? 1 : min(6, n);
    return {
      t: "der", fume, tour, qui: t.tour === 2 ? "Marcel" : salle.nom(t.tour), main: [...mien(i)].sort((a, b) => a.c - b.c || a.k.localeCompare(b.k) || a.n - b.n), libres: tour ? jouables(t, i).map((c) => c.id) : [], couleur: t.couleur, dessus: dessus(t), dette: n,
      boit: tour && n && maison.libre() ? `Boire : ${combien} ${unite(j.mode, combien)}`.replace("Boire", fume ? "Fumer" : "Boire") : "",
      der: !t.dit[i] && (mien(i).length === 1 || (mien(i).length === 2 && tour)), garde: tour && t.tiree >= 0, autres: ([1 - i, 2] as Place[]).map((p) => ({ p, nom: maj(salle.nom(p)), n: t.mains[p].length })), tape: tape ? (tape.v[i] !== null ? "fait" : tape.feu > 0 ? "feu" : "attend") : "",
    };
  };
  const envoie = (neuf = false) => DEUX.forEach((i) => (neuf ? j.montre(i, vue(i)) : j.change(i, vue(i))));
  j.temoin = () => ({ jeu: "der", t, ouvert, triche: !!triche, tape: !!tape && tape.feu > 0, payer: payer.length });
  // --- Caught ---------------------------------------------------------------------------------------
  const recoitCartes = (p: Place, n: number) => {
    const l = pioche(t, p, n), [x, y, h] = siege(p);
    l.forEach((c, i) => (vole(c, PIOCHE, [x, y, h, 0], 0.42, 0, 0, i * 0.12, 0.5), j.sono.jouer("carte", { apres: i * 0.12, vol: 0.55, ...(p < 2 ? son(p as Qui) : {}) })));
    return l;
  };
  /** Something small to pay: a sip, or, when one smokes, one more card. */
  const petit = (p: Place, n: number, mot?: Occasion) => (fume && p < 2 ? void recoitCartes(p, n) : void payer.push({ p, n, mot }));
  const pince = (q: Place, par: Place) => {
    (t.dit[q] = true), (seul[q] = 1e9), (oubli = q === 2 ? 1e9 : oubli), dit(par, "Pris !", true), crie(q === 2 ? "Marcel, pris !" : "Et le mot ?", "#ff5d8f"), j.sono.jouer("sifflet"), salle.secoue(1), recoitCartes(q, 2);
    if (q < 2) j.signe(q as Qui, "non"), (j.joie[q as Qui] = -0.9);
    if (par < 2) j.signe(par as Qui, "oui"), (j.joie[par as Qui] = 0.9);
    petit(q, 1, q === 2 ? "der_pris_moi" : "der_pris"), envoie();
  };
  const pris = (i: Qui) => {
    if (t.roi >= 0 || tape || j.temps - faux[i] < 1.5) return;
    if (triche) {
      const c = triche.c;
      (triche = null), t.mains[2].push(c), dit(i, "Pris !", true), crie("Tricheur !", "#ff5d8f"), j.sono.jouer("sifflet"), j.sono.jouer("oh", { apres: 0.2 }), salle.secoue(1), recoitCartes(2, 2), (j.joie[i] = 1), j.signe(i, "oui"), payer.push({ p: 2, n: 2, mot: "der_triche" });
      return envoie();
    }
    const q = ([1 - i, 2] as Place[]).find((p) => muet(t, p) && j.temps - seul[p] > 0.2);
    if (q !== undefined) return pince(q, i);
    (faux[i] = j.temps), dit(i, "Pris ?"), j.sono.jouer("faux", { vol: 0.6 }), j.signe(i, "non"), recoitCartes(i, 1), void parle("der_faux", 0.7), envoie();
  };
  const annonce = (p: Place) => {
    if (t.dit[p] || t.mains[p].length > 2) return;
    (t.dit[p] = true), (seul[p] = 1e9), dit(p, "Der !", true), j.sono.jouer("cloche", { vol: 0.7 }), salle.secoue(0.6), envoie();
  };
  /** Looked at all the time: who has one card, and has said nothing. */
  const veille = (now: number) => {
    if (t.roi >= 0 || fini) return;
    for (const p of [0, 1, 2] as Place[]) {
      if (!muet(t, p)) { seul[p] = 1e9; if (p === 2) oubli = 1e9; continue; }
      if (seul[p] > 1e8) (seul[p] = now), p === 2 && (oubli = now + (random() < 0.4 ? 4.5 : 0.5));
      // He counts your cards better than his own.
      if (p < 2 && now - seul[p] > 3.4 - j.niveau * 0.5 + 1.2 * abs(sin(now))) pince(p, 2);
      else if (p === 2 && now > oubli) annonce(2), void parle("der_cri", 0.6);
    }
  };
  j.ecoute = (i, r) => {
    if (r.r !== "der") return;
    if (r.a === "der") return annonce(i);
    if (r.a === "pris") return pris(i);
    if (r.a === "tape") return void (tape && tape.v[i] === null && ((tape.v[i] = tape.feu > 0 ? max(1, Number(r.v) || 1) : -1), j.sono.jouer(tape.v[i]! > 0 ? "tape" : "faux", son(i)), envoie()));
    if (action || !ouvert || t.tour !== i || t.roi >= 0) return;
    if (r.a === "joue" && Number.isInteger(r.c)) action = { a: "joue", id: r.c!, f: (r.f ?? t.couleur) as Robe, ...(r.q === undefined ? {} : { q: r.q }) };
    else if (r.a === "pioche" && t.tiree < 0) action = { a: "pioche" };
    else if (r.a === "garde" && t.tiree >= 0) action = { a: "garde" };
    else if (r.a === "boit" && t.dette && maison.libre()) action = { a: "boit" };
  };
  /** So many, now, and one waits for it to go down. */
  const paie = async (p: Place, n: number, gros = false) => {
    if (p === 2) return n > 2 ? maison.marcel(min(3, n)) : (j.marcel.fait(fume ? "tire" : j.mode === "eau" ? "eau" : "boit"), j.sono.jouer(fume ? "taffe" : "glou", { apres: 0.4 }), j.attendre(1.5));
    if (fume && (!gros || !maison.libre())) return;
    await maison.donne(p as Qui, fume ? 1 : n), envoie(true);
  };
  const regle = async () => {
    for (let x = payer.shift(); x; x = payer.shift()) {
      ouvert = false;
      const l = x.mot ? parle(x.mot) : null;
      await paie(x.p, x.n), await l;
    }
  };
  // --- One's turn -----------------------------------------------------------------------------------
  const attrape = async () => {
    tape = { de: j.temps, feu: 0, v: [null, null, null] }, (ouvert = false), envoie(), j.sono.tais(), j.sono.jouer("roule", { vol: 0.6 });
    await j.attendre(0.9 + random() * 2.4);
    (tape.feu = j.temps), j.sono.jouer("gong"), salle.secoue(1), envoie(), (j.scene.secousse = 0.4);
    const lui = 420 + random() * 420 - j.niveau * 70;
    await j.jusqua(() => (j.temps - tape!.feu > lui / 1000 && tape!.v[2] === null && ((tape!.v[2] = lui), j.sono.jouer("tape")), tape!.v.every((v) => v !== null)), 2.6);
    const v = tape.v.map((x) => (x === null ? 9999 : x < 0 ? 1e5 + random() : x)), perd = v.indexOf(max(...v)) as Place;
    await j.attendre(0.9), (tape = null);
    if (perd < 2) j.signe(perd as Qui, "non"), (j.joie[perd as Qui] = -0.8);
    crie(perd === 2 ? "Marcel, dernier !" : `${maj(salle.nom(perd))}, à la traîne`, "#ff5d8f"), petit(perd, 2, perd === 2 ? "der_tape_moi" : "der_tape"), envoie();
  };
  const fait = async (p: Place, a: Acte): Promise<void> => {
    const [x, y, h] = siege(p), qui = p < 2 ? son(p as Qui) : {};
    if (a.a === "joue") {
      const c = t.mains[p].find((k) => k.id === a.id), dansMain = t.mains[p].indexOf(c!), avant = t.tour, s = joue(t, p, a.id, a.f, a.q);
      if (!s || !c) return void envoie();
      (ouvert = false), vole(c, [x + (dansMain - t.mains[p].length / 2) * 14, y, h, 0], POT, 0.4, p === 2 ? 0 : 0.3, 1, 0, c.k === "n" ? 1 : 2), j.sono.jouer("carte", qui), envoie();
      await j.attendre(0.4), (flash = j.temps), j.sono.jouer(c.k === "n" ? "pose" : "claque", { vol: c.k === "n" ? 0.6 : 0.8, ...qui });
      if (s.fini) return;
      const cible = suivant(t, avant), clair = TEINTE[t.couleur][0];
      if (c.k === "plus" || c.k === "cuite") {
        salle.secoue(1 + t.dette * 0.15), (j.scene.secousse = min(0.8, 0.12 * t.dette)), crie(`+${t.dette}`, "#ff9a5c"), j.sono.jouer("boum", { vol: min(1, 0.4 + t.dette * 0.08) });
        if (t.tour < 2) j.signe(t.tour as Qui, "toc");
        if (c.k === "cuite") await parle("der_cuite", 0.6);
        else if (t.dette > 4) await parle("der_monte", 0.7);
        else await j.attendre(0.35);
      } else if (c.k === "sieste") {
        const d = s.dort!;
        (dodo = { p: d, de: j.temps }), crie("Sieste !", clair), j.sono.jouer("ronfle", { vol: 0.6 }), petit(d, 1, random() < 0.5 ? (d === 2 ? "der_sieste_moi" : "der_sieste") : undefined), await j.attendre(0.8);
      } else if (c.k === "retour") crie("Demi-tour !", clair), j.sono.jouer("glisse"), await parle("der_retour", 0.35), await j.attendre(0.4);
      else if (c.k === "tournee") {
        // Each hand comes from the one before.
        (mouv = { de: j.temps, depuis: ([0, 1, 2] as Place[]).map((q) => ((q - t.sens + 3) % 3) as Place) }), crie("Tournée !", clair), j.sono.jouer("glisse"), j.sono.jouer("carte", { apres: 0.3 }), envoie();
        await Promise.all([parle("der_tournee", 0.8), j.attendre(1.3)]);
        if (!fume) j.marcel.fait(j.mode === "eau" ? "eau" : "boit"), j.sono.jouer("glou", { apres: 0.4 }), await maison.tous(1), envoie(true);
      } else if (c.k === "echange") {
        const q = a.q !== undefined && a.q !== p ? a.q : cible;
        (mouv = { de: j.temps, depuis: ([0, 1, 2] as Place[]).map((z) => (z === p ? q : z === q ? p : z)) }), crie("Échange !", "#ffe9a8"), j.sono.jouer("glisse"), envoie();
        if (q < 2) j.signe(q as Qui, "toc");
        await Promise.all([parle(q === 2 ? "der_echange_moi" : "der_echange", 0.7), j.attendre(1.3)]);
      } else if (c.k === "tape") await attrape();
      else if (c.k === "joker") crie(NOMS_FAMILLES[t.couleur], clair), j.sono.jouer("revele", { vol: 0.6 }), await j.attendre(0.5);
      else await j.attendre(0.25);
      return;
    }
    if (a.a === "garde") return passe(t), dit(p, "Je garde"), envoie(), void (await j.attendre(0.3));
    if (a.a === "boit" && t.dette) {
      const n = encaisse(t, true);
      (ouvert = false), dit(p, fume ? "Je fume !" : "Je bois !", true), envoie(), await Promise.all([parle(p === 2 ? "der_boit_moi" : "der_boit", 0.6), paie(p, min(6, n), true)]);
      return envoie();
    }
    if (t.dette) {
      ouvert = false;
      const n = t.dette, avant = t.mains[p].length;
      encaisse(t, false);
      t.mains[p].slice(avant).forEach((c, i) => (vole(c, PIOCHE, [x, y, h, 0], 0.4, 0, 0, i * 0.13, 0.5), j.sono.jouer("carte", { apres: i * 0.13, vol: 0.6, ...qui })));
      dit(p, `${n} cartes`, true);
      if (p < 2) (j.joie[p as Qui] = -0.9), j.signe(p as Qui, "non");
      return envoie(), void (await Promise.all([parle(p === 2 ? "der_prend_moi" : "der_prend", 0.6), j.attendre(0.5 + n * 0.13)]));
    }
    // Nothing to put down: one more, and perhaps that one.
    const [c] = recoitCartes(p, 1);
    ouvert = false, envoie(), await j.attendre(0.45);
    if (!c || !jouable(t, c)) return passe(t), envoie();
    t.tiree = c.id;
  };
  // --- The game -------------------------------------------------------------------------------------
  j.tableau(peint), (j.seuls = true);
  for (let i = 0; i < 18; i++) j.sono.jouer("carte", { apres: i * 0.06, vol: 0.45, rate: 0.95 + 0.02 * (i % 5) });
  envoie(true), await j.attendre(1.7);
  while (t.roi < 0) {
    await regle();
    if (t.roi >= 0) break;
    const p = t.tour;
    (action = null), (ouvert = true), envoie();
    if (p === 2) {
      await j.attendre(0.8 + random() * 0.7);
      const m = t.mains[2];
      if (!t.dette && t.tiree < 0 && m.length > 2 && triches < 3 && random() < 0.17) {
        // Into the feathers with it. He whistles, as people do.
        const c = pick(m);
        triches++, m.splice(m.indexOf(c), 1), (triche = { c, de: j.temps }), j.sono.jouer("carte", { vol: 0.25, rate: 0.7 }), j.sono.jouer("sifflote", { vol: 0.5, apres: 0.7 }), envoie();
        await j.jusqua(() => !triche, 3.2), (triche = null);
        if (payer.length) continue;
      }
      const l = pense(t, 2, j.niveau, true);
      await fait(2, t.tiree >= 0 && l.a === "pioche" ? { a: "garde" } : l);
      continue;
    }
    j.compte(TROP), await j.jusqua(() => !!action || t.tour !== p, TROP), j.compte(null);
    // Asleep: a card, or what was waiting.
    if (t.tour === p) await fait(p, (action as Acte | null) ?? (t.tiree >= 0 ? { a: "garde" } : { a: "pioche" }));
  }
  // --- And one of them has nothing left -----------------------------------------------------------------
  const roi = t.roi as Place, dernier = dessus(t), fois = dernier.k === "plus" || dernier.k === "cuite" ? 2 : 1;
  (ouvert = false), (triche = null), (payer.length = 0), (bulle = null), (fini = true), (j.ecoute = null), crie(fois > 1 ? "Fini ! ×2" : "Fini !", "#ffe36b"), j.sono.jouer("gong"), j.scene.fete(POT[0], POT[1] - 60, 70);
  if (roi < 2) j.joie[roi as Qui] = 1;
  DEUX.forEach((i) => j.montre(i, { t: "mur", mot: i === roi ? "Plus une carte !" : "On compte…" }));
  await Promise.all([j.dire(j.une(roi === 2 ? "der_fin_moi" : "der_fin"), roi === 2 ? "fier" : "choc"), j.attendre(1.8)]);
  // Smoke: only the one with the most. The others: one sip for two cards.
  const l = ([0, 1, 2] as Place[]).filter((p) => p !== roi).sort((a, b) => t.mains[b].length - t.mains[a].length);
  for (const p of fume ? l.slice(0, 1) : l) {
    const n = fume ? 1 : ardoise(t, p, fois);
    dit(p, `${t.mains[p].length} carte${t.mains[p].length > 1 ? "s" : ""} : ${n} ${unite(j.mode, n)}`), j.sono.jouer("claque", { vol: 0.6 }), await j.attendre(0.9), await paie(p, n, true);
  }
  return roi;
}
