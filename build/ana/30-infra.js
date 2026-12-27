/* ============================================================================
   Section 3 — Infrastructure, water and administration (24–33)
   ========================================================================== */
sec("infra", "البنية والموارد والإدارة", "Infrastructure, water and administration");
var LA = "ne_10m_airports", LPo = "ne_10m_ports", LL = "ne_10m_lakes", LR = "ne_10m_rivers_lake_centerlines",
    L1 = "ne_10m_admin_1_states_provinces", LU = "ne_10m_urban_areas", LC = "ne_10m_coastline", LRo = "ne_10m_roads";

ana({ sec: "infra", lays: [LA],
  t: ["المطارات في مصر: العدد والأنواع", "Egypt's airports: how many and what kind"],
  s: ["عدّ نقاط المطارات المصنّفة، وأسماء المطارات الرئيسية.", "A count of classified airport points, and the names of the major ones."],
  ex: { what: ["بيعد نقاط المطارات اللي وقعت جوه حدود مصر في الطبقة، ويصنّفها حسب نوعها، ويسمّي المطارات الرئيسية.",
               "It counts airport points falling inside Egypt's boundary in the layer, groups them by type and names the major ones."],
        ana: ["زي ما تعد محطات القطر على خريطة: العدد بيقول التغطية، مش عدد الرحلات.",
              "Like counting train stations on a map: the count shows coverage, not the number of journeys."],
        why: ["عشان تعرف إن الطبقة دي مختارة: 8 مطارات لمصر مش كل مطاراتها. الرقم بيوصف الخريطة، مش البلد."] },
  run: function () {
    var eg = AP.list.filter(function (a) { return a.iso === "EGY"; });
    var types = {};
    eg.forEach(function (a) { types[a.t] = (types[a.t] || 0) + 1; });
    var major = eg.filter(function (a) { return a.t.indexOf("major") >= 0; });
    return {
      html: figs([[t("مطارات في الطبقة", "Airports in the layer"), String(eg.length), "", "point-in-polygon, 1:10m"],
                  [t("رئيسية", "Major"), String(major.length), "", major.map(function (a) { return a.n; }).join(" · ")],
                  [t("متوسطة", "Mid"), String(types.mid || 0), "", ""],
                  [t("نسبة الرئيسية", "Major share"), pct((major.length / eg.length) * 100, 0), "", ""]]) +
        tbl([t("المطار", "Airport"), t("النوع", "Type"), t("IATA", "IATA"), t("الإحداثيات", "Coordinates")],
          eg.map(function (a) { return [{ html: "<b>" + esc(a.n) + "</b>" }, esc(a.t), esc(a.i || "—"), a.lat + ", " + a.lon]; })),
      f: "airports = count(points inside Egypt polygon)\n" + eg.map(function (a) { return a.n + " (" + a.t + ")"; }).join("\n"),
      as: t("الاختبار بيدور على النقطة جوه مضلع مصر عند 1:10م. مطار على الساحل ممكن تقع نقطته في البحر فيطلع بره العدّ، وده بيحصل فعلاً في طبقة المواني (شوف التحليل 26).",
            "The test checks whether the point falls inside Egypt's 1:10m polygon. An airport right on the coast can have its point in the sea and drop out of the count, which does happen in the ports layer (see analysis 26)."),
      cn: t("الطبقة فيها " + eg.length + " مطاراً جوه مصر، منها " + major.length + " رئيسي (" + major.map(function (a) { return a.n; }).join(" و") +
            "). العدد ده أصغر بكتير من مطارات مصر الحقيقية، لأن الطبقة مختارة لخريطة عامة.",
            "The layer holds " + eg.length + " airports inside Egypt, of which " + major.length + " are major (" + major.map(function (a) { return a.n; }).join(" and ") +
            "). That is far below Egypt's real airport count, because the layer is a general-map selection.")
    };
  }});

