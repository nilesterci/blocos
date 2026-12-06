// network first (so updates arrive), cache as fallback (so it works offline)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    // no-cache: revalidate, so GitHub's 10-min HTTP cache can't serve an old version
    fetch(e.request, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open("foguete").then(k => k.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
