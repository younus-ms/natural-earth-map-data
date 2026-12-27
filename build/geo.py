"""Spherical geometry helpers, standard library only."""
import math

R = 6371.0088  # mean Earth radius, km


def hav(a, b):
    lon1, lat1 = a
    lon2, lat2 = b
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(min(1, math.sqrt(h)))


def line_len(pts):
    return sum(hav(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def ring_area(ring):
    """Signed spherical area of a ring, km^2 (positive for counter-clockwise)."""
    if len(ring) < 3:
        return 0.0
    total = 0.0
    for i in range(len(ring) - 1):
        lon1, lat1 = ring[i]
        lon2, lat2 = ring[i + 1]
        total += math.radians(lon2 - lon1) * (2 + math.sin(math.radians(lat1)) + math.sin(math.radians(lat2)))
    return abs(total * R * R / 2.0)


def ring_signed(ring):
    """Signed spherical area, km^2: positive for the outer orientation, negative for holes."""
    if len(ring) < 3:
        return 0.0
    total = 0.0
    for i in range(len(ring) - 1):
        lon1, lat1 = ring[i]
        lon2, lat2 = ring[i + 1]
        total += math.radians(lon2 - lon1) * (2 + math.sin(math.radians(lat1)) + math.sin(math.radians(lat2)))
    return total * R * R / 2.0


def poly_area(rings):
    """Area of a feature: sum the signed ring areas, so extra rings (islands)
    add and holes subtract. Treating every extra ring as a hole makes
    multipart countries wrong (Indonesia came out negative)."""
    if not rings:
        return 0.0
    return abs(sum(ring_signed(r) for r in rings))


def in_ring(ring, lon, lat):
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if ((yi > lat) != (yj > lat)) and (lon < (xj - xi) * (lat - yi) / (yj - yi + 1e-15) + xi):
            inside = not inside
        j = i
    return inside


def in_feature(geom, lon, lat):
    if not geom:
        return False
    if geom["type"] == "point":
        return geom["x"] == lon and geom["y"] == lat
    hits = False
    for r in geom["rings"]:
        if in_ring(r, lon, lat):
            hits = not hits
    return hits


def bbox(geom):
    xs, ys = [], []
    if geom["type"] == "point":
        return (geom["x"], geom["y"], geom["x"], geom["y"])
    for r in geom["rings"]:
        for x, y in r:
            xs.append(x)
            ys.append(y)
    return (min(xs), min(ys), max(xs), max(ys))


def dp(pts, tol_km):
    """Douglas-Peucker, tolerance in km, distances measured with haversine."""
    if len(pts) < 3:
        return pts[:]
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1:
            continue
        best, idx = -1.0, -1
        pa, pb = pts[a], pts[b]
        for i in range(a + 1, b):
            d = _seg_dist(pts[i], pa, pb)
            if d > best:
                best, idx = d, i
        if best > tol_km:
            keep[idx] = True
            stack.append((a, idx))
            stack.append((idx, b))
    return [p for p, k in zip(pts, keep) if k]


def _seg_dist(p, a, b):
    """Approximate distance (km) from point p to segment a-b in lon/lat space."""
    # local equirectangular projection around p
    lat0 = math.radians(p[1])
    kx = math.cos(lat0) * 111.32
    ky = 110.57
    px, py = p[0] * kx, p[1] * ky
    ax, ay = a[0] * kx, a[1] * ky
    bx, by = b[0] * kx, b[1] * ky
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def seg_len_inside(pts, geom):
    """Length of a line (list of points) whose midpoints fall inside a polygon."""
    total = 0.0
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        mid = ((a[0] + b[0]) / 2.0, (a[1] + b[1]) / 2.0)
        if in_feature(geom, mid[0], mid[1]):
            total += hav(a, b)
    return total
