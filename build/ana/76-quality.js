/* ============================================================================
   Section 10 — Data quality and topology (82–91)
   ========================================================================== */
sec("quality", "جودة البيانات والطوبولوجيا", "Data quality and topology");

function areaErr(scale) {
  return C10.filter(function (c) { return c[scale] && c.a10; })
    .map(function (c) { return Math.abs((c[scale] - c.a10) / c.a10) * 100; });
}

ana({ sec: "quality", lays: [W50, W110, W10],
  t: ["أي خطوة تصغير أغلى: 50م ولا 110م؟", "Which generalisation step costs more: 50m or 110m?"],
  s: ["وسيط خطأ المساحة عند كل خطوة.", "The median area error at each step."],
  ex: { what: ["بيحسب خطأ المساحة لكل كائن عند 50م وعند 110م مقابل 10م، ويطلع الوسيط في الحالتين، ونسبة الخطوة التانية للأولى.",
               "It computes each feature's area error at 50m and at 110m against 10m, the median in each case, and the ratio between the steps."],
        ana: ["زي ما تصغّر صورة مرتين: التصغير الأول بيشيل تفاصيل، والتاني بيشيل شكل الصورة نفسها.",
              "Like shrinking a photo twice: the first pass drops detail, the second changes the shape."],
        why: ["عشان تعرف إن معظم الخطأ جاي من الخطوة التانية، وإن 50م لوحدها كفاية لمعظم الاستخدامات."] },
  run: function () {
    var e50 = areaErr("a50"), e110 = areaErr("a110");
    var m50 = median(e50), m110 = median(e110);
    return {
      html: figs([[t("كائنات عند 50م", "Features at 50m"), String(e50.length), "", ""],
                  [t("وسيط الخطأ عند 50م", "Median error at 50m"), pct(m50, 3), "", ""],
                  [t("وسيط الخطأ عند 110م", "Median error at 110m"), pct(m110, 3), "", ""],
                  [t("الخطوة التانية ÷ الأولى", "Second step ÷ first"), fmt(m110 / m50, 1) + "×", "", ""],
                  [t("نصيب الخطوة التانية", "Second step's share"), pct((m110 - m50) / m110 * 100, 1), "", t("من الخطأ الكلي", "of the total error")]]) +
        svgBars([{ label: "1:50m", v: m50, color: "#1f4e79" }, { label: "1:110m", v: m110, color: "#a9551a" }], { dec: 3, ml: 90, aria: t("وسيط الخطأ عند كل مقياس", "Median error by scale") }),
      f: "error(scale) = |area_scale − area_10m| ÷ area_10m × 100, median over features\n50m: median = " + m50.toFixed(3) + "%\n110m: median = " + m110.toFixed(3) + "%\nratio = " + (m110 / m50).toFixed(1),
      as: t("المرجع هو 1:10م نفسه، ومش مساحة رسمية. الخطأ بيقيس تغيّر الشكل مع التصغير، مش خطأ في البيانات.",
            "The reference is 1:10m itself, not an official area. The error measures how the shape changes with generalisation, not an error in the data."),
      cn: t("وسيط الخطأ عند 50م " + pct(m50, 2) + "، وعند 110م " + pct(m110, 2) + "، فالخطوة من 50م لـ110م بتضيف " +
            pct((m110 - m50) / m110 * 100, 1) + " من الخطأ الكلي. التصغير القاسي هو اللي بيغيّر المساحة.",
            "The median error is " + pct(m50, 2) + " at 50m and " + pct(m110, 2) + " at 110m, so the 50m-to-110m step adds " +
            pct((m110 - m50) / m110 * 100, 1) + " of the total error. The harsh step is what changes the area.")
    };
  }});

