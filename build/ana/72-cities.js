/* ============================================================================
   Section 8 — Cities and people across the world (62–71)
   ========================================================================== */
sec("cities", "المدن والسكان على مستوى العالم", "Cities and people across the world");
var LP = "ne_10m_populated_places", LG1 = "ne_10m_admin_1_states_provinces";

function placesTotal() {
  var s = 0, n = 0;
  Object.keys(PL.by).forEach(function (k) { s += PL.by[k].sum; n += PL.by[k].n; });
  return { sum: s, n: n, countries: Object.keys(PL.by).length };
}
function bigCityShare(iso) {
  var v = PL.by[iso], c = C[iso];
  if (!v || !c || !v.bigp || !c.pop) return null;
  return v.bigp / c.pop;
}

ana({ sec: "cities", lays: [LP, W10],
  t: ["التغطية: كائنات بلا أي مدينة في الطبقة", "Coverage: features with no city at all"],
  s: ["العدد، وسكان الكائنات اللي مالهاش ولا نقطة مدينة.", "How many, and the people living in features with no city point."],
  ex: { what: ["بيعد الكائنات اللي مالهاش ولا مدينة مسجّلة في طبقة المدن، ويطلع سكانها ومساحتها.",
               "It counts features with no place point in the cities layer, with their people and area."],
        ana: ["زي ما تبص على خريطة محطات مترو وتلاقي أحياء كاملة من غير محطة: الخريطة مش بتقول إن محدش ساكن هناك.",
              "Like a metro map with whole districts and no station: the map does not say nobody lives there."],
        why: ["عشان أي تحليل بيحسب «مدن لكل دولة» لازم يعرف إن فيه 36 كائناً عدّهم صفر لغياب النقطة، مش لغياب المدن."] },
  run: function () {
    var none = C10.filter(function (c) { return !PL.by[c.iso]; });
    var withP = none.filter(function (c) { return c.pop > 0; });
    var biggest = withP.slice().sort(function (a, b) { return b.pop - a.pop; })[0];
    return {
      html: figs([[t("كائنات بلا مدينة", "Features with no place"), String(none.length), t("من 258", "of 258"), pct(none.length / C10.length * 100, 1)],
                  [t("فيها سكان مسجّلين", "With recorded people"), String(withP.length), "", fmt(withP.reduce(function (s, c) { return s + c.pop; }, 0)) + t(" نسمة", " people")],
                  [t("أكبرهم سكاناً", "Largest of them by people"), biggest ? cname(biggest.iso) : "—", "", biggest ? fmt(biggest.pop) + t(" نسمة", " people") : ""],
                  [t("إجمالي مساحتهم", "Their total area"), fmt(none.reduce(function (s, c) { return s + c.a10; }, 0)), t("كم²", "km²"), ""]]) +
        tbl([t("الكائن", "Feature"), t("السكان", "People"), t("المساحة (كم²)", "Area (km²)")],
          withP.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 6).map(function (c) {
            return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" }, fmt(c.pop), fmt(c.a10)];
          })) +
        cap(t("الطبقة بتختار مدن لخريطة عامة، فالكائن الصغير أو غير المأهول بيطلع من غير نقطة. الغياب هنا غياب في الطبقة، مش في الواقع.",
          "The layer selects cities for a general map, so a small or uninhabited feature gets no point. The gap is in the layer, not in reality.")),
      f: "features without a place point = " + none.length + " of " + C10.length + "\n" +
        "their recorded people = " + fmt(withP.reduce(function (s, c) { return s + c.pop; }, 0)) + "\n" +
        "largest by people = " + (biggest ? biggest.en + " " + fmt(biggest.pop) : "none"),
      as: t("المقارنة على كائنات الطبقة نفسها، والكائن اللي مالهاش نقطة مدينة مش بالضرورة غير مأهول.",
            "The comparison is across the layer's own features, and a feature with no place point is not necessarily uninhabited."),
      cn: t(none.length + " كائناً من " + C10.length + " مالهاش ولا نقطة مدينة في الطبقة، وفيها " + fmt(withP.reduce(function (s, c) { return s + c.pop; }, 0)) +
            " نسمة مسجّلة، أكبرها " + (biggest ? cname(biggest.iso) + " بـ" + fmt(biggest.pop) + " نسمة" : "—") + ". أي عدّ للمدن لازم يذكر التغطية دي.",
            none.length + " of " + C10.length + " features have no place point at all, and they carry " + fmt(withP.reduce(function (s, c) { return s + c.pop; }, 0)) +
            " recorded people, the largest being " + (biggest ? cname(biggest.iso) + " with " + fmt(biggest.pop) : "none") + ". Any count of cities has to state this coverage.")
    };
  }});

