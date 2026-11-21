"""Simulace průjezdu sítí, verze 2, a test na místech bez senzoru (včetně 9 dalších měřených menších ulic).

Změny proti verzi 1:
  - cesty začínají a končí na všech místních uzlech zóny (ne v pár bodech), takže i malé ulice dostanou místní dopravu,
  - auta se rozloží na víc tras (4 průchody s náhodně pozměněnými jízdními časy),
  - zdržení se počítá jen na skutečných křižovatkách,
  - u sčítače se bere zatížení úseku té ulice, na které stojí (podle jména), ne nejzatíženější úsek v okolí,
  - přibylo 9 měřených míst na menších ulicích (kalibrované senzory CITIQ, jeden den měření 20. 11. 2026).

Použití: uv run --with pandas --with geopandas --with pyogrio --with shapely --with pyproj --with scipy --with scikit-learn python -I 10_simulace_v2.py <koren>
"""
import sys, os, json, glob, re, math, collections, warnings, unicodedata
import numpy as np, pandas as pd, geopandas as gpd
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from pyproj import Transformer
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import RidgeCV
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw")
rng = np.random.default_rng(7)
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
RANK = {"motorway": 6, "trunk": 6, "motorway_link": 5, "trunk_link": 5, "primary": 5, "primary_link": 4, "secondary": 4,
        "secondary_link": 3, "tertiary": 3, "tertiary_link": 2, "unclassified": 2, "residential": 1, "living_street": 0}
KMH = {6: 100, 5: 50, 4: 48, 3: 44, 2: 36, 1: 28, 0: 12}
PEN = {6: 0, 5: 6, 4: 7, 3: 8, 2: 10, 1: 12, 0: 18}   # zdržení na křižovatce (s)


def norm(s):
    s = unicodedata.normalize("NFKD", str(s).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9 ]", " ", s)


# ------------------------------------------------------------------ 1. síť
ways = [e for e in json.load(open(os.path.join(RAW, "osm", "silnice.json")))["elements"] if len(e.get("geometry", [])) >= 2]
cnt = collections.Counter()
for w in ways:
    for k in {(round(p["lon"], 7), round(p["lat"], 7)) for p in w["geometry"]}:
        cnt[k] += 1
nid, nxy = {}, []
def node(k):
    if k not in nid:
        nid[k] = len(nxy); nxy.append(tk(*k))
    return nid[k]
segs = []   # (u, v, délka, rychlost m/s, rank, jméno, jednosměrka, geometrie)
for w in ways:
    tg = w["tags"]; r = RANK.get(tg["highway"], 1)
    try:
        v = min(float(str(tg.get("maxspeed", "")).split(";")[0]) * 0.85, KMH[r] * 1.3)
    except ValueError:
        v = KMH[r]
    one = tg.get("oneway") in ("yes", "1", "true") or tg["highway"] in ("motorway", "motorway_link") or tg.get("junction") == "roundabout"
    keys = [(round(p["lon"], 7), round(p["lat"], 7)) for p in w["geometry"]]
    seg = [keys[0]]
    for i, k in enumerate(keys[1:], 1):
        seg.append(k)
        if cnt[k] >= 2 or i == len(keys) - 1:
            pts = [tk(*q) for q in seg]
            Lm = sum(math.dist(pts[j], pts[j + 1]) for j in range(len(pts) - 1))
            if Lm > 0:
                segs.append((node(seg[0]), node(seg[-1]), Lm, v / 3.6, r, tg.get("name", ""), one, LineString(pts)))
            seg = [k]
NN = len(nxy); XY = np.array(nxy); NE = len(segs)
deg = np.zeros(NN, int)
for u, v, *_ in segs:
    deg[u] += 1; deg[v] += 1
E_geom = [s[7] for s in segs]; E_rank = np.array([s[4] for s in segs]); E_name = [s[5] for s in segs]; E_len = np.array([s[2] for s in segs])
E_nname = [norm(n) for n in E_name]
base_t = np.array([s[2] / s[3] + (PEN[s[4]] if deg[s[1]] >= 3 else 0) * 0.5 + (PEN[s[4]] if deg[s[0]] >= 3 else 0) * 0.5 for s in segs])
dir_list = []   # (a, b, eid)
for e, (u, v, Lm, sp, r, nm, one, g) in enumerate(segs):
    dir_list.append((u, v, e))
    if not one:
        dir_list.append((v, u, e))