ana({ sec: "quality", lays: [W110, W10],
  t: ["الكائنات اللي بتختفي عند 1:110م: 81 كائناً و23 مليون نسمة", "What vanishes at 1:110m: 81 features and 23 million people"],
  s: ["اللي مش موجود في الملف الصغير، وسكانه.", "What the small file does not hold, and its people."],
  ex: { what: ["بيقارن كائنات 1:10م بكائنات 1:110م، ويطلع اللي مش موجود في الصغير، ويجمع سكانه ومساحته، ويسمّي أكبرها سكاناً.",
               "It compares 1:10m features with 1:110m, lists those missing from the small file, sums their people and area, and names the largest by population."],
        ana: ["زي ما تطبع خريطة العالم على ورقة A4 وتلاقي دول كاملة مش موجودة: الورقة صغيرة، والدول موجودة.",
              "Like printing a world map on A4 and finding whole countries missing: the sheet is small, the countries are not."],
        why: ["عشان تعرف إن التصغير بيشيل كائنات كاملة، وإن 23 مليون نسمة عايشين في كائنات مش مرسومة عند 110م."] },
  run: function () {
    var missing = C10.filter(function (c) { return !c.a110; });
    var byPop = missing.slice().sort(function (a, b) { return b.pop - a.pop; });
    var popSum = missing.reduce(function (s, c) { return s + c.pop; }, 0);
    return {
      html: figs([[t("كائنات مفقودة", "Missing features"), String(missing.length), t("من 258", "of 258"), pct(missing.length / C10.length * 100, 1)],
                  [t("مساحتها", "Their area"), fmt(missing.reduce(function (s, c) { return s + c.a10; }, 0)), t("كم²", "km²"), ""],
                  [t("سكانها", "Their people"), fmt(popSum), t("نسمة", "people"), ""],
                  [t("أكبرهم سكاناً", "Largest by people"), cname(byPop[0].iso), fmt(byPop[0].pop), ""]]) +
        tbl([t("الكائن", "Feature"), t("السكان", "People"), t("المساحة (كم²)", "Area (km²)")],
          byPop.slice(0, 8).map(function (c) { return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" }, fmt(c.pop), fmt(c.a10)]; })) +
        svgBars(byPop.slice(0, 8).map(function (c, i) { return { label: cname(c.iso), v: c.pop / 1e6, color: COLORS[i % COLORS.length] }; }), { dec: 2, ml: 190, aria: t("سكان الكائنات المفقودة", "People in the missing features") }) +
        cap(t("المحور: مليون نسمة. الكائنات دي موجودة عند 1:10م ومش موجودة عند 1:110م، وسكانها أرقام منشورة في الطبقة.")),
      f: "missing = features with no 1:110m geometry = " + missing.length + "\n" +
        "their people = " + fmt(popSum) + " (" + (popSum / C10.reduce(function (s, c) { return s + c.pop; }, 0) * 100).toFixed(2) + "% of the layer's total)\n" +
        "largest = " + byPop[0].en + " " + fmt(byPop[0].pop),
      as: t("الكائن ممكن يكون موجود عند 110م باسم أو كود مختلف، فالغياب هنا غياب بالمطابقة على كود ISO. الحالة دي محتملة في المناطق اللي اسمها بيتغير.",
            "A feature can exist at 110m under a different name or code, so absence here is absence on an ISO-code match. That is possible for areas whose naming changes."),
      cn: t(missing.length + " كائناً من " + C10.length + " مش موجودين في ملف 1:110م، وسكانهم " + fmt(popSum) + " نسمة. أكبرها " + cname(byPop[0].iso) +
            " بـ" + fmt(byPop[0].pop) + ". التصغير مش بيبسّط الخطوط بس: بيشيل كائنات كاملة من الخريطة.",
            missing.length + " of " + C10.length + " features are absent from the 1:110m file, holding " + fmt(popSum) + " people. The largest is " + cname(byPop[0].iso) +
            " with " + fmt(byPop[0].pop) + ". Generalisation does not only smooth lines: it removes whole features from the map.")
    };
  }});

ana({ sec: "quality", lays: [W10],
  t: ["كثافة النقاط: مصر مقابل العالم", "Point density: Egypt against the world"],
  s: ["نقطة حدود لكل 1000 كم²، للكائنات كلها.", "Boundary points per 1,000 km², across features."],
  ex: { what: ["بيحسب لكل كائن عدد نقاط حدوده مقسوماً على مساحته، ويطلع وسيط العالم وموقع مصر.",
               "It computes each feature's boundary points over its area, the world median, and Egypt's position."],
        ana: ["زي ما تقيس عدد النقاط في رسم خط بكرة: الخط الطويل المستقيم محتاج نقاط أقل من الخط المتعرج.",
              "Like counting the points in a line drawing: a long straight line needs fewer points than a wiggly one."],
        why: ["عشان تعرف إن حدود مصر أغلبها خطوط مستقيمة في الصحراء، فعدد نقاطها أقل من المتوسط بالنسبة لمساحتها."] },
  run: function () {
    var rows = C10.filter(function (c) { return c.a10 > 0 && c.v10 > 0; }).map(function (c) {
      return { iso: c.iso, d: c.v10 / (c.a10 / 1000), v: c.v10, a: c.a10 };
    });
    var sorted = rows.slice().sort(function (a, b) { return b.d - a.d; });
    var med = median(rows.map(function (r) { return r.d; }));
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: figs([[t("نقاط حدود مصر", "Egypt's boundary points"), fmt(me.v), "", ""],
                  [t("لكل 1000 كم²", "Per 1,000 km²"), fmt(me.d, 2), "", ""],
                  [t("وسيط العالم", "World median"), fmt(med, 2), "", ""],
                  [t("مصر ÷ الوسيط", "Egypt ÷ median"), fmt(me.d / med, 2) + "×", "", ""],
                  [t("ترتيب مصر", "Egypt's rank"), String(sorted.indexOf(me) + 1), t("من " + rows.length, "of " + rows.length), t("الأعلى أولاً", "highest first")]]) +
        tbl([t("أعلى ست", "Top six"), t("نقاط", "Points"), t("لكل 1000 كم²", "Per 1,000 km²")],
          sorted.slice(0, 6).map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.v), fmt(r.d, 2)]; })) +
        svgScatter(rows.map(function (r) { return [Math.log(r.a) / Math.LN10, Math.min(40, r.d), cname(r.iso) + ": " + r.d.toFixed(2), 3, r.iso === "EGY" ? "#8c2f39" : "#0d6b62"]; }), { aria: t("المساحة مقابل كثافة النقاط", "Area against point density") }) +
        cap(t("المحور الأفقي: لوغاريتم المساحة بالكيلومتر المربع. المحور الرأسي: نقطة لكل 1000 كم²، مقطوع عند 40. الأحمر مصر.")),
      f: "density = v10 ÷ (a10 ÷ 1,000)\nEgypt: " + fmt(me.v) + " ÷ " + fmt(me.a / 1000, 1) + " = " + me.d.toFixed(2) + "\nmedian = " + med.toFixed(2) + ", ratio = " + (me.d / med).toFixed(2),
      as: t("عدد النقاط حقل منشور في الطبقة (الرؤوس الفعلية للمضلع)، والمساحة محسوبة من نفس النقاط، فالنسبة دي داخلية للطبقة.",
            "The point count is a published field in the layer (the polygon's actual vertices) and the area is computed from the same points, so the ratio is internal to the layer."),
      cn: t("مصر عندها " + fmt(me.d, 2) + " نقطة لكل 1000 كم² مقابل وسيط " + fmt(med, 2) + "، أي " + fmt(me.d / med, 2) + " مرة الوسيط، وترتيبها " +
            (sorted.indexOf(me) + 1) + " من " + rows.length + ". حدود مصر أغلبها مستقيمة، فبتحتاج نقاط أقل لكل كيلومتر مربع.",
            "Egypt has " + fmt(me.d, 2) + " points per 1,000 km² against a median of " + fmt(med, 2) + ", " + fmt(me.d / med, 2) + " times the median, ranking " +
            (sorted.indexOf(me) + 1) + " of " + rows.length + ". Most of Egypt's border is straight, so it needs fewer points per square kilometre.")
    };
  }});

