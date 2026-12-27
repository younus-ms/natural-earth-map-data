/* ============================================================================
   Section 5 — Regional comparison (43–48)
   ========================================================================== */
sec("region", "المقارنة الإقليمية", "Regional comparison");

ana({ sec: "region", lays: [L10],
  t: ["مصر في ست مؤشرات: صورة واحدة", "Egypt on six measures: one picture"],
  s: ["ترتيب مصر بين الست في المساحة والسكان والكثافة والناتج والمطارات والمدن.", "Egypt's rank among the six on area, population, density, GDP, airports and cities."],
  ex: { what: ["بيحسب ترتيب مصر في كل مؤشر من مجموعة، ويعرض الجدول كامل عشان يبان فين مصر عالية وفين واطية.",
               "It computes Egypt's rank on each of a set of measures and shows the whole table, so it is clear where Egypt is high and where low."],
        ana: ["زي كشف درجات في ست مواد: مجموع الدرجات مش مهم، المهم فين القوة وفين الضعف.",
              "Like a report card in six subjects: the total matters less than where the strength and the weakness are."],
        why: ["عشان ماتحكمش على مصر من مؤشر واحد. مصر كبيرة سكاناً ومتوسطة مساحة، وترتيبها بيتغير حسب السؤال."] },
  run: function () {
    var defs = [
      { id: "area", ar: "المساحة", en: "Area", f: function (c) { return c.a10; }, dec: 0 },
      { id: "pop", ar: "السكان", en: "Population", f: function (c) { return c.pop; }, dec: 0 },
      { id: "dens", ar: "الكثافة", en: "Density", f: function (c) { return dens(c); }, dec: 1 },
      { id: "gdp", ar: "الناتج المحلي", en: "GDP", f: function (c) { return c.gdp; }, dec: 0 },
      { id: "airports", ar: "المطارات", en: "Airports", f: function (c) { return AP.by[c.iso] || 0; }, dec: 0 },
      { id: "places", ar: "المدن", en: "Places", f: function (c) { return placesOf(c.iso).n; }, dec: 0 }
    ];
    var rows = defs.map(function (d) {
      var list = FOCUS.map(function (iso) { return { iso: iso, v: d.f(C[iso]) }; }).sort(function (a, b) { return b.v - a.v; });
      var me = list.filter(function (x) { return x.iso === "EGY"; })[0];
      return [t(d.ar, d.en), fmt(me.v, d.dec), String(list.indexOf(me) + 1), cname(list[0].iso), fmt(list[0].v, d.dec)];
    });
    var ranks = rows.map(function (r) { return Number(r[2]); });
    var mean = ranks.reduce(function (a, b) { return a + b; }, 0) / ranks.length;
    return {
      html: tbl([t("المؤشر", "Measure"), t("قيمة مصر", "Egypt's value"), t("الترتيب", "Rank"), t("الأول", "Leader"), t("قيمته", "Its value")], rows) +
        figs([[t("متوسط ترتيب مصر", "Egypt's mean rank"), fmt(mean, 2), t("من 6", "of 6"), ""],
              [t("أفضل ترتيب", "Best rank"), String(Math.min.apply(null, ranks)), "", rows[ranks.indexOf(Math.min.apply(null, ranks))][0]],
              [t("أسوأ ترتيب", "Worst rank"), String(Math.max.apply(null, ranks)), "", rows[ranks.indexOf(Math.max.apply(null, ranks))][0]],
              [t("عدد المؤشرات", "Measures"), String(defs.length), "", ""]]),
      f: "rank per measure, then mean = Σ rank ÷ n = " + ranks.join(" + ") + " ÷ " + ranks.length + " = " + mean.toFixed(2),
      as: t("المؤشرات مش مستقلة عن بعض: المساحة والكثافة مرتبطين رياضياً (الكثافة = السكان ÷ المساحة)، فمتوسط الترتيب مش مؤشر مركب صالح.",
            "The measures are not independent: area and density are mathematically linked (density = population ÷ area), so the mean rank is not a valid composite index."),
      cn: t("مصر أفضل ترتيبها في " + rows[ranks.indexOf(Math.min.apply(null, ranks))][0] + " وأسوأ ترتيبها في " +
            rows[ranks.indexOf(Math.max.apply(null, ranks))][0] + "، ومتوسط ترتيبها " + fmt(mean, 2) + " من 6. الرقم ده بيلخص الصورة لكنه مش مقياس أداء.",
            "Egypt's best rank is on " + rows[ranks.indexOf(Math.min.apply(null, ranks))][0] + " and its worst on " +
            rows[ranks.indexOf(Math.max.apply(null, ranks))][0] + ", averaging " + fmt(mean, 2) + " of 6. The figure summarises the picture but is not a performance index.")
    };
  }});