ana({ sec: "cities", lays: [LP, W10],
  t: ["مدينة لكل مليون نسمة: مصر والعالم", "Places per million people: Egypt and the world"],
  s: ["نفس العدّ مقسوم على السكان، ومقارنة بوسيط الدول.", "The same count over population, against the median country."],
  ex: { what: ["بيحسب عدد المدن لكل مليون نسمة لكل كائن، ويطلع وسيط العالم، وموقع مصر، وعدد المدن اللي كانت هتيجي لو مصر عندها الوسيط.",
               "It computes places per million people for every feature, the world median, Egypt's position, and how many points Egypt would have at the median."],
        ana: ["زي ما تقيس عدد الصيدليات لكل ألف نسمة: الرقم بيوصف التغطية، ومش بيقول حاجة عن جودة الصيدلية.",
              "Like pharmacies per thousand people: the figure describes coverage, not quality."],
        why: ["عشان تعرف إن 42 مدينة لمصر رقم مختار للخريطة، مش عدد مدنها، وإن المقارنة بالوسيط بتوضح الفرق."] },
  run: function () {
    var rows = C10.map(function (c) {
      var v = PL.by[c.iso];
      return { iso: c.iso, n: v ? v.n : 0, per: c.pop ? (v ? v.n : 0) / (c.pop / 1e6) : null };
    }).filter(function (r) { return r.per !== null; });
    var med = median(rows.map(function (r) { return r.per; }));
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    var sorted = rows.slice().sort(function (a, b) { return b.per - a.per; });
    return {
      html: figs([[t("مدن مصر في الطبقة", "Egypt's place points"), String(me.n), "", ""],
                  [t("لكل مليون نسمة", "Per million people"), fmt(me.per, 2), "", ""],
                  [t("وسيط الدول", "Median country"), fmt(med, 2), "", ""],
                  [t("ترتيب مصر", "Egypt's rank"), String(sorted.indexOf(me) + 1), t("من " + rows.length, "of " + rows.length), t("الأعلى أولاً", "highest first")],
                  [t("مدن عند الوسيط", "Points at the median"), fmt(med * (C.EGY.pop / 1e6), 0), "", t("لو مصر عندها الوسيط", "if Egypt sat at the median")]]) +
        tbl([t("الدولة", "Country"), t("مدن", "Places"), t("لكل مليون", "Per million")],
          sorted.slice(0, 6).map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, String(r.n), fmt(r.per, 2)]; })) +
        svgScatter(rows.map(function (r) { return [r.n, Math.min(4, r.per), cname(r.iso) + ": " + r.per.toFixed(2), 3, r.iso === "EGY" ? "#8c2f39" : "#0d6b62"]; }), { aria: t("المدن مقابل المدن لكل مليون", "Places against places per million") }) +
        cap(t("المحور الأفقي: عدد نقاط المدن في الكائن. المحور الرأسي: عددها لكل مليون نسمة، مقطوع عند 4 عشان الرسم يبان. الأحمر مصر.",
          "Horizontal axis: place points in the feature. Vertical axis: points per million people, capped at 4. Red is Egypt.")),
      f: "per million = places ÷ (POP_EST ÷ 1e6)\nEgypt: " + me.n + " ÷ " + (C.EGY.pop / 1e6).toFixed(1) + " = " + me.per.toFixed(3) + "\nmedian over " + rows.length + " features = " + med.toFixed(3) + "\nEgypt at the median = " + (med * (C.EGY.pop / 1e6)).toFixed(0) + " points",
      as: t("الوسيط على مستوى الكائنات، وكل كائن بوزن واحد، فدولة صغيرة عندها 30 مدينة بتأثر زي دولة كبيرة. الرقم بيوصف اختيار الطبقة، مش عدد مدن البلد.",
            "The median is across features, each weighing once, so a small country with 30 points pulls as much as a large one. The figure describes the layer's selection, not how many cities a country has."),
      cn: t("مصر عندها " + fmt(me.per, 2) + " مدينة لكل مليون نسمة مقابل وسيط " + fmt(med, 2) + "، وترتيبها " + (sorted.indexOf(me) + 1) + " من " + rows.length +
            ". لو كانت عند الوسيط كان عندها " + fmt(med * (C.EGY.pop / 1e6), 0) + " نقطة بدل " + me.n + ".",
            "Egypt has " + fmt(me.per, 2) + " place points per million people against a median of " + fmt(med, 2) + ", ranking " + (sorted.indexOf(me) + 1) + " of " + rows.length +
            ". At the median it would hold " + fmt(med * (C.EGY.pop / 1e6), 0) + " points instead of " + me.n + ".")
    };
  }});

