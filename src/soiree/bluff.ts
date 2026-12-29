// Three cups, nine dice, and nobody tells the truth.
import type { Place } from "./cartouches";
import { cornet, de } from "./des";
import { Estrade, INK, pave, rond, toileDe } from "./estrade";
import { ORDRE_TABLE, suivant } from "./hasards";
import { DEUX, type Jeu, type Qui } from "./jeu";
import { maj, son } from "./outils";
import { back, clamp, cos, disc, floor, lerp, max, PI, random, sin, smooth, TEXTE, write, type G } from "./pinceau";
import { combien, marcelParie, mini, monte, type Pari } from "./planches";
import type { Salle } from "./salle";
import type { Maison } from "./tromblon";

const N = 3, OU = [[330, 610], [1270, 610], [800, 300]] as const, TETE = [[128, 560], [1472, 560], [560, 236]] as const;
const tapis = () => toileDe(1600, 900, (g) => {
  const m = g.createRadialGradient(800, 420, 60, 800, 470, 980);
  m.addColorStop(0, "#2f8a5e"), m.addColorStop(0.6, "#17573c"), m.addColorStop(1, "#08241a");
  g.fillStyle = m, g.fillRect(0, 0, 1600, 900);
  g.fillStyle = "rgba(255,255,255,.025)";
  for (let i = 0; i < 900; i++) g.fillRect((i * 173) % 1600, (i * 97) % 900, 3, 3);
  g.strokeStyle = "rgba(255,227,107,.35)", (g.lineWidth = 6), disc(g, 800, 470, 620, 350), g.stroke(), (g.lineWidth = 2), disc(g, 800, 470, 600, 334), g.stroke();
});
export async function bluff(j: Jeu, salle: Salle, premier: Place, maison: Maison): Promise<Place> {
  const fond = tapis(), TOUS = ORDRE_TABLE, D = maison.court ? 2 : N, n = [D, D, D], vit = (p: Place) => n[p] > 0;
  let des: number[][] = [[], [], []], tour: Place = premier, pari: (Pari & { p: Place }) | null = null, pariDe = -9, secoue = -9, leve = -9, compte = 0, accuse: Place | -1 = -1, accuseDe = -9, perdu: { p: Place; de: number } | null = null, verdictDe = -9, vrais: [Place, number][] = [];
  const total = () => n.reduce((a, b) => a + b, 0);
  const e = new Estrade(j, salle, "#8a4a2a", (g, _, t) => {
    const now = j.temps;
    g.drawImage(fond, 0, 0);
    TOUS.forEach((p) => {
      const [x, y] = OU[p], actif = tour === p && leve < 0 && now - secoue > 1.2, s = now - secoue - TOUS.indexOf(p) * 0.08, sh = s > 0 && s < 0.86, o = leve > 0 ? smooth((now - leve - TOUS.indexOf(p) * 0.18) * 2.2) : 0, [tx, ty] = TETE[p];
      if (actif) rond(g, `rgba(255,227,107,${0.13 + 0.05 * sin(t * 5)})`, x, y + 40, 230, 120);
      g.globalAlpha = vit(p) ? 1 : 0.4;
      e.tete(g, p, tx, ty + (actif ? 5 * sin(t * 5) : 0), p === 2 ? 68 : 92, !vit(p) ? -1 : actif ? 0.7 : 0.3, (p === 1 ? -1 : 1) * (leve > 0 ? 0.8 : 0.2));
      g.globalAlpha = 1;
      if (!vit(p)) return;
      // The dice first, then what hides them.
      const q = des[p], mal = perdu && perdu.p === p ? now - perdu.de : -1;
      if (o > 0) q.forEach((v, i) => {
        const dx = x + (i - (q.length - 1) / 2) * 112, k = vrais.slice(0, compte).findIndex(([a, b]) => a === p && b === i), on = k >= 0;
        let dy = y + 60 - (on ? 14 + 5 * sin(t * 7 + i) : 0), a = 0.12 * (i - 1), z = 1;
        if (mal > 0 && i === q.length - 1) (dy += mal * mal * 900 - mal * 300), (a += mal * 9), (z = max(0, 1 - mal * 0.5));
        if (on) rond(g, "rgba(255,227,107,.5)", dx, dy, 74 + 4 * sin(t * 8));
        if (z > 0) de(g, v, dx, dy, 88 * z, a, on);
      });
      if (o < 1) {
        const cx = x + (sh ? 26 * sin(now * 46) : 0), cy = y + 8 - (sh ? 46 + 20 * Math.abs(sin(now * 23)) : 0) - o * 330;
        g.globalAlpha = 1 - clamp(o * 1.7 - 0.7), rond(g, "rgba(0,0,0,.35)", x, y + 116, 104, 26), cornet(g, cx, cy, 210, PI + (sh ? 0.3 * sin(now * 40) : 0) + o * 0.5), (g.globalAlpha = 1);
      }
      // How many are left, in small.
      for (let i = 0; i < D; i++) pave(g, i < n[p] ? "#fff8ea" : "rgba(255,255,255,.14)", x - 52 + i * 38, p === 2 ? y - 142 : y + 152, 28, 28, 7), i < n[p] && rond(g, "#e2343f", x - 38 + i * 38, (p === 2 ? y - 142 : y + 152) + 14, 5);
    });
    // The claim, in the middle.
    if (pari) {
      const k = back(clamp((now - pariDe) * 3)), [bx, by] = TETE[pari.p], ox = lerp(bx, 800, smooth((now - pariDe) * 3)), oy = lerp(by, 560, smooth((now - pariDe) * 3));
      g.save(), g.translate(ox, oy), g.scale(max(0.01, k), max(0.01, k));
      pave(g, "rgba(0,0,0,.4)", -222, -70, 452, 176, 40), pave(g, "#fff6e2", -228, -80, 452, 176, 40);
      g.fillStyle = "#fff6e2", g.beginPath();
      if (pari.p === 2) g.moveTo(-60, -76), g.lineTo(-20, -76), g.lineTo(-90, -124);
      else g.moveTo(pari.p ? 200 : -200, -20), g.lineTo(pari.p ? 200 : -200, 30), g.lineTo(pari.p ? 262 : -262, 16);
      g.fill();
      write(g, "Au moins", -76, -38, { size: 32, color: INK, family: TEXTE, weight: 700 }), write(g, `${pari.n}`, -76, 32, { size: 104, color: "#c2183a" }), write(g, "×", 18, 26, { size: 56, color: INK }), de(g, pari.v, 124, 8, 108, 0.06);
      g.restore();
    } else if (now - secoue > 1.2 && leve < 0) write(g, "Qui commence à mentir ?", 800, 560, { size: 46, color: "rgba(255,241,214,.75)" });
    pave(g, "rgba(4,20,14,.72)", 246, 26, 284, 74, 37), de(g, 1, 290, 60, 42, 0.1), write(g, "vaut tout", 426, 64, { size: 34, color: "#ffe36b" });
    pave(g, "rgba(4,20,14,.72)", 26, 26, 200, 74, 37), write(g, `${total()} dés`, 126, 64, { size: 38, color: "#fff1d6" });
    // "Liar!", and the count.
    if (accuse >= 0 && now - accuseDe < 1.7) {
      const [bx, by] = TETE[accuse as Place], k = back(clamp((now - accuseDe) * 4)), a = (accuse === 1 ? -1 : 1) * 0.08;
      g.save(), g.translate(clamp(bx, 330, 1270), by - (accuse === 2 ? -40 : 170)), g.rotate(-a), g.scale(max(0.01, k), max(0.01, k)), eclate(g, 250, 112, "#ff3f63"), write(g, "Menteur !", 0, 4, { size: 84, color: "#fff" }), g.restore();
    }
    if (leve > 0 && compte > 0) write(g, `${compte}`, 800, 780, { size: 170 * (1 + 0.35 * max(0, 1 - (now - verdictDe) * 4)), color: pari && compte >= pari.n ? "#7be0a6" : "#ffe36b", shade: "rgba(0,0,0,.6)" });
  });
  const vue = (i: Qui, reste = 0) => ({ t: "bluff" as const, tour: tour === i && leve < 0, qui: tour === i ? "" : maj(salle.nom(tour)), des: [...des[i]], pari: pari ? { n: pari.n, v: pari.v, qui: pari.p === i ? "Vous" : maj(salle.nom(pari.p)) } : null, total: total(), reste });
  const montre = (reste = 0) => DEUX.forEach((i) => (vit(i) ? j.montre(i, vue(i, reste)) : j.montre(i, { t: "mur", mot: "Plus un dé. Plus de soucis." })));
  j.temoin = () => ({ jeu: "bluff", n, tour, pari, des, leve: leve > 0 });
  await j.attendre(0.9);
  for (let manche = 0; TOUS.filter(vit).length > 1; manche++) {
    // --- Under the cups --------------------------------------------------------------------------------
    (pari = null), (leve = -9), (compte = 0), (accuse = -1), (perdu = null), (vrais = []);
    des = n.map((k) => Array.from({ length: k }, () => 1 + floor(random() * 6)));
    secoue = j.temps;
    j.sono.jouer("gobelet");
    montre();
    await j.attendre(1.35);
    for (;;) {
      // --- One more, or a liar --------------------------------------------------------------------------
      let rep: Pari | "non" | null = null;
      if (tour === 2) {
        montre();
        await e.silence(3);
        await j.attendre(1.3 + random() * 1.5);
        rep = marcelParie(des[2], total(), pari) ?? "non";
        if (rep === "non" && !pari) rep = { n: 1, v: 6 };
      } else {
        const moi = tour as Qui;
        montre(40);
        j.ecoute = (i, r) => {
          if (i !== moi || r.r !== "pari" || rep) return;
          if (r.a === "menteur") pari && (rep = "non");
          else if (monte(pari, { n: r.c, v: r.v }, total())) rep = { n: r.c, v: r.v };
        };
        j.compte(40);
        await j.jusqua(() => !!rep, 40);
        j.compte(null), (j.ecoute = null);
        if (!rep) {
          // Asleep: the smallest lie one can still tell; or none.
          const v = [2, 3, 4, 5, 6].find((q) => mini(pari, q) <= total());
          rep = v ? { n: mini(pari, v), v } : "non";
        }
      }
      if (rep === "non") {
        (accuse = tour), (accuseDe = j.temps);
        j.sono.jouer("claque", tour < 2 ? son(tour as Qui) : {});
        break;
      }
      const p = rep as Pari;
      (pari = { ...p, p: tour }), (pariDe = j.temps);
      j.sono.jouer("carte", tour < 2 ? son(tour as Qui) : {});
      if (tour === 2 ? random() < 0.45 : p.n >= total() * 0.55 && random() < 0.6) e.dit(tour === 2 ? "bluff_moi" : "bluff_gros", tour === 2 ? "fier" : "doute");
      tour = suivant(tour, vit)!;
    }
    // --- The truth ----------------------------------------------------------------------------------------
    const dit = pari!, qui = accuse as Place;
    await j.attendre(1.3);
    j.tous({ t: "mur", mot: "On soulève…" });
    leve = j.temps;
    j.sono.jouer("levier", { vol: 0.5 });
    await j.attendre(1.3);
    vrais = TOUS.flatMap((p) => des[p].flatMap((v, i): [Place, number][] => (v === dit.v || v === 1 ? [[p, i]] : [])));
    for (let k = 0; k < vrais.length; k++) {
      (compte = k + 1), (verdictDe = j.temps);
      j.sono.jouer("bip", { rate: 0.8 + k * 0.12, vol: 0.9 });
      await j.attendre(compte === dit.n - 1 ? 0.95 : 0.48);
    }
    await j.attendre(0.5);
    const vrai = combien(des, dit.v) >= dit.n, p = vrai ? qui : dit.p;
    e.crie(vrai ? "C’était vrai !" : "Mensonge !", vrai ? "#7be0a6" : "#ff85a6");
    j.sono.jouer(vrai ? "bon" : "faux");
    DEUX.forEach((i) => (i === p ? (j.signe(i, "non"), (j.joie[i] = -0.9)) : i === qui || i === dit.p ? (j.signe(i, "oui"), (j.joie[i] = 1)) : (j.joie[i] = 0.4)));
    await j.attendre(1);
    perdu = { p, de: j.temps };
    j.sono.jouer("glisse");
    e.dit(p === 2 ? "bluff_pris" : vrai ? "bluff_vrai" : "bluff_faux", p === 2 ? "choc" : "joie");
    await j.attendre(1.1);
    n[p]--;
    const sorti = n[p] === 0;
    await e.silence();
    if (sorti) j.sono.jouer("perdu", { vol: 0.6 });
    if (p === 2) j.mode !== "nuage" && (await maison.marcel(1));
    else await maison.sert(p as Qui, sorti ? 2 : 1, sorti);
    tour = vit(p) ? p : suivant(p, vit)!;
  }
  await e.silence();
  await e.ferme();
  return TOUS.find(vit)!;
}
/** A word that has been thrown on the table. */
export function eclate(g: G, w: number, h: number, c: string) {
  g.fillStyle = c, g.beginPath();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * PI * 2, k = i % 2 ? 1 : 1.24 + 0.1 * sin(i * 5);
    g.lineTo(cos(a) * w * k, sin(a) * h * k);
  }
  g.fill();
}
