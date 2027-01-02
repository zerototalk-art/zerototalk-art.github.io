/* Zero to Talk — ярих бичлэгийн модуль (ZTTRec) v1.1. Шат 1: бүх утсанд ажиллах ярих дасгал.
 *
 * Ашиглах:
 *   ZTTRec.record({ title, prompt, modelText, modelAudio, say, maxSec: 40, doneLabel, autoStart }) → Promise<Result>
 *     Анхдагчаар эхлээд танилцуулга харуулна. autoStart:true бол шууд бичлэг эхэлнэ.
 *     doneLabel: хиймэл оюунд илгээх бол 'Илгээх', үгүй бол анхдагч 'Үргэлжлүүлэх'.
 *     Result: { ok:true, blob, url, mimeType, durationSec, transcript, quiet }   — бичлэг хийсэн.
 *               url — blob: холбоос. Дуудсан тал ашиглаж дуусаад URL.revokeObjectURL(url) хийнэ.
 *             { ok:true, selfCheck:true, said:true, blob:null }                 — микрофонгүйгээр өөрөө шалгасан
 *             { ok:false, cancelled:true }                                      — хаасан
 *   ZTTRec.upload(result, { task, model, need, n, kind, url?, token?, mock?, timeoutMs? }) → Promise<json>  (action 'speakGrade')
 *     result.clientId-г нэг удаа үүсгээд хадгална: «Дахин илгээх» үед сервер давхар тоолохгүй.
 *   ZTTRec.grade(el, result, uploadOpts + { onAgain }) → Promise<json>  — илгээж, «шалгаж байна» мессеж, хариу,
 *     «Дахин илгээх» товч, дараалалд орсон бол 60 сек тутам шалгах бүгдийг el дотор харуулна.
 *   ZTTRec.check(id, { url?, token?, mock? }) → Promise<json>                 — дараалалд орсон үнэлгээг шалгах
 *   ZTTRec.renderGrade(json) → HTML мөр
 *   ZTTRec.env() → орчны мэдээлэл;  ZTTRec.inAppCard({ onContinue }) → Facebook зэрэг апп доторх хөтчийн анхааруулга
 *   ZTTRec.onEvent = function (name, data) {} — микрофоны алдаа, апп доторх хөтөч зэргийг бүртгэх (заавал биш)
 *
 * Гадны сан ашиглаагүй. iOS 14 Safari дэмждэггүй синтакс (?. ?? #private, Array.at) хэрэглээгүй.
 */
