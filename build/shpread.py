"""Minimal pure-Python ESRI shapefile reader (.shp + .dbf), no dependencies.

Supports polygon (5), polyline (3), point (1), multipoint (8) in their
un-Z, un-M variants. Returns dicts with 'geom' and attribute fields.
"""
import struct, os


def read_dbf(path, enc="utf-8"):
    with open(path, "rb") as f:
        buf = f.read()
    nrec = struct.unpack("<I", buf[4:8])[0]
    hlen = struct.unpack("<H", buf[8:10])[0]
    rlen = struct.unpack("<H", buf[10:12])[0]
    fields = []
    pos = 32
    while pos < hlen - 1:
        if buf[pos] == 0x0D:
            break
        name = buf[pos:pos + 11].split(b"\x00")[0].decode("latin-1").strip()
        ftype = chr(buf[pos + 11])
        flen = buf[pos + 16]
        fdec = buf[pos + 17]
        fields.append((name, ftype, flen, fdec))
        pos += 32
    recs = []
    for i in range(nrec):
        off = hlen + i * rlen
        rec = buf[off:off + rlen]
        if len(rec) < rlen:
            break
        vals = {}
        p = 1
        for name, ftype, flen, fdec in fields:
            raw = rec[p:p + flen].split(b"\x00")[0].decode(enc, "replace").strip()
            p += flen
            if ftype in ("N", "F"):
                if raw == "" or raw == "*":
                    vals[name] = None
                else:
                    try:
                        vals[name] = float(raw) if fdec else int(raw)
                    except ValueError:
                        vals[name] = None
            else:
                vals[name] = raw
        recs.append(vals)
    return fields, recs


def read_shp(path):
    with open(path, "rb") as f:
        buf = f.read()
    shapes = []
    pos = 100
    n = len(buf)
    while pos + 8 <= n:
        clen = struct.unpack(">i", buf[pos + 4:pos + 8])[0] * 2
        body = buf[pos + 8:pos + 8 + clen]
        pos += 8 + clen
        if len(body) < 4:
            break
        st = struct.unpack("<i", body[0:4])[0]
        if st == 0:
            shapes.append(None)
        elif st in (3, 5):  # polyline / polygon
            nparts, npts = struct.unpack("<ii", body[36:44])
            parts = list(struct.unpack("<%di" % nparts, body[44:44 + 4 * nparts]))
            o = 44 + 4 * nparts
            pts = []
            for i in range(npts):
                x, y = struct.unpack("<dd", body[o + 16 * i:o + 16 * i + 16])
                pts.append((x, y))
            rings = []
            for i, s in enumerate(parts):
                e = parts[i + 1] if i + 1 < nparts else npts
                rings.append(pts[s:e])
            shapes.append({"type": "polygon" if st == 5 else "line", "rings": rings})
        elif st == 1:
            x, y = struct.unpack("<dd", body[4:20])
            shapes.append({"type": "point", "x": x, "y": y})
        elif st == 8:
            npts = struct.unpack("<i", body[36:40])[0]
            pts = [struct.unpack("<dd", body[40 + 16 * i:40 + 16 * i + 16]) for i in range(npts)]
            shapes.append({"type": "points", "pts": pts})
        else:
            shapes.append(None)
    return shapes


def read_layer(dirpath, name):
    shp = os.path.join(dirpath, name + ".shp")
    dbf = os.path.join(dirpath, name + ".dbf")
    shapes = read_shp(shp)
    enc = "utf-8"
    cpg = os.path.join(dirpath, name + ".cpg")
    if os.path.exists(cpg):
        e = open(cpg, "rb").read().decode("ascii", "ignore").strip().lower()
        if e in ("1252", "latin1", "iso-8859-1"):
            enc = "latin-1"
    fields, recs = read_dbf(dbf, enc)
    out = []
    for i, s in enumerate(shapes):
        rec = recs[i] if i < len(recs) else {}
        out.append({"geom": s, "a": rec})
    return fields, out
