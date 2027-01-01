/* Zero to Talk — Түвшин тогтоох сорил (place.js, v2).
   Дизайн: review/testbank_design.md §6 (v1.1). Асуулт: place-forms.json (content2/tools/place_build.py).
   v2: pp_fe.md, pp_mn.md, pp_personas.md хяналтын засвар (review/pp_fixes_log.md).
   Нэвтрэлтгүй. Төхөөрөмжид ztt:place2 түлхүүрээр хадгална. Хариултын байрыг оролдлого бүрт холино.
   Дуу тоглуулж чадахгүй хөтөчид сонсох асуултыг дүнгээс хасаж, оноог 12/28-д шилжүүлж тооцно. */
(function (global) {
  'use strict';
  var doc = global.document;
  var KEY = 'ztt:place2';
  var PV = '2';                                   // forms.json-ийн хувилбар өөрчлөгдөхөд нэмнэ (кэш)
  var CFG = global.ZTT_CONFIG || {};
  var PREVIEW = /[?&]preview=1/.test(global.location.search);
  var API = PREVIEW ? '' : (CFG.API_URL || '');
  var BLOCK = { low: ['lm', 'low'], mid: ['lm', 'mh', 'mid'], high: ['mh', 'high'] };
  // Түр хүснэгт (design §6, pl_elt §4): [дээд оноо /28, түвшин]. 'X/Y' нь хоёр түвшний хооронд.
  var TABLE = {
    low:  [[9, 'pre'], [11, 'pre/A1'], [15, 'A1'], [17, 'A1/A2'], [28, 'A2']],
    mid:  [[7, 'pre'], [9, 'pre/A1'], [11, 'A1'], [13, 'A1/A2'], [18, 'A2'], [20, 'A2/B1'], [28, 'B1']],
    high: [[14, 'A2'], [16, 'A2/B1'], [20, 'B1'], [22, 'B1/B2'], [28, 'B2']]
  };
  var ORDER = ['pre', 'A1', 'A2', 'B1', 'B2'];
  var LVL = { 'pre-A1': 0, A1: 1, A2: 2, B1: 3, B2: 4 };
  var FLOOR = { low: 'pre', mid: 'pre', high: 'A2' };
  var BAND_MN = { pre: 'A1 хүрээгүй', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2' };
  var BETWEEN_MN = { 'pre/A1': 'A1 түвшинд ойр', 'A1/A2': 'A1, A2 хоёрын хооронд', 'A2/B1': 'A2, B1 хоёрын хооронд', 'B1/B2': 'B1, B2 хоёрын хооронд' };
  var CAN = {
    pre: 'Та англи хэлний цөөн үг таньж байна. Одоо эхнээс нь дэс дараатай сурч эхлэхэд яг тохиромжтой.',
    A1: 'Та энгийн асуулт, богино бичвэрийг ойлгож, өөрийгөө товч танилцуулж чадна. Одоо өдөр тутмын ярианд хэрэгтэй бэлэн хэллэгээ нэмэх нь чухал.',
    A2: 'Та дэлгүүр, аялал, ажлын энгийн нөхцөлд богино яриа, зурвасыг ойлгож чадна. Харин урт яриаг ойлгох, санаагаа дэлгэрэнгүй хэлэх нь танд хэцүү байж магадгүй.',
    B1: 'Та танил сэдвийн яриа, бичвэрийн гол санааг ойлгож чадна. Энэ түвшинд ажил, аяллын ихэнх нөхцөлд ихэвчлэн ойлголцож чаддаг. Харин хурдан яриа, нарийн санааг ойлгох нь хэцүү байж магадгүй.',
    B2: 'Та урт бичвэр, ярианы гол санаа, далд утгыг ойлгож чадна. Энэ түвшинд ихэнх сэдвээр чөлөөтэй ярилцаж чаддаг. Одоо үг хэллэгээ баяжуулж, алдаа багатай ярих нь чухал.'
  };
  var GROUP = { listening: 'ls', reading: 'rd', grammar: 'gv', vocabulary: 'gv' };
  var GROUP_MN = { ls: 'Сонсох', rd: 'Унших', gv: 'Дүрэм ба үгийн сан' };
  // Зөвлөгөө: [анхан (pre, A1), дунд (A2), ахисан (B1, B2)]
  var ADVICE = {
    ls: ['Өдөр бүр 10 минут энгийн англи яриа сонсож, сонссон үгээ дагаж хэлээрэй.',
         'Богино англи яриаг өдөр бүр 10 минут сонсож, сонссоноо дагаж хэлээрэй.',
         'Англи мэдээ, ярилцлагыг хадмалгүй сонсоод гол санааг нь тэмдэглээрэй.'],
    rd: ['Зар, тэмдэг, цэс зэрэг маш богино бичвэрийг уншаад шинэ үгээ тэмдэглээрэй.',
         'Зар, зурвас зэрэг богино бичвэр уншаад гол санааг нь нэг өгүүлбэрээр хэлж дадаарай.',
         'Англи мэдээ, нийтлэл уншаад гол санааг нь нэг өгүүлбэрээр хэлж дадаарай.'],
    gv: ['Өдөр бүр 10 шинэ үг сурч, чанга хэлж дадаарай.',
         'Доорх тайлбараас алдсан дүрэм, үгээ уншаад, жишээ өгүүлбэр бүрийг өөрийнхөөрөө дахин бичээрэй.',
         'Доорх тайлбараас алдсан дүрэм, үгээ уншаад, жишээ өгүүлбэр бүрийг өөрийнхөөрөө дахин бичээрэй.'],
    sp: 'Сурсан хэллэгээ чанга хэлж, утсандаа бичлэг хийн сонсож дадаарай.',
    more: [['Өдөр бүр 20 минут тогтмол хичээллээрэй. Анхан шатны сургалтыг эхнээс нь үзээрэй.', 'Шинэ үгээ өдөр бүр чанга хэлж давтаарай.'],
           ['Долоо хоногт 3 удаа 20 минут англиар уншиж, сонсоорой.', 'Шинэ үг, хэллэгээ дэвтэртээ тэмдэглээд дараа өдөр нь давтаарай.'],
           ['Долоо хоногт 3 удаа 20 минут англиар уншиж, сонсоорой.', 'Шинэ үг, хэллэгээ дэвтэртээ тэмдэглээд дараа өдөр нь давтаарай.']]
  };
  var UA = global.navigator.userAgent || '', AND = /Android/i.test(UA);
  var INAPP = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(UA);

  var root, data, st, say, lockUntil = 0, shareBlob = null;

  /* ---------- туслах ---------- */
  function el(tag, attrs, kids) {
    var e = doc.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'on') for (var ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b lang="en">$1</b>').replace(/\n/g, '<br>'); }
  function rng(seed) {
    var h = 1779033703 ^ seed.length;
    for (var i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
      var t = (h += 0x6D2B79F5); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function save() { try { global.localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function okForm(f) { return !!(data && data.forms && data.forms[f] && data.forms[f].length); }
  // Хуучин, эвдэрсэн хадгалалтыг шалгана (pp_fe 2). data ачаалсны дараа л дуудна.
  function valid(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    p.forms = Array.isArray(p.forms) ? p.forms.filter(okForm) : [];
    if (p.last && !(p.last.band in BAND_MN && typeof p.last.t === 'number')) p.last = null;
    var fi = okForm(p.form) ? data.forms[p.form] : null;
    var known = !!fi && p.dv === data.v && Array.isArray(p.items) && p.items.length > 0 &&
      p.items.every(function (id) { return fi.some(function (it) { return it.id === id; }); });
    if (!p.ans || typeof p.ans !== 'object') p.ans = {};
    if (!p.skip || typeof p.skip !== 'object') p.skip = {};
    if (!p.plays || typeof p.plays !== 'object') p.plays = {};
    if (p.stage === 1 || p.stage === 2) {
      if (!(known && typeof p.j === 'number' && p.j >= 0 && p.n1 > 0 && (p.stage === 1 || TABLE[p.route]))) { p.stage = 0; p.items = []; }
    }
    if (p.res && !(p.res.band in BAND_MN && TABLE[p.res.route] && p.res.pct && Array.isArray(p.res.weak))) { p.res = null; p.report = false; }
    if (p.res && !known) { p.report = false; p.stale = true; }
    if (p.stage === 3 && !p.res) p.stage = 0;
    return p;
  }
  function load() { try { return valid(JSON.parse(global.localStorage.getItem(KEY) || 'null')); } catch (e) { return null; } }
  function post(body, ms) {
    if (!API) return Promise.resolve({ ok: false, error: 'noapi' });
    var ctl = global.AbortController ? new global.AbortController() : null, tm;
    var opt = { method: 'POST', body: JSON.stringify(body) };
    if (ctl) opt.signal = ctl.signal;
    if (body.action === 'placeStat') opt.keepalive = true;
    var p = global.fetch(API, opt)
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return { ok: false, error: 'busy' }; } })
      .catch(function () { return { ok: false, error: 'net' }; });
    var to = new Promise(function (res) { tm = setTimeout(function () { if (ctl) ctl.abort(); res({ ok: false, error: 'net' }); }, ms || 15000); });
    return Promise.race([p, to]).then(function (r) { clearTimeout(tm); return r; });
  }
  function stat(ev, extra) {
    var b = { action: 'placeStat', ev: ev, form: st && st.form };
    if (extra) for (var k in extra) b[k] = extra[k];
    if (PREVIEW) { if (global.console) global.console.log('[place] ' + JSON.stringify(b)); return; }
    post(b, 8000);
  }
  // Он сарын ард залгах «-аас» нөхцөл (pp_mn A1).
  function abl(n) { var u = n % 10; if (u === 0) return n === 20 ? '-иос' : '-аас'; return ['', '-ээс', '-оос', '-аас', '-өөс', '-аас', '-гаас', '-гоос', '-аас', '-өөс'][u]; }
  function fromDate(t) { var d = new Date(t); return (d.getMonth() + 1) + '-р сарын ' + d.getDate() + abl(d.getDate()) + ' хойш'; }
  function bandName(r) { return r.between ? BETWEEN_MN[r.between] : BAND_MN[r.band]; }
  function tier(b) { return b === 'pre' || b === 'A1' ? 0 : b === 'A2' ? 1 : 2; }
  function focusTop() { var h = root.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } } global.scrollTo(0, 0); }

  /* ---------- дуу: хөтчийн англи дуу (mp3 бэлэн болохоор <audio>-аар солино) ---------- */
  function makeSay() {
    var S = global.speechSynthesis, voices = [];
    var L = function (v) { return String(v.lang || '').replace('_', '-').toLowerCase(); };
    var lv = function () { try { voices = S.getVoices() || []; } catch (e) {} };
    if (S) { lv(); try { S.addEventListener('voiceschanged', lv); } catch (e) {} }
    var gen = 0, wd = null, keep = [];
    function pick(code) {
      if (!voices.length) lv();
      var lang = /2$/.test(code) ? 'en-us' : 'en-gb', fem = code.charAt(0) === 'W';
      var c = voices.filter(function (v) { return L(v) === lang; });
      if (!c.length) c = voices.filter(function (v) { return /^en/.test(L(v)); });
      var g = c.filter(function (v) { return fem ? /female|woman|samantha|serena|kate|libby|sonia|zira|aria|jenny|karen|moira/i.test(v.name) : /\bmale|daniel|arthur|ryan|guy|david|alex|fred|oliver|thomas/i.test(v.name) && !/female/i.test(v.name); });
      return { v: (g[0] || c[fem ? 0 : Math.min(1, c.length - 1)] || null), lang: lang === 'en-us' ? 'en-US' : 'en-GB' };
    }
    var f = function (lines, cb) {   // cb(heard) — heard: дор хаяж нэг мөр дуугарсан эсэх
      var my = ++gen; clearTimeout(wd);
      if (!S || !global.SpeechSynthesisUtterance) { f.broken = true; if (cb) setTimeout(function () { cb(false); }, 0); return; }
      var k = 0, heard = false;
      try {
        if (S.speaking || S.pending) S.cancel();
        if (S.paused) S.resume();
        var next = function () {
          if (my !== gen) return;
          if (k >= lines.length) { keep = []; if (!heard) f.broken = true; if (cb) cb(heard); return; }
          var ln = lines[k++], p = pick(ln[0]), u = new global.SpeechSynthesisUtterance(ln[1]), fired = false, started = false;
          u.lang = p.lang; if (p.v) u.voice = p.v; u.rate = 0.95; keep = [u];
          var go = function () { if (fired || my !== gen) return; fired = true; clearTimeout(wd); setTimeout(next, 450); };
          wd = setTimeout(go, 2500 + ln[1].split(/\s+/).length * 650);
          u.onstart = function () { started = true; heard = true; };
          u.onend = function () { if (started) heard = true; go(); };
          u.onerror = go;
          S.speak(u);
        };
        next();
      } catch (e) { f.broken = true; if (cb) setTimeout(function () { cb(false); }, 0); }
    };
    f.cancel = function () { gen++; clearTimeout(wd); keep = []; try { if (S) S.cancel(); } catch (e) {} };
    f.ok = !!(S && global.SpeechSynthesisUtterance);
    f.broken = !f.ok;
    return f;
  }

  /* ---------- оролдлого ---------- */
  function formItems() { return (data.forms && data.forms[st.form]) || []; }
  function byId(id) { var a = formItems(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  // Хөнгөнөөс хүнд рүү (pp_personas I1); нэг түвшин дотроо сонсох, унших, дүрэм ээлжилнэ.
  function itemsOf(slots) {
    var r = rng(st.id + slots.join(''));
    var a = formItems().filter(function (it) { return slots.indexOf(it.slot) >= 0 && !(it.say && st.noaudio); });
    a = shuffle(a, r);
    var out = [];
    [0, 1, 2, 3, 4].forEach(function (lv) {
      var g = { ls: [], rd: [], gv: [] };
      a.forEach(function (it) { if (LVL[it.lvl] === lv) g[GROUP[it.skill]].push(it); });
      var keys = shuffle(['ls', 'rd', 'gv'], r), n = g.ls.length + g.rd.length + g.gv.length, got = 0;
      while (got < n) keys.forEach(function (k) { if (g[k].length) { out.push(g[k].shift()); got++; } });
    });
    return out.map(function (x) { return x.id; });
  }
  function newAttempt(noaudio) {
    var prev = load();
    var done = (prev && prev.forms) || [];
    var order = Object.keys(data.forms).filter(okForm).sort();
    var left = order.filter(function (f) { return done.indexOf(f) < 0; });
    if (!left.length) left = order.filter(function (f) { return !(prev && prev.last && prev.last.form === f); });
    if (!left.length) left = order;
    var id = String(Date.now()) + Math.random().toString(36).slice(2, 8);
    var r = rng(id);
    st = { v: 2, dv: data.v, id: id, form: left[Math.floor(r() * left.length)], t0: Date.now(), stage: 1, j: 0, route: null,
      items: [], ans: {}, skip: {}, plays: {}, auto: 0, noaudio: !!noaudio, forms: done, last: prev && prev.last, res: null, report: false,
      pendingLead: prev && prev.pendingLead };
    st.items = itemsOf(['s1']); st.n1 = st.items.length;
    save();
  }
  function optsOf(it) { return shuffle(it.opts, rng(st.id + it.id)); }
  function live(ids) { return ids.filter(function (id) { return !st.skip[id]; }); }
  function raw(ids) { return ids.filter(function (id) { var it = byId(id); return it && st.ans[id] === it.a; }).length; }
  function scaled(ids, of) { var l = live(ids); return l.length ? Math.round(raw(l) * of / l.length) : 0; }
  function n2() { return st.items.length - st.n1; }

  function finish(quick) {
    var ids = quick ? st.items.slice(0, st.n1) : st.items, total = scaled(ids, 28);
    var band = 'pre', between = null, t = TABLE[st.route];
    for (var i = 0; i < t.length; i++) if (total <= t[i][0]) { band = t[i][1]; break; }
    if (band.indexOf('/') > 0) { between = band; band = band.split('/')[0]; }
    var sk = { ls: [0, 0], rd: [0, 0], gv: [0, 0] };
    live(ids).forEach(function (id) { var it = byId(id), g = GROUP[it.skill]; sk[g][1]++; if (st.ans[id] === it.a) sk[g][0]++; });
    var pct = {}; for (var k in sk) pct[k] = sk[k][1] ? Math.round(100 * sk[k][0] / sk[k][1]) : null;
    var lsP = sk.ls[1] ? 100 * sk.ls[0] / sk.ls[1] : null;
    var other = (sk.rd[0] + sk.gv[0]) / Math.max(1, sk.rd[1] + sk.gv[1]) * 100;
    var lowered = false;
    if (!between && lsP !== null && sk.ls[1] >= 5 && other - lsP >= 30 - 1e-9 && ORDER.indexOf(band) >= 1 && ORDER.indexOf(band) > ORDER.indexOf(FLOOR[st.route])) {
      band = ORDER[ORDER.indexOf(band) - 1]; lowered = true;
    }
    var skLs = ids.filter(function (id) { var it = byId(id); return st.skip[id] && it && GROUP[it.skill] === 'ls'; }).length, noLs = false;
    if (skLs >= 3 && !lowered) {   // 2027-01-01: сонсох 3+ асуулт алгассан бол сонсох чадвар тодорхойгүй → нэг түвшин доош (between бол доод тал нь аль хэдийн)
      if (between) { noLs = true; }
      else if (ORDER.indexOf(band) >= 1) { band = ORDER[ORDER.indexOf(band) - 1]; noLs = true; }
    }
    var weak = ['ls', 'rd', 'gv'].filter(function (g) { return pct[g] !== null && pct[g] < 80; })
      .sort(function (a, b) { return pct[a] - pct[b]; });
    try { global.localStorage.setItem('ztt:level', JSON.stringify(band === 'B2' ? 'B2' : band === 'B1' ? 'B1' : 'A1')); } catch (e) {}   // core4: Анхан шат = A1   // offer_v2: шат → «Дасгал», «Миний булан»
    try { var tk0 = JSON.parse(global.localStorage.getItem('ztt:token') || 'null'); if (API && tk0) fetch(API, { method: 'POST', body: JSON.stringify({ action: 'offer', op: 'level', token: tk0, band: between || band }) }).catch(function () {}); } catch (e) {}
    st.res = { band: band, between: between, total: total, route: st.route, pct: pct, weak: weak, lowered: lowered, noLs: noLs, skLs: skLs, nols: sk.ls[1] === 0, t1: Date.now(), quick: !!quick };
    if (st.forms.indexOf(st.form) < 0) st.forms.push(st.form);
    st.last = { band: band, t: Date.now(), form: st.form };
    st.stage = 3; save();
    stat('pt_result', { band: between || band, total: total, route: st.route, mins: Math.round((Date.now() - st.t0) / 60000) });
  }

  /* ---------- дэлгэцүүд ---------- */
  function shell(kids) { if (say && say.cancel) say.cancel(); root.innerHTML = ''; kids.forEach(function (k) { if (k) root.appendChild(k); }); focusTop(); }
  function progress() {
    var of = st.n1 + (st.stage === 1 ? Math.round(16 * st.n1 / 12) : n2());
    var n = st.stage === 1 ? st.j : st.n1 + st.j;
    var lab = (st.stage === 1 ? '1' : '2') + '-р хэсэг (2 хэсгээс) · ' + (n + 1) + '/' + of + '-р асуулт';
    return el('div', { class: 'pl-prog' }, [
      el('div', { class: 'pl-prog-t', text: lab }),
      el('div', { class: 'pl-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(of), 'aria-valuenow': String(n), 'aria-valuetext': (n + 1) + '/' + of + '-р асуулт', 'aria-label': 'Ахиц' },
        [el('span', { style: 'width:' + Math.round(100 * n / of) + '%' })])
    ]);
  }
  function appName() { return /Instagram/i.test(UA) ? 'Instagram' : /Messenger|FB_IAB\/MESSENGER/i.test(UA) ? 'Messenger' : /Line\//i.test(UA) ? 'Line' : 'Facebook'; }
  function chromeLink() {
    if (!AND) return null;
    var href = 'intent://' + global.location.host + global.location.pathname + global.location.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(global.location.href) + ';end';
    return el('a', { class: 'pl-btn l2-primary', href: href, text: 'Chrome хөтчөөр нээх', on: { click: function () { stat('pt_inapp', { to: 'chrome' }); } } });
  }
  // Дуугүй хөтөч эсвэл дотоод хөтөч: «Эхлэх»-ээс ДЭЭР (pp_personas C2).
  function audioGate(onStart) {
    var nos = !say.ok;
    if (!INAPP && !nos) return null;
    var box = el('div', { class: 'l2-note pl-gate', role: 'note' });
    box.appendChild(el('p', { html: INAPP ? '<b>Та энэ хуудсыг ' + esc(({ Facebook: 'Фэйсбүүк', Messenger: 'Мессенжер', Instagram: 'Инстаграм' })[appName()] || appName()) + ' дотор нээсэн байна.</b> Сонсох асуулт дуугарахгүй байж магадгүй. Эхлэхээсээ өмнө баруун дээд буланд байгаа <b>⋯</b> товчийг дараад «Open in browser» эсвэл «Хөтчөөр нээх» гэснийг сонгоорой.'
      : '<b>Энэ хөтөч англи дуу тоглуулж чадахгүй байна.</b> Сорилоо Chrome эсвэл Safari хөтчөөр нээгээрэй.' }));
    var c = chromeLink(); if (c) box.appendChild(c);
    if (nos) box.appendChild(el('button', { type: 'button', class: 'l2-link', text: 'Сонсох асуултгүйгээр үргэлжлүүлэх', on: { click: function () { onStart(true); } } }));
    return box;
  }

  function intro() {
    var prev = load();
    var resume = prev && (prev.stage === 1 || prev.stage === 2) && prev.items && prev.items.length;
    var begin = function (noaudio) {
      newAttempt(noaudio);
      stat('pt_start', { inapp: INAPP ? 1 : 0, tts: say.ok ? 1 : 0, noaudio: noaudio ? 1 : 0 });
      question();
    };
    var kids = [el('h1', { class: 'l2-h pl-h1', text: 'Таны англи хэл ямар түвшинд байна вэ?' })];
    kids.push(el('div', { class: 'l2-card' }, [
      el('p', { html: '<b>4–12 минут үргэлжилнэ. Үнэгүй, бүртгүүлэх шаардлагагүй.</b> Англи хэлийг дөнгөж эхэлж байгаа бол 4 минут орчим болно.' }),
      el('ul', { class: 'pl-ul' }, [
        el('li', { text: 'Сонсох, унших, дүрэм ба үгийн сангийн 12–28 асуулт. Асуултууд хөнгөнөөс хүнд рүү явна. Бүгдийг мэдэх шаардлагагүй.' }),
        el('li', { text: 'Ярих, бичих чадварыг энэ сорил шалгадаггүй. Тиймээс дүнг урьдчилсан үнэлгээ гэж үзээрэй.' }),   // 12-29 эзэн: ChatGPT-ийн санал
        el('li', { text: 'Хариултаа сонгомогц дараагийн асуулт гарна. Буцаж засах боломжгүй.' }),
        el('li', { text: 'Мэдэхгүй бол таамаглахын оронд «Мэдэхгүй байна» гэсэн товчийг дараарай. Тэгвэл таны түвшин илүү үнэн гарна.' }),
        el('li', { text: 'Чихэвч зүүж, чимээгүй газар хийхийг зөвлөж байна.' })
      ]),
      el('button', { class: 'l2-primary l2-wide', type: 'button', text: resume ? 'Үргэлжлүүлэх' : 'Эхлэх', on: { click: function () {
        if (resume) { st = prev; question(); return; }
        begin(!say.ok);
      } } }),
      resume ? el('button', { class: 'l2-link', type: 'button', text: 'Шинээр эхлэх', on: { click: function () {
        if (!global.confirm('Эхлүүлсэн сорил тань устах уу?')) return; begin(!say.ok);
      } } }) : null,
      el('p', { class: 'l2-mute', text: 'Энэ сорил таны ойролцоо түвшинг тогтооно. Албан ёсны шалгалтын дүн биш.' })
    ]));
    kids.push(audioGate(begin));
    if (prev && prev.last && !resume) {
      var nextOk = prev.last.t + 7 * 864e5;
      kids.push(el('div', { class: 'l2-card l2-soft' }, [
        el('p', { html: 'Өмнөх сорилоор таны ойролцоо түвшин <b>' + esc(BAND_MN[prev.last.band]) + '</b> гарсан.' + (Date.now() < nextOk ? ' ' + esc(retakeText(prev.last.t)) : '') }),
        prev.res ? el('button', { type: 'button', text: 'Өмнөх дүнгээ харах', on: { click: function () { st = prev; result(); } } }) : null
      ]));
    }
    shell(kids);
  }
  function retakeText(t1) { return 'Дахин өгөхөөсөө өмнө 7 хоног хичээллээрэй. ' + fromDate(t1 + 7 * 864e5) + ' дахин өгвөл ахицаа тод харна. Дахин өгөхөд өөр асуулт гарна.'; }

  function question() {
    if (st.stage === 3) { result(); return; }
    var it = byId(st.items[(st.stage === 1 ? 0 : st.n1) + st.j]);
    if (!it) { st.stage = 0; save(); intro(); return; }
    var kids = [progress(), el('h2', { class: 'l2-instr pl-instr', text: it.instr })];
    var card = el('div', { class: 'l2-card' });
    if (it.say) {
      var used = st.plays[it.id] || 0, busy = false;
      var btn = el('button', { class: 'l2-primary', type: 'button' });
      var label = function () {
        btn.textContent = used === 0 ? '▶ Сонсох' : used === 1 ? '▶ Дахин сонсох (1 удаа үлдсэн)' : 'Хоёр удаа сонссон';
        if (used >= 2) btn.setAttribute('aria-disabled', 'true');
      };
      label();
      var noSound = el('div', { hidden: true });
      noSound.appendChild(el('p', { class: 'l2-note', text: 'Дуу гарсангүй. Утасныхаа дууны түвшин, чимээгүй горимын товчийг шалгаад дахин дараарай. Дуу гарахгүй хэвээр бол энэ асуултыг алгасаарай. Алгассан асуулт дүнд тооцогдохгүй.' }));
      btn.addEventListener('click', function () {
        if (busy || used >= 2) return;
        busy = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Тоглуулж байна…';
        say(it.say, function (heard) {
          busy = false; btn.removeAttribute('aria-disabled');
          if (heard) { used++; st.plays[it.id] = used; save(); noSound.hidden = true; } else noSound.hidden = false;
          label();
        });
      });
      card.appendChild(el('div', { class: 'l2-row' }, [btn, el('span', { class: 'l2-mute', text: 'Хоёр удаа сонсож болно.' })]));
      card.appendChild(noSound);
      // 2027-01-01: «алгасах» зөвхөн дуу гараагүй үед (эсвэл дуугүй горимд) харагдана — санаатай алгасаад өндөр түвшин авахаас сэргийлнэ
      var skipBtn = el('button', { type: 'button', class: 'l2-link', text: 'Дуу гарахгүй байна, алгасах', on: { click: function () {
        if (Date.now() < lockUntil) return;
        st.skip[it.id] = 1; stat('pt_nosound'); answer(it, null, true);
      } } });
      if (!(st.noaudio || !say.ok)) noSound.appendChild(skipBtn); else card.appendChild(skipBtn);
    }
    if (it.text) card.appendChild(el('div', { class: 'pl-text', lang: 'en', html: md(it.text) }));
    card.appendChild(el('p', { class: 'pl-q', id: 'pl-q', lang: 'en', html: md(it.q) }));
    var list = el('div', { class: 'pl-opts', role: 'group', 'aria-labelledby': 'pl-q' });
    optsOf(it).forEach(function (o) {
      list.appendChild(el('button', { type: 'button', class: 'pl-opt', lang: 'en', text: o, on: { click: function (e) { pickAns(it, o, e.currentTarget); } } }));
    });
    list.appendChild(el('button', { type: 'button', class: 'pl-opt pl-dk', text: 'Мэдэхгүй байна', on: { click: function (e) { pickAns(it, null, e.currentTarget); } } }));
    card.appendChild(list);
    kids.push(card);
    shell(kids);
    lockUntil = Date.now() + 400;
    // нэг даралт: өмнөх товчны дараа сонсох асуултын дуу өөрөө нэг удаа тоглоно (try_place_patch.py)
    if (it.say && !st.plays[it.id] && say.ok && !st.noaudio && btn) setTimeout(function () { if (btn.isConnected) btn.click(); }, 350);
  }
  // Сонгосон хариултыг 250 мс тодруулаад дараагийнх руу шилжинэ (pp_personas I10, pp_fe 4).
  function pickAns(it, o, b) {
    if (Date.now() < lockUntil) return;
    lockUntil = Date.now() + 10000;
    if (b) { b.classList.add('pl-sel'); b.setAttribute('aria-pressed', 'true'); }
    setTimeout(function () { answer(it, o); }, 250);
  }

  function answer(it, o, skipped) {
    if (say.cancel) say.cancel();
    st.ans[it.id] = skipped ? null : o; st.j++;
    if (st.stage === 1) {
      // Эхлэн суралцагчид: A1, A2 асуултын дараа оноо ≤1, «Мэдэхгүй» ≥3 бол үлдсэн B1, B2 асуултыг алдсанд тооцоод алгасна (I2).
      var done = st.items.slice(0, st.j), low = done.every(function (id) { var x = byId(id); return LVL[x.lvl] <= 2; });
      var nextIt = st.j < st.n1 ? byId(st.items[st.j]) : null;
      var dk = done.filter(function (id) { return st.ans[id] === null && !st.skip[id]; }).length;
      if (nextIt && low && LVL[nextIt.lvl] >= 3 && raw(done) <= 1 && dk >= 3) {
        for (var q = st.j; q < st.n1; q++) st.ans[st.items[q]] = null;
        st.auto = st.n1 - st.j; st.j = st.n1;
      }
      if (st.j >= st.n1) {
        var s = scaled(st.items.slice(0, st.n1), 12);
        st.route = s <= 4 ? 'low' : s <= 8 ? 'mid' : 'high';
        st.items = st.items.slice(0, st.n1).concat(itemsOf(BLOCK[st.route]));
        st.stage = 2; st.j = 0; save(); stat('pt_s1', { route: st.route });
        // try_place_patch.py: эхний хэсгээр «low» бол дүнг шууд гаргана (бүх мөр нь A2 ба түүнээс доош = Анхан шат). 2-р хэсэг сонголтоор.
        if (st.route === 'low') { stat('pt_quick'); finish(true); result(); return; }
        midway(); return;
      }
    } else if (st.j >= n2()) { stat('pt_s2'); finish(); result(); return; }
    save(); question();
  }

  function midway() {
    var n = n2();
    shell([
      el('h1', { class: 'l2-h pl-h1', text: 'Хагас нь дууслаа!' }),
      el('div', { class: 'l2-card' }, [
        st.auto ? el('p', { text: 'Дараагийн ' + st.auto + ' асуулт таны одоогийн түвшнээс хүнд байсан тул бид алгаслаа.' }) : null,
        el('p', { text: 'Эхний хэсэгт бүх түвшний асуулт байсан тул хүнд санагдсан байж магадгүй. Бид таны хариултад тохируулан хоёр дахь хэсгийн асуултыг сонголоо.' }),
        el('p', { text: 'Үлдсэн ' + n + ' асуултад 6–8 минут орчим зарцуулна.' }),
        el('button', { class: 'l2-primary l2-wide', type: 'button', text: 'Үргэлжлүүлэх', on: { click: question } })
      ])
    ]);
  }

  function bandWord(p) { return p === null ? 'дүнгүй' : p >= 80 ? 'Сайн' : p >= 50 ? 'Дунд' : 'Илүү анхаарах'; }

  // try_place_patch.py: нэг шатлал (эзэн 2026-12-06 22:44, core4) — Анхан A1, Суурь A2, Дунд B1, Ахисан B2. Үнэ, бэлэн хичээлийн тоо, буцаалтгүй;
  // төлбөр нээгдээгүй бол жинхэнэ цахим шуудангийн маягт; Facebook доторх хөтөчид төлбөрийн товчгүй (Chrome хөтчөөр нээх).
  var NOTE_KEY = 'ztt:notify';
  function triedTry() { try { return !!((JSON.parse(global.localStorage.getItem('ztt:l2:prog') || '{}').done || {}).u0_0); } catch (e) { return false; } }
  function fromTry() { return /[?&]src=try\b/.test(global.location.search) || triedTry(); }
  function chromeTo(path) {
    if (!AND) return null;
    var url = global.location.origin + global.location.pathname.replace(/[^/]*$/, '') + path;
    var href = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
    return el('a', { class: 'pl-btn l2-primary', href: href, text: 'Chrome хөтчөөр нээх', on: { click: function () { stat('pt_inapp', { to: 'chrome' }); } } });
  }
  function idxInfo(cb) {   // нийтлэгдсэн сургалтын хичээлийн тоо, 7-р бүлэг нийтлэгдсэн эсэх
    global.fetch('lessons2/index.json', { cache: 'no-cache' }).then(function (x) { return x.json(); }).then(function (ix) {
      var o = ix.order || [];
      cb(o.filter(function (id) { return /^u\d+_\d+$/.test(id); }).length, o.some(function (id) { return /^u7_/.test(id); }));
    }).catch(function () {});
  }
  function notifyForm(band, label) {
    var wrap = el('div', { class: 'pl-notify' });
    var done = function () {
      wrap.innerHTML = '';
      wrap.appendChild(el('p', { class: 'l2-good', text: 'Бид таны цахим шуудангийн хаягийг хүлээн авлаа. Нээгдэхэд нь бид танд мэдэгдэнэ.' }));
    };
    var noted = false; try { noted = global.localStorage.getItem(NOTE_KEY) === '1'; } catch (e) {}
    if (noted || (st && st.report)) { done(); return wrap; }
    var f = el('form', { novalidate: true });
    var inp = el('input', { type: 'email', id: 'pl-nmail', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', placeholder: 'bold@gmail.com' });
    var hp = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', class: 'pl-hp', 'aria-hidden': 'true' });
    var ok = el('input', { type: 'checkbox', id: 'pl-nok' });
    var msg = el('p', { class: 'pl-err', role: 'alert' });
    var btn = el('button', { class: 'pl-btn l2-primary', type: 'submit', text: label });
    f.appendChild(el('label', { for: 'pl-nmail', class: 'pl-lab', text: 'Нээгдэхэд нь танд мэдэгдэхийн тулд цахим шуудангийн хаягаа үлдээгээрэй.' }));
    f.appendChild(inp); f.appendChild(hp);
    f.appendChild(el('label', { class: 'pl-check' }, [ok, el('span', { text: 'Zero to Talk сургалтын тухай мэдээг цахим шуудангаар авахыг зөвшөөрч байна. Хүссэн үедээ татгалзаж болно.' })]));
    f.appendChild(msg); f.appendChild(btn);
    var bad = function (t, x) { msg.textContent = t; x.focus(); }, clicked = false;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      if (!clicked) { clicked = true; stat('pt_notify_click', { to: 'email' }); }
      var m = inp.value.trim();
      if (/[^\x21-\x7E]/.test(m)) return bad('Хаягаа латин үсгээр бичээрэй. Гарын хэлээ англи болгоорой.', inp);
      if (!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(m)) return bad('Цахим шуудангийн хаягаа зөв бичээрэй. Жишээ нь: bold@gmail.com', inp);
      if (!ok.checked) return bad('Танд мэдэгдэхийн тулд зөвшөөрлийн нүдийг тэмдэглээрэй.', ok);
      btn.disabled = true; btn.textContent = 'Илгээж байна…'; msg.textContent = '';
      post({ action: 'placeLead', email: m, band: band, consent: true, hp: hp.value, src: 'notify' }).then(function (res) {
        if (res && res.ok) { stat('pt_notify', { to: 'email' }); try { global.localStorage.setItem(NOTE_KEY, '1'); } catch (e2) {} done(); return; }
        btn.disabled = false; btn.textContent = label;
        bad(res && (res.error === 'email' || res.error === 'consent') ? 'Энэ хаягийг хүлээн авсангүй. Шалгаад дахин оролдоорой.' : 'Илгээж чадсангүй. Интернэтээ шалгаад дахин оролдоорой.', inp);
      });
    });
    wrap.appendChild(f);
    wrap.appendChild(el('a', { class: 'pl-btn pl-sec', href: 'https://m.me/zerototalk.mn', rel: 'noopener', text: 'Фэйсбүүк хуудсанд зурвас үлдээх', on: { click: function () { stat('pt_notify_click', { to: 'msg' }); } } }));
    return wrap;
  }
  function route(r) {
    var b = r.band, box = el('div', { class: 'l2-card l2-soft' });
    var live = (global.ZTT_CONFIG || {}).L2_PAY_LIVE === true, tried = triedTry();
    var tryLink = function () {
      return el('a', { class: 'pl-btn pl-sec', href: 'lesson2.html#u0_0', text: tried ? 'Туршилтын хичээлийг дахин үзэх' : 'Үнэгүй туршилтын хичээл үзэх · 5 минут', on: { click: function () { stat('pt_try_click'); } } });
    };
    if (b === 'pre' || b === 'A1' || b === 'A2' || b === 'B1' || b === 'B2') {
      box.appendChild(el('h2', { text: r.noTest ? 'Анхан шат (A1)' : ({ A2: 'Танд Суурь шат (A2) тохирно', B1: 'Танд Дунд шат (B1) тохирно', B2: 'Танд Ахисан шат (B2) тохирно' })[b] || 'Танд Анхан шатны сургалт тохирно' }));
      if (!r.noTest && ({ A2: 1, B1: 1, B2: 1 })[b]) box.appendChild(el('p', { class: 'l2-note', text: ({ A2: 'Таны дүн A2 түвшинд хүрсэн байна. Суурь шатнаас эхлээрэй. Нэг эрх бүх шатыг нээх тул Анхан шатыг давтлага болгон үзэж ч болно.', B1: 'Таны дүн B1 түвшинд хүрсэн байна. Дунд шатнаас эхлээрэй. Нэг эрх бүх шатыг нээх тул Суурь шатыг давтлага болгон үзэж ч болно.', B2: 'Таны дүн B2 түвшинд хүрсэн байна. Ахисан шатнаас эхлээрэй. Нэг эрх бүх шатыг нээх тул Дунд шатыг давтлага болгон үзэж ч болно.' })[b] }));   // C-M8: сорил өгөөгүй хүнд «тохирно» гэхгүй
      if (fromTry()) box.appendChild(el('p', { text: 'Сургалтын хичээл бүр туршилтын хичээлтэй адил явагдана. Та дүрмийг ойлгож, дадлага хийгээд, англиар ярьж бичлэг хийнэ.' }));
      if (!({ A2: 1, B1: 1, B2: 1 })[b] || r.noTest) box.appendChild(el('p', { text: 'Анхан шат нь A1 түвшинд тохирно. Та англиар өөрийгөө, гэр бүлээ танилцуулж, хоол захиалж, зам асууж сурна. Гэрийн даалгаврын бичлэг бүрийг хиймэл оюун сонсоод алдааг тань монголоор тайлбарлана.' }));
      box.appendChild(el('p', { class: 'pl-price', html: '<b style="white-space:nowrap">39 900₮</b> · нэг удаа төлнө · насан туршийн эрх' }));
      // «Яаж төлөх вэ?» (эзэн 2026-12-05): нэг эх бичвэр content2/tools/pay_copy.py
      var pd = el('details', { class: 'pl-pay', id: 'pl-pay' }, [el('summary', { text: "Яаж төлөх вэ?" })]);
      if (!live) pd.appendChild(el('p', { class: 'l2-mute', text: "Төлбөр удахгүй нээгдэнэ. Төлөх алхам, дансны мэдээлэл төлбөр нээгдмэгц энд гарна." }));   // дансны мэдээлэл зөвхөн төлбөр нээлттэй үед
      if (live) pd.appendChild(el('ol', {}, ["«Эрх авах» товчийг дараад Google бүртгэлээрээ нэвтэрнэ.", "Дэлгэцэнд таны захиалгын код, төлөх дүн гарна.", "Хаан банкны дансанд 39 900₮ шилжүүлнэ. Найзын урилгаар орсон бол 36 900₮. Дансны дугаар: MN610005005313179146. Хүлээн авагч: Цээням Оюунтунгалаг.", "Гүйлгээний утгад зөвхөн захиалгын код, утсаа бичнэ.", "Бид төлбөрийг ихэвчлэн 1 цагийн дотор шалгаж баталгаажуулна (орой 22:00-аас хойш шилжүүлсэн бол маргааш өглөө). Баталгаажмагц бүх хичээл, хэсэг танд насан туршдаа нээгдэж, цахим шуудангаар мэдэгдэнэ."].map(function (t) { return el('li', { text: t }); })));
      box.appendChild(pd);
      // хичээлийн тоо бичихгүй (site_fix H2): Анхан шатны хичээлийн тоо нэг газар — нүүр хуудас, path.html «56 хичээл»
      var u7 = el('p', { class: 'l2-mute' }); u7.hidden = true; box.appendChild(u7);
      idxInfo(function (n, has7) {
        if (!has7 && fromTry()) { u7.textContent = 'Туршилтын хичээл Анхан шатны 7-р бүлгийнх. 7-р бүлгийг удахгүй нийтэлнэ.'; u7.hidden = false; }
      });
      box.appendChild(el('p', { class: 'l2-mute', text: 'Бид төлсөн төлбөрийг буцааж олгодоггүй. Тиймээс эхлээд туршилтын хичээлийг үзэж шийдээрэй.' }));
      if (live && INAPP) {
        box.appendChild(el('p', { class: 'l2-note', text: 'Төлбөр төлөхийн тулд энэ хуудсыг Chrome эсвэл Safari хөтчөөр нээгээрэй.' + (r.noTest ? '' : ' Таны түвшин шинэ хөтөчид дамжина.') }));
        var c = chromeTo(r.noTest ? 'place.html?lvl=1&src=try' : 'place.html?r=' + encodeURIComponent(b) + '&src=try');
        box.appendChild(c || el('p', { text: 'Баруун дээд буланд байгаа ⋯ товчийг дараад «Open in browser» эсвэл «Хөтчөөр нээх» гэснийг сонгоорой.' }));
      } else if (live) {
        box.appendChild(el('a', { class: 'pl-btn l2-primary', href: 'index.html?pay=les#une', text: "Эрх авах — 39 900₮", on: { click: function () { stat('pt_buy_click', { to: 'buy' }); } } }));
      } else {
        box.appendChild(el('p', { class: 'l2-note', text: 'Төлбөрийн хэсэг удахгүй нээгдэнэ.' }));
        // C-D13: тайлангийн маягт (gate) энэ хуудсанд байгаа бол хаягийг нэг л удаа асууна
        box.appendChild(!r.noTest && st && st.res && !st.report ? el('p', { class: 'l2-mute', id: 'pl-once', text: 'Доорх «Тайлангаа нээх» хэсэгт цахим шуудангийн хаягаа үлдээвэл төлбөрийн хэсэг нээгдэхэд бид танд мэдэгдэнэ. Хаягаа нэг л удаа бичнэ.' }) : notifyForm(b, 'Төлбөрийн хэсэг нээгдэхэд надад мэдэгдээрэй'));
      }
      box.appendChild(el('p', { class: 'l2-mute', text: '«Дасгал»: Дүрмийн сорилын 1-р сорилыг нэг удаа үнэгүй өгч, дүрмээ шалгаарай.' }));
      box.appendChild(tryLink());
    } else {
      var lvl = b === 'B1' ? 'Дунд' : 'Ахисан';
      box.appendChild(el('h2', { text: 'Танд ' + lvl + ' шат (' + b + ') тохирно' }));
      box.appendChild(el('p', { text: lvl + ' шатны сургалт, «Дасгал» хараахан нээгдээгүй байна. Нээгдэхэд нь бид танд хамгийн түрүүнд мэдэгдэнэ.' }));
      box.appendChild(el('p', { text: '«Дасгал»-д дүрэм, үгийн хэрэглээгээ шат шатаар шалгаж, алдсан асуулт бүрийн монгол тайлбарыг уншина.' }));
      box.appendChild(notifyForm(b, 'Нээгдэхэд надад мэдэгдээрэй'));
      box.appendChild(tryLink());
    }
    return box;
  }
  // ?r=<band> (өөр хөтчөөс шилжсэн, сорил өгсөн) эсвэл ?lvl=1 (сорилгүйгээр Анхан шатны санал; түвшин гэж хэлэхгүй)
  function offerOnly(band) {
    shell([
      el('h1', { class: 'l2-h pl-h1', text: band ? 'Таны ойролцоо түвшин: ' + BAND_MN[band] : 'Анхан шатны сургалт' }),
      route({ band: band || 'pre', noTest: !band }),
      el('div', { class: 'l2-card' }, [
        el('p', { text: band ? 'Нарийвчилсан тайланг харах бол сорилоо энэ хөтөч дээр дахин өгөөрэй.' : 'Англи хэлээ бага зэрэг мэддэг бол эхлээд түвшингээ мэдээрэй.' }),
        el('button', { type: 'button', class: 'pl-btn pl-sec', text: 'Түвшин тогтоох сорил өгөх', on: { click: intro } })
      ])
    ]);
  }
  function entry() {
    var q = global.location.search, m = /[?&]r=(pre|A1|A2|B1|B2)\b/.exec(q), prev = load();
    if (m && prev && prev.res) { st = prev; result(); return; }
    if (m) { offerOnly(m[1]); return; }
    if (/[?&]lvl=1\b/.test(q)) { offerOnly(null); return; }
    intro();
  }

  function result() {
    var r = st.res;
    var kids = [el('h1', { class: 'l2-h pl-h1', html: 'Таны ойролцоо түвшин: <span class="pl-band">' + esc(bandName(r)) + '</span>' })];
    var info = el('div', { class: 'l2-card' }, [
      el('p', { text: CAN[r.band] }),
      r.between ? el('p', { text: 'Таны дүн хоёр түвшний заагт байна. Тиймээс доод түвшнээс нь (' + BAND_MN[r.band] + ') эхлэхийг зөвлөж байна.' }) : null,
      r.noLs ? el('p', { class: 'l2-note', text: 'Та сонсох ' + r.skLs + ' асуултыг алгассан тул сонсох чадварыг тань шалгаж чадсангүй. Тиймээс нэг түвшин доороос эхлэхийг зөвлөж байна. Дуутай орчинд сорилоо дахин өгвөл дүн тань илүү үнэн зөв гарна.' }) : null,
      r.lowered ? el('p', { text: 'Таны сонсох чадвар унших, дүрмийн чадвараас тань нэлээд доогуур байна. Тиймээс нэг түвшин доороос эхлэхийг зөвлөж байна.' }) : null,
      r.nols ? el('p', { text: 'Дуу тоглогдоогүй тул сонсох чадварыг тань шалгаж чадсангүй. Дүнг унших, дүрэм ба үгийн сангийн асуултаар тооцлоо.' }) : null,
      r.band === 'pre' ? null
        : r.weak.length ? el('p', { html: 'Илүү анхаарах чадвар: <b>' + esc(GROUP_MN[r.weak[0]]) + '</b>' }) : el('p', { text: 'Гурван чадвар тань жигд сайн байна.' }),
      el('p', { class: 'l2-mute', text: 'Манай сорилоор тооцсон дүн. Албан ёсны шалгалтын дүн биш.' })
    ]);
    kids.push(info, route(r));
    if (r.quick) kids.push(el('div', { class: 'l2-card l2-soft' }, [
      el('p', { class: 'l2-mute', text: 'Таны дүнг эхний хэсгийн ' + st.n1 + ' асуултаар тооцлоо. Анхан шат танд тохирох нь тодорхой байсан тул хоёр дахь хэсгийг алгаслаа.' }),
      el('button', { type: 'button', class: 'l2-link', text: 'Нарийвчилсан дүн авах (' + n2() + ' асуулт, 6 минут орчим)', on: { click: function () { st.res = null; st.stage = 2; st.j = 0; save(); question(); } } })
    ]));
    // «Дасгал» (soril_patches p1): Анхан шат = A1 (core4). Үнэ, хугацаа, хиймэл оюуны хязгаарыг худалдан авахаас өмнө хэлнэ.
    // Үнэ, «авах» товч зөвхөн «Дасгал» нээгдсэн үед: config.js SORIL_OPEN === true (байхгүй = хаалттай; review/site_fix_log.md H1).
    (function (b) {
      if (b !== 'A1' && b !== 'A2') return;
      var open = (global.ZTT_CONFIG || {}).SORIL_OPEN === true;
      var rb = kids[kids.length - 1];
      if (rb && rb.querySelectorAll) Array.prototype.slice.call(rb.querySelectorAll('h2, p')).forEach(function (x) {
        if (/«Дасгал».*(удахгүй нээгдэнэ|хараахан нээгдээгүй|бэлтгэж байна|нэг удаа үнэгүй)/.test(x.textContent) || /^Бүтэн сорил бүр /.test(x.textContent)) x.parentNode.removeChild(x);
      });
      var inapp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(navigator.userAgent || '');
      var c = el('div', { class: 'l2-card', id: 'pl-soril' });   // v2_soril_talk: Дүрмийн сорил (SORIL_OPEN-оос үл хамаарна)
      c.appendChild(el('h2', { text: 'Дүрмийн сорил: Анхан шатны «Дасгал» (A1)' }));
      c.appendChild(el('p', { text: 'Дүрэм, үгийн хэрэглээний 25 асуулттай сорил: 1-р сорил (Хичээл 1–20), 2-р, 3-р сорил, дараа нь Холимог сорил. Оролдлого бүрт шинэ асуулт гарч, алдсан асуулт бүрт монгол зөвлөмж гарна.' }));
      c.appendChild(el('p', { html: '<b>Насан туршийн эрхэнд багтана.</b> Шатандаа 80% ба түүнээс дээш авбал дараагийн шат нээгдэнэ. 1-р сорилыг нэг удаа үнэгүй бүтэн өгнө.' }));
      c.appendChild(el('a', { class: 'pl-btn' + (inapp ? ' l2-primary' : ' pl-sec'), href: 'soril.html#?lvl=A1', text: '1-р сорилыг үнэгүй өгөх', on: { click: function () { stat('pt_buy_click', { to: 'soril_gv' }); } } }));
      if (inapp) c.appendChild(el('p', { class: 'l2-note', text: 'Нэвтэрч сорил өгөхийн тулд энэ хуудсыг Chrome эсвэл Safari хөтчөөр нээгээрэй. Баруун дээд буланд байгаа ⋯ товчийг дараад «Хөтчөөр нээх» гэснийг сонгоорой.' }));
      else if (open || (global.ZTT_CONFIG || {}).L2_PAY_LIVE === true) c.appendChild(el('a', { class: 'pl-btn', href: 'index.html?pay=les#une', text: 'Эрх авах — 39 900₮', on: { click: function () { stat('pt_buy_click', { to: 'soril' }); } } }));
      kids.push(c);
    })(r.band);
    kids.push(st.report ? report() : gate());
    kids.push(el('div', { class: 'l2-row' }, [
      el('button', { type: 'button', text: r.band === 'pre' && !r.between ? 'Би англи хэлээ эхнээс нь сурч эхэллээ: хуваалцах' : 'Үр дүнгээ хуваалцах', on: { click: share } }),
      el('button', { type: 'button', class: 'l2-link', text: 'Эхлэл рүү буцах', on: { click: intro } })
    ]));
    kids.push(el('p', { class: 'l2-mute', text: retakeText(r.t1) }));
    shell(kids);
    prepShare();
  }

  function gate() {
    var r = st.res, soril = false;   // launch: «Дасгал» бүх шатанд нээлттэй   // Анхан (A1; A2 дүнтэй хүн ч Анхан шатаар давтана): «Дасгал» нээлттэй тул сургалтын мэдээ
    var box = el('form', { class: 'l2-card', novalidate: true });
    box.appendChild(el('h2', { text: 'Хаягаа үлдээгээд бүрэн тайлангаа яг одоо энд нээгээрэй' }));
    box.appendChild(el('p', { text: 'Тайланд чадвар бүрийн дүн, танд хамгийн хэрэгтэй 3 зүйл, алдсан асуулт бүрийн монгол тайлбар орно. Хаягаа үлдээмэгц тайлан энэ хуудсанд шууд нээгдэнэ.' }));
    var inp = el('input', { type: 'email', id: 'pl-mail', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', placeholder: 'bold@gmail.com', 'aria-describedby': 'pl-mail-h' });
    var hp = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', class: 'pl-hp', 'aria-hidden': 'true' });
    var ok = el('input', { type: 'checkbox', id: 'pl-ok' });
    var msg = el('p', { class: 'pl-err', role: 'alert' });
    var btn = el('button', { class: 'l2-primary l2-wide', type: 'submit', text: 'Тайлангаа нээх' });
    box.appendChild(el('label', { for: 'pl-mail', class: 'pl-lab', text: 'Цахим шуудангийн хаяг' }));
    box.appendChild(inp); box.appendChild(hp);
    box.appendChild(el('label', { class: 'pl-check' }, [ok, el('span', { text: soril
      ? 'Бидний бэлтгэж буй «Дасгал» хэсгийн тухай мэдээг цахим шуудангаар авахыг зөвшөөрч байна. Хүссэн үедээ татгалзаж болно.'
      : 'Zero to Talk сургалтын тухай мэдээг цахим шуудангаар авахыг зөвшөөрч байна. Хүссэн үедээ татгалзаж болно.' })]));
    box.appendChild(msg); box.appendChild(btn);
    box.appendChild(el('p', { id: 'pl-mail-h', class: 'l2-mute', html: 'Бид таны хаягийг бусдад өгөхгүй, 12 сар хадгална. <a href="privacy.html">Нууцлалын бодлого</a>' }));
    var bad = function (t, f) { msg.textContent = t; inp.setAttribute('aria-invalid', f === inp ? 'true' : 'false'); f.focus(); };
    box.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var m = inp.value.trim();
      if (/[^\x21-\x7E]/.test(m)) return bad('Хаягаа латин үсгээр бичээрэй. Гарын хэлээ англи болгоорой.', inp);
      if (!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(m)) return bad('Цахим шуудангийн хаягаа зөв бичээрэй. Жишээ нь: bold@gmail.com', inp);
      if (!ok.checked) return bad('Тайлангаа авахын тулд зөвшөөрлийн нүдийг тэмдэглээрэй.', ok);
      btn.disabled = true; btn.textContent = 'Илгээж байна…'; msg.textContent = '';
      var lead = { action: 'placeLead', email: m, band: r.between || r.band, pct: r.pct, form: st.form, route: r.route, total: r.total, consent: true, hp: hp.value };
      post(lead).then(function (res) {
        if (res && res.ok === false && (res.error === 'email' || res.error === 'consent')) {
          btn.disabled = false; btn.textContent = 'Тайлангаа нээх';
          return bad('Энэ хаягийг хүлээн авсангүй. Шалгаад дахин оролдоорой.', inp);
        }
        st.report = true; st.mail = res && res.ok ? 1 : 0;
        if (!st.mail && res.error !== 'noapi') st.pendingLead = lead; else delete st.pendingLead;
        save();
        stat('pt_email', { saved: st.mail });
        result();
        var rep = doc.getElementById('pl-report'); if (rep) { rep.setAttribute('tabindex', '-1'); rep.focus(); rep.scrollIntoView(); }
      });
    });
    return box;
  }
  function flushLead() {
    var p = load(); if (!p || !p.pendingLead) return;
    post(p.pendingLead).then(function (r) {
      if (r && r.ok) { var q = load(); if (q) { delete q.pendingLead; q.mail = 1; try { global.localStorage.setItem(KEY, JSON.stringify(q)); } catch (e) {} if (st && st.id === q.id) { delete st.pendingLead; st.mail = 1; } } }
    });
  }

  function report() {
    var r = st.res, box = el('div', { class: 'l2-card', id: 'pl-report' }), soril = false;   // launch: «Дасгал» бүх шатанд нээлттэй
    box.appendChild(el('h2', { text: 'Таны бүрэн тайлан' }));
    if (PREVIEW) box.appendChild(el('p', { class: 'l2-mute', text: 'Туршилтын горим: хаягийг хадгалаагүй.' }));
    else if (st.mail) box.appendChild(el('p', { class: 'l2-mute', text: soril ? 'Таны хаягийг хүлээн авлаа. «Дасгал» нээгдэхэд бид танд мэдэгдэнэ.' : 'Таны хаягийг хүлээн авлаа. Сургалтын шинэ мэдээг бид танд илгээнэ.' }));
    else box.appendChild(el('p', { class: 'l2-note', text: 'Таны хаягийг одоогоор хадгалж чадсангүй. Интернэт холбогдмогц бид дахин илгээнэ. Тайлан энэ төхөөрөмжид хадгалагдлаа.' }));
    if (st.stale) { box.appendChild(el('p', { text: 'Асуултууд шинэчлэгдсэн тул алдсан асуултын жагсаалтыг харуулах боломжгүй боллоо.' })); }
    var bars = el('div', { class: 'pl-skills' });
    ['ls', 'rd', 'gv'].forEach(function (g) {
      var p = r.pct[g];
      bars.appendChild(el('div', { class: 'pl-sk' }, [
        el('span', { class: 'pl-sk-n', text: GROUP_MN[g] }),
        el('span', { class: 'pl-bar pl-sk-b', role: 'img', 'aria-label': GROUP_MN[g] + ': ' + bandWord(p) }, [el('span', { class: p === null ? '' : 'pl-' + (p >= 80 ? 'ok' : p >= 50 ? 'mid' : 'low'), style: 'width:' + (p || 0) + '%' })]),
        el('b', { text: bandWord(p) })
      ]));
    });
    box.appendChild(bars);
    box.appendChild(el('h3', { text: 'Танд хамгийн хэрэгтэй 3 зүйл' }));
    var ti = tier(r.band);
    var need = r.weak.slice(0, 2).map(function (g) { return ADVICE[g][ti]; });
    need.push(ADVICE.sp);
    ADVICE.more[ti].forEach(function (t) { if (need.length < 3) need.push(t); });
    box.appendChild(el('ol', { class: 'pl-ul' }, need.slice(0, 3).map(function (t) { return el('li', { text: t }); })));
    if (st.stale) return box;
    var miss = st.items.map(byId).filter(function (it) { return it && !st.skip[it.id] && st.ans[it.id] !== it.a; })
      .sort(function (a, b) { return LVL[a.lvl] - LVL[b.lvl]; });
    box.appendChild(el('h3', { text: miss.length ? 'Алдсан асуултууд (' + miss.length + ')' : 'Та бүх асуултад зөв хариуллаа!' }));
    var cap = ti === 0 ? 5 : miss.length, more = null;
    miss.forEach(function (it, i) {
      var d = missItem(it);
      if (i >= cap) { d.hidden = true; d.className += ' pl-more'; }
      box.appendChild(d);
    });
    if (miss.length > cap) {
      more = el('button', { type: 'button', text: 'Бусад ' + (miss.length - cap) + ' асуултыг харах', on: { click: function () {
        [].forEach.call(box.querySelectorAll('.pl-more'), function (x) { x.hidden = false; }); more.parentNode.removeChild(more);
      } } });
      box.appendChild(more);
    }
    return box;
  }
  function missItem(it) {
    var pick = st.ans[it.id];
    var d = el('details', { class: 'pl-miss' });
    d.appendChild(el('summary', {}, [el('span', { 'aria-hidden': 'true', class: 'pl-pm' }), el('span', { lang: 'en', html: md(it.q) })]));
    if (it.text) d.appendChild(el('div', { class: 'pl-text', lang: 'en', html: md(it.text) }));
    if (it.say) {
      d.appendChild(el('button', { type: 'button', text: '▶ Дахин сонсох', on: { click: function () { say(it.say); } } }));
      d.appendChild(el('p', { class: 'pl-tr', lang: 'en', html: it.say.map(function (l) { return esc(l[1]); }).join('<br>') }));
    }
    d.appendChild(el('p', { html: 'Таны хариулт: ' + (pick === null || pick === undefined ? '«Мэдэхгүй байна»' : '<s lang="en">' + esc(pick) + '</s>') }));
    d.appendChild(el('p', { html: 'Зөв хариулт: <b lang="en">' + esc(it.a) + '</b>' }));
    d.appendChild(el('p', { class: 'pl-why', html: '<b>Яагаад?</b> ' + md(it.why) }));
    if (pick && it.whyOpt && it.whyOpt[pick]) d.appendChild(el('p', { html: md(it.whyOpt[pick]) }));
    if (it.mn_err) d.appendChild(el('p', { class: 'l2-note', html: md(it.mn_err) }));
    return d;
  }

  /* ---------- хуваалцах: зургийг урьдчилан бэлдэж, дарсан даруйд хуваалцана (pp_fe 6) ---------- */
  function shareText(r) { return 'Миний англи хэл: ' + bandName(r) + ' · Zero to Talk'; }
  function prepShare() {
    shareBlob = null;
    try {
      var r = st.res, c = doc.createElement('canvas'); c.width = c.height = 1080; var g = c.getContext('2d');
      var F = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', big = bandName(r);
      g.fillStyle = '#2563EB'; g.fillRect(0, 0, 1080, 1080); g.fillStyle = '#FFFFFF'; g.textAlign = 'center';
      g.font = '600 56px ' + F; g.fillText('Миний англи хэл', 540, 380, 960);
      g.font = '800 ' + (big.length > 3 ? 104 : 200) + 'px ' + F; g.fillText(big, 540, 600, 980);
      g.font = '600 46px ' + F; g.fillText('Zero to Talk · Англиар ярьж сурцгаая', 540, 820, 980);
      if (c.toBlob) c.toBlob(function (b) { shareBlob = b; }, 'image/png');
    } catch (e) {}
  }
  function share() {
    var r = st.res, url = global.location.href.split('?')[0].split('#')[0], txt = shareText(r), N = global.navigator, file = null;
    stat('pt_share');
    try { if (shareBlob && global.File) file = new global.File([shareBlob], 'zero-to-talk.png', { type: 'image/png' }); } catch (e) {}
    var d = file && N.canShare && N.canShare({ files: [file] }) ? { files: [file], text: txt + ' ' + url } : { text: txt, url: url };
    if (global.ZTTShare) { global.ZTTShare.open({ text: txt, url: url, file: file, src: 'place' }); return; }   // ux_1213
    if (N.share) N.share(d).catch(function (e) { if (!e || e.name !== 'AbortError') shareFallback(txt, url); });
    else shareFallback(txt, url);
  }
  function toast(t) { var p = el('p', { class: 'l2-note', role: 'status', text: t }); root.appendChild(p); setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 6000); }
  function shareFallback(txt, url) {
    var s = txt + ' ' + url;
    var done = function () { toast('Холбоосыг хууллаа. Фэйсбүүк хуудсандаа буулгаж нийтлээрэй.'); };
    if (global.navigator.clipboard && global.isSecureContext) global.navigator.clipboard.writeText(s).then(done, function () { global.prompt('Хуулж аваарай:', s); });
    else global.prompt('Хуулж аваарай:', s);
    if (shareBlob && !doc.getElementById('pl-shareimg')) {
      var u = URL.createObjectURL(shareBlob), im = el('img', { src: u, alt: txt, style: 'width:100%;border-radius:14px;margin-top:8px' });
      root.appendChild(el('div', { class: 'l2-card', id: 'pl-shareimg' }, [el('p', { text: 'Зураг дээр удаан дараад хадгалаарай.' }), im]));
    }
  }

  /* ---------- эхлэл ---------- */
  function start() {
    root = doc.getElementById('pl');
    say = makeSay();
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && say.cancel) say.cancel(); });
    global.addEventListener('pagehide', function () { if (say.cancel) say.cancel(); });
    global.addEventListener('online', flushLead);
    var ctl = global.AbortController ? new global.AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    var opt = { cache: 'no-cache' }; if (ctl) opt.signal = ctl.signal;
    global.fetch('place-forms.json?v=' + (PREVIEW ? Date.now() : PV), opt)
      .then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d || !d.forms || !Object.keys(d.forms).some(function (f) { return d.forms[f] && d.forms[f].length; })) throw new Error('data');
        data = d; entry(); flushLead();
        if (INAPP) stat('pt_inapp', { app: appName(), tts: say.ok ? 1 : 0 });
      })
      .catch(function () {
        clearTimeout(tm);
        shell([el('h1', { class: 'l2-h', text: 'Асуултуудыг ачаалж чадсангүй' }),
          el('p', { text: 'Интернэт холболтоо шалгаад хуудсыг дахин ачаалаарай.' }),
          el('button', { class: 'l2-primary', type: 'button', text: 'Дахин ачаалах', on: { click: function () { global.location.reload(); } } })]);
      });
  }
  global.ZTT_PLACE = { start: start, _t: { rng: rng, shuffle: shuffle, TABLE: TABLE, abl: abl } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})(window);
