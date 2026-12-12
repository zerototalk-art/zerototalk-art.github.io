/* Zero to Talk — «Сорил дадлага» (soril.js v1.3: эзэн 2026-12-06 — тусдаа бүтээгдэхүүн биш, насан туршийн нэг эрхэнд (39 900₮, content2/tools/pay_copy.py) багтана; review/offer_v2_log.md). Сервер: soril.gs (action 'soril'). Загвар: lesson2.css + soril.css.
   Хуудсууд (#): '' түвшний хуудас · buy?lvl= худалдан авах · sample?lvl= үнэгүй 10 жишээ · run бүтэн сорил · part-<gv|rd|ls|wr|sp> хэсэг · result?att= дүн ·
   history түүх · practice «Бие даан хийх». Нэвтрэлт: Google (lesson2.html-тэй ижил токен ztt:token). Бичлэг: rec.js (ZTTRec).
   Хариулт, тайлбарыг сервер зөвхөн илгээсний дараа өгнө. Хариултаа энэ төхөөрөмжид (ztt:soril:<attId>) хадгалж, хэсэг бүрийн
   төгсгөлд сервер рүү илгээнэ. iOS 14 Safari: ?. ?? хэрэглээгүй. */
(function (global) {
  'use strict';
  var doc = global.document, C = global.ZTT_CONFIG || {};
  // Үнэ, «Эрх авах», нэвтрэлт зөвхөн «Сорил дадлага» нээгдсэн үед: config.js SORIL_OPEN === true (байхгүй = хаалттай; review/site_fix_log.md H1)
  var OPEN = C.SORIL_OPEN === true;
  var GEN = { A1: 'Анхан шатны', A2: 'Суурь шатны', B1: 'Дунд шатны', B2: 'Ахисан шатны' };   // core4: A1 = Анхан, A2 = Суурь; «-ны» хэлбэр (CONTENT_RULES §2г, §5)
  var DAT = { A1: 'Анхан шатанд', A2: 'Суурь шатанд', B1: 'Дунд шатанд', B2: 'Ахисан шатанд' };   // «-д» хэлбэр
  var LV = { A1: { name: 'Анхан шат', cefr: 'A1' }, A2: { name: 'Суурь шат', cefr: 'A2' }, B1: { name: 'Дунд шат', cefr: 'B1' }, B2: { name: 'Ахисан шат', cefr: 'B2' } };
  var PARTS = [{ id: 'gv', mn: 'Дүрэм ба үгийн сан', min: 9 }, { id: 'rd', mn: 'Унших', min: 12 }, { id: 'ls', mn: 'Сонсох', min: 10 }, { id: 'wr', mn: 'Бичих', min: 12 }];   // 2026-12-06 (эзэн): ярих хэсгийг хассан, ярих дадлага = «Хиймэл оюунтай ярилцах» (talk.html)
  var PMN_OLD = { sp: 'Ярих' };   // хуучин оролдлогын дүнд л
  var PMN = { sp: PMN_OLD.sp }; PARTS.forEach(function (p) { PMN[p.id] = p.mn; });
  var WROWS = ['Агуулга', 'Харилцааны зорилго', 'Зохион байгуулалт', 'Дүрэм ба үгийн сан'], SROWS = ['Даалгавар', 'Дүрэм ба үгийн сан', 'Яриа уялдаатай', 'Дуудлага'];
  var AI_WAIT = 'Хиймэл оюун таны бичсэн бичвэрийг шалгаж байна. Хэдэн минут хүлээгээрэй. Энэ хуудас өөрөө шинэчлэгдэнэ.';
  // Худалдан авахаас өмнө хэлэх хязгаар (sb_mn_ux 2, owner: сард 30 шалгалт)
  function aiCapText(n) { n = n || 2; return 'Бичих хэсгийг хиймэл оюун өдөрт ' + n + ' бүтэн сорилд шалгана. Нэг бүтэн сорилыг эхний 2 удаа өгөхөд л шалгана. Үүнээс хойш та хариултаа жишиг хариулттай харьцуулж өөрөө шалгана. Хиймэл оюуны дүн ойролцоо бөгөөд багшийн үнэлгээг орлохгүй.'; }
  var TOUCH = false; try { TOUCH = ('ontouchstart' in global) || (global.matchMedia && global.matchMedia('(pointer:coarse)').matches); } catch (e) {}
  var root, me = null, A = null, tick = null, poll = null;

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
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/___/g, '<span class="sr-blank" aria-label="хоосон зай"></span>').replace(/\n/g, '<br>'); }
  function get(k, d) { try { var v = global.localStorage.getItem('ztt:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { global.localStorage.setItem('ztt:' + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { global.localStorage.removeItem('ztt:' + k); } catch (e) {} }
  function api(op, data, ms) {
    if (!C.API_URL) return Promise.resolve({ ok: false, error: 'noapi', message: 'Тохиргоо дутуу байна. Бидэнд мэдэгдээрэй.' });
    var body = { action: 'soril', op: op, token: get('token', null) };
    if (global.ZTT_SRC && global.ZTT_SRC.get) { try { var sv = global.ZTT_SRC.get(); if (sv) body.src = sv; } catch (e) {} }
    Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    var ctl = null, tm = null; try { if (global.AbortController) ctl = new AbortController(); } catch (e) { ctl = null; }
    var o = { method: 'POST', body: JSON.stringify(body) };
    if (ctl) { o.signal = ctl.signal; tm = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 30000); }
    return fetch(C.API_URL, o).then(function (r) { return r.text(); }).then(function (t) {
      clearTimeout(tm);
      var j; try { j = JSON.parse(t); } catch (e) { return { ok: false, error: 'busy', retry: true, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }   // Apps Script-ийн HTML алдаа (BE I10)
      if (j && j.error === 'auth') { del('token'); del('me'); }
      return j;
    }, function () { clearTimeout(tm); return { ok: false, error: 'net', retry: true, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function shell(kids) { stopTick(); if (player) { try { player.pause(); } catch (e) {} player = null; } root.innerHTML = ''; kids.forEach(function (k) { if (k) root.appendChild(k); }); var h = root.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} } global.scrollTo(0, 0); }
  function card(kids, cls) { return el('div', { class: 'l2-card' + (cls ? ' ' + cls : '') }, kids); }
  function btn(text, fn, cls) { return el('button', { type: 'button', class: cls || '', text: text, on: { click: fn } }); }
  function link(text, href, primary) { return el('a', { class: 'sr-btn' + (primary ? ' l2-primary' : ''), href: href, text: text }); }
  function wait(t) { shell([el('p', { class: 'l2-mute', text: t || 'Ачаалж байна…' })]); }
  function fail(r, back) { shell([card([el('h1', { class: 'l2-h', text: 'Түр алдаа гарлаа' }), el('p', { text: (r && r.message) || 'Дахин оролдоорой.' }), btn('Дахин оролдох', route, 'l2-primary l2-wide'), back ? link('Буцах', back) : null])]); }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '₮'; }
  function words(s) { return (String(s || '').match(/[A-Za-z][A-Za-z'’-]*/g) || []).length; }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } if (poll) { clearTimeout(poll); poll = null; } }
  function params() { var h = global.location.hash.slice(1), i = h.indexOf('?'), o = {}; (i >= 0 ? h.slice(i + 1) : '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) o[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }); return { page: i >= 0 ? h.slice(0, i) : h, q: o }; }
  function go(h) { if (global.location.hash === '#' + h) route(); else global.location.hash = h; }
  // шат: холбоосын ?lvl=, үгүй бол түвшин тогтоох сорилын дүн (place.js → ztt:level, offer_v2_patch.py), үгүй бол Анхан шат
  function lvlOf(q) { var p = get('level', null); if (p === 'A2') p = 'A1'; return LV[q.lvl] ? q.lvl : LV[p] ? p : 'A1'; }   // core4: хуучин хөтчийн «A2» = Анхан

  /* ---------- Google нэвтрэлт (lesson2.html-тэй ижил) ---------- */
  var gsi = null;
  function signIn(box, done) {
    if (global.ZTTIab && ZTTIab.step && ZTTIab.step(box, 'Нэвтрэхийн тулд')) return;   // nav_ux v1: ганц алхам
    var env = global.ZTTRec && ZTTRec.env ? ZTTRec.env() : {};
    if (env.inApp) {
      box.appendChild(el('p', { text: 'Энэ хэрэглүүр доторх хөтөчид Google бүртгэлээрээ нэвтрэх боломжгүй. Хуудсыг ' + (env.ios ? 'Safari' : env.android ? 'Chrome' : 'Chrome эсвэл Safari') + ' хөтчөөр нээгээд нэвтэрээрэй.' }));
      box.appendChild(btn('Хэрхэн нээх вэ?', function () { if (ZTTRec.inAppCard) ZTTRec.inAppCard({}); }, 'l2-primary l2-wide'));
      return;
    }
    var slot = el('div'); box.appendChild(slot);
    if (!(global.google && google.accounts && google.accounts.id) && !gsi) { gsi = doc.createElement('script'); gsi.src = 'https://accounts.google.com/gsi/client'; gsi.async = true; doc.head.appendChild(gsi); }
    var tries = 0;
    (function mount() {
      if (!doc.body.contains(slot)) return;
      if (!(global.google && google.accounts && google.accounts.id)) { if (tries++ < 60) setTimeout(mount, 250); else slot.textContent = 'Нэвтрэх товч ачаалагдсангүй. Интернэт холболтоо шалгаад хуудсаа дахин ачаалаарай.'; return; }
      google.accounts.id.initialize({ client_id: C.CLIENT_ID, ux_mode: 'popup', callback: function (resp) {
        slot.textContent = 'Нэвтэрч байна…';
        var body = { action: 'login', credential: resp.credential, device: navigator.userAgent.slice(0, 60) };
        fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (r) {
          if (r && r.ok && r.token) { set('token', r.token); set('me', r); if (done) done(); else route(); }
          else slot.textContent = (r && r.message) || 'Нэвтэрч чадсангүй. Дахин оролдоорой.';
        }, function () { slot.textContent = 'Интернэт холболтоо шалгаад дахин оролдоорой.'; });
      } });
      google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'mn' });
    })();
  }

  /* ---------- Түвшний хуудас ---------- */
  function intro(lvl, total, owner) {
    return card([
      el('h1', { class: 'l2-h', text: '«Сорил дадлага»: ' + LV[lvl].name + ' (' + LV[lvl].cefr + ')' }),
      el('p', { text: 'Англи хэлээ бүтэн сорилоор шалгаж, алдаанаасаа суралцаарай.' }),
      el('ul', { class: 'sr-ul' }, [
        el('li', { text: 'Бүтэн сорил бүр дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй. Нийт 45 минут орчим. Ярих дадлагыг «Хиймэл оюунтай ярилцах» хэсгээр хийнэ. Хэсэг хооронд завсарлаж болно.' }),
        el('li', { text: 'Илгээсний дараа асуулт бүр дээр таны хариулт зөв, буруу эсэхийг харуулж, алдсан асуултад товч зөвлөмж өгнө. Тухайн бүтэн сорилд 80% ба түүнээс дээш авсны дараа зөв хариулт, «Яагаад?» гэсэн монгол тайлбар нээгдэнэ. Таны хараахан тэнцээгүй дараагийн бүтэн сорилуудад ч гарах асуултын зөв хариулт, тайлбарыг тэр сорилуудад тэнцсэний дараа харуулна. Дахин өгөхөд боломжтой бол тусгай өөр асуултууд, эс бөгөөс ижил асуултууд шинэ дараалалтай гарна.' }),
        el('li', { text: '80% гэдгийг зөвхөн автоматаар шалгадаг 3 хэсгийн (дүрэм ба үгийн сан, унших, сонсох) дүнгээр тооцно. Бичих хэсгийг хиймэл оюун шалгах боломжтой үед тусад нь /10 дүнгээр харуулна. Дараагийн сорил нээгдэхэд бичих хэсгийн дүн шаардлагагүй.' }),
        el('li', { text: 'Бичих даалгаварт хиймэл оюун шалгах боломжтой үед санал өгч, засварласан хувилбар харуулна.' }),
        el('li', { text: aiCapText(me && me.aiPerDay) }),
        el('li', { text: 'Эрхтэй бол түвшин тогтоох сорилоор тогтоосон шатныхаа бүтэн сорилыг дарааллаар нь өгнө. Дараагийнх нь өмнөхдөө 80% ба түүнээс дээш авсны дараа нээгдэнэ. Нээсэн сорилоо хязгааргүй дахин өгч, «Бие даан хийх» хэсэгт давтана.' + (OPEN && total ? ' Одоогоор ' + total + ' бүтэн сорил бэлэн байна.' : '') }),
        el('li', { text: '«Сорил дадлага» насан туршийн эрхэнд багтана. Тусдаа төлбөргүй.' })
      ]),
      OPEN ? (owner ? null : el('p', { class: 'sr-price', text: 'Насан туршийн эрхэнд багтана · 39 900₮' })) : el('p', { class: 'l2-note', id: 'sr-soon', text: '«Сорил дадлага» удахгүй нээгдэнэ. Нээгдэхэд манай Фэйсбүүк хуудсанд зарлана.' }),
      el('p', { class: 'l2-mute', text: 'Манай сорилоор тооцсон дүн. Албан ёсны шалгалтын дүн биш.' })
    ]);
  }
  // «Сорил дадлага» хаалттай үед (SORIL_OPEN биш): нэвтрэлт, «Эрх авах»-гүй; үнэгүй 10 жишээ асуулт л
  function soon(lvl) {
    return card([el('h2', { text: 'Удахгүй нээгдэнэ' }), el('p', { text: '10 жишээ асуултыг нэвтрэхгүйгээр хийгээд «Яагаад?» тайлбарыг үзээрэй.' }),
      link('10 жишээ асуулт хийх', '#sample?lvl=' + lvl, true), link('Нүүр хуудас', 'index.html')], 'l2-soft');
  }
  function home() {
    var q = params().q, lvl = lvlOf(q);
    if (!OPEN) { shell([intro(lvl), soon(lvl)]); return; }
    if (!get('token', null)) {
      var box = card([el('h2', { text: 'Эхлэхийн тулд Google бүртгэлээрээ нэвтэрээрэй' }), el('p', { text: 'Таны дүн, ахиц таны бүртгэлд хадгалагдана.' })]);
      shell([intro(lvl), box, card([el('h2', { text: 'Эхлээд үнэгүй туршиж үзэх үү?' }), el('p', { text: '10 жишээ асуултыг нэвтрэхгүйгээр хийгээд «Яагаад?» тайлбарыг үзээрэй.' }), link('10 жишээ асуулт хийх', '#sample?lvl=' + lvl, true)], 'l2-soft')]);
      signIn(box);
      return;
    }
    wait();
    api('me').then(function (r) {
      if (!r.ok) { if (r.error === 'auth') return home(); return fail(r); }
      me = r; var L = r.levels[lvl] || {};
      var introCard = intro(lvl, L.total, L.active && L.source === 'life'), kids = [introCard];
      if (!L.published) { kids.push(card([el('h2', { text: 'Энэ шат хараахан нээгдээгүй байна' }), el('p', { text: (LV[lvl] ? GEN[lvl] + ' «Сорил дадлага» бэлэн болмогц нэмэгдэнэ.' : 'Энэ шат бэлэн болмогц нэмэгдэнэ.') + ' Одоогоор Анхан шатны (A1) сорил нээлттэй.' }), link('Анхан шатны сорил руу очих', '#?lvl=A1', true), L.locked ? link('Өмнөх дүнгүүд', '#history?lvl=' + lvl) : null])); return shell(kids); }
      var G = L.gift, gift = L.active && L.source === 'gift';
      var kv = function (k, v) { return el('div', { class: 'sr-kv' }, [el('span', { text: k }), el('b', { text: String(v) })]); };
      var cont = function (box) {   // эхлүүлсэн бүтэн сорилоо үргэлжлүүлэх (эрх дууссан ч)
        box.appendChild(btn('Эхлүүлсэн бүтэн сорилоо үргэлжлүүлэх', function () { start(lvl, {}); }, 'l2-primary l2-wide'));
      };
      if (L.active) {
        var st = card([el('h2', { text: L.source === 'life' ? 'Бүтэн сорилууд танд дарааллаар нээгдэнэ' : gift ? 'Хуучин бэлэг: ' + G.n + ' бүтэн сорил үнэгүй' : 'Таны эрх ' + L.until + ' хүртэл нээлттэй' })]);
        if (gift) {
          st.appendChild(el('p', { id: 'sr-gift', text: 'Сургалт авсан тул өөрийн шатны эхний ' + G.n + ' бүтэн сорилыг үнэгүй хийнэ. Үлдсэн: ' + G.left + '.' }));
          if (G.until) st.appendChild(el('p', { class: 'l2-mute', text: 'Эхний бүтэн сорилоо ' + G.until + ' хүртэл эхлүүлээрэй. Үлдсэнийг нь хүссэн үедээ хийнэ.' }));
          st.appendChild(el('p', { class: 'l2-mute', text: 'Үнэгүй бүтэн сорилуудаа хугацаагүй дахин өгч, «Бие даан хийх» хэсэгт давтана. Бүх бүтэн сорилыг насан туршийн эрхээр (39 900₮) өгнө.' }));
        } else {
          if (L.source === 'life') st.appendChild(el('p', { text: 'Насан туршийн эрхтэй тул өөрийн шатны бүтэн сорилуудыг дарааллаар нь өгнө. Дараагийнх нь өмнөхдөө 80% ба түүнээс дээш авсны дараа нээгдэнэ. Нээсэн сорилоо хязгааргүй дахин өгнө.' }));
          if (G && G.left > 0) st.appendChild(el('p', { class: 'l2-mute', text: 'Сургалтын бэлэг болох ' + G.left + ' үнэгүй бүтэн сорил танд хадгалагдаж байна. Энэ эрхийн хугацаа дууссаны дараа ашиглана.' }));
        }
        if (typeof r.aiDayLeft === 'number') st.appendChild(kv('Өнөөдөр хиймэл оюунаар шалгуулах бүтэн сорил', String(r.aiDayLeft) + ' / ' + r.aiPerDay));
        st.appendChild(kv('Нээгдсэн / нийт бүтэн сорил', L.opened + ' / ' + L.total));   // review C-M2: «шинээр өгөх боломжтой» гэж хаалттайг тоолохгүй
        if (gift) st.appendChild(kv('Үнэгүй үлдсэн', Math.min(G.left, L.left)));
        if (L.openAttempt) {
          cont(st);
          st.appendChild(btn('Шинэ бүтэн сорил эхлэх', function () {
            if (global.confirm('Эхлүүлсэн бүтэн сорилыг тань дуусгаагүйд тооцож, хадгалсан хариултаар дүгнэнэ. Шинийг эхлүүлэх үү?')) start(lvl, { next: true });
          }, 'l2-wide'));
        } else if (L.left > 0 && L.gate) {   // дарааллын хаалга (2026-12-06): өмнөх бүтэн сорилдоо 80%+ авсны дараа
          st.appendChild(el('p', { class: 'l2-note', id: 'sr-gate', text: 'Дараагийн бүтэн сорил ' + L.gate.num + '-р бүтэн сорилдоо ' + L.gate.pass + '% ба түүнээс дээш авсны дараа нээгдэнэ.' + (L.gate.best != null ? ' Таны хамгийн сайн дүн: ' + L.gate.best + '%.' : '') + ' Дахин өгөхөд боломжтой бол тусгай өөр асуултууд, эс бөгөөс ижил асуултууд шинэ дараалалтай гарна.' }));
          st.appendChild(btn(L.gate.num + '-р бүтэн сорилоо дахин өгөх', function () { start(lvl, { retake: L.gate.v }); }, 'l2-primary l2-wide'));
        } else if (L.left > 0) st.appendChild(btn('Шинэ бүтэн сорил эхлэх', function () { start(lvl, { next: true }); }, 'l2-primary l2-wide'));
        else st.appendChild(el('p', { class: 'l2-note', text: 'Та одоо байгаа бүх бүтэн сорилыг өгсөн байна. Өмнөх бүтэн сорилоо дахин өгч болно.' }));
        if (gift && G.left === 1 && L.left > 0) st.appendChild(el('p', { class: 'l2-mute', text: 'Энэ бол таны сүүлийн үнэгүй шинэ бүтэн сорил.' }));
        st.appendChild(link('Өмнөх дүнгүүд', '#history?lvl=' + lvl));
        st.appendChild(link('Бие даан хийх', '#practice?lvl=' + lvl));
        kids.splice(kids.indexOf(introCard), 1, st, introCard);   // эрхтэй хүнд өөрийн төлөв, товч эхэнд (эцсийн шалгалт C-D8)
        if (!L.openAttempt) kids.push(card([el('p', { class: 'l2-mute', text: 'Бүтэн сорилын 4 хэсэг тус бүр өөрийн цагтай. Нэг хэсгээ дуусгаад завсарлаж, дараа нь үргэлжлүүлж болно. Нэг бүтэн сорилыг анх болон хоёр дахь удаа өгөхөд хиймэл оюун бичих хэсгийг шалгана.' })], 'l2-soft'));
      } else if (L.giftDone) {   // сургалтын 4 үнэгүй бүтэн сорил дууссан (эзэн 2026-12-05)
        var gd = card([el('h2', { text: 'Таны ' + G.n + ' үнэгүй бүтэн сорил дууссан' }),
          el('p', { text: 'Хуучин бэлгийн бүх бүтэн сорилоо та эхлүүлсэн байна. Насан туршийн эрх авбал өөрийн шатны бүтэн сорилуудыг дарааллаар нь өгч, нээсэн сорилоо хязгааргүй дахин өгнө.' }),
          el('p', { class: 'l2-mute', text: 'Үнэгүй бүтэн сорилуудаа хугацаагүй дахин өгч, «Бие даан хийх» хэсэгт давтаж болно.' })]);
        if (L.openAttempt) cont(gd);
        gd.appendChild(link(L.pendingOrder ? 'Төлбөрийн мэдээллээ харах' : 'Эрх авах — 39 900₮', L.pendingOrder ? '#buy?lvl=' + lvl : 'app.html#buy', !L.openAttempt));
        gd.appendChild(link('Өмнөх дүнгүүд', '#history?lvl=' + lvl));
        gd.appendChild(link('Бие даан хийх', '#practice?lvl=' + lvl));
        kids.push(gd);
      } else {
        var ex = card([el('h2', { text: 'Бүтэн сорил насан туршийн эрхэнд багтана' }),
          el('p', { text: 'Нэг эрх авбал бүх хичээл, тоглоом, толь бичиг насан туршдаа нээгдэж, өөрийн шатны бүтэн сорилууд дарааллаар нээгдэнэ. Нэг удаа 39 900₮ төлнө.' })]);
        if (L.openAttempt) cont(ex);
        ex.appendChild(link(L.pendingOrder ? 'Төлбөрийн мэдээллээ харах' : 'Эрх авах — 39 900₮', L.pendingOrder ? '#buy?lvl=' + lvl : 'app.html#buy', !L.openAttempt));
        ex.appendChild(L.had ? link('Өмнөх дүнгүүд', '#history?lvl=' + lvl) : link('10 жишээ асуулт үнэгүй хийх', '#sample?lvl=' + lvl));
        kids.push(ex);
      }
      shell(kids);
    });
  }

  /* ---------- Худалдан авах (Code.gs «Захиалга», Бүтээгдэхүүн = soril:A2) ---------- */
  function buy() {
    var lvl = lvlOf(params().q);
    if (!OPEN) { shell([intro(lvl), soon(lvl)]); return; }
    if (!get('token', null)) { var box = card([el('h1', { class: 'l2-h', text: LV[lvl].name + ' (' + LV[lvl].cefr + ') · «Сорил дадлага»' }), el('p', { text: 'Эрх авахын тулд эхлээд нэвтэрээрэй.' })]); shell([box]); signIn(box); return; }
    // 2026-12-06: тусдаа «Сорил дадлага» захиалга байхгүй. Сервер хуучин хүлээгдэж буй захиалгыг (байвал) буцаана, бусад үед 'included'.
    wait();
    api('order', { lvl: lvl }).then(function (r) {
      if (!r.ok) {
        if (r.error === 'auth') return buy();
        if (r.error === 'included') return shell([card([el('h1', { class: 'l2-h', text: 'Бүтэн сорил насан туршийн эрхэнд багтана' }), el('p', { text: r.message || '' }),
          link('Эрх авах — 39 900₮', 'app.html#buy', true), link('Буцах', '#?lvl=' + lvl)])]);
        return shell([card([el('h1', { class: 'l2-h', text: r.error === 'closed' ? 'Төлбөрийн хэсэг удахгүй нээгдэнэ' : 'Захиалга үүсгэж чадсангүй' }), el('p', { text: r.message || 'Дахин оролдоорой.' }),
          link('10 жишээ асуулт үнэгүй хийх', '#sample?lvl=' + lvl, true), link('Буцах', '#?lvl=' + lvl)])]);
      }
      var p = r.pay, copy = function (v, node) {   // хуулах боломжгүй хөтөчид бичвэрийг сонгоод гараар хуулахыг хэлнэ (sb_mn_ux 7)
        return btn('Хуулах', function (e) {
          var b = e.currentTarget, no = function () { try { var rg = doc.createRange(); rg.selectNodeContents(node); var s = global.getSelection(); s.removeAllRanges(); s.addRange(rg); } catch (x) {} b.textContent = 'Хуулж чадсангүй. Гараар хуулаарай.'; };
          try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { b.textContent = 'Хуулагдлаа'; }, no); else no(); } catch (x) { no(); }
        }, 'sr-copy');
      };
      var kv = function (k, v, c) { var b = el('b', { text: v }); return el('div', { class: 'sr-kv' }, [el('span', { text: k }), el('span', { class: 'sr-kvr' }, [b, c ? copy(v, b) : null])]); };
      var codeEl = el('span', { class: 'sr-code', text: r.code });
      shell([
        card([el('h1', { class: 'l2-h', text: LV[lvl].name + ' (' + LV[lvl].cefr + ') · «Сорил дадлага»' }), el('p', { class: 'sr-price', text: money(p.amount) }),
          el('p', { text: 'Эрхийн хугацаанд хүссэн тоогоороо бүтэн сорил өгнө. Өгсөн бүтэн сорил тань дахин шинээр гарахгүй.' + ((me && me.levels && me.levels[lvl] && me.levels[lvl].total) ? ' Одоогоор ' + me.levels[lvl].total + ' бүтэн сорил бэлэн байна.' : '') }),
          el('p', { class: 'l2-mute', text: aiCapText(me && me.aiPerDay) }),
          el('p', { class: 'l2-note', text: 'Төлбөрийг буцаан олгохгүй. Тиймээс эхлээд 10 жишээ асуултыг үнэгүй хийж үзээрэй.' }),
          (function (G) { return G && G.left > 0 ? el('p', { class: 'l2-note', id: 'sr-giftbuy', text: 'Танд сургалтын бэлэг болох ' + G.left + ' үнэгүй бүтэн сорил үлдсэн байна. Эхлээд тэдгээрийгээ ашиглаарай.' }) : null; })(me && me.levels && me.levels[lvl] && me.levels[lvl].gift)]),
        card([el('h2', { text: 'Шилжүүлэх данс' }),
          kv('Банк', p.bank || ''), kv('Данс', p.account || '', true), kv('Хүлээн авагч', p.accountName || ''), kv('Дүн', String(p.amount), true),
          el('h3', { text: 'Гүйлгээний утга' }), el('p', { html: 'Гүйлгээний утгад <b>зөвхөн энэ кодыг</b> бичээрэй:' }),
          el('div', { class: 'l2-row' }, [codeEl, copy(r.code, codeEl)]),
          el('p', { class: 'l2-note', text: 'Бид төлбөрийг 24 цагийн дотор шалгаж, эрхийг нээнэ. Нээгдмэгц танд цахим шуудангаар мэдэгдэнэ.' + (p.phone ? ' Асуулт байвал: ' + p.phone : '') }),
          el('p', { class: 'l2-mute', id: 'sr-wait', text: 'Төлбөр хүлээж байна… Энэ хуудас өөрөө шинэчлэгдэнэ.' })]),
        card([el('p', { text: 'Хүлээх хооронд 10 жишээ асуулт үнэгүй хийж болно.' }), link('10 жишээ асуулт хийх', '#sample?lvl=' + lvl)], 'l2-soft')
      ]);
      var n = 0;
      tick = setInterval(function () {
        if (++n > 120) { stopTick(); var w0 = doc.getElementById('sr-wait'); if (w0) w0.textContent = 'Хуудас өөрөө шинэчлэгдэхээ больсон. Эрх нээгдэхэд бид цахим шуудангаар мэдэгдэнэ. Дараа нь энэ хуудсыг дахин нээгээрэй.'; return; }
        api('me').then(function (m) { var x = m.ok && m.levels[lvl]; if (x && x.active && x.source !== 'gift' && !x.pendingOrder) { stopTick(); go('?lvl=' + lvl); } });   // бэлгийн эрх төлбөр биш
      }, 30000);
    });
  }

  /* ---------- Асуулт харуулах (бүтэн сорил, дадлага хоёуланд) ---------- */
  // item: {id,k,instr,q,opts|tokens}; val: одоогийн хариулт; onPick(v)
  function itemView(it, num, val, onPick, locked) {
    var box = el('div', { class: 'sr-item', id: 'it-' + it.id });
    if (it.instr) box.appendChild(el('p', { class: 'l2-mute', text: it.instr }));
    if (it.q) box.appendChild(el('p', { class: 'sr-q', lang: 'en', html: (num ? '<span class="sr-num">' + num + '.</span>' : '') + md(it.q) }));
    if (it.k === 'mcq') {
      var g = el('div', { role: 'group' });
      it.opts.forEach(function (o) {
        var b = el('button', { type: 'button', class: 'sr-opt' + (val === o ? ' sel' : ''), lang: 'en', text: o, 'aria-pressed': val === o ? 'true' : 'false' });
        if (locked) b.disabled = true;
        b.addEventListener('click', function () { [].forEach.call(g.children, function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); onPick(o, b); });
        g.appendChild(b);
      });
      box.appendChild(g);
    } else if (it.k === 'order') {
      if (num) box.insertBefore(el('p', { class: 'sr-q', html: '<span class="sr-num">' + num + '.</span>' }), box.children[1] || null);
      var built = el('div', { class: 'sr-built', lang: 'en', 'aria-label': 'Таны өгүүлбэр' }), pool = el('div', { class: 'sr-pool', lang: 'en' });
      var cur = Array.isArray(val) ? val.slice() : [];
      var draw = function () {
        built.innerHTML = ''; pool.innerHTML = '';
        var left = it.tokens.slice(); cur.forEach(function (w) { var i = left.indexOf(w); if (i >= 0) left.splice(i, 1); });
        cur.forEach(function (w, i) { var b = el('button', { type: 'button', text: w, 'aria-label': w + ' — буцааж авах' }); b.disabled = !!locked; b.onclick = function () { cur.splice(i, 1); draw(); onPick(cur.slice()); }; built.appendChild(b); });
        left.forEach(function (w) { var b = el('button', { type: 'button', text: w }); b.disabled = !!locked; b.onclick = function () { cur.push(w); draw(); onPick(cur.slice()); }; pool.appendChild(b); });
        if (!cur.length) built.appendChild(el('span', { class: 'l2-mute', text: 'Доорх үгсийг дарж өгүүлбэрээ бүтээгээрэй.' }));
      };
      draw(); box.appendChild(built); box.appendChild(pool);
    } else {
      var inp = el('input', { type: 'text', class: 'sr-in', lang: 'en', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', maxlength: '60', 'aria-label': 'Хариулт', value: val || '' });
      box.appendChild(el('p', { class: 'l2-mute sr-hint', text: 'Гарын хэлээ англи болгоод бичээрэй.' }));
      if (locked) inp.disabled = true;
      inp.addEventListener('input', function () { onPick(inp.value); });
      box.appendChild(inp);
    }
    return box;
  }
  function shown(v) { return v == null || v === '' ? '' : Array.isArray(v) ? v.join(' ') : String(v); }
  function okLocal(it, v) {
    if (v == null || v === '') return false;
    if (it.k === 'gap') { var n = function (s) { return String(s).replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase(); }; return (it.acc || [it.a]).map(n).indexOf(n(v)) >= 0; }
    if (it.k === 'order') return shown(v).replace(/\s+/g, ' ').trim() === it.a;
    return v === it.a;
  }
  // «Яагаад?» хэсэг: зөв хариулт, тайлбар, сонгосон буруу хариултын тайлбар, дүрэм, монгол хүний алдаа
  function whyView(it, your, pickWhy, okFlag) {
    var w = el('div', { class: 'sr-why' }), good = okFlag === undefined ? okLocal(it, your) : okFlag;
    if (your !== undefined) w.appendChild(el('p', { html: 'Таны хариулт: ' + (shown(your) ? (good ? '<b class="l2-good" lang="en">' + esc(shown(your)) + '</b>' : '<s lang="en">' + esc(shown(your)) + '</s>') : '«хариулаагүй»') }));
    w.appendChild(el('p', { html: 'Зөв хариулт: <b lang="en">' + esc(it.a) + '</b>' }));
    w.appendChild(el('p', { html: '<b>Яагаад?</b>' }));
    w.appendChild(el('p', { html: md(it.why) }));
    if (pickWhy) w.appendChild(el('p', { html: md(pickWhy) }));
    if (it.rule) w.appendChild(el('p', { class: 'l2-mute', html: '<b>Дүрэм:</b> ' + md(it.rule) }));
    if (it.mn_err) w.appendChild(el('p', { class: 'l2-note', html: md(it.mn_err) }));
    return w;
  }

  // Тэнцэхээс өмнөх дүн (v1.3): таны хариулт + товч зөвлөмж; зөв хариулт байхгүй
  function hintView(it) {
    var w = el('div', { class: 'sr-why' }), y = shown(it.your);
    w.appendChild(el('p', { html: 'Таны хариулт: ' + (y ? (it.ok ? '<b class="l2-good" lang="en">' + esc(y) + '</b>' : '<s lang="en">' + esc(y) + '</s>') : '«хариулаагүй»') }));
    if (!it.ok) w.appendChild(el('p', { html: it.hint ? '<b>Зөвлөмж:</b> ' + md(it.hint) : 'Асуултыг дахин анхааралтай уншаарай.' }));
    return w;
  }

  /* ---------- Сонсох: mp3, хоёр удаа ---------- */
  var player = null;
  // unlimited: дүнгийн хуудас болон «Бие даан хийх» хэсэгт хязгааргүй (sb_mn_ux 16)
  function audioBtn(src, plays, onPlay, unlimited) {
    var used = plays || 0, b = el('button', { type: 'button', class: 'l2-primary' }), msg = el('p', { class: 'l2-note', hidden: true });
    var label = function () { if (unlimited) { b.textContent = used ? '▶ Дахин сонсох' : '▶ Сонсох'; b.disabled = false; return; } b.textContent = used === 0 ? '▶ Сонсох' : used === 1 ? '▶ Дахин сонсох (1 удаа үлдсэн)' : 'Хоёр удаа сонссон'; b.disabled = used >= 2; };
    label();
    b.addEventListener('click', function () {
      if (used >= 2 && !unlimited) return;
      if (player) { try { player.pause(); } catch (e) {} }
      player = new Audio(src); b.disabled = true; b.textContent = 'Тоглуулж байна…';
      var done = function (ok) { if (ok) { used++; if (onPlay) onPlay(used); } label(); };
      player.onended = function () { done(true); };
      player.onerror = function () { msg.hidden = false; msg.textContent = 'Дуу ачаалагдсангүй. Интернэт холболтоо шалгаад дахин дараарай.'; done(false); };
      var p = player.play(); if (p && p.catch) p.catch(function () { msg.hidden = false; msg.textContent = 'Дуу тоглуулж чадсангүй. Утасныхаа дууг чангалаад дахин дараарай.'; done(false); });
    });
    return el('div', {}, [el('div', { class: 'l2-row' }, [b, unlimited ? null : el('span', { class: 'l2-mute', text: 'Хоёр удаа сонсож болно.' })]), msg]);
  }

  /* ---------- Бүтэн сорил ---------- */
  function start(lvl, o) {
    wait('Бүтэн сорилыг бэлтгэж байна…');
    api('start', { lvl: lvl, next: !!o.next, retake: o.retake || '' }, 45000).then(function (r) {
      if (!r.ok) {
        if (r.error === 'auth') return go('?lvl=' + lvl);
        var acc = r.error === 'expired' || r.error === 'noaccess' || r.error === 'giftdone';
        if (r.error === 'gate' && r.v) return shell([card([el('h1', { class: 'l2-h', text: 'Өмнөх бүтэн сорилоо дахин өгөөрэй' }), el('p', { text: r.message || '' }), btn('Дахин өгөх', function () { start(lvl, { retake: r.v }); }, 'l2-primary l2-wide'), link('Буцах', '#?lvl=' + lvl)])]);
        return shell([card([el('h1', { class: 'l2-h', text: r.error === 'none' ? 'Шинэ бүтэн сорил үлдээгүй' : r.error === 'giftdone' ? 'Үнэгүй бүтэн сорил дууссан' : 'Бүтэн сорил эхлүүлж чадсангүй' }), el('p', { text: r.message || 'Дахин оролдоорой.' }),
          r.error === 'none' ? link('Өмнөх дүнгүүд', '#history?lvl=' + lvl, true) : acc ? null : btn('Дахин оролдох', function () { start(lvl, o); }, 'l2-primary l2-wide'),
          acc ? link('Эрх авах — 39 900₮', 'app.html#buy', true) : null, link('Буцах', '#?lvl=' + lvl)])]);
      }
      A = r; A.lvl = lvl; A.off = r.now - Date.now();
      var loc = get('soril:' + r.attId, null) || {};
      A.ans = { gv: {}, rd: {}, ls: {} };
      ['gv', 'rd', 'ls'].forEach(function (p) { var s = (r.saved || {})[p] || {}, l = (loc.ans || {})[p] || {}; Object.keys(s).forEach(function (k) { A.ans[p][k] = s[k]; }); Object.keys(l).forEach(function (k) { A.ans[p][k] = l[k]; }); });
      A.wr = loc.wr || ((r.saved || {}).wr || {}).text || ''; A.done = loc.done || {};
      ['gv', 'rd', 'ls'].forEach(function (p) { if (Object.keys((r.saved || {})[p] || {}).length) A.done[p] = 1; });   /* өөр төхөөрөмжөөс үргэлжлүүлэхэд */ A.plays = loc.plays || {}; A.seq = Math.max(r.seq || 0, loc.seq || 0);
      var sent = r.recs || []; A.recs = {}; sent.forEach(function (id) { A.recs[id] = 'sent'; }); Object.keys(loc.recs || {}).forEach(function (k) { if (loc.recs[k] === 'self' || loc.recs[k] === 'sent') A.recs[k] = loc.recs[k]; });
      A.ps = r.ps || {};
      keep(); set('soril:cur', { attId: r.attId, lvl: lvl });
      go('run');
    });
  }
  function keep() { if (A) set('soril:' + A.attId, { ans: A.ans, wr: A.wr, done: A.done, plays: A.plays, seq: A.seq, recs: A.recs }); }
  function partDone(p) {
    if (p === 'wr') return words(A.wr) > 0;
    if (p === 'sp') return (A.tasks.sp || []).every(function (t) { return A.recs[t.id] && A.recs[t.id] !== 'fail'; });
    return !!A.done[p];
  }
  function saveServer(p) {
    if (!A || (p !== 'wr' && !A.ans[p]) || p === 'sp') return Promise.resolve();
    A.seq++; keep();
    return api('save', { attId: A.attId, part: p, ans: p === 'wr' ? { text: A.wr } : A.ans[p], seq: A.seq }, 20000);
  }
  function runMenu() {
    if (!A) { var cur = get('soril:cur', null); if (cur) return start(cur.lvl, {}); return go(''); }
    var list = el('div', { class: 'sr-parts' });
    PARTS.forEach(function (p) {
      var d = partDone(p.id);
      var b = el('button', { type: 'button', class: 'sr-part' + (d ? ' done' : '') }, [el('span', { text: p.mn + ' · ' + p.min + ' минут' }), el('span', { class: 'sr-st', text: d ? 'Хийсэн' : A.ps[p.id] ? 'Эхэлсэн' : 'Хийгээгүй' })]);
      b.addEventListener('click', function () {   // hash-аар: утасны «Буцах» товч хэсгүүд рүү буцаана (sb_mn_ux 12)
        if (!A.ps[p.id] && !partDone(p.id) && !global.confirm(p.mn + ': ' + partInfo(p.id) + p.min + ' минут. Эхлүүлсний дараа хугацаа зогсохгүй. Эхлэх үү?')) return;
        go('part-' + p.id);
      });
      list.appendChild(b);
    });
    var all = PARTS.every(function (p) { return partDone(p.id); });
    shell([card([
      el('h1', { class: 'l2-h', text: A.num + '-р бүтэн сорил' + (A.n > 1 ? ' (дахин өгч байна)' : '') }),
      el('p', { text: '4 хэсэг, нийт 45 минут орчим. Хэсэг хооронд завсарлаж болно. Хэсэг бүрийг эхлүүлэхэд цаг нь эхэлнэ.' }),
      A.ai ? el('p', { class: 'l2-mute', text: 'Бичих хэсгийг хиймэл оюун шалгаж санал өгнө.' }) : el('p', { class: 'l2-note', text: 'Энэ удаа бичих хэсгийг хиймэл оюун шалгахгүй. Илгээсний дараа жишээ хариулттай харьцуулж өөрөө шалгаарай.' }),
      list,
      el('button', { type: 'button', class: 'l2-primary l2-wide', text: 'Бүтэн сорилоо илгээх', on: { click: function () {
        if (!global.confirm(all ? 'Илгээсний дараа хариултаа өөрчлөх боломжгүй. Илгээх үү?' : 'Зарим хэсгийг дуусгаагүй байна. Хариулаагүй асуулт бурууд тооцогдоно. Илгээсний дараа хариултаа өөрчлөх боломжгүй. Илгээх үү?')) return;
        submit();
      } } }),
      el('p', { class: 'l2-mute', text: 'Хариулт тань энэ төхөөрөмжид хадгалагдана. Хуудсаа хаасан ч дараа нь үргэлжлүүлж болно.' })
    ])]);
  }
  function partInfo(p) {
    if (!A || !A.q) return '';
    if (p === 'gv') return A.q.gv.items.length + ' асуулт, ';
    if (p === 'rd' || p === 'ls') return A.q[p].sets.length + ' ' + (p === 'rd' ? 'бичвэр' : 'бичлэг') + ', ';
    if (p === 'wr') return '1 даалгавар, ';
    return (A.tasks.sp || []).length + ' даалгавар, ';
  }
  function answered(p) {
    var ids = p === 'gv' ? A.q.gv.items : [].concat.apply([], A.q[p].sets.map(function (s) { return s.items; }));
    var n = ids.filter(function (it) { var v = A.ans[p][it.id]; return v != null && v !== '' && !(Array.isArray(v) && !v.length); }).length;
    return n + '/' + ids.length;
  }
  function timerBar(p) {
    var cnt = el('span', { class: 'sr-cnt' });
    var bar = el('div', { class: 'sr-timer', role: 'timer', 'aria-live': 'off' }, [el('span', { text: PMN[p] }), cnt, el('span', { text: '…' })]);
    var limit = PARTS.filter(function (x) { return x.id === p; })[0].min * 60000, warned = false;
    var draw = function () {
      if (/^(gv|rd|ls)$/.test(p)) cnt.textContent = answered(p);
      if (!A.ps[p]) return;
      var left = A.ps[p] + limit - (Date.now() + A.off), s = Math.max(0, Math.round(left / 1000));
      bar.lastChild.textContent = left > 0 ? Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60 : 'Хугацаа дууссан';
      bar.className = 'sr-timer' + (left <= 0 ? ' over' : '');
      if (left <= 0 && !warned) {   // хугацаа дуусах агшинд нэг удаа (sb_mn_ux 25)
        warned = true;
        var c0 = root.querySelector('.l2-card'), had = root.querySelector('.sr-over');
        if (c0 && !had) c0.insertBefore(el('p', { class: 'l2-note sr-over', text: 'Энэ хэсгийн хугацаа дууслаа. Хариултаа шалгаад «Хэсгээ дуусгах» товчийг дараарай. Хариултыг «Хугацаа дууссаны дараа илгээсэн» гэж тэмдэглэнэ.' }), c0.children[1] || null);
      }
    };
    if (!A.ps[p]) api('part', { attId: A.attId, part: p }).then(function (r) { if (r && r.ok) { A.ps[p] = r.start; A.off = r.now - Date.now(); draw(); } else if (!A.ps[p]) { A.ps[p] = Date.now() + A.off; draw(); } });
    draw(); tick = setInterval(draw, 1000);
    return bar;
  }
  function overNote(p) {
    var limit = PARTS.filter(function (x) { return x.id === p; })[0].min * 60000;
    return A.ps[p] && Date.now() + A.off > A.ps[p] + limit ? el('p', { class: 'l2-note sr-over', text: 'Энэ хэсгийн хугацаа дууссан. Хариултаа илгээж болно, гэхдээ «Хугацаа дууссаны дараа илгээсэн» гэж тэмдэглэнэ.' }) : null;
  }
  function finishBtn(p) {
    return el('button', { type: 'button', class: 'l2-primary l2-wide', text: 'Хэсгээ дуусгах', on: { click: function (e) {
      var b = e.currentTarget; b.disabled = true; b.textContent = 'Хадгалж байна…';
      A.done[p] = 1; keep();
      saveServer(p).then(function () { go('run'); });
    } } });
  }
  function openPart(p) {
    var kids = [timerBar(p)], c = card([el('h1', { class: 'l2-h', text: PMN[p] })]), n = 0;
    var pick = function (part, id) { return function (v) { A.ans[part][id] = v; keep(); var cn = root.querySelector('.sr-cnt'); if (cn) cn.textContent = answered(part); }; };
    if (p === 'gv') A.q.gv.items.forEach(function (it) { c.appendChild(itemView(it, ++n, A.ans.gv[it.id], pick('gv', it.id))); });
    if (p === 'rd' || p === 'ls') {
      A.q[p].sets.forEach(function (s, si) {
        c.appendChild(el('h2', { text: (si + 1) + '-р ' + (p === 'rd' ? 'бичвэр' : 'бичлэг') }));
        if (p === 'rd') c.appendChild(el('div', { class: 'sr-text', lang: 'en', html: md(s.text) }));
        else c.appendChild(audioBtn(s.audio, A.plays[s.sid] || 0, function (u) { A.plays[s.sid] = u; keep(); }));
        s.items.forEach(function (it) { c.appendChild(itemView(it, ++n, A.ans[p][it.id], pick(p, it.id))); });
      });
    }
    if (p === 'wr') {
      var t = A.tasks.wr, ta = el('textarea', { class: 'sr-in', lang: 'en', 'aria-label': 'Таны хариулт', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'sentences', maxlength: '1500' }), wc = el('p', { class: 'sr-wc', 'aria-live': 'polite' });
      ta.value = A.wr;
      var cnt = function () { var w = words(ta.value); wc.textContent = 'Үгийн тоо: ' + w + ' (' + t.words[0] + '–' + t.words[1] + ' үг бичээрэй)'; wc.className = 'sr-wc' + (w && (w < t.words[0] || w > t.words[1] + 10) ? ' warn' : ''); };
      ta.addEventListener('input', function () { A.wr = ta.value.slice(0, 1500); keep(); cnt(); });
      ta.addEventListener('paste', function () { A.pasted = 1; });
      var FMT = { email: 'Цахим захидал', message: 'Богино зурвас', text: 'Богино бичвэр' };
      if (FMT[t.format]) c.appendChild(el('p', { class: 'sr-pill', text: FMT[t.format] }));
      c.appendChild(el('p', { text: t.task_mn }));
      c.appendChild(el('p', { lang: 'en', html: '<b>' + esc(t.task_en) + '</b>' }));
      c.appendChild(el('p', { text: 'Хариултдаа эдгээрийг оруулаарай:' }));
      c.appendChild(el('ul', { class: 'sr-ul' }, t.points.map(function (x, k) { return el('li', {}, [(t.points_mn && t.points_mn[k]) ? el('span', { text: t.points_mn[k] + ' ' }) : null, el('span', { class: 'l2-mute', lang: 'en', text: '(' + x + ')' })]); })));
      c.appendChild(ta); c.appendChild(wc); cnt();
    }
    if (p === 'sp') {
      c.appendChild(el('p', { text: 'Даалгавар бүрт бичлэг хийгээрэй. Эхлээд асуултыг уншаад бодоорой. Даалгавар бүрт хэдэн секунд ярихыг доор бичсэн.' }));
      A.tasks.sp.forEach(function (t, i) {
        var st = el('p', { class: 'l2-mute', 'aria-live': 'polite' }), box = el('div', { class: 'sr-item' });
        var pb = el('div');
        var label = function () {
          st.textContent = A.recs[t.id] === 'sent' ? 'Бичлэгийг хүлээн авлаа. Хүсвэл дахин бичлэг хийж болно.' : A.recs[t.id] === 'self' ? 'Бичлэг хийсэн. Илгээсний дараа жишээ хариулт гарна.' : A.recs[t.id] === 'fail' ? 'Бичлэгийг илгээж чадсангүй.' : 'Бичлэг хийгээгүй байна.';
          pb.innerHTML = '';
          if (URLS[t.id]) pb.appendChild(btn('▶ Бичлэгээ сонсох', function () { if (player) { try { player.pause(); } catch (e) {} } player = new Audio(URLS[t.id]); var q = player.play(); if (q && q.catch) q.catch(function () {}); }, 'l2-wide'));
          if (A.recs[t.id] === 'fail' && BLOBS[t.id]) pb.appendChild(btn('Дахин илгээх', function () { upload(t, BLOBS[t.id], st, label); }, 'l2-primary l2-wide'));
        };
        box.appendChild(el('h2', { text: (i + 1) + '-р даалгавар' }));
        box.appendChild(el('p', { text: t.task_mn }));
        box.appendChild(el('ul', { class: 'sr-ul', lang: 'en' }, t.prompt_en.map(function (x) { return el('li', { text: x }); })));
        box.appendChild(el('p', { class: 'l2-mute', text: 'Бичлэгийн дээд хугацаа: ' + (t.maxSec || 60) + ' секунд.' }));
        box.appendChild(btn('Бичлэг хийх', function () { record(t, st, label); }, 'l2-primary l2-wide'));
        box.appendChild(st); box.appendChild(pb); label();
        c.appendChild(box);
      });
      c.appendChild(btn('Микрофон ажиллахгүй байна, алгасах', function () {
        if (!global.confirm('Ярих хэсгийг алгасвал энэ хэсэг дүнгүй үлдэнэ. Алгасах уу?')) return;
        A.tasks.sp.forEach(function (t) { if (!A.recs[t.id]) A.recs[t.id] = 'skip'; }); keep(); go('run');
      }, 'l2-link'));
    }
    var on = overNote(p); if (on) c.insertBefore(on, c.children[1]);
    c.appendChild(finishBtn(p));
    c.appendChild(btn('Хэсгүүд рүү буцах', function () { keep(); go('run'); }, 'l2-wide'));
    kids.push(c);
    shell(kids);
    if (p === 'wr' && !TOUCH) { var lt = root.querySelector('textarea'); if (lt) lt.focus(); }   // утсанд гар гарч даалгаврыг халхлахгүй (sb_mn_ux 18)
  }
  var URLS = {}, BLOBS = {};   // бичлэгийг сорил дуустал энэ хуудсанд хадгална: сонсох, дахин илгээх (sb_mn_ux 21, 22)
  function record(t, st, label) {
    if (!global.ZTTRec) { st.textContent = 'Энэ хөтөч бичлэг хийх боломжгүй байна.'; return; }
    ZTTRec.record({ title: 'Ярих даалгавар', prompt: t.prompt_en.join(' '), maxSec: t.maxSec || 60, doneLabel: A.ai ? 'Илгээх' : 'Хадгалах' }).then(function (res) {
      if (!res || !res.ok || res.cancelled) return;
      if (res.blob) { try { if (URLS[t.id]) URL.revokeObjectURL(URLS[t.id]); URLS[t.id] = res.url || URL.createObjectURL(res.blob); } catch (e) {} }
      if (res.selfCheck || !res.blob || !A.ai) { A.recs[t.id] = 'self'; keep(); return label(); }
      BLOBS[t.id] = res;
      upload(t, res, st, label);
    });
  }
  function upload(t, res, st, label) {
      st.textContent = 'Бичлэгийг илгээж байна…';
      var conv = ZTTRec.toWav ? ZTTRec.toWav(res.blob).then(null, function () { return { blob: res.blob, mimeType: String(res.mimeType || res.blob.type).split(';')[0], durationSec: res.durationSec }; }) : Promise.resolve({ blob: res.blob, mimeType: res.mimeType, durationSec: res.durationSec });
      conv.then(function (w) {
        return new Promise(function (ok, bad) { var fr = new FileReader(); fr.onload = function () { var s = String(fr.result || ''); ok({ b64: s.slice(s.indexOf(',') + 1), w: w }); }; fr.onerror = bad; fr.readAsDataURL(w.blob); });
      }).then(function (x) {
        return api('rec', { attId: A.attId, taskId: t.id, audio: x.b64, mimeType: x.w.mimeType, durationSec: x.w.durationSec || res.durationSec }, 150000);
      }).then(function (r) {
        if (r && r.ok) { A.recs[t.id] = 'sent'; delete BLOBS[t.id]; keep(); label(); }
        else { A.recs[t.id] = A.recs[t.id] === 'sent' ? 'sent' : 'fail'; label(); st.textContent = (r && r.message) || 'Илгээж чадсангүй. «Дахин илгээх» товчийг дараарай.'; }
      }, function () { A.recs[t.id] = 'fail'; label(); st.textContent = 'Бичлэгийг уншиж чадсангүй. Дахин бичлэг хийгээрэй.'; });
  }
  function submit() {
    wait('Илгээж байна…');
    api('submit', { attId: A.attId, ans: A.ans, wrText: A.wr }, 60000).then(function (r) {
      if (!r.ok) {
        if (r.error === 'gone') { del('soril:' + A.attId); del('soril:cur'); }
        return shell([card([el('h1', { class: 'l2-h', text: 'Илгээж чадсангүй' }), el('p', { text: r.message || 'Хариулт тань энэ төхөөрөмжид хадгалагдсан. Дахин илгээгээрэй.' }),
          btn('Дахин илгээх', submit, 'l2-primary l2-wide'), link('Хэсгүүд рүү буцах', '#run')])]);
      }
      del('soril:' + A.attId); del('soril:cur');
      Object.keys(URLS).forEach(function (k) { try { URL.revokeObjectURL(URLS[k]); } catch (e) {} }); URLS = {}; BLOBS = {};
      var id = A.attId; A = null;
      showResult(r, id);
      try { history.replaceState(null, '', '#result?att=' + id); } catch (e) {}
    });
  }

  /* ---------- Дүн ---------- */
  function result() {
    var id = params().q.att; if (!id) return go('');
    wait(); api('result', { attId: id }).then(function (r) { if (!r.ok) return fail(r, '#history'); showResult(r, id); });
  }
  function fbList(notes) { return el('ul', { class: 'sr-ul sr-fb' }, (notes || []).map(function (n) { return el('li', { html: '<s lang="en">' + esc(n.wrong) + '</s> → <b lang="en">' + esc(n.right) + '</b><br>' + md(n.why) }); })); }
  function showResult(r, id) {
    var kids = [], first = r.n === 1;
    var top = card([el('h1', { class: 'l2-h', text: r.num + '-р бүтэн сорилын дүн' }),
      el('p', { class: 'l2-mute', text: (first ? 'Анх өгсөн дүн' : 'Дахин өгсөн дүн') + (r.date ? ' · ' + r.date : '') + (r.status === 'unfinished' ? ' · дуусгаагүй' : '') }),
      el('div', { class: 'sr-big', text: 'Дүн: ' + r.ov + '%' }),
      el('p', { class: 'l2-mute', id: 'sr-auto', text: 'Энэ дүнг автоматаар шалгадаг 3 хэсгээр (дүрэм ба үгийн сан, унших, сонсох) тооцлоо. Дараагийн бүтэн сорил нээгдэх нөхцөл (80%), зөв хариулт харагдах эсэхийг энэ дүнгээр шийднэ. Бичих хэсгийн дүн тусдаа, үүнд нөлөөлөхгүй.' })]);
    if (r.ai === 'pending') top.appendChild(el('p', { class: 'l2-note', text: AI_WAIT }));
    if (r.approx && r.ov >= 70) top.appendChild(el('p', { html: '<b>Таны ойролцоо түвшин: ' + esc((LV[r.lvl] || LV.A1).cefr) + '.</b> Дараагийн шатанд шилжих бэлэн эсэхийг мэдэхийн тулд 7 хоногийн дараа өөр бүтэн сорилыг анх өгөхдөө мөн 70 хувиас дээш аваарай. (70% нь шат ахих зөвлөмжийн босго; дараагийн бүтэн сорил нээгдэх босго 80%.)' }));
    if (r.late && r.late.length) top.appendChild(el('p', { class: 'l2-note', text: 'Хугацаа дууссаны дараа илгээсэн: ' + r.late.map(function (p) { return PMN[p]; }).join(', ') + '.' }));
    var BC = { 'Сайн': 'good', 'Дунд': 'mid', 'Илүү анхаарах': 'low', 'Анхаарах': 'low' };
    ['gv', 'rd', 'ls'].forEach(function (p) { var bd = r.bands[p] === 'Анхаарах' ? 'Илүү анхаарах' : r.bands[p]; top.appendChild(el('div', { class: 'sr-band' }, [el('span', { text: PMN[p] }), el('b', { class: BC[bd] || '', text: bd + (r.parts[p] == null ? '' : ' · ' + r.parts[p] + '%') })])); });
    top.appendChild(el('div', { class: 'sr-band' }, [el('span', { text: 'Бичих (тусдаа дүн)' }), el('b', { text: r.parts.wr == null ? (r.ai === 'pending' ? 'шалгаж байна' : 'дүнгүй') : r.parts.wr + ' / 10' })]));
    if (r.parts.sp != null) top.appendChild(el('div', { class: 'sr-band' }, [el('span', { text: 'Ярих (хуучин сорил)' }), el('b', { text: r.parts.sp + ' / 10' })]));
    top.appendChild(el('p', { class: 'l2-mute', text: 'Сайн: 80 ба түүнээс дээш хувь. Дунд: 50–79 хувь. Илүү анхаарах: 50 хувиас доош.' }));
    if (!first || r.seenShare > 25) top.appendChild(el('p', { class: 'l2-mute', text: 'Энэ бүтэн сорилын зарим асуултыг та өмнө харсан. Ахицаа харахдаа анх өгсөн дүнгээ түлхүү анхаараарай.' + (r.newScore != null ? ' Шинэ асуултын дүн: ' + r.newScore + '%.' : '') }));
    top.appendChild(el('p', { class: 'l2-mute', text: 'Манай сорилоор тооцсон дүн. Албан ёсны шалгалтын дүн биш.' }));
    kids.push(top);
    // илүү анхаарах сэдэв
    var miss = {}; r.items.forEach(function (it) { if (it.ok === false && it.part === 'gv') miss[it.topic] = (miss[it.topic] || 0) + 1; });
    var tops = Object.keys(miss).filter(function (t) { return r.topics && r.topics[t]; }).sort(function (a, b) { return miss[b] - miss[a]; }).slice(0, 3);   // нэргүй дотоод кодыг харуулахгүй
    if (tops.length) kids.push(card([el('h2', { text: 'Илүү анхаарах сэдэв' }), el('ul', { class: 'sr-ul' }, tops.map(function (t) { return el('li', { html: md(r.topics[t]) }); })),
      r.keyOpen === false ? null : link('Алдсан асуултаа давтах', '#practice?lvl=' + r.lvl + '&part=gv&mode=missed')], 'l2-soft'));
    // бичих (хуучин сорилд ярих)
    var aiNote = r.ai === 'pending' ? '' : r.ai === 'none-retake' ? 'Та энэ бүтэн сорилыг хоёроос олон удаа өгсөн тул хиймэл оюун бичих хэсгийг шалгаагүй. Жишээ хариулттай харьцуулж өөрөө шалгаарай.'
      : r.ai === 'none-cap' ? 'Хиймэл оюуны шалгах хязгаар (өдрийн эсвэл сарын) дууссан. Жишээ хариулттай харьцуулж өөрөө шалгаарай.' : r.ai === 'partial' ? 'Хиймэл оюун зарим хэсгийг шалгаж чадсангүй. Тэр хэсгийг жишээ хариулттай харьцуулж өөрөө шалгаарай.' : '';
    var w = card([el('h2', { text: 'Бичих' })]);
    if (aiNote) w.appendChild(el('p', { class: 'l2-note', text: aiNote }));
    if (r.tasks.wr) { w.appendChild(el('p', { text: r.tasks.wr.task_mn })); if (r.tasks.wr.points_mn && r.tasks.wr.points_mn.length) w.appendChild(el('ul', { class: 'sr-ul' }, r.tasks.wr.points_mn.map(function (x) { return el('li', { text: x }); }))); }
    if (r.wrText) { w.appendChild(el('h3', { text: 'Таны бичсэн' })); w.appendChild(el('div', { class: 'sr-text', lang: 'en', text: r.wrText })); }
    if (r.aiWr) {
      w.appendChild(el('p', { text: 'Хиймэл оюуны үнэлгээ: ' + r.aiWr.score + ' / 10' }));
      w.appendChild(el('ul', { class: 'sr-ul' }, r.aiWr.rows.map(function (v, i) { return el('li', { text: WROWS[i] + ': ' + v + ' / 5' }); })));
      if (r.aiWr.praise) w.appendChild(el('p', { text: r.aiWr.praise }));
      if (r.aiWr.notes && r.aiWr.notes.length) { w.appendChild(el('h3', { text: 'Засвар' })); w.appendChild(fbList(r.aiWr.notes)); }
      if (r.aiWr.corrected) { w.appendChild(el('h3', { text: 'Засварласан хувилбар' })); w.appendChild(el('div', { class: 'sr-text', lang: 'en', text: r.aiWr.corrected })); }
      if (r.aiWr.tip) w.appendChild(el('p', { class: 'l2-mute', text: r.aiWr.tip }));
    }
    if (r.tasks.wr && r.tasks.wr.model) { w.appendChild(el('h3', { text: 'Жишээ хариулт' })); w.appendChild(el('div', { class: 'sr-text', lang: 'en', html: esc(r.tasks.wr.model).replace(/\n/g, '<br>') })); }
    kids.push(w);
    var hasSp = (r.tasks.sp || []).length > 0;   // 2026-12-06: шинэ бүтэн сорилд ярих хэсэг байхгүй (хуучин дүнд л харуулна)
    var s = card([el('h2', { text: 'Ярих (хуучин сорил)' })]);
    if (aiNote) s.appendChild(el('p', { class: 'l2-note', text: aiNote }));
    r.tasks.sp.forEach(function (t, i) {
      var g = (r.aiSp || [])[i];
      s.appendChild(el('h3', { text: (i + 1) + '-р даалгавар' }));
      s.appendChild(el('ul', { class: 'sr-ul', lang: 'en' }, t.prompt_en.map(function (x) { return el('li', { text: x }); })));
      if (g && !g.missing) {
        s.appendChild(el('p', { text: 'Хиймэл оюуны үнэлгээ: ' + g.score + ' / 10' }));
        s.appendChild(el('ul', { class: 'sr-ul' }, g.rows.map(function (v, k) { return el('li', { text: SROWS[k] + ': ' + v + ' / 5' }); })));
        if (g.heard) { s.appendChild(el('p', { class: 'l2-mute', text: 'Хиймэл оюун таны яриаг ингэж сонслоо:' })); s.appendChild(el('p', { lang: 'en', text: '«' + g.heard + '»' })); }
        if (g.praise) s.appendChild(el('p', { text: g.praise }));
        if (g.notes && g.notes.length) s.appendChild(fbList(g.notes));
        if (g.pron && g.pron.length) s.appendChild(el('ul', { class: 'sr-ul' }, g.pron.map(function (x) { return el('li', { html: md(x) }); })));
        if (g.tip) s.appendChild(el('p', { class: 'l2-mute', text: g.tip }));
      }
      s.appendChild(el('p', { class: 'l2-mute', text: 'Жишээ хариулт:' }));
      s.appendChild(el('div', { class: 'sr-text', lang: 'en', text: t.model }));
    });
    if (hasSp) kids.push(s);
    // «Яагаад?»
    var rev = card([el('h2', { text: 'Асуултууд' })]), wrong = r.items.filter(function (it) { return !it.ok; });
    var locked = r.keyOpen === false;   // v1.3 (review B-M5): тэнцэхээс өмнө зөв хариулт харуулахгүй
    // v1.6 (зохицуулагч 2026-12-06): асуулт бүр ✓/✗ + алдсанд товч зөвлөмж. Хараахан тэнцээгүй бусад бүтэн сорилд ч гарах асуулт (shared) —
    // тэнцсэний дараа ч зөв хариулт, «Яагаад?», сонсох бичвэргүй (✓/✗ + зөвлөмж л)
    if (r.items.length) rev.appendChild(el('p', { text: wrong.length ? 'Алдсан асуулт: ' + wrong.length + '. ' + (locked ? 'Асуулт бүр дээр дарж товч зөвлөмжийг уншаарай.' : r.held ? 'Асуулт бүр дээр дарж «Яагаад?» тайлбар эсвэл товч зөвлөмжийг уншаарай.' : 'Асуулт бүр дээр дарж «Яагаад?» тайлбарыг уншаарай.') : 'Та бүх асуултад зөв хариуллаа!' }));
    if (r.held) rev.appendChild(el('p', { class: 'l2-note', id: 'sr-held', text: r.held + ' асуулт таны хараахан тэнцээгүй дараагийн бүтэн сорилуудад ч гарна. Тэдгээрийн зөв хариулт, «Яагаад?» тайлбар, сонсох асуултын бичлэгийн бичвэрийг тэр сорилуудад ' + (r.pass || 80) + '% ба түүнээс дээш авсны дараа харуулна. Энд таны хариулт зөв, буруу эсэх, товч зөвлөмж харагдана.' }));
    if (locked) rev.appendChild(el('p', { class: 'l2-note', id: 'sr-locked', text: 'Зөв хариулт, «Яагаад?» тайлбар энэ бүтэн сорилд ' + (r.pass || 80) + '% ба түүнээс дээш авсны дараа нээгдэнэ. Зөвлөмжийг уншаад дахин өгөөрэй. Дахин өгөхөд боломжтой бол тусгай өөр асуултууд, эс бөгөөс ижил асуултууд шинэ дараалалтай гарна.' }));
    try { if (global.ZTTMistakes) wrong.forEach(function (it) { var q = String(it.q || (it.tokens || []).join(' / ')).replace(/\*\*/g, ''); if (q) global.ZTTMistakes.add({ id: 's:' + (it.id || q.slice(0, 80)), en: q, mn: '', source: 'soril', lessonId: '' }); }); } catch (e) {}   // owner_layout v1: асуулт л (зөв хариултгүй)
    var addRev = function (it) {
      var d = el('details', { class: 'sr-rev' }, [el('summary', { lang: 'en', html: (it.ok ? '✓ ' : '✗ ') + md(it.q || (it.tokens || []).join(' / ')) })]);
      if (it.set && r.sets[it.set]) {
        var S = r.sets[it.set];
        if (S.text) d.appendChild(el('details', {}, [el('summary', { text: 'Бичвэрийг харах' }), el('div', { class: 'sr-text', lang: 'en', html: md(S.text) })]));
        if (S.say) d.appendChild(el('details', {}, [el('summary', { text: 'Бичлэгийн бичвэрийг харах' }), audioBtn(S.audio, 0, null, true), el('p', { class: 'sr-tr', lang: 'en', html: S.say.map(function (l) { return esc(l[0]) + ': ' + esc(l[1]); }).join('<br>') })]));
      }
      d.appendChild(it.locked ? hintView(it) : whyView(it, it.your == null ? '' : it.your, it.whyPick, it.ok));
      return d;
    };
    wrong.forEach(function (it) { rev.appendChild(addRev(it)); });
    var right = r.items.filter(function (it) { return it.ok; });
    if (right.length) { var more = btn('Зөв хариулсан асуултыг харах (' + right.length + ')', function () { right.forEach(function (it) { rev.insertBefore(addRev(it), more); }); more.parentNode.removeChild(more); }); rev.appendChild(more); }
    kids.push(rev);
    kids.push(card([link('Нүүр хуудас руу буцах', '#?lvl=' + r.lvl, true), link('Өмнөх дүнгүүд', '#history?lvl=' + r.lvl), link('Бие даан хийх', '#practice?lvl=' + r.lvl)]));
    shell(kids);
    if (r.ai === 'pending') {
      var tries = 0;
      var again = function () { poll = setTimeout(function () { if (params().page !== 'result' && params().page !== 'run') return; api('result', { attId: id }).then(function (x) { if (x.ok && x.ai !== 'pending') showResult(x, id); else if (++tries < 45) again(); }); }, 20000); };
      again();
    }
  }

  /* ---------- Түүх ---------- */
  function hist() {
    var lvl = lvlOf(params().q);
    if (!get('token', null)) return go('?lvl=' + lvl);
    wait(); api('history', { lvl: lvl }).then(function (r) {
      if (!r.ok) return fail(r);
      var kids = [card([el('h1', { class: 'l2-h', text: 'Өмнөх дүнгүүд' }), el('p', { class: 'l2-mute', text: LV[lvl].name + ' (' + LV[lvl].cefr + '). Ахицаа харахдаа анх өгсөн дүнгүүдээ харьцуулаарай.' })])];
      if (r.levelUp) kids.push(card([el('h2', { text: 'Дараагийн шатанд шилжих зөвлөмж' }), el('p', { html: '<b>Таны ойролцоо түвшин: ' + esc(LV[lvl].cefr) + '</b>' }),
        el('p', { text: 'Та ' + GEN[lvl] + ' 2 өөр бүтэн сорилд анх өгөхдөө дунджаар ' + r.levelUp.mean + ' хувь авлаа. Энэ нь 70 хувиас дээш тул ' + (LV[r.next] ? DAT[r.next] + ' (' + LV[r.next].cefr + ')' : 'дараагийн шатанд') + ' шилжихийг зөвлөж байна.' }),
        el('p', { class: 'l2-mute', text: '70% нь шат ахих зөвлөмжийн босго (2 өөр бүтэн сорилд анх өгсөн дүнгийн дундаж). Дараагийн бүтэн сорил нээгдэх босго нь 80%. Энэ бол манай сорилоор тооцсон ойролцоо дүн.' }),
        el('p', { class: 'l2-mute', text: LV[r.next] ? GEN[r.next] + ' «Сорил дадлага» эрхэнд тань нэмэлт төлбөргүй багтана. Бэлэн болмогц нэмэгдэнэ.' : '' })], 'l2-soft'));
      var list = card([]);
      if (!r.list.length) list.appendChild(el('p', { text: 'Та одоогоор бүтэн сорил өгөөгүй байна.' }));
      r.list.forEach(function (x) {
        var b = el('button', { type: 'button', class: 'sr-hist', 'data-ov': String(x.ov), 'data-st': String(x.status || '') }, [   /* libs v1: status.js */el('span', { text: x.num + '-р бүтэн сорил · ' + x.ov + '%' }), el('span', { class: 'sr-pill', text: x.n === 1 ? 'Анх өгсөн дүн' : 'Дахин өгсөн дүн' }),
          el('small', { text: x.date + (x.full ? '' : ' · бүрэн бус') + (x.status === 'unfinished' ? ' · дуусгаагүй' : '') + (x.ai === 'pending' ? ' · хиймэл оюун шалгаж байна' : '') })]);
        b.addEventListener('click', function () { go('result?att=' + x.attId); });
        list.appendChild(b);
      });
      kids.push(list);
      var L1 = me && me.levels && me.levels[lvl], gv = L1 && L1.gift ? L1.gift.vers || [] : [];
      var can = function (v) { return !L1 || (L1.active && L1.source !== 'gift') || gv.indexOf(v) >= 0; };   // зөвхөн бэлэгтэй бол бэлгийн бүтэн сорил
      var seen = {}, vers = r.list.filter(function (x) { if (seen[x.v] || !can(x.v)) return false; seen[x.v] = 1; return true; });
      if (vers.length) {
        var sel = el('select', { class: 'sr-in', 'aria-label': 'Дахин өгөх бүтэн сорил' }, vers.map(function (x) { return el('option', { value: x.v, text: x.num + '-р бүтэн сорил' }); }));
        kids.push(card([el('h2', { text: 'Дахин өгөх' }), el('p', { text: 'Өмнө өгсөн бүтэн сорилоо дахин өгч болно. Дахин өгөхөд боломжтой бол тусгай өөр асуултууд, эс бөгөөс ижил асуултууд шинэ дараалалтай гарна. Хиймэл оюун бичих хэсгийг зөвхөн эхний 2 удаад шалгана.' }), sel,
          btn('Дахин өгөх', function () {
            var L0 = me && me.levels && me.levels[lvl];
            if (L0 && L0.openAttempt && !global.confirm('Эхлүүлсэн бүтэн сорилыг тань дуусгаагүйд тооцож, хадгалсан хариултаар дүгнэнэ. Дахин өгөх үү?')) return;
            start(lvl, { retake: sel.value });
          }, 'l2-wide')]));
      }
      kids.push(link('Буцах', '#?lvl=' + lvl));
      shell(kids);
    });
  }

  /* ---------- «Бие даан хийх» ба үнэгүй жишээ ---------- */
  function practice() {
    var q = params().q, lvl = lvlOf(q);
    if (!get('token', null)) return go('?lvl=' + lvl);
    var part = /^(gv|rd|ls)$/.test(q.part) ? q.part : '', mode = q.mode === 'missed' ? 'missed' : 'part';
    if (!part) {
      return shell([card([el('h1', { class: 'l2-h', text: 'Бие даан хийх' }),
        el('p', { text: 'Та 80% ба түүнээс дээш авсан бүтэн сорилын асуултаас 10 асуулт гарна. Хариулт бүрийн дараа зөв хариулт, «Яагаад?» тайлбар шууд гарна.' }),
        link('Дүрэм ба үгийн сан', '#practice?lvl=' + lvl + '&part=gv', true), link('Унших', '#practice?lvl=' + lvl + '&part=rd'), link('Сонсох', '#practice?lvl=' + lvl + '&part=ls'),
        link('Алдсан асуултаа давтах', '#practice?lvl=' + lvl + '&part=gv&mode=missed'), link('Буцах', '#?lvl=' + lvl)])]);
    }
    wait(); api('practice', { lvl: lvl, part: part, mode: mode, topic: q.topic || '' }).then(function (r) {
      if (!r.ok) return fail(r, '#?lvl=' + lvl);
      if (!r.items.length) return shell([card([el('h1', { class: 'l2-h', text: 'Бие даан хийх' }), el('p', { text: r.empty ? (r.locked ? 'Бүтэн сорилдоо 80% ба түүнээс дээш авсны дараа тэр сорилын асуултаар бие даан давтана.' : 'Эхлээд нэг бүтэн сорил өгөөд илгээгээрэй. Дараа нь тэр асуултаараа бие даан хийж болно.') : mode === 'missed' ? 'Алдсан асуулт алга. Сайн байна!' : 'Энэ сэдвээр асуулт алга.' }), link('Буцах', '#practice?lvl=' + lvl)])]);
      var topics = r.topics || {};
      var head = [];
      if (part === 'gv' && mode !== 'missed') {
        var sel = el('select', { class: 'sr-in', 'aria-label': 'Сэдэв' }, [el('option', { value: '', text: 'Бүх сэдэв' })].concat(Object.keys(topics).map(function (k) { return el('option', { value: k, text: topics[k].replace(/\*\*/g, '') }); })));
        sel.value = q.topic || '';
        sel.addEventListener('change', function () { go('practice?lvl=' + lvl + '&part=gv&topic=' + encodeURIComponent(sel.value)); });
        sel.id = 'sr-topic'; head.push(el('label', { class: 'l2-mute', for: 'sr-topic', text: 'Сэдэв сонгох' }), sel);
      }
      runPractice(r.items, r.sets || {}, mode === 'missed' ? 'Алдсан асуултаа давтах' : 'Бие даан хийх: ' + PMN[part], head, '#practice?lvl=' + lvl);
    });
  }
  function sample() {
    var lvl = lvlOf(params().q);
    wait(); fetch('soril/' + lvl + '.sample.json?v=1').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      runPractice(d.items, {}, '10 жишээ асуулт', [el('p', { class: 'l2-mute', text: 'Эдгээр нь «Сорил дадлага» дахь дүрэм ба үгийн сангийн асуулттай ижил хэлбэртэй жишээ асуулт юм.' })], '#?lvl=' + lvl, lvl);
    }, function () { fail({ message: 'Асуултыг ачаалж чадсангүй. Интернэт холболтоо шалгаарай.' }, '#?lvl=' + lvl); });
  }
  function runPractice(items, sets, title, head, back, sampleLvl) {
    var i = 0, right = 0;
    var show = function () {
      if (i >= items.length) {
        return shell([card([el('h1', { class: 'l2-h', text: title }), el('div', { class: 'sr-big', text: right + ' / ' + items.length }),
          el('p', { text: sampleLvl ? 'Бүтэн сорил бүрт ийм 14 асуулт, мөн унших, сонсох, бичих хэсэг багтана.' : right === items.length ? 'Бүгдийг зөв хариуллаа!' : 'Алдсан асуултынхаа тайлбарыг дахин уншаад, дараа нь дахин хийгээрэй.' }),
          sampleLvl && OPEN ? link('Эрх авах — 39 900₮', 'app.html#buy', true) : null,
          btn(sampleLvl ? 'Дахин хийх' : 'Дахин 10 асуулт', function () { route(); }, sampleLvl ? 'l2-wide' : 'l2-primary l2-wide'), link('Буцах', back)])]);
      }
      var it = items[i], val = null, c = card([el('h1', { class: 'l2-h', text: title }), el('p', { class: 'l2-mute', text: (i + 1) + ' / ' + items.length })].concat(i === 0 ? head : []));
      if (it.set && sets[it.set]) {
        var S = sets[it.set];
        if (S.text) c.appendChild(el('div', { class: 'sr-text', lang: 'en', html: md(S.text) }));
        if (S.audio) c.appendChild(audioBtn(S.audio, 0, null, true));
      }
      var view = itemView(it, 0, null, function (v) { val = v; });   // сонголтыг «Шалгах» дарахад л шалгана (sb_mn_ux 23)
      c.appendChild(view);
      var res = el('div', { 'aria-live': 'polite' });
      var chk = btn('Шалгах', function () { if (val == null || val === '' || (Array.isArray(val) && !val.length)) { if (!global.confirm('Та хариулаагүй байна. Хариултыг харах уу?')) return; } check(); }, 'l2-primary l2-wide');
      c.appendChild(chk);
      c.appendChild(res);
      var checked = false;
      function check() {
        if (checked) return; checked = true;
        var ok = okLocal(it, val); if (ok) right++;
        try { if (global.ZTTMistakes) { var mq = String(it.q || (it.tokens || []).join(' / ')).replace(/\*\*/g, ''), mid = 's:' + (it.id || mq.slice(0, 80)); if (mq) { if (ok) global.ZTTMistakes.ok({ id: mid }); else global.ZTTMistakes.add({ id: mid, en: mq, mn: '', source: 'soril', lessonId: '' }); } } } catch (e) {}   // owner_layout v1
        [].forEach.call(view.querySelectorAll('button,input'), function (x) { x.disabled = true; if (x.classList.contains('sr-opt')) { if (x.textContent === it.a) x.classList.add('ok'); else if (x.textContent === val) x.classList.add('no'); } });
        if (chk.parentNode) chk.parentNode.removeChild(chk);
        res.appendChild(el('p', { class: ok ? 'l2-good' : 'l2-bad', html: '<b>' + (ok ? 'Зөв!' : 'Буруу') + '</b>' }));
        res.appendChild(whyView(it, val, it.k === 'mcq' && !ok && it.whyOpt ? it.whyOpt[val] : ''));
        if (it.set && sets[it.set] && sets[it.set].say && (i === items.length - 1 || items[i + 1].set !== it.set)) res.appendChild(el('p', { class: 'sr-tr', lang: 'en', html: sets[it.set].say.map(function (l) { return esc(l[0]) + ': ' + esc(l[1]); }).join('<br>') }));
        res.appendChild(btn(i + 1 < items.length ? 'Дараагийн асуулт' : 'Дүнгээ харах', function () { i++; show(); }, 'l2-primary l2-wide'));
      }
      shell([c]);
    };
    show();
  }

  /* ---------- Чиглүүлэгч ---------- */
  function route() {
    stopTick();
    var p = params().page;
    if (p === 'buy') return buy();
    if (p === 'sample') return sample();
    if (p === 'run') return runMenu();
    if (/^part-(gv|rd|ls|wr|sp)$/.test(p)) return A ? openPart(p.slice(5)) : runMenu();
    if (p === 'result') return result();
    if (p === 'history') return hist();
    if (p === 'practice') return practice();
    return home();
  }
  function startApp() {
    root = doc.getElementById('sr');
    global.addEventListener('hashchange', route);
    // Хуудас хаагдахаас өмнө нээлттэй хэсгийг сервер рүү хадгална (кэш, 6 цаг)
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && A) ['gv', 'rd', 'ls'].forEach(function (p) { if (A.ps[p] && !A.done[p]) saveServer(p); }); });
    route();
  }
  global.ZTT_SORIL = { _t: { okLocal: okLocal, words: words, md: md, params: params } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', startApp); else startApp();
})(window);