ana({ sec: "region", lays: [L10],
  t: ["مصر وجيرانها: المساحة والسكان", "Egypt and its neighbours: area and population"],
  s: ["أربع دول ومنطقة واحدة بيلامسوا حدود مصر.", "Four states and one territory touch Egypt's border."],
  ex: { what: ["بيعرض المساحة والسكان والكثافة لكل كائن بيلامس حدود مصر، مع مصر نفسها للمقارنة.",
               "It shows area, population and density for every feature touching Egypt's border, with Egypt alongside for comparison."],
        ana: ["زي ما تبص على الشقق اللي جنبك في نفس الدور: الحجم بيفرق، والقرب مش معناه التشابه.",
              "Like looking at the flats beside yours on the same floor: sizes differ, and proximity does not mean similarity."],
        why: ["عشان تعرف إن السودان أكبر من مصر في المساحة، وإن ليبيا أكبر كمان، فمصر أصغر جيرانها مساحة بعد إسرائيل وفلسطين."] },
  run: function () {
    var list = NB.map(function (n) { return C[n.iso]; }).filter(Boolean);
    var all = [C.EGY].concat(list);
    return {
      html: tbl([t("الكائن", "Feature"), t("المساحة (كم²)", "Area (km²)"), t("السكان", "Population"), t("السنة", "Year"), t("الكثافة", "Density")],
        all.map(function (c) {
          return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" + (c.iso === "EGY" ? " ★" : "") }, fmt(c.a10), big(c.pop), String(c.py), fmt(dens(c), 1)];
        })) +
        figs([[t("السودان ÷ مصر مساحة", "Sudan ÷ Egypt, area"), C.SDN ? fmt(C.SDN.a10 / C.EGY.a10, 2) + "×" : "—", "", ""],
              [t("ليبيا ÷ مصر مساحة", "Libya ÷ Egypt, area"), C.LBY ? fmt(C.LBY.a10 / C.EGY.a10, 2) + "×" : "—", "", ""],
              [t("إسرائيل ÷ مصر سكاناً", "Israel ÷ Egypt, population"), C.ISR ? fmt(C.ISR.pop / C.EGY.pop, 3) + "×" : "—", "", ""],
              [t("فلسطين مساحة", "Palestine's area"), C.PSX ? fmt(C.PSX.a10) + " km²" : "—", "", ""]]) +
        cap(t("بئر طويل مش دولة: هي منطقة غير محتلة على الحدود المصرية السودانية، ومساحتها " + (C.BRT ? fmt(C.BRT.a10) : "—") + " كم² في الطبقة.",
          "Bir Tawil is not a state: it is an unclaimed territory on the Egypt–Sudan border, with " + (C.BRT ? fmt(C.BRT.a10) : "—") + " km² in the layer.")),
      f: "area and population from ne_10m_admin_0_countries, each with its own POP_YEAR\ndensity = POP_EST ÷ area",
      as: t("الحدود البرية بس هي اللي بتحدد مين في الجدول: السعودية (حد بحري) مش موجودة، رغم إنها أكبر دولة في المنطقة مساحة.",
            "Only land borders decide who is in the table: Saudi Arabia (a maritime border) is absent, although it is the region's largest country by area."),
      cn: t("مصر أصغر من السودان (" + (C.SDN ? fmt(C.SDN.a10) : "—") + " كم²) ومن ليبيا (" + (C.LBY ? fmt(C.LBY.a10) : "—") +
            " كم²)، لكن سكانها أكتر من الاتنين مع بعض بكتير. الجيران بيفرقوا في الحجم مش في القرب.",
            "Egypt is smaller than Sudan (" + (C.SDN ? fmt(C.SDN.a10) : "—") + " km²) and Libya (" + (C.LBY ? fmt(C.LBY.a10) : "—") +
            " km²), yet its population far exceeds both combined. Neighbours differ in size, not in distance.")
    };
  }});

