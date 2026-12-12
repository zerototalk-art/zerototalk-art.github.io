/* Zero to Talk — «1 минутын сорил» (quick.html; winplan v1, review/winplan_log.md; win plan M5).
   5 асуулт (2 сонсох, 2 дүрэм, 1 өдөр тутмын хэллэг), A1, Анхан шатны хичээлийн агуулгаас (7А, 3Б, 3В, 4Б). Түвшин тогтоох сорилын
   асуултыг давхардуулаагүй (тэр сорилын хүчинтэй байдлыг хамгаална). Нэг асуултад ганц зөв хариулт; буруу хариултууд нь суралцагчийн
   жинхэнэ алддаг хувилбар (fifteen/fifty, is/are, -s, «is work», «You're welcome»). Хариулт бүрийн дараа шууд тайлбар.
   Дүнгийн зураг: canvas (гадны сервергүй), «Хадгалах», «Хуваалцах» (Web Share API файлтай/холбоостой), Facebook хуудсандаа хуваалцах холбоос,
   найзаа урих (?s=N — найзынх нь дүн). Дуу тоглуулж чадахгүй хөтөчид сонсох асуултын бичвэрийг харуулна. Сервергүй. ES5 (iOS 14). */
(function (global) {
  'use strict';
  var doc = global.document, KEY = 'ztt:quick';
  var ITEMS = [
    { id: 'q1', kind: 'Дүрэм', q: 'Хоосон зайд тохирохыг сонгоорой.', en: 'How much ___ these socks?', opts: ['are', 'is', 'do'], a: 'are',
      why: 'Олон зүйлд **are**: **How much are these socks?** Нэг зүйлд **is**: **How much is this mug?**' },
    { id: 'q2', kind: 'Сонсох', q: 'Сонсоод хариулаарай. Ил захидал хэд вэ?', say: [['W', 'These postcards are fifteen thousand tugriks.']],
      opts: ['15 000₮', '50 000₮', '5 000₮'], a: '15 000₮',
      why: '**fifteen** = 15, **fifty** = 50. **fifteen** гэдэг үгийн сүүлийн хэсгийг чанга, удаан хэлдэг: fif**TEEN**.' },
    { id: 'q3', kind: 'Дүрэм', q: 'Хоосон зайд тохирохыг сонгоорой.', en: 'My sister ___ at a hospital. She\'s a nurse.', opts: ['works', 'work', 'is work'], a: 'works',
      why: 'Нэг хүний (**he**, **she**) тухай ярихад үйл үгэнд **-s** залгана: **My sister works**. **is work** гэж хэлэхгүй.' },
    { id: 'q4', kind: 'Сонсох', q: 'Сонсоод хариулаарай. Банк хэдэн цагт хаадаг вэ?', say: [['M', 'The bank closes at half past five.']],
      opts: ['5:30', '6:30', '5:15'], a: '5:30',
      why: '**half past five** гэвэл 5 цаг 30 минут. **quarter past five** гэвэл 5 цаг 15 минут.' },
    { id: 'q5', kind: 'Хэллэг', q: 'Кафед ажилтан **Anything else?** гэж асуулаа. Танд өөр юу ч хэрэггүй. Юу гэж хариулах вэ?', opts: ['No, thank you.', 'Yes, please.', 'You\'re welcome.'], a: 'No, thank you.',
      why: '**Anything else?** гэвэл «Өөр юу авах вэ?». Хэрэггүй бол **No, thank you.** гэнэ. **You\'re welcome.** гэж «Баярлалаа» гэсэн үгэнд хариулдаг.' }
  ];
  var RES = [
    [0, 2, 'Таны эхлэх цэг: Анхан шат', 'Танд Анхан шатыг эхнээс нь дараалан үзэх нь тохиромжтой.'],
    [3, 4, 'Таны эхлэх цэг: Анхан шат', 'Та суурь мэдлэгтэй байна. Анхан шатаар дутуу мэдлэгээ нөхөж, англиар ярьж эхлээрэй.'],
    [5, 5, 'Дараагийн алхам: түвшин тогтоох сорил', 'Та A1 түвшний энгийн асуулт бүгдэд зөв хариуллаа. Аль шатнаас эхлэхээ түвшин тогтоох сорилоор нарийн мэдээрэй.']
  ];
  var SITE = 'zerototalk-art.github.io';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b lang="en">$1</b>'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function band(n) { for (var i = 0; i < RES.length; i++) if (n >= RES[i][0] && n <= RES[i][1]) return RES[i]; return RES[0]; }
  function friend() { var m = /[?&]s=([0-5])(?:&|$)/.exec(global.location.search); return m ? Number(m[1]) : null; }

  /* ---------- дуу: хөтчийн англи дуу (place.js makeSay-ийн хялбар хувилбар) ---------- */
  var S = global.speechSynthesis, voices = [];
  function lv() { try { voices = S.getVoices() || []; } catch (e) {} }
  if (S) { lv(); try { S.addEventListener('voiceschanged', lv); } catch (e) {} }
  var canSay = !!(S && global.SpeechSynthesisUtterance);
  function say(lines, cb) {
    if (!canSay) { if (cb) cb(false); return; }
    try {
      if (S.speaking || S.pending) S.cancel();
      var k = 0, heard = false;
      var next = function () {
        if (k >= lines.length) { if (cb) cb(heard); return; }
        var ln = lines[k++], u = new global.SpeechSynthesisUtterance(ln[1]), fired = false;
        var en = voices.filter(function (v) { return /^en[-_]GB/i.test(v.lang); }); if (!en.length) en = voices.filter(function (v) { return /^en/i.test(v.lang); });
        u.lang = 'en-GB'; if (en[0]) u.voice = en[0]; u.rate = 0.9;
        var go = function () { if (fired) return; fired = true; clearTimeout(wd); setTimeout(next, 300); };
        var wd = setTimeout(go, 2500 + ln[1].split(/\s+/).length * 650);
        u.onstart = function () { heard = true; }; u.onend = go; u.onerror = go;
        S.speak(u);
      };
      next();
    } catch (e) { canSay = false; if (cb) cb(false); }
  }

  var root, st;
  function begin() {
    st = { i: 0, ok: 0, ans: [], items: ITEMS.map(function (it) { return { it: it, opts: shuffle(it.opts) }; }), t0: Date.now(), heard: {} };
    q();
  }
  function head(h) { var e = root.querySelector('h1,h2'); if (e) { e.setAttribute('tabindex', '-1'); try { e.focus({ preventScroll: true }); } catch (x) {} } global.scrollTo(0, 0); return h; }
  function intro() {
    var f = friend(), h = '<div class="l2-card wp-qi"><h1>Тоглонгоо өөрийгөө сорьё</h1>' +
      '<p class="wp-val">5 асуулт · 1 минут орчим · дүнгээ найздаа илгээнэ</p>' +
      (f != null ? '<p class="wp-friend">Найз тань ' + f + ' / 5 оноо авсан. Та давж чадах уу?</p>' : '') +
      '<p>Англи хэлний энгийн 5 асуулт: 2 нь сонсох, 2 нь дүрэм, 1 нь өдөр тутмын хэллэг. Хариулах бүрт зөв хариулт, тайлбарыг нь шууд харна.</p>' +
      (canSay ? '<p class="l2-mute wp-small">Сонсох асуултад дуу гарна. Утасныхаа дууг асаагаарай.</p>' : '') +
      '<button type="button" class="l2-primary l2-wide" data-q="go">Эхлэх</button></div>';
    root.innerHTML = h; head();
  }
  function q() {
    var x = st.items[st.i], it = x.it, h = '<div class="l2-card wp-qq"><p class="wp-k">' + (st.i + 1) + ' / ' + ITEMS.length + ' · ' + esc(it.kind) + '</p>' +
      '<div class="wp-bar" aria-hidden="true"><i style="width:' + Math.round(st.i / ITEMS.length * 100) + '%"></i></div>' +
      '<h2 class="wp-qh">' + rich(it.q) + '</h2>';
    if (it.en) h += '<p class="wp-en wp-big" lang="en">' + esc(it.en) + '</p>';
    if (it.say) h += canSay ? '<p><button type="button" data-q="play">▶ Дахин сонсох</button></p>' : '<p class="l2-mute wp-small">Энэ хөтөч дээр дуу тоглуулах боломжгүй тул уншаад хариулаарай:</p><p class="wp-en" lang="en">' + esc(it.say.map(function (l) { return l[1]; }).join(' ')) + '</p>';
    h += '<div class="wp-opts" role="group" aria-label="Хариулт">' + x.opts.map(function (o, k) { return '<button type="button" class="wp-opt" data-q="a" data-k="' + k + '"' + (/[A-Za-z]/.test(o) ? ' lang="en"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<div class="wp-why" aria-live="polite"></div></div>';
    root.innerHTML = h; head();
    if (it.say && canSay && !st.heard[it.id]) { st.heard[it.id] = 1; setTimeout(function () { say(it.say); }, 350); }
  }
  function answer(k) {
    var x = st.items[st.i], it = x.it, pick = x.opts[k], ok = pick === it.a;
    if (st.ans.length > st.i) return;
    st.ans.push(ok); if (ok) st.ok++;
    var bs = root.querySelectorAll('.wp-opt');
    Array.prototype.forEach.call(bs, function (b, j) { b.disabled = true; if (x.opts[j] === it.a) b.classList.add('wp-right'); else if (j === Number(k)) b.classList.add('wp-wrong'); });
    var w = root.querySelector('.wp-why');
    w.innerHTML = '<p class="l2-fb ' + (ok ? 'l2-good' : 'l2-bad') + '">' + (ok ? 'Зөв!' : 'Зөв хариулт: <span lang="en">' + esc(it.a) + '</span>') + '</p><p>' + rich(it.why) + '</p>' +
      '<button type="button" class="l2-primary l2-wide" data-q="next">' + (st.i + 1 < ITEMS.length ? 'Дараагийн асуулт' : 'Дүнгээ харах') + '</button>';
    var nb = w.querySelector('button'); if (nb) try { nb.focus({ preventScroll: true }); } catch (e) {}
  }
  function finish() {
    var n = st.ok, b = band(n), secs = Math.round((Date.now() - st.t0) / 1000), f = friend();
    try { global.localStorage.setItem(KEY, JSON.stringify({ s: n, t: Date.now() })); } catch (e) {}
    var cv = card(n, b), url = cv ? cv.toDataURL('image/png') : '';
    var placeFirst = n === 5;
    var tryA = '<a class="l2-btna l2-wide' + (placeFirst ? '' : ' l2-primary') + '" href="lesson2.html?src=quick#u0_0">Үнэгүй туршилтын хичээл үзэх</a><p class="wp-val">Бүртгүүлэхгүй · дэлгүүрт англиар үнэ асууж сурна</p>';
    var plA = '<a class="l2-btna l2-wide' + (placeFirst ? ' l2-primary' : '') + '" href="place.html?src=quick">Түвшин тогтоох сорил өгөх</a><p class="wp-val">4–12 минут · аль шатнаас эхлэхээ мэднэ</p>';
    var h = '<div class="l2-card wp-qr"><h1>Зөв хариулт: ' + n + ' / 5</h1>' +
      (f != null ? '<p class="wp-friend">' + (n > f ? 'Та найзаасаа илүү оноо авлаа.' : n === f ? 'Та найзтайгаа тэнцлээ.' : 'Найз тань энэ удаад илүү оноо авсан.') + ' (Найз: ' + f + ' / 5)</p>' : '') +
      '<p class="wp-start">' + esc(b[2]) + '</p><p>' + esc(b[3]) + '</p>' +
      '<ol class="wp-sum">' + st.items.map(function (x, i) { return '<li class="' + (st.ans[i] ? 'wp-y' : 'wp-n') + '"><span aria-hidden="true">' + (st.ans[i] ? '✓' : '✗') + '</span> ' + esc(x.it.kind) + (st.ans[i] ? '' : ': <span lang="en">' + esc(x.it.a) + '</span>') + '</li>'; }).join('') + '</ol>' +
      '<p class="l2-mute wp-small">Хугацаа: ' + (secs < 60 ? secs + ' секунд' : Math.floor(secs / 60) + ' минут ' + (secs % 60) + ' секунд') + '</p></div>';
    h += '<div class="l2-card wp-next">' + (placeFirst ? plA + tryA : tryA + plA) + '</div>';
    h += '<div class="l2-card wp-share"><h2>Найзтайгаа хамт өөрийгөө сориорой</h2><p class="wp-val">Дүнгийн зургаа найздаа илгээгээд, давж чадах эсэхийг нь хараарай.</p>' +
      (url ? '<img class="wp-img" src="' + url + '" alt="Дүнгийн зураг: зөв хариулт ' + n + ' / 5. ' + esc(b[2]) + '." width="540" height="540">' : '') +
      '<div class="wp-row">' + (url ? '<button type="button" class="l2-primary" data-q="share">Хуваалцах</button><a class="l2-btna" data-q="save" download="zerototalk-dun.png" href="' + url + '">Зургийг хадгалах</a>' : '') +
      '<a class="l2-btna" data-q="fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link(n)) + '">Фэйсбүүк хуудсандаа хуваалцах</a>' +
      '<button type="button" data-q="copy">Урилгын холбоос хуулах</button></div><p class="wp-msg l2-mute" role="status" aria-live="polite"></p>' +
      '<p class="l2-mute wp-small">Зураг хадгалагдахгүй бол зураг дээр удаан дарж хадгалаарай.</p></div>' +
      '<p class="wp-center"><button type="button" data-q="again">Дахин оролдох</button></p>';
    root.innerHTML = h; head();
    st.blobUrl = url;
  }
  function link(n) { var l = global.location; return l.origin + l.pathname + '?s=' + n + '&src=quick_share'; }
  function shareText(n) { return 'Би англи хэлний 1 минутын сорилд ' + n + ' / 5 оноо авлаа. Та давж чадах уу?'; }

  /* ---------- дүнгийн зураг (1080×1080, гадны үсэг, зураггүй) ---------- */
  function card(n, b) {
    try {
      var c = doc.createElement('canvas'); c.width = 1080; c.height = 1080;
      var x = c.getContext('2d'); if (!x) return null;
      var F = 'Montserrat, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
      x.fillStyle = '#FAF6EF'; x.fillRect(0, 0, 1080, 1080);
      x.fillStyle = '#0E7A72'; rr(x, 60, 60, 960, 960, 56); x.fill();
      // лого: яриан бөмбөлөг + 0
      x.fillStyle = '#FFFFFF'; rr(x, 120, 120, 112, 84, 28); x.fill();
      x.beginPath(); x.moveTo(146, 200); x.lineTo(136, 228); x.lineTo(176, 200); x.closePath(); x.fill();
      x.fillStyle = '#0E7A72'; x.font = '800 60px ' + F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('0', 176, 166);
      x.fillStyle = '#FFFFFF'; x.textAlign = 'left'; x.font = '800 52px ' + F; x.fillText('Zero to Talk', 256, 164);
      x.textAlign = 'center';
      x.font = '700 46px ' + F; x.fillStyle = '#CFEAE5'; x.fillText('Англи хэлний 1 минутын сорил', 540, 330);
      x.font = '800 230px ' + F; x.fillStyle = '#FFFFFF'; x.fillText(n + ' / 5', 540, 520);
      x.font = '700 56px ' + F; x.fillStyle = '#F4B43C'; x.fillText('зөв хариулт', 540, 680);
      x.font = '700 44px ' + F; x.fillStyle = '#FFFFFF'; wrap(x, b[2], 540, 790, 860, 56);
      x.font = '600 36px ' + F; x.fillStyle = '#CFEAE5'; x.fillText('Та давж чадах уу? · ' + SITE, 540, 950);
      return c;
    } catch (e) { return null; }
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function wrap(x, t, cx, y, max, lh) {
    var w = String(t).split(' '), line = '', lines = [];
    w.forEach(function (s) { var tt = line ? line + ' ' + s : s; if (x.measureText(tt).width > max && line) { lines.push(line); line = s; } else line = tt; });
    if (line) lines.push(line);
    lines.slice(0, 2).forEach(function (l, i) { x.fillText(l, cx, y + i * lh); });
  }
  function toBlob(url) {
    try { var p = url.split(','), bin = global.atob(p[1]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new global.Blob([u], { type: 'image/png' }); } catch (e) { return null; }
  }
  function msg(t) { var m = root.querySelector('.wp-msg'); if (m) m.textContent = t; }
  function copy(t) {
    var done = function () { msg('Холбоос хуулагдлаа. Найздаа илгээгээрэй.'); }, fail = function () { msg('Хуулж чадсангүй. Энэ холбоосыг хуулаарай: ' + t); };
    try { if (global.navigator.clipboard && global.navigator.clipboard.writeText) return global.navigator.clipboard.writeText(t).then(done, fail); } catch (e) {}
    fail();
  }
  function share() {
    var n = st.ok, nav = global.navigator, t = shareText(n), u = link(n), bl = st.blobUrl && toBlob(st.blobUrl), file = null;
    try { if (bl && global.File) file = new global.File([bl], 'zerototalk-dun.png', { type: 'image/png' }); } catch (e) { file = null; }
    if (global.ZTTShare) { global.ZTTShare.open({ text: t, url: u, file: file, src: 'quick' }); return; }   // ux_1213
    if (nav.share) {
      var data = file && nav.canShare && nav.canShare({ files: [file] }) ? { files: [file], text: t + ' ' + u } : { text: t, url: u };
      try { nav.share(data).then(null, function () {}); return; } catch (e) {}
    }
    copy(t + ' ' + u);
  }

  function boot() {
    root = doc.getElementById('wp-quick'); if (!root) return;
    root.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-q]') : null; if (!b) return;
      var z = b.getAttribute('data-q');
      if (z === 'go' || z === 'again') begin();
      else if (z === 'play') say(st.items[st.i].it.say);
      else if (z === 'a') answer(b.getAttribute('data-k'));
      else if (z === 'next') { if (S && canSay) try { S.cancel(); } catch (x) {} st.i++; if (st.i < ITEMS.length) q(); else finish(); }
      else if (z === 'share') share();
      else if (z === 'copy') copy(shareText(st.ok) + ' ' + link(st.ok));
    });
    intro();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
  global.ZTTQuick = { _items: ITEMS, _band: band, version: '1' };
})(window);
