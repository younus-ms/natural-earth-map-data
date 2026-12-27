/* ============================================================================
   Section 4 — Scale and generalisation (34–42)
   ========================================================================== */
sec("scale", "المقاييس والتعميم", "Scale and generalisation");
var LLAND = "ne_10m_land";

ana({ sec: "scale", lays: [L110, L50, L10],
  t: ["كام دولة في كل مقياس، ومين اللي اختفى", "How many countries each scale holds, and who disappeared"],
  s: ["الفرق بين عدد الكائنات، وأكبر الكائنات الغائبة.", "The difference in feature counts, and the largest missing features."],
  ex: { what: ["بيقارن عدد الكائنات في طبقة الدول عند المقاييس الثلاثة، ويلاقي الكائنات اللي موجودة في 1:10م ومش موجودة في 1:110م، ويرتبهم بالمساحة.",
               "It compares the country-layer feature counts at the three scales, finds the features present at 1:10m but absent at 1:110m, and ranks them by area."],
        ana: ["زي خريطة العالم على حيطة الفصل: الدول الصغيرة مش باينة، مش لأنها مش موجودة، لأن مفيش مساحة ترسمها.",
              "Like a world map on a classroom wall: small countries are invisible, not because they do not exist, but because there is no room to draw them."],
        why: ["عشان تعرف إن العدّ من 1:110م مش بيشمل العالم كله: 81 كائن ناقص، وبعضهم دول حقيقية."] },
  run: function () {
    var miss = C10.filter(function (c) { return !c.a110; }).sort(function (a, b) { return b.a10 - a.a10; });
    return {
      html: figs([[t("كائنات 1:110م", "Features at 1:110m"), String(ST.c110), "", ""],
                  [t("كائنات 1:50م", "Features at 1:50m"), String(ST.c50), "", ""],
                  [t("كائنات 1:10م", "Features at 1:10m"), String(ST.c10), "", ""],
                  [t("غائبة عن 1:110م", "Missing at 1:110m"), String(miss.length), "", t("من " + ST.c10, "of " + ST.c10)]]) +
        tbl([t("الكائن", "Feature"), t("المساحة (كم²)", "Area (km²)"), t("النوع", "Type")],
          miss.slice(0, 10).map(function (c) { return [{ html: "<b>" + esc(c.en) + "</b>" }, fmt(c.a10), esc(c.typ)]; })) +
        cap(t("أكبر الغائبين مش دولة: بعقنور (منطقة مستأجرة)، وجورجيا الجنوبية، ومثلج سياشن، وبئر طويل، وموريشيوس. الأصغر دول حقيقية زي ليختنشتاين وموناكو والفاتيكان.",
          "The largest missing features are not states: Baikonur (a leased area), South Georgia, the Siachen Glacier, Bir Tawil, Mauritius. The smallest are real states such as Liechtenstein, Monaco and the Vatican.")),
      f: "missing = features in 1:10m with no match in 1:110m = " + miss.length + "\n1:10m − 1:110m = " + ST.c10 + " − " + ST.c110 + " = " + (ST.c10 - ST.c110),
      as: t("المطابقة بين المقاييس تمت بكود الدولة (ADM0_A3)، وهو كود ثابت في الطبقة. الكائنات اللي عندها كود فارغ أو مختلف ممكن تتعدّ غلط.",
            "Matching between scales uses the country code (ADM0_A3), which is stable in the layer. Features with an empty or different code could be miscounted."),
      cn: t("الفرق بين 1:10م و1:110م " + (ST.c10 - ST.c110) + " كائناً، وأكبرهم مساحة " + fmt(miss[0].a10) + " كم² (" + miss[0].en +
            "). أي عدّ أو مجموع من 1:110م بيشمل " + ST.c110 + " كائناً بس من " + ST.c10 + ".",
            "The gap between 1:10m and 1:110m is " + (ST.c10 - ST.c110) + " features, the largest being " + fmt(miss[0].a10) + " km² (" + miss[0].en +
            "). Any count or total from 1:110m covers only " + ST.c110 + " of the " + ST.c10 + " features.")
    };
  }});

