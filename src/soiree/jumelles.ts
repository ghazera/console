// Looking for somebody in a crowd, with one finger.
import { dessous } from "./foule";
import { Peintre } from "./foule-dessin";
import type { Look } from "./garde-robe";
import { ou } from "./jouets";
import type { Main } from "./mallette";
import { surZone } from "./manettes";
import { disc, sin, write } from "./pinceau";
import { tete } from "./tetes";
import type { Vue } from "./vues";

type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
export function foule(k: Main, v: Dit<"foule">) {
  const de = performance.now(), p = new Peintre({ ...v, looks: v.looks as Look["l"][] }), n = v.porte.length;
  let gele = -9, rate = -1, vu = 0;
  const quand = () => (performance.now() - de) / 1000;
  const z = k.el("div", { class: "pave foule" }, k.toile((g, w, h) => {
    const t = quand(), f = t - gele;
    p.draw(g, w, h, t, { aide: v.aide ? 1 : 0, vu: vu ? Math.min(1, (t - vu) * 4) : 0, rate, rateDe: f });
    if (f < 1.6) {
      // Wrong one: the finger has to think about it.
      g.fillStyle = `rgba(200,20,60,${0.42 * (1 - f / 1.6)})`, g.fillRect(0, 0, w, h), write(g, "Pas lui !", w / 2, h / 2, { size: w * 0.17 * (1 + 0.1 * sin(f * 20)), color: "#fff", shade: "rgba(0,0,0,.6)" });
      g.strokeStyle = "#fff", (g.lineWidth = 8), g.beginPath(), g.arc(w / 2, h / 2 + w * 0.17, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f / 1.6)), g.stroke();
    }
  }, true));
  surZone(k, z, { bas: (e) => {
    const t = quand();
    if (vu || t - gele < 1.6) return;
    const [x, y, w, h] = ou(z, e), i = dessous(v.motif, x, y, n, t, w, h, v.seed);
    if (i < 0) return;
    if (i === v.ou) (vu = t), k.vibre([40, 30, 90]), k.bip(880, 0.18, "triangle", 1320);
    else (gele = t), (rate = i), k.vibre(160), k.bip(150, 0.25, "square", 80);
    k.dis({ r: "attrape", i, ms: Math.round(t * 1000) });
  } });
  k.suivre((x) => x.t === "foule" && x.seed === v.seed && (v = x));
  // The face one is looking for stays at hand.
  const modele = v.modele && k.el("div", { class: "modele" }, k.toile((g, w, h) => (disc(g, w / 2, h / 2, 1), tete(g, v.qui, w / 2, h * 0.56, h * 0.3, { t: 1, joie: 0.3, essai: { l: v.looks[0] as Look["l"] } }))), k.el("h2", {}, v.dit));
  return [modele || k.el("h2", { class: "centre" }, v.dit), z];
}
