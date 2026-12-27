/* ============================================================================
   Section 11 — Egypt in more depth (92–101)
   ========================================================================== */
sec("egypt", "مصر بتفصيل أعمق", "Egypt in more depth");

ana({ sec: "egypt", lays: [W10],
  t: ["مصر: حصة من الأرض والسكان والناتج", "Egypt: its share of land, people and output"],
  s: ["ثلاث حصص من نفس الطبقة، ونسبة كل واحدة للأرض.", "Three shares from the same layer, each against the land share."],
  ex: { what: ["بيحسب نصيب مصر من مساحة العالم وسكانه وناتجه، ويقارن كل حصة بحصة الأرض.",
               "It computes Egypt's share of world land, people and output, and compares each with its share of land."],
        ana: ["زي ما تقارن نصيب محل من مساحة المول بنصيبه من البيعة: النسبة للاتنين بتقول حاجة عن كفاءة المكان.",
              "Like comparing a shop's share of a mall's floor space with its share of the sales: the two together say something about the space."],
        why: ["عشان تعرف إن حصة مصر من السكان ضعف حصتها من الأرض، وحصتها من الناتج نصها."] },
  run: function () {
    var totA = totalArea("a10"), totP = C10.reduce(function (s, c) { return s + c.pop; }, 0), totG = C10.reduce(function (s, c) { return s + c.gdp; }, 0);
    var shA = C.EGY.a10 / totA * 100, shP = C.EGY.pop / totP * 100, shG = C.EGY.gdp / totG * 100;
    return {
      html: tbl([t("المؤشر", "Measure"), t("مصر", "Egypt"), t("العالم", "World"), t("حصة مصر", "Egypt's share"), t("مقابل حصة الأرض", "Against land share")],
          [[t("المساحة (كم²)", "Area (km²)"), fmt(C.EGY.a10), fmt(totA), pct(shA, 3), "—"],
           [t("السكان", "People"), fmt(C.EGY.pop), fmt(totP), pct(shP, 3), fmt(shP / shA, 2) + "×"],
           [t("الناتج (مليون دولار)", "Output (US$ m)"), fmt(C.EGY.gdp), fmt(totG), pct(shG, 3), fmt(shG / shA, 2) + "×"]]) +
        svgBars([{ label: t("الأرض", "Land"), v: shA, color: "#0d6b62" }, { label: t("السكان", "People"), v: shP, color: "#1f4e79" }, { label: t("الناتج", "Output"), v: shG, color: "#a9551a" }], { dec: 3, ml: 110, aria: t("حصص مصر الثلاث", "Egypt's three shares") }) +
        figs([[t("الكثافة", "Density"), fmt(dens(C.EGY), 1), t("نسمة/كم²", "people/km²"), ""],
              [t("الناتج للفرد", "Output per person"), fmt(C.EGY.gdp * 1e6 / C.EGY.pop), t("دولار", "US$"), ""],
              [t("الناتج لكل كم²", "Output per km²"), fmt(C.EGY.gdp * 1e6 / C.EGY.a10), t("دولار/كم²", "US$/km²"), ""]]),
      f: "share = Egypt ÷ world × 100\nland: " + fmt(C.EGY.a10) + " ÷ " + fmt(totA) + " = " + shA.toFixed(3) + "%\n" +
        "people: " + fmt(C.EGY.pop) + " ÷ " + fmt(totP) + " = " + shP.toFixed(3) + "%\noutput: " + fmt(C.EGY.gdp) + " ÷ " + fmt(totG) + " = " + shG.toFixed(3) + "%",
      as: t("المساحة محسوبة من 1:10م، والسكان والناتج حقول منشورة لسنة 2019 لغالبية الكائنات. المقارنة على مجموع كائنات الطبقة، مش على إحصاءات عالمية رسمية.",
            "Area is computed from 1:10m, and people and output are published fields for 2019 for most features. The comparison is against the layer's own totals, not official world statistics."),
      cn: t("مصر عندها " + pct(shA, 3) + " من الأرض، و" + pct(shP, 3) + " من السكان (" + fmt(shP / shA, 2) + " ضعف حصتها من الأرض)، و" +
            pct(shG, 3) + " من الناتج (" + fmt(shG / shA, 2) + " ضعف حصتها من الأرض). حصتها من السكان أكبر من حصتها من الأرض، وحصتها من الناتج أصغر من الاتنين.",
            "Egypt holds " + pct(shA, 3) + " of the land, " + pct(shP, 3) + " of the people (" + fmt(shP / shA, 2) + " times its land share) and " +
            pct(shG, 3) + " of output (" + fmt(shG / shA, 2) + " times its land share). Its people share exceeds its land share, and its output share is below both.")
    };
  }});

