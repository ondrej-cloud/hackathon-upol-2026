"""Verze 4: cesty od budov k budovám a parkovištím, ramena křižovatek jako nová měření, očištěné senzory, přenos z českých měst.

Test: vynechat celé místo (u ramen celou křižovatku) a všechna měření do 300 m. Předem daný průměr pěti modelů.

Použití: uv run --with pandas --with geopandas --with pyogrio --with shapely --with pyproj --with scipy --with scikit-learn python -I 14_v4.py <koren>
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, glob, re, math, collections, warnings
import numpy as np, pandas as pd, geopandas as gpd
from shapely.geometry import LineString, Point
from scipy.spatial import cKDTree
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import LassoCV, HuberRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from spolecne import nacti_sit, pruchodnost, vlastnosti, UNI, norm, graf, prirad_vice, cislo

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
# volitelně: jiná tabulka měřených míst a přípona výstupu (pak se jen spočítají vlastnosti míst a test se nepouští)
MISTA = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "analyzy", "vsechno_mista.csv")
PRIPONA = sys.argv[3] if len(sys.argv) > 3 else ""
RAW = os.path.join(ROOT, "data", "raw"); ZP = os.path.join(ROOT, "data", "zpracovano"); PR = os.path.join(RAW, "prenos")
rng = np.random.default_rng(11)

# ------------------------------------------------------------------ 1. síť Olomouce
linky = collections.Counter()
for r in json.load(open(os.path.join(RAW, "osm", "linky_mhd.json")))["elements"]:
    for m in r.get("members", []):
        if m["type"] == "way":
            linky[m["ref"]] += 1
S = pruchodnost(nacti_sit(os.path.join(RAW, "osm", "silnice.json"), 5514, linky), n_src=400)
NN, NE, XY, tk = S["NN"], S["NE"], S["XY"], S["tk"]
lok = np.where(S["node_rank"] <= 3)[0]; kd_lok = cKDTree(XY[lok])
mist = np.where(S["node_rank"] <= 4)[0]; kd_mist = cKDTree(XY[mist])
cx, cy = tk(17.2509, 49.5938)
print(f"síť: {NN} uzlů, {NE} úseků")

# ------------------------------------------------------------------ 2. poptávka z budov a parkovišť
NEOBYT = {"industrial", "retail", "commercial", "garage", "garages", "shed", "school", "church", "hospital", "office", "warehouse", "supermarket",
          "kindergarten", "university", "public", "service", "roof", "hut", "greenhouse", "carport", "civic", "hotel", "train_station", "transportation",
          "sports_hall", "stadium", "college", "government", "kiosk", "chapel", "cathedral", "farm_auxiliary", "barn", "hangar", "parking", "ruins", "construction"}
PATRA = {"apartments": 5, "residential": 4, "dormitory": 5, "house": 2, "detached": 2, "semidetached_house": 2, "terrace": 2, "yes": 2.5, "hotel": 4, "office": 4,
         "commercial": 2, "retail": 1.5, "supermarket": 1, "industrial": 1, "warehouse": 1, "school": 3, "university": 4, "hospital": 4}
B = pd.DataFrame(json.load(open(os.path.join(RAW, "osm", "olomouc_budovy.json"))))
B = B[B.m2 >= 25].reset_index(drop=True)
B["patra"] = [cislo(p) if cislo(p) == cislo(p) and 0 < cislo(p) < 30 else PATRA.get(t, 2) for p, t in zip(B.patra, B.typ)]
B["plocha"] = B.m2 * B.patra
B["obytna"] = ~B.typ.isin(NEOBYT) & (B.amenity == "") & (B.shop == "")
B["obchod"] = (B.shop != "") | B.typ.isin(["retail", "supermarket", "commercial"])
mz = gpd.read_file(os.path.join(RAW, "mikrozony", "layer_2.geojson")).to_crs(5514)
bj = gpd.sjoin(gpd.GeoDataFrame(B[["plocha"]], geometry=gpd.points_from_xy(B.x, B.y), crs=5514), mz[["OBJECTID", "PopGrid_Nocni", "PopGrid_Denni", "geometry"]], predicate="within")
bj = bj[~bj.index.duplicated()]
B["zona"] = bj["OBJECTID"].reindex(B.index)
B["noc_z"] = bj["PopGrid_Nocni"].reindex(B.index).fillna(0); B["den_z"] = bj["PopGrid_Denni"].reindex(B.index).fillna(0)
B["w_noc"] = np.where(B.obytna, B.plocha, 0.0); B["w_den"] = B.plocha * np.where(B.obytna, 0.4, 2.0)
B["obyv"] = (B.noc_z * B.w_noc / B.groupby("zona").w_noc.transform("sum").replace(0, np.nan)).fillna(0)
B["denni"] = (B.den_z * B.w_den / B.groupby("zona").w_den.transform("sum").replace(0, np.nan)).fillna(0)
d, i = kd_lok.query(B[["x", "y"]].values); B["uzel"] = lok[i]; B.loc[d > 250, ["obyv", "denni"]] = 0
PK = pd.DataFrame(json.load(open(os.path.join(RAW, "osm", "olomouc_parkoviste.json"))))
PK = PK[(PK.m2 >= 60) & ~PK.access.isin(["private", "no"])].reset_index(drop=True)
d, i = kd_mist.query(PK[["x", "y"]].values); PK["uzel"] = mist[i]; PK = PK[d <= 200]
O = np.bincount(B.uzel, weights=B.obyv, minlength=NN); D = np.bincount(B.uzel, weights=B.denni, minlength=NN)
Rr = np.bincount(B.uzel, weights=np.where(B.obchod, B.plocha, 0.0), minlength=NN); Pp = np.bincount(PK.uzel, weights=PK.m2, minlength=NN)
print(f"budov {len(B)}, obyvatel rozmístěno {O.sum():.0f}, denní přítomnost {D.sum():.0f}, obchodní plocha {Rr.sum() / 1e4:.0f} ha, veřejná parkoviště {Pp.sum() / 1e4:.0f} ha")
# vnější vstupy z Vodafonu
C = gpd.read_file(os.path.join(RAW, "vodafone", "rozbaleno", "Vodafone", "Vodafone_OLKR.gdb"), layer="OLKR_20221010_20221106_C")
C = C[(C.cil_nazev.str.strip() == "Olomouc") & (C.zdroj_nazev.str.strip() != "Olomouc") & (C.zdroj_den == "pracovny_den")]
minx, miny, maxx, maxy = XY[:, 0].min(), XY[:, 1].min(), XY[:, 0].max(), XY[:, 1].max()
okraj = np.where((S["node_rank"] >= 3) & ((XY[:, 0] < minx + 400) | (XY[:, 0] > maxx - 400) | (XY[:, 1] < miny + 400) | (XY[:, 1] > maxy - 400)))[0]
kd_okraj = cKDTree(XY[okraj]); ext = collections.Counter()
for _, s in C.groupby("zdroj_agg_id").agg(pocet=("pocet", "sum"), geometry=("geometry", "first")).iterrows():
    g = s.geometry.geoms[0] if s.geometry.geom_type.startswith("Multi") else s.geometry
    x, y = g.coords[0]
    n = mist[kd_mist.query([x, y])[1]] if (minx + 400 < x < maxx - 400 and miny + 400 < y < maxy - 400) else okraj[kd_okraj.query([x, y])[1]]
    ext[int(n)] += s.pocet / 20 * 3.5

def vzorek(w, n):
    """Výběr n uzlů s pravděpodobností úměrnou váze; každý pak zastupuje stejný objem."""
    p = w / w.sum(); idx = rng.choice(len(w), size=min(n, int((w > 0).sum())), replace=False, p=p)
    return [(int(i), w.sum() / len(idx)) for i in idx]

cache = os.path.join(ZP, "simulace_v4.npz")
SL = ["int", "obch", "park", "zpet", "ext", "ven", "ext_park"]
if os.path.exists(cache) and np.load(cache)["int"].shape[0] == NE:
    Z = dict(np.load(cache)); print("simulace v4 načtena z mezipaměti")
else:
    Z = {k: np.zeros(NE) for k in SL}; K = 2
    for k in range(K):
        G, eid = graf(S, S["t"] * rng.lognormal(0, 0.30, NE))
        a = prirad_vice(S, G, eid, vzorek(O, 700), np.column_stack([D, Rr, Pp]), [600, 600, 600])
        b = prirad_vice(S, G, eid, vzorek(D, 500), np.column_stack([O]), [600])
        c = prirad_vice(S, G, eid, list(ext.items()), np.column_stack([D, O, Pp]), [None, None, None])
        for nazev, v in zip(SL, [a[:, 0], a[:, 1], a[:, 2], b[:, 0], c[:, 0], c[:, 1], c[:, 2]]):
            Z[nazev] += v / K
        print(f"  průchod {k + 1}/{K} hotov", flush=True)
    np.savez(cache, **Z)

# ------------------------------------------------------------------ 2b. spádová oblast úseku
from scipy.sparse.csgraph import dijkstra as _dij
G0, eid0 = graf(S, S["t"])
def spad(min_rank, vahy):
    """Pro každý úsek: součet vah (obyvatelé, parkoviště…) všech uzlů, jejichž nejrychlejší cesta na síť třídy >= min_rank vede přes něj."""
    src = np.where(S["node_rank"] >= min_rank)[0]
    dist, pred, _ = _dij(G0, directed=True, indices=src, return_predecessors=True, min_only=True)
    w = vahy.astype(float).copy(); load = np.zeros((NE, vahy.shape[1])); fin = np.isfinite(dist)
    je_src = np.zeros(NN, bool); je_src[src] = True
    for n in np.argsort(-np.where(fin, dist, -1.0)):
        pn = pred[n]
        if je_src[n] or pn < 0 or not fin[n]:
            continue
        load[eid0[pn * NN + n]] += w[n]; w[pn] += w[n]
    return load
VAHY = np.column_stack([O, Pp, D, Rr])
SPAD = {3: spad(3, VAHY), 4: spad(4, VAHY)}
SPN = ["obyv", "park", "denni", "obchod"]
# starší vrstva intenzit z mapového serveru KGI UP (452 úseků hlavní a sběrné sítě)
stare = []
for f in sorted(glob.glob(os.path.join(RAW, "kgi", "komunikace_*.geojson"))):
    for ft in json.load(open(f))["features"]:
        g = ft.get("geometry"); fr = ft["properties"].get("FREKVENCE")
        if g and fr and fr > 0:
            c = g["coordinates"] if g["type"] == "LineString" else max(g["coordinates"], key=len)
            stare.append((LineString([tk(*q[:2]) for q in c]), float(fr), norm(ft["properties"].get("NAZEV") or "")))
from shapely.strtree import STRtree as _ST
s_stare = _ST([x[0] for x in stare]) if stare else None

# ------------------------------------------------------------------ 3. měřená místa
V = pd.read_csv(MISTA)
# senzory: jen ty, které stojí na ulici (ne na příjezdu k parkovišti)
uc = [LineString(u["xy"]) for u in json.load(open(os.path.join(RAW, "osm", "olomouc_ucelove.json"))) if len(u["xy"]) >= 2]
from shapely.strtree import STRtree
s_uc = STRtree(uc)
mista, vyrazeno = [], []
for _, m in V.iterrows():
    if m.zdroj == "semafor":
        mista.append(dict(lok=m.lok, typ="krizovatka", skupina=m.lok, nazev=m.nazev, x=m.x, yk=m.yk, y=m.y, ulice="")); continue
    pt = Point(m.x, m.yk)
    du = min(S["geom"][e].distance(pt) for e in S["strom"].query(pt.buffer(120))); dc = uc[s_uc.nearest(pt)].distance(pt)
    if du > 10 and dc < du - 5:
        vyrazeno.append(f"{m.nazev[:28]} (k ulici {du:.0f} m, k příjezdu {dc:.0f} m)"); continue
    mista.append(dict(lok=m.lok, typ="ulice", skupina=m.lok, nazev=m.nazev, x=m.x, yk=m.yk, y=m.y, ulice=m.ulice))
print("vyřazené senzory (stojí na příjezdu k parkovišti, ne na ulici):", "; ".join(vyrazeno))
Ra = pd.read_csv(os.path.join(ROOT, "analyzy", "ramena.csv"))
for _, a in Ra.iloc[:0 if PRIPONA else None].iterrows():
    mista.append(dict(lok=a.lok, typ="rameno", skupina="S_" + a.lok[2:8], nazev=f"{a.krizovatka[:26]} / {a.ulice or 'bez jména'}", x=a.x, yk=a.yk, y=a.vjezd_den * 2, ulice=a.ulice if isinstance(a.ulice, str) else ""))
M = pd.DataFrame(mista)
kd_b = cKDTree(B[["x", "y"]].values); kd_p = cKDTree(PK[["x", "y"]].values)
rows = []
for _, m in M.iterrows():
    f = vlastnosti(S, m.x, m.yk, cx, cy, ulice=m.ulice if isinstance(m.ulice, str) else "", krizovatka=(m.typ == "krizovatka"), r=70 if m.typ == "krizovatka" else 60)
    if f is None:
        rows.append({}); continue
    for k in SL:
        f["sim_" + k] = float(sum(Z[k][e] for e in f["_use"]))
    f["linky_mhd"] = max(S["segs"][e]["linky"] for e in f["_use"])
    for mr in (3, 4):
        for j, nz in enumerate(SPN):
            f[f"spad{mr}_{nz}"] = float(sum(SPAD[mr][e, j] for e in f["_use"]))
    f["stara_int"] = np.nan
    if s_stare is not None:
        pt_ = Point(m.x, m.yk)
        kand = [i for i in s_stare.query(pt_.buffer(45)) if stare[i][0].distance(pt_) <= 45]
        if m.typ == "krizovatka":
            f["stara_int"] = max((stare[i][1] for i in kand), default=np.nan)
        else:
            slova = [w_ for w_ in norm(m.ulice if isinstance(m.ulice, str) else "").split() if len(w_) >= 4]
            key = max(slova, key=len)[:5] if slova else None
            shod = [stare[i][1] for i in kand if key and key in stare[i][2]]
            f["stara_int"] = max(shod) if shod else np.nan
    for r in (150, 400):
        ib = kd_b.query_ball_point([m.x, m.yk], r)
        f[f"obyv_{r}"] = float(B.obyv.values[ib].sum()); f[f"denni_{r}"] = float(B.denni.values[ib].sum()); f[f"obchod_{r}"] = float(B.plocha.values[ib][B.obchod.values[ib]].sum())
    for r in (100, 250):
        f[f"park_{r}"] = float(PK.m2.values[kd_p.query_ball_point([m.x, m.yk], r)].sum())
    rows.append({k: v for k, v in f.items() if not k.startswith("_")})
U = pd.DataFrame(rows)
for c in U.columns:
    M[c] = U[c].values
M = M[M.trida.notna() & (M.y > 50)].reset_index(drop=True)

# ------------------------------------------------------------------ 4. přenosový model z českých měst (tabulka se spočítá jednou)
tc = os.path.join(ZP, "prenos_trenink.csv")
if os.path.exists(tc):
    T = pd.read_csv(tc)
else:
    T = []
    for mesto, clat, clon, _, _ in [l.split() for l in open(os.path.join(PR, "mesta.txt"), encoding="utf8")]:
        Sm = pruchodnost(nacti_sit(os.path.join(PR, f"osm_{mesto}.json"), 5514))
        mx, my = Sm["tk"](float(clon), float(clat))
        X0, X1, Y0, Y1 = Sm["XY"][:, 0].min() + 300, Sm["XY"][:, 0].max() - 300, Sm["XY"][:, 1].min() + 300, Sm["XY"][:, 1].max() - 300
        for ft in json.load(open(os.path.join(PR, f"csd2025_{mesto}.geojson")))["features"]:
            p = ft["properties"]
            if not p.get("SV") or p["SV"] <= 0 or p.get("PKOD_TR_K") == "1":
                continue
            g = ft["geometry"]; cary = [LineString([Sm["tk"](a, b) for a, b in c]) for c in (g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]) if len(c) >= 2]
            if not cary:
                continue
            pt = max(cary, key=lambda l: l.length).interpolate(0.5, normalized=True)
            if X0 < pt.x < X1 and Y0 < pt.y < Y1:
                f = vlastnosti(Sm, pt.x, pt.y, mx, my, r=40, min_rank=2)
                if f:
                    f.update(mesto=mesto, y=p["SV"] * 1.12); T.append({k: v for k, v in f.items() if not k.startswith("_")})
        if mesto == "plzen":
            acc = collections.defaultdict(list); pos = {}
            for pf in glob.glob(os.path.join(PR, "plzen_det_*.json")):
                for ft in json.load(open(pf))["features"]:
                    p = ft["properties"]; v = [q["flow"] for q in p.get("values", []) if q.get("flow") is not None]
                    if v:
                        acc[p["id"]].append(sum(v)); pos[p["id"]] = [float(c) for c in ft["geometry"]["coordinates"][:2]]
            for i, v in acc.items():
                x, y = Sm["tk"](*pos[i]); f = vlastnosti(Sm, x, y, mx, my, r=40)
                if f and np.median(v) * 2 > 60:
                    f.update(mesto=mesto, y=float(np.median(v)) * 2); T.append({k: v for k, v in f.items() if not k.startswith("_")})
        print("  přenos:", mesto, "hotovo", flush=True)
    T = pd.DataFrame(T); T.to_csv(tc, index=False)
T["rel"] = np.log(T.y) - T.groupby("mesto").y.transform(lambda v: np.log(v).median())
pm = make_pipeline(SimpleImputer(strategy="median"), HistGradientBoostingRegressor(max_iter=400, learning_rate=0.05, max_depth=5, l2_regularization=1.0, random_state=1)).fit(T[UNI].values, T.rel)
M["prenos"] = pm.predict(M[UNI].values)
if PRIPONA:
    M.to_csv(os.path.join(ROOT, "analyzy", f"v4_mista{PRIPONA}.csv"), index=False)
    print(f"vlastnosti {len(M)} míst uloženy do analyzy/v4_mista{PRIPONA}.csv"); sys.exit(0)

# ------------------------------------------------------------------ 5. test
M["je_kriz"] = (M.typ == "krizovatka").astype(int); M["je_rameno"] = (M.typ == "rameno").astype(int)
SIMF = ["sim_" + k for k in SL]
MIST = ["linky_mhd", "obyv_150", "obyv_400", "denni_150", "denni_400", "obchod_150", "obchod_400", "park_100", "park_250"] \
       + [f"spad{mr}_{nz}" for mr in (3, 4) for nz in SPN] + ["stara_int"]
LOGC = set(SIMF) | set(MIST) - {"linky_mhd"} | {"delka_ulice", "dist_hlavni"}
ylog = np.log(M.y.values); XYk = M[["x", "yk"]].values
print(f"\nměřených míst: {len(M)} = {(M.typ == 'krizovatka').sum()} křižovatek + {(M.typ == 'rameno').sum()} ramen + {(M.typ == 'ulice').sum()} senzorů na ulicích")
for t in ("krizovatka", "rameno", "ulice"):
    mm = (M.typ == t).values
    print(f"  {t:<11} korelace log(simulace celkem) × log(měření): {np.corrcoef(np.log(M.loc[mm, SIMF].sum(axis=1) + 30), ylog[mm])[0, 1]:+.2f}; přenos × měření: {np.corrcoef(M.prenos[mm], ylog[mm])[0, 1]:+.2f}")

def Xm(cols):
    return np.column_stack([np.log(M[c].fillna(0).values + (30 if c.startswith("sim") else 1)) if c in LOGC else M[c].values for c in cols])

def loo(maker, cols, pouzit=None):
    X = Xm(cols); p = np.full(len(M), np.nan)
    pouzit = np.ones(len(M), bool) if pouzit is None else pouzit
    for sk in M.skupina[pouzit].unique():
        te = np.where((M.skupina == sk).values & pouzit)[0]
        blizko = np.zeros(len(M), bool)
        for i in te:
            blizko |= np.hypot(XYk[:, 0] - XYk[i, 0], XYk[:, 1] - XYk[i, 1]) <= 300
        tr = ~blizko & (M.skupina != sk).values & pouzit
        p[te] = maker().fit(X[tr], ylog[tr]).predict(X[te])
    return p

imp = lambda: SimpleImputer(strategy="median")
PET = {"lasso": lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=8000)),
       "huber": lambda: make_pipeline(imp(), StandardScaler(), HuberRegressor(alpha=3.0, max_iter=500)),
       "les": lambda: make_pipeline(imp(), RandomForestRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       "extra": lambda: make_pipeline(imp(), ExtraTreesRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       "boosting": lambda: make_pipeline(imp(), GradientBoostingRegressor(loss="huber", n_estimators=300, max_depth=3, learning_rate=0.04, subsample=0.8, random_state=1))}
VSE = ["je_kriz", "je_rameno"] + UNI + SIMF + MIST + ["prenos"]
jedn = {k: loo(mk, VSE) for k, mk in PET.items()}
P = np.mean(list(jedn.values()), axis=0)
bez_sim = np.mean([loo(mk, ["je_kriz", "je_rameno"] + UNI + MIST + ["prenos"]) for mk in PET.values()], axis=0)
sku = {"křižovatky (celkový vjezd)": (M.typ == "krizovatka").values,
       "ramena: hlavní (třída 4–5)": ((M.typ == "rameno") & (M.trida >= 4)).values,
       "ramena: sběrné (třída 3)": ((M.typ == "rameno") & (M.trida == 3)).values,
       "ramena: místní ulice (třída 0–2)": ((M.typ == "rameno") & (M.trida <= 2)).values,
       "senzory na menších ulicích": (M.typ == "ulice").values}
sku["MENŠÍ ULICE CELKEM (místní ramena + senzory)"] = sku["ramena: místní ulice (třída 0–2)"] | sku["senzory na menších ulicích"]
print(f"\nTEST: vynecháno celé místo (křižovatka i s rameny) a všechna měření do 300 m; průměr pěti modelů určený předem")
print(f"{'skupina':<46}{'míst':>5}{'medián chyby':>14}{'do ±20 %':>10}{'do ±30 %':>10}{'do 2×':>8}{'bez simulace':>14}")
for nazev, m in sku.items():
    pom = np.exp(P[m] - ylog[m]); ape = np.abs(pom - 1) * 100; ape0 = np.abs(np.exp(bez_sim[m] - ylog[m]) - 1) * 100
    print(f"{nazev:<46}{m.sum():>5}{np.median(ape):>12.0f} %{100 * np.mean(ape <= 20):>8.0f} %{100 * np.mean(ape <= 30):>8.0f} %{100 * np.mean((pom >= .5) & (pom <= 2)):>6.0f} %{np.median(ape0):>12.0f} %")
print("\njednotlivé modely, medián chyby na menších ulicích celkem:", ", ".join(f"{k} {np.median(np.abs(np.exp(v - ylog) - 1)[sku['MENŠÍ ULICE CELKEM (místní ramena + senzory)']]) * 100:.0f} %" for k, v in jedn.items()))
# totéž bez ramen křižovatek (ramena se ukázala jako nespolehlivá měření)
bez_r = (M.typ != "rameno").values
ZV = [c for c in VSE if c != "je_rameno"]
jedn2 = {k: loo(mk, ZV, bez_r) for k, mk in PET.items()}
P2 = np.mean(list(jedn2.values()), axis=0)
P3 = np.mean([loo(mk, [c for c in ZV if c != "prenos"], bez_r) for mk in PET.values()], axis=0)
P4 = np.mean([loo(mk, ["je_kriz"] + UNI + MIST + ["prenos"], bez_r) for mk in PET.values()], axis=0)
print("\nBEZ RAMEN v tréninku i testu (křižovatky a senzory na ulicích):")
print(f"{'varianta':<44}{'křižovatky':>11}{'menší ulice':>13}{'malé ±20 %':>12}{'malé ±30 %':>12}{'malé do 2×':>12}")
kz_ = (M.typ == "krizovatka").values; ul_ = (M.typ == "ulice").values
for nazev, pp in (("budovy + parkoviště + přenos (vše)", P2), ("totéž bez přenosu", P3), ("bez simulace (jen síť, okolí, přenos)", P4)):
    pom = np.exp(pp - ylog); ape = np.abs(pom - 1) * 100
    print(f"{nazev:<44}{np.nanmedian(ape[kz_]):>9.0f} %{np.nanmedian(ape[ul_]):>11.0f} %{100 * np.mean(ape[ul_] <= 20):>10.0f} %{100 * np.mean(ape[ul_] <= 30):>10.0f} %{100 * np.mean((pom[ul_] >= .5) & (pom[ul_] <= 2)):>10.0f} %")
print("jednotlivé modely na menších ulicích:", ", ".join(f"{k} {np.nanmedian(np.abs(np.exp(v - ylog) - 1)[ul_]) * 100:.0f} %" for k, v in jedn2.items()))
P5 = np.mean([loo(mk, [c for c in ZV if not c.startswith("spad") and c != "stara_int"], bez_r) for mk in PET.values()], axis=0)
print(f"pro srovnání bez spádových oblastí a staré vrstvy: křižovatky {np.nanmedian(np.abs(np.exp(P5 - ylog) - 1)[kz_]) * 100:.0f} %, menší ulice {np.nanmedian(np.abs(np.exp(P5 - ylog) - 1)[ul_]) * 100:.0f} %")
# fyzikální dopočet: aut za den = a × obyvatelé za ulicí + b × parkoviště za ulicí + c × průjezd ze simulace (jen nezáporné koeficienty)
from scipy.optimize import nnls
mistni = ul_ & (M.trida <= 2).values
Xf = np.column_stack([M.spad3_obyv, M.spad3_park / 25.0, M.spad3_denni, M[SIMF].sum(axis=1), np.ones(len(M))])
pf = np.full(len(M), np.nan)
for i in np.where(mistni)[0]:
    tr = mistni & (np.arange(len(M)) != i) & (np.hypot(XYk[:, 0] - XYk[i, 0], XYk[:, 1] - XYk[i, 1]) > 300)
    wv = 1 / M.y.values[tr]
    k_, _ = nnls(Xf[tr] * wv[:, None], M.y.values[tr] * wv)
    pf[i] = max(Xf[i] @ k_, 50)
k_all, _ = nnls(Xf[mistni] / M.y.values[mistni][:, None], np.ones(mistni.sum()))
apf = np.abs(pf[mistni] / M.y.values[mistni] - 1) * 100
print(f"\nFYZIKÁLNÍ DOPOČET pro místní ulice (třída 0–2, {mistni.sum()} senzorů): medián chyby {np.median(apf):.0f} %, do ±20 % {100 * np.mean(apf <= 20):.0f} %, do ±30 % {100 * np.mean(apf <= 30):.0f} %")
print(f"  koeficienty: {k_all[0]:.2f} aut na obyvatele za ulicí, {k_all[1]:.2f} aut na parkovací místo za ulicí, {k_all[2]:.3f} na osobu denní přítomnosti, {k_all[3]:.3f} × průjezd ze simulace, konstanta {k_all[4]:.0f}")
print(M[mistni].assign(dopocet=pf[mistni])[["nazev", "y", "dopocet", "spad3_obyv", "spad3_park"]].sort_values("y").round(0).to_string(index=False))
o2 = M.loc[ul_, ["nazev", "trida", "y"]].copy(); o2["odhad"] = np.exp(P2[ul_]); o2["chyba_%"] = (o2.odhad / o2.y - 1) * 100
print(o2.sort_values("y").round(0).to_string(index=False))
ae = np.abs(np.exp(P2) - M.y.values)
print(f"menší ulice: medián chyby {np.median(ae[ul_]):.0f} aut/den; správně pod/nad 3000 aut denně: {int(((M.y.values < 3000) == (np.exp(P2) < 3000))[ul_].sum())} z {ul_.sum()}")
M["odhad"] = np.exp(P); M["chyba_%"] = (M.odhad / M.y - 1) * 100
pd.set_option("display.width", 220)
m = sku["MENŠÍ ULICE CELKEM (místní ramena + senzory)"]
print("\nmenší ulice (senzory a místní ramena):")
print(M[m].sort_values("y")[["typ", "nazev", "trida", "y", "odhad", "chyba_%"]].round(0).to_string(index=False))
les = make_pipeline(imp(), RandomForestRegressor(500, min_samples_leaf=2, max_features=0.5, random_state=1)).fit(Xm(VSE), ylog)
print("\ndůležitost proměnných:", ", ".join(f"{k} {v:.2f}" for k, v in pd.Series(les[-1].feature_importances_, index=VSE).sort_values(ascending=False).head(14).items()))
M.to_csv(os.path.join(ROOT, "analyzy", "v4_mista.csv"), index=False)
