/* Zero to Talk — санал асуулга fb3 (2026-12-23, эзэн 11:21).
   Хичээл, сорил, дадлага (тоглоом, ярианы дадлага) дуусахад нэг ижил карт: 1–5 од, «Юуг сайжруулах вэ?» сонголтууд,
   сонголттой бичвэр, нийтлэх зөвшөөрөл + нэр. Сервер: feedback.gs v3 `fb3`. Нүүр хуудасны «Суралцагчдын сэтгэгдэл»: `fbWall`. */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {};
  var TAGS = [['hard', 'Хэт хэцүү'], ['easy', 'Хэт амархан'], ['unclear', 'Тайлбар ойлгомжгүй'], ['audio', 'Дуу муу'],
    ['long', 'Хэт урт'], ['error', 'Алдаа байна'], ['good', 'Бүх зүйл сайн']];
  var Q = { lesson: 'Энэ хичээл танд ямар байсан бэ?', soril: 'Энэ сорил танд ямар байсан бэ?', game: 'Энэ тоглоом танд ямар байсан бэ?', talk: 'Энэ ярианы дадлага танд ямар байсан бэ?' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dev() { try { var k = 'ztt:fbdev', x = g.localStorage.getItem(k); if (!x || !/^[a-z0-9]{12,32}$/.test(x)) { x = (Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9]/g, '').slice(0, 24); g.localStorage.setItem(k, x); } return x; } catch (e) { return ''; } }
  function sentKey(k, id) { return 'ztt:fb3:' + k + ':' + id; }
  function wasSent(k, id) { try { var t = Number(g.localStorage.getItem(sentKey(k, id)) || 0); return t && Date.now() - t < 30 * 864e5; } catch (e) { return false; } }
  function post(body) {
    if (!C.API_URL || !g.fetch) return Promise.resolve({ ok: false });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'net' }; });
  }
  function card(kind, id) {
    var box = doc.createElement('div'); box.className = 'fb3'; box.setAttribute('data-fb3', kind + ':' + id);
    if (wasSent(kind, id)) { box.innerHTML = '<p class="fb3-thx">Баярлалаа! Та энэ хэсэгт санал өгсөн байна.</p>'; return box; }
    var st = { s: 0, tg: {} };
    box.setAttribute('role', 'group'); box.setAttribute('aria-label', Q[kind] || Q.lesson);
    box.innerHTML = '<p class="fb3-q">' + esc(Q[kind] || Q.lesson) + ' <span class="fb3-time">(30 секунд)</span></p>' +
      '<div class="fb3-stars" role="radiogroup" aria-label="1-ээс 5 од">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" role="radio" aria-checked="false" data-s="' + n + '" aria-label="' + n + ' од">★</button>'; }).join('') + '</div>' +
      '<div class="fb3-more" hidden><p class="fb3-q2">Юуг сайжруулах вэ? <span class="fb3-time">(хэд хэдийг сонгож болно)</span></p>' +
      '<div class="fb3-tags">' + TAGS.map(function (t) { return '<button type="button" aria-pressed="false" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<label class="fb3-lab">Нэмж хэлэх зүйл (заавал биш):<textarea maxlength="500" rows="2" class="fb3-t"></textarea></label>' +
      '<label class="fb3-ck"><input type="checkbox" class="fb3-pub"> Сэтгэгдлийг маань сайтын «Суралцагчдын сэтгэгдэл» хэсэгт нийтэлж болно</label>' +
      '<label class="fb3-lab fb3-nml" hidden>Харагдах нэр (зөвхөн нэр, заавал биш):<input type="text" maxlength="30" class="fb3-nm" autocomplete="given-name"></label>' +
      '<button type="button" class="fb3-send">Илгээх</button><p class="fb3-err" role="alert" hidden></p></div>';
    var more = box.querySelector('.fb3-more');
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b || !box.contains(b)) return;
      if (b.hasAttribute('data-s')) {
        st.s = Number(b.getAttribute('data-s'));
        box.querySelectorAll('[data-s]').forEach(function (x) { var on = Number(x.getAttribute('data-s')) <= st.s; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(Number(x.getAttribute('data-s')) === st.s)); });
        more.hidden = false;
      } else if (b.hasAttribute('data-t')) {
        var t = b.getAttribute('data-t'), on = !st.tg[t];
        if (t === 'good' && on) { st.tg = {}; box.querySelectorAll('[data-t]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); }
        if (t !== 'good' && on) { delete st.tg.good; var gb = box.querySelector('[data-t="good"]'); if (gb) gb.setAttribute('aria-pressed', 'false'); }
        if (on) st.tg[t] = 1; else delete st.tg[t];
        b.setAttribute('aria-pressed', String(on));
      } else if (b.classList.contains('fb3-send')) {
        if (!st.s) return;
        b.disabled = true; b.textContent = 'Илгээж байна…';
        var pub = box.querySelector('.fb3-pub').checked;
        post({ action: 'fb3', k: kind, id: id, st: st.s, tg: Object.keys(st.tg), t: String(box.querySelector('.fb3-t').value || '').slice(0, 500),
          pub: pub ? 1 : 0, nm: pub ? String(box.querySelector('.fb3-nm').value || '').slice(0, 30) : '', d: dev() }).then(function (r) {
          if (r && r.ok) { try { g.localStorage.setItem(sentKey(kind, id), String(Date.now())); } catch (e) {} box.innerHTML = '<p class="fb3-thx" tabindex="-1">Баярлалаа! Таны саналаар хичээлээ сайжруулна.</p>'; try { box.firstChild.focus(); } catch (e) {} return; }
          b.disabled = false; b.textContent = 'Дахин илгээх';
          var er = box.querySelector('.fb3-err'); er.hidden = false;
          er.textContent = r && r.error === 'busy' ? 'Өнөөдөр хэт олон санал ирсэн байна. Маргааш дахин оролдоорой.' : 'Илгээж чадсангүй. Интернэтээ шалгаад «Дахин илгээх» товчийг дарна уу.';
        });
      }
    });
    box.addEventListener('change', function (e) { if (e.target.classList.contains('fb3-pub')) box.querySelector('.fb3-nml').hidden = !e.target.checked; });
    return box;
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  // Хуудас бүрийн дүнгийн дэлгэц дээр автоматаар
  function attach() {
    var p = location.pathname, x, id;
    if (/lesson2(-test)?\.html$/.test(p)) {
      x = doc.querySelector('#l2 .hf-endc');
      if (x && !x.querySelector('.fb3')) { id = clean((location.hash.replace(/^#/, '').split('/')[0]) || 'x'); Array.prototype.forEach.call(x.children, function (c) { c.hidden = true; c.style.display = 'none'; }); x.classList.add('fb3-host'); x.appendChild(card('lesson', id)); }
    } else if (/soril\.html$/.test(p)) {
      x = doc.querySelector('.sr-big');
      var top = x && x.closest('.l2-card, .card, section, div');
      if (top && !doc.querySelector('.fb3')) { var h = top.querySelector('h1'); id = clean(h ? h.textContent : 'soril'); top.parentNode.insertBefore(card('soril', id), top.nextSibling); }
    } else if (/game\.html$/.test(p)) {
      var btns = doc.querySelectorAll('button.gm-btn'), b2 = null;
      for (var i = 0; i < btns.length; i++) if (btns[i].textContent === 'Өөр тоглоом сонгох') b2 = btns[i];
      if (b2 && !doc.querySelector('.fb3')) { var m = /[#?&]k=([a-z0-9]+)/.exec(location.href); var hh = doc.querySelector('#app h1, #app h2'); id = clean((m && m[1]) || (hh && hh.textContent) || 'game'); b2.parentNode.insertBefore(card('game', id), b2); }
    } else if (/talk\.html$/.test(p)) {
      x = doc.querySelector('h1.tk-h');
      if (x && /^Дүгнэлт:/.test(x.textContent) && !doc.querySelector('.fb3')) { var cs = x.parentNode.querySelectorAll('.tk-card'), last = cs[cs.length - 1]; id = clean(x.textContent.replace(/^Дүгнэлт:\s*/, '')); (last || x).parentNode.insertBefore(card('talk', id), last || x.nextSibling); }
    }
  }
  // Нүүр хуудас: эзний «Нийтлэх» гэж тэмдэглэсэн сэтгэгдлүүд
  function wall() {
    var sec = doc.getElementById('fb3-wall'); if (!sec) return;
    post({ action: 'fbWall' }).then(function (r) {
      var L = r && r.ok && r.items || []; if (L.length < 3) return;   // fix11: 3–5 бодит сэтгэгдэл цуглартал нуух
      var lab = { lesson: 'Хичээл', soril: 'Сорил', game: 'Тоглоом', talk: 'Ярианы дадлага' };
      sec.querySelector('.fb3-wl').innerHTML = L.slice(0, 9).map(function (it) {
        var s = Math.max(1, Math.min(5, Number(it.st) || 5));
        return '<li class="fb3-wi"><p class="fb3-ws" aria-label="' + s + ' од">' + '★★★★★'.slice(0, s) + '<span>' + '★★★★★'.slice(0, 5 - s) + '</span></p>' +
          '<blockquote>' + esc(it.t) + '</blockquote><p class="fb3-wn">— ' + esc(it.nm || 'Суралцагч') + (lab[it.k] ? ' · ' + lab[it.k] : '') + '</p></li>';
      }).join('');
      sec.hidden = false;
    });
  }
  g.ZTTFb = { card: card };
  try { new g.MutationObserver(function () { try { attach(); } catch (e) {} }).observe(doc.documentElement, { childList: true, subtree: true }); } catch (e) {}
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { attach(); wall(); }); else { attach(); wall(); }
})(window);
