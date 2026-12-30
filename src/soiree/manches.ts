// The first twelve rounds. Each one is played by both of you against Marcel, and says how it ended.
import { garcon, goutte, pong } from "./comptoir";
import { boites, saucissonnade, sumo, western } from "./duels";
import { enchere, front, levres, secondes } from "./paroles";
import { barbichette, colle, connais, patate } from "./duels-mots";
import { guimauve, lifting } from "./atelier";
import { buffet } from "./buffet";
import { colonel } from "./colonel";
import { bombe } from "./explosif";
import { TEXTE, abs, back, box, clamp, cos, disc, exp, font, lerp, lines, max, min, PI, pick, random, shuffle, sin, smooth, write, type G } from "./pinceau";
import { cartes as crevettes, nenuphars } from "./fete";
import { palais } from "./palais";
import { bruiteur, clown, coussin, detecteur, envers, louche, memory, prout, soleil, zapping } from "./farces";
import { ardoise, perdu, smack, verlan } from "./bricoles";
import { photo } from "./concours";
import { escargots, fringale, philo, roule } from "./fumette";
import { caddie } from "./caddie";
import { broyeur } from "./broyeur";
import { film } from "./film";
import { foot } from "./foot";
import { alliance, bataille } from "./combat";
import { visages } from "./cestqui-table";
import { armada, flotte } from "./naval";
import { service } from "./service";
import { gps } from "./gps";
import { pompiers } from "./pompiers";
import { traite } from "./traite";
import { sourcils } from "./sourcils";
import { hante } from "./derriere";
import { clin, hurle } from "./frousse";
import { allo, flash, guet } from "./guet";
import { dort } from "./nuit";
import { couloir } from "./couloir";
import { judasManche } from "./on-frappe";
import { esprit } from "./esprit";
import { torches } from "./torches";
import { jacques, limbo, statues } from "./silhouettes";
import { chante, louvre } from "./bruits";
import { carte, DEUX, type Jeu, type Qui } from "./jeu";
import { bouteille, embleme, recoitTrait, traits, type Trait } from "./objets";
import { autre, blague, choisir, compteur, CX, electeurs, enonce, feuille, nomDe, points, regardezLeMur, reponses, revele, son, Ventres, type Manche, type Souvenir } from "./outils";
import { page } from "./recette";
import { tete } from "./tetes";
import { DESSINS, FLAN, LEGENDES, MIMES, MONSTRES, MOTS, NOUS, QUESTIONS, TELEPATHIE, type Duel, type Ronde } from "./textes";
import { intrus } from "./intrus";
import { vannes } from "./vannes";
import { doublage } from "./doublage";
import { episode } from "./episode";
import { proces } from "./proces";
import { rot } from "./rot";
import { gobe, regard, signes, sourire } from "./visages";
import { binette, echange, est, matou, type Matou } from "./versions";
import { BLAGUES_MINO, FACONS, STYLES } from "./mots-versions";
import { bande } from "./tordus";

// --- Same question, same answer ---------------------------------------------------------------
async function telepathie(j: Jeu) {
  const score: (boolean | null)[] = [null, null, null], trio = est(j, "trio");
  for (let n = 0; n < 3; n++) {
    const q = j.tire("pensee", TELEPATHIE, (x) => (j.mode === "nuage" ? n === 0 || !!x.nuage : !x.nuage) && (!trio || x.choix.length > 3)), { dit, choix } = TELEPATHIE[q];
    // He hesitates between two, and one can see it.
    const deux = shuffle(choix.map((_, i) => i)).slice(0, 2), lui = pick(deux);
    let got: [number, number] | null = null, shown = 0, montre = -1;
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      points(g, j, score);
      enonce(g, j, dit, u);
      reponses(g, j, choix, u, got, shown, (i) => !!got && (trio ? montre > 0 && got[0] !== got[1] && got.every((x) => x >= 0 && x !== lui) && (got.includes(i) || i === lui) : got[0] === i && got[1] === i));
      if (!got) shown = u;
      if (!trio) return;
      const ici = montre > 0 ? lui : deux[Math.floor(u / 1.1) % 2], x = CX + (ici % 2 ? 225 : -225), y = 420 + (ici > 1 ? 165 : 0), k = montre > 0 ? back((j.temps - montre) * 2.6) : 0;
      if (montre > 0) binette(g, x, y - 92, 52 * k, j.scene.t);
      else if (u > 0.8) g.globalAlpha = 0.55 * abs(sin((u / 1.1) * PI)), write(g, "?", x + 178, y - 4, { size: 84, color: "#ff8fb4", shade: "rgba(0,0,0,.5)" }), g.globalAlpha = 1;
    });
    const talk = j.dire(`pensee.${q}`, "doute", "montre"), wait = choisir(j, dit, choix, 16);
    await talk;
    const r = await wait;
    got = r;
    const ok = trio ? r[0] >= 0 && r[1] >= 0 && r[0] !== r[1] && !r.includes(lui) : r[0] >= 0 && r[0] === r[1];
    j.sono.jouer("revele");
    await j.attendre(0.5);
    if (trio) montre = j.temps, j.sono.jouer("pop", { rate: 0.7 }), await j.dire(j.une("trio_moi"), "fier", "montre");
    score[n] = ok;
    await revele(j, ok);
    if (ok) j.scene.fete(CX + (r[0] % 2 ? 225 : -225), 440, 34);
    await j.dire(j.une(trio ? (ok ? "trio_oui" : "trio_non") : ok ? "pareil" : "different"));
    await j.attendre(0.5);
    if (n === 1 && score[0] === score[1] && !score[0]) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 2, note: n / 3 };
}

