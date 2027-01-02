// The page the projector opens. It holds the whole evening; the phones only ask and answer.
import "@fontsource/shrikhand";
import "@fontsource-variable/archivo";
import { Fil, kept, keep, secret } from "./fil";
import { Jeu } from "./jeu";
import { Lever } from "./lever";
import { MANCHES } from "./manches";
import { decide } from "./maison";
import { quitte } from "./quitte";
import { Soiree } from "./meneur";
import { Cadence, FINESSES, Pas, televiseur } from "./cadence";
import { box, ECONOME, font, TEXTE, write } from "./pinceau";

const canvas = document.getElementById("mur") as HTMLCanvasElement;
/** The room survives a reload, and a browser that falls asleep. */
const salle = kept("soiree.salle", () => secret(10)) ?? secret(10), cle = kept("soiree.cle", () => secret(24)) ?? secret(24);
let fil: Fil | null = null, open = false, refused = 0, entendu = 0, echo = false;
const jeu = new Jeu(canvas, (lettre, text) => fil?.say(`${lettre}|${text}`));
const soiree = new Soiree(jeu, `${location.origin}/soiree/t#${salle}`);
fil = new Fil(`salle=${salle}&cle=${cle}`, (m) => {
  const cut = m.indexOf("|"), who = m.slice(0, cut), text = m.slice(cut + 1);
  entendu = Date.now();
  if (text === "?" && who === "!") echo = true;
  else if (who !== "!") soiree.recoit(who, text);
  else if (text[0] === "+") soiree.arrive(text.slice(1));
  else soiree.part(text.slice(1));
}, (on, code) => {
  open = on;
  if (on) (refused = 0), (entendu = Date.now()), (echo = false);
  else {
    refused = code;
    // While the thread is cut, nobody is there: the show waits.
    jeu.gens.forEach((t) => (t.la = false));
    if (code === 4403) keep("soiree.salle", null);
    // The evening goes on in another window: two of them would sing at the same time.
    if (code === 4409) jeu.sono.dort(true);
  }
});
// The relay answers when it is spoken to: if it does not, the thread is dead and nobody has been told.
setInterval(() => {
  soiree.veille();
  if (!open) return;
  fil?.say("?|");
  if (echo && Date.now() - entendu > 8000) fil?.relance();
}, 1000);
// Any key of the remote, any click: the browser then lets Marcel speak.
for (const kind of ["keydown", "pointerdown", "click"]) addEventListener(kind, () => jeu.sono.start());
jeu.sono.start();
jeu.sono.charge();
/** Every evening starts behind a curtain; the phones do not wait for it. */
const lever = new Lever(jeu.sono, () => !jeu.marcel.occupe && jeu.marcel.fait("salue"));
for (const kind of ["keydown", "pointerdown"]) addEventListener(kind, () => lever.passe());
const wake = () => !document.hidden && void (navigator as { wakeLock?: { request(k: "screen"): Promise<unknown> } }).wakeLock?.request("screen").catch(() => 0);
document.addEventListener("visibilitychange", () => (wake(), refused !== 4409 && jeu.sono.dort(document.hidden)));
wake();
/** What is wrong with the thread, if anything: said here, or by whatever covers this page. */
const souci = () => (!open ? (refused === 4409 ? "Ouvert sur un autre écran" : refused === 4403 ? "Rechargez la page" : "Connexion…") : jeu.sono.arrive.perime || soiree.vieux ? "Nouvelle version : rechargez la page" : "");
soiree.souci = souci;
// A telephone newer than this page: between two evenings, the page goes and fetches itself again, once.
setInterval(() => {
  if (!soiree.vieux || soiree.enJeu || Date.now() - Number(kept("soiree.recharge.mur") ?? 0) < 120000) return;
  keep("soiree.recharge.mur", String(Date.now())), location.reload();
}, 1500);
jeu.enPlus = (g) => {
  if (!lever.fini) lever.draw(g);
  const son = jeu.sono.arrive;
  const say = souci() || (!jeu.sono.entend ? "Appuyez sur OK pour le son" : son.attend ? `${son.rates > 3 ? "Connexion lente…" : "Le son arrive…"} ${Math.floor(son.part * 100)} %` : "");
  if (!say) return;
  // Without that key there is no sound at all: this one is not whispered.
  const muet = say.indexOf("OK") > 0, size = muet ? 32 : 26;
  font(g, size, TEXTE, 650);
  const w = g.measureText(say).width + size * 2;
  g.save();
  g.translate(800, 42);
  if (muet) g.scale(1 + 0.03 * Math.sin(performance.now() / 160), 1 + 0.03 * Math.sin(performance.now() / 160));
  g.fillStyle = muet ? jeu.tons.or : "rgba(0,0,0,.62)";
  box(g, -w / 2, -size, w, size * 2, size);
  g.fill();
  write(g, say, 0, 2, { size, family: TEXTE, weight: 650, color: muet ? "#2b1230" : "#fff" });
  g.restore();
};
// --- As fine as this wall can bear ----------------------------------------------------------------
ECONOME.on = true;
const appris = (): Cadence => {
  try {
    const { r, m, s, le } = JSON.parse(kept("soiree.finesse") ?? "");
    // A browser is updated, a projector is replaced: after a month it is learned again.
    if (Date.now() - le < 30 * 864e5) return new Cadence(r, m, s);
  } catch {
    // Nothing learned yet.
  }
  return new Cadence(televiseur(navigator.userAgent, navigator.hardwareConcurrency) ? 2 : 0);
};
let cadence = appris();
const pas = new Pas(), regle = () => jeu.scene.finesse(FINESSES[cadence.rang], cadence.leger);
regle();
/** One of you says it stutters: lighter at once. Or: as fine as it gets, and it learns again. */
jeu.leger = () => cadence.leger;
jeu.rang = () => cadence.rang;
soiree.image = {
  get legere() {
    return cadence.leger;
  },
  change(legere) {
    cadence = new Cadence(legere ? 3 : 0, false);
    keep("soiree.finesse", JSON.stringify({ r: cadence.rang, m: false, le: Date.now() }));
    regle();
    jeu.gens.forEach((t) => jeu.envoieA(t));
  },
};
let last = performance.now(), impaire = false;
const loop = (now: number) => {
  requestAnimationFrame(loop);
  if (cadence.moitie && (impaire = !impaire)) return;
  const ms = now - last;
  last = now;
  // Before the picture, never after: a canvas that changes size is black until it is painted again.
  // What covers it has a clock of its own.
  if (!jeu.cache && cadence.vu(ms)) keep("soiree.finesse", JSON.stringify({ r: cadence.rang, m: cadence.moitie, s: cadence.plafond, le: Date.now() })), regle();
  jeu.tic(pas.lisse(ms));
};
void Promise.all([document.fonts.load("60px Shrikhand"), document.fonts.load(`600 30px ${TEXTE}`)]).catch(() => 0).then(() => {
  requestAnimationFrame(loop);
  void soiree.vit();
});
// For the tests, and for a curious person with a keyboard.
Object.assign(window, { soiree: { jeu, soiree, salle, manches: MANCHES, quitte, decide, cadence: () => cadence } });
