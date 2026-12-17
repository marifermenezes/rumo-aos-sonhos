// Service worker simples: guarda os arquivos do app para abrir rápido.
// Dados do Supabase nunca são cacheados (sempre da rede).
const CACHE = "sonhos-v12";
const FILES = ["./", "index.html", "style.css", "app.js", "icons.js", "decor.js", "config.js", "manifest.json", "icon-192.png", "icon-512.png", "bunny.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
