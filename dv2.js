/* Zero to Talk — design v2: «Хичээлүүд» жагсаалтын бүлгийг эвхэх (эзэн 2026-12-20 17:19 «урт хэвээрээ»).
   Зөвхөн харагдах байдал: lesson2.js-ийн зурсан .l2-list-д h3.l2-unith бүрийг товч болгож, тэр бүлгийн хичээлүүдийг нууж/харуулна.
   Анх нээлттэй бүлэг: дуусаагүй, түгжээгүй хичээлтэй эхний бүлэг (байхгүй бол эхний бүлэг). Хичээлийн товч, холбоос өөрчлөгдөхгүй. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, busy = false, opened = {};
  try { if (!doc.getElementById('ux6a-dv2')) { var ux6s = doc.createElement('style'); ux6s.id = 'ux6a-dv2'; ux6s.textContent = 'html body .l2-list>.l2-unith .dv2-n,html body.zt-v2 .l2-list>.l2-unith .dv2-n{flex:0 1 auto;min-width:0;max-width:52%;text-align:right;line-height:1.3}html body .l2-list>.l2-unith .dv2-n::after,html body.zt-v2 .l2-list>.l2-unith .dv2-n::after{flex:none;display:inline-block;width:8px;height:8px;min-width:8px;margin-left:8px;vertical-align:middle}'; (doc.head || doc.documentElement).appendChild(ux6s); } } catch (e) {}   // site6a: урт шошго мөр таслана
  function apply(list) {
    if (busy) return; busy = true;
    try {
      var kids = list.children, groups = [], cur = null, i;
      for (i = 0; i < kids.length; i++) {
        var el = kids[i];
        if (el.tagName === 'H3' && /\bl2-unith\b/.test(el.className)) { cur = { h: el, items: [] }; groups.push(cur); }
        else if (cur && /\bl2-li\b/.test(el.className)) cur.items.push(el);
      }
      if (groups.length < 2) return;
      var h0 = groups[0].h; if (!h0.getAttribute('data-dv2t')) h0.setAttribute('data-dv2t', h0.textContent || ''); var key = groups.length + ':' + h0.getAttribute('data-dv2t');
      if (!(key in opened)) {
        var pick = 0;
        for (i = 0; i < groups.length; i++) {
          var ok = groups[i].items.some(function (b) { return !/\block\b/.test(b.className) && !/\bzs-done\b/.test(b.className); });
          if (ok) { pick = i; break; }
        }
        opened[key] = {}; opened[key][pick] = true;
      }
      var st = opened[key];
      groups.forEach(function (gr, k) {
        var on = !!st[k], h = gr.h;
        if (!h.getAttribute('data-dv2')) {
          h.setAttribute('data-dv2', '1'); h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
          var c = doc.createElement('span'); c.className = 'dv2-n'; h.appendChild(c);
          var tog = function () { st[k] = !st[k]; busy = false; apply(list); };
          h.addEventListener('click', tog);
          h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
        }
        var done = gr.items.filter(function (b) { return /\bzs-done\b/.test(b.className); }).length;
        var nR = 0, nE = 0;   // site6a (ux_a 3): давтлага, шалгалтыг хичээлд тоолохгүй
        gr.items.forEach(function (b) { var id = b.getAttribute('data-l') || b.getAttribute('data-plan') || ''; if (/_exam/.test(id)) nE++; else if (/^(a2_|b1_|b2_)?d\d+$/.test(id)) nR++; });
        var cnt = h.querySelector('.dv2-n'); if (cnt) cnt.textContent = (gr.items.length - nR - nE) + '\u00a0хичээл' + (nR ? ' +\u00a0давтлага' : '') + (nE ? ' +\u00a0шалгалт' : '') + (done ? ' · ' + done + ' дууссан' : '');
        h.setAttribute('aria-expanded', on ? 'true' : 'false');
        h.className = h.className.replace(/\s*dv2-on/g, '') + (on ? ' dv2-on' : '');
        gr.items.forEach(function (b) { b.className = b.className.replace(/\s*dv2-hid/g, '') + (on ? '' : ' dv2-hid'); });
      });
    } finally { busy = false; }
  }
  function hook() {
    var list = doc.querySelector('.l2-list');
    if (!list || list.getAttribute('data-dv2o')) return;
    list.setAttribute('data-dv2o', '1');
    apply(list);
    if (g.MutationObserver) new MutationObserver(function () { if (!busy) apply(list); }).observe(list, { childList: true });
  }
  if (g.MutationObserver) new MutationObserver(hook).observe(doc.body || doc.documentElement, { childList: true, subtree: true });
  hook();
})(window);