ana({ sec: "region", lays: [L10],
  t: ["موقع مصر في أفريقيا: مساحة وسكان وناتج", "Egypt's place in Africa: area, population, GDP"],
  s: ["الترتيب بين الدول الأفريقية في الطبقة، والنصيب من المجموع.", "Rank among African countries in the layer, and share of the total."],
  ex: { what: ["بيرتب الدول الأفريقية حسب المساحة والسكان والناتج، ويطلع ترتيب مصر ونصيبها في كل واحد.",
               "It ranks African countries by area, population and GDP, and reports Egypt's rank and share on each."],
        ana: ["زي ترتيب في دوري: ممكن تكون أول في حاجة وخامس في حاجة تانية في نفس الوقت.",
              "Like a league table: you can be first in one thing and fifth in another at the same time."],
        why: ["عشان تعرف إن مصر من أكبر الاقتصادات في أفريقيا، لكن مساحتها متوسطة، وسكانها من الأعلى."] },
  run: function () {
    var af = C10.filter(function (c) { return c.cont === "Africa"; });
    function rk(f) {
      var l = af.slice().sort(function (a, b) { return f(b) - f(a); });
      var i = l.findIndex(function (c) { return c.iso === "EGY"; });
      return { rank: i + 1, n: l.length, top: l[0], share: (f(C.EGY) / sum(function (c) { return f(c); }, af)) * 100 };
    }
    var a = rk(function (c) { return c.a10; }), p = rk(function (c) { return c.pop; }), g = rk(function (c) { return c.gdp; });
    return {
      html: tbl([t("المؤشر", "Measure"), t("ترتيب مصر", "Egypt's rank"), t("من", "of"), t("نصيبها", "Share"), t("الأول في أفريقيا", "African leader")],
        [[t("المساحة", "Area"), String(a.rank), String(a.n), pct(a.share, 2), cname(a.top.iso)],
         [t("السكان", "Population"), String(p.rank), String(p.n), pct(p.share, 2), cname(p.top.iso)],
         [t("الناتج المحلي", "GDP"), String(g.rank), String(g.n), pct(g.share, 2), cname(g.top.iso)]]) +
        figs([[t("ترتيب المساحة", "Area rank"), String(a.rank), "", ""],
              [t("ترتيب السكان", "Population rank"), String(p.rank), "", ""],
              [t("ترتيب الناتج", "GDP rank"), String(g.rank), "", ""],
              [t("دول أفريقيا", "African countries"), String(af.length), "", ""]]),
      f: "rank within continent = 'Africa'\narea " + fmt(C.EGY.a10) + " → rank " + a.rank + " of " + a.n + "\npopulation " + fmt(C.EGY.pop) + " → rank " + p.rank + " of " + p.n + "\ngdp " + fmt(C.EGY.gdp) + " → rank " + g.rank + " of " + g.n,
      as: t("مجموعة أفريقيا هي اللي قارتها في الطبقة أفريقيا، وبتشمل دول جزرية صغيرة. الناتج بالدولار الجاري لسنة منشورة، ومش معدّل بتعادل القوة الشرائية.",
            "The African group is what the layer labels Africa and includes small island states. GDP is in current dollars for the published year and is not adjusted for purchasing power."),
      cn: t("مصر " + String(a.rank) + " أفريقياً في المساحة و" + String(p.rank) + " في السكان و" + String(g.rank) + " في الناتج، من " + String(a.n) +
            " دولة. ترتيب الناتج أعلى من ترتيب المساحة، وده بيقول إن الاقتصاد المصري كبير بالنسبة لحجم الأرض.",
            "Egypt ranks " + String(a.rank) + " in Africa by area, " + String(p.rank) + " by population and " + String(g.rank) + " by GDP, out of " + String(a.n) +
            " countries. Its GDP rank is better than its area rank, meaning the economy is large for the land.")
    };
  }});

