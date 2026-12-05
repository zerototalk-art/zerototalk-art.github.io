/* Zero to Talk — Гишүүнчлэл (membership.js v1, review/membership_patch.py, эзэн 2026-12-05).
   learn.html, game.html: гишүүн биш хүн өдөрт 3 зүйл (сэдэв, тоглоом, дасгал) үнэгүй нээнэ. Нэг өдөр нэг зүйлийг дахин нээвэл
   тоологдохгүй. Тоо нь энэ хөтөчид (localStorage) хадгалагдана: v1-д зөвшөөрсөн (эзний шийдвэр). Гишүүн эсэхийг серверээс
   (action 'member', op 'me', Google нэвтрэлтийн токен ztt:token) шалгаад 12 цаг санана. Нууц түлхүүр энд байхгүй.
   Туршилтын хичээл (lesson2.html#u0_0), түвшин тогтоох сорил (place.html), нүүр хуудсанд энэ файл холбогдоогүй тул хэзээ ч хязгаарлахгүй.
   member.html: гишүүнчлэлийн хуудас (нэвтрэх, төлөв, захиалга, дансны мэдээлэл серверээс). ES5 (iOS 14). */
(function (g) {
  'use strict';
  var COPY = {"alwaysFree": "Туршилтын хичээл, түвшин тогтоох сорил үргэлж үнэгүй.", "checking": "Гишүүнчлэлийг тань шалгаж байна…", "close": "Хаах", "course": "Сургалт авсан бол гишүүнчлэл насан туршдаа үнэгүй.", "excludes": "Сургалт, «Сорил дадлага» гишүүнчлэлд орохгүй. Тэдгээр нь тусдаа төлбөртэй.", "free": 3, "freeDay": "Гишүүн биш бол өдөрт 3 зүйлийг үнэгүй үзнэ.", "heroLimit": "Өдөрт 3 зүйл үнэгүй, гишүүдэд хязгааргүй.", "includes": "«Суралцах булан» хэсгийн бүх сэдэв (дүрэм, дуудлага, яриа, шинэ үг, «Үгийн сан»), бүх тоглоом, дасгалыг хязгааргүй үзнэ. Долоо хоног бүр нэмэгдэх шинэ оролцоотой зүйл ч багтана. Сэдэв, тоглоомын ахиц тань бүртгэлд хадгалагдаж, аль ч төхөөрөмжөөс үргэлжилнэ.", "join": "Гишүүнчлэлд нэгдэх", "left0": "Энэ бол өнөөдрийн сүүлийн үнэгүй зүйл.", "leftN": "Өнөөдөр үнэгүй үзэх {n} зүйл үлдлээ.", "limitH": "Өнөөдрийн үнэгүй 3 зүйлээ үзэж дууслаа", "limitP": "Гишүүн биш бол өдөрт 3 зүйлийг үнэгүй үзнэ. Маргааш дахин 3 зүйл нээгдэнэ.", "login": "Гишүүн бол нэвтрэх", "mine": "Та өнөөдөр {n} зүйл үзлээ. Гишүүн болбол хязгааргүй үргэлжлүүлнэ.", "mineW": "Та өнөөдөр {n} зүйл үзэж, {w} үгээр дасгал хийлээ. Гишүүн болбол хязгааргүй үргэлжлүүлнэ.", "newBadge": "Шинэ", "newH": "Энэ долоо хоногт нэмэгдсэн", "newMore": "Мөн {n} шинэ сэдэв бий.", "pitch": "Гишүүнчлэлд нэгдээрэй — жилд 12 900₮, бүх сурах зүйл хязгааргүй", "price": "12 900₮", "progEmpty": "Сэдэв нээгээд сонсож, давтаж, асуултад хариулаарай. Таны ахиц энд харагдана.", "progH": "Таны ахиц", "progItems": "Үзсэн зүйл: {n}", "progLines": "Дасгал хийсэн өгүүлбэр: {n}", "progLocal": "Ахиц энэ хөтөчид хадгалагдана. Гишүүн болбол бүртгэлдээ хадгалж, аль ч төхөөрөмжөөс үргэлжлүүлнэ.", "progRight": "Зөв хариулт: {n}", "progStreak": "Дараалсан өдөр: {n}", "progSync": "Сэдэв, тоглоомын ахиц тань бүртгэлд хадгалагдана.", "progWords": "Дасгал хийсэн үг: {n}", "resLines": "Та {r}/{n} өгүүлбэрээр дасгал хийлээ", "resQuiz": "Дүн: {r}/{n} зөв", "resWords": "Та {r}/{n} үгээр дасгал хийлээ", "soonBtn": "Удахгүй нээгдэнэ", "soonH": "Гишүүнчлэл удахгүй нээгдэнэ", "soonLogin": "Сургалт авсан бол гишүүнчлэл тань насан туршдаа үнэгүй. Шалгахын тулд Google бүртгэлээрээ нэвтэрээрэй.", "soonP": "Одоогоор «Суралцах булан» хэсгийн бүх сэдэв, тоглоом, дасгалыг хэн бүхэн хязгааргүй, үнэгүй үзнэ. Нээгдэхэд манай Facebook хуудсанд зарлана.", "term": "Гишүүнчлэл төлбөр баталгаажсан өдрөөс хойш 1 жил хүчинтэй.", "try": "Үнэгүй туршилтын хичээл"};
  var C = g.ZTT_CONFIG || {}, doc = g.document;
  var KDAY = 'ztt:mbday', KMB = 'ztt:mb', TTL = 12 * 36e5;
  // Хязгаар зөвхөн төлбөр нээгдсэний дараа (эзэн 2026-12-05): config.js L2_PAY_LIVE === true (серверийн PAY_OPEN = 1-тэй хамт асаана)
  var ACTIVE = C.L2_PAY_LIVE === true;

  function lsGet(k) { try { var v = g.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function lsDel(k) { try { g.localStorage.removeItem(k); } catch (e) {} }
  function token() { var t = lsGet('ztt:token'); return typeof t === 'string' && t.length >= 30 ? t : null; }
  function today() { return new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); }   // Улаанбаатарын цагаар
  function el(tag, a, kids) {
    var e = doc.createElement(tag);
    Object.keys(a || {}).forEach(function (k) {
      if (k === 'text') e.textContent = a[k]; else if (k === 'on') Object.keys(a.on).forEach(function (ev) { e.addEventListener(ev, a.on[ev]); });
      else if (a[k] != null) e.setAttribute(k, a[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return e;
  }

  /* ---------- Сервер ---------- */
  function api(op, data) {
    if (!C.API_URL) return Promise.resolve({ ok: false, error: 'noapi', message: 'Тохиргоо дутуу байна. Бидэнд мэдэгдээрэй.' });
    var body = { action: 'member', op: op, token: token() };
    if (g.ZTT_SRC && g.ZTT_SRC.get) { try { var sv = g.ZTT_SRC.get(); if (sv) body.src = sv; } catch (e) {} }
    Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      var j; try { j = JSON.parse(t); } catch (e) { return { ok: false, error: 'busy', message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
      if (j && j.error === 'auth') { lsDel('ztt:token'); lsDel('ztt:me'); lsDel(KMB); }
      return j || { ok: false, error: 'server' };
    }, function () { return { ok: false, error: 'net', message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  // Серверийн хариуг 12 цаг санана (гишүүн бус хариуг ч: хязгаарт хүрэхэд дахин шалгана)
  function remember(r) {
    if (!r || !r.ok) return null;
    var u = 0;
    if (!r.lifetime && r.until) { var p = String(r.until).split('.'); u = new Date(+p[0], +p[1] - 1, +p[2], 23, 59).getTime(); }
    var v = { m: r.member ? 1 : 0, s: r.source || '', life: r.lifetime ? 1 : 0, u: u, t: Date.now(), tk: String(token() || '').slice(-8) };
    lsSet(KMB, v); return v;
  }
  function cached() {
    var v = lsGet(KMB), tk = token();
    if (!v || !tk || v.tk !== tk.slice(-8)) return null;
    if (Date.now() - Number(v.t) > TTL || Date.now() < Number(v.t) - 6e4) return null;
    if (v.m && !v.life && v.u && v.u < Date.now()) return null;
    return v;
  }
  function isMember() { var v = cached(); return !!(v && v.m); }
  function refresh() { return token() ? api('me').then(function (r) { remember(r); if (r && r.ok && r.member) { try { panel(); sync(); } catch (e) {} } return r; }) : Promise.resolve(null); }

  /* ---------- Өдрийн тоо (localStorage) ---------- */
  function dayState() {
    var d = lsGet(KDAY);
    if (!d || d.d !== today() || !(d.k instanceof Array)) d = { d: today(), k: [] };
    return d;
  }
  function used() { return dayState().k.length; }

  /* ---------- Үлдсэн тоо (жижиг мөр, дарах шаардлагагүй) ---------- */
  var toastT = null;
  function toast(n) {
    var t = doc.getElementById('mb-toast');
    if (!t) { t = el('div', { id: 'mb-toast', class: 'mb-toast', role: 'status', 'aria-live': 'polite' }); doc.body.appendChild(t); }
    t.textContent = n > 0 ? COPY.leftN.replace('{n}', String(n)) : COPY.left0;
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 4000);
  }

  /* ---------- Хязгаарын дэлгэц ---------- */
  var lastFocus = null;
  function close() {
    var o = doc.getElementById('mb-limit'); if (!o) return;
    o.parentNode.removeChild(o); doc.removeEventListener('keydown', onKey, true);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function onKey(e) {
    var o = doc.getElementById('mb-limit'); if (!o) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {   // фокус цонхноос гарахгүй
      var f = o.querySelectorAll('a[href],button'); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }
  function backHref() {
    var p = String(g.location.pathname || '').split('/').pop() || '', h = String(g.location.hash || '');
    var b = /^(learn|game)\.html$/.test(p) ? p + (/^#[A-Za-z0-9_-]{1,60}$/.test(h) ? h : '') : 'learn.html';
    return 'member.html?back=' + encodeURIComponent(b);
  }
  function shell(kids) {
    close();
    lastFocus = doc.activeElement;
    var box = el('div', { class: 'mb-box', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mb-h' }, kids);
    var o = el('div', { id: 'mb-limit', class: 'mb-ov' }, [box]);
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    doc.body.appendChild(o); doc.addEventListener('keydown', onKey, true);
    var f = box.querySelector('h2'); if (f) { f.setAttribute('tabindex', '-1'); try { f.focus(); } catch (e) {} }
    return box;
  }
  function limitScreen() {
    shell([
      el('h2', { id: 'mb-h', class: 'mb-h', text: COPY.limitH }),
      el('p', { text: COPY.limitP }),
      mine() ? el('p', { class: 'mb-mine', text: mine() }) : null,
      el('p', { class: 'mb-pitch', text: COPY.pitch }),
      el('p', { class: 'mb-course', text: COPY.course }),
      el('a', { class: 'mb-btn mb-pri', href: backHref(), 'data-a': 'mb-join', text: COPY.join }),
      token() ? null : el('a', { class: 'mb-btn', href: backHref(), 'data-a': 'mb-login', text: COPY.login }),
      el('a', { class: 'mb-btn', href: 'lesson2.html#u0_0', text: COPY['try'] }),
      el('button', { type: 'button', class: 'mb-btn mb-x', text: COPY.close, on: { click: close } })
    ]);
  }
  function checking() { shell([el('h2', { id: 'mb-h', class: 'mb-h', text: COPY.checking })]); }

  /* gate(key, retry): true = одоо нээж болно (тоолсон). false = хязгаар; дэлгэц харуулна. Гишүүн болохыг сервер батлавал retry(). */
  function gate(key, retry) {
    var ok = gate0(key, function () { done(key); if (retry) retry(); });
    if (ok) done(key);
    return ok;
  }
  function done(key) { try { if (/^(game|vocab):/.test(key)) did(key + '@' + today()); } catch (e) {} }   // эхлүүлсэн тоглоом, нээсэн үгийн багц хийсэн зүйлд тооцогдоно
  function gate0(key, retry) {
    if (!ACTIVE) return true;
    try {
      if (isMember()) return true;
      var d = dayState();
      if (d.k.indexOf(key) >= 0) return true;
      if (d.k.length < COPY.free) {
        d.k.push(String(key).slice(0, 80));
        if (!lsSet(KDAY, d)) return true;   // хадгалах боломжгүй хөтөч (хувийн горим): хязгаарлахгүй
        toast(COPY.free - d.k.length);
        return true;
      }
    } catch (e) { return true; }
    if (token() && !cached()) {
      checking();
      refresh().then(function (r) {
        if (r && r.ok && r.member) { close(); if (retry) retry(); }
        else limitScreen();
      });
      return false;
    }
    limitScreen();
    return false;
  }

  /* ---------- member.html ---------- */
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '₮'; }
  function safeBack() {
    var m = /[?&]back=([^&#]*)/.exec(g.location.search || ''), v = '';
    try { v = m ? decodeURIComponent(m[1]) : ''; } catch (e) { v = ''; }
    return /^(learn|game)\.html(#[A-Za-z0-9_-]{1,60})?$/.test(v) ? v : 'learn.html';
  }
  function inApp() { return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(navigator.userAgent || ''); }
  var gsi = null, poll = null;
  function signIn(box, done) {
    if (inApp()) { box.appendChild(el('p', { class: 'l2-note', text: 'Энэ хэрэглүүр доторх хөтөчид Google бүртгэлээрээ нэвтрэх боломжгүй. Хуудсыг Chrome эсвэл Safari хөтчөөр нээгээд нэвтэрээрэй.' })); return; }
    var slot = el('div', { class: 'mb-gsi' }); box.appendChild(slot);
    if (!(g.google && g.google.accounts && g.google.accounts.id) && !gsi) { gsi = el('script', { src: 'https://accounts.google.com/gsi/client', async: 'async' }); doc.head.appendChild(gsi); }
    var tries = 0;
    (function mount() {
      if (!doc.body.contains(slot)) return;
      if (!(g.google && g.google.accounts && g.google.accounts.id)) { if (tries++ < 60) setTimeout(mount, 250); else slot.textContent = 'Нэвтрэх товч ачаалагдсангүй. Интернэт холболтоо шалгаад хуудсаа дахин ачаалаарай.'; return; }
      g.google.accounts.id.initialize({ client_id: C.CLIENT_ID, ux_mode: 'popup', callback: function (resp) {
        slot.textContent = 'Нэвтэрч байна…';
        fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ action: 'login', credential: resp.credential, device: navigator.userAgent.slice(0, 60) }) })
          .then(function (r) { return r.json(); }).then(function (r) {
            if (r && r.ok && r.token) { lsSet('ztt:token', r.token); lsSet('ztt:me', r); lsDel(KMB); done(); }
            else slot.textContent = (r && r.message) || 'Нэвтэрч чадсангүй. Дахин оролдоорой.';
          }, function () { slot.textContent = 'Интернэт холболтоо шалгаад дахин оролдоорой.'; });
      } });
      g.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'mn' });
    })();
  }
  function page(root) {
    var back = safeBack();
    function put(kids) { if (poll) { clearInterval(poll); poll = null; } root.innerHTML = ''; kids.forEach(function (k) { if (k) root.appendChild(k); }); }
    function card(kids, cls) { return el('div', { class: 'l2-card mb-card' + (cls ? ' ' + cls : '') }, kids); }
    function go(text, href, pri) { return el('a', { class: 'mb-btn' + (pri ? ' mb-pri' : ''), href: href, text: text }); }
    function cont() { return go('Үргэлжлүүлэх', back, true); }
    function fail(r) { put([card([el('p', { text: (r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.' }), el('button', { type: 'button', class: 'mb-btn mb-pri', text: 'Дахин оролдох', on: { click: start } })])]); }
    // Хязгаар, төлбөр нээгдэхээс өмнө (ACTIVE биш): «удахгүй» мөр, нэгдэх товч идэвхгүй (indep_qa M5)
    [].forEach.call(doc.querySelectorAll('[data-mb-live]'), function (x) { x.hidden = !ACTIVE; });
    [].forEach.call(doc.querySelectorAll('[data-mb-soon]'), function (x) { x.hidden = ACTIVE; });
    function soonJoin() { return el('button', { type: 'button', class: 'mb-btn', 'data-a': 'mb-order', disabled: 'disabled', 'aria-disabled': 'true', text: COPY.join + ' · ' + COPY.soonBtn }); }
    function start() {
      if (!token()) {
        if (!ACTIVE) {
          var sb = card([el('h2', { text: COPY.soonH }), el('p', { text: COPY.soonP }), soonJoin()]);
          var lb = card([el('p', { class: 'l2-mute', text: COPY.soonLogin })], 'l2-soft');
          put([sb, lb, card([go('Буцах', back)], 'l2-soft')]);
          signIn(lb, start);
          return;
        }
        var box = card([el('h2', { text: 'Нэгдэх эсвэл гишүүнчлэлээ шалгахын тулд Google бүртгэлээрээ нэвтэрээрэй' }),
          el('p', { class: 'l2-mute', text: 'Гишүүнчлэл Google бүртгэлд тань холбогдох тул аль ч төхөөрөмжөөс нэвтэрч ашиглана.' })]);
        put([box, card([el('p', { text: COPY.freeDay + ' ' + COPY.alwaysFree }), go('Буцах', back)], 'l2-soft')]);
        signIn(box, start);
        return;
      }
      put([el('p', { class: 'l2-mute', text: COPY.checking })]);
      api('me').then(function (r) {
        if (!r.ok) { if (r.error === 'auth') return start(); return fail(r); }
        remember(r);
        if (r.member) {
          var txt = r.lifetime ? 'Сургалт авсан тул гишүүнчлэл тань насан туршдаа үнэгүй.' : r.until ? 'Гишүүнчлэл тань ' + r.until + ' хүртэл хүчинтэй.' : '';
          return put([card([el('h2', { 'data-mb': 'member', text: 'Та гишүүн' }), el('p', { text: txt }), el('p', { text: COPY.includes }), cont()]),
            r.lifetime || r.source === 'admin' ? null : card([el('p', { text: 'Хугацаа дуусахаас өмнө сунгаж болно. Сунгасан жил одоогийн хугацааны араас нэмэгдэнэ.' }),
              el('button', { type: 'button', class: 'mb-btn', text: 'Гишүүнчлэлээ сунгах — ' + money(r.price || 12900), on: { click: order } })], 'l2-soft')]);
        }
        if (r.pendingOrder) return order();
        if (!ACTIVE || r.payOpen === false) return put([card([el('h2', { text: COPY.soonH }), el('p', { class: 'mb-course', text: COPY.course }), el('p', { text: COPY.soonP }), soonJoin()]),
          card([go('Буцах', back)], 'l2-soft')]);
        put([card([el('h2', { text: COPY.pitch }), el('p', { class: 'mb-course', text: COPY.course }),
          el('button', { type: 'button', class: 'mb-btn mb-pri', 'data-a': 'mb-order', text: COPY.join + ' — ' + money(r.price || 12900), on: { click: order } })]),
          card([el('p', { text: COPY.freeDay }), go('Буцах', back)], 'l2-soft')]);
      });
    }
    function order() {
      put([el('p', { class: 'l2-mute', text: 'Ачаалж байна…' })]);
      api('order').then(function (r) {
        if (!r.ok) {
          if (r.error === 'auth') return start();
          return put([card([el('h2', { text: r.error === 'closed' ? 'Төлбөрийн хэсэг удахгүй нээгдэнэ' : r.error === 'already' ? 'Та гишүүн' : 'Захиалга үүсгэж чадсангүй' }),
            el('p', { text: r.message || 'Дахин оролдоорой.' }), r.error === 'already' ? cont() : go('Буцах', back)])]);
        }
        var p = r.pay || {};
        var copy = function (v, node) {
          return el('button', { type: 'button', class: 'mb-copy', text: 'Хуулах', on: { click: function (e) {
            var b = e.currentTarget, no = function () { try { var rg = doc.createRange(); rg.selectNodeContents(node); var s = g.getSelection(); s.removeAllRanges(); s.addRange(rg); } catch (x) {} b.textContent = 'Хуулж чадсангүй. Гараар хуулаарай.'; };
            try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { b.textContent = 'Хуулагдлаа'; }, no); else no(); } catch (x) { no(); }
          } } });
        };
        var kv = function (k, v, c) { var b = el('b', { text: v }); return el('div', { class: 'mb-kv' }, [el('span', { text: k }), el('span', { class: 'mb-kvr' }, [b, c ? copy(v, b) : null])]); };
        var codeEl = el('b', { class: 'mb-code', 'data-mb': 'code', text: r.code });
        put([
          card([el('h2', { text: 'Гишүүнчлэл · 1 жил · ' + money(p.amount || 12900) }), el('p', { text: COPY.includes }),
            el('p', { class: 'l2-note', text: 'Бид төлсөн төлбөрийг буцааж олгодоггүй. Тиймээс эхлээд өдөр бүрийн үнэгүй 3 зүйлээ үзэж байгаад шийдээрэй.' })]),
          card([el('h2', { text: 'Шилжүүлэх данс' }), kv('Банк', p.bank || ''), kv('Данс', p.account || '', true), kv('Хүлээн авагч', p.accountName || ''), kv('Дүн', String(p.amount || ''), true),
            el('h3', { text: 'Гүйлгээний утга' }), el('p', { text: 'Гүйлгээний утгад зөвхөн энэ кодыг бичээрэй:' }),
            el('div', { class: 'mb-kv' }, [codeEl, copy(r.code, codeEl)]),
            el('p', { class: 'l2-note', text: 'Бид төлбөрийг 24 цагийн дотор шалгаж, гишүүнчлэлийг нээнэ. Нээгдмэгц танд цахим шуудангаар мэдэгдэнэ.' + (p.phone ? ' Асуулт байвал: ' + p.phone : '') }),
            el('p', { class: 'l2-mute', id: 'mb-wait', text: 'Төлбөр хүлээж байна… Энэ хуудас өөрөө шинэчлэгдэнэ.' })]),
          card([go('Буцах', back)], 'l2-soft')
        ]);
        var n = 0, until0 = null;
        api('me').then(function (m) { if (m && m.ok) until0 = m.until || ''; });
        poll = setInterval(function () {
          if (++n > 120) { clearInterval(poll); poll = null; var w = doc.getElementById('mb-wait'); if (w) w.textContent = 'Хуудас өөрөө шинэчлэгдэхээ больсон. Гишүүнчлэл нээгдэхэд бид цахим шуудангаар мэдэгдэнэ.'; return; }
          api('me').then(function (m) { if (m && m.ok && m.member && !m.pendingOrder && (until0 === null || m.until !== until0)) { remember(m); start(); } });
        }, 30000);
      });
    }
    start();
  }

  /* ---------- Ахиц (CONTENT_RULES §2д): НИЙТЛЭГ localStorage 'ztt_progress' (review/vocab_log.md) ----------
     «Үгийн сан» (vocab.js) words, streak, last, vocab:{…} талбарыг бичдэг; энэ файл зөвхөн өөрийн талбарыг бичиж, бусдыг хөндөхгүй:
     items {id|game:x@огноо: огноо}, practised {сэдэв|үг: огноо}, lines {…}, right {асуулт: огноо}, days {огноо: тоо}.
     Гишүүн бол эдгээрийг серверт (op 'prog') хадгалж, өөр төхөөрөмжийнхтэй нийлүүлнэ. Тоо бүр бодит: зөвхөн хэрэглэгчийн үйлдлээр нэмэгдэнэ. */
  var KP = 'ztt_progress', CAP = 3000, WORDCAT = { words: 1, confusing: 1, numbers: 1, pron: 1 }, CATS = null, NEWIDS = {};
  var F = { it: 'items', w: 'practised', l: 'lines', r: 'right', d: 'days' };
  function progAll() { var p = lsGet(KP); return p && typeof p === 'object' && !(p instanceof Array) ? p : {}; }
  function prog() { var a = progAll(), p = {}; Object.keys(F).forEach(function (k) { var v = a[F[k]]; p[k] = v && typeof v === 'object' && !(v instanceof Array) ? v : {}; }); p.all = a; return p; }
  function put(p) { var a = progAll(); Object.keys(F).forEach(function (k) { a[F[k]] = p[k]; }); return lsSet(KP, a); }   // бусад талбар (vocab г.м.) хэвээр
  function nk(o) { return Object.keys(o).length; }
  function onDay(o, d) { var n = 0; Object.keys(o).forEach(function (k) { if (o[k] === d) n++; }); return n; }
  function mark(p, kind, key) {
    var o = p[kind]; key = String(key).slice(0, 120);
    if (o[key] || nk(o) >= CAP) return false;
    o[key] = today(); return true;
  }
  function vocab(p) { var v = p.all.vocab; return v && typeof v === 'object' ? v : null; }
  function streak(p) {
    var n = 0, t = Date.now() + 8 * 36e5, day = function () { return new Date(t).toISOString().slice(0, 10); }, v = vocab(p), act = {};
    Object.keys(p.d).forEach(function (k) { if (p.d[k] > 0) act[k] = 1; });
    if (v && v.last) act[v.last] = 1;
    if (!act[day()]) t -= 864e5;
    while (act[day()] && n < 3660) { n++; t -= 864e5; }
    return Math.max(n, v && v.streak && (v.last === today() || v.last === new Date(Date.now() + 8 * 36e5 - 864e5).toISOString().slice(0, 10)) ? Number(v.streak) || 0 : 0);
  }
  var syncT = null;
  function save(p) { p.d[today()] = onDay(p.it, today()); put(p); panel(); if (isMember() && token()) { clearTimeout(syncT); syncT = setTimeout(sync, 4000); } }
  function did(id) { var p = prog(); if (mark(p, 'it', id)) save(p); }
  function sync() {
    if (!isMember() || !token()) return Promise.resolve(null);
    var p = prog(), out = {}; Object.keys(F).forEach(function (k) { out[k] = p[k]; });
    return api('prog', { p: out }).then(function (r) {
      if (r && r.ok && r.p) { var q = prog(); Object.keys(F).forEach(function (k) { if (r.p[k] && typeof r.p[k] === 'object') q[k] = r.p[k]; }); put(q); panel(); }
      return r;
    });
  }
  function chip(t) { return el('span', { class: 'mb-chip', text: t }); }
  function panel() {
    var host = doc.getElementById('mb-prog'); if (!host) return;
    var p = prog(), v = vocab(p), n = nk(p.it), w = nk(p.w) + (v && Number(v.words) > 0 ? Number(v.words) : 0), l = nk(p.l), r = nk(p.r), s = streak(p);
    host.innerHTML = '';
    host.appendChild(el('h2', { class: 'mb-prog-h', text: COPY.progH }));
    if (!n && !w && !s) { host.appendChild(el('p', { class: 'mb-prog-s', text: COPY.progEmpty })); return; }
    host.appendChild(el('p', { class: 'mb-chips' }, [n ? chip(COPY.progItems.replace('{n}', n)) : null, w ? chip(COPY.progWords.replace('{n}', w)) : null,
      l ? chip(COPY.progLines.replace('{n}', l)) : null, r ? chip(COPY.progRight.replace('{n}', r)) : null, s ? chip(COPY.progStreak.replace('{n}', s)) : null]));
    host.appendChild(el('p', { class: 'mb-prog-s', text: isMember() && token() ? COPY.progSync : COPY.progLocal }));
  }
  // сэдэв бүрийн шууд дүн (асуулттай бол «Дүн: 3/4 зөв», үгтэй бол «Та 5/8 үг сонсож давтлаа»)
  function result(it) {
    var bd = it.querySelector('.bd'); if (!bd || !bd.innerHTML) return;
    var id = it.getAttribute('data-id'), out = bd.querySelector('.mb-res');
    var qs = bd.querySelectorAll('.q'), txt = '';
    if (qs.length) {
      var done = bd.querySelectorAll('.q[data-done]').length, first = bd.querySelectorAll('.q[data-done="1"]').length;
      var sc = bd.querySelector('[data-score]');
      if (done === qs.length && !(sc && sc.textContent)) txt = COPY.resQuiz.replace('{r}', first).replace('{n}', qs.length);
    } else {
      var lines = bd.querySelectorAll('.ln'), p = prog(), isW = CATS && WORDCAT[CATS[id]], hit = 0, all = 0;
      Array.prototype.forEach.call(lines, function (ln) { var b = ln.querySelector('[data-a="play"]'); if (!b) return; all++; if (p[isW ? 'w' : 'l'][id + '|' + (b.getAttribute('data-aid') || b.getAttribute('data-t'))]) hit++; });
      if (hit && all) txt = (isW ? COPY.resWords : COPY.resLines).replace('{r}', hit).replace('{n}', all);
    }
    if (!txt) return;
    if (!out) { out = el('p', { class: 'mb-res', role: 'status', 'aria-live': 'polite' }); var nav = bd.querySelector('.lnk2'); bd.insertBefore(out, nav || null); }
    out.textContent = txt;
  }
  function learnInit() {
    var lib = doc.getElementById('lib'); if (!lib) return;
    var hero = doc.querySelector('.hero');
    var hp = hero && hero.querySelector('p');
    if (ACTIVE && hp && hp.textContent.indexOf(COPY.heroLimit) < 0) hp.textContent += ' ' + COPY.heroLimit;
    var box = el('section', { id: 'mb-prog', class: 'mb-prog', 'aria-live': 'polite' }), nw = el('section', { id: 'mb-new', class: 'mb-new', hidden: 'hidden' });
    if (hero && hero.parentNode) { hero.parentNode.insertBefore(nw, hero.nextSibling); hero.parentNode.insertBefore(box, hero.nextSibling); }
    panel();
    fetch('learn.json').then(function (r) { return r.json(); }).then(function (D) {
      CATS = {}; var d0 = new Date(Date.now() + 8 * 36e5 - 6 * 864e5).toISOString().slice(0, 10), td = today(), list = [];
      (D.items || []).forEach(function (x) { CATS[x.id] = x.cat; var a = x.added || x.fb_date; if (a && a >= d0 && a <= td) { NEWIDS[x.id] = 1; list.push(x); } });
      if (list.length) {
        list.sort(function (a, b) { return (b.added || b.fb_date) < (a.added || a.fb_date) ? -1 : 1; });
        nw.appendChild(el('h2', { class: 'mb-prog-h', text: COPY.newH }));
        nw.appendChild(el('ul', { class: 'mb-new-ul' }, list.slice(0, 10).map(function (x) { return el('li', {}, [el('a', { href: '#' + x.id, text: x.title })]); })));
        if (list.length > 10) nw.appendChild(el('p', { class: 'mb-prog-s', text: COPY.newMore.replace('{n}', list.length - 10) }));
        nw.removeAttribute('hidden');
      }
      badges();
    }, function () {});
    function badges() {
      Object.keys(NEWIDS).forEach(function (id) {
        var a = doc.getElementById(id), m = a && a.querySelector('.m');
        if (m && !m.querySelector('.mb-newb')) m.insertBefore(el('span', { class: 'badge mb-newb', text: COPY.newBadge }), m.firstChild);
      });
    }
    if (g.MutationObserver) new MutationObserver(badges).observe(lib, { childList: true });
    doc.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'), it = b && b.closest('.it');
      if (!it || !/^(play|slow|rep|opt|readall|readrep|check|dict)$/.test(b.getAttribute('data-a'))) return;
      setTimeout(function () {   // learn.html-ийн өөрийн хариу ажилласны дараа
        var p = prog(), id = it.getAttribute('data-id'), a = b.getAttribute('data-a');
        mark(p, 'it', id);
        if (a === 'play' || a === 'slow' || a === 'rep') mark(p, CATS && WORDCAT[CATS[id]] ? 'w' : 'l', id + '|' + (b.getAttribute('data-aid') || b.getAttribute('data-t')));
        if (a === 'opt') { var q = b.closest('.q'); if (q && q.getAttribute('data-done') === '1') mark(p, 'r', q.getAttribute('data-q') || id); }
        save(p); result(it);
      }, 0);
    });
    if (isMember() && token()) sync();
  }
  function mine() {
    var p = prog(), v = vocab(p), n = onDay(p.it, today()), w = onDay(p.w, today()) + (v && v.last === today() && Number(v.today) > 0 ? Number(v.today) : 0);
    if (!n) return null;
    return w ? COPY.mineW.replace('{n}', n).replace('{w}', w) : COPY.mine.replace('{n}', n);
  }

  // «Үгийн сан» (vocab.js) болон дараа нэмэгдэх хэсгүүдийн нэг хязгаар: use(key, retry) → false бол хаалттай (review/vocab_log.md)
  if (!g.ZTT_LIMIT || g.ZTT_LIMIT.vocabShim) g.ZTT_LIMIT = { use: function (k, retry) { return gate(String(k), retry); } };   // тест эсвэл өөр хэрэгжүүлэлт байвал хөндөхгүй
  g.ZTTMember = { active: ACTIVE, gate: gate, isMember: isMember, refresh: refresh, used: used, page: page, close: close, did: did, sync: sync, prog: prog, _today: today };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', learnInit); else learnInit();
  // хуудас нээгдэхэд: токентой бөгөөд санасан хариу хуучирсан бол чимээгүй шалгана (гишүүн хязгаарт хүрэхгүй)
  if (token() && !cached() && !doc.getElementById('mb-page')) { try { refresh(); } catch (e) {} }
})(window);
