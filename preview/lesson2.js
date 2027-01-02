/* ux1_v1 */
/* core4 (2026-12-06): суралцагчид «Хичээл N», «N-р шалгалт», «Бүлэг N: нэр» (A/Б/В/Г/Д код дотооддоо). */
function ztC4Lab(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р шалгалт'; if (m.kind === 'try' || m.code === '\u2605') return 'Туршилтын хичээл'; return m.no ? 'Хичээл ' + m.no : String(m.code || ''); }
function ztC4Ref(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р'; if (m.kind === 'try' || m.code === '\u2605') return 'туршилтын'; return (m.kind === 'review' || /(?:^|_)u\d+_\d+$/.test(m.id || '')) ? ztU7Ref(m) : m.no ? m.no + '-р' : String(m.code || ''); }   // fix10
function ztC4Short(m) { var r = /(?:^|_)u(\d+)_(\d+)$/.exec((m && m.id) || ''), d = /(?:^|_)d(\d)$/.exec((m && m.id) || ''); if (m && m.kind !== 'exam' && r) return r[1] + '.' + r[2]; if (m && m.kind === 'review' && d) return 'Д' + d[1]; return m && m.no && m.kind !== 'exam' ? String(m.no) : ztC4Lab(m); }   // fix10: «2.1» = Бүлэг 2, 1-р хичээл
function ztU7(m) { if (!m) return ''; if (m.kind === 'try') return 'Туршилтын хичээл'; if (m.kind === 'exam') return m.title || ''; if (m.kind === 'review') return 'Бүлэг ' + m.unit + ', давтлагын хичээл'; var r = /(?:^|_)u(\d+)_(\d+)$/.exec(m.id || ''); return r ? 'Бүлэг ' + r[1] + ', ' + r[2] + '-р хичээл' : 'Бүлэг ' + m.unit; }   // site7: «Бүлэг U, N-р хичээл»
function ztU7Ref(m) { if (!m) return ''; if (m.kind === 'try' || m.kind === 'exam') return ztC4Ref(m); return m.kind === 'review' ? 'Бүлэг ' + m.unit + ', давтлагын' : ztU7(m).replace(/ хичээл$/, ''); }   // site7
function ztC4Unit(m) { return m && m.unit != null ? 'Бүлэг ' + m.unit + (m.unitName ? ': ' + m.unitName : '') : ''; }
function ztC4Tag(m) { return m && m.kind === 'review' ? 'Давтлага' : ''; }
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
 *   E.progress(el) («Миний ахиц», #progress); E.weeklyTest(el) (7 хоногийн шалгалт, #test); E.assess() → ахицын тооцоо; E.importAssess(data)
 *   Хэмжсэн үнэлгээ: асуулт бүрийн эхний хариулт + хиймэл оюуны ярих оноо → «Хичээлийн дүн» (result алхам), түвшин, радар (review/assessment_design.md).
 *   opts.aiDaily: нэг өдөрт хичээлийн ярих ээлжийг хиймэл оюунаар шалгуулах дээд тоо (анхдагч: төлөөгүй 3, төлсөн 20; speak.gs-ийн 5/30 хязгаараас гэрийн даалгаварт үлдээнэ).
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
    s = s.replace(/([a-z])\s*-\s*([a-z])/gi, '$1 $2');   /* fix10 4n: fifty-three = fifty three */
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
  /* fix4 E: товчлолыг үг бүрээр задлах — 'd, 's хоёрдмол утгатай тул хувилбар бүрийг үүсгэнэ */
  function uxTok(w) {
    var m;
    if (w === "can't" || w === 'cannot') return ['cannot', 'can not'];
    if (w === "won't") return ['will not']; if (w === "shan't") return ['shall not']; if (w === "i'm") return ['i am'];
    if ((m = /^(\w+)n't$/.exec(w))) return [m[1] + ' not'];
    if ((m = /^(\w+)'re$/.exec(w))) return [m[1] + ' are'];
    if ((m = /^(\w+)'ve$/.exec(w))) return [m[1] + ' have'];
    if ((m = /^(\w+)'ll$/.exec(w))) return [m[1] + ' will'];
    if ((m = /^(i|you|we|they|he|she|it|there|that|who)'d$/.exec(w))) return [m[1] + ' would', m[1] + ' had'];
    if ((m = /^(he|she|it|there|that|what|who|where|here|how)'s$/.exec(w))) return [m[1] + ' is', m[1] + ' has'];
    if (w === "let's") return ['let us'];
    return [w];
  }
  function uxContr(s) {
    var out = [''];
    String(s || '').split(' ').forEach(function (w) {
      var alts = uxTok(w), nx = [];
      out.forEach(function (x) { alts.forEach(function (a) { if (nx.length < 32) nx.push(x ? x + ' ' + a : a); }); });
      out = nx;
    });
    return out;
  }
  function typedOk(val, answers, cs, strict) {
    if (hasCyr(val)) return 'cyr';
    // Тоо, үнэ: 3000 = 3,000 = 3 000 = 3.000 = 3000₮ = 3000 tugriks (u3_ux S4, u3_engine_needs 7)
    if ((answers || []).length && answers.every(function (a) { return /^[\d ,.]+$/.test(String(a)); })) {
      var nv = String(val == null ? '' : val).toLowerCase().replace(/₮|\btugriks?\b/g, '').replace(/[\s,.]/g, '');
      if (/^\d+$/.test(nv)) return answers.some(function (a) { return String(a).replace(/[\s,.]/g, '') === nv; });
    }
    var v = normTyped(val, cs);
    if (!v) return false;
    var list = (answers || []).map(function (a) { return normTyped(a, cs); });
    if (list.some(function (a) { return a === v; })) return true;
    if (strict || cs) return false;   // case: true — том, жижиг үсгийг шалгаж буй даалгавар
    var lv = looseApos(v);
    if (list.some(function (a) { return looseApos(a) === lv; })) return 'apos';
    var uxCv = uxContr(v); if (list.some(function (a) { return uxContr(a).some(function (x) { return uxCv.indexOf(x) >= 0; }); })) return true;   /* fix4 E */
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
  var NW1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),
    NW10 = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
  function numWords(n) {   /* fix10 4l: 0–999 */
    if (n < 20) return NW1[n];
    if (n < 100) return NW10[Math.floor(n / 10)] + (n % 10 ? ' ' + NW1[n % 10] : '');
    return NW1[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '');
  }
  function needNorm(t) {
    t = ' ' + String(t || '').toLowerCase().replace(/[’‘`]/g, "'") + ' ';
    CONTR.forEach(function (c) { t = t.replace(c[0], c[1]); });
    // Яриа таних хэрэгсэл «at», «dot»-ыг @, . болгодог: буцааж үг болгоно (u2_elt M2, u2_ux M7)
    t = t.replace(/@/g, ' at ').replace(/([a-z0-9])\.(?=[a-z0-9])/g, '$1 dot ');
    t = t.replace(/\b\d{1,3}\b/g, function (d) { return ' ' + numWords(Number(d)) + ' '; });   /* fix10 4l: 13 → thirteen */
    return ' ' + t.replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }
  // need: [["i am"], ["fine","not bad"]] → { ok, hit: [bool...] }
  function needArr(n) { return Array.isArray(n) ? n : []; }   // 12-30: need заримдаа тоо (2) байдаг
  function needCheck(heard, need) {
    var h = needNorm(heard);
    var hit = needArr(need).map(function (g) { return g.some(function (p) { return h.indexOf(' ' + needNorm(p).trim() + ' ') >= 0; }); });
    return { ok: hit.length > 0 && hit.every(Boolean), hit: hit };
  }
  function needText(need) { return needArr(need).map(function (g) { return g.join(' / '); }); }
  /* Суралцагчид харуулах хэлбэр (e2 Ч7): «i am» → «I'm…», «my name is» → «My name's…», эхний үсэг том */
  var NEED_SHOW = { 'i am': "I'm…", 'my name is': "My name's…", 'yes i am': "Yes, I am.", 'no i am not': "No, I'm not.", 'and you': 'And you?', 'this is': 'This is…',
    'he is': "He's…", 'she is': "She's…", 'from': "I'm from…", 'nice to meet you': 'Nice to meet you!', 'hello': 'Hello', 'hi': 'Hi' };
  function needShow(need, show) {
    if (Array.isArray(show) && show.length === needArr(need).length) return show.map(String);
    return needArr(need).map(function (g) {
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
  // fix10 4c: хүйсээр англи дуу сонгох (нэрээр нь таних; олдохгүй бол null)
  function ttsGenderVoice(vs, g) {
    var M = /\b(male|david|mark|george|james|daniel|arthur|guy|ryan|thomas|oliver|alex|fred|aaron|rishi|gordon|lee|liam|eric|christopher|andrew|brian|roger|william|davis|tony|jason)\b/i,
      F = /\b(female|zira|hazel|susan|samantha|karen|moira|tessa|serena|kate|libby|sonia|jenny|aria|emma|natasha|catherine|martha|fiona|victoria|allison|ava|nicky|michelle|sara|clara|maisie|google us english)\b/i;
    var re = g === 'M' ? M : F, en = [], i;
    for (i = 0; i < (vs || []).length; i++) if (/^en/i.test(vs[i].lang || '')) en.push(vs[i]);
    for (i = 0; i < en.length; i++) if (en[i].lang === 'en-GB' && re.test(en[i].name) && !(g === 'M' ? /female/i : /\bmale\b/i).test(en[i].name)) return en[i];
    for (i = 0; i < en.length; i++) if (re.test(en[i].name) && !(g === 'M' ? /female/i : /\bmale\b/i).test(en[i].name)) return en[i];
    return null;
  }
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
        if (opt.gender) v = ttsGenderVoice(voices, opt.gender);   // fix10 4c
        if (!v) for (var i = 0; i < voices.length; i++) if (voices[i].lang === 'en-GB') { v = voices[i]; break; }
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
          u.onend = go;
          u.onerror = function (ev) { if (ev && ev.error === 'not-allowed' && opt.blocked && k === 1 && !fired) { fired = true; clearTimeout(wd); keep = []; opt.blocked(); return; } go(); };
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
    var ra = this.alias && this.alias[id]; if (ra && this.have && this.have[ra] && !this.missing[ra]) return true;   // fix10 4d
    if (this.have) return !!this.have[id];
    return this.probe;
  };
  Player.prototype.url = function (id) { var ra = this.alias && this.alias[id]; if (ra && this.have && this.have[ra] && !this.missing[ra]) id = ra; return this.base + id + '.mp3'; };   // fix10 4d
  Player.prototype.idle = function () { return !this.busy && !this.seqOn; };
  // strict (шалгалт): mp3 байхгүй/ачаалагдахгүй бол хөтчийн дуу биш, onMiss дуудна (шалгалтын дуу бол хариултын түлхүүр)
  Player.prototype.miss = function (o, end) { try { if (this.onMiss) this.onMiss(o); } catch (e) {} if (end) end(); };
  Player.prototype.stop = function () {
    this.tok++; this.busy = false; this.seqOn = false;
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
    var tok = self.tok, done = function () { if (tok === self.tok) self.busy = false; if (tok === self.tok && end) end(); };
    self.busy = true; self.lastDur = 0;
    var slowMode = self.speed === 'slow', slowReq = o.rate === 'slow';
    var entry = o.entry || {};
    var text = entry.say || o.say || plain(o.en || '');
    var rate = o.rate === 'fast' ? 1.0 : slowReq ? 0.65 : 0.85;
    if (slowMode) rate = Math.max(0.5, rate * 0.75);
    var tts = function () { if (tok !== self.tok) return; self.say(text, { rate: rate, pitch: o.pitch, gender: o.gender, end: done, blocked: self.onBlocked ? function () { if (tok === self.tok) { self.busy = false; self.seqOn = false; self.onBlocked(function () { self.play(o, end); }); } } : null }); };
    var id = o.aid, pr = 1;
    if (id && (slowMode || slowReq) && entry.slow && self.hasFile(id + '.slow')) id = id + '.slow';
    else if (id && slowMode) pr = 0.75;   // 2027-01-02 эзэн «удаан хэлж байгаа нь тэнэг»: «slow» мөрийн mp3 аль хэдийн удаан бичигдсэн тул дахин удаашруулахгүй
    if (!id || !self.hasFile(id)) return self.strict ? self.miss(o, done) : tts();
    try {
      var a = self.audio(), failed = false;
      var fail = function (e) {
        if (failed || tok !== self.tok) return;             // өөр дуу эхэлсэн (AbortError): алдаа биш
        failed = true;
        if (e && e.name === 'NotAllowedError' && self.onBlocked) {   // iOS: хэрэглэгч дарж байж тоглоно
          self.busy = false; self.seqOn = false;   // §26: хаагдсан дуу «завгүй» биш
          self.onBlocked(function () { self.play(o, end); });
          return;
        }
        if (self.strict) return self.miss(o, done);   // шалгалт: хөтчийн дуугаар орлуулахгүй
        tts();
      };
      a.onended = function () { self.lastDur = a.duration || 0; done(); }; a.onerror = function () { fail({ name: 'MediaError' }); };
      try { a.pause(); } catch (e0) {}
      a.src = self.url(id);
      try { a.load(); } catch (e1) {}   /* fix11 ios load */
      setRate(a, pr);
      var p = a.play();
      if (p && p.then) p.then(null, fail);
    } catch (e) { tts(); }
  };
  // list: [{o, pause(сек)}]; onLine(i) — тоглож буй мөрийг тодруулах
  Player.prototype.seq = function (list, onLine, end) {
    var self = this, i = 0; self.stop(); var tok = self.tok; self.seqOn = true;
    var step = function () {
      if (tok !== self.tok) return;
      if (i >= list.length) { self.seqOn = false; if (onLine) onLine(-1); if (end) end(); return; }
      var it = list[i], k = i; i++;
      var go = function () {
        if (tok !== self.tok) return;
        if (onLine) onLine(k);
        self.play(it.o, function () { self.seqOn = true; self.timer = setTimeout(step, 350); });
        tok = self.tok; self.seqOn = true;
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
    if ((m = /^emo:(.+)$/.exec(name))) return '<span class="l2-pic l2-emo">' + esc(m[1]) + '</span>';
    if ((m = /^clock:(\d{1,2}:\d{2})$/.exec(name))) return '<span class="l2-pic">' + clockSvg(m[1]) + '</span>';
    if (EMOJI[name]) return '<span class="l2-pic l2-emo" role="img" aria-label="' + esc(name) + '">' + EMOJI[name] + '</span>';
    if (/^(a2|b1|b2)_/.test(name) && (!imgs || !imgs[name])) return '<span class="l2-pic l2-noimg" role="img" aria-label="Зураг байхгүй"><svg viewBox="0 0 48 36" width="72" height="54" aria-hidden="true"><rect x="1" y="1" width="46" height="34" rx="6" fill="#EEF2F8" stroke="#C9D6F2"/><circle cx="15" cy="13" r="4" fill="#C9D6F2"/><path d="M6 30l11-11 8 8 6-6 11 9z" fill="#C9D6F2"/></svg></span>';   // a2_site v1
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

/* ================= Хэмжсэн үнэлгээ (цэвэр функц; review/assessment_design.md v1.3) =================
 * Чадвар: 0 сонсох, 1 шинэ үг, 2 дүрэм, 3 дуудлага, 4 ярих. Нэг хичээл/шалгалтын дүн (rec):
 *   { sk: [[c,n],[c,n],[c,n],[c,n],[sum,k]], pa: [sum,k], sp: [алгассан 4 тоо], ss, ms: { stepId: [5 тоо] } }
 *   c/n — эхний оролдлогоор зөв / нийт асуулт (алгассан асуулт n-д орно, зөвд орохгүй); ярих: хиймэл оюуны онооны нийлбэр / тоо;
 *   pa — хиймэл оюуны дуудлагын оноо. Хиймэл оюуны нэг оноо = 3 асуулт (дуудлагад асуулттай холино, асуултыг хэзээ ч дардаггүй).
 *   Нийт дүн (ov) = зөвхөн асуултын эхний оролдлогын хувь (хиймэл оюуны оноо орохгүй; ярихыг тусад нь харуулна).
 */
(function (global) {
  'use strict';
  var U = global.ZTTL2_UTIL, esc = U.esc;
  var SK = ['listening', 'vocabulary', 'grammar', 'pronunciation', 'speaking'];
  var SKN = ['Сонсох', 'Шинэ үг', 'Дүрэм', 'Дуудлага', 'Ярих'];
  var SKG = ['сонсох', 'шинэ үгийн', 'дүрмийн', 'дуудлагын', 'ярих'];          // «… асуулт»
  // Сургалтын түвшин (plan_v3 §13.1): бүх түвшин 56 хичээлтэй. Бүлэг 0–12 нь Түвшин 1. CEFR тэмдэглэгээг суралцагчид харуулахгүй (as_elt C3).
  var LEVELS = [{ b: 'A1', no: 1, name: 'Анхан', n: 56 }, { b: 'A2', no: 2, name: 'Суурь', n: 56 }, { b: 'B1', no: 3, name: 'Дунд-өмнөх', n: 56 }];
  var TEST_DAYS = 7, TEST_SEC = 600, TEST_QUOTA = [3, 3, 3, 3], TEST_N = 12, TEST_MIN_POOL = 24, PCT_N = 5, WEAK_N = 3, AI_W = 3;
  var SS_TXT = {
    none: 'та хиймэл оюун шалгах ярих хэсэгт бичлэг хийгээгүй байна',
    nomic: 'та микрофонгүйгээр хийсэн тул ярих чадварын дүн гараагүй',
    noauth: 'Нэвтэрвэл хиймэл оюун бичлэгийг тань шалгаж, ярих чадварын дүн гарна',
    limit: 'өнөөдөр хиймэл оюунаар шалгуулах боломж дууссан. Маргааш дахин бичлэг хийгээрэй',
    q: 'хиймэл оюун шалгаж байна, хариу удахгүй гарна',
    err: 'хиймэл оюун бичлэгийг шалгаж чадсангүй'
  };
  var BANDS = [[80, 'Сайн'], [50, 'Дунд'], [0, 'Анхаарах']];
  function band(p) { if (p == null) return ''; for (var i = 0; i < BANDS.length; i++) if (p >= BANDS[i][0]) return BANDS[i][1]; return BANDS[2][1]; }

  function emptySk() { return [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]; }
  function ansOf(r, i) { var x = r.sk[i] || [0, 0], s = i < 4 && r.sp ? r.sp[i] || 0 : 0; return [x[0], Math.max(0, x[1] - s)]; }   /* REP4: алгассан нь хуваарьт орохгүй */
  function partOf(r) {   /* REP4: хариулсан < 50% → «Дутуу» */
    if (!r || !r.sk || !r.sp) return false; var n = 0, s = 0;
    for (var i = 0; i < 4; i++) { n += (r.sk[i] || [0, 0])[1]; s += r.sp[i] || 0; }
    return n >= 4 && (n - s) * 2 < n;
  }
  function itemPct(x) { return x && x[1] ? Math.round(100 * x[0] / x[1]) : null; }
  // Чадварын хувь. Дуудлага: асуулт + хиймэл оюуны оноо (нэг оноо = 3 асуулт). Ярих: хиймэл оюуны дундаж.
  function pct(r, i) {
    if (!r || !r.sk) return null;
    var x = i < 4 ? ansOf(r, i) : r.sk[i] || [0, 0];
    if (i === 4) return x[1] ? Math.round(x[0] / x[1]) : null;
    if (i === 3) {
      var k = r.pa && r.pa[1] ? r.pa[1] : 0;
      if (!x[1] && !k) return null;
      return Math.round((100 * x[0] + AI_W * (k ? r.pa[0] : 0)) / (x[1] + AI_W * k));
    }
    return itemPct(x);
  }
  function pcts(r) { return SK.map(function (_, i) { return pct(r, i); }); }
  // Нотолгооны хэмжээ: асуултын тоо, хиймэл оюуны оноо бүр 3 асуулттай тэнцүү
  function evN(r, i) {
    if (!r || !r.sk) return 0;
    var x = i < 4 ? ansOf(r, i) : r.sk[i] || [0, 0], k = i === 3 && r.pa ? r.pa[1] || 0 : 0;
    return i === 4 ? AI_W * x[1] : x[1] + AI_W * k;
  }
  function aiIn(r, i) { return !!(r && r.sk && (i === 4 ? r.sk[4][1] : i === 3 && r.pa && r.pa[1])); }
  // Харуулах хэлбэр: 5-аас цөөн асуулттай бол үнэлгээний түвшин («Сайн», «Дунд», «Анхаарах»), бусад үед хувь.
  function show(r, i) {
    var p = pct(r, i); if (p == null) return null;
    var n = evN(r, i);
    return { p: p, n: n, exact: n >= PCT_N, t: n >= PCT_N ? p + '%' : band(p), ai: aiIn(r, i) };
  }
  // Нийт дүн: зөвхөн асуулт (сонсох, шинэ үг, дүрэм, дуудлага). Жин = асуултын тоо (6 хүртэл).
  function overall(r) {
    if (!r || !r.sk || partOf(r)) return null;
    var s = 0, w = 0;
    for (var i = 0; i < 4; i++) { var x = ansOf(r, i); if (!x[1]) continue; var k = Math.min(6, x[1]); s += k * 100 * x[0] / x[1]; w += k; }
    return w ? Math.round(s / w) : null;
  }
  // Илүү анхаарах чадвар: 80%-иас доош, асуулт 3-аас цөөнгүй (хиймэл оюуны ярих оноо 2-оос цөөнгүй). Хамгийн бага нь эхэндээ.
  function weakest(r) {
    if (!r || !r.sk) return [];
    return SK.map(function (_, i) {
      var p = pct(r, i), x = r.sk[i] || [0, 0], k = i === 3 && r.pa ? r.pa[1] || 0 : 0;
      var ok = i === 4 ? x[1] >= 2 : x[1] + k >= WEAK_N;
      return { i: i, p: p, ok: ok };
    }).filter(function (x) { return x.p != null && x.p < 80 && x.ok; }).sort(function (a, b) { return a.p - b.p || a.i - b.i; });
  }
  var SS_ORDER = ['ok', 'q', 'limit', 'noauth', 'err', 'nomic', 'none'];
  /* att: { it: { key: [ok, si, sid, rv[]] }, sp: { key: { st, sc, fl, pr } } }; units: { sid: [4 тоо] } — алхам бүрийн дүнтэй асуултын тоо.
     units өгвөл хариулаагүй (алгассан) асуулт тухайн чадварын n-д орж, зөвд тооцогдохгүй, sp-д тоологдоно (as_elt I4). */
  function fromAtt(att, units) {
    var r = { sk: emptySk(), pa: [0, 0], sp: [0, 0, 0, 0], ss: 'none', ms: {} };
    att = att || {};
    var seen = {};
    Object.keys(att.it || {}).forEach(function (k) {
      var x = att.it[k], si = x[1]; if (!(si >= 0 && si < 4)) return;
      r.sk[si][1]++; if (x[0]) r.sk[si][0]++;
      else { var m = r.ms[x[2]] || (r.ms[x[2]] = [0, 0, 0, 0, 0]); m[si]++; }
      var s = seen[x[2]] || (seen[x[2]] = [0, 0, 0, 0]); s[si]++;
    });
    Object.keys(units || {}).forEach(function (sid) {
      for (var si = 0; si < 4; si++) {
        var miss = (units[sid][si] || 0) - (seen[sid] ? seen[sid][si] : 0);
        r.stN = r.stN || {}; r.stN[sid] = (r.stN[sid] || 0) + (units[sid][si] || 0);
        if (miss > 0) { r.spS = r.spS || {}; r.spS[sid] = (r.spS[sid] || 0) + miss; }
        if (miss > 0) { r.sk[si][1] += miss; r.sp[si] += miss; var m = r.ms[sid] || (r.ms[sid] = [0, 0, 0, 0, 0]); m[si] += miss; }
      }
    });
    var best = 'none';
    Object.keys(att.sp || {}).forEach(function (k) {
      var x = att.sp[k] || {};
      if (x.st === 'ok' && x.sc > 0) {
        r.sk[4][0] += x.sc; r.sk[4][1]++;
        if (typeof x.pr === 'number' && x.pr >= 0) { r.pa[0] += x.pr; r.pa[1]++; }
      }
      var st = x.st === 'ok' && !(x.sc > 0) ? 'err' : x.st === 'wait' ? 'q' : x.st;
      if (SS_ORDER.indexOf(st) >= 0 && SS_ORDER.indexOf(st) < SS_ORDER.indexOf(best)) best = st;
    });
    r.ss = best;
    r.ov = overall(r);
    return r;
  }
  function skipped(r) { return r && r.sp ? r.sp.reduce(function (a, b) { return a + (b || 0); }, 0) : 0; }
  // Сүүлийн 10 хичээл + сүүлийн 3 шалгалт (дутуу өгсөн шалгалтыг тооцохгүй): чадвар бүрийн одоогийн тооцоо. Жингүй нийлбэр.
  function profile(res, tests) {
    var acc = { sk: emptySk(), pa: [0, 0] };
    var add = function (r) {
      if (!r || !r.sk) return;
      for (var i = 0; i < 5; i++) { acc.sk[i][0] += (r.sk[i][0] || 0); acc.sk[i][1] += Math.max(0, (r.sk[i][1] || 0) - (i < 4 && r.sp ? r.sp[i] || 0 : 0)); }
      if (r.pa) { acc.pa[0] += (r.pa[0] || 0); acc.pa[1] += (r.pa[1] || 0); }
    };
    var ls = Object.keys(res || {}).map(function (k) { return res[k]; }).filter(function (r) { return r && r.sk; }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); }).slice(0, 10);
    ls.forEach(add);
    countable(tests).slice(-3).forEach(add);
    var p = pcts(acc);
    return { acc: acc, p: p, n: SK.map(function (_, i) { return evN(acc, i); }), avg: overall(acc), any: p.some(function (x) { return x != null; }) };
  }
  function countable(tests) { return (tests || []).filter(function (t) { return t && t.sk && !t.part; }); }
  function mean(a) { var v = a.filter(function (x) { return x != null; }); return v.length ? Math.round(v.reduce(function (s, x) { return s + x; }, 0) / v.length) : null; }
  function unitOf(lid) { return Number((/^u(\d+)_/.exec(lid) || [])[1]) || 0; }
  function levelIx(lid) { var u = unitOf(lid); return u <= 12 ? 0 : u <= 24 ? 1 : 2; }
  /* Ахиц: хоёр тусдаа шударга тоо (as_elt C3).
     p — хамрах хүрээ: тухайн түвшний дуусгасан хичээл / 56 (шалгалт үүнийг хэзээ ч бууруулахгүй).
     acc — дундаж зөв хариулт: тухайн түвшний хичээлүүдийн эхний оролдлогын асуултын хувь (алгассан асуулт зөвд орохгүй). */
  function level(res, tests, done) {
    var ids = {}; Object.keys(done || {}).forEach(function (k) { if (done[k]) ids[k] = 1; }); Object.keys(res || {}).forEach(function (k) { ids[k] = 1; });
    var list = Object.keys(ids), li = 0;
    list.forEach(function (k) { li = Math.max(li, levelIx(k)); });
    var nDone = 0, c = 0, n = 0;
    list.forEach(function (k) {
      if (levelIx(k) !== li) return;
      nDone++;
      var r = res && res[k]; if (!r || !r.sk) return;
      for (var i = 0; i < 4; i++) { c += r.sk[i][0] || 0; n += r.sk[i][1] || 0; }
    });
    var L = LEVELS[li], p = Math.min(100, 100 * nDone / L.n);
    return { i: li, b: L.b, no: L.no, name: L.name, p: Math.round(p * 10) / 10, pi: Math.floor(p), done: nDone, of: L.n, acc: n ? Math.round(100 * c / n) : null, accN: n, next: LEVELS[li + 1] || null };
  }
  // Тасралтгүй өдөр (plan §10.2): долоо хоногт (Да–Ня) 2 хүртэл өдөр алгасахад тасрахгүй. Өнөөдөр хичээллээгүй бол өчигдрөөс тоолно.
  function week(d) { return Math.floor((d + 3) / 7); }
  function streak(days, today) {
    var keys = Object.keys(days || {}).map(Number).filter(function (d) { return days[d]; });
    if (!keys.length) return 0;
    var min = Math.min.apply(null, keys), d = days[today] ? today : today - 1, n = 0, miss = {};
    for (; d >= min; d--) {
      if (days[d]) n++;
      else { var w = week(d); miss[w] = (miss[w] || 0) + 1; if (miss[w] > 2) break; }
    }
    return n;
  }
  function dateMn(day, short) {
    var x = new Date(day * 864e5), m = x.getUTCMonth() + 1, d = x.getUTCDate();
    return short ? (m < 10 ? '0' : '') + m + '.' + (d < 10 ? '0' : '') + d : m + '-р сарын ' + d;   // богино: «11.17» (сар.өдөр, монгол журмаар)
  }
  var WD = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
  function wday(day) { return WD[new Date(day * 864e5).getUTCDay()]; }
  function monday(day) { return day - ((new Date(day * 864e5).getUTCDay() + 6) % 7); }

  /* ---------- 7 хоногийн шалгалтын асуулт сонгох (as_elt I6: тэнцвэртэй түүвэр) ----------
     pool: [{ lid, it }]. Чадвар бүрээс 3 (сонсох, шинэ үг, дүрэм, дуудлага): дууссан хичээлүүдээс ээлжлэн (нэг хичээлээс нэг, дараа нь дахиад),
     өмнөх 2 шалгалтад гараагүй асуулт эхэндээ, нэг зорилттой (obj) асуултаас нэг л. Дутвал бусад чадвараас мөн ээлжлэн нөхнө. Нийт 12 + ярих 1. */
  function genTest(pool, o) {
    o = o || {};
    var used = o.used || {}, seed = o.seed || 'x', N = o.n || TEST_N, objs = {}, taken = {};
    var by = [[], [], [], [], []];
    pool.forEach(function (x) { var i = SK.indexOf(x.it.skill); if (i >= 0) by[i].push(x); });
    var free = function (x) { return !taken[x.it.id] && !(x.it.obj && objs[x.it.obj]); };
    var take = function (x) { taken[x.it.id] = 1; if (x.it.obj) objs[x.it.obj] = 1; return x; };
    // Хичээл бүрийн асуултыг холиод (ашиглаагүй нь эхэнд) хичээлээр ээлжилнэ
    var robin = function (list, tag) {
      var g = {}, lids = [];
      U.seedShuffle(list, seed + '|' + tag).forEach(function (x) { if (!g[x.lid]) { g[x.lid] = []; lids.push(x.lid); } g[x.lid].push(x); });
      lids = U.seedShuffle(lids, seed + '|L' + tag);
      lids.forEach(function (l) { g[l].sort(function (a, b) { return (used[a.it.id] ? 1 : 0) - (used[b.it.id] ? 1 : 0); }); });
      var out = [];
      for (var pass = 0; pass < 2; pass++) {   // эхлээд ашиглаагүй, дараа нь ашигласан
        var more = true, r = 0;
        while (more) {
          more = false;
          lids.forEach(function (l) { var x = g[l][r]; if (x) { more = true; if (!!used[x.it.id] === !!pass) out.push(x); } });
          r++;
        }
      }
      return out;
    };
    var pick = [];
    for (var i = 0; i < 4; i++) {
      var want = TEST_QUOTA[i];
      robin(by[i], i).forEach(function (x) { if (want > 0 && free(x)) { pick.push(take(x)); want--; } });
    }
    robin(by[0].concat(by[1], by[2], by[3]), 9).forEach(function (x) { if (pick.length < N && free(x)) pick.push(take(x)); });
    pick = U.seedShuffle(pick, seed + '|order');
    var sp = robin(by[4], 4)[0];
    if (sp) pick.push(sp);
    return pick.map(function (x) { return { lid: x.lid, id: x.it.id }; });
  }

  /* ---------- SVG (гадны сангүй) ---------- */
  function ringSvg(p, top, sub) {
    var r = 52, c = 2 * Math.PI * r, f = Math.max(0, Math.min(100, p || 0)) / 100;
    return '<svg class="l2-ring" viewBox="0 0 128 128" width="128" height="128" aria-hidden="true" focusable="false">' +
      '<circle cx="64" cy="64" r="' + r + '" class="l2-ring-bg"/>' +
      '<circle cx="64" cy="64" r="' + r + '" class="l2-ring-fg" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 64 64)"/>' +
      '<text x="64" y="60" text-anchor="middle" class="l2-ring-t">' + esc(top) + '</text><text x="64" y="84" text-anchor="middle" class="l2-ring-s">' + esc(sub) + '</text></svg>';
  }
  // 5 тэнхлэгтэй радар. Дүнгүй чадвар: цэг байхгүй, «дүнгүй» гэж бичнэ (0 гэж зурахгүй). labels: тэнхлэг бүрийн бичвэр (хувь эсвэл «Сайн» гэх мэт).
  function radarSvg(vals, id, labels) {
    var cx = 160, cy = 132, R = 92, n = 5, pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
    var lab = function (i) { return vals[i] == null ? 'дүнгүй' : labels && labels[i] ? labels[i] : vals[i] + '%'; };
    var desc = SKN.map(function (s, i) { return s + ': ' + lab(i); }).join(', ');
    var h = '<svg class="l2-radar" viewBox="-44 -4 408 282" role="img" aria-labelledby="' + id + '-t ' + id + '-d" focusable="false">' +
      '<title id="' + id + '-t">Чадварын дүн</title><desc id="' + id + '-d">' + esc(desc) + '</desc><g aria-hidden="true">';
    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      h += '<polygon class="l2-rg" points="' + SKN.map(function (_, i) { return pt(i, k).map(function (z) { return z.toFixed(1); }).join(','); }).join(' ') + '"/>';
    });
    SKN.forEach(function (_, i) { var e = pt(i, 1); h += '<line class="l2-rg" x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '"/>'; });
    var meas = vals.map(function (v) { return v == null ? null : Math.max(0.02, v / 100); });
    if (meas.filter(function (v) { return v != null; }).length >= 3) {
      h += '<polygon class="l2-rv" points="' + meas.map(function (v, i) { return pt(i, v == null ? 0 : v).map(function (z) { return z.toFixed(1); }).join(','); }).join(' ') + '"/>';
    }
    meas.forEach(function (v, i) {
      var q = pt(i, v == null ? 0 : v);
      h += v == null ? '' : '<circle class="l2-rp" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="5"><title>' + esc(SKN[i] + ': ' + lab(i)) + '</title></circle>';
      var L = pt(i, 1.2), anchor = Math.abs(L[0] - cx) < 8 ? 'middle' : L[0] < cx ? 'end' : 'start';
      h += '<text class="l2-rl" x="' + L[0].toFixed(1) + '" y="' + (L[1] + (i === 0 ? -4 : 6)).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(SKN[i]) +
        '<tspan class="l2-rlv" x="' + L[0].toFixed(1) + '" dy="23">' + esc(lab(i)) + '</tspan></text>';
    });
    return h + '</g></svg>';
  }
  /* Цаг хугацааны шугаман график: нэг цуваа (нэг чадварын эсвэл дундаж зөв хариултын %).
     Y тэнхлэг хувиар, доод хязгаар өгөгдлөөс (10-ын үржвэр), огноо «11.17» хэлбэрээр; шалгалтын өдрийн цэг дөрвөлжин. */
  function lineSvg(pts, id, title) {
    var W = 320, H = 190, l = 46, r = 14, t = 14, b = 30;
    var d0 = pts[0].d, d1 = pts[pts.length - 1].d, span = Math.max(1, d1 - d0);
    var lo = Math.max(0, Math.floor((Math.min.apply(null, pts.map(function (p) { return p.v; })) - 10) / 10) * 10); if (lo > 60) lo = 60;
    var X = function (d) { return l + (W - l - r) * (d - d0) / span; }, Y = function (v) { return t + (H - t - b) * (1 - (v - lo) / (100 - lo)); };
    var h = '<svg class="l2-line" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="' + id + '-t ' + id + '-d" focusable="false"><title id="' + id + '-t">' + esc(title || 'Дүнгийн өөрчлөлт') + '</title>' +
      '<desc id="' + id + '-d">' + esc(pts.map(function (p) { return dateMn(p.d) + ': ' + p.v + '%'; }).join(', ')) + '</desc><g aria-hidden="true">';
    [lo, Math.round((lo + 100) / 20) * 10, 100].forEach(function (v) { h += '<line class="l2-rg" x1="' + l + '" x2="' + (W - r) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="l2-ax" x="' + (l - 6) + '" y="' + (Y(v) + 5).toFixed(1) + '" text-anchor="end">' + v + '%</text>'; });
    h += '<polyline class="l2-lv" points="' + pts.map(function (p) { return X(p.d).toFixed(1) + ',' + Y(p.v).toFixed(1); }).join(' ') + '"/>';
    pts.forEach(function (p) {
      var x = X(p.d), y = Y(p.v), tip = '<title>' + esc(dateMn(p.d) + ': ' + p.v + '%' + (p.test ? ' (сорил)' : '')) + '</title>';
      h += p.test ? '<rect class="l2-lp" x="' + (x - 5).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" width="10" height="10">' + tip + '</rect>' : '<circle class="l2-lp" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5">' + tip + '</circle>';
    });
    var ds = [d0]; if (pts.length > 5 && d1 - d0 > 4) ds.push(pts[Math.floor(pts.length / 2)].d); if (d1 !== d0) ds.push(d1);
    ds.forEach(function (d, j) { h += '<text class="l2-ax" x="' + X(d).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (j === 0 ? 'start' : d === d1 ? 'end' : 'middle') + '">' + esc(dateMn(d, true)) + '</text>'; });
    return h + '</g></svg>';
  }

  global.ZTTL2_ASSESS = { SK: SK, SKN: SKN, SKG: SKG, LEVELS: LEVELS, SS_TXT: SS_TXT, TEST_DAYS: TEST_DAYS, TEST_SEC: TEST_SEC, TEST_N: TEST_N, TEST_MIN_POOL: TEST_MIN_POOL, PCT_N: PCT_N, WEAK_N: WEAK_N,
    emptySk: emptySk, pct: pct, pcts: pcts, evN: evN, show: show, band: band, overall: overall, partOf: partOf, weakest: weakest, fromAtt: fromAtt, skipped: skipped, profile: profile, countable: countable,
    mean: mean, level: level, streak: streak, week: week, monday: monday, dateMn: dateMn, wday: wday, genTest: genTest, ringSvg: ringSvg, radarSvg: radarSvg, lineSvg: lineSvg, levelIx: levelIx };
})(window);
/* ================= Хөдөлгүүр ================= */
(function (global) {
  'use strict';
  var U = global.ZTTL2_UTIL, doc = global.document, A = global.ZTTL2_ASSESS;
  var esc = U.esc, fmt = U.fmt, rich = U.rich, plain = U.plain;
  function seeHtml(list) {   // grammar_see v1: «Холбоотой» — өөр хичээл, Дүрмийн сангийн карт руу
    if (!list || !list.length) return '';
    var li = list.map(function (x) {
      var m = /^([lg]):([A-Za-z0-9_-]+)$/.exec(String(x && x.to || '')); if (!m) return '';
      var href = m[1] === 'l' ? 'lesson2.html?l=' + m[2] + '#' + m[2] : 'grammar.html#g=' + m[2];
      return '<li><a class="l2-see-a" href="' + href + '">' + fmt(x.label || (m[1] === 'l' ? m[2] : 'Дүрмийн сан')) + '</a></li>';
    }).join('');
    return li ? '<aside class="l2-see"><h3>Холбоотой: дэлгэрэнгүй үзэх</h3><ul>' + li + '</ul></aside>' : '';
  }
  // Догол мөр ба «- » эхтэй мөрийг жагсаалт болгоно (шалгалтын бичих даалгавар «Юу бичих вэ:», exam2_ux_mn Б13). «\n»-гүй бичвэр өмнөх шигээ нэг <p>.
  function paras(t) {
    var out = '', ul = false;
    String(t || '').split(/\n+/).forEach(function (ln) {
      var li = /^- /.test(ln);
      if (li && !ul) { out += '<ul class="l2-ticks">'; ul = true; } else if (!li && ul) { out += '</ul>'; ul = false; }
      out += li ? '<li>' + fmt(ln.slice(2)) + '</li>' : '<p>' + fmt(ln) + '</p>';
    });
    return out + (ul ? '</ul>' : '');
  }

  var T = {   // суралцагчид харагдах бичвэр (нэг газар)
    next: 'Дараах', back: 'Буцах', prevStep: 'Өмнөх', finish: 'Дуусгах', exit: 'Гарах', listen: 'Сонсох', listenAll: 'Бүгдийг сонсох', stop: 'Зогсоох',
    check: 'Шалгах', meaning: 'Монгол орчуулга', right: 'Зөв!', wrong1: 'Буруу байна. Дахин сонсоод өөр хариултыг сонгоорой.', wrongType: 'Дахин бичээд үзээрэй.', answer: 'Зөв хариулт нь: ',
    nextQ: 'Дараагийн асуултаар үргэлжлүүлээрэй.',
    said: 'Би чангаар хэлсэн', again: 'Дахиад', selfCheck: 'Хариултыг сонсох', shSelf: 'Сонсоод дагаж хэлэх', micSay: 'Дарж ярих', record: 'Бичлэг хийх', sayAgain: 'Дахин хэлэх',
    myRec: 'Бичлэгээ сонсох', model: 'Сонсох', both: 'Харьцуулж сонсох', slowBtn: 'Удаан', speed: 'Дууны хурд',
    stopHere: 'Энд зогсоод маргааш үргэлжлүүлж болно. Таны явц хадгалагдсан.', canDo: 'Чадна', redo: 'Дахиад үзье',
    selfDone: 'Та чангаар хэллээ.', optional: '(хүсвэл нэмээрэй)', example: 'Жишээ харах', otherErrors: 'Бусад алдаа',
    errorsHead: 'Ихэвчлэн гардаг алдаа', notesHead: 'Тайлбар', hint: 'Монгол утга: ', clear: 'Арилгах', relisten: 'Дахин сонсох (удаан)',
    reviewOk: 'Зөв хэлсэн', reviewMiss: 'Мэдээгүй, маргааш дахиад', home: 'Нүүр хуудас', cont: 'Үргэлжлүүлэх',
    netQueued: 'Интернэт тасарсан эсвэл цахим хуудас түр ажиллахгүй байна. Даалгавар тань энэ төхөөрөмжид хадгалагдсан, интернэтэд холбогдоход өөрөө илгээгдэнэ.',
    authQueued: 'Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрмэгц даалгавар тань өөрөө илгээгдэнэ.',
    noStore: 'Энэ хөтөч таны явцыг хадгалж чадахгүй байна (хувийн горим эсвэл санах ой дүүрсэн). Хуудсыг хаавал явц алдагдаж болно.',
    payLater: 'Төлбөрийн хэсэг удахгүй нээгдэнэ. Одоохондоо туршилтын хичээлийг үзэж, түвшингээ мэдээрэй.'
  };
  var TMO = { progress2: 12000, homework: 60000, lesson2: 20000, assess2: 12000, exam2: 60000 };
  // Шалгалтын модуль (exam2.js) lesson2.js-ийн хажууд байна. Хуудсанд script нэмэх шаардлагагүй: хэрэгтэй үед өөрөө ачаална.
  // ?v= — хувилбар солигдоход хөтөч, service worker хуучин файлыг ашиглахгүй (exam2_code N2). exam2.js-ийн ZTTExam2.version-тай хамт өсгөнө.
  var EXAM_V = '1.3', EXAM_MIN = 103;   // 1.3: эцсийн шалгалт ба «Батламж» (review/final_patch.py)
  var EXAM_JS = (function () { try { var s = doc && doc.currentScript && doc.currentScript.src; return (s ? s.replace(/[^\/?#]*([?#].*)?$/, 'exam2.js') : 'exam2.js') + '?v=' + EXAM_V; } catch (e) { return 'exam2.js?v=' + EXAM_V; } })();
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
    var player = new U.Player({ audioBase: opts.audioBase || (/^\/preview\//.test(String((global.location && global.location.pathname) || '')) && !/^\//.test(base) ? '/' : '') + base + 'audio/', say: say, store: st, audioProbe: opts.audioProbe });
    var recdb = new U.RecDB(opts.dbName || 'ztt-l2');
    var getRec = function () { return opts.rec || global.ZTTRec || null; };
    var P = st.get('prog', null) || {};
    ['pos', 'done', 'hw', 'self', 'prep', 'srs', 'hwDraft', 'att', 'res', 'days'].forEach(function (k) { if (!P[k] || typeof P[k] !== 'object') P[k] = {}; });
    if (!Array.isArray(P.outbox)) P.outbox = [];
    ['tests', 'hist'].forEach(function (k) { if (!Array.isArray(P[k])) P[k] = []; });
    if (!P.ai || typeof P.ai !== 'object') P.ai = {};
    if (!Array.isArray(P.ev)) P.ev = [];
    P.ev.forEach(function (e) { if (!e.id) e.id = U.uid(); });
    if (!P.srv) P.srv = { unlocked: [] };
    delete P.srv.paid;                                  // төлбөрийн төлөв зөвхөн сүүлийн pull-аас (санах ойд), localStorage-д үлдээхгүй (e1 M12)
    var INDEX = null, IMGS = null, LESSONS = {}, serverOff = false, pushT = null, pushing = null, pushAgain = false, flushing = null, retryT = null;
    var srvPaid = false, storageBad = false, navSeq = 0, seenPay = {}, syncing = null, assessOff = false, tmr = null;
    var root = null, R = null;
    /* ---------- Давтлага (Д), шалгалт (Ш): engine_hooks §21 ----------
       X — exam2.js-ийн модуль (шалгалтын дэлгэц, цаг, дүн, дахин өгөх). Нээгдэх журам (isOpen, nextUp, нүүрний бичвэр) энд, модульгүйгээр ажиллана.
       P.exams[n] = { att: [оролдлого], passed: t, cur: {эхэлсэн оролдлого}, rv: {сул сэдвийн давтлага} } (exam2.js-ийн тайлбарыг үзнэ үү). */
    var X = null, xLoad = null;
    if (!P.exams || typeof P.exams !== 'object') P.exams = {};
    function examReady() {
      if (X) return Promise.resolve(X);
      if (xLoad) return xLoad;
      xLoad = new Promise(function (res) {
        var att = function () {
          try { var v = String(global.ZTTExam2.version || '0').split('.'); if (Number(v[0]) * 100 + (Number(v[1]) || 0) < EXAM_MIN) throw new Error('old exam2.js'); X = global.ZTTExam2.attach(XAPI); } catch (e) { X = null; }
          if (!X) xLoad = null; res(X);
        };
        if (global.ZTTExam2) return att();
        if (!doc || !doc.head) { xLoad = null; return res(null); }
        var sc = doc.createElement('script'); sc.src = opts.examJs || EXAM_JS; sc.async = true;
        sc.onload = function () { if (global.ZTTExam2) att(); else { xLoad = null; res(null); } };
        sc.onerror = function () { xLoad = null; res(null); };
        doc.head.appendChild(sc);
      });
      return xLoad;
    }
    function xKind(m) { return !!(m && (m.kind === 'exam' || m.kind === 'review')); }
    function noun(m) { return m && m.kind === 'exam' ? 'шалгалт' : 'хичээл'; }
    function exRec(m) { var n = m && m.exam && m.exam.n; return n ? (P.exams[n] || null) : null; }
    function exPassed(m) { var x = exRec(m); return !!(x && x.passed); }
    function exSoon(x) { return !!(x && !x.passed && x.soon && Date.now() - x.soon < 12 * 3600e3); }   // exam2.js «Шалгалт удахгүй нээгдэнэ» харуулсан
    // Шалгалтын дараагийн алхам (нүүр хуудасны гол товч): тэнцээгүй бол эхлээд сул сэдвээ давтана, дараа нь дахин өгнө
    function exNext(m) {
      var x = exRec(m), rm = m.exam && m.exam.review ? meta(m.exam.review) : null;
      if (x && x.cur) return { id: m.id, kind: 'lesson', label: 'Шалгалтаа үргэлжлүүлэх: ' + ztC4Lab(m) + ' · ' + m.title };
      if (exSoon(x) && rm) return { id: rm.id, kind: 'lesson', label: ztC4Ref(rm) + ' хичээлийг давтах' };   // шалгалтын бичлэг бэлэн болоогүй (exam2_ux_mn Ч10)
      var xl = x && x.att && x.att.length ? x.att[x.att.length - 1] : null;
      if (xl && xl.fin && xl.pend && !x.passed) return { id: m.id, kind: 'lesson', label: 'Шалгалтын дүнгээ харах: ' + ztC4Lab(m) + ' · ' + m.title };   // эцсийн шалгалт: серверийн дүн хүлээгдэж байна
      if (x && x.att && x.att.length && !x.passed) {
        if (x.rv && !x.rv.done && (x.rv.steps || []).length && rm) return { id: rm.id, kind: 'lesson', label: 'Сул сэдвээ давтах: ' + ztC4Lab(rm) + ' (' + (x.rv.min || 10) + ' минут орчим)' };
        return { id: m.id, kind: 'lesson', label: 'Шалгалт дахин өгөх: ' + ztC4Lab(m) + ' · ' + m.title };
      }
      return { id: m.id, kind: 'lesson', label: 'Шалгалт өгөх: ' + ztC4Lab(m) + ' · ' + m.title };
    }
    function exSub(m) {
      if (m.kind === 'review') {
        var em = m.review && m.review.exam ? meta(m.review.exam) : null, y = exRec(em);
        return y && y.rv && !y.rv.done && !y.passed && (y.rv.steps || []).length ? 'Сул сэдвийн давтлага таныг хүлээж байна' : '';
      }
      if (m.kind !== 'exam') return '';
      var x = exRec(m);
      if (!x) return '';
      if (x.passed) return '✓ Тэнцсэн';
      if (x.cur) return 'Эхэлсэн шалгалтаа үргэлжлүүлээрэй';
      if (exSoon(x)) return 'Шалгалт удахгүй нээгдэнэ';
      if (x.att && x.att.length && x.att[x.att.length - 1].pend) return 'Дүнг шалгаж байна';
      if (x.att && x.att.length) return x.rv && !x.rv.done && (x.rv.steps || []).length ? 'Сул сэдвээ давтаад дахин өгөөрэй' : 'Дахин өгч болно';
      return '';
    }
    // Сервер: state.ex = { n: { p: тэнцсэн цаг } } (өөр төхөөрөмж, хуучин шалгалтаас шилжүүлсэн, эзэн нээсэн)
    function mergeEx(ex) {
      Object.keys(ex || {}).forEach(function (n) {
        var v = ex[n]; if (!v || !v.p) return;
        var x = P.exams[n] = P.exams[n] || { att: [] };
        if (!x.passed) x.passed = Number(v.p) || Date.now();
        ((INDEX && INDEX.lessons) || []).forEach(function (m) { if (m.kind === 'exam' && m.exam && String(m.exam.n) === String(n) && !m.hidden && !P.done[m.id]) P.done[m.id] = x.passed; });
      });
    }
    function xCached(id) { var L = st.get('xl:' + id, null); return L && L.id === id ? (LESSONS[id] = L) : null; }   // exam2.js бичнэ
    function lvDone() { var o = {}; Object.keys(P.done).forEach(function (k) { var m = meta(k); if (!(m && m.kind === 'exam')) o[k] = P.done[k]; }); return o; }
    function spBox(ro) { return R && R.exam && X ? X.spStore() : ro ? (P.att[R.lid] || { sp: {} }) : attOf(R.lid); }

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
      if (s.ex) mergeEx(s.ex);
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
        return pullAssess().then(function () { return j; });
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
        return pushAssess().then(function () { return j; });
      }).then(function (j) {
        pushing = null;
        if (pushAgain) { pushAgain = false; schedulePush(); }
        return j;
      });
      return pushing;
    }
    // Хуудас нуугдахад (апп солих, таб хаах) хүлээж буй push-ийг шууд илгээнэ (e1 M14)
    if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', function () {
      if (R && R.kind === 'lesson') { if (doc.visibilityState === 'hidden') { tmFlush(); save(); } else R.av = Date.now(); }   // §23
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
      idxP = fetchJson(base + 'index.json', 10000).then(function (ix) { idxP = null; if (ix && Array.isArray(ix.order)) INDEX = ix; return INDEX; })
        .then(function (ix) { if (!ix) return ix; return Promise.all([fetchJson(base + 'a2_index.json', 10000), fetchJson(base + 'levels.json', 10000), fetchJson(base + 'b1_index.json', 10000), fetchJson(base + 'b2_index.json', 10000)]).then(function (a) { if (a[0] && Array.isArray(a[0].order)) ix.a2 = a[0]; if (a[2] && Array.isArray(a[2].order)) ix.b1 = a[2]; if (a[3] && Array.isArray(a[3].order)) ix.b2 = a[3]; if (a[1] && a[1].levels) ix.plan = a[1].levels; return ix; }, function () { return ix; }); });   // a2_site v1: Суурь шат + бүх шатны төлөвлөгөө
      return idxP;
    }
    function setImgs(list) { if (!Array.isArray(list)) return; var h = {}; list.forEach(function (x) { h[String(x).replace(/\.png$/, '')] = 1; }); IMGS = h; }
    var ready = ensureIndex().then(function () {
      return Promise.all([fetchJson(player.base + 'index.json', 6000), opts.imgManifest === false ? null : fetchJson(base + 'img/index.json', 6000)]);
    }).then(function (r) {
      var man = r[0];
      player.setManifest(Array.isArray(man) ? man : (man && man.files) || []);
      setImgs(r[1]);
      // Давтлага/шалгалт нээлттэй эсвэл эхэлсэн шалгалт байгаа үед л модулийг урьдчилан ачаална (сул утсанд илүү ачаалал өгөхгүй, exam2_code N3)
      if (((INDEX && INDEX.lessons) || []).some(function (m) { return xKind(m) && !m.hidden && isOpen(m.id); }) || Object.keys(P.exams).some(function (n) { return P.exams[n] && P.exams[n].cur; })) examReady();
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

    /* b2_site v1 (2026-12-20): Ахисан шат b2_ ids, owner-only preview (review/b2_site_patch.py). */
    /* b1_site v1 (2026-12-13): Дунд шат b1_ ids, owner-only preview (review/b1_site_patch.py). */
    /* a2_site v1: Суурь шат — a2_ id, өөрийн дараалал (INDEX.a2 = lessons2/a2_index.json), шат сонгох LV. open=false үед зөвхөн эзэмшигч. */
    var LV = /^(a1|a2|b1|b2)$/.test(st.get('lv', 'a1')) ? st.get('lv', 'a1') : 'a1';
    function a2Id(id) { return /^a2_/.test(String(id || '')); }
    function a2Owner() {
      try { if (global.localStorage.getItem('ztt_edit')) return true; var me = JSON.parse(global.localStorage.getItem('ztt:me') || 'null'); if (me && String(me.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {}
      return !!(P && P.srv && (P.srv.unlocked || []).indexOf('a2_u20_9') >= 0);   // lv_server v1: зөвхөн эзэмшигчийн жагсаалтад (l2UnlockedFor_); суралцагч A2 нээгдсэний дараа a2_ id авна
    }
    function a2Open() { return !!(INDEX && INDEX.a2 && (a2Owner() || INDEX.a2.open === true)); }
    /* b1_site v1: Дунд шат — b1_ id, өөрийн дараалал (INDEX.b1 = lessons2/b1_index.json). open=false үед зөвхөн эзэмшигч (a2Owner + серверийн b1_ нээлт). */
    function b1Id(id) { return /^b1_/.test(String(id || '')); }
    function b1Owner() { return a2Owner() || !!(P && P.srv && (P.srv.unlocked || []).indexOf('b1_u20_9') >= 0); }   // lv_server v1
    function b1Open() { return !!(INDEX && INDEX.b1 && (b1Owner() || INDEX.b1.open === true)); }
    /* b2_site v1: Ахисан шат — b2_ id, өөрийн дараалал (INDEX.b2 = lessons2/b2_index.json). open=false үед зөвхөн эзэмшигч (a2Owner + серверийн b2_u20_9 тэмдэг). */
    function b2Id(id) { return /^b2_/.test(String(id || '')); }
    function b2Owner() { return a2Owner() || !!(P && P.srv && (P.srv.unlocked || []).indexOf('b2_u20_9') >= 0); }
    function b2Open() { return !!(INDEX && INDEX.b2 && (b2Owner() || INDEX.b2.open === true)); }
    function a2Soon() { return (LV === 'b2' && !b2Open()) || (LV === 'b1' && !b1Open()) || (LV === 'a2' && !a2Open()); }   // шат хаалттай (жагсаалт харагдана)
    function ordOf(id) { return (a2Id(id) ? INDEX && INDEX.a2 && INDEX.a2.order : b1Id(id) ? INDEX && INDEX.b1 && INDEX.b1.order : b2Id(id) ? INDEX && INDEX.b2 && INDEX.b2.order : INDEX && INDEX.order) || []; }
    function order() { return (LV === 'a2' && INDEX && INDEX.a2 ? INDEX.a2.order : LV === 'b1' && b1Open() ? INDEX.b1.order : LV === 'b2' && b2Open() ? INDEX.b2.order : INDEX && INDEX.order) || []; }   // b1_site v1: Дунд шат зөвхөн нээлттэй үед
    function meta(id) { var l = ((INDEX && INDEX.lessons) || []).concat((INDEX && INDEX.a2 && INDEX.a2.lessons) || [], (INDEX && INDEX.b1 && INDEX.b1.lessons) || [], (INDEX && INDEX.b2 && INDEX.b2.lessons) || []); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
    function unitOf(id) { var m = meta(id), u = Number((/^u(\d+)_/.exec(id) || [])[1]) || 0; return Math.max(u, Number(m && m.unit) || 0); }
    function loadLesson(id) {
      if (LESSONS[id]) return Promise.resolve(LESSONS[id]);
      if (isPaidLesson(id)) {   // 2-р бүлгээс хойш: зөвхөн нэвтэрсэн, төлсөн суралцагчид серверээс (e3 C2)
        return call('lesson2', { lid: id }).then(function (j) { if (j && j.ok && j.lesson && j.lesson.id === id) { LESSONS[id] = j.lesson; return j.lesson; } return xCached(id); });
      }
      // Нийтийн файл олдохгүй бол серверээс (Drive, эсвэл нийтийн сайт). Үеийн шилжилтийн үед файл зөөх дараалал хамаагүй болно (engine_hooks §22)
      return fetchJson(base + id + '.json', 15000).then(function (L) {
        if (L && L.id === id) { LESSONS[id] = L; return L; }
        return call('lesson2', { lid: id }).then(function (j) { return j && j.ok && j.lesson && j.lesson.id === id ? (LESSONS[id] = j.lesson) : null; });   // §21 2e-ийн зангуутай давхцахгүй
      });
    }
    function prevOf(id) { var o = ordOf(id), i = o.indexOf(id); return i > 0 ? meta(o[i - 1]) : null; }
    function nextOf(id) { var L0 = LESSONS[id], u = L0 && L0.homework && L0.homework.unlocks; if (u) return meta(u); var o = ordOf(id), i = o.indexOf(id); return i >= 0 && i < o.length - 1 ? meta(o[i + 1]) : null; }
    function hwSent(id) { return !!P.hw[id]; }
    function lessonComplete(id) { var m = meta(id); return !!P.done[id] && (!m || !m.hasHw || hwSent(id)); }
    // Үнэгүй хэсэг = index.json-ийн freeIds (эрт нээлт: 0, 1-р бүлэг; нээлт: 0.1, 0.2, 1А). freeIds-гүй хуучин index: 2-р бүлгээс хойш төлбөртэй (engine_hooks §22)
    function isPaidLesson(id) { var f = INDEX && INDEX.freeIds; return Array.isArray(f) ? f.indexOf(id) < 0 : unitOf(id) >= 2; }
    function payLocked(m) { return !!(m && isPaidLesson(m.id) && !paid()); }
    function payNextText(nx) { return ztC4Ref(nx) + ' хичээлээс төлбөртэй хэсэг эхэлнэ. Гэрийн даалгавраа илгээвэл хиймэл оюун шалгаж, алдааг тань монголоор тайлбарлана.'; }
    function freeCodes() { var f = (INDEX && INDEX.freeIds) || []; return f.map(function (x) { var m = meta(x); return m ? ztC4Lab(m) : ''; }).filter(String).join(', '); }
    function isOpen(id) {
      var m = meta(id);
      if (!m) return false;
      if (m.hidden && m.main) return m.main !== id && isOpen(m.main);   // шалгалтын бусад хувилбар (d1_exam_b): үндсэн хувилбартай адил
      if (a2Id(id)) { if (!a2Open()) return false; if (a2Owner()) return true; }   // a2_site v1: эзэмшигч бүгдийг; нээгдсэний дараа доорх гинж
      if (b1Id(id)) { if (!b1Open()) return false; if (b1Owner()) return true; }   // b1_site v1: Дунд шат ижил журмаар
      if (b2Id(id)) { if (!b2Open()) return false; if (b2Owner()) return true; }   // b2_site v1: Ахисан шат ижил журмаар
      if (isPaidLesson(id) && !paid()) return false;
      if (opts.allOpen) return true;
      if (P.srv.unlocked.indexOf(id) >= 0) return true;
      var p = prevOf(id);
      if (!p) return true;
      if (p.kind === 'exam') return exPassed(p);   // шалгалтын дараах хичээл: зөвхөн тэнцсэн үед (plan §8.5, d1_engine_needs 1)
      return p.hasHw ? hwSent(p.id) : !!P.done[p.id];
    }
    function lockReason(id) {
      if (a2Id(id) && !a2Open()) return OLT['a2.soon'];
      if (b1Id(id) && !b1Open()) return OLT['b1.soon'];
      if (b2Id(id) && !b2Open()) return OLT['b2.soon'];
      if (isPaidLesson(id) && !paid()) return 'Энэ хичээл төлбөртэй хэсэгт багтана';
      var p = prevOf(id); if (!p) return '';
      if (p.kind === 'exam') return ztC4Ref(p) + ' шалгалтад тэнцэхэд нээгдэнэ';   // «Ш1 шалгалтад …» (exam2_ux_mn Б11)
      return p.hasHw ? ztC4Ref(p) + ' хичээлийн гэрийн даалгаврыг илгээхэд нээгдэнэ' : ztC4Ref(p) + ' хичээлийг дуусгахад нээгдэнэ';
    }
    function nextUp() {
      var o = order();
      for (var i = 0; i < o.length; i++) {
        var id = o[i], m = meta(id);
        if (!isOpen(id)) continue;
        if (m.kind === 'exam' && !P.done[id]) return exNext(m);
        if (!P.done[id]) {
          var p = P.pos[id];
          return { id: id, kind: 'lesson', label: p && p.i > 0 ? 'Үргэлжлүүлэх: ' + ztC4Lab(m) + ', ' + (p.i + 1) + '-р алхам' : (i === 0 && !Object.keys(P.done).length ? 'Эхлэх: ' : 'Дараагийн хичээл: ') + ztC4Lab(m) + ' · ' + m.title };
        }
        if (m.hasHw && !hwSent(id)) return { id: id, kind: 'hw', label: 'Гэрийн даалгавар: ' + ztC4Lab(m) + ' · ' + m.title };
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

    /* ---------- Хэмжсэн үнэлгээ: төлөв, синк (action assess2; review/assessment_design.md) ----------
       P.att[lid]  — дуусаагүй оролдлого: { t0, it: { key: [зөв 0/1, чадвар, алхам, rv[]] }, sp: { key: {st, sc, fl, pr, n} } }
       P.res[lid]  — хамгийн сүүлийн дуусгасан оролдлогын дүн: { t, a, ov, sk, pa, ss, ms, go[5] }
       P.tests[]   — 7 хоногийн шалгалт: { id, t, d, ov, sk, pa, ss, ms, nq, items[], lv };  P.testCur — эхэлсэн шалгалт
       P.days{}    — өдөр → 1 хичээл, 2 давтлага, 4 шалгалт;  P.hist[] — { d, p (түвшин %), b, s (чадварын дундаж %) };  P.ai — өдрийн хиймэл оюуны тоо */
    function markDay(bit) {
      var d = today(); P.days[d] = (P.days[d] || 0) | bit;
      var ks = Object.keys(P.days).map(Number).sort(function (a, b) { return a - b; });
      if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(function (k) { delete P.days[k]; });
    }
    function attOf(lid) { return P.att[lid] || (P.att[lid] = { t0: Date.now(), it: {}, sp: {} }); }
    // Хичээлийн идэвхтэй хугацаа (engine_hooks §23): дэлгэц харагдаж байсан хугацааг нэмнэ, нэг удаад 10 минутаас ихгүй.
    // Хичээлийг хэд хэдэн удаа нээж дуусгасан ч нийлбэрээр нь тоолно. P.tm[lid] = { t0: анх нээсэн цаг, act: мс }; lesson_done-д илгээгээд устгана.
    function tmOpen(lid) { if (!P.tm || typeof P.tm !== 'object') P.tm = {}; if (!P.tm[lid]) P.tm[lid] = { t0: Date.now(), act: 0 }; R.av = Date.now(); }
    function tmFlush(lid) {
      if (!R || R.kind !== 'lesson' || !P.tm) return null;
      var x = P.tm[lid || R.lid]; if (!x) return null;
      if (R.av) { x.act += Math.max(0, Math.min(Date.now() - R.av, 600000)); R.av = doc && doc.visibilityState === 'hidden' ? 0 : Date.now(); }
      return x;
    }
    // Асуултын эхний хариултыг нэг удаа тэмдэглэнэ (дахин нээсэн ч, буцаж ирсэн ч өөрчлөгдөхгүй)
    function noteItem(key, it, s) {
      if (!R || R.kind !== 'lesson' || !it || !it.skill || it.k === 'say' || it.k === '_recall') return;
      var si = A.SK.indexOf(it.skill); if (si < 0 || si > 3) return;
      var a = attOf(R.lid), sid = key.split('.')[0];
      if (it.k === 'match') {   // хос бүр нэг асуулт: эхний сонголт зөв бол зөв
        (it.pairs || []).forEach(function (_, p) { var kk = key + '#' + p; if (!a.it[kk]) a.it[kk] = s.t && s.t[p] > 0 ? [0, si, sid, (it.rv || []).slice(0, 3)] : [1, si, sid]; });
        return save();
      }
      if (a.it[key]) return;
      var ok = firstTry(it, s) ? 1 : 0;
      a.it[key] = ok ? [1, si, key.split('.')[0]] : [0, si, key.split('.')[0], (it.rv || []).slice(0, 3)];
      save();
    }
    function assessNow() { return { lv: A.level(P.res, P.tests, lvDone()), pf: A.profile(P.res, P.tests) }; }   // шалгалт хичээлийн тоонд орохгүй (d1_engine_needs 10)
    // Өдөр бүр нэг мөр: p — хамрах хүрээ %, s — дундаж зөв хариулт %, k — чадвар бүрийн хувь (график, чадвар тус бүрээр)
    function snapshot() {
      var x = assessNow(), d = today(), last = P.hist[P.hist.length - 1], row = { d: d, p: x.lv.p, b: x.lv.b, s: x.lv.acc, k: x.pf.p };
      if (last && last.d === d) P.hist[P.hist.length - 1] = row; else P.hist.push(row);
      if (P.hist.length > 200) P.hist = P.hist.slice(-200);
    }
    function dirtyAssess() { P.asDirty = (P.asDirty || 0) + 1; save(); schedulePush(); }
    function mergeAssess(d) {
      if (!d || typeof d !== 'object') return false;
      var ch = false;
      Object.keys(d.res || {}).forEach(function (k) { var a = P.res[k], b = d.res[k]; if (b && Array.isArray(b.sk) && (!a || (b.t || 0) > (a.t || 0))) { P.res[k] = b; ch = true; } });
      var have = {}; P.tests.forEach(function (x, i) { have[x.id] = i + 1; });
      (Array.isArray(d.tests) ? d.tests : []).forEach(function (x) {
        if (!x || !x.id || !Array.isArray(x.sk)) return;
        if (!have[x.id]) { P.tests.push(x); have[x.id] = P.tests.length; ch = true; }
        else if ((x.rv || 0) > (P.tests[have[x.id] - 1].rv || 0)) { P.tests[have[x.id] - 1] = x; ch = true; }   // хиймэл оюуны хоцорсон дүн нэмэгдсэн (as_backend I1)
      });
      P.tests.sort(function (a, b) { return (a.t || 0) - (b.t || 0); }); if (P.tests.length > 60) P.tests = P.tests.slice(-60);
      Object.keys(d.days || {}).forEach(function (k) { var v = (P.days[k] || 0) | (Number(d.days[k]) || 0); if (/^\d+$/.test(k) && v !== (P.days[k] || 0)) { P.days[k] = v; ch = true; } });
      var hd = {}; P.hist.forEach(function (x) { hd[x.d] = x; });
      (Array.isArray(d.hist) ? d.hist : []).forEach(function (x) { if (x && x.d && !hd[x.d]) { hd[x.d] = x; ch = true; } });
      P.hist = Object.keys(hd).map(function (k) { return hd[k]; }).sort(function (a, b) { return a.d - b.d; }).slice(-200);
      return ch;
    }
    function pullAssess() {
      if (!token() || !opts.api || assessOff) return Promise.resolve(null);
      return call('assess2', { get: 1 }).then(function (j) {
        if (j && j.error === 'unknown') assessOff = true;   // сервер шинэчлэгдээгүй: утсан дээр л тооцно
        if (j && j.ok) { mergeAssess(j.data); markSent(j.data); save(); }
        return j;
      });
    }
    /* Утсан дээр тооцсон дүнг интернэт байх үед илгээнэ. Зөвхөн өөрчлөгдсөнийг (as_backend I3): хичээлийн дүн t-ээр, шалгалт id+rv-ээр,
       сүүлийн 30 өдөр, 30 түүх. Сервер «big»/«max» гэвэл тэр өдөр дахин илгээхгүй. Сервер татгалзсан шалгалт (rejected) утсан дээр л үлдэнэ. */
    function markSent(d) {
      if (!d) return; var sent = P.asSent = P.asSent || {};
      Object.keys(d.res || {}).forEach(function (k) { if (P.res[k] && asSig(P.res[k]) === asSig(d.res[k])) sent['r:' + k] = asSig(d.res[k]); });
      (d.tests || []).forEach(function (t) { if (t && t.id) sent['t:' + t.id] = asSig(t); });
    }
    function asSig(x) { return String(x.t || 0) + ':' + (x.rv || 0); }
    function pushAssess() {
      if (!token() || !opts.api || assessOff || !P.asDirty || P.asHold === today()) return Promise.resolve(null);
      var mark = P.asDirty, sent = P.asSent || {}, res = {}, tests = [], days = {};
      Object.keys(P.res).forEach(function (k) { if (sent['r:' + k] !== asSig(P.res[k])) res[k] = P.res[k]; });
      P.tests.forEach(function (t) { if (!t.local && sent['t:' + t.id] !== asSig(t)) tests.push(t); });
      Object.keys(P.days).forEach(function (k) { if (Number(k) > today() - 30) days[k] = P.days[k]; });
      return call('assess2', { put: { res: res, tests: tests, days: days, hist: P.hist.slice(-30) } }).then(function (j) {
        if (j && j.error === 'unknown') assessOff = true;
        if (j && j.ok) {
          if (P.asDirty === mark) P.asDirty = 0;
          P.asSent = sent;
          Object.keys(res).forEach(function (k) { sent['r:' + k] = asSig(res[k]); });
          tests.forEach(function (t) { sent['t:' + t.id] = asSig(t); });
          if (Array.isArray(j.rejected) && j.rejected.length) P.tests.forEach(function (t) { if (j.rejected.indexOf(t.id) >= 0) t.local = 1; });
          mergeAssess(j.data); markSent(j.data); save();
        }
        else if (j && (j.error === 'big' || j.error === 'max')) { P.asDirty = 0; P.asHold = today(); save(); }
        else if (j && (j.error === 'busy' || j.error === 'net')) pushAgain = true;
        return j;
      });
    }

    /* ---------- Хиймэл оюуны ярих үнэлгээ (зардал хянана) ----------
       Зөвхөн `grade: "ai"` ээлж. Өдөрт aiCap() хүртэл (speak.gs-ийн өдрийн хязгаарт гэрийн даалгаврын бичлэгт зай үлдээнэ), нэг ээлжид 2 хүртэл илгээлт.
       Сервер 'limit' гэвэл тэр өдөр дахин илгээхгүй. Нэвтрээгүй, микрофонгүй, хязгаарт хүрсэн бол оноо зохиохгүй: ярих чадвар «дүнгүй». */
    function aiCap() { return opts.aiDaily != null ? opts.aiDaily : paid() ? 20 : 3; }
    function aiDay() { if (P.ai.d !== today()) P.ai = { d: today(), n: 0, lim: 0 }; return P.ai; }
    function aiBlock() {
      if (!opts.mock && !token() && !(R && R.L && R.L.kind === 'try')) return 'noauth';   // туршилтын хичээл: нэвтрэлтгүй (try7a)
      var x = aiDay(); if (x.lim || x.n >= aiCap() + (R && R.kind === 'test' ? 1 : R && R.exam ? 2 : 0)) return 'limit';   // 7 хоногийн шалгалтад нэг илгээлт үлдээнэ (as_elt I8)
      return '';
    }
    function clampN(v) { return Math.max(0, Math.min(100, Math.round(Number(v) || 0))); }
    function spState(j) {
      if (!j) return { st: 'err' };
      if (j.ok && j.result) {
        var r = j.result;
        return Number(r.score) > 0 ? { st: 'ok', sc: clampN(r.score), fl: clampN(r.fluency), pr: typeof r.pronunciation === 'number' ? clampN(r.pronunciation) : -1, hd: String(r.heard || '').slice(0, 300), cr: String(r.corrected || '').slice(0, 300) } : { st: 'err' };
      }
      if (j.ok && j.queued && j.id) return { st: 'q', id: String(j.id).slice(0, 40) };
      if (j.ok && j.capped) { aiDay().lim = 1; return { st: 'limit' }; }   // сарын хязгаар: тэр өдөр дахин бичлэг илгээхгүй (as_backend M3)
      if (j.ok && j.failed) return { st: 'err' };
      if (j.error === 'limit' || j.error === 'paid') { aiDay().lim = 1; return { st: 'limit' }; }
      if (j.error === 'auth') return { st: 'noauth' };
      return { st: 'err' };
    }
    // c: { sp: {} } (хичээлийн оролдлого эсвэл шалгалт). «ok» дүнг муу төлөв дарахгүй.
    function spNote(c, key, x) {
      var cur = c.sp[key];
      if (cur && cur.st === 'ok' && x.st !== 'ok') return;
      c.sp[key] = U.assign({ n: cur ? cur.n || 0 : 0 }, x);
      if (R) (R.uxSp = R.uxSp || {})[key] = x;   /* ux1: дүнгийн дэлгэцийн «Зөв хувилбар» */
      save();
    }
    var AI_BLOCK = {
      limit: 'Өнөөдөр хиймэл оюунаар шалгуулах боломж дууссан. Бичлэгээ жишээтэй харьцуулж сонсоорой. Энэ удаа ярих чадварын дүн гарахгүй.',
      noauth: 'Нэвтэрсэн үед хиймэл оюун бичлэгийг тань шалгана. Одоохондоо бичлэгээ жишээтэй харьцуулж сонсоорой.',
      done: 'Энэ ээлжийг хиймэл оюун 2 удаа шалгасан. Сүүлийн дүн хадгалагдсан.'
    };
    function aiGrade(c, key, res, g, box, cb) {
      var rec = getRec(), cur = c.sp[key] || {};
      if (!res || !res.blob) { spNote(c, key, { st: 'nomic' }); aiRefresh(key); return Promise.resolve(null); }
      var why = aiBlock();
      if (!why && (cur.n || 0) >= 2) why = 'done';
      if (why) { if (why !== 'done') spNote(c, key, { st: why }); aiRefresh(key); if (box) box.innerHTML = '<p class="l2-note">' + esc(AI_BLOCK[why]) + '</p>'; return Promise.resolve({ blocked: why }); }
      if (!rec || !(rec.upload || rec.grade)) { spNote(c, key, { st: 'err' }); return Promise.resolve(null); }
      aiDay().n++;
      var n = (cur.n || 0) + 1;
      if (!cur.st || cur.st !== 'ok') c.sp[key] = { st: 'wait', n: n }; else cur.n = n;
      save(); aiRefresh(key);
      var o = U.assign({ n: R && R.lid ? R.lid : 'test', kind: R && R.kind === 'test' ? 'test' : R && R.exam ? 'exam' : 'lesson', mock: opts.mock ? 'ok' : undefined }, g);
      if (!token() && R && R.L && R.L.kind === 'try') { o.anon = 1; o.deviceId = t7Dev(); o.step = String(key).replace(/\.a\d+$/, '').replace(/\.l(\d+)$/, '.$1'); }   // try_server_patch.py
      var fin = function (j) {
        var x = spState(j); x.n = n;
        spNote(c, key, x);
        if (c === (R && R.T)) save();
        aiRefresh(key);
        if (cb) { try { cb(j); } catch (e) {} }
        return j;
      };
      if (box && rec.grade) return rec.grade(box, res, U.assign({}, o, { onResult: fin }));
      if (rec.upload) return withTimeout(rec.upload(res, o), 170000, null).then(fin);
      return rec.grade(doc.createElement('div'), res, U.assign({}, o, { onResult: fin }));
    }
    function aiText(x) {
      if (!x || !x.st) return '';
      if (x.st === 'ok') return 'Хиймэл оюуны оноо: ' + x.sc + ' / 100';
      if (x.st === 'wait' || x.st === 'q') return 'Хиймэл оюун шалгаж байна…';
      if (x.st === 'limit') return 'Өнөөдөр хиймэл оюунаар шалгуулах боломж дууссан.';
      if (x.st === 'noauth') return 'Нэвтэрсэн үед хиймэл оюун шалгана.';
      if (x.st === 'err') return 'Хиймэл оюун энэ бичлэгийг шалгаж чадсангүй. Дахин бичлэг хийж болно.';
      return '';
    }
    function aiRefresh(key) {
      var el = doc.getElementById('l2ai-' + key); if (!el || !R) return;
      var c = R.kind === 'test' ? R.T : R.exam && X ? X.spStore() : R.lid ? P.att[R.lid] : null, x = c && c.sp ? c.sp[key] : null;
      el.textContent = (R.exam && X ? X.aiText : aiText)(x);
      try { var m = /^(.+)\.l(\d+)$/.exec(key), s0 = R.steps && R.steps[R.i]; if (m && s0 && s0.id === m[1] && s0.lines && el.previousElementSibling) { var lt = el.previousElementSibling.querySelector('.l2-lt'), wb = lt && lt.querySelector('.l2-who'); if (lt) lt.innerHTML = (wb ? wb.outerHTML + ' ' : '') + uxRpLine(s0.lines[+m[2]], s0, +m[2]); } } catch (e) {}   /* ux1: хиймэл оюуны хариу ирмэгц үгийг өнгөөр */
    }
    // Хариу удаж дараалалд орсон (queued) бичлэгийг «Миний ахиц» нээхэд шалгаж, дүнд нэмнэ
    function checkQueued() {
      var rec = getRec(), list = (P.aiq || []).slice(0, 5);
      if (!rec || !rec.check || !list.length) return Promise.resolve(false);
      var ch = false;
      return list.reduce(function (pr, q) {
        return pr.then(function () {
          return withTimeout(rec.check(q.id, { mock: opts.mock ? 'ok' : undefined }), 15000, null).then(function (j) {
            if (!j || (j.ok && j.queued) || (!j.ok && j.retry)) return;
            P.aiq = (P.aiq || []).filter(function (x) { return x.id !== q.id; });
            var x = spState(j), r = q.test ? (P.tests.filter(function (t) { return t.id === q.test; })[0]) : P.res[q.lid];
            if (r && !q.test && q.a && r.a1 !== q.a) r = null;   // дүн өөр оролдлогынх болсон: хуучин бичлэгийн оноог нэмэхгүй
            if (r && x.st === 'ok') {
              r.sk[4][0] += x.sc; r.sk[4][1]++; if (x.pr >= 0) { r.pa = r.pa || [0, 0]; r.pa[0] += x.pr; r.pa[1]++; }
              r.ss = 'ok'; r.ov = A.overall(r); ch = true;
              if (q.test) r.rv = (r.rv || 0) + 1; else r.t = Math.max(Date.now(), (r.t || 0) + 1);   // сервер шинэчлэгдсэнийг таньдаг
            } else if (r && r.ss === 'q') { r.ss = x.st; ch = true; if (q.test) r.rv = (r.rv || 0) + 1; else r.t = Math.max(Date.now(), (r.t || 0) + 1); }
          });
        });
      }, Promise.resolve()).then(function () { if (ch) { snapshot(); dirtyAssess(); } else save(); return ch; });
    }
    function queueIds(c, ref) {
      Object.keys((c && c.sp) || {}).forEach(function (k) { var x = c.sp[k]; if (x && x.st === 'q' && x.id) { P.aiq = (P.aiq || []).concat([U.assign({ id: x.id }, ref)]).slice(-20); } });
    }
    // Алдсан асуултын хэллэгийг (rv) өнөөдрийн давтлагад нэмнэ. → нэмэгдсэн/өнөөдөрт шилжсэн хэллэгийн тоо
    function addMissSrs(keys) {
      var items = [], seen = {};
      keys.forEach(function (k) { if (seen[k]) return; seen[k] = 1; var src = srsSource(k); if (src) items.push(src); });
      return items.length ? addSrs(items, null, today()) : 0;
    }
    function commitMistakes(lid) {
      var a = P.att[lid]; if (!a) return 0;
      a.rvd = a.rvd || {}; var keys = [];
      Object.keys(a.it).forEach(function (k) { var x = a.it[k]; if (!x[0] && x[3] && !a.rvd[k]) { a.rvd[k] = 1; keys = keys.concat(x[3]); } });
      if (keys.length) { a.rvN = (a.rvN || 0) + addMissSrs(keys); save(); }
      return a.rvN || 0;
    }
    // Чадвар бүрт давтах алхам: тэр чадварын хамгийн олон алдаатай алхам, эс бөгөөс тэр чадвартай эхний алхам
    function goSteps(steps, ms) {
      return A.SK.map(function (sk, i) {
        var best = '', bm = -1;
        (steps || []).forEach(function (s) {
          if ((s.skills || []).indexOf(sk) < 0) return;
          var m = ms && ms[s.id] ? ms[s.id][i] || 0 : 0;
          if (m > bm) { bm = m; best = s.id; }
        });
        return best;
      });
    }

    /* ---------- Дуу ---------- */
    function voiceOf(who) { var v = R && R.L && R.L.voices ? R.L.voices[who] : null; return v || null; }
    function pitchOf(who) { var v = voiceOf(who); return v ? (v.gender === 'M' ? 0.85 : 1.1) : undefined; }
    function who2(who) { if (!who || who === 'N') return ''; var v = voiceOf(who); return v && v.label ? v.label : who; }   // «N» (тайлбарлагч)-ыг харуулахгүй (e2 Ч1)
    function amap(aid) { return R && R.AM && aid ? R.AM[aid] : null; }
    function pobj(o, who) { return { aid: o.aid, say: o.say, en: o.en || o.text || o.full, rate: o.rate, pitch: pitchOf(who || o.who), gender: (voiceOf(who || o.who) || {}).gender, entry: amap(o.aid) }; }
    function reg(o) { R.pl.push(o); return R.pl.length - 1; }
    function playBtn(o, who, label, cls) {
      var na = !!(R && (a2Id(R.lid) || b1Id(R.lid) || b2Id(R.lid)) && !player.hasFile(o.aid));   // a2_site v1: бичлэг хараахан алга → товчгүй
      return '<button type="button" class="l2-play' + (cls ? ' ' + cls : '') + (o && (o.say || o.en) && !player.hasFile(o.aid) ? ' ux-tts' : '') + '"' + (na ? ' data-noaud="1" hidden' : '') + ' data-a="play" data-p="' + reg(pobj(o, who)) + '" aria-label="' + esc(label || T.listen) + (o.en ? ': ' + esc(plain(o.en)) : '') + '"><span aria-hidden="true">▶</span>' + (label === '' ? '' : ' ' + esc(label || T.listen)) + '</button>';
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
        doneLabel: o.doneLabel || (otOn() && o.review ? 'Илгээх' : undefined), autoStart: !!o.autoStart || (otOn() && !!P.micOk && o.autoStart !== false && !o.manual),
        autoStop: otOn(), autoDone: otOn() && !o.review, silenceMs: o.silenceMs || otSilence(o.sil), say: function (t, x) { player.play({ say: t }, x && x.end); } }).then(function (res) {
        if (res && res.ok && res.blob) { P.micOk = 1; save(); if (noMic) setNoMic(false); }
        if (res && res.ok && res.selfCheck) { P.micAsked = 1; save(); ev('speak_selfcheck', { lid: R && R.lid }); if (!res.blob) setNoMic(true); }
        return res || { ok: false, cancelled: true };
      }, function () { return { ok: false, cancelled: true }; });
    }
    function playUrl(url, end) {
      player.stop(); var tok = player.tok; player.busy = true;
      var fin = function () { if (tok === player.tok) { player.busy = false; if (end) end(); } };
      try {
        var a = player.audio(); a.onended = fin; a.onerror = fin;
        a.src = url; try { a.playbackRate = 1; } catch (e) {}
        var p = a.play(); if (p && p.then) p.then(null, function (e) { if (e && e.name === 'NotAllowedError' && player.onBlocked) { player.busy = false; player.onBlocked(function () { playUrl(url, end); }); } else fin(); });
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
      quiet: 'Юу ч сонсогдсонгүй. Утсаа ойртуулаад «🎤 ' + T.sayAgain + '» товчийг дараарай. Микрофон ажиллахгүй бол чангаар хэлээд «Тийм, ингэж хэлсэн» товчоор үргэлжлүүлээрэй.'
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
      R.items[key] = it; (R.uxAll = R.uxAll || {})[key] = it;   /* ux1: дүнгийн дэлгэцийн алдааны жагсаалт */
      var s = S(key);
      if (it.k === '_recall') return '<div class="l2-card l2-recall" id="l2i-' + esc(key) + '" data-k="' + esc(key) + '"' + (s.said ? '' : ' data-open="1"') + '>' + recallInner(it.x, key) + '</div>';
      var body = (R.exam && X && X.item(it, key, s)) || (ITEM[it.k] || ITEM._)(it, key, s);
      return '<div class="l2-item l2-k-' + esc(it.k) + '" id="l2i-' + esc(key) + '" data-k="' + esc(key) + '"' + (resolved(it, s) ? '' : ' data-open="1"') + '>' + body + '</div>';
    }
    function refresh(key, focusSel) {
      var el = doc.getElementById('l2i-' + key); if (!el) return;
      var tmp = doc.createElement('div'); tmp.innerHTML = itemHtml(R.items[key], key);
      var nu = tmp.firstChild; el.parentNode.replaceChild(nu, el);
      U.hideBrokenImgs(nu); if (R.exam && X) X.decorate(nu);
      otStack(); otNav();
      if (focusSel) { var f = nu.querySelector(focusSel); if (f && f.focus) f.focus(); }
      var it = R.items[key], s = R.st[key];
      if (it && s && it.k !== 'say' && it.k !== '_recall') { var t = it.k === 'match' ? (s.done ? 'Бүгдийг холболоо!' : s.msg || '') : fbText(s, it); if (t) announce(t); }
    }
    function afterAnswer(key) {
      var it = R.items[key], s = S(key);
      if (s.done) { if (R.kind === 'test') testNote(key, s); else if (R.exam && X) X.note(key, it, s); else noteItem(key, it, s); }
      if (s.done && !R.exam && R.kind === 'lesson' && (!s.ok || s.tries > 0) && global.ZTTMistakes) { try { var mEn = plain(revealText(it)); if (mEn) global.ZTTMistakes.add({ en: mEn, mn: plain(it.q || ''), source: 'lesson', lessonId: R.lid || '' }); } catch (e) {} }   // owner_layout v1: нэг алдааны жагсаалт
      if (R.onAnswer) R.onAnswer(key, it, s);
      var stp = R.steps && R.steps[R.i];
      if (stp && stp.type === 'setup' && key.indexOf(stp.id + '.') === 0) { if (s.ok) { P.kbd = null; save(); } redrawBody(); announce(s.ok ? 'Сайн байна! Англи гар тань бэлэн боллоо.' : fbText(s, it)); if (s.done) { var nb0 = root.querySelector('[data-a="next"]'); if (nb0 && nb0.focus) nb0.focus(); } return; }
      if ((s.done || s.said) && otOn() && !otStepOff(stp)) { R.otHold = key; refresh(key); updSummary(); otFb(key); otAfter(key); return; }
      if (s.done || s.said) {
        refresh(key);
        updSummary();
        var nx = root.querySelector('.l2-item[data-open] button:not([disabled]), .l2-item[data-open] input');
        if (nx && nx.focus) nx.focus(); else { var nb = root.querySelector('[data-a="next"]'); if (nb && nb.focus) nb.focus(); }
      }
    }
    // Хариултын мессеж. Дэлгэц уншигчид нэг байнгын aria-live бүсээр (announce) хэлнэ (e1 I7).
    function wrongText(it) { if (it && (it.k === 'gap' || it.k === 'type')) return T.wrongType; if (it && it.k === 'order') return 'Буруу дараалал байна. Дахин уншаад оролдоорой.'; if (it && it.skill !== 'listening' && (it.q || it.k === 'mcq' && !it.say)) return 'Буруу байна. Өөр хариултыг сонгоорой.'; return T.wrong1; }   // fix10 4j
    function fbText(s, it) {
      if (R && R.exam && X) return X.fbText(s, it);   // шалгалт: зөв/буруу гэж хэлэхгүй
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
        var h = (it.img ? '<div class="l2-qimg">' + img(s.done && it.imgDone ? it.imgDone : it.img, true) + '</div>' : '') + (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '');
        if (it.say) h += playBtn({ say: it.say, aid: it.aid, en: it.say }, null, T.listen);
        h += '<div class="l2-opts" role="group">' + s.opts.map(function (o, i) {
          var cls = it.predict && s.done ? (o === s.pv ? ' ux-pred' : ' dim') : s.done ? (o === it.a ? ' right' : s.wrong.indexOf(o) >= 0 ? ' wrong' : ' dim') : (s.wrong.indexOf(o) >= 0 ? ' wrong' : s.sel === o ? ' ux-sel' : '');
          return '<button type="button" class="l2-opt' + cls + '" data-a="pick" data-k="' + esc(key) + '" data-o="' + i + '"' + (s.done || s.wrong.indexOf(o) >= 0 ? ' disabled' : '') + '>' +
            '<span class="l2-n" aria-hidden="true">' + (i + 1) + '</span><span>' + fmt(o) + '</span></button>';
        }).join('') + '</div>';
        if (it.predict && s.done) return h + '<p class="l2-fb ux-predfb">Таны таамаглал: <b>' + fmt(s.pv) + '</b>. Зөв эсэхийг дараагийн алхамд яриаг сонсоод мэднэ.</p>';   /* ux1 */
        if (!s.done && !R.exam && uxChk(it) && !it.predict) h += '<button type="button" class="l2-primary ux-check" data-a="mcheck" data-k="' + esc(key) + '"' + (s.sel == null ? ' disabled' : '') + '>Шалгах</button>';   /* ux1 */
        return h + fb(s, it) + (s.done && it.sayDone ? '<p class="l2-full ux-saydone" lang="en">' + esc(it.sayDone) + ' ' + playBtn({ say: it.sayDone, aid: it.aidDone, en: it.sayDone }, null, '') + '</p>' : '');
      },
      gap: function (it, key, s) {
        var segs = String(it.text).split('___'), h = '<p class="l2-gap" lang="en">';
        segs.forEach(function (sg, b) {
          h += esc(sg);
          if (b < segs.length - 1) {
            var cls = s.bad && s.bad.indexOf(b) >= 0 ? ' bad' : (s.ok || s.reveal) ? ' good' : '';
            h += '<input class="l2-in' + cls + '" data-in="gap" data-k="' + esc(key) + '" data-b="' + b + '" value="' + esc(s.vals[b] || '') + '" aria-label="Хоосон зай ' + (b + 1) + '"' +
              ' autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done"' + inputModeFor(it.a[b]) + ' size="' + Math.max(4, Math.min(12, String((it.a[b] || [''])[0]).length + 2)) + '"' + (s.done ? ' readonly' : '') + '>';
          }
        });
        h += '</p>' + (it.hint ? '<p class="l2-hint">' + T.hint + fmt(it.hint) + '</p>' : '');
        if (!s.done) h += '<button type="button" class="l2-primary" data-a="check" data-k="' + esc(key) + '">' + T.check + '</button>';
        else if (it.say || it.full) h += '<p class="l2-full" lang="en">' + esc(it.full || '') + ' ' + playBtn({ say: it.say || it.full, aid: it.aid, en: it.full }, null, '') + '</p>';
        return h + fb(s, it);
      },
      type: function (it, key, s) {
        var h = '';
        if (it.mn) h += '<p class="l2-q">Англиар бичээрэй: <b>«' + fmt(it.mn) + '»</b></p>' + (it.hint && !s.done ? '<p class="l2-hint">Санамж: ' + fmt(it.hint) + '</p>' : '');   /* fix11 split mn */
        else if (it.prompt) h += '<p class="l2-q">Ингэж бичээрэй: <b lang="en">' + fmt(it.prompt) + '</b></p>';
        if (it.say) h += playBtn({ say: it.say, aid: it.aid, en: '' }, null, T.listen);
        h += '<p><input class="l2-in l2-wide' + (s.ok || s.reveal ? ' good' : s.tries && !s.done ? ' bad' : '') + '" data-in="type" data-k="' + esc(key) + '" data-b="0" value="' + esc(s.vals[0] || '') + '" aria-label="Хариулт"' +
          ' autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done"' + inputModeFor(it.a) + (s.done ? ' readonly' : '') + '></p>';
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
        }).join('') + '<span class="l2-end">' + esc(it.end || '') + '</span>') : '<span class="l2-mute">Таны өгүүлбэр энд гарна.</span>') + '</div>';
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
        var cell = function (v) { return /^(flag:[A-Z]{2}|emo:.+)$/i.test(v) ? img(v) : '<span lang="en">' + esc(v) + '</span>'; };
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
        h += (s.srErr ? '<p class="l2-fb l2-bad">' + esc(s.srErr) + '</p>' : '') + model + '<p>Та ингэж хэлсэн үү?</p>';
      }
      if (s.heard != null || s.mode === 'self') {
        var retry = mic && (s.srKind === 'quiet' || s.heard != null) ? '<button type="button" class="l2-mic" data-a="sw-sr" data-k="' + esc(key) + '">🎤 ' + T.sayAgain + '</button>' : '';
        if (review) {
          var missFirst = s.heard != null && !s.hok;
          return h + '<div class="l2-row"><button type="button" class="' + (missFirst ? '' : 'l2-primary') + '" data-a="sw-said" data-k="' + esc(key) + '">' + T.reviewOk + '</button>' +
            '<button type="button" class="' + (missFirst ? 'l2-primary' : '') + '" data-a="sw-miss" data-k="' + esc(key) + '">' + T.reviewMiss + '</button>' + retry + '</div>';
        }
        return h + '<div class="l2-row"><button type="button" class="l2-primary" data-a="sw-said" data-k="' + esc(key) + '">Тийм, ингэж хэлсэн</button>' +
          '<button type="button" data-a="sw-again" data-k="' + esc(key) + '">Үгүй, дахин хэлье</button>' + retry + '</div>';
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
      var noTts = t.noTts || [];
      var cell = function (c, j) {
        var p = plain(c), m = /\(([A-Za-z ]+)\)/.exec(p);
        if (!U.hasLatin(p) || p === '—' || noTts.indexOf(j) >= 0) return fmt(c);
        return ttsBtn(m ? m[1] : p.replace(/\([^)]*[Ѐ-ӿ][^)]*\)/g, '').replace(/…/g, '').replace(/\s*[→—]\s*/g, ', ').trim(), fmt(c));
      };
      // Нарийн дэлгэцэнд (<480px) мөр бүр карт болно: нүд бүрийн өмнө баганын нэр (data-h) харагдана (v2 N1, ELT m13)
      var heads = (t.head || []).map(function (h) { return plain(h); });
      return '<div class="l2-tw"><table class="l2-table l2-stack"><thead><tr>' + t.head.map(function (h) { return '<th scope="col">' + fmt(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        t.rows.map(function (r) { return '<tr>' + r.map(function (c, j) { return '<td data-h="' + esc(heads[j] || '') + '">' + cell(c, j) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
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
    // Утасны гар: хариулт бүхэлдээ тоо бол тоон гар, @ байвал цахим шуудангийн гар (u2_ux S9)
    function inputModeFor(ans) {
      var list = [];
      [].concat(ans == null ? [] : ans).forEach(function (x) { list = list.concat(Array.isArray(x) ? x : [x]); });
      list = list.map(String);
      if (!list.length) return '';
      if (list.every(function (x) { return /^[\d ,.]+$/.test(x); })) return ' inputmode="numeric"';   // 3,000 / 3 000 (u3_ux S4)
      if (list.some(function (x) { return x.indexOf('@') >= 0; })) return ' inputmode="email"';
      return '';
    }
    function fillAttrs(x, start) {
      var p = String(x.p || ''), kb = x.kb;
      if (kb === 'email' || (!kb && p.indexOf('@') >= 0)) return ' inputmode="email" autocapitalize="off"';
      if (kb === 'tel' || (!kb && /^[\d -]{7,}$/.test(p))) return ' inputmode="tel" autocapitalize="off"';
      if (kb === 'numeric') return ' inputmode="numeric" autocapitalize="off"';
      if (x.cap === true || (x.cap == null && /нэр|овог|хот|аймаг|улс|үндэс/.test(p))) return ' autocapitalize="words"';
      return (x.cap === 'sentences' || (x.cap == null && start)) ? ' autocapitalize="sentences"' : ' autocapitalize="off"';
    }
    function fillHtml(fill, ns, vals) {
      var j = 0;
      return '<div class="l2-fill" lang="en">' + fill.map(function (row) {
        var opt = row.some(function (x) { return x && x.optional; });
        return '<div class="l2-fillrow' + (opt ? ' opt' : '') + '">' + row.map(function (x, n) {
          if (typeof x === 'string') return '<span>' + esc(x) + '</span>';
          if (x && x.p != null) {
            var k = j++;
            // {p, from: "s3.0"}: хоосон (хэзээ ч бичээгүй) бол 3-р алхмын 1-р зайн утгаар урьдчилан бөглөнө (u2_ux S10)
            if (x.from && vals[k] == null && R && R.lid) { var fm = /^(\w+)\.(\d+)$/.exec(x.from), fv = fm ? prepVals(R.lid, fm[1])[Number(fm[2])] : ''; if (fv && String(fv).trim()) vals[k] = String(fv).trim(); }
            return '<input class="l2-in" data-in="fill" data-ns="' + esc(ns) + '" data-j="' + k + '" value="' + esc(vals[k] || '') + '" placeholder="' + esc(x.p) + '" aria-label="' + esc(x.p) + '"' +
              fillAttrs(x, n === 0 || /[.!?]\s*$/.test(typeof row[n - 1] === 'string' ? row[n - 1] : '')) + ' autocomplete="off" autocorrect="off" spellcheck="false" lang="' + (x.mn ? 'mn" data-mn="1' : 'en') + '">';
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
    // Гэрийн даалгавар илгээхэд юу нээгдэхийг хэлнэ. Дараагийн хичээл байхгүй (бүлгийн төгсгөл) бол худлаа амлахгүй (u2_ux S12)
    function hwOpensText(nx) {
      return 'Гэрийн даалгавраа маргааш хийж болно. ' + (nx ? 'Илгээхэд ' + ztC4Ref(nx) + ' хичээл нээгдэнэ. Оноо хэд байх нь хамаагүй.'
        : 'Гэрийн даалгавраа илгээснээр ' + R.L.unit + '-р бүлэг дуусна. Дараагийн хичээл (давтлагын хичээл ба шалгалт) нээгдэхэд нүүр хуудсанд харагдана.');
    }
    function prepVals(lid, sid) { P.prep[lid] = P.prep[lid] || {}; return P.prep[lid][sid] || (P.prep[lid][sid] = []); }
    // fillFrom (u5_ux S1): an empty field takes the value of the field with the same `key` in step s.fillFrom
    function fillVals(s) {
      var dv = prepVals(R.lid, s.id);
      if (!s.fillFrom || !s.fill) return dv;
      var src = null; (R.steps || []).forEach(function (x) { if (x.id === s.fillFrom) src = x; });
      if (!src || !src.fill) return dv;
      var sv = prepVals(R.lid, src.id), by = {}, j = 0;
      src.fill.forEach(function (row) { row.forEach(function (x) { if (x && x.p != null) { var k = j++; if (x.key && sv[k]) by[x.key] = sv[k]; } }); });
      j = 0;
      s.fill.forEach(function (row) { row.forEach(function (x) { if (x && x.p != null) { var k = j++; if (x.key && !dv[k] && by[x.key]) dv[k] = by[x.key]; } }); });
      return dv;
    }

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
        return seqBtn(seq, s.id + '.all', 'Бүгдийг сонсох') +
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
        // fix14 dlgScenes (эзэн 12-25 17:04): олон яриатай бол асуултын шатанд яриа бүр тусдаа (нөхцөл, зураг, тусдаа сонсох товч)
        function dlgScenes(s, seq) {
          if (!s.scenes || s.scenes.length < 2) return '';
          var h = '<div class="l2-dscenes"><p class="l2-hint">Энэ алхамд ' + s.scenes.length + ' тусдаа богино яриа байна. Тус бүрийг тусад нь сонсож болно.</p>';
          s.scenes.forEach(function (t, k) {
            var sq = [];
            s.lines.forEach(function (l, i) { if (l.scene === k && seq[i]) sq.push({ o: seq[i].o }); });
            if (!sq.length) return;
            h += '<div class="l2-scenehead"><p class="l2-scene"><b>Яриа ' + (k + 1) + '.</b> ' + fmt(t) + '</p>' +
              (s.sceneImg && s.sceneImg[k] && img(s.sceneImg[k], true) ? '<figure class="l2-fig">' + img(s.sceneImg[k], true) + '</figure>' : '') +
              '<button type="button" class="l2-scplay" data-a="playall" data-k="' + esc(s.id + '.sc' + k) + '"><span aria-hidden="true">▶</span> Яриа ' + (k + 1) + '-ийг сонсох</button></div>';
            R.seqs[s.id + '.sc' + k] = sq;
          });
          return h + '</div>';
        }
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
          if (R.exam) return head + seqBtn(seq, s.id + '.all', 'Сонсох') + '<div class="l2-gist">' + itemsHtml(s.gist, s.id + '.g') + '</div>';   // мөр бүрийг дахин сонсохгүй, бичвэргүй (NEW-S3)
          return head + otVideoHtml(s) + seqBtn(seq, s.id + '.all', 'Сонсох') + dlgScenes(s, seq) + '<div class="l2-gist">' + itemsHtml(s.gist, s.id + '.g') + '</div>' +
            '<button type="button" class="l2-wide" data-a="gist-text">Бичвэрийг харах</button>';
        }
        var h = head + (s.after ? '<p class="l2-instr' + (otLayout() ? ' l2-notice' : '') + '">' + fmt(s.after) + '</p>' : '') + seqBtn(seq, s.id + '.all') + '<div class="l2-lines l2-dlg">';
        var sc = null;
        s.lines.forEach(function (l, i) {
          if (l.scene != null && l.scene !== sc) {
            sc = l.scene;
            h += '<div class="l2-scenehead">' + (s.scenes && s.scenes[sc] ? '<p class="l2-scene">' + (s.scenes.length > 1 ? '<b>Яриа ' + (sc + 1) + '.</b> ' : '') + fmt(s.scenes[sc]) + '</p>' : '') +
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
      crysta: function (s) {   // 2027-01-02 16:35 эзэн: туршилтын хичээлийн дараалалд Кристатай ярих дадлага (жинхэнэ хичээлүүдтэй адил)
        var used = false; try { used = !!global.localStorage.getItem('ztt:t7cry'); } catch (e) {}
        return '<div class="l2-card t7-cry">' + (s.text ? '<p>' + fmt(s.text) + '</p>' : '') + '<button type="button" class="l2-primary l2-wide" data-a="t7-cry">🎙 Кристатай ярих</button></div>';   // 17:21 эзэн: товч үргэлж; ярьсан бол дарахад тайлбар
      },
      spelling: function (s) { return '<div class="l2-card"><p>' + fmt(s.rule) + '</p></div>' + itemsHtml(s.items, s.id + '.i'); },
      grammar: function (s) {
        return explainHtml(s) + otRestOpen(s) + tableHtml(s.table) + errorsHtml(s.errors) + seeHtml(s.see) +
          (s.check && s.check.length ? '<h3>Шалгах асуулт</h3>' + itemsHtml(s.check, s.id + '.c') : '') + '</div>';
      },
      exercise: function (s) {
        var h = notesHtml(s.notes) + exHtml(s.parts ? { parts: s.parts } : s.exercise || { items: s.items }, s.id + '.x');
        return s.summary ? h + '<div id="l2-sum">' + summaryInner(s) + '</div>' : h;
      },
      pron: function (s) {
        var h = explainHtml(s) + otRestOpen(s) + (s.listen && s.listen.length ? '<div class="l2-card ux-listen"><h3>Эхлээд сонсоорой</h3><div class="l2-lines">' + s.listen.map(function (l) { return '<div class="l2-line"><div class="l2-lt"><span lang="en"><b>' + esc(l.en) + '</b></span> <span class="l2-wmn">' + esc(l.mn || '') + '</span></div>' + playBtn(l, 'N', '') + '</div>'; }).join('') + '</div></div>' : '') + partsHtml(s.parts, s.id + '.p');
        var sh = s.shadow;
        if (sh) {
          h += '<div class="l2-card ux-shadow"><h3>Дагаж хэлэх</h3>' + (sh.instr ? '<p>' + fmt(sh.instr) + '</p>' : '') + sh.lines.map(function (l, j) {
            var k = s.id + '.sh.' + j, r = S(k).res;
            // Микрофонгүй гэж сонгосон бол «Сонсоод дагаж хэлэх» эхэнд (v2 personas I3)
            return '<div class="l2-shline"><div class="l2-lt" lang="en">' + esc(l.en) + '</div><div class="l2-row">' + playBtn(l, 'N', T.model) +
              (sh.record && noMic && !r ? '<button type="button" class="l2-primary" data-a="sh-self" data-k="' + esc(k) + '" data-j="' + j + '">' + T.shSelf + '</button>' : '') +
              (sh.record ? '<button type="button" class="l2-mic" data-a="sh-rec" data-k="' + esc(k) + '" data-j="' + j + '">🎤 ' + T.record + '</button>' : '') + '</div>' +
              (r ? (r.url ? '<div class="l2-row"><button type="button" data-a="playurl" data-u="' + esc(r.url) + '">▶ ' + T.myRec + '</button><button type="button" data-a="sh-both" data-k="' + esc(k) + '" data-j="' + j + '">' + T.both + '</button></div>'
                : '<p class="l2-fb l2-good">✓ ' + T.selfDone + '</p>') : '') + '</div>';
          }).join('') + '</div>';
        }
        return h + '</div>';
      },
      roleplay: function (s) { return roleplayHtml(s); },
      record: function (s) { return recordHtml(s); },
      task: function (s) { return '<div class="l2-card">' + paras(s.text) + '</div>' + itemsHtml(s.items, s.id + '.i'); },   // догол мөр (шалгалтын журам)
      prepare: function (s) {
        return fillHtml(s.fill, s.id, fillVals(s)) + (s.example ? '<details class="l2-exmp"><summary>' + T.example + '</summary><p lang="en">' + esc(s.example) + '</p></details>' : '') + notesHtml(s.notes);
      },
      read: function (s) {
        var h = (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '');
        if ((s.texts || []).length && !R.exam) h += '<p class="l2-hint">Үгийг дарж сонсож болно.</p>';
        (s.texts || []).forEach(function (t) {
          h += '<article class="l2-card l2-post">' + (t.img ? img(t.img) : '') + '<h3 lang="en">' + esc(t.title || t.who) + '</h3><p class="l2-read" lang="en">' + (R.exam ? esc(t.en) : '') +
            (R.exam ? [] : String(t.en).split(/(\s+)/)).map(function (w, j, arr) {
              // Утас (7000-0040), цахим шуудан, үнэ товчгүй. 7 am / 10 pm-ийн am, pm-ийг үсгээр уншуулна (2Г зар)
              var c = w.replace(/[^A-Za-z'-]/g, '').replace(/^[-']+|[-']+$/g, '');
              if (!c || w.indexOf('@') >= 0) return esc(w);
              if (/^(am|pm)$/i.test(c) && /\d$/.test(arr[j - 2] || '')) c = c.toUpperCase().split('').join(' ');
              return ttsBtn(c, esc(w), true);
            }).join('') + '</p>' +
            (R.exam ? '' : playBtn(t, t.who, 'Сонсох')) + (t.mn && !R.exam ? '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(t.mn) + '</p></details>' : '') + '</article>';
        });
        if (s.glossary && s.glossary.length) h += '<h3>Шинэ үг</h3><div class="l2-lines">' + s.glossary.map(function (g) { return lineRow(g, null); }).join('') + '</div>';
        return h + itemsHtml(s.items, s.id + '.i');
      },
      write: function (s) {
        return '<ol class="l2-rules">' + (s.rules || []).map(function (r) { return '<li>' + fmt(r) + '</li>'; }).join('') + '</ol>' + errorsHtml(s.errors) +
          exHtml(s.exercise, s.id + '.x') + (s.task ? '<div class="l2-card"><h3>Бичих даалгавар</h3>' + paras(s.task) + (s.fill ? fillHtml(s.fill, s.id, fillVals(s)) : '') +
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
        if (hw) h += '<div class="l2-card"><h3>Гэрийн даалгавар</h3><p>Хичээлийн дараа ' + (hw.minutes || 10) + ' минут орчим гэрийн даалгавар хийнэ: бичих, ярих. ' +
          (payLocked(nx) ? payNextText(nx) : hw.optional ? 'Гэрийн даалгавар заавал биш: дараагийн хичээл энэ хичээлийг дуусгахад нээгдэнэ.' : hw.paid ? 'Илгээсний дараа 1-р бүлгийн ахицаа харна.' : hwOpensText(nx)) + '</p></div>';
        else if (nx) h += '<p class="l2-note">«' + T.finish + '» товчийг дарахад дараагийн ' + noun(nx) + ' нээгдэнэ.</p>';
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
    function uxEx(x) {   /* ux1_v1: [{who, en, mn}] — жишээ яриа/өгүүлбэр, мөр бүрт «▶» (бэлэн бичлэг, эс бөгөөс хөтчийн дуу) */
      if (!x || !x.ex || !x.ex.length) return '';
      return '<details class="ux-ex"><summary class="ux-exh">Жишээ харах</summary>' + x.ex.map(function (e) {
        return '<p class="ux-exl">' + (e.who ? '<b class="ux-who">' + esc(e.who) + ':</b> ' : '') + '<span lang="en">' + rich(e.en) + '</span> ' +
          (e.aid && player.hasFile(e.aid) ? playBtn({ en: e.en, say: e.en, aid: e.aid }, e.who === 'B' ? 'B' : 'N', '', 'ux-explay') :
          '<button type="button" class="l2-play ux-explay" data-a="tts" data-t="' + esc(e.en) + '" aria-label="Сонсох: ' + esc(e.en) + '"><span aria-hidden="true">▶</span></button>') +
          (e.mn ? '<span class="l2-wmn ux-exmn">' + fmt(e.mn) + '</span>' : '') + '</p>';
      }).join('') + '</details>';
    }
    function newHtml(s) {
      // newWords: "closed" (улсын нэр гэх мэт тогтсон жагсаалт) | "open" (бусад) | "none"; newPhrases: false — хэллэгийг харуулахгүй (v2: шинэ үгийн алхмыг хоёр хуваасан)
      var N = R.L.new || {}, words = N.words || [], phr = s.newPhrases === false ? [] : N.phrases || [];
      if (s.wr) words = words.slice(s.wr[0], s.wr[1]);   /* fix11 split */
      if (s.newWords === 'closed') words = words.filter(function (w) { return w.closed; });
      else if (s.newWords === 'open') words = words.filter(function (w) { return !w.closed; });
      else if (s.newWords === 'none') words = [];
      var seq = words.concat(phr).map(function (w) { return { o: pobj(w, 'N') }; });
      var h = seqBtn(seq, s.id + '.all');
      var spRv = words.concat(phr).filter(function (w) { return w.rev; }); if (spRv.length) { words = words.filter(function (w) { return !w.rev; }); phr = phr.filter(function (w) { return !w.rev; }); }   /* fix11 split rev */
      if (spRv.length) h += '<h3>Өмнө үзсэн үг, хэллэг (давтлага)</h3><p class="l2-when">Эдгээрийг ' + esc(spRv[0].rev) + ' хичээлд үзсэн. Сонсоод дахин хэлээрэй.</p><div class="l2-lines">' + spRv.map(function (w) {
        return '<div class="l2-line"><div class="l2-lt"><span class="l2-w" lang="en">' + fmt(w.stress || w.en) + '</span><span class="l2-wmn">' + fmt(String(w.mn || '').replace(/\s*\([^()]*үзсэн\)\s*$/, '')) + '</span></div>' + playBtn(w, 'N', '') + '</div>';
      }).join('') + '</div>';
      var uxRg = words.filter(function (w) { return w.recog; }); if (uxRg.length) words = words.filter(function (w) { return !w.recog; });   /* fix4 Б */
      var uxRgH = uxRg.length ? '<h3>Таньж мэдэхэд хангалттай</h3><p class="l2-when">Эдгээр үгийг уншиж, сонсоод ойлгоход л хангалттай. Цээжлэх шаардлагагүй.</p><div class="l2-lines">' + uxRg.map(function (w) {
        return '<div class="l2-line"><div class="l2-lt"><span class="l2-w" lang="en">' + fmt(w.stress || w.en) + '</span>' + (w.approx ? ' <span class="l2-mute">[' + esc(w.approx) + ']</span>' : '') +
          '<span class="l2-wmn">' + fmt(w.mn) + '</span></div>' + playBtn(w, 'N', '') + uxEx(w) + '</div>';
      }).join('') + '</div>' : '';
      if (words.length) h += '<h3>' + (uxRg.length ? 'Цээжлэх үг' : 'Шинэ үг') + '</h3><div class="l2-lines">' + words.map(function (w) {
        return '<div class="l2-line"><div class="l2-lt"><span class="l2-w" lang="en">' + fmt(w.stress || w.en) + '</span>' + (w.approx ? ' <span class="l2-mute">[' + esc(w.approx) + ']</span>' : '') +
          '<span class="l2-wmn">' + fmt(w.mn) + '</span></div>' + playBtn(w, 'N', '') + uxEx(w) + '</div>';
      }).join('') + '</div>';
      if (phr.length) h += '<h3>Бэлэн хэллэг</h3><div class="l2-lines">' + phr.map(function (p) {
        return '<div class="l2-line"><div class="l2-lt"><span lang="en"><b>' + rich(p.en) + '</b></span>' + badges(p) + '<span class="l2-wmn">' + fmt(p.mn) + '</span>' +
          (p.when ? '<span class="l2-when">' + fmt(p.when) + '</span>' : '') + '</div>' + playBtn(p, 'N', '') + uxEx(p) + '</div>';
      }).join('') + '</div>';
      return h + (typeof uxRgH === 'string' ? uxRgH : '') + notesHtml(s.notes) + errorsHtml(s.errors) + exHtml(s.exercise, s.id + '.x');
    }
    function canDoFor(s) {
      if (s.scope !== 'unit' || !INDEX) return R.L.canDo || [];
      var out = [];
      (INDEX.lessons || []).forEach(function (m) { if (m.unit === R.L.unit && !xKind(m)) (m.id === R.lid ? R.L.canDo : m.canDo || []).forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); });
      return out;
    }
    function srsForScope(s) {
      if (s.scope !== 'unit' || !INDEX) return (R.L.srs || []).map(function (x) { return U.assign({ lid: R.lid }, x); });
      var out = [];
      (INDEX.lessons || []).forEach(function (m) { if (m.unit === R.L.unit && !xKind(m)) (m.srs || []).forEach(function (x) { out.push(U.assign({ lid: m.id }, x)); }); });
      return out;
    }

    /* ---------- Санах алхам (recall): өнөөдрийн давтлагад байгаа зүйлийг өөр өмнөх зүйлээр солино (u1_ux M3) ---------- */
    STEP.recall = function (s) {
      var st = S(s.id);
      if (!st.items) {
        var due = {}; srsDue().forEach(function (k) { due[k] = 1; });
        var used = {}; s.items.forEach(function (x) { used[srsKey(x)] = 1; });
        var ord = ordOf(R.lid), me = ord.indexOf(R.lid);   // зөвхөн энэ хичээлээс ӨМНӨХ хичээлийн зүйлээр солино (дараагийн хичээлийн зүйл орохгүй)
        var pool = Object.keys(P.srs).filter(function (k) { var oi = ord.indexOf(P.srs[k].lid); return !due[k] && !used[k] && P.srs[k].lid !== R.lid && me > 0 && oi >= 0 && oi < me; });
        st.items = s.items.map(function (x) {
          return x;   /* fix11 recall: орлуулахгүй */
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
      return '<p class="l2-mnq">' + (k.split('.').pop() * 1 + 1) + '. ' + fmt(x.mn) + '</p>' +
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
      if (s.frameFrom && !fr.own) h += '<p class="l2-note">' + stepNo(s.frameFrom) + '-р алхмын хоосон зайг бөглөвөл энд өөрийн танилцуулга тань гарна. ' + (s.frameNote ? fmt(s.frameNote) : 'Одоохондоо доорх жишээн дэх мэдээллийг өөрийнхөөрөө сольж хэлээрэй.') + '</p>';
      if (s.cue && s.cue.length) h += '<div class="l2-card"><p class="l2-mute">Монголоор санамж: англиар өөрөө санаж хэлээрэй.</p><ol class="l2-cues">' + s.cue.map(function (c) { return '<li>' + fmt(c) + '</li>'; }).join('') + '</ol>' +   // try_elt 10: `cue`
        '<details class="l2-mean"><summary>Англиар харах</summary><p class="l2-big" lang="en">' + rich(fr.text) + '</p>' + playBtn({ say: s.modelSay, aid: s.aid, en: s.model }, 'N', T.model) + '</details></div>';
      else if (s.hideModel && !Object.keys(st.res).length) h += '';   // эхлээд өөрөө оролдоно: загварыг бичлэгийн дараа харуулна (7А s2)
      else h += '<div class="l2-card"><p class="l2-mute">' + (fr.own ? esc(s.frameLabel || 'Таны бичсэн танилцуулга:') : 'Жишээ:') + '</p><p class="l2-big" lang="en">' + rich(fr.text) + '</p>' +
        playBtn({ say: s.modelSay, aid: s.aid, en: s.model }, 'N', T.model) + '</div>';
      if (s.permission && !P.micOk && !P.micAsked) h += '<p class="l2-note">' + fmt(s.permission) + '</p>';
      atts.forEach(function (a, n) {
        var r = st.res[n], g = st.grade[n];
        h += '<div class="l2-att"><p class="l2-q">' + (atts.length > 1 ? (n + 1) + '-р удаа: ' + (a.showText ? 'бичвэрийг хараад' : 'бичвэргүй') : '') + '</p>' +
          '<button type="button" class="l2-mic' + (r ? '' : ' l2-primary') + '" data-a="rec" data-n="' + n + '">🎤 ' + (r ? 'Дахин бичлэг хийх' : T.record) + '</button>' +
          (r ? (r.url ? '<div class="l2-row"><button type="button" data-a="playurl" data-u="' + esc(r.url) + '">▶ ' + T.myRec + '</button>' + playBtn({ say: s.modelSay, aid: s.aid, en: s.model }, 'N', T.model) + '</div>'
            : '<p class="l2-fb l2-good">✓ ' + T.selfDone + '</p>') : '') +
          '<div class="l2-grade' + (R.L && R.L.kind === 'try' && (s.tag === 'try_first' || s.noScore) ? ' l2-noscore' : '') + '" id="l2g-' + esc(s.id) + '-' + n + '">' + (g && getRec() && getRec().renderGrade ? getRec().renderGrade(g) : '') + '</div></div>';
      });
      if (Array.isArray(s.need) && !(s.hideModel && !lastTranscript(st))) h += needList(s.need, lastTranscript(st), s.needShow);   // site_fix M1: hideModel → жагсаалтыг бичлэгийн дараа
      if (s.fallback) h += '<p class="l2-mute">' + fmt(s.fallback) + '</p>';
      if (s.compare && Object.keys(st.res).length) h += '<div class="l2-card l2-cmp" id="l2cmp-' + esc(s.id) + '"><p>' + fmt(s.compare.text) + '</p><p class="l2-mute">Ачаалж байна…</p></div>';
      return h;
    }
    function lastTranscript(st) { var t = ''; Object.keys(st.res || {}).forEach(function (k) { if (st.res[k] && st.res[k].transcript) t = st.res[k].transcript; }); return t; }
    function needList(need, heard, show) {
      var c = heard ? needCheck(heard, need) : null, soft = !!(R && R.L && R.L.kind === 'try');   // туршилтын хичээл: олдоогүйг ✗ биш «—» (try_elt 16)
      var miss = c && c.hit.some(function (x) { return !x; });
      return '<div class="l2-need"><p class="l2-mute">Та эдгээрийг хэлсэн эсэхээ шалгаарай:</p><ul>' + U.needShow(need, show).map(function (t, i) {
        return '<li' + (c ? (c.hit[i] ? ' class="ok"' : soft ? '' : ' class="no"') : '') + ' lang="en">' + (c ? (c.hit[i] ? '✓ ' : soft ? '— ' : '✗ ') : '') + esc(t) + '</li>';
      }).join('') + '</ul>' + (soft && miss ? '<p class="l2-mute">Зарим үгийг утас тань сайн сонсоогүй байж магадгүй. Хүсвэл «Дахин хэлэх».</p>' : '') + '</div>';
    }
    function needCheck(h, n) { return U.needCheck(h, n); }
    function fillCompare(s) {
      var box = doc.getElementById('l2cmp-' + s.id); if (!box) return;
      var st = S(s.id), last = null; Object.keys(st.res).forEach(function (k) { if (st.res[k] && st.res[k].url) last = st.res[k]; });
      R.cmpUrl = R.cmpUrl || {};
      var got = R.cmpUrl[s.compare.with] != null ? Promise.resolve(null) : recdb.get(s.compare.with).then(function (r) { return (r && r.blob) || !s.compare.alt ? r : recdb.get(s.compare.alt); });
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
    function uxRpLine(l, s, i) {   /* ux1: зөв хэлсэн үг ногоон, дутуу/буруу улаан (хиймэл оюуны «heard»-тэй харьцуулна; нэмэлт зардалгүй) */
      var base = '<span lang="en">' + rich(l.en).replace(/<u class="l2-slot">[^<]*<\/u>/g, '<u class="l2-slot">…</u>') + '</span> <span class="l2-good">✓</span>';
      var x = null; try { x = spBox(true).sp[s.id + '.l' + i]; } catch (e) {}
      if (!x || x.st !== 'ok' || !x.hd) return base;
      var heard = {}; String(x.hd).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).forEach(function (w) { w = w.replace(/'/g, ''); if (w) heard[w] = 1; });
      var nrm = function (t) { return String(t || '').replace(/[^a-z0-9]/gi, '').toLowerCase(); };
      var h = '<span lang="en" class="ux-rpw">' + plain(l.en).split(/\s+/).map(function (w) { var k = w.toLowerCase().replace(/[^a-z0-9]/g, ''); return k ? '<span class="' + (heard[k] ? 'ux-wok' : 'ux-wbad') + '">' + esc(w) + '</span>' : esc(w); }).join(' ') + '</span>' +
        ' <span class="ux-rpsc">' + esc(String(x.sc)) + '%</span>';
      if (x.cr && nrm(x.cr) !== nrm(x.hd)) h += '<span class="ux-rpcr">Зөв хувилбар: <b lang="en">«' + esc(x.cr) + '»</b></span>';
      return h;
    }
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
        var me = !!l.you && !skipTurn(s, st, i), lg = st.log[i];
        if (!me) {
          h += '<div class="l2-line' + (i === st.pos && st.wait == null && !st.fin[st.pass] ? ' now' : '') + '"><div class="l2-lt"><b class="l2-who">' + esc(who2(l.who) || l.who) + ':</b> ' +
            (show ? '<span lang="en">' + rich(l.en) + '</span>' : '<span class="l2-mute">(сонсоорой)</span>') +
            (R.exam ? '' : '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(l.mn) + '</p></details>') + '</div>' + (R.exam ? '' : playBtn(l, l.who, '')) + '</div>';
        } else if (st.wait === i) {
          var sf = st.self;
          h += '<div class="l2-you" id="l2you"><p class="l2-q">Таны ээлж:</p>' + (show ? '<p class="l2-big" lang="en">' + rich(l.en) + '</p>' : '<p>' + fmt(l.mn) + '</p>' + (R.exam ? '' : '<details class="l2-mean"><summary>Бичвэр харах</summary><p lang="en">' + rich(l.en) + '</p></details>')) +
            (/\[/.test(l.en) && show ? '<p class="l2-hint">Доогуур зураастай үгийг өөрийнхөөрөө солиорой.</p>' : '') +
            (aiLine(s, i, st) ? '<p class="l2-mute">Энэ ээлжийн бичлэгийг хиймэл оюун шалгаж, ярих чадварын дүнд оруулна.</p>' : '');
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
          h += '<div class="l2-line l2-mine"><div class="l2-lt"><b class="l2-who">' + esc(who2(l.who) || l.who) + ':</b> ' + uxRpLine(l, s, i) + '</div>' +
            (lg && lg.url ? '<button type="button" data-a="playurl" data-u="' + esc(lg.url) + '" aria-label="' + T.myRec + '">▶</button>' : '') + '</div>' +
            (aiLine(s, i, st) ? '<p class="l2-ai" id="l2ai-' + esc(s.id + '.l' + i) + '">' + esc((R.exam && X ? X.aiText : aiText)(spBox(true).sp[s.id + '.l' + i])) + '</p>' : '');
        }
      });
      h += '</div>';
      // Түнш мөр тоглож дуусаагүй байхад өөр ▶ дарсан, эсвэл хөтчийн дуу гацсан үед үргэлжлүүлэх зам (e1 I2)
      if (st.pos >= 0 && st.wait == null && !st.fin[st.pass] && !st.playing) h += '<button type="button" class="l2-primary l2-wide" data-a="rp-cont">' + T.cont + '</button>';
      if (st.pos === -1) h += '<button type="button" class="l2-primary l2-wide" data-a="rp-start">Эхлэх</button>';
      if (st.fin[st.pass]) {
        h += '<p class="l2-fb l2-good">Сайн байна! Яриа дууслаа.</p><div class="l2-row">' + (R.exam ? '' : '<button type="button" data-a="rp-start">Яриаг дахин эхлүүлэх</button>') +
          (st.pass < passes.length - 1 ? '<button type="button" class="l2-primary" data-a="rp-pass" data-n="' + (st.pass + 1) + '">' + (st.pass + 2) + '-р удаа: ' + (passes[st.pass + 1].showText !== false ? 'бичвэртэй' : 'бичвэргүй') + '</button>' : '') + '</div>';
        // Бичлэгийн яриа танисан бичвэр байвал ✓ / ✗ (v2 personas I4)
        if (Array.isArray(s.need) && s.need.length && !R.exam) h += needList(s.need, heardOf(st), s.needShow);   // 12-30: need тоо (2) байхад алдаа өгдөг байсан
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
    // `grade: "ai"` мөрийг зөвхөн сүүлийн (ихэвчлэн бичвэргүй) удаад хиймэл оюунаар шалгана
    function aiLine(s, i, st) { var l = s.lines[i]; return !!(l && l.you && l.grade === 'ai' && st.pass === passes(s).length - 1 && !skipTurn(s, st, i)); }
    // passes[n].only: [мөрийн дугаар]: энэ удаад зөвхөн эдгээр ээлжийг суралцагч хэлнэ. Бусад ээлжийг жишээ дуугаар тоглуулна (u2_elt S15)
    function skipTurn(s, st, i) { var p = passes(s)[st.pass] || {}; return !!(p.only && s.lines[i] && s.lines[i].you && p.only.indexOf(i) < 0); }
    function needArr2(n) { return Array.isArray(n) ? n : []; }
    function lineNeed(s, l) { var t = plain(l.en); return needArr2(s.need).filter(function (g) { return U.needCheck(t, [g]).ok; }); }
    function heardOf(st) { return Object.keys(st.log || {}).map(function (n) { return (st.log[n] && st.log[n].transcript) || ''; }).join(' ').trim(); }
    function noText(s) { return !passes(s).some(function (p) { return p.showText !== false; }); }
    function rpRedraw(s, focusSel) { redrawBody(focusSel); }
    function rpNext(s) {
      var st = S(s.id);
      st.pos++; st.self = false; st.modelOn = false; st.playing = false;
      if (st.pos >= s.lines.length) { st.wait = null; st.fin[st.pass] = true; st.pos = s.lines.length - 1; rpRedraw(s, '[data-a="rp-start"]'); announce('Сайн байна! Яриа дууслаа.'); return; }
      var l = s.lines[st.pos];
      if (l.you && !skipTurn(s, st, st.pos)) { st.wait = st.pos; rpRedraw(s, noMic ? '[data-a="rp-self"]' : '[data-a="rp-rec"]'); announce('Таны ээлж: ' + (passes(s)[st.pass].showText !== false ? plain(l.en) : plain(l.mn))); return; }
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
      player.stop(); srStop(); revokeAll(); clearInterval(tmr); testPause(); if (X) X.pause();
      if (root && root.classList) root.classList.remove('l2-dashv', 'l2-ot');
      otClear();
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
          // exam2.js ачаалагдаагүй ч давтлагын хичээл (Д1) энгийн хичээл шиг нээгдэнэ (exam2_code S7)
          if (xKind(L)) return examReady().then(function (x) { if (my !== navSeq) return null; if (x) return x.open(el, id, L, stepId, my); return L.kind === 'review' ? startLesson(el, id, L, stepId) : offlineCard(el, id); });
          return startLesson(el, id, L, stepId);
        });
      });
    }
    // Хичээлийн дэлгэцийг эхлүүлнэ. extra.steps — харуулах алхам (давтлагын горим), extra.r — R-д нэмэх талбар (R.exam, R.rvw)
    function startLesson(el, id, L, stepId, extra) {
          extra = extra || {};
          var steps = extra.steps || (L.split2 && L.split2.steps && !extra.r ? L.split2.steps.slice() : L.steps.slice());   /* fix11 split */
          // «Дараа тохируулъя» гэсэн англи гарын алхам зөвхөн дараагийн хичээлийн эхэнд нэг удаа гарна (SCHEMA §4)
          if (P.kbd && P.kbd.next === id && !P.done[id]) { var k = U.clone(P.kbd.step); k.id = 'kbd'; steps.unshift(k); }
          var AM = {}; (L.audio || []).forEach(function (a) { AM[a.id] = a; });
          var pos = P.pos[id], i = 0, resumed = false;
          if (stepId) { steps.forEach(function (s, j) { if (s.id === stepId) i = j; }); if (P.res[id]) freshStep(id, stepId); }
          else if (pos && !P.done[id] && pos.i > 0) { steps.forEach(function (s, j) { if (s.id === pos.id) i = j; }); resumed = i > 0; }
          R = U.assign({ kind: 'lesson', lid: id, L: L, steps: steps, i: i, AM: AM, st: {}, items: {}, sw: {}, seqs: {}, pl: [], resumed: resumed && !extra.r, t0: Date.now() }, extra.r); player.alias = L.recast || null;
          tmOpen(id);
          ev('lesson_open', { lid: id, step: steps[i].id, res: resumed ? 1 : 0 });
          drawStep(true);
    }
    function lockedView(el, id) {
      if (b2Id(id) && !b2Open()) {   // b2_site v1: Ахисан шат бэлтгэгдэж байна
        R = { kind: 'locked', lid: id, pl: [], st: {}, items: {}, sw: {}, seqs: {} };
        el.innerHTML = '<div class="l2-card ol-soon">' + olL('h2', 'b2.soon', null, 'l2-h', ' tabindex="-1"') + olL('p', 'b2.soonp') + '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>';
        focusHead(); return;
      }
      if (b1Id(id) && !b1Open()) {   // b1_site v1: Дунд шат бэлтгэгдэж байна
        R = { kind: 'locked', lid: id, pl: [], st: {}, items: {}, sw: {}, seqs: {} };
        el.innerHTML = '<div class="l2-card ol-soon">' + olL('h2', 'b1.soon', null, 'l2-h', ' tabindex="-1"') + olL('p', 'b1.soonp') + '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>';
        focusHead(); return;
      }
      if (a2Id(id) && !a2Open()) {   // a2_site v1: Суурь шат бэлтгэгдэж байна
        R = { kind: 'locked', lid: id, pl: [], st: {}, items: {}, sw: {}, seqs: {} };
        el.innerHTML = '<div class="l2-card ol-soon">' + olL('h2', 'a2.soon', null, 'l2-h', ' tabindex="-1"') + olL('p', 'a2.soonp') + '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>';
        focusHead(); return;
      }
      var m = meta(id), paidLock = isPaidLesson(id) && !paid();
      R = { kind: 'locked', lid: id, pl: [], st: {}, items: {}, sw: {}, seqs: {} };
      var title = m ? ztC4Lab(m) + ' · ' + m.title : paidLock ? unitOf(id) + '-р бүлэг' : 'Хичээл';
      var h = '<div class="l2-card"><h2 class="l2-h" tabindex="-1">🔒 ' + esc(title) + '</h2><p>' + esc(lockReason(id) || 'Энэ хичээл одоохондоо нээгдээгүй байна') + '.</p>';
      if (!paidLock) {
        var p = prevOf(id), nu = nextUp();
        if (p && p.hasHw && P.done[p.id] && !hwSent(p.id)) h += '<button type="button" class="l2-primary l2-wide" data-a="hw" data-l="' + esc(p.id) + '">' + esc(ztC4Ref(p)) + ' хичээлийн гэрийн даалгавар хийх</button>';
        else if (nu) h += '<button type="button" class="l2-primary l2-wide" data-a="' + (nu.kind === 'hw' ? 'hw' : 'open') + '" data-l="' + esc(nu.id) + '">' + (nu.kind === 'hw' ? esc(ztC4Ref(meta(nu.id))) + ' хичээлийн гэрийн даалгавар хийх' : 'Дараагийн хичээл: ' + esc(ztC4Lab(meta(nu.id)))) + '</button>';
        h += '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
      }
      if (paidLock && !token()) h += '<p>Энэ хичээлийг үзэхийн тулд Google-ээр нэвтэрч, эрх аваарай.</p><p><a class="l2-btna" href="member.html">Google-ээр нэвтрэх</a></p>';   // site6a (ux_a 8)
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
      if (otLayout()) {   // §26: нимгэн явцын зураас; ⏩ горим, ⏸ түр зогсоох
        var s0 = R.steps[R.i], last = R.i === n - 1, hint = otAuto() && (st.get('otHint', 0) || 0) < 1 && !(s0 && s0.start && !S(s0.id).t7go);   /* lesson_fix2_patch: нэг удаа */
        if (hint) st.set('otHint', (st.get('otHint', 0) || 0) + 1);
        return '<div class="l2-top"><button type="button" class="l2-x" data-a="exit" aria-label="' + T.exit + '"><span aria-hidden="true">✕</span><span class="l2-xt"> ' + T.exit + '</span></button>' +
          '<div class="l2-tt"><b aria-label=\"' + esc(ztC4Lab(L)) + '\">' + esc(ztC4Short(L)) + '</b><span class="l2-ttl"> ' + esc(L.title) + '</span></div>' + otAutoBtn() + (otAuto() ? otPauseBtn() : '') + (s0 && s0.type === 'result' ? '' : speedBtn()) + '</div>' +
          '<div class="l2-prog l2-slim" role="progressbar" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (R.i + 1) + '" aria-label="Алхам ' + (R.i + 1) + ' / ' + n + '"><i style="width:' + Math.round(100 * (R.i + 1) / n) + '%"></i></div>' +
          '<p class="l2-pname">' + (L.headGoal ? 'Зорилго: ' + esc(L.headGoal) + ' · ' + (R.i + 1) + '/' + n : 'Алхам ' + (R.i + 1) + ' / ' + n + (s0 && s0.min ? ' · ~' + s0.min + ' минут' : '')) + (last && n > 2 ? ' · <b>Сүүлийн алхам</b>' : '') + '</p>' +
          (hint ? '<p class="l2-note l2-othint">Хичээл өөрөө үргэлжилнэ. Түр зогсоох бол <span aria-hidden="true">⏸</span>, өөрөө үргэлжлэхийг удаашруулах эсвэл унтраах бол <span aria-hidden="true">⏩</span>, дууг удаан сонсох бол <span aria-hidden="true">🐢</span> товчийг дараарай.</p>' : '');
      }
      return '<div class="l2-top"><button type="button" class="l2-x" data-a="exit" aria-label="' + T.exit + '">✕ ' + T.exit + '</button>' +
        '<div class="l2-tt"><b aria-label=\"' + esc(ztC4Lab(L)) + '\">' + esc(ztC4Short(L)) + '</b><span class="l2-ttl"> ' + esc(L.title) + '</span></div>' + (R.exam && X ? X.topRight() : R.steps[R.i] && R.steps[R.i].type === 'result' ? '<span></span>' : speedBtn()) + '</div>' +
        '<div class="l2-prog" role="progressbar" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (R.i + 1) + '" aria-label="Алхам ' + (R.i + 1) + ' / ' + n + '">' +
        R.steps.map(function (s, j) { return '<i class="' + (j < R.i ? 'done' : j === R.i ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    }
    function bodyHtml() {
      var s = R.steps[R.i], mid = (function () { for (var k = 0; k < R.steps.length; k++) if (R.steps[k].pause) return k; return Math.floor(R.steps.length / 2); })();   /* lesson_fix3: pause */
      R.pl = []; R.items = {}; R.sw = {}; R.seqs = {}; R.relisten = {};
      var h = (R.i === 0 && ztC4Unit(R.L) && R.L.kind !== 'exam' ? '<p class="l2-unit">' + esc(ztC4Unit(R.L)) + (ztC4Tag(R.L) ? ' · <span class="l2-tag">' + ztC4Tag(R.L) + '</span>' : '') + '</p>' : '') + '<p class="l2-ltitle">' + esc(ztC4Lab(R.L) + ' · ' + R.L.title) + '</p>' + (R.i === 0 && R.L.goal ? '<p class="l2-goal">' + fmt(R.L.goal) + '</p>' : '') + '<p class="l2-stepno">Алхам ' + (R.i + 1) + ' / ' + R.steps.length + (R.exam ? '' : ' · ' + (s.min || 1) + ' минут') + '</p>' +
        '<h2 class="l2-h" tabindex="-1">' + fmt(s.title) + '</h2>' + (s.instr ? '<p class="l2-instr">' + fmt(s.instr) + '</p>' : '') + ((R.exam || R.rvw) && X ? X.stepNote(s) : '');
      var fn = STEP[s.type];
      var body = fn ? fn(s) : notesHtml(s.notes) + exHtml(s.exercise, s.id + '.x');
      var consumed = { dialogue: 1, context: 1, read: 1, shop: 1 };   // try7a: shop алхам scene-ээ өөрөө харуулна (давхардал, эзэн 2026-12-05)
      if (s.scene && !consumed[s.type] && s.type !== 'roleplay') h += '<p class="l2-scene">' + fmt(s.scene) + '</p>';
      if (s.img && !consumed[s.type] && img(s.img, true)) h += '<figure class="l2-fig">' + img(s.img, true) + '</figure>';
      h += body + (s.type === 'grammar' ? '' : seeHtml(s.see));   // grammar_see v1: давтлага, Г хичээлийн алхамд ч
      var used = { letters_lookalike: 1, alphabet: 1, numbers: 1, dialogue: 1, vocab: 1, phrases: 1, exercise: 1, prepare: 1, repeat: 1 };
      if (!used[s.type] && s.notes) h += notesHtml(s.notes);
      if (s.errors && !{ grammar: 1, vocab: 1, phrases: 1, write: 1 }[s.type]) h += errorsHtml(s.errors);
      if (((s && s.pause) || (R.i === mid && !R.steps.some(function (x) { return x.pause; }))) && R.steps.length > 4 && !R.exam) h += '<p class="l2-note l2-pausept">⏸ ' + T.stopHere + '</p>';   // a2_site v1: тэмдэг бүрт (хоёр дахь ⏸)
      return h;
    }
    function navHtml() {
      var last = R.i === R.steps.length - 1;
      if (otOn()) return '<div class="l2-nav">' + (R.i > 0 ? '<button type="button" class="l2-bk2" data-a="back" aria-label="Өмнөх алхам: ' + esc(plain(R.steps[R.i - 1].title)) + '"><span aria-hidden="true">‹</span> ' + T.prevStep + '</button>' : '<span></span>') +
        '<button type="button" class="l2-primary" data-a="next">' + (last ? T.finish : T.next) + '</button></div>';   // §26: нэг үндсэн товч, «Буцах» жижиг
      return '<div class="l2-nav">' + (R.i > 0 && !R.exam ? '<button type="button" data-a="back">‹ ' + T.prevStep + '</button>' : '<span></span>') +   // шалгалтад буцахгүй
        '<button type="button" class="l2-primary" data-a="next">' + ((R.exam && X && X.nextLabel()) || (last ? T.finish : T.next)) + '</button></div>';
    }
    function uxIntroHtml(L) {   /* ux1: хичээлийн танилцуулга дэлгэц */
      var i = L.intro || {};
      return '<section class="l2-step ux-intro" id="l2-body" data-type="intro">' + (i.img && img(i.img, true) ? '<div class="ux-introimg">' + img(i.img, true) + '</div>' : '') +
        (i.kicker ? '<span class="ux-kick">' + esc(i.kicker) + '</span>' : '') + '<h2 class="l2-h" tabindex="-1">' + esc(i.title || L.title || '') + '</h2>' +
        ((i.learn || []).length ? '<p class="ux-introsub">Энэ хичээлээр та дараахыг сурна:</p><ul class="ux-check">' + i.learn.map(function (t) { return '<li>' + fmt(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="ux-meta">' + (i.min ? '<p><span aria-hidden="true">⏱</span> Хугацаа: ~' + esc(String(i.min)) + ' минут' + (R.steps ? ' · ' + R.steps.length + ' алхам' : '') + '</p>' : '') +
        ((i.types || []).length ? '<p class="ux-types">' + i.types.map(function (t) { return '<span><span aria-hidden="true">' + esc(t[0]) + '</span> ' + esc(t[1]) + '</span>'; }).join('') + '</p>' : '') +
        (i.sound ? '<p class="ux-snd"><span aria-hidden="true">🔊</span> ' + fmt(i.sound) + '</p>' : '') + '</div>' +
        '<button type="button" class="l2-primary l2-wide ux-introgo" data-a="ux-intro">' + esc(i.btn || 'Хичээл эхлэх') + ' <span aria-hidden="true">→</span></button></section>';
    }
    function drawStep(first) {
      player.stop(); srStop();
      if (R.kind === 'lesson' && !R.exam && R.i === 0 && R.L && R.L.intro && !R.uxIntro && !R.resumed) { root.innerHTML = topBar() + uxIntroHtml(R.L); U.hideBrokenImgs(root); focusHead(first); return; }   /* ux1 */
      root.innerHTML = topBar() + (R.resumed && first ? '<div class="l2-note">Та ' + (R.i + 1) + '-р алхмаас үргэлжлүүлж байна. <button type="button" class="l2-link" data-a="goto" data-i="0">Эхнээс нь эхлэх</button></div>' : '') +
        '<section class="l2-step" id="l2-body" data-type="' + esc(String((R.steps[R.i] || {}).type || '')) + '">' + bodyHtml() + '</section>' + navHtml();
      U.hideBrokenImgs(root);
      var s = R.steps[R.i];
      if (s.type === 'record' && s.compare) fillCompare(s);
      savePos();
      t7OpenOnce(s);   // 2027-01-02 (ztt-15): туршилтын хичээл эхэлснийг алхмын төрлөөс үл хамаарч нэг удаа тоолно
      if (R.exam && X) { X.decorate(root); X.onStep(first); }
      focusHead(first);
      if (!first) { try { global.scrollTo(0, 0); } catch (e) {} }
      if (opts.hashSync && global.history && global.history.replaceState && s.id !== 'kbd') { try { global.history.replaceState(null, '', '#' + R.lid + '/' + s.id); } catch (e) {} }
      if (s.type === 'match' && S(s.id).k === 0 && !S(s.id).auto) { S(s.id).auto = 1; var w0 = s.items[S(s.id).ord[0]]; if (w0) player.play(pobj(w0, 'N')); }   // SCHEMA §4: эхний үгийг тоглуулна
      otOpen(s, first);
    }
    function redrawBody(focusSel) {
      var b = doc.getElementById('l2-body'); if (!b) return;
      b.innerHTML = bodyHtml(); U.hideBrokenImgs(b); if (R.exam && X) X.decorate(b);
      otStack(); otDecor(); otNav();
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
      markDay(1);
      tmFlush();
      ev('lesson_step_done', { lid: R.lid, step: s.id });
      noteFix(R.lid, s.id);
      if (i >= R.steps.length) return finishLesson();
      R.i = i; R.resumed = false; drawStep(false);
    }
    function finishLesson() {
      if (R.exam && X) return X.finish();
      var L = R.L, id = R.lid;
      P.done[id] = P.done[id] || Date.now();
      P.pos[id] = { i: 0, id: L.steps[0].id, t: Date.now(), fin: 1 };
      if (!R.rvw) commitLesson(id);   // сул сэдвийн давтлагын хэсэгчилсэн дүн Д1-ийн дүнг дарахгүй (exam2_code N11)
      var added = addSrs((L.srs || []).map(function (x) { return U.assign({ lid: id }, x); }), id, today() + 1);
      var tm = tmFlush(id);
      ev('lesson_done', { lid: id, min: Math.round((Date.now() - R.t0) / 60000), act: tm ? Math.round(tm.act / 60000) : -1, t0: tm ? tm.t0 : 0 });
      if (tm) delete P.tm[id];
      save(); schedulePush(3000);
      endView(added);
      otEndFix();
    }
    function endView(added) {
      if (R && R.L && R.L.kind === 'try') return t7End(added);   // try7a
      newView();
      if (X && R.L && R.L.kind === 'review' && X.endView(added)) return;   // давтлагын хичээлийн төгсгөл: шалгалт руу (exam2.js)
      var L = R.L, id = R.lid, hw = L.homework, nx = nextOf(id), after = L.after || null;
      R.kind = 'end'; R.pl = [];
      if (opts.hashSync && global.history && global.history.replaceState) { try { global.history.replaceState(null, '', '#'); } catch (e) {} }   // дахин ачаалахад нүүр хуудас
      var uxPr = P.res[id] && (P.res[id].last || P.res[id]), uxPart = !!(uxPr && A.partOf(uxPr)) && R.lid === id && A.partOf(A.fromAtt(P.att[id], unitsOf(L)));   /* REP4 */
      var head = uxPart ? ztC4Ref(L) + ' хичээлийн алхмууд дууслаа, гэхдээ ихэнх асуултаа алгассан тул дүн гарсангүй. Алгассан асуултаа хийвэл дүн тань гарна.' : hw ? 'Баяр хүргэе! ' + ztC4Ref(L) + ' хичээлийн хэсэг дууслаа.' + (payLocked(nx) ? ' Гэрийн даалгавраа илгээгээрэй. Хиймэл оюун алдааг тань монголоор тайлбарлана.' : hw.paid ? ' Гэрийн даалгавраа илгээгээд 1-р бүлгийн ахицаа хараарай.' : nx ? ' Гэрийн даалгавраа илгээхэд ' + ztC4Ref(nx) + ' ' + noun(nx) + ' нээгдэнэ.' : '') : 'Баяр хүргэе! ' + ztC4Ref(L) + ' хичээл дууслаа.';
      var h = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">' + esc(head) + '</h2>' +
        (L.endNote && L.endNoteShow ? '<p>' + fmt(L.endNote) + '</p>' : '') +
        ((L.srs || []).length ? '<p>Энэ хичээлийн ' + L.srs.length + ' үг, хэллэг өдрийн давтлагад нэмэгдлээ. Маргаашнаас өдөр бүр 5 минут давтаарай.</p>' : '') +
        (P.res[id] && P.res[id].ov != null ? '<p>Хичээлийн дүн: <b>' + P.res[id].ov + '%</b>.</p>' : '') +
        '<button type="button" class="l2-wide" data-a="progress">Миний ахиц</button></div>';
      if (hw) {
        if (hwSent(id)) h += '<div class="l2-card"><p class="l2-good">✓ Гэрийн даалгавар илгээсэн.</p>' + (nx && isOpen(nx.id) ? '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + 'Дараагийн хичээл: ' + esc(ztC4Lab(nx)) + '</button>' : '') + '</div>';
        else h += '<div class="l2-card l2-hwc"><h3>Гэрийн даалгавар · ' + (hw.minutes || 10) + ' минут</h3><p>Бичих, ярих. ' +
          (payLocked(nx) ? payNextText(nx) : hw.optional ? 'Гэрийн даалгавар заавал биш: дараагийн хичээл энэ хичээлийг дуусгахад нээгдэнэ.' : hw.paid ? 'Илгээсний дараа 1-р бүлгийн анхны, сүүлийн бичлэгээ харьцуулж сонсоно.' : hwOpensText(nx)) + '</p>' +
          (hw.optional && nx && isOpen(nx.id) && !payLocked(nx)
            ? '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc((nx.kind === 'exam' ? '' : 'Дараагийн хичээл: ') + ztC4Lab(nx)) + '</button>' +
              '<button type="button" class="l2-wide" data-a="hw" data-l="' + esc(id) + '">Гэрийн даалгавар хийх (заавал биш)</button>'
            : '<button type="button" class="l2-primary l2-wide" data-a="hw" data-l="' + esc(id) + '">Гэрийн даалгавар хийх</button>' +
              '<button type="button" class="l2-wide" data-a="home">Дараа хийх</button>') + '</div>';   // fix14
      } else if (nx) {
        h += '<div class="l2-card"><p class="l2-good">' + esc(ztC4Ref(nx)) + ' ' + noun(nx) + ' нээгдлээ.</p><button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc((nx.kind === 'exam' ? '' : 'Дараагийн хичээл: ') + ztC4Lab(nx) + ' · ' + nx.title) + '</button></div>';
      }
      if (after && after.priceCard && !paid() && !after.final) h += priceCard(after, after.priceCard, id);
      root.innerHTML = h;
      focusHead();
    }

    /* ---------- Үнийн карт ---------- */
    // Төлбөр (насан туршийн эрх 39 900₮, content2/tools/pay_copy.py) нээгдэх хүртэл opts.payLive=false: «Төлбөр төлөх» нь «Төлбөрийн хэсэг удахгүй нээгдэнэ» гэж харуулна
    // (engine_hooks.md §10, §22; L2_PAY_LIVE). Нээгдсэний дараа opts.onPay → index.html?pay=les#une.
    function priceCard(after, variant, lid, laterHome) {
      var card = t7PayF(after.card), more = t7PayF(after.more), btn = after.buttons || ['Төлбөр төлөх', 'Дараа шийдье'];   // try7a: {PAY_CLOSED}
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
          R = { kind: 'hw', lid: id, L: L, H: L.homework, AM: AM, st: {}, items: {}, sw: {}, seqs: {}, pl: [], steps: L.steps }; player.alias = L.recast || null;
          ev('hw_open', { lid: id, sent: hwSent(id) ? 1 : 0 });   // §23: гэрийн даалгаврын эхлэх цаг (дуусах нь hw_submit)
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
      var h = '<div class="l2-top"><button type="button" class="l2-x" data-a="exit" aria-label="' + T.exit + '">✕ ' + T.exit + '</button><div class="l2-tt"><b aria-label=\"' + esc(ztC4Lab(L)) + '\">' + esc(ztC4Short(L)) + '</b><span class="l2-ttl"> Гэрийн даалгавар</span></div>' +
        speedBtn() + '</div>' + '<h2 class="l2-h" tabindex="-1">Гэрийн даалгавар · ' + (H.minutes || 10) + ' минут</h2>';
      if (needLogin) h += '<div class="l2-card l2-login"><p>Гэрийн даалгавраа хадгалж, хиймэл оюунаар шалгуулахын тулд нэвтэрээрэй. Нэвтрэх нь үнэгүй. Одоог хүртэлх ахиц тань алга болохгүй.</p><div id="l2-signin"></div></div>';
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
      if (L.login && !token()) errs.push('Эхлээд нэвтэрээрэй.');
      var mnF = []; (w.fill || []).forEach(function (row) { row.forEach(function (x) { if (x && x.p != null) mnF.push(!!x.mn); }); });
      var cyr = R.hv.vals.some(function (v, j) { return !mnF[j] && U.hasCyr(v); }) || Object.keys(R.hv.typed).some(function (k) { return R.hv.sp[k] && R.hv.sp[k].method === 'typed' && U.hasCyr(R.hv.typed[k]); });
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
      // Дараагийн хичээл төлбөртэй, төлөөгүй: «1Б нээгдлээ» биш, үнэгүй хэсгийн төгсгөлийн дэлгэц (үнийн карт) харуулна (engine_hooks §22)
      if (payLocked(nx)) { var H2 = {}; Object.keys(H || {}).forEach(function (k) { H2[k] = H[k]; }); H2.paid = true; H = H2; }
      if (recs.length) h += '<div class="l2-card"><h3>Бичлэгийн санал</h3>' + recs.map(function (q) { return '<p class="l2-q">' + (q.i + 1) + '. ' + fmt(q.sp.task) + '</p><div class="l2-grade" id="l2rg-' + q.i + '"></div>'; }).join('') + '</div>';
      else if (stored.length && getRec() && getRec().renderGrade) h += '<div class="l2-card"><h3>Бичлэгийн санал</h3>' + stored.map(function (i) { var sp = (H.speak || [])[i] || {}; return '<p class="l2-q">' + (Number(i) + 1) + '. ' + fmt(sp.task || '') + '</p><div class="l2-grade">' + getRec().renderGrade(x.recRes[i]) + '</div>'; }).join('') + '</div>';
      // Бүлгийн эхний ба сүүлийн бичлэгийн харьцуулалт (unitN_first ↔ unitN_last), төлбөртэй/төгсгөлийн дэлгэцээс бусад үед (u2_ux S11)
      var lastTag = ''; (H.speak || []).forEach(function (sp) { if (/^unit\d+_last$/.test(sp.tag || '')) lastTag = sp.tag; });
      if (lastTag && !(H.paid || (L.after && L.after.final))) h += '<div class="l2-card l2-cmp" id="l2-ucmp"><h3>Таны ахиц</h3><p class="l2-mute">Ачаалж байна…</p></div>';
      if (H.paid || (L.after && L.after.final)) {
        root.innerHTML = h + '<div id="l2-final"></div>';
        finalInto(doc.getElementById('l2-final'));
      } else {
        h += nx ? '<div class="l2-card"><p class="l2-good">' + esc(ztC4Ref(nx)) + ' ' + noun(nx) + ' нээгдлээ.</p><button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc((nx.kind === 'exam' ? '' : 'Дараагийн хичээл: ') + ztC4Lab(nx) + ' · ' + nx.title) + '</button></div>'
          : '<div class="l2-card"><p class="l2-good">' + esc(L.unit + '-р бүлэг дууслаа.') + '</p><p>Дараагийн хичээл (давтлагын хичээл ба шалгалт) нээгдэхэд нүүр хуудсанд харагдана. Тэр болтол өдрийн давтлагаа хийгээрэй.</p>' +
            '<button type="button" class="l2-primary l2-wide" data-a="review">Өдрийн давтлага</button></div>';
        h += '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
        root.innerHTML = h;
      }
      if (doc.getElementById('l2-signin')) { try { opts.onSignIn(doc.getElementById('l2-signin'), function () { flushOutbox().then(function () { if (R && R.lid === id) hwResult(P.hw[id] || x); }); }); } catch (e) {} }
      focusHead();
      if (doc.getElementById('l2-ucmp')) unitCompare(lastTag);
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
    function unitCompare(tag) {
      var my = navSeq;
      return Promise.all([recdb.get(tag.replace(/_last$/, '_first')), recdb.get(tag)]).then(function (got) {
        var box = doc.getElementById('l2-ucmp'); if (my !== navSeq || !box) return;
        var a = got[0] && got[0].blob ? blobUrl(got[0].blob) : '', b = got[1] && got[1].blob ? blobUrl(got[1].blob) : '';
        if (!a && !b) { box.parentNode.removeChild(box); return; }
        box.innerHTML = '<h3>Таны ахиц</h3><p>' + (a ? 'Бүлгийн эхний бичлэгээ сүүлийн бичлэгтэйгээ харьцуулж сонсоорой.' : 'Бүлгийн эхний бичлэг энэ утсанд хадгалагдаагүй байна. Өнөөдрийн бичлэгээ сонсоорой.') + '</p><div class="l2-row">' +
          (a ? '<button type="button" class="l2-primary" data-a="playurl" data-u="' + esc(a) + '">▶ Бүлгийн эхний бичлэг</button>' : '') +
          (b ? '<button type="button" class="l2-primary" data-a="playurl" data-u="' + esc(b) + '">▶ Бүлгийн сүүлийн бичлэг</button>' : '') + '</div>';
      }).catch(function () { var box = doc.getElementById('l2-ucmp'); if (box && box.parentNode) box.parentNode.removeChild(box); });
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
        if (L.kind === 'try') { R = { kind: 'lesson', lid: id, L: L, steps: L.steps || [], i: 0, st: {}, items: {}, sw: {}, seqs: {}, pl: [], AM: {}, t7direct: 1 }; endView(); otEndFix(); return null; }   /* final_integration §2: #u0_0/end = the normal showcase end screen */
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
        var h = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">' + fmt(after.endTitle || 'Баяр хүргэе! Та үнэгүй хичээлүүдийг бүгдийг нь дуусгалаа.') + '</h2><p>' + fmt(after.endLead || 'Үзсэн хичээлийн хэллэгүүдээ өдрийн давтлагаар үргэлжлүүлэн бататгаарай.') + '</p></div>';
        // Үнэгүй хэсэг дуусч, дараагийнх нь төлбөртэй (нээлтийн үед 1А-ын дараа). Төлсөн суралцагчид «үнэгүй 6 хичээл» гэж бичихгүй (engine_hooks §22)
        if (!after.endScreen && payLocked(nextOf(R.lid))) {
          h = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">Баяр хүргэе! Та үнэгүй хичээлүүдийг дуусгалаа.</h2><p>Та англиар мэндлэх, өөрийгөө танилцуулах дадлага хийлээ. Өдрийн давтлагаар үргэлжлүүлэн бататгаарай.</p></div>';
          list = [{ kind: 'price' }, { kind: 'later', text: 'Үзсэн хичээлүүд, өдрийн давтлага тань үнэгүй нээлттэй хэвээр үлдэнэ.' }];
        } else if (!after.endTitle && R.L.unit) h = h.replace('Та үнэгүй хичээлүүдийг бүгдийг нь дуусгалаа.', 'Та ' + R.L.unit + '-р бүлгийг дуусгалаа.');
        list.forEach(function (x) {
          if (x.kind === 'compare') {
            var a = got[0] && got[0].blob ? blobUrl(got[0].blob) : '', b = got[1] && got[1].blob ? blobUrl(got[1].blob) : '';
            if (!a && !b) return;   // хоёулаа байхгүй бол картыг харуулахгүй
            h += '<div class="l2-card l2-cmp"><h3>Таны ахиц</h3><p>' + fmt(a && b ? x.text : x.missing) + '</p><div class="l2-row">' +
              (a ? '<button type="button" class="l2-primary" data-a="playurl" data-u="' + esc(a) + '">▶ ' + esc(x.firstLabel || 'Анхны бичлэг (3-р хичээл)') + '</button>' : '') +
              (b ? '<button type="button" class="l2-primary" data-a="playurl" data-u="' + esc(b) + '">▶ ' + esc(x.nowLabel || 'Өнөөдрийн бичлэг') + '</button>' : '') + '</div></div>';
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


    /* =============== Хичээлийн дүн, «Миний ахиц», 7 хоногийн шалгалт (review/assessment_design.md v1.3) =============== */
    var RECO = [
      '«{t}» алхмыг 🐢 удаан хурдаар дахин сонсоод асуултад хариулаарай.',
      '«{t}» алхмын үг, хэллэгийг дахин сонсоод дагаж хэлээрэй.',
      '«{t}» алхмыг дахин хийгээрэй. Алдсан асуултын тайлбарыг анхааралтай уншаарай.',
      '«{t}» алхмыг дахин хийгээрэй. Дагаж хэлэх мөрүүдийг хэлж бичлэг хийгээд жишээтэй харьцуулаарай.',
      '«{t}» алхмыг дахин хийгээд бичвэргүйгээр ярьж үзээрэй.'
    ];
    var RECO_PICK = '«{t}» алхмыг дахин сонсоод зөв авиаг сонгоорой.';
    var PLAN = [
      'Сонсох (5 минут): {c} хичээлийн {n}-р алхмыг 🐢 удаан хурдаар дахин сонсоорой.',
      'Шинэ үг (5 минут): {c} хичээлийн {n}-р алхмын үг, хэллэгийг сонсоод дагаж хэлээрэй.',
      'Дүрэм (5 минут): {c} хичээлийн {n}-р алхмын дасгалыг дахин хийгээрэй.',
      'Дуудлага (5 минут): {c} хичээлийн {n}-р алхмын мөрүүдийг хэлж бичлэг хийгээд жишээтэй харьцуулаарай.',
      'Ярих (10 минут): {c} хичээлийн {n}-р алхмыг бичвэргүйгээр дахин хийгээрэй.'
    ];
    var PLAN_PICK = 'Дуудлага (5 минут): {c} хичээлийн {n}-р алхмыг дахин сонсоод зөв авиаг сонгоорой.';
    var PLAN_MIN = [5, 5, 5, 5, 10];
    // Дүнгийн түвшин бүрт нэг урамшууллын өгүүлбэр (as_ux_mn Ч3)
    function cheer(ov) {
      if (ov == null) return '';
      if (ov >= 80) return 'Маш сайн! Та энэ хэсгийг сайн ойлгожээ.';
      if (ov >= 50) return 'Сайн байна! Ихэнх асуултад зөв хариуллаа. Доорх зөвлөмжийг хийвэл дүн тань улам өснө.';
      return 'Эхний оролдлогод алдах нь хэвийн. Давтах тусам дүн тань өснө.';
    }
    // «2-р алхам» мөрийн төгсгөлд тасрахгүй (as_ux_mn Б11)
    function nw(h) { return String(h).replace(/(\d+)-р /g, '<span class="l2-nw">$1-р</span> '); }
    function nOk(r) { var a = 0, b = 0; for (var i = 0; i < 4; i++) { a += r.sk[i][0]; b += r.sk[i][1]; } return { ok: a, n: b }; }
    // Хичээлийн алхам бүрийн дүнтэй асуултын тоо (чадвар 0–3; харилцан холбох дасгалын хос бүр нэг асуулт)
    var UNITS = {};
    function unitsOf(L) {
      if (!L || !L.id) return {};
      if (UNITS[L.id]) return UNITS[L.id];
      var u = {};
      ((L.split2 && L.split2.steps) || L.steps || []).forEach(function (s) {   /* fix11 split */
        if (s.type === 'setup' || s.type === 'result' || s.type === 'pbreak') return;
        var c = [0, 0, 0, 0];
        var walk = function (o) {
          if (Array.isArray(o)) return o.forEach(walk);
          if (!o || typeof o !== 'object') return;
          if (o.k && o.skill) { var si = A.SK.indexOf(o.skill); if (si >= 0 && si < 4 && o.k !== 'say' && o.k !== '_recall') c[si] += o.k === 'match' ? (o.pairs || []).length : 1; return; }
          Object.keys(o).forEach(function (k) { walk(o[k]); });
        };
        walk(s);
        if (c.some(function (x) { return x; })) u[s.id] = c;
      });
      return (UNITS[L.id] = u);
    }
    // Нэг чадварын мөр: нэр, (5-аас олон асуулттай бол) зураас ба хувь, эс бөгөөс «Сайн/Дунд/Анхаарах»; дүнгүй бол шалтгаан.
    function skillRow(r, i, why0) {
      var v = A.show(r, i), x = r.sk[i] || [0, 0], k = i === 3 && r.pa ? r.pa[1] || 0 : 0, sp = r.sp && r.sp[i] ? r.sp[i] : 0;
      var cnt = i === 4 ? 'хиймэл оюун, ' + x[1] + ' бичлэг' : x[1] + ' асуулт' + (sp ? ', ' + sp + ' нь алгассан' : '') + (k ? ', хиймэл оюуны ' + k + ' оноо' : '');
      if (i < 4 && x[1] > 0 && sp >= x[1]) return '<li><span class="l2-bl">' + A.SKN[i] + '</span><span class="l2-bv l2-mute">алгассан — дүнгүй</span>' +
        '<span class="l2-bwhy">Энэ хэсгийн ' + x[1] + ' асуултыг бүгдийг алгассан тул дүн гаргаагүй.</span></li>';   // эцсийн шалгалт C-D7
      var why = '';
      if (!v) why = i === 4 ? A.SS_TXT[r.ss] || A.SS_TXT.none : why0 || 'энэ удаа ' + A.SKG[i] + ' асуулт байгаагүй';
      else if (v.ai) why = 'хиймэл оюуны ойролцоо үнэлгээ';
      return '<li><span class="l2-bl">' + A.SKN[i] + '</span>' + (!v ? '<span class="l2-bv l2-mute">дүнгүй</span>' :
        (v.exact ? '<span class="l2-bar" aria-hidden="true"><i style="width:' + Math.max(2, v.p) + '%"></i></span>' : '') +
        '<span class="l2-bv"><b>' + esc(v.t) + '</b> <span class="l2-mute">(' + cnt + ')</span></span>') +
        (why ? '<span class="l2-bwhy">' + esc(why.charAt(0).toUpperCase() + why.slice(1)) + '.</span>' : '') + '</li>';
    }
    function barsHtml(r) { return '<ul class="l2-bars">' + A.SK.map(function (_, i) { return skillRow(r, i); }).join('') + '</ul>'; }
    var BAND_NOTE = 'Асуулт таваас цөөн бол хувь биш, «Сайн» (80%-иас дээш), «Дунд» (50–79%), «Анхаарах» (50%-иас доош) гэж харуулна.';
    function hasShadow(s) { return !!(s && s.shadow && s.shadow.lines && s.shadow.lines.length); }
    STEP.result = function (s) {
      if (R.exam && X) return X.result(s);   // шалгалтын дүн: хэсэг тус бүрээр, тэнцсэн эсэх (exam2.js)
      var r = A.fromAtt(P.att[R.lid], unitsOf(R.L)), added = commitMistakes(R.lid), c = nOk(r), sk = A.skipped(r), prev = P.res[R.lid], h = '';
      var uxSt = R.steps.filter(function (x) { return x.type !== 'result' && x.type !== 'setup'; }), uxSkipSt = uxSt.filter(function (x) { return r.stN && r.stN[x.id] && r.spS && r.spS[x.id] >= r.stN[x.id]; });
      if (c.n) h += '<p class="ux-stp"><b>Хариулсан асуулт: ' + (c.n - sk) + ' / ' + c.n + '</b></p>';   /* ux5: хуваагч зөрдөг байсан */   /* REP4 */
      if (A.partOf(r)) {   /* REP4: ихэнхийг алгассан → «Дутуу» */
        var cN = nOk(r), uxFirst = -1;
        R.steps.forEach(function (x, j) { if (uxFirst < 0 && r.spS && r.spS[x.id]) uxFirst = j; });
        h += '<div class="l2-card ux-part"><h3>Хичээл дутуу байна</h3><p>' + (cN.n - sk ? cN.n + ' асуултаас ' + (cN.n - sk) + ' асуултад л хариулсан, ' + sk + ' асуултыг алгассан. ' : cN.n + ' асуултын алинд нь ч хариулаагүй байна. ') +
          'Ихэнх асуултаа алгассан тул дүн тооцоогүй. Алгассан асуултыг буруу гэж тооцохгүй.</p><p>Алгассан асуултаа хийвэл дүн тань гарна.</p>' +
          (uxFirst >= 0 ? '<button type="button" class="l2-primary l2-wide" data-a="redo" data-i="' + uxFirst + '">Алгассан асуултаа хийх</button>' : '') + '</div>';
      } else if (r.ov == null && !r.sk[4][1]) {
        h += '<div class="l2-card"><p>Энэ хичээлд дүн гаргах асуулт байхгүй эсвэл та хариулаагүй. Дараагийн хичээлээ үргэлжлүүлээрэй.</p></div>';
      } else {
        h += '<div class="l2-card l2-resc"><div class="l2-resh"><span class="l2-big2">' + (r.ov == null ? '—' : r.ov + '%') + '</span><span><b>Нийт дүн</b><br>' +
          (c.n ? (c.n - sk) + ' хариулсан асуултаас ' + (c.ok ? c.ok + ' нь эхний оролдлогоор зөв байлаа.' : 'эхний оролдлогоор зөв хариулт гараагүй.') : 'Энэ удаа асуултад хариулаагүй.') + '</span></div>' +
          (r.ov != null ? '<p>' + esc(cheer(r.ov)) + '</p>' : '') +
          (sk ? '<p class="l2-mute">Та ' + sk + ' асуултыг алгассан. Алгассан асуултыг буруу гэж тооцохгүй, дүнд оруулаагүй.</p>' : '') +
          barsHtml(r) + '<p class="l2-mute">Нийт дүнд зөвхөн асуултын хариулт орно. Ярих чадварыг тусад нь харуулна. ' + BAND_NOTE + '</p></div>';
      }
      if (prev && prev.ov != null) h += '<p class="l2-note">Та энэ хичээлийг өмнө нь дуусгасан. «Миний ахиц» хэсэгт анхны оролдлогын дүн (' + prev.ov + '%) хадгалагдана.</p>';
      var w = A.weakest(r);
      if (w.length) {
        var si = w[0].i, sid = goSteps(R.steps, r.ms)[si], idx = -1;
        R.steps.forEach(function (x, j) { if (x.id === sid) idx = j; });
        var reco = si === 3 && idx >= 0 && !hasShadow(R.steps[idx]) ? RECO_PICK : RECO[si];
        h += '<div class="l2-card l2-next"><h3>Дараа нь</h3><p>Илүү анхаарах чадвар: <b>' + A.SKN[si] + ' (' + esc(A.show(r, si).t) + ')</b>. ' +
          (idx >= 0 ? fmt(reco.replace('{t}', plain(R.steps[idx].title))) : 'Өдрийн давтлагаа өдөр бүр хийгээрэй.') + '</p>' +
          (idx >= 0 ? '<button type="button" class="l2-wide" data-a="redo" data-i="' + idx + '">' + nw((idx + 1) + '-р алхмыг дахин хийх') + '</button>' : '') + '</div>';
      } else if (r.ov != null) h += '<div class="l2-card l2-next"><h3>Дараа нь</h3><p>Дүнтэй бүх чадвар 80% ба түүнээс дээш байна. Сайн байна! Дараагийн хичээлээ үргэлжлүүлээрэй.</p></div>';
      var uxSee = [], uxSeen = {};   /* REP4 §19.3 */
      R.steps.forEach(function (x) { (x.see || []).forEach(function (y) { if (y && /^g:/.test(y.to) && !uxSeen[y.to]) { uxSeen[y.to] = 1; uxSee.push(y); } }); });
      if (uxSee.length) h += seeHtml(uxSee.slice(0, 4)).replace('Холбоотой: дэлгэрэнгүй үзэх', 'Энэ хичээлийн дүрмийг давтах (Дүрмийн сан)');
      if (!R.exam && R.L.kind !== 'exam') h += '<div class="l2-card ux-talk"><h3>Криста — ярианы багш</h3><p>Багш Криста энэ хичээлийн хэллэг, дүрмийг ярианд дадлагажуулж, алдааг тань монголоор тайлбарлана.</p>' +
        '<a class="l2-wide l2-btnlink" href="tutor.html#lesson=' + esc(R.L.id || '') + '">Кристатай ярьж дадлагажих</a></div>';   /* REP4 §9 */
      if (added) h += '<p class="l2-note">Алдсан асуултын ' + added + ' хэллэгийг өнөөдрийн давтлагад нэмлээ.</p>';
      if (s.scope === 'unit' && INDEX) {
        var rows = (INDEX.lessons || []).filter(function (m) { return m.unit === R.L.unit && !xKind(m); }).map(function (m) {
          var x = m.id === R.lid && !(prev && prev.ov != null) ? r : P.res[m.id], cn = x && x.sk ? nOk(x).n : 0;
          return '<li><span>' + esc(ztC4Lab(m) + ' · ' + m.title) + '</span><b>' + (!x || x.ov == null || cn < A.PCT_N ? '—' : x.ov + '%') + (cn ? ' <span class="l2-mute">(' + cn + ' асуулт)</span>' : '') + '</b></li>';
        }).join('');
        h += '<div class="l2-card"><h3>' + esc(R.L.unit + '-р бүлгийн дүн') + '</h3><ul class="l2-ulist">' + rows + '</ul><p class="l2-mute">Таваас цөөн асуулттай хичээлд «—» гэж харуулна.</p></div>';
      }
      var hw = R.L.homework, nx = nextOf(R.lid);
      if (hw) h += '<div class="l2-card"><h3>Гэрийн даалгавар</h3><p>Хичээлийн дараа ' + (hw.minutes || 10) + ' минут орчим гэрийн даалгавар хийнэ: бичих, ярих. ' +
        (payLocked(nx) ? payNextText(nx) : hw.optional ? 'Гэрийн даалгавар заавал биш: дараагийн хичээл энэ хичээлийг дуусгахад нээгдэнэ.' : hw.paid ? 'Илгээсний дараа 1-р бүлгийн ахицаа харна.' : hwOpensText(nx)) + '</p></div>';
      else if (nx) h += '<p class="l2-note">«' + T.finish + '» товчийг дарахад дараагийн ' + noun(nx) + ' нээгдэнэ.</p>';
      return h;
    };
    /* Хичээл дуусахад: анхны оролдлогын дүнг хадгална (дахин хийсэн нь дүнг өсгөхгүй, as_elt I4, as_ux_mn Ч17).
       Ярих чадвар өмнө нь дүнгүй байсан бол (нэвтрээгүй г.м.) шинэ оролдлогын хиймэл оюуны оноог нэмнэ. Алдааг давтлагад, өдрийг тэмдэглэнэ. */
    function commitLesson(id) {
      commitMistakes(id);
      var a = P.att[id], r = A.fromAtt(a, unitsOf(R.L)), prev = P.res[id], na = (prev && prev.a || 0) + 1;
      queueIds(a, { lid: id, a: na });
      if (!prev || (prev.ov == null && r.ov != null)) P.res[id] = { t: Date.now(), a: na, a1: na, ov: r.ov, sk: r.sk, pa: r.pa, sp: r.sp, ss: r.ss, ms: r.ms, go: goSteps(R.L.steps, r.ms) };
      else {
        prev.a = na; prev.last = { t: Date.now(), ov: r.ov, sk: r.sk, sp: r.sp, ss: r.ss, pa: r.pa };
        if (!(prev.sk[4] && prev.sk[4][1]) && (r.sk[4][1] || r.ss === 'q')) { prev.sk[4] = r.sk[4]; prev.pa = r.pa; prev.ss = r.ss; prev.a1 = na; }
        prev.t = Math.max(Date.now(), (prev.t || 0) + 1);
      }
      delete P.att[id];
      markDay(1); snapshot(); dirtyAssess();
      ev('lesson_result', { lid: id, ov: r.ov, p: A.pcts(r), ss: r.ss, sp: A.skipped(r), first: prev ? 0 : 1 });
      return P.res[id];
    }
    /* Дууссан хичээлийн алхмыг (төлөвлөгөө эсвэл «дахин хийх») сайн хийвэл төлөвлөгөөнөөс хасна (as_elt I10, as_ux_mn Ч7).
       Алхмын бүх асуултад хариулж, 80%-иас дээш эхний оролдлогоор зөв бол «засагдсан». */
    function noteFix(lid, sid) {
      if (!P.res[lid] || !P.att[lid]) return;
      var u = unitsOf(R.L)[sid]; if (!u) return;
      var tot = u.reduce(function (x, y) { return x + y; }, 0), c = 0, n = 0;
      Object.keys(P.att[lid].it).forEach(function (k) { var x = P.att[lid].it[k]; if (x[2] === sid) { n++; if (x[0]) c++; } });
      if (n >= tot && c >= 0.8 * tot) { P.fix = P.fix || {}; P.fix[lid + '|' + sid] = today(); save(); }
    }
    // Дууссан хичээлийн алхмыг дахин нээхэд тэр алхмын хуучин эхний хариултыг арилгана (шинэ оролдлого шинээр тэмдэглэгдэнэ; хадгалсан дүн өөрчлөгдөхгүй)
    function freshStep(lid, sid) {
      var a = P.res[lid] && P.att[lid]; if (!a) return;
      Object.keys(a.it).forEach(function (k) { if (a.it[k][2] === sid) delete a.it[k]; });
      save();
    }

    // Шалгалт нээгдэх эсэх. Асуултын сан хангалттай байхын тулд 3 хичээл (0.1, 0.2, 1А) дууссаны дараа (as_elt I8).
    function testAvail() {
      var ids = order().filter(function (id) { return P.done[id]; });
      if (P.testCur) return { ok: true, cur: true, ids: ids };
      if (ids.length < 3) { var m = meta(order()[2]); return { ok: false, why: 'pool', after: m ? ztC4Ref(m) : '' }; }
      var last = P.tests[P.tests.length - 1];
      if (last && today() - last.d < A.TEST_DAYS) return { ok: false, why: 'wait', next: last.d + A.TEST_DAYS };
      return { ok: true, ids: ids };
    }
    function testLine(ta) {
      if (ta.ok) return ta.cur ? 'Эхэлсэн 7 хоногийн сорилоо үргэлжлүүлээрэй.' : 'Та 7 хоногийн сорилоо одоо өгч болно. Сорил 10 минут үргэлжилнэ.';
      if (ta.why === 'wait') return 'Дараагийн 7 хоногийн сорил нээгдэх өдөр: ' + A.dateMn(ta.next) + '.';
      return '7 хоногийн сорил ' + (ta.after ? ta.after + ' хичээлийг' : 'эхний 3 хичээлээ') + ' дуусгасны дараа нээгдэнэ. Тэр үед сорилд хангалттай олон төрлийн асуулт бүрдэнэ.';
    }
    // Илүү анхаарах чадварын даалгавар: тэр чадвар нь хамгийн бага (3-аас доошгүй асуулттай) хичээлийн алхам. Сайн давтсан алхмыг дахин санал болгохгүй.
    function planTask(si) {
      var best = null, doneT = null;
      Object.keys(P.res).forEach(function (lid) {
        var r = P.res[lid], p = A.pct(r, si), sid = r.go && r.go[si];
        if (p == null || !sid || !meta(lid)) return;
        if (si < 4 ? r.sk[si][1] + (si === 3 && r.pa ? r.pa[1] || 0 : 0) < A.WEAK_N : r.sk[4][1] < 1) return;
        var f = P.fix && P.fix[lid + '|' + sid];
        if (f) { if (f === today()) doneT = { lid: lid, sid: sid, p: p }; return; }
        if (!best || p < best.p) best = { lid: lid, p: p, sid: sid };
      });
      var x = best || doneT; if (!x) return null;
      var m = meta(x.lid), n = Number(String(x.sid).replace(/\D/g, '')) || 1, L = LESSONS[x.lid], st = null;
      if (L && L.steps) L.steps.forEach(function (s) { if (s.id === x.sid) st = s; });
      var tx = (si === 3 && st && !hasShadow(st) ? PLAN_PICK : PLAN[si]).replace('{c}', ztU7Ref(m)).replace('{n}', n);
      return { t: tx, a: 'open', l: x.lid, s: x.sid, b: n + '-р алхмыг нээх', min: PLAN_MIN[si], done: !best };
    }
    function dailyPlan(pf) {
      var out = [], due = srsDue().length, d = today();
      if (due) out.push({ t: 'Өдрийн давтлага (5 минут): ' + due + ' хэллэг давтаарай.', a: 'review', b: 'Давтлага эхлэх', min: 5 });
      else if ((P.days[d] || 0) & 2) out.push({ t: 'Өдрийн давтлага', done: true });
      var w = A.weakest(pf.acc).slice(0, 2);
      w.forEach(function (x) { var t = planTask(x.i); if (t) out.push(t); });
      var ta = testAvail(), lt = P.tests[P.tests.length - 1];
      if (ta.ok) out.push(ta.cur ? { t: '7 хоногийн сорил: эхэлсэн сорилоо дуусгаарай.', a: 'wtest', b: 'Сорилоо үргэлжлүүлэх', min: Math.max(1, Math.ceil(testLeft() / 60)) }
        : { t: '7 хоногийн сорил (10 минут): сорилоо өгч, ахицаа хэмжээрэй.', a: 'wtest', b: 'Сорил эхлэх', min: 10 });
      else if (lt && lt.d === d) out.push({ t: '7 хоногийн сорил', done: true });
      var nu = nextUp();
      if (nu) {
        var m = meta(nu.id), p = P.pos[nu.id];
        if (nu.kind === 'hw') out.push({ t: 'Гэрийн даалгавар (10 минут): ' + ztU7(m) + ' — ' + m.title + (/[.?!…]$/.test(m.title || '') ? ' ' : '. ') + 'Гэрийн даалгавраа илгээгээрэй.', a: 'hw', l: nu.id, b: 'Гэрийн даалгавар хийх', min: 10 });
        else if (p && p.i > 0 && !p.fin) out.push({ t: 'Хичээл: ' + ztU7(m) + ' — ' + m.title + (/[.?!…]$/.test(m.title || '') ? ' ' : '. ') + (p.i + 1) + '-р алхмаас үргэлжлүүлээрэй.', a: 'open', l: nu.id, b: 'Үргэлжлүүлэх', min: Math.max(5, Math.round((m.minutes || 15) / 2)) });
        else out.push({ t: 'Шинэ хичээл (' + (m.minutes || 15) + ' минут): ' + ztU7(m) + ' — ' + m.title + (/[.?!…]$/.test(m.title || '') ? '' : '.'), a: 'open', l: nu.id, b: 'Хичээлийг эхлэх', min: m.minutes || 15 });
      }
      return { tasks: out, weak: w, min: out.reduce(function (s, x) { return s + (x.done ? 0 : x.min || 0); }, 0) };
    }
    function taskBtn(x, primary) {
      return '<button type="button" class="l2-wide' + (primary ? ' l2-primary' : '') + '" data-a="' + x.a + '"' + (x.l ? ' data-l="' + esc(x.l) + '"' : '') + (x.s ? ' data-s="' + esc(x.s) + '"' : '') + '>' + nw(esc(x.b)) + '</button>';
    }
    function levelRing(lv) {
      return '<span class="l2-ringw" role="img" aria-label="' + esc('Түвшин ' + lv.no + ': ' + lv.of + ' хичээлээс ' + lv.done + ' нь дууссан') + '">' + A.ringSvg(lv.p, lv.done + '/' + lv.of, 'хичээл') + '</span>';
    }
    function progressCard() {
      var x = assessNow(), lv = x.lv, ta = testAvail(), any = lv.done > 0, sk = A.streak(P.days, today());
      return '<div class="l2-card l2-pcard"><div class="l2-pc">' + levelRing(lv) + '<div><h3>Миний ахиц</h3><p>' +
        (any ? 'Түвшин ' + lv.no + ': <b>' + lv.done + ' / ' + lv.of + ' хичээл</b>.' + (lv.acc != null ? ' Дундаж зөв хариулт: <b>' + lv.acc + '%</b>.' : '') + (sk ? ' Тасралтгүй хичээллэсэн өдөр: ' + sk + '.' : '') : 'Эхний хичээлээ дуусгахад таны ахиц энд гарна.') +
        '</p><p class="l2-mute">' + esc(testLine(ta)) + '</p></div></div>' +
        (ta.ok ? '<button type="button" class="l2-wide" data-a="wtest">' + (ta.cur ? 'Сорилоо үргэлжлүүлэх' : 'Сорил эхлэх') + '</button>' : '') +
        '<button type="button" class="l2-wide" data-a="progress">Ахицаа дэлгэрэнгүй харах</button></div>';
    }
    function exitBar(title) {
      return '<div class="l2-top"><button type="button" class="l2-x" data-a="home" aria-label="' + T.exit + '">✕ ' + T.exit + '</button><div class="l2-tt"><b>' + esc(title) + '</b></div><span></span></div>';
    }

    /* ---------- «Миний ахиц» ---------- */
    function progress(el) {
      bindRoot(el); var my = newView();
      el.innerHTML = LOADING;
      return ready.then(ensureIndex).then(function () {
        if (my !== navSeq) return;
        R = { kind: 'progress', st: {}, items: {}, sw: {}, seqs: {}, pl: [], chart: -1 };
        drawProgress();
        return checkQueued().then(function (ch) { if (ch && my === navSeq && R && R.kind === 'progress') drawProgress(); });
      });
    }
    var CHART_ALL = 'Дундаж';
    function chartHtml() {
      var ci = R.chart == null ? -1 : R.chart, tdays = {}; P.tests.forEach(function (t) { tdays[t.d] = 1; });
      var val = function (z) { return ci < 0 ? z.s : z.k ? z.k[ci] : null; };
      var pts = P.hist.filter(function (z) { return val(z) != null; }).map(function (z) { return { d: z.d, v: val(z), test: !!tdays[z.d] }; });
      var name = ci < 0 ? 'Дундаж зөв хариулт' : A.SKN[ci];
      var h = '<div class="l2-seg" role="group" aria-label="График дээр харуулах чадвар">' + [-1, 0, 1, 2, 3, 4].map(function (i) {
        return '<button type="button" data-a="chart" data-i="' + i + '" aria-pressed="' + (i === ci) + '">' + esc(i < 0 ? CHART_ALL : A.SKN[i]) + '</button>';
      }).join('') + '</div>';
      if (pts.length >= 2) {
        h += '<div class="l2-chartw">' + A.lineSvg(pts, 'l2ln', name) + '</div><p class="l2-mute">Шугам нь «' + esc(name) + '» хэсгийн хувийг өдөр бүрээр харуулна. Дугуй цэг нь хичээл хийсэн өдөр, дөрвөлжин цэг нь сорил өгсөн өдөр.</p>';
      } else h += '<p>' + esc(name) + ': хоёр өөр өдөр дүн гарахад өөрчлөлт энд харагдана.</p>';
      var cell = function (v) { return v == null ? '—' : v + '%'; };
      h += '<details class="l2-exmp"><summary>Хүснэгтээр харах</summary><div class="l2-tscroll"><table class="l2-hist"><thead><tr><th scope="col">Огноо</th><th scope="col">' + CHART_ALL + '</th>' +
        A.SKN.map(function (s) { return '<th scope="col">' + s + '</th>'; }).join('') + '</tr></thead><tbody>' +
        P.hist.slice(-30).reverse().map(function (z) { return '<tr><td>' + esc(A.dateMn(z.d, true)) + '</td><td>' + cell(z.s) + '</td>' + A.SK.map(function (_, i) { return '<td>' + cell(z.k ? z.k[i] : null) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div></details>';
      return h;
    }
    function drawProgress(focusSel) {
      var x = assessNow(), lv = x.lv, pf = x.pf, any = lv.done > 0, d0 = today();
      var L1 = '', L2c = '';
      // 1. Ахиц: хамрах хүрээ ба дундаж зөв хариулт (хоёр тусдаа тоо)
      var wk = P.hist.filter(function (z) { return z.d <= d0 - 7; }).pop(), gain = wk ? lv.done - Math.round((wk.p || 0) * lv.of / 100) : 0;
      L1 += '<section class="l2-card l2-lvl" aria-labelledby="l2p-lv"><div class="l2-pc">' + levelRing(lv) + '<div><h3 id="l2p-lv">Түвшин ' + lv.no + ' «' + esc(lv.name) + '»</h3>' +
        (any ? '<p>Түвшин ' + lv.no + ': <b>' + lv.done + ' / ' + lv.of + ' хичээл</b> дууссан.' + (gain > 0 ? ' Сүүлийн 7 хоногт ' + gain + ' хичээл нэмж дуусгалаа.' : '') + '</p>' +
          (lv.acc != null ? '<p>Дундаж зөв хариулт: <b>' + lv.acc + '%</b></p><p class="l2-mute">Энэ хувийг хичээлийн асуултад эхний оролдлогоор зөв хариулснаас тооцдог. Алгассан асуултыг зөвд тооцоогүй. Хичээлийг дахин хийхэд анхны дүн хадгалагдана.</p>' : '')
          : '<p>Эхний хичээлээ дуусгахад таны ахиц энд гарна. Түвшин ' + lv.no + ' нь ' + lv.of + ' хичээлтэй.</p>') + '</div></div></section>';
      // 2. Өнөөдрийн төлөвлөгөө
      var pl = dailyPlan(pf), open = pl.tasks.filter(function (t) { return !t.done; });
      L1 += '<section class="l2-card" aria-labelledby="l2p-plan"><h3 id="l2p-plan">Өнөөдрийн төлөвлөгөө</h3>' +
        (open.length ? '<p class="l2-mute">Өнөөдөр нийт ' + pl.min + ' минут орчим зарцуулна.' + (pl.weak.length ? ' Төлөвлөгөөг таны илүү анхаарах ' + (pl.weak.length > 1 ? 'хоёр чадварт' : 'чадварт') + ' (' + pl.weak.map(function (w) { return A.SKN[w.i].toLowerCase(); }).join(', ') + ') тохирууллаа.' : '') + '</p>' : '') +
        (pl.tasks.length ? '<ol class="l2-plan">' + pl.tasks.map(function (t) {
          return t.done ? '<li class="l2-pdone"><p>✓ Өнөөдөр хийсэн: ' + nw(fmt(t.t.replace(/ \(\d+ минут\)/, ''))) + '</p></li>' : '<li><p>' + nw(fmt(t.t)) + '</p>' + taskBtn(t, t === open[0]) + '</li>';
        }).join('') + '</ol>' : '') + (pl.tasks.length && !open.length ? '<p>Өнөөдрийн бүх ажлаа хийлээ. Маргааш уулзъя!</p>' : '') + '</section>';
      if (!any) {
        L2c += '<section class="l2-card" aria-labelledby="l2p-soon"><h3 id="l2p-soon">Удахгүй энд юу харагдах вэ</h3><p>Эхний хичээлээ дуусгахад таны 5 чадварын (сонсох, шинэ үг, дүрэм, дуудлага, ярих) дүн, дүнгийн өөрчлөлт, хичээллэсэн өдөр энд гарна. Эхний 3 хичээл дууссаны дараа 7 хоногийн сорил нээгдэнэ.</p></section>';
      } else {
        // 3. Чадвар
        L2c += '<section class="l2-card" aria-labelledby="l2p-sk"><h3 id="l2p-sk">Чадвар</h3>';
        if (pf.any) {
          var labs = A.SK.map(function (_, i) { var v = A.show(pf.acc, i); return v ? v.t : null; });
          L2c += '<div class="l2-radarw">' + A.radarSvg(pf.p, 'l2rad', labs) + '</div><ul class="l2-bars l2-bars-s">' + A.SK.map(function (_, i) { return skillRow(pf.acc, i, 'одоохондоо ' + A.SKG[i] + ' асуулт алга'); }).join('') + '</ul>' +
            '<p class="l2-mute">Энэ дүнг таны сүүлийн 10 хичээл, 3 сорилд эхний оролдлогоор зөв хариулсан асуултаас тооцдог. Ярих чадварыг хиймэл оюун бичлэгээр тань ойролцоогоор үнэлдэг. ' + BAND_NOTE + '</p>' +
            (pf.p[4] == null ? '<p class="l2-note">Ярих чадварын дүн одоохондоо алга. Нэвтэрч, хичээлийн дүрд тоглох хэсэгт «Энэ ээлжийн бичлэгийг хиймэл оюун шалгана» гэсэн тэмдэглэлтэй ээлжид бичлэг хийгээрэй.</p>' : '');
        } else L2c += '<p>Хичээлийн асуултад хариулахад таны 5 чадварын дүн энд гарна.</p>';
        L2c += '</section>';
        // 4. Дүнгийн өөрчлөлт
        L2c += '<section class="l2-card" aria-labelledby="l2p-ch" id="l2p-chs"><h3 id="l2p-ch">Дүнгийн өөрчлөлт</h3>' + chartHtml() + '</section>';
      }
      // 5. 7 хоногийн шалгалт ба түүх
      var ta = testAvail();
      if (any) {
        L1 += '<section class="l2-card" aria-labelledby="l2p-t"><h3 id="l2p-t">7 хоногийн сорил</h3><p>' + esc(testLine(ta)) + '</p>' +
          (ta.ok ? '<button type="button" class="l2-wide l2-primary" data-a="wtest">' + (ta.cur ? 'Сорилоо үргэлжлүүлэх' : 'Сорил эхлэх') + '</button>' : '');
        if (P.tests.length) {
          L1 += '<table class="l2-hist"><caption class="l2-sr">Сорилын түүх</caption><thead><tr><th scope="col">Огноо</th><th scope="col">Дүн</th><th scope="col">Хариулсан</th></tr></thead><tbody>' +
            P.tests.slice(-10).reverse().map(function (t) {
              var c = nOk(t), na = t.nA != null ? t.nA : c.n;
              return '<tr><td>' + esc(A.dateMn(t.d)) + '</td><td><b>' + (t.ov == null ? '—' : t.ov + '%') + '</b>' + (t.part ? ' <span class="l2-mute">(дүнд ороогүй)</span>' : '') + '</td><td>' + c.n + ' / ' + na + '</td></tr>';
            }).join('') + '</tbody></table>';
        } else L1 += '<p class="l2-mute">Та одоохондоо 7 хоногийн сорил өгөөгүй байна.</p>';
        L1 += '</section>';
        // 6. Хичээллэсэн өдөр: энэ ба өмнөх долоо хоног, Даваагаас Ням хүртэл
        var sk = A.streak(P.days, d0), m0 = A.monday(d0) - 7, cells = '';
        for (var d = m0; d < m0 + 14; d++) {
          var on = !!P.days[d], fut = d > d0;
          cells += '<li class="' + (on ? 'on' : '') + (d === d0 ? ' now' : '') + (fut ? ' fut' : '') + '"><span class="l2-dw">' + A.wday(d) + '</span><span class="l2-dd" aria-hidden="true">' + (on ? '✓' : '') + '</span>' +
            '<span class="l2-sr">' + esc(A.dateMn(d)) + (d === d0 ? ', өнөөдөр' : '') + ': ' + (fut ? 'удахгүй' : on ? 'хичээллэсэн' : 'хичээллээгүй') + '</span></li>';
        }
        L2c += '<section class="l2-card" aria-labelledby="l2p-d"><h3 id="l2p-d">Хичээллэсэн өдөр</h3>' +
          (sk ? '<p><b>Тасралтгүй хичээллэсэн өдөр: ' + sk + '</b></p>' : '<p>Өнөөдөр хичээл хийвэл тасралтгүй өдрийн тоо эхэлнэ.</p>') +
          '<ol class="l2-days" aria-label="Энэ ба өмнөх долоо хоног (Даваагаас Ням)">' + cells + '</ol>' +
          '<p class="l2-mute">Хичээл, өдрийн давтлага, сорил эсвэл шалгалт хийсэн өдөр тоологдоно. Нэг долоо хоногт (Даваагаас Ням хүртэл) 2 хүртэл өдөр алгасвал тоо тань тасрахгүй.</p></section>';
      }
      root.classList.add('l2-dashv');
      root.innerHTML = exitBar('') + '<h2 class="l2-h" tabindex="-1">Миний ахиц</h2><div class="l2-dash"><div class="l2-dc">' + L1 + '</div><div class="l2-dc">' + L2c + '</div></div>' +
        '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
      if (focusSel) { var f = root.querySelector(focusSel); if (f && f.focus) { f.focus(); return; } }
      focusHead();
    }

    /* ---------- 7 хоногийн шалгалт ----------
       Цаг: зөвхөн хуудас харагдаж, шалгалт нээлттэй үед тоолно (as_elt I7). C.el — зарцуулсан секунд. */
    function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
    function testLeft() { var c = P.testCur; return c ? A.TEST_SEC - (c.el || 0) : A.TEST_SEC; }
    function testTick() {
      var c = R && R.kind === 'test' && R.T; if (!c || c.fin) return;
      var now = Date.now(), vis = !doc.visibilityState || doc.visibilityState === 'visible';
      if (vis && c.lt) c.el = (c.el || 0) + Math.min(2, Math.max(0, (now - c.lt) / 1000));
      c.lt = vis ? now : 0;
    }
    function testPause() { var c = P.testCur; if (!c) return; if (R && R.kind === 'test' && R.T === c) testTick(); c.lt = 0; save(); }
    if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', function () {
      if (doc.visibilityState === 'hidden') testPause();
      else if (R && R.kind === 'test' && R.T && !R.T.fin) { R.T.lt = Date.now(); }
    });
    if (global.addEventListener) global.addEventListener('pagehide', function () { testPause(); });
    function weeklyTest(el) {
      bindRoot(el); var my = newView();
      el.innerHTML = LOADING;
      return ready.then(ensureIndex).then(function () {
        if (my !== navSeq) return null;
        if (!INDEX) return offlineCard(el, 'test');
        var ta = testAvail();
        R = { kind: 'testinfo', st: {}, items: {}, sw: {}, seqs: {}, pl: [] };
        if (!ta.ok) {
          el.innerHTML = exitBar('') + '<div class="l2-card"><h2 class="l2-h" tabindex="-1">7 хоногийн сорил</h2><p>' + esc(testLine(ta)) + '</p>' +
            '<button type="button" class="l2-wide l2-primary" data-a="progress">Миний ахиц</button><button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>';
          return focusHead();
        }
        var ids = P.testCur ? P.testCur.items.map(function (x) { return x.lid; }).filter(function (x, i, a) { return a.indexOf(x) === i; }) : ta.ids;
        return Promise.all(ids.map(function (id) { return loadLesson(id); })).then(function (Ls) {
          if (my !== navSeq) return;
          var bank = {}, AM = {}, pool = [];
          Ls.forEach(function (L) {
            if (!L) return;
            (L.audio || []).forEach(function (a) { AM[a.id] = a; });
            (L.bank || []).forEach(function (it) { bank[it.id] = { lid: L.id, it: it }; if (P.done[L.id]) pool.push({ lid: L.id, it: it }); });
          });
          if (!pool.length && !P.testCur) return offlineCard(el, 'test');
          R = { kind: 'test', T: P.testCur, bank: bank, pool: pool, AM: AM, st: {}, items: {}, sw: {}, seqs: {}, pl: [] };
          if (!R.T) return drawTestIntro();
          if (R.T.el == null) R.T.el = 0;
          drawTest(); startTimer();
        });
      });
    }
    function drawTestIntro() {
      var n = Math.min(A.TEST_N, R.pool.filter(function (x) { return x.it.k !== 'speak'; }).length), sp = R.pool.some(function (x) { return x.it.k === 'speak'; });
      root.innerHTML = exitBar('') + '<div class="l2-card"><h2 class="l2-h" tabindex="-1">7 хоногийн сорил</h2>' +
        '<p>Сорилд таны дуусгасан хичээлүүдээс ' + n + ' асуулт' + (sp ? ', 1 ярих даалгавар' : '') + ' орно. Та сонсох, шинэ үг, дүрэм, дуудлага' + (sp ? ', ярих' : '') + ' чадвараа шалгуулна. Асуултууд хичээлийн дасгалтай яг адилгүй.</p>' +
        '<ul class="l2-ticks"><li>Сорил 10 минут үргэлжилнэ. Үлдсэн хугацаа дээд буланд харагдана.</li><li>Асуулт бүрт нэг л удаа хариулна.</li>' +
        '<li>Сорилоос гарвал цаг зогсоно. Буцаж ирээд үргэлжлүүлж болно.</li>' +
        '<li>Хугацаа дуусвал хариулж амжаагүй асуултыг дүнд оруулахгүй. «Алгасах» товчоор алгассан асуултыг алдсанд тооцно.</li>' +
        '<li>Дүн тань «Миний ахиц» хуудсанд хадгалагдана. Дараагийн сорил долоо хоногийн дараа нээгдэнэ.</li></ul>' +
        '<button type="button" class="l2-wide l2-primary" data-a="tstart">Сорил эхлэх</button><button type="button" class="l2-wide" data-a="home">Дараа өгөх</button></div>';
      focusHead();
    }
    function testStart() {
      var used = {};
      P.tests.slice(-2).forEach(function (t) { (t.items || []).forEach(function (id) { used[id] = 1; }); });
      var id = U.uid(), items = A.genTest(R.pool, { used: used, seed: id });
      P.testCur = R.T = { id: id, t0: Date.now(), el: 0, lt: Date.now(), items: items, j: 0, ans: {}, skip: {}, sp: {} };
      save(); ev('weekly_test_start', { n: items.length });
      drawTest(); startTimer();
    }
    function startTimer() {
      clearInterval(tmr);
      var my = navSeq, k = 0;
      if (R && R.T) R.T.lt = Date.now();
      tmr = setInterval(function () {
        if (my !== navSeq || !R || R.kind !== 'test') { clearInterval(tmr); return; }
        testTick(); if (++k % 5 === 0) save();
        var l = testLeft(), e = doc.getElementById('l2-timer'), w = doc.getElementById('l2-tw');
        if (e) e.textContent = mmss(l);
        if (w && l <= 60) w.classList.add('low');
        if (l <= 60 && !R.warned) { R.warned = 1; announce('1 минут үлдлээ.'); }
        if (l <= 0) { clearInterval(tmr); finishTest(true); }
      }, 1000);
      if (testLeft() <= 0) { clearInterval(tmr); finishTest(true); }
    }
    function testInstr(it) {
      if (it.instr) return plain(it.instr);
      if (it.k === 'gap') return 'Хоосон зайг нөхөөрэй.';
      if (it.k === 'type') return it.letterTiles ? 'Сонсоод нэрийг англи үсгээр бичээрэй.' : 'Сонсоод англиар бичээрэй.';
      if (it.k === 'order') return 'Үгийг зөв дарааллаар нь дараарай.';
      if (it.k === 'match') return 'Хосыг нь олж холбоорой.';
      return it.say && !it.q ? 'Сонсоод зөв хариултыг сонгоорой.' : it.say ? 'Сонсоод хариулаарай.' : 'Зөв хариултыг сонгоорой.';
    }
    function isSpeak(C, j) { var b = R.bank[C.items[j].id]; return !!(b && b.it.k === 'speak'); }
    function drawTest() {
      var C = R.T, n = C.items.length, j = Math.min(C.j, n - 1), ref = C.items[j], b = R.bank[ref.id];
      R.pl = []; R.items = {}; R.sw = {}; R.seqs = {};
      if (!b) { C.j++; save(); return C.j >= n ? finishTest() : drawTest(); }
      var it = b.it, si = A.SK.indexOf(it.skill), l = testLeft();
      var nQ = C.items.filter(function (_, k) { return !isSpeak(C, k); }).length, qn = C.items.slice(0, j + 1).filter(function (_, k) { return !isSpeak(C, k); }).length;
      var speak = it.k === 'speak', x = C.sp.sp || {}, answered = speak ? !!x.st : !!C.ans[j], last = j === n - 1;
      var h = '<div class="l2-top"><button type="button" class="l2-x" data-a="home" aria-label="Гарах (цаг зогсоно)">✕ ' + T.exit + '</button><div class="l2-tt"><b>Сорил</b></div>' +
        '<span class="l2-timer' + (l <= 60 ? ' low' : '') + '" id="l2-tw" role="timer" aria-label="Үлдсэн хугацаа"><span aria-hidden="true">⏱ </span><span id="l2-timer">' + mmss(l) + '</span></span></div>' +
        '<div class="l2-prog l2-tprog" role="progressbar" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (j + 1) + '" aria-label="' + (speak ? 'Ярих даалгавар' : 'Асуулт ' + qn + ' / ' + nQ) + '">' +
        C.items.map(function (_, k) { return '<i class="' + (k < j ? 'done' : k === j ? 'now' : '') + '"></i>'; }).join('') + '</div>' +
        '<section class="l2-step" id="l2-body"><p class="l2-stepno">' + (speak ? 'Ярих даалгавар' : 'Асуулт ' + qn + ' / ' + nQ + ' · ' + A.SKN[si]) + '</p>';
      if (speak) {
        h += '<h2 class="l2-h" tabindex="-1">' + fmt(it.task) + '</h2><div class="l2-card"><p>Англиар чангаар хэлж бичлэг хийгээрэй (' + (it.maxSec || 20) + ' секунд хүртэл). Хиймэл оюун таны яриаг ойролцоогоор үнэлнэ.</p>' +
          '<div class="l2-row"><button type="button" class="l2-mic' + (x.st ? '' : ' l2-primary') + '" data-a="tsrec">🎤 ' + (x.st ? 'Дахин бичлэг хийх' : T.record) + '</button></div>' +
          '<p class="l2-ai" id="l2ai-sp" aria-live="polite">' + esc(aiText(x)) + '</p><div class="l2-grade" id="l2-tsg"></div>' +
          (x.st ? '<p class="l2-mute">Жишээ: <span lang="en">' + rich(it.model) + '</span></p>' : '') +
          (x.st === 'nomic' ? '<p class="l2-note">Микрофонгүйгээр хийсэн тул энэ удаа ярих чадварын дүн гарахгүй.</p>' : '') + '</div>';
      } else {
        h += '<h2 class="l2-h" tabindex="-1">' + esc(testInstr(it)) + '</h2>';
        h += C.ans[j] ? '<p class="l2-note">Та энэ асуултад хариулсан. «' + (last ? T.finish : T.next) + '» товчийг дараарай.</p>' : itemHtml(it, 'tq.' + j);
      }
      var skipNote = answered ? '' : speak ? 'Бичлэг хийхгүй бол энэ удаа ярих чадварын дүн гарахгүй.' : 'Хариулаагүй асуултыг алдсанд тооцно.';
      h += '</section>' + (skipNote ? '<p class="l2-mute l2-skipn">' + skipNote + '</p>' : '') +
        '<div class="l2-nav"><span></span><button type="button" class="l2-primary" data-a="next">' + (answered ? (last ? T.finish : T.next) : (last ? 'Алгасаад дуусгах' : 'Алгасах')) + '</button></div>';
      root.innerHTML = h;
      U.hideBrokenImgs(root);
      focusHead();
      try { global.scrollTo(0, 0); } catch (e) {}
    }
    // Хариулт: [зөв 0/1] эсвэл холбох дасгалд [зөв хос, нийт хос]
    function testNote(key, s) {
      var m = /^tq\.(\d+)$/.exec(key); if (!m || !R.T || !s.done || R.T.ans[m[1]]) return;
      var it = R.items[key];
      if (it && it.k === 'match') { var np = (it.pairs || []).length, bad = 0; for (var p = 0; p < np; p++) if (s.t && s.t[p] > 0) bad++; R.T.ans[m[1]] = [np - bad, np]; }
      else R.T.ans[m[1]] = [s.ok && !s.tries ? 1 : 0];
      save();
      var nb = root.querySelector('[data-a="next"]'), j = Number(m[1]);
      if (nb) nb.textContent = j === R.T.items.length - 1 ? T.finish : T.next;
      var sn = root.querySelector('.l2-skipn'); if (sn && sn.parentNode) sn.parentNode.removeChild(sn);
    }
    function testNext() {
      var C = R.T; if (!C) return;
      player.stop();
      if (!C.ans[C.j] && !isSpeak(C, C.j)) { C.skip = C.skip || {}; C.skip[C.j] = 1; }   // суралцагч өөрөө алгассан: алдсанд тооцно
      C.j++; save();
      if (C.j >= C.items.length) return finishTest(false);
      drawTest();
    }
    /* Дүн: хариулсан ба «Алгасах»-аар алгассан асуулт тоологдоно; хугацаа дуусч хариулж амжаагүй асуулт (nu) дүнд орохгүй (as_ux_mn Н1).
       Хариулсан асуулт хагасаас цөөн бол part = 1: түүхэнд харагдана, чадварын дүнд орохгүй. */
    function finishTest(timeUp) {
      clearInterval(tmr);
      var C = R && R.T; if (!C || C.fin) return; testTick(); C.fin = 1;
      var att = { it: {}, sp: C.sp || {} }, keys = [], nA = 0, ans = 0, nu = 0, ns = 0;
      C.items.forEach(function (ref, j) {
        var b = R.bank[ref.id]; if (!b || b.it.k === 'speak') return;
        var si = A.SK.indexOf(b.it.skill); if (si < 0 || si > 3) return;
        nA++;
        var a = C.ans[j];
        if (!a) { if (C.skip && C.skip[j]) { ns++; att.it['q' + j] = [0, si, ref.lid]; keys = keys.concat(b.it.rv || []); } else nu++; return; }
        ans++;
        if (a.length === 2) { for (var p = 0; p < a[1]; p++) att.it['q' + j + '#' + p] = [p < a[0] ? 1 : 0, si, ref.lid]; if (a[0] < a[1]) keys = keys.concat(b.it.rv || []); return; }
        att.it['q' + j] = [a[0] ? 1 : 0, si, ref.lid];
        if (!a[0]) keys = keys.concat(b.it.rv || []);
      });
      var r = A.fromAtt(att), added = keys.length ? addMissSrs(keys) : 0, prev = A.countable(P.tests).slice(-1)[0] || null;
      var rec = { id: C.id, t: Date.now(), d: today(), ov: r.ov, sk: r.sk, pa: r.pa, ss: r.ss, ms: r.ms, nq: C.items.length, nA: nA, nu: nu, ns: ns, part: ans < nA / 2 ? 1 : 0,
        items: C.items.map(function (x) { return x.id; }), up: timeUp ? 1 : 0 };
      P.tests.push(rec); if (P.tests.length > 60) P.tests = P.tests.slice(-60);
      queueIds(att, { test: C.id });
      var lv = A.level(P.res, P.tests, P.done); rec.lv = lv.p; rec.b = lv.b;
      delete P.testCur;
      markDay(4); snapshot(); dirtyAssess();
      ev('weekly_test', { ov: r.ov, n: C.items.length, p: A.pcts(r), up: timeUp ? 1 : 0, nu: nu, ns: ns, part: rec.part });
      drawTestResult(rec, prev, added, timeUp);
    }
    // Өмнөх шалгалттай зөвхөн ижил чадвар хэмжсэн бол нийт дүнг харьцуулна; эс бөгөөс хоёуланд нь байсан чадвараар (as_elt I8)
    function compareHtml(rec, prev) {
      if (!prev || rec.part) return '';
      var sk = function (t) { return [0, 1, 2, 3].filter(function (i) { return t.sk[i][1]; }).join(','); };
      if (sk(rec) === sk(prev) && rec.ov != null && prev.ov != null) {
        var d = rec.ov - prev.ov;
        return d > 0 ? '<p>Өмнөх сорилоос <b>+' + d + '%</b> ахилаа!</p>' : '<p>Өмнөх сорилд ' + prev.ov + '% авсан. Нэг сорилын дүн хэлбэлзэх нь хэвийн. Чадварын дүнг сүүлийн 3 сорилоос тооцдог.</p>';
      }
      var both = [0, 1, 2, 3].filter(function (i) { return rec.sk[i][1] && prev.sk[i][1]; });
      if (!both.length) return '';
      return '<p>Өмнөх сорилоос өөр чадвар хэмжсэн тул нийт дүнг харьцуулахгүй. Хоёуланд нь байсан чадвар: ' +
        both.map(function (i) { return A.SKN[i] + ' ' + prev.sk[i][0] + '/' + prev.sk[i][1] + ' → ' + rec.sk[i][0] + '/' + rec.sk[i][1]; }).join(', ') + '.</p>';
    }
    function drawTestResult(rec, prev, added, timeUp) {
      R = { kind: 'testres', st: {}, items: {}, sw: {}, seqs: {}, pl: [] };
      var c = nOk(rec), ok = !timeUp && !rec.part && rec.ov != null && rec.ov >= 50, h = exitBar('');
      h += '<div class="l2-card' + (ok ? ' l2-win' : '') + '"><h2 class="l2-h" tabindex="-1">7 хоногийн сорил дууслаа</h2>' +
        (timeUp && rec.nu ? '<p>Хугацаа дууссан. Хариулж амжаагүй ' + rec.nu + ' асуултыг дүнд оруулаагүй. Дүнг хариулсан ' + c.n + ' асуултаас тооцлоо.</p>' : '') +
        (rec.part ? '<p>Та ' + (rec.nA - rec.nu - rec.ns) + ' асуултад хариулсан. Энэ нь сорилын хагасаас цөөн тул энэ удаагийн дүнг чадварын дүнд оруулаагүй. Дараагийн сорилоо 10 минут чөлөөтэй үедээ өгөөрэй.</p>' : '') + '</div>';
      h += '<div class="l2-card l2-resc"><div class="l2-resh"><span class="l2-big2">' + (rec.ov == null ? '—' : rec.ov + '%') + '</span><span><b>Сорилын дүн</b><br>' +
        (c.ok ? c.n + ' асуултаас ' + c.ok + ' нь зөв байлаа.' : 'Энэ удаа зөв хариулт гараагүй.') + '</span></div>' +
        (rec.ov != null ? '<p>' + esc(cheer(rec.ov)) + '</p>' : '') + (rec.ns ? '<p class="l2-mute">«Алгасах» товчоор алгассан ' + rec.ns + ' асуултыг алдсанд тооцлоо.</p>' : '') +
        compareHtml(rec, prev) + barsHtml(rec) + '<p class="l2-mute">' + BAND_NOTE + '</p></div>';
      var w = rec.part ? [] : A.weakest(rec), t = w.length ? planTask(w[0].i) : null;
      h += '<div class="l2-card l2-next"><h3>Дараа нь</h3><p>' + (w.length ? 'Илүү анхаарах чадвар: <b>' + A.SKN[w[0].i] + ' (' + esc(A.show(rec, w[0].i).t) + ')</b>. ' + (t ? nw(fmt(t.t.replace(/^[^:]+: /, ''))) : 'Өдрийн давтлагаа өдөр бүр хийгээрэй.') :
        rec.part ? 'Өдрийн давтлагаа хийгээд дараагийн хичээлээ үргэлжлүүлээрэй.' : 'Дүнтэй бүх чадвар 80% ба түүнээс дээш байна. Сайн байна! Дараагийн хичээлээ үргэлжлүүлээрэй.') + '</p>' + (t ? taskBtn(t) : '') + '</div>';
      if (added) h += '<p class="l2-note">Алдсан асуултын ' + added + ' хэллэгийг өнөөдрийн давтлагад нэмлээ.</p>';
      h += '<button type="button" class="l2-wide l2-primary" data-a="progress">Миний ахиц</button><button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
      root.innerHTML = h;
      focusHead();
    }

    /* =============== Нүүр, өдрийн давтлага =============== */

    /* owner_layout v1 (эзэн 2026-12-08 14:04; site_content_v1 §8): «Хичээлүүд» хуудасны дээд хэсэг — суралцагчийн өөрийн мэдээлэл.
       Нэвтэрсэн: шат, одоогийн хичээл, x/56 ахиц, «Үргэлжлүүлэх» (ганц үндсэн товч) · «Дахин эхлэх» · «Өөрөө сонгох», «Ахицаа дэлгэрэнгүй харах».
       Нэвтрээгүй: туршилтын хичээлээс эхлэх зөвлөмж. Бичвэр: review/owner_layout_texts.json (lessons.*), data-zb = засах горимын блок. */
    var OLT = {"a2.owner": "Эзэмшигчийн харагдац: Суурь шатны бүх хичээл танд дарааллаас үл хамааран нээлттэй.", "a2.soon": "Суурь шат · Одоогоор хаалттай", "a2.soonp": "Суурь шатны хичээлүүд одоогоор хаалттай. Хичээлүүдийн жагсаалт руу буцаарай.", "about": "Анхан шат: 13 бүлэг, 50 хичээл. Хоёр бүлэг тутамд 1 давтлага, 1 шалгалт. Дүрэм монголоор тайлбартай, үг бүр англи дуутай.", "b1.owner": "Эзэмшигчийн харагдац: Дунд шатны бүх хичээл танд дарааллаас үл хамааран нээлттэй.", "b1.soon": "Дунд шат · Одоогоор хаалттай", "b1.soonp": "Дунд шатны хичээлүүд одоогоор хаалттай. Хичээлүүдийн жагсаалт руу буцаарай.", "h1": "Хичээлүүд", "list.cur": "Одоо үзэж буй", "list.h": "Бүх хичээл", "lv.a1": "Анхан шат", "lv.a2": "Суурь шат", "lv.b1": "Дунд шат", "lv.b2": "Ахисан шат", "lvsoon": "{lv} · Одоогоор хаалттай", "lvsoonp": "Энэ шатны бүх хичээл доорх жагсаалтад байна. Одоогоор хаалттай.", "role.ab": "Дүрэм, шинэ үг", "role.exam": "Шалгалт", "role.g": "Унших, бичих дадлага", "role.intro": "Эхлэлийн хичээл", "role.review": "Давтлага", "role.v": "Өдөр тутмын англи хэл", "soon": "Түгжээтэй", "top.all": "Та нийтлэгдсэн бүх хичээлийг дуусгалаа.", "top.back": "Та өмнө нь хичээл үзэж эхэлсэн байна.", "top.continue": "Үргэлжлүүлэх", "top.done": "Дууссан: {x}/{n} ({l} хичээл, {r} давтлага)", "top.level": "Таны шат: Анхан шат A1", "top.level2": "Таны шат: Суурь шат A2", "top.level3": "Таны шат: Дунд шат B1", "top.more": "Ахицаа дэлгэрэнгүй харах", "top.now": "{lab}: {unit} — {title}", "top.out": "Туршилтын хичээлээс эхлээрэй. Нэвтэрвэл ахиц тань хадгалагдана.", "top.outbtn": "Туршилтын хичээл эхлэх", "top.pick": "Хичээлээ өөрөө сонгох", "top.restart": "Дахин эхлэх", "top.try": "Туршилтын хичээл", "top.unit": "{n}-р бүлэг", "top.unit0": "Эхлэл хэсэг", "top.unitrev": "Давтлагын хичээл", "b2.owner": "Эзэмшигчийн харагдац: Ахисан шатны бүх хичээл танд дарааллаас үл хамааран нээлттэй.", "b2.soon": "Ахисан шат · Одоогоор хаалттай", "b2.soonp": "Ахисан шатны хичээлүүд одоогоор хаалттай. Хичээлүүдийн жагсаалт руу буцаарай.", "top.level4": "Таны шат: Ахисан шат B2"};
    function olT(k, v) { var s = String(OLT[k] == null ? k : OLT[k]); return v ? s.replace(/\{(\w+)\}/g, function (a, b) { return v[b] != null ? String(v[b]) : a; }) : s; }
    function olRich(s) { return esc(s).replace(/\*\*([^*]{1,120})\*\*/g, '<b>$1</b>'); }
    function olL(tag, k, v, cls, ex) { return '<' + tag + (cls ? ' class="' + cls + '"' : '') + ' data-zb="lessons.' + k + '"' + (v ? ' data-zbt="' + esc(olT(k)) + '"' : '') + (ex || '') + '>' + olRich(olT(k, v)) + '</' + tag + '>'; }
    function olLvs() {   // a2_site v1: «Анхан шат | Суурь шат»
      return '<div class="ol-lvs" role="group" aria-label="Шат сонгох">' + ['a1', 'a2', 'b1', 'b2'].map(function (v) {
        return '<button type="button" data-a="ol-lv" data-v="' + v + '" aria-pressed="' + (LV === v) + '" data-zb="lessons.lv.' + v + '">' + olRich(olT('lv.' + v)) + '</button>'; }).join('') + '</div>';
    }
    function olPlanRow(code, title, role, id) {   // a2_site v1: бэлэн бус мөр — харагдана, нээгдэхгүй
      return '<div class="l2-li lock ol-plan" aria-disabled="true" data-plan="' + esc(id) + '"><span class="l2-code" aria-hidden="true">' + esc(code) + '</span><span class="l2-lit"><b>' + esc(title) + '</b><small>' + esc(role + ' · ' + olT('soon')) + '</small></span></div>';
    }
    function olLevelList() {
      var rows = (INDEX && INDEX.plan && INDEX.plan[LV]) || [], u = null, h = '<h2 class="ol-list-h" id="ol-list" tabindex="-1" data-zb="lessons.list.h">' + olRich(olT('list.h')) + '</h2><div class="l2-list">';
      rows.forEach(function (r) {
        if (r.unit !== u && r.kind !== 'exam') { u = r.unit; h += '<h3 class="l2-unith">' + esc('Бүлэг ' + r.unit + ': ' + r.unitName) + '</h3>'; }
        var m = meta(r.id), code = r.kind === 'exam' ? '📝' : String(r.no), title = m ? (r.kind === 'exam' ? ztC4Lab(m) + ' · ' + m.title : m.title) : r.title, role = olT('role.' + r.kind);
        if (m && isOpen(r.id)) {
          var done = lessonComplete(r.id);
          h += '<button type="button" class="l2-li' + (done ? ' done' : '') + '" data-a="open" data-l="' + esc(r.id) + '" aria-label="' + esc(title) + '"><span class="l2-code" aria-hidden="true">' + esc(code) + '</span><span class="l2-lit"><b>' + esc(title) + '</b><small>' + esc(done ? '✓ Дууссан' : role + ' · ' + (m.minutes || 20) + ' минут') + '</small></span></button>';
        } else h += olPlanRow(code, title, role, r.id);
      });
      return h + '</div>';
    }
    function ux6Name(m) {   // site6a (ux_a 4, 11): «Бүлэг 0, 1-р хичээл» — Миний булан, нүүртэй ижил
      if (!m) return ''; if (m.kind === 'try') return olT('top.try'); if (m.kind === 'exam') return ztC4Lab(m);
      return ztU7(m);   // site7: id-аас (u1_1 → Бүлэг 1, 1-р хичээл)
    }
    function olCur(nu, tid) {
      if (nu) return nu.id;
      return tid && !P.done[tid] ? tid : '';
    }
    function olTop(nu, tid) {
      var u = user(), o = order().filter(function (id) { var m = meta(id); return !(m && m.kind === 'exam'); }), n = o.length || 56, /* count_patch v1: шалгалт тоолохгүй */ x = lessonsDone(o, meta, P.done, P.hw);   // audit #1: Миний булан-тай нэг тооцоо
      var ux6r = o.filter(function (id) { var m = meta(id); return !!(m && m.kind === 'review'); }).length, ux6l = n - ux6r;   // site6a: «50 хичээл, 6 давтлага»
      var h = '<section class="l2-card ol-top" aria-labelledby="ol-top-h">' + olL('h1', 'h1', null, 'l2-h ol-h1', ' id="ol-top-h" tabindex="-1"') + (LV === 'a1' ? olL('p', 'about', null, 'ol-about') : '') + olLvs();
      if (a2Soon()) return h + '<div class="ol-soon">' + olL('p', 'lvsoon', { lv: olT('lv.' + LV) }, 'ol-soonh') + olL('p', 'lvsoonp') + '</div></section>';
      if (LV === 'a2' && a2Owner()) h += olL('p', 'a2.owner', null, 'l2-note');
      if (LV === 'b1' && b1Owner()) h += olL('p', 'b1.owner', null, 'l2-note');   // b1_site v1
      if (LV === 'b2' && b2Owner()) h += olL('p', 'b2.owner', null, 'l2-note');   // b2_site v1
      // эзэн 2026-12-08 11:42 (Засвар мөр 60): нүүрний «Та өмнө нь хичээл үзэж эхэлсэн байна.» энд — үзсэн, эхэлсэн хичээлтэй үед
      if ((Object.keys(P.done || {}).length || Object.keys(P.pos || {}).length) && paid()) h += olL('p', 'top.back', null, 'ol-back');
      if (!u.token && !paid()) {   // нэвтрээгүй (эрхтэй төхөөрөмж ч нэвтэрсэнд тооцно)
        var tdone = !!(tid && P.done[tid]);
        h += olL('p', 'top.out', null, 'ol-out') + '<div class="ol-btns">' +
          (tid ? '<button type="button" class="l2-primary" data-a="open" data-l="' + esc(tid) + '" data-zb="lessons.top.outbtn">' + olRich(olT('top.outbtn')) + '</button>' : '') +
          (tdone ? '<a class="l2-btna" href="place.html?src=home" data-a="trycta">Түвшин тогтоох сорил</a>' : '') +
          '<button type="button" data-a="ol-pick">Бүх хичээлийг харах</button></div>' +   // site7
          '<p class="ol-morep"><a href="member.html" class="ol-more">Google-ээр нэвтрэх</a></p>';   // site6a (ux_a 8)
        if (x) h += olL('p', 'top.done', { x: x, n: n, l: ux6l, r: ux6r }, 'ol-prog') + '<div class="ol-bar" role="img" aria-label="' + esc(olT('top.done', { x: x, n: n, l: ux6l, r: ux6r })) + '"><span style="width:' + Math.round(x * 100 / n) + '%"></span></div>';
        return h + '</section>';
      }
      var cid = olCur(nu, tid), m = cid ? meta(cid) : null;
      h += olL('p', LV === 'a2' ? 'top.level2' : LV === 'b1' ? 'top.level3' : LV === 'b2' ? 'top.level4' : 'top.level', null, 'ol-lv');
      if (m) {
        var un = m.kind === 'try' ? olT('top.try') : m.kind === 'review' ? olT('top.unitrev') : m.unit === 0 ? olT('top.unit0') : olT('top.unit', { n: m.unit });
        var ux6p0 = P.pos && P.pos[cid]; un = ux6Name(m);   // site6a
        h += olL('p', 'top.now', { lab: nu && nu.kind === 'hw' ? 'Гэрийн даалгавар' : ux6p0 && ux6p0.i > 0 ? 'Одоо үзэж буй хичээл' : 'Дараагийн хичээл', unit: un, title: m.title }, 'ol-now');
      } else if (!paid()) h += '<p class="ol-now">Та туршилтын хичээлийг үзсэн байна. Бусад хичээлийг үзэх бол эрх аваарай.</p><a class="l2-primary" href="index.html?pay=les#une" style="display:flex;justify-content:center;text-decoration:none">Хичээл үзэх эрх — 39 900₮</a>';   // 17:59 эзэн: эрхгүй хүнд «бүх хичээлийг дуусгалаа» буруу
      else h += olL('p', 'top.all', null, 'ol-now');
      h += olL('p', 'top.done', { x: x, n: n, l: ux6l, r: ux6r }, 'ol-prog') + '<div class="ol-bar" role="img" aria-label="' + esc(olT('top.done', { x: x, n: n, l: ux6l, r: ux6r })) + '"><span style="width:' + Math.round(x * 100 / n) + '%"></span></div>';
      var ux6z = !Object.keys(P.done || {}).length && !Object.keys(P.pos || {}).length, ux6rs = !!(cid && P.pos && P.pos[cid] && P.pos[cid].i > 0);   // site6a (ux_a 4)
      h += '<div class="ol-btns">';
      if (cid) h += '<button type="button" class="l2-primary" data-a="' + (nu && nu.kind === 'hw' ? 'hw' : 'open') + '" data-l="' + esc(cid) + '" data-zb="lessons.top.continue">' + (ux6z ? 'Эхлэх' : olRich(olT('top.continue'))) + '</button>' +
        (ux6rs ? '<button type="button" data-a="ol-restart" data-l="' + esc(cid) + '" data-zb="lessons.top.restart">' + olRich(olT('top.restart')) + '</button>' : '');
      if ((!ux6z || !cid) && paid()) h += '<button type="button" data-a="ol-pick" data-zb="lessons.top.pick">' + olRich(olT('top.pick')) + '</button>';
      h += '</div>';
      if (!ux6z && paid()) h += '<p class="ol-morep"><a href="member.html" class="ol-more" data-zb="lessons.top.more">' + olRich(olT('top.more')) + '</a></p>';
      return h + '</section>';
    }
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
        var tid = t7TryId();
        h += olTop(nu, tid);   // owner_layout v1: хуучин «hero» карт → суралцагчийн дээд хэсэг
        if (LV !== 'a1') { h += olLevelList(); el.innerHTML = h; focusHead(true); return; }   // a2_site v1: Суурь, Дунд, Ахисан — бүх хичээл (нээгдээгүй нь «Түгжээтэй»)
        if (storageBad) h += '<p class="l2-note">' + T.noStore + '</p>';
        h += reviewCard();   // a2_site v1: ахицын карт «Миний булан»-д (эзэн 12:35: хувийн мэдээлэл нэг газар)
        var c4u = null, olc = olCur(nu, tid);
        h += '<h2 class="ol-list-h" id="ol-list" tabindex="-1" data-zb="lessons.list.h">' + olRich(olT('list.h')) + '</h2>';
        var ux6lk = '';   // site6a (ux_a 8): 🔒 тэмдэглэгээ
        try { if (order().some(function (id) { return !!meta(id) && !isOpen(id) && !lessonComplete(id); })) ux6lk = ' data-lockn="' + esc(paid() ? 'Өмнөх хичээлээ дуусгахад нээгдэнэ' : 'Эрх авбал нээгдэнэ') + '"'; } catch (e) { ux6lk = ''; }
        var s7t = '';   // site7 (10): нэвтрээгүй зочинд жагсаалтын эхэнд үнэгүй туршилтын хичээл
        try { var s7m = tid && meta(tid); if (s7m && !user().token && !paid()) s7t = '<button type="button" class="l2-li s7-try' + (P.done[tid] ? ' done' : '') + '" data-a="open" data-l="' + esc(tid) + '" aria-label="' + esc('Үнэгүй туршилтын хичээл. ' + s7m.title) + '">' +
          '<span class="l2-code" aria-hidden="true">★</span><span class="l2-lit"><b>' + esc(s7m.title) + '</b><small>' + esc('Үнэгүй туршилтын хичээл · ' + (P.done[tid] ? '✓ Дууссан' : (s7m.minutes || 18) + ' минут')) + '</small></span></button>'; } catch (e) { s7t = ''; }
        h += '<div class="l2-list"' + ux6lk + '>' + s7t + order().map(function (id) {
          var m = meta(id); if (!m) return '';
          var uh = m.unit !== c4u && m.kind !== 'exam' ? '<h3 class="l2-unith">' + esc(ztC4Unit(m)) + '</h3>' : ''; if (m.kind !== 'exam') c4u = m.unit;
          var open = isOpen(id), done = lessonComplete(id), p = P.pos[id];
          var sub = (open || done) && exSub(m) ? exSub(m) : done ? (P.res[id] && P.res[id].ov == null && A.partOf(P.res[id]) ? '⚠ Дутуу: алгассан асуулттай' : '✓ Дууссан') : !open ? '🔒 ' + lockReason(id) : P.done[id] && m.hasHw ? 'Гэрийн даалгавар үлдсэн' : p && p.i > 0 && !p.fin ? (p.i + 1) + '-р алхамд зогссон' : (m.minutes || 15) + ' минут';
          var cur = id === olc && !done;   // owner_layout v1: одоогийн хичээл
          return uh + '<button type="button" class="l2-li' + (done ? ' done' : '') + (open ? '' : ' lock') + (cur ? ' cur' : '') + '" data-a="open" data-l="' + esc(id) + '"' + (open ? '' : ' aria-disabled="true"') + (cur ? ' aria-current="step"' : '') + ' aria-label="' + esc(ztC4Lab(m) + '. ' + m.title + (cur ? '. ' + ((p && p.i > 0) || P.done[id] ? olT('list.cur') : 'Дараагийн хичээл') : '')) + '">' +
            '<span class="l2-code" aria-hidden="true">' + esc(ztC4Short(m)) + '</span><span class="l2-lit"><b>' + esc(m.title) + '</b><small>' + esc((cur ? ((p && p.i > 0) || P.done[id] ? olT('list.cur') : 'Дараагийн хичээл') + ' · ' : '') + (ztC4Tag(m) ? ztC4Tag(m) + ' · ' : '') + sub) + '</small></span></button>' +
            (m.kind === 'review' && m.review && m.review.exam && !meta(m.review.exam) ? olPlanRow('📝', (m.review.label || m.review.n) + '-р шалгалт · ' + String(m.title).replace(/^Давтлагын хичээл \((.*)\)$/, '$1'), olT('role.exam'), m.review.exam) : '');   // a2_site v1: Анхан шатны шалгалт түгжээтэй
        }).join('') + '</div>';
        if (!paid() && INDEX.price) h += priceCard(INDEX.price, 'show', '');
        if (P.outbox.length) h += '<p class="l2-note">' + P.outbox.length + ' гэрийн даалгавар интернэтэд холбогдоход өөрөө илгээгдэнэ.</p>';
        el.innerHTML = h;
        focusHead(true);
      });
    }
    function reviewCard() {
      var due = srsDue().length;
      if (!due && (!(token() || paid()) || !Object.keys(P.done || {}).length)) return '';   // site6a (ux_a 8)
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
        if (R.keys.length && !R.fin) { R.fin = 1; markDay(2); save(); ev('review_done', { n: R.keys.length, ok: R.ok, miss: R.miss }); }
        h += '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">' + (R.keys.length ? 'Өнөөдрийн давтлага дууслаа!' : 'Өнөөдөр давтах зүйл алга.') + '</h2>' +
          (R.miss ? '<p>Мэдээгүй ' + R.miss + ' зүйлийг маргааш дахин давтана.</p>' : '') +
          '<p>Маргааш дахин уулзъя.</p><button type="button" class="l2-primary l2-wide" data-a="home">' + T.home + '</button></div>';
        root.innerHTML = h; focusHead(); return;
      }
      var x = P.srs[R.keys[R.k]], key = 'rv.' + R.k;
      h += '<p class="l2-stepno">' + (R.k + 1) + ' / ' + R.keys.length + '</p><h2 class="l2-h" tabindex="-1">Монгол утгыг хараад англиар хэлээрэй.</h2>' +
        '<div class="l2-card l2-recall" id="l2i-' + key + '" data-k="' + key + '" data-open="1"><p class="l2-mnq">' + fmt(x.mn) + '</p>' + speakW(key, { model: x.en, po: { say: x.en, en: x.en }, need: [[x.en].concat(x.alt || [])], recall: true }) + '</div>';
      root.innerHTML = h; focusHead();
    }

    /* =============== Үйлдлүүд =============== */
    function getP(b) { return R.pl[Number(b.getAttribute('data-p'))]; }
    // Үг, хүснэгтийн товч: ижил бичвэртэй, mp3 файл нь бэлэн бичлэг байвал түүнийг тоглуулна (khuushuur, buuz; u3_ux S6)
    function clipKey(t) { return String(t || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim(); }
    function clipFor(t) {
      var k = clipKey(t), hit = null;
      if (!k || !R || !R.AM) return null;
      Object.keys(R.AM).some(function (id) {
        var a = R.AM[id];
        if (a && typeof a.say === 'string' && clipKey(a.say) === k && player.hasFile(id)) { hit = a; return true; }
        return false;
      });
      return hit;
    }
    var ACT = {
      play: function (b) { var o = getP(b); if (R.exam && X && !X.canPlay(b, o)) return; rpInterrupted(); if (o) player.play(o); },
      tts: function (b) { var t = b.getAttribute('data-t'), a = clipFor(t); rpInterrupted(); player.play(a ? { aid: a.id, say: a.say, en: t, entry: a } : { say: t }); },
      playall: function (b) {
        var k = b.getAttribute('data-k'), list = R.seqs[k]; if (!list) return;
        if (R.exam && X && !X.canPlay(b, null, k)) return;
        rpInterrupted();
        var sid = k.split('.')[0];
        var s9 = R.steps && R.steps[R.i];
        if (otOn() && s9 && /^(repeat|vocab|phrases)$/.test(s9.type) && k === s9.id + '.all') return otPlaySeq(s9, true);   // §26: давтах завсартай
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
        if (it.predict) { s.pv = v; s.ok = true; s.done = true; afterAnswer(key); return; }   /* ux1: таамаглал — оноогүй */
        if (!R.exam && it.k === 'mcq' && uxChk(it) && !b.hasAttribute('data-ux-go')) { s.sel = v; refresh(key, '[data-a="mcheck"]'); return; }   /* ux1: сонгоод «Шалгах» */
        if (v === it.a) { s.ok = true; s.done = true; }
        else { s.wrong.push(v); s.tries++; if (s.tries >= maxTries() || (!R.exam && it.k === 'mcq')) { s.reveal = true; s.done = true; } }   /* ux1 (эзэн 05:10): сонголттой асуултад алдвал зөв хариулт тайлбартайгаа шууд гарна */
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
        if (s.sel.length === it.words.length && !R.exam) {   // шалгалт: «Хариулах» товчоор баталгаажуулна (exam2.js)
          var got = s.sel.map(function (w) { return it.words[w]; }).join(' ') + (it.end || '');
          if (got === it.a) { s.ok = true; s.done = true; player.play(pobj({ say: it.say, aid: it.aid, en: it.a })); }
          else { s.tries++; s.sel = []; if (s.tries >= maxTries()) { s.reveal = true; s.done = true; } }
          if (s.done) return afterAnswer(key);
        }
        refresh(key, '.l2-pool .l2-chip, [data-a="unchip"]');
      },
      unchip: function (b) { var key = b.getAttribute('data-k'), s = S(key); s.sel.splice(Number(b.getAttribute('data-j')), 1); refresh(key, '.l2-pool .l2-chip'); },
      chipclear: function (b) { var key = b.getAttribute('data-k'); S(key).sel = []; refresh(key, '.l2-pool .l2-chip'); },
      ml: function (b) {
        var key = b.getAttribute('data-k'), it = R.items[key], s = S(key), i = Number(b.getAttribute('data-i'));
        s.sel = i; s.msg = ''; var t = it.pairs[i][0]; if (U.hasLatin(t) && !/^(flag|emo):/.test(t)) player.play({ say: t });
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
      'sw-again': function (b) { var k = b.getAttribute('data-k'), s = S(k); s.heard = null; s.hok = false; s.mode = null; s.srErr = null; s.srKind = null; s.listening = false; refreshSw(k, '[data-a="sw-sr"], [data-a="sw-self"]'); },   /* fix10 4p */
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
          if (hit && otOn() && R.items[k] && R.kind === 'lesson') otLater(function () { if (!s.said && s.hok && s.heard != null && R.items[k]) { s.said = true; afterAnswer(k); } }, 500, true);   // §26: зөв танигдсан бол «Би чангаар хэлсэн»-ийг өөрөө
        }, function (msg, kind) { s.listening = false; s.mode = 'self'; s.srErr = msg; s.srKind = kind; s.heard = null; refreshSw(k, '[data-a="sw-said"]'); announce(msg); });
      },
      progress: function () { global.location.href = 'member.html'; },   // a2_site v1: ахиц «Миний булан»-д
      chart: function (b) { if (R.kind !== 'progress') return; R.chart = Number(b.getAttribute('data-i')); drawProgress('[data-a="chart"][data-i="' + R.chart + '"]'); },
      wtest: function () { nav('test'); },
      tstart: function () { if (R.kind === 'test' && !R.T) testStart(); },
      tsrec: function () {
        var C = R.T; if (!C) return;
        var it = (R.bank[C.items[C.j].id] || {}).it, my = navSeq; if (!it) return;
        return recordVia({ title: 'Ярих', prompt: plain(it.task), modelText: '', modelAudio: '', maxSec: it.maxSec || 20 }).then(function (res) {
          if (!res || !res.ok || my !== navSeq || !R || R.T !== C) return;
          track(res);
          aiGrade(C, 'sp', res, { task: plain(it.task), model: plain(it.model), need: U.needText(it.need) }, null, function () { if (R && R.T === C && my === navSeq && C.items[C.j] && R.bank[C.items[C.j].id].it === it) drawTest(); });
          drawTest();
        });
      },
      redo: function (b) {   // «Дараа нь»: алхмын хариултыг арилгаж дахин хийлгэнэ (эхний хариултын дүн өөрчлөгдөхгүй)
        if (R.kind !== 'lesson') return;
        var i = Number(b.getAttribute('data-i')) || 0, sid = R.steps[i] && R.steps[i].id; if (!sid) return;
        Object.keys(R.st).forEach(function (k) { if (k === sid || k.indexOf(sid + '.') === 0) delete R.st[k]; });
        freshStep(R.lid, sid);
        R.i = i; R.resumed = false; drawStep(false);
      },
      next: function () {
        if (R.kind === 'test') return testNext();
        if (R.kind !== 'lesson') return;
        if (R.exam && X && X.beforeNext() === false) return;   // шалгалт: хариулаагүй асуултыг нэг удаа сануулна, цаг дууссан г.м.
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
        if (otOn()) { R.otHold = null; var c0 = otStack(false); if (c0) { otFocus(c0); return; } }
        var f = root.querySelector('.l2-item[data-open] button:not([disabled]), .l2-item[data-open] input'); if (f && f.focus) f.focus();
      },
      back: function () { if (R.kind === 'lesson' && R.i > 0) { R.i--; drawStep(false); } },
      goto: function (b) { if (R.kind === 'lesson') { R.i = Number(b.getAttribute('data-i')) || 0; R.resumed = false; drawStep(false); } },
      exit: function () {
        // Бичлэг хийсэн алхмаас гарахад асууна (e2 Б18)
        var has = R && R.st && Object.keys(R.st).some(function (k) { var x = R.st[k]; return x && ((x.res && (x.res.blob || Object.keys(x.res).some(function (n) { return x.res[n] && x.res[n].blob; }))) || (x.log && Object.keys(x.log).some(function (n) { return x.log[n] && x.log[n].blob; }))); });
        if ((has || (R.kind === 'lesson' && R.i > 0)) && R.kind === 'lesson' && !doc.getElementById('l2-exitq')) {   /* ux1 */
          var q = doc.createElement('div'); q.id = 'l2-exitq'; q.className = 'l2-note';
          q.innerHTML = '<p tabindex="-1">' + (has ? 'Хичээлээс гарах уу? Энэ алхмын бичлэг хадгалагдахгүй.' : 'Хичээлээс гарах уу? Дараа нь энэ алхмаас үргэлжлүүлж болно.') + '</p><div class="l2-row"><button type="button" class="l2-primary" data-a="exit-yes">Тийм, гарах</button><button type="button" data-a="exit-no">Үгүй</button></div>';
          var top = root.querySelector('.l2-top'); if (top && top.nextSibling) root.insertBefore(q, top.nextSibling); else root.insertBefore(q, root.firstChild);
          q.querySelector('p').focus(); return;
        }
        player.stop(); nav('');
      },
      'exit-yes': function () { player.stop(); nav(''); },
      'exit-no': function () { var q = doc.getElementById('l2-exitq'); if (q && q.parentNode) q.parentNode.removeChild(q); var x = root.querySelector('[data-a="exit"]'); if (x) x.focus(); },
      home: function () { player.stop(); nav(''); },
      open: function (b) {
        var l = b.getAttribute('data-l'), sid = b.getAttribute('data-s');
        if (l === 'progress') { global.location.href = 'member.html'; return; }
        if (l === 'test') return nav(l);
        if (!isOpen(l)) return lockedView(root, l);
        nav(l + (sid ? '/' + sid : ''));
      },
      hw: function (b) { nav((b.getAttribute('data-l') || R.lid) + '/hw'); },
      'ol-restart': function (b) {   // owner_layout v1: одоогийн хичээлийг эхний алхмаас
        var l = b.getAttribute('data-l'); if (!l) return;
        try { if (global.confirm && !global.confirm('Энэ хичээлийн ахиц тань устна. Итгэлтэй байна уу?')) return; } catch (e) {}   // site6a (ux_a 4)
        if (!isOpen(l)) return lockedView(root, l);
        if (P.pos[l]) { delete P.pos[l]; save(); }
        nav(l);
      },
      'ol-lv': function (b) { var v0 = b.getAttribute('data-v'); LV = /^(a1|a2|b1|b2)$/.test(v0) ? v0 : 'a1'; st.set('lv', LV); home(root); },   // a2_site v1
      'ol-pick': function () { var x = doc.getElementById('ol-list'); if (!x) return; try { x.scrollIntoView({ block: 'start' }); } catch (e) {} try { x.focus({ preventScroll: true }); } catch (e) {} },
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
        if (s.skill && st2.t === 0) { var a0 = attOf(R.lid), mk = s.id + '.m.' + want, si0 = A.SK.indexOf(s.skill); if (!a0.it[mk] && si0 >= 0 && si0 < 4) { a0.it[mk] = i === want ? [1, si0, s.id] : [0, si0, s.id, ['en|' + String(s.items[want].en).toLowerCase()]]; save(); } }
        if (i === want) { st2.ok[i] = 1; st2.k++; st2.t = 0; }
        else { st2.t++; if (st2.t >= 2) { st2.ok[want] = 1; st2.k++; st2.t = 0; } }
        redrawBody(st2.k < s.items.length ? '.l2-card .l2-play' : '.l2-lines .l2-play');
        if (st2.k < s.items.length) { var nx = s.items[st2.ord[st2.k]]; player.play(pobj(nx, 'N')); }
      },
      rec: function (b) {
        var s = R.steps[R.i], st2 = S(s.id), n = Number(b.getAttribute('data-n')), atts = s.attempts && s.attempts.length ? s.attempts : [{ showText: true }];
        var show = atts[n].showText !== false;
        var my = navSeq;
        return recordVia({ title: s.title, prompt: plain(s.instr), modelText: show && !(s.cue && s.cue.length) && !s.hideModel ? plain(frameText(s)) : '', modelAudio: modelUrl(s.aid), maxSec: s.maxSec, autoStart: otOn() && !!P.micOk, review: s.grade === 'ai', sil: (s.maxSec || 20) <= 15 ? 'rp' : 'free' }).then(function (res) {
          if (!res || !res.ok || my !== navSeq) return;
          dropRes(st2.res[n]); st2.res[n] = track(res); if (st2.grade) delete st2.grade[n];
          if (s.tag && s.save !== false && res.blob) recdb.put(s.tag, res.blob, { lid: R.lid, step: s.id });
          redrawBody('[data-a="rec"][data-n="' + n + '"]');
          otRecDone(s, n);
          if (s.grade === 'ai') {   // хиймэл оюун: өдрийн хязгаар, нэвтрэлт, микрофоныг aiGrade шалгана
            var box = doc.getElementById('l2g-' + s.id + '-' + n);
            aiGrade(attOf(R.lid), s.id + '.a' + n, res, { task: plain(s.aiTask || s.instr), model: s.modelSay || plain(s.model), need: U.needText(s.need) }, box,
              function (j) { if (st2.res[n] === res) { st2.grade = st2.grade || {}; st2.grade[n] = j; } });
          }
        });
      },
      'sh-rec': function (b) {
        var s = R.steps[R.i], k = b.getAttribute('data-k'), l = s.shadow.lines[Number(b.getAttribute('data-j'))];
        return recordVia({ title: 'Дагаж хэлэх', prompt: plain(s.shadow.instr), modelText: l.en, modelAudio: modelUrl(l.aid), maxSec: 10, sil: 'short' }).then(function (res) {
          if (res && res.ok) { dropRes(S(k).res); S(k).res = track(res); redrawBody('[data-a="sh-both"][data-k="' + k + '"], [data-a="sh-rec"][data-k="' + k + '"]'); otShDone(s, k); }
        });
      },
      'sh-self': function (b) {
        var s = R.steps[R.i], k = b.getAttribute('data-k'), l = s.shadow.lines[Number(b.getAttribute('data-j'))];
        S(k).res = { ok: true, selfCheck: true }; player.play(pobj(l, 'N'));
        redrawBody('[data-a="sh-rec"][data-k="' + k + '"]');
        if (otOn()) otLater(function () { otShFocus(s); otCheck(); }, 600, true);
      },
      'sh-both': function (b) {
        var s = R.steps[R.i], k = b.getAttribute('data-k'), l = s.shadow.lines[Number(b.getAttribute('data-j'))], r = S(k).res;
        player.play(pobj(l, 'N'), function () { if (r && r.url) { var t = player.tok; player.seqOn = true; player.timer = setTimeout(function () { if (player.tok === t) playUrl(r.url, function () { player.seqOn = false; }); }, 400); } });
      },
      'rp-start': function () { var s = R.steps[R.i], st2 = S(s.id); Object.keys(st2.log || {}).forEach(function (n) { dropRes(st2.log[n]); }); st2.pos = -1; st2.log = {}; st2.fin[st2.pass] = false; rpNext(s); },
      'rp-pass': function (b) { var s = R.steps[R.i], st2 = S(s.id); player.stop(); Object.keys(st2.log || {}).forEach(function (n) { dropRes(st2.log[n]); }); st2.pass = Number(b.getAttribute('data-n')); st2.pos = -1; st2.wait = null; st2.playing = false; st2.log = {}; if (otOn() && !otStepOff(s)) rpNext(s); else redrawBody('[data-a="rp-start"]'); },
      'rp-cont': function () { var s = R.steps[R.i], st2 = S(s.id); player.stop(); st2.playing = false; rpNext(s); },
      'rp-rec': function () {
        var s = R.steps[R.i], st2 = S(s.id), l = s.lines[st2.wait], pass = (s.passes || [{}])[st2.pass] || {};
        if (st2.busy) return; st2.busy = true;
        // Бичвэргүй үед бичлэг хийхээс өмнө жишээг сонсгохгүй (v2 personas I8)
        return recordVia({ title: 'Таны ээлж', prompt: plain(l.mn), modelText: pass.showText !== false ? plain(l.en) : '', modelAudio: pass.showText !== false ? modelUrl(l.aid) : '', maxSec: l.maxSec || s.maxSec || 15, autoStart: !!P.micOk, review: aiLine(s, st2.wait, st2), sil: pass.showText !== false ? 'rp' : 'free' }).then(function (res) {
          st2.busy = false;
          if (res && res.ok && S(s.id).wait === st2.wait) {
            dropRes(st2.log[st2.wait]); st2.log[st2.wait] = track(res);
            if (l.tag && res.blob) recdb.put(l.tag, res.blob, { lid: R.lid, step: s.id });   // try7a: эхний/сүүлийн бичлэгийн харьцуулалт
            if (aiLine(s, st2.wait, st2)) aiGrade(spBox(), s.id + '.l' + st2.wait, res, { task: plain(l.mn), model: plain(l.en), need: R.exam ? [] : U.needText(lineNeed(s, l)) }, null, R.exam && X ? X.spDone(s.id + '.l' + st2.wait, l, s) : null);   // шалгалт: агуулгаар үнэлнэ, хэллэгээр биш (NEW-M5)
            rpNext(s);
          }
        });
      },
      'rp-self': function () {
        var s = R.steps[R.i], st2 = S(s.id), l = s.lines[st2.wait], show = (passes(s)[st2.pass] || {}).showText !== false;
        st2.self = true; redrawBody(show ? '[data-a="rp-said"]' : '[data-a="rp-model"]'); if (show) player.play(pobj(l, null));
      },
      'rp-model': function () { var s = R.steps[R.i], st2 = S(s.id); st2.modelOn = true; redrawBody('[data-a="rp-said"]'); player.play(pobj(s.lines[st2.wait], null)); },
      'rp-again': function () { var s = R.steps[R.i], st2 = S(s.id); player.play(pobj(s.lines[st2.wait], null)); },
      'rp-said': function () { var s = R.steps[R.i], st2 = S(s.id); st2.log[st2.wait] = { self: true }; if (aiLine(s, st2.wait, st2)) spNote(spBox(), s.id + '.l' + st2.wait, { st: 'nomic' }); rpNext(s); },
      'rp-xrec': function () {
        var s = R.steps[R.i], x = s.extra;
        var hide = noText(s);   // бичвэргүй алхмын нэмэлт дасгалд жишээг урьдчилан харуулахгүй
        return recordVia({ title: s.title, prompt: plain(x.instr), modelText: hide ? '' : plain(x.model), modelAudio: hide ? '' : modelUrl(x.modelAid), maxSec: x.maxSec || 10, sil: 'free' }).then(function (res) { if (res && res.ok) { dropRes(S(s.id + '.x').res); S(s.id + '.x').res = track(res); redrawBody('[data-a="rp-xrec"]'); } });
      },
      'gist-text': function () { var s = R.steps[R.i]; S(s.id).phase = 'text'; player.stop(); redrawBody('.l2-playall'); if (otOn() && !otStepOff(s)) otTextPart(s); },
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
    /* =============== Нэг даралт (one-tap flow, engine_hooks §26, v2) ===============
       Хичээлийн дэлгэц (шалгалт, 7 хоногийн сорил, гэрийн даалгавар биш). Горим (localStorage 'auto'): 1 энгийн, 2 тайван (×1,75), 0 унтраасан.
       Асуултыг нэг нэгээр; нэг дуутай асуултуудыг (ярианы ойлгох хэсэг, загвар) хамт харуулж, унших хугацааны дараа дууг эхлүүлнэ.
       Зөв → (тайлбартай бол унших хугацаа) → дараагийнх; буруу → засвар, удаан дахин сонсгоод «Дараагийн асуулт». Алхам дуусч, дуу
       тоглохгүй үед л 3 секундийн «Энд үлдэх» мөрийн дараа шилжинэ. Алхмын `auto: "off"` — гараар, `"next"`/`"record"` — заавал шилжинэ.
       Эх: review/onetap_block.js (review/onetap_patches.py оруулна). */
    var OTT = 0, OTRM = false, otGest = false, otKbd = false, otStays = 0, OT_BASE = 3000;
    try { OTRM = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    var OT_SILENT = 'data:audio/wav;base64,UklGRhQBAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
    // Эхний бодит товшилтоор (touchend/click/keydown — хөтчийн «хэрэглэгчийн идэвхжүүлэлт») нийтийн <audio> ба хөтчийн дууг «нээнэ»,
    // хүлээгдэж буй «▶ Эхлэх»-ийн дууг тоглуулна (try_ux 6, onetap_ux 2, 10; code 8)
    function otPrime(e) {
      if (e && e.type === 'keydown') otKbd = true; else if (e) otKbd = false;
      var ub = doc.getElementById('l2-unblock');
      if (!otGest) {
        try {
          var a = player.audio();
          if (player.idle() && (!a.src || a.paused)) { a.src = OT_SILENT; var pp = a.play(); if (pp && pp.then) pp.then(function () { otGest = true; try { a.pause(); } catch (x) {} }, function () {}); else otGest = true; }
          else otGest = true;
        } catch (x) {}
        try { if (global.speechSynthesis && global.SpeechSynthesisUtterance) { var u = new global.SpeechSynthesisUtterance(' '); u.volume = 0; global.speechSynthesis.speak(u); } } catch (x) {}
      }
      var tg = e && e.target && e.target.closest ? e.target : null;
      if (ub && e && e.type === 'click' && !(tg && tg.closest('#l2-unblock, [data-a="play"], [data-a="tts"], [data-a="playall"], [data-a="ot-now"]'))) { try { ub.click(); } catch (x) {} }
    }
    if (doc && doc.addEventListener) ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (t) { try { doc.addEventListener(t, otPrime, true); } catch (e) {} });
    function otGestured() { try { var ua = global.navigator && global.navigator.userActivation; if (ua && ua.hasBeenActive) return true; } catch (e) {} return otGest; }
    function otUnblock(fn) {
      if (!player.onBlocked) return fn();
      player.onBlocked(fn);
      var ub = doc.getElementById('l2-unblock'); if (ub) ub.innerHTML = '<span aria-hidden="true">▶</span> Эхлэх';
    }
    function otUnblockDrop() { var u = doc.getElementById('l2-unblock'); if (u && u.parentNode) u.parentNode.removeChild(u); }
    function otMode() { var v = st.get('auto', 1); return v === 0 ? 0 : v === 2 ? 2 : 1; }
    function otAuto() { return otMode() !== 0; }
    // Хурд: тайван горим ×1,75; 🐢 асаалттай бол ×1,5 (onetap_elt 7)
    function otPace() { var p = otMode() === 2 ? 1.75 : 1; if (player.speed === 'slow') p = Math.max(p, 1.5); return p; }
    function otLayout() { return !!(R && R.kind === 'lesson' && !R.exam && R.steps && R.steps.length); }
    function otOn() { return otLayout() && otAuto(); }
    function otStepOff(s) { return !s || s.auto === 'off'; }
    function otLen(t) { return plain(String(t || '')).length; }
    // Чимээгүй болоод бичлэг зогсох хугацаа: дагаж хэлэх 2 с, бичвэртэй ээлж 3 с, чөлөөт яриа 5 с; тайван горимд +1,5 с; алхмын `silenceSec`
    function otSilence(kind) {
      var s = R && R.steps && R.steps[R.i];
      if (s && s.silenceSec) return Math.round(s.silenceSec * 1000);
      return (kind === 'short' ? 2000 : kind === 'rp' ? 3000 : 5000) + (otMode() === 2 ? 1500 : 0);
    }
    var OT_MANUAL = { prepare: 1, write: 1, setup: 1, result: 1, selfcheck: 1 };
    function otAutoBtn() {
      var m = otMode(), lab = m === 0 ? 'унтраалттай' : m === 2 ? 'тайван хурдтай' : 'асаалттай';
      return '<button type="button" class="l2-auto' + (m ? ' on' : '') + '" data-a="ot-auto" aria-label="Өөрөө үргэлжлэх: ' + lab + '" title="Өөрөө үргэлжлэх: ' + lab + '">' +
        '<span aria-hidden="true">⏩</span>' + (m === 2 ? '<span class="l2-autot"> Тайван</span>' : m ? '<span aria-hidden="true"> ✓</span>' : '') + '</button>';
    }
    function otPauseBtn() {
      var p = !!(R && R.otPause);
      return '<button type="button" class="l2-pz" data-a="ot-pause" aria-pressed="' + p + '" aria-label="' + (p ? 'Үргэлжлүүлэх' : 'Түр зогсоох') + '"><span aria-hidden="true">' + (p ? '▶' : '⏸') + '</span></button>';
    }
    function otClear() {
      OTT++;
      if (R) { clearInterval(R.otPoll); R.otPoll = null; clearTimeout(R.otSlT); R.otHold = null; R.otBad = false; R.otCd = null; R.otLastWhy = ''; }
      ['l2-ottoast', 'l2-otcd'].forEach(function (id) { var t = doc.getElementById(id); if (t && t.parentNode) t.parentNode.removeChild(t); });
    }
    // fn-г ms (× хурд)-ийн дараа; wait бол дуу дуусах хүртэл (12 с хүртэл); хуудас нуугдсан, ⏸ үед хүлээнэ. Алхам солигдвол цуцлагдана.
    function otLater(fn, ms, wait) {
      var my = OTT, waited = 0;
      var tick = function () {
        if (my !== OTT || !otLayout()) return;
        if (doc.hidden || (R && R.otPause) || (wait && waited < 12000 && !player.idle())) { waited += 250; setTimeout(tick, 250); return; }
        fn();
      };
      setTimeout(tick, Math.round(ms * otPace()));
    }
    function otBody() { return doc.getElementById('l2-body'); }
    function otEls() {
      var b = otBody(); if (!b) return [];
      return Array.prototype.filter.call(b.querySelectorAll('.l2-item, .l2-recall'), function (el) { return !(el.closest && el.closest('.l2-rp')); });
    }
    function otOpenEls() { return otEls().filter(function (el) { return el.hasAttribute('data-open'); }); }
    // Нэг дуунд хамаарах асуултууд (ойлгох хэсэг, загвар, `lines`/`say`-тэй алхмын дуугүй асуултууд): хамт харуулна (onetap_elt 1)
    function otShared(s) {
      if (!s) return false;
      if (s.type === 'dialogue') return S(s.id).phase === 'gist';
      if (s.type === 'model') return true;
      if (s.type === 'read' && (s.items || []).length) return true;   // fix10 4f
      if (!(s.lines || s.say || s.aid || s.video) || s.type === 'video' || s.type === 'roleplay') return false;
      return !otEls().some(function (el) { var it = R.items[el.getAttribute('data-k')]; return it && (it.say || it.aid); });
    }
    // Асуултыг нэг нэгээр: одоогийнх (эсвэл саяхан хариулсан, R.otHold) харагдана, дараагийн хариулаагүй нь нуугдана
    function ux5Qn(el, j, n) {   /* ux5: олон хэсэгтэй алхамд «Хэсэг 2 / 4 · Асуулт 1 / 6» (26 асуулт нэг дор ядраадаг) */
      try { var p = el.closest && el.closest('.l2-part'), b = otBody(); if (p && b) { var ps = Array.prototype.filter.call(b.querySelectorAll('.l2-part'), function (x) { return !!x.querySelector('.l2-item'); }); if (ps.length > 1) { var its = Array.prototype.slice.call(p.querySelectorAll('.l2-item')), k = its.indexOf(el); if (k >= 0 && its.length > 1) return 'Хэсэг ' + (ps.indexOf(p) + 1) + ' / ' + ps.length + ' · Асуулт ' + (k + 1) + ' / ' + its.length; } } } catch (e) {}
      return 'Асуулт ' + (j + 1) + ' / ' + n;
    }
    function otStack(fresh) {
      if (!otOn() || otStepOff(R.steps[R.i])) return null;
      var s = R.steps[R.i], els = otEls(), n = els.length, curI = -1, hold = R.otHold ? doc.getElementById('l2i-' + R.otHold) : null, shared = otShared(s), i;
      if (hold && !shared) curI = els.indexOf(hold);
      if (curI < 0) for (i = 0; i < n; i++) if (els[i].hasAttribute('data-open')) { curI = i; break; }
      els.forEach(function (el, j) {
        var later = !shared && n > 1 && curI >= 0 && j > curI && el.hasAttribute('data-open');
        el.classList.toggle('l2-later', later);
        el.classList.toggle('l2-cur', n > 1 && j === curI);
        var q = null; for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.classList.contains('l2-qn')) q = c;
        if (n > 1 && (j === curI || shared)) { if (!q) { q = doc.createElement('p'); q.className = 'l2-qn'; el.insertBefore(q, el.firstChild); } q.textContent = ux5Qn(el, j, n); }   /* ux5: хэсгээр */
        else if (q) q.parentNode.removeChild(q);
      });
      var b = otBody();
      if (b) Array.prototype.forEach.call(b.querySelectorAll('.l2-part, .l2-ex'), function (p) {
        var its = p.querySelectorAll('.l2-item');
        p.classList.toggle('l2-later', !!its.length && Array.prototype.every.call(its, function (x) { return x.classList.contains('l2-later'); }));
      });
      var cur = curI >= 0 ? els[curI] : null;
      if (fresh && cur) { otUnblockDrop(); otFocus(cur, otNoScroll(s)); otItemAudio(cur); }
      return cur && cur.hasAttribute('data-open') ? cur : null;
    }
    // Унших алхамд (эх, цэс, ярианы бичвэр) дэлгэцийг гүйлгэхгүй (onetap_elt 15)
    function otNoScroll(s) { return !!s && (s.type === 'read' || s.type === 'context' || s.type === 'task' || (s.type === 'dialogue' && S(s.id).phase === 'text')); }
    // Фокус дарааллаар: оролт → асуултын бичвэр → сонголт → үндсэн товч → бусад товч (code N2, ux 13)
    function otFocus(el, noScroll) {
      if (!el) return;
      var sels = ['input:not([readonly])', '.l2-q', '.l2-opts button:not([disabled])', 'button.l2-primary:not([disabled])', 'button:not([disabled])'], f = null;
      for (var i = 0; i < sels.length && !f; i++) f = el.querySelector(sels[i]);
      if (f && f.classList.contains('l2-q')) f.setAttribute('tabindex', '-1');
      if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
      if (!noScroll && el.scrollIntoView) { try { el.scrollIntoView({ block: R.otLastWhy ? 'nearest' : 'center', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} } }
    }
    function otFocusSel(sel) { var b = otBody(), f = b && b.querySelector(sel); if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } try { f.scrollIntoView({ block: 'center', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) {} } }
    // Сонсох асуулт гарч ирэхэд асуулт, сонголтыг унших хугацааны дараа дууг тоглуулна (нэг удаа; яриа тоглож байхад биш; onetap_elt 11)
    function otItemAudio(el) {
      var k = el && el.getAttribute('data-k'), it = k && R.items[k];
      if (!it || !otOn() || !it.say || (it.k !== 'mcq' && it.k !== 'type') || player.seqOn) return;
      var s0 = S(k); if (s0.otPl) return; s0.otPl = 1;
      var o = pobj({ say: it.say, aid: it.aid, en: it.k === 'mcq' ? it.say : '' }, null);
      var ms = Math.min(5000, 1200 + 40 * (otLen(it.q) + (it.opts || []).map(otLen).reduce(function (a, b) { return a + b; }, 0)));
      otLater(function () { if (!otGestured()) return otUnblock(function () { player.play(o); }); player.play(o); }, ms, true);
    }
    // Зөв хариултын дараа фокусыг хариултын мөрөнд (дэлгэц уншигч «Зөв!»-ийг уншина; ux 7)
    function otFb(key) {
      var el = doc.getElementById('l2i-' + key), fbp = el && el.querySelector('.l2-fb'); if (!fbp) return;
      fbp.setAttribute('tabindex', '-1'); try { fbp.focus({ preventScroll: true }); } catch (e) {}
    }
    function otWhy(it, s) { return plain(String((it && it.why) || '') + ' ' + String((s && s.note) || '')).trim(); }
    // Асуултад хариулсны дараа: зөв → (тайлбар бол унших хугацаа) дараагийнх; буруу (засвар) → удаан дахин сонсгоод «Дараагийн асуулт»
    function otAfter(key) {
      var it = R.items[key] || {}, s = S(key), el = doc.getElementById('l2i-' + key), s0 = R.steps[R.i];
      var bad = !!(s.reveal || (it.k === 'match' && Object.keys(s.t || {}).some(function (x) { return s.t[x] >= 2; })));
      var more = otOpenEls().some(function (x) { return x !== el; }), why = otWhy(it, s);
      R.otBad = bad; R.otLastWhy = why;
      if (bad) {
        otReveal(key, it, el);
        if (more && el && !otShared(s0)) {
          var b = doc.createElement('button'); b.type = 'button'; b.className = 'l2-primary l2-otgo'; b.setAttribute('data-a', 'ot-go'); b.textContent = 'Дараагийн асуулт';
          el.appendChild(b);
          if (typeof t7Bad === 'function') t7Bad(b);
        } else {
          R.otHold = null; if (more) R.otBad = false; otStack(false);
          if (!more && s0 && s0.type === 'dialogue' && S(s0.id).phase === 'gist') { var gt = root.querySelector('[data-a="gist-text"]'); if (gt) gt.classList.add('l2-primary'); }
          else otNav();
          if (typeof t7Bad === 'function') t7Bad(null);
        }
        return;
      }
      if (more && el && !otShared(s0)) { var b2 = doc.createElement('button'); b2.type = 'button'; b2.className = 'l2-primary l2-otgo'; b2.setAttribute('data-a', 'ot-go'); b2.textContent = 'Дараагийн асуулт'; el.appendChild(b2); return; }   /* ux1 */
      var ms = why ? Math.max(2500, 1500 + 60 * why.length) * (s.tries ? 1.5 : 1) : 900;
      otLater(function () {
        if (!R || R.steps[R.i] !== s0) return;
        R.otHold = null;
        var c = otStack(true); otNav();
        if (!c) otNext(s0);
      }, ms, !player.seqOn);
    }
    // Засвар: оролтын бичвэрийг харуулж удаан дахин сонсгоно; англи хариултыг чангаар хэлүүлнэ (onetap_elt 9, 10)
    function otReveal(key, it, el) {
      var slow = function (o) { otLater(function () { player.play(U.assign(o, { rate: 'slow' })); }, 700, true); };
      if (it.say && el && !el.querySelector('.l2-heard')) { var p = doc.createElement('p'); p.className = 'l2-heard'; p.setAttribute('lang', 'en'); p.textContent = '«' + plain([].concat(it.say).join(' ')) + '»'; el.appendChild(p); }
      if (it.say && (it.k === 'mcq' || it.k === 'type')) return slow(pobj({ say: it.say, aid: it.aid, en: it.k === 'mcq' ? it.say : '' }, null));
      var rl = R.relisten && R.relisten[key], list = rl && R.seqs[rl];
      if (list && list.length) return otLater(function () { player.seq(list.map(function (x) { return { o: U.assign({}, x.o, { rate: 'slow' }), pause: x.pause }; })); }, 700, true);
      var en = revealText(it);
      if (en && U.hasLatin(en) && !/[Ѐ-ӿ]/.test(en) && el) {
        var h = doc.createElement('p'); h.className = 'l2-hint'; h.textContent = 'Чангаар нэг хэлээд дараагийн асуулт руу шилжээрэй.'; el.appendChild(h);
        slow({ say: plain(en), en: plain(en) });
      }
    }
    // Алхмын бүх асуулт хариулагдсаны дараа: яриа → бичвэртэй хэсэг, дуудлага → дагаж хэлэх, бусад → алхам дууссан эсэх
    function otNext(s) {
      var st0 = S(s.id);
      if (s.type === 'dialogue' && st0.phase === 'gist' && !R.otBad) {
        st0.phase = 'text'; player.stop(); redrawBody();
        var h = root.querySelector('.l2-h'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
        try { global.scrollTo(0, 0); } catch (e) {}
        otTextPart(s); return;
      }
      if (s.type === 'pron' && s.shadow && s.shadow.lines && s.shadow.record) return otShFocus(s);
      if (s.type === 'record') return otFocusSel('[data-a="rec"].l2-primary, [data-a="rec"]');
      if (typeof t7Next === 'function' && t7Next(s)) return;
      otCheck();
    }
    // Ярианы бичвэртэй хэсэг: `after` (анзаарах даалгавар)-ыг уншиж амжих хугацааны дараа дууг эхлүүлнэ (onetap_elt 2)
    function otTextPart(s) {
      var ms = s.after ? Math.max(2500, 50 * otLen(s.after)) : 800;
      otCount(ms, 'Яриа', function () { otPlaySeq(s); });
    }
    function otMark(s) {
      var b = otBody(); if (!b) return null;
      return function (i) {
        Array.prototype.forEach.call(b.querySelectorAll('.l2-line.now, .l2-line.l2-turn'), function (x) { x.classList.remove('now', 'l2-turn'); var c = x.querySelector('.l2-cue'); if (c) c.parentNode.removeChild(c); });
        var el = s.type === 'dialogue' ? doc.getElementById('l2ln-' + s.id + '-' + i) : (i >= 0 ? b.querySelectorAll('.l2-lines .l2-line')[i] : null);
        var row = el && (el.classList.contains('l2-line') ? el : el.querySelector('.l2-line'));
        if (row) { row.classList.add('now'); try { row.scrollIntoView({ block: 'nearest', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) {} }
        return row;
      };
    }
    // Дагаж хэлэх завсартай тоглуулалт: мөр бүрийн дараа 1,6 × (мөрийн урт) + 1 с (2–10 с, × хурд), «🗣 Одоо та хэлээрэй» (onetap_elt 6, ux 15)
    function otEcho(list, onLine, end) {
      player.stop(); var tok = player.tok, i = 0, row = null;
      var step = function () {
        if (tok !== player.tok) return;
        if (i >= list.length) { player.seqOn = false; if (onLine) onLine(-1); if (end) end(); return; }
        var it = list[i], k = i++, t0 = Date.now();
        row = onLine ? onLine(k) : null;
        player.play(it.o, function () {
          var d = player.lastDur > 0 ? player.lastDur * 1000 : Date.now() - t0;
          var gap = Math.round(Math.min(10000, Math.max(2000, 1.6 * d + 1000)) * otPace());
          player.seqOn = true;
          if (row) { row.classList.add('l2-turn'); var c = doc.createElement('span'); c.className = 'l2-cue'; c.innerHTML = '<span aria-hidden="true">🗣</span> Одоо та хэлээрэй <button type="button" class="l2-cuenext" data-a="ot-echo-next" style="margin-left:8px;padding:6px 14px;border:0;border-radius:10px;background:#1d4ed8;color:#fff;font-weight:700;font-size:15px">Дараагийнх ▸</button>'; row.appendChild(c);
            R.otEchoNext = function () { tok = player.tok; step(); };   /* fix10 4o: хэрэглэгч дарахад л үргэлжилнэ */ }
          else player.timer = setTimeout(step, gap);
        });
        tok = player.tok; player.seqOn = true;
      };
      step();
    }
    function otPlaySeq(s, echo, list0) {
      var list = list0 || R.seqs[s.id + '.all']; if (!list || !list.length) return;
      var my = OTT, st0 = S(s.id), mark = otMark(s);
      var end = function () { if (my !== OTT) return; st0.otHeard = 1; var c = otStack(false); if (c) { otFocus(c, otNoScroll(s)); otItemAudio(c); } otNav(); otCheck(); };
      var go0 = function () { if (my !== OTT) return; if (echo) otEcho(list, mark, end); else player.seq(list, mark, end); };
      if (!otGestured()) return otUnblock(go0);
      go0();
    }
    // Тоолох мөр: «Яриа N секундын дараа эхэлнэ [Одоо эхлүүлэх]» (асуулт, нөхцөлийг уншиж амжих хугацаа; onetap_elt 1, 12)
    function otCountManual(what, go) {   /* ux1_v1: тоолуургүй, «▶ Сонсох» дарахад эхэлнэ */
      var my = OTT, b = otBody(); if (!b) return go();
      var old = doc.getElementById('l2-otcd'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var d = doc.createElement('div'); d.id = 'l2-otcd'; d.className = 'l2-cdn ux-cdn';
      d.innerHTML = '<button type="button" class="l2-primary" data-a="ot-now"><span aria-hidden="true">▶</span> Сонсох</button>';
      var at = b.querySelector('.l2-instr') || b.querySelector('.l2-h');
      if (at && at.parentNode === b) b.insertBefore(d, at.nextSibling); else b.insertBefore(d, b.firstChild);
      var fired = false;
      R.otCd = function () { if (fired || my !== OTT) return; fired = true; R.otCd = null; if (d.parentNode) d.parentNode.removeChild(d); go(); };
    }
    function otCount(ms, what, go) { return otCountManual(what, go);
      var my = OTT, b = otBody(); if (!b) return go();
      ms = Math.round(ms * otPace());
      if (ms < 1500) return otLater(go, ms / otPace(), false);
      var old = doc.getElementById('l2-otcd'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var d = doc.createElement('div'); d.id = 'l2-otcd'; d.className = 'l2-cdn';
      d.innerHTML = '<span><span aria-hidden="true">⏱</span> ' + esc(what) + ' <b>' + Math.ceil(ms / 1000) + '</b> секундын дараа эхэлнэ.</span><button type="button" data-a="ot-now">Одоо эхлүүлэх</button><i style="animation-duration:' + ms + 'ms"></i>';
      var at = b.querySelector('.l2-instr') || b.querySelector('.l2-h');
      if (at && at.parentNode === b) b.insertBefore(d, at.nextSibling); else b.insertBefore(d, b.firstChild);
      announce(what + ' ' + Math.ceil(ms / 1000) + ' секундын дараа эхэлнэ. Асуултыг уншаарай.');
      var left = ms, fired = false;
      var fin = function () { if (fired || my !== OTT) return; fired = true; R.otCd = null; if (d.parentNode) d.parentNode.removeChild(d); go(); };
      R.otCd = fin;
      var tick = function () {
        if (fired || my !== OTT) return;
        var hold = doc.hidden || (R && R.otPause);
        d.classList.toggle('l2-held', !!hold);
        if (!hold) left -= 250;
        var nb = d.querySelector('b'); if (nb) nb.textContent = String(Math.max(0, Math.ceil(left / 1000)));
        if (left <= 0) return fin();
        setTimeout(tick, 250);
      };
      setTimeout(tick, 250);
    }
    /* ---------- Тайлбар: слайд эсвэл видео ---------- */
    function otText(x) { return typeof x === 'string' ? x : (x && (x.text || x.mn)) || ''; }
    // Догол мөр = нэг слайд. 240 тэмдэгтээс урт бол өгүүлбэрээр хуваана; 80-аас богино эсвэл жижиг үсгээр эхэлсэн хэсгийг нийлүүлнэ (** дотор хуваахгүй)
    function otPoints(s) {
      var out = [];
      (s.explain || []).forEach(function (x, i) {
        var t = otText(x), aid = (x && typeof x === 'object' && x.aid) || (s.explainAudio && s.explainAudio[i]) || '';
        if (aid || t.length <= 240) { out.push({ t: t, aid: aid }); return; }
        var parts = [], cur = '', bold = false;
        for (var j = 0; j < t.length; j++) {
          if (t.substr(j, 2) === '**') { bold = !bold; cur += '**'; j++; continue; }
          cur += t.charAt(j);
          if (!bold && /[.!?]/.test(t.charAt(j)) && t.charAt(j + 1) === ' ') { parts.push(cur); cur = ''; }
        }
        if (cur) parts.push(cur);
        var acc = [];
        parts.forEach(function (p) {
          var l = acc.length ? acc[acc.length - 1] : null;
          if (l != null && (l.trim().length < 80 || p.trim().length < 80 || /^[a-zа-яёөү]/.test(p.trim()) || (l + p).length <= 240)) acc[acc.length - 1] = l + p; else acc.push(p);
        });
        acc.forEach(function (p) { if (p.trim()) out.push({ t: p.trim() }); });
      });
      return out;
    }
    function otVidSrc(v, ext) { v = String(v || ''); if (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/') return v; return base + 'video/' + v + (ext && !/\.[a-z0-9]{2,4}$/i.test(v) ? ext : ''); }
    // Ярианы видео: ойлгох хэсэгт хадмал хавсаргахгүй (onetap_elt 14)
    function otVideoHtml(s) {
      if (!s || !s.video || s.type === 'video' || !otLayout()) return '';
      var cap = s.captions && s.type !== 'dialogue' ? '<track kind="captions" src="' + esc(otVidSrc(s.captions, '.vtt')) + '" srclang="mn" label="Монгол" default>' : '';
      return '<figure class="l2-fig l2-vid"><video class="l2-otv" id="l2v-' + esc(s.id) + '" src="' + esc(otVidSrc(s.video, '.mp4')) + '" controls playsinline preload="metadata"' +
        (s.poster ? ' poster="' + esc(otVidSrc(s.poster, '.jpg')) + '"' : '') + '>' + cap + '</video></figure>';
    }
    function explainHtml(s) {
      var ex = s.explain || [], st0 = S(s.id);
      var txt = '<div class="l2-explain">' + ex.map(function (x) { return '<p>' + fmt(otText(x)) + '</p>'; }).join('') + '</div>';
      var vid = otVideoHtml(s);
      st0.slides = 0;
      if (vid) return vid + (ex.length ? '<details class="l2-exmp"><summary>Тайлбарыг бичвэрээр унших</summary>' + txt + '</details>' : '');
      var pts = otOn() && !otStepOff(s) && !st0.slAll && !s.noSlides ? otPoints(s) : [];   /* ux1: noSlides — тайлбарыг нэг дор */
      if (pts.length < 2) return txt;
      st0.slides = pts.length; if (st0.sl == null || st0.sl >= pts.length) st0.sl = 0;
      return '<div class="l2-slides" id="l2sl-' + esc(s.id) + '" role="group" aria-label="Тайлбар">' + otSlideInner(s, pts) + '</div>' +
        '<button type="button" class="l2-link" data-a="sl-all">Бүх тайлбарыг нэг дор харах</button>';
    }
    function otRestOpen(s) { var st0 = S(s.id); return '<div class="l2-rest" id="l2rest-' + esc(s.id) + '"' + (st0.slides && !st0.slDone && otOn() ? ' hidden' : '') + '>'; }
    // Тод англи хэсгийг дарж сонсоно (onetap_elt 8)
    function otTapBold(h) { return h.replace(/<b>([^<]*[A-Za-z][^<]*)<\/b>/g, function (m, t) { return '<button type="button" class="l2-tts l2-slb" data-a="tts" data-t="' + t + '" lang="en"><b>' + t + '</b></button>'; }); }
    function otSlideInner(s, pts) {
      var st0 = S(s.id), n = pts.length, i = Math.min(st0.sl || 0, n - 1), p = pts[i], last = i === n - 1;
      var fxSay = (String(p.t).match(/\*\*([^*]*[A-Za-z][^*]*)\*\*/g) || []).map(function (x) { return x.replace(/\*\*/g, '').replace(/\b([A-Z]{2,})\b/g, function (w) { return w.toLowerCase(); }); });   // fix14 (эзэн 17:10 «ажиллахгүй»): слайд бүрт тод «▶ Сонсох»
      return '<div class="l2-slide"><p>' + otTapBold(fmt(p.t)) + '</p>' + (fxSay.length ? '<p class="l2-slsay"><button type="button" class="l2-slsayb" data-a="tts" data-t="' + esc(fxSay.join(' ... ')) + '" lang="en"><span aria-hidden="true">▶</span> Сонсох</button></p>' : '') + '</div>' +
        '<div class="l2-slnav"><button type="button" data-a="sl-prev" aria-label="Өмнөх тайлбар"' + (i ? '' : ' disabled') + '><span aria-hidden="true">‹</span></button>' +
        '<span class="l2-slno">' + (i + 1) + ' / ' + n + '</span>' +
        (otAuto() && !st0.slDone ? '<button type="button" data-a="sl-pause" aria-pressed="' + !!st0.slPause + '" aria-label="' + (st0.slPause ? 'Тайлбарыг үргэлжлүүлэх' : 'Тайлбарыг түр зогсоох') + '"><span aria-hidden="true">' + (st0.slPause ? 'Үргэлжлүүлэх ›' : '⏸ Зогсоох') + '</span></button>' : '') +
        '<button type="button" data-a="sl-next"' + (last && !st0.slDone ? ' class="l2-primary"' : '') + (last && st0.slDone ? ' disabled' : '') + ' aria-label="' + (last ? 'Тайлбарыг дуусгах' : 'Дараагийн тайлбар') + '"><span aria-hidden="true">›</span></button></div>' +
        '<div class="l2-sldots" aria-hidden="true">' + pts.map(function (_, j) { return '<i class="' + (j < i ? 'done' : j === i ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    }
    function otDwell(p) { var t = plain(p.t), bold = (String(p.t).match(/\*\*[^*]*[A-Za-z][^*]*\*\*/g) || []).length; return Math.min(25000, Math.max(5000, 3000 + 80 * t.length + 700 * bold)) * otPace(); }
    // Слайдын хугацааг зөвхөн дэлгэц дээр харагдаж байх үед тоолно (нуугдсан таб, гүйлгэсэн үед зогсоно; ux 4)
    function otSlides(s) {
      var st0 = S(s.id), my = OTT;
      clearTimeout(R.otSlT);
      if (!st0.slides || st0.slDone || st0.slPause || !otOn()) return;
      var pts = otPoints(s), idx = st0.sl || 0, p = pts[idx]; if (!p) return;
      var nx = function () { if (my !== OTT || st0.slPause || !R || (st0.sl || 0) !== idx) return; otSlideGo(s, idx + 1, null); };
      if (p.aid && player.hasFile(p.aid)) { player.play({ aid: p.aid, say: '', en: '', entry: amap(p.aid) }, function () { R.otSlT = setTimeout(nx, 700); }); return; }
      var need = otDwell(p), seen = 0;
      var tick = function () {
        if (my !== OTT || st0.slPause || (st0.sl || 0) !== idx || st0.slDone) return;
        var box = doc.getElementById('l2sl-' + s.id), r = box && box.getBoundingClientRect();
        var vis = !doc.hidden && !(R && R.otPause) && r && r.top < (global.innerHeight || 800) - 80 && r.bottom > 60;
        if (vis) seen += 250;
        if (seen >= need) return nx();
        R.otSlT = setTimeout(tick, 250);
      };
      R.otSlT = setTimeout(tick, 250);
    }
    function otSlideGo(s, i, focusSel) {
      var st0 = S(s.id), pts = otPoints(s), box = doc.getElementById('l2sl-' + s.id);
      clearTimeout(R.otSlT);
      if (i >= pts.length) {
        if (st0.slDone) return;
        st0.slDone = 1; player.stop();
        if (box) box.innerHTML = otSlideInner(s, pts);
        var r = doc.getElementById('l2rest-' + s.id); if (r) r.hidden = false;
        otBegin(s, true); return;
      }
      st0.sl = Math.max(0, i);
      if (box) box.innerHTML = otSlideInner(s, pts);
      announce((st0.sl + 1) + ' / ' + pts.length + '. ' + plain(pts[st0.sl].t));   // слайдын бичвэр (code 7)
      if (focusSel && box) { var f = box.querySelector(focusSel); if (!f || f.disabled) f = box.querySelector('[data-a="sl-next"]:not([disabled]), [data-a="sl-prev"]:not([disabled])'); if (f) f.focus(); }
      if (focusSel) player.stop();
      otSlides(s);
    }
    function otVideoPlay(s, v) {
      var st0 = S(s.id), my = OTT;
      v.onended = function () { if (my !== OTT) return; st0.otHeard = 1; st0.vdone = 1; if (s.type === 'video') st0.vplay = 0; otBegin(s, true); otCheck(); };
      if (s.type === 'video') st0.vplay = 1;   // try_engine_patch.py: тоглож байхад алхмыг дахин зурахгүй
      player.stop();
      try {
        var p = v.play();
        if (p && p.then) p.then(null, function (e) {
          if (my !== OTT) return; if (s.type === 'video') st0.vplay = 0;
          if (e && e.name === 'NotAllowedError') otUnblock(function () { otVideoPlay(s, v); }); else announce('Видеог эхлүүлэхийн тулд тоглуулах товчийг дараарай.');
        });
      } catch (e) {}
    }
    function otDecor() {
      var b = otBody(); if (!b) return;
      Array.prototype.forEach.call(b.querySelectorAll('video.l2-otv'), function (v) {
        var hide = function () { var f = v.closest ? v.closest('figure') : null; if (f) f.hidden = true; };
        if (v.error) hide(); else v.addEventListener('error', hide);
      });
    }
    /* ---------- Алхам эхлэх, дуусах ---------- */
    function otOpen(s, first) {
      otClear();
      if (root && root.classList) root.classList.toggle('l2-ot', otLayout());
      if (!otLayout()) return;
      otDecor();
      if (!otOn() || otStepOff(s)) return;
      var my = OTT;
      otStack(false); otNav();
      R.otWas = otComplete(s); R.otAdv = 0; R.otStay = 0;
      R.otPoll = setInterval(function () { if (my === OTT) otCheck(); }, 500);
      if (R.otWas) return;   // буцаж ирсэн, аль хэдийн хийсэн алхам: өөрөө тоглуулахгүй, шилжихгүй
      var st1 = S(s.id);
      if (st1.slides && !st1.slDone) setTimeout(function () { var bx = doc.getElementById('l2sl-' + s.id); if (my === OTT && bx && bx.scrollIntoView) { try { bx.scrollIntoView({ block: 'start', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) {} } }, first ? 1500 : 300);
      setTimeout(function () { if (my === OTT && R && R.steps[R.i] === s) otStart(s); }, first ? 700 : 400);
    }
    // Хамтын дуутай асуулт, дүрд тоглох ярианы өмнөх унших хугацаа (onetap_elt 1, 12)
    function otReadMs(s) {
      var t = otLen(s.scene) + otLen(s.instr);
      if (s.type === 'roleplay') return Math.min(12000, Math.max(3000, 2000 + 45 * t));
      var its = otEls().map(function (el) { return R.items[el.getAttribute('data-k')]; }).filter(Boolean);
      its.forEach(function (it) { t += otLen(it.q) + (it.opts || []).map(otLen).reduce(function (a, b) { return a + b; }, 0); });
      return Math.min(12000, 2000 + 40 * t);
    }
    function otStart(s) {
      var st0 = S(s.id), b = otBody(), fn = null, v = b && b.querySelector('video.l2-otv'), cd = 0, what = 'Яриа';
      if (v && v.closest('figure') && v.closest('figure').hidden) v = null;
      if (st0.slides && !st0.slDone) return otSlides(s);
      if (typeof t7Start === 'function' && t7Start(s)) return;   // try7a_engine_patch.py (shop, slides, fixit)
      if (v && !(s.type === 'dialogue' && st0.phase !== 'gist')) { fn = function () { otVideoPlay(s, v); }; what = 'Видео'; if (otShared(s) && otEls().length) cd = otReadMs(s); }
      else if (s.type === 'dialogue') {
        if (st0.phase === 'gist' && otEls().length) { cd = otReadMs(s); fn = function () { otPlaySeq(s); }; }
        else return otTextPart(s);
      }
      else if (s.type === 'repeat' || s.type === 'vocab' || s.type === 'phrases') { if ((R.seqs[s.id + '.all'] || []).length) fn = function () { otPlaySeq(s, true); }; }
      else if (s.type === 'model' && (s.say || s.aid)) { if (otEls().length) cd = otReadMs(s); what = 'Бичлэг'; fn = function () { player.play(pobj({ say: s.say, aid: s.aid, en: s.text }, s.who), function () { st0.otHeard = 1; otBegin(s, false); }); }; }
      else if (s.type === 'roleplay') { if (st0.pos === -1 && !(st0.fin && st0.fin[st0.pass])) { cd = otReadMs(s); fn = function () { rpNext(s); }; } }
      else if (s.type === 'record' && s.pre && s.pre.length) fn = function () { player.seq(s.pre.map(function (l) { return { o: pobj(l, l.who || 'N') }; }), null, function () { otFocusSel('[data-a="rec"].l2-primary, [data-a="rec"]'); }); };
      else if (s.type === 'video' && typeof vidList === 'function' && typeof vRun === 'function') fn = function () {   // try_engine_patch.py-ийн видео алхам
        var my = OTT;
        vidList().then(function () {
          if (my !== OTT || !R || R.steps[R.i] !== s) return;
          var mv = doc.getElementById('l2-mp4');
          if (!mv && typeof vidHas === 'function' && vidHas(s.video) && !st0.vlive) { redrawBody(); mv = doc.getElementById('l2-mp4'); }
          if (mv) return otVideoPlay(s, mv);
          if (!st0.vdone && !st0.vplay) vRun(s);
        });
      };
      if (!fn) return otBegin(s, false);
      var run = function () { if (!otGestured()) return otUnblock(fn); fn(); };
      if (cd) return otCount(cd / otPace(), what, run);
      run();
    }
    function otBegin(s, scroll) {
      var c = otStack(false);
      if (c) { otFocus(c, !scroll || otNoScroll(s)); otItemAudio(c); otNav(); return; }
      otNav();
      if (s.type === 'pron' && s.shadow && s.shadow.lines && s.shadow.record) return otShFocus(s);
      if (s.type === 'record') return otFocusSel('[data-a="rec"].l2-primary, [data-a="rec"]');
      otCheck();
    }
    function otRecAll(s) { var st0 = S(s.id), atts = s.attempts && s.attempts.length ? s.attempts : [{}]; return atts.every(function (_, n) { return !!(st0.res && st0.res[n]); }); }
    function otRead(s) { return !!((s.notes && s.notes.length) || (s.errors && s.errors.length) || (s.phrases && s.phrases.length) || s.table || (s.type === 'dialogue' && s.after)); }
    function otComplete(s) {
      var b = otBody(), st0 = S(s.id); if (!b || !s) return false;
      if (b.querySelector('.l2-item[data-open], .l2-recall[data-open]')) return false;
      var has = otEls().length > 0;
      if (st0.slides && !st0.slDone) return false;
      if (typeof t7Complete === 'function') { var t7 = t7Complete(s); if (t7 != null) return t7; }   // try7a_engine_patch.py
      switch (s.type) {
        case 'match': return st0.k >= s.items.length && !!st0.otHeard;
        case 'roleplay': return !!(st0.fin && st0.fin[passes(s).length - 1]);
        case 'record': return otRecAll(s) && otAiDone(s) && !!st0.otCmp;
        case 'pron': return !(s.shadow && s.shadow.record && s.shadow.lines) || s.shadow.lines.every(function (_, j) { return !!S(s.id + '.sh.' + j).res; });
        case 'dialogue': return st0.phase === 'text' && !!st0.otHeard;
        case 'repeat': return !!st0.otHeard && !otRead(s);
        case 'vocab': case 'phrases': return has || (!!st0.otHeard && !otRead(s));
        case 'model': return s.soundCheck ? st0.sound === 'yes' || !!st0.otHeard && !!s.start : has || !!st0.otHeard;
        case 'video': return !!st0.vdone;
        case 'grammar': return has || !otRead(s);
        case 'crysta': return true;
        default: return has;
      }
    }
    function otAutoOK(s) { return false; /* ux1_v1: алхмаас алхам руу өөрөө шилжихгүй */
      if (s.auto && s.auto !== 'off') { if (s.type === 'record' && s.grade === 'ai' && !(R.L && R.L.kind === 'try')) return false; return true; }   // өгөгдөл зөвшөөрсөн (try): сүүлийн алхмаас ч төгсгөл рүү
      if (R.i >= R.steps.length - 1) return false;
      if (OT_MANUAL[s.type] || (s.type === 'task' && !otEls().length)) return false;
      if (s.type === 'record' && s.grade === 'ai') return false;
      if (s.type === 'dialogue' && otRead(s)) return false;
      if (s.type === 'roleplay') {
        if (s.extra) return false;
        if (s.need && s.need.length) { var h = heardOf(S(s.id)); if (!h || !needCheck(h, s.need).ok) return false; }
      }
      return true;
    }
    function otPrimary(s) {
      var b = otBody(), st0 = S(s.id); if (!b) return true;
      if (b.querySelector('.l2-item[data-open], .l2-recall[data-open]')) return false;
      if (st0.slides && !st0.slDone) return false;
      if (typeof t7Primary === 'function') { var t7 = t7Primary(s); if (t7 != null) return t7; }
      if (s.type === 'roleplay') return !!(st0.fin && st0.fin[passes(s).length - 1]);
      if (s.type === 'record') return otRecAll(s);
      if (s.type === 'pron') return otComplete(s);
      return true;
    }
    function otNav() {
      if (!otOn() || !root) return; var s = R.steps[R.i], nb = root.querySelector('.l2-nav [data-a="next"]'); if (!nb || !s) return;
      nb.classList.toggle('l2-primary', otStepOff(s) || otPrimary(s));
    }
    function otCheck() {
      if (!otOn() || !R.steps) return;
      var s = R.steps[R.i];
      if (!s || R.otAdv || R.otWas || R.otHold || R.otBad || R.otStay || R.otPause || otStepOff(s)) return;
      if (s.type === 'match') { var sm = S(s.id); if (sm.k >= s.items.length && !sm.otE) { sm.otE = 1; otLater(function () { otPlaySeq(s, true, s.items.map(function (it) { return { o: pobj(it, 'N') }; })); }, 700, true); return; } }
      if (!otComplete(s)) return;
      otNav();
      if (!player.idle()) return;   // дуу тоглож байхад «шилжиж байна» мөр гаргахгүй (ux 1)
      if (otAutoOK(s)) otAdvance(s);
    }
    function otDelay(s) {
      var d = OT_BASE * otPace() * (OTRM ? 2 : 1) * (otKbd ? 2 : 1);
      if (s && s.type === 'record') d += 1000;
      if (R.otLastWhy) d += Math.min(6000, 45 * R.otLastWhy.length);
      return Math.round(d);
    }
    function otAdvance(s) {
      R.otAdv = 1;
      var my = OTT, i0 = R.i, wait = 0, ms = otDelay(s);
      var t = doc.createElement('div'); t.id = 'l2-ottoast'; t.className = 'l2-toast';
      t.innerHTML = '<span>Дараагийн алхам руу шилжиж байна…</span><button type="button" data-a="ot-stay">Энд үлдэх</button><i style="animation-duration:' + ms + 'ms"></i>';
      var nav0 = root.querySelector('.l2-nav'); if (nav0) root.insertBefore(t, nav0); else root.appendChild(t);
      announce('Дараагийн алхам. Үлдэх бол Esc эсвэл «Энд үлдэх».');
      var fire = function () {
        if (my !== OTT || !R || R.i !== i0 || R.otStay || R.kind !== 'lesson') return;
        var a = doc.activeElement, typing = !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.readOnly && root.contains(a));
        if (doc.hidden || typing || R.otPause || doc.querySelector('.ztr-ov') || doc.getElementById('l2-exitq') || doc.getElementById('l2-skipq') || !player.idle()) {
          if ((wait += 500) <= 60000) setTimeout(fire, 500); else { otStayNow(false); otNav(); }   // гацсан дуу: мөрийг арилгаж «Дараах»-ыг цэнхэр болгоно (code 2, ux 5)
          return;
        }
        go(R.i + 1);
      };
      setTimeout(fire, ms);
    }
    // Суралцагч 2 удаа үлдэх, түр зогсоох, буцах бол тайван хурдыг өөрөө асаана (onetap_elt 7)
    function otCalm() {
      if (++otStays < 2 || otMode() !== 1) return;
      st.set('auto', 2); var b = root && root.querySelector('[data-a="ot-auto"]');
      if (b) { var t = doc.createElement('div'); t.innerHTML = otAutoBtn(); b.parentNode.replaceChild(t.firstChild, b); }
      announce('Тайван хурд асаалттай: дуу, шилжилт удаан болно. ⏩ товчоор өөрчилж болно.');
    }
    function otStayNow(focus) {
      if (!R) return; R.otStay = 1;
      var t = doc.getElementById('l2-ottoast'); if (t && t.parentNode) t.parentNode.removeChild(t);
      if (focus) { var nb = root.querySelector('.l2-nav [data-a="next"]'); if (nb) nb.focus(); }
      announce('Энэ алхамд үлдлээ. Бэлэн болсон үедээ «' + T.next + '» товчийг дараарай.');
    }
    function otTouch(b) {
      var a = b.getAttribute('data-a');
      if (b.id !== 'l2-unblock' && !/^(play|tts|playall)$/.test(a)) otUnblockDrop();
      if (!R || !R.otAdv || R.otStay || !doc.getElementById('l2-ottoast')) return;
      if (!/^(next|back|goto|home|ot-stay)$/.test(a)) otStayNow(false);   // ✕ (гарах асуулт) ч үлдээнэ (code 5)
    }
    function otKey(e) {
      if (!R || R.kind !== 'lesson') return false;
      otKbd = true;
      var t = e.target;
      if ((e.key === 'Escape' || e.key === 'Esc') && doc.getElementById('l2-ottoast')) { e.preventDefault(); otStayNow(true); otCalm(); return true; }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && t && t.closest && t.closest('.l2-slides')) {
        var sb = root.querySelector('.l2-slides [data-a="sl-' + (e.key === 'ArrowLeft' ? 'prev' : 'next') + '"]');
        if (sb && !sb.disabled) { e.preventDefault(); sb.click(); }
        return true;
      }
      return false;
    }
    /* ---------- Бичлэг ---------- */
    function otAiDone(s) {
      if (s.grade !== 'ai') return true;
      var st0 = S(s.id), c = P.att[R.lid] || { sp: {} }, ok = true;
      Object.keys(st0.res || {}).forEach(function (n) { var x = c.sp && c.sp[s.id + '.a' + n]; if (x && x.st === 'wait') ok = false; });
      return ok;
    }
    // Бичлэгийн дараа: дараагийн оролдлого руу; эсвэл `compare` хос / жишээ → өөрийн бичлэгийг дараалан сонсгоод л дууссан (code 12, elt 13)
    function otRecDone(s, n) {
      if (!otOn() || otStepOff(s)) return;
      var atts = s.attempts && s.attempts.length ? s.attempts : [{}], st0 = S(s.id), my = OTT;
      if (n < atts.length - 1 && !(st0.res && st0.res[n + 1])) return otFocusSel('[data-a="rec"][data-n="' + (n + 1) + '"]');
      st0.otCmp = 0;
      var last = st0.res[n] && st0.res[n].url;
      var done = function () { player.seqOn = false; if (my === OTT) { st0.otCmp = 1; otNav(); otCheck(); } };
      otLater(function () {
        var fu = s.compare && R.cmpUrl && R.cmpUrl[s.compare.with];
        if (!last) return done();
        player.seqOn = true;
        if (fu) return playUrl(fu, function () { player.seqOn = true; player.timer = setTimeout(function () { playUrl(last, done); }, 500); });
        if (s.grade === 'ai') return done();   // хиймэл оюун: тайлбар нь хариу
        player.play(pobj({ say: s.modelSay || plain(s.model || ''), aid: s.aid, en: s.model }, 'N'), function () { player.seqOn = true; player.timer = setTimeout(function () { playUrl(last, done); }, 400); });
      }, s.compare ? 1200 : 500, true);
      otNav();
    }
    function otShFocus(s) {
      var sh = s.shadow, j = -1; if (!sh || !sh.lines) return otCheck();
      sh.lines.some(function (_, i) { if (!S(s.id + '.sh.' + i).res) { j = i; return true; } return false; });
      if (j < 0) { otNav(); return otCheck(); }
      var k = s.id + '.sh.' + j;
      otFocusSel((noMic ? '[data-a="sh-self"]' : '[data-a="sh-rec"]') + '[data-k="' + k + '"]');
      if (otOn()) player.play(pobj(sh.lines[j], 'N'));
    }
    function otShDone(s, k) {
      if (!otOn() || otStepOff(s)) return;
      var j = Number(k.split('.').pop()), l = s.shadow.lines[j], r = S(k).res, my = OTT;
      var nx = function () { player.seqOn = false; if (my === OTT) otLater(function () { otShFocus(s); otCheck(); }, 500, true); };
      if (r && r.url) player.play(pobj(l, 'N'), function () { var t = player.tok; player.seqOn = true; player.timer = setTimeout(function () { if (player.tok === t) playUrl(r.url, nx); }, 400); });
      else nx();
    }
    // Туршилтын хичээлийн төгсгөл: үндсэн товчтой карт (.l2-next) дэлгэцийн дээд хэсэгт (try_ux 8)
    function otEndFix() {
      if (!root || !R || !R.L || R.L.kind !== 'try') return;
      var w = root.querySelector('.l2-win'), nx = root.querySelector('.l2-next');
      if (w && nx && w.nextSibling !== nx) root.insertBefore(nx, w.nextSibling);
    }
    /* ---------- Товчнууд ---------- */
    ACT['ot-auto'] = function (b) {
      var m = otMode(), nm = m === 1 ? 2 : m === 2 ? 0 : 1; st.set('auto', nm);
      var t = doc.createElement('div'); t.innerHTML = otAutoBtn(); var nb = t.firstChild; b.parentNode.replaceChild(nb, b);
      announce(nm === 1 ? 'Өөрөө үргэлжлэх асаалттай.' : nm === 2 ? 'Тайван хурд: дуу, шилжилт удаан болно.' : 'Өөрөө үргэлжлэх унтраалттай. Алхам бүрийг «' + T.next + '» товчоор үргэлжлүүлээрэй.');
      if (R && R.kind === 'lesson' && R.steps) { otClear(); player.stop(); drawStep(false); var n2 = root.querySelector('[data-a="ot-auto"]'); if (n2) n2.focus(); }
    };
    ACT['ot-pause'] = function () {
      if (!R) return; R.otPause = !R.otPause;
      if (R.otPause) { player.stop(); clearTimeout(R.otSlT); otCalm(); }
      var b = root.querySelector('[data-a="ot-pause"]'); if (b) { var t = doc.createElement('div'); t.innerHTML = otPauseBtn(); var nb = t.firstChild; b.parentNode.replaceChild(nb, b); nb.focus(); }
      announce(R.otPause ? 'Түр зогслоо. Үргэлжлүүлэх бол ▶ товчийг дараарай.' : 'Үргэлжилж байна.');
      if (!R.otPause) { var s = R.steps && R.steps[R.i]; if (s && S(s.id).slides && !S(s.id).slDone) otSlides(s); }
    };
    ACT['ot-now'] = function () { if (R && R.otCd) R.otCd(); };
    ACT['ot-stay'] = function () { otStayNow(true); otCalm(); };
    function uxChk(it) { return !it.style || (typeof V3_STYLE === 'undefined' || !V3_STYLE[it.style]); }   /* ux1: энгийн болон хос үгийн сонголт → «Шалгах»; тоглоом хэвээр */
    ACT['ux-intro'] = function () { if (R) { R.uxIntro = 1; drawStep(false); } };   /* ux1: танилцуулгаас эхлэх */
    ACT.mcheck = function (b) {   /* ux1: «Шалгах» — сонгосон хариултыг шалгана */
      var key = b.getAttribute('data-k'), s = S(key); if (s.done || s.sel == null) return;
      var i = (s.opts || []).indexOf(s.sel); s.sel = null;
      var o = root.querySelector('#l2i-' + cssId(key) + ' .l2-opt[data-o="' + i + '"]');
      if (o) { o.setAttribute('data-ux-go', '1'); ACT.pick(o); }
    };
    ACT['ot-echo-next'] = function () { var f = R.otEchoNext; R.otEchoNext = null; if (f) f(); };   /* fix10 4o */
    ACT['ot-go'] = function (b) {
      R.otHold = null; R.otBad = false; if (b.parentNode) b.parentNode.removeChild(b);
      var c = otStack(true); otNav(); if (!c) otNext(R.steps[R.i]);
    };
    ACT['sl-prev'] = function () { var s = R.steps[R.i]; S(s.id).slPause = 1; otCalm(); otSlideGo(s, (S(s.id).sl || 0) - 1, '[data-a="sl-prev"]'); };
    ACT['sl-next'] = function () { var s = R.steps[R.i], st0 = S(s.id), last = (st0.sl || 0) >= otPoints(s).length - 1; if (!last) st0.slPause = 1; otSlideGo(s, (st0.sl || 0) + 1, '[data-a="sl-next"]'); };
    ACT['sl-pause'] = function () {
      var s = R.steps[R.i], st0 = S(s.id); st0.slPause = !st0.slPause; if (st0.slPause) { clearTimeout(R.otSlT); player.stop(); otCalm(); }
      var box = doc.getElementById('l2sl-' + s.id); if (box) { box.innerHTML = otSlideInner(s, otPoints(s)); var f = box.querySelector('[data-a="sl-pause"]'); if (f) f.focus(); }
      announce(st0.slPause ? 'Тайлбар түр зогслоо.' : 'Тайлбар үргэлжилж байна.');
      if (!st0.slPause) otSlides(s);
    };
    ACT['sl-all'] = function () {
      var s = R.steps[R.i], st0 = S(s.id); clearTimeout(R.otSlT); player.stop(); st0.slAll = 1; st0.slDone = 1;
      redrawBody(); var ex = root.querySelector('.l2-explain'); if (ex) { ex.setAttribute('tabindex', '-1'); ex.focus(); }
    };

    /* =============== 7А туршилтын хичээл (try7a_engine_patch.py; review/try_engine_needs.md) ===============
       Алхмын шинэ төрлүүд: shop (explore / find / ask), slides (ярьж тайлбарлах хуудас, 2×2 хүснэгт), fixit (үнийн шошго засах).
       model `start` (нэг «▶ Эхлэх»), record `hideModel`/`skip`/`afterMsg`/`noScore`, mcq `style` (pair, tags), roleplay `showEn`,
       нэвтрэлтгүй хиймэл оюун (anon), Facebook-ийн хөтчөөс Chrome руу, төгсгөлийн дэлгэц, нүүрний туршилтын хичээлийн карт.
       Нэг даралт (§26, onetap_block.js) шаардлагатай. Эх: review/try7a_block.js. */
    var T7I = { mug: '☕', mugs: '☕☕', socks: '🧦', fan: '🪭', postcards: '✉️', umbrella: '☂️', gloves: '🧤', painting: '🖼️', magnets: '🧲', scarf: '🧣', keyring: '🔑' };   // u7_1 Наадмын лангуу (indep_fix_log)
    function t7Try() { return !!(R && R.L && R.L.kind === 'try'); }
    function t7Stat(n, d) { try { if (opts.api) opts.api('placeStat', U.assign({ ev: n, lid: R && R.lid }, d || {}), 8000); } catch (e) {} }   // нэргүй тоо (place.gs placeStat)
    function t7OpenOnce(s) {   // tl_open: нэг хичээл нээлтэд нэг удаа, дахин ачаалахад (нэг таб) давхар тоолохгүй
      try {
        if (!t7Try() || !R || R.t7o) return; R.t7o = 1;
        var k = 'ztt:tlo:' + R.lid; if (global.sessionStorage && global.sessionStorage.getItem(k)) return;
        if (global.sessionStorage) global.sessionStorage.setItem(k, '1');
        t7Stat('tl_open', { route: s && s.id, inapp: t7InApp() ? 1 : 0 });
      } catch (e) {}
    }
    function t7InApp() { var ua = (global.navigator && global.navigator.userAgent) || ''; return /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Line\/|KAKAOTALK/i.test(ua); }
    function t7Android() { return /Android/i.test((global.navigator && global.navigator.userAgent) || ''); }
    function t7Dev() { var d = st.get('dev', ''); if (!/^dv[a-z0-9]{16,40}$/.test(d)) { d = 'dv' + (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 24); st.set('dev', d); } return d; }
    // Chrome руу шилжихэд хичээл, алхам нь ?go=-оор дамжина (hash intent-д алга болдог)
    try { var t7go = /[?&]go=(u\d+_\d+(?:\/s\d+)?)/.exec(global.location.search); if (t7go && !global.location.hash && global.history && global.history.replaceState) global.history.replaceState(null, '', global.location.pathname + global.location.search + '#' + t7go[1]); } catch (e) {}
    function t7Chrome(sid) {
      var l = global.location, url = l.origin + l.pathname + '?src=try&from=iab&go=' + encodeURIComponent(R.lid + '/' + sid);
      return 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
    }
    function t7Icon(name, many, big) { var e = T7I[name] || '🛍️'; if (many && name === 'mug') e = T7I.mugs; return '<span class="t7-ic' + (big ? ' big' : '') + '" aria-hidden="true">' + e + '</span>'; }
    function t7Play(o, end) { player.play(pobj(o, o.who), end); }

    /* ---------- s1: model `start` — нэг «▶ Эхлэх» товч дууг нээж, загварыг тоглуулна ---------- */
    var t7Model = STEP.model;
    STEP.model = function (s) {
      if (!s.start || !otOn()) return t7Model(s);
      var st0 = S(s.id), kar = (s.karaoke || []).map(function (k) { return k.en; });
      var txt = esc(plain(s.text));
      kar.forEach(function (k) { txt = txt.replace(esc(k), '<mark class="t7-k" data-k="' + esc(k) + '">' + esc(k) + '</mark>'); });
      var h = '<div class="l2-card t7-hero">' + (s.sub ? '<p class="t7-sub" lang="en">' + esc(s.sub) + '</p>' : '') +
        (s.art === 'shop' ? '<div class="t7-art" aria-hidden="true"><span class="t7-hand">🧦<small>ойр</small></span><span class="t7-shelf">☂️<small>хол</small></span></div>' : '') +
        (who2(s.who) ? '<b class="l2-who">' + esc(who2(s.who)) + '</b>' : '') + '<p class="l2-big" lang="en">' + txt + '</p>' +
        (s.mn ? '<p class="l2-mute">' + fmt(s.mn) + '</p>' : '') +
        (st0.t7go ? playBtn({ say: s.say, aid: s.aid, en: s.text }, s.who, 'Дахин сонсох') : '<button type="button" class="l2-primary l2-wide t7-start" data-a="t7-start">' + esc(s.start) + '</button>') + '</div>';
      if (s.soundCheck) h += '<p><button type="button" class="l2-link" data-a="t7-nosound">' + esc(s.soundCheck.no) + '</button></p>' + (st0.sound === 'no' ? '<p class="l2-fb l2-bad" role="alert">' + esc(s.soundCheck.noMsg) + '</p>' : '');
      // 2027-01-02 эзэн: апп доторх хөтчийн урт анхааруулгыг хасав — бичлэг дарахад шууд «Чангаар хэлээрэй» дасгал гарна
      if (s.howto) h += '<ul class="l2-howto">' + s.howto.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>';
      return h + itemsHtml(s.items, s.id + '.i');
    };
    function t7Karaoke(s, on) { Array.prototype.forEach.call(root.querySelectorAll('.t7-k'), function (m) { m.classList.toggle('on', !!on); }); var a = root.querySelector('.t7-art'); if (a) a.classList.toggle('on', !!on); }
    ACT['t7-start'] = function () {
      var s = R.steps[R.i], st0 = S(s.id); st0.t7go = 1; redrawBody();
      t7Karaoke(s, true);
      player.play(pobj({ say: s.say, aid: s.aid, en: s.text }, s.who), function () { t7Karaoke(s, false); st0.otHeard = 1; st0.sound = st0.sound || 'yes'; otNav(); otCheck(); });
    };
    ACT['t7-nosound'] = function () { var s = R.steps[R.i], st0 = S(s.id); st0.sound = 'no'; st0.t7go = 1; redrawBody(); ev('sound_no', { lid: R.lid }); player.play(pobj({ say: s.say, aid: s.aid, en: s.text }, s.who), function () { st0.otHeard = 1; }); };
    ACT['t7-chrome'] = function (b) { t7Stat('tl_open', { inapp: 1, to: 'chrome' }); global.location.href = b.getAttribute('href'); };

    /* ---------- record: `skip`, `afterMsg` ---------- */
    var t7Record = STEP.record;
    STEP.record = function (s) {
      var h = t7Record(s), st0 = S(s.id), has = Object.keys(st0.res || {}).length;
      if (t7Try() && !st0.t7seen) { st0.t7seen = 1; t7Stat('tl_rec', { route: s.id }); }
      if (s.afterMsg && has) h += '<p class="l2-note">' + fmt(s.afterMsg) + '</p>';
      if (s.skip && !has) h += '<p><button type="button" class="l2-link" data-a="t7-skip">' + esc(s.skip) + '</button></p>';
      return h;
    };
    ACT['t7-skip'] = function () { var s = R.steps[R.i]; S(s.id).t7skip = 1; go(R.i + 1); };

    /* ---------- mcq `style`: pair (хоёр том үг), tags (үнийн шошго) ---------- */
    var t7Mcq = ITEM.mcq;
    ITEM.mcq = function (it, key, s) { var h = t7Mcq(it, key, s); return it.style ? '<div class="t7-' + esc(it.style) + '">' + h + '</div>' : h; };

    /* ---------- roleplay `showEn`: заагаагүй хэллэгийн англи бичвэр бүдгээр ---------- */
    var t7Rp = roleplayHtml;
    function t7RoleHtml(s) {
      var h = t7Rp(s), st0 = S(s.id), l = st0.wait != null ? s.lines[st0.wait] : null;
      if (l && l.showEn) h = h.replace('<p class="l2-q">Таны ээлж:</p>', '<p class="l2-q">Таны ээлж:</p><p class="t7-faint" lang="en">' + rich(l.en) + '</p>');
      return h;
    }
    STEP.roleplay = function (s) { return t7RoleHtml(s); };

    /* ---------- shop: лангуу (ойр) ба тавиур (хол) ---------- */
    function t7Pos(st0, it) { return (st0.pos && st0.pos[it.id]) || it.pos; }
    function t7Many(st0, it) { return st0.many && st0.many[it.id] != null ? st0.many[it.id] : !!it.many; }
    function t7Form(st0, it) {
      var p = t7Pos(st0, it), m = t7Many(st0, it), f = it.forms || {};
      return (it.countToggle && m ? f[p + 'Many'] : f[p]) || f[p] || { en: it.en, say: it.en };
    }
    function t7Rows(s, st0, cellFn) {
      var rows = s.rows || { near: 'Ойр', far: 'Хол' };
      return ['far', 'near'].map(function (p) {
        return '<div class="t7-row t7-' + p + '" data-pos="' + p + '"><p class="t7-rl">' + esc(rows[p] || (p === 'near' ? 'Ойр' : 'Хол')) + '</p><div class="t7-items">' +
          s.items.filter(function (it) { return t7Pos(st0, it) === p; }).map(function (it) { return cellFn(it); }).join('') + '</div></div>';
      }).join('');
    }
    STEP.shop = function (s) {
      var st0 = S(s.id); if (!st0.pos) { st0.pos = {}; st0.many = {}; st0.tapped = {}; st0.moves = 0; st0.counts = 0; st0.t0 = Date.now(); }
      var mode = s.mode || 'explore', h = (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '');
      if (mode === 'explore') {
        var g = s.goal || {}, nT = Object.keys(st0.tapped).length, nI = s.items.length;
        h += '<div class="t7-shop" data-mode="explore">' + t7Rows(s, st0, function (it) {
          var f = t7Form(st0, it), p = t7Pos(st0, it), m = t7Many(st0, it), coach = st0.coach && s.coach && s.coach.item === it.id;
          return '<div class="t7-it' + (st0.tapped[it.id] ? ' seen' : '') + (st0.last === it.id ? ' now' : '') + (coach ? ' coach' : '') + '" data-i="' + esc(it.id) + '">' +
            '<button type="button" class="t7-ib" data-a="t7-tap" data-i="' + esc(it.id) + '" aria-label="' + esc(f.en + ' — ' + it.mn) + '">' + t7Icon(it.icon, m, true) +
            '<span class="t7-en" lang="en">' + (st0.tapped[it.id] ? esc(f.en) : '') + '</span><span class="t7-mn">' + esc(it.mn) + '</span></button>' +
            '<button type="button" class="t7-mv" data-a="t7-move" data-i="' + esc(it.id) + '">' + (p === 'near' ? '⇡ Холдуулах' : '⇣ Ойртуулах') + '</button>' +
            (it.countToggle ? '<button type="button" class="t7-mv" data-a="t7-count" data-i="' + esc(it.id) + '">' + (m ? '−1 Нэг болгох' : '+1 Хоёр болгох') + '</button>' : '') + '</div>';
        }) + '</div>';
        h += '<p class="t7-say" id="t7-say" aria-live="polite">' + (st0.last ? '' : 'Эд зүйл дээр дараарай.') + '</p>';
        h += '<ul class="t7-goal" aria-label="Даалгавар">' +
          (g.tapAll ? '<li class="' + (nT >= nI ? 'ok' : '') + '">' + (nT >= nI ? '✓ ' : '') + 'Бүгдийг сонсох: ' + nT + ' / ' + nI + '</li>' : '') +
          (g.moves ? '<li class="' + (st0.moves >= g.moves ? 'ok' : '') + '">' + (st0.moves >= g.moves ? '✓ ' : '') + 'Зөөх: ' + Math.min(st0.moves, g.moves) + ' / ' + g.moves + '</li>' : '') +
          (g.count ? '<li class="' + (st0.counts >= g.count ? 'ok' : '') + '">' + (st0.counts >= g.count ? '✓ ' : '') + 'Нэгийг хоёр болгох: ' + Math.min(st0.counts, g.count) + ' / ' + g.count + '</li>' : '') + '</ul>';
        if (st0.coach && s.coach) h += '<p class="l2-note t7-coach">' + fmt(s.coach.msg) + '</p>';
        if (t7ShopDone(s)) h += '<p class="l2-fb l2-good">' + fmt(s.done || 'Сайн байна!') + '</p>';
        return h;
      }
      if (mode === 'find') {
        if (!st0.rounds) { st0.rounds = s.shuffle ? U.seedShuffle(s.rounds.map(function (_, i) { return i; }), s.id + 'r') : s.rounds.map(function (_, i) { return i; }); st0.r = 0; st0.bad = 0; }
        var rd = s.rounds[st0.rounds[st0.r]], fin = st0.r >= s.rounds.length;
        h += '<div class="l2-card l2-center t7-ask">' + (fin ? '<p class="l2-fb l2-good">Бүгдийг оллоо!</p>' :
          '<p class="l2-q">Сонсоод олоорой (' + (st0.r + 1) + ' / ' + s.rounds.length + ')</p>' + playBtn({ say: rd.say, aid: rd.aid, en: '' }, s.who || 'Tuul', 'Дахин сонсох', 'l2-primary')) +
          (st0.why ? '<p class="l2-fb l2-bad">' + fmt(st0.why) + '</p>' : '') + '</div>';
        h += '<div class="t7-shop" data-mode="find">' + t7Rows(s, st0, function (it) {
          var glow = !fin && st0.bad && rd.target === it.id, ok = st0.ok === it.id;
          return '<div class="t7-it' + (glow ? ' glow' : '') + (ok ? ' seen now' : '') + '"><button type="button" class="t7-ib" data-a="t7-find" data-i="' + esc(it.id) + '"' + (fin ? ' disabled' : '') + ' aria-label="' + esc(it.mn + ', ' + (t7Pos(st0, it) === 'near' ? 'ойр' : 'хол')) + '">' +
            t7Icon(it.icon, it.many, true) + '<span class="t7-mn">' + esc(it.mn) + '</span></button></div>';
        }) + '</div>';
        return h;
      }
      // mode 'ask': гэрэлтсэн зүйлийн үнийг асуух; сүүлд нь this · these ялгаж хэлэх
      if (st0.a == null) { st0.a = 0; st0.tries = 0; }
      var n = s.items.length + (s.sayCheck ? 1 : 0), cur = st0.a < s.items.length ? s.items[st0.a] : null, sc = !cur && st0.a === s.items.length && s.sayCheck ? s.sayCheck : null;
      h += '<div class="t7-shop" data-mode="ask">' + t7Rows(s, st0, function (it) {
        return '<div class="t7-it' + (cur && cur.id === it.id ? ' glow' : '') + '"><button type="button" class="t7-ib" data-a="t7-hear" data-i="' + esc(it.id) + '" aria-label="' + esc(it.mn) + '">' + t7Icon(it.icon, it.many, true) + '<span class="t7-mn">' + esc(it.mn) + '</span></button></div>';
      }) + '</div>';
      if (cur || sc) {
        h += '<div class="l2-card l2-center t7-ask"><p class="l2-q">' + (cur ? 'Гэрэлтсэн ' + esc(cur.mn) + ' хэд вэ гэж англиар асуугаарай (' + (st0.a + 1) + ' / ' + n + ')' : 'Одоо эдгээр хоёр үгийг ялгаж хэлээрэй (' + n + ' / ' + n + ')') + '</p>' +
          (sc ? '<p class="l2-big" lang="en">' + esc(sc.model) + '</p>' : '') +
          (st0.tries ? '<p class="l2-fb">Туулын хэлснийг сонсоод дахин хэлээрэй: <b lang="en">' + esc(cur ? cur.model : sc.model) + '</b></p>' : '') +
          (st0.heard ? '<p class="l2-heard">Таны хэлснийг ингэж таньлаа: <b lang="en">«' + esc(st0.heard) + '»</b></p>' : '') +
          '<div class="l2-row">' + (noMic ? '<button type="button" class="l2-primary" data-a="t7-said">' + T.said + '</button>' : '<button type="button" class="l2-mic l2-primary" data-a="t7-askrec">🎤 ' + T.record + '</button>') + '</div></div>';
      } else h += '<p class="l2-fb l2-good">Сайн байна! Та үнийг англиар асууж чадлаа.</p>';
      return h;
    };
    function t7ShopDone(s) {
      var st0 = S(s.id), mode = s.mode || 'explore';
      if (!st0.pos) return false;
      if (mode === 'explore') {
        var g = s.goal || {};
        if (st0.valve) return true;
        return (!g.tapAll || Object.keys(st0.tapped).length >= s.items.length) && st0.moves >= (g.moves || 0) && st0.counts >= (g.count || 0);
      }
      if (mode === 'find') return !!st0.rounds && st0.r >= s.rounds.length;
      return st0.a != null && st0.a >= s.items.length + (s.sayCheck ? 1 : 0);
    }
    function t7Say(s, it) {
      var st0 = S(s.id), f = t7Form(st0, it), el = doc.getElementById('t7-say');
      st0.last = it.id; st0.lastEn = f.en;
      st0.heardF = st0.heardF || []; var w = (/^(this|that|these|those)\b/i.exec(f.en) || [])[1];
      if (w && !st0.heardF.some(function (x) { return x.w === w.toLowerCase(); })) st0.heardF.push({ w: w.toLowerCase(), en: f.en });
      redrawBody('[data-a="t7-tap"][data-i="' + it.id + '"]');
      el = doc.getElementById('t7-say');
      if (el) el.innerHTML = '<b lang="en">' + esc(f.en) + '</b> — ' + esc(it.mn) + (t7Many(st0, it) ? ' (олон)' : ' (нэг)') + ', ' + (t7Pos(st0, it) === 'near' ? 'ойр' : 'хол');
      player.play(pobj({ say: f.say || f.en, aid: f.aid, en: f.en }, f.who || s.who));
      t7Drag(s);
      if (t7ShopDone(s) && !st0.doneSaid) { st0.doneSaid = 1; R.otLastWhy = plain(s.done || ''); }
      otNav(); setTimeout(otCheck, 50);
    }
    function t7Item(s, id) { var r = null; s.items.forEach(function (it) { if (it.id === id) r = it; }); return r; }
    ACT['t7-tap'] = function (b) { var s = R.steps[R.i], st0 = S(s.id), it = t7Item(s, b.getAttribute('data-i')); if (!it) return; st0.tapped[it.id] = 1; st0.coach = 0; t7Say(s, it); };
    ACT['t7-move'] = function (b) {
      var s = R.steps[R.i], st0 = S(s.id), it = t7Item(s, b.getAttribute('data-i')); if (!it) return;
      st0.pos[it.id] = t7Pos(st0, it) === 'near' ? 'far' : 'near'; st0.moves++; st0.tapped[it.id] = 1; st0.coach = 0;
      announce(it.mn + (st0.pos[it.id] === 'near' ? ' ойртлоо.' : ' холдлоо.')); t7Say(s, it);
    };
    ACT['t7-count'] = function (b) {
      var s = R.steps[R.i], st0 = S(s.id), it = t7Item(s, b.getAttribute('data-i')); if (!it) return;
      st0.many[it.id] = !t7Many(st0, it); st0.counts++; st0.tapped[it.id] = 1; st0.coach = 0;
      announce(it.mn + (st0.many[it.id] ? ' хоёр боллоо.' : ' нэг боллоо.')); t7Say(s, it);
    };
    // Чирж зөөх (заавал биш): зүйлийг нөгөө эгнээ рүү чирж тавина
    function t7Drag(s) {
      var b = otBody(); if (!b || (s.mode || 'explore') !== 'explore') return;
      Array.prototype.forEach.call(b.querySelectorAll('.t7-shop .t7-ib'), function (btn) {
        btn.addEventListener('pointerdown', function (e) {
          var y0 = e.clientY, id = btn.getAttribute('data-i');
          var up = function (ev2) {
            global.removeEventListener('pointerup', up);
            if (Math.abs(ev2.clientY - y0) < 40) return;
            var tgt = doc.elementFromPoint(ev2.clientX, ev2.clientY), row = tgt && tgt.closest && tgt.closest('.t7-row');
            var st0 = S(s.id), it = t7Item(s, id);
            if (row && it && row.getAttribute('data-pos') !== t7Pos(st0, it)) { var mv = doc.createElement('button'); mv.setAttribute('data-i', id); ACT['t7-move'](mv); }
          };
          global.addEventListener('pointerup', up);
        });
      });
    }
    // Сонсоод олох
    ACT['t7-find'] = function (b) {
      var s = R.steps[R.i], st0 = S(s.id), rd = s.rounds[st0.rounds[st0.r]], id = b.getAttribute('data-i'); if (!rd) return;
      var key = s.id + '.f.' + st0.rounds[st0.r], a0 = attOf(R.lid), si = A.SK.indexOf(s.skill || 'listening');
      if (!a0.it[key] && !st0.bad && si >= 0 && si < 4) { a0.it[key] = id === rd.target ? [1, si, s.id] : [0, si, s.id, []]; save(); }
      if (id === rd.target) {
        st0.ok = id; st0.why = ''; st0.bad = 0; redrawBody(); announce('Зөв!');
        otLater(function () { st0.r++; st0.ok = null; redrawBody(); otNav(); if (st0.r < s.rounds.length) t7FindPlay(s); else otCheck(); }, st0.badOnce ? 1500 : 1000, true);
        st0.badOnce = 0;
      } else {
        st0.bad = 1; st0.badOnce = 1; st0.why = rd.why || T.wrong1; redrawBody('.t7-it.glow .t7-ib'); announce(plain(st0.why));
        otLater(function () { player.play(U.assign(pobj({ say: rd.say, aid: rd.aid, en: '' }, s.who || 'Tuul'), { rate: 'slow' })); }, 600, true);
      }
    };
    function t7FindPlay(s) { var st0 = S(s.id), rd = s.rounds[st0.rounds[st0.r]]; if (rd) otLater(function () { player.play(pobj({ say: rd.say, aid: rd.aid, en: '' }, s.who || 'Tuul')); }, 500, true); }
    // Зааж асуух: бичлэг → таньсан бичвэр (байвал) шалгах; буруу бол Туулын загвар, дахин нэг удаа
    ACT['t7-hear'] = function (b) { var s = R.steps[R.i], it = t7Item(s, b.getAttribute('data-i')); if (it) player.play(pobj(it.forms[it.pos] || { say: it.en }, s.who)); };
    function t7AskCur(s) { var st0 = S(s.id); return st0.a < s.items.length ? { model: s.items[st0.a].model, need: s.items[st0.a].need, ask: s.items[st0.a].ask } : s.sayCheck ? { model: s.sayCheck.model, need: s.sayCheck.need, lines: s.sayCheck.lines } : null; }
    function t7AskNext(s, ok) {
      var st0 = S(s.id), c = t7AskCur(s); if (!c) return;
      var model = function (end) { if (c.ask) player.play(pobj(c.ask, c.ask.who || 'Tuul'), end); else player.seq((c.lines || []).map(function (l) { return { o: pobj(l, l.who || 'Tuul') }; }), null, end); };
      if (ok || st0.tries >= 1) {   // зөв, эсвэл хоёр дахь оролдлого: загварыг сонсгоод дараагийнх
        var fin = function () { st0.a++; st0.tries = 0; st0.heard = ''; redrawBody('[data-a="t7-askrec"], [data-a="t7-said"]'); otNav(); otCheck(); if (st0.a < s.items.length + (s.sayCheck ? 1 : 0)) otFocusSel('[data-a="t7-askrec"], [data-a="t7-said"]'); };
        if (ok) { announce('Зөв!'); otLater(fin, 900, true); } else model(function () { otLater(fin, 600, false); });
        return;
      }
      st0.tries = 1; redrawBody('[data-a="t7-askrec"], [data-a="t7-said"]'); model();
    }
    ACT['t7-askrec'] = function () {
      var s = R.steps[R.i], st0 = S(s.id), c = t7AskCur(s), my = navSeq; if (!c || st0.busy) return;
      st0.busy = 1;
      return recordVia({ title: s.title, prompt: plain(s.instr), modelText: '', modelAudio: '', maxSec: 8, sil: 'rp' }).then(function (res) {
        st0.busy = 0;
        if (!res || !res.ok || my !== navSeq) return;
        if (res.selfCheck) return t7AskNext(s, false);
        if (res.transcript) { st0.heard = res.transcript; return t7AskNext(s, needCheck(res.transcript, c.need).ok); }
        // Яриа таних боломжгүй (утас): өөрийн бичлэг → загвар дараалан, дараа нь дараагийнх (шүүхгүй)
        track(res); st0.tries = 1;
        player.seqOn = true;
        playUrl(res.url, function () { player.seqOn = true; player.timer = setTimeout(function () { t7AskNext(s, false); }, 400); });
      });
    };
    ACT['t7-said'] = function () { var s = R.steps[R.i]; S(s.id).tries = 1; t7AskNext(s, false); };

    /* ---------- slides: ярьж тайлбарлах хуудас (2×2 хүснэгт, ✓/✗ жишээ, алдааны хураангуй) ---------- */
    function t7Beat(s, b, st0) {
      if (!b) return '';
      if (b.k === 'title') return '<div class="t7-bt"><b lang="en">' + fmt(b.text) + '</b>' + (b.sub ? '<span>' + fmt(b.sub) + '</span>' : '') + '</div>';
      if (b.k === 'grid') {
        var src = b.fromShop ? (S(b.fromShop).heardF || []) : [], order = b.cells.map(function (c) { return c[0]; });
        var shown = st0.cells || 0;
        if (src.length) order = src.map(function (x) { return x.w; }).concat(order.filter(function (w) { return !src.some(function (x) { return x.w === w; }); }));
        var ex = function (w) { var m = src.filter(function (x) { return x.w === w; })[0]; return m ? m.en : ''; };
        var cell = function (c) {
          var i = order.indexOf(c[0]), on = i < shown;
          return '<div class="t7-cell' + (on ? ' on' : '') + (st0.hi === c[0] ? ' hi' : '') + '"><b lang="en">' + (on ? esc(c[0]) : '') + '</b><span>' + (on ? esc(c[1]) : '') + '</span>' + (on && ex(c[0]) ? '<small lang="en">' + esc(ex(c[0])) + '</small>' : '') + '</div>';
        };
        var c = b.cells;
        return '<div class="t7-bx"><b>' + fmt(b.title) + '</b><p>' + fmt(b.cap || '') + '</p><div class="t7-grid"><span></span><span class="t7-gh">Ойр</span><span class="t7-gh">Хол</span>' +
          '<span class="t7-gh">Нэг</span>' + cell(c[0]) + cell(c[1]) + '<span class="t7-gh">Олон</span>' + cell(c[2]) + cell(c[3]) + '</div>' + (st0.sub ? '<p class="t7-subt">' + fmt(st0.sub) + '</p>' : '') + '</div>';
      }
      if (b.k === 'explain') return '<div class="t7-bx"><b lang="en">' + fmt(b.title) + '</b><p>' + fmt(b.cap || '') + '</p>' + (b.ex || []).map(function (x, j) {
        return '<p class="t7-ok' + (st0.hi === j ? ' hi' : '') + '" lang="en">✓ ' + rich(x.en) + '</p>' + (x.wrong ? '<p class="t7-no" lang="en"><s>' + esc(x.wrong) + '</s></p>' : '');
      }).join('') + (st0.sub ? '<p class="t7-subt">' + fmt(st0.sub) + '</p>' : '') + '</div>';
      if (b.k === 'errors') return '<div class="t7-bx"><b>' + fmt(b.title) + '</b>' + (b.rows || []).map(function (x, j) {
        return '<p class="t7-erow' + (st0.hi === j ? ' hi' : '') + '" lang="en"><s>' + esc(x.wrong) + '</s> → <b>' + esc(x.right) + '</b></p>';
      }).join('') + '</div>';
      if (b.k === 'you') return '<div class="t7-bt t7-you"><b>' + fmt(b.mn) + '</b><span lang="en">' + rich(b.model || '') + '</span></div>';
      if (b.k === 'line') return '<div class="t7-bx"><b class="l2-who">' + esc(who2(b.who) || b.who) + '</b><p class="l2-big" lang="en">' + rich(b.en) + '</p><p class="l2-mute">' + fmt(b.mn || '') + '</p>' + (st0.turn ? '<p class="l2-cue">🗣 Дагаж хэлээрэй</p>' : '') + '</div>';
      if (b.k === 'replay') return '<div class="t7-bt"><span>' + fmt(b.text || '') + '</span></div>';
      return '';
    }
    STEP.slides = function (s) {
      var st0 = S(s.id); if (st0.b == null) st0.b = 0;
      var n = s.lines.length, b = s.lines[Math.min(st0.b, n - 1)];
      return '<div class="t7-stage" id="t7st-' + esc(s.id) + '" aria-live="polite">' + t7Beat(s, b, st0) + '</div>' +
        '<div class="t7-sbar" aria-hidden="true"><i style="width:' + Math.round(100 * Math.min(st0.b + (st0.vdone ? 1 : 0), n) / n) + '%"></i></div>' +
        '<div class="l2-row">' + (st0.vdone ? '<button type="button" data-a="t7-replay">↺ Дахин үзэх</button>' : '') + '</div>' +
        '<details class="l2-vscript"><summary>Бичвэрээр харах</summary>' + s.lines.map(function (x) {
          if (x.k === 'title') return '<h3>' + fmt(x.text) + '</h3>';
          if (x.k === 'grid' || x.k === 'explain') return '<p><b>' + fmt(x.title) + '</b> — ' + fmt(x.cap || '') + '</p><p>' + fmt(x.nar || '') + '</p>' + (x.ex || []).map(function (e) { return lineRow({ en: e.en, say: e.say, aid: e.aid }, e.who); }).join('');
          if (x.k === 'errors') return (x.rows || []).map(function (e) { return lineRow({ en: e.right, mn: e.wrong + ' → ' + e.right, say: e.say, aid: e.aid }, e.who); }).join('');
          if (x.k === 'line') return lineRow(x, x.who);
          return '';
        }).join('') + '</details>';
    };
    function t7Redraw(s) { var box = doc.getElementById('t7st-' + s.id), st0 = S(s.id); if (box) box.innerHTML = t7Beat(s, s.lines[Math.min(st0.b, s.lines.length - 1)], st0); var bar = root.querySelector('.t7-sbar i'); if (bar) bar.style.width = Math.round(100 * Math.min(st0.b + (st0.vdone ? 1 : 0), s.lines.length) / s.lines.length) + '%'; }
    function t7Run(s) {
      var st0 = S(s.id), my = OTT;
      if (!st0.vseen && t7Try()) { st0.vseen = 1; t7Stat('tl_video', { route: s.id }); }
      var live = function () { return my === OTT && R && R.steps[R.i] === s; };
      var wait = function (ms, fn) { otLater(function () { if (live()) fn(); }, ms, false); };
      var plays = function (list, done) {   // жишээг дараалан, тус бүрийг тодруулж
        var j = 0;
        var one = function () { if (!live()) return; if (j >= list.length) { st0.hi = null; t7Redraw(s); return done(); } st0.hi = list[j].k; t7Redraw(s); var x = list[j++]; player.play(pobj(x.o, x.o.who || 'Tuul'), function () { setTimeout(one, 500); }); };
        one();
      };
      var narrate = function (b, done) {   // эзний дуу (narAid) эсвэл хадмал: үг × 0,43 с
        if (b.narAid && player.hasFile(b.narAid)) { st0.sub = ''; t7Redraw(s); return player.play({ aid: b.narAid, say: '', en: '', entry: amap(b.narAid) }, function () { wait(300, done); }); }
        if (!b.nar) return done();
        st0.sub = b.nar; t7Redraw(s);
        wait(Math.max(2500, plain(b.nar).split(/\s+/).length * 430), function () { st0.sub = ''; t7Redraw(s); done(); });
      };
      var next = function () {
        if (!live()) return;
        if (st0.b >= s.lines.length) { st0.vdone = 1; st0.b = s.lines.length - 1; redrawBody(); announce('Тайлбар дууслаа.'); otNav(); otCheck(); return; }
        var b = s.lines[st0.b]; st0.hi = null; st0.sub = ''; st0.cells = 0; st0.turn = 0; t7Redraw(s);
        var adv = function () { st0.b++; next(); };
        if (b.k === 'title' || b.k === 'you' || b.k === 'replay' && !(s.lines.some(function (x) { return x.k === 'line'; }))) return wait((Number(b.sec) || 2) * 1000, adv);
        if (b.k === 'grid') {
          var cnt = 0, reveal = function () { if (!live()) return; st0.cells = ++cnt; t7Redraw(s); if (cnt < 4) wait(700, reveal); else narrate(b, function () { plays((b.ex || []).map(function (x) { return { k: (/^(this|that|these|those)/i.exec(x.en) || [''])[0].toLowerCase(), o: x }; }), function () { wait(1000, adv); }); }); };
          return reveal();
        }
        if (b.k === 'explain') return narrate(b, function () { plays((b.ex || []).map(function (x, j) { return { k: j, o: x }; }), function () { wait(1000, adv); }); });
        if (b.k === 'errors') return plays((b.rows || []).map(function (x, j) { return { k: j, o: { say: x.say || x.right, aid: x.aid, en: x.right, who: x.who } }; }), function () { wait((Number(b.sec) || 1) * 1000, adv); });
        if (b.k === 'line') return player.play(pobj(b, b.who), function () { wait(450, adv); });
        if (b.k === 'replay') {   // `only` дүрийн мөрийг удаан, мөр бүрийн дараа gap × урт завсар (дагаж хэлэх)
          var ls = s.lines.filter(function (x) { return x.k === 'line' && (!b.only || x.who === b.only); }), j = 0;
          var one = function () {
            if (!live()) return; if (j >= ls.length) return wait(500, adv);
            var l = ls[j++], t0 = Date.now(); st0.turn = 0; t7Redraw(s);
            player.play(U.assign(pobj(l, l.who), { rate: b.rate || 'slow' }), function () { var d = player.lastDur > 0 ? player.lastDur * 1000 : Date.now() - t0; st0.turn = 1; t7Redraw(s); player.seqOn = true; player.timer = setTimeout(function () { player.seqOn = false; one(); }, Math.round((b.gap || 1.2) * d * otPace()) + 500); });
          };
          return one();
        }
        adv();
      };
      next();
    }
    ACT['t7-replay'] = function () { var s = R.steps[R.i], st0 = S(s.id); st0.b = 0; st0.vdone = 0; redrawBody(); t7Run(s); };

    /* ---------- fixit: үнийн шошгын алдааг засах ---------- */
    STEP.fixit = function (s) {
      var st0 = S(s.id); if (st0.f == null) { st0.f = 0; st0.pick = null; st0.why = ''; st0.ok = 0; }
      var it = s.items[Math.min(st0.f, s.items.length - 1)], fin = st0.f >= s.items.length;
      if (fin) return '<p class="l2-fb l2-good">Бүх шошгыг заслаа!</p>';
      var words = String(st0.ok ? it.right : it.text).split(/(\s+)/);
      return '<div class="l2-card t7-fix"><p class="l2-q">Шошго ' + (st0.f + 1) + ' / ' + s.items.length + '</p>' +
        '<div class="t7-tagw">' + t7Icon(it.img, it.many, true) + '<small>' + (it.pos === 'near' ? 'ойр' : 'хол') + ' · ' + (it.many ? 'олон' : 'нэг') + '</small></div>' +
        '<p class="t7-tag" lang="en">' + words.map(function (w, j) {
          if (/^\s+$/.test(w) || st0.ok) return esc(w);
          return '<button type="button" class="t7-w' + (st0.pick === j ? ' sel' : '') + '" data-a="t7-word" data-j="' + j + '">' + esc(w) + '</button>';
        }).join('') + '</p>' +
        (st0.pick != null && !st0.ok ? '<div class="l2-row t7-chips">' + it.opts.map(function (o) { return '<button type="button" data-a="t7-fixopt" data-o="' + esc(o) + '" lang="en">' + esc(o) + '</button>'; }).join('') + '</div>' : '') +
        (st0.ok ? '<p class="l2-fb l2-good">Зөв! ' + fmt(it.why || '') + '</p>' : st0.why ? '<p class="l2-fb l2-bad">' + fmt(st0.why) + '</p>' : '<p class="l2-hint">Буруу үгийг дараарай.</p>') + '</div>';
    };
    ACT['t7-word'] = function (b) {
      var s = R.steps[R.i], st0 = S(s.id), it = s.items[st0.f], j = Number(b.getAttribute('data-j')), w = String(it.text).split(/(\s+)/)[j] || '';
      if (w.replace(/[^A-Za-z']/g, '') === it.wrong) { st0.pick = j; st0.why = ''; redrawBody('[data-a="t7-fixopt"]'); }
      else { st0.tries = (st0.tries || 0) + 1; st0.why = 'Энэ үг зөв байна. ' + (it.why || ''); redrawBody('[data-a="t7-word"]'); announce(plain(st0.why)); }
    };
    ACT['t7-fixopt'] = function (b) {
      var s = R.steps[R.i], st0 = S(s.id), it = s.items[st0.f], o = b.getAttribute('data-o');
      var key = s.id + '.x.' + st0.f, a0 = attOf(R.lid), si = A.SK.indexOf(s.skill || 'grammar');
      if (!a0.it[key] && si >= 0 && si < 4) { a0.it[key] = o === it.fix && !st0.tries ? [1, si, s.id] : [0, si, s.id, []]; save(); }
      if (o === it.fix) {
        st0.ok = 1; st0.why = ''; redrawBody(); announce('Зөв! ' + plain(it.right));
        player.play(pobj({ say: it.say || it.right, aid: it.aid, en: it.right }, 'Tuul'), function () {
          otLater(function () { st0.f++; st0.ok = 0; st0.pick = null; st0.tries = 0; redrawBody('[data-a="t7-word"]'); otNav(); otCheck(); }, Math.max(1200, 40 * plain(it.why || '').length), true);
        });
      } else { st0.tries = (st0.tries || 0) + 1; st0.why = it.why || T.wrong1; redrawBody('[data-a="t7-fixopt"]'); announce(plain(st0.why)); }
    };

    /* ---------- §26-ийн дэгээ ---------- */
    function t7Start(s) {
      if (s.type === 'model' && s.start) { t7OpenOnce(s); return true; }   // «▶ Эхлэх» товчийг хүлээнэ
      if (s.type === 'shop') {
        var st0 = S(s.id), my = OTT;
        if ((s.mode || 'explore') === 'explore') {
          t7Drag(s);
          if (s.coach) otLater(function () { if (my === OTT && !st0.moves && !t7ShopDone(s)) { st0.coach = 1; redrawBody(); t7Drag(s); var ci = doc.querySelector('.t7-it.coach'); if (ci) ci.classList.add('demo'); } }, (s.coach.after || 8) * 1000, false);
          if (s.valveSec) otLater(function () { if (my === OTT && !t7ShopDone(s)) { st0.valve = 1; redrawBody(); t7Drag(s); otNav(); } }, s.valveSec * 1000, false);   // гацахгүй
          return true;
        }
        if (s.mode === 'find') { if (!st0.rounds) redrawBody(); t7FindPlay(s); return true; }
        otLater(function () { var c = s.items[S(s.id).a || 0]; if (c && c.forms) player.play(pobj(c.forms[c.pos] || { say: c.en }, s.who)); otFocusSel('[data-a="t7-askrec"], [data-a="t7-said"]'); }, 600, false);
        return true;
      }
      if (s.type === 'slides') { var go0 = function () { t7Run(s); }; if (!otGestured()) otUnblock(go0); else go0(); return true; }
      if (s.type === 'fixit') { otFocusSel('[data-a="t7-word"]'); return true; }
      if (s.type === 'play') return plStart(s);   // play_step_patch.py
      return false;
    }
    function t7Complete(s) {
      if (s.type === 'shop') return t7ShopDone(s);
      if (s.type === 'slides') return !!S(s.id).vdone;
      if (s.type === 'fixit') return S(s.id).f >= s.items.length;
      if (s.type === 'play') return plDone(s);   // play_step_patch.py: дөрвөн хэсэг бүгд
      if (s.type === 'record' && S(s.id).t7skip) return true;
      return null;
    }
    function t7Primary(s) { if (s.type === 'shop' || s.type === 'slides' || s.type === 'fixit' || s.type === 'play') return t7Complete(s) || (s.type === 'shop' && !!S(s.id).valve); return null; }
    function t7Next() { return false; }
    // Туршилтын хичээл: буруу хариултын дараа удаан дахин сонссоны дараа 4 секунд тоолоод өөрөө үргэлжилнэ (дурын товч зогсооно)
    function t7Bad(btn) {
      if (!t7Try()) return;
      var my = OTT, left = 4, stop = false;
      var cancel = function () { stop = true; doc.removeEventListener('click', cancel, true); if (btn) btn.textContent = 'Дараагийн асуулт'; };
      otLater(function () {
        if (my !== OTT) return;
        doc.addEventListener('click', cancel, true);
        var tick = function () {
          if (stop || my !== OTT) return;
          if (btn) btn.textContent = 'Дараагийн асуулт (' + left + ')';
          if (left-- <= 0) { doc.removeEventListener('click', cancel, true); if (btn && btn.parentNode) btn.click(); else { R.otBad = false; otNav(); otCheck(); } return; }
          setTimeout(tick, 1000);
        };
        tick();
      }, 800, true);
    }

    /* ---------- Төгсгөлийн дэлгэц (try_engine_needs.md §5) ---------- */
    // Үнийн картын мөр: «{PAY_CLOSED}…» зөвхөн төлбөр хаалттай үед (opts.payLive ≠ true) гарна (эзэн 2026-12-05, content2/tools/pay_copy.py)
    function t7PayF(a) { return (a || []).map(function (t) { t = String(t || ''); if (/^\{PAY_CLOSED\}/.test(t)) return opts.payLive ? '' : 'Төлбөр удахгүй нээгдэнэ. Төлөх алхам, дансны мэдээлэл төлбөр нээгдмэгц энд гарна.'; return !opts.payLive && /^\d\.\s/.test(t) ? '' : t; }).filter(String); }   // дансны мэдээлэл зөвхөн төлбөр нээлттэй үед (эцсийн засвар)
    function t7Price(L) {
      var p = L.price || (INDEX && INDEX.price) || {}, o = (INDEX && INDEX.order) || [];
      var n = o.filter(function (x) { return /^u\d+_\d+$/.test(x); }).length, u7 = o.indexOf(p.ifNoU7 || 'u7_1') >= 0;   // сургалтын 7А нийтлэгдмэгц (data_try.py price.ifNoU7; d3_d4_log.md)
      // хичээлийн тоо бичихгүй (review/site_fix_log.md H2): «Одоогоор {N} хичээл бэлэн байна…» өгүүлбэрийг хасна
      var sub = function (t) { return String(t || '').replace(/\s*Одоогоор \{N\} хичээл бэлэн байна\.(\s*Үлдсэн хичээлүүдийг дараалан нийтэлнэ\.)?/g, '').replace(/\{N\}/g, String(n)).trim(); };
      if (!p.short) return '';
      var card = t7PayF((p.card || []).map(function (t) { if (/^\{IF_NO_U7\}/.test(t)) return u7 ? '' : t.replace(/^\{IF_NO_U7\}/, ''); return t; }).filter(String));
      return '<div class="l2-card l2-price ux-pay"><div class="ux-crown" aria-hidden="true">👑</div><h3>Бүх хичээлд нэвтрэх эрх</h3>' +   /* ux1 */
        '<ul class="ux-check">' + ['Бүх хичээл (A1–B2)', 'Сорил, шалгалт', 'Хиймэл оюуны ярианы үнэлгээ (өдөрт 30 хүртэл бичлэг)', 'Үгийн сан, дүрэм, тоглоом'].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '<p>' + fmt(sub(p.short)) + '</p>' +
        (card.length ? '<details class="l2-exmp"><summary>Дэлгэрэнгүй</summary>' + card.map(sub).filter(String).map(function (t) { return '<p>' + fmt(t) + '</p>'; }).join('') + '</details>' : '') +
        (opts.payLive ? '<button type="button" class="l2-primary l2-wide" data-a="pay">' + esc((p.buttons || [])[0] || 'Төлбөр төлөх') + '</button>' :
          (p.notify && L.next && L.next.altHref ? '<a class="l2-wide l2-btna" href="' + esc(L.next.altHref) + '" data-a="trycta">' + esc(p.notify) + '</a>' : '')) + '</div>';
    }
    function t7Row(c, who) { return '<div class="l2-cansay"><div><p class="en" lang="en">' + rich(c.en) + '</p><p class="mn">' + fmt(c.mn || '') + (c.note ? ' ' + fmt(c.note) : '') + '</p></div>' + playBtn(c, who, '') + '</div>'; }
    function t7End(added) {
      var L = R.L, id = R.lid, nx = L.next || {}, my;
      newView(); my = navSeq;
      R.kind = 'end'; R.pl = [];
      if (opts.hashSync && global.history && global.history.replaceState) { try { global.history.replaceState(null, '', '#'); } catch (e) {} }
      if (!R.t7direct) t7Stat('tl_done', { mins: Math.round((Date.now() - (R.t0 || Date.now())) / 60000) });   /* final_integration §2: no tl_done for a direct #…/end open */
      var h = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">' + fmt(L.endTitle || 'Хичээл дууслаа') + '</h2></div>';
      var t7cryH = '';   // 2027-01-02 16:02 эзэн: дараалал Баяр хүргэе > Энэ хичээлээр > Криста > Туршилтын хичээл дууслаа; ярьсан бол дарахад тайлбар
      if (false) t7cryH = '<div class="l2-card t7-cry"><h3>🎙 Одоо Кристатай яриарай</h3><p>Криста танаас 2 удаа зам асууна, дараа нь та түүнээс асууна. Алдааг тань засна. Үнэгүй, бүртгэлгүй.</p>' +
        '<button type="button" class="l2-primary l2-wide" data-a="t7-cry">Кристатай ярих</button></div>';   // 2027-01-02 эзэн: туршилтын хичээлд Кристатай ярих хэсэг
      var t7eb = L.kind === 'try' && opts.payLive && global.ZTTPay && global.ZTTPay.endHtml ? global.ZTTPay.endHtml('lesson') : '';   // 2027-01-02 14:52: 4 туршилтад ижил төгсгөл (pay.js)
      h += hfResult(L, id);   /* honest_end_patch */
      h += t7cryH;
      if (t7eb) h += '<div class="t7-endbox">' + t7eb + '</div>';   // 15:42 эзэн: «сурлаа» картын доор
      if (nx.href && !(L.kind === 'try' && opts.payLive)) h += '<div class="l2-card l2-next"><h3>' + fmt(nx.title || '') + '</h3><p>' + fmt(nx.text || '') + '</p>' +
        '<a class="l2-primary l2-wide l2-btna t7-cta" href="' + esc(nx.href) + '" data-a="trycta">' + esc(nx.btn || 'Түвшингээ мэдэх') + '</a>' +
        (nx.alt && nx.altHref ? '<a class="l2-wide l2-btna" href="' + esc(nx.altHref) + '" data-a="trycta">' + esc(nx.alt) + '</a>' : '') + '</div>';
      var rc = L.ruleCard, say = L.canSay || [], hear = L.canHear || [], rv = '';   // 2027-01-02: давтах хэсгүүд нэг эвхэгддэг хэсэгт
      if (rc) rv += '<h3>' + fmt(rc.title) + '</h3>' + tableHtml({ head: rc.head, rows: rc.rows }) + (rc.notes || []).map(function (t) { return '<p>' + fmt(t) + '</p>'; }).join('');
      if (say.length) rv += '<h3>' + fmt(L.canSayTitle || '') + '</h3>' + say.map(function (c) { return t7Row(c, 'Nomin'); }).join('');
      if (hear.length) rv += '<h3>' + fmt(L.canHearTitle || '') + '</h3>' + hear.map(function (c) { return t7Row(c, 'Seller'); }).join('');
      if (rv && L.kind !== 'try') h += '<div class="l2-card"><details class="l2-exmp"><summary>Хичээлийн хэллэгүүдийг давтах</summary>' + rv + '</details></div>';
      var cmp = L.compare;
      if (cmp) h += '<div class="l2-card l2-cmp" id="t7cmp"><p>' + fmt(cmp.text) + '</p><p class="l2-mute">Ачаалж байна…</p></div>';
      if (!t7eb) h += t7Price(L);
      if (nx.share && (global.ZTTShare || (global.navigator && global.navigator.share))) h += '<button type="button" class="l2-wide" data-a="t7-share">Найздаа хуваалцах</button>';
      if (L.kind !== 'try') h += '<div class="l2-row"><button type="button" data-a="open" data-l="' + esc(id) + '">' + esc(nx.again || 'Хичээлийг дахин үзэх') + '</button><button type="button" data-a="home">' + T.home + '</button></div>';   // 17:46 эзэн: туршилтын хичээлд «Хичээлийг дахин үзэх», «Нүүр хуудас» хассан
      root.innerHTML = h; U.hideBrokenImgs(root); focusHead();
      if (L.kind === 'try') [60, 500, 1500].forEach(function (ms) { setTimeout(function () { try { var c = root.querySelector('.t7-cry'), w = root.querySelector('.l2-win'), hr = root.querySelector('.hf-res'), eb = root.querySelector('.t7-endbox'); if (hr && w && w.nextElementSibling !== hr) w.parentNode.insertBefore(hr, w.nextSibling); var a1 = hr || w; if (c && a1 && a1.nextElementSibling !== c) a1.parentNode.insertBefore(c, a1.nextSibling); var a2 = c || a1; if (eb && a2 && a2.nextElementSibling !== eb) a2.parentNode.insertBefore(eb, a2.nextSibling); } catch (e) {} }, ms); });   // Кристатай ярих карт баяр хүргэсний шууд доор
      // canSay-г нэг удаа дараалан (Номины дуугаар), дараа нь эхний ба сүүлийн бичлэг
      var seq = say.map(function (c) { return { o: pobj(c, 'Nomin') }; });
      var urls = {};
      var both = function () {
        if (my !== navSeq) return;
        var box = doc.getElementById('t7cmp'); if (!box || !cmp) return;
        box.innerHTML = '<p>' + fmt(urls.f && urls.l ? cmp.text : urls.l || urls.f ? cmp.missing : (cmp.none || 'Энэ удаад бичлэг хийгээгүй тул харьцуулах бичлэг алга. Микрофоноо асаагаад хичээлийг дахин үзвэл ахицаа сонсож харьцуулна.')) + '</p><div class="l2-row">' + (urls.f ? '<button type="button" data-a="playurl" data-u="' + esc(urls.f) + '">▶ Эхний бичлэг</button>' : '') + (urls.l ? '<button type="button" data-a="playurl" data-u="' + esc(urls.l) + '">▶ Сүүлийн бичлэг</button>' : '') + '</div>';
      };
      var gets = cmp ? Promise.all([recdb.get(cmp.first), recdb.get(cmp.last)]) : Promise.resolve([]);
      gets.then(function (r) { if (r[0] && r[0].blob) urls.f = blobUrl(r[0].blob); if (r[1] && r[1].blob) urls.l = blobUrl(r[1].blob); both(); });
      var playCmp = function () { if (my !== navSeq || !urls.f || !urls.l) return; playUrl(urls.f, function () { setTimeout(function () { if (my === navSeq) playUrl(urls.l); }, 500); }); };
      /* ux1 (эзэн 04:19): дүнгийн дэлгэц өөрөө дуу тоглуулахгүй — суралцагч ▶ дарж сонсоно */ void seq; void playCmp;
    }
    ACT['t7-cry'] = function () {   // 2027-01-02 эзэн «шууд ажиллуул»: хичээл дотроо Кристатай ярих цонх (нэвтрэлтгүй)
      var used = false; try { used = !!global.localStorage.getItem('ztt:t7cry'); } catch (e) {}
      if (used) { var cb = root && root.querySelector('.t7-cry [data-a="t7-cry"]'); if (cb) cb.outerHTML = '<p class="l2-note">Та Кристатай ярьж үзсэн байна. Туршилтын хичээлд Кристатай нэг удаа ярина.</p>'; return; }
      player.stop(); t7Stat('tl_cta', { to: 'crysta' });
      var u = 'tutor.html#lesson=' + encodeURIComponent(R.lid || 'u0_0') + '&guest&embed';
      var ov = doc.createElement('div'); ov.id = 'l2-cry'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Кристатай ярих');
      ov.style.cssText = 'position:fixed;inset:0;z-index:10040;background:#fff;display:flex;flex-direction:column';
      ov.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid #E2E8F0"><b style="font:800 17px Montserrat,system-ui,sans-serif;color:#0E2154">Криста</b><button type="button" data-cryx aria-label="Хаах" style="min-width:44px;min-height:44px;border:0;border-radius:12px;background:#F1F5FB;font-size:20px;cursor:pointer">✕</button></div>' +
        '<iframe src="' + esc(u) + '" title="Кристатай ярих" allow="microphone; autoplay" style="flex:1;border:0;width:100%"></iframe>';
      ov.querySelector('[data-cryx]').onclick = function () { ov.parentNode && ov.parentNode.removeChild(ov); doc.body.style.overflow = ''; };
      doc.body.appendChild(ov); doc.body.style.overflow = 'hidden';
    };
    if (!global.__zttGpay) { global.__zttGpay = 1; global.addEventListener('message', function (e) {   // 2027-01-02: Криста (iframe) дуусахад цонх хаагдаж, хичээлийн ижил төгсгөл; «эрх» товч → төлбөрийн мэдээлэл шууд
      if (e.origin !== global.location.origin || !e.data || (e.data.ztt !== 'gpay' && e.data.ztt !== 'gdone')) return;
      var ov = doc.getElementById('l2-cry'); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); doc.body.style.overflow = '';
      try { global.localStorage.setItem('ztt:t7cry', String(Date.now())); } catch (x) {}   // туршилтын хичээлийн Криста нэг удаа
      var cb2 = root && root.querySelector('.t7-cry [data-a="t7-cry"]'); if (cb2) cb2.outerHTML = '<p class="l2-note">Та Кристатай ярьж үзлээ. Баярлалаа!</p>';
      if (e.data.ztt === 'gdone') { t7Stat('tl_cta', { to: 'cry_done' }); var eb = root && root.querySelector('.t7-endbox'); try { if (eb) eb.scrollIntoView({ block: 'center' }); } catch (x) {} return; }
      var k = e.data.kind === 'cry' ? 'cry' : 'les'; t7Stat('tl_cta', { to: 'pay_' + k });
      if (global.ZTTPay && global.ZTTPay.open && global.ZTTPay.open(k)) return; global.location.href = 'index.html?pay=' + k + '#une';
    }); }
    ACT['t7-share'] = function () { var nx = (R && R.L && R.L.next) || {}, u = global.location.origin + global.location.pathname + '#' + (R.lid || ''); if (global.ZTTShare) return global.ZTTShare.open({ text: nx.share, url: u, src: 'lesson' }); try { global.navigator.share({ text: nx.share, url: u }); } catch (e) {} };   // ux_1213
    if (!ACT.trycta) ACT.trycta = function (b) {
      var href = b.getAttribute('href') || 'place.html';
      t7Stat('tl_cta', { to: /lvl=1/.test(href) ? 'offer' : /place/.test(href) ? 'place' : 'other' });
      ev('try_cta', { lid: R && R.lid, to: href }); player.stop(); global.location.href = href;
    };
    function t7TryId() { var l = (INDEX && INDEX.lessons) || []; for (var i = 0; i < l.length; i++) if (l[i].kind === 'try') return l[i].id; return ''; }

    /* =============== play: 4 хэсэгтэй дүрмийн тоглоом (review/play_step_patch.py; загвар anim/7A_interactive.html) ===============
       Эзэн 2026-12-05 баталсан. Алхмын `games` (data_try.py): toggle (ойр/хол × нэг/олон), choose (is/are), plural (-s), length (this/these).
       Англи дуу бүр хичээлийн бэлэн бичлэг (`aid`, build_try.py оноосон) хөдөлгүүрийн player-аар тоглоно; mp3 байхгүй үед л хөтчийн дуу.
       Монгол бичвэрийг дуугаар уншуулахгүй. Хэсэг дуусахад дүгнэлтийн карт → «Дараагийн хэсэг» (⏩ асаалттай бол тоолоод өөрөө);
       дөрвүүлээ дуусмагц л алхам дууссан (§26: «Дараах» цэнхэр болж, өөрөө шилжинэ). Эх: review/play_block.js. */
    function plSt(s) {
      var st0 = S(s.id);
      if (!st0.pl) st0.pl = { p: 0, top: 0, fin: [0, 0, 0, 0], seen: {}, a: null, b: null, c: null, d: null };
      var x = st0.pl;
      if (!x.a) x.a = { near: 1, many: 0, found: { 'this': 1 } };
      if (!x.b) x.b = { r: 0, pick: '', ok: 0, miss: 0 };
      if (!x.c) x.c = { r: 0, ok: 0 };
      if (!x.d) x.d = { heard: {}, quiz: 0, r: 0, ok: 0, miss: 0, pick: '' };
      return x;
    }
    function plGame(s, k) { return (s.games || [])[k] || {}; }
    function plDone(s) { var x = plSt(s); return x.fin.length >= 4 && x.fin.every(function (v) { return !!v; }); }
    function plLive(s, my) { return my === OTT && R && R.steps && R.steps[R.i] === s; }
    function plClip(o, end) { if (o) player.play(pobj({ aid: o.aid, say: o.say, en: o.clipText || '' }, o.who), end); }
    // Богино дохио (зөв: хоёр өнгө, буруу: нэг нам): WebAudio, файлгүй. Яриаг таслахгүй.
    var PLAC = null;
    function plTick(ok) {
      try {
        var C = global.AudioContext || global.webkitAudioContext; if (!C) return;
        var c = PLAC || (PLAC = new C()); if (c.state === 'suspended' && c.resume) c.resume();
        var t = c.currentTime, tone = function (f, t0, d, v, type) {
          var o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
          g.gain.setValueAtTime(v, t + t0); g.gain.exponentialRampToValueAtTime(0.001, t + t0 + d);
          o.connect(g); g.connect(c.destination); o.start(t + t0); o.stop(t + t0 + d + 0.05);
        };
        if (ok) { tone(880, 0, 0.25, 0.08, 'sine'); tone(1320, 0.09, 0.26, 0.06, 'sine'); } else tone(220, 0, 0.2, 0.06, 'triangle');
      } catch (e) {}
    }
    function plConfetti(el) {
      if (OTRM || !el || !el.getBoundingClientRect) return;
      var r = el.getBoundingClientRect();
      ['🎉', '⭐', '✨', '🎊'].forEach(function (e, i) {
        var sp = doc.createElement('span'); sp.className = 'pl-cf'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = e;
        sp.style.left = Math.round(r.left + r.width / 2 - 40 + i * 24) + 'px'; sp.style.top = Math.round(r.top) + 'px';
        doc.body.appendChild(sp); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 1100);
      });
    }
    function plLead(t, anim) {   // «|»-ээр хуваасан; сондгой хэсэг шараар
      var out = [], n = 0;
      String(t || '').split('|').forEach(function (c, i) {
        c.split(' ').filter(Boolean).forEach(function (w) { out.push('<span class="pl-w' + (i % 2 ? ' k' : '') + (anim ? '' : ' in') + '" data-n="' + (n++) + '">' + esc(w).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '') + '</span>'); });
      });
      return out.join(' ');
    }
    function plTop(s, x) {
      return '<ol class="pl-top" aria-label="Хэсгүүд">' + (s.games || []).map(function (g, k) {
        var cls = (x.fin[k] ? ' done' : '') + (x.p === k ? ' now' : ''), can = k <= x.top && x.p !== k;
        var lab = (k + 1) + '-р хэсэг' + (x.fin[k] ? ', дууссан' : x.p === k ? ', одоо' : '');
        return '<li class="pl-seg' + cls + '">' + (can ? '<button type="button" data-a="pl-go" data-k="' + k + '" aria-label="' + esc(lab + '. Дахин тоглох') + '"><i><b></b></i></button>'
          : '<span role="img" aria-label="' + esc(lab) + '"><i><b></b></i></span>') + '</li>';
      }).join('') + '</ol>';
    }
    function plOver(s, x, k) {   // тухайн хэсгийн тойрог дууссан (дахин тоглож байхад карт эхнээсээ харагдахгүй)
      var g = plGame(s, k);
      if (g.kind === 'toggle') return !!x.fin[k];
      if (g.kind === 'choose') return x.b.r >= (g.rounds || []).length;
      if (g.kind === 'plural') return x.c.r >= (g.rounds || []).length;
      return x.d.r >= (g.quiz || []).length;
    }
    function plDoneCard(s, x, k) {
      var g = plGame(s, k); if (!x.fin[k] || !plOver(s, x, k)) return '';
      return '<div class="pl-done" id="pl-done-' + esc(s.id) + '"><p>' + fmt(g.done) + '</p>' +
        (k < (s.games || []).length - 1 ? '<button type="button" class="l2-primary pl-nextp" data-a="pl-next">' + plNextLab(x) + '</button>' : '') + '</div>';
    }
    function plNextLab(x) { return 'Дараагийн хэсэг' + (x.cd ? ' (' + x.cd + ')' : '') + ' <span aria-hidden="true">›</span>'; }

    /* ---------- хэсэг бүрийн HTML (төлвөөс; дахин зурахад ижил) ---------- */
    function plWord(g, a) { var c = null; (g.cells || []).forEach(function (x) { if (!!x.near === !!a.near && !!x.many === !!a.many) c = x; }); return c || {}; }
    var PL_HTML = {
      toggle: function (s, g, x) {
        var a = x.a, c = plWord(g, a), b = g.btn || {};
        return '<div class="pl-field" aria-hidden="true"><span class="pl-lab l">' + esc(g.near) + '</span><span class="pl-lab r">' + esc(g.far) + '</span>' +
          '<span class="pl-me">' + esc(g.me || '🙋') + '</span><div class="pl-items ' + (a.near ? 'near' : 'far') + (a.many ? ' many' : '') + '" id="pl-items-' + esc(s.id) + '">' + plCups(g, a) + '</div></div>' +
          '<button type="button" class="pl-word ' + (a.near ? 'near' : 'far') + '" id="pl-word-' + esc(s.id) + '" data-a="pl-hear" aria-label="' + esc(c.say || c.w) + ' — сонсох">' +
            '<span lang="en" class="pl-wd">' + esc(c.w) + '</span><small lang="en" class="pl-ph">' + esc(c.say || '') + '</small></button>' +
          '<div class="pl-ctl" role="group" aria-label="Ойр, хол"><button type="button" data-a="pl-pos" data-v="1" aria-pressed="' + !!a.near + '">' + esc(b.near) + '</button>' +
          '<button type="button" data-a="pl-pos" data-v="0" aria-pressed="' + !a.near + '">' + esc(b.far) + '</button></div>' +
          '<div class="pl-ctl" role="group" aria-label="Нэг, олон"><button type="button" data-a="pl-num" data-v="0" aria-pressed="' + !a.many + '">' + esc(b.one) + '</button>' +
          '<button type="button" data-a="pl-num" data-v="1" aria-pressed="' + !!a.many + '">' + esc(b.many) + '</button></div>' +
          '<ul class="pl-grid" aria-label="Олсон үгс">' + (g.cells || []).map(function (cc) {
            var got = !!a.found[cc.w];
            return '<li class="' + (got ? 'got' : '') + '" id="pl-g-' + esc(s.id) + '-' + esc(cc.w) + '"><b lang="en">' + esc(cc.w) + '</b><small>' + esc(cc.cap) + '</small>' +
              '<span class="l2-sr">' + (got ? 'олдсон' : 'олдоогүй') + '</span></li>';
          }).join('') + '</ul>';
      },
      choose: function (s, g, x) {
        var b = x.b, n = (g.rounds || []).length, r = g.rounds[Math.min(b.r, n - 1)] || {}, fin = b.r >= n;
        var gap = b.ok ? r.a : b.pick;
        var sent = esc(g.frame || 'How much {gap} {dem}?').replace('{gap}', '<span class="pl-gap' + (b.ok ? ' ok' : b.pick ? ' no' : '') + '">' + (gap ? esc(gap) : '<span class="l2-sr">хоосон зай</span>') + '</span>').replace('{dem}', esc(r.dem));
        return '<p class="pl-n">' + Math.min(b.r + 1, n) + ' / ' + n + '</p>' +
          '<div class="pl-pic" role="img" aria-label="Зураг: ' + (r.a === 'are' ? 'олон зүйл' : 'нэг зүйл') + '">' + esc(r.pic) + '</div>' +
          '<p class="pl-sent" lang="en">' + sent + '</p>' +
          '<div class="pl-choices" role="group" aria-label="Сонголт">' + (g.opts || []).map(function (o) {
            return '<button type="button" data-a="pl-b" data-v="' + esc(o) + '" lang="en"' + (fin || b.ok ? ' disabled' : '') + '>' + esc(o) + '</button>';
          }).join('') + '</div>' +
          '<p class="pl-fb" id="pl-fb-' + esc(s.id) + '">' + (b.ok ? fmt(g.ok[r.a]) : b.pick ? fmt(g.hint[r.a]) : '') + '</p>';
      },
      plural: function (s, g, x) {
        var c = x.c, n = (g.rounds || []).length, r = g.rounds[Math.min(c.r, n - 1)] || {}, fin = c.r >= n, used = c.ok || fin;
        return '<p class="pl-n">' + Math.min(c.r + 1, n) + ' / ' + n + '</p>' +
          '<div class="pl-pic" role="img" aria-label="Зураг: олон зүйл">' + esc(r.pic) + '</div>' +
          '<p class="pl-big" lang="en">' + esc(g.dem) + ' <span id="pl-w3-' + esc(s.id) + '">' + esc(r.noun) + (c.ok ? '<span class="pl-s">' + esc(g.add) + '</span>' : '') + '</span></p>' +
          '<button type="button" class="pl-schip' + (used ? ' used' : '') + '" data-a="pl-s" aria-label="' + esc(g.add) + ' үсэг нэмэх"' + (used ? ' disabled aria-hidden="true" tabindex="-1"' : '') + '>' + esc(g.add) + '</button>' +
          '<p class="pl-fb">' + (c.ok ? '✅ <b lang="en">' + esc(g.dem + ' ' + r.noun + g.add) + '</b>' : '') + '</p>';
      },
      length: function (s, g, x) {
        var d = x.d, q = g.quiz || [], fin = d.r >= q.length, cur = q[Math.min(d.r, q.length - 1)];
        var h = '<div class="pl-len">' + (g.bars || []).map(function (bb, j) {
          return '<div class="pl-lr"><button type="button" data-a="pl-bar" data-j="' + j + '" aria-label="' + esc(bb.w) + ' — сонсох"><span lang="en">' + esc(bb.w) + '</span></button>' +
            '<span class="pl-bar" id="pl-bar-' + esc(s.id) + '-' + j + '" style="width:' + (d.heard[bb.w] ? bb.len : 0) + '%"></span></div>';
        }).join('') + '</div>';
        if (d.quiz) {
          h += '<p class="pl-task">' + fmt(g.quizTask) + '</p>' +
            '<div class="pl-choices" role="group" aria-label="Сонголт">' + (g.bars || []).map(function (bb) {
              var glow = !fin && !d.ok && d.miss >= 2 && bb.w === cur;
              return '<button type="button" data-a="pl-q" data-v="' + esc(bb.w) + '" lang="en"' + (glow ? ' class="pl-glow"' : '') + (fin || d.ok ? ' disabled' : '') + '>' + esc(bb.w) + '</button>';
            }).join('') + '</div>' +
            (fin ? '' : '<p class="pl-again"><button type="button" class="l2-link" data-a="pl-replay"><span aria-hidden="true">▶</span> Дахин сонсох</button></p>') +
            '<p class="pl-fb" id="pl-fb-' + esc(s.id) + '">' + (d.ok ? '✅ <b lang="en">' + esc(cur) + '</b>' : d.pick ? fmt(g.wrong) : '') + '</p>';
        }
        return h;
      }
    };
    function plCups(g, a) { var e = esc(g.icon || '☕'), n = a.many ? 3 : 1, h = ''; for (var i = 0; i < n; i++) h += '<span>' + e + '</span>'; return h; }
    function plScene(s, x, anim) {
      var k = x.p, g = plGame(s, k), fn = PL_HTML[g.kind];
      return '<section class="pl-sc" data-kind="' + esc(g.kind) + '" aria-labelledby="pl-kick-' + esc(s.id) + '">' +
        '<h3 class="pl-kick" id="pl-kick-' + esc(s.id) + '">' + esc(g.kick) + '</h3>' +
        '<p class="pl-say">' + plLead(g.lead, anim) + '</p>' +
        '<p class="pl-task">' + fmt(g.task) + '</p>' +
        (fn ? fn(s, g, x) : '') + plDoneCard(s, x, k) + '</section>';
    }
    STEP.play = function (s) {
      var x = plSt(s), anim = !x.seen[x.p] && !OTRM;
      return '<div class="pl" id="pl-' + esc(s.id) + '">' + plTop(s, x) + '<div class="pl-stage" id="pl-st-' + esc(s.id) + '">' + plScene(s, x, anim) + '</div></div>';
    };
    // Хэсгийг дахин зурна (зөвхөн тайз); focusSel — фокусыг буцаана
    function plDraw(s, focusSel, anim) {
      var x = plSt(s), st = doc.getElementById('pl-st-' + s.id), top = root && root.querySelector('#pl-' + s.id + ' .pl-top');
      if (!st) return redrawBody(focusSel);
      st.innerHTML = plScene(s, x, !!anim && !OTRM);
      if (top) { var t = doc.createElement('div'); t.innerHTML = plTop(s, x); top.parentNode.replaceChild(t.firstChild, top); }
      if (anim) plReveal(s);
      if (focusSel) { var f = st.querySelector(focusSel); if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } } }
    }
    function plReveal(s) {   // удиртгал үгээр үгээр гарна (нэг удаа)
      var x = plSt(s); x.seen[x.p] = 1;
      var ws = doc.querySelectorAll('#pl-st-' + s.id + ' .pl-w');
      Array.prototype.forEach.call(ws, function (w, k) { if (OTRM) w.classList.add('in'); else setTimeout(function () { w.classList.add('in'); }, 150 + k * 170); });
    }
    function plCur() { var s = R && R.steps && R.steps[R.i]; return s && s.type === 'play' ? s : null; }
    function plStopCd(x) { x.cdTok = (x.cdTok || 0) + 1; if (x.cd) { x.cd = 0; var b = doc.querySelector('.pl-nextp'); if (b) b.innerHTML = plNextLab(x); } }
    // Хэсэг дууслаа: дүгнэлт, дохио, (сүүлийнх биш бол) «Дараагийн хэсэг» ба ⏩ асаалттай бол тоолоод өөрөө
    function plFinish(s, k) {
      var x = plSt(s), g = plGame(s, k), my = OTT; if (x.fin[k] && x.p !== k) return;
      var first = !x.fin[k]; x.fin[k] = 1; x.top = Math.max(x.top, Math.min(k + 1, 3)); save();
      plDraw(s, null); plTick(true);
      var card = doc.getElementById('pl-done-' + s.id); if (card) { plConfetti(card); try { card.scrollIntoView({ block: 'nearest', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) {} }
      announce(plain(g.done) + (k < 3 ? ' Дараагийн хэсэг.' : ''));
      if (k >= (s.games || []).length - 1) {   // бүх хэсэг: алхам дууслаа → §26 «Дараах» / өөрөө шилжих
        if (first) R.otLastWhy = plain(g.done);
        otNav(); otLater(function () { if (plLive(s, my)) otCheck(); }, 400, true);
        return;
      }
      var nb = doc.querySelector('.pl-nextp'); if (nb && otKbd) { try { nb.focus({ preventScroll: true }); } catch (e) { nb.focus(); } }
      if (!otAuto()) return;
      var sec = Math.max(3, Math.ceil(plain(g.done).length * 0.045) + 2) * (OTRM ? 2 : 1) * (otKbd ? 2 : 1), tok = (x.cdTok = (x.cdTok || 0) + 1);
      x.cd = sec;
      var tick = function () {
        if (!plLive(s, my) || x.cdTok !== tok || x.p !== k) return;
        var b = doc.querySelector('.pl-nextp');
        if (x.cd <= 0) { x.cd = 0; return plGo(s, k + 1, true); }
        if (b) b.innerHTML = plNextLab(x);
        x.cd--; otLater(tick, 1000, true);
      };
      otLater(tick, 300, true);
    }
    // k-р хэсэг рүү (дахин тоглох бол тухайн хэсгийн тойргийг шинээр эхлүүлнэ; дууссан тэмдэг хэвээр)
    function plGo(s, k, auto) {
      var x = plSt(s); if (k < 0 || k >= (s.games || []).length) return;
      plStopCd(x); player.stop();
      x.p = k; x.top = Math.max(x.top, k);
      if (x.fin[k]) { var g = plGame(s, k); if (g.kind === 'choose') x.b = null; if (g.kind === 'plural') x.c = null; if (g.kind === 'length') x.d = null; plSt(s); }
      var anim = !x.seen[k]; save();
      plDraw(s, null, anim);
      var st = doc.getElementById('pl-st-' + s.id), g2 = plGame(s, k);
      if (st) { try { st.scrollIntoView({ block: 'start', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) {} var f = st.querySelector('button:not([disabled]):not([hidden])'); if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } } }
      announce(plain(g2.kick) + '. ' + plain(String(g2.lead || '').replace(/\|/g, ' ')) + ' ' + plain(g2.task).replace(/^👇\s*/, ''));
      otNav();
    }
    function plStat(s, key, ok, skill) {   // эхний хариултыг алхмын статистикт (shop find-тэй ижил)
      var a0 = attOf(R.lid), si = A.SK.indexOf(skill);
      if (!a0.it[key] && si >= 0 && si < 4) { a0.it[key] = ok ? [1, si, s.id] : [0, si, s.id, []]; save(); }
    }
    function plShake(b) { if (!b || OTRM) return; b.classList.remove('pl-shake'); void b.offsetWidth; b.classList.add('pl-shake'); setTimeout(function () { b.classList.remove('pl-shake'); }, 450); }

    /* ---------- 1. ойр/хол × нэг/олон ---------- */
    function plToggle(s, near, many) {
      var x = plSt(s), a = x.a, g = plGame(s, 0); plStopCd(x); a.modeled = 1;
      if (near != null) a.near = near ? 1 : 0;
      if (many != null) a.many = many ? 1 : 0;
      var c = plWord(g, a), it = doc.getElementById('pl-items-' + s.id), w = doc.getElementById('pl-word-' + s.id);
      if (it) { it.className = 'pl-items ' + (a.near ? 'near' : 'far') + (a.many ? ' many' : ''); it.innerHTML = plCups(g, a); }
      if (w) {
        w.innerHTML = '<span lang="en" class="pl-wd">' + esc(c.w) + '</span><small lang="en" class="pl-ph">' + esc(c.say || '') + '</small>';
        w.className = 'pl-word ' + (a.near ? 'near' : 'far'); w.setAttribute('aria-label', (c.say || c.w) + ' — сонсох');
        if (!OTRM && w.animate) { try { w.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 350 }); } catch (e) {} }
      }
      Array.prototype.forEach.call(doc.querySelectorAll('#pl-st-' + s.id + ' [data-a="pl-pos"]'), function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === '1') === !!a.near)); });
      Array.prototype.forEach.call(doc.querySelectorAll('#pl-st-' + s.id + ' [data-a="pl-num"]'), function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === '1') === !!a.many)); });
      plClip(c);
      announce(plain(c.say || c.w) + ' — ' + plain(c.cap || ''));
      if (!a.found[c.w]) {
        a.found[c.w] = 1; save();
        var cell = doc.getElementById('pl-g-' + s.id + '-' + c.w);
        if (cell) { cell.className = 'got'; var sr = cell.querySelector('.l2-sr'); if (sr) sr.textContent = 'олдсон'; }
        if (Object.keys(a.found).length > 1) plTick(true);
      }
      if (Object.keys(a.found).length >= 4 && !x.fin[0] && !a.pend) { a.pend = 1; var my = OTT; otLater(function () { a.pend = 0; if (plLive(s, my) && x.p === 0) plFinish(s, 0); }, 500, false); }
    }
    ACT['pl-pos'] = function (b) { var s = plCur(); if (s) plToggle(s, b.getAttribute('data-v') === '1', null); };
    ACT['pl-num'] = function (b) { var s = plCur(); if (s) plToggle(s, null, b.getAttribute('data-v') === '1'); };
    ACT['pl-hear'] = function () { var s = plCur(); if (!s) return; var x = plSt(s); plClip(plWord(plGame(s, 0), x.a)); };

    /* ---------- 2. is / are ---------- */
    ACT['pl-b'] = function (b) {
      var s = plCur(); if (!s) return;
      var x = plSt(s), g = plGame(s, 1), st = x.b, r = (g.rounds || [])[st.r], v = b.getAttribute('data-v'), my = OTT; if (!r || st.ok) return;
      plStopCd(x);
      var ok = v === r.a; plStat(s, s.id + '.pl.b' + st.r, ok && !st.miss, 'grammar'); plTick(ok);
      if (ok) {
        st.ok = 1; st.pick = v; plDraw(s, null); announce(plain(g.ok[r.a]));
        plClip(r);
        otLater(function () {
          if (!plLive(s, my) || x.p !== 1) return;
          st.r++;
          if (st.r < g.rounds.length) { st.ok = 0; st.pick = ''; st.miss = 0; plDraw(s, '[data-a="pl-b"]'); } else plFinish(s, 1);   // сүүлийн хариулт харагдсаар
        }, 1500, true);
      } else {
        st.pick = v; st.miss++; plDraw(s, '[data-a="pl-b"][data-v="' + v + '"]');
        plShake(doc.querySelector('#pl-st-' + s.id + ' [data-a="pl-b"][data-v="' + v + '"]')); announce(plain(g.hint[r.a]));
      }
    };

    /* ---------- 3. -s ---------- */
    ACT['pl-s'] = function () {
      var s = plCur(); if (!s) return;
      var x = plSt(s), g = plGame(s, 2), st = x.c, r = (g.rounds || [])[st.r], my = OTT; if (!r || st.ok) return;
      plStopCd(x); st.ok = 1; plDraw(s, null); plTick(true); plClip(r);
      announce(g.dem + ' ' + r.noun + g.add);
      otLater(function () {
        if (!plLive(s, my) || x.p !== 2) return;
        st.r++;
        if (st.r < g.rounds.length) { st.ok = 0; plDraw(s, '[data-a="pl-s"]'); } else plFinish(s, 2);
      }, 1400, true);
    };

    /* ---------- 4. this / these: урт, богино ---------- */
    function plBar(s, j) {
      var g = plGame(s, 3), bb = (g.bars || [])[j], el = doc.getElementById('pl-bar-' + s.id + '-' + j); if (!bb || !el) return;
      if (OTRM) { el.style.width = bb.len + '%'; return; }
      el.style.transition = 'none'; el.style.width = '0';
      void el.offsetWidth; el.style.transition = ''; el.style.width = bb.len + '%';
    }
    function plQuizPlay(s, slowMs) {
      var x = plSt(s), g = plGame(s, 3), w = (g.quiz || [])[x.d.r], my = OTT, bb = null;
      (g.bars || []).forEach(function (b) { if (b.w === w) bb = b; });
      if (bb) otLater(function () { if (plLive(s, my) && x.p === 3) plClip(bb); }, slowMs || 300, true);
    }
    ACT['pl-bar'] = function (b) {
      var s = plCur(); if (!s) return;
      var x = plSt(s), g = plGame(s, 3), d = x.d, j = Number(b.getAttribute('data-j')), bb = (g.bars || [])[j], my = OTT; if (!bb) return;
      plStopCd(x); d.heard[bb.w] = 1; save();
      plClip(bb); plBar(s, j);
      if (!d.quiz && (g.bars || []).every(function (q) { return d.heard[q.w]; })) {
        d.quiz = -1;
        otLater(function () {
          if (!plLive(s, my) || x.p !== 3) return;
          d.quiz = 1; save(); plDraw(s, '[data-a="pl-q"]'); announce(plain(g.quizTask)); plQuizPlay(s, 200);
        }, 1300, true);
      }
    };
    ACT['pl-replay'] = function () { var s = plCur(); if (s) { plStopCd(plSt(s)); plQuizPlay(s, 0); } };
    ACT['pl-q'] = function (b) {
      var s = plCur(); if (!s) return;
      var x = plSt(s), g = plGame(s, 3), d = x.d, q = g.quiz || [], w = q[d.r], v = b.getAttribute('data-v'), my = OTT; if (!w || d.ok) return;
      plStopCd(x);
      var ok = v === w; plStat(s, s.id + '.pl.d' + d.r, ok && !d.miss, 'pronunciation'); plTick(ok);
      if (ok) {
        d.ok = 1; d.pick = v; save(); plDraw(s, null); announce(w);
        otLater(function () {
          if (!plLive(s, my) || x.p !== 3) return;
          d.r++; save();
          if (d.r < q.length) { d.ok = 0; d.pick = ''; d.miss = 0; plDraw(s, '[data-a="pl-q"]'); var fb = doc.getElementById('pl-fb-' + s.id); if (fb) fb.innerHTML = fmt(g.again); plQuizPlay(s, 300); }
          else plFinish(s, 3);
        }, 1100, true);
      } else {
        d.pick = v; d.miss++; save(); plDraw(s, '[data-a="pl-q"][data-v="' + v + '"]');
        plShake(doc.querySelector('#pl-st-' + s.id + ' [data-a="pl-q"][data-v="' + v + '"]')); announce(plain(g.wrong));
        plQuizPlay(s, 600);
      }
    };
    ACT['pl-next'] = function () { var s = plCur(); if (s) plGo(s, plSt(s).p + 1); };
    ACT['pl-go'] = function (b) { var s = plCur(); if (s) plGo(s, Number(b.getAttribute('data-k')) || 0); };
    // §26 дэгээ (try7a_block.js-ийн t7Start / t7Complete / t7Primary-аас дуудна)
    // Алхам руу буцаж ирэхэд: тасарсан шилжилт (зөв хариулсан ч дараагийн тойрог руу шилжээгүй), хуучин тоолуурыг засна (гацахгүй)
    function plFix(s) {
      var x = plSt(s), g, n;
      x.cd = 0; x.cdTok = (x.cdTok || 0) + 1; x.a.pend = 0;
      if (Object.keys(x.a.found).length >= 4) x.fin[0] = 1;
      g = plGame(s, 1); n = (g.rounds || []).length;
      if (x.b.ok && x.b.r < n - 1) { x.b.r++; x.b.ok = 0; x.b.pick = ''; x.b.miss = 0; } else if (x.b.ok && x.b.r === n - 1) { x.b.r = n; x.fin[1] = 1; }
      g = plGame(s, 2); n = (g.rounds || []).length;
      if (x.c.ok && x.c.r < n - 1) { x.c.r++; x.c.ok = 0; } else if (x.c.ok && x.c.r === n - 1) { x.c.r = n; x.fin[2] = 1; }
      g = plGame(s, 3); n = (g.quiz || []).length;
      if (x.d.quiz === -1) x.d.quiz = 1;
      if (x.d.ok && x.d.r < n - 1) { x.d.r++; x.d.ok = 0; x.d.pick = ''; x.d.miss = 0; } else if (x.d.ok && x.d.r === n - 1) { x.d.r = n; x.fin[3] = 1; }
      x.fin.forEach(function (v, k) { if (v) x.top = Math.max(x.top, Math.min(k + 1, 3)); });
    }
    function plStart(s) {
      plFix(s);
      var x = plSt(s), my = OTT;
      if (doc.getElementById('pl-st-' + s.id)) plDraw(s, null, !x.seen[x.p]);
      if (t7Try() && !S(s.id).vseen) { S(s.id).vseen = 1; t7Stat('tl_video', { route: s.id }); }   // хуучин slides-ийн «дүрэм үзсэн» үзэгдэл хэвээр
      // 1-р хэсэгт орж ирэхэд эхний хэлбэрийг (this mug) нэг удаа сонсгоно: хүснэгтэд «олдсон» гэж тэмдэглэсэн үгийг сонсоогүй үлдээхгүй
      if (x.p === 0 && !x.a.modeled && otGestured()) otLater(function () { if (plLive(s, my) && x.p === 0 && !x.a.modeled) { x.a.modeled = 1; plClip(plWord(plGame(s, 0), x.a)); } }, OTRM ? 600 : 1500, true);
      return true;
    }
    /* =============== engine v3: өгөгдлөөр удирдагдах тоглоом + шинэ асуултын хэлбэр (review/engine_v3_patch.py) ===============
       Эх: review/engine_v3_block.js, review/engine_v3_block.css. Лог: review/engine_v3_log.md. 2026-12-05.
       1) `play` — тоглоом бүхэлдээ хичээлийн өгөгдлөөр (games[]: kind, kick, lead, task, rounds, opts, ok, hint, done). Төрөл: choose
          (хоосон зай, тойрог бүрт өөр сонголт `r.opts` болно), plural (үг/үсэг залгах: dem, noun, add, post), toggle, length. Тоглоомын тоо,
          дараалал дурын. Сургалтын бүх хичээлд: `grammar` алхмын `play.games` (тайлбарын өмнө) ба `type: "play"` алхам. 7А туршилтын
          хичээл (kind "try") эзний баталсан play_block.js-ээ хэвээр ашиглана.
       2) mcq `style`: timeline (цагийн шугам), chat (зурвасаар хариулах), fixit (буруу үгийг олох, засварыг харуулах), sort (авиагаар
          ангилах); `read` `style: "strip"` (зурган өгүүллэг; зураг байхгүй бол дүрс, дугаартай самбар). Хариулт бүр хуучин `pick`
          журмаар (оноо, 2 оролдлого, нэг даралтын урсгал хэвээр); хэсэг дуусахад нэг мөр дүн.
       Мэдэхгүй хэлбэр, шалгалт (R.exam) → хуучин энгийн асуулт. Монгол бичвэрийг дуугаар уншуулахгүй. */
    var V3RM = OTRM;
    function v3Tick(ok) { if (typeof plTick === 'function') plTick(ok); }
    function v3Shake(el) { if (!el || V3RM) return; el.classList.remove('pl-shake'); void el.offsetWidth; el.classList.add('pl-shake'); setTimeout(function () { el.classList.remove('pl-shake'); }, 450); }
    function v3Focus(el) { if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
    function v3Body() { return doc.getElementById('l2-body') || root; }

    /* ---------------------------------------------------------------- 1. play (өгөгдлөөр) */
    var GP_KINDS = { choose: 1, plural: 1, toggle: 1, length: 1 };
    function gpGames(s) {
      var g = (s.type === 'play' ? s.games : s.play && s.play.games) || [];
      return g.filter(function (x) { return x && GP_KINDS[x.kind] && (x.kind === 'toggle' ? (x.cells || []).length : x.kind === 'length' ? (x.bars || []).length && (x.quiz || []).length : (x.rounds || []).length); });
    }
    function gpUse(s) {
      if (!s || !R || R.exam || R.kind !== 'lesson') return false;
      if (s.type === 'play') return !t7Try() && gpGames(s).length > 0;
      return s.type === 'grammar' && gpGames(s).length > 0;
    }
    function gpRounds(g) { return g.kind === 'length' ? g.quiz || [] : g.rounds || []; }
    function gpInit(g) {
      if (g.kind === 'toggle') { var f = {}, c0 = gpCell(g, { near: 1, many: 0 }); if (c0.w) f[c0.w] = 1; return { near: 1, many: 0, found: f }; }
      return { r: 0, ok: 0, pick: '', miss: 0, n: 0, m: 0, heard: {}, quiz: 0 };
    }
    function gpSt(s) {
      var o = S(s.id), gs = gpGames(s);
      if (!o.gp || o.gp.v !== 3) o.gp = { v: 3, p: 0, top: 0, fin: [], seen: {}, g: [] };
      var x = o.gp;
      gs.forEach(function (g, k) { if (!x.g[k]) x.g[k] = gpInit(g); });
      if (x.p >= gs.length) x.p = 0;
      return x;
    }
    function gpDone(s) { var x = gpSt(s), n = gpGames(s).length; for (var k = 0; k < n; k++) if (!x.fin[k]) return false; return n > 0; }
    function gpLive(s, my) { return my === OTT && R && R.steps && R.steps[R.i] === s; }
    function gpCur() { var s = R && R.steps && R.steps[R.i]; return s && gpUse(s) ? s : null; }
    function gpWho(g, r) { return (r && r.who) || g.who || 'N'; }
    function gpClip(g, r, end) { if (r && (r.aid || r.say)) player.play(pobj({ aid: r.aid, say: r.say, en: r.clipText || '' }, gpWho(g, r)), end); }
    function gpCell(g, a) { var c = null; (g.cells || []).forEach(function (x) { if (!!x.near === !!a.near && !!x.many === !!a.many) c = x; }); return c || {}; }
    function gpOpts(g, r) { return (r && r.opts) || g.opts || []; }
    function gpOkText(g, r) { return (r && r.ok) || (g.ok || {})[r.a] || ('✅ **' + r.a + '**'); }
    function gpHint(g, r) { return (r && r.hint) || (g.hint || {})[r.a] || '🙂 Дахин оролдоорой.'; }
    function gpFull(g, r) {
      if (typeof r.say === 'string' && r.say) return r.clipText || r.say;
      var pre = r.dem != null ? r.dem : g.dem || '', post = r.post != null ? r.post : g.post || '';
      return (pre ? pre + ' ' : '') + r.noun + (r.add || g.add || '') + (post ? ' ' + post : '');
    }
    function gpScored(g) { return g.kind === 'choose' || g.kind === 'length'; }
    // Уриа + «юу хийх вэ» мөр (§2в): өгөгдлийн `play.motto` (`cta`), `play.gain` (`what`); байхгүй бол тоглоом, асуултын тоогоор
    function gpCta(s) {
      var p = s.type === 'play' ? s : s.play || {}, gs = gpGames(s), q = 0;
      gs.forEach(function (g) { if (gpScored(g)) q += gpRounds(g).length; });
      var what = p.what || p.gain || (gs.length + ' богино тоглоом' + (q ? ' · ' + q + ' асуулт' : '') + ' · дүнгээ шууд харна');
      return '<p class="gp-cta"><b>' + fmt(p.cta || (p.motto ? '🎮 ' + p.motto : '🎮 Тоглож байгаад суралцъя')) + '</b><span>' + fmt(what) + '</span></p>';
    }
    function gpTop(s, x) {
      var gs = gpGames(s);
      return '<ol class="pl-top" aria-label="Тоглоомууд">' + gs.map(function (g, k) {
        var cls = (x.fin[k] ? ' done' : '') + (x.p === k ? ' now' : ''), can = k <= x.top && x.p !== k;
        var lab = (k + 1) + '-р тоглоом' + (x.fin[k] ? ', дууссан' : x.p === k ? ', одоо' : '');
        return '<li class="pl-seg' + cls + '">' + (can ? '<button type="button" data-a="gp-go" data-k="' + k + '" aria-label="' + esc(lab + '. Дахин тоглох') + '"><i><b></b></i></button>'
          : '<span role="img" aria-label="' + esc(lab) + '"><i><b></b></i></span>') + '</li>';
      }).join('') + '</ol>';
    }
    function gpLead(t, anim) {
      var out = [], n = 0;
      String(t || '').split('|').forEach(function (c, i) {
        c.split(' ').filter(Boolean).forEach(function (w) { out.push('<span class="pl-w' + (i % 2 ? ' k' : '') + (anim ? '' : ' in') + '" data-n="' + (n++) + '">' + esc(w).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '') + '</span>'); });
      });
      return out.join(' ');
    }
    function gpScore(g, st) { return gpScored(g) && st.n ? '<span class="gp-score">✅ ' + st.n + ' асуултаас ' + st.m + ' нь эхний оролдлогоор зөв</span>' : ''; }
    function gpOver(g, st) { return g.kind === 'toggle' ? Object.keys(st.found).length >= (g.cells || []).length : st.r >= gpRounds(g).length; }
    function gpDoneCard(s, x, k) {
      var gs = gpGames(s), g = gs[k], st = x.g[k]; if (!x.fin[k] || !gpOver(g, st)) return '';
      var last = k >= gs.length - 1, all = gpDone(s), tot = gpTotal(s, x);
      return '<div class="pl-done gp-done" id="gp-done-' + esc(s.id) + '"><p>' + fmt(g.done || '🎉 Сайн байна!') + '</p>' + (gpScore(g, st) ? '<p class="gp-sl">' + gpScore(g, st) + '</p>' : '') +
        (last && all ? '<p class="gp-sl gp-all">🏁 Бүх тоглоом дууслаа' + (tot.n ? ': ' + tot.n + ' асуултаас ' + tot.m + ' нь эхний оролдлогоор зөв.' : '.') +
          (s.type === 'grammar' ? ' Доорх дүгнэлтийг уншаад асуултад хариулаарай.' : '') + '</p>' : '') +
        (!last ? '<button type="button" class="l2-primary pl-nextp gp-nextp" data-a="gp-next">' + gpNextLab(x) + '</button>' : '') + '</div>';
    }
    function gpTotal(s, x) { var t = { n: 0, m: 0 }; gpGames(s).forEach(function (g, k) { if (gpScored(g)) { t.n += x.g[k].n; t.m += x.g[k].m; } }); return t; }
    function gpNextLab(x) { return 'Дараагийн тоглоом' + (x.cd ? ' (' + x.cd + ')' : '') + ' <span aria-hidden="true">›</span>'; }
    function gpGlow(st, v, a) { return !st.ok && st.miss >= 2 && v === a; }
    var GP_HTML = {
      toggle: function (s, g, st) {
        var c = gpCell(g, st), b = g.btn || {}, ic = esc(g.icon || '☕'), cups = '';
        for (var i = 0; i < (st.many ? 3 : 1); i++) cups += '<span>' + ic + '</span>';
        return '<div class="pl-field" aria-hidden="true"><span class="pl-lab l">' + esc(g.near || '') + '</span><span class="pl-lab r">' + esc(g.far || '') + '</span>' +
          '<span class="pl-me">' + esc(g.me || '🙋') + '</span><div class="pl-items ' + (st.near ? 'near' : 'far') + (st.many ? ' many' : '') + '">' + cups + '</div></div>' +
          '<button type="button" class="pl-word ' + (st.near ? 'near' : 'far') + '" data-a="gp-hear" aria-label="' + esc((c.say || c.w || '') + ' — сонсох') + '">' +
          '<span lang="en" class="pl-wd">' + esc(c.w) + '</span><small lang="en" class="pl-ph">' + esc(c.say || '') + '</small></button>' +
          '<div class="pl-ctl" role="group" aria-label="' + esc((g.near || '') + ', ' + (g.far || '')) + '"><button type="button" data-a="gp-pos" data-v="1" aria-pressed="' + !!st.near + '">' + esc(b.near || g.near) + '</button>' +
          '<button type="button" data-a="gp-pos" data-v="0" aria-pressed="' + !st.near + '">' + esc(b.far || g.far) + '</button></div>' +
          '<div class="pl-ctl" role="group" aria-label="Нэг, олон"><button type="button" data-a="gp-num" data-v="0" aria-pressed="' + !st.many + '">' + esc(b.one || '1') + '</button>' +
          '<button type="button" data-a="gp-num" data-v="1" aria-pressed="' + !!st.many + '">' + esc(b.many || 'Олон') + '</button></div>' +
          '<ul class="pl-grid" aria-label="Олсон үгс">' + (g.cells || []).map(function (cc) {
            var got = !!st.found[cc.w];
            return '<li class="' + (got ? 'got' : '') + '"><b lang="en">' + esc(cc.w) + '</b><small>' + esc(cc.cap || '') + '</small><span class="l2-sr">' + (got ? 'олдсон' : 'олдоогүй') + '</span></li>';
          }).join('') + '</ul>';
      },
      choose: function (s, g, st) {
        var rs = gpRounds(g), n = rs.length, r = rs[Math.min(st.r, n - 1)] || {}, fin = st.r >= n, gap = st.ok ? r.a : st.pick;
        var sent = esc(r.frame || g.frame || '{dem} {gap}').replace('{gap}', '<span class="pl-gap' + (st.ok ? ' ok' : st.pick ? ' no' : '') + '">' + (gap ? esc(gap) : '<span class="l2-sr">хоосон зай</span>') + '</span>').replace('{dem}', esc(r.dem || ''));
        return '<p class="pl-n">' + Math.min(st.r + 1, n) + ' / ' + n + '</p>' +
          (r.pic ? '<div class="pl-pic" role="img" aria-label="' + esc('Зураг' + (r.cap ? ': ' + r.cap : '')) + '">' + esc(r.pic) + '</div>' : '') +
          (r.cap ? '<p class="gp-cap">' + esc(r.cap) + '</p>' : '') +
          '<p class="pl-sent" lang="en">' + sent + '</p>' +
          '<div class="pl-choices gp-choices" role="group" aria-label="Сонголт">' + gpOpts(g, r).map(function (o) {
            return '<button type="button" data-a="gp-b" data-v="' + esc(o) + '" lang="en"' + (gpGlow(st, o, r.a) ? ' class="pl-glow"' : '') + (fin || st.ok ? ' disabled' : '') + '>' + esc(o) + '</button>';
          }).join('') + '</div>' +
          '<p class="pl-fb">' + (st.ok ? fmt(gpOkText(g, r)) : st.pick ? fmt(gpHint(g, r)) : '') + '</p>';
      },
      plural: function (s, g, st) {
        var rs = gpRounds(g), n = rs.length, r = rs[Math.min(st.r, n - 1)] || {}, fin = st.r >= n, used = st.ok || fin;
        var pre = r.dem != null ? r.dem : g.dem || '', add = r.add || g.add || '', post = r.post != null ? r.post : g.post || '';
        return '<p class="pl-n">' + Math.min(st.r + 1, n) + ' / ' + n + '</p>' +
          (r.pic ? '<div class="pl-pic" role="img" aria-label="' + esc('Зураг' + (r.cap ? ': ' + r.cap : '')) + '">' + esc(r.pic) + '</div>' : '') +
          '<p class="pl-big" lang="en">' + (pre ? esc(pre) + ' ' : '') + '<span>' + esc(r.noun) + (st.ok ? '<span class="pl-s">' + esc(add) + '</span>' : '<span class="gp-slot" aria-hidden="true">?</span>') + '</span>' + (post ? ' ' + esc(post) : '') + '</p>' +
          '<button type="button" class="pl-schip gp-schip' + (used ? ' used' : '') + (String(add).length > 2 ? ' wide' : '') + '" data-a="gp-s" lang="en" aria-label="' + esc('«' + add + '» нэмэх') + '"' + (used ? ' disabled aria-hidden="true" tabindex="-1"' : '') + '>' + esc(add) + '</button>' +
          '<p class="pl-fb">' + (st.ok ? '✅ <b lang="en">' + esc(gpFull(g, r)) + '</b>' : '') + '</p>';
      },
      length: function (s, g, st) {
        var q = g.quiz || [], fin = st.r >= q.length, cur = q[Math.min(st.r, q.length - 1)];
        var h = '<div class="pl-len">' + (g.bars || []).map(function (bb, j) {
          return '<div class="pl-lr"><button type="button" data-a="gp-bar" data-j="' + j + '" aria-label="' + esc(bb.w + ' — сонсох') + '"><span lang="en">' + esc(bb.w) + '</span></button>' +
            '<span class="pl-bar" id="gp-bar-' + esc(s.id) + '-' + j + '" style="width:' + (st.heard[bb.w] ? bb.len : 0) + '%"></span></div>';
        }).join('') + '</div>';
        if (st.quiz) {
          h += '<p class="pl-task">' + fmt(g.quizTask || '🎧 Сонсоод аль нь болохыг олоорой:') + '</p><p class="pl-n">' + Math.min(st.r + 1, q.length) + ' / ' + q.length + '</p>' +
            '<div class="pl-choices gp-choices" role="group" aria-label="Сонголт">' + (g.bars || []).map(function (bb) {
              return '<button type="button" data-a="gp-q" data-v="' + esc(bb.w) + '" lang="en"' + (!fin && gpGlow(st, bb.w, cur) ? ' class="pl-glow"' : '') + (fin || st.ok ? ' disabled' : '') + '>' + esc(bb.w) + '</button>';
            }).join('') + '</div>' +
            (fin ? '' : '<p class="pl-again"><button type="button" class="l2-link" data-a="gp-replay"><span aria-hidden="true">▶</span> Дахин сонсох</button></p>') +
            '<p class="pl-fb">' + (st.ok ? '✅ <b lang="en">' + esc(cur) + '</b>' : st.pick ? fmt(g.wrong || '🙂 Дахин сонсоорой.') : '') + '</p>';
        }
        return h;
      }
    };
    function gpScene(s, x, anim) {
      var k = x.p, g = gpGames(s)[k] || {}, st = x.g[k];
      return '<section class="pl-sc" data-kind="' + esc(g.kind) + '" aria-labelledby="gp-kick-' + esc(s.id) + '">' +
        '<h3 class="pl-kick" id="gp-kick-' + esc(s.id) + '">' + esc(g.kick || '') + '</h3>' +
        (g.lead ? '<p class="pl-say">' + gpLead(g.lead, anim) + '</p>' : '') +
        (g.task ? '<p class="pl-task">' + fmt(g.task) + '</p>' : '') +
        GP_HTML[g.kind](s, g, st) + gpDoneCard(s, x, k) + '</section>';
    }
    function gpHtml(s) {
      var x = gpSt(s), anim = !x.seen[x.p] && !V3RM;
      return '<div class="pl gp" id="gp-' + esc(s.id) + '">' + gpCta(s) + gpTop(s, x) + '<div class="pl-stage" id="gp-st-' + esc(s.id) + '">' + gpScene(s, x, anim) + '</div></div>';
    }
    function gpDraw(s, focusSel, anim) {
      var x = gpSt(s), st = doc.getElementById('gp-st-' + s.id), box = doc.getElementById('gp-' + s.id);
      if (!st || !box) return redrawBody(focusSel);
      st.innerHTML = gpScene(s, x, !!anim && !V3RM);
      var top = box.querySelector('.pl-top'); if (top) { var t = doc.createElement('div'); t.innerHTML = gpTop(s, x); top.parentNode.replaceChild(t.firstChild, top); }
      if (anim) gpReveal(s);
      if (focusSel) v3Focus(st.querySelector(focusSel));
      else if (doc.activeElement === doc.body || !doc.activeElement || !doc.contains(doc.activeElement)) {   // идэвхгүй болсон товчны оронд: хариуны мөр (гарын хэрэглэгч байраа алдахгүй)
        var fbp = st.querySelector('.pl-fb, .gp-done p'); if (fbp && otKbd) { fbp.setAttribute('tabindex', '-1'); v3Focus(fbp); }
      }
    }
    function gpReveal(s) {
      var x = gpSt(s); x.seen[x.p] = 1;
      Array.prototype.forEach.call(doc.querySelectorAll('#gp-st-' + s.id + ' .pl-w'), function (w, k) { if (V3RM) w.classList.add('in'); else setTimeout(function () { w.classList.add('in'); }, 150 + k * 170); });
    }
    function gpStopCd(x) { x.cdTok = (x.cdTok || 0) + 1; if (x.cd) { x.cd = 0; var b = doc.querySelector('.gp-nextp'); if (b) b.innerHTML = gpNextLab(x); } }
    function gpStat(s, key, ok, g) {
      var a0 = attOf(R.lid), sk = g.skill || (g.kind === 'length' ? 'pronunciation' : s.skill || 'grammar'), si = A.SK.indexOf(sk);
      if (!a0.it[key] && si >= 0 && si < 4) { a0.it[key] = ok ? [1, si, s.id] : [0, si, s.id, []]; save(); }
    }
    function gpFinish(s, k) {
      var x = gpSt(s), gs = gpGames(s), g = gs[k], my = OTT; if (x.fin[k] && x.p !== k) return;
      x.fin[k] = 1; x.top = Math.max(x.top, Math.min(k + 1, gs.length - 1)); save();
      gpDraw(s, null); v3Tick(true);
      var card = doc.getElementById('gp-done-' + s.id);
      if (card) { if (typeof plConfetti === 'function') plConfetti(card); try { card.scrollIntoView({ block: 'nearest', behavior: V3RM ? 'auto' : 'smooth' }); } catch (e) {} }
      announce(plain(card ? card.textContent : g.done || ''));
      if (k >= gs.length - 1 || gpDone(s)) {   // бүх тоглоом: алхмын үлдсэн хэсэг (дүгнэлт, асуулт) эсвэл «Дараах»
        if (gpDone(s)) {
          otNav();
          if (s.type === 'grammar') {
            otLater(function () {
              if (!gpLive(s, my)) return;
              if (otOn() && !otStepOff(s)) { var c = otStack(false); if (c) { otFocus(c, false); return; } otCheck(); }
              else { var f = root.querySelector('#l2rest-' + s.id + ' .l2-item[data-open] button:not([disabled]), #l2rest-' + s.id + ' .l2-explain'); if (f) { if (!f.matches('button')) f.setAttribute('tabindex', '-1'); v3Focus(f); } }
            }, 1600, true);
          } else otLater(function () { if (gpLive(s, my)) otCheck(); }, 400, true);
          return;
        }
      }
      var nb = doc.querySelector('.gp-nextp'); if (nb && otKbd) v3Focus(nb);
      if (!otAuto() || k >= gs.length - 1) return;
      var sec = Math.max(3, Math.ceil(plain(g.done || '').length * 0.045) + 2) * (V3RM ? 2 : 1) * (otKbd ? 2 : 1), tok = (x.cdTok = (x.cdTok || 0) + 1);
      x.cd = sec;
      var tick = function () {
        if (!gpLive(s, my) || x.cdTok !== tok || x.p !== k) return;
        var b = doc.querySelector('.gp-nextp');
        if (x.cd <= 0) { x.cd = 0; return gpGo(s, k + 1); }
        if (b) b.innerHTML = gpNextLab(x);
        x.cd--; otLater(tick, 1000, true);
      };
      otLater(tick, 300, true);
    }
    function gpGo(s, k) {
      var x = gpSt(s), gs = gpGames(s); if (k < 0 || k >= gs.length) return;
      gpStopCd(x); player.stop();
      x.p = k; x.top = Math.max(x.top, k);
      var g = gs[k];
      if (x.fin[k] && gpOver(g, x.g[k]) && g.kind !== 'toggle') x.g[k] = gpInit(g);   // дахин тоглох: тойргийг эхнээс (дууссан тэмдэг, оноо — эхнийх хэвээр)
      var anim = !x.seen[k]; save();
      gpDraw(s, null, anim);
      var st = doc.getElementById('gp-st-' + s.id);
      if (st) { try { st.scrollIntoView({ block: 'start', behavior: V3RM ? 'auto' : 'smooth' }); } catch (e) {} v3Focus(st.querySelector('button:not([disabled])')); }
      announce(plain(g.kick || '') + '. ' + plain(String(g.lead || '').replace(/\|/g, ' ')) + ' ' + plain(g.task || '').replace(/^👇\s*/, ''));
      otNav();
    }
    // Тойрог дуусгах (зөв хариулт → клип → дараагийнх). Алхмаас гарч ирсэн бол gpFix засна.
    function gpAdvance(s, k, st, g, ms, sel) {
      var my = OTT, x = gpSt(s);
      otLater(function () {
        if (!gpLive(s, my) || x.p !== k) return;
        st.r++; st.ok = 0; st.pick = ''; st.miss = 0; save();
        if (st.r < gpRounds(g).length) { gpDraw(s, sel); if (g.kind === 'length') gpQuizPlay(s, g, st, 300); } else gpFinish(s, k);
      }, ms, true);
    }
    function gpFix(s) {
      var x = gpSt(s);
      x.cd = 0; x.cdTok = (x.cdTok || 0) + 1;
      gpGames(s).forEach(function (g, k) {
        var st = x.g[k], n = gpRounds(g).length;
        if (g.kind === 'toggle') { if (Object.keys(st.found).length >= (g.cells || []).length) x.fin[k] = 1; return; }
        if (st.quiz === -1) st.quiz = 1;
        if (st.ok) { st.r++; st.ok = 0; st.pick = ''; st.miss = 0; }
        if (st.r >= n) { st.r = n; x.fin[k] = 1; }
      });
      x.fin.forEach(function (v, k) { if (v) x.top = Math.max(x.top, Math.min(k + 1, gpGames(s).length - 1)); });
    }
    function gpStart(s) {
      gpFix(s);
      var x = gpSt(s), my = OTT, g0 = gpGames(s)[x.p];
      if (gpDone(s) && s.type === 'grammar') { if (doc.getElementById('gp-st-' + s.id)) gpDraw(s, null, false); return false; }   // энгийн журам: асуултууд
      if (doc.getElementById('gp-st-' + s.id)) gpDraw(s, null, !x.seen[x.p]);
      var st = doc.getElementById('gp-st-' + s.id); if (st) v3Focus(st.querySelector('button:not([disabled])'));
      if (g0 && g0.kind === 'toggle' && !(s.explain && s.explain.length) && !x.g[x.p].modeled && otGestured()) otLater(function () { var a = x.g[x.p]; if (gpLive(s, my) && !a.modeled) { a.modeled = 1; gpClip(g0, gpCell(g0, a)); } }, V3RM ? 600 : 1500, true);
      otNav();
      return true;
    }
    // toggle
    function gpToggle(s, near, many) {
      var x = gpSt(s), k = x.p, g = gpGames(s)[k], a = x.g[k]; if (!g || g.kind !== 'toggle') return;
      gpStopCd(x); a.modeled = 1;
      if (near != null) a.near = near ? 1 : 0;
      if (many != null) a.many = many ? 1 : 0;
      var c = gpCell(g, a), isNew = c.w && !a.found[c.w];
      if (isNew) { a.found[c.w] = 1; save(); }
      gpDraw(s, '[data-a="' + (near != null ? 'gp-pos' : 'gp-num') + '"][aria-pressed="true"]');
      gpClip(g, c); announce(plain(c.say || c.w || '') + ' — ' + plain(c.cap || ''));
      if (isNew && Object.keys(a.found).length > 1) v3Tick(true);
      if (Object.keys(a.found).length >= (g.cells || []).length && !x.fin[k] && !a.pend) { a.pend = 1; var my = OTT; otLater(function () { a.pend = 0; if (gpLive(s, my) && x.p === k) gpFinish(s, k); }, 500, false); }
    }
    ACT['gp-pos'] = function (b) { var s = gpCur(); if (s) gpToggle(s, b.getAttribute('data-v') === '1', null); };
    ACT['gp-num'] = function (b) { var s = gpCur(); if (s) gpToggle(s, null, b.getAttribute('data-v') === '1'); };
    ACT['gp-hear'] = function () { var s = gpCur(); if (!s) return; var x = gpSt(s), g = gpGames(s)[x.p]; if (g && g.kind === 'toggle') gpClip(g, gpCell(g, x.g[x.p])); };
    // choose
    ACT['gp-b'] = function (b) {
      var s = gpCur(); if (!s) return;
      var x = gpSt(s), k = x.p, g = gpGames(s)[k], st = x.g[k]; if (!g || g.kind !== 'choose') return;
      var r = gpRounds(g)[st.r], v = b.getAttribute('data-v'); if (!r || st.ok) return;
      gpStopCd(x);
      var ok = v === r.a, first = !st.miss;
      gpStat(s, s.id + '.gp.' + k + '.' + st.r, ok && first, g); v3Tick(ok);
      if (ok) {
        st.ok = 1; st.pick = v; st.n++; if (first) st.m++; save();
        gpDraw(s, null); announce(plain(gpOkText(g, r)));
        gpClip(g, r);
        gpAdvance(s, k, st, g, 1500, '[data-a="gp-b"]');
      } else {
        st.pick = v; st.miss++; save(); gpDraw(s, '[data-a="gp-b"][data-v="' + v.replace(/"/g, '') + '"]');
        v3Shake(doc.querySelector('#gp-st-' + s.id + ' .pl-gap')); announce(plain(gpHint(g, r)));
      }
    };
    // plural / залгах
    ACT['gp-s'] = function () {
      var s = gpCur(); if (!s) return;
      var x = gpSt(s), k = x.p, g = gpGames(s)[k], st = x.g[k]; if (!g || g.kind !== 'plural') return;
      var r = gpRounds(g)[st.r]; if (!r || st.ok) return;
      gpStopCd(x); st.ok = 1; save(); gpDraw(s, null); v3Tick(true); gpClip(g, r);
      announce(gpFull(g, r));
      gpAdvance(s, k, st, g, 1400, '[data-a="gp-s"]');
    };
    // length
    function gpQuizPlay(s, g, st, ms) {
      var w = (g.quiz || [])[st.r], my = OTT, bb = null, x = gpSt(s), k = x.p;
      (g.bars || []).forEach(function (b) { if (b.w === w) bb = b; });
      if (bb) otLater(function () { if (gpLive(s, my) && x.p === k) gpClip(g, bb); }, ms || 300, true);
    }
    ACT['gp-bar'] = function (b) {
      var s = gpCur(); if (!s) return;
      var x = gpSt(s), k = x.p, g = gpGames(s)[k], st = x.g[k]; if (!g || g.kind !== 'length') return;
      var j = Number(b.getAttribute('data-j')), bb = (g.bars || [])[j], my = OTT; if (!bb) return;
      gpStopCd(x); st.heard[bb.w] = 1; save(); gpClip(g, bb);
      var el = doc.getElementById('gp-bar-' + s.id + '-' + j);
      if (el) { if (V3RM) el.style.width = bb.len + '%'; else { el.style.transition = 'none'; el.style.width = '0'; void el.offsetWidth; el.style.transition = ''; el.style.width = bb.len + '%'; } }
      if (!st.quiz && (g.bars || []).every(function (q) { return st.heard[q.w]; })) {
        st.quiz = -1;
        otLater(function () { if (!gpLive(s, my) || x.p !== k) return; st.quiz = 1; save(); gpDraw(s, '[data-a="gp-q"]'); announce(plain(g.quizTask || '')); gpQuizPlay(s, g, st, 200); }, 1300, true);
      }
    };
    ACT['gp-replay'] = function () { var s = gpCur(); if (!s) return; var x = gpSt(s), g = gpGames(s)[x.p]; gpStopCd(x); if (g && g.kind === 'length') gpQuizPlay(s, g, x.g[x.p], 0); };
    ACT['gp-q'] = function (b) {
      var s = gpCur(); if (!s) return;
      var x = gpSt(s), k = x.p, g = gpGames(s)[k], st = x.g[k]; if (!g || g.kind !== 'length') return;
      var w = (g.quiz || [])[st.r], v = b.getAttribute('data-v'); if (!w || st.ok) return;
      gpStopCd(x);
      var ok = v === w, first = !st.miss; gpStat(s, s.id + '.gp.' + k + '.' + st.r, ok && first, g); v3Tick(ok);
      if (ok) { st.ok = 1; st.pick = v; st.n++; if (first) st.m++; save(); gpDraw(s, null); announce(w); gpAdvance(s, k, st, g, 1100, '[data-a="gp-q"]'); }
      else { st.pick = v; st.miss++; save(); gpDraw(s, '[data-a="gp-q"][data-v="' + v + '"]'); v3Shake(doc.querySelector('#gp-st-' + s.id + ' [data-a="gp-q"][data-v="' + v + '"]')); announce(plain(g.wrong || '')); gpQuizPlay(s, g, st, 600); }
    };
    ACT['gp-next'] = function () { var s = gpCur(); if (s) gpGo(s, gpSt(s).p + 1); };
    ACT['gp-go'] = function (b) { var s = gpCur(); if (s) gpGo(s, Number(b.getAttribute('data-k')) || 0); };

    var v3OldPlay = STEP.play, v3OldGrammar = STEP.grammar, v3OldRead = STEP.read;
    STEP.play = function (s) { return gpUse(s) ? gpHtml(s) + itemsHtml(s.items, s.id + '.i') : v3OldPlay ? v3OldPlay(s) : ''; };
    STEP.grammar = function (s) {
      if (!gpUse(s)) return v3OldGrammar(s);
      S(s.id).slAll = 1;   // тоглоом нь тайлбар: дүгнэлтийг слайд биш, бичвэрээр (тоглоомын дараа)
      return v3OldGrammar(s) + '<h3 class="gp-sumh">Ойлгосноо тоглож шалгаарай</h3>' + gpHtml(s);   /* honest_end_patch: тайлбар эхэнд */
    };

    /* ---------------------------------------------------------------- 2. mcq style */
    function v3Pfx(key) { return key.replace(/\.\d+$/, ''); }
    function v3Idx(key) { return Number((/\.(\d+)$/.exec(key) || [])[1]) || 0; }
    function v3Sibs(key) {   // нэг хэсгийн өмнөх асуултууд (энэ асуулт хүртэл), дарааллаар
      var p = v3Pfx(key), n = v3Idx(key), out = [];
      for (var j = 0; j <= n; j++) { var k = p + '.' + j; if (R.items[k]) out.push({ k: k, it: R.items[k], s: S(k) }); }
      return out;
    }
    function v3OptIdx(s, v) { return s.opts.indexOf(v); }
    function v3Listen(it, label) {   // англи бичвэрийг товчны нэрэнд оруулахгүй (сонсох даалгавар)
      return '<button type="button" class="l2-play v3-listen" data-a="play" data-p="' + reg(pobj({ aid: it.aid, say: it.say, en: '' }, it.who)) + '" aria-label="' + esc(label || T.listen) + '"><span aria-hidden="true">▶</span> ' + esc(label || T.listen) + '</button>';
    }
    function v3OptBtn(it, key, s, o, cls, inner) {
      var i = v3OptIdx(s, o), st = s.done ? (o === it.a ? ' right' : s.wrong.indexOf(o) >= 0 ? ' wrong' : ' dim') : (s.wrong.indexOf(o) >= 0 ? ' wrong' : '');
      return '<button type="button" class="l2-opt ' + cls + st + '" data-a="pick" data-k="' + esc(key) + '" data-o="' + i + '"' + (s.done || s.wrong.indexOf(o) >= 0 ? ' disabled' : '') + '>' + inner + '</button>';
    }
    var V3_STYLE = {
      timeline: function (it, key, s) {
        if (!v3TlStops(key, it)) return v3TlEvents(it, key, s);
        var sib = v3Sibs(key), tags = {};
        sib.forEach(function (x, j) { if (x.s.done) { (tags[x.it.a] = tags[x.it.a] || []).push(j + 1); } });
        var h = (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + (it.say ? v3Listen(it) : '');
        h += '<div class="v3-tl"><ol class="l2-opts v3-tl-line" role="group" aria-label="Цагийн шугам: эртнээс одоо хүртэл">' + it.opts.map(function (o) {
          var tg = tags[o] || [];
          return '<li>' + v3OptBtn(it, key, s, o, 'v3-stop', '<span class="v3-dot" aria-hidden="true">' + (tg.length ? '✓' : '') + '</span><span lang="en" class="v3-stl">' + esc(o) + '</span>' +
            (tg.length ? '<span class="v3-tag">' + tg.map(function (n) { return n + '-р'; }).join(', ') + ' өгүүлбэр</span>' : '')) + '</li>';
        }).join('') + '<li class="v3-now" aria-hidden="true"><span class="v3-dot">📍</span><span class="v3-stl">Одоо</span></li></ol></div>';
        if (s.done && it.say) h += '<p class="v3-said" lang="en">' + esc(it.say) + '</p>';
        return h + fb(s, it);
      },
      chat: function (it, key, s) {
        var who = who2(it.who) || it.who || '', show = s.done || s.showT;
        var h = '<div class="v3-chat" role="group" aria-label="' + esc('Зурвас' + (who ? ': ' + who : '')) + '">' +
          '<div class="v3-msg them"><span class="v3-av" aria-hidden="true">' + esc(String(who || '?').charAt(0)) + '</span><div class="v3-bub">' + (who ? '<b class="v3-who">' + esc(who) + '</b>' : '') +
          (show ? '<span lang="en">' + esc(it.say) + '</span>' : '<span class="v3-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="l2-sr">Дуут зурвас</span>') +
          '<span class="v3-bubbtn">' + v3Listen(it, 'Сонсох') + (show ? '' : '<button type="button" class="l2-link" data-a="v3-showt" data-k="' + esc(key) + '">Бичвэрийг харах</button>') + '</span></div></div>' +
          (s.done ? '<div class="v3-msg me"><div class="v3-bub" lang="en">' + esc(it.a) + '</div></div>' : '') + '</div>';
        if (it.q) h += '<p class="v3-situ"><span aria-hidden="true">💭</span> ' + fmt(it.q) + '</p>';
        if (!s.done) h += '<p class="v3-ask">Юу гэж хариулах вэ? Доорх хариултаас зөвийг нь сонгоорой.</p>';   // fix14 (эзэн 17:07 «асуултад хариулж зөвийг сонго гэсэн заавар алга»)
        if (!s.opts) s.opts = U.seedShuffle(it.opts, key + '|' + it.a);
        h += '<div class="l2-opts v3-replies" role="group" aria-label="Хариултууд">' + s.opts.map(function (o) { return v3OptBtn(it, key, s, o, 'v3-reply', '<span lang="en">' + esc(o) + '</span>'); }).join('') + '</div>';
        return h + fb(s, it);
      },
      fixit: function (it, key, s) {
        var m = /^([\s\S]*?)\*\*([^*]+)\*\*\s*$/.exec(String(it.q || ''));
        if (!m) return null;
        var lab = m[1].trim(), sent = m[2].trim(), toks = sent.split(/\s+/), fix = v3FixOf(it, sent);
        var h = '<div class="v3-fx">' + (lab ? '<p class="v3-fxlab">' + fmt(lab) + '</p>' : '') + '<div class="v3-msg them"><div class="v3-bub v3-fxbub">';
        if (!s.done) {
          h += '<div class="l2-opts v3-fxw" role="group" aria-label="Зурвасын үгс: буруу үгийг дараарай" lang="en">' + toks.map(function (t) {
            var c = v3Clean(t), bad = s.wrong.indexOf(c) >= 0;
            return '<button type="button" class="v3-wd' + (bad ? ' wrong' : '') + '" data-a="v3-word" data-k="' + esc(key) + '" data-v="' + esc(c) + '"' + (bad ? ' disabled' : '') + '>' + esc(t) + '</button>';
          }).join(' ') + '</div>';
        } else {
          var apos = v3APos(it, toks);
          h += '<p class="v3-fxdone" lang="en">' + toks.map(function (t, j) {
            var c = v3Clean(t);
            if (apos[j]) return '<s class="v3-del">' + esc(t) + '</s>';
            if (c !== it.a) return esc(t);
            var rep = fix && fix.word ? '<ins class="v3-ins">' + esc(t.replace(c, fix.word)) + '</ins>' : '';
            return '<s class="v3-del">' + esc(t) + '</s>' + (rep ? ' ' + rep : '');
          }).join(' ') + '</p>';
        }
        h += '</div></div>';
        if (s.done && fix && fix.sent) h += '<div class="v3-msg me"><div class="v3-bub" lang="en"><span aria-hidden="true">✓ </span>' + esc(fix.sent) + '</div></div>';
        return h + '</div>' + fb(s, it);
      },
      sort: function (it, key, s) {
        var sib = v3Sibs(key), got = {};
        sib.forEach(function (x) { if (x.s.done && x.it.say) (got[x.it.a] = got[x.it.a] || []).push({ w: x.it.say, now: x.k === key }); });
        var h = (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + '<div class="v3-sorthead">' + v3Listen(it) + '<span class="v3-n">' + (v3Idx(key) + 1) + '</span></div>';
        if (!s.opts) s.opts = it.opts.slice();
        h += '<div class="l2-opts v3-bins" role="group" aria-label="Сагс">' + it.opts.map(function (o) {
          var ws = got[o] || [];
          return v3OptBtn(it, key, s, o, 'v3-bin', '<span class="v3-binl">' + fmt(o) + '</span><span class="v3-binw" lang="en">' +
            ws.map(function (w) { return '<span class="v3-chip' + (w.now ? ' now' : '') + '">' + esc(w.w) + '</span>'; }).join('') + '</span>' +
            '<span class="l2-sr">' + ws.length + ' үг</span>');
        }).join('') + '</div>';
        return h + fb(s, it);
      }
    };
    function v3Clean(t) { return String(t).replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ''); }
    // Засвар: `why` дотроос буруу үгийн байрыг хөршүүдээр нь тааруулж орлох үгийг олно (тод бичсэн бүтэн өгүүлбэр, эсвэл «…: I wasn't tired.»).
    // Олдохгүй бол зөвхөн буруу үгийг зураасаар дарж, тайлбар (why) засварыг хэлнэ.
    function v3Toks(s) {   // монгол үг «#» болж үлдэнэ: англи үгсийн хөрш нь жинхэнэ хөрш байна
      return String(s || '').replace(/\*\*/g, ' ').replace(/…/g, ' … ').split(/\s+/).filter(Boolean).map(function (x) { var c = v3Clean(x); return /^[A-Za-z][A-Za-z']*$/.test(c) ? c : '#'; });
    }
    function v3APos(it, toks) {   // fix15: олон үгтэй хариултын байрлал
      var A = String(it.a || '').trim().split(/\s+/).map(v3Clean), C = toks.map(v3Clean), r = {};
      if (A.length < 2) return r;
      for (var i = 0; i + A.length <= C.length; i++) { var ok = true; for (var j = 0; j < A.length; j++) if (C[i + j] !== A[j]) { ok = false; break; } if (ok) { for (j = 0; j < A.length; j++) r[i + j] = 1; return r; } }
      return r;
    }
    function v3FixOf(it, sent) {
      var O = sent.split(/\s+/), oc = O.map(function (x) { return v3Clean(x).toLowerCase(); }), w = oc.indexOf(String(it.a).toLowerCase());
      if (w < 0) return null;
      var Wt = v3Toks(it.why), wl = Wt.map(function (x) { return x.toLowerCase(); }), best = -1, bs = 0;
      for (var p = 0; p < Wt.length; p++) {
        if (Wt[p] === '#' || Wt[p] === v3Clean(O[w])) continue;
        if ((wl[p] === oc[w + 1] && wl[p + 1] !== oc[w]) || (wl[p] === oc[w - 1] && wl[p - 1] !== oc[w])) continue;   // хөршийн үг: зөвхөн жинхэнэ сэлгэлт
        var sc = 0, d;
        for (d = 1; d <= 2; d++) { if (w - d >= 0 && p - d >= 0 && oc[w - d] === wl[p - d]) sc += 3 - d; else break; }
        for (d = 1; d <= 2; d++) { if (w + d < oc.length && p + d < wl.length && oc[w + d] === wl[p + d]) sc += 3 - d; else break; }
        if (sc > bs) { bs = sc; best = p; }
      }
      if (best < 0 || bs < 1) return null;
      var word = Wt[best], wlw = word.toLowerCase(), cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
      if (wlw === oc[w + 1] || wlw === oc[w - 1]) {   // дараалал буруу (Where you were…?): хоёр үгийг сольж харуулна
        var k = wlw === oc[w + 1] ? w + 1 : w - 1, Q = O.slice(), x = v3Clean(O[w]), y = v3Clean(O[k]);
        Q[w] = O[w].replace(x, y); Q[k] = O[k].replace(y, x);
        return { sent: cap(Q.join(' ')), word: '' };
      }
      return { sent: cap(O.map(function (x, j) { return j === w ? x.replace(v3Clean(x), word) : x; }).join(' ')), word: word };
    }
    var v3OldMcq = ITEM.mcq;
    ITEM.mcq = function (it, key, s) {
      var f = it.style && V3_STYLE[it.style];
      if (!f || R.exam || R.kind !== 'lesson' || !it.opts || !it.opts.length) return v3OldMcq(it, key, s);
      s._k = key;
      if (!s.opts) s.opts = U.seedShuffle(it.opts, key + '|' + it.a);
      var h = f(it, key, s);
      return h == null ? v3OldMcq(it, key, s) : '<div class="v3-' + esc(it.style) + 'w">' + h + '</div>';
    };
    ACT['v3-word'] = function (b) {
      var key = b.getAttribute('data-k'), it = R.items[key], s = S(key); if (!it || s.done) return;
      var v = b.getAttribute('data-v'), ok = v === it.a || (/\s/.test(String(it.a || '').trim()) && String(it.a).trim().split(/\s+/).map(v3Clean).indexOf(v) >= 0);
      if (ok) { s.ok = true; s.done = true; }
      else { if (s.wrong.indexOf(v) < 0) s.wrong.push(v); s.tries++; if (s.tries >= maxTries()) { s.reveal = true; s.done = true; } }
      v3Tick(ok);
      if (s.done) afterAnswer(key);
      else { if (R.onAnswer) R.onAnswer(key, it, s); refresh(key, '[data-a="v3-word"]:not([disabled])'); v3Shake(doc.querySelector('#l2i-' + key.replace(/\./g, '\\.') + ' .v3-fxbub')); }
    };
    ACT['v3-showt'] = function (b) { var key = b.getAttribute('data-k'); S(key).showT = 1; refresh(key, '.v3-replies .l2-opt:not([disabled])'); };
    // Сонголтын товч (pick) дээрх дуу, хөдөлгөөн: хуучин pick-ийг орлохгүй, зөвхөн нэмнэ
    var v3OldPick = ACT.pick;
    ACT.pick = function (b) {
      var key = b.getAttribute('data-k'), it = R.items[key], s = S(key), was = s.tries, styled = it && it.style && V3_STYLE[it.style] && !R.exam;
      var s0 = S(key); if (styled && it.style === 'game' && !s0.done && s0.t0 && s0.opts && s0.opts[Number(b.getAttribute('data-o'))] === it.a) s0.secs = Math.max(1, Math.round((Date.now() - s0.t0) / 1000));
      v3OldPick(b);
      if (!styled) return;
      var s2 = S(key); v3Tick(!!s2.ok);
      if (!s2.ok && s2.tries > was) v3Shake(doc.querySelector('#l2i-' + key.replace(/\./g, '\\.') + ' .l2-opts'));
    };

    /* ---- хэсгийн дүнгийн мөр (хэлбэртэй асуулттай хэсэг дуусахад) ---- */
    function v3PartScored(p) { return (p.items || []).some(function (it) { return it.k === 'mcq' && it.style && (V3_STYLE[it.style] || it.style === 'pair' || it.style === 'tags'); }) || !!(p.game && (p.game.motto || p.game.gain)); }
    function v3PartSum(pk) {
      var n = 0, m = 0, open = 0;
      for (var j = 0; R.items[pk + '.' + j]; j++) {
        var it = R.items[pk + '.' + j], st = S(pk + '.' + j); if (it.k === 'say') continue;
        n++; if (!resolved(it, st)) open++; else if (firstTry(it, st)) m++;
      }
      if (!n || open) return '';
      return '✅ Хэсэг дууслаа: ' + n + ' асуултаас ' + m + ' нь эхний оролдлогоор зөв.' + (m === n ? ' Гайхалтай!' : ' Алдсан асуултаа дахин уншаарай. Өдрийн давтлага танд туслана.');
    }
    var v3OldParts = partsHtml;
    partsHtml = function (parts, key) {
      if (R.exam || R.kind !== 'lesson') return v3OldParts(parts, key);
      return (parts || []).map(function (p, j) {
        var pk = key + '.' + j, sum = v3PartScored(p), gm = p.game || p.play;
        (R.v3parts = R.v3parts || {})[pk] = p;
        return '<div class="l2-part">' + (gm && (gm.motto || gm.gain) ? '<p class="gp-cta"><b>🎮 ' + fmt(gm.motto || 'Тоглож байгаад суралцъя') + '</b>' + (gm.gain ? '<span>' + fmt(gm.gain) + '</span>' : '') + '</p>' : '') +
          (p.instr ? '<p class="l2-pinstr">' + fmt(p.instr) + '</p>' : '') +
          (p.img && p.style !== 'find' && img(p.img, true) ? '<figure class="l2-fig">' + img(p.img, true) + '</figure>' : '') +   // хэсгийн зураг (review/images_log.md); find өөрөө зурна
          itemsHtml(p.items, pk) +
          (sum ? '<p class="v3-psum" id="v3ps-' + esc(pk) + '" data-pk="' + esc(pk) + '">' + esc(v3PartSum(pk)) + '</p>' : '') + '</div>';
      }).join('');
    };
    function v3SumUpd(key) {
      var pk = v3Pfx(key || ''), el = pk && doc.getElementById('v3ps-' + pk); if (!el) return;
      var t = v3PartSum(pk); if (t && el.textContent !== t) { el.textContent = t; el.classList.add('on'); setTimeout(function () { announce(t); }, 900); }
    }
    var v3OldRefresh = refresh;
    refresh = function (key, focusSel) { v3OldRefresh(key, focusSel); v3SumUpd(key); };

    /* ---------------------------------------------------------------- 3. read style strip */
    var V3_PH = [[/clean/i, '🧹'], [/shop|shoes|bought/i, '🛍️'], [/buuz|dinner|cook/i, '🥟'], [/music|listen/i, '🎧'], [/coffee|tea/i, '☕'], [/football|park/i, '⚽'],
      [/photo/i, '📷'], [/\bTV\b|watch/i, '📺'], [/cinema|film/i, '🎬'], [/visit|home|flat/i, '🏠'], [/got up|morning/i, '⏰']];
    function v3Ph(t) { var e = '🖼️'; for (var i = 0; i < V3_PH.length; i++) if (V3_PH[i][0].test(t.en || '')) { e = V3_PH[i][1]; break; } return e; }
    function v3Strip(s) { return s && s.type === 'read' && s.style === 'strip' && (s.texts || []).length > 0 && R && !R.exam && R.kind === 'lesson'; }
    function stHeard(s) { var o = S(s.id); return o.sh || (o.sh = {}); }
    function stSumText(s) {
      var n = (s.texts || []).length, h = Object.keys(stHeard(s)).length;
      return h >= n ? '✅ Бүх зургийг сонслоо (' + n + ' / ' + n + '). Одоо асуултад хариулаарай.' : '🎧 Сонссон зураг: ' + h + ' / ' + n;
    }
    STEP.read = function (s) {
      if (!v3Strip(s)) return v3OldRead(s);
      var hd = stHeard(s), seq = s.texts.map(function (t) { return { o: pobj(t, t.who) }; });
      R.seqs[s.id + '.strip'] = seq;
      var h = (s.scene ? '<p class="l2-scene">' + fmt(s.scene) + '</p>' : '') +
        '<div class="v3-stripbar"><button type="button" class="l2-primary" data-a="v3-stripall"><span aria-hidden="true">▶</span> Бүгдийг сонсох</button></div>' +
        '<ol class="v3-strip" aria-label="Зурган өгүүллэг">' + s.texts.map(function (t, j) {
          var im = t.img ? img(t.img) : '';
          return '<li class="v3-panel' + (hd[j] ? ' heard' : '') + '" id="v3p-' + esc(s.id) + '-' + j + '">' +
            '<button type="button" class="v3-pbtn" data-a="v3-panel" data-j="' + j + '" aria-label="' + esc((j + 1) + '-р зураг. Сонсох' + (hd[j] ? ', сонссон' : '')) + '">' +
            '<span class="v3-pic"><span class="v3-ph" aria-hidden="true">' + v3Ph(t) + '</span>' + im + '</span>' +
            '<span class="v3-pno" aria-hidden="true">' + (j + 1) + '</span><span class="v3-pok" aria-hidden="true">' + (hd[j] ? '✓' : '▶') + '</span></button>' +
            '<p class="v3-cap" lang="en">' + esc(t.en) + '</p>' +
            (t.mn ? '<details class="l2-mean"><summary>' + T.meaning + '</summary><p>' + fmt(t.mn) + '</p></details>' : '') + '</li>';
        }).join('') + '</ol>' +
        '<p class="v3-psum on" id="v3-ssum-' + esc(s.id) + '">' + esc(stSumText(s)) + '</p>';
      if (s.glossary && s.glossary.length) h += '<h3>Шинэ үг</h3><div class="l2-lines">' + s.glossary.map(function (g) { return lineRow(g, null); }).join('') + '</div>';
      return h + itemsHtml(s.items, s.id + '.i');
    };
    function stMark(s, j, on) {
      var li = doc.getElementById('v3p-' + s.id + '-' + j); if (!li) return;
      li.classList.toggle('playing', !!on);
      if (on) { stHeard(s)[j] = 1; save(); li.classList.add('heard'); var ok = li.querySelector('.v3-pok'); if (ok) ok.textContent = '✓';
        var b = li.querySelector('.v3-pbtn'); if (b) b.setAttribute('aria-label', (j + 1) + '-р зураг. Сонсох, сонссон');
        try { li.scrollIntoView({ block: 'nearest', behavior: V3RM ? 'auto' : 'smooth' }); } catch (e) {} }
      var sm = doc.getElementById('v3-ssum-' + s.id); if (sm) { var t = stSumText(s); if (sm.textContent !== t) { sm.textContent = t; if (Object.keys(stHeard(s)).length >= s.texts.length) announce(t); } }
    }
    function stCur() { var s = R && R.steps && R.steps[R.i]; return v3Strip(s) ? s : null; }
    function stAllDone(s) {
      if (Object.keys(stHeard(s)).length < s.texts.length) return;
      var my = OTT;
      otLater(function () { if (!gpLive(s, my)) return; if (otOn() && !otStepOff(s)) { var c = otStack(false); if (c) otFocus(c, false); else otCheck(); } else { var f = root.querySelector('.l2-item[data-open] button:not([disabled])'); if (f) v3Focus(f); } }, 900, true);
    }
    ACT['v3-panel'] = function (b) {
      var s = stCur(); if (!s) return;
      var j = Number(b.getAttribute('data-j')), t = s.texts[j]; if (!t) return;
      Array.prototype.forEach.call(doc.querySelectorAll('.v3-panel.playing'), function (x) { x.classList.remove('playing'); });
      stMark(s, j, true); announce((j + 1) + '-р зураг');
      player.play(pobj(t, t.who), function () { stMark(s, j, false); stAllDone(s); });
    };
    ACT['v3-stripall'] = function () {
      var s = stCur(); if (!s) return;
      var prev = -1;
      player.seq(R.seqs[s.id + '.strip'] || [], function (k) { if (prev >= 0) stMark(s, prev, false); prev = k; if (k >= 0) stMark(s, k, true); }, function () { stAllDone(s); });
    };



    /* timeline: сонголт бүх асуултад ижил (цаг хугацааны цэгүүд, 8А) → шугам дээрх цэг; асуулт бүр өөр сонголттой (үйл явдал, 11А ярианы
       асуулт) → энгийн сонголт + хариулт бүр шугам дээр дарааллаараа нэмэгдэнэ (`when`: цэгийн шошго, байхгүй бол дугаар) */
    function v3TlStops(key, it) {
      var p = v3Pfx(key), j, o = JSON.stringify(it.opts);
      for (j = 0; R.items[p + '.' + j]; j++) if (JSON.stringify(R.items[p + '.' + j].opts) !== o) return false;
      return true;
    }
    function v3TlEvents(it, key, s) {
      var p = v3Pfx(key), all = [], j;
      for (j = 0; R.items[p + '.' + j]; j++) all.push({ it: R.items[p + '.' + j], s: S(p + '.' + j), now: p + '.' + j === key });
      var h = '<ol class="v3-tlev" aria-label="Цагийн шугам">' + all.map(function (x, n) {
        var shown = x.s.done;
        return '<li class="' + (shown ? 'on' : '') + (x.now ? ' now' : '') + '"><span class="v3-dot" aria-hidden="true">' + (shown ? '✓' : n + 1) + '</span>' +
          '<span class="v3-evl">' + (x.it.when ? '<b>' + fmt(x.it.when) + '</b> ' : '') + (shown ? fmt(x.it.a) : '<span class="l2-mute">…</span>') + '</span></li>';
      }).join('') + '</ol>';
      h += (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + (it.say ? v3Listen(it) : '');
      h += '<div class="l2-opts" role="group">' + s.opts.map(function (o, i) { return v3OptBtn(it, key, s, o, '', '<span class="l2-n" aria-hidden="true">' + (i + 1) + '</span><span>' + fmt(o) + '</span>'); }).join('') + '</div>';
      return h + fb(s, it);
    }

    /* ---------------------------------------------------------------- 8. mcq `style: "game"` (M15, 11-р бүлэг): хугацаатай тойрог.
       Хэсгийн `game: {motto, gain, sec}` → уриа, «юу олох вэ» мөр; «▶ Тойрог эхлэх» дуу тоглуулж, `sec` секундийн тоолуур эхэлнэ
       (сонголт тэр үед идэвхжинэ). Хугацаа дуусвал зөв хариулт гарна (алдсанд тооцно). Тайван горимд (⏩ тайван) хугацаа ×1,5. */
    var V3T = {};
    function v3GameOf(key) { var pk = v3Pfx(key), pr = R.v3parts && R.v3parts[pk]; return (pr && pr.game) || {}; }
    function v3GSec(key) { return Math.round((Number(v3GameOf(key).sec) || 20) * (otMode() === 2 ? 1.5 : 1)); }
    V3_STYLE.game = function (it, key, s) {
      var sec = v3GSec(key), left = s.t0 && !s.done ? Math.max(0, sec - Math.floor((Date.now() - s.t0) / 1000)) : sec;
      var h = (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '');
      if (!s.t0 && !s.done) h += '<button type="button" class="l2-primary v3-gstart" data-a="v3-gstart" data-k="' + esc(key) + '"><span aria-hidden="true">▶</span> Тойрог эхлэх · ' + sec + ' секунд</button>';
      else h += '<div class="v3-grow">' + (it.say ? v3Listen(it, 'Дахин сонсох') : '') +
        (s.done ? (s.ok && s.secs != null ? '<span class="v3-gt ok">⏱ ' + s.secs + ' секундэд</span>' : s.timeout ? '<span class="v3-gt">⏰ Хугацаа дууслаа</span>' : '') :
          '<span class="v3-gt" id="v3gt-' + esc(key) + '" role="timer" aria-live="off">⏱ ' + left + '</span>') + '</div>' +
        (s.done ? '' : '<span class="v3-gbar" aria-hidden="true"><i id="v3gb-' + esc(key) + '" style="width:' + Math.round(100 * left / sec) + '%"></i></span>');
      h += '<div class="l2-opts v3-gopts" role="group">' + s.opts.map(function (o, i) {
        var b = v3OptBtn(it, key, s, o, '', '<span class="l2-n" aria-hidden="true">' + (i + 1) + '</span><span>' + fmt(o) + '</span>');
        return !s.t0 && !s.done ? b.replace('<button ', '<button disabled ') : b;
      }).join('') + '</div>';
      if (s.t0 && !s.done) setTimeout(function () { v3GTick(key); }, 0);
      return h + fb(s, it);
    };
    function v3GTick(key) {
      if (V3T[key]) return;
      var s = S(key), my = OTT;
      V3T[key] = setInterval(function () {
        var el = doc.getElementById('v3gt-' + key), bar = doc.getElementById('v3gb-' + key), sec = v3GSec(key);
        if (my !== OTT || !el || s.done) { clearInterval(V3T[key]); delete V3T[key]; return; }
        if (doc.hidden || (R && R.otPause) || !player.idle()) { s.t0 += 250; return; }   // нуугдсан, ⏸, дуу тоглож байхад тоолохгүй
        var left = Math.max(0, sec - Math.floor((Date.now() - s.t0) / 1000));
        el.textContent = '⏱ ' + left; if (bar) bar.style.width = Math.round(100 * left / sec) + '%';
        if (left <= 0) {
          clearInterval(V3T[key]); delete V3T[key];
          var it = R.items[key]; if (!it || s.done) return;
          s.tries = maxTries(); s.reveal = true; s.done = true; s.timeout = 1; v3Tick(false); afterAnswer(key);
        }
      }, 250);
    }
    ACT['v3-gstart'] = function (b) {
      var key = b.getAttribute('data-k'), it = R.items[key], s = S(key); if (!it || s.t0 || s.done) return;
      s.t0 = Date.now(); save();
      if (it.say) player.play(pobj({ aid: it.aid, say: it.say, en: '' }, it.who));
      refresh(key, '.v3-gopts .l2-opt:not([disabled])');
    };

    /* ---------------------------------------------------------------- 5. зураг сонгох (M3/M4): mcq `style: "pics"`, `style: "scene"`
       pics: сонголт бүр зураг (`pics: {сонголт: зургийн нэр}`), зураг байхгүй бол `emo: {сонголт: "👜"}` дүрс; `hideText` — бичвэргүй.
       scene: нэг зураг дээр (`scene`: нэр, `sceneEmo`: орлох дүрс) дарах цэгүүд (`spots: {сонголт: [x%, y%]}`); зураг байхгүй бол
       зөөлөн дэвсгэр дээр дүрстэй цэг. Хариулт хуучин `pick` журмаар. */
    function v3Pic(name, emo, big) {
      var im = name ? img(name, big) : '';
      return '<span class="v3-pic' + (big ? ' big' : '') + '"><span class="v3-ph" aria-hidden="true">' + esc(emo || (name ? '🖼️' : '')) + '</span>' + im + '</span>';
    }
    V3_STYLE.pics = function (it, key, s) {
      var pics = it.pics || {}, emo = it.emo || {};
      if (!it.opts.some(function (o) { return pics[o] || emo[o]; })) return null;
      var h = (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + (it.say ? v3Listen(it) : '');
      h += '<div class="l2-opts v3-pgrid" role="group" aria-label="Зургууд">' + s.opts.map(function (o) {
        return v3OptBtn(it, key, s, o, 'v3-ptile', v3Pic(pics[o], emo[o]) + (it.hideText && !s.done ? '<span class="l2-sr">' + esc(o) + '</span>' : '<span class="v3-ptxt">' + fmt(o) + '</span>'));
      }).join('') + '</div>';
      return h + fb(s, it);
    };
    V3_STYLE.scene = function (it, key, s) {
      var sp = it.spots || {}, emo = it.emo || {};
      var h = (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + (it.say ? v3Listen(it) : '');
      var placed = it.opts.every(function (o) { return sp[o] && sp[o].length === 2; });
      h += '<div class="v3-scene' + (placed ? '' : ' grid') + '">' + (it.scene ? '<span class="v3-sbg">' + v3Pic(it.scene, it.sceneEmo || '', true) + '</span>' : '') +
        '<div class="l2-opts v3-spots" role="group" aria-label="Зураг дээрх зүйлс">' + it.opts.map(function (o) {
          var p = sp[o], pos = placed ? ' style="left:' + Number(p[0]) + '%;top:' + Number(p[1]) + '%"' : '';
          return v3OptBtn(it, key, s, o, 'v3-spot', '<span class="v3-semo" aria-hidden="true">' + esc(emo[o] || '❓') + '</span><span class="' + (it.hideText && !s.done ? 'l2-sr' : 'v3-stxt') + '">' + fmt(o) + '</span>').replace('<button ', '<button' + pos + ' ');
        }).join('') + '</div></div>';
      return h + fb(s, it);
    };

    /* ---------------------------------------------------------------- 6. M2: ярианы видео / хөдөлгөөнт чат
       dialogue `video` файл lessons2/video/index.json-д байхгүй бол эвдэрсэн тоглуулагч харуулахгүй, яриаг хөдөлгөөнт чатаар үзүүлнэ
       (мөр бүр дуутайгаа хамт гарч ирнэ). `style: "chat"` бол үргэлж чатаар. */
    var V3VID = null;
    try { fetchJson(base + 'video/index.json', 8000).then(function (v) { V3VID = {}; (Array.isArray(v) ? v : v ? Object.keys(v) : []).forEach(function (n) { V3VID[String(n).replace(/\.mp4$/i, '')] = 1; }); }, function () { V3VID = {}; }); } catch (e) { V3VID = {}; }
    function v3VidOk(s) { var v = String(s.video || '').replace(/\.mp4$/i, ''); return !!v && (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/' || !!(V3VID && V3VID[v])); }
    var v3OldVideoHtml = otVideoHtml;
    otVideoHtml = function (s) { if (s && s.video && s.type !== 'video' && !v3VidOk(s)) return ''; return v3OldVideoHtml(s); };
    var v3OldDialogue = STEP.dialogue;
    STEP.dialogue = function (s) {
      var h = v3OldDialogue(s);
      if (R.exam || !(s.style === 'chat' || (s.video && !v3VidOk(s)))) return h;
      var side = {}, n = 0;
      (s.lines || []).forEach(function (l) { if (side[l.who] == null) side[l.who] = n++ % 2 ? 'b' : 'a'; });
      h = h.replace('<div class="l2-lines l2-dlg">', '<div class="l2-lines l2-dlg v3-dchat' + (V3RM ? '' : ' v3-anim') + '" id="v3dc-' + esc(s.id) + '">');
      (s.lines || []).forEach(function (l, i) {
        h = h.replace('<div id="l2ln-' + esc(s.id) + '-' + i + '">', '<div id="l2ln-' + esc(s.id) + '-' + i + '" class="v3-side-' + side[l.who] + '">');
      });
      return h;
    };


    /* ---------------------------------------------------------------- 7. дүнгийн алхмын хураангуй карт (`result.summary`: title + table; 9Б s7) */
    var v3OldResult = STEP.result;
    STEP.result = function (s) {
      var h = v3OldResult(s), sm = s && s.summary;
      if (!sm || R.exam || !(sm.table || sm.text)) return h;
      return h + '<section class="l2-card v3-sumc" aria-labelledby="v3sum-' + esc(s.id) + '"><h3 id="v3sum-' + esc(s.id) + '">' + fmt(sm.title || 'Хураангуй') + '</h3>' +
        (sm.text ? [].concat(sm.text).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') : '') + (sm.table ? tableHtml(sm.table) : '') + '</section>';
    };


    /* ---------------------------------------------------------------- 9. Давтлагын хичээл `review.weakFirst` (Д1, Д2; plan §9.7)
       Суралцагчийн алдсан сэдвийн алхам эхэнд: сэдэв бүрийн `from` хичээлүүдэд эхний оролдлогоор алдсан асуултын тоогоор (олон нь эхэнд),
       тэнцүү бол exam2.js-ийн одоогийн дараалал. Алдаа огт байхгүй бол юу ч өөрчлөхгүй. Шалгалтад тэнцээгүй үеийн сул сэдвийн
       багц (`extra.r.rvw`) хэвээр. */
    function v3Miss(lids) {
      var n = 0;
      (lids || []).forEach(function (lid) { var a = P.att && P.att[lid]; if (a && a.it) Object.keys(a.it).forEach(function (k) { var x = a.it[k]; if (x && x[0] === 0) n++; }); });
      return n;
    }
    function v3WeakOrder(L, steps) {
      var tp = (L.review || {}).topics || {}, miss = {}, any = false;
      Object.keys(tp).forEach(function (k) { miss[k] = v3Miss(tp[k].from); if (miss[k]) any = true; });
      if (!any) return null;
      var head = [], mid = [], tail = [];
      steps.forEach(function (s, j) { if (s.topic) mid.push({ s: s, j: j }); else (mid.length ? tail : head).push(s); });
      mid.sort(function (a, b) { return (miss[b.s.topic] || 0) - (miss[a.s.topic] || 0) || a.j - b.j; });
      var weak = Object.keys(miss).filter(function (k) { return miss[k]; }).sort(function (a, b) { return miss[b] - miss[a]; });
      return { steps: head.concat(mid.map(function (z) { return z.s; }), tail), weak: weak };
    }
    var v3OldStart = startLesson;
    startLesson = function (el, id, L, stepId, extra) {
      extra = extra || {};
      if (L && L.kind === 'review' && L.review && L.review.weakFirst && !(extra.r && extra.r.rvw)) {
        var w = v3WeakOrder(L, extra.steps || L.steps.slice());
        if (w) { extra = U.assign({}, extra, { steps: w.steps, r: U.assign({}, extra.r || {}, { v3weak: w.weak }) }); }
      }
      return v3OldStart(el, id, L, stepId, extra);
    };


    /* ---------------------------------------------------------------- 10. mcq `style: "find"` (10-р бүлэг: зурагнаас хүн, зүйл олох) ба
       алхмын `table` (task, exercise: бататгах хичээлийн дүрмийн сануулга). find: асуултын (эсвэл хэсгийн) `img` нь дэвсгэр зураг,
       сонголт бүр «👴 Өвөө» хэлбэртэй: эхний тэмдэг нь зураг байхгүй үеийн дүрс. `spots: {сонголт: [x%, y%]}` байвал зураг дээр байрлана. */
    function v3EmoSplit(o) { var m = /^([^A-Za-zА-Яа-яӨөҮүЁё0-9«(]+)\s+(.+)$/.exec(String(o)); return m ? [m[1].trim(), m[2]] : ['', String(o)]; }
    V3_STYLE.find = function (it, key, s) {
      var em = {}, nm = {}, part = R.v3parts && R.v3parts[v3Pfx(key)], im = it.img || (part && part.img);
      it.opts.forEach(function (o) { var x = v3EmoSplit(o); em[o] = x[0] || '❓'; nm[o] = x[1]; });
      var sp = it.spots || {}, placed = it.opts.every(function (o) { return sp[o] && sp[o].length === 2; });
      var h = (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + (it.say ? v3Listen(it) : '');
      h += '<div class="v3-scene v3-find' + (placed ? '' : ' grid') + '">' + (im ? '<span class="v3-sbg">' + v3Pic(im, '', true) + '</span>' : '') +
        '<div class="l2-opts v3-spots" role="group" aria-label="Зураг дээрх хүмүүс, зүйлс">' + s.opts.map(function (o) {
          var p = sp[o], pos = placed ? ' style="left:' + Number(p[0]) + '%;top:' + Number(p[1]) + '%"' : '';
          return v3OptBtn(it, key, s, o, 'v3-spot', '<span class="v3-semo" aria-hidden="true">' + esc(em[o]) + '</span><span class="v3-stxt">' + fmt(nm[o]) + '</span>').replace('<button ', '<button' + pos + ' ');
        }).join('') + '</div></div>';
      return h + fb(s, it);
    };
    var v3OldTask = STEP.task, v3OldExercise = STEP.exercise;
    STEP.task = function (s) {
      var h = v3OldTask(s);
      if (!s.table || R.exam) return h;
      var i = h.indexOf('</div>');   // даалгаврын картын дараа, асуултын өмнө
      return i < 0 ? h + tableHtml(s.table) : h.slice(0, i + 6) + tableHtml(s.table) + h.slice(i + 6);
    };
    STEP.exercise = function (s) { var h = v3OldExercise(s); return s.table && !R.exam ? tableHtml(s.table) + h : h; };

    /* ---------------------------------------------------------------- 4. §26 нэг даралтын дэгээ */
    var v3T7Start = t7Start, v3T7Complete = t7Complete, v3T7Primary = t7Primary;
    t7Start = function (s) {
      if (gpUse(s)) { var r = gpStart(s); if (r) return true; }
      else if (v3Strip(s) && Object.keys(stHeard(s)).length < s.texts.length) { otFocusSel('[data-a="v3-stripall"]'); return true; }
      return v3T7Start(s);
    };
    t7Complete = function (s) {
      if (gpUse(s)) { if (!gpDone(s)) return false; if (s.type === 'play') return !(otBody() && otBody().querySelector('.l2-item[data-open]')); return null; }
      return v3T7Complete(s);
    };
    t7Primary = function (s) {
      if (gpUse(s)) { if (!gpDone(s)) return false; return s.type === 'play' ? true : null; }
      return v3T7Primary(s);
    };
    function maxTries() { return R && (R.kind === 'test' || R.exam) ? 1 : 2; }   // 7 хоногийн шалгалтад нэг удаа хариулна
    /* =============== watch box: «Анхаар» — дүрмийн алхам бүрийн 2–3 түгээмэл алдаа (review/watch_box_patch.py) ===============
       Эх: review/watch_box_block.js, review/watch_box_block.css. Лог: review/watch_box_log.md. 2026-12-06.
       Өгөгдөл: алхмын `watch: [{bad, good, note?}]` — сургалтын А/Б хичээлийн `grammar` алхам, туршилтын 7А (u0_0) `play` «Дүрэм» алхам.
       Зөвхөн уншина (оноо, асуулт байхгүй). grammar: «Шалгах асуулт»-ын өмнө (слайдтай бол l2-rest дотор), play: тоглоомын доор.
       Зөв хэлбэрийг дарж сонсоно (хөтчийн дуу, data-a="tts"); буруу хэлбэрийг уншуулахгүй. Шалгалт (R.exam) → харуулахгүй. */
    function wbOn(s) { return !!(s && s.watch && s.watch.length && R && !R.exam); }
    function wbSay(t) { return String(t || '').replace(/([.?!])?\s*\/\s*/g, function (m, p) { return (p || '.') + ' '; }).replace(/([.?!])?\s*[—→]\s*/g, function (m, p) { return p ? p + ' ' : ', '; }); }
    function wbHtml(s) {
      if (!wbOn(s)) return '';
      var id = esc(s.id);
      return '<aside class="wb" id="wb-' + id + '" aria-labelledby="wb-h-' + id + '"><h3 class="wb-h" id="wb-h-' + id + '"><span aria-hidden="true">⚠️ </span>Анхаар</h3><ul class="wb-l">' +
        s.watch.map(function (w) {
          return '<li class="wb-i"><span class="wb-row"><span class="wb-bad"><span aria-hidden="true">✗ </span><span class="l2-sr">Буруу: </span><s lang="en">' + esc(w.bad) + '</s></span>' +
            '<span class="wb-arr" aria-hidden="true"> → </span><span class="wb-good"><span class="l2-sr">Зөв: </span>' +
            ttsBtn(wbSay(w.good), '<span aria-hidden="true">✓ </span><b>' + esc(w.good) + '</b>') + '</span></span>' + (w.note ? '<span class="wb-note">' + fmt(w.note) + '</span>' : '') + '</li>';
        }).join('') + '</ul></aside>';
    }
    var wbOldGrammar = STEP.grammar, wbOldPlay = STEP.play;
    STEP.grammar = function (s) {
      var h = wbOldGrammar(s), box = wbHtml(s); if (!box) return h;
      var k = h.lastIndexOf('<h3>Шалгах асуулт</h3>');
      if (k >= 0) return h.slice(0, k) + box + h.slice(k);
      var gk = h.indexOf('<h3 class="gp-sumh">'); if (gk >= 0) return h.slice(0, gk) + box + h.slice(gk);   /* honest_end_patch: «Анхаар» тоглоомын өмнө */
      if (h.indexOf('id="l2rest-') >= 0 && /<\/div>$/.test(h)) return h.slice(0, -6) + box + '</div>';   // слайдын дараа нээгдэх хэсгийн төгсгөлд
      return h + box;
    };
    if (wbOldPlay) STEP.play = function (s) { return wbOldPlay(s) + wbHtml(s); };
    // play алхам дуусч өөрөө шилжихийн өмнө: хайрцгийг харагдуулж, унших хугацаа нэмнэ (grammar-т хайрцаг асуултын өмнө тул хэрэггүй)
    if (typeof otDelay === 'function' && typeof otAdvance === 'function') {
      var wbOldDelay = otDelay, wbOldAdv = otAdvance;
      otDelay = function (s) {
        var d = wbOldDelay(s); if (!wbOn(s) || s.type !== 'play') return d;
        var n = 0; s.watch.forEach(function (w) { n += String(w.bad).length + String(w.good).length + plain(w.note || '').length; });
        return d + Math.round(Math.min(8000, 25 * n) * (typeof otPace === 'function' ? otPace() : 1));
      };
      otAdvance = function (s) {
        if (wbOn(s) && s.type === 'play') { var bx = doc.getElementById('wb-' + s.id); if (bx) { try { bx.scrollIntoView({ block: 'nearest', behavior: OTRM ? 'auto' : 'smooth' }); } catch (e) {} } }
        return wbOldAdv(s);
      };
    }
    /* =============== watch box end =============== */

    /* =============== honest_end_patch (2026-12-06): үнэн төгсгөл, хичээлийн санал (review/honest_end_patch.py) =============== */
    function hfResult(L, id) { return uxResult(L, id); }
    function uxResult(L, id) {   /* ux1: зөв / алдаатай / хариулаагүй, чадвар тус бүр, AI үнэлгээ, зөвлөмж */
      var c = L.result; if (!c) return '';
      var r0 = P.res && P.res[id], r = r0 && r0.a > 1 && r0.last && r0.last.sk ? r0.last : r0;
      if (L.kind === 'try') {   // 2027-01-02 эзэн «илүү хялбар»: туршилтын хичээлд богино дүн — хариулсан бол хувь, алдаа; хариулаагүй бол сурсан зүйл
        var tk = 0, tn = 0, tp = 0;
        if (r && r.sk) for (var ti = 0; ti < 4; ti++) { var tx = r.sk[ti] || [0, 0]; tk += tx[0]; tn += tx[1]; tp += (r.sp && r.sp[ti]) || 0; }
        var th = '<div class="l2-card hf-res ux-res">';
        if (tn && tn - tp > 0) { var tpc = Math.round(100 * tk / tn); th += '<h3>' + fmt(c.title || 'Таны дүн') + '</h3><div class="ux-ring" style="--p:' + tpc + '" role="img" aria-label="' + tpc + '%"><b>' + tpc + '%</b></div><p class="hf-score"><b>' + tn + ' асуултаас ' + tk + ' нь зөв.</b></p>' + uxMistakes(id); }
        else th += '<h3>Энэ хичээлээр та дараахыг сурлаа:</h3>';   // 2027-01-02 15:17 эзэн: өгүүлбэрийг гүйцээв
        var tpr = c.practised || [];
        if (tpr.length && !(tn && tn - tp > 0)) th += '<ul class="hf-list">' + tpr.map(function (t) { return '<li>' + fmt(t) + '</li>'; }).join('') + '</ul>';
        return th + '</div>';
      }
      var h = '<div class="l2-card hf-res ux-res"><h3>' + fmt(c.title || 'Таны дүн') + '</h3>';
      var NM = ['Сонсох', 'Шинэ үг', 'Дүрэм', 'Дуудлага (сонсож ялгах)'];
      if (!r || !r.sk) h += '<p>' + fmt(c.none || '') + '</p>';
      else {
        var ok = 0, n = 0, sp = 0, i, rows = '', low = null;
        for (i = 0; i < 4; i++) {
          var x = r.sk[i] || [0, 0], k = (r.sp && r.sp[i]) || 0; ok += x[0]; n += x[1]; sp += k;
          if (!x[1]) continue;
          var ans = x[1] - k, pct = ans ? Math.round(100 * x[0] / ans) : null;
          if (pct != null && pct < 80 && (!low || pct < low.p)) low = { i: i, p: pct };
          rows += '<li class="ux-sk"><span>' + ['🎧', '📖', '🧩', '🗣'][i] + ' ' + NM[i] + '</span><span class="ux-bar"><i style="width:' + (pct || 0) + '%"></i></span><b>' + (ans ? x[0] + '/' + ans + ' зөв' : 'Хариулаагүй') + (ans && k ? ' · ' + k + ' хариулаагүй' : '') + '</b></li>';   /* ux1: зөвхөн хариулсан асуултаар */
        }
        if (n) {
          var pc = Math.round(100 * ok / n);
          var none0 = n - sp === 0;   /* ux1: огт хариулаагүй бол 0% биш «Үнэлэх боломжгүй» */
          h += (none0 ? '<div class="ux-ring ux-ring0" style="--p:0" role="img" aria-label="Үнэлэх боломжгүй"><b>—</b></div><p class="hf-score"><b>Үнэлэх боломжгүй: ' + n + ' асуултад хариулаагүй байна.</b></p>'
            : '<div class="ux-ring" style="--p:' + pc + '" role="img" aria-label="' + pc + '%"><b>' + pc + '%</b></div>' +
            '<p class="hf-score"><b>' + n + ' асуултаас ' + ok + ' нь эхний оролдлогоор зөв.</b></p>') +
            '<p class="hf-scale ux-verdict">' + (n - sp === 0 ? 'Энэ удаа асуултад хариулаагүй байна.' : pc >= 80 ? 'Сайн байна! 80%-иас дээш авлаа.' : '80%-д хүрвэл сайн. Доорх «Алдаагаа засъя» хэсгийг үзээд давтаарай.') + '</p>' +
            '<ul class="ux-cnt"><li><span class="ux-ok">✓ Эхний оролдлогоор зөв</span><b>' + ok + '</b></li>' +
            '<li><span class="ux-bad">✕ Алдаатай</span><b>' + (n - ok - sp) + '</b></li>' +
            '<li><span class="ux-skip">– Хариулаагүй (буруу биш)</span><b>' + sp + '</b></li></ul>' +
            '<p class="ux-sub">Хариулаагүй асуултыг буруу гэж тооцохгүй, тусад нь харуулна.</p>' +
            '<h4>Чадвар тус бүрээр</h4><ul class="ux-cnt">' + rows + '</ul>';
        } else h += '<p>' + fmt(c.none || '') + '</p>';
        var sk4 = r.sk[4] || [0, 0], pa = r.pa || [0, 0], ss = r.ss || 'none';
        var why = { q: 'Бичлэгийг хиймэл оюун үнэлж байна. Үнэлгээ дараа нь гарна.', noauth: 'Нэвтэрсэн үед ярианы бичлэгийг хиймэл оюун үнэлнэ.', nomic: 'Микрофон ашиглаагүй тул ярианы үнэлгээ хийгдээгүй.', limit: 'Өнөөдрийн хиймэл оюуны үнэлгээний эрх дууссан тул үнэлгээ хийгдээгүй.', err: 'Хиймэл оюуны үнэлгээ энэ удаа хийгдсэнгүй.', none: 'Ярих дасгалд бичлэг хийгээгүй тул үнэлгээ алга.' };
        h += '<h4>Ярих, дуудлага (хиймэл оюуны үнэлгээ)</h4><ul class="ux-cnt">' +
          '<li><span>Ярих</span><b>' + (sk4[1] ? Math.round(sk4[0] / sk4[1]) + '%' : 'Үнэлгээгүй') + '</b></li>' +
          '<li><span>Дуудлага</span><b>' + (pa[1] ? Math.round(pa[0] / pa[1]) + '%' : 'Үнэлгээгүй') + '</b></li></ul>' +
          (sk4[1] ? '' : '<p class="ux-sub">' + (why[ss] || why.none) + ' Үнэлгээгүй хэсгийг 0% гэж тооцохгүй.</p>');
        h += '<h4>Дараагийн алхам</h4><p>' + (n && n - sp === 0 ? 'Та асуултуудад хариулаагүй байна. Хичээлийг дахин үзэж, асуулт бүрт хариулбал дүнгээ энд харна.' : sp * 2 > n ? 'Ихэнх асуултад хариулаагүй байна. Хичээлийг дахин үзэж хариулаарай.' : low ? '«' + NM[low.i] + '» хэсэгт ' + low.p + '% зөв байна. Энэ хэсгийг дахин үзээд дараагийн хичээл рүү шилжээрэй.' : n ? 'Сайн байна! Дараагийн хичээл рүү шилжиж болно.' : 'Асуултуудад хариулж үзвэл дүнгээ энд харна.') + '</p>';
      }
      h += uxMistakes(id);
      var pr = c.practised || [];
      if (pr.length) h += '<p>Энэ хичээлд дадлага хийсэн зүйл:</p><ul class="hf-list">' + pr.map(function (t) { return '<li>' + fmt(t) + '</li>'; }).join('') + '</ul>';
      if (c.note) h += '<p class="l2-mute">' + fmt(c.note) + '</p>';
      if (c.hw) h += '<h3>' + fmt(c.hw.title || 'Гэрийн даалгавар') + '</h3><p>' + fmt(c.hw.text || '') + '</p>';
      return h + '</div>';
    }
    function uxMistakes(id) {   /* ux1: алдсан асуулт — таны хариулт, зөв хариулт; ярианы «Зөв хувилбар» */
      if (!R || R.lid !== id || !R.uxAll) return '';
      var nrm = function (t) { return String(t || '').replace(/[^a-z0-9]/gi, '').toLowerCase(); }, rows = [], sp = [];
      Object.keys(R.uxAll).forEach(function (k) {
        var it = R.uxAll[k], s = R.st && R.st[k]; if (!it || !s || !it.skill || it.predict) return;
        var q = it.q ? plain(it.q) : it.text ? plain(it.text) : it.say && it.style === 'pair' ? 'Сонссон үг' : '';
        if (it.k === 'mcq' && s.wrong && s.wrong.length) rows.push({ k: k, q: q, my: plain(s.wrong[0]), ok: plain(it.a) });
        else if (it.k === 'gap' && s.tries) rows.push({ k: k, q: q, my: '', ok: plain(it.full || [].concat(it.a).map(function (x) { return [].concat(x)[0]; }).join(' … ')) });
      });
      Object.keys(R.uxSp || {}).forEach(function (k) { var x = R.uxSp[k]; if (x && x.st === 'ok' && x.cr && x.hd && nrm(x.cr) !== nrm(x.hd)) sp.push(x); });
      if (!rows.length && !sp.length) return '';
      var h = '<h4>Алдаагаа засъя</h4><ul class="ux-mis">' + rows.slice(0, 12).map(function (r) {
        return '<li>' + (r.q ? '<p class="ux-misq">' + esc(r.q) + '</p>' : '') + (r.my ? '<p><span class="ux-bad">Таны хариулт:</span> ' + esc(r.my) + '</p>' : '') + '<p><span class="ux-ok">Зөв хариулт:</span> <b>' + esc(r.ok) + '</b></p></li>';
      }).join('') + sp.slice(0, 6).map(function (x) {
        return '<li><p class="ux-misq">Ярианы дасгал</p><p><span class="ux-bad">Таны хэлсэн:</span> <span lang="en">«' + esc(x.hd) + '»</span></p><p><span class="ux-ok">Зөв хувилбар:</span> <b lang="en">«' + esc(x.cr) + '»</b></p></li>';
      }).join('') + '</ul>';
      if (rows.length) h += '<a class="l2-primary l2-wide l2-btna ux-redo" href="#' + esc(id) + '/' + esc(String(rows[0].k).split('.')[0]) + '">Алдсан асуултуудаа давтах</a>';
      return h;
    }
    function hfResultOld(L, id) {
      var c = L.result; if (!c) return '';
      var r = P.res && P.res[id], h = '<div class="l2-card hf-res"><h3>' + fmt(c.title || 'Таны дүн') + '</h3>';
      var cur = r && r.a > 1 && r.last ? { ov: r.last.ov } : r;   // дахин үзсэн бол энэ удаагийн хувь
      if (r && r.sk && cur === r) {
        var n = nOk(r);
        h += n.n ? '<p class="hf-score"><b>' + n.n + ' асуултаас ' + n.ok + ' нь эхний оролдлогоор зөв' + (r.ov != null ? ' (' + r.ov + '%)' : '') + '.</b></p>' : '<p>' + fmt(c.none || '') + '</p>';
      } else if (cur && cur.ov != null) h += '<p class="hf-score"><b>Энэ удаагийн дүн: ' + cur.ov + '%.</b>' + (r.ov != null ? ' Анхны оролдлого: ' + r.ov + '%.' : '') + '</p>';
      else h += '<p>' + fmt(c.none || '') + '</p>';
      var pr = c.practised || [];
      if (pr.length) h += '<p>Энэ хичээлийн ' + (L.steps || []).length + ' алхамд дадлага хийсэн зүйл:</p><ul class="hf-list">' + pr.map(function (t) { return '<li>' + fmt(t) + '</li>'; }).join('') + '</ul>';
      if (c.note) h += '<p class="l2-mute">' + fmt(c.note) + '</p>';
      if (c.hw) h += '<h3>' + fmt(c.hw.title || 'Гэрийн даалгавар') + '</h3><p>' + fmt(c.hw.text || '') + '</p>';
      return h + '</div>';
    }
    // ---- санал: алхам бүрийн «Ойлгомжгүй байна уу?», хичээлийн төгсгөлийн үнэлгээ (site/server/feedback.gs `lessonFb`)
    var HF = { sent: {} };
    function hfOn() { return !!(R && R.L && !R.exam && R.L.kind !== 'exam' && opts.api); }
    function hfBox(key, ask, open) {
      var done = HF.sent[key];
      if (done) return '<div class="hf" id="hf-' + esc(key) + '"><p class="hf-thx">Баярлалаа! Таны саналыг хүлээн авлаа.</p></div>';
      if (!open) return '<div class="hf" id="hf-' + esc(key) + '"><button type="button" class="l2-link hf-open" data-a="hf-open" data-k="' + esc(key) + '">' + esc(ask) + '</button></div>';
      var st = HF[key] || {};
      return '<div class="hf hf-on" id="hf-' + esc(key) + '" role="group" aria-label="' + esc(ask) + '"><p class="hf-q">' + esc(ask) + '</p>' +
        '<div class="l2-row">' + [['ok', 'Ойлгомжтой'], ['hard', 'Хэцүү байсан']].map(function (b) {
          return '<button type="button" data-a="hf-v" data-k="' + esc(key) + '" data-v="' + b[0] + '" aria-pressed="' + (st.v === b[0]) + '"' + (st.v === b[0] ? ' class="l2-primary"' : '') + '>' + b[1] + '</button>';
        }).join('') + '</div>' +
        (st.v ? '<label class="hf-lab" for="hf-t-' + esc(key) + '">' + (st.v === 'hard' ? 'Юу хэцүү байсныг' : 'Юу таалагдсаныг') + ' бичиж болно (заавал биш):</label>' +
          '<textarea id="hf-t-' + esc(key) + '" class="hf-t" maxlength="300" rows="2"></textarea>' +
          '<button type="button" class="l2-wide" data-a="hf-send" data-k="' + esc(key) + '">Илгээх</button>' : '') + '</div>';
    }
    function hfDraw(key, open) { var el = doc.getElementById('hf-' + key); if (!el) return; var t = doc.createElement('div'); t.innerHTML = hfBox(key, el.getAttribute('data-ask') || HF.ask[key] || '', open); var n = t.firstChild; n.setAttribute('data-ask', HF.ask[key] || ''); el.parentNode.replaceChild(n, el); return n; }
    HF.ask = {};
    function hfDev() { try { var k = 'ztt:fbdev', x = global.localStorage.getItem(k); if (!x || !/^[a-z0-9]{12,32}$/.test(x)) { x = (Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 24); global.localStorage.setItem(k, x); } return x; } catch (e) { return ''; } }
    function hfKey(step) { return (R.lid || 'x') + '__' + step; }
    ACT['hf-open'] = function (b) { var k = b.getAttribute('data-k'); var n = hfDraw(k, true); var f = n && n.querySelector('button'); if (f) f.focus(); };
    ACT['hf-v'] = function (b) {
      var k = b.getAttribute('data-k'); HF[k] = { v: b.getAttribute('data-v') };
      var n = hfDraw(k, true); var t = n && n.querySelector('textarea'); if (t) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
    };
    ACT['hf-send'] = function (b) {
      var k = b.getAttribute('data-k'), st = HF[k]; if (!st || !st.v || HF.sent[k]) return;
      var ta = doc.getElementById('hf-t-' + k), p = k.split('__');
      HF.sent[k] = 1;
      try { opts.api('lessonFb', { lid: p[0], step: p[1], v: st.v, t: ta ? String(ta.value || '').slice(0, 300) : '', d: hfDev() }, 8000); } catch (e) {}
      ev('lesson_fb', { lid: p[0], step: p[1], v: st.v });
      hfDraw(k, false); announce('Баярлалаа! Таны саналыг хүлээн авлаа.');
    };
    function hfStepHtml() {
      if (!hfOn() || R.kind !== 'lesson') return '';
      var s = R.steps && R.steps[R.i]; if (!s || !/^s\d{1,2}$/.test(s.id)) return '';
      var k = hfKey(s.id); HF.ask[k] = 'Ойлгомжгүй байна уу?';
      return hfBox(k, HF.ask[k], false).replace('<div class="hf"', '<div class="hf hf-step" data-ask="Ойлгомжгүй байна уу?"');
    }
    function hfEndHtml() {
      if (!hfOn()) return '';
      var k = hfKey('end'); HF.ask[k] = 'Энэ хичээл танд ямар байсан бэ?';
      return '<div class="l2-card hf-endc">' + hfBox(k, HF.ask[k], true).replace('<div class="hf', '<div data-ask="' + esc(HF.ask[k]) + '" class="hf') + '</div>';
    }
    var hfOldBody = bodyHtml;
    bodyHtml = function () { return hfOldBody() + hfStepHtml(); };
    var hfOldEnd = endView;
    endView = function (added) {
      var r = hfOldEnd(added);
      // «Таны дүн» гарчгийн шууд доор (tryai.js зэрэг өөр карт гарчгийн дараа хожим орсон ч)
      var hfUp = function () { try { var res = root && root.querySelector('.hf-res'), win = root && root.querySelector('.l2-win'); if (res && win && win.nextSibling !== res) win.parentNode.insertBefore(res, win.nextSibling); } catch (e) {} };
      hfUp(); setTimeout(hfUp, 60); setTimeout(hfUp, 900);
      try {
        if (hfOn() && root && !doc.getElementById('hf-' + hfKey('end'))) {
          var t = doc.createElement('div'); t.innerHTML = hfEndHtml();
          var row = root.querySelector('.l2-row:last-of-type');
          if (t.firstChild) { if (row && row.parentNode === root) root.insertBefore(t.firstChild, row); else root.appendChild(t.firstChild); }
        }
      } catch (e) {}
      return r;
    };
    /* =============== honest_end_patch end =============== */

    /* =============== lesson_fix2_patch (2026-12-06): бие даасан хяналт D, E-ийн засвар (review/lesson_fix2_patch.py) =============== */
    var LF2 = { nosnd: false };
    function lf2Try() { return !!(R && R.L && R.L.kind === 'try'); }
    function lf2Lesson() { return !!(R && R.kind === 'lesson' && !R.exam && R.steps); }
    // 1. s1: гарчиг нэг удаа, «▶ Эхлэх» гарчгийн доор
    var lf2OldBody = bodyHtml;
    bodyHtml = function () {
      var h = lf2OldBody(), s = R && R.steps && R.steps[R.i];
      if (!s || R.exam) return h;
      if (R.i === 0 && plain(String(s.title || '')) === plain(String(R.L.title || ''))) h = h.replace(/<p class="l2-ltitle">[\s\S]*?<\/p>/, '');
      if (s.type === 'model' && s.start && !S(s.id).t7go) {
        var m = h.match(/<button type="button" class="l2-primary l2-wide t7-start" data-a="t7-start">[\s\S]*?<\/button>/);
        if (m) { h = h.replace(m[0], ''); var hi = h.indexOf('</h2>'); if (hi >= 0) h = h.slice(0, hi + 5) + '<div class="lf2-start">' + m[0] + '</div>' + h.slice(hi + 5); }
      }
      return h;
    };
    function lf2Pages(s) { return (s.exercise || (s.errors || []).length) ? 3 : 2; }   // ux8: дасгалгүй бол хоосон 3-р хэсэггүй
    function lf2Split0(s) { return !!(s && s.split && s.type === 'vocab' && (S(s.id).lf2pg || 0) < lf2Pages(s) - 1); }
    function lf2GistDone(s) { return (s.gist || []).every(function (_, j) { return !!S(s.id + '.g.' + j).done; }); }
    var lf2OldPrim = t7Primary;
    t7Primary = function (s) {
      if (s && s.type === 'model' && s.start && !S(s.id).t7go) return false;   // нэг дэлгэцэд нэг үндсэн товч
      if (lf2Split0(s)) return false;
      return lf2OldPrim(s);
    };
    var lf2OldComp = t7Complete;
    t7Complete = function (s) {
      if (s && s.type === 'model' && s.soundCheck && S(s.id).sound === 'no') return false;   // дуугүй: өөрөө шилжихгүй
      if (lf2Split0(s)) return false;
      return lf2OldComp(s);
    };
    // 3. Туршилтын хичээл: яриа, дүрд тоглолт тоолуургүй, нэг үндсэн товчоор эхэлнэ
    function lf2Prim(sel) { var b = otBody(), x = b && b.querySelector(sel); if (x) x.classList.add('l2-primary'); }
    var lf2OldStart = t7Start;
    t7Start = function (s) {
      if (lf2Try() && s) {
        if (s.type === 'dialogue' && S(s.id).phase === 'gist') { lf2Prim('[data-a="playall"]'); return true; }
        if (s.type === 'roleplay' && S(s.id).pos === -1) { lf2Prim('[data-a="rp-start"]'); return true; }
      }
      return lf2OldStart(s);
    };
    var lf2OldDlg = STEP.dialogue;
    STEP.dialogue = function (s) {
      var h = lf2OldDlg(s), st0 = S(s.id);
      if (LF2.nosnd && lf2Lesson() && st0.phase === 'gist') setTimeout(lf2NoSndBox, 0);   // C-D5: дуугүй бол мэдэгдэл энд ч
      if (lf2Try() && st0.phase === 'gist') {
        h = h.replace('class="l2-playall" data-a="playall"', 'class="l2-playall l2-primary" data-a="playall"');
        if (!lf2GistDone(s)) h = h.replace('<button type="button" class="l2-wide" data-a="gist-text">', '<button type="button" class="l2-wide" data-a="gist-text" hidden>');
      }
      return h;
    };
    var lf2OldAfter = afterAnswer;
    afterAnswer = function (key) {
      var r = lf2OldAfter(key);
      try {
        var s0 = R && R.steps && R.steps[R.i];
        if (lf2Try() && s0 && s0.type === 'dialogue' && S(s0.id).phase === 'gist' && lf2GistDone(s0)) { var gt = root.querySelector('[data-a="gist-text"]'); if (gt) gt.hidden = false; }
      } catch (e) {}
      return r;
    };
    // 4. s10: нэг ч ээлж оролдоогүй бол алгасахгүй; оролдсон (эсвэл микрофонгүй) бол «Дараа хийх»
    function lf2RpFin(s) { var st0 = S(s.id); return !!(st0.fin && Object.keys(st0.fin).some(function (k) { return st0.fin[k]; })); }
    function lf2RpTried(s) {
      var st0 = S(s.id); if (noMic) return true;
      if (st0.log && Object.keys(st0.log).length) return true;
      var fy = -1; (s.lines || []).some(function (l, i) { if (l.you) { fy = i; return true; } return false; });
      return fy >= 0 && st0.pos > fy;
    }
    function lf2Nav() {
      if (!root || !lf2Try() || !lf2Lesson()) return;
      var s = R.steps[R.i], nb = root.querySelector('.l2-nav [data-a="next"]'); if (!s || !nb) return;
      if (s.type !== 'roleplay') { nb.hidden = false; return; }
      var fin = lf2RpFin(s), tried = lf2RpTried(s);
      nb.hidden = !fin && !tried;
      if (!fin && tried) { nb.textContent = 'Дараа хийх'; nb.classList.remove('l2-primary'); }
      else if (fin) nb.textContent = R.i === R.steps.length - 1 ? T.finish : T.next;
    }
    var lf2OldOtNav = otNav;
    otNav = function () { lf2OldOtNav(); lf2Nav(); };
    var lf2OldDraw = drawStep;
    drawStep = function (first) { var r = lf2OldDraw(first); lf2Nav(); return r; };
    var lf2OldRp = rpRedraw;
    rpRedraw = function (s, f) { var r = lf2OldRp(s, f); lf2Nav(); return r; };
    // 5. Төгсгөл: санал «Таны дүн»-гийн шууд доор (үнийн өмнө), дүнгийн тайлбар нэг мөр
    var lf2OldEnd = endView;
    endView = function (added) {
      var r = lf2OldEnd(added);
      var fix = function () {
        try {
          if (!root || !R || !R.L) return;
          var res = root.querySelector('.hf-res'), fb = root.querySelector('.hf-endc');
          if (res && fb && res.nextSibling !== fb) res.parentNode.insertBefore(fb, res.nextSibling);
          var sc = R.L.result && R.L.result.scale, p = res && res.querySelector('.hf-score');
          if (sc && p && !res.querySelector('.hf-scale')) { var q = doc.createElement('p'); q.className = 'l2-mute hf-scale'; q.innerHTML = fmt(sc); p.parentNode.insertBefore(q, p.nextSibling); }
        } catch (e) {}
      };
      fix(); setTimeout(fix, 150); setTimeout(fix, 1000);
      return r;
    };
    // 6. Дуугүй: мэдэгдэл; сонсох асуултыг «Одоо сонсож чадахгүй» → алгасна, дүнд тооцохгүй
    var lf2Say = player.say;
    if (lf2Say) {
      player.say = function (t, o) {
        if (!global.speechSynthesis || !global.SpeechSynthesisUtterance) { lf2NoSound(); if (o && o.end) setTimeout(o.end, 0); return; }
        return lf2Say.apply(player, arguments);
      };
      player.say.cancel = lf2Say.cancel;
    }
    var LF2_NS_MSG = '<p><b>Дуу сонсогдохгүй байна уу?</b> Утасныхаа дууг чангалж, дуугүй горимыг унтраагаарай. Боломжтой бол чихэвч зүүгээрэй.</p>' +
      '<p>Одоо сонсох боломжгүй бол сонсох асуулт бүрийн доорх «Одоо сонсож чадахгүй» товчийг дараарай. Тэр асуулт буруугаар тооцогдохгүй.</p>';
    function lf2NoSound() {
      if (!lf2Lesson()) return;
      if (!LF2.nosnd) { LF2.nosnd = true; ev('no_sound', { lid: R.lid }); }
      var s = R.steps[R.i]; if (s && s.soundCheck) S(s.id).sound = 'no';
      setTimeout(lf2NoSndBox, 0);
    }
    function lf2NoSndBox() {
      if (!root || !lf2Lesson()) return;
      var b = otBody(); if (!b) return;
      var s = R.steps[R.i];
      if (s && s.soundCheck) { redrawBody(); b = otBody(); if (!b) return; }
      if (!b.querySelector('.lf2-nosnd')) {
        var d = doc.createElement('div'); d.className = 'l2-note lf2-nosnd'; d.setAttribute('role', 'alert'); d.innerHTML = LF2_NS_MSG;
        var at = b.querySelector('.l2-instr') || b.querySelector('.l2-h');
        if (at && at.parentNode === b) b.insertBefore(d, at.nextSibling); else b.insertBefore(d, b.firstChild);
      }
      Array.prototype.forEach.call(b.querySelectorAll('.lf2-ns [data-a="lf2-nsopen"]'), function (x) { var k = x.getAttribute('data-k'); if (k) { S(k).lf2open = 1; refresh(k); } });
      if (s && s.type === 'shop' && s.mode === 'find') { S(s.id).lf2open = 1; redrawBody(); }
    }
    function lf2NsBox(act, key) {
      return '<div class="lf2-ns"><p class="l2-mute">Дуу сонсогдохгүй бол утасныхаа дууг чангалаарай. Одоо сонсох боломжгүй бол:</p>' +
        '<button type="button" class="lf2-nsb" data-a="' + act + '"' + (key ? ' data-k="' + esc(key) + '"' : '') + '>Одоо сонсож чадахгүй</button></div>';
    }
    function lf2NsLink(act, key) { return '<p class="lf2-ns"><button type="button" class="l2-link" data-a="' + act + '"' + (key ? ' data-k="' + esc(key) + '"' : '') + '>Дуу сонсогдохгүй байна уу?</button></p>'; }
    function lf2Gist(it) { var st = R && R.steps && R.steps[R.i]; return !!(st && st.type === 'dialogue' && it && it.lines && S(st.id).phase === 'gist'); }   // эцсийн шалгалт C-D5
    var lf2Mcq = ITEM.mcq;
    ITEM.mcq = function (it, key, s) {
      var h = lf2Mcq(it, key, s);
      if (!(it.say || lf2Gist(it)) || !lf2Lesson() || R.kind === 'review') return h;
      if (s.nosnd) return h + '<p class="l2-mute lf2-skipped">Энэ асуултыг алгаслаа: дүнд тооцохгүй. Дуу сонсогдох үед дахин хийгээрэй.</p>';
      if (s.done) return h;
      return h + (LF2.nosnd || s.lf2open ? lf2NsBox('lf2-nosnd', key) : lf2NsLink('lf2-nsopen', key));
    };
    ACT['lf2-nsopen'] = function (b) { var k = b.getAttribute('data-k'); S(k).lf2open = 1; refresh(k, '[data-a="lf2-nosnd"]'); };
    ACT['lf2-nosnd'] = function (b) {
      var k = b.getAttribute('data-k'), s = S(k); if (!k || s.done) return;
      s.done = true; s.nosnd = 1; player.stop(); ev('nosound_skip', { lid: R.lid, k: k }); afterAnswer(k);
    };
    var lf2OldNote = noteItem;
    noteItem = function (key, it, s) { if (s && s.nosnd) return; return lf2OldNote(key, it, s); };   // алгассан асуулт дүнд орохгүй
    var lf2Shop = STEP.shop;
    STEP.shop = function (s) {
      var h = lf2Shop(s), st0 = S(s.id);
      if (s.mode === 'find' && st0.rounds) {
        if (st0.r < s.rounds.length) h += LF2.nosnd || st0.lf2open ? lf2NsBox('lf2-fskip') : lf2NsLink('lf2-fopen');
        else if (st0.lf2skip) h = h.replace('Бүгдийг оллоо!', 'Дууслаа. Алгассан асуулт дүнд тооцогдохгүй.');
      }
      return h;
    };
    ACT['lf2-fopen'] = function () { var s = R.steps[R.i]; S(s.id).lf2open = 1; redrawBody('[data-a="lf2-fskip"]'); };
    ACT['lf2-fskip'] = function () {
      var s = R.steps[R.i], st0 = S(s.id); if (!st0.rounds || st0.r >= s.rounds.length) return;
      player.stop(); st0.r++; st0.ok = null; st0.why = ''; st0.bad = 0; st0.lf2skip = (st0.lf2skip || 0) + 1;
      ev('nosound_skip', { lid: R.lid, k: s.id + '.f' });
      redrawBody('[data-a="lf2-fskip"]'); otNav();
      if (st0.r < s.rounds.length) { if (!LF2.nosnd) t7FindPlay(s); } else otCheck();
    };
    // 9. Өөрөө шалгах товчны нэр асуулттай таарна (speakW-д шууд засварласан); 10. бичсэн хариултын сануулга
    var lf2OldCheck = checkItem;
    checkItem = function (key) {
      var r = lf2OldCheck(key), it = R && R.items && R.items[key], s = R && R.st && R.st[key];
      try {
        if (it && s && !s.done && !s.ok && s.tries > 0 && !R.exam && (it.k === 'gap' || it.k === 'type') && !s.hintMsg && s.msg !== 'cyr') {
          var n = Math.min(s.tries, 3), h = '', start = function (w) { w = String(w || ''); return w.length > 2 ? w.slice(0, Math.min(n, w.length - 2)) : ''; };
          if (it.k === 'gap') {
            var b = (s.bad || [])[0], w = b != null && it.a[b] ? it.a[b][0] : '', st1 = start(w);
            if (b != null) h = (it.a.length > 1 ? (b + 1) + '-р хоосон зайг шалгаарай. ' : '') + (st1 ? 'Зөв үг **' + st1 + '…** гэж эхэлнэ.' : '');
          } else {
            var a0 = String((it.a || [])[0] || ''), ws = a0.split(/\s+/);
            if (ws.length > 1) h = 'Зөв хариулт **' + ws.slice(0, Math.min(n, ws.length - 1)).join(' ') + ' …** гэж эхэлнэ.';
            else if (start(a0)) h = 'Зөв хариулт **' + start(a0) + '…** гэж эхэлнэ.';
          }
          if (h) { s.hintMsg = h.trim(); refresh(key, 'input'); }
        }
        var el = doc.getElementById('l2i-' + key), f = el && el.querySelector('.l2-fb');
        if (f && f.scrollIntoView && s && !s.ok) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (e) {}
      return r;
    };
    // fix14 (эзэн 12-25 17:08 «good morning. tnx how are you» → «Зөв хариулт Good … гэж эхэлнэ» гэсэн ойлгомжгүй сануулга):
    // олон хэсэгтэй бичих хариултад аль хэсэг нь зөв, аль нь дутууг хэлнэ; товчилсон үг (tnx, thx, u, r, pls)-ийг тайлбарлана;
    // «And you?»-гийн оронд «How are you? / How about you?» гэж буцааж асуусан ч зөв.
    var fx14Check = checkItem;
    checkItem = function (key) {
      var it = R && R.items && R.items[key];
      try { if (it && it.k === 'type' && Array.isArray(it.a) && !it.fx14) { it.fx14 = 1; var add = [];
        it.a.forEach(function (a) { if (/\bAnd you\?$/.test(a)) ['How are you?', 'How about you?', 'And how are you?'].forEach(function (q) { add.push(a.replace(/And you\?$/, q)); }); });
        add.forEach(function (x) { if (it.a.indexOf(x) < 0) it.a.push(x); }); } } catch (e) {}
      var r = fx14Check(key), s = R && R.st && R.st[key];
      try {
        if (it && s && !s.done && !s.ok && s.tries > 0 && !R.exam && it.k === 'type' && s.msg !== 'cyr') {
          var nz = function (x) { return String(x || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
          var val = String((s.vals && s.vals[0]) || (doc.querySelector('#l2i-' + key + ' input') || {}).value || ''), vw = nz(val).split(' ');
          var SL = { tnx: 'thanks', thx: 'thanks', thanx: 'thanks', tks: 'thanks', ty: 'thank you', u: 'you', r: 'are', pls: 'please', plz: 'please', im: "I'm" };
          var sl = vw.filter(function (w) { return SL[w]; })[0], msg = '';
          if (sl) msg = '«' + sl + '» гэж товчилж бичихгүй. Бүтэн **' + SL[sl] + '** гэж бичээрэй. ';
          var A = it.a.filter(function (a) { return /[.!?]\s+\S/.test(a); });
          if (A.length) {
            var has = function (w) { return vw.indexOf(w) >= 0 || vw.indexOf(w.replace(/'/g, '')) >= 0 || (SL[w] && false); };
            var best = A.map(function (a) { var ws = nz(a).split(' '); return { a: a, n: ws.filter(has).length / ws.length }; }).sort(function (x, y) { return y.n - x.n; })[0].a;
            var parts = best.match(/[^.!?]+[.!?]+/g) || [best], ok = [], miss = '';
            parts.forEach(function (p) { p = p.trim(); var ws = nz(p).split(' ').filter(function (w) { return w && w !== 'james'; }); if (!miss && ws.every(has)) ok.push(p); else if (!miss) miss = p; });
            if (miss) msg += (ok.length ? '**' + ok.join(' ') + '** зөв байна. ' : '') + 'Энэ хэсэг дутуу эсвэл буруу байна: **' + miss + '**';
          }
          if (msg) { s.hintMsg = msg.trim(); refresh(key, 'input'); }
        }
      } catch (e) {}
      return r;
    };
    // 11. fixit: буруу үгийг дарсны дараа «Зөв үгийг сонгоорой»
    var lf2Fix = STEP.fixit;
    if (lf2Fix) STEP.fixit = function (s) {
      var h = lf2Fix(s), st0 = S(s.id);
      if (st0.pick != null && !st0.ok && !st0.why) h = h.replace('<p class="l2-hint">Буруу үгийг дараарай.</p>', '<p class="l2-hint">Зөв үгийг сонгоорой.</p>');
      return h;
    };
    // 12. «Анхаар» хайрцагтай дүрмийн алхамд «Ихэвчлэн гардаг алдаа» эвхэгдэнэ
    var lf2Errs = errorsHtml;
    errorsHtml = function (list) {
      var h = lf2Errs(list), s = R && R.steps && R.steps[R.i];
      if (h && s && s.type === 'grammar' && s.watch && s.watch.length && otLayout())
        return '<details class="lf2-errd"><summary>' + T.errorsHead + ' (' + list.length + ')</summary>' + h.replace(/<h3>[\s\S]*?<\/h3>/, '') + '</details>';
      return h;
    };
    // 13. `split`: шинэ үгийн алхам хоёр дэлгэц (тогтсон жагсаалт → бусад үг, хэллэг, дасгал); дууны id хэвээр
    var lf2New = newHtml;
    newHtml = function (s) {
      if (!s.split || !lf2Lesson()) return lf2New(s);
      var nn = s.splitNotes || 1, pg = S(s.id).lf2pg || 0, np = lf2Pages(s), head = '<p class="l2-mute lf2-pgn">' + (pg + 1) + ' / ' + np + ' хэсэг</p>';
      var more = function (t) { return '<button type="button" class="l2-primary l2-wide lf2-pg" data-a="lf2-pg">' + t + '</button>'; };
      if (pg === 0) return head + lf2New(U.assign({}, s, { newWords: 'closed', newPhrases: false, notes: (s.notes || []).slice(0, nn), errors: null, exercise: null })) + more('Цааш: бусад үг, хэллэг');
      if (np === 3 && pg === 1) return head + lf2New(U.assign({}, s, { newWords: 'open', notes: [], errors: null, exercise: null })) + more(s.exercise ? 'Цааш: даалгавар' : 'Цааш: түгээмэл алдаа');
      if (np === 3) return head + lf2New(U.assign({}, s, { newWords: 'none', newPhrases: false, notes: (s.notes || []).slice(nn) }));
      return head + lf2New(U.assign({}, s, { newWords: 'open', notes: (s.notes || []).slice(nn) }));
    };
    ACT['lf2-pg'] = function () {
      var s = R.steps[R.i], st0 = S(s.id); st0.lf2pg = Math.min((st0.lf2pg || 0) + 1, lf2Pages(s) - 1); st0.otHeard = 0; player.stop(); redrawBody();
      try { global.scrollTo(0, 0); } catch (e) {}
      var h = root.querySelector('.l2-h'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) {} }
      if (otOn() && !otStepOff(s) && (R.seqs[s.id + '.all'] || []).length) otPlaySeq(s, true);
      else { otNav(); otCheck(); }
    };
    var lf2OldNext = ACT.next;
    ACT.next = function (b, e) { var s = R && R.steps && R.steps[R.i]; if (R && R.kind === 'lesson' && lf2Split0(s)) return ACT['lf2-pg'](); return lf2OldNext(b, e); };
    // 14. s2: өөр зүйлийн жишээ (бэлэн бичлэг) + хоёр шаттай «💡 Сануулга»
    var lf2Rec = STEP.record;
    STEP.record = function (s) {
      var h = lf2Rec(s), st0 = S(s.id), has = Object.keys(st0.res || {}).length;
      if ((!s.example && !s.hint) || has || st0.t7skip) return h;
      var x = '<div class="l2-card lf2-hint">', c;
      if (s.example) {
        c = clipFor(s.example.en);
        x += '<p class="l2-mute">' + fmt(s.example.mn || '') + '</p><p class="l2-big" lang="en">' + esc(s.example.en) + '</p>' +
          playBtn(c ? { aid: c.id, say: c.say, en: s.example.en } : { say: s.example.en, en: s.example.en }, c ? c.voice : 'N', T.listen);
      }
      var hn = s.hint, pg = st0.lf2h || 0;
      if (hn && hn.steps && hn.steps.length) {
        // эзэн 2026-12-08 10:53 (Засвар мөр 47): англи өгүүлбэрийн өмнө монгол заавар (hint.stepsMn[i], review/owner_edits_20261212.md)
        if (pg > 0 && hn.stepsMn && hn.stepsMn[Math.min(pg, hn.steps.length) - 1]) x += '<p class="lf2-hm">' + fmt(hn.stepsMn[Math.min(pg, hn.steps.length) - 1]) + '</p>';
        if (pg > 0) x += '<p class="l2-big lf2-ht" lang="en">' + esc(hn.steps[Math.min(pg, hn.steps.length) - 1]) + '</p>';
        if (pg >= hn.steps.length) { c = clipFor(hn.steps[hn.steps.length - 1]); if (c) x += playBtn({ aid: c.id, say: c.say, en: c.say }, c.voice, T.listen); }
        if (pg < hn.steps.length) x += '<p><button type="button" class="l2-link lf2-hb" data-a="lf2-hint">' + esc(pg ? (hn.btn2 || hn.btn) : hn.btn) + '</button></p>';
      }
      return x + '</div>' + h;
    };
    ACT['lf2-hint'] = function () { var s = R.steps[R.i], st0 = S(s.id); st0.lf2h = (st0.lf2h || 0) + 1; ev('lesson_hint', { lid: R.lid, step: s.id, n: st0.lf2h }); redrawBody('[data-a="lf2-hint"]'); };
    // 8. Хүрээ: хуруу, хулганаар ажиллахад автомат focus-ийн хүрээ харагдахгүй; гарын товчлуурт харагдана
    (function () {
      var de = doc.documentElement; if (!de || de.getAttribute('data-lf2p')) return; de.setAttribute('data-lf2p', '1');
      try { if (global.matchMedia && global.matchMedia('(pointer: coarse)').matches) de.classList.add('lf2-ptr'); } catch (e) {}
      doc.addEventListener('pointerdown', function () { de.classList.add('lf2-ptr'); }, true);
      doc.addEventListener('keydown', function (e) { if (e && (e.key === 'Tab' || /^Arrow/.test(e.key || ''))) de.classList.remove('lf2-ptr'); }, true);
    })();
    /* =============== lesson_fix2_patch end =============== */
    /* =============== final_fix5 (2026-12-06): эцсийн шалгалт C-D6 — үнэлгээ «Таны дүн»-гийн шууд доор (review/final_fix5_patch.py) =============== */
    var ff5OldEnd = endView;
    endView = function (added) {
      var r = ff5OldEnd(added);
      var split = function () {
        try {
          if (!root) return;
          var res = root.querySelector('.hf-res'), fb = root.querySelector('.hf-endc'); if (!res || !fb) return;
          var c2 = root.querySelector('.hf-res2');
          if (!c2) {
            var anchor = res.querySelector('.hf-scale') || res.querySelector('.hf-score') || res.children[1]; if (!anchor) return;   // дүнгийн мөр (дүнгүй бол «none» мөр)
            var rest = []; for (var n = anchor.nextSibling; n; n = n.nextSibling) rest.push(n);
            if (!rest.length) return;
            c2 = doc.createElement('div'); c2.className = 'l2-card hf-res2';
            rest.forEach(function (x) { c2.appendChild(x); });
          }
          if (res.nextSibling !== fb) res.parentNode.insertBefore(fb, res.nextSibling);
          if (fb.nextSibling !== c2) fb.parentNode.insertBefore(c2, fb.nextSibling);
        } catch (e) {}
      };
      split(); setTimeout(split, 200); setTimeout(split, 1100);
      return r;
    };
    /* =============== final_fix5 end =============== */

    /* =============== fix11 split (2026-12-24): 2 хэсэгтэй хичээл (review/fix11/split_engine_patch.py) =============== */
    function spOn() { return !!(R && R.kind === 'lesson' && !R.exam && !R.rvw && R.L && R.L.split2 && R.steps && R.steps.some(function (x) { return x.type === 'pbreak'; })); }
    function spInfo() {
      var cur = R.steps[R.i] || {}, pt = cur.type === 'pbreak' ? 1 : (cur.pt || 1);
      var list = []; R.steps.forEach(function (x, j) { if ((x.pt || 1) === pt && x.type !== 'pbreak' && x.type !== 'result') list.push(j); });
      var k = list.indexOf(R.i);
      return { pt: pt, n: list.length, k: k < 0 ? (cur.type === 'result' ? list.length : list.length) : k + 1, list: list, cur: cur };
    }
    STEP.pbreak = function (s) {
      return '<div class="l2-card sp-break"><p class="l2-good">✓ Та хичээлийн эхний хагасыг дуусгалаа. Сайн байна!</p>' +
        '<p>2-р хэсгийг одоо үргэлжлүүлж болно, эсвэл амраад дараа хийж болно. Дараа нь энэ хичээлийг нээхэд 2-р хэсгээс эхэлнэ.</p>' +
        '<button type="button" class="l2-wide" data-a="home">Дараа хийх</button></div>';
    };
    var spOldTop = topBar;
    topBar = function () {
      var h = spOldTop();
      if (!spOn()) return h;
      var x = spInfo(), lab = x.cur.type === 'pbreak' ? '1-р хэсэг дууслаа' : x.cur.type === 'result' ? x.pt + '-р хэсэг · Дүн' : x.pt + '-р хэсэг · Алхам ' + x.k + ' / ' + x.n;
      var dots = x.list.map(function (j) { return '<i class="' + (j < R.i ? 'done' : j === R.i ? 'now' : '') + '"></i>'; }).join('');
      if (x.cur.type === 'pbreak' || x.cur.type === 'result') dots = x.list.map(function () { return '<i class="done"></i>'; }).join('');
      h = h.replace(/(<div class="l2-prog(?! l2-slim)[^>]*>)[\s\S]*?(<\/div>)/, '$1' + dots + '$2');
      var pc = x.cur.type === 'pbreak' || x.cur.type === 'result' ? 100 : Math.round(100 * x.k / Math.max(1, x.n));
      h = h.replace(/(<div class="l2-prog l2-slim"[^>]*><i style="width:)\d+%/, '$1' + pc + '%');
      h = h.replace(/aria-label="Алхам \d+ \/ \d+"/, 'aria-label="' + esc(lab) + '"');
      if (/<p class="l2-pname">/.test(h)) h = h.replace(/<p class="l2-pname">[\s\S]*?<\/p>/, '<p class="l2-pname"><b>' + esc(lab) + '</b>' + (x.cur.min && x.cur.type !== 'pbreak' && x.cur.type !== 'result' ? ' · ~' + x.cur.min + ' минут' : '') + '</p>');
      else h = h.replace(/(<div class="l2-prog[^>]*>[\s\S]*?<\/div>)/, '$1<p class="l2-pname"><b>' + esc(lab) + '</b></p>');
      return h;
    };
    var spOldBody = bodyHtml;
    bodyHtml = function () {
      var h = spOldBody(), s = R && R.steps && R.steps[R.i];
      if (!spOn() || !s) return h;
      h = h.replace(/<p class="l2-note l2-pausept">[\s\S]*?<\/p>/, '');   // хэсгийн завсар өөрөө зогсох цэг
      if (s.gram) {
        var g = null; R.steps.forEach(function (x) { if (x.id === s.gram) g = x; });
        if (g && (g.explain || g.table)) h += '<details class="l2-card sp-gram"><summary>Дүрмийн сануулга</summary><h3>' + fmt(String(g.title || '').replace(/^Дүрэм:\s*/, '')) + '</h3>' +
          (g.explain || []).map(function (t) { return '<p>' + fmt(t) + '</p>'; }).join('') + (g.table ? tableHtml(g.table) : '') + '</details>';
      }
      return h;
    };
    var spOldNav = navHtml;
    navHtml = function () {
      var h = spOldNav(), s = R && R.steps && R.steps[R.i];
      if (spOn() && s && s.type === 'pbreak') h = h.replace(/(data-a="next">)[^<]*/, function (m, a) { return a + '2-р хэсгийг эхлэх'; });
      return h;
    };
    var spOldIntro = uxIntroHtml;
    uxIntroHtml = function (L) {
      var h = spOldIntro(L);
      if (!(L && L.split2 && R && R.steps && R.steps.some(function (x) { return x.type === 'pbreak'; }))) return h;
      return h.replace(/ · \d+ алхам<\/p>/, ' · 2 хэсэг</p>').replace(/(<\/div>)/, '$1<p class="l2-mute sp-intro">Хичээл 2 хэсэгтэй, хэсэг бүр 10 минут орчим. 1-р хэсгийн дараа амарч болно.</p>');
    };
    function spQuizKeys(s) { var pre = s.id + '.x.'; return Object.keys(R.items).filter(function (k) { return k.indexOf(pre) === 0; }); }
    var spOldNext = ACT.next;
    ACT.next = function (b, e) {
      var s = R && R.steps && R.steps[R.i];
      if (R && R.kind === 'lesson' && !R.exam && s && s.quiz4) {
        var keys = spQuizKeys(s), ok = keys.filter(function (k) { return S(k).ok; }).length, need = Math.min(4, keys.length);
        if (ok < need) {
          var old = doc.getElementById('sp-q4no'); if (old && old.parentNode) old.parentNode.removeChild(old);
          var q = doc.createElement('div'); q.id = 'sp-q4no'; q.className = 'l2-note';
          q.innerHTML = '<p tabindex="-1">' + keys.length + ' асуултаас ' + ok + '-ийг зөв хариуллаа. Дараагийн хичээл нээгдэхийн тулд дор хаяж ' + need + '-ийг зөв хариулна. Хичээлийн тайлбараа дахин харж болно.</p>' +
            '<div class="l2-row"><button type="button" class="l2-primary" data-a="sp-retry">Дахин оролдох</button></div>';
          var nav0 = root.querySelector('.l2-nav'); root.insertBefore(q, nav0);
          q.querySelector('p').focus(); return;
        }
      }
      return spOldNext(b, e);
    };
    ACT['sp-retry'] = function () {
      var s = R.steps[R.i]; if (!s) return;
      spQuizKeys(s).forEach(function (k) { delete R.st[k]; }); delete R.st[s.id];
      redrawBody(); try { global.scrollTo(0, 0); } catch (e) {}
      var h = root.querySelector('.l2-h'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) {} }
    };
    var spOldEnd = endView;
    endView = function (added) {
      var L0 = R && R.L, r = spOldEnd(added);
      try {
        if (L0 && L0.split2 && L0.homework && L0.homework.optional && root) {
          var nx = nextOf(L0.id), c = root.querySelector('.l2-hwc');
          var h2 = root.querySelector('.l2-win .l2-h');   /* эзэн 12-25 01:18: гэрийн даалгавар заавал биш — «илгээхэд нээгдэнэ» гэж бичихгүй */
          if (h2 && !/алгассан/.test(h2.textContent)) h2.textContent = 'Баяр хүргэе! ' + ztC4Ref(L0) + ' хичээл дууслаа.' + (nx ? ' ' + ztC4Ref(nx) + ' хичээл нээгдлээ.' : '');
          if (c && nx && isOpen(nx.id) && !root.querySelector('[data-a="open"][data-l="' + nx.id + '"]')) {
            var hb = c.querySelector('[data-a="hw"]'); if (hb) hb.classList.remove('l2-primary');
            var b = doc.createElement('button'); b.type = 'button'; b.className = 'l2-primary l2-wide'; b.setAttribute('data-a', 'open'); b.setAttribute('data-l', nx.id);
            b.textContent = 'Дараагийн хичээл: ' + ztC4Ref(nx);
            c.insertBefore(b, c.querySelector('button'));
          }
        }
      } catch (e) {}
      return r;
    };
    /* =============== fix11 split end =============== */

    function cssId(k) { return String(k).replace(/[^A-Za-z0-9_-]/g, function (c) { return '\\' + c; }); }
    function refreshSw(k, focusSel) {
      var el = doc.getElementById('l2i-' + k); if (!el) return redrawBody(focusSel);
      var it = R.items[k];
      if (it) return refresh(k, focusSel);
      if (R.kind === 'review') { var x = P.srs[R.keys[R.k]]; el.innerHTML = '<p class="l2-mnq">' + fmt(x.mn) + '</p>' + speakW(k, R.sw[k]); }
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
          if (r === 'apos' && it.apos) r = false;   // ' тэмдгийг заадаг асуулт: «Im» буруу (u3_ux S5)
          if (r === 'apos' || r === 'typo') { if (!loose || r === 'typo') loose = r; }
          else if (r !== true) s.bad.push(b);
        });
        if (!s.bad.length) {
          s.ok = true; s.done = true;
          s.note = clitic || (loose === 'apos' ? "Товчилсон үгэнд **'** тэмдэг тавина: **" + it.full + '**' : loose === 'typo' ? 'Зөв бичлэг нь: **' + it.full + '**' : '');
          if (!R.exam) player.play(pobj({ say: it.say || it.full, aid: it.aid, en: it.full }));
        } else if (clitic) s.hintMsg = clitic;
        else if (segs.some(function (sg, b) { return b > 0 && /^'(s|m|re)\b/i.test(sg) && /['’‘`]\s*(s|m|re)\s*$/i.test(s.vals[b - 1] || ''); })) s.hintMsg = "**'s**, **'m** нь өгүүлбэрт бичигдсэн байна. Хоосон зайд зөвхөн үгээ бичээрэй.";
      } else if (it.k === 'type') {
        var tv = it.letterTiles ? String(s.vals[0] || '').replace(/[^A-Za-z]/g, '') : s.vals[0];   // «G-E-R-E-L», «G E R E L» (M4)
        var tr = U.typedOk(tv, it.a, it.case, !!it.letterTiles);
        if (tr === 'apos' && it.apos) tr = false;
        if (tr === true || tr === 'apos' || tr === 'typo') {
          s.ok = true; s.done = true;
          if (tr === 'apos') s.note = "Товчилсон үгэнд **'** тэмдэг тавина: **" + it.a[0] + '**';
          else if (tr === 'typo') s.note = 'Зөв бичлэг нь: **' + it.a[0] + '**';
        } else s.bad = [0];
      }
      if (!s.ok) {
        if (!s.vals.some(function (v) { return String(v || '').trim(); })) { s.msg = ''; return refresh(key, 'input'); }   // хоосон: оролдлогод тооцохгүй
        s.tries++;
        if (s.tries >= maxTries()) { s.reveal = true; s.done = true; if (!R.exam) { if (it.k === 'gap') s.vals = it.a.map(function (x) { return x[0]; }); else s.vals = [it.a[0]]; } s.bad = []; }
      }
      var stp = R.steps && R.steps[R.i];
      if (s.done || (stp && stp.type === 'setup' && key.indexOf(stp.id + '.') === 0)) { afterAnswer(key); if (!s.done) { var f = doc.getElementById('l2i-' + key); f = f && f.querySelector('input'); if (f) f.focus(); } }
      else refresh(key, 'input');
    }
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('[data-a]') : null;
      if (!b || b.disabled || !root.contains(b)) return;
      var fn = ACT[b.getAttribute('data-a')] || (X && X.act ? X.act[b.getAttribute('data-a')] : null);
      if (fn) { e.preventDefault(); otTouch(b); fn(b, e); }
    }
    function onInput(e) {
      var t = e.target, kind = t.getAttribute && t.getAttribute('data-in'); if (!kind || !R) return;
      if (kind === 'fill') {
        var ns = t.getAttribute('data-ns'), j = Number(t.getAttribute('data-j'));
        var arr = ns === 'hw' ? R.hv.vals : prepVals(R.lid, ns); arr[j] = t.value;
        var cy = U.hasCyr(t.value) && !t.getAttribute('data-mn');
        t.classList.toggle('bad', cy);
        var w = t.parentNode.querySelector('.l2-cyr');
        if (cy && !w) { var p = doc.createElement('p'); p.className = 'l2-cyr l2-fb l2-bad'; p.setAttribute('role', 'alert'); p.textContent = U.MSG_CYR; t.parentNode.appendChild(p); }
        else if (!cy && w) w.parentNode.removeChild(w);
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
      if (otKey(e)) return;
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
        var open = Array.prototype.filter.call(root.querySelectorAll('.l2-item[data-open]:not(.l2-later) .l2-opts'), function (x) { return x.offsetParent !== null; })[0];   // §26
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
      if (route === 'progress') { global.location.replace('member.html'); return; }   // a2_site v1
      if (route === 'test') return weeklyTest(el);
      if ((m = /^(a2_|b1_|b2_)?[ud]\d/.exec(route))) { var lv0 = m[1] ? m[1].slice(0, 2) : 'a1'; if (lv0 !== LV) { LV = lv0; st.set('lv', LV); } }   // a2_site v1: нээсэн хичээлийн шат
      if ((m = /^((?:a2_|b1_|b2_)?u\d+_\d+)\/hw$/.exec(route))) return homework(el, m[1]);
      if ((m = /^((?:a2_|b1_|b2_)?u\d+_\d+)\/end$/.exec(route))) return finalScreen(el, m[1]);
      if ((m = /^((?:a2_|b1_|b2_)?(?:u\d+_\d+|d\d+(?:_exam(?:_[b-z])?)?))(?:\/(s\w+|kbd|rc2|qz|pb))?$/.exec(route))) return lesson(el, m[1], m[2]);   // b2_site v1: b2_   // b1_site v1: b1_
      return home(el);
    }

    // exam2.js-д өгөх дотоод функцууд (ZTTExam2.attach). Энэ жагсаалтаас өөр зүйлд exam2.js хүрэхгүй.
    var XAPI = {
      P: function () { return P; }, R: function () { return R; }, setR: function (r) { R = r; }, root: function () { return root; }, index: function () { return INDEX; },
      navSeq: function () { return navSeq; }, opts: opts, a2Owner: function () { return a2Owner(); }, U: U, A: A, T: T, player: player, recdb: recdb,
      save: save, ev: ev, call: call, push: push, schedulePush: schedulePush, token: token, paid: paid, today: today,
      meta: meta, order: order, prevOf: prevOf, nextOf: nextOf, isOpen: isOpen, loadLesson: loadLesson, startLesson: startLesson, nav: nav,
      drawStep: drawStep, redrawBody: redrawBody, refresh: refresh, afterAnswer: afterAnswer, S: S, playBtn: playBtn, img: img, announce: announce,
      focusHead: focusHead, offlineCard: offlineCard, lockedView: lockedView, newView: newView, bindRoot: bindRoot, compose: compose, prepVals: prepVals,
      addMissSrs: addMissSrs, markDay: markDay, getRec: getRec, needCheck: needCheck, lineNeed: lineNeed, mmss: mmss, exRec: exRec, noun: noun, checkItem: checkItem,
      LOADING: LOADING, store: st
    };
    var E = {
      a2: { open: function () { return a2Open(); }, owner: function () { return a2Owner(); }, order: function (id) { return ordOf(id); }, level: function () { return LV; } },
      b1: { open: function () { return b1Open(); }, owner: function () { return b1Owner(); }, order: function (id) { return ordOf(id); } },   // b1_site v1
      b2: { open: function () { return b2Open(); }, owner: function () { return b2Owner(); }, order: function (id) { return ordOf(id); } },   // b2_site v1
      ready: ready, show: show, home: home, lesson: lesson, homework: homework, review: review, finalScreen: finalScreen, progress: progress, weeklyTest: weeklyTest,
      _compare: function (a, b) { return compareHtml(a, b); },   // туршилтад
      assess: function () { var x = assessNow(); return { level: x.lv, profile: x.pf, streak: A.streak(P.days, today()), test: testAvail(), plan: dailyPlan(x.pf).tasks }; },
      // Урьдчилсан харагдац, сервер: дүн, дууссан хичээлийг нэгтгэнэ (merge журмаар)
      importAssess: function (d) { d = d || {}; merge({ done: d.done || {}, pos: d.pos || {} }); var ch = mergeAssess(d); save(); return ch; },
      A: A,
      isOpen: isOpen, lockReason: lockReason, nextUp: nextUp, srsDue: srsDue, push: push, pull: pull, flushOutbox: flushOutbox, sync: function () { return sync(); },
      synced: function () { return ready.then(function () { return syncing; }); },
      state: function () { return P; }, view: function () { return R; }, ev: ev, player: player, recdb: recdb, stop: function () { player.stop(); srStop(); },
      paid: paid, storageOk: function () { return !storageBad; },
      reset: function () { st.del('prog'); P = { pos: {}, done: {}, hw: {}, self: {}, prep: {}, srs: {}, hwDraft: {}, outbox: [], ev: [], srv: { unlocked: [] }, att: {}, res: {}, days: {}, tests: [], hist: [], ai: {} }; srvPaid = false; },
      T: T
    };
    return E;
  }

  // audit 2026-12-13 #1: «x/56» = НЭГ функц (Хичээлүүд, Миний булан): дарааллын хичээл дууссан, гэрийн даалгавартай бол илгээсэн
  function lessonsDone(order, metaOf, done, hw) { var x = 0; (order || []).forEach(function (id) { var m = metaOf(id); if (done && done[id] && (!m || !m.hasHw || (hw && hw[id]))) x++; }); return x; }
  global.ZTTL2 = { create: create, util: U, assess: A, lessonsDone: lessonsDone, version: '1.2' };
})(window);
