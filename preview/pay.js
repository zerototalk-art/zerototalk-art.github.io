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
  function box() { var b = doc.getElementById('lp-pay'); if (!b) { var a = doc.getElementById('lp-crybuy') || doc.getElementById('lp-buy'); if (!a) return null; b = doc.createElement('div'); b.id = 'lp-pay'; b.setAttribute('aria-live', 'polite'); a.parentNode.insertBefore(b, a.nextSibling); } return b; }
  function payHtml(y, code, what, paid) {   // 2027-01-01 21:49 эзэн: зөвхөн төлбөрийн мэдээлэл, илүү зүйлгүй
    var CB = function (v) { return '<button type="button" data-copy="' + esc(String(v)) + '">Хуулах</button>'; },
      row = function (k, v, c) { return '<div class="zr"><span>' + k + '</span><b>' + v + '</b>' + (c ? CB(c) : '') + '</div>'; };
    return '<div class="zpay"><h3>' + what + ' — ' + tg(y.amount) + '</h3>' +
      row('Банк', esc(y.bank)) + row('Данс', esc(y.account), y.account) + row('Хүлээн авагч', esc(y.accountName), y.accountName) + row('Дүн', tg(y.amount), y.amount) +
      row('Гүйлгээний утга', '<i style="color:#B42318;font-style:normal">' + esc(code) + '</i>', code) +
      '<p class="zm">Шилжүүлсний дараа эрх тань ихэвчлэн 1 цагийн дотор нээгдэнэ.' + (y.phone ? ' Асуух: <b>' + esc(y.phone) + '</b>' : '') + '</p>' +
      (paid ? '<button type="button" class="zpri" id="zpay-paid">Шилжүүлсэн</button><p class="zm" id="zpay-msg" role="status"></p>' : '') + '</div>';
  }
  var cur = '', sent = {};
  function show(kind) {
    var b = box(); if (!b) return; css(); cur = kind;
    if (!sent[kind]) { sent[kind] = 1; post({ action: 'placeStat', ev: 'pt_buy_click', to: kind === 'cry' ? 'home_cry' : 'home_les' }); }   // 2027-01-02 (ztt-15): «Авах» товчны тоолуур
    try { g.localStorage.setItem('ztt:paywant', JSON.stringify(kind)); } catch (e) {}
    if (!token()) return login(b, kind);
    try { g.localStorage.removeItem('ztt:paywant'); } catch (e) {}
    b.innerHTML = '<p class="zpay zm">Түр хүлээнэ үү…</p>';
    var p = kind === 'cry' ? post({ action: 'tutor', op: 'crystaBuy', token: token() })
      : post({ action: 'me', token: token() }).then(function (m) {
          if (m && m.ok && m.status === 'active') return { ok: false, active: 1, message: 'Танд хичээлийн насан туршийн эрх аль хэдийн бий. Бүх хичээл танд нээлттэй.' };
          var r0 = ref(); var q = { action: 'order', token: token() }; if (r0) q.ref = r0; return post(q);
        });
    p.then(function (r) {
      if (cur !== kind) return;
      if (!r || !r.ok || !r.pay) { b.innerHTML = '<div class="zpay"><p class="zn">' + esc((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.') + '</p>' + (r && r.active ? '<a class="hv-btn hv-btn-navy" href="lesson2.html">Хичээл рүү</a>' : '') + '</div>'; if (r && r.error === 'auth') login(b, kind); return; }
      var off = Number(r.off) || 0;
      b.innerHTML = (kind === 'cry'
        ? payHtml(r.pay, r.code, 'Кристатай ярих эрх, 6 сар', false)
        : payHtml(r.pay, r.code, 'Хичээлийн эрх', true));
      try { b.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    });
  }
  function login(b, kind) {
    b.innerHTML = '<div class="zpay"><p class="zn">Эхлээд нэвтэрнэ үү.</p><div class="gsi" id="zpay-gsi"></div></div>';
    var el = doc.getElementById('zpay-gsi');
    var done = function (r) { if (r && r.token) { try { g.localStorage.setItem('ztt:token', JSON.stringify(r.token)); } catch (e) {} } show(kind); };
    var inApp = !!(g.ZTTIab && g.ZTTIab.inApp && g.ZTTIab.inApp());
    if (g.ZTTMail) g.ZTTMail.form(el.parentNode, done, inApp ? { first: true } : { title: 'Эсвэл имэйлээр нэвтрэх' });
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
    var a = t.closest('#lp-buy, #lp-crybuy');
    if (a && C.L2_PAY_LIVE === true) { e.preventDefault(); show(a.id === 'lp-crybuy' ? 'cry' : 'les'); return; }
    var c = t.closest('#lp-pay button[data-copy]'); if (c) { copy(c); return; }
    var pb = t.closest('#zpay-paid');
    if (pb) {
      pb.disabled = true; pb.textContent = 'Илгээж байна…'; var m = doc.getElementById('zpay-msg');
      post({ action: 'orderPaid', token: token() }).then(function (r) {
        pb.textContent = 'Шилжүүлсэн';
        if (r && r.ok) { pb.style.display = 'none'; if (m) m.textContent = 'Баярлалаа. Эрх нээгдмэгц имэйлээр мэдэгдэнэ.'; }
        else { pb.disabled = false; if (m) m.textContent = (r && r.message) || 'Илгээж чадсангүй. Дахин дарна уу.'; }
      });
    }
  });
  function auto() {
    if (C.L2_PAY_LIVE !== true || !doc.getElementById('lp-buy')) return;
    var m = /[?&]pay=(les|cry)\b/.exec(g.location.search || ''), k = m ? m[1] : (token() ? ls('ztt:paywant') : null);
    if (k !== 'les' && k !== 'cry') return;
    var sec = doc.getElementById('une'); try { if (sec) sec.scrollIntoView({ block: 'start' }); } catch (e) {}
    show(k);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', auto); else auto();
  g.ZTTPay = { show: show, version: '1' };
})(this);
