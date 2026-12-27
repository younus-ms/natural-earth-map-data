/* ============================================================================
   بيانات الخرائط الطبيعية — Natural Earth map data
   Single-file offline app built from a Natural Earth snapshot (public domain).
   Part 1: data, language, formatting, helpers.
   ========================================================================== */
(function () {
"use strict";

var D = JSON.parse(document.getElementById("ne-data").textContent);
var META = D.meta, C10 = D.countries, FOCUS = D.focus, PL = D.places, AP = D.airports,
    PT = D.ports, LK = D.lakes, RV = D.rivers, CO = D.coast, RD = D.roads, A1 = D.admin1,
    UR = D.urban, EXT = D.ext, NB = D.neighbours, GEO = D.geo, ST = D.stats;
var C = {}, BY = {};
C10.forEach(function (c) { C[c.iso] = c; });

/* ---------- language ---------- */
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("ne.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("ne.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }
function cname(iso) { var c = C[iso]; return c ? (LANG === "ar" ? c.ar : c.en) : iso; }

/* ---------- DOM ---------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* ---------- numbers ---------- */
function fmt(v, dec) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "—";
  var d = dec === undefined ? 0 : dec;
  var x = Number(v);
  if (Math.abs(x) >= 1000 && d > 0) d = Math.min(d, 1);
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v), dec);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt(v, dec === undefined ? 1 : dec) + "%"; }
function big(n) {
  if (n === null || n === undefined) return "—";
  if (n >= 1e9) return fmt(n / 1e9, 2) + " " + t("مليار", "bn");
  if (n >= 1e6) return fmt(n / 1e6, 1) + " " + t("مليون", "m");
  if (n >= 1e3) return fmt(n / 1e3, 0) + " " + t("ألف", "k");
  return fmt(n);
}
function kb(n) {
  if (!n) return "—";
  if (n >= 1048576) return fmt(n / 1048576, 1) + " MB";
  if (n >= 1024) return fmt(n / 1024, 0) + " KB";
  return n + " B";
}

