import { useEffect, useState } from "react";
import { useSystem } from "./journal";
import { toast } from "./toast";
export function mediaFile(key: string, file?: File | null) {
  return new Promise<File | undefined>((resolve, reject) => {
    const request = indexedDB.open("xeeron.scenes", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result,
        tx = db.transaction(
          "files",
          file === undefined ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("files");
      const result =
        file === undefined
          ? store.get(key)
          : file
            ? store.put(file, key)
            : store.delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve(result.result as File);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export function useMedia(kind: "wallpaper" | "video") {
  const active = useSystem()[kind];
  const [src, set] = useState<string>();
  useEffect(() => {
    if (!active) return;
    let url = "",
      live = true;
    function load() {
      void mediaFile(kind)
        .then((file) => {
          if (file && live) {
            URL.revokeObjectURL(url);
            url = URL.createObjectURL(file);
            set(url);
          }
        })
        .catch(() => toast.error("Média local indisponible"));
    }
    load();
    window.addEventListener("xeeron:media", load);
    return () => {
      live = false;
      URL.revokeObjectURL(url);
      window.removeEventListener("xeeron:media", load);
    };
  }, [active, kind]);
  return active ? src : undefined;
}
