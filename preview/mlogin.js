/* Zero to Talk — имэйлээр код авч нэвтрэх (fix11 1в, эзэн 12-24).
   ZTTMail.form(box, onOk): box-д «Имэйлээр нэвтрэх» хэсэг нэмнэ. Амжилттай бол ztt:token, ztt:me хадгалж onOk(r) дуудна.
   Facebook, Messenger зэрэг апп доторх хөтөчид энэ хэсэг үндсэн арга болно (Google нэвтрэлт тэнд ажилладаггүй). ES5. */
(function (global) {
  'use strict';
  var doc = global.document;
  function lsSet(k, v) { try { global.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function post(body) {
    var C = global.ZTT_CONFIG || {};
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      try { return JSON.parse(t); } catch (e) { return { ok: false, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
    }, function () { return { ok: false, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function css() {
    if (doc.getElementById('zml-css')) return;
    var st = doc.createElement('style'); st.id = 'zml-css';
    st.textContent = '.zml{border:1px solid #CBD5E1;border-radius:16px;padding:14px;margin:12px 0;background:#fff;color:#1E2140;font:16px/1.45 Montserrat,system-ui,sans-serif;text-align:left}' +
      '.zml h3{margin:0 0 4px;font-size:17px}.zml p{margin:0 0 10px;color:#475569;font-size:15px}' +
      '.zml label{display:block;font-weight:700;font-size:15px;margin:0 0 4px}' +
      '.zml input{box-sizing:border-box;width:100%;min-height:48px;padding:0 12px;border:1px solid #94A3B8;border-radius:12px;font:16px system-ui,sans-serif;background:#fff;color:#0F172A}' +
      '.zml input.zml-code{letter-spacing:6px;font-size:22px;text-align:center}' +
      '.zml button{min-height:48px;padding:0 18px;border:0;border-radius:12px;font:inherit;font-weight:800;cursor:pointer;margin-top:10px}' +
      '.zml .zml-go{width:100%;background:#2563EB;color:#fff}.zml .zml-go[disabled]{opacity:.6}' +
      '.zml .zml-ln{background:none;color:#1D4ED8;padding:0 4px;min-height:44px;font-weight:700;text-decoration:underline}' +
      '.zml .zml-msg{margin:8px 0 0;font-size:15px}.zml .zml-bad{color:#B91C1C}.zml .zml-ok{color:#047857}' +
      '.zml button:focus-visible,.zml input:focus-visible{outline:3px solid #93C5FD;outline-offset:2px}';
    doc.head.appendChild(st);
  }
  function form(box, onOk, opt) {
    if (!box || box.querySelector('.zml')) return;
    opt = opt || {}; css();
    var d = doc.createElement('div'), email = '';
    d.className = 'zml'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Имэйлээр нэвтрэх');
    function step1(msg, bad) {
      d.innerHTML = '<h3>' + esc(opt.title || 'Имэйлээр нэвтрэх') + '</h3><p>Имэйл хаягаа бичээд «Код авах» товчийг дарна уу. Имэйлд тань 6 оронтой код ирнэ.</p>' +
        '<label for="zml-e">Имэйл хаяг</label><input id="zml-e" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="bat@gmail.com" value="' + esc(email) + '">' +
        '<button type="button" class="zml-go" data-z="send">Код авах</button>' + (msg ? '<p class="zml-msg ' + (bad ? 'zml-bad' : 'zml-ok') + '" role="status">' + esc(msg) + '</p>' : '<p class="zml-msg" role="status"></p>');
    }
    function step2(msg, bad) {
      d.innerHTML = '<h3>Кодоо бичнэ үү</h3><p><b>' + esc(email) + '</b> хаяг руу 6 оронтой код илгээлээ. Ирээгүй бол «Спам» хавтсаа шалгаарай.</p>' +
        '<label for="zml-c">Код</label><input id="zml-c" class="zml-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="••••••">' +
        '<button type="button" class="zml-go" data-z="login">Нэвтрэх</button>' +
        '<div><button type="button" class="zml-ln" data-z="again">Код дахин авах</button> <button type="button" class="zml-ln" data-z="back">Өөр имэйл</button></div>' +
        (msg ? '<p class="zml-msg ' + (bad ? 'zml-bad' : 'zml-ok') + '" role="status">' + esc(msg) + '</p>' : '<p class="zml-msg" role="status"></p>');
      var ci = d.querySelector('#zml-c'); if (ci) { try { ci.focus(); } catch (e) {} }
    }
    function busy(b, t) { var g = d.querySelector('.zml-go'); if (g) { g.disabled = b; if (t) g.textContent = t; } }
    function say(t, bad) { var m = d.querySelector('.zml-msg'); if (m) { m.className = 'zml-msg ' + (bad ? 'zml-bad' : 'zml-ok'); m.textContent = t; } }
    function send() {
      var i = d.querySelector('#zml-e'); email = String((i && i.value) || email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { say('Имэйл хаягаа зөв бичнэ үү. Жишээ нь: bat@gmail.com', true); return; }
      busy(true, 'Илгээж байна…');
      post({ action: 'mailCode', email: email }).then(function (r) {
        if (r && r.ok) step2(); else { busy(false, 'Код авах'); say((r && r.message) || 'Код илгээж чадсангүй.', true); }
      });
    }
    function login() {
      var ci = d.querySelector('#zml-c'), code = String((ci && ci.value) || '').replace(/\D/g, '');
      if (code.length !== 6) { say('Имэйлд ирсэн 6 оронтой кодыг бичнэ үү.', true); return; }
      busy(true, 'Нэвтэрч байна…');
      var body = { action: 'mailLogin', email: email, code: code, device: (global.navigator.userAgent || '').slice(0, 60) };
      try { var ref = global.localStorage.getItem('ztt:src'); if (ref) body.src = JSON.parse(ref); } catch (e) {}
      post(body).then(function (r) {
        if (r && r.ok && r.token) { lsSet('ztt:token', r.token); lsSet('ztt:me', r); try { global.dispatchEvent(new Event('ztt:login')); } catch (e0) {} d.innerHTML = '<p class="zml-msg zml-ok" role="status">Нэвтэрлээ.</p>'; if (onOk) onOk(r); }
        else { busy(false, 'Нэвтрэх'); say((r && r.message) || 'Нэвтэрч чадсангүй. Дахин оролдоорой.', true); if (r && r.error === 'expired') step1(r.message, true); }
      });
    }
    d.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-z]') : null; if (!b) return;
      var z = b.getAttribute('data-z');
      if (z === 'send' || z === 'again') send(); else if (z === 'login') login(); else if (z === 'back') step1();
    });
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      if (e.target && e.target.id === 'zml-e') { e.preventDefault(); send(); }
      if (e.target && e.target.id === 'zml-c') { e.preventDefault(); login(); }
    });
    // 2027-01-02 эзэн «утсан дээр маш хялбар»: 6 оронтой код бүрэн орвол (имэйлээс хуулж буулгасан ч) өөрөө нэвтэрнэ
    var autoT = 0;
    d.addEventListener('input', function (e) {
      if (!e.target || e.target.id !== 'zml-c') return;
      var v = String(e.target.value || '').replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v;
      clearTimeout(autoT); if (v.length === 6) autoT = setTimeout(function () { var g0 = d.querySelector('.zml-go'); if (g0 && !g0.disabled) login(); }, 250);
    });
    step1();
    if (opt.first && box.firstChild) box.insertBefore(d, box.firstChild); else box.appendChild(d);
    return d;
  }
  global.ZTTMail = { form: form, version: '1' };
})(window);