ana({ sec: "cities", lays: [LP, W10],
  t: ["مجموع سكان المدن مقابل سكان الدولة", "The cities' people against the country's people"],
  s: ["الطبقة بتعطي سكان كل مدينة؛ بنجمعهم ونقارن بسكان البلد.", "The layer gives each city's population; the app adds them up and compares with the country."],
  ex: { what: ["بيجمع سكان المدن المسجّلة في الطبقة لكل دولة، ويقارنه بحقل سكان الدولة، ويطلع نسبة التغطية.",
               "It adds the recorded city populations per country, compares them with the country's population field, and reports the coverage."],
        ana: ["زي ما تجمع سكان أحياء مدينة من كشف الأحياء وتقارنهم بتعداد المدينة: الفرق هو الأحياء اللي مش في الكشف.",
              "Like adding the districts in a district register and comparing with the city census: the gap is the districts missing from the register."],
        why: ["عشان تعرف إن نقاط المدن بتغطي أقل من ثلث السكان، وإن أي «نصيب المدينة» بيتحسب على جزء من السكان بس."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var v = PL.by[iso] || { n: 0, sum: 0 };
      return { iso: iso, sum: v.sum, n: v.n, pop: C[iso].pop, sh: v.sum / C[iso].pop * 100 };
    }).sort(function (a, b) { return b.sh - a.sh; });
    var P = placesTotal(), worldPop = C10.reduce(function (s, c) { return s + c.pop; }, 0);
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("سكان المدن في الطبقة", "City people in the layer"), t("عدد المدن", "Places"), t("سكان الدولة", "Country people"), t("التغطية", "Coverage")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.sum), String(r.n), fmt(r.pop), pct(r.sh, 1)]; })) +
        figs([[t("تغطية مصر", "Egypt's coverage"), pct(me.sh, 1), "", fmt(me.sum) + t(" من ", " of ") + fmt(me.pop)],
              [t("تغطية العالم", "World coverage"), pct(P.sum / worldPop * 100, 1), "", fmt(P.sum) + t(" من ", " of ") + fmt(worldPop)],
              [t("نقاط المدن في العالم", "Place points worldwide"), fmt(P.n), "", P.countries + t(" كائناً عندها نقاط", " features with points")],
              [t("أعلى تغطية في الست", "Highest of the six"), cname(rows[0].iso), pct(rows[0].sh, 1), ""]]),
      f: "coverage = Σ POP_MAX of the feature's places ÷ POP_EST\nEgypt: " + fmt(me.sum) + " ÷ " + fmt(me.pop) + " = " + me.sh.toFixed(2) + "%\nWorld: " + fmt(P.sum) + " ÷ " + fmt(worldPop) + " = " + (P.sum / worldPop * 100).toFixed(2) + "%",
      as: t("سكان المدينة رقم منشور في الطبقة (تقدير لسنة معينة)، وسكان الدولة رقم منشور كمان؛ النسبة بينهم تغطية نقاط، مش تعداد.",
            "A city's population is a published estimate in the layer and the country's is another published figure; their ratio measures point coverage, not a census."),
      cn: t("نقاط المدن في الطبقة بتغطي " + pct(P.sum / worldPop * 100, 1) + " من سكان العالم، وفي مصر " + pct(me.sh, 1) +
            ". الطبقة بتختار المدن الكبيرة، فالجزء الأكبر من السكان مش ممثّل بنقطة، وأي حساب «نصيب أكبر مدينة» بيتحسب على الجزء الممثّل.",
            "Place points cover " + pct(P.sum / worldPop * 100, 1) + " of the world's people and " + pct(me.sh, 1) +
            " of Egypt's. The layer selects large cities, so most people have no point, and any 'share of the largest city' figure is computed on the covered part.")
    };
  }});

ana({ sec: "cities", lays: [LP, W10],
  t: ["أكبر مدينة: نصيبها من سكان دولتها", "The largest city: its share of its country"],
  s: ["التوزيع العالمي للنسبة، وموقع القاهرة فيه.", "The worldwide distribution of that share, and where Cairo sits."],
  ex: { what: ["بيحسب لكل كائن نسبة أكبر مدينة من سكانه، ويطلع الوسيط والتوزيع، وموقع مصر.",
               "It computes each feature's largest-city share, the median and the spread, and Egypt's position."],
        ana: ["زي ما تقول أكبر فرع لمحل بيبيع نص مبيعات السلسلة: الرقم بيوصف تركيز النشاط في مكان واحد.",
              "Like a chain where the biggest branch makes half the sales: the figure describes how concentrated the activity is."],
        why: ["عشان تعرف إن القاهرة عندها 11.8% من سكان مصر، وده أقل من وسيط الدول، فمصر مش دولة مدينة واحدة."] },
  run: function () {
    var rows = [];
    Object.keys(PL.by).forEach(function (iso) {
      var sh = bigCityShare(iso);
      if (sh !== null && sh > 0) rows.push({ iso: iso, sh: sh * 100, big: PL.by[iso].big, bigp: PL.by[iso].bigp });
    });
    rows.sort(function (a, b) { return b.sh - a.sh; });
    var med = median(rows.map(function (r) { return r.sh; }));
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: figs([[t("كائنات لها مدينة وسكان", "Features with a city and people"), String(rows.length), "", ""],
                  [t("وسيط النسبة", "Median share"), pct(med, 1), "", ""],
                  [t("أعلى نسبة", "Highest share"), pct(rows[0].sh, 1), "", cname(rows[0].iso) + " · " + rows[0].big],
                  [t("نسبة مصر", "Egypt's share"), pct(me.sh, 1), "", me.big + " · " + fmt(me.bigp)],
                  [t("ترتيب مصر", "Egypt's rank"), String(rows.indexOf(me) + 1), t("من " + rows.length, "of " + rows.length), t("الأعلى أولاً", "highest first")]]) +
        tbl([t("الدولة", "Country"), t("أكبر مدينة", "Largest city"), t("سكانها", "Its people"), t("من سكان الدولة", "Of the country")],
          rows.slice(0, 6).map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, esc(r.big), fmt(r.bigp), pct(r.sh, 1)]; })) +
        svgBars(rows.slice(0, 12).map(function (r) { return { label: cname(r.iso) + " · " + r.big, v: r.sh, color: r.iso === "EGY" ? "#8c2f39" : "#0d6b62" }; }), { dec: 1, ml: 230, aria: t("نصيب أكبر مدينة", "Largest city share") }),
      f: "share = POP_MAX(largest place) ÷ POP_EST\nmedian over " + rows.length + " features = " + med.toFixed(2) + "%\n" +
        "Egypt: " + fmt(me.bigp) + " ÷ " + fmt(C.EGY.pop) + " = " + me.sh.toFixed(2) + "%",
      as: t("أكبر مدينة هنا هي أكبر نقطة مدينة في الطبقة، ومش بالضرورة أكبر تجمع حضري في الواقع؛ وسكانها رقم منشور مش محسوب.",
            "The largest city here is the layer's largest place point, not necessarily the real largest urban agglomeration, and its population is a published figure, not a computed one."),
      cn: t("وسيط نصيب أكبر مدينة " + pct(med, 1) + " من سكان الدولة، وأعلى حالة " + cname(rows[0].iso) + " بـ" + pct(rows[0].sh, 1) +
            ". القاهرة عندها " + pct(me.sh, 1) + " من سكان مصر، وترتيب مصر " + (rows.indexOf(me) + 1) + " من " + rows.length + "، يعني أقل من الوسيط.",
            "The median largest-city share is " + pct(med, 1) + " of the country's people, the highest being " + cname(rows[0].iso) + " at " + pct(rows[0].sh, 1) +
            ". Cairo holds " + pct(me.sh, 1) + " of Egypt's people, ranking Egypt " + (rows.indexOf(me) + 1) + " of " + rows.length + ", below the median.")
    };
  }});

