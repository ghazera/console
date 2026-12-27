// The fuses have blown. Two telephones are two torches; and there is a garden gnome.
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP, claque } from "./joute";
import { nain, POSES, surgit } from "./nain";
import { son, type Manche } from "./outils";
import { back, clamp, disc, exp, hypot, lerp, max, PI, pick, random, shuffle, sin, write, type G } from "./pinceau";
import { tete } from "./tetes";
import { forme, INK, pave, rond, toileDe, trait } from "./traits";

/** Where a fuse may be hidden: on a shelf, in a boot, behind the jam. */
export const CACHES: [number, number, string][] = [[176, 214, "dans les confitures"], [398, 236, "derrière le bocal"], [262, 420, "sous le dentier"], [508, 640, "dans la botte"], [742, 188, "au-dessus de la chaudière"], [700, 700, "sous la chaudière"], [968, 300, "dans la cage"], [1010, 706, "dans la valise"], [1210, 236, "derrière grand-mère"], [1330, 612, "dans la baignoire"], [1462, 330, "dans le chapeau"], [120, 700, "sous le vélo"]];
/** What stands down there. Painted once, for a wall that has little memory. */
function cave(g: G) {
  g.lineCap = g.lineJoin = "round";
  g.fillStyle = "#6a5a4e", g.fillRect(0, 0, 1600, 900);
  for (let r = 0; r < 10; r++) for (let i = -1; i < 11; i++) pave(g, ["#75645a", "#6d5c50", "#7d6b5e", "#655548"][(r * 7 + i * 3 + 40) % 4], i * 160 + (r % 2) * 80 + 3, r * 72 + 3, 154, 66, 6);
  g.fillStyle = "#4a3d36", g.fillRect(0, 716, 1600, 184);
  for (let i = 0; i < 26; i++) pave(g, i % 2 ? "#54463e" : "#4e4039", (i % 13) * 128 - 20, 724 + ((i / 13) | 0) * 88, 120, 80, 5);
  // Shelves: jam from 1987, a jar with something, the teeth of somebody.
  for (const y of [260, 460]) pave(g, "#7a5230", 80, y, 440, 20, 3), pave(g, "#5f3f25", 100, y + 20, 14, 70, 2), pave(g, "#5f3f25", 486, y + 20, 14, 70, 2);
  for (let i = 0; i < 5; i++) pave(g, ["#c9364a", "#e08a2a", "#8a3a7a", "#5a8a3a", "#c9364a"][i], 100 + i * 48, 196, 40, 62, 8), pave(g, "#efe3c8", 104 + i * 48, 214, 32, 24, 3), pave(g, "#c9a24a", 98 + i * 48, 188, 44, 13, 4);
  pave(g, "rgba(170,230,190,.75)", 352, 158, 96, 100, 18), rond(g, "#e8c0b0", 398, 212, 28, 24), rond(g, "#fff", 390, 206, 9), rond(g, INK, 392, 207, 4), pave(g, "#c9a24a", 346, 146, 108, 18, 6);
  g.save(), g.translate(262, 430), (g.strokeStyle = "#f28aa0"), (g.lineWidth = 15), g.beginPath(), g.arc(0, 0, 34, PI, 0), g.stroke();
  for (let i = 0; i < 6; i++) pave(g, "#fffdf6", -34 + i * 11.6, -20 - 12 * sin(((i + 0.5) / 6) * PI), 10, 17, 3);
  g.restore(), pave(g, "#3a6a9a", 330, 396, 70, 62, 4), pave(g, "#c95a3a", 404, 406, 60, 52, 4), pave(g, "#e0c890", 110, 404, 92, 54, 5), write(g, "Fragile", 156, 432, { size: 20, w: 80, color: "#8a3a2a" });
  // The boiler has a face; nobody painted it.
  pave(g, "#8a4a35", 610, 250, 200, 440, 34), pave(g, "#a35a40", 626, 266, 54, 408, 20), pave(g, "#5a2f22", 640, 520, 140, 110, 14);
  for (let i = 0; i < 5; i++) pave(g, "#2b1610", 656 + i * 24, 534, 12, 82, 5);
  rond(g, "#efe3c8", 668, 360, 30), rond(g, "#efe3c8", 752, 360, 30), trait(g, INK, 5, 668, 360, 682, 344), trait(g, INK, 5, 752, 360, 738, 344), trait(g, "#5a5058", 34, 710, 250, 710, 60, 900, 60, 900, -20), trait(g, "#6f646c", 12, 702, 250, 702, 66);
  pave(g, "#6a3525", 600, 678, 220, 26, 6);
  // A cage, a suitcase, a boot, a bicycle.
  g.strokeStyle = "#c9b27a", (g.lineWidth = 6), g.beginPath(), g.arc(968, 260, 66, PI, 0), g.stroke();
  for (let i = -3; i < 4; i++) trait(g, "#c9b27a", 4, 968 + i * 22, 260 - Math.sqrt(max(0, 66 * 66 - (i * 22) ** 2)), 968 + i * 22, 350);
  pave(g, "#a8925a", 896, 346, 144, 18, 5), trait(g, "#c9b27a", 5, 968, 194, 968, 90), trait(g, "#7a5230", 8, 934, 312, 1002, 312);
  pave(g, "#8a5a34", 920, 640, 190, 116, 12), pave(g, "#6f4526", 960, 640, 16, 116, 0), pave(g, "#6f4526", 1054, 640, 16, 116, 0), pave(g, "#d8c090", 1000, 672, 40, 30, 3), trait(g, "#6f4526", 9, 990, 640, 990, 620, 1040, 620, 1040, 640);
  pave(g, "#3f5f3a", 470, 580, 62, 130, 12), pave(g, "#3f5f3a", 470, 672, 104, 42, 16), pave(g, "#2f4a2c", 466, 706, 112, 13, 5), pave(g, "#54784e", 478, 588, 14, 100, 6);
  for (const x of [80, 250]) (g.strokeStyle = "#2b2b36"), (g.lineWidth = 10), disc(g, x, 706, 66), g.stroke(), (g.strokeStyle = "#8a8f9a"), (g.lineWidth = 2), disc(g, x, 706, 40), g.stroke();
  trait(g, "#c9364a", 11, 80, 706, 140, 600, 220, 600, 250, 706, 140, 600), trait(g, "#c9364a", 9, 220, 600, 212, 566, 240, 560), pave(g, INK, 116, 584, 52, 12, 6);
  // The portrait, and a hat nobody has claimed.
  pave(g, "#b08a3a", 1130, 130, 170, 214, 8), pave(g, "#3a2a3a", 1146, 146, 138, 182, 4), rond(g, "#d7d3e6", 1215, 206, 44, 42), rond(g, "#e8cdbc", 1215, 222, 34, 40), pave(g, "#5a3f7a", 1160, 266, 110, 62, 20), trait(g, "#8a4a5a", 4, 1202, 244, 1228, 244);
  trait(g, "#7a5230", 12, 1462, 720, 1462, 300), trait(g, "#7a5230", 9, 1410, 340, 1462, 380, 1514, 340), pave(g, "#2b2433", 1408, 330, 112, 14, 7), pave(g, "#2b2433", 1428, 262, 72, 74, 9), pave(g, "#8a2a3a", 1428, 312, 72, 14, 0);
  pave(g, "#efe8dc", 1180, 560, 270, 122, 54), pave(g, "#d8cfc0", 1168, 548, 294, 24, 12), trait(g, "#c9a24a", 13, 1200, 684, 1190, 716), trait(g, "#c9a24a", 13, 1430, 684, 1440, 716), pave(g, "#ffcf3f", 1262, 528, 56, 30, 14), rond(g, "#ffcf3f", 1318, 516, 17), forme(g, "#ff8a1f", 1330, 512, 1352, 518, 1330, 524), rond(g, INK, 1322, 511, 3);
}
interface Fusible { x: number; y: number; ou: string; vu: number; pris: number; qui: number }
export const torches: Manche["joue"] = async (j) => {
  const S = 80, PAS = 7, pas = battement(j), fond = toileDe(1600, 900, cave), noir = toileDe(400, 225, () => undefined), ng = noir.getContext("2d")!, lampe: { x: number; y: number; cx: number; cy: number; on: boolean; pile: number; vide: number }[] = DEUX.map((i) => ({ x: i ? 1050 : 550, y: 450, cx: i ? 1050 : 550, cy: 450, on: false, pile: 1, vide: -9 }));
  // Never twice in the same corner.
  const F: Fusible[] = [];
  for (const [x, y, ou] of shuffle(CACHES)) if (F.length < 5 && F.every((f) => hypot(f.x - x, f.y - y) > 240)) F.push({ x, y, ou, vu: 0, pris: 0, qui: 0 });
  const OU = [[1060, 560], [430, 560], [860, 590], [1240, 610], [330, 640], [800, 690], [800, 760], [800, 850]] as const, N = { pas: 0, x: OU[0][0] as number, noir: 0, vu: 0, pose: "droit" as (typeof POSES)[number], change: -9 };
  const yeux = Array.from({ length: 4 }, (_, i) => ({ x: 200 + i * 380 + random() * 200, y: 120 + random() * 520, de: random() * 9 }));
  let va = false, fini: 0 | 1 | 2 = 0, de = 0, dit = -9, dernier = "";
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
    const [, ny] = OU[N.pas], nh = 130 + 92 * N.pas, vuNain = eclaire(N.x, ny - nh * 0.55, 120 + nh * 0.4);
    if (va && !fini) {
      for (const f of F) {
        if (f.pris) continue;
        const i = lampe.findIndex((l) => l.on && l.pile > 0.02 && hypot(l.x - f.x, l.y - f.y) < 92);
        f.vu = i >= 0 ? f.vu + dt : max(0, f.vu - dt * 2);
        if (f.vu > 0.62) {
          f.pris = t, (f.qui = i), j.sono.jouer("fusible", { vol: 0.8 }), j.signe(i as Qui, "oui"), (j.joie = [1, 1]), j.scene.eclat(f.x, f.y, "#ffe36b", 22, 260);
          if (trouves() >= 5) (fini = 1), (de = t);
          else if (random() < 0.6) parle(j.une("torches_trouve"));
        }
      }
      // In the light he is a garden gnome. In the dark he is closer.
      if (vuNain) (N.vu += dt), (N.noir = max(0, N.noir - dt * 1.6));
      else N.noir += dt;
      if (N.vu > 0.1 && N.vu - dt <= 0.1) j.sono.jouer("tic", { vol: 0.4 }), N.pas > 1 && parle(j.une("torches_nain"));
      if (!vuNain && N.noir > 5.4 - 0.34 * N.pas) {
        N.pas++, (N.noir = 0), (N.vu = 0), (N.x = OU[N.pas][0] + (random() - 0.5) * 220), (N.pose = pick(POSES.filter((p) => p !== N.pose && p !== "geant" && p !== "deux"))), (N.change = t);
        j.sono.jouer("couine", { vol: 0.75, pan: (N.x - 800) / 1000 }), random() < 0.5 && j.sono.jouer("ricane", { vol: 0.35, apres: 0.7 });
        if (N.pas >= PAS) (fini = 2), (de = t);
        else if (N.pas > 1) parle(j.une("nain_approche"));
      }
    }
    // Everything, as it would be with the light on; and then the dark on top, with holes in it.
    g.drawImage(fond, 0, 0);
    for (const f of F) {
      const e = f.pris ? (t - f.pris) * 1.6 : 0;
      if (e >= 1) continue;
      const k = 1 + 0.16 * sin(t * 6) + f.vu * 0.7, x = lerp(f.x, 800, e * e), y = lerp(f.y, 60, e * e);
      g.save(), g.translate(x, y), g.rotate(0.4), g.scale(k, k), rond(g, `rgba(255,227,107,${0.2 + 0.4 * clamp(f.vu)})`, 0, 0, 40), pave(g, "#fffaf0", -11, -24, 22, 48, 5), pave(g, "#c9a24a", -13, -29, 26, 12, 4), pave(g, "#c9a24a", -13, 17, 26, 12, 4), pave(g, "#e2343f", -11, -5, 22, 10, 0), g.restore();
    }
    if (fini !== 1) nain(g, N.x, ny, nh, vuNain ? 0 : t, { pose: N.pose, mot: "Coucou", bouche: vuNain ? 0 : j.invite, oeil: clamp((800 - N.x) / 500, -1, 1) });
    const clair = fini === 1 ? clamp((t - de) * 2.4) * (sin(t * 60) > -0.4 || t - de > 0.7 ? 1 : 0.2) : 0;
    // Only blurs in there: a quarter of the size shows nothing, and a projector breathes.
    ng.save(), ng.setTransform(noir.width / 1600, 0, 0, noir.height / 900, 0, 0), (ng.globalCompositeOperation = "copy"), (ng.fillStyle = `rgba(5,3,10,${0.975 * (1 - clair)})`), ng.fillRect(0, 0, 1600, 900), (ng.globalCompositeOperation = "destination-out");
    for (const l of lampe) {
      const a = l.on && l.pile > 0.02 ? (l.pile < 0.25 ? 0.55 + 0.45 * (sin(t * 40) > 0 ? 1 : 0.2) : 1) : 0;
      if (!a) continue;
      const r = 205 + 4 * sin(t * 13), c = ng.createRadialGradient(l.x, l.y, r * 0.35, l.x, l.y, r);
      c.addColorStop(0, `rgba(0,0,0,${a})`), c.addColorStop(0.72, `rgba(0,0,0,${0.86 * a})`), c.addColorStop(1, "rgba(0,0,0,0)"), (ng.fillStyle = c), disc(ng, l.x, l.y, r), ng.fill();
    }
    ng.restore(), g.drawImage(noir, 0, 0, 1600, 900);
    lampe.forEach((l, i) => {
      if (fini === 1) return;
      const on = l.on && l.pile > 0.02;
      if (on) (g.fillStyle = i ? "rgba(92,201,255,.09)" : "rgba(255,170,190,.09)"), disc(g, l.x, l.y, 190), g.fill();
      g.strokeStyle = CAMP[i], (g.globalAlpha = on ? 0.5 : 0.25), (g.lineWidth = 4), disc(g, l.x, l.y, on ? 200 : 18), g.stroke(), (g.globalAlpha = 1);
    });
    // Eyes. Light them: it is a toaster.
    if (fini !== 1) for (const y of yeux) { const q = (t + y.de) % 11; if (q < 2.6 && !eclaire(y.x, y.y, 260)) for (const s of [-1, 1]) rond(g, "#ffe36b", y.x + s * 13, y.y, 7, 7 * clamp(sin((q / 2.6) * PI) * 4) * (q % 1.3 < 0.1 ? 0.1 : 1)); }
    if (va && !fini && !vuNain && N.pas > 1) for (const s of [-1, 1]) rond(g, "rgba(226,52,63,.9)", N.x + s * nh * 0.063, ny - nh * 0.64, 3 + N.pas, 3 + N.pas);
    for (let i = 0; i < 5; i++) { const on = i < trouves(); pave(g, "rgba(0,0,0,.55)", 640 + i * 66, 26, 54, 70, 10), pave(g, on ? "#fffaf0" : "rgba(255,255,255,.14)", 657 + i * 66, 40, 20, 42, 5), on && pave(g, "#e2343f", 657 + i * 66, 56, 20, 9, 0); }
    for (const i of DEUX) { const x = i ? 1500 : 100, l = lampe[i]; tete(g, j.nom(i), x, 806, 50, { t, joie: j.joie[i] }); for (let k = 0; k < 5; k++) pave(g, l.pile * 5 > k + 0.05 ? (l.pile < 0.3 ? "#ff5d5d" : "#7be0a6") : "rgba(255,255,255,.14)", x - 56 + k * 23, 868, 19, 13, 4); }
    if (t - N.change < 0.9 && N.pas < PAS) claque(g, "Il a bougé", 800, 170, t - N.change, 52, "#ff8f8f", 0.02, 0.6);
    if (fini === 2) surgit(g, 0, t - de, t);
    if (!va) { const k = back(u * 1.5); write(g, "Visez le mur, gardez le pouce appuyé", 800, 470, { size: 66 * k, w: 1300, rows: 2, color: "#fff1d6" }); }
  });
  j.seuls = true;
  j.temoin = () => ({ jeu: "torches", va, fini, fusibles: F.map((f) => ({ x: f.x, y: f.y, pris: !!f.pris })), nain: { x: N.x, y: OU[N.pas][1], pas: N.pas, noir: N.noir }, lampes: lampe.map((l) => ({ x: l.x, y: l.y, on: l.on, pile: l.pile })) });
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
  const goutte = setInterval(() => va && !fini && j.sono.jouer(pick(["goutte", "trombe", "chuchote"] as const), { vol: 0.22, pan: random() * 1.6 - 0.8 }), 8300);
  try {
    await j.jusqua(() => !!fini, S);
  } finally {
    clearInterval(goutte);
  }
  const n = trouves();
  j.compte(null), (j.ecoute = null);
  if (!fini) (fini = 2), (de = j.temps);
  if (fini === 2) {
    j.sono.tais(), j.sono.jouer("surgit"), (j.scene.secousse = 1), DEUX.forEach((i) => j.signe(i, "toc")), (j.joie = [-1, -1]), j.tous({ t: "mur", mot: "Câlin" });
    await j.attendre(2), await j.dire(j.une("nain_la"), undefined, undefined, undefined), await j.dire(j.une("torches_non"), "doute");
    return { ok: false, note: clamp(n / 5) * 0.6 };
  }
  j.sono.jouer("courant"), (j.joie = [1, 1]), j.tous({ t: "mur", mot: "Lumière !" }), await j.attendre(1.2), j.scene.fete(800, 260, 60);
  await j.dire(j.une("torches_oui"), "choc");
  return { ok: true, note: clamp(1 - N.pas / PAS / 1.5) };
};
