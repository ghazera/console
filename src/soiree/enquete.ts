// The way to the manor, on the wall: another page, opened inside this one. The thread, the telephones, the heads and the bird stay here; it borrows them.
import type { Manoir, PontMur } from "./corbelune/pont";
import type { Invite } from "./corbelune/table";
import { LOOKS } from "./garde-robe";
import type { Jeu, Tel } from "./jeu";
import { maj } from "./outils";
import { back, box, max, sin, write } from "./pinceau";
import type { Musique } from "./sono";
import { DIT, TETES, type Occasion } from "./textes";
import { tete } from "./tetes";

export interface Chemin {
  /** Another case; or the one that was going on when the page was reloaded. */ neuve: boolean;
  /** Where to aim, for whoever comes late; null: there are only two of you. */ lien: string | null;
  fond(m: Musique | null): void; /** What the page has to say about its thread. */ souci(): string; /** The door is open: from now on it is the same case. */ dedans(): void;
}
const nomDe = (t: Tel) => t.prenom || maj(LOOKS[t.id!]?.nom ?? TETES.find((x) => x.id === t.id)!.nom);
/** Everybody goes in together, and comes back together. False: the door would not open. */
export async function enquete(j: Jeu, o: Chemin): Promise<boolean> {
  const cadre = document.createElement("iframe"), rate = { mot: "" }; let m: Manoir | null = null, part = 0, fini = false, avant = "", batt = 0;
  const gens = (): Invite[] => j.gens.flatMap((t, k): Invite[] => (t.id && !t.parti ? [{ qui: t.qui ?? `chaise ${k}`, lettre: t.la ? t.lettre : null, nom: nomDe(t), tete: t.id }] : []));
  const pont: PontMur = {
    gens, dit: (l, d) => { const t = j.gens.find((x) => x.lettre === l); t && j.manoir(t, d); },
    boire: j.mode === "eau" ? "rien" : j.mode, lien: o.lien, neuve: o.neuve, marcel: j.marcel,
    conte: (x) => { const id = j.une(`mn_${x}` as Occasion), [oc, n] = id.split("."); return { texte: (DIT[oc as Occasion] as readonly string[])[Number(n)] ?? "", fini: j.sono.dire(id) }; },
    tais: () => j.sono.tais(), tete: (g, id, c) => tete(g, id, c / 2, c * 0.54, c * 0.45, { t: 3.3, joie: 0.7 }),
    muet: (x) => j.sono.coupe(x), reveille: () => j.sono.start(), souci: o.souci, niveau: (n) => void (j.niveau = n),
    charge: (p) => void (part = p), ouvre: (x) => void (m = x), rate: (x) => void (rate.mot = x || "?"), rentre: () => void (fini = true),
  };
  const ici = window as unknown as Record<string, unknown>; ici.pontMur = pont;
  // Nobody is on stage: whatever they say goes to the manor, whoever they are.
  j.montreTetes = j.tablee = false, (j.tels = [j.vide(), j.vide()]), (j.ecoute = null);
  const vers = (t: Tel) => t.id && !t.parti && t.vue.t !== "manoir" && j.montreA(t, { t: "manoir" });
  j.entend = (k, r) => { const l = j.gens[k].lettre; if (l && m) r.r === "manoir" ? m.recoit(l, r.d) : r.r === "guette" && m.recoit(l, { a: "la" }); };
  j.marcel.releve(), j.marcel.habille("limier"), o.fond("velours");
  j.tableau((g, u) => {
    write(g, "Le manoir de Corbelune", 1040, 330, { size: 92 * back(u * 2), w: 1050, rows: 1, color: j.tons.or, shade: "rgba(0,0,0,.45)" });
    if (rate.mot) return void write(g, "La grille est restée fermée. On retente plus tard.", 1040, 470, { size: 40, w: 900, color: j.tons.texte });
    (g.fillStyle = "rgba(0,0,0,.4)"), box(g, 760, 440, 560, 22, 11), g.fill(), (g.fillStyle = j.tons.or), box(g, 760, 440, max(22, 560 * part), 22, 11), g.fill();
    write(g, "On allume les bougies", 1040, 512 + 3 * sin(u * 3), { size: 36, color: j.tons.texte });
  });
  Object.assign(cadre, { title: "Le manoir de Corbelune", allow: "autoplay; fullscreen; screen-wake-lock" }), (cadre.className = "manoir"), (cadre.src = "./manoir"), document.body.append(cadre);
  // Who is there, who has just come, what they are called: told as soon as it changes.
  const suit = () => { j.gens.forEach(vers); const s = JSON.stringify(gens()); if (s !== avant) (avant = s), m?.gens(); };
  batt = window.setInterval(suit, 300), suit();
  try {
    if (o.neuve) await j.dire(j.une("mn_route"), "fier", "montre");
    // What stopped arriving for a whole minute will not arrive.
    for (let vu = -1; !m && !rate.mot; ) { if (await j.jusqua(() => !!m || !!rate.mot, 60)) break; if (part === vu) rate.mot = "trop long"; vu = part; }
    if (!m || rate.mot) return await j.attendre(5), false;
    o.fond(null), cadre.classList.add("la"), cadre.contentWindow?.focus(), await j.attendre(0.9), (j.cache = true), o.dedans(), (m as Manoir).commence();
    await j.jusqua(() => fini);
    return true;
  } finally {
    clearInterval(batt), (j.cache = false), (j.entend = null), delete ici.pontMur, delete ici.manoir, cadre.remove(), focus();
    j.sono.coupe(false), j.sono.tais(), j.marcel.habille(null), (j.niveau = 0), j.tableau(null), j.monte(0, 1);
  }
}
