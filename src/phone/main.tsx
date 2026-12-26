import { createRoot } from "react-dom/client";
import { touch } from "../originals/common/touch";
import "../index.css";
import "./phone.css";
import Phone from "./Phone";

// Before anything is drawn: the game asks this to know where it is.
touch.on = true;
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  void navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then((r) => {
    // Once everything has come, the files of older versions can go.
    setTimeout(() => {
      const used = performance.getEntriesByType("resource").map((e) => e.name).filter((n) => n.includes("/assets/"));
      if (used.some((n) => /models/.test(n))) r.active?.postMessage({ keep: used });
    }, 60000);
  }).catch(() => {});
}
createRoot(document.getElementById("root")!).render(<Phone />);
