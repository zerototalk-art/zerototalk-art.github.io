/* Zero to Talk — нэг алдааны жагсаалт (owner_layout v1, эзэн 2026-12-08 14:01: хичээл, тоглоом, сорил, үгийн сангийн алдаа нэг газар).
   localStorage 'ztt_mistakes_v1' = { v: 1, items: { id: { id, en, mn, source, lessonId, count, last } } }. Энэ хөтчид л (серверт илгээхгүй).
   id: үг, өгүүлбэр = 'w:' + англи бичвэр (жижиг үсгээр) — өөр хэсгээс ирсэн ижил үг нэг мөр болно; сорилын асуулт = 's:' + асуултын id.
   add(x) алдаа бүрт count +1; ok(x) зөв хариулахад −1 (0 болбол хасна). top(n) = хамгийн их алдсан n. Бүгд try/catch: хадгалах боломжгүй үед чимээгүй. ES5. */
(function (g) {
  'use strict';
  var K = 'ztt_mistakes_v1', CAP = 300;
  function norm(s) { return String(s == null ? '' : s).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); }
  function load() {
    try {
      var v = JSON.parse(g.localStorage.getItem(K) || 'null');
      if (v && v.v === 1 && v.items && typeof v.items === 'object' && !(v.items instanceof Array)) return v;
    } catch (e) {}
    return { v: 1, items: {} };
  }
  function store(d) { try { g.localStorage.setItem(K, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function idOf(x) {
    if (x == null) return '';
    if (typeof x === 'string') return 'w:' + norm(x).toLowerCase().slice(0, 150);
    if (x.id) return String(x.id).slice(0, 160);
    return 'w:' + norm(x.en).toLowerCase().slice(0, 150);
  }
  function prune(d) {
    var ks = Object.keys(d.items); if (ks.length <= CAP) return;
    ks.sort(function (a, b) { return (d.items[a].last || 0) - (d.items[b].last || 0); });
    ks.slice(0, ks.length - CAP).forEach(function (k) { delete d.items[k]; });
  }
  function add(x) {
    try {
      if (!x || !(norm(x.en) || x.id)) return null;
      var d = load(), id = idOf(x); if (!id || id === 'w:') return null;
      var it = d.items[id];
      if (!it) it = d.items[id] = { id: id, en: norm(x.en).slice(0, 200), mn: norm(x.mn).slice(0, 200), source: String(x.source || ''), lessonId: String(x.lessonId || ''), count: 0, last: 0 };
      else {
        if (x.mn && !it.mn) it.mn = norm(x.mn).slice(0, 200);
        if (x.lessonId && !it.lessonId) it.lessonId = String(x.lessonId);
        if (x.source) it.source = String(x.source);
      }
      it.count = (Number(it.count) || 0) + 1; it.last = Date.now();
      prune(d); store(d); return it;
    } catch (e) { return null; }
  }
  function ok(x) {
    try {
      var d = load(), id = idOf(x), it = d.items[id]; if (!it) return false;
      it.count = (Number(it.count) || 1) - 1;
      if (it.count <= 0) delete d.items[id];
      store(d); return true;
    } catch (e) { return false; }
  }
  function list() {
    try {
      var d = load();
      return Object.keys(d.items).map(function (k) { return d.items[k]; }).filter(function (it) { return it && it.count > 0; })
        .sort(function (a, b) { return (b.count - a.count) || ((b.last || 0) - (a.last || 0)); });
    } catch (e) { return []; }
  }
  function top(n) { return list().slice(0, n || 5); }
  function has(en) { try { var it = load().items[idOf(en)]; return !!(it && it.count > 0); } catch (e) { return false; } }
  function count(en) { try { var it = load().items[idOf(en)]; return it ? Number(it.count) || 0 : 0; } catch (e) { return 0; } }
  g.ZTTMistakes = { KEY: K, add: add, ok: ok, list: list, top: top, has: has, count: count, idOf: idOf };
})(window);
