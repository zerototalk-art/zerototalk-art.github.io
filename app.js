// Zero to Talk — сурагчийн вэб. Техникийн загвар: https://claude.ai/artifact/52rPoKSzYys4Bkp9pSygLA
{
const C = window.ZTT_CONFIG || {};
const $ = s => document.querySelector(s);
const app = $('#app'), bar = $('#bar'), nextBtn = $('#next'), backBtn = $('#back');
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const pad = n => String(n).padStart(2, '0');
const money = n => Number(n || 0).toLocaleString('en-US') + '₮';
const day = d => { const x = new Date(d); return isNaN(x) ? '' : `${x.getFullYear()}.${pad(x.getMonth() + 1)}.${pad(x.getDate())}`; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('ztt:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ztt:' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('ztt:' + k); } catch (e) {} }
};
const EXAM_AFTER = { 5: 'U1', 10: 'U2', 15: 'U3', 20: 'FINAL' };
const PASS = 0.7;
let token = store.get('token', null), me = store.get('me', null);
let local = store.get('local', {});            // нэвтрээгүй үеийн үнэгүй хичээлийн оноо {n: score}
let V = null;                                  // одоо нээлттэй хичээлийн төлөв
let pollTimer = null;
let E = null;                                  // одоо нээлттэй шалгалт

/* ---------- Сервер ---------- */
async function api(action, data) {
  if (!C.API_URL) return { ok: false, error: 'noapi', message: 'Сервер хараахан холбогдоогүй байна.' };
  try {
    const r = await fetch(C.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action, token }, data || {})) });
    const j = await r.json();
    if (j.error === 'auth') { signOut(true); }
    return j;
  } catch (e) { return { ok: false, error: 'net', message: 'Интернэт холболтоо шалгаад дахин оролдоно уу.' }; }
}
function setMe(m) { if (m && m.ok) { me = m; store.set('me', m); renderWho(); } }

/* ---------- Нэвтрэлт ---------- */
function renderWho() {
  const w = $('#who');
  w.innerHTML = token ? `<button type="button" id="out">Гарах</button>` : '';
  const b = $('#out'); if (b) b.onclick = () => signOut(false);
}
async function signOut(expired) {
  if (!expired && token) api('logout');
  token = null; me = null; local = {}; store.del('token'); store.del('me'); store.del('local'); renderWho();
  if (expired) notice('Нэвтрэлтийн хугацаа дууссан. Дахин нэвтэрнэ үү.');
  route();
}
let gsiTries = 0;
function mountSignIn(el) {
  if (!el) return;
  if (!C.CLIENT_ID) { el.innerHTML = '<p class="mute">Нэвтрэх товч суулгалтын дараа ажиллана.</p>'; return; }
  if (!(window.google && google.accounts && google.accounts.id)) { if (gsiTries++ < 40) setTimeout(() => mountSignIn(el), 250); return; }
  google.accounts.id.initialize({ client_id: C.CLIENT_ID, callback: onCredential, ux_mode: 'popup' });
  google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'mn', width: 280 });
}
async function onCredential(resp) {
  app.insertAdjacentHTML('afterbegin', '<p class="mute" id="signing">Нэвтэрч байна…</p>');
  const r = await api('login', { credential: resp.credential, device: navigator.userAgent.slice(0, 60) });
  const s = $('#signing'); if (s) s.remove();
  if (!r.ok) { notice(r.message || 'Нэвтрэхэд алдаа гарлаа.'); return; }
  token = r.token; store.set('token', token); setMe(r);
  // Нэвтрэхээс өмнө тэнцсэн үнэгүй хичээлүүдээ серверт хадгална
  for (const n of Object.keys(local)) {
    if (local[n] >= PASS && !(me.passed || {})[n]) { const m = await api('progress', { n: Number(n), step: 'quiz', score: local[n] }); setMe(m); }
  }
  local = {}; store.del('local');
  route();
}

/* ---------- Ахиц, түгжээ ---------- */
function passed(n) { return me ? !!(me.passed || {})[String(n)] : (local[n] || 0) >= PASS; }
function freeCount() { return me ? me.free : 3; }
function totalCount() { return me ? me.total : 20; }
function unlocked(n) {
  if (me) return (me.unlocked || []).includes(n);
  return n <= freeCount() && (n === 1 || passed(n - 1));
}

/* ---------- Дуу ---------- */
let voices = [], rate = 0.85;
try { const lv = () => { voices = speechSynthesis.getVoices(); }; lv(); speechSynthesis.onvoiceschanged = lv; } catch (e) {}
const spoken = t => /^([A-Z]\.\s*)+$/.test(t.trim()) ? t.match(/[A-Z]/g).map(x => ({ t: x + '.', spell: 1 })) : [{ t }];
function say(t, opt) {
  opt = opt || {};
  try {
    speechSynthesis.cancel();
    const parts = (Array.isArray(t) ? t : [t]).flatMap(spoken);
    const v = voices.find(v => v.lang === 'en-GB') || voices.find(v => /^en/.test(v.lang));
    let k = 0;
    const next = () => {
      if (k >= parts.length) { if (opt.end) opt.end(); return; }
      const p = parts[k++], u = new SpeechSynthesisUtterance(p.t), r = opt.rate || rate;
      u.lang = 'en-GB'; if (v) u.voice = v; u.rate = p.spell ? Math.min(r, 0.7) : r; if (opt.pitch) u.pitch = opt.pitch;
      u.onend = () => setTimeout(next, p.spell ? 550 : 250);
      speechSynthesis.speak(u);
    };
    next();
  } catch (e) {}
}