ana({ sec: "egypt", lays: [W10],
  t: ["مصر في أفريقيا: أربعة ترتيبات", "Egypt in Africa: four rankings"],
  s: ["المساحة والسكان والناتج والكثافة، بين الكائنات الأفريقية.", "Area, people, output and density among African features."],
  ex: { what: ["بيرتب الكائنات الأفريقية بأربعة مؤشرات، ويطلع ترتيب مصر في كل واحد وعدد الكائنات الأفريقية.",
               "It ranks African features on four measures, Egypt's position in each, and how many African features there are."],
        ana: ["زي ما ترتب فرق الدوري بأربع إحصاءات: المركز بيتغير حسب الإحصائية.",
              "Like ranking league teams on four statistics: the position changes with the statistic."],
        why: ["عشان تعرف إن مصر الثالثة أفريقياً في السكان، وأولى في الكثافة بين الكبار، والترتيب بيتغير حسب المؤشر."] },
  run: function () {
    var af = C10.filter(function (c) { return c.cont === "Africa" && c.a10 > 0; });
    function rk(fn) {
      var l = af.slice().sort(function (a, b) { return fn(b) - fn(a); });
      var pos = 0;
      l.forEach(function (c, i) { if (c.iso === "EGY") pos = i + 1; });
      return { pos: pos, top: l[0], n: l.length };
    }
    var a = rk(function (c) { return c.a10; }), p = rk(function (c) { return c.pop; }), g = rk(function (c) { return c.gdp; }), d = rk(function (c) { return c.pop / c.a10; });
    return {
      html: tbl([t("المؤشر", "Measure"), t("ترتيب مصر", "Egypt's rank"), t("من", "of"), t("الأول", "First"), t("قيمة مصر", "Egypt's value"), t("قيمة الأول", "First's value")],
          [[t("المساحة", "Area"), String(a.pos), String(a.n), esc(cname(a.top.iso)), fmt(C.EGY.a10), fmt(a.top.a10)],
           [t("السكان", "People"), String(p.pos), String(p.n), esc(cname(p.top.iso)), fmt(C.EGY.pop), fmt(p.top.pop)],
           [t("الناتج", "Output"), String(g.pos), String(g.n), esc(cname(g.top.iso)), fmt(C.EGY.gdp), fmt(g.top.gdp)],
           [t("الكثافة", "Density"), String(d.pos), String(d.n), esc(cname(d.top.iso)), fmt(dens(C.EGY), 1), fmt(d.top.pop / d.top.a10, 1)]]) +
        figs([[t("كائنات أفريقية", "African features"), String(af.length), "", ""],
              [t("حصة مصر من سكان أفريقيا", "Egypt's share of Africa's people"), pct(C.EGY.pop / af.reduce(function (s, c) { return s + c.pop; }, 0) * 100, 2), "", ""],
              [t("حصة مصر من ناتج أفريقيا", "Egypt's share of Africa's output"), pct(C.EGY.gdp / af.reduce(function (s, c) { return s + c.gdp; }, 0) * 100, 2), "", ""],
              [t("حصة مصر من مساحة أفريقيا", "Egypt's share of Africa's area"), pct(C.EGY.a10 / af.reduce(function (s, c) { return s + c.a10; }, 0) * 100, 2), "", ""]]),
      f: "rank over African features (CONTINENT = Africa), descending\narea " + a.pos + "/" + a.n + ", people " + p.pos + "/" + p.n + ", output " + g.pos + "/" + g.n + ", density " + d.pos + "/" + d.n,
      as: t("«أفريقيا» هي قيمة CONTINENT في الطبقة، وفيها 55 كائناً بعضها جزر صغيرة. الترتيب على كل الكائنات، مش على الدول المعترف بها بس.",
            "'Africa' is the layer's CONTINENT value, with 55 features including small islands. The ranking covers every feature, not only recognised states."),
      cn: t("مصر " + p.pos + " أفريقياً في السكان، و" + a.pos + " في المساحة، و" + g.pos + " في الناتج، و" + d.pos + " في الكثافة، من " + af.length +
            " كائناً. موقعها في الكثافة أعلى من موقعها في المساحة، لأن سكانها متركزين في مساحة صغيرة.",
            "Egypt ranks " + p.pos + " in Africa for people, " + a.pos + " for area, " + g.pos + " for output and " + d.pos + " for density out of " + af.length +
            " features. Its density rank is higher than its area rank because its people are concentrated in a small area.")
    };
  }});

