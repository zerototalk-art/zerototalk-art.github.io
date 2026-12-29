/* ux5 (2026-12-22): шинэ суралцагчийн хяналтын нийтлэг засвар — review/fix5/ux5_patch.py. ES5, алдаа гарвал юу ч хийхгүй. */
(function (global) {
  'use strict';
  var doc = global.document;
  function hide(el) { if (el && !el.hasAttribute('data-ux5h')) { el.setAttribute('data-ux5h', '1'); el.style.display = 'none'; } }
  function each(root, sel, fn) { var l = root.querySelectorAll(sel); for (var i = 0; i < l.length; i++) fn(l[i]); }
  function fix() {
    var root = doc.getElementById('l2'); if (!root) return;
    var sec = root.querySelector('#l2-body') || root.querySelector('section.l2-step'); if (!sec) return;
    var intro = sec.classList.contains('ux-intro');
    // «Хичээл өөрөө үргэлжилнэ… ⏸» мэдэгдэл (товч нь харагдахгүй)
    each(root, '.l2-othint', hide);
    // Дээд талын «Алхам N / M · ~K минут · Нэр» → «Алхам N / M · ~K мин»; эхлэх дэлгэцэд алхмын дугаар хэрэггүй
    var pn = root.querySelector('.l2-pname');
    if (pn) {
      if (intro) hide(pn);
      else if (!pn.getAttribute('data-ux5')) {
        var t = pn.textContent, m = /^(Алхам \d+ \/ \d+)(?: · ~?(\d+) минут)?/.exec(t);
        if (m) { pn.textContent = m[1] + (m[2] ? ' · ~' + m[2] + ' мин' : ''); pn.setAttribute('data-ux5', '1'); }
      }
    }
    // Алхмын доторх «Алхам N / M · K минут» давхар мөр
    if (pn) each(sec, '.l2-stepno', hide);
    // 1-р алхам: эхлэх дэлгэцэд байсан бүлэг, зорилгыг давтахгүй
    if (sec.querySelector('.l2-recalls')) { each(sec, '.l2-unit', hide); each(sec, '.l2-goal', hide); }
    // «Асуулт 1 / 5» байхад картын «1.» дугаар давхар
    each(sec, '.l2-mnq', function (q) { if (!q.getAttribute('data-ux5')) { var tx = q.firstChild; if (tx && tx.nodeType === 3 && /^\d+\.\s/.test(tx.nodeValue)) tx.nodeValue = tx.nodeValue.replace(/^\d+\.\s/, ''); q.setAttribute('data-ux5', '1'); } });
    // ux11 (эзэн 12-23 «харилцан яриаг дуустал сонсоод асуултад хариулах дасгалын заавар тодорхой»): дугаартай 4 алхам, товч «Яриаг бүтэн сонсох»
    if (sec.getAttribute('data-type') === 'dialogue') {
      var gi = sec.querySelector('.l2-gist'), pa = sec.querySelector('button.l2-playall');
      if (gi && pa) {
        if (!pa.getAttribute('data-ux11')) { pa.setAttribute('data-ux11', '1'); pa.innerHTML = '<span aria-hidden="true">▶</span> Яриаг бүтэн сонсох'; }
        if (!sec.querySelector('.ux11-how')) {
          var ins = sec.querySelector('.l2-instr'), nq = gi.querySelectorAll('.l2-item').length;
          if (ins && /^Эхлээд бичвэргүй сонсоод асуултад хариулаарай\.?$/.test(ins.textContent.trim())) ins.style.display = 'none';
          var how = document.createElement('ol'); how.className = 'ux11-how';
          how.innerHTML = '<li>Доорх ' + (nq > 1 ? nq + ' асуултыг' : 'асуултыг') + ' эхлээд уншаарай.</li>' +
            '<li>«▶ Яриаг бүтэн сонсох» товчийг дарж яриаг эхнээс нь дуустал сонсоорой. Бичвэр харагдахгүй.</li>' +
            '<li>Асуулт бүрт хариултаа сонгоод «Шалгах» товчийг дарна. Мэдэхгүй бол яриаг дахин сонсож болно.</li>' +
            '<li>Дараа нь «Бичвэрийг харах» товчийг дарж, бичвэртэй нь дахин сонсоорой.</li>';
          var at = ins && ins.parentNode === sec ? ins : sec.querySelector('h2.l2-h');
          if (at) at.parentNode.insertBefore(how, at.nextSibling);
        }
      }
    }
    // ux12: асуултууд бүгд харагддаг алхамд доод товч алхам руу шилждэгийг тодорхой хэлнэ
    var st12 = sec.getAttribute('data-type');
    if (st12 === 'dialogue' || st12 === 'read' || st12 === 'model') each(root, '.l2-nav button', function (b) {
      var a12 = b.getAttribute('data-a'), t12 = (b.textContent || '').replace(/\s+/g, ' ').trim();
      if (a12 === 'back' && t12 === '‹ Өмнөх') b.innerHTML = '<span aria-hidden="true">‹</span> Өмнөх алхам';
      else if (a12 === 'next' && t12 === 'Дараах') b.textContent = 'Дараагийн алхам ›';
    });
    // ux9: «(хүсвэл)» гэсэн сонголтот жагсаалтад монгол орчуулга шууд харагдана (мөр бүрийг дарах шаардлагагүй)
    var hh = sec.querySelector('h2') || root.querySelector('.l2-h');
    if (hh && /\(хүсвэл\)/.test(hh.textContent)) each(sec, 'details.l2-mean', function (d) { if (!d.getAttribute('data-ux9')) { d.open = true; d.setAttribute('data-ux9', '1'); } });
    // Хичээлийн дундаас гаргадаг холбоос: зөвхөн дүнгийн дэлгэцэд
    each(sec, 'aside.l2-see', function (a) { var h = a.querySelector('h3'); if (h && /^Холбоотой/.test(h.textContent)) hide(a); });
    // «⚠️ Анхаар» байвал эвхэгдсэн давхар алдааны хэсэг
    if (sec.querySelector('aside.wb')) each(sec, 'details', function (d) { var s = d.querySelector('summary'); if (d.classList.contains('lf2-errd') || (s && /алдаа/i.test(s.textContent))) hide(d); });
    // Урт дүрмийн тайлбар: эхний 2 догол мөр, бусад нь «Дэлгэрэнгүй тайлбар» дотор (бүх шатанд ижил)
    each(sec, '.l2-explain', function (ex) {
      if (ex.getAttribute('data-ux5') || ex.querySelector('details')) return; ex.setAttribute('data-ux5', '1');
      var ps = []; for (var c = ex.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === 'P') ps.push(c);
      if (ps.length < 4) return;
      var d = doc.createElement('details'); d.className = 'zt-fold ux5-fold';
      var sm = doc.createElement('summary'); sm.textContent = 'Дэлгэрэнгүй тайлбар'; d.appendChild(sm);
      var bd = doc.createElement('div'); bd.className = 'zt-fold-body'; d.appendChild(bd);
      ex.insertBefore(d, ps[2]); for (var i = 2; i < ps.length; i++) bd.appendChild(ps[i]);
    });
    // ux6: дүрмийн хүснэгт 5-аас олон мөртэй бол эхний 4 мөр, бусад нь «+ Бусад хэлбэр (N)» дотор (тэр алхамдаа нээгдэнэ)
    if (sec.querySelector('.l2-explain')) each(sec, 'table.l2-table', function (tb) {
      if (tb.getAttribute('data-ux6')) return; tb.setAttribute('data-ux6', '1');
      var rows = tb.querySelectorAll('tbody > tr'); if (rows.length <= 5) return;
      for (var i = 4; i < rows.length; i++) rows[i].style.display = 'none';
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'l2-link ux6-more'; b.textContent = 'Хүснэгтийн бусад ' + (rows.length - 4) + ' мөрийг харах';
      b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'true'; for (var j = 4; j < rows.length; j++) rows[j].style.display = open ? 'none' : ''; b.setAttribute('aria-expanded', open ? 'false' : 'true'); b.textContent = open ? 'Хүснэгтийн бусад ' + (rows.length - 4) + ' мөрийг харах' : 'Хүснэгтийг хураах'; });
      b.setAttribute('aria-expanded', 'false');
      var wrap = tb.closest ? (tb.closest('.l2-tw') || tb) : tb; wrap.parentNode.insertBefore(b, wrap.nextSibling);
    });
    // ux6: дүнгийн дэлгэц — гэрийн даалгавартай, дутуу биш бол «Дуусгах» нь дараагийн алхмыг хэлнэ
    if (!sec.querySelector('.ux-part')) each(sec, '.l2-card > h3', function (h) {
      if (h.textContent !== 'Гэрийн даалгавар') return;
      each(root, '.l2-nav [data-a="next"]', function (b) { if (b.textContent === 'Дуусгах') b.textContent = 'Хичээлийг дуусгах';   /* fix14: гэрийн даалгавар заавал биш */ });
    });
    // ux7: сонсох асуулт — «▶ Сонсох» асуултын дээр, нэртэй
    each(sec, '.l2-item', function (it) {
      if (it.getAttribute('data-ux7')) return;
      var q = it.querySelector(':scope > .l2-q'), pl = it.querySelector(':scope > .l2-play');
      if (q && pl) { it.insertBefore(pl, q); pl.classList.add('ux5-play'); if (!/\S/.test(pl.textContent.replace(/[▶\s]/g, ''))) pl.innerHTML = '<span aria-hidden="true">▶</span> Сонсох'; }
      it.setAttribute('data-ux7', '1');
    });
    // ux7: дасгалын алхмын урт дүрмийн сануулга (давтлагын хичээл) → «💡 Дүрмийн сануулга» эвхмэл, сүүлийн үйлдэл харагдана
    if (sec.querySelector('.l2-part, .l2-ex')) each(sec, ':scope > .l2-instr', function (ins) {
      if (ins.getAttribute('data-ux7') || ins.textContent.length < 220) return; ins.setAttribute('data-ux7', '1');
      var m = /^([\s\S]*[.!?»)](?:<\/b>)?)\s+([^.!?<]*[.!?])\s*$/.exec(ins.innerHTML); if (!m) return;
      var d = doc.createElement('details'); d.className = 'zt-fold ux7-rule';
      d.innerHTML = '<summary>💡 Дүрмийн сануулга</summary><div class="zt-fold-body"><p>' + m[1] + '</p></div>';
      ins.innerHTML = m[2]; ins.parentNode.insertBefore(d, ins);
    });
    // Тоглоомын давхар толгой
    if (sec.querySelector('.gp-sumh')) { each(sec, '.gp-cta', hide); each(sec, '.pl-kick', hide); }
    // Нэг алхамд нэг «Сонсох»: яриа (playall) ба дүрд тоглолт (rp-start)-д тоолуурын товчийг нуух
    if (sec.querySelector('[data-a="playall"], [data-a="rp-start"]')) each(sec, '.ux-cdn', hide);
    // Дүнгийн дэлгэц: хичээл дутуу бол «Дуусгах» хоёрдогч, «Алгассан асуултаа хийх» гол товч
    if (sec.querySelector('.ux-part')) each(root, '.l2-nav [data-a="next"]', function (b) { b.classList.remove('l2-primary'); b.classList.add('ux5-sec'); });
    // Дүрд тоглолт: нөхцөл байдал эхэнд, дараа нь заавар
    if (sec.querySelector('[data-a="rp-start"]')) { var sc = sec.querySelector('.l2-scene'), ins = sec.querySelector('.l2-instr'); if (sc && ins && !sc.getAttribute('data-ux5') && (ins.compareDocumentPosition(sc) & 4)) { ins.parentNode.insertBefore(sc, ins); sc.setAttribute('data-ux5', '1'); } }
    // «Жишээ харах» → жижиг «Жишээ»
    each(sec, 'summary.ux-exh', function (s) { if (s.textContent === 'Жишээ харах') s.textContent = 'Жишээ'; });
  }
  try {
    var busy = false, mo = new global.MutationObserver(function () { if (busy) return; busy = true; try { fix(); } catch (e) {} busy = false; });
    mo.observe(doc.body, { childList: true, subtree: true });
    fix();
  } catch (e) {}
})(window);