ana({ sec: "quality", lays: [W10],
  t: ["بايت لكل نقطة: تكلفة التفصيل", "Bytes per point: the price of detail"],
  s: ["حجم كل طبقة مقسوماً على عدد نقاطها.", "Each layer's size over its point count."],
  ex: { what: ["بياخد حجم كل طبقة بالبايت من الفهرس، ويقسمه على عدد نقاطها، ويطلع أغلى وأرخص طبقة.",
               "It takes each layer's byte size from the index, divides by its point count, and reports the most and least expensive."],
        ana: ["زي ما تقارن تكلفة تخزين صور: الصورة الكبيرة مش أغلى بالضرورة لو مضغوطة.",
              "Like comparing the cost of storing photos: the bigger image is not always the more expensive one."],
        why: ["عشان تعرف إن تكلفة النقطة مش ثابتة، وإن الطبقات اللي فيها خصائص كتير بتكلف أكتر لكل نقطة."] },
  run: function () {
    var rows = META.layers.filter(function (l) { return l.v > 0; }).map(function (l) {
      return { c: l.c, b: l.b, v: l.v, per: l.b / l.v };
    }).sort(function (a, b) { return b.per - a.per; });
    var totB = META.layers.reduce(function (s, l) { return s + l.b; }, 0);
    var totV = META.layers.reduce(function (s, l) { return s + l.v; }, 0);
    return {
      html: tbl([t("الطبقة", "Layer"), t("بايت", "Bytes"), t("نقاط", "Points"), t("بايت/نقطة", "Bytes/point")],
          rows.map(function (r) { return [{ html: esc(r.c) }, fmt(r.b), fmt(r.v), fmt(r.per, 1)]; })) +
        figs([[t("أغلى طبقة لكل نقطة", "Most expensive per point"), rows[0].c, fmt(rows[0].per, 1), ""],
              [t("أرخص طبقة لكل نقطة", "Cheapest per point"), rows[rows.length - 1].c, fmt(rows[rows.length - 1].per, 1), ""],
              [t("إجمالي الحجم", "Total size"), fmt(totB / 1024), t("كيلوبايت", "KB"), ""],
              [t("إجمالي النقاط", "Total points"), fmt(totV), "", fmt(totB / totV, 1) + t(" بايت للنقطة", " bytes per point")]]) +
        cap(t("الحجم هو حجم ملفات SHP+DBF+SHX كما هي في الأرشيف، فالنقطة بتكلف أكتر في الطبقات اللي فيها خصائص نصية كتير.")),
      f: "bytes per point = file bytes ÷ point count\ntotal = " + fmt(totB) + " ÷ " + fmt(totV) + " = " + (totB / totV).toFixed(1) + " bytes\n" +
        "most expensive: " + rows[0].c + " " + rows[0].per.toFixed(1),
      as: t("الحجم للطبقة كلها بملفاتها، ومش مقاس على الضغط. الرقم بيوصف تكلفة التخزين، مش قيمة المعلومة.",
            "The size is the whole layer with its files, not measured after compression. The figure describes storage cost, not the value of the information."),
      cn: t("متوسط التكلفة " + fmt(totB / totV, 1) + " بايت لكل نقطة. أغلى طبقة " + rows[0].c + " بـ" + fmt(rows[0].per, 1) + " بايت/نقطة، وأرخصها " +
            rows[rows.length - 1].c + " بـ" + fmt(rows[rows.length - 1].per, 1) + ". التفصيل مش بيتكلف بنفس السعر في كل طبقة.",
            "The average is " + fmt(totB / totV, 1) + " bytes per point. The most expensive layer is " + rows[0].c + " at " + fmt(rows[0].per, 1) +
            " bytes per point and the cheapest is " + rows[rows.length - 1].c + " at " + fmt(rows[rows.length - 1].per, 1) + ". Detail does not cost the same in every layer.")
    };
  }});

