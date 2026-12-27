/* ============================================================================
   Section 7 — The world the data describes (52–61)
   ========================================================================== */
sec("world", "العالم اللي البيانات بتوصفه", "The world the data describes");
var W10 = "ne_10m_admin_0_countries", W50 = "ne_50m_admin_0_countries", W110 = "ne_110m_admin_0_countries";

function grpSum(list, key, fn) {
  var m = {};
  list.forEach(function (c) {
    var k = key(c);
    if (!m[k]) m[k] = { n: 0, area: 0, pop: 0, gdp: 0 };
    m[k].n++;
    m[k].area += fn ? fn(c) : 0;
  });
  return m;
}
function totalArea(scale) {
  return C10.reduce(function (s, c) { return s + (c[scale] || 0); }, 0);
}

ana({ sec: "world", lays: [W110, W50, W10],
  t: ["إجمالي اليابسة على المقاييس الثلاثة", "Total land at the three scales"],
  s: ["مجموع مساحة كل كائن في كل ملف، بنفس المعادلة الثلاثة.", "Every feature's area summed in each file, with one formula."],
  ex: { what: ["بيجمع مساحة كل الكائنات في كل طبقة من الثلاثة ويقارن الإجمالي، فبيبان هل التصغير بيشيل مساحة من العالم ولا بيغيّرها.",
               "It sums every feature's area in each of the three layers and compares the totals, which shows whether generalisation removes land from the world or just reshapes it."],
        ana: ["زي ما تجمع مساحات كل قطع أرض في مخطط مرسوم بإيد مختلفة: المجموع بيتغير مع دقة الرسم، ومش بالضرورة ينقص.",
              "Like adding up every plot on a site plan drawn by a different hand: the total changes with the drafting precision, and not always downwards."],
        why: ["عشان تعرف إن التصغير مش بيصغّر العالم: بيوزّع الفرق على السواحل والجزر، والمجموع ممكن يطلع أكبر."] },
  run: function () {
    var t10 = totalArea("a10"), t50 = totalArea("a50"), t110 = totalArea("a110");
    var d50 = t50 - t10, d110 = t110 - t10;
    return {
      html: figs([[t("عند 1:10م", "At 1:10m"), fmt(t10), t("كم²", "km²"), ST.c10 + t(" كائن", " features")],
                  [t("عند 1:50م", "At 1:50m"), fmt(t50), t("كم²", "km²"), sgn(d50) + " (" + pct(d50 / t10 * 100, 3) + ")"],
                  [t("عند 1:110م", "At 1:110m"), fmt(t110), t("كم²", "km²"), sgn(d110) + " (" + pct(d110 / t10 * 100, 3) + ")"],
                  [t("الاتجاه", "Direction"), d110 > 0 ? t("يزيد", "grows") : t("ينقص", "shrinks"), "", t("عند 1:110م مقابل 1:10م", "1:110m against 1:10m")]]) +
        tbl([t("المقياس", "Scale"), t("الكائنات", "Features"), t("إجمالي المساحة (كم²)", "Total area (km²)"), t("الفرق عن 1:10م (كم²)", "Gap to 1:10m (km²)"), t("النسبة", "Share")],
          [["1:110m", String(ST.c110), fmt(t110), sgn(d110), pct(d110 / t10 * 100, 3)],
           ["1:50m", String(ST.c50), fmt(t50), sgn(d50), pct(d50 / t10 * 100, 3)],
           ["1:10m", String(ST.c10), fmt(t10), "—", "—"]]) +
        svgBars([{ label: "1:10m", v: t10 / 1e6, color: "#0d6b62" }, { label: "1:50m", v: t50 / 1e6, color: "#1f4e79" }, { label: "1:110m", v: t110 / 1e6, color: "#a9551a" }], { dec: 1, ml: 90, aria: t("إجمالي المساحة لكل مقياس", "Total area by scale") }) +
        cap(t("الوحدات: مليون كم² في الرسم.", "The chart is in million km².")),
      f: "land = Σ area(feature),  area = |Σ (λi+1 − λi)(2 + sin φi + sin φi+1)| × R² / 2,  R = 6371.0088 km\n" +
        "1:10m  = " + fmt(t10) + " km² over " + ST.c10 + " features\n" +
        "1:50m  = " + fmt(t50) + " km² over " + ST.c50 + " features   (" + (d50 / t10 * 100).toFixed(3) + "%)\n" +
        "1:110m = " + fmt(t110) + " km² over " + ST.c110 + " features  (" + (d110 / t10 * 100).toFixed(3) + "%)",
      as: t("الإجمالي هو مجموع الكائنات في الملف، ومش مساحة كوكب الأرض المرجعية: الطبقة بتحسب كل كائن مرة واحدة، والمناطق المتنازع عليها ممكن تكون مرسومة في أكتر من كائن.",
            "The total is the sum of the file's features, not the reference land area of the planet: each feature is counted once, and disputed areas can be drawn in more than one feature."),
      cn: t("إجمالي اليابسة عند 1:10م " + fmt(t10) + " كم²، وعند 1:50م " + fmt(t50) + " كم²، وعند 1:110م " + fmt(t110) +
            " كم². عند 1:110م الإجمالي " + (d110 > 0 ? "أكبر" : "أصغر") + " من 1:10م بـ" + fmt(Math.abs(d110)) + " كم² (" + pct(Math.abs(d110) / t10 * 100, 3) +
            ")، يعني التصغير مش بيصغّر العالم: بيوزّع الفرق على السواحل والجزر الصغيرة.",
            "Total land is " + fmt(t10) + " km² at 1:10m, " + fmt(t50) + " km² at 1:50m and " + fmt(t110) + " km² at 1:110m. At 1:110m the total is " +
            (d110 > 0 ? "larger" : "smaller") + " than at 1:10m by " + fmt(Math.abs(d110)) + " km² (" + pct(Math.abs(d110) / t10 * 100, 3) +
            "), so generalisation does not shrink the world: it spreads the difference over coastlines and small islands.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["توزيع أحجام الدول: قليل كبير وكثير صغير", "The size distribution of countries: a few big, many small"],
  s: ["كل الـ258 كائناً في ست فئات مساحة.", "All 258 features in six area bands."],
  ex: { what: ["بيقسم كل الكائنات لست فئات حسب المساحة المحسوبة، ويعد كل فئة ونصيبها من إجمالي اليابسة.",
               "It splits every feature into six area bands by computed area, and counts each band and its share of total land."],
        ana: ["زي ما توزّع أراضي قرية على العائلات: أغلب العائلات عندها حوش صغير، وأرض القرية كلها في إيد كام عيلة.",
              "Like how a village's land is held: most households have a small plot, and most of the village's land sits with a few."],
        why: ["عشان أي متوسط بيتحسب على «الدول» بيتأثر بقليل من الدول الكبيرة، والوسيط بيوصف الدولة العادية."] },
  run: function () {
    var bands = [[0, 1e3], [1e3, 1e4], [1e4, 1e5], [1e5, 1e6], [1e6, 1e7], [1e7, 1e9]];
    var tot = totalArea("a10");
    var rows = bands.map(function (b) {
      var list = C10.filter(function (c) { return c.a10 >= b[0] && c.a10 < b[1]; });
      var a = list.reduce(function (s, c) { return s + c.a10; }, 0);
      return { b: b, n: list.length, a: a, sh: a / tot * 100, pop: list.reduce(function (s, c) { return s + c.pop; }, 0) };
    });
    var small = rows[0].n + rows[1].n + rows[2].n, smallA = rows[0].a + rows[1].a + rows[2].a;
    return {
      html: tbl([t("الفئة (كم²)", "Band (km²)"), t("عدد الكائنات", "Features"), t("مساحتها (كم²)", "Their area (km²)"), t("من اليابسة", "Of the land"), t("سكانها", "People")],
          rows.map(function (r) {
            return [fmt(r.b[0]) + " – " + fmt(r.b[1]), String(r.n), fmt(r.a), pct(r.sh, 2), fmt(r.pop)];
          })) +
        svgBars(rows.map(function (r, i) { return { label: fmt(r.b[0]) + "–" + fmt(r.b[1]), v: r.n, color: COLORS[i % COLORS.length] }; }), { ml: 170, aria: t("عدد الكائنات في كل فئة", "Features per band") }) +
        figs([[t("كائنات أصغر من 100 ألف كم²", "Features under 100,000 km²"), String(small), t("من 258", "of 258"), pct(small / C10.length * 100, 1) + " " + t("من الكائنات", "of features")],
              [t("نصيبها من اليابسة", "Their share of land"), pct(smallA / tot * 100, 2), "", fmt(smallA) + " km²"],
              [t("كائنات أكبر من 10 مليون كم²", "Features over 10 million km²"), String(rows[5].n), "", rows[5].n ? C10.filter(function (c) { return c.a10 >= 1e7; }).map(function (c) { return cname(c.iso); }).join(" · ") : ""]]),
      f: "bands: [0,1e3) [1e3,1e4) [1e4,1e5) [1e5,1e6) [1e6,1e7) [1e7,1e9)\n" +
        "features under 100,000 km² = " + small + " of " + C10.length + " (" + (small / C10.length * 100).toFixed(1) + "%)\n" +
        "their land = " + fmt(smallA) + " km² = " + (smallA / tot * 100).toFixed(2) + "% of " + fmt(tot) + " km²",
      as: t("الفئات مبنية على المساحة المحسوبة من 1:10م، مش على مساحة رسمية منشورة. الكائنات اللي مساحتها صفر بتقع في أول فئة.",
            "The bands use the area computed from 1:10m, not an official published area. Features with zero area fall in the first band."),
      cn: t(small + " كائناً من " + C10.length + " مساحتهم أقل من 100 ألف كم²، وكلهم مع بعض " + pct(smallA / tot * 100, 2) +
            " من اليابسة. أغلب «الدول» في الطبقة صغيرة، وأغلب الأرض في إيد قليل منها، فأي متوسط بيتحسب على الكائنات بيتحرك ناحية الكبار.",
            small + " of the " + C10.length + " features are under 100,000 km² and together hold " + pct(smallA / tot * 100, 2) +
            " of the land. Most 'countries' in the layer are small and most land sits with a few, so any mean taken over features is pulled towards the big ones.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["تركيز الأرض: أكبر عشر دول", "Concentration of land: the ten largest"],
  s: ["حصة أكبر عشر كائنات من إجمالي اليابسة، ومتوسط الباقي.", "The ten largest features' share of total land, and the average of the rest."],
  ex: { what: ["بيرتب الكائنات بالمساحة ويطلع حصة أكبر عشرة، ويقارن متوسط الواحد فيهم بمتوسط الواحد في الباقي.",
               "It ranks features by area, takes the top ten's share, and compares the average of those ten with the average of the rest."],
        ana: ["زي ما تقول عشرة لاعبين سجلوا أكتر من نص أهداف الفريق: التركيز بيوصف التوزيع أكتر من المتوسط.",
              "Like saying ten players scored more than half the team's goals: the concentration describes the distribution better than the average."],
        why: ["عشان تعرف إن الأرض مش موزعة بالتساوي، وإن «متوسط مساحة الدولة» رقم مش موجود في الواقع."] },
  run: function () {
    var sorted = C10.slice().sort(function (a, b) { return b.a10 - a.a10; });
    var tot = totalArea("a10");
    var top = sorted.slice(0, 10);
    var topA = top.reduce(function (s, c) { return s + c.a10; }, 0);
    var restA = tot - topA, restN = C10.length - 10;
    var ratio = (topA / 10) / (restA / restN);
    return {
      html: tbl([t("الدولة", "Country"), t("المساحة (كم²)", "Area (km²)"), t("من اليابسة", "Of the land")],
          top.map(function (c) { return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" }, fmt(c.a10), pct(c.a10 / tot * 100, 2)]; })) +
        figs([[t("حصة أكبر عشرة", "Top ten share"), pct(topA / tot * 100, 2), "", fmt(topA) + " km²"],
              [t("حصة الباقي", "The rest"), pct(restA / tot * 100, 2), "", restN + t(" كائناً", " features")],
              [t("متوسط الواحد في العشرة", "Average of the ten"), fmt(topA / 10), t("كم²", "km²"), ""],
              [t("متوسط الواحد في الباقي", "Average of the rest"), fmt(restA / restN), t("كم²", "km²"), ""],
              [t("النسبة بين المتوسطين", "Ratio of the averages"), fmt(ratio, 1) + "×", "", ""]]),
      f: "top10 = " + fmt(topA) + " km² of " + fmt(tot) + " km² = " + (topA / tot * 100).toFixed(2) + "%\n" +
        "rest = " + fmt(restA) + " km² over " + restN + " features = " + fmt(restA / restN) + " km² each\n" +
        "ratio = (" + fmt(topA / 10) + ") ÷ (" + fmt(restA / restN) + ") = " + ratio.toFixed(1),
      as: t("«الدولة» هنا كائن في الطبقة، وممكن تكون منطقة تابعة أو متنازع عليها، مش دولة بالمعنى السياسي.",
            "'Country' here means a feature in the layer, which can be a dependency or a disputed area, not a state in the political sense."),
      cn: t("عشرة كائنات من " + C10.length + " بتحمل " + pct(topA / tot * 100, 1) + " من اليابسة، ومتوسط الواحد فيهم " + fmt(ratio, 1) +
            " مرة متوسط الواحد في الباقي. أرض العالم مركزة في قليل من الكائنات، والباقي كله فتات صغير.",
            "Ten of the " + C10.length + " features hold " + pct(topA / tot * 100, 1) + " of the land, and each of them averages " + fmt(ratio, 1) +
            " times one of the rest. The world's land is concentrated in a few features; the rest is small change.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["المتوسط مقابل الوسيط: رقم مش موجود", "Mean against median: a number nobody has"],
  s: ["متوسط مساحة الكائنات، ووسيطها، وكم كائن تحت المتوسط.", "The mean feature area, the median, and how many sit below the mean."],
  ex: { what: ["بيحسب متوسط المساحة ووسيطها، ويعد الكائنات اللي تحت المتوسط، ويطلع نسبة المتوسط للوسيط.",
               "It computes the mean and the median area, counts the features below the mean, and reports the mean-to-median ratio."],
        ana: ["زي ما تقول متوسط دخل الحي 30 ألف والوسيط 8 آلاف: المتوسط بيوصف الحي اللي فيه فيلا واحدة، والوسيط بيوصف الجيران.",
              "Like a neighbourhood where mean income is 30,000 and the median is 8,000: the mean describes the one villa, the median describes the neighbours."],
        why: ["عشان لو حسبت «متوسط مساحة الدولة» وتوقعت إن نص الدول أكبر من كده، هتغلط في أكتر من نصهم."] },
  run: function () {
    var areas = C10.map(function (c) { return c.a10; }).filter(function (v) { return v > 0; });
    var mean = areas.reduce(function (s, v) { return s + v; }, 0) / areas.length;
    var med = median(areas);
    var below = areas.filter(function (v) { return v < mean; }).length;
    return {
      html: figs([[t("عدد الكائنات بمساحة", "Features with area"), String(areas.length), "", ""],
                  [t("المتوسط", "Mean"), fmt(mean), t("كم²", "km²"), ""],
                  [t("الوسيط", "Median"), fmt(med), t("كم²", "km²"), ""],
                  [t("المتوسط ÷ الوسيط", "Mean ÷ median"), fmt(mean / med, 1) + "×", "", ""],
                  [t("كائنات تحت المتوسط", "Features below the mean"), String(below), t("من " + areas.length, "of " + areas.length), pct(below / areas.length * 100, 1)]]) +
        svgScatter(areas.map(function (v, i) { return [i + 1, Math.min(2e6, v), fmt(v) + " km²", 3, v < mean ? "#0d6b62" : "#8c2f39"]; }), { aria: t("كل الكائنات مرتبة بالمساحة", "Every feature, ordered by area") }) +
        cap(t("كل نقطة كائن، مرتبة من الأكبر للأصغر. المحور الرأسي مقطوع عند 2 مليون كم² عشان الفروق الصغيرة تبان. الأخضر تحت المتوسط والأحمر فوقه.",
          "Each dot is one feature, ordered largest to smallest. The vertical axis is capped at 2 million km² so the small values stay visible. Green is below the mean, red above it.")),
      f: "mean = Σ area ÷ n = " + fmt(areas.reduce(function (s, v) { return s + v; }, 0)) + " ÷ " + areas.length + " = " + fmt(mean) + " km²\n" +
        "median = middle value of the sorted list = " + fmt(med) + " km²\nmean ÷ median = " + (mean / med).toFixed(1),
      as: t("المتوسط والوسيط محسوبين على الكائنات اللي مساحتها أكبر من صفر بس، لأن الكائنات اللي مساحتها صفر مش دول بمساحة صفر في الواقع.",
            "Mean and median are computed over features with an area above zero only, because a zero-area feature is not a country with no land."),
      cn: t("متوسط مساحة الكائن " + fmt(mean) + " كم²، والوسيط " + fmt(med) + " كم²، أي " + fmt(mean / med, 1) + " أضعاف. " + below +
            " كائناً من " + areas.length + " تحت المتوسط. الوسيط هو اللي بيوصف الكائن العادي، والمتوسط بيتحرك مع روسيا.",
            "The mean feature area is " + fmt(mean) + " km² and the median is " + fmt(med) + " km², " + fmt(mean / med, 1) + " times larger. " + below +
            " of " + areas.length + " features sit below the mean. The median describes the typical feature; the mean moves with Russia.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["القارات: العدد والمساحة والسكان", "Continents: count, area and people"],
  s: ["ثماني قيم للمجال القاري في الطبقة، مع مساحتها المحسوبة.", "The layer's eight continent values, with computed area."],
  ex: { what: ["بيجمع الكائنات حسب قيمة القارة في الطبقة، ويحسب لكل قارة عددها ومساحتها وسكانها وكثافتها.",
               "It groups features by the layer's continent value and computes each group's count, area, people and density."],
        ana: ["زي ما تعمل جدول لكل حي في المدينة: عدد البيوت، مساحة الحي، وعدد السكان، وتحسب الكثافة من الاتنين.",
              "Like a table of a city's districts: houses, area, people, and density computed from the last two."],
        why: ["عشان تعرف إن أفريقيا فيها 55 كائناً بس 20% من اليابسة، وإن «القارة» في الطبقة قيمة واحدة لكل كائن."] },
  run: function () {
    var m = {};
    C10.forEach(function (c) {
      if (!m[c.cont]) m[c.cont] = { n: 0, a: 0, pop: 0, gdp: 0 };
      m[c.cont].n++; m[c.cont].a += c.a10; m[c.cont].pop += c.pop; m[c.cont].gdp += c.gdp;
    });
    var tot = totalArea("a10"), totPop = C10.reduce(function (s, c) { return s + c.pop; }, 0);
    var keys = Object.keys(m).sort(function (x, y) { return m[y].a - m[x].a; });
    return {
      html: tbl([t("القارة", "Continent"), t("كائنات", "Features"), t("المساحة (كم²)", "Area (km²)"), t("من اليابسة", "Of land"), t("السكان", "People"), t("من السكان", "Of people"), t("الكثافة", "Density")],
          keys.map(function (k) {
            return [{ html: "<b>" + esc(k) + "</b>" }, String(m[k].n), fmt(m[k].a), pct(m[k].a / tot * 100, 1), fmt(m[k].pop), pct(m[k].pop / totPop * 100, 1), fmt(m[k].pop / m[k].a, 1)];
          })) +
        figs([[t("أكبر قارة في المساحة", "Largest by area"), keys[0], "", pct(m[keys[0]].a / tot * 100, 1) + " " + t("من اليابسة", "of land")],
              [t("أكبر قارة في السكان", "Largest by people"), keys.slice().sort(function (x, y) { return m[y].pop - m[x].pop; })[0], "", ""],
              [t("أكثف قارة", "Densest"), keys.slice().sort(function (x, y) { return m[y].pop / m[y].a - m[x].pop / m[x].a; })[0], "", ""],
              [t("أقل قارة كثافة", "Least dense"), keys.slice().sort(function (x, y) { return m[x].pop / m[x].a - m[y].pop / m[y].a; })[0], "", ""]]),
      f: "for each continent value: n = count, area = Σ a10, people = Σ POP_EST\nAsia = " + m.Asia.n + " features, " + fmt(m.Asia.a) + " km², " + fmt(m.Asia.pop) + " people\nAfrica = " + m.Africa.n + " features, " + fmt(m.Africa.a) + " km², " + fmt(m.Africa.pop) + " people",
      as: t("التقسيم هو قيمة CONTINENT في الطبقة، وفيها قيم غريبة زي «بحار مفتوحة» و«أنتاركتيكا»، والقيم دي مش دول.",
            "The split uses the layer's CONTINENT value, which includes odd values such as open seas and Antarctica, and those are not countries."),
      cn: t("آسيا أكبر قارة في المساحة والسكان (" + pct(m.Asia.a / tot * 100, 1) + " من اليابسة و" + pct(m.Asia.pop / totPop * 100, 1) +
            " من السكان)، وأفريقيا " + pct(m.Africa.a / tot * 100, 1) + " من اليابسة بـ" + pct(m.Africa.pop / totPop * 100, 1) + " من السكان. الكثافة في الطبقة بتطلع من قسمة السكان على المساحة المحسوبة، مش من رقم منشور.",
            "Asia is the largest continent in both area and people (" + pct(m.Asia.a / tot * 100, 1) + " of land, " + pct(m.Asia.pop / totPop * 100, 1) +
            " of people); Africa has " + pct(m.Africa.a / tot * 100, 1) + " of the land with " + pct(m.Africa.pop / totPop * 100, 1) +
            " of the people. Density here is people divided by computed area, not a published figure.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["آسيا مقابل أفريقيا: أربع نسب", "Asia against Africa: four ratios"],
  s: ["القارتان الأكبر في العدد، بمقارنة مباشرة على المساحة والسكان والناتج.", "The two largest continents by feature count, compared directly on area, people and output."],
  ex: { what: ["بيجمع مساحة وسكان وناتج كل قارة، ويطلع نسبة آسيا لأفريقيا في كل واحدة، والكثافة في الاتنين.",
               "It totals each continent's area, people and output, then reports Asia's ratio to Africa on each, plus both densities."],
        ana: ["زي ما تقارن مصاريف بيتين: نفس عدد الأفراد تقريباً، لكن الدخل والمساحة مختلفين تماماً.",
              "Like comparing two households with similar headcounts but very different income and floor area."],
        why: ["عشان الفرق بين القارتين مش في العدد: في المساحة والسكان والناتج، وكل نسبة ليها معنى مختلف."] },
  run: function () {
    function agg(k) {
      var l = C10.filter(function (c) { return c.cont === k; });
      return { n: l.length, a: l.reduce(function (s, c) { return s + c.a10; }, 0), pop: l.reduce(function (s, c) { return s + c.pop; }, 0), gdp: l.reduce(function (s, c) { return s + c.gdp; }, 0) };
    }
    var A = agg("Asia"), F = agg("Africa");
    return {
      html: tbl([t("المؤشر", "Measure"), t("آسيا", "Asia"), t("أفريقيا", "Africa"), t("آسيا ÷ أفريقيا", "Asia ÷ Africa")],
          [[t("كائنات", "Features"), String(A.n), String(F.n), fmt(A.n / F.n, 2)],
           [t("المساحة (كم²)", "Area (km²)"), fmt(A.a), fmt(F.a), fmt(A.a / F.a, 2)],
           [t("السكان", "People"), fmt(A.pop), fmt(F.pop), fmt(A.pop / F.pop, 2)],
           [t("الناتج (مليون دولار)", "Output (US$ m)"), fmt(A.gdp), fmt(F.gdp), fmt(A.gdp / F.gdp, 2)],
           [t("الكثافة (نسمة/كم²)", "Density (people/km²)"), fmt(A.pop / A.a, 1), fmt(F.pop / F.a, 1), fmt((A.pop / A.a) / (F.pop / F.a), 2)]]) +
        figs([[t("مساحة الكائن الواحد في آسيا", "Area per feature, Asia"), fmt(A.a / A.n), t("كم²", "km²"), ""],
              [t("مساحة الكائن الواحد في أفريقيا", "Area per feature, Africa"), fmt(F.a / F.n), t("كم²", "km²"), ""],
              [t("الناتج للفرد في آسيا", "Output per person, Asia"), fmt(A.gdp * 1e6 / A.pop), t("دولار", "US$"), ""],
              [t("الناتج للفرد في أفريقيا", "Output per person, Africa"), fmt(F.gdp * 1e6 / F.pop), t("دولار", "US$"), ""]]),
      f: "Asia:  area " + fmt(A.a) + " km², people " + fmt(A.pop) + ", output " + fmt(A.gdp) + " m\n" +
        "Africa: area " + fmt(F.a) + " km², people " + fmt(F.pop) + ", output " + fmt(F.gdp) + " m\n" +
        "area ratio = " + (A.a / F.a).toFixed(2) + "   people ratio = " + (A.pop / F.pop).toFixed(2) + "   output ratio = " + (A.gdp / F.gdp).toFixed(2),
      as: t("الناتج والسكان قيم منشورة في الطبقة بسنتها (2019 لغالبية الكائنات)، والمساحة محسوبة من الشكل.",
            "Output and people are the layer's published values with their year (2019 for most features), and area is computed from the shape."),
      cn: t("آسيا أكبر من أفريقيا في المساحة " + fmt(A.a / F.a, 1) + " مرة، وفي السكان " + fmt(A.pop / F.pop, 1) + " مرة، وفي الناتج " +
            fmt(A.gdp / F.gdp, 1) + " مرة. الناتج هو اللي الفرق فيه أكبر، والكثافة في آسيا " + fmt((A.pop / A.a) / (F.pop / F.a), 1) + " أضعاف أفريقيا.",
            "Asia is " + fmt(A.a / F.a, 1) + " times Africa's area, " + fmt(A.pop / F.pop, 1) + " times its people and " + fmt(A.gdp / F.gdp, 1) +
            " times its output. Output is where the gap is widest, and Asia's density is " + fmt((A.pop / A.a) / (F.pop / F.a), 1) + " times Africa's.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["وسيط كثافة الدولة في كل قارة", "The median country density in each continent"],
  s: ["وسيط كثافة الكائنات، مش قسمة مجموع السكان على مجموع المساحة.", "The median of the features' densities, not total people over total area."],
  ex: { what: ["بيحسب كثافة كل كائن، وياخد وسيط الكثافات في كل قارة، ويقارن بالكثافة المجمعة.",
               "It computes each feature's density, takes the median within each continent, and compares it with the aggregate density."],
        ana: ["زي ما تقيس متوسط سرعة العربيات على طريق: وسيط السرعات بيوصف السواق العادي، ومتوسط مجموع المسافات على مجموع الوقت بيوصف الطريق.",
              "Like measuring speed on a road: the median of the cars describes the typical driver, total distance over total time describes the road."],
        why: ["عشان القارة فيها دولة واحدة كبيرة قليلة السكان بتخفض الكثافة المجمعة، والوسيط مش بيتأثر بيها."] },
  run: function () {
    var m = {};
    C10.forEach(function (c) {
      if (!c.a10 || !c.pop) return;
      if (!m[c.cont]) m[c.cont] = { d: [], a: 0, pop: 0, n: 0 };
      m[c.cont].d.push(c.pop / c.a10); m[c.cont].a += c.a10; m[c.cont].pop += c.pop; m[c.cont].n++;
    });
    var keys = Object.keys(m).sort(function (x, y) { return median(m[y].d) - median(m[x].d); });
    return {
      html: tbl([t("القارة", "Continent"), t("كائنات", "Features"), t("وسيط الكثافة", "Median density"), t("الكثافة المجمعة", "Aggregate density"), t("الفرق", "Gap")],
          keys.map(function (k) {
            var med = median(m[k].d), agg = m[k].pop / m[k].a;
            return [{ html: "<b>" + esc(k) + "</b>" }, String(m[k].n), fmt(med, 1), fmt(agg, 1), pct((med / agg - 1) * 100, 1)];
          })) +
        figs([[t("أعلى وسيط", "Highest median"), keys[0], fmt(median(m[keys[0]].d), 1) + " " + t("نسمة/كم²", "people/km²"), ""],
              [t("أقل وسيط", "Lowest median"), keys[keys.length - 1], fmt(median(m[keys[keys.length - 1]].d), 1) + " " + t("نسمة/كم²", "people/km²"), ""],
              [t("وسيط أفريقيا", "Africa's median"), fmt(median(m.Africa.d), 1), t("نسمة/كم²", "people/km²"), ""],
              [t("كثافة مصر", "Egypt's density"), fmt(dens(C.EGY), 1), t("نسمة/كم²", "people/km²"), ""]]),
      f: "density(feature) = POP_EST ÷ area10m\nmedian over each continent's features\nAfrica: median " + median(m.Africa.d).toFixed(1) + ", aggregate " + (m.Africa.pop / m.Africa.a).toFixed(1) + "\nEgypt: " + fmt(C.EGY.pop) + " ÷ " + fmt(C.EGY.a10) + " = " + dens(C.EGY).toFixed(1),
      as: t("الوسيط هنا مش محسوب بالأوزان: كل كائن بوزن واحد، فدولة صغيرة كثيفة بتأثر زي دولة كبيرة.",
            "This median is unweighted: every feature counts once, so a small dense country pulls as much as a large one."),
      cn: t("وسيط كثافة الكائن في أفريقيا " + fmt(median(m.Africa.d), 1) + " نسمة/كم²، وكثافة مصر " + fmt(dens(C.EGY), 1) + " نسمة/كم²، أي " +
            fmt(dens(C.EGY) / median(m.Africa.d), 1) + " أضعاف الوسيط الأفريقي. الكثافة المجمعة لأفريقيا " + fmt(m.Africa.pop / m.Africa.a, 1) +
            " أقل من الوسيط بـ" + pct((median(m.Africa.d) / (m.Africa.pop / m.Africa.a) - 1) * 100, 1) + ".",
            "The median feature density in Africa is " + fmt(median(m.Africa.d), 1) + " people/km² and Egypt's is " + fmt(dens(C.EGY), 1) + ", " +
            fmt(dens(C.EGY) / median(m.Africa.d), 1) + " times the African median. Africa's aggregate density, " + fmt(m.Africa.pop / m.Africa.a, 1) +
            ", is " + pct((median(m.Africa.d) / (m.Africa.pop / m.Africa.a) - 1) * 100, 1) + " below that median.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["أنواع الكيانات: سيادية وتابعة ومتنازع عليها", "Kinds of entity: sovereign, dependent, disputed"],
  s: ["قيمة TYPE في الطبقة، ومساحة وسكان كل نوع.", "The layer's TYPE value, with each kind's area and people."],
  ex: { what: ["بيقسم الكائنات حسب حقل النوع في الطبقة، ويطلع لكل نوع عدده ومساحته وسكانه.",
               "It groups features by the layer's type field and reports each kind's count, area and people."],
        ana: ["زي ما تفرّق في كشف شقة بين مالك وساكن ومستأجر: كلهم في نفس العمارة، وحقوقهم مختلفة.",
              "Like telling an owner, a tenant and a lodger apart in a building register: same building, different rights."],
        why: ["عشان أي عدّ «لدول العالم» بيتغير حسب ما تحسب: 185 كائن سيادي مش 258."] },
  run: function () {
    var m = {};
    C10.forEach(function (c) {
      if (!m[c.typ]) m[c.typ] = { n: 0, a: 0, pop: 0 };
      m[c.typ].n++; m[c.typ].a += c.a10; m[c.typ].pop += c.pop;
    });
    var tot = totalArea("a10"), totPop = C10.reduce(function (s, c) { return s + c.pop; }, 0);
    var keys = Object.keys(m).sort(function (x, y) { return m[y].n - m[x].n; });
    return {
      html: tbl([t("النوع", "Type"), t("كائنات", "Features"), t("من العدد", "Of the count"), t("المساحة (كم²)", "Area (km²)"), t("السكان", "People")],
          keys.map(function (k) {
            return [{ html: "<b>" + esc(k) + "</b>" }, String(m[k].n), pct(m[k].n / C10.length * 100, 1), fmt(m[k].a), fmt(m[k].pop)];
          })) +
        figs([[t("دول سيادية", "Sovereign countries"), String(m["Sovereign country"].n), t("من 258", "of 258"), pct(m["Sovereign country"].n / C10.length * 100, 1)],
              [t("تبعيات", "Dependencies"), String(m["Dependency"].n), "", pct(m["Dependency"].a / tot * 100, 2) + " " + t("من اليابسة", "of land")],
              [t("متنازع عليها", "Disputed"), String(m["Disputed"] ? m["Disputed"].n : 0), "", m["Disputed"] ? fmt(m["Disputed"].a) + " km²" : ""],
              [t("غير محددة", "Indeterminate"), String(m["Indeterminate"] ? m["Indeterminate"].n : 0), "", ""]]),
      f: "group by TYPE: " + keys.map(function (k) { return k + " = " + m[k].n; }).join(", ") + "\n" +
        "sovereign share of features = " + (m["Sovereign country"].n / C10.length * 100).toFixed(1) + "%\n" +
        "sovereign share of land = " + (m["Sovereign country"].a / tot * 100).toFixed(2) + "%",
      as: t("الحقل بيوصف وضع الكائن في الطبقة وقت الإصدار، ومش بيعبّر عن اعتراف سياسي. مصر مسجّلة «دولة سيادية».",
            "The field records the feature's status in the layer at release time; it is not a statement of political recognition. Egypt is recorded as a sovereign country."),
      cn: t("الطبقة فيها " + m["Sovereign country"].n + " دولة سيادية و" + (m["Dependency"] ? m["Dependency"].n : 0) + " تبعية و" +
            (m["Disputed"] ? m["Disputed"].n : 0) + " كائن متنازع عليه. السيادية بتحمل " + pct(m["Sovereign country"].a / tot * 100, 2) +
            " من اليابسة، والباقي تبعيات ومناطق نزاع.",
            "The layer holds " + m["Sovereign country"].n + " sovereign countries, " + (m["Dependency"] ? m["Dependency"].n : 0) + " dependencies and " +
            (m["Disputed"] ? m["Disputed"].n : 0) + " disputed features. Sovereign entities hold " + pct(m["Sovereign country"].a / tot * 100, 2) +
            " of the land; the rest is dependencies and disputed areas.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["تركيز الناتج: عشرة بيملكوا ثلثين", "Concentration of output: ten hold two thirds"],
  s: ["حصة أكبر عشر كائنات من الناتج مقابل حصتها من الأرض.", "The top ten's share of output against their share of land."],
  ex: { what: ["بيرتب الكائنات بالناتج ويطلع حصة أكبر عشرة، ويقارنها بحصتهم من المساحة، ويطلع حصة مصر.",
               "It ranks features by output, takes the top ten's share, compares it with their share of area, and reports Egypt's share."],
        ana: ["زي ما تقارن حصة أكبر عشرة محلات من مبيعات سوق بحصتهم من مساحته: نفس المحلات، نسبة مختلفة.",
              "Like comparing the top ten shops' share of a market's sales with their share of its floor space: same shops, different fraction."],
        why: ["عشان تعرف إن تركيز الناتج أعلى من تركيز الأرض، وإن حصة مصر من الناتج نص حصتها من السكان."] },
  run: function () {
    var totG = C10.reduce(function (s, c) { return s + c.gdp; }, 0);
    var totA = totalArea("a10");
    var sorted = C10.slice().sort(function (a, b) { return b.gdp - a.gdp; });
    var top = sorted.slice(0, 10);
    var topG = top.reduce(function (s, c) { return s + c.gdp; }, 0);
    var topA = top.reduce(function (s, c) { return s + c.a10; }, 0);
    return {
      html: tbl([t("الدولة", "Country"), t("الناتج (مليون دولار)", "Output (US$ m)"), t("من الناتج", "Of output")],
          top.map(function (c) { return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" }, fmt(c.gdp), pct(c.gdp / totG * 100, 2)]; })) +
        figs([[t("حصة أكبر عشرة من الناتج", "Top ten share of output"), pct(topG / totG * 100, 1), "", fmt(topG) + " m US$"],
              [t("حصتهم من الأرض", "Their share of land"), pct(topA / totA * 100, 1), "", fmt(topA) + " km²"],
              [t("الفرق", "Difference"), sgn((topG / totG - topA / totA) * 100) + " " + t("نقطة", "points"), "", ""],
              [t("حصة مصر من الناتج", "Egypt's share of output"), pct(C.EGY.gdp / totG * 100, 2), "", ""],
              [t("حصة مصر من السكان", "Egypt's share of people"), pct(C.EGY.pop / C10.reduce(function (s, c) { return s + c.pop; }, 0) * 100, 2), "", ""]]),
      f: "top10 output = " + fmt(topG) + " of " + fmt(totG) + " million US$ = " + (topG / totG * 100).toFixed(2) + "%\n" +
        "top10 land = " + fmt(topA) + " of " + fmt(totA) + " km² = " + (topA / totA * 100).toFixed(2) + "%\n" +
        "Egypt = " + fmt(C.EGY.gdp) + " m = " + (C.EGY.gdp / totG * 100).toFixed(3) + "% of output",
      as: t("الناتج قيمة منشورة بالدولار الجاري لسنة الحقل (2019 لغالبية الكائنات)، ومش معدّلة بتعادل القوة الشرائية ولا بالتضخم.",
            "Output is the published value in current US dollars for the field's year (2019 for most features), not adjusted for purchasing power or inflation."),
      cn: t("أكبر عشر كائنات بتحمل " + pct(topG / totG * 100, 1) + " من الناتج مقابل " + pct(topA / totA * 100, 1) +
            " من الأرض. مصر عندها " + pct(C.EGY.pop / C10.reduce(function (s, c) { return s + c.pop; }, 0) * 100, 2) + " من السكان و" +
            pct(C.EGY.gdp / totG * 100, 2) + " من الناتج، يعني نصيب الفرد فيها من الناتج العالمي أقل من نصيبها من البشر.",
            "The ten largest features hold " + pct(topG / totG * 100, 1) + " of output against " + pct(topA / totA * 100, 1) +
            " of land. Egypt has " + pct(C.EGY.pop / C10.reduce(function (s, c) { return s + c.pop; }, 0) * 100, 2) + " of the people and " +
            pct(C.EGY.gdp / totG * 100, 2) + " of output, so its share of world output per person is below its share of people.")
    };
  }});

ana({ sec: "world", lays: [W10],
  t: ["كائنات بلا سكان أو بلا ناتج", "Features with no people or no output"],
  s: ["الفراغات في حقلين مؤثرين، ومساحتها.", "Gaps in two fields that matter, and their area."],
  ex: { what: ["بيعد الكائنات اللي حقل السكان أو حقل الناتج فيها صفر أو ناقص، ويسمّي أهمها بالمساحة.",
               "It counts features whose population or output field is zero or missing, and names the largest by area."],
        ana: ["زي ما تلاقي خانة فاضية في كشف مخازن: الفاضي مش صفر، الفاضي معناه محدش عدّ.",
              "Like a blank cell in a stock sheet: blank is not zero, blank means nobody counted."],
        why: ["عشان أي مجموع بيتحسب على كل الكائنات بيعامل الفراغ كصفر، وده بيغيّر النتيجة."] },
  run: function () {
    var zpop = C10.filter(function (c) { return !c.pop; });
    var zgdp = C10.filter(function (c) { return !c.gdp; });
    var zpy = C10.filter(function (c) { return !c.py || c.py < 2000; });
    return {
      html: tbl([t("الكائن", "Feature"), t("المساحة (كم²)", "Area (km²)"), t("السكان", "People"), t("الناتج", "Output")],
          zgdp.slice().sort(function (a, b) { return b.a10 - a.a10; }).slice(0, 8).map(function (c) {
            return [{ html: "<b>" + esc(cname(c.iso)) + "</b>" }, fmt(c.a10), c.pop ? fmt(c.pop) : t("فاضي", "empty"), c.gdp ? fmt(c.gdp) : t("فاضي", "empty")];
          })) +
        figs([[t("بلا سكان", "No people"), String(zpop.length), t("كائن", "features"), zpop.map(function (c) { return c.iso; }).join(" · ")],
              [t("بلا ناتج", "No output"), String(zgdp.length), t("كائن", "features"), pct(zgdp.reduce(function (s, c) { return s + c.a10; }, 0) / totalArea("a10") * 100, 3) + " " + t("من اليابسة", "of land")],
              [t("مساحة اللي بلا ناتج", "Area with no output"), fmt(zgdp.reduce(function (s, c) { return s + c.a10; }, 0)), t("كم²", "km²"), ""],
              [t("سكان اللي بلا ناتج", "People with no output"), fmt(zgdp.reduce(function (s, c) { return s + c.pop; }, 0)), t("نسمة", "people"), ""]]),
      f: "empty POP_EST = " + zpop.length + " features (" + zpop.map(function (c) { return c.iso; }).join(", ") + ")\n" +
        "empty GDP_MD = " + zgdp.length + " features, total area " + fmt(zgdp.reduce(function (s, c) { return s + c.a10; }, 0)) + " km²\n" +
        "people living in them = " + fmt(zgdp.reduce(function (s, c) { return s + c.pop; }, 0)),
      as: t("الصفر هنا معناه إن الحقل فاضي أو مسجّل -99، مش إن عدد السكان صفر فعلاً. البرنامج بيعرضه كفراغ ومش بيحسبه في أي مجموع.",
            "A zero here means the field is empty or recorded as -99, not that the population is really zero. The app shows it as a gap and leaves it out of every total."),
      cn: t(zgdp.length + " كائناً بلا ناتج في الطبقة، و" + zpop.length + " بلا سكان. أهمها بالمساحة " + cname(zgdp.slice().sort(function (a, b) { return b.a10 - a.a10; })[0].iso) +
            "، وفيها " + fmt(zgdp.reduce(function (s, c) { return s + c.pop; }, 0)) + " نسمة مسجّلة. أي متوسط بيتحسب على كل الكائنات لازم يستثنيهم، وإلا هيتحسب على أصفار.",
            zgdp.length + " features carry no output and " + zpop.length + " no people. The largest by area is " + cname(zgdp.slice().sort(function (a, b) { return b.a10 - a.a10; })[0].iso) +
            ", and the group holds " + fmt(zgdp.reduce(function (s, c) { return s + c.pop; }, 0)) + " recorded people. Any average over all features has to exclude them, or it averages over zeros.")
    };
  }});