// --- One pours, one reads ----------------------------------------------------------------------
const LIQUIDES = ["#ff4d5e", "#ffd23f", "#4d9dff", "#3ddc84"];
async function shaker(j: Jeu) {
  const TOURNE = est(j, "tourne"), BUT = 4, S = TOURNE ? 130 : 110, PAS = 12;
  let lit: Qui = pick(DEUX), n = 0, boum = -9, verse = -9, tries = 0, p = page(), over: boolean | null = null, tour_ = j.temps + PAS + 4, mue = -9;
  const show = (neuf = true) => {
    if (neuf) p = page();
    const tour = `${n + 1}/${BUT}`;
    j.montre(lit, { t: "livre", regles: p.regles, tour, reste: j.reste });
    j.montre(autre(lit), { t: "bouteilles", rang: p.rang, tour, reste: j.reste });
  };
  const energie = [0, 0];
  let phase: "verse" | "secoue" = "verse";
  j.tableau((g, u) => {
    const heat = 1 - j.reste / S, shake = (phase === "secoue" ? 0.05 : 0.01 + heat * heat * 0.02) * sin(u * (phase === "secoue" ? 42 : 30)), pop = max(0, 1 - (u - verse) * 2), bad = max(0, 1 - (u - boum) * 1.2);
    // What is known so far: who pours, who reads.
    if (phase === "verse") DEUX.forEach((i) => {
      const x = CX + (i ? 330 : -330), k = back(u * 2);
      g.fillStyle = "rgba(0,0,0,.32)";
      box(g, x - 125, 250, 250, 330 * k, 24);
      g.fill();
      if (k < 0.95) return;
      tete(g, j.nom(i), x, 350, 62, { t: j.scene.t, joie: bad > 0 ? -1 : 0.4 });
      write(g, i === lit ? "lit" : "verse", x, 450, { size: 46, color: i === lit ? j.tons.or : j.tons.frais });
      if (i === lit) {
        g.fillStyle = "#fff6e2";
        box(g, x - 34, 492, 68, 60, 6);
        g.fill();
        g.fillStyle = "#c9b48c";
        for (let l = 0; l < 4; l++) g.fillRect(x - 24, 503 + l * 11, 48 - (l % 2) * 14, 4);
      } else for (let b = 0; b < 4; b++) {
        g.fillStyle = LIQUIDES[b];
        box(g, x - 58 + b * 31, 510, 22, 44, 7);
        g.fill();
        g.fillRect(x - 51 + b * 31, 494, 8, 18);
      }
    });
    // The shaker itself, hotter and hotter.
    g.save();
    g.translate(CX, 640);
    g.rotate(shake + bad * 0.2 * sin(u * 30));
    g.scale(1 + pop * 0.08, 1 - pop * 0.06);
    const metal = g.createLinearGradient(-120, 0, 120, 0);
    metal.addColorStop(0, "#8b99ad");
    metal.addColorStop(0.35, "#f3f7fc");
    metal.addColorStop(1, "#7c8aa0");
    const cup = () => {
      g.beginPath();
      g.moveTo(-118, -260);
      g.lineTo(118, -260);
      g.lineTo(86, 60);
      g.quadraticCurveTo(0, 78, -86, 60);
      g.closePath();
    };
    g.fillStyle = metal;
    cup();
    g.fill();
    g.save();
    g.beginPath();
    g.moveTo(-88, -222);
    g.lineTo(88, -222);
    g.lineTo(66, 34);
    g.lineTo(-66, 34);
    g.closePath();
    g.fillStyle = "rgba(20,8,30,.55)";
    g.fill();
    g.clip();
    for (let i = 0; i < BUT; i++) {
      const full = i < n ? (i === n - 1 ? smooth((u - verse) * 1.6) : 1) : 0;
      if (!full) continue;
      g.fillStyle = LIQUIDES[i];
      g.beginPath();
      const base = 34 - i * 64, top = base - 64 * full;
      g.moveTo(-100, base + 1);
      for (let x = -100; x <= 100; x += 20) g.lineTo(x, top + 5 * sin(x * 0.05 + u * 5 + i));
      g.lineTo(100, base + 1);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 9 && n; i++) disc(g, -56 + ((i * 47) % 112), 30 - ((u * 70 + i * 60) % (64 * n + 4)), 3 + (i % 3)), g.fill();
    g.restore();
    g.fillStyle = metal;
    if (phase === "secoue" || over) {
      g.beginPath();
      g.moveTo(-122, -256);
      g.lineTo(122, -256);
      g.quadraticCurveTo(104, -340, 44, -348);
      g.lineTo(44, -384);
      g.lineTo(-44, -384);
      g.lineTo(-44, -348);
      g.quadraticCurveTo(-104, -340, -122, -256);
      g.fill();
    }
    // Danger, by the light on its belly.
    g.fillStyle = heat > 0.75 && u % 0.4 < 0.2 ? "#ff3355" : heat > 0.5 ? "#ff9f1c" : j.tons.frais;
    disc(g, 0, 58, 9);
    g.fill();
    g.restore();
    for (let i = 0; i < 5; i++) {
      const a = (u * (0.5 + heat) + i / 5) % 1;
      g.globalAlpha = (1 - a) * heat * 0.5;
      g.fillStyle = "#fff";
      disc(g, CX + sin(i * 9 + u) * 50, 360 - a * 170, 16 + a * 34);
      g.fill();
    }
    g.globalAlpha = 1;
    if (phase === "secoue") {
      write(g, "Secouez !", CX, 160 + 8 * sin(u * 14), { size: 120, color: j.tons.or, shade: "rgba(0,0,0,.5)" });
      DEUX.forEach((i) => {
        const x = CX + (i ? 300 : -300);
        tete(g, j.nom(i), x + sin(u * 40) * energie[i] * 3, 440, 70, { t: j.scene.t, joie: 1 });
        g.fillStyle = "rgba(0,0,0,.4)";
        box(g, x - 80, 540, 160, 26, 13);
        g.fill();
        g.fillStyle = j.tons.frais;
        box(g, x - 80, 540, max(26, 160 * clamp(energie[i] / 10)), 26, 13);
        g.fill();
      });
    } else points(g, j, Array.from({ length: BUT }, (_, i) => (i < n ? true : null)));
    if (TOURNE && phase === "verse" && !over) {
      const r = tour_ - j.temps;
      if (r < 3 && r > 0) write(g, `On échange dans ${Math.ceil(r)}`, CX, 176, { size: 58 + 8 * abs(sin(u * 9)), color: j.tons.vif, shade: "rgba(0,0,0,.6)" });
      echange(g, CX, 250, 74, j.temps - mue, j.tons.or);
    }
  });
  j.compte(S);
  show();
  let warned = false;
  j.ecoute = (i, r) => {
    if (phase === "secoue") {
      if (r.r === "secoue" && energie[i] < 10) energie[i]++, j.sono.jouer("secoue", { ...son(i), vol: 0.7 });
      return;
    }
    if (r.r !== "verse" || i === lit || !p.rang[r.i]) return;
    tries++;
    const u = j.temps - at;
    if (r.i === p.bonne) {
      n++;
      verse = u;
      j.sono.jouer("verse");
      DEUX.forEach((k) => j.signe(k, "oui"));
      lit = autre(lit), (tour_ = j.temps + PAS);
    } else {
      boum = u;
      j.sono.jouer("boum", { vol: 0.8 });
      j.scene.secousse = 1;
      j.scene.eclat(CX, 400, "#ff9f1c", 24, 520);
      j.marcel.fait("secoue");
      DEUX.forEach((k) => j.signe(k, "non"));
      // A mistake costs time, not the game.
      if (j.chrono) j.chrono.fin -= 12;
    }
    if (n < BUT) show();
  };
  const at = j.temps;
  while (n < BUT && j.reste > 0) {
    await j.jusqua(() => n >= BUT || j.reste <= 0 || (!warned && j.reste < 12) || (TOURNE && j.temps > tour_), 200);
    if (TOURNE && n < BUT && j.temps > tour_ && j.reste > 0) {
      // The same page, the same bottles: only the hands change.
      lit = autre(lit), (tour_ = j.temps + PAS), (mue = j.temps);
      j.sono.jouer("cloche", { vol: 0.8 }), DEUX.forEach((k) => j.signe(k, "toc"));
      if (random() < 0.6 && !j.sono.parole) void j.dire(j.une("troc"), "choc").catch(() => 0);
      show(false);
      continue;
    }
    if (!warned && n < BUT && j.reste > 0) (warned = true), void j.dire(j.une("vite"), "choc");
  }
  if (n >= BUT) {
    j.compte(null);
    await j.attendre(0.8);
    phase = "secoue";
    j.tous({ t: "secoue", reste: 14 });
    await j.jusqua(() => energie[0] >= 10 && energie[1] >= 10, 14);
  }
  j.ecoute = null;
  j.compte(null);
  over = n >= BUT;
  regardezLeMur(j, over ? "Servi !" : "Boum.");
  if (over) await j.dire("reussi_shaker.0", "joie");
  else {
    j.sono.jouer("boum");
    j.scene.secousse = 2;
    for (const c of LIQUIDES) j.scene.eclat(CX, 420, c, 26, 800);
    await j.dire("explose.0", "choc", "secoue");
  }
  return { ok: over, note: over ? clamp(1 - (tries - BUT) / 4) : 0 };
}

