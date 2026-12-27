# CODE-GUIDE — how this project is put together

شرح الكود جزء جزء. كل ملف مكتوب بلغة واحدة واضحة، ومفيش أي مكتبة خارجية في التطبيق نفسه.

---

## 1. The pipeline in one line

```
raw ZIP files  ->  shpread.py + geo.py  ->  build_snapshot.py  ->  data/snapshot.json
                                                                        |
                    build/shell.html + build/app.js + build/ana/*.js  ->  build/build.py  ->  app/Natural-Earth.html
                                                                        |
                                                                  verify.py (raw SHP + Chrome)
```

---

## 2. `build/shpread.py` — reading a shapefile with no dependencies

A shapefile is three files: `.shp` (geometry), `.dbf` (attributes), `.cpg` (text encoding).

- `read_dbf(path, enc)`: reads the header (record count, header length, record length), then the field descriptors (name, type, length, decimals), then each record's fixed-width values. Text is cut at the first null byte and decoded with the encoding from `.cpg` (UTF-8 for these files).
- `read_shp(path)`: walks the 100-byte header, then each record: 8-byte record header (record number + content length) followed by the shape type. Handles:
  - type 5 polygon and type 3 polyline: read part count, point count, the part index array, then the coordinate pairs, and cut the flat point list into rings.
  - type 1 point and type 8 multipoint.
- `read_layer(dirpath, name)`: returns `(fields, [{"geom": …, "a": {attribute: value}}])`.

Everything downstream works on that list of dicts.

## 3. `build/geo.py` — spherical geometry

- `hav(a, b)`: haversine distance in km between two (lon, lat) pairs, radius 6371.0088 km.
- `line_len(pts)`: sum of haversine segments.
- `ring_signed(ring)`: signed spherical area of a ring (the Chamberlain–Duquette form). The sign carries the ring's orientation.
- `poly_area(rings)`: **the sum of signed ring areas, absolute value**. This is the fix for the multipart bug: islands add, holes subtract. Taking "largest ring minus the rest" makes Indonesia negative and Canada 36% too small.
- `in_ring(ring, lon, lat)`: ray casting.
- `in_feature(geom, lon, lat)`: even-odd test across all rings, so holes are excluded.
- `bbox(geom)`, `dp(pts, tol_km)` (Douglas–Peucker with haversine-based point-to-segment distance), `seg_len_inside(pts, geom)` (length of the parts of a line whose midpoint falls inside a polygon).

## 4. `build_snapshot.py` — everything the app knows

> Note: this script is **not included in the delivered archive**. The snapshot it produces is in `data/snapshot.json`, and `build/build.py` rebuilds the HTML from it, so the app can be rebuilt end to end without it. Only a fresh read of the raw shapefiles needs the script.

Reads the 24 layers and writes `data/snapshot.json`. Sections:

1. **`meta`** — titles, publisher, licence text in both languages, download date, the download base URL, the layer inventory (`c`, `n_ar`, `n_en`, `cat`, `s`, `f` features, `v` vertices, `b` bytes, `ver` version), and the single external anchor (World Bank surface area).
2. **`countries`** — one record per 1:10m feature: names, continent/region/income class, `pop`/`py`, `gdp`/`gy`, computed `a10`/`a50`/`a110` and `v10`/`v50`/`v110`, label point.
3. **`places`** — per-country count/sum/largest, plus the full list for Egypt (42 points).
4. **`airports`, `ports`** — per-country counts (by point-in-polygon), and the full point list with the country each point falls in (an empty `iso` means it fell in no country — that is how the stray Alexandria point surfaces).
5. **`lakes`, `rivers`** — Egypt's lakes with areas and latitude bounds, the region's lakes, the Nile length inside Egypt split into river line and lake centreline.
6. **`coast`** — coastline length per focus country, measured as the coastline pieces whose midpoint sits within 1.2 km of that country's boundary.
7. **`roads`** — per-country length measured by geometry (the attribute is unusable).
8. **`admin1`** — per-country counts, and Egypt's 27 governorates with computed areas.
9. **`urban`** — built-up polygons inside Egypt and their combined area.
10. **`ext`** — Egypt's extents, perimeters at three scales, label point.
11. **`neighbours`** — every feature sharing a boundary point with Egypt (found by vertex proximity within 1.5 km, restricted to bbox-adjacent candidates).
12. **`geo`** — the map geometry: Egypt at 1:10m (all 1,934 points, 4 decimals), and the 13 countries of the region at 1:50m simplified to 2 km.
13. **`audit`** — raw-file facts used by the coverage analysis (blank attributes, feature counts).
14. **`stats`** — feature and vertex counts for the three country layers.

