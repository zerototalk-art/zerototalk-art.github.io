/* Zero to Talk — Facebook, Instagram зэрэг апп доторх хөтчийн анхааруулга (winplan v1, review/winplan_log.md; win plan §1.6).
   Апп доторх хөтчид микрофон, Google бүртгэлээр нэвтрэх үйлдэл ихэвчлэн ажилладаггүй. Энэ скрипт:
   - зөвхөн апп доторх хөтчид (rec.js inAppName()-тэй ижил таних дүрэм) хуудасны дээд хэсэгт тод анхааруулга харуулна;
   - Android: «Chrome хөтчөөр нээх» (intent://, Chrome байхгүй бол ердийн холбоос); iPhone: «Safari хөтчөөр нээх» (x-safari-https://, iOS 17+)
     ба ⋯ цэсний алхам («Товч ажиллахгүй бол» дотор); бүгдэд «Холбоосыг хуулах»; ✕ (энэ удаад нуух);
   - нягт: нэг мөр бичвэр + нэг эгнээ товч, дэлгэцийн 20%-иас бага (site_fix L7);
   - хуудсанд өмнө нь байсан жижиг анхааруулгыг (#ds-inapp, #lp-fb) давхардуулахгүйн тулд нуух; хичээлийн .t7-iab-ийг нуухгүй
     (body.wp-iab-on ангиар CSS-ээр л нуугдана, хаавал буцаж харагдана).
   Бусад хөтчид юу ч хийхгүй. Бүх алдааг дотроо барина: хуудсыг хэзээ ч эвдэхгүй. ES5 (iOS 14). */
