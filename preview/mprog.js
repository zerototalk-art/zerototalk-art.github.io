/* Zero to Talk — «Миний ахиц» Миний буланд буцаж ирлээ (эзэн 2026-12-12 21:39: «ахицын талаар түрүүчийн хийсэн байсан алга болжээ, сэргээ»).
   Өмнө нь lesson2.html#progress (lesson2.js drawProgress) байсан бүх зүйл: түвшний дугуй (x/56, дундаж зөв хариулт, сүүлийн 7 хоногт нэмж дуусгасан хичээл),
   Өнөөдрийн төлөвлөгөө, Чадвар (5 чадварын таван өнцөгт + мөр), Дүнгийн өөрчлөлт (график + хүснэгт), 7 хоногийн сорил (түүх), Хичээллэсэн өдөр
   (энэ ба өмнөх долоо хоног, Даваа–Ням, тасралтгүй өдөр). Тооцоо хуучин шигээ lesson2.js-ийнх (зохиомол тоо байхгүй).
   Нэмэлт (Oyun AI-аас санаа, 21:39): төлөвлөгөөнд үгийн сангийн давтлага, хамгийн их алдсан зүйл, Дүрмийн сан / Сонсох хэсгийн нэг санал.
   Миний булангийн ганц үндсэн товч 6-р хэсэгт хэвээр: энд үндсэн (l2-primary) товч үлдээхгүй. ES5. review/libs_patch.py. */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {};
  var TX = {"mp.x.h": "Мөн өнөөдөр", "mp.x.vocab": "Үгийн сан: өнөөдөр давтах {n} үг байна.", "mp.x.vocabB": "Үг давтах", "mp.x.mist": "Хамгийн их алдсан зүйл: {w}. Дахин давтаарай.", "mp.x.mistB": "Давтах зүйл рүү", "mp.x.gram": "Дүрмийн сангаас нэг дүрэм үзээд шалгах 3 асуултад хариулаарай.", "mp.x.gramB": "Дүрмийн сан", "mp.x.lis": "Сонсох хэсгээс нэг бичлэг сонсоод асуултад хариулаарай.", "mp.x.lisB": "Сонсох"};
  function t(id, v) { var s = TX[id] != null ? String(TX[id]) : id; return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? String(v[k]) : m; }) : s; }
  function get(k, d) { try { var v = g.localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function api(action, data, ms) {   // lesson2.html-ийн api()-тай ижил
    if (!C.API_URL) return Promise.resolve({ ok: false, error: 'noapi' });
    var body = { action: action, token: get('ztt:token', null) };
    Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    var o = { method: 'POST', body: JSON.stringify(body) }, ctl = null, tm = null;
    try { if (g.AbortController) { ctl = new AbortController(); o.signal = ctl.signal; tm = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 30000); } } catch (e) {}
    return fetch(C.API_URL, o).then(function (r) { return r.json(); }).then(function (j) { clearTimeout(tm); return j; }, function () { clearTimeout(tm); return { ok: false, error: 'net' }; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function vday() { return Math.floor((Date.now() + 8 * 36e5) / 864e5); }
  function extras() {   // Өнөөдрийн төлөвлөгөөний нэмэлт ажлууд (бодит өгөгдлөөс)
    var out = [];
    var s = get('ztt:vocab', null), w = s && s.w && typeof s.w === 'object' ? s.w : {}, d = vday(), due = 0;
    Object.keys(w).forEach(function (k) { var x = w[k] || {}; if (x.due <= d) due++; });
    if (due) out.push({ id: 'vocab', t: t('mp.x.vocab', { n: due }), b: t('mp.x.vocabB'), h: 'learn.html#vocab-review' });
    var top = null; try { top = g.ZTTMistakes ? g.ZTTMistakes.top(1)[0] : null; } catch (e) {}
    if (top && !/^s:/.test(top.id)) out.push({ id: 'mist', t: t('mp.x.mist', { w: top.en }), b: t('mp.x.mistB'), h: '#cb-b5' });
    var L = g.ZTTLibs && g.ZTTLibs.stats ? g.ZTTLibs : null;
    out.push({ id: 'daily', t: 'Кристатай өнөөдрийн 5 минут: өмнөх алдаагаа дахин зөв хэлж, өдрийнхөө тухай ярина.', b: 'Кристатай ярих', h: 'tutor.html#daily' });   // v4.6 (эзэн 12-29): «Өнөөдрийн 5 минут» Миний буланд
    if (L) { var gs = L.stats('g'), ls = L.stats('l'); out.push(gs.n <= ls.n ? { id: 'gram', t: t('mp.x.gram'), b: t('mp.x.gramB'), h: 'grammar.html' } : { id: 'lis', t: t('mp.x.lis'), b: t('mp.x.lisB'), h: 'listening.html' }); }
    return out;
  }
  function decorate(el) {
    var a = el.querySelectorAll('.l2-primary'); for (var i = 0; i < a.length; i++) a[i].classList.remove('l2-primary');
    var plan = el.querySelector('#l2p-plan'), sec = plan && plan.parentNode;
    if (sec && !sec.querySelector('.mp-x')) {
      var xs = extras(); if (!xs.length) return;
      var h = '<h4 class="mp-xh" data-zb="mp.x.h">' + esc(t('mp.x.h')) + '</h4><ul class="mp-x">' + xs.map(function (x) {
        return '<li data-x="' + x.id + '"><p>' + esc(x.t) + '</p><a class="mb-btn" href="' + esc(x.h) + '">' + esc(x.b) + '</a></li>';
      }).join('') + '</ul>';
      var box = doc.createElement('div'); box.className = 'mp-xw'; box.innerHTML = h; sec.appendChild(box);
    }
  }
  function boot() {
    var el = doc.getElementById('mp-prog'); if (!el || !g.ZTTL2) return;
    var me = get('ztt:me', null), E = null;
    E = g.ZTTL2.create({
      base: 'lessons2/', api: api, rec: g.ZTTRec, hashSync: false, payLive: C.L2_PAY_LIVE === true,
      user: function () { return { token: get('ztt:token', null), paid: !!(me && me.status === 'active') }; },
      onSignIn: function (box) { if (g.ZTTMember && g.ZTTMember.signIn) g.ZTTMember.signIn(box, function () { g.location.reload(); }); },
      onPay: function () { g.location.href = 'app.html#buy'; },
      onNav: function (route) { if (route === 'progress') { E.progress(el); return; } g.location.href = 'lesson2.html' + (route ? '#' + route : ''); }
    });
    // хичээлийн товч: Миний буланд хичээл нээхгүй, «Хичээлүүд» хуудас руу (түгжээ, нэвтрэлтийг тэр хуудас өөрөө шийднэ)
    el.addEventListener('click', function (e) {
      var bt = e.target.closest && e.target.closest('button[data-a]'); if (!bt || !el.contains(bt)) return;
      var a = bt.getAttribute('data-a'), l = bt.getAttribute('data-l') || '', sid = bt.getAttribute('data-s') || '', r = null;
      if (a === 'open') r = l === 'progress' ? null : l + (sid ? '/' + sid : '');
      else if (a === 'hw') r = l + '/hw'; else if (a === 'review') r = 'review'; else if (a === 'wtest') r = 'test'; else if (a === 'home') r = '';
      if (r === null) return;
      e.preventDefault(); e.stopPropagation(); g.location.href = 'lesson2.html' + (r ? '#' + r : '');
    }, true);
    var mo = g.MutationObserver ? new g.MutationObserver(function () { mo.disconnect(); decorate(el); mo.observe(el, { childList: true, subtree: true }); }) : null;
    if (mo) mo.observe(el, { childList: true, subtree: true });
    var p = E.progress(el);
    if (p && p.then) p.then(function () { decorate(el); });
    g.ZTTMyProg = { E: E, redraw: function () { return E.progress(el); } };
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
