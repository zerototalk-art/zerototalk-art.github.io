/* Zero to Talk — «Хиймэл оюунтай ярилцах» (talk.js v1, эзэн 2026-12-06, review/offer_v2_log.md). Сервер: talk.gs (action 'talk').
   Хичээлийн сэдвээр хиймэл оюунтай дүрд тоглоно. Суралцагч хэлнэ (хөтчийн яриа таних, en-US) эсвэл бичнэ; хиймэл оюуны хариуг хөтчийн хоолой
   уншина. Эрхтэй бол өдөрт 30 удаа хариулт солилцоно; эрхгүй (нэвтэрсэн) бол «Дэлгүүрт» туршилтын ганц ярилцлага (4 ээлж). Түлхүүр хэзээ ч энд байхгүй.
   Нэвтрэлт: membership.js ZTTMember.signIn. ES5 (iOS 14). */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {}, root;
  // talk.gs TALK.scenes-тэй ижил id (review/offer_v2_tests/talk.test.js шалгана)
  var SCENES = [
    { id: 'shop_try', t: 'Сөүлийн дэлгүүрт: үнэ асуух', l: 'u0_0', c: 'Туршилтын хичээл', goal: 'Эд зүйлийн үнийг this, that, these, those-оор асууж, нэгийг нь худалдаж авна.', open: 'Hello! Welcome to our shop. Can I help you?', free: true },
    { id: 'meet', t: 'Танилцах', l: 'u1_1', c: 'Хичээл 3', goal: 'Мэндэлж, нэр, хаанаас ирсэн, ямар ажил хийдгээ хэлнэ.', open: "Hi! I'm Anna. What's your name?" },
    { id: 'job', t: 'Ажил, мэргэжил', l: 'u2_1', c: 'Хичээл 7', goal: 'Өөрийн болон гэр бүлийнхээ хүний ажлын тухай ярина.', open: 'Hello! Nice to meet you. What do you do?' },
    { id: 'cafe', t: 'Кафед', l: 'u3_3', c: 'Хичээл 14', goal: 'Ундаа, хоол захиалж, үнийг нь асууна.', open: 'Good morning! What would you like?' },
    { id: 'family', t: 'Гэр бүлийн зураг', l: 'u4_2', c: 'Хичээл 17', goal: 'Гэр бүлийнхнээ (нэр, нас, ажил) танилцуулна.', open: 'Oh, nice photo! Who is this?' },
    { id: 'way', t: 'Зам заах', l: 'u5_3', c: 'Хичээл 23', goal: 'Төөрсөн жуулчинд энгийнээр зам заана.', open: 'Excuse me, where is the bank, please?' },
    { id: 'shop', t: 'Хувцасны дэлгүүрт', l: 'u7_3', c: 'Хичээл 32', goal: 'Хэмжээ, өнгө, үнэ асууж, төлбөрөө төлнө.', open: 'Hi there! Are you looking for something?' },
    { id: 'weekend', t: 'Амралтын өдөр', l: 'u8_2', c: 'Хичээл 35', goal: 'Өнгөрсөн амралтын өдрөө өнгөрсөн цагаар ярина.', open: 'Good morning! How was your weekend?' },
    { id: 'plans', t: 'Төлөвлөгөө', l: 'u12_2', c: 'Хичээл 53', goal: 'going to-гоор төлөвлөгөөгөө хэлж, урилгыг хүлээн авах эсвэл татгалзана.', open: 'Hi! What are you going to do this weekend?' }
  ];
  var BUY = 'Эрх авах — 39 900₮';   // content2/tools/pay_copy.py BUY_LABEL (offer_v2_patch.py шалгана)
  var me = null, S = null, hist = [], busy = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  // **тод** → <b> (эхлээд escape, дараа нь л тэмдэглэгээ; review C-M6)
  function rich(v) { return esc(v).replace(/\*\*([^*]{1,80})\*\*/g, '<b lang="en">$1</b>').replace(/\*\*/g, ''); }
  // Төлбөр хаалттай үед худалдан авах товч биш, мэдээлэл (review B-L12)
  function payOpen() { return C.L2_PAY_LIVE === true && !(me && me.payOpen === false); }
  function buyLink() { return payOpen() ? '<a href="app.html#buy">' + esc(BUY) + '</a>' : '<span class="tk-mute">Төлбөрийн хэсэг удахгүй нээгдэнэ.</span>'; }
  function ls(k) { try { return JSON.parse(g.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function token() { var t = ls('ztt:token'); return typeof t === 'string' && t.length >= 30 ? t : null; }
  function done(lid) { var p = ls('ztt:l2:prog') || {}; return !!(p.done && p.done[lid]); }
  function api(op, data) {
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    var body = { action: 'talk', op: op, token: token() }; Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      try { var j = JSON.parse(t); if (j && j.error === 'auth') { try { g.localStorage.removeItem('ztt:token'); } catch (e) {} } return j; } catch (e) { return { ok: false, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
    }, function () { return { ok: false, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function say(text) { try { var u = new g.SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; g.speechSynthesis.cancel(); g.speechSynthesis.speak(u); } catch (e) {} }
  var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
  function srOk() { if (!SR) return false; var ua = navigator.userAgent || ''; return !(/iPhone|iPad|iPod/.test(ua) && navigator.standalone); }
  function put(h) { root.innerHTML = h; var f = root.querySelector('h1,h2'); if (f) { f.tabIndex = -1; try { f.focus(); } catch (e) {} } }

  /* ---------- Сэдвийн жагсаалт ---------- */
  function list(msg) {
    var life = me && me.life, h = '<h1 class="tk-h">Хиймэл оюунтай ярилцах</h1><p class="tk-p">Хичээлээр сурснаа хиймэл оюунтай англиар ярьж бататгана. Та хэлнэ эсвэл бичнэ, хиймэл оюун энгийн англиар хариулж, алдааг тань монголоор тайлбарлана.</p>';
    if (msg) h += '<p class="tk-note" role="status">' + esc(msg) + '</p>';
    if (!token()) h += '<div class="tk-card tk-login"><h2>Нэвтэрч эхлээрэй</h2><p>Google бүртгэлээрээ нэвтэрвэл «Сөүлийн дэлгүүрт» ярилцлагыг нэг удаа үнэгүй хийнэ. Эрхтэй бол хиймэл оюунтай өдөрт 30 удаа хариулт солилцоно (нэг ярилцлага 8 хүртэл ээлжтэй).</p><div id="tk-gsi"></div></div>';
    else if (me && !life) h += '<p class="tk-note">Эрхгүй бол «Сөүлийн дэлгүүрт» ярилцлагыг нэг удаа үнэгүй хийнэ. Бусад сэдэв эрхэнд багтана. ' + buyLink() + '</p>';
    else if (me && life) h += '<p class="tk-note">Өнөөдөр үлдсэн хариулт: ' + esc(me.left) + ' / ' + esc(me.perDay) + '.</p>';
    h += '<ul class="tk-list">' + SCENES.map(function (s) {
      var can = token() && (life || s.free), d = done(s.l);
      return '<li class="tk-card"><h2>' + esc(s.t) + '</h2><p class="tk-meta">' + esc(s.c) + (d ? ' · Та энэ хичээлийг үзсэн' : s.free ? '' : ' · Эхлээд энэ хичээлийг үзэхийг зөвлөж байна') + '</p><p>' + esc(s.goal) + '</p>' +
        (can ? '<button type="button" class="tk-btn tk-pri" data-s="' + esc(s.id) + '">Ярилцаж эхлэх</button>' : '<p class="tk-mute">' + (token() ? 'Эрхэнд багтана' : 'Нэвтэрсний дараа') + '</p>') + '</li>';
    }).join('') + '</ul>';
    put(h);
    var gsi = doc.getElementById('tk-gsi');
    if (gsi && g.ZTTMember && g.ZTTMember.signIn) g.ZTTMember.signIn(gsi, boot);
  }

  /* ---------- Ярилцлага ---------- */
  function bubble(r, t, extra) {
    var b = doc.createElement('div'); b.className = 'tk-b ' + (r === 'me' ? 'tk-me' : 'tk-ai');
    b.innerHTML = '<span lang="en">' + esc(t) + '</span>' + (extra || '');
    var box = doc.getElementById('tk-log'); box.appendChild(b); box.scrollTop = box.scrollHeight; return b;
  }
  function chat(sid) {
    S = SCENES.filter(function (x) { return x.id === sid; })[0]; if (!S) return list();
    hist = []; busy = false;
    put('<h1 class="tk-h">' + esc(S.t) + '</h1><p class="tk-p">' + esc(S.goal) + '</p>' +
      '<div class="tk-log" id="tk-log" aria-live="polite"></div>' +
      '<p class="tk-st" id="tk-st" role="status" aria-live="polite"></p>' +
      '<div class="tk-in">' + (srOk() ? '<button type="button" class="tk-btn tk-pri" id="tk-mic">🎤 Хэлэх</button>' : '') +
      '<label class="tk-lbl" for="tk-tx">' + (srOk() ? 'Эсвэл англиар бичээрэй' : 'Англиар бичээрэй') + '</label>' +
      '<div class="tk-row"><input id="tk-tx" class="tk-tx" type="text" maxlength="200" autocomplete="off" autocapitalize="sentences" lang="en"><button type="button" class="tk-btn" id="tk-send">Илгээх</button></div>' +
      '<button type="button" class="tk-btn tk-end" id="tk-end">Дуусгаад дүгнэлт авах</button></div>');
    bubble('ai', S.open, ' <button type="button" class="tk-play" data-t="' + esc(S.open) + '" aria-label="Дахин сонсох">🔊</button>');
    say(S.open);
    doc.getElementById('tk-send').addEventListener('click', function () { var i = doc.getElementById('tk-tx'); send(i.value); });
    doc.getElementById('tk-tx').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(this.value); } });
    doc.getElementById('tk-end').addEventListener('click', end);
    var m = doc.getElementById('tk-mic'); if (m) m.addEventListener('click', listen);
    doc.getElementById('tk-log').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.tk-play'); if (b) say(b.getAttribute('data-t')); });
  }
  function status(t) { var s = doc.getElementById('tk-st'); if (s) s.textContent = t || ''; }
  function listen() {
    if (busy) return;
    var r; try { r = new SR(); } catch (e) { status('Яриа таних боломжгүй байна. Англиар бичээрэй.'); return; }
    r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
    status('Сонсож байна… Англиар хэлээрэй.');
    r.onresult = function (e) { var t = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : ''; status(''); if (t) send(t); };
    r.onerror = function (e) { status(e && e.error === 'not-allowed' ? 'Микрофоны зөвшөөрөл өгөөгүй байна. Англиар бичээрэй.' : 'Сонсож чадсангүй. Дахин хэлэх эсвэл бичээрэй.'); };
    try { g.speechSynthesis.cancel(); r.start(); } catch (e) { status('Яриа таних боломжгүй байна. Англиар бичээрэй.'); }
  }
  function send(text) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (busy || !text) return;
    if (!/[A-Za-z]{2,}/.test(text)) { status('Англиар нэг өгүүлбэр хэлэх эсвэл бичээрэй.'); return; }
    var i = doc.getElementById('tk-tx'); if (i) i.value = '';
    bubble('me', text); busy = true; status('Хариулж байна…');
    api('turn', { scene: S.id, hist: hist, text: text }).then(function (r) {
      busy = false; status('');
      if (!r || !r.ok) {
        if (r && r.error === 'end') return end();
        status((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.');
        if (r && (r.error === 'trial' || r.error === 'day' || r.error === 'nolife')) return summaryOr(r.message);
        return;
      }
      hist.push({ r: 'me', t: text }); hist.push({ r: 'ai', t: r.reply });
      var ex = '';
      if (r.fix) ex += '<span class="tk-fix">Зөв хэлбэр: <b lang="en">' + esc(r.fix) + '</b></span>';
      if (r.hint) ex += '<span class="tk-hint">' + rich(r.hint) + '</span>';
      var b = bubble('ai', r.reply, ' <button type="button" class="tk-play" data-t="' + esc(r.reply) + '" aria-label="Дахин сонсох">🔊</button>');
      if (ex) { var n = doc.createElement('div'); n.className = 'tk-note2'; n.innerHTML = ex; b.parentNode.insertBefore(n, b); }
      say(r.reply);
      if (r.end) setTimeout(end, 600);
    });
  }
  function summaryOr(msg) { if (hist.some(function (x) { return x.r === 'me'; })) end(); else list(msg); }
  function end() {
    if (busy) return;
    if (!hist.some(function (x) { return x.r === 'me'; })) return list();
    busy = true; status('Дүгнэлт бэлтгэж байна…');
    var sid = S.id;
    api('end', { scene: sid, hist: hist }).then(function (r) {
      busy = false;
      var h = '<h1 class="tk-h">Дүгнэлт: ' + esc(S.t) + '</h1>';
      if (r && r.ok) {
        h += '<div class="tk-card"><h2>Сайн болсон зүйл</h2><p>' + rich(r.good || 'Та англиар ярилцлагыг дуусгалаа.') + '</p>';
        if (r.fixes && r.fixes.length) h += '<h2>Засах зүйл</h2><ul class="tk-fixes">' + r.fixes.map(function (f) { return '<li>' + (f.wrong ? '<s lang="en">' + esc(f.wrong) + '</s> → ' : '') + '<b lang="en">' + esc(f.right) + '</b><br>' + rich(f.why) + '</li>'; }).join('') + '</ul>';
        h += '</div>';
      } else h += '<p class="tk-note">' + esc((r && r.message) || 'Дүгнэлт гаргаж чадсангүй.') + '</p>';
      if (r && r.payOpen === false && me) me.payOpen = false;
      h += '<div class="tk-card">' + (me && me.life ? '<button type="button" class="tk-btn tk-pri" data-s="' + esc(sid) + '">Дахин ярилцах</button>' : payOpen() ? '<a class="tk-btn tk-pri" href="app.html#buy">' + esc(BUY) + '</a>' : '<p class="tk-note">Төлбөрийн хэсэг удахгүй нээгдэнэ. Нээгдсэний дараа эрх авбал бүх сэдвээр өдөр бүр ярилцана.</p>') +
        '<button type="button" class="tk-btn" data-list="1">Өөр сэдэв сонгох</button><a class="tk-btn" href="member.html">Миний хуудас</a></div>';
      put(h);
      api('me').then(function (m) { if (m && m.ok) me = m; });
    });
  }
  function click(e) {
    var b = e.target.closest && e.target.closest('[data-s],[data-list]'); if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-list')) return list();
    chat(b.getAttribute('data-s'));
  }
  function boot() {
    if (!token()) { me = null; return list(); }
    root.innerHTML = '<p class="tk-p">Ачаалж байна…</p>';
    api('me').then(function (r) { me = r && r.ok ? r : null; list(r && !r.ok && r.error !== 'auth' ? r.message : ''); });
  }
  function init() { root = doc.getElementById('tk'); if (!root) return; root.addEventListener('click', click); boot(); }
  g.ZTTTalk = { scenes: SCENES };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
