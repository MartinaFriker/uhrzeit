// Service worker: keeps the app usable offline and installable.
// Raise VERSION whenever an app file changes, so devices load the new version.
const VERSION = "v4";
const APP_PREFIX = "uhrzeit-app-";
const APP_CACHE = APP_PREFIX + VERSION;

const APP_FILES = [
  "./",
  "index.html",
  "css/app.css",
  "js/app.js",
  "js/avatars.js",
  "js/clockmath.js",
  "js/clockview.js",
  "js/dom.js",
  "js/gate.js",
  "js/levels.js",
  "js/progress.js",
  "js/speak.js",
  "js/store.js",
  "js/teacher.js",
  "js/timewords.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then((cache) => cache.addAll(APP_FILES.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

// All apps share one web address and one cache storage: delete only this app's old versions.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(APP_PREFIX) && k !== APP_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(APP_CACHE).then((cache) =>
      cache.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) cache.put(request, res.clone());
        return res;
      })),
    ),
  );
});
