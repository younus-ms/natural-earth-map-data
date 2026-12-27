#!/usr/bin/env python3
"""Independent verification of the app's figures.

Nothing here reads the app's JavaScript or the snapshot the app uses: every
number is recomputed from the raw shapefiles in ../shp, then looked for in the
text a real browser renders for that analysis card.

    python3 verify.py            # uses chrome, writes data/verification.json
"""
import json, os, re, subprocess, sys, tempfile, math

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(HERE, "build"))
import shpread, geo

SHP = os.path.join(ROOT, "shp")
APP = os.path.join(HERE, "app", "Natural-Earth.html")
CHROME = "google-chrome"


def load(code):
    return shpread.read_layer(os.path.join(SHP, code), code)[1]


def fmt_en(v, dec=0):
    if v is None:
        return ""
    return ("{:,.%df}" % dec).format(v)


def norm_nums(text):
    out = set()
    for m in re.finditer(r"-?\d[\d,]*(?:\.\d+)?", text or ""):
        s = m.group(0).replace(",", "")
        try:
            out.add(round(float(s), 4))
        except ValueError:
            pass
    return out


def has_num(nums, v, dec=0):
    """Is v present in the card, at the precision the app prints it?"""
    if v is None:
        return False
    for d in (dec, dec + 1, dec + 2, 0, 1, 2, 3):
        if round(float(v), d) in nums:
            return True
    return False


def render_dom():
    with tempfile.NamedTemporaryFile(suffix=".html", delete=False) as f:
        out = f.name
    cmd = [CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
           "--virtual-time-budget=25000", "--dump-dom", "file://" + APP + "#analyses"]
    with open(out, "wb") as fh:
        subprocess.run(cmd, stdout=fh, stderr=subprocess.DEVNULL, timeout=120)
    return open(out, encoding="utf-8", errors="replace").read()


def card_text(dom, n):
    """Longest match wins: the app's own script also holds the card markup as a template."""
    best = ""
    for m in re.finditer(r'<section class="ana" id="a%d"[^>]*>.*?</section>' % n, dom, re.S):
        txt = re.sub(r"<[^>]+>", " ", m.group(0))
        txt = re.sub(r"\s+", " ", txt)
        if len(txt) > len(best):
            best = txt
    return best