DA = np.array([d[0] for d in dir_list]); DB = np.array([d[1] for d in dir_list]); DE = np.array([d[2] for d in dir_list])
eid_of = {}
def graf(t_edge):
    """CSR graf; při souběžných hranách mezi stejnými uzly se bere rychlejší."""
    best = {}
    for a, b, e in dir_list:
        t = t_edge[e]
        if (a, b) not in best or t < best[(a, b)][0]:
            best[(a, b)] = (t, e)
    eid_of.clear(); eid_of.update({a * NN + b: v[1] for (a, b), v in best.items()})
    return csr_matrix(([v[0] for v in best.values()], ([k[0] for k in best], [k[1] for k in best])), shape=(NN, NN))
node_rank = np.zeros(NN)
for u, v, Lm, sp, r, *_ in segs:
    node_rank[u] = max(node_rank[u], r); node_rank[v] = max(node_rank[v], r)
print(f"síť: {NN} uzlů, {NE} úseků")
mist = np.where(node_rank <= 4)[0]
kd_mist = cKDTree(XY[mist])

# ------------------------------------------------------------------ 2. zóny a vnější dojížďka
mz = gpd.read_file(os.path.join(RAW, "mikrozony", "layer_2.geojson")).to_crs(5514)
lok_uzly = np.where(node_rank <= 3)[0]
uz = gpd.GeoDataFrame({"n": lok_uzly}, geometry=[Point(*XY[i]) for i in lok_uzly], crs=5514)
j = gpd.sjoin(uz, mz[["OBJECTID", "geometry"]], predicate="within")
A = np.zeros(NN); zdroje_int = []; hust_noc = np.zeros(NN); hust_den = np.zeros(NN)
for _, z in mz.iterrows():
    nn = j.loc[j.OBJECTID == z.OBJECTID, "n"].values
    if len(nn) == 0:
        nn = np.array([mist[kd_mist.query([z.geometry.centroid.x, z.geometry.centroid.y])[1]]])
    O, D = float(z.PopGrid_Nocni or 0), float(z.PopGrid_Denni or 0)
    A[nn] += D / len(nn)
    vyber = nn[np.argsort(XY[nn, 0] + 0.37 * XY[nn, 1])][np.linspace(0, len(nn) - 1, min(12, len(nn))).astype(int)]
    zdroje_int += [(int(n), O / len(vyber)) for n in vyber]
    pl = max(float(z.Plocha_mikrozony_km2 or 0.01), 0.01)
    hust_noc[nn] = O / pl; hust_den[nn] = D / pl
gdb = os.path.join(RAW, "vodafone", "rozbaleno", "Vodafone", "Vodafone_OLKR.gdb")
C = gpd.read_file(gdb, layer="OLKR_20221010_20221106_C")
C = C[(C.cil_nazev.str.strip() == "Olomouc") & (C.zdroj_nazev.str.strip() != "Olomouc") & (C.zdroj_den == "pracovny_den")]
minx, miny, maxx, maxy = XY[:, 0].min(), XY[:, 1].min(), XY[:, 0].max(), XY[:, 1].max()
okraj = np.where((node_rank >= 3) & ((XY[:, 0] < minx + 400) | (XY[:, 0] > maxx - 400) | (XY[:, 1] < miny + 400) | (XY[:, 1] > maxy - 400)))[0]
kd_okraj = cKDTree(XY[okraj]); ext = collections.Counter()
for _, s in C.groupby("zdroj_agg_id").agg(pocet=("pocet", "sum"), geometry=("geometry", "first")).iterrows():
    g = s.geometry.geoms[0] if s.geometry.geom_type.startswith("Multi") else s.geometry
    x, y = g.coords[0]
    n = mist[kd_mist.query([x, y])[1]] if (minx + 400 < x < maxx - 400 and miny + 400 < y < maxy - 400) else okraj[kd_okraj.query([x, y])[1]]
    ext[int(n)] += s.pocet / 20 * 3.5
