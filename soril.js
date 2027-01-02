/* Zero to Talk — «Дасгал» (soril.js v1.3: эзэн 2026-12-06 — тусдаа бүтээгдэхүүн биш, насан туршийн нэг эрхэнд (39 900₮, content2/tools/pay_copy.py) багтана; review/offer_v2_log.md). Сервер: soril.gs (action 'soril'). Загвар: lesson2.css + soril.css.
   Хуудсууд (#): '' түвшний хуудас · buy?lvl= худалдан авах · sample?lvl= жишээ асуулт · run бүтэн сорил · part-<gv|rd|ls|wr|sp> хэсэг · result?att= дүн ·
   history түүх · practice «Бие даан хийх». Нэвтрэлт: Google (lesson2.html-тэй ижил токен ztt:token). Бичлэг: rec.js (ZTTRec).
   Хариулт, тайлбарыг сервер зөвхөн илгээсний дараа өгнө. Хариултаа энэ төхөөрөмжид (ztt:soril:<attId>) хадгалж, хэсэг бүрийн
   төгсгөлд сервер рүү илгээнэ. iOS 14 Safari: ?. ?? хэрэглээгүй.
   v2_soril_talk (2026-12-13): нүүр = «Дүрмийн сорил» (soril_gv.gs, action 'soril2'); хуучин бүтэн сорилын нүүр → #full «Бүтэн сорил» (код хэвээр). */
