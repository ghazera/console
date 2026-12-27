// Writing nonsense with one thumb.
import { contient } from "./gouts";
import type { Main } from "./mallette";
import type { Vue } from "./vues";

type Dit<T extends Vue["t"]> = Extract<Vue, { t: T }>;
export function vanne(k: Main, v: Dit<"vanne">) {
  const { el } = k, compte = el("small", { class: "compte" }, `${v.max}`), t = el("textarea", { maxlength: v.max, rows: 2, placeholder: v.exemple ? `Exemple : ${v.exemple}` : "Une bêtise…", enterkeyhint: "send" }) as HTMLTextAreaElement;
  const mot = v.impose ? el("b", { class: "impose" }, `« ${v.impose} » : +1`) : null;
  const suit = () => ((compte.textContent = `${v.max - t.value.length}`), mot?.classList.toggle("oui", contient(t.value, v.impose)));
  const envoie = () => t.value.trim() && (t.blur(), k.dis({ r: "ecrit", mot: t.value }));
  t.addEventListener("input", suit);
  t.addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), envoie()));
  return [
    v.de && el("small", { class: "de" }, v.de),
    el("h2", { class: v.dit.length > 44 ? "long" : "" }, v.dit),
    mot,
    el("div", { class: "plume" }, t, compte),
    el("button", { class: "gros rose", onclick: envoie }, "Envoyer"),
    // It is worth less, but it is worth something.
    el("button", { class: "petit", onclick: () => ((t.value = v.bouee), suit(), k.vibre(20)) }, v.idee ?? "Une idée ? (demi-tarif)"),
  ].filter(Boolean) as HTMLElement[];
}