ana({ sec: "scale", lays: [L110, L50, L10],
  t: ["عدد النقاط في كل مقياس", "Vertex counts at each scale"],
  s: ["مجموع النقاط في طبقة الدول، والنسبة بين المقاييس.", "Total points in the country layer, and the ratio between scales."],
  ex: { what: ["بيجمع نقاط كل الكائنات في طبقة الدول عند كل مقياس، ويطلع النسبة بين المقياس الأصغر والأكبر.",
               "It sums the points of every feature in the country layer at each scale, and gives the ratio between the lightest and the heaviest."],
        ana: ["زي عدد الكلمات في نسخة مختصرة ونسخة كاملة من نفس الكتاب: النسبة بتقول قد إيه التفصيل زاد.",
              "Like the word count of an abridged and a full edition of the same book: the ratio says how much detail was added."],
        why: ["عشان تعرف قد إيه حجم الملف بيكبر لما تختار مقياس أدق، وتقرر بناءً على رقم مش على إحساس."] },
  run: function () {
    return {
      html: figs([[t("1:110م", "1:110m"), fmt(ST.v110), t("نقطة", "points"), kb(layerOf(L110).b)],
                  [t("1:50م", "1:50m"), fmt(ST.v50), t("نقطة", "points"), kb(layerOf(L50).b)],
                  [t("1:10م", "1:10m"), fmt(ST.v10), t("نقطة", "points"), kb(layerOf(L10).b)],
                  [t("النسبة 10م ÷ 110م", "Ratio 10m ÷ 110m"), fmt(ST.v10 / ST.v110, 1) + "×", "", t("في عدد النقاط", "in point count")]]) +
        tbl([t("المقياس", "Scale"), t("النقاط", "Points"), t("الزيادة عن السابق", "Growth over previous"), t("حجم الملف", "File size"), t("بايت لكل نقطة", "Bytes per point")],
          [["1:110m", fmt(ST.v110), "—", kb(layerOf(L110).b), fmt(layerOf(L110).b / ST.v110, 1)],
           ["1:50m", fmt(ST.v50), fmt(ST.v50 / ST.v110, 1) + "×", kb(layerOf(L50).b), fmt(layerOf(L50).b / ST.v50, 1)],
           ["1:10m", fmt(ST.v10), fmt(ST.v10 / ST.v50, 1) + "×", kb(layerOf(L10).b), fmt(layerOf(L10).b / ST.v10, 1)]]),
      f: "1:110m = " + fmt(ST.v110) + " points\n1:50m  = " + fmt(ST.v50) + " points (" + (ST.v50 / ST.v110).toFixed(1) + "×)\n1:10m  = " + fmt(ST.v10) + " points (" + (ST.v10 / ST.v110).toFixed(1) + "× over 1:110m)",
      as: t("الحجم هو حجم ملف ZIP المنشور، ومش حجم الملف المفكوك. بايت لكل نقطة بيتغير لأن الضغط بيشتغل أحسن على الخطوط الناعمة.",
            "The size is the published ZIP size, not the unpacked file. Bytes per point varies because compression works better on smooth lines."),
      cn: t("من 1:110م لـ1:10م عدد النقاط بيزيد " + fmt(ST.v10 / ST.v110, 1) + " مرة، وحجم الملف " + fmt(layerOf(L10).b / layerOf(L110).b, 1) + " مرة. الزيادة في الحجم أقل من الزيادة في النقاط لأن الضغط بيشتغل أحسن.",
            "From 1:110m to 1:10m the point count grows " + fmt(ST.v10 / ST.v110, 1) + " times and the file " + fmt(layerOf(L10).b / layerOf(L110).b, 1) + " times. The size grows less than the points because compression improves.")
    };
  }});

