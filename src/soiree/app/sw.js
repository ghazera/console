// The phones' page, kept at hand. The network always comes first: what is kept only serves when there is none.
// It never touches the wall, its voices, nor anything it does not know.
const BOITE = "soiree-tel-__VERSION__", PAGE = "/soiree/t";
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(BOITE).then((c) => c.add(new Request(PAGE, { cache: "reload" }))).catch(() => 0));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith("soiree-tel-") && k !== BOITE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;
  if (r.mode === "navigate") {
    if (u.pathname !== PAGE) return;
    e.respondWith(fetch(r).then((a) => {
      if (a.ok) {
        const b = a.clone();
        e.waitUntil(caches.open(BOITE).then((c) => c.put(PAGE, b)).catch(() => 0));
      }
      return a;
    }).catch(async () => (await caches.match(PAGE)) || Response.error()));
  } else if (/^\/soiree\/s\/[^/]+\.(js|css|woff2)$/.test(u.pathname)) {
    // These names change with their content: what is kept is always right.
    e.respondWith(caches.match(r).then((a) => a || fetch(r).then((b) => {
      if (b.ok) {
        const c = b.clone();
        e.waitUntil(caches.open(BOITE).then((d) => d.put(r, c)).catch(() => 0));
      }
      return b;
    })));
  }
});
