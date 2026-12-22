/* Zero to Talk — «← Буцах» товч (ux_1213, эзэн 2026-12-13 00:28: «Ямар нэгэн булан эсвэл нэг зүйл дээр дарж ороод буцах гэсэн товч баймаар байна»).
   Нүүр хуудаснаас бусад бүх хуудсанд, дэд харагдац бүрт зүүн дээд буланд нэг ижил товч. Хаашаа буцах (логик эцэг):
     булан (lesson2, soril, talk, learn#vocab / #dict, grammar, reading, listening, game, place, member …) → Нүүр хуудас;
     Хичээлүүд → хичээл: хичээлийн өөрийн дээд мөрний «✕ Гарах»-ыг «← Буцах» болгоно (хадгалах, цаг зогсоох логик нь хэвээр);
     Дүрмийн / Уншлагын / Сонсох сангийн нэг зүйл → тухайн сангийн жагсаалт; сорилын дэд хуудас → сорилын нүүр (бүтэн сорилын хэсэг → хэсгүүд);
     ярилцлага → сэдвийн жагсаалт; тоглоом явж байхад → тоглоомын жагсаалт. Үгийн сангийн сэдэв (бүтэн дэлгэцийн цонх) vocab.js-д өөрөө.
   Түүх мэдэрдэг: өмнөх хуудас яг тэр эцэг бол history.back() (гүйлгэсэн байрлал хадгалагдана), үгүй бол эцэг рүү шууд. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, KEY = 'ztt_bk', TXT = "Буцах";
  function file() { var p = g.location.pathname, f = p.slice(p.lastIndexOf('/') + 1); return f || 'index.html'; }
  function hash() { return (g.location.hash || '').replace(/^#/, ''); }
  function norm(u) { var a = doc.createElement('a'); a.href = u; var p = a.pathname.replace(/\/index\.html$/, '/'), h = (a.hash || '').replace(/^#$/, ''); return p + h; }
  function stack() { try { return JSON.parse(g.sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function remember() {
    try {
      var s = stack(), here = norm(g.location.href);
      if (s.length > 1 && s[s.length - 2] === here) s.pop();   // буцсан (history.back)
      else if (s[s.length - 1] !== here) s.push(here);
      g.sessionStorage.setItem(KEY, JSON.stringify(s.slice(-30)));
    } catch (e) {}
  }
  function sorilParent(h) {
    var pg = h.split('?')[0], q = h.indexOf('?') >= 0 ? h.slice(h.indexOf('?')) : '', lv = (/[?&]lvl=([A-Z0-9]+)/.exec(q) || [])[1];
    if (!pg || pg === '' || /^\?/.test(h)) return null;
    if (/^part-/.test(pg)) return '#run' + (lv ? '?lvl=' + lv : '');
    if (/^(run|buy|sample|result|history|practice)$/.test(pg)) return '#full' + (lv ? '?lvl=' + lv : '');   // v2_soril_talk: «Бүтэн сорил»-ын хуудас → #full
    if (pg === 'gvp' && /[?&]pt=/.test(q)) return '#gvp';
    return '#' + (lv ? '?lvl=' + lv : '');
  }
  // { href: эцгийн хаяг } эсвэл { act: функц }; null = товч хэрэггүй (нүүр хуудас)
  function parent() {
    var f = file(), h = hash();
    if (f === 'index.html' || f === 'index_v2.html' || f === 'landing.html') return null;
    if (f === 'lesson2.html') return h && !/^\/?$/.test(h) ? { href: 'lesson2.html', same: 1 } : { href: './' };
    if (f === 'soril.html') { var sp = sorilParent(h); return sp ? { href: 'soril.html' + sp, same: 1 } : { href: 'learn.html' }; }   // site6b булан → «Бүх хэсэг»
    if (/^(grammar|reading|listening)\.html$/.test(f) && /^[grl]=/.test(h)) return { href: f, same: 1 };
    if (f === 'learn.html') return h && !/^\/?$/.test(h) ? { href: 'learn.html', same: 1 } : { href: './' };   // site6b Үгийн сан, Толь бичиг → «Бүх хэсэг»; Нүүр зөвхөн learn.html-ийн эцэг   // #topics … → «Бүх хэсэг»
    if (f === 'game.html' && g.history.state && g.history.state.gm) return { act: function () { g.history.back(); } };
    if (f === 'talk.html') {
      var tk = doc.getElementById('tk');
      if (tk && tk.firstChild && !tk.querySelector('.tk-list')) return { act: function () {
        var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('data-list', '1'); b.hidden = true; tk.appendChild(b); b.click(); if (b.parentNode) b.parentNode.removeChild(b);
        try { g.scrollTo(0, 0); } catch (e) {}
      } };
    }
    if (/^(talk|game|grammar|reading|listening)\.html$/.test(f)) return { href: 'learn.html' };   // site6b
    return { href: './' };
  }
  function go(e) {
    if (e) e.preventDefault();
    var p = parent(); if (!p) return;
    var s = stack(), prev = s.length > 1 ? s[s.length - 2] : null;   /* ux5: бүх шатны хичээл, act-аас өмнө */
    if (prev && /lesson2\.html#(?:u|d|a2_|b1_|b2_)\w/.test(prev) && file() !== 'lesson2.html' && g.history.length > 1) { g.history.back(); return; }
    if (p.act) return p.act();
    var target = norm(p.href);   /* ux1: хичээл рүү буцах */
    if (prev && /(grammar|reading|listening)\.html#[grl]=/.test(prev) && prev !== norm(g.location.href) && g.history.length > 1) { g.history.back(); return; }   /* model5v §14: дүрэм → холбогдох хэсэг → Буцах = өмнөх карт/хичээл рүү алхам алхмаар */
    if (prev && prev === target && g.history.length > 1) { g.history.back(); return; }
    if (p.same && norm(p.href).split('#')[0] === norm(g.location.href).split('#')[0]) {
      var nh = p.href.indexOf('#') >= 0 ? p.href.slice(p.href.indexOf('#')) : '';
      if (nh === '' || nh === '#') { try { g.history.pushState(null, '', g.location.pathname + g.location.search); } catch (x) {} try { g.dispatchEvent(new HashChangeEvent('hashchange')); } catch (x) { var ev = doc.createEvent('Event'); ev.initEvent('hashchange', true, true); g.dispatchEvent(ev); } remember(); }
      else g.location.hash = nh;
      try { g.scrollTo(0, 0); } catch (x) {}
      return;
    }
    g.location.href = p.href;
  }
  function label(id) { return '<span class="zt-back-a" aria-hidden="true">←</span><span' + (id ? ' data-zb="ux.back"' : '') + '>' + TXT + '</span>'; }
  // хичээлийн / шалгалтын өөрийн дээд мөрний «✕ Гарах» товчийг ижил загвартай «← Буцах» болгоно (үйлдэл нь хэвээр)
  function engineX() {
    var xs = doc.querySelectorAll('.l2-top .l2-x'), any = false;
    for (var i = 0; i < xs.length; i++) {
      var x = xs[i]; if (!x.offsetParent && !x.getClientRects().length) continue;
      if (x.closest && x.closest('#mp-prog')) continue;
      any = true;
      if (!x.classList.contains('zt-back')) {
        var al = x.getAttribute('aria-label') || ''; x.classList.add('zt-back');
        x.innerHTML = label(false); x.setAttribute('aria-label', TXT + (/\(/.test(al) ? ' ' + al.slice(al.indexOf('(')) : ''));
      }
    }
    return any;
  }
  var bar = null;
  function mainEl() { return doc.querySelector('main') || doc.querySelector('.wrap > .card');   /* audit #2: privacy.html */ }
  function place() {
    var m = mainEl(); if (!m || !m.parentNode) return;
    if (!bar) {
      bar = doc.createElement('div'); bar.className = 'zt-backbar'; bar.id = 'zt-backbar';
      bar.innerHTML = '<button type="button" class="zt-back" id="zt-back" data-href="./">' + label(true) + '</button>'   /* товч: menu.js-ийн лого давхардлын шалгалт a[href="./"]-ыг тоолдог */;
      bar.firstChild.addEventListener('click', go);
    }
    var anchor = m, pv = m.previousElementSibling, nb = doc.getElementById('nv-back');
    if (pv && pv.classList && pv.classList.contains('ol-about')) anchor = pv;
    if (nb && nb.parentNode) anchor = nb;
    var hub = doc.getElementById('nv-hub'); if (hub && doc.body.classList.contains('nv-home')) anchor = hub;   // audit #2: «Бүх хэсэг» — зүүн дээд буланд   // learn.html: хуучин «← Бүх хэсэг»-ийн байранд (Үгийн сан, Толь бичиг main-ээс дээр)
    if (bar.nextElementSibling !== anchor || bar.parentNode !== anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
    var cs = g.getComputedStyle(m);
    bar.style.maxWidth = cs.maxWidth !== 'none' ? cs.maxWidth : '';
    bar.style.paddingLeft = cs.paddingLeft;
    bar.style.boxSizing = cs.boxSizing;
  }

  // audit 2026-12-13 #3: «Тухай» мөр h1-ийн ЯГ ДООР (сорил, ярилцах, тоглоом — h1-ийг скрипт зурдаг тул мөрийг h1-ийн ард зөөнө; дэд хуудсанд нуух)
  var AB = { 'soril.html': function () { var h = hash().split('?')[0]; return h === '' || h === 'full'; },
    'talk.html': function () { return !!doc.querySelector('#tk .tk-list'); },
    'game.html': function () { return !(g.history.state && g.history.state.gm); } };
  var abEl = null;
  function aboutPos() {
    var f = file(), ok = AB[f]; if (!ok) return;
    abEl = abEl || doc.querySelector('.ol-about[data-zb]'); if (!abEl) return;
    var root = mainEl(), h1 = root && root.querySelector('h1');
    if (!h1 || !ok()) { abEl.hidden = true; return; }
    abEl.hidden = false;
    if (h1.nextElementSibling !== abEl) h1.parentNode.insertBefore(abEl, h1.nextSibling);
  }
  var busy = false;
  function update() {
    if (busy) return; busy = true;
    try {
      try { aboutPos(); } catch (e) {}
      var p = parent(), hasX = engineX();
      if (!p) { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); return; }
      place();
      bar.hidden = hasX;   // хичээлийн дээд мөрөнд «← Буцах» аль хэдийн байна
      var a = bar.firstChild; a.setAttribute('data-href', p.href || '');
      a.setAttribute('aria-label', TXT);
    } finally { busy = false; }
  }
  var tm = null;
  function soon() { if (tm) return; tm = g.setTimeout(function () { tm = null; update(); }, 30); }
  function boot() {
    remember(); update();
    g.addEventListener('hashchange', function () { remember(); soon(); });
    g.addEventListener('popstate', function () { remember(); soon(); });
    g.addEventListener('resize', soon);
    if (g.MutationObserver) new g.MutationObserver(soon).observe(doc.body, { childList: true, subtree: true });
  }
  g.ZTTBack = { parent: parent, go: go, update: update, version: '1' };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
