/* Zero to Talk — зарын эх сурвалж (?src=), engine_hooks.md §22.
   1) Хуудас нээгдэхэд URL-ийн ?src= утгыг (латин үсэг эсвэл тоогоор эхэлсэн, латин үсэг, тоо, _ -, 40 тэмдэгт хүртэл) АНХНЫ удаа л хадгална (first touch).
      Дараа нь өөр ?src=-тэй холбоосоор орсон ч анхны утга солигдохгүй. 90 хоногийн дараа хуучирсанд тооцож, дараагийн ?src=-ийг хадгална
      (сервер Events-ийг 90 хоног хадгалдагтай ижил). Энэ нь зөвхөн зарын шошго, нууцлалын бодлогод бичсэн.
   2) Сервер рүү (ZTT_CONFIG.API_URL) илгээх POST JSON хүсэлт бүрд "src" талбар нэмнэ (хадгалсан утга байвал).
      Ингэснээр түвшин тогтоох сорил, хичээлийн үйлдэл, нэвтрэлт, захиалга бүгд нэг эх сурвалжтай бүртгэгдэнэ.
   3) window.ZTT_SRC.get() → '' эсвэл хадгалсан утга; window.ZTT_SRC.info() → { s, t, page } эсвэл null.
   Хуудас бүрт config.js-ийн дараа, бусад скриптээс өмнө холбоно. iOS 14-т ажиллана (ES5). */
(function (g) {
  'use strict';
  var KEY = 'ztt:src', RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/, TTL = 90 * 864e5, mem = null;

  function fresh(v) { return v && RE.test(String(v.s)) && !(Number(v.t) > 0 && Date.now() - Number(v.t) > TTL) ? v : null; }
  function read() {
    try { return fresh(JSON.parse(g.localStorage.getItem(KEY) || 'null')); } catch (e) { return null; }
  }
  function param() {
    try {
      var m = /[?&]src=([^&#]*)/.exec(g.location.search || '');
      if (!m) return '';
      var v = decodeURIComponent(m[1].replace(/\+/g, ' ')).replace(/^\s+|\s+$/g, '');
      return RE.test(v) ? v : '';
    } catch (e) { return ''; }
  }
  function info() { return fresh(mem) || read(); }
  function get() { var v = info(); return v ? String(v.s) : ''; }
  // UTF-8 байтын урт (keepalive-ийн хязгаар байтаар; кирилл үсэг 2 байт)
  function bytes(s) { try { return unescape(encodeURIComponent(s)).length; } catch (e) { return s.length * 3; } }

  // Анхны удаа л хадгална (90 хоногоос хуучин бол шинээр)
  (function capture() {
    if (read()) return;
    var p = param();
    if (!p) return;
    var page = String((g.location.pathname || '').split('/').pop() || 'index.html').slice(0, 40);
    var v = { s: p, t: Date.now(), page: page };
    try { g.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { mem = v; }   // хувийн горимд энэ хуудсанд л санана
    if (!read()) mem = v;
  })();

  // Сервер рүү илгээх JSON-д src нэмнэ. Зөвхөн API_URL руу, зөвхөн string JSON биетэй POST. Бусад хүсэлтэд огт хүрэхгүй.
  var orig = g.fetch;
  if (typeof orig === 'function') {
    g.fetch = function (input, init) {
      try {
        var api = (g.ZTT_CONFIG || {}).API_URL, s = get();
        if (s && api && init && typeof input === 'string' && input === api && String(init.method || '').toUpperCase() === 'POST' &&
            typeof init.body === 'string' && init.body.charAt(0) === '{') {
          var body = init.body, nb = null;
          if (body.indexOf('"src"') < 0) {
            // Том бие (дууны base64) задлахгүй: эхэнд нь нэмнэ. s-ийн тэмдэгтүүд (A–Z a–z 0–9 _ -) JSON-д аюулгүй.
            nb = /^\{\s*\}$/.test(body) ? '{"src":"' + s + '"}' : '{"src":"' + s + '",' + body.slice(1);
          } else {
            var b = JSON.parse(body);
            if (b && typeof b === 'object' && b.src == null) { b.src = s; nb = JSON.stringify(b); }
          }
          if (nb && !(init.keepalive && bytes(nb) > 60000)) {        // keepalive-ийн 64 KB хязгаарыг давахгүй
            var o = {}; for (var k in init) if (Object.prototype.hasOwnProperty.call(init, k)) o[k] = init[k];
            o.body = nb; init = o;
          }
        }
      } catch (e) { /* src нэмж чадаагүй ч хүсэлт хэвээр явна */ }
      return arguments.length > 1 || init ? orig.call(g, input, init) : orig.call(g, input);
    };
  }

  g.ZTT_SRC = { get: get, info: info };
})(window);