ana({ sec: "cities", lays: [LP, W10],
  t: ["أكبر مدن العالم في الطبقة", "The world's largest cities in the layer"],
  s: ["ترتيب نقاط المدن الكبرى، وموقع القاهرة.", "The ranking of the largest place points, and where Cairo sits."],
  ex: { what: ["بيرتب أكبر مدينة في كل كائن حسب سكانها، ويطلع أكبر عشر مدن، وموقع القاهرة بينهم.",
               "It ranks each feature's largest city by population, lists the top ten, and places Cairo among them."],
        ana: ["زي ما ترتب مدن العالم بطول البرج الأطول: الترتيب بيتغير حسب اللي بتقيسه، وده ترتيب السكان المقدّر.",
              "Like ranking cities by their tallest tower: the order depends on what you measure, and here it is estimated population."],
        why: ["عشان تعرف إن القاهرة أكبر نقطة مدينة في أفريقيا في الطبقة، ومكانها في العالم رقم محدد بيتحسب من الأرقام المنشورة."] },
  run: function () {
    var rows = [];
    Object.keys(PL.by).forEach(function (iso) {
      var v = PL.by[iso];
      if (v.bigp && C[iso]) rows.push({ iso: iso, big: v.big, pop: v.bigp });
    });
    rows.sort(function (a, b) { return b.pop - a.pop; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الترتيب", "Rank"), t("المدينة", "City"), t("الدولة", "Country"), t("السكان", "People"), t("من سكان الدولة", "Of the country")],
          rows.slice(0, 10).map(function (r, i) {
            return [String(i + 1), { html: "<b>" + esc(r.big) + "</b>" }, esc(cname(r.iso)), fmt(r.pop), pct(r.pop / C[r.iso].pop * 100, 1)];
          })) +
        figs([[t("مدن في القائمة", "Cities in the list"), String(rows.length), "", ""],
              [t("القاهرة", "Cairo"), fmt(me.pop), t("نسمة", "people"), ""],
              [t("ترتيب القاهرة", "Cairo's rank"), String(rows.indexOf(me) + 1), t("من " + rows.length, "of " + rows.length), ""],
              [t("أكبر مدينة", "Largest city"), rows[0].big, fmt(rows[0].pop), cname(rows[0].iso)],
              [t("القاهرة ÷ أكبر مدينة", "Cairo ÷ largest"), pct(me.pop / rows[0].pop * 100, 1), "", ""]]),
      f: "rank features by POP_MAX of their largest place\nCairo = " + fmt(me.pop) + " people, rank " + (rows.indexOf(me) + 1) + " of " + rows.length + "\n" +
        "largest = " + rows[0].big + " (" + cname(rows[0].iso) + ") " + fmt(rows[0].pop),
      as: t("الترتيب على أكبر نقطة في كل كائن، فمدينة في كائن صغير ممكن تطلع فوق مدينة أكبر في كائن كبير لو الرقم المنشور كده. الأرقام تقديرات لسنوات مختلفة.",
            "The ranking uses each feature's largest point, so a city in a small feature can outrank a larger one elsewhere if that is what the published figure says. The figures are estimates from different years."),
      cn: t("القاهرة " + fmt(me.pop) + " نسمة، ترتيبها " + (rows.indexOf(me) + 1) + " بين " + rows.length + " أكبر نقطة مدينة في الطبقة، وأكبر مدينة هي " +
            rows[0].big + " (" + cname(rows[0].iso) + ") بـ" + fmt(rows[0].pop) + ". القاهرة عندها " + pct(me.pop / rows[0].pop * 100, 1) + " من سكان أكبر مدينة.",
            "Cairo holds " + fmt(me.pop) + " people, ranking " + (rows.indexOf(me) + 1) + " of " + rows.length + " largest place points, with " +
            rows[0].big + " (" + cname(rows[0].iso) + ") first at " + fmt(rows[0].pop) + ". Cairo has " + pct(me.pop / rows[0].pop * 100, 1) + " of the largest city's people.")
    };
  }});

