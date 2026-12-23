/* ux1_v2 — «Тусламж» товч, «Гарах» товч, дууны тайлбар (review/ux1/ux1_patch.py). Алхам бүрийн «Дуу сонсогдохгүй байна уу?», «Ойлгомжгүй байна уу?» холбоосыг
   дэлгэцээс нууж (ux1.css), дээд талын нэг «Тусламж» товчоор нээнэ. ES5. Алдаа гарвал юу ч хийхгүй. */
(function (global) {
  'use strict';
  var doc = global.document;
  var HELP = '<p><b>Дуу сонсогдохгүй байна уу?</b> Утасныхаа дууг чангалж, дуугүй горимыг унтраагаарай. Чихэвч зүүсэн бол зөв залгасан эсэхийг шалгаарай.</p>' +
    '<p><b>Шинэ үгийн дуу:</b> Зарим шинэ үг, жишээний дууг одоогоор таны утас, компьютерын дуу хоолойгоор уншиж байна. Бичсэн дуу удахгүй нэмэгдэнэ.</p>' +
    '<p><b>Удаан сонсох</b> бол дээд талын «🐢 Удаан» товчийг дараарай.</p>' +
    '<p><b>Ойлгомжгүй зүйл байвал</b> доорх «Ойлгомжгүй байна уу?» товчоор бидэнд бичээрэй.</p>';
  // Төхөөрөмж англи дуу хоолойгоор унших боломжтой эсэх (бичлэггүй дуу энэ замаар уншигдана)
  var TTS = null;
  function ttsCheck() {
    try {
      var ss = global.speechSynthesis;
      if (!ss || !global.SpeechSynthesisUtterance) { TTS = false; return; }
      var v = ss.getVoices() || [];
      if (v.length) TTS = v.some(function (x) { return /^en/i.test(x.lang || ''); });
    } catch (e) { TTS = false; }
  }
  ttsCheck();
  try { if (global.speechSynthesis && global.speechSynthesis.addEventListener) global.speechSynthesis.addEventListener('voiceschanged', function () { ttsCheck(); try { fix(); } catch (e) {} }); } catch (e) {}
  setTimeout(function () { if (TTS === null) { ttsCheck(); if (TTS === null) TTS = !!global.speechSynthesis; } try { fix(); } catch (e) {} }, 2500);
  function fix() {
    var root = doc.getElementById('l2'); if (!root) return;
    var top = root.querySelector('.l2-top');
    if (top && !top.querySelector('.ux-helpbtn')) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'ux-helpbtn'; b.textContent = 'Тусламж';
      b.setAttribute('aria-pressed', root.classList.contains('ux-help') ? 'true' : 'false');
      b.addEventListener('click', function () {
        var on = !root.classList.contains('ux-help');
        root.classList.toggle('ux-help', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        panel(root, on);
      });
      top.appendChild(b);
    }
    panel(root, root.classList.contains('ux-help'));
    // «Гарах»: хичээлээс гарах товч («Өмнөх» алхамтай андуурагдахгүй)
    var x = top && top.querySelector('.l2-x');
    if (x) {
      var sp = x.querySelectorAll('span'), t = sp.length ? sp[sp.length - 1] : null;
      if (t && t.textContent !== 'Гарах' && !t.getAttribute('aria-hidden')) t.textContent = 'Гарах';
      if (x.getAttribute('aria-label') !== 'Хичээлээс гарах') x.setAttribute('aria-label', 'Хичээлээс гарах');
    }
    // Дүнгийн дэлгэц: «Энэ хичээл танд ямар байсан бэ?» асуултыг дүнгийн дараа
    var res = doc.querySelector('#l2 .ux-res');
    if (res) { var fbk = res.querySelector('.hf'); if (fbk && fbk.nextElementSibling) res.appendChild(fbk); }
    // Бичлэггүй дууны тайлбар (ux1.css зөвхөн ийм товчтой алхамд харуулна)
    var sec = root.querySelector('#l2-body');
    if (sec && !sec.querySelector('.ux-ttsnote2')) {
      var n2 = doc.createElement('p'); n2.className = 'ux-ttsnote2';
      n2.textContent = 'Зарим шинэ үг, жишээний дуу удахгүй нэмэгдэнэ.';
      sec.appendChild(n2);
    }
    if (TTS === false) root.classList.add('ux-notts');
    if (sec && !sec.querySelector('.ux-ttsnote')) {
      var n = doc.createElement('p'); n.className = 'ux-ttsnote';
      n.textContent = 'Тасархай хүрээтэй ▶ товчны дууг одоогоор таны утас, компьютерын дуу хоолойгоор уншиж байна. Бичсэн дуу удахгүй нэмэгдэнэ.';
      sec.appendChild(n);
    }
  }
  function panel(root, on) {
    var sec = root.querySelector('#l2-body') || root.querySelector('section.l2-step, .l2-hw, .l2-card') || root; if (!sec) return;   // fix10 4g
    var p = root.querySelector('.ux-helppanel');
    if (on && !p) { p = doc.createElement('div'); p.className = 'ux-helppanel'; p.setAttribute('role', 'note'); p.innerHTML = HELP; sec.insertBefore(p, sec.firstChild); try { p.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
    if (!on && p) p.parentNode.removeChild(p);
  }
  try {
    var mo = new global.MutationObserver(function () { try { fix(); } catch (e) {} });
    mo.observe(doc.body, { childList: true, subtree: true });
    fix();
  } catch (e) {}
})(window);
