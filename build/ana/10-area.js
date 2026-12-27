/* ============================================================================
   Section 1 — Area, border and shape (1–11)
   ========================================================================== */
sec("area", "المساحة والحدود", "Area and borders");
var L10 = "ne_10m_admin_0_countries", L50 = "ne_50m_admin_0_countries", L110 = "ne_110m_admin_0_countries";

function egyCentroid() {
  /* area-weighted centroid of Egypt's outer ring, planar in lon/lat */
  var r = GEO.egy[0], a = 0, cx = 0, cy = 0;
  for (var i = 0; i < r.length - 1; i++) {
    var f = r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
    a += f; cx += (r[i][0] + r[i + 1][0]) * f; cy += (r[i][1] + r[i + 1][1]) * f;
  }
  a = a / 2;
  return [cx / (6 * a), cy / (6 * a)];
}
function bboxAreaKm2(lat0, lat1, lon0, lon1) {
  var mid = (lat0 + lat1) / 2;
  return hav([lon0, mid], [lon1, mid]) * hav([(lon0 + lon1) / 2, lat0], [(lon0 + lon1) / 2, lat1]);
}

ana({ sec: "area", lays: [L10, L50, L110],
  t: ["مساحة مصر عند كل مقياس", "Egypt's area at each scale"],
  s: ["نفس البلد، ثلاثة ملفات، ثلاثة أرقام.", "One country, three files, three numbers."],
  ex: { what: ["بيحسب مساحة مصر من هندسة حدودها في كل ملف من الثلاثة، بنفس معادلة المساحة الكروية، ويقارن.",
               "It computes Egypt's area from its boundary geometry in each of the three files, with the same spherical formula, and compares them."],
        ana: ["زي ما تقيس طول ترابيزة بمسطرة قصيرة وبمسطرة طويلة: الفرق مش في الترابيزة، الفرق في المسطرة.",
              "Like measuring a table with a short ruler and a long one: the table did not change, the ruler did."],
        why: ["عشان تعرف قد إيه تقدر تعتمد على مساحة محسوبة من خريطة صغيرة، وتشوف إن الفرق بين 1:110م و1:10م مش نقطة صغيرة."] },
  run: function () {
    var a = C.EGY.a110, b = C.EGY.a50, c = C.EGY.a10;
    return {
      html: figs([[t("عند 1:110م", "At 1:110m"), fmt(a), t("كم²", "km²"), C.EGY.v110 + t(" نقطة", " points")],
                  [t("عند 1:50م", "At 1:50m"), fmt(b), t("كم²", "km²"), C.EGY.v50 + t(" نقطة", " points")],
                  [t("عند 1:10م", "At 1:10m"), fmt(c), t("كم²", "km²"), fmt(C.EGY.v10) + t(" نقطة", " points")],
                  [t("الفرق 110م − 10م", "Difference 110m − 10m"), sgn(a - c), t("كم²", "km²"), pct(((a - c) / c) * 100, 2)]]) +
        tbl([t("المقياس", "Scale"), t("المساحة (كم²)", "Area (km²)"), t("الفرق عن 1:10م", "Gap to 1:10m"), t("النسبة", "Share")],
          [["1:110m", fmt(a), sgn(a - c), pct(((a - c) / c) * 100, 2)], ["1:50m", fmt(b), sgn(b - c), pct(((b - c) / c) * 100, 2)], ["1:10m", fmt(c), "—", "—"]]),
      f: "area = |Σ (λi+1 − λi)(2 + sin φi + sin φi+1)| × R² / 2,  R = 6371.0088 km\n" +
         "1:110m = " + fmt(a) + " km²   1:50m = " + fmt(b) + " km²   1:10m = " + fmt(c) + " km²\n" +
         "(1:110m − 1:10m) ÷ 1:10m = " + (((a - c) / c) * 100).toFixed(3) + "%",
      as: t("الملفات الثلاثة بترسم نفس الحدود بدقة مختلفة، ومفيش ملف منها هو «الصح» بشكل مطلق: 1:10م هو الأدق بينهم، وده اللي البرنامج بيستخدمه كمرجع.",
            "The three files draw the same boundary at different fidelity, and none of them is absolutely 'right': 1:10m is the most detailed of the three, and the app uses it as the reference."),
      cn: t("مساحة مصر عند 1:110م " + fmt(a) + " كم²، وعند 1:10م " + fmt(c) + " كم²، أي فرق " + fmt(Math.abs(a - c)) +
            " كم² (" + pct(Math.abs(a - c) / c * 100, 2) + "). الفرق ده مش خطأ في البيانات: هو نتيجة حذف نقاط عند تصغير الخريطة.",
            "Egypt's area is " + fmt(a) + " km² at 1:110m and " + fmt(c) + " km² at 1:10m, a difference of " + fmt(Math.abs(a - c)) +
            " km² (" + pct(Math.abs(a - c) / c * 100, 2) + "). That difference is not an error in the data: it comes from points dropped when the map was generalised.")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["ترتيب مصر في المساحة بين دول العالم", "Egypt's rank by area among the world's countries"],
  s: ["بالمساحة المحسوبة من 1:10م، لكل الـ258 كائناً في الطبقة.", "By area computed from 1:10m, across all 258 features in the layer."],
  ex: { what: ["بيرتب كل الكائنات في طبقة 1:10م حسب المساحة المحسوبة، ويطلع ترتيب مصر، والفرق عن اللي قبلها واللي بعدها.",
               "It ranks every feature in the 1:10m layer by computed area and reports Egypt's position, with the gap to the country just above and just below."],
        ana: ["زي ترتيب في فصل دراسي: الرقم لوحده مش مهم، المهم موقعك من اللي فوقك واللي تحتك.",
              "Like a class ranking: your mark alone says little; your position against the one above and below says more."],
        why: ["عشان تعرف حجم مصر بالنسبة للعالم برقم واحد مفهوم، وتشوف إن الترتيب بيتحسب من شكل مرسوم مش من سجل رسمي."] },
  run: function () {
    var r = rankBy(function (c) { return c.a10; }, "EGY");
    var i = r.rows.findIndex(function (x) { return x.iso === "EGY"; });
    var up = i > 0 ? r.rows[i - 1] : null, dn = i < r.rows.length - 1 ? r.rows[i + 1] : null;
    return {
      html: figs([[t("الترتيب", "Rank"), String(r.me.rank), t("من " + r.total, "of " + r.total), "ne_10m_admin_0_countries"],
                  [t("مساحة مصر", "Egypt's area"), fmt(r.me.v), t("كم²", "km²"), "computed"],
                  [t("اللي فوقها", "Above"), up ? cname(up.iso) : "—", up ? fmt(up.v) + " km²" : "", up ? t("فرق ", "gap ") + fmt(up.v - r.me.v) : ""],
                  [t("اللي تحتها", "Below"), dn ? cname(dn.iso) : "—", dn ? fmt(dn.v) + " km²" : "", dn ? t("فرق ", "gap ") + fmt(r.me.v - dn.v) : ""]]),
      f: "rank(Egypt) = 1 + count(area > area(Egypt))\narea = " + fmt(r.me.v) + " km²  →  rank " + r.me.rank + " of " + r.total,
      as: t("الترتيب محسوب من المساحة المرسومة في 1:10م، وبيشمل كائنات مش دول (مناطق متنازع عليها وأقاليم تبع دول تانية)، فمش ترتيب دبلوماسي.",
            "The rank is computed from the area drawn at 1:10m and includes features that are not states (disputed areas and dependent territories), so it is not a diplomatic ranking."),
      cn: t("مصر في المرتبة " + r.me.rank + " من " + r.total + " بمساحة " + fmt(r.me.v) + " كم²" +
            (up ? "، أقل من " + cname(up.iso) + " بـ" + fmt(up.v - r.me.v) + " كم²" : "") +
            (dn ? " وأكبر من " + cname(dn.iso) + " بـ" + fmt(r.me.v - dn.v) + " كم²" : "") + ".",
            "Egypt ranks " + r.me.rank + " of " + r.total + " with " + fmt(r.me.v) + " km²" +
            (up ? ", " + fmt(up.v - r.me.v) + " km² less than " + cname(up.iso) : "") +
            (dn ? " and " + fmt(r.me.v - dn.v) + " km² more than " + cname(dn.iso) : "") + ".")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["حصة مصر من مساحة وسكان أفريقيا", "Egypt's share of Africa's area and population"],
  s: ["مقارنة بمجموع الدول الأفريقية في الطبقة.", "Against the total of African countries in the layer."],
  ex: { what: ["بيجمع مساحة وسكان كل الدول اللي قارتها في الطبقة أفريقيا، ويطلع نسبة مصر من المجموع.",
               "It sums the area and population of every country whose continent is Africa in the layer, and computes Egypt's share."],
        ana: ["زي ما تحسب نصيبك من فاتورة مشتركة: الرقم لوحده مالوش معنى من غير المجموع.",
              "Like working out your share of a shared bill: your number means nothing without the total."],
        why: ["عشان تعرف وزن مصر في القارة بالمساحة وبالسكان مع بعض — والاتنين مش بيتحركوا بنفس النسبة."] },
  run: function () {
    var af = C10.filter(function (c) { return c.cont === "Africa"; });
    var aT = sum(function (c) { return c.a10; }, af), pT = sum(function (c) { return c.pop; }, af);
    var aE = (C.EGY.a10 / aT) * 100, pE = (C.EGY.pop / pT) * 100;
    return {
      html: figs([[t("دول أفريقيا في الطبقة", "African countries in the layer"), String(af.length), "", "ne_10m_admin_0_countries"],
                  [t("مساحة أفريقيا", "Africa's area"), fmt(aT), t("كم²", "km²"), t("مجموع ", "sum of ") + af.length],
                  [t("حصة مصر من المساحة", "Egypt's area share"), pct(aE, 2), "", fmt(C.EGY.a10) + " km²"],
                  [t("حصة مصر من السكان", "Egypt's population share"), pct(pE, 2), "", big(C.EGY.pop) + " · " + C.EGY.py]]) +
        cap(t("سكان أفريقيا هنا مجموع تقديرات Natural Earth لكل دولة بسنتها، مش رقم واحد منشور للقارة. 232 دولة من 258 بسنة 2019، والباقي أقدم.",
              "Africa's population here is the sum of Natural Earth's per-country estimates, each with its own year, not a single published continental figure. 232 of 258 countries carry 2019; the rest are older.")),
      f: "Egypt share = Egypt ÷ Σ(African countries)\narea: " + fmt(C.EGY.a10) + " ÷ " + fmt(aT) + " = " + aE.toFixed(3) + "%\n" +
         "population: " + fmt(C.EGY.pop) + " ÷ " + fmt(pT) + " = " + pE.toFixed(3) + "%",
      as: t("مجموع السكان بيجمع سنين مختلفة (2019 لغالبية الدول، وأقدم لقليل منها)، فالنسبة تقريبية ومش رقم إحصائي رسمي.",
            "The population total adds different years together (2019 for most countries, older for a few), so the share is approximate and not an official statistical figure."),
      cn: t("مصر بتشكل " + pct(aE, 2) + " من مساحة أفريقيا و" + pct(pE, 2) + " من سكانها في الطبقة: نصيبها من السكان أكبر من نصيبها من المساحة، يعني كثافتها أعلى من متوسط القارة.",
            "Egypt holds " + pct(aE, 2) + " of Africa's area and " + pct(pE, 2) + " of its population in the layer: its population share is larger than its area share, meaning it is denser than the continental average.")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["حصة مصر من إقليم الشرق الأوسط وشمال أفريقيا", "Egypt's share of the Middle East and North Africa"],
  s: ["حسب تصنيف إقليم البنك الدولي المسجل في الطبقة.", "Using the World Bank region recorded in the layer."],
  ex: { what: ["بيجمع كل الدول اللي إقليمها في الطبقة «الشرق الأوسط وشمال أفريقيا»، ويطلع نصيب مصر مساحة وسكاناً.",
               "It totals every country whose region in the layer is 'Middle East & North Africa' and computes Egypt's share of area and population."],
        ana: ["زي ما تقسم كيكة على مجموعة معروفة: النسبة بتتغير حسب مين في المجموعة.",
              "Like splitting a cake among a known group: the share changes with who is in the group."],
        why: ["عشان تعرف إن «الإقليم» تعريف إداري مش جغرافي، والمجموعة نفسها بتتغير من مؤسسة لمؤسسة."] },
  run: function () {
    var m = C10.filter(function (c) { return c.reg === "Middle East & North Africa"; });
    var aT = sum(function (c) { return c.a10; }, m), pT = sum(function (c) { return c.pop; }, m);
    return {
      html: figs([[t("دول الإقليم", "Countries in the region"), String(m.length), "", "REGION_WB = MENA"],
                  [t("مساحة الإقليم", "Region area"), fmt(aT), t("كم²", "km²"), ""],
                  [t("حصة مصر مساحة", "Egypt, area share"), pct((C.EGY.a10 / aT) * 100, 2), "", ""],
                  [t("حصة مصر سكاناً", "Egypt, population share"), pct((C.EGY.pop / pT) * 100, 2), "", ""]]) +
        tbl([t("الدولة", "Country"), t("المساحة (كم²)", "Area (km²)"), t("السكان", "Population"), t("سنة السكان", "Population year")],
          m.slice().sort(function (x, y) { return y.a10 - x.a10; }).slice(0, 6).map(function (c) {
            return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" }, fmt(c.a10), big(c.pop), String(c.py)];
          })),
      f: "share = Egypt ÷ Σ(MENA countries)\narea: " + fmt(C.EGY.a10) + " ÷ " + fmt(aT) + " = " + ((C.EGY.a10 / aT) * 100).toFixed(2) + "%\n" +
         "population: " + fmt(C.EGY.pop) + " ÷ " + fmt(pT) + " = " + ((C.EGY.pop / pT) * 100).toFixed(2) + "%",
      as: t("المجموعة هي اللي Natural Earth بتسميها MENA، ومش بالضرورة نفس مجموعة أي تقرير تاني. الجزائر وإيران مش في المجموعة دي، وده بيغيّر النسبة.",
            "The group is what Natural Earth labels MENA, not necessarily the group in any other report. Algeria and Iran are not in it, which changes the share."),
      cn: t("مصر " + pct((C.EGY.a10 / aT) * 100, 2) + " من مساحة الإقليم و" + pct((C.EGY.pop / pT) * 100, 2) + " من سكانه في الطبقة. النسبة دي مربوطة بتعريف الإقليم، فمش رقم مطلق.",
            "Egypt holds " + pct((C.EGY.a10 / aT) * 100, 2) + " of the region's area and " + pct((C.EGY.pop / pT) * 100, 2) + " of its population in the layer. That share is tied to the region definition, so it is not an absolute figure.")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["أبعاد مصر: من الشمال للجنوب ومن الشرق للغرب", "Egypt's extent: north to south and east to west"],
  s: ["المسافة بالكيلومتر بين أقصى نقطتين على المحورين، ومساحة المستطيل المحيط.", "The distance in kilometres between the extreme points on each axis, and the bounding rectangle's area."],
  ex: { what: ["بياخد أقصى وأدنى خط عرض وخط طول من حدود مصر، ويحسب المسافة بينهم بالكيلومتر، ومساحة المستطيل اللي بيحيط بالبلد، ويقارنها بمساحتها الحقيقية.",
               "It takes the extreme latitudes and longitudes of Egypt's boundary, converts the spans to kilometres, computes the bounding rectangle's area and compares it with the country's real area."],
        ana: ["زي ما تحط صورة في إطار مستطيل: الإطار أكبر من الصورة، والنسبة بينهم بتقول شكل الصورة قد إيه «مليان».",
              "Like putting a picture in a rectangular frame: the frame is bigger than the picture, and the ratio says how well the picture fills it."],
        why: ["عشان تعرف إن مصر شكلها قريب من المستطيل، وده بيفسر ليه الخرائط بتعرضها كتلة واحدة تقريباً مربعة."] },
  run: function () {
    var bbA = bboxAreaKm2(EXT.lat_min, EXT.lat_max, EXT.lon_min, EXT.lon_max);
    var fill = (C.EGY.a10 / bbA) * 100;
    return {
      html: figs([[t("من الشمال للجنوب", "North to south"), fmt(EXT.ns_km), t("كم", "km"), EXT.lat_min + "° → " + EXT.lat_max + "°"],
                  [t("من الشرق للغرب", "East to west"), fmt(EXT.ew_km), t("كم", "km"), EXT.lon_min + "° → " + EXT.lon_max + "°"],
                  [t("مساحة المستطيل المحيط", "Bounding rectangle"), fmt(bbA), t("كم²", "km²"), t("من الإحداثيات", "from coordinates")],
                  [t("نسبة الامتلاء", "Fill ratio"), pct(fill, 1), "", t("المساحة ÷ المستطيل", "area ÷ rectangle")]]),
      f: "span_km = haversine(extreme points)\nrectangle = span_EW × span_NS = " + fmt(EXT.ew_km) + " × " + fmt(EXT.ns_km) + " = " + fmt(bbA) + " km²\n" +
         "fill = " + fmt(C.EGY.a10) + " ÷ " + fmt(bbA) + " = " + fill.toFixed(2) + "%",
      as: t("الأبعاد محسوبة بين أقصى نقطة في الملف (في 1:10م)، ومش بين مدينتين. المسافة على المحور الشمالي-الجنوبي محسوبة على خط طول واحد، فهي أقل من المسافة الحقيقية لو الحدود مايلة.",
            "The spans are measured between the extreme points in the file (at 1:10m), not between two cities. The north-south distance is measured along one meridian, so it is shorter than the true distance if the boundary is slanted."),
      cn: t("مصر بتشغل " + pct(fill, 1) + " من المستطيل المحيط بيها، وده امتلاء عالي: الشكل قريب من مستطيل، وأبعاده " + fmt(EXT.ns_km) + " كم شمال-جنوب و" + fmt(EXT.ew_km) + " كم شرق-غرب.",
            "Egypt fills " + pct(fill, 1) + " of its bounding rectangle, a high fill: the shape is close to a rectangle, " + fmt(EXT.ns_km) + " km north to south and " + fmt(EXT.ew_km) + " km east to west.")
    };
  }});

ana({ sec: "area", lays: [L110, L50, L10],
  t: ["طول حدود مصر عند كل مقياس", "Egypt's boundary length at each scale"],
  s: ["محيط الحدود المحسوب من النقاط، وزيادته مع التفصيل.", "The perimeter computed from the points, and how it grows with detail."],
  ex: { what: ["بيحسب مجموع المسافات بين كل نقطتين متتاليتين على حدود مصر في كل مقياس، ويقارن.",
               "It sums the distances between consecutive points along Egypt's boundary at each scale, and compares them."],
        ana: ["زي ما تلف على حيطة بإيدك: كل ما تدقق في التعريجات، كل ما تحتاج وقت وطول أكتر.",
              "Like tracing a wall with your finger: the more carefully you follow every bump, the longer the path."],
        why: ["عشان تعرف إن «طول الحدود» مش رقم ثابت في الطبيعة: هو نتيجة قياس، وبيتغير مع المقياس اللي بتقيس بيه."] },
  run: function () {
    return {
      html: figs([[t("1:110م", "1:110m"), fmt(EXT.p110), t("كم", "km"), C.EGY.v110 + t(" نقطة", " points")],
                  [t("1:50م", "1:50m"), fmt(EXT.p50), t("كم", "km"), C.EGY.v50 + t(" نقطة", " points")],
                  [t("1:10م", "1:10m"), fmt(EXT.p10), t("كم", "km"), fmt(C.EGY.v10) + t(" نقطة", " points")],
                  [t("الزيادة 110م→10م", "Growth 110m→10m"), pct((EXT.p10 / EXT.p110 - 1) * 100, 1), "", sgn(EXT.p10 - EXT.p110) + " km"]]) +
        tbl([t("المقياس", "Scale"), t("المحيط (كم)", "Perimeter (km)"), t("نقاط", "Points"), t("متوسط المسافة بين نقطتين (كم)", "Mean point spacing (km)")],
          [["1:110m", fmt(EXT.p110), C.EGY.v110, fmt(EXT.p110 / C.EGY.v110, 1)],
           ["1:50m", fmt(EXT.p50), C.EGY.v50, fmt(EXT.p50 / C.EGY.v50, 1)],
           ["1:10m", fmt(EXT.p10), fmt(C.EGY.v10), fmt(EXT.p10 / C.EGY.v10, 1)]]),
      f: "perimeter = Σ haversine(point_i, point_i+1)\n1:110m = " + fmt(EXT.p110) + " km   1:50m = " + fmt(EXT.p50) + " km   1:10m = " + fmt(EXT.p10) + " km\n" +
         "1:10m ÷ 1:110m = " + (EXT.p10 / EXT.p110).toFixed(2) + "×",
      as: t("المحيط بيشمل حدود مصر البرية والبحرية مع بعض، ومش بيفرّق بينهم. متوسط المسافة بين نقطتين بيقول قد إيه الخط «ناعم» في كل مقياس.",
            "The perimeter includes Egypt's land and sea boundary together and does not separate them. The mean point spacing says how smooth the line is at each scale."),
      cn: t("حدود مصر طولها " + fmt(EXT.p110) + " كم عند 1:110م و" + fmt(EXT.p10) + " كم عند 1:10م، أي " + (EXT.p10 / EXT.p110).toFixed(2) + " ضعف. الزيادة دي مش خطأ: هي التفاصيل اللي بتختفي عند التصغير.",
            "Egypt's boundary measures " + fmt(EXT.p110) + " km at 1:110m and " + fmt(EXT.p10) + " km at 1:10m, " + (EXT.p10 / EXT.p110).toFixed(2) + " times longer. The growth is not an error: it is the detail that disappears when the map is generalised.")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["نقاط حدود مصر: كام نقطة وكام كيلومتر لكل نقطة", "Egypt's boundary points: how many, and kilometres per point"],
  s: ["كثافة النقاط على الخط، ومقارنتها بالمقاييس التانية.", "Point density along the line, compared across scales."],
  ex: { what: ["بيحسب عدد النقاط اللي بترسم حدود مصر، ويقسم طول الحدود على العدد عشان يطلع متوسط المسافة بين كل نقطتين.",
               "It counts the points that draw Egypt's boundary and divides the boundary length by that count to get the average spacing between points."],
        ana: ["زي عدد الخرزات في عقد: كل ما الخرز يبقى أكتر، كل ما العقد يلف على التفاصيل أدق.",
              "Like beads on a necklace: the more beads, the more closely the necklace follows the detail."],
        why: ["عشان تعرف حجم الملف اللي هتحمله: النقاط هي اللي بتحدد حجم البيانات، مش عدد الدول."] },
  run: function () {
    var per = EXT.p10 / C.EGY.v10;
    return {
      html: figs([[t("نقاط 1:110م", "Points at 1:110m"), String(C.EGY.v110), t("نقطة", "points"), fmt(EXT.p110 / C.EGY.v110, 1) + t(" كم بين كل نقطتين", " km apart")],
                  [t("نقاط 1:50م", "Points at 1:50m"), String(C.EGY.v50), t("نقطة", "points"), fmt(EXT.p50 / C.EGY.v50, 1) + t(" كم", " km")],
                  [t("نقاط 1:10م", "Points at 1:10m"), fmt(C.EGY.v10), t("نقطة", "points"), fmt(per, 2) + t(" كم", " km")],
                  [t("الزيادة 110م→10م", "Growth 110m→10m"), fmt(C.EGY.v10 / C.EGY.v110) + "×", "", t("في عدد النقاط", "in point count")]]),
      f: "spacing = perimeter ÷ points\n1:10m: " + fmt(EXT.p10) + " km ÷ " + fmt(C.EGY.v10) + " = " + per.toFixed(3) + " km per point",
      as: t("عدد النقاط هو اللي بيرسم الشكل، ومش كل نقطة ليها معنى جغرافي: بعضها نقاط تحكم اتحطت لتثبيت الانحناء.",
            "The points are what draws the shape, and not every point carries geographic meaning: some are control points placed to hold the curve."),
      cn: t("حدود مصر مرسومة بـ" + fmt(C.EGY.v10) + " نقطة عند 1:10م، بمتوسط " + fmt(per, 2) + " كم بين كل نقطتين، مقابل " + fmt(EXT.p110 / C.EGY.v110, 1) + " كم عند 1:110م. الفرق ده هو اللي بيخلي ملف 1:10م أكبر بكتير.",
            "Egypt's boundary is drawn with " + fmt(C.EGY.v10) + " points at 1:10m, averaging " + fmt(per, 2) + " km between points, against " + fmt(EXT.p110 / C.EGY.v110, 1) + " km at 1:110m. That difference is what makes the 1:10m file so much larger.")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["جيران مصر: مين بيلامسها فعلاً", "Egypt's neighbours: who actually touches it"],
  s: ["محسوب من الهندسة: كل كائن بيلامس حدود مصر بنقطة مشتركة.", "Computed from geometry: every feature sharing a point with Egypt's boundary."],
  ex: { what: ["بيختبر كل كائن في طبقة 1:10م ويشوف إذا كان بيلامس حدود مصر (نقطة مشتركة على مسافة أقل من 1.5 كم)، ويطلع القائمة.",
               "It tests every feature in the 1:10m layer and checks whether it touches Egypt's boundary (a shared point within 1.5 km), then lists the matches."],
        ana: ["زي ما تعرف جيران الشقة من الحيطة المشتركة، مش من قرب الباب.",
              "Like knowing an apartment's neighbours from the shared wall, not from how close their door is."],
        why: ["عشان تعرف مين له حدود برية مع مصر فعلاً، ومين مجرد قريب. الطبقة فيها مناطق مش دول (زي بئر طويل) وبتظهر في الاختبار."] },
  run: function () {
    var states = NB.filter(function (n) { return n.iso !== "BRT"; });
    var rows = NB.map(function (n) {
      var c = C[n.iso];
      return [{ html: "<b>" + esc(cname(n.iso)) + "</b>" }, esc(n.iso), c ? fmt(c.a10) : "—", c ? big(c.pop) : "—",
        n.iso === "BRT" ? t("منطقة غير محتلة (مش دولة)", "unclaimed territory (not a state)") : (c && c.typ ? esc(c.typ) : "")];
    });
    return {
      html: figs([[t("كائنات بتلامس مصر", "Features touching Egypt"), String(NB.length), "", "1:10m"],
                  [t("منها دول", "of which states"), String(states.length), "", t("بئر طويل مش دولة", "Bir Tawil is not a state")],
                  [t("أكبر جار", "Largest neighbour"), C.SDN ? cname("SDN") : "—", C.SDN ? fmt(C.SDN.a10) + " km²" : "", ""],
                  [t("أصغر جار", "Smallest neighbour"), C.PSX ? cname("PSX") : "—", C.PSX ? fmt(C.PSX.a10) + " km²" : "", ""]]) +
        tbl([t("الكائن", "Feature"), t("الكود", "Code"), t("المساحة (كم²)", "Area (km²)"), t("السكان", "Population"), t("النوع", "Type")], rows),
      f: "neighbour = min distance(vertex_A, vertex_B) < 1.5 km over bbox-adjacent pairs\nfound: " + NB.map(function (n) { return n.iso; }).join(", "),
      as: t("الاختبار بيدور على نقاط مشتركة بين المضلعات. الحدود البحرية مش بتتحسب، فالسعودية (حد بحري في البحر الأحمر) مش ظاهرة كجار.",
            "The test looks for shared points between polygons. Maritime boundaries are not counted, so Saudi Arabia (a Red Sea maritime border) does not appear as a neighbour."),
      cn: t("مصر ليها حدود برية مع " + states.length + " دول: " + states.map(function (n) { return cname(n.iso); }).join("، ") +
            "، بالإضافة لبئر طويل اللي مش دولة. أكبر جار مساحة " + (C.SDN ? cname("SDN") + " بـ" + fmt(C.SDN.a10) + " كم²" : "") + ".",
            "Egypt has land borders with " + states.length + " states: " + states.map(function (n) { return cname(n.iso); }).join(", ") +
            ", plus Bir Tawil, which is not a state. The largest neighbour by area is " + (C.SDN ? cname("SDN") + " at " + fmt(C.SDN.a10) + " km²" : "") + ".")
    };
  }});

ana({ sec: "area", lays: [L10],
  t: ["نقطة اسم مصر مقابل مركزها الهندسي", "Egypt's label point against its geometric centre"],
  s: ["المسافة بين النقطة اللي الخريطة بتحط عليها الاسم، ومركز الشكل المحسوب.", "The distance between the point the map puts the name on and the computed centre of the shape."],
  ex: { what: ["بيحسب مركز شكل مصر (مركز الثقل الهندسي)، ويقيس بعده عن نقطة التسمية اللي Natural Earth مخزّنة في الطبقة.",
               "It computes the centre of Egypt's shape (its area centroid) and measures how far it sits from the label point Natural Earth stores in the layer."],
        ana: ["زي ما تحط اسم صورة على الحيطة: لو حطيته في النص مظبوط، باين؛ لو حطيته على جنب، الناس بتدور عليه.",
              "Like placing a picture's label on a wall: centred it reads at once; off to one side, people hunt for it."],
        why: ["عشان تعرف إن نقطة التسمية قرار رسم خرائط مش مركز جغرافي: هي اتحطت عشان الاسم يبان في مكان فاضي، مش عشانها مركز البلد."] },
  run: function () {
    var c0 = egyCentroid();
    var d = hav(c0, [C.EGY.lon, C.EGY.lat]);
    return {
      html: figs([[t("مركز الشكل", "Shape centre"), fmt(c0[0], 2) + "°, " + fmt(c0[1], 2) + "°", "", t("مركز المساحة", "area centroid")],
                  [t("نقطة التسمية", "Label point"), C.EGY.lon + "°, " + C.EGY.lat + "°", "", "LABEL_X / LABEL_Y"],
                  [t("المسافة بينهم", "Distance"), fmt(d), t("كم", "km"), ""],
                  [t("الاتجاه", "Direction"), d > 0 ? t("ناحية الشمال", "northward") : "—", "", t("التسمية فوق المركز", "label above centre")]]),
      f: "centroid = Σ(xi·Ai) ÷ Σ(Ai) over the outer ring (planar in lon/lat)\ndistance = haversine(centroid, label point) = " + fmt(d) + " km",
      as: t("المركز محسوب بمعادلة المضلع في مستوى خطوط الطول والعرض، مش على سطح كروي، فممكن يفرق كيلومترات قليلة عن المركز الحقيقي.",
            "The centre is computed with the planar polygon formula in longitude/latitude, not on the sphere, so it can differ by a few kilometres from the true centre."),
      cn: t("نقطة التسمية على بعد " + fmt(d) + " كم من مركز شكل مصر. الفرق مش خطأ: نقطة التسمية اتحطت للعرض، عشان الاسم مايتغطاش بالخطوط.",
            "The label point sits " + fmt(d) + " km from the centre of Egypt's shape. The gap is not an error: the label point is placed for display, so the name does not collide with lines.")
    };
  }});

ana({ sec: "area", lays: [L110, L10],
  t: ["خطأ المساحة عند التصغير: مصر والدول الست", "Area error from generalisation: Egypt and the six"],
  s: ["الفرق بين المساحة عند 1:110م والمساحة عند 1:10م، كنسبة.", "The gap between the 1:110m area and the 1:10m area, as a share."],
  ex: { what: ["بيحسب لكل دولة نسبة الفرق بين مساحتها عند 1:110م ومساحتها عند 1:10م، ويقارن الست دول ببعض.",
               "For each country it computes the percentage gap between its 1:110m area and its 1:10m area, and compares the six."],
        ana: ["زي ما توزن حاجة بميزان تقريبي وبميزان دقيق: الفرق مش في الحاجة، في الميزان.",
              "Like weighing something on a rough scale and a precise one: the object did not change, the scale did."],
        why: ["عشان تعرف أي دولة بيتأثر شكلها أكتر بالتصغير — وده بيفرق لما تحسب كثافة أو نصيب من مساحة."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var a = areaOf(iso, "110m"), b = areaOf(iso, "10m");
      return { iso: iso, a: a, b: b, e: a && b ? ((a - b) / b) * 100 : null };
    });
    var worst = rows.slice().sort(function (x, y) { return Math.abs(y.e) - Math.abs(x.e); })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("1:110م", "1:110m"), t("1:10م", "1:10m"), t("الفرق (كم²)", "Gap (km²)"), t("النسبة", "Share")],
        rows.map(function (r) {
          return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.a), fmt(r.b), sgn(r.a - r.b), pct(r.e, 2)];
        })) + cap(t("الفرق محسوب بنفس معادلة المساحة في المقياسين، فكل الفرق ناتج عن حذف نقاط، مش عن تغيير طريقة الحساب.",
          "The gap uses the same area formula at both scales, so all of it comes from dropped points, not from a change of method.")),
      f: "error = (area_110m − area_10m) ÷ area_10m × 100\n" + FOCUS.map(function (iso) {
        return iso + ": (" + fmt(areaOf(iso, "110m")) + " − " + fmt(areaOf(iso, "10m")) + ") ÷ " + fmt(areaOf(iso, "10m")) + " = " + (((areaOf(iso, "110m") - areaOf(iso, "10m")) / areaOf(iso, "10m")) * 100).toFixed(3) + "%";
      }).join("\n"),
      as: t("المقارنة بين مقياسين من نفس المصدر. لو قارنت مع مساحة منشورة من مصدر تاني (زي البنك الدولي)، الفرق هيبقى فيه جزء تاني من اختلاف تعريف المساحة نفسها (مياه داخلية مثلاً).",
            "The comparison is between two scales from the same source. Against an area published by another source (the World Bank, for instance), part of the gap would come from a different definition of area, internal water for example."),
      cn: t("أكبر فرق في الست دول عند " + cname(worst.iso) + " بنسبة " + pct(worst.e, 2) + "، ومصر فرقها " +
            pct(((areaOf("EGY", "110m") - areaOf("EGY", "10m")) / areaOf("EGY", "10m")) * 100, 2) + ". كل ما البلد شكله معقد أكتر (سواحل، جزر، خلجان)، كل ما التصغير بيغلط فيه أكتر.",
            "The largest gap among the six is " + cname(worst.iso) + " at " + pct(worst.e, 2) + ", while Egypt's is " +
            pct(((areaOf("EGY", "110m") - areaOf("EGY", "10m")) / areaOf("EGY", "10m")) * 100, 2) + ". The more intricate a country's shape (coasts, islands, gulfs), the more generalisation distorts it.")
    };
  }});

ana({ sec: "area", lays: [L110, L10],
  t: ["خطأ المساحة في كل دول العالم", "Area error across every country"],
  s: ["الوسيط وأسوأ خمس حالات عند 1:110م مقابل 1:10م.", "The median and the five worst cases at 1:110m against 1:10m."],
  ex: { what: ["بيحسب خطأ المساحة لكل كائن عنده مقياسين، ويطلع الوسيط وأسوأ الحالات، ويرسم العلاقة بين حجم الخطأ وعدد النقاط.",
               "It computes the area error for every feature present at both scales, then reports the median, the worst cases, and plots error against point count."],
        ana: ["زي ما تقارن صور كتير بجودة منخفضة وعالية: أغلب الصور الفرق فيها بسيط، وقليل منها بيتشوه بشكل واضح.",
              "Like comparing many photos at low and high quality: most differ a little, a few distort badly."],
        why: ["عشان تعرف إن الوسيط مخبّي حالات شاذة: دولة زي جزر فوكلاند بيوصل خطؤها لأكتر من 1000%، والوسيط 2% بس."] },
  run: function () {
    var arr = C10.filter(function (c) { return c.a110 && c.a10; }).map(function (c) {
      return { iso: c.iso, e: Math.abs(((c.a110 - c.a10) / c.a10) * 100), a10: c.a10, v10: c.v10, v110: c.v110 };
    });
    var med = median(arr.map(function (x) { return x.e; }));
    var worst = arr.slice().sort(function (x, y) { return y.e - x.e; }).slice(0, 5);
    var pts = arr.map(function (x) { return [x.v10, Math.min(60, x.e), cname(x.iso) + ": " + x.e.toFixed(1) + "%", 3, x.iso === "EGY" ? "#8c2f39" : "#0d6b62"]; });
    return {
      html: figs([[t("كائنات عند المقياسين", "Features at both scales"), String(arr.length), "", ""],
                  [t("وسيط الخطأ", "Median error"), pct(med, 2), "", t("نصف الدول أقل من كده", "half the countries are below")],
                  [t("أكبر خطأ", "Largest error"), pct(worst[0].e, 1), "", cname(worst[0].iso)],
                  [t("خطأ مصر", "Egypt's error"), pct(arr.filter(function (x) { return x.iso === "EGY"; })[0].e, 2), "", ""]]) +
        tbl([t("الدولة", "Country"), t("1:10م (كم²)", "1:10m (km²)"), t("1:110م (كم²)", "1:110m (km²)"), t("الخطأ", "Error")],
          worst.map(function (x) {
            var c = C[x.iso];
            return [{ html: "<b>" + esc(cname(x.iso)) + "</b>" }, fmt(c.a10), fmt(c.a110), pct(x.e, 1)];
          })) +
        svgScatter(pts, { aria: t("الخطأ مقابل عدد النقاط", "Error against point count") }) +
        cap(t("المحور الأفقي: عدد نقاط الدولة عند 1:10م. المحور الرأسي: نسبة خطأ المساحة عند 1:110م (مقطوعة عند 60% عشان الرسم يبان). النقطة الحمراء هي مصر.",
          "Horizontal axis: the country's point count at 1:10m. Vertical axis: the area error at 1:110m, capped at 60% so the plot stays readable. The red point is Egypt.")),
      f: "error = |area_110m − area_10m| ÷ area_10m × 100\nmedian over " + arr.length + " features = " + med.toFixed(2) + "%",
      as: t("الخطأ محسوب مقابل 1:10م كمرجع، ومش مقابل مساحة رسمية منشورة. الدول الصغيرة جداً والممتدة على خط التاريخ بتطلع أخطاء كبيرة جداً لأن مضلعها في 1:110م ممكن يبقى شكل تخطيطي بسيط.",
            "The error is measured against 1:10m as the reference, not against an official published area. Very small countries and ones spanning the date line show huge errors because their 1:110m polygon can be a crude sketch."),
      cn: t("وسيط خطأ المساحة عند التصغير من 1:10م لـ1:110م " + pct(med, 2) + "، لكن أسوأ خمس حالات بتوصل لـ" + pct(worst[0].e, 1) +
            " (" + cname(worst[0].iso) + "). الوسيط بيوصف الحالة العادية، ومش بيحمي من الحالات الشاذة.",
            "The median area error from 1:10m to 1:110m is " + pct(med, 2) + ", but the five worst cases reach " + pct(worst[0].e, 1) +
            " (" + cname(worst[0].iso) + "). The median describes the typical case and does not protect against the outliers.")
    };
  }});
