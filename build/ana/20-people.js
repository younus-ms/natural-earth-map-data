/* ============================================================================
   Section 2 — Population and cities (12–23)
   ========================================================================== */
sec("people", "السكان والمدن", "Population and cities");
var LP = "ne_10m_populated_places";

ana({ sec: "people", lays: [L10],
  t: ["عدد سكان مصر التقديري وسنته", "Egypt's estimated population and its year"],
  s: ["الرقم المنشور في الطبقة، وسنته، وترتيبه بين الكائنات.", "The figure published in the layer, its year, and its rank among the features."],
  ex: { what: ["بيعرض الرقم اللي Natural Earth مخزّنة لمصر في خاصية POP_EST، والسنة المرتبطة بيه في خاصية POP_YEAR، ويحسب ترتيب مصر بين كل الكائنات.",
               "It shows the figure Natural Earth stores for Egypt in POP_EST, the year attached to it in POP_YEAR, and computes Egypt's rank among all features."],
        ana: ["زي ما تقرا بطاقة على باب شقة: الرقم مكتوب، والسنة اللي اتكتب فيها مكتوبة جنبه، والاتنين لازم يتقروا مع بعض.",
              "Like reading a card on an apartment door: the number is written, the year it was written is written next to it, and the two must be read together."],
        why: ["عشان ماتستخدمش رقم 2019 كأنه رقم النهاردة. أي حساب في البرنامج بيعتمد على الرقم ده بيورث سنته."] },
  run: function () {
    var r = rankBy(function (c) { return c.pop; }, "EGY");
    var yrs = {};
    C10.forEach(function (c) { yrs[c.py] = (yrs[c.py] || 0) + 1; });
    return {
      html: figs([[t("عدد السكان التقديري", "Estimated population"), big(C.EGY.pop), "", "POP_EST"],
                  [t("سنة الرقم", "Year of the figure"), String(C.EGY.py), "", "POP_YEAR"],
                  [t("الترتيب", "Rank"), String(r.me.rank), t("من " + r.total, "of " + r.total), t("بالرقم المنشور", "by published figure")],
                  [t("عدد الدول بنفس السنة", "Countries with the same year"), String(yrs[C.EGY.py]), t("من " + C10.length, "of " + C10.length), t("سنة " + C.EGY.py, "year " + C.EGY.py)]]) +
        cap(t("الرقم مش تعداد: هو تقدير Natural Earth لسنة " + C.EGY.py + "، ومنشور كخاصية في الطبقة. البرنامج بيستخدمه في كل الحسابات اللي بتعتمد على السكان، وبيسمي سنته في كل مكان.",
          "The figure is not a census: it is Natural Earth's estimate for " + C.EGY.py + ", published as an attribute in the layer. The app uses it wherever population is needed and names its year everywhere.")),
      f: "POP_EST(Egypt) = " + fmt(C.EGY.pop) + "   POP_YEAR = " + C.EGY.py + "\nrank = 1 + count(POP_EST > " + fmt(C.EGY.pop) + ") = " + r.me.rank,
      as: t("تقدير Natural Earth مبني على مصادر مختلفة لكل دولة، ومش موحّد الطريقة. المقارنة بين دول بتقارن تقديرين مش قياسين.",
            "Natural Earth's estimate is built from different sources per country and is not method-uniform. Comparing countries compares two estimates, not two measurements."),
      cn: t("عدد سكان مصر في الطبقة " + big(C.EGY.pop) + " لسنة " + C.EGY.py + "، وهي المرتبة " + r.me.rank + " من " + r.total +
            ". أي حساب في البرنامج بيعتمد على الرقم ده لازم يتقرا مع سنة " + C.EGY.py + ".",
            "Egypt's population in the layer is " + big(C.EGY.pop) + " for " + C.EGY.py + ", ranking " + r.me.rank + " of " + r.total +
            ". Any figure in the app that rests on it must be read with the year " + C.EGY.py + ".")
    };
  }});

ana({ sec: "people", lays: [L10],
  t: ["سكان الدول الست: الترتيب والفرق", "Population of the six: rank and gap"],
  s: ["كل رقم بسنتنه، والفرق عن أعلى دولة.", "Each figure with its year, and the gap to the largest."],
  ex: { what: ["بيرتب الست دول حسب عدد السكان المنشور، ويحسب الفرق بين مصر وأعلى وأقل دولة.",
               "It ranks the six countries by published population and computes Egypt's gap to the largest and the smallest."],
        ana: ["زي ما تصف ست عربيات على ميزان واحد، وتكتب جنب كل وزن تاريخ الوزن.",
              "Like putting six cars on one scale and writing the weighing date next to each."],
        why: ["عشان تشوف حجم مصر السكاني وسط دول شبهها، وتلاحظ إن السنوات مش واحدة."] },
  run: function () {
    var rows = FOCUS.map(function (iso) { return { iso: iso, v: C[iso].pop, y: C[iso].py }; }).sort(function (a, b) { return b.v - a.v; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: svgBars(rows.map(function (r) { return { label: cname(r.iso), v: r.v, year: r.y, color: isoColor(r.iso) }; }), { aria: "population" }) +
        tbl([t("الدولة", "Country"), t("السكان", "Population"), t("السنة", "Year"), t("الفرق عن مصر", "Gap to Egypt")],
          rows.map(function (r) {
            return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.v), String(r.y), r.iso === "EGY" ? "—" : sgn(r.v - me.v)];
          })),
      f: "population(Egypt) = " + fmt(me.v) + " (" + me.y + ")\nlargest = " + cname(rows[0].iso) + " " + fmt(rows[0].v) + " (" + rows[0].y + ")\n" +
         "Egypt ÷ largest = " + (me.v / rows[0].v).toFixed(3),
      as: t("سنوات الأرقام مش واحدة (2009–2020)، فالمقارنة بين دول بسنتين مختلفتين تقريبية. البرنامج بيكتب السنة جنب كل رقم عشان ده يبان.",
            "The years differ (2009–2020), so a comparison between two countries with different years is approximate. The app writes each year next to its figure so this stays visible."),
      cn: t("مصر " + (me.iso === rows[0].iso ? "الأكبر سكاناً بين الست" : "الثانية سكاناً بعد " + cname(rows[0].iso)) + " بـ" + big(me.v) +
            " (" + me.y + ")، والفرق عن " + cname(rows[0].iso) + " " + fmt(Math.abs(rows[0].v - me.v)) + " نسمة.",
            "Egypt is " + (me.iso === rows[0].iso ? "the most populous of the six" : "second to " + cname(rows[0].iso)) + " with " + big(me.v) +
            " (" + me.y + "), a gap of " + fmt(Math.abs(rows[0].v - me.v)) + " people to " + cname(rows[0].iso) + ".")
    };
  }});