ana({ sec: "quality", lays: [LG1, W10],
  t: ["محافظات مصر: أكبر وأصغر", "Egypt's governorates: largest and smallest"],
  s: ["المساحات المحسوبة، ونسبة التركيز.", "Computed areas, and how concentrated they are."],
  ex: { what: ["بيرتب المحافظات بالمساحة المحسوبة، ويطلع أكبر وأصغر واحدة، والنسبة بينهم، وحصة أكبر خمس من مساحة المحافظات.",
               "It ranks governorates by computed area, reports the largest and smallest, their ratio, and the top five's share of the governorate total."],
        ana: ["زي ما ترتب محافظات بالمساحة وتلاقي واحدة مساحتها زي قرية: الرقم بيقول إن فيه مشكلة في الرسم.",
              "Like ranking governorates by area and finding one the size of a village: the figure says something is wrong with the drawing."],
        why: ["عشان تعرف إن الأقصر مرسومة 12 كم² بس، وإن أكبر خمس محافظات بتحمل 87% من مساحة المحافظات."] },
  run: function () {
    var rows = A1.egy.slice().sort(function (a, b) { return b.a - a.a; });
    var sumA = rows.reduce(function (s, g) { return s + g.a; }, 0);
    var top5 = rows.slice(0, 5).reduce(function (s, g) { return s + g.a; }, 0);
    return {
      html: tbl([t("المحافظة", "Governorate"), t("المساحة (كم²)", "Area (km²)"), t("من مساحة المحافظات", "Of the governorates"), t("من مساحة مصر", "Of Egypt")],
          rows.map(function (g) { return [{ html: "<b>" + esc(g.n) + "</b>" }, fmt(g.a), pct(g.a / sumA * 100, 2), pct(g.a / C.EGY.a10 * 100, 2)]; })) +
        figs([[t("أكبر محافظة", "Largest"), rows[0].n, fmt(rows[0].a), pct(rows[0].a / sumA * 100, 1)],
              [t("أصغر محافظة", "Smallest"), rows[rows.length - 1].n, fmt(rows[rows.length - 1].a), pct(rows[rows.length - 1].a / sumA * 100, 3)],
              [t("أكبر ÷ أصغر", "Largest ÷ smallest"), fmt(rows[0].a / rows[rows.length - 1].a, 0) + "×", "", ""],
              [t("حصة أكبر خمس", "Top five share"), pct(top5 / sumA * 100, 1), "", ""],
              [t("مجموع المحافظات", "Governorate total"), fmt(sumA), t("كم²", "km²"), pct(sumA / C.EGY.a10 * 100, 2) + t(" من مساحة مصر", " of Egypt")]]),
      f: "areas = computed from each governorate polygon\nlargest = " + rows[0].n + " " + fmt(rows[0].a) + " km²\nsmallest = " + rows[rows.length - 1].n + " " + fmt(rows[rows.length - 1].a) +
        " km²\nratio = " + (rows[0].a / rows[rows.length - 1].a).toFixed(0) + "\ntop five = " + (top5 / sumA * 100).toFixed(1) + "%",
      as: t("المساحات محسوبة من الشكل لأن حقل المساحة المنشور في الطبقة قيمته صفر لكل المحافظات المصرية الـ27.",
            "Areas are computed from shape because the layer's published area field is zero for all 27 Egyptian governorates."),
      cn: t("أكبر محافظة " + rows[0].n + " بـ" + fmt(rows[0].a) + " كم²، وأصغرها " + rows[rows.length - 1].n + " بـ" + fmt(rows[rows.length - 1].a) +
            " كم²، أي " + fmt(rows[0].a / rows[rows.length - 1].a, 0) + " مرة. أصغر محافظة مرسومة كده مستحيل تكون محافظة، والبرنامج بيعرض الرقم زي ما هو.",
            "The largest governorate is " + rows[0].n + " at " + fmt(rows[0].a) + " km² and the smallest is " + rows[rows.length - 1].n + " at " + fmt(rows[rows.length - 1].a) +
            " km², a " + fmt(rows[0].a / rows[rows.length - 1].a, 0) + "-fold gap. A governorate drawn that small cannot be one, and the app shows the figure as it is.")
    };
  }});

