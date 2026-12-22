/* Zero to Talk — суралцах зүйлийн 3 төлөв (эзэн 2026-12-12 22:02; review/libs_log.md «Төлөв»). ES5.
   ✓ Дууссан (ногоон) · ○ Үзээгүй (саарал) · ! Анхаарах (алт) — өнгө дангаараа биш: тэмдэг + үг, шалтгаан нь жижиг бичгээр.
   «Анхаарах» дүрэм (зөвхөн хадгалагдсан өгөгдлөөс):
     хичээл — хичээлээ дуусгасан ч гэрийн даалгавар илгээгээгүй; эсвэл хичээлийн дүн 50%-иас доош (хичээлийн «Анхаарах» мужтай ижил);
              эсвэл ztt_mistakes_v1-д тухайн хичээлийн алдаа нийт 3 ба түүнээс олон; шалгалт — өгсөн ч тэнцээгүй (80%).
     бүлэг (Миний булан) — бүлгийн аль нэг хичээл «Анхаарах»; Үгийн сан — давтах хугацаа нь өнгөрсөн үгтэй сэдэв;
     Дүрмийн сан / Уншлагын сан / Сонсох сан — сүүлд хариулахад алдсан асуулттай; сорил — 80%-иас доош эсвэл дуусгаагүй.
   Дууссан — хичээл: дууссан (даалгавартай бол илгээсэн); бүлэг: бүх хичээл; Үгийн сан: сэдвийн бүх үгийг эхэлсэн; сан: үзсэн; сорил: 80%+.
   Үзээгүй — эхлээгүй. Эхэлсэн боловч дуусаагүй зүйлд тэмдэг тавихгүй (одоогийн хичээлийн тодруулга хэвээр). */
