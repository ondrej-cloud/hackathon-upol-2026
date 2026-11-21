"""Vyřízne síť ulic pro zadaná města z výřezu OSM pro celé Česko (Geofabrik, .osm.pbf).
Výstup má stejný tvar jako odpověď Overpass API: osm_<mesto>.json s prvky {id, tags, geometry:[{lat, lon}]}.

Použití: uv run --with osmium python -I 12a_vyrez_osm.py <czech-republic.osm.pbf> <mesta.txt> <out_dir>
"""
import sys, json, os
import osmium

pbf, mesta_f, out = sys.argv[1:4]
HW = {"motorway", "trunk", "motorway_link", "trunk_link", "primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link",
      "unclassified", "residential", "living_street"}
mesta = []
for l in open(mesta_f, encoding="utf8"):
    n, la, lo, dla, dlo = l.split()
    la, lo, dla, dlo = map(float, (la, lo, dla, dlo))
    mesta.append((n, la - dla, lo - dlo, la + dla, lo + dlo))
res = {m[0]: [] for m in mesta}
fp = osmium.FileProcessor(pbf).with_locations().with_filter(osmium.filter.KeyFilter("highway"))
n = 0
for o in fp:
    if not o.is_way() or o.tags.get("highway") not in HW:
        continue
    try:
        pts = [(nd.lat, nd.lon) for nd in o.nodes if nd.location.valid()]
    except Exception:
        continue
    if len(pts) < 2:
        continue
    for jm, s, w, nn, e in mesta:
        if any(s <= la <= nn and w <= lo <= e for la, lo in (pts[0], pts[-1])):
            res[jm].append({"type": "way", "id": o.id, "tags": {t.k: t.v for t in o.tags}, "geometry": [{"lat": la, "lon": lo} for la, lo in pts]})
    n += 1
for jm, el in res.items():
    json.dump({"elements": el}, open(os.path.join(out, f"osm_{jm}.json"), "w"))
    print(jm, len(el), "úseků")
print("silničních úseků v Česku:", n)