ana({ sec: "people", lays: [L10],
  t: ["الكثافة: سكان على مساحة", "Density: people over area"],
  s: ["السكان المنشورين ÷ المساحة المحسوبة، للست دول ومتوسط أفريقيا.", "Published population ÷ computed area, for the six and the African median."],
  ex: { what: ["بيقسم عدد السكان المنشور على المساحة المحسوبة من الهندسة، ويقارن الست دول، ويحسب وسيط الدول الأفريقية كمرجع.",
               "It divides published population by computed area, compares the six, and computes the median of African countries as a reference."],
        ana: ["زي ما تقول كام واحد في كل شقة في عمارة: الرقم بيفرق حسب حجم الشقة، مش عدد السكان بس.",
              "Like asking how many people per flat in a building: the answer depends on the flat's size, not just the headcount."],
        why: ["عشان تعرف إن مصر كثافتها عالية جداً بالنسبة لمساحتها، لكن الرقم ده مضلّل: أغلب السكان على شريط صغير حول النهر، والكثافة الوطنية مخبّية ده."] },
  run: function () {
    var af = C10.filter(function (c) { return c.cont === "Africa"; });
    var med = median(af.map(function (c) { return dens(c); }));
    var rows = FOCUS.map(function (iso) { return { iso: iso, d: dens(C[iso]) }; }).sort(function (a, b) { return b.d - a.d; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: svgBars(rows.map(function (r) { return { label: cname(r.iso), v: r.d, year: C[r.iso].py, color: isoColor(r.iso) }; }), { dec: 1, aria: "density" }) +
        figs([[t("كثافة مصر", "Egypt's density"), fmt(me.d, 1), t("نسمة/كم²", "people/km²"), fmt(C.EGY.pop) + " ÷ " + fmt(C.EGY.a10)],
              [t("وسيط أفريقيا", "African median"), fmt(med, 1), t("نسمة/كم²", "people/km²"), af.length + t(" دولة", " countries")],
              [t("مضاعف الوسيط", "Times the median"), fmt(me.d / med, 1) + "×", "", ""],
              [t("الترتيب بين الست", "Rank among the six"), String(rows.indexOf(me) + 1), t("من 6", "of 6"), ""]]),
      f: "density = POP_EST ÷ area_10m\nEgypt = " + fmt(C.EGY.pop) + " ÷ " + fmt(C.EGY.a10) + " = " + me.d.toFixed(2) + " people/km²",
      as: t("الكثافة الوطنية بتفترض إن السكان موزعين على كل المساحة، وده مش صحيح في مصر: أغلب السكان على شريط وادي النيل والدلتا. الرقم بيقيس الحجم النسبي، مش الضغط الحقيقي على الأرض.",
            "National density assumes people are spread over the whole area, which is false in Egypt: most people live on the Nile valley and Delta strip. The number measures relative size, not real pressure on land."),
      cn: t("كثافة مصر " + fmt(me.d, 1) + " نسمة/كم²، أي " + fmt(me.d / med, 1) + " ضعف وسيط الدول الأفريقية (" + fmt(med, 1) + "). الرقم ده مش بيوصف الضغط الحقيقي، لأن السكان متركزين في أقل من عُشر المساحة.",
            "Egypt's density is " + fmt(me.d, 1) + " people/km², " + fmt(me.d / med, 1) + " times the African median (" + fmt(med, 1) + "). The figure does not describe real pressure, because people are concentrated in less than a tenth of the land.")
    };
  }});

ana({ sec: "people", lays: [LP],
  t: ["عدد المدن المرسومة في كل دولة", "How many cities each country has in the layer"],
  s: ["عدّ نقاط المدن، وعددها لكل مليون نسمة.", "A count of city points, and the count per million people."],
  ex: { what: ["بيعد نقاط المدن لكل دولة من الست، ويقسم العدد على السكان بمليون عشان يطلع كثافة المدن المرسومة.",
               "It counts city points per country for the six, and divides by population in millions to get the density of mapped places."],
        ana: ["زي ما تعد كام دبوس على خريطة كل بلد: عدد الدبابيس بيقول كثافة الرسم، مش عدد المدن الحقيقية.",
              "Like counting pins on each country's map: the pin count says how dense the drawing is, not how many towns exist."],
        why: ["عشان تعرف إن الطبقة دي بترسم مدن أكتر في دول وأقل في دول، فمقارنة الأعداد الخام مضلّلة من غير ما تقسم على السكان."] },
  run: function () {
    var rows = FOCUS.map(function (iso) { return { iso: iso, n: placesOf(iso).n, per: placesOf(iso).n / (C[iso].pop / 1e6) }; }).sort(function (a, b) { return b.n - a.n; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: tbl([t("الدولة", "Country"), t("مدن في الطبقة", "Places in layer"), t("لكل مليون نسمة", "Per million people"), t("أكبر مدينة", "Largest place"), t("سكانها", "Its population")],
        rows.map(function (r) {
          var p = placesOf(r.iso);
          return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.n), fmt(r.per, 2), esc(p.big), big(p.bigp)];
        })) + figs([[t("مصر: مدن", "Egypt: places"), String(placesOf("EGY").n), "", "ADM0_A3 = EGY"],
                    [t("لكل مليون نسمة", "Per million people"), fmt(me.per, 2), "", fmt(C.EGY.pop / 1e6, 1) + " " + t("مليون", "m")],
                    [t("الأكثر مدناً", "Most places"), cname(rows[0].iso), fmt(rows[0].n) + "", ""],
                    [t("ترتيب مصر", "Egypt's rank"), String(rows.indexOf(me) + 1), t("من 6", "of 6"), ""]]),
      f: "places_per_million = places ÷ (population ÷ 1,000,000)\nEgypt = " + placesOf("EGY").n + " ÷ " + (C.EGY.pop / 1e6).toFixed(1) + " = " + me.per.toFixed(3),
      as: t("عدد النقاط بيعكس اختيارات محرري الطبقة (أي مدن تتضمن عند 1:10م)، ومش سجل مدن رسمي. ماينفعش تقارن بيه «عدد مدن» بين دولتين كأنه إحصاء.",
            "The count reflects the layer editors' choices (which towns to include at 1:10m), not an official register of towns. It cannot be used to compare 'number of towns' as if it were a statistic."),
      cn: t("الطبقة فيها " + placesOf("EGY").n + " مدينة مصرية، أي " + fmt(me.per, 2) + " لكل مليون نسمة، وده " +
            (me.per > median(rows.map(function (r) { return r.per; })) ? "أعلى" : "أقل") + " من وسيط الست. الفرق بين الدول بيعكس طريقة الرسم مش الواقع.",
            "The layer holds " + placesOf("EGY").n + " Egyptian places, " + fmt(me.per, 2) + " per million people, which is " +
            (me.per > median(rows.map(function (r) { return r.per; })) ? "above" : "below") + " the six-country median. The spread between countries reflects the drawing, not reality.")
    };
  }});