zdroje_ext = list(ext.items())
print(f"vnitřních zdrojů {len(zdroje_int)}, cílových uzlů {(A > 0).sum()}, vnějších vstupů {len(zdroje_ext)}")

# ------------------------------------------------------------------ 3. přiřazení na víc tras
def prirad(G, zdroje, tau):
    load = np.zeros(NE)
    idx = np.array([s for s, _ in zdroje])
    for i0 in range(0, len(idx), 128):
        dist, pred = dijkstra(G, directed=True, indices=idx[i0:i0 + 128], return_predecessors=True)
        for r, (s, objem) in enumerate(zdroje[i0:i0 + 128]):
            d = dist[r]; fin = np.isfinite(d)
            w = np.where(fin, A, 0.0); w[s] = 0
            if tau:
                w = w * np.exp(-np.where(fin, d, 0) / tau)
            tot = w.sum()
            if tot <= 0:
                continue
            w = w * objem / tot
            p = pred[r]
            for n in np.argsort(-np.where(fin, d, -1.0)):
                wn = w[n]
                if wn <= 0:
                    continue
                pn = p[n]
                if pn < 0:
                    continue
                load[eid_of[pn * NN + n]] += wn
                w[pn] += wn
    return load

K = 4
zat_int = np.zeros(NE); zat_ext = np.zeros(NE)
for k in range(K):
    t = base_t * rng.lognormal(0, 0.30, NE)
    G = graf(t)
    zat_int += prirad(G, zdroje_int, 600) / K
    zat_ext += prirad(G, zdroje_ext, None) / K
    print(f"  průchod {k + 1}/{K} hotov", flush=True)
np.save(os.path.join(ROOT, "data/zpracovano/simulace_v2_int.npy"), zat_int)
np.save(os.path.join(ROOT, "data/zpracovano/simulace_v2_ext.npy"), zat_ext)

# ------------------------------------------------------------------ 4. měřená místa
L = pd.read_csv(os.path.join(ROOT, "data/zpracovano/lokality.csv"))
c = pd.concat([pd.read_csv(f, usecols=["timestamp", "object_name", "measurement_key", "value"]) for f in glob.glob(os.path.join(RAW, "citiq/history/scitace_*.csv")) if os.path.getsize(f) > 1000])
c = c[c.measurement_key.str.contains("len")].drop_duplicates(["timestamp", "object_name", "measurement_key"])
c.loc[(c.value < 0) | (c.value > 5000), "value"] = np.nan
t = (pd.to_datetime(c.timestamp, utc=True) - pd.Timedelta(hours=1)).dt.tz_convert("Europe/Prague")
c["datum"], c["dow"], c["hod"] = t.dt.date, t.dt.day_of_week, t.dt.hour
h = c[c.dow < 4].groupby(["object_name", "datum", "hod"]).value.sum(min_count=8).reset_index().dropna()
d = h.groupby(["object_name", "datum"]).value.agg(["sum", "count"]).reset_index()
d = d[d["count"] >= 22]; d["sum"] = d["sum"] * 24 / d["count"]
dev = d.groupby("object_name")["sum"].median()
mista = []
for _, l in L[L.zdroj == "scitac"].iterrows():
    yy = float(dev.reindex([n.strip() for n in l.nazev.split(",")]).sum())
    ul = re.sub(r"^03551\.", "", l.nazev.split(",")[0]); ul = re.sub(r"\.(IN|OUT|1OUT|mid\.OUT)$", "", ul).split(".")[0] if not ul.startswith("17") else "17. listopadu"
    mista.append(dict(lok=l.lok, zdroj="scitac", nazev=l.nazev[:40], x=l.x, yk=l.y, y=yy, ulice=re.sub(r"\d+$", "", ul)))
nh = pd.read_csv(os.path.join(ROOT, "analyzy/nehody_na_auto.csv")).set_index("lok")
for _, l in L[L.zdroj == "semafor"].iterrows():
    if l.lok in nh.index:
        mista.append(dict(lok=l.lok, zdroj="semafor", nazev=l.nazev[:40], x=l.x, yk=l.y, y=float(nh.mil_aut_rok[l.lok] * 1e6 / 365), ulice=""))