(function (global) {
  'use strict';
  var doc = global.document;
  function appName(ua) {
    if (/Instagram/i.test(ua)) return 'Instagram';
    if (/FBAN\/Messenger|MessengerForiOS|MessengerLite|Orca-Android|FB_IAB\/MESSENGER/i.test(ua)) return 'Messenger';
    if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/.test(ua)) return 'Facebook';
    if (/musical_ly|TikTok|BytedanceWebview|trill_/i.test(ua)) return 'TikTok';
    if (/\bLine\//.test(ua)) return 'LINE';
    if (/KAKAOTALK/i.test(ua)) return 'KakaoTalk';
    if (/Snapchat/i.test(ua)) return 'Snapchat';
    if (/Barcelona/.test(ua)) return 'Threads';
    if (/\bGSA\//.test(ua)) return 'Google';   // Google хэрэглүүрийн доторх хөтөч (nav_ux v1)
    return '';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Хичээлийн дугаар hash-аар дамжихгүй (intent) тул ?go= болгоно (lesson2.js try7a ?go= уншдаг)
  function outUrl() {
    var l = global.location, h = String(l.hash || '').replace(/^#/, ''), q = String(l.search || '').replace(/^\?/, '');
    q = q.split('&').filter(function (x) { return x && !/^(go|from)=/.test(x); });
    q.push('from=iab');
    if (/lesson2\.html$/.test(l.pathname) && /^u\d+_\d+(?:\/s\d+)?$/.test(h)) { q.push('go=' + encodeURIComponent(h)); h = ''; }
    return l.origin + l.pathname + '?' + q.join('&') + (h ? '#' + h : '');
  }
  function copy(text, done) {
    var ok = function () { done(true); }, manual = function () {
      try {
        var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
        doc.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        var r = doc.execCommand && doc.execCommand('copy'); doc.body.removeChild(ta); done(!!r);
      } catch (e) { done(false); }
    };
    try { if (global.navigator.clipboard && global.navigator.clipboard.writeText) { global.navigator.clipboard.writeText(text).then(ok, manual); return; } } catch (e) {}
    manual();
  }
  function show() {
    var nav = global.navigator || {}, ua = nav.userAgent || '', app = appName(ua);
    if (!app || doc.getElementById('wp-iab')) return;
    try { if (global.sessionStorage.getItem('ztt:iabx') === '1') return; } catch (e) {}
    var ios = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1), android = /Android/i.test(ua);
    var url = outUrl(), bare = url.replace(/^https?:\/\//, '');
    var br = android ? 'Chrome' : ios ? 'Safari' : 'Chrome эсвэл Safari';
    var h = '<div class="wp-iab-in"><p class="wp-iab-t"><b>' + esc(br) + ' хөтчөөр нээгээрэй.</b> ' + esc(({ Facebook: 'Фэйсбүүк', Messenger: 'Мессенжер', Instagram: 'Инстаграм' })[app] || app) + ' доторх хөтөчид бичлэг, нэвтрэлт ажиллахгүй.</p><div class="wp-iab-b">';
    if (android) h += '<a class="wp-iab-go" href="intent://' + esc(bare) + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + esc(encodeURIComponent(url)) + ';end" data-iab="go">Chrome хөтчөөр нээх</a>';
    else if (ios) h += '<a class="wp-iab-go" href="x-safari-' + esc(url) + '" data-iab="go">Safari хөтчөөр нээх</a>';
    h += '<button type="button" data-iab="copy">Холбоосыг хуулах</button><button type="button" class="wp-iab-x" data-iab="x" aria-label="Анхааруулгыг хаах">✕</button></div>' +
      '<details class="wp-iab-s"><summary>Товч ажиллахгүй бол</summary><p>Энд бичлэг хийх, Google бүртгэлээр нэвтрэх үйлдэл ажиллахгүй байж магадгүй. ' + (android ? 'Баруун дээд буланд байгаа <b>⋮</b> товчийг дараад «Open in Chrome» эсвэл «Open in external browser» гэснийг сонгоорой.'
        : 'Дэлгэцийн баруун дээд буланд байгаа <b>⋯</b> товчийг дараад «Гадны хөтчөөр нээх» (англиар Open in external browser) гэснийг сонгоорой.') + '</p></details>' +
      '<p class="wp-iab-cp" role="status" aria-live="polite"></p></div>';
    var box = doc.createElement('aside');
    box.id = 'wp-iab'; box.className = 'wp-iab'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Хөтөч солих');
    box.innerHTML = h;
    var bar = doc.querySelector('header.ds-bar');
    if (bar && bar.parentNode === doc.body) doc.body.insertBefore(box, bar.nextSibling); else doc.body.insertBefore(box, doc.body.firstChild);
    var old = ['ds-inapp', 'lp-fb'].map(function (id) { return doc.getElementById(id); }).filter(function (x) { return x && !x.hidden; });
    old.forEach(function (x) { x.hidden = true; });
    doc.body.classList.add('wp-iab-on');
    box.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-iab]') : null; if (!b) return;
      var z = b.getAttribute('data-iab'), cp = box.querySelector('.wp-iab-cp');
      if (z === 'copy') copy(url, function (ok) { cp.textContent = ok ? 'Холбоос хуулагдлаа. ' + br + ' хөтчөө нээгээд хаягийн мөрөнд буулгаарай.' : 'Хуулж чадсангүй. Доорх холбоосыг дарж удаан бариад хуулаарай: ' + url; });
      if (z === 'x') {
        try { global.sessionStorage.setItem('ztt:iabx', '1'); } catch (e2) {}
        box.parentNode.removeChild(box); doc.body.classList.remove('wp-iab-on');
      }
    });
  }

  /* nav_ux v1 (эзэн 2026-12-08): ачаалахад юу ч гаргахгүй (хуучин #ds-inapp, #lp-fb мөрийг нууна).
     Нэвтрэх, эрх авах шаардлагатай үед ZTTIab.step(box) ГАНЦ алхам харуулна:
     Android — «Chrome-оор нээх» (intent://, нэг товшилт); iPhone — 2 алхамтай зурагтай заавар (⋯ → «Safari-аар нээх»). */
  var IOS_PIC = '<svg class="wp-st-pic" viewBox="0 0 240 96" aria-hidden="true"><rect x="4" y="4" width="100" height="88" rx="12" fill="#fff" stroke="#94A3B8" stroke-width="2"/>' +
    '<circle cx="80" cy="20" r="11" fill="#2563EB"/><circle cx="74" cy="20" r="2" fill="#fff"/><circle cx="80" cy="20" r="2" fill="#fff"/><circle cx="86" cy="20" r="2" fill="#fff"/>' +
    '<text x="54" y="70" text-anchor="middle" font-size="22" font-weight="800" fill="#2563EB">1</text><path d="M112 48h18" stroke="#94A3B8" stroke-width="3"/><path d="M128 41l9 7-9 7z" fill="#94A3B8"/>' +
    '<rect x="140" y="4" width="96" height="88" rx="12" fill="#fff" stroke="#94A3B8" stroke-width="2"/><rect x="148" y="30" width="80" height="26" rx="8" fill="#2563EB"/>' +
    '<text x="188" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">Safari</text><text x="188" y="80" text-anchor="middle" font-size="22" font-weight="800" fill="#2563EB">2</text></svg>';
  function inApp() { return !!appName((global.navigator || {}).userAgent || ''); }
  function step(box, why) {
    if (!box || !inApp()) return false;
    var nav = global.navigator || {}, ua = nav.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1), android = /Android/i.test(ua);
    var url = outUrl(), bare = url.replace(/^https?:\/\//, ''), d = doc.createElement('div');
    d.className = 'wp-step'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Хөтөч солих');
    var h = '<p class="wp-st-t"><b>' + esc(why || 'Нэвтрэхийн тулд') + ' хуудсыг ' + (android ? 'Chrome' : ios ? 'Safari' : 'Chrome эсвэл Safari') + ' хөтчөөр нээнэ.</b></p>';
    if (android) h += '<a class="wp-st-go" data-iab="go" href="intent://' + esc(bare) + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + esc(encodeURIComponent(url)) + ';end">Chrome-оор нээх</a>';
    else if (ios) h += howHtml();   // 2027-01-02 эзэн: шууд заавар
    else h += '<ol class="wp-st-ol"><li>Дэлгэцийн баруун дээд буланд байгаа <b>⋯</b> товчийг дарна.</li><li><b>«Хөтчөөр нээх»</b> гэснийг сонгоно.</li></ol>';
    h += (ios ? '' : '<button type="button" class="wp-st-cp" data-iab="copy">Холбоосыг хуулах</button>') + '<p class="wp-iab-cp" role="status" aria-live="polite"></p>';
    d.innerHTML = h;
    d.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-iab="copy"]') : null; if (!b) return;
      var cp = d.querySelector('.wp-iab-cp');
      copy(url, function (ok) { cp.textContent = ok ? 'Холбоос хуулагдлаа. Хөтчөө нээгээд хаягийн мөрөнд буулгаарай.' : 'Хуулж чадсангүй: ' + url; });
    });
    if (!doc.getElementById('wp-step-css')) {
      var st = doc.createElement('style'); st.id = 'wp-step-css';
      st.textContent = '.wp-step{border:2px solid #2563EB;border-radius:18px;padding:14px;margin:10px 0;background:#F7FAF8;color:#1E2140;font:16px/1.45 Montserrat,system-ui,sans-serif}' +
        '.wp-st-t{margin:0 0 10px}.wp-st-go{display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:14px;background:#2563EB;color:#fff;font-weight:800;font-size:18px;text-decoration:none}' +
        '.wp-st-pic{display:block;width:100%;max-width:300px;height:auto;margin:0 0 8px}.wp-st-ol{margin:0 0 8px;padding-left:22px}.wp-st-ol li{margin:0 0 6px}' +
        '.wp-st-cp{margin-top:10px;min-height:44px;padding:0 14px;border:1px solid #E2E8F0;border-radius:12px;background:#fff;color:#1D4ED8;font:inherit;font-weight:700;cursor:pointer}.wp-iab-cp{margin:6px 0 0;font-size:14px}' +
        '@media (prefers-color-scheme:dark) and (max-width:0px){.wp-step{background:#141E38;color:#EEF2FF}.wp-st-cp{background:#1E2B4D;color:#9DB8FF;border-color:#2A3756}}';
      doc.head.appendChild(st);
    }
    box.appendChild(d);
    return true;
  }
  function quiet() {
    try { if (!inApp()) return; ['ds-inapp', 'lp-fb'].forEach(function (id) { var x = doc.getElementById(id); if (x) x.hidden = true; }); } catch (e) {}
  }
  /* 2027-01-02 эзэн «Safari-аар нээх дарагдахгүй байна»: Фэйсбүүк зэрэг апп x-safari- холбоосыг хааж болно.
     Дарснаас хойш 1 секундэд хуудас хэвээр байвал тэр дор нь доор нэг мөр заавар + «Холбоос хуулах» гаргана. */
  function sfFallback(href) {
    var old = doc.getElementById('wp-sf'); if (old) old.parentNode.removeChild(old);
    var url = String(href || '').replace(/^x-safari-/, ''), w = doc.createElement('div');
    w.id = 'wp-sf'; w.setAttribute('role', 'status');
    w.style.cssText = 'position:fixed;left:10px;right:10px;bottom:12px;z-index:10060;background:#102859;color:#fff;border-radius:16px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);font:600 16px/1.45 Montserrat,system-ui,sans-serif;max-width:520px;margin:0 auto';
    w.innerHTML = '<p style="margin:0 0 10px">Дэлгэцийн баруун дээд буланд байгаа <b>⋯</b> товчийг дараад <b>«Гадны хөтчөөр нээх»</b> (Open in external browser) гэснийг сонгоорой.</p>' +
      '<div style="display:flex;gap:8px"><button type="button" data-sf="cp" style="flex:1;min-height:44px;border:0;border-radius:12px;background:#fff;color:#102859;font:inherit;font-weight:800">Холбоос хуулах</button>' +
      '<button type="button" data-sf="x" aria-label="Хаах" style="min-width:44px;min-height:44px;border:0;border-radius:12px;background:transparent;color:#fff;font-size:18px">✕</button></div>';
    w.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-sf]') : null; if (!b) return;
      if (b.getAttribute('data-sf') === 'x') { w.parentNode.removeChild(w); return; }
      copy(url, function (ok) { b.textContent = ok ? 'Хуулагдлаа — Safari-д буулгаарай' : url; });
    });
    doc.body.appendChild(w);
  }
  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="x-safari-"]') : null; if (!a) return;
    var href = a.getAttribute('href'), t0 = Date.now();
    setTimeout(function () { if (doc.visibilityState !== 'hidden' && Date.now() - t0 < 4000) sfFallback(href); }, 1000);
  }, true);
  /* 2027-01-02 эзэн «дараад болохгүй бол шууд зааврыг нь гарга»: iPhone-ийн апп доторх хөтөчид холбоос биш шууд нэг мөр заавар + «Холбоос хуулах» */
  var HOW = 'Дэлгэцийн баруун дээд буланд байгаа <b>⋯</b> товчийг дараад <b>«Гадны хөтчөөр нээх»</b> (Open in external browser) гэснийг сонгоорой.';
  function howHtml(cls) { return '<div class="wp-how ' + (cls || '') + '" style="margin:8px 0"><p style="margin:0 0 8px">' + HOW + '</p><button type="button" data-iab-copy style="min-height:44px;padding:0 16px;border:1px solid #CBD5E1;border-radius:12px;background:#fff;color:#1D4ED8;font:inherit;font-weight:700;cursor:pointer">Холбоос хуулах</button></div>'; }
  doc.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-iab-copy]') : null; if (!b) return;
    e.preventDefault(); var u = outUrl();
    copy(u, function (ok) { b.textContent = ok ? 'Хуулагдлаа — Safari-д буулгаарай' : u; });
  }, true);
  function run() { quiet(); }   // хуучин show() (дээд мөрийн анхааруулга) ачаалахад дуудагдахгүй
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', run); else run();
  global.ZTTIab = { name: appName, url: outUrl, inApp: inApp, step: step, banner: show, how: howHtml, version: '4' };
})(window);
