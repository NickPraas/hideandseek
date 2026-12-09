/* Service worker: laat de app openen zonder bereik en bewaart bekeken kaarttegels.
   Verhoog VERSION bij elke nieuwe index.html, dan halen telefoons de nieuwe versie op. */
const VERSION = "v10";
const APP_CACHE = "hs-app-" + VERSION;
const TILE_CACHE = "hs-tiles";
const DATA_CACHE = "hs-data";
const MAX_TILES = 300;
const APP_FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./favicon.png"];
const TILE_HOSTS = ["tile.openstreetmap.org", "basemaps.cartocdn.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("hs-app-") && k !== APP_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

// Eerst internet (zodat je altijd de nieuwste versie krijgt), anders de bewaarde versie.
async function networkFirst(req) {
  const c = await caches.open(APP_CACHE);
  try {
    const res = await Promise.race([
      fetch(req, { cache: "no-cache" }), // altijd bij GitHub checken of er een nieuwe versie is
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 5000)),
    ]);
    if (res.ok) c.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    return (await c.match(req, { ignoreSearch: true })) || (await c.match("./index.html")) || Response.error();
  }
}

// Eerst de bewaarde versie, anders internet (en dan bewaren).
async function cacheFirst(req, cacheName, max) {
  const c = await caches.open(cacheName);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") {
    c.put(req, res.clone()).then(() => max && trim(cacheName, max)).catch(() => {});
  }
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.mode === "navigate" || (url.origin === self.location.origin && url.pathname.endsWith(".html"))) {
    e.respondWith(networkFirst(req));
  } else if (url.origin === self.location.origin) {
    e.respondWith(cacheFirst(req, APP_CACHE));
  } else if (TILE_HOSTS.some((h) => url.hostname.endsWith(h))) {
    e.respondWith(cacheFirst(req, TILE_CACHE, MAX_TILES));
  } else if (url.hostname === "cdn.jsdelivr.net") {
    e.respondWith(cacheFirst(req, DATA_CACHE));
  }
  // Al het andere (zoekdienst e.d.) gaat gewoon via internet.
});
