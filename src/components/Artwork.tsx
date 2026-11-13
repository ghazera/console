import { Atmosphere } from "./Atmosphere";
import { useEffect, useState } from "react";
import { CoverFallback } from "./CoverFallback";
import { assetUrl } from "../cover";

export function Artwork({
  src,
  title,
  className = "",
  eager = false,
}: {
  src: string | null;
  title: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const url = assetUrl(src);
  return (
    <div className={`artwork ${className}`}>
      <CoverFallback title={title} />
      {url && failed !== url && (
        <img
          src={url}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setFailed(url)}
        />
      )}
    </div>
  );
}
/** Retain the last decoded image until its replacement is ready. Never stretch a portrait cover. */
export function CinematicArt({
  src,
  fallback,
}: {
  src: string | null;
  fallback?: { src: string | null; title: string };
}) {
  const [layers, setLayers] = useState<{
    current: string | null;
    previous: string | null;
  }>({ current: null, previous: null });
  useEffect(() => {
    if (!src) return;
    const url = assetUrl(src);
    if (!url) return;
    let alive = true;
    const img = new Image();
    img.src = url;
    img
      .decode()
      .then(() => {
        if (alive)
          setLayers((old) =>
            old.current === url ? old : { current: url, previous: old.current },
          );
      })
      .catch(() => {
        if (alive)
          setLayers((old) => ({ current: null, previous: old.current }));
      });
    return () => {
      alive = false;
    };
  }, [src]);
  return (
    <div className="cinematic-art" aria-hidden="true">
      {fallback && (!src || !layers.current) && (
        <Atmosphere title={fallback.title} />
      )}
      {src && layers.previous && (
        <img className="art-previous" src={layers.previous} alt="" />
      )}
      {src && layers.current && (
        <img
          key={layers.current}
          className="art-current"
          src={layers.current}
          alt=""
        />
      )}
      <div className="cinematic-shade" />
      {fallback && (!src || !layers.current) && (
        <div className="hero-portrait">
          <Artwork src={fallback.src} title={fallback.title} eager />
        </div>
      )}
    </div>
  );
}
