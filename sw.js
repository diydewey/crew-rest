// Offline cache: the app opens instantly from the copy saved on the phone.
// Updates: the page checks this file on every open; when CACHE changes, the new version is downloaded
// fresh (cache:"reload" skips the 10-minute web cache), takes over, and the page reloads itself once.
const CACHE = "crew-rest-v36";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "favicon-64.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f =>
    fetch(f, { cache: "reload" }).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(c =>
    c.match(e.request, { ignoreSearch: true })
      .then(r => r || (e.request.mode === "navigate" ? c.match("index.html") : null))
      .then(r => r || fetch(e.request))));
});
