// One calm evening, then sixty seconds: what happens in the house, what it sounds like, and what the thumbs feel of it.
import { P, PAGES, decoupe, tapisse } from "./abri-murs";
import { Fouille, FERME, MINUTE, type FaitF, type Fouilleur } from "./abri-fouille";
import { ETAGE } from "./abri-plan";
import { Logis, partage } from "./abri-logis";
import { FLECHE } from "./abri-mains";
import { charge, Encre3, type T3 } from "./encre3d";
import { keep, kept } from "./fil";
import type { Jeu, Qui } from "./jeu";
import { ENCRE, plein } from "./pantins";
import { VIDES } from "./mots-abri";
import { abs, atan2, back, box, clamp, cos, floor, hypot, max, min, random, sin, TEXTE, write, type G } from "./pinceau";
import type { Son } from "./sono";
import type { Occasion, Tete } from "./textes";
import type { Vue } from "./vues";

type VM = Extract<Vue, { t: "minute" }>;
const TAILLES: [number, number][] = [[960, 540], [800, 450], [672, 378], [544, 306]];
export const TONS: T3[] = [[1, 0.45, 0.4], [0.42, 0.7, 1], [0.6, 0.92, 0.5], [1, 0.8, 0.36]], TEINTES = ["#ff7a68", "#5aa8ff", "#8adf74", "#ffcc4d"];
/** The engine, once for the whole game; smaller pictures on slow machines. */
export class Planche {
  E: Encre3 | null = null; rang: number; private ema = 24; private lent = 0; private avant = 0; private de = -1; fige = false; private leger: boolean;
  constructor(leger: boolean) { (this.leger = leger), (this.rang = clamp(+(kept("soiree.abri.n") ?? (leger ? 2 : 0)) || 0, 0, 3)); }
  async pret(ids: readonly Tete[]): Promise<boolean> { if (this.E && !this.E.perdu) return true; try { const f = await charge(); this.E = new Encre3(f, PAGES, ...TAILLES[this.rang]); tapisse(this.E), ids.forEach((q, i) => decoupe(this.E!, i, q)); return true; } catch { this.E = null; return false; } }
  /** Is it time for another picture? How long since the last one, or 0. */
  bat(t: number): number {
    const n = performance.now(), d = n - this.avant; this.avant = n; if (d > 0 && d < 400 && !this.fige && this.E) { this.ema += (d - this.ema) * 0.05; const s = d / 1000; this.lent = this.ema > 40 ? this.lent + s : max(0, this.lent - s * 0.5); if (this.lent > 2 && this.rang < 3) this.rang++, (this.lent = 0), (this.ema = 28), this.E.taille(...TAILLES[this.rang]), keep("soiree.abri.n", String(this.rang)); }
    const u = t - this.de; if (u >= (this.leger ? 0.045 : 0.03) || u < 0) return (this.de = t), clamp(u, 0.001, 0.1); return 0;
  }
  colle(g: G) { if (this.E) (g.imageSmoothingEnabled = true), g.drawImage(this.E.toile, 0, 0, 1600, 900); }
  ferme() { this.E?.ferme(), (this.E = null); }
}
/** Which noise, for what opens. */
const OUVRE: Record<string, Son> = { frigo: "ab_frigo", congelo: "ab_frigo", four: "ab_four", laveuse: "ab_four", voiture: "ab_coffre", malle: "ab_coffre", coffre: "ab_coffre", bac: "ab_coffre", poubelle: "ab_four", armoire: "ab_placard", buffet: "ab_placard", evier: "ab_placard", comptoir: "ab_placard", horloge: "ab_placard", pharmacie: "ab_placard", baignoire: "ab_rideau", lit: "ab_rideau", petitlit: "ab_rideau", canape: "ab_rideau" };
const REFUS: Record<string, string[]> = { mamie: ["« Je finis ma grille. »"], kevin: ["« C’est en ligne, je peux pas mettre pause. »", "« Deux minutes. »"], marcel: ["« Je suis en peignoir. »"] }, OUI: Record<string, string> = { mamie: "Mamie vous suit. Lentement.", kevin: "Kévin vous suit. Il lève pas les yeux.", marcel: "Marcel vous suit. Il a pris son verre." };
export class Course {
  /** Only one of them is up there. */ seul: number | null = null; /** Whose window that is, when there are more than two. */ noms: string[] | null = null; j: Jeu; f: Fouille; L: Logis; pl: Planche; court = false; private dits: { s: string; de: number; c: string }[]; private gestes: number[]; private vus: string[]; private pas_: number[]; private cloche = 61; private tremble = 0; private boucles = new Map<string, ReturnType<Jeu["sono"]["boucle"]>>(); private dV: number[]; /** When each stick last spoke. */ private entendu: number[] = []; private pris = new Set<string>();
  constructor(j: Jeu, pl: Planche, n: number, f = new Fouille(n)) { (this.j = j), (this.pl = pl), (this.f = f), (this.L = new Logis(pl.E!, f, TONS, Array.from({ length: n }, (_, i) => P.tetes + 2 * i))), (this.dits = f.gens.map(() => ({ s: "", de: -9, c: "#fff" }))), (this.gestes = f.gens.map(() => 0)), (this.vus = f.gens.map(() => "")), (this.pas_ = f.gens.map(() => 0)), (this.dV = f.gens.map(() => -9)); }
  private son(s: Son, vol = 0.7, rate = 1, pan = 0, apres = 0) { this.j.sono.jouer(s, { vol, rate, pan, apres }); }
  /** How that sounds to whoever is nearest: on their side of the wall. */
  private ou(x: number, z: number, y = 0): [pan: number, vol: number] { const n = this.f.gens.length; let b = 1e9, pan = 0; this.f.gens.forEach((g, i) => { const dx = x - g.x, dz = z - g.z, d = hypot(dx, dz) + (abs(y - g.e * ETAGE) > 2.2 ? 5 : 0) + (g.dedans ? 6 : 0); if (d < b) (b = d), (pan = clamp((n > 1 ? (i % 2 ? 0.45 : -0.45) : 0) + (d < 0.4 ? 0 : ((-dx * cos(g.a) + dz * sin(g.a)) / d) * 0.45), -0.95, 0.95)); }); return [pan, 1 / (1 + b * 0.22)]; }
  private bruit(s: Son, f: { x: number; y: number; z: number }, vol = 0.8, rate = 1, apres = 0) { const [p, l] = this.ou(f.x, f.z, f.y); this.son(s, vol * l + 0.04, rate, p, apres); }
  private tourne(id: string, s: Son, vol: number, rate = 1, pan = 0) { let b = this.boucles.get(id); if (!b) { if (vol < 0.01) return; (b = this.j.sono.boucle([s], 0)), this.boucles.set(id, b); } b.regle(vol, rate); void pan; }
  silence() { this.boucles.forEach((b) => b.coupe()), this.boucles.clear(); }
  private crie(i: number, s: string, c = "#fffdf6") { if (i >= 0) this.dits[i] = { s, de: this.j.temps, c }; }
  private parle(o: Occasion, vol = "phone") { if (!this.j.sono.parole) void this.j.dire(this.j.une(o), "doute", vol as never).catch(() => 0); }
  ecoute(i: Qui, q: { r: string; a?: string; x?: number; y?: number; v?: number; g?: number }) {
    const g = this.f.gens[i]; if (!g) return; if (q.r === "manche") (this.entendu[i] = this.j.temps), (g.mx = clamp(+q.x! || 0, -1, 1)), (g.my = clamp(+q.y! || 0, -1, 1)); else if (q.r === "molette") this.f.tire(i, +q.v! || (q.v === 0 ? 0 : -1), +q.g! || 0); else if (q.r === "regard") Number.isFinite(q.v) && this.f.regard(i, q.v!);
    else if (q.r === "minute") { if (q.a === "prend") this.f.agit(i); else if (q.a === "lance") this.f.lance(i); else if (q.a === "dos") this.f.dos(i); else if (q.a === "lampe") this.f.eteint(i), this.son("pen_lampe", 0.4, 1, i % 2 ? 0.5 : -0.5); else if (q.a === "secoue") this.f.secoue(i); else if (q.a === "tire") this.f.arrache(i, +q.x! || 0); else if (q.a === "lache") this.f.tire(i, -1); }
  }
  /** What each telephone shows. */
  vue(i: number): Partial<VM> {
    const f = this.f, g = f.gens[i], v = g.vise, c = v?.t === "case" ? f.plan.contenants[v.c] : g.tire ? f.plan.contenants[g.tire.c] : null, k = v?.t === "case" ? v.k : g.tire?.k ?? 0, w = f.voisine, base: Partial<VM> = { ph: "course", mot: "", charge: g.charge.map((o) => f.objets[o].k), tient2: g.tient >= 0 ? f.hotes[g.tient].k : "", lampe: f.noir ? g.lampe : undefined, dedans: g.dedans, peur: g.peur > 0.75, geste: "", quoi: "", dur: false, n: 0 };
    if (g.prise > 0) return { ...base, vise: "prise", n: g.prise }; if (g.fige > 0) return { ...base, vise: "fige", mot: w?.etat === "emprunte" && w.t > 0 ? "Elle emprunte." : "" }; if (g.dedans) return { ...base, vise: "" };
    if (c) return { ...base, vise: "case", geste: c.cases[k].geste, quoi: c.m, dur: c.cases[k].dur > 0 && !!g.tire && g.tire.v > 0.3 }; if (!v) return { ...base, vise: "" }; if (v.t === "objet") return { ...base, vise: "objet", quoi: f.objets[v.o].k, mot: this.j.temps - this.dV[i] < 0.9 ? "Trop lourd" : "" }; if (v.t === "hote") return { ...base, vise: "hote", quoi: f.hotes[v.h].k }; return { ...base, vise: "trappe" };
  }
  /** Only what is new goes out. */
  private montre() { this.f.gens.forEach((_, i) => { if (this.seul !== null && i !== this.seul) return; const v = this.vue(i), s = JSON.stringify(v); if (s !== this.vus[i]) (this.vus[i] = s), this.change(i as Qui, v); }); }
  change: (i: Qui, v: Partial<VM>) => void = () => 0;
  tape: (i: Qui, k: "oui" | "toc") => void = () => 0;