ana({ sec: "quality", lays: ["ne_10m_urban_areas", W10],
  t: ["المناطق الحضرية: 83 مضلعاً و4099 كم²", "Urban areas: 83 polygons and 4,099 km²"],
  s: ["عدد الأشكال ومتوسط مساحتها ونصيبها من مصر.", "Shape count, average size and share of Egypt."],
  ex: { what: ["بياخد عدد أشكال المناطق الحضرية داخل مصر ومساحتها الكلية، ويطلع المتوسط لكل شكل، ونصيبها من مساحة البلد.",
               "It takes the count and total area of urban polygons inside Egypt, their average size, and their share of the country."],
        ana: ["زي ما تعد بقع النور في صورة ليلية: كل بقعة مدينة أو جزء منها، ومجموعها بيقول قد إيه الأرض مبنية.",
              "Like counting patches of light in a night photo: each patch is a city or part of one, and their total says how much land is built up."],
        why: ["عشان تعرف إن المساحة الحضرية المرسومة 0.41% من مصر، وإن الرقم ده من إصدار قديم للطبقة."] },
  run: function () {
    var km2 = UR.egy_km2, n = UR.egy_n;
    return {
      html: figs([[t("أشكال حضرية", "Urban polygons"), fmt(n), "", ""],
                  [t("مساحتها", "Their area"), fmt(km2), t("كم²", "km²"), ""],
                  [t("المتوسط لكل شكل", "Average per shape"), fmt(km2 / n, 1), t("كم²", "km²"), ""],
                  [t("من مساحة مصر", "Of Egypt's area"), pct(km2 / C.EGY.a10 * 100, 2), "", ""],
                  [t("شكل لكل مدينة مرسومة", "Shapes per mapped city"), fmt(n / PL.egy.length, 1), "", PL.egy.length + t(" مدينة", " places")]]) +
        note(t("المناطق الحضرية أقدم إصدار في المجموعة (4.1.0)، والطبقة بترسم المناطق المبنية المتصلة، مش حدود المدن الإدارية.",
          "Urban areas are the oldest release in the set (4.1.0), and the layer draws contiguous built-up areas, not administrative city boundaries."), ""),
      f: "average = " + fmt(km2) + " ÷ " + n + " = " + (km2 / n).toFixed(1) + " km²\nshare = " + fmt(km2) + " ÷ " + fmt(C.EGY.a10) + " × 100 = " + (km2 / C.EGY.a10 * 100).toFixed(2) + "%",
      as: t("المساحة محسوبة من المضلعات داخل حدود مصر، والشكل اللي بيقطع الحدود بيتحسب بالكامل أو بيتسقط حسب مركزه.",
            "Area is computed from polygons inside Egypt's boundary, and a shape crossing the border is counted whole or dropped depending on its centre."),
      cn: t("الطبقة فيها " + n + " شكلاً حضرياً بمساحة " + fmt(km2) + " كم²، أي " + pct(km2 / C.EGY.a10 * 100, 2) + " من مساحة مصر، بمتوسط " +
            fmt(km2 / n, 1) + " كم² للشكل. الرقم بيوصف المناطق المبنية المرسومة، مش مساحة المدن الإدارية.",
            "The layer holds " + n + " urban polygons covering " + fmt(km2) + " km², " + pct(km2 / C.EGY.a10 * 100, 2) + " of Egypt's area, averaging " +
            fmt(km2 / n, 1) + " km² each. That describes the drawn built-up areas, not administrative city areas.")
    };
  }});

