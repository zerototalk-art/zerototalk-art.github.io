/* Zero to Talk — сангийн 3 булан (эзэн 2026-12-12 21:29): Дүрмийн сан (grammar.html), Унших хэсэг (reading.html), Сонсох хэсэг (listening.html).
   Хичээлтэй холбоогүй нэмэлт материал. Агуулга: libs/grammar.json, libs/reading.json, libs/listening.json (review/libs_patch.py хэвийн болгож бичнэ).
   Файл байхгүй, хоосон бол «Одоогоор хоосон». Эрх: гишүүнчлэлд багтана — төлбөр нээгдсэн үед (ZTTMember.active) эрхгүй хүнд жагсаалт бүрийн эхний 2 нь үнэгүй,
   бусад нь «Эрх авбал нээгдэнэ» (төлбөр нээгдэхээс өмнө бүгд нээлттэй — бусад хэсгийн журам). Шалгах асуултын алдаа ztt_mistakes_v1 (mistakes.js) руу.
   Ахиц: localStorage ztt_libs_v1 = {v:1, g:{id:{s:ts, q:{i:1|0}}}, r:{…}, l:{…}} — «Миний булан» 7-р хэсэгт ZTTLibs.lines(). ES5 (iOS 14). */
(function (g) {
  'use strict';
  var TX = {"lib.card.grammar.n": "Дүрмийн сан", "lib.card.grammar.l": "Гол дүрмүүд зурагтай, монгол тайлбартай. Жишээ, анхаарах зүйл, шалгах 3 асуулттай.", "lib.card.reading.n": "Унших", "lib.card.reading.l": "Түвшиндээ тохирсон нэмэлт бичвэр. Мэдэхгүй үгээ дарж утгыг нь харна.", "lib.card.listening.n": "Сонсох", "lib.card.listening.l": "Хадмал орчуулгатай богино бичлэг, видео, дуу. Сонсоод ойлгосноо шалгана.", "lib.g.h": "Дүрмийн сан", "lib.g.about": "Гол дүрмүүдийг зураг, жишээгээр монголоор тайлбарласан. Хичээлээс үл хамааран хүссэн үедээ үзнэ.", "lib.r.h": "Унших", "lib.r.about": "Түвшиндээ тохирсон нэмэлт унших бичвэр. Хичээлээс үл хамааран хүссэн үедээ уншина.", "lib.l.h": "Сонсох", "lib.l.about": "Хадмал орчуулгатай богино бичлэг, видео, дуу. Хичээлээс үл хамааран хүссэн үедээ сонсоно.", "lib.soon": "Одоогоор хоосон", "lib.soonP": "Энэ хэсэгт одоогоор агуулга алга.", "lib.lock": "Эрх авбал нээгдэнэ", "lib.lockGo": "Эрх авах", "lib.freeN": "Эрхгүй бол шат бүрийн эхний 2 нь үргэлж үнэгүй. 🔒 тэмдэгтэйг эрх авбал нээгдэнэ.", "lib.open": "Үзэх", "lib.loading": "Ачаалж байна…", "lib.check": "Шалгах асуулт", "lib.right": "Зөв!", "lib.wrong": "Буруу. Зөв хариулт: {a}", "lib.score": "Дүн: {r}/{n} зөв", "lib.again": "Дахин хариулах", "lib.g.back": "Бүх дүрэм", "lib.g.explain": "Тайлбар", "lib.g.table": "Бүтэц", "lib.g.ex": "Жишээ", "lib.g.watch": "Анхаар", "lib.r.back": "Бүх бичвэр", "lib.r.hint": "Тодруулсан үгийг дарж утгыг нь хараарай.", "lib.r.gloss": "Үгийн тайлбар", "lib.r.lv.A1": "Анхан шат", "lib.r.lv.A2": "Суурь шат", "lib.r.lv.B1": "Дунд шат", "lib.r.lv.B2": "Ахисан шат", "lib.l.back": "Бүх бичлэг", "lib.l.recs": "Бичлэгүүд", "lib.l.vh": "Нэмэлт видео (YouTube)", "lib.l.vp": "«Америкийн дуу хоолой», «Би Би Си»-гийн англи хэлний сургалтын видео. Англи хадмалыг асааж үзээрэй.", "lib.l.videos": "Видео, дуу", "lib.l.en": "Англи хадмал", "lib.l.mn": "Монгол орчуулга", "lib.l.play": "Сонсох", "lib.l.pause": "Зогсоох", "lib.l.noaudio": "Энэ бичвэрт дуу бичлэг алга. Бичвэрийг нь уншиж болно.", "lib.l.yt": "Видео YouTube сайтаас тоглогдоно.", "lib.mb.g": "Дүрмийн сан: {n} дүрэм үзсэн, шалгах асуултад {r}/{q} зөв", "lib.mb.r": "Унших хэсэг: {n} бичвэр уншсан, асуултад {r}/{q} зөв", "lib.mb.l": "Сонсох хэсэг: {n} бичлэг сонссон, асуултад {r}/{q} зөв", "lib.r.tr": "Орчуулга", "lib.r.nomean": "Энэ үгийн утга толь бичигт алга.", "lib.l.ipa": "Авиа, дуудлага", "lib.l.ipaP": "Англи хэлний авиа бүрийг жишээ үгтэй нь. Дуутай үгийг дарж сонсоорой.", "lib.l.say": "Сонсох: {w}", "mp.x.h": "Мөн өнөөдөр", "mp.x.vocab": "Үгийн сан: өнөөдөр давтах {n} үг байна.", "mp.x.vocabB": "Үг давтах", "mp.x.mist": "Хамгийн их алдсан зүйл: {w}. Дахин давтаарай.", "mp.x.mistB": "Давтах зүйл рүү", "mp.x.gram": "Дүрмийн сангаас нэг дүрэм үзээд шалгах 3 асуултад хариулаарай.", "mp.x.gramB": "Дүрмийн сан", "mp.x.lis": "Сонсох хэсгээс нэг бичлэг сонсоод асуултад хариулаарай.", "mp.x.lisB": "Сонсох", "lib.r.sum": "Товч агуулга (монголоор)", "st.done": "Дууссан", "st.todo": "Үзээгүй", "st.warn": "Давтах", "st.legendL": "Төлөвийн тайлбар", "st.why.hw": "Гэрийн даалгавар илгээгээгүй", "st.why.low": "Дүн 50%-иас доош", "st.why.mist": "Алдаа олон", "st.why.exam": "Шалгалтад тэнцээгүй", "st.why.due": "Давтах хугацаа нь өнгөрсөн үг бий", "st.why.unfin": "Дуусгаагүй", "st.why.soril": "80%-иас доош", "st.why.quiz": "Алдсан асуулттай", "how.h": "Хэрхэн ашиглах вэ?", "how.1": "Google бүртгэлээрээ нэвтэрнэ. Тусдаа бүртгүүлэх шаардлагагүй. Туршилтын хичээл, түвшин тогтоох сорилд нэвтрэх ч шаардлагагүй.", "how.more": "Дэлгэрэнгүй", "how.2": "Түвшин тогтоох сорил өгч, аль шатнаас эхлэхээ мэдээрэй.", "how.3": "Туршилтын хичээлийг үнэгүй үзэж, сургалт ямар байдгийг хараарай.", "how.4": "Өдөр бүр нэг хичээл үзээрэй. Гэрийн даалгавар заавал биш, гэхдээ хийж илгээвэл хиймэл оюун алдааг тань засаж тайлбарлана.", "how.5": "Үгийн сан, тоглоомоор давтаж, Дүрмийн сан, Унших хэсэг, Сонсох хэсгээр нэмж суралцаарай.", "how.6": "Хиймэл оюунтай англиар ярилцаж дадлага хийгээрэй.", "how.7": "Миний буланд ахицаа хараад, «Анхаарах» гэж тэмдэглэсэн зүйлээ давтаарай.", "reg.h": "Хэрхэн бүртгүүлэх вэ?", "reg.1": "Тусдаа бүртгэл үүсгэх шаардлагагүй. Танд Google бүртгэл (Gmail хаяг) л хэрэгтэй.", "reg.2": "Цэснээс «Миний булан» хэсгийг нээгээд Google-ээр нэвтрэх товчийг дарж, Gmail хаягаа сонгоно. Анх нэвтрэхэд таны бүртгэл өөрөө үүснэ.", "reg.3": "Фэйсбүүк, Инстаграм, Мессенжер дотроос нээсэн бол эхлээд ⋯ товчийг дараад «Гадны хөтчөөр нээх» гэснийг сонгоорой. Эс бөгөөс Google-ээр нэвтэрч чадахгүй.", "reg.4": "Нэвтэрсний дараа хичээлийн ахиц тань бүртгэлд хадгалагдаж, утас, компьютер аль алинаас үргэлжилнэ.", "reg.5e": "Эрх авах: төлбөрийн хэсэг удахгүй нээгдэнэ. Нээгдмэгц «Эрх авах — 39 900₮» товчийг дарахад захиалгын код, төлөх дүн гарна.", "reg.5l": "Эрх авах: «Эрх авах — 39 900₮» товчийг дарахад захиалгын код, төлөх дүн гарна. Дансанд шилжүүлэхэд бид ихэвчлэн 1 цагийн дотор шалгаж баталгаажуулна (орой 22:00-аас хойш шилжүүлсэн бол маргааш өглөө).", "reg.6": "Бэлгийн код байвал «Миний булан» дахь «Бэлгийн код байна уу?» хэсэгт кодоо бичээд «Ашиглах» товчийг дарна. Насан туршийн эрх тань шууд нээгдэнэ.", "lib.a2soonP": "Суурь шатны дүрэм, бичвэр, бичлэг Суурь шатны хичээлтэй хамт нээгдэнэ. Одоогоор Анхан шатны агуулгаар суралцаарай.", "lib.a2own": "Эзэмшигчийн горим: Суурь шатны агуулга танд нээлттэй.", "lib.lvL": "Шат сонгох", "lib.b1soonP": "Дунд шатны дүрэм, бичвэр, бичлэг Дунд шатны хичээлтэй хамт нээгдэнэ. Одоогоор өмнөх шатны агуулгаар суралцаарай.", "lib.b1own": "Эзэмшигчийн горим: Дунд шатны агуулга танд нээлттэй.", "lib.b2own": "Эзэмшигчийн горим: Ахисан шатны агуулга танд нээлттэй. Ахисан шат нээгдэх хүртэл бусад суралцагчдад энэ таб харагдахгүй."};
  var VER = '05b1e1d0';
  var doc = g.document, KP = 'ztt_libs_v1', FREE = 2;
  var NAME = { g: 'grammar', r: 'reading', l: 'listening' }, PAGE = { g: 'grammar.html', r: 'reading.html', l: 'listening.html' };
  var LV = ['A1', 'A2', 'B1', 'B2'];
  function t(id, v) {
    var s = TX[id] != null ? String(TX[id]) : id;
    return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? String(v[k]) : m; }) : s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rich(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  function el(tag, a, kids) {
    var e = doc.createElement(tag);
    Object.keys(a || {}).forEach(function (k) {
      if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k];
      else if (k === 'on') Object.keys(a.on).forEach(function (ev) { e.addEventListener(ev, a.on[ev]); });
      else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k] === true ? '' : a[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return e;
  }
  function zb(tag, id, cls, v) { var a = { 'data-zb': id, html: rich(t(id, v)) }; if (cls) a['class'] = cls; if (v) a['data-zbt'] = t(id); return el(tag, a); }

  /* ---------- ахиц ---------- */
  function lsGet() { try { var v = JSON.parse(g.localStorage.getItem(KP) || 'null'); if (v && v.v === 1) return v; } catch (e) {} return { v: 1, g: {}, r: {}, l: {} }; }
  function lsPut(d) { try { g.localStorage.setItem(KP, JSON.stringify(d)); } catch (e) {} }
  function rec(kind, id) { var d = lsGet(); d[kind] = d[kind] || {}; var it = d[kind][id] = d[kind][id] || { q: {} }; return { d: d, it: it }; }
  function seen(kind, id) { var x = rec(kind, id); x.it.s = Date.now(); lsPut(x.d); }
  function answered(kind, id, qi, ok) { var x = rec(kind, id); x.it.q = x.it.q || {}; x.it.q[qi] = ok ? 1 : 0; lsPut(x.d); }
  function stats(kind) {
    var d = lsGet()[kind] || {}, n = 0, r = 0, q = 0;
    Object.keys(d).forEach(function (k) { var it = d[k] || {}; if (it.s) n++; Object.keys(it.q || {}).forEach(function (i) { q++; if (it.q[i]) r++; }); });
    return { n: n, r: r, q: q };
  }
  function lines() {
    return ['g', 'r', 'l'].map(function (k) {
      var p = el('p', { 'class': 'zl-mbl' });
      p.appendChild(el('a', { href: PAGE[k], 'data-zb': 'lib.mb.' + k, 'data-zbt': t('lib.mb.' + k), text: t('lib.mb.' + k, stats(k)) }));
      return p;
    });
  }

  /* ---------- эрх ---------- */
  function M() { return g.ZTTMember || null; }
  function gated() { var m = M(); if (!m || !m.active) return false; try { return !(m.isMember && m.isMember()); } catch (e) { return true; } }
  function locked(i) { return gated() && i >= FREE; }
  /* a2 libs (S-LIB 2026-12-13): Суурь шатны (A2) агуулга — Хичээлүүдийн журмаар: lessons2/a2_index.json "open": true эсвэл эзэмшигч
     (засах горим ztt_edit, zerototalk@gmail.com) үед л нээлттэй; бусад үед A2 шат хаалттай. Шат бүр тусдаа таб (#lv=A1 / #lv=A2). */
  var A2OPEN = false;
  function a2Owner() {
    try { if (g.localStorage.getItem('ztt_edit')) return true; var me = JSON.parse(g.localStorage.getItem('ztt:me') || 'null'); if (me && String(me.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {}
    try { var pv = JSON.parse(g.localStorage.getItem('ztt:l2:prog') || 'null'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('a2_u20_9') >= 0) return true; } catch (e) {}   /* owner_lv v1: серверийн эзэмшигчийн тэмдэг (lesson2.js-тэй ижил) */
    return false;
  }
  /* b1_libs v1: Дунд шат — b1_index.json open эсвэл эзэмшигч (Суурь шатны эзэмшигч, серверийн b1_u20_9 тэмдэг) */
  var B1OPEN = false;
  function b1Owner() {
    if (a2Owner()) return true;
    try { var pv = JSON.parse(g.localStorage.getItem('ztt:l2:prog') || 'null'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('b1_u20_9') >= 0) return true; } catch (e) {}
    return false;
  }
  /* b2_libs v1: Ахисан шат — b2_index.json open эсвэл эзэмшигч (a2Owner, серверийн b2_u20_9 тэмдэг). Хаалттай үед B2 огт харагдахгүй. */
  var B2OPEN = false;
  function b2Owner() {
    if (a2Owner()) return true;
    try { var pv = JSON.parse(g.localStorage.getItem('ztt:l2:prog') || 'null'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('b2_u20_9') >= 0) return true; } catch (e) {}
    return false;
  }
  function lvOpen(lv) { return lv === 'A2' ? (A2OPEN || a2Owner()) : lv === 'B1' ? (B1OPEN || b1Owner()) : lv === 'B2' ? (B2OPEN || b2Owner()) : true; }
  function lvShown(it) { return (it.level || 'A1') !== 'B2' || lvOpen('B2'); }   // b2_libs v1
  function lvSoon(lv) { return lv === 'B1' ? 'lib.b1soonP' : 'lib.a2soonP'; }
  function lvOf(it) { return it.level || 'A1'; }
  function idxIn(items, it) { return items.filter(function (x) { return lvOf(x) === lvOf(it); }).indexOf(it); }
  function lockBox() {
    return el('p', { 'class': 'zl-lock' }, [el('span', { 'aria-hidden': 'true', text: '🔒 ' }), el('span', { 'data-zb': 'lib.lock', text: t('lib.lock') }), ' · ',
      el('a', { href: 'index.html?pay=les#une', 'data-zb': 'lib.lockGo', text: t('lib.lockGo') })]);
  }
  function soon(msg) {
    return el('div', { 'class': 'l2-card zl-soon' }, [el('span', { 'class': 'ol-soonb', 'data-zb': 'lib.soon', text: t('lib.soon') }),
      el('p', { 'data-zb': msg || 'lib.soonP', html: rich(t(msg || 'lib.soonP')) })]);
  }

  /* ---------- шалгах асуулт ---------- */
  function mistakeOf(kind, item, qi, q) {
    var ans = q.opts[q.a] || '', en = ans, mn = q.mn || q.q;
    if (/_{2,}|…/.test(q.q)) { en = q.q.replace(/_{2,}|…/, ans); mn = q.mn || q.inst || ''; }
    en = String(en).replace(/\*\*/g, ''); mn = String(mn).replace(/\*\*/g, '');
    return { id: 'lib:' + kind + ':' + item.id + ':' + qi, en: en, mn: mn, source: NAME[kind], lessonId: '' };
  }
  function quiz(kind, item) {
    var qs = (item.check || []).filter(function (q) { return q && q.q && q.opts && q.opts.length > 1 && q.a >= 0 && q.a < q.opts.length; });
    if (!qs.length) return null;
    var box = el('section', { 'class': 'l2-card zl-quiz', 'aria-labelledby': 'zl-qh' });
    function draw() {
      box.innerHTML = '';
      box.appendChild(el('h3', { id: 'zl-qh', 'data-zb': 'lib.check', text: t('lib.check') }));
      if (NOUN[kind]) box.appendChild(el('p', { 'class': 'zl-qnote', text: qs.length + ' асуултад хариулбал энэ ' + NOUN[kind][0] + ' «Дууссан» болно.' }));   // site6b
      var right = 0, done = 0, score = el('p', { 'class': 'zl-score', role: 'status', 'aria-live': 'polite' });
      qs.forEach(function (q, qi) {
        var fs = el('fieldset', { 'class': 'zl-q' }, [el('legend', { lang: /[А-Яа-яӨөҮүЁё]/.test(q.q) ? 'mn' : 'en', html: rich((qi + 1) + '. ' + q.q) }),
          q.inst ? el('p', { 'class': 'zl-qmn', html: rich(q.inst) }) : null, q.mn && q.mn !== q.q ? el('p', { 'class': 'zl-qmn', html: rich(q.mn) }) : null]);
        var fb = el('p', { 'class': 'zl-fb', role: 'status' });
        var row = el('div', { 'class': 'zl-opts' });
        q.opts.forEach(function (o, oi) {
          row.appendChild(el('button', { type: 'button', 'class': 'zl-opt', lang: 'en', text: o, on: { click: function () {
            var ok = oi === q.a, bs = row.querySelectorAll('button');
            for (var i = 0; i < bs.length; i++) { bs[i].disabled = true; if (i === q.a) bs[i].className += ' zl-ok'; }
            if (!ok) this.className += ' zl-bad';
            fb.className = 'zl-fb ' + (ok ? 'zl-fok' : 'zl-fbad');
            fb.innerHTML = rich(ok ? t('lib.right') : t('lib.wrong', { a: q.opts[q.a] })) + (q.why ? ' ' + rich(q.why) : '');
            answered(kind, item.id, qi, ok);
            var mk = mistakeOf(kind, item, qi, q);
            try { if (g.ZTTMistakes) { if (ok) g.ZTTMistakes.ok(mk); else g.ZTTMistakes.add(mk); } } catch (e) {}
            done++; if (ok) right++;
            if (done === qs.length) {
              score.textContent = t('lib.score', { r: right, n: qs.length });
              box.appendChild(el('button', { type: 'button', 'class': 'zl-again', 'data-zb': 'lib.again', text: t('lib.again'), on: { click: draw } }));
            }
          } } }));
        });
        fs.appendChild(row); fs.appendChild(fb); box.appendChild(fs);
      });
      box.appendChild(score);
    }
    draw();
    return box;
  }

  /* ---------- нийтлэг ---------- */
  var DATA = null, APP = null, KIND = '';
  function load() {
    var ix = g.fetch ? fetch('lessons2/a2_index.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { A2OPEN = !!(x && x.open === true); }, function () {}) : Promise.resolve();
    var ix2 = g.fetch ? fetch('lessons2/b2_index.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { B2OPEN = !!(x && x.open === true); }, function () {}) : Promise.resolve();   // b2_libs v1
    var ix1 = g.fetch ? fetch('lessons2/b1_index.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { B1OPEN = !!(x && x.open === true); }, function () {}) : Promise.resolve();   // b1_libs v1
    return Promise.all([(g.fetch ? fetch('libs/' + NAME[KIND] + '.json?v=' + VER).then(function (r) { if (!r.ok) throw 0; return r.json(); }) : Promise.reject())
      .then(function (d) { return d && typeof d === 'object' ? d : {}; }, function () { return {}; }), ix, ix1, ix2]).then(function (a) { return a[0]; });
  }
  function lvTabs(items, label, body) {   // a2 libs: шатны таб (A1 / A2 …) — зөвхөн 2+ шат байвал; body(list, panel) жагсаалтыг зурна
    var have = {}, lvs = [];
    items.forEach(function (it) { var l = lvOf(it); if (!have[l]) { have[l] = 1; lvs.push(l); } });
    var wrap = el('div', {});
    if (lvs.length < 2) { body(items, wrap); return wrap; }
    var cur = hashArg('lv'); if (lvs.indexOf(cur) < 0) cur = lvs[0];
    var tl = el('div', { 'class': 'zl-tabs', role: 'tablist', 'aria-label': label });
    lvs.forEach(function (l) {
      var on = l === cur;
      tl.appendChild(el('a', { role: 'tab', id: 'zl-tab-' + l, href: '#lv=' + l, 'aria-selected': on ? 'true' : 'false', 'aria-controls': 'zl-panel', 'class': 'zl-tab' + (on ? ' zl-on' : ''),
        html: '<span data-zb="lib.r.lv.' + l + '">' + esc(t('lib.r.lv.' + l)) + '</span> (' + esc(l) + ')' + (lvOpen(l) ? '' : ' <span class="zl-tsoon" data-zb="lib.soon">' + esc(t('lib.soon')) + '</span>') }));
    });
    wrap.appendChild(tl);
    var panel = el('div', { id: 'zl-panel', role: 'tabpanel', 'aria-labelledby': 'zl-tab-' + cur });
    if (!lvOpen(cur)) panel.appendChild(soon(lvSoon(cur)));
    else {
      if (cur === 'A2' && !A2OPEN) panel.appendChild(el('p', { 'class': 'l2-note zl-a2own', 'data-zb': 'lib.a2own', text: t('lib.a2own') }));
      if (cur === 'B1' && !B1OPEN) panel.appendChild(el('p', { 'class': 'l2-note zl-a2own', 'data-zb': 'lib.b1own', text: t('lib.b1own') }));   // b1_libs v1
      if (cur === 'B2' && !B2OPEN) panel.appendChild(el('p', { 'class': 'l2-note zl-a2own', 'data-zb': 'lib.b2own', text: t('lib.b2own') }));   // b2_libs v1
      body(items.filter(function (it) { return lvOf(it) === cur; }), panel);
    }
    wrap.appendChild(panel);
    return wrap;
  }
  function hashArg(k) { var m = new RegExp('[#&]' + k + '=([^&]+)').exec(g.location.hash || ''); return m ? decodeURIComponent(m[1]) : ''; }
  function back(id, href) { return el('p', { 'class': 'zl-backp' }, [el('a', { 'class': 'zl-back', href: href, html: '<span aria-hidden="true" class="zl-arr">←</span>' + esc(t(id)), 'data-zb': id })]); }
  function lvName(lv) { return TX['lib.r.lv.' + lv] ? t('lib.r.lv.' + lv) + ' (' + lv + ')' : lv; }   // site6b
  function nQ(it) { return ((it && it.check) || []).filter(function (q) { return q && q.q && q.opts && q.opts.length > 1 && q.a >= 0 && q.a < q.opts.length; }).length; }
  function st1(kind, id, it) {   // site6b ✓ Дууссан = бүх шалгах асуултад хариулсан, ! Давтах = алдсан асуулттай, эхлээгүй = шошгогүй
    var d = (lsGet()[kind] || {})[id]; if (!d || !d.s) return 'todo';
    var q = d.q || {}; if (Object.keys(q).some(function (k) { return !q[k]; })) return 'warn';
    var n = it ? nQ(it) : 0; return n && Object.keys(q).length < n ? 'todo' : 'done';
  }
  function badge(s) {
    var lab = s === 'done' ? ['✓', 'st.done'] : s === 'warn' ? ['!', 'st.warn'] : ['○', 'st.todo'];
    return el('span', { 'class': 'zs-b zs-' + s, html: '<span aria-hidden="true">' + lab[0] + '</span> ' + esc(t(lab[1])) + (s === 'warn' ? '<span class="zs-why"> · ' + esc(t('st.why.quiz')) + '</span>' : '') });
  }
  function legend() { return el('p', { 'class': 'zs-legend', 'aria-label': t('st.legendL') }, [badge('done'), badge('todo'), el('span', { 'class': 'zs-b zs-warn', html: '<span aria-hidden="true">!</span> ' + esc(t('st.warn')) })]); }
  function itemCard(kind, it, i, href, sub) {
    var lk = locked(i), soonIt = !!it.soon, s = st1(kind, it.id, it);   // site6b түгжээтэйд зөвхөн 🔒 (дарахад тайлбар)
    var kids = [el('h3', { html: (lk && !soonIt ? '<span class="zl-lk" aria-hidden="true">🔒</span> ' : '') + rich(it.title) }), sub ? el('p', { 'class': 'zl-sub', text: sub }) : null];
    if (soonIt) kids.push(el('span', { 'class': 'ol-soonb', 'data-zb': 'lib.soon', text: t('lib.soon') }));
    else if (lk) { /* site6b: 🔒 гарчгийн хажууд */ }
    else if (s !== 'todo') kids.push(badge(s));
    var cls = 'zl-item' + (lk ? ' zl-locked' : '') + (soonIt ? ' zl-isoon' : ' zs-' + s) + (s !== 'todo' ? ' zl-seen' : '');
    if (lk || soonIt) return lockTap(el('div', { 'class': cls, 'data-id': it.id }, kids), lk && !soonIt);
    return el('a', { 'class': cls, href: href, 'data-id': it.id }, kids);
  }
  function lockTap(dv, on) {   // site6b түгжээтэй карт дээр дарахад «Эрх авбал нээгдэнэ · Эрх авах»
    if (!on) return dv;
    try {
      dv.setAttribute('role', 'button'); dv.setAttribute('tabindex', '0'); dv.setAttribute('aria-label', dv.textContent.replace('🔒', '').trim() + ': ' + t('lib.lock'));
      var show = function () { try { if (!dv.querySelector('.zl-lock')) dv.appendChild(lockBox()); } catch (e) {} };
      dv.addEventListener('click', show);
      dv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    } catch (e) {}
    return dv;
  }
  function stats1(kind, id) { var d = lsGet()[kind] || {}; return !!(d[id] && d[id].s); }
  function focusH(h) { if (!h) return; h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} try { g.scrollTo(0, 0); } catch (e) {} }
  function crumb(hid, it) { return el('p', { 'class': 'zl-crumb' }, [t(hid) + ' › ' + lvName(lvOf(it))]); }   // site6b
  // төгсгөлд хичээлийн дэлгэцтэй адил: «‹ Бүх дүрэм» ба «Дараагийн дүрэм ›»
  var NOUN = { g: ['дүрэм', 'lib.g.back'], r: ['бичвэр', 'lib.r.back'], l: ['бичлэг', 'lib.l.back'] };
  function endNav(kind, it) {
    try {
      var all = ((DATA && DATA.items) || []).filter(lvShown).filter(function (x) { return lvOf(x) === lvOf(it); }), i = all.indexOf(it), nx = null;
      for (var j = i + 1; j >= 1 && j < all.length; j++) if (!all[j].soon && !locked(j)) { nx = all[j]; break; }
      var row = el('div', { 'class': 'zl-endnav' }, [el('a', { 'class': 'l2-btna', href: '#lv=' + lvOf(it), text: '‹ ' + t(NOUN[kind][1]) })]);
      if (nx) row.appendChild(el('a', { 'class': 'l2-btna l2-primary', href: '#' + kind + '=' + encodeURIComponent(nx.id), text: 'Дараагийн ' + NOUN[kind][0] + ' ›' }));
      return row;
    } catch (e) { return null; }
  }
  function freeNote() {   // site6b нэг удаа: үнэгүй дүрэм + [Эрх авах — 39 900₮]
    if (!gated()) return null;
    var p = el('p', { 'class': 'zl-free' }, [el('span', { 'data-zb': 'lib.freeN', text: t('lib.freeN') })]);
    if ((g.ZTT_CONFIG || {}).L2_PAY_LIVE === true) { p.appendChild(doc.createTextNode(' ')); p.appendChild(el('a', { href: 'index.html?pay=les#une', text: 'Эрх авах — 39 900₮' })); }
    return p;
  }

  /* ---------- Дүрмийн сан ---------- */
  function gList(items) {
    var wrap = el('div', {}, [freeNote()]);
    if (!items.length) { wrap.appendChild(soon()); return wrap; }
    wrap.appendChild(lvTabs(items, t('lib.g.h'), function (list, box) {   // a2 libs: шатаар
      var ul = el('div', { 'class': 'zl-list' });   // site6b
      list.forEach(function (it, i) { ul.appendChild(itemCard('g', it, i, '#g=' + encodeURIComponent(it.id), it.sub || '')); });
      box.appendChild(ul);
    }));
    return wrap;
  }
  function gItem(it) {
    var w = el('article', { 'class': 'zl-detail zl-g', 'data-lv': lvOf(it), 'data-gid': it.id, 'aria-labelledby': 'zl-dh' }, [back('lib.g.back', '#lv=' + lvOf(it)), crumb('lib.g.h', it), el('h1', { id: 'zl-dh', html: rich(it.title) })]);   // site6b
    if (it.img || it.svg) {
      var fig = el('figure', { 'class': 'zl-fig' });
      if (it.svg) fig.innerHTML = it.svg; else fig.appendChild(el('img', { src: it.img, alt: it.alt || '', loading: 'lazy', decoding: 'async' }));
      if (it.alt && it.svg) { var s = fig.querySelector('svg'); if (s) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', it.alt); } }
      w.appendChild(fig);
    }
    if (it.explain) w.appendChild(el('section', { 'class': 'l2-card zl-sec' }, [el('h3', { 'data-zb': 'lib.g.explain', text: t('lib.g.explain') }), el('div', { 'class': 'zl-txt', html: rich(it.explain) })]));
    if (it.table && it.table.rows && it.table.rows.length) {
      var tb = '<table class="zl-tbl">' + (it.table.head && it.table.head.length ? '<thead><tr>' + it.table.head.map(function (h) { return '<th scope="col">' + rich(h) + '</th>'; }).join('') + '</tr></thead>' : '') +
        '<tbody>' + it.table.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + rich(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      w.appendChild(el('section', { 'class': 'l2-card zl-sec' }, [el('h3', { 'data-zb': 'lib.g.table', text: t('lib.g.table') }), el('div', { 'class': 'zl-tabw', html: tb })]));
    }
    if (it.examples && it.examples.length) {
      var ul = el('ul', { 'class': 'zl-ex' });
      it.examples.forEach(function (x) { ul.appendChild(el('li', {}, [el('span', { 'class': 'zl-en', lang: 'en', html: rich(x.en) }), x.mn ? el('span', { 'class': 'zl-mn', html: rich(x.mn) }) : null])); });
      w.appendChild(el('section', { 'class': 'l2-card zl-sec' }, [el('h3', { 'data-zb': 'lib.g.ex', text: t('lib.g.ex') }), ul]));
    }
    if (it.watch && it.watch.length) {
      var wl = el('ul', {}); it.watch.forEach(function (x) {
        if (typeof x === 'string') { wl.appendChild(el('li', { html: rich(x) })); return; }
        wl.appendChild(el('li', {}, [x.bad ? el('span', { 'class': 'zl-wbad', lang: 'en' }, [el('span', { 'aria-hidden': 'true', text: '✗ ' }), el('s', { text: x.bad })]) : null,
          x.good ? el('span', { 'class': 'zl-wgood', lang: 'en', html: '<span aria-hidden="true">✓ </span>' + rich(x.good) }) : null, x.note ? el('span', { 'class': 'zl-wnote', html: rich(x.note) }) : null]));
      });
      w.appendChild(el('aside', { 'class': 'zl-watch' }, [el('h3', { 'data-zb': 'lib.g.watch', text: t('lib.g.watch') }), wl]));
    }
    if (it.see && it.see.length) {   // grammar_see v1
      var sl = el('ul', {}); it.see.forEach(function (x) {
        var m = /^([lg]):([A-Za-z0-9_-]+)$/.exec(String(x && x.to || '')); if (!m) return;
        sl.appendChild(el('li', {}, [el('a', { 'class': 'l2-see-a', href: m[1] === 'l' ? 'lesson2.html?l=' + m[2] + '#' + m[2] : 'grammar.html#g=' + m[2], html: rich(x.label || m[2]) })]));
      });
      if (sl.childNodes.length) w.appendChild(el('aside', { 'class': 'l2-see' }, [el('h3', { text: 'Холбоотой: дэлгэрэнгүй үзэх' }), sl]));
    }
    var q = quiz('g', it); if (q) w.appendChild(q);
    if (!gated() && M() && M().isMember && M().isMember()) w.appendChild(el('section', { 'class': 'l2-card zl-sec zl-ai' }, [el('h3', { 'data-zb': 'lib.g.ai', text: "Кристатай бататгах" }), el('p', { 'data-zb': 'lib.g.aip', text: "Багш Криста энэ дүрмийг ярианд дадлагажуулж, алдааг тань тайлбарлана." }),   // 2027-01-02 18:15 эзэн: эрхгүй хүнд хассан, эрхтэй хүнд хэвээр
      el('a', { 'class': 'l2-btna zl-aib', href: 'tutor.html#gr=' + it.id, text: "Кристатай ярьж бататгах" })]));
    var en = endNav('g', it); if (en) w.appendChild(en);   // site6b
    seen('g', it.id);
    return w;
  }

  /* ---------- Унших хэсэг ---------- */
  function glossRe(gl) {
    var ks = Object.keys(gl || {}).filter(Boolean).sort(function (a, b) { return b.length - a.length; });
    if (!ks.length) return null;
    return new RegExp('(^|[^A-Za-z\'’])(' + ks.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'); }).join('|') + ')(?![A-Za-z])', 'gi');
  }
  function words(seg) {   // бусад үг: дарахад толь бичгээс утгыг харуулна
    return rich(seg).replace(/(<[^>]+>)|(&[a-z#0-9]+;)|([A-Za-z][A-Za-z'’]*)/g, function (m, tg, en, w) { return tg || en ? m : '<span class="zl-t">' + w + '</span>'; });
  }
  function glossHtml(text, gl, re) {
    var s = String(text || ''); if (!re) return words(s);
    var out = '', last = 0, m; re.lastIndex = 0;
    while ((m = re.exec(s))) {
      var st = m.index + m[1].length, w = m[2];
      out += words(s.slice(last, st)) + '<button type="button" class="zl-w" lang="en" data-k="' + esc(w.toLowerCase().replace(/\s+/g, ' ')) + '">' + esc(w) + '</button>';
      last = st + w.length; re.lastIndex = last;
    }
    return out + words(s.slice(last));
  }
  var DICT = null;
  function dict() {   // dict.json (толь бичиг) + vocab.json (үгийн сан): англи үг → монгол утга
    if (DICT) return DICT;
    var map = {}, get = function (u) { return g.fetch ? fetch(u).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }) : Promise.resolve(null); };
    DICT = Promise.all([get('dict.json'), get('vocab.json')]).then(function (a) {
      var add = function (en, mn) { var k = String(en || '').toLowerCase().replace(/[.!?,]+$/, '').trim(); if (k && mn && !map[k]) map[k] = String(mn); };
      ((a[0] && a[0].e) || []).forEach(function (x) { add(x.en, x.mn); });
      ((a[1] && a[1].sets) || []).forEach(function (st) { (st.words || []).forEach(function (w) { add(w.en, w.mn); }); });
      return map;
    });
    return DICT;
  }
  function lookup(w, map) {
    var k = w.toLowerCase().replace(/[’]/g, "'"), c = [k, k.replace(/'s$/, ''), k.replace(/s$/, ''), k.replace(/es$/, ''), k.replace(/ies$/, 'y'), k.replace(/ed$/, ''), k.replace(/d$/, ''), k.replace(/ing$/, ''), k.replace(/ing$/, 'e')];
    for (var i = 0; i < c.length; i++) if (map[c[i]]) return map[c[i]];
    return '';
  }
  function rLevels(items) {
    var have = {}; items.forEach(function (it) { have[it.level] = 1; });
    var lv = (DATA.levels && DATA.levels.length ? DATA.levels : LV).filter(function (l) { return l !== 'B2' || lvOpen('B2'); });   // b2_libs v1
    var cur = hashArg('lv'); if (lv.indexOf(cur) < 0) cur = lv[0];
    var wrap = el('div', {});
    var tl = el('div', { 'class': 'zl-tabs', role: 'tablist', 'aria-label': t('lib.r.h') });
    lv.forEach(function (l) {
      var on = l === cur;
      tl.appendChild(el('a', { role: 'tab', id: 'zl-tab-' + l, href: '#lv=' + l, 'aria-selected': on ? 'true' : 'false', 'aria-controls': 'zl-panel', 'class': 'zl-tab' + (on ? ' zl-on' : ''),
        html: '<span data-zb="lib.r.lv.' + l + '">' + esc(t('lib.r.lv.' + l)) + '</span> (' + esc(l) + ')' + (have[l] && lvOpen(l) ? '' : ' <span class="zl-tsoon" data-zb="lib.soon">' + esc(t('lib.soon')) + '</span>') }));
    });
    wrap.appendChild(tl);
    var panel = el('div', { id: 'zl-panel', role: 'tabpanel', 'aria-labelledby': 'zl-tab-' + cur });
    var mine = items.filter(function (it) { return it.level === cur; });
    var fnn = freeNote(); if (fnn) panel.appendChild(fnn);
    if (!mine.length) panel.appendChild(soon());
    else if (!lvOpen(cur)) panel.appendChild(soon(lvSoon(cur)));   // a2 libs, b1_libs v1
    else {
      if (cur === 'A2' && !A2OPEN) panel.appendChild(el('p', { 'class': 'l2-note zl-a2own', 'data-zb': 'lib.a2own', text: t('lib.a2own') }));
      if (cur === 'B1' && !B1OPEN) panel.appendChild(el('p', { 'class': 'l2-note zl-a2own', 'data-zb': 'lib.b1own', text: t('lib.b1own') }));   // b1_libs v1
      if (cur === 'B2' && !B2OPEN) panel.appendChild(el('p', { 'class': 'l2-note zl-a2own', 'data-zb': 'lib.b2own', text: t('lib.b2own') }));   // b2_libs v1
      var ul = el('div', { 'class': 'zl-list' });   // site6b
      mine.forEach(function (it, i) { ul.appendChild(itemCard('r', it, i, '#r=' + encodeURIComponent(it.id), it.sub || '')); });
      panel.appendChild(ul);
    }
    wrap.appendChild(panel);
    return wrap;
  }
  var gbar = null;
  function showGloss(word, mean) {
    if (!gbar) {
      gbar = el('div', { 'class': 'zl-gbar', role: 'status', 'aria-live': 'polite' });
      doc.body.appendChild(gbar);
    }
    gbar.innerHTML = '';
    gbar.appendChild(el('p', {}, [el('b', { lang: 'en', text: word }), ' — ', el('span', { text: mean })]));
    gbar.appendChild(el('button', { type: 'button', 'class': 'zl-gx', 'aria-label': 'Хаах', text: '×', on: { click: function () { gbar.hidden = true; } } }));
    gbar.hidden = false;
  }
  function rItem(it) {
    var w = el('article', { 'class': 'zl-detail zl-r', 'aria-labelledby': 'zl-dh' }, [back('lib.r.back', '#lv=' + it.level), crumb('lib.r.h', it), el('h1', { id: 'zl-dh', html: rich(it.title) })]);   // site6b
    var gl = it.gloss || {}, re = glossRe(gl);
    if (re) w.appendChild(el('p', { 'class': 'zl-hint', 'data-zb': 'lib.r.hint', text: t('lib.r.hint') }));
    var body = el('div', { 'class': 'l2-card zl-text' }), tr = it.paras_mn || [];
    (it.paras || []).forEach(function (p, i) {
      body.appendChild(el('p', { lang: 'en', html: glossHtml(p, gl, re) }));
      if (tr[i]) {
        var tp = el('p', { 'class': 'zl-ptr', hidden: true, text: tr[i] });
        var tb = el('button', { type: 'button', 'class': 'zl-trb', 'aria-expanded': 'false', 'data-zb': 'lib.r.tr', text: t('lib.r.tr'), on: { click: function () {
          var o = tp.hidden; tp.hidden = !o; this.setAttribute('aria-expanded', o ? 'true' : 'false'); } } });
        body.appendChild(tb); body.appendChild(tp);
      }
    });
    body.addEventListener('click', function (e) {
      var sp = e.target.closest && e.target.closest('.zl-t');
      if (sp) {
        var w0 = sp.textContent, g0 = null;
        Object.keys(gl).forEach(function (x) { if (x.toLowerCase() === w0.toLowerCase()) g0 = gl[x]; });
        var on = body.querySelectorAll('.zl-won'); for (var j = 0; j < on.length; j++) on[j].classList.remove('zl-won');
        sp.classList.add('zl-won');
        if (g0) { showGloss(w0, g0); return; }
        dict().then(function (map) { var mn = lookup(w0, map); showGloss(w0, mn || t('lib.r.nomean')); });
        return;
      }
      var b = e.target.closest && e.target.closest('.zl-w'); if (!b) return;
      var k = b.getAttribute('data-k'), m = gl[k]; if (m == null) Object.keys(gl).forEach(function (x) { if (x.toLowerCase().replace(/\s+/g, ' ') === k) m = gl[x]; });
      var all = body.querySelectorAll('.zl-won'); for (var i = 0; i < all.length; i++) all[i].classList.remove('zl-won');
      b.classList.add('zl-won'); showGloss(b.textContent, m || t('lib.r.nomean'));
    });
    w.appendChild(body);
    if (it.sum) w.appendChild(el('details', { 'class': 'l2-card zl-glw zl-sum' }, [el('summary', { 'data-zb': 'lib.r.sum', text: t('lib.r.sum') }), el('p', { html: rich(it.sum) })]));
    var ks = Object.keys(gl);
    if (ks.length) {
      var dl = el('dl', { 'class': 'zl-gl' });
      ks.forEach(function (k) { dl.appendChild(el('dt', { lang: 'en', text: k })); dl.appendChild(el('dd', { text: gl[k] })); });
      w.appendChild(el('details', { 'class': 'l2-card zl-glw' }, [el('summary', { 'data-zb': 'lib.r.gloss', text: t('lib.r.gloss') }), dl]));
    }
    var q = quiz('r', it); if (q) w.appendChild(q);
    var en = endNav('r', it); if (en) w.appendChild(en);   // site6b
    seen('r', it.id);
    return w;
  }

  /* ---------- Сонсох хэсэг ---------- */
  function ytCard(v, i) {
    if (locked(i)) return lockTap(el('div', { 'class': 'l2-card zl-vid zl-locked' }, [el('h3', { html: '<span class="zl-lk" aria-hidden="true">🔒</span> ' + esc(v.title) }), v.mn ? el('p', { text: v.mn }) : null]), true);   // site6b
    return el('section', { 'class': 'l2-card zl-vid' }, [el('h3', { text: v.title }), v.mn ? el('p', { 'class': 'zl-vmn', html: rich(v.mn) }) : null, v.why ? el('p', { 'class': 'zl-vwhy', html: rich(v.why) }) : null,
      el('div', { 'class': 'zl-yt' }, [el('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.yt) + '?cc_load_policy=1&rel=0' + (v.start ? '&start=' + v.start : ''),
        title: v.title, loading: 'lazy', allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' })]),
      v.src ? el('p', { 'class': 'zl-vsrc', text: v.src }) : null]);
  }
  function lList(items, vids) {
    var wrap = el('div', {}, [freeNote()]);
    if (!items.length) wrap.appendChild(soon());   // site6b «Бичлэгүүд» гарчиггүй, видео сонгосон табаар
    else wrap.appendChild(lvTabs(items, t('lib.l.recs'), function (list, box) {   // a2 libs: шатаар
      var ul = el('div', { 'class': 'zl-list' });
      list.forEach(function (it, i) { ul.appendChild(itemCard('l', it, i, '#l=' + encodeURIComponent(it.id), it.sub || '')); });
      box.appendChild(ul);
    }));
    var vlv = [], vcur = hashArg('lv'); items.forEach(function (it) { if (vlv.indexOf(lvOf(it)) < 0) vlv.push(lvOf(it)); });
    if (vlv.indexOf(vcur) < 0) vcur = vlv[0] || 'A1';
    vids = (vids || []).filter(function (v) { return (v.level || 'A1') === vcur; });
    if (vids.length && lvOpen(vcur)) {
      wrap.appendChild(el('h2', { 'class': 'zl-h2', 'data-zb': 'lib.l.vh', text: t('lib.l.vh') }));
      wrap.appendChild(el('p', { 'class': 'zl-hint', 'data-zb': 'lib.l.vp', text: t('lib.l.vp') }));
      wrap.appendChild(el('p', { 'class': 'zl-yt-note', 'data-zb': 'lib.l.yt', text: t('lib.l.yt') }));
      var vl = el('div', { 'class': 'zl-vlist' });
      vids.forEach(function (v, i) { vl.appendChild(ytCard(v, i)); });
      wrap.appendChild(vl);
    }
    var ip = el('section', { 'class': 'zl-ipa', id: 'zl-ipa', 'aria-labelledby': 'zl-ipah' }, [el('h2', { 'class': 'zl-h2', id: 'zl-ipah', 'data-zb': 'lib.l.ipa', text: t('lib.l.ipa') }),
      el('p', { 'class': 'zl-hint', 'data-zb': 'lib.l.ipaP', text: t('lib.l.ipaP') })]);
    wrap.appendChild(ip); ipa(ip);
    return wrap;
  }
  var IPA = null, HAVE = null, ipaAudio = null;
  function ipa(box) {
    var get = function (u) { return g.fetch ? fetch(u).then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }) : Promise.resolve(null); };
    if (!IPA) IPA = Promise.all([get('libs/ipa.json?v=' + VER), get((/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/index.json')]).then(function (a) {
      HAVE = {}; (Array.isArray(a[1]) ? a[1] : []).forEach(function (x) { HAVE[String(typeof x === 'string' ? x : (x && x.id) || '').replace(/\.mp3$/, '')] = 1; });
      return a[0] || {};
    });
    IPA.then(function (d) {
      var snd = d.sounds || [];
      if (!snd.length) { box.appendChild(soon()); return; }
      Object.keys(d.groups || {}).forEach(function (gk) {
        var list = snd.filter(function (x) { return x.g === gk; }); if (!list.length) return;
        box.appendChild(el('h3', { 'class': 'zl-ipag', text: d.groups[gk] }));
        var ul = el('ul', { 'class': 'zl-ipal' });
        list.forEach(function (x) {
          var has = !!(x.aid && HAVE[x.aid]);
          var head = [el('span', { 'class': 'zl-sym', lang: 'en', text: '/' + x.ipa + '/' }), el('span', { 'class': 'zl-iw', lang: 'en', text: x.word })];
          var top = has ? el('button', { type: 'button', 'class': 'zl-ipab', 'aria-label': t('lib.l.say', { w: x.word }) + ' /' + x.ipa + '/', on: { click: function () {
              try { if (!ipaAudio) ipaAudio = new g.Audio(); ipaAudio.pause(); ipaAudio.src = (/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/' + x.aid + '.mp3'; var pr = ipaAudio.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
            } } }, [el('span', { 'class': 'zl-pi', 'aria-hidden': 'true', text: '▶' })].concat(head)) : el('div', { 'class': 'zl-ipan' }, head);
          ul.appendChild(el('li', { 'class': 'zl-ipai' + (has ? ' zl-has' : '') }, [top, el('p', { 'class': 'zl-tip', text: x.tip })]));
        });
        box.appendChild(ul);
      });
    });
  }
  // media_1213: «Сонсох хэсэг»: мөр бүр тусдаа mp3 (media1213.gs → ghPushAudio). Бүгд lessons2/audio/index.json-д байвал л тоглуулагч гарна.
  function noAudio() { return el('p', { 'class': 'zl-noaudio' }, [el('span', { 'class': 'ol-soonb', 'data-zb': 'lib.soon', text: t('lib.soon') }), ' ', el('span', { 'data-zb': 'lib.l.noaudio', text: t('lib.l.noaudio') })]); }
  function lAids(it) { var a = (it.lines || []).map(function (x) { return x && x.aid; }); return a.length && a.every(function (x) { return !!x; }) ? a : null; }
  var AIDX = null, LSTOP = null;
  function audioIndex() {
    if (!AIDX) AIDX = (g.fetch ? fetch((/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/index.json').then(function (r) { return r.ok ? r.json() : []; }, function () { return []; }) : Promise.resolve([])).then(function (l) {
      var h = {}; (Array.isArray(l) ? l : []).forEach(function (x) { h[String(typeof x === 'string' ? x : (x && x.id) || '').replace(/\.mp3$/, '')] = 1; }); return h;
    }, function () { return {}; });
    return AIDX;
  }
  function lAudio(it, slot, ctl, lines) {
    audioIndex().then(function (have) {
      var aids = lAids(it);
      if (!aids.every(function (a) { return have[a]; })) { slot.appendChild(noAudio()); return; }
      if (LSTOP) LSTOP();
      var GAP = 600, cur = -1, on = false, timer = null, dur = [], a = new g.Audio();
      a.preload = 'none'; try { a.setAttribute('playsinline', ''); } catch (e) {}
      var pb = el('button', { type: 'button', 'class': 'zl-play', 'aria-pressed': 'false' }), tm = el('span', { 'class': 'zl-time', 'aria-hidden': 'true' });
      function btn(p) { pb.setAttribute('aria-pressed', p ? 'true' : 'false'); pb.innerHTML = p ? '<span aria-hidden="true">❚❚</span> <span data-zb="lib.l.pause">' + esc(t('lib.l.pause')) + '</span>' : '<span aria-hidden="true">▶</span> <span data-zb="lib.l.play">' + esc(t('lib.l.play')) + '</span>'; }
      function mark(i) { var li = lines.children; for (var j = 0; j < li.length; j++) li[j].className = j === i ? 'zl-now' : ''; }
      function fmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
      function timeline() {   // жинхэнэ уртаар: мөр бүрийн эхлэх / дуусах хугацаа (сек)
        var t0 = 0, ok = true;
        it.lines.forEach(function (x, i) { if (!ok || dur[i] == null) { ok = false; return; } x.t = Math.round(t0 * 100) / 100; x.t_end = Math.round((t0 + dur[i]) * 100) / 100; t0 = x.t_end + GAP / 1000; });
        return ok ? t0 - GAP / 1000 : null;
      }
      function show() {
        var total = timeline(), st = cur >= 0 && it.lines[cur].t != null ? it.lines[cur].t : null;
        tm.textContent = st != null ? fmt(st + (a.currentTime || 0)) + (total != null ? ' / ' + fmt(total) : '') : (total != null ? fmt(total) : '');
      }
      function stop() { on = false; clearTimeout(timer); try { a.pause(); } catch (e) {} btn(false); }
      function at(i) {
        clearTimeout(timer);
        if (i >= aids.length) { stop(); cur = -1; mark(-1); show(); return; }
        cur = i; mark(i); on = true; btn(true);
        a.src = (/^\/preview\//.test(location.pathname) ? '/' : '') + 'lessons2/audio/' + aids[i] + '.mp3';
        var pr = a.play(); if (pr && pr.catch) pr.catch(function () { if (cur === i) stop(); });
      }
      function next() { if (on) timer = setTimeout(function () { if (on) at(cur + 1); }, GAP); }
      a.addEventListener('loadedmetadata', function () { if (cur >= 0 && isFinite(a.duration)) { dur[cur] = a.duration; show(); } });
      a.addEventListener('timeupdate', show);
      a.addEventListener('ended', next);
      a.addEventListener('error', next);
      pb.addEventListener('click', function () {
        if (on) { stop(); return; }
        if (cur >= 0 && a.currentTime > 0 && !a.ended) { on = true; btn(true); var pr = a.play(); if (pr && pr.catch) pr.catch(function () { stop(); }); return; }
        at(cur >= 0 ? cur : 0);
      });
      lines.classList.add('zl-tap');
      lines.addEventListener('click', function (ev) {
        var li = ev.target; while (li && li.parentNode !== lines) li = li.parentNode;
        if (!li) return; at(Array.prototype.indexOf.call(lines.children, li));
      });
      btn(false);
      ctl.insertBefore(tm, ctl.firstChild); ctl.insertBefore(pb, ctl.firstChild);
      LSTOP = function () { stop(); LSTOP = null; };
      g.addEventListener('hashchange', function h() { g.removeEventListener('hashchange', h); if (LSTOP) LSTOP(); });
    });
  }
  function lItem(it) {
    var w = el('article', { 'class': 'zl-detail zl-l', 'aria-labelledby': 'zl-dh' }, [back('lib.l.back', '#lv=' + lvOf(it)), crumb('lib.l.h', it), el('h1', { id: 'zl-dh', html: rich(it.title) })]);   // site6b
    if (it.mn_intro) w.appendChild(el('p', { 'class': 'zl-intro', html: rich(it.mn_intro) }));
    var ctl = el('div', { 'class': 'zl-ctl' }), lines = el('ol', { 'class': 'zl-lines zl-sen zl-smn' }), audio = null;
    if (it.audio) {
      audio = el('audio', { preload: 'none', src: it.audio });
      var pb = el('button', { type: 'button', 'class': 'zl-play', 'aria-pressed': 'false', html: '<span aria-hidden="true">▶</span> <span data-zb="lib.l.play">' + esc(t('lib.l.play')) + '</span>' });
      pb.addEventListener('click', function () { if (audio.paused) audio.play().catch(function () {}); else audio.pause(); });
      audio.addEventListener('play', function () { pb.setAttribute('aria-pressed', 'true'); pb.innerHTML = '<span aria-hidden="true">❚❚</span> <span data-zb="lib.l.pause">' + esc(t('lib.l.pause')) + '</span>'; });
      audio.addEventListener('pause', function () { pb.setAttribute('aria-pressed', 'false'); pb.innerHTML = '<span aria-hidden="true">▶</span> <span data-zb="lib.l.play">' + esc(t('lib.l.play')) + '</span>'; });
      audio.addEventListener('timeupdate', function () {
        var li = lines.children, cur = -1;
        for (var i = 0; i < it.lines.length; i++) if (it.lines[i].t != null && audio.currentTime >= it.lines[i].t) cur = i;
        for (var j = 0; j < li.length; j++) li[j].className = j === cur ? 'zl-now' : '';
      });
      ctl.appendChild(pb); w.appendChild(audio);
    } else if (lAids(it)) {   // media_1213: мөр бүрийн бичлэг (lib_<id>.NN) index.json-д бүгд байвал дараалан тоглуулна; үгүй бол бичлэггүй
      var slot = el('div', { 'class': 'zl-aslot' }); w.appendChild(slot);
      lAudio(it, slot, ctl, lines);
    } else {
      w.appendChild(noAudio());
    }
    function sw(cls, id) {
      var inp = el('input', { type: 'checkbox', checked: true, 'class': 'zl-swi' });
      inp.addEventListener('change', function () { lines.classList[inp.checked ? 'add' : 'remove'](cls); });
      return el('label', { 'class': 'zl-sw' }, [inp, el('span', { 'data-zb': id, text: t(id) })]);
    }
    ctl.appendChild(sw('zl-sen', 'lib.l.en')); ctl.appendChild(sw('zl-smn', 'lib.l.mn'));
    w.appendChild(ctl);
    (it.lines || []).forEach(function (x) {
      lines.appendChild(el('li', {}, [x.who ? el('b', { 'class': 'zl-who', text: x.who + ': ' }) : null, el('span', { 'class': 'zl-en', lang: 'en', html: rich(x.en) }), x.mn ? el('span', { 'class': 'zl-mn', html: rich(x.mn) }) : null]));
    });
    w.appendChild(el('div', { 'class': 'l2-card zl-tr' }, [lines]));
    var q = quiz('l', it); if (q) w.appendChild(q);
    var en = endNav('l', it); if (en) w.appendChild(en);   // site6b
    seen('l', it.id);
    return w;
  }

  /* ---------- зурах ---------- */
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return { it: list[i], i: i }; return null; }
  function render() {
    if (!APP) return;
    var items = ((DATA && DATA.items) || []).filter(lvShown), node = null, h = null;   // b2_libs v1: B2 хаалттай үед огт харагдахгүй
    if (gbar) gbar.hidden = true;
    var about = doc.querySelector('.ol-about');
    if (KIND === 'g') {
      var id = hashArg('g'), f = id && byId(items, id);
      var uxTry = false; try { uxTry = ['g11', 'g13'].indexOf(id) >= 0 && /lesson2\.html#u0_0/.test(g.sessionStorage.getItem('ztt_bk') || ''); } catch (e) {}   /* ux1: туршилтын хичээлийн дүрмийн карт */
      if (f && (uxTry || !locked(idxIn(items, f.it))) && lvOpen(lvOf(f.it)) && !f.it.soon) { node = gItem(f.it); h = node.querySelector('#zl-dh'); } else node = gList(items);
    } else if (KIND === 'r') {
      var rid = hashArg('r'), rf = rid && byId(items, rid);
      if (rf && !rf.it.soon) {
        var idx = items.filter(function (x) { return x.level === rf.it.level; }).indexOf(rf.it);
        if (!locked(idx) && lvOpen(lvOf(rf.it))) { node = rItem(rf.it); h = node.querySelector('#zl-dh'); }
      }
      if (!node) node = rLevels(items);
    } else {
      var lid = hashArg('l'), lf = lid && byId(items, lid);
      if (lf && !locked(idxIn(items, lf.it)) && lvOpen(lvOf(lf.it)) && !lf.it.soon) { node = lItem(lf.it); h = node.querySelector('#zl-dh'); } else node = lList(items, (DATA && DATA.videos) || []);
    }
    if (about) about.hidden = !!h;
    try { var ph = doc.querySelector('.zl-main > h1'); if (ph) ph.hidden = !!h; } catch (e) {}   // site6b нэг зүйлийн хуудсанд h1 = тухайн нэр
    APP.innerHTML = ''; APP.appendChild(node);
    if (h) focusH(h);
  }
  function regGuide() {   // «Хэрхэн бүртгүүлэх вэ?» (Миний булан): нэвтэрсэн бол нуух; төлбөрийн үе (data-ph)
    var r = doc.getElementById('zl-reg-m'); if (!r) return;
    var tk = null; try { tk = JSON.parse(g.localStorage.getItem('ztt:token') || 'null'); } catch (e) {}
    r.hidden = !!tk;
    var ph = (g.ZTT_CONFIG || {}).L2_PAY_LIVE === true ? 'launch' : 'early', xs = r.querySelectorAll('[data-ph]');
    for (var i = 0; i < xs.length; i++) xs[i].hidden = xs[i].getAttribute('data-ph') !== ph;
  }
  function css6b() { try { if (doc.getElementById('s6b-libs')) return; var s = doc.createElement('style'); s.id = 's6b-libs'; s.textContent = '.zl-detail h1#zl-dh{font-size:26px;line-height:1.25;margin:2px 0 12px}.zl-crumb{margin:6px 0 0;font-size:15px;font-weight:600;color:#5B6478}.zl-qnote{margin:0 0 8px;font-size:16px;color:#3A3B55}.zl-endnav{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0 8px}.zl-endnav .l2-btna{flex:1 1 140px;margin:0;display:flex;align-items:center;justify-content:center}.zl-endnav .l2-btna.l2-primary{background:#2563EB;border-color:#2563EB;color:#fff}.zl-lk{font-size:.9em;margin-right:2px}.zl-item.zl-locked{cursor:pointer}.zl-free a{font-weight:700;white-space:nowrap}.zs-legend{display:none!important}.zl-item .zs-b.zs-todo{display:none!important}'; (doc.head || doc.documentElement).appendChild(s); } catch (e) {} }   // site6b
  function boot() {
    css6b();
    regGuide();
    APP = doc.getElementById('zl-app'); if (!APP) return;
    KIND = APP.getAttribute('data-lib') || 'g';
    APP.appendChild(el('p', { 'class': 'zl-loading', 'data-zb': 'lib.loading', text: t('lib.loading') }));
    load().then(function (d) {
      DATA = d; render();
      var m = M();
      if (m && m.active && m.token && m.token() && !(m.isMember && m.isMember()) && m.refresh) m.refresh().then(function () { render(); }, function () {});
    });
    g.addEventListener('hashchange', render);
  }
  g.ZTTLibs = { lines: lines, stats: stats, t: t, _render: render };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