// --- A tray, two waiters -----------------------------------------------------------------------
interface Chose {
  kind: number;
  p: number;
  v: number;
  /** Where it is when it is not on the tray. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  on: boolean;
  gone: boolean;
}
async function plateau(j: Jeu) {
  const S = 48, DEMI = 300, LIVES = 3, tilt = [0, 0], y = [560, 560], list: Chose[] = [];
  let broken = 0, spawn = 1.2, wall = 7, next = 0, done = false;
  const obstacles: { x: number; haut: boolean; y: number; hit: boolean }[] = [];
  let last = j.temps, dist = 0, bump = 0;
  const chat: (Matou & { p: number; cible: Chose | null; pause: number; vise: number; dit: number }) | null = est(j, "chat") ? { x: 0, y: 0, a: 0, sens: 1, marche: false, patte: 0, p: -2, cible: null, pause: 0, vise: 0, dit: 0 } : null;
  /** It gets on, picks one, looks at you, and pushes. */
  const rode = (dt: number, t: number, slope: number) => {
    if (!chat || t < 3) return;
    if (chat.p < -1) (chat.p = -0.96), (chat.pause = 0.8), j.sono.jouer("bond", { rate: 0.8 }), void j.dire("chat.0", "choc").catch(() => 0);
    const la = list.filter((c) => c.on && !c.gone);
    chat.p = clamp(chat.p + slope * 0.35 * dt, -0.94, 0.94);
    chat.marche = false;
    if (chat.patte > 0) {
      chat.patte += dt * 2.6;
      if (chat.patte >= 1) {
        chat.patte = 0, (chat.pause = 0.9);
        if (chat.cible?.on) chat.cible.v += chat.sens * (0.85 + random() * 0.5), j.sono.jouer("tape", { rate: 1.3 });
        chat.cible = null;
        if (chat.dit++ === 1 && !j.sono.parole) void j.dire(j.une("chat"), "choc").catch(() => 0);
      }
    } else if (chat.pause > 0) chat.pause -= dt;
    else if (!la.length) chat.sens = sin(t * 0.7) > 0 ? 1 : -1, (chat.marche = true), (chat.p = clamp(chat.p + chat.sens * 0.16 * dt, -0.7, 0.7));
    else {
      if (!chat.cible || !la.includes(chat.cible)) chat.cible = pick(la);
      const d = chat.cible.p - chat.p;
      chat.sens = d > 0 ? 1 : -1;
      if (abs(d) > 0.27) (chat.marche = true), (chat.p += chat.sens * 0.42 * dt);
      else if (chat.vise > 0.7) (chat.vise = 0), (chat.patte = 0.01);
      else chat.vise += dt;
    }
    chat.x = CX + chat.p * DEMI, (chat.y = lerp(y[0], y[1], (chat.p + 1) / 2)), (chat.a = Math.atan2(y[1] - y[0], DEMI * 2));
  };
  const step = (dt: number) => {
    const t = j.temps - at;
    dist += dt * 300;
    bump = max(0, bump - dt * 3);
    DEUX.forEach((i) => (y[i] = lerp(y[i], 520 - tilt[i] * 210, 1 - exp(-dt * 9))));
    const slope = clamp((y[1] - y[0]) / (DEMI * 2), -0.9, 0.9);
    if (!done) rode(dt, t, slope);
    if (t > spawn && !done) {
      spawn = t + (chat ? 6.6 : 5.2);
      list.push({ kind: next++ % 5, p: 0, v: 0, x: CX - 160 + random() * 320, y: 90, vx: 0, vy: 0, a: 0, on: false, gone: false });
      j.sono.jouer("glisse", { vol: 0.4, rate: 1.5 });
    }
    if (t > wall && !done && t < S - 3) {
      const haut = random() < 0.5;
      wall = t + (chat ? 6.4 : 4.6) - t * 0.035;
      obstacles.push({ x: 1700, haut, y: haut ? 430 + random() * 60 : 560 - random() * 60, hit: false });
    }
    for (const o of obstacles) {
      o.x -= dt * 300;
      if (o.hit || o.x < CX - DEMI || o.x > CX + DEMI) continue;
      const here = lerp(y[0], y[1], (o.x - CX + DEMI) / (DEMI * 2));
      if (o.haut ? here < o.y + 26 : here > o.y - 6) {
        o.hit = true;
        bump = 1;
        j.scene.secousse = 0.5;
        j.sono.jouer("casse", { vol: 0.35, rate: 1.3 });
        for (const c of list) if (c.on) c.v += (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.5);
      }
    }
    for (const c of list) {
      if (c.gone) continue;
      if (c.on) {
        // The round ones roll, the others drag their feet.
        const drag = c.kind === 3 ? 0.25 : 1.1;
        c.v += (slope * 3.2 - c.v * drag) * dt;
        c.p += c.v * dt;
        c.x = CX + c.p * DEMI;
        c.y = lerp(y[0], y[1], (c.p + 1) / 2);
        if (c.kind === 3) c.a += (c.v * DEMI * dt) / 30;
        if (Math.abs(c.p) > 1.02) (c.on = false), (c.vx = c.v * DEMI), (c.vy = -80);
      } else {
        c.vy += 900 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.vx * dt * 0.01;
        const p = (c.x - CX) / DEMI, top = lerp(y[0], y[1], (p + 1) / 2);
        if (!c.vx && Math.abs(p) < 1 && c.y > top && c.y < top + 90) {
          Object.assign(c, { on: true, p, v: slope * 0.4, a: 0 });
          j.sono.jouer("carte", { vol: 0.7, rate: 1.2 });
        } else if (c.y > 800) {
          c.gone = true;
          broken++;
          j.sono.jouer("casse");
          j.scene.eclat(c.x, 790, ["#ffffff", "#ff5d8f", "#ffd23f", "#ff9f1c", "#a5e0ff"][c.kind], 18);
          j.marcel.fait("secoue");
          DEUX.forEach((i) => j.signe(i, "non"));
          if (broken < LIVES && !j.sono.parole) void j.dire(j.une("casse"), "choc");
        }
      }
    }
  };
  const thing = (g: G, c: Chose) => {
    g.save();
    g.translate(c.x, c.y);
    g.rotate(c.on ? Math.atan2(y[1] - y[0], DEMI * 2) + (c.kind === 3 ? c.a : clamp(c.v * 0.3, -0.3, 0.3)) : c.a);
    if (c.kind === 0) {
      g.fillStyle = "rgba(255,255,255,.75)";
      g.beginPath();
      for (const [x, z] of [[-34, -96], [34, -96], [4, -46], [4, -6], [24, 0], [-24, 0], [-4, -6], [-4, -46]]) g.lineTo(x, z);
      g.fill();
      g.fillStyle = "#ff5d8f";
      g.beginPath();
      for (const [x, z] of [[-26, -86], [26, -86], [2, -50], [-2, -50]]) g.lineTo(x, z);
      g.fill();
    } else if (c.kind === 1) {
      g.fillStyle = "#8d5a3b";
      box(g, -46, -46, 92, 46, 8);
      g.fill();
      g.fillStyle = "#ffd6e6";
      box(g, -50, -66, 100, 30, 14);
      g.fill();
      g.fillStyle = "#ff3355";
      disc(g, 0, -76, 13);
      g.fill();
    } else if (c.kind === 2) {
      g.fillStyle = "#ffd98a";
      g.beginPath();
      for (const [x, z] of [[-34, -56], [34, -56], [48, 0], [-48, 0]]) g.lineTo(x, z);
      g.fill();
      g.fillStyle = "#b3541e";
      box(g, -38, -64, 76, 20, 8);
      g.fill();
    } else if (c.kind === 3) {
      g.translate(0, -30);
      g.fillStyle = "#ff9f1c";
      disc(g, 0, 0, 30);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.45)";
      disc(g, -11, -11, 8);
      g.fill();
      g.fillStyle = "#2ec4a6";
      disc(g, 12, -24, 11, 5, 0.6);
      g.fill();
    } else bouteille(g, { couleur: "verte", forme: "longue", signe: "cactus" }, 0, 0, 118);
    g.restore();
  };
  const at = j.temps;
  j.tableau((g) => {
    const dt = min(0.05, j.temps - last);
    last = j.temps;
    if (dt > 0) step(dt);
    g.save();
    box(g, 610, 40, 960, 770, 34);
    g.fillStyle = "rgba(0,0,0,.3)";
    g.fill();
    g.clip();
    // The corridor goes by.
    for (let i = 0; i < 8; i++) {
      const x = 610 + ((i * 190 - dist * 0.45) % 1140 + 1140) % 1140 - 90;
      g.fillStyle = "rgba(255,255,255,.045)";
      box(g, x, 130, 104, 170, 52);
      g.fill();
    }
    g.fillStyle = j.tons.carte;
    g.fillRect(610, 796, 960, 20);
    for (const o of obstacles) {
      if (o.x < 560) continue;
      if (o.haut) {
        g.strokeStyle = "#1a0c22";
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(o.x, 30);
        g.lineTo(o.x, o.y - 60);
        g.stroke();
        g.fillStyle = "rgba(255,226,140,.13)";
        g.beginPath();
        g.moveTo(o.x - 40, o.y);
        g.lineTo(o.x + 40, o.y);
        g.lineTo(o.x + 150, 800);
        g.lineTo(o.x - 150, 800);
        g.fill();
        g.fillStyle = o.hit ? j.tons.vif : j.tons.or;
        g.beginPath();
        g.moveTo(o.x - 54, o.y);
        g.quadraticCurveTo(o.x - 40, o.y - 66, o.x, o.y - 68);
        g.quadraticCurveTo(o.x + 40, o.y - 66, o.x + 54, o.y);
        g.fill();
        g.fillStyle = "#fff6d8";
        disc(g, o.x, o.y, 24, 11);
        g.fill();
      } else {
        g.fillStyle = o.hit ? j.tons.vif : "#2ec4a6";
        box(g, o.x - 24, o.y, 48, 760 - o.y, 24);
        g.fill();
        box(g, o.x - 62, o.y + 60, 30, 74, 15);
        g.fill();
        g.fillRect(o.x - 46, o.y + 108, 40, 26);
        box(g, o.x + 32, o.y + 36, 30, 74, 15);
        g.fill();
        g.fillRect(o.x + 6, o.y + 84, 40, 26);
        g.fillStyle = "#c9672b";
        box(g, o.x - 48, 742, 96, 60, 8);
        g.fill();
      }
    }
    for (const c of list) if (!c.gone) thing(g, c);
    if (chat && chat.p > -1) matou(g, chat, j.scene.t);
    // The tray, and the two who hold it.
    g.lineCap = "round";
    g.strokeStyle = "rgba(0,0,0,.35)";
    g.lineWidth = 24;
    g.beginPath();
    g.moveTo(CX - DEMI, y[0] + 16);
    g.lineTo(CX + DEMI, y[1] + 16);
    g.stroke();
    g.strokeStyle = bump ? "#fff" : j.tons.or;
    g.lineWidth = 17;
    g.beginPath();
    g.moveTo(CX - DEMI, y[0] + 10);
    g.lineTo(CX + DEMI, y[1] + 10);
    g.stroke();
    DEUX.forEach((i) => tete(g, j.nom(i), CX + (i ? 1 : -1) * (DEMI + 46), y[i] + 18, 52, { t: j.scene.t, joie: broken > 1 ? -0.5 : 0.4 }));
    g.restore();
    for (let i = 0; i < LIVES; i++) {
      g.globalAlpha = i < LIVES - broken ? 1 : 0.22;
      g.fillStyle = i < LIVES - broken ? "#fff" : j.tons.vif;
      disc(g, 670 + i * 52, 92, 20, 20);
      g.fill();
      g.fillStyle = "rgba(0,0,0,.18)";
      disc(g, 670 + i * 52, 92, 11);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  j.tous((i) => ({ t: "penche", cote: i ? "droite" : "gauche" }));
  j.ecoute = (i, r) => r.r === "penche" && Number.isFinite(r.y) && (tilt[i] = clamp(r.y, -1, 1));
  j.compte(S);
  await j.jusqua(() => broken >= LIVES, S);
  done = true;
  j.ecoute = null;
  j.compte(null);
  const ok = broken < LIVES;
  regardezLeMur(j, ok ? "Service parfait" : "Du cristal…");
  await j.attendre(0.7);
  return { ok, note: ok ? 1 - broken / 4 : 0 };
}

// --- Faces of marble ---------------------------------------------------------------------------
async function rire(j: Jeu) {
  const got: { i: Qui; at: number }[] = [], MAX = 3, lui = est(j, "asterion"), { la } = j.scene, v = new Ventres(j, (i) => {
    if (got.length >= MAX) return;
    got.push({ i, at: j.temps });
    j.joie[i] = 1;
    j.sono.jouer("faux", { vol: 0.6 });
    j.signe(i, "non");
    j.marcel.humeur = "joie";
  });
  j.tableau((g, u) => {
    v.pas(u);
    if (lui) j.scene.dessineMino(g);
    enonce(g, j, v.ouvert ? "Interdit de rire" : "Téléphone sur le ventre", u, 150, 78);
    DEUX.forEach((i) => {
      const y = 350 + i * 215, caught = got.filter((x) => x.i === i), hot = caught.some((x) => j.temps - x.at < 1.4);
      carte(g, CX, y, 880, 185, u - i * 0.12, hot ? j.tons.vif : j.tons.carte, () => {
        tete(g, j.nom(i), -350, 0, 66, { t: j.scene.t, joie: hot ? 1 : -0.05 });
        g.strokeStyle = "rgba(255,255,255,.14)";
        g.lineWidth = 2;
        for (let k = 0; k < 12; k++) g.beginPath(), g.moveTo(-250 + k * 58, -66), g.lineTo(-250 + k * 58, 66), g.stroke();
        v.courbe(g, i, -250, 0, 650, 58, hot ? "#fff" : j.tons.frais);
      });
    });
    for (let k = 0; k < MAX; k++) {
      g.globalAlpha = k < got.length ? 1 : 0.25;
      embleme(g, "rire", CX - 80 + k * 80, 752, 30, k < got.length ? u : 0);
    }
    g.globalAlpha = 1;
  });
  if (lui) (j.scene.place = { x: 158, y: 812, k: 0.7 }), Object.assign(la, { x: -200, to: 410, y: 818, k: 0.66 }), (j.scene.minoFait = "pose");
  j.tous({ t: "calme", mot: "Posez-moi sur votre ventre, et ne riez pas." });
  j.ecoute = (i, r) => r.r === "bouge" && v.sent(i, r.e);
  j.compte(6);
  await j.attendre(6);
  j.compte(null);
  v.ouvert = true;
  for (let n = 0; n < 5 && got.length < MAX; n++) {
    const before = got.length;
    if (lui) {
      if (n && random() < 0.5) await j.dire(j.une("mino_raconte")), await j.attendre(0.3);
      await j.dire(`mino_blague.${j.tire("mino_blague", BLAGUES_MINO)}`);
      j.sono.jouer("roule", { vol: 0.5 });
      await j.attendre(2.6);
    } else await blague(j);
    if (got.length > before && got.length < MAX) await j.dire(j.une("ri"), "joie", "rit"), await j.attendre(1.4);
    else if (got.length < MAX && random() < 0.4) await j.dire(j.une("flop"), "doute"), await j.attendre(0.6);
  }
  v.ouvert = false;
  j.ecoute = null;
  if (lui) (la.to = 1900), (la.x = 1900), (j.scene.place = { x: 300, y: 812, k: 0.98 });
  const ok = got.length < MAX;
  regardezLeMur(j, ok ? "Du marbre." : "Vous avez ri.");
  return { ok, note: 1 - got.length / MAX };
}

// --- Words given to one hand -------------------------------------------------------------------
async function cartes(j: Jeu, words: string[], pile: string, S: number, but: number, view: (i: Qui, mot: string) => void, draw: (g: G, u: number, who: Qui, n: number) => void, hooks: { trait?: (r: { c: number; w: number; p: number[]; f: boolean }) => void; efface?: () => void; trouve?: (mot: string) => void } = {}) {
  let n = 0, who: Qui = pick(DEUX), word = "", said = "", when = -9, given = 0;
  const next = () => {
    given = j.temps;
    word = words[j.tire(pile, words)];
    view(who, word);
  };
  j.tableau((g, u) => {
    draw(g, u, who, n);
    const s = j.temps - when;
    if (s < 1.3) {
      g.globalAlpha = 1 - smooth((s - 0.9) * 2.5);
      write(g, said, CX, 420 - s * 30, { w: 880, size: 110 * back(s * 3), rows: 2, ...(pile === "dessin" ? { color: "#127a55", shade: "#fffaf0" } : { color: j.tons.frais, shade: "rgba(0,0,0,.6)" }) });
      g.globalAlpha = 1;
    }
  });
  for (let turn = 0; turn < 2; turn++) {
    j.compte(S);
    j.montre(autre(who), { t: "mur", mot: "Devinez à voix haute !" });
    next();
    j.ecoute = (i, r) => {
      if (i !== who) return;
      if (r.r === "trait") hooks.trait?.(r);
      else if (r.r === "efface") hooks.efface?.();
      else if (r.r === "carte") {
        // A finger that taps twice has not found two words.
        if (j.temps - given < 0.7) return;
        if (r.ok) {
          n++;
          [said, when] = [word[0].toUpperCase() + word.slice(1), j.temps];
          j.sono.jouer("bon", { rate: 1 + n * 0.04 });
          j.signe(autre(who), "oui");
          hooks.trouve?.(word);
        } else j.sono.jouer("glisse", { vol: 0.6 });
        hooks.efface?.();
        next();
      }
    };
    await j.jusqua(() => j.reste <= 0, S + 1);
    j.ecoute = null;
    j.sono.jouer("gong");
    hooks.efface?.();
    if (turn) break;
    j.compte(null);
    regardezLeMur(j, "On inverse");
    who = autre(who);
    await j.dire(j.une("encore"), "joie", "montre");
    await j.attendre(1.2);
  }
  j.compte(null);
  regardezLeMur(j, `${n} trouvé${n > 1 ? "s" : ""}`);
  return { ok: n >= but, note: clamp(n / (but * 1.6)) };
}
const mime = (j: Jeu) => {
  const style = est(j, "style"), l = style ? shuffle(STYLES) : [], BUT = style ? 5 : 6;
  let k = -1, neuf = -9;
  return cartes(j, MIMES, "mime", 45, BUT, (i, mot) => (k++, (neuf = j.temps), j.montre(i, { t: "carte", mot, reste: j.reste, ...(style ? { ruban: l[k % l.length] } : {}) })), (g, u, who, n) => {
    // A spotlight, and the one who has to stand in it.
    g.fillStyle = "rgba(255,246,216,.13)";
    g.beginPath();
    g.moveTo(CX - 60, -10);
    g.lineTo(CX + 60, -10);
    g.lineTo(CX + 330, 690);
    g.lineTo(CX - 330, 690);
    g.fill();
    g.fillStyle = "rgba(255,246,216,.3)";
    disc(g, CX, 690, 330, 46);
    g.fill();
    tete(g, j.nom(who), CX + sin(u * 3) * 26, 430 - Math.abs(sin(u * 6)) * 26, 150, { t: j.scene.t, joie: 0.9, rond: false });
    write(g, `${nomDe(j, who)[0].toUpperCase()}${nomDe(j, who).slice(1)} mime`, CX, style ? 132 : 170, { size: 76, color: j.tons.texte, shade: "rgba(0,0,0,.45)" });
    if (style && k >= 0) bande(g, l[k % l.length], CX, 232, j.temps - neuf, 58);
    compteur(g, j, n, BUT, 762);
  });
};
async function dessin(j: Jeu, garde: (s: Souvenir) => void) {
  let ink: Trait[] = [], open = { on: false }, frais: { t: Trait; de: number }[] = [];
  const efface = est(j, "efface");
  return cartes(j, DESSINS, "dessin", 50, 4, (i, mot) => j.montre(i, { t: "dessin", mot, part: "tout", reste: j.reste }), (g, u, who, n) => {
    const k = back(u * 2), w = 760 * k, h = 570 * k;
    feuille(g, CX - w / 2, 420 - h / 2, w, h);
    if (!efface) traits(g, ink, CX - w / 2, 420 - h / 2, w, h);
    else for (const q of (frais = frais.filter((x) => j.temps - x.de < 4.4))) (g.globalAlpha = smooth((4.4 - (j.temps - q.de)) / 1.3)), traits(g, [q.t], CX - w / 2, 420 - h / 2, w, h), (g.globalAlpha = 1);
    tete(g, j.nom(who), CX - 380, 150, 58, { t: j.scene.t, joie: 0.8 });
    compteur(g, j, n, 4, 762);
  }, {
    trait: (r) => {
      if (!open.on) j.sono.jouer("craie", { vol: 0.25, rate: 0.9 + random() * 0.3 });
      if (efface) {
        // Each bit goes in the order it came, and starts where the last one stopped.
        const avant = open.on ? ink[ink.length - 1] : null, bout = avant ? avant.p.slice(-2) : [], seul: Trait[] = [];
        recoitTrait(seul, { on: false }, { ...r, p: [...bout, ...(Array.isArray(r.p) ? r.p : [])] });
        if (seul[0] && seul[0].p.length > bout.length) frais.push({ t: { ...seul[0], ...(avant ? { c: avant.c, w: avant.w } : {}) }, de: j.temps });
      }
      recoitTrait(ink, open, r);
    },
    efface: () => ((ink = []), (frais = []), (open = { on: false })),
    trouve: (mot) => ink.length && garde({ tout: ink, mot: mot[0].toUpperCase() + mot.slice(1) }),
  });
}

// --- Which one of us ---------------------------------------------------------------------------
async function nous(j: Jeu) {
  const vite = est(j, "rafale"), N = vite ? 7 : 4, score: (boolean | null)[] = Array(N).fill(null), names = DEUX.map((i) => nomDe(j, i)).map((n) => n[0].toUpperCase() + n.slice(1));
  for (let n = 0; n < N; n++) {
    const q = j.tire("qui", NOUS, (x) => (n >= N / 2 && j.epice ? !!x.epice : !x.epice)), { dit } = NOUS[q];
    let got: [number, number] | null = null, shown = 0;
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      points(g, j, score);
      enonce(g, j, dit, u, 210, 74);
      if (!got) shown = u;
      DEUX.forEach((i) => {
        const x = CX + (i ? 215 : -215), votes = got ? got.filter((v) => v === i).length : 0, rise = got ? (votes - 1) * 46 * back((u - shown) * 1.8) : 0, k = back(u * 2.2 - 0.2 - i * 0.15);
        if (k <= 0) return;
        g.fillStyle = votes === 2 ? j.tons.or : j.tons.carte;
        box(g, x - 130, 610 - rise, 260, 260 + rise, 18);
        g.fill();
        tete(g, j.nom(i), x, 505 - rise, 104 * k, { t: j.scene.t, joie: votes === 2 ? -0.5 : 0.4 });
        if (votes === 2) {
          const c = back((u - shown) * 2.4 - 0.6);
          g.save();
          g.translate(x, 395 - rise - (1 - c) * 200);
          embleme(g, "nous", 0, 0, 62 * max(0, min(1.2, c)), 0);
          g.restore();
        }
        // Who said so.
        if (got) DEUX.filter((v) => got![v] === i).forEach((v, k2, l) => tete(g, j.nom(v), x + (k2 - (l.length - 1) / 2) * 92, 700 - rise, 38 * back((u - shown) * 3 - k2 * 0.3), { t: j.scene.t, joie: 0.6 }));
      });
    });
    const talk = j.dire(`qui.${q}`, "doute", "montre");
    if (vite) DEUX.forEach((i) => j.montre(i, { t: "mur", mot: dit })), await j.attendre(1.8);
    const wait = choisir(j, dit, names, vite ? 5 : 14, { tetes: DEUX.map(j.nom) });
    await talk;
    const r = await wait;
    got = r;
    const ok = r[0] >= 0 && r[0] === r[1];
    j.sono.jouer("revele");
    await j.attendre(0.6);
    score[n] = ok;
    if (vite) {
      // No time for remarks.
      j.sono.jouer(ok ? "bon" : "faux", { rate: 1 + n * 0.05 }), (j.joie = ok ? [1, 1] : [-0.7, -0.7]);
      await j.attendre(1.1);
      if (score.filter((x) => x === false).length > 2) break;
      continue;
    }
    await revele(j, ok);
    if (n < 3 || !ok) await j.dire(j.une(ok ? "pareil" : "different"));
    await j.attendre(0.9);
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= (vite ? 5 : 3), note: n / N };
}

