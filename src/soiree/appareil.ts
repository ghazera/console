// The photo booth. The eye of the page if it has one; that of the telephone otherwise; an old picture if all else fails.
import { OVALE } from "./corps";
import type { Main } from "./mallette";
import type { Vue } from "./vues";
import { mesure } from "./vision";

type Etat = "demande" | "voit" | "dort" | "sans" | "compte" | "part" | "perdu";
const W = 360, H = 450;
/** A face in an oval. It goes to the wall, and nowhere else. */
export function appareil(k: Main, v: Extract<Vue, { t: "photo" }>, eclair: () => void): (Node | string)[] {
  const { el } = k, film = el("video", { playsinline: true, muted: true, autoplay: true }), chiffre = el("b", {}), ovale = el("i"), cadre = el("div", { class: "cadre" }, film, ovale, chiffre), dit = el("small", { class: "aide" }, "");
  const choix = (props: Record<string, unknown>) => {
    const f = el("input", { type: "file", accept: "image/*", hidden: true, ...props });
    f.addEventListener("change", () => {
      const x = f.files?.[0];
      // The same picture again must count as a picture.
      f.value = "";
      if (!x) return;
      const img = new Image(), url = URL.createObjectURL(x), fin = () => URL.revokeObjectURL(url);
      img.onload = () => (envoie(img, img.naturalWidth, img.naturalHeight, false), fin());
      img.onerror = () => (fin(), va("sans", "Cette image ne passe pas. Une autre ?"));
      img.src = url;
    });
    return f;
  }, prise = choix({ capture: "user" }), album = choix({});
  let etat: Etat = "demande", flux: MediaStream | null = null, fini = false, depuis = performance.now(), dernier: string[] = [];
  film.muted = true;
  Object.assign(ovale.style, { left: `${(OVALE.x - OVALE.rx) * 100}%`, top: `${(OVALE.y - OVALE.ry) * 100}%`, width: `${OVALE.rx * 200}%`, height: `${OVALE.ry * 200}%` });
  const MOTS: Record<Etat, string> = { demande: "Dites oui à la caméra", voit: "Photo !", dort: "Allumer la caméra", sans: "Prendre une photo", compte: "On ne bouge plus", part: "Elle part au mur…", perdu: "Renvoyer" }, bouton = el("button", { class: "gros rose", onclick: () => appuie() }, MOTS.demande), autres = el("div", { class: "rang-petits" }, el("button", { class: "petit", onclick: () => album.click() }, "Depuis mes photos"), el("button", { class: "petit", onclick: () => k.dis({ r: "passe" }) }, "Sans ma tête"));
  const va = (e: Etat, mot = "") => {
    etat = e;
    depuis = performance.now();
    bouton.textContent = MOTS[e];
    bouton.classList.toggle("enfonce", e === "demande" || e === "compte" || e === "part");
    autres.classList.toggle("cache", e === "compte" || e === "part");
    cadre.classList.toggle("vide", e !== "voit" && e !== "compte" && !cadre.querySelector("canvas"));
    dit.textContent = mot;
  };
  const dis = () => dernier.forEach((d, i) => k.dis({ r: "photo", k: i, sur: dernier.length, d, p: v.pose }));
  /** True if there is something to see in it. */
  const envoie = (img: CanvasImageSource, w: number, h: number, miroir: boolean) => {
    const c = el("canvas"), g = c.getContext("2d")!, z = Math.max(W / w, H / h);
    c.width = W;
    c.height = H;
    g.fillStyle = "#000";
    g.fillRect(0, 0, W, H);
    if (miroir) g.translate(W, 0), g.scale(-1, 1);
    if (w && h) g.drawImage(img, (W - w * z) / 2, (H - h * z) / 2, w * z, h * z);
    if (miroir && noire(c)) return false;
    cadre.querySelector("canvas")?.remove();
    cadre.append(c);
    let url = "";
    for (let q = 0.8; q > 0.2 && (!url || url.length > 130000); q -= 0.15) url = c.toDataURL("image/jpeg", q);
    // Measured here, in the picture that goes: the jury gets numbers.
    const mine = mesure.lit(c);
    if (mine) k.dis({ r: "mine", v: mine.v, o: mine.o, p: v.pose });
    dernier = Array.from({ length: Math.ceil(url.length / 45000) }, (_, i) => url.slice(i * 45000, (i + 1) * 45000));
    va("part");
    dis();
    return true;
  };
  const appuie = () => {
    if (etat === "sans") return prise.click();
    if (etat === "perdu") return va("part"), dis();
    // In a tap, a film may always start.
    if (etat === "dort") return void film.play().catch(() => va("sans"));
    if (etat !== "voit") return;
    va("compte");
    let n = 3;
    const pas = () => {
      if (fini || etat !== "compte") return;
      if (n) return void ((chiffre.textContent = String(n--)), k.bip(620, 0.08), setTimeout(pas, 750));
      chiffre.textContent = "";
      eclair();
      k.bip(1500, 0.05, "square");
      if (!envoie(film, film.videoWidth, film.videoHeight, true)) va("sans", "Rien vu, tout noir. Avec l’appareil du téléphone ?");
    };
    pas();
  };
  const ouvre = async () => {
    const m = navigator.mediaDevices as MediaDevices | undefined, demande = (video: MediaTrackConstraints | true) => m!.getUserMedia({ video, audio: false });
    try {
      if (!m?.getUserMedia) throw new Error("no camera");
      const s = await demande({ facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } }).catch((e: DOMException) => (e.name === "OverconstrainedError" ? demande(true) : Promise.reject(e)));
      if (fini) return s.getTracks().forEach((t) => t.stop());
      flux = s;
      film.srcObject = s;
      await film.play().catch(() => 0);
    } catch {
      if (!fini && (etat === "demande" || etat === "dort")) va("sans");
    }
  };
  const id = setInterval(() => {
    const t = performance.now(), piste = flux?.getVideoTracks()[0], vit = !!piste && piste.readyState === "live" && film.videoWidth > 0 && !film.paused;
    if (vit && (etat === "demande" || etat === "dort")) va("voit");
    else if (etat === "voit" && !vit) {
      va("dort");
      // Taken back while the page slept: asked for again.
      if (piste?.readyState === "ended") (flux = null), void ouvre();
    } else if (etat === "demande" && flux && t - depuis > 1500) va("dort");
    else if (etat === "part" && t - depuis > 12000) va("perdu", "Le mur ne l’a pas reçue.");
  }, 200);
  k.fin(() => ((fini = true), clearInterval(id), flux?.getTracks().forEach((t) => t.stop())));
  k.suivre((x) => {
    if (x.t !== "photo") return;
    const autre = x.pose !== v.pose, rate = !!x.encore && x.encore !== v.encore;
    (v = x), (titre.textContent = x.dit);
    if (!autre && !rate) return;
    cadre.querySelector("canvas")?.remove(), (dernier = []);
    va(flux ? "voit" : "sans", autre ? "" : "Ratée. On recommence ?");
  });
  const titre = el("h2", { class: "serre", style: "text-align:center" }, v.dit);
  va("demande");
  void ouvre();
  void mesure.chauffe();
  return [titre, el("div", { class: "milieu" }, cadre), dit, prise, album, bouton, autres];
}
/** A camera that is somebody else's, or asleep, gives a picture all the same: a black one. */
function noire(c: HTMLCanvasElement) {
  const p = document.createElement("canvas"), g = p.getContext("2d")!;
  p.width = p.height = 12;
  g.drawImage(c, 0, 0, 12, 12);
  return Math.max(...g.getImageData(0, 0, 12, 12).data.filter((_, i) => i % 4 < 3)) < 12;
}
