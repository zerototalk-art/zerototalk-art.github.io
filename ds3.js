/* ds3.js — загварын нэмэлт мэдээллийн самбар (2026-12-30). Зөвхөн энэ төхөөрөмжид хадгалагдсан бодит өгөгдлийг уншиж харуулна;
   юу ч бичихгүй, бусад скриптийн ажиллагаанд хүрэхгүй. ES5. */
(function (g) {
  'use strict';
  var doc = g.document;
  function ls(k, d) { try { var v = g.localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
  function day() { return Math.floor((Date.now() + 8 * 36e5) / 864e5); }   // Улаанбаатарын өдөр (status.js-тэй ижил)
  var IC = {
    goal: '<svg viewBox="0 0 24 24" fill="none" stroke="#1265E8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="#1265E8"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="#E5484D" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M8 17h2"/></svg>',
    fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.8 5.6 4.8 10.4A4.8 4.8 0 0112 18a4.8 4.8 0 01-4.8-5.1c0-2 .9-3.4 2-4.6.2 1.6 1 2.6 2 3.1-.6-3 0-5.8.8-8.9z" fill="#F97316"/><path d="M12 21.5a5.5 5.5 0 01-5.5-5.4c0-1.2.4-2.2 1-3 .5 1.7 1.9 2.7 3.3 2.9-.3-1.5.1-2.9 1.2-4.2.4 2.3 3.1 3.2 3.1 5.6a3.1 3.1 0 01-3.1 3.1" fill="#FB923C"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="#FBBF24" stroke="#F59E0B" stroke-width="1.2" stroke-linejoin="round"/></svg>'
  };
  function tile(ic, lab, val) { return '<div class="d3-st"><span class="d3-sti">' + ic + '</span><span class="d3-stt"><small>' + lab + '</small><b>' + val + '</b></span></div>'; }

  /* Үгийн сан: Өнөөдрийн зорилт · Эхэлсэн · Давтах */
  function vocab() {
    var box = doc.querySelector('.vc-today'); if (!box || doc.getElementById('d3-vst')) return;
    var V = ls('ztt:vocab', {}) || {}, W = V.w || {}, d = day(), st = 0, due = 0;
    Object.keys(W).forEach(function (k) { var x = W[k] || {}; st++; if (typeof x.due === 'number' && x.due <= d) due++; });
    var m = /\/\s*(\d+)/.exec((doc.querySelector('.vc-stat') || {}).textContent || ''), goal = m ? m[1] : '10';
    box.insertAdjacentHTML('beforebegin', '<div class="d3-stats d3-3" id="d3-vst" aria-label="Үгийн сангийн ахиц">' +
      tile(IC.goal, 'Өнөөдрийн зорилт', goal + ' үг') + tile(IC.ok, 'Эхэлсэн', st + ' үг') + tile(IC.cal, 'Давтах', due + ' үг') + '</div>');
  }
  /* Үгийн сангийн сэдвийн дүрс — сэдвийн нэрээр */
  var TOP = [[/хоол|ундаа|кафе|ресторан/i, 'food'], [/ажил|мэргэжил|оффис|хурал/i, 'work'], [/аялал|зам|унаа|буудал|нисэх|хот/i, 'travel'], [/хүмүүс|гэр бүл|найз|танилц|нэр/i, 'people'], [/улс|иргэн|хэл/i, 'globe'], [/цаг|өдөр|сар|он/i, 'time'], [/дэлгүүр|үнэ|мөнгө|тоо/i, 'shop'], [/гэр|өрөө|байр/i, 'home']];
  function vocabIcons() {
    var s = doc.querySelectorAll('.vc-set:not([data-d3i])');
    for (var i = 0; i < s.length; i++) {
      var n = (s[i].querySelector('.vc-sn') || s[i]).textContent || '', k = 'book';
      for (var j = 0; j < TOP.length; j++) if (TOP[j][0].test(n)) { k = TOP[j][1]; break; }
      s[i].setAttribute('data-d3i', k);
    }
  }
  /* Тоглоом: Өдрийн зорилт · Нийт оноо · Дараалсан өдөр */
  function game() {
    var modes = doc.querySelector('.gm-modes'); if (!modes || doc.getElementById('d3-gst')) return;
    var P = 'ztt:game:', xp = num(ls(P + 'xp', 0)), xd = ls(P + 'xpd', null), d = day(), today = xd && xd.d === d ? num(xd.x) : 0;
    var S = ls(P + 'streak', null), s = 0;
    if (S && typeof S.l === 'number') { if (d <= S.l) s = S.s | 0; else if (d - S.l - 1 <= (S.f | 0)) s = S.s | 0; }
    modes.insertAdjacentHTML('afterend', '<div class="d3-stats d3-3 d3-row" id="d3-gst" aria-label="Тоглоомын ахиц">' +
      tile(IC.fire, 'Өдрийн зорилт', Math.min(today, 30) + ' / 30 оноо') + tile(IC.star, 'Нийт оноо', String(xp)) + tile(IC.cal, 'Дараалсан өдөр', s + ' өдөр') + '</div>');
  }
  function run() { try { vocab(); vocabIcons(); game(); } catch (e) {} }
  var tm = 0;
  function boot() {
    run();
    if (g.MutationObserver) new g.MutationObserver(function () { clearTimeout(tm); tm = setTimeout(run, 150); }).observe(doc.body, { childList: true, subtree: true });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