ana({ sec: "quality", lays: ["ne_10m_urban_areas", W10],
  t: ["لو كل المصريين عاشوا في المساحة الحضرية المرسومة", "If every Egyptian lived in the drawn urban area"],
  s: ["حساب تقديري للكثافة المطلوبة، مفصول عن الأرقام المقاسة.", "A projected density, kept apart from the measured figures."],
  ex: { what: ["بياخد سكان مصر ويقسّمهم على المساحة الحضرية المرسومة، ويقارن بالكثافة المتوسطة للبلد.",
               "It divides Egypt's people by the drawn urban area and compares with the country's average density."],
        ana: ["زي ما تقول لو كل أهل البلد وقفوا في الميدان: الرقم بيقول المساحة كافية ولا لأ، مش إن ده هيحصل.",
              "Like saying what happens if everyone stood in the square: the number says whether the space is enough, not that it will happen."],
        why: ["عشان تعرف إن 0.41% من الأرض لوحدها مش كفاية، والفرق بين الكثافتين بيوضح قد إيه المدينة أكثف من الريف."] },
  run: function () {
    var km2 = UR.egy_km2;
    var proj = C.EGY.pop / km2, avg = dens(C.EGY);
    return {
      html: figs([[t("سكان مصر (منشور)", "Egypt's people (published)"), fmt(C.EGY.pop), "", "POP_EST 2019"],
                  [t("المساحة الحضرية (مقاسة)", "Urban area (measured)"), fmt(km2), t("كم²", "km²"), "1:10m, v4.1.0"],
                  [t("الكثافة لو الكل هناك (تقدير)", "Density if all were there (projected)"), fmt(proj), t("نسمة/كم²", "people/km²"), ""],
                  [t("كثافة مصر المتوسطة (محسوبة)", "Egypt's average density (computed)"), fmt(avg, 1), t("نسمة/كم²", "people/km²"), ""],
                  [t("النسبة", "Ratio"), fmt(proj / avg, 0) + "×", "", t("أكثف من المتوسط", "denser than the average")]]) +
        note(t("ده حساب تقديري (projected) مش قياس: مفيش في الطبقة سكان لكل منطقة حضرية، فمفيش كثافة حضرية مقاسة نقارن بيها. اللي مقاس هو المساحة والسكان، والكثافة ناتجة من قسمتهم.",
          "This is a projected figure, not a measurement: the layer holds no population per urban area, so there is no measured urban density to compare with. What is measured is the area and the population; the density is their quotient."), "warn"),
      f: "projected density = POP_EST ÷ urban area = " + fmt(C.EGY.pop) + " ÷ " + fmt(km2) + " = " + fmt(proj) + " people/km²\naverage density = " + fmt(C.EGY.pop) + " ÷ " + fmt(C.EGY.a10) + " = " + avg.toFixed(1) + "\nratio = " + (proj / avg).toFixed(0),
      as: t("الافتراض إن كل السكان هيعيشوا في المساحة الحضرية المرسومة، وإن المساحة دي كاملة صالحة للسكن. الافتراض ده للتوضيح ومش سيناريو واقعي.",
            "The assumption is that every person lives in the drawn urban area and that all of it is habitable. That is an illustration, not a realistic scenario."),
      cn: t("لو كل سكان مصر (" + fmt(C.EGY.pop) + ") عاشوا في الـ" + fmt(km2) + " كم² الحضرية المرسومة، الكثافة تبقى " + fmt(proj) +
            " نسمة/كم²، أي " + fmt(proj / avg, 0) + " مرة كثافة مصر المتوسطة. ده حد أعلى تقديري، مش قياس.",
            "If all " + fmt(C.EGY.pop) + " Egyptians lived in the " + fmt(km2) + " km² of drawn urban area, density would be " + fmt(proj) +
            " people/km², " + fmt(proj / avg, 0) + " times Egypt's average. That is a projected upper bound, not a measurement.")
    };
  }});

ana({ sec: "quality", lays: [LG1, W10],
  t: ["المحافظات في الطبقة: 4596 كائناً و251 دولة", "Provinces in the layer: 4,596 features and 251 countries"],
  s: ["التغطية مش متساوية، وأعلى خمس دول.", "Uneven coverage, and the top five countries."],
  ex: { what: ["بيعد المحافظات لكل دولة في الطبقة، ويطلع عدد الدول اللي عندها محافظات، وأعلى خمس، ومصر.",
               "It counts provinces per country, how many countries have any, the top five, and Egypt."],
        ana: ["زي ما تقارن تفصيل خريطة إدارية بين بلد وبلد: التفصيل بيتبع نظام البلد نفسه.",
              "Like comparing administrative detail between two countries: the detail follows each country's own system."],
        why: ["عشان تعرف إن مقارنة عدد المحافظات بين الدول مالهاش معنى، لأن كل بلد بيقسم نفسه بطريقته."] },
  run: function () {
    var keys = Object.keys(A1.by).sort(function (a, b) { return A1.by[b] - A1.by[a]; });
    var total = keys.reduce(function (s, k) { return s + A1.by[k]; }, 0);
    return {
      html: tbl([t("الدولة", "Country"), t("محافظات", "Provinces"), t("من الإجمالي", "Of the total")],
          keys.slice(0, 8).map(function (k) { return [{ html: "<b>" + esc(cname(k)) + "</b>" }, String(A1.by[k]), pct(A1.by[k] / total * 100, 1)]; })) +
        figs([[t("كائنات المحافظات", "Province features"), fmt(D.audit.admin1_total), "", ""],
              [t("دول عندها محافظات", "Countries with provinces"), String(keys.length), t("من 258", "of 258"), ""],
              [t("دول بلا محافظات", "Countries with none"), String(258 - keys.length), "", ""],
              [t("مصر", "Egypt"), String(A1.egy.length), t("محافظة", "governorates"), pct(A1.by.EGY / total * 100, 2) + t(" من الإجمالي", " of the total")],
              [t("أعلى دولة", "Top country"), cname(keys[0]), String(A1.by[keys[0]]), ""]]),
      f: "count features per ADM0_A3 in ne_10m_admin_1_states_provinces\ntotal = " + fmt(total) + " over " + keys.length + " countries\nEgypt = " + A1.egy.length,
      as: t("العدّ على كود الدولة في طبقة المحافظات، والدول اللي مالهاش كائنات في الطبقة بتطلع صفر، وده غياب في الطبقة.",
            "The count uses the country code in the provinces layer; countries with no features show zero, which is a gap in the layer."),
      cn: t("الطبقة فيها " + fmt(total) + " محافظة موزعة على " + keys.length + " دولة من 258. " + cname(keys[0]) + " عندها " + A1.by[keys[0]] +
            " ومصر عندها " + A1.egy.length + ". عدد المحافظات مش مؤشر مقارنة، لأن كل دولة بتقسم نفسها بطريقتها.",
            "The layer holds " + fmt(total) + " provinces across " + keys.length + " of 258 countries. " + cname(keys[0]) + " has " + A1.by[keys[0]] +
            " and Egypt has " + A1.egy.length + ". The count is not a comparison measure, because each country divides itself its own way.")
    };
  }});

