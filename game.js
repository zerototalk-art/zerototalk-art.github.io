/* game_b2 v1 (2026-12-20): Ахисан шат — games_b2.json, «Анхан | Суурь | Дунд | Ахисан шат» (review/game_b2_patch.py). */
/* game_b1 v1 (2026-12-14): Дунд шат — games_b1.json, «Анхан | Суурь | Дунд шат» (review/game_b1_patch.py). */
/* core4 (2026-12-06): суралцагчид «Хичээл N», «N-р шалгалт», «Бүлэг N: нэр» (A/Б/В/Г/Д код дотооддоо). */
function ztC4Lab(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р шалгалт'; if (m.kind === 'try' || m.code === '\u2605') return 'Туршилтын хичээл'; return m.no ? 'Хичээл ' + m.no : String(m.code || ''); }
function ztC4Ref(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р'; if (m.kind === 'try' || m.code === '\u2605') return 'туршилтын'; return m.no ? m.no + '-р' : String(m.code || ''); }
function ztC4Short(m) { return m && m.no && m.kind !== 'exam' ? String(m.no) : ztC4Lab(m); }
function ztC4Unit(m) { return m && m.unit != null ? 'Бүлэг ' + m.unit + (m.unitName ? ': ' + m.unitName : '') : ''; }
function ztC4Tag(m) { return m && m.kind === 'review' ? 'Давтлага' : ''; }
/* game_a2 v1 (2026-12-13): Суурь шат — games_a2.json, «Анхан шат | Суурь шат» (review/game_a2_patch.py). */
/* Zero to Talk — Тоглоомын төв v2 (game.html). Гадны сан, CDN ашиглахгүй.
   Цэвэр логик: game-core.js (GMCore). Энд: DOM, дуу, хадгалалт, урсгал.
   v1-ээс хадгалсан: дууг нээх (iOS unlock), дуугүй/дотоод хөтөч илрүүлэх, хуваалцах урсгал, цагийн хамгаалалт (G === g && !g.over),
   ижил утгын бүлэг (distract), aria-live нэг бүс, ✓/✗ тэмдэг, lang="en".
   v2.1 (review/game2_fixes_log.md): анхны зочинд «▶ Тоглох», туршлагын оноо, «Шат», ярих 3 түвшин (A/B/C), урилга.
   game_cta v1 (review/game_cta_patch.py, 2026-12-05): тоглоом бүрийн уриа, «юу хийж, юу авах» мөр, дүнгийн дараах алхам. */
(function () {
  'use strict';
  var C = window.GMCore;
  try { if (C && C.MODE_NAME && C.MODE_NAME.quiz === 'Сорил') C.MODE_NAME.quiz = 'Асуулт хариулт'; } catch (e) {}   // site6b «Дасгал»-тай андуурахгүй
  var app = document.getElementById('app'), live = document.getElementById('gm-live');
  var DATA = null, AUD = {}, timer = null, homeTimer = null, G = null;
  /* game_a2 v1: Суурь шат — D1 = games.json (Анхан шат), D2 = games_a2.json (зөвхөн A2 харагдах үед), LVG = сонгосон шат. */
  var D1 = null, D2 = null, A2IX = null, LVG = 'a1', CH_LV = (/[?&]lv=(a2|b1|b2)(?:&|#|$)/.exec(location.search) || [0, 'a1'])[1];
  var D4 = null, B2IX = null;   /* game_b2 v1: Ахисан шат — games_b2.json (зөвхөн B2 харагдах үед) */
  var D3 = null, B1IX = null;   /* game_b1 v1: Дунд шат — games_b1.json (зөвхөн B1 харагдах үед) */
  var SITE = 'https://zerototalk.mn/', GAME_URL = SITE + 'game.html';
  var UA = navigator.userAgent || '', AND = /Android/i.test(UA), INAPP = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(UA);
  var TTS = !!(window.speechSynthesis && window.SpeechSynthesisUtterance), SOUND = TTS, NO_EN_VOICE = false;
  var PREVIEW = /[?&]preview=1/.test(location.search);
  var CH = C.parseCh(location.search);
  var DQ = (function () { var m = /[?&]d=(\d{1,4})(?:&|$)/.exec(location.search); return m ? Number(m[1]) : null; })();
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var GUM = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), MR = !!window.MediaRecorder;
  var MIC = false;                                     // detectMic() тодорхойлно
  var RM = false; try { RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ---------- Туслах ---------- */
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, txt, fn) { var b = h('button', cls, txt); b.type = 'button'; if (fn) b.onclick = fn; return b; }
  function isEn(s) { return /[a-z]/i.test(s) && !/[а-яөүё]/i.test(s); }
  function en(e) { e.lang = 'en'; return e; }
  /* design2 (GMFX): дуу, хөдөлгөөн, үгийн дүрс (game-fx.js). Байхгүй бол хуучин дуу, дүрсгүй. */
  var FXL = window.GMFX || null, MN2EN = null;
  function picEn(t) { try { return FXL && FXL.pic ? FXL.pic(t) : null; } catch (e) { return null; } }
  function picMn(t) {                                  // монгол утга → тухайн англи үгийн дүрс (утга аль хэдийн харагдаж байгаа үед л)
    if (!FXL || !DATA) return null;
    if (!MN2EN) { MN2EN = {}; DATA.words.forEach(function (w) { if (!Object.prototype.hasOwnProperty.call(MN2EN, w.mn)) MN2EN[w.mn] = w.en; }); }
    return Object.prototype.hasOwnProperty.call(MN2EN, t) ? picEn(MN2EN[t]) : null;
  }
  function bigPic(q, w) { var p = w && picEn(w.en); if (p && q && q.parentNode) { p.className += ' big'; q.parentNode.insertBefore(p, q); } }
  function burst(host, txt, hot) { try { if (FXL && FXL.burst) FXL.burst(host, txt, hot); } catch (e) {} }
  function md(tag, cls, s) {                           // «**тод**» → <b>; innerHTML ашиглахгүй
    var e = h(tag, cls), parts = String(s || '').split(/\*\*(.+?)\*\*/);
    parts.forEach(function (p, i) {
      if (!p) return;
      if (i % 2) { var b = h('b', '', p); if (isEn(p)) b.lang = 'en'; e.appendChild(b); }
      else e.appendChild(document.createTextNode(p));
    });
    if (isEn(String(s || '').replace(/\*\*/g, ''))) e.lang = 'en';
    return e;
  }
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }
  function fresh() {
    clearInterval(homeTimer); homeTimer = null; app.innerHTML = ''; window.scrollTo(0, 0);
    app.classList.remove('gm-hub');
    try { if (G) document.body.classList.add('gm-on'); else document.body.classList.remove('gm-on'); } catch (e) {}
    app.classList.remove('gm-enter');
    if (G && !RM) { void app.offsetWidth; app.classList.add('gm-enter'); }      // дэлгэц бүр зөөлөн гулсаж орж ирнэ
  }
  function focusEl(e) { if (!e) return; e.setAttribute('tabindex', '-1'); try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } }
  function nowMs() { return Date.now(); }
  function today() { return C.ubDay(nowMs()); }
  function pre() { return C.preLaunch(today()); }     // нээхээс өмнө: «Өдрийн 5» №1, хуваалцахгүй (game2_fe M1)

  /* ---------- Хадгалалт: localStorage бүгд try/catch дотор ---------- */
  var P = 'ztt:game:';
  function sget(k, def) { try { var r = localStorage.getItem(P + k); if (r == null) return def; var v = JSON.parse(r); return v == null ? def : v; } catch (e) { return def; } }
  function sset(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} }
  function num(v) { v = Number(v); return isFinite(v) ? v : 0; }

  /* ---------- Статистик (engine_hooks §18-ийн нэрс) ---------- */
  function stat(ev, extra) {
    var api = window.ZTT_CONFIG && window.ZTT_CONFIG.API_URL, b = { action: 'placeStat', ev: ev };
    if (extra) for (var k in extra) b[k] = extra[k];
    if (PREVIEW) { if (window.console) console.log('[game] ' + JSON.stringify(b)); return; }
    if (!api || !window.fetch) return;
    try { fetch(api, { method: 'POST', body: JSON.stringify(b), keepalive: true }).catch(function () {}); } catch (e) {}
  }

  /* ---------- Үгийн дуу (v1): нэг <audio>, mp3 байхгүй бол хөтчийн англи хоолой ---------- */
  var A = null, tok = 0, voice = null;
  function voices() { try { return speechSynthesis.getVoices() || []; } catch (e) { return []; } }
  function pickVoice() {
    if (!TTS) return;
    var vs = voices(), L = function (v) { return String(v.lang || '').replace('_', '-'); };
    voice = vs.filter(function (v) { return /^en-GB/i.test(L(v)); })[0] || vs.filter(function (v) { return /^en/i.test(L(v)); })[0] || null;
    NO_EN_VOICE = vs.length > 0 && !voice;
  }
  // Хоолой хожуу ачаалагдвал нүүрийг дахин зурна (эхлэхэд 1 секунд хүлээхгүй, game2_fe N6)
  function onVoices() { var was = SOUND; pickVoice(); if (!DATA) return; evalSound(); if (SOUND !== was && !G) home(); }
  if (TTS) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', onVoices); } catch (e) { speechSynthesis.onvoiceschanged = onVoices; } }
  function hasMp3() { for (var k in AUD) return true; return false; }
  function evalSound() {
    pickVoice();
    var empty = TTS && !voices().length;
    SOUND = hasMp3() || (TTS && !NO_EN_VOICE && !(empty && AND && INAPP));
  }
  function audioEl() { if (!A) { A = new Audio(); A.setAttribute('playsinline', ''); A.preload = 'auto'; } return A; }
  function unlock() {                                  // «Эхлэх» дарсан үйлдэл дотор (iOS)
    try { var a = audioEl(); if (!a.src && hasMp3()) { a.muted = true; var p = a.play(); if (p && p.catch) p.catch(function () {}); a.pause(); a.muted = false; } } catch (e) {}
    try { if (TTS) { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
    fxCtx();
  }
  var LASTSND = 0;   // 2027-01-02 эзэн: загварын дуу чанга яригчаас микрофонд орж «зөв» гэж танигдахаас сэргийлнэ
  function sndBusy() { try { return (A && !A.paused && !A.ended) || (TTS && speechSynthesis.speaking); } catch (e) { return false; } }
  function stop() {
    if (sndBusy()) LASTSND = Date.now();
    tok++;
    if (A) { A.onerror = null; A.onended = null; try { A.pause(); } catch (e) {} }
    try { if (TTS && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) {}
  }
  function speak(text, my, slow, onend) {
    if (!TTS || !text || my !== tok) return;
    try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) {}
    var list = [].concat(text);
    list.forEach(function (t, i) {
      try {
        var u = new SpeechSynthesisUtterance(String(t)); u.lang = 'en-GB'; if (voice) u.voice = voice; u.rate = slow ? 0.6 : 0.9;
        if (onend && i === list.length - 1) u.onend = function () { if (my === tok) onend(); };
        speechSynthesis.speak(u);
      } catch (e) {}
    });
  }
  function play(aid, sayTxt, slow, onend) {
    if (!SOUND) return;
    stop(); var my = tok, done = false;
    var fb = function () { if (done || my !== tok) return; done = true; speak(sayTxt, my, slow, onend); };
    if (aid && AUD[aid]) {
      var a = audioEl(); a.onerror = fb; a.onended = function () { if (my === tok && onend) onend(); };
      a.src = (/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/' + aid + '.mp3';
      try { a.playbackRate = slow ? 0.75 : 1; } catch (e) {}
      try { var p = a.play(); if (p && p.catch) p.catch(function (e) { if (!e || e.name !== 'AbortError') fb(); }); } catch (e) { fb(); }
    } else speak(sayTxt, my, slow, onend);
  }
  function preload(w) { if (w && w.aid && AUD[w.aid] && window.fetch) { try { fetch((/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/' + w.aid + '.mp3').catch(function () {}); } catch (e) {} } }
  // 🔊 ба 🐢 товч
  function plays(item, withSlow) {
    var box = h('div', 'gm-plays');
    if (!SOUND) return box;
    var p = btn('gm-play', '', function () { try { if (rec && rec.sr) { rec.sr.abort(); rec = null; } } catch (e) {} play(item.aid, item.say || item.en); }); p.innerHTML = SVG.spk; p.setAttribute('aria-label', 'Сонсох');
    box.appendChild(p);
    if (withSlow) { var s = btn('gm-play slow', '🐢', function () { try { if (rec && rec.sr) { rec.sr.abort(); rec = null; } } catch (e) {} play(item.aid, item.say || item.en, true); }); s.setAttribute('aria-label', 'Удаан сонсох'); box.appendChild(s); }
    return box;
  }

  /* ---------- Тоглоомын дуу: WebAudio-гаар нийлэгжүүлнэ (файлгүй), унтрааж болно ---------- */
  var FX = { on: sget('fx', 1) !== 0, ctx: null };
  function fxCtx() {
    if (!FX.on) return null;
    try {
      if (!FX.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; FX.ctx = new AC(); }
      if (FX.ctx.state === 'suspended' && FX.ctx.resume) FX.ctx.resume();
    } catch (e) { return null; }
    return FX.ctx;
  }
  function tone(c, f, t0, dur, type, vol) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function fx(kind, n) {
    if (!FX.on) return;
    try { if (navigator.vibrate && AND && (kind === 'bad' || kind === 'ok')) navigator.vibrate(kind === 'bad' ? 30 : 12); } catch (e) {}
    var c = fxCtx(); if (!c) return;
    if (FXL && FXL.play) { try { FXL.play(c, kind, n); } catch (e) {} return; }
    try {
      var t = c.currentTime + 0.01;
      if (kind === 'ok') { tone(c, 660, t, 0.12); tone(c, 990, t + 0.09, 0.18); }
      else if (kind === 'bad') tone(c, 196, t, 0.22, 'triangle', 0.09);
      else if (kind === 'tap') tone(c, 1200, t, 0.04, 'sine', 0.04);
      else if (kind === 'combo') { var b = 520 * Math.pow(1.12, Math.min(8, n || 1)); tone(c, b, t, 0.1); tone(c, b * 1.5, t + 0.08, 0.16); }
      else if (kind === 'win' || kind === 'level') [523, 659, 784, 1047].forEach(function (f, i) { tone(c, f, t + i * 0.11, kind === 'win' ? 0.22 : 0.3, 'triangle', 0.1); });
    } catch (e) {}
  }
  function shake(el) { if (RM || !el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function floatUp(host, txt) {
    if (RM || !host) return;
    var f = h('span', 'gm-float', txt); f.setAttribute('aria-hidden', 'true'); host.appendChild(f);
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 950);
  }
  function confetti() {                                // зөвхөн хувийн дээд амжилтад
    if (RM) return;
    try {
      var cv = h('canvas', 'gm-confetti'); cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
      var W = window.innerWidth || 360, H = window.innerHeight || 640, dpr = Math.min(3, window.devicePixelRatio || 1), t0 = nowMs();
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); var x = cv.getContext('2d'); if (x.setTransform) x.setTransform(dpr, 0, 0, dpr, 0, 0);   // DPR 2–3 дээр бүдэг биш (game2_fe N7)
      var cols = ['#2563EB', '#FF5A36', '#2E7D32', '#F59E0B', '#9DBBFF'], ps = [];
      for (var i = 0; i < 90; i++) ps.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.4, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 6, c: cols[i % cols.length], r: Math.random() * 6 });
      var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
      (function step() {
        var el = nowMs() - t0; x.clearRect(0, 0, W, H);
        ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.r += 0.1; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
        if (el < 1200) raf(step); else if (cv.parentNode) cv.parentNode.removeChild(cv);
      })();
    } catch (e) {}
  }

  /* ---------- Микрофон илрүүлэх (зөвшөөрөл асуухгүй) ---------- */
  function detectMic() {
    return new Promise(function (res) {
      if (!GUM && !SR) return res(false);
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
          navigator.mediaDevices.enumerateDevices().then(function (ds) {
            ds = ds || []; res(ds.length === 0 ? GUM : ds.some(function (d) { return d.kind === 'audioinput'; }));
          }, function () { res(GUM); });
        } else res(GUM);
      } catch (e) { res(false); }
    });
  }
  // A: SpeechRecognition, B: бичлэг + өөрөө харьцуулах, C: загварыг сонсоод чангаар хэлээд «✓ Хэллээ» (Facebook дотор ч ажиллана, design S1)
  function speakTier() { if (!MIC || INAPP) return 'C'; return SR ? 'A' : (GUM && MR) ? 'B' : 'C'; }

  /* ---------- Явц: оноо, түвшин, тасралтгүй өдөр, давтлага ---------- */
  function lvData() { return LVG === 'b2' && D4 ? D4 : LVG === 'b1' && D3 ? D3 : LVG === 'a2' && D2 ? D2 : D1 || DATA; }   // game_a2 v1, game_b1 v1, game_b2 v1
  function b2Owner() {                                // эзэмшигч (lesson2.js b2Owner-тэй ижил: a2Owner + серверийн b2_u20_9 тэмдэг)
    try { if (localStorage.getItem('ztt_edit')) return true; var me = JSON.parse(localStorage.getItem('ztt:me') || 'null'); if (me && String(me.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {}
    var P = l2prog(), u = (P && P.srv && Array.isArray(P.srv.unlocked)) ? P.srv.unlocked : []; return u.indexOf('a2_u20_9') >= 0 || u.indexOf('b2_u20_9') >= 0;
  }
  function b2Fetch() {
    var j = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }); };
    return j('lessons2/b2_index.json').then(function (ix) {
      if (!ix || !(b2Owner() || ix.open === true)) return null;
      return j('games_b2.json').then(function (d) { return d ? { ix: ix, data: d } : null; });
    }).catch(function () { return null; });
  }
  function b2Ready(x) {
    var d = x && x.data;
    if (d && d.words && d.words.length >= 8 && d.quiz) {
      if (!Array.isArray(d.sentences) || d.sentences.length < 3) d.sentences = [];
      D4 = d; B2IX = x.ix;
      var M = {}; (B2IX.lessons || []).forEach(function (m) { M[m.id] = m; });
      Object.keys(D4.units || {}).forEach(function (u) { (D4.units[u] || []).forEach(function (l) { var m = M[l.id]; if (m) { l.no = m.no; l.unit = m.unit; l.unitName = m.unitName; } }); });
    }
    if (CH && CH_LV === 'b2' && !D4) CH = null;
    if (D4 && (CH ? CH_LV === 'b2' : sget('lv', 'a1') === 'b2')) LVG = 'b2';
    DATA = lvData();
  }
  function b1Owner() {                                // эзэмшигч (Суурь шатны learner-ийн a2_ нээлтээр биш)
    try { if (localStorage.getItem('ztt_edit')) return true; var me = JSON.parse(localStorage.getItem('ztt:me') || 'null'); if (me && String(me.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {}
    var P = l2prog(), u = (P && P.srv && Array.isArray(P.srv.unlocked)) ? P.srv.unlocked : []; return u.indexOf('a2_u20_9') >= 0 || u.indexOf('b1_u20_9') >= 0;
  }
  function b1Fetch() {
    var j = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }); };
    return j('lessons2/b1_index.json').then(function (ix) {
      if (!ix || !(b1Owner() || ix.open === true)) return null;
      return j('games_b1.json').then(function (d) { return d ? { ix: ix, data: d } : null; });
    }).catch(function () { return null; });
  }
  function b1Ready(x) {
    var d = x && x.data;
    if (d && d.words && d.words.length >= 8 && d.quiz) {
      if (!Array.isArray(d.sentences) || d.sentences.length < 3) d.sentences = [];
      D3 = d; B1IX = x.ix;
      var M = {}; (B1IX.lessons || []).forEach(function (m) { M[m.id] = m; });
      Object.keys(D3.units || {}).forEach(function (u) { (D3.units[u] || []).forEach(function (l) { var m = M[l.id]; if (m) { l.no = m.no; l.unit = m.unit; l.unitName = m.unitName; } }); });
    }
    if (CH && CH_LV === 'b1' && !D3) CH = null;
    if (D3 && (CH ? CH_LV === 'b1' : sget('lv', 'a1') === 'b1')) LVG = 'b1';
    DATA = lvData();
  }
  function a2Owner() {                                // lesson2.js a2Owner()-той ижил
    try { if (localStorage.getItem('ztt_edit')) return true; var me = JSON.parse(localStorage.getItem('ztt:me') || 'null'); if (me && String(me.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {}
    var P = l2prog(); return !!(P && P.srv && Array.isArray(P.srv.unlocked) && P.srv.unlocked.indexOf('a2_u20_9') >= 0);   // lv_server v1: эзэмшигчийн жагсаалт
  }
  function a2Fetch() {                                // a2_index.json → (эзэмшигч эсвэл open) → games_a2.json; алдаа бүр → null
    var j = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }); };
    return j('lessons2/a2_index.json').then(function (ix) {
      if (!ix || !(a2Owner() || ix.open === true)) return null;
      return j('games_a2.json').then(function (d) { return d ? { ix: ix, data: d } : null; });
    }).catch(function () { return null; });
  }
  function a2Ready(x) {
    var d = x && x.data;
    if (d && d.words && d.words.length >= 8 && d.quiz) {
      if (!Array.isArray(d.sentences) || d.sentences.length < 3) d.sentences = [];
      D2 = d; A2IX = x.ix;
      var M = {}; (A2IX.lessons || []).forEach(function (m) { M[m.id] = m; });
      Object.keys(D2.units || {}).forEach(function (u) { (D2.units[u] || []).forEach(function (l) { var m = M[l.id]; if (m) { l.no = m.no; l.unit = m.unit; l.unitName = m.unitName; } }); });
    }
    if (CH && CH_LV === 'a2' && !D2) CH = null;        // Суурь шатны урилга, гэхдээ энд A2 нээлттэй биш
    LVG = D2 && (CH ? CH_LV === 'a2' : sget('lv', 'a1') === 'a2') ? 'a2' : 'a1';
    DATA = lvData();
  }
  function lvSwitch() {                               // «Анхан шат | Суурь шат» (lesson2 «Хичээлүүд»-ийн шат сонгохтой ижил)
    if (!D2 && !D3 && !D4) return null;
    var box = h('div', 'gm-lv'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Шат сонгох');
    [['a1', 'Анхан шат'], ['a2', 'Суурь шат'], ['b1', 'Дунд шат'], ['b2', 'Ахисан шат']].filter(function (x) { return x[0] === 'a1' || (x[0] === 'a2' ? D2 : x[0] === 'b1' ? D3 : D4); }).forEach(function (x) {   // game_b1 v1, game_b2 v1
      var b = btn('', x[1] + ' (' + x[0].toUpperCase() + ')', function () {   /* site6b */ if (LVG === x[0]) return; LVG = x[0]; sset('lv', LVG); home(); say(x[1] + ' сонгогдлоо.'); });
      b.setAttribute('aria-pressed', LVG === x[0] ? 'true' : 'false'); box.appendChild(b);
    });
    return box;
  }
  function bestKey(k) { return (LVG === 'b2' ? 'best:b2:' : LVG === 'b1' ? 'best:b1:' : LVG === 'a2' ? 'best:a2:' : 'best:') + k; }
  function ltMap() { var m = sget('lt', {}); return m && typeof m === 'object' ? m : {}; }
  function wKey(w) { return 'w:' + w.en; }
  function sKey(s) { return 's:' + s.id; }
  function ltSave(map) { sset('lt', map); }
  // owner_layout v1: нэг алдааны жагсаалтаас тоглоомын үг, өгүүлбэр (хамгийн их алдсан нь эхэнд, ихдээ 5)
  function mkPick() {
    var M = window.ZTTMistakes, out = [], m = ltMap(); if (!M || !DATA) return out;
    var W = DATA.words, S = DATA.sentences || [];
    M.list().forEach(function (it) {
      if (out.length >= 5 || /^s:/.test(it.id)) return; var en = String(it.en || '').toLowerCase(), i;
      for (i = 0; i < W.length; i++) if (String(W[i].en).toLowerCase() === en) { out.push({ k: wKey(W[i]), w: W[i], e: m[wKey(W[i])] || { b: 1, d: 0 }, mk: 1 }); return; }
      for (i = 0; i < S.length; i++) if (String(S[i].en).toLowerCase() === en) { out.push({ k: sKey(S[i]), s: S[i], e: m[sKey(S[i])] || { b: 1, d: 0 }, mk: 1 }); return; }
    });
    return out;
  }
  function dueCount() {
    var m = ltMap(), d = today(), keys = DATA.words.map(wKey).concat((DATA.sentences || []).map(sKey));
    return C.ltDue(m, keys, d).length;
  }
  function xpToday() { var x = sget('xpd', null); return x && x.d === today() ? num(x.x) : 0; }
  // Тоглоом дуусахад нэг удаа: оноо, өдрийн зорилт, тасралтгүй өдөр, тоглосон өдрийн тоо
  function strength() { var m = ltMap(), n = 0; DATA.words.forEach(function (w) { var e = m[wKey(w)]; if (e && e.b >= 3) n++; }); return n; }
  function played() { return num(sget('games', 0)) > 0 || num(sget('xp', 0)) > 0; }
  function award(g, xp) {
    if (g.aw) return g.aw;                             // «Өдрийн 5»: 5 дахь хариултын дараа шууд бичсэн (game2_fe M4)
    var d = today(), before = num(sget('xp', 0)), lv0 = C.level(before).lv;
    sset('games', num(sget('games', 0)) + 1);
    xp = Math.max(0, Math.round(xp));
    sset('xp', before + xp);
    var xd0 = xpToday(); sset('xpd', { d: d, x: xd0 + xp });
    var sp = C.streakPlay(sget('streak', null), d); sset('streak', sp.st);
    var pd = sget('days', { l: -1, n: 0 }); if (pd.l !== d) { pd = { l: d, n: num(pd.n) + 1 }; sset('days', pd); g.newDay = pd.n; }
    var lv1 = C.level(before + xp).lv;
    g.aw = { xp: xp, lvUp: lv1 > lv0 ? lv1 : 0, streak: sp, goal: xd0 < C.DAILY_GOAL && xd0 + xp >= C.DAILY_GOAL, days: pd.n };
    return g.aw;
  }
  function lt(key, grade) { if (!key || (G && G.noLt)) return; var m = ltMap(); C.ltUpdate(m, key, grade, today()); ltSave(m); }

  /* ---------- Тоглолтын төлөв, навигаци (v1) ---------- */
  var rec = null;                                      // идэвхтэй SpeechRecognition / MediaRecorder
  function stopRec() {
    if (!rec) return; var r = rec; rec = null;
    try { if (r.sr) r.sr.abort(); } catch (e) {}
    try { if (r.mr && r.mr.state !== 'inactive') r.mr.stop(); } catch (e) {}
    try { if (r.stream) r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    clearTimeout(r.to);
  }
  function quit() { if (G) G.over = true; clearInterval(timer); timer = null; stop(); stopRec(); }
  function inGame() { return !!(history.state && history.state.gm); }
  function leave() { if (inGame()) { try { history.back(); return; } catch (e) {} } home(); }
  window.addEventListener('popstate', function () { if (DATA) home(); });
  document.addEventListener('visibilitychange', function () {
    var now = nowMs();
    if (document.hidden) { stop(); stopRec(); if (G && !G.over) { if (G.clock) G.clock.pause(now); if (G.watch) G.watch.pause(now); if (G.rclock) G.rclock.pause(now); } }
    else if (G && !G.over) { if (G.clock) G.clock.resume(now); if (G.watch) G.watch.resume(now); if (G.rclock) G.rclock.resume(now); if (G.tick) G.tick(); }
  });
  window.addEventListener('pagehide', function () { stop(); stopRec(); });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA') return;
    if (G && !G.over && G.onKey && G.onKey(e)) { e.preventDefault(); return; }
    if (!/^[1-4]$/.test(e.key)) return;                // 1–4: сонголт
    var bs = app.querySelectorAll('.gm-opt:not([aria-disabled])'), b = bs[Number(e.key) - 1];
    if (b) { e.preventDefault(); b.click(); }
  });
  (function () {                                       // анхны хүрэлтээр WebAudio-г нээнэ
    var EV = ['pointerdown', 'keydown', 'touchend', 'click'];
    var once = function () {
      var c = fxCtx();
      if (!FX.on || (c && c.state === 'running')) EV.forEach(function (n) { document.removeEventListener(n, once, true); });
    };
    EV.forEach(function (n) { document.addEventListener(n, once, true); });
  })();

  /* ---------- Дэлгэцийн хэсгүүд ---------- */
  function header(label, right) {
    var top = h('div', 'gm-top');
    var x = btn('gm-x', '✕', leave); x.setAttribute('aria-label', 'Тоглоомоос гарах'); top.appendChild(x);
    top.appendChild(h('span', 'gm-lab', label));
    var sn = btn('gm-snd', '', function () {
      FX.on = !FX.on; sset('fx', FX.on ? 1 : 0); sndPaint(sn); sndOff(); if (FX.on) { fxCtx(); fx('tap'); }
      say(FX.on ? 'Дохионы дуу асаалттай.' : 'Дохионы дуу унтраалттай.');
    });
    sndPaint(sn); top.appendChild(sn);
    var r = h('span', 'gm-time', right); top.appendChild(r); app.appendChild(top); return { top: top, right: r };
  }
  var SVG = {
    bell: '<svg class="gm-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
    off: '<svg class="gm-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.5 6.2A6 6 0 0 1 18 11v5l1.5 2H8M6 11v5l-1.5 2"/><path d="M10 20.5a2 2 0 0 0 4 0"/><path d="M3.5 3.5l17 17"/></svg>',
    spk: '<svg class="gm-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" class="f"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    logo: '<svg width="34" height="31" viewBox="0 0 120 110" aria-hidden="true" focusable="false"><rect x="4" y="4" width="112" height="84" rx="28" fill="#2563EB"/><path d="M30 84 L20 106 L54 84 Z" fill="#2563EB"/><text x="60" y="66" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="56" font-weight="800" fill="#fff">0</text></svg>'
  };
  function sndOff() { if (!FX.on && FX.ctx && FX.ctx.suspend) { try { FX.ctx.suspend(); } catch (e) {} } }   // унтраахад WebAudio зогсоно (code 10)
  function sndPaint(b) { b.innerHTML = FX.on ? SVG.bell : SVG.off; b.setAttribute('aria-label', 'Дохионы дуу'); b.setAttribute('aria-pressed', FX.on ? 'true' : 'false'); b.title = FX.on ? 'Дохионы дуу асаалттай' : 'Дохионы дуу унтраалттай'; }
  function brandLink() { var a = h('a', 'gm-brand'); a.href = SITE; a.innerHTML = SVG.logo + '<span>Zero to Talk</span>'; return a; }
  function bar(p) { var b = h('div', 'gm-bar'), s = h('span'); b.setAttribute('aria-hidden', 'true'); s.style.width = Math.round(p * 100) + '%'; b.appendChild(s); app.appendChild(b); return s; }
  function options(list, correct, onDone, host) {
    var box = h('div', 'gm-opts'), locked = false, btns = [];
    list.filter(function (o, i) { return list.indexOf(o) === i; }).forEach(function (o) {
      var b = btn('gm-opt', o); b.dataset.ok = o === correct ? '1' : '';
      if (isEn(o)) b.lang = 'en'; else { var pc = picMn(o); if (pc) b.insertBefore(pc, b.firstChild); }
      b.onclick = function () {
        if (locked) return; locked = true;
        var ok = b.dataset.ok === '1';
        btns.forEach(function (c) {
          c.setAttribute('aria-disabled', 'true');
          if (c.dataset.ok === '1') { c.classList.add('ok'); c.insertBefore(document.createTextNode('✓ '), c.firstChild); }
        });
        if (!ok) { b.classList.add('bad'); b.insertBefore(document.createTextNode('✗ '), b.firstChild); shake(b); }
        fx(ok ? 'ok' : 'bad');
        say(ok ? 'Зөв.' : 'Буруу. Зөв хариулт: ' + correct);
        onDone(ok, box);
      };
      btns.push(b); box.appendChild(b);
    });
    (host || app).appendChild(box); return box;
  }
  function feedback(kind, title, extra) {              // kind: ok | bad | mid
    var f = h('div', 'gm-fb');
    f.appendChild(h('p', 'gm-res ' + kind, title));
    (extra || []).forEach(function (e) { if (e) f.appendChild(typeof e === 'string' ? md('p', '', e) : e); });
    app.appendChild(f); return f;
  }
  function missOf(w) { return { en: w.en, mn: w.mn, aid: w.aid, say: w.say, l: w.l }; }
  function wordLine(enTxt, mn) { var p = h('p', 'gm-wl'), pc = picEn(enTxt); if (pc) p.appendChild(pc); p.appendChild(en(h('b', '', enTxt))); p.appendChild(document.createTextNode(' — ' + mn)); return p; }
  function nextBtn(fn, last) {
    var b = btn('gm-btn', last ? 'Дүнгээ харах' : 'Үргэлжлүүлэх', fn); app.appendChild(b);
    try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    try { b.focus({ preventScroll: true }); } catch (e) {}
    return b;
  }

  /* ---------- Нүүр ---------- */
  // [түлхүүр, дүрс, нэр, нэг мөр тайлбар] — дэлгэрэнгүй дүрэм нь эхлэхийн өмнөх дэлгэц эсвэл эхний даалгаварт (design M1)
  var MODES = [
    ['race', '⏱', '1 минутын уралдаан', '1 минутад хэдэн англи үгийн утгыг олох вэ?'],
    ['match', '🧩', 'Хос олох уралдаан', 'Англи үгийг монгол утгатай нь аль болох хурдан хослуулаарай.'],
    ['spell', '🔤', 'Үг угсрах', 'Монгол утгыг хараад англи үгийг үсгээр нь угсраарай.'],
    ['sent', '🧱', 'Өгүүлбэр угсрах', 'Монгол өгүүлбэрийн утгаар англи өгүүлбэр угсраарай.'],
    ['speak', '🎤', 'Хэлээд үз', 'Англи өгүүлбэр, бэлэн хэллэгийг чангаар хэлээрэй.'],
    ['listen', '🎧', 'Сонсоод ол', 'Англи үгийг сонсоод аль үг болохыг сонгоорой.'],
    ['quiz', '🧠', 'Асуулт хариулт', 'Хичээлүүдээс авсан асуултад хариулаад зөв хариултыг нь хараарай.'],
    ['fix', '🔍', 'Алдааг ол', 'Өгүүлбэрийн буруу үгийг олоорой.'],   // game_modes v1
    ['reply', '💬', 'Хариугаа сонго', 'Сонссон мөрт тохирох хариуг сонгоорой.']
  ];
  var RULES = {
    race: '1 минутад аль болох олон англи үгийн монгол утгыг сонгоорой. Дараалан 3 удаа зөв хариулбал хариулт бүрт 2 дахин, 6 удаа зөв хариулбал 3 дахин их оноо авна. Буруу хариулт бүрт цаг тань 3 секундээр багасна.',
    match: 'Англи үгийг монгол утгатай нь хослуулаарай. Нийт 3 тойрог байна. Тойрог бүрт өмнөхөөсөө бага хугацаа өгнө. Буруу хос бүрт хугацаа тань 2 секундээр нэмэгдэнэ.'
  };
  /* game_cta v1 (CONTENT_RULES §2в): [уриа, «юу хийж, юу авах» мөр]. Зөвхөн кодонд байгаа боломжийг амлана:
     тоо нь start()-ын тоотой ижил (8 үг, 6 өгүүлбэр, 5 хэллэг, C.ROUNDS), «алдсан үг түрүүлж гарна» = ltPick (алдсан үг тэр өдөртөө
     давтах хугацаа нь болно), «найздаа илгээж уралдана» = shareBlock + ?ch= (C.MODE_NAME-д байгаа тоглоом). */
  var TRY_VAL = '5 минут · бүртгүүлэхгүй, үнэгүй · англиар зам асууж, заахыг сурна';
  var CTA = {
    race: ['Тоглонгоо өөрийгөө сорьё', function () { return '1 минутад англи үгийн утгыг олно · оноогоо найздаа илгээж уралдана'; }],
    match: ['Найзтайгаа хамт өөрийгөө сориорой', function () { return C.MATCH_ROUNDS * C.MATCH_PAIRS + ' хос үг, хэллэгийг ' + C.MATCH_ROUNDS + ' тойрогт хослуулна · хугацаагаа найздаа илгээж уралдана'; }],
    spell: ['Тоглож байгаад суралцъя', function () { return '8 англи үгийг үсгээр нь угсарна · алдсан үгээ дараа нь давтана'; }],
    sent: ['Өгүүлбэр угсарч сурцгаая', function () { return '6 англи өгүүлбэр угсарна · алдвал яагаад гэдгийг тайлбарлана'; }],
    speak: ['Чангаар хэлж дадцгаая', function () { return '5 англи өгүүлбэрийг чангаар хэлнэ · дахин хэлэх өгүүлбэрээ төгсгөлд нь харна'; }],
    listen: ['Сонсголоо сорьё', function () { return C.ROUNDS + ' англи үгийг сонсоод зөвийг нь сонгоно · оноогоо найздаа илгээж уралдана'; }],
    quiz: ['Мэдлэгээ шалгаад суралцъя', function () { return C.ROUNDS + ' асуулт · алдсан асуултынхаа зөв хариултыг харна · оноогоо найздаа илгээж уралдана'; }],
    fix: ['Алдааг олж, өөрийгөө сорьё', function () { return C.ROUNDS + ' өгүүлбэр · буруу үгийг олно · засвар, тайлбарыг шууд харна'; }],   // game_modes v1
    reply: ['Ярианд бэлдэцгээе', function () { return C.ROUNDS + ' мөр сонсоно · зөв хариугаа сонгоно · бодит ярианы хариулт сурна'; }],
    daily: ['Өдөр бүр өөрийгөө сорьё', function () { return '5 асуулт · бүх хүнд ижил · өдөрт нэг удаа оролдоно' + (pre() ? '' : ' · дүнгээ найздаа илгээнэ'); }],
    review: ['Мартахаасаа өмнө давтъя', function (n) { return 'Давтах хугацаа нь болсон ' + n + ' үг, өгүүлбэр · одоо давтвал удаан хугацаанд мартахгүй'; }]
  };
  function ctaVal(k, n) { return CTA[k] ? CTA[k][1](n) : ''; }
  var CH_NOUN = { race: 'үгсээр', match: 'үгсээр', spell: 'үгсээр', listen: 'үгсээр', sent: 'өгүүлбэрүүдээр', quiz: 'асуултуудаар', fix: 'өгүүлбэрүүдээр', reply: 'асуултуудаар' };
  // Шат ахих тусам нээгдэх хувилбар (design S7)
  var UNLOCK = { match: [3, 'Нэмэлт тойрог: зэрэг 3 болоход нээгдэнэ — сүүлийн тойрогт англи үгийг сонсож хослуулна.'], listen: [5, 'Хүнд хувилбар: зэрэг 5 болоход нээгдэнэ — зөвхөн дуудлага төстэй үгсээс сонгоно.'] };   // site7: тоглоом бүхэлдээ биш, нэмэлт хэсэг л түгжээтэй
  function lv() { return C.level(num(sget('xp', 0))).lv; }
  function appMn() { var a = appName(); return ({ Facebook: 'Фэйсбүүк', Messenger: 'Мессенжер', Instagram: 'Инстаграм' })[a] || a; }   // дэлгэцэнд монголоор (stat-д латинаар)
  function appName() { return /Instagram/i.test(UA) ? 'Instagram' : /Messenger|FB_IAB\/MESSENGER/i.test(UA) ? 'Messenger' : /Line\//i.test(UA) ? 'Line' : 'Facebook'; }
  function chromeLink() {   // 2027-01-02: iPhone-д Safari (x-safari-; апп хаавал iab.js заавар гаргана)
    var url = 'https://' + location.host + location.pathname + location.search, c = h('a', 'gm-btn', AND ? 'Chrome-оор нээх' : 'Safari-аар нээх');
    c.href = AND ? 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end' : 'x-safari-' + url;
    c.onclick = function () { stat('game_inapp', { to: 'chrome', inapp: 1, tts: SOUND ? 1 : 0 }); };
    return c;
  }
  // Нэг мөр + «Chrome-д нээх» + дэлгэрэнгүй (design M1, game2_fe S4, game2_mn M1, S10, S11)
  function gate() {
    if (!INAPP && SOUND) return null;
    var box = h('div', 'gm-gate'); box.setAttribute('role', 'note');
    box.appendChild(h('p', '', INAPP
      ? '🔇 ' + appMn() + ' дотор дуу сонсогдохгүй байж магадгүй.'
      : '🔇 Энэ хөтөч англи үгийг дуудаж чадахгүй байна. Тоглоомыг Chrome эсвэл Safari хөтчөөр нээгээрэй.'));
    if (INAPP && AND) box.appendChild(chromeLink()); else if (INAPP && window.ZTTIab && ZTTIab.how) { var hw = h('div'); hw.innerHTML = ZTTIab.how(); box.appendChild(hw); }
    var det = h('details', 'gm-det'), sum = h('summary', '', 'Дэлгэрэнгүй');
    det.appendChild(sum);
    if (!SOUND) det.appendChild(h('p', '', 'Англи үгийн дуудлага сонсогдохгүй үед «Сонсоод ол» тоглоомоос бусад бүх тоглоом ажиллана. Сонсох даалгаврын оронд асуултыг бичгээр гаргана.'));
    if (det.children.length > 1) box.appendChild(det);
    return box;
  }
  function ring(x, goal) {
    var NS = 'http://www.w3.org/2000/svg', r = 18, L = 2 * Math.PI * r, f = Math.min(1, x / goal);
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 44 44'); s.setAttribute('class', 'gm-ring'); s.setAttribute('aria-hidden', 'true');
    [['bg', 0], ['fg', 1]].forEach(function (k) {
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', '22'); c.setAttribute('cy', '22'); c.setAttribute('r', String(r)); c.setAttribute('class', k[0]);
      if (k[1]) { c.setAttribute('stroke-dasharray', String(L)); c.setAttribute('stroke-dashoffset', String(L * (1 - f))); }
      s.appendChild(c);
    });
    return s;
  }
  function statsPanel() {
    var d = today(), sv = C.streakView(sget('streak', null), d), xp = num(sget('xp', 0)), L = C.level(xp), xd = xpToday();
    var box = h('div', 'gm-stats');
    var a = h('div', 'gm-stat');
    var fire = h('b', 'gm-fire' + (sv.today ? '' : ' off'), '🔥 ' + sv.s); a.appendChild(fire);
    a.appendChild(h('small', '', 'өдөр тасралтгүй'));
    if (sv.f) a.appendChild(h('small', '', '🛡 хамгаалалт: ' + sv.f));
    a.setAttribute('aria-label', 'Тасралтгүй өдөр: ' + sv.s + (sv.f ? '. Хамгаалалт: ' + sv.f : '') + (sv.today ? '. Өнөөдөр тоглосон.' : '.'));
    var b = h('div', 'gm-stat');
    b.appendChild(h('b', '', 'Зэрэг ' + L.lv));
    var xb = h('div', 'gm-xpbar'), xs = h('span'); xs.style.width = (L.max ? 100 : Math.round(100 * L.into / L.need)) + '%'; xb.appendChild(xs); xb.setAttribute('aria-hidden', 'true'); b.appendChild(xb);
    b.appendChild(h('small', '', L.max ? 'Хамгийн дээд зэрэг' : 'Дараагийн зэрэг хүртэл: ' + (L.need - L.into) + ' туршлагын оноо'));
    b.setAttribute('aria-label', 'Шат: ' + L.lv + '. Нийт туршлагын оноо: ' + xp + '.');
    var c = h('div', 'gm-stat');
    c.appendChild(ring(xd, C.DAILY_GOAL));
    c.appendChild(h('small', '', 'Өнөөдөр: ' + Math.min(xd, 999) + '/' + C.DAILY_GOAL));
    c.setAttribute('aria-label', 'Өдрийн зорилт: ' + C.DAILY_GOAL + ' туршлагын оноо. Өнөөдөр авсан: ' + xd + '.');
    [a, b, c].forEach(function (x) { x.setAttribute('role', 'group'); box.appendChild(x); });
    var out = [box];
    if (sv.risk) out.push(h('p', 'gm-risk', sv.freeze ? 'Та өчигдөр тоглоогүй байна. Өнөөдөр тоглобол хамгаалалт ашиглагдаж, тасралтгүй өдрийн тоо тань хадгалагдана.' : 'Тасралтгүй өдрийн тоогоо хадгалахын тулд өнөөдөр нэг тоглоом тоглоорой.'));
    else if (sv.lost >= 2) out.push(h('p', 'gm-risk', 'Тасралтгүй өдрийн тоо тань тэглэгдсэн байна. Өнөөдрөөс дахин эхлээрэй!'));
    return out;
  }
  function d5Rec(day) { var r = sget('d5:' + day, null); return r && Array.isArray(r.res) ? r : null; }
  function d5Aria(res) { return 'Дүн: 4 асуултаас ' + C.gridScore(res) + ' зөв.' + (res.length > 4 ? (C.spoke(res[4]) ? ' Ярих даалгаврыг хийсэн.' : ' Ярих даалгаврыг алгассан.') : ''); }
  function dailyCard(secondary) {
    var d = today(), no = C.dayNo(d), r = d5Rec(d), done = r && r.res.length >= 5;
    var box = h('section', 'gm-daily' + (secondary ? ' sec' : '')); box.setAttribute('aria-labelledby', 'gm-d5h');
    var t = h('h2', '', 'Өдрийн 5 · №' + no); t.id = 'gm-d5h'; box.appendChild(t);
    if (done) {
      var gr = h('p', 'gm-grid', C.grid(r.res)); gr.setAttribute('aria-label', d5Aria(r.res)); box.appendChild(gr);
      box.appendChild(h('p', '', 'Та өнөөдрийн 5 асуултад хариулж дууслаа. Маргааш шинэ 5 асуулт гарна.'));
      if (!pre()) box.appendChild(btn('gm-btn', 'Дүнгээ хуваалцах', function () { shareDaily(no, r.res); }));
    } else {
      box.appendChild(h('p', 'gm-val', ctaVal('daily')));   // site6b улбар шар уриагүй
      var started = r && r.res.length;
      box.appendChild(btn('gm-btn', started ? 'Үргэлжлүүлэх (' + r.res.length + '/5)' : 'Эхлэх', function () { start('daily'); }));
    }
    var cd = h('p', 'gm-count-dn'); cd.setAttribute('role', 'timer'); box.appendChild(cd);
    var upd = function () { cd.textContent = 'Шинэ асуулт гарах хүртэл: ' + C.hms(C.msToNext(nowMs())); if (today() !== d && !G) home(); };
    upd(); clearInterval(homeTimer); homeTimer = setInterval(upd, 1000);
    return box;
  }
  function modeCard(m) {
    var k = m[0], b = btn('gm-card'), t = h('b'), ic = h('span', '', m[1] + ' '); ic.setAttribute('aria-hidden', 'true');
    t.appendChild(ic); t.appendChild(document.createTextNode(m[2])); b.appendChild(t);
    var off = '';
    if (k === 'listen' && !SOUND) off = 'Энэ хөтөчид дуу гарахгүй байна.';
    if (off || !CTA[k]) b.appendChild(h('span', '', off || m[3]));
    else { b.appendChild(h('span', 'gm-val', ctaVal(k))); }   // site6b улбар шар уриагүй
    var best = sget(bestKey(k), null);   // game_a2 v1
    if (typeof best === 'number' && isFinite(best) && !off) b.appendChild(h('span', 'gm-best', 'Таны дээд амжилт: ' + C.scoreText(k, best)));
    var u = UNLOCK[k];
    if (u && !off && SOUND && lv() < u[0]) b.appendChild(h('span', 'gm-lock', '🔒 ' + u[1]));
    if (off) b.setAttribute('aria-disabled', 'true'); else b.onclick = function () { start(k); };
    return b;
  }
  function chalCard() {                                // game_cta: «Найз тань N оноо авсан. Давж чадах уу?» + юу хийх
    var ch = h('section', 'gm-chal gm-hero'), who = CH.n || 'Найз тань', k = CH.k;
    var p = h('p', 'gm-hero-t', k === 'match'
      ? who + ' ' + C.MATCH_ROUNDS * C.MATCH_PAIRS + ' хос үг, хэллэгийг ' + C.secs(CH.s) + ' секундэд олсон. Түүнээс хурдан олж чадах уу?'
      : who + ' «' + C.MODE_NAME[k] + '» тоглоомд ' + CH.s + ' оноо авсан. Давж чадах уу?');
    ch.appendChild(p);
    var same = CH.i && !(k === 'quiz' && !SOUND) && !(k === 'listen' && !SOUND);
    ch.appendChild(h('p', 'gm-val', (same ? 'Та яг ижил ' + CH_NOUN[k] + ' тоглоно · ' : '«' + C.MODE_NAME[k] + '» · ') + 'дуусахад та хоёрын дүн зэрэгцэж харагдана'));
    ch.appendChild(btn('gm-btn coral', 'Одоо тоглож давах', function () { start(CH.k, { ch: CH }); }));
    return ch;
  }
  function pastDayCard() {
    var pd = h('section', 'gm-chal gm-hero');
    pd.appendChild(h('p', 'gm-hero-t', 'Энэ холбоосоор өмнөх өдрийн «Өдрийн 5 · №' + DQ + '» асуултууд нээгдэнэ. Та эдгээрт хариулж үзээрэй. Энэ бол дасгал тул өнөөдрийн оролдлогод тань нөлөөлөхгүй.'));
    pd.appendChild(btn('gm-btn coral', 'Тэр өдрийн асуултад хариулах', function () { start('daily', { day: C.noToDay(DQ) }); }));
    return pd;
  }
  // Анхны зочин: шууд тоглох товч (og:title-ийн амлалт), хялбар үгсээр эхэлнэ (design M1, M6)
  function firstHero() {
    var s = h('section', 'gm-hero gm-first');
    s.appendChild(h('p', 'gm-hero-t', 'Та 1 минутад хэдэн англи үгийн утгыг олох вэ?'));
    s.appendChild(btn('gm-btn coral gm-big', '▶ Тоглох · 1 минут', function () { start('race'); }));
    s.appendChild(h('p', 'gm-note', 'Дараа нь «Өдрийн 5» асуултад хариулаарай.'));
    return s;
  }
  function lastChCard() {
    var lc = sget('lastCh', null);
    if (!lc || lc.d !== today() || !C.own(C.MODE_NAME, lc.k)) return null;
    sset('lastCh', null);
    var box = h('div', 'gm-chal');
    box.appendChild(h('p', '', (lc.n || 'Найз тань') + ' таныг «' + C.MODE_NAME[lc.k] + '» тоглоомд урьсан. Таны амжилт: ' + (lc.mine == null ? '—' : C.scoreText(lc.k, lc.mine)) + '. Түүний амжилт: ' + C.scoreText(lc.k, lc.theirs) + '.'));
    box.appendChild(btn('gm-btn sec', 'Дахин тоглох', function () { start(lc.k); }));
    return box;
  }
  function home() {
    quit(); G = null; evalSound(); fresh();
    if (D1) { DATA = lvData(); MN2EN = null; }        // game_a2 v1
    var r5 = d5Rec(today());                           // 5 дахь хариултын дараа хуудсаа хаасан бол оноог нөхөж бичнэ (game2_fe M4)
    if (r5 && r5.res.length >= 5 && !r5.aw) { award({}, C.xpFor('daily', { res: r5.res })); sset('d5:' + today(), { res: r5.res, aw: 1 }); }
    if (!CH && DQ == null && /[?&](ch|d)=/.test(location.search)) stripParams();
    app.appendChild(brandLink());
    var d = today(), hero = null, first = !played();
    if (CH) hero = chalCard();
    else if (DQ != null && C.noToDay(DQ) < d && C.noToDay(DQ) >= C.LAUNCH) hero = pastDayCard();
    if (hero) app.appendChild(hero);
    var h1 = h('h1', 'gm-h1', 'Тоглоом'); app.appendChild(h1);
    if (first && !hero) { hero = firstHero(); app.appendChild(hero); }
    var gt = gate(); if (gt) app.appendChild(gt);
    var mem6 = false; try { mem6 = !!(window.ZTTMember && ZTTMember.isMember && ZTTMember.isMember()); } catch (e) {}   // site6b
    app.appendChild(h('p', 'gm-lead', (mem6 ? '' : ((window.ZTT_CONFIG || {}).L2_PAY_LIVE === true ? 'Эрхгүй бол өдөрт 3 тоглоом үнэгүй, нэвтрээгүй ч тоглож болно.' : 'Нэвтрээгүй ч үнэгүй тоглож болно.') + ' ') + 'Англи үгийг сонсохын тулд утас, компьютерийнхээ дууг асаагаарай.'));   // эцсийн шалгалт A N-L8
    var lc = lastChCard(); if (lc) app.appendChild(lc);
    if (!first) statsPanel().forEach(function (e) { app.appendChild(e); });   // анхны зочинд тэгтэй самбар харуулахгүй
    var inv = invite('home'); if (inv) app.appendChild(inv);
    var dly6 = dailyCard(!!(CH || (hero && !hero.classList.contains('gm-first')))), late6 = !!(hero && hero.classList.contains('gm-first'));   // site6b дээд талд ганц гол товч
    if (!late6) app.appendChild(dly6);
    var due = dueCount(), mkn = mkPick().length;
    if (due >= 5 || mkn) {
      var rv = btn('gm-card gm-review'), rt = h('b', '', '🔁 Давтах');
      rv.appendChild(rt); rv.appendChild(h('span', 'gm-val', (mkn ? 'Алдсан ' + mkn + ' үг, өгүүлбэрээ эхэлж давтана' + (due >= 5 ? ' · ' : '') : '') + (due >= 5 ? ctaVal('review', due) : '')));
      rv.onclick = function () { start('review'); }; app.appendChild(rv);
    }
    if (!first) {                                      // цээжилсэн үг (box ≥3), design S8
      var sn = strength(), tot = DATA.words.length, sb = h('div', 'gm-strength');
      sb.appendChild(h('p', '', 'Таны цээжилсэн үг: ' + sn + '/' + tot));
      var bb = h('div', 'gm-xpbar'), bs = h('span'); bs.style.width = Math.round(100 * sn / tot) + '%'; bb.appendChild(bs); bb.setAttribute('aria-hidden', 'true'); sb.appendChild(bb);
      app.appendChild(sb);
    }
    app.appendChild(h('h2', 'gm-h2', 'Тоглоомууд'));
    var lsw = lvSwitch(); if (lsw) app.appendChild(lsw);   // game_a2 v1
    if (LVG === 'b2' && D4) {   // game_b2 v1
      app.appendChild(h('p', 'gm-note gm-lvn', 'Ахисан шатны тоглоом: 0–12-р бүлгийн ' + D4.words.length + ' үг, хэллэг, ' + (D4.sentences || []).length + ' өгүүлбэр. «Өдрийн 5» нь Анхан шатных хэвээр.'));
      if (!(B2IX && B2IX.open === true)) app.appendChild(h('p', 'gm-note gm-lvn', 'Эзэмшигчийн харагдац: Ахисан шатны тоглоом танд нээлттэй. Бусад хэрэглэгчид харагдахгүй.'));
    }
    if (LVG === 'b1' && D3) {   // game_b1 v1
      app.appendChild(h('p', 'gm-note gm-lvn', 'Дунд шатны тоглоом: 0–12-р бүлгийн ' + D3.words.length + ' үг, хэллэг, ' + (D3.sentences || []).length + ' өгүүлбэр. «Өдрийн 5» нь Анхан шатных хэвээр.'));
      if (!(B1IX && B1IX.open === true)) app.appendChild(h('p', 'gm-note gm-lvn', 'Эзэмшигчийн харагдац: Дунд шатны тоглоом танд нээлттэй. Бусад хэрэглэгчид харагдахгүй.'));
    }
    if (LVG === 'a2' && D2) {
      app.appendChild(h('p', 'gm-note gm-lvn', 'Суурь шатны тоглоом: 0–12-р бүлгийн ' + D2.words.length + ' үг, хэллэг, ' + (D2.sentences || []).length + ' өгүүлбэр. «Өдрийн 5» нь Анхан шатных хэвээр.'));
      if (!(A2IX && A2IX.open === true)) app.appendChild(h('p', 'gm-note gm-lvn', 'Эзэмшигчийн харагдац: Суурь шатны тоглоом танд нээлттэй. Бусад хэрэглэгч зөвхөн Анхан шатны тоглоомыг харна.'));
    }
    MODES.forEach(function (m) { var c = modeCard(m); if (c) app.appendChild(c); });
    if (late6) app.appendChild(dly6);   // site6b
    var row = h('div', 'gm-row');
    var tg = btn('gm-tog', '', function () {
      FX.on = !FX.on; sset('fx', FX.on ? 1 : 0); paint(); sndOff(); if (FX.on) { fxCtx(); fx('ok'); }
      say(FX.on ? 'Дохионы дуу асаалттай.' : 'Дохионы дуу унтраалттай.');
    });
    var paint = function () { tg.innerHTML = (FX.on ? SVG.bell : SVG.off) + '<span>' + (FX.on ? 'Дохионы дуу: асаалттай' : 'Дохионы дуу: унтраалттай') + '</span>'; tg.setAttribute('aria-pressed', FX.on ? 'true' : 'false'); };
    paint(); row.appendChild(tg); app.appendChild(row);
    app.appendChild(h('p', 'gm-note', 'Тоглоомын үгс хичээлийн үгсээс бүрдэнэ. Туршилтын хичээлийг үнэгүй үзэж болно.'));   // site6b
    hubLayout();
    mascot('home');
    focusEl(hero && hero.firstChild ? hero.firstChild : h1);
  }
  // design2: «Тоглоомууд» гарчгаас өмнөх бүхнийг зүүн багананд, тоглоомуудыг баруун багананд (утсан дээр нэг багана хэвээр)
  function hubLayout() {
    var kids = [].slice.call(app.children), A = h('div', 'gm-hub-a'), B = h('div', 'gm-hub-b'), M = h('div', 'gm-modes'), inB = false, snd = false;
    kids.forEach(function (k) {
      if (k.classList.contains('gm-h2')) inB = true;
      if (!inB) A.appendChild(k);
      else if (k.classList.contains('gm-card')) { if (!M.parentNode) B.appendChild(M); M.appendChild(k); }
      else if (k.classList.contains('gm-row')) { A.appendChild(k); snd = true; }
      else if (snd && k.classList.contains('gm-snote')) { A.appendChild(k); snd = false; }   // site6b дууны урт тайлбарыг хассан; хөлийн бичвэр тоглоомын доор
      else B.appendChild(k);
    });
    app.appendChild(A); app.appendChild(B); app.classList.add('gm-hub');
  }
  /* ---------- Хичээл рүү: алдсан үгийн хичээл (нээлттэй бол), эсвэл эхний нээлттэй хичээл (design M9) ---------- */
  function lessons() { var out = []; Object.keys(DATA.units || {}).sort(function (a, b) { return a - b; }).forEach(function (u) { (DATA.units[u] || []).forEach(function (x) { out.push(x); }); }); return out; }
  function l2prog() { try { var v = JSON.parse(localStorage.getItem('ztt:l2:prog') || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function lessonOpen(id, P) {                         // lesson2.js isOpen()-той ижил дүрэм (1-р бүлэг хүртэл үнэгүй)
    if (/^a2_/.test(String(id)) && a2Owner()) return true;   // game_a2 v1
    if (/^b1_/.test(String(id)) && b1Owner()) return true;   // game_b1 v1
    if (/^b2_/.test(String(id)) && b2Owner()) return true;   // game_b2 v1
    var ls = lessons(), i = -1, k;
    for (k = 0; k < ls.length; k++) if (ls[k].id === id) i = k;
    if (i <= 0) return i === 0 && !!(P.srv && Array.isArray(P.srv.unlocked) && P.srv.unlocked.indexOf(id) >= 0);   // 2026-12-03: сургалтын хичээл бүгд төлбөртэй
    var p = ls[i - 1], srv = (P.srv && Array.isArray(P.srv.unlocked)) ? P.srv.unlocked : [];
    if (srv.indexOf(id) >= 0) return true;
    return p.hw ? !!(P.hw && P.hw[p.id]) : !!(P.done && P.done[p.id]);
  }
  function lessonCta(g) {
    var P = l2prog(), ls = lessons(), cnt = {}, words = {}, best = null, i;
    ((g && g.miss) || []).forEach(function (m) {
      if (!m.l) return; cnt[m.l] = (cnt[m.l] || 0) + 1; words[m.l] = words[m.l] || [];
      var t = m.en || ''; if (t && words[m.l].length < 3 && words[m.l].indexOf(t) < 0) words[m.l].push(t);
    });
    Object.keys(cnt).forEach(function (l) { if (!best || cnt[l] > cnt[best]) best = l; });
    var meta = null; for (i = 0; i < ls.length; i++) if (ls[i].id === best) meta = ls[i];
    if (meta && lessonOpen(best, P)) return { href: 'lesson2.html#' + best, lesson: meta, words: words[best].length ? words[best] : null };
    var f = null;
    for (i = 0; i < ls.length; i++) if (lessonOpen(ls[i].id, P) && !(P.done && P.done[ls[i].id])) { f = ls[i]; break; }
    if (!f) return { href: 'lesson2.html?src=game#u0_0', lesson: null, words: null, trial: true };   // game_cta: эх сурвалж «game»   // нээлттэй хичээлгүй бол туршилтын хичээл
    return { href: 'lesson2.html#' + f.id, lesson: f, words: null };
  }
  function ctaLabel(c) { return c.trial || !c.lesson ? 'Үнэгүй туршилтын хичээл үзэх' : (/^a2_/.test(c.lesson.id) ? 'Суурь шатны ' : /^b1_/.test(c.lesson.id) ? 'Дунд шатны ' : /^b2_/.test(c.lesson.id) ? 'Ахисан шатны ' : '') + ztC4Ref(c.lesson) + ' хичээлийг үзэх'; }   // game_a2 v1
  function ctaText(c) {                                // game_cta: хичээлийн товчны доорх нэг мөр
    if (c.words && c.lesson) return 'Таны алдсан **' + c.words.join('**, **') + '** зэргийг «' + ztC4Lab(c.lesson) + ' · ' + c.lesson.title + '» хичээлд заадаг.';
    if (c.trial || !c.lesson) return TRY_VAL;
    return '«' + ztC4Lab(c.lesson) + ' · ' + c.lesson.title + '» бол таны дараагийн хичээл.';
  }
  // 3 дахь өдрөө тоглосон суралцагчид түвшин тогтоох сорил санал болгоно
  function invite(where) {
    var pd = sget('days', { n: 0 }), off = sget('inv', -99);
    if (num(pd.n) < 3 || sget('placeGo', 0) || today() - num(off) < 7) return null;
    var box = h('div', 'gm-invite');
    box.appendChild(h('p', '', 'Та 3 өөр өдөр тоглолоо. Одоо түвшин тогтоох сорил өгөөд өөрт тохирох хичээлээс эхлээрэй.'));
    var go = h('a', 'gm-btn', 'Түвшин тогтоох сорил өгөх (4–12 минут)'); go.href = 'place.html';
    go.onclick = function () { sset('placeGo', 1); stat('game_cta', { form: G ? G.kind : 'home', to: 'place_d3' }); };
    box.appendChild(go);
    if (where === 'home') box.appendChild(btn('gm-link', 'Дараа өгье', function () { sset('inv', today()); if (box.parentNode) box.parentNode.removeChild(box); say('Санал 7 хоногийн дараа дахин гарна.'); }));
    return box;
  }
  function mascot(pose) { return null; }               // ДАРААГИЙН ШАТ: унага дүрийн SVG (game_benchmark §3.8)
  function lbSubmit(g) {}                              // ДАРААГИЙН ШАТ: долоо хоногийн эрэмбийн самбар (game_benchmark §3.6)

  /* ---------- Тоглоом эхлүүлэх ---------- */
  // Шинэ зүйлс хичээлийн дарааллаар (games.json дахь байрлал) ирнэ (design M6)
  function pickIdx(list, keyFn, n, rnd, ord) { return C.ltPick(list, keyFn, ltMap(), today(), n, rnd, null, ord || function (x) { return list.indexOf(x); }); }
  function idxOf(arr, items) { return items.map(function (x) { return arr.indexOf(x); }); }
  function fromIdx(arr, str) { var ix = C.decIdx(str, arr.length); return ix ? ix.map(function (i) { return arr[i]; }) : null; }
  function phrases() { return DATA.words.filter(function (w) { return / /.test(w.en) && !/_/.test(w.en) && C.speakable(w); }); }
  function speakPool() { return (DATA.sentences || []).filter(C.speakable).concat(phrases()); }
  function start(kind, o) {
    o = o || {};
    if (window.ZTTMember && !ZTTMember.gate('game:' + kind, function () { start(kind, o); })) return;   // өдөрт 3 үнэгүй зүйл (membership_patch.py)
    quit(); unlock();
    try { if (inGame()) history.replaceState({ gm: 1 }, ''); else history.pushState({ gm: 1 }, ''); } catch (e) {}
    DATA = kind === 'daily' && D1 ? D1 : lvData();   // game_a2 v1: «Өдрийн 5» нэг л багц (Анхан шат)
    var ch = o.ch || null, seed = ch ? ch.seed : C.newSeed(), W = DATA.words, S = DATA.sentences || [];
    G = { lv: kind === 'daily' ? 'a1' : LVG, kind: kind, score: 0, n: 0, ok: 0, miss: [], again: [], t0: nowMs(), run: 0, maxRun: 0, over: false, ch: ch, seed: seed, xp: 0, res: [], i: 0, spoke: 0, stars3: 0, str0: strength() };
    stat('game_start', { form: kind, inapp: INAPP ? 1 : 0, tts: SOUND ? 1 : 0, chal: ch ? 1 : 0 });
    var rnd = C.rng(seed + ':' + kind), r;
    if (kind === 'race') {
      var order;
      if (ch) order = fromIdx(W, ch.i) || C.shuffle(W, rnd);
      else {
        var lm = ltMap(), novice = !Object.keys(lm).length;
        // Зээлсэн үг (taxi, bank…) 1 удаа таньсны дараа уралдаанд гарахгүй, үг угсрахад гарна (design S5)
        var rw = W.filter(function (w) { return w.k !== 'loan'; });   // noloan_v1: зээлсэн үг уралдаанд гарахгүй
        order = pickIdx(rw, wKey, Math.min(rw.length, 30), rnd, novice ? function (w) { return C.easyRank(w, W.indexOf(w)); } : null);
      }
      order = order.concat(C.shuffle(W.filter(function (w) { return order.indexOf(w) < 0 && (ch || w.k !== 'loan'); }), rnd));
      G.pool = order; G.idx = C.encIdx(idxOf(W, order.slice(0, C.IDX_MAX)));
      return intro(raceStart);
    }
    if (kind === 'match') {
      var mw = ch ? fromIdx(W, ch.i) : null, rounds;
      if (mw && mw.length === C.MATCH_ROUNDS * C.MATCH_PAIRS) { rounds = []; for (r = 0; r < C.MATCH_ROUNDS; r++) rounds.push(mw.slice(r * 5, r * 5 + 5)); }
      else if (ch) rounds = C.matchRounds(W, rnd);
      else { var mp = W.filter(C.matchable), pref = pickIdx(mp, wKey, 15, rnd); rounds = C.matchRounds(pref.concat(C.shuffle(W, rnd)), rnd, 3, 5, true); }
      G.rounds = rounds; G.idx = C.encIdx(idxOf(W, [].concat.apply([], rounds)));
      G.clean = 0; G.wrongs = 0;
      return intro(matchStart);
    }
    if (kind === 'daily') {
      var day = o.day != null ? o.day : today();
      G.day = day; G.practice = day !== today(); G.noLt = G.practice;
      G.tasks = C.daily(DATA, day);
      var prev = G.practice ? null : d5Rec(day);
      if (prev && prev.res.length < 5) {
        G.res = prev.res.slice(); G.i = prev.res.length;
        if (prev.open === prev.res.length) G.capY = true;          // даалгавраа нээгээд гарсан: дахин 🟩 авахгүй (game2_fe S3)
      }
      if (!G.practice && !prev) sset('d5:' + day, { res: [] });
      return nextTask();
    }
    var tasks = [], items;
    if (kind === 'spell') {
      items = ch ? fromIdx(W, ch.i) : null;
      if (items && !items.every(C.spellable)) items = null;
      if (!items) items = ch ? C.shuffle(W.filter(C.spellable), rnd).slice(0, 8) : pickIdx(W.filter(C.spellable), wKey, 8, rnd);
      G.idx = C.encIdx(idxOf(W, items));
      items.forEach(function (w, i) { tasks.push({ t: 'spell', w: w, tiles: C.spellTiles(w.en, C.rng(seed + ':sp:' + i)) }); });
    } else if (kind === 'sent') {
      items = ch ? fromIdx(S, ch.i) : null;
      if (!items) items = ch ? C.shuffle(S, rnd).slice(0, 6) : pickIdx(S, sKey, 6, rnd);
      G.idx = C.encIdx(idxOf(S, items));
      items.forEach(function (s, i) { tasks.push({ t: 'sent', s: s, tiles: C.sentTiles(s, C.rng(seed + ':st:' + i)) }); });
    } else if (kind === 'speak') {
      var sp = speakPool();
      pickIdx(sp, function (x) { return x.id ? sKey(x) : wKey(x); }, 5, rnd).forEach(function (s) { tasks.push({ t: 'speak', s: s }); });
    } else if (kind === 'listen') {
      var simOnly = lv() >= UNLOCK.listen[0], lp = W.filter(function (w) { return w.en.length <= 24; });
      items = ch ? fromIdx(W, ch.i) : null;                // game_cta: найзын урилгаар яг ижил үгс
      if (items && !(items.length === C.ROUNDS && items.every(function (w) { return lp.indexOf(w) >= 0; }))) items = null;
      if (!items) items = ch ? C.shuffle(lp, rnd).slice(0, C.ROUNDS) : pickIdx(lp, wKey, C.ROUNDS, rnd);
      G.idx = C.encIdx(idxOf(W, items));
      items.forEach(function (w, i) {
        var ro = C.rng(seed + ':ls:' + i);
        tasks.push({ t: 'listen', w: w, opts: C.listenOpts(w, 4, W, ro, simOnly), optsMn: C.distract(w, 'mn', 4, W, ro), auto: true });
      });
    } else if (kind === 'quiz') {
      var QZ = DATA.quiz, qs = ch ? fromIdx(QZ, ch.i) : null;   // game_cta: найзын урилгаар яг ижил асуулт (дуугүй бол сонсох асуултгүй)
      if (qs && !(qs.length && qs.length <= C.ROUNDS && qs.every(function (q) { return SOUND || !C.needsAudio(q); }))) qs = null;
      if (!qs) qs = C.pickQuiz(QZ, C.ROUNDS, SOUND, rnd);
      G.idx = C.encIdx(idxOf(QZ, qs));
      qs.forEach(function (q) { tasks.push({ t: 'quiz', q: q }); });
    } else if (kind === 'fix' || kind === 'reply') {   // game_modes v1
      var GA = (kind === 'fix' ? DATA.fix : DATA.reply) || [], GL = GA, gk = function (x) { return kind.charAt(0) + ':' + x.id; };
      if (kind === 'reply' && !SOUND) GL = GL.filter(function (x) { return x.ctx || x.say; });
      // 12-30: найзын урилгаар яг ижил асуултууд (индекс нь бүтэн жагсаалтаар, дуугүй үед тохирохгүйг хасна)
      var gi = ch ? fromIdx(GA, ch.i) : null;
      if (gi) gi = gi.filter(function (x) { return x && GL.indexOf(x) >= 0; });
      if (!gi || !gi.length) gi = ch ? C.shuffle(GL, rnd).slice(0, Math.min(C.ROUNDS, GL.length)) : pickIdx(GL, gk, Math.min(C.ROUNDS, GL.length), rnd);
      G.idx = C.encIdx(idxOf(GA, gi));
      gi.forEach(function (x) { tasks.push({ t: kind, x: x, key: gk(x) }); });
    } else if (kind === 'review') {
      var m = ltMap(), d = today(), due = [];
      W.forEach(function (w) { if (C.ltIsDue(m[wKey(w)], d)) due.push({ k: wKey(w), w: w, e: m[wKey(w)] }); });
      S.forEach(function (s) { if (C.ltIsDue(m[sKey(s)], d)) due.push({ k: sKey(s), s: s, e: m[sKey(s)] }); });
      due.sort(function (a, b) { return (a.e.d - b.e.d) || (a.e.b - b.e.b); });
      var mk = mkPick(), front = [];   // owner_layout v1: алдааны жагсаалт эхэнд (холихгүй)
      due = mk.concat(due.filter(function (x) { return !mk.some(function (y) { return y.k === x.k; }); }));
      due.slice(0, 10).forEach(function (x, i) {
        if (x.s) tasks.push({ t: 'sent', s: x.s, tiles: C.sentTiles(x.s, rnd) });
        else if (x.e.b >= 2 && C.spellable(x.w)) tasks.push({ t: 'spell', w: x.w, tiles: C.spellTiles(x.w.en, rnd) });   // санах нь танихаас хүчтэй (design S6)
        else if (i % 2) tasks.push({ t: 'recall', w: x.w, opts: C.distract(x.w, 'en', 4, W, rnd) });
        else tasks.push({ t: 'meaning', w: x.w, opts: C.distract(x.w, 'mn', 4, W, rnd) });
        if (x.mk) front.push(tasks.pop());
      });
      tasks = front.concat(C.shuffle(tasks, rnd));
    }
    G.tasks = tasks;
    if (!tasks.length) return home();
    if (CTA[kind] && kind !== 'review' && !o.again) return ready();   // game_cta: эхлэх дэлгэц (дахин тоглоход алгасна)
    nextTask();
  }
  // game_cta: цаггүй тоглоомын эхлэх дэлгэц — уриа, «юу хийж, юу авах», нэг мөр дүрэм, найзын оноо, «Эхлэх»
  function ready() {
    var g = G, k = g.kind, m = MODES.filter(function (x) { return x[0] === k; })[0];
    fresh(); header(TITLE[k], '');
    var t = h('h1', 'gm-q gm-cta-h', CTA[k][0]); app.appendChild(t);
    app.appendChild(h('p', 'gm-val', ctaVal(k)));
    if (m) app.appendChild(h('p', 'gm-rules', m[3]));
    if (g.ch) app.appendChild(h('p', 'gm-sub', 'Найзын тань амжилт: ' + C.scoreText(k, g.ch.s) + '. Үүнийг давж үзээрэй.'));
    app.appendChild(btn('gm-btn coral', 'Эхлэх', function () { if (G !== g || g.over) return; nextTask(); }));
    focusEl(t);
  }

  /* ---------- Даалгаврын дараалал (Өдрийн 5, угсрах, хэлэх, сонсох, сорил, давтах) ---------- */
  var TITLE = { daily: 'Өдрийн 5', spell: 'Үг угсрах', sent: 'Өгүүлбэр угсрах', speak: 'Хэлээд үз', listen: 'Сонсоод ол', quiz: 'Асуулт хариулт', review: 'Давтах', fix: 'Алдааг ол', reply: 'Хариугаа сонго' };
  function nextTask() {
    var g = G; if (!g || g.over) return;
    if (g.i >= g.tasks.length) return finish();
    var t = g.tasks[g.i]; g.onKey = null;
    g.head = function () {                             // дэлгэцийг цэвэрлээд дээд мөрийг зурна (хэлэх → сонгох руу шилжихэд ч)
      fresh();
      header(TITLE[g.kind] + ' · ' + (g.i + 1) + '/' + g.tasks.length, g.kind === 'daily' || g.kind === 'speak' ? '' : 'Оноо: ' + g.score);
      if (g.kind === 'daily') {
        var gr = h('p', 'gm-streak', C.grid(g.res.concat(['', '', '', '', ''].slice(0, Math.max(0, 5 - g.res.length)))));
        gr.setAttribute('aria-hidden', 'true'); app.appendChild(gr);
      } else bar(g.i / g.tasks.length);
    };
    g.head();
    if (g.kind === 'daily' && !g.practice) sset('d5:' + g.day, { res: g.res, open: g.i });   // нээсэн даалгаврын тэмдэг (game2_fe S3)
    var done = function (r) {                          // r = {grade, key, lg, pts, miss}; ярих: grade 's' (хэлсэн) / 'n' (алгассан)
      if (G !== g || g.over || t.done) return; t.done = true;
      if (g.capY && r.grade === 'g') r.grade = 'y'; g.capY = false;
      g.res.push(r.grade); g.n++;
      if (r.grade === 'g' || r.grade === 'y' || r.grade === 's') { g.ok++; g.run++; if (g.run > g.maxRun) g.maxRun = g.run; } else if (r.grade === 'r') g.run = 0;
      var pts = r.pts != null ? r.pts : (r.grade === 'g' ? 10 : r.grade === 'y' ? 5 : 0);
      g.score += pts;
      if (r.key && r.grade !== 'n') lt(r.key, r.lg || r.grade);
      if (r.miss && r.grade === 'r') g.miss.push(r.miss);
      if (r.miss && r.grade === 'g' && window.ZTTMistakes) { try { ZTTMistakes.ok(r.miss.en || r.miss.a); } catch (e) {} }   // owner_layout v1: зөв хариулбал алдааны тоо −1
      if (g.kind === 'daily' && !g.practice) {
        var rec = { res: g.res };
        if (g.res.length >= 5) { award(g, C.xpFor('daily', { res: g.res })); rec.aw = 1; }   // 5 дахь хариултаар шууд (game2_fe M4)
        sset('d5:' + g.day, rec);
      }
      g.i++;
    };
    var go = function () { if (G === g && !g.over) nextTask(); };
    var last = g.i === g.tasks.length - 1;
    RENDER[t.t](t, done, go, last);
  }
  var RENDER = {
    listen: function (t, done, go, last) {
      var w = t.w, g = G, hear = SOUND, q;
      if (hear) {
        q = h('h1', 'gm-q', 'Ямар үг сонсогдов?'); app.appendChild(q);
        app.appendChild(plays(w, true)); play(w.aid, w.say);
      } else {
        app.appendChild(h('p', 'gm-hint', 'Монгол утгад тохирох англи үгийг сонгоорой.'));
        q = h('h1', 'gm-mnp', w.mn); app.appendChild(q); bigPic(q, w);
      }
      focusEl(q); preload((g.tasks[g.i + 1] || {}).w);
      options(t.opts, w.en, function (ok) {
        done({ grade: ok ? 'g' : 'r', lg: ok ? 'm' : 'r', key: wKey(w), miss: missOf(w) });
        feedback(ok ? 'ok' : 'bad', ok ? '✓ Зөв!' : '✗ Буруу.', [wordLine(w.en, w.mn)]);
        if (ok && t.auto) setTimeout(function () { if (G === g && !g.over) go(); }, 1200);
        else nextBtn(go, last);
      });
    },
    meaning: function (t, done, go, last) {             // англи → монгол
      var w = t.w;
      var wd = en(h('h1', 'gm-word', w.en)); app.appendChild(wd);
      app.appendChild(plays(w, false)); play(w.aid, w.say);
      app.appendChild(h('p', 'gm-hint', 'Монгол утгыг нь сонгоорой.'));
      focusEl(wd);
      options(t.opts, w.mn, function (ok) {
        done({ grade: ok ? 'g' : 'r', lg: ok ? 'm' : 'r', key: wKey(w), miss: missOf(w) });
        feedback(ok ? 'ok' : 'bad', ok ? '✓ Зөв!' : '✗ Буруу.', [wordLine(w.en, w.mn)]);
        nextBtn(go, last);
      });
    },
    recall: function (t, done, go, last) {              // монгол → англи
      var w = t.w;
      app.appendChild(h('p', 'gm-hint', 'Англиар юу гэдгийг сонгоорой.'));
      var q = h('h1', 'gm-mnp', w.mn); app.appendChild(q); bigPic(q, w); focusEl(q);
      options(t.opts, w.en, function (ok) {
        done({ grade: ok ? 'g' : 'r', key: wKey(w), miss: missOf(w) });
        feedback(ok ? 'ok' : 'bad', ok ? '✓ Зөв!' : '✗ Буруу.', [wordLine(w.en, w.mn)]);
        play(w.aid, w.say); nextBtn(go, last);
      });
    },
    quiz: function (t, done, go, last) {                // v1 сорил
      var q = t.q, audio = SOUND && C.needsAudio(q);
      if (q.text) app.appendChild(en(h('p', 'gm-text', q.text)));
      var qh = md('h1', 'gm-q', q.q); app.appendChild(qh);
      if (audio) { app.appendChild(plays(q, false)); play(q.aid, q.say); }
      focusEl(qh);
      options(C.shuffle(q.opts), q.a, function (ok) {
        done({ grade: ok ? 'g' : 'r', miss: { q: q.q, a: q.a, aid: q.aid, say: q.say, l: q.l } });
        var extra = [];
        if (!ok) { var p = h('p', '', 'Зөв хариулт: '); p.appendChild(isEn(q.a) ? en(h('b', '', q.a)) : h('b', '', q.a)); extra.push(p); }
        if (C.needsAudio(q) && q.say) { var hp = h('p', '', 'Сонсогдсон нь: '); hp.appendChild(en(h('b', '', [].concat(q.say).join(' ')))); extra.push(hp); }
        if (q.why) extra.push(md('p', '', q.why));
        feedback(ok ? 'ok' : 'bad', ok ? '✓ Зөв!' : '✗ Буруу.', extra);
        nextBtn(go, last);
      });
    },
    match: function (t, done, go, last) {              // «Өдрийн 5»: 4 хос, цаггүй
      app.appendChild(h('h1', 'gm-q', 'Англи үгийг монгол утгатай нь хослуулаарай.'));
      focusEl(app.lastChild);
      var errs = 0, bad = {};
      // Буруу хос: эхэлж дарсан үг 'r', хосын нөгөө үг 'y' (game2_fe N3 + design S6)
      board(t.ws, t.right, function (a, b) { bad[a.en] = 'r'; if (bad[b.en] !== 'r') bad[b.en] = 'y'; errs++; }, function () {
        var grade = errs === 0 ? 'g' : errs <= 2 ? 'y' : 'r';
        t.ws.forEach(function (w) { lt(wKey(w), bad[w.en] || 'm'); });
        done({ grade: grade });
        feedback(grade === 'g' ? 'ok' : grade === 'y' ? 'mid' : 'bad', grade === 'g' ? '✓ Бүгдийг алдаагүй хослууллаа!' : 'Бүх хосыг оллоо. Алдсан удаа: ' + errs + '.', t.ws.map(function (w) { return wordLine(w.en, w.mn); }));
        nextBtn(go, last);
      });
    },
    spell: function (t, done, go, last) { spellTask(t, done, go, last); },
    sent: function (t, done, go, last) { sentTask(t, done, go, last); },
    speak: function (t, done, go, last) { speakTask(t, done, go, last); },
    fix: function (t, done, go, last) {                 // game_modes v1: «Алдааг ол»
      var x = t.x, tries = 0, over = false;
      var qh = h('h1', 'gm-q', 'Өгүүлбэрийн буруу үгийг дараарай.'); app.appendChild(qh); focusEl(qh);
      var box = h('div', 'gm-opts'); app.appendChild(box);
      var clean = function (w) { return String(w).replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ''); };
      String(x.s).split(/\s+/).forEach(function (w) {
        var b = en(btn('gm-opt', w)); box.appendChild(b);
        b.onclick = function () {
          if (over || b.getAttribute('aria-disabled')) return;
          var ok = clean(w) === x.a; tries++;
          if (!ok) { b.classList.add('bad'); b.setAttribute('aria-disabled', 'true'); shake(b); fx('bad'); say('Буруу. Дахин оролдоорой.'); if (tries < 2) return; }
          over = true; if (ok) { b.classList.add('ok'); fx('ok'); }
          var grade = ok ? (tries === 1 ? 'g' : 'y') : 'r';
          done({ grade: grade, key: t.key, miss: { q: x.s, a: x.right, l: x.l } });
          var p = h('p', '', 'Зөв нь: '); p.appendChild(en(h('b', '', x.right)));
          feedback(ok ? 'ok' : 'bad', ok ? '✓ Зөв! Буруу үг: ' + x.a + ' → ' + x.fix : '✗ Буруу үг нь: ' + x.a + ' → ' + x.fix, [p, x.why ? md('p', '', x.why) : null]);
          nextBtn(go, last);
        };
      });
    },
    reply: function (t, done, go, last) {               // game_modes v1: «Хариугаа сонго»
      var x = t.x, audio = SOUND && (x.aid || x.say);
      if (x.ctx) app.appendChild(md('p', 'gm-hint', x.ctx));
      var qh = h('h1', 'gm-q', audio ? 'Сонсоод хамгийн тохирох хариуг сонгоорой.' : 'Уншаад хамгийн тохирох хариуг сонгоорой.'); app.appendChild(qh);
      if (audio) { app.appendChild(plays(x, true)); play(x.aid, x.say); } else app.appendChild(en(h('p', 'gm-text', x.say)));
      focusEl(qh);
      options(C.shuffle(x.opts), x.a, function (ok) {
        done({ grade: ok ? 'g' : 'r', key: t.key, miss: { q: x.say, a: x.a, aid: x.aid, say: x.say, l: x.l } });
        var hp = h('p', '', (x.who ? x.who + ': ' : 'Сонсогдсон нь: ')); hp.appendChild(en(h('b', '', x.say)));
        feedback(ok ? 'ok' : 'bad', ok ? '✓ Зөв!' : '✗ Буруу.', [hp, x.why ? md('p', '', x.why) : null]);
        nextBtn(go, last);
      });
    }
  };

  /* ---------- Хос олох самбар (Өдрийн 5 ба уралдаанд нийтлэг) ---------- */
  // audio: англи талын картууд зөвхөн 🔊 (Шат 3-аас, design S7). wrap.flash(w): зөв хосыг 1 секунд тодруулна.
  function board(ws, right, onMiss, onDone, onHit, audio) {
    var wrap = h('div', 'gm-match'), L = h('div', 'gm-col'), R = h('div', 'gm-col'), sel = null, left = ws.length, lock = false;
    L.setAttribute('role', 'group'); L.setAttribute('aria-label', 'Англи үгс'); R.setAttribute('role', 'group'); R.setAttribute('aria-label', 'Монгол утга');
    var all = [], ai = 0;
    var mk = function (w, side) {
      var aud = audio && side === 'en';
      var b = btn('gm-mc', aud ? '🔊' : side === 'en' ? w.en : w.mn); if (side === 'en' && !aud) b.lang = 'en';
      if (aud) { ai++; b.setAttribute('aria-label', 'Англи үг ' + ai + '. Дарж сонсоно.'); b.classList.add('aud'); }
      if (side === 'mn') { var pc = picEn(w.en); if (pc) b.insertBefore(pc, b.firstChild); }
      all.push(b);
      b.setAttribute('aria-pressed', 'false'); b._w = w; b._side = side;
      b.onclick = function () {
        if (lock || b.classList.contains('gone')) return;
        if (!sel || sel._side === side) {             // эхний сонголт (эсвэл нэг багананд солих)
          if (sel) sel.setAttribute('aria-pressed', 'false');
          if (sel === b) { sel = null; return; }
          sel = b; b.setAttribute('aria-pressed', 'true'); fx('tap');
          if (side === 'en') play(w.aid, w.say);
          return;
        }
        var a = sel; sel = null; a.setAttribute('aria-pressed', 'false');
        if (a._w === w) {
          [a, b].forEach(function (x) { x.classList.add('ok', 'pop'); x.setAttribute('aria-disabled', 'true'); });
          fx('ok'); left--; say('Зөв: ' + w.en + ' — ' + w.mn + '.');
          if (onHit) onHit(w);
          lock = true;
          setTimeout(function () { lock = false; [a, b].forEach(function (x) { x.classList.add('gone'); }); if (!left) onDone(); else { var nx = wrap.querySelector('.gm-mc:not(.gone)'); if (nx) try { nx.focus({ preventScroll: true }); } catch (e) {} } }, 260);
        } else {
          [a, b].forEach(function (x) { x.classList.add('bad'); shake(x); });
          fx('bad'); onMiss(a._w, w); say('Буруу хос. Дахин оролдоорой.');
          setTimeout(function () { [a, b].forEach(function (x) { x.classList.remove('bad'); }); }, 450);
        }
      };
      return b;
    };
    ws.forEach(function (w) { L.appendChild(mk(w, 'en')); });
    right.forEach(function (w) { R.appendChild(mk(w, 'mn')); });
    wrap.appendChild(L); wrap.appendChild(R); app.appendChild(wrap); fx('flip');
    wrap.flash = function (w) {
      var ps = all.filter(function (x) { return x._w === w && !x.classList.contains('gone'); });
      ps.forEach(function (x) { x.classList.add('hint'); });
      setTimeout(function () { ps.forEach(function (x) { x.classList.remove('hint'); }); }, 1000);
    };
    return wrap;
  }

  /* ---------- Үг угсрах ---------- */
  function spellTask(t, done, go, last) {
    var g = G, w = t.w, word = w.en, lw = word.toLowerCase(), pos = 0, errs = 0, hinted = false, finished = false;
    app.appendChild(h('p', 'gm-hint', 'Англиар бичээрэй. Үсгүүдийг зөв дарааллаар нь сонгоорой.' + (g.i === 0 && g.kind === 'spell' ? ' Үсгүүдийн дунд хэрэггүй хоёр үсэг холилдсон байна.' : '')));
    var q = h('h1', 'gm-mnp', w.mn); app.appendChild(q); bigPic(q, w);
    if (SOUND) { app.appendChild(plays(w, true)); play(w.aid, w.say); }
    var slots = h('div', 'gm-slots'); slots.setAttribute('aria-hidden', 'true');
    var sl = lw.split('').map(function () { var s = h('span', 'gm-slot', ''); slots.appendChild(s); return s; });
    app.appendChild(slots);
    var prog = h('p', 'l2-sr', ''); prog.setAttribute('aria-live', 'polite'); app.appendChild(prog);
    var tiles = h('div', 'gm-tiles'); tiles.setAttribute('role', 'group'); tiles.setAttribute('aria-label', 'Үсгүүд');
    var bs = t.tiles.map(function (x) {
      var b = btn('gm-tile', x.ch); b.lang = 'en'; b._ch = x.ch;
      b.onclick = function () { tap(b); }; tiles.appendChild(b); return b;
    });
    app.appendChild(tiles);
    var hintP = h('p', 'gm-note', ''); hintP.setAttribute('aria-live', 'polite'); app.appendChild(hintP);
    var giveUp = btn('gm-link', 'Хариуг харах', function () { reveal(); });
    app.appendChild(giveUp);
    var mark = function () { sl.forEach(function (s, i) { s.classList.toggle('next', i === pos); }); prog.textContent = 'Бичсэн нь: ' + word.slice(0, pos) + '. Үсгийн тоо: ' + lw.length + '.'; };
    var showHint = function () {
      hinted = true; bs.forEach(function (b) { b.classList.remove('hint'); });
      var nb = bs.filter(function (b) { return !b.classList.contains('used') && b._ch === lw[pos]; })[0];
      if (nb) nb.classList.add('hint');
      hintP.textContent = 'Зөвлөгөө: дараагийн үсэг нь «' + lw[pos] + '». Шараар тодруулсан үсгийг дараарай.';
    };
    function wrong(b) {
      errs++; fx('bad');
      if (b) { shake(b); b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 400); }
      if (errs >= C.SPELL_REVEAL) return reveal();     // 4 алдаа: хариуг харуулж 🟥 (design M3)
      say('Энэ үсэг биш. Дахин оролдоорой.');
      if (errs >= 2) showHint();
    }
    function tap(b) {
      if (finished || b.classList.contains('used') || G !== g || g.over) return;
      if (b._ch === lw[pos]) {
        b.classList.add('used'); b.classList.remove('hint'); b.setAttribute('aria-disabled', 'true');
        sl[pos].textContent = word[pos]; sl[pos].classList.add('on'); pos++; fx('tap');
        hintP.textContent = '';
        if (pos >= lw.length) return finish();
        mark();
        if (hinted && errs >= 2) showHint();
        var nx = bs.filter(function (x) { return !x.classList.contains('used'); })[0]; if (document.activeElement === b && nx) try { nx.focus({ preventScroll: true }); } catch (e) {}
      } else wrong(b);
    }
    function finish(revealed) {
      finished = true; giveUp.parentNode && giveUp.parentNode.removeChild(giveUp);
      bs.forEach(function (b) { b.setAttribute('aria-disabled', 'true'); b.classList.remove('hint'); });
      var grade = C.spellGrade(errs, hinted, revealed);
      done({ grade: grade, key: wKey(w), miss: missOf(w) });
      if (grade !== 'r') fx('ok');
      floatUp(q, grade === 'g' ? '+10' : grade === 'y' ? '+5' : '');
      g.onKey = null;
      feedback(grade === 'g' ? 'ok' : grade === 'y' ? 'mid' : 'bad', grade === 'g' ? '✓ Алдаагүй бичлээ!' : grade === 'y' ? '✓ Зөв бичлээ.' : 'Зөв бичих нь:', [wordLine(w.en, w.mn)]);
      say(grade === 'r' ? 'Зөв бичих нь: ' + word : 'Зөв. ' + word);
      play(w.aid, w.say); nextBtn(go, last);
    }
    function reveal() { if (finished) return; for (var i = pos; i < lw.length; i++) { sl[i].textContent = word[i]; } pos = lw.length; finish(true); }
    g.onKey = function (e) {
      if (finished) return false;
      var k = String(e.key || '').toLowerCase(); if (!/^[a-z]$/.test(k)) return false;
      var b = bs.filter(function (x) { return !x.classList.contains('used') && x._ch === k; })[0];
      if (b) tap(b); else say('Энэ үсэг хавтан дээр алга.');   // хавтан дээр байхгүй үсгийг алдаа гэж тооцохгүй
      return true;
    };
    mark(); focusEl(q);
  }

  /* ---------- Өгүүлбэр угсрах ---------- */
  function sentTask(t, done, go, last) {
    var g = G, s = t.s, tries = 0, finished = false;
    app.appendChild(h('p', 'gm-hint', 'Үгсийг дарж англи өгүүлбэр угсраарай. ' + (g.i === 0 && g.kind === 'sent' ? 'Үгсийн дунд монгол хүн ихэвчлэн алддаг илүү үг холилдсон байна.' : (t.tiles && t.tiles.length - s.t.length >= 2 ? 'Хоёр үг илүү байна.' : 'Нэг үг илүү байна.'))));
    var q = h('h1', 'gm-mnp', s.mn); app.appendChild(q);
    var ans = h('div', 'gm-ans'); ans.setAttribute('role', 'group'); ans.setAttribute('aria-label', 'Таны өгүүлбэр'); ans.dataset.empty = 'Үгээ доороос дараарай.';
    app.appendChild(ans);
    var bank = h('div', 'gm-tiles'); bank.setAttribute('role', 'group'); bank.setAttribute('aria-label', 'Үгс');
    app.appendChild(bank);
    var msg = h('p', 'gm-note', ''); msg.setAttribute('aria-live', 'polite'); app.appendChild(msg);
    var placed = [];                                   // хариултад байгаа хавтангууд (дарааллаар)
    var all = t.tiles.map(function (x) {
      var b = btn('gm-tile word', x.w); b.lang = 'en'; b._w = x.w; b.setAttribute('aria-label', x.w);
      b.onclick = function () { if (finished) return; if (b._in) out(b); else put(b); };
      bank.appendChild(b); return b;
    });
    var chk = btn('gm-btn', 'Шалгах', check); app.appendChild(chk);
    function sync() {
      while (ans.firstChild) ans.removeChild(ans.firstChild);
      placed.forEach(function (b) { ans.appendChild(b); });
      all.forEach(function (b) { if (!b._in) bank.appendChild(b); });
      chk.setAttribute('aria-disabled', placed.length ? 'false' : 'true');
    }
    function put(b) { b._in = true; placed.push(b); b.classList.remove('bad'); fx('tap'); sync(); say(b._w); try { b.focus({ preventScroll: true }); } catch (e) {} }
    function out(b) {
      b._in = false; placed.splice(placed.indexOf(b), 1); b.classList.remove('bad'); fx('tap'); sync();
      try { b.focus({ preventScroll: true }); } catch (e) {}
    }
    function check() {
      if (finished || !placed.length) return;
      var words = placed.map(function (b) { return b._w; });
      if (words.length !== s.t.length) {
        msg.textContent = words.length > s.t.length ? 'Илүү үг байрлуулсан байна. Хэрэггүй үгийг дарж буцаагаарай.' : 'Хэрэгтэй бүх үгийг байрлуулаарай.';
        say(msg.textContent); shake(ans); return;
      }
      tries++;
      if (C.sentCheck(words, s)) return finish(tries === 1 ? 'g' : 'y');
      fx('bad'); shake(ans);
      if (tries >= 2) return finish('r');
      C.sentWrongAt(words, s).forEach(function (i) { if (placed[i]) placed[i].classList.add('bad'); });
      var usedDecoy = words.indexOf(s.d) >= 0 || (s.d2 && words.indexOf(s.d2) >= 0);   // game_modes v1
      msg.textContent = usedDecoy ? 'Бараг болсон. Энэ өгүүлбэрт хэрэггүй үг орсон байна. Улаанаар тэмдэглэсэн үгсийг засаад дахин шалгаарай.' : 'Бараг болсон. Улаанаар тэмдэглэсэн үгсийн байрыг засаад дахин шалгаарай.';
      say(msg.textContent);
    }
    function finish(grade) {
      finished = true; g.onKey = null;
      all.forEach(function (b) { b.setAttribute('aria-disabled', 'true'); });
      if (chk.parentNode) chk.parentNode.removeChild(chk); msg.textContent = '';
      done({ grade: grade, key: sKey(s), miss: { en: s.en, mn: s.mn, aid: s.aid, say: s.say, l: s.l } });
      if (grade !== 'r') { fx('ok'); placed.forEach(function (b) { b.classList.add('ok'); }); floatUp(q, grade === 'g' ? '+10' : '+5'); }
      var full = h('p', ''); full.appendChild(en(h('b', '', s.en)));
      var extra = [full];
      if (grade === 'r' || placed.some(function (b) { return b._w === s.d || (s.d2 && b._w === s.d2); }) || tries > 1) extra.push(s.why);
      feedback(grade === 'g' ? 'ok' : grade === 'y' ? 'mid' : 'bad', grade === 'g' ? '✓ Зөв!' : grade === 'y' ? '✓ Хоёр дахь оролдлогоор зөв.' : '✗ Зөв өгүүлбэр нь:', extra);
      say(grade === 'r' ? 'Зөв өгүүлбэр нь: ' + s.en : 'Зөв. ' + s.en);
      play(s.aid, s.say); nextBtn(go, last);
    }
    g.onKey = function (e) {
      if (finished) return false;
      if (e.key === 'Backspace' && placed.length) { out(placed[placed.length - 1]); return true; }
      if (e.key === 'Enter' && document.activeElement === chk) return false;
      return false;
    };
    sync(); focusEl(q);
  }

  /* ---------- Хэлээд үз ----------
     Үр дүнг хэзээ ч ✗/🟥/«алдсан» гэж харуулахгүй (design M10). «Өдрийн 5»-д: 's' хэлсэн (🎤), 'n' алгассан (·), оноонд орохгүй (design M4).
     Бусад үед: 3★ → 'g', бусад хэлсэн → 'y', алгассан → 'n'. Туршлагын оноо: хэлсэн бүрт 15, 3★ бол +5. */
  function speakTask(t, done, go, last) {
    var g = G, s = t.s, tier = speakTier(), best = 0, takes = 0, heard = false, finished = false, myUrl = null, B = null, daily = g.kind === 'daily';
    var key = s.id ? sKey(s) : wKey(s), again = { en: s.en, mn: s.mn, aid: s.aid, say: s.say };
    if (tier === 'C') return speakSelf(t, done, go, last);
    app.appendChild(h('p', 'gm-hint', 'Загварыг сонсоод чангаар хэлээрэй.'));
    var line = en(h('h1', 'gm-say', s.en)); app.appendChild(line);
    app.appendChild(h('p', 'gm-sub', s.mn));
    app.appendChild(plays(s, true));
    app.appendChild(h('p', 'gm-note', tier === 'A'
      ? 'Чангаар, тайван хэлээрэй. Хөтөч яриаг үргэлж зөв таньж чаддаггүй тул одыг зөвхөн чиглүүлэг гэж үзээрэй.'
      : 'Чангаар, тайван хэлээрэй. Дараа нь өөрийн бичлэгийг загвартай харьцуулж сонсоорой.'));
    if (tier === 'A' && !sget('micNote', 0)) { sset('micNote', 1); app.appendChild(h('p', 'gm-note gm-tip', 'Хөтөч заримдаа зөв хэлсэн үгийг ч танихгүй. Энэ нь таны алдаа биш.')); }
    var out = h('div', ''); out.setAttribute('aria-live', 'polite'); app.appendChild(out);
    var mic = btn('gm-btn gm-mic', tier === 'A' ? '🎤 Хэлэх' : '🎤 Бичлэг хийх', function () { if (!rec) (tier === 'A' ? listen : record)(); else stopRec2(); });
    app.appendChild(mic);
    var skip = btn('gm-link', 'Одоо чангаар ярих боломжгүй байна', function () { if (finished) return; best = 0; heard = false; end(true, true); });
    app.appendChild(skip);
    var tools = h('div', ''); app.appendChild(tools);
    focusEl(line); play(s.aid, s.say);
    function cleanup() { if (myUrl) { try { URL.revokeObjectURL(myUrl); } catch (e) {} myUrl = null; } if (B) { try { B.pause(); } catch (e) {} } }
    function micErr(name) {
      mic.classList.remove('on'); mic.textContent = tier === 'A' ? '🎤 Дахин хэлэх' : '🎤 Дахин бичлэг хийх';
      out.textContent = '';
      var denied = name === 'not-allowed' || name === 'NotAllowedError' || name === 'service-not-allowed' || name === 'SecurityError';
      out.appendChild(h('p', 'gm-risk', denied
        ? 'Та микрофон ашиглах зөвшөөрөл өгөөгүй байна. Загварыг сонсоод өөрөө чангаар давтаарай.'
        : name === 'no-speech' ? 'Дуу сонсогдсонгүй. Микрофондоо ойртож, дахин хэлээрэй.' : 'Микрофон ажилласангүй. Дахин оролдоорой.'));
      if (denied) out.appendChild(btn('gm-btn sec', 'Микрофонгүйгээр хэлэх', function () { if (finished) return; finished = true; stopRec(); cleanup(); g.head(); speakSelf(t, done, go, last); }));
    }
    function listen() {                               // Tier A: SpeechRecognition (en-GB)
      stop();
      var sr; try { sr = new SR(); } catch (e) { return micErr('x'); }
      sr.lang = 'en-GB'; sr.interimResults = false; sr.maxAlternatives = 5; sr.continuous = false;
      var got = false; rec = { sr: sr };
      sr.onresult = function (e) {
        got = true; var alts = [];
        if (sndBusy() || Date.now() - LASTSND < 300) { rec = null; mic.classList.remove('on'); mic.textContent = '🎤 Дахин хэлэх'; out.textContent = ''; out.appendChild(h('p', 'gm-risk', 'Загварын дуу микрофонд орчихлоо. Дуу дууссаны дараа хэлэх товчийг дараад өөрөө хэлээрэй.')); return; }
        try { var r0 = e.results[0]; for (var i = 0; i < r0.length; i++) alts.push(r0[i].transcript); } catch (x) {}
        rec = null; mic.classList.remove('on');
        if (G === g && !g.over && !finished) show(C.spCompare(s.en, alts));
      };
      sr.onerror = function (e) { rec = null; if (G === g && !g.over && !finished) micErr(e && e.error); };
      sr.onend = function () { if (rec && rec.sr === sr) rec = null; mic.classList.remove('on'); if (!got && G === g && !g.over && !finished && mic.textContent.indexOf('Сонсож') >= 0) micErr('no-speech'); };
      var gap = Math.max(0, 700 - (Date.now() - LASTSND)); mic.textContent = 'Сонсож байна… (дарвал зогсоно)'; mic.classList.add('on');
      setTimeout(function () { if (!rec || rec.sr !== sr) return; try { sr.start(); say('Одоо хэлээрэй.'); } catch (e) { rec = null; micErr('x'); } }, gap);
    }
    function show(r) {
      takes++; out.textContent = '';
      while (line.firstChild) line.removeChild(line.firstChild);
      r.words.forEach(function (x, i) {
        var sp = h('span', x.ok ? 'ok' : 'miss', x.w); line.appendChild(sp); if (i < r.words.length - 1) line.appendChild(document.createTextNode(' '));
      });
      if (r.words.some(function (x) { return x.ok; })) heard = true;     // ≥1 үг танигдсан = хэлсэн
      best = Math.max(best, r.stars);
      var st = h('p', 'gm-stars', '★★★'.slice(0, r.stars) + '☆☆☆'.slice(0, 3 - r.stars)); st.setAttribute('aria-label', 'Авсан од: ' + r.stars + '. Хамгийн ихдээ 3 од авна.'); out.appendChild(st);
      var miss = r.words.filter(function (x) { return !x.ok; }).map(function (x) { return x.w.replace(/[.,!?]/g, ''); });
      out.appendChild(h('p', 'gm-sub', r.stars === 3 ? 'Маш сайн! Таны хэлсэн үг бүр танигдлаа.' : r.stars === 2 ? 'Сайн байна! Шар зураастай үгсээ дахин нэг хэлээд үзээрэй.' : 'Сайн оролдлоо. Загварыг удаан сонсоод дахин хэлээрэй.'));
      if (miss.length) { var mp = h('p', 'gm-note', 'Дахин хэлж үзэх үг: '); mp.appendChild(en(h('b', '', miss.join(', ')))); out.appendChild(mp); }
      fx(r.stars === 3 ? 'ok' : 'tap');
      say(r.stars === 3 ? 'Маш сайн! 3 од.' : 'Од: ' + r.stars + '. Дахин хэлж үзэх үг: ' + miss.join(', '));
      mic.textContent = '🎤 Дахин хэлэх';
      if (r.stars === 3 || takes >= 3) end(); else ensureNext();
    }
    var nb = null;
    function ensureNext() { if (nb) return; nb = btn('gm-btn sec', last ? 'Дүнгээ харах' : 'Үргэлжлүүлэх', function () { end(true); }); app.appendChild(nb); }
    function end(user, skipped) {
      if (finished) return; finished = true; stopRec(); cleanup();
      var did = !skipped && (heard || (tier === 'B' && takes > 0));
      var grade = daily ? (did ? 's' : 'n') : !did ? 'n' : best >= 3 ? 'g' : 'y';
      if (did) { g.spoke++; if (best >= 3) g.stars3++; }
      if (!did || best < 3) g.again.push(again);
      done({ grade: grade, key: key, lg: best >= 3 ? 'g' : 'y', pts: did ? 15 + (best >= 3 ? 5 : 0) : 0 });
      if (mic.parentNode) mic.parentNode.removeChild(mic); if (skip.parentNode) skip.parentNode.removeChild(skip);
      if (user) return go();
      if (nb && nb.parentNode) nb.parentNode.removeChild(nb);
      nextBtn(go, last);
    }
    function record() {                               // Tier B: MediaRecorder + загвар, дараа нь миний бичлэг
      stop();
      var chunks = [];
      try {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          if (G !== g || g.over || finished) { stream.getTracks().forEach(function (x) { x.stop(); }); return; }
          var mr; try { mr = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(function (x) { x.stop(); }); return micErr('x'); }
          rec = { mr: mr, stream: stream };
          mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          mr.onstop = function () {
            try { stream.getTracks().forEach(function (x) { x.stop(); }); } catch (e) {}
            rec = null; mic.classList.remove('on'); mic.textContent = '🎤 Дахин бичлэг хийх';
            if (G !== g || g.over || finished || !chunks.length) return;
            cleanup(); try { myUrl = URL.createObjectURL(new Blob(chunks, { type: chunks[0].type || 'audio/webm' })); } catch (e) { return micErr('x'); }
            takes++; selfCheck();
          };
          mr.start(); mic.classList.add('on'); mic.textContent = '⏹ Зогсоох'; say('Бичлэг эхэллээ. Одоо хэлээрэй.');
          rec.to = setTimeout(function () { stopRec2(); }, Math.max(3000, s.en.split(' ').length * 700 + 2000));
        }, function (e) { micErr(e && e.name); });
      } catch (e) { micErr('x'); }
    }
    function stopRec2() { if (!rec) return; if (rec.sr) { try { rec.sr.stop(); } catch (e) {} return; } if (rec.mr && rec.mr.state !== 'inactive') { clearTimeout(rec.to); try { rec.mr.stop(); } catch (e) {} } }
    function playMine(then) { if (!myUrl) return; stop(); try { if (!B) { B = new Audio(); B.setAttribute('playsinline', ''); } B.onended = then || null; B.src = myUrl; var p = B.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    function selfCheck() {
      tools.textContent = '';
      var row = h('div', 'gm-row');
      row.appendChild(btn('gm-tog', '▶ Миний бичлэг', function () { playMine(); }));
      if (SOUND) row.appendChild(btn('gm-tog', '🔁 Загвар, дараа нь миний бичлэг', function () { play(s.aid, s.say, false, function () { setTimeout(function () { playMine(); }, 300); }); }));
      tools.appendChild(row);
      tools.appendChild(h('p', 'gm-q', 'Таны дуудлага загвартай ойролцоо байна уу?'));
      tools.appendChild(btn('gm-btn', '👍 Тийм, ойролцоо байна', function () { best = 3; end(); }));
      tools.appendChild(btn('gm-btn sec', 'Арай өөр байна. Үргэлжлүүлэх', function () { best = Math.max(best, 2); end(true); }));
      say('Бичлэг бэлэн боллоо. Өөрийн бичлэгийг загвартай харьцуулж сонсоорой.');
    }
    g.onKey = null;
  }
  // Tier C (микрофонгүй, Facebook дотор): загварыг сонсоод 2 удаа чангаар хэлээд «✓ Хэллээ» (design S1). Өгүүлбэрийн урттай
  // тэнцэх хугацаа өнгөрөхөөс өмнө товч идэвхгүй: хурдан дарж оноо хуримтлуулахаас сэргийлнэ.
  function speakSelf(t, done, go, last) {
    var g = G, s = t.s, daily = g.kind === 'daily', finished = false;
    var key = s.id ? sKey(s) : wKey(s), again = { en: s.en, mn: s.mn, aid: s.aid, say: s.say };
    app.appendChild(h('p', 'gm-hint', SOUND ? 'Загварыг сонсоод чангаар 2 удаа давтан хэлээрэй.' : 'Энэ өгүүлбэрийг чангаар 2 удаа хэлээрэй.'));
    var line = en(h('h1', 'gm-say', s.en)); app.appendChild(line);
    app.appendChild(h('p', 'gm-sub', s.mn));
    if (SOUND) { app.appendChild(plays(s, true)); play(s.aid, s.say); }
    app.appendChild(h('p', 'gm-note', 'Энд таны дуудлагыг шалгахгүй. Чангаар хэлсэн бол «✓ Хэллээ» товчийг дараарай.'));
    var wait = 1500 + 600 * s.en.split(/\s+/).length * 2, ok = btn('gm-btn', '✓ Хэллээ', function () {
      if (finished || ok.getAttribute('aria-disabled') === 'true') return; fin(true);
    });
    ok.setAttribute('aria-disabled', 'true'); app.appendChild(ok);
    setTimeout(function () { if (G === g && !finished) ok.setAttribute('aria-disabled', 'false'); }, wait);
    var sk = btn('gm-link', 'Алгасах', function () { if (!finished) fin(false); }); app.appendChild(sk);
    focusEl(line);
    function fin(did) {
      finished = true;
      if (did) g.spoke++; else g.again.push(again);
      done({ grade: daily ? (did ? 's' : 'n') : did ? 'y' : 'n', key: key, lg: 'y', pts: did ? 15 : 0 });
      [ok, sk].forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); });
      if (did) { fx('ok'); floatUp(line, '+15'); }
      feedback(did ? 'ok' : 'mid', did ? '✓ Сайн байна! Та чангаар хэллээ.' : 'Энэ удаа алгаслаа. Дараа дахин хэлж үзээрэй.', []);
      nextBtn(go, last);
    }
    g.onKey = null;
  }

  /* ---------- Дүрэм ба 3-2-1 ---------- */
  // Тоглоом бүрийн анхны удаад дүрмийг уншаад «Эхлэх» дарна; дараагийн удаа шууд 3-2-1 (дүрэм нь доор бичигдэнэ).
  function intro(then) {
    var g = G, k = g.kind;
    if (sget('seen:' + k, 0)) return countdown(3, then);
    fresh();
    header(k === 'race' ? '1 минутын уралдаан' : 'Хос олох уралдаан', '');
    var t = h('h1', 'gm-q gm-cta-h', CTA[k][0]); app.appendChild(t);   // game_cta
    app.appendChild(h('p', 'gm-val', ctaVal(k)));
    app.appendChild(h('h2', 'gm-rules-h', 'Дүрэм'));
    app.appendChild(h('p', 'gm-rules', RULES[k]));
    if (g.ch) app.appendChild(h('p', 'gm-sub', 'Найзын тань амжилт: ' + C.scoreText(k, g.ch.s) + '. Үүнийг давж үзээрэй.'));
    app.appendChild(btn('gm-btn coral', 'Эхлэх', function () { if (G !== g || g.over) return; sset('seen:' + k, 1); countdown(3, then); }));
    focusEl(t);
  }
  function countdown(n, then) {
    var g = G; fresh();
    header(g.kind === 'race' ? 'Уралдаан эхлэх гэж байна' : 'Хос олох уралдаан эхлэх гэж байна', '');
    var c = h('h1', 'gm-count', String(n)); c.setAttribute('aria-live', 'off'); app.appendChild(c);
    app.appendChild(h('p', 'gm-hint', g.kind === 'race' ? 'Англи үгийн монгол утгыг аль болох хурдан сонгоорой.' : 'Англи үгийг монгол утгатай нь аль болох хурдан хослуулаарай.'));
    if (g.ch) app.appendChild(h('p', 'gm-sub', 'Найзын тань амжилт: ' + C.scoreText(g.kind, g.ch.s) + '. Үүнийг давж үзээрэй.'));
    app.appendChild(h('p', 'gm-note', RULES[g.kind]));
    focusEl(c); fx('count', n);
    setTimeout(function () {
      if (G !== g || g.over) return;
      if (n > 1) return countdown(n - 1, then);
      then();
    }, 700);
  }

  /* ---------- 1 минутын уралдаан (v1 дүрэм + ×2/×3 + хурдны оноо) ---------- */
  var timeEl = null, barEl = null, penEl = null, ringEl = null;
  function raceStart() {
    var g = G, now = nowMs();
    g.clock = new C.Clock(C.RACE_SEC, now); if (document.hidden) g.clock.pause(now);
    g.tick = raceTick; g.qi = 0;
    clearInterval(timer); timer = setInterval(raceTick, 250);
    raceQ();
  }
  function raceTick() {
    var g = G; if (!g || g.kind !== 'race' || g.over || !g.clock) return;
    var now = nowMs(), left = g.clock.left(now);
    if (timeEl) { timeEl.textContent = left + ' с'; timeEl.classList.toggle('low', left <= 10); }
    if (ringEl) ringEl.set(g.clock.frac(now), left <= 10);
    if (left <= 5 && left > 0 && g.lastTick !== left) { g.lastTick = left; fx('tick', left); }
    if (barEl) barEl.style.width = (g.clock.frac(now) * 100) + '%';
    if (left <= 10 && !g.warned && left > 0) { g.warned = true; say('10 секунд үлдлээ.'); }
    if (left <= 0) raceEnd();
  }
  function raceQ() {
    var g = G; if (!g || g.over) return;
    if (g.i >= g.pool.length) { var lastW = g.pool[g.pool.length - 1]; g.pool = C.shuffle(DATA.words, C.rng(g.seed + ':re:' + g.qi)); if (g.pool[0] === lastW && g.pool.length > 1) g.pool.push(g.pool.shift()); g.i = 0; }
    var w = g.pool[g.i++], qi = g.qi++; fresh();
    var hd = header('Оноо: ' + g.score, g.clock.left(nowMs()) + ' с'); timeEl = hd.right; timeEl.setAttribute('aria-hidden', 'true');
    penEl = h('span', 'gm-pen', ''); penEl.setAttribute('aria-hidden', 'true'); hd.top.insertBefore(penEl, timeEl);
    ringEl = FXL && FXL.ring ? FXL.ring() : null; if (ringEl) hd.top.insertBefore(ringEl.el, timeEl);
    barEl = bar(g.clock.frac(nowMs()));
    if (g.ch) app.appendChild(h('p', 'gm-opp', '🏁 ' + (g.ch.n || 'Найз тань') + ': ' + g.ch.s + ' оноо'));   // давах тоо харагдана (design S10)
    var m = C.comboMult(g.run);
    app.appendChild(h('p', 'gm-streak' + (g.run >= 6 ? ' hot x3' : g.run >= 3 ? ' hot' : ''), g.run >= 3 ? '🔥 Дараалан ' + g.run + ' удаа зөв · ×' + m : ''));
    var wd = en(h('h1', 'gm-word', w.en)); app.appendChild(wd);
    if (SOUND) app.appendChild(plays(w, false));
    app.appendChild(h('p', 'gm-hint', typeof w.n === 'number' ? 'Энэ ямар тоо вэ?' : 'Монгол утгыг нь сонгоорой.'));
    focusEl(wd); raceTick();
    play(w.aid, w.say); preload(g.pool[g.i] || null);
    var shown = nowMs(), paused0 = g.clock.paused;
    options(C.distract(w, 'mn', 4, DATA.words, C.rng(g.seed + ':q:' + qi)), w.mn, function (ok) {
      if (g.over) return;
      g.n++;
      if (ok) {
        g.ok++; g.run++; if (g.run > g.maxRun) g.maxRun = g.run;
        var pts = C.racePoints(g.run, paused0 ? 99999 : nowMs() - shown); g.score += pts;
        floatUp(wd, '+' + pts);
        var rp = picEn(w.en); if (rp) { rp.className += ' pop'; wd.appendChild(rp); }
        if (g.run === 3 || g.run === 6 || (g.run >= 10 && g.run % 5 === 0)) {
          fx(g.run >= 6 ? 'streak' : 'combo', g.run);
          burst(wd, g.run >= 10 ? '🔥 ' + g.run : '×' + C.comboMult(g.run), g.run >= 6);
          say(g.run === 3 ? 'Дараалан 3 удаа зөв! Одоо хариулт бүрт 2 дахин их оноо авна.' : g.run === 6 ? 'Дараалан 6 удаа зөв! Одоо хариулт бүрт 3 дахин их оноо авна.' : 'Гайхалтай! Дараалан ' + g.run + ' удаа зөв!');
        }
        lt(wKey(w), 'm');
      } else {
        g.run = 0; if (!g.miss.some(function (x) { return x.en === w.en; })) g.miss.push(missOf(w));
        g.clock.penalty(C.PENALTY_MS); lt(wKey(w), 'r');
        if (penEl) { var pe = penEl; pe.textContent = '−3 с'; setTimeout(function () { pe.textContent = ''; }, 800); }
        raceTick();
      }
      setTimeout(function () { if (G === g && !g.over) raceQ(); }, ok ? 350 : 1300);
    });
  }
  // «Цаг дууслаа!» гэсэн богино мөч (0,8 с), дараа нь дүн (design S3)
  function raceEnd() {
    var g = G; if (!g || g.over) return; g.over = true; clearInterval(timer); timer = null; stop();
    fresh(); var t = h('h1', 'gm-count gm-timeup', 'Цаг дууслаа!'); app.appendChild(t); focusEl(t); fx('timeup');
    setTimeout(function () { if (G === g) results(g); }, 800);
  }

  /* ---------- Хос олох уралдаан ---------- */
  function matchStart() {
    var g = G, now = nowMs();
    g.watch = new C.Watch(now); g.round = 0; g.pairs = 0; g.tick = matchTick;
    if (document.hidden) g.watch.pause(now);
    clearInterval(timer); timer = setInterval(matchTick, 100);
    matchRound();
  }
  function matchTick() {
    var g = G; if (!g || g.kind !== 'match' || g.over || !g.watch) return;
    var now = nowMs();
    if (timeEl) timeEl.textContent = C.secs(Math.floor(g.watch.ms(now) / 100)) + ' с';
    if (g.rclock) {
      if (barEl) barEl.style.width = (g.rclock.frac(now) * 100) + '%';
      var l = g.rclock.left(now);
      if (ringEl) ringEl.set(g.rclock.frac(now), l <= 5);
      if (l <= 5 && l > 0 && g.lastTick !== l) { g.lastTick = l; fx('tick', l); }
      if (l <= 5 && !g.warned && l > 0) { g.warned = true; say('5 секунд үлдлээ.'); }
      if (l <= 0) { g.timeout = true; matchEnd(false); }
    }
  }
  function matchRound() {
    var g = G; if (!g || g.over) return;
    if (g.round >= g.rounds.length) return matchEnd(true);
    var ws = g.rounds[g.round], now = nowMs(); fresh(); g.warned = false;
    g.rclock = new C.Clock(C.MATCH_LIMIT[g.round] || 25, now); if (document.hidden) g.rclock.pause(now);
    var hd = header('Тойрог ' + (g.round + 1) + '/' + g.rounds.length, ''); timeEl = hd.right; timeEl.setAttribute('aria-hidden', 'true');
    penEl = h('span', 'gm-pen', ''); penEl.setAttribute('aria-hidden', 'true'); hd.top.insertBefore(penEl, timeEl);
    ringEl = FXL && FXL.ring ? FXL.ring() : null; if (ringEl) hd.top.insertBefore(ringEl.el, timeEl);
    g.lastTick = 0; barEl = bar(1);
    var aud = SOUND && lv() >= UNLOCK.match[0] && g.round === g.rounds.length - 1;
    var q = h('h1', 'gm-q', (aud ? 'Англи үгийг сонсоод хосыг нь олоорой. ' : 'Хосыг нь олоорой. ') + 'Энэ тойрогт ' + (C.MATCH_LIMIT[g.round] || 25) + ' секунд өгнө.'); app.appendChild(q); focusEl(q);
    var bad = {}, rw = 0, bd;
    // Буруу хос: нийт ба тойргийн цагт +2 с; тойрогт 3 буруу тутамд зөв хосыг 1 с үзүүлж +4 с (design M2)
    bd = board(C.shuffle(ws, C.rng(g.seed + ':L' + g.round)), C.shuffle(ws, C.rng(g.seed + ':R' + g.round)), function (a, b) {
      if (g.over) return; var pen = C.MATCH_PEN; g.n++; g.run = 0; rw++; g.wrongs++;
      bad[a.en] = 'r'; if (bad[b.en] !== 'r') bad[b.en] = 'y';
      if (!g.miss.some(function (x) { return x.en === a.en; })) g.miss.push(missOf(a));
      if (rw % C.MATCH_CAP === 0) { pen += C.MATCH_CAP_PEN; bd.flash(a); say('Зөв хос: ' + a.en + ' — ' + a.mn + '.'); }
      g.watch.penalty(pen); if (g.rclock) g.rclock.penalty(pen);
      if (penEl) { var pe = penEl; pe.textContent = '+' + pen / 1000 + ' с'; setTimeout(function () { pe.textContent = ''; }, 800); }
      matchTick();
    }, function () {
      if (g.over) return;
      ws.forEach(function (w) { lt(wKey(w), bad[w.en] || 'm'); });
      g.round++; g.rclock = null;
      if (g.round < g.rounds.length) { fx('combo', g.round * 2); say('Тойрог дууслаа. Дараагийн тойрогт хугацаа бага өгнө.'); }
      setTimeout(function () { if (G === g && !g.over) matchRound(); }, 300);
    }, function (w) { if (g.over) return; g.pairs++; g.n++; g.ok++; g.run++; if (g.run > g.maxRun) g.maxRun = g.run; if (!bad[w.en]) g.clean++; }, aud);
    matchTick();
  }
  function matchEnd(complete) {
    var g = G; if (!g || g.over) return;
    g.over = true; clearInterval(timer); timer = null; stop();
    g.done = complete; g.ms = g.watch.ms(nowMs());
    g.score = complete ? Math.max(50, Math.round(g.ms / 100)) : 0;
    results(g);
  }

  function finish() { var g = G; if (!g || g.over) return; g.over = true; stop(); stopRec(); results(g); }

  /* ---------- Дүн ---------- */
  function xpOf(g) { return C.xpFor(g.kind, { ok: g.ok, res: g.res, clean: g.clean, wrongs: g.wrongs, done: g.done, ms: g.ms, spoke: g.spoke, stars3: g.stars3, practice: g.practice }); }
  // Урилгын ба өнгөрсөн өдрийн параметрийг хаягаас хасна (тоглосны дараа дахин гарахгүй, design S10)
  function stripParams() {
    try {
      var q = location.search.replace(/^\?/, '').split('&').filter(function (p) { return p && !/^(ch|k|s|i|n|d|lv)=/.test(p); }).join('&');
      history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
    } catch (e) {}
  }
  function legend(res) {
    var ul = h('ul', 'gm-legend');
    [['🟩', 'нь эхний оролдлогоор зөв хариулсныг илэрхийлнэ.'], ['🟨', 'нь зөвлөгөө авч эсвэл хоёр дахь оролдлогоор зөв хариулсныг илэрхийлнэ.'], ['🟥', 'нь алдсаныг илэрхийлнэ.'], ['🎤', 'нь ярих даалгаврыг чангаар хэлснийг илэрхийлнэ. Энэ нь оноонд орохгүй.']]
      .forEach(function (x) { var li = h('li'), e = h('span', 'gm-lg-i', x[0]); e.setAttribute('aria-hidden', 'true'); li.appendChild(e); li.appendChild(h('span', '', x[1])); ul.appendChild(li); });
    return ul;
  }
  function missList(title, list, note) {
    app.appendChild(h('h2', 'gm-h2', title));
    var ul = h('ul', 'gm-miss'), MAX = 5;
    list.forEach(function (m, i) {
      var li = h('li');
      if (SOUND && (m.aid || m.say || m.en)) { var p = btn('gm-mini', '🔊', function () { play(m.aid, m.say || m.en); }); p.setAttribute('aria-label', 'Сонсох'); li.appendChild(p); }
      var t = h('span');
      if (m.en) { t.appendChild(en(h('b', '', m.en))); t.appendChild(document.createTextNode(' — ' + m.mn)); }
      else { t.appendChild(md('span', '', m.q)); t.appendChild(document.createTextNode(' → ')); t.appendChild(isEn(m.a) ? en(h('b', '', m.a)) : h('b', '', m.a)); }
      li.appendChild(t); if (i >= MAX) li.hidden = true; ul.appendChild(li);
    });
    app.appendChild(ul);
    if (list.length > MAX) {                           // эхний 5, үлдсэнийг дарж харна (design M6)
      var more = btn('gm-link', 'Үлдсэнийг харах (' + (list.length - MAX) + ')', function () { Array.prototype.forEach.call(ul.children, function (li) { li.hidden = false; }); if (more.parentNode) more.parentNode.removeChild(more); });
      app.appendChild(more);
    }
    if (note) app.appendChild(h('p', 'gm-note', note));
  }
  function results(g) {
    fresh(); g.onKey = null;
    try { if (window.ZTTMistakes) (g.miss || []).forEach(function (x) { ZTTMistakes.add({ en: x.en || x.a, mn: x.mn || x.q || '', source: 'game', lessonId: x.l || '' }); }); } catch (e) {}   // owner_layout v1: нэг алдааны жагсаалт
    var k = g.kind, secsPlayed = Math.round((nowMs() - g.t0) / 1000);
    var aw = award(g, xpOf(g));
    stat('game_end', { form: k, total: k === 'match' ? g.pairs : k === 'daily' ? C.gridScore(g.res) : k === 'speak' ? g.spoke : g.score, n: g.n, secs: secsPlayed, run: g.maxRun, chal: g.ch ? 1 : 0 });
    app.appendChild(brandLink());
    var sc, lower = C.lowerBetter(k), best = sget(bestKey(k), null), up = false, first = false;
    if (typeof best !== 'number' || !isFinite(best)) best = null;   // эвдэрсэн хадгалалт (game2_fe N2)
    var hasBest = k === 'race' || k === 'spell' || k === 'sent' || k === 'listen' || k === 'quiz' || k === 'fix' || k === 'reply' || (k === 'match' && g.done);
    if (hasBest) { first = best == null; up = C.isBest(g.score, best, lower); if ((first && g.score > 0) || up) sset(bestKey(k), g.score); }
    if (k === 'daily') {
      var no = C.dayNo(g.day);
      sc = h('h1', 'gm-score', C.gridScore(g.res) + '/' + C.D5_SCORED); app.appendChild(sc);
      app.appendChild(h('p', 'gm-score-t', 'Өдрийн 5 · №' + no + (g.practice ? ' (дасгал)' : '')));
      var gr = h('p', 'gm-big-grid', C.grid(g.res)); gr.setAttribute('aria-hidden', 'true'); app.appendChild(gr);
      app.appendChild(h('p', 'gm-sub', 'Та ' + C.D5_SCORED + ' асуултаас ' + C.gridScore(g.res) + ' асуултад зөв хариуллаа.' + (C.spoke(g.res[4]) ? ' Мөн ярих даалгаврыг хийлээ.' : '')));
      app.appendChild(legend(g.res));
    } else if (k === 'match') {
      sc = h('h1', 'gm-score', g.done ? C.secs(g.score) : String(g.pairs)); app.appendChild(sc);
      app.appendChild(h('p', 'gm-score-t', g.done ? 'секундэд бүх 15 хосыг оллоо' : 'хос оллоо. Тойргийн цаг дууссан тул тоглоом зогслоо.'));
    } else if (k === 'speak') {
      sc = h('h1', 'gm-score', g.spoke + '/' + g.tasks.length); app.appendChild(sc);
      app.appendChild(h('p', 'gm-score-t', 'өгүүлбэрийг чангаар хэллээ'));
    } else {
      sc = h('h1', 'gm-score', String(g.score)); app.appendChild(sc);
      app.appendChild(h('p', 'gm-score-t', 'оноо'));
      if (k === 'race') { app.appendChild(h('p', 'gm-rank', C.rank(g.ok))); app.appendChild(h('p', 'gm-sub', '1 минутад зөв олсон үг: ' + g.ok + '.')); }
      else if (g.tasks) app.appendChild(h('p', 'gm-sub', 'Та ' + g.tasks.length + ' даалгавраас ' + g.ok + ' даалгаврыг зөв гүйцэтгэлээ.'));
    }
    if (sc) { sc.classList.add('gm-pop'); try { if (FXL && FXL.countUp) FXL.countUp(sc); } catch (e) {} }
    if (hasBest) app.appendChild(h('p', 'gm-sub', first ? 'Энэ бол таны анхны амжилт. Дахин тоглоод ахиулаарай!' : up ? '🎉 Та дээд амжилтаа шинэчиллээ!' : 'Таны дээд амжилт: ' + C.scoreText(k, best) + '.'));
    if (k === 'race' && g.maxRun >= 3) app.appendChild(h('p', 'gm-sub', 'Та хамгийн ихдээ ' + g.maxRun + ' удаа дараалан зөв хариуллаа.'));
    // Явцын мэдээ: «оноо» = тоглоомын оноо, «туршлагын оноо» = шат ахиулах оноо (design S2)
    app.appendChild(h('p', 'gm-gain', '+' + aw.xp + ' туршлагын оноо'));
    var s1 = strength(); if (g.str0 != null && s1 > g.str0) app.appendChild(h('p', 'gm-sub', '💪 Шинээр ' + (s1 - g.str0) + ' үг бататгагдлаа. Таны цээжилсэн үг: ' + s1 + '/' + DATA.words.length + '.'));
    if (aw.lvUp) { app.appendChild(h('p', 'gm-rank', 'Баяр хүргэе! Та шинэ зэрэгт хүрлээ: Зэрэг ' + aw.lvUp + '.')); fx('level'); }
    var sp = aw.streak;
    if (sp.ev === 'freeze') app.appendChild(h('p', 'gm-sub', 'Та өчигдөр тоглоогүй ч хамгаалалт ашиглагдаж, тасралтгүй өдрийн тоо тань хадгалагдлаа.'));
    if (sp.ev !== 'same') app.appendChild(h('p', 'gm-sub', sp.st.s >= 2 ? '🔥 Та ' + sp.st.s + ' өдөр тасралтгүй тоглолоо.' : '🔥 Тасралтгүй өдрийн тоолол эхэллээ! Маргааш дахин тоглоод тоогоо нэмэгдүүлээрэй.'));
    if (sp.earned) app.appendChild(h('p', 'gm-sub', '🛡 Та 7 өдөр тасралтгүй тоглосон тул нэг хамгаалалт авлаа. Хэрэв нэг өдөр тоглож амжихгүй бол хамгаалалт ашиглагдаж, тасралтгүй өдрийн тоо тань хадгалагдана.'));
    if (aw.goal) app.appendChild(h('p', 'gm-sub', '✅ Та өдрийн зорилтоо биелүүллээ.'));
    if (up) { confetti(); fx('win'); } else if (!aw.lvUp) fx('finish');
    // Найзын урилга: хажуу хажуудаа
    if (g.ch && C.MODE_NAME[k]) {
      var mine = k === 'match' && !g.done ? null : g.score;
      var vs = h('div', 'gm-vs'), me = h('div'), fr = h('div'), cmp = mine == null ? -1 : C.chalCmp(k, mine, g.ch.s);
      me.appendChild(h('b', '', mine == null ? '—' : (k === 'match' ? C.secs(mine) : String(mine)))); me.appendChild(h('span', '', 'Та'));
      fr.appendChild(h('b', '', k === 'match' ? C.secs(g.ch.s) : String(g.ch.s))); fr.appendChild(h('span', '', g.ch.n || 'Найз тань'));
      if (cmp > 0) me.className = 'win'; else if (cmp < 0) fr.className = 'win';
      vs.appendChild(me); vs.appendChild(fr); app.appendChild(vs);
      app.appendChild(h('p', 'gm-rank', mine == null ? 'Энэ удаа найз тань яллаа. Дахин оролдоод үзээрэй.' : C.chalResult(k, mine, g.ch.s)));
      stat('game_share', { form: k, how: 'chal_done' });
      sset('lastCh', { n: g.ch.n, k: k, mine: mine, theirs: g.ch.s, d: today() });
      if (CH === g.ch) CH = null;
      stripParams();
    }
    if (k === 'daily' && g.practice) { DQ = null; stripParams(); }
    // game_cta: дүнгийн дараах уриа ба гурван алхам — дахин тоглох (гол товч, design S3) · найзаа урих · туршилтын хичээл
    var canCh = !!(C.MODE_NAME[k] && g.score > 0), cta = lessonCta(g);
    var nx = h('section', 'gm-next'), nh = h('h2', 'gm-next-h', k === 'daily' ? 'Маргааш дахин өөрийгөө сорьё' : canCh ? 'Найзтайгаа хамт өөрийгөө сориорой' : 'Дахин тоглоод өөрийгөө сорьё');
    try { if (!pre() && window.ZTTPay && window.ZTTPay.endEl) { var ge = window.ZTTPay.endEl('game'); if (ge) app.appendChild(ge); } } catch (e) {}   // 2027-01-02 14:52: 4 туршилтад ижил төгсгөл (pay.js)
    nh.id = 'gm-next-h'; nx.setAttribute('aria-labelledby', 'gm-next-h'); nx.appendChild(nh); app.appendChild(nx);
    var val = function (t) { if (t) nx.appendChild(t.indexOf('**') >= 0 ? md('p', 'gm-val', t) : h('p', 'gm-val', t)); };
    if (k !== 'daily') {
      nx.appendChild(btn('gm-btn', 'Дахин тоглох', function () { start(k, { again: 1 }); }));
      val(k === 'speak' ? (g.again.length ? 'Доорх өгүүлбэрүүдийг дахин чангаар хэлж үзээрэй.' : 'Дахин тоглоод хэлэх дадлаа бататгаарай.')
        : k === 'quiz' ? 'Дахин тоглоход өөр асуултууд гарч болно.'
        : g.miss.length ? 'Алдсан ' + (k === 'sent' ? 'өгүүлбэр' : k === 'review' ? 'зүйл' : 'үг') + ' тань дараагийн тоглолтод түрүүлж гарна.'
        : hasBest && !first && !up ? 'Дээд амжилтаа ахиулаарай.' : '');
    } else if (!g.practice) {
      if (!pre()) { nx.appendChild(btn('gm-btn coral', 'Дүнгээ хуваалцах', function () { shareDaily(no, g.res); })); val('Асуулт нь бүх хүнд ижил тул найз тань хариулаад дүнгээ тантай харьцуулна.'); }
      var cd = h('p', 'gm-sub gm-count-dn'); cd.setAttribute('role', 'timer'); nx.appendChild(cd);
      var upd = function () { cd.textContent = 'Шинэ асуулт гарах хүртэл: ' + C.hms(C.msToNext(nowMs())); };
      upd(); homeTimer = setInterval(upd, 1000);
    }
    if (canCh) { shareBlock(g); nx.appendChild(shareBox); }
    else if (k !== 'daily' && !pre()) {   // 12-30 эзэн: бүх тоглоомд найзаа урих холбоос (оноогоор уралддаггүй «Хэлээд үз», «Давтах» г.м.)
      nx.appendChild(btn('gm-btn coral', 'Найзаа тоглоомд урих', function () { inviteGame(k); }));
      val('Найздаа холбоос илгээж, хамтдаа англиар тоглоцгоо.');
    }
    var LL = h('a', 'gm-btn sec', ctaLabel(cta)); LL.href = cta.href; LL.onclick = function () { stat('game_cta', { form: k, to: 'lesson' }); };
    nx.appendChild(LL); val(ctaText(cta));
    var r5 = d5Rec(today());
    if (k !== 'daily' && !(r5 && r5.res.length >= 5)) app.appendChild(btn('gm-btn sec', '«Өдрийн 5» асуулт таныг хүлээж байна →', function () { start('daily'); }));
    // Сургалт руу (v1: сайн оноотой бол түвшин тогтоох сорил түрүүлнэ). Анхны тоглоомд зөвхөн нэг холбоос (design S3)
    var ratio = g.tasks && g.tasks.length ? g.ok / g.tasks.length : 0;
    var strong = k === 'race' ? g.ok >= 20 : k === 'match' ? g.done && g.score <= 450 : ratio >= 0.8;
    var inv = aw.days >= 3 ? invite('end') : null;       // game_cta: хичээлийн холбоос «gm-next» дотор; энд зөвхөн түвшин тогтоох сорил
    if (inv) app.appendChild(inv);
    else if (!(num(sget('games', 0)) <= 1 && !strong)) {   // анхны тоглоомд нэг л холбоос (design S3)
      var fc = h('div', 'gm-funnel');
      fc.appendChild(h('p', 'gm-q', 'Та англиар ярьж сурмаар байна уу?'));
      fc.appendChild(h('p', 'gm-note', strong ? 'Та сайн мэдэж байна. Түвшин тогтоох сорил өгөөд өөрт тохирох хичээлээс эхлээрэй.' : 'Түвшин тогтоох сорил өгөөд өөрт тохирох хичээлээс эхлээрэй.'));
      var P2 = h('a', 'gm-btn sec', 'Түвшин тогтоох сорил өгөх (4–12 минут)'); P2.href = 'place.html';
      P2.onclick = function () { sset('placeGo', 1); stat('game_cta', { form: k, to: 'place' }); };
      fc.appendChild(P2);
      app.appendChild(fc);
    }
    app.appendChild(btn('gm-btn sec', 'Өөр тоглоом сонгох', leave));
    if (g.miss.length) {
      if (k === 'race') app.appendChild(h('p', 'gm-sub gm-pos', g.ok ? 'Та ' + g.ok + ' үг зөв таньлаа. Доорх үгсийг давтаад дахин оролдоорой.' : 'Доорх үгсийг давтаад дахин оролдоорой.'));
      missList(k === 'quiz' ? 'Эдгээр асуултын зөв хариултыг давтаарай:' : 'Эдгээрийг давтаарай:', g.miss, k === 'quiz' ? '' : 'Эдгээр нь дараагийн тоглоомуудад түрүүлж гарна.');   // game_cta: сорилын асуулт давтлагын санд ордоггүй
    }
    if (g.again && g.again.length) missList('Дахин хэлж үзэх:', g.again, '');
    lbSubmit(g); mascot(up ? 'proud' : 'happy');
    focusEl(sc);
    say('Тоглоом дууслаа. ' + (k === 'daily' ? C.D5_SCORED + ' асуултаас ' + C.gridScore(g.res) + ' зөв.' : k === 'match' && g.done ? 'Хугацаа: ' + C.secs(g.score) + ' секунд.' : k === 'speak' ? 'Чангаар хэлсэн өгүүлбэр: ' + g.spoke + '.' : 'Таны оноо: ' + (k === 'match' ? g.pairs : g.score) + '.'));
  }

  /* ---------- Хуваалцах ---------- */
  var shareBox = null, toastEl = null;
  function toast(t) {
    if (!toastEl || !toastEl.parentNode) { toastEl = h('p', 'gm-note'); toastEl.setAttribute('role', 'status'); (shareBox && shareBox.parentNode ? shareBox.parentNode : app).insertBefore(toastEl, shareBox && shareBox.parentNode ? shareBox.nextSibling : null); }
    toastEl.textContent = t;
  }
  function copy(s, okMsg) {
    var fail = function () { try { window.prompt('Хуулж аваарай:', s); } catch (e) {} };
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(function () { toast(okMsg || 'Бичвэрийг хууллаа. Нийтлэлдээ буулгаарай.'); }, fail);
      else fail();
    } catch (e) { fail(); }
  }
  function shareDaily(no, res) {
    var sv = C.streakView(sget('streak', null), today()), text = C.dailyShare(no, res, sv.s);
    stat('game_share', { form: 'daily', how: 'grid' });
    if (window.ZTTShare) { window.ZTTShare.open({ text: text, url: GAME_URL, src: 'game_daily' }); return; }   // ux_1213: url үргэлж (өмнө нь зөвхөн бичвэр → Фэйсбүүк хоосон)
    if (navigator.share) {
      try { navigator.share({ text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(text, 'Дүнг хууллаа. Фэйсбүүк эсвэл Мессенжер дотор буулгаарай.'); }); return; } catch (e) {}
    }
    copy(text, 'Дүнг хууллаа. Фэйсбүүк эсвэл Мессенжер дотор буулгаарай.');
  }
  function inviteGame(k) {
    var url = GAME_URL + (LVG && LVG !== 'a1' ? '?lv=' + LVG : '');
    var text = 'Би Zero to Talk сайтын «' + (TITLE[k] || 'англи хэлний') + '» тоглоомыг тоглолоо. Хамтдаа англиар тоглоцгооё!';
    stat('game_share', { form: k, how: 'invite' });
    if (window.ZTTShare) { window.ZTTShare.open({ text: text, url: url, src: 'game' }); return; }
    if (navigator.share) { try { navigator.share({ title: 'Zero to Talk', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(text + ' ' + url, 'Холбоосыг хууллаа. Мессенжер ашиглан найздаа илгээгээрэй.'); }); } catch (e) { copy(text + ' ' + url, 'Холбоосыг хууллаа.'); } return; }
    copy(text + ' ' + url, 'Холбоосыг хууллаа. Мессенжер ашиглан найздаа илгээгээрэй.');
  }
  function chLink(g) { return C.chUrl(GAME_URL, g.kind, g.seed, g.score, sget('nick', ''), g.idx) + (g.lv === 'a2' || g.lv === 'b1' || g.lv === 'b2' ? '&lv=' + g.lv : ''); }   // game_a2 v1
  function card(g) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1080; var x = c.getContext('2d');
    var F = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    x.fillStyle = '#2563EB'; x.fillRect(0, 0, 1080, 1080);
    x.fillStyle = '#FFFFFF'; x.textAlign = 'center';
    x.font = '800 64px ' + F; x.fillText('Zero to Talk', 540, 170, 980);
    x.font = '700 52px ' + F; x.fillText(C.MODE_NAME[g.kind], 540, 280, 980);
    x.font = '800 280px ' + F; x.fillText(g.kind === 'match' ? C.secs(g.score) : String(g.score), 540, 590, 980);
    x.font = '700 52px ' + F; x.fillText(g.kind === 'match' ? 'секунд' : 'оноо', 540, 680, 980);
    if (g.kind === 'race') { x.font = '800 56px ' + F; x.fillText(C.rank(g.ok), 540, 770, 980); }
    x.font = '600 44px ' + F; x.fillText('Та намайг давж чадах уу?', 540, 870, 980);
    x.font = '600 36px ' + F; x.fillText('zerototalk.mn/game.html', 540, 970, 980);
    return c;
  }
  // Нэг гол товч «Найзаа уралдаанд урих»; нэрээ эхний удаа л асууна. Бусад арга нь жижиг холбоос (design S3)
  function shareBlock(g) {
    var N = navigator, text = C.shareText(g.kind, g.score), LINK_OK = 'Урилгын холбоосыг хууллаа. Мессенжер ашиглан найздаа илгээгээрэй.';
    g.blob = null; g.canvas = null;
    try { g.canvas = card(g); if (g.canvas.toBlob) g.canvas.toBlob(function (b) { g.blob = b; }, 'image/png'); } catch (e) { g.canvas = null; }
    shareBox = h('div', 'gm-share'); app.appendChild(shareBox);
    var send = function () {
      var url = chLink(g), how = g.ch ? 'chal' : 'link';
      if (window.ZTTShare) { stat('game_share', { form: g.kind, how: how }); window.ZTTShare.open({ text: text, url: url, src: 'game' }); return; }   // ux_1213
      if (N.share) {
        stat('game_share', { form: g.kind, how: how });
        try { N.share({ title: 'Zero to Talk', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(text + ' ' + url, LINK_OK); }); }
        catch (e) { copy(text + ' ' + url, LINK_OK); }
      } else { stat('game_share', { form: g.kind, how: 'copy' }); copy(text + ' ' + url, LINK_OK); }
    };
    var sheet = h('div', 'gm-sheet');
    var lab = h('label', 'gm-note', 'Найздаа харагдах нэрээ бичээрэй (хүсвэл):'); lab.setAttribute('for', 'gm-nick');
    var inp = h('input', 'gm-input'); inp.id = 'gm-nick'; inp.maxLength = 16; inp.autocomplete = 'nickname'; inp.value = sget('nick', '');
    inp.onchange = function () { sset('nick', C.cleanName(inp.value)); };
    sheet.appendChild(lab); sheet.appendChild(inp);
    sheet.appendChild(btn('gm-btn coral', 'Илгээх', function () { sset('nick', C.cleanName(inp.value)); send(); }));
    var b1 = btn('gm-btn coral', g.ch ? 'Найзаа дахин урих' : 'Найзаа уралдаанд урих', function () {
      if (sget('nick', '')) return send();
      if (!sheet.parentNode) { shareBox.insertBefore(sheet, b1.nextSibling); try { inp.focus(); } catch (e) {} say('Нэрээ бичээд «Илгээх» товчийг дараарай.'); }
    });
    shareBox.appendChild(b1);
    shareBox.appendChild(h('p', 'gm-val', 'Найз тань яг ижил ' + (CH_NOUN[g.kind] || 'үгсээр') + ' тоглож, таны ' + (g.kind === 'match' ? 'хугацааг' : 'оноог') + ' давахыг оролдоно.'));   // game_cta
    var canFiles = !!(N.share && N.canShare && window.File);
    var row = h('p', 'gm-other'); row.appendChild(document.createTextNode('Бусад арга: '));
    row.appendChild(btn('gm-link', canFiles ? 'Зургаар хуваалцах' : 'Зургийг хадгалах', function () {
      var file = null;
      try { if (g.blob && window.File) file = new File([g.blob], 'zero-to-talk-onoo.png', { type: 'image/png' }); } catch (e) {}
      if (file && N.canShare && N.canShare({ files: [file] })) {
        stat('game_share', { form: g.kind, how: 'image' });
        try { N.share({ files: [file], text: text + ' ' + chLink(g) }).catch(function (e) { if (!e || e.name !== 'AbortError') showImage(g); }); }
        catch (e) { showImage(g); }
      } else { stat('game_share', { form: g.kind, how: 'save' }); showImage(g); }
    }));
    row.appendChild(btn('gm-link', 'Холбоосыг хуулах', function () { stat('game_share', { form: g.kind, how: 'copy' }); if (inp.value) sset('nick', C.cleanName(inp.value)); copy(text + ' ' + chLink(g), 'Холбоосыг хууллаа. Найздаа зурвасаар илгээгээрэй.'); }));
    shareBox.appendChild(row);
    if (INAPP) shareBox.appendChild(h('p', 'gm-note', 'Энэ хуудас ' + appMn() + ' дотор нээгдсэн байна. «Холбоосыг хуулах» товчийг дараад холбоосыг найздаа зурвасаар илгээгээрэй.'));
  }
  function showImage(g) {
    if (document.getElementById('gm-shot') || !g.canvas) return;
    var box = h('div'); box.id = 'gm-shot';
    box.appendChild(h('p', 'gm-note', 'Зураг дээр удаан дараад хадгалаарай.'));
    var im = h('img', 'gm-shot'); im.alt = C.shareText(g.kind, g.score);
    try { im.src = g.canvas.toDataURL('image/png'); } catch (e) { return; }
    box.appendChild(im); shareBox.appendChild(box);
  }

  /* ---------- Ачаалах ---------- */
  function fail() {
    app.innerHTML = '';
    app.appendChild(h('p', 'gm-lead', 'Тоглоомыг нээж чадсангүй. Интернэт холболтоо шалгаад хуудсаа дахин нээгээрэй.'));
    app.appendChild(btn('gm-btn', 'Дахин ачаалах', function () { location.reload(); }));
  }
  function waitVoices(ms) {
    return new Promise(function (res) {
      if (!TTS || voices().length) return res();
      var done = false, fin = function () { if (!done) { done = true; res(); } };
      try { speechSynthesis.addEventListener('voiceschanged', fin); } catch (e) {}
      setTimeout(fin, ms);
    });
  }
  app.textContent = 'Ачаалж байна…';
  try { history.replaceState(null, ''); } catch (e) {}
  Promise.all([
    fetch('games.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch((/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/index.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
    waitVoices(250),
    detectMic(),
    a2Fetch(),   // game_a2 v1
    b1Fetch(),   // game_b1 v1
    b2Fetch()   // game_b2 v1
  ]).then(function (a) {
    DATA = a[0];
    if (!DATA || !DATA.words || DATA.words.length < 8 || !DATA.quiz) throw new Error('data');
    if (!Array.isArray(DATA.sentences) || DATA.sentences.length < 3) DATA.sentences = [];
    var list = Array.isArray(a[1]) ? a[1] : (a[1] && a[1].files) || [];
    list.forEach(function (x) { AUD[String(x).replace(/\.mp3$/, '')] = 1; });
    MIC = !!a[3];
    D1 = DATA; a2Ready(a[4]); b1Ready(a[5]); b2Ready(a[6]);   // game_a2 v1, game_b1 v1, game_b2 v1
    evalSound();
    if (INAPP) stat('game_inapp', { app: appName(), inapp: 1, tts: SOUND ? 1 : 0 });
    if (CH) stat('game_share', { form: CH.k, how: 'chal_open' });
    home();
    if (location.hash === '#davtah' && (dueCount() || mkPick().length)) start('review');   // owner_layout v1: «Миний булан» → давтах
    if ('serviceWorker' in navigator && !window.GM_TEST) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} }   // давтан нээлт, сүлжээгүй үед (game2_fe N1)
  }).catch(fail);
  if (window.GM_TEST) window.GM_TEST.api = { start: start, home: home, get G() { return G; }, today: today };
})();
