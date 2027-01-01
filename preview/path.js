/* core4 (2026-12-06): суралцагчид «Хичээл N», «N-р шалгалт», «Бүлэг N: нэр» (A/Б/В/Г/Д код дотооддоо). */
function ztC4Lab(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р шалгалт'; if (m.kind === 'try' || m.code === '\u2605') return 'Туршилтын хичээл'; return m.no ? 'Хичээл ' + m.no : String(m.code || ''); }
function ztC4Ref(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р'; if (m.kind === 'try' || m.code === '\u2605') return 'туршилтын'; return m.no ? m.no + '-р' : String(m.code || ''); }
function ztC4Short(m) { return m && m.no && m.kind !== 'exam' ? String(m.no) : ztC4Lab(m); }
function ztC4Unit(m) { return m && m.unit != null ? 'Бүлэг ' + m.unit + (m.unitName ? ': ' + m.unitName : '') : ''; }
function ztC4Tag(m) { return m && m.kind === 'review' ? 'Давтлага' : ''; }
/* Zero to Talk — «Сургалтын зам» (path.html; winplan v1, review/winplan_log.md; win plan M4).
   Эх: lessons2/index.json (нийтэлсэн хичээлийн жагсаалт `order`, хичээл бүрийн `canDo` «Одоо би … чадна», `minutes`, `freeIds`).
   Төлөв нь бодит: `order`-т байгаа = нийтлэгдсэн; байхгүй бүлэг = «Удахгүй» (гарчиг нь review/plan_v3.md §8.2-оос, хичээлийн агуулга амлахгүй).
   Нээлттэй эсэх: freeIds = үнэгүй; бусад нь сургалтын эрхтэй (ztt:me.status === 'active') үед, өмнөх хичээлээ дуусгасан бол
   (lesson2.js isOpen()-той ижил дүрэм: ztt:l2:prog.done / .hw / .srv.unlocked). Нийт «56» = plan_v3 §8 (2 + 12 × 4 + 6); эзэн 2026-12-05:
   нүүрэнд нийтэлсэн хичээлийн тоо бичихгүй тул энд ч нийт тоог бичихгүй, хичээл бүрийн төлөвийг л харуулна. ES5 (iOS 14). */
(function (global) {
  'use strict';
  var doc = global.document;
  var UNITS = ['Эхлэл', 'Сайн байна уу!', 'Миний тухай', 'Хоол, ундаа', 'Гэр бүл, амьдрал', 'Хот, газар', 'Ажил, өдрийн хуваарь',
    'Дэлгүүр, хувцас', 'Өчигдөр, өнгөрсөн амралт', 'Аялал, амралт', 'Одоо юу хийж байна?', 'Миний амьдрал, чадвар', 'Төлөвлөгөө, урилга'];   // indep_mn Б6
  var PER = { 0: 2 };                                   // бусад бүлэг 4 хичээл
  var REVIEWS = [[1, 2], [2, 4], [3, 6], [4, 8], [5, 10], [6, 12]];   // Д1 нь 2-р бүлгийн дараа …
  var REV_SOON = { 5: 'Давтлагын хичээл ба 5-р шалгалт (9–10-р бүлэг)', 6: 'Давтлагын хичээл ба эцсийн шалгалт (11–12-р бүлэг, бүх сургалт)' };
  var CFG = global.ZTT_CONFIG || {}, PAY_LIVE = CFG.L2_PAY_LIVE === true;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b lang="en">$1</b>'); }
  function get(k) { try { var v = global.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

  function model(ix) {
    var L = {}, order = (ix.order || []).slice(), free = Array.isArray(ix.freeIds) ? ix.freeIds : [];
    (ix.lessons || []).forEach(function (m) { if (m && m.id) L[m.id] = m; });
    var me = get('ztt:me'), P = get('ztt:l2:prog') || {}, done = P.done || {}, hw = P.hw || {}, srv = (P.srv && P.srv.unlocked) || [];
    var paid = !!(me && me.status === 'active');
    var pub = {}; order.forEach(function (id) { if (L[id]) pub[id] = 1; });
    function prevOf(id) { var i = order.indexOf(id); return i > 0 ? L[order[i - 1]] : null; }
    function state(id) {
      var m = L[id];
      if (free.indexOf(id) >= 0) return { k: 'free', open: true, done: !!done[id] };
      if (!paid) return { k: 'pay', open: false };
      if (done[id]) return { k: 'done', open: true, done: true };
      var p = prevOf(id), ok = srv.indexOf(id) >= 0 || !p || (p.hasHw ? !!hw[p.id] : !!done[p.id]);
      return ok ? { k: 'open', open: true } : { k: 'wait', open: false, why: p ? (p.hasHw ? ztC4Ref(p) + ' хичээлийн гэрийн даалгаврыг илгээхэд нээгдэнэ' : ztC4Ref(p) + ' хичээлийг дуусгахад нээгдэнэ') : '' };
    }
    var bands = [];
    for (var u = 0; u <= 12; u++) {
      var ids = order.filter(function (id) { var m = L[id]; return m && m.unit === u && m.kind !== 'review' && m.kind !== 'try' && /^u\d+_\d+$/.test(id); });
      bands.push({ key: 'u' + u, label: 'Бүлэг ' + u, name: UNITS[u], ids: ids, total: PER[u] || 4 });
      REVIEWS.forEach(function (r) {
        if (r[1] !== u) return;
        var rid = 'd' + r[0], m = L[rid];
        bands.push({ key: rid, label: 'Давтлага', name: m && pub[rid] ? m.title : REV_SOON[r[0]] || 'Давтлагын хичээл', ids: m && pub[rid] ? [rid] : [], total: 1, rev: true });
      });
    }
    var tryId = (ix.lessons || []).filter(function (m) { return m && m.kind === 'try'; }).map(function (m) { return m.id; })[0] || '';
    return { L: L, bands: bands, state: state, paid: paid, tryId: tryId, price: ix.price || {} };
  }

  function chip(s) {
    return s.k === 'free' ? '<span class="wp-chip wp-free">Үнэгүй</span>' : s.k === 'done' ? '<span class="wp-chip wp-done">✓ Дууссан</span>'
      : s.k === 'open' ? '<span class="wp-chip wp-open">Нээлттэй</span>' : '<span class="wp-chip wp-lock"><span aria-hidden="true">🔒 </span>' + (s.k === 'pay' ? 'Төлбөртэй' : 'Түгжээтэй') + '</span>';
  }
  function bandMeta(b, M) {
    if (!b.ids.length) return '<span class="wp-chip wp-soon">Одоогоор хоосон</span>';
    var n = b.ids.length, part = n < b.total ? n + ' / ' + b.total + ' хичээл' : n + ' хичээл';   // review C-L3: дотоод «нийтлэгдсэн» үг суралцагчид харагдахгүй
    var d = b.ids.filter(function (id) { return M.state(id).done; }).length;
    return '<span class="wp-bmeta">' + esc(part) + (d ? ' · ' + d + ' дууссан' : '') + '</span>';
  }
  function lessonDetail(id, M) {
    var m = M.L[id], s = M.state(id), h = '';
    h += '<p class="wp-k">' + esc((m.minutes ? m.minutes + ' минут' : '') + (m.hasHw ? ' · гэрийн даалгавартай' : '')) + '</p>';
    if (m.canDo && m.canDo.length) h += '<ul class="wp-can">' + m.canDo.map(function (c) { return '<li>' + rich(c) + '</li>'; }).join('') + '</ul>';
    else if (m.goal) h += '<p>' + rich(m.goal) + '</p>';
    if (s.open) h += '<a class="l2-btna wp-go" href="lesson2.html#' + esc(id) + '">' + (s.done ? 'Дахин үзэх' : 'Хичээлийг нээх') + '</a>';
    else if (s.k === 'wait') h += '<p class="l2-mute">' + esc(s.why) + '.</p>';
    else h += '<p class="l2-mute">Насан туршийн эрхтэй үед нээгдэнэ.</p>' +
      (M.tryId ? '<a class="l2-btna wp-go" href="lesson2.html?src=path#' + esc(M.tryId) + '">Үнэгүй туршилтын хичээл үзэх</a>' : '');
    return h;
  }
  function render(root, M) {
    var h = '', T = M.tryId && M.L[M.tryId];
    if (T) {
      h += '<section class="l2-card wp-try" aria-labelledby="wp-try-h">' + (M.paid ? '' : '<p class="wp-chip wp-free">Үнэгүй · бүртгүүлэхгүй</p>') +
        '<h2 id="wp-try-h">Туршилтын хичээл «' + esc(T.title) + '»</h2>' + (T.minutes ? '<p class="wp-k">' + esc(T.minutes + ' минут') + '</p>' : '') +
        (T.canDo && T.canDo.length ? '<ul class="wp-can">' + T.canDo.map(function (c) { return '<li>' + rich(c) + '</li>'; }).join('') + '</ul>' : '') +
        '<a class="' + (M.paid ? '' : '') + 'l2-btna wp-go" href="lesson2.html?src=path#' + esc(M.tryId) + '">' + (M.paid ? 'Туршилтын хичээлийг үзэх' : 'Туршилтын хичээлийг эхлэх') + '</a></section>';
    }
    var nx = null; M.bands.forEach(function (b) { b.ids.forEach(function (id) { var s = M.state(id); if (!nx && s.open && !s.done) nx = id; }); });
    if (nx && M.paid) h += '<div class="wp-next"><a class="l2-btna wp-go" href="lesson2.html#' + esc(nx) + '">Дараагийн хичээл: ' + esc(ztC4Lab(M.L[nx]) + ' · ' + M.L[nx].title) + '</a></div>';
    h += '<ol class="wp-bands">';
    M.bands.forEach(function (b, bi) {
      var pid = 'wp-b-' + b.key;
      h += '<li class="wp-band' + (b.rev ? ' wp-rev' : '') + (b.ids.length ? '' : ' wp-later') + '">' +
        '<button type="button" class="wp-bh" aria-expanded="false" aria-controls="' + pid + '" data-b="' + bi + '">' +
        '<span class="wp-bl">' + esc(b.label) + '</span><span class="wp-bn">' + esc(b.name) + '</span>' + bandMeta(b, M) + '</button>' +
        '<div class="wp-bp" id="' + pid + '" hidden>';
      if (!b.ids.length) h += '<p class="l2-mute">' + (b.rev ? 'Энэ давтлагын хичээлийг' : 'Энэ бүлгийн хичээлүүдийг') + ' дараалан нийтэлнэ. Нийтлэгдмэгц энд гарна.</p>';
      else {
        h += '<ul class="wp-ls">' + b.ids.map(function (id) {
          var m = M.L[id], s = M.state(id), did = 'wp-l-' + id;
          return '<li><button type="button" class="wp-lh" aria-expanded="false" aria-controls="' + did + '"><span class="wp-code">' + esc(ztC4Lab(m)) + '</span>' +
            '<span class="wp-lt">' + esc(m.title) + '</span>' + chip(s) + '</button><div class="wp-ld" id="' + did + '" hidden>' + lessonDetail(id, M) + '</div></li>';
        }).join('') + '</ul>';
        if (b.ids.length < b.total) h += '<p class="l2-mute wp-small">Энэ бүлгийн үлдсэн хичээлийг дараалан нийтэлнэ.</p>';
      }
      h += '</div></li>';
    });
    h += '</ol>';
    root.innerHTML = h;
    root.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.wp-bh, .wp-lh') : null; if (!b) return;
      var p = doc.getElementById(b.getAttribute('aria-controls')); if (!p) return;
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false'); p.hidden = !open;
    });
    var pay = doc.getElementById('wp-pay');
    if (pay) {
      var card = (M.price.card || []).map(String), first = card[0] || '', once = card.filter(function (t) { return /^Нэг удаа төлнө/.test(t); })[0] || '';
      var closed = card.filter(function (t) { return /^\{PAY_CLOSED\}/.test(t); })[0] || '';
      closed = closed.replace(/^\{PAY_CLOSED\}/, '').split('. ')[0].replace(/\.?$/, '.');
      pay.innerHTML = (first ? '<p>' + rich(first) + '</p>' : '') + (once ? '<p>' + rich(once) + ' Сар бүр төлбөр татахгүй.</p>' : '') +
        (!PAY_LIVE && closed ? '<p class="l2-mute">' + esc(closed) + '</p>' : '') + (PAY_LIVE ? '<a class="l2-btna wp-go" href="index.html?pay=les#une">Эрх авах — 39 900₮</a>' : '');
      pay.hidden = !(first || once);
    }
  }
  function boot() {
    var root = doc.getElementById('wp-path'); if (!root) return;
    var fail = function () { root.innerHTML = '<p class="l2-fb l2-bad" role="alert">Сургалтын замыг ачаалж чадсангүй. Интернэт холболтоо шалгаад хуудсаа дахин ачаалаарай.</p>'; };
    if (!global.fetch) return fail();
    global.fetch('lessons2/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (ix) { if (!ix || !ix.lessons) return fail(); render(root, model(ix)); }, fail);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
  global.ZTTPath = { _model: model, version: '1' };
})(window);
