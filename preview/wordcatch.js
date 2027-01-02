/* Zero to Talk — «Үг барих» (wordcatch.js v1, эзэн 2026-12-31 18:51: нүүр хуудсанд гоё тоглоом, Дунд шатны үгс).
   Монгол үг дээр гарна, англи үгс бөмбөлөг болж доороос хөөрнө — зөвийг нь дарж барина. 60 секунд, 3 зүрх.
   Нэвтрэхгүйгээр тоглоно. Үгс: Суурь шатны (A2) хичээлийн дунд зэргийн үгс (эзэн 18:58), дуу нь хичээлийн бичлэг. ES5. */
(function (g) {
  'use strict';
  var doc = g.document, W = [["exam","шалгалт","a2_u0_1.new.37"],["improve","сайжруулах","a2_u0_1.new.38"],["practise","дадлага хийх","a2_u0_1.new.39"],["mean","утгатай байх","a2_u0_2.new.43"],["example","жишээ","a2_u0_2.new.44"],["mistake","алдаа","a2_u0_2.new.45"],["translate","орчуулах","a2_u0_2.new.47"],["pronounce","дуудах","a2_u0_2.new.48"],["friendly","найрсаг","a2_u1_1.new.43"],["quiet","дуу цөөтэй","a2_u1_1.new.45"],["lazy","залхуу","a2_u1_1.new.46"],["honest","шударга","a2_u1_1.new.48"],["polite","эелдэг","a2_u1_1.new.49"],["rude","бүдүүлэг","a2_u1_1.new.50"],["generous","өгөөмөр","a2_u1_1.new.51"],["clever","ухаантай","a2_u1_1.new.52"],["patient","тэвчээртэй","a2_u1_1.new.53"],["serious","нухацтай","a2_u1_1.new.54"],["tall","өндөр","a2_u1_2.new.45"],["slim","нарийхан","a2_u1_2.new.46"],["hair","үс","a2_u1_2.new.48"],["curly","буржгар","a2_u1_2.new.49"],["straight","шулуун","a2_u1_2.new.50"],["dark","хар","a2_u1_2.new.51"],["fair","шаргал","a2_u1_2.new.52"],["beard","сахал","a2_u1_2.new.54"],["moustache","сахал","a2_u1_2.new.55"],["eyes","нүд","a2_u1_2.new.56"],["visitor","зочин","a2_u1_3.new.56"],["profile","танилцуулга","a2_u1_4.new.19"],["project","төсөл","a2_u2_1.new.44"],["report","тайлан","a2_u2_1.new.45"],["customer","үйлчлүүлэгч","a2_u2_1.new.46"],["training","сургалт","a2_u2_1.new.48"],["remember","санах","a2_u2_1.new.53"],["need","хэрэгтэй байх","a2_u2_1.new.54"],["prepare","бэлтгэх","a2_u2_1.new.55"],["decide","шийдэх","a2_u2_2.new.43"],["degree","эрдмийн зэрэг","a2_u2_2.new.48"],["skill","ур чадвар","a2_u2_2.new.49"],["interview","ярилцлага","a2_u2_2.new.51"],["earn","олох","a2_u2_2.new.52"],["pass","өгч тэнцэх","a2_u2_2.new.53"],["borrow","зээлж авах","a2_u2_3.new.45"],["lend","зээлдүүлэх","a2_u2_3.new.46"],["charger","цэнэглэгч","a2_u2_3.new.47"],["printer","хэвлэгч","a2_u2_3.new.48"],["level","түвшин","a2_u2_4.new.18"],["timetable","хуваарь","a2_u2_4.new.19"],["iron","индүү","a2_u3_1.new.45"],["kettle","цахилгаан данх","a2_u3_1.new.46"],["heater","халаагуур","a2_u3_1.new.47"],["battery","зай","a2_u3_1.new.49"],["screen","дэлгэц","a2_u3_1.new.50"],["button","товч","a2_u3_1.new.52"],["client","харилцагч","a2_u3_2.new.50"],["calendar","хуанли","a2_u3_3.new.47"],["available","завтай","a2_u3_3.new.48"],["event","арга хэмжээ","a2_u3_4.new.17"],["celebrate","тэмдэглэх","a2_u3_4.new.18"],["flour","гурил","a2_u4_1.new.42"],["salt","давс","a2_u4_1.new.43"],["butter","цөцгийн тос","a2_u4_1.new.45"],["cheese","бяслаг","a2_u4_1.new.46"],["onion","сонгино","a2_u4_1.new.47"],["potato","төмс","a2_u4_1.new.48"],["carrot","лууван","a2_u4_1.new.49"],["cabbage","байцаа","a2_u4_1.new.50"],["garlic","сармис","a2_u4_1.new.51"],["pepper","хар чинжүү","a2_u4_1.new.52"],["tomato","улаан лооль","a2_u4_1.new.53"],["packet","боодол","a2_u4_2.new.42"],["kilo","килограмм","a2_u4_2.new.44"],["litre","литр","a2_u4_2.new.45"],["slice","зүсэм","a2_u4_2.new.46"],["piece","хэсэг","a2_u4_2.new.47"],["spoon","халбага","a2_u4_2.new.48"],["boil","буцалгах","a2_u4_2.new.50"],["starter","эхний хоол","a2_u4_3.new.50"],["dessert","амттан","a2_u4_3.new.52"],["bill","тооцоо","a2_u4_3.new.53"],["dough","зуурмаг","a2_u4_4.new.17"],["steam","уураар жигнэх","a2_u4_4.new.18"],["library","номын сан","a2_u5_1.new.50"],["bakery","талхны дэлгүүр","a2_u5_1.new.51"],["bridge","гүүр","a2_u5_1.new.56"],["corner","булан","a2_u5_1.new.57"],["above","дээр","a2_u5_1.new.58"],["shelf","тавиур","a2_u5_2.new.49"],["desk","бичгийн ширээ","a2_u5_2.new.50"],["lamp","ширээний гэрэл","a2_u5_2.new.51"],["mirror","толь","a2_u5_2.new.52"],["carpet","хивс","a2_u5_2.new.53"],["curtains","хөшиг","a2_u5_2.new.54"],["cupboard","шүүгээ","a2_u5_2.new.55"],["drawer","шургуулга","a2_u5_2.new.56"],["bookcase","номын тавиур","a2_u5_2.new.57"],["cross","хөндлөн гарах","a2_u5_3.new.52"],["along","дагуу","a2_u5_3.new.53"],["rent","түрээс","a2_u5_4.new.19"],["furnished","тавилгатай","a2_u5_4.new.20"],["balcony","тагт","a2_u5_4.new.21"],["college","коллеж","a2_u6_1.new.53"],["become","болох","a2_u6_1.new.54"],["prize","шагнал","a2_u6_1.new.57"],["teach","заах","a2_u6_1.new.58"],["lose","алдах","a2_u6_1.new.60"],["army","цэрэг","a2_u6_1.new.61"],["century","зуун","a2_u6_1.new.62"],["candle","лаа","a2_u6_2.new.49"],["ring","дуугарах","a2_u6_2.new.50"],["happen","болох","a2_u6_2.new.51"],["suddenly","гэнэт","a2_u6_2.new.52"],["noise","чимээ","a2_u6_2.new.53"],["hear","сонсох","a2_u6_2.new.54"],["slip","хальтрах","a2_u6_2.new.55"],["drop","унагаах","a2_u6_2.new.57"],["break","хагалах","a2_u6_2.new.58"],["accident","осол","a2_u6_2.new.59"],["voicemail","дуут шуудан","a2_u6_3.new.50"],["famous","алдартай","a2_u6_4.new.19"],["space","сансар","a2_u6_4.new.20"],["scientist","эрдэмтэн","a2_u6_4.new.21"],["journey","аялал","a2_u7_1.new.49"],["passenger","зорчигч","a2_u7_1.new.50"],["seat","суудал","a2_u7_1.new.51"],["luggage","ачаа тээш","a2_u7_1.new.52"],["flight","нислэг","a2_u7_1.new.53"],["crowded","хүн ихтэй","a2_u7_1.new.55"],["safe","аюулгүй","a2_u7_1.new.57"],["view","үзэмж","a2_u7_1.new.58"],["enjoy","таашаах","a2_u7_1.new.59"],["prefer","илүүд үзэх","a2_u7_1.new.60"],["bored","уйдсан","a2_u7_2.new.46"],["tiring","ядраамаар","a2_u7_2.new.48"],["relaxing","амраамаар","a2_u7_2.new.51"],["amazing","гайхалтай","a2_u7_2.new.52"],["annoying","уур хүргэм","a2_u7_2.new.53"],["miss","хоцрох","a2_u7_3.new.47"],["delayed","хойшлогдсон","a2_u7_3.new.48"],["lake","нуур","a2_u7_4.new.20"],["sunrise","нар мандах үе","a2_u7_4.new.21"],["climb","авирах","a2_u8_1.new.50"],["cycle","дугуй унах","a2_u8_1.new.52"],["throw","шидэх","a2_u8_1.new.53"],["catch","барих","a2_u8_1.new.54"],["jump","үсрэх","a2_u8_1.new.x01"],["player","тоглогч","a2_u8_1.new.x02"],["race","уралдаан","a2_u8_1.new.57"],["wrestling","бөх","a2_u8_1.new.58"],["healthy","эрүүл","a2_u8_1.new.60"],["rule","дүрэм","a2_u8_2.new.39"],["member","гишүүн","a2_u8_2.new.40"],["trainers","спортын гутал","a2_u8_2.new.44"],["stretch","суниах","a2_u8_2.new.46"],["shout","хашгирах","a2_u8_2.new.x01"],["sign","тэмдэг","a2_u8_2.new.50"],["headache","толгой өвдөх","a2_u8_3.new.49"],["cough","ханиалга","a2_u8_3.new.51"],["medicine","эм","a2_u8_3.new.52"],["tablet","шахмал эм","a2_u8_3.new.53"],["club","клуб","a2_u8_4.new.20"],["coach","дасгалжуулагч","a2_u8_4.new.21"],["socks","оймс","a2_u9_1.new.48"],["belt","бүс","a2_u9_1.new.49"],["necklace","хүзүүний зүүлт","a2_u9_1.new.x01"],["suit","хослол хувцас","a2_u9_1.new.52"],["earrings","ээмэг","a2_u9_1.new.54"],["pair","хос","a2_u9_1.new.55"],["sale","хямдрал","a2_u9_1.new.57"],["price","үнэ","a2_u9_1.new.58"],["cotton","хөвөн даавуу","a2_u9_2.new.39"],["wool","ноос","a2_u9_2.new.40"],["leather","арьс","a2_u9_2.new.41"],["tight","бариу","a2_u9_2.new.43"],["loose","сул","a2_u9_2.new.44"],["long","урт","a2_u9_2.new.45"],["short","богино","a2_u9_2.new.46"],["soft","зөөлөн","a2_u9_2.new.x01"],["expensive","үнэтэй","a2_u9_2.new.48"],["silk","торго","a2_u9_2.new.x02"],["refund","буцаан олголт","a2_u9_3.new.51"],["exchange","солиулах","a2_u9_3.new.52"],["hole","нүх","a2_u9_3.new.53"],["gift","бэлэг","a2_u9_4.new.19"],["helpful","тусархуу","a2_u9_4.new.20"],["service","үйлчилгээ","a2_u9_4.new.21"],["model","загвар","a2_u10_1.new.49"],["brand","бараа тэмдэг","a2_u10_1.new.50"],["camera","камер","a2_u10_1.new.51"],["memory","санах ой","a2_u10_1.new.53"],["heavy","хүнд","a2_u10_1.new.54"],["light","хөнгөн","a2_u10_1.new.55"],["thin","нимгэн","a2_u10_1.new.56"],["thick","зузаан","a2_u10_1.new.57"],["modern","орчин үеийн","a2_u10_1.new.58"],["popular","олны дуртай","a2_u10_1.new.59"],["data","сүлжээний эрх","a2_u10_2.new.39"],["unlimited","хязгааргүй","a2_u10_2.new.40"],["cost","… болох","a2_u10_2.new.42"],["offer","урамшуулал","a2_u10_2.new.43"],["signal","дохио","a2_u10_2.new.44"],["text","зурвас бичих","a2_u10_2.new.45"],["download","татаж авах","a2_u10_2.new.46"],["speed","хурд","a2_u10_2.new.48"],["settings","тохиргоо","a2_u10_3.new.51"],["volume","дууны хэмжээ","a2_u10_3.new.52"],["website","цахим хуудас","a2_u10_4.new.18"],["useful","хэрэгтэй","a2_u10_4.new.19"],["choice","сонголт","a2_u10_4.new.20"],["horse","морь","a2_u11_1.new.47"],["camel","тэмээ","a2_u11_1.new.48"],["ride","унах","a2_u11_1.new.49"],["mountain","уул","a2_u11_1.new.51"],["waterfall","хүрхрээ","a2_u11_1.new.x01"],["festival","баяр наадам","a2_u11_1.new.53"],["eagle","бүргэд","a2_u11_1.new.54"],["wild","зэрлэг","a2_u11_1.new.55"],["concert","тоглолт","a2_u11_2.new.41"],["band","хамтлаг","a2_u11_2.new.42"],["singer","дуучин","a2_u11_2.new.43"],["musician","хөгжимчин","a2_u11_2.new.44"],["stage","тайз","a2_u11_2.new.45"],["theatre","театр","a2_u11_2.new.46"],["ballet","балет бүжиг","a2_u11_2.new.47"],["opera","дуурь","a2_u11_2.new.48"],["show","үзүүлбэр","a2_u11_2.new.49"],["once","нэг удаа","a2_u11_2.new.50"],["twice","хоёр удаа","a2_u11_2.new.51"],["lucky","азтай","a2_u11_3.new.49"],["point","санаа","a2_u11_3.new.51"],["review","сэтгэгдэл","a2_u11_4.new.19"],["recommend","санал болгох","a2_u11_4.new.20"],["audience","үзэгчид","a2_u11_4.new.21"],["snow","цас","a2_u12_1.new.47"],["storm","шуурга","a2_u12_1.new.48"],["cloudy","үүлэрхэг","a2_u12_1.new.49"],["freezing","хөлдөм хүйтэн","a2_u12_1.new.x01"],["minus","хасах","a2_u12_1.new.52"],["wind","салхи","a2_u12_1.new.x02"],["probably","магадгүй","a2_u12_1.new.55"],["sure","итгэлтэй","a2_u12_1.new.56"],["future","ирээдүй","a2_u12_1.new.57"],["advice","зөвлөгөө","a2_u12_2.new.42"],["guide","хөтөч","a2_u12_2.new.43"],["local","нутгийн","a2_u12_2.new.44"],["torch","гар чийдэн","a2_u12_2.new.47"],["mosquito","шумуул","a2_u12_2.new.48"],["raincoat","борооны цув","a2_u12_2.new.x01"],["shore","эрэг","a2_u12_2.new.51"],["fishing","загас барих","a2_u12_2.new.52"],["reindeer","цаа буга","a2_u12_2.new.53"],["heating","халаалт","a2_u12_3.new.50"],["blanket","хөнжил","a2_u12_3.new.51"],["pillow","дэр","a2_u12_3.new.x01"],["broken","эвдэрсэн","a2_u12_3.new.53"],["wonderful","гайхамшигтай","a2_u12_4.new.x01"],["nature","байгаль","a2_u12_4.new.19"]];
  var box = doc.getElementById('wc-game'); if (!box) return;
  var base = /\/preview\//.test(g.location.pathname) ? '/' : '';
  var A = null, IMG = base + 'icons/crysta_', FACE = { idle: IMG + 'idle.webp', ok: IMG + 'smile.webp', no: IMG + 'care.webp' };
  function face(k) { var f = doc.getElementById('wc-face'); if (f) f.src = FACE[k] || FACE.idle; }
  function play(aid) { try { if (!A) { A = new Audio(); A.setAttribute('playsinline', ''); } A.src = base + 'lessons2/audio/' + aid + '.mp3'; var p = A.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function shuf(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var S = null, raf = 0, FREE = 3;   // v5 (эзэн 19:32): нэвтрээгүй хүн өдөрт 3 удаа, нэвтэрсэн бол хязгааргүй; төгсгөлд бүртгүүлэх, найзаа сорих
  function ls(k, v) { try { if (v === undefined) return JSON.parse(g.localStorage.getItem(k) || 'null'); g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function day() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function loggedIn() { var t = ls('ztt:token'); return typeof t === 'string' && t.length >= 30; }
  function plays() { var p = ls('ztt:wc:plays'); return p && p.d === day() ? p.n : 0; }
  function left() { return loggedIn() ? 99 : Math.max(0, FREE - plays()); }
  function limitScreen() {
    box.innerHTML = '<div class="wc-end"><p class="wc-k">Өнөөдрийн 3 үнэгүй тоглолт дууслаа</p><h2 class="wc-h">Бүртгүүлээд хязгааргүй тогло!</h2>' +
      '<p class="wc-note top">Бүртгүүлэх нь үнэгүй. Google эсвэл имэйлээрээ нэвтэрнэ.</p><div class="wc-btns"><a class="wc-go" href="member.html#login">Үнэгүй бүртгүүлэх</a><button type="button" class="wc-again" id="wc-share">Найзаа сорих</button></div></div>';
    doc.getElementById('wc-share').onclick = function () { share(0); };
  }
  function share(n) {
    var url = 'https://zerototalk.mn/ugbarih.html', txt = n ? 'Би Zero to Talk-ийн «Үг барих» тоглоомд 60 секундэд ' + n + ' англи үг барилаа! Чи хэдийг барих вэ?' : 'Zero to Talk-ийн «Үг барих» тоглоом: 60 секундэд хэдэн англи үг барьж чадах вэ?';
    var fbT = 'Англи хэлээ тоглонгоо давтъя 🎮\nZero to Talk-ийн «Үг барих» тоглоом 60 секундэд англи үгийн утгыг олуулна. Өдөр бүр нэг тоглоход л шинэ үг цээжилнэ.\nҮнэгүй тоглоорой 👇';   // 17:33 эзэн: Фэйсбүүкт энэ бичвэр, Мессенжерт тоглоомын бичвэр
    if (window.ZTTShare) { window.ZTTShare.open({ text: txt, url: url, fbText: fbT, src: 'wordcatch' }); return; }   // бусад тоглоомтой ижил хуваалцах цонх
    try { if (navigator.share) { navigator.share({ title: 'Үг барих', text: txt, url: url }).catch(function () {}); return; } } catch (e) {}
    try { navigator.clipboard.writeText(txt + ' ' + url); var b = doc.getElementById('wc-share'); if (b) b.textContent = 'Холбоос хуулагдлаа ✓'; } catch (e) {}
  }
  /* v8 (эзэн 13:14): дуу — зөв бол хонх + үгийн дуудлага, буруу бол намуухан «дүн», төгсгөлд баярын аялгуу (WebAudio, файлгүй) */
  var FXC = null;
  function fx(k) {
    try {
      if (!FXC) { var AC = g.AudioContext || g.webkitAudioContext; if (!AC) return; FXC = new AC(); }
      if (FXC.state === 'suspended' && FXC.resume) FXC.resume();
      var c = FXC, t = c.currentTime + 0.01;
      var tone = function (f, t0, d, ty, v) { var o = c.createOscillator(), gn = c.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t0); gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v || 0.14, t0 + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(gn); gn.connect(c.destination); o.start(t0); o.stop(t0 + d + 0.03); };
      if (k === 'ok') { tone(880, t, 0.12); tone(1318, t + 0.08, 0.22); }
      else if (k === 'bad') { tone(220, t, 0.18, 'triangle', 0.12); tone(165, t + 0.12, 0.26, 'triangle', 0.1); }
      else if (k === 'tap') tone(1200, t, 0.05, 'sine', 0.05);
      else if (k === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.12, 0.26, 'triangle', 0.12); });
    } catch (e) {}
  }
  /* v9 (эзэн 13:25): тоглох үед араар нь хөнгөн зөөлөн аялгуу (C–Am–F–G, маш намуухан), тоглоом дуусахад зогсоно */
  var BGM = null;
  function bgmStart() {
    try {
      fx('tap'); var c = FXC; if (!c || BGM) return;
      var master = c.createGain(); master.gain.setValueAtTime(0.0001, c.currentTime); master.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 1.2); master.connect(c.destination);
      var ch = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); }, step = 0.32, i = 0, next = c.currentTime + 0.1;
      var note = function (f, t0, d, v) { var o = c.createOscillator(), gn = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t0); gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(gn); gn.connect(master); o.start(t0); o.stop(t0 + d + 0.05); };
      BGM = { m: master, id: g.setInterval(function () {
        while (next < c.currentTime + 0.6) { var cd = ch[Math.floor(i / 8) % 4], k = i % 8; note(hz(cd[[0, 2, 1, 3, 2, 1, 3, 2][k]]), next, 0.45, 0.5); if (k === 0) note(hz(cd[0] - 12), next, 1.6, 0.6); i++; next += step; }
      }, 200) };
    } catch (e) {}
  }
  function bgmStop() {
    try { if (!BGM) return; var c = FXC, b = BGM; BGM = null; g.clearInterval(b.id); b.m.gain.setValueAtTime(b.m.gain.value || 0.05, c.currentTime); b.m.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.6); g.setTimeout(function () { try { b.m.disconnect(); } catch (e) {} }, 900); } catch (e) {}
  }
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) bgmStop(); });
  var DEMO = 0;
  function startScreen() {   // v6 (эзэн 08:57 «хүний анхаарал татахуйц»): урьдчилсан харагдацад өөрөө тоглож харуулна — зөв үг ногоон болж +10
    g.clearTimeout(DEMO);   // v4 (эзэн 19:24 загварын даалгавар): баруун талд жинхэнэ тоглоомын урьдчилсан харагдац — хөвөх үгс, 60 секундын цаг
    var demo = shuf(W.slice()).slice(0, 6), q = demo[0];
    box.innerHTML = '<div class="wc-prev" aria-hidden="true"><div class="wc-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="wc-ring-f" cx="22" cy="22" r="19"/></svg><b>60</b></div>' +
      '<div class="wc-ask"><img class="wc-face" src="' + FACE.idle + '" alt="" width="52" height="52"><p class="wc-q">' + esc(q[1]) + '</p></div>' +
      '<div class="wc-sky">' + shuf(demo).map(function (o, k) { return '<span class="wc-b c' + k + ' fl" style="left:' + (18 + (k % 3) * 32 + (k > 2 ? 0 : (k % 2) * 4)) + '%;top:' + (k < 3 ? 8 + (k % 2) * 10 : 46 + (k % 2) * 10) + '%">' + esc(o[0]) + '</span>'; }).join('') + '</div>' +
      '<button type="button" class="wc-go wc-pgo" id="wc-go">▶ Тоглох</button></div>';
    doc.getElementById('wc-go').onclick = start;
    DEMO = g.setTimeout(function () {
      var bs = box.querySelectorAll('.wc-prev .wc-b'), k;
      for (k = 0; k < bs.length; k++) if (bs[k].textContent === q[0]) { bs[k].className += ' ok'; bs[k].textContent = '+10 ✓'; }
      var sc = box.querySelector('.wc-prev .wc-ring b'); if (sc) sc.textContent = '✓';
      DEMO = g.setTimeout(function () { if (!S) startScreen(); }, 1300);
    }, 1700);
  }
  var cta = doc.getElementById('wc-cta'); if (cta) cta.onclick = function () { start(); try { if (g.innerWidth < 860) box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} };
  function start() {
    g.clearTimeout(DEMO);
    if (!left()) return limitScreen();
    bgmStart();
    if (!loggedIn()) ls('ztt:wc:plays', { d: day(), n: plays() + 1 });
    var pool = shuf(W.slice());
    S = { pool: pool, pi: 0, score: 0, combo: 0, hearts: 3, t0: Date.now(), dur: 60000, got: [], speed: 1, balls: [], last: 0, over: false };
    box.innerHTML = '<div class="wc-play"><div class="wc-top"><span class="wc-hearts" id="wc-hearts">❤️❤️❤️</span><span class="wc-time">⏱ <b id="wc-time">60</b></span><span class="wc-score">⭐ <b id="wc-score">0</b></span></div>' +
      '<div class="wc-ask"><img class="wc-face" id="wc-face" src="' + FACE.idle + '" alt="" width="52" height="52"><p class="wc-q" id="wc-q" aria-live="polite"></p></div><div class="wc-sky" id="wc-sky" aria-label="Англи үгс"></div><i class="wc-cl c1"></i><i class="wc-cl c2"></i></div>';
    next(); g.cancelAnimationFrame(raf); raf = g.requestAnimationFrame(loop);
  }
  function next() {
    var w = S.pool[S.pi++ % S.pool.length]; S.cur = w;
    doc.getElementById('wc-q').textContent = w[1];
    var opts = [w], i = S.pi;
    while (opts.length < 4) { var o = S.pool[(i++) % S.pool.length]; if (o[0] !== w[0] && o[1] !== w[1] && opts.indexOf(o) < 0) opts.push(o); }
    var sky = doc.getElementById('wc-sky'); sky.innerHTML = ''; S.balls = [];
    shuf(opts).forEach(function (o, k) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'wc-b c' + k; b.lang = 'en'; b.textContent = o[0];
      var x = 12.5 + k * 25, y = 84 + Math.random() * 12;
      var ball = { el: b, w: o, x: x, y: y, v: (0.2 + Math.random() * 0.07) * S.speed };
      b.style.left = x + '%'; b.style.top = y + '%';
      b.onclick = function () { tap(ball); };
      sky.appendChild(b); S.balls.push(ball);
    });
  }
  function tap(ball) {
    if (S.over || ball.done) return;
    if (ball.w === S.cur) {
      ball.done = true; S.combo++; var pts = 10 * Math.min(S.combo, 5); S.score += pts; S.got.push(S.cur); S.speed = Math.min(2.2, S.speed + 0.06);
      ball.el.className += ' ok'; ball.el.textContent = '+' + pts; fx('ok'); var said = S.cur[2]; g.setTimeout(function () { play(said); }, 260); face('ok'); g.setTimeout(function () { face('idle'); }, 700);
      doc.getElementById('wc-score').textContent = S.score;
      g.setTimeout(function () { if (!S.over) next(); }, 420);
    } else { ball.el.className += ' no'; ball.done = true; fx('bad'); face('no'); g.setTimeout(function () { face('idle'); }, 700); hurt(); }
  }
  function hurt() {
    S.combo = 0; S.hearts--; var h = doc.getElementById('wc-hearts'); if (h) h.textContent = '❤️❤️❤️'.slice(0, S.hearts * 2) + '🤍🤍🤍'.slice(0, (3 - S.hearts) * 2);
    box.querySelector('.wc-play').className = 'wc-play shake'; g.setTimeout(function () { var p = box.querySelector('.wc-play'); if (p) p.className = 'wc-play'; }, 400);
    if (S.hearts <= 0) end();
  }
  function loop(ts) {
    if (!S || S.over) return;
    var dt = S.last ? Math.min(50, ts - S.last) : 16; S.last = ts;
    var left = Math.max(0, S.dur - (Date.now() - S.t0)), te = doc.getElementById('wc-time'); if (te) te.textContent = Math.ceil(left / 1000);
    if (!left) return end();
    var escaped = false;
    S.balls.forEach(function (b) { if (b.done) return; b.y -= b.v * dt / 16; b.el.style.top = b.y + '%'; if (b.y < -14) { b.done = true; if (b.w === S.cur) escaped = true; } });
    if (escaped) { fx('bad'); hurt(); if (!S.over) next(); }
    raf = g.requestAnimationFrame(loop);
  }
  function end() {
    S.over = true; g.cancelAnimationFrame(raf); bgmStop(); fx(S.got.length ? 'win' : 'bad');
    var n = S.got.length, best = Math.max(ls('ztt:wc:best') || 0, n), L = left(), me = loggedIn(); ls('ztt:wc:best', best);
    box.innerHTML = '<div class="wc-end"><p class="wc-k">Оноо: ' + S.score + ' · Шилдэг: ' + best + ' үг</p><h2 class="wc-h">' + (n ? n + ' үг барилаа!' : 'Дахиад оролдоод үзээрэй!') + '</h2>' +
      (n ? '<ul class="wc-list">' + S.got.slice(-3).map(function (w) { return '<li><button type="button" class="wc-say" data-a="' + esc(w[2]) + '" lang="en">🔊 ' + esc(w[0]) + '</button><span>' + esc(w[1]) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<div class="wc-btns">' + (me ? '<a class="wc-go" href="lesson2.html#u0_0">Хичээл үзэх</a>' : '<a class="wc-go" href="member.html#login">Үнэгүй бүртгүүлэх</a>') +
      '<button type="button" class="wc-again" id="wc-share">Найзаа сорих</button>' +
      '<button type="button" class="wc-again" id="wc-again">' + (L ? 'Дахин тоглох' + (me ? '' : ' (' + L + ' үлдсэн)') : 'Өнөөдөр дууслаа') + '</button></div>' +
      (me ? '' : '<p class="wc-note">Бүртгүүлбэл хязгааргүй тоглож, хичээлээ үргэлжлүүлнэ.</p>') + '</div>';
    doc.getElementById('wc-share').onclick = function () { share(n); };
    doc.getElementById('wc-again').onclick = L ? start : limitScreen;
    box.querySelectorAll('.wc-say').forEach(function (b) { b.onclick = function () { play(b.getAttribute('data-a')); }; });
  }
  startScreen();
  var wrap = box.closest ? box.closest('.wc-wrap') : null;   // зөөлөн гарч ирэх
  if (wrap) { if ('IntersectionObserver' in g) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { wrap.className += ' in'; io.disconnect(); } }); }, { threshold: 0.15 }); io.observe(wrap); } else wrap.className += ' in'; }
})(window);