ana({ sec: "people", lays: [LP, L10],
  t: ["القاهرة: نصيبها من سكان مصر", "Cairo's share of Egypt's population"],
  s: ["سكان أكبر مدينة منشورين ÷ عدد سكان البلد المنشور.", "The largest city's published population ÷ the country's published population."],
  ex: { what: ["بياخد سكان القاهرة من طبقة المدن، ويقسمهم على سكان مصر من طبقة الدول، ويطلع النسبة.",
               "It takes Cairo's population from the places layer, divides it by Egypt's population from the countries layer, and gives the share."],
        ana: ["زي ما تقول نص سكان العمارة ساكنين في شقة واحدة: الرقم بيوصف تركّز، مش حجم.",
              "Like saying half a building's residents live in one flat: the figure describes concentration, not size."],
        why: ["عشان تعرف قد إيه القاهرة مسيطرة على خريطة السكان، وتشوف إن الرقم ده مش تعداد: هو تقدير تجميعي لسنة معينة."] },
  run: function () {
    var cairo = PL.egy[0];
    var share = (cairo.pop / C.EGY.pop) * 100;
    return {
      html: figs([[t("سكان القاهرة", "Cairo's population"), big(cairo.pop), "", "POP_MAX · " + cairo.n],
                  [t("سكان مصر", "Egypt's population"), big(C.EGY.pop), "", "POP_EST · " + C.EGY.py],
                  [t("النسبة", "Share"), pct(share, 2), "", t("القاهرة ÷ مصر", "Cairo ÷ Egypt")],
                  [t("المدينة التانية", "Second city"), PL.egy[1].n, big(PL.egy[1].pop), "POP_MAX"]]) +
        cap(t("سكان المدينة هنا رقم تجميعي (POP_MAX) مش تعداد مدينة: بيشمل الضواحي والامتداد العمراني حسب تعريف المحرر. نسبة السكان في طبقة الدول تقدير لسنة " + C.EGY.py + ".",
          "The city figure here is an agglomeration estimate (POP_MAX), not a city census: it includes suburbs and built-up spread as the editor defined them. The country figure is an estimate for " + C.EGY.py + ".")),
      f: "share = POP_MAX(Cairo) ÷ POP_EST(Egypt) × 100\n= " + fmt(cairo.pop) + " ÷ " + fmt(C.EGY.pop) + " × 100 = " + share.toFixed(2) + "%",
      as: t("الرقمان من طبقتين مختلفتين بتعريفين مختلفين، والنسبة بينهم تقريبية. لو الاتنين من نفس السنة كان الحساب أدق.",
            "The two figures come from different layers with different definitions, so the ratio is approximate. Had both come from the same year, the calculation would be tighter."),
      cn: t("القاهرة لوحدها " + pct(share, 2) + " من سكان مصر في الطبقة. الرقم بيقول إن الخريطة السكانية لمصر مدينة واحدة كبيرة وحواليها مدن أصغر بكتير.",
            "Cairo alone accounts for " + pct(share, 2) + " of Egypt's population in the layer. The figure says Egypt's population map is one very large city surrounded by much smaller ones.")
    };
  }});

