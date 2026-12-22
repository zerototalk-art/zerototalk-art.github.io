/* Zero to Talk — «Миний булан» (member.html) 8 хэсэг (owner_layout v1; эх бичвэр review/site_content_v1.md §9, review/owner_layout_texts.json).
   1 Миний шат · 2 Хичээлийн ахиц · 3 Даалгавар · 4 Сорилын дүн · 5 Давтах зүйл · 6 Дараагийн алхам · 7 Үгийн сан · 8 Эрх, найз урих.
   Өгөгдөл (бүгд бодит, хэрэглэгчийн өөрийн): lessons2/index.json, localStorage ztt:l2:prog (хичээл, гэрийн даалгавар), ztt:level, ztt:place2
   (түвшин тогтоох сорил), ztt:vocab (үгийн сан), ztt_mistakes_v1 (mistakes.js), нэвтэрсэн бол серверийн профайл r (offer 'profile':
   lessons, hw, soril, talk, certs, level). ZTTCorner.blocks(r, acct) → 8 <section>; acct = 8-р хэсгийн карт (membership.js).
   Бичвэр бүр data-zb (засах горим, edit.js); загвартай мөр data-zbt = «{n}» орлуулахаас өмнөх бичвэр. ES5 (iOS 14). */
(function (g) {
  'use strict';
  var doc = g.document;
  var TX = {"mb.b1.again": "Дахин өгөх", "mb.b1.go": "Түвшин тогтоох сорил өгөх", "mb.b1.h": "Миний шат", "mb.b1.none": "Та түвшин тогтоох сорил хараахан өгөөгүй байна.", "mb.b1.place": "Түвшин тогтоох сорилын дүн: {b} · {d}", "mb.b1.stage": "Шат: {s}", "mb.b2.h": "Хичээлийн ахиц", "mb.b2.link": "Бүх хичээлийг харах", "mb.b2.sum": "Дууссан: {x}/{n} (хичээл, давтлага), үлдсэн: {r}", "mb.b3.h": "Даалгавар", "mb.b3.none": "Гэрийн даалгавар шинэ сэдвийн хичээл бүрийн дараа гарна. Одоогоор илгээх даалгавар алга.", "mb.b3.sent": "Илгээсэн даалгавар: {n}", "mb.b3.talk": "Хиймэл оюунтай ярилцсан: {n} удаа", "mb.b3.todo": "Илгээгээгүй даалгавар: {n}", "mb.b4.best": "{v}-р сорил: хамгийн сайн дүн {ov}%", "mb.b4.cert": "Батламж: {id}", "mb.b4.go": "Сорил өгөх", "mb.b4.h": "Сорилын дүн", "mb.b4.login": "Нэвтэрвэл сорилын дүн тань энд харагдана.", "mb.b4.none": "Одоогоор бүтэн сорил өгөөгүй байна.", "mb.b4.week": "7 хоногийн сорил ({d}): {ov}%", "mb.b5.again": "Дахиад давтана", "mb.b5.btn": "Давтах", "mb.b5.done": "Давтлага дууслаа. Мэдсэн зүйл тань жагсаалтаас хасагдлаа.", "mb.b5.h": "Давтах зүйл", "mb.b5.knew": "Мэдсэн", "mb.b5.none": "Одоогоор давтах алдаа алга. Хичээл, тоглоом, сорилд алдсан зүйл тань энд гарна.", "mb.b5.p": "Хичээл, тоглоом, сорил, үгийн санд хамгийн их алдсан зүйл:", "mb.b5.show": "Хариуг харах", "mb.b5.soril": "Сорилын асуулт", "mb.b5.sorilgo": "Сорилын алдсан асуултаа «Сорил дадлага» хэсэгт давтана.", "mb.b5.times": "{n} удаа", "mb.b6.allok": "Та нийтлэгдсэн бүх хичээлийг дуусгалаа. Үгээ давтаж, сорилоо дахин өгөөрэй.", "mb.b6.go": "Эхлэх", "mb.b6.h": "Дараагийн алхам", "mb.b6.hw": "Гэрийн даалгавраа илгээгээрэй: {l}", "mb.b6.mist": "Алдсан {n} зүйлээ давтаарай.", "mb.b6.next": "Дараагийн хичээл: {l}", "mb.b6.soril": "{u}-р бүлгийн сорилыг өгөөрэй.", "mb.b6.try": "Туршилтын хичээлээс эхлээрэй.", "mb.b6.vocab": "Өнөөдөр {n} үг давтах ээлжтэй.", "mb.b7.due": "Өнөөдөр давтах: {n}", "mb.b7.extra": "Нэмэлт үг: {n}", "mb.b7.go": "Үгийн сан руу", "mb.b7.h": "Үгийн сан", "mb.b7.lesson": "Хичээлийн үг: {n}", "mb.b8.h": "Эрх, найз урих"};
  var IX = null, IXP = null;
  function t(id, v) { var s = TX[id] == null ? id : String(TX[id]); return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? String(v[k]) : m; }) : s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function rich(s) { return esc(s).replace(/\*\*([^*]{1,120})\*\*/g, '<b>$1</b>'); }
  function lsGet(k) { try { var v = g.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function el(tag, a, kids) {
    var e = doc.createElement(tag);
    Object.keys(a || {}).forEach(function (k) {
      if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k];
      else if (k === 'on') Object.keys(a.on).forEach(function (n) { e.addEventListener(n, a.on[n]); });
      else if (a[k] != null) e.setAttribute(k, a[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return e;
  }
  // бичвэрийн мөр: id → data-zb; загвартай бол data-zbt
  function line(tag, id, v, cls) {
    var a = { 'data-zb': id, html: rich(t(id, v)) }; if (cls) a['class'] = cls; if (v) a['data-zbt'] = t(id);
    return el(tag, a);
  }
  function btn(id, href, pri, on) {
    var a = { 'class': 'mb-btn' + (pri ? ' mb-pri' : ''), 'data-zb': id, text: t(id) };
    if (href) { a.href = href; return el('a', a); }
    a.type = 'button'; a.on = on; return el('button', a);
  }
  function bar(pct, label) { return el('div', { 'class': 'mb-bar', role: 'img', 'aria-label': label }, [el('span', { style: 'width:' + Math.max(0, Math.min(100, Math.round(pct))) + '%' })]); }
  function day(ts) { var d = new Date(Number(ts) + 8 * 36e5); return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10).replace(/-/g, '.'); }
  function vday() { return Math.floor((Date.now() + 8 * 36e5) / 864e5); }   // vocab.js today()
  function index() {
    if (IXP) return IXP;
    IXP = (g.fetch ? fetch('lessons2/index.json').then(function (r) { return r.json(); }) : Promise.reject()).then(function (ix) { IX = ix; return ix; }, function () { IX = { order: [], lessons: [] }; return IX; });
    return IXP;
  }
  function section(n, kids) {
    return el('section', { 'class': 'l2-card mb-card cb-b cb-b' + n, id: 'cb-b' + n, 'aria-labelledby': 'cb-h' + n }, [el('h2', { id: 'cb-h' + n, 'data-zb': 'mb.b' + n + '.h', text: t('mb.b' + n + '.h') })].concat(kids || []));
  }
  function fill(s, kids) { while (s.childNodes.length > 1) s.removeChild(s.lastChild); kids.forEach(function (k) { if (k) s.appendChild(k); }); }

  // ---------- өгөгдлийн загвар ----------
  function model(r) {
    var ix = IX || { order: [], lessons: [] }, L = {}, order = (ix.order || []).slice();
    (ix.lessons || []).forEach(function (m) { if (m && m.id) L[m.id] = m; });
    var P = lsGet('ztt:l2:prog') || {}, done = {}, hw = {};
    Object.keys(P.done || {}).forEach(function (k) { if (P.done[k]) done[k] = 1; });
    Object.keys(P.hw || {}).forEach(function (k) { if (P.hw[k]) hw[k] = P.hw[k]; });
    if (r) {
      (r.lessons || []).forEach(function (x) { if (x && x.id) done[x.id] = 1; });
      Object.keys(r.hw || {}).forEach(function (k) { hw[k] = r.hw[k] || hw[k] || {}; });
    }
    function complete(id) { var m = L[id]; return !!done[id] && (!m || !m.hasHw || !!hw[id]); }
    order = order.filter(function (id) { var m = L[id]; return !(m && m.kind === 'exam'); });   // count_patch v1: шалгалт тоолохгүй
    var x = g.ZTTL2 && g.ZTTL2.lessonsDone ? g.ZTTL2.lessonsDone(order, function (id) { return L[id]; }, done, hw) : order.filter(complete).length;   // audit #1: нэг функц
    var me = lsGet('ztt:me'), paid = !!(me && me.status === 'active') || !!(r && r.life);
    var tryId = ((ix.lessons || []).filter(function (m) { return m && m.kind === 'try'; })[0] || {}).id || 'u0_0';
    return { L: L, order: order, done: done, hw: hw, complete: complete, x: x, n: order.length || 56, paid: paid, tryId: tryId, P: P };
  }
  function lname(m) { return ux6Name(m); }   // site7: «Бүлэг U, N-р хичээл — Гарчиг»
  function ztU7(m) { if (!m) return ''; if (m.kind === 'try') return 'Туршилтын хичээл'; if (m.kind === 'exam') return m.title || ''; if (m.kind === 'review') return 'Бүлэг ' + m.unit + ', давтлагын хичээл'; var r = /(?:^|_)u(\d+)_(\d+)$/.exec(m.id || ''); return r ? 'Бүлэг ' + r[1] + ', ' + r[2] + '-р хичээл' : 'Бүлэг ' + m.unit; }
  function ux6Name(m) { return !m ? '' : m.kind === 'try' ? 'Туршилтын хичээл — ' + m.title : m.kind === 'exam' ? m.title : ztU7(m) + ' — ' + m.title; }   // site6a (ux_a 11), site7: id-аас
  function vocabInfo() {
    var s = lsGet('ztt:vocab'), w = s && s.w && typeof s.w === 'object' ? s.w : {}, d = vday(), a = 0, b = 0, due = 0;
    Object.keys(w).forEach(function (k) { var x = w[k] || {}; if (/-x$/.test(String(x.s || ''))) b++; else a++; if (x.due <= d) due++; });
    return { lesson: a, extra: b, due: due };
  }
  function mistakes() { try { return g.ZTTMistakes ? g.ZTTMistakes.list() : []; } catch (e) { return []; } }

  // ---------- 1. Миний шат ----------
  var LVN = { A1: 'Анхан шат (A1)', A2: 'Суурь шат (A2)', B1: 'Дунд шат (B1)', B2: 'Ахисан шат (B2)' };
  var BAND = { pre: 'A1 хүрээгүй', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2' };   // place.js BAND_MN, BETWEEN_MN
  var BETWEEN = { 'pre/A1': 'A1 түвшинд ойр', 'A1/A2': 'A1, A2 хоёрын хооронд', 'A2/B1': 'A2, B1 хоёрын хооронд', 'B1/B2': 'B1, B2 хоёрын хооронд' };
  function b1(r) {
    var lv = (r && r.level) || lsGet('ztt:level') || ''; if (lv === 'A2' && !(r && r.level)) lv = 'A1';   // core4: хуучин хөтчийн «A2» = Анхан
    var pl = lsGet('ztt:place2'), last = pl && pl.last && BAND[pl.last.band] ? pl.last : null;
    var kids = [line('p', 'mb.b1.stage', { s: LVN[lv] || LVN.A1 }, 'mb-count')];
    if (last) kids.push(line('p', 'mb.b1.place', { b: (pl.res && BETWEEN[pl.res.between]) || BAND[last.band], d: day(last.t) }));
    else kids.push(line('p', 'mb.b1.none', null, 'l2-mute'));
    kids.push(btn(last ? 'mb.b1.again' : 'mb.b1.go', 'place.html', false));
    return kids;
  }
  // ---------- 2. Хичээлийн ахиц (бүлэг бүрээр) ----------
  function b2(M, r) {
    var kids = [line('p', 'mb.b2.sum', { x: M.x, n: M.n, r: Math.max(0, M.n - M.x) }, 'mb-count'), bar(M.x * 100 / M.n, t('mb.b2.sum', { x: M.x, n: M.n, r: Math.max(0, M.n - M.x) }))];
    var units = [], by = {};
    M.order.forEach(function (id) { var m = M.L[id]; if (!m) return; var u = m.unit; if (!by[u]) { by[u] = { u: u, name: m.unitName || '', ids: [] }; units.push(by[u]); } by[u].ids.push(id); });
    var ul = el('ul', { 'class': 'cb-units' });
    units.forEach(function (x) {
      var d = x.ids.filter(M.complete).length, lab = (x.u === 0 ? 'Эхлэл' : x.u + '-р бүлэг') + (x.name && x.u !== 0 ? ': ' + x.name : '');
      ul.appendChild(el('li', { 'class': d === x.ids.length ? 'cb-full' : d ? 'cb-part' : '', 'data-ids': x.ids.join(' ') }, [   /* libs v1: status.js */el('span', { 'class': 'cb-un', text: lab }), el('b', { 'class': 'cb-uc', text: d + '/' + x.ids.length }), bar(d * 100 / x.ids.length, lab + ': ' + d + '/' + x.ids.length)]));
    });
    kids.push(ul);
    var hist = (r && r.lessons) || [];   // нэвтэрсэн: үзсэн хичээл огноотой (хуучин «Ахиц» картын жагсаалт)
    if (hist.length) kids.push(el('details', { 'class': 'mb-det' }, [el('summary', { text: 'Үзсэн хичээлүүд (' + hist.length + ')' }), el('ul', { 'class': 'mb-hist' }, hist.slice().reverse().map(function (x) {
      return el('li', {}, [el('a', { href: 'lesson2.html#' + x.id, text: lname(M.L[x.id]) || x.id }), el('span', { 'class': 'mb-st', text: day(x.t) })]);
    }))]));
    kids.push(btn('mb.b2.link', 'lesson2.html', false));
    return kids;
  }
  // ---------- 3. Даалгавар ----------
  function b3(M, r) {
    var sent = [], todo = [];
    M.order.forEach(function (id) { var m = M.L[id]; if (!m || !m.hasHw) return; if (M.hw[id]) sent.push(id); else if (M.done[id]) todo.push(id); });
    var kids = [];
    if (!sent.length && !todo.length) kids.push(line('p', 'mb.b3.none', null, 'l2-mute'));
    else {
      kids.push(line('p', 'mb.b3.sent', { n: sent.length }, 'mb-count'));
      if (sent.length) kids.push(el('ul', { 'class': 'mb-hist' }, sent.slice(-6).reverse().map(function (id) {
        var h = M.hw[id] || {}, sc = h.score != null ? h.score : h.result && h.result.score != null ? h.result.score : null;
        return el('li', {}, [el('a', { href: 'lesson2.html#' + id + '/hw', text: lname(M.L[id]) }), el('span', { 'class': 'mb-st', text: sc != null ? 'Оноо: ' + sc : h.status === 'checked' ? 'Шалгагдсан' : 'Илгээсэн' })]);
      })));
      kids.push(line('p', 'mb.b3.todo', { n: todo.length }, 'mb-count'));
      if (todo.length) kids.push(el('ul', { 'class': 'mb-hist' }, todo.slice(0, 6).map(function (id) { return el('li', {}, [el('a', { href: 'lesson2.html#' + id + '/hw', text: lname(M.L[id]) })]); })));
    }
    var tk = (r && r.talk) || [];
    if (tk.length) {
      kids.push(line('p', 'mb.b3.talk', { n: tk.length }));
      kids.push(el('ul', { 'class': 'mb-hist' }, tk.slice(0, 5).map(function (x) {
        return el('li', {}, [el('span', { text: (x.date || '') + ' · ' + (x.turns || 0) + ' ээлж' + (x.fixes ? ' · засвар ' + x.fixes : '') }), x.good ? el('span', { 'class': 'l2-mute', html: rich(x.good) }) : null]);
      })));
    }
    return kids;
  }
  // ---------- 4. Сорилын дүн ----------
  // v2_soril_talk: sgv — «Дүрмийн сорил»: шат бүрийн шилдэг дүн (soril.js-ийн ztt:sgv:me, нэвтэрсэн бол серверээс шинэчилнэ: action 'soril2' op 'me')
  var T4 = {"mb.b4.gv": "Дүрмийн сорил · {s}: шилдэг дүн {p}%", "mb.b4.gvnone": "Дүрмийн сорил хараахан өгөөгүй байна."};
  function sgvRows(box, m) {
    box.innerHTML = ''; var st = ((m && m.stages) || []).filter(function (s) { return s && s.attempts; }), p = (m && m.pass) || 80;
    if (!st.length) { box.appendChild(el('li', { 'class': 'l2-mute', 'data-zb': 'mb.b4.gvnone', text: T4['mb.b4.gvnone'] })); return; }
    st.forEach(function (s) { var b = s.best == null ? 0 : s.best, ok = b >= p;
      var li = el('li', { 'class': ok ? 'zs-done' : 'zs-warn', 'data-sgv': s.id }, [el('span', { 'data-zb': 'mb.b4.gv', 'data-zbt': T4['mb.b4.gv'], text: T4['mb.b4.gv'].replace('{s}', s.name).replace('{p}', b) }), bar(b, b + '%')]);
      if (g.ZTTStatus && g.ZTTStatus.badge) li.insertAdjacentHTML('beforeend', g.ZTTStatus.badge(ok ? 'done' : 'warn', ok ? '' : p + '%-иас доош'));
      box.appendChild(li); });
  }
  function sgvBox() {
    var box = el('ul', { 'class': 'mb-hist mb-chart', id: 'mb-sgv' }); sgvRows(box, lsGet('ztt:sgv:me'));
    var C = g.ZTT_CONFIG || {}, tk = lsGet('ztt:token');
    if (C.API_URL && typeof tk === 'string' && g.fetch) fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ action: 'soril2', op: 'me', token: tk }) }).then(function (r) { return r.json(); }).then(function (m) {
      if (!m || !m.ok) return; var c = { t: Date.now(), pass: m.pass, stages: (m.stages || []).map(function (s) { return { id: s.id, name: s.name, range: s.range, best: s.best, attempts: s.attempts, passed: s.passed, open: s.open }; }) };
      try { g.localStorage.setItem('ztt:sgv:me', JSON.stringify(c)); } catch (e) {} sgvRows(box, c);
    }, function () {});
    return box;
  }
  function sorNo(v) { return String(v || '').replace(/^[ab][12]\.v0?/i, ''); }
  function b4(r) {
    var kids = [];
    kids.push(sgvBox());   // v2_soril_talk: «Дүрмийн сорил» шат бүрээр (эхэнд)
    if (!r) kids.push(line('p', 'mb.b4.login', null, 'l2-mute'));
    else {
      var best = {}, ord = [];
      (r.soril || []).forEach(function (x) { if (!x || !x.v) return; if (!(x.v in best)) ord.push(x.v); if (!(x.v in best) || x.ov > best[x.v]) best[x.v] = x.ov; });
      if (!ord.length) kids.push(line('p', 'mb.b4.none', null, 'l2-mute'));
      else kids.push(el('ul', { 'class': 'mb-hist mb-chart' }, ord.map(function (v) {
        return el('li', {}, [line('span', 'mb.b4.best', { v: sorNo(v), ov: best[v] }), bar(best[v], best[v] + '%')]);
      })));
      (r.certs || []).forEach(function (c) { kids.push(el('p', {}, [el('a', { href: 'check.html?id=' + encodeURIComponent(c.id), 'data-zb': 'mb.b4.cert', 'data-zbt': t('mb.b4.cert'), text: t('mb.b4.cert', { id: c.id }) })])); });
    }
    var wk = ((lsGet('ztt:l2:prog') || {}).tests || []).filter(function (x) { return x && x.ov != null && !x.part; });   // «7 хоногийн сорил» (хичээлийн хуудасны хуучин ахицын харагдацаас)
    if (wk.length) kids.push(el('ul', { 'class': 'mb-hist' }, wk.slice(-6).reverse().map(function (x) { return el('li', {}, [line('span', 'mb.b4.week', { d: day(x.t) || '', ov: x.ov })]); })));
    kids.push(btn('mb.b4.go', 'soril.html' + (r && r.level ? '#?lvl=' + r.level : ''), false));
    return kids;
  }
  // ---------- 5. Давтах зүйл (нэг алдааны жагсаалт) ----------
  function b5(s) {
    var top = mistakes().slice(0, 5), kids = [];
    if (!top.length) { kids.push(line('p', 'mb.b5.none', null, 'l2-mute')); return kids; }
    kids.push(line('p', 'mb.b5.p'));
    kids.push(el('ol', { 'class': 'cb-mist' }, top.map(function (it) {
      var soril = /^s:/.test(it.id);
      return el('li', {}, [el('b', { lang: 'en', text: it.en }), soril ? el('span', { 'class': 'l2-mute', text: ' — ' + t('mb.b5.soril') }) : it.mn ? el('span', { text: ' — ' + it.mn }) : null,
        el('span', { 'class': 'mb-st', text: t('mb.b5.times', { n: it.count }) })]);
    })));
    kids.push(el('button', { type: 'button', 'class': 'mb-btn', id: 'cb-drill-go', 'data-zb': 'mb.b5.btn', text: t('mb.b5.btn'), on: { click: function () { drill(s, top); } } }));
    return kids;
  }
  function drill(s, items) {
    var i = 0, box = el('div', { 'class': 'cb-drill', role: 'group', 'aria-live': 'polite' }), words = items.filter(function (x) { return !/^s:/.test(x.id); }), hasS = words.length < items.length;
    function say(txt) { try { if (g.speechSynthesis) { var u = new g.SpeechSynthesisUtterance(txt); u.lang = 'en-GB'; u.rate = 0.85; g.speechSynthesis.cancel(); g.speechSynthesis.speak(u); } } catch (e) {} }
    function show() {
      box.innerHTML = '';
      if (i >= words.length) {
        box.appendChild(line('p', 'mb.b5.done', null, 'l2-good'));
        if (hasS) box.appendChild(el('p', {}, [el('a', { href: 'soril.html', 'data-zb': 'mb.b5.sorilgo', text: t('mb.b5.sorilgo') })]));
        fill(s, b5(s)); s.appendChild(box); return;
      }
      var it = words[i], ans = el('p', { 'class': 'cb-ans', lang: 'en', hidden: 'hidden' }, [el('b', { text: it.en })]);
      box.appendChild(el('p', { 'class': 'l2-mute', text: (i + 1) + ' / ' + words.length }));
      box.appendChild(el('p', { 'class': 'cb-q', text: it.mn || it.en }));
      box.appendChild(ans);
      var row = el('div', { 'class': 'mb-row' });
      var show1 = el('button', { type: 'button', 'class': 'mb-btn mb-pri', 'data-zb': 'mb.b5.show', text: t('mb.b5.show'), on: { click: function () {
        ans.hidden = false; say(it.en); row.removeChild(show1);
        row.appendChild(el('button', { type: 'button', 'class': 'mb-btn mb-pri', 'data-zb': 'mb.b5.knew', text: t('mb.b5.knew'), on: { click: function () { try { g.ZTTMistakes.ok(it); } catch (e) {} i++; show(); } } }));
        row.appendChild(el('button', { type: 'button', 'class': 'mb-btn', 'data-zb': 'mb.b5.again', text: t('mb.b5.again'), on: { click: function () { i++; show(); } } }));
        try { row.firstChild.focus(); } catch (e) {}
      } } });
      row.appendChild(show1); box.appendChild(row);
      try { show1.focus(); } catch (e) {}
    }
    var go = s.querySelector('#cb-drill-go'); if (go) go.parentNode.removeChild(go);
    s.appendChild(box); show();
  }
  // ---------- 6. Дараагийн алхам (ганц зөвлөмж, хуудасны ганц үндсэн товч) ----------
  function b6(M, r, V, s5) {
    var mk = mistakes(), a = null, todo = null, i;
    for (i = 0; i < M.order.length && !todo; i++) { var m0 = M.L[M.order[i]]; if (m0 && m0.hasHw && M.done[m0.id] && !M.hw[m0.id]) todo = m0; }
    var sorU = 0;
    if (r && r.soril) {
      var took = {}; (r.soril || []).forEach(function (x) { if (x && x.v) took[Number(sorNo(x.v))] = 1; });
      for (var u = 1; u <= 12 && !sorU; u++) {
        var ids = M.order.filter(function (id) { return M.L[id] && M.L[id].unit === u && M.L[id].kind !== 'review'; });
        if (ids.length && ids.every(M.complete) && !took[u]) sorU = u;
      }
    }
    var next = null; for (i = 0; i < M.order.length && !next; i++) if (!M.complete(M.order[i])) next = M.L[M.order[i]];
    var anyDone = Object.keys(M.done).length > 0;
    if (todo) a = ['mb.b6.hw', { l: lname(todo) + (/[.?!…]$/.test(todo.title || '') ? '' : '.') }, 'lesson2.html#' + todo.id + '/hw'];   // site7
    else if (sorU) a = ['mb.b6.soril', { u: sorU }, 'soril.html' + (r.level ? '#?lvl=' + r.level : '')];
    else if (V.due) a = ['mb.b6.vocab', { n: V.due }, 'learn.html#vocab-review'];
    else if (mk.length >= 3) a = ['mb.b6.mist', { n: mk.length }, null];
    else if (!M.paid && !M.done[M.tryId]) a = ['mb.b6.try', null, 'lesson2.html#' + M.tryId];
    else if (next && (M.paid || anyDone)) a = ['mb.b6.next', { l: ux6Name(next) + (/[.?!…]$/.test(next.title || '') ? '' : '.') }, 'lesson2.html#' + next.id];   // site7
    else if (!next && M.order.length) a = ['mb.b6.allok', null, 'learn.html#vocab'];
    else a = ['mb.b6.try', null, 'lesson2.html#' + M.tryId];
    var kids = [line('p', a[0], a[1], 'cb-next')];
    if (a[2]) kids.push(el('a', { 'class': 'mb-btn mb-pri', href: a[2], 'data-zb': 'mb.b6.go', id: 'cb-next-go', text: t('mb.b6.go') }));
    else kids.push(el('button', { type: 'button', 'class': 'mb-btn mb-pri', id: 'cb-next-go', 'data-zb': 'mb.b6.go', text: t('mb.b6.go'), on: { click: function () { drill(s5, mk.slice(0, 5)); try { s5.scrollIntoView({ block: 'start' }); } catch (e) {} } } }));
    return kids;
  }
  // ---------- 7. Үгийн сан ----------
  function b7(V) {
    return [line('p', 'mb.b7.lesson', { n: V.lesson }, 'mb-count'), line('p', 'mb.b7.extra', { n: V.extra }, 'mb-count'), line('p', 'mb.b7.due', { n: V.due }), btn('mb.b7.go', 'learn.html#vocab', false)].concat(g.ZTTLibs && g.ZTTLibs.lines ? g.ZTTLibs.lines() : []);   // libs v1: Дүрмийн сан, Уншлагын сан, Сонсох сан
  }

  function blocks(r, acct) {
    var S = []; for (var n = 1; n <= 8; n++) S.push(section(n, [el('p', { 'class': 'l2-mute', text: 'Ачаалж байна…' })]));
    function draw() {
      var M = model(r), V = vocabInfo(); g.ZTTCorner.last = { x: M.x, n: M.n };   // audit #1: mbux дугуй ижил тоо
      fill(S[0], b1(r)); fill(S[1], b2(M, r)); fill(S[2], b3(M, r)); fill(S[3], b4(r)); fill(S[4], b5(S[4]));
      fill(S[5], b6(M, r, V, S[4])); fill(S[6], b7(V));
      var prog = doc.getElementById('mb-prog'); if (prog) S[1].appendChild(prog);
    }
    fill(S[7], (acct || []).filter(Boolean));
    var sale = doc.getElementById('mb-sale'); if (sale) S[7].appendChild(sale);
    if (IX) draw(); else index().then(draw);
    return S;
  }
  g.ZTTCorner = { blocks: blocks, t: t, version: '1' };
})(window);