ana({ sec: "infra", lays: [LA, L10],
  t: ["المطارات لكل مليون نسمة ولكل ألف كم²", "Airports per million people and per thousand km²"],
  s: ["نفس العدد مقسوم على السكان والمساحة، للست دول.", "The same count divided by population and by area, for the six."],
  ex: { what: ["بياخد عدد المطارات في كل دولة ويقسمه على السكان مرة وعلى المساحة مرة، ويقارن.",
               "It takes each country's airport count and divides it by population once and by area once, then compares."],
        ana: ["زي ما تقيس عدد محطات البنزين لكل ألف عربية ولكل كيلومتر طريق: الرقم بيتغير حسب اللي بتقسم عليه.",
              "Like measuring petrol stations per thousand cars and per kilometre of road: the number changes with the denominator."],
        why: ["عشان تعرف إن الترتيب بيتقلب حسب المقام: دولة كبيرة قليلة السكان بتطلع عالية لكل نسمة وواطية لكل كيلومتر."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var n = AP.by[iso] || 0;
      return { iso: iso, n: n, perM: n / (C[iso].pop / 1e6), perK: n / (C[iso].a10 / 1000) };
    });
    return {
      html: tbl([t("الدولة", "Country"), t("مطارات", "Airports"), t("لكل مليون نسمة", "Per million people"), t("لكل 1000 كم²", "Per 1,000 km²")],
        rows.map(function (r) {
          return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, String(r.n), fmt(r.perM, 2), fmt(r.perK, 4)];
        })) +
        figs([[t("أعلى لكل نسمة", "Highest per person"), cname(rows.slice().sort(function (a, b) { return b.perM - a.perM; })[0].iso), "", ""],
              [t("أعلى لكل مساحة", "Highest per area"), cname(rows.slice().sort(function (a, b) { return b.perK - a.perK; })[0].iso), "", ""],
              [t("مصر لكل مليون", "Egypt per million"), fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].perM, 2), "", ""],
              [t("مصر لكل 1000 كم²", "Egypt per 1,000 km²"), fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].perK, 4), "", ""]]),
      f: "per million = airports ÷ (population ÷ 1e6)\nper 1,000 km² = airports ÷ (area ÷ 1,000)\nEgypt: " + (AP.by.EGY) + " ÷ " + (C.EGY.pop / 1e6).toFixed(1) + " = " +
         ((AP.by.EGY) / (C.EGY.pop / 1e6)).toFixed(2) + " ; " + (AP.by.EGY) + " ÷ " + (C.EGY.a10 / 1000).toFixed(0) + " = " + ((AP.by.EGY) / (C.EGY.a10 / 1000)).toFixed(4),
      as: t("العدد صغير جداً في كل الدول (2–9 مطارات)، فالفرق بين رقمين ممكن يكون مطار واحد. المقارنة بتوصف الطبقة، مش قطاع الطيران.",
            "The counts are tiny in every country (2–9 airports), so a difference between two figures can be one airport. The comparison describes the layer, not the aviation sector."),
      cn: t("مصر عندها " + fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].perM, 2) + " مطار لكل مليون نسمة و" +
            fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].perK, 4) + " لكل ألف كم². الأرقام صغيرة، والترتيب بيتغير حسب المقام.",
            "Egypt has " + fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].perM, 2) + " airports per million people and " +
            fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].perK, 4) + " per thousand km². The figures are tiny and the ranking flips with the denominator.")
    };
  }});

ana({ sec: "infra", lays: [LPo, L10],
  t: ["المواني في مصر، ونقطة الإسكندرية الشاردة", "Egypt's ports, and the stray Alexandria point"],
  s: ["المواني اللي جوه الحدود، ونقطة باسم الإسكندرية وقعت برّه.", "Ports inside the boundary, and one point named Alexandria that falls outside."],
  ex: { what: ["بيعد نقاط المواني اللي جوه مضلع مصر، ويدوّر على أي نقطة اسمها الإسكندرية وقعت برّه المضلع، ويقيس بعدها عن أقرب نقطة على حدود مصر.",
               "It counts port points inside Egypt's polygon, finds any point named Alexandria that fell outside it, and measures its distance to the nearest point of Egypt's boundary."],
        ana: ["زي ما تحط دبوس على خريطة وتلاقيه وقع في البحر جنب الساحل: الدبوس موجود، بس مش على الأرض.",
              "Like pinning a spot on a map and finding the pin landed in the sea beside the coast: the pin exists, but not on land."],
        why: ["ده مثال حقيقي على غلطة بيانات: نقطة ميناء الإسكندرية اتحطت في مكان مش الإسكندرية، فلو عدّيت المواني من غير ما تبص، هتخسر ميناء أو تحسبه في بلد تانية."] },
  run: function () {
    var inside = PT.list.filter(function (p) { return p.iso === "EGY"; });
    var stray = PT.list.filter(function (p) { return p.n === "Alexandria" && p.iso !== "EGY" && p.lon > 20; });
    var d = null, at = null;
    if (stray.length) {
      var verts = [];
      GEO.egy.forEach(function (r) { r.forEach(function (p) { verts.push(p); }); });
      var best = 1e9;
      verts.forEach(function (v) { var x = hav([stray[0].lon, stray[0].lat], v); if (x < best) { best = x; at = v; } });
      d = best;
    }
    return {
      html: figs([[t("مواني جوه مصر", "Ports inside Egypt"), String(inside.length), "", inside.map(function (p) { return p.n; }).join(" · ")],
                  [t("نقاط الإسكندرية في الطبقة", "Alexandria points in the layer"), String(PT.list.filter(function (p) { return p.n === "Alexandria"; }).length), "", t("في العالم", "worldwide")],
                  [t("النقطة الشاردة", "The stray point"), stray.length ? stray[0].lat + ", " + stray[0].lon : "—", "", t("بره مضلع مصر", "outside Egypt's polygon")],
                  [t("بعدها عن حدود مصر", "Distance to Egypt's boundary"), d === null ? "—" : fmt(d, 1), t("كم", "km"), at ? t("أقرب نقطة ", "nearest point ") + at[1].toFixed(2) + "°N" : ""]]) +
        tbl([t("الميناء", "Port"), t("الإحداثيات", "Coordinates"), t("داخل مصر؟", "Inside Egypt?")],
          PT.list.filter(function (p) { return p.lon > 24 && p.lon < 38 && p.lat > 21 && p.lat < 32; }).map(function (p) {
            return [{ html: "<b>" + esc(p.n) + "</b>" }, p.lat + ", " + p.lon, p.iso === "EGY" ? t("نعم", "yes") : t("لا", "no")];
          })) +
        cap(t("الطبقة فيها نقطة باسم الإسكندرية عند 31.34°N و30.17°E، ودي مش مكان مدينة الإسكندرية (اللي عند 31.20°N و29.92°E تقريباً)، ووقعت برّه مضلع مصر فمش محسوبة في العدّ. البرنامج بيعرضها بدل ما يخفيها.",
          "The layer carries a point named Alexandria at 31.34°N, 30.17°E, which is not where the city of Alexandria is (about 31.20°N, 29.92°E), and it falls outside Egypt's polygon so it is not counted. The app shows it rather than hiding it.")),
      f: "inside = count(port points inside Egypt polygon) = " + inside.length + "\nstray Alexandria: distance to nearest boundary vertex = " + (d === null ? "—" : d.toFixed(2) + " km"),
      as: t("موقع مدينة الإسكندرية مكتوب هنا كمرجع معروف (31.20°N, 29.92°E) ومش محسوب من الطبقة. المسافة محسوبة من النقطة الشاردة لأقرب نقطة على حدود مصر المخزّنة.",
            "The city's location is quoted here as a known reference (31.20°N, 29.92°E) and is not computed from the layer. The distance is measured from the stray point to the nearest stored point on Egypt's boundary."),
      cn: t("مصر عندها " + inside.length + " مواني في الطبقة (" + inside.map(function (p) { return p.n; }).join("، ") + ")، ونقطة الإسكندرية موجودة بس واقعة " +
            (d === null ? "برّه الحدود" : fmt(d, 1) + " كم برّه حدود مصر") + ". دي غلطة موضع في البيانات، واتقالت هنا بدل ما تتغطى.",
            "Egypt has " + inside.length + " ports in the layer (" + inside.map(function (p) { return p.n; }).join(", ") + "), and the Alexandria point exists but sits " +
            (d === null ? "outside the boundary" : fmt(d, 1) + " km outside Egypt's border") + ". That is a positional error in the data, stated here rather than buried.")
    };
  }});

