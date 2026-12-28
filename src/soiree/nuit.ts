// The blind man: he hears both telephones. Six moments to cross his house without waking anything.
import { charge, grain, image, piece, serif, vignette, visage, bougie } from "./ombre";
import { demande, REFUS } from "./demande";
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { maj, nomDe, son, type Manche } from "./outils";
import { abs, clamp, exp, lerp, max, min, pick, random, shuffle, sin, smooth, type G } from "./pinceau";
import { pave, rond, toileDe } from "./traits";
import type { Vue } from "./vues";

type Chut = Extract<Vue, { t: "chut" }>;
/** To be done for real, a few steps from him. Nothing that breaks. */
export const TACHES = ["Échangez vos places", "Enlevez une chaussette", "Levez-vous, rasseyez-vous", "Faites-vous un bisou", "Tapez-vous dans la main", "Riez, bouche fermée", "Dites « chaussette », sans la voix", "Dansez, cinq secondes", "Chatouillez l’autre", "Applaudissez avec un doigt", "Touchez le sol", "Faites la poule, sans le son", "Mâchez du vide", "Mimez un éternuement", "Buvez, sans déglutir fort", "Tirez-vous la langue, longtemps", "Marchez sur place, dix pas", "Retournez un coussin", "Enlevez votre pull, ou mimez-le", "Racontez votre journée, en gestes", "Mettez la main sur la bouche de l’autre", "Hurlez, sans le son", "Posez un verre par terre", "Faites-vous peur, sans bruit"];
export const VIES = 3;
type Pas = "taches" | "marche" | "appel" | "souffle" | "leurre" | "cle";
/** Where he stands on the picture of each room, how tall, and how big when he is very near. */
const LIEU: Record<Pas, { d: string; x: number; y: number; h: number }> = {
  taches: { d: "veille-salon-yeux", x: 1010, y: 830, h: 560 }, marche: { d: "veille-couloir-yeux", x: 800, y: 640, h: 330 }, appel: { d: "veille-couloir-yeux", x: 800, y: 760, h: 520 },
  souffle: { d: "veille-couloir-yeux", x: 800, y: 900, h: 900 }, leurre: { d: "veille-cuisine-yeux", x: 800, y: 850, h: 600 }, cle: { d: "clair", x: 210, y: 900, h: 700 },
};
const OMBRES = new Map<string, HTMLCanvasElement>();
/** The same one, with less light on him: `c` is what the room lets through. */
function eteint(nom: string, c: string) {
  const i = image(nom), k = nom + c;
  if (!i || OMBRES.has(k)) return OMBRES.get(k) ?? null;
  const t = toileDe(i.width, i.height, (g) => { g.drawImage(i, 0, 0), (g.globalCompositeOperation = "source-atop"), (g.fillStyle = c), g.fillRect(0, 0, i.width, i.height); });
  return OMBRES.set(k, t), t;
}
/** Standing in the dark, with what little light there is on him. */
function debout(g: G, nom: string, x: number, y: number, h: number, a = 1, c = "rgba(4,6,14,.42)") {
  const i = eteint(nom, c);
  if (!i || a <= 0) return;
  const w = (h * i.width) / i.height, o = g.createRadialGradient(x, y, 0, x, y, h * 0.34);
  o.addColorStop(0, "rgba(0,0,0,.7)"), o.addColorStop(1, "rgba(0,0,0,0)");
  g.save(), (g.globalAlpha *= a), g.save(), g.translate(0, y), g.scale(1, 0.16), g.translate(0, -y), (g.fillStyle = o), g.fillRect(x - h, y - h, 2 * h, 2 * h), g.restore(), g.drawImage(i, x - w / 2, y - h, w, h), g.restore();
}
export const dort: Manche["joue"] = async (j) => {
  if (!(await demande(j, { t: "micro", jeu: "cri", dit: "Chuchotez « bonjour »", actif: true }))) return REFUS;
  await charge(["veille-salon-yeux", "veille-couloir-yeux", "veille-cuisine-yeux", "clair", "ouvert", "aveugle-face", "aveugle-gauche", "aveugle-droite", "aveugle-flaire", "aveugle-crie", "aveugle-debout", "aveugle-tend"]);
  const pas = battement(j), v = [0, 0], fond = [0.02, 0.02], bruit = [0, 0], prog = [0, 0], fait = [false, false], repos: number[][] = [[], []], traces: { i: Qui; de: number }[] = [];
  let ici: Pas = "taches", va = false, alerte = 0, vies = VIES, pan = 0, tete = 0, ecoute = false, prochaine = 0, sourd = 0, attaque = -9, sauve = 0, de = 0, titre = "", papier = "", loin = 1, un: Qui = 0, fin = false, tendu = 0, flair = 0;
  /** Both have what they need on their telephone; `f`: who does what. */
  const dit = (f: (i: Qui) => Omit<Chut, "t">) => j.tous((i) => ({ t: "chut", ...f(i) }));
  /** Something was heard, from that side. */
  const entend = (i: Qui, k: number, nom?: string, vol = 0.5) => {
    if (!va || j.temps - attaque < 2.6) return;
    alerte = clamp(alerte + k), (pan = i ? 1 : -1), traces.push({ i, de: j.temps }), traces.length > 12 && traces.shift(), nom && j.sono.jouer(nom as "planche", { vol, ...son(i) });
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = pas(), l = LIEU[ici], e = t - attaque, dehors = e < 2.2;
    if (j.sono.parole) sourd = t;
    if (va && !dehors && !fin) {
      const dur = ici === "souffle" ? 2.1 : ici === "marche" && ecoute ? 1.5 : 1;
      for (const i of DEUX) {
        const x = t - sourd > 0.35 && !(ici === "leurre" && i === un) ? max(0, v[i] - fond[i] - (ici === "souffle" ? 0.035 : 0.06)) : 0;
        bruit[i] = lerp(bruit[i], x, 1 - exp(-dt * 12)), (alerte += x * dt * 0.95 * dur);
        if (x > 0.07) pan = lerp(pan, i ? 1 : -1, 1 - exp(-dt * 6));
      }
      alerte = clamp(alerte - dt * (ici === "leurre" ? 0 : 0.03));
      // Nobody can stay there for ever.
      if (t - de > 26) alerte = clamp(alerte + dt * 0.05);
      if (alerte >= 1) attaque = t, vies--, (alerte = 0.25), j.sono.jouer("approche", { vol: 0.7 }), j.sono.jouer("surgit", { apres: 0.32, vol: 0.9 }), DEUX.forEach((i) => j.signe(i, "toc")), (j.scene.secousse = 1.2), (j.joie = [-1, -1]);
    } else if (!va) pan = lerp(pan, 0, 1 - exp(-dt * 2));
    tete = lerp(tete, pan, 1 - exp(-dt * 9)), (tendu = lerp(tendu, alerte, 1 - exp(-dt * 4))), (flair = lerp(flair, ecoute || ici === "souffle" ? 1 : 0, 1 - exp(-dt * 5)));
    // The room, seen by somebody who is not breathing much.
    const z = 1.05 + 0.012 * sin(t * 0.7) + 0.05 * tendu, sx = 800 + 14 * sin(t * 0.43);
    if (fin) piece(g, "ouvert", 1.04 + 0.3 * smooth((t - sauve) / 4), 700, 470);
    else piece(g, l.d, z + (ici === "marche" ? 0.35 * (1 - loin) : 0), sx, 470);
    (g.fillStyle = `rgba(2,3,6,${clamp(0.1 + 0.05 * sin(t * 11) * tendu + 0.24 * tendu)})`), g.fillRect(0, 0, 1600, 900);
    if (!fin) {
      const nom = abs(tete) < 0.35 ? (flair > 0.6 && ici !== "taches" ? "flaire" : "face") : tete < 0 ? "gauche" : "droite", dx = tete * 60;
      if (ici === "souffle") {
        // He is right there. He leans from one of you to the other.
        const s = sin((t - de) * 0.62), x = 800 + 300 * s, k = 1 + 0.05 * sin(t * 1.9);
        visage(g, `aveugle-${abs(s) < 0.3 ? "flaire" : s < 0 ? "gauche" : "droite"}`, x, 440 + 12 * sin(t * 2.3), 330 * k * (1 + 0.2 * tendu), { penche: 0.05 * s + 0.02 * sin(t * 9) * tendu });
      } else {
        const v6 = ici === "cle" ? clamp((t - de) / 26) : 0, x = ici === "leurre" ? lerp(l.x, un ? 1290 : 310, loin) : l.x + dx * 0.4 + 190 * v6, k = ici === "marche" ? lerp(1.9, 1, loin) : ici === "leurre" ? 1 + 0.55 * loin : 1 + 0.75 * v6, near = smooth(clamp((tendu - 0.45) * 2.2));
        debout(g, ici === "leurre" && loin > 0.3 ? "aveugle-tend" : "aveugle-debout", x, l.y + (k - 1) * (ici === "cle" ? 420 : 170), l.h * k, 1 - near * 0.55, ici === "cle" ? "rgba(18,8,2,.55)" : undefined);
        // The more he hears, the nearer the face.
        if (near > 0.02 || flair > 0.2) visage(g, `aveugle-${nom}`, x + dx, 380 - 30 * near, 130 + 210 * near, { a: clamp(near * 1.3), penche: tete * 0.05 });
      }
    }
    vignette(g, 0.8, 800, 420, 1040, 330), grain(g, 0.06);
    if (dehors && e > 0) {
      const q = clamp(e / 0.32), w = e - 0.32;
      (g.fillStyle = `rgba(0,0,0,${w > 0 ? clamp((e - 1.7) * 3) : q})`), g.fillRect(0, 0, 1600, 900);
      if (w > 0 && e < 1.75) (g.fillStyle = "#040405"), g.fillRect(0, 0, 1600, 900), visage(g, "aveugle-crie", 800 + (random() - 0.5) * 30, 400 + (random() - 0.5) * 30, 330 + 330 * smooth(w * 4), { penche: 0.07 * sin(t * 43) });
      if (w > 0 && w < 0.05) (g.fillStyle = "rgba(255,255,255,.75)"), g.fillRect(0, 0, 1600, 900);
      return;
    }
    // What was heard, as he hears it: rings from each side.
    for (const s of traces) {
      const a = t - s.de;
      if (a > 1.2) continue;
      (g.strokeStyle = CAMP[s.i]), (g.lineWidth = 3), (g.globalAlpha = 0.5 * (1 - a / 1.2));
      for (let k = 0; k < 3; k++) g.beginPath(), g.arc(s.i ? 1600 : 0, 560, max(0, a * 620 - k * 34), 0, 7), g.stroke();
      g.globalAlpha = 1;
    }
    if (va) {
      for (const i of DEUX) { const b = clamp(bruit[i] * 3.2), y = 240; pave(g, "rgba(233,226,210,.12)", i ? 1560 : 34, y, 6, 420, 3), pave(g, CAMP[i], i ? 1560 : 34, y + 420 * (1 - b), 6, 420 * b, 3); }
      pave(g, "rgba(233,226,210,.16)", 500, 852, 600, 3, 0), pave(g, tendu > 0.7 ? "#c4473f" : "#d8d2c2", 800 - 300 * tendu, 850, 600 * tendu, 7, 0);
    }
    for (let k = 0; k < VIES; k++) bougie(g, 740 + k * 60, 96, 46, t + k, k < vies, k === vies ? e : 9);
    const k = clamp((t - de) * 2.4);
    if (papier) g.save(), g.translate(800, 742 + 26 * (1 - k)), g.rotate(-0.012), (g.globalAlpha = k), pave(g, "rgba(0,0,0,.3)", -440, -50, 880, 122, 10), pave(g, "rgba(0,0,0,.35)", -434, -52, 868, 114, 6), pave(g, "#d8ccb0", -430, -54, 860, 108, 2), (g.font = "italic 400 52px Georgia, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.fillStyle = "#2a1c12"), g.fillText(papier, 0, 0, 800), g.restore(), DEUX.forEach((i) => fait[i] && rond(g, CAMP[i], i ? 1276 : 324, 742, 10));
    else serif(g, titre, 800, 752, 50, ecoute ? "#e2847a" : "#e9e2d2", k);
    if (!va) (g.fillStyle = `rgba(2,2,4,${1 - smooth(u * 0.5)})`), g.fillRect(0, 0, 1600, 900);
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "dort", etape: ici, va, alerte, vies, ecoute, prog: [...prog], loin, un, fin, papier, prise: j.temps - attaque < 2.2 });
  j.ecoute = (i, r) => {
    if (r.r === "son") return (v[i] = clamp(Number(r.v) || 0)), void (va || repos[i].push(v[i]));
    if (!va || j.temps - attaque < 2.2) return;
    if (r.r === "toc" && !fait[i]) {
      if (ici === "taches") (fait[i] = true), j.sono.jouer("pop", { vol: 0.1, ...son(i) });
      else if (ici === "appel" && i === un) fait[i] = true;
    }
    if (r.r === "pas") {
      // `d`: how far the thumb went; `v`: how fast.
      const d = clamp(Number(r.d) || 0, 0, 0.2), vite = clamp(Number(r.v) || 0, 0, 9);
      if (ici === "marche") {
        if (ecoute && j.temps > prochaine - 1.15 && d > 0.004) return entend(i, 0.16, "planche", 0.6);
        prog[i] = min(1, prog[i] + d * 0.105);
        if (vite > 1.35 && random() < 0.2) entend(i, 0.11, "planche", 0.5);
      } else if (ici === "leurre" && i !== un) {
        if (loin < 0.32 && d > 0.004) return void (random() < 0.25 && entend(i, 0.13, "verre_pile", 0.5));
        prog[i] = min(1, prog[i] + d * 0.15);
      } else if (ici === "cle" && i === un) {
        if (vite > 1.5 && random() < 0.25) entend(i, 0.12, "cran", 0.6);
        const a = prog[i];
        prog[i] = min(1, prog[i] + d * 0.11), Math.floor(a * 6) !== Math.floor(prog[i] * 6) && j.sono.jouer("cran", { vol: 0.16, ...son(i) });
      }
    }
    // The thumb has left what it had to hold.
    if (r.r === "lache" && (ici === "souffle" || (ici === "cle" && i !== un))) entend(i, ici === "cle" ? 0.26 : 0.18, ici === "cle" ? "cran" : "planche", 0.7);
  };
  const libre = () => j.jusqua(() => j.temps - attaque > 2.2, 3), perdu = () => vies <= 0;
  const etape = async (p: Pas, mot: string, dure = 0) => { await libre(), (ici = p), (titre = mot), (papier = ""), (ecoute = false), (prog[0] = prog[1] = 0), (fait[0] = fait[1] = false), (loin = p === "leurre" ? 0 : p === "marche" || p === "appel" ? loin : 1), (de = j.temps), dure && (await j.attendre(dure)); };
  // The room has its own noise: it is taken away.
  dit(() => ({ phase: "mur", dit: "Chut" }));
  await j.attendre(2.4);
  DEUX.forEach((i) => (fond[i] = clamp([...repos[i]].sort((a, b) => a - b)[repos[i].length >> 1] ?? 0.02, 0, 0.3)));
  // --- 1. In the living room: silly things, for real --------------------------------------------
  va = true;
  for (const m of shuffle(TACHES).slice(0, 3)) {
    if (perdu()) break;
    await etape("taches", ""), (papier = m), dit(() => ({ phase: "tache", dit: m }));
    await j.jusqua(() => (fait[0] && fait[1]) || perdu(), 24);
  }
  // --- 2. The corridor: slide, and stop when he listens -------------------------------------------
  if (!perdu()) {
    await etape("marche", "Glissez. Doucement."), (prochaine = j.temps + 4.2), dit(() => ({ phase: "marche", dit: "Glissez, doucement" }));
    const sonne = 0.45 + random() * 0.25;
    let deja = false;
    const tour = () => {
      loin = lerp(loin, 1 - min(prog[0], prog[1]) * 0.8, 0.06);
      if (j.temps < prochaine || j.temps - attaque < 2.6) return;
      ecoute = !ecoute, (titre = ecoute ? "Il écoute." : "Glissez."), (prochaine = j.temps + (ecoute ? 1.9 + random() * 1.4 : 2.2 + random() * 3.2)), ecoute && ((pan = pick([-1, 0, 1])), j.sono.jouer("renifle", { vol: 0.5, pan: pan * 0.6 })), DEUX.forEach((i) => j.change(i, { stop: ecoute || undefined }));
    };
    for (const h = j.temps + 40; j.temps < h && !perdu() && min(prog[0], prog[1]) < 1; await j.attendre(0.05)) {
      if (!deja && !ecoute && min(prog[0], prog[1]) > sonne) {
        // --- 3. In the middle of it, a telephone rings. A real one -------------------------------
        deja = true;
        const [a, b] = prog;
        un = random() < 0.5 ? 0 : 1, await etape("appel", `${maj(nomDe(j, un))} !`), dit((i) => ({ phase: i === un ? "appel" : "mur", dit: i === un ? "Étouffez-le !" : "Son téléphone…" }));
        for (const s = j.temps; !fait[un] && !perdu() && j.temps - s < 12; await j.attendre(0.1)) entend(un, j.temps - s < 1 ? 0.002 : 0.017);
        await etape("marche", "Glissez."), (prog[0] = a), (prog[1] = b), (prochaine = j.temps + 2), dit(() => ({ phase: "marche", dit: "Glissez, doucement" }));
      }
      tour();
    }
  }
  // --- 4. Face to face ----------------------------------------------------------------------------
  if (!perdu()) {
    va = false, await etape("souffle", "Ne respirez plus."), j.sono.jouer("approche", { vol: 0.35 }), dit(() => ({ phase: "immobile", dit: "Le pouce ici. Ne bougez plus. Ne respirez plus." }));
    await j.attendre(1.8), (va = true), (de = j.temps);
    for (let k = 0; k < 4 && !perdu(); k++) j.sono.jouer("renifle", { vol: 0.75, pan: 0.6 * sin((j.temps - de + 1) * 0.62) }), await j.jusqua(perdu, 2.4);
  }
  // --- 5. He stands in the way: one calls him, the other one goes by ----------------------------------
  if (!perdu()) {
    un = random() < 0.5 ? 0 : 1;
    const lui = (un ? 0 : 1) as Qui;
    await etape("leurre", `${maj(nomDe(j, un))}, faites du bruit !`), dit((i) => ({ phase: i === un ? "crie" : "marche", dit: i === un ? "Criez ! Attirez-le !" : "Quand il s’éloigne, glissez" }));
    let der = j.temps;
    for (const h = j.temps + 34; j.temps < h && !perdu() && prog[lui] < 1; await j.attendre(0.05)) {
      const dt = clamp(j.temps - der, 0, 0.2), fort = clamp((v[un] - fond[un] - 0.14) * 3);
      der = j.temps;
      if (j.temps - attaque < 2.6) { loin = 0; continue; }
      // Noise draws him; and he does not stop on the way.
      loin = clamp(loin + dt * (fort > 0.1 ? 0.12 + 0.3 * fort : -0.3)), (pan = loin > 0.15 ? (un ? 1 : -1) : 0);
      const pres = loin > 0.82;
      titre = pres ? "Taisez-vous !" : loin > 0.32 ? "Allez !" : `${maj(nomDe(j, un))}, faites du bruit !`, j.change(un, { stop: pres || undefined }), (j.tels[lui].vue as Chut).stop !== (loin < 0.32 || undefined) && j.change(lui, { stop: loin < 0.32 || undefined });
      if (loin >= 1) alerte = 1;
      else alerte = clamp(pres ? 0.6 + (loin - 0.82) * 2 : alerte - dt * 0.2);
    }
  }
  // --- 6. The front door: a key, and the bunch it hangs from ---------------------------------------------
  if (!perdu()) {
    un = un ? 0 : 1, await etape("cle", "La clé. Lentement."), dit((i) => ({ phase: i === un ? "cle" : "immobile", dit: i === un ? "Tournez, lentement" : "Tenez le trousseau. Ne tremblez pas." }));
    await j.jusqua(() => perdu() || prog[un] >= 1, 32);
  }
  await libre(), (va = false);
  if (perdu()) {
    j.tous({ t: "mur", mot: "Il vous a entendus" }), (titre = ""), (papier = ""), await j.dire(j.une("dort_non"), "choc");
    return { ok: false, note: ["taches", "marche", "appel", "souffle", "leurre", "cle"].indexOf(ici) / 12 };
  }
  j.ecoute = null, (fin = true), (sauve = j.temps), (titre = ""), (papier = ""), (alerte = 0), (j.joie = [1, 1]), j.sono.jouer("verrou", { vol: 0.6 }), j.sono.jouer("porte", { apres: 0.4, vol: 0.5 }), j.tous({ t: "mur", mot: "Reculez. Doucement." });
  await j.dire(j.une("dort_oui"), "calme", undefined, "lent");
  return { ok: true, note: clamp(0.55 + 0.15 * vies) };
};
