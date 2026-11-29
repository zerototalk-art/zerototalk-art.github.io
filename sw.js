// Апп шиг суулгах, интернэтгүй үед хадгалсан хуудсыг нээх
const V = 'ztt-v3';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'content.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'lessons/01.json', 'lessons/02.json', 'lessons/03.json', 'privacy.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Сүлжээг түрүүлж, амжилтгүй бол хадгалсныг
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