# nová místa: kalibrované senzory, jeden den (pátek 20. 11. 2026)
g = json.load(open(os.path.join(RAW, "citiq", "dopravni-senzory-olomouc.geojson")))
nov = collections.defaultdict(lambda: dict(y=0.0, lat=[], lon=[]))
stare = {n.strip() for l in L[L.zdroj == "scitac"].nazev for n in l.split(",")}
for r in g:
    if r["measurement_key"] != "device_summary_positive_flow" or r["value"] is None:
        continue
    n = r["object_name"]
    if n in stare or re.search(r"Billa|Parkoviště", n):
        continue
    m = re.match(r"^(.*?)\.(.*?)\.[AB]\.", n)
    klic = m.group(2) if m else re.sub(r"\.(IN|OUT)$", "", n)
    ul = m.group(1) if m else klic
    nov[(klic, ul)]["y"] += r["value"]; nov[(klic, ul)]["lat"].append(r["location"]["lat"]); nov[(klic, ul)]["lon"].append(r["location"]["lon"])
for (klic, ul), v in nov.items():
    x, yk = tk(float(np.mean(v["lon"])), float(np.mean(v["lat"])))
    mista.append(dict(lok="N_" + klic.replace(" ", "_"), zdroj="novy", nazev=klic + " (1 den)", x=x, yk=yk, y=v["y"], ulice=ul))
M = pd.DataFrame(mista)
M = M[M.y > 50].reset_index(drop=True)
M["mala"] = (M.zdroj != "semafor").astype(int)

strom = STRtree(E_geom)
kd_hl = cKDTree(np.array([[g.interpolate(0.5, normalized=True).x, g.interpolate(0.5, normalized=True).y] for g, r in zip(E_geom, E_rank) if r >= 4]))
cx, cy = tk(17.2509, 49.5938)
delka_ulice = collections.Counter()
for n, Lm in zip(E_nname, E_len):
    delka_ulice[n] += Lm
F = []
for _, m in M.iterrows():
    pt = Point(m.x, m.yk); r = 70 if m.zdroj == "semafor" else 60
    near = [e for e in strom.query(pt.buffer(r)) if E_geom[e].distance(pt) <= r]
    if m.zdroj == "semafor" or not near:
        use = near
    else:
        slova = [s for s in norm(m.ulice).split() if len(s) >= 4]
        key = max(slova, key=len) if slova else ""
        shod = [e for e in near if key and key in E_nname[e]]
        use = [min(shod or near, key=lambda e: E_geom[e].distance(pt))]
    f = dict(sim_int=sum(zat_int[e] for e in use) if m.zdroj == "semafor" else zat_int[use[0]] if use else 0,
             sim_ext=sum(zat_ext[e] for e in use) if m.zdroj == "semafor" else zat_ext[use[0]] if use else 0,
             trida=max((E_rank[e] for e in use), default=np.nan), trida_okoli=max((E_rank[e] for e in near), default=np.nan),
             n_useku=len(near), delka_ulice=max((delka_ulice[E_nname[e]] for e in use if E_nname[e].strip()), default=0),
             dist_hlavni=kd_hl.query([m.x, m.yk])[0], dist_centrum=math.hypot(m.x - cx, m.yk - cy))
    n0 = kd_mist.query([m.x, m.yk])[1]
    f["hust_noc"], f["hust_den"] = hust_noc[mist[n0]], hust_den[mist[n0]]
    F.append(f)
M = pd.concat([M, pd.DataFrame(F)], axis=1)
M["sim"] = M.sim_int + M.sim_ext
print(f"\nměřených míst: {len(M)} = {(M.zdroj == 'semafor').sum()} křižovatek + {(M.zdroj == 'scitac').sum()} sčítačů + {(M.zdroj == 'novy').sum()} nových senzorů na menších ulicích")
for sk, mm in (("všechna místa", M), ("křižovatky", M[M.mala == 0]), ("menší ulice", M[M.mala == 1])):
    print(f"  korelace log(simulace) × log(měření), {sk}: {np.corrcoef(np.log(mm.sim + 30), np.log(mm.y))[0, 1]:+.2f}")