/* ---------- country access ---------- */
function areaOf(iso, s) { var c = C[iso]; return c ? (s === "110m" ? c.a110 : s === "50m" ? c.a50 : c.a10) : null; }
function vertOf(iso, s) { var c = C[iso]; return c ? (s === "110m" ? c.v110 : s === "50m" ? c.v50 : c.v10) : null; }
function dens(c) { return c.a10 ? c.pop / c.a10 : null; }
function gdppc(c) { return c.pop ? (c.gdp * 1e6) / c.pop : null; }
function placesOf(iso) { return PL.by[iso] || { n: 0, sum: 0, big: "", bigp: 0, cap: 0 }; }
function rankBy(fn, iso, dir) {
  var rows = [];
  C10.forEach(function (c) {
    var v = fn(c);
    if (v === null || v === undefined || !isFinite(v) || v === 0) return;
    rows.push({ iso: c.iso, v: v, c: c });
  });
  rows.sort(function (a, b) { return dir === "asc" ? a.v - b.v : b.v - a.v; });
  var out = null;
  rows.forEach(function (r, i) { r.rank = i + 1; if (r.iso === iso) out = r; });
  return { rows: rows, me: out, total: rows.length, top: rows[0], last: rows[rows.length - 1] };
}
function sum(fn, list) {
  var s = 0; (list || C10).forEach(function (c) { var v = fn(c); if (v && isFinite(v)) s += v; }); return s;
}
function median(arr) {
  var a = arr.filter(function (x) { return x !== null && x !== undefined && isFinite(x); })
    .slice().sort(function (x, y) { return x - y; });
  if (!a.length) return null;
  var m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/* ---------- spherical geometry (same formulas as the build script) ---------- */
var RKM = 6371.0088;
function hav(a, b) {
  var p1 = a[1] * Math.PI / 180, p2 = b[1] * Math.PI / 180;
  var dp = p2 - p1, dl = (b[0] - a[0]) * Math.PI / 180;
  var h = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  return 2 * RKM * Math.asin(Math.min(1, Math.sqrt(h)));
}
function ringSigned(ring) {
  var s = 0;
  for (var i = 0; i < ring.length - 1; i++) {
    s += (ring[i + 1][0] - ring[i][0]) * Math.PI / 180 *
      (2 + Math.sin(ring[i][1] * Math.PI / 180) + Math.sin(ring[i + 1][1] * Math.PI / 180));
  }
  return s * RKM * RKM / 2;
}
function polyArea(rings) {
  /* signed sum: extra rings (islands) add, holes subtract. Taking the largest
     ring minus all the rest makes multipart countries wrong. */
  var s = 0;
  rings.forEach(function (r) { s += ringSigned(r); });
  return Math.abs(s);
}
function lineLen(pts) {
  var s = 0;
  for (var i = 0; i < pts.length - 1; i++) s += hav(pts[i], pts[i + 1]);
  return s;
}
function segDist(p, a, b) {
  var kx = Math.cos(p[1] * Math.PI / 180) * 111.32, ky = 110.57;
  var px = p[0] * kx, py = p[1] * ky, ax = a[0] * kx, ay = a[1] * ky, bx = b[0] * kx, by = b[1] * ky;
  var dx = bx - ax, dy = by - ay;
  if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);
  var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function dp(pts, tol) {
  if (pts.length < 3) return pts.slice();
  var keep = new Array(pts.length); keep[0] = keep[pts.length - 1] = true;
  var stack = [[0, pts.length - 1]];
  while (stack.length) {
    var ab = stack.pop(), a = ab[0], b = ab[1];
    if (b <= a + 1) continue;
    var best = -1, idx = -1;
    for (var i = a + 1; i < b; i++) {
      var d = segDist(pts[i], pts[a], pts[b]);
      if (d > best) { best = d; idx = i; }
    }
    if (best > tol) { keep[idx] = true; stack.push([a, idx], [idx, b]); }
  }
  var out = [];
  for (var k = 0; k < pts.length; k++) if (keep[k]) out.push(pts[k]);
  return out;
}
/* simplify every ring of Egypt's outline, return {rings, pts, km} */
function simplifyEgypt(tol) {
  var rings = [], n = 0, km = 0;
  GEO.egy.forEach(function (r) {
    var s = dp(r, tol);
    rings.push(s);
    n += s.length;
    km += lineLen(s);
  });
  return { rings: rings, pts: n, km: km, area: polyArea(rings) };
}

/* ---------- fragments ---------- */
function prov(code, extra) {
  var L = layerOf(code);
  var s = nd(code) + (L ? " · " + esc(L.s) + " · v" + esc(L.ver || "") : "") + " · " + esc(t("Natural Earth", "Natural Earth"));
  if (extra) s += " · " + extra;
  return '<div class="prov">' + s + "</div>";
}
function layerOf(code) {
  for (var i = 0; i < META.layers.length; i++) if (META.layers[i].c === code) return META.layers[i];
  return null;
}
function figs(items) {
  var h = '<div class="figs">';
  items.forEach(function (f) {
    h += '<div class="fig"><div class="fl">' + f[0] + '</div><div class="fv">' + f[1] +
      (f[2] ? '<span class="fu">' + f[2] + "</span>" : "") + "</div>" +
      (f[3] ? '<div class="fn">' + f[3] + "</div>" : "") + "</div>";
  });
  return h + "</div>";
}
function formula(txt) { return '<div class="formula">' + esc(txt) + "</div>"; }
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>";
  headers.forEach(function (x) { h += "<th>" + x + "</th>"; });
  h += "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>";
    r.forEach(function (cell, i) {
      if (cell && typeof cell === "object" && cell.html !== undefined) h += "<td" + (cell.cls ? ' class="' + cell.cls + '"' : "") + ">" + cell.html + "</td>";
      else h += "<td" + (i > 0 ? ' class="num"' : "") + ">" + cell + "</td>";
    });
    h += "</tr>";
  });
  return h + "</tbody></table></div>";
}
function toast(msg) {
  var box = el("toast"); if (!box) return;
  box.textContent = msg; box.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { box.classList.remove("on"); }, 2600);
}
function csvDownload(name, rows) {
  var out = rows.map(function (r) {
    return r.map(function (c) {
      var s = c === null || c === undefined ? "" : String(c);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(t("تم تنزيل الملف: ", "File downloaded: ") + name);
}

/* ============================================================================
   Part 2: plain explanations for screens, charts and controls
   ========================================================================== */
var EX = {
 "screen:overview": {
  what: ["الصفحة دي بتعرض أهم أرقام مصر اللي تطلع من بيانات Natural Earth: المساحة، عدد السكان التقديري، الناتج المحلي، الكثافة، عدد المدن والمطارات والمواني والمحافظات، وعدد النقاط اللي اتُستخدم في رسم حدودها. وتحتها جدول الطبقات اللي في البيانات: كام كائن جغرافي، وكام نقطة، وحجم الملف، ورقم إصدار الطبقة.",
         "This screen shows the headline numbers for Egypt that come out of Natural Earth: area, estimated population, GDP, density, the number of mapped cities, airports, ports and governorates, and how many points are used to draw its border. Below it is a table of the layers in the data: how many features, how many vertices, the file size and each layer's version number."],
  ana: ["زي شنطة خرائط ورقية: كل طبقة شفافة فيها حاجة واحدة (حدود، أنهار، مدن)، ولما تحطهم فوق بعض تطلع الخريطة. الصفحة دي بتعد الشفافات اللي في الشنطة.",
        "Like a folder of transparent map sheets: each sheet carries one thing (borders, rivers, cities), and stacking them makes the map. This screen counts the sheets in the folder."],
  where: ["كل رقم هنا محسوب من ملفات Natural Earth اللي نزلت في 26 ديسمبر 2026 من naciscdn.org، ومخزّنة جوه الملف نفسه. صفحة المصادر فيها أسماء الملفات وإصدار كل واحد.",
          "Every number here is computed from Natural Earth files downloaded on 26 December 2026 from naciscdn.org and stored inside this file. The sources screen lists the file names and each layer's version."],
  why: ["عشان تعرف إيه اللي في البيانات قبل ما تسألها سؤال. كتير من الأسئلة اللي الناس بتسألها للخريطة (كام سكان حي؟ إيه الطريق الأسرع؟) البيانات دي أصلاً مافيهاش إجابتها.",
        "So you know what is in the data before asking it a question. Many things people expect from a map (population of a neighbourhood, the fastest road) are simply not in this dataset."]
 },
 "screen:series": {
  what: ["الصفحة دي بتعرض الطبقة نفسها على المقاييس الثلاثة: 1:110م، 1:50م، 1:10م. بتشوف عدد الكائنات وعدد النقاط وحجم الملف عند كل مقياس، وتقدر تقارن مساحة نفس الدولة محسوبة من كل مقياس.",
         "This screen shows the same layer at the three scales: 1:110m, 1:50m and 1:10m. You see the feature count, the vertex count and the file size at each scale, and you can compare the same country's computed area from each scale."],
  ana: ["زي صورة واحدة بثلاث دقات: الأولى سريعة وباين فيها الخطوط الكبيرة بس، والتانية أوضح، والتالتة فيها كل التفاصيل. المحتوى واحد، والدقة مختلفة.",
        "Like one photo at three resolutions: the first is fast and shows only the big shapes, the second is clearer, the third has every detail. Same subject, different fidelity."],
  where: ["أرقام كل مقياس من ملف الطبقة نفسه: عدد الكائنات من السجلات، وعدد النقاط من هندسة الشكل، وحجم الملف المضغوط زي ما هو منشور على موقع Natural Earth.",
          "Each scale's numbers come from that layer's own file: feature count from the records, vertex count from the geometry, and the compressed file size as published on Natural Earth's site."],
  why: ["عشان تختار المقياس المناسب قبل ما تبني حاجة: ملف 1:10م دقيق لكن تقيل، وملف 1:110م خفيف لكن بيشيل دول صغيرة وبيغلط في المساحات. الصفحة دي بتوريك حجم الفرق.",
        "So you pick the right scale before building anything: the 1:10m file is precise but heavy, the 1:110m file is light but drops small countries and misstates areas. This screen shows how big the difference is."]
 },
 "screen:compare": {
  what: ["نفس المؤشر في ست دول جانب بعض: مصر، والسعودية، والمغرب، والأردن، وتركيا، وجنوب أفريقيا. تقدر تختار المؤشر وتشوف الأعمدة والجدول، وكل رقم مكتوب جنبه سنته.",
         "The same measure for six countries side by side: Egypt, Saudi Arabia, Morocco, Jordan, Türkiye and South Africa. You can pick the measure and see the bars and the table, and every number carries its year."],
  ana: ["زي ما تحط ست عربيات على ميزان واحد وتكتب جنب كل وزن تاريخ الوزن. المقارنة بتنفع بس لو فاهم إن الوزن مش مقاس في نفس اللحظة.",
        "Like putting six cars on one scale and writing the weighing date next to each. The comparison only works if you accept the weights were not taken at the same moment."],
  where: ["المساحة محسوبة من هندسة حدود كل دولة في طبقة 1:10م. السكان والناتج المحلي من خصائص Natural Earth نفسها، وكل واحد بسنتنه (غالباً 2019).",
          "Area is computed from each country's boundary geometry in the 1:10m layer. Population and GDP are Natural Earth's own attributes, each with its year (mostly 2019)."],
  why: ["عشان تشوف موقع مصر الحقيقي بدل ما تقرا رقمها لوحده. الفرق بين مساحة مصر ومساحة تركيا أو السعودية بيغيّر معنى أي رقم لكل كيلومتر.",
        "So you see where Egypt really sits instead of reading its number alone. The gap between Egypt's area and Türkiye's or Saudi Arabia's changes what any per-kilometre number means."]
 },
 "screen:map": {
  what: ["خريطة مرسومة من نفس بيانات الحدود المخزّنة في الملف: حدود الدول، ومصر ملوّنة، والبحيرات والأنهار والمدن والمطارات والمواني كطبقات تقدر تشيلها وتحطها.",
         "A map drawn from the same boundary data stored in the file: country outlines, Egypt highlighted, and lakes, rivers, cities, airports and ports as layers you can switch on and off."],
  ana: ["زي خريطة على حيطة الفصل: الخطوط هي الحدود، والنقط الصغيرة هي المدن. لو شلت طبقة المدن، الخريطة تفضل صح، بس تبقى أقل حكاية.",
        "Like a classroom wall map: the lines are borders and the small dots are cities. Remove the city layer and the map is still correct, just less informative."],
  where: ["حدود الدول من طبقة 1:50م، وحدود مصر من طبقة 1:10م (أدق)، والبحيرات والأنهار من طبقات 1:10م. المدن والمطارات والمواني إحداثياتها من الطبقات المنشورة كما هي.",
          "Country outlines come from the 1:50m layer, Egypt's own outline from the more detailed 1:10m layer, and lakes and rivers from 1:10m. City, airport and port coordinates are the published ones, unchanged."],
  why: ["عشان تشوف بعينك الفرق بين مقياس ومقياس، وتلاقي بسرعة إن الطبقة اللي بتدور عليها فاضية في المنطقة اللي تهمك.",
        "So you can see the difference between scales with your own eyes, and quickly find that a layer you were counting on is empty in the area you care about."]
 },
 "screen:simulate": {
  what: ["القسم ده بيبسّط حدود مصر تدريجيًا (خوارزمية Douglas–Peucker) بمقدار تختاره بالكيلومتر، ويقولك كام نقطة فضلت، وكام النقاط اللي اتشالت، وقد إيه المساحة اتغيرت. وتحته حساب عكسي: لو عايز عدد نقاط معين، إيه مقدار التبسيط اللي يوصلك له.",
         "This section simplifies Egypt's outline step by step (the Douglas–Peucker algorithm) by a distance you choose in kilometres, and reports how many points remain, how many were removed and how much the area changed. Below it a reverse calculation: if you want a given number of points, what tolerance gets you there."],
  ana: ["زي ما ترسم خط ساحل على ورقة صغيرة: مش هتحط كل تعريجة، هتحط اللي باين بس. كل ما الورقة تصغر، كل ما تسيب تعريجات أكتر برّه. الرقم اللي بتختاره هو «قد إيه مسموح للخط يبعد عن الحقيقة».",
        "Like drawing a coastline on a small sheet: you do not put every wiggle, only the visible ones. The smaller the sheet, the more wiggles you drop. The number you choose is how far the line is allowed to stray from the truth."],
  where: ["نقطة البداية هي حدود مصر من طبقة 1:10م (1,934 نقطة). كل رقم بعد كده حساب البرنامج من تبسيط حقيقي، ومش رقم منشور من Natural Earth.",
          "The starting point is Egypt's outline from the 1:10m layer (1,934 points). Every later number is this app's own simplification, not a published Natural Earth figure."],
  why: ["عشان تختار تبسيط بالعقل: التبسيط بيقلل حجم الملف لكنه بيغيّر المساحة والشكل. الصفحة دي بتوريك الثمن قبل ما تدفعه.",
        "So you choose simplification knowingly: it shrinks the file but changes the area and the shape. This screen shows the price before you pay it."]
 },
 "screen:analyses": {
  what: ["الصفحة دي فيها التحليلات المرقّمة: كل واحد بيحسب أرقامه من البيانات المخزّنة، ويكتب المعادلة والافتراض والخلاصة بالكلام العادي.",
         "This screen holds the numbered analyses: each computes its figures from the stored data and writes the formula, the assumption and a plain-language conclusion."],
  ana: ["زي تقرير مساح: قياس، ثم شرح إزاي اتقاس، ثم جملة واحدة معناها إيه. مش جدول أرقام من غير تفسير.",
        "Like a surveyor's note: a measurement, then how it was measured, then one sentence on what it means. Not a table of numbers with no reading."],
  where: ["من نفس اللقطة المخزّنة من Natural Earth. كل تحليل بيسمّي الطبقة والمقياس جوه أرقامه.",
          "From the same stored Natural Earth snapshot. Every analysis names the layer and scale inside its own figures."],
  why: ["عشان تعرف مش بس الرقم، لكن إيه اللي بيقوله وإيه اللي مايقولهوش. التحليل بيقف عند الوصف، ومابيدّعيش سبب.",
        "So you get not just the number but what it does and does not say. The analyses stop at description and do not claim causes."]
 },
 "screen:sources": {
  what: ["الصفحة دي بتقول المصدر بالظبط: مين نشر البيانات، بأي ترخيص، إصدار كل طبقة، إزاي البرنامج نزّلها، وإيه اللي البيانات دي مش بتغطيه.",
         "This screen states the source exactly: who published the data, under which licence, each layer's version, how the app downloaded it, and what the data does not cover."],
  ana: ["زي الملصق على علبة دواء: المادة، الجرعة، والتحذيرات. لو مش عارف المصدر، مش تقدر تعتمد على الرقم.",
        "Like the label on a medicine box: the ingredient, the dose, and the warnings. Without the source, you cannot rely on the number."],
  where: ["فيها اسم كل ملف كما هو على الموقع، ورقم إصداره من ملف VERSION المرفق معه، وحجمه، وتاريخ التنزيل.",
          "It lists each file name as published, its version number from the VERSION file shipped with it, its size, and the download date."],
  why: ["عشان أي حد يقدر يعيد نفس الأرقام بنفسه، ويعرف إيه اللي البرنامج ماعندهوش إجابة عليه.",
        "So anyone can reproduce the same numbers, and know what this app does not answer."]
 },
 "chart:layers": {
  what: ["خط بيوصل عدد النقاط (أو الكائنات) عند كل مقياس من الثلاثة، من 1:110م لـ1:10م.",
         "A line joining the count of points (or features) at each of the three scales, from 1:110m to 1:10m."],
  ana: ["زي ما تقيس كام كلمة في نفس القصة في نسخة مختصرة ونسخة كاملة: المحتوى واحد، والطول بيقول التفصيل.",
        "Like counting the words of the same story in an abridged and a full edition: same content, and the length tells you the detail."],
  where: ["من ملفات الطبقات نفسها، مقياس بمقياس.",
          "From the layer files themselves, scale by scale."],
  why: ["الفرق بين المقاييس مش نسبة ثابتة: بعض الطبقات بتتضاعف عشر مرات وبعضها 50 مرة، وده بيحدد أي مقياس تختار.",
        "The difference between scales is not a fixed ratio: some layers grow tenfold and others fiftyfold, and that decides which scale you pick."]
 },
 "chart:area-scale": {
  what: ["مساحة نفس الدولة محسوبة من حدودها عند كل مقياس من الثلاثة.",
         "The same country's area computed from its boundary at each of the three scales."],
  ana: ["زي ما تقيس طول خط ساحل بمسطرة قصيرة وبمسطرة طويلة: كل مسطرة بتدي رقم مختلف، والفرق هو التفاصيل اللي اتشالت.",
        "Like measuring a coastline with a short ruler and a long one: each gives a different number, and the difference is the detail that was dropped."],
  where: ["محسوبة من هندسة الحدود المخزّنة، بنفس معادلة المساحة الكروية في كل المقاييس.",
          "Computed from the stored boundary geometry with the same spherical area formula at every scale."],
  why: ["عشان تعرف قد إيه تقدر تثق في مساحة محسوبة من خريطة مقياسها صغير، وتشوف الفرق بين 1:110م و1:10م بالكيلومتر المربع.",
        "So you know how far to trust an area computed from a small-scale map, and see the difference between 1:110m and 1:10m in square kilometres."]
 },
 "chart:compare": {
  what: ["أعمدة أفقية: طول العمود هو قيمة المؤشر، وكل عمود مكتوب جنبه الرقم وسنته.",
         "Horizontal bars: the bar length is the value, and each bar is labelled with its number and year."],
  ana: ["زي ما تصفّ ست مساطر جنب بعض على حيطة واحدة، كل واحدة بعلامة عند آخر قياس ليها.",
        "Like six rulers lined up on one wall, each with a mark at its most recent measurement."],
  where: ["Natural Earth، آخر قيمة منشورة لكل دولة، وسنة كل رقم مكتوبة.",
          "Natural Earth, each country's published value, with the year written next to it."],
  why: ["المقارنة البصرية أسرع من جدول، بشرط إنك تفضل شايف سنة كل عمود.",
        "Visual comparison is faster than a table, provided you keep seeing each bar's year."]
 },
 "chart:sim": {
  what: ["الخط الغامق هو حدود مصر الأصلية من 1:10م، والخط الأحمر المتقطع هو نفس الحدود بعد التبسيط بمقدار التبسيط اللي اخترته.",
         "The dark line is Egypt's original 1:10m outline; the dashed red line is the same outline after simplification at the tolerance you chose."],
  ana: ["زي ما تمسك قلم وتعيد رسم خط على ورق أصغر: الشكل العام بيفضل، والتفاصيل الصغيرة بتختفي. كل ما تكبر القلم، كل ما تختفي تفاصيل أكتر.",
        "Like redrawing a line with a thicker pen on smaller paper: the overall shape stays and the small details vanish. The thicker the pen, the more detail disappears."],
  where: ["الاتنين محسوبين جوه البرنامج من نفس النقاط المخزّنة. مفيش أي ملف خارجي.",
          "Both are computed inside the app from the same stored points. No external file is involved."],
  why: ["عشان تشوف بعينك إن التبسيط مش مجرد تقليل حجم: هو تغيير في الشكل، وساعات في المساحة كمان.",
        "So you see with your own eyes that simplification is not just a smaller file: it changes the shape, and sometimes the area."]
 },
 "table:layers": {
  what: ["جدول الطبقات: اسم الملف، المقياس، نوعه (ثقافي أو طبيعي)، عدد الكائنات، عدد النقاط، حجم الملف، ورقم الإصدار.",
         "The layers table: file name, scale, type (cultural or physical), feature count, vertex count, file size and version number."],
  ana: ["زي فاتورة مشتريات: كل صنف بسعره ووزنه. مش كل الأصناف بنفس التقيل، ولا كلها محدّثة في نفس اليوم.",
        "Like a shopping receipt: each item with its price and weight. Not all items weigh the same, and they were not all updated the same day."],
  where: ["من ملفات الطبقات نفسها ومن ملف VERSION المرفق بكل طبقة على موقع Natural Earth.",
          "From the layer files themselves and from the VERSION file shipped with each layer on Natural Earth's site."],
  why: ["عشان تعرف قبل ما تختار: الطبقة اللي محتاجها موجودة بأي مقياس؟ وإصدارها قديم ولا جديد؟ بعض الطبقات هنا إصدارها 4.1.0 وبعضها 5.1.2.",
        "So you know before choosing: at which scale does the layer you need exist, and is its version old or new? Some layers here are version 4.1.0 and some 5.1.2."]
 },
 "table:compare": {
  what: ["لكل دولة: القيمة، السنة، والفرق عن أعلى دولة في نفس المؤشر.",
         "For each country: the value, the year, and the gap to the highest country on the same measure."],
  ana: ["زي ترتيب في مسابقة مع توضيح إن كل متسابق جرى في يوم مختلف.",
        "Like a race ranking that notes each runner ran on a different day."],
  where: ["Natural Earth، وكل رقم بسنتنه.",
          "Natural Earth, and every number with its year."],
  why: ["عشان المقارنة تبقى عادلة وواضحة: مين أعلى، بكم، وسنة كام.",
        "So the comparison is fair and clear: who is higher, by how much, and in which year."]
 },
 "ctl:lang": {
  what: ["زرار بيغيّر لغة العرض بين العربي والإنجليزي، والقائمة اللي جنبه بتحدد اللغة اللي البرنامج يفتح بيها في المرة الجاية.",
         "A button that switches the display language between Arabic and English, and the list beside it sets the language the app opens with next time."],
  ana: ["زي ما تختار لغة القائمة في التلفزيون: التغيير فوري، والاختيار بيفضل محفوظ.",
        "Like choosing the menu language on a TV: the change is instant and the choice is remembered."],
  where: ["إعداد محلي على جهازك، محفوظ في المتصفح، ومش بيتبعت لأي مكان.",
          "A local setting on your device, stored by the browser, not sent anywhere."],
  why: ["عشان تفتح البرنامج باللغة اللي تريحك، وتغيّرها في أي لحظة من غير ما تفقد مكانك.",
        "So you can open the app in the language you prefer and switch at any moment without losing your place."]
 },
 "ctl:layer": {
  what: ["قائمة بتختار منها الطبقة اللي تتفرج على تطورها عبر المقاييس الثلاثة.",
         "A list for choosing which layer to follow across the three scales."],
  ana: ["زي اختيار القناة: كل قناة محتوى مختلف، لكن نفس الشاشة.",
        "Like changing the channel: different content, same screen."],
  where: ["أسماء الطبقات من Natural Earth، مترجمة هنا للعربي.",
          "Layer names come from Natural Earth and are translated here into Arabic."],
  why: ["عشان تتنقل بين الطبقات بسرعة وتشوف أي واحدة فين تفاصيلها بتبدأ تزيد.",
        "So you can move between layers quickly and see where each one's detail starts to grow."]
 },
 "ctl:indicator": {
  what: ["قائمة بتختار منها المؤشر اللي تقارن بيه الدول الست: مساحة، سكان، ناتج، كثافة، مدن، مطارات، مواني، ساحل، محافظات، نقاط الحدود.",
         "A list for choosing the measure to compare the six countries on: area, population, GDP, density, cities, airports, ports, coastline, governorates, boundary points."],
  ana: ["زي ما تختار إيه تحط على المحور: نفس الدول، والسؤال بيتغير.",
        "Like choosing what to put on the axis: same countries, different question."],
  where: ["من اللقطة المخزّنة: بعض المؤشرات خصائص منشورة، وبعضها محسوب من الهندسة.",
          "From the stored snapshot: some measures are published attributes, others are computed from geometry."],
  why: ["عشان ماتقررش من مؤشر واحد. نفس الدولة ممكن تكون كبيرة في المساحة وصغيرة في عدد المطارات.",
        "So you do not decide from one measure. The same country can be large in area and small in airport count."]
 },
 "ctl:toggle": {
  what: ["أزرار بتشغّل أو تقفل طبقة على الخريطة: الحدود، البحيرات، الأنهار، المدن، المطارات، المواني، الأسماء، شبكة الإحداثيات.",
         "Buttons that switch a map layer on or off: borders, lakes, rivers, cities, airports, ports, labels, graticule."],
  ana: ["زي ما تشيل شفافة من فوق الخريطة وتحط غيرها: الشكل الأساسي مايتغيرش.",
        "Like lifting one transparency off the map and laying another: the base map does not change."],
  where: ["كل طبقة من ملفها المنشور، بنفس الإحداثيات.",
          "Each layer from its published file, with unchanged coordinates."],
  why: ["عشان تقلل الزحمة وتركّز على اللي يهمك، وتكتشف بسرعة الطبقة الفاضية في منطقتك.",
        "So you cut the clutter and focus on what matters, and quickly spot a layer that is empty in your area."]
 },
 "ctl:tolerance": {
  what: ["مقدار التبسيط بالكيلومتر: أقصى مسافة مسموح للخط المبسّط يبعد بيها عن الحدود الأصلية.",
         "The simplification tolerance in kilometres: the maximum distance the simplified line may stray from the original boundary."],
  ana: ["زي ما تقول للرسّام «سيب اللي باين من متر بس»: كل تعريجة أصغر من كده تختفي.",
        "Like telling a draughtsman 'keep only what shows from a metre away': every smaller wiggle disappears."],
  where: ["قيمة تختارها أنت، ومفيش قيمة منشورة من Natural Earth. البرنامج بيطبّقها على نقاط الحدود المخزّنة.",
          "A value you choose; Natural Earth publishes no such number. The app applies it to the stored boundary points."],
  why: ["عشان تشوف المقايضة بالظبط: كام نقطة توفّر، ومقابلها قد إيه تغيّر في الشكل والمساحة.",
        "So you see the trade-off exactly: how many points you save, and how much the shape and area change in return."]
 },
 "ctl:scale": {
  what: ["مقياس الخريطة المطبوعة: 1:1,000,000 معناه إن كل سنتيمتر على الورق = 10 كيلومتر على الأرض.",
         "The printed map scale: 1:1,000,000 means one centimetre on paper equals ten kilometres on the ground."],
  ana: ["زي ما تختار حجم الورق قبل ما ترسم: كل ما الورق يصغر، كل ما التفاصيل اللي تنفع تتحط أقل.",
        "Like choosing paper size before drawing: the smaller the sheet, the less detail can usefully fit."],
  where: ["أرقام قياسية معروفة في رسم الخرائط (قاعدة نصف ملّيمتر للتفصيل البصري)، مش أرقام من Natural Earth.",
          "Standard cartographic numbers (the half-millimetre rule for visible detail), not Natural Earth figures."],
  why: ["عشان تعرف قبل ما تطبع: عند مقياس معين، عدد النقاط اللي في الملف أكتر من اللي العين تشوفه، والزيادة دي حجم ملف على الفاضي.",
        "So you know before printing: at a given scale the file holds more points than the eye can see, and that surplus is wasted file size."]
 },
 "method:source": {
  what: ["المصدر هو Natural Earth: بيانات خرائط متجهة ونقطية مجانية، بثلاث مقاييس، ينشرها Tom Patterson وNathaniel Vaughn Kelso ومتطوعون.",
         "The source is Natural Earth: free vector and raster map data at three scales, published by Tom Patterson, Nathaniel Vaughn Kelso and contributors."],
  ana: ["زي ما تاخد الماء من الحنفية الرئيسية بدل ما تشتريه في زجاجات: نفس الماء، وأقرب للمصدر.",
        "Like taking water from the mains instead of buying bottles: same water, closer to the source."],
  where: ["الرابط الكامل لكل ملف مكتوب في صفحة المصادر، وتاريخ التنزيل محفوظ داخل الملف.",
          "The full link for every file is on the sources screen, and the download date is stored inside the file."],
  why: ["عشان أي حد يعيد نفس الأرقام بنفسه في أي وقت.",
        "So anyone can reproduce the same numbers at any time."]
 },
 "method:limits": {
  what: ["حدود الاستخدام: Natural Earth خريطة عامة مش سجل رسمي. حدود الدول فيها تقريبية، وأرقام السكان والناتج تقديرات بسنة واحدة قديمة، وفيه طبقات ناقصة في مناطق كاملة.",
         "The limits: Natural Earth is a general-purpose map, not an official register. Country boundaries are approximate, the population and GDP figures are estimates for a single old year, and some layers are missing for whole regions."],
  ana: ["زي خريطة الطريق: بتوصلك، لكنها مش صورة فضائية لكل حجر.",
        "Like a road map: it gets you there, but it is not a satellite photo of every stone."],
  where: ["كل طبقة مكتوب جنبها إصدارها وعدد كائناتها، وتقدر تنزّل الملف الأصلي من الموقع وتقارن.",
          "Each layer is listed with its version and feature count, and you can download the original file and compare."],
  why: ["عشان ماتبنيش قرار رسمي على خريطة عامة، وتعرف الفرق بين «حدود تقريبية للعرض» و«حدود رسمية».",
        "So you do not build an official decision on a general map, and you know the difference between a boundary drawn for display and an official one."]
 },
 "method:formula": {
  what: ["كل معادلة مستخدمة مكتوبة نصاً تحت التحليل اللي بيستخدمها، بنفس الرموز.",
         "Every formula used is written out under the analysis that uses it, with the same symbols."],
  ana: ["زي وصفة طبخ مكتوبة: تقدر تعيدها بنفسك وتشوف النتيجة.",
        "Like a written recipe: you can repeat it yourself and see the result."],
  where: ["المعادلات مكتوبة في البرنامج، وبتشتغل على الأرقام المخزّنة فقط.",
          "The formulas live in the app and operate only on the stored numbers."],
  why: ["عشان ماتكونش مضطر تثق في رقم من غير ما تعرف إزاي اتولد.",
        "So you never have to trust a number without knowing how it was produced."]
 }
};

/* per-layer explanations, filled in Part 3 */
var INDEX = {};

/* ============================================================================
   Part 3: what each layer is, in plain words
   ========================================================================== */
INDEX.ne_10m_admin_0_countries = {
 what: ["طبقة حدود الدول: كل كائن فيها دولة أو منطقة، ولها اسم ومساحة محسوبة من شكلها، وخصائص منشورة: عدد السكان التقديري وسنته، والناتج المحلي التقديري وسنته، ومجموعة الدخل، والتصنيف الاقتصادي، والقارة والإقليم.",
        "The country-boundary layer: each feature is a country or territory, with a name, an area computed from its shape, and published attributes: estimated population with its year, estimated GDP with its year, income group, economic class, continent and region."],
 ana: ["زي لوحة رسم عليها حدود كل بلد بخط واحد، ومكتوب جوه كل بلد بطاقة صغيرة فيها السكان والناتج. الحدود للعرض، والبطاقة تقدير قديم.",
       "Like a wall chart with one line per country and a small card inside each one carrying population and GDP. The lines are for display, and the card is an old estimate."],
 where: ["Natural Earth، ملف <code>ne_10m_admin_0_countries</code> إصدار 5.1.1. السكان سنة 2019 لغالبية الدول، والناتج سنة 2019 كمان، لكن فيه دول بسنة أقدم — وده مكتوب مع كل رقم في البرنامج.",
         "Natural Earth, file <code>ne_10m_admin_0_countries</code> version 5.1.1. Population is 2019 for most countries and GDP is 2019 as well, but some countries carry an older year, and every figure in the app states its own year."],
 why: ["دي الطبقة اللي كل حاجة تانية بتتقاس عليها: المساحة، الكثافة، والترتيب. ولو ماخدتش بالك من سنة الرقم، ممكن تقارن 2019 بـ2009 من غير ما تعرف.",
       "This is the layer everything else is measured against: area, density and rank. Miss the year on a number and you could be comparing 2019 with 2009 without knowing it."]
};
INDEX.ne_50m_admin_0_countries = {
 what: ["نفس طبقة حدود الدول لكن بمقياس 1:50م: عدد كائنات أقل (242 مقابل 258)، ونقاط أقل، وحدود أقل تفصيلاً.",
        "The same country layer at 1:50m: fewer features (242 against 258), fewer points and less detailed boundaries."],
 ana: ["زي نسخة وسط من نفس الكتاب: نفس الفصول تقريباً، وصفحات أقل.",
       "Like a mid-size edition of the same book: roughly the same chapters, fewer pages."],
 where: ["Natural Earth، ملف <code>ne_50m_admin_0_countries</code> إصدار 5.1.1.",
         "Natural Earth, file <code>ne_50m_admin_0_countries</code> version 5.1.1."],
 why: ["المقياس ده هو اللي البرنامج بيرسم بيه خريطة المنطقة: تفصيل كافي للعين، وحجم معقول للملف.",
       "This is the scale the app draws the region map with: enough detail for the eye, a reasonable file size."]
};
INDEX.ne_110m_admin_0_countries = {
 what: ["نفس الطبقة بمقياس 1:110م، أخف نسخة: 177 كائن فقط، لأن الدول الصغيرة جداً مش مرسومة هنا أصلاً.",
        "The same layer at 1:110m, the lightest edition: only 177 features, because very small countries are not drawn at all."],
 ana: ["زي خريطة العالم اللي على حيطة الفصل: بلاد كتير، لكن الدول الصغيرة مش باينة خالص.",
       "Like the world map on a classroom wall: many countries, but the small ones are simply not visible."],
 where: ["Natural Earth، ملف <code>ne_110m_admin_0_countries</code> إصدار 5.1.1.",
         "Natural Earth, file <code>ne_110m_admin_0_countries</code> version 5.1.1."],
 why: ["المقياس ده هو اللي بتظهر فيه أكبر أخطاء المساحة، وفيه 81 كائن من طبقة 1:10م مش موجود خالص.",
       "This is the scale where the largest area errors show up, and where 81 features of the 1:10m layer are missing entirely."]
};
INDEX.ne_10m_populated_places = {
 what: ["نقاط المدن والمستوطنات: كل نقطة مدينة أو بلدة، ولها عدد سكان تقديري (POP_MAX) وإحداثيات واسم المحافظة التابعة لها.",
        "City and settlement points: each point is a city or town with an estimated population (POP_MAX), coordinates and the name of its province."],
 ana: ["زي دبابيس على خريطة: كل دبوس مدينة، ومكتوب على الدبوس عدد سكانها التقريبي، مش عدد سكان المنطقة اللي حواليها.",
       "Like pins on a map: each pin is a city with its approximate population written on it, not the population of the land around it."],
 where: ["Natural Earth، ملف <code>ne_10m_populated_places</code> إصدار 5.1.2. الرقم تقدير تجميعي، ومجموع المدن مش عدد سكان البلد.",
         "Natural Earth, file <code>ne_10m_populated_places</code> version 5.1.2. The figure is an agglomeration estimate, and the sum of cities is not the country's population."],
 why: ["دي الطريقة الوحيدة في البيانات دي تشوف بيها توزيع السكان جوّه البلد. لكنها نقاط مختارة، مش كل القرى.",
       "It is the only way in this dataset to see how population is spread inside a country. But these are selected points, not every village."]
};
INDEX.ne_10m_airports = {
 what: ["نقاط المطارات: كل نقطة مطار، ولها نوع (major أو mid أو عسكري) وكود IATA لو موجود.",
        "Airport points: each point is an airport with a type (major, mid, military) and an IATA code where one exists."],
 ana: ["زي ما تحط علامة على كل مطار في الأطلس: العلامة بتقول فين المطار، ومش بتقول كام رحلة بيمر منها.",
       "Like marking every airport in an atlas: the mark says where it is, not how many flights use it."],
 where: ["Natural Earth، ملف <code>ne_10m_airports</code> إصدار 5.0.0. الطبقة مختارة، مش كل المطارات.",
         "Natural Earth, file <code>ne_10m_airports</code> version 5.0.0. The layer is selective, not every airport."],
 why: ["عدد المطارات في الطبقة بيقول حاجة عن كثافة النقل الجوي، بس مش عن حجمه. مطار واحد كبير ممكن يبقى أكبر من عشرة صغيرة.",
       "The count says something about air-transport density, not its volume. One large airport can outweigh ten small ones."]
};
INDEX.ne_10m_ports = {
 what: ["نقاط المواني: كل نقطة ميناء، بالاسم والإحداثيات.",
        "Port points: each point is a port, with a name and coordinates."],
 ana: ["زي علامة على كل ميناء في خريطة ملاحية: بتحط الميناء في مكانه، مش بتقول حمولته.",
       "Like a mark on every port on a nautical chart: it places the port, it does not give its tonnage."],
 where: ["Natural Earth، ملف <code>ne_10m_ports</code> إصدار 5.0.0. الطبقة مختارة، وفيها نقطة باسم الإسكندرية على بعد حوالي 25 كم شرق المدينة نفسها.",
         "Natural Earth, file <code>ne_10m_ports</code> version 5.0.0. The layer is selective, and it carries a point named Alexandria about 25 km east of the city itself."],
 why: ["عشان تعرف إن «عدد المواني» هنا عدد نقاط في طبقة، مش عدد مواني البلد الحقيقي.",
       "So you know that 'number of ports' here is a count of points in a layer, not the real number of a country's ports."]
};
INDEX.ne_10m_lakes = {
 what: ["أشكال البحيرات: كل كائن بحيرة، ومساحته محسوبة من شكله.",
        "Lake polygons: each feature is a lake, and its area is computed from its shape."],
 ana: ["زي ما تلون البرك على خريطة: اللون بيقول فين البحيرة وقد إيه حجمها على الورق.",
       "Like colouring the ponds on a map: the colour says where the lake is and how big it looks on paper."],
 where: ["Natural Earth، ملف <code>ne_10m_lakes</code> إصدار 5.0.0. المساحة محسوبة هنا من الشكل، ومش خاصية منشورة.",
         "Natural Earth, file <code>ne_10m_lakes</code> version 5.0.0. The area is computed here from the shape; it is not a published attribute."],
 why: ["بحيرة ناصر في الطبقة دي مساحتها الكلية (مصر والسودان مع بعض). لو نسبت الرقم كله لمصر تبقى غلطة.",
       "Lake Nasser's polygon here covers the whole lake (Egypt and Sudan together). Attributing the whole number to Egypt would be a mistake."]
};
INDEX.ne_10m_rivers_lake_centerlines = {
 what: ["خطوط الأنهار: مسار النهر كخط، وبعض الخطوط بتمر جوه البحيرات (Lake Centerline).",
        "River lines: the course of a river as a line, and some of those lines run through lakes (Lake Centerline)."],
 ana: ["زي ما ترسم النهر بقلم على الخريطة: الخط بيقول المسار، ومش بيقول عرض النهر ولا كمية المياه.",
       "Like drawing a river with a pen on a map: the line gives the course, not the width or the flow."],
 where: ["Natural Earth، ملف <code>ne_10m_rivers_lake_centerlines</code> إصدار 5.0.0.",
         "Natural Earth, file <code>ne_10m_rivers_lake_centerlines</code> version 5.0.0."],
 why: ["طول النهر جوه بلد محسوب من الخط ده، والخط بيمر جوه بحيرة ناصر كمان — فلو حسبت الخط النهري بس، هتخسر حوالي 300 كم.",
       "A river's length inside a country is computed from these lines, and the line runs through Lake Nasser too, so counting only the river line would lose about 300 km."]
};
INDEX.ne_10m_admin_1_states_provinces = {
 what: ["المحافظات والأقاليم: كل كائن محافظة أو ولاية، ومساحته محسوبة من شكله.",
        "Provinces and states: each feature is a governorate or state, with its area computed from its shape."],
 ana: ["زي ما تقسم البلد على خريطة لمحافظات: القسمة للعرض، ومش بالضرورة مطابقة للقسمة الرسمية.",
       "Like dividing a country into provinces on a map: the division is for display and does not necessarily match the official one."],
 where: ["Natural Earth، ملف <code>ne_10m_admin_1_states_provinces</code> إصدار 5.1.1. خاصية <code>area_sqkm</code> المنشورة فاضية (صفر) لمحافظات مصر، فالمساحات هنا محسوبة من الشكل.",
         "Natural Earth, file <code>ne_10m_admin_1_states_provinces</code> version 5.1.1. The published <code>area_sqkm</code> attribute is empty (zero) for Egypt's governorates, so the areas here are computed from the shapes."],
 why: ["عشان تعرف إن القسمة الإدارية في الطبقة دي تقريبية: محافظة الأقصر مرسومة هنا مربع صغير مساحته 12 كم²، وده مستحيل يكون محافظة.",
       "So you know the administrative division here is approximate: Luxor governorate is drawn as a small 12 km² square, which cannot be a governorate."]
};
INDEX.ne_10m_urban_areas = {
 what: ["أشكال المناطق الحضرية: كل كائن مساحة مبنية متصلة، ومساحته منشورة في خاصية <code>area_sqkm</code> ومحسوبة هنا من الشكل.",
        "Urban-area polygons: each feature is a continuous built-up area, with an area published in <code>area_sqkm</code> and recomputed here from the shape."],
 ana: ["زي ما تلون المناطق اللي فيها مباني على خريطة: اللون بيقول فين العمران، ومش بيقول كام واحد ساكن فيه.",
       "Like colouring the built-up patches on a map: the colour shows where building is, not how many people live there."],
 where: ["Natural Earth، ملف <code>ne_10m_urban_areas</code> إصدار 4.1.0 (أقدم إصدار في المجموعة).",
         "Natural Earth, file <code>ne_10m_urban_areas</code> version 4.1.0 (the oldest version in this set)."],
 why: ["عشان تفرّق بين «مساحة عمرانية» و«سكان»: الاتنين مش نفس الحاجة، والطبقة دي مافيهاش سكان خالص.",
       "So you separate 'built-up area' from 'population': they are not the same thing, and this layer carries no population at all."]
};
INDEX.ne_10m_roads = {
 what: ["خطوط الطرق: الطرق الرئيسية كخطوط، وبها طول منشور لكل قطعة في خاصية <code>length_km</code>.",
        "Road lines: main roads as lines, with a published length per piece in <code>length_km</code>."],
 ana: ["زي ما ترسم الطرق السريعة بقلم على خريطة: الخط بيقول المسار، ومش بيقول حالة الطريق ولا سرعته.",
       "Like drawing highways with a pen on a map: the line gives the route, not the road's condition or speed."],
 where: ["Natural Earth، ملف <code>ne_10m_roads</code> إصدار 5.0.0. خاصية الدولة فاضية في 47,262 من 56,600 كائن، فمش ممكن تجميع الطرق بالدولة من غير هندسة.",
         "Natural Earth, file <code>ne_10m_roads</code> version 5.0.0. The country attribute is empty in 47,262 of 56,600 features, so roads cannot be totalled by country without using geometry."],
 why: ["عشان تعرف إن «الطرق» في الطبقة دي مش شبكة كاملة: هي الطرق الرئيسية المختارة، وعددها في مصر أقل بكتير من الواقع.",
       "So you know 'roads' here is not a complete network: it is a selection of main roads, and Egypt's count is far below reality."]
};
INDEX.ne_10m_coastline = {
 what: ["خط الساحل: الخط اللي بيفصل اليابسة عن البحر، مقسّم لقطع.",
        "The coastline: the line separating land from sea, split into pieces."],
 ana: ["زي ما تلف على حدود البلد بقلم: كل ما القلم يبقى أدق، كل ما الخط يطول، لأن التعريجات الصغيرة بتتحسب.",
       "Like tracing a country's edge with a pen: the finer the pen, the longer the line, because small wiggles get counted."],
 where: ["Natural Earth، ملف <code>ne_10m_coastline</code> إصدار 5.0.0-pre9 (إصدار تجريبي).",
         "Natural Earth, file <code>ne_10m_coastline</code> version 5.0.0-pre9 (a pre-release)."],
 why: ["طول الساحل مش رقم ثابت: هو نتيجة قياس، وبيتغير مع مقياس الخريطة. البرنامج بيقول إزاي قاسه.",
       "Coastline length is not a fixed number: it is a measurement that changes with map scale. The app states how it measured it."]
};
INDEX.ne_10m_geography_regions_polys = {
 what: ["أشكال الأقاليم الجغرافية: صحاري وسلاسل جبال ومناطق طبيعية مسماة، كأشكال مش كخطوط.",
        "Geography-region polygons: named deserts, mountain ranges and natural regions, as shapes rather than lines."],
 ana: ["زي ما تحط إطار حوالين الصحرا على الخريطة وتكتب اسمها جواه.",
       "Like drawing a frame around a desert on the map and writing its name inside."],
 where: ["Natural Earth، ملف <code>ne_10m_geography_regions_polys</code> إصدار 5.0.0.",
         "Natural Earth, file <code>ne_10m_geography_regions_polys</code> version 5.0.0."],
 why: ["عشان تعرف إن الطبقة دي أسماء مناطق مش حدود إدارية، ومش كل صحرا في العالم مرسومة فيها.",
       "So you know these are named natural regions, not administrative boundaries, and not every desert in the world is drawn."]
};

/* ============================================================================
   Charts (inline SVG, no libraries)
   ========================================================================== */
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
function svgLineCat(series, xs, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 300, ml = 64, mr = 18, mt = 16, mb = 40;
  var all = [];
  series.forEach(function (s) { s.pts.forEach(function (p) { if (p[1] !== null) all.push(p[1]); }); });
  if (!all.length) return '<div class="note">' + t("لا توجد بيانات للرسم.", "No data to plot.") + "</div>";
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  if (lo === hi) { lo = lo * 0.9; hi = hi * 1.1 || 1; }
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  function X(i) { return ml + (i / Math.max(1, xs.length - 1)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + fmt(v, Math.abs(v) < 10 ? 2 : 0) + "</text>";
  });
  xs.forEach(function (x, i) {
    s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - mb + 20) + '" text-anchor="middle" font-size="11.5" fill="#5a6a76">' + esc(x) + "</text>";
  });
  series.forEach(function (L) {
    var d = "", open = false;
    L.pts.forEach(function (p, i) {
      if (p[1] === null) { open = false; return; }
      d += (open ? "L" : "M") + X(i).toFixed(1) + " " + Y(p[1]).toFixed(1) + " ";
      open = true;
    });
    s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    L.pts.forEach(function (p, i) {
      if (p[1] === null) return;
      s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="3" fill="' + L.color + '">' +
        "<title>" + esc(L.label + " · " + xs[i] + ": " + fmt(p[1], 2)) + "</title></circle>";
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(series) {
  var h = '<div class="legend">';
  series.forEach(function (L) {
    h += '<span><i style="background:' + L.color + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
var COLORS = ["#0d6b62", "#1f4e79", "#a9551a", "#6b4c9a", "#2b7a3d", "#8c2f39"];
function isoColor(iso) { var i = FOCUS.indexOf(iso); return COLORS[i < 0 ? 0 : i % COLORS.length]; }
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 0 : opts.dec;
  var W = 940, rowH = 34, ml = opts.ml || 190, mr = 118, mt = 8, mb = 26;
  var H = mt + items.length * rowH + mb;
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var span = hi || 1;
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 8, w = Math.max(1, (it.v / span) * (W - ml - mr));
    s += '<text x="' + (ml - 10) + '" y="' + (y + 15) + '" text-anchor="end" font-size="12" fill="#0f1d26">' + esc(it.label) + "</text>";
    s += '<rect x="' + ml + '" y="' + y + '" width="' + w.toFixed(1) + '" height="20" rx="3" fill="' + it.color + '"><title>' +
      esc(it.label + " · " + (it.year || "") + ": " + fmt(it.v, dec)) + "</title></rect>";
    s += '<text x="' + (ml + w + 8).toFixed(1) + '" y="' + (y + 15) + '" font-size="12" fill="#2f404b">' + fmt(it.v, dec) +
      (it.year ? ' <tspan fill="#5a6a76" font-size="10.5">' + esc(String(it.year)) + "</tspan>" : "") + "</text>";
  });
  s += '<line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function svgScatter(pts, opts) {
  opts = opts || {};
  var W = 940, H = 320, ml = 64, mr = 20, mt = 16, mb = 40;
  var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  if (x1 === x0) x1 = x0 + 1;
  if (y1 === y0) y1 = y0 + 1;
  function X(v) { return ml + ((v - x0) / (x1 - x0)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - y0) / (y1 - y0)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  niceTicks(y0, y1, 5).forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + fmt(v, 1) + "</text>";
  });
  niceTicks(x0, x1, 5).forEach(function (v) {
    s += '<text x="' + X(v).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + fmt(v, 0) + "</text>";
  });
  pts.forEach(function (p) {
    s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (p[3] || 3) + '" fill="' + (p[4] || "#0d6b62") + '" opacity=".8"><title>' +
      esc(p[2] || "") + "</title></circle>";
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function explainHtml(e) {
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(e.where[0], e.where[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function ex(key) { return explainHtml(EX[key]); }
function layEx(code) { return explainHtml(INDEX[code]); }

/* ============================================================================
   Part 4: shell — tabs, header, language, routing
   ========================================================================== */
var TABS = [
 { id: "overview", ar: "نظرة عامة", en: "Overview" },
 { id: "series", ar: "الطبقات والمقاييس", en: "Layers & scales" },
 { id: "compare", ar: "مقارنة الدول", en: "Country comparison" },
 { id: "map", ar: "الخريطة", en: "Map" },
 { id: "simulate", ar: "المحاكاة", en: "Simulations" },
 { id: "analyses", ar: "التحليلات", en: "Analyses" },
 { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var FAMILIES = [
 { id: "countries", ar: "حدود الدول", en: "Admin 0 countries", codes: ["ne_110m_admin_0_countries", "ne_50m_admin_0_countries", "ne_10m_admin_0_countries"] },
 { id: "land", ar: "اليابسة", en: "Land", codes: ["ne_110m_land", "ne_50m_land", "ne_10m_land"] },
 { id: "lakes", ar: "البحيرات", en: "Lakes", codes: ["ne_110m_lakes", "ne_50m_lakes", "ne_10m_lakes"] },
 { id: "rivers", ar: "الأنهار", en: "Rivers", codes: ["ne_110m_rivers_lake_centerlines", "ne_50m_rivers_lake_centerlines", "ne_10m_rivers_lake_centerlines"] },
 { id: "coast", ar: "خط الساحل", en: "Coastline", codes: ["ne_110m_coastline", "ne_50m_coastline", "ne_10m_coastline"] }
];
var CMP = [
 { id: "area", ar: "المساحة", en: "Area", unit_ar: "كم²", unit_en: "km²", dec: 0, year: null },
 { id: "pop", ar: "عدد السكان التقديري", en: "Estimated population", unit_ar: "نسمة", unit_en: "people", dec: 0, year: "py" },
 { id: "gdp", ar: "الناتج المحلي التقديري", en: "Estimated GDP", unit_ar: "مليون دولار", unit_en: "US$ m", dec: 0, year: "gy" },
 { id: "gdppc", ar: "الناتج للفرد (محسوب)", en: "GDP per person (computed)", unit_ar: "دولار", unit_en: "US$", dec: 0, year: null },
 { id: "dens", ar: "الكثافة (محسوبة)", en: "Density (computed)", unit_ar: "نسمة/كم²", unit_en: "people/km²", dec: 1, year: null },
 { id: "places", ar: "عدد المدن في الطبقة", en: "Mapped places", unit_ar: "مدينة", unit_en: "places", dec: 0, year: null },
 { id: "airports", ar: "المطارات", en: "Airports", unit_ar: "مطار", unit_en: "airports", dec: 0, year: null },
 { id: "ports", ar: "المواني", en: "Ports", unit_ar: "ميناء", unit_en: "ports", dec: 0, year: null },
 { id: "coast", ar: "طول الساحل (محسوب)", en: "Coastline (computed)", unit_ar: "كم", unit_en: "km", dec: 0, year: null },
 { id: "gov", ar: "المحافظات في الطبقة", en: "Provinces in layer", unit_ar: "محافظة", unit_en: "provinces", dec: 0, year: null },
 { id: "verts", ar: "نقاط الحدود في 1:10م", en: "Boundary points at 1:10m", unit_ar: "نقطة", unit_en: "points", dec: 0, year: null }
];
var state = {
 screen: "overview",
 fam: "countries",
 cmp: "area",
 map: { fill: true, lakes: true, rivers: true, cities: true, airports: true, ports: true, labels: true, grat: true },
 sim: { tol: 5, scale: 1000000, target: null, paper: 20, airRatio: 0.5, airCount: 20, err: 1 },
 anaQ: ""
};
function setHash() {
  var h = "#" + state.screen;
  if (state.screen === "series") h += "/" + state.fam;
  if (state.screen === "compare") h += "/" + state.cmp;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var p = h.split("/");
  if (p[0] === "a" && p[1]) { state.screen = "analyses"; state.jump = Number(p[1]); return; }
  for (var i = 0; i < TABS.length; i++) if (TABS[i].id === p[0]) state.screen = p[0];
  if (p[1]) {
    if (state.screen === "series") state.fam = p[1];
    if (state.screen === "compare") state.cmp = p[1];
  }
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("بيانات الخرائط الطبيعية — Natural Earth", "Natural Earth map data");
  var ti = el("appTitle"); if (ti) ti.textContent = t("بيانات الخرائط الطبيعية", "Natural Earth map data");
  var sub = el("appSub");
  if (sub) sub.textContent = t("Natural Earth · حدود وطبقات بثلاثة مقاييس · لقطة " + META.retrieved,
    "Natural Earth · boundaries and layers at three scales · snapshot " + META.retrieved);
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) { LANG = l === "en" ? "en" : "ar"; lsSet("ne.lang", LANG); render(); }
function setDefLang(l) { DEFLANG = l === "en" ? "en" : "ar"; lsSet("ne.deflang", DEFLANG); setLang(DEFLANG); }
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: Natural Earth (naturalearthdata.com) — بيانات في الملكية العامة، والاستخدام التجاري مسموح. اللقطة: " + META.retrieved +
    ". البرنامج يعمل بالكامل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم فيه يحمل اسم طبقته ومقياسه.",
    "Source: Natural Earth (naturalearthdata.com) — public-domain data; commercial use allowed. Snapshot: " + META.retrieved +
    ". The app runs fully offline from data stored inside it, and every figure names its layer and scale.") + "</div>";
}

/* ============================================================================
   Part 5: screens — overview, series, compare
   ========================================================================== */
function kpi(label, value, unit, note, exKey) {
  return '<div class="card kpi"><div class="n">' + label + '</div><div class="v">' + value +
    (unit ? '<span class="u">' + unit + "</span>" : "") + "</div>" +
    (note ? '<div class="prov">' + note + "</div>" : "") +
    (exKey ? ex(exKey) : "") + "</div>";
}
function overviewFacts() {
  var eg = C.EGY;
  var rA = rankBy(function (c) { return c.a10; }, "EGY");
  var rP = rankBy(function (c) { return c.pop; }, "EGY");
  var af = C10.filter(function (c) { return c.cont === "Africa"; });
  var items = [];
  items.push(t(
    "مساحة مصر محسوبة من حدودها في طبقة 1:10م " + fmt(eg.a10) + " كم²، وهي المرتبة " + rA.me.rank + " من " + rA.total +
      " كائناً في الطبقة. أعلى مساحة " + cname(rA.top.iso) + " بـ" + fmt(rA.top.v) + " كم².",
    "Egypt's area computed from its 1:10m boundary is " + fmt(eg.a10) + " km², rank " + rA.me.rank + " of " + rA.total +
      " features in the layer. The largest is " + cname(rA.top.iso) + " at " + fmt(rA.top.v) + " km²."));
  items.push(t(
    "عدد السكان التقديري " + big(eg.pop) + " (" + eg.py + ")، والمرتبة " + rP.me.rank + " من " + rP.total +
      ". الكثافة المحسوبة " + fmt(dens(eg), 1) + " نسمة/كم².",
    "Estimated population " + big(eg.pop) + " (" + eg.py + "), rank " + rP.me.rank + " of " + rP.total +
      ". Computed density " + fmt(dens(eg), 1) + " people/km²."));
  items.push(t(
    "حدود مصر عند 1:110م مرسومة بـ" + eg.v110 + " نقطة فقط، وعند 1:10م بـ" + fmt(eg.v10) +
      " نقطة. المساحة المحسوبة من النسخة الخفيفة " + fmt(eg.a110) + " كم²، أي فرق " + sgn(eg.a110 - eg.a10) + " كم².",
    "Egypt's 1:110m boundary uses only " + eg.v110 + " points; the 1:10m one uses " + fmt(eg.v10) +
      ". The area computed from the light version is " + fmt(eg.a110) + " km², a difference of " + sgn(eg.a110 - eg.a10) + " km²."));
  items.push(t(
    "الطبقة فيها " + fmt(PL.by.EGY.n) + " مدينة مصرية، أكبرهم " + PL.by.EGY.big + " بـ" + big(PL.by.EGY.bigp) +
      " نسمة، و" + fmt(AP.by.EGY) + " مطاراً و" + fmt(PT.by.EGY) + " ميناءً و" + fmt(A1.by.EGY) + " محافظة. ومصر " +
      (af.length ? "بتشكل " + pct((eg.a10 / sum(function (c) { return c.a10; }, af)) * 100, 2) + " من مساحة أفريقيا في الطبقة" : "") + ".",
    "The layer holds " + fmt(PL.by.EGY.n) + " Egyptian cities, the largest being " + PL.by.EGY.big + " at " + big(PL.by.EGY.bigp) +
      ", plus " + fmt(AP.by.EGY) + " airports, " + fmt(PT.by.EGY) + " ports and " + fmt(A1.by.EGY) + " governorates. Egypt covers " +
      pct((eg.a10 / sum(function (c) { return c.a10; }, af)) * 100, 2) + " of Africa's area in the layer."));
  var h = '<div class="card"><h3>' + t("أربع جمل محسوبة من الأرقام", "Four sentences computed from the numbers") + "</h3><ul class=\"plain\">";
  items.forEach(function (s) { h += "<li>" + s + "</li>"; });
  return h + "</ul>" + cap(t("كل جملة محسوبة من اللقطة المخزّنة وقت العرض، ومكتوب جوه الجملة اسم الطبقة أو سنة الرقم.",
    "Every sentence is computed from the stored snapshot at render time, and names the layer or the year inside the sentence.")) + "</div>";
}
function viewOverview() {
  var eg = C.EGY;
  var h = "<h2>" + t("نظرة عامة", "Overview") + "</h2>" +
    '<p class="lede">' + t("أهم أرقام مصر من بيانات Natural Earth، وجدول كل طبقة في البيانات: كام كائن، وكام نقطة، وحجمها، وإصدارها.",
      "Egypt's headline numbers from Natural Earth, and a table of every layer: feature count, vertex count, size and version.") + "</p>" + ex("screen:overview");
  h += '<div class="grid g4">' +
    kpi(t("المساحة (محسوبة)", "Area (computed)"), fmt(eg.a10), t("كم²", "km²"), nd("ne_10m_admin_0_countries") + " · v" + layerOf("ne_10m_admin_0_countries").ver, "chart:area-scale") +
    kpi(t("عدد السكان التقديري", "Estimated population"), fmt(eg.pop), t("نسمة", "people"), "POP_EST · " + eg.py + " · Natural Earth", null) +
    kpi(t("الناتج المحلي التقديري", "Estimated GDP"), fmt(eg.gdp), t("مليون دولار", "US$ m"), "GDP_MD · " + eg.gy + " · Natural Earth", null) +
    kpi(t("الكثافة (محسوبة)", "Density (computed)"), fmt(dens(eg), 1), t("نسمة/كم²", "people/km²"), t("السكان ÷ المساحة", "population ÷ area"), null) +
    kpi(t("نقاط حدود مصر 1:10م", "Egypt boundary points, 1:10m"), fmt(eg.v10), t("نقطة", "points"), t("مقابل ", "against ") + eg.v110 + t(" عند 1:110م", " at 1:110m"), "chart:area-scale") +
    kpi(t("المدن في الطبقة", "Mapped places"), fmt(PL.by.EGY.n), t("مدينة", "places"), "ne_10m_populated_places · v" + layerOf("ne_10m_populated_places").ver, "table:layers") +
    kpi(t("المطارات", "Airports"), fmt(AP.by.EGY), "", t("منها ", "of which ") + fmt(AP.major.EGY) + t(" رئيسي", " major"), null) +
    kpi(t("المواني", "Ports"), fmt(PT.by.EGY), "", t("نقاط في الطبقة", "points in the layer"), null) +
    "</div>";
  h += overviewFacts();
  h += '<div class="card"><h3>' + t("الطبقات في البيانات", "The layers in the data") + "</h3>" +
    cap(t("عدد الكائنات والنقاط وحجم الملف من ملفات الطبقات نفسها، ورقم الإصدار من ملف VERSION المرفق بكل طبقة. الطبقات اللي مش موجودة بمقياس معين سايبها فاضية بدل ما أخمّنها.",
      "Feature count, vertex count and file size come from the layer files themselves, and the version from the VERSION file shipped with each layer. Layers that do not exist at a scale are left blank rather than guessed.")) +
    tbl([t("الطبقة", "Layer"), t("النوع", "Type"), t("المقياس", "Scale"), t("كائنات", "Features"), t("نقاط", "Vertices"), t("الحجم", "Size"), t("الإصدار", "Version")],
      META.layers.map(function (L) {
        return [{ html: '<bdi>' + esc(L.c) + "</bdi>" }, t(L.cat === "cultural" ? "ثقافي" : "طبيعي", L.cat), L.s, fmt(L.f), fmt(L.v), kb(L.b), "v" + L.ver];
      })) + ex("table:layers") + "</div>";
  h += '<div class="card"><h3>' + t("بطاقة مصر كما تسجلها الطبقة", "Egypt's record as the layer holds it") + "</h3>" +
    tbl([t("الخاصية", "Attribute"), t("القيمة", "Value")],
      [[t("الاسم الإنجليزي", "English name"), esc(eg.en)], [t("الاسم العربي", "Arabic name"), esc(eg.ar)],
       [t("القارة", "Continent"), esc(eg.cont)], [t("الإقليم الفرعي", "Subregion"), esc(eg.sub)],
       [t("إقليم البنك الدولي", "World Bank region"), esc(eg.reg)], [t("مجموعة الدخل", "Income group"), esc(eg.inc)],
       [t("التصنيف الاقتصادي", "Economic class"), esc(eg.econ)], [t("النوع", "Type"), esc(eg.typ)],
       [t("نقطة التسمية", "Label point"), esc(eg.lon + ", " + eg.lat)],
       [t("أقصى شمال / جنوب", "Northernmost / southernmost"), esc(EXT.lat_max + "° / " + EXT.lat_min + "°")],
       [t("أقصى شرق / غرب", "Easternmost / westernmost"), esc(EXT.lon_max + "° / " + EXT.lon_min + "°")]]) +
    cap(t("القيم منقولة كما هي من خصائص الطبقة، بلا تعديل. الترجمات العربية للأسماء من الطبقة نفسها (خاصية NAME_AR).",
      "Values are copied from the layer's attributes without change. Arabic names come from the layer itself (the NAME_AR field).")) + "</div>";
  return h;
}

function famStats(famId) {
  var fam = FAMILIES.filter(function (f) { return f.id === famId; })[0] || FAMILIES[0];
  return fam.codes.map(function (code) {
    var L = layerOf(code);
    return { code: code, L: L, s: L ? L.s : code.split("_")[1] };
  });
}
function viewSeries() {
  var rows = famStats(state.fam);
  var xs = rows.map(function (r) { return r.s; });
  var series = [
    { label: t("عدد النقاط", "Vertices"), color: COLORS[0], pts: rows.map(function (r) { return [0, r.L ? r.L.v : null]; }) },
    { label: t("عدد الكائنات ×1000", "Features ×1000"), color: COLORS[1], dash: true, pts: rows.map(function (r) { return [0, r.L ? r.L.f * 1000 : null]; }) }
  ];
  var h = "<h2>" + t("الطبقات والمقاييس", "Layers and scales") + "</h2>" +
    '<p class="lede">' + t("Natural Earth مش سلسلة زمنية: هو لقطة جغرافيا واحدة. المحور الوحيد اللي فيه سلسلة حقيقية هو المقياس: 1:110م ثم 1:50م ثم 1:10م. الصفحة دي بتعرض الطبقة على المقاييس الثلاثة.",
      "Natural Earth is not a time series: it is one snapshot of geography. The one real series it carries is scale: 1:110m, then 1:50m, then 1:10m. This screen shows a layer across the three scales.") + "</p>" + ex("screen:series");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld"><label for="famSel">' +
    t("الطبقة", "Layer") + "</label><select id=\"famSel\">" +
    FAMILIES.map(function (f) { return '<option value="' + f.id + '"' + (f.id === state.fam ? " selected" : "") + ">" + esc(t(f.ar, f.en)) + "</option>"; }).join("") +
    "</select></div></div><div class=\"ctl-notes\">" + ex("ctl:layer") + "</div></div>";
  h += svgLineCat(series, xs, { aria: t("عدد النقاط والكائنات عبر المقاييس", "Vertices and features across scales") }) + legend(series) + ex("chart:layers");
  h += tbl([t("المقياس", "Scale"), t("عدد الكائنات", "Features"), t("عدد النقاط", "Vertices"), t("الحجم", "Size"), t("نقاط لكل كائن", "Vertices per feature"), t("الإصدار", "Version")],
    rows.map(function (r) {
      var L = r.L || {};
      return [r.s, fmt(L.f), fmt(L.v), kb(L.b), L.f ? fmt(L.v / L.f, 1) : "—", "v" + (L.ver || "")];
    })) + "</div>";
  var xs2 = ["1:110m", "1:50m", "1:10m"];
  var ser2 = FOCUS.map(function (iso) {
    return {
      label: cname(iso), color: isoColor(iso),
      pts: [areaOf(iso, "110m"), areaOf(iso, "50m"), areaOf(iso, "10m")]
    };
  });
  h += '<div class="card"><h3>' + t("نفس الدولة: مساحتها محسوبة من كل مقياس", "The same country: area computed at each scale") + "</h3>" +
    svgLineCat(ser2, xs2, { aria: t("مساحة الدول الست عبر المقاييس", "Area of six countries across scales") }) + legend(ser2) + ex("chart:area-scale") +
    tbl([t("الدولة", "Country"), "1:110m", "1:50m", "1:10m", t("الفرق 110م − 10م", "Difference 110m − 10m")],
      FOCUS.map(function (iso) {
        return [{ html: "<b>" + esc(cname(iso)) + "</b>" }, fmt(areaOf(iso, "110m")), fmt(areaOf(iso, "50m")), fmt(areaOf(iso, "10m")),
          sgn((areaOf(iso, "110m") || 0) - (areaOf(iso, "10m") || 0))];
      })) +
    cap(t("المساحات محسوبة من هندسة الحدود المخزّنة بنفس معادلة المساحة الكروية في كل المقاييس. الفرق كله ناتج عن حذف نقاط عند التصغير، مش عن تصحيح.",
      "Areas are computed from the stored boundary geometry with the same spherical formula at every scale. The whole difference comes from points dropped during generalisation, not from a correction.")) + "</div>";
  h += '<div class="card"><h3>' + t("عدد الدول في كل مقياس", "How many countries each scale holds") + "</h3>" +
    tbl([t("المقياس", "Scale"), t("كائنات في طبقة الدول", "Features in the country layer"), t("الدول الغائبة عن 1:10م", "Missing against 1:10m")],
      [["1:110m", fmt(ST.c110), fmt(ST.c10 - ST.c110)], ["1:50m", fmt(ST.c50), fmt(ST.c10 - ST.c50)], ["1:10m", fmt(ST.c10), "0"]]) +
    cap(t("الدول الصغيرة تُحذف عند التصغير لأنها أصغر من أن تُرسم. قائمة الغائبين موجودة في التحليل رقم 34.",
      "Small countries are dropped when generalising because they are too small to draw. The list of missing ones is in analysis 34.")) + "</div>";
  return h;
}

function cmpValue(id, iso) {
  var c = C[iso];
  switch (id) {
    case "area": return { v: c.a10, year: null };
    case "pop": return { v: c.pop, year: c.py };
    case "gdp": return { v: c.gdp, year: c.gy };
    case "gdppc": return { v: gdppc(c), year: c.gy };
    case "dens": return { v: dens(c), year: null };
    case "places": return { v: placesOf(iso).n, year: null };
    case "airports": return { v: AP.by[iso] || 0, year: null };
    case "ports": return { v: PT.by[iso] || 0, year: null };
    case "coast": return { v: CO.by[iso] || 0, year: null };
    case "gov": return { v: A1.by[iso] || 0, year: null };
    case "verts": return { v: c.v10, year: null };
  }
  return { v: null, year: null };
}
function viewCompare() {
  var def = CMP.filter(function (m) { return m.id === state.cmp; })[0] || CMP[0];
  var rows = FOCUS.map(function (iso) {
    var x = cmpValue(def.id, iso);
    return { iso: iso, v: x.v, year: x.year };
  }).sort(function (a, b) { return b.v - a.v; });
  var top = rows[0];
  var h = "<h2>" + t("مقارنة الدول", "Country comparison") + "</h2>" +
    '<p class="lede">' + t("نفس المؤشر في ست دول: مصر، والسعودية، والمغرب، والأردن، وتركيا، وجنوب أفريقيا — نفس مجموعة المقارنة المستخدمة في بقية مشاريع البيانات المفتوحة في الفولدر.",
      "The same measure for six countries: Egypt, Saudi Arabia, Morocco, Jordan, Türkiye and South Africa — the same peer set used by the other open-data projects in this folder.") + "</p>" + ex("screen:compare");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld"><label for="cmpSel">' +
    t("المؤشر", "Measure") + "</label><select id=\"cmpSel\">" +
    CMP.map(function (m) { return '<option value="' + m.id + '"' + (m.id === def.id ? " selected" : "") + ">" + esc(t(m.ar, m.en)) + "</option>"; }).join("") +
    "</select></div></div><div class=\"ctl-notes\">" + ex("ctl:indicator") + "</div></div>";
  h += svgBars(rows.map(function (r) {
    return { label: cname(r.iso), v: r.v, year: r.year, color: isoColor(r.iso) };
  }), { dec: def.dec, aria: t("مقارنة الدول", "Country comparison") }) + ex("chart:compare");
  h += tbl([t("الدولة", "Country"), t(def.ar, def.en) + " (" + t(def.unit_ar, def.unit_en) + ")", t("السنة", "Year"), t("الفرق عن الأعلى", "Gap to the highest")],
    rows.map(function (r) {
      return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.v, def.dec), r.year ? String(r.year) : "—",
        r.iso === top.iso ? "—" : sgn(r.v - top.v, def.dec)];
    })) + ex("table:compare");
  h += cap(t("المساحة محسوبة من طبقة 1:10م، والكثافة والناتج للفرد محسوبان من خصائص منشورة، والباقي عدّ كائنات في الطبقة. سنة كل رقم منشورة مكتوبة جنبه، ومفيش رقم بدون سنة إلا اللي محسوب من الهندسة.",
    "Area is computed from the 1:10m layer; density and GDP per person are computed from published attributes; the rest are feature counts in a layer. Every published number carries its year, and only geometry-derived figures have none.")) + "</div>";
  return h;
}

/* ============================================================================
   Part 6: the map screen
   ========================================================================== */
var VIEW = { lon0: 23.6, lon1: 37.6, lat0: 21.5, lat1: 32.7 };
function mapProj() {
  var W = 940;
  var midLat = (VIEW.lat0 + VIEW.lat1) / 2;
  var kx = Math.cos(midLat * Math.PI / 180);
  var spanX = (VIEW.lon1 - VIEW.lon0) * kx;
  var spanY = VIEW.lat1 - VIEW.lat0;
  var H = Math.round(W * spanY / spanX);
  return {
    W: W, H: H,
    x: function (lon) { return ((lon - VIEW.lon0) * kx / spanX) * W; },
    y: function (lat) { return ((VIEW.lat1 - lat) / spanY) * H; },
    inView: function (lon, lat) { return lon >= VIEW.lon0 && lon <= VIEW.lon1 && lat >= VIEW.lat0 && lat <= VIEW.lat1; }
  };
}
function ringsPath(rings, P) {
  var d = "";
  rings.forEach(function (r) {
    for (var i = 0; i < r.length; i++) {
      d += (i ? "L" : "M") + P.x(r[i][0]).toFixed(1) + " " + P.y(r[i][1]).toFixed(1) + " ";
    }
    d += "Z";
  });
  return d;
}
function svgMap() {
  var P = mapProj(), s = "";
  s += '<svg class="map" viewBox="0 0 ' + P.W + " " + P.H + '" role="img" aria-label="' +
    esc(t("خريطة مصر وجيرانها من بيانات Natural Earth", "Map of Egypt and its neighbours from Natural Earth data")) + '">';
  if (state.map.grat) {
    for (var lon = 24; lon <= 37; lon += 2) {
      s += '<line class="grat" x1="' + P.x(lon).toFixed(1) + '" x2="' + P.x(lon).toFixed(1) + '" y1="0" y2="' + P.H + '"/>';
      s += '<text class="grat-l" x="' + (P.x(lon) + 3).toFixed(1) + '" y="' + (P.H - 4) + '">' + lon + "°E</text>";
    }
    for (var lat = 22; lat <= 32; lat += 2) {
      s += '<line class="grat" x1="0" x2="' + P.W + '" y1="' + P.y(lat).toFixed(1) + '" y2="' + P.y(lat).toFixed(1) + '"/>';
      s += '<text class="grat-l" x="4" y="' + (P.y(lat) - 3).toFixed(1) + '">' + lat + "°N</text>";
    }
  }
  GEO.reg.forEach(function (g) {
    var bb = { lon0: 1e9, lon1: -1e9, lat0: 1e9, lat1: -1e9 };
    g.g.forEach(function (r) { r.forEach(function (p) { if (p[0] < bb.lon0) bb.lon0 = p[0]; if (p[0] > bb.lon1) bb.lon1 = p[0]; if (p[1] < bb.lat0) bb.lat0 = p[1]; if (p[1] > bb.lat1) bb.lat1 = p[1]; }); });
    if (bb.lon1 < VIEW.lon0 || bb.lon0 > VIEW.lon1 || bb.lat1 < VIEW.lat0 || bb.lat0 > VIEW.lat1) return;
    if (g.iso === "EGY") return;
    s += '<path class="cty" d="' + ringsPath(g.g, P) + '"><title>' + esc(g.en + " · " + g.iso) + "</title></path>";
  });
  s += '<path class="cty eg" d="' + ringsPath(GEO.egy, P) + '"><title>' +
    esc(t("مصر · ", "Egypt · ") + fmt(C.EGY.a10) + " km²") + "</title></path>";
  if (state.map.labels) {
    GEO.reg.forEach(function (g) {
      if (g.iso === "EGY" || g.iso === "USA" || g.iso === "FRA" || g.iso === "TCD") return;
      var c = C[g.iso];
      if (!c || !P.inView(c.lon, c.lat)) return;
      s += '<text class="cty-label" x="' + P.x(c.lon).toFixed(1) + '" y="' + P.y(c.lat).toFixed(1) + '" text-anchor="middle">' + esc(cname(g.iso)) + "</text>";
    });
    s += '<text class="cty-label eg" x="' + P.x(C.EGY.lon).toFixed(1) + '" y="' + (P.y(C.EGY.lat) + 34).toFixed(1) + '" text-anchor="middle">' + esc(cname("EGY")) + "</text>";
  }
  if (state.map.lakes) {
    LK.reg.forEach(function (l) {
      if (!P.inView(l.lon, l.lat)) return;
      var r = Math.max(2.5, Math.min(16, Math.sqrt(l.a) / 6));
      s += '<circle class="lake" cx="' + P.x(l.lon).toFixed(1) + '" cy="' + P.y(l.lat).toFixed(1) + '" r="' + r.toFixed(1) + '"><title>' +
        esc(l.n + " · " + fmt(l.a) + " km²") + "</title></circle>";
    });
  }
  if (state.map.rivers) {
    RV.reg.forEach(function (r) {
      if (r.g.length < 2) return;
      var d = "";
      r.g.forEach(function (p, i) { d += (i ? "L" : "M") + P.x(p[0]).toFixed(1) + " " + P.y(p[1]).toFixed(1) + " "; });
      s += '<path class="river" d="' + d + '"><title>' + esc(r.n) + "</title></path>";
    });
  }
  if (state.map.cities) {
    var placed = [];
    PL.egy.forEach(function (c, i) {
      if (!P.inView(c.lon, c.lat)) return;
      var r = Math.max(1.8, Math.min(7, Math.sqrt(c.pop) / 420));
      s += '<circle class="city" cx="' + P.x(c.lon).toFixed(1) + '" cy="' + P.y(c.lat).toFixed(1) + '" r="' + r.toFixed(1) + '"><title>' +
        esc(c.n + " · " + big(c.pop) + " · POP_MAX") + "</title></circle>";
      if (i < 12 && state.map.labels) {
        var lx = P.x(c.lon) + 6, ly = P.y(c.lat) + 3, w = c.n.length * 5.2 + 6;
        var clash = placed.some(function (b) { return lx < b[2] && lx + w > b[0] && ly > b[1] - 10 && ly < b[3] + 4; });
        if (!clash) {
          placed.push([lx, ly, lx + w, ly + 2]);
          s += '<text class="city-label" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + esc(c.n) + "</text>";
        }
      }
    });
  }
  if (state.map.airports) {
    AP.list.forEach(function (a) {
      if (a.iso !== "EGY" || !P.inView(a.lon, a.lat)) return;
      s += '<rect class="apt" x="' + (P.x(a.lon) - 2).toFixed(1) + '" y="' + (P.y(a.lat) - 2).toFixed(1) + '" width="4" height="4"><title>' +
        esc(a.n + (a.i ? " (" + a.i + ")" : "") + " · " + a.t) + "</title></rect>";
    });
  }
  if (state.map.ports) {
    PT.list.forEach(function (p) {
      if (p.iso !== "EGY" || !P.inView(p.lon, p.lat)) return;
      s += '<circle class="port" cx="' + P.x(p.lon).toFixed(1) + '" cy="' + P.y(p.lat).toFixed(1) + '" r="2.6"><title>' + esc(p.n) + "</title></circle>";
    });
  }
  return s + "</svg>";
}
function viewMap() {
  var T = [["fill", t("الحدود", "Borders")], ["lakes", t("البحيرات", "Lakes")], ["rivers", t("الأنهار", "Rivers")],
           ["cities", t("المدن", "Cities")], ["airports", t("المطارات", "Airports")], ["ports", t("المواني", "Ports")],
           ["labels", t("الأسماء", "Labels")], ["grat", t("شبكة الإحداثيات", "Graticule")]];
  var h = "<h2>" + t("الخريطة", "Map") + "</h2>" +
    '<p class="lede">' + t("مصر وجيرانها مرسومة من نفس النقاط المخزّنة في الملف: حدود الدول عند 1:50م، وحدود مصر عند 1:10م، والبحيرات والأنهار والمدن والمطارات والمواني كطبقات.",
      "Egypt and its neighbours drawn from the same stored points: country outlines at 1:50m, Egypt's own at 1:10m, and lakes, rivers, cities, airports and ports as layers.") + "</p>" + ex("screen:map");
  h += '<div class="card"><div class="toggles">' + T.map(function (x) {
    return '<button type="button" data-layer="' + x[0] + '" aria-pressed="' + (state.map[x[0]] ? "true" : "false") + '">' + x[1] + "</button>";
  }).join("") + "</div>" + ex("ctl:toggle");
  h += '<div class="mapwrap">' + svgMap() +
    '<div class="mlegend"><span><i style="background:#d8ece7;border:1px solid #0d6b62"></i>' + t("مصر", "Egypt") + "</span>" +
    '<span><i style="background:#f7f9f7;border:1px solid #b9c6cc"></i>' + t("دول مجاورة", "Neighbouring countries") + "</span>" +
    '<span><i style="background:#cfe6f2"></i>' + t("بحيرة", "Lake") + "</span>" +
    '<span><i style="background:#5f9ec4"></i>' + t("نهر", "River") + "</span>" +
    '<span><i style="background:#8c2f39;border-radius:50%"></i>' + t("مدينة", "City") + "</span>" +
    '<span><i style="background:#1f4e79"></i>' + t("مطار", "Airport") + "</span>" +
    '<span><i style="background:#a9551a;border-radius:50%"></i>' + t("ميناء", "Port") + "</span></div>" +
    cap(t("إسقاط مسطّح مع تصحيح العرض بجيب تمام خط العرض الأوسط: الشكل قريب من الخريطة المدرسية، ومش إسقاط مساحي دقيق. مساحات الخريطة دي للعرض فقط، وكل مساحة في البرنامج محسوبة كروياً من الإحداثيات.",
      "A flat projection with width corrected by the cosine of the middle latitude: close to a school wall map, not an equal-area projection. Areas on this map are for display only; every area in the app is computed spherically from the coordinates.")) + "</div>";
  h += '<div class="card"><h3>' + t("اللي على الخريطة بالأرقام", "What is on the map, in numbers") + "</h3>" +
    tbl([t("الطبقة", "Layer"), t("المقياس", "Scale"), t("الكائنات في الملف", "Features in file"), t("المعروض في الإطار", "Shown in this frame")],
      [["ne_50m_admin_0_countries", "1:50m", fmt(layerOf("ne_50m_admin_0_countries").f), fmt(GEO.reg.length) + " " + t("دولة", "countries")],
       ["ne_10m_admin_0_countries (مصر)", "1:10m", fmt(layerOf("ne_10m_admin_0_countries").f), "1 (" + fmt(GEO.egy.reduce(function (a, r) { return a + r.length; }, 0)) + " " + t("نقطة", "points") + ")"],
       ["ne_10m_lakes", "1:10m", fmt(layerOf("ne_10m_lakes").f), fmt(LK.reg.length) + " " + t("بحيرة", "lakes")],
       ["ne_10m_rivers_lake_centerlines", "1:10m", fmt(layerOf("ne_10m_rivers_lake_centerlines").f), fmt(RV.reg.length) + " " + t("نهر", "rivers")],
       ["ne_10m_populated_places (مصر)", "1:10m", fmt(layerOf("ne_10m_populated_places").f), fmt(PL.egy.length) + " " + t("مدينة", "places")],
       ["ne_10m_airports (مصر)", "1:10m", fmt(layerOf("ne_10m_airports").f), fmt(AP.by.EGY) + " " + t("مطار", "airports")],
       ["ne_10m_ports (مصر)", "1:10m", fmt(layerOf("ne_10m_ports").f), fmt(PT.by.EGY) + " " + t("ميناء", "ports")]]) +
    cap(t("الطبقة الأخيرة على الخريطة بتعرض مصر بس للمدن والمطارات والمواني، لأن اللقطة المخزّنة فيها نقاط مصر بالتفصيل؛ دول الجيران في الخريطة حدود بس.",
      "The city, airport and port layers on this map show Egypt only, because the stored snapshot holds Egypt's points in detail; neighbouring countries appear as outlines only.")) + "</div>";
  return h;
}

/* ============================================================================
   Part 7: the simplification screen
   ========================================================================== */
var ORIG = null;
function origEgypt() {
  /* baseline from the layer's own computed area and perimeter, so the whole app
     quotes one number for Egypt; the stored points are the same boundary, rounded */
  if (!ORIG) ORIG = { pts: GEO.egy.reduce(function (a, r) { return a + r.length; }, 0), area: C.EGY.a10, km: EXT.p10 };
  return ORIG;
}
function viewSimulate() {
  var O = origEgypt();
  var tol = state.sim.tol;
  var S = simplifyEgypt(tol);
  var dArea = S.area - O.area;
  var dKm = S.km - O.km;
  var h = "<h2>" + t("محاكاة التبسيط", "Simplification") + "</h2>" +
    '<p class="lede">' + t("إيه اللي يحصل لحدود مصر لو بسّطناها؟ الرقم اللي تختاره هو أقصى مسافة مسموح للخط يبعد بيها عن الحدود الأصلية. البرنامج بيطبّق خوارزمية Douglas–Peucker على النقاط المخزّنة ويقولك النتيجة.",
      "What happens to Egypt's outline if it is simplified? The number you choose is how far the line may stray from the original boundary. The app runs Douglas–Peucker on the stored points and reports the result.") + "</p>" + ex("screen:simulate");
  h += '<div class="card"><div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="tolSel">' + t("مقدار التبسيط (كم)", "Simplification tolerance (km)") + "</label><select id=\"tolSel\">" +
    [0.5, 1, 2, 3, 5, 8, 10, 15, 25, 40, 60].map(function (v) { return '<option value="' + v + '"' + (v === tol ? " selected" : "") + ">" + v + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="scaleSel">' + t("مقياس خريطة مطبوعة", "Printed map scale") + "</label><select id=\"scaleSel\">" +
    [500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000].map(function (v) {
      return '<option value="' + v + '"' + (v === state.sim.scale ? " selected" : "") + ">1:" + fmt(v) + "</option>";
    }).join("") + "</select></div>" +
    '<div class="fld"><label for="targetIn">' + t("حساب عكسي: عدد نقاط مستهدف", "Reverse: target point count") + "</label>" +
    '<input id="targetIn" type="number" min="20" max="' + O.pts + '" step="10" value="' + (state.sim.target || 300) + '"></div>' +
    '<div class="fld"><label for="paperIn">' + t("عرض ورقة مطبوعة (سم)", "Printed page width (cm)") + "</label>" +
    '<input id="paperIn" type="number" min="2" max="300" step="1" value="' + state.sim.paper + '"></div>' +
    '<div class="fld"><label for="airRatioIn">' + t("هدف: مطار لكل مليون نسمة", "Target: airports per million") + "</label>" +
    '<input id="airRatioIn" type="number" min="0" max="20" step="0.05" value="' + state.sim.airRatio + '"></div>' +
    '<div class="fld"><label for="airCountIn">' + t("عكسي: عدد مطارات مستهدف", "Reverse: target airport count") + "</label>" +
    '<input id="airCountIn" type="number" min="0" max="5000" step="1" value="' + state.sim.airCount + '"></div>' +
    '<div class="fld"><label for="errTargetIn">' + t("عكسي: خطأ مساحة مستهدف %", "Reverse: target area error %") + "</label>" +
    '<input id="errTargetIn" type="number" min="0.01" max="50" step="0.1" value="' + state.sim.err + '"></div>' +
    "</div><div class=\"ctl-notes\">" + ex("ctl:tolerance") + ex("ctl:scale") + "</div></div>";
  h += figs([
    [t("النقاط الأصلية", "Original points"), fmt(O.pts), t("نقطة", "points"), "ne_10m_admin_0_countries"],
    [t("بعد التبسيط", "After simplification"), fmt(S.pts), t("نقطة", "points"), t("بمقدار " + tol + " كم", "at " + tol + " km")],
    [t("النقاط المشالة", "Points removed"), fmt(O.pts - S.pts), "", pct(((O.pts - S.pts) / O.pts) * 100, 1) + " " + t("من الأصل", "of the original")],
    [t("المساحة بعد التبسيط", "Area after simplification"), fmt(S.area), t("كم²", "km²"), t("الأصل ", "original ") + fmt(O.area)],
    [t("فرق المساحة", "Area change"), sgn(dArea), t("كم²", "km²"), pct((dArea / O.area) * 100, 3) + " " + t("من الأصل", "of the original")],
    [t("طول الحدود", "Boundary length"), fmt(S.km), t("كم", "km"), t("الأصل ", "original ") + fmt(O.km) + " (" + sgn(dKm) + ")"]
  ]);
  h += formula("Douglas–Peucker: keep the first and last point; find the point farthest from the line between them;\n" +
    "if that distance > tolerance, keep it and repeat on both halves; otherwise drop every point between.\n" +
    "tolerance = " + tol + " km  ->  points kept = " + S.pts + " of " + O.pts + "  (" + (((O.pts - S.pts) / O.pts) * 100).toFixed(1) + "% removed)\n" +
    "area = " + fmt(S.area) + " km2  vs  " + fmt(O.area) + " km2  ->  delta = " + fmt(dArea) + " km2 (" + ((dArea / O.area) * 100).toFixed(3) + "%)");
  h += '<div class="mapwrap" style="margin-top:14px">' + simMap(S) + "</div>" + ex("chart:sim");
  h += cap(t("الخط الأحمر المتقطع هو حدود مصر بعد التبسيط. المناطق اللي بين الخطين هي اللي اختلفت. المساحة محسوبة كروياً من الإحداثيات في الحالتين.",
    "The dashed red line is Egypt's outline after simplification. The band between the two lines is what changed. Both areas are computed spherically from the coordinates.")) + "</div>";

  var scaleTol = state.sim.scale * 0.00025 / 1000;
  var S2 = simplifyEgypt(scaleTol);
  var rows = [500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000].map(function (sc) {
    var tl = sc * 0.00025 / 1000, r = simplifyEgypt(tl);
    return ["1:" + fmt(sc), fmt(tl, 2), fmt(r.pts), pct((r.pts / O.pts) * 100, 1), sgn(r.area - O.area)];
  });
  h += '<div class="card"><h3>' + t("قد إيه نقطة تحتاج فعلاً عند مقياس معين", "How many points you actually need at a given scale") + "</h3>" +
    "<p>" + t("القاعدة المتعارف عليها في رسم الخرائط: التفصيل الأصغر من ربع ملّيمتر على الورق مش بيبان. عند مقياس 1:" + fmt(state.sim.scale) +
      "، ربع الملّيمتر على الورق = " + fmt(scaleTol, 2) + " كم على الأرض. لو بسّطنا بمقدار " + fmt(scaleTol, 2) + " كم، تفضل " +
      fmt(S2.pts) + " نقطة، أي " + pct((S2.pts / O.pts) * 100, 1) + " من الأصل، ومساحة تتغير " + sgn(S2.area - O.area) + " كم².",
      "The standard cartographic rule: detail smaller than a quarter of a millimetre on paper is invisible. At 1:" + fmt(state.sim.scale) +
      ", a quarter millimetre on paper equals " + fmt(scaleTol, 2) + " km on the ground. Simplifying at " + fmt(scaleTol, 2) +
      " km keeps " + fmt(S2.pts) + " points, " + pct((S2.pts / O.pts) * 100, 1) + " of the original, with an area change of " + sgn(S2.area - O.area) + " km².") + "</p>" +
    formula("tolerance_km = scale_denominator x 0.25 mm / 1,000,000\n             = " + fmt(state.sim.scale) + " x 0.00025 m / 1000 = " + fmt(scaleTol, 3) + " km") +
    tbl([t("المقياس", "Scale"), t("التبسيط المكافئ (كم)", "Equivalent tolerance (km)"), t("النقاط الباقية", "Points kept"), t("النسبة من الأصل", "Share of original"), t("فرق المساحة (كم²)", "Area change (km²)")], rows) +
    cap(t("القاعدة دي اصطلاح في رسم الخرائط، مش رقم من Natural Earth. البرنامج بيطبّقها على النقاط المخزّنة ويقول النتيجة.",
      "This rule is a cartographic convention, not a Natural Earth figure. The app applies it to the stored points and reports the result.")) + "</div>";

  var target = state.sim.target || 300;
  var lo = 0.01, hi = 200, mid = 0;
  for (var i = 0; i < 40; i++) {
    mid = (lo + hi) / 2;
    if (simplifyEgypt(mid).pts > target) lo = mid; else hi = mid;
  }
  var SR = simplifyEgypt(mid);
  h += '<div class="card"><h3>' + t("حساب عكسي: إيه التبسيط اللي يوصلك لعدد نقاط معين؟", "Reverse: what tolerance gets you a given number of points?") + "</h3>" +
    figs([[t("النقاط المستهدفة", "Target points"), fmt(target), "", t("اختيارك", "your choice")],
          [t("التبسيط المطلوب", "Required tolerance"), fmt(mid, 2), t("كم", "km"), t("بالبحث الثنائي", "by bisection")],
          [t("النقاط الناتجة", "Points produced"), fmt(SR.pts), "", t("المساحة ", "area ") + fmt(SR.area) + " km²"],
          [t("فرق المساحة", "Area change"), sgn(SR.area - O.area), t("كم²", "km²"), pct((SR.area - O.area) / O.area * 100, 3)]]) +
    formula("bisection on tolerance t in [0.01, 200] km: if points(t) > target then lo = t else hi = t, 40 iterations\n" +
      "t = " + mid.toFixed(3) + " km  ->  points = " + SR.pts + "  (target " + target + ")") +
    concl(t("لو محتاج حدود مصر في " + fmt(target) + " نقطة، التبسيط المطلوب " + fmt(mid, 2) + " كم، والمساحة تتغير " +
      sgn(SR.area - O.area) + " كم². ده حساب رياضي على النقاط المخزّنة، ومش توصية بمقياس معين.",
      "If you need Egypt's outline in " + fmt(target) + " points, the tolerance is " + fmt(mid, 2) + " km and the area changes by " +
      sgn(SR.area - O.area) + " km². This is arithmetic on the stored points, not a recommendation of any particular scale.")) + "</div>";

  /* ---------- simulation 2: paper size for a printed map ---------- */
  var pw = EXT.ew_km * 100000 / state.sim.scale, ph = EXT.ns_km * 100000 / state.sim.scale;
  var scaleForPage = EXT.ew_km * 100000 / state.sim.paper;
  h += '<div class="card"><h3>' + t("محاكاة 2: قد إيه ورق تحتاج مصر على مقياس معين", "Simulation 2: how much paper Egypt needs at a given scale") + "</h3>" +
    "<p>" + t("المقاس المقاس هو امتداد مصر على الأرض (شمال–جنوب وشرق–غرب). المقاس المحسوب هو حجم الورقة اللي بيطلع من قسمة الامتداد على مقياس الخريطة، وده حساب تقديري مش ورق مطبوع فعلاً.",
      "The measured figure is Egypt's extent on the ground (north–south and east–west). The computed figure is the paper size that comes out of dividing that extent by the map scale, which is a projection, not an actual printed sheet.") + "</p>" +
    figs([[t("الامتداد شرق–غرب (مقاس)", "East–west extent (measured)"), fmt(EXT.ew_km), t("كم", "km"), ""],
          [t("الامتداد شمال–جنوب (مقاس)", "North–south extent (measured)"), fmt(EXT.ns_km), t("كم", "km"), ""],
          [t("عرض الورقة (تقديري)", "Paper width (projected)"), fmt(pw, 1), t("سم", "cm"), "1:" + fmt(state.sim.scale)],
          [t("ارتفاع الورقة (تقديري)", "Paper height (projected)"), fmt(ph, 1), t("سم", "cm"), "1:" + fmt(state.sim.scale)],
          [t("المقياس اللي يدخل في ورقة " + fmt(state.sim.paper) + " سم (عكسي)", "Scale that fits a " + fmt(state.sim.paper) + " cm page (reverse)"), "1:" + fmt(Math.round(scaleForPage / 1000) * 1000), "", ""]]) +
    formula("paper_cm = ground_km × 100,000 ÷ scale_denominator\n" +
      "width  = " + fmt(EXT.ew_km) + " × 100,000 ÷ " + fmt(state.sim.scale) + " = " + pw.toFixed(1) + " cm\n" +
      "height = " + fmt(EXT.ns_km) + " × 100,000 ÷ " + fmt(state.sim.scale) + " = " + ph.toFixed(1) + " cm\n" +
      "reverse: scale = " + fmt(EXT.ew_km) + " × 100,000 ÷ " + fmt(state.sim.paper) + " = " + Math.round(scaleForPage)) +
    concl(t("على 1:" + fmt(state.sim.scale) + " مصر محتاجة ورقة " + fmt(pw, 1) + " × " + fmt(ph, 1) + " سم. لو الورقة عرضها " + fmt(state.sim.paper) +
      " سم، المقياس اللي يدخل فيها 1:" + fmt(Math.round(scaleForPage / 1000) * 1000) + ".", 
      "At 1:" + fmt(state.sim.scale) + " Egypt needs a sheet " + fmt(pw, 1) + " × " + fmt(ph, 1) + " cm. If the page is " + fmt(state.sim.paper) +
      " cm wide, the scale that fits is 1:" + fmt(Math.round(scaleForPage / 1000) * 1000) + ".")) + "</div>";

  /* ---------- simulation 3: airports to a target ratio ---------- */
  var egPop = C.EGY.pop / 1e6, apNow = AP.by.EGY || 0, apRatio = apNow / egPop;
  var apNeed = state.sim.airRatio * egPop, apExtra = apNeed - apNow;
  var ratioForCount = state.sim.airCount / egPop;
  h += '<div class="card"><h3>' + t("محاكاة 3: كام مطار تحتاج مصر لنسبة معينة", "Simulation 3: how many airports Egypt needs for a given ratio") + "</h3>" +
    "<p>" + t("المقاس هو عدد نقاط المطارات في الطبقة ونسبة كل مليون نسمة منها. المحسوب هو العدد اللي بيطلع من ضرب النسبة المستهدفة في السكان، وده سيناريو حسابي مش تخطيط.",
      "The measured part is the layer's airport count and its ratio per million people. The computed part is the count that comes from multiplying a target ratio by the population, which is arithmetic, not planning.") + "</p>" +
    figs([[t("مطارات في الطبقة (مقاس)", "Airports in the layer (measured)"), String(apNow), "", "ne_10m_airports"],
          [t("لكل مليون نسمة (مقاس)", "Per million (measured)"), fmt(apRatio, 3), "", ""],
          [t("المطلوب عند نسبة " + fmt(state.sim.airRatio, 2) + " (تقديري)", "Needed at " + fmt(state.sim.airRatio, 2) + " (projected)"), fmt(apNeed, 0), t("مطار", "airports"), sgn(apExtra) + t(" عن الحالي", " against today")],
          [t("لو عندها " + fmt(state.sim.airCount) + " مطار (عكسي)", "If it had " + fmt(state.sim.airCount) + " (reverse)"), fmt(ratioForCount, 3), t("لكل مليون", "per million"), t("النسبة المكافئة", "the equivalent ratio")]]) +
    formula("needed = target_ratio × (POP_EST ÷ 1,000,000)\n= " + state.sim.airRatio + " × " + egPop.toFixed(1) + " = " + apNeed.toFixed(0) + " airports\n" +
      "extra = " + apNeed.toFixed(0) + " − " + apNow + " = " + apExtra.toFixed(0) + "\n" +
      "reverse: ratio = " + state.sim.airCount + " ÷ " + egPop.toFixed(1) + " = " + ratioForCount.toFixed(3)) +
    concl(t("بنسبة " + fmt(state.sim.airRatio, 2) + " مطار لكل مليون، مصر تحتاج " + fmt(apNeed, 0) + " مطاراً، أي " + sgn(apExtra) +
      " عن الـ" + apNow + " اللي في الطبقة. الحساب على سكان 2019، ومش بيقول إن العدد ده كفاية.",
      "At " + fmt(state.sim.airRatio, 2) + " airports per million, Egypt would need " + fmt(apNeed, 0) + ", " + sgn(apExtra) +
      " against the " + apNow + " in the layer. The arithmetic uses the 2019 population and does not claim that count is enough.")) + "</div>";

  /* ---------- simulation 4: area error at an intermediate scale ---------- */
  var e50 = median(C10.filter(function (c) { return c.a50 && c.a10; }).map(function (c) { return Math.abs((c.a50 - c.a10) / c.a10) * 100; }));
  var e110 = median(C10.filter(function (c) { return c.a110 && c.a10; }).map(function (c) { return Math.abs((c.a110 - c.a10) / c.a10) * 100; }));
  var l1 = Math.log(5e7), l2 = Math.log(1.1e8), lS = Math.log(state.sim.scale);
  var f = (lS - l1) / (l2 - l1);
  var eAt = e50 + (e110 - e50) * f;
  var outside = state.sim.scale < 5e7 || state.sim.scale > 1.1e8;
  var scaleForErr = Math.exp(l1 + (state.sim.err - e50) / (e110 - e50) * (l2 - l1));
  var errReachable = state.sim.err >= Math.min(e50, e110) && state.sim.err <= Math.max(e50, e110);
  h += '<div class="card"><h3>' + t("محاكاة 4: خطأ المساحة على مقياس في النص", "Simulation 4: area error at an in-between scale") + "</h3>" +
    "<p>" + t("الخطأ مقاس عند مقياسين: 1:50م و1:110م. الرقم اللي في النص محسوب بالاستقراء بين النقطتين على مقياس لوغاريتمي، وده تقدير مش قياس، لأن مفيش ملف عند المقياس ده.",
      "The error is measured at two scales: 1:50m and 1:110m. The figure in between is interpolated between those two points on a log scale, which is an estimate, not a measurement, because no file exists at that scale.") + "</p>" +
    figs([[t("وسيط الخطأ عند 1:50م (مقاس)", "Median error at 1:50m (measured)"), pct(e50, 3), "", ""],
          [t("وسيط الخطأ عند 1:110م (مقاس)", "Median error at 1:110m (measured)"), pct(e110, 3), "", ""],
          [t("عند 1:" + fmt(state.sim.scale) + " (تقديري)", "At 1:" + fmt(state.sim.scale) + " (projected)"), pct(eAt, 3), "", outside ? t("برّه المدى المقاس", "outside the measured range") : t("بين النقطتين", "between the two points")],
          [t("المقياس لخطأ " + fmt(state.sim.err, 2) + "% (عكسي)", "Scale for a " + fmt(state.sim.err, 2) + "% error (reverse)"), errReachable ? "1:" + fmt(Math.round(scaleForErr / 1e5) * 1e5) : "—", "", errReachable ? "" : t("برّه المدى المقاس", "outside the measured range")]]) +
    formula("error(S) = e50 + (e110 − e50) × (ln S − ln 5e7) ÷ (ln 1.1e8 − ln 5e7)\n" +
      "= " + e50.toFixed(3) + " + (" + e110.toFixed(3) + " − " + e50.toFixed(3) + ") × " + f.toFixed(3) + " = " + eAt.toFixed(3) + "%\n" +
      "reverse: S = exp(ln 5e7 + (E − e50) ÷ (e110 − e50) × (ln 1.1e8 − ln 5e7)),  E = " + state.sim.err + "%") +
    concl(outside ? t("المقياس المختار برّه المدى اللي فيه ملفات، فالرقم استقراء ومش مقاس. المدى المقاس بين 1:50م و1:110م بس.",
      "The chosen scale is outside the range that has files, so the figure is an extrapolation, not a measurement. The measured range is only 1:50m to 1:110m.") :
      t("عند 1:" + fmt(state.sim.scale) + " وسيط خطأ المساحة يطلع " + pct(eAt, 2) + "، وهو بين الخطأ المقاس عند 50م (" + pct(e50, 2) +
        ") وعند 110م (" + pct(e110, 2) + ").", 
        "At 1:" + fmt(state.sim.scale) + " the median area error comes out at " + pct(eAt, 2) + ", between the measured errors at 50m (" + pct(e50, 2) +
        ") and at 110m (" + pct(e110, 2) + ").")) + "</div>";
  return h;
}
function simMap(S) {
  var P = mapProj();
  var s = '<svg class="map" viewBox="0 0 ' + P.W + " " + P.H + '" role="img" aria-label="' + esc(t("مقارنة الحدود الأصلية والمبسطة", "Original and simplified boundary")) + '">';
  s += '<rect x="0" y="0" width="' + P.W + '" height="' + P.H + '" fill="#eef5f8"/>';
  GEO.reg.forEach(function (g) {
    if (g.iso === "EGY") return;
    s += '<path class="cty" d="' + ringsPath(g.g, P) + '" opacity=".55"/>';
  });
  s += '<path d="' + ringsPath(GEO.egy, P) + '" fill="#d8ece7" stroke="#0d6b62" stroke-width="1.6"/>';
  s += '<path d="' + ringsPath(S.rings, P) + '" fill="none" stroke="#8c2f39" stroke-width="1.2" stroke-dasharray="5 4"/>';
  return s + "</svg>";
}

/* ============================================================================
   Part 8: analyses registry, sources screen, CSV, wiring
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ""; }

/*__ANALYSES__*/

function anaBody(a) {
  var r = a.run();
  var h = r.html || "";
  if (r.f) h += formula(r.f);
  if (r.as) h += cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + r.as);
  if (r.cn) h += concl(r.cn);
  return h;
}
function anaExplain(a) {
  var e = a.ex;
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" +
      (e.where ? t(e.where[0], e.where[1]) : provInline(a.lays)) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function provInline(lays) {
  if (!lays || !lays.length) return "";
  return lays.map(function (c) {
    var L = layerOf(c);
    return nd(c) + (L ? " (" + L.s + ", v" + L.ver + ")" : "");
  }).join(" · ") + " · " + esc(t("Natural Earth", "Natural Earth"));
}
function anaCard(a) {
  var lbl = t("نسخ رابط التحليل ", "Copy link to analysis ");
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div class="ana-ht"><h4 class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</h4>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div>" +
    '<button type="button" class="ana-link" data-copy="' + a.n + '" title="' + esc(lbl + a.n) + '" aria-label="' + esc(lbl + a.n) + '">' +
    t("رابط", "Link") + "</button></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة والافتراض والخلاصة. مفيش استنتاج عن الأسباب.",
      "Each analysis computes its figures from the stored snapshot and shows the formula, the assumption and the conclusion. None of them infers causes.") + "</p>" + ex("screen:analyses");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld" style="flex:1 1 320px">' +
    '<label for="anaQ">' + t("ابحث في التحليلات", "Search the analyses") + '</label>' +
    '<input id="anaQ" type="search" value="' + esc(state.anaQ) + '" placeholder="' +
    esc(t("مثال: مساحة، محافظات، 12", "e.g. area, governorates, 12")) + '" style="width:100%"></div></div>' +
    '<div class="ctl-notes">' + ex("ctl:export") + "</div></div>";
  h += '<div class="toc">';
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="toc-s"><div class="toc-h">' + esc(t(s.ar, s.en)) + " · " + list.length + '</div><div class="toc-l">' +
      list.map(function (a) { return '<a href="#a' + a.n + '" data-goto="' + a.n + '"><span class="toc-n">' + a.n + "</span>" + esc(t(a.t[0], a.t[1])) + "</a>"; }).join("") +
      "</div></div>";
  });
  h += "</div></div>";
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="sec-h"><h3>' + esc(t(s.ar, s.en)) + "</h3><span><bdi>" + list[0].n + "–" + list[list.length - 1].n + "</bdi></span></div>";
    list.forEach(function (a) {
      a._q = normQ([a.n, a.t[0], a.t[1], a.s[0], a.s[1], (a.lays || []).join(" ")].join(" "));
      h += anaCard(a);
    });
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  ANA.forEach(function (a) {
    var card = el("a" + a.n); if (!card) return;
    var show = !q || (a._q && a._q.indexOf(q) >= 0);
    card.style.display = show ? "" : "none";
  });
  document.querySelectorAll(".sec-h").forEach(function (sh) {
    var nx = sh.nextElementSibling, any = false;
    while (nx && nx.classList && nx.classList.contains("ana")) {
      if (nx.style.display !== "none") any = true;
      nx = nx.nextElementSibling;
    }
    sh.style.display = any ? "" : "none";
  });
}

/* ---------------- sources & method ---------------- */
function viewSources() {
  var vals = ST.v110 + ST.v50 + ST.v10;
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" +
    '<p class="lede">' + t("مين نشر البيانات، إزاي اتسحبت، وإيه اللي هي مش بتقوله.", "Who published the data, how it was downloaded, and what it does not say.") + "</p>" +
    ex("screen:sources");
  h += '<div class="card"><h3>' + t("المصدر", "The source") + "</h3>" +
    '<ul class="assump">' +
    '<li><span class="k">' + t("الناشر", "Publisher") + '</span><span class="val">' + esc(t(META.pub_ar, META.pub_en)) + "</span></li>" +
    '<li><span class="k">' + t("صفحة التنزيل", "Downloads page") + '</span><span class="val"><a href="' + esc(META.site) + '" target="_blank" rel="noopener">' + esc(META.site) + "</a></span></li>" +
    '<li><span class="k">' + t("الخادم المستخدم", "Server used") + '</span><span class="val">' + esc(META.cdn) + "</span></li>" +
    '<li><span class="k">' + t("الترخيص", "Licence") + '</span><span class="val">' + esc(t(META.lic_short_ar, META.lic_short_en)) + "</span></li>" +
    '<li><span class="k">' + t("تاريخ التنزيل", "Downloaded") + '</span><span class="val">' + esc(META.retrieved) + "</span></li>" +
    '<li><span class="k">' + t("حجم اللقطة", "Snapshot size") + '</span><span class="val">' + META.layers.length + " " + t("طبقة · ", "layers · ") +
      fmt(ST.c10) + " " + t("دولة · ", "countries · ") + fmt(vals) + " " + t("نقطة في طبقات الدول الثلاث", "points in the three country layers") + "</span></li>" +
    "</ul>" + ex("method:source") +
    note(t("<b>الترخيص بالنص:</b> " + META.lic_ar, "<b>The licence, in full:</b> " + META.lic_en)) +
    cap(t("ده عكس تراخيص كثير من مشاريع البيانات المفتوحة التانية في الفولدر: Natural Earth ملكية عامة، ومفيش أي قيد على الاستخدام التجاري.",
      "This is the opposite of many other open-data projects in this folder: Natural Earth is public domain, with no restriction on commercial use.")) + "</div>";

  h += '<div class="card"><h3>' + t("الطبقات وإصداراتها", "The layers and their versions") + "</h3>" +
    tbl([t("الملف", "File"), t("النوع", "Type"), t("المقياس", "Scale"), t("كائنات", "Features"), t("نقاط", "Vertices"), t("الحجم", "Size"), t("الإصدار", "Version")],
      META.layers.map(function (L) {
        return [{ html: '<bdi>' + esc(L.c) + "</bdi>" }, t(L.cat === "cultural" ? "ثقافي" : "طبيعي", L.cat), L.s, fmt(L.f), fmt(L.v), kb(L.b), "v" + L.ver];
      })) +
    cap(t("الإصدارات مش واحدة: أحدث طبقة 5.1.2 (المدن)، وأقدمها 4.1.0 (المناطق الحضرية واليابسة عند 110م). الموقع نفسه بيقول إن رقم الإصدار معناه آخر مرة اتحدثت فيها الطبقة، مش إنها غلط.",
      "The versions are not uniform: the newest layer is 5.1.2 (populated places) and the oldest is 4.1.0 (urban areas, and land at 110m). Natural Earth states that the version marks the last update cycle, not that an older layer is wrong.")) + "</div>";

  h += '<div class="card"><h3>' + t("إزاي اتسحبت البيانات", "How the data were downloaded") + "</h3>" +
    "<p>" + t("كل ملف نزل مرة واحدة من خادم Natural Earth الرسمي كملف ZIP، وفُك، وقُرئ مباشرة من ملفات SHP وDBF بدون أي تعديل على الأرقام. الحسابات كلها اتعملت بعد كده في البرنامج.",
      "Each file was downloaded once from Natural Earth's official server as a ZIP, unpacked, and read directly from the SHP and DBF files with no change to any number. All calculations happen afterwards, in this app.") + "</p>" +
    formula("curl -O " + META.cdn + "{scale}/{cultural|physical}/{layer}.zip\n" +
      "example: curl -O " + META.cdn + "10m/cultural/ne_10m_admin_0_countries.zip\n" +
      "         (downloaded " + META.retrieved + ", version " + layerOf("ne_10m_admin_0_countries").ver + ")") +
    cap(t("مفيش واجهة برمجية (API) مستخدمة: Natural Earth بينشر ملفات مباشرة. الطريقة الوحيدة للحصول على نفس البيانات هي نفس الملفات.",
      "No API is used: Natural Earth publishes files directly. The only way to get the same data is the same files.")) + "</div>";

  h += '<div class="card"><h3>' + t("حدود لازم تعرفها", "Limits you should know") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("<b>مفيش سلسلة زمنية:</b> البيانات دي لقطة جغرافيا واحدة، ومفيش فيها تواريخ. أي «تطور» في البرنامج هو تطور عبر المقياس، مش عبر الزمن.",
               "<b>No time series:</b> this data is one snapshot of geography with no dates. Any 'change' in the app is change across scale, not across time.") + "</li>" +
    "<li>" + t("<b>سنة السكان مش واحدة:</b> 232 دولة من 258 بسنة 2019، والباقي بين 2009 و2020. البرنامج بيكتب سنة كل رقم ومابيجمعش سنين مختلفة في رقم واحد.",
               "<b>Population years differ:</b> 232 of 258 countries carry 2019, the rest range from 2009 to 2020. The app states each number's year and never adds different years into one figure.") + "</li>" +
    "<li>" + t("<b>الحدود للعرض:</b> Natural Earth بيرسم الحدود الفعلية (de facto) للعرض العام، ومش مرجع قانوني. وفيه مناطق متنازع عليها مرسومة ككائنات منفصلة.",
               "<b>Boundaries are for display:</b> Natural Earth draws de facto boundaries for general mapping, not as a legal reference, and disputed areas appear as separate features.") + "</li>" +
    "<li>" + t("<b>المحافظات غير موثوقة:</b> محافظة الأقصر مرسومة في الطبقة كمربع مساحته 12 كم²، وأسوان 15,592 كم². الأرقام دي مش مساحات المحافظات الرسمية، والبرنامج بيقول كده في التحليل 31.",
               "<b>Governorates are unreliable:</b> Luxor is drawn as a 12 km² square and Aswan as 15,592 km². These are not official governorate areas, and analysis 31 says so.") + "</li>" +
    "<li>" + t("<b>طبقات مختارة مش كاملة:</b> المطارات 893 نقطة في العالم كله، والمواني 1,081، والطرق في مصر 16,914 كم فقط. دي اختيارات لخريطة عامة، مش سجلات وطنية.",
               "<b>Layers are selections:</b> 893 airports worldwide, 1,081 ports, and only 16,914 km of roads inside Egypt. These are general-map selections, not national registers.") + "</li>" +
    "<li>" + t("<b>مفيش بيانات جوّه البلد:</b> مفيش سكان على مستوى المحافظة أو الحي، ولا توزيع عمري، ولا خدمات. الطبقة الوحيدة اللي بتشاور على توزيع السكان هي نقاط المدن.",
               "<b>Nothing inside the country:</b> no population by governorate or district, no age structure, no services. The only hint of population distribution is the city points.") + "</li>" +
    "</ul>" + ex("method:limits") + "</div>";

  h += '<div class="card"><h3>' + t("تحقق بنفسك", "Check it yourself") + "</h3>" +
    "<p>" + t("أي رقم في البرنامج تقدر تتأكد منه: نزّل ملف الطبقة من الموقع، افتحه في QGIS أو أي برنامج خرائط، وشوف عدد الكائنات وخصائص الدولة. جدول الطبقات فوق بيقول عدد الكائنات المتوقع لكل ملف.",
      "Any number in the app can be checked: download the layer file, open it in QGIS or any GIS tool, and read the feature count and the country's attributes. The table above states the expected feature count for each file.") + "</p>" +
    '<div class="ctl-notes"><button type="button" class="dl" data-csv="sources">' + t("تنزيل كل البيانات CSV", "Download all data as CSV") + "</button></div></div>";
  return h;
}

/* ---------------- CSV builders ---------------- */
function csvRows(which) {
  var rows = [];
  if (which === "sources") {
    rows.push(["layer", "category", "scale", "features", "vertices", "zip_bytes", "version"]);
    META.layers.forEach(function (L) { rows.push([L.c, L.cat, L.s, L.f, L.v, L.b, L.ver]); });
    return rows;
  }
  if (which === "countries") {
    rows.push(["iso3", "name_en", "name_ar", "continent", "subregion", "wb_region", "income_group", "economy", "pop_est", "pop_year", "gdp_md", "gdp_year", "area_km2_10m", "area_km2_50m", "area_km2_110m", "vertices_10m", "vertices_50m", "vertices_110m", "places", "airports", "ports", "roads_km_published", "provinces"]);
    C10.forEach(function (c) {
      rows.push([c.iso, c.en, c.ar, c.cont, c.sub, c.reg, c.inc, c.econ, c.pop, c.py, c.gdp, c.gy, c.a10, c.a50 || "", c.a110 || "", c.v10, c.v50 || "", c.v110 || "",
        placesOf(c.iso).n, AP.by[c.iso] || 0, PT.by[c.iso] || 0, RD.by[c.iso] || 0, A1.by[c.iso] || 0]);
    });
    return rows;
  }
  if (which === "egypt") {
    rows.push(["layer", "feature", "value_1", "value_2", "value_3", "unit"]);
    PL.egy.forEach(function (p) { rows.push(["populated_places", p.n, p.pop, p.lon, p.lat, "people / lon / lat"]); });
    A1.egy.forEach(function (g) { rows.push(["admin_1", g.n, g.a, g.code, "", "km2"]); });
    AP.list.filter(function (a) { return a.iso === "EGY"; }).forEach(function (a) { rows.push(["airports", a.n, a.i, a.lon, a.lat, a.t]); });
    PT.list.filter(function (p) { return p.iso === "EGY"; }).forEach(function (p) { rows.push(["ports", p.n, "", p.lon, p.lat, ""]); });
    return rows;
  }
  if (which === "compare") {
    rows.push(["measure", "country", "value", "year", "unit"]);
    CMP.forEach(function (m) {
      FOCUS.forEach(function (iso) {
        var v = cmpValue(m.id, iso);
        rows.push([m.id, iso, v.v, v.year || "", m.unit_en]);
      });
    });
    return rows;
  }
  return rows;
}
function view() {
  switch (state.screen) {
    case "series": return viewSeries();
    case "compare": return viewCompare();
    case "map": return viewMap();
    case "simulate": return viewSimulate();
    case "analyses": return viewAnalyses();
    case "sources": return viewSources();
    default: return viewOverview();
  }
}
var ERRORS = [];
window.addEventListener("error", function (e) { ERRORS.push(String(e.message || e.error || "error")); });

function render() {
  renderHead();
  renderTabs();
  var v = el("view");
  v.innerHTML = view();
  renderFoot();
  if (state.screen === "analyses") {
    applyAnaFilter();
    var q = el("anaQ");
    if (q) q.addEventListener("input", function () { state.anaQ = q.value; applyAnaFilter(); });
    if (state.jump) {
      var card = el("a" + state.jump);
      if (card) setTimeout(function () { card.scrollIntoView({ block: "start" }); }, 30);
      state.jump = null;
    }
  }
  setHash();
}

/* ---------------- events ---------------- */
document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("[data-tab],[data-lang],[data-csv],[data-goto],[data-copy],[data-layer]") : null;
  if (!b) return;
  if (b.hasAttribute("data-tab")) { state.screen = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute("data-lang")) { setLang(b.getAttribute("data-lang")); return; }
  if (b.hasAttribute("data-layer")) {
    var k = b.getAttribute("data-layer");
    state.map[k] = !state.map[k];
    render();
    return;
  }
  if (b.hasAttribute("data-csv")) {
    var w = b.getAttribute("data-csv");
    csvDownload("natural-earth-" + w + "-" + new Date().toISOString().slice(0, 10) + ".csv", csvRows(w));
    return;
  }
  if (b.hasAttribute("data-goto")) {
    var n = b.getAttribute("data-goto");
    var card2 = el("a" + n);
    if (card2) card2.scrollIntoView({ block: "start" });
    return;
  }
  if (b.hasAttribute("data-copy")) {
    var nn = b.getAttribute("data-copy");
    var url = location.href.split("#")[0] + "#a" + nn;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(t("تم نسخ الرابط", "Link copied")); }, function () { toast(url); });
    else toast(url);
    return;
  }
});
document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (x.id === "famSel") { state.fam = x.value; render(); return; }
  if (x.id === "cmpSel") { state.cmp = x.value; render(); return; }
  if (x.id === "tolSel") { state.sim.tol = Number(x.value); render(); return; }
  if (x.id === "scaleSel") { state.sim.scale = Number(x.value); render(); return; }
  if (x.id === "targetIn") { state.sim.target = Math.max(20, Math.min(origEgypt().pts, Number(x.value) || 300)); render(); return; }
  if (x.id === "paperIn") { state.sim.paper = Math.max(2, Math.min(300, Number(x.value) || 20)); render(); return; }
  if (x.id === "airRatioIn") { state.sim.airRatio = Math.max(0, Math.min(20, Number(x.value) || 0)); render(); return; }
  if (x.id === "airCountIn") { state.sim.airCount = Math.max(0, Math.min(5000, Number(x.value) || 0)); render(); return; }
  if (x.id === "errTargetIn") { state.sim.err = Math.max(0.01, Math.min(50, Number(x.value) || 1)); render(); return; }
  if (x.hasAttribute("data-deflang")) { setDefLang(x.value); return; }
});
window.addEventListener("hashchange", function () { readHash(); render(); });

/* ---------------- boot ---------------- */
function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("ne.lang", LANG); }
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  if (dl) dl.addEventListener("change", function () { setDefLang(dl.value); });
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
function selfTest() {
  var rep = { errors: [], steps: 0, langs: {} };
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, details: 0, charts: 0, tables: 0, maps: 0 };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      var v = el("view");
      r.screens[id] = { chars: (v.textContent || "").length, charts: v.querySelectorAll("svg.chart").length, maps: v.querySelectorAll("svg.map").length,
        tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      r.charts += v.querySelectorAll("svg.chart").length;
      r.maps += v.querySelectorAll("svg.map").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    state.screen = "analyses"; render();
    r.formulas = 0; r.assumptions = 0; r.conclusions = 0; r.missing = [];
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      if (card && (card.textContent || "").length > 120) r.analyses++;
      r.details += card ? card.querySelectorAll("details.explain").length : 0;
      var nf = card ? card.querySelectorAll(".formula").length : 0;
      var na = card ? card.querySelectorAll(".cap").length : 0;
      var nc = card ? card.querySelectorAll(".concl").length : 0;
      r.formulas += nf; r.assumptions += na; r.conclusions += nc;
      if (!nf || !na || !nc) r.missing.push(a.n);
      var cp = card ? card.querySelector(".ana-link") : null;
      if (cp) { cp.click(); rep.steps++; }
      var go = document.querySelector('[data-goto="' + a.n + '"]');
      if (go) { go.click(); rep.steps++; }
    });
    document.querySelectorAll("details.explain").forEach(function (x) { x.open = true; rep.steps++; });
    var q = el("anaQ"); if (q) { q.value = t("مساحة", "area"); q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }
    state.screen = "series"; render();
    var fs = el("famSel"); if (fs) { fs.value = "rivers"; fs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    state.screen = "compare"; render();
    var cs = el("cmpSel"); if (cs) { cs.value = "pop"; cs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    state.screen = "map"; render();
    ["cities", "rivers", "labels"].forEach(function (k) {
      var b = document.querySelector('[data-layer="' + k + '"]');
      if (b) { b.click(); rep.steps++; }
    });
    state.screen = "simulate"; render();
    ["paperIn", "airRatioIn", "airCountIn", "errTargetIn"].forEach(function (id) {
      var inp = el(id);
      if (!inp) return;
      inp.value = id === "paperIn" ? "30" : id === "airRatioIn" ? "0.25" : id === "airCountIn" ? "25" : "2";
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      rep.steps++;
      inp = el(id);
      if (inp) { inp.value = id === "paperIn" ? "20" : id === "airRatioIn" ? "0.5" : id === "airCountIn" ? "20" : "1"; inp.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    });
    state.screen = "simulate"; render();
    var ts = el("tolSel"); if (ts) { ts.value = "15"; ts.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var ss = el("scaleSel"); if (ss) { ss.value = "10000000"; ss.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var ti = el("targetIn"); if (ti) { ti.value = "120"; ti.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    rep.langs[lg] = r;
  });
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, layers: META.layers.length, countries: C10.length };
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
boot();
})();
