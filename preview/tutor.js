/* Zero to Talk — «Халаасны багш» (tutor.js v1, 2026-12-25; сервер tutor.gs, action 'tutor').
   Видео дуудлага шиг: багшийн хөдөлдөг нүүр, хадмал, багш ярьж дуусмагц микрофон өөрөө асна, «Хэлж үзээрэй» 2 жишээ, засвар монгол тайлбартай.
   Хоолой: хөтчийн англи хоолой (speechSynthesis), яриа таних: хөтчийн SpeechRecognition (en-US). ES5. Түлхүүр энд байхгүй. */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {}, root, me = null;
  var LV = [['A1', 'Анхан'], ['A2', 'Суурь'], ['B1', 'Дунд'], ['B2', 'Ахисан']];
  var TP = [['free', 'Багш сэдэв сонгоно'], ['me', 'Өөрийнхөө тухай'], ['work', 'Ажил'], ['day', 'Өдөр тутам, чөлөөт цаг'], ['food', 'Хоол'], ['travel', 'Аялал'],
    ['family', 'Гэр бүл, найз нөхөд'], ['shop', 'Дэлгүүр, мөнгө'], ['health', 'Эрүүл мэнд, спорт'], ['film', 'Кино, ном, хөгжим'], ['city', 'Миний хот'],
    ['plans', 'Төлөвлөгөө, мөрөөдөл'], ['news', 'Технологи'], ['study', 'Англи хэл сурах']];
  var st = { lv: null, tp: 'free', hist: [], busy: false, auto: true, rec: null, t0: 0, tick: null, over: false, last: '' };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function rich(v) { return esc(v).replace(/\*\*([^*]{1,80})\*\*/g, '<b lang="en">$1</b>').replace(/\*\*/g, ''); }
  function ls(k) { try { return JSON.parse(g.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lset(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function token() { var t = ls('ztt:token'); return typeof t === 'string' && t.length >= 30 ? t : null; }
  function $(id) { return doc.getElementById(id); }
  function api(op, data) {
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    var body = { action: 'tutor', op: op, token: token() }; Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      try { var j = JSON.parse(t); if (j && j.error === 'auth') { try { g.localStorage.removeItem('ztt:token'); } catch (e) {} } return j; } catch (e) { return { ok: false, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
    }, function () { return { ok: false, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  /* ---------- хоолой ---------- */
  var VOICE = null;
  function pickVoice() {
    try {
      var vs = g.speechSynthesis.getVoices().filter(function (v) { return /^en[-_](US|GB|AU|CA)/i.test(v.lang); }); if (!vs.length) return;
      var pref = [/samantha/i, /google us english/i, /aria|jenny|zira/i, /female|woman/i, /karen|moira|serena|kate|susan/i];
      for (var i = 0; i < pref.length; i++) { var f = vs.filter(function (v) { return pref[i].test(v.name); })[0]; if (f) { VOICE = f; return; } }
      VOICE = vs[0];
    } catch (e) {}
  }
  try { pickVoice(); g.speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
  var flap = null;
  function mouth(n) { var ms = root ? doc.querySelectorAll('.mia-m') : []; for (var i = 0; i < ms.length; i++) ms[i].setAttribute('class', 'mia-m' + (+ms[i].getAttribute('data-m') === n ? ' on' : '')); }
  function talking(on) {
    var c = $('tu-call'); if (c) c.className = 'tu-call' + (on ? ' talking' : '');
    if (flap) { g.clearInterval(flap); flap = null; }
    if (on) { var k = 0; flap = g.setInterval(function () { k++; mouth(k % 3 === 0 ? 0 : (k % 2 ? 2 : 1)); }, 130); } else mouth(0);
  }
  function say(text, then) {
    var done = false; function fin() { if (done) return; done = true; talking(false); if (then) then(); }
    try {
      g.speechSynthesis.cancel();
      var u = new g.SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = st.lv === 'A1' ? 0.82 : st.lv === 'A2' ? 0.88 : 0.95; if (VOICE) u.voice = VOICE;
      u.onstart = function () { talking(true); }; u.onend = fin; u.onerror = fin;
      talking(true); g.speechSynthesis.speak(u);
      g.setTimeout(fin, 1500 + text.split(/\s+/).length * 520);   // onend ирэхгүй хөтөчид
    } catch (e) { fin(); }
  }
  /* ---------- яриа таних ---------- */
  var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
  function srOk() { if (!SR) return false; var ua = navigator.userAgent || ''; return !(/iPhone|iPad|iPod/.test(ua) && navigator.standalone); }
  function status(t) { var s = $('tu-st'); if (s) s.textContent = t || ''; }
  function stopRec() { if (st.rec) { try { st.rec.onend = null; st.rec.abort(); } catch (e) {} st.rec = null; } var c = $('tu-call'); if (c) c.className = 'tu-call'; }
  function listen() {
    if (st.busy || st.over) return;
    if (!srOk()) { kb(true); status('Энэ хөтөч яриа танихгүй байна. Англиар бичээрэй.'); return; }
    stopRec(); try { g.speechSynthesis.cancel(); } catch (e) {} talking(false);
    var r; try { r = new SR(); } catch (e) { kb(true); status('Яриа таних боломжгүй байна. Англиар бичээрэй.'); return; }
    st.rec = r; r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1; var got = '', fin = '';
    $('tu-call').className = 'tu-call listening'; status('Таныг сонсож байна… Англиар хэлээрэй.');
    r.onresult = function (e) { got = ''; fin = ''; for (var i = 0; i < e.results.length; i++) { got += e.results[i][0].transcript; if (e.results[i].isFinal) fin += e.results[i][0].transcript; } status('«' + got + '»'); };
    r.onerror = function (e) { if (e && e.error === 'not-allowed') { st.auto = false; status('Микрофоны зөвшөөрөл өгөөгүй байна. Хөтчийн тохиргооноос зөвшөөрөөд микрофон дээр дарна уу, эсвэл бичээрэй.'); } else if (e && e.error === 'no-speech') status('Сонсогдсонгүй. Микрофон дээр дарж дахин хэлээрэй.'); };
    r.onend = function () { st.rec = null; var c = $('tu-call'); if (c) c.className = 'tu-call'; var t = (fin || got).trim(); if (t) send(t); else if (!/Микрофоны|Сонсогдсонгүй/.test(($('tu-st') || {}).textContent || '')) status('Микрофон дээр дарж хэлээрэй.'); };
    try { r.start(); } catch (e) { status('Микрофон дээр дарж дахин оролдоорой.'); }
  }
  function kb(on) { var k = $('tu-kb'); if (!k) return; k.className = 'tu-kb' + (on ? ' on' : ''); if (on) { try { $('tu-tx').focus(); } catch (e) {} } }
  /* ---------- багшийн нүүр (өөрийн зурсан дүр) ---------- */
  function face() {
    return '<svg viewBox="0 0 300 340" role="img" aria-label="Багш Миа"><defs><linearGradient id="miaBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE8FF"/><stop offset="1" stop-color="#B9CCF5"/></linearGradient></defs>' +
      '<rect width="300" height="340" fill="url(#miaBg)"/><rect x="0" y="250" width="300" height="90" fill="#8FB0EC" opacity=".35"/>' +
      '<path d="M58 340 C60 270 96 246 150 246 C204 246 240 270 242 340 Z" fill="#2F6FDB"/><path d="M122 246 L150 286 L178 246 Z" fill="#F7E2D2"/>' +
      '<rect x="130" y="206" width="40" height="46" rx="16" fill="#E9B998"/>' +
      '<path d="M70 150 C62 70 112 40 156 42 C206 44 242 82 232 160 C228 196 220 226 214 240 L86 240 C78 220 72 186 70 150 Z" fill="#5A3826"/>' +
      '<ellipse cx="150" cy="148" rx="68" ry="80" fill="#F2C9A8"/>' +
      '<ellipse cx="83" cy="152" rx="10" ry="16" fill="#E9B998"/><ellipse cx="217" cy="152" rx="10" ry="16" fill="#E9B998"/><circle cx="84" cy="172" r="4" fill="#F5C542"/><circle cx="216" cy="172" r="4" fill="#F5C542"/>' +
      '<path d="M84 128 C88 84 120 66 158 70 C190 74 212 96 216 126 C196 104 170 96 150 104 C128 112 104 116 84 128 Z" fill="#5A3826"/>' +
      '<path d="M104 128 Q122 118 138 126" stroke="#4A2C1C" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M162 126 Q178 118 196 128" stroke="#4A2C1C" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g><ellipse cx="121" cy="146" rx="12" ry="13" fill="#fff"/><circle cx="122" cy="147" r="7.5" fill="#3B2A20"/><circle cx="124.5" cy="144" r="2.4" fill="#fff"/><ellipse class="mia-lid" cx="121" cy="146" rx="13" ry="14" fill="#F2C9A8"/></g>' +
      '<g><ellipse cx="179" cy="146" rx="12" ry="13" fill="#fff"/><circle cx="180" cy="147" r="7.5" fill="#3B2A20"/><circle cx="182.5" cy="144" r="2.4" fill="#fff"/><ellipse class="mia-lid" cx="179" cy="146" rx="13" ry="14" fill="#F2C9A8"/></g>' +
      '<path d="M150 152 Q144 172 150 178 Q155 180 158 177" stroke="#D59C7C" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="104" cy="182" rx="13" ry="8" fill="#F29C9C" opacity=".45"/><ellipse cx="196" cy="182" rx="13" ry="8" fill="#F29C9C" opacity=".45"/>' +
      '<g class="mia-m on" data-m="0"><path d="M128 196 Q150 212 172 196" stroke="#B5484E" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
      '<g class="mia-m" data-m="1"><path d="M132 195 Q150 192 168 195 Q162 210 150 211 Q138 210 132 195 Z" fill="#8E2F3A"/><path d="M138 197 Q150 195 162 197 L160 201 Q150 199 140 201 Z" fill="#fff"/></g>' +
      '<g class="mia-m" data-m="2"><path d="M134 192 Q150 188 166 192 Q164 220 150 222 Q136 220 134 192 Z" fill="#8E2F3A"/><path d="M139 194 Q150 192 161 194 L159 199 Q150 197 141 199 Z" fill="#fff"/><ellipse cx="150" cy="214" rx="9" ry="5" fill="#E07A86"/></g>' +
      '</svg>';
  }
  /* ---------- эхлэх дэлгэц ---------- */
  function home(msg) {
    var lv = st.lv || ls('ztt:tutor:lv') || 'A2';
    st.lv = lv;
    var h = '<h1 class="tu-h">Халаасны багш</h1><p class="tu-p">Англи хэлний багш Миатай видео дуудлага шиг шууд ярилцана. Миа таны шатаар ярьж, алдааг тань тэр дор нь засаж, монголоор тайлбарлана. Өмнөх ярианд гаргасан алдааг тань санаж, дахин дадлагажуулна.</p>';
    if (msg) h += '<p class="tu-note" role="status">' + esc(msg) + '</p>';
    if (!token()) return put(h + '<div class="tu-card"><h2>Нэвтэрч эхлээрэй</h2><p class="tu-mute">Google бүртгэлээрээ нэвтэрнэ үү.</p><a class="tu-btn tu-pri" href="member.html#login">Google бүртгэлээр нэвтрэх</a></div>');
    if (me && !me.allowed) return put(h + '<p class="tu-note">' + esc(me.message || 'Одоогоор нээгдээгүй байна.') + '</p>');
    h += '<div class="tu-card"><h2>1. Ямар шатаар ярих вэ?</h2><div class="tu-lv">' + LV.map(function (x) { return '<button type="button" class="tu-chip" data-lv="' + x[0] + '" aria-pressed="' + (x[0] === lv) + '">' + esc(x[1]) + '<small>' + x[0] + '</small></button>'; }).join('') + '</div></div>';
    h += '<div class="tu-card"><h2>2. Юуны тухай ярих вэ?</h2><div class="tu-tp">' + TP.map(function (x) { return '<button type="button" class="tu-chip" data-tp="' + x[0] + '" aria-pressed="' + (x[0] === st.tp) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></div>';
    h += '<button type="button" class="tu-go" id="tu-go">📞 Миатай ярьж эхлэх</button>';
    h += '<p class="tu-mute" style="margin-top:10px">' + (srOk() ? 'Чихэвч зүүвэл илүү сайн сонсогдоно. Миа ярьж дуусмагц микрофон өөрөө асна, та шууд хариулна.' : 'Энэ хөтөч яриа танихгүй тул хариултаа бичнэ. Утсан дээр Chrome хөтчөөр нээвэл дуугаар ярина.') +
      (me && me.left != null ? ' Өнөөдөр ' + me.left + ' удаа ярих боломж үлдсэн.' : '') + '</p>';
    put(h);
    root.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-lv')) { st.lv = b.getAttribute('data-lv'); lset('ztt:tutor:lv', st.lv); sel('data-lv', st.lv); }
      else if (b.getAttribute('data-tp')) { st.tp = b.getAttribute('data-tp'); sel('data-tp', st.tp); }
      else if (b.id === 'tu-go') start();
    };
  }
  function sel(a, v) { var bs = root.querySelectorAll('[' + a + ']'); for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute(a) === v)); }
  function put(h) { root.innerHTML = h; }
  /* ---------- дуудлага ---------- */
  function clock() { var s = Math.floor((Date.now() - st.t0) / 1000), el = $('tu-time'); if (el) el.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function start() {
    try { var u0 = new g.SpeechSynthesisUtterance(''); g.speechSynthesis.speak(u0); } catch (e) {}   // iOS: дууг товшилтоор нээнэ
    st.hist = []; st.over = false; st.busy = true; st.auto = true;
    var lvName = LV.filter(function (x) { return x[0] === st.lv; })[0][1], tpName = TP.filter(function (x) { return x[0] === st.tp; })[0][1];
    var c = doc.createElement('div'); c.id = 'tu-call'; c.className = 'tu-call'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Миатай ярилцаж байна');
    c.innerHTML = '<div class="tu-top"><span><b>Миа</b> · англи хэлний багш</span><span>' + esc(lvName) + ' · ' + esc(tpName) + ' · <span id="tu-time">0:00</span></span></div>' +
      '<div class="tu-face">' + face() + '<div class="tu-me" aria-hidden="true">Та 🎙</div></div>' +
      '<div class="tu-cap"><p class="tu-en" id="tu-en" lang="en" aria-live="polite">…</p><p class="tu-mn" id="tu-mn" hidden></p><button type="button" class="tu-tr" id="tu-trb">Орчуулга харах</button></div>' +
      '<div class="tu-low" id="tu-low"></div><p class="tu-st" id="tu-st" role="status" aria-live="polite">Миа холбогдож байна…</p>' +
      '<div class="tu-kb" id="tu-kb"><input id="tu-tx" type="text" maxlength="300" autocomplete="off" lang="en" placeholder="Англиар бичээрэй"><button type="button" class="tu-btn tu-pri" id="tu-send">Илгээх</button></div>' +
      '<div class="tu-bar"><button type="button" class="tu-rb" id="tu-kbb" aria-label="Бичиж хариулах">⌨️</button><button type="button" class="tu-rb tu-mic" id="tu-mic" aria-label="Хэлэх">🎤</button><button type="button" class="tu-rb tu-hang" id="tu-hang" aria-label="Дуусгах">📞</button></div>';
    doc.body.appendChild(c); doc.body.style.overflow = 'hidden';
    st.t0 = Date.now(); st.tick = g.setInterval(clock, 1000);
    $('tu-mic').onclick = function () { if (st.rec) { try { st.rec.stop(); } catch (e) {} } else listen(); };
    $('tu-hang').onclick = hang;
    $('tu-kbb').onclick = function () { var k = $('tu-kb'); kb(!/on/.test(k.className)); };
    $('tu-send').onclick = function () { send($('tu-tx').value); };
    $('tu-tx').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); send(this.value); } };
    $('tu-trb').onclick = function () { var m = $('tu-mn'); m.hidden = !m.hidden; this.textContent = m.hidden ? 'Орчуулга харах' : 'Орчуулга нуух'; };
    $('tu-en').onclick = function () { if (st.last) say(st.last); };
    $('tu-low').onclick = function (e) { var b = e.target.closest && e.target.closest('.tu-idea'); if (b) { stopRec(); say(b.getAttribute('data-t'), function () { if (st.auto) listen(); }); } };
    api('start', { level: st.lv, topic: st.tp }).then(function (r) { st.busy = false; show(r); });
  }
  function show(r) {
    if (!$('tu-call')) return;
    if (!r || !r.ok) {
      status((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.');
      if (r && (r.error === 'day' || r.error === 'no')) { st.over = true; }
      if (r && r.error === 'end') hang();
      return;
    }
    st.hist.push({ r: 'ai', t: r.reply }); st.last = r.reply;
    $('tu-en').textContent = r.reply; var m = $('tu-mn'); m.textContent = r.mn || ''; if (!r.mn) m.hidden = true;
    var h = '';
    if (r.fix) h += '<div class="tu-fix">Зөв хэлбэр: <b lang="en">' + esc(r.fix) + '</b>' + (r.hint ? '<br>' + rich(r.hint) : '') + '</div>';
    else if (r.hint) h += '<div class="tu-good">' + rich(r.hint) + '</div>';
    if (r.ideas && r.ideas.length && !r.end) h += '<p class="tu-say">Хэлж үзээрэй:</p>' + r.ideas.map(function (t) { return '<button type="button" class="tu-idea" lang="en" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
    $('tu-low').innerHTML = h; $('tu-low').scrollTop = 0;
    status('Миа ярьж байна…');
    say(r.reply, function () {
      if (r.end) { status('Ярилцлага дууслаа.'); g.setTimeout(hang, 900); return; }
      status(srOk() ? '' : 'Хариултаа бичээрэй.');
      if (st.auto && srOk()) listen(); else if (!srOk()) kb(true);
    });
  }
  function send(text) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (st.busy || st.over || !text) return;
    var i = $('tu-tx'); if (i) i.value = '';
    st.busy = true; stopRec();
    $('tu-low').innerHTML = '<div class="tu-good" style="background:#1B2750;border-color:#60A5FA">Та: <span lang="en">' + esc(text) + '</span></div>';
    status('Миа бодож байна…');
    var h = st.hist.slice();
    api('turn', { level: st.lv, topic: st.tp, hist: h, text: text }).then(function (r) {
      st.busy = false;
      if (r && r.ok) st.hist.push({ r: 'me', t: text });
      show(r);
    });
  }
  function close() { stopRec(); try { g.speechSynthesis.cancel(); } catch (e) {} talking(false); if (st.tick) g.clearInterval(st.tick); var c = $('tu-call'); if (c) c.parentNode.removeChild(c); doc.body.style.overflow = ''; }
  function hang() {
    st.over = true; var said = st.hist.some(function (x) { return x.r === 'me'; }); var h = st.hist.slice(1);
    close();
    if (!said) return home();
    var s = doc.createElement('div'); s.className = 'tu-sum'; s.id = 'tu-sum';
    s.innerHTML = '<div class="tu-in"><h1 class="tu-h">Ярилцлагын дүгнэлт</h1><p class="tu-p" id="tu-sl">Миа дүгнэлт бичиж байна…</p></div>';
    doc.body.appendChild(s);
    api('end', { level: st.lv, topic: st.tp, hist: st.hist }).then(function (r) {
      var b = s.querySelector('.tu-in'), n = h.filter(function (x) { return x.r === 'me'; }).length;
      var x = '<h1 class="tu-h">Ярилцлагын дүгнэлт</h1><p class="tu-p">Та ' + n + ' удаа хариулж, ' + $tm() + ' ярилцлаа.</p>';
      if (!r || !r.ok) x += '<p class="tu-note">' + esc((r && r.message) || 'Дүгнэлт гаргаж чадсангүй.') + '</p>';
      else {
        if (r.good) x += '<div class="tu-card"><h2>Сайн болсон</h2><p class="tu-p" style="margin:0">' + rich(r.good) + '</p></div>';
        if (r.fixes && r.fixes.length) x += '<div class="tu-card"><h2>Засвар</h2>' + r.fixes.map(function (f) { return '<div class="tu-fx">' + (f.wrong ? '<s lang="en">' + esc(f.wrong) + '</s><br>' : '') + '<b lang="en">' + esc(f.right) + '</b><br>' + rich(f.why) + '</div>'; }).join('') + '</div>';
        if (r.next) x += '<div class="tu-card"><h2>Дараагийн удаа</h2><p class="tu-p" style="margin:0">' + rich(r.next) + '</p></div>';
      }
      x += '<button type="button" class="tu-go" id="tu-again">📞 Дахин ярилцах</button>';
      b.innerHTML = x; $('tu-again').onclick = function () { s.parentNode.removeChild(s); home(); g.scrollTo(0, 0); };
    });
  }
  function $tm() { var s = Math.max(1, Math.round((Date.now() - st.t0) / 60000)); return s + ' минут'; }
  function init() {
    root = $('tu'); if (!root) return;
    if (!token()) return home();
    put('<p class="tu-mute">Ачаалж байна…</p>');
    api('me').then(function (r) { me = r && r.ok ? r : { allowed: true }; home(r && !r.ok ? r.message : ''); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
