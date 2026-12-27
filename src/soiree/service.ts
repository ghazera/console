// The rush: three kitchens, two chefs, and somebody who keeps offering the staff a drink.
import { conseil, Cuisine, L, LIEUX, planDe, PLATS, type Fait } from "./cuisine";
import { scene, type Client, type Vues } from "./cuisine-dessin";
import { DEUX, type Qui } from "./jeu";
import { battement, CAMP } from "./joute";
import { maj, nomDe, son, type Manche } from "./outils";
import { back, box, clamp, floor, max, random, shuffle, smooth, write } from "./pinceau";
import type { Son } from "./sono";
import { TETES, type Occasion } from "./textes";

const BRUIT: Partial<Record<Fait["k"], [Son, number, number?]>> = { prend: ["pop", 0.5, 1.2], pose: ["pose", 0.6], coupe: ["hache", 0.55], coupe_fini: ["tic", 0.6, 1.4], cuit: ["service", 0.45, 1.3], feu: ["incendie", 0.9], eteint: ["extincteur", 0.7], sert: ["service", 0.9], refuse: ["faux", 0.4], part: ["assiettes", 0.8], jette: ["splatch", 0.5], commande: ["carte", 0.5], tournee: ["clochette", 0.7], mange: ["croque", 0.6], rat: ["couine", 0.6], bloque: ["fusible", 0.7] };
export const service: Manche["joue"] = async (j) => {
  const lieu = LIEUX[j.tire("cuisine", LIEUX)], simple = j.niveau < 1, noms = PLATS.filter((p) => p.l.length === 2), c = new Cuisine(lieu, j.mode, simple ? [noms[floor(random() * noms.length)], ...PLATS.filter((p) => p.l.length < 4)] : undefined);
  const but = lieu === "bistrot" ? 5 : 4, DUREE = 100, cmd = [{ x: 0, y: 0, fais: false }, { x: 0, y: 0, fais: false }], dt = battement(j), arrive = new Map<number, number>(), bulles: Vues["bulles"] = [], clients: Client[] = [], gens = shuffle(TETES.map((x) => x.id).filter((x) => x !== j.nom(0) && x !== j.nom(1))), recu = [-9, -9];
  let parti = 0, fini = 0, dit = -9, vues = ["", ""], annonce = true;
  const nom = planDe(lieu);
  const crie = (o: Occasion, force = false) => { if (!force && (j.sono.parole || j.temps - dit < 7)) return; (dit = j.temps), void j.dire(j.une(o)).catch(() => 0); };
  /** What the two buttons would do, right now. */
  const boutons = (i: Qui): [string, string] => {
    const k = c.vise(i), q = k < 0 ? null : c.g[k]!, t = c.chefs[i].tient;
    if (!q) return ["", ""];
    if (q.flamme) return ["", "Éteindre !"];
    const o = q.o, b = q.s === "planche" && o?.k === "ingr" && o.e === "cru" && ["tomate", "salade", "fromage"].includes(o.i) ? "Couper" : "";
    if (!t) return [o ? (o.k === "verre" ? "Boire" : o.k === "joint" ? "Tirer" : "Prendre") : q.s === "caisse" || q.s === "assiettes" ? "Prendre" : "", b];
    return [q.s === "poubelle" ? "Jeter" : q.s === "passe" ? "Servir" : q.s === "feu" ? "Cuire" : "Poser", b];
  };
  const entend = (f: Fait) => {
    const b = BRUIT[f.k], w = f.i >= 0 ? son(f.i as Qui) : {};
    if (b && !(f.k === "coupe" && random() < 0.3)) j.sono.jouer(b[0], { vol: b[1], rate: (b[2] ?? 1) * (0.94 + 0.12 * random()), ...w });
    const bulle = (mot: string, coul: string) => bulles.push({ x: f.x ?? 6, y: f.y ?? 3, mot, de: j.temps, c: coul });
    if (f.k === "sert") bulle("Servi !", "#7be0a6"), DEUX.forEach((i) => j.signe(i, "oui")), (j.joie = [1, 1]), crie("service_sert");
    if (f.k === "feu") bulle("Au feu !", "#ff8a1f"), (j.scene.secousse = 0.5), DEUX.forEach((i) => j.signe(i, "non")), crie("service_feu", true);
    if (f.k === "part") (j.joie = [-0.7, -0.7]), crie("service_part");
    if (f.k === "refuse" && f.i >= 0) j.signe(f.i as Qui, "non");
    if (f.k === "coupe" && f.i >= 0) j.signe(f.i as Qui, "toc");
    if (f.k === "boit") { const n = c.chefs[f.i].combien; j.sono.jouer(j.mode === "nuage" ? "taffe" : "glou", { vol: 0.8 }), bulle(j.mode === "nuage" ? "+ temps, – jambes" : "+ temps !", "#ffe36b"), crie(n > 1 ? "service_encore" : j.mode === "nuage" ? "service_fume" : "service_boit", true); }
    if (f.k === "tournee" && c.t < 45) bulle(j.mode === "nuage" ? "Une pause ?" : "Cadeau !", "#ffe36b");
    if (f.k === "rat") crie("service_rat", true);
    if (f.k === "mange") bulle("Volé !", "#ff85a6");
    if (f.k === "bloque") crie("service_noir", true);
    if (f.k === "commande") { const n = c.commandes[c.commandes.length - 1].n; arrive.set(n, j.temps), clients.push({ n, qui: gens[n % gens.length], de: j.temps, part: 0, content: false }); }
    if (f.k === "sert" || f.k === "part") for (const q of clients) if (!q.part && !c.commandes.some((o) => o.n === q.n)) (q.part = j.temps), (q.content = f.k === "sert");
  };
  j.tableau((g, u) => {
    const d = dt();
    if (parti && !fini) {
      // One who has let go of the telephone stands still.
      for (let k = 0; k < 2; k++) c.pas(d / 2, cmd.map((m, i) => (j.temps - recu[i] > 6 ? { ...m, x: 0, y: 0 } : m)));
      for (const f of c.faits.splice(0)) entend(f);
      DEUX.forEach((i) => {
        const [a, b] = boutons(i), s = JSON.stringify([a, b, c.chefs[i].tient]);
        if (s !== vues[i]) (vues[i] = s), j.change(i, { t: "manche", dit: nom.nom, a, b, tient: c.chefs[i].tient, soif: c.chefs[i].flou > c.t ? 1 : 0 });
      });
    }
    scene(g, c, { t: j.temps, clients, noms: [j.nom(0), j.nom(1)], mines: [{ t: u, joie: j.joie[0] }, { t: u, joie: j.joie[1] }], couleurs: CAMP, arrive, but, reste: parti ? DUREE - (j.temps - parti) : DUREE, bulles });
    if (annonce) {
      const k = smooth(u * 2.6);
      g.fillStyle = `rgba(14,4,18,${0.62 * k})`, box(g, 0, 320, 1600, 260, 0), g.fill();
      write(g, nom.nom, 800, 405, { size: 128 * back(u * 2), color: "#ffcf3f", shade: "rgba(0,0,0,.6)" }), write(g, `${nom.dit}  ${but} plats en ${DUREE} secondes.`, 800, 520, { size: 46, w: 1500, rows: 1, color: "#fff6e2" });
    }
    if (fini) {
      const v = j.temps - fini, ok = c.servis >= but;
      g.fillStyle = `rgba(14,4,18,${0.6 * smooth(v * 2)})`, box(g, 0, 0, 1600, 900, 0), g.fill();
      write(g, ok ? "Service assuré !" : "Fermeture administrative", 800, 420, { size: (ok ? 150 : 110) * back(v * 2.2), w: 1500, rows: 1, color: ok ? "#ffcf3f" : "#ff85a6", shade: "rgba(0,0,0,.7)" }), write(g, `${c.servis} servi${c.servis > 1 ? "s" : ""}, ${c.perdus} parti${c.perdus > 1 ? "s" : ""}`, 800, 550, { size: 60 * smooth(v * 2 - 0.6), color: "#fff6e2" });
    }
  });
  j.seuls = true, j.montreTetes = false;
  j.temoin = () => ({ jeu: "service", c, parti: !!parti, fini: !!fini, conseil: DEUX.map((i) => conseil(c, i)), vise: DEUX.map((i) => c.vise(i)), L });
  DEUX.forEach((i) => j.montre(i, { t: "manche", dit: `${maj(nomDe(j, i))}, en cuisine`, a: "Prendre", b: "Couper", tient: null, soif: 0 }));
  j.ecoute = (i, r) => {
    if (r.r === "manche" && Number.isFinite(r.x) && Number.isFinite(r.y)) (cmd[i].x = clamp(r.x, -1, 1)), (cmd[i].y = clamp(r.y, -1, 1)), (recu[i] = j.temps);
    if (r.r === "touche") { recu[i] = j.temps; if (r.i === 1) cmd[i].fais = r.b === true; else if (r.b === true && parti && !fini) c.prend(i); }
  };
  await j.dire(j.une(`service_${lieu}` as Occasion));
  annonce = false;
  for (const n of [3, 2, 1]) j.sono.jouer("bip", { rate: 0.8 }), (j.tampon = { mot: String(n), color: "#ffcf3f", de: j.temps }), await j.attendre(0.6);
  j.sono.jouer("service"), (j.tampon = { mot: "Chaud devant !", color: "#2ec4a6", de: j.temps }), (parti = j.temps);
  await j.jusqua(() => j.temps - parti >= DUREE, DUREE + 5);
  fini = j.temps, (j.ecoute = null);
  const ok = c.servis >= but;
  j.joie = ok ? [1, 1] : [-0.8, -0.8], j.sono.jouer(ok ? "gagne" : "perdu"), ok && j.scene.fete(800, 260, 90);
  j.tous({ t: "mur", mot: ok ? "Oui, chef." : "On ferme." });
  await j.attendre(0.8);
  await j.dire(j.une(ok ? "service_ok" : "service_rate"), ok ? "joie" : "choc");
  return { ok, note: clamp(ok ? 0.6 + (c.servis - but) * 0.13 - c.perdus * 0.05 : 0.15 + (0.35 * c.servis) / max(1, but)) };
};
