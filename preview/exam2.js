/* core4 (2026-12-06): суралцагчид «Хичээл N», «N-р шалгалт», «Бүлэг N: нэр» (A/Б/В/Г/Д код дотооддоо). */
function ztC4Lab(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р шалгалт'; if (m.kind === 'try' || m.code === '\u2605') return 'Туршилтын хичээл'; return m.no ? 'Хичээл ' + m.no : String(m.code || ''); }
function ztC4Ref(m) { if (!m) return ''; if (m.kind === 'exam') return ((m.exam && (m.exam.label || m.exam.n)) || String(m.code || '').replace(/\D/g, '')) + '-р'; if (m.kind === 'try' || m.code === '\u2605') return 'туршилтын'; return m.no ? m.no + '-р' : String(m.code || ''); }
function ztC4Short(m) { return m && m.no && m.kind !== 'exam' ? String(m.no) : ztC4Lab(m); }
function ztC4Unit(m) { return m && m.unit != null ? 'Бүлэг ' + m.unit + (m.unitName ? ': ' + m.unitName : '') : ''; }
function ztC4Tag(m) { return m && m.kind === 'review' ? 'Давтлага' : ''; }
/* Zero to Talk — давтлагын хичээл (Д) ба шалгалт (Ш) — exam2.js v1.2 (engine_hooks §21, review/d1_engine_needs.md, review/exam2_fixes_log.md).
 * v1.2 (review/d2_engine_needs.md, review/d2_fixes_log.md): ярианы алхмын readSeconds (асуулт унших хугацаа, Ш2 40 секунд), бичсэн үнийн асуултын нэр
 *   (topic cafe), журмын нийт минутыг 5-аар дээш бүхэлтгэнэ (Ш2: 22 → 25; Ш1 20 хэвээр).
 * v1.3 (review/final_batlamj_log.md, review/final_patch.py): эцсийн шалгалт (exam.final, Ш6). Утас дүн тооцохгүй: түүхий хариултыг (put.v)
 *   илгээж, серверийн (final.gs) дүнг хүлээнэ («Дүнг шалгаж байна»). Тэнцсэн бол «Батламж авах» (нэрээ нэг удаа баталгаажуулна → batlamj.html),
 *   «Дараагийн шат: Дунд шат — Удахгүй», зэрэглэл (Онц, Сайн) харуулахгүй, дараагийн хичээл нээгдэхгүй (exam.unlocks = '').
 *
 * lesson2.js (§21 засвартай) энэ файлыг өөрөө ачаалж, ZTTExam2.attach(api) функцийг дуудна. Хуудсанд script нэмэх шаардлагагүй.
 * Шалгалт lesson2.js файлын ердийн алхмын дэлгэцээр явна (R.kind 'lesson', R.exam). Энэ модуль:
 *   - шалгалтын горим: асуулт бүрт нэг хариулт («Сонгох» → «Хариулах»), зөв/буруу, тайлбар, дуу харуулахгүй; бичвэр, үгийн дуу, «Утга» нуугдана;
 *     бичлэг бүрийг 2 хүртэл удаа сонсоно (ярианы «Яриаг сонсох» нэг бичлэгт тооцогдоно); өмнөх хэсэг рүү буцахгүй; бичих хэсэгт хуулж буулгахгүй;
 *     сонгосон боловч «Хариулах» дараагүй хариултыг «Дараах» дарахад, цаг дуусахад хадгална (exam2_ux_mn Н1);
 *   - цаг: автомат хэсэг (сонсох, унших, дүрэм) exam.timer.auto минут (анхдагч 13), хатуу. Бичих exam.timer.writing минут (анхдагч 5):
 *     timer.hardWriting true бол хатуу; үгүй бол 5 минутад сануулга, timer.writeMax (анхдагч 10) минутад хадгалаад ярих хэсэг рүү шилжинэ.
 *     Цаг бодит цагаар тоологдоно: шалгалтаас гарсан, өөр хэрэглүүр рүү шилжсэн, хуудсыг дахин ачаалсан ч зогсохгүй (эзний шийдвэр 2026-12-03).
 *     Автомат хэсгийн хугацаа дуусвал хариулаагүй асуулт оноо авахгүй;
 *   - дүн: 25 асуултаас эхний хариулт, хэсэг тус бүрээр; тэнцэх босго exam.passPct (60 хувь); бичих, ярих (хиймэл оюун) тэнцэхэд нөлөөлөхгүй;
 *     нийт дүн ба зэрэглэлийг (Онц, Сайн) зөвхөн сервер тооцно (exam2.gs exam2Band_); утас серверийн хариуг л харуулна;
 *   - тэнцээгүй бол: зөв хариулт харуулахгүй, сул сэдэв (< retry.weakBelow %, дээд тал нь retry.maxTopics) → давтлагын хичээлийн алхмууд →
 *     «Шалгалт дахин өгөх». Хувилбар ээлжилнэ: exam.forms (А → Б → В → А …). Сонголтын дараалал оролдлого бүрт өөр;
 *   - сервер: action 'exam2' (site/server/exam2.gs): put (асуултын id → 0/1), write (бичих хэсэг → хиймэл оюун), sp (ярих оноо), get.
 *     Интернэтгүй үед утсанд дараалалд (P.exOut) хадгалж, холбогдоход илгээнэ.
 *
 * Төлөв: P.exams[n] = {
 *   att:  [{ id, lid, form, a, t0, t, el, up, auto, n, pass, sec:{listening:[ok,n],…}, topics:{t:[ok,n]}, items:{id:0|1}, v:{id:хариулт},
 *            w:{st, sc, rows, fx}, s:{st, sc, turns:{key:[p1,p2,p3]}}, tot:{t,of}|null, band (сервер) }],   // бүх оролдлого (анхных «Миний ахиц»-д)
 *   passed: тэнцсэн цаг | 0, k: оролдлогын тоолуур, soon: «удахгүй нээгдэнэ» харуулсан цаг,
 *   cur:  { id, lid, form, a, t0 (эхэлсэн цаг), wt0 (бичих эхэлсэн цаг), i, el, wel, plays:{}, items:{}, v:{}, sp:{}, spr:{}, rd:{алхам: унших хугацаа эхэлсэн цаг},
 *           autoDone, writeDone, wsoft, ai } | null,
 *   rv:   { a, topics:[t], steps:[sid], min, done } }                        // сул сэдвийн давтлага
 * P.exOut — серверт илгээх дараалал [{ k, att, n, body, wait }]. Утсан дээр тэнцсэн оролдлогын put-ийг хэзээ ч хаяхгүй (exam2_code M2).
 * ES2017 хүртэлх синтакс.
 */
(function (global) {
  'use strict';
  var doc = global.document;
  var CSS = '.l2 .x2-opt.x2-on{border:2px solid var(--blue);background:var(--soft)}' +
    '.l2 .x2-opt.x2-mine{border:2px solid var(--blue-ink);background:var(--soft);opacity:1}' +
    '.l2 .x2-saved{color:var(--mute);font-weight:600}' +
    '.l2 .x2-plays{font-weight:500;color:var(--mute);margin-left:4px}' +
    '.l2 .x2-sec{list-style:none;padding:0;margin:8px 0}.l2 .x2-sec li{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)}' +
    '.l2 .x2-sec li>b,.l2 .x2-sec li>span:last-child{white-space:nowrap;flex:none}' +
    '.l2 .x2-rev li{margin:10px 0}.l2 .x2-rev .ok{color:var(--ok)}.l2 .x2-rev .no{color:var(--bad)}' +
    '.l2 .x2-calm{background:var(--soft);border-radius:12px;padding:10px 12px}.l2 .x2-calm ul{margin:6px 0;padding-left:20px}.l2 .x2-calm li{margin:4px 0}' +
    '.l2 .x2-off{opacity:.55}.l2 .x2-tlist{margin:6px 0;padding-left:20px}.l2 .x2-sech{margin:12px 0 2px;font-weight:700}' +
    '.l2 .x2-cert{border:2px solid var(--blue)}.l2 .x2-cert .l2-in{margin-top:6px}.l2 a.x2-link{display:flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;min-height:48px}' +
    '.l2 .x2-stage{background:var(--soft)}';

  function attach(api) {
    var U = api.U, esc = U.esc, fmt = U.fmt, plain = U.plain, T = api.T, player = api.player;
    var P = api.P;   // функц: lesson2.js файлын P (reset хийхэд солигдоно)
    if (doc && !doc.getElementById('x2-css')) { var st0 = doc.createElement('style'); st0.id = 'x2-css'; st0.textContent = CSS; doc.head.appendChild(st0); }
    var tmr = null, bound = [];

    /* ---------- Өгөгдөл ---------- */
    function R() { return api.R(); }
    function xs(n) { var p = P(); p.exams = p.exams || {}; return p.exams[n] || (p.exams[n] = { att: [] }); }
    function out() { var p = P(); if (!Array.isArray(p.exOut)) p.exOut = []; return p.exOut; }
    function conf(L) {
      var X = L.exam || {}, tm = X.timer || {}, rt = X.retry || {};
      // Нэмэлт хугацаа шаардлагатай суралцагчид эзэн opts.examTimeFactor (1–2, жишээ нь 1.5) тохируулж болно (exam2_code N4)
      var f = Math.max(1, Math.min(2, Number(api.opts && api.opts.examTimeFactor) || 1));
      var wMin = tm.writing || X.writeMinutes || 5, hardW = tm.hardWriting === true;
      return { n: X.n || 1, pass: X.passPct || 60, passCount: X.passCount || Math.ceil((X.passPct || 60) * (X.auto || 25) / 100), autoN: X.auto || 25,
        autoMin: (tm.auto || X.autoMinutes || 13) * f, writeMin: wMin * f, hardW: hardW, writeMax: (hardW ? wMin : Math.max(wMin, tm.writeMax || 10)) * f,
        plays: X.plays || 2, weak: rt.weakBelow || 67, maxT: rt.maxTopics || 3, rvMin: rt.reviewMinutes || 10 };
    }
    // Шалгалтын автомат хэсгийн асуулт: [{sid, it}] хичээлийн дарааллаар (review/validate_lessons.py-ийн exam_items-тэй ижил)
    function autoSteps(L) { var s = {}; ((L.exam || {}).sections || []).forEach(function (x) { if (!x.ai) (x.steps || []).forEach(function (id) { s[id] = x.id; }); }); return s; }
    function secOf(L, kind) { var o = []; ((L.exam || {}).sections || []).forEach(function (x) { if (x.id === kind) o = o.concat(x.steps || []); }); return o; }
    function examItems(L) {
      var auto = autoSteps(L), outA = [];
      var walk = function (sid, o) {
        if (Array.isArray(o)) return o.forEach(function (v) { walk(sid, v); });
        if (!o || typeof o !== 'object') return;
        if (o.k && o.id) { outA.push({ sid: sid, sec: auto[sid], it: o }); return; }
        Object.keys(o).forEach(function (k) { if (k !== 'audio') walk(sid, o[k]); });
      };
      (L.steps || []).forEach(function (s) { if (auto[s.id]) walk(s.id, s); });
      return outA;
    }
    // Дүн: хариулаагүй, алгассан, хугацаа дууссан асуулт 0 (хуваарь үргэлж нийт асуултын тоо)
    function score(L, items) {
      var c = conf(L), list = examItems(L), ok = 0, sec = {}, top = {};
      ((L.exam || {}).sections || []).forEach(function (x) { if (!x.ai) sec[x.id] = [0, 0]; });
      list.forEach(function (x) {
        var v = items[x.it.id] ? 1 : 0; ok += v;
        if (sec[x.sec]) { sec[x.sec][0] += v; sec[x.sec][1]++; }
        var t = x.it.topic || ''; if (t) { top[t] = top[t] || [0, 0]; top[t][0] += v; top[t][1]++; }
      });
      var n = list.length || c.autoN;
      return { auto: ok, n: n, pct: Math.round(100 * ok / n), pass: ok * 100 >= c.pass * n ? 1 : 0, sec: sec, topics: top };
    }
    function weakTopics(L, topics) {
      var c = conf(L), order = Object.keys((L.exam || {}).topics || {});
      return Object.keys(topics).map(function (t) { var x = topics[t]; return { t: t, p: x[1] ? Math.round(100 * x[0] / x[1]) : 100 }; })
        .filter(function (x) { return x.p < c.weak; }).sort(function (a, b) { return a.p - b.p || order.indexOf(a.t) - order.indexOf(b.t); }).slice(0, c.maxT);
    }
    function reviewPlan(L, weak) {
      var c = conf(L), tp = (L.exam || {}).topics || {}, steps = [];
      weak.forEach(function (w) { ((tp[w.t] || {}).review || []).forEach(function (sid) { if (steps.indexOf(sid) < 0) steps.push(sid); }); });
      return { topics: weak.map(function (w) { return w.t; }), steps: steps, min: Math.min(c.rvMin, Math.max(2, Math.round(steps.length * 2.5))) };
    }
    // Хувилбар: оролдлого k (1-ээс) → forms[(k-1) % n]. Нийтлэгдээгүй хувилбарыг алгасна.
    function formFor(m, k) {
      var forms = ((m.exam || {}).forms || [m.id]).filter(function (id) { return !!api.meta(id); });
      if (!forms.length) forms = [m.id];
      return forms[(k - 1) % forms.length];
    }
    // Нийт дүн, зэрэглэл (Онц, Сайн, Тэнцсэн): зөвхөн серверийн хариунаас (exam2.gs exam2Band_; эзний шийдвэр 2026-12-03).
    // Утас өөрөө тооцохгүй, хадгалахгүй: хөнгөлөлтийг сервер эхний оролдлогоор (exam2First_) тооцно.
    function total(a) { return a && a.tot && a.tot.of ? a.tot : null; }
    function takeSrv(a, j) {
      if (!a || !j) return;
      if (j.w && !(a.w && a.w.st === 'ok' && j.w.st !== 'ok')) a.w = j.w;
      if (j.tot !== undefined) a.tot = j.tot && j.tot.of ? { t: Number(j.tot.t) || 0, of: Number(j.tot.of), noSp: j.tot.noSp ? 1 : 0 } : null;
      if (j.band !== undefined) a.band = j.band ? String(j.band).slice(0, 20) : '';
    }
    // Ярих (NEW-M5): ээлж бүрийг АГУУЛГААР нь үнэлнэ, need хэллэгээр биш. Сервер шалгуураар (exam.rubric.speaking) үнэлсэн бол
    // result.rubric = [S-a 0–2, S-b 0–2, S-c 0–1]-г шууд авна. Үгүй бол (хуучин speak.gs) сонссон бичвэр ба оноогоор ойролцоогоор тооцно.
    function normHeard(h) { return ' ' + String(h || '').toLowerCase().replace(/@/g, ' at ').replace(/([a-z0-9])\.(?=[a-z0-9])/g, '$1 dot ').replace(/[^a-z0-9']/g, ' ').replace(/\s+/g, ' ') + ' '; }
    function digitsOf(t) {
      var w = { zero: 0, oh: 0, o: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 }, out = '', tok = t.trim().split(/[\s-]+/);
      for (var i = 0; i < tok.length; i++) {
        var x = tok[i];
        if (/^\d+$/.test(x)) out += x;
        else if (x === 'double' && w[tok[i + 1]] != null) { out += String(w[tok[i + 1]]) + w[tok[i + 1]]; i++; }
        else if (w[x] != null && !(x === 'o' && !/\d$/.test(out))) out += w[x];
      }
      return out;
    }
    function turnKind(line) {
      var en = String((line && line.en) || '');
      return /\[[A-Za-z](-[A-Za-z])+\]/.test(en) ? 'spell' : /@|\bemail\b|\bat\b.*\bdot\b|\bdot com\b/i.test(en) ? 'email' : /\[\d{3,}[-\d ]*\]/.test(en) ? 'digits' : 'other';   // Б, В: «[ulzii dot bat] at gmail dot com» (exam2_code S6)
    }
    function speakTurn(j, need, line) {
      var r = (j && j.ok && j.result) || null; if (!r) return null;
      if (Array.isArray(r.rubric) && r.rubric.length >= 3) return [Math.min(2, r.rubric[0] | 0), Math.min(2, r.rubric[1] | 0), Math.min(1, r.rubric[2] | 0)].map(function (v) { return Math.max(0, v); });
      if (!(Number(r.score) > 0)) return r.heard != null ? [0, 0, 0] : null;   // үнэлсэн боловч 0 оноо → 0, «дүнгүй» биш (exam2_code S5)
      var h = normHeard(r.heard), sc = Number(r.score) || 0, k = turnKind(line), a, c;
      var q = typeof r.pronunciation === 'number' && r.pronunciation >= 0 ? r.pronunciation : Number(r.fluency) || sc;
      var b = q >= 70 ? 2 : q >= 40 ? 1 : 0;
      if (k === 'spell') {
        var letters = (h.match(/ [a-z](?= )/g) || []).map(function (x) { return x.trim(); }).join(''), words = h.trim().split(' ').filter(function (x) { return x.length > 1; });
        var name = words.filter(function (x) { return letters.length >= 3 && x.replace(/[^a-z]/g, '') === letters; })[0];
        a = letters.length >= 3 && words.length ? 2 : letters.length >= 3 || words.length ? 1 : 0;
        c = letters.length >= 3 && (name || words.some(function (x) { return x.indexOf(letters.slice(0, 3)) === 0; })) ? 1 : 0;   // үсэглэсэн нь хэлсэн нэртэй таарна
      } else if (k === 'digits') {
        var d = digitsOf(h); a = d.length >= 8 ? 2 : d.length >= 4 ? 1 : 0; c = d.length >= 8 ? 1 : 0;
      } else if (k === 'email') {
        var full = / [a-z0-9]+( dot [a-z0-9]+)* at [a-z0-9]+( dot [a-z]+)+ /.test(h); a = full ? 2 : / at | dot /.test(h) ? 1 : 0; c = / at /.test(h) && / dot /.test(h) ? 1 : 0;
      } else { a = sc >= 60 ? 2 : sc >= 30 ? 1 : 0; c = a ? 1 : 0; }
      return [a, b, c];
    }

    /* ---------- Сервер (exam2), интернэтгүй үед дараалал ---------- */
    // Дараалал (exam2_code M2, S4): сүлжээ/сервер завгүй → энэ удаад зогсоно, дараа дахин. paid, limit, auth → энэ op-ыг хойшлуулж (op.wait),
    // дараагийнхыг илгээнэ (дараалал гацахгүй). n/bad → хаяна, гэхдээ утсан дээр тэнцсэн оролдлогын put-ийг хэзээ ч хаяхгүй.
    var flushing = null, again = false, WAIT = { paid: 6 * 3600e3, limit: 6 * 3600e3, auth: 10 * 60e3 };
    function queue(op) { var o = out(); o.push(op); if (o.length > 80) dropOld(o); api.save(); return flush(); }
    function dropOld(o) { for (var i = 0; i < o.length && o.length > 80; i++) if (!keepOp(o[i])) { o.splice(i, 1); i--; } }
    function keepOp(op) { var a0 = findAtt(op.att) || {}; return /^put:/.test(op.k || '') && !!(a0.pass || a0.pend); }
    function flush() {
      if (flushing) { again = true; return flushing; }
      var list = out().slice(); if (!list.length || !api.token()) return Promise.resolve(0);
      var sent = 0, now = Date.now();
      flushing = list.reduce(function (pr, op) {
        return pr.then(function (stop) {
          if (stop) return true;
          if (op.wait && op.wait > now) return false;   // хойшлуулсан: дараагийн op
          return api.call('exam2', op.body).then(function (j) {
            if (j && j.ok) { sent++; drop(op); applyReply(op, j); return false; }
            var er = j && j.error;
            if (er && WAIT[er] && !j.retry) { op.wait = Date.now() + WAIT[er]; noteSrv(op, er); return false; }
            if ((er === 'n' || er === 'bad') && !j.retry) { if (!keepOp(op)) drop(op); else { op.wait = Date.now() + 6 * 3600e3; noteSrv(op, 'bad'); } return false; }
            return true;   // сүлжээ, завгүй: дараа дахин
          });
        });
      }, Promise.resolve(false)).then(function () {
        flushing = null; api.save();
        if (again) { again = false; if (sent && out().some(function (o) { return !o.wait || o.wait <= Date.now(); })) setTimeout(flush, 0); }
        return sent;
      }, function () { flushing = null; again = false; return sent; });
      return flushing;
    }
    function drop(op) { var p = P(); p.exOut = out().filter(function (x) { return x !== op && x.k !== op.k; }); }
    function findAtt(id) { var p = P(), hit = null; Object.keys(p.exams || {}).forEach(function (n) { (p.exams[n].att || []).forEach(function (a) { if (a.id === id) hit = a; }); }); return hit; }
    // Сервер хүлээж аваагүй шалтгааныг оролдлогод тэмдэглэнэ (дүнгийн дэлгэцэд тайван нэг мөр)
    function noteSrv(op, er) { var a = findAtt(op.att); if (a && /^put:/.test(op.k || '')) { a.srv = er; redrawRes(); } }
    function applyReply(op, j) {
      var a = findAtt(op.att); if (!a) return;
      if (/^put:/.test(op.k || '')) delete a.srv;
      var was = a.w && a.w.st;
      takeSrv(a, j);
      if (j.fin && /^put:/.test(op.k || '')) finApply(a, j, op.n);   // эцсийн шалгалт: серверийн дүн (final.gs)
      if (j.w && j.w.st === 'ok' && was !== 'ok') api.ev('exam_ai_graded', { n: op.n, part: 'w', sc: j.w.sc });
      if (j.passed && op.n) { var x = xs(op.n); if (!x.passed) x.passed = Date.now(); }
      // M1: утсан дээр тэнцсэн боловч сервер тэнцсэнийг бүртгээгүй → өдөрт нэг удаа (5 хүртэл) дахин илгээнэ (сервер давхардсан put-ээр засна)
      if (/^put:/.test(op.k || '') && a.pass === 1 && (j.pass === false || j.passed === false) && (a.reput || 0) < 5) {
        a.reput = (a.reput || 0) + 1;
        out().push({ k: op.k, att: op.att, n: op.n, body: op.body, wait: Date.now() + 864e5 });
        api.save();
      }
      redrawRes();
    }
    if (global.addEventListener) global.addEventListener('online', function () { flush(); });
    setTimeout(function () { flush(); }, 1500);

    /* ---------- Цаг: бодит цагаар (эзний шийдвэр 2026-12-03) ----------
       Автомат хэсэг cur.t0-оос, бичих хэсэг cur.wt0-оос тоологдоно. Шалгалтаас гарсан, өөр хэрэглүүр рүү шилжсэн, хуудсыг дахин ачаалсан,
       интернэт тасарсан ч цаг зогсохгүй, эхнээс нь эхлэхгүй (эрт хариулт хайхаас сэргийлнэ). Буцаж ороход хугацаа дууссан бол шууд дараагийн хэсэг. */
    function ex() { var r = R(); return r && r.kind === 'lesson' && r.exam ? r.exam : null; }
    function phase(e) {
      var r = R(), s = r.steps[r.i]; if (!s || !e.cur) return '';
      if (e.auto[s.id] && !e.cur.autoDone) return 'auto';
      if (e.wSteps.indexOf(s.id) >= 0 && !e.cur.writeDone && e.cur.autoDone) return 'write';
      return '';
    }
    function tick() {
      var e = ex(), c = e && e.cur; if (!c) return;
      var now = Date.now();
      if (!c.autoDone) c.el = Math.max(0, (now - (c.t0 || now)) / 1000);
      else if (!c.writeDone) c.wel = Math.max(0, (now - (c.wt0 || now)) / 1000);
    }
    // Үлдсэн секунд. Бичих: зөөлөн цагтай бол эхлээд 5 минут хүртэл, дараа нь дээд хязгаар (10 минут) хүртэл
    function left(e, ph) {
      var c = conf(e.L), cur = e.cur; tick();
      if (ph === 'auto') return c.autoMin * 60 - (cur.el || 0);
      if (ph === 'write') return (cur.wsoft || c.hardW ? c.writeMax : c.writeMin) * 60 - (cur.wel || 0);
      return 0;
    }
    // 2 минутаас их үлдсэн бол зөвхөн минутаар («13 мин»), сүүлийн 2 минутад «1:59» (exam2_ux_mn Ч3)
    function fmtLeft(l) { l = Math.max(0, Math.ceil(l)); return l > 120 ? Math.ceil(l / 60) + ' мин' : api.mmss(l); }
    function beat(e, my) {
      if (my !== api.navSeq() || ex() !== e || !e.cur) { clearInterval(tmr); return; }
      var ph = phase(e); if (!ph) { clearInterval(tmr); return; }
      var c = conf(e.L), l = left(e, ph), t = doc.getElementById('x2-t'), w = doc.getElementById('x2-tw');
      if (ph === 'write' && !c.hardW && !e.cur.wsoft && l <= 0) { e.cur.wsoft = 1; api.save(); softNote(e); l = left(e, ph); }
      var hardNow = ph === 'auto' || e.cur.wsoft || c.hardW;   // зөөлөн цагийн эхний 5 минутад улаан өнгө, сануулга гарахгүй
      if (t) t.textContent = fmtLeft(l);
      if (ph === 'auto') readTick(e);
      if (w && l <= 60 && hardNow) w.classList.add('low');
      if (l <= 60 && l > 0 && !e.warned[ph] && hardNow) {
        e.warned[ph] = 1;
        calmLine(ph === 'auto' ? '1 минут үлдлээ. Хариулаагүй асуултаа хариулаарай.' : '1 минут үлдлээ. Өгүүлбэрээ дуусгаарай. Бичсэн хариулт тань хадгалагдана.');
      }
      if (l <= 0) { clearInterval(tmr); timeUp(ph); }
    }
    // Сонсох 2 (яриа): асуулт унших хугацаа = алхмын readSeconds (Ш2 40 секунд; d2_elt S10). Алхам анх нээгдсэн бодит цагаас (cur.rd[алхам]) тоолно:
    // хуудсыг дахин ачаалсан, гарч орсон ч эхнээс нь эхлэхгүй. Энэ хугацаанд «Яриаг сонсох» товч идэвхгүй. readSeconds байхгүй бол (Ш1) хүлээхгүй.
    function readSec(s) { return s && s.type === 'dialogue' ? Math.max(0, Math.min(180, Number(s.readSeconds) || 0)) : 0; }
    function readLeft(e, s, now) {
      var sec = readSec(s); if (!sec || !e || !e.cur || e.cur.autoDone) return 0;
      var t0 = (e.cur.rd || {})[s.id]; if (!t0) return sec;
      return Math.max(0, sec - ((now || Date.now()) - t0) / 1000);
    }
    function readTick(e) {
      var r = R(), s = r && r.steps ? r.steps[r.i] : null, root = api.root(); if (!readSec(s) || !root || !root.querySelector) return;
      var w = root.querySelector('.x2-wait'); if (!w) return;
      var rl = readLeft(e, s);
      if (rl > 0) { w.textContent = '(' + Math.ceil(rl) + ' сек)'; return; }
      decorate(root); api.announce('Одоо «Яриаг сонсох» товчийг дарж болно.');
    }
    function startTimer() {
      clearInterval(tmr);
      var e = ex(); if (!e || !e.cur || !phase(e)) return;
      var my = api.navSeq(), k = 0;
      tmr = setInterval(function () { if (++k % 5 === 0) { tick(); api.save(); } beat(e, my); }, 1000);
      setTimeout(function () { if (my === api.navSeq()) beat(e, my); }, 0);   // буцаж ороход хугацаа аль хэдийн дууссан эсэх
    }
    // Цагны доор нэг удаа харагдах тайван мөр (дэлгэц уншигчид мөн хэлнэ)
    function calmLine(msg) {
      api.announce(msg);
      var root = api.root(); if (!root || !root.querySelector) return;
      var old = doc.getElementById('x2-1m'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var p = doc.createElement('p'); p.id = 'x2-1m'; p.className = 'l2-note x2-calm'; p.textContent = msg;
      var at = root.querySelector('.l2-prog'); if (at && at.parentNode) at.parentNode.insertBefore(p, at.nextSibling); else root.insertBefore(p, root.firstChild);
      setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 8000);
    }
    // Бичих хэсгийн 5 минут өнгөрөхөд (зөөлөн цаг): тайван сануулга, бичвэр хэвээр (дахин зурахгүй)
    function softNote(e) {
      var box = doc.getElementById('x2-live'), t = softText(e); api.announce(t);
      if (box) box.innerHTML = '<p class="l2-note" role="status">' + esc(t) + '</p>';
      api.ev('exam_write_soft', { n: e.n });
    }
    function softText(e) { return 'Бичих хэсгийн ' + Math.round(conf(e.L).writeMin) + ' минут өнгөрлөө. Өгүүлбэрээ дуусгаарай. Дараа нь «Ярих хэсэг рүү шилжих» товчийг дараарай.'; }
    if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', function () { var e = ex(); if (!e || !e.cur) return; tick(); if (doc.visibilityState === 'hidden') api.save(); else if (phase(e)) beat(e, api.navSeq()); });
    if (global.addEventListener) global.addEventListener('pagehide', function () { var e = ex(); if (e && e.cur) { tick(); api.save(); } });
    function timeUp(ph) {
      var e = ex(); if (!e) return;
      player.stop();
      if (ph === 'auto') { commitPending(e); closeAuto(e, true); e.note = 'auto'; jump(e, e.wIdx >= 0 ? e.wIdx : e.sIdx); }
      else { closeWrite(e, true); e.note = 'write'; jump(e, e.sIdx >= 0 ? e.sIdx : e.resIdx); }
    }
    function jump(e, i) { var r = R(); if (i < 0) i = e.resIdx; r.i = i; r.resumed = false; api.drawStep(false); }

    /* ---------- Оролдлого эхлэх, хаах ---------- */
    function newCur(e) {
      var x = e.x, id = U.uid();
      x.k = attNo(x) + 1;   // оролдлогын тоолуур: x.att 30-аар таслагддаг тул хувилбарын ээлж үүнээс (exam2_code N1)
      x.cur = e.cur = { id: id, lid: e.lid, form: e.L.form || '', a: x.k, t0: Date.now(), i: 1, el: 0, wel: 0, plays: {}, items: {}, v: {}, sp: {}, spr: {} };
      var p0 = P(); if (p0.prep) delete p0.prep[e.lid];   // өмнөх оролдлогын бичих хэсгийн бичвэр шинэ оролдлогод гарахгүй (exam2_code S2)
      if (p0.att) delete p0.att[e.lid];
      try { api.store.set('xl:' + e.lid, e.L); } catch (er) {}   // интернэтгүй үед хуудсыг дахин ачаалахад
      api.ev('exam_start', { n: e.n, form: e.cur.form, attempt: e.cur.a });
      api.save();
    }
    function closeAuto(e, up) {
      var c = e.cur; if (!c || c.autoDone) return;
      tick(); c.autoDone = 1; c.up = up ? 1 : 0;
      // Бичих хэсгийн цаг: автомат хэсэг дууссан мөчөөс. Хугацаа нь гадуур дууссан бол тэр мөчөөс тоолно (бодит цаг)
      var now = Date.now(); c.wt0 = up ? Math.min(now, (c.t0 || now) + conf(e.L).autoMin * 60000) : now;
      var sc = score(e.L, c.items), x = e.x, prev = lastOf(x);
      var a = { id: c.id, lid: c.lid, form: c.form, a: c.a, t0: c.t0, t: now, el: Math.round(Math.min(c.el || 0, conf(e.L).autoMin * 60)), up: c.up, auto: sc.auto, n: sc.n, pct: sc.pct, pass: sc.pass,
        sec: sc.sec, topics: sc.topics, items: U.clone(c.items), v: U.clone(c.v), w: { st: 'wait' }, s: { st: 'wait' }, prev: prev ? prev.auto : null };
      x.att = (x.att || []).concat([a]); if (x.att.length > 30) x.att = x.att.slice(0, 1).concat(x.att.slice(-29));
      c.ai = a.id;
      if (isFin(e.L)) { LS[e.L.id] = e.L; a.fin = 1; a.pend = 1; a.pass = 0; a.auto = 0; a.pct = 0; a.sec = {}; a.topics = {}; }   // дүнг сервер өгнө (v1.3)
      // Алдсан асуултын хэллэгийг өнөөдрийн давтлагад (commitMistakes-тэй адил)
      var keys = []; if (!a.fin) examItems(e.L).forEach(function (y) { if (!c.items[y.it.id] && y.it.rv) keys = keys.concat(y.it.rv.slice(0, 3)); });
      a.srs = keys.length ? api.addMissSrs(keys) : 0;
      if (a.fin) x.rv = null;   // эцсийн шалгалт: серверийн хариугаар (finApply)
      else if (sc.pass) {
        if (!x.passed) x.passed = a.t;
        var p = P(); if (!p.done[e.main]) p.done[e.main] = a.t;
        x.rv = null;
      } else {
        var w = weakTopics(e.L, sc.topics), plan = reviewPlan(e.L, w);
        x.rv = { a: c.a, topics: plan.topics, steps: plan.steps, min: plan.min, done: plan.steps.length ? 0 : 1 };
      }
      api.markDay(4);
      api.ev('exam_finish', { n: e.n, form: c.form, attempt: c.a, auto: a.fin ? null : sc.auto, pass: a.fin ? null : sc.pass, sec: a.fin ? null : secShort(sc.sec), up: c.up });
      api.save(); api.schedulePush(2000);
      queue({ k: 'put:' + a.id, att: a.id, n: e.n, body: { put: { id: a.id, lid: a.lid, n: e.n, a: a.a, t0: a.t0, t: a.t, el: a.el, up: a.up, items: a.items, v: a.fin ? a.v : undefined } } });
    }
    function attNo(x) { return Math.max(Number(x.k) || 0, (x.att || []).length); }
    function lastOf(x) { var a = x.att || []; return a.length ? a[a.length - 1] : null; }
    function secShort(sec) { var o = {}; Object.keys(sec).forEach(function (k) { o[k] = sec[k][0]; }); return o; }
    function attOf(e) { var id = e.cur && e.cur.ai, hit = null; (e.x.att || []).forEach(function (a) { if (a.id === id) hit = a; }); return hit; }
    function closeWrite(e, up) {
      var c = e.cur; if (!c || c.writeDone) return;
      tick(); c.writeDone = 1;
      var a = attOf(e), s = null, cf = conf(e.L); e.L.steps.forEach(function (x) { if (e.wSteps.indexOf(x.id) >= 0) s = x; });
      var text = s && s.fill ? api.compose(s.fill, api.prepVals(e.lid, s.id)).text : '';
      if (U.hasCyr(text)) text = text.replace(/[Ѐ-ӿ]+/g, '').replace(/\s+/g, ' ').trim();
      if (!a) return api.save();
      a.wtext = text; a.wup = up ? 1 : 0;
      a.wover = Math.max(0, Math.round(Math.min(c.wel || 0, cf.writeMax * 60) - cf.writeMin * 60));   // 5 минутаас хэтэрсэн секунд (эзэнд)
      if (!text || text.split(' ').length < 2) { a.w = { st: 'none' }; return api.save(); }
      a.w = { st: 'q' };
      api.save();
      queue({ k: 'write:' + a.id, att: a.id, n: e.n, body: { write: { id: a.id, lid: a.lid, text: text.slice(0, 700), wover: a.wover } } });
    }
    function speakDone(e) {
      var a = attOf(e); if (!a || !e.cur) return;
      var keys = Object.keys(e.aiTurns), sp = e.cur.sp, spr = e.cur.spr, tot = 0, all = true, none = false, wait = false;
      a.sq = {};
      keys.forEach(function (k) {
        var x = sp[k]; if (spr[k]) { tot += spr[k][0] + spr[k][1] + spr[k][2]; return; }
        all = false;
        if (x && (x.st === 'wait' || x.st === 'q')) { wait = true; if (x.st === 'q' && x.id) a.sq[k] = x.id; } else none = true;   // бичлэггүй, микрофонгүй, хязгаар → дүнгүй
      });
      a.spr = U.clone(spr);
      if (all && keys.length) {
        var sc0 = Math.min(10, tot), same = a.s && a.s.st === 'ok' && a.s.sc === sc0;
        a.s = { st: 'ok', sc: sc0, turns: U.clone(spr) };
        if (!same) { api.ev('exam_ai_graded', { n: e.n, part: 's', sc: a.s.sc }); queue({ k: 'sp:' + a.id, att: a.id, n: e.n, body: { sp: { id: a.id, s: a.s.sc, turns: a.s.turns } } }); }
      }
      else if (none && !wait) { if (!a.s || a.s.st !== 'none') queue({ k: 'sp:' + a.id, att: a.id, n: e.n, body: { sp: { id: a.id, none: 1 } } }); a.s = { st: 'none' }; }
      else a.s = { st: wait ? 'q' : 'wait' };
      api.save();
    }

    /* ---------- Нээх: давтлага (сул сэдвийн горим), шалгалт ---------- */
    function openReview(el, id, L, stepId) {
      var em = L.review && L.review.exam ? api.meta(L.review.exam) : null, x = em && em.exam ? xs(em.exam.n) : null;
      var steps = L.steps.slice();
      if (x && x.rv && !x.rv.done && !x.passed && (x.rv.steps || []).length) {   // тэнцээгүй: зөвхөн сул сэдвийн алхам + дүн
        var keep = steps.filter(function (s) { return x.rv.steps.indexOf(s.id) >= 0 || s.type === 'result'; });
        api.ev('exam_review_start', { n: em.exam.n, topics: x.rv.topics, steps: x.rv.steps });
        return api.startLesson(el, id, L, null, { steps: keep, r: { rvw: { n: em.exam.n, rv: x.rv, exam: em.id } } });
      }
      // Эхний удаа: сэдвийн алхмыг суралцагчийн хамгийн сул хичээлийн дүнгээр эрэмбэлнэ (санах эхэнд, дүн төгсгөлд; d1_engine_needs 11)
      var tp = (L.review || {}).topics || {}, res = P().res || {};
      var w = function (s) { var lo = 101; ((tp[s.topic] || {}).from || []).forEach(function (lid) { var r = res[lid]; if (r && r.ov != null) lo = Math.min(lo, r.ov); }); return lo; };
      var first = steps.filter(function (s) { return !s.topic && s.type !== 'result'; }), mid = steps.filter(function (s) { return !!s.topic; }), last = steps.filter(function (s) { return !s.topic && s.type === 'result'; });
      mid = mid.map(function (s, j) { return { s: s, w: w(s), j: j }; }).sort(function (a, b) { return a.w - b.w || a.j - b.j; }).map(function (z) { return z.s; });
      return api.startLesson(el, id, L, stepId, { steps: first.concat(mid, last) });
    }
    function card(el, h) {
      api.setR({ kind: 'examinfo', st: {}, items: {}, sw: {}, seqs: {}, pl: [] });
      el.innerHTML = '<div class="l2-top"><button type="button" class="l2-x" data-a="home" aria-label="' + T.exit + '">✕ ' + T.exit + '</button><div class="l2-tt"><b>Шалгалт</b></div><span></span></div>' + h;
      api.focusHead();
    }
    function audioMissing(L) {
      if (api.opts.examAudioGate === false) return [];
      var have = player.have; if (!have) return null;   // жагсаалт ачаалагдаагүй
      return (L.audio || []).map(function (a) { return a.id; }).filter(function (id) { return !have[id]; });
    }
    function open(el, id, L, stepId, my) {
      bindPaste(el);
      if (L.kind === 'review') return openReview(el, id, L, stepId);
      var m0 = api.meta(id) || {}, main = m0.hidden && m0.main ? m0.main : id, m = api.meta(main) || m0, n = (L.exam || {}).n || (m.exam || {}).n || 1, x = xs(n);
      var rm = m.exam && m.exam.review ? api.meta(m.exam.review) : null;
      if (x.cur) {   // эхэлсэн оролдлого: тэр хувилбараар үргэлжлүүлнэ
        if (x.cur.lid !== id) return api.loadLesson(x.cur.lid).then(function (L2) { if (my !== api.navSeq()) return null; if (!L2) return api.offlineCard(el, x.cur.lid); return begin(el, L2, m, n, x, my); });
        return begin(el, L, m, n, x, my);
      }
      var lp0 = lastOf(x); if (lp0 && lp0.fin && lp0.pend) { flush(); return resultView(el, m, x, lp0); }   // эцсийн шалгалтын дүн хүлээгдэж байна
      if (x.passed) return resultView(el, m, x, lastAtt(x));
      if ((x.att || []).length && x.rv && !x.rv.done && (x.rv.steps || []).length && rm) {
        return card(el, '<div class="l2-card"><h2 class="l2-h" tabindex="-1">Эхлээд сул сэдвээ давтаарай</h2><p>Өмнөх оролдлогод дараах сэдвүүдийг илүү анхаарах хэрэгтэй:</p>' +
          '<ul class="x2-tlist">' + x.rv.topics.map(function (t) { return '<li>' + esc(topicName(L, t)) + '</li>'; }).join('') + '</ul>' +
          '<p>' + esc(ztC4Ref(rm)) + ' хичээлийн эдгээр сэдвийн алхмыг ' + x.rv.min + ' минут орчим давтаад шалгалтаа дахин өгөөрэй. Дахин өгөх тоо хязгааргүй.</p>' +
          '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(rm.id) + '">Сул сэдвээ давтах</button>' +
          '<button type="button" class="l2-wide" data-a="x-last" data-n="' + n + '">Өмнөх дүнгээ харах</button><button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>');
      }
      var want = formFor(m, attNo(x) + 1);
      if (want !== id) return api.loadLesson(want).then(function (L2) { if (my !== api.navSeq()) return null; if (!L2) return api.offlineCard(el, main); return begin(el, L2, m, n, x, my); });
      return begin(el, L, m, n, x, my);
    }
    function lastAtt(x) { var a = x.att || []; for (var i = a.length - 1; i >= 0; i--) if (a[i].pass) return a[i]; return a[a.length - 1] || null; }
    function topicName(L, t) { var x = ((L.exam || L.review || {}).topics || {})[t]; return x && x.mn ? x.mn : t; }
    // «Шалгалт удахгүй нээгдэнэ»: суралцагч гацахгүй, Д1 руу буцах замтай (exam2_ux_mn Ч10). x.soon-г нүүр хуудас (exNext) 12 цаг харна.
    function soonCard(el, m, x) {
      var rm = m.exam && m.exam.review ? api.meta(m.exam.review) : null;
      x.soon = Date.now(); api.save();
      return card(el, '<div class="l2-card"><h2 class="l2-h" tabindex="-1">Шалгалт удахгүй нээгдэнэ</h2><p>Бид шалгалтын бичлэгийг бэлтгэж байна. Бичлэг бэлэн болсны дараа та энэ шалгалтыг өгч болно. Таны ахиц хадгалагдсан.</p>' +
        (rm ? '<p>Тэр хооронд ' + esc(ztC4Ref(rm)) + ' хичээлээ давтаж, өдрийн давтлагаа хийгээрэй.</p><button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(rm.id) + '">' + esc(ztC4Ref(rm)) + ' хичээлийг давтах</button>' +
          '<button type="button" class="l2-wide" data-a="review">Өдрийн давтлага</button>' : '<p>Тэр хооронд өдрийн давтлагаа хийгээрэй.</p><button type="button" class="l2-primary l2-wide" data-a="review">Өдрийн давтлага</button>') +
        '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>');
    }
    function begin(el, L, m, n, x, my) {
      var miss = audioMissing(L), late = x.cur && x.cur.autoDone;   // сонсох хэсэг дууссан бол дуу хэрэггүй (exam2_code S10)
      if (miss === null && !late) return card(el, '<div class="l2-card"><h2 class="l2-h" tabindex="-1">Шалгалтын бичлэгийг ачаалж чадсангүй</h2><p>Интернэт холболтоо шалгаад дахин оролдоорой. Таны ахиц хадгалагдсан.</p><button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(m.id) + '">Дахин оролдох</button><button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>');
      if (miss && miss.length && !late && !(api.a2Owner && api.a2Owner() && /^(a2|b1|b2)_/.test(L.id))) { api.ev('exam_audio_missing', { lid: L.id, n: miss.length }); return soonCard(el, m, x); }   // a2_site v1: эзэмшигчийн хяналт
      if (x.soon) delete x.soon;
      var lid = L.id, steps = L.steps, auto = autoSteps(L), idx = function (ids) { var r = -1; steps.forEach(function (s, j) { if (r < 0 && ids.indexOf(s.id) >= 0) r = j; }); return r; };
      var resIdx = -1; steps.forEach(function (s, j) { if (s.type === 'result') resIdx = j; });
      var e = { n: n, L: L, lid: lid, main: m.id, m: m, x: x, cur: x.cur || null, auto: auto, wSteps: secOf(L, 'writing'), sSteps: secOf(L, 'speaking'), resIdx: resIdx, warned: {}, skipOk: {}, aiTurns: {} };
      e.wIdx = idx(e.wSteps); e.sIdx = idx(e.sSteps);
      e.lastAuto = -1; steps.forEach(function (s, j) { if (auto[s.id]) e.lastAuto = j; });
      steps.forEach(function (s) { if (e.sSteps.indexOf(s.id) >= 0) (s.lines || []).forEach(function (l, i) { if (l.you && l.grade === 'ai') e.aiTurns[s.id + '.l' + i] = { l: l, s: s }; }); });
      if (e.cur && e.cur.autoDone && !e.cur.wt0) e.cur.wt0 = Date.now() - (e.cur.wel || 0) * 1000;   // 1.0 хувилбарын эхэлсэн оролдлого
      var p = P(); if (!e.cur) delete p.pos[lid];
      var sid = e.cur ? (steps[Math.min(e.cur.i || 0, steps.length - 1)] || steps[0]).id : null;
      if (e.cur && e.cur.autoDone && auto[sid]) sid = steps[e.wIdx >= 0 ? e.wIdx : e.resIdx].id;
      player.strict = true;
      // Шалгалтад «Удаан сонсох» горим ажиллахгүй (товч байхгүй): хэвийн хурдаар, гарахад сэргээнэ (exam2_code S9)
      if (spd0 == null) spd0 = player.speed || 'normal';
      player.speed = 'normal';
      // Бичлэг ачаалагдаагүй (сүлжээ сул) бол сонсох эрх алдагдахгүй (exam2_code S9)
      player.onMiss = function (o) {
        api.ev('exam_audio_missing', { lid: lid, aid: o && o.aid });
        var k = o && (o.aid || plain(o.en || o.say || '')), c = e.cur;
        if (k && c && c.plays[k] > 0) { c.plays[k]--; api.save(); decorate(api.root()); }
      };
      api.startLesson(el, lid, L, sid, { r: { exam: e } });
      return flush();
    }
    var spd0 = null;

    /* ---------- lesson2.js файлын дуудах функцууд ---------- */
    function onStep() {
      var e = ex(); if (!e) return;
      var r = R(), s = r.steps[r.i];
      if (e.cur) { e.cur.i = r.i; api.save(); }
      if (e.cur && !e.cur.autoDone && e.auto[s.id] && readSec(s)) { e.cur.rd = e.cur.rd || {}; if (!e.cur.rd[s.id]) { e.cur.rd[s.id] = Date.now(); api.save(); } }   // асуулт унших хугацаа эхэлнэ
      if (e.cur && e.cur.autoDone && e.auto[s.id]) { setTimeout(function () { if (ex() === e) jump(e, e.wIdx >= 0 ? e.wIdx : e.resIdx); }, 0); return; }
      if (s.type === 'result' && e.cur) { closeAuto(e, false); closeWrite(e, false); speakDone(e); redrawRes(); flush().then(redrawRes); }
      startTimer();
    }
    function pause() {
      clearInterval(tmr); var e = ex(); if (e && e.cur) { tick(); api.save(); }
      player.strict = false; player.onMiss = null;
      if (spd0 != null) { player.speed = spd0; spd0 = null; }
    }
    var SEC_IN = 'Сонсох, унших, дүрэм ба үгийн сангийн хэсэгт', SEC_OF = 'Сонсох, унших, дүрэм ба үгийн сангийн хэсгийн';
    function topRight() {
      var e = ex(); if (!e || !e.cur) return '<span></span>';
      var ph = phase(e); if (!ph) return '<span></span>';
      var l = left(e, ph), c = conf(e.L), low = l <= 60 && (ph === 'auto' || c.hardW || e.cur.wsoft);
      return '<span class="l2-timer' + (low ? ' low' : '') + '" id="x2-tw" role="timer" aria-label="' + (ph === 'auto' ? SEC_OF : 'Бичих хэсгийн') + ' үлдсэн хугацаа"><span aria-hidden="true">⏱ </span><span id="x2-t">' + fmtLeft(l) + '</span></span>';
    }
    function mins(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }
    // Журмын дэлгэцийн жагсаалт (exam2_ux_mn Н4, эзний шийдвэр 1, 2, 3): цаг бодит цагаар, бичих хэсэг зөөлөн
    function rulesCard(e) {
      // Нийт минутыг 5-аар дээш бүхэлтгэнэ: Ш1 13 + 5 + 2 = 20 → 20, Ш2 15 + 5 + 2 = 22 → 25 (доош бүхэлтгэвэл бодит хугацаанаас бага гарна)
      var c = conf(e.L), tm = (e.L.exam || {}).timer || {}, sp = Number(tm.speaking) || 2, tot = Math.ceil((c.autoMin + c.writeMin + sp) / 5 - 1e-9) * 5;
      var li = [
        'Шалгалт ' + tot + ' минут орчим үргэлжилнэ.',
        SEC_IN + ' ' + mins(c.autoMin) + ' минут байна. ' + (c.hardW ? 'Бичих хэсэгт ' + mins(c.writeMin) + ' минут байна. ' :
          'Бичих хэсэгт ' + mins(c.writeMin) + ' минут орчим байна. ' + mins(c.writeMax) + ' минут болоход бичсэн хариулт тань хадгалагдаж, ярих хэсэг эхэлнэ. ') + 'Ярих хэсэгт цаг тоолохгүй.',
        'Хариултаа сонгоод «Хариулах» товчийг дараарай. Дарсны дараа хариултаа өөрчлөх боломжгүй. Дарахаа мартсан ч сонгосон хариулт тань хадгалагдана.',
        'Бичлэг бүрийг ' + (c.plays === 2 ? 'хоёр' : c.plays) + ' хүртэл удаа сонсож болно.',
        'Дараагийн хэсэг рүү шилжсэний дараа өмнөх хэсэг рүү буцах боломжгүй.',
        'Шалгалт эхэлсний дараа цаг зогсохгүй. Шалгалтаас гарсан ч, өөр хэрэглүүр рүү шилжсэн ч цаг үргэлжлэн тоологдоно. Тиймээс ' + tot + ' минут чөлөөтэй үедээ эхлүүлээрэй. ' +
          'Интернэт тасарсан эсвэл хуудас дахин ачаалагдсан ч таны хариулт хадгалагдана.'
      ];
      return '<div class="l2-card x2-calm"><ul>' + li.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    }
    function stepNote(s) {
      var r = R();
      if (r.rvw) { var t = s.topic; return t ? '<p class="l2-note">Сул сэдвийн давтлага: «' + esc(topicName(r.L, t)) + '»</p>' : ''; }
      var e = ex(); if (!e) return '';
      var h = '';
      if (r.i === 0) h += rulesCard(e);
      if (e.note === 'auto' && e.wSteps.indexOf(s.id) >= 0) h += '<p class="l2-note" role="status">' + SEC_OF + ' хугацаа дууслаа. Таны хариултууд хадгалагдсан. Одоо бичих хэсгийг хийгээрэй.</p>';
      if (e.note === 'write' && e.sSteps.indexOf(s.id) >= 0) h += '<p class="l2-note" role="status">Бичих хэсгийн хугацаа дууслаа. Таны бичсэн хариулт хадгалагдсан. Одоо ярих хэсгийг хийгээрэй.</p>';
      if (e.wSteps.indexOf(s.id) >= 0) h += '<p class="l2-mute">Энэ хэсэгт хуулж буулгах боломжгүй. Өөрөө бичээрэй.</p><div id="x2-live">' +
        (e.cur && e.cur.wsoft && !e.cur.writeDone ? '<p class="l2-note" role="status">' + esc(softText(e)) + '</p>' : '') + '</div>';
      return h;
    }
    function nextLabel() {
      var e = ex(); if (!e) return null; var r = R();
      if (r.i === 0) return e.cur ? 'Шалгалтаа үргэлжлүүлэх' : 'Шалгалт эхлэх';
      if (r.i === e.lastAuto) return 'Бичих хэсэг рүү шилжих';
      if (r.i === e.wIdx) return 'Ярих хэсэг рүү шилжих';
      if (r.steps[r.i] && r.steps[r.i].type === 'result') return 'Шалгалтаа дуусгаад дүнгээ харах';
      return null;
    }
    function openItems(e) {
      var r = R(), s = r.steps[r.i], n = 0;
      Object.keys(r.items).forEach(function (k) { var it = r.items[k]; if (k.split('.')[0] === s.id && it && it.id && e.cur.items[it.id] == null) n++; });
      return n;
    }
    // Сонгосон боловч «Хариулах» дараагүй хариултыг хадгална («Дараах», цаг дуусах үед; exam2_ux_mn Н1, эзний шийдвэр 3).
    // mcq: сонголт; order: бүх үгийг байрлуулсан; gap, type: хоосон биш оролт. Буцаах тоо — хадгалсан хариулт.
    function commitPending(e) {
      var r = R(), s0 = r && r.steps[r.i], k = 0; if (!s0 || !e.cur || e.cur.autoDone || !e.auto[s0.id]) return 0;
      Object.keys(r.items).forEach(function (key) {
        var it = r.items[key], s = r.st[key]; if (key.split('.')[0] !== s0.id || !it || !it.id || e.cur.items[it.id] != null || (s && s.done)) return;
        if (it.k === 'mcq' && s && s.sel != null && s.opts) {
          var v = s.opts[s.sel]; if (v === it.a) s.ok = true; else { s.wrong.push(v); s.tries = 1; s.reveal = true; }
          s.done = true; api.afterAnswer(key);
        } else if (it.k === 'order' && s && (s.sel || []).length === it.words.length) {
          var got = s.sel.map(function (w) { return it.words[w]; }).join(' ') + (it.end || ''); s.mine = s.sel.slice();
          if (got === it.a) s.ok = true; else { s.tries = 1; s.reveal = true; }
          s.done = true; api.afterAnswer(key);
        } else if ((it.k === 'gap' || it.k === 'type') && api.checkItem) {
          var box = doc.getElementById('l2i-' + key), ins = box ? box.querySelectorAll('input') : [], any = false;
          Array.prototype.forEach.call(ins, function (x) { if (String(x.value || '').trim()) any = true; });
          if (any) api.checkItem(key);
        }
        if (e.cur.items[it.id] != null) k++;
      });
      return k;
    }
    function beforeNext() {
      var e = ex(); if (!e) return true; var r = R(), s = r.steps[r.i];
      if (r.i === 0) { if (!e.cur) newCur(e); return true; }
      if (!e.cur) return true;
      if (e.auto[s.id] && !e.cur.autoDone) {
        var k = commitPending(e), n = openItems(e);
        if (n && !e.skipOk[s.id]) return ask(e, s.id, (k ? 'Сонгосон ' + k + ' хариулт тань хадгалагдлаа. ' : '') + 'Энэ хэсэгт ' + n + ' асуултад хариулаагүй байна. Хариулаагүй асуулт оноо авахгүй. ' +
          'Дараагийн хэсэг рүү шилжвэл энэ хэсэгт буцаж ирэх боломжгүй.', 'Буцаж хариулах', 'Хариулахгүйгээр цааш явах');
        if (k) api.announce('Сонгосон хариулт тань хадгалагдлаа.');
        if (r.i === e.lastAuto) closeAuto(e, false);
        return true;
      }
      if (e.wSteps.indexOf(s.id) >= 0 && !e.cur.writeDone) {
        var w = api.compose(s.fill || [], api.prepVals(e.lid, s.id));
        if (!w.text && !e.skipOk[s.id]) return ask(e, s.id, 'Бичих хэсэг хоосон байна. Хоосон бол энэ хэсэг дүнгүй болно. Тэнцэх эсэхэд нөлөөлөхгүй.', 'Буцаж бичих', 'Бичихгүйгээр цааш явах');
        if (U.hasCyr(w.text) && !e.skipOk[s.id + 'c']) { e.skipOk[s.id + 'c'] = 1; return ask(e, s.id + 'c', U.MSG_CYR + ' Кирилл үсгээр бичсэн хэсгийг хиймэл оюун үнэлэхгүй.', 'Буцаж бичих', 'Ярих хэсэг рүү шилжих'); }
        closeWrite(e, false);
        return true;
      }
      if (e.sSteps.indexOf(s.id) >= 0) {
        var st = api.S(s.id);
        if (!(st.fin && st.fin[st.pass || 0]) && !e.skipOk[s.id]) return ask(e, s.id, 'Ярих хэсгийг дуусгаагүй байна. Дуусгаагүй бол ярих хэсэг дүнгүй болно. Энэ нь тэнцэх эсэхэд нөлөөлөхгүй.', 'Ярих хэсэг рүү буцах', 'Дүнгээ харах');
      }
      return true;
    }
    // Сануулга: товчны нэрийг дуудах газраас авна (exam2_ux_mn Ч5). Гол (цэнхэр) товч — аюулгүй сонголт.
    function ask(e, key, msg, stay, go) {
      var root = api.root(), old = doc.getElementById('x2-ask'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var q = doc.createElement('div'); q.id = 'x2-ask'; q.className = 'l2-note'; q.setAttribute('role', 'alertdialog'); q.setAttribute('aria-labelledby', 'x2-askp');
      q.innerHTML = '<p id="x2-askp" tabindex="-1">' + esc(msg) + '</p><div class="l2-row"><button type="button" class="l2-primary" data-a="x-stay">' + esc(stay || 'Буцах') + '</button>' +
        '<button type="button" data-a="x-go" data-k="' + esc(key) + '">' + esc(go || 'Цааш явах') + '</button></div>';
      var nav0 = root.querySelector('.l2-nav'); root.insertBefore(q, nav0); q.querySelector('p').focus();
      return false;
    }
    function finish() {
      var e = ex(); if (!e) return;
      if (e.cur) { closeAuto(e, false); closeWrite(e, false); speakDone(e); }
      var a = attOf(e) || lastAtt(e.x);
      e.x.cur = null; e.cur = null;
      var p = P(); p.pos[e.lid] = { i: 0, id: e.L.steps[0].id, t: Date.now(), fin: 1 };
      if (p.att) delete p.att[e.lid];   // шалгалтын алхам үүсгэсэн хичээлийн оролдлого (exam2_code S2)
      try { api.store.del('xl:' + e.lid); } catch (er) {}
      api.save(); api.schedulePush(1000);
      clearInterval(tmr);
      api.newView();
      return resultView(api.root(), e.m, e.x, a, e.L, true);
    }

    /* ---------- Асуулт (шалгалтын горим): эхлээд сонгоно, «Хариулах»-аар баталгаажуулна; зөв/буруу харуулахгүй ---------- */
    function stored(e, it) { return e && e.cur && it.id ? e.cur.items[it.id] : null; }
    function item(it, key, s) {
      var e = ex(); if (!e || !it.id || !e.auto[key.split('.')[0]]) return null;
      var have = stored(e, it) != null || !!s.done, v = e.cur && e.cur.v ? e.cur.v[it.id] : null;
      if (have) s.done = true;
      s._k = key;
      var saved = '<p class="l2-fb x2-saved">✓ Хариулт хадгалагдлаа.</p>', ok = '<button type="button" class="l2-primary" data-a="', h = '';
      if (it.img) h += '<div class="l2-qimg">' + api.img(it.img) + '</div>';
      if (it.k === 'mcq') {
        if (!s.opts) s.opts = U.seedShuffle(it.opts, (e.cur ? e.cur.id : 'x') + '|' + key);   // оролдлого бүрт өөр дараалал
        var mine = have ? (v != null ? v : s.ok ? it.a : s.wrong[0]) : null;
        h += (it.q ? '<p class="l2-q">' + fmt(it.q) + '</p>' : '') + (it.say ? api.playBtn({ say: it.say, aid: it.aid, en: it.say }, null, T.listen) : '');
        h += '<div class="l2-opts" role="group" aria-label="' + esc(plain(it.q || '') || 'Хариултын сонголт') + '">' + s.opts.map(function (o, i) {
          var on = have ? o === mine : s.sel === i;
          return '<button type="button" class="l2-opt x2-opt' + (on ? (have ? ' x2-mine' : ' x2-on') : '') + '" data-a="x-sel" data-k="' + esc(key) + '" data-o="' + i + '" aria-pressed="' + on + '"' + (have ? ' disabled' : '') + '>' +
            '<span class="l2-n" aria-hidden="true">' + (i + 1) + '</span><span>' + fmt(o) + '</span></button>';
        }).join('') + '</div>';
        h += have ? saved : ok + 'x-mcq" data-k="' + esc(key) + '"' + (s.sel == null ? ' disabled' : '') + '>Хариулах</button><p class="l2-fb"></p>';
        return h;
      }
      if (it.k === 'gap') {
        if (have && v != null && !(s.vals || []).length) s.vals = String(v).split(' | ');
        var segs = String(it.text).split('___'); h += '<p class="l2-gap" lang="en">';
        segs.forEach(function (sg, b) {
          h += esc(sg);
          if (b < segs.length - 1) h += '<input class="l2-in" data-in="gap" data-k="' + esc(key) + '" data-b="' + b + '" value="' + esc(s.vals[b] || '') + '" aria-label="Хоосон зай ' + (b + 1) + '" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done" size="' + Math.max(4, Math.min(12, String((it.a[b] || [''])[0]).length + 2)) + '"' + (have ? ' readonly' : '') + '>';
        });
        h += '</p>' + (it.hint ? '<p class="l2-hint">' + T.hint + fmt(it.hint) + '</p>' : '');
      } else if (it.k === 'type') {
        if (have && v != null && !(s.vals || []).length) s.vals = [String(v)];
        if (it.prompt) h += '<p class="l2-q">Ингэж бичээрэй: <b lang="en">' + esc(it.prompt) + '</b></p>';
        if (it.say) h += api.playBtn({ say: it.say, aid: it.aid, en: '' }, null, T.listen);
        h += '<p><input class="l2-in l2-wide" data-in="type" data-k="' + esc(key) + '" data-b="0" value="' + esc(s.vals[0] || '') + '" aria-label="Хариулт" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done"' + (have ? ' readonly' : '') + '></p>';
        if (it.letterTiles && !have) h += '<div class="l2-tiles" role="group" aria-label="Үсгийн товчлуур">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (L) { return '<button type="button" data-a="tile" data-k="' + esc(key) + '" data-l="' + L + '">' + L + '</button>'; }).join('') + '<button type="button" data-a="tileback" data-k="' + esc(key) + '" aria-label="Сүүлийн үсгийг арилгах">⌫</button></div>';
      } else if (it.k === 'order') {
        if (!s.sel) s.sel = [];
        var used = {}; s.sel.forEach(function (w) { used[w] = 1; });
        var built = have ? (v != null ? v : '') : s.sel.map(function (w, j) { return '<button type="button" class="l2-chip on" data-a="unchip" data-k="' + esc(key) + '" data-j="' + j + '">' + esc(it.words[w]) + '</button>'; }).join('');
        h += '<div class="l2-built" lang="en">' + (have ? esc(built) : s.sel.length ? built + '<span class="l2-end">' + esc(it.end || '') + '</span>' : '<span class="l2-mute">Таны өгүүлбэр энд гарна.</span>') + '</div>';
        if (!have) {
          if (!s.wo) s.wo = U.seedShuffle(it.words.map(function (_, i) { return i; }), (e.cur ? e.cur.id : 'x') + '|' + key);   // оролдлого бүрт өөр дараалал (NEW-M3b)
          h += '<div class="l2-pool" lang="en">' + s.wo.map(function (i) { var w = it.words[i]; return used[i] ? '' : '<button type="button" class="l2-chip" data-a="chip" data-k="' + esc(key) + '" data-w="' + i + '">' + esc(w) + '</button>'; }).join('') + '</div>';
          if (s.sel.length) h += '<button type="button" data-a="chipclear" data-k="' + esc(key) + '">' + T.clear + '</button>';
          h += ok + 'x-order" data-k="' + esc(key) + '"' + (s.sel.length === it.words.length ? '' : ' disabled') + '>Хариулах</button>';
        }
        return h + (have ? saved : '<p class="l2-fb"></p>');
      } else return null;
      if (have) return h + saved;
      return h + ok + 'check" data-k="' + esc(key) + '">Хариулах</button>' + (s.msg === 'cyr' ? '<p class="l2-fb l2-bad">' + esc(U.MSG_CYR) + '</p>' : '<p class="l2-fb"></p>');
    }
    function fbText(s) { return s.msg === 'cyr' ? U.MSG_CYR : s.done ? 'Хариулт хадгалагдлаа.' : ''; }
    function note(key, it, s) {
      var e = ex(); if (!e || !e.cur || !it.id || e.cur.autoDone || e.cur.items[it.id] != null) return;
      var ok = s.ok && !(s.tries > 0) ? 1 : 0, v = '';
      if (it.k === 'mcq') v = s.ok ? it.a : s.wrong[0];
      else if (it.k === 'gap') v = (s.vals || []).map(function (x) { return String(x || '').trim(); }).join(' | ');
      else if (it.k === 'type') v = String((s.vals || [])[0] || '').trim();
      else if (it.k === 'order') v = s.ok ? it.a : (s.mine || []).map(function (w) { return it.words[w]; }).join(' ') + (it.end || '');
      e.cur.items[it.id] = ok; e.cur.v[it.id] = String(v).slice(0, 120);
      api.save();
    }
    function canPlay(b, o, seqKey) {
      var e = ex(); if (!e || !e.cur || e.cur.autoDone) return true;
      var r = R(), s = r.steps[r.i]; if (!s || !e.auto[s.id]) return true;
      var rl = seqKey ? readLeft(e, s) : 0;
      if (rl > 0) { api.announce('Эхлээд асуултаа уншаарай. ' + Math.ceil(rl) + ' секундын дараа яриаг сонсож болно.'); return false; }   // тоолохгүй
      var k = seqKey || (o && (o.aid || plain(o.en || o.say || ''))) || ''; if (!k) return true;
      var lim = conf(e.L).plays, n = e.cur.plays[k] || 0;
      if (n >= lim) { api.announce('Энэ бичлэгийг ' + lim + ' удаа сонссон.'); return false; }
      e.cur.plays[k] = n + 1; api.save();
      setTimeout(function () { decorate(api.root()); }, 0);
      return true;
    }
    function decorate(el) {
      var e = ex(); if (!e || !e.cur || !el || e.cur.autoDone) return;
      var r = R(), s = r.steps[r.i]; if (!s || !e.auto[s.id]) return;
      var lim = conf(e.L).plays;
      Array.prototype.forEach.call(el.querySelectorAll('[data-a="play"], [data-a="playall"]'), function (b) {
        var k = b.getAttribute('data-a') === 'playall' ? b.getAttribute('data-k') : (function () { var o = r.pl[Number(b.getAttribute('data-p'))]; return o && (o.aid || plain(o.en || o.say || '')); })();
        var n = (k && e.cur.plays[k]) || 0, old = b.querySelector('.x2-plays');
        if (old) old.parentNode.removeChild(old);
        // Асуулт унших хугацаа (readSeconds): товч идэвхгүй, үлдсэн секунд харагдана; дууссаны дараа ердийн байдалдаа орно
        var rl = b.getAttribute('data-a') === 'playall' ? readLeft(e, s) : 0;
        if (rl > 0) {
          var wv = doc.createElement('small'); wv.className = 'x2-plays x2-wait'; wv.setAttribute('aria-hidden', 'true'); wv.textContent = '(' + Math.ceil(rl) + ' сек)'; b.appendChild(wv);
          b.setAttribute('aria-disabled', 'true'); b.classList.add('x2-off', 'x2-rdw'); b.setAttribute('aria-label', 'Яриаг сонсох: эхлээд асуултаа уншаарай');
          return;
        }
        if (b.classList.contains('x2-rdw')) { b.classList.remove('x2-rdw', 'x2-off'); b.removeAttribute('aria-disabled'); b.removeAttribute('aria-label'); }
        if (!n) return;
        var sp = doc.createElement('small'); sp.className = 'x2-plays'; sp.textContent = '(' + n + ' / ' + lim + ')'; b.appendChild(sp);
        if (n >= lim) { b.setAttribute('aria-disabled', 'true'); b.classList.add('x2-off'); b.setAttribute('aria-label', 'Энэ бичлэгийг ' + lim + ' удаа сонссон'); }   // товч дарааллаас гарахгүй (N4)
      });
    }
    // Бичих хэсэг: хуулж буулгахгүй (plan §9.7)
    function bindPaste(el) {
      if (!el || bound.indexOf(el) >= 0) return; bound.push(el);
      var block = function (ev2) {
        var e = ex(), t = ev2.target; if (!e || !t || !t.getAttribute) return;
        if (t.getAttribute('data-in') !== 'fill') return;
        ev2.preventDefault(); api.announce('Шалгалтын үеэр хуулж буулгах боломжгүй. Өөрөө бичээрэй.');
        var p = t.parentNode, w = p && p.querySelector('.x2-paste');
        if (p && !w) { w = doc.createElement('p'); w.className = 'x2-paste l2-fb l2-bad'; w.setAttribute('role', 'alert'); w.textContent = 'Шалгалтын үеэр хуулж буулгах боломжгүй. Өөрөө бичээрэй.'; p.appendChild(w); }
      };
      el.addEventListener('paste', block, true); el.addEventListener('drop', block, true);
      // Android гарын санах ойгоос буулгах (Gboard) ч paste үүсгэдэггүй: beforeinput-ээр барина (exam2_code N5)
      el.addEventListener('beforeinput', function (ev2) { if (ev2.inputType === 'insertFromPaste' || ev2.inputType === 'insertFromDrop' || ev2.inputType === 'insertFromPasteAsQuotation') block(ev2); }, true);
    }

    /* ---------- Ярих (хиймэл оюун) ---------- */
    function spStore() { var e = ex(); return e && e.cur ? e.cur : { sp: {} }; }
    function aiText(x) {
      if (!x || !x.st) return '';
      if (x.st === 'ok' || x.st === 'wait' || x.st === 'q') return 'Бичлэг хадгалагдлаа. Хиймэл оюун шалгалтын дараа үнэлнэ.';
      if (x.st === 'limit') return 'Өнөөдөр хиймэл оюунаар шалгуулах боломж дууссан. Ярих хэсэг энэ удаа дүнгүй болно. Энэ нь тэнцэх эсэхэд нөлөөлөхгүй.';
      if (x.st === 'noauth') return 'Google бүртгэлээрээ нэвтэрсэн үед хиймэл оюун шалгана. Ярих хэсэг энэ удаа дүнгүй болно.';
      if (x.st === 'nomic') return 'Микрофонгүйгээр хийсэн тул ярих хэсэг дүнгүй болно. Энэ нь тэнцэх эсэхэд нөлөөлөхгүй.';
      return 'Хиймэл оюун энэ бичлэгийг шалгаж чадсангүй. Ярих хэсэг дүнгүй байж магадгүй.';
    }
    function spDone(key, line, s) {
      var e = ex(); if (!e || !e.cur) return null;
      var cur = e.cur;
      return function (j) {
        var t = speakTurn(j, api.lineNeed(s, line), line);
        if (t) cur.spr[key] = t;
        if (e.cur === cur && cur.autoDone) speakDone(e);
        else { var a = null; (e.x.att || []).forEach(function (z) { if (z.id === cur.ai) a = z; }); if (a) speakDoneFor(e, cur, a); }
        api.save(); redrawRes();
      };
    }
    function speakDoneFor(e, cur, a) { var keep = e.cur; e.cur = cur; try { speakDone(e); } finally { e.cur = keep; } }

    /* ---------- Дүн ---------- */
    function secRows(L, a) {
      var h = '<ul class="x2-sec">';
      ((L.exam || {}).sections || []).forEach(function (s) {
        var v;
        if (!s.ai) { var x = (a.sec || {})[s.id] || [0, s.items || 0]; v = '<b>' + x[0] + ' / ' + x[1] + '</b>'; }
        else { var y = s.id === 'writing' ? a.w : a.s; v = y && y.st === 'ok' ? '<b>' + y.sc + ' / ' + (s.points || 10) + '</b>' : y && (y.st === 'q' || y.st === 'wait') ? '<span class="l2-mute">Хиймэл оюун үнэлж байна</span>' : '<span class="l2-mute">дүнгүй</span>'; }
        h += '<li><span>' + esc(s.mn) + '</span>' + v + '</li>';
      });
      return h + '</ul>';
    }
    function headLine(a, L) { if (a.pass && a.fin && L && finText(L).head) return finText(L).head; return a.pass ? 'Баяр хүргэе! Та шалгалтад тэнцлээ.' : 'Энэ удаа тэнцэх оноонд хүрсэнгүй.'; }
    function scoreLine(L, a) {
      var c = conf(L);
      return a.pass ? 'Та ' + a.n + ' асуултаас ' + a.auto + ' асуултад зөв хариуллаа (' + a.pct + '%). Тэнцэхэд ' + c.passCount + ' зөв хариулт хэрэгтэй байсан.'
        : 'Та ' + a.n + ' асуултаас ' + a.auto + ' асуултад зөв хариуллаа. Тэнцэхэд ' + c.passCount + ' зөв хариулт хэрэгтэй.';
    }
    var SRV_NOTE = {
      limit: 'Таны дүнг маргааш серверт хадгална. Энэ утсан дээр ахиц тань хадгалагдсан.',
      paid: 'Шалгалт төлбөртэй хэсэгт багтана. Төлбөрөө төлсний дараа таны дүн хадгалагдана. Энэ утсан дээр ахиц тань хадгалагдсан.',
      auth: 'Google бүртгэлээрээ дахин нэвтэрсний дараа таны дүнг серверт хадгална. Энэ утсан дээр ахиц тань хадгалагдсан.',
      bad: 'Таны дүнг дараа дахин серверт илгээнэ. Энэ утсан дээр ахиц тань хадгалагдсан.'
    };
    // Алдсан асуултын нэр: асуулт байхгүй (order, type, gap) бол төрлөөр нь (exam2_ux_mn Ч9)
    function stem(it) {
      if (it.q) return fmt(it.q);
      if (it.k === 'order') return 'Үгсийг зөв дараалалд оруулах асуулт';
      if (it.k === 'type') return it.topic === 'letters' ? 'Үсэглэсэн нэрийг бичих асуулт' : it.topic === 'numbers' ? 'Сонссон тоог бичих асуулт' :
        it.topic === 'cafe' ? 'Сонссон үнийг бичих асуулт' : 'Сонсоод бичих асуулт';   // Ш2 L01: үнэ (d2_engine_needs N2)
      return 'Хоосон зайг нөхөх асуулт: <span lang="en">' + esc(it.text || '') + '</span>';
    }
    function bySection(L, list, row) {
      var out = '';
      ((L.exam || {}).sections || []).forEach(function (sx) {
        var part = list.filter(function (y) { return y.sec === sx.id; }); if (!part.length) return;
        out += '<p class="x2-sech">' + esc(sx.mn) + '</p><ul class="x2-rev">' + part.map(row).join('') + '</ul>';
      });
      return out;
    }
    function resultHtml(L, m, x, a, finalView) {
      if (!a) return isFin(L) && x && x.passed ? finNoAtt(L, m, x) : '<div class="l2-card"><p>Шалгалтын дүн олдсонгүй.</p></div>';
      if (a.fin && a.pend) return finPend(a, finalView);
      var pass = !!a.pass, nx = m && m.exam && m.exam.unlocks ? api.meta(m.exam.unlocks) : null, rm = m && m.exam && m.exam.review ? api.meta(m.exam.review) : null;
      // Шалгалтын дүнгийн алхам: зөвхөн тэнцсэн эсэх, оноо. Дэлгэрэнгүйг «Шалгалтаа дуусгаад дүнгээ харах»-ын дараа (exam2_ux_mn Ч8)
      if (!finalView) return '<div class="l2-card' + (pass ? ' l2-win' : '') + '" id="x2-res"><h3>' + esc(headLine(a, L)) + '</h3><p>' + esc(scoreLine(L, a)) + '</p>' +
        '<p class="l2-mute">Доорх «Шалгалтаа дуусгаад дүнгээ харах» товчийг дарж дэлгэрэнгүй дүнгээ хараарай.</p></div>';
      var h = '', unans = 0; examItems(L).forEach(function (y) { if (a.items[y.it.id] == null) unans++; });
      var more = a.prev != null && a.auto > a.prev ? '<p class="l2-good">Өмнөх оролдлогоос ' + (a.auto - a.prev) + ' асуултаар илүү зөв хариуллаа.</p>' : '';
      h += '<div class="l2-card' + (pass ? ' l2-win' : '') + '" id="x2-res"><h2 class="l2-h" tabindex="-1">' + esc(headLine(a, L)) + '</h2>' +
        (pass ? '' : '<p>Нэг удаад тэнцэхгүй байх нь хэвийн. Сул сэдвээ давтаад дахин өгөөрэй. Дахин өгөх тоо хязгааргүй. Дараагийн удаа өөр асуулттай хувилбар гарна.</p>') +
        '<p><b>' + esc(scoreLine(L, a)) + '</b></p>' + more +
        (a.up ? '<p class="l2-mute">Хугацаа дууссан тул хариулж амжаагүй ' + unans + ' асуулт оноо аваагүй.</p>' : unans ? '<p class="l2-mute">Хариулаагүй ' + unans + ' асуулт оноо аваагүй.</p>' : '') +
        (a.srv && SRV_NOTE[a.srv] ? '<p class="l2-note">' + SRV_NOTE[a.srv] + '</p>' : '') +
        secRows(L, a);
      var tt = total(a);
      if (tt) {
        h += '<p>Нийт дүн: <b>' + tt.t + ' / ' + tt.of + ' (' + Math.round(100 * tt.t / tt.of) + '%)</b>' + (pass && a.band && !a.fin ? ' · ' + esc(a.band) : '') + '</p>' +
          (tt.noSp ? '<p class="l2-mute">Нийт дүнг асуулт, бичих хэсгээс тооцлоо.</p>' : '');
      } else h += '<p class="l2-mute">Бичих, ярих хэсгийг хиймэл оюун үнэлсний дараа нийт дүн гарна. Энэ хоёр хэсэг тэнцэх эсэхэд нөлөөлөхгүй.</p>';
      var waitAi = (a.w && (a.w.st === 'q' || a.w.st === 'wait')) || (a.s && a.s.st === 'q') || (a.w && a.w.st === 'ok' && !tt);
      if (waitAi) h += '<button type="button" class="l2-wide" data-a="x-refresh" data-id="' + esc(a.id) + '">Хиймэл оюуны дүнг шалгах</button>';
      h += '</div>';
      if (a.fin && pass) h += certHtml(L, a) + stageHtml(L);   // «Батламж авах», «Дунд шат — Удахгүй»
      if (a.w && a.w.st === 'ok' && a.w.fx) {
        var fx = a.w.fx;
        h += '<div class="l2-card"><h3>Бичих хэсэг: хиймэл оюуны санал</h3>' + (fx.praise ? '<p class="l2-good">' + esc(fx.praise) + '</p>' : '') +
          (fx.corrections && fx.corrections.length ? '<ul class="l2-corr">' + fx.corrections.map(function (q) { return '<li><s lang="en">' + esc(q.wrong) + '</s> → <b lang="en">' + esc(q.right) + '</b><br>' + esc(q.why) + '</li>'; }).join('') + '</ul>' : '') +
          (fx.tip ? '<p>' + esc(fx.tip) + '</p>' : '') + '</div>';
      }
      // Сэдэв: тэнцээгүй бол «Илүү анхаарах» сэдэв эхэнд (зөв хариулт харуулахгүй: дахин өгөхөд ижил хувилбар давтагдана)
      var tps = Object.keys(a.topics || {});
      if (tps.length) {
        var weak = pass ? [] : weakTopics(L, a.topics).map(function (w) { return w.t; });
        tps = tps.filter(function (t) { return weak.indexOf(t) >= 0; }).sort(function (p1, p2) { return weak.indexOf(p1) - weak.indexOf(p2); }).concat(tps.filter(function (t) { return weak.indexOf(t) < 0; }));
        h += '<div class="l2-card"><h3>Сэдэв тус бүрээр</h3><ul class="x2-sec">' + tps.map(function (t) { var y = a.topics[t]; return '<li><span>' + esc(topicName(L, t)) + (weak.indexOf(t) >= 0 ? ' <small class="l2-badge">Илүү анхаарах</small>' : '') + '</span><b>' + y[0] + ' / ' + y[1] + '</b></li>'; }).join('') + '</ul></div>';
      }
      if (pass) {
        var rows = bySection(L, examItems(L), function (y) {
          var it = y.it, ok2 = a.items[it.id] === 1, mine = (a.v || {})[it.id];
          var fa = a.fin ? (a.ans || {})[it.id] || { a: '', why: '' } : null;
          var right = fa ? fa.a : it.k === 'mcq' ? it.a : it.k === 'gap' ? (it.full || it.a.map(function (z) { return z[0]; }).join(' … ')) : it.k === 'type' ? it.a[0] : it.a;
          return '<li><span class="' + (ok2 ? 'ok' : 'no') + '">' + (ok2 ? '✓' : '✗') + '</span> ' + stem(it) +
            (ok2 ? '' : '<br><span class="l2-mute">Таны хариулт: </span><span lang="en">' + esc(mine == null ? '—' : mine) + '</span>' + (right ? '<br><span class="l2-mute">Зөв хариулт: </span><b lang="en">' + fmt(right) + '</b>' : '')) +
            ((fa ? fa.why : it.why) && !ok2 ? '<br>' + fmt(fa ? fa.why : it.why) : '') + '</li>';
        });
        h += '<details class="l2-exmp"><summary>Асуулт тус бүрийн хариу</summary>' + rows + '</details>';
        if (nx) h += '<div class="l2-card"><p class="l2-good">' + (nx.unit ? 'Бүлэг ' + nx.unit + (nx.unitName ? ': ' + nx.unitName : '') + ' нээгдлээ. ' : '') + 'Дараагийн ' + api.noun(nx) + ': ' + esc(ztC4Lab(nx)) + ' «' + esc(nx.title) + '».</p>' +
          '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(nx.id) + '">' + esc((nx.kind === 'exam' ? '' : 'Дараагийн хичээл: ') + ztC4Lab(nx) + ' · ' + nx.title) + '</button></div>';
      } else {
        // Тэнцээгүй: алдсан асуултын зөвхөн асуултыг (зөв хариулт, тайлбаргүй), хэсгээр нь (NEW-M3a, exam2_ux_mn Ч9)
        var miss = examItems(L).filter(function (y) { return a.items[y.it.id] !== 1; });
        if (miss.length) h += '<details class="l2-exmp"><summary>Алдсан ба хариулаагүй асуулт (' + miss.length + ')</summary>' + bySection(L, miss, function (y) { return '<li>' + stem(y.it) + '</li>'; }) +
          '<p class="l2-mute">Зөв хариулт, тайлбарыг та тэнцсэний дараа харна.</p></details>';
      }
      var srsLine = a.srs ? '<p>Алдсан асуултын ' + a.srs + ' хэллэгийг өнөөдрийн давтлагад нэмлээ.</p>' : '';
      if (!pass && rm && x.rv && !x.rv.done && (x.rv.steps || []).length) {
        h += '<div class="l2-card l2-next"><h3>Дараа нь</h3><p>' + esc(ztC4Ref(rm)) + ' хичээлээс сул сэдвийнхээ ' + x.rv.steps.length + ' алхмыг ' + x.rv.min + ' минут орчим давтаарай. Дараа нь шалгалтаа дахин өгөөрэй.</p>' + srsLine +
          '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(rm.id) + '">Сул сэдвээ давтах</button></div>';
      } else {
        if (srsLine) h += '<div class="l2-card l2-next">' + srsLine + '</div>';
        if (!pass) h += '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(m.id) + '">Шалгалт дахин өгөх</button>';
      }
      return h;
    }
    function result(s) {
      var e = ex(); if (!e) return '';
      var a = attOf(e) || lastAtt(e.x);
      return '<div id="x2-resbox">' + resultHtml(e.L, e.m, e.x, a, false) + '</div>';
    }
    var resCtx = null;
    function resultView(el, m, x, a, L, fresh) {
      var my = api.navSeq();
      var go = function (L2) {
        if (my !== api.navSeq()) return;
        resCtx = { el: el, m: m, x: x, a: a, L: L2 };
        api.setR({ kind: 'examres', lid: m.id, st: {}, items: {}, sw: {}, seqs: {}, pl: [] });
        el.innerHTML = '<div class="l2-top"><button type="button" class="l2-x" data-a="home" aria-label="' + T.exit + '">✕ ' + T.exit + '</button><div class="l2-tt"><b>' + esc(ztC4Lab(m)) + '</b><span class="l2-ttl"> ' + esc(m.title) + '</span></div><span></span></div>' +
          '<div id="x2-resbox">' + resultHtml(L2, m, x, a, true) + '</div><button type="button" class="l2-wide" data-a="home">' + T.home + '</button>';
        api.focusHead();
        if (fresh) flush().then(function () { redrawRes(); });
      };
      if (L) return go(L);
      return api.loadLesson(a ? a.lid : m.id).then(function (L2) { if (!L2) return api.offlineCard(el, m.id); go(L2); });
    }
    function redrawRes() {
      var box = doc && doc.getElementById('x2-resbox'); if (!box) return;
      var r = R();
      if (r && r.kind === 'examres' && resCtx) { box.innerHTML = resultHtml(resCtx.L, resCtx.m, resCtx.x, resCtx.a, true); return; }
      var e = ex(); if (e) box.innerHTML = resultHtml(e.L, e.m, e.x, attOf(e) || lastAtt(e.x), false);
    }
    function refreshAi(id) {
      var a = findAtt(id); if (!a) return Promise.resolve();
      var rec = api.getRec(), jobs = [];
      return flush().then(function () {
        if ((a.w && (a.w.st === 'q' || a.w.st === 'wait') && a.wtext != null) || (a.w && a.w.st === 'ok' && !a.tot)) jobs.push(api.call('exam2', { get: id }).then(function (j) { if (j && j.ok) takeSrv(a, j); }));
        // Хиймэл оюуны дараалалд орсон ярих бичлэг (speak.gs queued): шалгаад шалгуурт буулгана
        var L = resCtx && resCtx.a === a ? resCtx.L : ex() ? ex().L : null;
        Object.keys(a.sq || {}).forEach(function (k) {
          if (!rec || !rec.check || !L) return;
          jobs.push(Promise.resolve(rec.check(a.sq[k], { mock: api.opts.mock ? 'ok' : undefined })).then(function (j) {
            var m = /^(s\d+)\.l(\d+)$/.exec(k), st = null; (L.steps || []).forEach(function (x) { if (m && x.id === m[1]) st = x; });
            var line = st && st.lines ? st.lines[Number(m[2])] : null, t = line ? speakTurn(j, api.lineNeed(st, line), line) : null;
            if (t) { a.spr = a.spr || {}; a.spr[k] = t; delete a.sq[k]; }
            else if (j && !(j.ok && j.queued) && !(j.ok === false && j.retry)) delete a.sq[k];
          }, function () {}));
        });
        return Promise.all(jobs);
      }).then(function () {
        if (a.spr && a.s && a.s.st === 'q' && !Object.keys(a.sq || {}).length) {
          var tot = 0, n = 0; Object.keys(a.spr).forEach(function (k) { tot += a.spr[k][0] + a.spr[k][1] + a.spr[k][2]; n++; });
          a.s = n >= 2 ? { st: 'ok', sc: Math.min(10, tot), turns: U.clone(a.spr) } : { st: 'none' };
          if (a.s.st === 'ok') queue({ k: 'sp:' + a.id, att: a.id, n: Number(String(a.lid).replace(/^d(\d+).*$/, '$1')) || 1, body: { sp: { id: a.id, s: a.s.sc, turns: a.s.turns } } });
        }
        api.save(); redrawRes();
      });
    }


    /* ---------- Эцсийн шалгалт (exam.final, v1.3; review/final_batlamj_log.md) ----------
       Утас дүн тооцохгүй (утсанд очих хуулбарт түлхүүр байхгүй): түүхий хариултыг (put.v) илгээж, серверийн (final.gs) дүн, тэнцсэн эсэх,
       батламжийн дугаарыг хүлээнэ (a.pend). Тэнцсэн бол «Батламж авах»: нэрээ нэг удаа баталгаажуулна → batlamj.html. Зэрэглэл харуулахгүй,
       дараагийн хичээл нээгдэхгүй, «Дунд шат — Удахгүй» (үнэгүй, үнэ бичихгүй). */
    function isFin(L) { return !!(L && L.exam && L.exam.final); }
    var LS = {}, CUI = {}, CGOT = {}, PSEUDO = {};
    function nOf(a) { var m = api.meta((a && a.lid) || '') || {}, n0 = Number((m.exam || {}).n); if (n0) return n0; return Number(String((a && a.lid) || '').replace(/^d(\d+).*$/, '$1')) || 6; }
    function lvOf(a) { var m = /^(a2|b1|b2)_/.exec(String((a && a.lid) || '')); return m ? m[1].toUpperCase() : 'A1'; }   // шат бүрт тусдаа батламж (final.gs, review/a2_final/)
    function attFor(id) { return findAtt(id) || PSEUDO[id] || null; }
    function withL(lid, fn) { if (LS[lid]) return fn(LS[lid]); return api.loadLesson(lid).then(function (L) { if (L) { LS[lid] = L; fn(L); } }, function () {}); }
    function finApply(a, j, n) {
      var first = !!a.pend; delete a.pend;
      a.auto = Number(j.auto) || 0; a.n = Number(j.n) || a.n || 30; a.pct = Math.round(100 * a.auto / a.n); a.pass = j.pass ? 1 : 0;
      if (j.items && typeof j.items === 'object') a.items = j.items;
      a.sec = j.sec || {}; a.topics = j.topics || {}; a.ans = j.ans || null;
      var x = xs(n || nOf(a));
      if (j.cert) { a.cert = j.cert; x.cert = j.cert; }
      if (!first) return;
      api.ev('exam_final_srv', { n: n, form: a.form, attempt: a.a, auto: a.auto, pass: a.pass });
      if (Array.isArray(j.rv) && j.rv.length) a.srs = api.addMissSrs(j.rv.slice(0, 30).map(String));
      var m0 = api.meta(a.lid) || {}, main = m0.hidden && m0.main ? m0.main : a.lid;
      if (a.pass) { if (!x.passed) x.passed = a.t || Date.now(); var p = P(); if (!p.done[main]) p.done[main] = a.t || Date.now(); x.rv = null; }
      else withL(a.lid, function (L) {
        if (x.passed || lastOf(x) !== a) return;
        var plan = reviewPlan(L, weakTopics(L, a.topics || {}));
        x.rv = { a: a.a, topics: plan.topics, steps: plan.steps, min: plan.min, done: plan.steps.length ? 0 : 1 }; api.save(); redrawRes();
      });
      api.save(); api.schedulePush(1000);
    }
    function finPend(a, finalView) {
      return '<div class="l2-card" id="x2-res">' + (finalView ? '<h2 class="l2-h" tabindex="-1">Дүнг шалгаж байна</h2>' : '<h3>Дүнг шалгаж байна</h3>') +
        '<p>Таны хариултыг шалгаж байна. Интернэтэд холбогдсон үед дүн тань хэдхэн секундэд гарна.</p><p class="l2-mute">Таны хариултууд энэ утсан дээр хадгалагдсан.</p>' +
        (a.srv && SRV_NOTE[a.srv] ? '<p class="l2-note">' + SRV_NOTE[a.srv] + '</p>' : '') +
        '<button type="button" class="l2-wide" data-a="x-fcheck">Дүнгээ шалгах</button>' +
        (finalView ? '' : '<p class="l2-mute">Доорх «Шалгалтаа дуусгаад дүнгээ харах» товчийг дарж дүнгээ хараарай.</p>') + '</div>';
    }
    // exam.resultText.pass: эхний хэсэг («Баяр хүргэе! … тэнцлээ.») гарчиг, үлдсэн нь батламжийн карт; «Дараагийн шат: …» тусдаа картад
    function finText(L) {
      var t = String(((L.exam || {}).resultText || {}).pass || ''), m = /^(.*?тэнцлээ\.)\s*/.exec(t);
      return { head: m ? m[1] : '', body: (m ? t.slice(m[0].length) : t).replace(/\s*Дараагийн шат:[^.]*\.?\s*$/, '') };
    }
    function nameOk(s) {
      s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
      return s.length >= 2 && s.length <= 60 && /^[A-Za-zЀ-ӿ][A-Za-zЀ-ӿ .'\-]*$/.test(s) && (s.match(/[A-Za-zЀ-ӿ]/g) || []).length >= 2 ? s : '';
    }
    function gName() { try { var me = JSON.parse(global.localStorage.getItem('ztt:me') || 'null'); return me && me.name ? String(me.name).slice(0, 60) : ''; } catch (e) { return ''; } }
    var C_NET = 'Интернэт холболтоо шалгаад дахин оролдоорой.', C_NAME = 'Нэрээ кирилл эсвэл латин үсгээр, 2–60 тэмдэгтэд багтаан бичээрэй. Тоо, тусгай тэмдэг бичихгүй.';
    function certHtml(L, a) {
      var CT = ((L.exam || {}).final || {}).certificate || {}, c = a.cert || xs(nOf(a)).cert || null, u = CUI[a.id] || (CUI[a.id] = {});
      var id = esc(a.id), h = '<div class="l2-card x2-cert" id="x2-cert"><h3>' + esc(CT.title || 'Батламж') + '</h3>';
      if (c && !a.cert) a.cert = c;
      if (!c) {
        if (!CGOT[a.id]) { CGOT[a.id] = 1; setTimeout(function () { certGet(a); }, 0); }
        return h + '<p class="l2-mute">' + esc(u.err || 'Батламжийн мэдээллийг ачаалж байна…') + '</p>' + (u.err ? '<button type="button" class="l2-wide" data-a="x-cget" data-id="' + id + '">Дахин оролдох</button>' : '') + '</div>';
      }
      if (c.named) return h + '<p>Батламж таны нэр дээр бэлэн боллоо: <b>' + esc(c.name) + '</b></p><p class="l2-mute">Батламжийн дугаар: <span lang="en">' + esc(c.id) + '</span></p>' +
        '<a class="l2-primary l2-wide x2-link" href="batlamj.html?id=' + encodeURIComponent(c.id) + '">Батламжаа харах</a>' +
        '<p class="l2-mute">Батламжаа хэвлэж эсвэл зураг болгон татаж авна. Бичих, ярих хэсгийн оноо хиймэл оюун үнэлсний дараа батламж дээр нэмэгдэнэ.</p></div>';
      var err = u.err ? '<p class="l2-fb l2-bad" role="alert">' + esc(u.err) + '</p>' : '';
      if (!u.open) return h + '<p>' + esc(finText(L).body || 'Батламж таны нэр дээр бэлэн болно.') + '</p><button type="button" class="l2-primary l2-wide" data-a="x-cert" data-id="' + id + '">Батламж авах</button></div>';
      if (!u.sure) return h + '<p>Батламж дээр бичигдэх нэрээ кирилл эсвэл латин үсгээр зөв бичээрэй. Нэрийг нэг л удаа баталгаажуулна.</p>' +
        '<p><label for="x2-cname"><b>Батламж дээрх нэр</b></label><br><input class="l2-in l2-wide" id="x2-cname" maxlength="60" autocomplete="name" value="' + esc(u.name != null ? u.name : gName()) + '"></p>' + err +
        '<button type="button" class="l2-primary l2-wide" data-a="x-cname" data-id="' + id + '">Үргэлжлүүлэх</button></div>';
      return h + '<p>Батламж дээр <b>' + esc(u.name) + '</b> гэж бичигдэнэ. Баталгаажуулсны дараа нэрээ өөрөө өөрчлөх боломжгүй. Зөв үү?</p>' + err +
        '<button type="button" class="l2-primary l2-wide" data-a="x-cok" data-id="' + id + '"' + (u.busy ? ' disabled' : '') + '>' + (u.busy ? 'Хадгалж байна…' : 'Тийм, баталгаажуулах') + '</button>' +
        '<button type="button" class="l2-wide" data-a="x-cedit" data-id="' + id + '"' + (u.busy ? ' disabled' : '') + '>Нэрээ засах</button></div>';
    }
    function certGet(a) {
      return Promise.resolve(api.call('final', { get: 1, lv: lvOf(a) })).then(function (j) {
        var u = CUI[a.id] || (CUI[a.id] = {});
        if (j && j.ok && j.cert) { a.cert = j.cert; xs(nOf(a)).cert = j.cert; u.err = ''; api.save(); }
        else u.err = j && j.ok ? 'Батламжийн мэдээлэл хараахан бэлэн болоогүй байна. Хэсэг хугацааны дараа дахин оролдоорой.' : C_NET;
        redrawRes();
      });
    }
    function stageHtml(L) {
      var nx = ((L.exam || {}).final || {}).next; if (!nx || !nx.title) return '';
      return '<div class="l2-card x2-stage"><h3>Дараагийн шат</h3><p><b>' + esc(nx.title) + '</b> — ' + esc(nx.status || 'Удахгүй') + '</p></div>';
    }
    // Энэ төхөөрөмжид оролдлого алга (өөр утсаар тэнцсэн): батламж серверээс
    function finNoAtt(L, m, x) {
      var k = 'srv' + (m && m.id || ''), a = PSEUDO[k] || (PSEUDO[k] = { id: k, lid: m && m.id || '', fin: 1, pass: 1 });
      return '<div class="l2-card l2-win" id="x2-res"><h2 class="l2-h" tabindex="-1">' + esc(finText(L).head || 'Баяр хүргэе! Та шалгалтад тэнцлээ.') + '</h2>' +
        '<p class="l2-mute">Шалгалтын дэлгэрэнгүй дүн энэ төхөөрөмжид хадгалагдаагүй байна.</p></div>' + certHtml(L, a) + stageHtml(L);
    }
    function cuiFocus(sel) { setTimeout(function () { var f = doc.querySelector(sel); if (f && f.focus) f.focus(); }, 0); }

    /* ---------- Давтлагын хичээлийн төгсгөл ---------- */
    function endView() {
      var r = R(); if (!r || !r.rvw) return false;
      var x = xs(r.rvw.n), m = api.meta(r.rvw.exam);
      if (x.rv) x.rv.done = 1;
      api.ev('exam_review_done', { n: r.rvw.n, steps: (x.rv && x.rv.steps) || [] });
      api.save(); api.schedulePush(1000);
      api.setR({ kind: 'end', lid: r.lid, st: {}, items: {}, sw: {}, seqs: {}, pl: [] });
      if (api.opts.hashSync && global.history && global.history.replaceState) { try { global.history.replaceState(null, '', '#'); } catch (er) {} }   // дахин ачаалахад нүүр хуудас (N11)
      var el = api.root();
      el.innerHTML = '<div class="l2-card l2-win"><h2 class="l2-h" tabindex="-1">Сул сэдвийн давтлага дууслаа</h2><p>Сайн байна! Та шалгалтаа одоо эсвэл өөр өдөр дахин өгч болно. Энэ удаа өөр асуулттай хувилбар гарна.</p>' +
        (m ? '<button type="button" class="l2-primary l2-wide" data-a="open" data-l="' + esc(m.id) + '">Шалгалт дахин өгөх</button>' : '') +
        '<button type="button" class="l2-wide" data-a="home">' + T.home + '</button></div>';
      api.focusHead();
      return true;
    }

    /* ---------- Үйлдэл (lesson2.js файлын onClick: ACT жагсаалтад байхгүй бол энд) ---------- */
    var act = {
      'x-sel': function (b) {
        var key = b.getAttribute('data-k'), s = api.S(key); if (s.done) return;
        s.sel = Number(b.getAttribute('data-o')); api.refresh(key, '[data-a="x-mcq"]');
      },
      'x-mcq': function (b) {
        var key = b.getAttribute('data-k'), r = R(), it = r.items[key], s = api.S(key); if (!it || s.done || s.sel == null) return;
        var v = s.opts[s.sel];
        if (v === it.a) { s.ok = true; s.done = true; } else { s.wrong.push(v); s.tries = 1; s.reveal = true; s.done = true; }
        api.afterAnswer(key);
      },
      'x-order': function (b) {
        var key = b.getAttribute('data-k'), r = R(), it = r.items[key], s = api.S(key); if (!it || s.done || (s.sel || []).length !== it.words.length) return;
        var got = s.sel.map(function (w) { return it.words[w]; }).join(' ') + (it.end || '');
        s.mine = s.sel.slice();
        if (got === it.a) { s.ok = true; s.done = true; } else { s.tries = 1; s.reveal = true; s.done = true; }
        api.afterAnswer(key);
      },
      'x-stay': function () { var q = doc.getElementById('x2-ask'); if (q && q.parentNode) q.parentNode.removeChild(q); var root = api.root(), f = root.querySelector('.l2-item[data-open] button:not([disabled]), .l2-item[data-open] input, input[data-in="fill"]'); if (f && f.focus) f.focus(); },
      'x-go': function (b) {
        var e = ex(); if (!e) return; e.skipOk[b.getAttribute('data-k')] = 1;
        var q = doc.getElementById('x2-ask'); if (q && q.parentNode) q.parentNode.removeChild(q);
        var nb = api.root().querySelector('[data-a="next"]'); if (nb) nb.click();
      },
      'x-fcheck': function () { return flush().then(redrawRes); },
      'x-cert': function (b) { var a = attFor(b.getAttribute('data-id')); if (!a) return; (CUI[a.id] = CUI[a.id] || {}).open = 1; redrawRes(); cuiFocus('#x2-cname'); },
      'x-cname': function (b) {
        var a = attFor(b.getAttribute('data-id')), inp = doc.getElementById('x2-cname'); if (!a || !inp) return;
        var u = CUI[a.id] || (CUI[a.id] = {}); u.name = String(inp.value || '').replace(/\s+/g, ' ').trim();
        if (!nameOk(u.name)) { u.err = C_NAME; redrawRes(); return cuiFocus('#x2-cname'); }
        u.err = ''; u.sure = 1; redrawRes(); cuiFocus('[data-a="x-cok"]');
      },
      'x-cedit': function (b) { var u = CUI[b.getAttribute('data-id')]; if (!u || u.busy) return; u.sure = 0; u.err = ''; redrawRes(); cuiFocus('#x2-cname'); },
      'x-cok': function (b) {
        var a = attFor(b.getAttribute('data-id')), u = a && CUI[a.id]; if (!a || !u || u.busy || !a.cert || !nameOk(u.name)) return;
        u.busy = 1; u.err = ''; redrawRes();
        return Promise.resolve(api.call('final', { name: { id: a.cert.id, name: u.name } })).then(function (j) {
          u.busy = 0;
          if (j && j.cert) { a.cert = j.cert; xs(nOf(a)).cert = j.cert; }
          if (j && j.ok) api.ev('final_named', { n: nOf(a) });
          else if (j && j.error === 'name') { u.sure = 0; u.err = j.message || C_NAME; }
          else if (!(j && j.error === 'named')) u.err = j && j.error && j.error !== 'net' ? 'Нэрийг хадгалж чадсангүй. Дараа дахин оролдоорой.' : C_NET;
          api.save(); redrawRes(); cuiFocus(a.cert && a.cert.named ? '#x2-cert a' : u.sure ? '[data-a="x-cok"]' : '#x2-cname');
        });
      },
      'x-cget': function (b) { var a = attFor(b.getAttribute('data-id')); if (!a) return; (CUI[a.id] = CUI[a.id] || {}).err = ''; redrawRes(); return certGet(a); },
      'x-refresh': function (b) { return refreshAi(b.getAttribute('data-id')); },
      'x-last': function (b) { var x = xs(b.getAttribute('data-n')), a = lastAtt(x), m = api.meta(a ? a.lid : '') || {}; var main = m.hidden && m.main ? api.meta(m.main) : m; return resultView(api.root(), main, x, a); }
    };

    return {
      open: open, onStep: onStep, pause: pause, topRight: topRight, stepNote: stepNote, nextLabel: nextLabel, beforeNext: beforeNext, finish: finish,
      item: item, fbText: fbText, note: note, canPlay: canPlay, decorate: decorate, spStore: spStore, aiText: aiText, spDone: spDone,
      result: result, endView: endView, act: act, flush: flush,
      _t: { total: total, takeSrv: takeSrv, score: score, weakTopics: weakTopics, reviewPlan: reviewPlan, formFor: formFor, examItems: examItems, speakTurn: speakTurn, turnKind: turnKind,
        conf: conf, fmtLeft: fmtLeft, flush: flush, queue: queue, resultHtml: resultHtml, rulesCard: rulesCard, readLeft: readLeft, stem: stem, finApply: finApply, nameOk: nameOk, finText: finText, certHtml: certHtml, isFin: isFin }
    };
  }

  global.ZTTExam2 = { attach: attach, version: '1.3' };
})(window);
