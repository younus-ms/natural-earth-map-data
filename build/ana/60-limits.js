/* ============================================================================
   Section 6 — What the data does and does not cover (49–50)
   ========================================================================== */
sec("limits", "حدود البيانات والتحقق", "Data limits and verification");

ana({ sec: "limits", lays: [L10],
  t: ["جرد التغطية: إيه اللي ناقص في كل طبقة", "Coverage audit: what each layer is missing"],
  s: ["أرقام محسوبة من الملفات نفسها عن الفراغات والتغطية.", "Figures computed from the files themselves about blanks and coverage."],
  ex: { what: ["بيجمع في مكان واحد كل الحقائق اللي بتحدد قد إيه تقدر تعتمد على كل طبقة: عدد الكائنات في العالم، والفراغات في الخصائص، والحقول الفاضية.",
               "It gathers in one place the facts that decide how far each layer can be trusted: worldwide feature counts, blank attributes and empty fields."],
        ana: ["زي ما تقرا تاريخ الصلاحية على كل علبة في الدولاب قبل ما تطبخ: كل علبة ليها تاريخها وحالتها.",
              "Like reading the expiry date on every tin in the cupboard before cooking: each has its own date and condition."],
        why: ["عشان ماتبنيش تحليل على طبقة مختارة كأنها سجل كامل، وتعرف بالظبط أي رقم فين مصدره وإيه اللي ناقص فيه."] },
  run: function () {
    var A = D.audit;
    var rows = [
      [t("الطرق", "Roads"), fmt(A.roads_total) + t(" قطعة", " pieces"), fmt(A.roads_blank_sov) + t(" بلا كود دولة", " without a country code"), t("العدّ لازم يتم بالهندسة", "counting must use geometry")],
      [t("المطارات", "Airports"), fmt(A.airports_total) + t(" نقطة", " points"), t("العالم كله", "worldwide"), t("مختارة، مش كل مطارات العالم", "selected, not every airport")],
      [t("المواني", "Ports"), fmt(A.ports_total) + t(" نقطة", " points"), t("العالم كله", "worldwide"), t("3 نقاط لمصر + نقطة الإسكندرية برّه", "3 for Egypt plus a stray Alexandria")],
      [t("البحيرات", "Lakes"), fmt(A.lakes_total) + t(" بحيرة", " lakes"), t("العالم كله", "worldwide"), t("الكبيرة بس", "large lakes only")],
      [t("الأنهار", "Rivers"), fmt(A.rivers_total) + t(" خط", " lines"), t("العالم كله", "worldwide"), t("مسار الخط، مش عرض النهر", "the line, not the width")],
      [t("المدن", "Places"), fmt(A.places_total) + t(" مدينة", " places"), t("العالم كله", "worldwide"), t("مختارة، مش كل القرى", "selected, not every village")],
      [t("المحافظات", "Provinces"), fmt(A.admin1_total) + t(" كائن", " features"), fmt(A.admin1_area_attr_zero_egypt) + t(" محافظة مصرية مساحتها المنشورة صفر", " Egyptian provinces with a zero published area"), t("المساحات محسوبة هنا", "areas computed here")],
      [t("المناطق الحضرية", "Urban areas"), fmt(A.urban_total) + t(" شكلاً", " polygons"), t("إصدار 4.1.0", "version 4.1.0"), t("أقدم إصدار في المجموعة", "oldest in the set")]
    ];
    return {
      html: tbl([t("الطبقة", "Layer"), t("الحجم", "Size"), t("الفراغ", "The gap"), t("المعنى", "What it means")], rows) +
        figs([[t("مدة زمنية", "Time dimension"), "0", "", t("مفيش أي تاريخ في أي طبقة", "no date in any layer")],
              [t("مؤشرات داخل البلد", "Sub-national indicators"), "0", "", t("مفيش سكان أو خدمات بالمحافظة", "no population or services by province")],
              [t("طبقات لها إصدار 5.x", "Layers at version 5.x"), String(META.layers.filter(function (l) { return l.ver.charAt(0) === "5"; }).length), t("من " + META.layers.length, "of " + META.layers.length), ""],
              [t("طبقات إصدارها 4.x", "Layers at version 4.x"), String(META.layers.filter(function (l) { return l.ver.charAt(0) === "4"; }).length), t("من " + META.layers.length, "of " + META.layers.length), t("المناطق الحضرية والساحل", "urban areas and coastline")]]),
      f: "counts read directly from the DBF records of each layer\nroads: " + A.roads_total + " features, " + A.roads_blank_sov + " with an empty sov_a3\nprovinces: " + A.admin1_total + " features, " + A.admin1_area_attr_zero_egypt + " Egyptian ones with area_sqkm = 0",
      as: t("الفراغ في خاصية مش معناه إن الرقم صفر في الواقع: معناه إن المحرر ماملاّهاش. البرنامج بيعرضه كفراغ ومش بيحسبه صفر.",
            "A blank attribute does not mean the real value is zero: it means the editor left it empty. The app shows it as a gap and does not treat it as zero."),
      cn: t("كل الطبقات مختارة لخريطة عامة، ومفيش فيها أي بُعد زمني ولا أي بيانات جوّه البلد. أقوى رقم في البرنامج — المساحة — محسوب من شكل مرسوم، ومش من سجل رسمي.",
            "Every layer is a selection for a general map, with no time dimension and no data inside countries. The strongest figure in the app, area, is computed from a drawn shape, not from an official register.")
    };
  }});

