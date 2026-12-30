/* a11y.js — «Хүртээмж» самбар (2026-12-30, эзэн «zuvhun neg hicheel deer hiiged uz»): одоогоор зөвхөн lesson2.html.
   Тохиргоо энэ төхөөрөмжид хадгалагдана (ztt:a11y). Сайтын бусад скрипт, өгөгдөлд хүрэхгүй. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, KEY = 'ztt:a11y', S = {};
  try { S = JSON.parse(g.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var OPTS = [
    ['fs', 'Үсэг томруулах', 'Бичиг, товчийг томруулна (3 шат)'],
    ['hc', 'Өндөр ялгаралт', 'Хар дэвсгэр дээр тод цагаан, шар бичиг'],
    ['rd', 'Уншихад хялбар бичиг', 'Мөр, үсгийн зай өргөн, энгийн үсэг'],
    ['mo', 'Хөдөлгөөн зогсоох', 'Хөдөлгөөнт зүйлсийг зогсооно'],
    ['lk', 'Холбоос, товч тодруулах', 'Товч, холбоос том хүрээтэй'],
    ['tts', 'Англи бичгийг сонсох', 'Англи бичиг дээр дарахад уншина']
  ];
  function apply() {
    var b = doc.body; if (!b) return;
    b.classList.remove('a11y-fs1', 'a11y-fs2', 'a11y-fs3');
    if (S.fs) b.classList.add('a11y-fs' + S.fs);
    ['hc', 'rd', 'mo', 'lk', 'tts'].forEach(function (k) { b.classList.toggle('a11y-' + k, !!S[k]); });
    var bs = doc.querySelectorAll('.a11y-opt');
    for (var i = 0; i < bs.length; i++) {
      var k = bs[i].getAttribute('data-k'), on = k === 'fs' ? !!S.fs : !!S[k];
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      var st = bs[i].querySelector('.a11y-st'); if (st) st.textContent = k === 'fs' ? (S.fs ? S.fs + '-р шат' : 'Унтраастай') : (on ? 'Асаалттай' : 'Унтраастай');
    }
  }
  var IC = '<svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5V14M12 14l-3 6.5M12 14l3 6.5"/></svg>';
  function build() {
    if (doc.getElementById('a11y-btn')) return;
    var btn = doc.createElement('button');
    btn.type = 'button'; btn.id = 'a11y-btn'; btn.className = 'a11y-btn';
    btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-controls', 'a11y-panel'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = IC + '<span>Хүртээмж</span>';
    var p = doc.createElement('div');
    p.id = 'a11y-panel'; p.className = 'a11y-panel'; p.hidden = true;
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'false'); p.setAttribute('aria-labelledby', 'a11y-h');
    p.innerHTML = '<div class="a11y-top"><h2 id="a11y-h">Хүртээмж</h2><button type="button" class="a11y-x" aria-label="Хаах">✕</button></div>' +
      '<p class="a11y-sub">Өөрт тохирохыг сонгоорой. Тохиргоо энэ төхөөрөмжид хадгалагдана.</p>' +
      OPTS.map(function (o) { return '<button type="button" class="a11y-opt" data-k="' + o[0] + '" aria-pressed="false"><b>' + o[1] + '</b><small>' + o[2] + '</small><span class="a11y-st"></span></button>'; }).join('') +
      '<button type="button" class="a11y-reset">Бүгдийг анхны байдалд нь</button>';
    doc.body.appendChild(btn); doc.body.appendChild(p);
    function open(v) { p.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v) { var f = p.querySelector('.a11y-opt'); if (f) f.focus(); } else btn.focus(); }
    btn.addEventListener('click', function () { open(p.hidden); });
    p.querySelector('.a11y-x').addEventListener('click', function () { open(false); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
    p.addEventListener('click', function (e) {
      var o = e.target.closest && e.target.closest('.a11y-opt');
      if (o) { var k = o.getAttribute('data-k'); if (k === 'fs') S.fs = ((S.fs || 0) + 1) % 4; else S[k] = !S[k]; save(); apply(); if (k === 'tts' && S.tts) say('Tap any English text to hear it.'); return; }
      if (e.target.closest && e.target.closest('.a11y-reset')) { S = {}; save(); apply(); }
    });
    apply();
  }
  /* Англи бичгийг сонсох: lang="en" элемент дээр дарахад уншина (товч, холбоосны үйлдлийг саатуулахгүй) */
  function say(t) {
    try { if (!g.speechSynthesis || !t) return; g.speechSynthesis.cancel(); var u = new g.SpeechSynthesisUtterance(String(t).slice(0, 400)); u.lang = 'en-US'; u.rate = 0.9; g.speechSynthesis.speak(u); } catch (e) {}
  }
  doc.addEventListener('click', function (e) {
    if (!S.tts || !e.target.closest) return;
    if (e.target.closest('#a11y-panel,#a11y-btn')) return;
    var el = e.target.closest('[lang^="en"]');
    if (el && !el.closest('button,a,input,textarea,select')) say(el.textContent.trim());
  }, true);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', build); else build();
})(window);