ana({ sec: "egypt", lays: [W10],
  t: ["الكثافة: مصر مقابل وسيط أفريقيا والعالم", "Density: Egypt against the African and world medians"],
  s: ["ثلاثة أرقام كثافة، ونسبة كل واحد للتاني.", "Three density figures, and the ratio between them."],
  ex: { what: ["بيحسب كثافة مصر، ووسيط كثافة الكائنات الأفريقية، ووسيط العالم، ويطلع النسب.",
               "It computes Egypt's density, the median density of African features and of the world, and the ratios."],
        ana: ["زي ما تقارن زحمة شارع بزحمة مدينة: الرقم نفسه، والمقارنة هي اللي بتديه معنى.",
              "Like comparing a street's crowding with a city's: the same number, and the comparison is what gives it meaning."],
        why: ["عشان تعرف إن مصر أكثف من وسيط أفريقيا بمرة وشوية، وأكثف من وسيط العالم بقليل."] },
  run: function () {
    var af = C10.filter(function (c) { return c.cont === "Africa" && c.a10 > 0 && c.pop > 0; }).map(function (c) { return c.pop / c.a10; });
    var all = C10.filter(function (c) { return c.a10 > 0 && c.pop > 0; }).map(function (c) { return c.pop / c.a10; });
    var me = dens(C.EGY), maf = median(af), mw = median(all);
    return {
      html: figs([[t("كثافة مصر", "Egypt's density"), fmt(me, 1), t("نسمة/كم²", "people/km²"), ""],
                  [t("وسيط أفريقيا", "Africa's median"), fmt(maf, 1), t("نسمة/كم²", "people/km²"), ""],
                  [t("وسيط العالم", "World median"), fmt(mw, 1), t("نسمة/كم²", "people/km²"), ""],
                  [t("مصر ÷ أفريقيا", "Egypt ÷ Africa"), fmt(me / maf, 2) + "×", "", ""],
                  [t("مصر ÷ العالم", "Egypt ÷ world"), fmt(me / mw, 2) + "×", "", ""]]) +
        svgBars([{ label: t("مصر", "Egypt"), v: me, color: "#8c2f39" }, { label: t("وسيط أفريقيا", "Africa median"), v: maf, color: "#0d6b62" }, { label: t("وسيط العالم", "World median"), v: mw, color: "#1f4e79" }], { dec: 1, ml: 150, aria: t("ثلاث كثافات", "Three densities") }),
      f: "density = POP_EST ÷ a10\nEgypt = " + fmt(C.EGY.pop) + " ÷ " + fmt(C.EGY.a10) + " = " + me.toFixed(1) + "\nAfrica median = " + maf.toFixed(1) + ", world median = " + mw.toFixed(1),
      as: t("الوسيط غير موزون: كل كائن بوزن واحد، فجزر صغيرة كثيفة بتأثر في الوسيط. كثافة مصر محسوبة من مساحتها المحسوبة، مش من مساحة رسمية.",
            "The median is unweighted, so small dense islands move it. Egypt's density uses its computed area, not an official area."),
      cn: t("كثافة مصر " + fmt(me, 1) + " نسمة/كم²، أي " + fmt(me / maf, 2) + " مرة وسيط أفريقيا و" + fmt(me / mw, 2) +
            " مرة وسيط العالم. مصر أكثف من القارة اللي فيها، وده نتيجة إن سكانها على شريط ضيق حول النيل.",
            "Egypt's density is " + fmt(me, 1) + " people/km², " + fmt(me / maf, 2) + " times Africa's median and " + fmt(me / mw, 2) +
            " times the world median. Egypt is denser than its own continent, because its people sit on a narrow strip along the Nile.")
    };
  }});