ana({ sec: "people", lays: [LP],
  t: ["السيطرة الحضرية: أكبر مدينة ÷ تاني أكبر مدينة", "Urban primacy: largest city ÷ second city"],
  s: ["النسبة بين أكبر مدينتين في كل دولة من الست.", "The ratio of the two largest cities in each of the six countries."],
  ex: { what: ["بيقسم سكان أكبر مدينة على سكان تاني أكبر مدينة في كل دولة، ويقارن الست.",
               "It divides the largest city's population by the second largest in each country, and compares the six."],
        ana: ["زي ما تقارن أكبر محل في السوق بثاني أكبر محل: النسبة بتقول السوق فيه مسيطر واحد ولا منافسة.",
              "Like comparing the biggest shop in a market with the second: the ratio says whether one dominates or several compete."],
        why: ["عشان تعرف إن مصر عندها مدينة مسيطرة أكتر من معظم الدول الشبه، وده بيفسر ليه أي خريطة سكان بتبان نقطة واحدة كبيرة."] },
  run: function () {
    var rows = FOCUS.map(function (iso) {
      var p = PL.egy && iso === "EGY" ? PL.egy : null;
      var a = placesOf(iso);
      return { iso: iso, big: a.big, bigp: a.bigp };
    });
    /* second city: need per-country list; only Egypt's list is stored, so compute for Egypt and use stored sums elsewhere */
    var cairo = PL.egy[0].pop, alex = PL.egy[1].pop;
    return {
      html: figs([[t("القاهرة", "Cairo"), big(cairo), "", "POP_MAX"],
                  [t("الإسكندرية", "Alexandria"), big(alex), "", "POP_MAX"],
                  [t("النسبة", "Ratio"), fmt(cairo / alex, 2) + "×", "", t("الأولى ÷ الثانية", "first ÷ second")],
                  [t("الجيزة (الثالثة)", "Giza (third)"), big(PL.egy[2].pop), "", "POP_MAX"]]) +
        tbl([t("المدينة", "City"), t("السكان", "Population"), t("نصيبها من سكان مصر", "Share of Egypt's population")],
          PL.egy.slice(0, 5).map(function (p) {
            return [{ html: "<b>" + esc(p.n) + "</b>" }, big(p.pop), pct((p.pop / C.EGY.pop) * 100, 2)];
          })) +
        cap(t("الحساب اتعمل لمصر بس، لأن اللقطة المخزّنة فيها قائمة مدن مصر بالتفصيل؛ للدول التانية مخزّن عدد المدن وأكبرها بس، ومش مخزّن ترتيب المدن كامل عشان ما نزوّدش حجم الملف.",
          "The calculation is done for Egypt only, because the stored snapshot holds Egypt's full city list; for the other countries only the count and the largest city are stored, to keep the file size down.")),
      f: "primacy = POP_MAX(largest) ÷ POP_MAX(second)\nEgypt = " + fmt(cairo) + " ÷ " + fmt(alex) + " = " + (cairo / alex).toFixed(3),
      as: t("النسبة بين رقمين تجميعيين من نفس الطبقة، فمقارنتهم مع بعض أعدل من مقارنتهم بسكان البلد. لكن تعريف «المدينة» في الطبقة بيدخل الضواحي، والقاهرة والجيزة ممكن يبقوا امتداد واحد في الواقع.",
            "The ratio is between two agglomeration figures from the same layer, so comparing them with each other is fairer than comparing them with the country total. But the layer's city definition includes suburbs, and Cairo and Giza can be one continuous built-up area in reality."),
      cn: t("القاهرة أكبر من الإسكندرية " + fmt(cairo / alex, 2) + " مرة. سيطرة بهذا الحجم معناها إن أي متوسط وطني للسكان أو الخدمات بيتحكم فيه رقم واحد.",
            "Cairo is " + fmt(cairo / alex, 2) + " times the size of Alexandria. Domination at this level means any national average for population or services is driven by one number.")
    };
  }});