// --- True, or tall -----------------------------------------------------------------------------
/** Three at a time: two that are true, and one that is not. */
async function flans(j: Jeu) {
  const score: (boolean | null)[] = [null, null, null], NOMS = ["La première", "La deuxième", "La troisième"];
  for (let n = 0; n < 3; n++) {
    const l = shuffle([j.tire("fait", FLAN, (x) => !x.vrai), j.tire("fait", FLAN, (x) => x.vrai), j.tire("fait", FLAN, (x) => x.vrai)]), faux = l.findIndex((q) => !FLAN[q].vrai), pose = [-9, -9, -9];
    let vote: [number, number] | null = null, montre = -9, lue = -1;
    j.joie = [0.3, 0.3];
    j.tableau((g) => {
      points(g, j, score, 62);
      l.forEach((q, i) => {
        if (pose[i] < 0) return;
        const y = 206 + i * 212, k = back((j.temps - pose[i]) * 2.4), v = montre > 0 ? clamp((j.temps - montre - i * 0.22) * 2.6) : 0, f = FLAN[q], face = v > 0.5, m = Math.abs(cos(v * PI));
        g.save(), g.translate(CX + (1 - k) * 700, y), g.rotate((i - 1) * 0.008), g.scale(1, max(0.03, m));
        g.fillStyle = "rgba(0,0,0,.35)", box(g, -430, -88, 880, 194, 24), g.fill();
        g.fillStyle = face ? (f.vrai ? j.tons.frais : j.tons.vif) : lue === i ? "#ffe9b0" : "#fff6e2", box(g, -440, -98, 880, 194, 24), g.fill();
        if (face) write(g, f.vrai ? "Vrai" : "Flan !", -288, 4, { size: f.vrai ? 84 : 74, w: 260, rows: 1, color: j.tons.nuit }), write(g, f.dit, 140, 0, { w: 540, size: 36, rows: 3, color: j.tons.nuit, family: TEXTE, weight: 700 });
        else {
          g.fillStyle = "#ff5d8f", disc(g, -374, 0, 42), g.fill(), write(g, String(i + 1), -374, 4, { size: 56, color: "#fff6e2" });
          write(g, f.dit, 44, 0, { w: 700, size: 44, rows: 3, color: "#2b1230" });
        }
        g.restore();
        if (vote && j.camps) electeurs(g, j, i, CX + 410, y - 62, 9, { r: 21, par: 4, joie: montre > 0 ? (i === faux ? 1 : -0.7) : 0.4 }); else if (vote) DEUX.filter((w) => vote![w] === i).forEach((w, a) => tete(g, j.nom(w), CX + 470 + a * 26, y - 28 + a * 60, 40, { t: j.scene.t, joie: montre > 0 ? (i === faux ? 1 : -0.7) : 0.4 }));
      });
    });
    regardezLeMur(j, "Deux vraies, un flan");
    for (let i = 0; i < 3; i++) (pose[i] = j.temps), (lue = i), j.sono.jouer("carte", { rate: 1 + i * 0.08 }), await j.dire(`fait.${l[i]}`, pick(["fier", "calme", "doute"] as const), "montre"), await j.attendre(0.25);
    lue = -1;
    let r = await choisir(j, "Où est le flan ?", NOMS, 25);
    vote = r;
    if (r[0] !== r[1] && r[0] >= 0 && r[1] >= 0) await j.dire("accord.0", "doute"), (r = await choisir(j, "Où est le flan ?", NOMS, 20)), (vote = r);
    j.sono.jouer("roule");
    await j.attendre(1.2);
    montre = j.temps;
    for (let i = 0; i < 3; i++) j.sono.jouer("revele", { apres: i * 0.22, vol: 0.6, rate: 1 + i * 0.1 });
    await j.attendre(1.1);
    const ok = r[0] === r[1] && r[0] === faux;
    score[n] = ok;
    await revele(j, ok);
    await j.dire(`suite.${l[faux]}`);
    await j.attendre(0.6);
    if (n === 1 && score[0] === score[1]) break;
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 2, note: n / 2 > 1 ? 1 : n / 2 };
}
async function flan(j: Jeu) {
  if (est(j, "trois")) return flans(j);
  const score: (boolean | null)[] = [null, null, null];
  for (let n = 0; n < 3; n++) {
    const q = j.tire("fait", FLAN), f = FLAN[q];
    let shown = 1e9, truth = false;
    j.joie = [0.3, 0.3];
    j.tableau((g, u) => {
      points(g, j, score);
      const flip = truth ? clamp((u - (shown = min(shown, u))) * 2.4) : 0, k = Math.abs(cos(flip * PI));
      g.save();
      g.translate(CX, 410);
      g.scale(max(0.02, k), 1);
      carte(g, 0, 0, 860, 430, u, flip > 0.5 ? (f.vrai ? j.tons.frais : j.tons.vif) : j.tons.carte, () => {
        if (flip > 0.5) {
          write(g, f.vrai ? "Vrai" : "Flan", 0, 10, { size: 210, color: j.tons.nuit });
        } else write(g, f.dit, 0, 0, { w: 760, size: 68, rows: 5, color: j.tons.texte });
      }, -0.015);
      g.restore();
      if (flip < 0.5) embleme(g, "flan", CX + 360, 620, 62, u);
      // Everybody voted: it shows.
      else if (j.camps) ["Vrai", "Flan"].forEach((s, i) => { const x = CX + (i ? 60 : -270); write(g, s, x, 684, { size: 34, color: j.tons.texte, shade: "rgba(0,0,0,.5)" }), electeurs(g, j, i, x, 734, u - shown - 0.3, { joie: i === (f.vrai ? 0 : 1) ? 1 : -0.6 }); });
    });
    await j.dire(`fait.${q}`, pick(["fier", "calme", "doute"] as const));
    let r = await choisir(j, f.dit, ["Vrai", "Flan"], 25, { oui: true });
    if (r[0] !== r[1] && r[0] >= 0 && r[1] >= 0) {
      await j.dire("accord.0", "doute");
      r = await choisir(j, f.dit, ["Vrai", "Flan"], 20, { oui: true });
    }
    const ok = r[0] === r[1] && r[0] === (f.vrai ? 0 : 1);
    j.juge(f.vrai ? 0 : 1), j.sono.jouer("roule");
    await j.attendre(1.3);
    truth = true;
    j.sono.jouer("revele");
    await j.attendre(0.5);
    score[n] = ok;
    await revele(j, ok);
    await j.dire(`suite.${q}`);
    await j.attendre(0.6);
  }
  const n = score.filter(Boolean).length;
  return { ok: n >= 2, note: n / 3 };
}