ana({ sec: "egypt", lays: [W10],
  t: ["الناتج لكل كم²: مصر في العالم", "Output per km²: Egypt in the world"],
  s: ["الناتج مقسوماً على المساحة، وترتيب مصر.", "Output over area, and Egypt's rank."],
  ex: { what: ["بيقسم الناتج على المساحة لكل كائن، ويطلع ترتيب مصر وأعلى خمسة، ويقارن بمصر.",
               "It divides each feature's output by its area, ranks Egypt and the top five, and compares."],
        ana: ["زي ما تقيس بيعة محل لكل متر مربع: الرقم بيوصف كثافة النشاط على الأرض.",
              "Like sales per square metre in a shop: the figure describes how dense the activity is on the land."],
        why: ["عشان تعرف إن مصر بتطلع ناتج لكل كم² أعلى من معظم الدول الأفريقية، وأقل بكتير من الدول الصغيرة الغنية."] },
  run: function () {
    var rows = C10.filter(function (c) { return c.a10 > 0 && c.gdp > 0; }).map(function (c) {
      return { iso: c.iso, v: c.gdp * 1e6 / c.a10 };
    }).sort(function (a, b) { return b.v - a.v; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    var rank = rows.indexOf(me) + 1;
    return {
      html: figs([[t("الناتج لكل كم² في مصر", "Egypt's output per km²"), fmt(me.v), t("دولار/كم²", "US$/km²"), ""],
                  [t("ترتيب مصر", "Egypt's rank"), String(rank), t("من " + rows.length, "of " + rows.length), t("الأعلى أولاً", "highest first")],
                  [t("أعلى دولة", "Top feature"), cname(rows[0].iso), fmt(rows[0].v), ""],
                  [t("مصر ÷ الوسيط", "Egypt ÷ median"), fmt(me.v / median(rows.map(function (r) { return r.v; })), 1) + "×", "", ""],
                  [t("مصر ÷ أعلى دولة", "Egypt ÷ top"), pct(me.v / rows[0].v * 100, 2), "", ""]]) +
        tbl([t("أعلى ستة", "Top six"), t("دولار/كم²", "US$/km²")],
          rows.slice(0, 6).map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.v)]; })),
      f: "output per km² = GDP_MD × 1e6 ÷ a10\nEgypt: " + fmt(C.EGY.gdp) + " × 1e6 ÷ " + fmt(C.EGY.a10) + " = " + fmt(me.v) + "\nrank " + rank + " of " + rows.length,
      as: t("الناتج بالدولار الجاري لسنة الحقل، والمساحة محسوبة من 1:10م. الأرقام مش معدّلة بتعادل القوة الشرائية.",
            "Output is in current US dollars for the field's year and area is computed from 1:10m. The figures are not adjusted for purchasing power."),
      cn: t("مصر بتطلع " + fmt(me.v) + " دولار لكل كم²، وترتيبها " + rank + " من " + rows.length + "، أي " + fmt(me.v / median(rows.map(function (r) { return r.v; })), 1) +
            " مرة الوسيط. أعلى دولة " + cname(rows[0].iso) + " بـ" + fmt(rows[0].v) + "، وأعلى الدول كلها مدن-دول صغيرة المساحة.",
            "Egypt produces " + fmt(me.v) + " US$ per km², ranking " + rank + " of " + rows.length + ", " + fmt(me.v / median(rows.map(function (r) { return r.v; })), 1) +
            " times the median. The top feature is " + cname(rows[0].iso) + " at " + fmt(rows[0].v) + ", and the leaders are all small city-states.")
    };
  }});

ana({ sec: "egypt", lays: [W10],
  t: ["الناتج للفرد: مصر مقابل الست والعالم", "Output per person: Egypt against the six and the world"],
  s: ["الناتج مقسوماً على السكان، والترتيب والمئين.", "Output over people, with rank and percentile."],
  ex: { what: ["بيقسم الناتج على السكان لكل كائن، ويطلع قيمة مصر وترتيبها بين الست وفي العالم ومئينها.",
               "It divides output by people for every feature, and reports Egypt's value, its rank among the six and in the world, and its percentile."],
        ana: ["زي ما تقسم فاتورة مطعم على عدد الأفراد: نفس الفاتورة، ونصيب مختلف.",
              "Like splitting a restaurant bill: the same total, a different share each."],
        why: ["عشان تعرف إن مصر في النص بين الست، وإن مئينها العالمي أقل من مئينها في السكان."] },
  run: function () {
    var rows = C10.filter(function (c) { return c.pop > 0 && c.gdp > 0; }).map(function (c) {
      return { iso: c.iso, v: c.gdp * 1e6 / c.pop };
    }).sort(function (a, b) { return b.v - a.v; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    var rank = rows.indexOf(me) + 1, pctile = (rows.length - rank) / (rows.length - 1) * 100;
    var six = FOCUS.map(function (iso) { return { iso: iso, v: C[iso].gdp * 1e6 / C[iso].pop }; }).sort(function (a, b) { return b.v - a.v; });
    return {
      html: tbl([t("الدولة", "Country"), t("الناتج للفرد (دولار)", "Output per person (US$)"), t("من 6", "Of 6")],
          six.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.v), String(six.indexOf(r) + 1)]; })) +
        figs([[t("مصر", "Egypt"), fmt(me.v), t("دولار", "US$"), ""],
              [t("ترتيب مصر في الست", "Egypt's rank of six"), String(six.indexOf(six.filter(function (r) { return r.iso === "EGY"; })[0]) + 1), "", ""],
              [t("ترتيب مصر في العالم", "Egypt's world rank"), String(rank), t("من " + rows.length, "of " + rows.length), ""],
              [t("مئين مصر", "Egypt's percentile"), pct(pctile, 1), "", t("أعلى من كده النسبة دي", "this share is above Egypt")],
              [t("أعلى دولة", "Top feature"), cname(rows[0].iso), fmt(rows[0].v), ""]]),
      f: "output per person = GDP_MD × 1e6 ÷ POP_EST\nEgypt = " + fmt(C.EGY.gdp) + " × 1e6 ÷ " + fmt(C.EGY.pop) + " = " + fmt(me.v) + "\nrank " + rank + " of " + rows.length + ", percentile " + pctile.toFixed(1),
      as: t("الناتج بالدولار الجاري لسنة الحقل، ومش معدّل بتعادل القوة الشرائية ولا بالتضخم، فالمقارنة بين سنوات مختلفة تقريبية.",
            "Output is in current US dollars for the field's year, not adjusted for purchasing power or inflation, so comparisons across different years are approximate."),
      cn: t("الناتج للفرد في مصر " + fmt(me.v) + " دولار، وترتيبها " + (six.indexOf(six.filter(function (r) { return r.iso === "EGY"; })[0]) + 1) + " بين الست و" +
            rank + " من " + rows.length + " في العالم. مئينها " + pct(pctile, 1) + "، يعني " + pct(100 - pctile, 1) + " من الكائنات أعلى منها.",
            "Output per person in Egypt is " + fmt(me.v) + " US$, ranking " + (six.indexOf(six.filter(function (r) { return r.iso === "EGY"; })[0]) + 1) + " of the six and " +
            rank + " of " + rows.length + " worldwide. Its percentile is " + pct(pctile, 1) + ", so " + pct(100 - pctile, 1) + " of features are above it.")
    };
  }});