ana({ sec: "cities", lays: [LP],
  t: ["أحجام المدن المصرية: أين تقف الطبقة", "Egyptian city sizes: where the layer stops"],
  s: ["فئات سكانية لكل نقاط المدن المصرية الـ42.", "Population bands across Egypt's 42 place points."],
  ex: { what: ["بيقسم نقاط المدن المصرية لفئات سكانية، ويعد كل فئة، ويطلع أصغر نقطة وأكبرها.",
               "It splits Egypt's place points into population bands, counts each, and reports the smallest and largest point."],
        ana: ["زي ما ترتب صور عيلة من الأكبر للأصغر وتلاقي إن أصغر صورة مش مولود، ده حاجة تانية خالص.",
              "Like sorting family photos by size and finding the smallest one is not a baby but something else entirely."],
        why: ["عشان تعرف إن الطبقة بتحتفظ بالمدن الكبيرة وتقف عند حد معين، فمفيش فيها قرى ولا مدن صغيرة."] },
  run: function () {
    var bands = [[0, 5e4], [5e4, 1e5], [1e5, 5e5], [5e5, 1e6], [1e6, 1e9]];
    var rows = bands.map(function (b) {
      var l = PL.egy.filter(function (p) { return p.pop >= b[0] && p.pop < b[1]; });
      return { b: b, n: l.length, names: l.map(function (p) { return p.n; }).join(" · ") };
    });
    var sorted = PL.egy.slice().sort(function (a, b) { return b.pop - a.pop; });
    var sumP = PL.egy.reduce(function (s, p) { return s + p.pop; }, 0);
    return {
      html: tbl([t("الفئة", "Band"), t("عدد النقاط", "Points"), t("المدن", "Cities")],
          rows.map(function (r) { return [fmt(r.b[0]) + " – " + fmt(r.b[1]), String(r.n), esc(r.names || "—")]; })) +
        figs([[t("نقاط المدن", "Place points"), String(PL.egy.length), "", ""],
              [t("أكبر نقطة", "Largest point"), sorted[0].n, fmt(sorted[0].pop), pct(sorted[0].pop / sumP * 100, 1) + t(" من مجموع النقاط", " of the points' total")],
              [t("أصغر نقطة", "Smallest point"), sorted[sorted.length - 1].n, fmt(sorted[sorted.length - 1].pop), ""],
              [t("نقاط تحت 100 ألف", "Points under 100,000"), String(rows[0].n + rows[1].n), "", pct((rows[0].n + rows[1].n) / PL.egy.length * 100, 1)],
              [t("مجموع سكان النقاط", "Sum of the points"), fmt(sumP), "", pct(sumP / C.EGY.pop * 100, 1) + t(" من سكان مصر", " of Egypt's people")]]),
      f: "bands over POP_MAX of the " + PL.egy.length + " Egyptian place points\nsum of their people = " + fmt(sumP) + " vs POP_EST " + fmt(C.EGY.pop) + "\n" +
        "smallest = " + sorted[sorted.length - 1].n + " " + fmt(sorted[sorted.length - 1].pop) + ", largest = " + sorted[0].n + " " + fmt(sorted[0].pop),
      as: t("سكان المدينة رقم منشور في الطبقة (POP_MAX)، وعدد سكان مصر حقل منفصل. النسبة بينهم تغطية نقاط، مش تعداد.",
            "A city's population is the layer's published POP_MAX and Egypt's population is a separate field. Their ratio is point coverage, not a census."),
      cn: t("أصغر نقطة مدينة مصرية في الطبقة " + sorted[sorted.length - 1].n + " بـ" + fmt(sorted[sorted.length - 1].pop) + " نسمة، و" +
            (rows[0].n + rows[1].n) + " نقطة تحت 100 ألف من " + PL.egy.length + ". الطبقة بتقف عند حد معين من الحجم، والـ" + PL.egy.length +
            " نقطة بتغطي " + pct(sumP / C.EGY.pop * 100, 1) + " من سكان مصر.",
            "The smallest Egyptian place point is " + sorted[sorted.length - 1].n + " at " + fmt(sorted[sorted.length - 1].pop) + " people, and " +
            (rows[0].n + rows[1].n) + " of the " + PL.egy.length + " points are under 100,000. The layer stops at a size threshold, and its " +
            PL.egy.length + " points cover " + pct(sumP / C.EGY.pop * 100, 1) + " of Egypt's people.")
    };
  }});