// --- Half a monster each -----------------------------------------------------------------------
async function monstre(j: Jeu, garde: (s: Souvenir) => void) {
  const ink: [Trait[], Trait[]] = [[], []], open = [{ on: false }, { on: false }], haut: Qui = pick(DEUX), S = 60, over = [false, false], busy = [0, 0];
  let phase = 0, since = 0;
  j.tableau((g, u) => {
    if (!phase) {
      enonce(g, j, "Chacun sa moitié", u, 140, 78);
      DEUX.forEach((i) => {
        const top = i === haut, y = top ? 330 : 595;
        carte(g, CX, y, 640, 240, u - (top ? 0 : 0.15), "#fffaf0", () => {
          // Only the noise of the pen is seen.
          g.strokeStyle = "rgba(43,18,48,.13)";
          g.lineWidth = 9;
          g.beginPath();
          for (let x = -230; x <= 100; x += 10) g.lineTo(x, 60 * sin(x * 0.03 + i * 2 + busy[i]) * cos(x * 0.011 + busy[i] * 0.4));
          g.stroke();
          tete(g, j.nom(i), 220, 0, 64, { t: j.scene.t, joie: over[i] ? 1 : 0.3 });
          write(g, top ? "le haut" : "le bas", -20, 0, { size: 62, color: "#2b1230" });
        }, top ? -0.02 : 0.02);
      });
      return;
    }
    // Unfolded.
    const v = j.temps - since, k = smooth(v * 1.1), w = 560, h = 350;
    feuille(g, CX - w / 2, 420 - h * k, w, h * 2 * k);
    g.save();
    g.translate(CX, 420);
    g.scale(1, max(0.01, k));
    traits(g, ink[haut], -w / 2, -h, w, h);
    traits(g, ink[autre(haut)], -w / 2, 0, w, h);
    g.restore();
    if (k < 1) (g.fillStyle = `rgba(0,0,0,${0.3 * (1 - k)})`), g.fillRect(CX - w / 2, 420 - 4, w, h * k);
  });
  j.tous((i) => ({ t: "dessin", mot: i === haut ? "Le haut du monstre" : "Le bas du monstre", part: i === haut ? "haut" : "bas", reste: S }));
  j.ecoute = (i, r) => {
    if (r.r === "trait") recoitTrait(ink[i], open[i], r), (busy[i] += 0.06), r.f && random() < 0.4 && j.sono.jouer("craie", { ...son(i), vol: 0.2 });
    else if (r.r === "efface") (ink[i] = []), (open[i] = { on: false });
    else if (r.r === "ok") (over[i] = j.fait[i] = true), j.montre(i, { t: "mur", mot: "Pas de triche…" });
  };
  j.compte(S);
  await j.jusqua(() => over[0] && over[1], S);
  j.compte(null);
  j.ecoute = null;
  j.fait = [false, false];
  regardezLeMur(j);
  j.sono.jouer("roule");
  await j.attendre(1.4);
  phase = 1;
  since = j.temps;
  j.sono.jouer("papier");
  await j.attendre(1.1);
  j.joie = [1, 1];
  j.sono.jouer("applaudit", { vol: 0.8 });
  j.scene.fete(CX, 300, 60);
  const n = j.tire("nom", MONSTRES);
  await j.dire(`nom.${n}`, "choc", "montre");
  if (ink[0].length + ink[1].length) garde({ haut: ink[haut], bas: ink[autre(haut)], mot: LEGENDES[n] });
  await j.attendre(3);
  return { ok: true, note: 1 };
}

