/* Zero to Talk — uni8 (2026-12-23): сурах хэсэг бүрт «Хичээлүүд»-тэй ижил зүүн карт (гарчиг, тайлбар, 2×2 шатны товч, төлөвийн мөр),
   баруун талд зөвхөн сонгосон шатны агуулга. Хуудсын өөрийн скрипт (libs.js, game.js, talk.js, soril.js, vocab.js) зурсны дараа
   MutationObserver-ээр картаа байрлуулна; шатны товч нь хуудсын жинхэнэ таб, товч, холбоосыг л ажиллуулна. ES5. */
(function (g) {
  'use strict';
  var doc = g.document;
  var LV = ['A1', 'A2', 'B1', 'B2'], NAME = { A1: 'Анхан шат', A2: 'Суурь шат', B1: 'Дунд шат', B2: 'Ахисан шат' };
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || doc).querySelectorAll(s)); }
  function ssGet(k) { try { return g.sessionStorage.getItem('u8:' + k) || ''; } catch (e) { return ''; } }
  function ssSet(k, v) { try { g.sessionStorage.setItem('u8:' + k, v); } catch (e) {} }
  function myLv() {   // «Хичээлүүд»-ийн сонгосон шат (lesson2.js st 'lv' = localStorage 'ztt:l2:lv')
    try { var v = JSON.parse(g.localStorage.getItem('ztt:l2:lv') || 'null'); v = String(v || '').toUpperCase(); return LV.indexOf(v) >= 0 ? v : 'A1'; } catch (e) { return 'A1'; }
  }
  function setAttr(e, k, v) { if (v == null) { if (e.hasAttribute(k)) e.removeAttribute(k); } else if (e.getAttribute(k) !== String(v)) e.setAttribute(k, v); }
  function setCls(e, c, on) { if (e.classList.contains(c) !== !!on) e.classList.toggle(c, !!on); }
  function setText(e, t) { if (e.textContent !== t) e.textContent = t; }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* карт: h1, тайлбар, шатны товч, төлөвийн мөр. pick(lv) — товч дарахад */
  function lvBox(card, pick) {
    var box = $('.u8-lvs', card);
    if (!box) {
      box = el('div', 'u8-lvs'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Шат сонгох');
      LV.forEach(function (l) { var b = el('button', '', NAME[l]); b.type = 'button'; b.setAttribute('data-u8', l); b.setAttribute('aria-pressed', 'false'); box.appendChild(b); });
      box.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-u8]'); if (b && box.__pick) box.__pick(b.getAttribute('data-u8')); });
    }
    box.__pick = pick;
    return box;
  }
  function paint(box, cur) { $$('button', box).forEach(function (b) { setAttr(b, 'aria-pressed', b.getAttribute('data-u8') === cur ? 'true' : 'false'); }); }
  // card дотор дараалал: h1, тайлбар, шатны товч, төлөвийн мөр (бусад элемент араас нь хэвээр)
  function order(card, h1, about, box, st) {
    var want = [h1, about, box, st].filter(function (x) { return !!x; }), prev = null;
    want.forEach(function (x) {
      if (prev ? prev.nextElementSibling !== x : card.firstElementChild !== x) card.insertBefore(x, prev ? prev.nextSibling : card.firstChild);
      prev = x;
    });
  }
  function stLine(card) { var p = $('.u8-st', card); if (!p) { p = el('p', 'u8-st'); p.setAttribute('aria-live', 'polite'); } return p; }
  function setSt(p, t) { if (t) { setText(p, t); setAttr(p, 'hidden', null); } else setAttr(p, 'hidden', ''); }
  function soonBox() { var s = el('div', 'u8-soon'); s.setAttribute('role', 'status'); s.appendChild(el('h2', '')); s.appendChild(el('p', '')); return s; }
  function setSoon(s, lv, what) {
    if (!lv) { setAttr(s, 'hidden', ''); return; }
    setText(s.firstChild, NAME[lv] + ' · Одоогоор хаалттай'); setText(s.lastChild, 'Энэ шатны ' + what + ' одоогоор хаалттай.'); setAttr(s, 'hidden', null);
  }
  function watch(root, fn, deep) {
    var busy = false;
    function run() { if (busy) return; busy = true; try { fn(); } catch (e) {} finally { busy = false; } }
    if (g.MutationObserver) new g.MutationObserver(run).observe(root, { childList: true, subtree: !!deep });
    run();
    return run;
  }

  /* ---------- 1. Дүрэм, уншлага, сонсох (libs.js) ---------- */
  function libs() {
    var app = $('#zl-app'), card = $('main.zl-main > .u8-card'); if (!app || !card) return;
    var kind = app.getAttribute('data-lib') || 'g', noun = { g: 'дүрэм', r: 'бичвэр', l: 'бичлэг' }[kind] || '';
    var h1 = $('h1', card), about = $('.ol-about', card), st = stLine(card), auto = true;
    var box = lvBox(card, function (l) { var t = doc.getElementById('zl-tab-' + l); auto = false; if (t && !t.classList.contains('zl-on')) t.click(); });
    watch(app, function () {
      var tabs = $('.zl-tabs', app);
      if (!tabs) { setCls(app, 'u8-on', false); if (box.parentNode) box.parentNode.removeChild(box); setSt(st, ''); return; }
      setCls(app, 'u8-on', true);
      order(card, h1, about, box, st);
      var on = $('.zl-tab.zl-on', tabs), cur = on ? on.id.replace('zl-tab-', '') : 'A1';
      // анх нээхэд (хаягт #lv= байхгүй): «Хичээлүүд»-ийн шат руу (тэр таб байвал)
      if (auto && !/[#&]lv=/.test(g.location.hash || '') && !/[#&](g|r|l)=/.test(g.location.hash || '')) {
        auto = false; var my = myLv(), mt = doc.getElementById('zl-tab-' + my);
        if (my !== cur && mt) { try { g.history.replaceState(null, '', '#lv=' + my); } catch (e) {} if (g.ZTTLibs && g.ZTTLibs._render) { g.ZTTLibs._render(); return; } }
      }
      auto = false;
      LV.forEach(function (l) { var b = $('button[data-u8="' + l + '"]', box); if (b) setAttr(b, 'hidden', doc.getElementById('zl-tab-' + l) ? null : ''); });
      paint(box, cur);
      var n = $$('#zl-panel .zl-item', app).length;
      setSt(st, n ? NAME[cur] + ': ' + n + ' ' + noun : '');
    }, true);
  }

  /* ---------- 2. Тоглоом (game.js) ---------- */
  function game() {
    var app = $('main#app.gm'); if (!app) return;
    var soon = null, box = null, card = null;
    var run = watch(app, function () {
      var A = $(':scope > .gm-hub-a', app), B = $(':scope > .gm-hub-b', app);
      if (!app.classList.contains('gm-hub') || !A || !B) { setCls(app, 'u8-on', false); setAttr(app, 'data-u8soon', null); return; }
      var real = $(':scope > .gm-lv', B), have = {};
      if (real) $$('button', real).forEach(function (b) { LV.forEach(function (l) { if (b.textContent.indexOf(NAME[l]) === 0) have[l] = b; }); });
      else have.A1 = null;   // шат сонгох байхгүй (зөвхөн Анхан шат)
      setCls(app, 'u8-on', true); setCls(A, 'u8-card', true);
      box = lvBox(A, function (l) {
        if (!(l in have)) { soon = l; run(); return; }
        soon = null; var b = have[l]; if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); else run();
      });
      var h1 = $(':scope > h1', A), about = $(':scope > .ol-about', A);
      // h1, тайлбарын дараа шатны товч, төлөвийн мөр
      var anchor = about && about.parentNode === A ? about : h1, st = stLine(A);
      if (anchor) { if (anchor.nextElementSibling !== box) A.insertBefore(box, anchor.nextSibling); if (box.nextElementSibling !== st) A.insertBefore(st, box.nextSibling); }
      var cur = 'A1'; if (real) LV.forEach(function (l) { if (have[l] && have[l].getAttribute('aria-pressed') === 'true') cur = l; });
      if (soon && (soon in have)) soon = null;
      paint(box, soon || cur);
      var sb = $(':scope > .u8-soon', B); if (!sb) { sb = soonBox(); }
      var h2 = $(':scope > .gm-h2', B); if (h2 && h2.nextElementSibling !== sb) B.insertBefore(sb, h2.nextSibling);
      setSoon(sb, soon, 'тоглоом');
      setAttr(app, 'data-u8soon', soon || null);
      var n = $$('.gm-modes .gm-card:not(.gm-review)', B).length;
      setSt(st, soon ? '' : n ? NAME[cur] + ': ' + n + ' тоглоом' : '');
    }, false);
  }

  /* ---------- 3. Хиймэл оюунтай ярилцах (talk.js) ---------- */
  function talk() {
    var tk = $('#tk'); if (!tk) return;
    var card = el('section', 'u8-card'), box = null, st = stLine(card), sb = soonBox(), chosen = ssGet('talk');
    card.setAttribute('aria-label', 'Хиймэл оюунтай ярилцах');
    box = lvBox(card, function (l) { chosen = l; ssSet('talk', l); run(); });
    var MAP = { 'tk-a2': 'A2', 'tk-b1': 'B1', 'tk-b2': 'B2' };
    var run = watch(tk, function () {
      var secs = $$('h2.tk-sec', tk), h1 = $('h1.tk-h', tk);
      if (!secs.length || !h1) { setAttr(tk, 'data-u8cur', null); return; }   // ярилцлагын дотор: карт байхгүй (talk.js put() цэвэрлэнэ)
      var side = $(':scope > .zt-side', tk), body = $(':scope > .zt-body', tk) || tk;
      var host = side || tk;
      if (card.parentNode !== host || host.firstElementChild !== card) host.insertBefore(card, host.firstChild);
      $$('h1', card).forEach(function (x) { if (x !== h1) card.removeChild(x); });   // talk.js list() дахин зурахад хуучин гарчиг үлдэхгүй
      var about = $('.ol-about[data-zb="talk.about"]'); if (about && about.hidden) about = null;
      order(card, h1, about, box, st);
      // хэсэг бүрийг шатаар тэмдэглэх: h2.tk-sec (id tk-a2 / tk-b1 / tk-b2 → тэр шат, бусад нь Анхан шат) ба дараагийн гарчиг хүртэлх элементүүд
      var have = { A1: 1 }, cnt = {}, lv = null;
      [].slice.call(body.children).forEach(function (c) {
        if (c === card || c === sb || (side && c === side)) return;
        if (c.matches('h2.tk-sec')) lv = MAP[c.id] || 'A1';
        if (lv) { setAttr(c, 'data-u8lv', lv); have[lv] = 1; cnt[lv] = (cnt[lv] || 0) + (c.matches('ul.tk-list') ? $$(':scope > li.tk-card', c).length : 0); }
        else setAttr(c, 'data-u8lv', null);
      });
      var cur = chosen || (have[myLv()] ? myLv() : 'A1');
      if (body === host) { if (card.nextElementSibling !== sb) body.insertBefore(sb, card.nextSibling); }   // утсан дээр: карт, дараа нь мэдэгдэл
      else if (body.firstElementChild !== sb) body.insertBefore(sb, body.firstChild);
      setSoon(sb, have[cur] ? null : cur, 'ярилцлагын сэдвүүд');
      setAttr(tk, 'data-u8cur', cur);
      paint(box, cur);
      setSt(st, have[cur] && cnt[cur] ? NAME[cur] + ': ' + cnt[cur] + ' сэдэв' : '');
    }, true);
  }

  /* ---------- 4. Сорил дадлага (soril.js) ---------- */
  function soril() {
    var sr = $('#sr'); if (!sr) return;
    var card = el('section', 'u8-card'), box;
    card.setAttribute('aria-label', 'Сорил дадлага');
    box = lvBox(card, function (l) {
      var h = '#?lvl=' + l; if (g.location.hash !== h) g.location.hash = h;
    });
    watch(sr, function () {
      var pg = (g.location.hash || '').slice(1).split('?')[0], h1 = null;
      if (pg === '') h1 = $$('h1[data-zb$="h1"]', sr).filter(function (x) { return !card.contains(x); })[0] || (card.parentNode === sr ? $('h1', card) : null);
      if (!h1) { setCls(sr, 'u8-on', false); if (card.parentNode) card.parentNode.removeChild(card); return; }
      if (h1.parentNode !== card) { var old = $('h1', card); if (old && old !== h1) card.removeChild(old); }
      if (sr.firstElementChild !== card) sr.insertBefore(card, sr.firstChild);
      setCls(sr, 'u8-on', true);
      var about = $('.ol-about[data-zb="soril.about"]'); if (about && about.hidden) about = null;
      order(card, h1, about, box, null);
      var lvb = $('.ol-lvlist'), cur = 'A1';
      if (lvb) $$('a[aria-current]', lvb).forEach(function (a) { var m = /lvl=(A1|A2|B1|B2)/.exec(a.getAttribute('href') || ''); if (m) cur = m[1]; });
      paint(box, cur);
    }, true);
  }

  /* ---------- 5–6. Үгийн сан, Толь бичиг (learn.html) ---------- */
  function vocab() {
    var vc = $('#vocab'), card = $('#u8-vc > .u8-card'); if (!vc || !card) return;
    var h1 = $('#vc-h1', card), about = $('#ol-about-vocab', card), st = stLine(card), chosen = ssGet('vocab');
    var box = lvBox(card, function (l) { chosen = l; ssSet('vocab', l); run(); });
    var run = watch(vc, function () {
      var hs = $$(':scope > h3.vc-st', vc);
      if (!hs.length) { setAttr(vc, 'data-u8cur', null); if (box.parentNode) box.parentNode.removeChild(box); setSt(st, ''); return; }
      order(card, h1, about, box, st);
      var have = {}, cnt = {}, lv = null;
      [].slice.call(vc.children).forEach(function (c) {
        if (c.matches('h3.vc-st')) { var m = /\((A1|A2|B1|B2)\)/.exec(c.textContent || ''); lv = m ? m[1] : null; if (lv) have[lv] = c; }
        setAttr(c, 'data-u8lv', lv);
        if (lv && c.matches('.vc-grid')) cnt[lv] = (cnt[lv] || 0) + $$('.vc-set', c).filter(function (b) { return !/-x$/.test(b.getAttribute('data-id') || ''); }).length;   // «— Нэмэлт үг» нь тухайн сэдвийн хэсэг (vocab.js «Бүх 14 сэдвийг харах»-тай ижил)
      });
      var cur = chosen && have[chosen] ? chosen : have[myLv()] ? myLv() : have.A1 ? 'A1' : Object.keys(have)[0];
      LV.forEach(function (l) { var b = $('button[data-u8="' + l + '"]', box); if (b) setAttr(b, 'hidden', have[l] ? null : ''); });
      setAttr(vc, 'data-u8cur', cur);
      paint(box, cur);
      setSt(st, cnt[cur] ? NAME[cur] + ': ' + cnt[cur] + ' сэдэв' : '');
    }, false);
  }

  // learn.html#vocab, #dict: vocab.js/dict.js хэсэг рүү scrollIntoView хийж картыг дээш далдалдаг — ачаалах үед (хүн өөрөө гүйлгээгүй бол) хуудсын эхэнд
  function learnTop() {
    if (!$('#u8-vc')) return;
    var user = false, until = Date.now() + 4000;
    function exact() { return /^#(vocab|dict)$/.test(g.location.hash || ''); }
    function top() {
      if (user || Date.now() > until || !exact()) return;
      var c = $((g.location.hash === '#dict' ? '#u8-dc' : '#u8-vc') + ' > .u8-card');
      if (c && c.offsetParent && c.getBoundingClientRect().top < 0) { try { g.scrollTo(0, 0); } catch (e) {} }
    }
    ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (e) { g.addEventListener(e, function () { user = true; }, { passive: true }); });
    g.addEventListener('scroll', top, { passive: true });
    g.addEventListener('hashchange', function () { user = false; until = Date.now() + 1500; g.setTimeout(top, 0); });
    g.addEventListener('load', function () { top(); g.setTimeout(top, 0); });
    g.setTimeout(top, 0);
  }
  function boot() {
    try { learnTop(); } catch (e) {}
    try { libs(); } catch (e) {}
    try { game(); } catch (e) {}
    try { talk(); } catch (e) {}
    try { soril(); } catch (e) {}
    try { vocab(); } catch (e) {}
  }
  g.ZTTUni8 = { version: '1' };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
