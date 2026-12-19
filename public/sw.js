const CACHE_NAME = "printmix-shell-v4";
const APP_SHELL = ["./", "./manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("printmix-shell-") && key !== CACHE_NAME).map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never substitute the app's HTML document for a missing JS, CSS, or image asset.
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && (request.mode === "navigate" || /\\.(?:js|css|svg|png|webp|ico|woff2?)$/i.test(url.pathname))) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      if (request.mode === "navigate") {
        return (await caches.match(request)) || (await caches.match("./"));
      }
      const cached = await caches.match(request);
      if (cached) return cached;
      return new Response("Offline asset unavailable", { status: 503, statusText: "Offline" });
    }
  })());
});