ana({ sec: "infra", lays: [LRo, L10],
  t: ["الطرق داخل مصر: كام كيلومتر في الطبقة", "Roads inside Egypt: how many kilometres the layer holds"],
  s: ["طول الطرق المحسوب من الهندسة، وكثافته، ومقارنته بالدول الست.", "Road length computed from geometry, its density, and the six-country comparison."],
  ex: { what: ["بيحسب طول قطع الطرق اللي نصها جوه مضلع مصر، ويطلع الكثافة لكل ألف كم²، ويقارن بالست دول.",
               "It measures the road pieces whose midpoint falls inside Egypt's polygon, computes density per thousand km², and compares the six."],
        ana: ["زي ما تحسب طول الشوارع اللي في حي من خريطة: الخريطة بتبان كاملة، لكن الشوارع الفرعية مش مرسومة.",
              "Like measuring the streets of a district from a map: the map looks complete, but the side streets are not drawn."],
        why: ["عشان تعرف إن خاصية الدولة فاضية في 47,262 قطعة، فالعدّ لازم يتم بالهندسة، وإن الرقم أقل من الواقع بكتير."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var g = RD.geo[iso] || { km: 0, n: 0 };
      return { iso: iso, km: g.km, n: g.n, per: g.km / (C[iso].a10 / 1000) };
    }).sort(function (a, b) { return b.km - a.km; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: figs([[t("طول الطرق في مصر", "Road length inside Egypt"), fmt(me.km), t("كم", "km"), me.n + t(" قطعة", " pieces")],
                  [t("لكل 1000 كم²", "Per 1,000 km²"), fmt(me.per, 1), t("كم", "km"), ""],
                  [t("أعلى دولة في الست", "Highest of the six"), cname(rows[0].iso), fmt(rows[0].km) + " km", ""],
                  [t("ترتيب مصر", "Egypt's rank"), String(rows.indexOf(me) + 1), t("من 6", "of 6"), ""]]) +
        tbl([t("الدولة", "Country"), t("طول الطرق (كم)", "Road length (km)"), t("قطع", "Pieces"), t("لكل 1000 كم²", "Per 1,000 km²")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.km), String(r.n), fmt(r.per, 1)]; })) +
        cap(t("العدّ اتعمل بالهندسة لأن خاصية الدولة (sov_a3) فاضية في 47,262 من 56,600 قطعة، وطول الطرق في مصر الحقيقي أعلى من ده بكتير. الرقم بيوصف الطبقة، مش شبكة الطرق المصرية.",
          "The count is done by geometry because the country attribute (sov_a3) is empty in 47,262 of 56,600 pieces, and Egypt's real road length is far higher. The figure describes the layer, not Egypt's road network.")),
      f: "road_km = Σ segment length where midpoint inside Egypt polygon\n= " + fmt(me.km) + " km over " + me.n + " features\ndensity = " + fmt(me.km) + " ÷ " + fmt(C.EGY.a10 / 1000, 0) + " = " + me.per.toFixed(2) + " km per 1,000 km²",
      as: t("الطول محسوب من خطوط الطبقة بمعادلة المسافة الكروية، ومقارن بمساحة الدولة المحسوبة من 1:10م. الطرق اللي بتبدأ جوه وتكمل برّه محسوبة بالقطعة، فممكن ينقص جزء صغير عند الحدود.",
            "Length is measured along the layer's lines with the spherical distance formula and compared with the country's area from 1:10m. Roads that start inside and continue outside are counted per piece, so a small part at the border can be missed."),
      cn: t("الطبقة فيها " + fmt(me.km) + " كم طرق جوه مصر، أي " + fmt(me.per, 1) + " كم لكل ألف كم²، ومصر " +
            (rows.indexOf(me) === 0 ? "الأولى" : "المرتبة " + (rows.indexOf(me) + 1)) + " بين الست. الرقم ده مش طول شبكة الطرق المصرية.",
            "The layer holds " + fmt(me.km) + " km of roads inside Egypt, " + fmt(me.per, 1) + " km per thousand km², ranking " +
            (rows.indexOf(me) + 1) + " of the six. That is not the length of Egypt's road network.")
    };
  }});

