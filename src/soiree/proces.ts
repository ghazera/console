// Defending the indefensible, with three words to slip in; and the other one listens.
import { Cine } from "./cinema";
import type { Qui } from "./jeu";
import { CAMP, claque, Joute } from "./joute";
import { ACCUSATIONS, OBJECTIONS, SECRETS } from "./mots-proces";
import { autre, maj, nomDe, son, type Manche } from "./outils";
import { bout, patate, TOUS, type Jouer, type Qui as Habitant } from "./papier";
import { back, clamp, floor, PI, random, shuffle, sin, TEXTE, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { rond } from "./traits";

/** Where the wall can help the telephones: 45 seconds, and a little more for each objection. */
const PAROLE = 45, RAB = 8;
const POINTS = 6;
export const proces: Manche["joue"] = async (j) => {
  const joute = new Joute(j, POINTS), premier = floor(random() * 2) as Qui;
  j.sono.musique(null);
  for (let n = 0; n < 2; n++) {
    const acc = ((premier + n) % 2) as Qui, pro = autre(acc), motif = j.tire("proces", ACCUSATIONS), mots = [0, 1, 2].map(() => SECRETS[j.tire("proces_mots", SECRETS)]), autres = shuffle(SECRETS.filter((m) => !(mots as string[]).includes(m))).slice(0, 3), six = shuffle([...mots, ...autres]);
    const places = [false, false, false], notes = [false, false, false], jury = shuffle(TOUS.filter((q) => q !== "gamin")).slice(0, 3) as Habitant[];
    let phase: "lit" | "parle" | "cherche" | "verdict" = "lit", crie = -9, question = "", questionDe = -9, choix: number[] = [], vu = -1, vuDe = -9, fini = false, murmure = -9, noteDe = -9, v = 0;
    const cine = new Cine(j), jure = (i: number): Jouer => ({ joie: j.temps - crie < 2 ? -0.8 : 0.4, parle: j.temps - murmure < 1.4 && i !== 1 });
    cine.cadre = { x: 452, y: 176, w: 1096, h: 616 };
    cine.autour = (g) => joute.affiche(g, 88);
    cine.plan = { ou: "tribunal", qui: jury.map((q, i) => [q, 640 + i * 160, jure(i), 1, 640]) };
    const robe = (g: G, x: number, y: number, i: Qui, t: number, avocat: boolean) => {
      const parle = phase === "parle" && !avocat && j.temps - crie > 2.4, hop = parle ? 8 * Math.abs(sin(t * 7)) : avocat && j.temps - crie < 1.4 ? 26 * sin(clamp((j.temps - crie) / 0.5) * PI) : 0;
      g.save(), g.translate(x, y - hop);
      if (avocat) bout(g, "#2b2733", -86, 60, 86, 58, 132, 330, -130, 330), bout(g, "#fff", -20, 58, 22, 58, 32, 150, 0, 128, -30, 152);
      const k = avocat && j.temps - crie < 2.4 ? back(clamp((j.temps - crie) * 5)) : 0;
      if (avocat) g.save(), g.translate(-84, 104), g.rotate(-0.4 + 0.9 * k), bout(g, "#2b2733", 10, -20, 10, 24, -110 - 40 * k, 16, -108 - 40 * k, -14), patate(g, "#ffd2b0", -126 - 40 * k, 0, 20, 17, 9), k > 0.3 && bout(g, "#ffd2b0", -138 - 40 * k, -9, -196 - 40 * k, -7, -196 - 40 * k, 7, -138 - 40 * k, 6), g.restore();
      rond(g, CAMP[i], 0, 0, 104), tete(g, j.nom(i), 0, 0, 94, { t, joie: phase === "verdict" ? j.joie[i] : avocat ? (k ? -1 : 0) : parle ? (sin(t * 9) > 0 ? 1 : 0.2) : -0.3 });
      g.restore();
    };
    cine.dessus = (g, t) => {
      const now = j.temps;
      if (cine.plan) cine.plan = { ...cine.plan, qui: cine.plan.qui.map((q, i) => [q[0], q[1], jure(i), 1, 640]) };
      robe(g, 1330, 540, pro, t, true), robe(g, 280, 520, acc, t, false);
      // The dock.
      bout(g, "#8a5832", 96, 616, 470, 610, 486, 900, 84, 900), bout(g, "#a86e42", 76, 598, 490, 592, 490, 634, 76, 638);
      for (let i = 0; i < 3; i++) bout(g, "#6b3c20", 140 + i * 110, 660, 214 + i * 110, 658, 220 + i * 110, 880, 134 + i * 110, 880);
      const k = back(clamp((now - v) * 2.4));
      if (phase === "lit" || phase === "parle") g.save(), g.translate(800, 128), g.scale(k, k), g.rotate(-0.008), bout(g, "#fff1d6", -700, -96, 694, -104, 706, 92, -692, 102), write(g, "Motif", -560, 0, { size: 60, color: "#c2426e" }), write(g, maj(ACCUSATIONS[motif].replace(/^d['’]/, "")), 100, 2, { size: 52, w: 1060, rows: 2, color: "#2a1c26", family: TEXTE, weight: 800 }), g.restore();
      if (now - questionDe < 7 && phase === "parle") { const b = back(clamp((now - questionDe - 0.5) * 3)); if (b > 0) g.save(), g.translate(800, 760), g.scale(b, b), bout(g, "#ffcf3f", -500, -74, 494, -80, 508, 70, -492, 78), write(g, question, 4, 0, { size: 52, w: 920, rows: 2, color: "#2a1c26", family: TEXTE, weight: 800 }), g.restore(); }
      if (phase === "cherche" || phase === "verdict") {
        g.fillStyle = "rgba(28,13,28,.62)", g.fillRect(0, 0, 1600, 900);
        if (phase === "cherche") {
          write(g, "Trois de ces mots étaient cachés", 800, 170, { size: 72, w: 1400, rows: 1, color: "#fff6e2" });
          six.forEach((m, i) => { const b = back(clamp((now - v) * 2.4 - i * 0.16)); if (b > 0) g.save(), g.translate(420 + (i % 3) * 380, 390 + floor(i / 3) * 210), g.scale(b, b), g.rotate(0.03 * sin(i * 3 + t)), bout(g, "#fff6e2", -170, -76, 168, -80, 174, 78, -168, 80), write(g, m, 0, 3, { size: 58, w: 300, rows: 1, color: "#2a1c26" }), g.restore(); });
        } else mots.forEach((m, i) => {
          if (i > vu) return;
          const b = back(clamp((i === vu ? now - vuDe : 9) * 2.6)), dit = places[i], pris = choix.includes(six.indexOf(m)), bon = dit && !pris, y = 250 + i * 200;
          g.save(), g.translate(800, y), g.scale(b, b), g.rotate(0.012 * (i - 1)), bout(g, bon ? "#ffe9a8" : "#fff6e2", -560, -80, 556, -84, 566, 82, -552, 86);
          write(g, m, -300, 3, { size: 76, w: 440, rows: 1, color: "#2a1c26" }), write(g, !dit ? "jamais placé" : pris ? "repéré !" : "ni vu ni connu", 170, 3, { size: 50, w: 420, rows: 1, color: bon ? "#2a8a5a" : "#c2426e" });
          const q = bon ? acc : pro; rond(g, CAMP[q], 474, 0, 66), tete(g, j.nom(q), 474, 0, 58, { t, joie: 1 }), g.restore();
        });
      }
      // What the prosecution writes down: everybody can see that something has been heard.
      if (phase === "parle") {
        const n = notes.filter(Boolean).length, b = back(clamp((now - noteDe) * 4));
        g.save(), g.translate(1500, 742), g.rotate(0.06), bout(g, "#fff6e2", -66, -84, 62, -88, 68, 78, -62, 82), bout(g, "#d6336c", -66, -84, 62, -88, 63, -62, -65, -58);
        notes.forEach((x, i) => { const y = -28 + i * 40; (g.strokeStyle = "#cdbfa6"), (g.lineWidth = 3), g.beginPath(), g.moveTo(-14, y + 12), g.lineTo(48, y + 10), g.stroke(); if (x) (g.strokeStyle = "#c2426e"), (g.lineWidth = 8), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(-46, y), g.lineTo(-36, y + 11), g.lineTo(-16, y - 14), g.stroke(); });
        g.restore();
        if (n && now - noteDe < 1.3) g.save(), g.translate(1330, 396), g.scale(b, b), write(g, "J’ai entendu !", 0, 0, { size: 44, color: "#ffe36b", shade: "rgba(0,0,0,.6)" }), g.restore();
      }
      claque(g, "Objection !", 800, 430, now - crie, 210, "#ffe36b", -0.07, 1.3);
    };
    cine.pose(), (v = j.temps), (j.horloge = 88);
    const cadran = cine.autour;
    cine.autour = (g, u) => (cadran(g, u), (j.horloge = 236));
    j.temoin = () => ({ jeu: "proces", phase, acc, places, notes, mots, six });
    j.tous((i) => ({ t: "mur", mot: i === acc ? "On vous accuse…" : "Vous êtes procureur" }));
    j.sono.jouer("adjuge");
    await j.attendre(0.5);
    await j.dire(`accuse_de.${motif}`, "fier", "montre");
    // --- The defence ----------------------------------------------------------------------------------------
    let reste = 2, plein = 0;
    const vueA = () => ({ t: "proces" as const, role: "accuse" as const, dit: ACCUSATIONS[motif], mots: mots as string[], places: [...places], n: reste }), vueP = () => ({ t: "proces" as const, role: "procureur" as const, dit: maj(nomDe(j, acc)), mots: [], places: [...notes], n: reste });
    j.montre(acc, vueA()), j.montre(pro, vueP());
    j.ecoute = (i, r) => {
      if (i === acc && r.r === "case" && places[r.i] !== undefined) return (places[r.i] = !places[r.i]), j.change(acc, { places: [...places] });
      if (i === acc && r.r === "ok") return void (fini = places.every(Boolean));
      if (i === pro && r.r === "case" && notes[r.i] !== undefined) {
        if ((notes[r.i] = !notes[r.i])) (noteDe = j.temps), j.sono.jouer("pop", { vol: 0.8, ...son(pro) });
        return j.change(pro, { places: [...notes] });
      }
      if (i !== pro || r.r !== "objecte" || reste <= 0 || j.temps - crie < 7 || phase !== "parle") return;
      const o = j.tire("objections", OBJECTIONS);
      reste--, (crie = questionDe = j.temps), (question = OBJECTIONS[o]), (murmure = j.temps + 0.4);
      j.change(pro, { n: reste });
      j.sono.jouer("marteau"), j.sono.jouer("oh", { vol: 0.5 }), (cine.tremble = 0.7);
      j.signe(acc, "non");
      plein += RAB, j.compte(j.reste + RAB);
      void j.attendre(0.7).then(() => j.dire(`objection.${o}`, "doute", "montre")).catch(() => 0);
    };
    if (random() < 0.6) await j.dire(j.une("proces_parle"), "doute", "montre");
    phase = "parle";
    j.sono.jouer("adjuge");
    const debut = j.temps;
    j.compte(PAROLE);
    await j.jusqua(() => fini || j.temps - debut >= PAROLE + plein, PAROLE + RAB * 2 + 2);
    j.compte(null), (j.ecoute = null);
    j.sono.jouer("adjuge");
    // --- What did one hear? ----------------------------------------------------------------------------------
    phase = "cherche", (v = j.temps);
    j.montre(acc, { t: "mur", mot: "Gardez l’air innocent" });
    j.montre(pro, { t: "proces", role: "soupcon", dit: "Quels étaient les 3 mots ?", mots: six as string[], places: [], n: 3 });
    void j.dire(j.une("proces_soupcon"), "doute", "montre").catch(() => 0);
    let rendu = false;
    j.ecoute = (i, r) => {
      if (i !== pro || r.r !== "soupcon" || rendu || !Array.isArray(r.l)) return;
      choix = [...new Set(r.l.filter((x) => Number.isInteger(x) && x >= 0 && x < 6))].slice(0, 3), (rendu = true), j.sono.jouer("carte", son(pro));
    };
    j.compte(30);
    await j.jusqua(() => rendu, 30);
    j.compte(null), (j.ecoute = null);
    j.tous({ t: "mur", mot: "Verdict…" });
    phase = "verdict";
    j.sono.jouer("rouleau", { vol: 0.5 });
    await j.attendre(1);
    let malins = 0;
    for (let i = 0; i < 3; i++) {
      const bon = places[i] && !choix.includes((six as string[]).indexOf(mots[i]));
      vu = i, (vuDe = j.temps);
      j.sono.jouer("carte");
      await j.attendre(0.55);
      malins += bon ? 1 : 0;
      joute.marque(bon ? acc : pro);
      await j.attendre(0.95);
    }
    await j.dire(j.une(malins === 3 ? "proces_malin" : malins ? "proces_moyen" : "proces_grille"), malins ? "joie" : "choc", malins === 3 ? "applaudit" : "montre");
    await j.attendre(0.5);
  }
  return joute.rend();
};
