/* Zero to Talk — «Миний булан» товч, ойлгомжтой (ux_1213, эзэн 2026-12-13 00:28: «Миний булан чинь арай нуршуу байна, оновчтой, хэрэглэхэд хялбар болго»).
   Дээрээс доош: 1) товч хураангуй (шатны дугуй x/56, шат, энэ 7 хоног, тасралтгүй өдөр, түвшин тогтоох сорил, утсандаа суулгах);
   2) «Өнөөдрийн төлөвлөгөө» (дараагийн алхам = хуудасны ганц үндсэн товч + өдрийн ажлууд, нийт 4 хүртэл, товчтой);
   3) хаалттай нээгддэг хэсгүүд: Чадвар · Ахицын график ба сорилууд · Хичээлийн ахиц · Давтах зүйл · Үгийн сан ба сангууд · Эрх ба найз урих.
   Шинэ тооцоо, шинэ өгөгдөл үгүй: corner.js-ийн 8 хэсэг, mprog.js-ийн «Миний ахиц» (lesson2.js) хэсгүүдийг байранд нь зөөнө. Давхардсан тоо (x/56 хоёр удаа,
   шат хоёр удаа) нэг л удаа харагдана. Бүх үйлдэл хэвээр, бүгд хүрэх боломжтой. ES5. */
