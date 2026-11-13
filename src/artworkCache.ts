import { assetUrl } from "./cover";

// Share decoded panoramas between the hero and its immediate neighbours.
// Keep original URLs and native asset conversion; do not refetch failed URLs on every focus.
const decoded = new Map<string, { promise: Promise<string>; at: number }>();
export function preloadArtwork(src: string | null): Promise<string> {
  const url = assetUrl(src);
  if (!url) return Promise.reject(new Error("No artwork"));
  const cached = decoded.get(url);
  if (cached && Date.now() - cached.at < 60000) return cached.promise;
  const img = new Image();
  img.src = url;
  const promise = img.decode().then(() => url);
  decoded.set(url, { promise, at: Date.now() });
  if (decoded.size > 16) decoded.delete(decoded.keys().next().value!);
  return promise;
}