ana({ sec: "infra", lays: [LL, L10],
  t: ["البحيرات في مصر: بحيرة ناصر والبحر المُرّ", "Egypt's lakes: Nasser and the Bitter Lake"],
  s: ["مساحة كل بحيرة محسوبة من شكلها، ونصيبها من مساحة مصر.", "Each lake's area computed from its shape, and its share of Egypt's area."],
  ex: { what: ["بيحسب مساحة كل بحيرة وقعت نقطتها الوسطى جوه مصر، ويقارنها بمساحة البلد.",
               "It computes the area of every lake whose centre point falls inside Egypt and compares it with the country's area."],
        ana: ["زي ما تحسب مساحة بركة في أرض: الرقم صغير، لكنه مهم لو البركة هي مصدر المية الوحيد.",
              "Like measuring a pond on a plot: the number is small, but it matters if the pond is the only water."],
        why: ["عشان تعرف إن بحيرة ناصر في الطبقة مساحتها الكلية (مصر والسودان مع بعض)، وإن نسبتها لمصر لوحدها لازم تتقرا بحذر."] },
  run: function () {
    var total = LK.egy.reduce(function (a, l) { return a + l.a; }, 0);
    var nasser = LK.egy[0];
    var spans = nasser && nasser.lat0 < EXT.lat_min;
    return {
      html: tbl([t("البحيرة", "Lake"), t("المساحة (كم²)", "Area (km²)"), t("النصيب من مصر", "Share of Egypt"), t("أقصى جنوب", "Southern edge")],
        LK.egy.map(function (l) {
          return [{ html: "<b>" + esc(l.n) + "</b>" }, fmt(l.a), pct((l.a / C.EGY.a10) * 100, 3), l.lat0 + "°N"];
        })) +
        figs([[t("بحيرات في الطبقة", "Lakes in the layer"), String(LK.egy.length), "", "centroid inside Egypt"],
              [t("مجموع مساحتها", "Combined area"), fmt(total), t("كم²", "km²"), pct((total / C.EGY.a10) * 100, 3) + t(" من مصر", " of Egypt")],
              [t("أكبرها", "Largest"), nasser ? nasser.n : "—", nasser ? fmt(nasser.a) + " km²" : "", ""],
              [t("بتعدي حدود مصر؟", "Crosses Egypt's border?"), spans ? t("نعم", "yes") : t("لا", "no"), "", spans ? t("أقصى جنوب " + nasser.lat0 + "°N", "south edge " + nasser.lat0 + "°N") : ""]]) +
        cap(t("بحيرة ناصر في الطبقة شكل واحد بيمتد من 23.99°N لـ21.61°N، وده بيدخل السودان. مساحتها 3,575 كم² هي مساحة البحيرة كلها، مش الجزء المصري.",
          "Lake Nasser is one polygon here running from 23.99°N down to 21.61°N, which enters Sudan. Its 3,575 km² is the whole lake, not the Egyptian part.")),
      f: "lake area = poly_area(rings), spherical\n" + LK.egy.map(function (l) { return l.n + " = " + fmt(l.a) + " km²"; }).join("\n") +
         "\nshare = " + fmt(nasser ? nasser.a : 0) + " ÷ " + fmt(C.EGY.a10) + " = " + ((nasser ? nasser.a / C.EGY.a10 : 0) * 100).toFixed(3) + "%",
      as: t("الاختبار بيستخدم نقطة مركز البحيرة: بحيرة على الحدود ممكن مركزها يقع في السودان فتخرج من القائمة، أو العكس. البحيرات الصغيرة جداً مش مرسومة في الطبقة.",
            "The test uses the lake's centre point: a border lake can have its centre in Sudan and drop out, or the reverse. Very small lakes are not drawn in the layer."),
      cn: t("الطبقة فيها " + LK.egy.length + " بحيرات في مصر، أكبرها " + (nasser ? nasser.n : "—") + " بـ" + fmt(nasser ? nasser.a : 0) +
            " كم²، أي " + pct(((nasser ? nasser.a : 0) / C.EGY.a10) * 100, 3) + " من مساحة البلد. والبحيرة بتعدي الحدود، فالرقم مش مصري بالكامل.",
            "The layer holds " + LK.egy.length + " lakes in Egypt, the largest being " + (nasser ? nasser.n : "—") + " at " + fmt(nasser ? nasser.a : 0) +
            " km², " + pct(((nasser ? nasser.a : 0) / C.EGY.a10) * 100, 3) + " of the country's area. The lake crosses the border, so the figure is not wholly Egyptian.")
    };
  }});

