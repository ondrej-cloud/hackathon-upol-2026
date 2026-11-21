"""Přenos ze zahraničí: Toronto (změřené úseky ulic, většina místních) a britská města (sčítací body DfT na malých silnicích).

1. Z výřezů OSM (BBBike) postaví sítě, spočítá průjezdnost a vlastnosti změřených bodů.
2. Kontrola, jak dobře jdou malé ulice odhadnout tam, kde jich jsou změřené tisíce (Toronto uvnitř města, a přenos mezi městy).
3. Přenosový model přidá jako další proměnnou do modelu pro Olomouc a zopakuje test (stejný jako ve 14_v4.py, bez ramen).

Použití: uv run --with pandas --with osmium --with shapely --with pyproj --with scipy --with scikit-learn python -I 15_zahranici.py <koren>
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, re, zipfile, warnings
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import LassoCV, HuberRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import GroupKFold
from spolecne import nacti_sit, pruchodnost, vlastnosti, UNI, norm

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
PRIPONA = sys.argv[2] if len(sys.argv) > 2 else ""          # s příponou: jen dopočítat přenosové proměnné pro jinou tabulku míst
ZP = os.path.join(ROOT, "data", "zpracovano"); SV = os.path.join(ROOT, "data", "raw", "prenos", "svet"); PR = os.path.join(ROOT, "data", "raw", "prenos")
HW = {"motorway", "trunk", "motorway_link", "trunk_link", "primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link",
      "unclassified", "residential", "living_street"}
# město: střed (lat, lon), polovina výřezu ve stupních, EPSG
MESTA = {"Toronto": (43.685, -79.41, 0.065, 0.10, 32617), "Cambridge": (52.2053, 0.1218, 0.06, 0.10, 27700), "Bristol": (51.4545, -2.5879, 0.06, 0.10, 27700),
         "Leeds": (53.8008, -1.5491, 0.06, 0.10, 27700), "Sheffield": (53.3811, -1.4701, 0.06, 0.10, 27700), "Liverpool": (53.4084, -2.9916, 0.06, 0.10, 27700),
         "Manchester": (53.4808, -2.2426, 0.06, 0.10, 27700), "Edinburgh": (55.9533, -3.1883, 0.06, 0.11, 27700), "Glasgow": (55.8642, -4.2518, 0.06, 0.11, 27700),
         "Birmingham": (52.4862, -1.8904, 0.06, 0.10, 27700)}


def vyrez(mesto):
    import osmium
    la, lo, dla, dlo, _ = MESTA[mesto]; out = os.path.join(SV, f"osm_{mesto}.json")
    if os.path.exists(out):
        return out
    el = []
    for o in osmium.FileProcessor(os.path.join(SV, f"{mesto}.osm.pbf")).with_locations().with_filter(osmium.filter.KeyFilter("highway")):
        if not o.is_way() or o.tags.get("highway") not in HW:
            continue
        try:
            pts = [(nd.lat, nd.lon) for nd in o.nodes if nd.location.valid()]
        except Exception:
            continue
        if len(pts) >= 2 and any(abs(a - la) <= dla and abs(b - lo) <= dlo for a, b in (pts[0], pts[-1])):
            el.append({"type": "way", "id": o.id, "tags": {t.k: t.v for t in o.tags}, "geometry": [{"lat": a, "lon": b} for a, b in pts]})
    json.dump({"elements": el}, open(out, "w"))
    return out


tc = os.path.join(ZP, "prenos_zahranici.csv")
if os.path.exists(tc):
    T = pd.read_csv(tc)
else:
    rng = np.random.default_rng(5)
    z = zipfile.ZipFile(os.path.join(PR, "dft_aadf.zip"))
    dft = pd.read_csv(z.open(z.namelist()[0]), usecols=["count_point_id", "year", "road_category", "latitude", "longitude", "estimation_method", "all_motor_vehicles"])
    dft = dft[dft.year >= 2015].sort_values(["count_point_id", "estimation_method", "year"]).groupby("count_point_id").tail(1)
    tor = pd.read_csv(os.path.join(SV, "toronto_counts.csv"))
    tor["y"] = tor.avg_weekday_daily_vol.fillna(tor.avg_daily_vol)
    rows = []
    for mesto, (la, lo, dla, dlo, epsg) in MESTA.items():
        S = pruchodnost(nacti_sit(vyrez(mesto), epsg), n_src=140)
        cx, cy = S["tk"](lo, la)
        if mesto == "Toronto":
            b = tor[(abs(tor.latitude - la) < dla - 0.004) & (abs(tor.longitude - lo) < dlo - 0.006) & (tor.y > 30)]
            b = b.sample(min(len(b), 4500), random_state=1)
            body = [(r.longitude, r.latitude, float(r.y), 6, str(r.location_name).split(":")[0]) for r in b.itertuples()]
        else:
            b = dft[(abs(dft.latitude - la) < dla - 0.004) & (abs(dft.longitude - lo) < dlo - 0.006) & (dft.all_motor_vehicles > 30)]
            body = [(r.longitude, r.latitude, float(r.all_motor_vehicles), {"MCU": 3, "MB": 4}.get(r.road_category, 6), "") for r in b.itertuples()]
        n0 = len(rows)
        for lon, lat, yv, mr, ul in body:
            x, y = S["tk"](lon, lat)
            f = vlastnosti(S, x, y, cx, cy, ulice=ul, max_rank=mr, r=45)
            if f:
                f = {k: v for k, v in f.items() if not k.startswith("_")}; f.update(mesto=mesto, y=yv); rows.append(f)
        yy = np.array([r["y"] for r in rows[n0:]])
        print(f"{mesto:<11} síť {S['NE']:>6} úseků, změřených bodů {len(yy):>5}, medián {np.median(yy):>6.0f}, pod 3000: {(yy < 3000).sum()}", flush=True)
    T = pd.DataFrame(rows); T.to_csv(tc, index=False)
T["zeme"] = np.where(T.mesto == "Toronto", "Kanada", "Británie")
T["ylog"] = np.log(T.y)
gbm = lambda: make_pipeline(SimpleImputer(strategy="median"), HistGradientBoostingRegressor(max_iter=500, learning_rate=0.05, max_depth=6, l2_regularization=1.0, random_state=1))
print(f"\nzahraniční tabulka: {len(T)} změřených bodů, z toho pod 3000 aut denně {int((T.y < 3000).sum())}")

# ------------------------------------------------------------------ kontrola 1: Toronto uvnitř města (pětinásobná křížová validace po ulicích)
to = T[T.mesto == "Toronto"].reset_index(drop=True)
p = np.zeros(len(to)); skup = (to.dist_centrum // 400).astype(int).astype(str) + "_" + (to.bc_glob * 10).round().astype(str)
for tr, te in GroupKFold(5).split(to, groups=skup):
    p[te] = gbm().fit(to.loc[tr, UNI].values, to.ylog[tr]).predict(to.loc[te, UNI].values)
ape = np.abs(np.exp(p - to.ylog) - 1) * 100; mal = (to.y < 3000).values
print(f"\nKONTROLA: Toronto, model naučený na ~{int(len(to) * 0.8)} změřených ulicích téhož města, test na zbylých:")
print(f"  všechny ulice: medián chyby {np.median(ape):.0f} %, do ±20 % {100 * np.mean(ape <= 20):.0f} %")
print(f"  malé ulice (pod 3000 aut denně, {mal.sum()} míst): medián chyby {np.median(ape[mal]):.0f} %, do ±20 % {100 * np.mean(ape[mal] <= 20):.0f} %, do ±30 % {100 * np.mean(ape[mal] <= 30):.0f} %")
# ------------------------------------------------------------------ kontrola 2: přenos mezi městy (vynechat celé město, srovnat na medián)
print("\nKONTROLA: přenos do města, které model neviděl (po srovnání úrovně na medián města):")
for mesto in T.mesto.unique():
    tr = (T.mesto != mesto).values
    pp = gbm().fit(T.loc[tr, UNI].values, T.ylog[tr]).predict(T.loc[~tr, UNI].values)
    yy = T.ylog[~tr].values; e = np.abs(np.exp((pp - np.median(pp)) - (yy - np.median(yy))) - 1) * 100; m = (T.y[~tr] < 3000).values
    print(f"  {mesto:<11} bodů {(~tr).sum():>5}: medián chyby {np.median(e):>3.0f} %, malé ulice {np.median(e[m]) if m.any() else float('nan'):>3.0f} % ({m.sum()} bodů)")

# ------------------------------------------------------------------ Olomouc
M = pd.read_csv(os.path.join(ROOT, "analyzy", f"v4_mista{PRIPONA}.csv"))
M = M[M.typ != "rameno"].reset_index(drop=True)
Tc = pd.read_csv(os.path.join(ZP, "prenos_trenink.csv")); Tc["ylog"] = np.log(Tc.y)
def bez_urovne(tab):
    """Odečte úroveň města (medián zbytků), aby se model učil jen rozdíly mezi ulicemi."""
    y = tab.ylog.values.copy()
    for _ in range(2):
        m = gbm().fit(tab[UNI].values, y)
        rez = tab.ylog.values - m.predict(tab[UNI].values)
        y = tab.ylog.values - pd.Series(rez).groupby(tab.mesto.values).transform("median").values
    return gbm().fit(tab[UNI].values, y)
M["prenos_svet"] = bez_urovne(T).predict(M[UNI].values)
M["prenos_male"] = bez_urovne(T[T.y < 8000].reset_index(drop=True)).predict(M[UNI].values)
vse = pd.concat([T[UNI + ["mesto", "ylog"]], Tc[UNI + ["mesto", "ylog"]]], ignore_index=True)
M["prenos_vse"] = bez_urovne(vse).predict(M[UNI].values)
if PRIPONA:
    M.to_csv(os.path.join(ROOT, "analyzy", f"v5_mista{PRIPONA}.csv"), index=False)
    print(f"přenosové proměnné pro {len(M)} míst uloženy do analyzy/v5_mista{PRIPONA}.csv"); sys.exit(0)
ylog = np.log(M.y.values); XYk = M[["x", "yk"]].values
kz = (M.typ == "krizovatka").values; ul = (M.typ == "ulice").values
print(f"\nOlomouc: {kz.sum()} křižovatek, {ul.sum()} senzorů na menších ulicích")
for c in ("prenos", "prenos_svet", "prenos_male", "prenos_vse"):
    print(f"  korelace {c} × měření na menších ulicích: {np.corrcoef(M[c][ul], ylog[ul])[0, 1]:+.2f}")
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
PET = {"lasso": lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=8000)),
       "huber": lambda: make_pipeline(imp(), StandardScaler(), HuberRegressor(alpha=3.0, max_iter=500)),
       "les": lambda: make_pipeline(imp(), RandomForestRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       "extra": lambda: make_pipeline(imp(), ExtraTreesRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       "boosting": lambda: make_pipeline(imp(), GradientBoostingRegressor(loss="huber", n_estimators=300, max_depth=3, learning_rate=0.04, subsample=0.8, random_state=1))}
ans = lambda cols: np.mean([loo(mk, cols) for mk in PET.values()], axis=0)
ZAKL = ["je_kriz"] + UNI + SIMF + MIST
VAR = {"bez přenosu": ans(ZAKL),
       "+ přenos z českých měst (dosavadní)": ans(ZAKL + ["prenos"]),
       "+ přenos ze zahraničí": ans(ZAKL + ["prenos_svet", "prenos_male"]),
       "+ přenos český i zahraniční": ans(ZAKL + ["prenos", "prenos_svet", "prenos_male", "prenos_vse"]),
       "jen přenosy a typ místa (bez simulace)": ans(["je_kriz", "trida", "prenos", "prenos_svet", "prenos_male", "prenos_vse"])}
print(f"\nTEST v Olomouci (vynecháno místo a vše do 300 m, průměr pěti modelů):")
print(f"{'varianta':<44}{'křižovatky':>11}{'menší ulice':>13}{'malé ±20 %':>12}{'malé ±30 %':>12}{'malé do 2×':>12}")
for nazev, pp in VAR.items():
    pom = np.exp(pp - ylog); ape = np.abs(pom - 1) * 100
    print(f"{nazev:<44}{np.median(ape[kz]):>9.0f} %{np.median(ape[ul]):>11.0f} %{100 * np.mean(ape[ul] <= 20):>10.0f} %{100 * np.mean(ape[ul] <= 30):>10.0f} %{100 * np.mean((pom[ul] >= .5) & (pom[ul] <= 2)):>10.0f} %")
pp = VAR["+ přenos český i zahraniční"]
o = M.loc[ul, ["nazev", "trida", "y"]].copy(); o["odhad"] = np.exp(pp[ul]); o["chyba_%"] = (o.odhad / o.y - 1) * 100
pd.set_option("display.width", 200); print(o.sort_values("y").round(0).to_string(index=False))
M.to_csv(os.path.join(ROOT, "analyzy", "v5_mista.csv"), index=False)
