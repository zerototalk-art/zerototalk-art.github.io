/* Zero to Talk — дизайны 4 засвар (2026-12-21). Бусад файлыг өөрчлөхгүй; menu.js-ээс ачаалагдана.
   1) Үгийн сан: «Дууссан / Үзээгүй / Анхаарах» тэмдэглэгээг картуудаас тусгаарлаж «Тэмдэглэгээ:» гэсэн тайлбар болгов.
   2) Тоглоом: утсанд лого дээд мөрөнд, хуудасны доторх лого нуугдана.
   3) Үгийн сан: утасны дээд мөрөнд «Zero to Talk» нэр харагдана.
   4) Миний булан, Сорил дадлага: утсанд урт тайлбар эвхэгдэнэ. */
(function (g) {
  'use strict';
  var d = g.document;
  if (!d || g.__zttFix2) return;
  g.__zttFix2 = 1;

  function phone() { try { return g.matchMedia('(max-width:719px)').matches; } catch (e) { return false; } }

  var LOGO = '<svg width="36" height="33" viewBox="0 0 120 110" aria-hidden="true"><rect x="4" y="4" width="112" height="84" rx="28" fill="#2563EB"/><path d="M30 84 L20 106 L54 84 Z" fill="#2563EB"/><text x="60" y="66" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="56" font-weight="800" fill="#fff">0</text></svg>';

  var CSS = '' +
    /* 1. тэмдэглэгээний тайлбар: картаас өөр харагдана */
    '.zs-legend{align-items:center;gap:6px 8px;margin:6px 0 18px;padding:8px 12px;border:1px dashed #AEBBD6;border-radius:12px;background:#F4F7FF}' +
    '.zs-legend::before{content:"Тэмдэглэгээ:";flex:0 0 100%;font:700 13px/1.3 Montserrat,system-ui,sans-serif;color:#3B4663}' +
    '.zs-legend .zs-b{font-size:12px;padding:1px 8px}' +
    /* 2. тоглоом: хуудасны доторх лого нуугдана */
    'body.zt-fx-brand .gm-brand{display:none!important}' +
    '.zt-mbar .zt-mlogo2{flex:1;min-width:0;display:inline-flex;align-items:center;min-height:48px;text-decoration:none;font:800 17px/1.2 Montserrat,system-ui,sans-serif;color:#1D4ED8}' +
    '.zt-mbar .zt-mlogo2 svg{flex:none;margin-right:8px}' +
    /* 3. үгийн сан: утасны мөрөнд нэр харагдана */
    '@media (max-width:429px){.pg-learn .hdr a.home span{display:inline!important;font:800 17px/1.2 Montserrat,system-ui,sans-serif;color:#1D4ED8;white-space:nowrap}.pg-learn .hdr a.home{overflow:visible}}' +
    /* 4. эвхдэг тайлбар */
    'details.zt-fold{margin:12px 0;border:1px solid #D5DEF0;border-radius:14px;background:#fff}' +
    'details.zt-fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:10px 14px;font:700 16px/1.35 Montserrat,system-ui,sans-serif;color:#1E2140;border-radius:14px}' +
    'details.zt-fold>summary::-webkit-details-marker{display:none}' +
    'details.zt-fold>summary::after{content:"";flex:none;width:9px;height:9px;border-right:2.5px solid #1D4ED8;border-bottom:2.5px solid #1D4ED8;transform:rotate(45deg);margin:-4px 4px 0 0;transition:transform .15s}' +
    'details.zt-fold[open]>summary::after{transform:rotate(-135deg);margin-top:4px}' +
    'details.zt-fold>summary:focus-visible{outline:3px solid #2563EB;outline-offset:2px}' +
    'details.zt-fold>summary::before{content:none!important;display:none!important}details.zt-fold{box-shadow:none!important;outline:0}' +
    'details.zt-fold>.zt-fold-body{padding:0 14px 12px}' +
    'details.zt-fold>.zt-fold-body>:first-child{margin-top:0}';

  function addCss() {
    if (d.getElementById('zt-fix2-css')) return;
    var s = d.createElement('style'); s.id = 'zt-fix2-css'; s.textContent = CSS;
    (d.head || d.documentElement).appendChild(s);
  }

  /* ---- 2. тоглоомын лого дээд мөрөнд ---- */
  function fixBrand() {
    var brand = d.querySelector('.gm-brand');
    var mbar = d.querySelector('.zt-mbar');
    if (!brand || !mbar || mbar.querySelector('.zt-mlogo2, .zt-mlogo')) return;
    var fill = mbar.querySelector('.zt-mfill');
    var a = d.createElement('a');
    a.className = 'zt-mlogo2'; a.href = './'; a.setAttribute('aria-label', 'Zero to Talk нүүр хуудас');
    a.innerHTML = LOGO + '<span>Zero to Talk</span>';
    if (fill) mbar.replaceChild(a, fill); else mbar.insertBefore(a, mbar.firstChild);
    d.body.className += ' zt-fx-brand';
  }

  /* ---- 4. эвхдэг тайлбар ---- */
  function fold(startEl, endEl, label, open) {
    if (!startEl || startEl.getAttribute('data-zt-fold')) return;
    var det = d.createElement('details'); det.className = 'zt-fold'; det.setAttribute('data-zt-fold', '1');
    if (open) det.open = true;
    var sum = d.createElement('summary'); sum.textContent = label;
    var body = d.createElement('div'); body.className = 'zt-fold-body';
    startEl.parentNode.insertBefore(det, startEl);
    det.appendChild(sum); det.appendChild(body);
    var n = startEl, stop = endEl ? endEl.nextSibling : null;
    while (n && n !== stop) { var nx = n.nextSibling; body.appendChild(n); n = nx; }
    startEl.setAttribute('data-zt-fold', '1');
  }

  function foldSoril() {
    var main = d.getElementById('sr'); if (!main) return;
    var hs = main.querySelectorAll('h2');
    for (var i = 0; i < hs.length; i++) {
      if (/Сорил хэрхэн явагдах вэ/.test(hs[i].textContent)) {
        var h = hs[i], list = h.nextElementSibling;
        if (list && /^(UL|OL)$/.test(list.tagName) && !h.closest('details')) {
          var lab = h.textContent.trim(); h.parentNode.removeChild(h);
          fold(list, list, lab, false);
        }
      }
    }
  }

  function foldMember() {
    var sale = d.getElementById('mb-sale');
    if (sale) {
      var h = sale.querySelector('.mb-vh'), ul = sale.querySelector('ul.mb-value');
      if (h && ul && !ul.closest('details')) { var lab = h.textContent.trim(); h.parentNode.removeChild(h); fold(ul, ul, lab, false); }
    }
    var ps = d.querySelectorAll('.ux-guest p, #mp-prog p, #mb-page p');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.textContent.length > 110 && !p.closest('details') && !p.getAttribute('data-zt-fold')) {
        fold(p, p, /^Хичээл үзвэл/.test(p.textContent.trim()) ? 'Ахиц хаана хадгалагддаг вэ?' : 'Дэлгэрэнгүй', false);
      }
    }
  }


  /* ---- 5. Дүрмийн урт тайлбар: утсан дээр эхний хэсэг харагдаж, үлдсэн нь «Үргэлжлүүлж унших» дор (текст хасагдахгүй) ---- */
  function foldExplain() {
    var ex = d.querySelectorAll('.l2-explain');
    for (var i = 0; i < ex.length; i++) {
      var e = ex[i];
      if (e.getAttribute('data-zt-fold') || e.querySelector('details.zt-fold')) continue;
      var kids = [].slice.call(e.children);
      if (kids.length < 4 || e.offsetHeight < 900) continue;
      var shown = 0, cut = 0;
      for (var k = 0; k < kids.length - 1; k++) { shown += kids[k].offsetHeight; cut = k + 1; if (shown >= 420) break; }
      var rest = kids.slice(cut); if (rest.length < 2) continue;
      var det = d.createElement('details'); det.className = 'zt-fold'; det.setAttribute('data-zt-fold', '1');
      var sum = d.createElement('summary'); sum.textContent = 'Үргэлжлүүлж унших (' + rest.length + ' хэсэг)';
      var body = d.createElement('div'); body.className = 'zt-fold-body';
      det.appendChild(sum); det.appendChild(body); e.appendChild(det);
      rest.forEach(function (n) { body.appendChild(n); });
      e.setAttribute('data-zt-fold', '1');
    }
  }

  function runFolds() {
    if (!phone()) return;
    foldSoril(); foldMember(); foldExplain();
  }

  function init() {
    addCss();
    var tries = 0;
    (function tick() {
      fixBrand(); runFolds();
      if (++tries < 12) setTimeout(tick, 500);
    })();
    ['sr', 'mb-page', 'mp-prog', 'ux-sumtop', 'l2'].forEach(function (id) {
      var el = d.getElementById(id) || d.querySelector('.' + id);
      if (el && g.MutationObserver) new MutationObserver(function () { runFolds(); }).observe(el, { childList: true, subtree: true });
    });
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})(window);
