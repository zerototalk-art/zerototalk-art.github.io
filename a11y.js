/* a11y.js — «Хүртээмж» самбар (2026-12-30). Бүх хэрэглэгчийн хуудсанд нэг товч, нэг байрлал; тохиргоо ztt:a11y-д хадгалагдаж бүх хуудсанд үйлчилнэ.
   Стандарт: WCAG 2.2 — 1.4.4 үсэг 200% хүртэл, 1.4.6 ялгаралт ≥7:1, 1.4.12 бичгийн зай, 2.3.3 хөдөлгөөн, 2.4.7 сонголтын хүрээ, 2.5.5 товч ≥44px.
   Сайтын бусад скрипт, өгөгдөлд хүрэхгүй. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, KEY = 'ztt:a11y', S = {};
  try { S = JSON.parse(g.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var SET = ['hc', 'rd', 'mo', 'lk', 'cur', 'rul', 'tts', 'deaf'];
  var OPTS = [
    ['fs', 'Үсэг томруулах', 'Дарах бүрд томорно (3 шат)'],
    ['hc', 'Өндөр ялгаралт', 'Хар дэвсгэр дээр тод цагаан, шар бичиг'],
    ['rd', 'Уншихад хялбар бичиг', 'Мөр, үг, үсгийн зай өргөн, энгийн үсэг'],
    ['rul', 'Унших шугам', 'Хулгана эсвэл товшсон мөрийг тодруулна'],
    ['mo', 'Хөдөлгөөн зогсоох', 'Хөдөлгөөнт, анивчдаг зүйлсийг зогсооно'],
    ['lk', 'Том товч, тод холбоос', 'Товчийг томруулж, холбоосыг тодруулна'],
    ['cur', 'Том заагч', 'Компьютерийн хулганы заагчийг томруулна (утсанд нөлөөгүй)'],
    ['tts', 'Англи бичгийг сонсох', 'Хичээл, дүрэм, унших, Криста хэсэгт англи үг, өгүүлбэр дээр дарахад уншина'],
    ['deaf', 'Сонсголгүй горим', 'Ярих дасгалыг бичлэггүй хийж, сонсох яриаг бичвэрээр нь уншина']
  ];
  var PROF = [
    ['kid', '🧒', 'Хүүхэд', { fs: 1, lk: 1, tts: 1 }],
    ['old', '👵', 'Ахмад настан', { fs: 2, lk: 1, rd: 1, cur: 1 }],
    ['eye', '👓', 'Хараа сул', { fs: 3, hc: 1, lk: 1, cur: 1 }],
    ['dys', '📖', 'Уншихад бэрхшээлтэй', { rd: 1, rul: 1, tts: 1 }],
    ['adhd', '🎯', 'Анхаарал төвлөрөхөд бэрх', { mo: 1, rul: 1 }],
    ['mot', '✋', 'Гар хөдлөхөд бэрх', { lk: 1, cur: 1, mo: 1 }],
    ['deafp', '🧏', 'Сонсголын бэрхшээлтэй', { deaf: 1 }],
    ['blind', '🦯', 'Хараагүй', {}]
  ];
  var PCT = (g.innerWidth || 400) < 600 ? ['', '115%', '130%', '150%'] : ['', '125%', '150%', '200%'];
  /* Дохионы хэлний танилцуулга: хүн орчуулагчаар бичүүлсэн бичлэг бэлэн болмогц хаягийг энд бичнэ (хоосон бол харагдахгүй) */
  var SIGN_VIDEO = '';
  function zoneEl() { return doc.querySelector('main') || doc.body; }
  function apply() {
    var b = doc.body; if (!b) return;
    var z = zoneEl(); if (z && z !== b) z.classList.add('a11y-z'); else b.classList.add('a11y-zb');
    b.classList.remove('a11y-fs1', 'a11y-fs2', 'a11y-fs3');
    if (S.fs) b.classList.add('a11y-fs' + S.fs);
    SET.forEach(function (k) { b.classList.toggle('a11y-' + k, !!S[k]); });
    var bs = doc.querySelectorAll('.a11y-opt');
    for (var i = 0; i < bs.length; i++) {
      var k = bs[i].getAttribute('data-k'), on = !!S[k];
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      var st = bs[i].querySelector('.a11y-st');
      if (st) st.textContent = k === 'fs' ? (S.fs ? PCT[S.fs] : 'Унтраастай') : (on ? 'Асаалттай' : 'Унтраастай');
    }
    var ps = doc.querySelectorAll('.a11y-pf');
    for (var j = 0; j < ps.length; j++) ps[j].setAttribute('aria-pressed', ps[j].getAttribute('data-p') === S.p ? 'true' : 'false');
    var bn = doc.querySelector('.a11y-blindn'); if (bn) bn.hidden = S.p !== 'blind';
    if (S.deaf) { try { g.sessionStorage.setItem('ztt:l2:nomic', '1'); } catch (e) {} kbOpen(); deafFix(); }
    var any = !!S.fs; SET.forEach(function (k) { if (S[k]) any = true; });
    var btn = doc.getElementById('a11y-btn'); if (btn) btn.classList.toggle('a11y-on', any);
    if (!S.rul && rul) rul.style.display = 'none';
  }
  var IC = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5V14M12 14l-3 6.5M12 14l3 6.5"/></svg>';
  var btn, p, rul, kbDone = false, SUB0 = 'Тохиргоо энэ төхөөрөмжид хадгалагдаж, бүх хуудсанд үйлчилнэ.';
  /* Сонсголгүй горим: Кристатай ярихад бичих мөрийг нээж өгнө (нэг удаа) */
  function kbOpen() {
    if (kbDone || !S.deaf) return;
    var kb = doc.getElementById('tu-kb'), b = doc.getElementById('tu-kbb');
    if (kb && b && b.offsetParent && !kb.offsetParent) { kbDone = true; b.click(); }
  }
  function build() {
    if (doc.getElementById('a11y-btn')) return;
    btn = doc.createElement('button');
    btn.type = 'button'; btn.id = 'a11y-btn'; btn.className = 'a11y-btn';
    btn.setAttribute('aria-label', 'Хүртээмж'); btn.setAttribute('aria-controls', 'a11y-panel'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = IC + '<span>Хүртээмж</span>';
    p = doc.createElement('div');
    p.id = 'a11y-panel'; p.className = 'a11y-panel'; p.hidden = true;
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'a11y-h');
    p.innerHTML = '<div class="a11y-top"><h2 id="a11y-h">Хүртээмж</h2><button type="button" class="a11y-x" aria-label="Хаах">✕</button></div>' +
      '<p class="a11y-sub">' + SUB0 + '</p>' +
      '<h3 class="a11y-h3">Хэнд тохируулах вэ?</h3><div class="a11y-pfs">' +
      PROF.map(function (o) { return '<button type="button" class="a11y-pf" data-p="' + o[0] + '" aria-pressed="false"><span class="a11y-em" aria-hidden="true">' + o[1] + '</span>' + o[2] + '</button>'; }).join('') +
      '</div><h3 class="a11y-h3">Нэг нэгээр нь тохируулах</h3>' +
      OPTS.map(function (o) { return '<button type="button" class="a11y-opt" data-k="' + o[0] + '" aria-pressed="false"><b>' + o[1] + '</b><small>' + o[2] + '</small><span class="a11y-st"></span></button>'; }).join('') +
      '<p class="a11y-note a11y-blindn" hidden><b>Хараагүй бол:</b> утасныхаа дэлгэц уншигчийг асаагаарай — iPhone: Тохиргоо → Хүртээмж → VoiceOver; Android: Тохиргоо → Хүртээмж → TalkBack. Монгол бичгийг дуугаар уншуулахын тулд үнэгүй «Chimege Sonur» хэрэглүүрийг суулгана. Сайтын товч бүр нэртэй, хичээлийн алхам, «Таны ээлж» зэргийг дуугаар уншина. Кристатай дуугаар ярилцаж болно.</p>' +
      '<p class="a11y-note"><b>Сонсголын бэрхшээлтэй бол:</b> «Сонсголгүй горим»-ыг асаагаарай. Ярих дасгалыг бичлэг хийлгүй «өөрөө шалгах» товчоор, сонсох яриаг бичвэрээр нь хийнэ. Кристатай бичгээр ярилцана, Криста хариултаа бичгээр харуулна.</p>' +
      (SIGN_VIDEO ? '<p class="a11y-note"><b>Дохионы хэлээр:</b> <a href="' + SIGN_VIDEO + '" target="_blank" rel="noopener">сайтын танилцуулгыг үзэх</a></p>' : '') +
      '<button type="button" class="a11y-reset">Бүгдийг анхны байдалд нь</button>';
    rul = doc.createElement('div'); rul.className = 'a11y-ruler'; rul.setAttribute('aria-hidden', 'true'); rul.style.display = 'none';
    doc.body.appendChild(btn); doc.body.appendChild(p); doc.body.appendChild(rul);
    function open(v) { p.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false'); place(); if (v) { var f = p.querySelector('.a11y-pf'); if (f) f.focus(); } else btn.focus(); }
    btn.addEventListener('click', function () { open(p.hidden); });
    g.ZTTa11y = { open: function () { open(true); } };
    doc.addEventListener('click', function (e) { var o = e.target.closest && e.target.closest('[data-a11y-open]'); if (o) { e.preventDefault(); open(true); var pk = o.getAttribute('data-a11y-p'); if (pk) { var pb = p.querySelector('.a11y-pf[data-p="' + pk + '"]'); if (pb && S.p !== pk) pb.click(); if (pb) pb.focus(); } } });
    p.querySelector('.a11y-x').addEventListener('click', function () { open(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) open(false); });
    p.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null; if (!t) return;
      var pf = t.closest('.a11y-pf');
      if (pf) {
        var key = pf.getAttribute('data-p'), old = S;
        if (S.p === key) { S = {}; }
        else { for (var i = 0; i < PROF.length; i++) if (PROF[i][0] === key) { S = JSON.parse(JSON.stringify(PROF[i][3])); S.p = key; } }
        var wasDeaf = !!old.deaf; save(); apply(); if (wasDeaf !== !!S.deaf) deafChanged(); if (S.tts) say('Tap any English text to hear it.'); return;
      }
      var o = t.closest('.a11y-opt');
      if (o) { var k = o.getAttribute('data-k'); if (k === 'fs') S.fs = ((S.fs || 0) + 1) % 4; else S[k] = S[k] ? 0 : 1; delete S.p; save(); apply(); if (k === 'deaf') deafChanged(); if (k === 'tts' && S.tts) { say('Tap any English text to hear it.'); noEnHint(); } return; }
      if (t.closest('.a11y-reset')) {   // 12-30: бүрэн буцаах — сонсголгүй горимын хичээлийн тохиргоо, тайлбар бичиг, шугам, дуу
        var wasD = !!S.deaf; S = {}; save(); apply();
        try { g.sessionStorage.removeItem('ztt:l2:nomic'); } catch (e) {}
        try { if (g.speechSynthesis) g.speechSynthesis.cancel(); } catch (e) {}
        if (rul) rul.style.display = 'none';
        var sb = p.querySelector('.a11y-sub'); if (sb) sb.textContent = SUB0; hintShown = false;
        if (wasD) deafChanged();
      }
    });
    apply(); place();
    setTimeout(place, 900); setTimeout(place, 2600);
  }
  /* Товчийг хуудасны доод талын тогтмол самбар (ярианы мөр, цэс)-ын дээр байрлуулна */
  var pt = 0;
  /* Хурдан: зөвхөн зүүн доод булангийн цэг дээрх элементүүдийг шалгана (бүх элемент гүйлгэхгүй) */
  function place() {
    if (!btn) return;
    var vh = g.innerHeight, off = 0, seen = [];
    var pts = [[24, vh - 3], [120, vh - 3], [24, vh - 40]];
    for (var q = 0; q < pts.length; q++) {
      var list = doc.elementsFromPoint ? doc.elementsFromPoint(pts[q][0], pts[q][1]) : [];
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        while (el && el !== doc.body && el !== doc.documentElement) {
          if (seen.indexOf(el) >= 0) break; seen.push(el);
          if (el === btn || el === p || el === rul || (p && p.contains(el)) || btn.contains(el)) break;
          var pos = g.getComputedStyle(el).position;
          if (pos === 'fixed' || pos === 'sticky') {
            var r = el.getBoundingClientRect();
            if (r.height > 0 && r.height < vh * 0.5 && r.bottom >= vh - 4) off = Math.max(off, vh - r.top);
            break;
          }
          el = el.parentElement;
        }
      }
    }
    btn.style.bottom = (off + 16) + 'px';
    p.style.bottom = (off + 76) + 'px';
    p.style.maxHeight = Math.max(220, vh - off - 76 - 12) + 'px';
  }
  function deafChanged() {
    if (!S.deaf) { try { g.sessionStorage.removeItem('ztt:l2:nomic'); } catch (e) {} }
    if (/lesson2\.html/.test(g.location.pathname) && doc.querySelector('.l2-h')) {
      var n = doc.querySelector('.a11y-sub'); if (n) n.textContent = 'Хичээлд үйлчлүүлэхийн тулд хуудас шинэчлэгдэж байна…';
      setTimeout(function () { g.location.reload(); }, 900);
    }
  }
  function soon() { clearTimeout(pt); pt = setTimeout(place, 200); }
  g.addEventListener('resize', soon);
  g.addEventListener('scroll', soon, { passive: true });
  doc.addEventListener('click', function (e) { if (btn && e.target.closest && !e.target.closest('#a11y-panel,#a11y-btn')) soon(); }, true);
  /* Унших шугам: заагч эсвэл хуруу байгаа мөрийг тодруулна */
  /* Унших шугам: хулганыг дагана; утсанд мөр дээр товшиход тэнд гарна (гүйлгэхэд саад болохгүй) */
  var ry = -1, rq = 0;
  function mv(y) { if (!S.rul || !rul) return; ry = y; if (rq) return; rq = g.requestAnimationFrame(function () { rq = 0; if (!S.rul) { rul.style.display = 'none'; return; } rul.style.display = 'block'; rul.style.transform = 'translateY(' + Math.max(0, ry - 22) + 'px)'; }); }
  doc.addEventListener('mousemove', function (e) { mv(e.clientY); }, { passive: true });
  doc.addEventListener('click', function (e) { if (e.clientY) mv(e.clientY); }, { passive: true });
  /* Англи бичгийг сонсох: lang="en" элемент дээр дарахад уншина (товч, холбоосны үйлдлийг саатуулахгүй) */
  /* Англи бичгийг сонсох. iPhone дээр cancel()-ын дараа шууд speak хийвэл унтардаг тул бага зэрэг хүлээнэ; англи дуу хоолой байвал түүнийг сонгоно. */
  var enVoice = null;
  function pickVoice() { try { var vs = g.speechSynthesis.getVoices() || []; for (var i = 0; i < vs.length; i++) if (/^en(-|_)?(US|GB)?/i.test(vs[i].lang)) { enVoice = vs[i]; if (/US/i.test(vs[i].lang)) break; } } catch (e) {} }
  try { if (g.speechSynthesis) { pickVoice(); g.speechSynthesis.onvoiceschanged = pickVoice; } } catch (e) {}
  function say(t) {
    try {
      if (!g.speechSynthesis || !t) return;
      var ss = g.speechSynthesis; if (ss.speaking || ss.pending) ss.cancel();
      var u = new g.SpeechSynthesisUtterance(String(t).slice(0, 400)); u.lang = 'en-US'; u.rate = 0.9; if (enVoice) u.voice = enVoice;
      var started = false; u.onstart = function () { started = true; };
      ss.speak(u);   // iPhone: товшилтын үйлдэл дотор шууд дуудна (хойшлуулбал дуугардаггүй)
      if (ss.paused) ss.resume();
      setTimeout(function () { if (!started && !ss.speaking) toast('Дуу гарахгүй байвал утасныхаа дууг нэмж, дуугүй (silent) горимыг унтраагаарай.'); }, 1500);
    } catch (e) {}
  }
  var tt = 0;
  function toast(m) {
    var n = doc.getElementById('a11y-toast');
    if (!n) { n = doc.createElement('div'); n.id = 'a11y-toast'; n.className = 'a11y-toast'; n.setAttribute('role', 'status'); doc.body.appendChild(n); }
    n.textContent = m; n.hidden = false; clearTimeout(tt); tt = setTimeout(function () { n.hidden = true; }, 5000);
  }
  /* Сонсголгүй горим: хичээлийн «🗣 Одоо та хэлээрэй»-г уншаад үргэлжлүүлэх заавраар солино */
  function deafFix() {
    if (!S.deaf) return;
    var cs = doc.querySelectorAll('.l2-cue:not([data-a11yd])');
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i]; c.setAttribute('data-a11yd', '1');
      for (var j = 0; j < c.childNodes.length; j++) { var n = c.childNodes[j]; if (n.nodeType === 3 && /Одоо та хэлээрэй/.test(n.nodeValue)) n.nodeValue = ' Уншаад дараагийнх руу шилжээрэй '; }
      var em = c.querySelector('span[aria-hidden="true"]'); if (em && /🗣/.test(em.textContent)) em.textContent = '👀';
    }
  }
  /* Ямар бичгийг уншихыг олох: lang="en" тэмдэгтэй, эсвэл кирилл үсэггүй, латин үгтэй жижиг бичиг (хичээл, дүрэм, унших, Кристагийн хариулт) */
  function enOf(t) {
    var el = t.closest('[lang^="en"]');
    if (el) return el.textContent.trim();
    if (t.closest('header,nav,footer,.hv-hd,.zt-menu')) return '';
    var n = t, tx = '';
    for (var i = 0; i < 3 && n && n !== doc.body; i++, n = n.parentElement) {
      tx = (n.textContent || '').replace(/\s+/g, ' ').trim();
      if (tx.length > 400) return '';
      if (/[Ѐ-ӿ]/.test(tx)) return '';
      if (/[A-Za-z]{2,}/.test(tx) && !/@|https?:|www\.|\/[^\s]+\//.test(tx) && !/^Zero to Talk$/i.test(tx)) return tx;
    }
    return '';
  }
  var hintShown = false;
  function noEnHint() {
    if (hintShown || !S.tts) return;
    var m = doc.querySelector('main') || doc.body, txt = (m.textContent || '');
    if (doc.querySelector('[lang^="en"]') || /[A-Za-z]{3,}[^Ѐ-ӿ]{0,40}[A-Za-z]{3,}/.test(txt.replace(/Zero to Talk|AI Tutor|Google|Facebook|Messenger|Chrome|Safari|VOA/g, ''))) return;
    hintShown = true;
    var n = doc.querySelector('.a11y-sub'); if (n && p && !p.hidden) n.textContent = 'Энэ хуудсанд англи бичиг алга. Хичээл, дүрэм, унших, сонсох хэсэгт англи үг, өгүүлбэр дээр дарахад уншина.';
  }
  doc.addEventListener('click', function (e) {
    if (!S.tts || !e.target.closest) return;
    if (e.target.closest('#a11y-panel,#a11y-btn')) return;
    if (e.target.closest('button,a,input,textarea,select,label,summary,[role="button"]')) return;
    var tx = enOf(e.target); if (!tx) return;
    /* Хичээлд тухайн үгийн жинхэнэ дуу бичлэгтэй «Сонсох» товч байвал түүнийг тоглуулна (утасны дуугүй горимд ч дуугардаг) */
    var row = e.target.closest('.l2-item,.l2-ph,.l2-line,li,tr');
    var pb = row && row.querySelector('button[aria-label^="Сонсох"],button[data-a="play"],button[data-a="say"]');
    if (pb && pb.offsetParent) { pb.click(); return; }
    if (!g.speechSynthesis) { toast('Энэ хөтөч дуугаар уншиж чаддаггүй. Сайтыг Safari эсвэл Chrome-оор нээгээрэй.'); return; }
    say(tx);
  }, true);
  /* WCAG 2.5.3: дэлгэц уншигчийн нэр харагдаж буй бичгийг агуулна (лого «0» тэмдгийг нуух, хичээлийн товчны нэрийг харагдах бичгээр) */
  function norm(x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function fixLabels() {
    var els = doc.querySelectorAll('.l2-li[aria-label],.s7-try[aria-label],a[aria-label*="Zero to Talk"],a[aria-label="Нүүр хуудас"]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.closest('#a11y-panel,#a11y-btn')) continue;
      var lab = e.getAttribute('aria-label'); if (e.getAttribute('data-a11yl') === lab) continue;
      var vis = norm(e.textContent);
      if (!vis || vis.length < 3 || norm(lab).indexOf(vis) >= 0) continue;
      var m = /^0\s+(zero to talk.*)$/.exec(vis);
      if (m) {
        var kids = e.querySelectorAll('*');
        for (var k = 0; k < kids.length; k++) if (!kids[k].children.length && norm(kids[k].textContent) === '0') kids[k].setAttribute('aria-hidden', 'true');
        if (norm(lab).indexOf(m[1]) < 0) e.setAttribute('aria-label', e.innerText.replace(/^\s*0\s+/, '').replace(/\s+/g, ' ').trim() + ', нүүр хуудас');
        continue;
      }
      if (!e.matches('.l2-li,.s7-try')) continue;
      var txt = e.innerText.replace(/\s+/g, ' ').trim();
      var nl = (/^Хичээл\s/.test(lab) && /^[0-9ДD]/.test(txt) ? 'Хичээл ' : '') + txt; e.setAttribute('aria-label', nl); e.setAttribute('data-a11yl', nl);
    }
  }
  var ft = 0;
  function soonLabels() { clearTimeout(ft); ft = setTimeout(function () { fixLabels(); kbOpen(); }, 1000); deafFix(); }
  function watch() { fixLabels(); try { new g.MutationObserver(soonLabels).observe(doc.body, { childList: true, subtree: true }); } catch (e) {} }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watch); else watch();
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', build); else build();
})(window);
