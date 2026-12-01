/* Zero to Talk — хичээлийн шинэ хөдөлгүүр (ZTTL2) v1.1. Хичээлийн бүтэц: ztt-lesson/2 (content2/SCHEMA.md).
 *
 * Хуучин 20 хичээлийн урсгалд (app.js) хүрэхгүй. Тусдаа хуудас (lesson2.html, lesson2-test.html) ашиглана.
 *
 *   var E = ZTTL2.create({
 *     base: 'lessons2/',            // index.json, <id>.json, audio/<aid>.mp3, audio/index.json, img/<name>.png
 *     say: function (text|[text], {rate, pitch, end}) {},  // хөтчийн дуу (app.js-ийн say). Өгөхгүй бол дотоод хувилбар
 *     api: function (action, data, ms) → Promise<json>,   // app.js-ийн api()-тай ижил хэлбэр (ms: хугацааны хязгаар). null бол сервергүй
 *     timeouts: { progress2: 12000, homework: 60000, lesson2: 20000 },  // хүсэлт бүр хугацаатай; хэтэрвэл { error:'net' }
 *     payLive: false,               // false: «QPay-ээр төлөх» нь «Төлбөрийн хэсэг удахгүй нээгдэнэ» гэж харуулна (onPay дуудахгүй)
 *     hashSync: false,              // true: алхам бүрт #lid/sid-ийг history.replaceState-ээр шинэчилнэ
 *     pushMs: 20000, retryMs: 60000, // явц илгээх хүлээлт; outbox-ийг дахин илгээх давтамж (хуудас харагдаж байхад)
 *     rec: window.ZTTRec,           // бичлэгийн модуль (rec.js)
 *     user: function () { return { token, paid } },
 *     prefix: 'ztt:l2:',            // localStorage-ийн түлхүүрийн угтвар
 *     mock: false,                  // true бол ZTTRec.upload/grade-ийг mock горимоор дуудна
 *     allOpen: false,               // туршилт: бүх хичээл нээлттэй
 *     onEvent: function (name, data) {}, onPay: function () {}, onSignIn: function (el) {}, onNav: function (route) {}
 *   });
 *   E.ready → Promise (сүлжээг хүлээхгүй);  E.synced() → анхны pull/outbox дууссан;  E.home(el); E.lesson(el, id, stepId?); E.homework(el, id);
 *   E.review(el); E.finalScreen(el, id); E.pull(); E.push(); E.flushOutbox()
 *   Төлбөртэй хичээл (2-р бүлгээс хойш) зөвхөн api('lesson2', {lid})-ээр ирнэ; нийтийн JSON файлаас хэзээ ч уншихгүй.
 *
 * ES2017 хүртэлх синтакс (iOS 14 Safari): ?. ?? {...obj} flat() lookbehind ашиглаагүй.
 */