ana({ sec: "egypt", lays: [LP, W10],
  t: ["مساحة لكل مدينة مرسومة", "Area per mapped city"],
  s: ["مساحة الدولة مقسومة على عدد نقاط المدن، للست.", "Country area over its place points, for the six."],
  ex: { what: ["بيقسم مساحة كل دولة من الست على عدد نقاط مدنها، ويطلع الترتيب.",
               "It divides each of the six countries' area by its place points and ranks them."],
        ana: ["زي ما تقيس نصيب كل محطة بنزين من الطريق: الرقم بيقول قد إيه الطريق ماشي من غير محطة.",
              "Like how much road each petrol station covers: the figure says how far the road runs between stations."],
        why: ["عشان تعرف إن كل نقطة مدينة في مصر بتغطي مساحة كبيرة، وإن الرقم ده أثر اختيار الطبقة مش الواقع."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var n = (PL.by[iso] || { n: 0 }).n;
      return { iso: iso, n: n, per: n ? C[iso].a10 / n : null };
    }).sort(function (a, b) { return (b.per || 0) - (a.per || 0); });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("المساحة (كم²)", "Area (km²)"), t("مدن", "Places"), t("كم² لكل مدينة", "km² per city")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(C[r.iso].a10), String(r.n), r.per === null ? "—" : fmt(r.per)]; })) +
        figs([[t("مصر", "Egypt"), fmt(me.per), t("كم² لكل مدينة", "km² per city"), ""],
              [t("ترتيب مصر", "Egypt's rank"), String(rows.indexOf(me) + 1), t("من 6", "of 6"), t("الأكبر أولاً", "largest first")],
              [t("أقل دولة", "Lowest"), cname(rows[rows.length - 1].iso), fmt(rows[rows.length - 1].per), ""]]),
      f: "area per city = a10 ÷ place points\nEgypt: " + fmt(C.EGY.a10) + " ÷ " + me.n + " = " + fmt(me.per),
      as: t("نقاط المدن مختارة للخريطة، فالنسبة بتوصف التغطية مش انتشار المدن. مساحة الدولة محسوبة من 1:10م.",
            "Place points are a map selection, so the ratio describes coverage, not how cities are spread. Country area is computed from 1:10m."),
      cn: t("كل نقطة مدينة في مصر بتغطي " + fmt(me.per) + " كم²، وترتيب مصر " + (rows.indexOf(me) + 1) + " من 6. الرقم كبير لأن الطبقة بتحتفظ بعدد قليل من المدن لمصر.",
            "Each Egyptian place point covers " + fmt(me.per) + " km², ranking Egypt " + (rows.indexOf(me) + 1) + " of 6. The figure is large because the layer keeps few city points for Egypt.")
    };
  }});

