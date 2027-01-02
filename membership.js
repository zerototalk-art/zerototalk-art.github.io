/* core4 (2026-12-06): суралцагчид «Хичээл N», «N-р шалгалт», «Бүлэг N: нэр» (A/Б/В/Г/Д код дотооддоо). */
function ztC4Lab(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р шалгалт'; if (m.kind === 'try' || m.code === '\u2605') return 'Туршилтын хичээл'; return m.no ? 'Хичээл ' + m.no : String(m.code || ''); }
function ztC4Ref(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р'; if (m.kind === 'try' || m.code === '\u2605') return 'туршилтын'; return m.no ? m.no + '-р' : String(m.code || ''); }
function ztC4Short(m) { return m && m.no && m.kind !== 'exam' ? String(m.no) : ztC4Lab(m); }
function ztC4Unit(m) { return m && m.unit != null ? 'Бүлэг ' + m.unit + (m.unitName ? ': ' + m.unitName : '') : ''; }
function ztC4Tag(m) { return m && m.kind === 'review' ? 'Давтлага' : ''; }
/* Zero to Talk — «Миний эрх», өдрийн хязгаар (membership.js v2, review/membership_patch.py; эзэн 2026-12-05, 2026-12-06: тусдаа
   гишүүнчлэл байхгүй, «гишүүн» = насан туршийн эрхтэй хүн; review/offer_v2_log.md).
   learn.html, game.html: гишүүн биш хүн өдөрт 3 зүйл (сэдэв, тоглоом, дасгал) үнэгүй нээнэ. Нэг өдөр нэг зүйлийг дахин нээвэл
   тоологдохгүй. Тоо нь энэ хөтөчид (localStorage) хадгалагдана: v1-д зөвшөөрсөн (эзний шийдвэр). Гишүүн эсэхийг серверээс
   (action 'member', op 'me', Google нэвтрэлтийн токен ztt:token) шалгаад 12 цаг санана. Нууц түлхүүр энд байхгүй.
   Туршилтын хичээл (lesson2.html#u0_0), түвшин тогтоох сорил (place.html), нүүр хуудсанд энэ файл холбогдоогүй тул хэзээ ч хязгаарлахгүй.
   member.html: гишүүнчлэлийн хуудас (нэвтрэх, төлөв, захиалга, дансны мэдээлэл серверээс). ES5 (iOS 14). */
(function (g) {
  'use strict';
  var COPY = {"alwaysFree": "Туршилтын хичээл, түвшин тогтоох сорил үргэлж үнэгүй.", "checking": "Эрхийг тань шалгаж байна…", "close": "Хаах", "course": "Эрх авсан бол «Богино сэдвүүд», тоглоом, толь бичиг ч насан туршдаа хязгааргүй.", "free": 3, "freeDay": "Эрхгүй бол өдөрт 3 зүйлийг үнэгүй үзнэ.", "freeDaySoon": "Төлбөрийн хэсэг нээгдсэний дараа эрхгүй бол өдөрт 3 зүйлийг үнэгүй үзнэ.", "giftH": "Бэлгийн код", "giftNew": "Ашиглаагүй", "giftNone": "Одоогоор бэлгийн код алга. 3 найзын төлбөр баталгаажснаас 7 хоногийн дараа энд гарна.", "giftP": "Бэлгийн кодыг хүссэн хүндээ өгнө. Тэр хүн «Миний булан» хэсэгт кодоо бичээд насан туршийн эрх авна.", "giftUsed": "Ашигласан", "heroLimit": "Өдөрт 3 зүйл үнэгүй, эрхтэй бол хязгааргүй.", "includes": "Эрхтэй бол бүх хичээлийг дарааллаар нь үзэж, «Богино сэдвүүд», бүх тоглоом, дасгал, «Үгийн сан», толь бичгийг хязгааргүй ашиглана. Ахиц тань бүртгэлд хадгалагдаж, аль ч төхөөрөмжөөс үргэлжилнэ.", "invCopied": "Хуулагдлаа", "invCopy": "Холбоос хуулах", "invCount": "Таны холбоосоор эрх авсан найз: {n}/{need}", "invH": "Найзаа урих", "invHold": "{h} найзын төлбөр баталгаажаад 7 хоног болоогүй тул хараахан тоологдоогүй. Дараагийн найз тоологдох огноо: {d}.", "invNext": "Дахин {k} найз авбал танд 1 эрх бэлэглэнэ.", "invP": "Энэ холбоосыг найздаа илгээгээрэй. Холбоосоор орж эрх авсан найз тань 3 000₮ хямд төлнө.", "invRules": ["Эрх авсан хүн бүрт «Миний булан» хэсэгт өөрийн урилгын холбоос гарна.", "Таны холбоосоор орж эрх авсан найз тань 39 900₮ биш, 36 900₮ төлнө.", "Таны холбоосоор 3 найз эрх авбал танд 1 насан туршийн эрх бэлэглэнэ. Бэлгийн кодыг хүссэн хүндээ өгнө.", "Найз бүр төлбөр нь баталгаажснаас 7 хоногийн дараа тоологдоно. Тэгээд бэлгийн код «Миний булан» хэсэгт гарч, цахим шуудангаар очно.", "Найзын тоо өөрөө тоологдоно. Мөнгө олгохгүй."], "invShare": "Хуваалцах", "invShareText": "Би англи хэлийг Zero to Talk цахим сургалтаар сурч байна. Энэ холбоосоор орвол эрх 3 000₮ хямд.", "invTotal": "Нийт {all} найз эрх авсан. Тоологдсон: {ready}. Бэлгийн код: {gifts}.", "join": "Эрх авах — 39 900₮", "joinRef": "Эрх авах — 36 900₮", "left0": "Энэ бол өнөөдрийн сүүлийн үнэгүй зүйл.", "leftN": "Өнөөдөр үнэгүй үзэх {n} зүйл үлдлээ.", "lifeH": "Танд насан туршийн эрх бий", "lifeP": "Бүх хичээл, хэсэг танд нээлттэй. Анхан, Суурь, Дунд, Ахисан дөрвөн шат бүгд багтана.", "limitH": "Өнөөдрийн үнэгүй 3 зүйлээ үзэж дууслаа", "limitP": "Эрхгүй бол өдөрт 3 зүйлийг үнэгүй үзнэ. Маргааш дахин 3 зүйл нээгдэнэ.", "login": "Эрхтэй бол нэвтрэх", "mine": "Та өнөөдөр {n} зүйл үзлээ. Эрх авбал хязгааргүй үргэлжлүүлнэ.", "mineW": "Та өнөөдөр {n} зүйл үзэж, {w} үгээр дасгал хийлээ. Эрх авбал хязгааргүй үргэлжлүүлнэ.", "need": 3, "newBadge": "Шинэ", "newH": "Энэ долоо хоногт нэмэгдсэн", "newMore": "Мөн {n} шинэ сэдэв бий.", "noLifeH": "Танд одоогоор эрх алга", "path": [["1", "Шатаа сонгох", "place.html", "Түвшин тогтоох сорилоор аль шатнаас эхлэхээ мэдэнэ."], ["2", "Хичээл үзэх", "lesson2.html", "Хичээлээ дарааллаар нь үзнэ."], ["3", "Сорил өгөх", "soril.html", "«Дасгал»-аар өөрийгөө шалгана."], ["4", "Ахицаа харах", "#mb-hist", "Дуусгасан хичээл, гэрийн даалгавраа харна."], ["5", "Тоглох", "game.html", "Тоглоом, «Криста — ярианы багш» хэсгээр бататгана."], ["6", "Найзаа урих", "#mb-invite", "Найз тань 3 000₮ хямд авна. 3 найз авбал танд 1 эрх бэлэглэнэ."]], "pathH": "Таны зам", "payClosed": "Төлбөрийн хэсэг удахгүй нээгдэнэ. Нээгдсэний дараа ингэж төлнө:", "pitch": "Эрх авбал бүх хичээл, сорил, тоглоом, толь бичиг насан туршдаа нээлттэй.", "price": "39 900₮", "progEmpty": "Сэдэв нээгээд сонсож, давтаж, асуултад хариулаарай. Таны ахиц энд харагдана.", "progH": "Таны ахиц", "progItems": "Үзсэн зүйл: {n}", "progLines": "Дасгал хийсэн өгүүлбэр: {n}", "progLocal": "Ахиц энэ хөтөчид хадгалагдана. Эрх авбал бүртгэлдээ хадгалж, аль ч төхөөрөмжөөс үргэлжлүүлнэ.", "progRight": "Зөв хариулт: {n}", "progStreak": "Дараалсан өдөр: {n}", "progSync": "Сэдэв, тоглоомын ахиц тань бүртгэлд хадгалагдана.", "progWords": "Дасгал хийсэн үг: {n}", "redeemBtn": "Ашиглах", "redeemH": "Бэлгийн код байна уу?", "redeemOk": "Баяр хүргэе! Насан туршийн эрх тань нээгдлээ.", "redeemP": "Кодоо бичээд «Ашиглах» товчийг дараарай. Насан туршийн эрх тань шууд нээгдэнэ.", "refOn": "Найзын урилгаар орсон тул эрх тань 36 900₮.", "resLines": "Та {r}/{n} өгүүлбэрээр дасгал хийлээ", "resQuiz": "Дүн: {r}/{n} зөв", "resWords": "Та {r}/{n} үгээр дасгал хийлээ", "soonBtn": "Удахгүй нээгдэнэ", "soonH": "Төлбөрийн хэсэг удахгүй нээгдэнэ", "soonLogin": "Эрхээ шалгах, найзаа урих, бэлгийн код ашиглахын тулд нэвтэрээрэй.", "soonP": "Одоогоор «Богино сэдвүүд», тоглоом, дасгалыг хэн бүхэн хязгааргүй, үнэгүй үзнэ. Төлбөрийн хэсэг нээгдэхэд манай Фэйсбүүк хуудсанд зарлана.", "term": "Эрх насан туршдаа хүчинтэй. Нэг удаа төлнө.", "try": "Үнэгүй туршилтын хичээл"};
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
  function limitScreen() {   // ГАНЦ товч «Эрх авах — 39 900₮» (эзэн 2026-12-06) + хаах
    shell([
      el('h2', { id: 'mb-h', class: 'mb-h', text: COPY.limitH }),
      el('p', { text: COPY.limitP }),
      mine() ? el('p', { class: 'mb-mine', text: mine() }) : null,
      el('p', { class: 'mb-pitch', text: COPY.pitch }),
      refCode() ? el('p', { class: 'mb-course', text: COPY.refOn }) : null,
      el('a', { class: 'mb-btn mb-pri', href: 'index.html?pay=les#une', 'data-a': 'mb-join', text: COPY.join }),
      el('button', { type: 'button', class: 'mb-x2', 'aria-label': COPY.close, text: '×', on: { click: close } })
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
  function inApp() { return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|\bGSA\//i.test(navigator.userAgent || ''); }   // nav_ux v1: + Google хэрэглүүр
  var gsi = null, poll = null;
  function signIn(box, done) {
    if (inApp() && doc.readyState === 'loading' && !g.ZTTIab) { doc.addEventListener('DOMContentLoaded', function () { signIn(box, done); }); return; }   // nav_ux v1: iab.js (defer) ачаалагдтал
    if (inApp() && g.ZTTMail) { g.ZTTMail.form(box, function () { done(); }, { first: true }); return; }   // 2027-01-02 эзэн: заавар биш, шууд имэйлээр нэвтрэх   // fix11: имэйлээр нэвтрэх эхэнд
    if (inApp()) { if (g.ZTTMail) g.ZTTMail.form(box, function () { done(); }, { first: true }); return; }
    var slot = el('div', { class: 'mb-gsi' }); box.appendChild(slot);
    if (g.ZTTMail) g.ZTTMail.form(box, function () { done(); }, { title: 'Эсвэл имэйлээр нэвтрэх' });   // fix11
    if (!(g.google && g.google.accounts && g.google.accounts.id) && !gsi) { gsi = el('script', { src: 'https://accounts.google.com/gsi/client', async: 'async' }); doc.head.appendChild(gsi); }
    var tries = 0;
    (function mount() {
      if (!doc.body.contains(slot)) return;
      if (!(g.google && g.google.accounts && g.google.accounts.id)) { if (tries++ < 60) setTimeout(mount, 250); else slot.textContent = 'Нэвтрэх товч ачаалагдсангүй. Интернэт холболтоо шалгаад хуудсаа дахин ачаалаарай.'; return; }
      g.google.accounts.id.initialize({ client_id: C.CLIENT_ID, ux_mode: 'popup', callback: function (resp) {
        slot.textContent = 'Нэвтэрч байна…';
        fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ action: 'login', credential: resp.credential, device: navigator.userAgent.slice(0, 60) }) })
          .then(function (r) { return r.json(); }).then(function (r) {
            if (r && r.ok && r.token) { lsSet('ztt:token', r.token); lsSet('ztt:me', r); lsDel(KMB); try { g.dispatchEvent(new Event('ztt:login')); } catch (e0) {} done(); }
            else slot.textContent = (r && r.message) || 'Нэвтэрч чадсангүй. Дахин оролдоорой.';
          }, function () { slot.textContent = 'Интернэт холболтоо шалгаад дахин оролдоорой.'; });
      } });
      g.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'mn' });
    })();
  }
  /* «Миний эрх / Найзаа урих» (эзэн 2026-12-06): насан туршийн эрх, урилгын холбоос, x/3, бэлгийн код, бэлгийн код ашиглах.
     Сервер: action 'offer' (offer.gs) op 'me' | 'redeem'. Худалдан авалт өөрөө index.html?pay=les#une (Code.gs order_, урилгын код ztt:ref). */
  function offerApi(op, data) {
    if (!C.API_URL) return Promise.resolve({ ok: false, error: 'noapi', message: 'Тохиргоо дутуу байна. Бидэнд мэдэгдээрэй.' });
    var body = { action: 'offer', op: op, token: token() };
    Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      var j; try { j = JSON.parse(t); } catch (e) { return { ok: false, error: 'busy', message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
      if (j && j.error === 'auth') { lsDel('ztt:token'); lsDel('ztt:me'); lsDel(KMB); }
      return j || { ok: false, error: 'server' };
    }, function () { return { ok: false, error: 'net', message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function refCode() { var r = lsGet('ztt:ref'); return r && /^Z[A-HJ-NP-Z2-9]{7}$/.test(r.c) && Date.now() - Number(r.t) < 60 * 864e5 ? r.c : null; }
  function copyBtn(label, value, node) {
    return el('button', { type: 'button', class: 'mb-copy', text: label, on: { click: function (e) {
      var b = e.currentTarget, no = function () { try { var rg = doc.createRange(); rg.selectNodeContents(node); var s = g.getSelection(); s.removeAllRanges(); s.addRange(rg); } catch (x) {} b.textContent = 'Хуулж чадсангүй. Гараар хуулаарай.'; };
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(function () { b.textContent = COPY.invCopied; }, no); else no(); } catch (x) { no(); }
    } } });
  }
  function page(root) {
    function put(kids) { if (poll) { clearInterval(poll); poll = null; }
      ['mb-sale', 'mb-prog'].forEach(function (id) { var n = doc.getElementById(id); if (n && root.contains(n) && root.parentNode) root.parentNode.insertBefore(n, root.nextSibling); });   // owner_layout: блокт шилжүүлсэн статик карт устахгүй
      root.innerHTML = ''; kids.forEach(function (k) { if (k) root.appendChild(k); }); }
    function card(kids, cls) { return el('div', { class: 'l2-card mb-card' + (cls ? ' ' + cls : '') }, kids); }
    function go(text, href, pri) { return el('a', { class: 'mb-btn' + (pri ? ' mb-pri' : ''), href: href, text: text }); }
    function fail(r) { put([card([el('p', { text: (r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.' }), el('button', { type: 'button', class: 'mb-btn mb-pri', text: 'Дахин оролдох', on: { click: start } })])]); }
    function buyBtn() {
      var lab = refCode() && COPY.joinRef ? COPY.joinRef : COPY.join;   // урилгаар орсон найзад 36 900₮ (эцсийн шалгалт C-D3)
      return ACTIVE ? el('a', { class: 'mb-btn mb-pri', href: 'index.html?pay=les#une', 'data-a': 'mb-order', text: lab })
        : el('button', { type: 'button', class: 'mb-btn', 'data-a': 'mb-order', disabled: 'disabled', 'aria-disabled': 'true', text: lab + ' · ' + COPY.soonBtn });
    }
    // **англи хэллэг** → <b>: эхлээд бүгдийг escape хийнэ, дараа нь л тод (эцсийн шалгалт C-D2; talk.js rich()-тэй ижил)
    function boldSpan(cls, s) {
      var sp = el('span', { class: cls });
      sp.innerHTML = String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\*\*([^*]{1,80})\*\*/g, '<b>$1</b>');
      return sp;
    }
    function redeemCard() {
      var inp = el('input', { type: 'text', id: 'mb-gift-in', class: 'mb-in', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: '24', 'aria-describedby': 'mb-gift-p', placeholder: 'GIFT-XXXX-XXXX-XXXX' });
      var msg = el('p', { class: 'mb-msg', role: 'status', 'aria-live': 'polite' });
      var btn = el('button', { type: 'button', class: 'mb-btn', 'data-a': 'mb-redeem', text: COPY.redeemBtn, on: { click: function () {
        var v = String(inp.value || '').trim(); if (!v) { inp.focus(); return; }
        btn.disabled = true; msg.textContent = COPY.checking;
        offerApi('redeem', { code: v }).then(function (r) {
          btn.disabled = false;
          if (r && r.ok) { lsDel(KMB); lsDel('ztt:me'); msg.textContent = COPY.redeemOk; setTimeout(start, 1200); return; }
          if (r && r.error === 'auth') return start();
          msg.textContent = (r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.';
        });
      } } });
      return card([el('h2', { text: COPY.redeemH }), el('p', { id: 'mb-gift-p', class: 'l2-mute', text: COPY.redeemP }),
        el('label', { 'for': 'mb-gift-in', class: 'mb-lbl', text: COPY.giftH }), inp, btn, msg], 'l2-soft mb-redeem');
    }
    function pathCard() {
      return card([el('h2', { text: COPY.pathH }), el('ol', { class: 'mb-path' }, COPY.path.map(function (x) {
        return el('li', {}, [el('a', { href: x[2] }, [el('b', { text: x[1] }), el('span', { text: x[3] })])]);
      }))]);
    }
    function inviteCard(r) {
      var link = 'https://' + (C.SITE || 'zerototalk.mn') + '/?ref=' + encodeURIComponent(r.invite.code);
      try { g.localStorage.setItem('ztt:inv', String(r.invite.code)); } catch (e) {}   // challenge_v1: хуваалцах холбоосонд ref
      var lk = el('b', { class: 'mb-code mb-link', 'data-mb': 'invite', text: link });
      var n = Math.max(0, Number(r.count) || 0), need = Number(r.need) || COPY.need, cn = Math.max(0, Number(r.ready != null ? r.ready : r.count) || 0), rem = need - (cn % need);
      var kids = [el('h2', { id: 'mb-invite', text: COPY.invH }), el('p', { text: COPY.invP }), el('div', { class: 'mb-kv' }, [lk]),
        el('div', { class: 'mb-row' }, [el('button', { type: 'button', class: 'mb-copy mb-ms', text: 'Messenger-ээр илгээх', on: { click: function () {
          if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) { location.href = 'fb-messenger://share?link=' + encodeURIComponent(link); return; }   // invite_ms
          if (window.ZTTShare) return window.ZTTShare.open({ text: COPY.invShareText, url: link, src: 'invite' });
          if (navigator.clipboard) navigator.clipboard.writeText(link).catch(function () {});
        } } }), copyBtn(COPY.invCopy, link, lk), (window.ZTTShare || navigator.share) ? el('button', { type: 'button', class: 'mb-copy', text: COPY.invShare, on: { click: function () {
          if (window.ZTTShare) return window.ZTTShare.open({ text: COPY.invShareText, url: link, src: 'invite' });   // ux_1213
          try { navigator.share({ title: 'Zero to Talk', text: COPY.invShareText, url: link }).catch(function () {}); } catch (e) {}
        } } }) : null]),
        el('p', { class: 'mb-count', 'data-mb': 'count', text: COPY.invCount.replace('{n}', String(cn % need)).replace('{need}', String(need)) }),
        el('div', { class: 'mb-bar', role: 'img', 'aria-label': COPY.invCount.replace('{n}', String(cn % need)).replace('{need}', String(need)) }, [el('span', { style: 'width:' + Math.round((cn % need) * 100 / need) + '%' })]),
        el('p', { class: 'l2-mute', text: COPY.invNext.replace('{k}', String(rem)) })];
      // нийт найз, тоологдсон, хүлээгдэж буй (7 хоног) — review C-L5, B-M4
      var ready = Math.max(0, Number(r.ready) || 0), held = Math.max(0, n - ready), gifts0 = (r.gifts || []).length;
      if (n) kids.push(el('p', { class: 'l2-mute', 'data-mb': 'total', text: COPY.invTotal.replace('{all}', String(n)).replace('{ready}', String(ready)).replace('{gifts}', String(gifts0)) }));
      if (held) kids.push(el('p', { class: 'l2-mute', 'data-mb': 'hold', text: COPY.invHold.replace('{h}', String(held)).replace(' Дараагийн найз тоологдох огноо: {d}.', r.nextDate ? ' Дараагийн найз тоологдох огноо: ' + r.nextDate + '.' : '') }));
      kids.push(el('h3', { text: COPY.giftH }));
      var gifts = r.gifts || [];
      if (!gifts.length) kids.push(el('p', { class: 'l2-mute', text: COPY.giftNone }));
      else {
        kids.push(el('p', { class: 'l2-mute', text: COPY.giftP }));
        kids.push(el('ul', { class: 'mb-gifts' }, gifts.map(function (x) {
          var c = el('b', { class: 'mb-code', text: x.code });
          return el('li', {}, [c, el('span', { class: 'mb-st', text: x.used ? COPY.giftUsed : COPY.giftNew }), x.used ? null : copyBtn(COPY.invCopy.replace('Холбоос', 'Код'), x.code, c)]);
        })));
      }
      kids.push(el('ul', { class: 'mb-rules' }, COPY.invRules.map(function (x) { return el('li', { text: x }); })));
      return card(kids, 'mb-inv');
    }
    // «Миний булан» (эзэн 2026-12-06): нэг газар — эрх, түвшин, ахиц, түүх, батламж, урилга
    var LIX = null;   // lessons2/index.json: хичээлийн код, гарчиг
    function ztU7(m) { if (!m) return ''; if (m.kind === 'try') return 'Туршилтын хичээл'; if (m.kind === 'exam') return m.title || ''; if (m.kind === 'review') return 'Бүлэг ' + m.unit + ', давтлагын хичээл'; var r = /(?:^|_)u(\d+)_(\d+)$/.exec(m.id || ''); return r ? 'Бүлэг ' + r[1] + ', ' + r[2] + '-р хичээл' : 'Бүлэг ' + m.unit; }   // site7
    function lname(id) { var m = LIX && LIX[id]; return m ? (m.kind === 'try' || m.kind === 'exam' || m.code === '★' ? m.title : ztU7(m) + ' — ' + m.title) : id; }
    function bar(pct, label) { return el('div', { class: 'mb-bar', role: 'img', 'aria-label': label }, [el('span', { style: 'width:' + Math.max(0, Math.min(100, pct)) + '%' })]); }
    function day(t) { var d = new Date(Number(t) + 8 * 36e5); return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10).replace(/-/g, '.'); }
    var LVN = { A1: 'Анхан шат (A1)', A2: 'Суурь шат (A2)', B1: 'Дунд шат (B1)', B2: 'Ахисан шат (B2)' };   // core4: CONTENT_RULES §5
    function levelCard(r) {
      var lv = r.level || (lsGet('ztt:level') || ''); if (lv === 'A2' && !r.level) lv = 'A1';   // core4: хуучин хөтчийн «A2» = Анхан
      return card([el('h2', { text: 'Таны шат' }), el('p', { class: 'mb-count', 'data-mb': 'level', text: LVN[lv] || 'Тогтоогоогүй' }),
        el('p', { class: 'l2-mute', text: 'Шатаа түвшин тогтоох сорилоор тогтооно. Дахин өгвөл шат тань шинэчлэгдэж болно.' }), go(lv ? 'Түвшин тогтоох сорил дахин өгөх' : 'Түвшин тогтоох сорил өгөх', 'place.html', !lv)]);
    }
    function historyCards(r) {
      var out = [], total = (LIX && LIX._n) || 56, n = (r.lessons || []).length, hwk = Object.keys(r.hw || {});
      var hc = [el('h2', { id: 'mb-hist', text: 'Ахиц' }), el('p', { class: 'mb-count', text: 'Үзсэн хичээл: ' + n + ' / ' + total }), bar(n * 100 / total, 'Үзсэн хичээл ' + n + ' / ' + total)];
      if (n) hc.push(el('details', { class: 'mb-det' }, [el('summary', { text: 'Үзсэн хичээлүүд (' + n + ')' }), el('ul', { class: 'mb-hist' }, r.lessons.slice().reverse().map(function (x) {
        return el('li', {}, [el('a', { href: 'lesson2.html#' + x.id, text: lname(x.id) }), el('span', { class: 'mb-st', text: day(x.t) })]);
      }))]));
      if (hwk.length) hc.push(el('details', { class: 'mb-det' }, [el('summary', { text: 'Гэрийн даалгавар (' + hwk.length + ')' }), el('ul', { class: 'mb-hist' }, hwk.map(function (id) {
        var h = r.hw[id] || {}; return el('li', {}, [el('span', { text: lname(id) }), el('span', { class: 'mb-st', text: h.status === 'checked' && h.score != null ? 'Оноо: ' + h.score : 'Шалгаж байна' })]);
      }))]));
      out.push(card(hc));
      var so = r.soril || [];
      var sc = [el('h2', { text: 'Сорил' })];
      if (!so.length) sc.push(el('p', { class: 'l2-mute', text: 'Одоогоор бүтэн сорил өгөөгүй байна.' }));
      else sc.push(el('ul', { class: 'mb-hist mb-chart' }, so.slice(-12).map(function (x) {
        return el('li', {}, [el('span', { text: (x.date || '') + ' · ' + x.v.replace(/^[ab][12]\.v0?/, '') + '-р сорил' + (x.n > 1 ? ' (дахин)' : '') }), bar(x.ov, x.ov + '%'), el('b', { text: x.ov + '%' })]);
      })));
      sc.push(go('«Дасгал» руу', 'soril.html' + (r.level ? '#?lvl=' + r.level : '')));
      out.push(card(sc));
      var tk = r.talk || [];
      out.push(card([el('h2', { text: 'Хиймэл оюунтай ярилцсан түүх' }), tk.length ? el('ul', { class: 'mb-hist' }, tk.slice(0, 10).map(function (x) {
        return el('li', {}, [el('span', { text: x.date + ' · ' + x.turns + ' ээлж' + (x.fixes ? ' · засвар ' + x.fixes : '') }), x.good ? boldSpan('l2-mute', x.good) : null]);
      })) : el('p', { class: 'l2-mute', text: 'Одоогоор ярилцаагүй байна.' }), go('Ярилцаж эхлэх', 'talk.html')]));
      var vs = lsGet('ztt:vocab'), words = vs && vs.w ? Object.keys(vs.w).length : 0;
      out.push(card([el('h2', { text: 'Үгийн сан' }), el('p', { class: 'mb-count', text: 'Цээжилж буй үг: ' + words }), go('«Үгийн сан», толь бичиг', 'learn.html#vocab')]));
      var ce = r.certs || [];
      out.push(card([el('h2', { text: 'Батламж' }), ce.length ? el('ul', { class: 'mb-hist' }, ce.map(function (x) { return el('li', {}, [el('a', { href: 'check.html?id=' + encodeURIComponent(x.id), text: x.id }), el('span', { class: 'mb-st', text: x.date })]); }))
        : el('p', { class: 'l2-mute', text: 'Анхан шатыг дүүргээд эцсийн шалгалтад тэнцвэл батламж энд гарна.' })]));
      return out;
    }
    /* 2027-01-02 17:50 / 20:25 эзэн: эрхгүй хүнд (нэвтэрсэн ч, нэвтрээгүй ч) хичээлийн самбар хэрэггүй — хийсэн зүйлс + эрх авах мэдээлэл + утсандаа суулгах */
    function freeCards(r) {
      r = r || {};
      doc.documentElement.setAttribute('data-mbfree', '1');
      if (!doc.getElementById('mb-free-css')) { var fcs = doc.createElement('style'); fcs.id = 'mb-free-css'; fcs.textContent = 'html[data-mbfree] #mp-prog,html[data-mbfree] #mp-cr,html[data-mbfree] #mb-sale,html[data-mbfree] #mb-prog,html[data-mbfree] body #ux-mb,html[data-mbfree] body div.ux-mb,html[data-mbfree] body .ol-about,html[data-mbfree] #ux-secs,html[data-mbfree] .ux-inst,html[data-mbfree] #zl-reg-m{display:none!important}.mb-dl{list-style:none;margin:0;padding:0}.mb-dl li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #E2E8F0}.mb-dl li:last-child{border-bottom:0}.mb-dl .mb-dt{font-weight:600}.mb-dl .mb-dok{color:#15803D}.mb-dl a{font-weight:700;color:#1769E8;white-space:nowrap}.mb-buyb h3{margin:16px 0 4px;font-size:18px}.mb-buyb h3:first-of-type{margin-top:6px}.mb-buyb .mb-pr{margin:0 0 6px}.mb-buyb ul{margin:0 0 10px;padding-left:20px}'; doc.head.appendChild(fcs); }
      var lp = lsGet('ztt:l2:prog') || {}, tried = !!((lp.done && lp.done.u0_0) || (lp.res && lp.res.u0_0));
      var cry = false; try { cry = !!g.localStorage.getItem('ztt:t7cry'); } catch (e) {} if (!cry && r.talk && r.talk.length) cry = true;
      var lv = r.level || lsGet('ztt:level') || '', pl = lsGet('ztt:place2'); var placed = !!(r.level || (pl && (pl.res || pl.band)));
      var gm = Number(lsGet('ztt:game:games') || 0);
      var row = function (ok, okText, noText, href, act) { return el('li', {}, ok ? [el('span', { class: 'mb-dt mb-dok', text: '✅ ' + okText })] : [el('span', { class: 'mb-dt', text: noText }), el('a', { href: href, text: act })]); };
      var done = card([el('h2', { text: 'Таны туршиж үзсэн зүйлс' }), el('ul', { class: 'mb-dl' }, [
        row(tried, 'Туршилтын хичээл үзсэн', 'Туршилтын хичээл', 'lesson2.html#u0_0', 'Үзэх'),
        row(cry, 'Кристатай ярьж үзсэн', 'Кристатай ярих', 'lesson2.html#u0_0/s11', 'Ярих'),
        row(placed, 'Түвшнээ тогтоосон' + (LVN[lv] ? ': ' + LVN[lv] : ''), 'Түвшин тогтоох сорил', 'place.html', 'Өгөх'),
        row(gm > 0, 'Тоглоом тоглосон' + (gm > 1 ? ' (' + gm + ' удаа)' : ''), 'Тоглоом', 'game.html', 'Тоглох')])]);
      var cq = lsGet('ztt:cry'), cryOn = !!(cq && cq.a && cq.t && Date.now() < cq.t + (cq.d || 0) * 864e5);   // 18:17: Кристагийн эрх идэвхтэй бол түүний төлбөр гаргахгүй
      var bk = [el('h2', { text: 'Үргэлжлүүлмээр байвал' })];
      if (r.pendingOrder) bk.push(el('p', { class: 'mb-course', text: 'Таны захиалга ' + r.pendingOrder + ' төлбөр хүлээж байна.' }));
      if (refCode()) bk.push(el('p', { class: 'mb-course', text: COPY.refOn }));
      bk.push(el('h3', { text: '📚 Хичээл үзэх эрх' }), el('p', { class: 'mb-pr' }, [el('b', { text: (refCode() ? '36 900₮' : '39 900₮') }), ' · нэг удаа төлнө, насан туршдаа']),
        el('ul', {}, [el('li', { text: 'Анхан, Суурь, Дунд, Ахисан дөрвөн шат, 224 хичээл' }), el('li', { text: 'Хичээл бүрийн төгсгөлд Кристатай ярих' }), el('li', { text: 'Гэрийн даалгаврыг хиймэл оюун шалгаж, алдааг монголоор тайлбарлана' })]),
        el('a', { class: 'mb-btn mb-pri', href: 'index.html?pay=les#une', 'data-a': 'mb-order', text: 'Хичээл үзэх эрх авах' }),
        cryOn ? null : el('h3', { text: '🎙 Кристатай ярих эрх' }), cryOn ? null : el('p', { class: 'mb-pr' }, [el('b', { text: '59 900₮' }), ' · 6 сар, хүсвэл сунгана']),
        cryOn ? null : el('ul', {}, [el('li', { text: 'Хичээлээс гадуур хүссэн сэдвээрээ Кристатай англиар чөлөөтэй ярина' }), el('li', { text: 'Өдөр бүр ярьж, алдаагаа тэр дороо засуулна' })]),
        cryOn ? null : el('a', { class: 'mb-btn', href: 'index.html?pay=cry#une', text: 'Кристатай ярих эрх авах' }));
      var ib = el('button', { type: 'button', class: 'mb-btn', 'data-install': '', text: 'Утсандаа суулгах' });
      var inst = card([el('h2', { text: '📱 Утсандаа суулгах' }), el('p', { text: 'Суулгавал апп шиг нэг товчоор нээгдэнэ.' }), ib]);
      if (g.ZTTInstall && g.ZTTInstall.bind) g.ZTTInstall.bind(ib);
      var st = g.ZTTInstall && g.ZTTInstall.state ? g.ZTTInstall.state() : null;
      return [done, card(bk, 'mb-buyb')].concat(st && st.installed ? [] : [inst]);
    }
    function start() {
      if (!token() && ACTIVE) {   // 20:25 эзэн: нэвтрээгүй хүнд ч самбар биш — нэвтрэх + туршсан зүйлс + эрх авах + суулгах
        var lbg = card([el('h2', { text: 'Та одоогоор нэвтрээгүй байна' }), el('p', { text: 'Нэвтэрвэл явц тань хадгалагдаж, эрх авах боломжтой.' })]);
        put([lbg].concat(freeCards(null)));
        signIn(lbg, start);
        return;
      }
      if (!token()) {
        var lb = card([el('h2', { text: COPY.soonLogin })]);
        var acct0 = [lb, card([el('p', { text: (ACTIVE ? COPY.freeDay : COPY.freeDaySoon) + ' ' + COPY.alwaysFree }), refCode() ? el('p', { class: 'mb-course', text: COPY.refOn }) : null, ACTIVE ? buyBtn() : el('p', { class: 'l2-note', text: COPY.soonP })], 'l2-soft')];
        put(g.ZTTCorner ? [acct0[0]].concat(g.ZTTCorner.blocks(null, acct0.slice(1))) : acct0);   // эзэн 12:35: нэвтрэх санал дээд хэсэгт, блокууд мөн хуудсанд   // owner_layout v1: «Миний булан» 8 хэсэг (нэвтрээгүй ч энэ төхөөрөмжийн ахиц)
        signIn(lb, start);
        return;
      }
      put([el('p', { class: 'l2-mute', text: COPY.checking })]);
      var ixp = LIX ? Promise.resolve() : fetch('lessons2/index.json').then(function (x) { return x.json(); }).then(function (ix) {
        LIX = { _n: (ix.order || []).length || 56 }; (ix.lessons || []).forEach(function (m) { if (m && m.id) LIX[m.id] = m; });
      }, function () { LIX = { _n: 56 }; });
      Promise.all([offerApi('profile'), ixp]).then(function (a) {
        var r = a[0];
        if (!r.ok) { if (r.error === 'auth') return start(); return fail(r); }
        var acc;
        if (r.life) {
          remember({ ok: true, member: true, lifetime: true, source: 'course' });
          acc = card([el('h2', { 'data-mb': 'member', text: COPY.lifeH }), el('p', { text: COPY.lifeP })]);
          // эрхтэй хүнд худалдааны карт хэрэггүй: өөрийн мэдээлэл эхэнд (review C-M4)
          var sale = doc.getElementById('mb-sale'); if (sale) sale.hidden = true;
        } else if (ACTIVE && r.payOpen !== false) {
          /* 2027-01-02 17:50 эзэн: эрхгүй хүнд хичээлийн самбар (0/56, өнөөдрийн төлөвлөгөө, Кристагийн ахиц) хэрэггүй —
             хийсэн зүйлс (туршилтын хичээл, Криста, түвшин тогтоох сорил, тоглоом) + эрх авах мэдээлэл */
          put(freeCards(r).concat([redeemCard()]));
          return;
        } else {
          var kids = [el('h2', { text: COPY.noLifeH })];
          if (r.pendingOrder) kids.push(el('p', {}, [el('a', { href: 'index.html?pay=les#une', text: 'Таны захиалга ' + r.pendingOrder + ' төлбөр хүлээж байна. Төлбөрийн мэдээллээ харах' })]));
          if (refCode()) kids.push(el('p', { class: 'mb-course', text: COPY.refOn }));
          if (!ACTIVE || r.payOpen === false) kids.push(el('p', { text: COPY.soonP }));
          kids.push(buyBtn());
          acc = card(kids);
        }
        if (g.ZTTCorner) put(g.ZTTCorner.blocks(r, [acc, r.life && r.invite ? inviteCard(r) : redeemCard()]));   // owner_layout v1: 8 хэсэг (шат, ахиц, даалгавар, сорил, давтах, дараагийн алхам, үг, эрх)
        else put([acc, levelCard(r)].concat(historyCards(r)).concat([r.life && r.invite ? inviteCard(r) : redeemCard()]));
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
    if (doc.getElementById('mb-prog')) panel();   // member.html («Миний булан»): энэ төхөөрөмжийн ахиц
    var lib = doc.getElementById('lib'); if (!lib) return;
    var hero = doc.querySelector('.hero');
    var hp = hero && hero.querySelector('p');
    if (ACTIVE && hp && hp.textContent.indexOf(COPY.heroLimit) < 0) hp.textContent += ' ' + COPY.heroLimit;
    // 2026-12-06 (эзэн: давхардал хасах): ахицын самбар зөвхөн «Миний булан» хэсэгт (member.html #mb-prog); энд нэг холбоос
    var box = el('p', { class: 'mb-prog mb-prog-link' }, [el('a', { href: 'member.html#mb-prog', text: 'Ахиц, түүхээ «Миний булан» хэсгээс хараарай' })]), nw = el('section', { id: 'mb-new', class: 'mb-new', hidden: 'hidden' });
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
  g.ZTTMember = { signIn: signIn, token: token, offerApi: offerApi, active: ACTIVE, gate: gate, isMember: isMember, refresh: refresh, used: used, page: page, close: close, did: did, sync: sync, prog: prog, _today: today };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', learnInit); else learnInit();
  // хуудас нээгдэхэд: токентой бөгөөд санасан хариу хуучирсан бол чимээгүй шалгана (гишүүн хязгаарт хүрэхгүй)
  if (token() && !cached() && !doc.getElementById('mb-page')) { try { refresh(); } catch (e) {} }
})(window);