ana({ sec: "infra", lays: [LR],
  t: ["طول النيل داخل مصر", "The Nile's length inside Egypt"],
  s: ["مجموع الخط النهري والخط داخل البحيرة، ومقارنته بأبعاد البلد.", "River line plus lake centreline, compared with the country's dimensions."],
  ex: { what: ["بيحسب طول كل قطع النيل اللي نصها جوه مضلع مصر، ويفصل الخط النهري عن الخط اللي بيمر جوه بحيرة ناصر.",
               "It measures every Nile piece whose midpoint falls inside Egypt's polygon, separating the river line from the line that runs through Lake Nasser."],
        ana: ["زي ما تقيس طول نهر على خريطة بقلم: لازم تحسب الجزء اللي بيمر في البحيرة كمان، وإلا الطول يطلع ناقص.",
              "Like tracing a river on a map: the part that runs through the lake must be counted too, or the length comes out short."],
        why: ["عشان تعرف قد إيه النيل هو البلد: طوله جوه مصر قريب من طول مصر نفسها من الجنوب للشمال."] },
  run: function () {
    var tot = RV.nile_egy_km, riv = RV.nile_river_km, lake = RV.nile_lake_km;
    return {
      html: figs([[t("طول النيل في مصر", "Nile inside Egypt"), fmt(tot), t("كم", "km"), "segments with midpoint inside"],
                  [t("منه خط نهر", "River line"), fmt(riv), t("كم", "km"), "featurecla = River"],
                  [t("منه خط بحيرة", "Lake centreline"), fmt(lake), t("كم", "km"), "featurecla = Lake Centerline"],
                  [t("من طول مصر شمال-جنوب", "Of Egypt's N-S extent"), pct((tot / EXT.ns_km) * 100, 1), "", fmt(EXT.ns_km) + " km"]]) +
        cap(t("لو حسبت الخط النهري بس، الطول يطلع " + fmt(riv) + " كم بدل " + fmt(tot) + "، أي نقص " + fmt(lake) + " كم. الخط داخل البحيرة جزء من مسار النهر.")),
      f: "nile_km = Σ segment length where midpoint inside Egypt polygon\nriver = " + fmt(riv) + " km   lake centreline = " + fmt(lake) + " km   total = " + fmt(tot) + " km",
      as: t("الطول مقاس على خط الطبقة، ومش طول المجرى الحقيقي بكل تعريجاته: الخط مرسوم بمقياس 1:10م، فالتعريجات الصغيرة مش داخلة. كمان الرقم بيقيس من الحدود الجنوبية للبحر المتوسط على الخط، مش على الأرض.",
            "The length is measured along the layer's line, not the real channel with every meander: the line is drawn at 1:10m, so small bends are absent. The figure also runs from the southern border to the Mediterranean along the line, not on the ground."),
      cn: t("النيل بيمشي " + fmt(tot) + " كم جوه مصر (" + fmt(riv) + " خط نهر و" + fmt(lake) + " جوه بحيرة ناصر)، أي " +
            pct((tot / EXT.ns_km) * 100, 1) + " من طول مصر من الجنوب للشمال. البلد كله تقريباً مبني على الخط ده.",
            "The Nile runs " + fmt(tot) + " km inside Egypt (" + fmt(riv) + " river line and " + fmt(lake) + " through Lake Nasser), " +
            pct((tot / EXT.ns_km) * 100, 1) + " of Egypt's north-south extent. Almost the whole country rests on that line.")
    };
  }});

