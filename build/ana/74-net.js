/* ============================================================================
   Section 9 — Networks and infrastructure worldwide (72–81)
   ========================================================================== */
sec("net", "الشبكات والبنية على مستوى العالم", "Networks and infrastructure worldwide");

ana({ sec: "net", lays: ["ne_10m_airports", W10],
  t: ["المطارات: تغطية العالم كله", "Airports: how the world is covered"],
  s: ["893 نقطة مطار، وكام كائن عنده نقطة وكام لأ.", "893 airport points, and how many features have one."],
  ex: { what: ["بيعد نقاط المطارات كلها في الطبقة، والكائنات اللي عندها نقطة واحدة على الأقل، والوسيط لكل كائن، وأكبر خمسة.",
               "It counts every airport point, the features with at least one, the median per feature, and the top five."],
        ana: ["زي ما تعد محطات القطر على خريطة بلد وتلاقي بلدات كاملة من غير محطة: الخريطة مختارة، مش كاملة.",
              "Like counting train stations on a country map and finding whole towns with none: the map is a selection, not a complete list."],
        why: ["عشان تعرف إن 65 كائناً عندها صفر مطار في الطبقة، وإن أي عدّ للمطارات بيوصف الطبقة مش العالم."] },
  run: function () {
    var withA = Object.keys(AP.by), counts = withA.map(function (k) { return AP.by[k]; });
    var none = C10.filter(function (c) { return !AP.by[c.iso]; });
    var top = withA.slice().sort(function (a, b) { return AP.by[b] - AP.by[a]; }).slice(0, 5);
    return {
      html: figs([[t("نقاط في الطبقة", "Points in the layer"), fmt(D.audit.airports_total), "", ""],
                  [t("بكود دولة", "With a country code"), fmt(AP.list.filter(function (a) { return a.iso; }).length), "", ""],
                  [t("كائنات عندها مطار", "Features with an airport"), String(withA.length), t("من 258", "of 258"), ""],
                  [t("كائنات بلا مطار", "Features with none"), String(none.length), "", pct(none.length / C10.length * 100, 1)],
                  [t("وسيط الكائن", "Median per feature"), fmt(median(counts), 1), t("مطار", "airports"), ""]]) +
        tbl([t("الدولة", "Country"), t("مطارات", "Airports"), t("منها رئيسية", "Of them major")],
          top.map(function (k) { return [{ html: "<b>" + esc(cname(k)) + "</b>" }, String(AP.by[k]), String(AP.major[k] || 0)]; })) +
        svgBars(top.map(function (k, i) { return { label: cname(k), v: AP.by[k], color: COLORS[i % COLORS.length] }; }), { ml: 200, aria: t("أكبر خمس دول في عدد المطارات", "Top five by airport count") }),
      f: "points = " + D.audit.airports_total + ", with a country code = " + AP.list.filter(function (a) { return a.iso; }).length + "\n" +
        "features with ≥1 = " + withA.length + ", with 0 = " + none.length + "\nmedian per feature = " + median(counts),
      as: t("العدّ على كود الدولة الموجود على النقطة. النقاط اللي كودها فاضي (36 نقطة) مش بتتحسب لأي كائن، فالمجموع بيقل.",
            "The count uses the country code carried on the point. Points with an empty code (36 of them) belong to no feature, so the total drops."),
      cn: t("الطبقة فيها " + fmt(D.audit.airports_total) + " نقطة مطار، " + AP.list.filter(function (a) { return a.iso; }).length + " منها بكود دولة، و" +
            none.length + " كائناً مالهاش ولا مطار. الوسيط مطار واحد لكل كائن، وأكبر خمس دول بتحمل " + top.reduce(function (s, k) { return s + AP.by[k]; }, 0) + " مطاراً.",
            "The layer holds " + fmt(D.audit.airports_total) + " airport points, " + AP.list.filter(function (a) { return a.iso; }).length + " of them with a country code, and " +
            none.length + " features have none at all. The median is one airport per feature, and the top five countries hold " + top.reduce(function (s, k) { return s + AP.by[k]; }, 0) + ".")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_airports", W10],
  t: ["مطار لكل مليون نسمة: مصر في العالم", "Airports per million people: Egypt in the world"],
  s: ["نفس العدّ مقسوم على السكان، وترتيب مصر.", "The same count over population, and Egypt's rank."],
  ex: { what: ["بيحسب لكل كائن عدد مطاراته لكل مليون نسمة، ويطلع وسيط العالم وترتيب مصر والفرق.",
               "It computes each feature's airports per million people, the world median, Egypt's rank and the gap."],
        ana: ["زي ما تقيس عدد المستشفيات لكل 100 ألف نسمة: نفس العدد في مدينة صغيرة ومدينة كبيرة بيعني حاجة مختلفة.",
              "Like hospitals per 100,000 people: the same count means different things in a small and a large city."],
        why: ["عشان تعرف إن مصر عندها 0.08 مطار لكل مليون، وده أقل من وسيط العالم، والرقم بيوصف الطبقة."] },
  run: function () {
    var rows = C10.filter(function (c) { return c.pop > 0; }).map(function (c) {
      var n = AP.by[c.iso] || 0;
      return { iso: c.iso, n: n, per: n / (c.pop / 1e6) };
    });
    var med = median(rows.map(function (r) { return r.per; }));
    var sorted = rows.slice().sort(function (a, b) { return b.per - a.per; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: figs([[t("مطارات مصر", "Egypt's airports"), String(me.n), "", ""],
                  [t("لكل مليون نسمة", "Per million people"), fmt(me.per, 3), "", ""],
                  [t("وسيط العالم", "World median"), fmt(med, 3), "", ""],
                  [t("مصر ÷ الوسيط", "Egypt ÷ median"), fmt(me.per / med, 2) + "×", "", ""],
                  [t("ترتيب مصر", "Egypt's rank"), String(sorted.indexOf(me) + 1), t("من " + rows.length, "of " + rows.length), t("الأعلى أولاً", "highest first")]]) +
        tbl([t("أعلى ست دول", "Top six"), t("مطارات", "Airports"), t("لكل مليون", "Per million")],
          sorted.slice(0, 6).map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, String(r.n), fmt(r.per, 2)]; })) +
        cap(t("الرقم بيقيس كثافة نقاط المطار في الطبقة بالنسبة للسكان، ومش بيقيس عدد الرحلات ولا حجم المطار.")),
      f: "per million = airports ÷ (POP_EST ÷ 1e6)\nEgypt: " + me.n + " ÷ " + (C.EGY.pop / 1e6).toFixed(1) + " = " + me.per.toFixed(3) + "\nmedian = " + med.toFixed(3) + ", Egypt ÷ median = " + (me.per / med).toFixed(2),
      as: t("المقام حقل سكان منشور لسنة 2019، والبسط عدد نقاط في طبقة مختارة. النسبة مفيدة للمقارنة بين الكائنات، ومش رقم مطارات حقيقي.",
            "The denominator is the published 2019 population field and the numerator is a count of points in a selected layer. The ratio is useful for comparing features, not as a real airport count."),
      cn: t("مصر عندها " + fmt(me.per, 3) + " مطار لكل مليون نسمة، ووسيط العالم " + fmt(med, 3) + "، يعني مصر " + fmt(me.per / med, 2) +
            " مرة الوسيط، وترتيبها " + (sorted.indexOf(me) + 1) + " من " + rows.length + ". ده وصف للطبقة، مش لشبكة المطارات المصرية.",
            "Egypt has " + fmt(me.per, 3) + " airports per million people against a world median of " + fmt(med, 3) + ", which is " + fmt(me.per / med, 2) +
            " times the median, ranking " + (sorted.indexOf(me) + 1) + " of " + rows.length + ". That describes the layer, not Egypt's airport network.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_airports"],
  t: ["المطارات الرئيسية: 376 من 857", "Major airports: 376 of 857"],
  s: ["نصيب المطارات المصنّفة رئيسية من كل نقطة في الطبقة.", "The share of points classed as major across the layer."],
  ex: { what: ["بيعد النقاط المصنّفة رئيسية مقابل الكل، ويطلع النسبة، ويقارن مصر بالست وبالعالم.",
               "It counts points classed major against all points, reports the share, and compares Egypt with the six and the world."],
        ana: ["زي ما تصنّف محطات القطر كبيرة وصغيرة: التصنيف بيقول حاجة عن دور المحطة في الخريطة.",
              "Like classing train stations as large and small: the class says something about the station's role on the map."],
        why: ["عشان تعرف إن 44% من النقاط رئيسية، وإن نسبة مصر أقل من كده، وده فرق حقيقي في التصنيف."] },
  run: function () {
    var all = 0, maj = 0;
    Object.keys(AP.by).forEach(function (k) { all += AP.by[k]; maj += AP.major[k] || 0; });
    var rows = FOCUS.map(function (iso) {
      var n = AP.by[iso] || 0, m = AP.major[iso] || 0;
      return { iso: iso, n: n, m: m, sh: n ? m / n * 100 : null };
    }).sort(function (a, b) { return b.sh - a.sh; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: figs([[t("نقاط بكود دولة", "Points with a code"), String(all), "", ""],
                  [t("منها رئيسية", "Of them major"), String(maj), "", pct(maj / all * 100, 1)],
                  [t("مطارات مصر", "Egypt's airports"), String(me.n), "", ""],
                  [t("منها رئيسية", "Of them major"), String(me.m), "", pct(me.sh, 1)],
                  [t("ترتيب مصر في الست", "Egypt's rank of six"), String(rows.indexOf(me) + 1), "", t("بنسبة الرئيسية", "by major share")]]) +
        tbl([t("الدولة", "Country"), t("مطارات", "Airports"), t("رئيسية", "Major"), t("النسبة", "Share")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, String(r.n), String(r.m), r.sh === null ? "—" : pct(r.sh, 1)]; })),
      f: "major share = major ÷ all\nworld: " + maj + " ÷ " + all + " = " + (maj / all * 100).toFixed(1) + "%\nEgypt: " + me.m + " ÷ " + me.n + " = " + (me.sh === null ? "—" : me.sh.toFixed(1) + "%"),
      as: t("التصنيف حقل في الطبقة (major / mid / small)، ومش معيار عالمي للمطارات. النسبة بتوصف اختيار المحرر.",
            "The class is a field in the layer (major, mid, small), not a world standard for airports. The share describes the editor's selection."),
      cn: t(maj + " من " + all + " نقطة مصنّفة رئيسية (" + pct(maj / all * 100, 1) + "). مصر عندها " + me.m + " من " + me.n + " (" + pct(me.sh, 1) +
            ")، وترتيبها " + (rows.indexOf(me) + 1) + " بين الست. نسبة مصر أقل من نسبة العالم، يعني الطبقة بتحتفظ لمصر بمطارات أصغر.",
            maj + " of " + all + " points are classed major (" + pct(maj / all * 100, 1) + "). Egypt has " + me.m + " of " + me.n + " (" + pct(me.sh, 1) +
            "), ranking " + (rows.indexOf(me) + 1) + " of the six. Egypt's share is below the world's, so the layer keeps smaller airports for Egypt.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_ports", W10],
  t: ["المواني: 1081 نقطة و117 كائناً", "Ports: 1,081 points and 117 features"],
  s: ["عدد النقاط، والكائنات اللي عندها ميناء، والوسيط.", "Point count, features with a port, and the median."],
  ex: { what: ["بيعد نقاط المواني في الطبقة، ويطلع الكائنات اللي عندها نقطة واحدة على الأقل، والوسيط وأكبر خمسة.",
               "It counts port points, the features with at least one, the median and the top five."],
        ana: ["زي ما تعد المراسي على خريطة بحر وتلاقي بلاد ساحلية من غير مرسى مرسوم: الخريطة مختارة.",
              "Like counting anchorages on a sea chart and finding coastal countries with none drawn: the chart is a selection."],
        why: ["عشان تعرف إن 141 كائناً عندها صفر ميناء في الطبقة، وإن مصر عندها 3 نقاط بس."] },
  run: function () {
    var withP = Object.keys(PT.by);
    var none = C10.filter(function (c) { return !PT.by[c.iso]; });
    var top = withP.slice().sort(function (a, b) { return PT.by[b] - PT.by[a]; }).slice(0, 6);
    return {
      html: figs([[t("نقاط في الطبقة", "Points in the layer"), fmt(D.audit.ports_total), "", ""],
                  [t("بكود دولة", "With a country code"), String(PT.list.filter(function (p) { return p.iso; }).length), "", ""],
                  [t("كائنات عندها ميناء", "Features with a port"), String(withP.length), t("من 258", "of 258"), ""],
                  [t("كائنات بلا ميناء", "Features with none"), String(none.length), "", pct(none.length / C10.length * 100, 1)],
                  [t("وسيط الكائن", "Median per feature"), fmt(median(withP.map(function (k) { return PT.by[k]; })), 1), t("ميناء", "ports"), ""]]) +
        tbl([t("الدولة", "Country"), t("مواني", "Ports")],
          top.map(function (k) { return [{ html: "<b>" + esc(cname(k)) + "</b>" }, String(PT.by[k])]; })) +
        cap(t("الفرق بين " + fmt(D.audit.ports_total) + " نقطة و" + PT.list.filter(function (p) { return p.iso; }).length +
          " بكود دولة هو نقاط مالكةاش كود، ودي بتسقط من أي عدّ بالخاصية.",
          "The gap between " + fmt(D.audit.ports_total) + " points and " + PT.list.filter(function (p) { return p.iso; }).length +
          " with a country code is points that carry no code, and those drop out of any count by attribute.")),
      f: "points = " + D.audit.ports_total + ", with a code = " + PT.list.filter(function (p) { return p.iso; }).length + "\n" +
        "features with ≥1 = " + withP.length + ", with 0 = " + none.length + "\nEgypt = " + (PT.by.EGY || 0),
      as: t("العدّ على الكود الموجود على النقطة؛ والنقاط اللي كودها فاضي مش بتتحسب. الطبقة بتختار مواني رئيسية، مش كل مرسى.",
            "The count uses the code on the point; points with an empty code are not counted. The layer selects major ports, not every anchorage."),
      cn: t("الطبقة فيها " + fmt(D.audit.ports_total) + " نقطة ميناء، " + PT.list.filter(function (p) { return p.iso; }).length + " بكود دولة، و" + none.length +
            " كائناً بلا ميناء. مصر عندها " + (PT.by.EGY || 0) + " نقاط ميناء، وهي نفس النقاط اللي فيها نقطة الإسكندرية اللي وقعت بره الحدود (شوف التحليل 26).",
            "The layer holds " + fmt(D.audit.ports_total) + " port points, " + PT.list.filter(function (p) { return p.iso; }).length + " with a country code, and " + none.length +
            " features have no port. Egypt has " + (PT.by.EGY || 0) + " port points, the same set that includes the Alexandria point falling outside the boundary (see analysis 26).")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_roads"],
  t: ["الطرق: 47,262 من 56,600 بلا كود دولة", "Roads: 47,262 of 56,600 carry no country code"],
  s: ["حقل السيادة الفاضي، وأثره على أي عدّ بالخاصية.", "The empty sovereignty field and what it does to counting by attribute."],
  ex: { what: ["بيقرا عدد قطع الطرق الكلي وعدد اللي حقل السيادة فيها فاضي، ويطلع النسبة، ويشرح إيه اللي بيحصل لأي عدّ بالخاصية.",
               "It reads the total road features and how many have an empty sovereignty field, reports the share, and shows what that does to counting by attribute."],
        ana: ["زي ما تلاقي كشف مخازن فيه 84% من الأصناف من غير كود: الكشف موجود، والتصنيف ناقص.",
              "Like a stock sheet where 84% of the items have no code: the sheet exists, the classification does not."],
        why: ["عشان تعرف إن أي عدّ للطرق لازم يتم بالهندسة، وإن العدّ بالخاصية بيسقط 84% من القطع."] },
  run: function () {
    var A = D.audit;
    var sh = A.roads_blank_sov / A.roads_total * 100;
    return {
      html: figs([[t("قطع الطرق", "Road features"), fmt(A.roads_total), "", ""],
                  [t("بلا كود سيادة", "Without a sovereignty code"), fmt(A.roads_blank_sov), "", pct(sh, 1)],
                  [t("بكود", "With a code"), fmt(A.roads_total - A.roads_blank_sov), "", pct(100 - sh, 1)],
                  [t("لو عدّيت بالخاصية", "Counting by attribute"), t("تسقط", "you lose"), fmt(A.roads_blank_sov) + t(" قطعة", " features"), pct(sh, 1)]]) +
        tbl([t("الطريقة", "Method"), t("النتيجة", "Result"), t("السبب", "Why")],
          [[t("العدّ بالخاصية", "Count by attribute"), fmt(A.roads_total - A.roads_blank_sov) + t(" قطعة", " features"), t("الحقل الفاضي بيتجاهل الباقي", "the empty field drops the rest")],
           [t("العدّ بالهندسة", "Count by geometry"), fmt(A.roads_total) + t(" قطعة", " features"), t("كل قطعة ليها شكل، والشكل بيقول مكانها", "every feature has a shape, and the shape says where it is")],
           [t("طول الطرق في مصر", "Road length in Egypt"), fmt(RD.geo.EGY.km) + " km", t("بالهندسة: القطع اللي نصها جوه الحدود", "by geometry: pieces whose midpoint is inside")]]) +
        note(t("القطع اللي بلا كود سيادة مش خطأ في البيانات: الطبقة بترسم شبكة طرق عالمية، وحقل السيادة متملّي في الدول اللي المحرر راجعها بس.",
          "Features without a sovereignty code are not a data error: the layer draws a world road network and the sovereignty field is filled only for the countries the editor reviewed."), ""),
      f: "blank share = " + fmt(A.roads_blank_sov) + " ÷ " + fmt(A.roads_total) + " = " + sh.toFixed(2) + "%\n" +
        "with a code = " + fmt(A.roads_total - A.roads_blank_sov) + " features\n" +
        "Egypt by geometry = " + fmt(RD.geo.EGY.km) + " km over " + RD.geo.EGY.n + " pieces",
      as: t("الأرقام من حقل sov_a3 في ملف الطرق نفسه. الفراغ معناه إن المحرر ماملاّهاش، مش إن الطريق في مكان تاني.",
            "The figures come from the sov_a3 field in the roads file itself. Blank means the editor left it empty, not that the road is somewhere else."),
      cn: t("أي عدّ للطرق بالخاصية بيرجّع " + fmt(A.roads_total - A.roads_blank_sov) + " قطعة بس من " + fmt(A.roads_total) +
            "، لأن " + pct(sh, 1) + " منها بلا كود. البرنامج بيعدّ بالهندسة، والطول المصري (" + fmt(RD.geo.EGY.km) + " كم) محسوب من الشكل مش من الحقل.",
            "Counting roads by attribute returns only " + fmt(A.roads_total - A.roads_blank_sov) + " of " + fmt(A.roads_total) +
            " features, because " + pct(sh, 1) + " carry no code. The app counts by geometry, and Egypt's length (" + fmt(RD.geo.EGY.km) + " km) is measured from shape, not from the field.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_roads", W10],
  t: ["الطرق في الست: كيلومتر وكثافة ومتر لكل نسمة", "Roads in the six: kilometres, density and metres per person"],
  s: ["طول الطرق المحسوب من الشكل، مقسوم على المساحة والسكان.", "Road length measured from shape, over area and over people."],
  ex: { what: ["بياخد طول الطرق المحسوب هندسياً في كل دولة من الست، ويقسمه على المساحة مرة وعلى السكان مرة.",
               "It takes each of the six countries' road length measured from geometry and divides it by area once and by population once."],
        ana: ["زي ما تقيس طول الشوارع لكل كيلومتر مربع ولكل ساكن: الأول بيوصف تغطية الأرض، والتاني بيوصف نصيب الفرد.",
              "Like measuring street length per square kilometre and per resident: the first describes land coverage, the second each person's share."],
        why: ["عشان تعرف إن الترتيب بيتقلب: تركيا أعلى كثافة، وجنوب أفريقيا أعلى نصيب للفرد."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var g = RD.geo[iso] || { km: 0, n: 0 };
      return { iso: iso, km: g.km, n: g.n, dens: g.km / (C[iso].a10 / 1000), per: g.km * 1000 / C[iso].pop };
    }).sort(function (a, b) { return b.dens - a.dens; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("طول الطرق (كم)", "Road length (km)"), t("قطع", "Pieces"), t("لكل 1000 كم²", "Per 1,000 km²"), t("متر لكل نسمة", "Metres per person")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.km), String(r.n), fmt(r.dens, 1), fmt(r.per, 1)]; })) +
        figs([[t("أعلى كثافة", "Densest"), cname(rows[0].iso), fmt(rows[0].dens, 1), t("كم لكل 1000 كم²", "km per 1,000 km²")],
              [t("أعلى نصيب للفرد", "Most per person"), cname(rows.slice().sort(function (a, b) { return b.per - a.per; })[0].iso), fmt(rows.slice().sort(function (a, b) { return b.per - a.per; })[0].per, 1), t("متر", "metres")],
              [t("مصر: الكثافة", "Egypt: density"), fmt(me.dens, 1), t("كم لكل 1000 كم²", "km per 1,000 km²"), t("ترتيب " + (rows.indexOf(me) + 1) + " من 6", "rank " + (rows.indexOf(me) + 1) + " of 6")],
              [t("مصر: للفرد", "Egypt: per person"), fmt(me.per, 1), t("متر", "metres"), ""]]),
      f: "density = km ÷ (area ÷ 1,000)\nper person = km × 1,000 ÷ POP_EST\nEgypt: " + fmt(me.km) + " ÷ " + fmt(C.EGY.a10 / 1000, 1) + " = " + me.dens.toFixed(1) + " km/1,000 km²; " + fmt(me.km) + " × 1,000 ÷ " + fmt(C.EGY.pop) + " = " + me.per.toFixed(1) + " m",
      as: t("الطول من الطبقة نفسها، والطبقة فيها " + fmt(D.audit.roads_blank_sov) + " قطعة بلا كود دولة، فالأطوال دي حد أدنى مش طول الشبكة الحقيقي.",
            "Length comes from the layer itself, and " + fmt(D.audit.roads_blank_sov) + " of its features carry no country code, so these lengths are a floor, not the real network."),
      cn: t("مصر عندها " + fmt(me.dens, 1) + " كم طرق لكل 1000 كم²، و" + fmt(me.per, 1) + " متر لكل نسمة، وترتيبها " + (rows.indexOf(me) + 1) +
            " من 6 في الكثافة. الرقم ده طول ما هو مرسوم في الطبقة، مش طول شبكة الطرق المصرية.",
            "Egypt has " + fmt(me.dens, 1) + " km of road per 1,000 km² and " + fmt(me.per, 1) + " metres per person, ranking " + (rows.indexOf(me) + 1) +
            " of 6 on density. That is the length drawn in the layer, not Egypt's real road network.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_lakes", W10],
  t: ["بحيرة ناصر: نصيبها من مصر", "Lake Nasser: its share of Egypt"],
  s: ["مساحة البحيرة المحسوبة من شكلها مقابل مساحة مصر.", "The lake's computed area against Egypt's area."],
  ex: { what: ["بيحسب مساحة بحيرة ناصر والبحر المُرّ من أشكالهما، ويطلع نصيب كل واحدة من مساحة مصر، ويقارن ببحيرات المنطقة.",
               "It computes the area of Lake Nasser and the Bitter Lake from their shapes, each one's share of Egypt's area, and compares with the region's lakes."],
        ana: ["زي ما تحسب مساحة بركة في أرض: الرقم صغير، لكن لو البركة هي الخزان الوحيد بيبقى أهم رقم في الأرض.",
              "Like measuring a pond on a plot: the number is small, but if the pond is the only reservoir it is the most important number on the plot."],
        why: ["عشان تعرف إن بحيرة ناصر 0.36% من مساحة مصر، وإن الرقم ده محسوب من الشكل مش منشور."] },
  run: function () {
    var nasser = LK.egy.filter(function (l) { return l.n === "Lake Nasser"; })[0];
    var bitter = LK.egy.filter(function (l) { return l.n === "Great Bitter Lake"; })[0];
    var sh = nasser.a / C.EGY.a10 * 100;
    return {
      html: figs([[t("مساحة بحيرة ناصر", "Lake Nasser's area"), fmt(nasser.a), t("كم²", "km²"), ""],
                  [t("من مساحة مصر", "Of Egypt's area"), pct(sh, 2), "", fmt(C.EGY.a10) + " km²"],
                  [t("البحر المُرّ", "Great Bitter Lake"), fmt(bitter.a), t("كم²", "km²"), pct(bitter.a / C.EGY.a10 * 100, 4)],
                  [t("ناصر ÷ المُرّ", "Nasser ÷ Bitter"), fmt(nasser.a / bitter.a, 1) + "×", "", ""],
                  [t("بحيرات المنطقة في الطبقة", "Regional lakes in the layer"), String(LK.reg.length), "", ""]]) +
        tbl([t("البحيرة", "Lake"), t("المساحة (كم²)", "Area (km²)"), t("خط العرض", "Latitude")],
          LK.reg.map(function (l) { return [{ html: "<b>" + esc(l.n) + "</b>" }, fmt(l.a), fmt(l.lat, 2)]; })) +
        cap(t("مساحات البحيرات محسوبة من مضلعاتها في الطبقة، ومش أرقام منشورة. البحيرات الصغيرة جداً مش في الطبقة.")),
      f: "share = lake area ÷ Egypt area × 100\n" + fmt(nasser.a) + " ÷ " + fmt(C.EGY.a10) + " = " + sh.toFixed(3) + "%\n" +
        "Nasser ÷ Bitter = " + fmt(nasser.a) + " ÷ " + fmt(bitter.a) + " = " + (nasser.a / bitter.a).toFixed(1),
      as: t("البحيرة بتتقاس كاملة حتى لو جزء منها في السودان، لأن المضلع في الطبقة بيرسم البحيرة كلها؛ النسبة هنا نسبة مساحة البحيرة كلها لمساحة مصر.",
            "The lake is measured whole even where part of it lies in Sudan, because the layer draws the whole lake; the share here is the whole lake against Egypt's area."),
      cn: t("بحيرة ناصر " + fmt(nasser.a) + " كم²، أي " + pct(sh, 2) + " من مساحة مصر، و" + fmt(nasser.a / bitter.a, 1) +
            " مرة البحر المُرّ. أصغر من 1%، لكنها أكبر بحيرة في الطبقة داخل مصر.",
            "Lake Nasser is " + fmt(nasser.a) + " km², " + pct(sh, 2) + " of Egypt's area, and " + fmt(nasser.a / bitter.a, 1) +
            " times the Bitter Lake. Under 1%, but the largest lake the layer holds inside Egypt.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_rivers_lake_centerlines", W10],
  t: ["النيل داخل مصر: نهر مقابل بحيرة", "The Nile inside Egypt: river against lake"],
  s: ["طول مسار النيل مقسوماً على نوع القطعة.", "The Nile's path split by the kind of segment."],
  ex: { what: ["بيجمع أطوال قطع النيل اللي جوه مصر، ويفصلها لنوعين: نهر وبحيرة، ويطلع نسبة كل نوع.",
               "It totals the Nile segments inside Egypt, splits them into river and lake segments, and reports each share."],
        ana: ["زي ما تقسّم طريق بين مدن وكوبري: نفس الخط، وأجزاء مختلفة في النوع.",
              "Like splitting a road into open stretches and bridges: the same line, different kinds of part."],
        why: ["عشان تعرف إن ربع طول النيل داخل مصر مرسوم كقطعة بحيرة، لأن المسار بيمر في بحيرة ناصر."] },
  run: function () {
    var tot = RV.nile_egy_km, river = RV.nile_river_km, lake = RV.nile_lake_km;
    return {
      html: figs([[t("طول النيل داخل مصر", "Nile length inside Egypt"), fmt(tot), t("كم", "km"), ""],
                  [t("قطع نهر", "River segments"), fmt(river), t("كم", "km"), pct(river / tot * 100, 1)],
                  [t("قطع بحيرة", "Lake segments"), fmt(lake), t("كم", "km"), pct(lake / tot * 100, 1)],
                  [t("قطعة لكل كيلومتر", "Segment average", ), fmt(tot / Math.max(1, RV.reg.length)), t("كم", "km"), RV.reg.length + t(" خطاً في المنطقة", " lines in the region")]]) +
        tbl([t("الخط", "Line"), t("نقاط", "Points")],
          RV.reg.map(function (r, i) { return [esc(r.n || t("بدون اسم", "unnamed")) + " #" + (i + 1), String(r.g.length)]; })) +
        cap(t("الطول محسوب من مسار الخط بمعادلة المسافة الكروية، ومقطوع عند حدود مصر. الطبقة بترسم مسار النهر، مش عرضه.")),
      f: "Nile inside Egypt = river segments + lake segments\n= " + fmt(river) + " + " + fmt(lake) + " = " + fmt(tot) + " km\nlake share = " + (lake / tot * 100).toFixed(1) + "%",
      as: t("القطع اللي بتخرج من مصر بتتحسب بالجزء الداخلي بس، والمسار مرسوم كخط، فالأطوال دي أطوال خط مركزي مش أطوال ضفة.",
            "Segments leaving Egypt are counted only for the part inside, and the path is drawn as a line, so these are centreline lengths, not bank lengths."),
      cn: t("النيل داخل مصر " + fmt(tot) + " كم، منها " + fmt(river) + " كم نهر و" + fmt(lake) + " كم بحيرة (" + pct(lake / tot * 100, 1) +
            "). الربع اللي مرسوم كبحيرة هو الجزء اللي بيمر في بحيرة ناصر.",
            "The Nile runs " + fmt(tot) + " km inside Egypt, " + fmt(river) + " km as river and " + fmt(lake) + " km as lake (" + pct(lake / tot * 100, 1) +
            "). The quarter drawn as lake is the stretch through Lake Nasser.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_coastline", W10],
  t: ["الساحل: كم كيلومتر لكل 1000 كم²", "Coastline: kilometres per 1,000 km²"],
  s: ["طول الساحل المحسوب مقسوماً على المساحة، للست.", "Computed coastline over area, for the six."],
  ex: { what: ["بياخد طول الساحل المحسوب لكل دولة من الست، ويقسمه على مساحتها، ويطلع الترتيب.",
               "It takes each of the six countries' computed coastline, divides by its area, and ranks them."],
        ana: ["زي ما تقيس طول واجهة محل على مساحته: محل ضيق بواجهة طويلة حاجة، ومحل واسع بواجهة قصيرة حاجة تانية.",
              "Like a shop's frontage over its floor area: a narrow shop with a long front is one thing, a wide shop with a short front another."],
        why: ["عشان تعرف إن الأردن عندها 13 كم ساحل بس، وإن مصر في النص بين الست."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var km = CO.by[iso] || 0;
      return { iso: iso, km: km, per: km / (C[iso].a10 / 1000) };
    }).sort(function (a, b) { return b.per - a.per; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("الساحل (كم)", "Coast (km)"), t("المساحة (كم²)", "Area (km²)"), t("لكل 1000 كم²", "Per 1,000 km²")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.km), fmt(C[r.iso].a10), fmt(r.per, 2)]; })) +
        figs([[t("أعلى نسبة", "Highest ratio"), cname(rows[0].iso), fmt(rows[0].per, 2), ""],
              [t("أقل نسبة", "Lowest ratio"), cname(rows[rows.length - 1].iso), fmt(rows[rows.length - 1].per, 2), ""],
              [t("ساحل مصر", "Egypt's coast"), fmt(me.km), t("كم", "km"), "rank " + (rows.indexOf(me) + 1) + t(" من 6", " of 6")],
              [t("مصر لكل 1000 كم²", "Egypt per 1,000 km²"), fmt(me.per, 2), t("كم", "km"), ""]]),
      f: "per 1,000 km² = coast_km ÷ (area ÷ 1,000)\nEgypt: " + fmt(me.km) + " ÷ " + fmt(C.EGY.a10 / 1000, 1) + " = " + me.per.toFixed(2),
      as: t("الساحل محسوب من خط الساحل في طبقة 1:10م ومقطوع عند حدود الدولة، فالخلجان الصغيرة جداً مش محسوبة، والرقم أقل من الساحل الحقيقي.",
            "Coastline is measured from the 1:10m coastline layer clipped at the country boundary, so very small inlets are not counted and the figure is below the real coast."),
      cn: t("مصر عندها " + fmt(me.km) + " كم ساحل، أي " + fmt(me.per, 2) + " كم لكل 1000 كم²، وترتيبها " + (rows.indexOf(me) + 1) + " من 6. " +
            cname(rows[0].iso) + " أعلى نسبة، و" + cname(rows[rows.length - 1].iso) + " أقلها.",
            "Egypt has " + fmt(me.km) + " km of coast, " + fmt(me.per, 2) + " km per 1,000 km², ranking " + (rows.indexOf(me) + 1) + " of 6. " +
            cname(rows[0].iso) + " has the highest ratio and " + cname(rows[rows.length - 1].iso) + " the lowest.")
    };
  }});

ana({ sec: "net", lays: ["ne_10m_airports", "ne_10m_coastline", W10],
  t: ["مطار لكل 1000 كم ساحل", "Airports per 1,000 km of coast"],
  s: ["البنية الساحلية: مطارات مقسومة على طول الساحل.", "Coastal infrastructure: airports over coastline."],
  ex: { what: ["بيقسم عدد المطارات في كل دولة من الست على طول ساحلها بالكيلومتر، ويطلع النسبة والترتيب.",
               "It divides each of the six countries' airport count by its coastline in kilometres, and ranks the result."],
        ana: ["زي ما تقيس عدد المواني لكل كيلومتر ساحل: بيوصف كثافة البنية على الواجهة البحرية.",
              "Like ports per kilometre of coast: it describes how dense the infrastructure is along the shore."],
        why: ["عشان تعرف إن الأردن عندها 13 كم ساحل و3 مطارات، فالنسبة بتطلع عالية جداً، والرقم بيتأثر بالساحل القصير."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var ap = AP.by[iso] || 0, km = CO.by[iso] || 0;
      return { iso: iso, ap: ap, km: km, per: km ? ap / km * 1000 : null };
    }).sort(function (a, b) { return (b.per || 0) - (a.per || 0); });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("مطارات", "Airports"), t("الساحل (كم)", "Coast (km)"), t("لكل 1000 كم ساحل", "Per 1,000 km")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, String(r.ap), fmt(r.km), r.per === null ? "—" : fmt(r.per, 1)]; })) +
        figs([[t("أعلى نسبة", "Highest"), cname(rows[0].iso), fmt(rows[0].per, 1), ""],
              [t("مصر", "Egypt"), fmt(me.per, 1), t("مطار لكل 1000 كم ساحل", "airports per 1,000 km coast"), t("ترتيب " + (rows.indexOf(me) + 1) + " من 6", "rank " + (rows.indexOf(me) + 1) + " of 6")],
              [t("أقل نسبة", "Lowest"), cname(rows[rows.length - 1].iso), fmt(rows[rows.length - 1].per, 1), ""]]),
      f: "per 1,000 km = airports ÷ coast_km × 1,000\nEgypt: " + me.ap + " ÷ " + fmt(me.km) + " × 1,000 = " + me.per.toFixed(1),
      as: t("المطارات كلها في الطبقة بتتحسب، مش الساحلية بس، لأن الطبقة مابتقولش إن كان المطار على الساحل. الرقم بيقيس كثافة المطارات بالنسبة لطول الساحل.",
            "All of the layer's airports are counted, not only coastal ones, because the layer does not say whether an airport sits on the coast. The figure measures airport density against coastline length."),
      cn: t("مصر عندها " + fmt(me.per, 1) + " مطار لكل 1000 كم ساحل، وترتيبها " + (rows.indexOf(me) + 1) + " من 6. " + cname(rows[0].iso) +
            " أعلى نسبة لأن ساحلها قصير جداً (" + fmt(rows[0].km) + " كم).",
            "Egypt has " + fmt(me.per, 1) + " airports per 1,000 km of coast, ranking " + (rows.indexOf(me) + 1) + " of 6. " + cname(rows[0].iso) +
            " tops the list because its coast is very short (" + fmt(rows[0].km) + " km).")
    };
  }});