ana({ sec: "region", lays: [LA, L10],
  t: ["مين أكتر مطارات في الست نسبةً لمساحتها", "Who has the most airports per unit area"],
  s: ["مطار لكل 1000 كم²، والترتيب الكامل.", "Airports per 1,000 km², with the full ranking."],
  ex: { what: ["بيقسم عدد المطارات على المساحة لكل دولة من الست، ويطلع الترتيب.",
               "It divides each of the six countries' airport count by its area and ranks them."],
        ana: ["زي ما تقيس عدد محطات البنزين لكل كيلومتر في محافظة صغيرة ومحافظة صحراوية.",
              "Like petrol stations per kilometre in a small province and a desert one."],
        why: ["عشان تشوف إن الدولة الصغيرة بتطلع دايماً أعلى في المؤشرات «لكل مساحة»، وده أثر حسابي مش حقيقة عن النقل."] },
  run: function () {
    var rows = FOCUS.map(function (iso) { return { iso: iso, n: AP.by[iso] || 0, a: C[iso].a10, per: (AP.by[iso] || 0) / (C[iso].a10 / 1000) }; })
      .sort(function (x, y) { return y.per - x.per; });
    return {
      html: tbl([t("الدولة", "Country"), t("مطارات", "Airports"), t("المساحة (كم²)", "Area (km²)"), t("لكل 1000 كم²", "Per 1,000 km²")],
        rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, String(r.n), fmt(r.a), fmt(r.per, 4)]; })) +
        figs([[t("الأولى", "First"), cname(rows[0].iso), fmt(rows[0].per, 4), ""],
              [t("الأخيرة", "Last"), cname(rows[rows.length - 1].iso), fmt(rows[rows.length - 1].per, 4), ""],
              [t("مصر", "Egypt"), fmt(rows.filter(function (r) { return r.iso === "EGY"; })[0].per, 4), "", t("المرتبة " + (rows.findIndex(function (r) { return r.iso === "EGY"; }) + 1), "rank " + (rows.findIndex(function (r) { return r.iso === "EGY"; }) + 1))],
              [t("نسبة الأول للأخير", "First ÷ last"), fmt(rows[0].per / rows[rows.length - 1].per, 1) + "×", "", ""]]),
      f: "per 1,000 km² = airports ÷ (area ÷ 1,000)\nJordan = " + (AP.by.JOR || 0) + " ÷ " + (C.JOR.a10 / 1000).toFixed(0) + " = " + ((AP.by.JOR || 0) / (C.JOR.a10 / 1000)).toFixed(4),
      as: t("العدد المطلق صغير جداً (2–9 مطارات)، فمطار واحد بيغيّر الترتيب. الرقم بيوصف الطبقة ومش بيقيس جودة النقل الجوي.",
            "The absolute counts are tiny (2–9 airports), so one airport reorders the table. The figure describes the layer and does not measure aviation quality."),
      cn: t("الأردن أعلى الدول الست في المطارات لكل مساحة لأن مساحتها صغيرة، ومصر " + t("في المرتبة ", "rank ") +
            String(rows.findIndex(function (r) { return r.iso === "EGY"; }) + 1) + ". الترتيب ده أثر قسمة مش حقيقة عن النقل.",
            "Jordan leads the six on airports per area because its area is small, and Egypt ranks " +
            String(rows.findIndex(function (r) { return r.iso === "EGY"; }) + 1) + ". The ranking is a division effect, not a fact about transport.")
    };
  }});