ana({ sec: "egypt", lays: [W10],
  t: ["شكل مصر: مؤشر التماسك", "Egypt's shape: a compactness index"],
  s: ["مقارنة المحيط بالمساحة، والدائرة كمرجع.", "Boundary length against area, with the circle as reference."],
  ex: { what: ["بيحسب مؤشر 4πA÷P² لكل دولة من الست، والدائرة عندها 1، ويطلع موقع مصر.",
               "It computes 4πA÷P² for each of the six, where a circle scores 1, and places Egypt."],
        ana: ["زي ما تقارن شكل قطعة أرض بشكل دايرة: كل ما الشكل يقرب من الدايرة، المحيط بيقل لنفس المساحة.",
              "Like comparing a plot's shape with a circle: the closer to a circle, the shorter the boundary for the same area."],
        why: ["عشان تعرف إن مصر شكلها ممتد، وإن المحيط بتاعها طويل بالنسبة لمساحتها مقارنة بدولة زي تركيا."] },
  run: function () {
    /* only Egypt's boundary length is stored in the snapshot, so the index is Egypt-only */
    var A = C.EGY.a10, P = EXT.p10, c = 4 * Math.PI * A / (P * P);
    return {
      html: figs([[t("مساحة مصر", "Egypt's area"), fmt(A), t("كم²", "km²"), ""],
                  [t("محيط مصر", "Egypt's boundary"), fmt(P), t("كم", "km"), ""],
                  [t("مؤشر التماسك", "Compactness index"), fmt(c, 3), "", t("الدائرة = 1", "a circle = 1")],
                  [t("نسبة من الدائرة", "Share of a circle"), pct(c * 100, 1), "", ""]]) +
        tbl([t("الشكل", "Shape"), t("4πA ÷ P²", "4πA ÷ P²")],
          [[t("دايرة", "Circle"), "1.000"], [t("مربع", "Square"), fmt(4 * Math.PI * 1 / 16, 3)], [t("مستطيل 2:1", "Rectangle 2:1"), fmt(4 * Math.PI * 2 / (6 * 6), 3)], [t("مصر", "Egypt"), fmt(c, 3)]]) +
        cap(t("المقارنة بأشكال هندسية مرجعية بنفس المساحة. المؤشر بيقيس الشكل، ومش بيقول حاجة عن الطول الحقيقي للحدود.")),
      f: "compactness = 4πA ÷ P²\nEgypt: 4 × π × " + fmt(A) + " ÷ " + fmt(P) + "² = " + c.toFixed(3) + "\nshare of a circle = " + (c * 100).toFixed(1) + "%",
      as: t("المحيط من الطبقة (P10) والمساحة محسوبة من نفس الشكل. المحيط بيتأثر بالتفصيل، فمؤشر التماسك بيتغير لو المقياس اتغير.",
            "Boundary length comes from the layer (P10) and area from the same shape. Boundary length depends on detail, so the index changes with scale."),
      cn: t("مؤشر تماسك مصر " + fmt(c, 3) + "، أي " + pct(c * 100, 1) + " من تماسك الدائرة، وأقل من المربع (" + fmt(4 * Math.PI / 16, 3) + "). الشكل ممتد، والمحيط طويل بالنسبة للمساحة.",
            "Egypt's compactness is " + fmt(c, 3) + ", " + pct(c * 100, 1) + " of a circle and below a square (" + fmt(4 * Math.PI / 16, 3) + "). The shape is elongated, and its boundary is long for its area.")
    };
  }});

