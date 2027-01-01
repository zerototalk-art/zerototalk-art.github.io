/* Zero to Talk — найзын урилгын код (ref.js v1, эзэн 2026-12-06, review/offer_v2_log.md).
   ?ref=Z1234567 холбоосоор орвол кодыг энэ төхөөрөмжид 60 хоног хадгална (localStorage 'ztt:ref'). Худалдан авахад (index.html?pay=les#une)
   сервер кодыг шалгана: эзэн нь эрхтэй, худалдан авагч өөр хүн бол хөнгөлөлт өгнө. Код нууц биш, зөвхөн урьсан хүнийг тодорхойлно.
   [data-ref-on] элемент байвал (нүүр хуудас) хөнгөлөлтийн мөрийг харуулна. ES5. */
(function (g) {
  'use strict';
  var K = 'ztt:ref', RE = /^Z[A-HJ-NP-Z2-9]{7}$/, TTL = 60 * 864e5;
  function get() { try { var v = JSON.parse(g.localStorage.getItem(K) || 'null'); return v && RE.test(v.c) && Date.now() - Number(v.t) < TTL ? v.c : null; } catch (e) { return null; } }
  try {
    var m = /[?&]ref=([^&#]*)/.exec(g.location.search || ''), c = m ? decodeURIComponent(m[1]).toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
    if (RE.test(c)) g.localStorage.setItem(K, JSON.stringify({ c: c, t: Date.now() }));
  } catch (e) {}
  g.ZTT_REF = { get: get };
  function show() { if (!get()) return; var a = g.document.querySelectorAll('[data-ref-on]'); for (var i = 0; i < a.length; i++) a[i].hidden = false; }
  if (g.document.readyState === 'loading') g.document.addEventListener('DOMContentLoaded', show); else show();
})(window);