ana({ sec: "infra", lays: [LU, L10],
  t: ["المساحة الحضرية المرسومة في مصر", "The urban area drawn in Egypt"],
  s: ["مجموع أشكال العمران جوه مصر، ونصيبها من المساحة.", "The total of built-up polygons inside Egypt, and their share of the area."],
  ex: { what: ["بيجمع مساحات كل أشكال العمران اللي مركزها جوه مصر، ويطلع النسبة من مساحة البلد، ويقارنها بعدد المدن.",
               "It sums the area of every built-up polygon whose centre is inside Egypt, gives its share of the country, and compares it with the city count."],
        ana: ["زي ما تلون المناطق اللي فيها مباني على خريطة: اللون بيقول فين العمران، ومش بيقول كام واحد ساكن فيه.",
              "Like colouring built-up patches on a map: the colour shows where building is, not how many people live there."],
        why: ["عشان تفرّق بين المساحة العمرانية والسكان: مصر فيها 42 مدينة مرسومة، لكن المساحة المبنية المرسومة أقل من نصف في المية من الأرض."] },
  run: function () {
    var share = (UR.egy_km2 / C.EGY.a10) * 100;
    return {
      html: figs([[t("أشكال عمران في مصر", "Built-up polygons"), String(UR.egy_n), "", "centroid inside Egypt"],
                  [t("مجموع مساحتها", "Combined area"), fmt(UR.egy_km2), t("كم²", "km²"), "LU area_sqkm / geometry"],
                  [t("نصيبها من مصر", "Share of Egypt"), pct(share, 2), "", fmt(C.EGY.a10) + " km²"],
                  [t("متوسط الشكل", "Average polygon"), fmt(UR.egy_km2 / UR.egy_n, 1), t("كم²", "km²"), ""]]) +
        cap(t("الطبقة دي من إصدار 4.1.0، أقدم إصدار في المجموعة، وفيها 11,878 شكلاً في العالم كله. عدد الأشكال في مصر (59) أقل من عدد المدن المرسومة (42 مدينة + قرى مش مرسومة)، فالمقارنة بينهم مش مباشرة.")),
      f: "urban_share = Σ urban polygon area ÷ Egypt area × 100\n= " + fmt(UR.egy_km2) + " ÷ " + fmt(C.EGY.a10) + " × 100 = " + share.toFixed(3) + "%",
      as: t("المساحة محسوبة من شكل المضلع، مش من خاصية area_sqkm المنشورة. الأشكال بتشمل العمران المتصل بس، ومش كل قرية.",
            "The area is computed from the polygon shape, not from the published area_sqkm attribute. The polygons cover continuous built-up land only, not every village."),
      cn: t("العمران المرسوم في مصر " + fmt(UR.egy_km2) + " كم²، أي " + pct(share, 2) + " من مساحة البلد، في " + UR.egy_n +
            " شكلاً. الرقم بيقول إن الخريطة عمرانية في مساحة صغيرة جداً، وده متسق مع تركّز السكان على وادي النيل.",
            "Mapped built-up land in Egypt is " + fmt(UR.egy_km2) + " km², " + pct(share, 2) + " of the country, across " + UR.egy_n +
            " polygons. The figure says the map is urban over a very small area, consistent with population concentrated on the Nile valley.")
    };
  }});

ana({ sec: "infra", lays: [L1],
  t: ["محافظات مصر: العدد والمساحات", "Egypt's governorates: count and areas"],
  s: ["27 محافظة، أكبرها وأصغرها، ومشكلة في الرسم.", "27 governorates, the largest and smallest, and a problem in the drawing."],
  ex: { what: ["بيعد المحافظات، ويحسب مساحة كل واحدة من شكلها، ويطلع أكبرها وأصغرها والوسيط، ويشاور على الحالات اللي مستحيل تكون صح.",
               "It counts the governorates, computes each area from its shape, reports the largest, smallest and median, and flags cases that cannot be right."],
        ana: ["زي ما تقسم البلد على خريطة لمحافظات، وتلاقي محافظة مرسومة مربع صغير: الشكل غلط، مش المحافظة صغيرة.",
              "Like dividing a country into provinces on a map and finding one drawn as a tiny square: the shape is wrong, not the province."],
        why: ["عشان تعرف إن الأرقام دي مساحات مرسومة مش مساحات رسمية، وإن فيه غلطة واضحة في محافظة الأقصر لازم ماتتبنيش عليها."] },
  run: function () {
    var list = A1.egy.slice().sort(function (a, b) { return b.a - a.a; });
    var tot = list.reduce(function (s, g) { return s + g.a; }, 0);
    var med = median(list.map(function (g) { return g.a; }));
    var lux = list.filter(function (g) { return g.n === "Luxor"; })[0];
    return {
      html: figs([[t("عدد المحافظات", "Governorates"), String(list.length), "", "adm0_a3 = EGY"],
                  [t("أكبرها", "Largest"), list[0].n, fmt(list[0].a) + " km²", ""],
                  [t("أصغرها", "Smallest"), list[list.length - 1].n, fmt(list[list.length - 1].a) + " km²", ""],
                  [t("الوسيط", "Median"), fmt(med) + " km²", "", t("نصف المحافظات أقل", "half are smaller")]]) +
        tbl([t("المحافظة", "Governorate"), t("المساحة (كم²)", "Area (km²)"), t("نصيبها", "Share"), t("الكود", "Code")],
          list.slice(0, 8).concat(list.slice(-3)).map(function (g) {
            return [{ html: "<b>" + esc(g.n) + "</b>" + (g.a < 100 ? ' <span class="badge">' + t("شكل مش منطقي", "implausible shape") + "</span>" : "") }, fmt(g.a), pct((g.a / tot) * 100, 2), esc(g.code)];
          })) +
        note(t("<b>غلطة ظاهرة:</b> محافظة الأقصر مرسومة في الطبقة كمربع طول ضلعه حوالي 0.05°، ومساحته المحسوبة " + (lux ? fmt(lux.a) : "—") +
          " كم² فقط. محافظة لا يمكن تكون بالمساحة دي، فالشكل غلط وليس المحافظة. أسوان كمان مساحتها المحسوبة " + fmt((list.filter(function (g) { return g.n === "Aswan"; })[0] || {}).a || 0) + " كم²، أقل بكتير من مساحتها المعروفة.",
          "<b>An obvious error:</b> Luxor governorate is drawn as a square about 0.05° on a side, with a computed area of only " + (lux ? fmt(lux.a) : "—") +
          " km². No governorate can be that small, so the shape is wrong, not the province. Aswan computes to " + fmt((list.filter(function (g) { return g.n === "Aswan"; })[0] || {}).a || 0) + " km², far below its known area.")),
      f: "area = poly_area(rings) per governorate, spherical\nsum = " + fmt(tot) + " km²   largest = " + list[0].n + " " + fmt(list[0].a) + "   smallest = " + list[list.length - 1].n + " " + fmt(list[list.length - 1].a),
      as: t("خاصية area_sqkm المنشورة في الطبقة قيمتها صفر لمحافظات مصر، فكل المساحات هنا محسوبة من الشكل. الشكل نفسه تقريبي ومش مطابق للحدود الرسمية.",
            "The layer's published area_sqkm attribute is zero for Egypt's governorates, so every area here is computed from the shape. The shapes themselves are approximate and do not match official boundaries."),
      cn: t("مصر مقسّمة في الطبقة لـ" + list.length + " محافظة، أكبرها " + list[0].n + " بـ" + fmt(list[0].a) + " كم² وأصغرها " + list[list.length - 1].n +
            " بـ" + fmt(list[list.length - 1].a) + " كم². محافظة الأقصر مرسومة بشكل مستحيل، والأرقام دي للعرض مش للاستخدام الرسمي.",
            "Egypt is divided into " + list.length + " governorates in the layer, the largest being " + list[0].n + " at " + fmt(list[0].a) + " km² and the smallest " + list[list.length - 1].n +
            " at " + fmt(list[list.length - 1].a) + " km². Luxor is drawn in an impossible shape, and these figures are for display, not official use.")
    };
  }});

