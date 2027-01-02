/* Zero to Talk — «AI Tutor — ярианы багш» (tutor.js v3, 2026-12-25 14:12 эзэн «neg l goyo tsegtstei um»; ZTT AI Tutor UX spec-ийн 1–2-р ээлж).
   4 горим: Хичээлээ бататгая · Чөлөөтэй ярилцъя · Бодит нөхцөлд ярья · Алдаагаа засъя (нэг сервер tutor.gs, mode).
   Дэлгэц: багшийн асуулт, таны хариулт, засвар тусдаа карт; төлөв тод; засварын дараа зөв өгүүлбэрийг дахин хэлүүлнэ (expect, tries).
   Дуу: MediaRecorder → сервер (Gemini сонсоно); багшийн хоолой: хөтчийн англи хоолой. Тайлан зөвхөн бодит тооноос. ES5. Түлхүүр энд байхгүй. */
/* v4 (12-25 15:46 эзэн, ChatGPT + Google + эзний санал): багш Криста; «Өнөөдрийн 5 минут» (mode daily, #daily); Кристагийн санал;
   ухаалаг давтлагын тоо; сарын тайлан; тайлангийн дээд талд буцах товч; iPhone чанга яригч (бичлэг бүрийн дараа микрофон хаана). */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {}, root, me = null, SCN = null;
  var MODES = { lesson: 'Хичээлээ бататгая', free: 'Чөлөөтэй ярья', scene: 'Бодит нөхцөлд ярья', fix: 'Алдаагаа засъя', daily: 'Өнөөдрийн 5 минут' };
  var DAILY_MS = 5 * 60000;
  var TRIAL_CLOSE_CRY = 'Thank you for talking with me! I really enjoyed it. If you want to talk about anything you like, every day, I will be here for you.';   // crysta (12-31)
  var TRIAL_CLOSE = 'Thank you for talking with me! If you want to keep learning, become a Zero to Talk member and we can talk every day.';   // v4.6 (эзэн 12-29 15:31)
  function whenMn(w) { return w === 'today' ? 'Өнөөдөр' : w === 'yesterday' ? 'Өчигдөр' : 'Сүүлийн ярилцлагад'; }
  var LVS = [['auto', 'Криста өөрөө тогтооно'], ['A1', 'Анхан (A1)'], ['A2', 'Суурь (A2)'], ['B1', 'Дунд (B1)'], ['B2', 'Ахисан (B2)']];
  var st = { lv: 'auto', tp: 'free', mode: 'free', scene: '', lesson: '', hist: [], busy: false, auto: true, rec: null, t0: 0, tick: null, over: false, last: '', study: null,
    expect: '', tries: 0, stats: null, lastReq: null };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function rich(v) { return esc(v).replace(/\*\*([^*]{1,80})\*\*/g, '<b lang="en">$1</b>').replace(/\*\*/g, ''); }
  function ls(k) { try { return JSON.parse(g.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lset(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function token() { var t = ls('ztt:token'); return typeof t === 'string' && t.length >= 30 ? t : null; }
  function $(id) { return doc.getElementById(id); }
  /* 2027-01-02 эзэн «туршилтын хичээлд шууд ажиллуул»: нэвтрээгүй хүн туршилтын хичээлээс (#lesson=u0_0&guest) Кристатай шууд ярина — сервер tutorGuest (home0101.gs), 3 минут */
  function isGuest() { return /[#&]guest\b/.test(location.hash || '') && /[#&]lesson=u0_0\b/.test(location.hash || ''); }   // 2027-01-02 16:48 эзэн: туршилтын хичээлийн Криста нэвтэрсэн хүнд ч тусдаа (бүртгэлийн 5 минутаас хасахгүй)
  function gid() { var v = ls('ztt:gid'); if (typeof v === 'string' && /^[a-z0-9]{20,40}$/.test(v)) return v; v = ''; var a = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var i = 0; i < 24; i++) v += a.charAt(Math.floor(Math.random() * a.length)); lset('ztt:gid', v); return v; }
  function api(op, data) {
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    var body = { action: 'tutor', op: op, token: token() }; Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    if (isGuest()) { body.action = 'tutorGuest'; body.gid = gid(); body.lesson = 'u0_0'; delete body.token; if (op === 'avatar') return Promise.resolve({ ok: false }); }
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      try { var j = JSON.parse(t); if (j && j.error === 'auth') { try { g.localStorage.removeItem('ztt:token'); } catch (e) {} } if (op === 'me' && j && j.ok && !isGuest()) { try { g.localStorage.setItem('ztt:cry', JSON.stringify({ a: !!(j.crysta && j.crysta.active), d: (j.crysta && j.crysta.days) || 0, t: Date.now() })); } catch (e) {} } return j; } /* 18:17 эзэн: Кристагийн эрх идэвхтэй бол төлбөрийн мэдээлэл гаргахгүй (pay.js) */ catch (e) { return { ok: false, net: true, message: 'Түр ачаалалтай байна.' }; }
    }, function () { return { ok: false, net: true, message: 'Интернэт холболт тасарлаа.' }; });
  }
  /* ---------- төлөв (spec 6) ---------- */
  var STATE = { ready: 'Бэлэн', speak: 'Криста ярьж байна…', listen: 'Сонсож байна…', work: 'Боловсруулж байна…', retry: 'Дахин хэлээд үзээрэй', net: 'Холболт сэргээж байна…', end: 'Яриа дууслаа' };
  function micLabel(on) { var m = $('tu-mic'); if (m) { m.innerHTML = on ? '✔️<span>Илгээх</span>' : '🎤<span>Хэлэх</span>'; m.setAttribute('aria-label', on ? 'Хэлж дууслаа, илгээх' : 'Хэлэх'); } }
  var WAITT = 0;
  function waitNod(on) {   // v4.20 (эзэн 18:25): хариулт хүлээх зуур Криста сонсож бодож байгаа мэт зөөлөн толгой дохино, инээмсэглэнэ
    g.clearInterval(WAITT); WAITT = 0; if (!on) return;
    var n = 0; mouth('smile'); eyes('soft'); head('nodw', 650);
    WAITT = g.setInterval(function () { n++; if (n % 3 === 2) head(n % 2 ? 'tl' : 'tr', 900); else head('nodw', 650); }, 1300);
  }
  function setState(k) { waitNod(k === 'work'); var p = $('tu-pill'); if (p) { p.textContent = STATE[k] || ''; p.setAttribute('data-s', k); } var m = $('tu-mic'); if (m) m.disabled = (k === 'speak' || k === 'work' || k === 'end'); }
  /* ---------- хоолой ---------- */
  var VOICE = null;
  function pickVoice() {
    try {
      var vs = g.speechSynthesis.getVoices().filter(function (v) { return /^en[-_](US|GB|AU|CA)/i.test(v.lang); }); if (!vs.length) return;
      if (/iPhone|iPad|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {   // v4.31 (эзэн 20:11 «Android болж байна», iPhone дуугүй): татагдаагүй Premium/Enhanced хоолой дуугүй уншдаг — үргэлж байдаг Samantha
        var safe = vs.filter(function (v) { return v.localService !== false && !/enhanced|premium|siri|eloquence|novelty/i.test(v.name); });
        VOICE = safe.filter(function (v) { return /^samantha$/i.test(v.name); })[0] || safe.filter(function (v) { return /samantha/i.test(v.name); })[0] || null; return;
      }
      var pref = [/(aria|jenny|ava|emma|sonia|libby|natasha).*(natural|online|neural)/i, /(natural|neural)/i, /google uk english female/i, /google us english/i, /samantha|ava|allison|serena|karen|moira|kate|susan|tessa/i, /zira|hazel|female|woman/i];   // v4.6 (эзэн 12-29 «хямдаар гоё»): үнэгүй байгалийн (Natural) хоолойг эхэлж сонгоно
      for (var i = 0; i < pref.length; i++) { var f = vs.filter(function (v) { return pref[i].test(v.name); })[0]; if (f) { VOICE = f; return; } }
      VOICE = vs[0];
    } catch (e) {}
  }
  try { pickVoice(); g.speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
  var flap = null, lip = null;
  /* v4.8 (эзэн 12-29 16:04 «үгээ хэлээд ам нь зөв хөдөлдөг»): авианд тааруулсан ам (viseme), толгойн бага хөдөлгөөн.
     Кадр нэмэгдэхэд FR_HAVE-д нэмэхэд л болно; байхгүй кадрыг VIS_FB-ээр орлуулна. */
  // кадр: 10 амны хэлбэр + 4 сэтгэл хөдлөл (эзэн 12-29 16:18). Файл нэмэгдэх бүрт энд нэмнэ; байхгүйг VIS_FB орлуулна.
  var FR_HAVE = { o1: 'icons/crysta_o1.webp?v=3', o2: 'icons/crysta_o2.webp?v=3', o3: 'icons/crysta_o3.webp?v=3', o4: 'icons/crysta_o4.webp?v=3', o5: 'icons/crysta_o5.webp?v=3', rest: 'icons/crysta_idle.webp', ah: 'icons/crysta_ah.webp', oh: 'icons/crysta_oh.webp', oo: 'icons/crysta_oo.webp', ee: 'icons/crysta_ee.webp', mbp: 'icons/crysta_mbp.webp', l: 'icons/crysta_l.webp', smile: 'icons/crysta_smile.webp', laugh: 'icons/crysta_laugh.webp', surprise: 'icons/crysta_surprise.webp', care: 'icons/crysta_care.webp' };   // v4.22 (эзэн 12-29 18:50): зураастай 4 зургийг (f/v, s/t, дээш харах, хөмсөг өргөх) хассан — 12 зураг л
  var VIS_FB = { rest: 'rest', ah: 'ah', ee: 'ee', oh: 'oh', oo: 'oo', mbp: 'mbp', fv: 'mbp', l: 'l', cdg: 'ee', sh: 'ee', smile: 'smile', laugh: 'laugh', surprise: 'surprise', think: 'smile', care: 'care', brow: 'smile' };
  function vis(v) { return FR_HAVE[v] ? v : (FR_HAVE[VIS_FB[v]] ? VIS_FB[v] : 'rest'); }
  function mouth(v) { if (GLX.ok) { var fr = /^(smile|laugh|surprise|think)$/.test(v || ''); glTarget(fr ? 'rest' : (v || 'rest')); var fc = root ? doc.querySelectorAll('.cr-face') : []; for (var j = 0; j < fc.length; j++) fc[j].classList[fr ? 'add' : 'remove']('fr'); if (!fr) v = 'rest'; } v = vis(v || 'rest'); var ms = root ? doc.querySelectorAll('.mia-m') : []; for (var i = 0; i < ms.length; i++) ms[i].setAttribute('class', 'mia-m' + (ms[i].getAttribute('data-v') === v ? ' on' : '')); }
  var EMO = 'rest';   // ярианы завсар, төгсгөлд харагдах нүүр
  /* v4.11 (эзэн 12-29 17:00 «сэтгэл хөдлөл олон, ам хурдан хөдлөөд байна»): ам үе (syllable) бүрт нэг л хэлбэр, хамгийн богино 80 мс, секундэд ~4–5 хэлбэр;
     нүд/хөмсөг амнаас тусдаа давхарга (7 төрх) — ярьж байхдаа ч инээмсэглэх, гайхах, бодох, хөмсөг өргөх, өрөвдөх; толгой дохих, хазайх. */
  var EYE_HAVE = { soft: 1, happy: 1, wide: 1, shut: 1, care: 1 };
  var EMO_EYE = { smile: 'soft', laugh: 'happy', surprise: 'wide', think: 'soft', care: 'care', brow: 'soft', rest: '' };   // v4.21 (эзэн 18:45): дээш харах, хөмсөг өргөхгүй
  var eyeNow = '', eyeHold = 0;
  function eyes(k) { eyeNow = k || ''; if (eyeHold > Date.now()) return; eyeSet(eyeNow); }
  function eyeSet(k) { var es = root ? doc.querySelectorAll('.cr-eye') : []; for (var i = 0; i < es.length; i++) es[i].setAttribute('class', 'cr-eye' + (es[i].getAttribute('data-e') === k ? ' on' : '')); }
  function eyeFlash(k, ms) { eyeSet(k); eyeHold = Date.now() + ms; g.setTimeout(function () { if (eyeHold <= Date.now()) eyeSet(eyeNow); }, ms + 10); }
  function head(cls, ms) { var h = root ? doc.querySelector('.cr-hd') : null; if (!h) return; h.setAttribute('class', 'cr-hd ' + cls); if (ms) g.setTimeout(function () { if (h.getAttribute('class') === 'cr-hd ' + cls) h.setAttribute('class', 'cr-hd'); }, ms); }
  (function blinkLoop() {   // 2.5–5.5 секунд тутамд нүдээ анина (ярьж байхад ч)
    g.setTimeout(function () { if (root && doc.querySelector('.cr-eye') && eyeNow !== 'happy') eyeFlash('shut', 140); blinkLoop(); }, 2500 + Math.random() * 3000);
  })();
  var USER_MOOD = '', END_FACE = false;
  function moodOf(t) { t = String(t || '').toLowerCase(); if (/\b(sad|tired|sick|bad|angry|bored|sorry|lost|cry|miss|hard|difficult|worried|scared|alone)\b|don't know|can't/.test(t)) return 'care'; if (/\b(happy|great|love|like|fun|good|won|win|excited|birthday|holiday|nice|cool|best)\b/.test(t)) return 'laugh'; if (/\?\s*$/.test(t)) return 'think'; return 'smile'; }
  function react(t, f) { USER_MOOD = f ? ({ happy: 'laugh', sad: 'care', unsure: 'care', neutral: 'smile' })[f] || 'smile' : moodOf(t); var e = USER_MOOD === 'care' ? 'care' : USER_MOOD === 'laugh' ? 'happy' : 'soft'; eyes(e); head('nod', 900); if (USER_MOOD === 'laugh') mouth('smile'); }
  (function lifeLoop() {   // v4.20: удаан, зорилготой, давтамж багатай сонсох/бодох хөдөлгөөн
    g.setTimeout(function () {
      try {
        if (root && doc.querySelector('#tu-call .cr-eye') && !lip) {
          var k = Math.random();
          if (st.rec) {
            // Сонсож байхдаа үндсэндээ тайван харна; хааяа л зөөлөн дохино.
            if (k < 0.22) head('nod', 520);
            else if (k < 0.34) head(Math.random() < 0.5 ? 'tl' : 'tr', 1100);
            mouth('smile');
            eyes('soft');
          } else if (st.busy) {
            mouth('rest');
            eyes('soft'); if (k < 0.3) head('nod', 520);
          } else if (k < 0.18) {
            head(Math.random() < 0.5 ? 'tl' : 'tr', 1100);
          } else if (k < 0.25) {
            head('nod', 520);
          }
        }
      } catch (x) {}
      lifeLoop();
    }, 2600 + Math.random() * 2200);
  })();
  var AI_MOOD = '';   // v4.17 (эзэн 18:20 «утгаасаа хамаарч»): сервер (Gemini) хариултын утгаас Кристагийн нүүрийг сонгоно; түлхүүр үг байхгүй өгүүлбэрт энэ нь үндсэн
  var MOOD_MAP = { smile: 'smile', laugh: 'laugh', surprise: 'surprise', think: 'smile', care: 'care', interest: 'smile', calm: 'smile' };
  function emoOf(t) { return emoKw(t) || AI_MOOD || 'smile'; }
  function emoKw(t) {   // Кристагийн хэлсэн үгнээс сэтгэл хөдлөл (түлхүүр үг)
    t = String(t || '');
    if (/\b(haha|ha ha|funny|joke|lol)\b/i.test(t)) return 'laugh';
    if (/\b(wow|really\?|no way|what a surprise|oh!)/i.test(t)) return 'surprise';
    if (/\b(sorry|not quite|almost|don't worry|no problem|try again|mistake|careful|hmm)\b/i.test(t)) return 'care';
    if (/\b(great|well done|excellent|perfect|good job|wonderful|amazing|awesome|nice|fantastic|brilliant|exactly|correct|that's right|beautiful|congratulations)\b/i.test(t)) return 'smile';
    if (/\?\s*$/.test(t)) return AI_MOOD === 'care' ? 'care' : 'smile';
    return '';
  }
  var EMPH = /^(really|very|so|great|wow|important|remember|exactly|now|why|what|how|never|always|best|love|amazing|perfect|yes|no)$/i;
  var NOD = /^(yes|yeah|right|good|great|exactly|correct|perfect|ok|okay|sure|done)$/i;
  /* v4.14 (эзэн 12-29 17:24 «амыг яг гоё тааруулаад хөдөлгө»): кадр солихгүй — нэг зургийг WebGL-ээр тасралтгүй гажуудуулж
     эрүү доошилж, уруул ангайж, бөөрөнхийлөгдөнө (o = ангайлт, r = бөөрөнхий, w = өргөн). Пүрш шиг зөөлөн хөдөлгөөн. WebGL байхгүй бол хуучнаараа. */
  var VT = { rest: [0, 0, 0], mbp: [0, 0, 0], fv: [0.2, 0, 0.2], cdg: [0.42, 0, 0.2], l: [0.6, 0, 0], sh: [0.42, 0.6, 0], ee: [0.5, 0, 0.9], ah: [1, 0, 0], oh: [0.8, 0.6, 0], oo: [0.42, 1, 0] };   // v4.15 (эзэн 17:47 «бага хөдөлж байна»): ангайлт томорсон
  var GLS = [], GLX = { p: [0, 0, 0], v: [0, 0, 0], t: [0, 0, 0], raf: 0, last: 0, ok: false };   // v4.17: хүүхэлдэйн кадраар ам хөдөлнө (WebGL унтраатай)
  var FS = 'precision highp float;uniform sampler2D T;uniform vec3 P;void main(){float x=gl_FragCoord.x-0.5,y=639.5-gl_FragCoord.y;' +
    'float O=P.x*30.0,r=P.y,wd=P.z,hw=50.0*(1.0+0.12*wd-0.25*r),dx=x-320.0,cx=clamp(x,260.0,380.0),ln=349.0-4.0*pow((cx-320.0)/50.0,2.0);' +
    'float dl=max(y-ln,0.0),du=max(ln-y,0.0),wyl=clamp(1.0-max(dl-22.0,0.0)/70.0,0.0,1.0),sD=0.44*hw+dl*0.7,D=0.66*O*exp(-(dx*dx)/(sD*sD))*wyl;' +
    'float sU=0.44*hw+du*0.8,U=0.34*O*exp(-(dx*dx)/(sU*sU))*clamp(1.0-du/26.0,0.0,1.0),sy=y>=ln?y-D:y+U;sy+=4.0*max(wd,0.0)*exp(-pow((abs(dx)-46.0)/16.0,2.0))*exp(-pow((y-ln)/13.0,2.0));' +
    'float wg=exp(-pow((y-ln)/22.0,2.0))*exp(-pow(dx/95.0,2.0)),sx=320.0+dx*(1.0+0.28*r*wg-0.07*wd*wg);vec4 c=texture2D(T,(vec2(sx,sy)+0.5)/640.0);' +
    'float s0=0.44*hw,g0=exp(-(dx*dx)/(s0*s0)),tp=ln-0.34*O*g0,bt=ln+0.66*O*g0,gp=bt-tp,a=clamp(min(y-tp,bt-y)+0.5,0.0,1.0)*step(0.8,gp);' +
    'float md=clamp(1.0-abs((y-(tp+bt)*0.5)/max(gp*0.5,1.0)),0.0,1.0);vec3 inn=vec3(0.376,0.133,0.149)*(1.0-0.45*md);float tb=clamp(gp*0.24,0.0,4.2);' +
    'float th=clamp(min(y-tp,tp+tb-y)+0.5,0.0,1.0)*exp(-pow(dx/(0.5*hw),2.0)),shd=clamp((y-tp)/max(gp,1.0),0.0,1.0);' +
    'inn=mix(inn,vec3(0.839,0.808,0.792)*(1.0-0.15*shd),th);float tg=clamp((shd-0.55)/0.45,0.0,1.0)*clamp((gp-8.0)/10.0,0.0,1.0)*exp(-pow(dx/(0.38*hw),2.0));inn=mix(inn,vec3(0.588,0.243,0.259),0.8*tg);gl_FragColor=vec4(mix(c.rgb,inn,a),1.0);}';
  function glInit() {
    if (GLX.ok === false) return false;
    var cs = root ? doc.querySelectorAll('canvas.cr-gl') : [];
    for (var i = 0; i < cs.length; i++) {
      var cv = cs[i]; if (cv._g) continue;
      try {
        var gx = cv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: false }) || cv.getContext('experimental-webgl'); if (!gx) throw 0;
        var sh = function (tp, src) { var o = gx.createShader(tp); gx.shaderSource(o, src); gx.compileShader(o); if (!gx.getShaderParameter(o, gx.COMPILE_STATUS)) throw 0; return o; };
        var pr = gx.createProgram(); gx.attachShader(pr, sh(gx.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}')); gx.attachShader(pr, sh(gx.FRAGMENT_SHADER, FS)); gx.linkProgram(pr);
        if (!gx.getProgramParameter(pr, gx.LINK_STATUS)) throw 0; gx.useProgram(pr);
        var b = gx.createBuffer(); gx.bindBuffer(gx.ARRAY_BUFFER, b); gx.bufferData(gx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gx.STATIC_DRAW);
        var al = gx.getAttribLocation(pr, 'a'); gx.enableVertexAttribArray(al); gx.vertexAttribPointer(al, 2, gx.FLOAT, false, 0, 0);
        var tx = gx.createTexture(); gx.bindTexture(gx.TEXTURE_2D, tx);
        [gx.TEXTURE_WRAP_S, gx.TEXTURE_WRAP_T].forEach(function (k) { gx.texParameteri(gx.TEXTURE_2D, k, gx.CLAMP_TO_EDGE); });
        gx.texParameteri(gx.TEXTURE_2D, gx.TEXTURE_MIN_FILTER, gx.LINEAR); gx.texParameteri(gx.TEXTURE_2D, gx.TEXTURE_MAG_FILTER, gx.LINEAR);
        cv._g = { gx: gx, P: gx.getUniformLocation(pr, 'P'), ready: false };
        (function (cv0, gx0) { var im = new g.Image(); im.onload = function () { try { gx0.texImage2D(gx0.TEXTURE_2D, 0, gx0.RGB, gx0.RGB, gx0.UNSIGNED_BYTE, im); cv0._g.ready = true; glDraw(cv0); cv0.parentNode.parentNode.parentNode.className += ' gl'; } catch (e) {} }; im.src = 'icons/crysta_idle.webp'; })(cv, gx);
        GLS.push(cv); GLX.ok = true;
      } catch (e) { if (!GLS.length) GLX.ok = false; }
    }
    return GLX.ok === true;
  }
  function glDraw(cv) { var q = cv._g; if (!q || !q.ready) return; q.gx.viewport(0, 0, 640, 640); q.gx.uniform3f(q.P, GLX.p[0], GLX.p[1], GLX.p[2]); q.gx.drawArrays(q.gx.TRIANGLES, 0, 3); }
  function glTick(ts) {
    var dt = Math.min(0.05, GLX.last ? (ts - GLX.last) / 1000 : 0.016); GLX.last = ts; var w = 38, moving = false;
    for (var k = 0; k < 3; k++) { var a = w * w * (GLX.t[k] - GLX.p[k]) - 2 * w * GLX.v[k]; GLX.v[k] += a * dt; GLX.p[k] += GLX.v[k] * dt; if (Math.abs(GLX.t[k] - GLX.p[k]) > 0.003 || Math.abs(GLX.v[k]) > 0.01) moving = true; }
    if (GLX.p[0] < 0) { GLX.p[0] = 0; GLX.v[0] = 0; }
    for (var i = 0; i < GLS.length; i++) glDraw(GLS[i]);
    GLX.raf = (moving || lip) ? g.requestAnimationFrame(glTick) : 0; if (!GLX.raf) GLX.last = 0;
  }
  function glTarget(v) { var t = VT[v] || VT.rest; GLX.t = [t[0], t[1], t[2]]; if (!GLX.raf && g.requestAnimationFrame) GLX.raf = g.requestAnimationFrame(glTick); }
  var LIPS_OFF = false;   // эзэн 12-29 17:22 «тэнэг» — кадр сольж ам хөдөлгөх нь хиймэл харагдана. Буцаах бол false.
  var CALM = {};   // v4.12 (эзэн 17:19 «ам дэндүү хөдлөөд байна»): хэт ангайх, хэт жуулайх хэлбэрийг хэрэглэхгүй — хагас нээлттэй (l), бага нээлттэй (cdg), уруул нийлэх (mbp), f/v л үлдэнэ
  function vowVis(g0) { var c = g0.charAt(0); return c === 'o' ? (g0 === 'oo' ? 'oo' : 'oh') : c === 'u' ? 'oo' : (c === 'e' || c === 'y' || g0 === 'i') ? 'ee' : 'ah'; }
  function lipPlan(text, rate) {   // үгийг үе үеэр нь: эгшгийн бүлэг = ам нээх, m/b/p = уруул нийлэх, f/v = доод уруул
    var per = 1000 / (13 * (rate || 0.9)), s = String(text || ''), pos = [], raw = [], ev = [], t = 0, sent = 0;
    var FW = /^(the|a|an|to|of|and|or|is|are|am|was|in|on|at|it|i|you|he|she|we|they|my|your|for|with|can|do|does|be|that|this|but|so)$/;
    var sents = [], sm0, sre = /[^.!?]+[.!?]*/g; while ((sm0 = sre.exec(s))) sents.push({ i: sm0.index, e: emoOf(sm0[0]) });
    function emAt(i) { var e = 'rest'; for (var k = 0; k < sents.length; k++) if (sents[k].i <= i) e = sents[k].e; return e; }
    var re = /([A-Za-z']+)|([.!?]+)|([,;:\u2014-]+)|(\s+)|([^A-Za-z\s.!?,;:\u2014-]+)/g, m;
    while ((m = re.exec(s))) {
      var i0 = m.index, len = m[0].length;
      for (var j = 0; j < len; j++) pos[i0 + j] = t + j * per;
      if (m[1]) {
        var w = m[1].toLowerCase().replace(/'/g, ''), parts = w.match(/[aeiouy]+|[^aeiouy]+/g) || [];
        if (NOD.test(w)) ev.push({ t: t, k: 'nod' });
        var vi = 0, wa = FW.test(w) ? 0.6 : EMPH.test(w) ? 1.25 : 1, wm = emAt(i0);
        parts.forEach(function (p, pi) {
          var d = p.length * per, v;
          if (/^[aeiouy]+$/.test(p) && !(p === 'y' && pi === 0)) v = vowVis(p);
          else if (/[mbp]/.test(p)) v = 'mbp'; else if (/[fv]/.test(p)) v = 'fv';
          else if (pi === 0 && /^(th|l)/.test(p)) v = 'l'; else if (/sh|ch|^r|^j/.test(p)) v = 'sh';
          else v = (p.length >= 2 || (pi > 0 && pi < parts.length - 1)) ? 'cdg' : '';   // эгшиг хоорондын гийгүүлэгч: хагас нээлттэй; ганц эхний/төгсгөлийн үсэг хөршид нийлнэ
          var isV = /^[aeiouy]+$/.test(p), amp = wa * (isV ? (vi++ === 0 ? 1 : 0.8) : 1) * (0.88 + Math.random() * 0.24);
          raw.push({ v: GLX.ok ? v : (v ? vis(v) : v), d: d, a: amp, m: wm });   // v4.22: байхгүй хэлбэрийг төлөвлөх үед нь орлуулна
        });
        t += len * per;
      } else if (m[2]) { var sub = s.slice(sent, i0 + len); raw.push({ v: 'emo', d: per * 4, e: emoOf(sub) }); ev.push({ t: t + per * 4, k: 'sent', e: emoOf(s.slice(i0 + len)) }); sent = i0 + len; t += per * 4; }
      else if (m[3]) { raw.push({ v: 'rest', d: per * 2.5 }); t += per * 2.5; }
      else if (m[4]) { raw.push({ v: '', d: per * 0.6 }); t += per * 0.6; }
      else { raw.push({ v: '', d: len * per * 0.5 }); t += len * per * 0.5; }
    }
    pos[s.length] = t;
    var segs = [], tt = 0;   // хэлбэргүй хэсгийг өмнөх хэлбэрт, 110 мс-ээс богиныг хөршид нь нийлүүлнэ
    raw.forEach(function (r) { var p = segs[segs.length - 1]; if (!r.v || (p && p.v === r.v && r.v !== 'emo')) { if (p) { p.e += r.d; if (r.a > (p.a || 0)) p.a = r.a; } else segs.push({ v: 'rest', s: tt, e: tt + r.d }); } else segs.push({ v: r.v, s: tt, e: tt + r.d, emo: r.e, a: r.a, m: r.m }); tt += r.d; });
    var PRI = { mbp: 4.5, l: 5, ah: 5, oh: 5, oo: 5, ee: 5, fv: 4, sh: 3, cdg: 2, rest: 1 }, out = segs.slice();
    for (var guard = 0; guard < 400; guard++) {   // 130 мс-ээс богино хэлбэрийг хөршид нь нийлүүлнэ (чухал хэлбэр нь үлдэнэ) → секундэд ~4–5 хэлбэр
      var bi = -1, bd = 200;   // v4.24 (эзэн 19:05 «ам арай хурдан»)   // v4.19 (эзэн 18:31 «ам арай хурдан, дундаж»)
      for (var q = 0; q < out.length; q++) { var dq = out[q].e - out[q].s; if (out[q].v !== 'emo' && dq < bd) { bd = dq; bi = q; } }
      if (bi < 0) break;
      var L0 = out[bi - 1], R0 = out[bi + 1], tg = null;
      if (L0 && L0.v !== 'emo' && (!R0 || R0.v === 'emo' || (L0.e - L0.s) <= (R0.e - R0.s))) tg = bi - 1; else if (R0 && R0.v !== 'emo') tg = bi + 1;
      if (tg === null) { out[bi].e = out[bi].s + bd; continue; }
      var A = out[Math.min(bi, tg)], B = out[Math.max(bi, tg)];
      out.splice(Math.min(bi, tg), 2, { v: (PRI[B.v] || 0) > (PRI[A.v] || 0) ? B.v : A.v, s: A.s, e: B.e, a: Math.max(A.a || 1, B.a || 1), m: A.m || B.m });
    }
    for (var q2 = out.length - 1; q2 > 0; q2--) { var X = out[q2]; if (X.v === out[q2 - 1].v && X.v !== 'emo' && X.v !== 'rest') { var mid = X.s + (X.e - X.s) * 0.45; out.splice(q2, 1, { v: 'rest', s: X.s, e: mid, a: X.a, m: X.m }, { v: X.v, s: mid, e: X.e, a: X.a, m: X.m }); } }   // ижил хэлбэр дараалвал завсар нь хагас хаагдана
    return { segs: out, pos: pos, end: t, ev: ev };
  }
  /* v4.23 (эзэн 18:54, Praktika-ийн бичлэг): ярих үед үг нүүрний доор хэсэг хэсгээр, хүүхдийн хэлсэн нь ✓/✗-тэй */
  function capSet(t, kind, mark, html) { var cl = kind === 'me' ? 'cr-me' : 'cr-cap'; var cs = root ? doc.querySelectorAll('#tu-call .' + cl) : []; for (var i = 0; i < cs.length; i++) { cs[i].className = cl + (t ? ' on' : '') + (kind ? ' ' + kind : ''); if (t) cs[i].innerHTML = (mark ? '<i class="cr-mk ' + mark + '">' + (mark === 'ok' ? '✓' : '✗') + '</i>' : '') + (html || esc(t)); } }
  function markBad(said, fix) {   // зөв хувилбарт байхгүй үгсийг улаанаар
    var nz = function (w) { return String(w).toLowerCase().replace(/[^a-z0-9']/g, ''); }, ok = {};
    String(fix).split(/\s+/).forEach(function (w) { ok[nz(w)] = 1; });
    return String(said).split(/\s+/).map(function (w) { return ok[nz(w)] || !nz(w) ? esc(w) : '<b class="bad">' + esc(w) + '</b>'; }).join(' ');
  }
  function fixSet(t) { var cs = root ? doc.querySelectorAll('#tu-call .cr-fix') : []; for (var i = 0; i < cs.length; i++) { cs[i].className = 'cr-fix' + (t ? ' on' : ''); if (t) cs[i].innerHTML = '<i>✓</i> ' + esc(t); } }
  function fitFace() { var f = doc.querySelector('#tu-call .tu-face'), cf = f && f.querySelector('.cr-face'); if (!cf) return; var s = Math.floor(Math.min(f.clientWidth - 24, f.clientHeight - 8, 560)); s = Math.max(110, s); cf.style.width = s + 'px'; cf.style.height = s + 'px'; }
  function capChunks(text) { var out = [], cur = null, n = 0, re = /\S+/g, m; while ((m = re.exec(text))) { if (!cur) { cur = { i: m.index, t: '' }; n = 0; } cur.t += (cur.t ? ' ' : '') + m[0]; n++; if (n >= 5 || /[.,!?;:]$/.test(m[0])) { out.push(cur); cur = null; } } if (cur) out.push(cur); return out; }
  function talking(on, text, rate) {
    var c = $('tu-call'); if (c && !st.rec) c.className = 'tu-call' + (on ? ' talking' : '');
    if (flap) { g.clearInterval(flap); flap = null; }
    if (!on) { var had = !!lip; lip = null; g.setTimeout(function () { if (!lip) capSet(''); }, 900); g.setTimeout(function () { if (!lip) AI_MOOD = ''; }, 1700);
      if (had && END_FACE) { END_FACE = false; mouth('laugh'); eyes('happy'); head('nod', 500); g.setTimeout(function () { if (!lip) { mouth('smile'); eyes('soft'); } }, 1400); return; } if (!had) { eyes(''); return mouth('rest'); } mouth(EMO); eyes(EMO === 'care' ? 'care' : EMO === 'surprise' ? 'wide' : ''); if (EMO === 'think') head('tilt', 1800); g.setTimeout(function () { if (!lip) { mouth('smile'); eyes(EMO === 'smile' || EMO === 'laugh' ? 'soft' : ''); } }, 1600); return; }   // ярьж дуусаад сэтгэл хөдлөлөө харуулна
    if (text != null) glInit();
    if (text != null) { lip = { P: lipPlan(text, rate), t0: Date.now(), k: 0, ei: 0, ch: capChunks(String(text)), ci: -1, tx: String(text) }; var e0 = emoOf(String(text).split(/[.!?]/)[0] + (/^[^.!]*\?/.test(text) ? '?' : '')); if (USER_MOOD === 'care') e0 = 'care'; USER_MOOD = ''; eyes('soft'); }
    flap = g.setInterval(function () {
      if (!lip) return; var e = Date.now() - lip.t0, P = lip.P, sg = null, lv = -1;
      if (ENV && AUD && !AUD.paused) { var ct = AUD.currentTime || 0; e = ct * 1000 * ENV.r; lv = ENV.a[Math.floor(ct * 50)]; if (lv == null) lv = 0; }   // дууны жинхэнэ цагаар (зөрөхгүй)
      while (lip.ei < P.ev.length && P.ev[lip.ei].t <= e) {   // нүд, толгойн үйл явдал
        var x = P.ev[lip.ei++];
        if (x.k === 'sent') eyes('soft');   // v4.17 (эзэн 13:29 «урвайж дарвайж ийш тийш»): ярих зуур толгой дохих, хөмсөг өргөх, нүдний хэлбэр солихгүй — тайван
      }
      if (lip.ch && !lip.full) { lip.full = 1; capSet(String(lip.tx || ''), ''); }   // v4.23 (эзэн 02:49 «subtitle зөрөөд»): хадмалыг хэсэгчлэхгүй, өгүүлбэрийг бүтнээр нь харуулна
      if (false) { var cj = 0; for (var c2 = 0; c2 < lip.ch.length; c2++) if ((P.pos[lip.ch[c2].i] || 0) <= e) cj = c2; if (cj !== lip.ci) { lip.ci = cj; capSet(lip.ch[cj].t, ''); } }   // хадмал
      for (var q = 0; q < P.segs.length; q++) if (e >= P.segs[q].s && e < P.segs[q].e) { sg = P.segs[q]; break; }
      if (LIPS_OFF && !GLX.ok) { mouth('rest'); return; }
      if (lv < 0 && !GLX.ok) lv = sg && sg.v !== 'emo' ? ({ ah: 0.9, oh: 0.75, ee: 0.6, l: 0.5, oo: 0.45, cdg: 0.4, fv: 0.25, mbp: 0.12 }[sg.v] || 0.45) : 0;   // v4.18: утасны хоолойд ч нэг амаар
      if (lv >= 0 && !GLX.ok) {   // v4.16 (эзэн 12:56 бичлэг: ярьж байхад ам ихэнхдээ хаалттай): дууны чангаар ам нээгдэнэ, хэлбэр нь үгээс
        // v4.18 (эзэн 16:50 «уруул шүд үнчих гээд дарвайгаад»): нэг л амны зураг, зөвхөн босоо нээгдэнэ (o1..o5), алхам алхмаар зөөлөн
        lip.sl = lip.sl == null ? lv : lip.sl * 0.72 + lv * 0.28; var sl = lip.sl;   // v4.24 (эзэн 08:54 «арай хурдан, худлаа хөдлөөд»): дууны түвшинг зөөлрүүлнэ
        var tk = sl < 0.08 ? 0 : Math.min(5, Math.ceil((sl - 0.08) / 0.13)), ck = lip.ok || 0, nw = Date.now();
        if (tk !== ck && (!lip.lt || nw - lip.lt >= 110)) { var st2 = 1; ck += tk > ck ? st2 : -st2;   /* v4.22 (эзэн 02:41 «арай хурдан, бага зэрэг удаан»): 40→75 мс */ lip.ok = ck; lip.lt = nw; mouth(ck ? 'o' + ck : 'rest'); }
        return;
      }
      if (lv >= 0 && lv < 0.1) { mouth('rest'); if (GLX.ok) GLX.t = [0, (VT.rest || [0, 0, 0])[1], (VT.rest || [0, 0, 0])[2]]; return; }   // дуу намдвал ам хаагдана
      if (lv >= 0 && sg && sg.v !== 'emo') sg = { v: sg.v, s: sg.s, e: sg.e, m: sg.m, a: (sg.a || 1) * (0.45 + 0.75 * lv) };   // чанга үед их, сул үед бага нээгдэнэ   // v4.13 (эзэн 17:22): ам хөдөлгөхгүй — нүд, толгой, дууны долгион л
      if (sg && GLX.ok && sg.v !== 'emo') { mouth(sg.v); var t0 = VT[sg.v] || VT.rest, mb = sg.m === 'smile' || sg.m === 'laugh' ? 0.45 : sg.m === 'care' ? -0.25 : 0.1; GLX.t = [t0[0] * (sg.a || 1), t0[1], Math.max(-0.4, Math.min(1.3, t0[2] + mb))]; return; }   // v4.16: үг бүр өөр хэмжээгээр, баярласан бол инээмсэглэж ярина
      if (sg && sg.v !== 'emo' && (sg.a || 1) < 0.75) { mouth({ ah: 'l', oh: 'oo' }[sg.v] || sg.v); return; }   // жижиг үгэнд ам бага ангайна
      if (sg) mouth(sg.v === 'emo' ? (sg.emo === 'laugh' || sg.emo === 'surprise' ? sg.emo : sg.emo === 'smile' ? 'smile' : 'rest') : sg.v);
      else { lip.k++; mouth(lip.k % 8 < 4 ? 'cdg' : 'rest'); }   // хоолой төсөөллөөс удаан бол зөөлөн хөдөлгөнө
    }, 40);
  }
  /* v4.9 (эзэн 12-29 16:40 «хамгийн оновчтой арга»): Simli — хариулт бүрт үгтэйгээ тохирсон бодит ярьдаг нүүр.
     Сервер SIMLI_API_KEY, SIMLI_FACE_ID-тэй үед л асна (me.avatar). Хоолой: сервер Gemini TTS (24 кГц) → энд 16 кГц болгож Simli руу.
     Ямар нэг алдаа гарвал зураг + хөтчийн хоолой руу буцна. */
  var AV = { on: false, client: null, video: null, audio: null };
  function avStop() { try { if (AV.client) AV.client.stop(); } catch (e) {} AV.on = false; AV.client = null; }
  function avStart() {
    if (!/[?&#]simli=1/.test(g.location.href)) return Promise.resolve(false);   // 12-31 09:20 эзэн: тасалдаж, хоолой муу → туршилтад ч унтраав (?simli=1 нэмбэл л асна)
    if (!me || !me.avatar || AV.client) return Promise.resolve(AV.on);
    var imp = null; try { imp = new Function('u', 'return import(u)'); } catch (e) { return Promise.resolve(false); }   // хуучин хөтчид алдаа өгөхгүй
    var tm = new Promise(function (res) { g.setTimeout(function () { res(false); }, 12000); });
    var go = api('avatar', {}).then(function (r) {
      if (!r || !r.ok || !r.token) return false;
      return imp('https://cdn.jsdelivr.net/npm/simli-client@3/+esm').then(function (M) {
        var box = doc.querySelector('#tu-call .tu-face'); if (!box) return false;
        var v = doc.createElement('video'); v.className = 'cr-vid'; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.muted = false;
        var a = doc.createElement('audio'); a.autoplay = true;
        box.insertBefore(v, box.firstChild); box.appendChild(a);
        AV.client = new M.SimliClient(r.token, v, a, null, M.LogLevel ? M.LogLevel.ERROR : undefined); AV.video = v; AV.audio = a;
        try { if (AV.client.on) { AV.client.on('speaking', function () { var c = $('tu-call'); if (c) c.className = 'tu-call talking'; if (AV.pend && !AV.st) { AV.st = Date.now(); AV.min = (AV.st - AV.t0) + AV.ms + 200; avCap(); } }); AV.client.on('silent', function () { avDone(); }); } } catch (e) {}   // v4.10: нүүр ярьж дууссаныг Simli өөрөө мэдэгдэнэ
        return AV.client.start().then(function () { AV.on = true; box.className += ' av-on'; return true; });
      });
    }).then(null, function () { avStop(); return false; });
    return Promise.race([go, tm]);
  }
  function avCap() {   // v4.11 (эзэн 12-31 «дуу гараагүй байхад хадмал явж байна»): хадмалыг дуу эхэлсэн мөчөөс, үгийн уртаар тааруулж явуулна
    var cd = $('tu-cards'); if (cd) cd.style.visibility = '';
    var txt = String(AV.text || ''), ch = capChunks(txt), tot = Math.max(1, txt.length), dur = AV.ms || 2000, t0 = Date.now(), ci = -1;
    g.clearInterval(AV.cap); if (!ch.length) return;
    AV.cap = g.setInterval(function () { var e = Date.now() - t0, pos = e / dur * tot, cj = 0; for (var i = 0; i < ch.length; i++) if (ch[i].i <= pos) cj = i; if (cj !== ci) { ci = cj; capSet(ch[cj].t, ''); } if (e > dur + 600) { g.clearInterval(AV.cap); capSet(''); } }, 80);
  }
  function avDone(force) {   // v4.10: нүүр ярьж дууссан
    if (!AV.pend && !force) { var c0 = $('tu-call'); if (c0) c0.className = 'tu-call'; return; }
    if (!force && Date.now() - (AV.t0 || 0) < (AV.min || 0)) { g.clearTimeout(AV.tmo2); AV.tmo2 = g.setTimeout(function () { avDone(); }, AV.min - (Date.now() - AV.t0) + 50); return; }   // дуу эхлэхээс өмнөх чимээгүйг дуусгавар гэж андуурахгүй
    g.clearTimeout(AV.tmo); g.clearTimeout(AV.tmo2); var cd0 = $('tu-cards'); if (cd0) cd0.style.visibility = '';
    var f = AV.pend; AV.pend = null; var c2 = $('tu-call'); if (c2) c2.className = 'tu-call';
    if (f) g.setTimeout(f, 250);
  }
  function avSay(b64, rate, then) {   // base64 PCM16 (rate) → 16 кГц PCM16 → Simli
    try {
      var bin = g.atob(b64), n = bin.length >> 1, src = new Int16Array(n);
      for (var i = 0; i < n; i++) { var v0 = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); src[i] = v0 > 32767 ? v0 - 65536 : v0; }
      var r = (rate || 24000) / 16000, m = Math.floor(n / r), out = new Int16Array(m);
      for (var j = 0; j < m; j++) { var x = j * r, k = Math.floor(x), f = x - k, a0 = src[k] || 0, a1 = src[k + 1] || a0; out[j] = Math.round(a0 + (a1 - a0) * f); }
      var bytes = new Uint8Array(out.buffer);
      /* v4.10 (эзэн 12-31 «яриа тасалдаж байна»): дуусах хугацааг таамаглахгүй, Simli-гийн «silent» мэдэгдлийг хүлээнэ.
         Өмнө нь дуу тоглож дуусахаас өмнө микрофон асаад (утсан дээр дууны горим солигдож) яриа тасалддаг байсан. Дуу бүрийн эхэнд 0.12 с чимээгүй нэмнэ. */
      var pre = new Uint8Array(3840), all = new Uint8Array(pre.length + bytes.length); all.set(pre, 0); all.set(bytes, pre.length);
      for (var p = 0; p < all.length; p += 6000) AV.client.sendAudioData(all.subarray(p, Math.min(all.length, p + 6000)));
      var c = $('tu-call'); if (c) c.className = 'tu-call talking';
      var ms = Math.round(m / 16);
      AV.pend = then || null; AV.t0 = Date.now(); AV.ms = ms; AV.st = 0; AV.min = ms + 1200;
      g.clearTimeout(AV.tmo); AV.tmo = g.setTimeout(function () { avDone(true); }, ms + 6000);   // мэдэгдэл ирэхгүй бол
      return true;
    } catch (e) { return false; }
  }
  /* v4.12 (эзэн 12-31 09:00 «2» = Leda; 09:39 «сайт дээрх хоолой болохгүй»): Simli-гүй, серверийн Leda хоолойг утсан дээр шууд тоглуулна
     (WebRTC байхгүй тул тасрахгүй). Ам, хадмал нь дууны урттай тааруулж явна. Туршилтын хуудсанд л (TTSV). Алдаа бол утасны хоолой. */
  var ENV = null;   // v4.15 (эзэн 12-31 11:37 «нүүрний хөдөлгөөн, ам?»): Leda-гийн дууны чанга/намыг 20 мс тутамд уншиж амыг тааруулна
  function envOf(bin) { var n = bin.length >> 1, W = 480, out = [], mx = []; for (var i = 0; i < n; i += W) { var sm = 0, c = 0; for (var j = i; j < Math.min(n, i + W); j += 4) { var v = (bin.charCodeAt(2 * j) & 255) | ((bin.charCodeAt(2 * j + 1) & 255) << 8); if (v > 32767) v -= 65536; sm += v * v; c++; } var r0 = Math.sqrt(sm / Math.max(1, c)); out.push(r0); mx.push(r0); } mx.sort(function (a, b) { return a - b; }); var top = mx[Math.floor(mx.length * 0.92)] || 1; for (var k = 0; k < out.length; k++) out[k] = Math.min(1, out[k] / top); for (var k2 = 1; k2 < out.length - 1; k2++) out[k2] = (out[k2 - 1] + 2 * out[k2] + out[k2 + 1]) / 4; return out; }
  var TTSV = true,   // v4.18 (эзэн 16:50 «утсан дээр Leda биш»): жинхэнэ сайтад ч Leda
      AUD = null, AUDOK = false, PCM = {}, PCMK = [];
  /* v4.13 (эзэн 12-31 10:21 «компьютер дээр хоолой зүгээр, утсан дээр AI тэнэг хоолой»): iPhone-д WebAudio найдваргүй тул
     нэг <audio> элементийг анхны хүрэлтээр «нээж», дараа нь Leda-гийн WAV-ийг түүгээр тоглуулна (дуугүй горимд ч сонсогдоно). */
  function wavUrl(bin, sr) {
    var n = bin.length, buf = new ArrayBuffer(44 + n), v = new DataView(buf), w = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true);
    var u8 = new Uint8Array(buf, 44); for (var j = 0; j < n; j++) u8[j] = bin.charCodeAt(j) & 255;
    return g.URL.createObjectURL(new g.Blob([buf], { type: 'audio/wav' }));
  }
  function audUnlock() {
    try { if (AUDOK) return; if (!AUD) { AUD = new g.Audio(); AUD.setAttribute('playsinline', ''); AUD.preload = 'auto'; }
      AUD.src = wavUrl(String.fromCharCode.apply(null, new Array(1600).fill(0)), 16000); var pr = AUD.play(); AUDOK = true; if (pr && pr.catch) pr.catch(function () { AUDOK = false; }); } catch (e) {}
  }
  if (TTSV) { try { doc.addEventListener('pointerdown', audUnlock, true); doc.addEventListener('touchend', audUnlock, true); doc.addEventListener('click', audUnlock, true); } catch (e) {} }
  function vdiag(t) { try { var x = $('tu-vd'); if (!x) { x = doc.createElement('div'); x.id = 'tu-vd'; x.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;font:12px sans-serif;background:rgba(0,0,0,.55);color:#fff;padding:3px 8px;border-radius:8px;pointer-events:none'; doc.body.appendChild(x); } x.textContent = 'Хоолой: ' + t; } catch (e) {} }   // туршилтын шалгалт
  function sess(t) { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} }   // v4.21 (эзэн 01:56 «дуу байхгүй»): iPhone-д микрофоны дараа ч, дуугүй горимд ч Кристагийн дуу чанга яригчаар гарна
  function pcmPlay(b64, rate, text, then) {
    try {
      if (!AUD) audUnlock(); if (!AUD) return false;
      var bin = g.atob(b64), n = bin.length >> 1; if (n < 200) return false;
      var sr = rate || 24000, dur = n / sr * 1000, e1 = lipPlan(text, 1).end || dur, r = Math.max(0.5, Math.min(1.8, e1 / dur));
      var url = wavUrl(bin, sr), done = false, started = false;
      var env = null; try { env = envOf(bin); } catch (e) {}
      function fin() { if (done) return; done = true; ENV = null; try { g.URL.revokeObjectURL(url); } catch (e) {} talking(false); if (then) then(); }
      AUD.onended = fin; AUD.onerror = function () { if (!started) { done = true; fallback(); } else fin(); };
      AUD.onplaying = function () { if (started) return; started = true; vdiag('Leda'); EMO = emoOf(text); ENV = env ? { a: env, r: r } : null; talking(true, text, r); g.setTimeout(fin, dur + 2500); };
      function fallback() { try { g.URL.revokeObjectURL(url); } catch (e) {} sayPhone(text, then); }
      try { g.speechSynthesis.cancel(); } catch (e) {}
      sess('playback'); AUD.src = url; var pr = AUD.play(); if (pr && pr.catch) pr.catch(function (er) { vdiag('утас: ' + ((er && er.name) || 'алдаа')); if (!started && !done) { done = true; fallback(); } });
      return true;
    } catch (e) { return false; }
  }
  function say(text, then) {
    if (!AV.on && TTSV) { var pc0 = (st.pcm && st.pcmFor === text) ? st.pcm : PCM[text]; if (st.pcmFor === text && st.pcm) { PCM[text] = st.pcm; PCMK.push(text); if (PCMK.length > 12) delete PCM[PCMK.shift()]; st.pcm = null; }   // ▶ дахин сонсоход ч Leda
      if (pc0 && pcmPlay(pc0, st.pcmRate, text, then)) return;
      if (!pc0) { sayFetch(text, then); return; }   // v4.14 (12-31 11:24): мэндчилгээ, «▶ Сонсох» г.м. өгүүлбэрийг серверээс Leda-гаар авна
      vdiag('утас: тоглуулж чадсангүй'); }
    sayPhone(text, then);
  }
  function sayFetch(text, then) {
    var over = false, tm = g.setTimeout(function () { over = true; vdiag('утас: сервер удаан'); sayPhone(text, then); }, 7000);
    api('say', { text: text }).then(function (r) {
      if (over) return; g.clearTimeout(tm);
      if (r && r.pcm) { PCM[text] = r.pcm; PCMK.push(text); if (PCMK.length > 12) delete PCM[PCMK.shift()]; if (pcmPlay(r.pcm, r.rate || 24000, text, then)) return; }
      vdiag('утас: ' + ((r && r.error) || 'серверээс дуу ирээгүй')); sayPhone(text, then);
    });
  }
  function sayPhone(text, then) {
    if (AV.on && st.pcm && st.pcmFor === text) { var pc = st.pcm; st.pcm = null; AV.text = text; var cd = $('tu-cards'); if (cd) cd.style.visibility = 'hidden'; if (avSay(pc, st.pcmRate, then)) return; if (cd) cd.style.visibility = ''; }   // v4.11: хадмал/карт дуу эхэлтэл нуугдана
    var done = false; function fin() { if (done) return; done = true; talking(false); if (then) then(); }
    try {
      g.speechSynthesis.cancel(); EMO = emoOf(text);
      var u = new g.SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = st.lv === 'A1' ? 0.82 : st.lv === 'A2' ? 0.88 : 0.95; if (VOICE) { u.voice = VOICE; u.lang = VOICE.lang; } u.pitch = 1.05;
      u.onstart = function () { talking(true, text, u.rate); }; u.onend = fin; u.onerror = fin;
      u.onboundary = function (ev) { try { if (lip && ev && ev.name !== 'sentence' && lip.P.pos[ev.charIndex] != null) lip.t0 = Date.now() - lip.P.pos[ev.charIndex]; } catch (x) {} };   // үг бүрийн эхэнд амыг дахин тааруулна
      talking(true, text, u.rate); g.speechSynthesis.speak(u);
      var guard = function () { try { if (g.speechSynthesis.speaking) return g.setTimeout(guard, 400); } catch (e) {} fin(); };   // Криста ярьж байхад микрофон асахгүй (эзний PDF II.2)
      g.setTimeout(guard, 1500 + text.split(/\s+/).length * 520);   // onend ирэхгүй хөтөчид
    } catch (e) { fin(); }
  }
  /* ---------- дуу бичлэг (MediaRecorder + чимээгүй болохыг илрүүлэх; бүх утсанд) ---------- */
  var MR = g.MediaRecorder, AC = g.AudioContext || g.webkitAudioContext, mic = { stream: null, ctx: null, an: null };
  function recOk() { return !!(MR && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function pickMime() { var l = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac', 'audio/ogg;codecs=opus']; for (var i = 0; i < l.length; i++) { try { if (MR.isTypeSupported && MR.isTypeSupported(l[i])) return l[i]; } catch (e) {} } return ''; }
  function status(t) { var s = $('tu-st'); if (s) s.textContent = t || ''; }
  function micOpen() {
    if (mic.stream) return Promise.resolve(mic.stream);
    sess('play-and-record');
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (s) {
      mic.stream = s;
      try { if (AC) { mic.ctx = mic.ctx || new AC(); var src = mic.ctx.createMediaStreamSource(s); mic.src = src; mic.an = mic.ctx.createAnalyser(); mic.an.fftSize = 1024; src.connect(mic.an); } } catch (e) { mic.an = null; }
      return s;
    });
  }
  function micStop() {   // v4.1 (эзэн 16:34 «hotsrood»): зөвхөн микрофоныг хаана, AudioContext-ыг үлдээнэ — iPhone шинэ AudioContext-ыг товшилтгүй асаадаггүй тул дуу хэмжигч унтарч 15 сек хүлээдэг байсан
    try { if (mic.src) mic.src.disconnect(); } catch (e) {} try { if (mic.stream) mic.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} mic.stream = null; mic.src = null; mic.an = null;
  }
  function micClose() { try { if (mic.stream) mic.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} try { if (mic.ctx) mic.ctx.close(); } catch (e) {} mic = { stream: null, ctx: null, an: null }; }
  function stopRec(send) { var r = st.rec; if (!r) return; r.send = !!send; if (r.sr) { try { if (send) r.sr.stop(); else r.sr.abort(); } catch (e) {} return; } try { if (r.mr.state !== 'inactive') r.mr.stop(); } catch (e) {} }
  /* v4.25 (эзэн 19:10 «ярингуут л бичгээр гараад»): хөтчийн яриа таних (үнэгүй) — ярих зуур үг нүүрэн дээр бичигдэж, дуусмагц текстээр шууд илгээнэ.
     Хөтөч дэмжихгүй эсвэл алдаа гарвал хуучин дуу бичлэгийн арга руу шилжинэ. */
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var SR = IOS ? null : (g.SpeechRecognition || g.webkitSpeechRecognition);   // v4.29 (эзэн 19:27 «Криста ярьж байгаа боловч сонсогдохгүй»): iPhone-д яриа таних нь дууг чихний жижиг чанга яригч руу шилжүүлдэг — iPhone-д бичлэгийн арга
  function listenSR() {
    var rec; try { rec = new SR(); } catch (e) { st.noSR = true; return listen(); }
    rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = !/Android/i.test(navigator.userAgent || '');   // Android-д continuous давхардуулдаг rec.maxAlternatives = 1;
    var R = { sr: rec, send: true, t0: Date.now(), last: Date.now(), text: '', fin: '', timer: null, err: '' };
    st.rec = R; $('tu-call').className = 'tu-call listening'; mouth('smile'); eyes('soft'); head('nod', 420);
    setState('listen'); micLabel(true); status('Англиар яриарай. Дуусмагц өөрөө илгээнэ.'); capSet('', ''); capSet('', 'me');
    rec.onresult = function (e) {
      var fin = '', tmp = '';
      for (var i = 0; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else tmp += t; }
      R.fin = fin; R.text = (fin + ' ' + tmp).replace(/\s+/g, ' ').trim(); R.last = Date.now();
      if (R.text) capSet(R.text, 'me');   // ярих зуур бичигдэнэ
    };
    rec.onerror = function (e) { R.err = (e && e.error) || 'x'; };
    rec.onend = function () {
      g.clearInterval(R.timer); if (st.rec === R) st.rec = null; micLabel(false); var c = $('tu-call'); if (c) c.className = 'tu-call';
      var txt = R.text.trim();
      if (!txt) st.srMiss = (st.srMiss || 0) + 1; else st.srMiss = 0;
      if ((R.err && R.err !== 'no-speech' && R.err !== 'aborted') || st.srMiss >= 2) { st.noSR = true; if (R.send && !st.over) { status(''); return listen(); } }   // v4.28: яриа таних ажиллахгүй бол дуу бичлэгийн арга руу
      if (!R.send || st.over) { setState(st.expect ? 'retry' : 'ready'); return; }
      if (!txt) { capSet('', ''); setState(st.expect ? 'retry' : 'ready'); status('Сонсогдсонгүй. Микрофон дээр дарж дахин хэлээрэй.'); return; }
      send(txt, true);
    };
    R.timer = g.setInterval(function () {
      var now = Date.now();
      if (R.text && now - R.last > (st.lv === 'A1' || st.lv === 'auto' ? 1700 : 1400)) stopRec(true);   // ярьж дуусаад богино чимээгүй → илгээнэ
      else if (!R.text && now - R.t0 > 9000) { R.send = false; stopRec(false); status('Сонсогдсонгүй. Микрофон дээр дарж хэлээрэй.'); }
      else if (now - R.t0 > 30000) stopRec(true);
    }, 100);
    try { rec.start(); } catch (e) { g.clearInterval(R.timer); st.rec = null; st.noSR = true; listen(); }
  }
  function listen() {
    if (st.busy || st.over || st.rec) return;
    if (SR && !st.noSR) { try { g.speechSynthesis.cancel(); } catch (e) {} talking(false); return listenSR(); }
    if (!recOk()) { try { var cds = $('tu-cards'); if (cds && !$('tu-howc') && g.ZTTIab && g.ZTTIab.inApp && g.ZTTIab.inApp() && g.ZTTIab.how) cds.insertAdjacentHTML('afterbegin', '<section class="tu-k" id="tu-howc"><p class="tu-kl">Дуугаар ярих бол</p>' + g.ZTTIab.how() + '<p>Одоохондоо доор англиар бичээрэй.</p></section>'); } catch (e0) {}   // 2027-01-02 эзэн: апп дотор заавар шууд
      kb(true); status((g.ZTTIab && g.ZTTIab.inApp && g.ZTTIab.inApp()) ? 'Фэйсбүүк дотор микрофон ажиллахгүй. Дуугаар ярих бол дэлгэцийн баруун дээд буланд байгаа ⋯ товчийг дараад «Гадны хөтчөөр нээх» гэснийг сонгоорой. Одоохондоо англиар бичээрэй.' : 'Энэ хөтөч бичлэг хийж чадахгүй байна. Англиар бичээрэй.'); return; }
    try { g.speechSynthesis.cancel(); } catch (e) {} talking(false);
    micOpen().then(function (stream) {
      if (st.over || st.busy || st.rec) return;
      try { if (mic.ctx && mic.ctx.state === 'suspended') mic.ctx.resume(); } catch (e) {}
      var mime = pickMime(), mr; try { mr = mime ? new MR(stream, { mimeType: mime, audioBitsPerSecond: 48000 }) : new MR(stream); } catch (e) { try { mr = new MR(stream); } catch (e2) { kb(true); status('Бичлэг эхэлсэнгүй. Англиар бичээрэй.'); return; } }
      var R = { mr: mr, chunks: [], send: true, t0: Date.now(), heard: false, last: Date.now(), timer: null, max: 0, dead: false };
      st.rec = R; $('tu-call').className = 'tu-call listening'; mouth('smile'); eyes('soft'); head('nod', 420);   // сонсож эхлэхдээ инээмсэглэж дохино
      setState('listen'); micLabel(true); status('Ярьж дуусаад ✔ дарна уу.');
      mr.ondataavailable = function (e) { if (e.data && e.data.size) R.chunks.push(e.data); };
      mr.onstop = function () {
        micStop();   // iPhone: микрофон нээлттэй байхад дуу чихний жижиг чанга яригч руу шилжиж намсдаг (эзэн 15:32) — бичлэг бүрийн дараа хаана
        g.clearInterval(R.timer); st.rec = null; micLabel(false); var c = $('tu-call'); if (c) c.className = 'tu-call'; if (!R.send) setState(st.expect ? 'retry' : 'ready');
        if (!R.send || st.over) return;
        if (!R.heard) { setState(st.expect ? 'retry' : 'ready'); status('Сонсогдсонгүй. Микрофон дээр дарж дахин хэлээрэй.'); return; }
        var blob = new Blob(R.chunks, { type: (mr.mimeType || mime || 'audio/webm').split(';')[0] });
        if (blob.size < 1500) { setState(st.expect ? 'retry' : 'ready'); status('Сонсогдсонгүй. Микрофон дээр дарж дахин хэлээрэй.'); return; }
        var fr = new FileReader(); fr.onload = function () { sendAudio(String(fr.result).split(',')[1] || '', blob.type); }; fr.readAsDataURL(blob);
      };
      var buf = mic.an ? new Uint8Array(mic.an.fftSize) : null;
      R.timer = g.setInterval(function () {
        var now = Date.now();
        if (buf && !R.dead) { mic.an.getByteTimeDomainData(buf); var sum = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; } var rms = Math.sqrt(sum / buf.length); if (rms > R.max) R.max = rms; if (rms > 0.02) { R.heard = true; R.last = now; }
          if (now - R.t0 > 1500 && R.max < 0.002) { R.dead = true; R.heard = true; status('Таныг сонсож байна… Ярьж дуусаад микрофон дээр дарна уу.'); } }   // дуу хэмжигч ажиллахгүй (зарим утас): гараар эсвэл 15 сек
        if (!buf) { R.dead = true; R.heard = true; }
        if (!R.dead && R.heard && now - R.last > (st.lv === 'A1' || st.lv === 'auto' ? 1800 : 1500)) stopRec(true);   // v4.32 (эзэн 20:46 «маш их хүлээж»)   // v4.24: хүлээлт богиносов   // түгдрэхэд таслахгүй (эзний PDF II.1)
        else if (!R.dead && !R.heard && now - R.t0 > 9000) { R.send = false; stopRec(false); status('Сонсогдсонгүй. Микрофон дээр дарж хэлээрэй.'); }
        else if (now - R.t0 > (R.dead ? 15000 : 30000)) stopRec(true);
      }, 100);
      try { mr.start(250); } catch (e) { g.clearInterval(R.timer); st.rec = null; kb(true); status('Бичлэг эхэлсэнгүй. Англиар бичээрэй.'); }
    }, function () { st.auto = false; setState(st.expect ? 'retry' : 'ready'); kb(true); status('Микрофоны зөвшөөрөл өгөөгүй байна. Хөтчийн тохиргооноос зөвшөөрөөд микрофон дээр дарна уу, эсвэл бичээрэй.'); });
  }
  /* ---------- сүүлд үзсэн хичээл + хичээлийн алдаа (эзэн 12:35: эхлээд түүнийг дадлагажуулна) ---------- */
  function studyLoad() {
    var prog = ls('ztt:l2:prog') || {}, done = prog.done || {}, tm = {};   // v4.4 (эзэн 18:18): дуусгаагүй, эхэлсэн хичээлийг ч олно
    var stamp = function (v) { var t = 0; (function f(x, d) { if (d > 3 || x == null) return; if (typeof x === 'number' && x > 1.5e12 && x < 4e12) t = Math.max(t, x); else if (typeof x === 'object') Object.keys(x).forEach(function (k) { f(x[k], d + 1); }); })(v, 0); return t; };
    [prog.done, prog.pos, prog.res, prog.att].forEach(function (m) { if (m && typeof m === 'object') Object.keys(m).forEach(function (k) { if (!/^(a2_|b1_|b2_)?u\d{1,2}_\d{1,2}$/.test(k) || !m[k]) return; tm[k] = Math.max(tm[k] || 0, stamp(m[k]), typeof m[k] === 'number' ? m[k] : 0, 1); }); });
    var ids = Object.keys(tm); ids.sort(function (a, b) { return tm[b] - tm[a]; }); ids = ids.filter(function (k) { return !/_9$|^u0_0$/.test(k); });
    var hm = /[#&](lesson|gr)=([a-z0-9_]{2,20})/.exec(location.hash || ''), fl = hm && hm[1] === 'lesson' ? hm[2] : '', fg = hm && hm[1] === 'gr' ? hm[2] : '';   // хичээлийн төгсгөл / Дүрмийн сангаас ирсэн
    if (fl) ids = [fl].concat(ids.filter(function (k) { return k !== fl; }));
    ids = ids.slice(0, fg ? 1 : 6);   // v4.5: сүүлд үзсэн 6 хичээлээс сонгоно
    var mk = ls('ztt_mistakes_v1'), miss = [];
    if (mk && mk.items) miss = Object.keys(mk.items).map(function (k) { return mk.items[k]; }).filter(function (x) { return x && x.en && /[A-Za-z]/.test(x.en); })
      .sort(function (a, b) { return (b.count || 0) - (a.count || 0) || (b.last || 0) - (a.last || 0); }).slice(0, 6).map(function (x) { return String(x.en).replace(/\*\*/g, '').slice(0, 80); });
    var files = {}; ids.forEach(function (k) { var m = /^(a2|b1|b2)_/.exec(k); files[m ? m[1] + '_index.json' : 'index.json'] = 1; });
    var base = /\/preview\//.test(location.pathname) ? '../lessons2/' : 'lessons2/', bolds = function (t, p) { String(t || '').replace(/\*\*([^*]{1,60})\*\*/g, function (_, x) { if (p.length < 6 && p.indexOf(x) < 0) p.push(x); }); return p; };
    var gp = fg ? fetch('libs/grammar.json').then(function (r) { return r.json(); }).then(function (d) { var it = (d.items || []).filter(function (x) { return x.id === fg; })[0]; if (!it) return null; var p = bolds(it.title, []); bolds(it.alt, p); return { t: 'Дүрэм: ' + String(it.title).replace(/\*\*/g, '').slice(0, 72), p: p }; }).then(null, function () { return null; }) : Promise.resolve(null);
    return Promise.all([gp].concat(Object.keys(files).map(function (f) { return fetch(base + f).then(function (r) { return r.json(); }).then(null, function () { return null; }); }))).then(function (all) {
      var g0 = all.shift(), by = {}; all.forEach(function (d) { (d && d.lessons || []).forEach(function (l) { by[l.id] = l; }); });
      var lessons = ids.map(function (k) { var l = by[k]; if (!l) return null; var p = [];
        (l.canDo || []).forEach(function (c) { String(c).replace(/\*\*([^*]{1,60})\*\*/g, function (_, x) { if (p.length < 6 && p.indexOf(x) < 0) p.push(x); }); });
        return { id: k, t: String(l.title || '').slice(0, 80), p: p }; }).filter(Boolean);
      st.recent = lessons.slice();
      if (st.lesson) { var sel = lessons.filter(function (x) { return x.id === st.lesson; })[0]; if (sel) lessons = [sel].concat(lessons.filter(function (x) { return x !== sel; })); }
      lessons = lessons.slice(0, 2);
      if (g0) lessons.unshift(g0);
      st.study = { lessons: lessons, miss: miss };
    }, function () { st.study = { lessons: [], miss: miss }; });
  }
  function face() {   // v4.8: эзний AI хувилбар «Криста» (эзэн 12-29 16:15), кадрууд FR_HAVE-ээс
    var im = Object.keys(FR_HAVE).map(function (k) { return '<img class="mia-m' + (k === 'rest' ? ' on' : '') + '" data-v="' + k + '" src="' + FR_HAVE[k] + '" alt="" width="640" height="640">'; }).join('');
    var ey = Object.keys(EYE_HAVE).map(function (k) { return '<img class="cr-eye" data-e="' + k + '" src="icons/crysta_e_' + k + '.webp" alt="" width="295" height="200">'; }).join('');
    return '<div class="cr-face" role="img" aria-label="Багш Криста"><div class="cr-in"><div class="cr-hd">' + im + '<canvas class="cr-gl" width="640" height="640"></canvas>' + ey + '</div></div><div class="cr-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>';
  }
  /* ---------- эхлэх дэлгэц: 4 горим ---------- */
  function lessonTitle() { var L0 = st.study && st.study.lessons ? st.study.lessons.filter(function (x) { return x.id; })[0] : null; return L0 ? L0.t : ''; }
  var TOPICS = [['free', 'Юу ч хамаагүй'], ['me', 'Өөрийн тухай'], ['work', 'Ажил'], ['family', 'Гэр бүл'], ['day', 'Өдөр тутам'], ['food', 'Хоол'], ['travel', 'Аялал'], ['city', 'Хот, нутаг'], ['film', 'Кино, ном, хөгжим'], ['plans', 'Төлөвлөгөө']];
  function whatHtml(lt) {   // v4.4 (эзэн 18:18 «яг юу ярихаа тодорхой болго»): сонгосон горимд Криста яг юу хийхийг хэлнэ
    var m = st.mode, x = '';
    if (m === 'daily') x = '<b>Юу хийх вэ:</b> өмнө нь алдсан өгүүлбэрээ Криста шинэ асуултаар дахин хэлүүлнэ, дараа нь ' + (lt ? '«' + esc(lt) + '» хичээлийнхээ 1–2 хэллэгийг хэрэглэнэ' : 'өдрийнхөө тухай ярина') + '. 5 минут, 6–8 хариулт.';
    else if (m === 'lesson') x = lt ? '<b>Юу хийх вэ:</b> хичээлд сурснаа <b>илүү гүнзгий</b> дадлагажуулна: хичээлийн хэллэг, дүрмийг өөрийн амьдралын шинэ нөхцөлд хэрэглэж, урт хариулт өгч, Кристагаас өөрөө асууна.' +
      (st.recent && st.recent.length > 1 ? '<label class="tu-lvl" style="display:block;margin-top:10px">Аль хичээлээ? <select id="tu-les">' + st.recent.map(function (l) { return '<option value="' + esc(l.id) + '"' + (l.t === lt ? ' selected' : '') + '>' + esc(l.t) + '</option>'; }).join('') + '</select></label>' : '<br>Хичээл: «' + esc(lt) + '»') : '<b>Юу хийх вэ:</b> хичээл үзсэн тэмдэглэл энэ төхөөрөмжид олдсонгүй. Хичээлийн алхам бүрийн доорх «Кристатай ярьж дадлагажих» товчоор орвол тухайн хичээлээр ярина.';
    else if (m === 'free') x = '<b>Юу ярих вэ:</b> сэдвээ сонгоорой. Криста таны тухай асууж, та ч бас Кристагаас асууна.<div class="tu-tp" style="margin-top:8px">' + TOPICS.map(function (t) { return '<button type="button" class="tu-chip" data-tp="' + t[0] + '" aria-pressed="' + (st.tp === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
    else if (m === 'scene') x = '<b>Юу хийх вэ:</b> доороос нөхцөлөө сонгоно. Криста тэр газрын ажилтан болж, та өөрийнхөөрөө ярина. Жишээ нь таксинд хаашаа явахаа хэлнэ.';
    else if (m === 'fix') x = '<b>Юу хийх вэ:</b> өмнө нь засуулсан өгүүлбэрүүдээ Криста шинэ асуултаар нэг нэгээр нь хэлүүлнэ. Зөв хэлбэл дараагийнх руу шилжинэ.';
    return x ? '<p class="tu-p" style="margin:0">' + x + '</p>' : '';
  }
  function goLabel(lt) {   // v4.5 (эзэн 19:05 «үүнийг тодорхой болгоё»): товч нь яг юу хийхийг хэлнэ
    var m = st.mode, t = TOPICS.filter(function (x) { return x[0] === st.tp; })[0];
    if (m === 'lesson') return '📞 ' + (lt ? 'Хичээлээрээ Кристатай ярих' : 'Кристатай ярих');
    if (m === 'free') return '📞 ' + (t && st.tp !== 'free' ? '«' + t[1] + '» сэдвээр ярих' : 'Кристатай чөлөөтэй ярих');
    if (m === 'scene') { var sc = (SCN || []).filter(function (x) { return x.id === st.scene; })[0]; return '📞 ' + (sc ? '«' + sc.t + '» нөхцөлөөр ярих' : 'Нөхцөлөө сонгоод ярих'); }
    if (m === 'fix') return '📞 Алдаагаа Кристатай засах';
    if (m === 'daily') return '⏱️ Өнөөдрийн 5 минутыг эхлэх';
    return '📞 Кристатай ярьж эхлэх';
  }
  function goSync() { var g0 = $('tu-go'); if (g0) g0.innerHTML = goLabel(lessonTitle()); }
  /* ---------- «Кристатай ярья» (crysta.gs, эзэн 12-31): хичээлийн Криста эрхэд багтсан; чөлөөт яриа 6 сард 59 900₮ ---------- */
  function tg(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '₮'; }
  function cryBox() {
    var c = me && me.crysta; if (!c || !me || me.kind === 'staff') return '';
    var pr = tg(c.price), btn = function (t) { return '<a class="tu-btn tu-pri" href="index.html?pay=cry#une" style="margin-top:10px;display:inline-block">' + t + '</a>'; };   /* 2027-01-01 эзэн: эрх авах бүх товч нүүр хуудасны нэг газар */
    if (c.pending && !c.active) return '<div class="tu-card tu-cry"><h2>🎙 Кристатай ярья</h2><p class="tu-p">Таны захиалгын код: <b>' + esc(c.pending) + '</b>. Төлбөрөө шилжүүлмэгц эрх тань нээгдэнэ.</p>' + btn('Төлбөрийн мэдээлэл') + '</div>';
    if (c.active) return '<p class="tu-note tu-cry">🎙 <b>Кристатай ярья</b> эрх: ' + esc(c.until) + ' хүртэл (' + c.days + ' хоног үлдсэн).' + (c.renew ? '<br>' + btn('6 сараар сунгах — ' + pr) + '<span id="tu-crypay"></span>' : '') + '</p>';
    if (!me.payOpen) return '';   /* 2027-01-01 эзэн: хичээлийн эрхгүй хүн ч «Кристатай ярья»-г авна (сервер cryOrder_ зөвшөөрдөг) */
    return '<div class="tu-card tu-cry"><h2>🎙 Кристатай ярья</h2><p class="tu-p">Хичээл бүрийн төгсгөлд Кристатай ярих нь <b>хичээл худалдан авсан эрхэд багтсан</b>.<br><b>Хичээлээс гадуур</b> хүссэн сэдвээрээ Кристатай чөлөөтэй ярих бол энэ эрхийг аваарай.</p>' +
      '<p class="tu-p"><b>6 сар — ' + pr + '</b><br>Өдөр бүр ярина.' + (me.trial && !me.left ? '' : ' Эхлээд 5 минут үнэгүй туршаад үзээрэй.') + '</p>' + btn('Кристатай ярих эрх авах') + '<div id="tu-crypay"></div></div>';
  }
  doc.addEventListener('click', function (e) {   // 2027-01-01: «Хуулах» (төлбөрийн мэдээлэл)
    var b = e.target.closest && e.target.closest('#tu-crypay button[data-copy], #tu-lespay button[data-copy]'); if (!b) return;
    var v = b.getAttribute('data-copy'), t0 = b.textContent, ok = function () { b.textContent = 'Хуулагдлаа ✓'; setTimeout(function () { b.textContent = t0; }, 1500); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v).then(ok, function () { fb(); }); return; } } catch (x) {}
    fb(); function fb() { try { var ta = doc.createElement('textarea'); ta.value = v; ta.style.position = 'fixed'; ta.style.opacity = '0'; doc.body.appendChild(ta); ta.select(); doc.execCommand('copy'); ta.remove(); ok(); } catch (x) {} }
  });
  /* 2027-01-01 эзэн «бүх газар адил»: төлбөрийн хэсэг нэг загвар — хичээлийн эрх, «Кристатай ярья» хоёуланд (index.html?pay=les#une-тэй ижил) */
  function payHtml(y, code, lead, paidBtn) {
    var R = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:#F1F5FB;border-radius:12px;flex-wrap:wrap;margin:0 0 8px',
      CB = function (v) { return '<button type="button" class="tu-btn" data-copy="' + esc(String(v)) + '" style="min-height:36px;padding:4px 14px">Хуулах</button>'; },
      row = function (k, v, c) { return '<div style="' + R + '"><span class="tu-mute">' + k + '</span><b style="font-size:17px">' + v + '</b>' + (c ? CB(c) : '') + '</div>'; },
      all = 'Банк: ' + y.bank + '\nДанс: ' + y.account + '\nХүлээн авагч: ' + y.accountName + '\nДүн: ' + y.amount + '\nГүйлгээний утга: ' + code;
    return '<div class="tu-pay" style="margin-top:12px;line-height:1.6"><h3 style="margin:0 0 8px">Шилжүүлэх данс</h3>' +
      '<p class="tu-p" style="margin:0 0 10px;border-left:4px solid #DC2626;padding:8px 10px;background:#FEF2F2;border-radius:6px"><b>Анхаар:</b> Zero to Talk дансны дугаараа Facebook-ийн чат, мессеж, утсаар хэзээ ч явуулдаггүй. Зөвхөн энэ хуудсанд харагдах «' + esc(y.accountName) + '» нэртэй дансанд төлнө үү. Шилжүүлэхийн өмнө банкныхаа апп дээр хүлээн авагчийн нэр таарч байгааг шалгаарай.</p>' +
      row('Банк', esc(y.bank)) + row('Данс', esc(y.account), y.account) + row('Хүлээн авагч', esc(y.accountName), y.accountName) + row('Дүн', tg(y.amount), y.amount) +
      '<button type="button" class="tu-btn" data-copy="' + esc(all) + '" style="width:100%;margin:2px 0 12px">Бүх мэдээллийг нэг дор хуулах</button>' +
      '<h3 style="margin:4px 0 6px">Гүйлгээний утга</h3><p class="tu-p" style="margin:0 0 6px">Гүйлгээний утгад <b>зөвхөн энэ код, утсаа</b> бичээрэй:</p>' +
      '<div style="display:flex;align-items:center;gap:10px;margin:0 0 10px"><span style="font-size:26px;font-weight:800;color:#B42318;letter-spacing:.5px">' + esc(code) + '</span>' + CB(code) + '</div>' +
      '<p class="tu-mute">' + lead + ' Орой 22:00-аас хойш шилжүүлсэн бол маргааш өглөө нээгдэнэ. Нээгдмэгц цахим шуудангаар мэдэгдэнэ.' + (y.phone ? ' Асуух зүйл байвал: <b>' + esc(y.phone) + '</b>' : '') + '</p>' +
      (paidBtn ? '<button type="button" class="tu-btn tu-pri" id="tu-lespaid" style="margin-top:6px">Шилжүүлсэн</button><p class="tu-mute" id="tu-lespmsg" role="status"></p>' : '') + '</div>';
  }
  function mainApi(action, data) {   // үндсэн сервер (app.js-тэй ижил action)
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    var body = { action: action, token: token() }; Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, message: 'Интернэт холболт тасарлаа. Дахин оролдоорой.' }; });
  }
  function lesBuy(b) {   // «Хичээлийн эрх авах» — өөр хуудас руу явахгүй, төлбөрийн мэдээлэл энд шууд гарна
    var box = $('tu-lespay'); if (!box) return; if (b) b.disabled = true; box.innerHTML = '<p class="tu-mute">Түр хүлээнэ үү…</p>';
    var ref = null; try { ref = g.localStorage.getItem('ztt:ref'); } catch (e) {}
    mainApi('order', ref ? { ref: ref } : {}).then(function (r) {
      if (b) b.disabled = false; box = $('tu-lespay'); if (!box) return;
      if (!r || !r.ok || !r.pay) { box.innerHTML = '<p class="tu-note">' + esc((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.') + '</p>'; return; }
      box.innerHTML = (Number(r.off) ? '<p class="tu-note">Найзын урилгаар ' + tg(r.off) + ' хямдарсан.</p>' : '') + payHtml(r.pay, r.code, 'Мөнгөө шилжүүлсний дараа «Шилжүүлсэн» товчийг дарна уу. Бид төлбөрийг шалгаад хичээлийн насан туршийн эрхийг тань ихэвчлэн 1 цагийн дотор нээнэ.', true);
      try { box.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    });
  }
  function lesPaid(b) {
    b.disabled = true; b.textContent = 'Илгээж байна…'; var m = $('tu-lespmsg');
    mainApi('orderPaid').then(function (r) {
      b.textContent = 'Шилжүүлсэн';
      if (r && r.ok) { b.style.display = 'none'; if (m) m.textContent = 'Баярлалаа. Бид төлбөрийг шалгаад ихэвчлэн 1 цагийн дотор нээнэ. Орой 22:00-аас хойш бол маргааш өглөө нээгдэнэ. Нээгдмэгц имэйлээр мэдэгдэнэ.'; }
      else { b.disabled = false; if (m) m.textContent = (r && r.message) || 'Илгээж чадсангүй. Дахин дарна уу.'; }
    });
  }
  function lesBtn() { return me && me.payOpen ? '<a class="tu-btn tu-pri" href="index.html?pay=les#une">Хичээлийн эрх авах</a>' : ''; }
  function iabCard() {   // 2027-01-01 эзэн (бичлэг): Facebook/Instagram дотроос микрофон ажиллахгүй — дуугаар ярих бол Safari/Chrome-д нээх алхмыг хуудсын эхэнд тод харуулна
    try {
      if (!g.ZTTIab || !g.ZTTIab.inApp || !g.ZTTIab.inApp() || $('tu-iab')) return;
      var bx = doc.createElement('div'); bx.id = 'tu-iab';
      if (g.ZTTIab.step(bx, 'Дуугаар ярих бол')) { var gb = $('tu-go'), nx = gb && gb.nextElementSibling, h = root.querySelector('.tu-hero') || root.firstChild;   // 2027-01-02: эхлэх товчны доор (энд бичиж ярьж болно)
        if (gb && gb.parentNode) gb.parentNode.insertBefore(bx, nx ? nx.nextSibling : gb.nextSibling); else root.insertBefore(bx, h ? h.nextSibling : root.firstChild); }
    } catch (e) {}
  }
  function payAuto() {
    iabCard();   // ?buy=1 → хичээлийн төлбөр, ?cry=1 эсвэл хүлээгдэж буй захиалга → Кристагийн төлбөр шууд харагдана
    try {
      var q = g.location.search;
      if (/[?&]buy=1/.test(q) && $('tu-lespay') && !st.lesAuto) { st.lesAuto = 1; lesBuy($('tu-lesbuy')); }
      var c = me && me.crysta;
      if ($('tu-crypay') && !st.cryAuto && ((/[?&]cry=1/.test(q) && $('tu-crybuy')) || (c && c.pending && !c.active))) { st.cryAuto = 1; cryBuy($('tu-crybuy')); if (/[?&]cry=1/.test(q)) $('tu-crypay').scrollIntoView({ block: 'center' }); }
    } catch (e) {}
  }
  function cryBuy(b) {
    var box = $('tu-crypay'); if (b) b.disabled = true; if (box) box.innerHTML = '<p class="tu-mute">Түр хүлээнэ үү…</p>';
    api('crystaBuy').then(function (r) {
      if (b) b.disabled = false; box = $('tu-crypay'); if (!box) return;
      if (!r || !r.ok || !r.pay) { box.innerHTML = '<p class="tu-note">' + esc((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.') + '</p>'; return; }
      var y = r.pay; if (me && me.crysta) me.crysta.pending = r.code;
      box.innerHTML = payHtml(y, r.code, 'Мөнгөө шилжүүлсний дараа бид төлбөрийг шалгаад таны «Кристатай ярья» эрхийг 6 сараар ихэвчлэн 1 цагийн дотор нээнэ.', false);
    });
  }
  function home(msg) {
    var nm = me && me.name ? me.name : '';
    var h = '<h1 class="tu-h">Криста — ярианы багш</h1><div class="tu-hero">' + face() + '<p class="tu-p">Сайн уу! Би <b>Криста</b>, таны AI багш. 💙<br>Надтай англиар ярилцаарай, алдааг тань засаж тусална. 😊</p></div>'   /* эзэн 12-30 07:55 */;
    if (msg) h += '<p class="tu-note" role="status">' + esc(msg) + '</p>';
    if (!token() && !isGuest()) {   // 2027-01-02 эзэн «шууд дар, нэвтэр»: энд нь нэвтэрнэ (апп дотор имэйлээр, бусад газар Google эсвэл имэйлээр)
      var ia = !!(g.ZTTIab && g.ZTTIab.inApp && g.ZTTIab.inApp());
      put(h + '<div class="tu-card"><h2>Нэвтэрч эхлээрэй</h2>' + (ia ? '' : '<a class="tu-btn tu-pri" href="member.html#login">Google бүртгэлээр нэвтрэх</a>') + '<div id="tu-ml"></div></div>');
      var ml = $('tu-ml'); if (ml && g.ZTTMail) g.ZTTMail.form(ml, function () { g.location.reload(); }, ia ? { first: true } : { title: 'Эсвэл имэйлээр нэвтрэх' });
      return;
    }
    if (me && !me.allowed) return put(h + '<p class="tu-note">' + esc(me.message || 'Одоогоор нээгдээгүй байна.') + '</p>');
    if (me && me.trial && !me.left) { put(h + '<div class="tu-in">' + endBox('crysta2') + '</div>');   /* 2027-01-02 16:43 эзэн «андуурахаар байна»: 4 туршилтын ижил төгсгөл (2 товч) */ root.onclick = function (e) { var b = e.target.closest && e.target.closest('button'); if (!b) return; if (b.id === 'tu-crybuy') cryBuy(b); else if (b.id === 'tu-lesbuy') lesBuy(b); else if (b.id === 'tu-lespaid') lesPaid(b); }; payAuto(); return; }   /* 2027-01-01: туршилт дууссан хүнд «Кристатай ярья» худалдан авах хэсэг шууд энд (өмнө нь холбоос нь хоосон хуудас нээдэг байв) */
    var lt = lessonTitle(), nf = (me && me.due) || ((me && me.past && me.past.fixes || 0) + ((st.study && st.study.miss.length) || 0)), sg = me && me.suggest;
    if (sg && sg.type) h += '<div class="tu-sug" role="note"><p><b>Криста:</b> ' + whenMn(sg.when) + ' та «' + esc(sg.type) + '» дээр ' + sg.n + ' удаа алдаа гаргасан. Өнөөдөр хамтдаа давтах уу?</p><button type="button" class="tu-btn tu-pri" id="tu-sugo">Тийм, давтъя</button></div>';
    h += '<button type="button" class="tu-go" id="tu-go">' + goLabel(lt) + '</button>';   // 2027-01-02 эзэн «шууд дар»: эхлэх товч мэндчилгээний шууд доор, сонголтууд доор нь
    h += '<p class="tu-mute" style="text-align:center;margin:6px 0 14px">Сэдэв, шатаа доороос сольж болно.</p>';
    h += cryBox();
    if (st.hashMode === 'daily') h += '<button type="button" class="tu-daily' + (st.mode === 'daily' ? ' on' : '') + '" id="tu-daily"><span class="tu-dt">⏱️</span><span><b>Өнөөдрийн 5 минут</b><small>' + ((me && me.due) ? 'Давтах ' + me.due + ' өгүүлбэр' + (lt ? ' + «' + esc(lt) + '» хичээл' : '') : lt ? '«' + esc(lt) + '» хичээл + чөлөөт асуулт' : 'Өдөр бүрийн богино ярианы дадлага') + '</small></span></button>';
    var cards = [
      ['lesson', '📘', MODES.lesson, lt ? 'Хичээлд сурснаа илүү гүнзгий дадлагажуулна: «' + lt + '» хичээлийн хэллэг, дүрмээр өөрийн амьдралын тухай урт ярина.' : 'Хичээл үзсэнийхээ дараа тэр хичээлээрээ Кристатай ярина. Одоогоор үзсэн хичээл алга.'],
      ['free', '💬', MODES.free, 'Сэдвээ өөрөө сонгоно: ажил, гэр бүл, хоол, аялал… Криста таны тухай асууж, та ч Кристагаас асууна.'],
      ['scene', '🚕', MODES.scene, 'Такси, ресторан, банк зэрэг 20 газар. Криста тэнд ажиллагч болж, та өөрөө үйлчлүүлэгч болно.'],
      ['fix', '✏️', MODES.fix, nf ? 'Өмнө засуулсан ' + nf + ' өгүүлбэрээ Криста шинэ асуултаар зөв хэлүүлнэ.' : 'Кристатай ярихад гарсан алдаа энд хадгалагдаж, дараа нь давтана.']]
      .filter(function (c) { return c[0] === 'free' || c[0] === 'fix' || c[0] === st.hashMode; });   // v4.6 (эзэн 12-29): энд 2 горим; хичээлийн горим хичээлээс (#lesson=) нээгдэнэ
    h += '<div class="tu-modes" role="list">' + cards.map(function (c) { return '<button type="button" role="listitem" class="tu-mode' + (st.mode === c[0] ? ' on' : '') + '" data-mode="' + c[0] + '"><span class="tu-mi" aria-hidden="true">' + c[1] + '</span><span><b>' + esc(c[2]) + (c[0] === 'fix' && nf ? ' <em class="tu-badge" aria-label="' + nf + ' алдаа">' + nf + '</em>' : '') + '</b><small>' + esc(c[0] === 'fix' && nf ? 'Танд засах ' + nf + ' алдаа хуримтлагдсан. Ярианд дахин зөв хэлж бататгана.' : c[3]) + '</small></span></button>'; }).join('') + '</div>';
    h += '<div id="tu-what" class="tu-what" aria-live="polite">' + whatHtml(lt) + '</div>';
    h += '<div id="tu-scn"></div>';
    h += '<label class="tu-lvl">Таны шат: <select id="tu-lv">' + LVS.map(function (x) { return '<option value="' + x[0] + '"' + (st.lv === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>';
    h += '<p style="text-align:center;margin:12px 0 0"><button type="button" class="tu-btn" id="tu-prog">📈 Миний ярианы ахиц</button></p>';
    var pn = me && me.past && me.past.n;
    if (isGuest()) {}   // 17:29 эзэн: туршилтын хичээлийн Кристад тайлбар хэрэггүй
    else if (me && me.trial) h += '<p class="tu-note">Үнэгүй туршилт: Кристатай ' + (me.secs != null && me.secs < 300 ? (me.secs > 0 ? trialLeftMn(me.secs) + ' ярих боломж үлдсэн' : 'үнэгүй хугацаа дууссан') : '5 минут ярина') + '. Цааш суралцахыг хүсвэл гишүүн болж өдөр бүр ярина.</p>';
    h += '<p class="tu-mute" style="margin-top:10px">' + (pn ? 'Та Кристатай ' + pn + ' удаа ярилцсан. ' : '') + (recOk() ? 'Чихэвч зүүвэл илүү сайн сонсогдоно. Криста ярьж дуусмагц микрофон өөрөө асна. Ярьж дуусаад түр завсарлахад таны үг өөрөө илгээгдэнэ.' : 'Энэ хөтөч бичлэг хийж чадахгүй тул хариултаа бичнэ.') +
      (me && me.left != null && !me.trial ? ' Өнөөдөр ' + me.left + ' удаа хариулах боломж үлдсэн.' : '') + '</p>';
    put(h); if (st.mode === 'scene') scenes();
    payAuto();
    $('tu-lv').onchange = function () { st.lv = this.value; lset('ztt:tutor:lv', st.lv); };
    root.onchange = function (e) { if (e.target && e.target.id === 'tu-les') { st.lesson = e.target.value; var sel = (st.recent || []).filter(function (x) { return x.id === st.lesson; })[0]; if (sel && st.study) st.study.lessons = [sel].concat((st.recent || []).filter(function (x) { return x !== sel; })).slice(0, 2); } };
    root.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.id === 'tu-crybuy') return cryBuy(b);
      if (b.id === 'tu-lesbuy') return lesBuy(b);
      if (b.id === 'tu-lespaid') return lesPaid(b);
      if (b.getAttribute('data-tp')) { st.tp = b.getAttribute('data-tp'); var tb = root.querySelectorAll('[data-tp]'); for (var q = 0; q < tb.length; q++) tb[q].setAttribute('aria-pressed', String(tb[q] === b)); goSync(); return; }
      if (b.getAttribute('data-mode')) { st.mode = b.getAttribute('data-mode'); if (st.mode !== 'free') st.tp = 'free'; var bs = root.querySelectorAll('.tu-mode'); for (var i = 0; i < bs.length; i++) bs[i].className = 'tu-mode' + (bs[i] === b ? ' on' : ''); var wb = $('tu-what'); if (wb) wb.innerHTML = whatHtml(lessonTitle()); goSync(); if (st.mode === 'scene') scenes(); else $('tu-scn').innerHTML = ''; }
      else if (b.getAttribute('data-sc')) { st.scene = b.getAttribute('data-sc'); var ss = root.querySelectorAll('[data-sc]'); for (var j = 0; j < ss.length; j++) ss[j].setAttribute('aria-pressed', String(ss[j] === b)); goSync(); }
      else if (b.id === 'tu-prog') progress();
      else if (b.id === 'tu-sugo') { st.mode = 'fix'; start(); }
      else if (b.id === 'tu-daily') { st.mode = 'daily'; start(); }
      else if (b.id === 'tu-go') { if (st.mode === 'scene' && !st.scene) { var f = root.querySelector('[data-sc]'); if (f) { st.scene = f.getAttribute('data-sc'); f.setAttribute('aria-pressed', 'true'); } } start(); }
    };
  }
  /* ---------- «Миний ярианы ахиц» (spec 13–14: зөвхөн бодит бүртгэлээс) ---------- */
  function progress() {
    put('<p class="tu-mute">Ачаалж байна…</p>'); g.scrollTo(0, 0);
    api('history').then(function (r) {
      var h = '<p><button type="button" class="tu-btn" id="tu-back">📞 Кристатай ярих хэсэг рүү</button></p><h1 class="tu-h">Миний ярианы ахиц</h1>';
      if (!r || !r.ok) { put(h + '<p class="tu-note">' + esc((r && r.message) || 'Ачаалж чадсангүй. Дахин оролдоорой.') + '</p>'); return bind(); }
      var S = r.stats || {}, w = Math.min(S.week || 0, S.goal || 5);
      if (!S.sessions) { put(h + '<p class="tu-note">Кристатай ярилцаж эхэлмэгц энд таны ахиц, алдааны дэвтэр харагдана.</p><button type="button" class="tu-go" id="tu-go2">📞 Кристатай ярьж эхлэх</button>'); return bind(); }
      h += '<div class="tu-card"><h2>Энэ 7 хоногийн зорилго</h2><p class="tu-p" style="margin:0 0 8px">' + (S.week || 0) + ' / ' + (S.goal || 5) + ' удаа ярилцсан' + ((S.week || 0) >= (S.goal || 5) ? ' — зорилгоо биелүүллээ!' : '') + '</p><div class="tu-bar2" role="progressbar" aria-valuemin="0" aria-valuemax="' + (S.goal || 5) + '" aria-valuenow="' + w + '"><i style="width:' + Math.round(100 * w / (S.goal || 5)) + '%"></i></div></div>';
      h += '<div class="tu-stats s3">' + [[S.sessions, 'ярилцлага'], [S.turns, 'удаа хариулсан'], [S.fixes, 'алдаа зассан']].map(function (q) { return '<p><b>' + q[0] + '</b><span>' + q[1] + '</span></p>'; }).join('') + '</div>';
      h += '<div class="tu-card"><h2>Ухаалаг давтлага</h2><p class="tu-p" style="margin:0 0 8px">' + (S.due ? 'Өнөөдөр давтах ' + S.due + ' өгүүлбэр байна.' : 'Өнөөдөр давтах өгүүлбэр алга.') + (S.learned ? ' Бүрэн сурсан: ' + S.learned + '.' : '') + '</p><p class="tu-mute" style="margin:0 0 10px">Алдсан өгүүлбэрийг Криста 1, 2, 4, 7, 14, 30 хоногийн дараа шинэ нөхцөлд дахин хэрэглүүлнэ. Зөв хэлбэл дараагийн давтлага хойшилно, дахин алдвал маргааш нь давтана.</p><button type="button" class="tu-go" id="tu-dgo">⏱️ Өнөөдрийн 5 минут</button></div>';
      var MO = r.month;
      if (MO && (MO.cur.sessions || MO.prev.sessions)) {
        var cmp = function (a, b, low) { if (!MO.prev.sessions) return ''; var d = Math.round((a - b) * 10) / 10; if (!d) return ' <small class="tu-mute">(өмнөх сартай ижил)</small>'; var good = low ? d < 0 : d > 0; return ' <small class="' + (good ? 'tu-up' : 'tu-dn') + '">(' + (d > 0 ? '+' : '') + d + ')</small>'; };
        h += '<div class="tu-card"><h2>' + MO.m + '-р сарын тайлан</h2><ul class="tu-mo">' +
          '<li>Ярилцлага: <b>' + MO.cur.sessions + '</b>' + cmp(MO.cur.sessions, MO.prev.sessions) + '</li>' +
          '<li>Хариулт: <b>' + MO.cur.turns + '</b>' + cmp(MO.cur.turns, MO.prev.turns) + '</li>' +
          '<li>10 хариулт тутамд алдаа: <b>' + MO.cur.per10 + '</b>' + cmp(MO.cur.per10, MO.prev.per10, true) + '</li>' +
          '<li>Хэрэглэсэн хэллэг: <b>' + MO.cur.phrases + '</b>' + cmp(MO.cur.phrases, MO.prev.phrases) + '</li></ul>' +
          (MO.cur.types.length ? '<p class="tu-p" style="margin:8px 0 0">Их давтагдсан алдаа: ' + MO.cur.types.map(function (t) { return '<span class="tu-ty">' + esc(t[0]) + ' · ' + t[1] + '</span>'; }).join(' ') + '</p>' : '') +
          (MO.prev.sessions ? '<p class="tu-mute" style="margin:8px 0 0">Хаалтанд өмнөх сартай харьцуулсан өөрчлөлт. Алдааны тоо буурах нь сайн.</p>' : '') + '</div>';
      }
      if (r.notebook && r.notebook.length) h += '<div class="tu-card"><h2>Алдааны дэвтэр</h2><p class="tu-mute" style="margin:0 0 8px">Ярианд засуулсан өгүүлбэрүүдийн зөв хэлбэр.</p>' + r.notebook.map(function (f) { return '<div class="tu-fx"><b lang="en">' + esc(f.right) + '</b> <button type="button" class="tu-ib2" data-say="' + esc(f.right) + '" aria-label="Сонсох">▶</button>' + (f.type ? ' <span class="tu-ty">' + esc(f.type) + '</span>' : '') + (f.stage >= 6 ? ' <span class="tu-ty ok">Сурсан ✓</span>' : f.next ? ' <span class="tu-ty">Давтлага: ' + esc(f.next.slice(5).replace('-', '/')) + '</span>' : '') + (f.why ? '<br>' + rich(f.why) : '') + '</div>'; }).join('') + '<button type="button" class="tu-go" id="tu-fixgo">✏️ Эдгээрийг Кристатай давтах</button></div>';
      if (r.phrases && r.phrases.length) h += '<div class="tu-card"><h2>Ярианд хэрэглэсэн хэллэг</h2><div class="tu-tp">' + r.phrases.map(function (q) { return '<button type="button" class="tu-chip" lang="en" data-say="' + esc(q) + '">▶ ' + esc(q) + '</button>'; }).join('') + '</div></div>';
      if (r.sessions && r.sessions.length) h += '<div class="tu-card"><h2>Сүүлийн ярилцлагууд</h2><ul class="tu-hist">' + r.sessions.map(function (x) { var d = new Date(x.d); return '<li><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b> · ' + esc(MODES[x.mode] || MODES.free) + ' · ' + x.turns + ' хариулт · ' + x.fixes + ' засвар' + (x.next ? '<br><span class="tu-mute">Дараагийн удаа: ' + rich(x.next) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>';
      put(h); bind();
    });
    function bind() {
      root.onclick = function (e) {
        var b = e.target.closest && e.target.closest('button'); if (!b) return;
        if (b.id === 'tu-back') home();
        else if (b.id === 'tu-go2') start();
        else if (b.id === 'tu-fixgo') { st.mode = 'fix'; start(); }
        else if (b.id === 'tu-dgo') { st.mode = 'daily'; start(); }
        else if (b.getAttribute('data-say')) say(b.getAttribute('data-say'));
      };
    }
  }
  function scenes() {
    var box = $('tu-scn'); if (!box) return;
    var draw = function () { box.innerHTML = '<div class="tu-card"><h2>Нөхцөлөө сонгоорой</h2><div class="tu-tp">' + (SCN || []).map(function (x) { return '<button type="button" class="tu-chip" data-sc="' + esc(x.id) + '" aria-pressed="' + (x.id === st.scene) + '" title="' + esc(x.goal) + '">' + esc(x.t) + '</button>'; }).join('') + '</div></div>'; };
    if (SCN) return draw();
    box.innerHTML = '<p class="tu-mute">Ачаалж байна…</p>';
    fetch('tutor_scenes.json').then(function (r) { return r.json(); }).then(function (d) { SCN = d.scenes || []; draw(); }, function () { SCN = []; box.innerHTML = '<p class="tu-note">Нөхцөлүүдийг ачаалж чадсангүй. Хуудсаа шинэчилнэ үү.</p>'; });
  }
  function put(h) { root.innerHTML = h; try { if (g.ZTTIab && g.ZTTIab.inApp && g.ZTTIab.inApp()) g.setTimeout(iabCard, 0); } catch (e) {} }   // 2027-01-02: апп доторх заавар Кристагийн хуудсанд үргэлж
  function trialLeftMn(s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60), x = s % 60; return (m ? m + ' минут ' : '') + (x || !m ? x + ' секунд' : ''); }
  function trialClose(msg, pay, cry) {   // v4.6: үнэгүй 3 минут дуусахад Криста өөрөө урьж, яриаг үргэлжлүүлэхгүй
    if (st.trialDone) return; st.trialDone = true; st.over = true; st.auto = false; stopRec(false);
    var cards = $('tu-cards'); if (!cards) return;
    if (isGuest()) { st.over = true; setState('speak'); AI_MOOD = 'smile'; END_FACE = true; var gd = false, gf = function () { if (gd) return; gd = true; close(); guestEnd(); }; say(GUEST_SAY, gf); setTimeout(gf, 6000); return; }   // 2027-01-02 14:41 эзэн: дууслаа, баярлалаа → төлбөрийн мэдээлэл шууд   // 2027-01-02 14:34 эзэн: туршилтын дараа зөвхөн «Эрх авах»
    if (pay && !cry) { cards.insertAdjacentHTML('beforeend', endBox('crysta')); setState('speak'); AI_MOOD = 'smile'; END_FACE = true; say(TRIAL_CLOSE, function () { setState('end'); }); return; }   // 4 туршилтад ижил төгсгөл
    cards.insertAdjacentHTML('beforeend', card('tu-kg', 'Үнэгүй 5 минут дууслаа', '<p lang="en">' + esc(cry ? TRIAL_CLOSE_CRY : TRIAL_CLOSE) + '</p><p>' + esc(msg || 'Кристатай үнэгүй 5 минут ярилаа. Цааш суралцахыг хүсвэл манай гишүүн болж суралцаарай.') + '</p>' + (cry ? '<a class="tu-btn tu-pri" href="index.html?pay=cry#une" style="margin-top:8px;display:inline-block">Кристатай ярих эрх авах</a>' : pay ? '<a class="tu-btn tu-pri" href="index.html?pay=les#une" style="margin-top:8px;display:inline-block">Хичээлийн эрх авах</a>' + '<a class="tu-btn" href="index.html?pay=cry#une" style="margin:8px 0 0 8px;display:inline-block">Кристатай ярих эрх авах</a>' : '<a class="tu-btn tu-pri" href="member.html" style="margin-top:8px;display:inline-block">Гишүүнчлэлийн тухай</a>')));
    setState('speak'); AI_MOOD = 'smile'; END_FACE = true; say(cry ? TRIAL_CLOSE_CRY : TRIAL_CLOSE, function () { setState('end'); });
  }
  /* ---------- дуудлага ---------- */
  function clock() {
    var ms = Date.now() - st.t0, el = $('tu-time');
    if (st.mode === 'daily') { var left = Math.max(0, DAILY_MS - ms), s2 = Math.ceil(left / 1000); if (el) el.textContent = '⏱️ ' + Math.floor(s2 / 60) + ':' + ('0' + s2 % 60).slice(-2);
      if (!left && !st.busy && !st.rec && !st.over) { var sp = false; try { sp = g.speechSynthesis.speaking; } catch (e) {} if (!sp && st.hist.some(function (x) { return x.r === 'me'; })) hang(); } return; }
    if (st.trialAt) { var tl = Math.max(0, st.trialAt - Date.now()), s3 = Math.ceil(tl / 1000); if (el) el.textContent = 'Үнэгүй ' + Math.floor(s3 / 60) + ':' + ('0' + s3 % 60).slice(-2);
      if (!tl && !st.busy && !st.over) { var sp3 = false; try { sp3 = g.speechSynthesis.speaking; } catch (e) {} if (!sp3) trialClose(st.trialMsg, st.trialPay, st.trialCry); } return; }
    var s = Math.floor(ms / 1000); if (el) el.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
  }
  function kb(on) { var k = $('tu-kb'); if (!k) return; k.className = 'tu-kb' + (on ? ' on' : ''); if (on) { try { $('tu-tx').focus(); } catch (e) {} } }
  function scTitle() { var x = (SCN || []).filter(function (s) { return s.id === st.scene; })[0]; return x ? x.t : ''; }
  function start() {
    try { var u0 = new g.SpeechSynthesisUtterance(''); g.speechSynthesis.speak(u0); } catch (e) {}   // iOS: дууг товшилтоор нээнэ   // v4.30 (эзэн 19:41 «дуугүй, чи буруу юм хийчихлээ»): чимээгүй <audio> давталтыг хассан — Кристагийн хоолойг хааж байсан
    st.hist = []; st.over = false; st.trialDone = false; st.trialAt = 0; st.busy = true; st.auto = true; st.expect = ''; st.tries = 0; st.stats = { turns: 0, fixes: 0, again: 0 };
    try { if (AC && !mic.ctx) { mic.ctx = new AC(); } if (mic.ctx && mic.ctx.state === 'suspended') mic.ctx.resume(); } catch (e) {}
    var sub = st.mode === 'scene' ? scTitle() : st.mode === 'lesson' ? lessonTitle() : '';
    var c = doc.createElement('div'); c.id = 'tu-call'; c.className = 'tu-call'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Кристатай ярилцаж байна');
    c.innerHTML = '<div class="tu-top"><span><b>Криста</b> · ' + esc(MODES[st.mode]) + (sub ? ' · ' + esc(sub) : '') + '</span><span id="tu-time">0:00</span></div>' +
      '<div class="tu-face">' + face() + '<p class="tu-pill" id="tu-pill" role="status" aria-live="polite" data-s="work">Холбогдож байна…</p></div>' +
      '<div class="tu-subs" aria-live="polite"><div class="cr-cap"></div><div class="cr-me"></div><div class="cr-fix"></div></div>' +   // v4.27 (эзэн 19:15): бичиг нүүрний доор
      '<div class="tu-cards" id="tu-cards"></div><p class="tu-st" id="tu-st" aria-live="polite"></p>' +
      '<div class="tu-kb" id="tu-kb"><input id="tu-tx" type="text" maxlength="300" autocomplete="off" lang="en" placeholder="Англиар бичээрэй"><button type="button" class="tu-btn tu-pri" id="tu-send">Илгээх</button></div>' +
      '<div class="tu-bar"><button type="button" class="tu-rb" id="tu-kbb" aria-label="Бичиж хариулах">⌨️<span>Бичих</span></button><button type="button" class="tu-rb tu-mic" id="tu-mic" aria-label="Хэлэх">🎤<span>Хэлэх</span></button><button type="button" class="tu-rb tu-hang" id="tu-hang" aria-label="Яриаг дуусгах">📞<span>Дуусгах</span></button></div>';
    doc.body.appendChild(c); doc.body.style.overflow = 'hidden';
    fitFace(); try { if (g.ResizeObserver) { st.fro = new g.ResizeObserver(fitFace); st.fro.observe(c.querySelector('.tu-face')); } else g.addEventListener('resize', fitFace); } catch (e) {}   // v4.28: нүүр байгаа зайд багтана
    var vv = g.visualViewport; st.vvf = function () { var el = $('tu-call'); if (el && vv) { el.style.height = vv.height + 'px'; el.style.top = vv.offsetTop + 'px'; el.style.bottom = 'auto'; } }; if (vv) { vv.addEventListener('resize', st.vvf); vv.addEventListener('scroll', st.vvf); }   // утасны гар гарахад карт харагдана (эзний PDF II.3)
    st.t0 = Date.now(); st.tick = g.setInterval(clock, 1000);
    if (/iPhone|iPad|iPod/.test(navigator.userAgent || '')) { var ios = $('tu-st'); st.iosHint = 'Кристагийн дуу сонсогдохгүй бол утасныхаа дуугүй горимыг унтраагаад, дууг чангалаарай.'; if (ios) ios.textContent = st.iosHint; }   // v4.7 (эзэн 12-29 16:01): iPhone дуугүй горимд хөтчийн хоолой гардаггүй
    $('tu-mic').onclick = function () { if (st.rec) stopRec(true); else { st.auto = true; listen(); } };
    $('tu-hang').onclick = hang;
    $('tu-kbb').onclick = function () { var k = $('tu-kb'); kb(!/on/.test(k.className)); };
    $('tu-send').onclick = function () { send($('tu-tx').value); };
    $('tu-tx').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); send(this.value); } };
    $('tu-cards').onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-say')) { stopRec(false); say(b.getAttribute('data-say'), function () { if (st.auto && !st.busy) listen(); }); }
      else if (b.id === 'tu-trb') { var m = $('tu-mn'); m.hidden = !m.hidden; b.textContent = m.hidden ? 'Монголоор' : 'Нуух'; }
      else if (b.id === 'tu-hint') { var d = $('tu-ideas'); if (d) d.hidden = false; b.parentNode.removeChild(b); }
      else if (b.id === 'tu-skip') { stopRec(false); st.expect = ''; st.tries = 0; b.parentNode.removeChild(b); send('Let\'s continue, please.'); }
      else if (b.id === 'tu-again') { var q = st.lastReq; if (q) { st.busy = true; setState('work'); api(q[0], q[1]).then(q[2]); } }
    };
    var greet = st.mode === 'free';   // v4.33 (эзэн 12-30 00:48 «шууд ярихгүй удаад байна»): Криста товшингуут шууд мэндэлнэ, сервер зэрэг асуултаа бэлдэнэ
    if (greet) { st.greetDone = false; st.pendingShow = null; AI_MOOD = 'smile'; mouth('smile'); eyes('soft'); say('Hi! I\'m Crysta. Nice to see you!', function () { st.greetDone = true; var p = st.pendingShow; st.pendingShow = null; if (p) show(p, null); }); }
    var go = function () { avStart().then(function () { api('start', base(greet ? { greeted: true } : {})).then(function (r) { st.busy = false; if (greet && !st.greetDone) st.pendingShow = r; else show(r, null); }); }); };   // v4.9: эхлээд бодит нүүрийг холбоно
    st.lastReq = null;
    (st.study ? Promise.resolve() : studyLoad()).then(go, go);
  }
  function base(o) { if (AV.on) o.voice = 'simli'; else if (TTSV) o.voice = 'leda'; o.level = st.lv; o.topic = st.tp; o.mode = st.mode; o.scene = st.mode === 'scene' ? st.scene : ''; o.step = (/[#&]step=([a-z0-9]{1,10})/.exec(location.hash || '') || [])[1] || ''; o.lesson = st.lesson || (st.mode === 'lesson' && st.study && st.study.lessons[0] && st.study.lessons[0].id) || ''; o.study = st.study; return o; }
  function card(cls, label, inner) { return '<section class="tu-k ' + cls + '"><p class="tu-kl">' + label + '</p>' + inner + '</section>'; }
  function netFail(r, op, data, cb) {
    st.lastReq = [op, data, cb]; setState('net');
    $('tu-cards').insertAdjacentHTML('beforeend', card('tu-kn', 'Холболт', '<p>' + esc((r && r.message) || 'Холболт тасарлаа.') + '</p><button type="button" class="tu-btn tu-pri" id="tu-again">Дахин оролдох</button>'));
  }
  function show(r, said) {
    if (!$('tu-call')) return;
    var cards = $('tu-cards');
    if (!r || !r.ok) {
      if (r && r.net) return netFail(r, st.hist.length ? 'turn' : 'start', null, null);
      setState('ready'); $('tu-st').textContent = (r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.';
      if (r && r.error === 'trial') return trialClose(r.message, r.payOpen, r.crysta);
      if (r && (r.error === 'day' || r.error === 'no' || r.error === 'trial' || r.error === 'tryday')) { st.over = true; setState('end'); if (r.error === 'trial' && r.payOpen) cards.insertAdjacentHTML('beforeend', card('tu-kg', 'Үнэгүй туршилт дууслаа', '<p>' + esc(r.message) + '</p><a class="tu-btn tu-pri" href="index.html?pay=les#une" style="margin-top:8px;display:inline-block">Хичээлийн эрх авах</a>' + '<a class="tu-btn" href="index.html?pay=cry#une" style="margin:8px 0 0 8px;display:inline-block">Кристатай ярих эрх авах</a>')); }
      if (r && r.error === 'end') hang();
      return;
    }
    if (r.trial && r.secs != null) { st.trialAt = Date.now() + r.secs * 1000; st.trialPay = r.payOpen; st.trialMsg = r.trialMsg || ''; st.trialCry = !!(me && me.kind === 'life'); }
    if (said != null || r.said) { st.stats.turns++; }
    var heard = r.said || said;
    if (st.expect && r.retryOk) st.stats.again++;
    if (r.fix && !(st.expect && r.fix === st.expect)) st.stats.fixes++;
    // v4.26 (эзэн 19:12): алдаатай бол Криста зөв хувилбарыг заавал давтуулна (2 оролдлого хүртэл)
    var talkFree = st.mode === 'free' || st.mode === 'scene';   // v4.34 (эзэн 12-30 07:46 «өгүүлбэр хэлүүлж алдаа засдаг биш, илүү сонирхол татахуйц»): чөлөөт ярианд давтуулахгүй — засвар зөвхөн ногоон картаар, яриа үргэлжилнэ
    var rt = talkFree ? false : (!!r.retry || !!(r.fix && !r.retryOk && !r.end && !r.trialEnd && !(st.expect === r.fix && st.tries >= 2)));
    if (rt && r.fix && String(r.reply).toLowerCase().indexOf(String(r.fix).toLowerCase().replace(/[.!?]+$/, '')) < 0) r.reply = String(r.reply).replace(/\s*$/, '') + ' Can you say: ' + r.fix;
    if (rt) { st.tries = st.expect === r.fix ? st.tries + 1 : 1; st.expect = r.fix; } else { st.expect = ''; st.tries = 0; }
    st.hist.push({ r: 'ai', t: r.reply }); st.last = r.reply;
    var h = '';
    if (heard) h += card('tu-ka', 'Таны хариулт', '<p lang="en">' + esc(heard) + '</p>');
    if (r.fix) h += card('tu-kc', rt ? 'Дээрх ногоон өгүүлбэрийг дахин хэлээрэй' : 'Тайлбар', (r.hint ? '<p class="tu-why">' + rich(r.hint) + '</p>' : '') + '<p><button type="button" class="tu-ib" data-say="' + esc(r.fix) + '" aria-label="Зөв өгүүлбэрийг сонсох">▶ Сонсох</button></p>');
    else if (r.hint) h += card('tu-kg', st.hist.length > 1 ? (r.retryOk ? 'Зөв хэллээ!' : 'Зөвлөгөө') : 'Зөвлөгөө', '<p>' + rich(r.hint) + '</p>');
    h += card('tu-kq', 'Криста', '<p class="tu-en" lang="en">' + esc(r.reply) + ' <button type="button" class="tu-ib" data-say="' + esc(r.reply) + '" aria-label="Дахин сонсох">▶</button></p>' + (r.mn ? '<p class="tu-mn" id="tu-mn" hidden>' + esc(r.mn) + '</p><button type="button" class="tu-tr" id="tu-trb">Орчуулга</button>' : ''));
    if (rt) h += '<p class="tu-skipw"><button type="button" class="tu-tr" id="tu-skip">Алгасаад үргэлжлүүлэх</button></p>';
    else if (r.ideas && r.ideas.length && !r.end) h += '<p class="tu-skipw"><button type="button" class="tu-hintb" id="tu-hint">💡 Санаа авах</button></p><div id="tu-ideas" hidden><p class="tu-say">Ингэж хариулж болно:</p>' + r.ideas.map(function (t) { return '<button type="button" class="tu-idea" lang="en" data-say="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    if (talkFree || (!rt && st.mode !== 'lesson')) {   // v4.19 (эзэн 18:15 «цэвэрхэн, ойлгомжтой, user friendly»): ярианы зуур зөвхөн Кристагийн өгүүлбэр (нүүрний доор), «Монголоор», «Санаа»; засвар тайланд
      if (r.fix || r.hint) (st.cleanFix = st.cleanFix || []).push({ fix: r.fix || '', hint: r.hint || '', said: heard || '' });
      h = '<p class="tu-lite">' + (r.mn ? '<button type="button" class="tu-tr" id="tu-trb">Монголоор</button>' : '') + (r.ideas && r.ideas.length && !r.end ? '<button type="button" class="tu-tr" id="tu-hint">💡 Санаа</button>' : '') + '</p>' +
        (r.mn ? '<p class="tu-mn" id="tu-mn" hidden>' + esc(r.mn) + '</p>' : '') +
        (r.ideas && r.ideas.length && !r.end ? '<div id="tu-ideas" hidden><p class="tu-say">Ингэж хариулж болно:</p>' + r.ideas.map(function (t) { return '<button type="button" class="tu-idea" lang="en" data-say="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' : '');
    }
    cards.innerHTML = h; cards.scrollTop = 0; $('tu-st').textContent = (st.iosHint && !st.stats.turns) ? st.iosHint : '';
    st.pcm = r.pcm || null; st.pcmFor = r.reply; st.pcmRate = r.rate || 24000;
    setState('speak');
    var first = !st.hist.some(function (x) { return x.r === 'me'; });
    AI_MOOD = MOOD_MAP[r.mood] || '';
    if (first && !/^(laugh|surprise)$/.test(AI_MOOD)) AI_MOOD = 'smile';   // v4.18 (эзэн 18:30): яриа эхлэхэд эелдгээр инээмсэглэнэ
    END_FACE = !!(r.end || r.trialEnd);   // яриа дуусахад инээгээд дуусгана
    if (first) { mouth('smile'); eyes('soft'); head('nod', 500); }
    if (heard) capSet(heard, 'me', r.fix && !r.retryOk ? 'no' : 'ok', r.fix && !r.retryOk ? markBad(heard, r.fix) : '');   // хүүхдийн хэлсэн үг ✓/✗
    fixSet(r.fix && !(st.expect && r.retryOk) ? r.fix : '');   // зөв хувилбар — нүүрэн дээр ногооноор
    g.setTimeout(function () { say(r.reply, function () {
      if (r.trialEnd) return trialClose(r.trialMsg, r.payOpen, r.crysta);
      if (r.end) { setState('end'); g.setTimeout(hang, 1900); return; }
      setState(rt ? 'retry' : 'ready');
      if (!recOk()) { kb(true); return; }
      if (st.auto) listen();
    }); }, heard ? 500 : 0);
  }
  function turnData(o) { o = base(o); o.hist = st.hist.slice(); if (st.expect) { o.expect = st.expect; o.tries = st.tries; } return o; }
  function sendAudio(b64, mime) {
    if (st.busy || st.over || !b64) return;
    st.busy = true; setState('work'); capSet('• • •', 'me'); fixSet('');   // бодож байна
    var data = turnData({ audio: b64, mimeType: mime });
    var cb = function (r) {
      st.busy = false;
      if (r && r.net) return netFail(r, 'turn', data, cb);
      if (r && r.ok && r.said) { st.hist.push({ r: 'me', t: r.said }); react(r.said, r.feel); }
      if (r && !r.ok && r.error === 'quiet') { setState(st.expect ? 'retry' : 'ready'); $('tu-st').textContent = r.message; return; }
      show(r, null);
    };
    api('turn', data).then(cb);
  }
  function send(text, asr) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (st.busy || st.over || !text) return;
    var i = $('tu-tx'); if (i) i.value = '';
    st.busy = true; stopRec(false); setState('work'); capSet(text, 'me'); fixSet('');
    var data = turnData({ text: text, asr: !!asr });   // v4.33: хөтчийн яриа танилт — сервер сонсголын алдааг засахгүй
    var cb = function (r) {
      st.busy = false;
      if (r && r.net) return netFail(r, 'turn', data, cb);
      if (r && r.ok) { st.hist.push({ r: 'me', t: text }); react(text, r && r.feel); }
      show(r, text);
    };
    api('turn', data).then(cb);
  }
  function keepAudio(on) {
    try {
      if (!on) { if (st.ka) { st.ka.pause(); st.ka.removeAttribute('src'); st.ka.load(); } st.ka = null; return; }
      if (st.ka) return;
      var n = 8000, buf = new ArrayBuffer(44 + n), v = new DataView(buf), w = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
      for (var j = 0; j < n; j++) v.setUint8(44 + j, 128);
      var a = doc.createElement('audio'); a.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })); a.loop = true; a.setAttribute('playsinline', ''); a.volume = 0.01;
      var p = a.play(); if (p && p.catch) p.catch(function () {}); st.ka = a;
    } catch (e) {}
  }
  function close() { keepAudio(false); avStop(); try { if (g.visualViewport && st.vvf) { g.visualViewport.removeEventListener('resize', st.vvf); g.visualViewport.removeEventListener('scroll', st.vvf); } } catch (e) {} stopRec(false); micClose(); try { g.speechSynthesis.cancel(); } catch (e) {} talking(false); if (st.tick) g.clearInterval(st.tick); var c = $('tu-call'); if (c) c.parentNode.removeChild(c); doc.body.style.overflow = ''; }
  var GUEST_END = 'Туршилтын хичээл дууслаа. Баярлалаа! Хичээлээ үргэлжлүүлж үзмээр байвал худалдаж аваарай.';
  var GUEST_SAY = 'Great job! Our trial lesson is finished. Thank you!';
  function endBox(what) { return g.ZTTPay && g.ZTTPay.endHtml ? g.ZTTPay.endHtml(what) : '<p>' + GUEST_END + '</p><a class="tu-go" href="index.html?pay=les#une">Хичээл үзэх эрх — 39 900₮</a>'; }   // pay.js: 4 туршилтад ижил төгсгөл
  function guestEnd() {
    var s = doc.createElement('div'); s.className = 'tu-sum'; s.id = 'tu-sum';
    s.innerHTML = '<div class="tu-in">' + endBox('lesson') + '</div>';
    doc.body.appendChild(s); g.scrollTo(0, 0);
    try { if (g.parent && g.parent !== g) g.parent.postMessage({ ztt: 'gdone' }, g.location.origin); } catch (e) {}   // хичээл дотор: цонх хаагдаж, хичээлийн хуудасны ижил төгсгөл харагдана
  }
  function hang() {
    if (st.over && !$('tu-call')) return;
    st.over = true; var said = st.hist.some(function (x) { return x.r === 'me'; }), S = st.stats || { turns: 0, fixes: 0, again: 0 }, mins = Math.max(1, Math.round((Date.now() - st.t0) / 60000));
    close();
    if (isGuest()) return guestEnd();   // 2027-01-02 14:34 эзэн: «Дахин ярилцах», «Хичээл рүү» биш — дууслаа + «Эрх авах»
    if (!said) return home();
    var s = doc.createElement('div'); s.className = 'tu-sum'; s.id = 'tu-sum';
    s.innerHTML = '<div class="tu-in"><h1 class="tu-h">Ярианы тайлан</h1><p class="tu-p">Криста тайлан бичиж байна…</p></div>';
    doc.body.appendChild(s);
    api('end', base({ hist: st.hist })).then(function (r) {
      var b = s.querySelector('.tu-in');
      var x = '<p class="tu-rtop"><button type="button" class="tu-btn" id="tu-rback">← Буцах</button></p><h1 class="tu-h">' + (st.mode === 'daily' ? 'Өнөөдрийн 5 минут дууслаа 🎉' : 'Ярианы тайлан') + '</h1><div class="tu-stats">' +
        [[S.turns, 'удаа хариулсан'], [mins, 'минут ярилцсан'], [S.fixes, 'алдаа зассан'], [S.again, 'удаа дахин зөв хэлсэн']].map(function (q) { return '<p><b>' + q[0] + '</b><span>' + q[1] + '</span></p>'; }).join('') + '</div>';
      if (!r || !r.ok) x += '<p class="tu-note">' + esc((r && r.message) || 'Тайлан гаргаж чадсангүй.') + '</p>';
      else {
        if (r.good) x += '<div class="tu-card"><h2>Сайн болсон</h2><p class="tu-p" style="margin:0">' + rich(r.good) + '</p></div>';
        var LU = r.lessonUse;   // v4.2: хичээлийн хэллэгийн бодит хэрэглээ
        if (LU && LU.n) x += '<div class="tu-card"><h2>«' + esc(LU.t) + '» хичээлийн хэллэг</h2><p class="tu-p" style="margin:0 0 8px">' + LU.n + ' хэллэгээс <b>' + LU.used.length + '</b>-ийг ярианд хэрэглэлээ.</p><div class="tu-tp">' +
          LU.used.map(function (q) { return '<span class="tu-ty ok" lang="en">✓ ' + esc(q) + '</span>'; }).join('') + LU.left.map(function (q) { return '<button type="button" class="tu-chip" lang="en" data-say="' + esc(q) + '">▶ ' + esc(q) + '</button>'; }).join('') + '</div>' +
          (LU.left.length ? '<p class="tu-mute" style="margin:8px 0 0">Хэрэглээгүй хэллэгээ дараагийн ярианд хэрэглээрэй.</p>' : '<p class="tu-mute" style="margin:8px 0 0">Бүх хэллэгээ хэрэглэлээ. Гайхалтай!</p>') + '</div>';
        if (r.fixes && r.fixes.length) x += '<div class="tu-card"><h2>Засвар</h2>' + r.fixes.map(function (f) { return '<div class="tu-fx">' + (f.wrong ? '<s lang="en">' + esc(f.wrong) + '</s><br>' : '') + '<b lang="en">' + esc(f.right) + '</b><br>' + rich(f.why) + '</div>'; }).join('') + '</div>';
        if (r.phrases && r.phrases.length) x += '<div class="tu-card"><h2>Энэ ярианд хэрэглэсэн хэллэг</h2><ul class="tu-ph">' + r.phrases.map(function (p) { return '<li lang="en">' + esc(p) + '</li>'; }).join('') + '</ul></div>';
        if (r.next) x += '<div class="tu-card"><h2>Дараагийн удаа</h2><p class="tu-p" style="margin:0">' + rich(r.next) + '</p></div>';
        if (r.fixes && r.fixes.length) x += '<p class="tu-note">Өнөөдрийн ярианд гарсан алдааг «Алдаагаа засъя» хэсэгт хадгаллаа. Дараа нь тэндээс давтаарай.</p>';
      }
      x += '<button type="button" class="tu-go" id="tu-again2">📞 Дахин ярилцах</button><p style="text-align:center;margin-top:12px"><a class="tu-btn" href="' + (r && r.lessonUse && r.lessonUse.id ? 'lesson2.html#' + esc(r.lessonUse.id) : 'learn.html') + '">Хичээл рүү буцах</a></p>';
      b.innerHTML = x; b.onclick = function (e) { var q = e.target.closest && e.target.closest('[data-say]'); if (q) say(q.getAttribute('data-say')); };
      $('tu-again2').onclick = $('tu-rback').onclick = function () { s.parentNode.removeChild(s); st.study = null; Promise.all([api('me'), studyLoad()]).then(function (a) { if (a[0] && a[0].ok) me = a[0]; home(); g.scrollTo(0, 0); }); };
    });
  }
  function init() {
    root = $('tu'); if (!root) return;
    var lv = ls('ztt:tutor:lv'); if (LVS.some(function (x) { return x[0] === lv; })) st.lv = lv;
    var hm = /[#&](lesson|gr)=([a-z0-9_]{2,20})/.exec(location.hash || ''); if (hm) { st.mode = 'lesson'; if (hm[1] === 'lesson') st.lesson = hm[2]; }
    var dy = /[#&]daily\b/.test(location.hash || ''); st.hashMode = hm ? 'lesson' : dy ? 'daily' : '';
    if (/[#&]embed\b/.test(location.hash || '')) { doc.documentElement.setAttribute('data-tuembed', '1'); var es = doc.createElement('style'); es.textContent = '[data-tuembed] header,[data-tuembed] .zt-back,[data-tuembed] #a11y-btn,[data-tuembed] nav.zt-tabs,[data-tuembed] .zt-tabbar,[data-tuembed] .tu-h,[data-tuembed] footer,[data-tuembed] #zt-inudge,[data-tuembed] .tu-modes,[data-tuembed] #tu-what,[data-tuembed] #tu-scn,[data-tuembed] .tu-lvl,[data-tuembed] #tu-prog,[data-tuembed] .tu-cry,[data-tuembed] .tu-mute,[data-tuembed] .tu-sug,[data-tuembed] .tu-daily,[data-tuembed] .hv-top,[data-tuembed] .ds-bar,[data-tuembed] .zt-back-a,[data-tuembed] [class*="zt-back"],[data-tuembed] .tu-h + *:empty,html[data-tuembed] body .zt-mbar,html[data-tuembed] body h1.tu-h,html[data-tuembed] body .zt-back,html[data-tuembed] body #a11y-btn{display:none!important}'; doc.head.appendChild(es); }
    if (!token() && !isGuest()) return home();
    put('<p class="tu-mute">Ачаалж байна…</p>');
    Promise.all([api('me'), studyLoad()]).then(function (a) { var r = a[0]; me = r && r.ok ? r : { allowed: true }; if (dy && me && me.trial) st.hashMode = ''; else if (dy) st.mode = 'daily'; /* 2027-01-01: үнэгүй туршилтад 5 минут биш, 3 минутын туршилт */ home(r && !r.ok ? r.message : ''); if (/[#&]prog\b/.test(location.hash || '')) progress(); });   // v4.34: Миний булангаас «Дэлгэрэнгүй»
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
