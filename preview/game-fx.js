/* Zero to Talk — тоглоомын дуу, дүрс, хөдөлгөөн (GMFX). Гадны файл, сан ашиглахгүй.
   Дуу: WebAudio-гаар нийлэгжүүлсэн өөрийн богино дохио (зөв, буруу, дараалал, цаг, төгсгөл).
   Дүрс: үгийн утгыг илэрхийлэх emoji ба өөрсдөө зурсан туг (Windows дээр туг emoji үсэг болдог тул SVG).
   game.js дуудна; байхгүй бол game.js хуучин дуугаараа ажиллана. Дууг асаах/унтраах нь game.js-ийн FX.on (localStorage ztt:game:fx). */
(function (root) {
  'use strict';
  var RM = false; try { RM = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  /* ---------- Дуу ---------- */
  var bus = null, busCtx = null, noiseBuf = null;
  function out(c) {                                    // нэг удаа: зөөлөн шахагч + нийт дууны түвшин
    if (bus && busCtx === c) return bus;
    try {
      var g = c.createGain(); g.gain.value = 3.2;
      if (c.createDynamicsCompressor) { var k = c.createDynamicsCompressor(); k.threshold.value = -18; k.ratio.value = 4; g.connect(k); k.connect(c.destination); }
      else g.connect(c.destination);
      bus = g; busCtx = c;
    } catch (e) { bus = c.destination; busCtx = c; }
    return bus;
  }
  // Хонхны маягийн нот: үндсэн давтамж + 2 дахин өндөр бүдэг давтамж, хурдан эхэлж аажим унтарна
  function note(c, f, t, dur, o) {
    o = o || {};
    var g = c.createGain(), vol = o.vol || 0.16, osc = c.createOscillator();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(out(c)); osc.start(t); osc.stop(t + dur + 0.05);
    if (o.bell !== false && !o.slide) {
      var o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'sine'; o2.frequency.setValueAtTime(f * 2.01, t);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.28, t + 0.008); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.6);
      o2.connect(g2); g2.connect(out(c)); o2.start(t); o2.stop(t + dur);
    }
  }
  function swish(c, t, dur, from, to, vol) {           // шүүсэн шуугиан: карт эргэх чимээ
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
      var n = Math.floor(c.sampleRate * 0.3); noiseBuf = c.createBuffer(1, n, c.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out(c)); s.start(t); s.stop(t + dur + 0.02);
  }
  // Зөөлөн «дөрвөлжин» долгион, 1800 Гц-ээс дээш шүүсэн: бага давтамжтай ч утсанд сонсогдоно
  function soft(c, f, f2, t, dur) {
    var o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    lp.type = 'lowpass'; lp.frequency.value = 1800;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(out(c)); o.start(t); o.stop(t + dur + 0.05);
  }
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];   // C мажор пентатоник
  function play(c, kind, n) {
    var t = c.currentTime + 0.01;
    switch (kind) {
      case 'ok': note(c, 783.99, t, 0.16); note(c, 1174.66, t + 0.08, 0.26); break;
      case 'bad': soft(c, 392, 311, t, 0.18); soft(c, 330, 262, t + 0.16, 0.2); break;   // «уу-ух»: буурах бага терц, утасны чанга яригчид сонсогдох 260–400 Гц
      case 'tap': note(c, 1400, t, 0.05, { vol: 0.2, bell: false }); break;
      case 'flip': swish(c, t, 0.12, 900, 3200, 0.36); swish(c, t + 0.07, 0.1, 1200, 3600, 0.26); break;
      case 'count': note(c, n > 1 ? 659.25 : 987.77, t, n > 1 ? 0.14 : 0.3, { type: 'triangle', vol: 0.3 }); break;
      case 'tick': note(c, n <= 1 ? 1320 : 1050, t, 0.03, { type: 'square', vol: 0.2, bell: false }); break;
      case 'combo': case 'streak':
        var k = Math.min(5, Math.max(0, Math.floor((n || 3) / 3) - 1));
        [0, 2, 4].forEach(function (s, i) { note(c, SCALE[s + k], t + i * 0.07, 0.18, { vol: 0.13 }); });
        if (kind === 'streak') [7, 9].forEach(function (s, i) { note(c, SCALE[s], t + 0.24 + i * 0.06, 0.2, { vol: 0.08 }); });
        break;
      case 'timeup': note(c, 659.25, t, 0.18, { type: 'triangle' }); note(c, 523.25, t + 0.16, 0.18, { type: 'triangle' }); note(c, 392, t + 0.32, 0.36, { type: 'triangle' }); break;
      case 'finish': [0, 2, 3, 5].forEach(function (s, i) { note(c, SCALE[s], t + i * 0.1, 0.3, { type: 'triangle', vol: 0.11 }); }); note(c, SCALE[5], t + 0.42, 0.5, { vol: 0.09 }); break;
      case 'win':                                       // дээд амжилт: эхлээд «гялалзах» (нарны шар цацрагтай хамт)
        [8, 9, 8, 9].forEach(function (s, i) { note(c, SCALE[s], t + i * 0.04, 0.08, { vol: 0.07 }); });
        t += 0.18;
        /* falls through */
      case 'level':
        [0, 2, 3, 5, 7].forEach(function (s, i) { note(c, SCALE[s], t + i * 0.09, 0.32, { type: 'triangle', vol: 0.11 }); });
        [8, 9, 8, 9].forEach(function (s, i) { note(c, SCALE[s], t + 0.5 + i * 0.07, 0.18, { vol: 0.06 }); });
        break;
    }
  }

  /* ---------- Үгийн дүрс ---------- */
  function star(cx, cy, r, f) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.4 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); }
    return '<polygon fill="' + f + '" points="' + p.join(' ') + '"/>';
  }
  // lesson2.js-ийн тугтай ижил (нэг цахим хуудсанд нэг төрх)
  var UJ = '<rect width="60" height="40" fill="#012169"/><path d="M0,0L60,40M60,0L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0L60,40M60,0L0,40" stroke="#C8102E" stroke-width="3"/>' +
    '<path d="M30,0V40M0,20H60" stroke="#fff" stroke-width="12"/><path d="M30,0V40M0,20H60" stroke="#C8102E" stroke-width="7"/>';
  var FLAG = {
    MN: '<rect width="60" height="40" fill="#C4272F"/><rect x="20" width="20" height="40" fill="#015197"/><circle cx="10" cy="11" r="3" fill="#F9CF02"/><rect x="7" y="16" width="6" height="16" fill="#F9CF02"/>',
    CN: '<rect width="60" height="40" fill="#DE2910"/>' + star(12, 11, 7, '#FFDE00') + star(23, 5, 2.2, '#FFDE00') + star(27, 10, 2.2, '#FFDE00') + star(27, 16, 2.2, '#FFDE00') + star(23, 21, 2.2, '#FFDE00'),
    RU: '<rect width="60" height="40" fill="#fff"/><rect y="13.3" width="60" height="13.4" fill="#0039A6"/><rect y="26.7" width="60" height="13.3" fill="#D52B1E"/>',
    KR: '<rect width="60" height="40" fill="#fff"/><path d="M20,20a10,10 0 0 1 20,0z" fill="#CD2E3A"/><path d="M20,20a10,10 0 0 0 20,0z" fill="#0047A0"/>' +
      '<path d="M7,8l6,-4M8,10l6,-4M9,12l6,-4M53,8l-6,-4M52,10l-6,-4M51,12l-6,-4M7,32l6,4M8,30l6,4M9,28l6,4M53,32l-6,4M52,30l-6,4M51,28l-6,4" stroke="#000" stroke-width="1.4"/>',
    JP: '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>',
    AU: '<rect width="60" height="40" fill="#012169"/><svg width="30" height="20" viewBox="0 0 60 40">' + UJ + '</svg>' + star(15, 30, 5, '#fff') + star(45, 9, 2.5, '#fff') + star(38, 20, 2.5, '#fff') + star(52, 18, 2.5, '#fff') + star(45, 33, 2.5, '#fff'),
    US: '<rect width="60" height="40" fill="#fff"/><path d="M0,1.5H60M0,7.7H60M0,13.8H60M0,20H60M0,26.2H60M0,32.3H60M0,38.5H60" stroke="#B22234" stroke-width="3.1"/><rect width="26" height="21.5" fill="#3C3B6E"/>' +
      '<g fill="#fff"><circle cx="5" cy="4" r="1"/><circle cx="11" cy="4" r="1"/><circle cx="17" cy="4" r="1"/><circle cx="23" cy="4" r="1"/><circle cx="8" cy="9" r="1"/><circle cx="14" cy="9" r="1"/><circle cx="20" cy="9" r="1"/><circle cx="5" cy="14" r="1"/><circle cx="11" cy="14" r="1"/><circle cx="17" cy="14" r="1"/><circle cx="23" cy="14" r="1"/><circle cx="8" cy="18.5" r="1"/><circle cx="14" cy="18.5" r="1"/><circle cx="20" cy="18.5" r="1"/></g>',
    GB: UJ
  };
  // Англи үг (games.json-ийн en) → дүрс. Тоо, утгыг илэрхийлэхгүй хийсвэр үгэнд дүрс өгөхгүй. Нэг дүрсийг хоёр өөр хэллэгт давтахгүй
  // (хос олоход андуурна). Шинэ үг games.json-д нэмэхэд энд дүрсийг нь нэмээрэй.
  var ICON = {
    'taxi': '🚕', 'bank': '🏦', 'internet': '🌐', 'computer': '💻', 'football': '⚽', 'coffee': '☕',
    'Hello.': '👋', 'Thank you.': '🙏', 'Again, please.': '🔁', 'Slowly, please.': '🐢', 'How do you spell it?': '🔤', 
    'Mongolia': 'MN', 'China': 'CN', 'Russia': 'RU', 'Korea': 'KR', 'Japan': 'JP', 'Australia': 'AU', 'the USA': 'US', 'the UK': 'GB',
    'Mongolian': 'MN', 'Chinese': 'CN', 'Korean': 'KR', 'Japanese': 'JP', 'Russian': 'RU', 'Australian': 'AU', 'American': 'US', 'British': 'GB',
    'city': '🏙️', 'country': '🗺️', 'Where are you from?': '🧭', "What's your name?": '📛', 'Welcome to Mongolia!': '🤗',
    'friend': '🤝', 'colleague': '💼', 'meeting': '👥', 'room': '🚪', 'How are you?': '🙂', "I'm fine, thanks.": '😊', 'Not bad.': '👌',
    'Good afternoon!': '☀️', 'Good night!': '🌙'
  };
  function pic(en) {
    if (typeof en !== 'string' || !Object.prototype.hasOwnProperty.call(ICON, en)) return null;
    var v = ICON[en], s = document.createElement('span');
    s.setAttribute('aria-hidden', 'true');
    if (FLAG[v]) { s.className = 'gm-pic flag'; s.innerHTML = '<svg viewBox="0 0 60 40" focusable="false">' + FLAG[v] + '<rect width="60" height="40" fill="none" stroke="#00000033"/></svg>'; }
    else { s.className = 'gm-pic'; s.textContent = v; }
    return s;
  }

  /* ---------- Хөдөлгөөн ---------- */
  // Дараалан зөв хариулахад: туяатай тойрог ба «×2» бичиг (host дотор, position:relative)
  function burst(host, txt, hot) {
    if (RM || !host) return;
    var b = document.createElement('span'); b.className = 'gm-burst' + (hot ? ' hot' : ''); b.setAttribute('aria-hidden', 'true');
    var r = document.createElement('span'); r.className = 'gm-rays'; b.appendChild(r);
    var t = document.createElement('b'); t.textContent = txt; b.appendChild(t);
    host.appendChild(b);
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1100);
  }
  // Цагийн цагираг: set(үлдсэн хувь 0..1, бага үлдсэн эсэх)
  function ring() {
    var NS = 'http://www.w3.org/2000/svg', R = 15, L = 2 * Math.PI * R;
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 36 36'); s.setAttribute('class', 'gm-tring'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    var bg = document.createElementNS(NS, 'circle'), fg = document.createElementNS(NS, 'circle');
    [bg, fg].forEach(function (c) { c.setAttribute('cx', '18'); c.setAttribute('cy', '18'); c.setAttribute('r', String(R)); s.appendChild(c); });
    bg.setAttribute('class', 'bg'); fg.setAttribute('class', 'fg'); fg.setAttribute('stroke-dasharray', L.toFixed(2));
    var last = -1;
    return { el: s, set: function (f, low) {
      f = Math.max(0, Math.min(1, f)); if (Math.abs(f - last) < 0.002 && !low === !s.classList.contains('low')) return; last = f;
      fg.setAttribute('stroke-dashoffset', (L * (1 - f)).toFixed(2));
      if (s.classList) { if (low) s.classList.add('low'); else s.classList.remove('low'); }
    } };
  }
  // Оноог 0-ээс тоолж өсгөнө (зөвхөн бүхэл тоо). Дэлгэц уншигч эцсийн утгыг шууд уншина (aria-label).
  function countUp(el, ms) {
    if (!el) return;
    var txt = el.textContent, m = /^(\d+)(\/\d+)?$/.exec(txt);
    if (RM || !m) return;
    var to = Number(m[1]), tail = m[2] || '';
    if (to < 2) return;
    el.setAttribute('aria-label', txt);
    var t0 = Date.now(), dur = ms || Math.min(900, 300 + to * 6), raf = root.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
    (function step() {
      var p = Math.min(1, (Date.now() - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + tail;
      if (p < 1) raf(step); else el.textContent = txt;
    })();
  }

  root.GMFX = { play: play, pic: pic, burst: burst, ring: ring, countUp: countUp, ICON: ICON };
})(this);
