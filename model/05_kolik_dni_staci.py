"""Kolik dní měření stačí na rozvrh, a jakou část hlavních silnic pokrývají měřená místa.

Použití: uv run --with pandas --with shapely --with pyproj python -I 05_kolik_dni_staci.py <koren projektu>
"""
import sys, os, json
import numpy as np, pandas as pd
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from pyproj import Transformer

ROOT = sys.argv[1]
H = pd.read_csv(os.path.join(ROOT, "data/zpracovano/hodiny.csv"))
L = pd.read_csv(os.path.join(ROOT, "data/zpracovano/lokality.csv"))
KAP, PRAH = 1500.0, 0.15
H = H[H.dow < 4]  # pondělí až čtvrtek


def profil(h):
    return h.groupby(["lok", "hod"]).voz_h.median().unstack()


def pokles(v, prah=KAP * PRAH):
    for h in range(18, 24):
        if (v[h:24] < prah).all():
            return h
    return 24


test_dny = {d: g.pivot_table(index="lok", columns="hod", values="voz_h") for d, g in H[H.tyden == 4].groupby("datum")}


def vyhodnot(P):
    P = P.dropna()
    chyby, noc, tr, cas = [], [], [], []
    for d, T in test_dny.items():
        T = T.dropna()
        spol = P.index.intersection(T.index)
        p, t = P.loc[spol, range(24)].values, T.loc[spol, range(24)].values
        chyby.append(np.abs(p - t).sum() / t.sum())
        n = [22, 23, 0, 1, 2, 3, 4]
        noc.append(np.abs(p[:, n] - t[:, n]).sum() / t[:, n].sum())
        tr.append((np.digitize(p / KAP, [0.15, 0.45]) == np.digitize(t / KAP, [0.15, 0.45])).mean())
        m = t.max(axis=1) >= KAP * PRAH
        cas.append(np.mean([abs(pokles(a) - pokles(b)) <= 1 for a, b in zip(p[m], t[m])]))
    return 100 * np.mean(chyby), 100 * np.mean(noc), 100 * np.mean(tr), 100 * np.mean(cas), len(P)


print("Rozvrh postavený z N dní měření, test: každý jednotlivý listopadový den Po–Čt (9.–12. 11. 2026)")
print(f"{'měřeno':<44}{'chyba %':>9}{'v noci %':>10}{'stupeň %':>10}{'ztlumení ±1h %':>16}{'míst':>6}")
dny3 = sorted(H[H.tyden == 3].datum.unique())
var = {"1 den (průměr přes 4 možné dny v říjnu)": [[d] for d in dny3],
       "2 dny v říjnu": [dny3[:2], dny3[2:]],
       "4 dny (Po–Čt jeden týden v říjnu)": [dny3],
       "8 dní (září + říjen)": [sorted(H[H.tyden.isin([2, 3])].datum.unique())],
       "12 dní (červen + září + říjen)": [sorted(H[H.tyden.isin([1, 2, 3])].datum.unique())],
       "4 dny v červnu (o 5 měsíců dřív)": [sorted(H[H.tyden == 1].datum.unique())]}
for nazev, sady in var.items():
    r = np.array([vyhodnot(profil(H[H.datum.isin(s)])) for s in sady]).mean(axis=0)
    print(f"{nazev:<44}{r[0]:>9.1f}{r[1]:>10.1f}{r[2]:>10.1f}{r[3]:>16.1f}{r[4]:>6.0f}")
# hranice: jak moc se liší dva listopadové dny mezi sebou (níž se nedá dostat)
dd = sorted(test_dny)
r = np.array([vyhodnot(test_dny[a].reindex(columns=range(24))) for a in dd])
print(f"{'pro srovnání: jeden listopadový den proti ostatním':<44}{r[:,0].mean():>9.1f}{r[:,1].mean():>10.1f}{r[:,2].mean():>10.1f}{r[:,3].mean():>16.1f}   (zahrnuje i shodu sám se sebou)")

# pokrytí hlavních silnic měřenými místy
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
RANK = {"primary": 5, "primary_link": 5, "secondary": 4, "secondary_link": 4, "tertiary": 3, "tertiary_link": 3,
        "unclassified": 2, "residential": 1, "living_street": 1}
cx, cy = tk(17.2509, 49.5938)
okruh = Point(cx, cy).buffer(4500)  # zastavěné území města, přibližně
body = [Point(x, y) for x, y in zip(L.x, L.y)]
print("\nPokrytí silnic měřenými místy (do 4,5 km od Horního náměstí)")
for r_m in (250, 500):
    zona = unary_union([b.buffer(r_m) for b in body])
    radek = []
    for nazev, rr in (("silnice I. a II. třídy", (4, 5)), ("sběrné (III. třídy a hlavní městské)", (3,)), ("obytné a místní", (1, 2))):
        tot = cov = 0.0
        for e in json.load(open(os.path.join(ROOT, "data/raw/osm/silnice.json")))["elements"]:
            if RANK.get(e["tags"]["highway"]) not in rr or len(e.get("geometry", [])) < 2:
                continue
            c = LineString([tk(p["lon"], p["lat"]) for p in e["geometry"]]).intersection(okruh)
            tot += c.length
            cov += c.intersection(zona).length
        radek.append(f"{nazev}: {100 * cov / tot:.0f} % z {tot / 1000:.0f} km")
    print(f"  do {r_m} m od měřeného místa: " + "; ".join(radek))