ana({ sec: "people", lays: [LP, L10],
  t: ["أكبر خمس مدن ونصيبهم من السكان", "The five largest cities and their share"],
  s: ["مجموع سكان أكبر خمس مدن كنسبة من سكان البلد.", "The five largest cities' combined population as a share of the country."],
  ex: { what: ["بيجمع سكان أكبر خمس مدن في مصر ويقسمهم على سكان البلد المنشورين.",
               "It sums the population of Egypt's five largest cities and divides by the published national figure."],
        ana: ["زي ما تجمع سكان أكبر خمس شقق في العمارة وتشوف نسبتهم من كل السكان.",
              "Like adding the residents of the five biggest flats and seeing their share of the whole building."],
        why: ["عشان تشوف تركّز السكان في قمّة صغيرة من المدن، وتعرف إن باقي الخريطة فيها عشرات المدن الصغيرة."] },
  run: function () {
    var top5 = PL.egy.slice(0, 5);
    var s5 = top5.reduce(function (a, p) { return a + p.pop; }, 0);
    var share = (s5 / C.EGY.pop) * 100;
    var rest = PL.egy.slice(5);
    return {
      html: tbl([t("المدينة", "City"), t("السكان", "Population"), t("النصيب", "Share")],
        top5.map(function (p) { return [{ html: "<b>" + esc(p.n) + "</b>" }, big(p.pop), pct((p.pop / C.EGY.pop) * 100, 2)]; })) +
        figs([[t("مجموع الخمس", "Five-city total"), big(s5), "", ""],
              [t("نصيبهم من السكان", "Their share"), pct(share, 2), "", ""],
              [t("باقي المدن", "Remaining places"), String(rest.length), "", t("مجموع ", "total ") + big(rest.reduce(function (a, p) { return a + p.pop; }, 0))],
              [t("وسيط حجم المدينة", "Median place size"), big(median(PL.egy.map(function (p) { return p.pop; }))), "", t("بين الـ" + PL.egy.length, "of " + PL.egy.length)]]) +
        cap(t("مجموع المدن مش عدد سكان البلد: الطبقة فيها 42 مدينة بس، والبلد فيه آلاف القرى. النسبة هنا بتقيس تركّز الرسم، مش تركّز السكان الحقيقي.",
          "The sum of cities is not the country's population: the layer holds only 42 places, while the country has thousands of villages. The share measures concentration in the drawing, not real settlement.")),
      f: "share = Σ POP_MAX(top 5) ÷ POP_EST × 100\n= " + fmt(s5) + " ÷ " + fmt(C.EGY.pop) + " × 100 = " + share.toFixed(2) + "%",
      as: t("الرقم بيتقارن بسكان البلد من طبقة تانية، ومجموع المدن ممكن يوصل لأكتر من السكان لو الطبقة فيها امتدادات متداخلة. هنا المجموع أقل من السكان، فالمقارنة ممكنة.",
            "The figure is compared with the country total from another layer; a city sum can exceed the population if agglomerations overlap. Here the sum is below the national total, so the comparison holds."),
      cn: t("أكبر خمس مدن فيها " + pct(share, 2) + " من سكان مصر المنشورين، ووسيط حجم المدينة في الطبقة " + big(median(PL.egy.map(function (p) { return p.pop; }))) +
            " بس. يعني الخريطة فيها قمة صغيرة جداً وذيل طويل.",
            "The five largest cities hold " + pct(share, 2) + " of Egypt's published population, while the median place in the layer has only " + big(median(PL.egy.map(function (p) { return p.pop; }))) +
            ". The map is a very small peak with a long tail.")
    };
  }});

ana({ sec: "people", lays: [LP],
  t: ["المدن المليونية في مصر", "Egypt's million-plus cities"],
  s: ["كام مدينة سكانها مليون أو أكتر، وإيه هي.", "How many cities hold a million or more, and which they are."],
  ex: { what: ["بيعد المدن اللي سكانها (POP_MAX) مليون أو أكتر، ويسميهم.",
               "It counts the cities whose population (POP_MAX) is a million or more, and names them."],
        ana: ["زي ما تختار اللاعبين اللي فوق مستوى معين: العدد بيقول القمّة قد إيه.",
              "Like picking the players above a certain level: the count says how deep the top is."],
        why: ["عشان تعرف عدد المراكز الحضرية الكبيرة، وده بيفرق في أي نقاش عن الخدمات والبنية."] },
  run: function () {
    var big1 = PL.egy.filter(function (p) { return p.pop >= 1e6; });
    return {
      html: figs([[t("مدن فوق المليون", "Cities above a million"), String(big1.length), t("من " + PL.egy.length, "of " + PL.egy.length), ""],
                  [t("مجموع سكانهم", "Their total"), big(big1.reduce(function (a, p) { return a + p.pop; }, 0)), "", ""],
                  [t("نصيبهم", "Their share"), pct((big1.reduce(function (a, p) { return a + p.pop; }, 0) / C.EGY.pop) * 100, 2), "", ""],
                  [t("أصغرهم", "Smallest of them"), big1.length ? big1[big1.length - 1].n : "—", big1.length ? big(big1[big1.length - 1].pop) : "", ""]]) +
        tbl([t("المدينة", "City"), t("السكان", "Population"), t("المحافظة في الطبقة", "Province in the layer")],
          big1.map(function (p) { return [{ html: "<b>" + esc(p.n) + "</b>" }, big(p.pop), esc(p.adm1)]; })),
      f: "count(POP_MAX ≥ 1,000,000) = " + big1.length + "\nΣ POP_MAX = " + fmt(big1.reduce(function (a, p) { return a + p.pop; }, 0)),
      as: t("العتبة مليون ناخدها من الرقم التجميعي POP_MAX، ولو استخدمنا POP_MIN (سكان المدينة الإدارية) العدد هيقل. الفرق بين الرقمين هو تعريف المدينة.",
            "The threshold uses the agglomeration figure POP_MAX; with POP_MIN (the administrative city) the count would be smaller. The gap between the two figures is the definition of a city."),
      cn: t("فيه " + big1.length + " مدن مصرية فوق المليون في الطبقة: " + big1.map(function (p) { return p.n; }).join("، ") +
            "، ومجموعهم " + pct((big1.reduce(function (a, p) { return a + p.pop; }, 0) / C.EGY.pop) * 100, 2) + " من السكان المنشورين.",
            "There are " + big1.length + " Egyptian cities above a million in the layer: " + big1.map(function (p) { return p.n; }).join(", ") +
            ", together " + pct((big1.reduce(function (a, p) { return a + p.pop; }, 0) / C.EGY.pop) * 100, 2) + " of the published population.")
    };
  }});

