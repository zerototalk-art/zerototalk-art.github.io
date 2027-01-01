/* Zero to Talk — «Хиймэл оюунтай ярилцах» (talk.js v1, эзэн 2026-12-06, review/offer_v2_log.md). Сервер: talk.gs (action 'talk').
   Хичээлийн сэдвээр хиймэл оюунтай дүрд тоглоно. Суралцагч хэлнэ (хөтчийн яриа таних, en-US) эсвэл бичнэ; хиймэл оюуны хариуг хөтчийн хоолой
   уншина. Эрхтэй бол өдөрт 30 удаа хариулт солилцоно; эрхгүй (нэвтэрсэн) бол «Дэлгүүрт» туршилтын ганц ярилцлага (4 ээлж). Түлхүүр хэзээ ч энд байхгүй.
   Нэвтрэлт: membership.js ZTTMember.signIn. ES5 (iOS 14).
   v2_soril_talk (2026-12-13): + 20 «Шинэ нөхцөл» (x_*, хичээлгүй; talk.gs v1.3-тай ижил id), нөхцөл + «Хэрэгтэй үг» + «Хэлж үзэх хэллэг» хайрцаг.
   a2_sides S-TALK (2026-12-13): + Суурь шат (A2) 51 ярилцлага (a2s_*, talk_a2.json — A2 харагдах үед л татна), тусдаа «Суурь шат» хэсэг (A2 нээгдээгүй бол харагдахгүй).
   b1_sides B1-TALK (2026-12-14): + Дунд шат (B1) 75 ярилцлага (b1s_*, gr_g46…g69; talk_b1.json — B1 харагдах үед л), «Дунд шат» хэсэг.
   b2_sides B2-TALK (2026-12-20): + Ахисан шат (B2) 77 ярилцлага (b2s_*, gr_g70…g95; talk_b2.json — B2 харагдах үед л), «Ахисан шат» хэсэг, B2 мөр 400 тэмдэгт. */