(function (global) {
  'use strict';
  var doc = global.document;
  var MAX_B64 = 3200000;          // серверийн хязгаартай ижил (~60 сек WAV)
  var WAV_RATE = 16000;
  var UPLOAD_MS = 150000;         // сул интернэтэд 2.5 МБ илгээх хугацаа
  var ASK_MS = 10000;             // зөвшөөрөл асуух цонх гарахгүй гацвал энэ хугацааны дараа өөр зам санал болгоно
  var POLL_MS = 60000, POLL_MAX = 70;
  var noop = function () {};

  var MSG = {
    queued: 'Таны бичлэгийг хүлээн авлаа. Хиймэл оюун одоо завгүй байна. 1 цагийн дотор шалгана. Хариу энэ хичээлийн хуудсанд гарна. Энэ хооронд дараагийн хичээлээ үргэлжлүүлж болно.',
    failed: 'Хиймэл оюун энэ бичлэгийг шалгаж чадсангүй. Дахин бичлэг хийгээд илгээж болно. Эсвэл жишээг сонсоод өөрөө харьцуулж шалгаарай.',
    net: 'Интернэт холболтоо шалгаад дахин илгээгээрэй.',
    server: 'Сервер түр ажиллахгүй байна. Түр хүлээгээд дахин илгээгээрэй.',
    auth: 'Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрсний дараа бичлэгээ дахин илгээгээрэй.',
    norec: 'Илгээх бичлэг байхгүй байна. Эхлээд бичлэг хийгээрэй.',
    big: 'Бичлэг хэт урт байна. Арай богино ярьж дахин бичлэг хийгээрэй.',
    read: 'Бичлэгийг уншиж чадсангүй. Дахин бичлэг хийгээрэй.',
    sendFail: 'Илгээж чадсангүй. Дахин илгээгээрэй.',
    wait: 'Хиймэл оюун таны бичлэгийг шалгаж байна. 30 секунд орчим хүлээгээрэй.',
    slow: 'Шалгах ажил удаж байна. Хуудсаа хаалгүй түр хүлээгээрэй.',
    playFail: 'Дуу тоглуулж чадсангүй. Утасныхаа дууг чангалаад дахин дараарай.',
    playing: 'Тоглуулж байна… (дарвал зогсоно)'
  };

  /* ---------------- Орчин ---------------- */
  function inAppName(ua) {
    if (/Instagram/i.test(ua)) return 'Instagram';
    if (/FBAN\/Messenger|MessengerForiOS|MessengerLite|Orca-Android|FB_IAB\/MESSENGER/i.test(ua)) return 'Messenger';
    if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/.test(ua)) return 'Facebook';
    if (/musical_ly|TikTok|BytedanceWebview|trill_/i.test(ua)) return 'TikTok';
    if (/\bLine\//.test(ua)) return 'LINE';
    if (/MicroMessenger/i.test(ua)) return 'WeChat';
    if (/KAKAOTALK/i.test(ua)) return 'KakaoTalk';
    if (/Snapchat/i.test(ua)) return 'Snapchat';
    if (/Barcelona/.test(ua)) return 'Threads';
    if (/Twitter/i.test(ua)) return 'X';
    return '';
  }
  function pickMime(ios) {
    var MR = global.MediaRecorder;
    if (!MR || typeof MR.isTypeSupported !== 'function') return '';
    var list = ios ? ['audio/mp4', 'audio/mp4;codecs=mp4a.40.2', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm']
                   : ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    for (var i = 0; i < list.length; i++) { try { if (MR.isTypeSupported(list[i])) return list[i]; } catch (e) {} }
    return '';
  }
  function env() {
    var nav = global.navigator || {}, ua = nav.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
    var android = /Android/i.test(ua);
    var standalone = false;
    try { standalone = !!(nav.standalone || (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches)); } catch (e) {}
    var app = inAppName(ua), md = nav.mediaDevices;
    return {
      ios: ios, android: android, mobile: ios || android || /Mobi/i.test(ua), standalone: standalone,
      inApp: !!app, inAppName: app,
      webview: !app && /; wv\)/.test(ua),                     // зөөлөн тэмдэг: TWA/PWA бүрхүүл байж болох тул карт харуулахгүй
      chromeIos: /CriOS/.test(ua),
      chromium: /Chrome\/|Chromium\/|Edg\//.test(ua) && !/CriOS|EdgiOS|FxiOS|OPR\//.test(ua),
      secure: global.isSecureContext !== false,
      hasGUM: !!(md && typeof md.getUserMedia === 'function'),
      hasMR: typeof global.MediaRecorder === 'function',
      hasSR: !!(global.SpeechRecognition || global.webkitSpeechRecognition),
      mimeType: pickMime(ios)
    };
  }
  function emit(name, data) { try { if (typeof R.onEvent === 'function') R.onEvent(name, data || {}); } catch (e) {} }

  /* ---------------- Туслах ---------------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function baseMime(m) { return String(m || '').split(';')[0].trim().toLowerCase(); }
  function ttsFallback(text, opt) {
    opt = opt || {};
    try {
      var ss = global.speechSynthesis; if (!ss) { if (opt.end) opt.end(); return; }
      ss.cancel();
      var u = new global.SpeechSynthesisUtterance(String(text)); u.lang = 'en-GB'; u.rate = 0.85;
      var vs = ss.getVoices ? ss.getVoices() : [];
      for (var i = 0; i < vs.length; i++) if (vs[i].lang === 'en-GB') { u.voice = vs[i]; break; }
      u.onend = function () { if (opt.end) opt.end(); };
      u.onerror = function () { if (opt.end) opt.end(); };
      ss.speak(u);
    } catch (e) { if (opt.end) opt.end(); }
  }
  function stopTts() { try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {} }
  function stopTracks(stream) { try { stream.getTracks().forEach(function (t) { t.onended = null; t.onmute = null; t.onunmute = null; t.stop(); }); } catch (e) {} }
  // Safari 16.4+: дуу бичих/тоглуулах горимыг тодорхой зааж, бичсний дараа чанга яригчаар тоглуулна. Хуучин хувилбарт юу ч хийхгүй.
  function sess(t) { try { if (global.navigator.audioSession) global.navigator.audioSession.type = t; } catch (e) {} }
  function readToken() { try { var v = global.localStorage.getItem('ztt:token'); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function apiUrl() { var C = global.ZTT_CONFIG || {}; return C.API_URL || ''; }
  function newId() {
    var s = '';
    try { var a = new Uint32Array(3); global.crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) s += a[i].toString(36); }
    catch (e) { s = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); }
    return ('c' + Date.now().toString(36) + s).replace(/[^a-z0-9]/g, '').slice(0, 40);
  }

  /* ---------------- Загвар (CSS нэг удаа) ---------------- */
  var BTN = '.ztr-box button,.ztr-box .ztr-btn,.ztr-inl button';
  var CSS = '.ztr-ov{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;background:rgba(8,14,32,.55);display:flex;align-items:flex-end;justify-content:center;padding:0}' +
    '.ztr-box{background:var(--card,#fff);color:var(--ink,#1E2140);width:100%;max-width:560px;max-height:100%;overflow:auto;border-radius:22px 22px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));font:16px/1.5 Montserrat,system-ui,sans-serif;box-shadow:0 -8px 30px rgba(0,0,0,.25)}' +
    '.ztr-full{align-items:stretch}.ztr-full .ztr-box{border-radius:0;max-width:none;min-height:100%;padding-top:calc(24px + env(safe-area-inset-top))}' +
    '.ztr-box h2{font-size:20px;margin:0 0 8px;line-height:1.25}.ztr-box p{margin:0 0 10px}' +
    '.ztr-mute{color:#55566E;font-size:14px}.ztr-ins{color:var(--ink,#1E2140);font-size:16px}' +
    BTN + '{font:inherit;font-size:16px;font-weight:600;min-height:48px;border-radius:14px;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff);color:var(--ink,#1E2140);padding:8px 14px;width:100%;margin:8px 0;cursor:pointer;display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none;box-sizing:border-box}' +
    '.ztr-box button:disabled,.ztr-inl button:disabled{opacity:.6;cursor:default}' +
    '.ztr-box .ztr-pri,.ztr-inl .ztr-pri{background:var(--blue,#2563EB);border-color:var(--blue,#2563EB);color:#fff}.ztr-box .ztr-rec,.ztr-inl .ztr-rec{background:var(--coral,#FF5A36);border-color:var(--coral,#FF5A36);color:#fff}' +
    '.ztr-box .ztr-link,.ztr-inl .ztr-link{border:0;background:none;color:var(--blue-ink,#1D4ED8);text-decoration:underline;min-height:48px}' +
    '.ztr-model{background:var(--soft,#EFF4FF);border-radius:14px;padding:10px 12px;margin:8px 0;font-weight:600}' +
    '.ztr-time{font-size:34px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums;margin:6px 0}' +
    '.ztr-bar{height:8px;border-radius:4px;background:var(--line,#E2E8F0);overflow:hidden;margin:6px 0 12px}.ztr-bar i{display:block;height:100%;width:0;background:var(--coral,#FF5A36)}' +
    '.ztr-lvl{height:14px;border-radius:7px;background:var(--line,#E2E8F0);overflow:hidden;margin:8px 0 4px}.ztr-lvl i{display:block;height:100%;width:0;background:var(--ok,#2E7D32);transition:width .08s}' +
    '.ztr-dot{display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--coral,#FF5A36);margin-right:8px;animation:ztrb 1s infinite}@keyframes ztrb{50%{opacity:.25}}' +
    '@media (prefers-reduced-motion:reduce){.ztr-dot{animation:none}.ztr-lvl i{transition:none}}' +
    '.ztr-warn{background:var(--warn,#FFF1EC);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:16px}.ztr-bad{color:var(--bad,#B42318)}.ztr-calm{color:inherit}.ztr-how summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.ztr-ok{color:var(--ok,#2E7D32)}' +
    '.ztr-wait{background:var(--soft,#EFF4FF);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:16px}' +
    '.ztr-steps{margin:8px 0 14px;padding-left:22px;font-size:16px}.ztr-steps li{margin:6px 0}' +
    '.ztr-url{width:100%;font:16px monospace;padding:8px;border-radius:10px;border:1px solid var(--line,#E2E8F0);box-sizing:border-box;margin:4px 0;-webkit-user-select:all;user-select:all}' +
    '.ztr-g{margin:8px 0}.ztr-g ul{margin:4px 0 10px;padding-left:20px}.ztr-score{font-size:30px;font-weight:800}';
  function ensureCss() {
    if (doc.getElementById('ztr-css')) return;
    var s = doc.createElement('style'); s.id = 'ztr-css'; s.textContent = CSS; (doc.head || doc.documentElement).appendChild(s);
  }

  /* ---------------- Алдааны мессеж ---------------- */
  var RELOAD = 'Дараа нь хуудсаа дахин ачаална уу (хаягийн мөрний ↻ тэмдэг).';
  // { msg, steps[] } — steps-ийг дугаартай жагсаалтаар харуулна
  function micErr(err, E) {
    var n = (err && (err.name || err.code)) || String(err || '');
    if (E.inApp && (n === 'insecure' || n === 'nomr' || n === 'nogum')) return { msg: ({ Facebook: 'Фэйсбүүк', Messenger: 'Мессенжер', Instagram: 'Инстаграм' })[E.inAppName] ? ({ Facebook: 'Фэйсбүүк', Messenger: 'Мессенжер', Instagram: 'Инстаграм' })[E.inAppName] + ' дотор бичлэг хийх боломжгүй. ' + (E.android ? 'Chrome' : 'Safari') + '-аар нээнэ үү.' : 'Энд бичлэг хийх боломжгүй. ' + (E.android ? 'Chrome' : 'Safari') + '-аар нээнэ үү.', steps: [], iab: 1 };   // 2027-01-02: апп дотор «https» гэж төөрөгдүүлэхгүй
    if (n === 'insecure') return { msg: 'Энэ холбоосоор бичлэг хийх боломжгүй. Цахим хуудсыг «https://» гэж эхэлсэн хаягаар нээгээрэй.', steps: [] };
    if (n === 'nomr' || n === 'nogum') {
      if (E.inApp) return { msg: 'Энэ хөтөч дээр бичлэг хийх боломжгүй. Цахим хуудсыг ' + (E.android ? 'Chrome хөтчөөр' : E.ios ? 'Safari хөтчөөр' : 'Chrome эсвэл Safari хөтчөөр') + ' нээгээрэй.', steps: [] };
      if (E.ios) return { msg: 'Таны iPhone утасны програм хангамж хуучин тул бичлэг хийх боломжгүй. Settings → General → Software Update хэсгээс шинэчилж болно. Одоохондоо микрофонгүйгээр дасгалаа үргэлжлүүлээрэй.', steps: [] };
      return { msg: 'Энэ хөтөч дээр бичлэг хийх боломжгүй. Цахим хуудсыг ' + (E.android ? 'Chrome хөтчөөр' : 'Chrome эсвэл Safari хөтчөөр') + ' нээгээрэй.', steps: [] };
    }
    if (/\bClaude\/\d/.test(String((global.navigator && global.navigator.userAgent) || '')) && !E.mobile && (n === 'NotAllowedError' || n === 'PermissionDeniedError' || n === 'SecurityError' || n === 'nogum' || n === 'nomr'))   // fix10
      return { msg: 'Claude програмын доторх хөтөч микрофоныг хаадаг тул энд бичлэг хийх боломжгүй.', steps: ['Энэ хуудсыг компьютерийнхээ Chrome эсвэл Edge хөтчөөр нээгээрэй.', 'Асуухад «Зөвшөөрөх» (Allow) товчийг дараарай.'] };
    if (n === 'NotAllowedError' || n === 'PermissionDeniedError' || n === 'SecurityError') {
      var no = 'Микрофон ашиглах зөвшөөрөл алга. Санаа зоволтгүй — микрофонгүйгээр үргэлжлүүлж болно.';   // lesson_fix2_patch
      if (E.inApp) return { msg: no, steps: [
        'Фэйсбүүк, Мессенжер доторх хөтөч микрофоныг ихэвчлэн зөвшөөрдөггүй.',
        'Баруун дээд буланд байгаа ⋯ товчийг дараад «Хөтчөөр нээх» (Open in browser) гэснийг сонгоорой.',
        (E.ios ? 'Safari' : 'Chrome') + ' хөтөч дээр асуухад «Allow» (Зөвшөөрөх) товчийг дараарай.'] };
      if (E.ios && E.chromeIos) return { msg: no, steps: [
        'Утасныхаа Settings → Apps → Chrome хэсэгт орж «Microphone» гэснийг асаагаарай. iOS 17 болон түүнээс хуучин бол Settings → Chrome гэж байна.',
        RELOAD] };
      if (E.ios) return { msg: no, steps: [
        'Хуудсаа дахин ачаалаад (хаягийн мөрний ↻ тэмдэг), асуухад «Allow» товчийг дараарай.',
        'Дахин асуухгүй бол: Settings → Apps → Safari → Microphone хэсэгт орж «Allow» гэснийг сонгоорой. Хуучин iPhone дээр Settings → Safari → Microphone гэж байна.']
        .concat(E.standalone ? ['Нүүр дэлгэцээс нээсэн бол Safari хөтчөөр нээж үзээрэй.'] : []) };
      if (E.android) return { msg: no, steps: [
        'Хаягийн мөрний зүүн талын жижиг тэмдгийг дараарай.',
        'Гарч ирсэн цонхны «Permissions» (Зөвшөөрөл) хэсгээс «Microphone» (Микрофон) гэснийг асаагаарай.',
        RELOAD,
        'Дээрх хэсэгт «Microphone» байхгүй бол: утасны Settings → Apps → Chrome → Permissions → Microphone хэсэгт орж «Allow only while using the app» гэснийг сонгоорой.'] };
      var mac = /Mac/.test((global.navigator && global.navigator.platform) || ''), sys = /system/i.test(String((err && err.message) || ''));   /* mic_desk_v1 */
      var osStep = mac ? 'Компьютерийн тохиргоо: System Settings → Privacy & Security → Microphone хэсэгт хөтчөө (Chrome) асаагаарай. Дараа нь хөтчөө хаагаад дахин нээгээрэй.'
        : 'Компьютерийн тохиргоо: Settings → Privacy & security → Microphone хэсэгт «Microphone access» ба «Let desktop apps access your microphone»-ыг асаагаарай. Дараа нь хөтчөө хаагаад дахин нээгээрэй.';
      if (sys) return { msg: 'Компьютерийн тохиргоо хөтчид микрофон ашиглахыг хориглосон байна.', steps: [osStep, RELOAD] };
      return { msg: no, steps: [
        'Хаягийн мөрний зүүн талын тэмдгийг (ⓘ эсвэл тохиргооны дүрс) дараарай.',
        '«Микрофон» (Microphone) гэснийг «Зөвшөөрөх» (Allow) болгоорой. Асуултыг хэд хэдэн удаа хаасан бол хөтөч дахин асуухгүй тул эндээс өөрөө зөвшөөрнө.',
        RELOAD,
        'Тэгээд ч ажиллахгүй бол: ' + osStep] };
    }
    if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError')
      return { msg: E.mobile ? 'Утасны микрофон олдсонгүй. Чихэвч залгасан бол салгаад дахин оролдоорой.' : 'Микрофон олдсонгүй. Микрофоноо залгаад дахин оролдоорой.', steps: [] };
    if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError')
      return { msg: 'Микрофоныг өөр хэрэглүүр ашиглаж байна. Утсаар ярьж байгаа бол дуусгаад, дуу бичдэг бусад хэрэглүүрээ хаагаад дахин оролдоорой.', steps: [] };
    return { msg: 'Бичлэг хийж чадсангүй. Дахин оролдоорой.', steps: [] };
  }
  function micErrMsg(err, E) { var m = micErr(err, E || env()); return [m.msg].concat(m.steps).join(' '); }

  /* ---------------- Цонх (overlay) ---------------- */
  var current = null;   // нэг удаад нэг цонх
  function Overlay(full) {
    ensureCss();
    this.opener = doc.activeElement;
    var ov = doc.createElement('div'); ov.className = 'ztr-ov' + (full ? ' ztr-full' : '');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    var box = doc.createElement('div'); box.className = 'ztr-box'; ov.appendChild(box);
    // Ард байгаа хуудсыг Tab, дэлгэц уншигчаас нуух
    this.hidden = [];
    var kids = doc.body.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.className && /\bztr-ov\b/.test(k.className)) continue;
      if (k.hasAttribute('inert') || k.tagName === 'SCRIPT' || k.tagName === 'STYLE') continue;
      k.setAttribute('inert', ''); k.setAttribute('aria-hidden', 'true'); this.hidden.push(k);
    }
    doc.body.appendChild(ov);
    this.ov = ov; this.box = box;
  }
  Overlay.prototype.set = function (html, label) {
    if (!this.ov) return;                           // хаасны дараа ирсэн хоцорсон дуудлага
    this.box.innerHTML = html;
    if (this.box.querySelector('#ztr-h')) { this.ov.setAttribute('aria-labelledby', 'ztr-h'); this.ov.removeAttribute('aria-label'); }
    else if (label) { this.ov.setAttribute('aria-label', label); this.ov.removeAttribute('aria-labelledby'); }
    var f = this.box.querySelector('[data-focus]') || this.box.querySelector('button');
    if (f) { try { f.focus(); } catch (e) {} }
  };
  Overlay.prototype.full = function (on) { if (this.ov) this.ov.className = 'ztr-ov' + (on ? ' ztr-full' : ''); };
  Overlay.prototype.on = function (fn) { this.box.onclick = function (e) { var b = e.target.closest ? e.target.closest('[data-z]') : null; if (b && !b.disabled) fn(b.getAttribute('data-z'), b, e); }; };
  Overlay.prototype.close = function () {
    if (this.ov && this.ov.parentNode) this.ov.parentNode.removeChild(this.ov);
    this.ov = null;
    this.hidden.forEach(function (k) { k.removeAttribute('inert'); k.removeAttribute('aria-hidden'); }); this.hidden = [];
    if (this.opener && this.opener.focus && doc.contains(this.opener)) { try { this.opener.focus(); } catch (e) {} }
  };

  /* ---------------- Холбоос хуулах ---------------- */
  // execCommand-ийг товч дарсан агшинд (синхрон) түрүүлж оролдоно: Facebook, Instagram-ийн iPhone хөтөчид clipboard API-ийн дараа ажилладаггүй.
  function copyText(text) {
    var ok = false;
    try {
      var t = doc.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.top = '-1000px'; t.style.fontSize = '16px';
      doc.body.appendChild(t); t.select(); try { t.setSelectionRange(0, text.length); } catch (e) {}
      ok = !!(doc.execCommand && doc.execCommand('copy')); doc.body.removeChild(t);
    } catch (e) { ok = false; }
    if (ok) return Promise.resolve(true);
    return new Promise(function (res) {
      try {
        var cb = global.navigator.clipboard;
        if (cb && cb.writeText) cb.writeText(text).then(function () { res(true); }, function () { res(false); });
        else res(false);
      } catch (e) { res(false); }
    });
  }
  function copyAndTell(O, url) {
    copyText(url).then(function (ok) {
      var p = O.box && O.box.querySelector('#ztr-cp'); if (!p) return;
      if (ok) { p.className = 'ztr-ins ztr-ok'; p.textContent = 'Холбоос хуулагдлаа. Одоо Safari эсвэл Chrome хөтчөө нээгээд хаягийн мөрийг удаан дараарай. Гарч ирсэн «Paste and Go» эсвэл «Paste» (Буулгах) гэснийг сонгоорой.'; return; }
      p.className = 'ztr-ins';
      p.innerHTML = 'Доорх холбоосыг удаан дараад «Copy» (Хуулах) гэснийг сонгоорой:<textarea class="ztr-url" rows="2" spellcheck="false" autocapitalize="off">' + esc(url) + '</textarea>';
      var ta = p.querySelector('textarea');
      if (ta) ta.addEventListener('focus', function () { try { ta.select(); ta.setSelectionRange(0, url.length); } catch (e) {} });
    });
  }

  /* ---------------- Апп доторх хөтчийн анхааруулга ---------------- */
  function inAppHtml(E, url) {   // 2027-01-02 эзэн «илүү хялбар»: нэг мөр + нэг гол товч, заавар эвхэгдэнэ
    var base = url.split('#')[0], br = E.android ? 'Chrome' : 'Safari';
    var app = E.inAppName ? esc(({ Facebook: 'Фэйсбүүк', Messenger: 'Мессенжер', Instagram: 'Инстаграм' })[E.inAppName] || E.inAppName) : 'Энэ хэрэглүүр';
    var direct = '';
    if (E.android) direct = '<a class="ztr-btn ztr-pri" data-z="chrome" data-focus href="intent://' + esc(base.replace(/^https?:\/\//, '')) +
      '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + esc(encodeURIComponent(base)) + ';end">Chrome-оор нээх</a>';
    else if (E.ios) direct = '<a class="ztr-btn ztr-pri" data-z="safari" data-focus href="x-safari-' + esc(url) + '">Safari-аар нээх</a>';
    var how = E.android ? '<li>Баруун дээд буланд байгаа <b>⋮</b> товчийг дарна.</li><li><b>«Chrome-оор нээх»</b> (Open in Chrome) гэснийг сонгоно.</li>'
      : '<li>Дэлгэцийн буланд байгаа <b>⋯</b> товчийг дарна.</li><li><b>«Safari-аар нээх»</b> (Open in external browser) гэснийг сонгоно.</li>';
    return '<h2 id="ztr-h">' + br + '-аар нээнэ үү</h2>' +
      '<p class="ztr-ins">' + app + ' дотор микрофон ажиллахгүй.</p>' +
      (direct || '<button type="button" class="ztr-pri" data-z="copy" data-focus>Холбоосыг хуулах</button>') +
      '<button type="button" data-z="self">Микрофонгүйгээр үргэлжлүүлэх</button>' +
      '<details class="ztr-how"><summary>Товч ажиллахгүй бол</summary><ol class="ztr-steps">' + how + '</ol>' +
      (direct ? '<button type="button" data-z="copy">Холбоосыг хуулах</button>' : '') +
      '<p class="ztr-ins" id="ztr-cp" aria-live="polite"></p>' +
      '<button type="button" class="ztr-link" data-z="try">Энд оролдож үзэх</button></details>';
  }
  // Бие даасан хэрэглээ: хуудас нээгдэхэд дуудаж болно. onContinue() — «Энд үргэлжлүүлэх»
  var card = null;
  function inAppCard(opts) {
    opts = opts || {};
    if (current) current.cancel();
    if (card) { card.close(); card = null; }
    var E = env(), url = opts.url || global.location.href;
    emit('inapp', { app: E.inAppName });
    var O = card = new Overlay(true);
    O.set(inAppHtml(E, url).replace('Микрофонгүйгээр үргэлжлүүлэх', 'Энд үргэлжлүүлэх').replace('<button type="button" class="ztr-link" data-z="try">Энд оролдож үзэх</button>', ''), 'Хөтөч солих');
    O.on(function (z, b, e) {
      if (z === 'copy') return copyAndTell(O, url);
      if (z === 'self') { O.close(); card = null; if (opts.onContinue) opts.onContinue(); }
    });
    return O;
  }

  /* ---------------- Бичлэг хийх ---------------- */
  var histSeq = 0, iosHintShown = false;
  function record(opts) {
    opts = opts || {};
    var reuseHist = false;
    if (current) { current.cancel(true); reuseHist = true; }
    if (card) { card.close(); card = null; }
    var E = env();
    var maxSec = Math.max(3, Math.min(Number(opts.maxSec) || 40, 60));
    var say = typeof opts.say === 'function' ? opts.say : ttsFallback;
    var modelText = opts.modelText ? String(opts.modelText) : '';
    var hasModel = !!(modelText || opts.modelAudio);
    var title = opts.title || 'Ярих дасгал';
    var doneLabel = opts.doneLabel || 'Үргэлжлүүлэх';
    var askMs = Number(opts.askMs) || ASK_MS;
    var useSR = opts.transcript === true || (opts.transcript !== false && E.hasSR && !E.mobile && E.chromium);
    // §26 (нэг даралт): autoStop — ярианы дараа silenceMs (анхдагч 2,5 с) чимээгүй болоход өөрөө зогсоно; autoDone — бичлэг хэвийн бол «Үргэлжлүүлэх» дэлгэцгүйгээр шууд өгнө
    var autoStop = opts.autoStop === true, autoDone = opts.autoDone === true, silenceMs = Math.max(1000, Number(opts.silenceMs) || 2500);
    var O = new Overlay(false);
    var S = { stream: null, mr: null, chunks: [], t0: 0, t1: 0, tick: null, raf: null, ctx: null, an: null, peak: 0, metered: false,
      blob: null, url: '', audio: null, mAudio: null, sr: null, srEnded: true, srWait: null, text: '', interim: '', done: false, stopping: false,
      failed: false, askT: null, view: '', playing: '', popped: false };
    var gen = 0, playTok = 0;
    var resolveFn;
    var promise = new Promise(function (r) { resolveFn = r; });

    /* --- Android «Буцах» товч: цонхыг хаана, хуудсаас гаргахгүй --- */
    var hid = 'ztr' + (++histSeq), pushed = false, H = global.history;
    try {
      if (H && H.pushState) {
        if (reuseHist && H.state && H.state.ztrRec) H.replaceState({ ztrRec: hid }, '');
        else H.pushState({ ztrRec: hid }, '');
        pushed = true;
      }
    } catch (e) { pushed = false; }
    function repush() { try { if (pushed) H.pushState({ ztrRec: hid }, ''); } catch (e) {} }
    function onPop() {
      if (S.done) return;
      if (H.state && H.state.ztrRec === hid) return;
      if (recording()) { repush(); stop(); return; }                   // бичиж байхад: зогсоож, бичлэгийг хадгална
      if (S.view === 'confirm' || hasRecording()) { repush(); return S.view === 'confirm' ? viewReview() : viewConfirm(); }
      S.popped = true; finish({ ok: false, cancelled: true });
    }
    function onHash() { if (!S.done) { S.popped = true; finish({ ok: false, cancelled: true }); } }
    function onKey(e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      if (S.view === 'confirm') return viewReview();
      askClose();
    }

    function finish(res, keepHist) {
      if (S.done) return; S.done = true;
      gen++; clearTimeout(S.askT);
      stopPlay();                                   // тоглуулах токеныг эхэлж хүчингүй болгоно (cancel → onend гинжийг таслана)
      cleanupRec(); sess('auto');
      if (S.url && !(res && res.ok && res.blob)) { try { URL.revokeObjectURL(S.url); } catch (e) {} }
      O.close(); current = null;
      doc.removeEventListener('visibilitychange', onHide); global.removeEventListener('pagehide', onHide);
      global.removeEventListener('popstate', onPop); global.removeEventListener('hashchange', onHash);
      doc.removeEventListener('keydown', onKey);
      var deliver = function () { if (typeof opts.onDone === 'function') { try { opts.onDone(res); } catch (e) {} } resolveFn(res); };
      var mine = false; try { mine = pushed && H.state && H.state.ztrRec === hid; } catch (e) {}
      if (mine && !keepHist && !S.popped) {
        // Өөрийн нэмсэн түүхийн мөрийг арилгаад, дараа нь л хариу өгнө (дуудсан тал шинэ хуудас руу шилжихэд саад болохгүй)
        var tm = null, h = function () { global.removeEventListener('popstate', h); clearTimeout(tm); deliver(); };
        global.addEventListener('popstate', h); tm = setTimeout(h, 400);
        try { H.back(); } catch (e) { h(); }
      } else deliver();
    }
    current = { cancel: function (keepHist) { finish({ ok: false, cancelled: true }, keepHist); } };

    var head = function (noPrompt) { return '<h2 id="ztr-h">' + esc(title) + '</h2>' + (opts.prompt && !noPrompt ? '<p class="ztr-ins">' + esc(opts.prompt) + '</p>' : ''); };
    var modelBox = function () { return modelText ? '<div class="ztr-model" lang="en">' + esc(modelText) + '</div>' : ''; };
    var closeBtn = '<button type="button" class="ztr-link" data-z="cancel">Хаах</button>';
    var allowWord = E.android ? '«Allow while visiting the site»' : '«Allow» (Зөвшөөрөх)';
    function show(view, html, label) { S.view = view; O.set(html, label || title); }

    function viewIntro() {
      O.full(false);
      show('intro', head() + modelBox() + (hasModel ? '<button type="button" data-z="model">Жишээг сонсох</button>' : '') +
        '<p class="ztr-ins">Бэлэн болсон үедээ «Бичлэг хийх» товчийг дараарай. Анх удаа ' + (E.mobile ? 'утас тань' : 'хөтөч') +
        ' микрофон ашиглах зөвшөөрөл асууна. Тэр үед ' + allowWord + ' товчийг дараарай.</p>' +
        '<button type="button" class="ztr-rec" data-z="start" data-focus>Бичлэг хийх</button>' +
        '<button type="button" class="ztr-link" data-z="self">Микрофонгүйгээр үргэлжлүүлэх</button>' + closeBtn);
    }
    function viewAsking() {
      // Android-ийн зөвшөөрлийн цонх доороос гарч ирдэг тул зааврыг хамгийн дээр байрлуулна
      O.full(false);
      show('asking', '<p class="ztr-ins" role="status"><span class="ztr-dot"></span><b>Микрофон ашиглах зөвшөөрөл хүсэж байна.</b></p>' +
        '<p class="ztr-ins">Дэлгэц дээр гарч ирсэн цонхонд ' + allowWord + ' товчийг дараарай.</p>' + head(true) +
        '<div id="ztr-stuck" aria-live="polite"></div>' + closeBtn);
    }
    function showStuck() {
      var el = O.box && O.box.querySelector('#ztr-stuck'); if (!el) return;
      emit('mic_stuck', { ios: E.ios, android: E.android, inApp: E.inAppName });
      el.innerHTML = '<div class="ztr-warn">Зөвшөөрөл асуух цонх гарч ирэхгүй байна уу? Хуудсаа дахин ачаалаад оролдоно уу, эсвэл микрофонгүйгээр үргэлжлүүлээрэй.</div>' +
        '<button type="button" class="ztr-pri" data-z="self">Микрофонгүйгээр үргэлжлүүлэх</button>' +
        '<button type="button" data-z="start">Дахин оролдох</button>';
    }
    function viewRec() {
      show('rec', head(!!modelText) + modelBox() +
        '<p class="ztr-ins" role="status"><span class="ztr-dot"></span><b>Бичлэг хийж байна.</b> Англиар чанга, тод яриарай.</p>' +
        '<div class="ztr-time" id="ztr-t" aria-live="off">0:00 / ' + mmss(maxSec) + '</div><div class="ztr-bar"><i id="ztr-b"></i></div>' +
        '<div class="ztr-lvl" aria-hidden="true"><i id="ztr-l"></i></div><p class="ztr-ins">Таныг ярихад ногоон зураас хөдөлнө.' + (autoStop ? '<span id="ztr-as" hidden> Ярьж дуусаад «Дууслаа» товчийг дарна. Дарахгүй бол таныг чимээгүй болоход бичлэг өөрөө зогсоно.</span>' : '') + '</p>' +
        '<p class="ztr-ins" id="ztr-w" aria-live="polite"></p>' +
        (S.sr ? '<p class="ztr-ins">Хөтөч таны яриаг ингэж таньж байна:</p><p id="ztr-tr" lang="en"></p>' : '') +
        '<button type="button" class="ztr-pri" data-z="stop" data-focus>' + (autoStop ? '<span aria-hidden="true">■</span> Дууслаа' : 'Зогсоох') + '</button>');
    }
    function doneRes() { return { ok: true, blob: S.blob, url: S.url, mimeType: S.blob.type || baseMime(S.mime), durationSec: S.dur, transcript: S.text || '', quiet: isQuiet(), selfCheck: false, autoStopped: !!S.auto }; }
    function isShort() { return S.dur < 0.8 || !S.blob || S.blob.size < 200; }
    function isQuiet() { return S.metered && S.peak < 0.02; }
    function hasRecording() { return !!S.blob && !isShort() && (S.view === 'review' || S.view === 'confirm'); }
    function viewReview() {
      O.full(false);
      var short = isShort(), quiet = isQuiet() && !short;
      var again = function (pri) { return '<button type="button" data-z="again"' + (pri ? ' class="ztr-rec" data-focus' : '') + '>Дахин бичлэг хийх</button>'; };
      var listen = short ? '' : '<button type="button" data-z="play">Өөрийнхөө бичлэгийг сонсох</button>' +
        (hasModel ? '<button type="button" data-z="compare">Жишээтэй харьцуулж сонсох</button>' : '');
      var hint = '';
      if (!short && E.ios && !iosHintShown) { iosHintShown = true; hint = '<p class="ztr-mute">Дуу сул сонсогдвол утасныхаа дууг чангалаарай.</p>'; }
      var html = head(true) + modelBox();
      if (short) {
        html += '<div class="ztr-warn" role="alert">Бичлэг хэт богино байна. «Дахин бичлэг хийх» товчийг дараад ярьж эхлээрэй.</div>' +
          again(true) + '<button type="button" class="ztr-link" data-z="self">Микрофонгүйгээр үргэлжлүүлэх</button>' + closeBtn;
      } else {
        html += '<p class="ztr-ins ztr-ok"><b>Бичлэг бэлэн боллоо</b> (' + mmss(S.dur) + '). Бичлэгээ сонсож шалгаад «' + esc(doneLabel) + '» товчийг дараарай.</p>' +
          (quiet ? '<div class="ztr-warn" role="alert">Таны дуу бараг сонсогдсонгүй. Утасны доод хэсэгт байдаг микрофоныг хуруугаараа таглаагүй эсэхээ шалгаарай. Дараа нь утсаа ойртуулж, чанга ярьж дахин бичлэг хийгээрэй.' +
            (E.android ? '<br>Утасны дээд цэсний «Microphone access» унтарсан бол асаагаарай.' : '') + '</div>' : '') +
          (S.text ? '<p class="ztr-ins">Хөтөч таны яриаг ингэж таньлаа:</p><p lang="en">«' + esc(S.text) + '»</p>' : '') +
          '<p class="ztr-ins ztr-bad" id="ztr-pm" aria-live="polite"></p>' +
          (quiet ? again(true) + listen + '<button type="button" data-z="done">' + esc(doneLabel) + '</button>'
                 : '<button type="button" class="ztr-pri" data-z="done" data-focus>' + esc(doneLabel) + '</button>' + listen + again(false)) +
          hint + closeBtn;
      }
      show('review', html);
    }
    function viewConfirm() {
      O.full(false);
      show('confirm', '<h2 id="ztr-h">Бичлэгээ устгаад гарах уу?</h2>' +
        '<button type="button" class="ztr-pri" data-z="stay" data-focus>Үгүй, буцах</button>' +
        '<button type="button" data-z="leave">Тийм, гарах</button>');
    }
    function viewError(err) {
      O.full(false);
      var m = micErr(err, E);
      if (m.iab) {   // 2027-01-02: апп доторх хөтөч — Safari/Chrome руу нэг товч, бусад нь эвхэгдэнэ
        var u0 = opts.url || global.location.href;
        return show('error', head(true) + '<div class="ztr-warn ztr-calm" role="status">' + esc(m.msg) + '</div>' + inAppHtml(E, u0).replace(/^<h2[^>]*>[^<]*<\/h2><p class="ztr-ins">[^<]*<\/p>/, '') + closeBtn);
      }
      var calm = /Санаа зоволтгүй/.test(m.msg);   // C-D17: зөвшөөрөлгүй бол тайван мэдэгдэл (улаан алдаа биш)
      show('error', head(true) + '<div class="ztr-warn' + (calm ? ' ztr-calm' : ' ztr-bad') + '" role="' + (calm ? 'status' : 'alert') + '">' + esc(m.msg) + '</div>' +
        '<button type="button" class="ztr-pri" data-z="self" data-focus>Микрофонгүйгээр үргэлжлүүлэх</button>' +   // lesson_fix2_patch: зам эхэнд, заавар эвхэгдэнэ
        (m.steps.length ? '<details class="ztr-how"><summary>Зөвшөөрөл яаж өгөх вэ?</summary><ol class="ztr-steps">' + m.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></details>' : '') +
        '<button type="button" data-z="start">Дахин оролдох</button>' + closeBtn);
    }
    function viewSelf() {
      O.full(false);
      show('self', '<h2 id="ztr-h">' + (E.inApp ? 'Чангаар хэлээрэй' : 'Микрофонгүйгээр дасгал хийх') + '</h2>' + (opts.prompt ? '<p class="ztr-ins">' + esc(opts.prompt) + '</p>' : '') + modelBox() +
        '<p class="ztr-ins">' + (hasModel ? 'Жишээг сонсоод чангаар давтаж хэлээрэй.' : 'Англиар чангаар хэлээрэй.') + '</p>' +
        (hasModel ? '<button type="button" data-z="model">Жишээг сонсох</button>' : '') +
        '<button type="button" class="ztr-pri" data-z="said" data-focus>Би чангаар хэлсэн</button>' +
        (E.inApp ? (function () { var u = opts.url || global.location.href, base = u.split('#')[0];
          return E.android ? '<a class="ztr-link" data-z="chrome" href="intent://' + esc(base.replace(/^https?:\/\//, '')) + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + esc(encodeURIComponent(base)) + ';end">Микрофоноор ярих бол Chrome-оор нээх</a>'
            : E.ios ? '<a class="ztr-link" data-z="safari" href="x-safari-' + esc(u) + '">Микрофоноор ярих бол Safari-аар нээх</a>' : ''; })()
          : '<button type="button" class="ztr-link" data-z="start">Микрофоноор дахин оролдох</button>') + closeBtn, 'Микрофонгүйгээр дасгал хийх');
    }
    function viewInApp() { O.full(true); show('inapp', inAppHtml(E, opts.url || global.location.href) + closeBtn, 'Хөтөч солих'); }
    function askClose() {
      if (hasRecording() && S.view === 'review') return viewConfirm();
      if (recording()) return stop();
      finish({ ok: false, cancelled: true });
    }

    /* --- тоглуулах: токен нь хаасан/дахин бичиж эхэлсэн үед хоцорсон onend дуудлагыг таслана --- */
    function recording() { return !!(S.mr && S.mr.state === 'recording'); }
    function guard(fn) { var t = playTok; return function () { if (!S.done && t === playTok && !recording() && fn) fn(); }; }
    function labelReset() {
      if (!O.box) return;
      var bs = O.box.querySelectorAll('[data-l]');
      for (var i = 0; i < bs.length; i++) { bs[i].textContent = bs[i].getAttribute('data-l'); bs[i].removeAttribute('data-l'); }
    }
    function labelPlaying(z) {
      var b = O.box && O.box.querySelector('[data-z="' + z + '"]'); if (!b) return;
      b.setAttribute('data-l', b.textContent); b.textContent = MSG.playing;
    }
    function stopPlay() {
      playTok++; S.playing = '';
      [S.audio, S.mAudio].forEach(function (a) { if (a) { a.onended = null; a.onerror = null; try { a.pause(); } catch (e) {} } });
      stopTts(); labelReset();
    }
    function playFail() {
      S.playing = ''; labelReset();
      var p = O.box && O.box.querySelector('#ztr-pm'); if (p) p.textContent = MSG.playFail;
    }
    function ensureOwnAudio() {
      if (!S.audio && S.url) {
        var a = new global.Audio(); a.setAttribute('playsinline', ''); a.preload = 'auto'; a.src = S.url;
        try { a.load(); } catch (e) {}
        S.audio = a;
      }
      return S.audio;
    }
    function playEl(a, then, onFail) {
      var t = playTok;
      a.onended = guard(then || noop);
      try { a.currentTime = 0; } catch (e) {}
      var p;
      try { p = a.play(); } catch (e) { return onFail(); }
      if (p && p.catch) p.catch(function () { if (t === playTok && !S.done) onFail(); });
    }
    function playOwn(then) {
      var a = ensureOwnAudio();
      if (!a) { if (then) then(); return; }
      playEl(a, then, playFail);
    }
    function playModel(then) {
      var end = guard(then || noop);
      var viaTts = function () { if (modelText) say(modelText, { end: end }); else playFail(); };
      if (opts.modelAudio) {
        if (!S.mAudio) { try { S.mAudio = new global.Audio(opts.modelAudio); S.mAudio.setAttribute('playsinline', ''); } catch (e) { S.mAudio = null; } }
        if (S.mAudio) return playEl(S.mAudio, then, viaTts);
      }
      if (modelText) say(modelText, { end: end }); else end();
    }
    function play(z) {
      if (S.playing === z) return stopPlay();      // тоглож байхад дахин дарвал зогсоно
      stopPlay();
      var p = O.box && O.box.querySelector('#ztr-pm'); if (p) p.textContent = '';
      S.playing = z; labelPlaying(z);
      var over = guard(function () { S.playing = ''; labelReset(); });
      if (z === 'play') return playOwn(over);
      if (z === 'model') return playModel(over);
      ensureOwnAudio();                            // iOS: тоглуулагчийг товч дарсан агшинд үүсгэнэ
      playModel(function () { setTimeout(guard(function () { playOwn(over); }), 400); });
    }

    /* --- бичлэг --- */
    function fail(err) {
      if (S.done) return;
      S.failed = true; clearTimeout(S.askT);
      cleanupRec(); sess('auto');
      var reason = (err && (err.name || err.code)) || String(err || 'error');
      emit('mic_error', { reason: reason, ios: E.ios, android: E.android, standalone: E.standalone, inApp: E.inAppName, ua: String(global.navigator.userAgent || '').slice(0, 120) });
      viewError(err);
    }
    function startMeter(stream) {
      try {
        var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return;
        // Микрофон ажиллаж эхэлсний дараа үүсгэнэ (iOS дээр дээжлэх давтамж таарна). Чимээгүй (gain 0) гаралттай холбоно:
        // хуучин WebKit гаралтгүй граф боловсруулдаггүй.
        var ctx = S.ctx = new AC();
        var src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
        if (ctx.createGain) { var g = ctx.createGain(); g.gain.value = 0; an.connect(g); g.connect(ctx.destination); }
        if (ctx.state !== 'running' && ctx.resume) { try { var rp = ctx.resume(); if (rp && rp.catch) rp.catch(noop); } catch (e) {} }
        S.an = an;
        var buf = new Float32Array(an.fftSize), RAF = global.requestAnimationFrame || function (f) { return setTimeout(f, 50); };
        var loop = function () {
          if (!S.an || S.ctx !== ctx) return;
          if (an.getFloatTimeDomainData) an.getFloatTimeDomainData(buf);
          else { var b8 = new Uint8Array(an.fftSize); an.getByteTimeDomainData(b8); for (var j = 0; j < b8.length; j++) buf[j] = (b8[j] - 128) / 128; }
          var sum = 0, nz = false;
          for (var i = 0; i < buf.length; i++) { if (buf[i] !== 0) nz = true; sum += buf[i] * buf[i]; }
          var rms = Math.sqrt(sum / buf.length);
          // Зөвхөн ажиллаж буй, бодит дуу авч буй үед тооцно: эс бөгөөс «дуу сонсогдсонгүй» гэж буруу анхааруулна
          if (ctx.state === 'running' && nz) { S.metered = true; if (rms > S.peak) S.peak = rms; }
          if (autoStop && ctx.state === 'running' && nz && recording() && !S.stopping && S.t0) {   // §26: ярьж дуусахад өөрөө зогсоно
            var now = Date.now(), el = now - S.t0, dt = S.lt ? Math.min(200, now - S.lt) : 0; S.lt = now;
            if (!S.asShown) { S.asShown = true; var asl = O.box && O.box.querySelector('#ztr-as'); if (asl) asl.hidden = false; }
            var thr = Math.max(0.012, Math.min(0.045, (S.floor === 1 ? Math.min(rms, 0.01) : S.floor) * 3));   // нам дуунд (onetap_elt 5, code 9)
            if (!S.voiced && rms < S.floor) S.floor = rms;   // ярихаас өмнөх чимээ
            if (rms > thr) { S.voiced += dt; S.lastVoice = now; }
            else if (S.voiced && rms > thr * 0.6) S.lastVoice = now;   // гистерезис: сул төгсгөл ч яриа
            var we = O.box && O.box.querySelector('#ztr-w'), quietMs = S.lastVoice ? now - S.lastVoice : 0;
            if (we && S.voiced >= 400) we.textContent = quietMs > Math.min(1500, silenceMs / 2) ? 'Зогсох гэж байна… Үргэлжлүүлэн ярьвал бичлэг үргэлжилнэ.' : '';
            if (S.voiced >= 400 && el >= 4000 && quietMs >= silenceMs) { S.auto = true; stop(); return; }
          }
          var l = O.box && O.box.querySelector('#ztr-l'); if (l) l.style.width = Math.min(100, Math.round(rms * 400)) + '%';
          S.raf = RAF(loop);
        };
        loop();
      } catch (e) { S.an = null; }
    }
    function startSR() {
      if (!useSR) return;
      try {
        var SR = global.SpeechRecognition || global.webkitSpeechRecognition, r = new SR();
        r.lang = opts.lang || 'en-US'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
        var fin = [];
        r.onresult = function (ev) {
          var inter = '';
          for (var i = ev.resultIndex || 0; i < ev.results.length; i++) { var x = ev.results[i]; if (x.isFinal) fin.push(x[0].transcript.trim()); else inter += x[0].transcript; }
          S.text = fin.join(' ').trim(); S.interim = inter;
          var el = O.box && O.box.querySelector('#ztr-tr'); if (el) el.textContent = (S.text + ' ' + inter).trim();
        };
        r.onerror = noop;
        r.onend = function () { S.srEnded = true; if (S.srWait) { var f = S.srWait; S.srWait = null; f(); } };
        S.srEnded = false;
        r.start(); S.sr = r;
      } catch (e) { S.sr = null; S.srEnded = true; }
    }
    // SR-ийн сүүлчийн үр дүн stop()-ийн дараа ирдэг: onend эсвэл 600 мс хүлээнэ
    function waitSR(cb) {
      if (!S.sr || S.srEnded) return cb();
      var once = false, f = function () { if (once) return; once = true; S.srWait = null; cb(); };
      S.srWait = f; setTimeout(f, 600);
    }
    function cleanupRec() {
      clearInterval(S.tick); S.tick = null;
      S.an = null; if (S.raf && global.cancelAnimationFrame) { try { global.cancelAnimationFrame(S.raf); } catch (e) {} }
      if (S.sr && !S.srEnded) { try { S.sr.stop(); } catch (e) {} }
      if (S.stream) { stopTracks(S.stream); S.stream = null; }
      if (S.ctx) { try { if (S.ctx.close) { var cp = S.ctx.close(); if (cp && cp.catch) cp.catch(noop); } } catch (e) {} S.ctx = null; }
    }
    function start() {
      var my = ++gen;
      stopPlay(); cleanupRec(); clearTimeout(S.askT);
      if (S.url) { try { URL.revokeObjectURL(S.url); } catch (e) {} S.url = ''; }
      S.audio = null;
      S.mr = null; S.blob = null; S.chunks = []; S.peak = 0; S.metered = false; S.text = ''; S.interim = ''; S.stopping = false;
      S.sr = null; S.srEnded = true; S.srWait = null; S.failed = false; S.dur = 0;
      S.voiced = 0; S.lastVoice = 0; S.floor = 1; S.lt = 0; S.auto = false; S.asShown = false;
      if (!E.secure) return fail({ name: 'insecure' });
      if (!E.hasGUM) return fail({ name: 'nogum' });
      if (!E.hasMR) return fail({ name: 'nomr' });
      sess('play-and-record');
      viewAsking();
      S.askT = setTimeout(function () { if (my === gen && !S.done && !S.stream) showStuck(); }, askMs);
      var gum;
      try { gum = global.navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
      catch (e) { return fail(e); }
      Promise.resolve(gum).then(function (stream) {
        if (S.done || my !== gen) { stopTracks(stream); return; }   // хаасан эсвэл дахин эхлүүлсэн: энэ микрофоныг шууд унтраана
        clearTimeout(S.askT);
        S.stream = stream;
        try {
          stream.getAudioTracks().forEach(function (t) {
            t.onended = function () { if (my === gen && recording()) stop(); };
            t.onmute = function () { var w = O.box && O.box.querySelector('#ztr-w'); if (w && my === gen) w.textContent = 'Микрофон түр тасарлаа. Зогсоогоод дахин бичлэг хийгээрэй.'; };
            t.onunmute = function () { var w = O.box && O.box.querySelector('#ztr-w'); if (w && my === gen) w.textContent = ''; };
          });
        } catch (e) {}
        var mr, mime = E.mimeType;
        try { mr = mime ? new global.MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 64000 }) : new global.MediaRecorder(stream); }
        catch (e) { try { mr = new global.MediaRecorder(stream); mime = ''; } catch (e2) { return fail(e2); } }
        S.mr = mr; S.mime = mr.mimeType || mime || (E.ios ? 'audio/mp4' : 'audio/webm');
        mr.ondataavailable = function (ev) { if (my === gen && ev.data && ev.data.size) S.chunks.push(ev.data); };
        mr.onerror = function (ev) { if (my === gen && !S.done) fail((ev && ev.error) || { name: 'recorder' }); };
        mr.onstop = function () {
          if (S.done || my !== gen || S.failed) return;   // Chrome onerror-ийн дараа onstop дууддаг: алдааны дэлгэцийг дарж бичихгүй
          S.t1 = S.t1 || Date.now();
          S.dur = Math.round((S.t1 - S.t0) / 100) / 10;
          S.blob = new Blob(S.chunks, { type: baseMime(S.chunks[0] && S.chunks[0].type) || baseMime(S.mime) });
          if (S.stream) { stopTracks(S.stream); S.stream = null; }
          waitSR(function () {
            if (S.done || my !== gen) return;
            if (!S.text && S.interim) S.text = S.interim.trim();
            cleanupRec(); sess('playback');
            try { S.url = URL.createObjectURL(S.blob); } catch (e) { S.url = ''; }
            emit('recorded', { dur: S.dur, mime: S.blob.type, size: S.blob.size, quiet: isQuiet(), metered: S.metered, auto: S.auto });
            if (autoDone && !isShort() && !isQuiet()) return finish(doneRes());   // §26: богино, чимээгүй бичлэг, хиймэл оюуны бичлэг л шалгах дэлгэцтэй
            viewReview();
          });
        };
        startSR();
        try { mr.start(); } catch (e) { return fail(e); }
        S.t0 = Date.now(); S.t1 = 0;
        viewRec(); startMeter(stream);
        S.tick = setInterval(function () {
          var t = (Date.now() - S.t0) / 1000;
          var te = O.box && O.box.querySelector('#ztr-t'), be = O.box && O.box.querySelector('#ztr-b'), we = O.box && O.box.querySelector('#ztr-w');
          if (te) te.textContent = mmss(t) + ' / ' + mmss(maxSec);
          if (be) be.style.width = Math.min(100, t / maxSec * 100) + '%';
          if (we && maxSec - t <= 5 && maxSec - t > 0) we.textContent = Math.ceil(maxSec - t) + ' секунд үлдлээ.';
          if (t >= maxSec) stop();
        }, 250);
      }, function (e) { if (!S.done && my === gen) fail(e); });
    }
    function stop() {
      if (!S.mr || S.stopping) return;
      S.stopping = true; S.t1 = Date.now(); clearInterval(S.tick); S.tick = null;
      if (S.sr) { try { S.sr.stop(); } catch (e) {} }   // эхэлж SR-ийг зогсооно: сүүлчийн үгс ирэх хугацаа өгнө
      try { if (S.mr.state !== 'inactive') S.mr.stop(); else S.mr.onstop(); } catch (e) { fail(e); }
    }
    function onHide(e) { if ((doc.hidden || (e && e.type === 'pagehide')) && recording()) stop(); }
    doc.addEventListener('visibilitychange', onHide);
    global.addEventListener('pagehide', onHide);
    if (pushed) global.addEventListener('popstate', onPop);
    global.addEventListener('hashchange', onHash);
    doc.addEventListener('keydown', onKey);

    O.on(function (z, b, e) {
      if (/^(start|again|try|stop|done|said|leave)$/.test(z)) b.disabled = true;   // давхар дарахаас сэргийлнэ
      if (z === 'cancel') return askClose();
      if (z === 'stay') return viewReview();
      if (z === 'leave') return finish({ ok: false, cancelled: true });
      if (z === 'start' || z === 'again' || z === 'try') return start();
      if (z === 'stop') return stop();
      if (z === 'play' || z === 'model' || z === 'compare') return play(z);
      if (z === 'self') { gen++; clearTimeout(S.askT); stopPlay(); cleanupRec(); sess('auto'); emit('selfcheck_open', {}); return viewSelf(); }
      if (z === 'said') { emit('selfcheck', {}); return finish({ ok: true, selfCheck: true, said: true, blob: null }); }
      if (z === 'copy') { if (e && e.preventDefault) e.preventDefault(); return copyAndTell(O, opts.url || global.location.href); }
      if (z === 'chrome' || z === 'safari') { emit('inapp_open', { via: z }); return; }
      if (z === 'done') return finish(doneRes());
    });

    if (E.inApp && !opts.ignoreInApp) { emit('inapp', { app: E.inAppName }); viewSelf(); }   // 2027-01-02 эзэн «заавар биш, шууд дараагийн алхам»: апп дотор шууд дасгал, Safari холбоос доор нэг мөр
    else if (opts.autoStart === true) start();
    else viewIntro();
    return promise;
  }

  /* ---------------- Илгээх ---------------- */
  function readB64(blob) {
    return new Promise(function (ok, bad) {
      var fr = new global.FileReader();
      fr.onload = function () { var s = String(fr.result || ''); ok(s.slice(s.indexOf(',') + 1)); };
      fr.onerror = function () { bad(fr.error || new Error('read')); };
      fr.readAsDataURL(blob);
    });
  }
  function readBuf(blob) {
    return new Promise(function (ok, bad) {
      var fr = new global.FileReader();
      fr.onload = function () { ok(fr.result); }; fr.onerror = function () { bad(fr.error || new Error('read')); };
      fr.readAsArrayBuffer(blob);
    });
  }
  // Задлахад OfflineAudioContext хэрэглэнэ: iOS-ийн дууны горимд нөлөөлөхгүй. Байхгүй бол энгийн AudioContext.
  function decodeCtx() {
    var OAC = global.OfflineAudioContext || global.webkitOfflineAudioContext, rates = [WAV_RATE, 44100];
    if (OAC) for (var i = 0; i < rates.length; i++) { try { return new OAC(1, 1, rates[i]); } catch (e) {} }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (AC) { try { return new AC(); } catch (e) {} }
    return null;
  }
  // Бичлэгийг 16 кГц моно WAV болгоно (Gemini албан ёсоор дэмждэг хэлбэр), эхэн, төгсгөлийн чимээгүйг болгоомжтой тайрна.
  function toWav(blob) {
    if (!(global.OfflineAudioContext || global.webkitOfflineAudioContext || global.AudioContext || global.webkitAudioContext)) return Promise.reject(new Error('noac'));
    return readBuf(blob).then(function (buf) {
      return new Promise(function (ok, bad) {
        var ctx = decodeCtx(); if (!ctx) return bad(new Error('noac'));
        var done = function (fn, v) { try { if (ctx.close) { var p = ctx.close(); if (p && p.catch) p.catch(noop); } } catch (e) {} fn(v); };
        try {
          var p = ctx.decodeAudioData(buf, function (ab) { done(ok, ab); }, function (e) { done(bad, e || new Error('decode')); });
          if (p && p.catch) p.catch(noop);
        } catch (e) { done(bad, e); }
      });
    }).then(function (ab) {
      var sr = ab.sampleRate, n = ab.length, ch = ab.numberOfChannels, mono = new Float32Array(n), c, i;
      for (c = 0; c < ch; c++) { var d = ab.getChannelData(c); for (i = 0; i < n; i++) mono[i] += d[i] / ch; }
      ab = null;
      // Чимээгүй тайрах. 20 мс хүрээ. Яриа = дор хаяж 3 дараалсан хүрээ (60 мс) -48 dBFS-ээс чанга: товшилт, ханиалгыг тоохгүй,
      // сул яриаг алдахгүй. Үлдэх хэсэг богино (1.5 сек хүрэхгүй, нийтийн 60% хүрэхгүй) бол тайрахгүй: ярианаас алдахаас болгоомжилно.
      var fr = Math.max(1, Math.round(sr * 0.02)), ACT = 0.004, RUN = 3, first = -1, last = -1, run = 0, f;
      for (f = 0; f * fr < n; f++) {
        var s = 0, e2 = Math.min(n, (f + 1) * fr); for (i = f * fr; i < e2; i++) s += mono[i] * mono[i];
        if (Math.sqrt(s / (e2 - f * fr)) > ACT) { run++; if (run >= RUN) { if (first < 0) first = f - RUN + 1; last = f; } }
        else run = 0;
      }
      var a = 0, b = n, pad = Math.round(sr * 0.3);
      if (first >= 0) { a = Math.max(0, first * fr - pad); b = Math.min(n, (last + 1) * fr + pad); }
      var kept = (b - a) / sr, total = n / sr;
      if (kept < 0.5 || (kept < 1.5 && kept < total * 0.6)) { a = 0; b = n; }
      var out = sr > WAV_RATE ? WAV_RATE : sr, ratio = sr / out, m = Math.floor((b - a) / ratio), pcm = new Int16Array(m);
      for (i = 0; i < m; i++) {
        var s0 = a + Math.floor(i * ratio), s1 = Math.max(s0 + 1, a + Math.floor((i + 1) * ratio)), e3 = Math.min(s1, b), acc = 0;
        for (var k = s0; k < e3; k++) acc += mono[k];
        var v = e3 > s0 ? acc / (e3 - s0) : 0; v = v < -1 ? -1 : v > 1 ? 1 : v; pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
      }
      var hdr = new DataView(new ArrayBuffer(44)), w = function (o, t) { for (var j = 0; j < t.length; j++) hdr.setUint8(o + j, t.charCodeAt(j)); };
      w(0, 'RIFF'); hdr.setUint32(4, 36 + m * 2, true); w(8, 'WAVE'); w(12, 'fmt '); hdr.setUint32(16, 16, true); hdr.setUint16(20, 1, true); hdr.setUint16(22, 1, true);
      hdr.setUint32(24, out, true); hdr.setUint32(28, out * 2, true); hdr.setUint16(32, 2, true); hdr.setUint16(34, 16, true); w(36, 'data'); hdr.setUint32(40, m * 2, true);
      return { blob: new Blob([hdr.buffer, pcm.buffer], { type: 'audio/wav' }), mimeType: 'audio/wav', durationSec: Math.round(m / out * 10) / 10 };
    });
  }
  function post(url, body, ms) {
    var ctl = global.AbortController ? new global.AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, ms || UPLOAD_MS) : null;
    return global.fetch(url, { method: 'POST', body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        // Apps Script квот/алдааны HTML хуудас ирж болно: «интернэт» гэж буруу хэлэхгүй
        var bad = { ok: false, error: 'server', retry: true, message: MSG.server };
        if (r.text) return r.text().then(function (t) { try { var j = JSON.parse(t); return j && typeof j === 'object' ? j : bad; } catch (e) { return bad; } });
        return r.json().then(null, function () { return bad; });
      })
      .then(function (j) {
        clearTimeout(tm);
        if (j && j.error === 'auth') { j.message = MSG.auth; j.retry = true; }
        if (j && j.ok === false && (j.error === 'server' || j.error === 'busy') && j.retry !== false) j.retry = true;
        return j;
      }, function () { clearTimeout(tm); return { ok: false, error: 'net', retry: true, message: MSG.net }; });
  }
  function mockGrade(rec, mode) {
    return new Promise(function (ok) {
      setTimeout(function () {
        if (mode === 'queued') return ok({ ok: true, queued: true, id: 'MOCK-1', mock: true, message: MSG.queued });
        ok({ ok: true, queued: false, mock: true, result: { score: 78, fluency: 70, corrected: 'Hello, I am Bold. I am a teacher.', heard: (rec && rec.transcript) || 'Hello, I am Bold. I am teacher.',
          pronunciation_notes: ['«teacher» үгийн «ch» авиаг «ч» гэж тод хэлээрэй.'],
          grammar_advice: ['«I am teacher» биш «I am a teacher» гэж хэлнэ. Мэргэжлийн өмнө «a» тавьдаг.'],
          feedback_mn: 'Сайн байна! Та өөрийгөө ойлгомжтой танилцууллаа. Мэргэжлээ хэлэхдээ a гэдэг үгийг бүү мартаарай.' } });
      }, 600);
    });
  }
  function upload(rec, o) {
    o = o || {};
    if (!rec || !rec.blob) return Promise.resolve({ ok: false, error: 'norec', message: MSG.norec });
    var url = o.url || apiUrl();
    if (o.mock || !url) return mockGrade(rec, o.mock);
    if (!rec.clientId) rec.clientId = newId();       // нэг бичлэг = нэг дугаар: дахин илгээхэд сервер давхар тоолохгүй
    var token = o.token || readToken();
    var conv = o.convert === false ? Promise.reject(new Error('skip')) : toWav(rec.blob);
    return conv.then(function (w) { return w; }, function (e) {
        if (o.convert !== false) emit('wav_fail', { reason: String((e && (e.name || e.message)) || e).slice(0, 60), mime: rec.mimeType || '' });
        return { blob: rec.blob, mimeType: baseMime(rec.mimeType || rec.blob.type), durationSec: rec.durationSec };
      })
      .then(function (a) { return readB64(a.blob).then(function (b64) { return { b64: b64, a: a }; }); })
      .then(function (x) {
        if (x.b64.length > MAX_B64) return { ok: false, error: 'big', message: MSG.big };
        return post(url, { action: 'speakGrade', token: token, clientId: rec.clientId, audio: x.b64, mimeType: x.a.mimeType, durationSec: x.a.durationSec || rec.durationSec,
          task: o.task || '', model: o.model || '', need: o.need || [], n: o.n || '', kind: o.kind || '', anon: o.anon || undefined, deviceId: o.deviceId || undefined, step: o.step || undefined }, o.timeoutMs || UPLOAD_MS);   // try7a: нэвтрэлтгүй туршилтын хичээл
      }, function () { return { ok: false, error: 'read', message: MSG.read }; });
  }
  function check(id, o) {
    o = o || {};
    var url = o.url || apiUrl();
    if (o.mock || !url) return mockGrade(null, false);
    return post(url, { action: 'speakGrade', token: o.token || readToken(), id: id }, 30000);
  }

  /* ---------------- Үр дүн харуулах ---------------- */
  function renderGrade(j) {
    if (!j) return '';
    if (!j.ok) return '<div class="ztr-warn ztr-bad" role="alert">' + esc(j.message || MSG.sendFail) + '</div>';
    if (j.failed) return '<div class="ztr-warn">' + esc(j.message || MSG.failed) + '</div>';
    if (j.queued || !j.result) return '<div class="ztr-warn">' + esc(j.message || MSG.queued) + '</div>';
    var r = j.result, li = function (a) { return (a || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); };
    var zero = !(Number(r.score) > 0);   // чимээгүй/англиар биш: том «0»-ийг харуулахгүй
    return '<div class="ztr-g">' + '<p class="ztr-ins">' + esc(r.feedback_mn) + '</p>' +
      (zero ? '' : '<div class="ztr-score">Оноо: ' + esc(r.score) + ' / 100</div>' +
        '<p class="ztr-ins">Саадгүй ярих: ' + esc(r.fluency) + ' / 100</p>') +
      (r.heard ? '<p class="ztr-mute">Хиймэл оюун таны яриаг ингэж сонслоо:</p><p lang="en">«' + esc(r.heard) + '»</p>' : '') +
      (r.corrected && r.heard && String(r.corrected).replace(/[^a-z0-9]/gi, '').toLowerCase() !== String(r.heard).replace(/[^a-z0-9]/gi, '').toLowerCase() ? '<p class="ztr-mute">Зөв хувилбар:</p><p lang="en"><b>«' + esc(r.corrected) + '»</b></p>' : '') +   /* speak_fix_v1 */
      (r.pronunciation_notes && r.pronunciation_notes.length ? '<b>Дуудлага</b><ul>' + li(r.pronunciation_notes) + '</ul>' : '') +
      (r.grammar_advice && r.grammar_advice.length ? '<b>Дүрмийн зөвлөгөө</b><ul>' + li(r.grammar_advice) + '</ul>' : '') + '</div>';
  }
  // Илгээх + хүлээх мессеж + хариу + «Дахин илгээх» (бичлэг хадгалагдана) + дараалалд орсон бол 60 сек тутам шалгах
  function grade(el, rec, o) {
    o = o || {};
    ensureCss();
    if (el.classList) el.classList.add('ztr-inl');
    if (rec && rec._sending) return rec._sending;                 // давхар дарахад хоёр дахь хүсэлт явуулахгүй
    var slowT = null, polls = 0;
    var alive = function () { return !el.ownerDocument || el.ownerDocument.contains(el); };
    var draw = function (j) {
      var again = o.onAgain && (j.failed && !j.capped || (j.ok && j.result && !(Number(j.result.score) > 0)) || j.error === 'big' || j.error === 'read');
      el.innerHTML = renderGrade(j) +
        (!j.ok && j.retry ? '<button type="button" class="ztr-pri" data-z="resend">Дахин илгээх</button>' : '') +
        (again ? '<button type="button" class="ztr-rec" data-z="again">Дахин бичлэг хийх</button>' : '');
    };
    var poll = function (id) {
      if (polls++ >= POLL_MAX) return;
      setTimeout(function () {
        if (!alive()) return;
        check(id, o).then(function (j) {
          if (!alive()) return;
          if (j && j.ok && j.queued) return poll(id);
          if (j && !j.ok && j.retry) return poll(id);
          if (j) draw(j);
          if (typeof o.onResult === 'function') { try { o.onResult(j); } catch (e) {} }
        });
      }, o.pollMs || POLL_MS);
    };
    el.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('[data-z]') : null; if (!b || b.disabled) return;
      b.disabled = true;
      if (b.getAttribute('data-z') === 'resend') grade(el, rec, o);
      if (b.getAttribute('data-z') === 'again' && o.onAgain) o.onAgain();
    };
    el.innerHTML = '<div class="ztr-wait" role="status"><span class="ztr-dot"></span><span id="ztr-ws">' + esc(MSG.wait) + '</span></div>';
    slowT = setTimeout(function () { var s = el.querySelector('#ztr-ws'); if (s) s.textContent = MSG.slow; }, 45000);
    var p = upload(rec, o).then(function (j) {
      clearTimeout(slowT); if (rec) rec._sending = null;
      j = j || { ok: false, error: 'server', retry: true, message: MSG.server };
      draw(j);
      if (j.ok && j.queued && j.id) poll(j.id);
      if (typeof o.onResult === 'function') { try { o.onResult(j); } catch (e) {} }
      return j;
    });
    if (rec) rec._sending = p;
    return p;
  }

  var R = { record: record, upload: upload, grade: grade, check: check, renderGrade: renderGrade, env: env, inAppCard: inAppCard, toWav: toWav,
    micErrMsg: micErrMsg, MSG: MSG, _inAppName: inAppName, onEvent: null, version: '1.1' };
  global.ZTTRec = R;
})(window);