/* ---------- Мэдэгдэл ---------- */
function notice(msg) { $('#notice').innerHTML = msg ? `<div class="note" role="status">${esc(msg)}</div>` : ''; }
const inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\//.test(navigator.userAgent);

/* ---------- Чиглүүлэлт ---------- */
function route() {
  clearInterval(pollTimer); bar.hidden = true; V = null; E = null; window.scrollTo(0, 0); $('#sub').textContent = 'Англиар ярьж эхэлцгээе';
  const h = location.hash.slice(1);
  let m;
  if ((m = h.match(/^lesson-(\d+)$/))) return lessonView(Number(m[1]));
  if ((m = h.match(/^exam-(U1|U2|U3|FINAL)$/))) return examView(m[1]);
  if ((m = h.match(/^cert-([A-Za-z0-9-]+)$/))) return certView(m[1]);
  if (h === 'buy') return buyView();
  return homeView();
}
window.addEventListener('hashchange', route);

/* ---------- Нүүр ---------- */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function lessonList() {
  const rows = [];
  for (let n = 1; n <= totalCount(); n++) {
    const open = unlocked(n), done = passed(n), paid = n > freeCount();
    rows.push(`<a class="item ${done ? 'done' : ''} ${open ? '' : 'lock'}" href="#lesson-${n}"><span class="num">${n}</span><span class="t">${n}-р хичээл</span><small>${done ? 'Тэнцсэн' : open ? 'Нээлттэй' : paid && !(me && me.status === 'active') ? 'Төлбөртэй' : 'Түгжээтэй'}</small></a>`);
    const ex = EXAM_AFTER[n];
    if (ex) {
      const e = me && (me.exams || []).find(x => x.id === ex);
      rows.push(`<a class="item exam ${e && e.passed ? 'done' : ''}" href="#exam-${ex}"><span class="num">${ex === 'FINAL' ? '★' : '✓'}</span><span class="t">${ex === 'FINAL' ? 'Эцсийн шалгалт' : (n / 5) + '-р бүлгийн шалгалт'}</span><small>${e && e.passed ? 'Тэнцсэн' : ''}</small></a>`);
    }
  }
  return `<div class="list">${rows.join('')}</div>`;
}

function homeView() {
  notice(!C.API_URL ? 'Туршилтын горим: сервер холбогдоогүй тул зөвхөн үнэгүй хичээлүүд ажиллана.' : inApp ? 'Фэйсбүүкийн доторх хөтөч дээр нэвтрэх, микрофон ажиллахгүй байж магадгүй. Баруун дээд цэсээс «Chrome / Safari-д нээх»-ийг сонгоно уу.' : '');
  let top;
  if (!token) {
    top = `<div class="card hero"><div class="big0">0 → Talk</div><h1>Англи хэлийг тэгээс нь</h1><p>20 хичээл, дүрэм, шинэ үг, сонсох, ярих, бичих дасгал, сорил. Утсан дээрээ, өөрийн хурдаар.</p>
      <a class="btn wide" href="#lesson-1" style="background:#fff;color:#1D4ED8;border:0">1-р хичээлийг үнэгүй эхлүүлэх</a></div>
      <div class="card"><h2 style="margin-top:0">Нэвтрэх</h2><p class="mute">Ахицаа хадгалах, бүх хичээлийг нээхийн тулд Google-ээр нэвтэрнэ үү.</p><div class="gsi" id="gsi"></div></div>`;
  } else {
    const st = me && me.status;
    top = `<div class="card"><h1>Сайн байна уу${me && me.name ? ', ' + esc(me.name.split(' ')[0]) : ''}!</h1>
      ${st === 'active' ? `<p>Таны эрх <b>${day(me.until)}</b> хүртэл нээлттэй.</p>` :
        me && me.pendingOrder ? `<div class="note">Таны захиалга <b>${esc(me.pendingOrder)}</b> төлбөр баталгаажихыг хүлээж байна. <a href="#buy">Дэлгэрэнгүй</a></div>` :
        `<p>Эхний ${freeCount()} хичээл үнэгүй. Бүтэн курс: <b>${money(me && me.price)}</b>, 20 хичээл, шалгалт, сертификат.</p><a class="btn primary wide" href="#buy">Бүтэн курс авах</a>`}
      ${me && me.cert ? `<p style="margin-top:10px"><a href="#cert-${esc(me.cert)}">Миний сертификат</a></p>` : ''}</div>`;
  }
  const install = !standalone && (deferredInstall || isIOS) ? `<div class="card"><h2 style="margin-top:0">Утсандаа суулгах</h2>${deferredInstall ? '<button type="button" id="inst" class="wide">Нүүр дэлгэцэнд нэмэх</button>' : '<p class="mute">Safari-д «Хуваалцах» товч → «Нүүр дэлгэцэнд нэмэх».</p>'}</div>` : '';
  app.innerHTML = top + `<div class="card"><h2 style="margin-top:0">Level 1 · Хичээлүүд</h2>${lessonList()}</div>` + install;
  mountSignIn($('#gsi'));
  const ib = $('#inst'); if (ib) ib.onclick = async () => { deferredInstall.prompt(); deferredInstall = null; ib.remove(); };
}

