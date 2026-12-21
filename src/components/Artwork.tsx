import { scenery } from "./landscape";
import { Atmosphere } from "./Atmosphere";
import { useEffect, useState, useMemo, type ReactNode } from "react";
import { CoverFallback } from "./CoverFallback";
import { assetUrl } from "../cover";
import { preloadArtwork } from "../artworkCache";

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
/** Two bounded image planes; only the latest selection may publish a decoded image. */
export function CinematicArt({
  src,
  fallback,
  title,
  children,
}: {
  title?: string;
  children?: ReactNode;
  src: string | null;
  fallback?: { src: string | null; title: string };
}) {
  const [layers, setLayers] = useState<{
    request: string | null;
    current: string | null;
    previous: string | null;
  }>({ request: src, current: null, previous: null });
  // Clear stale artwork synchronously on selection, including missing sources.
  if (layers.request !== src) {
    setLayers({ request: src, current: null, previous: layers.current });
  }
  useEffect(() => {
    let alive = true;
    if (src)
      void preloadArtwork(src)
        .then((url) => {
          if (alive) setLayers((old) => ({ ...old, current: url }));
        })
        .catch(() => {
          /* The atmospheric fallback is already visible. */
        });
    const retire = setTimeout(() => {
      if (alive)
        setLayers((old) => (old.previous ? { ...old, previous: null } : old));
    }, 450);
    return () => {
      alive = false;
      clearTimeout(retire);
    };
  }, [src]);
  const scene = title ?? fallback?.title;
  const backgroundImage = useMemo(
    () => (scene ? scenery(scene, true) : undefined),
    [scene],
  );
  const available = layers.request === src && !!layers.current;
  return (
    <div
      className="cinematic-art"
      data-art-ready={available}
      aria-hidden="true"
    >
      <div className="fallback-plane">
        {scene ? (
          <div className="cinema-scenery" style={{ backgroundImage }} />
        ) : (
          <Atmosphere />
        )}
      </div>
      {layers.previous && (
        <img
          key={`out-${layers.previous}`}
          className="art-previous"
          src={layers.previous}
          alt=""
        />
      )}
      {available && (
        <img
          key={layers.current}
          className="art-current"
          src={layers.current!}
          alt=""
        />
      )}
      {children}
      <div className="cinematic-shade" />
      {fallback && (
        <div className="portrait-stage" data-cover={!!fallback.src}>
          <div className="portrait-ground" />
          <div className="hero-portrait" key={fallback.title}>
            <Artwork src={fallback.src} title={fallback.title} eager />
          </div>
        </div>
      )}
    </div>
  );
}
