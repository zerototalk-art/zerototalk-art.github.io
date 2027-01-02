/* Zero to Talk — нэг хуваалцах туслах (ux_1213, эзэн 2026-12-13 01:27: «Хуваалцах чинь FB рүү болохгүй байна, ер нь яаж хуваалцах юм»).
   Шалтгаан: navigator.share-д зөвхөн {text} өгөхөд Фэйсбүүк апп урьдчилж бичсэн бичвэрийг хаядаг тул юу ч очихгүй байсан.
   ZTTShare.open({ url, text, title, file, src }) — url ҮРГЭЛЖ (байхгүй бол одоогийн хуудас), богино text. Жижиг самбар:
     «Фэйсбүүкт хуваалцах»  https://www.facebook.com/sharer/sharer.php?u=<url>  (Фэйсбүүк хуудасны og: зураг, гарчгийг өөрөө авна)
     «Messenger-ээр илгээх» утсанд fb-messenger://share?link=<url>; компьютерт (апп ID шаарддаг) → холбоосыг хуулна
     «Бусад апп»            navigator.share({ title, text, url [, files] }) — хөтөч дэмжвэл л
     «Холбоос хуулах»       бичвэр + холбоос → «Хуулагдлаа»
   ES5, гадны сангүй. Монгол бичвэр data-zb (засах горим). */