ana({ sec: "infra", lays: [L1, L10],
  t: ["هل مجموع المحافظات يساوي مساحة مصر؟", "Do the governorates add up to Egypt's area?"],
  s: ["فحص اتساق داخلي: مجموع مساحات المحافظات مقابل مساحة البلد.", "An internal consistency check: the governorates' total against the country's area."],
  ex: { what: ["بيجمع مساحات المحافظات الـ27 ويقارنها بمساحة مصر المحسوبة من طبقة الدول، ويطلع الفرق والنسبة.",
               "It adds the 27 governorate areas and compares the total with Egypt's area from the country layer, reporting the gap and its share."],
        ana: ["زي ما تجمع مساحات أوض الشقة وتقارنها بمساحة الشقة كلها: لو الفرق كبير، فيه أوضة ناقصة أو متحسبة مرتين.",
              "Like adding up a flat's rooms and comparing with the flat: a big gap means a room is missing or counted twice."],
        why: ["الفحص ده بيقول إن القسمة الإدارية في الطبقة مغطية البلد بالكامل، حتى لو فيه محافظات مرسومة بشكل غلط — الغلط في التوزيع مش في الإجمالي."] },
  run: function () {
    var tot = A1.egy.reduce(function (s, g) { return s + g.a; }, 0);
    var d = tot - C.EGY.a10;
    return {
      html: figs([[t("مجموع المحافظات", "Governorates' total"), fmt(tot), t("كم²", "km²"), "Σ poly_area"],
                  [t("مساحة مصر", "Egypt's area"), fmt(C.EGY.a10), t("كم²", "km²"), "ne_10m_admin_0_countries"],
                  [t("الفرق", "Gap"), sgn(d), t("كم²", "km²"), ""],
                  [t("الفرق نسبةً", "Gap as share"), pct((d / C.EGY.a10) * 100, 3), "", ""]]) +
        cap(t("الفرق الصغير معناه إن المحافظات بتغطي البلد من غير تكرار ولا فراغ، لكنه مايقولش إن حدود كل محافظة صح: محافظة كبيرة ومحافظة صغيرة ممكن يتبادلوا مساحة ويفضل المجموع زي ما هو.")),
      f: "sum = " + A1.egy.map(function (g) { return g.a; }).join(" + ") + "\n    = " + fmt(tot) + " km²\nEgypt = " + fmt(C.EGY.a10) + " km²\ngap = " + fmt(d) + " km² (" + ((d / C.EGY.a10) * 100).toFixed(3) + "%)",
      as: t("الفحص بيتقارن بين طبقتين من نفس الإصدار تقريباً، واختلاف بسيط متوقع لأن الحدود المشتركة بين المحافظات مرسومة بنقاط مختلفة عن حدود الدولة.",
            "The check compares two layers of roughly the same version, and a small gap is expected because shared governorate boundaries are drawn with different points than the national boundary."),
      cn: t("مجموع مساحات المحافظات " + fmt(tot) + " كم²، ومساحة مصر " + fmt(C.EGY.a10) + " كم²، أي فرق " + fmt(Math.abs(d)) +
            " كم² (" + pct(Math.abs(d) / C.EGY.a10 * 100, 3) + "). الاتساق في الإجمالي سليم، والخطأ في توزيع المساحات بين المحافظات مش في مجموعها.",
            "The governorates total " + fmt(tot) + " km² against Egypt's " + fmt(C.EGY.a10) + " km², a gap of " + fmt(Math.abs(d)) +
            " km² (" + pct(Math.abs(d) / C.EGY.a10 * 100, 3) + "). The total is consistent; the error is in how the area is distributed between governorates, not in the sum.")
    };
  }});

