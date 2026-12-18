import { useEffect, useRef, useState } from "react";
import { api } from "../api";

export function ImportCover({ path, name }: { path: string; name: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const [url, setUrl] = useState("");
  useEffect(() => {
    const id = /^steam:\/\/rungameid\/(\d+)$/.exec(path)?.[1];
    if (!id) return;
    let active = true;
    let objectURL = "";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      api.steamHeader(Number(id)).then(bytes => {
        if (!active || !bytes?.byteLength) return;
        objectURL = URL.createObjectURL(new Blob([bytes], {type:"image/jpeg"}));
        setUrl(objectURL);
      }).catch(() => { /* Keep the landscape when Steam has no readable cache. */ });
    });
    observer.observe(box.current!);
    return () => {
      active = false;
      observer.disconnect();
      if (objectURL) URL.revokeObjectURL(objectURL);
    };
  }, [path]);

  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return <span aria-hidden="true" ref={box} className="import-cover" data-palette={(hash>>>8)%6} data-view={(hash>>>16)%4}>
    <span className="import-planet" style={{left: (12 + hash%56)+"%"}}/>
    <span className="import-hills" style={{transform: hash%2 ? "scaleX(-1)" : undefined}}/>
    {url && <img src={url} alt="" onError={() => setUrl("")}/>}
  </span>;
}
