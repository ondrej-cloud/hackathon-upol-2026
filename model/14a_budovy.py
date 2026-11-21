"""Z výřezu OSM pro Česko vytáhne pro Olomouc: budovy, parkoviště, plochy obchodu a výroby a účelové komunikace.

Použití: uv run --with osmium --with pyproj --with shapely python -I 14a_budovy.py <czech-republic.osm.pbf> <out_dir>
"""
import sys, json, os
import osmium
from pyproj import Transformer
from shapely.geometry import Polygon

pbf, out = sys.argv[1:3]
S, W, N, E = 49.545, 17.19, 49.635, 17.33
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
bud, park, plochy, ucel = [], [], [], []
fp = osmium.FileProcessor(pbf).with_locations().with_filter(osmium.filter.KeyFilter("building", "amenity", "landuse", "highway"))
for o in fp:
    if not o.is_way():
        continue
    tg = o.tags
    try:
        pts = [(nd.lon, nd.lat) for nd in o.nodes if nd.location.valid()]
    except Exception:
        continue
    if len(pts) < 2 or not (S <= pts[0][1] <= N and W <= pts[0][0] <= E):
        continue
    hw = tg.get("highway")
    if hw in ("service", "pedestrian", "track"):
        ucel.append({"hw": hw, "service": tg.get("service", ""), "xy": [tk(*p) for p in pts]})
        continue
    if len(pts) < 4 or pts[0] != pts[-1]:
        continue
    poly = Polygon([tk(*p) for p in pts])
    if not poly.is_valid or poly.area < 5:
        continue
    c = poly.centroid
    zaz = {"x": round(c.x, 1), "y": round(c.y, 1), "m2": round(poly.area, 1)}
    if tg.get("building"):
        zaz.update(typ=tg.get("building"), patra=tg.get("building:levels", ""), amenity=tg.get("amenity", ""), shop=tg.get("shop", ""))
        bud.append(zaz)
    elif tg.get("amenity") == "parking":
        zaz.update(access=tg.get("access", ""), druh=tg.get("parking", ""), kapacita=tg.get("capacity", ""))
        park.append(zaz)
    elif tg.get("landuse") in ("retail", "commercial", "industrial", "residential"):
        zaz.update(typ=tg.get("landuse")); plochy.append(zaz)
for nazev, d in (("budovy", bud), ("parkoviste", park), ("plochy", plochy), ("ucelove", ucel)):
    json.dump(d, open(os.path.join(out, f"olomouc_{nazev}.json"), "w"))
    print(nazev, len(d))