ana({ sec: "cities", lays: [LP, LG1],
  t: ["42 مدينة على 27 محافظة", "42 cities across 27 governorates"],
  s: ["توزيع نقاط المدن على محافظات مصر، وأي محافظة بلا نقطة.", "How the place points fall across Egypt's governorates, and which has none."],
  ex: { what: ["بيربط كل مدينة مصرية بمحافظتها من حقل المحافظة في الطبقة، ويعد المدن لكل محافظة، ويطلع المحافظات اللي مالهاش نقطة.",
               "It joins each Egyptian place to its governorate using the layer's province field, counts cities per governorate, and names the governorates with none."],
        ana: ["زي ما توزّع فروع بنك على المحافظات وتلاقي محافظة كاملة من غير فرع.",
              "Like spreading bank branches across governorates and finding one with no branch."],
        why: ["عشان تعرف إن التغطية مش متساوية، وإن محافظة كاملة ممكن تكون من غير نقطة مدينة في الطبقة."] },
  run: function () {
    var cnt = {};
    PL.egy.forEach(function (p) { cnt[p.adm1] = (cnt[p.adm1] || 0) + 1; });
    var govs = A1.egy.map(function (g) { return { n: g.n, a: g.a, c: cnt[g.n] || 0 }; });
    var none = govs.filter(function (g) { return g.c === 0; });
    var most = govs.slice().sort(function (a, b) { return b.c - a.c; })[0];
    var unmatched = PL.egy.filter(function (p) { return !A1.egy.some(function (g) { return g.n === p.adm1; }); });
    return {
      html: tbl([t("المحافظة", "Governorate"), t("المساحة (كم²)", "Area (km²)"), t("مدن", "Cities"), t("المدن", "The cities")],
          govs.slice().sort(function (a, b) { return b.c - a.c; }).map(function (g) {
            var names = PL.egy.filter(function (p) { return p.adm1 === g.n; }).map(function (p) { return p.n; }).join(" · ");
            return [{ html: "<b>" + esc(g.n) + "</b>" }, fmt(g.a), String(g.c), esc(names || "—")];
          })) +
        figs([[t("محافظات في الطبقة", "Governorates in the layer"), String(A1.egy.length), "", ""],
              [t("محافظات بنقطة مدينة", "With a city point"), String(govs.length - none.length), "", ""],
              [t("محافظات بلا نقطة", "With no point"), String(none.length), "", none.map(function (g) { return g.n; }).join(" · ")],
              [t("أكتر محافظة مدن", "Most cities"), most.n, String(most.c), ""],
              [t("مدن غير مربوطة", "Unmatched cities"), String(unmatched.length), "", unmatched.map(function (p) { return p.n + " (" + p.adm1 + ")"; }).join(" · ")]]) +
        cap(t("الربط بالاسم: حقل المحافظة في طبقة المدن لازم يطابق اسم المحافظة في طبقة المحافظات حرفياً. أي اختلاف في الاسم بيطلّع المدينة «غير مربوطة».",
          "The join is by name: the province field in the cities layer must match the province name in the provinces layer exactly. Any difference leaves the city unmatched.")),
      f: "cities per governorate = count(places where adm1 = governorate name)\n" + govs.map(function (g) { return g.n + " = " + g.c; }).join(", ") +
        "\nunmatched place points = " + unmatched.length,
      as: t("الربط بالاسم مش بكود، لأن طبقة المدن مابتديش كود المحافظة. لو الاسم اتكتب بشكل مختلف، المدينة بتتحسب بره أي محافظة.",
            "The join is by name rather than code because the cities layer gives no province code. If the name is spelled differently, the city falls outside every governorate."),
      cn: t("الـ42 نقطة موزعة على " + (govs.length - none.length) + " محافظة من " + A1.egy.length + "، و" + none.length + " محافظة مالهاش نقطة مدينة في الطبقة" +
            (none.length ? " (" + none.map(function (g) { return g.n; }).join(" و") + ")" : "") + ". أكتر محافظة مدن هي " + most.n + " بـ" + most.c +
            " مدن، و" + unmatched.length + " مدينة مش مربوطة بأي محافظة.",
            "The 42 points fall across " + (govs.length - none.length) + " of " + A1.egy.length + " governorates, and " + none.length + " governorates have no city point" +
            (none.length ? " (" + none.map(function (g) { return g.n; }).join(" and ") + ")" : "") + ". The most cities are in " + most.n + " with " + most.c +
            ", and " + unmatched.length + " cities match no governorate.")
    };
  }});

