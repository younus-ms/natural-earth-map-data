# بيانات الخرائط الطبيعية — Natural Earth map data

![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

**أسئلة يجيبها:** أي دولة لها أكثر جيران بريين؟ وأين تتكدس المدن؟
**Questions it answers:** Which country has the most land neighbours, and where do cities cluster?

### تطبيق تحليل وفحص لبيانات خرائط Natural Earth — ملف HTML واحد يعمل بدون إنترنت

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة من **Natural Earth**: 24 طبقة خرائط (حدود دول، محافظات، مدن، مطارات، مواني، طرق، مناطق حضرية، يابسة، بحيرات، أنهار، ساحل) بثلاثة مقاييس 1:110م و1:50م و1:10م، مع خصائصها كما هي منشورة.

**الملف:** `Natural-Earth.html` (حوالي 700 كيلوبايت، البيانات مخزّنة جواه).

### ليه المشروع ده مختلف عن باقي مشاريع البيانات المفتوحة في الفولدر؟
كل المشاريع التانية بتعرض **سلاسل زمنية**. Natural Earth مش سلسلة زمنية: هو لقطة جغرافيا واحدة، ومفيش فيه أي تاريخ. المحور الوحيد اللي فيه سلسلة حقيقية هو **المقياس**: 1:110م ثم 1:50م ثم 1:10م. التطبيق ده مبني على المحور ده، وبيستخدمه عشان يجاوب سؤال عملي: إيه اللي بيتغير في الرقم لما تغيّر مقياس الخريطة اللي بتقيس عليها؟

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | أهم أرقام مصر (المساحة المحسوبة، السكان، الناتج، الكثافة، المدن، المطارات، المواني) + جدول كل طبقة: كائنات، نقاط، حجم، إصدار + بطاقة مصر كما تسجلها الطبقة |
| الطبقات والمقاييس | الطبقة نفسها على المقاييس الثلاثة: عدد الكائنات والنقاط والحجم، ومساحة نفس الدولة محسوبة من كل مقياس |
| مقارنة الدول | 11 مؤشراً في ست دول: مصر، السعودية، المغرب، الأردن، تركيا، جنوب أفريقيا |
| الخريطة | مصر وجيرانها مرسومة من نفس النقاط المخزّنة، بطبقات تُشغّل وتُقفل: حدود، بحيرات، أنهار، مدن، مطارات، مواني، أسماء، شبكة إحداثيات |
| المحاكاة | **4 محاكيات**: تبسيط حدود مصر (Douglas–Peucker) بمقدار تختاره، وجدول «كام نقطة تحتاجها على ورق بمقياس معين»، وحجم الورقة اللي تحتاجها مصر على مقياس معين، وعدد المطارات اللي تحتاجها لنسبة معينة، وخطأ المساحة على مقياس في النص. كل واحدة بتطبع معادلتها، وبتفصل المقاس عن التقديري، وفيها حساب عكسي |
| التحليلات | **101 تحليل مرقّم** في 11 قسماً |
| المصادر والمنهج | الترخيص بالنص، إصدار كل طبقة، طريقة التنزيل، الحدود، وتنزيل كل البيانات CSV |

### اللي طُلب وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين** — البيانات كلها مخزّنة جوه الملف، مفيش أي طلب شبكة وقت التشغيل، ومفيش أي مكتبة خارجية.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، وعربي RTL كامل.
- **شرح مبسط** (مطوي، يفتح بكليك) على **كل شاشة وكل رسم وكل جدول وكل طبقة وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم. الإنجليزي مكتوب كامل مش مختصر.
- **101 تحليل مرقّم** في أقسام، كل واحد بأرقامه المحسوبة وقت العرض، والمعادلة بأرقامها الحقيقية، والافتراض، والخلاصة بالكلام العادي.
- **مصر أولاً**، وبعدها السعودية والمغرب والأردن وتركيا وجنوب أفريقيا، وجيران مصر (ليبيا، السودان، إسرائيل، فلسطين).
- **كل رقم بيسمّي مؤشره وسنته**: خصائص Natural Earth بسنواتها (2019 لغالبية الدول للسكان والناتج)، والمساحات والأطوال بتسمّي طبقتهما ومقياسهما وإصدارهما.
- **مفيش ملء فراغات ولا تقدير من عند البرنامج**: كل رقم إما منشور أو محسوب من الشكل، ومكتوب أي واحد فيهم.
- **الإسقاطات مفصولة عن المقاسات**: شاشة التبسيط بتطبع المعادلة، والقياسات كلها كروية من الإحداثيات.

### التحليلات (101)
1. **المساحة والحدود (1–11):** مساحة مصر على المقاييس الثلاثة، ترتيبها العالمي، حصتها من أفريقيا والشرق الأوسط، أبعادها، طول حدودها، نقاط حدودها، جيرانها، مركزها مقابل نقطة التسمية، خطأ التصغير لمصر وللعالم.
2. **السكان والمدن (12–23):** السكان وسنتهم، مقارنة الست، الكثافة، عدد المدن، نصيب القاهرة، السيطرة الحضرية، أكبر خمس مدن، المدن المليونية، سنوات السكان المختلفة، الناتج والناتج للفرد، توزيع المدن على المحافظات، توزيع أحجام المدن.
3. **البنية والموارد والإدارة (24–33):** المطارات، المطارات لكل نسمة ومساحة، المواني ونقطة الإسكندرية الشاردة، الطرق، البحيرات، طول النيل، المساحة الحضرية، المحافظات ومساحاتها، اتساق مجموع المحافظات، الساحل.
4. **المقاييس والتعميم (34–42):** الدول الغائبة عند 1:110م، النقاط على كل مقياس، تكلفة الدقة، تغيّر شكل مصر، تبسيط 5 كم، منحنى التبسيط، النقاط المطلوبة لمقياس طباعة، مصر مقابل العالم، كثافة النقاط.
5. **المقارنة الإقليمية (43–49):** مصر في ست مؤشرات، مصر وجيرانها، موقعها في أفريقيا، المطارات لكل مساحة، المئين العالمي، ثلاث طبقات ثلاث روايات، الحجم مقابل التفصيل.
6. **حدود البيانات والتحقق (50–51):** جرد التغطية (إيه اللي ناقص في كل طبقة)، وفحص خارجي لمساحة مصر مقابل رقم البنك الدولي.
7. **العالم اللي البيانات بتوصفه (52–61):** إجمالي اليابسة على المقاييس الثلاثة (وبيطلع أكبر عند 1:110م)، وتوزيع أحجام الدول، وتركيز الأرض والناتج، والمتوسط مقابل الوسيط، والقارات الثمانية، وآسيا مقابل أفريقيا، ووسيط الكثافة في كل قارة، وأنواع الكيانات (سيادية/تابعة/متنازع عليها)، والكائنات بلا سكان أو بلا ناتج.
8. **المدن والسكان على مستوى العالم (62–71):** الكائنات اللي مالهاش ولا مدينة في الطبقة، ومدينة لكل مليون نسمة، وتغطية سكان المدن (31% من سكان العالم)، ونصيب أكبر مدينة من دولتها، وأكبر مدن العالم، وأحجام المدن المصرية، والـ42 مدينة على 27 محافظة، والعواصم، وكثافة المدن في المحافظات، والقاهرة في أفريقيا.
9. **الشبكات والبنية على مستوى العالم (72–81):** تغطية المطارات والمواني، ومطار لكل مليون نسمة، ونسبة المطارات الرئيسية، والـ47,262 قطعة طريق بلا كود دولة، وكثافة الطرق في الست، وبحيرة ناصر، والنيل بين نهر وبحيرة، والساحل لكل 1000 كم²، ومطار لكل 1000 كم ساحل.
10. **جودة البيانات والطوبولوجيا (82–91):** أي خطوة تصغير أغلى، والـ81 كائناً اللي بتختفي عند 1:110م و23 مليون نسمة فيها، وكثافة النقاط، وبايت لكل نقطة، ومحافظات مصر من الأكبر للأصغر، والمناطق الحضرية، وكثافة لو كل المصريين في المساحة الحضرية (تقديري)، وتغطية المحافظات، وسنة السكان، وثبات الترتيب بين المقاييس.
11. **مصر بتفصيل أعمق (92–101):** حصص مصر من الأرض والسكان والناتج، وترتيباتها في أفريقيا، والكثافة مقابل الوسيط، والناتج لكل كم² وللفرد، ومساحة كل مدينة، ومؤشر التماسك، ونسبة الامتلاء داخل المستطيل، والساحل مقابل الحدود البرية، ووسيط ومتوسط المحافظات.

### البيانات والمنهج
- **المصدر:** Natural Earth — `https://www.naturalearthdata.com/downloads/` والملفات من `https://naciscdn.org/naturalearth/`.
- **الترخيص كما يعلنه الموقع:** ملكية عامة (public domain). «يجوز استخدام الخرائط بأي طريقة، بما فيها التعديل والنشر الإلكتروني والطبع، لأغراض شخصية وتعليمية وتجارية. ولا حاجة لطلب إذن.» الاستناد غير مطلوب، والموقع يقترح «Made with Natural Earth». **مفيش أي قيد على الاستخدام التجاري.**
- **تاريخ التنزيل:** 26 ديسمبر 2026، من خادم Natural Earth الرسمي، كملفات ZIP فُكّت وقُرئت من SHP وDBF مباشرة بدون تعديل.
- **إصدارات الطبقات مختلفة:** من 4.1.0 (المناطق الحضرية، واليابسة والساحل عند 110م) لـ5.1.2 (المدن). الجدول في صفحة المصادر بيقول إصدار كل طبقة.
- **المساحات والأطوال** محسوبة كروياً من الإحداثيات (نصف قطر 6371.0088 كم)، بنفس المعادلة في كل المقاييس.
- **المصدر الوحيد غير Natural Earth** في البرنامج: مساحة مصر السطحية من البنك الدولي (1,001,450 كم²، مؤشر AG.SRF.TOTL.K2، 2023)، ومستخدمة كفحص خارجي فقط في التحليل 51.

### التحقق
- **85 رقماً** اتراجعوا **مستقلين**: سكربت بايثون بيقرا ملفات SHP الأصلية من الأول ويحسب الأرقام بنفسه، وبعدها بيدوّر على نفس الأرقام في الصفحة اللي كروم بيرسمها فعلاً. **85/85 مطابق** (`data/verification.json`)، منهم **41 رقماً جديداً** من التحليلات الجديدة.
- **اختبار ذاتي** (`?selftest=1`): بيمشي على 7 شاشات × لغتين، ويفتح كل شرح، ويدوس على كل تحليل (101 × لغتين) وكل رابط وكل زرار وقائمة وكل مدخل في المحاكاة: **0 أخطاء JavaScript**، و**101 تحليل** كل واحد فيه معادلة وافتراض وخلاصة، في كل لغة (656 خطوة).
- **مراجعة بصرية:** 14 صورة حقيقية (7 شاشات × عربي/إنجليزي) اتفحصت، واتصلح بعدها: تداخل أسماء المدن على الخريطة، ألوان الخريطة، وأرقام مختصرة كانت مضلّلة.

### أخطاء بيانات حقيقية اتلقطت واتصلحت
1. **دالة المساحة كانت بتعامل كل حلقة زيادة كأنها «فتحة».** النتيجة: مساحة إندونيسيا طلعت **سالبة**، وكندا **6.30 مليون كم² بدل 9.89**، وروسيا 15.99 بدل 16.89. اتصلحت بجمع المساحات الموقّعة (الجزر بتُجمع والفتحات بتُطرح).
2. **محافظة الأقصر مرسومة في الطبقة كمربع مساحته 12 كم²** — مستحيل تكون محافظة. البرنامج بيقول ده صراحةً بدل ما يخفي الرقم.
3. **نقطة ميناء الإسكندرية واقعة برّه حدود مصر** (31.34°N، 30.17°E) على بعد ~6.4 كم من أقرب نقطة على الحدود، فمش محسوبة. البرنامج بيعرضها.
4. **خاصية `area_sqkm` المنشورة قيمتها صفر** لكل محافظات مصر الـ27، فكل مساحات المحافظات محسوبة من الشكل.

### الملفات
```
Natural-Earth.html            التطبيق (افتحه بالدبل كليك)
shots/                        14 صورة حقيقية من التطبيق (7 شاشات × عربي/إنجليزي)
build/shell.html              الهيكل والتنسيق
build/app.js                  المحرك (بيانات، لغة، رسوم، خريطة، شاشات، CSV، اختبار ذاتي)
build/ana/*.js                التحليلات (11 ملف)
build/build.py                تجميع الملف الواحد
build_snapshot.py             قراءة SHP/DBF وبناء اللقطة — **مش مرفق في الأرشيف ده**، واللقطة المبنية موجودة في data/snapshot.json
build/shpread.py              قارئ shapefile بدون أي مكتبة خارجية
build/geo.py                  حساب المساحات والأطوال الكروية
data/snapshot.json            اللقطة المخزّنة (نفسها المدمجة في الملف)
data/verification.json        نتيجة التحقق المستقل
verify.py                     سكربت التحقق (SHP + المتصفح)
LOG.md                        سجل المشروع
CODE-GUIDE.md                 شرح الكود جزء جزء
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت.
- الأرقام كلها إنجليزية (1,234.5) في الاتنين عربي وإنجليزي عشان النقل لـExcel مايتلغبطش.
- أسماء المدن والدول في الخريطة منقولة كما هي في الطبقة، والإنجليزية منها مش مترجمة لأن الطبقة مافيهاش أسماء عربية للنقاط.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a snapshot of **Natural Earth**: 24 map layers (country boundaries, provinces, cities, airports, ports, roads, urban areas, land, lakes, rivers, coastline) at three scales — 1:110m, 1:50m and 1:10m — with their published attributes.

**File:** `Natural-Earth.html` (~700 KB, data embedded).

### Why this project differs from the other open-data projects in the folder
Every other project in this folder shows a **time series**. Natural Earth is not a time series: it is one snapshot of geography with no dates at all. The one real series it carries is **scale**: 1:110m, then 1:50m, then 1:10m. This app is built on that axis and uses it to answer a practical question: what happens to a number when you change the scale of the map you measured it on?

### Screens
| Screen | What it holds |
|---|---|
| Overview | Egypt's headline numbers (computed area, population, GDP, density, cities, airports, ports) + a table of every layer: features, vertices, size, version + Egypt's record as the layer holds it |
| Layers & scales | The same layer at the three scales: features, vertices and file size, and the same country's area computed from each scale |
| Country comparison | 11 measures across six countries: Egypt, Saudi Arabia, Morocco, Jordan, Türkiye, South Africa |
| Map | Egypt and its neighbours drawn from the same stored points, with layers you can switch on and off: borders, lakes, rivers, cities, airports, ports, labels, graticule |
| Simplification | Egypt's outline simplified (Douglas–Peucker) at a tolerance you choose, with points, area and perimeter before and after, a reverse calculation, and a table of "how many points a printed sheet needs" |
| Analyses | **101 numbered analyses** in 11 sections |
| Sources & method | The licence in full, each layer's version, how the data was downloaded, the limits, and a full CSV export |

### What was asked for and is here
- **One file, double-click, fully offline** — all data stored inside, no network call at run time, no external library.
- **Arabic and English** with a switch, **a configurable default language** remembered by the browser, and full RTL Arabic.
- **A collapsed plain-language explanation** on **every screen, chart, table, layer and analysis**: what it measures, an everyday analogy, where the numbers come from, why it matters. The English is written in full.
- **101 numbered analyses** in sections, each with figures computed at render time, the formula with its real numbers, the assumption, and a plain conclusion.
- **Egypt first**, then Saudi Arabia, Morocco, Jordan, Türkiye, South Africa, and Egypt's neighbours (Libya, Sudan, Israel, Palestine).
- **Every figure names its measure and its year**: Natural Earth attributes carry their years (2019 for most countries' population and GDP); computed areas and lengths name their layer, scale and version.
- **No gap filling and no estimation by the app**: every number is either published or computed from geometry, and each says which.

### The analyses (101)
1. **Area and borders (1–11):** Egypt's area at the three scales, its world rank, its share of Africa and MENA, its extent, boundary length, boundary points, neighbours, centre against label point, generalisation error for Egypt and for the world.
2. **Population and cities (12–23):** population and its year, the six-country comparison, density, place counts, Cairo's share, urban primacy, the top five cities, million-plus cities, the spread of population years, GDP and GDP per person, places by province, the size distribution.
3. **Infrastructure, water and administration (24–33):** airports, airports per person and per area, ports and the stray Alexandria point, roads, lakes, the Nile's length, urban area, governorates and their areas, the internal consistency check, coastline.
4. **Scale and generalisation (34–42):** features missing at 1:110m, vertices per scale, the price of detail, how Egypt's shape changes, a 5 km simplification, the simplification curve, points needed for a printed sheet, Egypt against the world, point density.
5. **Regional comparison (43–49):** Egypt on six measures, Egypt and its neighbours, its place in Africa, airports per area, world percentile, three layers three accounts, size against detail.
6. **Data limits and verification (50–51):** a coverage audit of every layer, and an outside check of Egypt's area against the World Bank.
7. **The world the data describes (52–61):** total land at the three scales (and it grows at 1:110m), the size distribution of features, concentration of land and output, mean against median, the eight continent values, Asia against Africa, median density per continent, kinds of entity (sovereign, dependency, disputed), and features with no people or no output.
8. **Cities and people worldwide (62–71):** features with no city point at all, places per million people, how much of the population the city points cover (31% of the world), the largest city's share of its country, the world's largest cities, Egyptian city sizes, the 42 points across 27 governorates, capitals, city density by governorate, and Cairo in Africa.
9. **Networks and infrastructure worldwide (72–81):** airport and port coverage, airports per million people, the major-airport share, the 47,262 road features with no country code, road density in the six, Lake Nasser, the Nile split into river and lake, coast per 1,000 km², and airports per 1,000 km of coast.
10. **Data quality and topology (82–91):** which generalisation step costs more, the 81 features that vanish at 1:110m and the 23 million people in them, point density, bytes per point, Egypt's governorates largest to smallest, urban areas, the density if every Egyptian lived in the drawn urban area (projected), province coverage, the population year, and how far area ranks move between scales.
11. **Egypt in more depth (92–101):** Egypt's shares of land, people and output, its ranks in Africa, density against the medians, output per km² and per person, area per mapped city, the compactness index, the bounding-box fill, coast against land border, and the governorate mean against median.

### Data and method
- **Source:** Natural Earth — `https://www.naturalearthdata.com/downloads/`, files served from `https://naciscdn.org/naturalearth/`.
- **Licence as the site states it:** public domain. "You may use the maps in any manner, including modifying the content and design, electronic dissemination, and offset printing", for personal, educational and commercial purposes; no permission is needed. Crediting is not required; the site suggests "Made with Natural Earth". **There is no commercial restriction.**
- **Downloaded:** 26 December 2026 from Natural Earth's official server as ZIP files, unpacked and read directly from SHP and DBF with no change to any number.
- **Layer versions differ:** from 4.1.0 (urban areas; land and coastline at 110m) to 5.1.2 (populated places). The sources screen lists every version.
- **Areas and lengths** are computed spherically from the coordinates (radius 6,371.0088 km) with the same formula at every scale.
- **The only non-Natural-Earth figure** in the app is Egypt's surface area from the World Bank (1,001,450 km², indicator AG.SRF.TOTL.K2, 2023), used purely as an outside check in analysis 51.

### Verification
- **85 figures** were checked independently: a Python script reads the raw SHP files and recomputes each number from scratch, then looks for the same number in the page Chrome actually renders. **85/85 match** (`data/verification.json`), 41 of them new in this edition.
- **Self-test** (`?selftest=1`): walks 7 screens × 2 languages, opens every explanation, clicks every analysis (101 × 2 languages), every link, button, list and simulation input: **0 JavaScript errors**, **101 analyses** each with a formula, an assumption and a conclusion, in both languages (656 steps).
- **Visual review:** 14 real screenshots (7 screens × Arabic/English) were inspected; fixed afterwards: city-label collisions on the map, map colours, and abbreviated numbers that misled.

### Real data errors caught and fixed
1. **The area function treated every extra ring as a hole.** Indonesia's area came out **negative**, Canada **6.30 m km² instead of 9.89 m**, Russia 15.99 instead of 16.89. Fixed by summing signed ring areas (islands add, holes subtract).
2. **Luxor governorate is drawn in the layer as a 12 km² square** — no governorate can be that small. The app states this rather than hiding the number.
3. **The Alexandria port point falls outside Egypt's border** (31.34°N, 30.17°E), about 6.4 km from the nearest point of the boundary, so it is not counted. The app shows it.
4. **The published `area_sqkm` attribute is zero** for all 27 Egyptian governorates, so every governorate area here is computed from its shape.

### Files
```
Natural-Earth.html            the app (double-click to open)
shots/                        14 real screenshots (7 screens × AR/EN)
build/shell.html              shell and styling
build/app.js                  the engine (data, language, charts, map, screens, CSV, self-test)
build/ana/*.js                the analyses (11 files)
build/build.py                assembles the single file
build_snapshot.py             reads SHP/DBF and builds the snapshot — **not shipped in this archive**; the built snapshot is in data/snapshot.json
build/shpread.py              a shapefile reader with no dependencies
build/geo.py                  spherical area and length
data/snapshot.json            the stored snapshot (the same one embedded in the file)
data/verification.json        the independent verification result
verify.py                     the verification script (SHP + browser)
LOG.md                        project log
CODE-GUIDE.md                 the code, part by part
```

### Running notes
- Opens in a recent Chrome, Edge or Firefox. No installation.
- All numbers are written in English digits (1,234.5) in both languages so they transfer to Excel cleanly.
- City and country names on the map are copied as the layer spells them; English place names are not translated because the layer carries no Arabic names for the points.

## لينكس / Linux

```bash
bash run.sh
# ثم افتح http://localhost:8000/app/Natural-Earth.html في المتصفح
```

نفس الخطوات من شِل: السكربت يبدأ سيرفر محلي على المنفذ 8000 (غيّره بـ `PORT=9000 bash run.sh`).

```bash
bash run.sh
# then open http://localhost:8000/app/Natural-Earth.html in the browser
```

The same steps from a shell: the script starts a local server on port 8000 (change it with `PORT=9000 bash run.sh`).