ana({ sec: "egypt", lays: [W10],
  t: ["المستطيل المحيط: قد إيه مصر بتملاه", "The bounding box: how much of it Egypt fills"],
  s: ["مساحة مصر مقابل مساحة المستطيل اللي بيحيطها.", "Egypt's area against the rectangle around it."],
  ex: { what: ["بيحسب مساحة المستطيل اللي بيحيط بمصر من أقصى الشمال والجنوب والشرق والغرب، ويقارنها بمساحة مصر.",
               "It computes the area of the rectangle spanning Egypt's extremes and compares it with Egypt's area."],
        ana: ["زي ما تحط صورة في برواز أكبر: الفرق بين مساحة الصورة والبرواز بيقول قد إيه الصورة مش مستطيل.",
              "Like putting a photo in a larger frame: the gap says how far the photo is from being a rectangle."],
        why: ["عشان تعرف إن مستطيل مصر بيحمّل مساحة أكبر بـ31% من مساحتها الحقيقية."] },
  run: function () {
    var bbox = EXT.ns_km * EXT.ew_km, A = C.EGY.a10, fill = A / bbox * 100;
    return {
      html: figs([[t("شمال–جنوب", "North–south"), fmt(EXT.ns_km), t("كم", "km"), ""],
                  [t("شرق–غرب", "East–west"), fmt(EXT.ew_km), t("كم", "km"), ""],
                  [t("مساحة المستطيل", "Box area"), fmt(bbox), t("كم²", "km²"), ""],
                  [t("مساحة مصر", "Egypt's area"), fmt(A), t("كم²", "km²"), ""],
                  [t("نسبة الامتلاء", "Fill ratio"), pct(fill, 1), "", t("الفراغ ", "empty ") + pct(100 - fill, 1)]]) +
        svgBars([{ label: t("مساحة مصر", "Egypt's area"), v: A, color: "#0d6b62" }, { label: t("المستطيل", "Bounding box"), v: bbox, color: "#1f4e79" }], { ml: 160, aria: t("المساحة مقابل المستطيل", "Area against the box") }),
      f: "box = ns_km × ew_km = " + fmt(EXT.ns_km) + " × " + fmt(EXT.ew_km) + " = " + fmt(bbox) + " km²\nfill = " + fmt(A) + " ÷ " + fmt(bbox) + " = " + fill.toFixed(1) + "%",
      as: t("المستطيل محسوب من أقصى الإحداثيات، ومساحته مساحة مستطيل كروي بسيط، مش مساحة مضلع. المقارنة تقريبية بهذا المعنى.",
            "The box comes from the extreme coordinates and its area is a simple spherical rectangle, not a polygon's area. The comparison is approximate in that sense."),
      cn: t("مصر بتملأ " + pct(fill, 1) + " من مستطيلها المحيط، والفراغ " + pct(100 - fill, 1) + ". المساحة الحقيقية أصغر من المستطيل بـ" + pct(100 - fill, 1) +
            "، فأي حساب بيستخدم المستطيل بيحمّل مساحة زيادة.",
            "Egypt fills " + pct(fill, 1) + " of its bounding box, leaving " + pct(100 - fill, 1) + " empty. The real area is " + pct(100 - fill, 1) +
            " smaller than the box, so any calculation using the box carries extra area.")
    };
  }});

ana({ sec: "egypt", lays: ["ne_10m_coastline", W10],
  t: ["الساحل مقابل الحدود البرية", "Coast against land borders"],
  s: ["تقسيم محيط مصر بين بحر وأرض.", "Egypt's outline split between sea and land."],
  ex: { what: ["بياخد محيط مصر الكلي، ويطرح منه طول الساحل، ويطلع طول الحدود البرية ونسبة كل جزء.",
               "It takes Egypt's total boundary, subtracts the coastline, and reports the land border and each part's share."],
        ana: ["زي ما تقيس سور بيت: جزء على الشارع وجزء على الجيران، والمجموع هو السور كله.",
              "Like measuring a wall: part faces the street, part faces the neighbours, and the total is the whole wall."],
        why: ["عشان تعرف إن 70% من حدود مصر برية، وإن الساحل جزء صغير من المحيط."] },
  run: function () {
    var P = EXT.p10, coast = CO.by.EGY, land = P - coast;
    return {
      html: figs([[t("محيط مصر", "Egypt's boundary"), fmt(P), t("كم", "km"), ""],
                  [t("الساحل", "Coast"), fmt(coast), t("كم", "km"), pct(coast / P * 100, 1)],
                  [t("الحدود البرية", "Land border"), fmt(land), t("كم", "km"), pct(land / P * 100, 1)],
                  [t("الساحل ÷ البري", "Coast ÷ land"), fmt(coast / land, 2), "", ""]]) +
        tbl([t("الجزء", "Part"), t("كم", "km"), t("النسبة", "Share")],
          [[t("البحر المتوسط والبحر الأحمر", "Mediterranean and Red Sea"), fmt(coast), pct(coast / P * 100, 1)],
           [t("ليبيا والسودان وإسرائيل وفلسطين", "Libya, Sudan, Israel, Palestine"), fmt(land), pct(land / P * 100, 1)]]) +
        note(t("الحدود البرية هنا هي الفرق بين محيط 1:10م وطول الساحل المحسوب، فمش مقاسة على خط الحدود نفسه. الفرق بيشمل أي جزء من المحيط مش ساحل ولا حد بري (زي خور السويس).",
          "The land border here is the 1:10m boundary minus the computed coastline, so it is not measured on the border line itself. The difference includes any part of the boundary that is neither coast nor land border, such as the Suez inlet."), ""),
      f: "land = P − coast = " + fmt(P) + " − " + fmt(coast) + " = " + fmt(land) + " km\ncoast share = " + (coast / P * 100).toFixed(1) + "%",
      as: t("المحيط من حقل الطبقة، والساحل محسوب من خط الساحل. الطرح بيفترض إن كل جزء من المحيط إما ساحل أو حد بري.",
            "Boundary length is the layer's field and the coast is measured from the coastline. The subtraction assumes every part of the boundary is either coast or land border."),
      cn: t("محيط مصر " + fmt(P) + " كم، منها " + fmt(coast) + " كم ساحل (" + pct(coast / P * 100, 1) + ") و" + fmt(land) + " كم حد بري (" +
            pct(land / P * 100, 1) + "). أغلب الحدود برية، والساحل جزء صغير من المحيط.",
            "Egypt's boundary is " + fmt(P) + " km, of which " + fmt(coast) + " km is coast (" + pct(coast / P * 100, 1) + ") and " + fmt(land) + " km land border (" +
            pct(land / P * 100, 1) + "). Most of the boundary is land, and the coast is a small part of it.")
    };
  }});