Run: `python3 build_snapshot.py` (about 30 seconds).

## 5. `build/shell.html` — the page

Head, CSS, header (title, language switch, default-language select), tab bar, `<main id="view">`, footer, toast, and two script tags:

```html
<script id="ne-data" type="application/json">/*__DATA__*/</script>
<script>/*__APPJS__*/</script>
```

`build.py` replaces the two placeholders with the snapshot JSON and the concatenated JavaScript.

## 6. `build/app.js` — the engine

Part 1: data access (`D`, `C10`, `C[iso]`, `FOCUS`), language (`LANG`, `t(ar, en)`, `cname`), number formatting (`fmt`, `sgn`, `pct`, `big`, `kb`), country helpers (`dens`, `gdppc`, `placesOf`, `rankBy`, `sum`, `median`), spherical geometry mirrored from `geo.py` (`ringSigned`, `polyArea`, `hav`, `dp`, `simplifyEgypt`), and the HTML fragments (`figs`, `formula`, `cap`, `concl`, `tbl`, `prov`).

Part 2: `EX` — the plain-language explanations for screens, charts and controls, as `[Arabic, English]` pairs with four fields each (`what`, `ana`, `where`, `why`).

Part 3: `INDEX` — the same four fields for each layer, keyed by layer code.

Charts: `svgLineCat` (line chart with a categorical x axis, used for the three scales), `svgBars`, `svgScatter`. All hand-written SVG, no library.

Part 4–5: the shell — `TABS`, `state`, hash routing (`#series/rivers`), `render()`.

Part 6: the map. `mapProj()` builds an equirectangular projection with the width corrected by the cosine of the middle latitude; `ringsPath()` turns rings into an SVG path; `svgMap()` draws the graticule, the countries, Egypt, lakes, rivers, cities (with a collision test for labels), airports and ports, in that order.

Part 7: the simplification screen. `origEgypt()` holds the baseline (the layer's own computed area and perimeter, so the whole app quotes one number for Egypt); `simplifyEgypt(tol)` runs Douglas–Peucker on the stored rings and returns points, area and perimeter; the screen shows a tolerance selector, a scale selector (converted with the quarter-millimetre rule), a reverse bisection on a target point count, and an overlay map of original against simplified.

Part 8: the analyses registry (`sec`, `ana`), the analyses screen (index, search, cards), the sources screen, CSV builders, event wiring, and `selfTest()`.

## 7. `build/ana/*.js` — the 51 analyses

Each file starts with `sec(id, ar, en)` and then a series of `ana({...})` calls:

```js
ana({
  sec: "area",                 // which section
  lays: ["ne_10m_admin_0_countries"],  // layers used, shown in the explanation
  t: ["العنوان", "Title"],
  s: ["سطر توضيحي", "One-line subtitle"],
  ex: { what: [ar, en], ana: [ar, en], why: [ar, en] },   // where: falls back to the layers
  run: function () {
    return {
      html: figs([...]) + tbl([...]),   // the computed figures
      f:    "formula with the real numbers",  // printed in a monospace block
      as:   "the assumption",                 // printed as a caption
      cn:   "the plain conclusion"            // printed in the green box
    };
  }
});
```

Rules the analyses follow:
- every number in `html`, `f` and `cn` is computed inside `run()` from the snapshot; nothing is typed in;
- each figure names its layer, scale or year;
- missing data is a gap with a name, never a zero and never an estimate;
- no causal language: the analyses describe, and where two numbers move together they say what that does and does not show.

Sections and files:
- `10-area.js` — 1–11 area and borders
- `20-people.js` — 12–23 population and cities
- `30-infra.js` — 24–33 infrastructure, water, administration
- `40-scale.js` — 34–42 scale and generalisation
- `50-region.js` — 43–49 regional comparison
- `60-limits.js` — 50–51 coverage audit and the outside check

## 8. `build/build.py` — assembly

Reads the snapshot, the shell, `app.js` and the six analysis files, replaces `/*__ANALYSES__*/` inside `app.js`, then `/*__DATA__*/` and `/*__APPJS__*/` inside the shell, and writes `app/Natural-Earth.html`. Prints the analysis-file count and the output size.

## 9. `verify.py` — the independent check

Does **not** read the snapshot and does **not** share code with the app:

1. reads the raw `.shp`/`.dbf` files again,
2. recomputes 44 figures with its own implementations (its own area function, its own Douglas–Peucker, its own point-in-polygon),
3. renders the app in headless Chrome with `#analyses`,
4. extracts each analysis card's text from the rendered DOM (longest match wins, because the app's own script also contains the card markup as a template),
5. looks for each recomputed number among the numbers printed in that card.