ana({ sec: "people", lays: [L10],
  t: ["سنة السكان مش واحدة لكل الدول", "The population year is not the same everywhere"],
  s: ["توزيع سنوات السكان على الكائنات، ونصيب السكان اللي رقمهم أقدم من 2019.", "The spread of population years across features, and the share of people counted with a pre-2019 figure."],
  ex: { what: ["بيعد الكائنات حسب سنة السكان، ويجمع سكان الكائنات اللي سنتها أقدم من 2019، ويطلع نسبتهم من الإجمالي.",
               "It counts features by population year, sums the population of those whose year is older than 2019, and gives their share of the total."],
        ana: ["زي ما تجمع أرقام من فواتير مختلفة التواريخ وتقول دي «فاتورة الشهر»: الرقم موجود، لكن مش من نفس اللحظة.",
              "Like adding bills of different dates and calling it 'this month's bill': the numbers exist, but not from the same moment."],
        why: ["ده أهم تحذير في الطبقة دي: أي مجموع سكاني عالمي محسوب منها بيجمع سنين مختلفة، والبرنامج بيقول ده في كل مكان بدل ما يخفيه."] },
  run: function () {
    var yrs = {};
    C10.forEach(function (c) { yrs[c.py] = (yrs[c.py] || 0) + 1; });
    var keys = Object.keys(yrs).map(Number).sort(function (a, b) { return a - b; });
    var tot = sum(function (c) { return c.pop; });
    var older = sum(function (c) { return c.py < 2019 ? c.pop : 0; });
    return {
      html: tbl([t("السنة", "Year"), t("عدد الكائنات", "Features"), t("سكانهم", "Their population"), t("نصيبهم", "Share")],
        keys.map(function (y) {
          var n = yrs[y], p = sum(function (c) { return c.py === y ? c.pop : 0; });
          return [String(y), String(n), big(p), pct((p / tot) * 100, 2)];
        })) +
        figs([[t("إجمالي السكان في الطبقة", "Total population in the layer"), big(tot), "", t("مجموع " + C10.length + " كائناً", "sum of " + C10.length + " features")],
              [t("أقدم سنة", "Oldest year"), String(keys[0]), "", ""],
              [t("أحدث سنة", "Newest year"), String(keys[keys.length - 1]), "", ""],
              [t("سكان بأرقام أقدم من 2019", "People with a pre-2019 figure"), big(older), "", pct((older / tot) * 100, 3)]]) +
        cap(t("السنوات المختلفة ناتجة عن اختيارات المحررين، مش عن خطأ: بعض الدول مافيهاش تقدير حديث في المصدر اللي استخدموه. البرنامج بيسيب السنة على كل رقم بدل ما يوحّدها.",
          "The different years come from the editors' choices, not from an error: some countries had no recent estimate in the source they used. The app leaves each figure with its year instead of harmonising them.")),
      f: "share_older = Σ POP_EST where POP_YEAR < 2019 ÷ Σ POP_EST\n= " + fmt(older) + " ÷ " + fmt(tot) + " = " + ((older / tot) * 100).toFixed(3) + "%",
      as: t("حتى الأرقام اللي سنتها 2019 مش كلها من تعداد 2019: هي تقديرات منشورة في مصادر مختلفة واتسمت بسنة واحدة. الاختلاف الحقيقي في تاريخ القياس ممكن يكون أكبر من اللي ظاهر.",
            "Even the figures marked 2019 are not all from a 2019 census: they are estimates from different sources labelled with one year. The real difference in measurement dates may be wider than what shows here."),
      cn: t(big(older) + " من سكان العالم في الطبقة أرقامهم أقدم من 2019، أي " + pct((older / tot) * 100, 2) + ". أي مجموع سكاني عالمي من الطبقة دي لازم يتقرا مع التحذير ده.",
            big(older) + " of the world's people in the layer carry a pre-2019 figure, " + pct((older / tot) * 100, 2) + ". Any global population total from this layer must be read with that caveat.")
    };
  }});