# ------------------------------------------------------------------ 5. test vynecháním jednoho místa
STARE = [c for c in L.columns if c.startswith(("km_", "poi_", "mz_", "vf_", "nehody", "dist_nadrazi", "dist_fnol", "pruhy", "rychlost"))]
M = M.merge(L[["lok"] + STARE], on="lok", how="left")
ylog = np.log(M.y.values)
ZAKL = ["mala", "trida", "trida_okoli", "n_useku", "delka_ulice", "dist_hlavni", "dist_centrum", "hust_noc", "hust_den"]
SIMF = ["sim_int", "sim_ext"]

def X_of(cols):
    return np.column_stack([np.log(M[c].values + 30) if c.startswith("sim") or c in ("delka_ulice", "dist_hlavni") else M[c].values for c in cols])

def loo(maker, cols):
    X = X_of(cols); p = np.zeros(len(M))
    for i in range(len(M)):
        tr = np.arange(len(M)) != i
        p[i] = maker().fit(X[tr], ylog[tr]).predict(X[[i]])[0]
    return p

def trida_median():
    p = np.zeros(len(M))
    for i in range(len(M)):
        tr = M.index != i
        s = M[tr & (M.mala == M.mala[i]) & (M.trida == M.trida[i])]
        s = s if len(s) >= 2 else M[tr & (M.mala == M.mala[i])]
        p[i] = np.log(s.y).median()
    return p

lin = lambda: make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), RidgeCV(alphas=np.logspace(-2, 3, 20)))
les = lambda: make_pipeline(SimpleImputer(strategy="median"), RandomForestRegressor(500, min_samples_leaf=2, random_state=1))
gbm = lambda: make_pipeline(SimpleImputer(strategy="median"), GradientBoostingRegressor(n_estimators=250, max_depth=2, learning_rate=0.04, subsample=0.8, random_state=1))
vysl = {"medián podle typu ulice": trida_median(),
        "jen simulace (lineárně)": loo(lin, ["mala"] + SIMF),
        "simulace + síť (lineárně)": loo(lin, ZAKL + SIMF),
        "náhodný les: síť bez simulace": loo(les, ZAKL),
        "náhodný les: síť + simulace": loo(les, ZAKL + SIMF),
        "boosting: síť + simulace": loo(gbm, ZAKL + SIMF),
        "náhodný les: všechno": loo(les, ZAKL + SIMF + STARE)}
print(f"\nTEST: denní počet aut na místě, které model neviděl ({len(M)} míst, vynecháno vždy jedno)")
print(f"{'model':<34}{'medián chyby':>13}{'křižovatky':>12}{'menší ulice':>13}{'malé do ±20 %':>15}{'malé do ±30 %':>15}{'malé do 2×':>12}")
mal = (M.mala == 1).values
for nazev, p in vysl.items():
    pom = np.exp(p - ylog); ape = np.abs(pom - 1) * 100
    print(f"{nazev:<34}{np.median(ape):>11.0f} %{np.median(ape[~mal]):>10.0f} %{np.median(ape[mal]):>11.0f} %{100 * np.mean(ape[mal] <= 20):>13.0f} %{100 * np.mean(ape[mal] <= 30):>13.0f} %{100 * np.mean((pom[mal] >= .5) & (pom[mal] <= 2)):>10.0f} %")
nej = min(vysl, key=lambda k: np.median(np.abs(np.exp(vysl[k] - ylog) - 1)[mal]))
out = M[["lok", "zdroj", "nazev", "ulice", "trida", "y", "sim"]].copy(); out["odhad"] = np.exp(vysl[nej]); out["chyba_%"] = (out.odhad / out.y - 1) * 100
pd.set_option("display.width", 220)
print(f"\nnejlepší na menších ulicích: {nej}")
print(out[mal].sort_values("y")[["nazev", "trida", "y", "sim", "odhad", "chyba_%"]].round(0).to_string(index=False))
out.to_csv(os.path.join(ROOT, "analyzy", "simulace_v2_test.csv"), index=False)