ana({ sec: "quality", lays: [W10],
  t: ["سنة السكان: 232 كائناً على 2019", "Population year: 232 features on 2019"],
  s: ["توزيع سنة الحقل، وأقدم سنة، والكائنات اللي على سنة قديمة.", "The field's year distribution, the oldest year, and the features on old years."],
  ex: { what: ["بيعد الكائنات حسب سنة حقل السكان، ويطلع أقدم سنة، والكائنات اللي عليها، ويجمع سكانها.",
               "It counts features by the population field's year, finds the oldest year and the features on it, and sums their people."],
        ana: ["زي ما تقارن تعدادات من سنوات مختلفة وتقول «نفس السنة»: الأرقام موجودة، والمقارنة مش مضبوطة.",
              "Like comparing censuses from different years and calling them the same year: the numbers exist, the comparison is off."],
        why: ["عشان تعرف إن 26 كائناً سكانها من سنة أقدم من 2019، وإن أي مقارنة بينهم وبين الباقي مش على نفس السنة."] },
  run: function () {
    var byY = {};
    C10.forEach(function (c) { var y = c.py || 0; byY[y] = (byY[y] || 0) + 1; });
    var years = Object.keys(byY).map(Number).sort(function (a, b) { return b - a; });
    var old = C10.filter(function (c) { return c.py && c.py < 2019; });
    var oldest = years[years.length - 1];
    var onOldest = C10.filter(function (c) { return c.py === oldest; });
    return {
      html: tbl([t("السنة", "Year"), t("كائنات", "Features"), t("سكانها", "Their people")],
          years.map(function (y) {
            var l = C10.filter(function (c) { return c.py === y; });
            return [String(y), String(l.length), fmt(l.reduce(function (s, c) { return s + c.pop; }, 0))];
          })) +
        figs([[t("على 2019", "On 2019"), String(byY[2019] || 0), t("من 258", "of 258"), pct((byY[2019] || 0) / 258 * 100, 1)],
              [t("على سنة أقدم", "On an older year"), String(old.length), "", ""],
              [t("أقدم سنة", "Oldest year"), String(oldest), "", onOldest.map(function (c) { return cname(c.iso); }).join(" · ")],
              [t("سكان الكائنات القديمة", "People on older years"), fmt(old.reduce(function (s, c) { return s + c.pop; }, 0)), "", pct(old.reduce(function (s, c) { return s + c.pop; }, 0) / C10.reduce(function (s, c) { return s + c.pop; }, 0) * 100, 1) + t(" من سكان الطبقة", " of the layer")]]),
      f: "group by POP_YEAR\n2019 = " + (byY[2019] || 0) + " features, older = " + old.length + ", oldest = " + oldest + "\npeople on older years = " + fmt(old.reduce(function (s, c) { return s + c.pop; }, 0)),
      as: t("السنة حقل في الطبقة (POP_YEAR)، ومش سنة النشر. الرقم بيوصف حالة الحقل، مش دقة التقدير.",
            "The year is a field in the layer (POP_YEAR), not the release year. The figure describes the field, not the accuracy of the estimate."),
      cn: t((byY[2019] || 0) + " كائناً سكانها من 2019، و" + old.length + " من سنة أقدم، أقدمها " + oldest + " (" + onOldest.map(function (c) { return cname(c.iso); }).join(" و") +
            "). سكان الكائنات القديمة " + fmt(old.reduce(function (s, c) { return s + c.pop; }, 0)) + " نسمة، فأي مقارنة بينهم وبين كائنات 2019 مش على نفس السنة.",
            (byY[2019] || 0) + " features carry 2019 population and " + old.length + " an older year, the oldest being " + oldest + " (" + onOldest.map(function (c) { return cname(c.iso); }).join(" and ") +
            "). Those older features hold " + fmt(old.reduce(function (s, c) { return s + c.pop; }, 0)) + " people, so comparing them with 2019 features mixes years.")
    };
  }});