ana({ sec: "infra", lays: [LC, L10],
  t: ["طول ساحل مصر وطول سواحل الست", "Egypt's coastline, and the six"],
  s: ["الساحل المحسوب من طبقة 1:10م، وكثافته، ومقارنته بالدول.", "Coastline measured from the 1:10m layer, its density, and the six-country comparison."],
  ex: { what: ["بيحسب طول قطع خط الساحل اللي بتمشي على حدود كل دولة، ويطلع الطول والكثافة لكل ألف كم².",
               "It measures coastline pieces running along each country's boundary, and gives length and density per thousand km²."],
        ana: ["زي ما تلف على حافة بلد بقلم: طول الخط بيعتمد على دقة القلم، وعلى قد إيه الساحل متعرّج.",
              "Like tracing a country's edge with a pen: the length depends on the pen's precision and on how jagged the coast is."],
        why: ["عشان تعرف إن مصر ساحلها طويل نسبة لمساحتها، وإن الأردن عندها 13 كم ساحل بس في الطبقة (خليج العقبة)."] },
  run: function () {
    var rows = FOCUS.map(function (iso) { return { iso: iso, km: CO.by[iso] || 0, per: (CO.by[iso] || 0) / (C[iso].a10 / 1000) }; })
      .sort(function (a, b) { return b.km - a.km; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("الساحل (كم)", "Coastline (km)"), t("لكل 1000 كم²", "Per 1,000 km²"), t("الساحل ÷ المحيط", "Coast ÷ perimeter")],
        rows.map(function (r) {
          var per = r.iso === "EGY" ? EXT.p10 : null;
          return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.km), fmt(r.per, 2), per ? pct((r.km / per) * 100, 1) : "—"];
        })) +
        figs([[t("ساحل مصر", "Egypt's coast"), fmt(me.km), t("كم", "km"), "1:10m coastline"],
              [t("لكل 1000 كم²", "Per 1,000 km²"), fmt(me.per, 2), t("كم", "km"), ""],
              [t("نصيبه من محيط الحدود", "Share of perimeter"), pct((me.km / EXT.p10) * 100, 1), "", fmt(EXT.p10) + " km"],
              [t("أقصر ساحل في الست", "Shortest of the six"), cname(rows[rows.length - 1].iso), fmt(rows[rows.length - 1].km) + " km", ""]]) +
        cap(t("الطريقة: كل قطعة من طبقة الساحل نصها قريب من حدود الدولة بأقل من 1.2 كم بتتحسب. الطريقة دي بتفشل لو الساحل مش مرسوم بنفس النقاط، وده بيحصل عند 1:110م، فمفيش رقم للمقياس ده هنا.",
          "Method: every coastline piece whose midpoint sits within 1.2 km of the country's boundary counts. The method fails when the coast is not drawn with the same points, which happens at 1:110m, so no figure for that scale is given here.")),
      f: "coast_km = Σ coastline piece length where midpoint within 1.2 km of the country's boundary\n" +
         FOCUS.map(function (iso) { return iso + " = " + fmt(CO.by[iso] || 0) + " km"; }).join("\n"),
      as: t("الرقم أقل من الطول الحقيقي: الطبقة مرسومة بمقياس 1:10م، فالتعريجات الأصغر من تفصيلها مش موجودة. وأي ساحل مشترك بين دولتين ممكن يتقسم بينهم بشكل غير دقيق.",
            "The figure is below the true length: the layer is drawn at 1:10m, so bends smaller than its detail are absent. Any coast shared by two countries can be split between them imprecisely."),
      cn: t("ساحل مصر " + fmt(me.km) + " كم، أي " + pct((me.km / EXT.p10) * 100, 1) + " من محيط حدودها و" + fmt(me.per, 2) +
            " كم لكل ألف كم². الفرق بين مصر والأردن (13 كم) بيقول حجم التباين في المنطقة.",
            "Egypt's coastline is " + fmt(me.km) + " km, " + pct((me.km / EXT.p10) * 100, 1) + " of its boundary length and " + fmt(me.per, 2) +
            " km per thousand km². The gap to Jordan (13 km) shows the range in the region.")
    };
  }});
