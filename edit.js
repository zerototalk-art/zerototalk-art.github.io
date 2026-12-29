/* Zero to Talk — owner edit mode for the preview site.
 * Open a page with ?edit=KEY once; the key is remembered on this device.
 * A floating «✏️ Засах» button toggles edit mode. In edit mode, tapping any text opens a box
 * with that text; the owner changes it and saves. Each change is sent to the server sheet «Засвар»
 * (lesson id, page, old text, new text, note). Nothing on the site changes until Claude applies them.
 * v2 (owner_layout, 2026-12-12): every text block that carries data-zb="<block id>" (landing, Хичээлүүд, Миний булан, сорил, ярилцах,
 * тоглоом, үгийн сан, толь бичиг) is saved with that id: lid = "blk:<id>", page = "<file>#<hash> #blk=<id>". A templated line keeps
 * its {placeholders} (data-zbt) so the owner edits the wording, not the learner's numbers. review/apply_block_edits.py turns the
 * «Засвар» rows into review/owner_layout_edits.json; review/owner_layout_patch.py applies them on the next build. */
(function () {
  var KEY = null;
  try {
    var q = new URLSearchParams(location.search).get('edit');
    if (q) localStorage.setItem('ztt_edit', q);
    KEY = localStorage.getItem('ztt_edit');
  } catch (e) { KEY = new URLSearchParams(location.search).get('edit'); }
  if (!KEY) return;
  var API = (window.ZTT_CONFIG || {}).API_URL;
  var on = false, sent = 0;

  var css = document.createElement('style');
  css.textContent =
    '.zte-btn{position:fixed;right:12px;bottom:84px;z-index:9999;border:0;border-radius:24px;padding:12px 16px;font:700 15px system-ui,sans-serif;background:#F59E0B;color:#111;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '.zte-on .zte-btn{background:#DC2626;color:#fff}' +
    '.zte-on [data-zte]{outline:2px dashed #F59E0B;outline-offset:2px;cursor:text}' +
    '.zte-dlg{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}' +
    '.zte-box{background:#fff;width:100%;max-width:640px;border-radius:16px 16px 0 0;padding:16px;font:15px system-ui,sans-serif;color:#111}' +
    '.zte-box textarea{width:100%;box-sizing:border-box;min-height:110px;font:16px system-ui,sans-serif;padding:10px;border:1px solid #bbb;border-radius:8px;margin:6px 0}' +
    '.zte-box .zte-old{font-size:13px;color:#555;max-height:80px;overflow:auto;background:#f5f5f5;padding:8px;border-radius:8px}' +
    '.zte-row{display:flex;gap:8px;margin-top:8px}.zte-row button{flex:1;padding:12px;border-radius:10px;border:0;font:700 15px system-ui,sans-serif}' +
    '.zte-save{background:#2563EB;color:#fff}.zte-cancel{background:#e5e7eb}' +
    '.zte-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:140px;z-index:10001;background:#111;color:#fff;padding:10px 14px;border-radius:10px;font:14px system-ui,sans-serif}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.className = 'zte-btn'; btn.type = 'button'; btn.textContent = '✏️ Засах';
  btn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    on = !on;
    document.documentElement.classList.toggle('zte-on', on);
    btn.textContent = on ? '✓ Засварлаж дууслаа' : '✏️ Засах';
    if (on) mark();
    toast(on ? 'Засах горим: засах бичвэр дээрээ дарна уу.' : 'Хуудас ердийн горимд орлоо.');
  });
  document.body.appendChild(btn);

  function textOf(el) { return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function leafy(el) {
    if (!el || el === document.body || el.closest('.zte-dlg,.zte-btn')) return false;
    var t = textOf(el); if (!t || t.length > 600) return false;
    for (var i = 0; i < el.children.length; i++) if (textOf(el.children[i]).length > 0 && !/^(B|STRONG|EM|I|SPAN|BR|MARK|SMALL|U|SUP|SUB)$/.test(el.children[i].tagName)) return false;
    return true;
  }
  function mark() {
    var all = document.querySelectorAll('main *, header *, section *, .l2 *, body > div *, footer *, aside *');
    for (var i = 0; i < all.length; i++) if (leafy(all[i])) all[i].setAttribute('data-zte', '');
    var zb = document.querySelectorAll('[data-zb]');
    for (var j = 0; j < zb.length; j++) if (!zb[j].closest('.zte-dlg')) zb[j].setAttribute('data-zte', '');
  }
  new MutationObserver(function () { if (on) mark(); }).observe(document.body, { childList: true, subtree: true });

  // capture taps before the page reacts to them
  document.addEventListener('click', function (ev) {
    if (!on) return;
    var el = ev.target.closest('[data-zte]');
    if (!el || el.closest('.zte-dlg') || el === btn) return;
    var z = el.closest('[data-zb]'); if (z) el = z;   // блок бүхэлдээ (тод үг гэх мэт дотор нь дарсан ч)
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    open(el);
  }, true);

  function lessonId() { var m = /#([a-z0-9_]+)/i.exec(location.hash); return m ? m[1] : ''; }
  function open(el) {
    var bid = el.getAttribute('data-zb') || '', tpl = el.getAttribute('data-zbt');
    var old = tpl != null ? tpl.replace(/\*\*/g, '') : textOf(el);
    var d = document.createElement('div'); d.className = 'zte-dlg';
    d.innerHTML = '<div class="zte-box" role="dialog" aria-label="Бичвэр засах"><b>Одоогийн бичвэр</b><div class="zte-old"></div>' +
      '<b>Шинэ бичвэр</b><textarea class="zte-new"></textarea>' +
      '<b>Тэмдэглэл (заавал биш)</b><textarea class="zte-note" style="min-height:50px" placeholder="Жишээ нь: энэ дасгалыг хасъя"></textarea>' +
      '<div class="zte-row"><button type="button" class="zte-cancel">Болих</button><button type="button" class="zte-save">Хадгалах</button></div></div>';
    d.querySelector('.zte-old').textContent = old;
    if (bid) { var tag = document.createElement('p'); tag.style.cssText = 'margin:4px 0;font-size:12px;color:#555'; tag.textContent = 'Блок: ' + bid + (tpl != null ? ' · {…} хэсгийг өөрчлөхгүй, тэнд тоо, нэр өөрөө орно.' : ''); d.querySelector('.zte-old').parentNode.insertBefore(tag, d.querySelector('.zte-old')); }
    var ta = d.querySelector('.zte-new'); ta.value = old;
    d.querySelector('.zte-cancel').onclick = function () { d.remove(); };
    d.querySelector('.zte-save').onclick = function () {
      var nv = ta.value.trim(), note = d.querySelector('.zte-note').value.trim();
      if (nv === old && !note) { d.remove(); return; }
      send({ lid: bid ? ('blk:' + bid).slice(0, 40) : lessonId(), page: location.pathname.split('/').pop() + location.hash + (bid ? ' #blk=' + bid : ''), old: old, nw: nv, note: note }, function (ok) {
        if (ok) { el.style.background = '#FEF3C7'; if (nv !== old && tpl == null) el.textContent = nv; sent++; toast('Хадгаллаа (' + sent + ')'); d.remove(); }
        else toast('Илгээж чадсангүй. Интернэтээ шалгаад дахин дарна уу.');
      });
    };
    document.body.appendChild(d); ta.focus();
  }
  function send(o, cb) {
    var body = JSON.stringify({ action: 'ownerEdit', key: KEY, lid: o.lid, page: o.page, old: o.old.slice(0, 1500), nw: o.nw.slice(0, 1500), note: o.note.slice(0, 500) });
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }).then(function (r) { return r.json(); })
      .then(function (j) { cb(!!(j && j.ok)); }).catch(function () { cb(false); });
  }
  function toast(m) {
    var t = document.createElement('div'); t.className = 'zte-toast'; t.textContent = m;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2500);
  }
})();