ana({ sec: "region", lays: [L10],
  t: ["مصر في المئين العالمي: خمس مؤشرات", "Egypt's world percentile on five measures"],
  s: ["موقع مصر في توزيع كل مؤشر، مش ترتيبها بس.", "Where Egypt sits in each measure's distribution, not just its rank."],
  ex: { what: ["بيحسب نسبة الدول اللي أقل من مصر في كل مؤشر، ويطلع رقم بين 0 و100 لكل واحد.",
               "It computes the share of countries below Egypt on each measure, giving a number between 0 and 100 for each."],
        ana: ["زي ما تعرف إنك أطول من 70% من الفصل، بدل ما تقول إنك الخامس والعشرين من 35.",
              "Like knowing you are taller than 70% of the class rather than that you are 25th of 35."],
        why: ["عشان الترتيب لوحده مش بيقول قربك من القمة ولا من القاع، والمئين بيقول."] },
  run: function () {
    var defs = [
      { ar: "المساحة", en: "Area", f: function (c) { return c.a10; } },
      { ar: "السكان", en: "Population", f: function (c) { return c.pop; } },
      { ar: "الكثافة", en: "Density", f: function (c) { return dens(c); } },
      { ar: "الناتج المحلي", en: "GDP", f: function (c) { return c.gdp; } },
      { ar: "الناتج للفرد", en: "GDP per person", f: function (c) { return gdppc(c); } }
    ];
    var rows = defs.map(function (d) {
      var vals = C10.map(function (c) { return d.f(c); }).filter(function (v) { return v && isFinite(v); });
      var mine = d.f(C.EGY);
      var below = vals.filter(function (v) { return v < mine; }).length;
      return [t(d.ar, d.en), fmt(mine, 0), String(below), String(vals.length), pct((below / vals.length) * 100, 1)];
    });
    return {
      html: tbl([t("المؤشر", "Measure"), t("قيمة مصر", "Egypt"), t("دول أقل منها", "Countries below"), t("الإجمالي", "Total"), t("المئين", "Percentile")], rows) +
        cap(t("المئين بيقول موقع مصر في التوزيع، وبيتعامل مع كل المؤشرات على نفس المقياس (0–100)، فمقارنة المؤشرات ببعض بقت ممكنة — مع إنها مؤشرات مختلفة الوحدات.",
          "The percentile says where Egypt sits in the distribution and puts every measure on one scale (0–100), making the measures comparable even though their units differ.")),
      f: "percentile = count(values < Egypt) ÷ count(values) × 100",
      as: t("المئين بيتأثر بالدول الصغيرة جداً في التوزيع: 30 دولة صغيرة بتقدر ترفع مئين مصر في المساحة من غير ما تغيّر حجمها الحقيقي.",
            "The percentile is sensitive to the many very small countries in the distribution: 30 tiny states can lift Egypt's area percentile without changing its real size."),
      cn: t("مصر في المئين " + rows[2][4] + " في الكثافة و" + rows[0][4] + " في المساحة و" + rows[4][4] + " في الناتج للفرد. الأرقام دي بتقول إن مصر كثيفة جداً ومتوسطة المساحة ومنخفضة في نصيب الفرد.",
            "Egypt sits at the " + rows[2][4] + " percentile on density, " + rows[0][4] + " on area and " + rows[4][4] + " on GDP per person: very dense, mid-sized in area, low in income per person.")
    };
  }});

