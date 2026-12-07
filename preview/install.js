/* Zero to Talk — «Утсандаа суулгах» (install.js v1, эзэн 2026-12-06: тусдаа апп хийхгүй, сайтыг суулгадаг болгоно; review/offer_v2_log.md).
   [data-install] товч: Android/Chrome — хөтчийн суулгах цонх (beforeinstallprompt); iPhone/iPad Safari — «Хуваалцах» → «Нүүр дэлгэцэнд нэмэх»
   гэсэн монгол заавар; Facebook, Messenger доторх хөтөч — эхлээд Chrome/Safari-аар нээх заавар. Аль хэдийн суулгасан (standalone) бол товч нуугдана. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, deferred = null;
  var ua = navigator.userAgent || '', IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in doc);
  var INAPP = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(ua);
  function standalone() { try { return (g.matchMedia && g.matchMedia('(display-mode: standalone)').matches) || g.navigator.standalone === true; } catch (e) { return false; } }
  g.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  g.addEventListener('appinstalled', function () { deferred = null; hideAll(); });
  function hideAll() { var a = doc.querySelectorAll('[data-install]'); for (var i = 0; i < a.length; i++) a[i].hidden = true; }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var last = null;
  function close() { var o = doc.getElementById('zt-inst'); if (o) o.parentNode.removeChild(o); doc.removeEventListener('keydown', key, true); if (last && last.focus) try { last.focus(); } catch (e) {} }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
  function guide(steps, title) {
    close(); last = doc.activeElement;
    var o = el('div', 'zt-inst-ov'); o.id = 'zt-inst';
    var b = el('div', 'zt-inst-box'); b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-labelledby', 'zt-inst-h');
    var h = el('h2', 'zt-inst-h', title); h.id = 'zt-inst-h'; h.tabIndex = -1; b.appendChild(h);
    var ol = el('ol', 'zt-inst-ol'); steps.forEach(function (s) { ol.appendChild(el('li', '', s)); }); b.appendChild(ol);
    var x = el('button', 'zt-inst-x', 'Ойлголоо'); x.type = 'button'; x.addEventListener('click', close); b.appendChild(x);
    o.appendChild(b); o.addEventListener('click', function (e) { if (e.target === o) close(); });
    doc.body.appendChild(o); doc.addEventListener('keydown', key, true); try { h.focus(); } catch (e) {}
  }
  function go(e) {
    // nav_ux v1 (эзэн 2026-12-08): зөвхөн «Утсандаа суулгах» товчийг хүн өөрөө дарахад нээгдэнэ; ачаалах үед, скриптээр хэзээ ч биш
    var t = e && e.currentTarget; if (!e || e.isTrusted === false || !t || !t.hasAttribute || !t.hasAttribute('data-install')) return;
    if (INAPP) return guide(['Баруун дээд буланд байгаа ⋯ товчийг дарна.', '«Гадны хөтчөөр нээх» (Open in external browser) гэснийг сонгоно.', 'Нээгдсэн Chrome эсвэл Safari хөтөчид «Утсандаа суулгах» товчийг дахин дарна.'], 'Эхлээд хөтчөөр нээгээрэй');
    if (deferred) { var d = deferred; deferred = null; try { d.prompt(); d.userChoice.then(function (c) { if (c && c.outcome === 'accepted') hideAll(); }, function () {}); } catch (e) {} return; }
    if (IOS) return guide(['Safari хөтчөөр энэ хуудсыг нээнэ.', 'Доод хэсэгт байгаа «Хуваалцах» товчийг (дээшээ сумтай дөрвөлжин) дарна.', '«Нүүр дэлгэцэнд нэмэх» (Add to Home Screen) гэснийг сонгоод «Нэмэх» (Add) дарна.', 'Утасныхаа нүүр дэлгэцэн дэх Zero to Talk тэмдгийг дарж нээнэ.'], 'iPhone, iPad дээр суулгах');
    guide(['Chrome хөтчөөр энэ хуудсыг нээнэ.', 'Баруун дээд буланд байгаа ⋮ цэсийг дарна.', '«Суулгах» эсвэл «Нүүр дэлгэцэнд нэмэх» (англиар Install app, Add to Home screen) гэснийг сонгоно.', 'Утасныхаа нүүр дэлгэцэн дэх Zero to Talk тэмдгийг дарж нээнэ.'], 'Утсандаа суулгах');
  }
  function boot() {
    if (standalone()) return hideAll();
    var a = doc.querySelectorAll('[data-install]');
    for (var i = 0; i < a.length; i++) { a[i].hidden = false; a[i].addEventListener('click', go); }
    if (!doc.getElementById('zt-inst-css')) {
      var s = el('style'); s.id = 'zt-inst-css';
      s.textContent = '.zt-inst-ov{position:fixed;inset:0;z-index:70;background:rgba(11,18,36,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px}' +
        '@media (min-width:640px){.zt-inst-ov{align-items:center}}' +
        '.zt-inst-box{background:#fff;color:#14213D;border-radius:24px;max-width:460px;width:100%;padding:20px;font:16px/1.5 Montserrat,system-ui,sans-serif;box-shadow:0 18px 48px rgba(11,18,36,.3)}' +
        '.zt-inst-h{font-size:21px;margin:0 0 10px;outline:none}.zt-inst-ol{padding-left:22px;margin:0 0 12px}.zt-inst-ol li{margin:0 0 8px}' +
        '.zt-inst-x{width:100%;min-height:48px;border:0;border-radius:14px;background:#2563EB;color:#fff;font:inherit;font-weight:700;cursor:pointer}' +
        '.zt-inst-x:focus-visible{outline:3px solid #C2410C;outline-offset:2px}';
      doc.head.appendChild(s);
    }
  }
  g.ZTTInstall = { open: function (e) { go(e); } };   // trusted [data-install] click event only
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