(function (global) {
  'use strict';
  var doc = global.document;

  /* ================= Туслах ================= */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function bold(h) { return h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function fmt(s) { return bold(esc(s)).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0'); }   // «79 000₮» мөр дундуур тасрахгүй
  function rich(s) { return bold(esc(s)).replace(/\[([^\]]+)\]/g, '<u class="l2-slot">$1</u>'); }
  function plain(s) { return String(s == null ? '' : s).replace(/\*\*/g, '').replace(/\[([^\]]+)\]/g, '$1'); }
  function hasLatin(s) { return /[A-Za-z]/.test(String(s)); }
  function assign(a) { for (var i = 1; i < arguments.length; i++) { var b = arguments[i]; if (b) Object.keys(b).forEach(function (k) { a[k] = b[k]; }); } return a; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function today() { return Math.floor((Date.now() + 8 * 3600e3) / 864e5); }     // Улаанбаатарын цагаар
  function seedShuffle(a, seed) {
    a = a.slice(); var s = 0; seed = String(seed);
    for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
    var rnd = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; }
    return a;
  }
  function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

  /* Бичсэн хариуг харьцуулах журам (SCHEMA §5, бүх хичээлд) */
  var CYR = /[Ѐ-ӿ]/;
  var MSG_CYR = 'Та монгол гараар бичсэн байна. Англи гар руу шилжээд дахин бичээрэй.';
  function hasCyr(s) { return CYR.test(String(s || '')); }
  function normTyped(s, cs) {
    s = String(s == null ? '' : s).replace(/[’‘`]/g, "'");
    if (!cs) s = s.toLowerCase();
    s = s.replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim();
    return s;
  }
  // Levenshtein (2-оос их бол 2 гэж зогсоно)
  function lev(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 1) return 2;
    var p = [], i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i], mn = i;
      for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); if (c[j] < mn) mn = c[j]; }
      if (mn > 1) return 2;
      p = c;
    }
    return Math.min(p[b.length], 2);
  }
  // ' тэмдэггүй бичсэн товчлол (Hes, He s → He's): Android Gboard-д ' нь тэмдэгтийн хуудсанд байдаг (v2 personas I2)
  function looseApos(x) { return x.replace(/'/g, '').replace(/\b([a-z]+) (s|m|re)\b/gi, '$1$2'); }
  // → 'cyr' | true | 'apos' (зөвхөн ' дутуу) | 'typo' (5+ үсэгтэй нэг үгэнд нэг үсгийн алдаа) | false
  // strict: үсэглэх даалгавар (letterTiles) — үсгийн алдааг зөвд тооцохгүй
  function typedOk(val, answers, cs, strict) {
    if (hasCyr(val)) return 'cyr';
    var v = normTyped(val, cs);
    if (!v) return false;
    var list = (answers || []).map(function (a) { return normTyped(a, cs); });
    if (list.some(function (a) { return a === v; })) return true;
    if (strict || cs) return false;   // case: true — том, жижиг үсгийг шалгаж буй даалгавар
    var lv = looseApos(v);
    if (list.some(function (a) { return looseApos(a) === lv; })) return 'apos';
    var vw = lv.split(' ');
    var near = list.some(function (a) {
      var aw = looseApos(a).split(' '), typos = 0;
      if (aw.length !== vw.length) return false;
      for (var i = 0; i < aw.length; i++) {
        if (aw[i] === vw[i]) continue;
        if (aw[i].length < 5 || lev(aw[i], vw[i]) !== 1) return false;
        typos++;
      }
      return typos === 1;
    });
    return near ? 'typo' : false;
  }
  /* «need» шалгалт: товчилсон хэлбэрийг задална (app.js norm() + name's, u1_ux I11) */
  var CONTR = [[/\bi'm\b/g, 'i am'], [/\b(name|it|he|she|that|what|there|where|here)'s\b/g, '$1 is'], [/\b(you|we|they)'re\b/g, '$1 are'],
    [/\b(is|are|do|does|was|were)n't\b/g, '$1 not'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bi'd\b/g, 'i would'],
    [/\bi've\b/g, 'i have'], [/\b([a-z]+)'s (\w+ing)\b/g, '$1 is $2'],
    // яриа таних хэрэгсэл, бичсэн хариу ' тэмдгийг ихэвчлэн гээдэг (v2 personas I4)
    [/\b(what|he|she|it|that|name)s\b/g, '$1 is'], [/\bim\b/g, 'i am']];
  function needNorm(t) {
    t = ' ' + String(t || '').toLowerCase().replace(/[’‘`]/g, "'") + ' ';
    CONTR.forEach(function (c) { t = t.replace(c[0], c[1]); });
    return ' ' + t.replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }
  // need: [["i am"], ["fine","not bad"]] → { ok, hit: [bool...] }
  function needCheck(heard, need) {
    var h = needNorm(heard);
    var hit = (need || []).map(function (g) { return g.some(function (p) { return h.indexOf(' ' + needNorm(p).trim() + ' ') >= 0; }); });
    return { ok: hit.length > 0 && hit.every(Boolean), hit: hit };
  }
  function needText(need) { return (need || []).map(function (g) { return g.join(' / '); }); }
  /* Суралцагчид харуулах хэлбэр (e2 Ч7): «i am» → «I'm…», «my name is» → «My name's…», эхний үсэг том */
  var NEED_SHOW = { 'i am': "I'm…", 'my name is': "My name's…", 'yes i am': "Yes, I am.", 'no i am not': "No, I'm not.", 'and you': 'And you?', 'this is': 'This is…',
    'he is': "He's…", 'she is': "She's…", 'from': "I'm from…", 'nice to meet you': 'Nice to meet you!', 'hello': 'Hello', 'hi': 'Hi' };
  function needShow(need, show) {
    if (Array.isArray(show) && show.length === (need || []).length) return show.map(String);
    return (need || []).map(function (g) {
      var seen = {};
      return g.map(function (p) {
        var t = NEED_SHOW[String(p).toLowerCase()];
        if (!t) { t = String(p).replace(/\bi\b/g, 'I').replace(/\bi'm\b/g, "I'm"); t = t.charAt(0).toUpperCase() + t.slice(1); }
        if (seen[t]) return null; seen[t] = 1; return t;
      }).filter(Boolean).join(' / ');
    });
  }

  /* ================= Хадгалах ================= */
  function Store(prefix) { this.p = prefix; }
  Store.prototype.get = function (k, d) { try { var v = global.localStorage.getItem(this.p + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  Store.prototype.set = function (k, v) { try { global.localStorage.setItem(this.p + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  Store.prototype.del = function (k) { try { global.localStorage.removeItem(this.p + k); } catch (e) {} };

  /* Бичлэгийг (blob) tag-аар нь утсанд хадгалах: IndexedDB, боломжгүй бол санах ойд (хуудас хаахад алдагдана) */
  function RecDB(name) { this.name = name; this.mem = {}; this.dbp = null; }
  RecDB.prototype.db = function () {
    var self = this;
    if (self.dbp) return self.dbp;
    self.dbp = new Promise(function (res) {
      try {
        if (!global.indexedDB) return res(null);
        var rq = global.indexedDB.open(self.name, 1);
        rq.onupgradeneeded = function () { try { rq.result.createObjectStore('recs'); } catch (e) {} };
        rq.onsuccess = function () { res(rq.result); };
        rq.onerror = function () { res(null); };
        rq.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
    return self.dbp;
  };
  RecDB.prototype.put = function (tag, blob, meta) {
    var self = this, v = { blob: blob, t: Date.now(), meta: meta || {} };
    self.mem[tag] = v;
    return self.db().then(function (db) {
      if (!db) return false;
      return new Promise(function (res) {
        try { var tx = db.transaction('recs', 'readwrite'); tx.objectStore('recs').put(v, tag); tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(false); }; }
        catch (e) { res(false); }
      });
    });
  };
  RecDB.prototype.get = function (tag) {
    var self = this;
    if (self.mem[tag]) return Promise.resolve(self.mem[tag]);
    return self.db().then(function (db) {
      if (!db) return null;
      return new Promise(function (res) {
        try { var rq = db.transaction('recs', 'readonly').objectStore('recs').get(tag); rq.onsuccess = function () { res(rq.result || null); }; rq.onerror = function () { res(null); }; }
        catch (e) { res(null); }
      });
    });
  };
  RecDB.prototype.del = function (tag) {
    var self = this; delete self.mem[tag];
    return self.db().then(function (db) {
      if (!db) return false;
      return new Promise(function (res) {
        try { var tx = db.transaction('recs', 'readwrite'); tx.objectStore('recs').delete(tag); tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(false); }; }
        catch (e) { res(false); }
      });
    });
  };

  /* ================= Дуу ================= */
  // Хөтчийн дуу (app.js say()-тай ижил): «P. E. R. T. H.» хэлбэрийг үсэг үсгээр, удаан уншина.
  // onend ирэхгүй үед (Chromium-ийн GC алдаа, англи дуугүй Android) хамгаалагч цаг end-ийг дуудна. cancel() нь үргэлжлэлийг зогсооно.
  function makeTts() {
    var voices = [];
    try {
      var lv = function () { voices = global.speechSynthesis.getVoices() || []; };
      lv();
      if (global.speechSynthesis.addEventListener) global.speechSynthesis.addEventListener('voiceschanged', lv);
    } catch (e) {}
    var spoken = function (t) {
      t = String(t);
      return /^([A-Z]\.\s*)+$/.test(t.trim()) ? t.match(/[A-Z]/g).map(function (x) { return { t: x + '.', spell: 1 }; }) : [{ t: t }];
    };
    var gen = 0, keep = [], wd = null;
    var say = function (t, opt) {
      opt = opt || {};
      var my = ++gen;
      clearTimeout(wd);
      try {
        var S = global.speechSynthesis; S.cancel();
        var parts = [];
        (Array.isArray(t) ? t : [t]).forEach(function (x) { parts = parts.concat(spoken(x)); });
        var v = null;
        for (var i = 0; i < voices.length; i++) if (voices[i].lang === 'en-GB') { v = voices[i]; break; }
        if (!v) for (var j = 0; j < voices.length; j++) if (/^en/.test(voices[j].lang)) { v = voices[j]; break; }
        var k = 0;
        var next = function () {
          if (my !== gen) return;
          if (k >= parts.length) { keep = []; if (opt.end) opt.end(); return; }
          var p = parts[k++], u = new global.SpeechSynthesisUtterance(p.t), r = opt.rate || 0.85, fired = false;
          u.lang = 'en-GB'; if (v) u.voice = v; u.rate = p.spell ? Math.min(r, 0.7) : r; if (opt.pitch) u.pitch = opt.pitch;
          keep = [u];
          var go = function () { if (fired || my !== gen) return; fired = true; clearTimeout(wd); setTimeout(next, p.spell ? 550 : 250); };
          wd = setTimeout(go, 1500 + String(p.t).split(/\s+/).length * 600 / (u.rate || 1));
          u.onend = go; u.onerror = go;
          S.speak(u);
        };
        next();
      } catch (e) { if (opt.end) setTimeout(opt.end, 0); }
    };
    say.cancel = function () { gen++; keep = []; clearTimeout(wd); try { global.speechSynthesis.cancel(); } catch (e) {} };
    return say;
  }

  // Урьдчилан бэлтгэсэн mp3 (audio/index.json-д байгаа бол) эсвэл хөтчийн дуу
  function Player(o) {
    this.base = o.audioBase; this.say = o.say; this.store = o.store;
    this.have = null;                 // Set-тэй адил объект: {aid: 1}
    this.probe = !!o.audioProbe;      // index.json-гүй үед файлыг туршиж үзэх
    this.missing = {};                // зөвхөн энэ удаагийн тоглуулалтад (байнга TTS руу шилжүүлэхгүй)
    this.el = null; this.tok = 0; this.timer = null;
    this.onBlocked = null;            // iOS: автоматаар тоглуулахыг хөтөч зөвшөөрөөгүй → «▶ Сонсох» товч харуулах (retry)
    this.speed = this.store.get('speed', 'normal');
  }
  Player.prototype.setManifest = function (list) {
    var h = {}; (list || []).forEach(function (x) { h[String(x).replace(/\.mp3$/, '')] = 1; }); this.have = h;
  };
  Player.prototype.hasFile = function (id) {
    if (!id || this.missing[id]) return false;
    if (this.have) return !!this.have[id];
    return this.probe;
  };
  Player.prototype.url = function (id) { return this.base + id + '.mp3'; };
  Player.prototype.stop = function () {
    this.tok++;
    clearTimeout(this.timer);
    if (this.el) { this.el.onended = null; this.el.onerror = null; try { this.el.pause(); } catch (e) {} }
    try { if (this.say && this.say.cancel) this.say.cancel(); else if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {}
  };
  Player.prototype.audio = function () {
    if (!this.el) { this.el = new global.Audio(); try { this.el.setAttribute('playsinline', ''); } catch (e) {} }
    return this.el;
  };
  function setRate(a, r) {
    try { a.playbackRate = r; a.defaultPlaybackRate = r; } catch (e) {}
    try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.mozPreservesPitch = true; } catch (e) {}
  }
  // o: { aid, say, en, rate: 'fast'|'slow'|'normal', pitch, entry }
  // mp3 байгаа бол mp3 (удаан горимд .slow.mp3, байхгүй бол playbackRate 0.75). Файл ачаалагдахгүй бол энэ удаад л хөтчийн дуу.
  Player.prototype.play = function (o, end) {
    var self = this; self.stop();
    var tok = self.tok, done = function () { if (tok === self.tok && end) end(); };
    var slowMode = self.speed === 'slow', slowReq = o.rate === 'slow';
    var entry = o.entry || {};
    var text = entry.say || o.say || plain(o.en || '');
    var rate = o.rate === 'fast' ? 1.0 : slowReq ? 0.65 : 0.85;
    if (slowMode) rate = Math.max(0.5, rate * 0.75);
    var tts = function () { if (tok !== self.tok) return; self.say(text, { rate: rate, pitch: o.pitch, end: done }); };
    var id = o.aid, pr = 1;
    if (id && (slowMode || slowReq) && entry.slow && self.hasFile(id + '.slow')) id = id + '.slow';
    else if (id && (slowMode || slowReq)) pr = slowMode && slowReq ? 0.65 : 0.75;
    if (!id || !self.hasFile(id)) return tts();
    try {
      var a = self.audio(), failed = false;
      var fail = function (e) {
        if (failed || tok !== self.tok) return;             // өөр дуу эхэлсэн (AbortError): алдаа биш
        failed = true;
        if (e && e.name === 'NotAllowedError' && self.onBlocked) {   // iOS: хэрэглэгч дарж байж тоглоно
          self.onBlocked(function () { self.play(o, end); });
          return;
        }
        tts();
      };
      a.onended = done; a.onerror = function () { fail({ name: 'MediaError' }); };
      a.src = self.url(id);
      setRate(a, pr);
      var p = a.play();
      if (p && p.then) p.then(null, fail);
    } catch (e) { tts(); }
  };
  // list: [{o, pause(сек)}]; onLine(i) — тоглож буй мөрийг тодруулах
  Player.prototype.seq = function (list, onLine, end) {
    var self = this, i = 0; self.stop(); var tok = self.tok;
    var step = function () {
      if (tok !== self.tok) return;
      if (i >= list.length) { if (onLine) onLine(-1); if (end) end(); return; }
      var it = list[i], k = i; i++;
      var go = function () {
        if (tok !== self.tok) return;
        if (onLine) onLine(k);
        self.play(it.o, function () { self.timer = setTimeout(step, 350); });
        tok = self.tok;
      };
      if (it.pause) { self.timer = setTimeout(go, it.pause * 1000); } else go();
    };
    step();
  };

  /* ================= Зураг ================= */
  var EMOJI = { taxi: '🚕', bank: '🏦', wifi: '📶', laptop: '💻', football: '⚽', coffee_cup: '☕' };
  /* Туг: Windows дээр туг emoji «MN», «KR» үсэг болж хариуг илчилдэг тул SVG-ээр зурна (e1 I9) */
  function star(cx, cy, r, f) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.4 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); }
    return '<polygon fill="' + f + '" points="' + p.join(' ') + '"/>';
  }
  var UJ = '<rect width="60" height="40" fill="#012169"/><path d="M0,0L60,40M60,0L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0L60,40M60,0L0,40" stroke="#C8102E" stroke-width="3"/>' +
    '<path d="M30,0V40M0,20H60" stroke="#fff" stroke-width="12"/><path d="M30,0V40M0,20H60" stroke="#C8102E" stroke-width="7"/>';
  var FLAG = {
    MN: ['Монголын туг', '<rect width="60" height="40" fill="#C4272F"/><rect x="20" width="20" height="40" fill="#015197"/><circle cx="10" cy="11" r="3" fill="#F9CF02"/><rect x="7" y="16" width="6" height="16" fill="#F9CF02"/>'],
    CN: ['Хятадын туг', '<rect width="60" height="40" fill="#DE2910"/>' + star(12, 11, 7, '#FFDE00') + star(23, 5, 2.2, '#FFDE00') + star(27, 10, 2.2, '#FFDE00') + star(27, 16, 2.2, '#FFDE00') + star(23, 21, 2.2, '#FFDE00')],
    RU: ['Оросын туг', '<rect width="60" height="40" fill="#fff"/><rect y="13.3" width="60" height="13.4" fill="#0039A6"/><rect y="26.7" width="60" height="13.3" fill="#D52B1E"/>'],
    KR: ['Солонгосын туг', '<rect width="60" height="40" fill="#fff"/><path d="M20,20a10,10 0 0 1 20,0z" fill="#CD2E3A"/><path d="M20,20a10,10 0 0 0 20,0z" fill="#0047A0"/>' +
      '<path d="M7,8l6,-4M8,10l6,-4M9,12l6,-4M53,8l-6,-4M52,10l-6,-4M51,12l-6,-4M7,32l6,4M8,30l6,4M9,28l6,4M53,32l-6,4M52,30l-6,4M51,28l-6,4" stroke="#000" stroke-width="1.4"/>'],
    JP: ['Японы туг', '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>'],
    AU: ['Австралийн туг', '<rect width="60" height="40" fill="#012169"/><svg width="30" height="20" viewBox="0 0 60 40">' + UJ + '</svg>' + star(15, 30, 5, '#fff') + star(45, 9, 2.5, '#fff') + star(38, 20, 2.5, '#fff') + star(52, 18, 2.5, '#fff') + star(45, 33, 2.5, '#fff')],
    US: ['Америкийн туг', '<rect width="60" height="40" fill="#fff"/><path d="M0,1.5H60M0,7.7H60M0,13.8H60M0,20H60M0,26.2H60M0,32.3H60M0,38.5H60" stroke="#B22234" stroke-width="3.1"/><rect width="26" height="21.5" fill="#3C3B6E"/>' +
      '<g fill="#fff"><circle cx="4" cy="4" r="1"/><circle cx="10" cy="4" r="1"/><circle cx="16" cy="4" r="1"/><circle cx="22" cy="4" r="1"/><circle cx="7" cy="9" r="1"/><circle cx="13" cy="9" r="1"/><circle cx="19" cy="9" r="1"/><circle cx="4" cy="14" r="1"/><circle cx="10" cy="14" r="1"/><circle cx="16" cy="14" r="1"/><circle cx="22" cy="14" r="1"/><circle cx="7" cy="18.5" r="1"/><circle cx="13" cy="18.5" r="1"/><circle cx="19" cy="18.5" r="1"/></g>'],
    GB: ['Их Британийн туг', UJ]
  };
  function flagSvg(cc) {
    cc = String(cc || '').toUpperCase();
    var f = FLAG[cc] || ['Туг', '<rect width="60" height="40" fill="#C9D3E8"/><path d="M8,6V36" stroke="#4A5570" stroke-width="2"/>'];
    return '<svg class="l2-flag" viewBox="0 0 60 40" role="img" aria-label="' + f[0] + '"><title>' + f[0] + '</title>' + f[1] + '<rect width="60" height="40" fill="none" stroke="#00000033"/></svg>';
  }
  function clockSvg(hm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(hm) || [0, 0, 0], h = Number(m[1]) % 12, mi = Number(m[2]);
    var ah = (h + mi / 60) * 30 * Math.PI / 180, am = mi * 6 * Math.PI / 180;
    var x = function (a, r) { return (50 + r * Math.sin(a)).toFixed(1); }, y = function (a, r) { return (50 - r * Math.cos(a)).toFixed(1); };
    return '<svg class="l2-clock" viewBox="0 0 100 100" role="img" aria-label="' + esc(hm) + '"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="5"/>' +
      '<line x1="50" y1="50" x2="' + x(ah, 26) + '" y2="' + y(ah, 26) + '" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="50" y1="50" x2="' + x(am, 38) + '" y2="' + y(am, 38) + '" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>' +
      '<span class="l2-clockt">' + esc(hm) + '</span>';
  }
  // imgs: img/index.json-д байгаа зургийн нэрс ({name:1}); null бол бүгдийг туршина. Байхгүй зургийг огт хүсэхгүй (e1 M10).
  function imgHtml(name, base, big, imgs) {
    if (!name) return '';
    var m;
    if ((m = /^flag:([A-Z]{2})$/i.exec(name))) return '<span class="l2-pic">' + flagSvg(m[1]) + '</span>';
    if ((m = /^person_flag:([A-Z]{2})$/i.exec(name))) return '<span class="l2-pic l2-pflag"><span class="l2-emo" aria-hidden="true">🧑</span>' + flagSvg(m[1]) + '</span>';
    if ((m = /^clock:(\d{1,2}:\d{2})$/.exec(name))) return '<span class="l2-pic">' + clockSvg(m[1]) + '</span>';
    if (EMOJI[name]) return '<span class="l2-pic l2-emo" role="img" aria-label="' + esc(name) + '">' + EMOJI[name] + '</span>';
    if (imgs && !imgs[name]) return '';
    return '<img class="l2-photo' + (big ? ' big' : '') + '" data-img="1" alt="" src="' + esc(base + 'img/' + name + '.png') + '">';
  }
  function hideBrokenImgs(el) {
    Array.prototype.forEach.call(el.querySelectorAll('img[data-img]'), function (im) {
      im.removeAttribute('data-img');
      im.addEventListener('error', function () { if (im.parentNode) im.parentNode.removeChild(im); });
    });
  }

  /* Монгол нэр (дүрийн «to» талбарт: «(Сараа руу)») */
  var MN_NAME = { Saraa: 'Сараа', Bat: 'Бат', Anna: 'Анна', Tom: 'Том', 'Min-jun': 'Минжүн', James: 'Жеймс', Nomin: 'Номин', Tuul: 'Туул', Daniel: 'Даниел' };
  function toWhom(name) {
    var n = MN_NAME[name] || name;
    var front = /[өүэие]/.test(n) && !/[аоу]/.test(n);
    return '(' + n + (front ? ' рүү' : ' руу') + ')';
  }

  global.ZTTL2_UTIL = { esc: esc, fmt: fmt, rich: rich, plain: plain, hasCyr: hasCyr, normTyped: normTyped, typedOk: typedOk, needNorm: needNorm,
    needCheck: needCheck, lev: lev, seedShuffle: seedShuffle, today: today, toWhom: toWhom, MSG_CYR: MSG_CYR, Store: Store, RecDB: RecDB, Player: Player, makeTts: makeTts,
    imgHtml: imgHtml, hideBrokenImgs: hideBrokenImgs, assign: assign, clone: clone, uid: uid, hasLatin: hasLatin, needText: needText, needShow: needShow, flagSvg: flagSvg };
})(window);

/* ================= Хөдөлгүүр ================= */
(function (global) {
  'use strict';
  var U = global.ZTTL2_UTIL, doc = global.document;
  var esc = U.esc, fmt = U.fmt, rich = U.rich, plain = U.plain;

  var T = {   // суралцагчид харагдах бичвэр (нэг газар)
    next: 'Дараах', back: 'Буцах', finish: 'Дуусгах', exit: 'Гарах', listen: 'Сонсох', listenAll: 'Бүгдийг сонсох', stop: 'Зогсоох',
    check: 'Шалгах', meaning: 'Утга', right: 'Зөв!', wrong1: 'Өөр хариулт сонгоод үзээрэй.', wrongType: 'Дахин бичээд үзээрэй.', answer: 'Зөв хариулт нь: ',
    nextQ: 'Дараагийн асуултаар үргэлжлүүлээрэй.',
    said: 'Би чангаар хэлсэн', again: 'Дахиад', selfCheck: 'Сонсоод өөрөө шалгах', shSelf: 'Сонсоод дагаж хэлэх', micSay: 'Хэлээд шалгуулах', record: 'Бичлэг хийх', sayAgain: 'Дахин хэлэх',
    myRec: 'Миний бичлэг', model: 'Жишээ', both: 'Дараалуулж сонсох', slowBtn: 'Удаан сонсох', speed: 'Дууны хурд',
    stopHere: 'Энд зогсоод маргааш үргэлжлүүлж болно. Таны явц хадгалагдсан.', canDo: 'Чадна', redo: 'Дахиад үзье',
    selfDone: 'Та чангаар хэллээ.', optional: '(хүсвэл нэмээрэй)', example: 'Жишээ харах', otherErrors: 'Бусад алдаа',
    errorsHead: 'Монгол хүн ихэвчлэн ингэж алддаг', notesHead: 'Тайлбар', hint: 'Санамж: ', clear: 'Арилгах', relisten: 'Дахин сонсох (удаан)',
    reviewOk: 'Зөв хэлсэн', reviewMiss: 'Мэдээгүй, маргааш дахиад', home: 'Нүүр хуудас', cont: 'Үргэлжлүүлэх',
    netQueued: 'Интернэт тасарсан эсвэл цахим хуудас түр ажиллахгүй байна. Даалгавар тань энэ төхөөрөмжид хадгалагдсан, интернэтэд холбогдоход өөрөө илгээгдэнэ.',
    authQueued: 'Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрмэгц даалгавар тань өөрөө илгээгдэнэ.',
    noStore: 'Энэ хөтөч таны явцыг хадгалж чадахгүй байна (хувийн горим эсвэл санах ой дүүрсэн). Хуудсыг хаавал явц алдагдаж болно.',
    payLater: 'Төлбөрийн хэсэг удахгүй нээгдэнэ. Одоохондоо үнэгүй хичээлүүдээ үргэлжлүүлээрэй.'
  };
  var TMO = { progress2: 12000, homework: 60000, lesson2: 20000 };
  var RETRY = { net: 1, server: 1, busy: 1, auth: 1, noapi: 1, unknown: 1 };
  function withTimeout(p, ms, v) {
    return new Promise(function (res) {
      var t = setTimeout(function () { res(v); }, ms);
      Promise.resolve(p).then(function (x) { clearTimeout(t); res(x); }, function () { clearTimeout(t); res(v); });
    });
  }

  function create(opts) {
    opts = opts || {};
    var base = opts.base || 'lessons2/';
    var st = new U.Store(opts.prefix || 'ztt:l2:');
    var say = opts.say || U.makeTts();
    var player = new U.Player({ audioBase: opts.audioBase || base + 'audio/', say: say, store: st, audioProbe: opts.audioProbe });
    var recdb = new U.RecDB(opts.dbName || 'ztt-l2');
    var getRec = function () { return opts.rec || global.ZTTRec || null; };
    var P = st.get('prog', null) || {};
    ['pos', 'done', 'hw', 'self', 'prep', 'srs', 'hwDraft'].forEach(function (k) { if (!P[k] || typeof P[k] !== 'object') P[k] = {}; });
    if (!Array.isArray(P.outbox)) P.outbox = [];
    if (!Array.isArray(P.ev)) P.ev = [];
    P.ev.forEach(function (e) { if (!e.id) e.id = U.uid(); });
    if (!P.srv) P.srv = { unlocked: [] };
    delete P.srv.paid;                                  // төлбөрийн төлөв зөвхөн сүүлийн pull-аас (санах ойд), localStorage-д үлдээхгүй (e1 M12)
    var INDEX = null, IMGS = null, LESSONS = {}, serverOff = false, pushT = null, pushing = null, pushAgain = false, flushing = null, retryT = null;
    var srvPaid = false, storageBad = false, navSeq = 0, seenPay = {}, syncing = null;
    var root = null, R = null;

    function save() { var ok = st.set('prog', P); if (!ok) storageBad = true; return ok; }
    try { if (global.navigator && global.navigator.storage && global.navigator.storage.persist) global.navigator.storage.persist().then(null, function () {}); } catch (e) {}
    function user() { try { return (opts.user && opts.user()) || {}; } catch (e) { return {}; } }
    function token() { return user().token || null; }
    function paid() { return !!(user().paid || srvPaid); }
    function ev(name, data) {
      var d = data || {};
      try { if (opts.onEvent) opts.onEvent(name, d); } catch (e) {}
      P.ev.push({ id: U.uid(), n: name, d: d, t: Date.now() }); if (P.ev.length > 200) P.ev = P.ev.slice(-200);
      save(); schedulePush();
    }
    function fetchJson(url, ms) {
      var ctl = null; try { if (global.AbortController) ctl = new global.AbortController(); } catch (e) { ctl = null; }
      var p = Promise.resolve().then(function () { return global.fetch(url, ctl ? { cache: 'no-cache', signal: ctl.signal } : { cache: 'no-cache' }); })
        .then(function (r) { return r && r.ok ? r.json() : null; }).then(null, function () { return null; });
      return withTimeout(p, ms || 15000, null).then(function (x) { if (x === null && ctl) { try { ctl.abort(); } catch (e) {} } return x; });
    }
    function announce(t) {
      var n = doc.getElementById('l2-live'); if (!n) return;
      n.textContent = ''; setTimeout(function () { n.textContent = String(t || ''); }, 60);
    }

    /* ---------- Сервер (action: progress2, homework + lid, lesson2; engine_hooks.md) ---------- */
    // Бүх хүсэлт хугацаатай (progress2 12 сек, homework 60 сек, lesson2 20 сек). Хугацаа хэтэрвэл { error:'net' }.
    function call(action, data) {
      if (!opts.api || serverOff) return Promise.resolve({ ok: false, error: 'noapi' });
      var ms = (opts.timeouts && opts.timeouts[action]) || TMO[action] || 15000;
      var p = Promise.resolve().then(function () { return opts.api(action, data, ms); });
      return withTimeout(p, ms, { ok: false, error: 'net', timeout: true }).then(function (j) {
        j = j || { ok: false, error: 'server' };
        if (j.error === 'unknown' && action === 'progress2') serverOff = true;   // сервер шинэчлэгдээгүй: энэ удаад дахин оролдохгүй
        return j;
      });
    }
    function srsOut() {
      var o = {}, n = 0;
      Object.keys(P.srs).forEach(function (k) { var x = P.srs[k]; if (n++ < 600) o[k] = [x.lv || 0, x.due || 0, x.g || 0]; });
      return o;
    }
    function srsSource(k) {
      var hit = null;
      ((INDEX && INDEX.lessons) || []).forEach(function (m) { (m.srs || []).forEach(function (x) { if (!hit && x.en && srsKey(x) === k) hit = U.assign({ lid: m.id }, x); }); });
      return hit;
    }
    function merge(s) {
      if (!s) return;
      var pos = s.pos || {};
      Object.keys(pos).forEach(function (k) { var a = P.pos[k], b = pos[k]; if (b && (!a || (b.t || 0) > (a.t || 0))) P.pos[k] = b; });
      var d = s.done || {}; Object.keys(d).forEach(function (k) { if (!P.done[k]) P.done[k] = d[k]; });
      var h = s.hw || {};
      Object.keys(h).forEach(function (k) {
        var a = P.hw[k], b = h[k]; if (!b) return;
        if (!a) P.hw[k] = b;
        else if (b.status === 'checked' && a.status !== 'checked') U.assign(a, { status: 'checked', score: b.score });   // e3 M3
      });
      var sc = s.self || {}; Object.keys(sc).forEach(function (k) { P.self[k] = U.assign({}, sc[k], P.self[k]); });
      var sr = s.srs || {};
      Object.keys(sr).forEach(function (k) {
        var v = sr[k], cur = P.srs[k]; if (!Array.isArray(v)) return;
        if (!cur) { var src = srsSource(k); if (src) P.srs[k] = { mn: src.mn, en: src.en, alt: src.alt || [], lid: src.lid, lv: v[0], due: v[1], g: v[2], seen: v[2] ? 1 : 0 }; }
        else if ((v[2] || 0) > (cur.g || 0)) U.assign(cur, { lv: v[0], due: v[1], g: v[2], seen: 1 });
      });
    }
    function setSrv(j) {
      var before = P.srv.unlocked.join(','), paidBefore = srvPaid;
      if (Array.isArray(j.unlocked)) P.srv.unlocked = j.unlocked;
      if (j.paid != null) srvPaid = !!j.paid;
      return before !== P.srv.unlocked.join(',') || paidBefore !== srvPaid;
    }
    function pull() {
      if (!token()) return Promise.resolve(null);
      return call('progress2', { get: 1 }).then(function (j) {
        if (j && j.ok) { merge(j.state); var ch = setSrv(j); save(); onSynced(ch); }
        return j;
      });
    }
    // Нэг удаад нэг push. Үйлдлийг id-аар нь л хасна (давхардахгүй, e1 I5).
    function schedulePush(ms) {
      if (!token() || !opts.api || serverOff) return;
      clearTimeout(pushT); pushT = setTimeout(push, ms != null ? ms : opts.pushMs == null ? 20000 : opts.pushMs);
    }
    function push() {
      clearTimeout(pushT); pushT = null;
      if (!token()) return Promise.resolve(null);
      if (pushing) { pushAgain = true; return pushing; }
      var evs = P.ev.slice(0, 60);
      pushing = call('progress2', { set: { pos: P.pos, done: P.done, self: P.self, srs: srsOut() }, ev: evs }).then(function (j) {
        var sent = {}; evs.forEach(function (e) { sent[e.id] = 1; });
        if (j && j.ok) {
          P.ev = P.ev.filter(function (e) { return !sent[e.id]; });
          merge(j.state); var ch = setSrv(j); save(); onSynced(ch);
          if (P.ev.length) pushAgain = true;
        } else if (j && j.error === 'busy') { clearTimeout(pushT); pushT = setTimeout(push, 6000); }
        return j;
      }).then(function (j) {
        pushing = null;
        if (pushAgain) { pushAgain = false; schedulePush(); }
        return j;
      });
      return pushing;
    }
    // Хуудас нуугдахад (апп солих, таб хаах) хүлээж буй push-ийг шууд илгээнэ (e1 M14)
    if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', function () {
      if (doc.visibilityState === 'hidden' && pushT && token()) push();
      if (doc.visibilityState === 'visible' && P.outbox.length) flushOutbox();
    });
    if (global.addEventListener) global.addEventListener('pagehide', function () { if (pushT && token()) push(); });

    /* ---------- Гэрийн даалгаврын outbox (урьдчилан бичнэ, sid-ээр давхардахгүй) ---------- */
    function hwStatusNote(j) { return j && j.error === 'auth' ? T.authQueued : j && j.error === 'noapi' && !opts.api ? '' : T.netQueued; }
    function nextMidnight() { var d = new Date(); d.setHours(24, 0, 5, 0); return d.getTime(); }
    function dropOutbox(id) { P.outbox = P.outbox.filter(function (x) { return x.id !== id; }); }
    function dropQueuedRecs(item) { (item.recs || []).forEach(function (r) { recdb.del('out:' + r.cid); }); }
    // → 'ok' | 'queued' | 'rejected'
    function applyHw(item, j) {
      var lid = item.lid, cur = P.hw[lid] || {};
      if (j && j.ok) {
        dropOutbox(item.id);
        P.hw[lid] = U.assign(cur, { status: (j.result && j.result.status) || 'sent', result: j.result || null, note: '', sid: item.id });
        save(); return 'ok';
      }
      var e = j && j.error;
      if (e === 'max') { dropOutbox(item.id); dropQueuedRecs(item); P.hw[lid] = U.assign(cur, { status: 'sent', note: j.message || '' }); save(); return 'ok'; }
      if (e === 'limit') { item.notBefore = nextMidnight(); P.hw[lid] = U.assign(cur, { status: 'queued', note: j.message || '' }); save(); return 'queued'; }
      if (!e || RETRY[e] || (e === 'n' && !j.message)) {          // сүлжээ, түр алдаа, шинэчлэгдээгүй сервер → дахин илгээнэ
        P.hw[lid] = U.assign(cur, { status: 'queued', note: hwStatusNote(j) }); save(); return 'queued';
      }
      // Дахин илгээгээд ч болохгүй алдаа (short, speak, locked, paid, n): жинхэнэ мессежийг харуулж, outbox-оос хасна
      dropOutbox(item.id); dropQueuedRecs(item);
      if (item.draft) P.hwDraft[lid] = item.draft;
      delete P.hw[lid];
      item.rejected = (j && j.message) || 'Даалгаврыг хүлээж авсангүй.';
      save(); return 'rejected';
    }
    function sendHw(item) {
      var payload = U.assign({}, item.payload, { done: doneList() });
      return call('homework', payload).then(function (j) {
        if (j && j.error === 'locked' && !item.relock && token()) {       // сервер хичээлийн явцыг аваагүй байж магадгүй: нэг удаа push хийгээд дахин
          item.relock = true;
          return withTimeout(push(), 13000, null).then(function () { return call('homework', U.assign({}, payload, { done: doneList() })); });
        }
        return j;
      });
    }
    function doneList() { var o = {}; Object.keys(P.done).forEach(function (k) { o[k] = 1; }); return o; }
    // Бичлэгийг дараалалд байх үед хадгалсан бол (холболтгүй байхад илгээсэн) одоо хиймэл оюунд илгээнэ
    function uploadQueuedRecs(item) {
      var rec = getRec(); if (!rec || !rec.upload || !(item.recs || []).length) return Promise.resolve();
      return item.recs.reduce(function (pr, r) {
        return pr.then(function () {
          return recdb.get('out:' + r.cid).then(function (x) {
            if (!x || !x.blob) return null;
            var res = { blob: x.blob, clientId: r.cid, mimeType: (x.meta && x.meta.mime) || x.blob.type, durationSec: x.meta && x.meta.dur };
            return withTimeout(rec.upload(res, { task: r.task, model: r.model, need: r.need, n: item.lid, kind: 'hw', mock: opts.mock ? 'ok' : undefined }), 160000, null).then(function (j) {
              if (j && (j.ok || !j.retry)) {
                var h = P.hw[item.lid]; if (h) { h.recRes = h.recRes || {}; h.recRes[r.i] = j; save(); }
                recdb.del('out:' + r.cid);
              }
            });
          });
        });
      }, Promise.resolve());
    }
    function flushOutbox() {
      if (flushing) return flushing;
      clearTimeout(retryT); retryT = null;
      if (!token() || !P.outbox.length) return Promise.resolve(0);
      var list = P.outbox.slice(), sent = 0, now = Date.now();
      flushing = list.reduce(function (pr, item) {
        return pr.then(function () {
          if (item.notBefore && item.notBefore > now) return null;
          if (!P.outbox.some(function (x) { return x.id === item.id; })) return null;
          return sendHw(item).then(function (j) {
            var r = applyHw(item, j);
            if (r === 'ok') { sent++; return uploadQueuedRecs(item); }
          });
        });
      }, Promise.resolve()).then(function () { return sent; }, function () { return sent; }).then(function (n) {
        flushing = null;
        if (P.outbox.length) retryT = setTimeout(function () { if (!doc || doc.visibilityState !== 'hidden') flushOutbox(); }, opts.retryMs || 60000);
        if (n && R && R.kind === 'home' && root) home(root);
        return n;
      });
      return flushing;
    }
    if (global.addEventListener) global.addEventListener('online', function () { ensureIndex(); flushOutbox(); schedulePush(1000); });

    /* ---------- Өгөгдөл: дэлгэцийг сүлжээг хүлээлгүй зурна, сервертэй ард нь тааруулна ---------- */
    var idxP = null;
    function ensureIndex() {
      if (INDEX) return Promise.resolve(INDEX);
      if (idxP) return idxP;
      idxP = fetchJson(base + 'index.json', 10000).then(function (ix) { idxP = null; if (ix && Array.isArray(ix.order)) INDEX = ix; return INDEX; });
      return idxP;
    }
    function setImgs(list) { if (!Array.isArray(list)) return; var h = {}; list.forEach(function (x) { h[String(x).replace(/\.png$/, '')] = 1; }); IMGS = h; }
    var ready = ensureIndex().then(function () {
      return Promise.all([fetchJson(player.base + 'index.json', 6000), opts.imgManifest === false ? null : fetchJson(base + 'img/index.json', 6000)]);
    }).then(function (r) {
      var man = r[0];
      player.setManifest(Array.isArray(man) ? man : (man && man.files) || []);
      setImgs(r[1]);
      syncing = sync();
      return E;
    });
    function sync() {
      if (!token()) return Promise.resolve(null);
      return pull().then(function () { return flushOutbox(); }).then(function () { if (P.ev.length) schedulePush(2000); });
    }
    // Ард талын pull дууссаны дараа: нүүр хуудас эсвэл түгжээтэй дэлгэцийг шинэчилнэ
    function onSynced(changed) {
      if (!changed || !R || !root) return;
      if (R.kind === 'home') home(root);
      else if (R.kind === 'locked' && isOpen(R.lid)) lesson(root, R.lid);
    }

    function order() { return (INDEX && INDEX.order) || []; }
    function meta(id) { var l = (INDEX && INDEX.lessons) || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
    function unitOf(id) { var m = meta(id), u = Number((/^u(\d+)_/.exec(id) || [])[1]) || 0; return Math.max(u, Number(m && m.unit) || 0); }
    function loadLesson(id) {
      if (LESSONS[id]) return Promise.resolve(LESSONS[id]);
      if (isPaidLesson(id)) {   // 2-р бүлгээс хойш: зөвхөн нэвтэрсэн, төлсөн суралцагчид серверээс (e3 C2)
        return call('lesson2', { lid: id }).then(function (j) { if (j && j.ok && j.lesson && j.lesson.id === id) { LESSONS[id] = j.lesson; return j.lesson; } return null; });
      }
      return fetchJson(base + id + '.json', 15000).then(function (L) { if (L && L.id === id) LESSONS[id] = L; return L; });
    }
    function prevOf(id) { var o = order(), i = o.indexOf(id); return i > 0 ? meta(o[i - 1]) : null; }
    function nextOf(id) { var o = order(), i = o.indexOf(id); return i >= 0 && i < o.length - 1 ? meta(o[i + 1]) : null; }
    function hwSent(id) { return !!P.hw[id]; }
    function lessonComplete(id) { var m = meta(id); return !!P.done[id] && (!m || !m.hasHw || hwSent(id)); }
    function isPaidLesson(id) { return unitOf(id) >= 2; }
    function isOpen(id) {
      var m = meta(id);
      if (!m) return false;
      if (isPaidLesson(id) && !paid()) return false;
      if (opts.allOpen) return true;
      if (P.srv.unlocked.indexOf(id) >= 0) return true;
      var p = prevOf(id);
      if (!p) return true;
      return p.hasHw ? hwSent(p.id) : !!P.done[p.id];
    }
    function lockReason(id) {
      if (isPaidLesson(id) && !paid()) return 'Энэ хичээл төлбөртэй хэсэгт багтана';
      var p = prevOf(id); if (!p) return '';
      return p.hasHw ? p.code + ' хичээлийн гэрийн даалгаврыг илгээхэд нээгдэнэ' : p.code + ' хичээлийг дуусгахад нээгдэнэ';
    }
    function nextUp() {
      var o = order();
      for (var i = 0; i < o.length; i++) {
        var id = o[i], m = meta(id);
        if (!isOpen(id)) continue;
        if (!P.done[id]) {
          var p = P.pos[id];
          return { id: id, kind: 'lesson', label: p && p.i > 0 ? 'Үргэлжлүүлэх: ' + m.code + ', ' + (p.i + 1) + '-р алхам' : (i === 0 && !Object.keys(P.done).length ? 'Эхлэх: ' : 'Дараагийн хичээл: ') + m.code + ' ' + m.title };
        }
        if (m.hasHw && !hwSent(id)) return { id: id, kind: 'hw', label: 'Гэрийн даалгавар: ' + m.code + ' ' + m.title };
      }
      return null;
    }

    /* ---------- Өдрийн давтлага (завсартай давтлага: 1, 3, 7, 16, 35 хоног) ---------- */
    var GAPS = [1, 3, 7, 16, 35];
    function srsKey(x) { return 'en|' + String(x.en).toLowerCase(); }
    function addSrs(items, lid, due) {
      var n = 0;
      (items || []).forEach(function (x) {
        if (!x || !x.en) return;
        var k = srsKey(x), cur = P.srs[k];
        if (!cur) { P.srs[k] = { mn: x.mn, en: x.en, alt: x.alt || [], lid: x.lid || lid, lv: 0, due: due }; n++; }
        else if (due < cur.due) { cur.due = due; n++; }
      });
      save(); return n;
    }
    function srsDue() {
      var d = today(), out = [];
      Object.keys(P.srs).forEach(function (k) { if (P.srs[k].due <= d) out.push(k); });
      out.sort(function (a, b) { return P.srs[a].due - P.srs[b].due; });
      return out.slice(0, 20);
    }
    // ok=false (мэдээгүй): нэг шат буцаж, маргааш дахин (plan §13, 10.1)
    function srsGrade(k, ok) {
      var x = P.srs[k]; if (!x) return;
      if (ok) { x.lv = Math.min(GAPS.length - 1, (x.lv || 0) + (x.seen ? 1 : 0)); x.due = today() + GAPS[x.lv]; x.seen = 1; }
      else { x.lv = Math.max(0, (x.lv || 0) - 1); x.due = today() + 1; x.seen = 1; }
      x.g = today();
      save(); schedulePush();
    }
    function today() { return opts.today ? opts.today() : U.today(); }

    /* ---------- Дуу ---------- */
    function voiceOf(who) { var v = R && R.L && R.L.voices ? R.L.voices[who] : null; return v || null; }
    function pitchOf(who) { var v = voiceOf(who); return v ? (v.gender === 'M' ? 0.85 : 1.1) : undefined; }
    function who2(who) { if (!who || who === 'N') return ''; var v = voiceOf(who); return v && v.label ? v.label : who; }   // «N» (тайлбарлагч)-ыг харуулахгүй (e2 Ч1)
    function amap(aid) { return R && R.AM && aid ? R.AM[aid] : null; }
    function pobj(o, who) { return { aid: o.aid, say: o.say, en: o.en || o.text || o.full, rate: o.rate, pitch: pitchOf(who || o.who), entry: amap(o.aid) }; }
    function reg(o) { R.pl.push(o); return R.pl.length - 1; }
    function playBtn(o, who, label, cls) {
      return '<button type="button" class="l2-play' + (cls ? ' ' + cls : '') + '" data-a="play" data-p="' + reg(pobj(o, who)) + '" aria-label="' + esc(label || T.listen) + (o.en ? ': ' + esc(plain(o.en)) : '') + '"><span aria-hidden="true">▶</span>' + (label === '' ? '' : ' ' + esc(label || T.listen)) + '</button>';
    }
    function ttsBtn(text, inner, quiet) { return '<button type="button" class="l2-tts" data-a="tts" data-t="' + esc(text) + '" lang="en"' + (quiet ? ' tabindex="-1"' : '') + '>' + inner + '</button>'; }
    function modelUrl(aid) { return aid && player.hasFile(aid) ? player.url(aid) : ''; }
    function img(name, big) { return U.imgHtml(name, base, big, IMGS); }
    // iOS: хөтөч автоматаар тоглуулахыг зөвшөөрөөгүй → дэлгэцийн доод хэсэгт «▶ Сонсох» товч (дарахад дахин тоглуулна)
    player.onBlocked = function (retry) {
      if (!root) return;
      var old = doc.getElementById('l2-unblock'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var b = doc.createElement('button'); b.type = 'button'; b.id = 'l2-unblock'; b.className = 'l2-primary l2-unblock';
      b.innerHTML = '<span aria-hidden="true">▶</span> ' + T.listen;
      b.onclick = function () { if (b.parentNode) b.parentNode.removeChild(b); retry(); };
      root.appendChild(b); announce('Дууг сонсохын тулд «' + T.listen + '» товчийг дараарай.');
    };

    /* ---------- Бичлэг (ZTTRec) ---------- */
    // «Микрофонгүйгээр үргэлжлүүлэх»-ийг сонгосон бол энэ удаагийн (хөтчийн таб) турш санана: дараагийн ээлжүүдэд «Сонсоод өөрөө шалгах» эхэнд гарна (v2 personas I3)
    var noMic = false;
    try { noMic = global.sessionStorage && global.sessionStorage.getItem((opts.prefix || 'ztt:l2:') + 'nomic') === '1'; } catch (e) {}
    function setNoMic(v) { noMic = !!v; try { if (global.sessionStorage) { if (v) global.sessionStorage.setItem((opts.prefix || 'ztt:l2:') + 'nomic', '1'); else global.sessionStorage.removeItem((opts.prefix || 'ztt:l2:') + 'nomic'); } } catch (e) {} }
    function recordVia(o) {
      var rec = getRec();
      if (!rec || !rec.record) return Promise.resolve({ ok: true, selfCheck: true, said: true, blob: null, norec: true });
      return rec.record({ title: o.title, prompt: o.prompt, modelText: o.modelText || '', modelAudio: o.modelAudio || '', maxSec: o.maxSec || 20,
        doneLabel: o.doneLabel, autoStart: !!o.autoStart, say: function (t, x) { player.play({ say: t }, x && x.end); } }).then(function (res) {
        if (res && res.ok && res.blob) { P.micOk = 1; save(); if (noMic) setNoMic(false); }
        if (res && res.ok && res.selfCheck) { P.micAsked = 1; save(); ev('speak_selfcheck', { lid: R && R.lid }); if (!res.blob) setNoMic(true); }
        return res || { ok: false, cancelled: true };
      }, function () { return { ok: false, cancelled: true }; });
    }
    function playUrl(url, end) {
      player.stop(); var tok = player.tok;
      var fin = function () { if (tok === player.tok && end) end(); };
      try {
        var a = player.audio(); a.onended = fin; a.onerror = fin;
        a.src = url; try { a.playbackRate = 1; } catch (e) {}
        var p = a.play(); if (p && p.then) p.then(null, function (e) { if (e && e.name === 'NotAllowedError' && player.onBlocked) player.onBlocked(function () { playUrl(url, end); }); else fin(); });
      } catch (e) { fin(); }
    }
    // blob: холбоосыг бүртгэж, дэлгэц солигдоход чөлөөлнө (e1 I17)
    var URLS = [];
    function blobUrl(b) { try { var u = global.URL.createObjectURL(b); URLS.push(u); return u; } catch (e) { return ''; } }
    function revoke(u) { if (!u) return; try { global.URL.revokeObjectURL(u); } catch (e) {} URLS = URLS.filter(function (x) { return x !== u; }); }
    function dropRes(r) { if (r && r.url) revoke(r.url); }
    function revokeAll() { URLS.forEach(function (u) { try { global.URL.revokeObjectURL(u); } catch (e) {} }); URLS = []; }
    function track(res) { if (res && res.url && URLS.indexOf(res.url) < 0) URLS.push(res.url); return res; }

    /* ---------- Яриа таних (туслах; зөвхөн дэмждэг хөтөчид) ---------- */
    function srAvailable() {
      var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (!SR) return false;
      var ua = (global.navigator && global.navigator.userAgent) || '';
      if (/iPhone|iPad|iPod/.test(ua) && global.navigator.standalone) return false;
      return true;
    }
    var MSG_SR = {
      none: 'Энэ хөтөч яриа таньдаггүй. Жишээг сонсоод чангаар хэлээрэй. Дараа нь «' + T.said + '» товчийг дараарай.',
      deny: 'Микрофоны зөвшөөрөл өгөөгүй байна. Жишээг сонсоод чангаар хэлээрэй. Дараа нь «' + T.said + '» товчийг дараарай.',
      quiet: 'Юу ч сонсогдсонгүй. Утсаа ойртуулаад «🎤 ' + T.sayAgain + '» товчийг дараарай.'
    };
    var srCur = null;
    function srStop() { if (srCur) { var r = srCur; srCur = null; try { r.onresult = r.onerror = r.onend = null; r.abort(); } catch (e) {} } }
    function hear(done, fail) {
      var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (!SR) { fail(MSG_SR.none, 'none'); return; }
      player.stop(); srStop();
      var alts = [], fin = false, err = '', tm = null, r = null;
      var finish = function () {
        if (fin) return; fin = true; clearTimeout(tm); if (srCur === r) srCur = null;
        if (alts.length && alts[0]) done(alts);
        else if (err === 'not-allowed' || err === 'service-not-allowed') fail(MSG_SR.deny, 'deny');
        else fail(MSG_SR.quiet, 'quiet');
      };
      try {
        r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 3; r.interimResults = false; r.continuous = false;
        r.onresult = function (e) { var res = e.results[e.results.length - 1]; alts = Array.prototype.map.call(res, function (x) { return String(x.transcript || '').trim(); }).filter(Boolean); finish(); try { r.stop(); } catch (x) {} };
        r.onerror = function (e) { err = (e && e.error) || 'error'; finish(); };
        r.onend = function () { finish(); };
        srCur = r;
        r.start();
        tm = setTimeout(function () { try { r.stop(); } catch (e) {} setTimeout(finish, 800); }, 9000);
      } catch (e) { srCur = null; fail(MSG_SR.deny, 'deny'); }
    }

    /* =============== Асуулт (items) =============== */
    function S(key) { return R.st[key] || (R.st[key] = { tries: 0, wrong: [], vals: [] }); }
    function itemsHtml(items, key) { return (items || []).map(function (it, j) { return itemHtml(it, key + '.' + j); }).join(''); }
    function partsHtml(parts, key) {
      return (parts || []).map(function (p, j) {
        return '<div class="l2-part">' + (p.instr ? '<p class="l2-pinstr">' + fmt(p.instr) + '</p>' : '') + itemsHtml(p.items, key + '.' + j) + '</div>';
      }).join('');
    }
    function exHtml(ex, key) {
      if (!ex) return '';
      var parts = ex.parts || [{ instr: ex.instr, items: ex.items }];
      return '<div class="l2-ex">' + (ex.parts && ex.instr ? '<p class="l2-pinstr">' + fmt(ex.instr) + '</p>' : '') + partsHtml(parts, key) + '</div>';
    }
    function resolved(it, s) { return it.k === 'say' ? !!s.said : it.k === 'match' ? !!s.done : !!s.done; }
    function itemHtml(it, key) {
      R.items[key] = it;
      var s = S(key);
      if (it.k === '_recall') return '<div class="l2-card l2-recall" id="l2i-' + esc(key) + '" data-k="' + esc(key) + '"' + (s.said ? '' : ' data-open="1"') + '>' + recallInner(it.x, key) + '</div>';
      var body = (ITEM[it.k] || ITEM._)(it, key, s);
      return '<div class="l2-item l2-k-' + esc(it.k) + '" id="l2i-' + esc(key) + '" data-k="' + esc(key) + '"' + (resolved(it, s) ? '' : ' data-open="1"') + '>' + body + '</div>';
    }
    function refresh(key, focusSel) {
      var el = doc.getElementById('l2i-' + key); if (!el) return;
      var tmp = doc.createElement('div'); tmp.innerHTML = itemHtml(R.items[key], key);
      var nu = tmp.firstChild; el.parentNode.replaceChild(nu, el);
      U.hideBrokenImgs(nu);
      if (focusSel) { var f = nu.querySelector(focusSel); if (f && f.focus) f.focus(); }
      var it = R.items[key], s = R.st[key];
      if (it && s && it.k !== 'say' && it.k !== '_recall') { var t = it.k === 'match' ? (s.done ? 'Бүгдийг холболоо!' : s.msg || '') : fbText(s, it); if (t) announce(t); }
    }
    function afterAnswer(key) {
      var it = R.items[key], s = S(key);
      if (R.onAnswer) R.onAnswer(key, it, s);
      var stp = R.steps && R.steps[R.i];
      if (stp && stp.type === 'setup' && key.indexOf(stp.id + '.') === 0) { if (s.ok) { P.kbd = null; save(); } redrawBody(); announce(s.ok ? 'Сайн байна! Англи гар тань бэлэн боллоо.' : fbText(s, it)); if (s.done) { var nb0 = root.querySelector('[data-a="next"]'); if (nb0 && nb0.focus) nb0.focus(); } return; }
      if (s.done || s.said) {
        refresh(key);
        updSummary();
        var nx = root.querySelector('.l2-item[data-open] button:not([disabled]), .l2-item[data-open] input');
        if (nx && nx.focus) nx.focus(); else { var nb = root.querySelector('[data-a="next"]'); if (nb && nb.focus) nb.focus(); }
      }
    }
    // Хариултын мессеж. Дэлгэц уншигчид нэг байнгын aria-live бүсээр (announce) хэлнэ (e1 I7).
    function wrongText(it) { return it && (it.k === 'gap' || it.k === 'type') ? T.wrongType : T.wrong1; }
    function fbText(s, it) {
      if (s.msg === 'cyr') return U.MSG_CYR;
      if (s.ok) return T.right + (s.note ? ' ' + plain(s.note) : '') + (it.why ? ' ' + plain(it.why) : '');
      if (s.reveal) return T.answer + plain(revealText(it)) + '. ' + (it.why ? plain(it.why) : T.nextQ);
      if (s.tries) return (s.hintMsg ? plain(s.hintMsg) + ' ' : '') + wrongText(it);
      return '';
    }
    function fb(s, it) {
      if (s.msg === 'cyr') return '<p class="l2-fb l2-bad">' + esc(U.MSG_CYR) + '</p>';
      if (s.ok) return '<p class="l2-fb l2-good">' + T.right + (s.note ? ' ' + fmt(s.note) : '') + (it.why ? ' ' + fmt(it.why) : '') + '</p>';
      if (s.reveal) return '<p class="l2-fb l2-reveal">' + T.answer + '<b>' + fmt(revealText(it)) + '</b><br>' + (it.why ? fmt(it.why) : T.nextQ) + '</p>';
      if (s.tries) return '<p class="l2-fb l2-bad">' + (s.hintMsg ? fmt(s.hintMsg) + ' ' : '') + wrongText(it) + '</p>' + (R.relisten && R.relisten[s._k] ? '<button type="button" data-a="relisten" data-k="' + esc(s._k) + '">' + T.relisten + '</button>' : '');
      return '<p class="l2-fb"></p>';
    }
    function revealText(it) {
      if (it.k === 'mcq') return it.a;
      if (it.k === 'gap') return it.full || it.a.map(function (x) { return x[0]; }).join(' … ');
      if (it.k === 'type') return it.a[0];
      if (it.k === 'order') return it.a;
      return '';
    }
    var ITEM = {
      _: function () { return ''; },
      mcq: function (it, key, s) {
        s._k = key;
        if (!s.opts) s.opts = U.seedShuffle(it.opts, key + '|' + it.a);
        var h = (it.img ? '<div class="l2-qimg">' + img(it.img) + '</div>' : '') + (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '');
        if (it.say) h += playBtn({ say: it.say, aid: it.aid, en: it.say }, null, T.listen);
        h += '<div class="l2-opts" role="group">' + s.opts.map(function (o, i) {
          var cls = s.done ? (o === it.a ? ' right' : s.wrong.indexOf(o) >= 0 ? ' wrong' : ' dim') : (s.wrong.indexOf(o) >= 0 ? ' wrong' : '');
          return '<button type="button" class="l2-opt' + cls + '" data-a="pick" data-k="' + esc(key) + '" data-o="' + i + '"' + (s.done || s.wrong.indexOf(o) >= 0 ? ' disabled' : '') + '>' +
            '<span class="l2-n" aria-hidden="true">' + (i + 1) + '</span><span>' + fmt(o) + '</span></button>';
        }).join('') + '</div>';
        return h + fb(s, it);
      },
      gap: function (it, key, s) {
        var segs = String(it.text).split('___'), h = '<p class="l2-gap" lang="en">';
        segs.forEach(function (sg, b) {
          h += esc(sg);
          if (b < segs.length - 1) {
            var cls = s.bad && s.bad.indexOf(b) >= 0 ? ' bad' : (s.ok || s.reveal) ? ' good' : '';
            h += '<input class="l2-in' + cls + '" data-in="gap" data-k="' + esc(key) + '" data-b="' + b + '" value="' + esc(s.vals[b] || '') + '" aria-label="Хоосон зай ' + (b + 1) + '"' +
              ' autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done" size="' + Math.max(4, Math.min(12, String((it.a[b] || [''])[0]).length + 2)) + '"' + (s.done ? ' readonly' : '') + '>';
          }
        });
        h += '</p>' + (it.hint ? '<p class="l2-hint">' + T.hint + fmt(it.hint) + '</p>' : '');
        if (!s.done) h += '<button type="button" class="l2-primary" data-a="check" data-k="' + esc(key) + '">' + T.check + '</button>';
        else if (it.say || it.full) h += '<p class="l2-full" lang="en">' + esc(it.full || '') + ' ' + playBtn({ say: it.say || it.full, aid: it.aid, en: it.full }, null, '') + '</p>';
        return h + fb(s, it);
      },
      type: function (it, key, s) {
        var h = '';
        if (it.prompt) h += '<p class="l2-q">Ингэж бичээрэй: <b lang="en">' + esc(it.prompt) + '</b></p>';
        if (it.say) h += playBtn({ say: it.say, aid: it.aid, en: '' }, null, T.listen);
        h += '<p><input class="l2-in l2-wide' + (s.ok || s.reveal ? ' good' : s.tries && !s.done ? ' bad' : '') + '" data-in="type" data-k="' + esc(key) + '" data-b="0" value="' + esc(s.vals[0] || '') + '" aria-label="Хариулт"' +
          ' autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done"' + (s.done ? ' readonly' : '') + '></p>';
        if (it.letterTiles && !s.done) {
          h += '<div class="l2-tiles" role="group" aria-label="Үсгийн товчлуур">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (L) {
            return '<button type="button" data-a="tile" data-k="' + esc(key) + '" data-l="' + L + '">' + L + '</button>';
          }).join('') + '<button type="button" data-a="tileback" data-k="' + esc(key) + '" aria-label="Сүүлийн үсгийг арилгах">⌫</button></div>';
        }
        if (!s.done) h += '<button type="button" class="l2-primary" data-a="check" data-k="' + esc(key) + '">' + T.check + '</button>';
        return h + fb(s, it);
      },
      order: function (it, key, s) {
        if (!s.sel) s.sel = [];
        var used = {}; s.sel.forEach(function (w) { used[w] = 1; });
        var h = '<div class="l2-built" lang="en">' + (s.sel.length || s.done ? (s.done ? esc(it.a) : s.sel.map(function (w, j) {
          return '<button type="button" class="l2-chip on" data-a="unchip" data-k="' + esc(key) + '" data-j="' + j + '">' + esc(it.words[w]) + '</button>';
        }).join('') + '<span class="l2-end">' + esc(it.end || '') + '</span>') : '<span class="l2-mute">Үгийг дарааллаар нь дараарай.</span>') + '</div>';
        if (!s.done) {
          h += '<div class="l2-pool" lang="en">' + it.words.map(function (w, i) {
            return used[i] ? '' : '<button type="button" class="l2-chip" data-a="chip" data-k="' + esc(key) + '" data-w="' + i + '">' + esc(w) + '</button>';
          }).join('') + '</div>';
          if (s.sel.length) h += '<button type="button" data-a="chipclear" data-k="' + esc(key) + '">' + T.clear + '</button>';
        } else if (it.say) h += playBtn({ say: it.say, aid: it.aid, en: it.a }, null, T.listen);
        return h + fb(s, it);
      },
      say: function (it, key, s) {
        return '<p class="l2-say" lang="en">' + rich(it.text) + '</p>' + (/\[/.test(it.text) ? '<p class="l2-hint">Доогуур зураастай үгийг өөрийнхөөрөө солиорой.</p>' : '') +
          speakW(key, { model: plain(it.text), po: { say: plain(it.text) }, need: it.need, needShow: it.needShow });
      },
      match: function (it, key, s) {
        if (!s.r) s.r = U.seedShuffle(it.pairs.map(function (_, i) { return i; }), key);
        if (!s.m) s.m = {};
        if (!s.t) s.t = {};
        var cell = function (v) { var m = /^flag:([A-Z]{2})$/i.exec(v); return m ? img(v) : '<span lang="en">' + esc(v) + '</span>'; };
        var h = '<div class="l2-match"><div class="l2-col" role="group" aria-label="Зүүн тал">' + it.pairs.map(function (p, i) {
          var on = s.m[i] != null;
          return '<button type="button" class="l2-mb' + (on ? ' done' : '') + (s.sel === i ? ' sel' : '') + '" data-a="ml" data-k="' + esc(key) + '" data-i="' + i + '"' + (on ? ' disabled' : '') + ' aria-pressed="' + (s.sel === i) + '">' + cell(p[0]) + '</button>';
        }).join('') + '</div><div class="l2-col" role="group" aria-label="Баруун тал">' + s.r.map(function (ri) {
          var on = false; Object.keys(s.m).forEach(function (k) { if (s.m[k] === ri) on = true; });
          return '<button type="button" class="l2-mb' + (on ? ' done' : '') + '" data-a="mr" data-k="' + esc(key) + '" data-i="' + ri + '"' + (on ? ' disabled' : '') + '>' + cell(it.pairs[ri][1]) + '</button>';
        }).join('') + '</div></div>';
        var msg = s.done ? '<p class="l2-fb l2-good">Бүгдийг холболоо!</p>' : s.msg ? '<p class="l2-fb l2-bad">' + esc(s.msg) + '</p>' : '<p class="l2-fb"></p>';
        return h + msg;
      }
    };

    /* «Хэлэх» хэсэг: микрофон (хөтчийн яриа таних) эсвэл «Сонсоод өөрөө шалгах» → «Би чангаар хэлсэн» / «Дахиад».
       Өдрийн давтлагад (R.kind === 'review') «Зөв хэлсэн» / «Мэдээгүй, маргааш дахиад» (e2 N3). c.noMic: зөвхөн өөрөө шалгах. */
    function speakW(key, c) {
      var s = S(key); R.sw[key] = c;
      var review = R.kind === 'review';
      var model = '<p class="l2-model" lang="en">' + esc(c.model) + ' ' + playBtn(c.po, c.who, '') + '</p>';
      if (s.said) return '<p class="l2-fb l2-good">✓ ' + T.selfDone + '</p>' + model;
      var mic = srAvailable() && c.need && !c.noMic;
      var h = '';
      if (s.heard != null) {
        h += '<p class="l2-heard">Таны хэлснийг ингэж таньлаа: <b lang="en">«' + esc(s.heard) + '»</b></p>' +
          (s.hok ? '<p class="l2-fb l2-good">Сайн байна!</p>' : '<p class="l2-fb">Жишээг сонсоод дахин хэлж үзээрэй.</p>') + model;
      } else if (s.mode === 'self') {
        h += (s.srErr ? '<p class="l2-fb l2-bad">' + esc(s.srErr) + '</p>' : '') + model + '<p>Та ингэж хэлсэн үү? Өөр хэлсэн бол «' + T.again + '» товчийг дараад дахин хэлээрэй.</p>';
      }
      if (s.heard != null || s.mode === 'self') {
        var retry = mic && (s.srKind === 'quiet' || s.heard != null) ? '<button type="button" class="l2-mic" data-a="sw-sr" data-k="' + esc(key) + '">🎤 ' + T.sayAgain + '</button>' : '';
        if (review) {
          var missFirst = s.heard != null && !s.hok;
          return h + '<div class="l2-row"><button type="button" class="' + (missFirst ? '' : 'l2-primary') + '" data-a="sw-said" data-k="' + esc(key) + '">' + T.reviewOk + '</button>' +
            '<button type="button" class="' + (missFirst ? 'l2-primary' : '') + '" data-a="sw-miss" data-k="' + esc(key) + '">' + T.reviewMiss + '</button>' + retry + '</div>';
        }
        return h + '<div class="l2-row"><button type="button" class="l2-primary" data-a="sw-said" data-k="' + esc(key) + '">' + T.said + '</button>' +
          '<button type="button" data-a="sw-again" data-k="' + esc(key) + '">' + T.again + '</button>' + retry + '</div>';
      }
      return (c.recall ? '<p class="l2-hint">Эхлээд англиар чангаар хэлээрэй. Дараа нь товчийг дараарай.</p>' : '') +
        '<div class="l2-row">' + (mic ? '<button type="button" class="l2-mic" data-a="sw-sr" data-k="' + esc(key) + '">🎤 ' + T.micSay + '</button>' : '') +
        '<button type="button" class="l2-primary" data-a="sw-self" data-k="' + esc(key) + '">' + T.selfCheck + '</button></div>' +
        (s.listening ? '<p class="l2-fb">Сонсож байна… одоо хэлээрэй.</p>' : '');
    }

    /* =============== Алхмын хэсгүүд =============== */
    function notesHtml(n) { return n && n.length ? '<div class="l2-notes"><h3>' + T.notesHead + '</h3>' + n.map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>' : ''; }
    function errorsHtml(list) {
      if (!list || !list.length) return '';
      var vis = [], rest = [];
      list.forEach(function (e) { (e.fold || vis.length >= 2 ? rest : vis).push(e); });
      var one = function (e) {
        return '<div class="l2-err"><p>' + fmt(e.mn) + '</p>' + (e.wrong ? '<p class="l2-wr" lang="en"><s>' + esc(e.wrong) + '</s></p>' : '') +
          '<p class="l2-ri" lang="en">✓ ' + esc(e.right) + ' ' + (e.say ? playBtn({ say: e.say, aid: e.aid, en: e.right }, null, '') : '') + '</p></div>';
      };
      return '<div class="l2-errs"><h3>' + T.errorsHead + '</h3>' + vis.map(one).join('') +
        (rest.length ? '<details><summary>' + T.otherErrors + ' (' + rest.length + ')</summary>' + rest.map(one).join('') + '</details>' : '') + '</div>';
    }
    function tableHtml(t) {
      if (!t) return '';
      var cell = function (c) {
        var p = plain(c), m = /\(([A-Za-z ]+)\)/.exec(p);
        if (!U.hasLatin(p) || p === '—') return fmt(c);
        return ttsBtn(m ? m[1] : p.replace(/\([^)]*[Ѐ-ӿ][^)]*\)/g, '').replace(/…/g, '').replace(/\s*[→—]\s*/g, ', ').trim(), fmt(c));
      };
      // Нарийн дэлгэцэнд (<480px) мөр бүр карт болно: нүд бүрийн өмнө баганын нэр (data-h) харагдана (v2 N1, ELT m13)
      var heads = (t.head || []).map(function (h) { return plain(h); });
      return '<div class="l2-tw"><table class="l2-table l2-stack"><thead><tr>' + t.head.map(function (h) { return '<th scope="col">' + fmt(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        t.rows.map(function (r) { return '<tr>' + r.map(function (c, j) { return '<td data-h="' + esc(heads[j] || '') + '">' + cell(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    function lineRow(o, who, extra, label) {
      var wn = who2(who) || label || '';
      return '<div class="l2-line">' + '<div class="l2-lt">' + (wn ? '<b class="l2-who">' + esc(wn) + ':</b> ' : '') + '<span lang="en">' + rich(o.en) + '</span>' + (extra || '') +
        (o.mn && o.mn !== o.en ? '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(o.mn) + '</p></details>' : '') + '</div>' + playBtn(o, who, '') + '</div>';
    }
    function seqBtn(list, key, label) {
      R.seqs[key] = list;
      return '<button type="button" class="l2-playall" data-a="playall" data-k="' + esc(key) + '"><span aria-hidden="true">▶</span> ' + esc(label || T.listenAll) + '</button>';
    }
    function fillHtml(fill, ns, vals) {
      var j = 0;
      return '<div class="l2-fill" lang="en">' + fill.map(function (row) {
        var opt = row.some(function (x) { return x && x.optional; });
        return '<div class="l2-fillrow' + (opt ? ' opt' : '') + '">' + row.map(function (x) {
          if (typeof x === 'string') return '<span>' + esc(x) + '</span>';
          if (x && x.p != null) {
            var k = j++;
            return '<input class="l2-in" data-in="fill" data-ns="' + esc(ns) + '" data-j="' + k + '" value="' + esc(vals[k] || '') + '" placeholder="' + esc(x.p) + '" aria-label="' + esc(x.p) + '"' +
              ' autocapitalize="sentences" autocomplete="off" autocorrect="off" spellcheck="false" lang="en">';
          }
          return '';
        }).join('') + (opt ? ' <small class="l2-mute">' + T.optional + '</small>' : '') + '</div>';
      }).join('') + '</div>';
    }
    // Нөхсөн загвараас бичвэр, бүрэн мөрийн тоо
    function compose(fill, vals) {
      var j = 0, out = [], req = 0, full = 0, missing = 0;
      fill.forEach(function (row) {
        var opt = row.some(function (x) { return x && x.optional; }), txt = '', inputs = 0, filled = 0;
        row.forEach(function (x) {
          if (typeof x === 'string') txt += x;
          else if (x && x.p != null) { var v = String(vals[j++] || '').replace(/\s+/g, ' ').trim(); inputs++; if (v) filled++; txt += v; }
        });
        if (!opt) { req++; if (inputs === filled) full++; else missing++; }
        if (!opt || (inputs && filled === inputs) || (!inputs && opt)) { if (!inputs || filled) out.push(txt.trim()); }
      });
      return { text: out.join(' ').replace(/\s+/g, ' ').trim(), req: req, full: full, missing: missing };
    }
    function prepVals(lid, sid) { P.prep[lid] = P.prep[lid] || {}; return P.prep[lid][sid] || (P.prep[lid][sid] = []); }

    /* =============== Алхмын төрлүүд =============== */
    var STEP = {
      model: function (s) {
        var st = S(s.id), h = '';
        h += '<div class="l2-card l2-modelc">' + (who2(s.who) ? '<b class="l2-who">' + esc(who2(s.who)) + '</b>' : '') + '<p class="l2-big" lang="en">' + rich(s.text) + '</p>' +
          playBtn({ say: s.say, aid: s.aid, en: s.text }, s.who, T.listen, 'l2-primary') +
          (s.mn ? '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(s.mn) + '</p></details>' : '') + '</div>';
        if (s.soundCheck) {
          var sc = s.soundCheck;
          h += '<div class="l2-card"><p class="l2-q">' + esc(sc.q) + '</p><div class="l2-row">' +
            '<button type="button" data-a="sound" data-v="yes" aria-pressed="' + (st.sound === 'yes') + '"' + (st.sound === 'yes' ? ' class="l2-primary"' : '') + '>' + esc(sc.yes) + '</button>' +
            '<button type="button" data-a="sound" data-v="no" aria-pressed="' + (st.sound === 'no') + '">' + esc(sc.no) + '</button></div>' +
            (st.sound === 'no' ? '<p class="l2-fb l2-bad" role="alert">' + esc(sc.noMsg) + '</p>' : st.sound === 'yes' ? '<p class="l2-fb l2-good">Сайн байна!</p>' : '') + '</div>';
        }
        if (s.howto) h += '<ul class="l2-howto">' + s.howto.map(function (x, i) { var ic = ['▶', '🎤'][i]; return '<li>' + (ic ? '<span aria-hidden="true">' + ic + '</span> ' : '') + fmt(x) + '</li>'; }).join('') + '</ul>';
        return h + itemsHtml(s.items, s.id + '.i');
      },
      match: function (s) {
        var st = S(s.id);
        if (!st.ord) { st.ord = U.seedShuffle(s.items.map(function (_, i) { return i; }), s.id + 'w'); st.pics = U.seedShuffle(s.items.map(function (_, i) { return i; }), s.id + 'p'); st.k = 0; st.ok = {}; st.t = 0; }
        var h = '';
        if (st.k < s.items.length) {
          var cur = s.items[st.ord[st.k]];
          h += '<div class="l2-card l2-center"><p class="l2-q">Энэ үг аль зурагт тохирох вэ? (' + (st.k + 1) + ' / ' + s.items.length + ')</p>' +
            '<p class="l2-big" lang="en">' + esc(cur.en) + '</p>' + playBtn(cur, 'N', T.listen, 'l2-primary') + '</div>' +
            (st.t ? '<p class="l2-fb l2-bad">' + T.wrong1 + '</p>' : '<p class="l2-fb"></p>');
        } else h += '<p class="l2-fb l2-good">Бүгдийг холболоо! Одоо үг бүрийг сонсоод дагаж хэлээрэй.</p>';
        h += '<div class="l2-pics">' + st.pics.map(function (i) {
          var it = s.items[i], on = !!st.ok[i];
          return '<button type="button" class="l2-picb' + (on ? ' done' : '') + '" data-a="mpick" data-i="' + i + '"' + (on ? ' disabled' : '') + ' aria-label="' + esc(on ? it.en : 'Зураг ' + (i + 1)) + '">' +
            img(it.img) + (on ? '<span lang="en">' + esc(it.en) + '</span>' : '') + '</button>';
        }).join('') + '</div>';
        if (st.k >= s.items.length) h += '<div class="l2-lines">' + s.items.map(function (it) { return lineRow(it, 'N'); }).join('') + '</div>';
        return h;
      },
      letters_lookalike: function (s) { return tableHtml(s.table) + notesHtml(s.notes) + exHtml(s.exercise, s.id + '.x'); },
      alphabet: function (s) {
        var la = {}; (s.letterAudio || []).forEach(function (x) { la[x.L] = x; });
        var seq = s.letters.map(function (l) { var a = la[l[0]] || { say: l[0] + '.' }; return { o: pobj(a, 'N') }; });
        return seqBtn(seq, s.id + '.all', 'Бүгдийг дарааллаар сонсох') +
          '<div class="l2-letters">' + s.letters.map(function (l) {
            var a = la[l[0]] || { say: l[0] + '.' }, v = (s.vowels || '').indexOf(l[0]) >= 0, f = (s.focus || []).indexOf(l[0]) >= 0;
            return '<button type="button" class="l2-letter' + (v ? ' v' : '') + (f ? ' f' : '') + '" data-a="play" data-p="' + reg(pobj(a, 'N')) + '" aria-label="' + esc(l[0] + ' — ' + l[1]) + '">' +
              '<span class="L" lang="en">' + esc(l[0]) + esc(l[0].toLowerCase()) + '</span><span class="N">' + esc(l[1]) + '</span></button>';
          }).join('') + '</div>' + notesHtml(s.notes) + exHtml(s.exercise, s.id + '.x');
      },
      repeat: function (s) {
        var seq = s.lines.map(function (l) { return { o: pobj(l, l.who || 'N') }; });
        return seqBtn(seq, s.id + '.all') + '<div class="l2-lines">' + s.lines.map(function (l) { return lineRow(l, l.who); }).join('') + '</div>' + notesHtml(s.notes);
      },
      numbers: function (s) {
        var seq = s.numbers.map(function (n) { return { o: pobj(n, 'N') }; });
        return seqBtn(seq, s.id + '.all') + '<div class="l2-nums">' + s.numbers.map(function (n) {
          return '<button type="button" class="l2-num" data-a="play" data-p="' + reg(pobj(n, 'N')) + '" aria-label="' + esc(n.n + ' — ' + n.en) + '"><span class="L">' + esc(n.n) + '</span>' +
            '<span lang="en">' + fmt(n.stress || n.en) + '</span>' + (n.approx ? '<span class="N">' + esc(n.approx) + '</span>' : '') + '</button>';
        }).join('') + '</div>' + notesHtml(s.notes) + exHtml(s.exercise, s.id + '.x') +
          (s.shadow && s.shadow.length ? '<h3>Дагаж хэлээрэй</h3><div class="l2-lines">' + s.shadow.map(function (l) { return lineRow(l, 'N'); }).join('') + '</div>' : '');
      },
      dialogue: function (s) {
        var st = S(s.id);
        if (!st.phase) st.phase = s.gist && s.gist.length ? 'gist' : 'text';
        var seq = [], prev = null;
        s.lines.forEach(function (l, i) {
          var pause = l.pauseBefore || (prev != null && l.scene != null && l.scene !== prev ? 1.5 : 0);
          prev = l.scene; seq.push({ o: pobj(l, l.who), pause: pause });
        });
        var head = (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '') + (s.img && !s.sceneImg && img(s.img, true) ? '<figure class="l2-fig">' + img(s.img, true) + '</figure>' : '');
        if (st.phase === 'gist') {
          R.relisten = R.relisten || {};
          // gist[j].lines: зөвхөн хамаатай мөрийг удаан дахин сонсгоно (v2 personas I1)
          s.gist.forEach(function (g, j) {
            var k = s.id + '.g.' + j;
            var ls = (g.lines || []).filter(function (n) { return seq[n]; }).map(function (n) { return { o: seq[n].o }; });
            if (ls.length) { R.seqs[k + '.ls'] = ls; R.relisten[k] = k + '.ls'; } else R.relisten[k] = s.id + '.all';
          });
          return head + seqBtn(seq, s.id + '.all', 'Яриаг сонсох') + '<div class="l2-gist">' + itemsHtml(s.gist, s.id + '.g') + '</div>' +
            '<button type="button" class="l2-wide" data-a="gist-text">Бичвэртэй нь үзэх</button>';
        }
        var h = head + (s.after ? '<p class="l2-instr">' + fmt(s.after) + '</p>' : '') + seqBtn(seq, s.id + '.all') + '<div class="l2-lines l2-dlg">';
        var sc = null;
        s.lines.forEach(function (l, i) {
          if (l.scene != null && l.scene !== sc) {
            sc = l.scene;
            h += '<div class="l2-scenehead">' + (s.scenes && s.scenes[sc] ? '<p class="l2-scene">' + fmt(s.scenes[sc]) + '</p>' : '') +
              (s.sceneImg && s.sceneImg[sc] && img(s.sceneImg[sc], true) ? '<figure class="l2-fig">' + img(s.sceneImg[sc], true) + '</figure>' : '') + '</div>';
          }
          h += '<div id="l2ln-' + esc(s.id) + '-' + i + '">' + lineRow(l, l.who, l.to ? ' <small class="l2-mute">' + esc(U.toWhom(l.to)) + '</small>' : '') + '</div>';
        });
        h += '</div>';
        if (s.phrases && s.phrases.length) h += '<h3>Бэлэн хэллэг</h3><div class="l2-lines">' + s.phrases.map(function (p) { return lineRow(p, null, badges(p)); }).join('') + '</div>';
        return h + notesHtml(s.notes) + exHtml(s.exercise, s.id + '.x');
      },
      context: function (s) { return (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '') + (s.img && img(s.img, true) ? '<figure class="l2-fig">' + img(s.img, true) + '</figure>' : '') + itemsHtml(s.items, s.id + '.i'); },
      vocab: function (s) { return newHtml(s); },
      phrases: function (s) { return newHtml(s); },
      spelling: function (s) { return '<div class="l2-card"><p>' + fmt(s.rule) + '</p></div>' + itemsHtml(s.items, s.id + '.i'); },
      grammar: function (s) {
        return '<div class="l2-explain">' + (s.explain || []).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>' + tableHtml(s.table) + errorsHtml(s.errors) +
          (s.check && s.check.length ? '<h3>Шалгах асуулт</h3>' + itemsHtml(s.check, s.id + '.c') : '');
      },
      exercise: function (s) {
        var h = notesHtml(s.notes) + exHtml(s.parts ? { parts: s.parts } : s.exercise || { items: s.items }, s.id + '.x');
        return s.summary ? h + '<div id="l2-sum">' + summaryInner(s) + '</div>' : h;
      },
      pron: function (s) {
        var h = '<div class="l2-explain">' + (s.explain || []).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>' + partsHtml(s.parts, s.id + '.p');
        var sh = s.shadow;
        if (sh) {
          h += '<div class="l2-card"><h3>Дагаж хэлэх</h3>' + (sh.instr ? '<p>' + fmt(sh.instr) + '</p>' : '') + sh.lines.map(function (l, j) {
            var k = s.id + '.sh.' + j, r = S(k).res;
            // Микрофонгүй гэж сонгосон бол «Сонсоод дагаж хэлэх» эхэнд (v2 personas I3)
            return '<div class="l2-shline"><div class="l2-lt" lang="en">' + esc(l.en) + '</div><div class="l2-row">' + playBtn(l, 'N', T.model) +
              (sh.record && noMic && !r ? '<button type="button" class="l2-primary" data-a="sh-self" data-k="' + esc(k) + '" data-j="' + j + '">' + T.shSelf + '</button>' : '') +
              (sh.record ? '<button type="button" class="l2-mic" data-a="sh-rec" data-k="' + esc(k) + '" data-j="' + j + '">🎤 ' + T.record + '</button>' : '') + '</div>' +
              (r ? (r.url ? '<div class="l2-row"><button type="button" data-a="playurl" data-u="' + esc(r.url) + '">▶ ' + T.myRec + '</button><button type="button" data-a="sh-both" data-k="' + esc(k) + '" data-j="' + j + '">' + T.both + '</button></div>'
                : '<p class="l2-fb l2-good">✓ ' + T.selfDone + '</p>') : '') + '</div>';
          }).join('') + '</div>';
        }
        return h;
      },
      roleplay: function (s) { return roleplayHtml(s); },
      record: function (s) { return recordHtml(s); },
      task: function (s) { return '<div class="l2-card"><p>' + fmt(s.text) + '</p></div>' + itemsHtml(s.items, s.id + '.i'); },
      prepare: function (s) {
        return fillHtml(s.fill, s.id, prepVals(R.lid, s.id)) + (s.example ? '<details class="l2-exmp"><summary>' + T.example + '</summary><p lang="en">' + esc(s.example) + '</p></details>' : '') + notesHtml(s.notes);
      },
      read: function (s) {
        var h = (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '');
        if ((s.texts || []).length) h += '<p class="l2-hint">Үгийг дарж сонсож болно.</p>';
        (s.texts || []).forEach(function (t) {
          h += '<article class="l2-card l2-post">' + (t.img ? img(t.img) : '') + '<h3 lang="en">' + esc(t.title || t.who) + '</h3><p class="l2-read" lang="en">' +
            String(t.en).split(/(\s+)/).map(function (w) { var c = w.replace(/[^A-Za-z'-]/g, ''); return c ? ttsBtn(c, esc(w), true) : esc(w); }).join('') + '</p>' +
            playBtn(t, t.who, 'Бүтнээр нь сонсох') + (t.mn ? '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(t.mn) + '</p></details>' : '') + '</article>';
        });
        if (s.glossary && s.glossary.length) h += '<h3>Шинэ үг</h3><div class="l2-lines">' + s.glossary.map(function (g) { return lineRow(g, null); }).join('') + '</div>';
        return h + itemsHtml(s.items, s.id + '.i');
      },
      write: function (s) {
        return '<ol class="l2-rules">' + (s.rules || []).map(function (r) { return '<li>' + fmt(r) + '</li>'; }).join('') + '</ol>' + errorsHtml(s.errors) +
          exHtml(s.exercise, s.id + '.x') + (s.task ? '<div class="l2-card"><h3>Бичих даалгавар</h3><p>' + fmt(s.task) + '</p>' + (s.fill ? fillHtml(s.fill, s.id, prepVals(R.lid, s.id)) : '') +
          (s.example ? '<details class="l2-exmp"><summary>' + T.example + '</summary><p lang="en">' + esc(s.example) + '</p></details>' : '') +
          (s.toHomework ? '<p class="l2-mute">Энд бичсэнийг тань гэрийн даалгаврын хуудсанд урьдчилан бөглөж өгнө.</p>' : '') + '</div>' : '');
      },
      setup: function (s) {
        var k = s.id + '.x.0.0', is = S(k), st = S(s.id), kb = s.keyboard || {};
        var h = exHtml(s.exercise, s.id + '.x');
        var mic = s.mic ? '<div class="l2-card"><h3>Микрофон</h3><p>' + fmt(s.mic.instr) + '</p>' + speakW(s.id + '.mic', { model: s.mic.model, po: { say: s.mic.model }, need: [[s.mic.model]] }) +
          (s.mic.fallback ? '<p class="l2-mute">' + fmt(s.mic.fallback) + '</p>' : '') + '</div>' : '';
        if (is.ok) return h + '<p class="l2-fb l2-good">Сайн байна! Англи гар тань бэлэн боллоо.</p>' + mic;
        var show = st.help || is.tries > 0 || is.msg === 'cyr' || is.reveal;
        if (!show) return h + '<button type="button" data-a="kbd-help">Англи гар тохируулах заавар</button>' + mic;
        var tab = st.tab || 'android';
        h += '<div class="l2-card l2-kbd">' + (kb.ifWrong ? '<p><b>' + fmt(kb.ifWrong) + '</b></p>' : '') + (kb.instr ? '<p>' + fmt(kb.instr) + '</p>' : '') +
          '<div class="l2-tabs" role="group" aria-label="Утасны төрөл">' + [['ios', 'iPhone'], ['android', 'Android (Gboard)'], ['samsung', 'Samsung']].map(function (t) {
            return '<button type="button" aria-pressed="' + (tab === t[0]) + '" data-a="kbd-tab" data-t="' + t[0] + '"' + (tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>';
          }).join('') + '</div><ol class="l2-steps">' + (kb[tab] || []).map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ol>' +
          '<div class="l2-shots">' + (kb.screens || []).filter(function (n) { return n.indexOf('kbd_' + tab) === 0; }).map(function (n) { return img(n); }).join('') + '</div>' +
          (kb.note ? '<p class="l2-mute">' + fmt(kb.note) + '</p>' : '') + (kb.later ? '<p>' + fmt(kb.later) + '</p><button type="button" data-a="kbd-later">Дараа тохируулъя</button>' : '') + '</div>';
        return h + mic;
      },
      selfcheck: function (s) {
        var lines = R.L.canDo || [], marks = (P.self[R.lid] = P.self[R.lid] || {});
        var h = '<div class="l2-cando">' + lines.map(function (t, i) {
          var m = marks[i];
          return '<div class="l2-cd"><p>' + fmt(t) + '</p><div class="l2-row" role="group">' +
            '<button type="button" data-a="sc" data-i="' + i + '" data-v="yes" aria-pressed="' + (m === 'yes') + '"' + (m === 'yes' ? ' class="l2-primary"' : '') + '>' + T.canDo + '</button>' +
            '<button type="button" data-a="sc" data-i="' + i + '" data-v="again" aria-pressed="' + (m === 'again') + '"' + (m === 'again' ? ' class="l2-warnb"' : '') + '>' + T.redo + '</button></div></div>';
        }).join('') + '</div>';
        // Бүлгийн хүрээтэй үед: бусад хичээлийн зорилгыг товчгүй жагсаана (e2 Ч9)
        var rest = s.scope === 'unit' ? canDoFor(s).filter(function (t) { return lines.indexOf(t) < 0; }) : [];
        if (rest.length) h += '<details class="l2-exmp"><summary>Хичээл тус бүрийн зорилго</summary><ul class="l2-ticks">' + rest.map(function (t) { return '<li>' + fmt(t) + '</li>'; }).join('') + '</ul></details>';
        if (Object.keys(marks).some(function (k) { return marks[k] === 'again'; })) h += '<p class="l2-note">' + (s.scope === 'unit' ? 'Энэ бүлгийн' : 'Энэ хичээлийн') + ' хэллэгүүдийг өнөөдрийн давтлагад нэмлээ.</p>';
        var hw = R.L.homework, nx = nextOf(R.lid);
        if (hw) h += '<div class="l2-card"><h3>Гэрийн даалгавар</h3><p>Хичээлийн дараа ' + (hw.minutes || 10) + ' минут орчим гэрийн даалгавар хийнэ: бичих, ярих, богино сорил. ' +
          (hw.paid ? 'Илгээсний дараа 1-р бүлгийн ахицаа харна.' : 'Илгээхэд ' + (nx ? nx.code + ' хичээл' : 'дараагийн хичээл') + ' нээгдэнэ. Оноо хэд байх нь хамаагүй.') + '</p></div>';
        else h += '<p class="l2-note">«' + T.finish + '» товчийг дарахад дараагийн хичээл нээгдэнэ.</p>';
        return h;
      }
    };
    /* «Бие даан хийх» алхмын дүн (summary: true): бүх асуулт хариулагдсаны дараа эхний оролдлогоор зөв хариулсан тоо (v2 personas I5) */
    function stepItems(s) { var pre = s.id + '.x.', out = []; Object.keys(R.items).forEach(function (k) { if (k.indexOf(pre) === 0 && R.items[k].k !== 'say') out.push(k); }); return out; }
    function firstTry(it, st) { return it.k === 'match' ? !!st.done && !Object.keys(st.t || {}).some(function (k) { return st.t[k] > 0; }) : !!st.ok && !st.tries; }
    function summaryInner(s) {
      var keys = stepItems(s), n = keys.length, m = 0, open = 0;
      keys.forEach(function (k) { var st = S(k); if (!resolved(R.items[k], st)) open++; else if (firstTry(R.items[k], st)) m++; });
      if (!n || open) return '';
      var st0 = S(s.id);
      if (!st0.scored) { st0.scored = 1; ev('test_score', { lid: R.lid, step: s.id, n: n, m: m }); }
      var tip = m === n ? 'Гайхалтай!' : m * 10 >= n * 6 ? 'Сайн байна!' : 'Алдсан асуултуудаа дахин уншаарай. Өдрийн давтлага танд туслана.';
      return '<p class="l2-fb l2-good l2-score">Таны дүн: ' + n + ' асуултаас ' + m + ' нь эхний оролдлогоор зөв. ' + tip + '</p>';
    }
    function updSummary() {
      var s = R && R.steps && R.steps[R.i], box = doc.getElementById('l2-sum');
      if (!s || !s.summary || !box) return;
      var h = summaryInner(s); if (h && box.innerHTML !== h) { box.innerHTML = h; announce(plain(box.textContent)); }
    }
    function badges(p) {
      var b = [];
      if (p.chunk) b.push('Бэлэн хэллэг (дүрмийг хожим үзнэ)');
      if (p.receptive) b.push('Танихад хангалттай');
      if (p.preview) b.push('Дараагийн хичээлд дэлгэрэнгүй үзнэ');
      return b.length ? ' ' + b.map(function (x) { return '<small class="l2-badge">' + x + '</small>'; }).join(' ') : '';
    }
    function newHtml(s) {
      // newWords: "closed" (улсын нэр гэх мэт тогтсон жагсаалт) | "open" (бусад) | "none"; newPhrases: false — хэллэгийг харуулахгүй (v2: шинэ үгийн алхмыг хоёр хуваасан)
      var N = R.L.new || {}, words = N.words || [], phr = s.newPhrases === false ? [] : N.phrases || [];
      if (s.newWords === 'closed') words = words.filter(function (w) { return w.closed; });
      else if (s.newWords === 'open') words = words.filter(function (w) { return !w.closed; });
      else if (s.newWords === 'none') words = [];
      var seq = words.concat(phr).map(function (w) { return { o: pobj(w, 'N') }; });
      var h = seqBtn(seq, s.id + '.all');
      if (words.length) h += '<h3>Шинэ үг</h3><div class="l2-lines">' + words.map(function (w) {
        return '<div class="l2-line"><div class="l2-lt"><span class="l2-w" lang="en">' + fmt(w.stress || w.en) + '</span>' + (w.approx ? ' <span class="l2-mute">[' + esc(w.approx) + ']</span>' : '') +
          '<span class="l2-wmn">' + esc(w.mn) + '</span></div>' + playBtn(w, 'N', '') + '</div>';
      }).join('') + '</div>';
      if (phr.length) h += '<h3>Бэлэн хэллэг</h3><div class="l2-lines">' + phr.map(function (p) {
        return '<div class="l2-line"><div class="l2-lt"><span lang="en"><b>' + rich(p.en) + '</b></span>' + badges(p) + '<span class="l2-wmn">' + fmt(p.mn) + '</span>' +
          (p.when ? '<span class="l2-when">' + fmt(p.when) + '</span>' : '') + '</div>' + playBtn(p, 'N', '') + '</div>';
      }).join('') + '</div>';
      return h + notesHtml(s.notes) + errorsHtml(s.errors) + exHtml(s.exercise, s.id + '.x');
    }
    function canDoFor(s) {
      if (s.scope !== 'unit' || !INDEX) return R.L.canDo || [];
      var out = [];
      (INDEX.lessons || []).forEach(function (m) { if (m.unit === R.L.unit) (m.id === R.lid ? R.L.canDo : m.canDo || []).forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); });
      return out;
    }
    function srsForScope(s) {
      if (s.scope !== 'unit' || !INDEX) return (R.L.srs || []).map(function (x) { return U.assign({ lid: R.lid }, x); });
      var out = [];
      (INDEX.lessons || []).forEach(function (m) { if (m.unit === R.L.unit) (m.srs || []).forEach(function (x) { out.push(U.assign({ lid: m.id }, x)); }); });
      return out;
    }

    /* ---------- Санах алхам (recall): өнөөдрийн давтлагад байгаа зүйлийг өөр өмнөх зүйлээр солино (u1_ux M3) ---------- */
    STEP.recall = function (s) {
      var st = S(s.id);
      if (!st.items) {
        var due = {}; srsDue().forEach(function (k) { due[k] = 1; });
        var used = {}; s.items.forEach(function (x) { used[srsKey(x)] = 1; });
        var pool = Object.keys(P.srs).filter(function (k) { return !due[k] && !used[k] && P.srs[k].lid !== R.lid; });
        st.items = s.items.map(function (x) {
          if (!due[srsKey(x)] || !pool.length) return x;
          var k = pool.shift(), y = P.srs[k]; used[k] = 1;
          return { mn: y.mn, en: y.en, alt: y.alt, say: y.en, sub: true };
        });
      }
      return '<div class="l2-recalls">' + st.items.map(function (x, j) {
        var k = s.id + '.r.' + j;
        return '<div class="l2-card l2-recall" id="l2i-' + esc(k) + '" data-k="' + esc(k) + '"' + (S(k).said ? '' : ' data-open="1"') + '>' + recallInner(x, k) + '</div>';
      }).join('') + '</div>';
    };
    function recallInner(x, k) {
      R.items[k] = { k: '_recall', x: x };
      return '<p class="l2-mnq">' + (k.split('.').pop() * 1 + 1) + '. ' + esc(x.mn) + '</p>' +
        speakW(k, { model: x.en, po: { say: x.say || x.en, aid: x.aid, en: x.en }, need: [[x.en].concat(x.alt || [])], recall: true });
    }
    ITEM._recall = function (it, key) { return recallInner(it.x, key); };

    /* ---------- Бичлэгийн алхам (record) ---------- */
    // Бэлтгэлийн алхмын бүх заавал мөрийг бөглөсөн үед л өөрийн танилцуулгыг харуулна (e2 N1)
    function frameInfo(s) {
      if (!s.frameFrom) return { text: s.model || '', own: false };
      var src = null; (R.steps || []).forEach(function (x) { if (x.id === s.frameFrom) src = x; });
      if (!src || !src.fill) return { text: s.model || '', own: false };
      var c = compose(src.fill, prepVals(R.lid, s.frameFrom));
      return c.missing === 0 && c.full > 0 && c.text ? { text: c.text, own: true } : { text: s.model || '', own: false, src: src };
    }
    function frameText(s) { return frameInfo(s).text; }
    function stepNo(id) { var n = 0; (R.steps || []).forEach(function (x, j) { if (x.id === id) n = j + 1; }); return n; }
    function recordHtml(s) {
      var st = S(s.id); if (!st.res) st.res = {}; if (!st.grade) st.grade = {};
      var atts = s.attempts && s.attempts.length ? s.attempts : [{ showText: true }];
      var fr = frameInfo(s), h = '';
      if (s.pre && s.pre.length) h += '<div class="l2-lines">' + s.pre.map(function (l) { return lineRow(l, 'N'); }).join('') + '</div>';
      if (s.frameFrom && !fr.own) h += '<p class="l2-note">' + stepNo(s.frameFrom) + '-р алхмын хоосон зайг бөглөвөл энд өөрийн танилцуулга тань гарна. Одоохондоо Туулын жишээгээр, нэр, хотоо өөрийнхөөрөө сольж хэлээрэй.</p>';
      h += '<div class="l2-card"><p class="l2-mute">' + (fr.own ? 'Таны бичсэн танилцуулга:' : 'Жишээ:') + '</p><p class="l2-big" lang="en">' + rich(fr.text) + '</p>' +
        playBtn({ say: s.modelSay, aid: s.aid, en: s.model }, 'N', T.model) + '</div>';
      if (s.permission && !P.micOk && !P.micAsked) h += '<p class="l2-note">' + fmt(s.permission) + '</p>';
      atts.forEach(function (a, n) {
        var r = st.res[n], g = st.grade[n];
        h += '<div class="l2-att"><p class="l2-q">' + (atts.length > 1 ? (n + 1) + '-р удаа: ' + (a.showText ? 'бичвэрийг хараад' : 'бичвэргүй') : '') + '</p>' +
          '<button type="button" class="l2-mic' + (r ? '' : ' l2-primary') + '" data-a="rec" data-n="' + n + '">🎤 ' + (r ? 'Дахин бичлэг хийх' : T.record) + '</button>' +
          (r ? (r.url ? '<div class="l2-row"><button type="button" data-a="playurl" data-u="' + esc(r.url) + '">▶ ' + T.myRec + '</button>' + playBtn({ say: s.modelSay, aid: s.aid, en: s.model }, 'N', T.model) + '</div>'
            : '<p class="l2-fb l2-good">✓ ' + T.selfDone + '</p>') : '') +
          '<div class="l2-grade" id="l2g-' + esc(s.id) + '-' + n + '">' + (g && getRec() && getRec().renderGrade ? getRec().renderGrade(g) : '') + '</div></div>';
      });
      if (s.need) h += needList(s.need, lastTranscript(st), s.needShow);
      if (s.fallback) h += '<p class="l2-mute">' + fmt(s.fallback) + '</p>';
      if (s.compare && Object.keys(st.res).length) h += '<div class="l2-card l2-cmp" id="l2cmp-' + esc(s.id) + '"><p>' + fmt(s.compare.text) + '</p><p class="l2-mute">Ачаалж байна…</p></div>';
      return h;
    }
    function lastTranscript(st) { var t = ''; Object.keys(st.res || {}).forEach(function (k) { if (st.res[k] && st.res[k].transcript) t = st.res[k].transcript; }); return t; }
    function needList(need, heard, show) {
      var c = heard ? needCheck(heard, need) : null;
      return '<div class="l2-need"><p class="l2-mute">Та эдгээрийг хэлсэн эсэхээ шалгаарай:</p><ul>' + U.needShow(need, show).map(function (t, i) {
        return '<li' + (c ? (c.hit[i] ? ' class="ok"' : ' class="no"') : '') + ' lang="en">' + (c ? (c.hit[i] ? '✓ ' : '✗ ') : '') + esc(t) + '</li>';
      }).join('') + '</ul></div>';
    }
    function needCheck(h, n) { return U.needCheck(h, n); }
    function fillCompare(s) {
      var box = doc.getElementById('l2cmp-' + s.id); if (!box) return;
      var st = S(s.id), last = null; Object.keys(st.res).forEach(function (k) { if (st.res[k] && st.res[k].url) last = st.res[k]; });
      R.cmpUrl = R.cmpUrl || {};
      var got = R.cmpUrl[s.compare.with] != null ? Promise.resolve(null) : recdb.get(s.compare.with);
      got.then(function (first) {
        if (!doc.getElementById('l2cmp-' + s.id)) return;
        if (R.cmpUrl[s.compare.with] == null) R.cmpUrl[s.compare.with] = first && first.blob ? blobUrl(first.blob) : '';
        var fu = R.cmpUrl[s.compare.with];
        box.innerHTML = '<p>' + fmt(fu ? s.compare.text : s.compare.missing) + '</p><div class="l2-row">' +
          (fu ? '<button type="button" data-a="playurl" data-u="' + esc(fu) + '">▶ Анхны бичлэг</button>' : '') +
          (last ? '<button type="button" data-a="playurl" data-u="' + esc(last.url) + '">▶ Өнөөдрийн бичлэг</button>' : '') + '</div>';
      });
    }

    /* ---------- Дүрд тоглох (roleplay) ---------- */
    function roleplayHtml(s) {
      var st = S(s.id);
      if (st.pass == null) { st.pass = 0; st.pos = -1; st.wait = null; st.log = {}; st.fin = {}; st.playing = false; }
      var passes = s.passes && s.passes.length ? s.passes : [{ showText: true }];
      var show = passes[st.pass].showText !== false;
      var h = (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '');
      if (passes.length > 1) h += '<div class="l2-tabs" role="group" aria-label="Удаа">' + passes.map(function (p, n) {
        return '<button type="button" aria-pressed="' + (st.pass === n) + '" data-a="rp-pass" data-n="' + n + '"' + (st.pass === n ? ' class="on"' : '') + '>' + (n + 1) + '-р удаа: ' + (p.showText !== false ? 'бичвэртэй' : 'бичвэргүй') + (st.fin[n] ? ' ✓' : '') + '</button>';
      }).join('') + '</div>';
      h += '<div class="l2-rp">';
      s.lines.forEach(function (l, i) {
        if (i > st.pos) return;
        var me = !!l.you, lg = st.log[i];
        if (!me) {
          h += '<div class="l2-line' + (i === st.pos && st.wait == null && !st.fin[st.pass] ? ' now' : '') + '"><div class="l2-lt"><b class="l2-who">' + esc(who2(l.who) || l.who) + ':</b> ' +
            (show ? '<span lang="en">' + rich(l.en) + '</span>' : '<span class="l2-mute">(сонсоорой)</span>') +
            '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(l.mn) + '</p></details></div>' + playBtn(l, l.who, '') + '</div>';
        } else if (st.wait === i) {
          var sf = st.self;
          h += '<div class="l2-you" id="l2you"><p class="l2-q">Таны ээлж:</p>' + (show ? '<p class="l2-big" lang="en">' + rich(l.en) + '</p>' : '<p>' + fmt(l.mn) + '</p><details class="l2-mean"><summary>Бичвэр харах</summary><p lang="en">' + rich(l.en) + '</p></details>') +
            (/\[/.test(l.en) && show ? '<p class="l2-hint">Доогуур зураастай үгийг өөрийнхөөрөө солиорой.</p>' : '');
          if (sf && !show && !st.modelOn) {   // бичвэргүй: жишээг суралцагч хэлсний дараа л сонсоно (v2 personas I8)
            h += '<p>Эхлээд англиар чангаар хэлээрэй. Дараа нь жишээг сонсоод өөрийнхөөрөө харьцуулаарай.</p><div class="l2-row"><button type="button" class="l2-primary" data-a="rp-model"><span aria-hidden="true">▶</span> Жишээг сонсох</button>' +
              '<button type="button" data-a="rp-said">' + T.said + '</button></div>';
          } else if (sf) {
            h += '<p class="l2-model" lang="en">' + esc(plain(l.en)) + ' ' + playBtn(l, null, '') + '</p><div class="l2-row"><button type="button" class="l2-primary" data-a="rp-said">' + T.said + '</button><button type="button" data-a="rp-again">' + T.again + '</button></div>';
          } else {
            var recB = '<button type="button" class="l2-mic' + (noMic ? '' : ' l2-primary') + '" data-a="rp-rec">🎤 ' + T.record + '</button>';
            var selfB = '<button type="button"' + (noMic ? ' class="l2-primary"' : '') + ' data-a="rp-self">' + (show ? T.selfCheck : 'Чангаар хэлээд өөрөө шалгах') + '</button>';
            h += '<div class="l2-row">' + (noMic ? selfB + recB : recB + selfB) + '</div>';
          }
          h += '</div>';
        } else {
          // Суралцагчийн хэлсэн мөрөнд жишээний нэрийг (Bat) биш «…»-ыг харуулна (v2 personas M6)
          h += '<div class="l2-line l2-mine"><div class="l2-lt"><b class="l2-who">' + esc(who2(l.who) || l.who) + ':</b> <span lang="en">' + rich(l.en).replace(/<u class="l2-slot">[^<]*<\/u>/g, '<u class="l2-slot">…</u>') + '</span> <span class="l2-good">✓</span></div>' +
            (lg && lg.url ? '<button type="button" data-a="playurl" data-u="' + esc(lg.url) + '" aria-label="' + T.myRec + '">▶</button>' : '') + '</div>';
        }
      });
      h += '</div>';
      // Түнш мөр тоглож дуусаагүй байхад өөр ▶ дарсан, эсвэл хөтчийн дуу гацсан үед үргэлжлүүлэх зам (e1 I2)
      if (st.pos >= 0 && st.wait == null && !st.fin[st.pass] && !st.playing) h += '<button type="button" class="l2-primary l2-wide" data-a="rp-cont">' + T.cont + '</button>';
      if (st.pos === -1) h += '<button type="button" class="l2-primary l2-wide" data-a="rp-start">Яриаг эхлүүлэх</button>';
      if (st.fin[st.pass]) {
        h += '<p class="l2-fb l2-good">Сайн байна! Яриа дууслаа.</p><div class="l2-row"><button type="button" data-a="rp-start">Яриаг дахин эхлүүлэх</button>' +
          (st.pass < passes.length - 1 ? '<button type="button" class="l2-primary" data-a="rp-pass" data-n="' + (st.pass + 1) + '">' + (st.pass + 2) + '-р удаа: ' + (passes[st.pass + 1].showText !== false ? 'бичвэртэй' : 'бичвэргүй') + '</button>' : '') + '</div>';
        // Бичлэгийн яриа танисан бичвэр байвал ✓ / ✗ (v2 personas I4)
        if (s.need) h += needList(s.need, heardOf(st), s.needShow);
      }
      if (s.extra && (Object.keys(st.fin).some(function (k) { return st.fin[k]; }) || S(s.id + '.x').res)) {   // дүрд тоглолт дууссаны дараа (хурдан суралцагчид)
        var x = s.extra, xs = S(s.id + '.x');
        h += '<div class="l2-card"><h3>Нэмэлт дасгал (хүсвэл)</h3><p>' + fmt(x.instr) + '</p>' + lineRow({ en: x.say, say: x.say, aid: x.aid }, x.who) +
          '<div class="l2-row"><button type="button" class="l2-mic" data-a="rp-xrec">🎤 ' + T.record + '</button>' +
          (xs.res && xs.res.url ? '<button type="button" data-a="playurl" data-u="' + esc(xs.res.url) + '">▶ ' + T.myRec + '</button>' : '') + '</div>' +
          (xs.res && xs.res.transcript && x.need ? needList(x.need, xs.res.transcript, x.needShow) : '') +
          speakW(s.id + '.xw', { model: plain(x.model), po: { say: x.modelSay || plain(x.model), aid: x.modelAid, en: plain(x.model) }, need: x.need, noMic: true }) + '</div>';
      }
      return h;
    }
    function heardOf(st) { return Object.keys(st.log || {}).map(function (n) { return (st.log[n] && st.log[n].transcript) || ''; }).join(' ').trim(); }
    function noText(s) { return !passes(s).some(function (p) { return p.showText !== false; }); }
    function rpRedraw(s, focusSel) { redrawBody(focusSel); }
    function rpNext(s) {
      var st = S(s.id);
      st.pos++; st.self = false; st.modelOn = false; st.playing = false;
      if (st.pos >= s.lines.length) { st.wait = null; st.fin[st.pass] = true; st.pos = s.lines.length - 1; rpRedraw(s, '[data-a="rp-start"]'); announce('Сайн байна! Яриа дууслаа.'); return; }
      var l = s.lines[st.pos];
      if (l.you) { st.wait = st.pos; rpRedraw(s, noMic ? '[data-a="rp-self"]' : '[data-a="rp-rec"]'); announce('Таны ээлж: ' + (passes(s)[st.pass].showText !== false ? plain(l.en) : plain(l.mn))); return; }
      st.wait = null; st.playing = true; rpRedraw(s);
      announce((who2(l.who) || l.who) + ': ' + (passes(s)[st.pass].showText !== false ? plain(l.en) : '(сонсоорой)'));
      var pos = st.pos;
      player.play(pobj(l, l.who), function () { var st2 = S(s.id); if (R && R.steps && R.steps[R.i] === s && st2.pos === pos && st2.playing) rpNext(s); });
    }
    function passes(s) { return s.passes && s.passes.length ? s.passes : [{ showText: true }]; }
    // Тоглож буй түнш мөрийг тасалсан бол «Үргэлжлүүлэх» товчийг гаргана
    function rpInterrupted() {
      var s = R && R.kind === 'lesson' && R.steps ? R.steps[R.i] : null;
      if (!s || s.type !== 'roleplay') return;
      var st2 = S(s.id); if (!st2.playing) return;
      st2.playing = false; redrawBody();
    }

    /* =============== Хичээлийн дэлгэц =============== */
    function bindRoot(el) {
      if (!doc.getElementById('l2-live') && el.parentNode) {   // нэг байнгын aria-live бүс (дахин зурагдахгүй, e1 I7)
        var lv = doc.createElement('div'); lv.id = 'l2-live'; lv.className = 'l2-sr'; lv.setAttribute('aria-live', 'polite'); lv.setAttribute('aria-atomic', 'true');
        el.parentNode.insertBefore(lv, el.nextSibling);
      }
      if (root === el && el._l2) return;
      root = el;
      if (el._l2) return;
      el._l2 = true;
      el.addEventListener('click', onClick);
      el.addEventListener('input', onInput);
      if (!E._keys) {   // гарын товчлол: фокус хуудсан дээр (body) эсвэл хичээл дотор байхад
        E._keys = true;
        doc.addEventListener('keydown', function (e) {
          var t = e.target;
          if (!root || !doc.body.contains(root) || doc.querySelector('.ztr-ov')) return;
          if (t === doc.body || t === doc.documentElement || root.contains(t)) onKey(e);
        });
      }
    }
    // Шинэ дэлгэц: өмнөх дуу, микрофон, blob холбоосыг чөлөөлж, удаан хариу хуучин дэлгэцийг дарж бичихээс сэргийлнэ (e1 I6, I17, M3)
    function newView() {
      player.stop(); srStop(); revokeAll();
      var ub = doc.getElementById('l2-unblock'); if (ub && ub.parentNode) ub.parentNode.removeChild(ub);
      return ++navSeq;
    }
    var LOADING = '<p class="l2-mute" role="status">Ачаалж байна…</p>';
    function offlineCard(el, again) {
      R = { kind: 'offline', st: {}, items: {}, sw: {}, seqs: {}, pl: [] };
      el.innerHTML = '<div class="l2-card"><h2 class="l2-h" tabindex="-1">Хичээлийг ачаалж чадсангүй</h2><p>Интернэт холболтоо шалгаад дахин оролдоорой.</p>' +
        '<button type="button" class="l2-primary l2-wide" data-a="' + (again ? 'open' : 'home') + '"' + (again ? ' data-l="' + esc(again) + '"' : '') + '>Дахин оролдох</button>' +
        (again ? '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button>' : '') + '</div>';
      focusHead();
    }
    function focusHead(first) {
      var hd = root && root.querySelector('.l2-h'); if (!hd || !hd.focus) return;
      try { hd.focus({ preventScroll: !!first }); } catch (e) { hd.focus(); }
    }
    function lesson(el, id, stepId) {
      bindRoot(el); var my = newView();
      el.innerHTML = LOADING;
      return ready.then(ensureIndex).then(function () {
        if (my !== navSeq) return null;
        if (!INDEX) return offlineCard(el, id);
        if (!isOpen(id)) return lockedView(el, id);
        return loadLesson(id).then(function (L) {
          if (my !== navSeq) return;
          if (!L) return offlineCard(el, id);
          var steps = L.steps.slice();
          // «Дараа тохируулъя» гэсэн англи гарын алхам зөвхөн дараагийн хичээлийн эхэнд нэг удаа гарна (SCHEMA §4)
          if (P.kbd && P.kbd.next === id && !P.done[id]) { var k = U.clone(P.kbd.step); k.id = 'kbd'; steps.unshift(k); }
          var AM = {}; (L.audio || []).forEach(function (a) { AM[a.id] = a; });
          var pos = P.pos[id], i = 0, resumed = false;
          if (stepId) { steps.forEach(function (s, j) { if (s.id === stepId) i = j; }); }
          else if (pos && !P.done[id] && pos.i > 0) { steps.forEach(function (s, j) { if (s.id === pos.id) i = j; }); resumed = i > 0; }
          R = { kind: 'lesson', lid: id, L: L, steps: steps, i: i, AM: AM, st: {}, items: {}, sw: {}, seqs: {}, pl: [], resumed: resumed, t0: Date.now() };
          ev('lesson_open', { lid: id, step: steps[i].id });
          drawStep(true);
        });
      });
    }
    function lockedView(el, id) {
      var m = meta(id), paidLock = isPaidLesson(id) && !paid();
      R = { kind: 'locked', lid: id, pl: [], st: {}, items: {}, sw: {}, seqs: {} };
      var title = m ? m.code + ' ' + m.title : paidLock ? unitOf(id) + '-р бүлэг' : 'Хичээл';
      var h = '<div class="l2-card"><h2 class="l2-h" tabindex="-1">🔒 ' + esc(title) + '</h2><p>' + esc(lockReason(id) || 'Энэ хичээл одоохондоо нээгдээгүй байна') + '.</p>';
      if (!paidLock) {
        var p = prevOf(id), nu = nextUp();
        if (p && p.hasHw && P.done[p.id] && !hwSent(p.id)) h += '<button type="button" class="l2-primary l2-wide" data-a="hw" data-l="' + esc(p.id) + '">' + esc(p.code) + ' гэрийн даалгавар хийх</button>';
        else if (nu) h += '<button type="button" class="l2-primary l2-wide" data-a="' + (nu.kind === 'hw' ? 'hw' : 'open') + '" data-l="' + esc(nu.id) + '">' + esc(meta(nu.id).code) + (nu.kind === 'hw' ? ' гэрийн даалгавар хийх' : ' хичээл рүү') + '</button>';
        h += '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
      }
      h += '</div>';
      if (paidLock) h += priceCard((INDEX && INDEX.price) || {}, 'emphasis', id, true);
      el.innerHTML = h;
      focusHead();
    }
    function speedBtn() {
      var on = player.speed === 'slow';
      return '<button type="button" class="l2-speed' + (on ? ' on' : '') + '" data-a="speed" aria-pressed="' + on + '" aria-label="' + T.slowBtn + '" title="' + T.speed + '">' +
        '<span aria-hidden="true">🐢</span><span class="l2-spl"> ' + T.slowBtn + '</span>' + (on ? '<span aria-hidden="true"> ✓</span>' : '') + '</button>';
    }
    function topBar() {
      var L = R.L, n = R.steps.length;
      return '<div class="l2-top"><button type="button" class="l2-x" data-a="exit" aria-label="' + T.exit + '">✕ ' + T.exit + '</button>' +
        '<div class="l2-tt"><b>' + esc(L.code) + '</b><span class="l2-ttl"> ' + esc(L.title) + '</span></div>' + speedBtn() + '</div>' +
        '<div class="l2-prog" role="progressbar" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (R.i + 1) + '" aria-label="Алхам ' + (R.i + 1) + ' / ' + n + '">' +
        R.steps.map(function (s, j) { return '<i class="' + (j < R.i ? 'done' : j === R.i ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    }
    function bodyHtml() {
      var s = R.steps[R.i], mid = Math.floor(R.steps.length / 2);
      R.pl = []; R.items = {}; R.sw = {}; R.seqs = {}; R.relisten = {};
      var h = '<p class="l2-ltitle">' + esc(R.L.code + ' ' + R.L.title) + '</p><p class="l2-stepno">Алхам ' + (R.i + 1) + ' / ' + R.steps.length + ' · ' + (s.min || 1) + ' минут</p>' +
        '<h2 class="l2-h" tabindex="-1">' + fmt(s.title) + '</h2>' + (s.instr ? '<p class="l2-instr">' + fmt(s.instr) + '</p>' : '');
      var fn = STEP[s.type];
      var body = fn ? fn(s) : notesHtml(s.notes) + exHtml(s.exercise, s.id + '.x');
      var consumed = { dialogue: 1, context: 1, read: 1 };
      if (s.scene && !consumed[s.type] && s.type !== 'roleplay') h += '<p class="l2-scene">' + fmt(s.scene) + '</p>';
      if (s.img && !consumed[s.type] && img(s.img, true)) h += '<figure class="l2-fig">' + img(s.img, true) + '</figure>';
      h += body;
      var used = { letters_lookalike: 1, alphabet: 1, numbers: 1, dialogue: 1, vocab: 1, phrases: 1, exercise: 1, prepare: 1, repeat: 1 };
      if (!used[s.type] && s.notes) h += notesHtml(s.notes);
      if (s.errors && !{ grammar: 1, vocab: 1, phrases: 1, write: 1 }[s.type]) h += errorsHtml(s.errors);
      if (R.i === mid && R.steps.length > 4) h += '<p class="l2-note">⏸ ' + T.stopHere + '</p>';
      return h;
    }
    function navHtml() {
      var last = R.i === R.steps.length - 1;
      return '<div class="l2-nav">' + (R.i > 0 ? '<button type="button" data-a="back">' + T.back + '</button>' : '<span></span>') +
        '<button type="button" class="l2-primary" data-a="next">' + (last ? T.finish : T.next) + '</button></div>';
    }
    function drawStep(first) {
      player.stop(); srStop();
      root.innerHTML = topBar() + (R.resumed && first ? '<div class="l2-note">Та ' + (R.i + 1) + '-р алхмаас үргэлжлүүлж байна. <button type="button" class="l2-link" data-a="goto" data-i="0">Эхнээс нь эхлэх</button></div>' : '') +
        '<section class="l2-step" id="l2-body">' + bodyHtml() + '</section>' + navHtml();
      U.hideBrokenImgs(root);
      var s = R.steps[R.i];
      if (s.type === 'record' && s.compare) fillCompare(s);
      savePos();
      focusHead(first);
      if (!first) { try { global.scrollTo(0, 0); } catch (e) {} }
      if (opts.hashSync && global.history && global.history.replaceState && s.id !== 'kbd') { try { global.history.replaceState(null, '', '#' + R.lid + '/' + s.id); } catch (e) {} }
      if (s.type === 'match' && S(s.id).k === 0 && !S(s.id).auto) { S(s.id).auto = 1; var w0 = s.items[S(s.id).ord[0]]; if (w0) player.play(pobj(w0, 'N')); }   // SCHEMA §4: эхний үгийг тоглуулна
    }
    function redrawBody(focusSel) {
      var b = doc.getElementById('l2-body'); if (!b) return;
      b.innerHTML = bodyHtml(); U.hideBrokenImgs(b);
      var s = R.steps[R.i]; if (s.type === 'record' && s.compare) fillCompare(s);
      if (focusSel) { var f = b.querySelector(focusSel); if (f && f.focus) f.focus(); }
    }
    function savePos() {
      if (!R || R.kind !== 'lesson') return;
      var s = R.steps[R.i];
      P.pos[R.lid] = { i: R.i, id: s.id, t: Date.now() };
      save(); schedulePush();
    }
    function go(i) {
      if (i < 0) return;
      var s = R.steps[R.i];
      ev('lesson_step_done', { lid: R.lid, step: s.id });
      if (i >= R.steps.length) return finishLesson();
      R.i = i; R.resumed = false; drawStep(false);
    }
    function finishLesson() {
      var L = R.L, id = R.lid;
      P.done[id] = P.done[id] || Date.now();
      P.pos[id] = { i: 0, id: L.steps[0].id, t: Date.now(), fin: 1 };
      var added = addSrs((L.srs || []).map(function (x) { return U.assign({ lid: id }, x); }), id, today() + 1);
      ev('lesson_done', { lid: id, min: Math.round((Date.now() - R.t0) / 60000) });
      save(); schedulePush(3000);
      endView(added);
    }
    function endView(added) {
      newView();
      var L = R.L, id = R.lid, hw = L.homework, nx = nextOf(id), after = L.after || null;
      R.kind = 'end'; R.pl = [];
      if (opts.hashSync && global.history && global.history.replaceState) { try { global.history.replaceState(null, '', '#'); } catch (e) {} }   // дахин ачаалахад нүүр хуудас
      var head = hw ? 'Баяр хүргэе! ' + L.code + ' хичээлийн хэсэг дууслаа.' + (hw.paid ? ' Гэрийн даалгавраа илгээгээд 1-р бүлгийн ахицаа хараарай.' : nx ? ' Гэрийн даалгавраа илгээхэд ' + nx.code + ' нээгдэнэ.' : '') : 'Баяр хүргэе! ' + L.code + ' хичээл дууслаа.';
      var h = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">' + esc(head) + '</h2>' +
        ((L.srs || []).length ? '<p>Энэ хичээлийн ' + L.srs.length + ' үг, хэллэг өдрийн давтлагад нэмэгдлээ. Маргаашнаас өдөр бүр 5 минут давтаарай.</p>' : '') + '</div>';
      if (hw) {
        if (hwSent(id)) h += '<div class="l2-card"><p class="l2-good">✓ Гэрийн даалгавар илгээсэн.</p>' + (nx && isOpen(nx.id) ? '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc(nx.code) + ' хичээл рүү</button>' : '') + '</div>';
        else h += '<div class="l2-card l2-hwc"><h3>Гэрийн даалгавар · ' + (hw.minutes || 10) + ' минут</h3><p>Бичих, ярих, богино сорил. ' +
          (hw.paid ? 'Илгээсний дараа 1-р бүлгийн анхны, сүүлийн бичлэгээ харьцуулж сонсоно.' : 'Илгээхэд ' + (nx ? nx.code + ' хичээл' : 'дараагийн хичээл') + ' нээгдэнэ. Оноо хэд байх нь хамаагүй.') + '</p>' +
          '<button type="button" class="l2-primary l2-wide" data-a="hw" data-l="' + esc(id) + '">Гэрийн даалгавар хийх</button>' +
          '<button type="button" class="l2-wide" data-a="home">Дараа хийх</button></div>';
      } else if (nx) {
        h += '<div class="l2-card"><p class="l2-good">' + esc(nx.code) + ' хичээл нээгдлээ.</p><button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc(nx.code + ' ' + nx.title) + '</button></div>';
      }
      if (after && after.priceCard && !paid() && !after.final) h += priceCard(after, after.priceCard, id);
      root.innerHTML = h;
      focusHead();
    }

    /* ---------- Үнийн карт ---------- */
    // Төлбөрийн шинэ хэсэг (79 000₮) сервер дээр нээгдэх хүртэл opts.payLive=false: «QPay-ээр төлөх» нь хуучин 59 000₮-ийн хуудас руу
    // ОЧИХГҮЙ, «Төлбөрийн хэсэг удахгүй нээгдэнэ» гэж харуулна (engine_hooks.md, L2_PAY_LIVE).
    function priceCard(after, variant, lid, laterHome) {
      var card = after.card || [], more = after.more || [], btn = after.buttons || ['QPay-ээр төлөх', 'Дараа шийдье'];
      var seen = variant + '|' + (lid || (R && R.lid) || '');
      if (!seenPay[seen]) { seenPay[seen] = 1; ev('paywall_view', { lid: lid || (R && R.lid), variant: variant }); }   // нэг удаа (e1 M9)
      var msg = '<div class="l2-paymsg" hidden><p class="l2-note" tabindex="-1">' + T.payLater + '</p><button type="button" class="l2-wide" data-a="pay-back">' + T.back + '</button></div>';
      if (variant === 'show') {
        return '<div class="l2-card l2-price l2-soft"><p>' + fmt(after.short || card[0] || '') + '</p>' + (more.length ? '<details><summary>Дэлгэрэнгүй</summary>' + more.map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') +
          '<div class="l2-paybtns"><button type="button" class="l2-primary l2-wide" data-a="pay">' + esc(btn[0]) + '</button></div>' + msg + '</details>' : '') + '</div>';
      }
      return '<div class="l2-card l2-price">' + card.map(function (x, i) { return '<p' + (i === 0 ? ' class="l2-ph"' : '') + '>' + fmt(x) + '</p>'; }).join('') +
        '<div class="l2-paybtns"><button type="button" class="l2-primary l2-wide" data-a="pay">' + esc(btn[0]) + '</button>' + (btn[1] ? '<button type="button" class="l2-wide" data-a="later"' + (laterHome ? ' data-home="1"' : '') + '>' + esc(btn[1]) + '</button>' : '') + '</div>' + msg + '</div>';
    }

    /* =============== Гэрийн даалгавар (ztt-lesson/2) =============== */
    function homework(el, id) {
      bindRoot(el); var my = newView();
      el.innerHTML = LOADING;
      return ready.then(ensureIndex).then(function () {
        if (my !== navSeq) return null;
        if (!INDEX) return offlineCard(el, id + '/hw');
        if (!isOpen(id)) return lockedView(el, id);
        return loadLesson(id).then(function (L) {
          if (my !== navSeq) return;
          if (!L) return offlineCard(el, id + '/hw');
          if (!L.homework) { R = { kind: 'nohw', st: {}, items: {}, sw: {}, seqs: {}, pl: [] }; el.innerHTML = '<div class="l2-card"><h2 class="l2-h" tabindex="-1">Энэ хичээлд гэрийн даалгавар байхгүй.</h2><button type="button" data-a="home">' + T.home + '</button></div>'; return; }
          var AM = {}; (L.audio || []).forEach(function (a) { AM[a.id] = a; });
          R = { kind: 'hw', lid: id, L: L, H: L.homework, AM: AM, st: {}, items: {}, sw: {}, seqs: {}, pl: [], steps: L.steps };
          var d = P.hwDraft[id] || {};
          R.hv = { vals: d.vals || prefill(L), sp: {}, quiz: d.quiz || {}, typed: d.typed || {} };
          Object.keys(R.hv.typed).forEach(function (i) { if (String(R.hv.typed[i] || '').trim()) R.hv.sp[i] = { method: 'typed', showType: true }; });   // e1 M1
          R.onAnswer = function (key, it, s) {
            var m = /^hq\.0\.(\d+)$/.exec(key);
            if (m && R.hv.quiz[m[1]] == null && s.wrong.length + (s.ok ? 1 : 0) > 0) { R.hv.quiz[m[1]] = s.ok && !s.wrong.length ? it.a : s.wrong[0]; saveDraft(); }
          };
          if (hwSent(id)) return hwResult(P.hw[id]);
          drawHw();
        });
      });
    }
    function prefill(L) {
      var w = L.homework.write || {}, from = w.from;
      if (!from) L.steps.forEach(function (s) { if (s.toHomework) from = s.id; });
      var v = from && P.prep[L.id] && P.prep[L.id][from] ? P.prep[L.id][from].slice() : [];
      return v;
    }
    function saveDraft() { if (!R || R.kind !== 'hw') return; P.hwDraft[R.lid] = { vals: R.hv.vals, quiz: R.hv.quiz, typed: R.hv.typed }; save(); }
    function drawHw(msg) {
      player.stop();
      var L = R.L, H = R.H, w = H.write || {};
      R.kind = 'hw'; R.pl = []; R.items = {}; R.sw = {};
      var needLogin = L.login && !token();
      var h = '<div class="l2-top"><button type="button" class="l2-x" data-a="exit" aria-label="' + T.exit + '">✕ ' + T.exit + '</button><div class="l2-tt"><b>' + esc(L.code) + '</b><span class="l2-ttl"> Гэрийн даалгавар</span></div>' +
        speedBtn() + '</div>' + '<h2 class="l2-h" tabindex="-1">Гэрийн даалгавар · ' + (H.minutes || 10) + ' минут</h2>';
      if (needLogin) h += '<div class="l2-card l2-login"><p>Гэрийн даалгавраа хадгалж, хиймэл оюунаар шалгуулахын тулд Google-ээр нэвтэрнэ үү. Нэвтрэх нь үнэгүй. Одоог хүртэлх ахиц тань алга болохгүй.</p><div id="l2-signin"></div></div>';
      // 1. Бичих
      h += '<div class="l2-card"><h3>1. Бичих</h3><p>' + fmt(w.task) + '</p>' + (w.fill ? fillHtml(w.fill, 'hw', R.hv.vals) : '') +
        (w.example ? '<details class="l2-exmp"><summary>' + T.example + '</summary><p lang="en">' + esc(w.example) + '</p></details>' : '') +
        (w.ai ? '<p class="l2-mute">' + fmt(w.ai) + '</p>' : '') + '</div>';
      // 2. Ярих
      h += '<div class="l2-card"><h3>2. Ярих</h3>' + (H.speak || []).map(function (sp, i) { return hwSpeakHtml(sp, i); }).join('') +
        (H.aiNote ? '<p class="l2-mute">' + fmt(H.aiNote) + '</p>' : '') + '</div>';
      // 3. Сорил
      if (H.quiz && H.quiz.length) h += '<div class="l2-card"><h3>3. Богино сорил</h3>' + (H.quizInstr ? '<p>' + fmt(H.quizInstr) + '</p>' : '') + itemsHtml(H.quiz, 'hq.0') + '</div>';
      h += '<div id="l2-hwmsg" role="alert">' + (msg ? '<p class="l2-fb l2-bad" tabindex="-1">' + esc(msg) + '</p>' : '') + '</div>' +
        '<button type="button" class="l2-primary l2-wide" data-a="hw-submit">Илгээх</button>';
      root.innerHTML = h;
      U.hideBrokenImgs(root);
      if (needLogin && opts.onSignIn) { try { opts.onSignIn(doc.getElementById('l2-signin'), function () { drawHw(); }); } catch (e) {} }
      if (msg) { var mp = root.querySelector('#l2-hwmsg p'); if (mp) mp.focus(); } else focusHead();
    }
    function hwSpeakHtml(sp, i) {
      var s = R.hv.sp[i] || (R.hv.sp[i] = {}), fbk = sp.fallback || ['type', 'self'];
      var h = '<div class="l2-hwsp" id="l2hs-' + i + '"><p class="l2-q">' + (i + 1) + '. ' + fmt(sp.task) + '</p>';
      if (sp.say) h += lineRow({ en: sp.say, say: sp.say, aid: sp.aid, rate: sp.rate }, sp.who || 'N', '', who2(sp.who) ? '' : 'Асуулт');
      h += '<details class="l2-exmp"><summary>Жишээ хариулт</summary><p lang="en">' + rich(sp.model) + ' ' + playBtn({ say: sp.modelSay, aid: sp.modelAid, en: sp.modelSay }, 'N', '') + '</p></details>';
      var stat = s.method === 'rec' ? '✓ Бичлэг бэлэн' : s.method === 'typed' ? '✓ Бичиж хариулсан' : s.method === 'self' ? '✓ Та чангаар хэлсэн (өөрөө шалгасан)' : '';
      if (stat) h += '<p class="l2-fb l2-good">' + stat + '</p>';
      h += '<div class="l2-row"><button type="button" class="l2-mic' + (s.method ? '' : ' l2-primary') + '" data-a="hw-rec" data-i="' + i + '">🎤 ' + (s.method === 'rec' ? 'Дахин бичлэг хийх' : T.record) + '</button>' +
        (s.url ? '<button type="button" data-a="playurl" data-u="' + esc(s.url) + '">▶ ' + T.myRec + '</button>' : '') + '</div>';
      if (s.selfMode && s.method !== 'self') {
        h += '<p class="l2-model" lang="en">' + rich(sp.model) + ' ' + playBtn({ say: sp.modelSay, aid: sp.modelAid, en: sp.modelSay }, 'N', '') + '</p>' +
          '<p>Жишээг сонсоод өөрийнхөөрөө чангаар хэлээрэй. Дараа нь «' + T.said + '» товчийг дараарай.</p>' +
          '<div class="l2-row"><button type="button" class="l2-primary" data-a="hw-said" data-i="' + i + '">' + T.said + '</button></div>';
      }
      var alt = '';
      if (fbk.indexOf('type') >= 0) alt += '<button type="button" data-a="hw-type" data-i="' + i + '">Бичиж хариулах</button>';
      if (fbk.indexOf('self') >= 0 && !s.selfMode && s.method !== 'self') alt += '<button type="button" data-a="hw-self" data-i="' + i + '">' + T.selfCheck + '</button>';
      if (alt) h += '<p class="l2-mute">Микрофон ажиллахгүй бол:</p><div class="l2-row">' + alt + '</div>';
      if (s.showType) h += '<textarea class="l2-in l2-ta" data-in="hwtext" data-i="' + i + '" rows="3" lang="en" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="Хариултаа англиар бичээрэй">' + esc(R.hv.typed[i] || '') + '</textarea>' +
        '<p class="l2-mute">Хариултаа англиар бичээрэй.</p>';
      h += '<div class="l2-grade" id="l2hg-' + i + '"></div></div>';
      return h;
    }
    function refreshSp(i, focusSel) {
      var el = doc.getElementById('l2hs-' + i); if (!el) return;
      var tmp = doc.createElement('div'); tmp.innerHTML = hwSpeakHtml(R.H.speak[i], i);
      el.parentNode.replaceChild(tmp.firstChild, el);
      if (focusSel) { var f = doc.getElementById('l2hs-' + i).querySelector(focusSel); if (f && f.focus) f.focus(); }
    }
    function hwSubmit() {
      if (R.sending) return Promise.resolve(false);
      var L = R.L, H = R.H, w = H.write || {}, id = R.lid;
      var errs = [];
      if (L.login && !token()) errs.push('Эхлээд Google-ээр нэвтэрнэ үү.');
      var cyr = R.hv.vals.some(U.hasCyr) || Object.keys(R.hv.typed).some(function (k) { return R.hv.sp[k] && R.hv.sp[k].method === 'typed' && U.hasCyr(R.hv.typed[k]); });
      if (cyr) errs.push(U.MSG_CYR);
      var c = w.fill ? compose(w.fill, R.hv.vals) : { text: '', req: 0, full: 0, missing: 0 };
      if (c.missing) errs.push('Бичих хэсгийн хоосон зайг бөглөөрэй (' + c.full + ' / ' + c.req + ' өгүүлбэр бүрэн).');
      (H.speak || []).forEach(function (sp, i) {
        var s = R.hv.sp[i] || {};
        if (s.method === 'typed' && !String(R.hv.typed[i] || '').trim()) s.method = null;
        if (!s.method) errs.push('Ярих ' + (i + 1) + '-р даалгавар: бичлэг хийх, бичиж хариулах эсвэл «' + T.selfCheck + '» товчийн аль нэгийг сонгоорой.');
      });
      if (errs.length) { var m = doc.getElementById('l2-hwmsg'); if (m) { m.innerHTML = errs.map(function (e) { return '<p class="l2-fb l2-bad">' + esc(e) + '</p>'; }).join(''); var f = m.querySelector('p'); if (f) { f.setAttribute('tabindex', '-1'); f.focus(); } } return Promise.resolve(false); }
      var speak = [], meta2 = [], methods = {}, recs = [];
      (H.speak || []).forEach(function (sp, i) {
        var s = R.hv.sp[i]; methods[s.method] = 1;
        if (s.method === 'rec' && s.res && !s.res.clientId) s.res.clientId = U.uid();
        speak.push(s.method === 'typed' ? String(R.hv.typed[i]).trim() : s.method === 'rec' ? (s.res && s.res.transcript) || '[бичлэг]' : '[өөрөө шалгасан]');
        meta2.push({ id: sp.id, method: s.method, clientId: s.method === 'rec' && s.res ? s.res.clientId : '', tag: sp.tag || '' });
        if (s.method === 'rec' && s.res && s.res.blob) recs.push({ i: i, cid: s.res.clientId, task: plain(sp.task), model: sp.modelSay || plain(sp.model), need: U.needText(sp.need) });
      });
      var quiz = {}; (H.quiz || []).forEach(function (q, i) { if (R.hv.quiz[i] != null) quiz[i] = R.hv.quiz[i]; });
      var keys = Object.keys(methods);
      var sid = U.uid();   // илгээлтийн дугаар: дахин илгээхэд сервер давхар бүртгэхгүй (e3 C3)
      var payload = { lid: id, n: id, sid: sid, schema: 'ztt-lesson/2', text: c.text, rows: c.full + '/' + c.req, speak: speak, speakMeta: meta2, quiz: quiz,
        method: keys.length === 1 ? (keys[0] === 'rec' ? 'voice' : keys[0]) : 'mixed', pasted: false };
      // Бичлэгийг tag-аар нь (эхний/сүүлийн бичлэгийн харьцуулалт), мөн илгээгдэх хүртэл out:<clientId>-аар утсанд хадгална
      var saves = (H.speak || []).map(function (sp, i) { var s = R.hv.sp[i]; return sp.tag && s.method === 'rec' && s.res && s.res.blob ? recdb.put(sp.tag, s.res.blob, { lid: id }) : null; })
        .concat((H.speak || []).map(function (sp, i) { var s = R.hv.sp[i]; return s.method === 'rec' && s.res && s.res.blob ? recdb.put('out:' + s.res.clientId, s.res.blob, { lid: id, mime: s.res.mimeType, dur: s.res.durationSec }) : null; }));
      var selfN = meta2.filter(function (x) { return x.method === 'self'; }).length;
      var item = { id: sid, lid: id, payload: payload, t: Date.now(), recs: recs, draft: { vals: R.hv.vals, quiz: R.hv.quiz, typed: R.hv.typed } };
      P.outbox.push(item);   // урьдчилан бичнэ: хуудас хаагдсан ч алдагдахгүй
      P.hw[id] = { status: 'sending', sent: Date.now(), fill: c.full + '/' + c.req, self: selfN, sid: sid };
      delete P.hwDraft[id];
      save();
      ev('hw_submit', { lid: id, method: payload.method });
      if (selfN) ev('hw_speak_selfcheck', { lid: id, n: selfN });
      R.sending = true;
      var btn = root.querySelector('[data-a="hw-submit"]'); if (btn) { btn.disabled = true; btn.textContent = 'Илгээж байна…'; }
      var my = navSeq;
      // Явцаа эхлээд илгээнэ (сервер нээгдсэн хичээлээ мэдэх), дараа нь даалгавар (e1 C1)
      return Promise.all(saves).then(function () { return token() ? withTimeout(push(), 13000, null) : null; }).then(function () { return sendHw(item); }).then(function (j) {
        var r = applyHw(item, j);
        if (R) R.sending = false;
        schedulePush(3000);
        if (my !== navSeq || !R || R.lid !== id) return r !== 'rejected';
        if (r === 'rejected') { ev('hw_rejected', { lid: id, error: (j && j.error) || '' }); drawHw(item.rejected); return false; }
        R.sendRecs = r === 'ok' ? recs.map(function (q) { var s = R.hv.sp[q.i]; return { sp: H.speak[q.i], res: s.res, i: q.i, cid: q.cid }; }) : [];
        if (r !== 'ok' && P.outbox.length) { clearTimeout(retryT); retryT = setTimeout(flushOutbox, opts.retryMs || 60000); }
        hwResult(P.hw[id], true);
        return true;
      });
    }
    function hwResult(x, fresh) {
      player.stop();
      var L = R.L, H = R.H, id = R.lid, nx = nextOf(id);
      R.kind = 'hwres'; R.pl = [];
      var r = x.result, h = '<h2 class="l2-h" tabindex="-1">' + (x.status === 'queued' || x.status === 'sending' ? 'Гэрийн даалгавар хадгалагдлаа' : 'Гэрийн даалгавар илгээгдлээ') + '</h2><div class="l2-card">';
      if (x.fill) h += '<p>Бичих хэсэг: <b>' + esc(String(x.fill).replace('/', ' / ')) + '</b> өгүүлбэр бүрэн.</p>';
      if (x.note) h += '<p class="l2-note">' + esc(x.note) + '</p>';
      if (x.status === 'queued' && x.note === T.authQueued && opts.onSignIn) h += '<div id="l2-signin"></div>';
      if (r && r.status === 'checked') {
        h += '<h3>Хиймэл оюуны санал</h3>' + (r.praise ? '<p class="l2-good">' + esc(r.praise) + '</p>' : '') +
          (r.corrections && r.corrections.length ? '<ul class="l2-corr">' + r.corrections.map(function (c) { return '<li><s lang="en">' + esc(c.wrong) + '</s> → <b lang="en">' + esc(c.right) + '</b><br>' + esc(c.why) + '</li>'; }).join('') + '</ul>' : '') +
          (r.corrected ? '<p class="l2-mute">Зассан хувилбар:</p><p lang="en">' + esc(r.corrected) + '</p>' : '') + (r.tip ? '<p>' + esc(r.tip) + '</p>' : '');
      } else if (x.status !== 'queued' && x.status !== 'sending') h += '<p>Хиймэл оюун таны бичсэнийг шалгаж байна. Хариу 1 цагийн дотор энэ хуудсанд гарна.</p><button type="button" data-a="hw-refresh">Хиймэл оюуны хариу ирсэн эсэхийг харах</button>';
      if (x.self) h += '<p class="l2-mute">Ярих хэсгийн ' + x.self + ' даалгаврыг та өөрөө шалгасан. Энэ хэсгийг хиймэл оюун үнэлэхгүй.</p>';
      if (storageBad) h += '<p class="l2-note">' + T.noStore + '</p>';
      h += '</div>';
      var recs = (fresh && R.sendRecs) ? R.sendRecs.filter(Boolean) : [];
      var stored = !recs.length && x.recRes ? Object.keys(x.recRes) : [];
      if (recs.length) h += '<div class="l2-card"><h3>Бичлэгийн санал</h3>' + recs.map(function (q) { return '<p class="l2-q">' + (q.i + 1) + '. ' + fmt(q.sp.task) + '</p><div class="l2-grade" id="l2rg-' + q.i + '"></div>'; }).join('') + '</div>';
      else if (stored.length && getRec() && getRec().renderGrade) h += '<div class="l2-card"><h3>Бичлэгийн санал</h3>' + stored.map(function (i) { var sp = (H.speak || [])[i] || {}; return '<p class="l2-q">' + (Number(i) + 1) + '. ' + fmt(sp.task || '') + '</p><div class="l2-grade">' + getRec().renderGrade(x.recRes[i]) + '</div>'; }).join('') + '</div>';
      if (H.paid || (L.after && L.after.final)) {
        root.innerHTML = h + '<div id="l2-final"></div>';
        finalInto(doc.getElementById('l2-final'));
      } else {
        h += nx ? '<div class="l2-card"><p class="l2-good">' + esc(nx.code) + ' хичээл нээгдлээ.</p><button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc(nx.code + ' ' + nx.title) + '</button></div>' : '';
        h += '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
        root.innerHTML = h;
      }
      if (doc.getElementById('l2-signin')) { try { opts.onSignIn(doc.getElementById('l2-signin'), function () { flushOutbox().then(function () { if (R && R.lid === id) hwResult(P.hw[id] || x); }); }); } catch (e) {} }
      focusHead();
      // Бичлэгүүдийг нэг нэгээр нь илгээнэ (сул интернэтэд). Хариуг хадгалж, дараа нь энэ хуудсанд дахин харуулна (e1 M11).
      var rec = getRec();
      if (recs.length && rec && rec.grade) {
        recs.reduce(function (pr, q) {
          return pr.then(function () {
            var box = doc.getElementById('l2rg-' + q.i); if (!box) return null;
            return rec.grade(box, q.res, { task: plain(q.sp.task), model: q.sp.modelSay || plain(q.sp.model), need: U.needText(q.sp.need), n: id, kind: 'hw', mock: opts.mock ? 'ok' : undefined,
              onResult: function (j) { if (j && (j.ok || !j.retry)) { var hh = P.hw[id]; if (hh) { hh.recRes = hh.recRes || {}; hh.recRes[q.i] = j; save(); } recdb.del('out:' + q.cid); } } });
          });
        }, Promise.resolve());
      }
    }
    function hwRefresh() {
      var id = R.lid, my = navSeq;
      return call('homework', { lid: id, n: id, get: 1 }).then(function (j) {
        if (my !== navSeq) return;
        if (j && j.ok && j.attempts && j.attempts.length) { var a = j.attempts[j.attempts.length - 1]; P.hw[id] = U.assign(P.hw[id] || {}, { status: a.status, result: a, note: '' }); save(); }
        else if (!j || !j.ok) { P.hw[id] = U.assign(P.hw[id] || {}, { note: j && j.error === 'auth' ? T.authQueued : 'Одоохондоо хариу авч чадсангүй. Түр хүлээгээд дахин оролдоорой.' }); }
        hwResult(P.hw[id] || { status: 'sent' });
      });
    }

    /* ---------- Төгсгөлийн дэлгэц (after.final, endScreen) ---------- */
    function finalScreen(el, id) {
      bindRoot(el); var my = newView();
      el.innerHTML = LOADING;
      return ready.then(ensureIndex).then(function () { return INDEX ? loadLesson(id) : null; }).then(function (L) {
        if (my !== navSeq) return null;
        if (!L) return offlineCard(el, id + '/end');
        R = { kind: 'final', lid: id, L: L, st: {}, items: {}, sw: {}, seqs: {}, pl: [], AM: {} };
        el.innerHTML = '<div id="l2-final"></div>';
        return finalInto(doc.getElementById('l2-final')).then(function () { focusHead(); });
      });
    }
    function finalInto(box) {
      var after = R.L.after || {}, list = after.endScreen || [{ kind: 'price' }], my = navSeq;
      ev('final_view', { lid: R.lid });
      var c = null; list.forEach(function (x) { if (x.kind === 'compare') c = x; });
      var tags = c ? [recdb.get(c.with), recdb.get(c.now)] : [];
      return Promise.all(tags).then(function (got) {
        if (my !== navSeq) return '';
        // Үнэгүй хэсгийн төгсгөл: эхлээд баяр хүргэнэ (e2 N2)
        var h = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">Баяр хүргэе! Та үнэгүй 6 хичээлийг бүгдийг нь дуусгалаа.</h2><p>Одоо та англиар өөрийгөө танилцуулж чадна.</p></div>';
        list.forEach(function (x) {
          if (x.kind === 'compare') {
            var a = got[0] && got[0].blob ? blobUrl(got[0].blob) : '', b = got[1] && got[1].blob ? blobUrl(got[1].blob) : '';
            if (!a && !b) return;   // хоёулаа байхгүй бол картыг харуулахгүй
            h += '<div class="l2-card l2-cmp"><h3>Таны ахиц</h3><p>' + fmt(a && b ? x.text : x.missing) + '</p><div class="l2-row">' +
              (a ? '<button type="button" class="l2-primary" data-a="playurl" data-u="' + esc(a) + '">▶ Анхны бичлэг (1А)</button>' : '') +
              (b ? '<button type="button" class="l2-primary" data-a="playurl" data-u="' + esc(b) + '">▶ Өнөөдрийн бичлэг (1Г)</button>' : '') + '</div></div>';
          } else if (x.kind === 'canDo') {
            h += '<div class="l2-card"><h3>' + fmt(x.text) + '</h3><ul class="l2-ticks">' + (x.lines || []).map(function (t) { return '<li>' + fmt(t) + '</li>'; }).join('') + '</ul></div>';
          } else if (x.kind === 'next') h += '<div class="l2-card"><p>' + fmt(x.text) + '</p></div>';
          else if (x.kind === 'price') h += paid() ? '' : priceCard(after.card ? after : (INDEX && INDEX.price) || {}, 'emphasis', R.lid);
          else if (x.kind === 'later') h += '<div class="l2-card l2-soft"><p>' + fmt(x.text) + '</p><button type="button" class="l2-wide" data-a="review">Өдрийн давтлага</button><button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>';
        });
        if (box) box.innerHTML = h;
        return h;
      });
    }

    /* =============== Нүүр, өдрийн давтлага =============== */
    function home(el) {
      bindRoot(el); var my = newView();
      if (!R || R.kind !== 'home') el.innerHTML = LOADING;
      return ready.then(ensureIndex).then(function () {
        if (my !== navSeq) return;
        R = { kind: 'home', st: {}, items: {}, sw: {}, seqs: {}, pl: [] };
        if (!INDEX) {   // анх удаа интернэтгүй нээсэн (e1 I11)
          el.innerHTML = '<div class="l2-card"><h2 class="l2-h" tabindex="-1">Хичээлийн жагсаалтыг ачаалж чадсангүй</h2><p>Интернэт холболтоо шалгаад дахин оролдоорой.</p>' +
            '<button type="button" class="l2-primary l2-wide" data-a="home">Дахин оролдох</button></div>' + reviewCard();
          return;
        }
        var nu = nextUp(), h = '';
        h += '<div class="l2-card l2-hero"><h2 class="l2-h" tabindex="-1">Үнэгүй хэсэг: 0, 1-р бүлэг</h2><p>6 хичээлийн дараа та англиар өөрийгөө танилцуулж чадна.</p>' +
          (nu ? '<button type="button" class="l2-primary l2-wide" data-a="' + (nu.kind === 'hw' ? 'hw' : 'open') + '" data-l="' + esc(nu.id) + '">' + esc(nu.label) + '</button>' : '<p>Та үнэгүй хэсгийн бүх хичээлийг үзэж дууслаа.</p>') + '</div>';
        if (storageBad) h += '<p class="l2-note">' + T.noStore + '</p>';
        h += reviewCard();
        h += '<div class="l2-list">' + order().map(function (id) {
          var m = meta(id); if (!m) return '';
          var open = isOpen(id), done = lessonComplete(id), p = P.pos[id];
          var sub = done ? '✓ Дууссан' : !open ? '🔒 ' + lockReason(id) : P.done[id] && m.hasHw ? 'Гэрийн даалгавар үлдсэн' : p && p.i > 0 && !p.fin ? (p.i + 1) + '-р алхамд зогссон' : (m.minutes || 15) + ' минут';
          return '<button type="button" class="l2-li' + (done ? ' done' : '') + (open ? '' : ' lock') + '" data-a="open" data-l="' + esc(id) + '"' + (open ? '' : ' aria-disabled="true"') + '>' +
            '<span class="l2-code">' + esc(m.code) + '</span><span class="l2-lit"><b>' + esc(m.title) + '</b><small>' + esc(sub) + '</small></span></button>';
        }).join('') + '</div>';
        if (!paid() && INDEX.price) h += priceCard(INDEX.price, 'show', '');
        if (P.outbox.length) h += '<p class="l2-note">' + P.outbox.length + ' гэрийн даалгавар интернэтэд холбогдоход өөрөө илгээгдэнэ.</p>';
        el.innerHTML = h;
        focusHead(true);
      });
    }
    function reviewCard() {
      var due = srsDue().length;
      return '<div class="l2-card"><h3>Өдрийн давтлага</h3><p>' + (due ? 'Өнөөдөр ' + due + ' зүйл давтана (5 минут орчим).' : 'Өнөөдөр давтах зүйл алга.') + '</p>' +
        (due ? '<button type="button" class="l2-wide" data-a="review">Давтлага эхлэх</button>' : '') + '</div>';
    }
    function review(el) {
      bindRoot(el); var my = newView();
      return ready.then(function () {
        if (my !== navSeq) return;
        var keys = srsDue();
        R = { kind: 'review', keys: keys, k: 0, st: {}, items: {}, sw: {}, seqs: {}, pl: [], AM: {}, ok: 0, miss: 0 };
        drawReview();
      });
    }
    function drawReview() {
      R.pl = []; R.items = {}; R.sw = {};
      var h = '<div class="l2-top"><button type="button" class="l2-x" data-a="home" aria-label="' + T.exit + '">✕ ' + T.exit + '</button><div class="l2-tt"><b>Өдрийн давтлага</b></div><span></span></div>';
      if (!R.keys.length || R.k >= R.keys.length) {
        if (R.keys.length) ev('review_done', { n: R.keys.length, ok: R.ok, miss: R.miss });
        h += '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">' + (R.keys.length ? 'Өнөөдрийн давтлага дууслаа!' : 'Өнөөдөр давтах зүйл алга.') + '</h2>' +
          (R.miss ? '<p>Мэдээгүй ' + R.miss + ' зүйлийг маргааш дахин давтана.</p>' : '') +
          '<p>Маргааш дахин уулзъя.</p><button type="button" class="l2-primary l2-wide" data-a="home">' + T.home + '</button></div>';
        root.innerHTML = h; focusHead(); return;
      }
      var x = P.srs[R.keys[R.k]], key = 'rv.' + R.k;
      h += '<p class="l2-stepno">' + (R.k + 1) + ' / ' + R.keys.length + '</p><h2 class="l2-h" tabindex="-1">Монгол утгыг хараад англиар хэлээрэй.</h2>' +
        '<div class="l2-card l2-recall" id="l2i-' + key + '" data-k="' + key + '" data-open="1"><p class="l2-mnq">' + esc(x.mn) + '</p>' + speakW(key, { model: x.en, po: { say: x.en, en: x.en }, need: [[x.en].concat(x.alt || [])], recall: true }) + '</div>';
      root.innerHTML = h; focusHead();
    }

    /* =============== Үйлдлүүд =============== */
    function getP(b) { return R.pl[Number(b.getAttribute('data-p'))]; }
    var ACT = {
      play: function (b) { var o = getP(b); rpInterrupted(); if (o) player.play(o); },
      tts: function (b) { var t = b.getAttribute('data-t'); rpInterrupted(); player.play({ say: t }); },
      playall: function (b) {
        var k = b.getAttribute('data-k'), list = R.seqs[k]; if (!list) return;
        rpInterrupted();
        var sid = k.split('.')[0];
        player.seq(list, function (i) {
          Array.prototype.forEach.call(root.querySelectorAll('.l2-dlg .now'), function (x) { x.classList.remove('now'); });
          var el = i >= 0 ? doc.getElementById('l2ln-' + sid + '-' + i) : null; if (el) el.classList.add('now');
        });
      },
      relisten: function (b) {   // u1_ux M8: буруу хариулсны дараа эхлээд удаан дахин сонсгоно
        var k = b.getAttribute('data-k'), list = R.seqs[R.relisten[k]]; if (!list) return;
        var slowList = list.map(function (x) { return { o: U.assign({}, x.o, { rate: 'slow' }), pause: x.pause }; });   // mp3 байвал удаашруулж тоглуулна
        player.seq(slowList);
      },
      playurl: function (b) { playUrl(b.getAttribute('data-u')); },
      speed: function (b) {
        player.speed = player.speed === 'slow' ? 'normal' : 'slow'; st.set('speed', player.speed);
        var t = doc.createElement('div'); t.innerHTML = speedBtn(); var nb = t.firstChild; b.parentNode.replaceChild(nb, b); nb.focus();
        announce(player.speed === 'slow' ? 'Удаан сонсох асаалттай' : 'Удаан сонсох унтраалттай');
      },
      pick: function (b) {
        var key = b.getAttribute('data-k'), it = R.items[key], s = S(key); if (s.done) return;
        var v = s.opts[Number(b.getAttribute('data-o'))];
        if (v === it.a) { s.ok = true; s.done = true; }
        else { s.wrong.push(v); s.tries++; if (s.tries >= 2) { s.reveal = true; s.done = true; } }
        if (s.done) afterAnswer(key); else { if (R.onAnswer) R.onAnswer(key, it, s); refresh(key, '.l2-opt:not([disabled])'); }
      },
      check: function (b) { checkItem(b.getAttribute('data-k')); },
      tile: function (b) {
        var key = b.getAttribute('data-k'), s = S(key), inp = root.querySelector('#l2i-' + cssId(key) + ' input');
        var v = inp ? inp.value : s.vals[0] || '', L = b.getAttribute('data-l');
        v += v ? L.toLowerCase() : L; s.vals[0] = v; if (inp) inp.value = v;
      },
      tileback: function (b) { var key = b.getAttribute('data-k'), s = S(key), inp = root.querySelector('#l2i-' + cssId(key) + ' input'); var v = (inp ? inp.value : s.vals[0] || '').slice(0, -1); s.vals[0] = v; if (inp) inp.value = v; },
      chip: function (b) {
        var key = b.getAttribute('data-k'), it = R.items[key], s = S(key);
        s.sel.push(Number(b.getAttribute('data-w')));
        if (s.sel.length === it.words.length) {
          var got = s.sel.map(function (w) { return it.words[w]; }).join(' ') + (it.end || '');
          if (got === it.a) { s.ok = true; s.done = true; player.play(pobj({ say: it.say, aid: it.aid, en: it.a })); }
          else { s.tries++; s.sel = []; if (s.tries >= 2) { s.reveal = true; s.done = true; } }
          if (s.done) return afterAnswer(key);
        }
        refresh(key, '.l2-pool .l2-chip, [data-a="unchip"]');
      },
      unchip: function (b) { var key = b.getAttribute('data-k'), s = S(key); s.sel.splice(Number(b.getAttribute('data-j')), 1); refresh(key, '.l2-pool .l2-chip'); },
      chipclear: function (b) { var key = b.getAttribute('data-k'); S(key).sel = []; refresh(key, '.l2-pool .l2-chip'); },
      ml: function (b) {
        var key = b.getAttribute('data-k'), it = R.items[key], s = S(key), i = Number(b.getAttribute('data-i'));
        s.sel = i; s.msg = ''; var t = it.pairs[i][0]; if (U.hasLatin(t) && !/^flag:/.test(t)) player.play({ say: t });
        refresh(key, '.l2-col:last-child .l2-mb:not([disabled])');
      },
      mr: function (b) {
        var key = b.getAttribute('data-k'), it = R.items[key], s = S(key), ri = Number(b.getAttribute('data-i'));
        if (s.sel == null) { s.msg = 'Эхлээд зүүн талаас сонгоорой.'; return refresh(key, '.l2-mb:not([disabled])'); }
        if (ri === s.sel) { s.m[s.sel] = ri; s.msg = ''; }
        else { s.t[s.sel] = (s.t[s.sel] || 0) + 1; s.msg = T.wrong1; if (s.t[s.sel] >= 2) { s.m[s.sel] = s.sel; s.msg = 'Зөв хослолыг харууллаа.'; } }
        s.sel = null;
        if (Object.keys(s.m).length === it.pairs.length) { s.done = true; return afterAnswer(key); }
        refresh(key, '.l2-col:first-child .l2-mb:not([disabled])');
      },
      'sw-self': function (b) { var k = b.getAttribute('data-k'), s = S(k), c = R.sw[k]; s.mode = 'self'; player.play(pobj(c.po, c.who)); refreshSw(k, '[data-a="sw-said"]'); },
      'sw-again': function (b) { var k = b.getAttribute('data-k'), s = S(k), c = R.sw[k]; if (s.heard != null) { s.heard = null; s.mode = 'self'; } player.play(pobj(c.po, c.who)); refreshSw(k, '[data-a="sw-said"]'); },
      'sw-said': function (b) {
        var k = b.getAttribute('data-k'), s = S(k); s.said = true;
        if (R.kind === 'review') { srsGrade(R.keys[R.k], true); R.ok++; R.k++; return drawReview(); }
        if (R.items[k]) afterAnswer(k); else redrawBody();
      },
      'sw-miss': function () {   // өдрийн давтлага: мэдээгүй → нэг шат буцаж, маргааш дахин (e1 I16, e2 N3)
        if (R.kind !== 'review') return;
        srsGrade(R.keys[R.k], false); R.miss++; R.k++; drawReview();
      },
      'sw-sr': function (b) {
        var k = b.getAttribute('data-k'), s = S(k), c = R.sw[k]; s.listening = true; refreshSw(k);
        hear(function (alts) {
          s.listening = false; var hit = null;
          alts.forEach(function (a) { if (!hit && needCheck(a, c.need).ok) hit = a; });
          s.heard = hit || alts[0]; s.hok = !!hit; refreshSw(k, '[data-a="sw-said"]'); player.play(pobj(c.po, c.who));
        }, function (msg, kind) { s.listening = false; s.mode = 'self'; s.srErr = msg; s.srKind = kind; s.heard = null; refreshSw(k, '[data-a="sw-said"]'); announce(msg); });
      },
      next: function () {
        if (R.kind !== 'lesson') return;
        var s = R.steps[R.i];
        if (s.summary && !S(s.id).skipOk) {   // хариулаагүй асуулттай бол нэг удаа асууна (хаахгүй, SCHEMA §4)
          var open = stepItems(s).filter(function (k) { return !resolved(R.items[k], S(k)); }).length;
          if (open) {
            S(s.id).skipOk = 1;
            var old = doc.getElementById('l2-skipq'); if (old && old.parentNode) old.parentNode.removeChild(old);
            var q = doc.createElement('div'); q.id = 'l2-skipq'; q.className = 'l2-note';
            q.innerHTML = '<p tabindex="-1">Энэ алхмын ' + open + ' асуултад хариулаагүй байна. Үргэлжлүүлэх үү?</p><div class="l2-row"><button type="button" class="l2-primary" data-a="skip-answer">Хариулах</button><button type="button" data-a="skip-go">' + T.next + '</button></div>';
            var nav0 = root.querySelector('.l2-nav'); root.insertBefore(q, nav0);
            q.querySelector('p').focus(); return;
          }
        }
        go(R.i + 1);
      },
      'skip-go': function () { go(R.i + 1); },
      'skip-answer': function () {
        var q = doc.getElementById('l2-skipq'); if (q && q.parentNode) q.parentNode.removeChild(q);
        var f = root.querySelector('.l2-item[data-open] button:not([disabled]), .l2-item[data-open] input'); if (f && f.focus) f.focus();
      },
      back: function () { if (R.kind === 'lesson' && R.i > 0) { R.i--; drawStep(false); } },
      goto: function (b) { if (R.kind === 'lesson') { R.i = Number(b.getAttribute('data-i')) || 0; R.resumed = false; drawStep(false); } },
      exit: function () {
        // Бичлэг хийсэн алхмаас гарахад асууна (e2 Б18)
        var has = R && R.st && Object.keys(R.st).some(function (k) { var x = R.st[k]; return x && ((x.res && (x.res.blob || Object.keys(x.res).some(function (n) { return x.res[n] && x.res[n].blob; }))) || (x.log && Object.keys(x.log).some(function (n) { return x.log[n] && x.log[n].blob; }))); });
        if (has && R.kind === 'lesson' && !doc.getElementById('l2-exitq')) {
          var q = doc.createElement('div'); q.id = 'l2-exitq'; q.className = 'l2-note';
          q.innerHTML = '<p tabindex="-1">Гарах уу? Энэ алхмын бичлэг хадгалагдахгүй.</p><div class="l2-row"><button type="button" class="l2-primary" data-a="exit-yes">Тийм, гарах</button><button type="button" data-a="exit-no">Үгүй</button></div>';
          var top = root.querySelector('.l2-top'); if (top && top.nextSibling) root.insertBefore(q, top.nextSibling); else root.insertBefore(q, root.firstChild);
          q.querySelector('p').focus(); return;
        }
        player.stop(); nav('');
      },
      'exit-yes': function () { player.stop(); nav(''); },
      'exit-no': function () { var q = doc.getElementById('l2-exitq'); if (q && q.parentNode) q.parentNode.removeChild(q); var x = root.querySelector('[data-a="exit"]'); if (x) x.focus(); },
      home: function () { player.stop(); nav(''); },
      open: function (b) { var l = b.getAttribute('data-l'); if (!isOpen(l)) return lockedView(root, l); nav(l); },
      hw: function (b) { nav((b.getAttribute('data-l') || R.lid) + '/hw'); },
      review: function () { nav('review'); },
      pay: function (b) {
        ev('pay_start', { lid: R && R.lid, live: !!opts.payLive });
        if (opts.payLive && opts.onPay) return opts.onPay();
        var c = b.closest('.l2-price'), m = c && c.querySelector('.l2-paymsg'), bs = c && c.querySelector('.l2-paybtns');
        if (m) { m.hidden = false; if (bs) bs.hidden = true; var p = m.querySelector('p'); if (p) p.focus(); announce(T.payLater); }
      },
      'pay-back': function (b) {
        var c = b.closest('.l2-price'), m = c && c.querySelector('.l2-paymsg'), bs = c && c.querySelector('.l2-paybtns');
        if (m) m.hidden = true; if (bs) { bs.hidden = false; var f = bs.querySelector('button'); if (f) f.focus(); }
      },
      later: function (b) { ev('pay_later', { lid: R && R.lid }); if (b.getAttribute('data-home')) return nav(''); var c = b.closest('.l2-price'); if (c) c.parentNode.removeChild(c); },
      sound: function (b) { var s = R.steps[R.i], st2 = S(s.id); st2.sound = b.getAttribute('data-v'); if (st2.sound === 'no') ev('sound_no', { lid: R.lid }); redrawBody('[data-a="sound"][data-v="' + st2.sound + '"]'); },
      mpick: function (b) {
        var s = R.steps[R.i], st2 = S(s.id), i = Number(b.getAttribute('data-i')), want = st2.ord[st2.k];
        if (st2.k >= s.items.length) return;
        if (i === want) { st2.ok[i] = 1; st2.k++; st2.t = 0; }
        else { st2.t++; if (st2.t >= 2) { st2.ok[want] = 1; st2.k++; st2.t = 0; } }
        redrawBody(st2.k < s.items.length ? '.l2-card .l2-play' : '.l2-lines .l2-play');
        if (st2.k < s.items.length) { var nx = s.items[st2.ord[st2.k]]; player.play(pobj(nx, 'N')); }
      },
      rec: function (b) {
        var s = R.steps[R.i], st2 = S(s.id), n = Number(b.getAttribute('data-n')), atts = s.attempts && s.attempts.length ? s.attempts : [{ showText: true }];
        var show = atts[n].showText !== false;
        var my = navSeq;
        return recordVia({ title: s.title, prompt: plain(s.instr), modelText: show ? plain(frameText(s)) : '', modelAudio: modelUrl(s.aid), maxSec: s.maxSec, autoStart: false }).then(function (res) {
          if (!res || !res.ok || my !== navSeq) return;
          dropRes(st2.res[n]); st2.res[n] = track(res); if (st2.grade) delete st2.grade[n];
          if (s.tag && s.save !== false && res.blob) recdb.put(s.tag, res.blob, { lid: R.lid, step: s.id });
          redrawBody('[data-a="rec"][data-n="' + n + '"]');
          var rec = getRec();
          if (s.grade === 'ai' && res.blob && rec && rec.grade) {
            var box = doc.getElementById('l2g-' + s.id + '-' + n);
            if (box) rec.grade(box, res, { task: plain(s.instr), model: s.modelSay || plain(s.model), need: U.needText(s.need), n: R.lid, kind: 'lesson', mock: opts.mock ? 'ok' : undefined,
              onResult: function (j) { if (st2.res[n] === res) { st2.grade = st2.grade || {}; st2.grade[n] = j; } } });
          }
        });
      },
      'sh-rec': function (b) {
        var s = R.steps[R.i], k = b.getAttribute('data-k'), l = s.shadow.lines[Number(b.getAttribute('data-j'))];
        return recordVia({ title: 'Дагаж хэлэх', prompt: plain(s.shadow.instr), modelText: l.en, modelAudio: modelUrl(l.aid), maxSec: 10 }).then(function (res) {
          if (res && res.ok) { dropRes(S(k).res); S(k).res = track(res); redrawBody('[data-a="sh-both"][data-k="' + k + '"], [data-a="sh-rec"][data-k="' + k + '"]'); }
        });
      },
      'sh-self': function (b) {
        var s = R.steps[R.i], k = b.getAttribute('data-k'), l = s.shadow.lines[Number(b.getAttribute('data-j'))];
        S(k).res = { ok: true, selfCheck: true }; player.play(pobj(l, 'N'));
        redrawBody('[data-a="sh-rec"][data-k="' + k + '"]');
      },
      'sh-both': function (b) {
        var s = R.steps[R.i], k = b.getAttribute('data-k'), l = s.shadow.lines[Number(b.getAttribute('data-j'))], r = S(k).res;
        player.play(pobj(l, 'N'), function () { if (r && r.url) { var t = player.tok; player.timer = setTimeout(function () { if (player.tok === t) playUrl(r.url); }, 400); } });
      },
      'rp-start': function () { var s = R.steps[R.i], st2 = S(s.id); Object.keys(st2.log || {}).forEach(function (n) { dropRes(st2.log[n]); }); st2.pos = -1; st2.log = {}; st2.fin[st2.pass] = false; rpNext(s); },
      'rp-pass': function (b) { var s = R.steps[R.i], st2 = S(s.id); player.stop(); Object.keys(st2.log || {}).forEach(function (n) { dropRes(st2.log[n]); }); st2.pass = Number(b.getAttribute('data-n')); st2.pos = -1; st2.wait = null; st2.playing = false; st2.log = {}; redrawBody('[data-a="rp-start"]'); },
      'rp-cont': function () { var s = R.steps[R.i], st2 = S(s.id); player.stop(); st2.playing = false; rpNext(s); },
      'rp-rec': function () {
        var s = R.steps[R.i], st2 = S(s.id), l = s.lines[st2.wait], pass = (s.passes || [{}])[st2.pass] || {};
        if (st2.busy) return; st2.busy = true;
        // Бичвэргүй үед бичлэг хийхээс өмнө жишээг сонсгохгүй (v2 personas I8)
        return recordVia({ title: 'Таны ээлж', prompt: plain(l.mn), modelText: pass.showText !== false ? plain(l.en) : '', modelAudio: pass.showText !== false ? modelUrl(l.aid) : '', maxSec: 15, autoStart: !!P.micOk }).then(function (res) {
          st2.busy = false;
          if (res && res.ok && S(s.id).wait === st2.wait) { dropRes(st2.log[st2.wait]); st2.log[st2.wait] = track(res); rpNext(s); }
        });
      },
      'rp-self': function () {
        var s = R.steps[R.i], st2 = S(s.id), l = s.lines[st2.wait], show = (passes(s)[st2.pass] || {}).showText !== false;
        st2.self = true; redrawBody(show ? '[data-a="rp-said"]' : '[data-a="rp-model"]'); if (show) player.play(pobj(l, null));
      },
      'rp-model': function () { var s = R.steps[R.i], st2 = S(s.id); st2.modelOn = true; redrawBody('[data-a="rp-said"]'); player.play(pobj(s.lines[st2.wait], null)); },
      'rp-again': function () { var s = R.steps[R.i], st2 = S(s.id); player.play(pobj(s.lines[st2.wait], null)); },
      'rp-said': function () { var s = R.steps[R.i], st2 = S(s.id); st2.log[st2.wait] = { self: true }; rpNext(s); },
      'rp-xrec': function () {
        var s = R.steps[R.i], x = s.extra;
        var hide = noText(s);   // бичвэргүй алхмын нэмэлт дасгалд жишээг урьдчилан харуулахгүй
        return recordVia({ title: s.title, prompt: plain(x.instr), modelText: hide ? '' : plain(x.model), modelAudio: hide ? '' : modelUrl(x.modelAid), maxSec: x.maxSec || 10 }).then(function (res) { if (res && res.ok) { dropRes(S(s.id + '.x').res); S(s.id + '.x').res = track(res); redrawBody('[data-a="rp-xrec"]'); } });
      },
      'gist-text': function () { var s = R.steps[R.i]; S(s.id).phase = 'text'; player.stop(); redrawBody('.l2-playall'); },
      'kbd-help': function () { var s = R.steps[R.i]; S(s.id).help = true; redrawBody('.l2-tabs [aria-pressed="true"]'); },
      'kbd-tab': function (b) { var s = R.steps[R.i]; S(s.id).tab = b.getAttribute('data-t'); redrawBody('.l2-tabs [aria-pressed="true"]'); },
      'kbd-later': function () { var s = R.steps[R.i], nx = nextOf(R.lid); P.kbd = { from: R.lid, next: nx ? nx.id : '', step: U.clone(s) }; if (s.id === 'kbd') P.kbd = null; save(); ev('kbd_later', { lid: R.lid }); go(R.i + 1); },
      sc: function (b) {
        var s = R.steps[R.i], i = b.getAttribute('data-i'), v = b.getAttribute('data-v'), m = (P.self[R.lid] = P.self[R.lid] || {});
        m[i] = v;
        if (v === 'again') addSrs(srsForScope(s), R.lid, today());
        save(); schedulePush();
        redrawBody('[data-a="sc"][data-i="' + i + '"][data-v="' + v + '"]');
      },
      'hw-rec': function (b) {
        var i = Number(b.getAttribute('data-i')), sp = R.H.speak[i], s = R.hv.sp[i];
        // Цонхонд асуулт харагдана, «Жишээг сонсох» нь асуултыг тоглуулна (e2 Ч10)
        return recordVia({ title: 'Гэрийн даалгавар', prompt: plain(sp.task) + (sp.say ? ' ' + plain(sp.say) : ''), modelText: '', modelAudio: modelUrl(sp.aid), maxSec: sp.maxSec || 20, doneLabel: 'Хадгалах' }).then(function (res) {
          if (!res || !res.ok || !R || R.kind !== 'hw') return;
          if (res.blob) { if (s.res) dropRes(s.res); s.method = 'rec'; s.res = track(res); s.url = res.url; s.selfMode = false; }
          else if (res.selfCheck) { s.method = 'self'; s.selfMode = false; }
          refreshSp(i, '[data-a="hw-rec"]');
        });
      },
      'hw-type': function (b) { var i = Number(b.getAttribute('data-i')), s = R.hv.sp[i]; s.showType = true; s.selfMode = false; if (String(R.hv.typed[i] || '').trim()) s.method = 'typed'; refreshSp(i, 'textarea'); },
      'hw-self': function (b) { var i = Number(b.getAttribute('data-i')), s = R.hv.sp[i], sp = R.H.speak[i]; s.selfMode = true; player.play(pobj({ say: sp.modelSay, aid: sp.modelAid, en: sp.modelSay }, 'N')); refreshSp(i, '[data-a="hw-said"]'); },
      'hw-said': function (b) { var i = Number(b.getAttribute('data-i')), s = R.hv.sp[i]; s.method = 'self'; s.selfMode = false; refreshSp(i, '[data-a="hw-rec"]'); announce('Та чангаар хэлсэн (өөрөө шалгасан)'); },
      'hw-submit': function () { return hwSubmit(); },
      'hw-refresh': function () { return hwRefresh(); }
    };
    function cssId(k) { return String(k).replace(/[^A-Za-z0-9_-]/g, function (c) { return '\\' + c; }); }
    function refreshSw(k, focusSel) {
      var el = doc.getElementById('l2i-' + k); if (!el) return redrawBody(focusSel);
      var it = R.items[k];
      if (it) return refresh(k, focusSel);
      if (R.kind === 'review') { var x = P.srs[R.keys[R.k]]; el.innerHTML = '<p class="l2-mnq">' + esc(x.mn) + '</p>' + speakW(k, R.sw[k]); }
      if (focusSel) { var f = el.querySelector(focusSel); if (f) f.focus(); }
    }
    function checkItem(key) {
      var it = R.items[key], s = S(key); if (!it || s.done) return;
      var box = doc.getElementById('l2i-' + key);
      var ins = box ? box.querySelectorAll('input') : [];
      Array.prototype.forEach.call(ins, function (inp, b) { s.vals[b] = inp.value; });
      s.msg = ''; s.bad = []; s.note = ''; s.hintMsg = '';
      if (s.vals.some(U.hasCyr)) { s.msg = 'cyr'; var sp0 = R.steps && R.steps[R.i]; if (sp0 && sp0.type === 'setup') { redrawBody(); var f0 = doc.getElementById('l2i-' + key); f0 = f0 && f0.querySelector('input'); if (f0) f0.focus(); return; } return refresh(key, 'input'); }
      // Зөвд тооцох жижиг алдаа (v2 personas I2, I7; ELT m7): ' дутуу, 5+ үсэгтэй үгэнд нэг үсгийн алдаа, «___'s» зайд «He's» гэж бичих
      var loose = '';
      if (it.k === 'gap') {
        var segs = String(it.text).replace(/[’‘`]/g, "'").split('___'), cw = [], clitic = '';
        it.a.forEach(function (ans, b) {
          var v = s.vals[b] || '', r = U.typedOk(v, ans, it.case), m = /^'(s|m|re)\b/i.exec(segs[b + 1] || '');
          if (r !== true && m) {
            var cut = String(v).replace(new RegExp("\\s*['’‘`]?\\s*" + m[1] + '\\s*[.!?]*\\s*$', 'i'), '');
            if (cut !== String(v) && U.typedOk(cut, ans, it.case) === true) { r = true; cw.push(ans[0]); clitic = "**'" + m[1] + '** нь өгүүлбэрт бичигдсэн байна. Хоосон зайд зөвхөн **' + cw.join('**, **') + '** гэж бичнэ.'; }
          }
          if (r === 'apos' || r === 'typo') { if (!loose || r === 'typo') loose = r; }
          else if (r !== true) s.bad.push(b);
        });
        if (!s.bad.length) {
          s.ok = true; s.done = true;
          s.note = clitic || (loose === 'apos' ? "Товчилсон үгэнд **'** тэмдэг тавина: **" + it.full + '**' : loose === 'typo' ? 'Зөв бичлэг нь: **' + it.full + '**' : '');
          player.play(pobj({ say: it.say || it.full, aid: it.aid, en: it.full }));
        } else if (clitic) s.hintMsg = clitic;
        else if (segs.some(function (sg, b) { return b > 0 && /^'(s|m|re)\b/i.test(sg) && /['’‘`]\s*(s|m|re)\s*$/i.test(s.vals[b - 1] || ''); })) s.hintMsg = "**'s**, **'m** нь өгүүлбэрт бичигдсэн байна. Хоосон зайд зөвхөн үгээ бичээрэй.";
      } else if (it.k === 'type') {
        var tv = it.letterTiles ? String(s.vals[0] || '').replace(/[^A-Za-z]/g, '') : s.vals[0];   // «G-E-R-E-L», «G E R E L» (M4)
        var tr = U.typedOk(tv, it.a, it.case, !!it.letterTiles);
        if (tr === true || tr === 'apos' || tr === 'typo') {
          s.ok = true; s.done = true;
          if (tr === 'apos') s.note = "Товчилсон үгэнд **'** тэмдэг тавина: **" + it.a[0] + '**';
          else if (tr === 'typo') s.note = 'Зөв бичлэг нь: **' + it.a[0] + '**';
        } else s.bad = [0];
      }
      if (!s.ok) {
        if (!s.vals.some(function (v) { return String(v || '').trim(); })) { s.msg = ''; return refresh(key, 'input'); }   // хоосон: оролдлогод тооцохгүй
        s.tries++;
        if (s.tries >= 2) { s.reveal = true; s.done = true; if (it.k === 'gap') s.vals = it.a.map(function (x) { return x[0]; }); else s.vals = [it.a[0]]; s.bad = []; }
      }
      var stp = R.steps && R.steps[R.i];
      if (s.done || (stp && stp.type === 'setup' && key.indexOf(stp.id + '.') === 0)) { afterAnswer(key); if (!s.done) { var f = doc.getElementById('l2i-' + key); f = f && f.querySelector('input'); if (f) f.focus(); } }
      else refresh(key, 'input');
    }
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('[data-a]') : null;
      if (!b || b.disabled || !root.contains(b)) return;
      var fn = ACT[b.getAttribute('data-a')];
      if (fn) { e.preventDefault(); fn(b, e); }
    }
    function onInput(e) {
      var t = e.target, kind = t.getAttribute && t.getAttribute('data-in'); if (!kind || !R) return;
      if (kind === 'fill') {
        var ns = t.getAttribute('data-ns'), j = Number(t.getAttribute('data-j'));
        var arr = ns === 'hw' ? R.hv.vals : prepVals(R.lid, ns); arr[j] = t.value;
        t.classList.toggle('bad', U.hasCyr(t.value));
        var w = t.parentNode.querySelector('.l2-cyr');
        if (U.hasCyr(t.value) && !w) { var p = doc.createElement('p'); p.className = 'l2-cyr l2-fb l2-bad'; p.setAttribute('role', 'alert'); p.textContent = U.MSG_CYR; t.parentNode.appendChild(p); }
        else if (!U.hasCyr(t.value) && w) w.parentNode.removeChild(w);
        if (ns === 'hw') saveDraft(); else save();
      } else if (kind === 'hwtext') {
        var i = Number(t.getAttribute('data-i')); R.hv.typed[i] = t.value; R.hv.sp[i].method = t.value.trim() ? 'typed' : null; saveDraft();
      } else if (kind === 'gap' || kind === 'type') {
        var k = t.getAttribute('data-k'); S(k).vals[Number(t.getAttribute('data-b'))] = t.value;
      }
    }
    // Гар: Enter = шалгах/дараах, 1–9 = сонголт, ← → = алхам (оролт дээр биш)
    function onKey(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target, tag = (t.tagName || '').toLowerCase(), kind = t.getAttribute && t.getAttribute('data-in');
      if (e.key === 'Enter' && tag === 'input') {
        e.preventDefault();
        if (kind === 'gap' || kind === 'type') {
          var box = t.closest('.l2-item'), ins = box ? box.querySelectorAll('input') : [], idx = Array.prototype.indexOf.call(ins, t);
          if (idx >= 0 && idx < ins.length - 1 && t.value.trim() && !ins[idx + 1].value.trim()) { ins[idx + 1].focus(); return; }
          return checkItem(t.getAttribute('data-k'));
        }
        if (kind === 'fill') { var all = root.querySelectorAll('input[data-in="fill"]'), k2 = Array.prototype.indexOf.call(all, t); if (k2 >= 0 && k2 < all.length - 1) all[k2 + 1].focus(); else { var nb = root.querySelector('[data-a="next"], [data-a="hw-submit"]'); if (nb) nb.focus(); } }
        return;
      }
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (/^[1-9]$/.test(e.key)) {
        var open = root.querySelector('.l2-item[data-open] .l2-opts');
        if (open) { var bs = open.querySelectorAll('.l2-opt'), b = bs[Number(e.key) - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
        return;
      }
      if (e.key === 'Enter' && t.classList && t.classList.contains('l2-h')) return;   // гарчиг дээр Enter: алхам алгасахгүй (e1 M16)
      if (e.key === 'Enter' && tag !== 'button' && tag !== 'a' && tag !== 'summary') {
        var nx = root.querySelector('[data-a="next"]'); if (nx) { e.preventDefault(); nx.click(); }
      }
    }

    /* =============== Чиглүүлэлт =============== */
    function nav(route) { player.stop(); srStop(); if (opts.onNav) opts.onNav(route); else show(root, route); }
    function show(el, route) {
      route = String(route || '').replace(/^#/, '');
      var m;
      if (!route) return home(el);
      if (route === 'review') return review(el);
      if ((m = /^(u\d+_\d+)\/hw$/.exec(route))) return homework(el, m[1]);
      if ((m = /^(u\d+_\d+)\/end$/.exec(route))) return finalScreen(el, m[1]);
      if ((m = /^(u\d+_\d+)(?:\/(s\d+|kbd))?$/.exec(route))) return lesson(el, m[1], m[2]);
      return home(el);
    }

    var E = {
      ready: ready, show: show, home: home, lesson: lesson, homework: homework, review: review, finalScreen: finalScreen,
      isOpen: isOpen, lockReason: lockReason, nextUp: nextUp, srsDue: srsDue, push: push, pull: pull, flushOutbox: flushOutbox, sync: function () { return sync(); },
      synced: function () { return ready.then(function () { return syncing; }); },
      state: function () { return P; }, view: function () { return R; }, ev: ev, player: player, recdb: recdb, stop: function () { player.stop(); srStop(); },
      paid: paid, storageOk: function () { return !storageBad; },
      reset: function () { st.del('prog'); P = { pos: {}, done: {}, hw: {}, self: {}, prep: {}, srs: {}, hwDraft: {}, outbox: [], ev: [], srv: { unlocked: [] } }; srvPaid = false; },
      T: T
    };
    return E;
  }

  global.ZTTL2 = { create: create, util: U, version: '1.1' };
})(window);
