import { useEffect, useRef, useState } from "react";
import film from "../../docs/media/intro-signal.mp4";
import lightFilm from "../assets/intro-signal-30.mp4";
import stillImage from "../../docs/media/intro-signal.webp";
import score from "../../docs/media/intro-signal.m4a";
import { bootScore } from "../bootScore";

export function BootCinematic({
  started,
  still,
  playing,
  volume,
}: {
  started: number;
  still: boolean;
  playing: boolean;
  volume: number;
}) {
  const [videoFailed, setVideoFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const soundOnly = still || videoFailed;
  const [source, setSource] = useState<string | null>(() => {
    const pixels =
      window.innerWidth * window.innerHeight * window.devicePixelRatio ** 2;
    return pixels > 2560 * 1440 ? null : film;
  });
  useEffect(() => {
    if (source || soundOnly || !playing) return;
    let active = true;
    const choose = (url: string) => {
      if (active) {
        active = false;
        setSource(url);
      }
    };
    const timeout = setTimeout(() => choose(lightFilm), 150);
    if (navigator.mediaCapabilities?.decodingInfo) {
      void navigator.mediaCapabilities
        .decodingInfo({
          type: "file",
          video: {
            contentType: 'video/mp4; codecs="avc1.64002a"',
            width: 1920,
            height: 1080,
            framerate: 60,
            bitrate: 14000000,
          },
        })
        .then((info) =>
          choose(
            info.supported && info.smooth && info.powerEfficient
              ? film
              : lightFilm,
          ),
        )
        .catch(() => choose(lightFilm));
    } else choose(lightFilm);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [source, soundOnly, playing]);
  const hasMedia = playing && (soundOnly ? volume > 0 : !!source);
  useEffect(() => {
    const media = video.current ?? audio.current;
    if (!media || !hasMedia) return;
    let active = true;
    const elapsed = () => Math.max(0, (performance.now() - started) / 1000);
    const sync = () => {
      const t = elapsed();
      if (
        media.readyState >= 1 &&
        t < bootScore.duration &&
        Math.abs(t - media.currentTime) > 0.18
      )
        media.currentTime = t;
    };
    const start = () => {
      if (!active || document.hidden || elapsed() >= bootScore.duration) return;
      sync();
      media.volume = volume;
      media.muted = volume === 0;
      void media.play().catch((error: DOMException) => {
        if (!active || error.name !== "NotAllowedError" || document.hidden)
          return;
        media.muted = true;
        void media.play().catch(() => {});
      });
    };
    const unlock = () => {
      if (volume > 0 && (media.muted || media.paused)) start();
    };
    const visibility = () => {
      if (document.hidden) media.pause();
      else start();
    };
    // WebViews may pause a silently autoplaying film when unmuted before a gesture.
    const paused = () => {
      if (
        active &&
        !document.hidden &&
        media.paused &&
        !media.ended &&
        !media.muted &&
        elapsed() < bootScore.duration
      ) {
        media.muted = true;
        void media.play().catch(() => {});
      }
    };
    media.addEventListener("loadedmetadata", sync);
    media.addEventListener("pause", paused);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("pointerdown", unlock, true);
    start();
    return () => {
      active = false;
      media.removeEventListener("loadedmetadata", sync);
      media.removeEventListener("pause", paused);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("pointerdown", unlock, true);
      media.pause();
    };
  }, [hasMedia, soundOnly, started, volume]);
  return (
    <div className="boot-cinematic" aria-hidden="true">
      {playing && !soundOnly ? (
        <video
          ref={video}
          className="boot-film"
          src={source ?? undefined}
          playsInline
          preload="auto"
          disablePictureInPicture
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <img className="boot-still" src={stillImage} alt="" />
      )}
      {soundOnly && hasMedia && (
        <audio ref={audio} src={score} preload="auto" />
      )}
    </div>
  );
}
