// Zero to Talk — сурагчийн вэб. Техникийн загвар: https://claude.ai/artifact/52rPoKSzYys4Bkp9pSygLA
{
const C = window.ZTT_CONFIG || {};
const $ = s => document.querySelector(s);
const app = $('#app'), bar = $('#bar'), nextBtn = $('#next'), backBtn = $('#back');
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const plain = t => String(t).replace(/\[([^\]]+)\]/g, '$1');
const slotted = t => esc(t).replace(/\[([^\]]+)\]/g, '<u class="slot" title="Өөрийнхөөрөө солиорой">$1</u>');
const pad = n => String(n).padStart(2, '0');
const money = n => Number(n || 0).toLocaleString('en-US').replace(/,/g, ' ') + '₮';   // «29 900₮» (site_fix M4)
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
let P = null;                                  // түвшний сорил
let RV = null;                                 // давтлагын төлөв
/* ---------- Давтлага (интервалтай давталт) ---------- */
const GAPS = [1, 3, 7, 14, 30];
const today = () => Math.floor((Date.now() + 8 * 3600e3) / 864e5);
let srs = store.get('srs', {});
const srsSave = () => store.set('srs', srs);
function srsAddWords(n, L) { let ch = 0; (L.vocab || []).forEach(([en, tr, mn]) => { const k = 'w|' + en; if (!srs[k]) { srs[k] = { t: 'w', en, tr, mn, n, lv: 0, due: today() + 1 }; ch = 1; } }); if (ch) srsSave(); }
function srsMiss(x, n) { if (!x || !x.q) return; srs['q|' + x.q + '|' + x.a] = { t: 'q', q: x.q, a: x.a, opts: x.opts, audio: x.audio || '', n, lv: 0, due: today() }; srsSave(); }
function srsWordMiss(en) { const w = srs['w|' + en]; if (w) { w.lv = 0; w.due = today(); srsSave(); } }
const srsDue = () => Object.entries(srs).filter(([, x]) => x.due <= today());
function streakInfo() { const s = store.get('streak', { last: 0, n: 0 }); return s.last >= today() - 1 ? s.n : 0; }

/* ---------- Сервер ---------- */
async function api(action, data) {
  if (!C.API_URL) return { ok: false, error: 'noapi', message: 'Сервер хараахан холбогдоогүй байна.' };
  try {
    const r = await fetch(C.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action, token }, data || {})) });
    const j = await r.json();
    if (j.error === 'auth') { signOut(true); }
    return j;
  } catch (e) { return { ok: false, error: 'net', message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; }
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
  if (expired) notice('Нэвтрэлтийн хугацаа дууссан. Дахин нэвтэрээрэй.');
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
  return n === 1;
}
function hwDone(n) { return !!(me && me.hw && me.hw[String(n)]); }
function hwNeed(n) { return me && me.hwNeeded ? me.hwNeeded.includes(n) : n <= 20; }
// Дараагийн хийх ажил: даалгавар дутуу бол даалгавар, үгүй бол дараагийн хичээл
function nextAction() {
  const n = nextLesson(), k = passed(n) ? n : n - 1;
  if (k >= 1 && token && passed(k) && hwNeed(k) && !hwDone(k)) return { href: '#hw-' + k, label: `Гэрийн даалгавар: ${k}-р хичээл` };
  const ex = EXAM_AFTER[k];
  if (ex && token && !((me && me.exams) || []).some(x => x.id === ex && x.passed)) return { href: '#exam-' + ex, label: ex === 'FINAL' ? 'Эцсийн шалгалт өгөх' : `${k / 5}-р бүлгийн шалгалт өгөх` };
  if (passed(n)) return { href: '#course-l1', label: 'Хичээлийн жагсаалт' };
  return { href: '#lesson-' + n, label: `${doneCount() ? 'Үргэлжлүүлэх' : 'Эхлэх'}: ${n}. ${lessonTitle(n)}` };
}