// --- Breathe -----------------------------------------------------------------------------------
async function souffle(j: Jeu) {
  // The moon of the pond itself comes closer.
  const MX = 1120, MY = 300, IN = 4.4, OUT = 5.6, N = 5, bas = [false, false], well = [0, 0], glow = [0, 0];
  let total = 0, last = j.temps, start = 0;
  const phase = (t: number) => {
    const u = ((t % (IN + OUT)) + IN + OUT) % (IN + OUT);
    return u < IN ? { up: true, k: smooth(u / IN) } : { up: false, k: 1 - smooth((u - IN) / OUT) };
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = min(0.05, t - last), { up, k } = start ? phase(t - start) : { up: true, k: 0.12 };
    last = t;
    if (start) total += dt;
    DEUX.forEach((i) => {
      const ok = bas[i] === up;
      if (start && ok) well[i] += dt;
      glow[i] = lerp(glow[i], bas[i] ? 1 : 0, 1 - exp(-dt * 4));
    });
    const r = 174 + k * 100, both = start && bas[0] === bas[1] && bas[0] === up;
    for (let i = 0; i < 5; i++) {
      g.globalAlpha = (both ? 0.13 : 0.06) * smooth(u);
      g.fillStyle = both ? "#ffe9a8" : "#7be0a6";
      disc(g, MX, MY, r * (1.15 + i * 0.22) + 12 * sin(t * 0.9 + i));
      g.fill();
    }
    g.globalAlpha = smooth(u);
    g.fillStyle = "#fff2c9";
    disc(g, MX, MY, r);
    g.fill();
    g.fillStyle = "rgba(214,190,130,.45)";
    for (const [x, y, q] of [[-0.29, -0.29, 0.2], [0.23, 0.17, 0.27], [-0.17, 0.47, 0.13], [0.41, -0.41, 0.1], [-0.47, 0.17, 0.08]]) disc(g, MX + x * r, MY + y * r, q * r), g.fill();
    write(g, !start ? "Posez votre pouce" : up ? "Inspirez" : "Relâchez", MX, 690, { size: 66, color: j.tons.texte });
    DEUX.forEach((i) => {
      const x = MX + (i ? 368 : -368);
      g.globalAlpha = 0.2 + glow[i] * 0.4;
      g.fillStyle = "#ffe9a8";
      disc(g, x, 440, 70 + glow[i] * 24);
      g.fill();
      g.globalAlpha = 1;
      tete(g, j.nom(i), x, 440, 62, { t: t * 0.6, joie: 0.9 });
    });
  });
  j.tous({ t: "pouce" });
  j.ecoute = (i, r) => r.r === "pouce" && (bas[i] = !!r.bas);
  await j.jusqua(() => bas[0] && bas[1], 25);
  await j.attendre(0.4);
  start = j.temps;
  for (let n = 0; n < N; n++) {
    j.sono.jouer("inspire", { vol: 0.8 });
    await j.attendre(IN);
    j.sono.jouer("expire", { vol: 0.8 });
    await j.attendre(OUT);
  }
  j.ecoute = null;
  start = 0;
  const note = min(...well) / max(1, total);
  regardezLeMur(j, "Voilà.");
  return { ok: note > 0.55, note };
}

// --- A great question --------------------------------------------------------------------------
async function question(j: Jeu) {
  const q = j.tire("grande", QUESTIONS), { dit, camps } = QUESTIONS[q], camp: [number, number] = random() < 0.5 ? [0, 1] : [1, 0];
  let parle: Qui | -1 = -1, got: [number, number] | null = null, shown = 0, mue = -9;
  const veste = est(j, "veste"), S = veste ? 20 : 30;
  j.tableau((g, u) => {
    enonce(g, j, dit, u, 190, 66);
    if (!got) shown = u;
    DEUX.forEach((i) => {
      const x = CX + (i ? 230 : -230), on = parle === i, votes = got ? got.filter((v) => v === camp[i]).length : 0;
      carte(g, x, 530, 420, 360, u - 0.2 - i * 0.12, on || votes === 2 ? j.tons.or : j.tons.carte, () => {
        g.globalAlpha = parle >= 0 && !on ? 0.5 : 1;
        tete(g, j.nom(i), 0, -66 - (on ? Math.abs(sin(u * 7)) * 10 : 0), 84, { t: j.scene.t, joie: on ? 1 : 0.2 });
        write(g, camps[camp[i]], 0, 100, { w: 370, size: 50, rows: 2, color: on || votes === 2 ? j.tons.nuit : j.tons.texte });
        g.globalAlpha = 1;
      }, (i ? 0.02 : -0.02) + (on ? 0.015 * sin(u * 5) : 0));
      if (got && j.camps) electeurs(g, j, camp[i], x, 716, u - shown, { r: 30, joie: 0.8 }); else if (got) DEUX.filter((v) => got![v] === camp[i]).forEach((v, k, l) => tete(g, j.nom(v), x + (k - (l.length - 1) / 2) * 96, 726, 42 * back((u - shown) * 3), { t: j.scene.t, joie: 0.8 }));
    });
    echange(g, CX, 530, 88, j.temps - mue, j.tons.vif);
  });
  j.tous((i) => ({ t: "camp", camp: camps[camp[i]], parle: false, reste: 0 }));
  await j.dire(`grande.${q}`, "fier", "montre");
  let first: Qui = pick(DEUX);
  for (let n = 0; n < (veste ? 4 : 2); n++, first = autre(first)) {
    if (n === 2) {
      // Everything one has just said was wrong, then.
      parle = -1;
      j.sono.jouer("cloche"), (mue = j.temps), camp.reverse();
      j.tous((i) => ({ t: "camp", camp: camps[camp[i]], parle: false, reste: 0 }));
      await j.dire(j.une("veste"), "choc", "montre");
    }
    parle = first;
    if (n < 2) await j.dire(n ? "chute.1" : "chute.0", "calme");
    j.tous((i) => ({ t: "camp", camp: camps[camp[i]], parle: i === first, reste: S }));
    j.compte(S);
    let stop = false;
    j.ecoute = (_, r) => r.r === "ok" && (stop = true);
    await j.jusqua(() => stop, S);
    j.ecoute = null;
    j.compte(null);
    j.sono.jouer("gong");
    await j.attendre(0.6);
  }
  parle = -1;
  await j.dire("chute.2", "fier");
  const r = await choisir(j, "Alors, qui a raison ?", [...camps], 20), ok = r[0] >= 0 && r[0] === r[1];
  got = r;
  j.sono.jouer("revele");
  await j.attendre(0.7);
  await revele(j, ok);
  await j.dire(j.une(ok ? "pareil" : "different"));
  // Two camps: whoever has talked the most of them round.
  if (j.camps) { const v = [...j.camps.dits.values()], a = v.filter((x) => x === camp[0]).length, b = v.length - a; return { ok, note: 0.6, duel: (a === b ? -1 : a > b ? 0 : 1) as Qui | -1 }; }
  return { ok, note: ok ? 1 : 0.3 };
}