  avance(dt: number) {
    const { f, j } = this; if (!this.court || f.fini) return; f.gens.forEach((g, i) => { if (j.temps - (this.entendu[i] ?? 0) > 2) g.mx = g.my = 0; }); f.pas(dt); const t = j.temps, n = Math.ceil(f.reste); if (f.t > 0 && n !== this.cloche) { this.cloche = n; if (n === 30 && !f.retour) this.parle("min_trente"); if (n === 12 && !f.retour) this.parle("min_dix"); if (n <= 10 && n > 0) this.son("bip", 0.5, n < 4 ? 1.5 : 1.1); }
    // What goes on and on.
    this.tourne("sirene", "ab_sirene", f.siren ? 0.2 + 0.1 * (1 - f.reste / 60) : 0); if (f.gaz.length) this.tourne("gaz", "ab_gaz", 0.16); const pres = f.gens.reduce((m, g) => (g.dedans || !f.voisine || g.e !== f.voisine.e ? m : min(m, hypot(g.x - f.voisine.x, g.z - f.voisine.z))), 9); if (f.voisine) this.tourne("dame", "ab_dame", f.voisine.etat === "emprunte" ? 0 : clamp(1 - pres / 9) * 0.62, 0.92 + (f.voisine.etat === "court" ? 0.22 : 0)); const prs = f.gens.some((g) => g.prise > 0); this.tourne("coeur", "ab_coeur", prs || pres < 4 || (f.t > 45 && f.t < 60) || (!!f.retour && f.reste < 14) ? 0.5 : 0, prs ? 1.25 : 1);
    f.gens.forEach((g, i) => { const p = floor(g.pas / 0.78); if (p !== this.pas_[i]) (this.pas_[i] = p), g.dedans || this.son(p % 2 ? "pantoufle_a" : "pantoufle_b", clamp(0.07 + 0.05 * g.v), 0.9 + 0.2 * random(), i % 2 ? 0.4 : -0.4); });
    for (const q of f.faits.splice(0)) this.fait(q, t); this.montre();
  }
  private fait(q: FaitF, t: number) {
    const { f, L } = this, i = q.i as Qui, gens = f.gens.map((_, k) => k as Qui), tous = () => gens.forEach((k) => this.tape(k, "toc")), cote = q.i % 2 ? 0.45 : -0.45; L.note(q, t);
    switch (q.f) {
      case "flash": this.son("explose", 1), this.son("ab_souffle", 0.9, 0.8, 0, 0.5), this.son("nuage_rose", 0.5, 1, 0, 1.2), (this.tremble = 1.2), tous(); break;
      case "souffle": this.son("ab_souffle", 0.9), this.son("maison_tremble", 0.7), (this.tremble = 0.9), tous(); break;
      case "coupure": this.son("ab_coupure", 0.9), tous(); break; case "vitre": this.son("ab_vitre", 0.95, 1, this.ou(q.x, q.z)[0]), tous(), setTimeout(() => this.parle("voisine_entre"), 1900); break; case "nuage": this.bruit("ab_gaz", q, 0.9), gens.forEach((k) => this.crie(k, "Le nuage est entré.", "#ff9ab8")); break;
      case "trappe": this.bruit("ab_trappe_ouvre", q, 1); break; case "claque": this.bruit("ab_claque", q, 1, 0.9 + 0.2 * random()); break; case "porte": q.k === "ouvre" ? this.bruit("ab_grince", q, 0.42, 0.85 + 0.4 * random()) : (this.bruit("ab_claque", q, 1.1), this.crie(q.i, "La porte s’est refermée.")); break;
      case "ouvre": this.gestes[i]++, this.son(OUVRE[q.k!] ?? "ab_tiroir", clamp(0.35 + 0.1 * (q.n ?? 1), 0.35, 0.9), 0.92 + 0.16 * random(), cote); break; case "coince": this.son("ab_coince", 0.75, 0.9 + 0.2 * random(), cote), this.tape(i, "toc"); break; case "cede": this.son("ab_cede", 0.9, 1, cote), this.tape(i, "toc"); break;
      case "vide": if (random() < 0.62) { const l = VIDES.map((_, k) => k).filter((k) => !this.pris.has(`v${k}`)), k = l[floor(random() * l.length)] ?? 0; this.pris.add(`v${k}`), this.crie(i, VIDES[k], "#ffe9b0"); } break;
      case "prend": this.son("pop", 0.55, 0.9 + random() * 0.3, cote), q.k === "chat" && this.son("chat", 0.6, 1, cote), this.tape(i, "oui"); break; case "lourd": this.dV[i] = t, this.son("couac", 0.35, 1, cote), this.crie(i, "Trop lourd. Videz-vous.", "#ffcf3f"); break;
      case "lance": this.son("whoosh", 0.45, 1.2, cote); break; case "attrape": this.son("pop", 0.7, 1.4, cote), this.tape(i, "oui"), this.crie(i, "Attrapé !", "#7dffb0"); break; case "tombe": this.bruit("pose", q, 0.6); break;
      case "depose": this.son("trou_choc", 0.7, 0.9 + random() * 0.3, cote, 0.32); { const k = f.sauves.length; this.crie(i, `${k} au fond`, "#7dffb0"); } break; case "saute": this.son("ab_saute", 0.9, 1, cote), this.tape(i, "oui"); break;
      case "refus": { const l = REFUS[q.k!], o = l[(q.n ?? 0) % l.length]; this.crie(i, o, "#fff"), this.parle(`${q.k === "marcel" ? "min_refus" : q.k === "mamie" ? "mamie_min" : "kevin_min"}` as Occasion); break; } case "hote": this.crie(i, OUI[q.k!]), q.k === "mamie" ? this.son("mamie_hop", 0.6, 1, cote) : this.son("pop", 0.5, 0.8, cote), this.tape(i, "oui"); break; case "lache": this.crie(i, "Vous avez lâché sa main.", "#ff9ab8"), this.son("couac", 0.4, 0.8, cote); break;
      case "main": this.tape(i, "toc"); if (q.k === "attrape") this.son("ab_attrape", 1, 1, cote); else this.son("ab_secoue", 0.6, 0.9 + 0.3 * random(), cote); break; case "libre": this.son("ab_cede", 0.7, 1.2, cote), this.crie(i, "Il a gardé votre montre."), this.tape(i, "oui"); break;
      case "occupe": this.son("ab_occupe", 1, 1, cote), this.tape(i, "toc"), this.crie(i, "« Occupé. »"), setTimeout(() => this.parle("pyjama_occupe"), 420); break; case "crevettes": this.son("ab_crevettes", 0.95, 1, cote), this.tape(i, "toc"); break; case "chat": this.son("ab_chat", 0.95, 1, cote), this.tape(i, "toc"); break;
      case "telephone": this.bruit("telephone_vieux", q, 0.9); break; case "tele": this.bruit("ab_tele", q, 0.9); break; case "frappe": this.bruit("toque_vite", q, 1.1, 0.8); break; case "bascule": this.bruit("ab_grince", q, 0.6, 0.6); break; case "silhouette": this.son("ab_presence", 0.5, 1, cote); break; case "ombre": this.son("ab_presence", 0.75, 0.85, cote), this.tape(i, "toc"); break;
      case "voit": this.son("ab_dame_voit", 0.95, 1, cote), this.tape(i, "toc"), this.crie(i, "« Coucou. »", "#ff9ab8"); break; case "emprunte": this.son("ab_emprunte", 1, 1, cote), this.tape(i, "toc"), this.crie(i, q.k ? "« Je vous le rends demain. »" : "« Vous n’avez rien ? Je repasse. »", "#ff9ab8"), setTimeout(() => this.parle(q.k ? "voisine_prend" : "voisine_rien"), 700); break;
      case "calme": this.crie(i, "Pas encore. Tout va bien."); break; case "fin": if (!q.k) this.silence(), this.son("ab_silence", 0.8), tous(), gens.forEach((k) => f.gens[k].dedans || this.crie(k, "La trappe se ferme !", "#ff3f5f")); else this.silence(); break;
    }
  }
  dessine(g: G) {
    const { f, j } = this, t = j.temps, d = this.pl.bat(t); if (d && this.pl.E && !this.pl.E.perdu) this.L.peint(t, d, this.seul === null ? undefined : [this.seul]); this.tremble = max(0, this.tremble - 0.02); this.pl.colle(g); if (!this.court && f.t < 0) return; const l = this.seul === null ? f.gens : [f.gens[this.seul]], ca = partage(l.length), n = l.length;
    l.forEach((q, i) => this.marge(g, q, q.i, ca[i], t)); if (n > 1) (g.fillStyle = "#07040c"), g.fillRect(797, 0, 6, 900), n > 2 && g.fillRect(0, 447, 1600, 6);
    // The clock everybody looks at.
    if (f.t >= 0 && !f.fini) { const s = f.retour ? Math.ceil(f.reste) : f.t < MINUTE ? Math.ceil(f.reste) : max(0, Math.ceil(FERME - (f.t - MINUTE))), r = s <= 10 || (!f.retour && f.t >= MINUTE), k = r ? 1 + 0.22 * (1 - ((f.t * 1) % 1)) : 1; g.save(), g.translate(800, 74), g.scale(k, k), g.rotate(r ? 0.03 * sin(t * 30) : 0), box(g, -80, -52, 160, 104, 16), plein(g, r ? "#e0203a" : "#14081e", 7), write(g, String(s), 0, 6, { size: 86, color: "#fffdf6" }), g.restore(); if (f.retour) write(g, "d’air", 800, 158, { size: 32, color: "#fff", shade: ENCRE }); else if (f.t >= MINUTE) write(g, "Elle se ferme", 800, 158, { size: 36, color: "#ff5d73", shade: ENCRE }); }
  }
  private marge(g: G, q: Fouilleur, i: number, c: readonly number[], t: number) {
    const [x, y, w, h] = [c[0] * 1600, c[1] * 900, c[2] * 1600, c[3] * 900], m = x + w / 2, bas = y + h - 28, d = this.dits[i], u = t - d.de; if (this.noms) { g.font = "400 30px Shrikhand, serif"; const W = g.measureText(this.noms[q.i]).width + 40, X = x > 0 ? x + w - W - 16 : x + 16; box(g, X, y + 14, W, 46, 12), plein(g, TEINTES[q.i], 4), write(g, this.noms[q.i], X + 20, y + 39, { size: 30, align: "left", color: "#fffdf6", shade: ENCRE }); } if (q.dedans) return; const poids = this.f.poids(q); for (let k = 0; k < 4; k++) box(g, m - 66 + k * 34, bas - 4, 28, 14, 6), plein(g, k < poids ? TEINTES[i] : "rgba(12,6,20,.55)", 3.5);
    if (u < 1.9 && d.s) { const k = back(min(1, u * 5)), a = clamp((1.9 - u) * 3); g.save(), (g.globalAlpha = a), (g.font = `760 34px ${TEXTE}`); const W = min(w - 40, g.measureText(d.s).width + 56); g.translate(m, bas - 60), g.scale(k, k), box(g, -W / 2, -31, W, 62, 14), (g.fillStyle = "rgba(12,6,20,.82)"), g.fill(), write(g, d.s, 0, 2, { size: 34, w: W - 34, rows: 1, color: d.c, family: TEXTE, weight: 760 }), g.restore(); }
    // The first few times: which way it opens.
    else if (q.vise?.t === "case" && this.gestes[i] < 4 && !q.tire) { const [dx, dy] = FLECHE[this.f.plan.contenants[q.vise.c].cases[q.vise.k].geste], z = 12 * sin(t * 6); g.save(), g.translate(m + dx * z, bas - 80 + dy * z), g.rotate(atan2(dy, dx)), g.beginPath(), g.moveTo(34, 0), g.lineTo(0, -28), g.lineTo(0, -11), g.lineTo(-30, -11), g.lineTo(-30, 11), g.lineTo(0, 11), g.lineTo(0, 28), g.closePath(), plein(g, "#ffcf3f", 6), g.restore(); }
    if (q.vise?.t === "trappe" && u >= 1.9) write(g, q.charge.length || q.tient >= 0 ? "Jetez tout" : "Sautez", m, bas - 56, { size: 40, color: "#fff", shade: ENCRE }); if (q.prise > 0) write(g, "Secouez !", m + 8 * sin(t * 40), y + h * 0.3, { size: 76, color: "#fff", shade: "#c0142e" });
  }
}
