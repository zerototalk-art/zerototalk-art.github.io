/* Zero to Talk — «Алдаа, санал хэлэх» товч ба шалгагчийн горим (fb4, 2026-12-23, эзэн 13:50–14:00).
   1) Хичээлийн алхам бүрт (хуучин «Ойлгомжгүй байна уу?» холбоосын оронд) «⚑ Алдаа, санал хэлэх».
   2) Шалгагчийн горимд (shalgagch.html-ээр нэг удаа орсон бол) бусад хуудсанд баруун доод буланд мөн тийм товч.
   Автоматаар хамт илгээнэ: хуудас, хичээл, алхам, асуултын дугаар, утас/компьютер, дэлгэцийн хэмжээ, хөтөч.
   Сервер: feedback.gs v3 «fbBug». Нэр, и-мэйл илгээхгүй (шалгагч бол зөвхөн өөрийн бичсэн нэр). */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {};
  var TYPES = [['error', 'Алдаа байна (бичиг, хариулт)'], ['unclear', 'Ойлгомжгүй (заавар, дүрэм)'], ['button', 'Товч ажиллахгүй'],
    ['audio', 'Дуу ажиллахгүй'], ['picture', 'Зураг, тэмдэг буруу эсвэл ойлгомжгүй'], ['layout', 'Дэлгэц дээр муу харагдаж байна'], ['missing', 'Байх ёстой зүйл алга (товч, дуу, хэсэг)'], ['words', 'Үг хэцүү, ойлгомжгүй'], ['idea', 'Санал (ингэвэл илүү дээр)']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return g.localStorage.getItem(k); if (v === null) g.localStorage.removeItem(k); else g.localStorage.setItem(k, v); } catch (e) { return null; } }
  function tester() { var t = ls('ztt:tester'); return t ? String(t).slice(0, 30) : ''; }
  function dev() { var x = ls('ztt:fbdev'); if (!x || !/^[a-z0-9]{12,32}$/.test(x)) { x = (Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9]/g, '').slice(0, 24); ls('ztt:fbdev', x); } return x; }
  function device() {
    var ua = navigator.userAgent || '', w = g.innerWidth, h = g.innerHeight;
    var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
    var br = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Claude\//.test(ua) ? 'Claude' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'Facebook' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '';
    return (w < 760 ? 'утас' : 'компьютер') + ' ' + w + '×' + h + (os ? ' · ' + os : '') + (br ? ' · ' + br : '');
  }
  function where() {
    var p = location.pathname.replace(/^.*\//, '') || 'index.html', hs = location.hash.replace(/^#/, ''), parts = hs.split('/');
    var lesson = /lesson2/.test(p) ? (parts[0] || '') : '', step = /lesson2/.test(p) ? (parts[1] || '') : '', q = '';
    var body = doc.querySelector('#l2-body') || doc.querySelector('main') || doc.body;
    var m = /Асуулт\s+(\d+)\s*\/\s*(\d+)/.exec((body && body.innerText) || '');
    if (m) q = m[1] + '/' + m[2];
    var h1 = doc.querySelector('#l2-body h1, #l2-body h2, main h1, h1');
    return { page: (p + (hs ? '#' + hs : '')).slice(0, 120), lesson: lesson.slice(0, 40), step: step.slice(0, 20), q: q, title: h1 ? h1.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : '' };
  }
  function post(body) {
    if (!C.API_URL || !g.fetch) return Promise.resolve({ ok: false });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'net' }; });
  }
  function panel(onDone) {
    var box = doc.createElement('div'); box.className = 'fb4'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Алдаа, санал хэлэх');
    var st = {};
    box.innerHTML = '<p class="fb4-q">Юу болсон бэ? <span class="fb4-s">(хэд хэдийг сонгож болно)</span></p>' +
      '<div class="fb4-tags">' + TYPES.map(function (t) { return '<button type="button" aria-pressed="false" data-t="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' +
      '<label class="fb4-lab">Товч тайлбар (заавал биш):<textarea maxlength="500" rows="2" class="fb4-t" placeholder="Жишээ: 2 сонголт ижил харагдаж байна"></textarea></label>' +
      '<p class="fb4-auto">Хуудас, алхам, асуултын дугаар, төхөөрөмж автоматаар хамт илгээгдэнэ.</p>' +
      '<div class="fb4-row"><button type="button" class="fb4-send">Илгээх</button><button type="button" class="fb4-cancel">Болих</button></div><p class="fb4-err" role="alert" hidden></p>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b || !box.contains(b)) return;
      if (b.hasAttribute('data-t')) { var t = b.getAttribute('data-t'); st[t] = !st[t]; b.setAttribute('aria-pressed', String(!!st[t])); return; }
      if (b.classList.contains('fb4-cancel')) { onDone(false); return; }
      if (b.classList.contains('fb4-send')) {
        var tg = Object.keys(st).filter(function (k) { return st[k]; }), txt = String(box.querySelector('.fb4-t').value || '').slice(0, 500);
        var er = box.querySelector('.fb4-err');
        if (!tg.length && !txt.trim()) { er.hidden = false; er.textContent = 'Нэг сонголт хийх эсвэл товч бичнэ үү.'; return; }
        b.disabled = true; b.textContent = 'Илгээж байна…';
        var w = where();
        post({ action: 'fbBug', tg: tg, t: txt, page: w.page, lesson: w.lesson, step: w.step, q: w.q, title: w.title, dv: device(), who: tester(), d: dev() }).then(function (r) {
          if (r && r.ok) { onDone(true); return; }
          b.disabled = false; b.textContent = 'Дахин илгээх'; er.hidden = false;
          er.textContent = r && r.error === 'busy' ? 'Өнөөдөр хэт олон мэдээ ирсэн байна. Маргааш дахин оролдоорой.' : 'Илгээж чадсангүй. Интернэтээ шалгаад «Дахин илгээх» товчийг дарна уу.';
        });
      }
    });
    return box;
  }
  function thanks(host) { var p = doc.createElement('p'); p.className = 'fb4-thx'; p.setAttribute('role', 'status'); p.textContent = 'Баярлалаа! Таны мэдээг хүлээн авлаа.'; host.appendChild(p); setTimeout(function () { try { p.remove(); } catch (e) {} }, 6000); }
  // 1) Хичээлийн алхам бүрт
  function lessonBtn() {
    var old = doc.querySelectorAll('#l2 .hf-step');
    old.forEach(function (x) {
      if (x.getAttribute('data-fb4')) return;
      x.setAttribute('data-fb4', '1'); x.style.display = 'none';
      var wrap = doc.createElement('div'); wrap.className = 'fb4-wrap';
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'fb4-open'; b.textContent = '⚑ Алдаа, санал хэлэх';
      b.addEventListener('click', function () {
        if (wrap.querySelector('.fb4')) return;
        b.hidden = true;
        var p = panel(function (sent) { p.remove(); b.hidden = false; if (sent) thanks(wrap); try { b.focus(); } catch (e) {} });
        wrap.appendChild(p); try { p.querySelector('button').focus({ preventScroll: true }); } catch (e) {}
      });
      wrap.appendChild(b); x.parentNode.insertBefore(wrap, x.nextSibling);
    });
  }
  // 2) Шалгагчийн горим: бусад хуудсанд хөвөгч товч
  function floatBtn() {
    if (!tester() || doc.getElementById('fb4-float') || /shalgagch\.html$/.test(location.pathname)) return;
    // 12-24 (эзний бичлэг): хичээлийн хуудсанд хөвөгч товч «Дараах»-ыг халхалдаг байв → алхам бүрт «⚑ Алдаа, санал хэлэх» бий тул
    // энд хөвөгч товч гаргахгүй, зөвхөн хичээлийн дээр урсгал доторх жижиг «☰ Даалгавар руу буцах» холбоос нэмнэ
    var l2 = doc.getElementById('l2');
    if (l2) {
      if (doc.getElementById('fb4-top')) return;
      var tp = doc.createElement('a'); tp.id = 'fb4-top'; tp.href = 'shalgagch.html'; tp.textContent = '☰ Шалгагчийн даалгавар руу буцах';
      tp.style.cssText = 'display:block;margin:6px auto 0;max-width:720px;padding:6px 14px;font-size:14px;font-weight:600;color:#1d4ed8;text-decoration:none';
      l2.parentNode.insertBefore(tp, l2); return;
    }
    var f = doc.createElement('div'); f.id = 'fb4-float';
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'fb4-fab'; b.textContent = '⚑ Алдаа хэлэх';
    var back = doc.createElement('a'); back.className = 'fb4-fab fb4-back'; back.href = 'shalgagch.html'; back.textContent = '☰ Даалгавар';
    b.addEventListener('click', function () {
      if (f.querySelector('.fb4')) return;
      var p = panel(function (sent) { p.remove(); if (sent) thanks(f); });
      f.insertBefore(p, f.firstChild);
    });
    f.appendChild(back); f.appendChild(b); doc.body.appendChild(f);
  }
  function tick() { try { lessonBtn(); floatBtn(); } catch (e) {} }
  g.ZTTFb4 = { tester: tester, device: device, where: where, post: post };
  try { new g.MutationObserver(tick).observe(doc.documentElement, { childList: true, subtree: true }); } catch (e) {}
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', tick); else tick();
})(window);