// --- A word for you ----------------------------------------------------------------------------
async function mot(j: Jeu, garde: (s: Souvenir) => void) {
  const q = j.tire("petit", MOTS, (x) => (j.epice ? random() < 0.6 === !!x.epice : !x.epice)), { dit } = MOTS[q], said = ["", ""], facon = est(j, "facon") ? FACONS[j.tire("facon", FACONS)] : "";
  let show: Qui | -1 = -1, since = 0;
  j.tableau((g, u) => {
    if (show < 0) {
      enonce(g, j, dit, u, facon ? 200 : 260, 78);
      if (facon) bande(g, facon, CX, 372, u - 0.8, 60);
      DEUX.forEach((i) => {
        const x = CX + (i ? 190 : -190);
        embleme(g, "mot", x, 545 + (j.fait[i] ? 0 : 6 * sin(u * 5 + i)), 100, u);
        tete(g, j.nom(i), x - 90, 480, 44, { t: j.scene.t, joie: j.fait[i] ? 1 : 0.2 });
      });
      return;
    }
    const v = j.temps - since, i = show as Qui, text = said[i], n = Math.floor(v * 16);
    write(g, dit, CX, 130, { w: 860, size: 40, rows: 2, color: j.tons.texte });
    carte(g, CX, 440, 880, 460, v, "#fff6e2", () => {
      // It writes itself, at the pace of a hand that hesitates.
      font(g, 84);
      let size = 84;
      while (size > 30 && (font(g, size), lines(g, text, 760).length * size * 1.15 > 360)) size *= 0.92;
      const l = lines(g, text, 760);
      let left = n;
      g.textAlign = "left";
      g.textBaseline = "middle";
      g.fillStyle = "#b3243f";
      l.forEach((s, k) => {
        const w = g.measureText(s).width;
        if (left > 0) g.fillText(s.slice(0, left), -w / 2, (k - (l.length - 1) / 2) * size * 1.15);
        left -= s.length + 1;
      });
    }, i ? 0.02 : -0.02);
    tete(g, j.nom(i), CX - 400, 640, 70, { t: j.scene.t, joie: 0.9 });
    if (facon) bande(g, facon, CX + 130, 706, v - 0.4, 44);
  });
  void j.dire(`petit.${q}`, "tendre");
  j.tous({ t: "ecrit", dit, ...(facon ? { ruban: facon } : {}) });
  j.ecoute = (i, r) => {
    if (r.r !== "ecrit") return;
    said[i] = String(r.mot).replace(/\s+/g, " ").trim().slice(0, 140);
    j.fait[i] = true;
    j.sono.jouer("pop", son(i));
    j.montre(i, { t: "mur", mot: "Regardez le mur" });
  };
  j.compte(75);
  await j.jusqua(() => j.fait[0] && j.fait[1], 75);
  j.compte(null);
  j.ecoute = null;
  j.fait = [false, false];
  regardezLeMur(j);
  for (const i of shuffle(DEUX)) {
    if (!said[i]) continue;
    show = i;
    since = j.temps;
    j.sono.jouer("papier", { vol: 0.7 });
    j.joie[autre(i)] = 1;
    j.marcel.humeur = "tendre";
    const s = said[i].length / 16;
    for (let k = 0; k < s * 7; k++) j.sono.jouer("craie", { vol: 0.12, rate: 1.1 + random() * 0.5, apres: k / 7 });
    garde({ mot: said[i] });
    await j.attendre(s + 4);
  }
  return { ok: true, note: said[0] && said[1] ? 1 : 0.4 };
}

