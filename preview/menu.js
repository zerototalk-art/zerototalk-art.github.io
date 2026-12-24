/* Zero to Talk — цэс (owner_layout v1, эзэн 2026-12-08 13:53: 10 зүйл, нэг дараалал утас ба компьютерт: Нүүр хуудас · Хичээлүүд · Сорил дадлага · Хиймэл оюунтай ярилцах · Үгийн сан · Толь бичиг · Тоглоом · Туршилтын хичээл · Түвшин тогтоох сорил · Миний булан; offer v2 review C-H1, 2026-12-06; review/offer_v2_fix_log.md; v2: final review C-D1/D8/D9, review/final_fix_20261206_log.md).
   Утас (960px-ээс нарийн): «☰ Цэс» товч, дарахад жагсаалт: Нүүр, Хичээл, Үгийн сан, Толь бичиг, Тоглоом, Сорил дадлага, Хиймэл оюунтай ярилцах, Миний булан (nav_ux v1, эзэн 2026-12-08: «Богино сэдвүүд»-гүй, шууд зүйлүүд).
   Хуудсанд утасны дээд мөр байвал (.zt-phd, .lp-hdr, .hdr.ds-phone, сорилын .hdr) товчийг түүн дотор нэмнэ; байхгүй бол хуудасны дээд талд
   нимгэн мөр (лого + товч) нэмнэ.
   Компьютер (≥960px): дээд мөр (.ds-bar) бүх хуудсанд нэг ижил цэстэй (байхгүй хуудсанд — сорил, худалдан авах, нууцлал — нэмнэ).
   Мөр багтахгүй бол дарааллаар нь нягтруулна: зай багасгах → логоны бичиг нуух → товчны богино нэр → товч нуух → үлдсэн цэсийг «☰ Цэс»-д.
   Цэсний холбоос «Үнэгүй туршилтын хичээл» товчны доор хэзээ ч орохгүй, хэвтээ гүйлгээ үүсгэхгүй. ES5 (iOS 14), гадны сан хэрэглэхгүй. */
