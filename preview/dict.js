/* Zero to Talk — «Толь бичиг» (dict.js v1, эзэн 2026-12-06, review/offer_v2_log.md). learn.html-ийн «Үгийн сан»-гийн доор, нэг хэсэг.
   Өгөгдөл: dict.json — нийтлэгдсэн хичээлүүдийн бүх шинэ үг, бэлэн хэллэг (offer_v2_patch.py хичээлийн өгөгдлөөс автоматаар үүсгэнэ;
   шинэ шат нэмэгдэхэд өөрөө өснө). Англи ↔ монгол хайлт; мөр бүр: утга, хичээлийн жишээ өгүүлбэр, дуу (бичлэг байвал түүнийг,
   үгүй бол хөтчийн хоолой: learn.html ZTTLearn.play), «аль хичээлд гарсан» холбоос, «Цээжлэх жагсаалтад нэмэх» (vocab.js ZTTVocab.add).
   Хайлт үргэлж нээлттэй; үгийг дэлгэж үзэх нь өдрийн 3 үнэгүй зүйлд тооцогдоно (зөвхөн төлбөр нээгдсэний дараа: ZTT_LIMIT, membership.js).
   ES5 (iOS 14). */
(function (g) {
  'use strict';
  var doc = g.document, D = null, root, list, q, LIM = 30;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-zа-яөүё0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function play(aid, text) {
    var L = g.ZTTLearn;
    if (L && L.play) { L.play(aid || null, text, false); return; }
    try { var u = new g.SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.85; g.speechSynthesis.cancel(); g.speechSynthesis.speak(u); } catch (e) {}
  }
  function use(k, retry) { try { return !g.ZTT_LIMIT || g.ZTT_LIMIT.use(k, retry) !== false; } catch (e) { return true; } }
  function search(v) {
    var n = norm(v); if (!n) return [];
    var a = [], b = [];
    D.e.forEach(function (x, i) {
      var en = x.n || (x.n = norm(x.en)), mn = x.m || (x.m = norm(x.mn));
      if (en.indexOf(n) === 0 || mn.indexOf(n) === 0) a.push(i); else if (en.indexOf(n) > 0 || mn.indexOf(n) > 0) b.push(i);
    });
    return a.concat(b);
  }
  function row(i) {
    var x = D.e[i];
    return '<li class="dc-it"><button type="button" class="dc-hd" data-i="' + i + '" aria-expanded="false" aria-controls="dc-d' + i + '">' +
      '<b lang="en">' + esc(x.en) + '</b><span>' + esc(x.mn) + '</span></button><div class="dc-bd" id="dc-d' + i + '" hidden></div></li>';
  }
  function detail(i, box) {
    var x = D.e[i], c = D.copy, h = '';
    h += '<div class="dc-acts"><button type="button" data-a="say" data-i="' + i + '">' + esc(c.listen) + '</button>' +
      (x.ex ? '<button type="button" data-a="ex" data-i="' + i + '">' + esc(c.listen_ex) + '</button>' : '') + '</div>';
    if (x.ex) h += '<p class="dc-ex"><span lang="en">' + esc(x.ex) + '</span>' + (x.exmn ? '<br><span class="dc-exmn">' + esc(x.exmn) + '</span>' : '') + '</p>';
    if (x.l && x.l.length) h += '<p class="dc-ls">' + esc(c.where) + ' ' + x.l.map(function (id) { var L = D.lessons[id] || {}; return '<a href="lesson2.html#' + esc(id) + '">' + esc((L.c || id) + ' · ' + (L.t || '')) + '</a>'; }).join(', ') + '</p>';
    var has = g.ZTTVocab && g.ZTTVocab.has && g.ZTTVocab.has(x.en);
    h += '<button type="button" class="dc-add" data-a="add" data-i="' + i + '"' + (has ? ' disabled' : '') + '>' + esc(has ? c.added : c.add) + '</button>';
    box.innerHTML = h;
  }
  function draw() {
    var v = q.value, ids = search(v), c = D.copy;
    if (!norm(v)) { list.innerHTML = ''; root.querySelector('.dc-n').textContent = c.hint.replace('{n}', nf(D.e.length)); return; }
    root.querySelector('.dc-n').textContent = ids.length ? c.found.replace('{n}', nf(ids.length)) : c.none;   // site6b
    list.innerHTML = ids.slice(0, LIM).map(row).join('') + (ids.length > LIM ? '<li class="dc-more">' + esc(c.more.replace('{n}', ids.length - LIM)) + '</li>' : '');
  }
  function open(btn) {
    var i = +btn.getAttribute('data-i'), box = doc.getElementById('dc-d' + i); if (!box) return;
    if (btn.getAttribute('aria-expanded') === 'true') { btn.setAttribute('aria-expanded', 'false'); box.hidden = true; return; }
    if (!use('dict:' + norm(D.e[i].en).slice(0, 60), function () { open(btn); })) return;
    detail(i, box); box.hidden = false; btn.setAttribute('aria-expanded', 'true');
    play(D.e[i].aid, D.e[i].say || D.e[i].en);
  }
  function nf(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }   // site6b 2 722
  var SUG = ['hello', 'thank you', 'how much', 'family', 'work', 'today'];
  function click(e) {
    var b = e.target.closest && e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.classList.contains('dc-sg')) { q.value = b.getAttribute('data-q'); draw(); try { q.focus(); } catch (x) {} return; }   // site6b
    if (b.classList.contains('dc-hd')) return open(b);
    var i = +b.getAttribute('data-i'), x = D.e[i], a = b.getAttribute('data-a'); if (!x) return;
    if (a === 'say') play(x.aid, x.say || x.en);
    else if (a === 'ex') play(x.xaid, x.ex);
    else if (a === 'add') {
      var ok = g.ZTTVocab && g.ZTTVocab.add ? g.ZTTVocab.add({ en: x.en, mn: x.mn, ex: x.ex, exmn: x.exmn, aid: x.aid, xaid: x.xaid, say: x.say }) : false;
      b.disabled = true; b.textContent = D.copy.added;
      var s = root.querySelector('.dc-live'); if (s) s.textContent = ok ? D.copy.added_live.replace('{w}', x.en) : D.copy.added;
    }
  }
  function start(d) {
    D = d; var c = d.copy;
    try { if (!doc.getElementById('s6b-dict')) { var st = doc.createElement('style'); st.id = 's6b-dict'; st.textContent = '.dc-sug{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 4px}.dc-sgl{font-size:15px;color:#5B6478;margin-right:2px}.dc-sug .dc-sg{min-height:44px;padding:8px 14px;border:1px solid #C9D6F2;border-radius:999px;background:#fff;color:#1D4ED8;font:600 16px Montserrat,system-ui,sans-serif;cursor:pointer}.dc-sug .dc-sg:hover{background:#EFF4FF}'; (doc.head || doc.documentElement).appendChild(st); } } catch (x) {}   // site6b
    root.innerHTML = '<h2 id="dc-h" class="dc-h">' + esc(c.h) + '</h2><p class="dc-p">' + esc(c.p) + '</p>' +
      '<label class="dc-lbl" for="dc-q">' + esc(c.label) + '</label><input id="dc-q" class="dc-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(c.ph) + '">' +
      '<div class="dc-sug" role="group" aria-label="Жишээ хайлт"><span class="dc-sgl">Жишээ нь:</span>' + SUG.map(function (w) { return '<button type="button" class="dc-sg" lang="en" data-q="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' +   // site6b
      '<p class="dc-n" aria-live="polite"></p><p class="dc-live sr" role="status" aria-live="polite"></p><ul class="dc-ul" role="list"></ul>';
    list = root.querySelector('.dc-ul'); q = root.querySelector('#dc-q');
    var t = null; q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(draw, 120); });
    root.addEventListener('click', click);
    draw();
    if (/^#dict(-|$)/.test(location.hash)) { var w = decodeURIComponent(location.hash.slice(6)); if (w) { q.value = w; draw(); } try { root.scrollIntoView({ block: 'start' }); } catch (e) {} }
  }
  function init() {
    root = doc.getElementById('dict'); if (!root) return;
    fetch('dict.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(start, function () {
      root.innerHTML = '<p class="dc-p">Толь бичгийг ачаалж чадсангүй. Интернэт холболтоо шалгаад хуудсаа дахин ачаалаарай.</p>';
    });
  }
  g.ZTTDict = { search: function (v) { return D ? search(v).map(function (i) { return D.e[i]; }) : []; } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