export const MANCHES: Record<Ronde, Manche> = {
  telepathie: { titre: "Télépathie", regle: "La même réponse, sans vous parler.", joue: telepathie },
  shaker: { titre: "Le shaker piégé", regle: "L’un verse, l’autre lit. Ne montrez pas votre écran : parlez !", joue: shaker },
  plateau: { titre: "Le plateau", regle: "Chacun tient un bout. Penchez pour monter ou descendre.", joue: plateau },
  rire: { titre: "Interdit de rire", regle: "Allongez-vous, téléphone sur le ventre. Trois fous rires, et c’est perdu.", joue: rire },
  mime: { titre: "Le mime", regle: "Un mot, aucun bruit. Six à trouver, à vous deux.", joue: mime },
  nous: { titre: "Qui de nous deux ?", regle: "Répondez en secret. Soyez d’accord trois fois sur quatre.", joue: nous },
  flan: { titre: "Vrai ou flan ?", regle: "Discutez, puis donnez la même réponse.", joue: flan },
  monstre: { titre: "Le monstre", regle: "Chacun dessine sa moitié, sans regarder l’autre.", joue: monstre },
  dessin: { titre: "Dessin éclair", regle: "L’un dessine, l’autre devine. Quatre à trouver.", joue: dessin },
  souffle: { titre: "Le souffle", regle: "Appuyez quand la lune grandit, relâchez quand elle rétrécit.", joue: souffle },
  question: { titre: "La grande question", regle: "Trente secondes chacun pour convaincre. Puis votez pareil.", joue: question },
  mot: { titre: "Petit mot", regle: "Finissez la phrase, pour l’autre.", joue: mot },
  prout: { titre: "Le prout furtif", regle: "Ça monte ! Lâchez tout pendant les grands bruits, jamais dans le silence.", joue: prout },
  memory: { titre: "Memory de prouts", regle: "Cinq paires à retrouver, à l’oreille. Douze essais, chacun son tour.", joue: memory },
  labyrinthe: { titre: "Le trône d’Astérion", regle: "L’un a le plan, l’autre a les jambes. Deux étages, et une urgence.", joue: palais },
  soleil: { titre: "1, 2, 3, Minotaure", regle: "Il danse : secouez pour avancer. Il se retourne : statue !", joue: soleil },
  zapping: { titre: "Le zapping", regle: "Téléphone sur le ventre. Quatre clips, moins de trois fous rires.", joue: zapping },
  bruiteur: { titre: "Le bruiteur", regle: "L’un fait le bruit avec la bouche, l’autre devine. Quatre sur six.", joue: bruiteur },
  clown: { titre: "Fais-moi rire", regle: "L’un s’allonge, l’autre fait le clown. Un ventre qui bouge, et c’est gagné.", joue: clown },
  photo: { titre: "Photomaton", regle: "Faites la tête demandée. Le jury note, l’autre trinque.", joue: photo },
  envers: { titre: "Le micro cassé", regle: "Qu’a dit Marcel ? Concertez-vous. Deux sur trois.", joue: envers },
  louche: { titre: "À la louche", regle: "Un chiffre chacun. C’est votre moyenne qui compte.", joue: louche },
  detecteur: { titre: "Vrai ou pipeau", regle: "L’un raconte, l’autre renifle le mensonge. Trois sur quatre.", joue: detecteur },
  coussin: { titre: "Le coussin péteur", regle: "Un mot chacun, à tour de rôle. Quatorze avant qu’il explose.", joue: coussin },
  bombe: { titre: "La bombe", regle: "L’un a la bombe, l’autre a le journal. Parlez, sans rien montrer !", joue: bombe },
  buffet: { titre: "Touche pas au buffet", regle: "Posez vos pièges sur le chemin. Une seule caisse pour deux.", joue: buffet },
  regard: { titre: "Un œil sur Marcel", regle: "Toujours un de vous deux les yeux ouverts. Reposez-vous chacun votre tour !", joue: regard },
  gobe: { titre: "Gobe tout", regle: "Votre vraie bouche, votre vraie tête. Mangez tout, sauf le slip.", joue: gobe },
  signes: { titre: "Marcel a dit", regle: "Faites le signe de la main, seulement si Marcel l’a dit.", joue: signes },
  sourire: { titre: "Qui rit, boit", regle: "La caméra surveille vos bouches. Deux sourires, et c’est le vestiaire.", joue: sourire },
  louvre: { titre: "Le casse du Louvre", regle: "Vous êtes le moteur. « Vrrr » ensemble, pareil, et sans réveiller le gardien.", joue: louvre },
  chante: { titre: "La grosse voix", regle: "Suivez la ligne, avec la voix. Deux retournements sur trois.", joue: chante },
  cartes: { titre: "Où est la crevette ?", regle: "Regardez bien, retenez tout. Puis trouvez-en une chacun.", joue: crevettes },
  nenuphars: { titre: "Tous au nénuphar", regle: "Marcel crie, vous sautez. Les autres feuilles coulent !", joue: nenuphars },
  lifting: { titre: "Le lifting", regle: "Tirez sur sa figure : l’un en haut, l’autre en bas. Comme le modèle.", joue: lifting },
  guimauve: { titre: "La guimauve", regle: "Tournez-la au-dessus du feu. Dorée partout, cramée nulle part.", joue: guimauve },
  colonel: { titre: "Garde à vous !", regle: "Le colonel ordonne, vous obéissez. Vite.", joue: colonel },
  statues: { titre: "Le mur infernal", regle: "L’un filme, l’autre passe dans le trou. Cinq murs sur huit.", joue: statues },
  verlan: { titre: "À l’envers", regle: "Imitez le charabia. Marcel le retourne. Trouvez la phrase.", joue: verlan },
  ardoise: { titre: "Chacun son bouton", regle: "L’un fait les côtés, l’autre la hauteur. Un seul dessin.", joue: ardoise },
  philo: { titre: "Philosophe ou perché ?", regle: "Un grand penseur, ou un type sur un canapé ? D’accord, tous les deux.", joue: philo },
  roule: { titre: "Quatre pouces", regle: "Roulez vers le haut, chacun son bout. Arrêtez-vous dans le vert.", joue: roule },
  fringale: { titre: "La fringale", regle: "L’un le sucré, l’autre le salé. Pas les chaussettes.", joue: fringale },
  // One against the other.
  intrus: { titre: "L’intrus", regle: "Un seul n’a rien à faire là. Premier doigt dessus.", joue: intrus },
  vannes: { titre: "Vannes ouvertes", regle: "Trois réponses, une seule est drôle. Voter pour Marcel, ça se paye.", joue: vannes },
  episode: { titre: "Saint-Glinglin", regle: "Des mots au hasard, et ça passe à la télé.", joue: episode },
  doublage: { titre: "Le doublage", regle: "Dites la phrase. L’image, c’est après.", joue: doublage },
  proces: { titre: "Objection !", regle: "Trois mots à cacher dans un gros mensonge.", joue: proces },
  rot: { titre: "Le rot du siècle", regle: "Un micro, un village, plus de village.", joue: rot },
  limbo: { titre: "Limbo", regle: "L’un filme, l’autre passe dessous. Sans toucher par terre.", joue: limbo },
  jacques: { titre: "Debout, Marcel a dit", regle: "Obéissez. Sauf s’il n’a pas dit « Marcel a dit ».", joue: jacques },
  smack: { titre: "Décibisous", regle: "Le plus fort, le plus long, le plus vite. Le téléphone écoute.", joue: smack },
  piou: { titre: "Le poussin perdu", regle: "L’un cache son téléphone, l’autre le retrouve à l’oreille.", joue: perdu },
  film: { titre: "Bientôt au cinéma", regle: "Une bande-annonce avec vos têtes. Regardez tout : après, on vous interroge.", dit: "affiche_intro", joue: film },
  broyeur: { titre: "La broyeuse", regle: "Elle a avalé vos têtes. Chacun recolle celle de l’autre, bande par bande.", dit: "broy_intro", joue: broyeur },
  foot: { titre: "Têtes de foot", regle: "Vos têtes, un ballon, des règles qui changent. Un but encaissé se paie.", dit: "comm_foot", joue: foot },
  caddie: { titre: "Mamie est pressée", regle: "Deux caddies, deux mamies. Un seul bouton, et il change tout le temps.", joue: caddie },
  gps: { titre: "Le GPS vexé", regle: "L’un a le volant, l’autre les pédales. Et le GPS fait la tête.", joue: gps },
  pompiers: { titre: "La grande bâche", regle: "Chacun tient un bout. Tout le monde saute. Pas le piano.", joue: pompiers },
  cestqui: { titre: "Face à face", regle: "Une tête cachée chacun. Trouvez l’autre en premier.", joue: visages },
  bataille: { titre: "Baston sur la table", regle: "Une carte, un combattant. Cassez les tours d’en face.", joue: bataille },
  alliance: { titre: "Deux contre Marcel", regle: "Vos deux mains, contre toute sa famille.", joue: alliance },
  flotte: { titre: "Tous au fond", regle: "Cachez vos bateaux. Coulez ceux d’en face.", joue: flotte },
  armada: { titre: "La marine de Marcel", regle: "Une flotte pour deux. Méfiez-vous de lui, il ment.", joue: armada },
  service: { titre: "Le coup de feu", regle: "Préparez, cuisez, servez. Et méfiez-vous des cadeaux.", joue: service },
  traite: { titre: "La traite", regle: "Tirez à gauche, à droite. Quand elle vous regarde, vous n’avez rien fait.", joue: traite },
  sourcils: { titre: "Les sourcils", regle: "Levez les sourcils pour voler. Oui, les vôtres.", joue: sourcils },
  hante: { titre: "Derrière toi", regle: "Ils arrivent derrière vous. Lisez vite ce qu’il faut faire : ils sont quatre.", joue: hante },
  esprit: { titre: "Esprit, es-tu là ?", regle: "Chacun tire vers son mot. Quelqu’un d’autre écrit aussi.", joue: esprit },
  torches: { titre: "La panne", regle: "Visez le mur, le pouce éclaire. Trouvez les fusibles. Ne le perdez pas de vue.", joue: torches },
  clin: { titre: "Ne clignez pas", regle: "À chaque clignement, il avance.", joue: clin },
  dort: { titre: "La traversée", regle: "Il ne voit rien, il entend tout. Traversez sa maison sans un bruit.", joue: dort },
  guet: { titre: "Les veilleurs", regle: "Six caméras. Un détail change ? Signalez-le.", joue: guet },
  allo: { titre: "Allô ?", regle: "L’un écoute où il est. L’autre verrouille la bonne porte.", joue: allo },
  flash: { titre: "Le noir", regle: "Un éclair pour le voir, une flamme pour la sortie. Choisissez où passer.", joue: flash },
  judas: { titre: "On frappe", regle: "Trois visiteurs. L’un a la lampe, l’autre sait quoi regarder.", joue: judasManche },
  couloir: { titre: "Le couloir", regle: "Pareil ? On avance. Un détail a changé ? Demi-tour.", joue: couloir },
  hurle: { titre: "Le hurlement muet", regle: "Hurlez avec le visage, sans un bruit. S’il hurle, fermez les yeux.", joue: hurle },
  escargots: { titre: "Course d’escargots", regle: "Le dernier arrivé gagne. Qui s’arrête a perdu.", joue: escargots },
  goutte: { titre: "La goutte de trop", regle: "Versez au moins une goutte, chacun son tour. Qui fait déborder perd.", joue: goutte },
  garcon: { titre: "Garçon !", regle: "Le téléphone est un plateau. Obéissez à tout, sans renverser.", joue: garcon },
  pong: { titre: "Flamant-pong", regle: "Tirez en arrière, lâchez. Trois gobelets. Méfiez-vous du vent.", joue: pong },
  enchere: { titre: "Surenchère", regle: "« J’en cite plus ! » Jusqu’à ce qu’on vous demande des preuves.", joue: enchere },
  front: { titre: "Sur le front", regle: "Téléphone sur le front, l’autre fait deviner. Tête en bas : trouvé. Tête en arrière : on passe.", joue: front },
  levres: { titre: "Sans le son", regle: "Articulez sans un bruit. L’autre lit sur vos lèvres.", joue: levres },
  secondes: { titre: "Sept secondes", regle: "Comptez dans votre tête, appuyez au bon moment. N’écoutez pas Marcel.", joue: secondes },
  western: { titre: "Prout Corral", regle: "Pouce sur l’étui. Lâchez au vrai signal.", joue: western },
  sumo: { titre: "Sumo sur pizza", regle: "Glissez le doigt pour foncer. Poussez l’autre à l’eau.", joue: sumo },
  colle: { titre: "Le doigt collé", regle: "Suivez le rond sans lâcher. L’autre main a tous les droits.", joue: colle },
  saucisson: { titre: "Le dernier saucisson", regle: "L’un vole, l’autre tape. Méfiez-vous des feintes.", joue: saucissonnade },
  boites: { titre: "La crevette ou le slip", regle: "L’un sait, et peut mentir. L’autre choisit une boîte.", joue: boites },
  connais: { titre: "Tu me connais ?", regle: "Répondez sur vous. Devinez pour l’autre.", joue: connais },
  patate: { titre: "La patate chaude", regle: "Un mot du thème, et on la lance. Elle explose quand elle veut.", joue: patate },
  barbichette: { titre: "La barbichette", regle: "L’un fait l’idiot, l’autre résiste. La caméra regarde.", joue: barbichette },
};
/** Those where there is one winner. */
export const DUELS: Duel[] = ["bataille", "flotte", "cestqui", "western", "sumo", "colle", "saucisson", "boites", "connais", "patate", "barbichette", "goutte", "garcon", "pong", "enchere", "photo", "limbo", "jacques", "smack", "piou", "escargots", "intrus", "vannes", "doublage", "proces", "rot", "caddie", "traite", "sourcils", "hante", "esprit", "foot"];
export const estDuel = (r: Ronde): r is Duel => (DUELS as Ronde[]).includes(r);
/** What is played in each mood. The first ones break the ice. */
export const SOIREES: Record<"verre" | "nuage" | "eau", { debut: Ronde[]; suite: Ronde[] }> = {
  verre: { debut: ["telepathie", "nous", "flan", "louche"], suite: ["broyeur", "film", "judas", "episode", "telepathie", "shaker", "plateau", "rire", "nous", "mime", "flan", "dessin", "monstre", "mot", "prout", "memory", "labyrinthe", "soleil", "zapping", "bruiteur", "clown", "envers", "louche", "detecteur", "coussin", "question", "bombe", "buffet", "regard", "gobe", "signes", "sourire", "louvre", "chante", "cartes", "nenuphars", "lifting", "guimauve", "front", "levres", "secondes", "statues", "verlan", "ardoise", "philo", "fringale", "gps", "pompiers", "service", "alliance", "armada", "torches", "clin", "dort", "couloir", "hurle", "guet", "allo", "flash"] },
  nuage: { debut: ["telepathie", "flan", "monstre", "envers"], suite: ["broyeur", "film", "judas", "episode", "telepathie", "rire", "nous", "monstre", "souffle", "question", "mot", "flan", "dessin", "memory", "zapping", "prout", "bruiteur", "envers", "louche", "labyrinthe", "detecteur", "clown", "bombe", "buffet", "regard", "gobe", "signes", "sourire", "louvre", "chante", "colonel", "cartes", "nenuphars", "lifting", "guimauve", "front", "levres", "secondes", "statues", "verlan", "ardoise", "philo", "roule", "fringale", "gps", "pompiers", "service", "alliance", "armada", "torches", "clin", "dort", "couloir", "hurle", "guet", "allo", "flash"] },
  eau: { debut: ["telepathie", "nous", "flan", "louche"], suite: ["broyeur", "film", "judas", "episode", "telepathie", "shaker", "plateau", "rire", "nous", "mime", "flan", "dessin", "monstre", "question", "mot", "prout", "memory", "labyrinthe", "soleil", "zapping", "bruiteur", "clown", "envers", "louche", "detecteur", "coussin", "bombe", "buffet", "regard", "gobe", "signes", "sourire", "louvre", "chante", "cartes", "nenuphars", "lifting", "guimauve", "front", "levres", "secondes", "statues", "verlan", "ardoise", "philo", "fringale", "gps", "pompiers", "service", "alliance", "armada", "torches", "clin", "dort", "couloir", "hurle", "guet", "allo", "flash"] },
};