ana({ sec: "scale", lays: [L10, L110],
  t: ["تكلفة الدقة: بايت لكل نقطة ولكل كيلومتر", "The price of detail: bytes per point and per kilometre"],
  s: ["حجم الملف مقسوم على النقاط وعلى طول الحدود، لمصر.", "File size divided by points and by boundary length, for Egypt."],
  ex: { what: ["بيقسم حجم ملف الطبقة على عدد نقاط حدود مصر، ويطلع نصيب كل نقطة وكل كيلومتر من حجم الملف.",
               "It divides the layer's file size by Egypt's boundary point count, giving the file cost of each point and each kilometre."],
        ana: ["زي ما تحسب تكلفة كل صفحة في كتاب: الحجم الكلي مقسوم على عدد الصفحات.",
              "Like costing each page of a book: total size divided by page count."],
        why: ["عشان تعرف إن اللي بتدفعه في حجم الملف هو تفصيل الحدود، ومصر نصيبها من ده صغير جداً لأن حدودها قصيرة نسبياً."] },
  run: function () {
    var b = layerOf(L10).b;
    return {
      html: figs([[t("حجم الملف", "File size"), kb(b), "", "ne_10m_admin_0_countries.zip"],
                  [t("نقاط حدود مصر", "Egypt's boundary points"), fmt(C.EGY.v10), "", ""],
                  [t("نصيب كل نقطة", "Bytes per point"), fmt(b / C.EGY.v10, 1), t("بايت", "bytes"), t("لو الملف كله لمصر", "if the file were Egypt only")],
                  [t("نصيب كل كيلومتر", "Bytes per km"), fmt(b / EXT.p10, 1), t("بايت", "bytes"), t("من طول الحدود", "of boundary")]]) +
        note(t("الحساب ده توضيحي: ملف 1:10م فيه 258 كائناً، ومصر واحدة منهم بس. الأرقام بتقول نسبة حجم مصر من الملف، مش حجم ملف مصر لوحده.",
          "This calculation is illustrative: the 1:10m file holds 258 features and Egypt is one of them. The figures give Egypt's share of the file, not the size of an Egypt-only file.")),
      f: "bytes_per_point = file_bytes ÷ Egypt_points = " + b + " ÷ " + fmt(C.EGY.v10) + " = " + (b / C.EGY.v10).toFixed(1) + " bytes\n" +
         "bytes_per_km = file_bytes ÷ perimeter = " + b + " ÷ " + fmt(EXT.p10) + " = " + (b / EXT.p10).toFixed(1) + " bytes",
      as: t("الملف مضغوط، فالنصيب لكل نقطة تقريبي ومش ثابت: النقاط المتقاربة بتضغط أحسن.",
            "The file is compressed, so the per-point share is approximate and not constant: clustered points compress better."),
      cn: t("حجم طبقة 1:10م " + kb(b) + "، ونصيب حدود مصر منه " + fmt(b / C.EGY.v10, 1) + " بايت لكل نقطة. الرقم بيوضح إن الدقة بتتكلف، وإن التبسيط مش مجرد توفير في الحجم.",
            "The 1:10m layer is " + kb(b) + ", and Egypt's boundary accounts for " + fmt(b / C.EGY.v10, 1) + " bytes per point. Detail has a price, and simplification is not just a saving in size.")
    };
  }});