Writes `data/verification.json` and exits non-zero if anything does not match.

## 10. Adding an analysis

1. Pick the section file and append an `ana({...})` block.
2. Compute every figure inside `run()` from `C`, `PL`, `AP`, `PT`, `LK`, `RV`, `CO`, `RD`, `A1`, `UR`, `EXT`, `NB`, `GEO` or `D.audit`.
3. Write the formula with the real numbers, the assumption, and a plain conclusion.
4. Run `python3 build/build.py`, then `?selftest=1` in a browser, then `python3 verify.py` (add the new figure to `exp` so it is checked too).

## 9. Analyses added in edition 2 (52–101)

The analyses registry is unchanged: every analysis is one `ana({...})` call with `sec`, `lays`, `t` (title, AR/EN), `s` (subtitle), `ex` (the four-part plain explanation) and `run()`, which returns `{html, f, as, cn}` — the figures, the formula with the numbers substituted, the assumption and the conclusion. `build/build.py` concatenates the files in `build/ana/` in filename order, so a new section is a new file whose name sorts after the existing ones.

| File | Section | Analyses | What it needs from the snapshot |
|---|---|---|---|
| `70-world.js` | world | 52–61 | `C10` (pop, gdp, a10/a50/a110, cont, typ, py), `ST` |
| `72-cities.js` | cities | 62–71 | `PL.by`, `PL.egy`, `A1.egy`, `C10` |
| `74-net.js` | net | 72–81 | `AP.by`/`AP.major`, `PT.by`, `RD.geo`, `LK`, `RV`, `CO.by`, `D.audit` |
| `76-quality.js` | quality | 82–91 | `A1`, `UR`, `META.layers`, `C10` |
| `78-egypt.js` | egypt | 92–101 | `C10`, `EXT`, `A1.egy`, `PL.egy`, `CO.by` |

Two helpers were added at the top of `70-world.js` and are used by the later files: `grpSum(list, key, fn)` groups features and sums a field, and `totalArea(scale)` sums `a10`, `a50` or `a110` across every feature. `areaErr(scale)` in `76-quality.js` returns the per-feature absolute area error against 1:10m.

**Rule every new analysis follows:** no figure is typed into the text. Each one is computed inside `run()` from the snapshot and interpolated into the Arabic and English strings, so the same code prints the same number in both languages, and a change in the data changes the sentence with it.

## 10. The simulation screen (4 simulations)

`viewSimulate()` now returns four cards, all driven from `state.sim`:

| Card | Input | Measured | Projected | Reverse |
|---|---|---|---|---|
| 1. Simplification | `tolSel`, `scaleSel`, `targetIn` | the layer's own area and perimeter | area and length after Douglas–Peucker | tolerance for a target point count (bisection) |
| 2. Paper size | `scaleSel`, `paperIn` | the country's north–south and east–west extent | paper width and height in cm at that scale | the scale that fits a given page width |
| 3. Airports for a ratio | `airRatioIn`, `airCountIn` | airports in the layer and the ratio per million | airports needed at the target ratio | the ratio implied by a target count |
| 4. Area error between scales | `scaleSel`, `errTargetIn` | median errors measured at 1:50m and 1:110m | error at the chosen scale by log interpolation | the scale for a target error, refused when it falls outside the measured range |

Each card carries a `figs()` block whose notes say `measured` or `projected`, a `formula()` line with the numbers substituted, and a `concl()`. Nothing in card 2–4 writes to the snapshot or to any file: they are pure functions of the stored numbers.

## 11. Verification and self-test after edition 2

`verify.py` recomputes 85 figures from the raw shapefiles in `../shp` (downloaded again from `naciscdn.org` for this edition) and then searches for each one in the DOM that headless Chrome renders. The new block sits before `render_dom()` and extends the `exp` list with 41 figures from analyses 52–101; a fifth tuple element is a slack in the units of the figure, used where the app sums rounded integers and the script sums exact areas (world land totals, continental areas).

`selfTest()` (in `app.js`) now also clicks every analysis card's link button and every table-of-contents link, and counts `.formula`, `.cap` and `.concl` inside each card, so a card that loses its formula, assumption or conclusion shows up as a missing number instead of passing silently.