ana({ sec: "egypt", lays: [LG1, W10],
  t: ["محافظات مصر: الوسيط والمتوسط", "Egypt's governorates: median and mean"],
  s: ["وسيط المساحة مقابل متوسطها، وكم محافظة تحت المتوسط.", "Median area against the mean, and how many sit below it."],
  ex: { what: ["بيحسب متوسط مساحة المحافظة ووسيطها، ويعد المحافظات اللي تحت المتوسط.",
               "It computes the mean and median governorate area and counts the governorates below the mean."],
        ana: ["زي ما تقول متوسط مساحة قطع أرض في قرية فيها مزرعة واحدة كبيرة: المتوسط بيوصف المزرعة، والوسيط بيوصف القطع.",
              "Like the average plot size in a village with one big farm: the mean describes the farm, the median describes the plots."],
        why: ["عشان تعرف إن أغلب المحافظات أصغر من المتوسط، لأن الوادي الجديد لوحدها 45% من المساحة."] },
  run: function () {
    var a = A1.egy.map(function (g) { return g.a; });
    var mean = a.reduce(function (s, v) { return s + v; }, 0) / a.length, med = median(a);
    var below = a.filter(function (v) { return v < mean; }).length;
    var biggest = A1.egy.slice().sort(function (x, y) { return y.a - x.a; })[0];
    return {
      html: figs([[t("المتوسط", "Mean"), fmt(mean), t("كم²", "km²"), ""],
                  [t("الوسيط", "Median"), fmt(med), t("كم²", "km²"), ""],
                  [t("المتوسط ÷ الوسيط", "Mean ÷ median"), fmt(mean / med, 1) + "×", "", ""],
                  [t("محافظات تحت المتوسط", "Below the mean"), String(below), t("من 27", "of 27"), pct(below / 27 * 100, 1)],
                  [t("أكبر محافظة", "Largest"), biggest.n, pct(biggest.a / a.reduce(function (s, v) { return s + v; }, 0) * 100, 1) + t(" من المساحة", " of the area"), ""]]),
      f: "mean = Σ area ÷ 27 = " + fmt(a.reduce(function (s, v) { return s + v; }, 0)) + " ÷ 27 = " + fmt(mean) + " km²\nmedian = " + fmt(med) + " km²\nbelow the mean = " + below + " of 27",
      as: t("المساحات محسوبة من الشكل لأن حقل المساحة المنشور صفر لكل المحافظات. محافظة الأقصر مرسومة 12 كم²، وده بيأثر في الوسيط.",
            "Areas are computed from shape because the published area field is zero for every governorate. Luxor is drawn at 12 km², which pulls the median."),
      cn: t("متوسط مساحة المحافظة " + fmt(mean) + " كم²، والوسيط " + fmt(med) + " كم²، أي " + fmt(mean / med, 1) + " أضعاف. " + below +
            " محافظة من 27 تحت المتوسط، لأن " + biggest.n + " لوحدها " + pct(biggest.a / a.reduce(function (s, v) { return s + v; }, 0) * 100, 1) + " من مساحة المحافظات.",
            "The mean governorate area is " + fmt(mean) + " km² and the median " + fmt(med) + " km², " + fmt(mean / med, 1) + " times larger. " + below +
            " of 27 governorates sit below the mean, because " + biggest.n + " alone holds " + pct(biggest.a / a.reduce(function (s, v) { return s + v; }, 0) * 100, 1) + " of the governorates' area.")
    };
  }});
