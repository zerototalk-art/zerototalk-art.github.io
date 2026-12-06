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
        : 'Дэлгэцийн буланд байгаа <b>⋯</b> товчийг дараад «Гадны хөтчөөр нээх» (англиар Open in external browser) гэснийг сонгоорой.') + '</p></details>' +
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
  function run() { try { show(); } catch (e) {} }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', run); else run();
  global.ZTTIab = { name: appName, url: outUrl, version: '1' };
})(window);