/* ---------- Дуу ---------- */
let voices = [], rate = 0.85;
try { const lv = () => { voices = speechSynthesis.getVoices(); }; lv(); speechSynthesis.onvoiceschanged = lv; } catch (e) {}
const spoken = t => /^([A-Z]\.\s*)+$/.test(t.trim()) ? t.match(/[A-Z]/g).map(x => ({ t: x + '.', spell: 1 })) : [{ t }];
let iosHint = false;
function say(t, opt) {
  opt = opt || {};
  if (!iosHint && /iPhone|iPad|iPod/.test(navigator.userAgent)) { iosHint = true; notice('Дуу гарахгүй байвал iPhone утасны зүүн хажуугийн дуугүй горимын товчийг унтрааж, дууг чангалаарай.'); }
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
const SITE = window.ZTT_SITE || { courses: [], faq: [], rules: [], why: [], steps: [], guide: [], install: [], mic: [], pay: [], placement: [], contact: {} };
const L1 = SITE.courses[0] || { titles: [], units: [] };
const tabs = $('#tabs');
function setTab(t) { if (!tabs) return; tabs.hidden = !t; tabs.querySelectorAll('a').forEach(a => { const on = a.dataset.tab === t; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
function route() {
  clearInterval(pollTimer); notice(''); bar.hidden = true; V = null; E = null; P = null; RV = null; HW = null; window.scrollTo(0, 0); $('#sub').textContent = 'Англиар ярьж эхэлцгээе';
  const h = location.hash.slice(1);
  let m;
  // «өмнөх хувилбар» мөр төлбөр, тусламж, түвшин тогтоох хэсэгт гарахгүй (site_fix M4)
  { const ob = $('#old-banner'); if (ob) ob.hidden = /^(buy|help|placement)/.test(h); }
  if ((m = h.match(/^lesson-(\d+)$/))) { setTab(null); return lessonView(Number(m[1])); }
  if ((m = h.match(/^exam-(U1|U2|U3|FINAL)$/))) { setTab(null); return examView(m[1]); }
  if ((m = h.match(/^cert-([A-Za-z0-9-]+)$/))) { setTab(null); return certView(m[1]); }
  if (h === 'buy') { setTab('courses'); return buyView(); }
  if (h === 'placement') { setTab(null); return placementView(); }
  if (h === 'courses') { setTab('courses'); return coursesView(); }
  if (h === 'course-l1') { setTab('courses'); return courseView(); }
  if (h === 'me') { setTab('me'); return meView(); }
  if (h === 'review') { setTab(null); return reviewView(); }
  if ((m = h.match(/^hw-(\d+)$/))) { setTab(null); return hwView(Number(m[1])); }
  if ((m = h.match(/^help(?:-(guide|pay|faq|rules|contact))?$/))) { setTab('help'); return helpView(m[1]); }
  setTab('home');
  return homeView();
}
window.addEventListener('hashchange', route);

/* ---------- Нүүр ---------- */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const stat = (n, t) => `<div class="stat"><b>${esc(n)}</b><span>${esc(t)}</span></div>`;
const lessonTitle = n => L1.titles && L1.titles[n - 1] ? L1.titles[n - 1] : n + '-р хичээл';

function lessonList() {
  const rows = [];
  for (let n = 1; n <= totalCount(); n++) {
    const u = (L1.units || []).find(x => x.from === n);
    if (u) rows.push(`<h3 class="unit">${esc(u.title)}</h3>`);
    const open = unlocked(n), done = passed(n), paid = n > freeCount();
    rows.push(`<a class="item ${done ? 'done' : ''} ${open ? '' : 'lock'}" href="#lesson-${n}"><span class="num">${n}</span><span class="t">${esc(lessonTitle(n))}</span><small>${done ? 'Тэнцсэн' : open ? (paid ? 'Нээлттэй' : 'Үнэгүй') : paid && !(me && me.status === 'active') ? 'Төлбөртэй' : 'Түгжээтэй'}</small></a>`);
    const ex = EXAM_AFTER[n];
    if (ex) {
      const e = me && (me.exams || []).find(x => x.id === ex);
      rows.push(`<a class="item exam ${e && e.passed ? 'done' : ''}" href="#exam-${ex}"><span class="num">${ex === 'FINAL' ? '★' : '✓'}</span><span class="t">${ex === 'FINAL' ? 'Эцсийн шалгалт' : (n / 5) + '-р бүлгийн шалгалт'}</span><small>${e && e.passed ? 'Тэнцсэн' : ''}</small></a>`);
    }
  }
  return `<div class="list">${rows.join('')}</div>`;
}
function nextLesson() { for (let n = 1; n <= totalCount(); n++) if (!passed(n)) return n; return totalCount(); }
function doneCount() { let k = 0; for (let n = 1; n <= totalCount(); n++) if (passed(n)) k++; return k; }

function homeView() {
  notice(!C.API_URL ? 'Туршилтын горим: сервер холбогдоогүй тул зөвхөн үнэгүй хичээлүүд ажиллана.' : inApp ? 'Фэйсбүүкийн доторх хөтөч дээр нэвтрэх, микрофон ажиллахгүй байж магадгүй. Баруун дээд буланд байрлах цэснээс хөтчөөр нээх сонголтыг дарж Chrome эсвэл Safari хөтчөөр нээгээрэй.' : '');
  const c = L1, started = token || Object.keys(local).length || store.get('started', false);
  const pl = store.get('placement', null);
  let top;
  if (started) {
    const n = nextLesson(), dc = doneCount(), st = me && me.status;
    top = `<div class="card"><h1>Сайн байна уу${me && me.name ? ', ' + esc(me.name.split(' ')[0]) : ''}!</h1>
      <p class="mute">Анхан шат · ${dc} / ${totalCount()} хичээл дууссан</p><div class="prog"><i style="width:${Math.round(dc / totalCount() * 100)}%"></i></div>
      <a class="btn primary wide" href="${nextAction().href}" style="margin-top:12px">${esc(nextAction().label)}</a>
      ${st === 'active' ? `<p class="mute" style="margin-top:10px">Эрх <b>${day(me.until)}</b> хүртэл нээлттэй.</p>` :
        me && me.pendingOrder ? `<div class="note" style="margin-top:12px">Таны захиалга <b>${esc(me.pendingOrder)}</b> төлбөр баталгаажихыг хүлээж байна. <a href="#buy">Дэлгэрэнгүй</a></div>` :
        st === 'expired' ? `<p style="margin-top:10px">Таны эрхийн хугацаа дууссан.</p><a class="btn wide" href="#buy">Эрхээ сунгах</a>` :
        `<p style="margin-top:12px">Эхний ${freeCount()} хичээл үнэгүй. Бүтэн сургалт: <b>${money(L1.price)}</b> · ${L1.lessons} хичээл, 4 шалгалт, батламж, ${L1.months} сар.</p><a class="btn wide" href="#buy">Бүтэн сургалт авах</a>`}
      ${me && me.cert ? `<p style="margin-top:10px"><a href="#cert-${esc(me.cert)}">Миний батламж</a></p>` : ''}</div>
      ${!token ? `<div class="card"><h2 style="margin-top:0">Ахицаа хадгалах</h2><p class="mute">Google бүртгэлээрээ нэвтэрвэл ахиц тань хадгалагдаж, өөр төхөөрөмжөөс үргэлжлүүлж болно.</p><div class="gsi" id="gsi"></div></div>` : ''}`;
  } else {
    top = `<div class="card hero"><div class="big0">0 → Talk</div><h1>Англиар ярьж эхэлцгээе</h1>
      <p>Англи хэлийг тэгээс нь, монгол хэлний тайлбартай, утсан дээрээ. Эхний хичээлээсээ л англиар ярьж эхэлнэ.</p>
      <a class="btn wide herobtn" href="#lesson-1">Тэгээс эхлэх · үнэгүй</a>
      <a class="btn wide ghost" href="#placement">Түвшингээ мэдэх · 10 минут</a></div>
      <div class="stats">${stat(c.lessons, 'хичээл')}${stat(c.hours, 'цаг')}${stat(c.weeks, 'долоо хоногт дуусна')}${stat(c.free, 'үнэгүй хичээл')}</div>
      <div class="card"><h2 style="margin-top:0">Сургалтын төгсгөлд та дараахыг хийж чаддаг болно</h2><ul class="ticks">${(c.outcomes || []).map(o => `<li>${esc(o)}</li>`).join('')}</ul><p class="mute">${esc(c.for || '')}</p></div>
      <div class="card"><h2 style="margin-top:0">Яагаад Zero to Talk гэж?</h2><div class="why">${SITE.why.map(([t, d]) => `<div><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('')}</div></div>
      <div class="card"><h2 style="margin-top:0">Хичээл хэрхэн явагдах вэ</h2><ol class="flow">${SITE.steps.map(([t, d]) => `<li><b>${esc(t)}</b> <span class="mute">${esc(d)}</span></li>`).join('')}</ol></div>
      <div class="card price"><h2 style="margin-top:0">Үнэ</h2><div class="pr"><div><b>Үнэгүй</b><span>1–${c.free}-р хичээл, түвшин тогтоох сорил</span></div><div class="main"><b>${money(c.price)}</b><span>Бүтэн сургалт · нэг удаа төлж ${c.months} сар үзнэ · ${c.lessons} хичээл, 4 шалгалт, батламж</span></div></div>
      <p class="mute" style="margin-top:10px">Нэг хичээл ≈ ${money(Math.round(c.price / c.lessons / 10) * 10)}. <a href="#help-rules">Дүрэм журам</a></p></div>
      <div class="card"><h2 style="margin-top:0">Дараа нь</h2><p>Эцсийн шалгалтад тэнцвэл дугаартай <b>батламж</b> авна. Дараагийн шат удахгүй нээгдэнэ.</p><a class="btn wide" href="#courses">Бүх сургалт үзэх</a></div>
      <div class="card"><h2 style="margin-top:0">Түгээмэл асуулт</h2>${faqList(SITE.faq.slice(0, 4))}<a class="btn wide" href="#help-faq">Бүх асуулт</a></div>
      <div class="card"><h2 style="margin-top:0">Нэвтрэх</h2><p class="mute">Өмнө нь эхэлсэн бол Google бүртгэлээрээ нэвтэрч ахицаа үргэлжлүүлээрэй.</p><div class="gsi" id="gsi"></div></div>`;
  }
  const plc = pl ? `<div class="card"><h2 style="margin-top:0">Түвшний сорилын дүн</h2><p>${esc(pl.title)}</p><a href="#placement">Дахин өгөх</a></div>` : '';
  const install = !standalone && (deferredInstall || isIOS) ? `<div class="card"><h2 style="margin-top:0">Утсандаа суулгах</h2>${deferredInstall ? '<button type="button" id="inst" class="wide">Нүүр дэлгэцэнд нэмэх</button>' : '<p class="mute">Safari хөтчийн «Хуваалцах» товч → «Нүүр дэлгэцэнд нэмэх».</p>'}</div>` : '';
  app.innerHTML = top + (started ? reviewCard() : '') + (started ? plc : '') + install;
  mountSignIn($('#gsi'));
  const ib = $('#inst'); if (ib) ib.onclick = async () => { deferredInstall.prompt(); deferredInstall = null; ib.remove(); };
}

/* ---------- Сургалт ---------- */
function coursesView() {
  $('#sub').textContent = 'Сургалт';
  app.innerHTML = `<div class="card"><h1>Сургалт</h1><p class="mute">Түвшингээ мэдэхгүй бол <a href="#placement">10 минутын үнэгүй сорил</a> өгөөд тохирох сургалтаа сонгоорой.</p></div>` +
    SITE.courses.map(c => `<${c.status === 'open' ? 'a href="#course-' + c.id + '"' : 'div'} class="card course ${c.status}"><span class="lv">${esc(c.level)}</span><h2>${esc(c.title)}</h2><p>${esc(c.for)}</p>
      ${c.status === 'open' ? `<p class="mute">${c.lessons} хичээл · ${c.hours} цаг · ${money(c.price)} · эхний ${c.free} хичээл үнэгүй</p><span class="btn primary wide">Дэлгэрэнгүй</span>` : `<span class="soon">Удахгүй</span> <a href="mailto:${esc(SITE.contact.email)}?subject=${encodeURIComponent('Мэдэгдэл: ' + c.title)}" style="margin-left:8px;font-size:14px">Нээгдэхэд мэдэгдэл авах</a>`}</${c.status === 'open' ? 'a' : 'div'}>`).join('');
}
function courseView() {
  const c = L1, active = me && me.status === 'active';
  $('#sub').textContent = c.level + ' · ' + c.title;
  app.innerHTML = `<div class="card"><span class="lv">${esc(c.level)}</span><h1>${esc(c.title)}</h1><p>${esc(c.for)}</p>
    <div class="stats in">${stat(c.lessons, 'хичээл')}${stat(c.hours, 'цаг')}${stat(c.months, 'сарын эрх')}</div>
    ${active ? `<p class="mute">Таны эрх ${day(me.until)} хүртэл нээлттэй.</p>` : `<a class="btn primary wide" href="#buy">Бүтэн сургалт авах · ${money(c.price)}</a><p class="mute" style="margin-top:8px">Эхний ${c.free} хичээлийг үнэгүй үзэж болно.</p>`}</div>
    <div class="card"><h2 style="margin-top:0">Хичээлүүд</h2>${lessonList()}</div>`;
}

/* ---------- Миний ахиц ---------- */
function meView() {
  $('#sub').textContent = 'Миний ахиц';
  const dc = doneCount(), pl = store.get('placement', null);
  const ex = me ? (me.exams || []) : [];
  app.innerHTML = `<div class="card"><h1>Миний ахиц</h1><p class="mute">Анхан шат · ${esc(L1.title)}</p>
    <div class="stats in">${stat(dc + '/' + totalCount(), 'хичээл')}${stat(ex.filter(x => x.passed).length + '/4', 'шалгалт')}${stat(dc * 12, 'шинэ үг')}</div>
    <div class="prog"><i style="width:${Math.round(dc / totalCount() * 100)}%"></i></div>
    <a class="btn primary wide" href="${nextAction().href}" style="margin-top:12px">${esc(nextAction().label)}</a></div>
    ${reportCard()}
    <div class="card"><h2 style="margin-top:0">Эрх</h2>${!token ? '<p class="mute">Нэвтрээгүй байна. Ахиц зөвхөн энэ төхөөрөмжид хадгалагдаж байна.</p><div class="gsi" id="gsi"></div>' :
      me && me.status === 'active' ? `<p>Бүтэн сургалт · <b>${day(me.until)}</b> хүртэл.</p>` : me && me.status === 'expired' ? '<p>Эрхийн хугацаа дууссан.</p><a class="btn primary wide" href="#buy">Сунгах</a>' : `<p>Үнэгүй эрх · эхний ${freeCount()} хичээл.</p><a class="btn primary wide" href="#buy">Бүтэн сургалт авах</a>`}
      ${me && me.cert ? `<p style="margin-top:10px"><a href="#cert-${esc(me.cert)}">Миний батламж</a></p>` : ''}</div>
    ${reviewCard()}
    <div class="card"><h2 style="margin-top:0">Түвшний сорил</h2>${pl ? `<p>${esc(pl.title)} <span class="mute">(${esc(pl.date)})</span></p>` : '<p class="mute">Өгөөгүй байна.</p>'}<a class="btn wide" href="#placement">${pl ? 'Дахин өгөх' : 'Сорил өгөх'}</a></div>
    ${token ? `<div class="card"><p class="mute">${esc(me && me.email || '')}</p><button type="button" id="out2" class="wide">Гарах</button></div>` : ''}`;
  mountSignIn($('#gsi'));
  const o = $('#out2'); if (o) o.onclick = () => signOut(false);
}

/* ---------- Тусламж ---------- */
const faqList = list => `<div class="faq">${list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${fmt(a)}</p></details>`).join('')}</div>`;
function helpView(sec) {
  const K = SITE.contact || {};
  const menu = [['guide', 'Хэрхэн суралцах'], ['pay', 'Төлбөр хийх'], ['faq', 'Түгээмэл асуулт'], ['rules', 'Дүрэм журам'], ['contact', 'Холбоо барих']];
  if (!sec) {
    $('#sub').textContent = 'Тусламж';
    app.innerHTML = `<div class="card"><h1>Тусламж</h1><div class="list">${menu.map(([k, t]) => `<a class="item" href="#help-${k}"><span class="t">${t}</span><small>›</small></a>`).join('')}<a class="item" href="privacy.html"><span class="t">Нууцлалын бодлого</span><small>›</small></a></div></div>`;
    return;
  }
  const title = menu.find(x => x[0] === sec)[1];
  $('#sub').textContent = 'Тусламж · ' + title;
  let body = '';
  if (sec === 'guide') body = `<h2>Хичээлийн 8 алхам</h2><ol class="flow">${SITE.steps.map(([t, d]) => `<li><b>${esc(t)}</b> <span class="mute">${esc(d)}</span></li>`).join('')}</ol>
    <h2>Зөвлөгөө</h2>${SITE.guide.map(([t, d]) => `<p><b>${esc(t)}.</b> ${esc(d)}</p>`).join('')}
    <h2>Утсандаа хэрэглүүр болгож суулгах</h2>${SITE.install.map(([t, d]) => `<p><b>${esc(t)}:</b> ${esc(d)}</p>`).join('')}
    <h2>Микрофон ажиллахгүй бол</h2><ol>${SITE.mic.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
  if (sec === 'pay') body = `<ol>${SITE.pay.map(t => `<li>${esc(t)}</li>`).join('')}</ol><a class="btn primary wide" href="#buy">Бүтэн сургалт авах</a>`;
  if (sec === 'faq') body = faqList(SITE.faq);
  if (sec === 'rules') body = SITE.rules.map(([t, d], i) => `<p><b>${i + 1}. ${esc(t)}.</b> ${esc(d)}</p>`).join('');
  if (sec === 'contact') body = `<div class="pay"><div><span>Цахим шуудан</span><b><a href="mailto:${esc(K.email)}">${esc(K.email)}</a></b></div>${K.phone ? `<div><span>Утас</span><b><a href="tel:${esc(K.phone)}">${esc(K.phone)}</a></b></div>` : ''}${K.facebook ? `<div><span>Фэйсбүүк</span><b><a href="${esc(K.facebook)}" target="_blank" rel="noopener">Хуудас</a></b></div>` : ''}</div><p class="mute" style="margin-top:10px">${esc(K.hours || '')}</p>`;
  app.innerHTML = `<div class="card"><a href="#help" class="mute">‹ Тусламж</a><h1 style="margin-top:6px">${title}</h1>${body}</div>`;
}

/* ---------- Түвшин тогтоох сорил ---------- */
function placementView() {
  $('#sub').textContent = 'Түвшин тогтоох сорил';
  P = { i: 0, ans: {}, qs: SITE.placement.map(q => Object.assign({}, q, { opts: shuffle(q.opts) })) };
  app.innerHTML = `<div class="card"><h1>Түвшингээ мэдэх</h1><p>${P.qs.length} асуулт, 10 минут орчим. Мэдэхгүй асуултад «Мэдэхгүй» гэж дараарай, таамаглах хэрэггүй. Дүнгээр тань тохирох сургалт, эхлэх цэгийг санал болгоно.</p><button type="button" class="primary wide" data-pa="go">Эхлэх</button></div>`;
}
function drawPlacement() {
  const q = P.qs[P.i];
  app.innerHTML = `<div class="steps" aria-hidden="true">${P.qs.map((_, k) => `<i class="${k < P.i ? 'done' : k === P.i ? 'now' : ''}"></i>`).join('')}</div>
    <div class="card"><p class="mute">${P.i + 1} / ${P.qs.length}</p>${q.audio ? `<button type="button" class="primary" data-act="say" data-t="${esc(q.audio)}">Сонсох</button>` : ''}
    <p class="q">${fmt(q.q)}</p><div class="opts">${q.opts.map(o => `<button type="button" data-pa="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}<button type="button" data-pa="pick" data-o="" class="mute">Мэдэхгүй</button></div></div>`;
}
function placementResult() {
  const sc = [0, 0, 0], all = [0, 0, 0];
  P.qs.forEach((q, k) => { all[q.b]++; if (P.ans[k] === q.a) sc[q.b]++; });
  let r;
  if (sc[0] < 4) r = { title: 'Анхан шат: тэгээс эхлэх нь танд хамгийн тохиромжтой.', text: 'Анхан шатыг 1-р хичээлээс эхлээрэй. Бүх зүйлийг монголоор, алхам алхмаар тайлбарлана.' };
  else if (sc[1] < 3) r = { title: 'Суурь мэдлэгтэй: зарим үг, өгүүлбэр мэддэг байна.', text: 'Анхан шат танд яг тохирно. Эхний хичээлүүд хурдан өнгөрч, сорилд амархан тэнцэнэ. Дараагийн бүлгүүдэд шинэ дүрэм, ярианы дадал эзэмшинэ.' };
  else if (sc[2] < 3) r = { title: 'A1 түвшинд ойрхон байна.', text: 'Та үндсэн дүрмийг мэддэг. Анхан шатны ярианы дасгалаар мэдлэгээ бататгаж, эцсийн шалгалтад тэнцээрэй.' };
  else r = { title: 'Таны түвшин Анхан шатнаас дээгүүр байна (A2 орчим).', text: 'Таны түвшинд тохирох сургалтууд (Аяллын, Ажлын англи хэл) удахгүй нээгдэнэ. Нээгдэхэд мэдэгдэл авах бол бидэнд цахим шуудангаар бичээрэй. Тэр болтол Анхан шатны ярианы дасгалаар яриагаа сайжруулж болно.', mail: 1 };
  const d = new Date();
  store.set('placement', { title: r.title, date: `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, sc });
  const bars = ['Анхан', 'A1', 'A2'].map((t, k) => `<div class="pbar"><span>${t}</span><div class="prog"><i style="width:${Math.round(sc[k] / all[k] * 100)}%"></i></div><b>${sc[k]}/${all[k]}</b></div>`).join('');
  app.innerHTML = `<div class="card"><h1>Таны дүн</h1>${bars}<h2>${esc(r.title)}</h2><p>${esc(r.text)}</p>${r.mail ? `<p><a href="mailto:${esc(SITE.contact.email)}?subject=${encodeURIComponent('Шинэ сургалт нээгдэхэд мэдэгдэх')}">${esc(SITE.contact.email)}</a></p>` : ''}
    <a class="btn primary wide" href="#lesson-${nextLesson()}">${doneCount() ? 'Хичээлээ үргэлжлүүлэх' : 'Анхан шатыг үнэгүй эхлэх'}</a>
    <a class="btn wide" href="#courses" style="margin-top:8px">Сургалт үзэх</a></div>`;
  P = null;
}
app.addEventListener('click', e => {
  const b = e.target.closest('button[data-pa]'); if (!b || !P) return;
  if (b.dataset.pa === 'go') { drawPlacement(); return; }
  P.ans[P.i] = b.dataset.o; P.i++; window.scrollTo(0, 0);
  if (P.i >= P.qs.length) placementResult(); else drawPlacement();
});

/* ---------- Хичээл ---------- */
const STEPS = ['Тайлбар', 'Дүрэм', 'Шинэ үг', 'Сонсох', 'Ярих', 'Бичих', 'Бататгах', 'Сорил'];

async function lessonView(n) {
  notice('');
  if (!unlocked(n)) {
    const paid = n > freeCount() && !(me && me.status === 'active');
    if (!token && !paid) { app.innerHTML = `<div class="card"><h1>${n}-р хичээл</h1><p>Хичээл бүрийн дараа гэрийн даалгавар хийж шалгуулна. Даалгавар, ахиц тань хадгалагдахын тулд Google бүртгэлээрээ нэвтэрээрэй. Үнэгүй.</p><div class="gsi" id="gsi2"></div></div>`; mountSignIn($('#gsi2')); return; }
    if (token && !paid && passed(n - 1) && hwNeed(n - 1) && !hwDone(n - 1)) { app.innerHTML = `<div class="card"><h1>${n}-р хичээл</h1><p>${n - 1}-р хичээлийн гэрийн даалгавраа илгээмэгц энэ хичээл нээгдэнэ. Хэдэн оноо авах нь хамаагүй, гол нь хийж, алдаагаа засуулах.</p><a class="btn primary wide" href="#hw-${n - 1}">Гэрийн даалгавар хийх</a></div>`; return; }
    app.innerHTML = `<div class="card"><h1>${n}-р хичээл</h1>${paid ? `<p>Энэ хичээл төлбөртэй хэсэгт багтана.</p>${token ? '<a class="btn primary wide" href="#buy">Бүтэн сургалт авах</a>' : '<p class="mute">Үргэлжлүүлэхийн тулд Google бүртгэлээрээ нэвтэрээрэй. Ахиц тань хадгалагдана.</p><div class="gsi" id="gsi2"></div>'}` : `<p>Өмнөх хичээлийн сорилд эсвэл бүлгийн шалгалтад тэнцсэний дараа нээгдэнэ.</p><a class="btn wide" href="#course-l1">Хичээлийн жагсаалт</a>`}</div>`;
    mountSignIn($('#gsi2'));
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
  if (L && !L.talk) { try { if (!TALK) { const r = await fetch('lessons/talk.json'); if (r.ok) TALK = await r.json(); } } catch (e) {} if (TALK && TALK[n]) L.talk = TALK[n]; }
  if (!L) { app.innerHTML = `<div class="card"><h1>${n}-р хичээл</h1><p>Энэ хичээл удахгүй нэмэгдэнэ.</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
  store.set('started', true);
  V = { n, L, t0: Date.now(), ms: 0, step: 0, ans: {}, vals: {}, flip: {}, card: 0, orders: {}, game: null, quiz: null, vq: shuffle(L.vocab.map((_, i) => i)).slice(0, 3) };
  $('#sub').textContent = `Анхан шат · ${n}. ${L.title}`;
  bar.hidden = false;
  drawLesson();
}

function mcq(id, q, opts, right, reveal) {
  const a = V.ans[id];
  return `<p class="q">${fmt(q)}</p><div class="opts">${opts.map(o => {
    const cls = a == null ? '' : reveal ? (o === right ? 'right' : a === o ? 'wrong' : '') : (a === o ? 'sel' : '');
    return `<button type="button" data-act="pick" data-id="${esc(id)}" data-o="${esc(o)}" data-r="${esc(right)}" data-rev="${reveal ? 1 : ''}" class="${cls}">${cls === 'right' ? '✓ ' : cls === 'wrong' ? '✗ ' : ''}${esc(o)}</button>`;
  }).join('')}</div>`;
}

function sayRows(list, k) {
  return list.map((s, i) => `<div class="say"><span>${slotted(s.replace(/\b([A-Z])\. (?=[A-Z]\.)/g, '$1-'))}</span><div class="row"><button type="button" data-act="say" data-t="${esc(plain(s))}">Сонсох</button><button type="button" data-act="mic" data-i="${k}${i}" data-t="${esc(s)}">Ярих</button></div><div id="res${k}${i}" class="tag" style="width:100%"></div></div>`).join('');
}

const S = {
  0: L => `${token && V.n > 1 && hwDone(V.n - 1) ? `<div class="note">Өмнөх хичээлийн гэрийн даалгавар: ${me.hw[String(V.n - 1)].status === 'checked' ? `<b>${me.hw[String(V.n - 1)].score}</b> оноо.` : 'шалгагдаж байна.'} <a href="#hw-${V.n - 1}">Засвар, тайлбарыг харах</a></div>` : ''}<div class="card"><h1>${esc(L.title)}</h1>${L.why ? `<p>${fmt(L.why)}</p>` : ''}<p>${fmt(L.goal)}</p><p class="mute">${esc(L.minutes)} минут орчим · чихэвч байвал сайн</p></div>
    ${L.warmup ? `<div class="card"><h2 style="margin-top:0">${esc(L.warmup.title || 'Эхлээд хэлээд үзье')}</h2><p class="mute">${fmt(L.warmup.intro || '')}</p>${sayRows(L.warmup.lines, 'w')}</div>` : ''}
    <div class="card"><h2 style="margin-top:0">${L.video && L.video.youtube ? 'Тайлбар видео' : 'Товч тайлбар'}</h2>${L.video && L.video.youtube ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(L.video.youtube)}?rel=0" title="Тайлбар видео" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ''}
    ${L.video && L.video.summary ? `<p style="margin-top:12px">${fmt(L.video.summary)}</p>` : ''}</div>`,
  1: L => { const R = L.rule; return `<div class="card"><h1>${esc(R.title)}</h1>${R.intro ? `<p class="mute">${fmt(R.intro)}</p>` : ''}
    ${R.letters ? `<div class="letters">${R.letters.map(([l, nm]) => `<button type="button" class="${(R.vowels || '').includes(l) ? 'v' : ''}" data-act="say" data-t="${esc(l)}." aria-label="${esc(l)}, ${esc(nm)}"><span class="L">${esc(l)} ${esc(l.toLowerCase())}</span><span class="N">${esc(nm)}</span></button>`).join('')}</div>` : ''}
    ${R.table ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>${R.table.head.map(h => `<th style="text-align:start;padding:6px;border-bottom:1px solid var(--line)">${esc(h)}</th>`).join('')}</tr></thead><tbody>${R.table.rows.map(r => `<tr>${r.map(c => `<td style="padding:6px;border-bottom:1px solid var(--line)">${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</div>
    <div class="card">${(R.tips || []).length ? `<h2 style="margin-top:0">Анхаарах зүйл</h2>${R.tips.map((t, i) => `<p>${i + 1}. ${fmt(t)}</p>`).join('')}` : ''}
    <h2>Хурдан шалгалт</h2>${(R.check || []).map((c, i) => mcq('r' + i, c.q, c.opts, c.a, true)).join('')}</div>`; },
  2: L => { const w = L.vocab[V.card]; return `<div class="card"><h1>Шинэ үг</h1><p class="mute">Карт дээр дарвал утга нь гарна. ${V.card + 1} / ${L.vocab.length}</p>
    <button type="button" class="flip" data-act="flip">${V.flip[V.card] ? `${esc(w[2])}<small>${esc(w[0])}</small>` : `${esc(w[0])}<small>${esc(w[1])}</small>`}</button>
    <div class="row" style="margin-top:10px"><button type="button" data-act="say" data-t="${esc(w[0])}">Сонсох</button><button type="button" data-act="card" data-d="-1">Өмнөх</button><button type="button" data-act="card" data-d="1">Дараах үг</button></div></div>
    <div class="card"><h2 style="margin-top:0">Үг таах</h2>${V.vq.map(i => { const others = shuffle(L.vocab.filter((_, k) => k !== i)).slice(0, 2).map(x => x[0]); return mcq('w' + i, `«${L.vocab[i][2]}» англиар аль нь вэ?`, V['wo' + i] || (V['wo' + i] = shuffle([L.vocab[i][0], ...others])), L.vocab[i][0], true); }).join('')}</div>`; },
  3: L => { const Q = L.listening.questions, done = Q.every((_, i) => V.ans['l' + i] != null); return `<div class="card"><h1>Сонсох</h1><p>${esc(L.listening.title)}. Хэдэн ч удаа сонсож болно.</p>
    <div class="row"><button type="button" class="primary" data-act="dialog">Яриаг сонсох</button><button type="button" data-act="rate">${rate > 0.7 ? 'Удаан хурд' : 'Энгийн хурд'}</button></div>
    ${done ? `<h2>Яриа</h2>${L.listening.lines.map(([s, t]) => `<div class="line"><b>${s === 'W' ? 'Woman' : s === 'M' ? 'Man' : esc(s)}:</b> ${esc(t.join(' ').replace(/\b([A-Z])\. (?=[A-Z]\.)/g, '$1-'))}</div>`).join('')}` : '<p class="mute" style="margin-top:10px">Бүх асуултад хариулсны дараа яриаг текстээр харуулна.</p>'}</div>
    <div class="card">${Q.map((q, i) => mcq('l' + i, q.q, q.opts, q.a, true)).join('')}</div>`; },
  4: L => `<div class="card"><h1>Дагаж ярих</h1><p>Сонсоод, «Ярих» дарж давтана. Систем таньсан үгийг ногоон, таниагүйг улаанаар тэмдэглэнэ.</p>
    ${L.shadow.some(x => /\[/.test(x)) ? '<p class="mute">Доогуур зураастай үгийг өөрийнхөөрөө (нэр, хот, мэргэжил) сольж хэлээрэй.</p>' : ''}${sayRows(L.shadow, 's')}</div>
    ${talkCard(L)}
    ${rolePlay(L)}
    ${inApp ? '<div class="note">Фэйсбүүкийн доторх хөтөч микрофон дэмжихгүй байж магадгүй. Chrome эсвэл Safari хөтчөөр нээгээрэй.</div>' : ''}`,
  5: L => { const W = L.writing; return `<div class="card"><h1>Бичих</h1>
    ${W.dictation && W.dictation.length ? `<h2>А. Сонсоод үгийг бич</h2>${W.dictation.map((w, i) => `<div class="row" style="margin:8px 0"><button type="button" data-act="say" data-t="${esc(W.spell ? w.toUpperCase().replace(/[^A-Z]/g, '').split('').join('. ') + '.' : w)}">Сонсох ${i + 1}</button><input type="text" data-chk="${esc(w)}" data-k="d${i}" value="${esc(V.vals['d' + i])}" aria-label="Үг ${i + 1}" autocomplete="off" autocapitalize="off" style="flex:1"></div>`).join('')}` : ''}
    ${W.missing && W.missing.length ? `<h2>Б. Алгассан үсэг, үгийг нөх</h2>${W.missing.map(([t, a], i) => `<div class="row" style="margin:8px 0"><span style="font-weight:700;font-size:20px;flex:1">${esc(t)}</span><input type="text" data-chk="${esc(a)}" data-k="f${i}" value="${esc(V.vals['f' + i])}" style="width:${a.length > 2 ? 140 : 64}px" aria-label="Нөх ${i + 1}" autocomplete="off" autocapitalize="off"></div>`).join('')}` : ''}
    ${(W.order || []).length ? `<h2>В. Үгийн дарааллыг зөв болго</h2><p class="mute">Үг дээр дарж дарааллаар нь байрлуул.</p>${W.order.map((o, k) => { const cur = V.orders[k] || []; return `<div class="built">${cur.map((j, p) => `<button type="button" data-act="unchip" data-k="${k}" data-j="${p}">${esc(o.words[j])}</button>`).join('')}</div><div class="chips">${o.words.map((w, j) => cur.includes(j) ? '' : `<button type="button" data-act="chip" data-k="${k}" data-w="${j}">${esc(w)}</button>`).join('')}</div><div id="ord${k}" class="tag"></div>`; }).join('')}` : ''}
    <div class="row" style="margin-top:12px"><button type="button" class="primary" data-act="check">Шалгах</button></div><div id="wres" class="tag" style="margin-top:8px"></div></div>`; },
  6: L => { const G = L.game || { type: 'letters', pool: 'AEIOU' };
    const pool = G.type === 'letters' ? G.pool.split('') : L.vocab.map(v => v[0]);
    if (!V.game) V.game = { n: 0, score: 0 };
    const g = V.game;
    if (!g.target || g.done) { g.target = pool[Math.floor(Math.random() * pool.length)]; g.set = shuffle([g.target, ...shuffle(pool.filter(x => x !== g.target)).slice(0, G.type === 'letters' ? 5 : 3)]); g.done = false; }
    const spk = G.type === 'letters' ? g.target + '.' : g.target;
    return `<div class="card"><h1>${G.type === 'letters' ? 'Хөөсний тоглоом' : 'Сонсоод ол'}</h1><p>${G.type === 'letters' ? 'Үсгийн нэрийг' : 'Үгийг'} сонсоод зөвийг нь дар. Тойрог ${Math.min(g.n + 1, 9)} / 9 · оноо ${g.score}</p>
    ${g.n >= 9 ? `<div class="big">${g.score} / 9</div><p style="text-align:center">${g.score >= 7 ? 'Маш сайн!' : 'Дахин тоглоод үзээрэй.'}</p><div class="row" style="justify-content:center"><button type="button" data-act="regame">Дахин тоглох</button></div>` :
    `<div class="row" style="justify-content:center"><button type="button" class="primary" data-act="say" data-t="${esc(spk)}">Сонсох</button></div><div class="bubbles"${G.type === 'letters' ? '' : ' style="grid-template-columns:repeat(2,minmax(0,1fr))"'}>${g.set.map(x => `<button type="button" data-act="pop" data-l="${esc(x)}"${G.type === 'letters' ? '' : ' style="aspect-ratio:auto;border-radius:16px;min-height:64px;font-size:18px"'}>${esc(x)}</button>`).join('')}</div><div id="gres" class="tag" style="text-align:center"></div>`}</div>`; },
  7: L => { const Q = L.quiz, sc = V.quiz;
    return `<div class="card"><h1>Хичээлийн сорил</h1><p class="mute">${Q.length} асуулт · ${Math.ceil(Q.length * PASS)}-г зөв хариулбал дараагийн хичээл нээгдэнэ.</p>
    ${Q.map((q, i) => (q.audio ? `<button type="button" data-act="say" data-t="${esc(q.audio)}" style="margin-top:8px">Сонсох</button>` : '') + mcq('q' + i, (i + 1) + '. ' + q.q, q.opts, q.a, sc != null)).join('')}
    ${sc == null ? `<button type="button" class="primary wide" data-act="score">Дүнгээ харах</button>` : `<div class="big" style="margin-top:14px">${sc} / ${Q.length}</div>${quizResult(sc / Q.length)}`}</div>
    ${L.ai ? `<div class="card"><h2 style="margin-top:0">Хиймэл оюунтай дасгал (заавал биш)</h2><p class="mute">ChatGPT хэрэглүүрийн дуут горимд хуулж тавина.</p><pre id="ai">${esc(L.ai)}</pre><button type="button" data-act="copy">Хуулах</button> <span id="cp" class="tag okc"></span></div>` : ''}`; }
};

function quizResult(p) {
  const n = V.n;
  if (p < PASS) return `<p style="text-align:center">Бараг боллоо. Алдсан хэсгээ давтаад дахин өгөөрэй.</p><div class="row" style="justify-content:center"><button type="button" data-act="requiz">Дахин өгөх</button></div>`;
  const ex = EXAM_AFTER[n];
  const hwc = !hwNeed(n) ? '' : `<div class="card mission" style="margin-top:12px"><b>Гэрийн даалгавар</b><p>Богино сорил, бичих, ярих гэсэн 3 хэсэгтэй, 15 минут орчим. Илгээмэгц хиймэл оюун шалгаж, алдааг тань засаж өгнө. ${EXAM_AFTER[n] ? `Даалгавраа илгээсний дараа ${EXAM_AFTER[n] === 'FINAL' ? 'эцсийн' : 'бүлгийн'} шалгалт өгнө.` : 'Даалгавраа илгээсний дараа дараагийн хичээл нээгдэнэ.'}</p>
    ${token ? `<a class="btn primary wide" href="#hw-${n}">${hwDone(n) ? 'Даалгаврын үнэлгээ харах' : 'Гэрийн даалгавар хийх'}</a>` : '<p>Даалгавраа шалгуулахын тулд Google бүртгэлээрээ нэвтэрээрэй. Үнэгүй.</p><div class="gsi" id="gsi3"></div>'}</div>`;
  let nextLink = '';
  if (ex) nextLink = `<a class="btn primary wide" href="#exam-${ex}">${ex === 'FINAL' ? 'Эцсийн шалгалт өгөх' : 'Бүлгийн шалгалт өгөх'}</a>`;
  else if (n >= freeCount() && !(me && me.status === 'active')) nextLink = `<div class="card price" style="margin-top:12px"><h2 style="margin-top:0">Бүтэн сургалтаар үргэлжлүүлэх</h2><div class="pr"><div class="main"><b>${money(L1.price)}</b><span>${L1.lessons} хичээл, 4 шалгалт, батламж · нэг удаа төлж ${L1.months} сар үзнэ</span></div></div>
    ${token ? '<a class="btn primary wide" href="#buy">Бүтэн сургалт авах</a>' : '<p>Эхлээд Google бүртгэлээрээ нэвтэрээрэй. Ахиц тань хадгалагдана.</p><div class="gsi" id="gsi3"></div>'}</div>`;
  else if (!token) nextLink = `<a class="btn primary wide" href="#lesson-${n + 1}">${n + 1}-р хичээл рүү</a><p class="mute" style="margin-top:12px;text-align:center">Ахицаа хадгалахын тулд Google бүртгэлээрээ нэвтэрч болно.</p><div class="gsi" id="gsi3"></div>`;
  else nextLink = `<a class="btn primary wide" href="#lesson-${n + 1}">${n + 1}-р хичээл рүү</a>`;
  const L = V.L, k = Object.keys(V.spoke || {}).length;
  const bits = [`<b>${L.vocab.length}</b> шинэ үг сурч`]; if (k) bits.push(`<b>${k}</b> өгүүлбэр чангаар хэлж`);
  const card = `<div class="win"><b>Баяр хүргэе! Та тэнцлээ.</b><p>Өнөөдөр та ${bits.join(', ')}, ${L.can ? esc(L.can) : 'хичээлээ амжилттай дуусгалаа'}.</p>
    ${k ? '' : '<p class="mute">Та «Ярих» хэсэгт чангаар ярьж үзээгүй байна. Буцаж ороод заавал туршаарай: ярьж байж л ярьж сурна.</p>'}
    <button type="button" data-act="share">Найздаа хуваалцах</button></div>`;
  const mission = (L.mission ? `<div class="mission"><b>Өнөөдрийн даалгавар</b><p>${fmt(L.mission)}</p></div>` : '') + `<div class="note" style="margin-top:12px">Энэ хичээлийн ${L.vocab.length} үг болон алдсан асуултууд тань <b>давтлагад</b> нэмэгдлээ. Маргаашнаас эхлэн нүүр хуудасны «Өнөөдрийн давтлага» хэсгээр өдөр бүр 5 минут давтаарай. Үг бүр 1, 3, 7, 14, 30 хоногийн дараа дахин гарч ирж, ой тойнд тань бат суух болно.</div>`;
  const teaser = L.next ? `<p class="mute" style="margin-top:12px">${fmt(L.next)}</p>` : '';
  return card + hwc + mission + teaser + (hwDone(n) || !hwNeed(n) ? nextLink : '');
}

let TALK = null;
const CONTR = [[/\bi'm\b/g, 'i am'], [/\b(it|he|she|that|what|there|where)'s\b/g, '$1 is'], [/\b(you|we|they)'re\b/g, '$1 are'], [/\b(is|are|do|does|was|were)n't\b/g, '$1 not'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bi'd\b/g, 'i would'], [/\bi've\b/g, 'i have'], [/\b([a-z]+)'s (\w+ing)\b/g, '$1 is $2']];
function norm(t) { t = ' ' + String(t).toLowerCase().replace(/[’`]/g, "'") + ' '; CONTR.forEach(([re, r]) => { t = t.replace(re, r); }); return ' ' + t.replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
function talkOk(item, heard) { const h = norm(heard); return (item.need || []).every(g => g.some(p => h.includes(' ' + norm(p).trim() + ' '))); }
function talkCard(L) {
  if (!L.talk || !L.talk.length) return '';
  const T = V.talk || (V.talk = {});
  return `<div class="card"><h2 style="margin-top:0">Ярилцлага: асуултад өөрөө хариул</h2><p class="mute">Асуултыг сонсоод «Хариулах» дарж өөрийнхөөрөө ярина. Бэлэн өгүүлбэр уншихгүй. Өөрийн нэр, хот, ажлаа хэлээрэй.</p>
    ${L.talk.map((it, i) => { const r = T[i]; return `<div class="say"><span><b>${esc(it.q)}</b><br><small class="mute">${esc(it.mn)}</small></span><div class="row"><button type="button" data-act="say" data-t="${esc(it.q)}">Асуулт</button><button type="button" class="primary" data-act="talk" data-i="${i}">Хариулах</button></div>
      <div id="tk${i}" class="tag" style="width:100%">${r ? (r.ok ? `<span class="okc">Сайн байна! Та: «${esc(r.h)}»</span>` : `<span class="badc">Та: «${esc(r.h)}». Дахин оролдоорой.</span><br><span class="mute">Жишээ: ${esc(it.ex)}</span>`) : ''}</div></div>`; }).join('')}
    ${Object.values(T).filter(r => r.ok).length === L.talk.length ? '<div class="win" style="margin-top:12px"><b>Гайхалтай!</b><p>Та бүх асуултад англиар ярьж хариуллаа.</p></div>' : ''}</div>`;
}
/* ---------- Яриа таних (бүх хэсэгт нэг) ---------- */
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
function noSrMsg() {
  if (iOS && navigator.standalone) return 'Нүүр дэлгэцийн дүрснээс нээсэн үед iPhone яриа танихгүй. Safari хөтчөөр цахим хуудсаа нээгээрэй.';
  if (iOS && /CriOS|FxiOS|GSA|EdgiOS|FBAN|FBAV|Instagram/.test(navigator.userAgent)) return 'iPhone дээр яриа таних зөвхөн Safari хөтөч дээр ажиллана. Safari хөтчөөр нээгээрэй.';
  return 'Энэ хөтөч яриа танихыг дэмжихгүй байна. Chrome эсвэл Safari ашиглаарай.';
}
function srErrMsg(e) {
  if (e === 'not-allowed' || e === 'service-not-allowed') return iOS ? 'Микрофон эсвэл яриа таних зөвшөөрөлгүй байна. Settings → General → Keyboard → «Enable Dictation» гэснийг асааж, Settings → Safari → Microphone → Allow болгоорой.' : 'Микрофоны зөвшөөрөл өгөөрэй.';
  if (e === 'no-speech') return 'Юу ч сонсогдсонгүй. Товчийг дараад шууд, чанга яриарай.';
  if (e === 'audio-capture') return 'Микрофон олдсонгүй. Өөр хэрэглүүр микрофон ашиглаж байгаа эсэхийг шалгаарай.';
  if (e === 'network') return 'Интернэт холболтоо шалгаарай.';
  if (e === 'aborted') return 'Зогсоосон. Дахин оролдоорой.';
  return 'Сонсож чадсангүй (' + e + '). Дахин оролдоорой.';
}
// done(alts) — сонссон хувилбаруудыг өгнө; fail(msg) — алдааны мессеж
function hear(out, done, fail) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const bad = m => { if (fail) fail(m); else out.innerHTML = `<span class="badc">${esc(m)}</span>`; };
  if (!SR) { bad(noSrMsg()); return; }
  try { speechSynthesis.cancel(); } catch (e) {}
  let alts = [], fin = false, err = '', tm = null;
  const finish = () => { if (fin) return; fin = true; clearTimeout(tm); if (alts.length && alts[0]) done(alts); else bad(err ? srErrMsg(err) : 'Юу ч сонсогдсонгүй. Дахин оролдоорой.'); };
  try {
    const r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 3; r.interimResults = true; r.continuous = false;
    r.onresult = ev => { const res = ev.results[ev.results.length - 1]; alts = Array.from(res).map(x => x.transcript.trim()).filter(Boolean); if (res.isFinal) { try { r.stop(); } catch (e) {} finish(); } };
    r.onerror = ev => { err = ev.error || 'error'; if (!alts.length) finish(); };
    r.onend = () => finish();
    r.start(); out.innerHTML = '<span class="mute">Сонсож байна… одоо яриарай.</span>'; out.className = 'tag';
    tm = setTimeout(() => { try { r.stop(); } catch (e) {} setTimeout(finish, 800); }, 9000);
  } catch (e) { bad('Микрофонд хандах боломжгүй байна. ' + noSrMsg()); }
}
function talkListen(b) {
  const i = b.dataset.i, it = V.L.talk[i], out = $('#tk' + i);
  hear(out, alts => {
    if (!V) return;
    const ok = alts.some(h => talkOk(it, h)), h = (ok ? alts.find(x => talkOk(it, x)) : alts[0]) || '';
    (V.spoke = V.spoke || {})['t' + i] = 1; (V.talk = V.talk || {})[i] = { ok, h };
    redraw();
  });
}
const WHO = { W: 'Эмэгтэй', M: 'Эрэгтэй' }, WHOS = { W: 'Эмэгтэйн', M: 'Эрэгтэйн' };
function rolePlay(L) {
  const lines = L.listening.lines, rp = V.rp, who = [...new Set(lines.map(l => l[0]))];
  const head = `<h2 style="margin-top:0">Харилцан яриа</h2>`;
  if (!rp) return `<div class="card">${head}<p>«${esc(L.listening.title)}» яриан дээр нэг хүний дүрд тоглоорой. Нөгөө хүний үгийг утас хэлнэ. Таны ээлж ирэхэд өгүүлбэр гарч ирнэ. «Ярих» дараад чангаар хэлээрэй.</p>
    <div class="row">${who.map(r => `<button type="button" class="primary" data-act="rp" data-r="${esc(r)}">${esc(WHOS[r] || r)} дүр</button>`).join('')}</div></div>`;
  const end = rp.i >= lines.length;
  const rows = lines.slice(0, rp.i + 1).map(([s, t], j) => {
    const txt = t.join(' '), mine = s === rp.role;
    if (!mine) return `<div class="line"><b>${esc(WHO[s] || s)}:</b> ${esc(txt)}</div>`;
    return `<div class="say rp"><span><b>Та:</b> ${esc(txt)}</span><div class="row"><button type="button" data-act="say" data-t="${esc(txt)}">Сонсох</button><button type="button" data-act="mic" data-i="r${j}" data-t="${esc(txt)}">Ярих</button></div><div id="resr${j}" class="tag" style="width:100%"></div></div>`;
  }).join('');
  const cur = lines[rp.i], myTurn = cur && cur[0] === rp.role;
  const foot = end ? `<div class="win" style="margin-top:12px"><b>Яриа дууслаа!</b><p>Та ${esc(WHOS[rp.role] || rp.role)} дүрд бүтэн яриа хийлээ.</p><div class="row">${who.filter(r => r !== rp.role).map(r => `<button type="button" data-act="rp" data-r="${esc(r)}">${esc(WHOS[r] || r)} дүрд тоглох</button>`).join('')}<button type="button" data-act="rp" data-r="${esc(rp.role)}">Дахин тоглох</button></div></div>`
    : myTurn ? `<button type="button" class="primary wide" data-act="rpn" style="margin-top:12px">Үргэлжлүүлэх</button>` : `<p class="mute" style="margin-top:12px">Сонсож байна…</p>`;
  return `<div class="card">${head}${rows}${foot}</div>`;
}
function rpGo() {
  if (!V || !V.rp || V.step !== 4) return;
  redraw();
  const l = V.L.listening.lines[V.rp.i];
  if (!l || l[0] === V.rp.role) return;
  const tok = V.rp.tok;
  say(l[1], { rate: l[2], pitch: l[0] === 'W' ? 1.2 : 0.8, end: () => setTimeout(() => { if (!V || !V.rp || V.rp.tok !== tok || V.step !== 4) return; V.rp.i++; rpGo(); }, 300) });
}

function missOf(id) {
  const L = V.L, i = Number(id.slice(1)), t = id[0];
  if (t === 'r') return srsMiss((L.rule.check || [])[i], V.n);
  if (t === 'l') return srsMiss(L.listening.questions[i], V.n);
  if (t === 'w') { srsAddWords(V.n, L); return srsWordMiss(L.vocab[i][0]); }
}

function drawLesson() {
  const y = window.scrollY;
  app.innerHTML = `<div class="steps" aria-hidden="true">${STEPS.map((s, i) => `<i class="${i < V.step ? 'done' : i === V.step ? 'now' : ''}"></i>`).join('')}</div>` + S[V.step](V.L);
  backBtn.disabled = V.step === 0;
  nextBtn.textContent = V.step === 7 ? 'Хичээлийн жагсаалт' : 'Дараах: ' + STEPS[V.step + 1];
  return y;
}
function redraw() { if (!V || location.hash !== '#lesson-' + V.n) return; const y = window.scrollY; drawLesson(); window.scrollTo(0, y); }
nextBtn.onclick = () => { if (!V) return; V.rp = null; if (V.step === 7) { location.hash = 'course-l1'; return; } V.step++; drawLesson(); window.scrollTo(0, 0); };
backBtn.onclick = () => { if (V && V.step > 0) { V.rp = null; V.step--; drawLesson(); window.scrollTo(0, 0); } };

function playDialog(i) {
  const lines = V.L.listening.lines;
  if (i >= lines.length) return;
  const [s, t, r] = lines[i];
  say(t, { rate: r, pitch: s === 'W' ? 1.2 : 0.8, end: () => setTimeout(() => playDialog(i + 1), 350) });
}

async function saveQuiz(score) {
  const n = V.n;
  const minutes = Math.round(((V.ms || 0) + (document.hidden ? 0 : Date.now() - (V.t0 || Date.now()))) / 60000);
  if (token) { const m = await api('progress', { n, step: 'quiz', score, minutes }); setMe(m); }
  else if (n <= freeCount()) { if ((local[n] || 0) < score) { local[n] = score; store.set('local', local); } }
}

app.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.k; if (k && V) V.vals[k] = e.target.value; });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.act; if (!a) return;
  if (a === 'say') return say(b.dataset.t);
  if (!V) return;
  if (a === 'pick') { const id = b.dataset.id; if (b.dataset.rev && V.ans[id] != null) return; V.ans[id] = b.dataset.o; if (b.dataset.rev && b.dataset.o !== b.dataset.r) missOf(id); return redraw(); }
  if (a === 'flip') { V.flip[V.card] = !V.flip[V.card]; return redraw(); }
  if (a === 'card') { V.card = (V.card + Number(b.dataset.d) + V.L.vocab.length) % V.L.vocab.length; return redraw(); }
  if (a === 'dialog') return playDialog(0);
  if (a === 'rate') { rate = rate > 0.7 ? 0.6 : 0.85; return redraw(); }
  if (a === 'mic') return listen(b);
  if (a === 'talk') return talkListen(b);
  if (a === 'rp') { V.rp = { role: b.dataset.r, i: 0, tok: Date.now() }; return rpGo(); }
  if (a === 'rpn') { if (V.rp) { V.rp.i++; rpGo(); } return; }
  if (a === 'chip') { const k = b.dataset.k; (V.orders[k] = V.orders[k] || []).push(Number(b.dataset.w)); return redraw(); }
  if (a === 'unchip') { V.orders[b.dataset.k].splice(Number(b.dataset.j), 1); return redraw(); }
  if (a === 'check') {
    let ok = 0, all = 0;
    app.querySelectorAll('input[data-chk]').forEach(i => { all++; const good = i.value.trim().toLowerCase() === i.dataset.chk.toLowerCase(); i.style.borderColor = good ? 'var(--ok)' : 'var(--bad)'; if (good) ok++; });
    (V.L.writing.order || []).forEach((o, k) => { all++; const cl = s => String(s).replace(/[.,?!]/g, '').replace(/\s+/g, ' ').trim(); const got = cl((V.orders[k] || []).map(j => o.words[j]).join(' ')); const good = [o.answer, ...(o.alt || [])].some(x => cl(x) === got); if (good) ok++; const shown = /[.?!]$/.test(o.answer) ? o.answer : o.answer + (/^(what|where|who|whose|how|when|why|which|is|are|am|do|does|did|can|was|were)\b/i.test(o.answer) ? '?' : '.'); const el = $('#ord' + k); el.textContent = good ? 'Зөв: ' + shown : 'Дахин оролдоорой.'; el.className = 'tag ' + (good ? 'okc' : 'badc'); });
    $('#wres').textContent = `${ok} / ${all} зөв`; return;
  }
  if (a === 'pop') { const g = V.game; if (g.done) return; g.done = true; const good = b.dataset.l === g.target; if (good) g.score++; g.n++; const r = $('#gres'); r.textContent = good ? 'Зөв!' : 'Буруу. Зөв нь ' + g.target; r.className = 'tag ' + (good ? 'okc' : 'badc'); setTimeout(redraw, 900); return; }
  if (a === 'regame') { V.game = null; return redraw(); }
  if (a === 'score') {
    const Q = V.L.quiz; if (Q.some((_, i) => V.ans['q' + i] == null)) { notice('Бүх асуултад хариулаарай.'); return; }
    notice(''); V.quiz = Q.filter((q, i) => V.ans['q' + i] === q.a).length; Q.forEach((q, i) => { if (V.ans['q' + i] !== q.a) srsMiss(q, V.n); }); if (V.quiz / Q.length >= PASS) srsAddWords(V.n, V.L); redraw();
    mountSignIn($('#gsi3'));
    if (V.quiz / Q.length >= PASS) saveQuiz(V.quiz / Q.length).then(() => { if (V && V.step === 7) { redraw(); mountSignIn($('#gsi3')); } });
    return;
  }
  if (a === 'requiz') { V.L.quiz.forEach((_, i) => delete V.ans['q' + i]); V.quiz = null; V.L.quiz.forEach(q => { q.opts = shuffle(q.opts); }); return redraw(); }
  if (a === 'share') {
    const txt = `Би Zero to Talk дээр англи хэлний ${V.n}-р хичээлээ дуусгалаа! Та ч гэсэн үнэгүй эхлээрэй:`, url = location.origin + location.pathname;
    if (navigator.share) { navigator.share({ title: 'Zero to Talk', text: txt, url }).catch(() => {}); }
    else { try { navigator.clipboard.writeText(txt + ' ' + url).then(() => { b.textContent = 'Холбоос хуулагдлаа'; }); } catch (err) {} }
    return;
  }
  if (a === 'copy') { const cp = $('#cp'); try { navigator.clipboard.writeText($('#ai').textContent).then(() => { cp.textContent = 'Хуулагдлаа'; }, () => { cp.textContent = 'Текстийг гараар сонгож хуулаарай'; }); } catch (err) { cp.textContent = 'Текстийг гараар сонгож хуулаарай'; } }
});

function listen(b) {
  const out = $('#res' + b.dataset.i);
  hear(out, raw => {
      if (V) (V.spoke = V.spoke || {})[b.dataset.i] = 1;
      const alts = raw.map(x => x.toLowerCase());
      const need = b.dataset.t.replace(/\[[^\]]*\]/g, ' ').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
      const spelled = need.every(w => w.length === 1);
      if (spelled) {
        const joined = need.join(''), ok = alts.some(h => h.replace(/[^a-z]/g, '').includes(joined));
        out.innerHTML = `<span class="${ok ? 'okc' : 'badc'}">${ok ? 'Зөв!' : 'Дахин оролдоорой: ' + esc(need.join('-').toUpperCase())}</span>`;
      } else {
        const heard = alts.join(' ');
        out.innerHTML = need.map(w => `<span class="${heard.includes(w) ? 'okc' : 'badc'}">${esc(w)}</span>`).join(' ');
      }
  });
}

/* ---------- Шалгалт ---------- */
async function examView(id) {
  notice(''); V = null; $('#sub').textContent = 'Анхан шат · Шалгалт';
  if (!token) { app.innerHTML = `<div class="card"><p>Шалгалт өгөхийн тулд нэвтэрээрэй.</p><a class="btn wide" href="#">Нүүр хуудас</a></div>`; return; }
  app.innerHTML = '<p class="mute">Шалгалт ачаалж байна…</p>';
  const r = await api('exam', { id });
  if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Шалгалт нээх боломжгүй байна.')}</p>${r.error === 'paid' ? '<a class="btn primary wide" href="#buy">Бүтэн сургалт авах</a>' : '<a class="btn wide" href="#">Буцах</a>'}</div>`; return; }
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
    if (Object.keys(E.ans).length < E.data.questions.length && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Хариулаагүй асуулт байна. Тэгсэн ч илгээх үү?'; return; }
    b.disabled = true; b.textContent = 'Шалгаж байна…';
    const r = await api('submitExam', { id: E.id, answers: E.ans });
    if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Алдаа гарлаа.')}</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
    setMe(r.me); const id = E.id; E = null; window.scrollTo(0, 0);
    app.innerHTML = `<div class="card"><h1>${r.pass ? 'Баяр хүргэе!' : 'Энэ удаад тэнцсэнгүй'}</h1><div class="big">${r.right} / ${r.total}</div>
      ${r.pass ? (r.cert ? `<p style="text-align:center">Та Анхан шатыг амжилттай дүүргэлээ.</p><a class="btn primary wide" href="#cert-${esc(r.cert)}">Батламжаа харах</a>` : `<a class="btn primary wide" href="#">Үргэлжлүүлэх</a>`) :
      `<p>Давтах сэдэв: ${r.topics.length ? r.topics.map(esc).join(', ') : 'бүх хичээл'}.</p><p class="mute">24 цагийн дараа дахин өгөх боломжтой.</p><a class="btn wide" href="#course-l1">Хичээл рүү буцах</a>`}</div>`;
  }
});

/* ---------- Төлбөр ---------- */
async function buyView() {
  notice(''); V = null; $('#sub').textContent = 'Анхан шат';
  // Төлбөрийн хэсэг нээгдэх хүртэл (config.js L2_PAY_LIVE) шинэ захиалга авахгүй. Эрхээ сунгах, хүлээгдэж буй захиалга хэвээр (engine_hooks §22)
  if ((window.ZTT_CONFIG || {}).L2_PAY_LIVE !== true && !(me && (me.status === 'expired' || me.pendingOrder))) { app.innerHTML = '<div class="card"><h1>Төлбөрийн хэсэг удахгүй нээгдэнэ</h1><p>Төлбөрийн хэсэг удахгүй нээгдэнэ. Нээгдэхэд нь танд мэдэгдэх бол цахим шуудангийн хаягаа үлдээгээрэй.</p><a class="btn primary wide" href="place.html?lvl=1">Төлбөр нээгдэхэд надад мэдэгдэх</a><a class="btn wide" href="lesson2.html#u0_0">Туршилтын хичээл үзэх</a><a class="btn wide" href="place.html">Түвшингээ мэдэх</a></div>'; return; }
  if (!token) { app.innerHTML = `<div class="card"><p>Эхлээд Google бүртгэлээрээ нэвтэрээрэй.</p><div class="gsi" id="gsi"></div></div>`; mountSignIn($('#gsi')); return; }
  if (me && me.status === 'active') { app.innerHTML = `<div class="card"><h1>Таны эрх нээлттэй</h1><p>${day(me.until)} хүртэл.</p><a class="btn primary wide" href="lesson2.html">Хичээл рүү</a></div>`; return; }
  app.innerHTML = '<p class="mute">Ачаалж байна…</p>';
  const r = await api('order');
  if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Алдаа гарлаа.')}</p><a class="btn wide" href="#">Буцах</a></div>`; return; }
  const p = r.pay;
  app.innerHTML = `<div class="card"><h1>Анхан шат: ${money(p.amount)}</h1><p>Анхан шатны бүх хичээл багтана. Нэг удаа төлнө. Эрх 6 сарын турш хүчинтэй.</p><p class="note" id="buy-refund">Бид төлсөн төлбөрийг буцааж олгодоггүй. Тиймээс эхлээд туршилтын хичээлийг үзэж, түвшин тогтоох сорил өгөөд шийдээрэй.</p></div>
  <div class="card"><h2 style="margin-top:0">Шилжүүлэх данс</h2><div class="pay">
    <div><span>Банк</span><b>${esc(p.bank)}</b></div>
    <div><span>Данс</span><b>${esc(p.account)}</b><button type="button" data-copy="${esc(p.account)}">Хуулах</button></div>
    <div><span>Хүлээн авагч</span><b>${esc(p.accountName)}</b></div>
    <div><span>Дүн</span><b>${money(p.amount)}</b></div></div>
    <h2>Гүйлгээний утга</h2><p>Гүйлгээний утгад <b>зөвхөн энэ кодыг</b> бичээрэй:</p><div class="row"><span class="code">${esc(r.code)}</span><button type="button" data-copy="${esc(r.code)}">Хуулах</button></div>
    <div class="note" style="margin-top:12px">Бид төлбөрийг 24 цагийн дотор шалгаж баталгаажуулна. Баталгаажмагц Анхан шатны бүх хичээл 6 сарын хугацаатай нээгдэж, танд цахим шуудангаар мэдэгдэнэ. Энэ хуудсыг нээлттэй байлгавал өөрөө шинэчлэгдэнэ.${p.phone ? ` Асуулт байвал: <b>${esc(p.phone)}</b>` : ''}</div><p class="note" id="buy-member" style="margin-top:12px">Сургалт авсан бол гишүүнчлэл насан туршдаа үнэгүй.</p><p class="note" id="buy-gift" style="margin-top:12px">Анхан шатны сургалт авсан бол «Сорил дадлага» хэсгийн Анхан шатны эхний 4 бүтэн сорилыг үнэгүй хийнэ. Сорил бүр дүрэм, үгийн сан, унших, сонсох, бичих, ярих хэсэгтэй. «Сорил дадлага» нээгдмэгц хийж болно. Эхнийхийг нь сургалтаа төлснөөс хойш 6 сарын дотор эхлүүлээрэй.</p>
    <p class="mute" id="wait">Төлбөр хүлээж байна…</p></div>`;
  pollTimer = setInterval(async () => {
    const m = await api('me'); setMe(m);
    if (m.ok && m.status === 'active') { clearInterval(pollTimer); app.innerHTML = `<div class="card"><h1>Таны эрх нээгдлээ!</h1><p>${day(m.until)} хүртэл бүх хичээл нээлттэй.</p><a class="btn primary wide" href="lesson2.html">Хичээлээ үргэлжлүүлэх</a></div>`; }
  }, 30000);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-copy]'); if (!b) return;
  try { navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = 'Хуулагдлаа'; }, () => {}); } catch (err) {}
});

/* ---------- Батламж ---------- */
async function certView(code) {
  notice(''); V = null; $('#sub').textContent = 'Батламж';
  app.innerHTML = '<p class="mute">Шалгаж байна…</p>';
  let r = { ok: false, message: 'Сервер холбогдоогүй.' };
  if (C.API_URL) { try { r = await (await fetch(C.API_URL + '?cert=' + encodeURIComponent(code))).json(); } catch (e) { r = { ok: false, message: 'Интернэт холболтоо шалгаарай.' }; } }
  if (!r.ok) { app.innerHTML = `<div class="card"><p>${esc(r.message || 'Олдсонгүй.')}</p></div>`; return; }
  app.innerHTML = `<div class="cert"><svg width="80" height="72" viewBox="0 0 120 110" aria-hidden="true"><rect x="4" y="4" width="112" height="84" rx="28" fill="#2563EB"/><path d="M30 84 L20 106 L54 84 Z" fill="#2563EB"/><text x="60" y="66" text-anchor="middle" font-family="Montserrat" font-size="56" font-weight="800" fill="#fff">0</text></svg>
    <p class="mute" style="margin-top:8px">Zero to Talk · Англи хэлний сургалт</p><h1>Батламж</h1><p>Энэхүү батламжийг</p><div class="nm">${esc(r.name)}</div>
    <p>${esc(r.level)} (A1 түвшний суурь) хөтөлбөрийг ${r.grade ? `<b>${esc(r.grade)}</b> зэрэгтэй, ` : ''}${esc(r.score)} онооны амжилттай дүүргэсэн тул олгов.</p><p class="mute">Огноо: ${esc(r.date)} · Дугаар: ${esc(r.cert)}</p><p class="mute" style="font-size:12px">Энэ нь сургалтыг амжилттай дүүргэснийг баталсан баримт бөгөөд боловсролын албан ёсны гэрчилгээ биш.</p></div>
    <div class="row noprint" style="margin-top:14px"><button type="button" id="pr" class="primary">Хэвлэх / PDF болгох</button><button type="button" data-copy="${esc(location.href)}">Холбоос хуулах</button></div>`;
  $('#pr').onclick = () => { try { window.print(); } catch (e) {} };
}

/* ---------- Эхлэл ---------- */
/* ---------- Давтлагын хуудас ---------- */
function reviewCard() {
  const all = Object.keys(srs).length; if (!all) return '';
  const due = srsDue().length, st = streakInfo(), doneToday = store.get('streak', {}).last === today();
  return `<div class="card"><h2 style="margin-top:0">Өнөөдрийн давтлага</h2>
    <p>${due ? `<b>${due}</b> зүйл давтах ээлжтэй байна. 5 минут.` : doneToday ? 'Өнөөдрийн давтлагаа хийчихлээ. Маргааш шинэ ээлж ирнэ.' : 'Өнөөдөр давтах ээлжтэй зүйл алга.'}</p>
    <p class="mute">${st ? `<b>${st}</b> өдөр дараалан давтаж байна. Тасалдуулахгүй байгаарай!` : 'Өдөр бүр давтаж, дараалсан өдрийн тоогоо өсгөөрэй.'} · Нийт ${all} үг, асуулт хадгалагдсан.</p>
    <a class="btn ${due ? 'primary' : ''} wide" href="#review">${due ? 'Давтлага эхлэх' : 'Чөлөөт давтлага'}</a></div>`;
}
async function reviewView() {
  $('#sub').textContent = 'Давтлага';
  let due = srsDue().map(([k, x]) => ({ k, ...x }));
  const free = !due.length;
  if (free) due = shuffle(Object.entries(srs).map(([k, x]) => ({ k, ...x }))).slice(0, 10);
  if (!due.length) { app.innerHTML = `<div class="card"><h1>Давтлага</h1><p>Хичээл дуусгахад тухайн хичээлийн үгс, алдсан асуултууд энд хадгалагдана.</p><a class="btn primary wide" href="#lesson-${nextLesson()}">Хичээл үзэх</a></div>`; return; }
  const q = shuffle(due.filter(x => x.t === 'q')).slice(0, 8), w = shuffle(due.filter(x => x.t === 'w')).slice(0, 12);
  let items = shuffle([...q, ...w]);
  try { if (!TALK) { const r = await fetch('lessons/talk.json'); if (r.ok) TALK = await r.json(); } } catch (e) {}
  const ns = [...new Set(Object.values(srs).map(x => x.n))].filter(n => TALK && TALK[n]);
  if (ns.length) shuffle(ns.flatMap(n => TALK[n])).slice(0, 2).forEach(t => items.push({ t: 't', ...t }));
  const pool = Object.values(srs).filter(x => x.t === 'w');
  RV = { items, i: 0, ok: 0, a: null, free, pool };
  drawReview();
}
function drawReview() {
  const R = RV, it = R.items[R.i];
  if (!it) {
    const s = store.get('streak', { last: 0, n: 0 });
    if (s.last !== today()) { s.n = s.last === today() - 1 ? s.n + 1 : 1; s.last = today(); store.set('streak', s); }
    if (token && !R.pinged) { R.pinged = 1; api('act', { kind: 'review' }); }
    app.innerHTML = `<div class="card"><div class="win"><b>Давтлага дууслаа!</b><p>${R.items.length} даалгавраас ${R.ok}-г зөв хийлээ. <b>${s.n}</b> өдөр дараалан давтаж байна.</p></div>
      <p class="mute" style="margin-top:12px">Алдсан зүйлс тань маргааш дахин гарч ирнэ. Зөв хийсэн нь улам удаан хугацааны дараа давтагдана.</p>
      <a class="btn primary wide" href="${nextAction().href}">${esc(nextAction().label)}</a><a class="btn wide" href="#" style="margin-top:8px">Нүүр хуудас</a></div>`;
    return;
  }
  const head = `<div class="steps" aria-hidden="true">${R.items.map((_, i) => `<i class="${i < R.i ? 'done' : i === R.i ? 'now' : ''}"></i>`).join('')}</div><p class="mute">${R.free ? 'Чөлөөт давтлага' : 'Өнөөдрийн давтлага'} · ${R.i + 1} / ${R.items.length}</p>`;
  let body = '';
  if (it.t === 't') {
    const r = R.talk;
    body = `<h2>Ярьж хариул</h2><p class="q"><b>${esc(it.q)}</b><br><small class="mute">${esc(it.mn)}</small></p><div class="row"><button type="button" data-act="say" data-t="${esc(it.q)}">Асуулт</button><button type="button" class="primary" data-ra="talk">Хариулах</button></div>
      <div id="rvt" class="tag" style="width:100%">${r ? (r.ok ? `<span class="okc">Сайн байна! Та: «${esc(r.h)}»</span>` : `<span class="badc">Та: «${esc(r.h)}»</span><br><span class="mute">Жишээ: ${esc(it.ex)}</span>`) : ''}</div>
      <button type="button" class="wide" data-ra="next" style="margin-top:12px">${r ? 'Дараах' : 'Алгасах'}</button>`;
  } else {
    const isW = it.t === 'w', right = isW ? it.en : it.a;
    if (!R.opts) R.opts = isW ? shuffle([it.en, ...shuffle([...new Set(R.pool.map(x => x.en).concat(['hello', 'thank you', 'goodbye']))].filter(x => x !== it.en)).slice(0, 2)]) : shuffle(it.opts);
    const a = R.a;
    body = `${isW ? `<h2>«${esc(it.mn)}» англиар аль нь вэ?</h2>` : `${it.audio ? `<button type="button" data-act="say" data-t="${esc(it.audio)}">Сонсох</button>` : ''}<p class="q">${fmt(it.q)}</p><p class="mute">${it.n}-р хичээлд алдсан асуулт</p>`}
      <div class="opts">${R.opts.map(o => { const cls = a == null ? '' : o === right ? 'right' : a === o ? 'wrong' : ''; return `<button type="button" data-ra="pick" data-o="${esc(o)}" class="${cls}">${cls === 'right' ? '✓ ' : cls === 'wrong' ? '✗ ' : ''}${esc(o)}</button>`; }).join('')}</div>
      ${a != null ? `${isW ? `<div class="row" style="margin-top:10px"><button type="button" data-act="say" data-t="${esc(it.en)}">Сонсох: ${esc(it.en)}</button><span class="mute">${esc(it.tr)}</span></div>` : ''}<button type="button" class="primary wide" data-ra="next" style="margin-top:12px">Дараах</button>` : ''}`;
  }
  app.innerHTML = `<div class="card">${head}${body}</div>`;
}
app.addEventListener('click', e => {
  const b = e.target.closest('button[data-ra]'); if (!b || !RV) return;
  const R = RV, it = R.items[R.i], a = b.dataset.ra;
  if (a === 'pick' && R.a == null) {
    R.a = b.dataset.o; const right = it.t === 'w' ? it.en : it.a, ok = R.a === right, x = srs[it.k];
    if (ok) R.ok++;
    if (x) { if (ok) { x.lv = Math.min(x.lv + 1, GAPS.length - 1); x.due = today() + GAPS[x.lv]; if (x.t === 'q' && x.lv >= 2) delete srs[it.k]; } else { x.lv = 0; x.due = today() + 1; } srsSave(); }
    return drawReview();
  }
  if (a === 'next') { R.i++; R.a = null; R.opts = null; R.talk = null; window.scrollTo(0, 0); return drawReview(); }
  if (a === 'talk') {
    const out = $('#rvt');
    hear(out, alts => { if (RV !== R) return; const ok = alts.some(h => talkOk(it, h)); if (ok && !(R.talk && R.talk.ok)) R.ok++; R.talk = { ok, h: (ok ? alts.find(h => talkOk(it, h)) : alts[0]) || '' }; drawReview(); });
  }
});

document.addEventListener('visibilitychange', () => { if (!V) return; if (document.hidden) { V.ms = (V.ms || 0) + Date.now() - (V.t0 || Date.now()); } else V.t0 = Date.now(); });

/* ---------- Гэрийн даалгавар ---------- */
let HW = null, HWD = null;
async function hwView(n) {
  $('#sub').textContent = `Гэрийн даалгавар · ${n}-р хичээл`;
  if (!token) { app.innerHTML = `<div class="card"><h1>Гэрийн даалгавар</h1><p>Даалгавраа шалгуулж, оноо, ахицаа хадгалахын тулд Google бүртгэлээрээ нэвтэрээрэй. Үнэгүй.</p><div class="gsi" id="gsi"></div></div>`; mountSignIn($('#gsi')); return; }
  if (!passed(n)) { app.innerHTML = `<div class="card"><h1>Гэрийн даалгавар</h1><p>Эхлээд ${n}-р хичээлээ үзэж, сорилд нь тэнцээрэй.</p><a class="btn primary wide" href="#lesson-${n}">${n}-р хичээл</a></div>`; return; }
  app.innerHTML = '<p class="mute">Даалгавар ачаалж байна…</p>';
  try { if (!HWD) { const r = await fetch('lessons/homework.json'); if (r.ok) HWD = await r.json(); } } catch (e) {}
  const d = HWD && HWD[n];
  if (!d) { app.innerHTML = `<div class="card"><h1>Гэрийн даалгавар</h1><p>Энэ хичээлийн даалгавар удахгүй нэмэгдэнэ.</p><a class="btn primary wide" href="${nextAction().href}">${esc(nextAction().label)}</a></div>`; return; }
  const prev = await api('homework', { n, get: 1 });
  if (location.hash !== '#hw-' + n) return;
  const at = prev.ok ? prev.attempts : [];
  HW = { n, d, quiz: {}, text: at.length && !d.fill ? at[at.length - 1].text : '', fill: [], extra: '', speak: ['', '', ''], method: 'voice', pasted: false, attempts: at, edit: !at.length, sending: false };
  drawHw();
}
function hwResult(x) {
  if (x.status !== 'checked') return `<div class="note">Таны даалгаврыг хүлээн авлаа. Хиймэл оюун одоогоор завгүй байгаа тул 15 минутын дотор шалгаад энд гаргана. Энэ хооронд дараагийн хичээлээ үзэж болно.</div>`;
  const rb = String(x.rubric || '').split('/');
  return `<div class="win"><b>${x.score} / 100</b><p>${esc(x.praise || 'Сайн ажиллалаа!')}</p></div>
    <p class="mute">Сорил: ${x.quiz}% · Даалгавар биелүүлсэн: ${rb[0] || 0}/4 · Дүрэм: ${rb[1] || 0}/4 · Ойлгомж: ${rb[2] || 0}/4</p>
    ${x.suspect ? '<div class="note">Энэ бичвэр анхан шатнаас хэт ахисан хэллэгтэй байна. Өөрийнхөөрөө, сурсан үгээрээ бичвэл илүү хурдан ахина.</div>' : ''}
    ${x.corrections.length ? `<h2>Засвар</h2>${x.corrections.map(c => `<div class="line"><span class="badc" style="text-decoration:line-through">${esc(c.wrong)}</span> → <b class="okc">${esc(c.right)}</b><br><small>${esc(c.why)}</small></div>`).join('')}` : '<p class="okc">Алдаа олдсонгүй!</p>'}
    ${x.corrected ? `<h2>Засварласан бичвэр</h2><div class="line">${esc(x.corrected)}</div><button type="button" data-act="say" data-t="${esc(x.corrected)}">Сонсох</button>` : ''}
    ${x.tip ? `<div class="mission" style="margin-top:12px"><b>Зөвлөгөө</b><p>${esc(x.tip)}</p></div>` : ''}`;
}
function drawHw() {
  const H = HW, d = H.d, at = H.attempts;
  if (!H.edit && at.length) {
    const best = at.slice().sort((a, b) => (b.score || 0) - (a.score || 0))[0], last = at[at.length - 1];
    const na = nextAction();
    app.innerHTML = `<div class="card"><h1>Гэрийн даалгавар · ${H.n}-р хичээл</h1><p class="mute">${at.length} удаа илгээсэн${at.length > 1 ? ', хамгийн өндөр оноо тооцогдоно' : ''}.</p>${hwResult(last)}
      ${at.length < 2 && last.status === 'checked' ? `<button type="button" class="wide" data-ha="redo" style="margin-top:12px">Засварлаад дахин илгээх (1 удаа)</button><p class="mute">Засвараа хараад дахин бичвэл илүү сайн тогтоно. Хамгийн өндөр оноо тань тооцогдоно.</p>` : ''}
      <a class="btn primary wide" href="${na.href}" style="margin-top:12px">${esc(na.label)}</a></div>
      ${H.done ? `<div class="card"><h2 style="margin-top:0">Сорилын хариу</h2>${d.quiz.map((q, i) => `<p class="q">${i + 1}. ${fmt(q.q)}<br>${H.quiz[i] === q.a ? `<span class="okc">✓ ${esc(q.a)}</span>` : `<span class="badc">✗ ${esc(H.quiz[i] || '—')}</span> → <b>${esc(q.a)}</b>`}</p>`).join('')}</div>` : ''}`;
    return;
  }
  const sent = H.text.split(/[.!?]+/).filter(x => x.trim().split(/\s+/).length >= 2).length, fc = hwFillCount(H);
  app.innerHTML = `<div class="card"><h1>Гэрийн даалгавар · ${H.n}-р хичээл</h1><p class="mute">3 хэсэгтэй, 15 минут орчим. Илгээмэгц хиймэл оюун шалгаж, алдааг тань засна. Хэдэн оноо авах нь хамаагүй, гол нь өөрөө хийх.</p></div>
    <div class="card"><h2 style="margin-top:0">А. Богино сорил</h2>${d.quiz.map((q, i) => `<p class="q">${i + 1}. ${fmt(q.q)}</p><div class="opts">${q.opts.map(o => `<button type="button" data-ha="q" data-i="${i}" data-o="${esc(o)}" class="${H.quiz[i] === o ? 'sel' : ''}">${esc(o)}</button>`).join('')}</div>`).join('')}</div>
    <div class="card"><h2 style="margin-top:0">Б. Бичих</h2><p>${fmt(d.task)}</p>
      ${d.fill ? `<p class="mute">Хоосон нүд бүрийг өөрийн мэдээллээр англиар нөхнө. Бүтэн өгүүлбэр өөрөө бүрдэнэ.</p>${hwFillHtml(H)}
      <p class="mute" style="margin-top:12px">Хүсвэл өөрөөсөө нэмж бичээрэй (заавал биш):</p>
      <textarea id="hwt" rows="2" style="width:100%;font-size:17px" placeholder="Жишээ нь: I have two children." autocapitalize="sentences">${esc(H.extra)}</textarea>
      <p class="mute" id="hwc">${fc[0]} / ${fc[1]} нүд нөхсөн</p></div>` : `<p class="mute">Дор хаяж ${d.min} өгүүлбэр. Өөрийн жинхэнэ мэдээллээр, сурсан үгээрээ бичээрэй.</p>
      <textarea id="hwt" rows="6" style="width:100%;margin-top:8px;font-size:17px" placeholder="Энд англиар бичнэ үү" autocapitalize="sentences">${esc(H.text)}</textarea>
      <p class="mute" id="hwc">${sent} / ${d.min} өгүүлбэр</p></div>`}
    <div class="card"><h2 style="margin-top:0">В. Ярих</h2><p class="mute">${H.method === 'voice' ? 'Асуултыг сонсоод «Ярих» дарж англиар хариулна.' : 'Хариултаа англиар бичээрэй.'}</p>
      ${d.speak.map((q, i) => `<div class="say"><span><b>${esc(q)}</b></span><div class="row"><button type="button" data-act="say" data-t="${esc(q)}">Асуулт</button>${H.method === 'voice' ? `<button type="button" class="primary" data-ha="mic" data-i="${i}">Ярих</button>` : ''}</div>
        ${H.method === 'voice' ? `<div id="hs${i}" class="tag" style="width:100%">${H.speak[i] ? `<span class="okc">Та: «${esc(H.speak[i])}»</span>` : ''}</div>` : `<input type="text" data-hs="${i}" value="${esc(H.speak[i])}" style="width:100%" autocomplete="off">`}</div>`).join('')}
      <button type="button" class="wide" data-ha="method" style="margin-top:8px">${H.method === 'voice' ? 'Микрофон ажиллахгүй бол: бичиж хариулах' : 'Яриагаар хариулах'}</button></div>
    <div class="card"><button type="button" class="primary wide" data-ha="send" ${H.sending ? 'disabled' : ''}>${H.sending ? 'Шалгаж байна… 10 секунд орчим' : 'Даалгавраа шалгуулах'}</button><p class="mute" id="hwmsg"></p></div>`;
  const ta = $('#hwt');
  ta.addEventListener('input', () => { if (d.fill) { H.extra = ta.value; H.text = hwCompose(H); return; } H.text = ta.value; const k = H.text.split(/[.!?]+/).filter(x => x.trim().split(/\s+/).length >= 2).length; $('#hwc').textContent = `${k} / ${d.min} өгүүлбэр`; });
  ta.addEventListener('paste', () => { H.pasted = true; });
}
app.addEventListener('input', e => { const i = e.target.dataset && e.target.dataset.hs; if (i != null && HW) HW.speak[i] = e.target.value; hwFillInput(e); });
app.addEventListener('change', hwFillInput);
// Эхний хичээлүүдийн загвартай даалгавар: нүд бүрийг нөхөөд бүтэн бичвэр бүрдүүлнэ
function hwSegs(H, f) { let k = 0; return H.d.fill.map(line => line.map(sg => typeof sg === 'string' ? f(sg, null) : f(sg, k++))); }
function hwFillCount(H) { if (!H.d.fill) return [0, 0]; let all = 0, ok = 0; hwSegs(H, (sg, k) => { if (k != null) { all++; if (String(H.fill[k] || '').trim()) ok++; } }); return [ok, all]; }
function hwCompose(H) { return [...hwSegs(H, (sg, k) => k == null ? sg : String(H.fill[k] || '').trim()).map(l => l.join('')), String(H.extra || '').trim()].filter(Boolean).join(' '); }
function hwFillHtml(H) {
  return hwSegs(H, (sg, k) => {
    if (k == null) return esc(sg);
    if (sg.o) return `<select data-hf="${k}" style="font-size:17px;padding:4px"><option value="">…</option>${sg.o.map(x => `<option${H.fill[k] === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
    return `<input type="text" data-hf="${k}" value="${esc(H.fill[k] || '')}" placeholder="${esc(sg.p)}" size="${Math.max(8, Math.min(22, sg.p.length))}" style="width:auto;max-width:100%;font-size:17px;padding:4px 8px;margin:2px 0" autocomplete="off" autocapitalize="off" spellcheck="false">`;
  }).map(l => `<div class="line" style="margin:6px 0;line-height:2.4">${l.join('')}</div>`).join('');
}
function hwFillInput(e) {
  const k = e.target.dataset && e.target.dataset.hf; if (k == null || !HW || !HW.d.fill) return;
  HW.fill[k] = e.target.value; HW.text = hwCompose(HW);
  const c = hwFillCount(HW), el = $('#hwc'); if (el) el.textContent = `${c[0]} / ${c[1]} нүд нөхсөн`;
}
app.addEventListener('click', async e => {
  const b = e.target.closest('button[data-ha]'); if (!b || !HW) return;
  const H = HW, a = b.dataset.ha, y = window.scrollY;
  if (a === 'q') { H.quiz[b.dataset.i] = b.dataset.o; drawHw(); window.scrollTo(0, y); return; }
  if (a === 'method') { H.method = H.method === 'voice' ? 'typed' : 'voice'; H.speak = ['', '', '']; drawHw(); window.scrollTo(0, y); return; }
  if (a === 'redo') { H.edit = true; H.quiz = {}; if (H.d.fill) H.text = hwCompose(H); H.speak = ['', '', '']; H.pasted = false; H.done = false; drawHw(); window.scrollTo(0, 0); return; }
  if (a === 'mic') {
    const i = b.dataset.i, out = $('#hs' + i);
    hear(out, alts => { H.speak[i] = alts[0]; out.innerHTML = `<span class="okc">Та: «${esc(H.speak[i])}»</span>`; }, m => { out.innerHTML = `<span class="badc">${esc(m)} Эсвэл доорх «Бичиж хариулах» товчийг дараарай.</span>`; });
    return;
  }
  if (a === 'send') {
    const msg = $('#hwmsg'), d = H.d;
    if (d.quiz.some((_, i) => H.quiz[i] == null)) { msg.textContent = 'Сорилын бүх асуултад хариулаарай.'; return; }
    if (d.fill) { const c = hwFillCount(H); if (c[0] < c[1]) { msg.textContent = `Бичих хэсгийн бүх хоосон нүдийг нөхнө үү (${c[0]} / ${c[1]}).`; return; } H.text = hwCompose(H); }
    else if (H.text.trim().split(/\s+/).length < 6) { msg.textContent = 'Бичих хэсгийг бүрэн бичээрэй.'; return; }
    if (H.speak.some(t => String(t).trim().split(/\s+/).length < 2)) { msg.textContent = 'Ярих хэсгийн асуулт бүрт хариулаарай.'; return; }
    H.sending = true; drawHw(); window.scrollTo(0, document.body.scrollHeight);
    const r = await api('homework', { n: H.n, quiz: H.quiz, text: H.text, speak: H.speak, method: H.method, pasted: H.pasted });
    if (!HW || HW !== H) return;
    H.sending = false;
    if (!r.ok) { drawHw(); $('#hwmsg').textContent = r.message || 'Илгээж чадсангүй. Дахин оролдоорой.'; return; }
    setMe(r.me); H.attempts.push(r.result); H.edit = false; H.done = true; drawHw(); window.scrollTo(0, 0);
  }
});

/* ---------- Үнэлгээний карт ---------- */
function reportCard() {
  const R = me && me.report; if (!R) return '';
  const row = (t, v) => `<div><b>${v == null ? '—' : v}</b><span>${t}</span></div>`;
  const hwN = Object.keys(me.hw || {}).length;
  const u2 = [6, 7, 8, 9, 10].filter(n => !hwDone(n)).length, u4 = [16, 17, 18, 19, 20].filter(n => !hwDone(n)).length;
  return `<div class="card"><h2 style="margin-top:0">Миний үнэлгээ</h2>
    <div class="stats in">${row('нийт оноо', R.total)}${row('зэрэг', R.grade || '—')}${row('сорил', R.quiz)}${row('даалгавар', R.homework)}${row('шалгалт', R.exam)}${row('идэвх', R.activity + '%')}</div>
    <p class="mute">Идэвхтэй өдөр: ${R.activeDays} · Нэг хичээлд дунджаар ${R.minutes == null ? '—' : R.minutes + ' минут'} · Илгээсэн даалгавар: ${hwN}</p>
    <p>${R.bonus.includes(101) ? '✓ 1-р бонус хичээл нээгдсэн. ' : u2 ? `1-р бонус хичээл нээгдэхэд 6–10-р хичээлийн ${u2} даалгавар үлдлээ (дундаж 75+). ` : ''}${R.bonus.includes(102) ? '✓ 2-р бонус хичээл нээгдсэн. ' : doneCount() >= 15 && u4 ? `2-р бонус хичээл нээгдэхэд 16–20-р хичээлийн ${u4} даалгавар үлдлээ (дундаж 75+). ` : ''}${R.discount ? `Одоогийн зэргээр дараагийн шатанд <b>${R.discount}%</b> хөнгөлөлт авна.` : 'Онц (90+) бол дараагийн шатанд 10%, Сайн (75+) бол 5% хөнгөлөлт.'}</p>
    <a href="#help-rules">Үнэлгээний дүрэм</a></div>`;
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
renderWho();
route();
if (token) api('me').then(m => { if (m.ok) { setMe(m); if (!location.hash) homeView(); } });
}