ana({ sec: "region", lays: [L10, LP, LA],
  t: ["ثلاث طبقات، ثلاث روايات عن مصر", "Three layers, three accounts of Egypt"],
  s: ["المساحة والسكان والمدن والمطارات والمواني في جدول واحد.", "Area, population, cities, airports and ports in one table."],
  ex: { what: ["بيجمع أرقام مصر من خمس طبقات مختلفة في جدول واحد، ويقارن بينها عشان يبان التناقض في التغطية.",
               "It gathers Egypt's figures from five different layers into one table and compares them, so gaps in coverage become visible."],
        ana: ["زي ما تسأل خمس أشخاص عن نفس الحي: كل واحد يعرف حاجة، ومحدش يعرف كل حاجة.",
              "Like asking five people about the same neighbourhood: each knows something, none knows everything."],
        why: ["عشان تعرف إن الطبقات مش متساوية التغطية: 42 مدينة مقابل 8 مطارات مقابل 3 مواني. لو بنيت على واحدة منهم بس، صورتك ناقصة."] },
  run: function () {
    return {
      html: tbl([t("الطبقة", "Layer"), t("الرقم لمصر", "Egypt's figure"), t("إصدار الطبقة", "Layer version"), t("ملاحظة", "Note")],
        [[t("حدود الدول", "Countries"), fmt(C.EGY.a10) + " km²", "v" + layerOf(L10).ver, t("مساحة محسوبة من الشكل", "area computed from shape")],
         [t("المدن", "Places"), String(PL.by.EGY.n), "v" + layerOf(LP).ver, t("42 مدينة مختارة", "42 selected places")],
         [t("المطارات", "Airports"), String(AP.by.EGY), "v" + layerOf(LA).ver, t("منها 2 رئيسي", "2 of them major")],
         [t("المواني", "Ports"), String(PT.by.EGY), "v" + layerOf(LPo).ver, t("نقطة الإسكندرية برّه الحدود", "Alexandria point outside")],
         [t("المحافظات", "Provinces"), String(A1.by.EGY), "v" + layerOf(L1).ver, t("مساحات محسوبة، واحدة غلط", "computed areas, one wrong")],
         [t("الطرق", "Roads"), fmt(RD.geo.EGY.km) + " km", "v" + layerOf(LRo).ver, t("محسوبة بالهندسة", "computed by geometry")],
         [t("البحيرات", "Lakes"), String(LK.egy.length), "v" + layerOf(LL).ver, t("ناصر بتعدي الحدود", "Nasser crosses the border")],
         [t("الأنهار", "Rivers"), fmt(RV.nile_egy_km) + " km", "v" + layerOf(LR).ver, t("النيل", "the Nile")]]) +
        figs([[t("مدن لكل مطار", "Places per airport"), fmt(PL.by.EGY.n / AP.by.EGY, 1), "", ""],
              [t("مدن لكل ميناء", "Places per port"), fmt(PL.by.EGY.n / PT.by.EGY, 1), "", ""],
              [t("أقدم طبقة", "Oldest layer"), "v4.1.0", "", t("المناطق الحضرية", "urban areas")],
              [t("أحدث طبقة", "Newest layer"), "v5.1.2", "", t("المدن", "populated places")]]),
      f: "each figure from its own layer, no mixing\nplaces/airports = " + PL.by.EGY.n + " ÷ " + AP.by.EGY + " = " + (PL.by.EGY.n / AP.by.EGY).toFixed(1),
      as: t("الأرقام مش متقارنة في الوحدات، لكنها بتقارن في التغطية: طبقة المدن فيها 42 نقطة، وطبقة المواني فيها 3 نقاط، والاتنين لنفس البلد.",
            "The figures are not comparable in units, but they are comparable in coverage: the places layer has 42 points for Egypt and the ports layer has 3, for the same country."),
      cn: t("لكل مطار مصري في الطبقة " + fmt(PL.by.EGY.n / AP.by.EGY, 1) + " مدينة مرسومة، ولكل ميناء " + fmt(PL.by.EGY.n / PT.by.EGY, 1) +
            ". الفرق ده مش حقيقة عن مصر: هو فرق في كثافة رسم كل طبقة.",
            "Each Egyptian airport in the layer is matched by " + fmt(PL.by.EGY.n / AP.by.EGY, 1) + " mapped places and each port by " + fmt(PL.by.EGY.n / PT.by.EGY, 1) +
            ". That gap is not a fact about Egypt: it is a difference in how densely each layer was drawn.")
    };
  }});