ana({ sec: "scale", lays: [L110, L50, L10],
  t: ["قد إيه يتغير شكل مصر مع المقياس", "How much Egypt's shape changes with scale"],
  s: ["المساحة والمحيط والنقاط عند كل مقياس، والفرق عن 1:10م.", "Area, perimeter and points at each scale, against 1:10m."],
  ex: { what: ["بيجمع كل الفروق بين المقاييس لمصر في جدول واحد: المساحة، المحيط، النقاط، ومتوسط المسافة بين النقاط.",
               "It gathers every difference between scales for Egypt in one table: area, perimeter, points and mean point spacing."],
        ana: ["زي ما تصور نفس الحاجة بكاميرا رخيصة وبكاميرا غالية: نفس المنظر، تفاصيل مختلفة.",
              "Like shooting the same scene with a cheap and an expensive camera: same view, different detail."],
        why: ["عشان تختار المقياس بناءً على الأرقام: المحيط بيتغير " + "" + "بسرعة أكبر من المساحة، والاتنين بيكبروا مع الدقة."] },
  run: function () {
    var rows = [
      { s: "1:110m", a: C.EGY.a110, p: EXT.p110, v: C.EGY.v110 },
      { s: "1:50m", a: C.EGY.a50, p: EXT.p50, v: C.EGY.v50 },
      { s: "1:10m", a: C.EGY.a10, p: EXT.p10, v: C.EGY.v10 }
    ];
    return {
      html: tbl([t("المقياس", "Scale"), t("المساحة (كم²)", "Area (km²)"), t("فرق المساحة", "Area gap"), t("المحيط (كم)", "Perimeter (km)"), t("فرق المحيط", "Perimeter gap"), t("النقاط", "Points")],
        rows.map(function (r) {
          return [r.s, fmt(r.a), r.s === "1:10m" ? "—" : sgn(r.a - C.EGY.a10) + " (" + pct(((r.a - C.EGY.a10) / C.EGY.a10) * 100, 2) + ")",
            fmt(r.p), r.s === "1:10m" ? "—" : sgn(r.p - EXT.p10) + " (" + pct(((r.p - EXT.p10) / EXT.p10) * 100, 1) + ")", fmt(r.v)];
        })) +
        figs([[t("فرق المساحة 110م", "Area gap at 110m"), pct(((C.EGY.a110 - C.EGY.a10) / C.EGY.a10) * 100, 2), "", ""],
              [t("فرق المحيط 110م", "Perimeter gap at 110m"), pct(((EXT.p110 - EXT.p10) / EXT.p10) * 100, 1), "", ""],
              [t("فرق النقاط 110م", "Point gap at 110m"), pct(((C.EGY.v110 - C.EGY.v10) / C.EGY.v10) * 100, 2), "", ""],
              [t("مضاعف المحيط", "Perimeter ratio"), fmt(EXT.p10 / EXT.p110, 2) + "×", "", t("10م ÷ 110م", "10m ÷ 110m")]]),
      f: "gap = (value_110m − value_10m) ÷ value_10m × 100\narea: " + (((C.EGY.a110 - C.EGY.a10) / C.EGY.a10) * 100).toFixed(2) + "%\nperimeter: " + (((EXT.p110 - EXT.p10) / EXT.p10) * 100).toFixed(1) + "%\npoints: " + (((C.EGY.v110 - C.EGY.v10) / C.EGY.v10) * 100).toFixed(2) + "%",
      as: t("المقارنة كلها بين مقاييس من نفس المصدر، فالفروق ناتجة عن التعميم بس، مش عن مصادر مختلفة.",
            "The comparison is between scales of the same source, so the gaps come from generalisation alone, not from different sources."),
      cn: t("المحيط بيتغير أكتر من المساحة عند التصغير: " + pct(Math.abs((EXT.p110 - EXT.p10) / EXT.p10) * 100, 1) + " في المحيط مقابل " +
            pct(Math.abs((C.EGY.a110 - C.EGY.a10) / C.EGY.a10) * 100, 2) + " في المساحة. ده طبيعي: حذف تعريجة بيقصّر الخط فوراً، لكنه بيغير المساحة بقيمة صغيرة.",
            "Perimeter changes more than area under generalisation: " + pct(Math.abs((EXT.p110 - EXT.p10) / EXT.p10) * 100, 1) + " against " +
            pct(Math.abs((C.EGY.a110 - C.EGY.a10) / C.EGY.a10) * 100, 2) + ". That is expected: dropping a bend shortens the line at once but shifts the area only slightly.")
    };
  }});

