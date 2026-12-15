self.addEventListener("install", (e) => {
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(clients.claim());
});

self.addEventListener("fetch", (e) => {
  // Canlı yayın ve proxy isteklerini önbelleğe almadan doğrudan geçir
  if (e.request.url.includes("/api/proxy") || e.request.url.includes(".m3u") || e.request.url.includes(".ts")) {
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
