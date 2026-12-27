# Project log — Natural Earth map data (Open Data, one source)

**Date:** 26 December 2026
**Requested by:** Mohamed, via Instinct (Open Data project for the source "Natural Earth map data": physical and cultural geographic boundaries and layers at three scales, SHP and raster).
**Delivered:** `Natural-Earth.html` + source zip + README (AR/EN) + this log + CODE-GUIDE, in a subfolder of the «Open Data — بيانات مفتوحة» Drive folder, named «بيانات الخرائط الطبيعية — Natural Earth map data».

## 1. Source check (before building)
- `https://www.naturalearthdata.com/downloads/` answered on 26 Dec 2026; the download files are served from `https://naciscdn.org/naturalearth/`.
- Licence, from the site's Terms of Use page, read on 26 Dec 2026: all Natural Earth raster and vector data are **in the public domain**; use in any manner including modifying, electronic dissemination and offset printing, for personal, educational and commercial purposes; no permission needed; crediting unnecessary (the site suggests "Made with Natural Earth"). **No commercial restriction** — the opposite of the CC BY-NC-SA used by the WHO pilot in the same folder.
- Current version on the site: 5.1.1 for the 10m cultural group. Individual layer files carry their own version numbers, from 4.1.0 to 5.1.2; each is recorded in the app and the README.
- No API exists for this source: Natural Earth publishes files. The app therefore states the download path used, not an API call.

## 2. Layers downloaded (24 files, 26 Dec 2026)
Cultural: admin_0_countries at 110m/50m/10m, admin_0_boundary_lines_land (110m), admin_1_states_provinces_lines (50m), admin_1_states_provinces (10m), populated_places (10m), airports (10m), ports (10m), roads (10m), urban_areas (10m).
Physical: land at 110m/50m/10m, lakes at 110m/50m/10m, rivers_lake_centerlines at 110m/50m/10m, coastline at 110m/50m/10m, geography_regions_polys (10m).

Raster: the source also publishes raster (hypsometric tints, shaded relief). No raster file was shipped: the deliverable is a single offline HTML file with an embedded vector snapshot, and raster files would add hundreds of megabytes without adding a figure. The app says this on the sources screen.

## 3. Data errors caught during the build (and fixed)
1. **Multipart polygons were being computed as if every extra ring were a hole.** The first area function took the largest ring and subtracted the rest. Result: **Indonesia's area came out −823,591 km²**, **Canada 6,302,873 instead of 9,894,499**, **Russia 15,994,003 instead of 16,886,303**, France 438,922 instead of 635,737. Fixed in both the build script and the app by summing *signed* ring areas (outer rings add, holes subtract). This is the single most important fix in the project: every area, density and rank in the app depended on it.
2. **Luxor governorate is drawn as a 12 km² square.** The 10m admin-1 layer gives Luxor a bounding box of 0.05° × 0.05°, which cannot be a governorate. Aswan computes to 15,592 km², also far below its known area. The app states this on the sources screen and in analysis 31, and does not present governorate areas as official.
3. **The Alexandria port point sits outside Egypt's polygon** (31.335°N, 30.168°E — about 25 km east of the city, in the sea or on the coast). It therefore drops out of any point-in-polygon count. Analysis 26 measures its distance to the nearest boundary point (6.4 km) and reports it instead of silently losing a port.
4. **The published `area_sqkm` attribute is 0 for all 27 Egyptian governorates**, so every governorate area in the app is computed from the geometry, and the app says so.
5. **The roads layer has an empty country code in 47,262 of 56,600 features**, so roads cannot be totalled by attribute at all. Roads inside each country are measured by geometry instead (Egypt: 16,995 km in 475 pieces) — a selection of main roads, not the national network, which the app states.