ana({ sec: "cities", lays: [LP, W10],
  t: ["العواصم: مين عنده عاصمة في الطبقة", "Capitals: who has one in the layer"],
  s: ["حقل العاصمة في طبقة المدن، لكل كائن عنده مدن.", "The capital flag in the cities layer, for every feature with places."],
  ex: { what: ["بيعد الكائنات اللي فيها نقطة مدينة معلّمة كعاصمة، ويطلع اللي مالهاش، ويشوف هل العاصمة هي أكبر مدينة.",
               "It counts features with a point flagged as a capital, names those without one, and checks whether the capital is the largest city."],
        ana: ["زي ما تدوّر على علم الدولة على الخريطة: موجود أو مش موجود، والغياب مالوش معنى سياسي.",
              "Like looking for a country's flag on a map: present or absent, and absence has no political meaning."],
        why: ["عشان تعرف إن علامة العاصمة موجودة لـ196 كائن بس، وإن غيابها بيأثر على أي تحليل بيعتمد عليها."] },
  run: function () {
    var withCap = Object.keys(PL.by).filter(function (k) { return PL.by[k].cap > 0; });
    var without = Object.keys(PL.by).filter(function (k) { return !PL.by[k].cap; });
    var egCap = PL.egy.filter(function (p) { return p.cap; });
    return {
      html: figs([[t("كائنات عندها نقاط مدن", "Features with place points"), String(Object.keys(PL.by).length), "", ""],
                  [t("فيها عاصمة معلّمة", "With a flagged capital"), String(withCap.length), "", ""],
                  [t("بلا عاصمة معلّمة", "Without a flagged capital"), String(without.length), "", pct(without.length / Object.keys(PL.by).length * 100, 1)],
                  [t("عاصمة مصر في الطبقة", "Egypt's capital in the layer"), egCap.length ? egCap[0].n : "—", egCap.length ? fmt(egCap[0].pop) : "", ""],
                  [t("عدد عواصم مصر", "Egypt's capital points"), String(egCap.length), "", t("لازم تكون واحدة", "should be one")]]) +
        tbl([t("كائن بلا عاصمة معلّمة (أول 10)", "Features with no flagged capital (first 10)"), t("عدد مدنه", "Its places"), t("أكبر مدينة", "Largest city")],
          without.slice(0, 10).map(function (k) { return [{ html: esc(cname(k)) }, String(PL.by[k].n), esc(PL.by[k].big || "—")]; })),
      f: "count features where PLACECLS = Admin-0 capital\nwith capital = " + withCap.length + ", without = " + without.length + ", total with places = " + Object.keys(PL.by).length + "\n" +
        "Egypt: " + egCap.map(function (p) { return p.n + " " + p.f; }).join(", "),
      as: t("الحقل CLASS في الطبقة بيعلّم العاصمة الإدارية، ومش بيقول إن العاصمة هي أكبر مدينة ولا لأ.",
            "The layer's class field flags the administrative capital; it does not say whether the capital is the largest city."),
      cn: t(withCap.length + " كائناً من " + Object.keys(PL.by).length + " عندها نقطة عاصمة معلّمة، و" + without.length + " لأ. مصر عندها " + egCap.length +
            " نقطة عاصمة (" + (egCap.length ? egCap[0].n : "—") + ")، وأي تحليل بيعتمد على حقل العاصمة بيسقط الـ" + without.length + " كائن التانية.",
            withCap.length + " of the " + Object.keys(PL.by).length + " features with place points have a flagged capital, and " + without.length + " do not. Egypt has " +
            egCap.length + " capital point (" + (egCap.length ? egCap[0].n : "—") + "), and any analysis relying on the capital flag drops those " + without.length + " features.")
    };
  }});

ana({ sec: "cities", lays: [LP, LG1],
  t: ["كثافة المدن في المحافظات: مدينة لكل 1000 كم²", "City density by governorate: cities per 1,000 km²"],
  s: ["عدد المدن مقسوم على مساحة المحافظة، وأعلى وأقل ثلاث.", "Cities over governorate area, with the top and bottom three."],
  ex: { what: ["بيحسب لكل محافظة عدد مدنها مقسوم على مساحتها، ويطلع أعلى وأقل ثلاث، ويقارن بالقاهرة.",
               "It computes each governorate's cities over its area, lists the top and bottom three, and compares with Cairo."],
        ana: ["زي ما تقارن عدد المحلات في شارع ضيق بعددها في طريق صحراوي: نفس العدد ممكن، والكثافة مختلفة تماماً.",
              "Like comparing shops on a narrow street with shops on a desert road: the same count, a completely different density."],
        why: ["عشان الكثافة بتوضح إن المحافظات الصغيرة هي اللي فيها معظم نقاط المدن، والكبيرة فاضية تقريباً."] },
  run: function () {
    var cnt = {};
    PL.egy.forEach(function (p) { cnt[p.adm1] = (cnt[p.adm1] || 0) + 1; });
    var rows = A1.egy.map(function (g) { return { n: g.n, a: g.a, c: cnt[g.n] || 0, d: ((cnt[g.n] || 0) / g.a) * 1000 }; });
    var byD = rows.slice().sort(function (a, b) { return b.d - a.d; });
    return {
      html: tbl([t("المحافظة", "Governorate"), t("المساحة (كم²)", "Area (km²)"), t("مدن", "Cities"), t("لكل 1000 كم²", "Per 1,000 km²")],
          rows.slice().sort(function (a, b) { return b.d - a.d; }).map(function (r) {
            return [{ html: "<b>" + esc(r.n) + "</b>" }, fmt(r.a), String(r.c), fmt(r.d, 4)];
          })) +
        figs([[t("أعلى كثافة", "Densest"), byD[0].n, fmt(byD[0].d, 4) + " " + t("مدينة/1000 كم²", "cities/1,000 km²"), byD[0].c + t(" مدن على ", " cities over ") + fmt(byD[0].a) + " km²"],
              [t("أقل كثافة", "Least dense"), byD[byD.length - 1].n, fmt(byD[byD.length - 1].d, 4), byD[byD.length - 1].c + t(" مدن على ", " cities over ") + fmt(byD[byD.length - 1].a) + " km²"],
              [t("الفرق", "Ratio"), fmt(byD[0].d / Math.max(1e-9, byD[byD.length - 1].d), 0) + "×", "", t("بين أعلى وأقل محافظة", "between the extremes")],
              [t("كثافة مصر كلها", "Egypt overall"), fmt(PL.egy.length / C.EGY.a10 * 1000, 4), t("مدينة/1000 كم²", "cities/1,000 km²"), ""]]),
      f: "density = cities(governorate) ÷ area(governorate) × 1,000\n" + byD.slice(0, 3).map(function (r) { return r.n + ": " + r.c + " ÷ " + fmt(r.a) + " × 1000 = " + r.d.toFixed(4); }).join("\n"),
      as: t("المساحة من طبقة المحافظات (محسوبة من الشكل)، والمدن من طبقة المدن بالربط بالاسم. محافظة بلا مدينة مسجّلة بتطلع صفر، وده غياب في الطبقة مش في الواقع.",
            "Area comes from the provinces layer (computed from shape) and cities from the cities layer joined by name. A governorate with no recorded city shows zero, which is a gap in the layer, not in reality."),
      cn: t("أعلى كثافة مدن " + byD[0].n + " بـ" + fmt(byD[0].d, 4) + " مدينة لكل 1000 كم²، وأقلها " + byD[byD.length - 1].n + " بـ" +
            fmt(byD[byD.length - 1].d, 4) + "، أي فرق " + fmt(byD[0].d / Math.max(1e-9, byD[byD.length - 1].d), 0) + " مرة. نقاط المدن متركزة في المحافظات الصغيرة.",
            "The densest governorate is " + byD[0].n + " at " + fmt(byD[0].d, 4) + " cities per 1,000 km² and the sparsest is " + byD[byD.length - 1].n + " at " +
            fmt(byD[byD.length - 1].d, 4) + ", a " + fmt(byD[0].d / Math.max(1e-9, byD[byD.length - 1].d), 0) + "-fold gap. Place points cluster in the small governorates.")
    };
  }});