ana({ sec: "scale", lays: [L10],
  t: ["تبسيط حدود مصر بـ5 كم: إيه اللي بيتشال", "Simplifying Egypt by 5 km: what gets dropped"],
  s: ["نقاط، مساحة، ومحيط قبل وبعد تبسيط 5 كم.", "Points, area and perimeter before and after a 5 km simplification."],
  ex: { what: ["بيبسّط حدود مصر بمقدار 5 كم بخوارزمية Douglas–Peucker، ويقارن النقاط والمساحة والمحيط قبل وبعد.",
               "It simplifies Egypt's outline by 5 km with Douglas–Peucker and compares points, area and perimeter before and after."],
        ana: ["زي ما تعيد رسم خط ساحل بقلم تخين: الشكل العام بيفضل، والتفاصيل الصغيرة بتختفي.",
              "Like redrawing a coastline with a thick pen: the overall shape stays, the small detail disappears."],
        why: ["عشان تعرف إن التبسيط بيقلل النقاط بنسبة كبيرة مقابل تغيير صغير في المساحة — وده اللي بيخلي ملفات الخرائط الصغيرة معقولة."] },
  run: function () {
    var O = origEgypt(), S = simplifyEgypt(5);
    return {
      html: figs([[t("النقاط", "Points"), fmt(S.pts), t("من " + fmt(O.pts), "of " + fmt(O.pts)), pct((1 - S.pts / O.pts) * 100, 1) + t(" اتشال", " removed")],
                  [t("المساحة", "Area"), fmt(S.area), t("كم²", "km²"), sgn(S.area - O.area) + " km² (" + pct(((S.area - O.area) / O.area) * 100, 3) + ")"],
                  [t("المحيط", "Perimeter"), fmt(S.km), t("كم", "km"), sgn(S.km - O.km) + " km (" + pct(((S.km - O.km) / O.km) * 100, 2) + ")"],
                  [t("أقصى انحراف", "Max deviation"), "5", t("كم", "km"), t("حد الخوارزمية", "the algorithm's limit")]]) +
        cap(t("التبسيط ده حقيقي وبيتنفذ جوه البرنامج على النقاط المخزّنة، ومش رقم منشور. تقدر تغيّر المقدار في شاشة المحاكاة وتشوف النتيجة.")),
      f: "Douglas–Peucker with tolerance = 5 km\npoints: " + fmt(O.pts) + " → " + fmt(S.pts) + "  (" + ((1 - S.pts / O.pts) * 100).toFixed(1) + "% removed)\n" +
         "area: " + fmt(O.area) + " → " + fmt(S.area) + " km²  (Δ " + fmt(S.area - O.area) + ")\n" +
         "perimeter: " + fmt(O.km) + " → " + fmt(S.km) + " km  (Δ " + fmt(S.km - O.km) + ")",
      as: t("التبسيط بيتطبق على كل حلقة من حلقات حدود مصر على حدة، فممكن حلقات صغيرة جداً (جزر) تختفي تماماً لو كل نقاطها قريبة من بعض.",
            "Simplification runs on each ring of Egypt's boundary separately, so a very small ring (an island) can vanish entirely if all its points sit close together."),
      cn: t("بتبسيط 5 كم، حدود مصر بتفقد " + pct((1 - S.pts / O.pts) * 100, 1) + " من نقاطها (" + fmt(O.pts - S.pts) + " نقطة)، والمساحة بتتغير " +
            sgn(S.area - O.area) + " كم² بس، والمحيط " + sgn(S.km - O.km) + " كم. ده أرخص تفصيل ممكن تشيله.",
            "At a 5 km tolerance Egypt's boundary loses " + pct((1 - S.pts / O.pts) * 100, 1) + " of its points (" + fmt(O.pts - S.pts) + ") while the area moves by only " +
            sgn(S.area - O.area) + " km² and the perimeter by " + sgn(S.km - O.km) + " km. That is the cheapest detail you can drop.")
    };
  }});

ana({ sec: "scale", lays: [L10],
  t: ["منحنى التبسيط: من 1 كم لـ40 كم", "The simplification curve: from 1 km to 40 km"],
  s: ["عدد النقاط والمساحة عند كل مقدار تبسيط.", "Point count and area at each tolerance."],
  ex: { what: ["بيبسّط حدود مصر عند عدة مقادير (1، 2، 5، 10، 20، 40 كم) ويعرض النقاط والمساحة عند كل واحد.",
               "It simplifies Egypt's outline at several tolerances (1, 2, 5, 10, 20, 40 km) and shows the points and area at each."],
        ana: ["زي ما تصغر صورة على مراحل: كل مرحلة بتشيل تفاصيل، وممكن توصل لمرحلة الشكل فيها لسه مفهوم بس التفاصيل راحت.",
              "Like shrinking a photo in steps: each step drops detail, and a step arrives where the shape is still recognisable but the detail is gone."],
        why: ["عشان تختار نقطة على المنحنى: بعد مقدار معين، تقليل النقاط بيبدأ يغيّر المساحة بسرعة، وساعتها التوفير مش مجاني."] },
  run: function () {
    var O = origEgypt();
    var tols = [1, 2, 5, 10, 20, 40];
    var rows = tols.map(function (t0) {
      var S = simplifyEgypt(t0);
      return [String(t0), fmt(S.pts), pct((S.pts / O.pts) * 100, 1), fmt(S.area), sgn(S.area - O.area), pct(((S.area - O.area) / O.area) * 100, 3)];
    });
    var ser = [{ label: t("النقاط الباقية", "Points kept"), color: COLORS[0],
      pts: tols.map(function (t0) { return [0, simplifyEgypt(t0).pts]; }) }];
    return {
      html: svgLineCat(ser, tols.map(function (t0) { return t0 + " km"; }), { aria: t("النقاط مقابل التبسيط", "Points against tolerance") }) +
        tbl([t("التبسيط (كم)", "Tolerance (km)"), t("النقاط", "Points"), t("النسبة من الأصل", "Share of original"), t("المساحة (كم²)", "Area (km²)"), t("فرق المساحة", "Area change"), t("النسبة", "Share")], rows) +
        cap(t("المنحنى مش خط مستقيم: النقاط بتقل بسرعة في البداية، وبعد مقدار معين كل نقطة بتتشال بتكلف مساحة أكتر.",
          "The curve is not a straight line: points fall quickly at first, and after a point each removed point costs more area.")),
      f: "for t in [1,2,5,10,20,40]: points(t), area(t) by Douglas–Peucker\noriginal: " + fmt(O.pts) + " points, " + fmt(O.area) + " km²",
      as: t("كل صف محسوب مستقل عن التاني (مش تراكمي): كل مقدار تبسيط بيتطبق على الحدود الأصلية من الأول.",
            "Each row is computed independently, not cumulatively: every tolerance is applied to the original boundary from scratch."),
      cn: t("عند 40 كم التبسيط بيسيب " + pct((simplifyEgypt(40).pts / O.pts) * 100, 1) + " من النقاط، والمساحة بتتغير " + sgn(simplifyEgypt(40).area - O.area) +
            " كم². الاختيار بين الدقة والحجم بيتم على المنحنى ده، ومش بالتخمين.",
            "At 40 km the simplification keeps " + pct((simplifyEgypt(40).pts / O.pts) * 100, 1) + " of the points and moves the area by " + sgn(simplifyEgypt(40).area - O.area) +
            " km². The choice between detail and size is made on this curve, not by guessing.")
    };
  }});