## 4. Shape decisions (and why)
- **The "series" screen is a series across scale, not across time.** Natural Earth has no dates. Faking a time axis would have been the easy lie; the app instead explains the substitution on the screen itself and uses the three scales as the axis, which is the only real series the source carries.
- **A map screen was added** beyond the six required screens: for a geographic source, a map drawn from the same stored geometry is the most direct way to show what is in the data, and it makes empty layers visible at a glance.
- **The simulation is cartographic simplification** (Douglas–Peucker), not a projection of a trend: it prints its formula, separates the measured baseline (the layer's own area and perimeter) from the computed result, and adds a reverse calculation and a scale table.
- **Population and GDP are used with their own years** (2019 for most countries, 2009–2020 for the rest). Analysis 20 quantifies how much of the world's population carries a pre-2019 figure rather than hiding the mismatch.
- **One external anchor only:** the World Bank's surface area for Egypt (1,001,450 km², AG.SRF.TOTL.K2, 2023, API lastupdated 2026-12-16) is used in analysis 51 to check the computed area. The gap is 0.14%, inside the drawing error of a 1:10m boundary.

## 5. Build
- Single self-contained HTML (~700 KB): shell + engine + 51 analyses + snapshot embedded as JSON.
- Bilingual AR/EN with a configurable default language (localStorage), full RTL.
- Every screen, chart, table, layer and analysis carries a collapsed «شرح مبسط» / "Plain explanation".
- Seven screens: overview, layers & scales, country comparison, map, simplification, analyses, sources & method.
- Inline SVG only: line charts, horizontal bars, a scatter plot, and two maps (the region map and the before/after simplification overlay). No external library, no network call at run time.
- CSV export: all countries, Egypt's places/governorates/airports/ports, the six-country comparison, and the layer inventory.
- Built-in self-test (`?selftest=1`): walks all seven screens in both languages, opens every explanation, exercises every control, and reports errors.

## 6. Checks performed
1. **Self-test in headless Chrome:** 0 JS errors; 136 steps; 7 screens × 2 languages; 51 analyses rendered in each language; 51 explanation blocks per language; 8 charts; 47 tables; 2 maps.
2. **Independent figure check:** 44 figures recomputed by `verify.py` from the raw SHP files (its own reader, its own spherical formulas, its own Douglas–Peucker), then searched in the DOM Chrome renders. **44/44 match** (`data/verification.json`).
3. **Visual check:** 14 screenshots (7 screens × AR/EN) inspected. Fixed after inspection: city labels colliding on the map (now placed with a collision test), neighbouring countries reading as blank white (now sand with a darker outline), Egypt's label sitting on top of Cairo, and abbreviated KPI numbers ("100.4 m") that read as metres.
4. **Text check:** every figure in every analysis is computed at render time from the snapshot, and the conclusions interpolate those computed values, so no conclusion can drift from the data. No causal claim is made anywhere.

## 7. Known limits (stated in the app too)
- No time dimension in any layer; the app never invents one.
- No sub-national data: no population by governorate or district, no services, no age structure.
- Country boundaries are de facto boundaries drawn for display, not a legal reference.
- Population and GDP are single-year estimates from mixed sources, and their years differ by country.
- Airports (893 worldwide), ports (1,081) and roads are selections for a general map, not national registers.
- Coastline length is a measurement that depends on scale: the app reports the method (coastline pieces within 1.2 km of the boundary) and does not present a single true length.
- Governorate boundaries are approximate, and at least one (Luxor) is visibly wrong.
- No raster file is shipped.

## 8. Files
`Natural-Earth.html`, `README.md`, `LOG.md`, `CODE-GUIDE.md`, `shots/` (14 PNG), `build/` (shell.html, app.js, ana/*.js, build.py, build_snapshot.py, shpread.py, geo.py), `data/snapshot.json`, `data/verification.json`, `verify.py`, and the source zip.

## 9. Next
- Mohamed to open the file and say whether the shape works for a source that has no time axis.
- If approved: the same treatment for the next sources in the hundred, one folder each inside «Open Data».

## 6. Edition 2 — 101 analyses, 4 simulations, 85 verified figures (26 December 2026, evening)

**What changed and why:** the standard for every project in this Open Data set was raised to at least 100 numbered analyses, more simulations, and a re-verification. The existing 51 analyses were kept unchanged; 50 new ones were added in five new sections, and three simulations were added beside the existing simplification one.

- **Analyses: 51 → 101** in 11 sections. New files: `build/ana/70-world.js` (52–61), `72-cities.js` (62–71), `74-net.js` (72–81), `76-quality.js` (82–91), `78-egypt.js` (92–101). Every new analysis prints its computed figures, its formula with the numbers substituted, its assumption, and a conclusion drawn from the data.
- **Simulations: 1 → 4.** Added: printed paper size at a chosen scale (with the reverse: the scale that fits a given page width), airports needed for a target ratio per million people (with the reverse: the ratio implied by a target count), and area error at an in-between scale by log interpolation between the measured 1:50m and 1:110m errors (with the reverse: the scale for a target error, and an explicit warning when the chosen scale falls outside the measured range). Each card labels which figures are measured and which are projected.
- **Verification: 44 → 85 figures**, 41 of them new, recomputed from the raw shapefiles by `verify.py` and then matched against the page headless Chrome renders. `85/85` match (`data/verification.json`).
- **Self-test extended:** it now clicks every analysis card (copy-link), every table-of-contents link, every screen, every list, every map toggle and all four simulation inputs, in both languages, and checks that every analysis carries a formula, an assumption and a conclusion. Result: **0 JavaScript errors**, 101 analyses complete in each language, 656 steps.

### What the new analyses found in the data (not restatements)
1. **Generalisation does not shrink the world.** Total land is 146,720,457 km² at 1:10m, 146,631,603 km² at 1:50m and **147,255,942 km² at 1:110m** — the coarsest file is 535,485 km² *larger*, because coastlines are simplified and small islands merge into the mainland (analysis 52).
2. **81 features vanish at 1:110m, and 22,967,701 people live in them.** The largest by population are Hong Kong (7.5 m), Singapore (5.7 m) and Bahrain (1.6 m) (analysis 83). A world map at that scale has no Hong Kong on it.
3. **Area rank is stable, area value is not.** The largest rank move between 1:10m and 1:110m is 10 places (Vanuatu); only 1 of 177 features moves 5 places or more. The median *area error* over the same step is 1.59%, 5.3 times the 50m step (analyses 82, 91).
4. **The layer's city points cover 31% of the world's people** and 28% of Egypt's, and 36 features have no city point at all — including ones with recorded populations (analyses 62, 64).
5. **Egypt's share of world output (0.343%) is half its share of people (1.308%), and both sit above its share of land (0.684%)** — the people-to-land ratio is 1.9× (analysis 92). Output per km² is 302,225 US$, ranking 40th of 227 features with output.
6. **Egypt's outline is 30% coast and 70% land border**, and its compactness index is 0.285 against 1 for a circle and 0.785 for a square (analyses 98, 100). It fills 76.5% of its bounding box (analysis 99).
7. **The Nile inside Egypt is 1,232 km, of which 308 km (25%) is drawn as lake segments** through Lake Nasser (analysis 79).
8. **Lake Nasser is 0.36% of Egypt's area** and 15.8 times the Bitter Lake (analysis 78).
9. **The 42 Egyptian place points sit on 26 of 27 governorates**, and the city of Luxor is filed under Qina while a governorate named Luxor exists — the name join exposes it (analysis 68).
10. **Governorate areas are wildly skewed:** Al Wadi at Jadid is 453,947 km² and Luxor is drawn at 12 km², a 36,995-fold gap; the top five governorates hold 86.9% of the governorate area (analysis 86).

### Screenshots
All 14 screenshots (7 screens × Arabic/English) were regenerated from this build and replace the old ones in the `shots` folder.

### Files touched
`Natural-Earth.html` (rebuilt), `Natural-Earth-source.zip` (rebuilt), `README.md`, `LOG.md`, `CODE-GUIDE.md`, `shots/*` (14 files). Nothing outside this folder was changed, and every file stays private.
