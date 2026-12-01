/* Offline support for Piano Note Reader.
 *
 * - On install: caches the app shell plus every file listed in CRA's
 *   asset-manifest.json (the hashed JS/CSS bundles).
 * - Page loads: network first (so a new deploy is picked up as soon as you are
 *   online), falling back to the cached page when offline.
 * - Everything else from this site: cache first, refreshed in the background.
 *
 * All URLs are relative to this file, so it works under any sub-path
 * (e.g. https://<user>.github.io/note_learn/).
 */
const CACHE = "note-reader-v1";
const SHELL = ["./", "index.html", "manifest.json", "favicon.ico", "logo192.png", "logo512.png", "apple-touch-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        SHELL.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => undefined))
      );
      try {
        const res = await fetch("asset-manifest.json", { cache: "reload" });
        const manifest = await res.json();
        const files = Object.values(manifest.files || {}).filter(
          (f) => typeof f === "string" && !f.endsWith(".map")
        );
        await Promise.all(
          files.map((f) => cache.add(new Request(f, { cache: "reload" })).catch(() => undefined))
        );
      } catch (e) {
        // No manifest (e.g. dev server): the runtime cache below still fills up.
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          const cache = await caches.open(CACHE);
          cache.put("index.html", fresh.clone()).catch(() => undefined);
          return fresh;
        } catch (e) {
          return (await caches.match("index.html")) || (await caches.match("./")) || Response.error();
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      const refresh = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => undefined);
      return cached || (await refresh) || Response.error();
    })()
  );
});
