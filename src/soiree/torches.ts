// The fuses have blown. Two telephones are two torches; and somebody very tall stands in the cellar.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { LUI, nain, POSES, surgit } from "./nain";
import { charge, grain, piece, serif } from "./ombre";
import { maj, nomDe, son, type Manche } from "./outils";
import { clamp, disc, exp, hypot, lerp, max, PI, pick, random, shuffle, sin, type G } from "./pinceau";
import { pave, rond, toileDe } from "./traits";

/** Where a fuse may be hidden: behind a jar, under the skull, in the bath. */
export const CACHES: [number, number, string][] = [[239, 292, "derrière le bocal"], [102, 313, "derrière les conserves"], [312, 493, "sous le crâne"], [198, 467, "dans la boîte"], [673, 599, "dans la chaudière"], [772, 766, "sous la chaudière"], [933, 145, "sur le tuyau"], [1118, 561, "dans l’armoire"], [1380, 612, "dans la baignoire"], [484, 684, "sur la chaise"], [116, 714, "sur la valise"], [1406, 737, "dans la télévision"], [1224, 409, "sur le portrait"], [1548, 573, "sous le drap"]];
/** Where he is, each time a little nearer: x, the floor under his feet, how tall that makes him. */
const OU = [[846, 786, 560], [440, 822, 630], [1030, 850, 700], [640, 890, 800], [1190, 950, 930], [470, 1040, 1110], [880, 1190, 1400], [800, 1400, 1800]] as const;
/** A little glass tube with two brass ends, that catches the light. */
function fusible(g: G, x: number, y: number, k: number, lueur: number, t: number) {
  g.save(), g.translate(x, y), g.rotate(0.5), g.scale(k, k);
  if (lueur > 0) { const h = g.createRadialGradient(0, 0, 4, 0, 0, 60); h.addColorStop(0, `rgba(255,226,150,${0.6 * lueur})`), h.addColorStop(1, "rgba(255,200,90,0)"), (g.fillStyle = h), g.fillRect(-60, -60, 120, 120); }
  const v = g.createLinearGradient(-10, 0, 10, 0); v.addColorStop(0, "rgba(210,226,230,.35)"), v.addColorStop(0.3, "rgba(255,255,255,.95)"), v.addColorStop(0.55, "rgba(190,208,214,.5)"), v.addColorStop(1, "rgba(120,140,150,.6)"), (g.fillStyle = v), g.fillRect(-9, -20, 18, 40);
  (g.strokeStyle = "#4a3a20"), (g.lineWidth = 1.6), g.beginPath(), g.moveTo(0, -20), g.lineTo(2 * sin(t), 0), g.lineTo(0, 20), g.stroke();
  const m = g.createLinearGradient(-11, 0, 11, 0); m.addColorStop(0, "#5a421a"), m.addColorStop(0.32, "#f6dc96"), m.addColorStop(0.6, "#b8893a"), m.addColorStop(1, "#4a3412"), (g.fillStyle = m), g.fillRect(-11, -30, 22, 13), g.fillRect(-11, 17, 22, 13), g.restore();
}
interface Fusible { x: number; y: number; ou: string; vu: number; pris: number; qui: number }
export const torches: Manche["joue"] = async (j) => {
  await charge(["cave", ...LUI]);
  const S = 80, PAS = 7, pas = battement(j), noir = toileDe(400, 225, () => undefined), ng = noir.getContext("2d")!, lampe: { x: number; y: number; cx: number; cy: number; on: boolean; pile: number; vide: number }[] = DEUX.map((i) => ({ x: i ? 1050 : 550, y: 450, cx: i ? 1050 : 550, cy: 450, on: false, pile: 1, vide: -9 }));
  // Never twice in the same corner.
  const F: Fusible[] = [];
  for (const [x, y, ou] of shuffle(CACHES)) if (F.length < 5 && F.every((f) => hypot(f.x - x, f.y - y) > 210)) F.push({ x, y, ou, vu: 0, pris: 0, qui: 0 });
  // At first he is facing the wall.
  const N = { pas: 0, x: OU[0][0] as number, noir: 0, vu: 0, pose: "dos" as (typeof POSES)[number], change: -9 };
  let va = false, fini: 0 | 1 | 2 = 0, de = 0, dit = -9, dernier = "", premier = true;
  const parle = (id: string, force = false) => {
    if (!force && (j.sono.parole || j.temps - dit < 5)) return;
    dit = j.temps, void j.dire(id).catch(() => 0);
  }, eclaire = (x: number, y: number, r = 150) => lampe.some((l) => l.on && l.pile > 0.02 && hypot(l.x - x, l.y - y) < r);
  const trouves = () => F.filter((f) => f.pris).length;
  const envoie = (i: Qui) => {
    const p = Math.ceil(lampe[i].pile * 5) / 5, s = `${i}${p}`;
    if (!dernier.includes(s)) (dernier = dernier.replace(new RegExp(`${i}[0-9.]+ ?`), "") + s + " "), j.change(i, { pile: p });
  };
  j.tableau((g, u) => {
    const t = j.temps, dt = pas();
    lampe.forEach((l, i) => {
      l.x = lerp(l.x, l.cx, 1 - exp(-dt * 13)), (l.y = lerp(l.y, l.cy, 1 - exp(-dt * 13)));
      if (!va || fini) return;
      // A battery that would like to rest from time to time.
      l.pile = clamp(l.pile + (l.on ? -dt / 17 : dt / 9));
      if (l.on && l.pile <= 0.02 && t - l.vide > 2) (l.vide = t), j.sono.jouer("eteint", { vol: 0.4, ...son(i as Qui) }), j.signe(i as Qui, "non");
      envoie(i as Qui);
    });
    const [, ny, nh] = OU[N.pas], tx = N.x, ty = Math.max(150, ny - nh * 0.92), vuNain = eclaire(tx, ty + nh * 0.12, 130 + nh * 0.16);
    if (va && !fini) {
      for (const f of F) {
        if (f.pris) continue;
        const i = lampe.findIndex((l) => l.on && l.pile > 0.02 && hypot(l.x - f.x, l.y - f.y) < 92);
        f.vu = i >= 0 ? f.vu + dt : max(0, f.vu - dt * 2);
        if (f.vu > 0.62) {
          f.pris = t, (f.qui = i), j.sono.jouer("fusible", { vol: 0.8 }), j.signe(i as Qui, "oui"), (j.joie = [1, 1]);
          if (trouves() >= 5) (fini = 1), (de = t);
          else if (random() < 0.6) parle(j.une("torches_trouve"));
        }
      }
      // In the light he does not move. In the dark he is closer.
      if (vuNain) (N.vu += dt), (N.noir = max(0, N.noir - dt * 1.6));
      else N.noir += dt;
      if (N.vu > 0.1 && N.vu - dt <= 0.1) { if (premier) (premier = false), j.sono.jouer("coeur_peur", { vol: 0.7 }), parle(j.une("torches_nain"), true); else j.sono.jouer("respire", { vol: 0.4, pan: (N.x - 800) / 1000 }); }
      if (!vuNain && N.noir > 5.4 - 0.34 * N.pas) {
        N.pas++, (N.noir = 0), (N.vu = 0), (N.x = OU[N.pas][0] + (random() - 0.5) * 160), (N.pose = N.pas > 4 ? pick(["main", "bras", "tete"] as const) : pick(POSES.filter((p) => p !== N.pose && p !== "noir" && p !== "dos"))), (N.change = t);
        j.sono.jouer(N.pas % 2 ? "pas_a" : "pas_b", { vol: 0.9, pan: (N.x - 800) / 1000 }), random() < 0.5 && j.sono.jouer("os", { vol: 0.5, apres: 0.35, pan: (N.x - 800) / 1000 });
        if (N.pas >= PAS) (fini = 2), (de = t);
        else if (N.pas > 1) parle(j.une("nain_approche"));
      }
    }
    // Everything, as it would be with the light on; and then the dark on top, with holes in it.
    piece(g, "cave");
    for (const f of F) {
      const e = f.pris ? (t - f.pris) * 1.6 : 0;
      if (e < 1) fusible(g, lerp(f.x, 800, e * e), lerp(f.y, 60, e * e), 1 + clamp(f.vu) * 0.5, 0.35 + 0.15 * sin(t * 5) + clamp(f.vu), t);
    }
    if (fini !== 1) nain(g, N.x, ny, nh, vuNain ? 0 : t, { pose: N.pose });
    const clair = fini === 1 ? clamp((t - de) * 2.4) * (sin(t * 60) > -0.4 || t - de > 0.7 ? 1 : 0.2) : 0;
    // Only blurs in there: a quarter of the size shows nothing, and a projector breathes.
    ng.save(), ng.setTransform(noir.width / 1600, 0, 0, noir.height / 900, 0, 0), (ng.globalCompositeOperation = "copy"), (ng.fillStyle = `rgba(3,3,5,${0.985 * (1 - clair)})`), ng.fillRect(0, 0, 1600, 900), (ng.globalCompositeOperation = "destination-out");
    for (const l of lampe) {
      const a = l.on && l.pile > 0.02 ? (l.pile < 0.25 ? 0.55 + 0.45 * (sin(t * 40) > 0 ? 1 : 0.2) : 1) : 0;
      if (!a) continue;
      const r = 235 + 3 * sin(t * 13), c = ng.createRadialGradient(l.x, l.y, r * 0.1, l.x, l.y, r);
      c.addColorStop(0, `rgba(0,0,0,${a})`), c.addColorStop(0.5, `rgba(0,0,0,${0.9 * a})`), c.addColorStop(0.78, `rgba(0,0,0,${0.42 * a})`), c.addColorStop(1, "rgba(0,0,0,0)"), (ng.fillStyle = c), disc(ng, l.x, l.y, r), ng.fill();
    }
    ng.restore(), g.drawImage(noir, 0, 0, 1600, 900);
    lampe.forEach((l, i) => {
      if (fini === 1) return;
      if (l.on && l.pile > 0.02) { const c = g.createRadialGradient(l.x, l.y, 20, l.x, l.y, 235); c.addColorStop(0, "rgba(255,236,190,.16)"), c.addColorStop(0.75, i ? "rgba(92,201,255,.07)" : "rgba(255,130,160,.07)"), c.addColorStop(1, "rgba(0,0,0,0)"), (g.fillStyle = c), disc(g, l.x, l.y, 235), g.fill(); }
      else (g.strokeStyle = CAMP[i]), (g.globalAlpha = 0.4), (g.lineWidth = 3), disc(g, l.x, l.y, 14), g.stroke(), (g.globalAlpha = 1);
    });
    // Two points in the dark, at the wrong height.
    if (va && !fini && !vuNain && N.pas > 0 && N.pose !== "dos") { const a = clamp((t - N.change - 0.6) * 0.8) * (sin(t * 0.7 + N.pas) > -0.9 ? 1 : 0); for (const s of [-1, 1]) rond(g, `rgba(206,214,200,${0.55 * a})`, N.x + s * nh * 0.019, max(120, ny - nh * 0.925), 2 + nh * 0.0022); }
    grain(g, 0.05);
    for (let i = 0; i < 5; i++) { const on = i < trouves(); pave(g, on ? "#e9cf8a" : "rgba(233,226,210,.16)", 716 + i * 38, 36, 16, 40, 3); }
    for (const i of DEUX) { const x = i ? 1500 : 100, l = lampe[i]; serif(g, maj(nomDe(j, i)), x, 822, 34, CAMP[i], 0.9, 190); for (let k = 0; k < 5; k++) pave(g, l.pile * 5 > k + 0.05 ? (l.pile < 0.3 ? "#c4473f" : "#d8d2c2") : "rgba(233,226,210,.14)", x - 56 + k * 23, 854, 19, 7, 2); }
    if (t - N.change < 1.6 && N.pas < PAS && va) serif(g, "Il a bougé.", 800, 838, 44, "#c9b8a6", sin(clamp((t - N.change) / 1.6) * PI));
    if (fini === 2) surgit(g, 0, t - de, t);
    if (!va) serif(g, "Visez le mur. Gardez le pouce appuyé.", 800, 450, 58, "#e9e2d2", clamp(u * 1.2));
  });
  j.seuls = j.sobre = true;
  j.temoin = () => ({ jeu: "torches", va, fini, fusibles: F.map((f) => ({ x: f.x, y: f.y, pris: !!f.pris })), nain: { x: N.x, y: max(150, OU[N.pas][1] - OU[N.pas][2] * 0.92) + OU[N.pas][2] * 0.12, pas: N.pas, noir: N.noir }, lampes: lampe.map((l) => ({ x: l.x, y: l.y, on: l.on, pile: l.pile })) });
  j.sono.jouer("eteint"), j.tous({ t: "torche", dit: "Visez le mur", pile: 1 });
  j.ecoute = (i, r) => {
    if (r.r !== "torche") return;
    const l = lampe[i], on = r.b === true;
    l.cx = 800 + 780 * clamp(Number(r.x) || 0, -1, 1), (l.cy = 450 + 430 * clamp(Number(r.y) || 0, -1, 1));
    if (on !== l.on) (l.on = on), j.sono.jouer("lampe", { vol: 0.5, ...son(i) });
  };
  // It starts when the two torches have been lit once.
  const essai = [false, false];
  await j.jusqua(() => (lampe.forEach((l, i) => (essai[i] ||= l.on)), essai[0] && essai[1]), 14);
  await j.attendre(0.6), (va = true), j.compte(S);
  const goutte = setInterval(() => va && !fini && j.sono.jouer(pick(["goutte", "chuchote", "hululement", "raclement"] as const), { vol: 0.2, pan: random() * 1.6 - 0.8 }), 8300);
  try {
    await j.jusqua(() => !!fini, S);
  } finally {
    clearInterval(goutte);
  }
  const n = trouves();
  j.compte(null), (j.ecoute = null);
  if (!fini) (fini = 2), (de = j.temps);
  if (fini === 2) {
    j.sono.tais(), j.sono.jouer("surgit"), (j.scene.secousse = 1), DEUX.forEach((i) => j.signe(i, "toc")), (j.joie = [-1, -1]), j.tous({ t: "mur", mot: "…" });
    await j.attendre(2.2), await j.dire(j.une("nain_la"), undefined, undefined, undefined), await j.dire(j.une("torches_non"), "doute");
    return { ok: false, note: clamp(n / 5) * 0.6 };
  }
  j.sono.jouer("courant"), (j.joie = [1, 1]), j.tous({ t: "mur", mot: "Lumière" }), await j.attendre(1.2);
  await j.dire(j.une("torches_oui"), "choc");
  return { ok: true, note: clamp(1 - N.pas / PAS / 1.5) };
};
