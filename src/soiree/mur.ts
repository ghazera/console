// The page the projector opens. It holds the whole evening; the phones only ask and answer.
import "@fontsource/shrikhand";
import "@fontsource-variable/archivo";
import { Fil, kept, keep, secret } from "./fil";
import { Jeu } from "./jeu";
import { Soiree } from "./meneur";
import { box, font, TEXTE, write } from "./pinceau";

const canvas = document.getElementById("mur") as HTMLCanvasElement;
/** The room survives a reload, and a browser that falls asleep. */
const salle = kept("soiree.salle", () => secret(10)) ?? secret(10), cle = kept("soiree.cle", () => secret(24)) ?? secret(24);
let fil: Fil | null = null, open = false, refused = 0, loaded = 0;
const jeu = new Jeu(canvas, (lettre, text) => fil?.say(`${lettre}|${text}`));
const soiree = new Soiree(jeu, `${location.origin}/soiree/t#${salle}`);
fil = new Fil(`salle=${salle}&cle=${cle}`, (m) => {
  const cut = m.indexOf("|"), who = m.slice(0, cut), text = m.slice(cut + 1);
  if (who !== "!") soiree.recoit(who, text);
  else if (text[0] === "+") soiree.arrive(text.slice(1));
  else soiree.part(text.slice(1));
}, (on, code) => {
  open = on;
  if (on) refused = 0;
  else {
    refused = code;
    // While the thread is cut, nobody is there: the show waits.
    jeu.tels.forEach((t) => (t.la = false));
    if (code === 4403) keep("soiree.salle", null);
  }
});
// Any key of the remote, any click: the browser then lets Marcel speak.
for (const kind of ["keydown", "pointerdown", "click"]) addEventListener(kind, () => jeu.sono.start());
jeu.sono.start();
void jeu.sono.charge((x) => (loaded = x)).then(() => (loaded = 1), () => (loaded = -1));
const wake = () => !document.hidden && void (navigator as { wakeLock?: { request(k: "screen"): Promise<unknown> } }).wakeLock?.request("screen").catch(() => 0);
document.addEventListener("visibilitychange", wake);
wake();
jeu.enPlus = (g) => {
  const say = !open ? (refused === 4409 ? "Ouvert sur un autre écran" : refused === 4403 ? "Rechargez la page" : "Connexion…") : loaded < 0 ? "Les sons n’ont pas pu être chargés" : loaded < 1 ? `Marcel s’échauffe la voix… ${Math.round(loaded * 100)} %` : !jeu.sono.entend ? "Appuyez sur OK pour le son" : "";
  if (!say) return;
  font(g, 26, TEXTE, 650);
  const w = g.measureText(say).width + 48;
  g.fillStyle = "rgba(0,0,0,.62)";
  box(g, 800 - w / 2, 18, w, 50, 25);
  g.fill();
  write(g, say, 800, 44, { size: 26, family: TEXTE, weight: 650, color: "#fff" });
};
let last = performance.now();
const loop = (now: number) => {
  requestAnimationFrame(loop);
  const ms = now - last;
  last = now;
  jeu.tic(Math.min(0.25, ms / 1000));
  // A tab that was away is not a slow one.
  if (ms < 400) jeu.scene.watch(ms);
};
void Promise.all([document.fonts.load("60px Shrikhand"), document.fonts.load(`600 30px ${TEXTE}`)]).catch(() => 0).then(() => {
  requestAnimationFrame(loop);
  void soiree.vit();
});
// For the tests, and for a curious person with a keyboard.
Object.assign(window, { soiree: { jeu, soiree, salle } });