/* ---------- Хичээл ---------- */
const STEPS = ['Видео', 'Дүрэм', 'Шинэ үг', 'Сонсох', 'Дагаж ярих', 'Бичих', 'Бататгах', 'Сорил'];

async function lessonView(n) {
  notice('');
  if (!unlocked(n)) {
    const paid = n > freeCount() && !(me && me.status === 'active');
    app.innerHTML = `<div class="card"><h1>${n}-р хичээл</h1>${paid ? `<p>Энэ хичээл төлбөртэй хэсэгт багтана.</p>${token ? '<a class="btn primary wide" href="#buy">Бүтэн курс авах</a>' : '<p class="mute">Эхлээд нүүр хуудаснаас нэвтэрнэ үү.</p><a class="btn wide" href="#">Нүүр хуудас</a>'}` : `<p>Өмнөх хичээлийн сорилд эсвэл бүлгийн шалгалтад тэнцсэний дараа нээгдэнэ.</p><a class="btn wide" href="#">Хичээлийн жагсаалт</a>`}</div>`;
    return;
  }
  app.innerHTML = '<p class="mute">Хичээл ачаалж байна…</p>';
  let L = null;
  if (n <= freeCount()) {
    try { const r = await fetch(`lessons/${pad(n)}.json`); if (r.ok) L = await r.json(); } catch (e) {}
    if (!L && token) { const r = await api('lesson', { n }); if (r.ok) L = r.lesson; }
  } else {
    const r = await api('lesson', { n });
    if (r.ok) L = r.lesson; else { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Хичээл ачаалж чадсангүй.')}</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
  }
  if (!L) { app.innerHTML = `<div class="card"><h1>${n}-р хичээл</h1><p>Энэ хичээл удахгүй нэмэгдэнэ.</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
  V = { n, L, step: 0, ans: {}, vals: {}, flip: {}, card: 0, orders: {}, game: null, quiz: null, vq: shuffle(L.vocab.map((_, i) => i)).slice(0, 3) };
  $('#sub').textContent = `Level 1 · ${n}-р хичээл: ${L.title}`;
  bar.hidden = false;
  drawLesson();
}

function mcq(id, q, opts, right, reveal) {
  const a = V.ans[id];
  return `<p class="q">${fmt(q)}</p><div class="opts">${opts.map(o => {
    const cls = a == null ? '' : reveal ? (o === right ? 'right' : a === o ? 'wrong' : '') : (a === o ? 'sel' : '');
    return `<button type="button" data-act="pick" data-id="${esc(id)}" data-o="${esc(o)}" data-r="${esc(right)}" data-rev="${reveal ? 1 : ''}" class="${cls}">${esc(o)}</button>`;
  }).join('')}</div>`;
}

const S = {
  0: L => `<div class="card"><h1>${esc(L.title)}</h1><p>${fmt(L.goal)}</p><p class="mute">${esc(L.minutes)} минут орчим · чихэвч байвал сайн</p></div>
    <div class="card"><h2 style="margin-top:0">Тайлбар видео</h2>${L.video && L.video.youtube ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(L.video.youtube)}?rel=0" title="Тайлбар видео" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : `<div class="note">Видео удахгүй нэмэгдэнэ.</div>`}
    ${L.video && L.video.summary ? `<p style="margin-top:12px">${fmt(L.video.summary)}</p>` : ''}</div>`,
  1: L => { const R = L.rule; return `<div class="card"><h1>${esc(R.title)}</h1>${R.intro ? `<p class="mute">${fmt(R.intro)}</p>` : ''}
    ${R.letters ? `<div class="letters">${R.letters.map(([l, nm]) => `<button type="button" class="${(R.vowels || '').includes(l) ? 'v' : ''}" data-act="say" data-t="${esc(l)}." aria-label="${esc(l)}, ${esc(nm)}"><span class="L">${esc(l)} ${esc(l.toLowerCase())}</span><span class="N">${esc(nm)}</span></button>`).join('')}</div>` : ''}
    ${R.table ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>${R.table.head.map(h => `<th style="text-align:start;padding:6px;border-bottom:1px solid var(--line)">${esc(h)}</th>`).join('')}</tr></thead><tbody>${R.table.rows.map(r => `<tr>${r.map(c => `<td style="padding:6px;border-bottom:1px solid var(--line)">${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</div>
    <div class="card">${(R.tips || []).length ? `<h2 style="margin-top:0">Анхаарах зүйл</h2>${R.tips.map((t, i) => `<p>${i + 1}. ${fmt(t)}</p>`).join('')}` : ''}
    <h2>Хурдан шалгалт</h2>${(R.check || []).map((c, i) => mcq('r' + i, c.q, c.opts, c.a, true)).join('')}</div>`; },
  2: L => { const w = L.vocab[V.card]; return `<div class="card"><h1>Шинэ үг</h1><p class="mute">Карт дээр дарвал утга нь гарна. ${V.card + 1} / ${L.vocab.length}</p>
    <button type="button" class="flip" data-act="flip">${V.flip[V.card] ? `${esc(w[2])}<small>${esc(w[0])}</small>` : `${esc(w[0])}<small>${esc(w[1])}</small>`}</button>
    <div class="row" style="margin-top:10px"><button type="button" data-act="say" data-t="${esc(w[0])}">Сонсох</button><button type="button" data-act="card" data-d="-1">Өмнөх</button><button type="button" data-act="card" data-d="1">Дараах үг</button></div></div>
    <div class="card"><h2 style="margin-top:0">Үг таах</h2>${V.vq.map(i => { const others = shuffle(L.vocab.filter((_, k) => k !== i)).slice(0, 2).map(x => x[0]); return mcq('w' + i, `«${L.vocab[i][2]}» англиар аль нь вэ?`, V.ans['w' + i] ? (V['wo' + i]) : (V['wo' + i] = shuffle([L.vocab[i][0], ...others])), L.vocab[i][0], true); }).join('')}</div>`; },
  3: L => { const Q = L.listening.questions, done = Q.every((_, i) => V.ans['l' + i] != null); return `<div class="card"><h1>Сонсох</h1><p>${esc(L.listening.title)}. Хэдэн ч удаа сонсож болно.</p>
    <div class="row"><button type="button" class="primary" data-act="dialog">Яриаг сонсох</button><button type="button" data-act="rate">${rate > 0.7 ? 'Удаан хурд' : 'Энгийн хурд'}</button></div>
    ${done ? `<h2>Яриа</h2>${L.listening.lines.map(([s, t]) => `<div class="line"><b>${s === 'W' ? 'Woman' : s === 'M' ? 'Man' : esc(s)}:</b> ${esc(t.join(' ').replace(/\b([A-Z])\. (?=[A-Z]\.)/g, '$1-'))}</div>`).join('')}` : '<p class="mute" style="margin-top:10px">Бүх асуултад хариулсны дараа яриаг текстээр харуулна.</p>'}</div>
    <div class="card">${Q.map((q, i) => mcq('l' + i, q.q, q.opts, q.a, true)).join('')}</div>`; },
  4: L => `<div class="card"><h1>Дагаж ярих</h1><p>Сонсоод, «Ярих» дарж давтана. Систем таньсан үгийг ногоон, таниагүйг улаанаар тэмдэглэнэ.</p>
    ${L.shadow.map((s, i) => `<div class="say"><span>${esc(s.replace(/\b([A-Z])\. (?=[A-Z]\.)/g, '$1-'))}</span><div class="row"><button type="button" data-act="say" data-t="${esc(s)}">Сонсох</button><button type="button" data-act="mic" data-i="${i}" data-t="${esc(s)}">Ярих</button></div><div id="res${i}" class="tag" style="width:100%"></div></div>`).join('')}</div>
    ${inApp ? '<div class="note">Фэйсбүүкийн доторх хөтөч микрофон дэмжихгүй байж магадгүй. Chrome эсвэл Safari-д нээнэ үү.</div>' : ''}`,
  5: L => { const W = L.writing; return `<div class="card"><h1>Бичих</h1>
    ${W.dictation && W.dictation.length ? `<h2>А. Сонсоод үгийг бич</h2>${W.dictation.map((w, i) => `<div class="row" style="margin:8px 0"><button type="button" data-act="say" data-t="${esc(w.toUpperCase().replace(/[^A-Z]/g, '').split('').join('. '))}.">Сонсох ${i + 1}</button><input type="text" data-chk="${esc(w)}" data-k="d${i}" value="${esc(V.vals['d' + i])}" aria-label="Үг ${i + 1}" autocomplete="off" autocapitalize="off" style="flex:1"></div>`).join('')}` : ''}
    ${W.missing && W.missing.length ? `<h2>Б. Алгассан үсэг, үгийг нөх</h2>${W.missing.map(([t, a], i) => `<div class="row" style="margin:8px 0"><span style="font-weight:700;font-size:20px;flex:1">${esc(t)}</span><input type="text" data-chk="${esc(a)}" data-k="f${i}" value="${esc(V.vals['f' + i])}" style="width:${a.length > 2 ? 140 : 64}px" aria-label="Нөх ${i + 1}" autocomplete="off" autocapitalize="off"></div>`).join('')}` : ''}
    ${(W.order || []).length ? `<h2>В. Үгийн дарааллыг зөв болго</h2><p class="mute">Үг дээр дарж дарааллаар нь байрлуул.</p>${W.order.map((o, k) => { const cur = V.orders[k] || []; return `<div class="built">${cur.map((j, p) => `<button type="button" data-act="unchip" data-k="${k}" data-j="${p}">${esc(o.words[j])}</button>`).join('')}</div><div class="chips">${o.words.map((w, j) => cur.includes(j) ? '' : `<button type="button" data-act="chip" data-k="${k}" data-w="${j}">${esc(w)}</button>`).join('')}</div><div id="ord${k}" class="tag"></div>`; }).join('')}` : ''}
    <div class="row" style="margin-top:12px"><button type="button" class="primary" data-act="check">Шалгах</button></div><div id="wres" class="tag" style="margin-top:8px"></div></div>`; },
  6: L => { const G = L.game || { type: 'letters', pool: 'AEIOU' };
    const pool = G.type === 'letters' ? G.pool.split('') : L.vocab.map(v => v[0]);
    if (!V.game) V.game = { n: 0, score: 0 };
    const g = V.game;
    if (!g.target || g.done) { g.target = pool[Math.floor(Math.random() * pool.length)]; g.set = shuffle([g.target, ...shuffle(pool.filter(x => x !== g.target)).slice(0, G.type === 'letters' ? 5 : 3)]); g.done = false; }
    const spk = G.type === 'letters' ? g.target + '.' : g.target;
    return `<div class="card"><h1>${G.type === 'letters' ? 'Савангийн тоглоом' : 'Сонсоод ол'}</h1><p>${G.type === 'letters' ? 'Үсгийн нэрийг' : 'Үгийг'} сонсоод зөвийг нь дар. Тойрог ${Math.min(g.n + 1, 9)} / 9 · оноо ${g.score}</p>
    ${g.n >= 9 ? `<div class="big">${g.score} / 9</div><p style="text-align:center">${g.score >= 7 ? 'Маш сайн!' : 'Дахин тоглоод үзээрэй.'}</p><div class="row" style="justify-content:center"><button type="button" data-act="regame">Дахин тоглох</button></div>` :
    `<div class="row" style="justify-content:center"><button type="button" class="primary" data-act="say" data-t="${esc(spk)}">Сонсох</button></div><div class="bubbles"${G.type === 'letters' ? '' : ' style="grid-template-columns:repeat(2,minmax(0,1fr))"'}>${g.set.map(x => `<button type="button" data-act="pop" data-l="${esc(x)}"${G.type === 'letters' ? '' : ' style="aspect-ratio:auto;border-radius:16px;min-height:64px;font-size:18px"'}>${esc(x)}</button>`).join('')}</div><div id="gres" class="tag" style="text-align:center"></div>`}</div>`; },
  7: L => { const Q = L.quiz, sc = V.quiz;
    return `<div class="card"><h1>Хичээлийн сорил</h1><p class="mute">${Q.length} асуулт · ${Math.ceil(Q.length * PASS)}-г зөв хариулбал дараагийн хичээл нээгдэнэ.</p>
    ${Q.map((q, i) => (q.audio ? `<button type="button" data-act="say" data-t="${esc(q.audio)}" style="margin-top:8px">Сонсох</button>` : '') + mcq('q' + i, (i + 1) + '. ' + q.q, q.opts, q.a, sc != null)).join('')}
    ${sc == null ? `<button type="button" class="primary wide" data-act="score">Дүнгээ харах</button>` : `<div class="big" style="margin-top:14px">${sc} / ${Q.length}</div>${quizResult(sc / Q.length)}`}</div>
    ${L.ai ? `<div class="card"><h2 style="margin-top:0">AI-тай дасгал (заавал биш)</h2><p class="mute">ChatGPT-ийн дуут горимд хуулж тавина.</p><pre id="ai">${esc(L.ai)}</pre><button type="button" data-act="copy">Хуулах</button> <span id="cp" class="tag okc"></span></div>` : ''}`; }
};

function quizResult(p) {
  const n = V.n;
  if (p < PASS) return `<p style="text-align:center">Бараг боллоо. Алдсан хэсгээ давтаад дахин өгөөрэй.</p><div class="row" style="justify-content:center"><button type="button" data-act="requiz">Дахин өгөх</button></div>`;
  const ex = EXAM_AFTER[n];
  let nextLink = '';
  if (ex) nextLink = `<a class="btn primary wide" href="#exam-${ex}">${ex === 'FINAL' ? 'Эцсийн шалгалт өгөх' : 'Бүлгийн шалгалт өгөх'}</a>`;
  else if (n >= freeCount() && !(me && me.status === 'active')) nextLink = token ? `<a class="btn primary wide" href="#buy">Үргэлжлүүлэхийн тулд бүтэн курс авах</a>` : `<p class="mute" style="text-align:center">Үргэлжлүүлэхийн тулд нүүр хуудаснаас нэвтэрнэ үү.</p><a class="btn wide" href="#">Нүүр хуудас</a>`;
  else nextLink = `<a class="btn primary wide" href="#lesson-${n + 1}">${n + 1}-р хичээл рүү</a>`;
  return `<p style="text-align:center">Баяр хүргэе! Та тэнцлээ.</p>${nextLink}`;
}

function drawLesson() {
  const y = window.scrollY;
  app.innerHTML = `<div class="steps" aria-hidden="true">${STEPS.map((s, i) => `<i class="${i < V.step ? 'done' : i === V.step ? 'now' : ''}"></i>`).join('')}</div>` + S[V.step](V.L);
  backBtn.disabled = V.step === 0;
  nextBtn.textContent = V.step === 7 ? 'Хичээлийн жагсаалт' : 'Дараах: ' + STEPS[V.step + 1];
  return y;
}
function redraw() { if (!V || location.hash !== '#lesson-' + V.n) return; const y = window.scrollY; drawLesson(); window.scrollTo(0, y); }
nextBtn.onclick = () => { if (!V) return; if (V.step === 7) { location.hash = ''; return; } V.step++; drawLesson(); window.scrollTo(0, 0); };
backBtn.onclick = () => { if (V && V.step > 0) { V.step--; drawLesson(); window.scrollTo(0, 0); } };

function playDialog(i) {
  const lines = V.L.listening.lines;
  if (i >= lines.length) return;
  const [s, t, r] = lines[i];
  say(t, { rate: r, pitch: s === 'W' ? 1.2 : 0.8, end: () => setTimeout(() => playDialog(i + 1), 350) });
}

async function saveQuiz(score) {
  const n = V.n;
  if (token) { const m = await api('progress', { n, step: 'quiz', score }); setMe(m); }
  else if (n <= freeCount()) { if ((local[n] || 0) < score) { local[n] = score; store.set('local', local); } }
}

app.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.k; if (k && V) V.vals[k] = e.target.value; });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.act; if (!a) return;
  if (a === 'say') return say(b.dataset.t);
  if (!V) return;
  if (a === 'pick') { const id = b.dataset.id; if (b.dataset.rev && V.ans[id] != null) return; V.ans[id] = b.dataset.o; return redraw(); }
  if (a === 'flip') { V.flip[V.card] = !V.flip[V.card]; return redraw(); }
  if (a === 'card') { V.card = (V.card + Number(b.dataset.d) + V.L.vocab.length) % V.L.vocab.length; return redraw(); }
  if (a === 'dialog') return playDialog(0);
  if (a === 'rate') { rate = rate > 0.7 ? 0.6 : 0.85; return redraw(); }
  if (a === 'mic') return listen(b);
  if (a === 'chip') { const k = b.dataset.k; (V.orders[k] = V.orders[k] || []).push(Number(b.dataset.w)); return redraw(); }
  if (a === 'unchip') { V.orders[b.dataset.k].splice(Number(b.dataset.j), 1); return redraw(); }
  if (a === 'check') {
    let ok = 0, all = 0;
    app.querySelectorAll('input[data-chk]').forEach(i => { all++; const good = i.value.trim().toLowerCase() === i.dataset.chk.toLowerCase(); i.style.borderColor = good ? 'var(--ok)' : 'var(--bad)'; if (good) ok++; });
    (V.L.writing.order || []).forEach((o, k) => { all++; const good = (V.orders[k] || []).map(j => o.words[j]).join(' ') === o.answer; if (good) ok++; const el = $('#ord' + k); el.textContent = good ? 'Зөв: ' + o.answer + '.' : 'Дахин оролдоорой.'; el.className = 'tag ' + (good ? 'okc' : 'badc'); });
    $('#wres').textContent = `${ok} / ${all} зөв`; return;
  }
  if (a === 'pop') { const g = V.game; if (g.done) return; g.done = true; const good = b.dataset.l === g.target; if (good) g.score++; g.n++; const r = $('#gres'); r.textContent = good ? 'Зөв!' : 'Буруу. Зөв нь ' + g.target; r.className = 'tag ' + (good ? 'okc' : 'badc'); setTimeout(redraw, 900); return; }
  if (a === 'regame') { V.game = null; return redraw(); }
  if (a === 'score') {
    const Q = V.L.quiz; if (Q.some((_, i) => V.ans['q' + i] == null)) { notice('Бүх асуултад хариулна уу.'); return; }
    notice(''); V.quiz = Q.filter((q, i) => V.ans['q' + i] === q.a).length; redraw();
    if (V.quiz / Q.length >= PASS) saveQuiz(V.quiz / Q.length).then(() => { if (V && V.step === 7) redraw(); });
    return;
  }
  if (a === 'requiz') { V.L.quiz.forEach((_, i) => delete V.ans['q' + i]); V.quiz = null; V.L.quiz.forEach(q => { q.opts = shuffle(q.opts); }); return redraw(); }
  if (a === 'copy') { const cp = $('#cp'); try { navigator.clipboard.writeText($('#ai').textContent).then(() => { cp.textContent = 'Хуулагдлаа'; }, () => { cp.textContent = 'Текстийг гараар сонгож хуулна уу'; }); } catch (err) { cp.textContent = 'Текстийг гараар сонгож хуулна уу'; } }
});

function listen(b) {
  const out = $('#res' + b.dataset.i);
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) { out.textContent = 'Энэ хөтөч яриа танихыг дэмжихгүй байна. Chrome эсвэл Safari ашиглана уу.'; out.className = 'tag badc'; return; }
  try {
    const r = new R(); r.lang = 'en-US'; r.maxAlternatives = 3; r.interimResults = false;
    r.onresult = ev => {
      const alts = Array.from(ev.results[0]).map(x => x.transcript.toLowerCase());
      const need = b.dataset.t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
      const spelled = need.every(w => w.length === 1);
      if (spelled) {
        const joined = need.join(''), ok = alts.some(h => h.replace(/[^a-z]/g, '').includes(joined));
        out.innerHTML = `<span class="${ok ? 'okc' : 'badc'}">${ok ? 'Зөв!' : 'Дахин оролдоорой: ' + esc(need.join('-').toUpperCase())}</span>`;
      } else {
        const heard = alts.join(' ');
        out.innerHTML = need.map(w => `<span class="${heard.includes(w) ? 'okc' : 'badc'}">${esc(w)}</span>`).join(' ');
      }
    };
    r.onerror = ev => { out.textContent = ev.error === 'not-allowed' ? 'Микрофоны зөвшөөрөл өгнө үү.' : 'Сонсож чадсангүй. Дахин оролдоно уу.'; out.className = 'tag badc'; };
    r.start(); out.textContent = 'Сонсож байна…'; out.className = 'tag';
  } catch (err) { out.textContent = 'Микрофонд хандах боломжгүй байна.'; out.className = 'tag badc'; }
}

/* ---------- Шалгалт ---------- */
async function examView(id) {
  notice(''); V = null; $('#sub').textContent = 'Level 1 · Шалгалт';
  if (!token) { app.innerHTML = `<div class="card"><p>Шалгалт өгөхийн тулд нэвтэрнэ үү.</p><a class="btn wide" href="#">Нүүр хуудас</a></div>`; return; }
  app.innerHTML = '<p class="mute">Шалгалт ачаалж байна…</p>';
  const r = await api('exam', { id });
  if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Шалгалт нээх боломжгүй байна.')}</p>${r.error === 'paid' ? '<a class="btn primary wide" href="#buy">Бүтэн курс авах</a>' : '<a class="btn wide" href="#">Буцах</a>'}</div>`; return; }
  E = { id, data: r, ans: {} };
  drawExam();
}
function drawExam() {
  const d = E.data, left = d.questions.length - Object.keys(E.ans).length;
  app.innerHTML = `<div class="card"><h1>${esc(d.title)}</h1><p class="mute">${d.questions.length} асуулт · ${Math.round(d.pass * 100)}%-иас дээш авбал тэнцэнэ. Тэнцээгүй бол 24 цагийн дараа дахин өгнө.</p></div>
  <div class="card" id="exq">${d.questions.map(q => `${q.audio ? `<button type="button" data-xa="say" data-t="${esc(q.audio)}" style="margin-top:8px">Сонсох</button>` : ''}<p class="q">${q.i + 1}. ${fmt(q.q)}</p><div class="opts">${q.opts.map(o => `<button type="button" data-xa="pick" data-i="${q.i}" data-o="${esc(o)}" class="${E.ans[q.i] === o ? 'sel' : ''}">${esc(o)}</button>`).join('')}</div>`).join('')}
  <button type="button" class="primary wide" data-xa="submit">${left ? `Илгээх (${left} асуулт үлдсэн)` : 'Илгээх'}</button></div>`;
}
app.addEventListener('click', async e => {
  const b = e.target.closest('button[data-xa]'); if (!b || !E) return;
  const a = b.dataset.xa;
  if (a === 'say') return say(b.dataset.t);
  if (a === 'pick') { E.ans[b.dataset.i] = b.dataset.o; const y = window.scrollY; drawExam(); window.scrollTo(0, y); return; }
  if (a === 'submit') {
    if (Object.keys(E.ans).length < E.data.questions.length && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Хариулаагүй асуулт байна. Тийм ч илгээх үү?'; return; }
    b.disabled = true; b.textContent = 'Шалгаж байна…';
    const r = await api('submitExam', { id: E.id, answers: E.ans });
    if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Алдаа гарлаа.')}</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
    setMe(r.me); const id = E.id; E = null; window.scrollTo(0, 0);
    app.innerHTML = `<div class="card"><h1>${r.pass ? 'Баяр хүргэе!' : 'Энэ удаад тэнцсэнгүй'}</h1><div class="big">${r.right} / ${r.total}</div>
      ${r.pass ? (r.cert ? `<p style="text-align:center">Та Level 1-ийг амжилттай дүүргэлээ.</p><a class="btn primary wide" href="#cert-${esc(r.cert)}">Сертификатаа харах</a>` : `<a class="btn primary wide" href="#">Үргэлжлүүлэх</a>`) :
      `<p>Давтах сэдэв: ${r.topics.length ? r.topics.map(esc).join(', ') : 'бүх хичээл'}.</p><p class="mute">24 цагийн дараа дахин өгөх боломжтой.</p><a class="btn wide" href="#">Хичээл рүү буцах</a>`}</div>`;
  }
});

/* ---------- Төлбөр ---------- */
async function buyView() {
  notice(''); V = null; $('#sub').textContent = 'Бүтэн курс авах';
  if (!token) { app.innerHTML = `<div class="card"><p>Эхлээд Google-ээр нэвтэрнэ үү.</p><div class="gsi" id="gsi"></div></div>`; mountSignIn($('#gsi')); return; }
  if (me && me.status === 'active') { app.innerHTML = `<div class="card"><h1>Таны эрх нээлттэй</h1><p>${day(me.until)} хүртэл.</p><a class="btn primary wide" href="#">Хичээл рүү</a></div>`; return; }
  app.innerHTML = '<p class="mute">Ачаалж байна…</p>';
  const r = await api('order');
  if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Алдаа гарлаа.')}</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
  const p = r.pay;
  app.innerHTML = `<div class="card"><h1>Бүтэн курс: ${money(p.amount)}</h1><p>Level 1-ийн 20 хичээл, 4 шалгалт, сертификат. Эрх 6 сар хүчинтэй.</p></div>
  <div class="card"><h2 style="margin-top:0">Шилжүүлэх данс</h2><div class="pay">
    <div><span>Банк</span><b>${esc(p.bank)}</b></div>
    <div><span>Данс</span><b>${esc(p.account)}</b><button type="button" data-copy="${esc(p.account)}">Хуулах</button></div>
    <div><span>Хүлээн авагч</span><b>${esc(p.accountName)}</b></div>
    <div><span>Дүн</span><b>${money(p.amount)}</b></div></div>
    <h2>Гүйлгээний утга</h2><p>Гүйлгээний утгад <b>зөвхөн энэ кодыг</b> бичнэ үү:</p><div class="row"><span class="code">${esc(r.code)}</span><button type="button" data-copy="${esc(r.code)}">Хуулах</button></div>
    <div class="note" style="margin-top:12px">Төлбөр баталгаажмагц эрх нээгдэж, танд имэйл очно. Энэ хуудсыг нээлттэй байлгавал өөрөө шинэчлэгдэнэ.${p.phone ? ` Асуулт байвал: <b>${esc(p.phone)}</b>` : ''}</div>
    <p class="mute" id="wait">Төлбөр хүлээж байна…</p></div>`;
  pollTimer = setInterval(async () => {
    const m = await api('me'); setMe(m);
    if (m.ok && m.status === 'active') { clearInterval(pollTimer); app.innerHTML = `<div class="card"><h1>Таны эрх нээгдлээ!</h1><p>${day(m.until)} хүртэл бүх хичээл нээлттэй.</p><a class="btn primary wide" href="#lesson-${Math.min(freeCount() + 1, totalCount())}">Үргэлжлүүлэх</a></div>`; }
  }, 30000);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-copy]'); if (!b) return;
  try { navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = 'Хуулагдлаа'; }, () => {}); } catch (err) {}
});

/* ---------- Сертификат ---------- */
async function certView(code) {
  notice(''); V = null; $('#sub').textContent = 'Сертификат';
  app.innerHTML = '<p class="mute">Шалгаж байна…</p>';
  let r = { ok: false, message: 'Сервер холбогдоогүй.' };
  if (C.API_URL) { try { r = await (await fetch(C.API_URL + '?cert=' + encodeURIComponent(code))).json(); } catch (e) { r = { ok: false, message: 'Интернэт холболтоо шалгана уу.' }; } }
  if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Олдсонгүй.')}</p></div>`; return; }
  app.innerHTML = `<div class="cert"><svg width="80" height="72" viewBox="0 0 120 110" aria-hidden="true"><rect x="4" y="4" width="112" height="84" rx="28" fill="#2563EB"/><path d="M30 84 L20 106 L54 84 Z" fill="#2563EB"/><text x="60" y="66" text-anchor="middle" font-family="Montserrat" font-size="56" font-weight="800" fill="#fff">0</text></svg>
    <p class="mute" style="margin-top:8px">Zero to Talk · Англи хэлний сургалт</p><h1>Сертификат</h1><p>Энэхүү сертификатыг</p><div class="nm">${esc(r.name)}</div>
    <p>${esc(r.level)} (A1-ийн суурь) хөтөлбөрийг ${esc(r.score)}%-ийн амжилттай дүүргэсэн тул олгов.</p><p class="mute">Огноо: ${esc(r.date)} · Дугаар: ${esc(r.cert)}</p></div>
    <div class="row noprint" style="margin-top:14px"><button type="button" id="pr" class="primary">Хэвлэх / PDF болгох</button><button type="button" data-copy="${esc(location.href)}">Холбоос хуулах</button></div>`;
  $('#pr').onclick = () => { try { window.print(); } catch (e) {} };
}

/* ---------- Эхлэл ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
renderWho();
route();
if (token) api('me').then(m => { if (m.ok) { setMe(m); if (!location.hash) homeView(); } });
}
