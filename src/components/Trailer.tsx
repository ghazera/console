import { useRef, useState } from "react";
import { toast } from "../toast";

/** Native video controls remain available; these buttons also work through the shared nav bus. */
export function Trailer({
  src,
  poster,
  title,
}: {
  src: string;
  poster?: string;
  title: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const seek = (delta: number) => {
    const el = video.current;
    if (!el) return;
    if (!el.seekable.length || el.seekable.end(el.seekable.length - 1) <= 0) {
      toast.show(
        "Le déplacement dans cette vidéo n’est pas encore disponible.",
      );
      return;
    }
    el.currentTime = Math.min(
      el.seekable.end(el.seekable.length - 1),
      Math.max(el.seekable.start(0), el.currentTime + delta),
    );
  };
  return (
    <div className="trailer-player">
      <video
        ref={video}
        className="game-trailer"
        src={src}
        controls
        preload="none"
        poster={poster}
        aria-label={`Bande-annonce de ${title}`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onVolumeChange={() =>
          setVolume(video.current?.muted ? 0 : (video.current?.volume ?? 1))
        }
      />
      <div
        className="trailer-controls"
        aria-label="Commandes de la bande-annonce"
      >
        <button
          className="btn secondary"
          onClick={() => {
            const el = video.current;
            if (!el) return;
            if (!el.paused) el.pause();
            else
              void el
                .play()
                .catch(() =>
                  toast.error(
                    "La bande-annonce n’est pas disponible ou sa lecture est bloquée.",
                  ),
                );
          }}
        >
          {playing ? "Pause" : "Lire la bande-annonce"}
        </button>
        <button
          className="btn"
          aria-label="Reculer de 10 secondes"
          onClick={() => seek(-10)}
        >
          −10 s
        </button>
        <button
          className="btn"
          aria-label="Avancer de 10 secondes"
          onClick={() => seek(10)}
        >
          +10 s
        </button>
        <button
          className="btn"
          aria-label={`Volume de la bande-annonce : ${Math.round(volume * 100)} %`}
          onClick={() => {
            if (video.current) {
              video.current.muted = false;
              video.current.volume =
                volume >= 1 ? 0 : Math.min(1, volume + 0.25);
            }
          }}
        >
          Son {Math.round(volume * 100)} %
        </button>
        <button
          className="btn"
          onClick={() =>
            video.current
              ?.requestFullscreen()
              .catch(() => toast.error("Le plein écran n’est pas disponible."))
          }
        >
          Plein écran
        </button>
      </div>
    </div>
  );
}