ana({ sec: "scale", lays: [L10],
  t: ["كام نقطة تحتاجها فعلاً على ورق مطبوع", "How many points a printed sheet actually needs"],
  s: ["قاعدة ربع الملّيمتر، محوّلة لكيلومترات، عند كل مقياس.", "The quarter-millimetre rule, converted to kilometres, at each scale."],
  ex: { what: ["بيحوّل قاعدة ربع الملّيمتر (أصغر تفصيل يبان على الورق) لكل مقياس إلى مسافة على الأرض، وبيبسّط حدود مصر بالمقدار ده، ويعدّ النقاط الباقية.",
               "It converts the quarter-millimetre rule (the smallest visible detail on paper) at each scale into a ground distance, simplifies Egypt's boundary by that amount, and counts the remaining points."],
        ana: ["زي ما تختار عدد الألوان في طبعة رخيصة: اللي مش هيبان على الورق مش محتاج تحمله في الملف.",
              "Like choosing ink colours for a cheap print run: what will not show on paper need not be carried in the file."],
        why: ["عشان تعرف إن ملف 1:10م فيه تفاصيل أكتر من اللي عينك تشوفها على خريطة بمقياس صغير، والزيادة دي حجم ملف على الفاضي."] },
  run: function () {
    var O = origEgypt();
    var scales = [500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000];
    var rows = scales.map(function (sc) {
      var tl = sc * 0.00025 / 1000, S = simplifyEgypt(tl);
      return ["1:" + fmt(sc), fmt(tl, 2), fmt(S.pts), pct((S.pts / O.pts) * 100, 1)];
    });
    return {
      html: tbl([t("المقياس", "Scale"), t("التفصيل المرئي (كم)", "Visible detail (km)"), t("نقاط كافية", "Points needed"), t("من أصل " + fmt(O.pts), "of " + fmt(O.pts))], rows) +
        figs([[t("عند 1:1,000,000", "At 1:1,000,000"), fmt(simplifyEgypt(0.25).pts), t("نقطة", "points"), "0.25 km"],
              [t("عند 1:10,000,000", "At 1:10,000,000"), fmt(simplifyEgypt(2.5).pts), t("نقطة", "points"), "2.5 km"],
              [t("عند 1:50,000,000", "At 1:50,000,000"), fmt(simplifyEgypt(12.5).pts), t("نقطة", "points"), "12.5 km"],
              [t("النقاط المخزّنة", "Points stored"), fmt(O.pts), t("نقطة", "points"), "1:10m"]]),
      f: "visible_km = scale_denominator × 0.25 mm ÷ 1,000,000\n1:1,000,000 → 0.25 km   1:10,000,000 → 2.5 km   1:50,000,000 → 12.5 km",
      as: t("قاعدة ربع الملّيمتر اصطلاح في رسم الخرائط، ومش قاعدة فيزيائية صارمة: العين بتشوف تفاصيل أكتر على شاشة عالية الدقة، والطابعة بتفرق.",
            "The quarter-millimetre rule is a cartographic convention, not a strict physical law: the eye sees more on a high-resolution screen, and printers differ."),
      cn: t("خريطة بمقياس 1:10,000,000 محتاجة " + fmt(simplifyEgypt(2.5).pts) + " نقطة بس لحدود مصر، أي " +
            pct((simplifyEgypt(2.5).pts / O.pts) * 100, 1) + " من المخزّن. الباقي تفصيل مش هيبان على الورق.",
            "A map at 1:10,000,000 needs only " + fmt(simplifyEgypt(2.5).pts) + " points for Egypt's boundary, " +
            pct((simplifyEgypt(2.5).pts / O.pts) * 100, 1) + " of what is stored. The rest is detail that will not show on paper.")
    };
  }});