(function (g) {
  'use strict';
  var doc = g.document;
  var TX = {"sh.h": "Хуваалцах", "sh.fb": "Фэйсбүүкт хуваалцах", "sh.ms": "Мессенжерээр илгээх", "sh.more": "Бусад апп", "sh.copy": "Холбоос хуулах", "sh.copied": "Хуулагдлаа", "sh.copyhand": "Хуулж аваарай:", "sh.msdesk": "Холбоос хуулагдлаа. Мессенжерт буулгаж илгээгээрэй.", "sh.close": "Хаах", "sh.fbcopied": "Бичвэр хуулагдлаа. Фэйсбүүкийн нийтлэл бичих хэсэгт буулгаарай (Paste)."};
  function t(k) { return TX[k] != null ? TX[k] : k; }
  var ua = navigator.userAgent || '', MOB = /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in doc);
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function absUrl(u) { var a = doc.createElement('a'); a.href = u || g.location.href; return a.href; }
  var last = null, toastT = null;
  function close() { var o = doc.getElementById('zt-share'); if (o) o.parentNode.removeChild(o); doc.removeEventListener('keydown', key, true); if (last && last.focus) try { last.focus(); } catch (e) {} }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
  function toast(msg) {
    var p = doc.getElementById('zt-share-toast');
    if (!p) { p = el('p', 'zt-share-toast'); p.id = 'zt-share-toast'; p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite'); doc.body.appendChild(p); }
    p.textContent = msg; p.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { p.hidden = true; }, 3500);
  }
  function copy(s, okMsg) {
    var ok = function () { if (okMsg !== false) toast(okMsg || t('sh.copied')); }, fail = function () { try { g.prompt(t('sh.copyhand'), s); } catch (e) {} };
    try {
      if (navigator.clipboard && g.isSecureContext) return navigator.clipboard.writeText(s).then(ok, function () { legacy(s) ? ok() : fail(); });
    } catch (e) {}
    if (legacy(s)) ok(); else fail();
  }
  function legacy(s) {
    try { var ta = el('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; doc.body.appendChild(ta); ta.select(); var r = doc.execCommand('copy'); doc.body.removeChild(ta); return !!r; } catch (e) { return false; }
  }
  function links(o) {
    var u = encodeURIComponent(o.url);
    return { fb: 'https://www.facebook.com/sharer/sharer.php?u=' + u, ms: MOB ? 'fb-messenger://share?link=' + u : null };
  }
  function css() {
    if (doc.getElementById('zt-share-css')) return;
    var s = el('style'); s.id = 'zt-share-css';
    s.textContent = '.zt-share-ov{position:fixed;inset:0;z-index:72;background:rgba(11,18,36,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px}' +
      '@media (min-width:640px){.zt-share-ov{align-items:center}}' +
      '.zt-share-box{background:#fff;color:#1E2140;border-radius:24px;max-width:420px;width:100%;padding:18px;box-sizing:border-box;font:16px/1.45 Montserrat,system-ui,sans-serif;box-shadow:0 18px 48px rgba(11,18,36,.3)}' +
      '.zt-share-h{font-size:20px;font-weight:800;margin:0 0 4px;outline:none}.zt-share-u{margin:0 0 12px;color:#55566E;font-size:13px;word-break:break-all}' +
      '.zt-share-l{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:8px}' +
      '.zt-share-l a,.zt-share-l button{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;box-sizing:border-box;padding:10px 14px;border-radius:14px;border:1.5px solid rgba(11,99,93,.4);background:#fff;color:#1D4ED8;font:700 16px/1.2 Montserrat,system-ui,sans-serif;text-decoration:none;cursor:pointer;text-align:left}' +
      '.zt-share-l a:hover,.zt-share-l button:hover{border-color:#1D4ED8;background:#EFF4FF}.zt-share-l .zt-sh-fb{background:#2563EB;border-color:#2563EB;color:#fff}' +
      '.zt-share-l svg{width:22px;height:22px;flex:none}.zt-share-x{width:100%;min-height:44px;border:0;background:none;color:#55566E;font:600 15px Montserrat,system-ui,sans-serif;cursor:pointer}' +
      '.zt-share-l a:focus-visible,.zt-share-l button:focus-visible,.zt-share-x:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}' +
      '.zt-share-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:80;margin:0;background:#1E2140;color:#fff;padding:10px 16px;border-radius:12px;font:600 15px Montserrat,system-ui,sans-serif;max-width:90vw}';
    s.textContent += '.zt-fbstep{margin:0 0 10px}.zt-fb-ok{margin:0 0 8px;font-weight:800;color:#166534}.zt-fb-tx{white-space:pre-line;margin:0 0 10px;padding:10px 12px;background:#F3F5FA;border-radius:12px;font-size:14px;max-height:160px;overflow:auto}.zt-fb-how{margin:0 0 12px;font-size:15px}.zt-fb-go{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:14px;background:#2563EB;color:#fff;font-weight:800;text-decoration:none}.zt-fb-go:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}';
    doc.head.appendChild(s);
  }
  var IC = {
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v1.9H8v3.2h2.6V22H14v-10.3h2.6l.4-3.2z"/></svg>',
    ms: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.4 2 2 6.1 2 11.4c0 2.9 1.4 5.5 3.7 7.2V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.6 0 10-4.1 10-9.4S17.6 2 12 2zm1 12.6l-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 5-2.7z"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="12" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 11l8-4M8 13l8 4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
  };
  function item(cls, ic, id, href, on) {
    var li = el('li'), a = el(href ? 'a' : 'button', cls);
    if (href) { a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } } else a.type = 'button';
    a.innerHTML = ic + '<span data-zb="' + id + '"></span>'; a.lastChild.textContent = t(id); a.setAttribute('data-sh', cls.replace('zt-sh-', ''));
    if (on) a.addEventListener('click', on);
    li.appendChild(a); return li;
  }
  var FBX = {   // src → Фэйсбүүкийн нийтлэлийн төгсгөл (Мессенжерийн бичвэрээс тусдаа)
    place: 'Zero to Talk-ийн түвшин тогтоох сорил 4–12 минут, үнэгүй. Та ч түвшингээ мэдээрэй 👇',
    quick: 'Zero to Talk-ийн 1 минутын англи хэлний сорил үнэгүй. Та ч оролдоод үзээрэй 👇',
    game: 'Zero to Talk-ийн англи хэлний тоглоомууд үнэгүй. Тоглонгоо англи үг цээжилцгээе 👇',
    game_daily: 'Zero to Talk-ийн өдрийн англи хэлний тоглоом үнэгүй. Та ч өнөөдөр тоглоод үзээрэй 👇',
    invite: 'Zero to Talk — монгол тайлбартай онлайн англи хэлний сургалт 👇',
    lesson: 'Zero to Talk — монгол тайлбартай онлайн англи хэлний сургалт. Туршилтын хичээл 5 минут, үнэгүй 👇'
  };
  function open(o) {
    o = o || {}; o.url = absUrl(o.url);
    try { var inv = g.localStorage.getItem('ztt:inv'); if (inv && /^(game|game_daily|soril|soril_ch|lesson|place|quick)$/.test(String(o.src || '')) && !/[?&]ref=/.test(o.url)) { var hi = o.url.indexOf('#'), base = hi < 0 ? o.url : o.url.slice(0, hi), hs = hi < 0 ? '' : o.url.slice(hi); o.url = base + (base.indexOf('?') < 0 ? '?' : '&') + 'ref=' + encodeURIComponent(inv) + hs; } } catch (e) {}   // challenge_v1
 o.text = String(o.text || '').trim(); o.title = o.title || 'Zero to Talk';
    css(); close(); last = doc.activeElement;
    var L = links(o), all = (o.text ? o.text + ' ' : '') + o.url;
    if (!o.fbText) o.fbText = (o.text ? o.text + '\n' : '') + (FBX[o.src] || FBX.lesson);   // 2027-01-02 18:35 эзэн «бүх газар адил»: хуваалцах бүх газар Фэйсбүүкийн бичвэр хуулагдана
    var ov = el('div', 'zt-share-ov'); ov.id = 'zt-share';
    var b = el('div', 'zt-share-box'); b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-labelledby', 'zt-share-h');
    var h = el('h2', 'zt-share-h', t('sh.h')); h.id = 'zt-share-h'; h.tabIndex = -1; h.setAttribute('data-zb', 'sh.h'); b.appendChild(h);
    var u = el('p', 'zt-share-u', o.url); u.setAttribute('data-url', o.url); b.appendChild(u);
    var ul = el('ul', 'zt-share-l');
    ul.appendChild(item('zt-sh-fb', IC.fb, 'sh.fb', L.fb, function (e) {   // 2027-01-02 18:53 эзэн «бичиг нь байхгүй»: Фэйсбүүк сайтаас бичвэр оруулахыг зөвшөөрдөггүй — эхлээд бичвэрийг хуулж, харуулаад, дараа нь Фэйсбүүк нээнэ
      if (!o.fbText) { setTimeout(close, 50); return; }
      e.preventDefault(); copy(String(o.fbText), false);
      var st = el('div', 'zt-fbstep');
      st.innerHTML = '<p class="zt-fb-ok">✓ Нийтлэлийн бичвэр хуулагдлаа</p><p class="zt-fb-tx"></p><p class="zt-fb-how">Фэйсбүүк нээгдмэгц бичих хэсэгт хуруугаа удаан дараад <b>«Буулгах» (Paste)</b> гэж дарна.</p>';
      st.querySelector('.zt-fb-tx').textContent = String(o.fbText);
      var go = el('a', 'zt-fb-go', 'Фэйсбүүк нээх'); go.href = L.fb; go.target = '_blank'; go.rel = 'noopener'; go.addEventListener('click', function () { copy(String(o.fbText), false); setTimeout(close, 300); });
      st.appendChild(go); ul.parentNode.replaceChild(st, ul); try { go.focus(); } catch (x) {}
    }));
    if (L.ms) ul.appendChild(item('zt-sh-ms', IC.ms, 'sh.ms', L.ms, function () { setTimeout(close, 50); }));
    else ul.appendChild(item('zt-sh-ms', IC.ms, 'sh.ms', null, function () { copy(all, t('sh.msdesk')); close(); }));
    var N = navigator;
    if (N.share) ul.appendChild(item('zt-sh-more', IC.more, 'sh.more', null, function () {
      var d = { title: o.title, text: o.text, url: o.url };
      try { if (o.file && N.canShare && N.canShare({ files: [o.file] })) d = { files: [o.file], title: o.title, text: all }; } catch (e) {}
      close();
      try { var p = N.share(d); if (p && p.then) p.then(null, function (e) { if (!e || e.name !== 'AbortError') copy(all); }); } catch (e) { copy(all); }
    }));
    ul.appendChild(item('zt-sh-copy', IC.copy, 'sh.copy', null, function () { copy(all); close(); }));
    b.appendChild(ul);
    var x = el('button', 'zt-share-x', t('sh.close')); x.type = 'button'; x.addEventListener('click', close); b.appendChild(x);
    ov.appendChild(b); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    doc.body.appendChild(ov); doc.addEventListener('keydown', key, true); try { h.focus(); } catch (e) {}
    g.ZTTShare.last = { url: o.url, text: o.text, fb: L.fb, ms: L.ms, src: o.src || '' };
    return ov;
  }
  g.ZTTShare = { open: open, links: links, copy: copy, version: '1', last: null };
})(window);
