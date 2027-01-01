// Апп шиг суулгах, интернэтгүй үед хадгалсан хуудсыг нээх
const V = 'ztt-v22';
const SHELL = ['./', 'index.html', 'app.html', 'src.js', 'style.css', 'app.js', 'config.js', 'content.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'lessons/01.json', 'lessons/02.json', 'lessons/03.json', 'privacy.html',
  'rec.js', 'lesson2.html', 'lesson2.js', 'lesson2.css', 'lessons2/index.json', 'lessons2/audio/index.json', 'lessons2/img/index.json', 'lessons2/u0_1.json', 'lessons2/u0_2.json', 'lessons2/u1_1.json'];
const OPT = ['exam2.js?v=1.2'];   // шалгалтын модуль (engine_hooks §21): байхгүй бол суулгалт унахгүй
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL).then(() => Promise.all(OPT.map(u => c.add(u).catch(() => null))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Сүлжээг түрүүлж. 4 секундэд хариу ирэхгүй эсвэл алдаа гарвал хадгалсныг (байвал) өгнө.
function netFirst(req) {
  return caches.open(V).then(c => c.match(req).then(hit => {
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok && r.status === 200) c.put(req, r.clone()); return r; });
    // exam2.js?v=… (engine_hooks §21 --sw w2, §6 хувилбарт): интернэтгүй үед өөр ?v=-тэй хадгалсан хуулбарыг өгнө
    if (!hit) return /\/exam2\.js$/.test(new URL(req.url).pathname) ? net.catch(err => c.match(req, { ignoreSearch: true }).then(r => r || Promise.reject(err))) : net;
    return Promise.race([net.catch(() => hit), new Promise(res => setTimeout(() => res(hit), 4000))]);
  }));
}
// mp3: бүтэн файлыг хадгалж, хөтчийн Range хүсэлтэд 206-аар хариулна (интернэтгүй үед, iOS Safari)
async function audio(req) {
  const c = await caches.open(V);
  let r = await c.match(req.url);
  if (!r) {
    try { r = await fetch(req.url); } catch (x) { return Response.error(); }
    if (!(r.ok && r.status === 200)) return r;
    await c.put(req.url, r.clone());
  }
  const range = req.headers.get('range');
  if (!range) return r;
  const buf = await r.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [], n = buf.byteLength;
  const s = Math.min(Number(m[1] || 0), Math.max(0, n - 1)), en = m[2] ? Math.min(Number(m[2]), n - 1) : n - 1;
  return new Response(buf.slice(s, en + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Range': 'bytes ' + s + '-' + en + '/' + n, 'Content-Length': String(en - s + 1) } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.mp3$/.test(u.pathname)) { e.respondWith(audio(e.request)); return; }
  e.respondWith(netFirst(e.request));
});
