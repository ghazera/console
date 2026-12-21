import { useEffect, useRef, useState } from "react";
import { api, isTauri } from "../api";
import { steamArt, steamId } from "../catalog";
import { assetUrl } from "../cover";
import type { Game } from "../types";
import { usePreferences } from "../preferences";

export function GameHeading({
  game,
  home = false,
}: {
  game: Game;
  home?: boolean;
}) {
  const id = steamId(game),
    root = steamArt(game);
  const [logo, setLogo] = useState<{ id: number; url: string }>();
  useEffect(() => {
    if (!id || !root) return;
    let live = true,
      blob = "";
    const timer = setTimeout(async () => {
      if (isTauri) {
        const bytes = await api.steamHeader(id, true).catch(() => null);
        if (!live) return;
        if (bytes?.byteLength)
          blob = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
      }
      const url = blob || root + "logo.png";
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        if (live) setLogo({ id, url });
      } catch {
        /* Keep the title if the publisher has no logo. */
      }
    }, 150);
    return () => {
      live = false;
      clearTimeout(timer);
      if (blob) URL.revokeObjectURL(blob);
    };
  }, [id, root]);
  const url = logo?.id === id ? logo.url : null;
  return (
    <h1 className={home ? "home-title" : "detail-title"} data-logo={!!url}>
      <span>{game.title}</span>
      {url && <img src={url} alt="" draggable={false} />}
    </h1>
  );
}

// Muted previews must never compete with the soundtrack, dialogs or sleep.
export function Preview({ game, allowed }: { game: Game; allowed: boolean }) {
  const { effects, reducedMotion, previews } = usePreferences();
  const el = useRef<HTMLVideoElement>(null);
  const src = assetUrl(game.trailer);
  const [visible, show] = useState(false);
  const enabled = allowed && src && effects && !reducedMotion && previews;
  useEffect(() => {
    const video = el.current;
    if (!video || !enabled) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0,
      active = false;
    const stop = () => {
      clearTimeout(timer);
      active = false;
      video.pause();
      show(false);
    };
    const check = () => {
      if (
        media.matches ||
        document.hidden ||
        document.querySelector(
          "[role=dialog],.boot,html[data-gaming=true],html[data-external-media=true],html[data-saver=entering],html[data-saver=sleeping]",
        ) ||
        !video.getBoundingClientRect().height ||
        video.getBoundingClientRect().bottom < innerHeight * 0.28
      ) {
        stop();
        return;
      }
      if (active) return;
      active = true;
      timer = window.setTimeout(() => {
        video.muted = true;
        if (!video.src) video.src = src;
        void video.play().catch(() => show(false));
      }, 4800);
    };
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-gaming", "data-saver", "data-external-media"],
    });
    document.addEventListener("visibilitychange", check);
    document.addEventListener("scroll", check, true);
    media.addEventListener("change", check);
    check();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", check);
      document.removeEventListener("scroll", check, true);
      media.removeEventListener("change", check);
      stop();
      video.removeAttribute("src");
      video.load();
    };
  }, [src, enabled]);
  return enabled ? (
    <video
      className="cinema-preview"
      aria-hidden="true"
      muted
      playsInline
      disablePictureInPicture
      ref={el}
      data-show={visible}
      onPlaying={() => show(true)}
      onEnded={() => show(false)}
      onError={() => show(false)}
    />
  ) : null;
}
