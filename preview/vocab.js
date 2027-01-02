/* Zero to Talk — «Үгийн сан» (vocab.js v1; review/vocab_patch.py, 2026-12-05). learn.html-ийн «Богино сэдвүүд» хэсэгт.
   Өгөгдөл: vocab.json (content2/edu/vocab_sets.py-аас; бүх монгол бичвэр copy-д). ES5 (iOS 14), гадны сан ашиглахгүй.
   Горим (таних → санах → хэрэглэх, CONTENT_RULES §0.17): 1 Цээжлэх (сонсох → дарж утга, хэллэг, жишээ), 2 Сонсох (ux_1213: хуучин нэр өөрчлөгдсөн; сонсоод утгыг сонгох;
   буруу хариултууд нь төстэй үг, суралцагчийн алддаг бичлэг), 3 Бичих (монгол утгаас англиар бичих эсвэл хэлэх), 4 Өгүүлбэр (жишээний хоосон
   зайг бичиж нөхөх → бүтэн өгүүлбэрийг хэлэх → өөрийн өгүүлбэр). 5 Өнөөдөр давтах үгс (Leitner 5 хайрцаг: 1, 3, 7, 16, 35 хоног;
   1–2-р хайрцагт таних, 3-аас дээш бичих). Ахиц энэ хөтчид (localStorage 'ztt:vocab', try/catch).
   Нийтлэг ахиц: localStorage 'ztt_progress' {words, streak, last, vocab:{…}} — бусад талбарыг (items г.м.) хөндөхгүй.
   Гишүүнчлэл: сэдэв нээх = window.ZTT_LIMIT.use('vocab:<id>', retry) (байхгүй бол ZTTMember.gate, тэр ч байхгүй бол үргэлж нээнэ).
   Өнөөдөр давтах үгс хэзээ ч хязгаарлагдахгүй. Дуу, яриа таних: learn.html-ийн window.ZTTLearn (vocab_patch.py нэмдэг). */