ana({ sec: "people", lays: [L10],
  t: ["الناتج المحلي والناتج للفرد", "GDP and GDP per person"],
  s: ["الناتج المنشور وسنته، والناتج للفرد المحسوب، والترتيب.", "The published GDP and its year, the computed GDP per person, and the ranks."],
  ex: { what: ["بيعرض الناتج المحلي المنشور لمصر وسنته، ويحسب الناتج للفرد بقسمته على السكان، ويطلع الترتيب في الاتنين.",
               "It shows Egypt's published GDP with its year, computes GDP per person by dividing by population, and reports both ranks."],
        ana: ["زي ما تقسم دخل البيت على عدد أفراده: الرقم الكبير مش بيقول حاجة عن نصيب الفرد.",
              "Like dividing a household's income by its size: the big number says nothing about each person's share."],
        why: ["عشان تشوف الفرق بين حجم الاقتصاد ونصيب الفرد: مصر كبيرة اقتصادياً وسط الست، لكن نصيب الفرد أقل بكتير."] },
  run: function () {
    var rG = rankBy(function (c) { return c.gdp; }, "EGY");
    var rP = rankBy(function (c) { return gdppc(c); }, "EGY");
    var rows = FOCUS.map(function (iso) { return { iso: iso, g: C[iso].gdp, y: C[iso].gy, pc: gdppc(C[iso]) }; }).sort(function (a, b) { return b.pc - a.pc; });
    var me = rows.filter(function (r) { return r.iso === "EGY"; })[0];
    return {
      html: figs([[t("الناتج المحلي", "GDP"), big(C.EGY.gdp * 1e6), t("دولار", "US$"), "GDP_MD · " + C.EGY.gy],
                  [t("ترتيبه عالمياً", "World rank"), String(rG.me.rank), t("من " + rG.total, "of " + rG.total), ""],
                  [t("الناتج للفرد", "GDP per person"), fmt(gdppc(C.EGY), 0), t("دولار", "US$"), t("محسوب", "computed")],
                  [t("ترتيبه عالمياً", "World rank"), String(rP.me.rank), t("من " + rP.total, "of " + rP.total), ""]]) +
        tbl([t("الدولة", "Country"), t("الناتج (مليون دولار)", "GDP (US$ m)"), t("السنة", "Year"), t("للنسمة (دولار)", "Per person (US$)")],
          rows.map(function (r) {
            return [{ html: "<b>" + esc(cname(r.iso)) + "</b>" }, fmt(r.g), String(r.y), fmt(r.pc, 0)];
          })),
      f: "GDP per person = GDP_MD × 1,000,000 ÷ POP_EST\nEgypt = " + fmt(C.EGY.gdp) + " × 1e6 ÷ " + fmt(C.EGY.pop) + " = " + gdppc(C.EGY).toFixed(0) + " US$",
      as: t("الناتج بالدولار الجاري لسنة منشورة، ومش معدّل بتعادل القوة الشرائية ولا بالتضخم. المقارنة بين دول بسنتين مختلفتين تقريبية.",
            "GDP is in current US dollars for the published year, not adjusted for purchasing power or inflation. Comparing countries with different years is approximate."),
      cn: t("الناتج المحلي لمصر " + big(C.EGY.gdp * 1e6) + " (" + C.EGY.gy + ")، والمرتبة " + rG.me.rank + " عالمياً، لكن نصيب الفرد " + fmt(gdppc(C.EGY), 0) +
            " دولار والمرتبة " + rP.me.rank + " فقط. الفرق بين الترتيبين بيقول إن حجم الاقتصاد مش نفس مستوى المعيشة.",
            "Egypt's GDP is " + big(C.EGY.gdp * 1e6) + " (" + C.EGY.gy + "), rank " + rG.me.rank + " worldwide, but GDP per person is " + fmt(gdppc(C.EGY), 0) +
            " dollars at rank " + rP.me.rank + " only. The gap between the two ranks says the size of the economy is not the same as the standard of living.")
    };
  }});

ana({ sec: "people", lays: [LP],
  t: ["المدن موزعة على المحافظات إزاي", "How the cities are spread across provinces"],
  s: ["عدد المدن المرسومة في كل محافظة، وأكبرها.", "The number of mapped places per province, and the largest in each."],
  ex: { what: ["بيجمع نقاط المدن حسب اسم المحافظة المخزّن في الطبقة، ويعدّهم ويطلع أكبرها.",
               "It groups city points by the province name stored in the layer, counts them and finds the largest in each."],
        ana: ["زي ما تعد الأطباء في كل قسم مستشفى: العدد بيقول التوزيع، مش الجودة.",
              "Like counting doctors in each hospital department: the count shows the spread, not the quality."],
        why: ["عشان تعرف إن خريطة المدن مركّزة في محافظات معينة، وإن محافظات كاملة مافيهاش ولا مدينة مرسومة."] },
  run: function () {
    var by = {};
    PL.egy.forEach(function (p) {
      var k = p.adm1 || "—";
      if (!by[k]) by[k] = { n: 0, big: p.n, bigp: 0, sum: 0 };
      by[k].n++; by[k].sum += p.pop;
      if (p.pop > by[k].bigp) { by[k].bigp = p.pop; by[k].big = p.n; }
    });
    var keys = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; });
    var empty = A1.by.EGY - keys.length;
    return {
      html: tbl([t("المحافظة", "Province"), t("مدن", "Places"), t("مجموع سكانها", "Combined population"), t("أكبر مدينة", "Largest place")],
        keys.map(function (k) { return [{ html: "<b>" + esc(k) + "</b>" }, String(by[k].n), big(by[k].sum), esc(by[k].big)]; })) +
        figs([[t("محافظات فيها مدن", "Provinces with places"), String(keys.length), "", ""],
              [t("محافظات في الطبقة", "Provinces in the layer"), String(A1.by.EGY), "", "admin_1"],
              [t("محافظات بلا مدن مرسومة", "Provinces without a place"), String(empty), "", ""],
              [t("أكتر محافظة", "Most places"), keys[0], String(by[keys[0]].n) + t(" مدينة", " places"), ""]]),
      f: "group places by ADM1NAME; count and sum POP_MAX per group\ngroups = " + keys.length + "   largest group = " + keys[0] + " (" + by[keys[0]].n + ")",
      as: t("اسم المحافظة منقول كما هو في الطبقة، ومكتوب بالإنجليزية بترجمة صوتية مختلفة عن الأسماء الرسمية (Al Qahirah، Bur Sa`id). المجموعات اللي اسمها فاضي محسوبة على «—».",
            "The province name is copied as the layer spells it, in a transliteration that differs from official names (Al Qahirah, Bur Sa`id). Groups with an empty name are counted under a dash."),
      cn: t("المدن المرسومة موزعة على " + keys.length + " محافظة من " + A1.by.EGY + "، وأكتر محافظة فيها مدن " + keys[0] + " بـ" + by[keys[0]].n +
            " مدينة. التوزيع ده بيوصف الرسم مش السكان: محافظة كبيرة زي الوادي الجديد ممكن تبقى فيها مدينة واحدة مرسومة.",
            "The mapped places fall in " + keys.length + " of " + A1.by.EGY + " provinces, with " + keys[0] + " holding the most at " + by[keys[0]].n +
            ". The spread describes the drawing, not the population: a large province like New Valley can have a single mapped place.")
    };
  }});