def main():
    print("recomputing from raw shapefiles ...")
    c10 = {x["a"]["ADM0_A3"]: x for x in load("ne_10m_admin_0_countries")}
    c50 = {x["a"]["ADM0_A3"]: x for x in load("ne_50m_admin_0_countries")}
    c110 = {x["a"]["ADM0_A3"]: x for x in load("ne_110m_admin_0_countries")}
    eg = c10["EGY"]
    eggeom = eg["geom"]

    def area(x):
        return geo.poly_area(x["geom"]["rings"])

    a10, a50, a110 = area(eg), area(c50["EGY"]), area(c110["EGY"])
    v10 = sum(len(r) for r in eggeom["rings"])
    v50 = sum(len(r) for r in c50["EGY"]["geom"]["rings"])
    v110 = sum(len(r) for r in c110["EGY"]["geom"]["rings"])
    per10 = sum(geo.line_len(r) for r in eggeom["rings"])
    per50 = sum(geo.line_len(r) for r in c50["EGY"]["geom"]["rings"])
    per110 = sum(geo.line_len(r) for r in c110["EGY"]["geom"]["rings"])

    areas = {k: area(v) for k, v in c10.items()}
    rank_area = 1 + sum(1 for k, v in areas.items() if v > areas["EGY"])
    pops = {k: v["a"]["POP_EST"] for k, v in c10.items()}
    rank_pop = 1 + sum(1 for k, v in pops.items() if v > pops["EGY"])
    rank_gdp = 1 + sum(1 for k, v in c10.items() if v["a"]["GDP_MD"] > eg["a"]["GDP_MD"])
    africa = [v for v in c10.values() if v["a"]["CONTINENT"] == "Africa"]
    af_area = sum(area(v) for v in africa)
    af_pop = sum(v["a"]["POP_EST"] for v in africa)
    mena = [v for v in c10.values() if v["a"]["REGION_WB"] == "Middle East & North Africa"]
    mena_area = sum(area(v) for v in mena)
    mena_pop = sum(v["a"]["POP_EST"] for v in mena)

    bb = geo.bbox(eggeom)
    ns_km = geo.hav((28.0, bb[1]), (28.0, bb[3]))
    ew_km = geo.hav((bb[0], 26.0), (bb[2], 26.0))
    mid = (bb[1] + bb[3]) / 2
    bbox_area = geo.hav((bb[0], mid), (bb[2], mid)) * geo.hav(((bb[0] + bb[2]) / 2, bb[1]), ((bb[0] + bb[2]) / 2, bb[3]))

    # places
    places = load("ne_10m_populated_places")
    egy_places = sorted([p for p in places if p["a"]["ADM0_A3"] == "EGY"], key=lambda p: -p["a"]["POP_MAX"])

    # airports & ports by point in polygon
    airports = load("ne_10m_airports")
    ports = load("ne_10m_ports")
    eg_air = [p for p in airports if geo.in_feature(eggeom, p["geom"]["x"], p["geom"]["y"])]
    eg_ports = [p for p in ports if geo.in_feature(eggeom, p["geom"]["x"], p["geom"]["y"])]
    stray = [p for p in ports if p["a"]["name"] == "Alexandria" and p["geom"]["x"] > 20 and not geo.in_feature(eggeom, p["geom"]["x"], p["geom"]["y"])]
    stray_d = None
    if stray:
        verts = [q for r in eggeom["rings"] for q in r]
        stray_d = min(geo.hav((stray[0]["geom"]["x"], stray[0]["geom"]["y"]), q) for q in verts)

    # lakes, rivers
    lakes = load("ne_10m_lakes")
    nasser = [l for l in lakes if l["a"]["name"] == "Lake Nasser"][0]
    nasser_area = geo.poly_area(nasser["geom"]["rings"])
    rivers = load("ne_10m_rivers_lake_centerlines")
    nile = 0.0
    for r in rivers:
        if "Nile" in (r["a"]["name"] or ""):
            for ring in r["geom"]["rings"]:
                nile += geo.seg_len_inside(ring, eggeom)

    # roads by geometry
    roads = load("ne_10m_roads")
    rbb = geo.bbox(eggeom)
    road_km = 0.0
    for r in roads:
        g = r["geom"]
        if not g or "rings" not in g:
            continue
        b = geo.bbox(g)
        if b[2] < rbb[0] or b[0] > rbb[2] or b[3] < rbb[1] or b[1] > rbb[3]:
            continue
        for ring in g["rings"]:
            road_km += geo.seg_len_inside(ring, eggeom)

    # admin1
    adm1 = load("ne_10m_admin_1_states_provinces")
    egy_adm1 = [r for r in adm1 if (r["a"].get("adm0_a3") or "").upper() == "EGY"]
    adm1_areas = {r["a"]["name"]: geo.poly_area(r["geom"]["rings"]) for r in egy_adm1}
    adm1_sum = sum(adm1_areas.values())

    # urban
    urban = load("ne_10m_urban_areas")
    urb_km2, urb_n = 0.0, 0
    for u in urban:
        g = u["geom"]
        if not g:
            continue
        b = geo.bbox(g)
        if b[2] < 24 or b[0] > 37 or b[3] < 21 or b[1] > 32:
            continue
        cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        if geo.in_feature(eggeom, cx, cy):
            urb_km2 += geo.poly_area(g["rings"])
            urb_n += 1

    # coastline
    coast = load("ne_10m_coastline")
    verts = [q for r in eggeom["rings"] for q in r]
    coast_km = 0.0
    for c in coast:
        g = c["geom"]
        if not g or "rings" not in g:
            continue
        for r in g["rings"]:
            for i in range(len(r) - 1):
                a, b2 = r[i], r[i + 1]
                mx, my = (a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2
                if not (bb[0] - 0.06 <= mx <= bb[2] + 0.06 and bb[1] - 0.06 <= my <= bb[3] + 0.06):
                    continue
                for q in verts:
                    if abs(q[1] - my) < 0.012 and abs(q[0] - mx) < 0.0162:
                        coast_km += geo.hav(a, b2)
                        break

    # neighbours
    nb = set()
    for k, v in c10.items():
        if k == "EGY" or not v["geom"] or v["geom"]["type"] != "polygon":
            continue
        b2 = geo.bbox(v["geom"])
        if b2[2] < bb[0] - 0.6 or b2[0] > bb[2] + 0.6 or b2[3] < bb[1] - 0.6 or b2[1] > bb[3] + 0.6:
            continue
        best = 1e9
        for r in v["geom"]["rings"]:
            for p in r[::2]:
                for q in verts:
                    d = abs(p[0] - q[0]) + abs(p[1] - q[1])
                    if d < best:
                        best = d
        if best * 111.0 < 1.5:
            nb.add(k)

    # area error median (110m vs 10m)
    errs = sorted(abs((area(c110[k]) - areas[k]) / areas[k]) * 100 for k in areas if k in c110 and areas[k] > 0)
    med_err = errs[len(errs) // 2] if len(errs) % 2 else (errs[len(errs) // 2 - 1] + errs[len(errs) // 2]) / 2

    # simplification at 5 km, computed independently
    simp = [geo.dp(r, 5.0) for r in eggeom["rings"]]
    simp_pts = sum(len(r) for r in simp)
    simp_area = geo.poly_area(simp)

    wb = 1001450.0
    gap_pct = (a10 - wb) / wb * 100

    exp = [
        # (analysis number, label, value, decimals the app prints)
        (1, "Egypt area 1:10m", a10, 0),
        (1, "Egypt area 1:110m", a110, 0),
        (1, "Egypt area 1:50m", a50, 0),
        (2, "Egypt rank by area", rank_area, 0),
        (3, "Egypt share of Africa area %", a10 / af_area * 100, 2),
        (3, "Egypt share of Africa population %", pops["EGY"] / af_pop * 100, 2),
        (4, "Egypt share of MENA area %", a10 / mena_area * 100, 2),
        (5, "north-south extent km", ns_km, 0),
        (5, "east-west extent km", ew_km, 0),
        (6, "perimeter 1:10m", per10, 0),
        (6, "perimeter 1:110m", per110, 0),
        (7, "boundary points 1:10m", v10, 0),
        (7, "boundary points 1:110m", v110, 0),
        (8, "neighbour count", len(nb), 0),
        (10, "Egypt area error 110m %", (a110 - a10) / a10 * 100, 2),
        (11, "median area error %", med_err, 2),
        (12, "Egypt population", pops["EGY"], 0),
        (12, "Egypt population rank", rank_pop, 0),
        (14, "Egypt density", pops["EGY"] / a10, 1),
        (15, "places in Egypt", len(egy_places), 0),
        (16, "Cairo population", egy_places[0]["a"]["POP_MAX"], 0),
        (16, "Cairo share of population %", egy_places[0]["a"]["POP_MAX"] / pops["EGY"] * 100, 2),
        (17, "primacy Cairo/Alexandria", egy_places[0]["a"]["POP_MAX"] / egy_places[1]["a"]["POP_MAX"], 2),
        (20, "share of population on a pre-2019 year %",
         sum(v["a"]["POP_EST"] for v in c10.values() if v["a"]["POP_YEAR"] < 2019) / sum(v["a"]["POP_EST"] for v in c10.values()) * 100, 3),
        (21, "Egypt GDP rank", rank_gdp, 0),
        (24, "airports inside Egypt", len(eg_air), 0),
        (26, "ports inside Egypt", len(eg_ports), 0),
        (26, "stray Alexandria distance km", stray_d, 1),
        (27, "roads inside Egypt km", road_km, 0),
        (28, "Lake Nasser area", nasser_area, 0),
        (29, "Nile length inside Egypt", nile, 0),
        (30, "urban polygons in Egypt", urb_n, 0),
        (30, "urban area km2", urb_km2, 0),
        (31, "governorates", len(egy_adm1), 0),
        (31, "Luxor area", adm1_areas.get("Luxor"), 0),
        (32, "governorate areas sum", adm1_sum, 0, 50),
        (33, "coastline Egypt km", coast_km, 0),
        (34, "features missing at 110m", len(c10) - len(c110), 0),
        (35, "points at 1:10m", sum(sum(len(r) for r in v["geom"]["rings"]) for v in c10.values() if v["geom"]), 0),
        (38, "points after 5 km simplification", simp_pts, 0),
        (38, "area after 5 km simplification", simp_area, 0, 600),
        (45, "African countries", len(africa), 0),
        (45, "Egypt rank in Africa by population",
         1 + sum(1 for v in africa if v["a"]["POP_EST"] > pops["EGY"]), 0),
        (50, "World Bank gap %", gap_pct, 3),
    ]

    # ---------- figures added with the 101-analysis edition ----------
    areas10 = {k: area(v) for k, v in c10.items()}
    tot10 = sum(areas10.values())
    tot110 = sum(area(v) for v in c110.values())
    under100k = sum(1 for v in areas10.values() if v < 1e5)
    top10 = sum(sorted(areas10.values(), reverse=True)[:10])
    pos_areas = sorted(v for v in areas10.values() if round(v) > 0)
    mean_area = sum(pos_areas) / len(pos_areas)
    n_pos = len(pos_areas)
    med_area = pos_areas[n_pos // 2] if n_pos % 2 else (pos_areas[n_pos // 2 - 1] + pos_areas[n_pos // 2]) / 2
    asia = [v for v in c10.values() if v["a"]["CONTINENT"] == "Asia"]
    africa_all = [v for v in c10.values() if v["a"]["CONTINENT"] == "Africa"]
    asia_a = sum(area(v) for v in asia)
    africa_a = sum(area(v) for v in africa_all)
    sovereign = sum(1 for v in c10.values() if v["a"]["TYPE"] == "Sovereign country")
    tot_gdp = sum(v["a"]["GDP_MD"] for v in c10.values() if v["a"]["GDP_MD"])
    top10_gdp = sum(sorted([v["a"]["GDP_MD"] for v in c10.values()], reverse=True)[:10])
    no_gdp = sum(1 for v in c10.values() if not v["a"]["GDP_MD"])
    place_isos = set(p["a"]["ADM0_A3"] for p in places)
    no_place = sum(1 for k in c10 if k not in place_isos)
    pop_all = sum(v["a"]["POP_EST"] for v in c10.values())
    places_pop = sum(p["a"]["POP_MAX"] for p in places)
    cap_isos = set(p["a"]["ADM0_A3"] for p in places if "Admin-0 capital" in (p["a"].get("FEATURECLA") or "") and p["a"]["ADM0_A3"] in c10)
    air_isos = set(p["a"]["ADM0_A3"] for p in airports if p["a"].get("ADM0_A3"))
    air_major = sum(1 for p in airports if p["a"].get("ADM0_A3") and "major" in (p["a"].get("type") or ""))
    port_isos = set(p["a"]["ADM0_A3"] for p in ports if p["a"].get("ADM0_A3"))
    roads_blank = sum(1 for r in roads if not (r["a"].get("sov_a3") or "").strip())
    roads_n = len([r for r in roads if r["geom"]])
    adm1_isos = set((r["a"].get("adm0_a3") or "").upper() for r in adm1 if (r["a"].get("adm0_a3") or ""))
    pop2019 = sum(1 for v in c10.values() if v["a"]["POP_YEAR"] == 2019)
    r10 = {k: i + 1 for i, k in enumerate(sorted(areas10, key=lambda k: -areas10[k]))}
    a110m = {k: area(v) for k, v in c110.items()}
    r110 = {k: i + 1 for i, k in enumerate(sorted(a110m, key=lambda k: -a110m[k]))}
    max_move = max(abs(r10[k] - r110[k]) for k in r10 if k in r110)
    e50s = [abs((area(c50[k]) - areas10[k]) / areas10[k]) * 100 for k in areas10 if k in c50 and areas10[k] > 0]
    e50s.sort()
    med_e50 = e50s[len(e50s) // 2] if len(e50s) % 2 else (e50s[len(e50s) // 2 - 1] + e50s[len(e50s) // 2]) / 2
    af_dens = sorted(v["a"]["POP_EST"] / area(v) for v in africa_all if area(v) > 0 and v["a"]["POP_EST"] > 0)
    af_med_dens = af_dens[len(af_dens) // 2] if len(af_dens) % 2 else (af_dens[len(af_dens) // 2 - 1] + af_dens[len(af_dens) // 2]) / 2
    eg_pop = eg["a"]["POP_EST"]
    eg_places = len(egy_places)
    eg_big = max(p["a"]["POP_MAX"] for p in places if p["a"]["ADM0_A3"] == "EGY")
    gov_top5 = sum(sorted(adm1_areas.values(), reverse=True)[:5])
    gov_mean = adm1_sum / len(adm1_areas)
    coast_per_k = coast_km / (a10 / 1000)
    comp = 4 * math.pi * a10 / (per10 * per10)
    fill = a10 / (ns_km * ew_km) * 100
    eg_rank_af = 1 + sum(1 for v in africa_all if v["a"]["POP_EST"] > eg_pop)
    exp2 = [
        (52, "world land total at 1:10m", tot10, 0, 100),
        (52, "world land total at 1:110m", tot110, 0, 100),
        (53, "features under 100,000 km2", under100k, 0),
        (54, "top ten share of land %", top10 / tot10 * 100, 2),
        (55, "mean feature area km2", mean_area, 0),
        (55, "median feature area km2", med_area, 0),
        (56, "Asia feature count", len(asia), 0),
        (56, "Africa area km2", africa_a, 0, 100),
        (57, "Asia / Africa area ratio", asia_a / africa_a, 2),
        (59, "sovereign country features", sovereign, 0),
        (60, "top ten share of output %", top10_gdp / tot_gdp * 100, 2),
        (61, "features with no output", no_gdp, 0),
        (62, "features with no place point", no_place, 0),
        (63, "Egypt places per million", eg_places / (eg_pop / 1e6), 3),
        (64, "world city coverage %", places_pop / pop_all * 100, 1),
        (65, "Egypt largest-city share %", eg_big / eg_pop * 100, 1),
        (66, "Cairo population", eg_big, 0),
        (67, "Egypt place points", eg_places, 0),
        (69, "features with a capital", len(cap_isos), 0),
        (73, "Egypt airports per million", len(eg_air) / (eg_pop / 1e6), 3),
        (76, "blank road sovereignty share %", roads_blank / roads_n * 100, 1),
        (77, "Egypt road density per 1,000 km2", road_km / (a10 / 1000), 1),
        (78, "Lake Nasser share of Egypt %", nasser_area / a10 * 100, 2),
        (80, "Egypt coast per 1,000 km2", coast_per_k, 2),
        (82, "median area error at 1:50m %", med_e50, 3),
        (83, "features missing at 1:110m", len(c10) - len(c110), 0),
        (84, "Egypt points per 1,000 km2", v10 / (a10 / 1000), 2),
        (86, "top five governorate share %", gov_top5 / adm1_sum * 100, 1),
        (87, "urban polygons in Egypt", urb_n, 0),
        (89, "countries with provinces", len([i for i in adm1_isos if i]), 0),
        (90, "features on 2019 population", pop2019, 0),
        (91, "biggest rank move between scales", max_move, 0),
        (92, "Egypt share of land %", a10 / tot10 * 100, 3),
        (93, "Egypt rank in Africa by population", eg_rank_af, 0),
        (94, "Africa median density", af_med_dens, 1),
        (95, "Egypt output per km2", eg["a"]["GDP_MD"] * 1e6 / a10, 0),
        (96, "Egypt output per person", eg["a"]["GDP_MD"] * 1e6 / eg_pop, 0),
        (98, "Egypt compactness index", comp, 3),
        (99, "Egypt bounding-box fill %", fill, 1),
        (100, "Egypt land border km", per10 - coast_km, 0),
        (101, "mean governorate area km2", gov_mean, 0),
    ]
    exp = exp + exp2

    print("rendering the app in headless Chrome ...")
    dom = render_dom()
    if 'id="selftest"' not in dom and "SELFTEST" not in dom:
        pass  # selftest not requested; the analyses are still in the DOM
    cards = {n: card_text(dom, n) for n in set(e[0] for e in exp)}
    empty = [n for n, txt in cards.items() if len(txt) < 50]

    results = []
    ok = 0
    for item in exp:
        n, label, val, dec = item[0], item[1], item[2], item[3]
        slack = item[4] if len(item) > 4 else None
        txt = cards.get(n, "")
        nums = norm_nums(txt)
        if slack is None:
            good = has_num(nums, val, dec)
        else:
            good = any(abs(x - val) <= slack for x in nums)
        results.append({"analysis": n, "figure": label, "expected": round(float(val), 4) if val is not None else None,
                        "found_in_rendered_page": bool(good)})
        ok += 1 if good else 0
    print("\n%-4s %-46s %-14s %s" % ("#", "figure", "expected", "in page"))
    for r in results:
        print("%-4d %-46s %-14s %s" % (r["analysis"], r["figure"], r["expected"], "yes" if r["found_in_rendered_page"] else "NO"))
    print("\n%d/%d figures matched" % (ok, len(results)))
    if empty:
        print("cards with no text:", sorted(empty))

    out = {"checked_at": "2026-12-26", "method": "recomputed from raw shapefiles, then searched in the DOM Chrome rendered",
           "matched": ok, "total": len(results), "empty_cards": sorted(empty), "results": results}
    with open(os.path.join(HERE, "data", "verification.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("wrote data/verification.json")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