(function (g) {
  'use strict';
  var doc = g.document, KEY = 'ztt:vocab', PKEY = 'ztt_progress';
  var D = null, C = {}, SETS = [], SET = {}, WORD = {}, ALL = [], GAPS = [1, 3, 7, 16, 35], GOAL = 10, NEW_DAYS = 7;   // site6b «Шинэ» зөвхөн сүүлийн 7 хоногт
  var root = null, st = null, storeOk = true;

  /* ---------- Туслах ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmt(s, o) { return String(s || '').replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
  function now() { return typeof g.ZTT_VOCAB_NOW === 'function' ? g.ZTT_VOCAB_NOW() : Date.now(); }   // туршилтад цаг солих
  function today() { return Math.floor((now() + 8 * 36e5) / 864e5); }   // Улаанбаатарын цагаар өдрийн дугаар
  function iso(day) { return new Date(day * 864e5).toISOString().slice(0, 10); }
  function dayOf(s) { var t = Date.parse(String(s) + 'T00:00:00Z'); return isNaN(t) ? -1 : Math.floor(t / 864e5); }
  function key(en) { return String(en).toLowerCase(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lsGet(k) { try { var v = g.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function announce(t) { var L = g.ZTTLearn; if (L && L.announce) L.announce(t); }

  /* ---------- Хязгаар (гишүүнчлэл): нэг газар ---------- */
  if (!g.ZTT_LIMIT || typeof g.ZTT_LIMIT.use !== 'function') {
    g.ZTT_LIMIT = { vocabShim: true, use: function (k, retry) {
      var M = g.ZTTMember; return M && typeof M.gate === 'function' ? M.gate(k, retry) !== false : true;
    } };
  }
  function limitUse(k, retry) { try { return g.ZTT_LIMIT.use(k, retry) !== false; } catch (e) { return true; } }

  /* ---------- Төлөв ---------- */
  function load() {
    var s = lsGet(KEY);
    if (!s || s.v !== 1 || typeof s.w !== 'object' || !s.w) s = { v: 1, w: {}, day: null, streak: { last: -9, n: 0 }, sets: {} };
    if (!s.streak) s.streak = { last: -9, n: 0 };
    if (!s.sets) s.sets = {};
    if (!s.day || s.day.d !== today()) s.day = { d: today(), n: 0, k: {} };
    return s;
  }
  function save() {
    storeOk = lsSet(KEY, st);
    var p = lsGet(PKEY); if (!p || typeof p !== 'object' || p instanceof Array) p = {};
    var n = Object.keys(st.w).length, sk = streakNow();
    p.words = n; p.streak = sk; if (st.streak.last > 0) p.last = iso(st.streak.last);
    p.vocab = { words: n, due: dueKeys().length, today: st.day.n, goal: GOAL, streak: sk, last: st.streak.last > 0 ? iso(st.streak.last) : null };
    lsSet(PKEY, p);
  }
  function streakNow() { var d = today(); return st.streak.last === d || st.streak.last === d - 1 ? st.streak.n : 0; }
  // Нэг үгийг өнөөдөр давтсан гэж тоолно (өдрийн тоо, дараалсан өдөр)
  function touch(k) {
    var d = today();
    if (st.day.d !== d) st.day = { d: d, n: 0, k: {} };
    if (!st.day.k[k]) { st.day.k[k] = 1; st.day.n++; }
    if (st.streak.last !== d) { st.streak.n = st.streak.last === d - 1 ? st.streak.n + 1 : 1; st.streak.last = d; }
  }
  // Шинэ үг: 1-р хайрцаг, маргааш давтана. true = шинээр нэмэгдсэн
  function addWord(k, sid) { if (st.w[k]) return false; st.w[k] = { b: 1, due: today() + 1, s: sid, f: today() }; return true; }
  function grade(k, ok) {
    var x = st.w[k]; if (!x) return;
    x.b = ok ? Math.min(5, (x.b || 1) + 1) : 1;
    x.due = today() + (ok ? GAPS[x.b - 1] : 1);
    x.r = (x.r || 0) + (ok ? 1 : 0); x.m = (x.m || 0) + (ok ? 0 : 1);
  }
  function miss(k, sid) { addWord(k, sid); var x = st.w[k]; x.b = 1; x.due = today() + 1; mkAdd(k); }
  // owner_layout v1: нэг алдааны жагсаалт (mistakes.js); «Өнөөдөр давтах» эхэнд алдсан үгс
  function mkAdd(k) { try { var w = WORD[k]; if (w && g.ZTTMistakes) g.ZTTMistakes.add({ en: w.en, mn: w.mn, source: 'vocab', lessonId: '' }); } catch (e) {} }
  function mkOk(k) { try { var w = WORD[k]; if (w && g.ZTTMistakes) g.ZTTMistakes.ok(w.en); } catch (e) {} }
  function mkKeys() { var out = []; try { if (g.ZTTMistakes) g.ZTTMistakes.list().forEach(function (it) { var k = key(it.en); if (out.length < 5 && WORD[k] && !/^s:/.test(it.id)) out.push(k); }); } catch (e) {} return out; }
  function reviewKeys() { var mk = mkKeys(); return mk.concat(dueKeys().filter(function (k) { return mk.indexOf(k) < 0; })).slice(0, 20); }
  function dueKeys() {
    var d = today();
    return Object.keys(st.w).filter(function (k) { return WORD[k] && st.w[k].due <= d; })
      .sort(function (a, b) { return st.w[a].due - st.w[b].due || st.w[a].b - st.w[b].b; }).slice(0, 20);
  }
  function nextDue() { var m = null; Object.keys(st.w).forEach(function (k) { if (WORD[k] && (m === null || st.w[k].due < m)) m = st.w[k].due; }); return m; }
  function started(sid) { return SET[sid].words.filter(function (w) { return st.w[key(w.en)]; }).length; }

  /* ---------- Дуу, яриа таних ---------- */
  function play(aid, text, slow, end) {
    if (!aid && NOAUD && NOAUD[text]) { if (end) end(); return; }   // owner_layout v1
    var L = g.ZTTLearn;
    if (L && L.play) { L.play(aid || null, text, !!slow, end); return; }
    try { var u = new g.SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = slow ? 0.65 : 0.85; u.onend = end || null; g.speechSynthesis.cancel(); g.speechSynthesis.speak(u); } catch (e) { if (end) end(); }
  }
  function stopAudio() { var L = g.ZTTLearn; try { if (L && L.stopAll) L.stopAll(); else if (g.speechSynthesis) g.speechSynthesis.cancel(); } catch (e) {} }
  function srOk() { var L = g.ZTTLearn; return !!(L && L.hear && L.srOk && L.srOk()); }
  function best(targets, alts) {
    var L = g.ZTTLearn, b = null;
    alts.forEach(function (h) { targets.forEach(function (t, i) { var c = L.compare(t, h); if (!b || c.r > b.r) { b = c; b.h = h; if (i > 0) b.miss = []; } }); });
    return b;
  }
  function hlEx(ex, en) {
    var re = new RegExp('\\b' + en.split(/\s+/).map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*'; }).join('\\s+'), 'i');
    var m = re.exec(ex);
    return m ? esc(ex.slice(0, m.index)) + '<b class="vc-hl">' + esc(m[0]) + '</b>' + esc(ex.slice(m.index + m[0].length)) : esc(ex);
  }
  var IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    slow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 16c0-5 4-8 8-8s7 3 7 6c0 2-1 2-2 2H4z"/><path d="M19 14h2M7 16v2M15 16v2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  function listenBtns(aid, text, label) {
    if (!aid && NOAUD && NOAUD[text]) return '';   // owner_layout v1: «Нэмэлт үг» бичлэггүй
    return '<button type="button" data-v="play" data-aid="' + esc(aid || '') + '" data-t="' + esc(text) + '" aria-label="' + esc(C.listen + ': ' + text) + '">' + IC.play + esc(label || C.listen) + '</button>' +
      '<button type="button" data-v="slow" data-aid="' + esc(aid || '') + '" data-t="' + esc(text) + '" aria-label="' + esc(C.slow + ': ' + text) + '">' + IC.slow + esc(C.slow) + '</button>';
  }

  /* ---------- Нүүр хэсэг (learn.html #vocab) ---------- */
  var showAll = false;
  function css6b() { if (doc.getElementById('s6b-vocab')) return; var s = doc.createElement('style'); s.id = 's6b-vocab'; s.textContent = '.vc-uria{color:#1E2140!important}#vocab .zs-legend{display:none!important}#vocab .vc-set .zs-b.zs-todo{display:none!important}'; (doc.head || doc.documentElement).appendChild(s); }   // site6b
  function isNew(s) { var d = dayOf(s.date); return d >= 0 && today() - d < NEW_DAYS && !st.sets[s.id]; }
  function home() {
    if (!root || !D) return;
    var m = SETS.reduce(function (a, s) { return a + (s.x ? 0 : s.words.length); }, 0), due = reviewKeys().length, sk = streakNow(), learned = Object.keys(st.w).length;
    var dn = st.day.d === today() ? st.day.n : 0, nd = nextDue();
    var msg = due ? fmt(C.today_n, { n: due }) : learned ? C.today_0 + (nd ? ' ' + fmt(C.today_next, { d: dayLabel(nd) }) : '') : C.today_new;
    var h = '<h2 id="vc-h" class="vc-h">' + esc(C.h) + '</h2>' +
      '<p class="vc-uria">' + esc(fmt(C.uria, { days: Math.ceil(m / GOAL), m: m })) + '</p>' +
      '<p class="vc-val">' + esc(fmt(C.value, { s: SETS.filter(function (x) { return !x.x; }).length, m: m })) + (C.value2 ? '<br>' + esc(C.value2) : '') + '</p>' +
      '<div class="vc-today"><div class="vc-tt"><b>' + esc(C.today_h) + '</b><span data-vc="due">' + esc(msg) + '</span></div>' +
      '<button type="button" class="vc-pri" data-v="review"' + (due ? '' : ' disabled') + '>' + esc(C.today_btn) + (due ? ' · ' + due : '') + '</button>' +
      '<div class="vc-meter" role="img" aria-label="' + esc(fmt(C.goal, { n: Math.min(dn, GOAL), g: GOAL })) + '"><span style="width:' + Math.min(100, dn * 100 / GOAL) + '%"></span></div>' +
      '<p class="vc-stat"><span data-vc="goal">' + esc(dn >= GOAL ? C.goal_ok : fmt(C.goal, { n: dn, g: GOAL })) + '</span>' +
      (sk ? '<span data-vc="streak">' + esc(fmt(C.streak, { n: sk })) + '</span>' : '') +
      (learned ? '<span data-vc="learned">' + esc(fmt(C.learned, { n: learned })) + '</span>' : '') + '</p>' +
      (g.ZTTMember && g.ZTTMember.active && !(g.ZTTMember.isMember && g.ZTTMember.isMember()) && C.member_note ? '<p class="vc-mb">' + esc(C.member_note) + ' <a href="member.html?back=' + encodeURIComponent('learn.html#vocab') + '">' + esc(C.member_link) + '</a></p>' : '') +
      (storeOk ? '' : '<p class="vc-mb">' + esc(C.no_store) + '</p>') + '</div>';
    D.stages.forEach(function (sg) {
      var list = SETS.filter(function (s) { return s.stage === sg.id; });
      if (!list.length && sg.id === 'adv' && !B2OK) return;   // vocab_b2 v1: хаалттай Ахисан шатны мөр харагдахгүй
      var lvn = sg.mn + (sg.cefr ? ' (' + sg.cefr + ')' : '');   // site6b «Анхан шат (A1)»
      if (!list.length) { h += '<h3 class="vc-st">' + esc(lvn) + ' <span class="vc-soon">' + esc(C.soon) + '</span></h3>'; return; }
      h += '<h3 class="vc-st">' + esc(lvn) + ' <small>' + esc(C.stage_note) + '</small></h3><div class="vc-grid">';
      list.forEach(function (s, i) {
        var a = started(s.id), n = s.words.length;
        h += '<button type="button" class="vc-set"' + (!showAll && i >= 4 ? ' hidden' : '') + ' data-v="open" data-id="' + esc(s.id) + '">' +
          '<span class="vc-sn">' + esc(s.title) + (isNew(s) ? ' <span class="vc-new">' + esc(C.new_badge) + '</span>' : '') + '</span>' +
          '<span class="vc-sm">' + esc(fmt(C.words_n, { n: n })) + ' · ' + esc(fmt(C.progress, { a: a, n: n })) + '</span>' +
          '<span class="vc-bar"><span style="width:' + (a * 100 / n) + '%"></span></span></button>';
      });
      h += '</div>' + (list.length > 4 ? '<button type="button" class="vc-more" data-v="more" aria-expanded="' + showAll + '">' + esc(showAll ? C.less : fmt(C.more, { n: list.filter(function (x) { return !x.x; }).length })) + '</button>' : '');
    });
    root.innerHTML = h;
  }
  function dayLabel(d) { var k = d - today(); return k <= 0 ? C.days[0] : k === 1 ? C.days[1] : fmt(C.in_days, { n: k }); }

  /* ---------- Цонх (бүтэн дэлгэц утсанд) ---------- */
  var ov = null, lastFocus = null, cur = null;   // cur: { set, mode, ... }
  function openBox(title, sub, tabs) {
    closeBox(true);
    lastFocus = doc.activeElement;
    ov = doc.createElement('div'); ov.id = 'vc-ov'; ov.className = 'vc-ov';
    ov.innerHTML = '<div class="vc-box" role="dialog" aria-modal="true" aria-labelledby="vc-t"><div class="vc-top">' +
      '<button type="button" class="zt-back vc-bk" data-v="close" aria-label="' + esc(C.ux_back || C.close) + '"><span class="zt-back-a" aria-hidden="true">←</span><span>' + esc(C.ux_back || C.close) + '</span></button>' +   /* ux_1213: «← Буцах» */
      '<h2 id="vc-t" tabindex="-1">' + esc(title) + '</h2><span class="vc-sub">' + esc(sub || '') + '</span></div>' +
      (tabs ? '<div class="vc-tabs" role="tablist">' + C.modes.map(function (m, i) { return '<button type="button" role="tab" data-v="mode" data-m="' + i + '" aria-selected="false">' + esc(m) + '</button>'; }).join('') + '</div>' : '') +
      '<p class="vc-hint" data-vc="hint"></p><div class="vc-body" data-vc="body"></div><div class="vc-wnav" data-vc="wnav" hidden></div></div>';   /* ux_1213: «Дараагийн үг» */
    doc.body.appendChild(ov); doc.documentElement.classList.add('vc-lock');
    doc.addEventListener('keydown', onKey, true);
    try { ov.querySelector('#vc-t').focus(); } catch (e) {}
  }
  function closeBox(quiet) {
    if (AU) { AU.run = false; AU.tok++; AU = null; keepAwake(false); }
    stopAudio(); srStop();
    if (!ov) return;
    ov.parentNode.removeChild(ov); ov = null; cur = null; doc.documentElement.classList.remove('vc-lock');
    doc.removeEventListener('keydown', onKey, true);
    if (!quiet) {
      try { if (/^#vocab-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#vocab'); } catch (e) {}
      home();
      var f = root && root.querySelector('#vc-h'); if (f) { f.setAttribute('tabindex', '-1'); try { f.focus(); } catch (e) {} }
    }
  }
  function onKey(e) {
    if (!ov) return;
    if (e.key === 'Escape') { e.preventDefault(); closeBox(); return; }
    if (e.key === 'Tab') {
      var f = ov.querySelectorAll('button:not([disabled]):not([hidden]),a[href]'); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }
  function body(h) { var b = ov.querySelector('[data-vc="body"]'); b.innerHTML = h; return b; }
  function hint(t) { ov.querySelector('[data-vc="hint"]').textContent = t || ''; }
  function focusFirst(sel) { var b = ov && ov.querySelector(sel); if (b) try { b.focus(); } catch (e) {} }

  /* ---------- Сэдэв нээх: НЭГ үг дээр 4 горим (ux_1213, эзэн 2026-12-13 00:28) ----------
     «Нэг үг дээрээ дасгал хийнэ… дараагийх гэхээр өөр үг гарч ирээд цээжлэх, сонсох, бичих, өгүүлбэр дээрээ дараад давтана.»
     cur.q = сэдвийн үгс (сэдвийн дарааллаар), cur.i = одоогийн үг. Цээжлэх / Сонсох / Бичих / Өгүүлбэр нь ЭНЭ үгийн таб.
     «Дараагийн үг» дараагийн үг рүү шилжинэ, сонгосон горим хэвээр. Ахиц «Үг 3/10». SRS (addWord, miss, touch) ба алдааны жагсаалт өмнөх шигээ. */
  function openSet(sid, mode) {
    var s = SET[sid]; if (!s) return;
    if (!limitUse('vocab:' + sid, function () { openSet(sid, mode); })) return;   // гишүүнчлэл: өдөрт 3 зүйлийн нэг
    if (!st.sets[sid]) { st.sets[sid] = today(); save(); }
    try { history.replaceState(null, '', location.pathname + location.search + '#vocab-' + sid); } catch (e) {}
    openBox(s.title, fmt(C.words_n, { n: s.words.length }) + (s.codes.length ? ' · ' + fmt(C.lesson_from, { codes: s.codes.join(', ') }) : ''), true);
    cur = { set: s, q: s.words.slice(), i: 0, mode: typeof mode === 'number' ? mode : 0, done: [], st: { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, miss: {}, own: 0, newN: 0 };
    prep();
    if (mode === 'pick' || mode == null) chooser(); else pickMode(cur.mode);
  }
  /* 2027-01-02 21:52 эзэн (Voice-oop-той харьцуулаад): «🎧 Сонсоод цээжлэх» — гараар юу ч дарахгүй.
     Үг бүрт: англи үг → удаан дахин → (монгол утга дэлгэцэнд) → жишээ өгүүлбэр → дараагийн үг. Дэлгэц унтрахгүй (Wake Lock, боломжтой бол).
     Сонссон үг «Өнөөдөр давтах»-д орно (addWord, touch). Эрх: сэдэв нээхэд өдрийн үнэгүй хязгаар (openSet → limitUse) хэвээр. */
  var AU = null, wake = null;
  /* 2027-01-02 22:09 эзэн «ойлгомжтой болго»: эхлээд горимоо сонгоно, тэр горимоор бүх үг дараалан явна (үг бүр дээр 4 таб биш).
     Гол 3 горим: 🎧 Сонсоод цээжлэх (өөрөө тоглоно), 👀 Харж цээжлэх (карт), ✍️ Бичиж цээжлэх. Хуучин «Сонсох», «Өгүүлбэр» нь «Өөрийгөө шалгах»-д. */
  var PM = [
    { v: 'auto', ic: '🎧', h: 'Сонсоод цээжлэх', p: 'Үг бүрийг хэд хэдэн удаа, хэллэг, өгүүлбэр дотор сонсоно. Гараар юу ч дарахгүй.' },
    { v: 0, ic: '👀', h: 'Харж цээжлэх', p: 'Англи үгийг хараад, дарж утгыг нь харна.' },
    { v: 2, ic: '✍️', h: 'Бичиж цээжлэх', p: 'Үгээ бичээд, дараа нь тэр үгээр өөрөө өгүүлбэр зохиож бичнэ.' }
  ];
  var PMX = [{ v: 1, h: 'Сонсоод таних' }, { v: 3, h: 'Өгүүлбэр нөхөх' }];
  function prep() {
    if (!ov) return; autoCss();
    var tb = ov.querySelector('.vc-tabs'); if (tb) tb.style.display = 'none';
    if (!ov.querySelector('.vc-mbar')) { var m = doc.createElement('div'); m.className = 'vc-mbar'; m.style.display = 'none'; var hn = ov.querySelector('[data-vc="hint"]'); hn.parentNode.insertBefore(m, hn); }
  }
  function mbar(name) {
    var m = ov && ov.querySelector('.vc-mbar'); if (!m) return;
    if (!name) { m.style.display = 'none'; return; }
    m.style.display = ''; m.innerHTML = '<b>' + esc(name) + '</b><button type="button" data-v="chooser">Горим солих</button>';
  }
  function modeName(v) { var all = PM.concat(PMX); for (var i = 0; i < all.length; i++) if (all[i].v === v) return all[i].ic ? all[i].ic + ' ' + all[i].h : all[i].h; return ''; }
  function chooser() {
    if (!cur || !ov) return;
    cur.wr = false;
    if (AU) { AU.run = false; AU.tok++; AU = null; keepAwake(false); }
    stopAudio(); srStop(); cur.fin = false; mbar(''); hint('');
    var wn = ov.querySelector('[data-vc="wnav"]'); if (wn) wn.hidden = true;
    body('<div class="vc-pm"><p class="vc-pmq">Яаж цээжлэх вэ?</p>' + PM.map(function (o) {
      return '<button type="button" class="vc-pmb" data-v="pick" data-m="' + o.v + '"><span class="vc-pmi" aria-hidden="true">' + o.ic + '</span><span><b>' + esc(o.h) + '</b><small>' + esc(o.p) + '</small></span></button>';
    }).join('') + '</div>');
    focusFirst('.vc-pmb');
  }
  function pickMode(v) {
    if (v === 'auto') return autoStart();
    v = +v; cur.i = 0; cur.wr = v === 2; mbar(modeName(v)); setMode(v);
    if (cur.wr) hint('Монгол утгыг хараад англиар бичээд, дараа нь тэр үгээр өгүүлбэр зохионо.');
  }
  function autoCss() {
    if (doc.getElementById('vc-auto-css')) return;
    var s = doc.createElement('style'); s.id = 'vc-auto-css';
    s.textContent = '.vc-auto{display:flex;flex-direction:column;gap:6px;margin:8px 0 10px}.vc-auto span{font-size:14px;color:#55566E}.vc-autob{width:100%;min-height:50px;font-size:17px}' +
      '.vc-ap{text-align:center;padding:10px 4px}.vc-ap .vc-aen{display:block;font-size:40px;font-weight:800;line-height:1.15;margin:8px 0 6px;word-break:break-word}' +
      '.vc-ap .vc-amn{display:block;font-size:28px;font-weight:700;color:#1D4ED8;margin:0 0 14px}.vc-ap .vc-aex{display:block;font-size:19px;margin:0 0 4px}.vc-ap .vc-aexmn{display:block;font-size:16px;color:#55566E;margin:0 0 16px}' +
      '.vc-ap .vc-apos{display:block;font-size:14px;color:#55566E}.vc-ap .vc-abar{height:6px;border-radius:6px;background:#E5E9F5;overflow:hidden;margin:8px 0 16px}.vc-ap .vc-abar span{display:block;height:100%;background:#2563EB}' +
      '.vc-mbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0 8px;font-size:16px}.vc-mbar button{border:0;background:none;color:#1D4ED8;font:inherit;font-weight:700;text-decoration:underline;min-height:44px;cursor:pointer}' +
      '.vc-pm{display:flex;flex-direction:column;gap:12px;padding:6px 0}.vc-pmq{font-size:20px;font-weight:800;margin:4px 0}.vc-pmb{display:flex;align-items:center;gap:14px;text-align:left;width:100%;min-height:76px;padding:14px 16px;border:1.5px solid #CBD5E1;border-radius:18px;background:#fff;color:#1E2140;font:inherit;cursor:pointer}' +
      '.vc-pmb:hover,.vc-pmb:focus-visible{border-color:#2563EB;background:#EFF4FF}.vc-pmi{font-size:30px;flex:none}.vc-pmb b{display:block;font-size:18px}.vc-pmb small{display:block;font-size:14px;color:#55566E;margin-top:2px}' +
      '.vc-pmx{font-size:15px;color:#55566E;margin:6px 0 0}.vc-pmx button{border:0;background:none;color:#1D4ED8;font:inherit;font-weight:700;text-decoration:underline;min-height:44px;cursor:pointer}.vc-ov .vc-nextm{display:none!important}' +
      '.vc-ap .vc-acol{display:block;font-size:20px;font-weight:700;margin:0 0 2px}.vc-ap [data-s]{border-radius:10px;padding:2px 6px;transition:background .2s}.vc-ap [data-s].on{background:#FEF3C7}' +
      '.vc-ov .vc-hide{display:none!important}.vc-ov .vc-type .vc-pri,html body .vc-type .vc-pri{width:auto!important;flex:none!important}.vc-ov .vc-type input{flex:1 1 auto!important;min-width:0;width:auto!important}' +
      '.vc-actl{display:flex;gap:10px;justify-content:center}.vc-actl button{min-height:50px;min-width:64px;border-radius:14px;font-size:20px;border:1.5px solid #CBD5E1;background:#fff;color:#1E2140;cursor:pointer}.vc-actl button[disabled]{opacity:.4}.vc-actl .vc-apl{background:#2563EB;border-color:#2563EB;color:#fff;min-width:96px;font-weight:800}';
    doc.head.appendChild(s);
  }
  function keepAwake(on) {
    try {
      if (on && !wake && navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (w) { wake = w; }, function () {});
      if (!on && wake) { wake.release(); wake = null; }
    } catch (e) {}
  }
  function autoStart() {
    if (!cur) return; stopAudio(); srStop();
    AU = { i: 0, run: true, tok: 0 };
    var wn = ov.querySelector('[data-vc="wnav"]'); if (wn) wn.hidden = true; hint(''); mbar(modeName('auto'));
    keepAwake(true); autoWord();
  }
  function autoDraw() {
    var w = cur.q[AU.i], n = cur.q.length;
    body('<div class="vc-ap" aria-live="polite"><span class="vc-apos">' + esc(fmt(C.ux_pos || 'Үг {i}/{n}', { i: AU.i + 1, n: n })) + '</span>' +
      '<div class="vc-abar"><span style="width:' + ((AU.i + 1) * 100 / n) + '%"></span></div>' +
      '<span class="vc-aen" data-s="w" lang="en">' + esc(w.en) + '</span><span class="vc-amn">' + esc(w.mn) + '</span>' +
      (w.col ? '<span class="vc-acol" data-s="c" lang="en">' + esc(w.col) + '</span><span class="vc-aexmn">' + esc(w.cmn) + '</span>' : '') +
      '<span class="vc-aex" data-s="x" lang="en">' + hlEx(w.ex, w.en) + '</span><span class="vc-aexmn">' + esc(w.exmn) + '</span>' +
      '<div class="vc-actl"><button type="button" data-v="aprev" aria-label="Өмнөх үг"' + (AU.i ? '' : ' disabled') + '>⏮</button>' +
      '<button type="button" class="vc-apl" data-v="apause" aria-label="' + (AU.run ? 'Түр зогсоох' : 'Үргэлжлүүлэх') + '">' + (AU.run ? '⏸' : '▶') + '</button>' +
      '<button type="button" data-v="anext" aria-label="Дараагийн үг">⏭</button><button type="button" data-v="astop" aria-label="Дуусгах">■</button></div></div>');
  }
  function autoWord() {
    if (!AU || !ov) return;
    if (AU.i >= cur.q.length) return autoEnd();
    var w = cur.q[AU.i], k = key(w.en), my = ++AU.tok;
    if (addWord(k, cur.set.id)) cur.newN++; touch(k); save(); cur.i = AU.i; rvGrade(w, true);
    var d = cur.done[AU.i] || (cur.done[AU.i] = {}); d[0] = 1;
    autoDraw();
    if (!AU.run) return;
    var ok = function () { return AU && AU.run && AU.tok === my && ov; };
    var wait = function (ms, f) { setTimeout(function () { if (ok()) f(); }, ms); };
    /* 22:28 эзэн: үг бүрийг хэд хэдэн удаа, янз бүрийн хэлбэрээр: үг → удаан → хэллэг → үг → жишээ өгүүлбэр → үг → дараагийн үг */
    var hi = function (n) { Array.prototype.forEach.call(ov.querySelectorAll('.vc-ap [data-s]'), function (x) { x.classList.toggle('on', x.getAttribute('data-s') === n); }); };
    var steps = [['w', w.aid, w.say || w.en, false, 700], ['w', w.aid, w.say || w.en, true, 900]];
    if (w.col) steps.push(['c', w.caid, w.col, false, 900]);
    steps.push(['w', w.aid, w.say || w.en, false, 700]);
    if (w.ex) steps.push(['x', w.xaid, w.ex, false, 900]);
    steps.push(['w', w.aid, w.say || w.en, false, 1300]);
    var run = function (j) { if (!ok()) return; if (j >= steps.length) { AU.i++; return autoWord(); } var s = steps[j]; hi(s[0]); play(s[1], s[2], s[3], function () { wait(s[4], function () { run(j + 1); }); }); };
    run(0);
  }
  function autoEnd() {
    keepAwake(false);
    var n = cur.q.length, nw = cur.newN;
    body('<div class="vc-ap"><span class="vc-aen" style="font-size:28px">Сонсож дууслаа 🎉</span><span class="vc-aexmn">' + esc(n + ' үг сонслоо.' + (nw ? ' ' + nw + ' шинэ үг маргааш «Өнөөдөр давтах»-д гарна.' : '')) + '</span>' +
      '<div class="vc-actl"><button type="button" class="vc-apl" data-v="again" style="font-size:17px;padding:0 18px">Дахин сонсох</button><button type="button" data-v="chooser" style="font-size:17px;padding:0 18px">Горим солих</button></div></div>');
  }
  function autoStop() { chooser(); }

  function wdone(m) { var d = cur.done[cur.i]; return !!(d && d[m]); }
  function markDone(m) { var d = cur.done[cur.i] || (cur.done[cur.i] = {}); var first = !d[m]; d[m] = 1; tabs(); return first; }
  function tabs() {
    if (!ov) return;
    Array.prototype.forEach.call(ov.querySelectorAll('.vc-tabs [data-v="mode"]'), function (b) {
      var m = +b.getAttribute('data-m'), on = m === cur.mode, ok = !cur.fin && wdone(m);
      b.setAttribute('aria-selected', String(on)); b.classList.toggle('vc-tdone', ok);
      b.setAttribute('aria-label', C.modes[m] + (ok ? ' — ' + (C.ux_tab_done || 'хийсэн') : ''));
    });
  }
  function wnav() {
    var n = ov && ov.querySelector('[data-vc="wnav"]'); if (!n) return;
    var last = cur.i >= cur.q.length - 1;
    n.hidden = false;
    n.innerHTML = '<button type="button" data-v="wprev"' + (cur.i ? '' : ' disabled') + '>' + esc(C.ux_prev) + '</button>' +
      '<span class="vc-wpos" aria-live="polite">' + esc(fmt(C.ux_pos, { i: cur.i + 1, n: cur.q.length })) + '</span>' +
      '<button type="button" class="vc-pri" data-v="wnext">' + esc(last ? C.ux_finish : C.ux_next) + '</button>';
  }
  function nextRow(m) {
    return m < 3 ? '<div class="vc-row vc-nextm" hidden><button type="button" data-v="mode" data-m="' + (m + 1) + '">' + esc(fmt(C.ux_to, { m: C.modes[m + 1] })) + '</button></div>' : '';
  }
  function showNext() { var r = ov && ov.querySelector('.vc-nextm'); if (r) { r.hidden = false; } }
  function setMode(m) {
    stopAudio(); srStop();
    if (cur.i >= cur.q.length) cur.i = cur.q.length - 1;
    cur.fin = false; cur.gapStep = false; cur.mode = m; cur.tries = 0; cur.solved = false; cur.flip = false; cur.ownDone = false;
    tabs(); hint(cur.wr ? 'Монгол утгыг хараад англиар бичээд, дараа нь тэр үгээр өгүүлбэр зохионо.' : m === 0 ? 'Үгийг хараад, дээр нь дарж утгыг нь харна. Хэллэг, жишээ өгүүлбэрийг доорх товчоор сонсоно.' : C.mode_hint[m]); wnav();
    [cardShow, listenShow, typeShow, gapShow][m]();
  }
  function goWord(d) {
    srStop(); stopAudio();
    if (d > 0 && cur.i >= cur.q.length - 1) return setDone();
    cur.i = Math.max(0, Math.min(cur.q.length - 1, cur.i + d));
    setMode(cur.mode);
    var t = ov && ov.querySelector('.vc-wpos'); if (t) announce(t.textContent);
  }

  /* 1. Цээжлэх: үг → (дарж) утга, хэллэг, жишээ */
  function cardShow() {
    var w = cur.q[cur.i];
    body('<div class="vc-card"><button type="button" class="vc-face" data-v="flip" aria-pressed="false" aria-describedby="vc-tap">' +
      '<span class="vc-en" lang="en">' + esc(w.en) + '</span><span class="vc-back" hidden><span class="vc-mn">' + esc(w.mn) + '</span>' +
      '<span class="vc-col vc-hide" data-rv="col"><small>' + esc(C.col) + '</small> <b lang="en">' + esc(w.col) + '</b> — ' + esc(w.cmn) + '</span>' +
      '<span class="vc-ex vc-hide" data-rv="ex" lang="en">' + hlEx(w.ex, w.en) + '</span><span class="vc-exmn vc-hide" data-rv="ex">' + esc(w.exmn) + '</span></span>' +
      '<span class="vc-tap" id="vc-tap">' + esc(C.flip) + '</span></button>' +
      '<div class="vc-acts">' + listenBtns(w.aid, w.say || w.en) + '</div>' +
      '<div class="vc-acts vc-acts2" hidden>' + rvBtn(w.caid, w.col, C.col, 'col') + rvBtn(w.xaid, w.ex, C.example, 'ex') + '</div>' + nextRow(0) + '</div>');
    play(w.aid, w.say || w.en);
    focusFirst('.vc-face');
  }
  function rvBtn(aid, text, label, r) {   // 22:28 эзэн: хэллэг, жишээ нь товч дарахад л гарна (тэгээд тоглоно)
    if (!text) return '';
    return '<button type="button" data-v="reveal" data-r="' + r + '" data-aid="' + esc(aid || '') + '" data-t="' + esc(text) + '">' + IC.play + esc(label) + '</button>';
  }
  function oneBtn(aid, text, label) {
    if (!aid && NOAUD && NOAUD[text]) return '';   // owner_layout v1
    return '<button type="button" data-v="play" data-aid="' + esc(aid || '') + '" data-t="' + esc(text) + '" aria-label="' + esc(label + ': ' + text) + '">' + IC.play + esc(label) + '</button>';
  }
  function cardFlip() {
    var w = cur.q[cur.i], f = ov.querySelector('.vc-face'); if (!w || !f) return;
    cur.flip = !cur.flip;
    f.setAttribute('aria-pressed', String(cur.flip)); f.classList.toggle('on', cur.flip);
    f.querySelector('.vc-back').hidden = !cur.flip; f.querySelector('.vc-en').classList.toggle('sm', cur.flip);
    ov.querySelector('.vc-acts2').hidden = false; showNext();
    if (cur.flip) {
      var k = key(w.en); if (addWord(k, cur.set.id)) cur.newN++;
      touch(k); save(); markDone(0); rvGrade(w, true);
      announce(w.mn + '. ' + w.cmn + '. ' + w.exmn);
    }
  }
  function resHtml(big, lines, next, extra) {   // хуучин харагдацтай ижил (давтлагын төгсгөл)
    return '<div class="vc-res"><p class="vc-big">' + esc(big) + '</p>' + lines + '<div class="vc-row">' + (extra || '') +
      '<button type="button" class="vc-pri" data-v="close">' + esc(C.back_sets) + '</button></div>' + lessonLink() + '</div>';
  }
  function lessonLink() { var s = cur && cur.set; return s && s.lesson ? '<p class="vc-note"><a href="lesson2.html#' + esc(s.lesson) + '">' + esc(C.lesson_link) + (s.lno ? ' (Хичээл ' + esc(s.lno) + ')' : '') + '</a></p>' : ''; }

  /* 2. Сонсох (хуучин «Таних»): үгийг сонсоод утгыг нь сонгоно. Буруу хариултууд итгэмээр (CONTENT_RULES §0.17в) */
  function lev(a, b) {
    a = a.toLowerCase(); b = b.toLowerCase(); if (a === b) return 0;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); p = c; }
    return p[b.length];
  }
  function sim(a, b) { return 1 - lev(a, b) / Math.max(a.length, b.length, 1); }
  function near(w, n, field) {
    var seen = {}; seen[w[field]] = 1;
    var av = (D && D.avoid && D.avoid[key(w.en)]) || [];
    return ALL.filter(function (x) { return x.en !== w.en && av.indexOf(key(x.en)) < 0; })
      .map(function (x) { return { x: x, s: sim(w.en, x.en) + (x.sid === w.sid ? 0.3 : 0) + Math.random() * 0.05 }; })
      .sort(function (a, b) { return b.s - a.s; })
      .filter(function (o) { if (seen[o.x[field]]) return false; seen[o.x[field]] = 1; return true; })
      .slice(0, n).map(function (o) { return o.x[field]; });
  }
  function options(w, dir) {
    var right = dir ? w.en : w.mn, out = [right], seen = {}; seen[right.toLowerCase()] = 1;
    var add = function (v) { if (out.length < 4 && v && !seen[v.toLowerCase()]) { seen[v.toLowerCase()] = 1; out.push(v); } };
    if (dir) { shuffle(w.conf || []).slice(0, 2).forEach(add); near(w, 4, 'en').forEach(add); }
    else near(w, 5, 'mn').forEach(add);
    return shuffle(out);
  }
  function qHtml(item) {   // «Өнөөдөр давтах үгс»-д
    var w = item.w, opts = options(w, item.dir);
    item.ans = opts.indexOf(item.dir ? w.en : w.mn);
    return '<div class="vc-q" data-dir="' + item.dir + '">' +
      (item.dir ? '<p class="vc-qq">' + esc(C.q_mn) + '</p><p class="vc-prompt">' + esc(w.mn) + '</p>'
        : '<p class="vc-qq">' + esc(C.q_en) + '</p><p class="vc-prompt" lang="en">' + esc(w.en) + '</p><div class="vc-acts">' + listenBtns(w.aid, w.say || w.en) + '</div>') +
      '<div class="vc-opts" role="group">' + opts.map(function (o, j) {
        return '<button type="button" data-v="opt" data-j="' + j + '"' + (item.dir ? ' lang="en"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<p class="vc-fb" aria-live="polite"></p><div class="vc-row" hidden><button type="button" class="vc-pri" data-v="qnext">' + esc(C.next) + '</button></div></div>';
  }
  function hasAud(w) { return !(!w.aid && NOAUD && NOAUD[w.say || w.en]); }
  function listenShow() {
    var w = cur.q[cur.i], aud = hasAud(w), item = { w: w, dir: 0 }, opts = options(w, 0);
    item.ans = opts.indexOf(w.mn); cur.item = item;
    body('<div class="vc-q vc-lq" data-dir="0"><p class="vc-qq">' + esc(aud ? C.ux_l_q : C.q_en) + '</p>' +
      '<p class="vc-prompt" lang="en"' + (aud ? ' hidden' : '') + '>' + esc(w.en) + '</p>' +
      (aud ? '<div class="vc-acts">' + listenBtns(w.aid, w.say || w.en) + '</div>' : '') +
      '<div class="vc-opts" role="group">' + opts.map(function (o, j) { return '<button type="button" data-v="opt" data-j="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<p class="vc-fb" aria-live="polite"></p>' + nextRow(1) + '</div>');
    if (aud) play(w.aid, w.say || w.en);
    focusFirst('.vc-opts button');
  }
  function exLine(w) { return '<span class="vc-fbex"><span lang="en">' + hlEx(w.ex, w.en) + '</span> — ' + esc(w.exmn) + '</span>'; }
  function answer(btn, item) {
    var q = btn.closest('.vc-q'); if (q.getAttribute('data-done')) return null;
    q.setAttribute('data-done', '1');
    var j = +btn.getAttribute('data-j'), ok = j === item.ans, bs = q.querySelectorAll('[data-v="opt"]'), fb = q.querySelector('.vc-fb');
    Array.prototype.forEach.call(bs, function (b, i) { b.disabled = true; if (i === item.ans) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    var msg = ok ? C.right : fmt(C.wrong, { a: item.dir ? item.w.en : item.w.mn });
    fb.className = 'vc-fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = esc(msg) + exLine(item.w);
    announce(msg); play(item.w.aid, item.w.say || item.w.en);
    var nx = q.querySelector('.vc-row'); nx.hidden = false; try { nx.querySelector('button').focus(); } catch (e) {}
    return ok;
  }
  function listenAnswer(btn) {
    var item = cur.item, ok = answer(btn, item); if (ok === null) return;
    var w = item.w, k = key(w.en), p = ov.querySelector('.vc-lq .vc-prompt'); if (p) p.hidden = false;
    if (ok) addWord(k, cur.set.id); else { cur.miss[w.en] = w; miss(k, cur.set.id); }
    if (markDone(1)) { cur.st[1][1]++; if (ok) cur.st[1][0]++; }
    touch(k); save();
  }
  function missList(list) { return '<ul class="vc-miss">' + list.map(function (w) { return '<li><b lang="en">' + esc(w.en) + '</b> — ' + esc(w.mn) + '</li>'; }).join('') + '</ul>'; }

  /* 3. Бичих (санах): монгол утга → англиар бичих (эсвэл хэлэх) */
  var srBusy = false;
  function srStop() { var L = g.ZTTLearn; if (srBusy && L && L.srStop) { try { L.srStop(); } catch (e) {} } srBusy = false; }
  function typed(val, list) {
    var U = g.ZTTL2_UTIL;
    if (U && U.typedOk) return U.typedOk(val, list);
    var v = String(val || '').toLowerCase().replace(/[.!?]+$/, '').trim();
    return list.some(function (a) { return a.toLowerCase() === v; });
  }
  function typeBox(id, ph) {
    return '<div class="vc-type"><label class="sr" for="' + id + '">' + esc(ph) + '</label><input id="' + id + '" type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + esc(ph) + '">' +
      '<button type="button" class="vc-pri" data-v="tcheck">' + esc(C.check) + '</button></div>';
  }
  function typeShow() {
    var w = cur.q[cur.i], sr = srOk();
    body('<div class="vc-q vc-tq"><p class="vc-qq">' + esc(cur.wr ? 'Англиар бичээрэй:' : C.q_mn) + '</p><p class="vc-prompt">' + esc(w.mn) + '</p>' + (cur.wr ? '' : '<p class="vc-exmn">' + esc(C.col) + ': ' + esc(w.cmn) + '</p>') +
      typeBox('vc-in', C.type_ph) +
      (sr && !cur.wr ? '<div class="vc-acts"><button type="button" class="vc-mic" data-v="say" data-t="w">' + IC.mic + esc(C.say_btn) + '</button></div>' : '') +
      '<p class="vc-fb" aria-live="polite"></p>' + (cur.wr ? '<div class="vc-row vc-wr2" hidden><button type="button" class="vc-apl" data-v="wrgap">Одоо өгүүлбэр зохиох</button></div>' : '') + nextRow(2) + '</div>');
    focusFirst('#vc-in');
  }
  function typeResult(ok, shown) {
    var w = cur.q[cur.i], k = key(w.en), fb = ov.querySelector('.vc-fb'), good = ok && cur.tries <= 1;
    cur.solved = true;
    if (good) addWord(k, cur.set.id); else { cur.miss[w.en] = w; miss(k, cur.set.id); }
    if (!cur.wr) rvGrade(w, good); else if (cur.rv2 && !good) { rvGrade(w, false); }
    if (markDone(2)) { cur.st[2][1]++; if (good) cur.st[2][0]++; }
    touch(k); save();
    if (shown) { fb.className = 'vc-fb bad'; fb.innerHTML = esc(fmt(C.type_show, { a: w.en })) + (cur.wr ? '' : exLine(w)); }
    else if (!cur.wr) fb.innerHTML += exLine(w);
    var inp = ov.querySelector('#vc-in'); if (inp) inp.disabled = true;
    Array.prototype.forEach.call(ov.querySelectorAll('[data-v="tcheck"],[data-v="say"]'), function (b) { b.disabled = true; });
    play(w.aid, w.say || w.en);
    if (cur.wr) { var w2 = ov.querySelector('.vc-wr2'); if (w2) { w2.hidden = false; var b2 = w2.querySelector('button'); if (b2) try { b2.focus(); } catch (e0) {} } return; }
    showNext(); var nb = ov.querySelector('.vc-nextm button'); if (nb) try { nb.focus(); } catch (e) {}
  }
  function typeCheck() {
    if (cur.solved) return;
    var w = cur.q[cur.i], inp = ov.querySelector('#vc-in'), fb = ov.querySelector('.vc-fb');
    var r = typed(inp.value, [w.en].concat(w.alt || []));
    if (r === 'cyr' || !String(inp.value).trim()) { fb.className = 'vc-fb info'; fb.textContent = r === 'cyr' ? C.type_cyr : C.type_empty; announce(fb.textContent); return; }
    cur.tries++;
    if (r === true || r === 'apos') { fb.className = 'vc-fb ok'; fb.textContent = r === true ? C.type_ok : fmt(C.type_apos, { a: w.en }); announce(fb.textContent); return typeResult(true); }
    if (r === 'typo') { fb.className = 'vc-fb mid'; fb.textContent = fmt(C.type_typo, { a: w.en }); announce(fb.textContent); cur.tries = Math.max(cur.tries, 2); return typeResult(false); }
    if (cur.tries >= 2) { announce(fmt(C.type_show, { a: w.en })); return typeResult(false, true); }
    fb.className = 'vc-fb bad'; fb.textContent = C.type_bad; announce(C.type_bad);
    try { inp.select(); } catch (e) {}
  }

  /* Яриа таних (learn.html-ийн hear/compare) — «Бичих»-д үгээ хэлэх, «Өгүүлбэр»-т бүтэн өгүүлбэр, өөрийн өгүүлбэр */
  function sayCheck(btn) {
    var L = g.ZTTLearn, w = cur.q[cur.i], what = btn.getAttribute('data-t');
    var out = ov.querySelector(what === 'w' ? '.vc-fb' : what === 'x' ? '.vc-fb2' : '.vc-fb3');
    if (srBusy) { srStop(); btn.classList.remove('on'); return; }
    stopAudio(); srBusy = true; btn.classList.add('on'); out.className = out.className.split(' ')[0] + ' info'; out.textContent = C.say_listen;
    L.hear(function (alts) {
      srBusy = false; btn.classList.remove('on');
      var base = out.className.split(' ')[0];
      if (what === 'o') return ownResult(alts[0], out);
      var b = best(what === 'x' ? [w.ex] : [w.en].concat(w.alt || []), alts), r = b.r, cls, msg;
      if (r >= 0.9) { cls = 'ok'; msg = C.say_ok; } else if (r >= 0.6) { cls = 'mid'; msg = fmt(C.say_mid, { w: b.miss.slice(0, 3).join(', ') }); } else { cls = 'bad'; msg = C.say_bad; }
      var hp = String(C.say_heard || '{h}').split('{h}');
      out.className = base + ' ' + cls;
      out.innerHTML = esc(msg) + '<br><span class="vc-heard">' + esc(hp[0]) + '<span lang="en">' + esc(b.h) + '</span>' + esc(hp[1] || '') + '</span>';
      announce(msg);
      if (what === 'w' && !cur.solved) { cur.tries++; if (r >= 0.9) typeResult(true); else if (cur.tries >= 2) typeResult(false, true); }
      if (what === 'x') { touch(key(w.en)); save(); }
    }, function (why) {
      srBusy = false; btn.classList.remove('on'); out.className = out.className.split(' ')[0] + ' info';
      out.textContent = (L.SRMSG && L.SRMSG[why]) || ''; announce(out.textContent);
    });
  }

  /* 4. Өгүүлбэр: хоосон зай нөхөх → бүтэн өгүүлбэр хэлэх → өөрийн өгүүлбэр */
  function gapOf(w) {
    var re = new RegExp('\\b' + w.en.split(/\s+/).map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*'; }).join('\\s+'), 'i');
    var m = re.exec(w.ex || ''); return m ? { a: m[0], pre: w.ex.slice(0, m.index), post: w.ex.slice(m.index + m[0].length) } : null;
  }
  function gapShow() {
    var w = cur.q[cur.i], gp = gapOf(w) || { a: w.en, pre: '', post: '' }; cur.gap = gp;
    var sr = srOk(), blank = gp.a.replace(/\S/g, '_').replace(/_+/g, function (m) { return m.length > 2 ? m : '__'; });
    body('<div class="vc-q vc-tq vc-gq"><p class="vc-qq">' + esc(C.gap_task) + '</p>' +
      '<p class="vc-gap" lang="en">' + esc(gp.pre) + '<span class="vc-blank" aria-label="' + esc(C.type_ph) + '">' + esc(gp.a.charAt(0) + blank.slice(1)) + '</span>' + esc(gp.post) + '</p>' +
      '<p class="vc-exmn">' + esc(w.exmn) + '</p>' + typeBox('vc-in', C.type_ph) +
      '<p class="vc-fb" aria-live="polite"></p>' +
      '<div class="vc-row vc-gshow"><button type="button" data-v="gshow">' + esc(C.ux_show) + '</button></div>' +
      '<div class="vc-after" hidden><div class="vc-acts">' + oneBtn(w.xaid, w.ex, C.listen) +
      (sr ? '<button type="button" class="vc-mic" data-v="say" data-t="x">' + IC.mic + esc(C.gap_say) + '</button>' : '') + '</div><p class="vc-fb2" aria-live="polite"></p>' +
      '<div class="vc-own"><p class="vc-qq">' + esc(fmt(C.own_task, { w: w.en })) + '</p><p class="vc-exmn" lang="en">' + esc(fmt(C.own_cue, { c: w.col })) + '</p>' +
      '<div class="vc-type"><label class="sr" for="vc-own">' + esc(C.own_ph) + '</label><input id="vc-own" type="text" lang="en" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="' + esc(C.own_ph) + '">' +
      '<button type="button" data-v="owncheck">' + esc(C.check) + '</button></div>' +
      (sr ? '<div class="vc-acts"><button type="button" class="vc-mic" data-v="say" data-t="o">' + IC.mic + esc(C.say_btn) + '</button></div>' : '') +
      '<p class="vc-fb3" aria-live="polite"></p></div></div></div>');
    focusFirst('#vc-in');
  }
  function gapResult(ok, shown) {
    var w = cur.q[cur.i], k = key(w.en), fb = ov.querySelector('.vc-fb'), good = ok && cur.tries <= 1;
    cur.solved = true;
    if (!good) { cur.miss[w.en] = w; miss(k, cur.set.id); }
    rvGrade(w, good && !(cur.graded && cur.graded[k] === 0));
    if (markDone(3)) { cur.st[3][1]++; if (good) cur.st[3][0]++; }
    addWord(k, cur.set.id); touch(k); save();
    if (shown) { fb.className = 'vc-fb bad'; fb.textContent = fmt(C.type_show, { a: cur.gap.a }); }
    ov.querySelector('.vc-blank').textContent = cur.gap.a; ov.querySelector('.vc-blank').classList.add('on');
    ov.querySelector('#vc-in').disabled = true; ov.querySelector('[data-v="tcheck"]').disabled = true;
    var gs = ov.querySelector('.vc-gshow'); if (gs) { gs.hidden = true; gs.style.display = 'none'; }
    if (!cur.wr) ov.querySelector('.vc-after').hidden = false;
    play(w.xaid, w.ex);
  }
  function gapCheck() {
    if (cur.solved) return;
    var w = cur.q[cur.i], inp = ov.querySelector('#vc-in'), fb = ov.querySelector('.vc-fb');
    var r = typed(inp.value, [cur.gap.a]);
    if (r === 'cyr' || !String(inp.value).trim()) { fb.className = 'vc-fb info'; fb.textContent = r === 'cyr' ? C.type_cyr : C.type_empty; announce(fb.textContent); return; }
    cur.tries++;
    if (r === true || r === 'apos') { fb.className = 'vc-fb ok'; fb.textContent = r === true ? C.type_ok : fmt(C.type_apos, { a: cur.gap.a }); announce(fb.textContent); return gapResult(true); }
    if (r === 'typo' || (cur.gap.a.toLowerCase() !== w.en.toLowerCase() && typed(inp.value, [w.en]) === true)) {
      fb.className = 'vc-fb mid'; fb.textContent = fmt(C.type_typo, { a: cur.gap.a }); announce(fb.textContent); cur.tries = 2; return gapResult(false);
    }
    if (cur.tries >= 2) { announce(fmt(C.type_show, { a: cur.gap.a })); return gapResult(false, true); }
    fb.className = 'vc-fb bad'; fb.textContent = C.type_bad; announce(C.type_bad);
    try { inp.select(); } catch (e) {}
  }
  // Өөрийн өгүүлбэр: үг нь (аль ч хэлбэрээр) орсон, 3-аас олон үгтэй байвал болно
  function ownShow() {   // 01-03 00:22 эзэн «өгүүлбэр зохио гэвэл бэлэн юм өгөөд байна»: 2-р алхам = өөрөө өгүүлбэр зохиож бичих
    var w = cur.q[cur.i];
    body('<div class="vc-q vc-tq"><p class="vc-qq">«' + esc(w.en) + '» үгээр өөрөө өгүүлбэр зохиож бичээрэй:</p>' +
      (w.col ? '<p class="vc-exmn" lang="en">' + esc(fmt(C.own_cue, { c: w.col })) + '</p>' : '') +
      '<div class="vc-type"><label class="sr" for="vc-own">' + esc(C.own_ph) + '</label><input id="vc-own" type="text" lang="en" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="' + esc(C.own_ph) + '">' +
      '<button type="button" class="vc-pri" data-v="owncheck">' + esc(C.check) + '</button></div>' +
      '<p class="vc-fb3" aria-live="polite"></p><p class="vc-ownex" hidden lang="en"></p></div>');
    focusFirst('#vc-own');
  }
  function ownResult(text, out) {
    var w = cur.q[cur.i], t = String(text || ''), toks = t.split(/\s+/).filter(Boolean);
    var re = new RegExp('\\b' + w.en.split(/\s+/).map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, Math.max(3, x.length - 2)) + '\\w*'; }).join('\\s+'), 'i');
    var ok = re.test(t) && toks.length >= 3 && !/[А-Яа-яЁёӨөҮү]/.test(t);
    out.className = 'vc-fb3 ' + (ok ? 'ok' : 'bad');
    out.innerHTML = esc(fmt(ok ? C.own_ok : C.own_no, { w: w.en })) + (t ? '<br><span class="vc-heard" lang="en">«' + esc(t) + '»</span>' : '');
    announce(out.textContent);
    if (ok && !cur.ownDone) { cur.ownDone = true; cur.own++; }
    if (ok && cur.wr) { rvGrade(w, true); var ex = ov.querySelector('.vc-ownex'); if (ex && w.ex) { ex.hidden = false; ex.innerHTML = '<small>Бас ингэж хэлж болно:</small> ' + hlEx(w.ex, w.en) + ' — ' + esc(w.exmn); play(w.xaid, w.ex); } }
  }

  /* Сэдвийн төгсгөл: бүх үгээр дасгал хийсний дараа */
  function setDone() {
    stopAudio(); srStop();
    cur.fin = true; tabs();
    var n = cur.q.length, seen = cur.done.filter(Boolean).length, ms = Object.keys(cur.miss).map(function (k) { return cur.miss[k]; });
    var lines = '<p>' + esc(fmt(C.ux_done, { k: seen, n: n })) + '</p>' +
      [1, 2, 3].filter(function (m) { return cur.st[m][1]; }).map(function (m) { return '<p>' + esc(fmt(C.ux_done_m, { m: C.modes[m], a: cur.st[m][0], n: cur.st[m][1] })) + '</p>'; }).join('') +
      (cur.own ? '<p>' + esc(fmt(C.ux_own, { k: cur.own })) + '</p>' : '') +
      (ms.length ? '<p>' + esc(C.quiz_done_miss) + '</p>' + missList(ms) : '');
    var nv = ov.querySelector('[data-vc="wnav"]'); if (nv) nv.hidden = true; hint('');
    body(resHtml(C.ux_done_h, lines, null, '<button type="button" data-v="restart">' + esc(C.ux_restart) + '</button> <button type="button" data-v="chooser">Горим солих</button>'));
    announce(C.ux_done_h); focusFirst('.vc-res .vc-pri');
  }

  /* 5. Өнөөдөр давтах үгс (гишүүнчлэлээр хязгаарлахгүй): 1–2-р хайрцагт таних, 3-аас дээш бичих */
  function reviewStart() {   // 23:50 эзэн: «Өнөөдөр давтах» ч сэдэвтэй адил — горимоо сонгоод бүх давтах үгээ нэг горимоор
    var ks = reviewKeys(); if (!ks.length) { home(); return; }
    try { history.replaceState(null, '', location.pathname + location.search + '#vocab-review'); } catch (e) {}
    openBox(C.review_h, fmt(C.words_n, { n: ks.length }), true);
    ks.forEach(function (k) { addWord(k, WORD[k].sid); });
    var ws = ks.map(function (k) { return WORD[k]; });
    cur = { rv2: 1, graded: {}, set: { id: null, words: ws }, q: ws.slice(), i: 0, mode: 0, done: [], st: { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, miss: {}, own: 0, newN: 0 };
    prep(); chooser();
  }
  function rvGrade(w, ok) { if (!cur || !cur.rv2 || !w) return; var k = key(w.en); if (cur.graded[k] != null) return; cur.graded[k] = ok ? 1 : 0; grade(k, ok); if (ok) mkOk(k); save(); }

  function reviewShow() {
    var item = cur.q[cur.i]; if (!item) return reviewDone();
    cur.solved = false; cur.tries = 0;
    var head = '', prog = '<p class="vc-prog">' + esc(fmt(C.card_n, { i: Math.min(cur.i + 1, cur.n), n: cur.n })) + '</p>';
    if (item.typ) {
      body(head + '<div class="vc-q vc-tq"><p class="vc-qq">' + esc(C.q_mn) + '</p><p class="vc-prompt">' + esc(item.w.mn) + '</p><p class="vc-exmn">' + esc(C.col) + ': ' + esc(item.w.cmn) + '</p>' +
        typeBox('vc-in', C.type_ph) + '<p class="vc-fb" aria-live="polite"></p><div class="vc-row" hidden><button type="button" class="vc-pri" data-v="qnext">' + esc(C.next) + '</button></div></div>' + prog);
      focusFirst('#vc-in'); return;
    }
    body(head + qHtml(item) + prog);
    if (!item.dir) play(item.w.aid, item.w.say || item.w.en);
    focusFirst('.vc-opts button');
  }
  function reviewGrade(item, ok) {
    if (item.again) return;   // нэг үгийг нэг өдөр нэг л удаа хайрцагт шилжүүлнэ
    grade(item.k, ok); touch(item.k); if (ok) mkOk(item.k); else mkAdd(item.k);
    if (ok) { cur.ok++; cur.up++; } else { cur.down++; cur.q.push({ w: item.w, k: item.k, dir: 0, b: 1, again: 1 }); }
    save();
  }
  function reviewAnswer(btn) { var item = cur.q[cur.i], ok = answer(btn, item); if (ok !== null) reviewGrade(item, ok); }
  function reviewType() {
    if (cur.solved) return;
    var item = cur.q[cur.i], w = item.w, inp = ov.querySelector('#vc-in'), fb = ov.querySelector('.vc-fb');
    var r = typed(inp.value, [w.en].concat(w.alt || []));
    if (r === 'cyr' || !String(inp.value).trim()) { fb.className = 'vc-fb info'; fb.textContent = r === 'cyr' ? C.type_cyr : C.type_empty; return; }
    cur.tries++;
    var ok = r === true || r === 'apos';
    if (!ok && cur.tries < 2 && r !== 'typo') { fb.className = 'vc-fb bad'; fb.textContent = C.type_bad; announce(C.type_bad); try { inp.select(); } catch (e) {} return; }
    cur.solved = true;
    fb.className = 'vc-fb ' + (ok ? 'ok' : r === 'typo' ? 'mid' : 'bad');
    fb.innerHTML = esc(ok ? C.type_ok : r === 'typo' ? fmt(C.type_typo, { a: w.en }) : fmt(C.type_show, { a: w.en })) + exLine(w);
    announce(fb.textContent);
    reviewGrade(item, ok && cur.tries === 1);
    inp.disabled = true; ov.querySelector('[data-v="tcheck"]').disabled = true;
    play(w.aid, w.say || w.en);
    var nx = ov.querySelector('.vc-tq > .vc-row'); nx.hidden = false; try { nx.querySelector('button').focus(); } catch (e) {}
  }
  function reviewDone() {
    stopAudio();
    var big = fmt(C.review_done_h, { a: cur.ok, n: cur.n });
    body(resHtml(big, (cur.up ? '<p>' + esc(C.review_up) + '</p>' : '') + (cur.down ? '<p>' + esc(C.review_down) + '</p>' : ''), null));
    announce(big); focusFirst('.vc-res .vc-pri');
  }

  /* ---------- Товч ---------- */
  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-v]') : null;
    if (!b || !root || (!root.contains(b) && !(ov && ov.contains(b)))) return;
    var v = b.getAttribute('data-v');
    if (v === 'open') return openSet(b.getAttribute('data-id'), 'pick');
    if (v === 'review') return reviewStart();
    if (v === 'more') { showAll = !showAll; home(); var m = root.querySelector('.vc-more'); if (m) m.focus(); return; }
    if (v === 'close') return closeBox();
    if (v === 'play' || v === 'slow') return play(b.getAttribute('data-aid') || null, b.getAttribute('data-t'), v === 'slow');
    if (!cur) return;
    if (v === 'pick') { var pm = b.getAttribute('data-m'); return pickMode(pm === 'auto' ? 'auto' : +pm); }
    if (v === 'chooser') return chooser();
    if (v === 'reveal') { Array.prototype.forEach.call(ov.querySelectorAll('[data-rv="' + b.getAttribute('data-r') + '"]'), function (x) { x.classList.remove('vc-hide'); }); return play(b.getAttribute('data-aid') || null, b.getAttribute('data-t')); }
    if (v === 'wrgap') { stopAudio(); cur.solved = false; cur.tries = 0; cur.ownDone = false; return ownShow(); }
    if (v === 'apause' && AU) { AU.run = !AU.run; AU.tok++; stopAudio(); if (AU.run) autoWord(); else autoDraw(); return; }
    if ((v === 'anext' || v === 'aprev') && AU) { stopAudio(); AU.i = Math.max(0, AU.i + (v === 'anext' ? 1 : -1)); AU.tok++; return autoWord(); }
    if (v === 'again' && AU) { AU.i = 0; AU.run = true; AU.tok++; keepAwake(true); return autoWord(); }
    if (v === 'astop') return autoStop();
    if (v === 'mode') return setMode(+b.getAttribute('data-m'));
    if (v === 'flip') return cardFlip();
    if (v === 'opt') return cur.review ? reviewAnswer(b) : listenAnswer(b);
    if (v === 'qnext') { cur.i++; return reviewShow(); }
    if (v === 'tcheck') return cur.review ? reviewType() : (cur.mode === 3 || cur.gapStep) ? gapCheck() : typeCheck();
    if (v === 'wnext' || v === 'wprev') return goWord(v === 'wnext' ? 1 : -1);   /* ux_1213: нэг үг → дараагийн үг, горим хэвээр */
    if (v === 'gshow') { srStop(); if (!cur.solved) { cur.tries = 2; gapResult(false, true); } return; }
    if (v === 'restart') { cur.i = 0; cur.done = []; cur.st = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }; cur.miss = {}; cur.own = 0; return setMode(cur.mode); }
    if (v === 'say') return sayCheck(b);
    if (v === 'owncheck') return ownResult(ov.querySelector('#vc-own').value, ov.querySelector('.vc-fb3'));
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !ov || !e.target.matches || !e.target.matches('.vc-ov input')) return;
    e.preventDefault();
    var b = e.target.id === 'vc-own' ? ov.querySelector('[data-v="owncheck"]') : ov.querySelector('[data-v="tcheck"]');
    if (b && !b.disabled) b.click();
    else { var n = ov.querySelector('.vc-row:not([hidden]) button:not([disabled])'); if (n) n.click(); }   /* ux_1213 */
  });

  /* vocab_a2 (S-VOC 2026-12-13): Суурь шатны сэдвүүд (stage a2). lesson2.js a2Open()-тэй ижил: эзэмшигч (ztt_edit, zerototalk@gmail.com)
     эсвэл lessons2/a2_index.json open:true. Бусдад A2 сэдэв огт ачаалахгүй — «Суурь шат … хаалттай» мөр хэвээр, Анхан шат өөрчлөгдөхгүй. */
  var A2OK = false;
  function a2Owner() { try { if (g.localStorage.getItem('ztt_edit')) return true; var me = JSON.parse(g.localStorage.getItem('ztt:me') || 'null'); if (me && String(me.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {} try { var pv = JSON.parse(g.localStorage.getItem('ztt:l2:prog') || 'null'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('a2_u20_9') >= 0) return true; } catch (e) {}   /* owner_lv v1: серверийн эзэмшигчийн тэмдэг (lesson2.js-тэй ижил) */ return false; }
  function a2Check() {
    if (a2Owner()) { A2OK = true; return Promise.resolve(); }
    return fetch('lessons2/a2_index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { A2OK = !!(x && x.open === true); lsSet('ztt:vocab:a2', A2OK); },
      function () { A2OK = lsGet('ztt:vocab:a2') === true; });
  }
  /* vocab_b1 v1: Дунд шат (stage mid) — эзэмшигч (a2Owner, серверийн b1_u20_9 тэмдэг) эсвэл lessons2/b1_index.json open:true */
  var B1OK = false;
  function b1Owner() {
    if (a2Owner()) return true;
    try { var pv = JSON.parse(g.localStorage.getItem('ztt:l2:prog') || 'null'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('b1_u20_9') >= 0) return true; } catch (e) {}
    return false;
  }
  function b1Check() {
    if (b1Owner()) { B1OK = true; return Promise.resolve(); }
    return fetch('lessons2/b1_index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { B1OK = !!(x && x.open === true); lsSet('ztt:vocab:b1', B1OK); },
      function () { B1OK = lsGet('ztt:vocab:b1') === true; });
  }
  /* vocab_b2 v1: Ахисан шат (stage adv) — эзэмшигч (a2Owner, серверийн b2_u20_9 тэмдэг) эсвэл lessons2/b2_index.json open:true. Хаалттай үед мөр огт харагдахгүй. */
  var B2OK = false;
  function b2Owner() {
    if (a2Owner()) return true;
    try { var pv = JSON.parse(g.localStorage.getItem('ztt:l2:prog') || 'null'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('b2_u20_9') >= 0) return true; } catch (e) {}
    return false;
  }
  function b2Check() {
    if (b2Owner()) { B2OK = true; return Promise.resolve(); }
    return fetch('lessons2/b2_index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { B2OK = !!(x && x.open === true); lsSet('ztt:vocab:b2', B2OK); },
      function () { B2OK = lsGet('ztt:vocab:b2') === true; });
  }
  function stageOk(s) { return !!s && (s.stage === 'a2' ? A2OK : s.stage === 'mid' ? B1OK : s.stage === 'adv' ? B2OK : true); }
  /* ---------- Ачаалах ---------- */
  function start(d) {
    D = d; C = d.copy || {}; GOAL = d.goal || GOAL; GAPS = d.gaps || GAPS;
    try { C.uria = 'Өдөрт {g} үг цээжилбэл {days} хоногт {m} үг сурна'.replace('{g}', GOAL); css6b(); } catch (e) {}   // site6b
    SETS = (d.sets || []).filter(stageOk); SET = {}; WORD = {}; ALL = [];   // vocab_a2: Суурь шат зөвхөн нээлттэй үед
    SETS.forEach(function (s) { SET[s.id] = s; s.words.forEach(function (w) { w.sid = s.id; WORD[key(w.en)] = w; ALL.push(w); }); });
    mineSet();
    st = load(); save();
    home();
    extras();
    var h = location.hash;
    if (/^#vocab-review$/.test(h)) reviewStart();
    else if (/^#vocab-/.test(h) && SET[h.slice(7)]) openSet(h.slice(7), 'pick');
    else if (h === '#vocab') try { root.scrollIntoView({ block: 'start' }); } catch (e) {}
  }
  /* owner_layout v1 (эзэн 2026-12-08 14:02): «Тэлэх» = тухайн сэдэв, тухайн шатны нэмэлт үг, хэллэг. telekh.json { v:1, sets: { <сэдвийн id>: [үг…] } }
     (review/telekh_words.json-оос review/owner_layout_patch.py үүсгэнэ). Файл байхгүй, хоосон бол юу ч нэмэхгүй. Багцын id = <сэдэв>-x. */
  var XT = "Нэмэлт үг", NOAUD = {};   // бичлэггүй нэмэлт үгийн бичвэр → сонсох товчгүй
  function extras() {
    if (!g.fetch || SET.__x) return; SET.__x = 1;
    // media_1213: «Нэмэлт үг»-ийн бичлэгийн id-г зөвхөн lessons2/audio/index.json-д байвал үлдээнэ (бичлэггүй бол сонсох товчгүй хэвээр)
    Promise.all([fetch('telekh.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }),
      fetch((/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/index.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })]).then(function (dd) {
      var d = dd[0], AH = {}; (Array.isArray(dd[1]) ? dd[1] : []).forEach(function (x) { AH[String(typeof x === 'string' ? x : (x && x.id) || '').replace(/\.mp3$/, '')] = 1; });
      var sets = d && d.sets && typeof d.sets === 'object' ? d.sets : {}, n = 0;
      Object.keys(sets).forEach(function (sid) {
        var base = SET[sid], list = sets[sid]; if (!base || !(list instanceof Array) || SET[sid + '-x']) return;
        var ws = list.filter(function (w) { return w && w.en && w.mn && !WORD[key(w.en)]; }).map(function (w) { return { en: String(w.en), mn: String(w.mn), col: String(w.col || w.en), cmn: String(w.cmn || w.mn), ex: String(w.ex || w.en), exmn: String(w.exmn || ''), conf: w.conf instanceof Array ? w.conf : [], alt: w.alt instanceof Array ? w.alt : [], aid: AH[w.aid] ? w.aid : '', xaid: AH[w.xaid] ? w.xaid : '', caid: AH[w.caid] ? w.caid : '', say: w.say || '' }; });
        if (!ws.length) return;
        var xs = { id: sid + '-x', title: base.title + ' — ' + XT, stage: base.stage, date: '', codes: [], lesson: '', words: ws, x: 1, lno: base.lno };
        ws.forEach(function (w) { w.sid = xs.id; WORD[key(w.en)] = w; ALL.push(w); if (!w.aid) NOAUD[w.en] = 1; if (!w.caid) NOAUD[w.col] = 1; if (!w.xaid) NOAUD[w.ex] = 1; });
        SETS.splice(SETS.indexOf(base) + 1, 0, xs); SET[xs.id] = xs; n++;
      });
      if (n) { home(); var h = location.hash; if (/^#vocab-/.test(h) && SET[h.slice(7)] && SET[h.slice(7)].x && !ov) openSet(h.slice(7), 'pick'); }
    }).catch(function () {});
  }
  /* «Миний цээжлэх үгс» (2026-12-06): толь бичгээс (dict.js) нэмсэн, «Үгийн сан»-д байхгүй үгс. localStorage 'ztt:mywords' [{en, mn, ex, exmn, aid, xaid}] */
  var MKEY = 'ztt:mywords';
  function mineWord(w) { return { en: String(w.en), mn: String(w.mn || ''), col: String(w.en), cmn: String(w.mn || ''), ex: String(w.ex || w.en), exmn: String(w.exmn || ''), conf: [], aid: w.aid || '', xaid: w.xaid || '', caid: '', say: w.say || '' }; }
  function mineSet() {
    var my = lsGet(MKEY); if (!(my instanceof Array)) my = [];
    var words = my.filter(function (w) { return w && w.en && w.mn && !WORD[key(w.en)]; }).slice(0, 500).map(mineWord);
    if (!words.length) return;
    var s = { id: 'mine', title: C.mine_title || 'Миний цээжлэх үгс', stage: ((D && D.stages && D.stages[0]) || {}).id || 'a1', date: '', codes: [], lesson: '', words: words };
    SETS.push(s); SET.mine = s; words.forEach(function (w) { w.sid = 'mine'; WORD[key(w.en)] = w; ALL.push(w); });
  }
  // dict.js: үгийг цээжлэх жагсаалтад нэмнэ → true (шинээр нэмсэн) | false (аль хэдийн байсан)
  function addMine(w) {
    if (!w || !w.en || !w.mn) return false;
    var k = key(w.en);
    if (!WORD[k]) {
      var my = lsGet(MKEY); if (!(my instanceof Array)) my = [];
      if (!my.some(function (x) { return x && key(x.en) === k; })) { my.push({ en: w.en, mn: w.mn, ex: w.ex || '', exmn: w.exmn || '', aid: w.aid || '', xaid: w.xaid || '', say: w.say || '' }); lsSet(MKEY, my.slice(-500)); }
      if (D) { var nw = mineWord(w); if (!SET.mine) { SET.mine = { id: 'mine', title: C.mine_title || 'Миний цээжлэх үгс', stage: ((D.stages || [])[0] || {}).id || 'a1', date: '', codes: [], lesson: '', words: [] }; SETS.push(SET.mine); }
        nw.sid = 'mine'; SET.mine.words.push(nw); WORD[k] = nw; ALL.push(nw); }
    }
    if (!st) st = load();
    var added = addWord(k, WORD[k] ? WORD[k].sid : 'mine'); save(); try { home(); } catch (e) {}
    return added;
  }
  function hasMine(en) { return !!(st && st.w[key(en)]); }
  function init() {
    root = doc.getElementById('vocab'); if (!root) return;
    st = load();
    var c = lsGet('ztt:vocab:data');
    a2Check().then(b1Check).then(b2Check).then(function () { return fetch('vocab.json', { cache: 'no-cache' }); }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {   // vocab_a2
      lsSet('ztt:vocab:data', d); start(d);
    }, function () { if (c) start(c); else root.innerHTML = '<p class="vc-note">' + esc((c && c.copy && c.copy.offline) || 'Интернэт холболтоо шалгаад хуудсаа дахин ачаалаарай.') + '</p>'; });
    g.addEventListener('hashchange', function () {
      if (!D) return;
      var h = location.hash;
      if (h === '#vocab-review' && !ov) reviewStart();
      else if (/^#vocab-/.test(h) && SET[h.slice(7)] && !(cur && cur.set && cur.set.id === h.slice(7))) openSet(h.slice(7), 'pick');
    });
  }
  // Туршилтад (e2e): дотоод төлөв
  g.ZTTVocab = { review: function () { return reviewKeys(); }, add: addMine, has: hasMine, state: function () { return st; }, due: function () { return dueKeys(); }, today: today, home: function () { home(); },
    _grade: function (k, ok) { grade(k, ok); save(); } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