ana({ sec: "cities", lays: [LP, W10],
  t: ["القاهرة في أفريقيا: أكبر نقطة مدينة", "Cairo in Africa: the largest place point"],
  s: ["ترتيب أكبر مدن القارة، ونصيب مصر من مجموع العشر الأولى.", "Africa's largest cities ranked, and Egypt's share of the top ten's people."],
  ex: { what: ["بيرتب أكبر مدينة في كل كائن أفريقي حسب سكانها، ويطلع العشر الأولى، ويحسب نصيب القاهرة منهم.",
               "It ranks each African feature's largest city by population, lists the top ten, and computes Cairo's share of their people."],
        ana: ["زي ما ترتب أطول عمارة في كل مدينة في قارة: الترتيب بيوصف الحجم، مش الأهمية.",
              "Like ranking the tallest building in each city across a continent: the order describes size, not importance."],
        why: ["عشان تعرف إن القاهرة أكبر نقطة مدينة أفريقية في الطبقة، وإن الفرق مع اللي بعدها محسوب من الأرقام المنشورة."] },
  run: function () {
    var rows = [];
    Object.keys(PL.by).forEach(function (iso) {
      var v = PL.by[iso];
      if (v.bigp && C[iso] && C[iso].cont === "Africa") rows.push({ iso: iso, big: v.big, pop: v.bigp });
    });
    rows.sort(function (a, b) { return b.pop - a.pop; });
    var top10 = rows.slice(0, 10);
    var sum10 = top10.reduce(function (s, r) { return s + r.pop; }, 0);
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    var second = rows[1];
    return {
      html: tbl([t("الترتيب", "Rank"), t("المدينة", "City"), t("الدولة", "Country"), t("السكان", "People")],
          top10.map(function (r, i) { return [String(i + 1), { html: "<b>" + esc(r.big) + "</b>" }, esc(cname(r.iso)), fmt(r.pop)]; })) +
        figs([[t("القاهرة", "Cairo"), fmt(me.pop), t("نسمة", "people"), t("الأولى في أفريقيا", "first in Africa")],
              [t("الثانية", "Second"), second.big, fmt(second.pop), cname(second.iso)],
              [t("القاهرة ÷ الثانية", "Cairo ÷ second"), fmt(me.pop / second.pop, 2) + "×", "", ""],
              [t("نصيب القاهرة من العشر", "Cairo's share of the ten"), pct(me.pop / sum10 * 100, 1), "", fmt(sum10) + t(" نسمة للعشر", " people in the ten")],
              [t("دول في العشر", "Countries in the ten"), String(top10.length), "", top10.map(function (r) { return r.iso; }).join(" · ")]]),
      f: "Africa = features with CONTINENT = Africa\nCairo = " + fmt(me.pop) + ", second = " + second.big + " " + fmt(second.pop) + "\n" +
        "top ten total = " + fmt(sum10) + ", Cairo share = " + (me.pop / sum10 * 100).toFixed(1) + "%",
      as: t("المقارنة على أكبر نقطة مدينة لكل كائن أفريقي في الطبقة، والأرقام تقديرات لسنوات مختلفة، فمصر ممكن تكون أحدث أو أقدم من غيرها.",
            "The comparison uses each African feature's largest place point, and the figures are estimates from different years, so Egypt's may be newer or older than the others."),
      cn: t("القاهرة أكبر نقطة مدينة في أفريقيا بـ" + fmt(me.pop) + " نسمة، و" + fmt(me.pop / second.pop, 2) + " مرة " + second.big +
            " (" + cname(second.iso) + ") اللي بعدها. نصيبها " + pct(me.pop / sum10 * 100, 1) + " من سكان أكبر عشر مدن أفريقية في الطبقة.",
            "Cairo is Africa's largest place point at " + fmt(me.pop) + " people, " + fmt(me.pop / second.pop, 2) + " times " + second.big +
            " (" + cname(second.iso) + ") in second place. It holds " + pct(me.pop / sum10 * 100, 1) + " of the ten largest African cities' people.")
    };
  }});