ana({ sec: "scale", lays: [L10],
  t: ["مصر بالنسبة للعالم: عدد نقاط حدودها", "Egypt against the world: how many boundary points"],
  s: ["ترتيب مصر في عدد النقاط، والوسيط العالمي.", "Egypt's rank by point count, and the world median."],
  ex: { what: ["بيرتب كل الكائنات حسب عدد نقاط حدودها في 1:10م، ويطلع ترتيب مصر والوسيط.",
               "It ranks every feature by its 1:10m boundary point count and reports Egypt's rank and the median."],
        ana: ["زي ما تقيس عدد الخرزات في عقد كل بلد: العقد الطويل أو المتعرّج محتاج خرز أكتر.",
              "Like counting the beads on each country's necklace: a long or jagged necklace needs more beads."],
        why: ["عشان تعرف إن عدد النقاط مش مقياس أهمية، هو مقياس تعقيد الشكل وحجمه مع بعض."] },
  run: function () {
    var r = rankBy(function (c) { return c.v10; }, "EGY");
    var med = median(C10.map(function (c) { return c.v10; }));
    var rows = r.rows.slice(0, 5);
    return {
      html: figs([[t("نقاط مصر", "Egypt's points"), fmt(C.EGY.v10), "", "1:10m"],
                  [t("الترتيب", "Rank"), String(r.me.rank), t("من " + r.total, "of " + r.total), ""],
                  [t("الوسيط العالمي", "World median"), fmt(med), t("نقطة", "points"), ""],
                  [t("مضاعف الوسيط", "Times the median"), fmt(C.EGY.v10 / med, 2) + "×", "", ""]]) +
        tbl([t("الكائن", "Feature"), t("النقاط", "Points"), t("المساحة (كم²)", "Area (km²)"), t("نقاط لكل 1000 كم²", "Points per 1,000 km²")],
          rows.map(function (x) {
            return [{ html: "<b>" + esc(cname(x.iso)) + "</b>" }, fmt(x.v), fmt(C[x.iso].a10), fmt(x.v / (C[x.iso].a10 / 1000), 2)];
          })),
      f: "rank(Egypt) by v10 = " + r.me.rank + " of " + r.total + "\nmedian = " + fmt(med) + " points",
      as: t("عدد النقاط بيتوقف على تعقيد الحدود وحجم البلد مع بعض: بلد كبير بحدود ناعمة ممكن يبقى عنده نقاط أقل من بلد صغير بجزر كتير.",
            "Point count depends on boundary complexity and country size together: a large country with smooth borders can hold fewer points than a small one with many islands."),
      cn: t("مصر عندها " + fmt(C.EGY.v10) + " نقطة، أي " + fmt(C.EGY.v10 / med, 2) + " ضعف الوسيط العالمي، والمرتبة " + r.me.rank + " من " + r.total +
            ". الترتيب ده بيعكس مساحة البلد وتعقيد حدوده، مش أهميته.",
            "Egypt holds " + fmt(C.EGY.v10) + " points, " + fmt(C.EGY.v10 / med, 2) + " times the world median, ranking " + r.me.rank + " of " + r.total +
            ". That rank reflects the country's size and boundary complexity, not its importance.")
    };
  }});