ana({ sec: "quality", lays: [W50, W110, W10],
  t: ["هل ترتيب المساحة يتغير مع المقياس؟", "Does the area ranking change with scale?"],
  s: ["ترتيب كل كائن عند المقاييس الثلاثة، وأقصى حركة.", "Each feature's rank at the three scales, and the biggest move."],
  ex: { what: ["بيرتب الكائنات بالمساحة عند كل مقياس، ويقارن ترتيب كل كائن بين 10م و110م، ويطلع أقصى حركة وعدد الحركات الكبيرة.",
               "It ranks features by area at each scale, compares each feature's rank between 10m and 110m, and reports the biggest move and how many moved far."],
        ana: ["زي ما ترتب طلبة بالدرجات في امتحانين: الترتيب بيثبت للكبار ويتحرك في النص.",
              "Like ranking students on two exams: the order holds at the top and shifts in the middle."],
        why: ["عشان تعرف إن ترتيب مصر في المساحة ثابت في المقاييس الثلاثة، وإن الترتيب مش حساس للتصغير."] },
  run: function () {
    function rankMap(key) {
      var list = C10.filter(function (c) { return c[key]; }).sort(function (a, b) { return b[key] - a[key]; });
      var m = {};
      list.forEach(function (c, i) { m[c.iso] = i + 1; });
      return m;
    }
    var r10 = rankMap("a10"), r50 = rankMap("a50"), r110 = rankMap("a110");
    var moves = [];
    Object.keys(r10).forEach(function (k) { if (r110[k]) moves.push({ iso: k, d: Math.abs(r10[k] - r110[k]), a: r10[k], b: r110[k] }); });
    moves.sort(function (a, b) { return b.d - a.d; });
    var big = moves.filter(function (m) { return m.d >= 5; });
    return {
      html: tbl([t("الكائن", "Feature"), t("1:10م", "1:10m"), t("1:110م", "1:110m"), t("الحركة", "Move")],
          moves.slice(0, 8).map(function (m) { return [{ html: "<b>" + esc(cname(m.iso)) + "</b>" }, String(m.a), String(m.b), sgn(m.b - m.a)]; })) +
        figs([[t("كائنات مقارنة", "Features compared"), String(moves.length), "", ""],
              [t("تحركت 5 مراكز أو أكتر", "Moved 5 places or more"), String(big.length), "", pct(big.length / moves.length * 100, 1)],
              [t("أقصى حركة", "Biggest move"), String(moves[0].d), t("مركز", "places"), cname(moves[0].iso)],
              [t("ترتيب مصر", "Egypt's rank"), r10.EGY + " / " + (r50.EGY || "—") + " / " + (r110.EGY || "—"), "", t("عند 10م / 50م / 110م", "at 10m / 50m / 110m")],
              [t("متوسط الحركة", "Average move"), fmt(moves.reduce(function (s, m) { return s + m.d; }, 0) / moves.length, 2), t("مركز", "places"), ""]]),
      f: "rank(scale) = position in the descending area order at that scale\nfeatures compared = " + moves.length + "\nmax |rank10 − rank110| = " + moves[0].d + " (" + moves[0].iso + ")",
      as: t("المقارنة على الكائنات اللي موجودة في الملفين معاً. الكائنات اللي بتختفي عند 110م مش داخلة في المقارنة.",
            "The comparison covers features present in both files. Features that vanish at 110m are not in it."),
      cn: t("ترتيب المساحة شبه ثابت: أقصى حركة " + moves[0].d + " مراكز (" + cname(moves[0].iso) + ")، و" + big.length + " كائناً فقط تحركوا 5 مراكز أو أكتر من " +
            moves.length + ". ترتيب مصر " + r10.EGY + " في المقاييس الثلاثة. الترتيب بيتحرك في الكائنات الصغيرة اللي مساحتها قريبة من بعض.",
            "The area ranking is nearly stable: the biggest move is " + moves[0].d + " places (" + cname(moves[0].iso) + "), and only " + big.length + " of " +
            moves.length + " features moved 5 places or more. Egypt ranks " + r10.EGY + " at all three scales. Ranks shift among small features whose areas are close.")
    };
  }});