ana({ sec: "region", lays: [L10, LP],
  t: ["مصر بالنسبة للست: خريطة الحجم مقابل التفصيل", "Egypt against the six: size against detail"],
  s: ["المساحة مقابل عدد نقاط الحدود لكل دولة.", "Area against boundary point count for each country."],
  ex: { what: ["بيرسم لكل دولة من الست مساحتها مقابل عدد نقاط حدودها، عشان يبان أي دولة تفصيلها أكتر من حجمها.",
               "For each of the six it plots area against boundary point count, showing which country carries more detail than its size implies."],
        ana: ["زي ما تقارن حجم البلد بعدد الصفحات اللي اتكتبت عنه في أطلس: مش دايماً بيتناسبوا.",
              "Like comparing a country's size with the pages an atlas devotes to it: they do not always match."],
        why: ["عشان تعرف إن تفصيل الحدود مش دالة للمساحة: تركيا أصغر من مصر مساحة لكن حدودها أكثر تعقيداً، فبتاخد نقاط أكتر."] },
  run: function () {
    var pts = FOCUS.map(function (iso) {
      var c = C[iso];
      return [c.a10 / 1000, c.v10, cname(iso) + ": " + fmt(c.a10) + " km², " + fmt(c.v10) + " pts", 4, isoColor(iso)];
    });
    var rows = FOCUS.map(function (iso) {
      var c = C[iso];
      return { iso: iso, a: c.a10, v: c.v10, per: c.v10 / (c.a10 / 1000) };
    }).sort(function (x, y) { return y.per - x.per; });
    return {
      html: svgScatter(pts, { aria: t("المساحة مقابل النقاط", "Area against points") }) +
        tbl([t("الدولة", "Country"), t("المساحة (ألف كم²)", "Area (000 km²)"), t("نقاط", "Points"), t("نقطة لكل 1000 كم²", "Points per 1,000 km²")],
          rows.map(function (r) { return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.a / 1000, 0), fmt(r.v), fmt(r.per, 2)]; })),
      f: "density of detail = v10 ÷ (area ÷ 1,000)\n" + rows.map(function (r) { return r.iso + ": " + fmt(r.v) + " ÷ " + fmt(r.a / 1000, 0) + " = " + r.per.toFixed(2); }).join("\n"),
      as: t("عدد النقاط بيتوقف على طول الحدود وتعقيدها، مش على المساحة لوحدها. دولة صغيرة بجزر كتير ممكن تحتاج نقاط أكتر من دولة كبيرة صحراوية.",
            "Point count depends on boundary length and complexity, not on area alone. A small country with many islands can need more points than a large desert one."),
      cn: t("أكتر دولة تفصيلاً نسبةً لمساحتها في الست هي " + cname(rows[0].iso) + " بـ" + fmt(rows[0].per, 2) + " نقطة لكل ألف كم²، وأقلها " +
            cname(rows[rows.length - 1].iso) + " بـ" + fmt(rows[rows.length - 1].per, 2) + ". مصر في الوسط، لأن حدودها أغلبها خطوط مستقيمة في الصحرا.",
            "The most detailed of the six relative to its area is " + cname(rows[0].iso) + " at " + fmt(rows[0].per, 2) + " points per thousand km², the least " +
            cname(rows[rows.length - 1].iso) + " at " + fmt(rows[rows.length - 1].per, 2) + ". Egypt sits in between, because most of its border is straight lines across desert.")
    };
  }});
