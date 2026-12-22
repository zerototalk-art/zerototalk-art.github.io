/* Zero to Talk — design v2.6: «Хиймэл оюунтай ярилцах» хэсгийн урт жагсаалтыг богиносгох (эзэн 2026-12-20 21:18).
   Зөвхөн харагдах байдал: ul.tk-list бүрт эхний 6 сэдвийг харуулж, үлдсэнийг «Бүгдийг харах (N)» товчоор нээнэ.
   Сэдвийн карт, холбоос, товч өөрчлөгдөхгүй. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, N = 6;
  function apply(ul) {
    var items = [], i, c;
    for (i = 0; i < ul.children.length; i++) { c = ul.children[i]; if (c.className.indexOf('dv2t-more') < 0) items.push(c); }
    var old = ul.querySelector('.dv2t-more');
    if (items.length <= N) { if (old) old.parentNode.removeChild(old); return; }
    var open = ul.getAttribute('data-dv2t') === 'open';
    items.forEach(function (it, k) { var d = (!open && k >= N) ? 'none' : ''; if (it.style.display !== d) it.style.display = d; });
    if (!old) {
      old = doc.createElement('li'); old.className = 'dv2t-more';
      var b = doc.createElement('button'); b.type = 'button'; old.appendChild(b);
      b.addEventListener('click', function () { ul.setAttribute('data-dv2t', ul.getAttribute('data-dv2t') === 'open' ? '' : 'open'); apply(ul); });
    }
    var tx = open ? 'Хураах' : 'Бүх сэдвийг харах (' + items.length + ')';   /* site7 */ if (old.firstChild.textContent !== tx) old.firstChild.textContent = tx;
    if (ul.lastChild !== old) ul.appendChild(old);
  }
  function split() {
    if (g.innerWidth < 1040) return;
    var tk = doc.getElementById('tk'); if (!tk) return;
    var side = tk.querySelector(':scope > .zt-side'), body = tk.querySelector(':scope > .zt-body');
    if (!side) { side = doc.createElement('div'); side.className = 'zt-side'; body = doc.createElement('div'); body.className = 'zt-body'; tk.insertBefore(body, tk.firstChild); tk.insertBefore(side, tk.firstChild); tk.className += ' zt-split'; }
    var kids = [].slice.call(tk.children);
    kids.forEach(function (c) {
      if (c === side || c === body) return;
      var left = c.matches('h1, .ol-about, .tk-login');
      (left ? side : body).appendChild(c);
    });
  }
  var busy = false;
  function scan() {
    if (busy) return; busy = true;
    try { split(); var ls = doc.querySelectorAll('ul.tk-list'); for (var i = 0; i < ls.length; i++) apply(ls[i]); } finally { busy = false; }
  }
  if (g.MutationObserver) new MutationObserver(function () { if (!busy) scan(); }).observe(doc.body || doc.documentElement, { childList: true, subtree: true });
  scan();
})(window);
