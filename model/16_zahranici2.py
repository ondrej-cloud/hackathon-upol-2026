"""Zahraniční přenos s bohatšími vstupy: kromě role ulice v síti i budovy, parkoviště, obchody a spádové oblasti (vše z OSM).

1. Toronto + 9 britských měst: z výřezů OSM vytáhne budovy a parkoviště, spočítá stejné proměnné jako pro Olomouc.
2. Kontrola v Torontu: pomůžou budovy a parkoviště proti samotné síti?
3. Přenosový model -> další proměnná pro Olomouc, stejný test jako dřív.

Použití: uv run --with pandas --with osmium --with shapely --with pyproj --with scipy --with scikit-learn python -I 16_zahranici2.py <koren>
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, zipfile, warnings
import numpy as np, pandas as pd
from shapely.geometry import Polygon
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import dijkstra
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import LassoCV, HuberRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import GroupKFold
from spolecne import nacti_sit, pruchodnost, vlastnosti, UNI, graf, cislo

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw"); ZP = os.path.join(ROOT, "data", "zpracovano"); SV = os.path.join(RAW, "prenos", "svet"); PR = os.path.join(RAW, "prenos")
MESTA = {"Toronto": (43.685, -79.41, 0.065, 0.10, 32617), "Cambridge": (52.2053, 0.1218, 0.06, 0.10, 27700), "Bristol": (51.4545, -2.5879, 0.06, 0.10, 27700),
         "Leeds": (53.8008, -1.5491, 0.06, 0.10, 27700), "Sheffield": (53.3811, -1.4701, 0.06, 0.10, 27700), "Liverpool": (53.4084, -2.9916, 0.06, 0.10, 27700),
         "Manchester": (53.4808, -2.2426, 0.06, 0.10, 27700), "Edinburgh": (55.9533, -3.1883, 0.06, 0.11, 27700), "Glasgow": (55.8642, -4.2518, 0.06, 0.11, 27700),
         "Birmingham": (52.4862, -1.8904, 0.06, 0.10, 27700)}
NEOBYT = {"industrial", "retail", "commercial", "garage", "garages", "shed", "school", "church", "hospital", "office", "warehouse", "supermarket",
          "kindergarten", "university", "public", "service", "roof", "hut", "greenhouse", "carport", "civic", "hotel", "train_station", "transportation",
          "sports_hall", "stadium", "college", "government", "kiosk", "chapel", "cathedral", "farm_auxiliary", "barn", "hangar", "parking", "ruins", "construction"}
PATRA = {"apartments": 5, "residential": 4, "dormitory": 5, "house": 2, "detached": 2, "semidetached_house": 2, "terrace": 2, "yes": 2.5, "hotel": 4, "office": 4,
         "commercial": 2, "retail": 1.5, "supermarket": 1, "industrial": 1, "warehouse": 1, "school": 3, "university": 4, "hospital": 4}
F2 = ["fa_150", "fa_400", "fares_150", "fares_400", "fanon_400", "park_100", "park_250", "shop_250", "bud_150",
      "spad3_res", "spad3_non", "spad3_park", "spad4_res", "spad4_non", "spad4_park"]


def extra_z_pbf(mesto, tk):
    """Budovy, parkoviště a obchody z výřezu OSM (v promítnutých souřadnicích města)."""
    out = os.path.join(SV, f"extra_{mesto}.json")
    if os.path.exists(out):
        return json.load(open(out))
    import osmium
    la, lo, dla, dlo, _ = MESTA[mesto]; bud, park, shop = [], [], []
    for o in osmium.FileProcessor(os.path.join(SV, f"{mesto}.osm.pbf")).with_locations().with_filter(osmium.filter.KeyFilter("building", "amenity", "shop")):
        tg = o.tags
        if o.is_node():
            if tg.get("shop") and abs(o.location.lat - la) <= dla and abs(o.location.lon - lo) <= dlo:
                shop.append(list(tk(o.location.lon, o.location.lat)))
            continue
        if not o.is_way():
            continue
        try:
            pts = [(nd.lon, nd.lat) for nd in o.nodes if nd.location.valid()]
        except Exception:
            continue
        if len(pts) < 4 or pts[0] != pts[-1] or not (abs(pts[0][1] - la) <= dla and abs(pts[0][0] - lo) <= dlo):
            continue
        poly = Polygon([tk(*p) for p in pts])
        if not poly.is_valid or poly.area < 20:
            continue
        c = poly.centroid
        if tg.get("building"):
            t = tg.get("building"); pat = cislo(tg.get("building:levels"))
            pat = pat if pat == pat and 0 < pat < 60 else PATRA.get(t, 2)
            obyt = t not in NEOBYT and not tg.get("amenity") and not tg.get("shop")
            bud.append([round(c.x, 1), round(c.y, 1), round(poly.area * pat, 1), int(obyt)])
            if tg.get("shop"):
                shop.append([c.x, c.y])
        elif tg.get("amenity") == "parking" and tg.get("access") not in ("private", "no") and poly.area >= 60:
            park.append([round(c.x, 1), round(c.y, 1), round(poly.area, 1)])
    d = {"bud": bud, "park": park, "shop": shop}
    json.dump(d, open(out, "w"))
    return d


def extra_olomouc(tk):
    B = pd.DataFrame(json.load(open(os.path.join(RAW, "osm", "olomouc_budovy.json")))); B = B[B.m2 >= 20]
    pat = [cislo(p) if cislo(p) == cislo(p) and 0 < cislo(p) < 60 else PATRA.get(t, 2) for p, t in zip(B.patra, B.typ)]
    obyt = (~B.typ.isin(NEOBYT) & (B.amenity == "") & (B.shop == "")).astype(int)
    bud = np.column_stack([B.x, B.y, B.m2 * np.array(pat), obyt]).tolist()
    P = pd.DataFrame(json.load(open(os.path.join(RAW, "osm", "olomouc_parkoviste.json")))); P = P[(P.m2 >= 60) & ~P.access.isin(["private", "no"])]
    shop = B.loc[B.shop != "", ["x", "y"]].values.tolist()
    for e in json.load(open(os.path.join(RAW, "osm", "poi.json")))["elements"]:
        if e.get("tags", {}).get("shop") and e.get("lat"):
            shop.append(list(tk(e["lon"], e["lat"])))
    return {"bud": bud, "park": P[["x", "y", "m2"]].values.tolist(), "shop": shop}


def priprav(S, ex):
    """Váhy na uzlech sítě a spádové zatížení úseků; vrací funkci, která pro bod a jeho úseky dá proměnné F2."""
    NN, NE, XY = S["NN"], S["NE"], S["XY"]
    lok = np.where(S["node_rank"] <= 3)[0]; kd = cKDTree(XY[lok])
    Bd = np.array(ex["bud"]) if ex["bud"] else np.zeros((0, 4)); Pk = np.array(ex["park"]) if ex["park"] else np.zeros((0, 3)); Sh = np.array(ex["shop"]) if ex["shop"] else np.zeros((0, 2))
    W = np.zeros((NN, 3))
    if len(Bd):
        d, i = kd.query(Bd[:, :2]); ok = d <= 250
        np.add.at(W[:, 0], lok[i[ok]], (Bd[:, 2] * Bd[:, 3])[ok]); np.add.at(W[:, 1], lok[i[ok]], (Bd[:, 2] * (1 - Bd[:, 3]))[ok])
    if len(Pk):
        d, i = kd.query(Pk[:, :2]); ok = d <= 250
        np.add.at(W[:, 2], lok[i[ok]], Pk[:, 2][ok])
    G0, eid0 = graf(S, S["t"])
    def spad(min_rank):
        src = np.where(S["node_rank"] >= min_rank)[0]
        dist, pred, _ = dijkstra(G0, directed=True, indices=src, return_predecessors=True, min_only=True)
        w = W.copy(); load = np.zeros((NE, 3)); fin = np.isfinite(dist); je = np.zeros(NN, bool); je[src] = True
        for n in np.argsort(-np.where(fin, dist, -1.0)):
            pn = pred[n]
            if je[n] or pn < 0 or not fin[n]:
                continue
            load[eid0[pn * NN + n]] += w[n]; w[pn] += w[n]
        return load
    SP = {3: spad(3), 4: spad(4)}
    kb = cKDTree(Bd[:, :2]) if len(Bd) else None; kp = cKDTree(Pk[:, :2]) if len(Pk) else None; ks = cKDTree(Sh) if len(Sh) else None
    def f2(x, y, use):
        f = {}
        for r in (150, 400):
            ib = kb.query_ball_point([x, y], r) if kb is not None else []
            f[f"fa_{r}"] = float(Bd[ib, 2].sum()) if ib else 0.0
            f[f"fares_{r}"] = float((Bd[ib, 2] * Bd[ib, 3]).sum()) if ib else 0.0
        ib = kb.query_ball_point([x, y], 400) if kb is not None else []
        f["fanon_400"] = float((Bd[ib, 2] * (1 - Bd[ib, 3])).sum()) if ib else 0.0
        f["bud_150"] = float(len(kb.query_ball_point([x, y], 150))) if kb is not None else 0.0
        for r in (100, 250):
            ip = kp.query_ball_point([x, y], r) if kp is not None else []
            f[f"park_{r}"] = float(Pk[ip, 2].sum()) if ip else 0.0
        f["shop_250"] = float(len(ks.query_ball_point([x, y], 250))) if ks is not None else 0.0
        for mr in (3, 4):
            for j, nz in enumerate(("res", "non", "park")):
                f[f"spad{mr}_{nz}"] = float(sum(SP[mr][e, j] for e in use))
        return f
    return f2


tc = os.path.join(ZP, "prenos_zahranici2.csv")
if os.path.exists(tc):
    T = pd.read_csv(tc)
else:
    z = zipfile.ZipFile(os.path.join(PR, "dft_aadf.zip"))
    dft = pd.read_csv(z.open(z.namelist()[0]), usecols=["count_point_id", "year", "road_category", "latitude", "longitude", "estimation_method", "all_motor_vehicles"])
    dft = dft[dft.year >= 2015].sort_values(["count_point_id", "estimation_method", "year"]).groupby("count_point_id").tail(1)
    tor = pd.read_csv(os.path.join(SV, "toronto_counts.csv")); tor["y"] = tor.avg_weekday_daily_vol.fillna(tor.avg_daily_vol)
    rows = []
    for mesto, (la, lo, dla, dlo, epsg) in MESTA.items():
        S = pruchodnost(nacti_sit(os.path.join(SV, f"osm_{mesto}.json"), epsg), n_src=140)
        f2 = priprav(S, extra_z_pbf(mesto, S["tk"])); cx, cy = S["tk"](lo, la)
        if mesto == "Toronto":
            b = tor[(abs(tor.latitude - la) < dla - 0.004) & (abs(tor.longitude - lo) < dlo - 0.006) & (tor.y > 30)].sample(frac=1, random_state=1).head(4500)
            body = [(r.longitude, r.latitude, float(r.y), 6, str(r.location_name).split(":")[0]) for r in b.itertuples()]
        else:
            b = dft[(abs(dft.latitude - la) < dla - 0.004) & (abs(dft.longitude - lo) < dlo - 0.006) & (dft.all_motor_vehicles > 30)]
            body = [(r.longitude, r.latitude, float(r.all_motor_vehicles), {"MCU": 3, "MB": 4}.get(r.road_category, 6), "") for r in b.itertuples()]
        n0 = len(rows)
        for lon, lat, yv, mr, ul in body:
            x, y = S["tk"](lon, lat); f = vlastnosti(S, x, y, cx, cy, ulice=ul, max_rank=mr, r=45)
            if f:
                g = {k: v for k, v in f.items() if not k.startswith("_")}; g.update(f2(x, y, f["_use"])); g.update(mesto=mesto, y=yv); rows.append(g)
        print(f"{mesto:<11} bodů {len(rows) - n0:>5}", flush=True)
    T = pd.DataFrame(rows); T.to_csv(tc, index=False)
T["ylog"] = np.log(T.y)
def Xf(tab, cols):
    return np.column_stack([np.log1p(tab[c].values) if c in F2 else tab[c].values for c in cols])
gbm = lambda: make_pipeline(SimpleImputer(strategy="median"), HistGradientBoostingRegressor(max_iter=500, learning_rate=0.05, max_depth=6, l2_regularization=1.0, random_state=1))
print(f"\nzahraniční tabulka: {len(T)} bodů, pod 3000 aut denně {int((T.y < 3000).sum())}")

# kontrola: Toronto uvnitř města, jen síť proti síť + budovy + parkoviště + spádové oblasti
to = T[T.mesto == "Toronto"].reset_index(drop=True); mal = (to.y < 3000).values
skup = (to.dist_centrum // 400).astype(int).astype(str) + "_" + (to.bc_glob * 10).round().astype(str)
print(f"\nKONTROLA v Torontu (model naučený na ~{int(len(to) * 0.8)} změřených ulicích téhož města, test na zbylých; malé ulice = {mal.sum()} míst pod 3000 aut):")
for nazev, cols in (("jen role ulice v síti", UNI), ("síť + budovy + parkoviště + obchody + spádové oblasti", UNI + F2)):
    p = np.zeros(len(to))
    for tr, te in GroupKFold(5).split(to, groups=skup):
        p[te] = gbm().fit(Xf(to.loc[tr], cols), to.ylog[tr]).predict(Xf(to.loc[te], cols))
    ape = np.abs(np.exp(p - to.ylog) - 1) * 100
    print(f"  {nazev:<54} malé ulice: medián chyby {np.median(ape[mal]):.0f} %, do ±20 % {100 * np.mean(ape[mal] <= 20):.0f} %, do ±30 % {100 * np.mean(ape[mal] <= 30):.0f} % | všechny: {np.median(ape):.0f} %")
print("přenos do neviděného města se všemi vstupy (malé ulice, po srovnání na medián města):",
      ", ".join(f"{m} {np.median(np.abs(np.exp((lambda pp, yy: (pp - np.median(pp)) - (yy - np.median(yy)))(gbm().fit(Xf(T[T.mesto != m], UNI + F2), T.ylog[T.mesto != m]).predict(Xf(T[T.mesto == m], UNI + F2)), T.ylog[T.mesto == m].values)) - 1)[(T.y[T.mesto == m] < 3000).values]) * 100:.0f} %" for m in ("Toronto", "Manchester", "Birmingham", "Sheffield")))

# ------------------------------------------------------------------ Olomouc
M = pd.read_csv(os.path.join(ROOT, "analyzy", "v5_mista.csv"))
S = pruchodnost(nacti_sit(os.path.join(RAW, "osm", "silnice.json"), 5514), n_src=140)
f2 = priprav(S, extra_olomouc(S["tk"])); cx, cy = S["tk"](17.2509, 49.5938)
rows = []
for _, m in M.iterrows():
    f = vlastnosti(S, m.x, m.yk, cx, cy, ulice=m.ulice if isinstance(m.ulice, str) else "", krizovatka=(m.typ == "krizovatka"), r=70 if m.typ == "krizovatka" else 60)
    g = {"o_" + k: v for k, v in f.items() if not k.startswith("_")}; g.update(f2(m.x, m.yk, f["_use"])); rows.append(g)
O = pd.DataFrame(rows)
Ou = O[["o_" + c for c in UNI]].copy(); Ou.columns = UNI
for c in F2:
    Ou[c] = O[c].values; M["z_" + c] = O[c].values
def bez_urovne(tab, cols):
    y = tab.ylog.values.copy()
    for _ in range(2):
        m = gbm().fit(Xf(tab, cols), y); rez = tab.ylog.values - m.predict(Xf(tab, cols))
        y = tab.ylog.values - pd.Series(rez).groupby(tab.mesto.values).transform("median").values
    return gbm().fit(Xf(tab, cols), y)
M["prenos2"] = bez_urovne(T, UNI + F2).predict(Xf(Ou, UNI + F2))
M["prenos2_male"] = bez_urovne(T[T.y < 8000].reset_index(drop=True), UNI + F2).predict(Xf(Ou, UNI + F2))
ylog = np.log(M.y.values); XYk = M[["x", "yk"]].values; kz = (M.typ == "krizovatka").values; ul = (M.typ == "ulice").values
print(f"\nOlomouc: korelace nového přenosu s měřením na menších ulicích: prenos2 {np.corrcoef(M.prenos2[ul], ylog[ul])[0, 1]:+.2f}, prenos2_male {np.corrcoef(M.prenos2_male[ul], ylog[ul])[0, 1]:+.2f} (dřívější prenos_male {np.corrcoef(M.prenos_male[ul], ylog[ul])[0, 1]:+.2f})")
SIMF = [c for c in M.columns if c.startswith("sim_")]
MIST = [c for c in ["linky_mhd", "obyv_150", "obyv_400", "denni_150", "denni_400", "obchod_150", "obchod_400", "park_100", "park_250", "stara_int"] + [c for c in M.columns if c.startswith("spad")] if c in M.columns]
LOGC = set(SIMF) | set(MIST) - {"linky_mhd"} | {"delka_ulice", "dist_hlavni"}
def Xm(cols):
    return np.column_stack([np.log(M[c].fillna(0).values + (30 if c.startswith("sim") else 1)) if c in LOGC else M[c].values for c in cols])
def loo(maker, cols):
    X = Xm(cols); p = np.full(len(M), np.nan)
    for i in range(len(M)):
        tr = np.hypot(XYk[:, 0] - XYk[i, 0], XYk[:, 1] - XYk[i, 1]) > 300
        p[i] = maker().fit(X[tr], ylog[tr]).predict(X[[i]])[0]
    return p
imp = lambda: SimpleImputer(strategy="median")
PET = [lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=8000)),
       lambda: make_pipeline(imp(), StandardScaler(), HuberRegressor(alpha=3.0, max_iter=500)),
       lambda: make_pipeline(imp(), RandomForestRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       lambda: make_pipeline(imp(), ExtraTreesRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       lambda: make_pipeline(imp(), GradientBoostingRegressor(loss="huber", n_estimators=300, max_depth=3, learning_rate=0.04, subsample=0.8, random_state=1))]
ans = lambda cols: np.mean([loo(mk, cols) for mk in PET], axis=0)
ZAKL = ["je_kriz"] + UNI + SIMF + MIST
STARE = ["prenos", "prenos_svet", "prenos_male", "prenos_vse"]
VAR = {"dosavadní nejlepší (český + zahraniční přenos)": ans(ZAKL + STARE),
       "+ nový zahraniční přenos s budovami": ans(ZAKL + STARE + ["prenos2", "prenos2_male"]),
       "jen nový přenos místo starých": ans(ZAKL + ["prenos2", "prenos2_male"]),
       "bez simulace: síť + okolí + všechny přenosy": ans(["je_kriz"] + UNI + MIST + STARE + ["prenos2", "prenos2_male"])}
print(f"\nTEST v Olomouci (vynecháno místo a vše do 300 m, průměr pěti modelů; {kz.sum()} křižovatek, {ul.sum()} menších ulic):")
print(f"{'varianta':<50}{'křižovatky':>11}{'menší ulice':>13}{'malé ±20 %':>12}{'malé ±30 %':>12}{'malé do 2×':>12}")
for nazev, pp in VAR.items():
    pom = np.exp(pp - ylog); ape = np.abs(pom - 1) * 100
    print(f"{nazev:<50}{np.median(ape[kz]):>9.0f} %{np.median(ape[ul]):>11.0f} %{100 * np.mean(ape[ul] <= 20):>10.0f} %{100 * np.mean(ape[ul] <= 30):>10.0f} %{100 * np.mean((pom[ul] >= .5) & (pom[ul] <= 2)):>10.0f} %")
M.to_csv(os.path.join(ROOT, "analyzy", "v6_mista.csv"), index=False)