(function (global) {
  'use strict';
  var doc = global.document, C = global.ZTT_CONFIG || {};
  // Үнэ, «Эрх авах», нэвтрэлт зөвхөн «Дасгал» нээгдсэн үед: config.js SORIL_OPEN === true (байхгүй = хаалттай; review/site_fix_log.md H1)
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
  function shell(kids) { stopTick(); if (player) { try { player.pause(); } catch (e) {} player = null; } root.innerHTML = ''; kids.forEach(function (k) { if (k) root.appendChild(k); }); try { lvPos(); } catch (e) {} var h = root.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} } global.scrollTo(0, 0); }
  var LVB = null;   // site6b
  function lvPos() {
    if (!doc.getElementById('s6b-soril')) { var st = doc.createElement('style'); st.id = 's6b-soril'; st.textContent = '.zs-legend{display:none!important}.zs-b.zs-todo{display:none!important}html body .ol-lvlist.s6b-top{max-width:none!important;margin:10px 0 12px!important;padding:0!important;border:0!important;box-shadow:none!important;background:none!important}html body .ol-lvlist.s6b-top h2{font-size:16px;margin:0 0 6px}html body .ol-lvlist.s6b-top ul{display:flex!important;flex-wrap:wrap;gap:8px!important;margin:0!important}html body .ol-lvlist.s6b-top li{border:0!important;min-height:0}html body .ol-lvlist.s6b-top li a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border:1px solid #C9D6F2;border-radius:999px;text-decoration:none;font-size:15px;color:#1D4ED8;background:#fff}.ol-lvlist a[aria-current]{background:#DBE6FE!important;border-color:#2563EB!important;color:#1D4ED8}.sgv-gfb{margin:8px 0}'; (doc.head || doc.documentElement).appendChild(st); }
    LVB = LVB || doc.querySelector('.ol-lvlist'); if (!LVB || !root) return;
    var pg = params().page, h1 = root.querySelector('h1'), as = LVB.querySelectorAll('a'), i;
    LVB.hidden = !!root.querySelector('.sgv-lvcard');
    for (i = 0; i < as.length; i++) { if (new RegExp('lvl=' + (GL || 'A1') + '$').test(as[i].getAttribute('href') || '')) as[i].setAttribute('aria-current', 'true'); else as[i].removeAttribute('aria-current'); }
    if (pg === '' && h1 && h1.parentNode) {
      var after = h1.nextElementSibling && h1.nextElementSibling.classList.contains('ol-about') ? h1.nextElementSibling : h1;
      if (after.nextSibling !== LVB) after.parentNode.insertBefore(LVB, after.nextSibling);
      LVB.classList.add('s6b-top');
    } else {
      LVB.classList.remove('s6b-top');
      if (root.parentNode && root.nextSibling !== LVB) root.parentNode.insertBefore(LVB, root.nextSibling);
    }
  }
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
    if (global.ZTTIab && ZTTIab.inApp && ZTTIab.inApp() && global.ZTTMail) { ZTTMail.form(box, function () { if (done) done(); else route(); }, { first: true }); return; }   // 2027-01-02 эзэн: апп дотор заавар биш, шууд имэйлээр нэвтрэх
    var env = global.ZTTRec && ZTTRec.env ? ZTTRec.env() : {};
    if (env.inApp) {
      box.appendChild(el('p', { text: 'Энэ хэрэглүүр доторх хөтөчид Google бүртгэлээрээ нэвтрэх боломжгүй. Хуудсыг ' + (env.ios ? 'Safari' : env.android ? 'Chrome' : 'Chrome эсвэл Safari') + ' хөтчөөр нээгээд нэвтэрээрэй.' }));
      box.appendChild(btn('Хэрхэн нээх вэ?', function () { if (ZTTRec.inAppCard) ZTTRec.inAppCard({}); }, 'l2-primary l2-wide'));
      return;
    }
    var slot = el('div'); box.appendChild(slot);
    if (global.ZTTMail) ZTTMail.form(box, function () { if (done) done(); else route(); }, { title: 'Эсвэл имэйлээр нэвтрэх' });   // fix11
    var gfb = null; try { gfb = link('Google бүртгэлээр нэвтрэх', 'member.html#login', true); gfb.className += ' sgv-gfb'; box.insertBefore(gfb, slot); } catch (e) {}   // site6b товч зурагдтал нөөц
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
      try { if (gfb && gfb.parentNode && slot.firstChild) gfb.parentNode.removeChild(gfb); } catch (e) {}   // site6b
    })();
  }

  /* ---------- Түвшний хуудас ---------- */
  function intro(lvl, total, owner) {
    return card([
      el('h1', { class: 'l2-h', text: 'Бүтэн сорил: ' + LV[lvl].name + ' (' + LV[lvl].cefr + ')' }),
      el('p', { class: 'l2-note', html: 'Энэ бол унших, сонсох, бичих хэсэгтэй хуучин бүтэн сорил. Дүрэм, үгийн хэрэглээгээ шалгах бол <a href="#?lvl=' + (lvl === 'A2' || lvl === 'B1' || lvl === 'B2' ? lvl : 'A1') + '">Дүрмийн сорил</a> руу очоорой.' }),   // audit #5
      el('p', { text: 'Англи хэлээ бүтэн сорилоор шалгаж, алдаанаасаа суралцаарай.' }),
      el('ul', { class: 'sr-ul' }, [
        el('li', { text: 'Бүтэн сорил бүр дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй. Нийт 45 минут орчим. Ярих дадлагыг «Криста — ярианы багш» хэсгээр хийнэ. Хэсэг хооронд завсарлаж болно.' }),
        el('li', { text: 'Илгээсний дараа асуулт бүр дээр таны хариулт зөв, буруу эсэхийг харуулж, алдсан асуултад товч зөвлөмж өгнө. Тухайн бүтэн сорилд 80% ба түүнээс дээш авсны дараа зөв хариулт, «Яагаад?» гэсэн монгол тайлбар нээгдэнэ. Таны хараахан тэнцээгүй дараагийн бүтэн сорилуудад ч гарах асуултын зөв хариулт, тайлбарыг тэр сорилуудад тэнцсэний дараа харуулна. Дахин өгөхөд боломжтой бол тусгай өөр асуултууд, эс бөгөөс ижил асуултууд шинэ дараалалтай гарна.' }),
        el('li', { text: '80% гэдгийг зөвхөн автоматаар шалгадаг 3 хэсгийн (дүрэм ба үгийн сан, унших, сонсох) дүнгээр тооцно. Бичих хэсгийг хиймэл оюун шалгах боломжтой үед тусад нь /10 дүнгээр харуулна. Дараагийн сорил нээгдэхэд бичих хэсгийн дүн шаардлагагүй.' }),
        el('li', { text: 'Бичих даалгаварт хиймэл оюун шалгах боломжтой үед санал өгч, засварласан хувилбар харуулна.' }),
        el('li', { text: aiCapText(me && me.aiPerDay) }),
        el('li', { text: 'Эрхтэй бол түвшин тогтоох сорилоор тогтоосон шатныхаа бүтэн сорилыг дарааллаар нь өгнө. Дараагийнх нь өмнөхдөө 80% ба түүнээс дээш авсны дараа нээгдэнэ. Нээсэн сорилоо хязгааргүй дахин өгч, «Бие даан хийх» хэсэгт давтана.' + (OPEN && total ? ' Одоогоор ' + total + ' бүтэн сорил бэлэн байна.' : '') }),
        el('li', { text: '«Дасгал» насан туршийн эрхэнд багтана. Тусдаа төлбөргүй.' })
      ]),
      OPEN ? (owner ? null : el('p', { class: 'sr-price', text: 'Насан туршийн эрхэнд багтана · 39 900₮' })) : el('p', { class: 'l2-note', id: 'sr-soon', text: '«Дасгал» удахгүй нээгдэнэ. Нээгдэхэд манай Фэйсбүүк хуудсанд зарлана.' }),
      el('p', { class: 'l2-mute', text: 'Манай сорилоор тооцсон дүн. Албан ёсны шалгалтын дүн биш.' })
    ]);
  }
  // «Бүтэн сорил» хаалттай үед (SORIL_OPEN биш): нэвтрэлт, «Эрх авах»-гүй; Дүрмийн сорил руу чиглүүлнэ (audit #5)
  function soon(lvl) {
    return card([el('h2', { text: 'Бүтэн сорил удахгүй нээгдэнэ' }), el('p', { text: 'Одоогоор Дүрмийн сорилын 1-р сорилыг нэг удаа үнэгүй бүтэн өгч болно.' }),   // audit #5
      link('Дүрмийн сорил руу', '#?lvl=A1', true), link('Нүүр хуудас', 'index.html')], 'l2-soft');
  }
  function fullHome() {
    var q = params().q, lvl = lvlOf(q);
    if (!OPEN) { shell([intro(lvl), soon(lvl)]); return; }
    if (!get('token', null)) {
      var box = card([el('h2', { text: 'Эхлэхийн тулд нэвтэрээрэй' }), el('p', { text: 'Таны дүн, ахиц таны бүртгэлд хадгалагдана.' })]);
      shell([intro(lvl), box, card([el('h2', { text: 'Эхлээд үнэгүй туршиж үзэх үү?' }), el('p', { text: 'Дүрмийн сорилын 1-р сорилыг нэг удаа үнэгүй бүтэн өгч үзээрэй.' }), link('Дүрмийн сорил руу', '#?lvl=A1', true)], 'l2-soft')]);
      signIn(box);
      return;
    }
    wait();
    api('me').then(function (r) {
      if (!r.ok) { if (r.error === 'auth') return fullHome(); return fail(r); }
      me = r; var L = r.levels[lvl] || {};
      var introCard = intro(lvl, L.total, L.active && L.source === 'life'), kids = [introCard];
      if (!L.published) { kids.push(card([el('h2', { text: 'Энэ шат хараахан нээгдээгүй байна' }), el('p', { text: (LV[lvl] ? GEN[lvl] + ' «Дасгал» одоогоор хаалттай.' : 'Энэ шат одоогоор хаалттай.') + ' Одоогоор Анхан, Суурь, Дунд, Ахисан шатны сорил нээлттэй.' }), link('Анхан шатны сорил руу очих', '#full?lvl=A1', true), L.locked ? link('Өмнөх дүнгүүд', '#history?lvl=' + lvl) : null])); return shell(kids); }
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
        gd.appendChild(link(L.pendingOrder ? 'Төлбөрийн мэдээллээ харах' : 'Эрх авах — 39 900₮', L.pendingOrder ? '#buy?lvl=' + lvl : 'index.html?pay=les#une', !L.openAttempt));
        gd.appendChild(link('Өмнөх дүнгүүд', '#history?lvl=' + lvl));
        gd.appendChild(link('Бие даан хийх', '#practice?lvl=' + lvl));
        kids.push(gd);
      } else {
        var ex = card([el('h2', { text: 'Бүтэн сорил насан туршийн эрхэнд багтана' }),
          el('p', { text: 'Нэг эрх авбал бүх хичээл, тоглоом, толь бичиг насан туршдаа нээгдэж, өөрийн шатны бүтэн сорилууд дарааллаар нээгдэнэ. Нэг удаа 39 900₮ төлнө.' })]);
        if (L.openAttempt) cont(ex);
        ex.appendChild(link(L.pendingOrder ? 'Төлбөрийн мэдээллээ харах' : 'Эрх авах — 39 900₮', L.pendingOrder ? '#buy?lvl=' + lvl : 'index.html?pay=les#une', !L.openAttempt));
        ex.appendChild(L.had ? link('Өмнөх дүнгүүд', '#history?lvl=' + lvl) : link('Дүрмийн сорилыг үнэгүй өгөх', '#?lvl=A1'));
        kids.push(ex);
      }
      shell(kids);
    });
  }

  /* ---------- Худалдан авах (Code.gs «Захиалга», Бүтээгдэхүүн = soril:A2) ---------- */
  function buy() {
    var lvl = lvlOf(params().q);
    if (!OPEN) { shell([intro(lvl), soon(lvl)]); return; }
    if (!get('token', null)) { var box = card([el('h1', { class: 'l2-h', text: LV[lvl].name + ' (' + LV[lvl].cefr + ') · «Дасгал»' }), el('p', { text: 'Эрх авахын тулд эхлээд нэвтэрээрэй.' })]); shell([box]); signIn(box); return; }
    // 2026-12-06: тусдаа «Дасгал» захиалга байхгүй. Сервер хуучин хүлээгдэж буй захиалгыг (байвал) буцаана, бусад үед 'included'.
    wait();
    api('order', { lvl: lvl }).then(function (r) {
      if (!r.ok) {
        if (r.error === 'auth') return buy();
        if (r.error === 'included') return shell([card([el('h1', { class: 'l2-h', text: 'Бүтэн сорил насан туршийн эрхэнд багтана' }), el('p', { text: r.message || '' }),
          link('Эрх авах — 39 900₮', 'index.html?pay=les#une', true), link('Буцах', '#full?lvl=' + lvl)])]);
        return shell([card([el('h1', { class: 'l2-h', text: r.error === 'closed' ? 'Төлбөрийн хэсэг удахгүй нээгдэнэ' : 'Захиалга үүсгэж чадсангүй' }), el('p', { text: r.message || 'Дахин оролдоорой.' }),
          link('Дүрмийн сорилыг үнэгүй өгөх', '#?lvl=A1', true), link('Буцах', '#full?lvl=' + lvl)])]);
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
        card([el('h1', { class: 'l2-h', text: LV[lvl].name + ' (' + LV[lvl].cefr + ') · «Дасгал»' }), el('p', { class: 'sr-price', text: money(p.amount) }),
          el('p', { text: 'Эрхийн хугацаанд хүссэн тоогоороо бүтэн сорил өгнө. Өгсөн бүтэн сорил тань дахин шинээр гарахгүй.' + ((me && me.levels && me.levels[lvl] && me.levels[lvl].total) ? ' Одоогоор ' + me.levels[lvl].total + ' бүтэн сорил бэлэн байна.' : '') }),
          el('p', { class: 'l2-mute', text: aiCapText(me && me.aiPerDay) }),
          el('p', { class: 'l2-note', text: 'Төлбөрийг буцаан олгохгүй. Тиймээс эхлээд Дүрмийн сорилын 1-р сорилыг үнэгүй өгч үзээрэй.' }),
          (function (G) { return G && G.left > 0 ? el('p', { class: 'l2-note', id: 'sr-giftbuy', text: 'Танд сургалтын бэлэг болох ' + G.left + ' үнэгүй бүтэн сорил үлдсэн байна. Эхлээд тэдгээрийгээ ашиглаарай.' }) : null; })(me && me.levels && me.levels[lvl] && me.levels[lvl].gift)]),
        card([el('h2', { text: 'Шилжүүлэх данс' }),
          kv('Банк', p.bank || ''), kv('Данс', p.account || '', true), kv('Хүлээн авагч', p.accountName || ''), kv('Дүн', String(p.amount), true),
          el('h3', { text: 'Гүйлгээний утга' }), el('p', { html: 'Гүйлгээний утгад <b>зөвхөн энэ кодыг</b> бичээрэй:' }),
          el('div', { class: 'l2-row' }, [codeEl, copy(r.code, codeEl)]),
          el('p', { class: 'l2-note', text: 'Бид төлбөрийг ихэвчлэн 1 цагийн дотор шалгаж, эрхийг нээнэ (орой 22:00-аас хойш бол маргааш өглөө). Нээгдмэгц танд цахим шуудангаар мэдэгдэнэ.' + (p.phone ? ' Асуулт байвал: ' + p.phone : '') }),
          el('p', { class: 'l2-mute', id: 'sr-wait', text: 'Төлбөр хүлээж байна… Энэ хуудас өөрөө шинэчлэгдэнэ.' })]),
        card([el('p', { text: 'Хүлээх хооронд Дүрмийн сорил өгч болно.' }), link('Дүрмийн сорил руу', '#?lvl=A1')], 'l2-soft')
      ]);
      var n = 0;
      tick = setInterval(function () {
        if (++n > 120) { stopTick(); var w0 = doc.getElementById('sr-wait'); if (w0) w0.textContent = 'Хуудас өөрөө шинэчлэгдэхээ больсон. Эрх нээгдэхэд бид цахим шуудангаар мэдэгдэнэ. Дараа нь энэ хуудсыг дахин нээгээрэй.'; return; }
        api('me').then(function (m) { var x = m.ok && m.levels[lvl]; if (x && x.active && x.source !== 'gift' && !x.pendingOrder) { stopTick(); go('full?lvl=' + lvl); } });   // бэлгийн эрх төлбөр биш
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
        if (r.error === 'auth') return go('full?lvl=' + lvl);
        var acc = r.error === 'expired' || r.error === 'noaccess' || r.error === 'giftdone';
        if (r.error === 'gate' && r.v) return shell([card([el('h1', { class: 'l2-h', text: 'Өмнөх бүтэн сорилоо дахин өгөөрэй' }), el('p', { text: r.message || '' }), btn('Дахин өгөх', function () { start(lvl, { retake: r.v }); }, 'l2-primary l2-wide'), link('Буцах', '#full?lvl=' + lvl)])]);
        return shell([card([el('h1', { class: 'l2-h', text: r.error === 'none' ? 'Шинэ бүтэн сорил үлдээгүй' : r.error === 'giftdone' ? 'Үнэгүй бүтэн сорил дууссан' : 'Бүтэн сорил эхлүүлж чадсангүй' }), el('p', { text: r.message || 'Дахин оролдоорой.' }),
          r.error === 'none' ? link('Өмнөх дүнгүүд', '#history?lvl=' + lvl, true) : acc ? null : btn('Дахин оролдох', function () { start(lvl, o); }, 'l2-primary l2-wide'),
          acc ? link('Эрх авах — 39 900₮', 'index.html?pay=les#une', true) : null, link('Буцах', '#full?lvl=' + lvl)])]);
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
  function pmin(id) { var x = A && A.parts && A.parts[id]; return x && x.min ? Number(x.min) : PARTS.filter(function (q) { return q.id === id; })[0].min; }   // B2-SOR: шатны хугацаа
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
    if (!A) { var cur = get('soril:cur', null); if (cur) return start(cur.lvl, {}); return go('full'); }
    var list = el('div', { class: 'sr-parts' });
    PARTS.forEach(function (p) {
      var d = partDone(p.id);
      var b = el('button', { type: 'button', class: 'sr-part' + (d ? ' done' : '') }, [el('span', { text: p.mn + ' · ' + pmin(p.id) + ' минут' }), el('span', { class: 'sr-st', text: d ? 'Хийсэн' : A.ps[p.id] ? 'Эхэлсэн' : 'Хийгээгүй' })]);
      b.addEventListener('click', function () {   // hash-аар: утасны «Буцах» товч хэсгүүд рүү буцаана (sb_mn_ux 12)
        if (!A.ps[p.id] && !partDone(p.id) && !global.confirm(p.mn + ': ' + partInfo(p.id) + pmin(p.id) + ' минут. Эхлүүлсний дараа хугацаа зогсохгүй. Эхлэх үү?')) return;
        go('part-' + p.id);
      });
      list.appendChild(b);
    });
    var all = PARTS.every(function (p) { return partDone(p.id); });
    shell([card([
      el('h1', { class: 'l2-h', text: A.num + '-р бүтэн сорил' + (A.n > 1 ? ' (дахин өгч байна)' : '') }),
      el('p', { text: '4 хэсэг, нийт ' + PARTS.reduce(function (t, q) { return t + pmin(q.id); }, 0) + ' минут орчим. Хэсэг хооронд завсарлаж болно. Хэсэг бүрийг эхлүүлэхэд цаг нь эхэлнэ.' }),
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
    var limit = pmin(p) * 60000, warned = false;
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
    var limit = pmin(p) * 60000;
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
    var id = params().q.att; if (!id) return go('full');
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
    var fpct = r.ov != null ? r.ov : null, fln = { A1: 'Анхан шат', A2: 'Суурь шат', B1: 'Дунд шат', B2: 'Ахисан шат' }[r.lvl] || '';   // B1-SOR: Бүтэн сорилын дүнг хуваалцах
    if (fpct != null) { shPrep('Бүтэн сорил · ' + fln, Math.round(fpct) + '%', 'Дүрэм, унших, сонсох, бичих'); SHF = 'Англи хэлээ шалгалаа 📝\nZero to Talk-ийн Бүтэн сорилд' + (fln ? ' (' + fln + ')' : '') + ' ' + Math.round(fpct) + '% авлаа. Дүрэм, унших, сонсох, бичих 4 хэсэгтэй.\nТа хэдэн хувь авах вэ? 👇'; }
    kids.push(card([link('Нүүр хуудас руу буцах', '#full?lvl=' + r.lvl, true), link('Өмнөх дүнгүүд', '#history?lvl=' + r.lvl), link('Бие даан хийх', '#practice?lvl=' + r.lvl)].concat(fpct != null ? [shBtn('Би Zero to Talk-ийн Бүтэн сорилд (' + fln + ') ' + Math.round(fpct) + '% авлаа. Та ч оролдоод үзээрэй!', '#?lvl=' + (r.lvl === 'B2' || r.lvl === 'B1' || r.lvl === 'A2' ? r.lvl : 'A1'))] : [])));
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
    if (!get('token', null)) return go('full?lvl=' + lvl);
    wait(); api('history', { lvl: lvl }).then(function (r) {
      if (!r.ok) return fail(r);
      var kids = [card([el('h1', { class: 'l2-h', text: 'Өмнөх дүнгүүд' }), el('p', { class: 'l2-mute', text: LV[lvl].name + ' (' + LV[lvl].cefr + '). Ахицаа харахдаа анх өгсөн дүнгүүдээ харьцуулаарай.' })])];
      if (r.levelUp) kids.push(card([el('h2', { text: 'Дараагийн шатанд шилжих зөвлөмж' }), el('p', { html: '<b>Таны ойролцоо түвшин: ' + esc(LV[lvl].cefr) + '</b>' }),
        el('p', { text: 'Та ' + GEN[lvl] + ' 2 өөр бүтэн сорилд анх өгөхдөө дунджаар ' + r.levelUp.mean + ' хувь авлаа. Энэ нь 70 хувиас дээш тул ' + (LV[r.next] ? DAT[r.next] + ' (' + LV[r.next].cefr + ')' : 'дараагийн шатанд') + ' шилжихийг зөвлөж байна.' }),
        el('p', { class: 'l2-mute', text: '70% нь шат ахих зөвлөмжийн босго (2 өөр бүтэн сорилд анх өгсөн дүнгийн дундаж). Дараагийн бүтэн сорил нээгдэх босго нь 80%. Энэ бол манай сорилоор тооцсон ойролцоо дүн.' }),
        null], 'l2-soft'));   // audit #4 (мөр 57): бэлгийн мөр хассан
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
      kids.push(link('Буцах', '#full?lvl=' + lvl));
      shell(kids);
    });
  }

  /* ---------- «Бие даан хийх» ба үнэгүй жишээ ---------- */
  function practice() {
    var q = params().q, lvl = lvlOf(q);
    if (!get('token', null)) return go('full?lvl=' + lvl);
    var part = /^(gv|rd|ls)$/.test(q.part) ? q.part : '', mode = q.mode === 'missed' ? 'missed' : 'part';
    if (!part) {
      return shell([card([el('h1', { class: 'l2-h', text: 'Бие даан хийх' }),
        el('p', { text: 'Та 80% ба түүнээс дээш авсан бүтэн сорилын асуултаас 10 асуулт гарна. Хариулт бүрийн дараа зөв хариулт, «Яагаад?» тайлбар шууд гарна.' }),
        link('Дүрэм ба үгийн сан', '#practice?lvl=' + lvl + '&part=gv', true), link('Унших', '#practice?lvl=' + lvl + '&part=rd'), link('Сонсох', '#practice?lvl=' + lvl + '&part=ls'),
        link('Алдсан асуултаа давтах', '#practice?lvl=' + lvl + '&part=gv&mode=missed'), link('Буцах', '#full?lvl=' + lvl)])]);
    }
    wait(); api('practice', { lvl: lvl, part: part, mode: mode, topic: q.topic || '' }).then(function (r) {
      if (!r.ok) return fail(r, '#full?lvl=' + lvl);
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
      runPractice(d.items, {}, 'Жишээ асуулт', [el('p', { class: 'l2-mute', text: 'Эдгээр нь Дүрмийн сорилын асуулттай ижил хэлбэрийн жишээ асуулт юм.' })], '#full?lvl=' + lvl, lvl);
    }, function () { fail({ message: 'Асуултыг ачаалж чадсангүй. Интернэт холболтоо шалгаарай.' }, '#full?lvl=' + lvl); });
  }
  function runPractice(items, sets, title, head, back, sampleLvl) {
    var i = 0, right = 0;
    var show = function () {
      if (i >= items.length) {
        return shell([card([el('h1', { class: 'l2-h', text: title }), el('div', { class: 'sr-big', text: right + ' / ' + items.length }),
          el('p', { text: sampleLvl ? 'Дүрмийн сорил бүрт ийм 25 асуулт гарна.' : right === items.length ? 'Бүгдийг зөв хариуллаа!' : 'Алдсан асуултынхаа тайлбарыг дахин уншаад, дараа нь дахин хийгээрэй.' }),
          sampleLvl ? link('Дүрмийн сорил руу', '#?lvl=A1', true) : null,
          btn('Дахин хийх', function () { route(); }, sampleLvl ? 'l2-wide' : 'l2-primary l2-wide'), link('Буцах', back)])]);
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

  /* ---------- «Дүрмийн сорил» (v2_soril_talk 2026-12-13, эзэн 00:28 + 02:53; review/soril_v2_plan.md §6). Сервер: soril_gv.gs (action 'soril2').
     Хуудсууд (#): '' нүүр (танилцуулга, 3 шат + Холимог, Бие даан хийх, Бүтэн сорил) · gvrun 25 асуулт · gvres?att= дүн · gvh түүх ·
     gvp «Бие даан хийх» (дүрмүүд) · gvp?pt=<цэг> 15 асуулт. Түлхүүр клиентэд хэзээ ч ирэхгүй: бүх шалгалтыг сервер хийнэ.
     Бичвэр: GT (засах горимын id sgv.*; review/v2_soril_talk_texts.json, эзний засвар давамгайлна). ---------- */
  var GT = {"sgv.h1": "Дасгал", "sgv.lead": "Хичээлээр үзсэн дүрэм, үгийн хэрэглээгээ шалгах сорил. Хэр сайн эзэмшсэнээ мэдэж, алдаагаа монгол тайлбартай засна.", "sgv.how.h": "Сорил хэрхэн явагдах вэ?", "sgv.how.what": "Юуг шалгах вэ: англи хэлний дүрэм, үгийн хэрэглээ. Хариултаа сонгох, хоосон зайд үг бичих, үгсийг зөв дараалалд оруулах гэсэн 3 төрлийн асуулттай.", "sgv.how.n": "Нэг сорил {n} асуулттай, {m} минут орчим үргэлжилнэ. Асуултыг 5-аар нь хуудаслаж харуулна.", "sgv.how.new": "Оролдлого бүр шинэ хувилбар: асуултыг 300 гаруй асуултын сангаас тухай бүр шинээр сугална. Таны өмнө хараагүй асуулт түрүүлж гарна.", "sgv.how.stages": "3 сорил ба Холимог сорил: 1-р сорил (Бүлэг 0–4), 2-р сорил (Бүлэг 0–8), 3-р сорил (Бүлэг 0–12), дараа нь бүх дүрмийг холисон Холимог сорил.", "sgv.how.gate": "Сорилдоо {p}% ба түүнээс дээш авбал дараагийн сорил нээгдэнэ. Нээсэн сорилоо хэдэн ч удаа дахин өгч болно.", "sgv.how.res": "Дүн: илгээмэгц асуулт бүр дээр таны хариулт зөв (✓) эсвэл буруу (✗) гэж гарна. Тэнцэхээсээ өмнө алдсан асуултад зөв хариултыг хэлэлгүйгээр зөвлөмж өгнө. Тухайн сорилд {p}% авсны дараа зөв хариулт, «Яагаад?» тайлбар нээгдэнэ.", "sgv.how.prac": "Бие даан хийх: Дүрмийн сангийн дүрэм тус бүрээр {n} асуулт хийнэ. Хариулт бүрийг тэр дор нь шалгана.", "sgv.how.free": "Үнэгүй: 1-р сорилыг нэг удаа бүтэн өгч үзнэ. Дахин өгөх, 2, 3-р сорил, Холимог сорил, Бие даан хийх хэсэг насан туршийн эрхэнд багтана.", "sgv.how.mist": "Алдсан асуулт тань «Миний булан» дахь «Давтах зүйл» хэсэгт нэмэгдэнэ.", "sgv.how.full": "Унших, сонсох, бичих хэсэгтэй өмнөх бүтэн сорил «Бүтэн сорил» нэрээр доор хэвээр байна.", "sgv.official": "Манай сорилоор тооцсон дүн. Албан ёсны шалгалтын дүн биш.", "sgv.full.h": "Бүтэн сорил (унших, сонсох, бичихтэй)", "sgv.full.p": "Дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй бүтэн сорил. Өмнөх дүн, түүх тань хэвээр хадгалагдана.", "sgv.full.btn": "Бүтэн сорил руу орох", "sgv.stages.h": "Сорилууд", "sgv.st.best": "Шилдэг дүн: {p}% · {n} оролдлого", "sgv.st.passed": "Тэнцсэн", "sgv.st.low": "{p}%-иас доош", "sgv.st.todo": "Өгөөгүй", "sgv.cont": "Үргэлжлүүлэх", "sgv.again": "Дахин өгөх (шинэ асуултаар)", "sgv.start": "Эхлүүлэх", "sgv.locked": "{prev}д {p}% авбал нээгдэнэ", "sgv.freeused": "Үнэгүй оролдлогоо ашигласан. Дахин өгөх нь эрхэнд багтана.", "sgv.lifeonly": "Насан туршийн эрхэнд багтана.", "sgv.free1": "Нэвтэрвэл нэг удаа үнэгүй өгнө.", "sgv.free.left": "Танд 1-р сорилыг нэг удаа үнэгүй бүтэн өгөх боломж байна.", "sgv.free.used": "Та үнэгүй оролдлогоо ашигласан. Насан туршийн эрх авбал бүх сорилыг хязгааргүй, оролдлого бүрт шинэ асуулттай өгнө.", "sgv.buy": "Эрх авах — 39 900₮", "sgv.paysoon": "Төлбөрийн хэсэг удахгүй нээгдэнэ.", "sgv.hist": "Өмнөх дүнгүүд", "sgv.hist.none": "Та одоогоор Дүрмийн сорил өгөөгүй байна.", "sgv.hist.first": "Анх өгсөн", "sgv.prac.h": "Бие даан хийх", "sgv.prac.p": "Дүрмээ сонгоод {n} асуулт хийнэ. Хариулт бүрийг тэр дор нь шалгана. Тэнцсэн сорилынхоо асуултад зөв хариулт, «Яагаад?» тайлбар, бусад асуултад зөвлөмж гарна.", "sgv.prac.btn": "Дүрэм сонгох", "sgv.prac.g": "Дүрмийн сангийн дүрмүүд", "sgv.prac.x": "Бусад дүрэм", "sgv.prac.v": "Үгийн хэрэглээ", "sgv.prac.t": "Бие даан хийх: {t}", "sgv.prac.all": "Бүгдийг зөв хариуллаа!", "sgv.prac.end": "Алдсан асуултынхаа тайлбарыг дахин уншаад, дахин хийгээрэй.", "sgv.prac.more": "Дахин хийх", "sgv.prac.list": "Өөр дүрэм сонгох", "sgv.prac.check": "Шалгах", "sgv.prac.checking": "Шалгаж байна…", "sgv.prac.empty": "Та хариулаагүй байна. Шалгах уу?", "sgv.prac.ok": "Зөв!", "sgv.prac.no": "Буруу", "sgv.prac.lockednote": "Зөв хариулт тухайн сорилд тэнцсэний дараа нээгдэнэ.", "sgv.prac.nextq": "Дараагийн асуулт", "sgv.prac.sum": "Дүнгээ харах", "sgv.login.h": "Эхлэхийн тулд нэвтэрнэ үү", "sgv.login.p": "Нэвтэрвэл 1-р сорилыг нэг удаа үнэгүй бүтэн өгнө. Таны дүн бүртгэлд тань хадгалагдана.", "sgv.soon": "Дүрмийн сорил удахгүй нээгдэнэ. Нээгдэхэд манай Фэйсбүүк хуудсанд зарлана.", "sgv.confirm.next": "Эхлүүлсэн оролдлогыг тань хадгалсан хариултаар нь «дуусгаагүй» гэж дүгнэнэ. Шинийг эхлүүлэх үү?", "sgv.wait": "Асуултыг бэлтгэж байна…", "sgv.gate.h": "Энэ сорил хараахан нээгдээгүй", "sgv.free.h": "Үнэгүй оролдлого дууссан", "sgv.err.h": "Сорил эхлүүлж чадсангүй", "sgv.retry": "Дахин оролдох", "sgv.back": "Дүрмийн сорил руу буцах", "sgv.run.q": "Асуулт {a}–{b} / {n}", "sgv.run.done": "Хариулсан: {k}/{n}", "sgv.run.over": "Хугацаа дууссан", "sgv.run.overnote": "Хугацаа дууслаа. Хариултаа шалгаад илгээгээрэй. Дүн тань тоологдох бөгөөд «хугацаа хэтэрсэн» гэж тэмдэглэнэ.", "sgv.run.again": "(дахин)", "sgv.run.prev": "‹ Өмнөх", "sgv.run.next": "Дараах ›", "sgv.run.send": "Сорилоо илгээх", "sgv.run.keep": "Хариулт тань энэ төхөөрөмжид хадгалагдана. Хуудсаа хаасан ч дараа нь үргэлжлүүлж болно.", "sgv.confirm.miss": "{k} асуултад хариулаагүй байна. Хариулаагүй асуулт буруу тооцогдоно. Илгээх үү?", "sgv.confirm.send": "Илгээсний дараа хариултаа өөрчлөх боломжгүй. Илгээх үү?", "sgv.sending": "Илгээж байна…", "sgv.err.send": "Илгээж чадсангүй", "sgv.err.sendp": "Хариулт тань энэ төхөөрөмжид хадгалагдсан. Дахин илгээгээрэй.", "sgv.resend": "Дахин илгээх", "sgv.back.run": "Асуулт руу буцах", "sgv.res.h": "{s}ын дүн", "sgv.res.nth": "{n} дахь оролдлого", "sgv.res.unfin": "дуусгаагүй", "sgv.res.big": "Дүн: {p}% ({r}/{n})", "sgv.res.pass": "Баяр хүргэе! Та тэнцлээ. {next} нээгдлээ.", "sgv.res.passlast": "Баяр хүргэе! Та тэнцлээ.", "sgv.res.fail": "Дараагийн сорил нээгдэхэд {p}% хэрэгтэй. Зөвлөмжийг уншаад дахин өгөөрэй. Дахин өгөхөд шинэ асуулт гарна.", "sgv.res.late": "Хугацаа хэтэрсний дараа илгээсэн.", "sgv.res.pts": "Дүрэм тус бүрээр", "sgv.res.lib": "Дүрмийн сангаас дахин унших", "sgv.res.q": "Асуултууд", "sgv.res.wrong": "Алдсан асуулт: {k}. Асуулт дээр дарж тайлбарыг уншаарай.", "sgv.res.allok": "Та бүх асуултад зөв хариуллаа!", "sgv.res.locked": "Зөв хариулт, «Яагаад?» тайлбар {s}д {p}% ба түүнээс дээш авсны дараа нээгдэнэ. Одоогоор алдсан асуултад зөвлөмж гарна.", "sgv.res.locked2": "Таны тэнцсэн сорилын асуултад зөв хариулт, «Яагаад?» тайлбар гарлаа. Бусад асуултынх тухайн сорилд {p}% авсны дараа нээгдэнэ.", "sgv.res.next": "Дараагийн сорил: {next}", "sgv.a2.h1": "Дасгал: Суурь шат (A2)", "sgv.a2.lead": "Суурь шатны хичээлээр үзсэн дүрэм, үгийн хэрэглээгээ шалгах сорил. Хэр сайн эзэмшсэнээ мэдэж, алдаагаа монгол тайлбартай засна.", "sgv.a2.how.stages": "Суурь шатны 3 сорил ба Холимог сорил: 1-р сорил (Бүлэг 0–4), 2-р сорил (Бүлэг 0–8), 3-р сорил (Бүлэг 0–12), дараа нь бүх дүрмийг холисон Холимог сорил.", "sgv.a2.how.prac": "Бие даан хийх: Суурь шатны дүрэм тус бүрээр {n} асуулт хийнэ. Хариулт бүрийг тэр дор нь шалгана.", "sgv.a2.free.left": "Танд Суурь шатны 1-р сорилыг нэг удаа үнэгүй бүтэн өгөх боломж байна.", "sgv.a2.prac.g": "Суурь шатны дүрмүүд", "sgv.a2.soon": "Суурь шатны Дүрмийн сорил хичээлүүдтэйгээ хамт нээгдэнэ.", "sgv.a2.full.p": "Суурь шатны дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй бүтэн сорил. Өмнөх дүн, түүх тань хэвээр хадгалагдана.", "sgv.a2.back": "Суурь шатны Дүрмийн сорил руу буцах", "sgv.lv.h": "Аль шатны сорил өгөх вэ?", "sgv.lv.a1": "Анхан шат (A1)", "sgv.lv.a2": "Суурь шат (A2)", "_stages": [{"id": "s1", "name": "1-р сорил", "range": "Бүлэг 0–4"}, {"id": "s2", "name": "2-р сорил", "range": "Бүлэг 0–8"}, {"id": "s3", "name": "3-р сорил", "range": "Бүлэг 0–12"}, {"id": "mix", "name": "Холимог сорил", "range": "Бүлэг 0–12, бүх дүрэм холимог"}]};   /*GTX*/
  function gk(k) { var a = (GL === 'A2' || GL === 'B1' || GL === 'B2') && /^sgv\./.test(k) ? 'sgv.' + GL.toLowerCase() + '.' + k.slice(4) : ''; return a && GT[a] != null ? a : k; }   // B1-SOR: Дунд шатны бичвэр sgv.b1.*   // S-SOR A2: Суурь шатны бичвэр (засах горимд өөрийн id)
  function gt(k, o) { k = gk(k); var s = GT[k] != null ? String(GT[k]) : k; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  function zb(tag, k, o, cls) { var a = { 'data-zb': gk(k), text: gt(k, o) }; if (o) a['data-zbt'] = GT[gk(k)]; if (cls) a['class'] = cls; return el(tag, a); }
  var G = null, GX = null, gvTick = null;   // G: серверийн 'me'; GX: явагдаж буй оролдлого
  /* S-SOR A2 (2026-12-13, review/a2_sides/log_S-SOR.md): шат GL = 'A1' (анхдагч) | 'A2'. ?lvl= холбоосоор, бусад хуудас сүүлийн шатаа санана;
     lvl-гүй нүүр (#, #?…) = Анхан шат. Суурь шатны бичвэр: GT['sgv.a2.…'] (байхгүй бол ерөнхий бичвэр). */
  var GL = 'A1';
  (function () { var A = {"sgv.a2.h1": "Дасгал: Суурь шат (A2)", "sgv.a2.lead": "Суурь шатны хичээлээр үзсэн дүрэм, үгийн хэрэглээгээ шалгах сорил. Хэр сайн эзэмшсэнээ мэдэж, алдаагаа монгол тайлбартай засна.", "sgv.a2.how.stages": "Суурь шатны 3 сорил ба Холимог сорил: 1-р сорил (Бүлэг 0–4), 2-р сорил (Бүлэг 0–8), 3-р сорил (Бүлэг 0–12), дараа нь бүх дүрмийг холисон Холимог сорил.", "sgv.a2.how.prac": "Бие даан хийх: Суурь шатны дүрэм тус бүрээр {n} асуулт хийнэ. Хариулт бүрийг тэр дор нь шалгана.", "sgv.a2.free.left": "Танд Суурь шатны 1-р сорилыг нэг удаа үнэгүй бүтэн өгөх боломж байна.", "sgv.a2.prac.g": "Суурь шатны дүрмүүд", "sgv.a2.soon": "Суурь шатны Дүрмийн сорил хичээлүүдтэйгээ хамт нээгдэнэ.", "sgv.a2.full.p": "Суурь шатны дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй бүтэн сорил. Өмнөх дүн, түүх тань хэвээр хадгалагдана.", "sgv.a2.back": "Суурь шатны Дүрмийн сорил руу буцах", "sgv.lv.h": "Аль шатны сорил өгөх вэ?", "sgv.lv.a1": "Анхан шат (A1)", "sgv.lv.a2": "Суурь шат (A2)"}; Object.keys(A).forEach(function (k) { if (GT[k] == null) GT[k] = A[k]; }); GT._stagesA2 = [{"id": "s1", "name": "1-р сорил", "range": "Суурь шат, Бүлэг 0–4"}, {"id": "s2", "name": "2-р сорил", "range": "Суурь шат, Бүлэг 0–8"}, {"id": "s3", "name": "3-р сорил", "range": "Суурь шат, Бүлэг 0–12"}, {"id": "mix", "name": "Холимог сорил", "range": "Суурь шат, Бүлэг 0–12, бүх дүрэм холимог"}]; })();
  function gvLv() {
    var q = params(), l = q.q.lvl;
    if (l === 'A1' || l === 'A2' || l === 'B1' || l === 'B2') { GL = l; set('sgv:lvl', l); }   // B1-SOR; B2-SOR
    else if (q.page === '') { GL = 'A1'; set('sgv:lvl', 'A1'); }
    else { var sl = get('sgv:lvl', null); GL = sl === 'A2' || sl === 'B1' || sl === 'B2' ? sl : GL; }   // B1-SOR; B2-SOR
    return GL;
  }
  (function () { var B = {"sgv.b1.h1": "Дасгал: Дунд шат (B1)", "sgv.b1.lead": "Дунд шатны хичээлээр үзсэн дүрэм, үгийн хэрэглээгээ шалгах сорил. Хэр сайн эзэмшсэнээ мэдэж, алдаагаа монгол тайлбартай засна.", "sgv.b1.how.stages": "Дунд шатны 3 сорил ба Холимог сорил: 1-р сорил (Бүлэг 0–4), 2-р сорил (Бүлэг 0–8), 3-р сорил (Бүлэг 0–12), дараа нь бүх дүрмийг холисон Холимог сорил.", "sgv.b1.how.prac": "Бие даан хийх: Дунд шатны дүрэм тус бүрээр {n} асуулт хийнэ. Хариулт бүрийг тэр дор нь шалгана.", "sgv.b1.free.left": "Танд Дунд шатны 1-р сорилыг нэг удаа үнэгүй бүтэн өгөх боломж байна.", "sgv.b1.prac.g": "Дунд шатны дүрмүүд", "sgv.b1.soon": "Дунд шатны Дүрмийн сорил хичээлүүдтэйгээ хамт нээгдэнэ.", "sgv.b1.full.p": "Дунд шатны дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй бүтэн сорил.", "sgv.b1.back": "Дунд шатны Дүрмийн сорил руу буцах", "sgv.lv.b1": "Дунд шат (B1)"}; Object.keys(B).forEach(function (k) { if (GT[k] == null) GT[k] = B[k]; }); GT._stagesB1 = [{"id": "s1", "name": "1-р сорил", "range": "Дунд шат, Бүлэг 0–4"}, {"id": "s2", "name": "2-р сорил", "range": "Дунд шат, Бүлэг 0–8"}, {"id": "s3", "name": "3-р сорил", "range": "Дунд шат, Бүлэг 0–12"}, {"id": "mix", "name": "Холимог сорил", "range": "Дунд шат, Бүлэг 0–12, бүх дүрэм холимог"}]; })();   // B1-SOR
  (function () { var B = {"sgv.b2.h1": "Дасгал: Ахисан шат (B2)", "sgv.b2.lead": "Ахисан шатны хичээлээр үзсэн дүрэм, үгийн хэрэглээгээ шалгах сорил. Хэр сайн эзэмшсэнээ мэдэж, алдаагаа монгол тайлбартай засна.", "sgv.b2.how.stages": "Ахисан шатны 3 сорил ба Холимог сорил: 1-р сорил (Бүлэг 0–4), 2-р сорил (Бүлэг 0–8), 3-р сорил (Бүлэг 0–12), дараа нь бүх дүрмийг холисон Холимог сорил.", "sgv.b2.how.prac": "Бие даан хийх: Ахисан шатны дүрэм тус бүрээр {n} асуулт хийнэ. Хариулт бүрийг тэр дор нь шалгана.", "sgv.b2.free.left": "Танд Ахисан шатны 1-р сорилыг нэг удаа үнэгүй бүтэн өгөх боломж байна.", "sgv.b2.prac.g": "Ахисан шатны дүрмүүд", "sgv.b2.soon": "Ахисан шатны Дүрмийн сорил хичээлүүдтэйгээ хамт нээгдэнэ.", "sgv.b2.full.p": "Ахисан шатны дүрэм ба үгийн сан, унших, сонсох, бичих гэсэн 4 хэсэгтэй бүтэн сорил.", "sgv.b2.back": "Ахисан шатны Дүрмийн сорил руу буцах", "sgv.lv.b2": "Ахисан шат (B2)"}; Object.keys(B).forEach(function (k) { if (GT[k] == null) GT[k] = B[k]; }); GT._stagesB2 = [{"id": "s1", "name": "1-р сорил", "range": "Ахисан шат, Бүлэг 0–4"}, {"id": "s2", "name": "2-р сорил", "range": "Ахисан шат, Бүлэг 0–8"}, {"id": "s3", "name": "3-р сорил", "range": "Ахисан шат, Бүлэг 0–12"}, {"id": "mix", "name": "Холимог сорил", "range": "Ахисан шат, Бүлэг 0–12, бүх дүрэм холимог"}]; })();   // B2-SOR
  function gvQ() { return GL === 'A1' ? '' : '?lvl=' + GL; }   // B1-SOR   // A1 холбоос өмнөх шигээ
  function gvLvCard(r) {   // шат сонгох: Суурь шат сервер нээлттэй гэсэн үед (эзэн / A2_OPEN) эсвэл одоо Суурь шат дээр байхад
    var b1o = (r && r.levels && r.levels.B1 && r.levels.B1.open) || GL === 'B1';   // B1-SOR
    var b2o = (r && r.levels && r.levels.B2 && r.levels.B2.open) || GL === 'B2';   // B2-SOR
    if (!((r && r.levels && r.levels.A2 && r.levels.A2.open) || GL === 'A2' || b1o || b2o)) return null;
    return card([el('h2', { 'data-zb': gk('sgv.lv.h'), text: gt('sgv.lv.h') }), el('div', { 'class': 'l2-row sgv-lv' }, [
      link(gt('sgv.lv.a1'), '#?lvl=A1', GL === 'A1'), link(gt('sgv.lv.a2'), '#?lvl=A2', GL === 'A2')].concat(b1o ? [link(gt('sgv.lv.b1'), '#?lvl=B1', GL === 'B1')] : [], b2o ? [link(gt('sgv.lv.b2'), '#?lvl=B2', GL === 'B2')] : []))], 'l2-soft sgv-lvcard');
  }
  function api2(op, data, ms) {
    if (!C.API_URL) return Promise.resolve({ ok: false, error: 'noapi', message: 'Тохиргоо дутуу байна. Бидэнд мэдэгдээрэй.' });
    var body = { action: 'soril2', op: op, token: get('token', null), lvl: GL };
    Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    var ctl = null, tm = null; try { if (global.AbortController) ctl = new AbortController(); } catch (e) { ctl = null; }
    var o = { method: 'POST', body: JSON.stringify(body) };
    if (ctl) { o.signal = ctl.signal; tm = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 30000); }
    return fetch(C.API_URL, o).then(function (r) { return r.text(); }).then(function (t) {
      clearTimeout(tm);
      var j; try { j = JSON.parse(t); } catch (e) { return { ok: false, error: 'busy', retry: true, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
      if (j && j.error === 'auth') { del('token'); del('me'); }
      return j;
    }, function () { clearTimeout(tm); return { ok: false, error: 'net', retry: true, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function gvSoon(r) { return !r || r.error === 'unknown' || r.error === 'soon' || r.error === 'noapi' || r.error === 'bad'; }
  function gvPay() { return C.L2_PAY_LIVE === true && !(G && G.payOpen === false); }
  function gvBuy(primary) { return gvPay() ? link(gt('sgv.buy'), 'index.html?pay=les#une', primary) : zb('p', 'sgv.paysoon', null, 'l2-note'); }
  function gvCache(r) { try { set(GL === 'A1' ? 'sgv:me' : 'sgv:me:' + GL, { t: Date.now(), pass: r.pass, stages: (r.stages || []).map(function (s) { return { id: s.id, name: s.name, range: s.range, best: s.best, attempts: s.attempts, passed: s.passed, open: s.open }; }) }); } catch (e) {} }
  function gvBadge(s, why) {
    if (global.ZTTStatus && ZTTStatus.badge) return el('span', { html: String(ZTTStatus.badge(s, why)).replace('Анхаарах', 'Давтах') }).firstChild;   // site6b
    return el('span', { 'class': 'zs-b zs-' + s, text: (s === 'done' ? '✓ Дууссан' : s === 'warn' ? '! Давтах' : '') + (why ? ' · ' + why : '') });   // site6b
  }
  function gvStateOf(s) { return s.passed ? { s: 'done' } : s.attempts ? { s: 'warn', why: gt('sgv.st.low', { p: (G && G.pass) || 80 }) } : { s: 'todo' }; }
  // Танилцуулга заавар (эзэн 02:53: шинэ «Дүрмийн сорил»-ыг энгийнээр)
  function gvIntro(lead) {
    var pass = (G && G.pass) || 80, li = function (k, o) { return el('li', { 'data-zb': gk(k), 'data-zbt': GT[gk(k)], text: gt(k, o) }); };
    return card([
      lead ? el('h1', { 'class': 'l2-h', 'data-zb': gk('sgv.h1'), text: gt('sgv.h1') }) : null,
      lead ? zb('p', 'sgv.lead') : null,
      el('details', { 'class': 'l2-exmp sgv-howd' }, [el('summary', { 'data-zb': gk('sgv.how.h'), text: gt('sgv.how.h') }),   // 2027-01-02 18:01 эзэн: урт зааврыг эвхэгддэг болгов, гол тайлбар дээр нь
      el('ul', { 'class': 'sr-ul sgv-how' }, [li('sgv.how.what'), li('sgv.how.n', { n: (G && G.n) || 25, m: (G && G.minutes) || 20 }), li('sgv.how.new'), li('sgv.how.stages'),
        li('sgv.how.gate', { p: pass }), li('sgv.how.res', { p: pass }), li('sgv.how.prac', { n: (G && G.practiceN) || 15 }), li('sgv.how.free'), li('sgv.how.mist'), li('sgv.how.full')])]),
      zb('p', 'sgv.official', null, 'l2-mute')
    ], lead ? 'sgv-intro' : 'sgv-intro l2-soft');
  }
  /* 2027-01-02 18:01 эзэн: сорил нээмэгц эрхгүй / эрхтэй хүнд тус тусын товч тайлбар */
  function srLv(on) { try { var n = document.getElementById('sr-lvlist'); if (n) n.style.display = on ? '' : 'none'; } catch (e) {} }   // 2027-01-02 18:15 эзэн: доод «Түвшин сонгох» эрхгүй хүнд харагдахгүй
  function gvNote(r) {
    var pass = (r && r.pass) || 80, life = !!(r && r.life), used = !!(r && !life && r.free && !(r.free.left > 0)), c;
    if (life) c = card([el('h2', { text: 'Таны эрхэнд бүх сорил багтсан' }), el('ul', { 'class': 'sr-ul' }, [
      el('li', { text: '1-р сорилоос эхэлнэ. Нэг сорил 25 асуулттай, 20 минут орчим.' }),
      el('li', { text: pass + '% ба түүнээс дээш авбал дараагийн сорил нээгдэнэ.' }),
      el('li', { text: 'Сорил бүрийг хэдэн ч удаа дахин өгнө. Оролдлого бүрт шинэ асуулт гарна.' }),
      el('li', { text: '«Бие даан хийх» хэсэгт дүрэм тус бүрээр дасгал хийнэ.' })])], 'l2-soft sgv-note');
    else c = card([el('h2', { text: used ? 'Та үнэгүй сорилоо өгсөн байна' : 'Үнэгүй: 1-р сорилыг нэг удаа' }), el('ul', { 'class': 'sr-ul' }, [
      el('li', { text: used ? 'Дахин өгөх, 2, 3-р сорил, Холимог сорил, «Бие даан хийх» хэсэг хичээлийн эрхэнд багтана.' : '1-р сорилыг (25 асуулт, 20 минут орчим) нэг удаа үнэгүй бүтэн өгч, дүнгээ харна.' }),
      used ? null : el('li', { text: 'Дахин өгөх, 2, 3-р сорил, Холимог сорил, «Бие даан хийх» хэсэг хичээлийн эрхэнд багтана.' }),
      r ? null : el('li', { text: 'Эхлэхийн тулд доор нэвтэрнэ үү.' })]), used ? gvBuy(true) : null], 'l2-soft sgv-note');
    return c;
  }
  function gvFullCard() {
    return card([el('h2', { 'data-zb': gk('sgv.full.h'), text: gt('sgv.full.h') }), zb('p', 'sgv.full.p'), link(gt('sgv.full.btn'), '#full?lvl=' + GL)], 'l2-soft sgv-full');
  }
  // Шатуудын жагсаалт: онцлох (ганц primary) = дуусгаагүй оролдлого эсвэл нээлттэй, тэнцээгүй эхний шат
  function gvStages(r) {
    var box = card([el('h2', { 'data-zb': gk('sgv.stages.h'), text: gt('sgv.stages.h') })], 'sgv-stages'), list = el('div', { 'class': 'sgv-list' });
    var life = r && r.life, freeLeft = r && r.free && r.free.left > 0, prog = r && r.inProgress;
    var hot = null;
    if (r) (r.stages || []).forEach(function (s) { if (!hot && s.open && !s.passed && (life || (s.id === 's1' && freeLeft))) hot = s.id; });
    if (prog) hot = prog.stage;
    var stages = r ? r.stages : ((GL === 'B2' ? GT._stagesB2 : GL === 'B1' ? GT._stagesB1 : GL === 'A2' ? GT._stagesA2 : GT._stages) || []);   // B1-SOR; B2-SOR
    stages.forEach(function (s, i) {
      var row = el('div', { 'class': 'sr-hist sgv-stage', 'data-stage': s.id });
      row.appendChild(el('b', { 'class': 'sgv-sn', text: s.name }));
      row.appendChild(el('span', { 'class': 'sgv-range', text: s.range }));
      if (r) {
        var st = gvStateOf(s); row.classList.add('zs-' + st.s);
        if (s.attempts) row.appendChild(el('small', { text: gt('sgv.st.best', { p: s.best == null ? '—' : s.best, n: s.attempts }) }));
        row.appendChild(gvBadge(st.s, st.s === 'warn' ? st.why : ''));   // ✓ Дууссан / ○ Үзээгүй / ! Анхаарах · 80%-иас доош (status.js)
        var canStart = s.open && (life || (s.id === 's1' && freeLeft) || (prog && prog.stage === s.id));
        if (prog && prog.stage === s.id) row.appendChild(btn(gt('sgv.cont'), function () { gvStart(s.id, false); }, 'l2-primary l2-wide'));
        else if (canStart) row.appendChild(btn(s.attempts ? gt('sgv.again') : gt('sgv.start'), function () { gvStart(s.id, !!prog); }, (hot === s.id ? 'l2-primary ' : '') + 'l2-wide'));
        else if (!s.open && life) row.appendChild(el('p', { 'class': 'l2-mute sgv-lock', text: '🔒 ' + gt('sgv.locked', { prev: (stages[i - 1] || {}).name || '', p: r.pass }) }));
        else if (!life) row.appendChild(el('p', { 'class': 'l2-mute sgv-lock', text: '🔒 ' + gt(s.id === 's1' ? 'sgv.freeused' : 'sgv.lifeonly') }));
      } else row.appendChild(el('p', { 'class': 'l2-mute sgv-lock', text: i === 0 ? gt('sgv.free1') : '🔒 ' + gt('sgv.lifeonly') }));
      list.appendChild(row);
    });
    box.appendChild(list);
    if (r && !life && r.free) {
      box.appendChild(zb('p', r.free.left > 0 ? 'sgv.free.left' : 'sgv.free.used', null, 'l2-note'));
      if (!r.free.left) box.appendChild(gvBuy(!hot));
    }
    if (r && (r.stages || []).some(function (s) { return s.attempts; })) box.appendChild(link(gt('sgv.hist'), '#gvh' + gvQ()));
    return box;
  }
  function gvPracticeCard(r) {
    var c = card([el('h2', { 'data-zb': gk('sgv.prac.h'), text: gt('sgv.prac.h') }), zb('p', 'sgv.prac.p', { n: (r && r.practiceN) || 15 })], 'sgv-prac');
    if (r && r.life) c.appendChild(link(gt('sgv.prac.btn'), '#gvp' + gvQ()));
    else c.appendChild(zb('p', 'sgv.lifeonly', null, 'l2-mute'));
    return c;
  }
  function gvHome() {
    if (!get('token', null)) {
      var box = card([el('h2', { 'data-zb': gk('sgv.login.h'), text: gt('sgv.login.h') }), zb('p', 'sgv.login.p')]);
      srLv(false);
      shell([gvIntro(true), gvNote(null), box, gvStages(null), gvFullCard()]);
      signIn(box);
      return;
    }
    wait();
    api2('me', null, 10000).then(function (r) {   // site6b 10 секундын хязгаар
      if (!r.ok) {
        if (r.error === 'auth') return gvHome();
        if (r.retry) return shell([card([el('h1', { 'class': 'l2-h', text: 'Сорилыг ачаалж чадсангүй' }), el('p', { text: 'Интернэтээ шалгаад «Дахин оролдох» товчийг дараарай.' }), btn(gt('sgv.retry'), gvHome, 'l2-primary l2-wide')])]);
        if (gvSoon(r)) return shell([gvIntro(true), card([zb('p', 'sgv.soon', null, 'l2-note')].concat(GL !== 'A1' ? [link(gt('sgv.lv.a1'), '#?lvl=A1', true)] : [])), GL !== 'A1' ? null : gvFullCard()]);
        return fail(r);
      }
      G = r; gvCache(r);
      srLv(r.life);   // 18:15: эрхтэй хүнд л шат сонгох
      var used = (r.stages || []).some(function (s) { return s.attempts; }) || r.inProgress;
      var kids = used ? [gvStages(r), gvPracticeCard(r), gvIntro(false), gvFullCard()] : [gvIntro(true), gvNote(r), gvStages(r), gvPracticeCard(r), gvFullCard()];
      if (used) kids.splice(1, 0, gvNote(r));   // 18:01: тайлбар шатуудын доор
      if (used) kids[0].insertBefore(el('h1', { 'class': 'l2-h', 'data-zb': gk('sgv.h1'), text: gt('sgv.h1') }), kids[0].firstChild);
      var lv = gvLvCard(r); if (lv) kids.splice(used ? 1 : 1, 0, lv);   // S-SOR A2
      shell(kids);
    });
  }
  /* ---------- 25 асуулт ---------- */
  function gvKeep() { if (GX) set('sgv:' + GX.attId, { ans: GX.ans, seq: GX.seq, page: GX.page }); }
  function gvStart(stage, next) {
    if (next && !global.confirm(gt('sgv.confirm.next'))) return;
    wait(gt('sgv.wait'));
    api2('start', { stage: stage, next: !!next }, 45000).then(function (r) {
      if (!r.ok) {
        if (r.error === 'auth') return go('');
        if (r.error === 'open') { if (global.confirm(gt('sgv.confirm.next'))) return gvStart(stage, true); return go(''); }
        var kids = [el('h1', { 'class': 'l2-h', text: r.error === 'gate' ? gt('sgv.gate.h') : r.error === 'free' ? gt('sgv.free.h') : gt('sgv.err.h') }), el('p', { text: r.message || '' })];
        if (r.error === 'free' || r.error === 'noaccess') { if (r.payOpen === false && G) G.payOpen = false; kids.push(gvBuy(true)); }
        else if (r.error === 'gate' && r.prev) kids.push(btn(gt('sgv.again'), function () { gvStart(r.prev, false); }, 'l2-primary l2-wide'));
        else if (!gvSoon(r)) kids.push(btn(gt('sgv.retry'), function () { gvStart(stage, next); }, 'l2-primary l2-wide'));
        kids.push(link(gt('sgv.back'), '#?lvl=' + GL));
        return shell([card(kids)]);
      }
      var loc = get('sgv:' + r.attId, null) || {};
      GX = { attId: r.attId, stage: r.stage, name: r.name, range: r.range, n: r.n, items: r.items, t0: r.t0, off: r.now - Date.now(), minutes: r.minutes,
        ans: {}, seq: Math.max(r.seq || 0, loc.seq || 0), page: loc.page || 0 };
      Object.keys(r.saved || {}).forEach(function (k) { GX.ans[k] = r.saved[k]; });
      Object.keys(loc.ans || {}).forEach(function (k) { GX.ans[k] = loc.ans[k]; });
      gvKeep(); set('sgv:cur', { attId: r.attId, stage: r.stage, lvl: GL });
      go('gvrun');
    });
  }
  function gvAnswered(v) { return v != null && v !== '' && !(Array.isArray(v) && !v.length); }
  function gvSave() { if (!GX) return Promise.resolve(); GX.seq++; gvKeep(); return api2('save', { attId: GX.attId, ans: GX.ans, seq: GX.seq }, 20000); }
  function gvRun() {
    if (!GX) { var cur = get('sgv:cur', null); if (cur) { if (cur.lvl === 'A2' || cur.lvl === 'A1' || cur.lvl === 'B1' || cur.lvl === 'B2') GL = cur.lvl; return gvStart(cur.stage, false); } return go(''); }
    if (gvTick) { clearInterval(gvTick); gvTick = null; }
    var per = 5, pages = Math.ceil(GX.items.length / per), pg = Math.min(GX.page, pages - 1), from = pg * per, to = Math.min(GX.items.length, from + per);
    var cnt = el('span', { 'class': 'sr-cnt' }), clock = el('span', { text: '…' });
    var bar = el('div', { 'class': 'sr-timer sgv-timer', role: 'timer', 'aria-live': 'off' }, [el('span', { text: gt('sgv.run.q', { a: from + 1, b: to, n: GX.items.length }) }), cnt, clock]);
    var count = function () { cnt.textContent = gt('sgv.run.done', { k: GX.items.filter(function (it) { return gvAnswered(GX.ans[it.id]); }).length, n: GX.items.length }); };
    var limit = GX.minutes * 60000, warned = false;
    var draw = function () {
      var left = GX.t0 + limit - (Date.now() + GX.off), s = Math.max(0, Math.round(left / 1000));
      clock.textContent = left > 0 ? Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60 : gt('sgv.run.over');
      bar.className = 'sr-timer sgv-timer' + (left <= 0 ? ' over' : '');
      if (left <= 0 && !warned) { warned = true; var c0 = root.querySelector('.sgv-run'); if (c0 && !root.querySelector('.sr-over')) c0.insertBefore(zb('p', 'sgv.run.overnote', null, 'l2-note sr-over'), c0.children[1] || null); }
    };
    var c = card([el('h1', { 'class': 'l2-h', text: GX.name + ' · ' + GX.range + (GX.n > 1 ? ' ' + gt('sgv.run.again') : '') })], 'sgv-run');
    for (var i = from; i < to; i++) (function (it, num) {
      c.appendChild(itemView(it, num, GX.ans[it.id], function (v) { GX.ans[it.id] = v; gvKeep(); count(); }));
    })(GX.items[i], i + 1);
    var nav = el('div', { 'class': 'l2-row sgv-nav' });
    if (pg > 0) nav.appendChild(btn(gt('sgv.run.prev'), function () { GX.page = pg - 1; gvKeep(); gvSave(); gvRun(); }, ''));
    if (pg < pages - 1) nav.appendChild(btn(gt('sgv.run.next'), function () { GX.page = pg + 1; gvKeep(); gvSave(); gvRun(); }, 'l2-primary'));
    else nav.appendChild(btn(gt('sgv.run.send'), function () {
      var miss = GX.items.filter(function (it) { return !gvAnswered(GX.ans[it.id]); }).length;
      if (!global.confirm(miss ? gt('sgv.confirm.miss', { k: miss }) : gt('sgv.confirm.send'))) return;
      gvSubmit();
    }, 'l2-primary'));
    c.appendChild(nav);
    c.appendChild(zb('p', 'sgv.run.keep', null, 'l2-mute'));
    shell([bar, c]);
    count(); draw(); gvTick = setInterval(draw, 1000); tick = gvTick;
  }
  function gvSubmit() {
    wait(gt('sgv.sending'));
    api2('submit', { attId: GX.attId, ans: GX.ans }, 60000).then(function (r) {
      if (!r.ok) {
        if (r.error === 'gone') { del('sgv:' + GX.attId); del('sgv:cur'); }
        return shell([card([el('h1', { 'class': 'l2-h', text: gt('sgv.err.send') }), el('p', { text: r.message || gt('sgv.err.sendp') }),
          btn(gt('sgv.resend'), gvSubmit, 'l2-primary l2-wide'), link(gt('sgv.back.run'), '#gvrun')])]);
      }
      del('sgv:' + GX.attId); del('sgv:cur');
      var id = GX.attId; GX = null;
      gvShow(r);
      try { history.replaceState(null, '', '#gvres?att=' + id); } catch (e) {}
    });
  }
  /* ---------- Дүн ---------- */
  function gvQText(it) { return String(it.q || (it.tokens || []).join(' / ')).replace(/\*\*/g, ''); }
  function gvMist(it) {
    try {
      if (!global.ZTTMistakes) return;
      var q = gvQText(it), id = 's:' + it.id; if (!q) return;
      if (it.ok) global.ZTTMistakes.ok({ id: id }); else global.ZTTMistakes.add({ id: id, en: q, mn: '', source: 'soril', lessonId: '' });   // асуулт л (зөв хариултгүй)
    } catch (e) {}
  }
  /* B2-SOR (2026-12-20): Ахисан шат (B2) — sgv.b2.*, шат сонгох картад B2 (нээлттэй үед), Бүтэн сорилын хэсгийн хугацаа серверийн parts-аас (B2 15/25/20/25). */
  /* B1-SOR «Дүнгээ хуваалцах»: зургийг урьдчилан бэлдэж (place.js-тэй ижил), ZTTShare (share.js) эсвэл утасны хуваалцах цонхоор. */
  var SHB = null, SHF = '';
  function soFb(lvn, pct) {   // 2027-01-02 18:02 эзэн: Фэйсбүүкт хуваалцах бичвэр (share.js хуулж өгнө)
    return 'Англи хэлний дүрмээ шалгалаа 📝\nZero to Talk-ийн Дүрмийн сорилд' + (lvn ? ' (' + lvn + ')' : '') + (pct != null ? ' ' + pct + '% авлаа.' : '') + ' 25 асуулттай, 20 минут орчим. Алдаагаа монгол тайлбартай засна.\n1-р сорил үнэгүй. Та хэдэн хувь авах вэ? 👇';
  }
  function shPrep(t1, big, t2) {
    SHB = null;
    try {
      var c = document.createElement('canvas'); c.width = c.height = 1080; var x = c.getContext('2d'), F = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
      x.fillStyle = '#2563EB'; x.fillRect(0, 0, 1080, 1080); x.fillStyle = '#FFFFFF'; x.textAlign = 'center';
      x.font = '600 56px ' + F; x.fillText(t1, 540, 330, 960);
      x.font = '800 220px ' + F; x.fillText(big, 540, 600, 980);
      x.font = '600 48px ' + F; x.fillText(t2, 540, 730, 980);
      x.font = '600 44px ' + F; x.fillText('Zero to Talk · Та ч оролдоод үзээрэй', 540, 900, 980);
      if (c.toBlob) c.toBlob(function (b) { SHB = b; }, 'image/png');
    } catch (e) {}
  }
  function shBtn(text, hash) {
    return btn('Дүнгээ хуваалцах', function () {
      var url = location.href.split('?')[0].split('#')[0] + hash, file = null, N = navigator;
      try { if (SHB && window.File) file = new window.File([SHB], 'zero-to-talk.png', { type: 'image/png' }); } catch (e) {}
      if (window.ZTTShare) { window.ZTTShare.open({ text: text, url: url, file: file, fbText: SHF || '', src: 'soril' }); return; }
      var d = file && N.canShare && N.canShare({ files: [file] }) ? { files: [file], text: text + ' ' + url } : { text: text, url: url };
      if (N.share) N.share(d).catch(function () {}); else { try { N.clipboard.writeText(text + ' ' + url); } catch (e) { window.prompt('Хуулж аваарай:', text + ' ' + url); } }
    }, 'l2-wide sgv-share');
  }
  function gvShow(r) {
    if (r && (r.lvl === 'A1' || r.lvl === 'A2' || r.lvl === 'B1' || r.lvl === 'B2')) { GL = r.lvl; set('sgv:lvl', GL); }   // S-SOR A2: оролдлогын шат
    var pass = r.pass || 80, kids = [];
    var top = card([el('h1', { 'class': 'l2-h', text: gt('sgv.res.h', { s: r.name }) }),
      el('p', { 'class': 'l2-mute', text: r.range + (r.date ? ' · ' + r.date : '') + (r.n > 1 ? ' · ' + gt('sgv.res.nth', { n: r.n }) : '') + (r.status === 'unfinished' ? ' · ' + gt('sgv.res.unfin') : '') }),
      el('div', { 'class': 'sr-big', text: gt('sgv.res.big', { p: r.pct, r: r.right, n: r.total }) })], 'sgv-top ' + (r.passed ? 'zs-done' : 'zs-warn'));
    top.appendChild(gvBadge(r.passed ? 'done' : 'warn', r.passed ? '' : gt('sgv.st.low', { p: pass })));
    if (r.passed) top.appendChild(el('p', { 'class': 'l2-good', text: r.next ? gt('sgv.res.pass', { next: r.next.name }) : gt('sgv.res.passlast') }));
    else top.appendChild(el('p', { text: gt('sgv.res.fail', { p: pass }) }));
    if (r.late) top.appendChild(zb('p', 'sgv.res.late', null, 'l2-note'));
    top.appendChild(zb('p', 'sgv.official', null, 'l2-mute'));
    kids.push(top);
    if (r.points && r.points.length) {
      var pc = card([el('h2', { 'data-zb': gk('sgv.res.pts'), text: gt('sgv.res.pts') })], 'sgv-pts'), ul = el('ul', { 'class': 'mb-hist sgv-ptl' });
      r.points.forEach(function (p) {
        var li = el('li', { 'class': p.r === p.n ? 'zs-done' : 'zs-warn' }, [el('span', { html: md(p.mn) + ' — <b>' + p.r + '/' + p.n + '</b>' })]);
        if (p.g && p.r < p.n) li.appendChild(el('a', { href: 'grammar.html#g=' + p.g, text: gt('sgv.res.lib') }));
        ul.appendChild(li);
      });
      pc.appendChild(ul); kids.push(pc);
    }
    var rev = card([el('h2', { 'data-zb': gk('sgv.res.q'), text: gt('sgv.res.q') })]), wrong = r.items.filter(function (it) { return !it.ok; });
    rev.appendChild(el('p', { text: wrong.length ? gt('sgv.res.wrong', { k: wrong.length }) : gt('sgv.res.allok') }));
    if (!r.keyOpen) rev.appendChild(el('p', { 'class': 'l2-note', id: 'sgv-locked', text: gt(r.anyOpen ? 'sgv.res.locked2' : 'sgv.res.locked', { p: pass, s: r.name }) }));
    r.items.forEach(function (it, i) {
      gvMist(it);
      var d = el('details', { 'class': 'sr-rev ' + (it.ok ? 'sgv-ok' : 'sgv-no') }, [el('summary', { lang: 'en', html: (it.ok ? '✓ ' : '✗ ') + '<span class="sr-num">' + (i + 1) + '.</span> ' + md(it.q || (it.tokens || []).join(' / ')) })]);
      d.appendChild(it.locked ? hintView(it) : whyView(it, it.your == null ? '' : it.your, it.whyPick, it.ok));
      if (!it.ok) d.open = false;
      rev.appendChild(d);
    });
    kids.push(rev);
    srLv(r.life);
    var act = card([], 'sgv-act');
    if (r.passed && r.next && r.next.open) act.appendChild(btn(gt('sgv.res.next', { next: r.next.name }), function () { gvStart(r.next.id, false); }, 'l2-primary l2-wide'));
    if (r.life) act.appendChild(btn(gt('sgv.again'), function () { gvStart(r.stage, false); }, (r.passed && r.next && r.next.open ? '' : 'l2-primary ') + 'l2-wide'));
    else { act.appendChild(zb('p', 'sgv.free.used', null, 'l2-note')); act.appendChild(gvBuy(true)); }
    var lvn = { A1: 'Анхан шат', A2: 'Суурь шат', B1: 'Дунд шат', B2: 'Ахисан шат' }[GL] || '';   // B1-SOR: хуваалцах — тухайн шатны 1-р (үнэгүй) сорил руу
    shPrep('Дүрмийн сорил · ' + lvn, r.pct + '%', r.name || ''); SHF = soFb(lvn, r.pct);
    act.appendChild(btn('Найзаа сорих', function () { var u = location.href.split('?')[0].split('#')[0] + '#?lvl=' + GL;   // challenge_v1
      var tx = 'Би Zero to Talk-ийн Дүрмийн сорилд (' + lvn + ') ' + r.pct + '% авлаа. Чи миний оноог давж чадах уу?';
      if (window.ZTTShare) { window.ZTTShare.open({ text: tx, url: u, fbText: soFb(lvn, r.pct), src: 'soril_ch' }); return; }
      try { navigator.clipboard.writeText(tx + ' ' + u); } catch (e) {} }, 'l2-wide'));
    act.appendChild(shBtn('Би Zero to Talk-ийн Дүрмийн сорилд (' + lvn + ') ' + r.pct + '% авлаа. Та ч оролдоод үзээрэй!', '#?lvl=' + GL));
    act.appendChild(link(gt('sgv.back'), '#?lvl=' + GL));
    act.appendChild(link(gt('sgv.hist'), '#gvh' + gvQ()));
    kids.push(act);
    shell(kids);
  }
  function gvResult() {
    var id = params().q.att; if (!id) return go('');
    wait(); api2('result', { attId: id }).then(function (r) { if (!r.ok) return fail(r, '#?lvl=' + GL); gvShow(r); });
  }
  function gvHist() {
    if (!get('token', null)) return go('');
    wait(); api2('history').then(function (r) {
      if (!r.ok) return fail(r, '#?lvl=' + GL);
      if (G) { G.stages = r.stages; } gvCache(r);
      var list = card([el('h1', { 'class': 'l2-h', 'data-zb': gk('sgv.hist'), text: gt('sgv.hist') })]);
      if (!r.list.length) list.appendChild(zb('p', 'sgv.hist.none'));
      r.list.forEach(function (x) {
        var b = el('button', { type: 'button', 'class': 'sr-hist', 'data-ov': String(x.pct), 'data-st': String(x.status || '') }, [
          el('span', { text: x.name + ' · ' + x.pct + '%' }), el('span', { 'class': 'sr-pill', text: x.n === 1 ? gt('sgv.hist.first') : gt('sgv.res.nth', { n: x.n }) }),
          el('small', { text: x.date + (x.status === 'unfinished' ? ' · ' + gt('sgv.res.unfin') : '') })]);
        b.addEventListener('click', function () { go('gvres?att=' + x.attId); });
        list.appendChild(b);
      });
      list.appendChild(link(gt('sgv.back'), '#?lvl=' + GL));
      shell([list]);
    });
  }
  /* ---------- «Бие даан хийх»: дүрэм бүрээр 15 асуулт, хариулт бүрийг сервер шалгана ---------- */
  function gvPractice() {
    var pt = params().q.pt;
    if (!get('token', null)) return go('');
    if (!pt) {
      wait(); return (G ? Promise.resolve(G) : api2('me')).then(function (r) {
        if (!r.ok) return gvSoon(r) ? go('') : fail(r, '#?lvl=' + GL);
        G = r;
        if (!r.life) return shell([card([el('h1', { 'class': 'l2-h', text: gt('sgv.prac.h') }), zb('p', 'sgv.lifeonly'), gvBuy(true), link(gt('sgv.back'), '#?lvl=' + GL)])]);
        var groups = [['g', 'sgv.prac.g'], ['x', 'sgv.prac.x'], ['vocab', 'sgv.prac.v']], kids = [card([el('h1', { 'class': 'l2-h', text: gt('sgv.prac.h') }), zb('p', 'sgv.prac.p', { n: r.practiceN || 15 })])];
        groups.forEach(function (gr) {
          var pts = (r.points || []).filter(function (p) { return p.kind === gr[0]; }); if (!pts.length) return;
          var c = card([el('h2', { 'data-zb': gr[1], text: gt(gr[1]) })], 'sgv-pgrp');
          pts.forEach(function (p) {
            var a = el('a', { 'class': 'sr-btn sgv-pt', href: '#gvp?pt=' + encodeURIComponent(p.id) + (GL !== 'A1' ? '&lvl=' + GL : ''), html: md(p.mn) });
            c.appendChild(a);
          });
          kids.push(c);
        });
        kids.push(card([link(gt('sgv.back'), '#?lvl=' + GL)]));
        shell(kids);
      });
    }
    wait(); api2('practice', { point: pt }).then(function (r) {
      if (!r.ok) {
        if (r.error === 'noaccess') return shell([card([el('h1', { 'class': 'l2-h', text: gt('sgv.prac.h') }), el('p', { text: r.message || '' }), gvBuy(true), link(gt('sgv.back'), '#?lvl=' + GL)])]);
        return fail(r, '#gvp' + gvQ());
      }
      var i = 0, right = 0, title = gt('sgv.prac.t', { t: String(r.mn || '').replace(/\*\*/g, '') });
      var show = function () {
        if (i >= r.items.length) {
          return shell([card([el('h1', { 'class': 'l2-h', text: title }), el('div', { 'class': 'sr-big', text: right + ' / ' + r.items.length }),
            el('p', { text: right === r.items.length ? gt('sgv.prac.all') : gt('sgv.prac.end') }),
            r.g ? link(gt('sgv.res.lib'), 'grammar.html#g=' + r.g) : null,
            btn(gt('sgv.prac.more'), function () { route(); }, 'l2-primary l2-wide'), link(gt('sgv.prac.list'), '#gvp' + gvQ())])]);
        }
        var it = r.items[i], val = null, c = card([el('h1', { 'class': 'l2-h', text: title }), el('p', { 'class': 'l2-mute', text: (i + 1) + ' / ' + r.items.length })]);
        var view = itemView(it, 0, null, function (v) { val = v; });
        c.appendChild(view);
        var res = el('div', { 'aria-live': 'polite' }), busy = false;
        var chk = btn(gt('sgv.prac.check'), function () {
          if (busy) return;
          if (!gvAnswered(val) && !global.confirm(gt('sgv.prac.empty'))) return;
          busy = true; chk.disabled = true; chk.textContent = gt('sgv.prac.checking');
          api2('check', { pid: r.pid, id: it.id, a: val }).then(function (x) {
            busy = false;
            if (!x.ok) { chk.disabled = false; chk.textContent = gt('sgv.prac.check'); res.innerHTML = ''; res.appendChild(el('p', { 'class': 'l2-note', text: x.message || gt('sgv.err.h') })); return; }
            var R = x.item; if (R.ok) right++;
            gvMist(R);
            [].forEach.call(view.querySelectorAll('button,input'), function (b) { b.disabled = true; if (b.classList.contains('sr-opt')) { if (!R.locked && b.textContent === R.a) b.classList.add('ok'); else if (b.textContent === val && !R.ok) b.classList.add('no'); else if (b.textContent === val && R.ok) b.classList.add('ok'); } });
            if (chk.parentNode) chk.parentNode.removeChild(chk);
            res.innerHTML = '';
            res.appendChild(el('p', { 'class': R.ok ? 'l2-good' : 'l2-bad', html: '<b>' + (R.ok ? gt('sgv.prac.ok') : gt('sgv.prac.no')) + '</b>' }));
            res.appendChild(R.locked ? hintView(R) : whyView(R, val == null ? '' : val, R.whyPick, R.ok));
            if (R.locked && !R.ok) res.appendChild(zb('p', 'sgv.prac.lockednote', null, 'l2-mute'));
            res.appendChild(btn(i + 1 < r.items.length ? gt('sgv.prac.nextq') : gt('sgv.prac.sum'), function () { i++; show(); }, 'l2-primary l2-wide'));
          });
        }, 'l2-primary l2-wide');
        c.appendChild(chk); c.appendChild(res);
        shell([c]);
      };
      show();
    });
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
    if (p === 'full') return fullHome();
    if (p === '' || /^gv/.test(p)) gvLv();   // S-SOR A2
    if (p === 'gvrun') return gvRun();
    if (p === 'gvres') return gvResult();
    if (p === 'gvh') return gvHist();
    if (p === 'gvp') return gvPractice();
    return gvHome();   // v2_soril_talk: «Дүрмийн сорил»
  }
  function startApp() {
    root = doc.getElementById('sr');
    global.addEventListener('hashchange', route);
    // Хуудас хаагдахаас өмнө нээлттэй хэсгийг сервер рүү хадгална (кэш, 6 цаг)
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && A) ['gv', 'rd', 'ls'].forEach(function (p) { if (A.ps[p] && !A.done[p]) saveServer(p); }); if (doc.hidden && GX) gvSave(); });
    route();
  }
  global.ZTT_SORIL = { _t: { okLocal: okLocal, words: words, md: md, params: params, gt: gt } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', startApp); else startApp();
})(window);