(function (g) {
  'use strict';
  var doc = g.document;
  var TX = {"st.done": "Дууссан", "st.todo": "Үзээгүй", "st.warn": "Давтах хэрэгтэй", "st.legendL": "Төлөвийн тайлбар", "st.why.hw": "Гэрийн даалгавар илгээгээгүй", "st.why.low": "Дүн 50%-иас доош", "st.why.mist": "Алдаа олон", "st.why.exam": "Шалгалтад тэнцээгүй", "st.why.due": "Давтах хугацаа нь өнгөрсөн үг бий", "st.why.unfin": "Дуусгаагүй", "st.why.soril": "80%-иас доош", "st.why.quiz": "Алдсан асуулттай"};
  function t(id) { return TX[id] != null ? String(TX[id]) : id; }
  function ls(k, d) { try { var v = g.localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var IX = null, IXP = null, VJ = null;
  function index() {
    if (IXP) return IXP;
    IXP = (g.fetch ? fetch('lessons2/index.json').then(function (r) { return r.json(); }) : Promise.reject()).then(function (ix) { IX = {}; (ix.lessons || []).forEach(function (m) { if (m && m.id) IX[m.id] = m; }); }, function () { IX = {}; });
    return IXP;
  }
  function mistakesBy() {
    var d = ls('ztt_mistakes_v1', null), by = {};
    if (d && d.items) Object.keys(d.items).forEach(function (k) { var it = d.items[k]; if (it && it.lessonId) by[it.lessonId] = (by[it.lessonId] || 0) + (Number(it.count) || 0); });
    return by;
  }
  function hwSent(h) { return !!(h && (h.sent || /^(sent|sending|queued|checked)$/.test(String(h.status || '')))); }
  /* хичээлийн төлөв: { s: 'done'|'todo'|'warn'|'', why } */
  function lesson(id, P, MB) {
    P = P || ls('ztt:l2:prog', {}) || {}; MB = MB || mistakesBy();
    var m = (IX && IX[id]) || {}, done = !!(P.done && P.done[id]), res = P.res && P.res[id], hw = P.hw && P.hw[id], pos = P.pos && P.pos[id];
    var ex = /^(a2_|b1_|b2_)?d(\d+)_exam/.exec(id);   // b2_site v1: Ахисан 30 + N   // b1_site v1: шатны дугаар (Суурь 10 + N, Дунд 20 + N; a2_site/b1_site namespacing)
    if (ex) {
      var X = P.exams && (P.exams[(ex[1] === 'b2_' ? 30 : ex[1] === 'b1_' ? 20 : ex[1] === 'a2_' ? 10 : 0) + Number(ex[2])] || P.exams[id]);
      if (X && X.passed) return { s: 'done' };
      if (X && X.att && X.att.length) return { s: 'warn', why: t('st.why.exam') };
      return { s: done ? 'done' : 'todo' };
    }
    if (done && m.hasHw && !hwSent(hw)) return { s: 'warn', why: t('st.why.hw') };
    if (done && res && res.ov == null && res.sk && res.sp) { var uxN = 0, uxS = 0; for (var uxI = 0; uxI < 4; uxI++) { uxN += (res.sk[uxI] || [0, 0])[1]; uxS += res.sp[uxI] || 0; }
      if (uxN >= 4 && (uxN - uxS) * 2 < uxN) return { s: 'warn', why: 'Дутуу: алгассан асуулттай' }; }   /* model5v §19.1 */
    if (done && res && typeof res.ov === 'number' && res.ov < 50) return { s: 'warn', why: t('st.why.low') };
    if ((MB[id] || 0) >= 3) return { s: 'warn', why: t('st.why.mist') };
    if (done) return { s: 'done' };
    if (pos && pos.i > 0) return { s: '' };
    return { s: 'todo' };
  }
  function badge(s, why) {
    var lab = s === 'done' ? '✓ ' + t('st.done') : s === 'warn' ? '! ' + t('st.warn') : '○ ' + t('st.todo');
    return '<span class="zs-b zs-' + s + '"><span aria-hidden="true">' + lab.charAt(0) + '</span> ' + esc(lab.slice(2)) + (why ? '<span class="zs-why"> · ' + esc(why) + '</span>' : '') + '</span>';
  }
  function mark(el, st, opt) {
    if (!el || !st) return;
    el.classList.remove('zs-done', 'zs-todo', 'zs-warn');
    var old = el.querySelector(':scope > .zs-b, .zs-slot > .zs-b'); if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!st.s) return;
    el.classList.add('zs-' + st.s);
    if (opt && opt.noDoneBadge && st.s === 'done') return;
    var host = (opt && opt.host && el.querySelector(opt.host)) || el;
    host.insertAdjacentHTML('beforeend', badge(st.s, st.why));
  }
  function legend(lk) {   // site6a (ux_a 8): lk = «🔒 …» тайлбар
    return '<p class="zs-legend" aria-label="' + esc(t('st.legendL')) + '">' + badge('done') + badge('todo') + badge('warn') + (lk ? '<span class="zs-b zs-lock"><span aria-hidden="true">🔒</span> ' + esc(lk) + '</span>' : '') + '</p>';
  }
  function addLegend(before, lk) { if (!before || !before.parentNode || (before.previousElementSibling && before.previousElementSibling.classList.contains('zs-legend'))) return; before.insertAdjacentHTML('beforebegin', legend(lk)); }

  /* ---------- хуудас бүрийн жагсаалт ---------- */
  function run() {
    var P = ls('ztt:l2:prog', {}) || {}, MB = mistakesBy();
    // Хичээлүүд (lesson2.html)
    var list = doc.querySelector('.l2-list');
    if (list) {
      var lis = list.querySelectorAll('.l2-li[data-l]');
      for (var i = 0; i < lis.length; i++) { var s0 = lesson(lis[i].getAttribute('data-l'), P, MB); if (s0.s === 'todo' && (lis[i].classList.contains('lock') || lis[i].classList.contains('cur'))) s0 = { s: '' };   /* site7: одоогийн мөрөнд ч */ mark(lis[i], s0, { host: '.l2-lit', noDoneBadge: true }); }   // 🔒 түгжээтэйд «Үзээгүй» тавихгүй
      if (lis.length) addLegend(list, list.getAttribute('data-lockn'));
    }
    // Миний булан: бүлгийн мөр, үзсэн хичээлүүд
    var us = doc.querySelectorAll('.cb-units > li[data-ids]');
    for (var u = 0; u < us.length; u++) {
      var ids = us[u].getAttribute('data-ids').split(' '), sts = ids.map(function (id) { return lesson(id, P, MB); });
      var w = sts.filter(function (x) { return x.s === 'warn'; })[0], all = sts.every(function (x) { return x.s === 'done'; }), none = sts.every(function (x) { return x.s === 'todo'; });
      mark(us[u], w ? { s: 'warn', why: w.why } : all ? { s: 'done' } : none ? { s: 'todo' } : { s: '' }, { host: '.cb-un' });
    }
    if (us.length) addLegend(us[0].parentNode);
    var hs = doc.querySelectorAll('.mb-hist > li > a[href^="lesson2.html#"]');
    for (var h = 0; h < hs.length; h++) mark(hs[h].parentNode, lesson(hs[h].getAttribute('href').split('#')[1], P, MB));
    // Сургалтын зам (path.js): aria-controls="wp-l-<id>"
    var ws = doc.querySelectorAll('.wp-ls > li > .wp-lh[aria-controls^="wp-l-"]');
    for (var k = 0; k < ws.length; k++) mark(ws[k], lesson(ws[k].getAttribute('aria-controls').slice(5), P, MB), { host: '.wp-lt' });
    var wl = doc.querySelector('#wp-path'); if (ws.length && wl && !wl.querySelector('.zs-legend')) wl.insertAdjacentHTML('afterbegin', legend());
    // Үгийн сан: сэдэв
    var sets = doc.querySelectorAll('.vc-set[data-id]');
    if (sets.length && VJ) {
      var V = ls('ztt:vocab', {}) || {}, W = V.w || {}, today = Math.floor((Date.now() + 8 * 36e5) / 864e5);
      for (var s = 0; s < sets.length; s++) {
        var sid = sets[s].getAttribute('data-id'), tot = VJ[sid] || 0, st = 0, due = 0;
        Object.keys(W).forEach(function (wk) { var x = W[wk] || {}; if (x.s === sid) { st++; if (x.due < today) due++; } });
        mark(sets[s], due ? { s: 'warn', why: t('st.why.due') } : !st ? { s: 'todo' } : tot && st >= tot ? { s: 'done' } : { s: '' });
      }
      addLegend(sets[0].parentNode.querySelector('.vc-set') === sets[0] ? sets[0] : sets[0]);
    }
    // Сорил дадлага: өмнөх дүнгүүд
    var sh = doc.querySelectorAll('.sr-hist[data-ov]');
    for (var q = 0; q < sh.length; q++) {
      var ov = Number(sh[q].getAttribute('data-ov')), un = sh[q].getAttribute('data-st') === 'unfinished';
      mark(sh[q], un ? { s: 'warn', why: t('st.why.unfin') } : ov >= 80 ? { s: 'done' } : { s: 'warn', why: t('st.why.soril') });
    }
    if (sh.length) addLegend(sh[0]);
  }
  var tm = 0, busy = false;
  function soon() { if (busy) return; clearTimeout(tm); tm = setTimeout(function () { busy = true; try { run(); } catch (e) {} setTimeout(function () { busy = false; }, 0); }, 120); }
  function boot() {
    var need = [index()];
    if (doc.querySelector('#vc, .vc, [data-vocab]') || /learn\.html/.test(g.location.pathname)) need.push((g.fetch ? fetch('vocab.json').then(function (r) { return r.json(); }) : Promise.reject()).then(function (d) {
      VJ = {}; (d.sets || []).forEach(function (x) { VJ[x.id] = (x.words || []).length; });
    }, function () { VJ = {}; }));
    Promise.all(need).then(function () {
      run();
      if (g.MutationObserver) new g.MutationObserver(soon).observe(doc.body, { childList: true, subtree: true });
    });
  }
  g.ZTTStatus = { lesson: lesson, legend: legend, badge: badge, mark: mark, run: function () { run(); }, ready: index };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