(function (g) {
  'use strict';
  var doc = g.document, C = g.ZTT_CONFIG || {}, root;
  // talk.gs TALK.scenes-тэй ижил id (review/offer_v2_tests/talk.test.js шалгана)
  var SCENES = [
    {"id": "x_taxi", "t": "Таксинд", "l": "", "c": "Шинэ нөхцөл", "goal": "Хаашаа явахаа хэлж, хэр удаан явах, хэд болохыг асууж, зогсоохыг хүсээд төлбөрөө төлнө.", "open": "Hello! Where to?"},
    {"id": "x_hair", "t": "Үсчинд", "l": "", "c": "Шинэ нөхцөл", "goal": "Үсээ хэрхэн засуулахаа тайлбарлаж, угаалгах эсэхээ шийдээд үнийг асууна.", "open": "Hi! Please sit down. What would you like today?"},
    {"id": "x_lost", "t": "Гээсэн эд зүйл хайх", "l": "", "c": "Шинэ нөхцөл", "goal": "Цүнхээ хаана, хэзээ мартсан, ямар өнгө, хэмжээтэй, дотор нь юу байсныг тайлбарлаж, утасны дугаараа өгнө.", "open": "Hello. Can I help you?"},
    {"id": "x_post", "t": "Шуудан дээр", "l": "", "c": "Шинэ нөхцөл", "goal": "Илгээмжээ хаашаа явуулахаа хэлж, үнэ, хугацааг харьцуулан сонгож, марк авна.", "open": "Good morning. What can I do for you?"},
    {"id": "x_rent", "t": "Байр түрээслэх", "l": "", "c": "Шинэ нөхцөл", "goal": "Байрны үнэ, барьцаа, тавилга, давхар, халаалтын тухай асууж, очиж үзэх өдөр, цагаа тохирно.", "open": "Hello, this is Oyun. Are you calling about the flat?"},
    {"id": "x_gym", "t": "Спорт заалны бүртгэлд", "l": "", "c": "Шинэ нөхцөл", "goal": "Ажиллах цаг, сарын картын үнэ, хичээлүүдийн тухай асууж, нэг өдөр туршиж үзэхийг хүснэ.", "open": "Hi there! Welcome to Sunrise Sports Centre. How can I help?"},
    {"id": "x_cinema", "t": "Кино театрт тасалбар авах", "l": "", "c": "Шинэ нөхцөл", "goal": "Кино хэдэн цагт эхлэхийг асууж, хоёр тасалбар, суудлаа сонгож, үнээ төлнө.", "open": "Good evening! Which film would you like to see?"},
    {"id": "x_bus", "t": "Хот хоорондын автобусны тасалбар", "l": "", "c": "Шинэ нөхцөл", "goal": "Хөдлөх, хүрэх цаг, нэг болон хоёр талын тасалбарын үнийг асууж, тасалбар авна.", "open": "Next, please! Where are you going?"},
    {"id": "x_phone", "t": "Утасны дэлгүүрт", "l": "", "c": "Шинэ нөхцөл", "goal": "Ямар утас хэрэгтэйгээ тайлбарлаж, үнэ, камер, цэнэгийн тухай асууж, сонголтоо хийнэ.", "open": "Hello! Are you looking for a new phone?"},
    {"id": "x_library", "t": "Номын санд", "l": "", "c": "Шинэ нөхцөл", "goal": "Карт авахад юу хэрэгтэй, хэдэн ном хэр удаан зээлж болохыг асууж, хайсан номоо хаана байгааг асууна.", "open": "Hello! Welcome to the City Library. How can I help you?"},
    {"id": "x_party", "t": "Төрсөн өдрийн үдэшлэгт урих", "l": "", "c": "Шинэ нөхцөл", "goal": "Найзаа урьж, үдэшлэг хэзээ, хаана болох, хэд дэх төрсөн өдөр, юу авчрах хэрэгтэйг тайлбарлана.", "open": "Hi! Nice to hear from you. How are you?"},
    {"id": "x_jobfair", "t": "Ажлын яармагт", "l": "", "c": "Шинэ нөхцөл", "goal": "Ямар ажлын байр байгааг асууж, туршлага, чадвар, хэзээ ажиллах боломжтойгоо хэлээд товч намтраа өгнө.", "open": "Hello! Are you interested in working at our hotel?"},
    {"id": "x_clinic", "t": "Эмнэлгийн бүртгэлд", "l": "", "c": "Шинэ нөхцөл", "goal": "Эмчид үзүүлэх цаг хүсэж, нэр, төрсөн огноо, утасны дугаараа өгөөд тохирох цагаа сонгоно.", "open": "Good morning. Do you have an appointment?"},
    {"id": "x_hotel", "t": "Зочид буудалд гомдол гаргах", "l": "", "c": "Шинэ нөхцөл", "goal": "Өрөөнд ямар асуудал байгааг эелдгээр тайлбарлаж, засуулах эсвэл өрөө солихыг хүсээд шийдлийг хүлээн авна.", "open": "Good evening. Reception, how can I help you?"},
    {"id": "x_neighbour", "t": "Хөршөөсөө юм зээлэх", "l": "", "c": "Шинэ нөхцөл", "goal": "Юу хэрэгтэйгээ, юунд хэрэглэхээ хэлж, эелдгээр зээлэхийг хүсээд, хэзээ буцааж өгөхөө амлана.", "open": "Oh, hello! Nice to see you. Is everything OK?"},
    {"id": "x_delivery", "t": "Утсаар хоол захиалах", "l": "", "c": "Шинэ нөхцөл", "goal": "Хоолоо (хэмжээ, тоо) захиалж, хаяг, давхар, орцны кодоо хэлж, хүргэлтийн хугацаа, төлбөрийн хэлбэрийг асууна.", "open": "Hello, Golden Dumpling. Delivery or pick-up?"},
    {"id": "x_wifi", "t": "Кафед интернэт асуух", "l": "", "c": "Шинэ нөхцөл", "goal": "Интернэтийн нэр, нууц үгийг асууж, холбогдохгүй байгаагаа хэлээд, цэнэглэх залгуур хаана байгааг асууна.", "open": "Hi! What can I get you?"},
    {"id": "x_museum", "t": "Музейд", "l": "", "c": "Шинэ нөхцөл", "goal": "Хэдэн хүн, ямар тасалбар авахаа хэлж, дуут хөтөч, зураг авах, хаах цагийн тухай асууна.", "open": "Good morning! Welcome to the museum. How many tickets?"},
    {"id": "x_bank", "t": "Банкинд", "l": "", "c": "Шинэ нөхцөл", "goal": "Юу хийх гэж ирснээ хэлж, дарааллын дугаар хаанаас авах, аль цонх руу очих, юу авчрах, хэр удаан хүлээхийг асууна.", "open": "Hello! Welcome to Blue River Bank. How can I help you?"},
    {"id": "x_weather", "t": "Цаг агаарын тухай хөөрөлдөх", "l": "", "c": "Шинэ нөхцөл", "goal": "Цаг агаарын тухай мэндчилгээ солилцож, хүйтний тухай ярьж, цаг агаарын мэдээний тухай асууж, өөрийн санаагаа хэлнэ.", "open": "Good morning! Brr, it's so cold today, isn't it?"},
    {"id": "gr_g01", "t": "Танилцах — to be үйл үг: am, is, are", "l": "", "c": "Дүрмийн сан", "goal": "Өөрийгөө болон найз, гэр бүлийнхээ хүнийг to be үйл үгийн am, is, are хэлбэрээр танилцуулна.", "open": "Hi! I'm Sara. I'm from Canada. Are you a student here?", "g": "g01"},
    {"id": "gr_g02", "t": "Миний цүнхэнд — ялгац гишүүн: a, an, the", "l": "", "c": "Дүрмийн сан", "goal": "Цүнхэндээ юу байгааг ялгац гишүүнийг (a, an, the) зөв хэрэглэн хэлнэ.", "open": "Your bag is so big! What's in it?", "g": "g02"},
    {"id": "gr_g03", "t": "Дэлгүүрийн жагсаалт — нэр үгийн олон тоо", "l": "", "c": "Дүрмийн сан", "goal": "Хэдэн зүйл авахаа нэр үгийн олон тооны хэлбэрээр (-s, -es, -ies) хэлнэ.", "open": "Let's make a shopping list. How many eggs do we need?", "g": "g03"},
    {"id": "gr_g04", "t": "Энэ хэнийх вэ — хамаатуулах төлөөний үг ба 's", "l": "", "c": "Дүрмийн сан", "goal": "Эд зүйл хэнийх болохыг хамаатуулах төлөөний үг (my, your, his, her) болон 's хэлбэрээр хэлнэ.", "open": "So many things here after the party! Is this your phone?", "g": "g04"},
    {"id": "gr_g05", "t": "Надад юу бий — have үйл үг: have, has", "l": "", "c": "Дүрмийн сан", "goal": "Өөрт болон гэр бүлийнхэнд юу байгааг have үйл үгийн have, has хэлбэрээр ярина.", "open": "Do you have any brothers or sisters?", "g": "g05"},
    {"id": "gr_g06", "t": "Миний өдөр — Энгийн одоо цаг: I work, I don't work", "l": "", "c": "Дүрмийн сан", "goal": "Өдөр тутмын ажлаа Энгийн одоо цагаар (I work, I don't work, Do you…?) ярина.", "open": "What time do you get up on weekdays?", "g": "g06"},
    {"id": "gr_g07", "t": "Тэр юу хийдэг вэ — Энгийн одоо цаг, ганц тооны 3-р бие", "l": "", "c": "Дүрмийн сан", "goal": "Гэр бүлийн нэг хүний өдрийг Энгийн одоо цагийн ганц тооны 3-р биеийн хэлбэрээр (works, doesn't, Does…?) ярина.", "open": "Tell me about your mother. What does she do?", "g": "g07"},
    {"id": "gr_g08", "t": "Зуршил — давтамжийн дайвар үг: always, never", "l": "", "c": "Дүрмийн сан", "goal": "Зуршлаа давтамжийн дайвар үгээр (always, usually, sometimes, never) ярина.", "open": "Hi! Let's talk about your habits. Do you always eat breakfast?", "g": "g08"},
    {"id": "gr_g09", "t": "Миний хороолол — there is, there are", "l": "", "c": "Дүрмийн сан", "goal": "Хороолол, байрныхаа ойр юу байгааг there is, there are хэлбэрээр ярина.", "open": "I want to live in your area. Is there a supermarket near your home?", "g": "g09"},
    {"id": "gr_g10", "t": "Хоол хийе — тоологдох ба тоологдохгүй нэр үг: some, any", "l": "", "c": "Дүрмийн сан", "goal": "Хоол хийхэд юу хэрэгтэйг some, any, How much, How many ашиглан ярина.", "open": "Let's cook dinner! Do we have any rice?", "g": "g10"},
    {"id": "gr_g11", "t": "Зам заах — захирах өгүүлбэр: Turn left. Don't…", "l": "", "c": "Дүрмийн сан", "goal": "Найздаа замыг захирах өгүүлбэрээр (Go, Turn, Don't…) зааж өгнө.", "open": "I'm at the bus station now. How do I get to your home?", "g": "g11"},
    {"id": "gr_g12", "t": "Захаар — заах төлөөний үг: this, that, these, those", "l": "", "c": "Дүрмийн сан", "goal": "Захаас юм авахдаа заах төлөөний үгээр (this, that, these, those) зааж асууна.", "open": "Good morning! Everything is fresh today. What would you like?", "g": "g12"},
    {"id": "gr_g13", "t": "Хаана байна — байрын угтвар үг: in, on, under", "l": "", "c": "Дүрмийн сан", "goal": "Гэрийн эд зүйл хаана байгааг байрын угтвар үгээр (in, on, under, next to) хэлнэ.", "open": "I can't find my keys! Where are they?", "g": "g13"},
    {"id": "gr_g14", "t": "Өчигдөр — to be үйл үгийн өнгөрсөн цаг: was, were", "l": "", "c": "Дүрмийн сан", "goal": "Өчигдөр хаана, ямар байсныг was, were хэлбэрээр ярина.", "open": "I called you yesterday afternoon. Where were you?", "g": "g14"},
    {"id": "gr_g15", "t": "Амралтын өдөр — Энгийн өнгөрсөн цаг: worked, went", "l": "", "c": "Дүрмийн сан", "goal": "Өнгөрсөн амралтын өдрөө Энгийн өнгөрсөн цагаар (дүрэмт үйл үг: worked, дүрэм бус үйл үг: went) ярина.", "open": "Good morning! What did you do on Saturday?", "g": "g15"},
    {"id": "gr_g16", "t": "Та үүнийг хийсэн үү — Энгийн өнгөрсөн цагийн үгүйсгэх, асуух өгүүлбэр", "l": "", "c": "Дүрмийн сан", "goal": "Хийсэн, хийгээгүй зүйлээ didn't, Did you…? хэлбэрээр ярина.", "open": "We leave tomorrow! Did you buy the tickets?", "g": "g16"},
    {"id": "gr_g17", "t": "Яг одоо — Одоо үргэлжлэх цаг: I'm cooking", "l": "", "c": "Дүрмийн сан", "goal": "Утсаар ярихдаа яг одоо юу хийж байгаагаа Одоо үргэлжлэх цагаар хэлнэ.", "open": "Hi! It's me. What are you doing right now?", "g": "g17"},
    {"id": "gr_g18", "t": "Хэнтэй — биеийн төлөөний үгийн тусагдахуун хэлбэр", "l": "", "c": "Дүрмийн сан", "goal": "Хэнтэй хамт, хэнд юу өгөхөө тусагдахуун хэлбэрээр (me, him, her, us, them) хэлнэ.", "open": "Let's plan the party. Can you help me? Who do we invite?", "g": "g18"},
    {"id": "gr_g19", "t": "Чадвар — баймж үйл үг can: can, can't", "l": "", "c": "Дүрмийн сан", "goal": "Юу хийж чадах, чадахгүйгээ баймж үйл үг can, can't ашиглан ярина.", "open": "Hello! We need helpers for our summer camp. Can you swim?", "g": "g19"},
    {"id": "gr_g20", "t": "Дуртай зүйл — like, love + үйл нэр (-ing)", "l": "", "c": "Дүрмийн сан", "goal": "Юунд дуртай, дургүйгээ like, love, don't like + үйл нэр (-ing хэлбэр) ашиглан ярина.", "open": "Nice to meet you! What do you like doing in your free time?", "g": "g20"},
    {"id": "gr_g21", "t": "Төлөвлөгөө — be going to хэлбэр", "l": "", "c": "Дүрмийн сан", "goal": "Ирэх амралтын өдрийн төлөвлөгөөгөө be going to хэлбэрээр ярина.", "open": "The holiday starts next week! What are you going to do?", "g": "g21"},
    {"id": "gr_g22", "t": "Харьцуулах — тэмдэг нэрийн харьцуулсан зэрэг: bigger, more expensive", "l": "", "c": "Дүрмийн сан", "goal": "Хоёр зүйлийг тэмдэг нэрийн харьцуулсан зэргээр (bigger, cheaper, more expensive) харьцуулна.", "open": "We have two phones here, the black one and the white one. Which one do you like?", "g": "g22"},
    { id: 'shop_try', t: 'Дэлгүүрт: үнэ асуух', l: 'u0_0', c: 'Үнэгүй ярилцлага', goal: 'Эд зүйлийн үнийг this, that, these, those-оор асууж, нэгийг нь худалдаж авна.', open: 'Hello! Welcome to our shop. Can I help you?', free: true },
    { id: 'meet', t: 'Танилцах', l: 'u1_1', c: 'Бүлэг 1, 1-р хичээл', goal: 'Мэндэлж, нэр, хаанаас ирсэн, ямар ажил хийдгээ хэлнэ.', open: "Hi! I'm Anna. What's your name?" },
    { id: 'job', t: 'Ажил, мэргэжил', l: 'u2_1', c: 'Бүлэг 2, 1-р хичээл', goal: 'Өөрийн болон гэр бүлийнхээ хүний ажлын тухай ярина.', open: 'Hello! Nice to meet you. What do you do?' },
    { id: 'cafe', t: 'Кафед', l: 'u3_3', c: 'Бүлэг 3, 3-р хичээл', goal: 'Ундаа, хоол захиалж, үнийг нь асууна.', open: 'Good morning! What would you like?' },
    { id: 'family', t: 'Гэр бүлийн зураг', l: 'u4_2', c: 'Бүлэг 4, 2-р хичээл', goal: 'Гэр бүлийнхнээ (нэр, нас, ажил) танилцуулна.', open: 'Oh, nice photo! Who is this?' },
    { id: 'way', t: 'Зам заах', l: 'u5_3', c: 'Бүлэг 5, 3-р хичээл', goal: 'Төөрсөн жуулчинд энгийнээр зам заана.', open: 'Excuse me, where is the bank, please?' },
    { id: 'shop', t: 'Хувцасны дэлгүүрт', l: 'u7_3', c: 'Бүлэг 7, 3-р хичээл', goal: 'Хэмжээ, өнгө, үнэ асууж, төлбөрөө төлнө.', open: 'Hi there! Are you looking for something?' },
    { id: 'weekend', t: 'Амралтын өдөр', l: 'u8_2', c: 'Бүлэг 8, 2-р хичээл', goal: 'Өнгөрсөн амралтын өдрөө өнгөрсөн цагаар ярина.', open: 'Good morning! How was your weekend?' },
    { id: 'plans', t: 'Төлөвлөгөө', l: 'u12_2', c: 'Бүлэг 12, 2-р хичээл', goal: 'going to-гоор төлөвлөгөөгөө хэлж, урилгыг хүлээн авах эсвэл татгалзана.', open: 'Hi! What are you going to do this weekend?' }
  ];
  // v2_soril_talk: TKX — нөхцөл, дүр, «Хэрэгтэй үг», «Хэлж үзэх хэллэг» (review/talk_scenes_v2.json; сервер рүү илгээхгүй)
  var TKX = {"x_taxi": {"sit": "Та Улаанбаатарт такси барьж, нисэх онгоцны буудал руу явна. Хэр удаан явах, хэд болохыг асууж, төлбөрөө төлнө.", "you": "Зорчигч", "ai": "Таксины жолооч", "words": [{"en": "Where to?", "mn": "Хаашаа явах вэ?", "new": false}, {"en": "the airport", "mn": "нисэх онгоцны буудал", "new": false}, {"en": "How long does it take?", "mn": "Хэр удаан явах вэ?", "new": false}, {"en": "traffic", "mn": "замын хөдөлгөөн", "new": true}, {"en": "seat belt", "mn": "хамгаалах бүс", "new": true}, {"en": "fare", "mn": "таксины хөлс", "new": true}, {"en": "Can you stop here, please?", "mn": "Энд зогсоож өгнө үү.", "new": false}, {"en": "receipt", "mn": "баримт", "new": true}, {"en": "Keep the change.", "mn": "Хариулт хэрэггүй.", "new": true}, {"en": "in a hurry", "mn": "яарч байгаа", "new": true}], "targets": [{"en": "Can you take me to the airport, please?", "mn": "Намайг нисэх онгоцны буудал хүргэж өгнө үү."}, {"en": "How much is it to the airport?", "mn": "Нисэх буудал хүртэл хэд вэ?"}, {"en": "Can you stop here, please?", "mn": "Энд зогсоож өгнө үү."}]}, "x_hair": {"sit": "Та үсээ засуулахаар үсчинд ирлээ. Ямар урт байлгахаа, сэвлэгээ яахаа хэлж, үнийг нь асууна.", "you": "Үйлчлүүлэгч", "ai": "Үсчин", "words": [{"en": "haircut", "mn": "үс засалт", "new": true}, {"en": "cut", "mn": "тайрах", "new": true}, {"en": "not too short", "mn": "хэт богино биш", "new": false}, {"en": "fringe", "mn": "сэвлэг", "new": true}, {"en": "wash", "mn": "угаах", "new": true}, {"en": "dry", "mn": "хатаах", "new": true}, {"en": "mirror", "mn": "толь", "new": true}, {"en": "centimetres", "mn": "сантиметр", "new": true}, {"en": "It looks great!", "mn": "Их гоё болжээ!", "new": false}, {"en": "appointment", "mn": "урьдчилан товлосон цаг", "new": true}], "targets": [{"en": "Just a haircut, please.", "mn": "Зүгээр үсээ засуулъя."}, {"en": "About three centimetres, please.", "mn": "Гурав орчим сантиметр тайраарай."}, {"en": "How much is a haircut?", "mn": "Үс засалт хэд вэ?"}]}, "x_lost": {"sit": "Та худалдааны төвд цүнхээ мартжээ. Мэдээллийн ширээнд очиж, цүнх ямар байсан, дотор нь юу байсныг тайлбарлана.", "you": "Цүнхээ гээсэн хүн", "ai": "Худалдааны төвийн мэдээллийн ажилтан", "words": [{"en": "I lost my bag.", "mn": "Би цүнхээ гээчихлээ.", "new": false}, {"en": "I left it…", "mn": "Би түүнийг … мартсан.", "new": false}, {"en": "What does it look like?", "mn": "Ямар харагддаг вэ?", "new": false}, {"en": "inside", "mn": "дотор нь", "new": true}, {"en": "purse", "mn": "эмэгтэй түрийвч", "new": true}, {"en": "leather", "mn": "арьсан", "new": true}, {"en": "zip", "mn": "цахилгаан товч", "new": true}, {"en": "strap", "mn": "оосор", "new": true}, {"en": "shopping mall", "mn": "худалдааны төв", "new": true}, {"en": "brand new", "mn": "цоо шинэ", "new": true}], "targets": [{"en": "I left my bag in the café.", "mn": "Би цүнхээ кафед мартчихсан."}, {"en": "It's black and quite small.", "mn": "Хар өнгөтэй, жижигхэн."}, {"en": "My purse and keys are inside.", "mn": "Дотор нь түрийвч, түлхүүр маань байгаа."}]}, "x_post": {"sit": "Та гадаадад байгаа найздаа илгээмж явуулна. Агаараар эсвэл газраар явуулах үнэ, хугацааг асууж, марк авна.", "you": "Илгээмж явуулагч", "ai": "Шуудангийн ажилтан", "words": [{"en": "parcel", "mn": "илгээмж", "new": true}, {"en": "send", "mn": "илгээх", "new": false}, {"en": "by air", "mn": "агаараар", "new": false}, {"en": "by land", "mn": "газраар", "new": true}, {"en": "weigh", "mn": "жинлэх", "new": true}, {"en": "envelope", "mn": "дугтуй", "new": true}, {"en": "stamps", "mn": "шуудангийн марк", "new": true}, {"en": "fragile", "mn": "хагарамтгай", "new": true}, {"en": "tracking number", "mn": "илгээмж хянах дугаар", "new": true}, {"en": "address", "mn": "хаяг", "new": false}], "targets": [{"en": "I want to send this parcel to Korea.", "mn": "Би энэ илгээмжийг Солонгос руу явуулмаар байна."}, {"en": "How long does it take?", "mn": "Хэр удаан явах вэ?"}, {"en": "Can I have three stamps, please?", "mn": "Гурван марк өгнө үү."}]}, "x_rent": {"sit": "Та зар хараад түрээсийн байрны эзэн рүү утасдаж байна. Өрөөний тоо, үнэ, барьцаа, тавилгын тухай асууж, байр үзэх цаг тохирно.", "you": "Байр хайж буй хүн", "ai": "Байрны эзэн", "words": [{"en": "rent", "mn": "түрээс", "new": true}, {"en": "a month", "mn": "сард", "new": false}, {"en": "deposit", "mn": "барьцаа", "new": true}, {"en": "furnished", "mn": "тавилгатай", "new": true}, {"en": "heating", "mn": "халаалт", "new": true}, {"en": "lift", "mn": "цахилгаан шат", "new": false}, {"en": "landlord", "mn": "байрны эзэн", "new": true}, {"en": "bills", "mn": "төлбөрийн баримт (ус, цахилгаан)", "new": true}, {"en": "Can I see the flat?", "mn": "Байрыг үзэж болох уу?", "new": false}, {"en": "near a bus stop", "mn": "автобусны буудлын ойролцоо", "new": false}], "targets": [{"en": "How much is the rent?", "mn": "Түрээс хэд вэ?"}, {"en": "Is the flat furnished?", "mn": "Байр тавилгатай юу?"}, {"en": "Can I see it on Saturday?", "mn": "Бямба гарагт үзэж болох уу?"}]}, "x_gym": {"sit": "Та гэрийнхээ ойролцоох спорт заалд бүртгүүлэхээр ирлээ. Ажиллах цаг, сарын төлбөр, хувцас солих өрөөний тухай асууна.", "you": "Шинэ үйлчлүүлэгч", "ai": "Спорт заалны хүлээн авагч", "words": [{"en": "monthly card", "mn": "сарын карт", "new": true}, {"en": "opening hours", "mn": "ажиллах цаг", "new": false}, {"en": "locker", "mn": "түгжээтэй шүүгээ", "new": true}, {"en": "changing room", "mn": "хувцас солих өрөө", "new": false}, {"en": "treadmill", "mn": "гүйлтийн төхөөрөмж", "new": true}, {"en": "personal trainer", "mn": "хувийн дасгалжуулагч", "new": true}, {"en": "weights", "mn": "хүндрүүш", "new": true}, {"en": "fee", "mn": "төлбөр", "new": true}, {"en": "Can I try it first?", "mn": "Эхлээд туршиж болох уу?", "new": false}, {"en": "beginner", "mn": "анхлан суралцагч", "new": false}], "targets": [{"en": "What time do you open?", "mn": "Хэдэн цагт нээдэг вэ?"}, {"en": "How much is a monthly card?", "mn": "Сарын карт хэд вэ?"}, {"en": "Can I try it first?", "mn": "Эхлээд туршиж болох уу?"}]}, "x_cinema": {"sit": "Та найзтайгаа кино үзэхээр кино театрт ирлээ. Дараагийн үзвэр хэдэн цагт эхлэх, суудал, үнийг асууж, тасалбар авна.", "you": "Үзэгч", "ai": "Тасалбар зарагч", "words": [{"en": "show", "mn": "үзвэр", "new": false}, {"en": "the next show", "mn": "дараагийн үзвэр", "new": false}, {"en": "row", "mn": "эгнээ", "new": false}, {"en": "aisle seat", "mn": "гарцын хажуугийн суудал", "new": true}, {"en": "subtitles", "mn": "хадмал", "new": true}, {"en": "sold out", "mn": "бүгд зарагдсан", "new": true}, {"en": "student ticket", "mn": "оюутны тасалбар", "new": false}, {"en": "popcorn", "mn": "шарсан эрдэнэ шиш", "new": true}, {"en": "in the middle", "mn": "голд нь", "new": true}, {"en": "snacks", "mn": "хөнгөн зууш", "new": true}], "targets": [{"en": "What time is the next show?", "mn": "Дараагийн үзвэр хэдэн цагт вэ?"}, {"en": "Two tickets, please.", "mn": "Хоёр тасалбар өгөөч."}, {"en": "Can we sit in the middle?", "mn": "Бид голд нь сууж болох уу?"}]}, "x_bus": {"sit": "Та Дархан руу автобусаар явна. Автобусны буудлын кассаас хэдэн цагт хөдлөх, хэзээ хүрэх, хоёр талын тасалбарын үнийг асууж, тасалбар авна.", "you": "Зорчигч", "ai": "Тасалбар зарагч", "words": [{"en": "one way", "mn": "нэг талын", "new": true}, {"en": "return ticket", "mn": "хоёр талын тасалбар", "new": false}, {"en": "departure", "mn": "хөдлөх цаг", "new": true}, {"en": "arrive", "mn": "хүрэх, ирэх", "new": false}, {"en": "platform", "mn": "зогсоол", "new": false}, {"en": "luggage", "mn": "ачаа тээш", "new": true}, {"en": "seat number", "mn": "суудлын дугаар", "new": false}, {"en": "window seat", "mn": "цонхны дэргэдэх суудал", "new": false}, {"en": "delayed", "mn": "хоцорсон, хойшилсон", "new": true}, {"en": "passenger", "mn": "зорчигч", "new": true}], "targets": [{"en": "When does the next bus leave?", "mn": "Дараагийн автобус хэзээ хөдлөх вэ?"}, {"en": "What time does it arrive?", "mn": "Хэдэн цагт хүрэх вэ?"}, {"en": "A return ticket, please.", "mn": "Хоёр талын тасалбар өгөөч."}]}, "x_phone": {"sit": "Та шинэ утас авах гэж байна. Үнэ, камер, цэнэг хэр удаан барих, баталгааны хугацааг асууж, нэгийг сонгоно.", "you": "Худалдан авагч", "ai": "Утасны дэлгүүрийн худалдагч", "words": [{"en": "screen", "mn": "дэлгэц", "new": false}, {"en": "battery", "mn": "цэнэг, батарей", "new": true}, {"en": "charger", "mn": "цэнэглэгч", "new": true}, {"en": "camera", "mn": "камер", "new": true}, {"en": "phone case", "mn": "утасны гэр", "new": true}, {"en": "guarantee", "mn": "баталгаа", "new": true}, {"en": "SIM card", "mn": "сим карт", "new": true}, {"en": "Does it have…?", "mn": "…-тай юу?", "new": false}, {"en": "a cheap one", "mn": "хямдхан нь", "new": false}, {"en": "I'll take it.", "mn": "Би үүнийг авъя.", "new": false}], "targets": [{"en": "I'm looking for a cheap phone.", "mn": "Би хямд утас хайж байна."}, {"en": "Does it have a good camera?", "mn": "Сайн камертай юу?"}, {"en": "Is there a guarantee?", "mn": "Баталгаа байгаа юу?"}]}, "x_library": {"sit": "Та хотын номын санд анх удаа ирлээ. Номын сангийн карт авах, ном зээлэх, буцааж өгөх журмыг асууна.", "you": "Шинэ уншигч", "ai": "Номын санч", "words": [{"en": "library card", "mn": "номын сангийн карт", "new": false}, {"en": "borrow", "mn": "зээлж авах", "new": true}, {"en": "return", "mn": "буцааж өгөх", "new": false}, {"en": "renew", "mn": "хугацаа сунгах", "new": true}, {"en": "printer", "mn": "хэвлэгч", "new": true}, {"en": "reading room", "mn": "уншлагын танхим", "new": false}, {"en": "shelf", "mn": "тавиур", "new": true}, {"en": "overdue", "mn": "хугацаа хэтэрсэн", "new": true}, {"en": "Where can I find…?", "mn": "…-ийг хаанаас олох вэ?", "new": false}, {"en": "librarian", "mn": "номын санч", "new": true}], "targets": [{"en": "How can I get a library card?", "mn": "Номын сангийн картыг яаж авах вэ?"}, {"en": "How many books can I borrow?", "mn": "Хэдэн ном зээлж болох вэ?"}, {"en": "Where can I find English books?", "mn": "Англи номыг хаанаас олох вэ?"}]}, "x_party": {"sit": "Та хүүгийнхээ төрсөн өдрийн үдэшлэгт найзыгаа гэр бүлтэй нь урьж байна. Өдөр, цаг, хаяг, юу авчрахыг тайлбарлана.", "you": "Урьж буй хүн", "ai": "Найз", "words": [{"en": "invite", "mn": "урих", "new": false}, {"en": "party", "mn": "үдэшлэг", "new": false}, {"en": "He's turning seven.", "mn": "Тэр долоон нас хүрч байна.", "new": false}, {"en": "decorations", "mn": "чимэглэл", "new": true}, {"en": "wrap a present", "mn": "бэлэг боох", "new": true}, {"en": "gift", "mn": "бэлэг", "new": true}, {"en": "balloons", "mn": "бөмбөлөг", "new": true}, {"en": "Don't bring anything.", "mn": "Юу ч битгий авчраарай.", "new": false}, {"en": "kids", "mn": "хүүхдүүд", "new": true}, {"en": "See you there!", "mn": "Тэнд уулзъя!", "new": false}], "targets": [{"en": "Can you come to my son's birthday party?", "mn": "Миний хүүгийн төрсөн өдрийн үдэшлэгт ирж чадах уу?"}, {"en": "It's on Saturday at four.", "mn": "Бямба гарагийн дөрвөн цагт."}, {"en": "My address is…", "mn": "Манай хаяг…"}]}, "x_jobfair": {"sit": "Та ажлын яармагт зочид буудлын лангуунд ирлээ. Ямар ажил байгааг асууж, өөрийн туршлага, чаддаг зүйлээ товч хэлнэ.", "you": "Ажил хайж буй хүн", "ai": "Зочид буудлын хүний нөөцийн ажилтан", "words": [{"en": "job fair", "mn": "ажлын яармаг", "new": true}, {"en": "part-time", "mn": "цагийн", "new": false}, {"en": "full-time", "mn": "бүтэн цагийн", "new": false}, {"en": "experience", "mn": "туршлага", "new": true}, {"en": "skills", "mn": "чадвар", "new": true}, {"en": "salary", "mn": "цалин", "new": true}, {"en": "shift", "mn": "ээлж", "new": true}, {"en": "CV", "mn": "товч намтар", "new": false}, {"en": "interview", "mn": "ярилцлага", "new": true}, {"en": "I'm good at…", "mn": "Би … сайн.", "new": false}], "targets": [{"en": "What jobs do you have?", "mn": "Танайд ямар ажил байна вэ?"}, {"en": "I worked in a café for two years.", "mn": "Би кафед хоёр жил ажилласан."}, {"en": "Here is my CV.", "mn": "Энэ миний товч намтар."}]}, "x_clinic": {"sit": "Та өрхийн эмнэлгийн бүртгэлд эмчид үзүүлэх цаг авахаар ирлээ. Бүртгүүлж, хэзээ үзүүлэх цагаа тохирно. (Энэ ярилцлагад эмчилгээний зөвлөгөө өгөхгүй — зөвхөн цаг авна.)", "you": "Үйлчлүүлэгч", "ai": "Эмнэлгийн хүлээн авагч", "words": [{"en": "appointment", "mn": "үзүүлэх цаг", "new": true}, {"en": "available", "mn": "завтай, боломжтой", "new": true}, {"en": "date of birth", "mn": "төрсөн огноо", "new": false}, {"en": "urgent", "mn": "яаралтай", "new": true}, {"en": "fill in", "mn": "бөглөх", "new": false}, {"en": "waiting room", "mn": "хүлээлгийн танхим", "new": false}, {"en": "insurance card", "mn": "даатгалын карт", "new": true}, {"en": "Is the doctor free today?", "mn": "Эмч өнөөдөр завтай юу?", "new": false}, {"en": "cancel", "mn": "цуцлах", "new": true}, {"en": "reception", "mn": "бүртгэл, хүлээн авах", "new": false}], "targets": [{"en": "I'd like an appointment, please.", "mn": "Би эмчид үзүүлэх цаг авмаар байна."}, {"en": "Is the doctor free today?", "mn": "Эмч өнөөдөр завтай юу?"}, {"en": "My date of birth is…", "mn": "Миний төрсөн огноо…"}]}, "x_hotel": {"sit": "Та зочид буудлын өрөөнд орлоо, гэтэл шүршүүр ажиллахгүй, өрөө чимээ ихтэй байна. Хүлээн авахад эелдгээр гомдлоо хэлж, шийдэл хүснэ.", "you": "Зочин", "ai": "Хүлээн авагч", "words": [{"en": "complaint", "mn": "гомдол", "new": true}, {"en": "The shower doesn't work.", "mn": "Шүршүүр ажиллахгүй байна.", "new": false}, {"en": "noisy", "mn": "чимээ ихтэй", "new": false}, {"en": "broken", "mn": "эвдэрсэн", "new": true}, {"en": "heating", "mn": "халаалт", "new": true}, {"en": "towels", "mn": "алчуур", "new": false}, {"en": "key card", "mn": "түлхүүр карт", "new": false}, {"en": "Can I change rooms?", "mn": "Өрөөгөө сольж болох уу?", "new": false}, {"en": "quiet", "mn": "нам гүм", "new": true}, {"en": "I'm sorry to hear that.", "mn": "Харамсалтай байна.", "new": true}], "targets": [{"en": "There's a problem with my room.", "mn": "Миний өрөөнд асуудал байна."}, {"en": "The shower doesn't work.", "mn": "Шүршүүр ажиллахгүй байна."}, {"en": "Can I have a different room, please?", "mn": "Өөр өрөө өгч болох уу?"}]}, "x_neighbour": {"sit": "Та хананд зураг өлгөх гэсэн чинь өрөм, шат байхгүй байна. Хөршийнхөө хаалгыг тогшиж эелдгээр зээлэхийг хүсэж, хэзээ буцааж өгөхөө хэлнэ.", "you": "Хөрш", "ai": "Хөрш айлын хүн", "words": [{"en": "borrow", "mn": "зээлж авах", "new": true}, {"en": "lend", "mn": "зээлүүлэх", "new": true}, {"en": "drill", "mn": "өрөм", "new": true}, {"en": "ladder", "mn": "шат", "new": true}, {"en": "hang a picture", "mn": "зураг өлгөх", "new": true}, {"en": "wall", "mn": "хана", "new": true}, {"en": "give it back", "mn": "буцааж өгөх", "new": true}, {"en": "upstairs", "mn": "дээд давхарт", "new": true}, {"en": "Of course. Here you are.", "mn": "Мэдээж. Аваарай.", "new": false}, {"en": "Do you need help?", "mn": "Туслах уу?", "new": true}], "targets": [{"en": "Can I borrow your drill, please?", "mn": "Өрмийг тань зээлж болох уу?"}, {"en": "I want to hang a picture.", "mn": "Би зураг өлгөх гэсэн юм."}, {"en": "I can give it back tomorrow.", "mn": "Маргааш буцааж өгч чадна."}]}, "x_delivery": {"sit": "Та гэртээ хоол хүргүүлэхээр зоогийн газар руу утасдаж байна. Хоолоо захиалж, хаяг, орцны кодоо хэлж, хэзээ ирэх, хэрхэн төлөхийг асууна.", "you": "Захиалагч", "ai": "Зоогийн газрын утасны ажилтан", "words": [{"en": "delivery", "mn": "хүргэлт", "new": false}, {"en": "pick-up", "mn": "очиж авах", "new": true}, {"en": "large", "mn": "том", "new": false}, {"en": "spicy", "mn": "халуун ногоотой", "new": true}, {"en": "extra cheese", "mn": "нэмэлт бяслаг", "new": true}, {"en": "napkins", "mn": "цаасан алчуур", "new": true}, {"en": "door code", "mn": "орцны код", "new": true}, {"en": "floor", "mn": "давхар", "new": false}, {"en": "cash or card", "mn": "бэлнээр үү, картаар уу", "new": false}, {"en": "How long does it take?", "mn": "Хэр удах вэ?", "new": false}], "targets": [{"en": "I'd like to order two large salads, please.", "mn": "Хоёр том аяга ногоон зууш захиалъя."}, {"en": "My address is…, the door code is…", "mn": "Манай хаяг…, орцны код…"}, {"en": "How long does it take?", "mn": "Хэр удах вэ?"}]}, "x_wifi": {"sit": "Та кафед суугаад ажлаа хийх гэж байна. Утасгүй интернэтийн нууц үг, цэнэглэх залгуур хаана байгааг асууж, интернэт ажиллахгүй байгааг хэлнэ.", "you": "Кафены үйлчлүүлэгч", "ai": "Кафены ажилтан", "words": [{"en": "Wi-Fi", "mn": "утасгүй интернэт", "new": false}, {"en": "password", "mn": "нууц үг", "new": false}, {"en": "network", "mn": "сүлжээ", "new": true}, {"en": "connect", "mn": "холбогдох", "new": true}, {"en": "It doesn't work.", "mn": "Ажиллахгүй байна.", "new": false}, {"en": "slow", "mn": "удаан", "new": false}, {"en": "socket", "mn": "цахилгааны залгуур", "new": true}, {"en": "charge", "mn": "цэнэглэх", "new": true}, {"en": "laptop", "mn": "зөөврийн компьютер", "new": true}, {"en": "receipt", "mn": "баримт", "new": true}], "targets": [{"en": "Do you have Wi-Fi?", "mn": "Танайд утасгүй интернэт бий юу?"}, {"en": "What's the password?", "mn": "Нууц үг нь юу вэ?"}, {"en": "Is there a socket near here?", "mn": "Энэ хавьд цахилгааны залгуур бий юу?"}]}, "x_museum": {"sit": "Та түүхийн музейд гэр бүлээрээ ирлээ. Тасалбарын үнэ, хямдрал, дуут хөтөч, зураг авч болох эсэхийг асууна.", "you": "Музейн зочин", "ai": "Музейн тасалбар зарагч", "words": [{"en": "adult", "mn": "том хүн", "new": true}, {"en": "children", "mn": "хүүхэд", "new": false}, {"en": "student discount", "mn": "оюутны хөнгөлөлт", "new": false}, {"en": "audio guide", "mn": "дуут хөтөч", "new": true}, {"en": "exhibition", "mn": "үзэсгэлэн", "new": true}, {"en": "cloakroom", "mn": "хувцас хадгалах газар", "new": true}, {"en": "gift shop", "mn": "бэлэг дурсгалын дэлгүүр", "new": true}, {"en": "Can I take photos?", "mn": "Зураг авч болох уу?", "new": false}, {"en": "flash", "mn": "гэрэл (зургийн аппаратын)", "new": true}, {"en": "closing time", "mn": "хаах цаг", "new": false}], "targets": [{"en": "Two adults and one child, please.", "mn": "Хоёр том хүн, нэг хүүхэд."}, {"en": "Do you have an audio guide in English?", "mn": "Англи хэлний дуут хөтөч байна уу?"}, {"en": "What time do you close?", "mn": "Хэдэн цагт хаадаг вэ?"}]}, "x_bank": {"sit": "Та банкинд мөнгө солих гэж ирлээ. Дарааллын дугаар авах, аль цонх руу очих, ханш, ямар бичиг баримт хэрэгтэйг асууна.", "you": "Банкны үйлчлүүлэгч", "ai": "Банкны мэдээллийн ажилтан", "words": [{"en": "change money", "mn": "мөнгө солих", "new": false}, {"en": "exchange rate", "mn": "валютын ханш", "new": true}, {"en": "queue", "mn": "дараалал", "new": true}, {"en": "queue number", "mn": "дарааллын дугаар", "new": true}, {"en": "machine", "mn": "автомат төхөөрөмж", "new": true}, {"en": "window", "mn": "цонх (үйлчилгээний)", "new": false}, {"en": "account", "mn": "данс", "new": true}, {"en": "passport", "mn": "гадаад паспорт", "new": false}, {"en": "Which window?", "mn": "Аль цонх вэ?", "new": false}, {"en": "wait", "mn": "хүлээх", "new": false}], "targets": [{"en": "I'd like to change some money.", "mn": "Би мөнгө солимоор байна."}, {"en": "Where can I get a number?", "mn": "Дугаараа хаанаас авах вэ?"}, {"en": "How long is the wait?", "mn": "Хэр удаан хүлээх вэ?"}]}, "x_weather": {"sit": "Өвлийн өглөө та автобусны буудал дээр хөрштэйгөө тааралдлаа. Цаг агаар, хүйтэн, ирэх өдрүүдийн цасны тухай богино хөөрөлдөнө.", "you": "Автобус хүлээж буй хүн", "ai": "Хөрш", "words": [{"en": "freezing", "mn": "хөлдмөөр хүйтэн", "new": true}, {"en": "degrees", "mn": "градус", "new": true}, {"en": "minus", "mn": "хасах", "new": true}, {"en": "weather forecast", "mn": "цаг агаарын мэдээ", "new": true}, {"en": "It's going to snow.", "mn": "Цас орох гэж байна.", "new": false}, {"en": "chilly", "mn": "сэрүүн, жиндүү", "new": true}, {"en": "icy", "mn": "мөстсөн", "new": true}, {"en": "sunshine", "mn": "нарны гэрэл", "new": true}, {"en": "I can't wait for spring.", "mn": "Хавар хэзээ болох бол доо.", "new": false}, {"en": "Have a nice day!", "mn": "Өдрийг сайхан өнгөрүүлээрэй!", "new": false}], "targets": [{"en": "It's freezing today!", "mn": "Өнөөдөр хөлдмөөр хүйтэн байна!"}, {"en": "What's the weather like this weekend?", "mn": "Энэ амралтын өдрүүдэд цаг агаар ямар байх вэ?"}, {"en": "Have a nice day!", "mn": "Өдрийг сайхан өнгөрүүлээрэй!"}]}};
  var T2 = {"tk2.new": "Шинэ нөхцөл", "tk2.newp": "Хичээлд ороогүй бодит нөхцөлд шинэ үг, хэллэг сурч ярилцана.", "tk2.lessons": "Хичээлийн сэдвүүд", "tk2.you": "Та: {r}", "tk2.ai": "Хиймэл оюун: {r}", "tk2.words": "Хэрэгтэй үг", "tk2.targets": "Хэлж үзэх хэллэг", "tk2.newb": "шинэ", "tk2.box": "Үг, хэллэг", "tk2.gram": "Дүрмээр ярилцах", "tk2.gramp": "Дүрмийн сангийн дүрэм бүрээр хиймэл оюунтай богино ярилцана. Хиймэл оюун тэр дүрмийг өөрөө хэрэглэж, танд хэрэглүүлнэ."};
  function t2(k, o) { var s = T2[k] != null ? String(T2[k]) : k; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  // a2_sides S-TALK: Суурь шат — өгөгдөл (ярилцлага, үг хэллэг, бичвэр, бүлгийн нэр) talk_a2.json-д; A2 харагдах үед л (a2Vis) татна
  var A2URL = 'talk_a2.json?v=b5ab6dbd', A2D = null, A2L = false, A2Q = [], T3 = {}, U3 = {}, onList = false, LMSG = '';
  function t3(k, o) { var s = T3[k] != null ? String(T3[k]) : k; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  // Суурь шат: сервер A2-ыг нээсэн (talk.gs op 'me' → a2: эзэмшигч эсвэл A2_OPEN=1), эсвэл энэ төхөөрөмж дээр эзэмшигч (lesson2.js a2Owner-тэй ижил)
  function a2Vis() {
    if (me && me.a2 === true) return true;
    try { if (g.localStorage.getItem('ztt_edit')) return true; var m = ls('ztt:me'); if (m && String(m.email || '').toLowerCase() === 'zerototalk@gmail.com') return true; } catch (e) {}
    return false;
  }
  function a2Load(then) {
    if (A2D) { if (then) then(); return; }
    if (then) A2Q.push(then); if (A2L || !g.fetch) return; A2L = true;
    g.fetch(A2URL).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.scenes) throw new Error('talk_a2');
      A2D = d; T3 = d.texts || {}; U3 = d.units || {};
      d.scenes.forEach(function (s) { SCENES.push(s); }); Object.keys(d.tkx || {}).forEach(function (k) { TKX[k] = d.tkx[k]; });
      var q = A2Q; A2Q = []; q.forEach(function (f) { try { f(); } catch (e) {} });
    }).then(null, function () { A2L = false; A2Q = []; });
  }
  function secA2(one) {
    if (!a2Vis()) return '';   // нээгдээгүй: Анхан шатны хуудас огт өөрчлөгдөхгүй, talk_a2.json татахгүй
    if (!A2D) { a2Load(function () { if (onList) list(LMSG); }); return ''; }
    var a2 = SCENES.filter(function (s) { return s.lv === 'A2'; }); if (!a2.length) return '';
    var h = '<h2 class="tk-sec" id="tk-a2" data-zb="tk3.a2">' + esc(t3('tk3.a2')) + '</h2>';
    h += '<p class="tk-p" data-zb="tk3.a2p">' + esc(t3('tk3.a2p')) + '</p>';
    var u = null;
    a2.forEach(function (s) {
      var k = s.u == null ? 'free' : String(s.u);
      if (k !== u) { if (u !== null) h += '</ul>'; u = k; h += '<h3 class="tk-unit"' + (k === 'g' ? ' id="tk-a2-gram"' : '') + '>' + esc(k === 'free' ? t3('tk3.free') : k === 'g' ? t3('tk3.gram') : t3('tk3.unit', { n: k, t: U3[k] || '' })) + '</h3><ul class="tk-list tk-a2' + (k === 'g' ? ' tk-a2g' : '') + '">'; }
      h += one(s);
    });
    return h + '</ul>';
  }
  // b1_sides B1-TALK: Дунд шат — өгөгдөл talk_b1.json-д; B1 харагдах үед л (b1Vis) татна
  var B1URL = 'talk_b1.json?v=2999efc2', B1D = null, B1L = false, B1Q = [], T4 = {}, U4 = {};
  function t4(k, o) { var s = T4[k] != null ? String(T4[k]) : k; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  function b1Vis() {
    if (me && me.b1 === true) return true;
    try { if (g.localStorage.getItem('ztt_edit')) return true; var m = ls('ztt:me'); if (m && String(m.email || '').toLowerCase() === 'zerototalk@gmail.com') return true;
      var pv = ls('ztt:l2:prog'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('b1_u20_9') >= 0) return true; } catch (e) {}
    return false;
  }
  function lvVis(lv) { return lv === 'B2' ? b2Vis() : lv === 'B1' ? b1Vis() : a2Vis(); }   // b2_sides B2-TALK
  function b1Load(then) {
    if (B1D) { if (then) then(); return; }
    if (then) B1Q.push(then); if (B1L || !g.fetch) return; B1L = true;
    g.fetch(B1URL).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.scenes) throw new Error('talk_b1');
      B1D = d; T4 = d.texts || {}; U4 = d.units || {};
      d.scenes.forEach(function (s) { SCENES.push(s); }); Object.keys(d.tkx || {}).forEach(function (k) { TKX[k] = d.tkx[k]; });
      var q = B1Q; B1Q = []; q.forEach(function (f) { try { f(); } catch (e) {} });
    }).then(null, function () { B1L = false; B1Q = []; });
  }
  function secB1(one) {
    if (!b1Vis()) return '';
    if (!B1D) { b1Load(function () { if (onList) list(LMSG); }); return ''; }
    var b1 = SCENES.filter(function (s) { return s.lv === 'B1'; }); if (!b1.length) return '';
    var h = '<h2 class="tk-sec" id="tk-b1" data-zb="tk4.b1">' + esc(t4('tk4.b1')) + '</h2>';
    h += '<p class="tk-p" data-zb="tk4.b1p">' + esc(t4('tk4.b1p')) + '</p>';
    var u = null;
    b1.forEach(function (s) {
      var k = s.u == null ? 'free' : String(s.u);
      if (k !== u) { if (u !== null) h += '</ul>'; u = k; h += '<h3 class="tk-unit"' + (k === 'g' ? ' id="tk-b1-gram"' : '') + '>' + esc(k === 'free' ? t4('tk4.free') : k === 'g' ? t4('tk4.gram') : t4('tk4.unit', { n: k, t: U4[k] || '' })) + '</h3><ul class="tk-list tk-b1' + (k === 'g' ? ' tk-b1g' : '') + '">'; }
      h += one(s);
    });
    return h + '</ul>';
  }
  // b2_sides B2-TALK: Ахисан шат — өгөгдөл talk_b2.json-д; B2 харагдах үед л (b2Vis) татна
  var B2URL = 'talk_b2.json?v=b3b30eb4', B2D = null, B2L = false, B2Q = [], T5 = {}, U5 = {};
  function t5(k, o) { var s = T5[k] != null ? String(T5[k]) : k; if (o) Object.keys(o).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  function b2Vis() {
    if (me && me.b2 === true) return true;
    try { if (g.localStorage.getItem('ztt_edit')) return true; var m = ls('ztt:me'); if (m && String(m.email || '').toLowerCase() === 'zerototalk@gmail.com') return true;
      var pv = ls('ztt:l2:prog'); if (pv && pv.srv && Array.isArray(pv.srv.unlocked) && pv.srv.unlocked.indexOf('b2_u20_9') >= 0) return true; } catch (e) {}
    return false;
  }
  function b2Load(then) {
    if (B2D) { if (then) then(); return; }
    if (then) B2Q.push(then); if (B2L || !g.fetch) return; B2L = true;
    g.fetch(B2URL).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.scenes) throw new Error('talk_b2');
      B2D = d; T5 = d.texts || {}; U5 = d.units || {};
      d.scenes.forEach(function (s) { SCENES.push(s); }); Object.keys(d.tkx || {}).forEach(function (k) { TKX[k] = d.tkx[k]; });
      var q = B2Q; B2Q = []; q.forEach(function (f) { try { f(); } catch (e) {} });
    }).then(null, function () { B2L = false; B2Q = []; });
  }
  function secB2(one) {
    if (!b2Vis()) return '';
    if (!B2D) { b2Load(function () { if (onList) list(LMSG); }); return ''; }
    var b2 = SCENES.filter(function (s) { return s.lv === 'B2'; }); if (!b2.length) return '';
    var h = '<h2 class="tk-sec" id="tk-b2" data-zb="tk5.b2">' + esc(t5('tk5.b2')) + '</h2>';
    h += '<p class="tk-p" data-zb="tk5.b2p">' + esc(t5('tk5.b2p')) + '</p>';
    var u = null;
    b2.forEach(function (s) {
      var k = s.u == null ? 'free' : String(s.u);
      if (k !== u) { if (u !== null) h += '</ul>'; u = k; h += '<h3 class="tk-unit"' + (k === 'g' ? ' id="tk-b2-gram"' : '') + '>' + esc(k === 'free' ? t5('tk5.free') : k === 'g' ? t5('tk5.gram') : t5('tk5.unit', { n: k, t: U5[k] || '' })) + '</h3><ul class="tk-list tk-b1 tk-b2' + (k === 'g' ? ' tk-b1g' : '') + '">'; }
      h += one(s);
    });
    return h + '</ul>';
  }
  function tMax() { return S && S.lv === 'B2' ? 400 : 200; }   // B2: урт хариулт
  var BUY = 'Эрх авах — 39 900₮';   // content2/tools/pay_copy.py BUY_LABEL (offer_v2_patch.py шалгана)
  var me = null, S = null, hist = [], busy = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  // **тод** → <b> (эхлээд escape, дараа нь л тэмдэглэгээ; review C-M6)
  function rich(v) { return esc(v).replace(/\*\*([^*]{1,80})\*\*/g, '<b lang="en">$1</b>').replace(/\*\*/g, ''); }
  // Төлбөр хаалттай үед худалдан авах товч биш, мэдээлэл (review B-L12)
  function payOpen() { return C.L2_PAY_LIVE === true && !(me && me.payOpen === false); }
  function buyLink() { return payOpen() ? '<a href="index.html?pay=les#une">' + esc(BUY) + '</a>' : '<span class="tk-mute">Төлбөрийн хэсэг удахгүй нээгдэнэ.</span>'; }
  function ls(k) { try { return JSON.parse(g.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function token() { var t = ls('ztt:token'); return typeof t === 'string' && t.length >= 30 ? t : null; }
  function done(lid) { var p = ls('ztt:l2:prog') || {}; return !!(p.done && p.done[lid]); }
  function api(op, data) {
    if (!C.API_URL) return Promise.resolve({ ok: false, message: 'Тохиргоо дутуу байна.' });
    var body = { action: 'talk', op: op, token: token() }; Object.keys(data || {}).forEach(function (k) { body[k] = data[k]; });
    return fetch(C.API_URL, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.text(); }).then(function (t) {
      try { var j = JSON.parse(t); if (j && j.error === 'auth') { try { g.localStorage.removeItem('ztt:token'); } catch (e) {} } return j; } catch (e) { return { ok: false, message: 'Түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоорой.' }; }
    }, function () { return { ok: false, message: 'Интернэт холболтоо шалгаад дахин оролдоорой.' }; });
  }
  function say(text) { try { var u = new g.SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; g.speechSynthesis.cancel(); g.speechSynthesis.speak(u); } catch (e) {} }
  var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
  function srOk() { if (!SR) return false; var ua = navigator.userAgent || ''; return !(/iPhone|iPad|iPod/.test(ua) && navigator.standalone); }
  function put(h) { root.innerHTML = h; var f = root.querySelector('h1,h2'); if (f) { f.tabIndex = -1; try { f.focus(); } catch (e) {} } }

  /* ---------- Сэдвийн жагсаалт ---------- */
  function list(msg) {
    onList = true; LMSG = msg || '';   // a2_sides S-TALK
    var life = me && me.life, h = '<h1 class="tk-h">Хиймэл оюунтай ярилцах</h1>'   /* audit #3: давхар танилцуулгыг хассан («Тухай» мөр) */;
    if (msg) h += '<p class="tk-note" role="status">' + esc(msg) + '</p>';
    if (!token()) h += '<div class="tk-card tk-login" id="tk-login"><h2>Нэвтэрч эхлээрэй</h2><p>Google бүртгэлээрээ нэвтэрнэ үү. Эрхгүй бол «Дэлгүүрт: үнэ асуух» ярилцлагыг нэг удаа үнэгүй хийнэ. Эрхтэй бол хиймэл оюунтай өдөрт 30 удаа хариулт солилцоно (нэг ярилцлага 8 хүртэл ээлжтэй).</p><a class="l2-btna l2-primary tk-gfb" href="member.html#login">Google бүртгэлээр нэвтрэх</a><div id="tk-gsi"></div></div>';   // site6b
    else if (me && !life) h += '<p class="tk-note">Эрхгүй бол «Дэлгүүрт: үнэ асуух» ярилцлагыг нэг удаа үнэгүй хийнэ. Бусад сэдэв эрхэнд багтана. ' + buyLink() + '</p>';
    else if (me && life && me.left != null && me.perDay != null && isFinite(me.left) && isFinite(me.perDay)) h += '<p class="tk-note">Өнөөдөр ' + esc(me.left) + ' удаа хариулт солилцох боломж үлдсэн (өдөрт ' + esc(me.perDay) + ').</p>';   // site6b
    var one = function (s) {   // v2_soril_talk: хичээлгүй (l = '') нөхцөлд «эхлээд хичээлээ үз» мөр гарахгүй
      var can = token() && (life || s.free), d = s.l && done(s.l), x = TKX[s.id];
      var lm = /^Хичээл (\d+)$/.exec(s.c || '');   // site6b
      var meta = s.l ? (s.free ? esc(s.c) : lm ? (d ? '✓ ' + esc(s.c) + '-' + nsx(lm[1], 1) + ' үзсэн' : esc(s.c) + '-' + nsx(lm[1], 0) + ' дараа') : esc(s.c) + (d ? ' · ✓ Үзсэн' : ' · Энэ хичээлийн дараа')) : s.g ? '<a href="grammar.html#g=' + esc(s.g) + '">' + esc(s.c) + '</a>' : esc(s.c) + (x ? ' · ' + esc(t2('tk2.you', { r: x.you })) : '');
      return '<li class="tk-card' + (s.l ? '' : ' tk-x') + '" id="tk-s-' + esc(s.id) + '"><h2>' + esc(s.t) + '</h2><p class="tk-meta">' + meta + '</p><p>' + esc(s.goal) + '</p>' +
        (can ? '<button type="button" class="tk-btn tk-pri" data-s="' + esc(s.id) + '">Ярилцаж эхлэх</button>' : (token() ? '<p class="tk-mute">Эрхэнд багтана</p>' : '<button type="button" class="tk-btn" data-login="1">Нэвтрээд эхлэх</button>')) + '</li>';
    };
    var a1 = SCENES.filter(function (s) { return !s.lv; });   // b1_sides B1-TALK: lv A2/B1 тусдаа хэсэгт
   // a2_sides S-TALK: Анхан шатны хэсгүүд хэвээр
    var nw = a1.filter(function (s) { return !s.l && !s.g; }), gr = a1.filter(function (s) { return !!s.g; }), old = a1.filter(function (s) { return !!s.l; });
    var secNew = '<h2 class="tk-sec" data-zb="tk2.new">' + esc(t2('tk2.new')) + '</h2><p class="tk-p" data-zb="tk2.newp">' + esc(t2('tk2.newp')) + '</p><ul class="tk-list tk-new">' + nw.map(one).join('') + '</ul>';
    var secOld = '<h2 class="tk-sec" data-zb="tk2.lessons">' + esc(t2('tk2.lessons')) + '</h2><ul class="tk-list">' + old.map(one).join('') + '</ul>';
    var secGr = '<h2 class="tk-sec" id="tk-gram" data-zb="tk2.gram">' + esc(t2('tk2.gram')) + '</h2><p class="tk-p" data-zb="tk2.gramp">' + esc(t2('tk2.gramp')) + '</p><ul class="tk-list tk-gr">' + gr.map(one).join('') + '</ul>';
    h += secOld + secGr + secNew;   // site6b хоёр төлөвт ижил дараалал (ux_b #9)
    h += secA2(one);   // a2_sides S-TALK: Суурь шат хамгийн доор
    h += secB1(one);   // b1_sides B1-TALK: Дунд шат Суурь шатны доор
    h += secB2(one);   // b2_sides B2-TALK: Ахисан шат Дунд шатны доор
    put(h);
    var gsi = doc.getElementById('tk-gsi');
    if (gsi && g.ZTTMember && g.ZTTMember.signIn) g.ZTTMember.signIn(gsi, boot);
    gfb(gsi);   // site6b
  }
  // site6b Google товч зурагдтал нөөц холбоос (ux_b #10); товч гарвал нууна
  function gfb(slot) {
    try {
      var a = root.querySelector('.tk-gfb'), n = 0; if (!a || !slot) return;
      (function chk() { try { if (!doc.body.contains(a)) return; if (g.google && g.google.accounts && slot.querySelector('iframe')) { a.hidden = true; return; } if (n++ < 60) g.setTimeout(chk, 500); } catch (e) {} })();
    } catch (e) {}
  }
  // «Хичээл 3-ын дараа», «Хичээл 7-гийн», «Хичээл 3-ыг», «Хичээл 7-г» (тооны сүүлчийн дуудлагаар)
  function nsx(n, acc) {
    n = +n; var d = n % 10, k = d ? d : Math.floor(n / 10) % 10, f;
    if (d) f = d === 6 || d === 7 ? 'v' : d === 1 || d === 4 || d === 9 ? 'e' : 'b';
    else f = k === 1 || k === 6 || k === 7 ? 'b' : k === 8 || k === 0 ? 'v' : 'e';
    return acc ? { v: 'г', e: 'ийг', b: 'ыг' }[f] : { v: 'гийн', e: 'ийн', b: 'ын' }[f];
  }

  /* ---------- Ярилцлага ---------- */
  function bubble(r, t, extra) {
    var b = doc.createElement('div'); b.className = 'tk-b ' + (r === 'me' ? 'tk-me' : 'tk-ai');
    b.innerHTML = '<span lang="en">' + esc(t) + '</span>' + (extra || '');
    var box = doc.getElementById('tk-log'); box.appendChild(b); box.scrollTop = box.scrollHeight; return b;
  }
  /* ---------- v2_soril_talk: нөхцөл + «Хэрэгтэй үг» + «Хэлж үзэх хэллэг» (ярилцлагын дээр, хаах боломжтой) ---------- */
  function box(sid) {
    var x = TKX[sid]; if (!x) return '';
    var w = (x.words || []).map(function (v) { return '<li><button type="button" class="tk-play tk-wd" data-t="' + esc(v.en) + '" aria-label="Сонсох"><b lang="en">' + esc(v.en) + '</b></button> — ' + esc(v.mn) + (v['new'] ? ' <span class="tk-nb">' + esc(t2('tk2.newb')) + '</span>' : '') + '</li>'; }).join('');
    var p = (x.targets || []).map(function (v) { return '<li><button type="button" class="tk-play tk-wd" data-t="' + esc(v.en) + '" aria-label="Сонсох"><b lang="en">' + esc(v.en) + '</b></button><br><span class="tk-mn">' + esc(v.mn) + '</span></li>'; }).join('');
    return '<details class="tk-card tk-box" open><summary data-zb="tk2.box">' + esc(t2('tk2.box')) + '</summary>' +
      '<p class="tk-sit">' + esc(x.sit) + '</p><p class="tk-meta">' + esc(t2('tk2.you', { r: x.you })) + ' · ' + esc(t2('tk2.ai', { r: x.ai })) + '</p>' +
      '<h2 class="tk-bh" data-zb="tk2.words">' + esc(t2('tk2.words')) + '</h2><ul class="tk-words">' + w + '</ul>' +
      '<h2 class="tk-bh" data-zb="tk2.targets">' + esc(t2('tk2.targets')) + '</h2><ul class="tk-targets">' + p + '</ul></details>';
  }
  function chat(sid) {
    onList = false;   // a2_sides S-TALK
    S = SCENES.filter(function (x) { return x.id === sid; })[0]; if (!S) return list();
    hist = []; busy = false;
    put('<h1 class="tk-h">' + esc(S.t) + '</h1><p class="tk-p">' + esc(S.goal) + '</p>' + box(S.id) +
      '<div class="tk-log" id="tk-log" aria-live="polite"></div>' +
      '<p class="tk-st" id="tk-st" role="status" aria-live="polite"></p>' +
      '<div class="tk-in">' + (srOk() ? '<button type="button" class="tk-btn tk-pri" id="tk-mic">🎤 Хэлэх</button>' : '') +
      '<label class="tk-lbl" for="tk-tx">' + (srOk() ? 'Эсвэл англиар бичээрэй' : 'Англиар бичээрэй') + '</label>' +
      '<div class="tk-row"><input id="tk-tx" class="tk-tx" type="text" maxlength="' + tMax() + '" autocomplete="off" autocapitalize="sentences" lang="en"><button type="button" class="tk-btn" id="tk-send">Илгээх</button></div>' +
      '<button type="button" class="tk-btn tk-end" id="tk-end">Дуусгаад дүгнэлт авах</button></div>');
    bubble('ai', S.open, ' <button type="button" class="tk-play" data-t="' + esc(S.open) + '" aria-label="Дахин сонсох">🔊</button>');
    say(S.open);
    doc.getElementById('tk-send').addEventListener('click', function () { var i = doc.getElementById('tk-tx'); send(i.value); });
    doc.getElementById('tk-tx').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(this.value); } });
    doc.getElementById('tk-end').addEventListener('click', end);
    var m = doc.getElementById('tk-mic'); if (m) m.addEventListener('click', listen);
    doc.getElementById('tk-log').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.tk-play'); if (b) say(b.getAttribute('data-t')); });
    var bx = root.querySelector('.tk-box'); if (bx) bx.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.tk-play'); if (b) { e.preventDefault(); say(b.getAttribute('data-t')); } });
  }
  function status(t) { var s = doc.getElementById('tk-st'); if (s) s.textContent = t || ''; }
  function listen() {
    if (busy) return;
    var r; try { r = new SR(); } catch (e) { status('Яриа таних боломжгүй байна. Англиар бичээрэй.'); return; }
    r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
    status('Сонсож байна… Англиар хэлээрэй.');
    r.onresult = function (e) { var t = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : ''; status(''); if (t) send(t); };
    r.onerror = function (e) { status(e && e.error === 'not-allowed' ? 'Микрофоны зөвшөөрөл өгөөгүй байна. Англиар бичээрэй.' : 'Сонсож чадсангүй. Дахин хэлэх эсвэл бичээрэй.'); };
    try { g.speechSynthesis.cancel(); r.start(); } catch (e) { status('Яриа таних боломжгүй байна. Англиар бичээрэй.'); }
  }
  function send(text) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, tMax());   // b2_sides B2-TALK
    if (busy || !text) return;
    if (!/[A-Za-z]{2,}/.test(text)) { status('Англиар нэг өгүүлбэр хэлэх эсвэл бичээрэй.'); return; }
    var i = doc.getElementById('tk-tx'); if (i) i.value = '';
    bubble('me', text); busy = true; status('Хариулж байна…');
    api('turn', { scene: S.id, hist: hist, text: text }).then(function (r) {
      busy = false; status('');
      if (!r || !r.ok) {
        if (r && r.error === 'end') return end();
        status((r && r.message) || 'Түр алдаа гарлаа. Дахин оролдоорой.');
        if (r && (r.error === 'trial' || r.error === 'day' || r.error === 'nolife' || r.error === 'a2' || r.error === 'b1' || r.error === 'b2')) return summaryOr(r.message);
        return;
      }
      hist.push({ r: 'me', t: text }); hist.push({ r: 'ai', t: r.reply });
      var ex = '';
      if (r.fix) ex += '<span class="tk-fix">Зөв хэлбэр: <b lang="en">' + esc(r.fix) + '</b></span>';
      if (r.hint) ex += '<span class="tk-hint">' + rich(r.hint) + '</span>';
      var b = bubble('ai', r.reply, ' <button type="button" class="tk-play" data-t="' + esc(r.reply) + '" aria-label="Дахин сонсох">🔊</button>');
      if (ex) { var n = doc.createElement('div'); n.className = 'tk-note2'; n.innerHTML = ex; b.parentNode.insertBefore(n, b); }
      say(r.reply);
      if (r.end) setTimeout(end, 600);
    });
  }
  function summaryOr(msg) { if (hist.some(function (x) { return x.r === 'me'; })) end(); else list(msg); }
  function end() {
    if (busy) return;
    onList = false;   // a2_sides S-TALK
    if (!hist.some(function (x) { return x.r === 'me'; })) return list();
    busy = true; status('Дүгнэлт бэлтгэж байна…');
    var sid = S.id;
    api('end', { scene: sid, hist: hist }).then(function (r) {
      busy = false;
      var h = '<h1 class="tk-h">Дүгнэлт: ' + esc(S.t) + '</h1>';
      if (r && r.ok) {
        h += '<div class="tk-card"><h2>Сайн болсон зүйл</h2><p>' + rich(r.good || 'Та англиар ярилцлагыг дуусгалаа.') + '</p>';
        if (r.fixes && r.fixes.length) h += '<h2>Засах зүйл</h2><ul class="tk-fixes">' + r.fixes.map(function (f) { return '<li>' + (f.wrong ? (/^Илүү сайн хэллэг/.test(f.why || '') ? '<span lang="en">' + esc(f.wrong) + '</span> → ' : '<s lang="en">' + esc(f.wrong) + '</s> → ') : '') + '<b lang="en">' + esc(f.right) + '</b><br>' + rich(f.why) + '</li>'; }).join('') + '</ul>';
        h += '</div>';
      } else h += '<p class="tk-note">' + esc((r && r.message) || 'Дүгнэлт гаргаж чадсангүй.') + '</p>';
      if (r && r.payOpen === false && me) me.payOpen = false;
      h += '<div class="tk-card">' + (me && me.life ? '<button type="button" class="tk-btn tk-pri" data-s="' + esc(sid) + '">Дахин ярилцах</button>' : payOpen() ? '<a class="tk-btn tk-pri" href="index.html?pay=les#une">' + esc(BUY) + '</a>' : '<p class="tk-note">Төлбөрийн хэсэг удахгүй нээгдэнэ. Нээгдсэний дараа эрх авбал бүх сэдвээр өдөр бүр ярилцана.</p>') +
        '<button type="button" class="tk-btn" data-list="1">Өөр сэдэв сонгох</button><a class="tk-btn" href="member.html">Миний булан</a></div>';
      put(h);
      api('me').then(function (m) { if (m && m.ok) me = m; });
    });
  }
  function click(e) {
    var lg = e.target.closest && e.target.closest('[data-login]');   // site6b
    if (lg && root.contains(lg)) { var lc = doc.getElementById('tk-login'); if (lc) { try { lc.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { try { lc.scrollIntoView(); } catch (y) {} } var fa = lc.querySelector('.tk-gfb:not([hidden]), #tk-gsi iframe'); try { if (fa && fa.focus) fa.focus({ preventScroll: true }); } catch (x) {} } return; }
    var b = e.target.closest && e.target.closest('[data-s],[data-list]'); if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-list')) return list();
    chat(b.getAttribute('data-s'));
  }
  // v2_soril_talk: talk.html#scene=<id> (Дүрмийн сангийн «Хиймэл оюунтай бататгах») — эрхтэй бол шууд ярилцлага, эс бөгөөс тэр картыг харуулна
  function deep() {
    var m = /[#&]scene=([a-z0-9_]+)/.exec(g.location.hash || ''); if (!m) return;
    var s = SCENES.filter(function (x) { return x.id === m[1]; })[0];
    if (!s) { if (/^(b2s_|gr_g(7\d|8\d|9[0-5]))/.test(m[1])) { if (!B2D && b2Vis()) b2Load(deep); return; }   // b2_sides B2-TALK
      if (/^(b1s_|gr_g(4[6-9]|5\d|6\d))/.test(m[1])) { if (!B1D && b1Vis()) b1Load(deep); return; } if (!A2D && a2Vis()) a2Load(deep); return; }   // b1_sides B1-TALK   // a2_sides S-TALK: A2 өгөгдөл ачаалсны дараа
    try { g.history.replaceState(null, '', g.location.pathname + g.location.search); } catch (e) {}
    if (s.lv && !lvVis(s.lv)) return;   // b1_sides B1-TALK   // a2_sides S-TALK: Суурь шат нээгдээгүй
    if (token() && ((me && me.life) || s.free)) return chat(s.id);
    var c = doc.getElementById('tk-s-' + s.id); if (c) { c.classList.add('tk-hl'); try { c.scrollIntoView({ block: 'center' }); } catch (e) {} }
  }
  function boot() {
    if (!token()) { me = null; list(); return deep(); }
    root.innerHTML = '<p class="tk-p">Ачаалж байна…</p>';
    api('me').then(function (r) { me = r && r.ok ? r : null; list(r && !r.ok && r.error !== 'auth' ? r.message : ''); deep(); });
  }
  function init() { root = doc.getElementById('tk'); if (!root) return; root.addEventListener('click', click); boot(); g.addEventListener('hashchange', function () { if (/scene=/.test(g.location.hash)) deep(); }); }
  g.ZTTTalk = { scenes: SCENES };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(window);
