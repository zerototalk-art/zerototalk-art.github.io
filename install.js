/* Zero to Talk — «Утсандаа суулгах» нэг товшилтоор (install.js v4; ux_1213, эзэн 2026-12-13 00:28: «би тийм юман дээр дарахаар шууд утасны home screen дээр хадгалчихвал амар»).
   [data-install] товч:
   - Android / Chrome / Edge / Samsung: хөтчийн барьж авсан beforeinstallprompt → товч дармагц prompt() (дунд цонхгүй). Хөтөч суулгах эсэхийг
     өөрийн жижиг цонхоор нэг л удаа асууна (үүнийг сайт хасаж чадахгүй). Хуудас ачаалагдаад удаагүй бол үйл явдлыг 2.5 секунд хүлээгээд шууд нээнэ.
   - Аль хэдийн суулгасан (standalone, appinstalled, getInstalledRelatedApps): товч «Суулгасан» (идэвхгүй).
   - iPhone / iPad: Apple нэг товчоор суулгахыг зөвшөөрдөггүй → зөвхөн тэнд 2 зурагтай товч заавар (Хуваалцах → «Нүүр дэлгэцэнд нэмэх»).
   - Фэйсбүүк, Мессенжер, Инстаграм доторх хөтөч: нэг алхам — Chrome / Safari-аар нээх (iab.js-ийн ZTTIab.step).
   - Бусад (prompt байхгүй хөтөч): хөтчийн цэсний 2 алхам.
   nav_ux v1: зөвхөн хүн өөрөө дарахад (isTrusted), ачаалах үед хэзээ ч биш. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, deferred = null, waiters = [], KEY = 'ztt_installed';
  var TX = {"ux.inst.btn": "Утсандаа суулгах", "ux.inst.done": "Суулгасан", "ux.inst.wait": "Түр хүлээнэ үү…", "ux.inst.ios.h": "iPhone дээр нүүр дэлгэцэнд нэмэх", "ux.inst.ios.1": "Дэлгэцийн доод хэсэгт байгаа «Хуваалцах» товчийг (⬆ дөрвөлжин сум) дарна.", "ux.inst.ios.2": "«Нүүр дэлгэцэнд нэмэх» (Add to Home Screen) гэснийг сонгоод «Нэмэх» (Add) дарна.", "ux.inst.ios.note": "iPhone дээр сайтыг нэг товчоор суулгах боломжгүй тул энэ 2 алхмыг өөрөө хийнэ.", "ux.inst.ok": "Ойлголоо", "ux.inst.iab.h": "Эхлээд хөтчөөр нээгээрэй", "ux.inst.iab.p": "Фэйсбүүк, Мессенжер дотроос суулгах боломжгүй. Дэлгэцийн баруун дээд буланд байгаа ⋯ товчийг дараад «Гадны хөтчөөр нээх» (Open in external browser) гэснийг сонгоорой. Дараа нь «Утсандаа суулгах» товчийг дахин дарна уу.", "ux.inst.menu.h": "Утсандаа суулгах", "ux.inst.menu.1": "Дэлгэцийн баруун дээд буланд байгаа ⋮ товчийг дарна.", "ux.inst.menu.2": "«Нүүр дэлгэцэнд нэмэх» (Add to Home screen) гэснийг сонгоод «Суулгах» (Install) дарна.", "ux.inst.card.h": "Утсандаа суулгах", "ux.inst.card.p": "Нэг товчоор утасныхаа нүүр дэлгэцэнд суулгаж, хэрэглүүр шиг нээнэ.", "ux.inst.pc.h": "Компьютертээ суулгах", "ux.inst.pc.1": "Дэлгэцийн баруун дээд буланд байгаа ⋮ товчийг дарна.", "ux.inst.pc.2": "«Хадгалах, хуваалцах» (Cast, save, and share) гэснийг дараад «Суулгах» (Install page as app) гэснийг сонгоно.", "ux.inst.incog": "Нууц цонхонд (Incognito) суулгах боломжгүй. Сайтаа энгийн цонхонд нээгээрэй."};
  function t(k) { return TX[k] != null ? TX[k] : k; }
  var ua = navigator.userAgent || '', IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in doc);
  var INAPP = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|MessengerLite|Orca-Android/i.test(ua);
  function standalone() { try { return (g.matchMedia && g.matchMedia('(display-mode: standalone)').matches) || g.navigator.standalone === true; } catch (e) { return false; } }
  function lsGet() { try { return g.localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function lsSet(v) { try { if (v) g.localStorage.setItem(KEY, '1'); else g.localStorage.removeItem(KEY); } catch (e) {} }
  var installed = standalone();
  g.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; installed = false; lsSet(false); refresh();
    var w = waiters; waiters = []; w.forEach(function (f) { f(e); });
  });
  g.addEventListener('appinstalled', function () { deferred = null; installed = true; lsSet(true); refresh(); });
  function btns() { return Array.prototype.slice.call(doc.querySelectorAll('[data-install]')); }
  function label(b, txt, dis) {
    if (b.getAttribute('data-it') !== txt) { b.textContent = txt; b.setAttribute('data-it', txt); }
    b.disabled = !!dis; b.classList.toggle('zt-inst-done', !!installed);
    if (installed) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
  }
  function refresh() {
    btns().forEach(function (b) {
      b.hidden = false;
      if (!b.hasAttribute('data-it0')) b.setAttribute('data-it0', b.textContent || t('ux.inst.btn'));
      if (installed) label(b, t('ux.inst.done'), true); else label(b, b.getAttribute('data-it0') || t('ux.inst.btn'), false);
    });
  }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var last = null;
  function close() { var o = doc.getElementById('zt-inst'); if (o) o.parentNode.removeChild(o); doc.removeEventListener('keydown', key, true); if (last && last.focus) try { last.focus(); } catch (e) {} }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
  function sheet(title, kids, cls) {
    close(); last = doc.activeElement;
    var o = el('div', 'zt-inst-ov'); o.id = 'zt-inst';
    var b = el('div', 'zt-inst-box' + (cls ? ' ' + cls : '')); b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-labelledby', 'zt-inst-h');
    var h = el('h2', 'zt-inst-h', title); h.id = 'zt-inst-h'; h.tabIndex = -1; b.appendChild(h);
    kids.forEach(function (k) { if (k) b.appendChild(k); });
    var x = el('button', 'zt-inst-x', t('ux.inst.ok')); x.type = 'button'; x.addEventListener('click', close); b.appendChild(x);
    o.appendChild(b); o.addEventListener('click', function (e) { if (e.target === o) close(); });
    doc.body.appendChild(o); doc.addEventListener('keydown', key, true); try { h.focus(); } catch (e) {}
    return b;
  }
  var PIC_SHARE = '<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="2" y="2" width="116" height="76" rx="12" fill="#F3EEE4"/><rect x="10" y="52" width="100" height="20" rx="6" fill="#fff"/>' +
    '<g fill="none" stroke="#1D4ED8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M50 24h-4v22h28V24h-4"/><path d="M60 8v26M52 16l8-8 8 8"/></g>' +
    '<circle cx="60" cy="62" r="7" fill="#F4B43C"/></svg>';
  var PIC_ADD = '<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="2" y="2" width="116" height="76" rx="12" fill="#F3EEE4"/><rect x="10" y="14" width="100" height="22" rx="6" fill="#fff"/><rect x="10" y="44" width="100" height="22" rx="6" fill="#fff" stroke="#F4B43C" stroke-width="3"/>' +
    '<rect x="18" y="49" width="12" height="12" rx="3" fill="none" stroke="#1D4ED8" stroke-width="2.5"/><path d="M24 52v6M21 55h6" stroke="#1D4ED8" stroke-width="2.5" stroke-linecap="round"/><rect x="36" y="52" width="56" height="6" rx="3" fill="#1E2140" opacity=".75"/><rect x="18" y="22" width="60" height="6" rx="3" fill="#8A8799"/></svg>';
  function iosGuide() {
    var ol = el('ol', 'zt-inst-pics');
    [[PIC_SHARE, t('ux.inst.ios.1')], [PIC_ADD, t('ux.inst.ios.2')]].forEach(function (s) {
      var li = el('li'); var p = el('span', 'zt-inst-pic'); p.innerHTML = s[0]; li.appendChild(p); li.appendChild(el('span', 'zt-inst-tx', s[1])); ol.appendChild(li);
    });
    sheet(t('ux.inst.ios.h'), [ol, el('p', 'zt-inst-note', t('ux.inst.ios.note'))], 'zt-inst-ios');
  }
  function inAppStep() {
    var box = el('div', 'zt-inst-iab');
    if (g.ZTTIab && g.ZTTIab.step) { try { g.ZTTIab.step(box); } catch (e) {} }
    sheet(t('ux.inst.iab.h'), [el('p', '', t('ux.inst.iab.p')), box.childNodes.length ? box : null]);
  }
  function menuGuide() {
    var PC = !/Android|Mobi/i.test(ua), kx = PC ? 'pc' : 'menu';   // 2027-01-02 17:04 эзэн «зааврыг тодорхой болго»: утас / компьютер тусдаа, нууц цонхны анхааруулга
    var ol = el('ol', 'zt-inst-ol'); [t('ux.inst.' + kx + '.1'), t('ux.inst.' + kx + '.2')].forEach(function (s) { ol.appendChild(el('li', '', s)); });
    sheet(t('ux.inst.' + kx + '.h'), [ol, el('p', 'zt-inst-note', t('ux.inst.incog'))]);
  }
  function prompt(d) {
    deferred = null;
    try {
      var r = d.prompt();
      (d.userChoice || r || { then: function () {} }).then(function (c) { if (c && c.outcome === 'accepted') { installed = true; lsSet(true); refresh(); } }, function () {});
    } catch (e) { menuGuide(); }
  }
  function related() {   // Android Chrome: өмнө суулгасан эсэх (manifest related_applications → өөрөө)
    try { if (navigator.getInstalledRelatedApps) return navigator.getInstalledRelatedApps().then(function (a) { return !!(a && a.length); }, function () { return false; }); } catch (e) {}
    return Promise.resolve(false);
  }
  function go(e) {
    var tg = e && e.currentTarget; if (!e || e.isTrusted === false || !tg || !tg.hasAttribute || !tg.hasAttribute('data-install')) return;
    if (installed) return;
    if (INAPP) return inAppStep();
    if (deferred) return prompt(deferred);   // нэг товшилт: шууд хөтчийн суулгах цонх
    if (IOS) return iosGuide();
    // prompt үйл явдал хараахан ирээгүй (хуудас дөнгөж ачаалсан): 2.5 секунд хүлээнэ (товшилтын идэвх ~5 секунд хүчинтэй)
    var b = tg, done = false, old = b.textContent; b.textContent = t('ux.inst.wait'); b.disabled = true;
    function fin() { b.disabled = false; if (b.textContent === t('ux.inst.wait')) b.textContent = old; }
    waiters.push(function (d) { if (done) return; done = true; fin(); prompt(d); });
    g.setTimeout(function () {
      if (done) return; done = true; fin();
      related().then(function (yes) { if (yes) { installed = true; lsSet(true); refresh(); } else menuGuide(); });
    }, 2500);
  }
  function bind(b) { if (b && !b.__zi) { b.__zi = 1; b.addEventListener('click', go); } refresh(); }
  function boot() {
    if (!installed && lsGet() && !deferred) installed = true;   // appinstalled өмнө нь (prompt ирвэл буцаан цуцлагдана)
    btns().forEach(bind);
    if (!doc.getElementById('zt-inst-css')) {
      var s = el('style'); s.id = 'zt-inst-css';
      s.textContent = '.zt-inst-ov{position:fixed;inset:0;z-index:70;background:rgba(11,18,36,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px}' +
        '@media (min-width:640px){.zt-inst-ov{align-items:center}}' +
        '.zt-inst-box{background:#fff;color:#1E2140;border-radius:24px;max-width:460px;width:100%;padding:20px;font:16px/1.5 Montserrat,system-ui,sans-serif;box-shadow:0 18px 48px rgba(11,18,36,.3);box-sizing:border-box}' +
        '.zt-inst-h{font-size:21px;margin:0 0 10px;outline:none}.zt-inst-ol{padding-left:22px;margin:0 0 12px}.zt-inst-ol li{margin:0 0 8px}' +
        '.zt-inst-pics{list-style:none;padding:0;margin:0 0 10px;display:grid;grid-template-columns:1fr 1fr;gap:10px;counter-reset:zi}' +
        '.zt-inst-pics li{counter-increment:zi;display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:15px}' +
        '.zt-inst-pics li .zt-inst-tx:before{content:counter(zi) ". "}.zt-inst-pic svg{display:block;width:100%;height:auto}' +
        '.zt-inst-note{margin:0 0 12px;color:#55566E;font-size:14px}.zt-inst-iab{margin:0 0 12px}' +
        '.zt-inst-x{width:100%;min-height:48px;border:0;border-radius:14px;background:#2563EB;color:#fff;font:inherit;font-weight:700;cursor:pointer}' +
        '.zt-inst-x:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}' +
        '[data-install].zt-inst-done{opacity:1;background:#EAF5E4!important;color:#2E7D32!important;border-color:#2E7D32!important;cursor:default}' +
        '[data-install].zt-inst-done:before{content:"✓ "}';
      doc.head.appendChild(s);
    }
    if (!installed && !deferred) related().then(function (yes) { if (yes) { installed = true; lsSet(true); refresh(); } });
  }
  /* 2027-01-02 эзэн «анх нэвтэрч байгаа хүнд шууд суулгах»: нэвтэрсэн хүнд доод буланд нэг удаа жижиг санал (нэг товч + ✕) */
  var NK = 'ztt:instnudge';
  function hasTok() { try { var v = JSON.parse(g.localStorage.getItem('ztt:token') || 'null'); return typeof v === 'string' && v.length >= 30; } catch (e) { return false; } }
  function nudge() {
    try {
      if (installed || INAPP || lsGet() || !hasTok() || doc.getElementById('zt-inudge')) return;
      var day = new Date().toISOString().slice(0, 10), nk = g.localStorage.getItem(NK) || ''; if (nk === 'done' || nk === day) return;   // эзэн 12:20: суулгаагүй хүнд өдөр бүр нэг удаа
      var safari = IOS && !/CriOS|FxiOS|EdgiOS|GSA\//.test(ua);
      if (!deferred && !safari) return;   // нэг товчоор суулгаж болохгүй хөтөчид санал гаргахгүй
      g.localStorage.setItem(NK, day);
      var w = el('div'); w.id = 'zt-inudge'; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Утсандаа суулгах');
      w.style.cssText = 'position:fixed;left:10px;right:10px;bottom:' + (doc.querySelector('.hv-sticky,.zt-tabbar,nav.zt-bottom') ? '78px' : '62px') + ';z-index:9995;background:#102859;color:#fff;border-radius:16px;padding:12px 12px 12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:600 15px/1.35 Montserrat,system-ui,sans-serif;max-width:520px;margin:0 auto';
      w.innerHTML = '<span style="flex:1">📲 Утсандаа суулгаад апп шиг нээгээрэй</span>';
      var b = el('button', '', 'Суулгах'); b.type = 'button'; b.setAttribute('data-install', ''); b.style.cssText = 'min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#fff;color:#102859;font:inherit;font-weight:800;cursor:pointer';
      var x = el('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Хаах'); x.style.cssText = 'min-height:44px;min-width:44px;border:0;border-radius:12px;background:transparent;color:#fff;font-size:18px;cursor:pointer';
      x.addEventListener('click', function () { try { g.localStorage.setItem(NK, day); } catch (e) {} if (w.parentNode) w.parentNode.removeChild(w); });
      b.addEventListener('click', function () { try { g.localStorage.setItem(NK, day); } catch (e) {} g.setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 300); });
      w.appendChild(b); w.appendChild(x); doc.body.appendChild(w); bind(b);
    } catch (e) {}
  }
  g.addEventListener('ztt:login', function () { g.setTimeout(nudge, 1200); });
  g.addEventListener('beforeinstallprompt', function () { g.setTimeout(nudge, 1500); });
  g.setTimeout(function () { if (IOS) nudge(); }, 4000);
  g.ZTTInstall = { open: function (e) { go(e); }, bind: bind, state: function () { return { installed: installed, ready: !!deferred, ios: IOS, inapp: INAPP }; } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
