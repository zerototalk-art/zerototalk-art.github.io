/* Zero to Talk — Тоглоомын төв v2: DOM-гүй цэвэр функцууд.
   Хөтөчид window.GMCore, node-д require('./game-core.js') болж ажиллана (тест: /tmp/g2test).
   v2.1 (review/game2_fixes_log.md): нээх өдөр 2026-12-07, шатлалт оноо (туршлагын оноо), «Өдрийн 5»-д ярих хэсгийг 🎤 тэмдгээр,
   хичээлийн дарааллаар шинэ үг, дуудлага төстэй сонголт, хос олоход тоо оруулахгүй, урилгын холбоосын хамгаалалт. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GMCore = api;
})(this, function () {
  'use strict';
  var RACE_SEC = 60, PENALTY_MS = 3000, ROUNDS = 10;

  /* ---------- Санамсаргүй тоо: үрээс (seed) тогтмол дараалал ---------- */
  function hash(str) {                                   // FNV-1a 32 бит
    var h = 2166136261; str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    a = a >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function rng(seedStr) { return mulberry32(hash(seedStr)); }
  function shuffle(a, rnd) { rnd = rnd || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function newSeed(rnd) { rnd = rnd || Math.random; var s = ''; for (var i = 0; i < 6; i++) s += 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(Math.floor(rnd() * 32)); return s; }

  /* ---------- Улаанбаатарын огноо (UTC+8, зуны цаг байхгүй) ---------- */
  var DAY = 864e5, UB = 8 * 3600e3;
  var LAUNCH = Date.UTC(2026, 11, 7) / DAY;              // «Өдрийн 5» №1 = 2026-12-07 (UB)
  function ubDay(now) { return Math.floor((now + UB) / DAY); }
  function msToNext(now) { return (ubDay(now) + 1) * DAY - UB - now; }
  function dayNo(day) { return Math.max(1, day - LAUNCH + 1); }     // нээхээс өмнөх өдрүүд бүгд №1 (урьдчилан үзэх)
  function preLaunch(day) { return day < LAUNCH; }
  function noToDay(no) { return no + LAUNCH - 1; }
  function hms(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
  }

  /* ---------- v1: төөрөгдүүлэх сонголт (game_fe C4, game_mn C3) ---------- */
  var STOP = { 'байна': 1, 'please': 1, 'that': 1, 'your': 1, 'you': 1 };
  function toks(s) { return String(s).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^a-zа-яөүё']+/i).filter(function (t) { return t.length >= 4 && !STOP[t]; }); }
  function person(s) { return /\(хүн\)/.test(String(s)); }
  function clash(a, b) {
    if (person(a) !== person(b)) return false;
    var B = toks(b); return toks(a).some(function (t) { return B.indexOf(t) >= 0; });
  }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-zа-яөүё0-9]+/gi, ''); }
  function isNum(w) { return typeof w.n === 'number'; }
  // Үгийн төрөл: build_games.py-ийн k (loan, country, nat, greet, ask, noun), эсвэл хэллэг/үг (design S5)
  function kindOf(w) { return w.k || (/ /.test(w.en) || /[.?!]$/.test(w.en) ? 'ph' : 'w'); }
  function phrase(w) { return / /.test(w.en) || /[.?!]$/.test(w.en); }
  function compatible(w, x, field) {
    if (x === w || isNum(x) !== isNum(w)) return false;
    if (w.g && x.g === w.g) return false;
    if (norm(x[field]) === norm(w[field]) || norm(x.en) === norm(w.en) || norm(x.mn) === norm(w.mn)) return false;
    if (!isNum(w) && (clash(x.mn, w.mn) || clash(x.en, w.en))) return false;
    return true;
  }
  function distract(w, field, n, words, rnd) {
    rnd = rnd || Math.random; n = n || 3;
    var pool = words.filter(function (x) { return compatible(w, x, field); }), order;
    if (isNum(w)) {
      var sc = function (x) { return (x.n % 10 === w.n % 10) ? 0 : Math.abs(x.n - w.n); };
      order = shuffle(pool, rnd).sort(function (a, b) { return sc(a) - sc(b); });
      order = order.slice(0, 1).concat(shuffle(order.slice(1, 5), rnd), order.slice(5));
    } else {
      var sc2 = function (x) { return 4 * (kindOf(x) === kindOf(w)) + 2 * (phrase(x) === phrase(w)) + (x.l === w.l); };
      order = shuffle(pool, rnd).sort(function (a, b) { return sc2(b) - sc2(a); });
    }
    var seen = {}, out = [w[field]]; seen[norm(w[field])] = 1;
    order.forEach(function (x) { var k = norm(x[field]); if (out.length < n && !seen[k]) { seen[k] = 1; out.push(x[field]); } });
    return shuffle(out, rnd);
  }
  // «Сонсоод ол»: дуудлага төстэй сонголтыг (sim) түрүүлнэ (design M8). simOnly: зөвхөн sim (Шат 5-аас)
  function listenOpts(w, n, words, rnd, simOnly) {
    rnd = rnd || Math.random; n = n || 4;
    var out = [w.en], seen = {}; seen[norm(w.en)] = 1;
    shuffle(w.sim || [], rnd).forEach(function (x) { if (out.length < n && !seen[norm(x)]) { seen[norm(x)] = 1; out.push(x); } });
    if (out.length < n && !(simOnly && out.length >= 3)) distract(w, 'en', n + 3, words, rnd).forEach(function (x) { if (out.length < n && !seen[norm(x)]) { seen[norm(x)] = 1; out.push(x); } });
    return shuffle(out, rnd);
  }
  // Өгүүлбэрийн монгол утгын сонголт (хавтанг ашиглахгүй үед, жишээ нь микрофонгүй «Өдрийн 5»)
  function distractSent(s, n, sents, rnd) {
    var seen = {}, out = [s.mn]; seen[norm(s.mn)] = 1;
    shuffle(sents, rnd).forEach(function (x) { var k = norm(x.mn); if (out.length < n && x !== s && !seen[k] && norm(x.en) !== norm(s.en)) { seen[k] = 1; out.push(x.mn); } });
    return shuffle(out, rnd);
  }
  function needsAudio(q) { return !!(q.aid || q.say); }
  function pickQuiz(quiz, rounds, hear, rnd) {
    rnd = rnd || Math.random; rounds = rounds || ROUNDS;
    var byL = {};
    quiz.forEach(function (q) { if (hear || !needsAudio(q)) (byL[q.l] = byL[q.l] || []).push(q); });
    var out = [], ls = Object.keys(byL);
    while (out.length < rounds && ls.length) {
      ls = shuffle(ls, rnd);
      ls.forEach(function (l) { if (out.length < rounds && byL[l].length) out.push(byL[l].splice(Math.floor(rnd() * byL[l].length), 1)[0]); });
      ls = ls.filter(function (l) { return byL[l].length; });
    }
    return shuffle(out, rnd);
  }

  /* ---------- Цаг (v1): хананы цагаар, торгууль, түр зогсолт ---------- */
  function Clock(sec, now) { this.total = sec * 1000; this.end = now + this.total; this.paused = 0; }
  Clock.prototype.left = function (now) { return Math.max(0, Math.ceil((this.end - (this.paused || now)) / 1000)); };
  Clock.prototype.leftMs = function (now) { return Math.max(0, this.end - (this.paused || now)); };
  Clock.prototype.frac = function (now) { return Math.max(0, Math.min(1, (this.end - (this.paused || now)) / this.total)); };
  Clock.prototype.pause = function (now) { if (!this.paused) this.paused = now; };
  Clock.prototype.resume = function (now) { if (this.paused) { this.end += now - this.paused; this.paused = 0; } };
  Clock.prototype.penalty = function (ms) { this.end -= ms; };
  // Секундомер (хос олох уралдаан): өнгөрсөн хугацаа, түр зогсолт, торгууль
  function Watch(now) { this.t0 = now; this.paused = 0; this.pen = 0; }
  Watch.prototype.ms = function (now) { return (this.paused || now) - this.t0 + this.pen; };
  Watch.prototype.pause = function (now) { if (!this.paused) this.paused = now; };
  Watch.prototype.resume = function (now) { if (this.paused) { this.t0 += now - this.paused; this.paused = 0; } };
  Watch.prototype.penalty = function (ms) { this.pen += ms; };

  /* ---------- Оноо, түвшин ---------- */
  var LEVEL_MAX = 20, DAILY_GOAL = 30;
  function comboMult(run) { return run >= 6 ? 3 : run >= 3 ? 2 : 1; }
  function comboBonus(run) { var m = comboMult(run); return m === 3 ? 10 : m === 2 ? 5 : 0; }
  function speedBonus(ms) { return ms <= 1500 ? 5 : ms <= 3000 ? 3 : ms <= 5000 ? 1 : 0; }
  function racePoints(run, ms) { return 10 * comboMult(run) + speedBonus(ms); }        // run = энэ хариултын дараах дараалал; ×2 (3+), ×3 (6+)
  function levelStart(lv) { return 50 * lv * (lv - 1); }                                 // N-ээс N+1 рүү 100·N оноо
  function level(xp) {
    xp = Math.max(0, Math.floor(Number(xp) || 0));
    var lv = 1; while (lv < LEVEL_MAX && xp >= levelStart(lv + 1)) lv++;
    return { lv: lv, into: xp - levelStart(lv), need: lv < LEVEL_MAX ? 100 * lv : 0, max: lv === LEVEL_MAX };
  }
  // Хос олох: бага хугацаа сайн. Буруу хос бүр +2 с (нийт ба тойргийн цагт), тойрогт 3 буруу тутамд +4 с ба зөв хосыг үзүүлнэ.
  var MATCH_ROUNDS = 3, MATCH_PAIRS = 5, MATCH_LIMIT = [45, 35, 25], MATCH_PEN = 2000, MATCH_CAP = 3, MATCH_CAP_PEN = 4000;
  // Туршлагын оноо (design M5 хүснэгт): тоглоом бүрт дээд хязгаартай. Оноо (score) нь зөвхөн дээд амжилт, урилгад.
  function matchXp(clean, ms, done, wrongs) {
    var tb = done && wrongs <= 3 ? Math.max(0, Math.min(10, Math.round((60000 - ms) / 3000))) : 0;
    return Math.min(50, 3 * clean + tb);
  }
  var XP_ITEM = { spell: [8, 4], sent: [8, 4], review: [6, 6], quiz: [5, 5], listen: [5, 5] };
  function dailyXp(res, practice) {
    var sc = gridScore(res);
    if (practice) return 5 * sc;
    return 10 * sc + (res.length >= 5 ? 10 : 0) + (res[4] === 's' ? 10 : 0);
  }
  // o = {ok, res, pairs, clean, wrongs, done, ms, spoke, stars3, practice}
  function xpFor(kind, o) {
    if (kind === 'race') return Math.min(60, 2 * (o.ok | 0));
    if (kind === 'match') return matchXp(o.clean | 0, o.ms || 0, !!o.done, o.wrongs | 0);
    if (kind === 'daily') return dailyXp(o.res || [], o.practice);
    if (kind === 'speak') return 15 * (o.spoke | 0) + 5 * (o.stars3 | 0);
    var t = XP_ITEM[kind] || [5, 5], x = 0;
    (o.res || []).forEach(function (r) { x += r === 'g' ? t[0] : r === 'y' ? t[1] : 0; });
    return x;
  }
  // Үг угсрах: 🟩 алдаагүй; 🟨 1–2 алдаа (зөвлөгөө = 2 дахь алдаа); 🟥 3+ алдаа эсвэл хариуг харсан (design M3)
  var SPELL_REVEAL = 4;
  function spellGrade(errs, hinted, revealed) {
    if (revealed) return 'r';
    var e = hinted ? Math.max(errs, 2) : errs;
    return e === 0 ? 'g' : e <= 2 ? 'y' : 'r';
  }

  /* ---------- Тасралтгүй өдөр, хамгаалалт ---------- */
  // st = {s: тасралтгүй өдөр, l: сүүлд тоглосон өдөр, f: хамгаалалт (≤2), b: хамгийн урт}
  var FREEZE_MAX = 2, FREEZE_EVERY = 7;
  function streakPlay(st, day) {
    st = st && typeof st.l === 'number' ? { s: st.s | 0, l: st.l, f: st.f | 0, b: st.b | 0 } : null;
    if (!st) return { st: { s: 1, l: day, f: 0, b: 1 }, ev: 'first', used: 0, earned: false };
    if (day <= st.l) return { st: st, ev: 'same', used: 0, earned: false };       // өнөөдөр тоглосон (эсвэл цаг ухарсан)
    var gap = day - st.l - 1, used = 0, ev;
    if (gap === 0) { st.s++; ev = 'inc'; }
    else if (gap <= st.f) { st.f -= gap; used = gap; st.s++; ev = 'freeze'; }
    else { st.s = 1; ev = 'reset'; }
    st.l = day;
    var earned = false;
    if (ev !== 'reset' && st.s % FREEZE_EVERY === 0 && st.f < FREEZE_MAX) { st.f++; earned = true; }
    if (st.s > st.b) st.b = st.s;
    return { st: st, ev: ev, used: used, earned: earned };
  }
  function streakView(st, day) {
    if (!st || typeof st.l !== 'number') return { s: 0, f: 0, today: false, risk: false };
    var gap = day - st.l - 1, f = st.f | 0;
    if (day <= st.l) return { s: st.s, f: f, today: true, risk: false };
    if (gap <= f) return { s: st.s, f: f, today: false, risk: true, freeze: gap };     // өнөөдөр тоглоогүй, хадгалагдсан хэвээр
    return { s: 0, f: f, today: false, risk: false, lost: st.s };
  }

  /* ---------- Лейтнерийн завсартай давтлага ---------- */
  // box 0–5, давтах хугацаа (өдөр): 0, 1, 2, 4, 8, 16. Буруу → box 0 (өнөөдөр дахин). Зөв → box+1.
  var LT_INT = [0, 1, 2, 4, 8, 16], LT_DUE_FRAC = 0.6;
  // grade: 'g' (санаж бичсэн, хэлсэн) → box+1, 'm' (сонголтоос таньсан) → box+1 гэхдээ 2-оос дээш гарахгүй (design S6),
  // 'y' (зөвлөгөөтэй зөв) → box хэвээр (хамгийн багадаа 1), 'r' (буруу) → box 0.
  var LT_RECOG_MAX = 2;
  function ltUpdate(map, key, grade, day) {
    var e = map[key] || { b: 0, d: day, n: 0 };
    if (grade === true) grade = 'g'; else if (grade === false) grade = 'r';
    var b = grade === 'g' ? Math.min(5, e.b + 1) : grade === 'm' ? (e.b < LT_RECOG_MAX ? e.b + 1 : e.b) : grade === 'y' ? Math.max(1, e.b) : 0;
    map[key] = { b: b, d: day + LT_INT[b], n: (e.n | 0) + 1 };
    return map[key];
  }
  function ltIsDue(e, day) { return !!e && e.d <= day; }
  function ltDue(map, keys, day) {
    return keys.filter(function (k) { return ltIsDue(map[k], day); })
      .sort(function (a, b) { return (map[a].d - map[b].d) || (map[a].b - map[b].b); });
  }
  // n зүйл: ≈60% нь давтах хугацаа болсон, үлдсэн нь шинэ (огт үзээгүйг түрүүлж), дараа нь бусад.
  // ord(it) өгвөл шинэ зүйлс хичээлийн дарааллаар (design M6) ирж, давтах зүйлсийн дараа 4-өөр бүлэглэн холилдоно.
  function blockShuffle(list, size, rnd) { var out = []; for (var i = 0; i < list.length; i += size) out = out.concat(shuffle(list.slice(i, i + size), rnd)); return out; }
  function ltPick(items, keyFn, map, day, n, rnd, frac, ord) {
    rnd = rnd || Math.random; frac = frac == null ? LT_DUE_FRAC : frac;
    var due = [], fresh = [], rest = [];
    shuffle(items, rnd).forEach(function (it) {
      var e = map[keyFn(it)];
      if (ltIsDue(e, day)) due.push(it); else if (!e) fresh.push(it); else rest.push(it);
    });
    due.sort(function (a, b) { var x = map[keyFn(a)], y = map[keyFn(b)]; return (x.d - y.d) || (x.b - y.b); });
    if (ord) fresh.sort(function (a, b) { return ord(a) - ord(b); });
    var nd = Math.min(due.length, Math.round(n * frac));
    var out = due.slice(0, nd), other = fresh.concat(rest);
    var add = other.slice(0, n - out.length);
    if (ord) return shuffle(out, rnd).concat(blockShuffle(add, 4, rnd), shuffle(due.slice(nd, nd + n - out.length - add.length), rnd));
    out = out.concat(add);
    if (out.length < n) out = out.concat(due.slice(nd, nd + n - out.length));
    return shuffle(out, rnd);
  }
  // Анхны уралдаан: хялбар үгс эхэлнэ (зээлсэн үг, мэндчилгээ, 0–10, улсын нэр), дараа нь хичээлийн дараалал (design M6)
  var EASY_GREET = { 'Hello.': 1, 'Thank you.': 1, 'Goodbye.': 1 };
  function easyRank(w, i) {
    var r = w.k === 'loan' ? 0 : EASY_GREET[w.en] ? 1 : isNum(w) && w.n <= 10 ? 2 : w.k === 'country' ? 3 : 4;
    return r * 1000 + i;
  }
  function ltStrength(e) { return e ? e.b : 0; }

  /* ---------- Үг угсрах ---------- */
  var CONFUSE = { v: 'w', w: 'v', b: 'p', p: 'b', f: 'p', l: 'r', r: 'l', e: 'i', i: 'e', o: 'u', u: 'o', a: 'e', c: 'k', k: 'c', s: 'z', z: 's', t: 'd', d: 't', g: 'j', j: 'g', h: 'x', n: 'm', m: 'n', y: 'i', q: 'k', x: 'k' };
  function spellable(w) { return /^[A-Za-z]{3,10}$/.test(w.en); }
  function spellTiles(word, rnd) {
    rnd = rnd || Math.random;
    var lw = word.toLowerCase(), have = {}, dec = [];
    lw.split('').forEach(function (c) { have[c] = 1; });
    shuffle(lw.split(''), rnd).forEach(function (c) { var d = CONFUSE[c]; if (d && !have[d] && dec.indexOf(d) < 0 && dec.length < 2) dec.push(d); });
    var abc = shuffle('abcdefghijklmnoprstuvwy'.split(''), rnd);
    for (var i = 0; dec.length < 2 && i < abc.length; i++) if (!have[abc[i]] && dec.indexOf(abc[i]) < 0) dec.push(abc[i]);
    var all = lw.split('').concat(dec), t;
    for (var k = 0; k < 6; k++) { t = shuffle(all, rnd); if (t.slice(0, lw.length).join('') !== lw) break; }
    return t.map(function (c, j) { return { ch: c, id: j }; });
  }

  /* ---------- Өгүүлбэр угсрах ---------- */
  function sentTiles(s, rnd) {
    rnd = rnd || Math.random;
    var all = s.t.concat([s.d], s.d2 ? [s.d2] : []), t;   // game_modes v1
    for (var k = 0; k < 6; k++) { t = shuffle(all, rnd); if (t.slice(0, s.t.length).join(' ') !== s.t.join(' ')) break; }
    return t.map(function (w, j) { return { w: w, id: j }; });
  }
  // Зөв дараалал: s.t, эсвэл s.alt доторх өөр зөв дараалал (design M7: «Can you please …?»)
  function sentOrders(s) { return [s.t].concat(Array.isArray(s.alt) ? s.alt : []); }
  function sentCheck(ans, s) { return sentOrders(s).some(function (t) { return ans.length === t.length && ans.every(function (w, i) { return w === t[i]; }); }); }
  // Буруу байрлалтай хавтангууд (индекс) — хамгийн ойр зөв дараалалтай жишнэ
  function sentWrongAt(ans, s) {
    var best = null;
    sentOrders(s).forEach(function (t) { var out = []; ans.forEach(function (w, i) { if (w !== t[i]) out.push(i); }); if (!best || out.length < best.length) best = out; });
    return best;
  }

  /* ---------- Хэлээд үз: үг бүрээр харьцуулах ---------- */
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  var TENS = { 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety' };
  var CONTR = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "isn't": 'is not', "aren't": 'are not', "don't": 'do not', "doesn't": 'does not', "can't": 'can not', "cannot": 'can not', "ok": 'okay' };
  function spWords(s) {                                  // нэг үгийг жиших хэлбэрт: [токенууд]
    s = String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' -]+/g, ' ').replace(/-/g, ' ');
    var out = [];
    s.split(/\s+/).forEach(function (w) {
      w = w.replace(/^'+|'+$/g, ''); if (!w) return;
      if (CONTR[w]) { out.push.apply(out, CONTR[w].split(' ')); return; }
      if (/^\d+$/.test(w)) { var n = Number(w); out.push(n <= 20 ? NUMW[n] : TENS[n] || w); return; }
      var m = /^(\w+)'s$/.exec(w); if (m) { out.push(m[1], 'is'); return; }
      out.push(w);
    });
    return out;
  }
  function lcsMark(a, b) {                               // a-ийн аль токен b-д дарааллаараа таарсныг тэмдэглэнэ
    var n = a.length, m = b.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var ok = a.map(function () { return false; }); i = 0; j = 0;
    while (i < n && j < m) { if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return ok;
  }
  // target: англи өгүүлбэр, alts: танигчийн хувилбарууд. → {words:[{w, ok}], ratio, stars}
  function spCompare(target, alts) {
    var disp = String(target).split(/\s+/).filter(Boolean), groups = disp.map(spWords), flat = [];
    groups.forEach(function (g) { flat.push.apply(flat, g); });
    var best = null;
    (alts && alts.length ? alts : ['']).forEach(function (alt) {
      var ok = lcsMark(flat, spWords(alt)), hit = ok.filter(Boolean).length;
      if (!best || hit > best.hit) best = { ok: ok, hit: hit };
    });
    var k = 0, words = disp.map(function (w, i) {
      var g = groups[i], good = g.length > 0;
      for (var x = 0; x < g.length; x++) if (!best.ok[k + x]) good = false;
      k += g.length; return { w: w, ok: good };
    });
    var total = words.filter(function (x, i) { return groups[i].length; }).length || 1;
    var ratio = words.filter(function (x) { return x.ok; }).length / total;
    return { words: words, ratio: ratio, stars: ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1 };
  }

  /* ---------- Хос олох: нэг тойрогт хоёрдмол утгагүй 5 үг ---------- */
  function matchable(w) { return w.en.length <= 22 && w.mn.length <= 24 && !isNum(w); }   // «six ↔ 6» хэтэрхий амархан (game2_fe N4)
  // Хоёр үг нэг тойрогт хамт гарч болох уу (хос нь хоёрдмол утгагүй байх). Тоо ба үгийг хольж болно.
  function pairOk(a, b) {
    if (a === b || norm(a.en) === norm(b.en) || norm(a.mn) === norm(b.mn)) return false;
    if (isNum(a) || isNum(b)) return true;
    return compatible(a, b, 'mn') && compatible(b, a, 'mn');
  }
  function pickSet(pool, size, rnd, used, keep) {
    var out = [], nums = 0;
    (keep ? pool : shuffle(pool, rnd)).forEach(function (w) {
      if (out.length >= size || (used && used[w.en]) || (isNum(w) && nums >= 2)) return;
      if (out.every(function (x) { return pairOk(x, w); })) { out.push(w); if (isNum(w)) nums++; }
    });
    return out;
  }
  // keep=true: үгсийн өгсөн дарааллыг хадгална (давтах хугацаа болсон үгсийг түрүүлэх үед)
  function matchRounds(words, rnd, rounds, size, keep) {
    rounds = rounds || MATCH_ROUNDS; size = size || MATCH_PAIRS;
    var pool = words.filter(matchable), used = {}, out = [];
    for (var r = 0; r < rounds; r++) {
      var set = pickSet(pool, size, rnd, used, keep);
      if (set.length < size) set = pickSet(pool, size, rnd, null);
      set.forEach(function (w) { used[w.en] = 1; });
      out.push(set);
    }
    return out;
  }

  /* ---------- «Өдрийн 5»: UB огноогоор бүгдэд ижил 5 даалгавар ---------- */
  var NAMES = { bat: 1, saraa: 1, anna: 1, tom: 1, nomin: 1, james: 1, emma: 1, darkhan: 1, erdenet: 1, ulaanbaatar: 1, min: 1, jun: 1 };
  function speakable(s) { return s.t ? s.t.every(function (w) { return !NAMES[w.toLowerCase().replace(/'s$/, '')]; }) : (/ /.test(s.en) && !isNum(s)); }
  function daily(data, day) {
    var rnd = rng('ztt-d5:' + day), W = data.words, S = data.sentences || [], used = {};
    var take = function (list) { for (var i = 0; i < list.length; i++) if (!used[list[i].en]) { used[list[i].en] = 1; return list[i]; } return list[0]; };
    var lw = take(shuffle(W.filter(function (w) { return w.en.length <= 24; }), rnd));
    var listen = { t: 'listen', w: lw, opts: listenOpts(lw, 4, W, rnd), optsMn: distract(lw, 'mn', 4, W, rnd) };
    var ms = pickSet(W.filter(function (w) { return matchable(w) && !used[w.en]; }), 4, rnd, null);
    ms.forEach(function (w) { used[w.en] = 1; });
    var match = { t: 'match', ws: ms, right: shuffle(ms, rnd) };
    var sw = take(shuffle(W.filter(spellable), rnd));
    var spell = { t: 'spell', w: sw, tiles: spellTiles(sw.en, rnd) };
    if (S.length < 3) {                                // өгүүлбэргүй хуучин games.json: үгээр орлуулна
      var w4 = take(shuffle(W, rnd)), w5 = take(shuffle(W, rnd));
      return [listen, match, spell, { t: 'recall', w: w4, opts: distract(w4, 'en', 4, W, rnd) }, { t: 'meaning', w: w5, opts: distract(w5, 'mn', 4, W, rnd) }];
    }
    var ss = shuffle(S, rnd), s1 = ss[0];
    var sent = { t: 'sent', s: s1, tiles: sentTiles(s1, rnd) };
    var sp = ss.filter(function (x) { return x !== s1 && speakable(x); })[0] || ss[1];
    var speak = { t: 'speak', s: sp, opts: distractSent(sp, 4, S, rnd) };
    return [listen, match, spell, sent, speak];
  }
  // Эхний 4 даалгаврыг 🟩🟨🟥-ээр дүгнэнэ. 5 дахь нь ярих: 🎤 хэлсэн, · алгассан (оноонд орохгүй, design M4).
  var GRADE = { g: '🟩', y: '🟨', r: '🟥' }, D5_SCORED = 4;
  function spoke(r) { return r === 's' || r === 'g' || r === 'y'; }      // хуучин бичлэгт 5 дахь нь g/y байж болно
  function grid(res) {
    var sq = res.slice(0, D5_SCORED).map(function (r) { return GRADE[r] || '⬜'; }).join('');
    return res.length > D5_SCORED ? sq + ' ' + (res[D5_SCORED] === '' ? '⬜' : spoke(res[D5_SCORED]) ? '🎤' : '·') : sq;
  }
  function gridScore(res) { return res.slice(0, D5_SCORED).filter(function (r) { return r === 'g' || r === 'y'; }).length; }

  /* ---------- Хуваалцах бичвэр (тооны ард нөхцөл залгахгүй: game_mn A1) ---------- */
  var HOST = 'zerototalk.mn/game.html';
  function dailyShare(no, res, streak) {
    var t = 'Zero to Talk · Өдрийн 5 · №' + no + '\n' + grid(res.slice(0, D5_SCORED)) + '  ' + gridScore(res) + '/' + D5_SCORED + (spoke(res[D5_SCORED]) ? ' 🎤' : '');
    if (streak >= 2) t += '\n🔥 ' + streak + ' өдөр тасралтгүй';
    return t + '\n' + HOST + (no >= 1 ? '?d=' + no : '');
  }
  function own(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  var MODES = { race: 1, match: 1, spell: 1, sent: 1, listen: 1, quiz: 1, fix: 1, reply: 1 };   // 12-30 эзэн: «Алдааг ол», «Хариугаа сонго»-д ч найзаа урина   // game_cta v1: сонсох, сорилд ч найзаа урина
  var SMAX = { race: 3000, match: 9000, spell: 200, sent: 200, listen: ROUNDS * 10, quiz: ROUNDS * 10, fix: ROUNDS * 10, reply: ROUNDS * 10 };
  function lowerBetter(k) { return k === 'match'; }
  function secs(ds) { var s = Math.round(ds) / 10; return String(s).replace('.', ','); }   // 23,4 (аравтын таслал §12.1-8)
  function scoreText(k, s) { return k === 'match' ? secs(s) + ' секунд' : s + ' оноо'; }
  function shareText(k, s) {
    if (!s) return 'Би Zero to Talk сургалтын англи хэлний тоглоомыг тоглолоо. Та ч бас тоглоод үзээрэй!';
    var t = k === 'race' ? 'Би 1 минутын уралдаанд ' + s + ' оноо авлаа!'
      : k === 'match' ? 'Би англи, монгол үгийн 15 хосыг ' + secs(s) + ' секундэд оллоо!'
      : k === 'spell' ? 'Би англи үг угсрах тоглоомд ' + s + ' оноо авлаа!'
      : k === 'listen' ? 'Би «Сонсоод ол» тоглоомд ' + s + ' оноо авлаа!'
      : k === 'quiz' ? 'Би англи хэлний сорилд ' + s + ' оноо авлаа!'
      : k === 'fix' ? 'Би «Алдааг ол» тоглоомд ' + s + ' оноо авлаа!'
      : k === 'reply' ? 'Би «Хариугаа сонго» тоглоомд ' + s + ' оноо авлаа!'
      : 'Би англи өгүүлбэр угсрах тоглоомд ' + s + ' оноо авлаа!';
    return t + ' Та намайг давж чадах уу?';
  }
  // Тоглосон зүйлсийн дугаарыг холбоост шингээх: индекс бүр 2 тэмдэгт (36-тын тоо, 0–1295)
  function encIdx(list) { return list.map(function (i) { var s = i.toString(36); return s.length < 2 ? '0' + s : s; }).join(''); }
  var IDX_MAX = 120;                                     // уралдааны бүх үг (71) багтана (game2_fe S7)
  var IDX_RE = /^([0-9a-z]{2}){1,120}$/;
  function decIdx(str, max) {
    if (!str || !IDX_RE.test(str)) return null;
    var out = [];
    for (var i = 0; i < str.length; i += 2) { var v = parseInt(str.substr(i, 2), 36); if (!(v < max)) return null; out.push(v); }
    return out;
  }
  function cleanName(n) { return String(n || '').replace(/[^0-9A-Za-zА-Яа-яӨөҮүЁё -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }
  // ?ch=<үр>&k=<тоглоом>&s=<оноо>[&n=<нэр>]
  function parseCh(search) {
    var q = String(search || ''), g = function (k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(q); if (!m) return null; try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return null; } };
    var seed = g('ch'), k = g('k'), s = g('s');
    if (!seed || !/^[a-z0-9]{4,12}$/.test(seed) || !own(MODES, k) || !/^\d{1,5}$/.test(s || '')) return null;   // __proto__ гэх мэт (game2_fe M3)
    var v = Number(s); if (v > SMAX[k] || (k === 'match' && v < 50)) return null;
    var i = g('i');
    return { seed: seed, k: k, s: v, n: cleanName(g('n')), i: i && IDX_RE.test(i) ? i : '' };
  }
  function chUrl(base, k, seed, s, name, idx) {
    var n = cleanName(name);
    s = Math.max(0, Math.min(Number(s) || 0, SMAX[k] || 0));     // хэтэрсэн оноотой холбоос найзад харагдахгүй болохоос сэргийлнэ
    if (k === 'match') s = Math.max(50, s);
    return base + '?ch=' + seed + '&k=' + k + '&s=' + s + (idx ? '&i=' + idx : '') + (n ? '&n=' + encodeURIComponent(n) : '');
  }
  var MODE_NAME = { race: '1 минутын уралдаан', match: 'Хос олох уралдаан', spell: 'Үг угсрах', sent: 'Өгүүлбэр угсрах', listen: 'Сонсоод ол', quiz: 'Сорил', fix: 'Алдааг ол', reply: 'Хариугаа сонго' };
  function chalText(ch) {
    return (ch.n || 'Найз тань') + ' таныг «' + MODE_NAME[ch.k] + '» тоглоомд уралдахыг урьж байна. Түүний амжилт: ' + scoreText(ch.k, ch.s) + '. Та давж чадах уу?';
  }
  function chalCmp(k, mine, theirs) { var d = lowerBetter(k) ? theirs - mine : mine - theirs; return d > 0 ? 1 : d < 0 ? -1 : 0; }
  function chalResult(k, mine, theirs) {
    var c = chalCmp(k, mine, theirs);
    return c > 0 ? 'Та яллаа! Одоо найзаа дахин уралдаанд уриарай.' : c === 0 ? 'Та хоёр тэнцлээ. Дахин тоглоод давж үзээрэй.' : 'Энэ удаа найз тань яллаа. Дахин оролдоод үзээрэй.';
  }
  function rank(score) {                                 // 1 минутын уралдаанд зөв олсон үгийн тоогоор
    return score >= 26 ? 'Үгийн аварга' : score >= 20 ? 'Үгийн мэргэн' : score >= 14 ? 'Хурдан сэтгэгч' : score >= 8 ? 'Идэвхтэй суралцагч' : 'Сайн эхлэл';
  }
  function isBest(score, best, lower) { if (typeof best !== 'number' || !isFinite(best) || !(score > 0)) return false; return lower ? score < best : score > best; }

  return {
    RACE_SEC: RACE_SEC, PENALTY_MS: PENALTY_MS, ROUNDS: ROUNDS, DAY: DAY, LAUNCH: LAUNCH, preLaunch: preLaunch, own: own,
    hash: hash, mulberry32: mulberry32, rng: rng, shuffle: shuffle, newSeed: newSeed,
    ubDay: ubDay, msToNext: msToNext, dayNo: dayNo, noToDay: noToDay, hms: hms,
    toks: toks, clash: clash, norm: norm, kindOf: kindOf, compatible: compatible, distract: distract, listenOpts: listenOpts, distractSent: distractSent, needsAudio: needsAudio, pickQuiz: pickQuiz,
    Clock: Clock, Watch: Watch,
    LEVEL_MAX: LEVEL_MAX, DAILY_GOAL: DAILY_GOAL, xpFor: xpFor, dailyXp: dailyXp, spellGrade: spellGrade, SPELL_REVEAL: SPELL_REVEAL, comboMult: comboMult, comboBonus: comboBonus, speedBonus: speedBonus, racePoints: racePoints, levelStart: levelStart, level: level,
    MATCH_ROUNDS: MATCH_ROUNDS, MATCH_PAIRS: MATCH_PAIRS, MATCH_LIMIT: MATCH_LIMIT, MATCH_PEN: MATCH_PEN, MATCH_CAP: MATCH_CAP, MATCH_CAP_PEN: MATCH_CAP_PEN, matchXp: matchXp, matchable: matchable, pairOk: pairOk, pickSet: pickSet, matchRounds: matchRounds,
    FREEZE_MAX: FREEZE_MAX, streakPlay: streakPlay, streakView: streakView,
    LT_INT: LT_INT, ltUpdate: ltUpdate, ltIsDue: ltIsDue, ltDue: ltDue, ltPick: ltPick, ltStrength: ltStrength, easyRank: easyRank, blockShuffle: blockShuffle,
    spellable: spellable, spellTiles: spellTiles, sentTiles: sentTiles, sentOrders: sentOrders, sentCheck: sentCheck, sentWrongAt: sentWrongAt,
    spWords: spWords, spCompare: spCompare, speakable: speakable,
    daily: daily, grid: grid, gridScore: gridScore, spoke: spoke, D5_SCORED: D5_SCORED, dailyShare: dailyShare, IDX_MAX: IDX_MAX,
    encIdx: encIdx, decIdx: decIdx, MODE_NAME: MODE_NAME, lowerBetter: lowerBetter, secs: secs, scoreText: scoreText, shareText: shareText, cleanName: cleanName,
    parseCh: parseCh, chUrl: chUrl, chalText: chalText, chalCmp: chalCmp, chalResult: chalResult, rank: rank, isBest: isBest
  };
});
