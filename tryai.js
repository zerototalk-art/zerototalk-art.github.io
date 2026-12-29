/* Zero to Talk — «Нэг өгүүлбэрээ шалгуулаарай» (winplan v1, review/winplan_log.md; win plan M3).
   Туршилтын хичээл u0_0-ийн төгсгөлийн дэлгэц (.l2-win + «Хичээлийг дахин үзэх» data-l="u0_0") гарахад түүний доор карт нэмнэ.
   Нэвтрэлтгүй. Сервер: action 'tryAI' (deploy/server_extra/tryai.gs). Хэлбэл хиймэл оюун бичлэгийг буулгаж, сервер тогтсон дүрмээр
   зөв, бурууг дүгнэнэ; бичвэл сервер шууд шалгана. Микрофонгүй, Facebook доторх хөтөч → бичиж шалгах зам.
   Хөдөлгүүрт (lesson2.js) хүрэхгүй: зөвхөн DOM-д нэмнэ. Алдаа гарвал юу ч харуулахгүй, хуудсыг эвдэхгүй. ES5 (iOS 14). */
(function (global) {
  'use strict';
  var doc = global.document, TRY_ID = 'u0_0', CARD = 'wp-ai';
  var TASKS = {
    fan_near: { ic: '🪭', where: 'Ойр', sit: 'Та гартаа нэг дэвүүр барьж байна. Худалдагчаас үнийг нь англиар асуугаарай.' },
    mugs_near: { ic: '☕☕', where: 'Ойр', sit: 'Та гартаа хоёр аяга барьж байна. Худалдагчаас үнийг нь англиар асуугаарай.' },
    mug_far: { ic: '☕', where: 'Хол', sit: 'Цаана, тавиур дээр нэг аяга байна. Худалдагчаас үнийг нь англиар асуугаарай.' },
    socks_far: { ic: '🧦🧦', where: 'Хол', sit: 'Цаана, тавиур дээр хэдэн хос оймс байна. Худалдагчаас үнийг нь англиар асуугаарай.' }
  };
  var ORDER = ['mugs_near', 'mug_far', 'fan_near', 'socks_far'];
  var T = {
    h: 'Нэг өгүүлбэрээ шалгуулаарай',
    val: 'Та хэлэхэд хиймэл оюун сонсож, алдааг тань монголоор тайлбарлана · үнэгүй, бүртгүүлэхгүй',
    hint: 'Ойр уу, хол уу? Нэг үү, олон уу? Үүнийг бодоод асуугаарай.',
    say: '🎤 Хэлж шалгуулах', type: '⌨ Бичиж шалгуулах', check: 'Шалгах', ph: 'How much …',
    noMic: 'Энэ хөтөч дээр бичлэг хийх боломжгүй тул өгүүлбэрээ бичиж шалгуулаарай.',
    sending: 'Шалгаж байна…', listening: 'Хиймэл оюун таны бичлэгийг сонсож байна…',
    good: '✓ Зөв', bad: 'Ингэж засна', aim: 'Энэ даалгаварт ингэж асууна',
    yours: 'Таны өгүүлбэр:', heard: 'Хиймэл оюун ингэж сонслоо:', fix: 'Зөв хэлбэр:', pron: 'Дуудлага:',
    course: 'Сургалтын хичээл бүрт та англиар ярьж бичлэг хийнэ. Гэрийн даалгаврын бичлэг бүрийг хиймэл оюун сонсоод алдааг тань монголоор тайлбарлана.',
    again: 'Өөр нөхцөлөөр дахин оролдох', left: 'Өнөөдөр хиймэл оюунаар дахин {n} удаа шалгуулж болно.', none: 'Өнөөдөр хиймэл оюунаар шалгуулах эрх тань дууслаа. Өгүүлбэрээ бичиж шалгуулж болно.',
    net: 'Интернэт холболтоо шалгаад дахин оролдоорой.', off: 'Шалгах үйлчилгээ одоогоор ажиллахгүй байна. Түр хүлээгээд дахин оролдоорой.',
    empty: 'Өгүүлбэрээ англиар бичээрэй.'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b lang="en">$1</b>'); }
  function store(k, v) { try { if (v === undefined) { var x = global.localStorage.getItem(k); return x ? JSON.parse(x) : null; } global.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function dev() {   // lesson2.js-ийн t7Dev()-тэй ижил түлхүүр, хэлбэр
    var d = store('ztt:l2:dev');
    if (!/^dv[a-z0-9]{16,40}$/.test(d || '')) { d = 'dv' + (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 24); store('ztt:l2:dev', d); }
    return d;
  }
  function api(body, ms) {
    var url = (global.ZTT_CONFIG || {}).API_URL;
    if (!url || !global.fetch) return Promise.resolve({ ok: false, error: 'off', message: T.off });
    body.action = 'tryAI';
    var ctl = global.AbortController ? new global.AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, ms || 45000) : null;
    return global.fetch(url, { method: 'POST', body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) { clearTimeout(tm); try { var j = JSON.parse(t); return j && typeof j === 'object' ? j : { ok: false, error: 'server', message: T.off }; } catch (e) { return { ok: false, error: 'server', message: T.off }; } },
        function () { clearTimeout(tm); return { ok: false, error: 'net', message: T.net }; });
  }
  function canRec() {
    var R = global.ZTTRec, E = R && R.env ? R.env() : null, nav = global.navigator || {};
    return !!(R && R.record && R.toWav && E && !E.inApp && nav.mediaDevices && nav.mediaDevices.getUserMedia && global.MediaRecorder);
  }
  function b64(blob) {
    return new Promise(function (ok, bad) {
      var fr = new global.FileReader();
      fr.onload = function () { var s = String(fr.result || ''); ok(s.slice(s.indexOf(',') + 1)); };
      fr.onerror = function () { bad(fr.error); };
      fr.readAsDataURL(blob);
    });
  }

  function Card(host) {
    var self = this, k = store('ztt:wp:ait') || 0;
    this.i = (Number(k) || 0) % ORDER.length;
    this.el = doc.createElement('section');
    this.el.className = 'l2-card ' + CARD;
    this.el.setAttribute('aria-labelledby', 'wp-ai-h');
    this.mode = '';
    this.busy = false;
    this.left = null;
    host.parentNode.insertBefore(this.el, host.nextSibling);
    this.el.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-wp]') : null;
      if (!b || self.busy) return;
      var z = b.getAttribute('data-wp');
      if (z === 'say') self.say();
      else if (z === 'type') { self.mode = 'type'; self.draw(); var inp = self.el.querySelector('input'); if (inp) inp.focus(); }
      else if (z === 'check') self.typed();
      else if (z === 'again') { self.i = (self.i + 1) % ORDER.length; store('ztt:wp:ait', self.i); self.mode = ''; self.res = null; self.draw(); }
    });
    this.el.addEventListener('submit', function (e) { e.preventDefault(); if (!self.busy) self.typed(); });
    // Хичээлийн хөдөлгөөн (lesson2.js) #l2 дээр гарын товч, бичвэр, даралтыг сонсдог: картын үйлдлийг түүнд дамжуулахгүй
    ['keydown', 'input', 'click'].forEach(function (t) { self.el.addEventListener(t, function (e) {
      if (t === 'keydown' && e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') { e.preventDefault(); if (!self.busy) self.typed(); }
      e.stopPropagation();
    }); });
    this.draw();
  }
  Card.prototype.task = function () { return ORDER[this.i]; };
  Card.prototype.draw = function (msg) {
    var t = TASKS[this.task()], rec = canRec(), h = '';
    h += '<h3 id="wp-ai-h">' + esc(T.h) + '</h3><p class="wp-val">' + esc(T.val) + '</p>';
    h += '<div class="wp-scene"><span class="wp-ic" aria-hidden="true">' + t.ic + '</span><div><p class="wp-where">' + esc(t.where) + '</p><p>' + esc(t.sit) + '</p></div></div>';
    if (!this.res) {
      h += '<p class="l2-mute">' + esc(T.hint) + '</p>';
      if (this.mode !== 'type') {
        h += '<div class="wp-row">' + (rec ? '<button type="button" class="l2-primary" data-wp="say">' + esc(T.say) + '</button>' : '') +
          '<button type="button"' + (rec ? '' : ' class="l2-primary"') + ' data-wp="type">' + esc(T.type) + '</button></div>';
        if (!rec) h += '<p class="l2-mute wp-small">' + esc(T.noMic) + '</p>';
      } else {
        h += '<form class="wp-form" autocomplete="off"><label class="wp-lab" for="wp-ai-in">' + esc(T.type.replace(/^⌨ /, '')) + '</label>' +
          '<input id="wp-ai-in" type="text" lang="en" inputmode="text" autocapitalize="sentences" autocorrect="off" spellcheck="false" maxlength="160" placeholder="' + esc(T.ph) + '">' +
          '<button type="submit" class="l2-primary" data-wp="check">' + esc(T.check) + '</button></form>';
      }
    } else h += this.result();
    h += '<p class="wp-msg" role="status" aria-live="polite">' + esc(msg || '') + '</p>';
    var keep = this.el.querySelector('input'), val = keep ? keep.value : '';
    this.el.innerHTML = h;
    var inp = this.el.querySelector('input'); if (inp && val) inp.value = val;
  };
  Card.prototype.result = function () {
    var v = this.res, h = '<div class="wp-res ' + (v.ok ? 'wp-ok' : 'wp-no') + '">';
    var said = v.heard != null && v.ai ? v.heard : v.said;
    if (v.code === 'silent') h += '<p>' + rich(v.note) + '</p>';
    else {
      h += '<p class="wp-verdict">' + esc(v.ok ? T.good : v.code === 'unknown' ? T.aim : T.bad) + '</p>';
      if (said) h += '<p class="wp-k">' + esc(v.heard != null && v.ai ? T.heard : T.yours) + '</p><p class="wp-en" lang="en">«' + esc(said) + '»</p>';
      if (!v.ok && v.fixed) h += '<p class="wp-k">' + esc(T.fix) + '</p><p class="wp-en wp-fixed" lang="en">' + esc(v.fixed) + '</p>';
      h += '<p>' + rich(v.note) + '</p>';
      if (v.pron) h += '<p><b>' + esc(T.pron) + '</b> ' + rich(v.pron) + '</p>';
    }
    h += '</div><p class="wp-course">' + esc(T.course) + '</p>';
    if (this.left != null) h += '<p class="l2-mute wp-small">' + esc(this.left > 0 ? T.left.replace('{n}', this.left) : T.none) + '</p>';
    h += '<div class="wp-row"><button type="button" data-wp="again">' + esc(T.again) + '</button></div>';
    return h;
  };
  Card.prototype.done = function (j) {
    this.busy = false;
    if (j && j.ok && j.v) { this.res = j.v; if (j.left != null) this.left = j.left; this.draw(); var r = this.el.querySelector('.wp-verdict') || this.el.querySelector('.wp-res'); if (r) { r.setAttribute('tabindex', '-1'); try { r.focus({ preventScroll: false }); } catch (e) {} } return; }
    if (j && j.typed) this.mode = 'type';
    if (j && j.error === 'limit' && j.typed) this.left = 0;
    this.draw((j && j.message) || T.off);
  };
  Card.prototype.typed = function () {
    var inp = this.el.querySelector('input'), s = inp ? String(inp.value || '').trim() : '';
    if (!s) { this.draw(T.empty); return; }
    var self = this; this.busy = true;
    var m = this.el.querySelector('.wp-msg'); if (m) m.textContent = T.sending;
    var bt = this.el.querySelector('[data-wp="check"]'); if (bt) bt.disabled = true;
    api({ deviceId: dev(), task: this.task(), text: s.slice(0, 160) }, 30000).then(function (j) { self.done(j); });
  };
  Card.prototype.say = function () {
    var self = this, R = global.ZTTRec, t = TASKS[this.task()];
    this.busy = true;
    var p;
    try { p = R.record({ title: T.h, prompt: t.sit, maxSec: 8, doneLabel: 'Илгээх' }); } catch (e) { p = null; }
    if (!p || !p.then) { this.busy = false; this.mode = 'type'; this.draw(T.noMic); return; }
    p.then(function (r) {
      if (!r || !r.ok) { self.busy = false; return; }
      if (r.selfCheck || !r.blob) { self.busy = false; self.mode = 'type'; self.draw(); return; }
      self.draw(T.listening); self.busy = true;
      var url = r.url;
      return R.toWav(r.blob).then(null, function () { return { blob: r.blob, mimeType: String(r.mimeType || r.blob.type || '').split(';')[0], durationSec: r.durationSec }; })
        .then(function (a) { return b64(a.blob).then(function (s) { return { s: s, a: a }; }); })
        .then(function (x) { return api({ deviceId: dev(), task: self.task(), audio: x.s, mimeType: x.a.mimeType, durationSec: x.a.durationSec || r.durationSec }, 60000); },
          function () { return { ok: false, error: 'audio', typed: true, message: T.off }; })
        .then(function (j) { try { if (url) global.URL.revokeObjectURL(url); } catch (e) {} self.done(j); });
    }, function () { self.busy = false; self.mode = 'type'; self.draw(T.noMic); });
  };

  // Туршилтын хичээлийн төгсгөлийн дэлгэцийг хүлээнэ
  function scan(root) {
    try {
      if (root.querySelector('.' + CARD)) return;
      var win = root.querySelector('.l2-win'), again = root.querySelector('[data-a="open"][data-l="' + TRY_ID + '"]');
      if (win && again) new Card(win);
    } catch (e) {}
  }
  function start() {
    var root = doc.getElementById('l2');
    if (!root || !global.MutationObserver) return;
    var q = 0;
    new global.MutationObserver(function () { if (q) return; q = setTimeout(function () { q = 0; scan(root); }, 60); }).observe(root, { childList: true });
    scan(root);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  global.ZTTTryAI = { _tasks: TASKS, _scan: scan, version: '1' };
})(window);
