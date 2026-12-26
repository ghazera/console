// Keeps the heavy files on the phone: the second visit opens at once, even without a network.
// Their names change with their content, so what is kept is never stale.
const KEPT = "monolith";
const heavy = (url) => url.origin === location.origin && url.pathname.includes("/assets/");
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", async (e) => {
  // The page says what it uses now; the rest belonged to an older version.
  if (!Array.isArray(e.data?.keep)) return;
  const c = await caches.open(KEPT), keep = new Set(e.data.keep);
  for (const r of await c.keys()) if (heavy(new URL(r.url)) && !keep.has(r.url)) await c.delete(r);
});
self.addEventListener("fetch", (e) => {
  const { request: r } = e, url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;
  if (heavy(url)) {
    e.respondWith((async () => {
      const c = await caches.open(KEPT), had = await c.match(r.url);
      if (had) return had;
      const got = await fetch(r);
      // A full phone keeps nothing, and still plays.
      if (got.status === 200) e.waitUntil(c.put(r.url, got.clone()).catch(() => {}));
      return got;
    })());
  } else if (r.mode === "navigate" && !url.pathname.endsWith("/entrer")) {
    e.respondWith((async () => {
      const c = await caches.open(KEPT);
      try {
        const got = await fetch(r);
        // Only the game itself is kept, never the page that asks for the code.
        if (got.ok && got.headers.get("x-monolith") === "jeu") e.waitUntil(c.put("./", got.clone()).catch(() => {}));
        return got;
      } catch (error) {
        const had = await c.match("./");
        if (had) return had;
        throw error;
      }
    })());
  }
});
