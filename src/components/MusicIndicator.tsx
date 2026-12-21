import { useEffect, useState } from "react";
import { preferences, usePreferences } from "../preferences";
import { Xeeron } from "./Xeeron";
import { usePlaying } from "../musicLibrary";
import { toast } from "../toast";

export function MusicIndicator({ showLabel = false }: { showLabel?: boolean }) {
  const prefs = usePreferences();
  const track = usePlaying();
  const [audible, setAudible] = useState(false);
  useEffect(() => {
    const sync = () => {
      const audio = document.querySelector<HTMLAudioElement>(
        "audio[data-homeconsole-music]",
      );
      setAudible(
        !!audio &&
          !audio.paused &&
          !audio.ended &&
          !audio.error &&
          !audio.muted &&
          audio.volume > 0.001,
      );
    };
    sync();
    const onMedia = (event: Event) => {
      if (
        (event.target as HTMLElement).matches?.("audio[data-homeconsole-music]")
      )
        sync();
    };
    const events = [
      "playing",
      "pause",
      "ended",
      "volumechange",
      "error",
      "emptied",
    ];
    events.forEach((event) => document.addEventListener(event, onMedia, true));
    return () =>
      events.forEach((event) =>
        document.removeEventListener(event, onMedia, true),
      );
  }, []);
  const label = prefs.musicEnabled
    ? "Désactiver la musique"
    : "Activer la musique";
  return (
    <button
      className="music-indicator"
      data-audible={audible}
      aria-label={label}
      aria-pressed={prefs.musicEnabled}
      title={`${audible ? "Musique en lecture" : "Musique silencieuse"} · ${label}`}
      onClick={() => {
        try {
          preferences.set({ musicEnabled: !prefs.musicEnabled });
        } catch {
          toast.error("Le réglage musical n’a pas pu être enregistré.");
        }
      }}
    >
      {showLabel && <span className="track-art"><Xeeron symbolOnly /></span>}
      <span className="music-meter" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      {showLabel && (
        <span>
          Musique <small className="track-label">{!prefs.musicEnabled ? "Désactivée" : audible && track ? track.title : "Activée"}</small>
        </span>
      )}
    </button>
  );
}
