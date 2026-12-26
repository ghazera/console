// The page for a phone: Monolith alone, and beside it the little that a phone needs.
import { useEffect, useMemo, useRef, useState } from "react";
import { wakeSounds } from "../originals/monolith/audio/sound";
import type { Session } from "../originals/monolith/session";
import Monolith from "../originals/monolith/Monolith";
import { originals } from "../originals";
import { toast } from "../toast";
import { useConsoleInput } from "../useConsoleInput";
import { Gauge, type Report } from "./gauge";

const GRADES: Record<string, string> = { low: "Légère", medium: "Moyenne", high: "Haute", ultra: "Ultra" };
const standing = () => matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || (navigator as { standalone?: boolean }).standalone === true;
const apple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const time = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")}`);
/** What the numbers mean, for somebody who does not read numbers. */
const verdict = (r: Report) => (r.played < 20 ? "Jouez encore un peu" : r.mean >= 55 && r.low >= 30 ? "Fluide" : r.mean >= 40 ? "Correct" : r.mean >= 27 ? "Un peu lent" : "Trop lent");
const rows = (r: Report): [string, string][] => [
  ["Images par seconde", `${r.mean}`], ["Pires moments", `${r.low}`], ["Accrocs par minute", `${r.late}`], ["Temps joué", time(r.played)], ["Qualité", `${GRADES[r.grade] ?? "?"}, ${r.width} × ${r.height}`],
  ["Objets et triangles", `${r.calls}, ${(r.triangles / 1e6).toFixed(2)} M`], ["Téléchargement", time(r.load)], ["Ouverture du monde", time(r.open)],
];
function Sheet({ gauge, close }: { gauge: Gauge; close: () => void }) {
  const [, again] = useState(0), { now, before } = gauge;
  useEffect(() => {
    const t = setInterval(() => again((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const shown = now.played ? now : before, cut = before && !before.ended;
  const words = shown ? [`Monolith, ${verdict(shown)}`, ...rows(shown).map(([k, v]) => `${k} : ${v}`), `Écran : ${innerWidth} × ${innerHeight} × ${devicePixelRatio}, ${standing() ? "icône" : "navigateur"}`, cut ? `Partie précédente coupée après ${time(before.played)}` : "", navigator.userAgent].filter(Boolean).join("\n") : "";
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ text: words });
      else {
        await navigator.clipboard.writeText(words);
        toast.show("Bilan copié");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast.show("Faites plutôt une capture d’écran");
    }
  };
  return (
    <div className="phone-sheet" role="dialog" aria-label="Bilan" onClick={close}>
      <div onClick={(e) => e.stopPropagation()}>
        <h2>{shown ? verdict(shown) : "Rien à mesurer encore"}</h2>
        {cut && <p className="phone-cut">La partie précédente s’est coupée toute seule après {time(before.played)}.</p>}
        {shown && <dl>{rows(shown).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {shown && shown.mean >= 28 && shown.mean <= 31 && shown.low >= 24 && <p>Exactement 30 images : le mode économie d’énergie limite Safari. Coupez-le et réessayez.</p>}
        <footer>{shown && <button onClick={() => void send()}>Envoyer</button>}<button onClick={close}>Fermer</button></footer>
      </div>
    </div>
  );
}
export default function Phone() {
  useConsoleInput();
  const gauge = useMemo(() => new Gauge(), []), [open, setOpen] = useState(false), [live, setLive] = useState(0), [playing, setPlaying] = useState(false), [toasts, setToasts] = useState(toast.current());
  const [tip, setTip] = useState(() => apple && !standing() && !sessionStorage.getItem("monolith.tip")), born = useRef(performance.now()), opening = useRef(0);
  const watch = useMemo(() => (s: Session | null, loaded: boolean) => {
    if (loaded && !gauge.now.load) gauge.now.load = (performance.now() - born.current) / 1000;
    if (s && opening.current) gauge.now.open = (performance.now() - opening.current) / 1000;
    opening.current = 0;
    gauge.session = s;
  }, [gauge]);
  useEffect(() => toast.subscribe(setToasts), []);
  useEffect(() => {
    originals.show("monolith");
    // The ring switch of an iPhone also silences web pages, unless they say that they play.
    const audio = (navigator as { audioSession?: { type: string } }).audioSession;
    if (audio) audio.type = "playback";
    const wake = () => wakeSounds();
    for (const n of ["pointerup", "touchend", "click"]) window.addEventListener(n, wake, true);
    // "Enter" and "Continue" are the only buttons after which the world opens.
    const start = () => void (opening.current ||= performance.now());
    const watcher = new MutationObserver(() => document.querySelector(".mono-at-entering") && start());
    watcher.observe(document.body, { childList: true, subtree: true });
    const seen = () => {
      const on = !!gauge.session?.running;
      setPlaying(on);
      setLive(gauge.live);
    }, timer = setInterval(seen, 500);
    const hide = () => gauge.leave(document.visibilityState === "hidden"), bye = () => gauge.leave(true);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", bye);
    // The screen must not go dark on somebody who plays with a pad.
    let lamp: { release(): Promise<void>; released: boolean } | null = null;
    const light = () => {
      const w = (navigator as { wakeLock?: { request(k: string): Promise<typeof lamp> } }).wakeLock;
      if (w && document.visibilityState === "visible" && (!lamp || lamp.released)) w.request("screen").then((l) => (lamp = l), () => {});
    };
    window.addEventListener("pointerup", light);
    return () => {
      for (const n of ["pointerup", "touchend", "click"]) window.removeEventListener(n, wake, true);
      watcher.disconnect();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", bye);
      window.removeEventListener("pointerup", light);
      void lamp?.release().catch(() => {});
      gauge.dispose();
    };
  }, [gauge]);
  const skip = () => {
    setTip(false);
    sessionStorage.setItem("monolith.tip", "1");
  };
  return (
    <>
      <Monolith soundEnabled phone watch={watch} />
      {!open && <button className="phone-rate" data-playing={playing || undefined} data-slow={(playing && live > 0 && live < 27) || undefined} aria-label="Bilan de fluidité" onClick={() => setOpen(true)}>{playing && live ? live : "Bilan"}</button>}
      {tip && !playing && (
        <div className="phone-tip" role="note">
          <p>En plein écran : <b>Partager</b> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5V21h14V10.500h-2" /></svg>, puis <b>Sur l’écran d’accueil</b>.</p>
          <button aria-label="Fermer" onClick={skip}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
        </div>
      )}
      {open && <Sheet gauge={gauge} close={() => setOpen(false)} />}
      <div className="phone-toasts" role="status">{toasts.map((t) => <p key={t.id} data-kind={t.kind}>{t.msg}</p>)}</div>
      <div className="phone-turn">
        <svg viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="8" width="22" height="42" rx="4" /><path d="M52 40a22 22 0 0 1-12 16M40 49v7.500h7.500" /></svg>
        <p>Tournez le téléphone</p>
        <small>Rien ne bouge ? Le verrouillage de l’orientation est activé.</small>
      </div>
    </>
  );
}
