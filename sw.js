// Lets the app open offline and be installed on the home screen.
// Bump the version when you change the file list below.
const CACHE = "liftlog-v2";
const SHELL = ["./", "./index.html", "./firebase-config.js", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    // Network first so updates show up right away; fall back to the cached copy offline.
    // "no-cache" asks GitHub whether the file changed, so a new upload shows up on the next open instead of up to 10 minutes later.
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
  } else if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) {
    // Firebase library files never change for a given version, so cache them forever.
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => {
      const c = n.clone(); caches.open(CACHE).then(x => x.put(req, c)); return n;
    })));
  }
  // Everything else (the sync traffic itself) goes straight to the network.
});