(function (g) {
  'use strict';
  var doc = g.document;
  var DESK = [["lesson2.html", "Хичээл"], ["talk.html", "Ярих"], ["learn.html", "Сан"], ["member.html", "Миний булан"]];   // fix11: 4 товч, бүх хүнд адил
  var ITEMS = DESK;
  var ALL = DESK;
  var CSS = '.zt-mbar{display:flex;align-items:center;gap:8px;max-width:720px;margin:0 auto;padding:4px 12px;box-sizing:border-box}' +
    '.zt-mbar .zt-mlogo{flex:1;min-width:0;display:inline-flex;align-items:center;min-height:48px;text-decoration:none;font:800 17px/1.2 Montserrat,system-ui,sans-serif;color:#1D4ED8}' +
    '.zt-mbar .zt-mlogo svg{flex:none;margin-right:8px}.zt-mbar .zt-mfill{flex:1}' +
    '.zt-mbtn,.zt-dbtn{display:inline-flex;align-items:center;gap:6px;min-height:44px;min-width:44px;padding:0 12px;margin-left:8px;border:1px solid #E2E8F0;border-radius:12px;background:#fff;color:#1D4ED8;font:700 15px/1 Montserrat,system-ui,sans-serif;cursor:pointer;flex:none;white-space:nowrap}' +
    '.zt-mbtn:focus-visible,.zt-dbtn:focus-visible,.zt-menu a:focus-visible{outline:3px solid #C2410C;outline-offset:2px}' +
    '.zt-menu{position:fixed;z-index:60;top:56px;right:8px;left:8px;max-width:360px;margin-left:auto;background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 12px 32px rgba(30,33,64,.18);padding:6px;box-sizing:border-box}' +
    '.zt-menu[hidden]{display:none}.zt-menu ul{list-style:none;margin:0;padding:0}' +
    '.zt-menu a{display:flex;align-items:center;min-height:48px;padding:0 14px;border-radius:12px;text-decoration:none;color:#1E2140;font:700 17px/1.2 Montserrat,system-ui,sans-serif}' +
    '.zt-menu a:hover,.zt-menu a[aria-current="page"]{background:#EFF4FF;color:#1D4ED8}' +
    '@media (prefers-color-scheme:dark) and (max-width:0px){.zt-mbtn,.zt-dbtn{background:#141E38;color:#9DB8FF;border-color:#2A3756}.zt-menu{background:#141E38;border-color:#2A3756}.zt-menu a{color:#EEF2FF}.zt-menu a:hover,.zt-menu a[aria-current="page"]{background:#1E2B4D;color:#9DB8FF}.zt-mbar .zt-mlogo{color:#9DB8FF}}' +
    '.lp-hdr .lp-logo,.lp-hdr .lp-in,.zt-phd .zt-phd-go{white-space:nowrap}.lp-hdr .lp-in{margin-left:auto}' +
    '@media (max-width:419px){.lp-hdr .lp-logo{font-size:17px}.lp-hdr .lp-logo svg{width:34px;height:31px;margin-right:8px}}' +
    '@media (max-width:389px){.lp-hdr .lp-in,.zt-phd .zt-phd-go{display:none!important}}' +   /* нарийн утсанд «Хичээл рүү» цэсэнд бий */
    '.ds-bar{display:none}.ds-bar .zt-dbtn{display:none}' +
    '@media (min-width:960px){.zt-mbtn,.zt-mbar{display:none!important}.zt-menu:not(.zt-dopen){display:none!important}.zt-menu.zt-dopen{left:auto;width:320px}' +
    /* Компьютерийн дээд мөр — ztt-ds.css-гүй хуудсанд ч ижил харагдана (утга нь ztt-ds.css-ийнхтэй ижил) */
    '.ds-bar,.ds-bar *{box-sizing:border-box}' +
    '.ds-bar{display:block;position:-webkit-sticky;position:sticky;top:0;z-index:30;background:#fff;border-bottom:1px solid #E2E8F0;box-shadow:0 1px 2px rgba(30,33,64,.08);max-width:none}' +
    '.ds-bar .ds-bar-in{max-width:1440px;margin:0 auto;min-height:68px;display:flex;align-items:center;padding:0 24px;gap:16px;flex-wrap:nowrap}' +
    '.ds-bar .ds-logo{display:flex;align-items:center;gap:10px;min-height:48px;flex:none;text-decoration:none;color:#1D4ED8;font:800 20px Montserrat,system-ui,sans-serif;white-space:nowrap;border-radius:12px}' +
    '.ds-bar .ds-nav{display:flex;align-items:center;gap:4px;flex:1 1 auto;min-width:0;overflow:hidden;padding:4px}' +
    '.ds-bar .ds-nav a{display:inline-flex;align-items:center;flex:none;min-height:44px;padding:8px 12px;border-radius:999px;color:#1E2140;text-decoration:none;font:600 15px Montserrat,system-ui,sans-serif;white-space:nowrap}' +
    '.ds-bar .ds-nav a:hover{background:#EFF4FF;color:#1D4ED8}.ds-bar .ds-nav a[aria-current="page"]{background:#DBE6FE;color:#1D4ED8;font-weight:700}' +
    '.ds-bar .ds-nav a[hidden]{display:none}' +
    '.ds-bar .ds-bar-cta{margin-left:auto;flex:none;display:inline-flex;align-items:center;align-self:center;height:auto;min-height:44px;padding:10px 18px;border-radius:14px;background:#2563EB;border:1px solid #2563EB;color:#fff;font:700 16px/1.25 Montserrat,system-ui,sans-serif;text-decoration:none;white-space:nowrap}' +
    '.ds-bar .ds-bar-cta .zt-cs{display:none}' +
    '.ds-bar.zt-f1 .ds-bar-in{gap:10px;padding:0 16px}.ds-bar.zt-f1 .ds-nav{gap:2px}.ds-bar.zt-f1 .ds-nav a{padding:8px 7px;font-size:14px}' +
    '.ds-bar.zt-f2 .ds-logo span{display:none}' +
    '.ds-bar.zt-f3 .ds-bar-cta .zt-cl{display:none}.ds-bar.zt-f3 .ds-bar-cta .zt-cs{display:inline}.ds-bar.zt-f3 .ds-bar-cta{padding:10px 14px;font-size:15px}' +
    '.ds-bar.zt-f4 .ds-bar-cta{display:none!important}' +
    '.ds-bar.zt-f5 .zt-dbtn{display:inline-flex;margin-left:auto}' +
    'body.zt-dbar .zt-ownlogo{display:none!important}' +
    '@media (prefers-color-scheme:dark) and (max-width:0px){.ds-bar{background:#141E38;border-color:#2B3858}.ds-bar .ds-logo{color:#9DBBFF}.ds-bar .ds-nav a{color:#EEF2FF}.ds-bar .ds-nav a:hover{background:#1B2A52;color:#9DBBFF}.ds-bar .ds-nav a[aria-current="page"]{background:#22346A;color:#9DBBFF}}' +
    '/* owner_layout v1: 2 мөр — лого, нэр, уриа / 10 зүйлтэй нэг мөр цэс */html body .ds-bar .ds-logo{display:grid!important;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:10px;row-gap:0;align-items:center;line-height:1.15}html body .ds-bar .ds-logo svg{grid-row:1/3}html body .ds-bar .ds-logo span{grid-column:2;align-self:end}html body .ds-bar .ds-logo span{font-size:22px;display:block!important}html body .ds-bar .ds-slogan{grid-column:2;align-self:start;display:block;font:600 14px/1.25 Montserrat,system-ui,sans-serif;color:#4E4F66;white-space:nowrap}html body .ds-bar .ds-bar-in{flex-wrap:wrap;row-gap:2px;min-height:0;padding:8px 24px 0}html body .ds-bar .ds-bar-cta{display:none!important}html body .ds-bar .ds-nav{flex:1 0 100%;display:flex;flex-wrap:nowrap;gap:6px;overflow:visible;padding:6px 0 10px;min-width:0}html body .ds-bar .ds-nav a{flex:1 1 auto;min-width:min-content;display:flex;align-items:center;justify-content:center;text-align:center;white-space:normal;overflow-wrap:normal;hyphens:none;min-height:52px;padding:6px 8px;border:1px solid #E2E8F0;border-radius:12px;font:600 14px/1.2 Montserrat,system-ui,sans-serif;color:#1E2140;background:#fff}html body .ds-bar .ds-nav a:hover{border-color:#2563EB;background:#EFF4FF;color:#1D4ED8}html body .ds-bar .ds-nav a[aria-current="page"]{border-color:#2563EB;background:#DBE6FE;color:#1D4ED8;font-weight:800}html body .ds-bar{position:relative}@media (min-width:1200px){html body .ds-bar .ds-nav a{font-size:15px}}@media (max-width:1099px){html body .ds-bar .ds-nav{gap:4px}html body .ds-bar .ds-nav a{font-size:13px;padding:4px 5px}html body .ds-bar .ds-bar-in{padding:8px 16px 0}}@media (prefers-color-scheme:dark) and (max-width:0px){html body .ds-bar .ds-slogan{color:#B8C3DC}html body .ds-bar .ds-nav a{background:#141E38;border-color:#2A3756;color:#EEF2FF}html body .ds-bar .ds-nav a[aria-current="page"]{background:#22346A;color:#9DBBFF}}' +
    '}';
  var LOGO = '<svg width="36" height="33" viewBox="0 0 120 110" aria-hidden="true"><rect x="4" y="4" width="112" height="84" rx="28" fill="#2563EB"/><path d="M30 84 L20 106 L54 84 Z" fill="#2563EB"/><text x="60" y="66" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-size="56" font-weight="800" fill="#fff">0</text></svg>';
  var DLOGO = LOGO.replace('width="36" height="33"', 'width="40" height="36"');
  function here() { var p = (g.location.pathname || '').split('/').pop() || 'index.html'; if (p === 'index_v2.html') return 'index.html';
    if (p === 'learn.html') { var h = String(g.location.hash || ''); return p; }   /* fix11: Сан */
    return p; }
  function visible(x) { return !!(x && (x.offsetWidth || x.offsetHeight || (x.getClientRects && x.getClientRects().length))); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function links(list, cur) {
    return list.map(function (x) {
      var on = x[0] === cur || (x[0] === './' && cur === 'index.html');
      return '<a href="' + x[0] + '"' + (x[2] ? ' class="zt-mcta"' : '') + (on ? ' aria-current="page"' : '') + '>' + esc(x[1]) + '</a>';   // libs v1
    });
  }
  // design v2: компьютерийн цэс — 6 үндсэн + «Бусад хэсгүүд» (нүүр хуудас hv3-тай адил)
  var DMAIN = ['lesson2.html', 'talk.html', 'learn.html', 'member.html'];   // fix11
  function dnavHtml(cur) {
    var all = links(DESK, cur), main = [], more = [], on = false, mem = '';
    for (var i = 0; i < DESK.length; i++) { var x = DESK[i]; if (x[0] === 'member.html') { mem = all[i]; continue; } if (DMAIN.indexOf(x[0]) >= 0) main.push(all[i]); else { more.push(all[i]); if (/aria-current/.test(all[i])) on = true; } }
    if (!more.length) return main.join('') + mem;   // fix11: «Бусад хэсгүүд» байхгүй
    return main.join('') + '<details class="zt-more' + (on ? ' zt-on' : '') + '"><summary>Бусад хэсгүүд</summary><div class="zt-moremenu">' + more.join('').replace(/ class="zt-mcta"/g, '') + '</div></details>' + mem;
  }
  // fix11: утасны доод 4 товч (хичээл, ярилцлага, тоглоом, сорил дотор гаргахгүй)
  var TAB_IC = { 'lesson2.html': '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>', 'talk.html': '<path d="M4 5h16v11H9l-5 4z"/>', 'learn.html': '<path d="M4 4h6v16H4zM14 4h6v16h-6z"/>', 'member.html': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>' };
  function tabsOk() {
    var p = (g.location.pathname || '').split('/').pop() || 'index.html', h = String(g.location.hash || '');
    if (/^(index|index_v2|learn|member)\.html$/.test(p)) return true;
    if (p === 'lesson2.html') return !/^#(u\d|a2_|b1_|b2_|d\d)/.test(h);
    return false;
  }
  function tabs() {
    var t = doc.getElementById('zt-tabs');
    if (!tabsOk()) { if (t) t.hidden = true; doc.body.classList.remove('zt-tabs-on'); return; }
    if (!t) {
      var cur = here(); t = doc.createElement('nav'); t.id = 'zt-tabs'; t.setAttribute('aria-label', 'Үндсэн цэс (доод)');
      t.innerHTML = DESK.map(function (x) { var on = x[0] === cur; return '<a href="' + x[0] + '"' + (on ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TAB_IC[x[0]] || '') + '</svg><span>' + esc(x[1]) + '</span></a>'; }).join('');
      var cs = doc.createElement('style'); cs.textContent = '#zt-tabs{display:none}@media (max-width:959px){#zt-tabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:55;background:#fff;border-top:1px solid #E2E8F0;box-shadow:0 -2px 10px rgba(30,33,64,.08);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}#zt-tabs[hidden]{display:none}#zt-tabs a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:54px;border-radius:12px;color:#334155;text-decoration:none;font:700 13px/1.1 Montserrat,system-ui,sans-serif}#zt-tabs a svg{width:24px;height:24px}#zt-tabs a[aria-current="page"]{color:#1D4ED8;background:#EFF4FF}#zt-tabs a:focus-visible{outline:3px solid #93C5FD;outline-offset:-3px}body.zt-tabs-on{padding-bottom:72px}body.zt-tabs-on .zt-mbtn{display:none!important}}';
      doc.head.appendChild(cs); doc.body.appendChild(t);
    }
    t.hidden = false; doc.body.classList.add('zt-tabs-on');
  }
  g.addEventListener('hashchange', function () { try { tabs(); } catch (e) {} });
  doc.addEventListener('click', function (e) { var d = doc.querySelectorAll('.zt-more[open]'); for (var i = 0; i < d.length; i++) if (!d[i].contains(e.target)) d[i].open = false; });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var d = doc.querySelectorAll('.zt-more[open]'); for (var i = 0; i < d.length; i++) d[i].open = false; } });
  function init() {
    if (doc.getElementById('zt-mbtn')) return;
    try { tabs(); } catch (e0) {}   // fix11
    var st = doc.createElement('style'); st.id = 'zt-menu-css'; st.textContent = CSS; doc.head.appendChild(st);
    var cur = here();
    var btn = doc.createElement('button');
    btn.type = 'button'; btn.id = 'zt-mbtn'; btn.className = 'zt-mbtn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'zt-menu');
    btn.innerHTML = '<span aria-hidden="true">☰</span><span>Цэс</span>';
    var nav = doc.createElement('nav'); nav.id = 'zt-menu'; nav.className = 'zt-menu'; nav.setAttribute('aria-label', 'Цэс'); nav.hidden = true;
    var phoneList = '<ul>' + links(ITEMS, cur).map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>';
    var deskList = '<ul>' + links(ALL, cur).map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>';
    nav.innerHTML = phoneList;

    // ---- компьютерийн дээд мөр: байхгүй бол нэмнэ, цэс бүх хуудсанд нэг ижил
    var bar = doc.querySelector('header.ds-bar, .ds-bar');
    if (!bar) {
      bar = doc.createElement('header'); bar.className = 'ds-bar';
      bar.innerHTML = '<div class="ds-bar-in"><a class="ds-logo" href="./" aria-label="Zero to Talk нүүр хуудас">' + DLOGO + '<span>Zero to Talk</span><small class="ds-slogan" data-zb="brand.slogan">Та англиар огт ярьдаггүй байж болно. Тэгээс эхэлж сурцгаая.</small></a>' +
        '<nav class="ds-nav" aria-label="Үндсэн цэс"></nav></div>';   // owner_layout: уриатай, «Туршилтын хичээл» цэсэнд
      var f0 = doc.body.firstElementChild;
      while (f0 && /(^|\s)(skip|ds-skip)(\s|$)/.test(String(f0.className || ''))) f0 = f0.nextElementSibling;
      doc.body.insertBefore(bar, f0 || null);
      doc.body.className += ' zt-dbar';
      // хуудасны өөрийн лого компьютер дээр давхардахгүй (утсанд хэвээр)
      var own = doc.querySelectorAll('.wrap2 > .hdr > a, .wrap > a[href="./"], .wrap > header > a.home');
      for (var o = 0; o < own.length; o++) own[o].className += ' zt-ownlogo';
    }
    var dnav = bar.querySelector('.ds-nav');
    doc.body.className += ' zt-v2';
    if (dnav) { dnav.innerHTML = dnavHtml(cur); dnav.className = dnav.className.replace(/\s*zt-n13/g, ''); }   // design v2: нэг мөр + «Бусад хэсгүүд»
    if (bar.querySelector('.ds-bar-in') && !bar.querySelector('.zt-login')) { var lg = doc.createElement('a'); lg.className = 'zt-login'; lg.href = 'member.html'; lg.textContent = 'Нэвтрэх'; bar.querySelector('.ds-bar-in').insertBefore(lg, bar.querySelector('.ds-bar-in .zt-dbtn')); }
    var cta = bar.querySelector('.ds-bar-cta');
    if (cta && !cta.querySelector('.zt-cl')) {
      var t = cta.textContent;
      cta.innerHTML = '<span class="zt-cl">' + esc(t) + '</span><span class="zt-cs">Туршилтын хичээл</span>';
    }
    var dbtn = doc.createElement('button');
    dbtn.type = 'button'; dbtn.id = 'zt-dbtn'; dbtn.className = 'zt-dbtn'; dbtn.setAttribute('aria-expanded', 'false'); dbtn.setAttribute('aria-controls', 'zt-menu');
    dbtn.innerHTML = '<span aria-hidden="true">☰</span><span>Цэс</span>';
    var inn = bar.querySelector('.ds-bar-in');
    if (inn) inn.appendChild(dbtn);

    // ---- утасны товч: утасны дээд мөр байвал түүн дотор; үгүй бол өөрийн нимгэн мөр
    var host = null, cand = doc.querySelectorAll('.zt-phd, .lp-hdr, .hdr.ds-phone, .wrap2 > .hdr');
    for (var i = 0; i < cand.length && !host; i++) if (visible(cand[i]) || g.innerWidth >= 960) host = cand[i];
    if (host) host.appendChild(btn);
    else {
      var mbar = doc.createElement('div'); mbar.className = 'zt-mbar ds-phone';
      // хуудсанд утсанд харагдах лого (нүүр рүү холбоос) байхгүй бол лого нэмнэ
      var logos = doc.querySelectorAll('a[href="./"], a[href="index.html"], a.gm-brand'), has = false;
      for (var k = 0; k < logos.length; k++) if (visible(logos[k]) && !(logos[k].closest && logos[k].closest('.ds-bar'))) has = true;
      mbar.innerHTML = has ? '<span class="zt-mfill"></span>' : '<a class="zt-mlogo" href="./" aria-label="Zero to Talk нүүр хуудас">' + LOGO + '<span>Zero to Talk</span></a>';
      mbar.appendChild(btn);
      // хуудас өөрөө (game.js, soril.js) логоны мөрөө хожим зурвал давхар лого үлдээхгүй
      var dedupe = function () {
        var mine = mbar.querySelector('.zt-mlogo'); if (!mine) return;
        var ls = doc.querySelectorAll('a[href="./"], a[href="index.html"], a.gm-brand');
        for (var j = 0; j < ls.length; j++) if (ls[j] !== mine && !mbar.contains(ls[j]) && visible(ls[j]) && !(ls[j].closest && ls[j].closest('.ds-bar, .zt-menu'))) {
          var f = doc.createElement('span'); f.className = 'zt-mfill'; mbar.replaceChild(f, mine); return;
        }
      };
      g.addEventListener('load', function () { dedupe(); setTimeout(dedupe, 400); setTimeout(dedupe, 1500); });
      var first = doc.body.firstElementChild;
      while (first && (/skip/.test(String(first.className || '')) || first === bar)) first = first.nextElementSibling;   // «Агуулга руу шилжих» холбоос эхэндээ үлдэнэ
      doc.body.insertBefore(mbar, first || null);
    }
    doc.body.appendChild(nav);

    // ---- компьютерийн мөрийг багтаах
    function stretch() {
      // body нарийн багана (body.l2, 680px) бол мөрийг цонхны өргөнөөр
      bar.style.marginLeft = ''; bar.style.width = '';
      if (g.innerWidth < 960 || bar.parentNode !== doc.body) return;
      var cw = doc.documentElement.clientWidth, br = doc.body.getBoundingClientRect();
      if (br.width < cw - 1) { bar.style.marginLeft = (-Math.round(br.left)) + 'px'; bar.style.width = cw + 'px'; }
    }
    function fits() {
      if (!inn || !dnav) return true;
      if (inn.scrollWidth > inn.clientWidth + 1) return false;
      if (dnav.scrollWidth > dnav.clientWidth + 1) return false;
      var as = dnav.querySelectorAll('a'), last = null;
      for (var q = 0; q < as.length; q++) if (visible(as[q])) last = as[q];
      var lim = null;
      if (cta && visible(cta)) lim = cta.getBoundingClientRect().left;
      else if (visible(dbtn)) lim = dbtn.getBoundingClientRect().left;
      if (last) {
        var r = last.getBoundingClientRect();
        if (lim !== null && r.right > lim - 2) return false;
        if (r.right > doc.documentElement.clientWidth) return false;
      }
      return true;
    }
    var STAGES = ['zt-f1', 'zt-f2', 'zt-f3', 'zt-f4', 'zt-f5'];
    function fit() {
      for (var s = 0; s < STAGES.length; s++) bar.classList.remove(STAGES[s]);
      var as = dnav ? dnav.querySelectorAll('a') : [];
      for (var h = 0; h < as.length; h++) as[h].hidden = false;
      bar.setAttribute('data-fit', '0');
      stretch();
      if (g.innerWidth < 960 || !visible(bar)) return;
      for (var n = 0; n < STAGES.length - 1 && !fits(); n++) { bar.classList.add(STAGES[n]); bar.setAttribute('data-fit', String(n + 1)); }
      if (!fits()) {
        // үлдсэн холбоосыг «☰ Цэс» рүү: ардаас нь нуух («Миний булан» цэсэнд үлдэнэ)
        bar.classList.add('zt-f5'); bar.setAttribute('data-fit', '5');
        for (var m = as.length - 1; m >= 0 && !fits(); m--) as[m].hidden = true;
      }
    }
    var tmr = 0;
    function refit() { clearTimeout(tmr); tmr = setTimeout(fit, 60); }
    fit();
    g.addEventListener('resize', refit);
    g.addEventListener('hashchange', function () { cur = here(); phoneList = '<ul>' + links(ITEMS, cur).map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>';
      deskList = '<ul>' + links(ALL, cur).map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>'; if (dnav) { dnav.innerHTML = dnavHtml(cur); fit(); } });
    g.addEventListener('load', fit);
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) doc.fonts.ready.then(fit);

    // ---- нээх, хаах
    var opener = btn;
    function place() { var r = opener.getBoundingClientRect(); nav.style.top = Math.max(8, Math.round(r.bottom + 6)) + 'px'; }
    function open(v, from) {
      if (v) {
        opener = from || btn;
        var desk = opener === dbtn;
        nav.innerHTML = desk ? deskList : phoneList;
        nav.classList[desk ? 'add' : 'remove']('zt-dopen');
      } else nav.classList.remove('zt-dopen');
      nav.hidden = !v;
      btn.setAttribute('aria-expanded', v && opener === btn ? 'true' : 'false');
      dbtn.setAttribute('aria-expanded', v && opener === dbtn ? 'true' : 'false');
      if (v) { place(); var a = nav.querySelector('a'); if (a) try { a.focus(); } catch (e) {} }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(nav.hidden || opener !== btn, btn); });
    dbtn.addEventListener('click', function (e) { e.stopPropagation(); open(nav.hidden || opener !== dbtn, dbtn); });
    doc.addEventListener('click', function (e) { if (!nav.hidden && !nav.contains(e.target) && e.target !== btn && e.target !== dbtn) open(false); });
    doc.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'Esc') && !nav.hidden) { var o2 = opener; open(false); try { o2.focus(); } catch (x) {} } });
    g.addEventListener('scroll', function () { if (!nav.hidden) place(); }, { passive: true });
    nav.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (a) open(false); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
;(function(){try{var c=document.currentScript,u=c&&c.src?c.src.replace(/menu\.js[^/]*$/,'ztt-fix2.js?v=f84a9366'):'ztt-fix2.js?v=f84a9366',s=document.createElement('script');s.src=u;s.defer=true;document.head.appendChild(s);}catch(e){}})();