(function (g) {
  'use strict';
  var doc = g.document;
  var TX = {"ux.mb.stage": "Шат: {s}", "ux.mb.week": "Энэ 7 хоногт: {n} хичээл", "ux.mb.streak": "Тасралтгүй: {n} өдөр", "ux.mb.streak0": "Өнөөдөр нэг хичээл үзээд өдөр бүр суралцаж эхлээрэй.", "ux.mb.ring": "{x}/{n} хичээл, давтлага дууссан", "ux.mb.plan.h": "Өнөөдрийн төлөвлөгөө", "ux.mb.plan.none": "Өнөөдрийн ажлаа бүгдийг хийлээ. Маргааш уулзъя!", "ux.mb.s.skill": "Чадвар", "ux.mb.s.chart": "Ахицын график ба сорилууд", "ux.mb.s.lessons": "Хичээлийн ахиц", "ux.mb.s.review": "Давтах зүйл", "ux.mb.s.vocab": "Үгийн сан ба бусад сан", "ux.mb.s.acct": "Эрх ба найз урих", "ux.inst.btn": "Утсандаа суулгах", "ux.mb.ringu": "хичээл, давтлага"};
  function t(id, v) { var s = TX[id] != null ? String(TX[id]) : id; return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? String(v[k]) : m; }) : s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var SECS = [['skill', 'ux.mb.s.skill'], ['chart', 'ux.mb.s.chart'], ['lessons', 'ux.mb.s.lessons'], ['review', 'ux.mb.s.review'], ['vocab', 'ux.mb.s.vocab'], ['acct', 'ux.mb.s.acct']];
  var root = null, sum = null, plan = null, secs = {};

  function build() {
    var app = doc.getElementById('app'); if (!app || doc.getElementById('ux-mb')) return !!app;
    root = doc.createElement('div'); root.id = 'ux-mb'; root.className = 'ux-mb';
    root.innerHTML = '<section class="l2-card mb-card ux-sum" id="ux-sum" aria-label="' + esc(t('ux.mb.plan.h')) + '"></section>' +
      '<section class="l2-card mb-card ux-plan" id="ux-plan" aria-labelledby="ux-plan-h"><h2 id="ux-plan-h" data-zb="ux.mb.plan.h">' + esc(t('ux.mb.plan.h')) + '</h2><div class="ux-plan-b"></div></section>';
    var about = $('.ol-about', app) || $('h1', app);
    about.parentNode.insertBefore(root, about.nextSibling);
    var wrap = doc.createElement('div'); wrap.id = 'ux-secs'; wrap.className = 'ux-secs';
    wrap.innerHTML = SECS.map(function (s) {
      return '<details class="l2-card mb-card ux-sec" id="ux-s-' + s[0] + '"><summary><span class="ux-st" data-zb="' + s[1] + '">' + esc(t(s[1])) + '</span></summary><div class="ux-sec-b"></div></details>';
    }).join('');
    var page = doc.getElementById('mb-page');
    (page && page.parentNode === app ? page : root).parentNode.insertBefore(wrap, page && page.parentNode === app ? page.nextSibling : root.nextSibling);
    sum = $('#ux-sum'); plan = $('#ux-plan .ux-plan-b');
    SECS.forEach(function (s) { secs[s[0]] = $('#ux-s-' + s[0] + ' .ux-sec-b'); });
    return true;
  }
  function put(box, node) { if (node && node.parentNode !== box) box.appendChild(node); }
  function secOf(h) { var s = h && h.closest ? h.closest('section') : null; return s; }

  // «Миний ахиц» (mprog.js / lesson2.js) хэсгүүдийг байранд нь
  function engine() {
    var mp = doc.getElementById('mp-prog'); if (!mp) return;
    mp.hidden = true;
    var fresh = $$('section.l2-card', mp).filter(function (n) { return !n.hasAttribute('data-ux-eng'); });
    if (!fresh.length) return;   // нэг зурагдалтыг нэг л удаа зөөнө
    $$('[data-ux-eng]').forEach(function (n) { if (!mp.contains(n) && n.parentNode) n.parentNode.removeChild(n); });   // хуучин зурагдсан хувилбар
    fresh.forEach(function (n) { n.setAttribute('data-ux-eng', '1'); });
    var pl = secOf($('#l2p-plan', mp)), sk = secOf($('#l2p-sk', mp)), ch = $('#l2p-chs', mp), wt = secOf($('#l2p-t', mp)), dy = secOf($('#l2p-d', mp));
    if (pl) { pl.classList.add('ux-eplan'); put(plan, pl); }
    if (sk) put(secs.skill, sk);
    [ch, wt, dy].forEach(function (n) { if (n) put(secs.chart, n); });
    $$('section.l2-lvl', mp).forEach(function (n) { n.hidden = true; });   // дугуй → дээд хураангуйд
  }
  // corner.js-ийн 8 хэсэг
  function corner() {
    var b = function (n) { return doc.getElementById('cb-b' + n); };
    if (b(6)) { b(6).classList.add('ux-in'); if (plan.firstChild !== b(6)) plan.insertBefore(b(6), plan.firstChild); }
    if (b(1)) { b(1).classList.add('ux-in'); put(sum, b(1)); }
    if (b(2)) { b(2).classList.add('ux-in', 'ux-keeph'); put(secs.lessons, b(2)); }
    if (b(3)) { b(3).classList.add('ux-in', 'ux-keeph'); put(secs.lessons, b(3)); }
    var zam = doc.getElementById('zam'), pa = doc.getElementById('path');
    if (zam) { zam.classList.add('ux-in', 'ux-keeph'); if (pa) put(secs.lessons, pa); put(secs.lessons, zam); }
    if (b(4)) { b(4).classList.add('ux-in', 'ux-keeph'); put(secs.chart, b(4)); }
    if (b(5)) { b(5).classList.add('ux-in'); put(secs.review, b(5)); }
    if (b(7)) { b(7).classList.add('ux-in'); put(secs.vocab, b(7)); }
    if (b(8)) { b(8).classList.add('ux-in'); put(secs.acct, b(8)); }
    var inst = $$('#app > .l2-card.l2-soft').filter(function (c) { return c.querySelector('[data-install]'); })[0];
    if (inst) { inst.classList.add('ux-in', 'ux-keeph'); put(secs.acct, inst); }
  }
  function num(s) { var m = /(\d+)/.exec(s || ''); return m ? +m[1] : 0; }
  function ring(x, n) {
    var r = 30, c = 2 * Math.PI * r, f = n ? Math.max(0, Math.min(1, x / n)) : 0;
    return '<svg class="ux-ring" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="#EEF2F7" stroke-width="8"/>' +
      (f > 0 ? '<circle cx="38" cy="38" r="' + r + '" fill="none" stroke="#2563EB" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 38 38)"/>' : '') + '</svg>' +
      '<span class="ux-ringt"><span><b>' + x + '</b>/' + n + '</span><small>' + esc(t('ux.mb.ringu')) + '</small></span>';
  }
  function summary() {
    var E = g.ZTTMyProg && g.ZTTMyProg.E, a = null;
    try { a = E && E.assess ? E.assess() : null; } catch (e) {}
    var lv = a && a.level ? a.level : { done: 0, of: 56 }, sk = a ? a.streak || 0 : 0, wk = 0;
    var cl = g.ZTTCorner && g.ZTTCorner.last, rl = cl ? { done: cl.x, of: cl.n } : lv;   // audit #1: дугуй = Хичээлүүд, «Хичээлийн ахиц»-тай ижил x/56 (ZTTL2.lessonsDone)
    try {   // lesson2.js drawProgress-ийн «Сүүлийн 7 хоногт N хичээл нэмж дуусгалаа»-тай ижил тооцоо
      var P = E.state() || {}, d0 = g.ZTTL2 && g.ZTTL2.util && g.ZTTL2.util.today ? g.ZTTL2.util.today() : Math.floor((Date.now() + 8 * 36e5) / 864e5);
      var w0 = (P.hist || []).filter(function (z) { return z.d <= d0 - 7; }).pop(); wk = w0 ? Math.max(0, lv.done - Math.round((w0.p || 0) * lv.of / 100)) : ((P.hist || []).length ? lv.done : 0);
    } catch (e) {}
    var b1 = doc.getElementById('cb-b1'), stg = b1 ? $('.mb-count', b1) : null, stage = stg ? stg.textContent.replace(/^[^:]*:\s*/, '') : '';
    var h = '<div class="ux-sumr"><div class="ux-ringw" role="img" aria-label="' + esc(t('ux.mb.ring', { x: rl.done, n: rl.of })) + '">' + ring(rl.done, rl.of) + '</div><ul class="ux-facts">' +
      (stage ? '<li data-zb="ux.mb.stage" data-zbt="' + esc(t('ux.mb.stage')) + '">' + esc(t('ux.mb.stage', { s: stage })) + '</li>' : '') +
      '<li data-zb="ux.mb.week" data-zbt="' + esc(t('ux.mb.week')) + '" class="ux-f-w">' + esc(t('ux.mb.week', { n: wk })) + '</li>' +
      (sk ? '<li data-zb="ux.mb.streak" data-zbt="' + esc(t('ux.mb.streak')) + '" class="ux-f-s">' + esc(t('ux.mb.streak', { n: sk })) + '</li>' : '<li data-zb="ux.mb.streak0" class="ux-f-s">' + esc(t('ux.mb.streak0')) + '</li>') +
      '</ul></div>';
    var uxTok = null; try { uxTok = g.localStorage.getItem('ztt:token'); } catch (e) {}   /* model5v §19.4 */
    var ux6g = !uxTok && !rl.done;   // site6a (ux_a 5): нэвтрэх товч шууд доор нь; тайлбар нэвтрэх товчны дараа; туршилтын товч «Өнөөдрийн төлөвлөгөө»-нд л
    if (ux6g) h = '<div class="ux-guest" style="padding:4px 2px;line-height:1.5"><p><b>Та одоогоор нэвтрээгүй байна.</b></p></div>';
    var top = $('.ux-sumtop', sum);
    if (!top) { top = doc.createElement('div'); top.className = 'ux-sumtop'; sum.insertBefore(top, sum.firstChild); }
    if (top.getAttribute('data-h') !== h) { top.innerHTML = h; top.setAttribute('data-h', h); }
    ux6Guest(ux6g);
    if (!$('.ux-inst')) {
      var bt = doc.createElement('button'); bt.type = 'button'; bt.className = 'mb-btn ux-inst'; bt.setAttribute('data-install', ''); bt.setAttribute('data-zb', 'ux.inst.btn'); bt.hidden = true; bt.textContent = t('ux.inst.btn');
      var ux6w = doc.getElementById('ux-secs');   // site6a (ux_a 5): «Утсандаа суулгах» хуудасны хамгийн доор
      if (ux6w && ux6w.parentNode) { bt.className += ' ux6-inst'; ux6w.parentNode.insertBefore(bt, ux6w.nextSibling); } else sum.appendChild(bt);
      if (g.ZTTInstall && g.ZTTInstall.bind) g.ZTTInstall.bind(bt);
    }
  }
  /* site6a (ux_a 5): нэвтрээгүй үед membership.js-ийн нэвтрэх картыг «Та одоогоор нэвтрээгүй байна.»-гийн шууд доор зөөнө (Google-ийн логик хөндөхгүй).
     Google-ийн товч 5 секундэд гарахгүй бол өөрийн товч + зөвлөгөө. Нэвтрээгүй үед ахицын 5 хэсгийг нууна (Эрх ба найз урих үлдэнэ). */
  var UX6_HIDE = ['skill', 'chart', 'lessons', 'review', 'vocab'];
  function ux6Guest(on) {
    try {
      if (doc.documentElement.hasAttribute('data-mbfree')) {   // 2027-01-02 20:40: эрхгүй хүний «Миний булан» (membership.js freeCards) — нэвтрэх картыг зөөхгүй, зөөсөн бол буцаана
        var lg0 = doc.getElementById('ux6-login'), pg0 = doc.getElementById('mb-page');
        if (lg0 && pg0) { while (lg0.firstChild) pg0.insertBefore(lg0.lastChild, pg0.firstChild); }
        [lg0, doc.getElementById('ux6-gmore')].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
        return;
      }
      var top = $('.ux-sumtop', sum); if (!top) return;
      var lg = doc.getElementById('ux6-login'), more = doc.getElementById('ux6-gmore');
      UX6_HIDE.forEach(function (k) { var d = doc.getElementById('ux-s-' + k); if (d) d.hidden = !!on; });
      if (!on) { [lg, more].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); }); return; }
      if (!lg) { lg = doc.createElement('div'); lg.id = 'ux6-login'; lg.className = 'ux6-login'; }
      if (top.nextSibling !== lg) sum.insertBefore(lg, top.nextSibling);
      var page = doc.getElementById('mb-page'), kids = page ? page.children : [], card = null, i;
      for (i = 0; i < kids.length; i++) if (/\bl2-card\b/.test(kids[i].className) && !/\bcb-b\b/.test(kids[i].className) && (kids[i].querySelector('.mb-gsi') || kids[i].querySelector('h2'))) { card = kids[i]; break; }
      if (card && card.parentNode !== lg) lg.insertBefore(card, lg.firstChild);
      if (!more) {
        more = doc.createElement('div'); more.id = 'ux6-gmore'; more.className = 'ux-guest ux6-gmore';
        more.innerHTML = '<p>Хичээл үзвэл ахиц тань энэ төхөөрөмжид хадгалагдана. Google бүртгэлээрээ нэвтэрвэл ахиц тань бүх төхөөрөмж дээр хадгалагдаж, хиймэл оюун ярианы бичлэгийг тань шалгана.</p>';
      }
      if (lg.nextSibling !== more) sum.insertBefore(more, lg.nextSibling);
      if (!lg.getAttribute('data-fbt')) {
        lg.setAttribute('data-fbt', '1');
        g.setTimeout(function () {
          try {
            var box = doc.getElementById('ux6-login'); if (!box || !doc.body.contains(box) || box.querySelector('.ux6-fb')) return;
            var slot = box.querySelector('.mb-gsi'); if (!slot || slot.querySelector('iframe, div')) return;   // Google-ийн товч гарсан эсвэл апп доторх хөтчийн алхам
            var fb = doc.createElement('div'); fb.className = 'ux6-fb';
            fb.innerHTML = '<button type="button" class="mb-btn mb-pri ux6-gbtn">Google-ээр нэвтрэх</button><p class="l2-mute">Нэвтрэх товч гарахгүй байна уу? ⋯ товчийг дараад «Гадны хөтчөөр нээх» гэснийг сонгоорой.</p>';
            box.appendChild(fb);
            fb.querySelector('button').addEventListener('click', function () {
              try { if (g.google && g.google.accounts && g.google.accounts.id && g.google.accounts.id.prompt) { g.google.accounts.id.prompt(); return; } } catch (e) {}
              try { g.location.reload(); } catch (e) {}
            });
          } catch (e) {}
        }, 5000);
      }
    } catch (e) {}
  }
  function cap() {   // төлөвлөгөө: нийт 4 хүртэл ажил (дараагийн алхам + өдрийн ажил + нэмэлт)
    var items = [];
    if ($('#cb-b6', plan)) items.push($('#cb-b6', plan));
    $$('.ux-eplan ol.l2-plan > li:not(.l2-pdone)', plan).forEach(function (li) { items.push(li); });
    $$('.ux-eplan .mp-x > li', plan).forEach(function (li) { items.push(li); });
    items.forEach(function (n, i) { n.hidden = i >= 4; });
    var xw = $('.ux-eplan .mp-xw', plan); if (xw) xw.hidden = !$$('.mp-x > li', xw).some(function (li) { return !li.hidden; });
  }
  function openFor(id) {
    var n = id && doc.getElementById(id); if (!n) return;
    var d = n.closest && n.closest('details.ux-sec'); if (d && !d.open) d.open = true;
    try { n.scrollIntoView({ block: 'start' }); } catch (e) {}
  }
  function onHash() {
    var h = (g.location.hash || '').slice(1);
    if (h === 'path') openFor('zam'); else if (/^(cb-b\d|zam|ux-s-\w+)$/.test(h)) openFor(h);
  }
  var busy = false;
  function arrange() {
    if (busy) return; busy = true;
    try { if (!build()) return; engine(); corner(); summary(); cap(); } finally { busy = false; }
  }
  var tm = null;
  function soon() { if (tm) return; tm = g.setTimeout(function () { tm = null; arrange(); }, 20); }
  function boot() {
    arrange(); onHash();
    var app = doc.getElementById('app');
    if (app && g.MutationObserver) new g.MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) if (!(ms[i].target.closest && ms[i].target.closest('.ux-sumtop'))) return soon();
    }).observe(app, { childList: true, subtree: true });
    g.addEventListener('hashchange', onHash);
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && doc.getElementById('ux-mb')) { var id = a.getAttribute('href').slice(1); if (/^(cb-b\d|zam|path|ux-s-\w+)$/.test(id)) g.setTimeout(function () { openFor(id === 'path' ? 'zam' : id); }, 0); }
      var nx = e.target.closest && e.target.closest('button#cb-next-go'); if (nx) g.setTimeout(function () { openFor('cb-b5'); }, 0);
      // «Миний ахиц»-ын зөөгдсөн хэсгийн хичээлийн товч → «Хичээлүүд» хуудас (mprog.js-ийн #mp-prog дээрх дүрэмтэй ижил)
      var bt = e.target.closest && e.target.closest('[data-ux-eng] button[data-a]');
      if (bt) {
        var a = bt.getAttribute('data-a'), l = bt.getAttribute('data-l') || '', sid = bt.getAttribute('data-s') || '', r = null;
        if (a === 'open') r = l === 'progress' ? null : l + (sid ? '/' + sid : '');
        else if (a === 'hw') r = l + '/hw'; else if (a === 'review') r = 'review'; else if (a === 'wtest') r = 'test'; else if (a === 'home') r = '';
        if (r !== null) { e.preventDefault(); e.stopPropagation(); g.location.href = 'lesson2.html' + (r ? '#' + r : ''); }
        else if (a === 'chart' && g.ZTTMyProg) {   // «Дүнгийн өөрчлөлт»-ийн чадвар сонгох товч (хөдөлгүүрийн #mp-prog дээрх сонсогч энд хүрэхгүй)
          e.preventDefault(); e.stopPropagation();
          var mp = doc.getElementById('mp-prog');   // товчийг хөдөлгүүрийн root-д буцааж дарна → ACT.chart → бүгдийг дахин зурна (шинэ хэсгүүдийг дахин зөөнө)
          if (mp) { var cp = bt.cloneNode(true); cp.hidden = true; mp.appendChild(cp); try { cp.click(); } catch (x) {} if (cp.parentNode) cp.parentNode.removeChild(cp); }
        }
      }
    }, true);
    if (g.ZTTMyProg && g.ZTTMyProg.E && g.ZTTMyProg.E.ready && g.ZTTMyProg.E.ready.then) g.ZTTMyProg.E.ready.then(soon, soon);
    g.setTimeout(onHash, 900);
  }
  g.ZTTMbUx = { arrange: arrange, version: '1' };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