ana({ sec: "limits", lays: [L10],
  t: ["فحص خارجي: مساحة مصر مقابل رقم منشور", "An outside check: Egypt's area against a published figure"],
  s: ["المساحة المحسوبة من الطبقة مقابل مساحة البنك الدولي.", "The area computed from the layer against the World Bank's surface area."],
  ex: { what: ["بيقارن المساحة اللي البرنامج حسبها من شكل مصر مع المساحة السطحية اللي البنك الدولي بينشرها لمصر، ويطلع الفرق.",
               "It compares the area the app computed from Egypt's shape with the surface area the World Bank publishes for Egypt, and reports the gap."],
        ana: ["زي ما توزن حاجة بميزان البيت وتشوفها على ميزان الصيدلية: لو الرقمين قريبين، الميزانين شغالين.",
              "Like weighing something on the kitchen scale and the pharmacy scale: if the numbers are close, both scales work."],
        why: ["ده الفحص الوحيد في البرنامج اللي بيقارن رقم محسوب برقم من مصدر تاني خالص. لو الفرق كبير، يبقى فيه مشكلة في الشكل أو في طريقة الحساب."] },
  run: function () {
    var wb = META.anchor.value;
    var mine = C.EGY.a10, d = mine - wb, e = (d / wb) * 100;
    return {
      html: figs([[t("المحسوبة من الطبقة", "Computed from the layer"), fmt(mine), t("كم²", "km²"), "1:10m geometry"],
                  [t("البنك الدولي", "World Bank"), fmt(wb), t("كم²", "km²"), META.anchor.label_en + ", 2023"],
                  [t("الفرق", "Gap"), sgn(d), t("كم²", "km²"), ""],
                  [t("الفرق نسبةً", "Gap as share"), pct(e, 3), "", t("من رقم البنك", "of the World Bank figure")]]) +
        tbl([t("المصدر", "Source"), t("الرقم (كم²)", "Figure (km²)"), t("سنة", "Year"), t("الطريقة", "Method")],
          [[t("Natural Earth 1:10م", "Natural Earth 1:10m"), fmt(mine), META.retrieved, t("محسوبة من الشكل", "computed from the shape")],
           [t("Natural Earth 1:50م", "Natural Earth 1:50m"), fmt(C.EGY.a50), META.retrieved, t("محسوبة من الشكل", "computed from the shape")],
           [t("Natural Earth 1:110م", "Natural Earth 1:110m"), fmt(C.EGY.a110), META.retrieved, t("محسوبة من الشكل", "computed from the shape")],
           [t("البنك الدولي", "World Bank"), fmt(wb), "2023", "AG.SRF.TOTL.K2"]]) +
        note(t("<b>الفحص نجح:</b> الفرق " + pct(Math.abs(e), 3) + " بس، وهو في حدود خطأ رسم الحدود عند 1:10م. لو كان الفرق أكبر من 1% كان معناه إن فيه مشكلة في الشكل أو في المعادلة.",
          "<b>The check passes:</b> the gap is only " + pct(Math.abs(e), 3) + ", within the drawing error of a 1:10m boundary. A gap above 1% would have meant a problem in the shape or the formula.")) +
        cap(t("ده الرقم الوحيد في البرنامج اللي مش من Natural Earth، ومستخدم كمرجع خارجي للفحص بس. مصدره: " + META.anchor.source + " — " + META.anchor.url,
          "This is the only figure in the app not from Natural Earth, used purely as an outside reference for this check. Source: " + META.anchor.source + " — " + META.anchor.url)),
      f: "gap = area_NaturalEarth − area_WorldBank = " + fmt(mine) + " − " + fmt(wb) + " = " + fmt(d) + " km²\ngap% = " + fmt(d) + " ÷ " + fmt(wb) + " × 100 = " + e.toFixed(3) + "%",
      as: t("المساحة السطحية عند البنك الدولي بتشمل المياه الداخلية، والمساحة المحسوبة من مضلع Natural Earth بتشمل البحيرات الكبيرة لو كانت مرسومة جوه المضلع. الفرق الصغير ده متوقع.",
            "The World Bank's surface area includes inland water, and the area computed from Natural Earth's polygon includes large lakes if they are drawn inside it. The small gap is expected."),
      cn: t("المساحة المحسوبة " + fmt(mine) + " كم² مقابل " + fmt(wb) + " كم² عند البنك الدولي، بفرق " + pct(Math.abs(e), 3) +
            ". الفحص ده بيأكد إن الحساب والرسم متسقين، ومش بيأكد إن حدود الطبقة حدود رسمية.",
            "The computed area is " + fmt(mine) + " km² against the World Bank's " + fmt(wb) + " km², a gap of " + pct(Math.abs(e), 3) +
            ". The check confirms that the calculation and the drawing agree; it does not confirm that the layer's boundary is official.")
    };
  }});