ana({ sec: "scale", lays: [L110, L50, L10],
  t: ["كثافة النقاط على الحدود عند كل مقياس", "Point density along the boundary at each scale"],
  s: ["نقطة لكل 100 كم من الحدود، ومقارنتها بمتوسط العالم.", "Points per 100 km of boundary, against the world average."],
  ex: { what: ["بيحسب لكل مقياس عدد نقاط حدود مصر لكل 100 كم، ويقارنه بمتوسط كل الكائنات في نفس المقياس.",
               "For each scale it computes Egypt's points per 100 km of boundary, and compares with the average across all features at that scale."],
        ana: ["زي ما تقيس كثافة السكان لكل كيلومتر في مدينة وقرية: الرقم بيعتمد على قد إيه الشكل متعرّج.",
              "Like population per kilometre in a city and a village: the figure depends on how jagged the shape is."],
        why: ["عشان تشوف إن التصغير بيحافظ على كثافة نقاط تقريبية معينة، وده اللي بيخلي حجم الملف ينمو بشكل متوقع."] },
  run: function () {
    var rows = [
      { s: "1:110m", v: C.EGY.v110, p: EXT.p110, wv: ST.v110, n: ST.c110 },
      { s: "1:50m", v: C.EGY.v50, p: EXT.p50, wv: ST.v50, n: ST.c50 },
      { s: "1:10m", v: C.EGY.v10, p: EXT.p10, wv: ST.v10, n: ST.c10 }
    ];
    return {
      html: tbl([t("المقياس", "Scale"), t("نقاط مصر", "Egypt points"), t("محيط مصر (كم)", "Egypt perimeter"), t("نقطة/100 كم", "Points per 100 km"), t("متوسط العالم", "World average")],
        rows.map(function (r) {
          return [r.s, fmt(r.v), fmt(r.p), fmt((r.v / r.p) * 100, 1), fmt((r.wv / r.n) / 400, 2) + t(" لكل 100 كم", " per 100 km")];
        })) +
        figs([[t("كثافة مصر 1:10م", "Egypt density at 1:10m"), fmt((C.EGY.v10 / EXT.p10) * 100, 1), t("نقطة/100 كم", "points per 100 km"), ""],
              [t("كثافة مصر 1:110م", "Egypt density at 1:110m"), fmt((C.EGY.v110 / EXT.p110) * 100, 1), t("نقطة/100 كم", "points per 100 km"), ""],
              [t("النسبة", "Ratio"), fmt((C.EGY.v10 / EXT.p10) / (C.EGY.v110 / EXT.p110), 1) + "×", "", ""],
              [t("متوسط نقاط الكائن", "Mean points per feature"), fmt(ST.v10 / ST.c10), "", t("عند 1:10م", "at 1:10m")]]),
      f: "density = points ÷ perimeter × 100\n1:10m: " + fmt(C.EGY.v10) + " ÷ " + fmt(EXT.p10) + " × 100 = " + ((C.EGY.v10 / EXT.p10) * 100).toFixed(1) + " per 100 km",
      as: t("«متوسط العالم» هنا متوسط عدد النقاط لكل كائن مقسوم على 400 كم (طول افتراضي للحدود)، وده تقريب خشن للغاية، مش متوسط حقيقي لكثافة النقاط.",
            "The 'world average' here is the mean points per feature divided by an assumed 400 km boundary, a very rough approximation, not a true mean density."),
      cn: t("كثافة نقاط حدود مصر " + fmt((C.EGY.v10 / EXT.p10) * 100, 1) + " نقطة لكل 100 كم عند 1:10م، مقابل " +
            fmt((C.EGY.v110 / EXT.p110) * 100, 1) + " عند 1:110م. الفرق " + fmt((C.EGY.v10 / EXT.p10) / (C.EGY.v110 / EXT.p110), 1) +
            " مرة هو اللي بيحدد حجم الملف.",
            "Egypt's boundary carries " + fmt((C.EGY.v10 / EXT.p10) * 100, 1) + " points per 100 km at 1:10m against " +
            fmt((C.EGY.v110 / EXT.p110) * 100, 1) + " at 1:110m. That " + fmt((C.EGY.v10 / EXT.p10) / (C.EGY.v110 / EXT.p110), 1) +
            "-fold difference is what sets the file size.")
    };
  }});
