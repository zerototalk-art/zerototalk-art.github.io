/* Zero to Talk — нэг газрын төлбөр (pay.js v1, эзэн 2027-01-01 21:46).
   Эрх авах бүх товч нүүр хуудасны «Үнэ» хэсгийн 2 товч руу ирнэ (index.html?pay=les#une / ?pay=cry#une).
   Тэнд товч дармагц төлбөрийн мэдээлэл товчны доор шууд гарна — хичээлийн эрх (action 'order') ба «Кристатай ярья» (tutor crystaBuy)
   хоёулаа нэг загвартай (app.html#buy-тэй ижил: анхааруулга, мөр бүр «Хуулах», бүгдийг нэг дор хуулах, гүйлгээний утга).
   Нэвтрээгүй бол тэр хэсэгт Google / имэйлээр нэвтрэх гарна, нэвтэрмэгц сонгосон төлбөр нь гарна. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {};
  function ls(k) { try { return JSON.parse(g.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function token() { var t = ls('ztt:token'); return typeof t === 'string' && t.length >= 30 ? t : null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tg(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '₮'; }
  function post(body) {
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      try { var j = JSON.parse(t); if (j && j.error === 'auth') { try { g.localStorage.removeItem('ztt:token'); } catch (e) {} } return j; } catch (e) { return { ok: false, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
    }, function () { return { ok: false, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function ref() { try { var v = g.ZTT_REF && g.ZTT_REF.get && g.ZTT_REF.get(); if (v) return v; var o = ls('ztt:ref'); return o && o.c ? o.c : null; } catch (e) { return null; } }
  function css() {
    if (doc.getElementById('zpay-css')) return;
    var s = doc.createElement('style'); s.id = 'zpay-css';
    s.textContent = '.zpay{margin:14px 0 4px;text-align:left;line-height:1.55;color:#0E2154;font-size:16px}.zpay h3{font-size:19px;margin:6px 0 8px}' +
      '.zpay .zw{margin:0 0 10px;border-left:4px solid #DC2626;padding:8px 10px;background:#FEF2F2;border-radius:6px}' +
      '.zpay .zr{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:#F1F5FB;border-radius:12px;flex-wrap:wrap;margin:0 0 8px}' +
      '.zpay .zr span{color:#4B5A7A;font-size:14px;flex-basis:100%;margin-bottom:-4px}.zpay .zr b{font-size:18px;flex:1;text-align:left;overflow-wrap:anywhere}' +
      '.zpay button{font:inherit;font-weight:700;cursor:pointer;border-radius:999px;border:2px solid #1769E8;background:#fff;color:#1769E8;padding:6px 16px;min-height:40px}' +
      '.zpay button.zall{width:100%;margin:2px 0 12px}.zpay button.zpri{background:#1769E8;color:#fff;width:100%;min-height:48px;margin-top:6px}' +
      '.zpay .zc{display:flex;align-items:center;gap:12px;margin:0 0 10px;flex-wrap:wrap}.zpay .zc b{font-size:28px;font-weight:800;color:#B42318;letter-spacing:.5px}' +
      '.zpay .zm{color:#4B5A7A;font-size:15px}.zpay .zn{background:#EEF4FF;border-radius:12px;padding:10px 12px;margin:0 0 10px}.zpay .gsi{margin:10px 0}';
    doc.head.appendChild(s);
  }
  function box(k) {   // 2027-01-02 17:09: төлбөрийн мэдээлэл дарсан товчных нь доор (хичээл / Криста тусдаа)
    var a = (k === 'cry' ? doc.getElementById('lp-crybuy') : doc.getElementById('lp-buy')) || doc.getElementById('lp-crybuy') || doc.getElementById('lp-buy'); if (!a) return sheet();
    var b = doc.getElementById('lp-pay'); if (!b) { b = doc.createElement('div'); b.id = 'lp-pay'; b.setAttribute('aria-live', 'polite'); }
    if (a.nextSibling !== b) a.parentNode.insertBefore(b, a.nextSibling); return b; }
  /* 2027-01-02 эзэн «өөр газраас дарсан бол шууд төлбөрийн мэдээлэл»: нүүр хуудсаас бусад хуудсанд тэр дор нь доороос гарах цонх */
  var ov = null, lastFocus = null;
  function sheet() {
    if (!doc.getElementById('zpay-ov-css')) { var st = doc.createElement('style'); st.id = 'zpay-ov-css';
      st.textContent = '#zpay-ov{position:fixed;inset:0;z-index:10050;background:rgba(14,33,84,.45);display:flex;align-items:flex-end;justify-content:center}' +
        '#zpay-ov .zsh{background:#fff;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 16px 22px;box-shadow:0 -10px 30px rgba(0,0,0,.2)}' +
        '@media (min-width:700px){#zpay-ov{align-items:center}#zpay-ov .zsh{border-radius:20px}}' +
        '#zpay-ov .zhd{display:flex;justify-content:space-between;align-items:center}#zpay-ov .zhd b{font-size:18px;color:#0E2154}' +
        '#zpay-ov .zx{border:0;background:#F1F5FB;border-radius:999px;width:44px;height:44px;font-size:20px;cursor:pointer;color:#0E2154}';
      doc.head.appendChild(st); }
    if (ov && ov.parentNode) return doc.getElementById('lp-pay');
    lastFocus = doc.activeElement;
    ov = doc.createElement('div'); ov.id = 'zpay-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Төлбөр');
    ov.innerHTML = '<div class="zsh"><div class="zhd"><b>Төлбөр</b><button type="button" class="zx" data-zx aria-label="Хаах">✕</button></div><div id="lp-pay" aria-live="polite"></div></div>';
    doc.body.appendChild(ov);
    try { ov.querySelector('.zx').focus(); } catch (e) {}
    return doc.getElementById('lp-pay');
  }
  function closeSheet() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; cur = ''; busy = ''; try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) {} }
  function payHtml(y, code, what, paid) {   // 2027-01-01 21:49 эзэн: зөвхөн төлбөрийн мэдээлэл, илүү зүйлгүй
    var CB = function (v) { return '<button type="button" data-copy="' + esc(String(v)) + '">Хуулах</button>'; },
      row = function (k, v, c) { return '<div class="zr"><span>' + k + '</span><b>' + v + '</b>' + (c ? CB(c) : '') + '</div>'; };
    return '<div class="zpay"><h3>' + what + ' — ' + tg(y.amount) + '</h3>' +
      row('Банк', esc(y.bank)) + row('Данс', esc(y.account), y.account) + row('Хүлээн авагч', esc(y.accountName), y.accountName) + row('Дүн', tg(y.amount), y.amount) +
      row('Гүйлгээний утга', '<i style="color:#B42318;font-style:normal">' + esc(code) + '</i>', code) +
      '<p class="zm">Шилжүүлсний дараа эрх тань ихэвчлэн 1 цагийн дотор нээгдэнэ.' + (y.phone ? ' Асуух: <b>' + esc(y.phone) + '</b>' : '') + '</p>' +
      (paid ? '<button type="button" class="zpri" id="zpay-paid">Шилжүүлсэн</button><p class="zm" id="zpay-msg" role="status"></p>' : '') + '</div>';
  }
  var cur = '', sent = {}, busy = '';
  function show(kind) {
    if (busy === kind) return;   // ачаалж байхад дахин дарвал дахин эхлүүлэхгүй
    var b = box(kind); if (!b) return; css(); cur = kind;
    if (!sent[kind]) { sent[kind] = 1; post({ action: 'placeStat', ev: 'pt_buy_click', to: (doc.getElementById('lp-buy') ? 'home_' : 'pg_') + (kind === 'cry' ? 'cry' : 'les') }); }   // 2027-01-02 (ztt-15): «Авах» товчны тоолуур
    try { g.localStorage.setItem('ztt:paywant', JSON.stringify(kind)); } catch (e) {}
    if (!token()) return login(b, kind);
    try { g.localStorage.removeItem('ztt:paywant'); } catch (e) {}
    // 2027-01-02 эзэн «удаж байж гарна»: өмнө авсан мэдээллээ (энэ төхөөрөмж, 3 хоног) шууд харуулж, сервертэй дэвсгэрт тулгана
    var ck = 'ztt:payc:' + kind, cached = ls(ck), tok0 = token(), draw = function (r) {
      b.innerHTML = kind === 'cry' ? payHtml(r.pay, r.code, 'Кристатай ярих эрх, 6 сар', true) : payHtml(r.pay, r.code, 'Хичээлийн эрх', true);
    };
    if (cached && cached.tk === tok0.slice(-12) && cached.pay && cached.code && Date.now() - (cached.t || 0) < 3 * 864e5) draw(cached);
    else b.innerHTML = '<p class="zpay zm" role="status">Төлбөрийн мэдээллийг бэлдэж байна…</p>';
    busy = kind;
    var meC = ls('ztt:me');
    var p = kind === 'cry' ? post({ action: 'tutor', op: 'crystaBuy', token: token() })
      : (meC && meC.status && meC.status !== 'active' ? Promise.resolve(meC) : post({ action: 'me', token: token() })).then(function (m) {
          if (m && m.ok && m.status === 'active') return { ok: false, active: 1, message: 'Танд хичээлийн насан туршийн эрх аль хэдийн бий. Бүх хичээл танд нээлттэй.' };
          var r0 = ref(); var q = { action: 'order', token: token() }; if (r0) q.ref = r0; return post(q);
        });
    p.then(function (r) {
      busy = '';
      if (cur !== kind) return;
      if (!r || !r.ok || !r.pay) { try { g.localStorage.removeItem(ck); } catch (e) {} b.innerHTML = '<div class="zpay"><p class="zn">' + esc((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.') + '</p>' + (r && r.active ? '<a class="hv-btn hv-btn-navy" href="lesson2.html">Хичээл рүү</a>' : '') + '</div>'; if (r && r.error === 'auth') login(b, kind); return; }
      var same = cached && cached.code === r.code && cached.pay && r.pay && cached.pay.amount === r.pay.amount && cached.pay.account === r.pay.account;
      try { g.localStorage.setItem(ck, JSON.stringify({ pay: r.pay, code: r.code, t: Date.now(), tk: tok0.slice(-12) })); } catch (e) {}
      if (same && b.querySelector('.zpay .zr')) return;   // аль хэдийн зөв мэдээлэл харагдаж байна
      draw(r);
      try { b.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    });
  }
  function login(b, kind) {
    b.innerHTML = '<div class="zpay"><p class="zn">Нэвтэрмэгц төлбөрийн мэдээлэл энд гарна.</p><div class="gsi" id="zpay-gsi"></div></div>';
    var el = doc.getElementById('zpay-gsi');
    var done = function (r) { if (r && r.token) { try { g.localStorage.setItem('ztt:token', JSON.stringify(r.token)); } catch (e) {} } try { g.dispatchEvent(new Event('ztt:login')); } catch (e0) {} show(kind); };
    var inApp = !!(g.ZTTIab && g.ZTTIab.inApp && g.ZTTIab.inApp());
    if (g.ZTTMail) g.ZTTMail.form(el.parentNode, done, inApp ? {} : { title: 'Эсвэл имэйлээр нэвтрэх' });
    if (inApp || !C.CLIENT_ID) return;
    var tries = 0;
    (function mount() {
      if (!(g.google && g.google.accounts && g.google.accounts.id)) {
        if (!doc.getElementById('zpay-gsijs')) { var s = doc.createElement('script'); s.id = 'zpay-gsijs'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; doc.head.appendChild(s); }
        if (tries++ < 60) setTimeout(mount, 250); return;
      }
      g.google.accounts.id.initialize({ client_id: C.CLIENT_ID, ux_mode: 'popup', callback: function (resp) {
        el.innerHTML = '<p class="zm">Нэвтэрч байна…</p>';
        post({ action: 'login', credential: resp.credential, device: (navigator.userAgent || '').slice(0, 60) }).then(function (r) {
          if (r && r.ok && r.token) { try { g.localStorage.setItem('ztt:me', JSON.stringify(r)); } catch (e) {} done(r); } else el.innerHTML = '<p class="zn">' + esc((r && r.message) || 'Нэвтрэхэд алдаа гарлаа. Дахин оролдоорой.') + '</p>';
        });
      } });
      g.google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'mn', width: 280 });
    })();
  }
  function copy(b) {
    var v = b.getAttribute('data-copy'), t0 = b.textContent, ok = function () { b.textContent = 'Хуулагдлаа ✓'; setTimeout(function () { b.textContent = t0; }, 1500); };
    var fb = function () { try { var ta = doc.createElement('textarea'); ta.value = v; ta.style.position = 'fixed'; ta.style.opacity = '0'; doc.body.appendChild(ta); ta.select(); doc.execCommand('copy'); ta.remove(); ok(); } catch (x) {} };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v).then(ok, fb); return; } } catch (x) {}
    fb();
  }
  doc.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-zx]') || t.id === 'zpay-ov') { closeSheet(); return; }
    var a = t.closest('#lp-buy, #lp-crybuy');
    if (a && C.L2_PAY_LIVE === true) { e.preventDefault(); show(a.id === 'lp-crybuy' ? 'cry' : 'les'); return; }
    var l = t.closest('a[href*="?pay=les"], a[href*="?pay=cry"]');
    if (l && C.L2_PAY_LIVE === true) {
      var k = /\?pay=cry/.test(l.getAttribute('href') || '') ? 'cry' : 'les';
      e.preventDefault(); e.stopPropagation();
      if (doc.getElementById('lp-buy')) { var sec = doc.getElementById('une'); try { if (sec) sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) {} }
      show(k); return;
    }
    var c = t.closest('#lp-pay button[data-copy]'); if (c) { copy(c); return; }
    var pb = t.closest('#zpay-paid');
    if (pb) {
      pb.disabled = true; pb.textContent = 'Илгээж байна…'; var m = doc.getElementById('zpay-msg');
      post({ action: 'orderPaid', token: token(), kind: cur === 'cry' ? 'cry' : 'les' }).then(function (r) {
        pb.textContent = 'Шилжүүлсэн';
        if (r && r.ok) { pb.style.display = 'none'; if (m) m.textContent = 'Баярлалаа. Эрх нээгдмэгц имэйлээр мэдэгдэнэ.'; }
        else { pb.disabled = false; if (m) m.textContent = (r && r.message) || 'Илгээж чадсангүй. Дахин дарна уу.'; }
      });
    }
  }, true);
  function auto() {
    if (C.L2_PAY_LIVE !== true || !doc.getElementById('lp-buy')) return;
    var m = /[?&]pay=(les|cry)\b/.exec(g.location.search || ''), k = m ? m[1] : (token() ? ls('ztt:paywant') : null);
    if (k !== 'les' && k !== 'cry') return;
    var sec = doc.getElementById('une'); try { if (sec) sec.scrollIntoView({ block: 'start' }); } catch (e) {}
    show(k);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', auto); else auto();
  doc.addEventListener('keydown', function (e) { if (ov && (e.key === 'Escape' || e.keyCode === 27)) closeSheet(); });
  /* 2027-01-02 14:52 эзэн «бүгд ойлгомжтой, бүх үг хэллэг ижил»: үнэгүй 4 туршилт (Криста, туршилтын хичээл, түвшин тогтоох сорил, тоглоом)
     бүгд нэг ижил төгсгөлтэй — «… Баярлалаа! Үргэлжлүүлмээр байвал худалдаж аваарай.» + 2 товч (хичээл / Криста). Товч дармагц төлбөрийн мэдээлэл тэр дор нь. */
  var END_T = { crysta: 'Та Кристатай ярьж үзлээ. Баярлалаа!', crysta2: 'Та Кристатай ярьж үзсэн байна.', lesson: 'Туршилтын хичээл дууслаа. Баярлалаа!', place: 'Түвшнээ тогтоолоо. Баярлалаа!', game: 'Тоглоом тоглолоо. Баярлалаа!' };
  function endCss() {
    if (doc.getElementById('zend-css')) return;
    var s = doc.createElement('style'); s.id = 'zend-css';
    s.textContent = '.zend{background:#fff;border:2px solid #1769E8;border-radius:18px;padding:16px;margin:14px 0;text-align:left;color:#0E2154;font-size:16px;line-height:1.5}' +
      '.zend h3{font-size:19px;margin:0 0 4px}.zend p{margin:0 0 12px;color:#4B5A7A}' +
      '.zend button{display:block;width:100%;font:inherit;font-weight:700;font-size:17px;cursor:pointer;border-radius:999px;min-height:52px;padding:8px 14px;margin:0 0 10px;border:2px solid #1769E8;background:#fff;color:#1769E8}' +
      '.zend button.zp{background:#1769E8;color:#fff}.zend button:last-child{margin-bottom:0}';
    doc.head.appendChild(s);
  }
  function paidLes() { var me = ls('ztt:me'); return !!(me && (me.status === 'active' || me.life)); }
  function paidCry() { var c = ls('ztt:cry'); return !!(c && c.a && c.t && Date.now() < c.t + (c.d || 0) * 864e5); }   // 6 сар дуусмагц дахин түгжинэ
  function endHtml(what) {
    endCss();
    var les = !paidLes(), cry = !paidCry(); if (!les && !cry) return '';   // хоёуланг авсан бол төлбөрийн мэдээлэл хэрэггүй
    return '<div class="zend" data-zend="' + esc(what) + '"><h3>' + esc(END_T[what] || END_T.lesson) + '</h3><p>Үргэлжлүүлмээр байвал худалдаж аваарай.</p>' +
      (les ? '<button type="button" class="zp" data-zbuy="les">Хичээл үзэх эрх — 39 900₮</button>' : '') +
      (cry ? '<button type="button"' + (les ? '' : ' class="zp"') + ' data-zbuy="cry">Кристатай ярих эрх — 59 900₮</button>' : '') + '</div>';
  }
  function endEl(what) { var h = endHtml(what); if (!h) return null; var d = doc.createElement('div'); d.innerHTML = h; return d.firstChild; }
  doc.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-zbuy]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var k = b.getAttribute('data-zbuy') === 'cry' ? 'cry' : 'les';
    try { if (g.ZTT_STAT) g.ZTT_STAT('end_buy', { k: k, from: (b.closest('[data-zend]') || {}).getAttribute ? b.closest('[data-zend]').getAttribute('data-zend') : '' }); } catch (x) {}
    try { if (g.parent && g.parent !== g && /[#&]embed\b/.test(g.location.hash || '')) { g.parent.postMessage({ ztt: 'gpay', kind: k }, g.location.origin); return; } } catch (x) {}
    if (C.L2_PAY_LIVE === true) show(k); else g.location.href = 'index.html?pay=' + k + '#une';
  }, true);
  g.ZTTPay = { endHtml: endHtml, endEl: endEl, show: show, open: function (k) { if (C.L2_PAY_LIVE !== true) return false; show(k === 'cry' ? 'cry' : 'les'); return true; }, close: closeSheet, version: '2' };
})(this);
