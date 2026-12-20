/* Zero to Talk — «Батламж» (batlamj.html) ба нийтийн шалгах хуудас (check.html). batlamj.js v1 (review/final_batlamj_log.md).
 * Сервер: final.gs. batlamj.html — нэвтэрсэн суралцагч өөрийн батламжийг (action 'final' {get:1}) харж, хэвлэж, зураг болгон татна.
 *   Бичих, ярих оноо хиймэл оюун үнэлсний дараа серверт шинэчлэгдэнэ: хуудсыг нээх бүрт сервер дахин уншина.
 * check.html?id=ZT-… — нэвтрэхгүй (action 'batCheck'): зөвхөн нэр, олгосон огноо, сургалтын шат. Имэйл, оноо харуулахгүй.
 * Зураг (PNG): canvas дээр зурна. Гадны сайт, номын сан ашиглахгүй. LINES-ийг final_patch.py шалгалтын өгөгдлөөс (exam.final.certificate.lines) бичнэ.
 * ES2017 хүртэлх синтакс.
 */
(function (global) {
  'use strict';
  var doc = global.document, C = global.ZTT_CONFIG || {};
  var LINES = {"A1": ["Zero to Talk · Англи хэлний цахим сургалт", "Анхан шатыг дүүргэсний батламж", "{нэр}", "Анхан шатны 12 бүлгийг үзэж, эцсийн шалгалтад тэнцэв.", "Эцсийн шалгалт: {auto}/30 · Бичих: {w}/10 · Ярих: {s}/10", "Олгосон огноо: {огноо} · Дугаар: {id}"], "A2": ["Zero to Talk · Англи хэлний цахим сургалт", "Суурь шатыг дүүргэсний батламж", "{нэр}", "Суурь шатны 12 бүлгийг үзэж, эцсийн шалгалтад тэнцэв.", "Эцсийн шалгалт: {auto}/27 · Бичих: {w}/10 · Ярих: {s}/10", "Олгосон огноо: {огноо} · Дугаар: {id}"], "B1": ["Zero to Talk · Англи хэлний цахим сургалт", "Дунд шатыг дүүргэсний батламж", "{нэр}", "Дунд шатны 12 бүлгийг үзэж, эцсийн шалгалтад тэнцэв.", "Эцсийн шалгалт: {auto}/27 · Бичих: {w}/10 · Ярих: {s}/10", "Олгосон огноо: {огноо} · Дугаар: {id}"], "B2": ["Zero to Talk · Англи хэлний цахим сургалт", "Ахисан шатыг дүүргэсний батламж", "{нэр}", "Ахисан шатны 12 бүлгийг үзэж, эцсийн шалгалтад тэнцэв.", "Эцсийн шалгалт: {auto}/27 · Бичих: {w}/10 · Ярих: {s}/10", "Олгосон огноо: {огноо} · Дугаар: {id}"]};
  var ID_RE = /^ZT-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;
  var MSG_NET = 'Интернэт холболтоо шалгаад дахин оролдоорой.';

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function get(k) { try { var v = localStorage.getItem('ztt:' + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function api(body) {
    if (!C.API_URL) return Promise.resolve({ ok: false, error: 'net' });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (j) { return j || { ok: false, error: 'net' }; },
      function () { return { ok: false, error: 'net' }; });
  }
  function qid() { var m = /[?&]id=([^&#]+)/.exec(global.location.search || ''); var v = m ? decodeURIComponent(m[1]).trim().toUpperCase() : ''; return ID_RE.test(v) ? v : ''; }
  // «2026 оны 12-р сарын 5»
  function dateMn(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? m[1] + ' оны ' + Number(m[2]) + '-р сарын ' + Number(m[3]) : ''; }
  function checkUrl(id) { try { return new URL('check.html?id=' + encodeURIComponent(id), global.location.href).href; } catch (e) { return 'check.html?id=' + id; } }
  // Бичих, ярих: тоо → «8/10»; null → «үнэлж байна»; «-» → «дүнгүй»
  function lineText(t, c) {
    var sc = function (v, k) { return v === '-' ? k + ': дүнгүй' : v == null ? k + ': үнэлж байна' : null; };
    return t.replace(/Бичих: \{w\}\/10/, function (m0) { return sc(c.w, 'Бичих') || m0; }).replace(/Ярих: \{s\}\/10/, function (m0) { return sc(c.s, 'Ярих') || m0; })
      .replace('{нэр}', c.name).replace('{auto}', c.auto).replace('{w}', c.w).replace('{s}', c.s).replace('{огноо}', dateMn(c.date)).replace('{id}', c.id);
  }
  function lines(c) { return (LINES[LINES[c.lv] && LINES[c.lv].length ? c.lv : 'A1'] || []).map(function (t) { return lineText(t, c); }); }
  var LOGO = '<svg class="bt-logo" viewBox="0 0 120 110" aria-hidden="true"><rect x="4" y="4" width="112" height="84" rx="28" fill="#2563EB"/><path d="M30 84 L20 106 L54 84 Z" fill="#2563EB"/>' +
    '<text x="60" y="66" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="56" font-weight="800" fill="#fff">0</text></svg>';
  function paperHtml(c) {
    var L = lines(c);
    return '<div class="bt-paper" id="bt-paper" role="img" aria-label="' + esc(L.join('. ')) + '">' + LOGO +
      '<p class="bt-brand">' + esc(L[0]) + '</p><p class="bt-title">' + esc(L[1]) + '</p><p class="bt-name">' + esc(L[2]) + '</p><div class="bt-line"></div>' +
      '<p class="bt-what">' + esc(L[3]) + '</p><p class="bt-sc">' + esc(L[4]) + '</p><p class="bt-meta">' + esc(L[5]) + '</p>' +
      '<p class="bt-chk">Шалгах: ' + esc(checkUrl(c.id)) + '</p></div>';
  }

  /* ---------- Зураг (PNG): canvas ---------- */
  function fit(ctx, text, max, size, weight) {
    var s = size; ctx.font = weight + ' ' + s + 'px Montserrat, system-ui, sans-serif';
    while (s > 20 && ctx.measureText(text).width > max) { s -= 2; ctx.font = weight + ' ' + s + 'px Montserrat, system-ui, sans-serif'; }
    return s;
  }
  function draw(c) {
    var W = 2000, H = 1414, cv = doc.createElement('canvas'); cv.width = W; cv.height = H;
    var x = cv.getContext('2d'), L = lines(c), mid = W / 2;
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#2563EB'; x.lineWidth = 28; x.strokeRect(14, 14, W - 28, H - 28);
    x.strokeStyle = '#A9D8D0'; x.lineWidth = 4; x.strokeRect(52, 52, W - 104, H - 104);
    // лого: цэнхэр бөмбөлөг «0»
    var lx = mid - 80, ly = 120, r = 46;
    x.fillStyle = '#2563EB'; x.beginPath(); x.moveTo(lx + r, ly); x.lineTo(lx + 160 - r, ly); x.quadraticCurveTo(lx + 160, ly, lx + 160, ly + r); x.lineTo(lx + 160, ly + 120 - r);
    x.quadraticCurveTo(lx + 160, ly + 120, lx + 160 - r, ly + 120); x.lineTo(lx + 72, ly + 120); x.lineTo(lx + 28, ly + 152); x.lineTo(lx + 40, ly + 120); x.lineTo(lx + r, ly + 120);
    x.quadraticCurveTo(lx, ly + 120, lx, ly + 120 - r); x.lineTo(lx, ly + r); x.quadraticCurveTo(lx, ly, lx + r, ly); x.closePath(); x.fill();
    x.fillStyle = '#FFFFFF'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 84px Montserrat, system-ui, sans-serif'; x.fillText('0', mid, ly + 64);
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#55566E'; fit(x, L[0], 1700, 40, '600'); x.fillText(L[0], mid, 360);
    x.fillStyle = '#1D4ED8'; fit(x, L[1], 1760, 84, '800'); x.fillText(L[1], mid, 490);
    x.fillStyle = '#1E2140'; fit(x, L[2], 1700, 104, '800'); x.fillText(L[2], mid, 660);
    x.fillStyle = '#2563EB'; x.fillRect(mid - 460, 700, 920, 6);
    x.fillStyle = '#1E2140'; fit(x, L[3], 1760, 46, '500'); x.fillText(L[3], mid, 800);
    fit(x, L[4], 1760, 42, '700'); x.fillText(L[4], mid, 900);
    x.fillStyle = '#55566E'; fit(x, L[5], 1760, 34, '500'); x.fillText(L[5], mid, 1040);
    var u = 'Шалгах: ' + checkUrl(c.id); fit(x, u, 1760, 28, '500'); x.fillText(u, mid, 1100);
    return cv;
  }
  function fontsReady() {
    try {
      if (!doc.fonts || !doc.fonts.load) return Promise.resolve();
      var all = Promise.all(['800 40px Montserrat', '700 40px Montserrat', '600 40px Montserrat', '500 40px Montserrat'].map(function (f) { return doc.fonts.load(f, 'Аа'); }));
      return Promise.race([all, new Promise(function (r) { setTimeout(r, 2500); })]).then(function () {}, function () {});
    } catch (e) { return Promise.resolve(); }
  }
  function png(c, btn) {
    if (btn) btn.disabled = true;
    return fontsReady().then(function () {
      var cv = draw(c), name = 'batlamj-' + c.id + '.png';
      var save = function (url, revoke) {
        var a = doc.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener'; doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        if (revoke) setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      };
      return new Promise(function (res) {
        if (cv.toBlob) cv.toBlob(function (b) { if (b) save(URL.createObjectURL(b), true); else save(cv.toDataURL('image/png')); res(cv); }, 'image/png');
        else { save(cv.toDataURL('image/png')); res(cv); }
      });
    }).then(function (cv) { if (btn) btn.disabled = false; global.__btPng = cv.width + 'x' + cv.height; return cv; }, function () { if (btn) btn.disabled = false; });
  }

  /* ---------- batlamj.html ---------- */
  function cert(el) {
    var tok = get('token'), id = qid(), me = null;
    var chk = id ? '<a class="bt-btn" href="check.html?id=' + encodeURIComponent(id) + '">Энэ батламжийг шалгах</a>' : '';
    if (!el.__bt) { el.__bt = 1; el.addEventListener('click', onClick); }
    function msg(h, p, extra) { el.innerHTML = '<div class="l2-card bt-card"><h1 class="bt-h" tabindex="-1">' + esc(h) + '</h1><p>' + esc(p) + '</p><div class="bt-row">' + (extra || '') + '</div></div>'; focusH(); }
    if (!tok) return msg('Батламжаа харахын тулд нэвтэрээрэй', 'Шалгалт өгсөн Google бүртгэлээрээ «Хичээл» хуудсаар нэвтэрсний дараа энэ хуудсыг дахин нээгээрэй.',
      '<a class="bt-btn bt-pri" href="lesson2.html">Хичээл рүү очих</a>' + chk);
    el.innerHTML = '<p class="bt-mute">Ачаалж байна…</p>';
    return api(id ? { action: 'final', token: tok, get: 1, id: id } : { action: 'final', token: tok, get: 1, lv: ((/[?&]lv=(A2|B1|B2)\b/.exec(global.location.search || '') || [])[1]) || 'A1' }).then(function (j) {
      if (!j || !j.ok) {
        if (j && j.error === 'auth') return msg('Дахин нэвтэрээрэй', 'Нэвтрэх хугацаа дууссан байна. «Хичээл» хуудсаар дахин нэвтэрсний дараа энэ хуудсыг нээгээрэй.', '<a class="bt-btn bt-pri" href="lesson2.html">Хичээл рүү очих</a>' + chk);
        return msg('Батламжийг ачаалж чадсангүй', MSG_NET, '<button type="button" class="bt-btn bt-pri" data-bt="again">Дахин оролдох</button>');
      }
      me = j.cert;
      if (!me) return msg('Танд батламж хараахан алга', 'Аль нэг шатны эцсийн шалгалтад тэнцсэний дараа батламж таны нэр дээр бэлэн болно.', '<a class="bt-btn bt-pri" href="lesson2.html">Хичээл рүү очих</a>' + chk);
      if (!me.named) return msg('Эхлээд нэрээ баталгаажуулаарай', 'Батламж дээр бичигдэх нэрээ эцсийн шалгалтын дүнгийн хуудсанд баталгаажуулаарай. Дараа нь энэ хуудсанд батламж тань гарна.',
        '<a class="bt-btn bt-pri" href="lesson2.html#' + (me.lv === 'A2' ? 'a2_d6_exam' : me.lv === 'B1' ? 'b1_d6_exam' : me.lv === 'B2' ? 'b2_d6_exam' : 'd6_exam') + '">Дүнгийн хуудас руу очих</a>');
      var wait = me.w == null || me.s == null;
      el.innerHTML = '<div class="bt-noprint l2-card bt-card"><h1 class="bt-h" tabindex="-1">Таны батламж</h1>' +
        '<p>Батламжаа хэвлэж эсвэл зураг болгон татаж авч болно. Хэвлэхдээ цаасаа хэвтээ байрлалаар сонгоорой.</p>' +
        (wait ? '<p class="bt-note">Бичих, ярих хэсгийн оноог хиймэл оюун үнэлсний дараа энд нэмэгдэнэ. Энэ хуудсыг дараа дахин нээгээрэй.</p>' : '') +
        '<div class="bt-row"><button type="button" class="bt-btn bt-pri" data-bt="print">Хэвлэх</button><button type="button" class="bt-btn" data-bt="png">Зураг болгон татах</button></div>' +
        '<p class="bt-mute">Таны батламжийг бусад хүн дугаараар нь шалгах хуудаснаас шалгана. Тэнд зөвхөн таны нэр, олгосон огноо, сургалтын шат харагдана.</p></div>' +
        paperHtml(me);
      focusH();
    });
    function focusH() { var h = el.querySelector('h1'); if (h && h.focus) h.focus(); }
    function onClick(ev) {
      var b = ev.target.closest ? ev.target.closest('[data-bt]') : null; if (!b) return;
      var k = b.getAttribute('data-bt');
      if (k === 'print') global.print();
      else if (k === 'png' && me) png(me, b);
      else if (k === 'again') cert(el);
    }
  }

  /* ---------- check.html (нийтийн) ---------- */
  function check(el) {
    var id0 = qid(), raw = (/[?&]id=([^&#]+)/.exec(global.location.search || '') || [])[1];
    el.innerHTML = '<div class="l2-card bt-card"><h1 class="bt-h" tabindex="-1">Батламж шалгах</h1>' +
      '<p>Zero to Talk · Англи хэлний цахим сургалтын батламжийн дугаарыг оруулаад шалгаарай.</p>' +
      '<div class="bt-form"><label for="bt-id">Батламжийн дугаар</label><input class="bt-in" id="bt-id" autocomplete="off" autocapitalize="characters" spellcheck="false" lang="en" placeholder="ZT-XXXX-XXXX-XXXX" value="' + esc(id0 || (raw ? decodeURIComponent(raw).slice(0, 20) : '')) + '">' +
      '<button type="button" class="bt-btn bt-pri" data-bt="go">Шалгах</button></div><div id="bt-res" aria-live="polite"></div>' +
      '<p class="bt-mute">Энэ хуудас зөвхөн батламж эзэмшигчийн нэр, олгосон огноо, сургалтын шатыг харуулна.</p></div>';
    var box = el.querySelector('#bt-res'), inp = el.querySelector('#bt-id'), busy = false;
    function show(h) { box.innerHTML = h; }
    function go() {
      if (busy) return;
      var id = String(inp.value || '').trim().toUpperCase().replace(/\s+/g, '');
      if (!ID_RE.test(id)) return show('<p class="bt-bad">Дугаар ZT-XXXX-XXXX-XXXX хэлбэртэй байна. Дугаараа шалгаад дахин оруулаарай.</p>');
      busy = true; show('<p class="bt-mute">Шалгаж байна…</p>');
      try { if (global.history && global.history.replaceState) global.history.replaceState(null, '', '?id=' + encodeURIComponent(id)); } catch (e) {}
      api({ action: 'batCheck', id: id }).then(function (j) {
        busy = false;
        if (j && j.ok && j.valid) {
          return show('<p class="bt-ok">✓ Энэ батламж хүчинтэй.</p><dl class="bt-dl"><dt>Нэр</dt><dd>' + esc(j.name) + '</dd><dt>Баримт</dt><dd>' + esc(j.doc) + '</dd>' +
            '<dt>Сургалт</dt><dd>Zero to Talk · Англи хэлний цахим сургалт, ' + esc(j.course) + '</dd><dt>Олгосон огноо</dt><dd>' + esc(dateMn(j.date)) + '</dd><dt>Дугаар</dt><dd lang="en">' + esc(j.id) + '</dd></dl>');
        }
        if (j && j.ok && j.valid === false) return show('<p class="bt-bad">Энэ дугаартай батламж хүчингүй болсон. Батламж эзэмшигчээс шинэ дугаарыг асуугаарай.</p>');
        if (j && j.error === 'notfound') return show('<p class="bt-bad">Ийм дугаартай батламж олдсонгүй. Дугаараа шалгаад дахин оролдоорой.</p>');
        if (j && j.error === 'limit') return show('<p class="bt-bad">' + esc(j.message || 'Түр хүлээгээд дахин оролдоорой.') + '</p>');
        show('<p class="bt-bad">' + esc(MSG_NET) + '</p>');
      });
    }
    el.addEventListener('click', function (ev) { var b = ev.target.closest ? ev.target.closest('[data-bt="go"]') : null; if (b) go(); });
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
    if (id0) go(); else { var h = el.querySelector('h1'); if (h) h.focus(); }
  }

  global.ZTTBat = { cert: cert, check: check, _t: { lines: lines, dateMn: dateMn, draw: draw, LINES: LINES } };
})(window);