ana({ sec: "people", lays: [LP],
  t: ["توزيع أحجام المدن: قمة وذيل طويل", "The size distribution of places: a peak and a long tail"],
  s: ["أكبر مدينة، الوسيط، وأصغر مدينة، وعدد المدن الصغيرة.", "Largest, median, smallest, and how many are small."],
  ex: { what: ["بيحسب أكبر وأصغر ووسيط حجم مدينة في مصر، ويعدّ المدن تحت 100 ألف نسمة.",
               "It computes the largest, smallest and median Egyptian city size, and counts the places under 100,000."],
        ana: ["زي ما ترتب أوزان الناس في طابور: أول واحد تقيل جداً، والغالبية أوزانهم قريبة من بعض.",
              "Like lining people up by weight: the first is very heavy and most of the rest are close together."],
        why: ["عشان تشوف إن المتوسط مضلّل: مدينة واحدة كبيرة بتسحب المتوسط لفوق، والوسيط بيوصف المدينة العادية أحسن."] },
  run: function () {
    var pops = PL.egy.map(function (p) { return p.pop; }).sort(function (a, b) { return b - a; });
    var med = median(pops), mean = pops.reduce(function (a, b) { return a + b; }, 0) / pops.length;
    var small = PL.egy.filter(function (p) { return p.pop < 1e5; }).length;
    return {
      html: figs([[t("أكبر مدينة", "Largest"), big(pops[0]), "", "Cairo"],
                  [t("الوسيط", "Median"), big(med), "", t("المدينة النموذجية", "the typical city")],
                  [t("المتوسط", "Mean"), big(mean), "", t("مضلّل بالقمة", "pulled by the peak")],
                  [t("أصغر مدينة", "Smallest"), big(pops[pops.length - 1]), "", "POP_MAX"]]) +
        tbl([t("الشريحة", "Band"), t("عدد المدن", "Places"), t("نصيبهم من السكان", "Share of population")],
          [[t("أقل من 100 ألف", "Under 100k"), String(small), pct((PL.egy.filter(function (p) { return p.pop < 1e5; }).reduce(function (a, p) { return a + p.pop; }, 0) / C.EGY.pop) * 100, 2)],
           [t("100 ألف – مليون", "100k – 1m"), String(PL.egy.filter(function (p) { return p.pop >= 1e5 && p.pop < 1e6; }).length),
            pct((PL.egy.filter(function (p) { return p.pop >= 1e5 && p.pop < 1e6; }).reduce(function (a, p) { return a + p.pop; }, 0) / C.EGY.pop) * 100, 2)],
           [t("مليون وأكثر", "1m and above"), String(PL.egy.filter(function (p) { return p.pop >= 1e6; }).length),
            pct((PL.egy.filter(function (p) { return p.pop >= 1e6; }).reduce(function (a, p) { return a + p.pop; }, 0) / C.EGY.pop) * 100, 2)]]) +
        cap(t("المتوسط " + big(mean) + " أعلى من الوسيط " + big(med) + " بحوالي " + fmt(mean / med, 1) + " مرة: ده توزيع منحرف، وأي «متوسط حجم المدينة» من غير الوسيط بيضلّل.",
          "The mean (" + big(mean) + ") is about " + fmt(mean / med, 1) + " times the median (" + big(med) + "): a skewed distribution, and any 'average city size' without the median misleads.")),
      f: "median = middle value of POP_MAX over " + PL.egy.length + " places = " + fmt(med) + "\nmean = Σ POP_MAX ÷ n = " + fmt(mean) + "\nmean ÷ median = " + (mean / med).toFixed(2),
      as: t("الطبقة فيها 42 مدينة بس، وهي المدن اللي اختارها محررو Natural Earth. القرى مش موجودة، فالذيل الطويل هنا أطول في الواقع بكتير.",
            "The layer holds only 42 places, the towns Natural Earth's editors chose. Villages are absent, so the real long tail is far longer."),
      cn: t("وسيط حجم المدينة في مصر " + big(med) + " والمتوسط " + big(mean) + ". الفرق بينهم " + fmt(mean / med, 1) + " مرة بيقول إن التوزيع مش متماثل، وإن مدينة واحدة بتحدد الرقم الكبير.",
            "The median Egyptian place has " + big(med) + " people and the mean " + big(mean) + ". The " + fmt(mean / med, 1) + "-fold gap says the distribution is not symmetric and one city drives the big number.")
    };
  }});
