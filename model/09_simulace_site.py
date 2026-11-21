"""Simulace, kudy auta projíždějí městem, a test, o kolik zlepší odhad provozu na místech bez senzoru.

Postup (zjednodušený čtyřstupňový dopravní model):
  1. síť ulic z OSM s jízdními časy,
  2. zdroje a cíle cest: obyvatelé a denní přítomnost v 61 mikrozónách, dojížďka zvenku z dat Vodafone (vrstva C),
  3. gravitační rozdělení cest mezi zóny, přiřazení na nejrychlejší trasu,
  4. zatížení každé ulice -> vysvětlující proměnná pro model, test vynecháním vždy jednoho měřeného místa.

Cíl: denní počet aut v pracovní den (sčítače: oba směry; křižovatky: všechna vjíždějící auta).

Použití: uv run --with pandas --with geopandas --with pyogrio --with shapely --with pyproj --with scipy --with scikit-learn python -I 09_simulace_site.py <koren>
"""
import sys, os, json, glob, re, math, collections, warnings
import numpy as np, pandas as pd, geopandas as gpd
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from pyproj import Transformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import RidgeCV
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw")
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
RANK = {"motorway": 6, "trunk": 6, "motorway_link": 5, "trunk_link": 5, "primary": 5, "primary_link": 4, "secondary": 4,
        "secondary_link": 3, "tertiary": 3, "tertiary_link": 2, "unclassified": 2, "residential": 1, "living_street": 0}
KMH = {6: 100, 5: 50, 4: 48, 3: 42, 2: 35, 1: 27, 0: 12}
PEN = {6: 0, 5: 4, 4: 5, 3: 6, 2: 8, 1: 10, 0: 15}   # zdržení na konci úseku (s): křižovatky, přednosti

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
E_u, E_v, E_t, E_geom, E_rank, E_name, dir_edges = [], [], [], [], [], [], {}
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
            L = sum(math.dist(pts[j], pts[j + 1]) for j in range(len(pts) - 1))
            if L > 0:
                u, vv = node(seg[0]), node(seg[-1])
                eid = len(E_geom)
                E_geom.append(LineString(pts)); E_rank.append(r); E_name.append(tg.get("name", ""))
                t = L / (v / 3.6) + PEN[r]
                for a, b in ((u, vv),) if one else ((u, vv), (vv, u)):
                    if (a, b) not in dir_edges or t < dir_edges[(a, b)][0]:
                        dir_edges[(a, b)] = (t, eid)
            seg = [k]
NN = len(nxy); XY = np.array(nxy)
rows = np.array([a for a, b in dir_edges]); cols = np.array([b for a, b in dir_edges]); tt = np.array([dir_edges[k][0] for k in dir_edges])
G = csr_matrix((tt, (rows, cols)), shape=(NN, NN))
eid_of = {k: v[1] for k, v in dir_edges.items()}
print(f"síť: {NN} uzlů, {len(E_geom)} úseků, {len(dir_edges)} směrových hran")
node_rank = np.zeros(NN)
for (a, b), (t, eid) in dir_edges.items():
    node_rank[a] = max(node_rank[a], E_rank[eid]); node_rank[b] = max(node_rank[b], E_rank[eid])
kd_all = cKDTree(XY)
mist = np.where(node_rank <= 4)[0]            # napojení zón: ne na dálnici
kd_mist = cKDTree(XY[mist])

# ------------------------------------------------------------------ 2. zóny
mz = gpd.read_file(os.path.join(RAW, "mikrozony", "layer_2.geojson")).to_crs(5514)
uzly = gpd.GeoDataFrame({"n": mist}, geometry=[Point(*XY[i]) for i in mist], crs=5514)
j = gpd.sjoin(uzly, mz[["OBJECTID", "geometry"]], predicate="within")
zony = []
for _, z in mz.iterrows():
    nn = j.loc[j.OBJECTID == z.OBJECTID, "n"].values
    nn = nn[node_rank[nn] <= 3] if (node_rank[nn] <= 3).any() else nn
    if len(nn) == 0:
        nn = np.array([mist[kd_mist.query([z.geometry.centroid.x, z.geometry.centroid.y])[1]]])
    nn = nn[np.argsort(XY[nn, 0] + 0.37 * XY[nn, 1])]
    nn = nn[np.linspace(0, len(nn) - 1, min(6, len(nn))).astype(int)]
    zony.append(dict(nodes=nn, O=float(z.PopGrid_Nocni or 0), D=float(z.PopGrid_Denni or 0)))
print(f"zóny: {len(zony)}, obyvatel {sum(z['O'] for z in zony):.0f}, denní přítomnost {sum(z['D'] for z in zony):.0f}")

# vnější dojížďka: Vodafone, vrstva C (přesuny v pracovní dny do Olomouce), 20 pracovních dní, podíl Vodafonu ~1/3,5
ext = collections.Counter()
gdb = os.path.join(RAW, "vodafone", "rozbaleno", "Vodafone", "Vodafone_OLKR.gdb")
C = gpd.read_file(gdb, layer="OLKR_20221010_20221106_C")
C = C[(C.cil_nazev.str.strip() == "Olomouc") & (C.zdroj_nazev.str.strip() != "Olomouc") & (C.zdroj_den == "pracovny_den")]
minx, miny, maxx, maxy = XY[:, 0].min(), XY[:, 1].min(), XY[:, 0].max(), XY[:, 1].max()
okraj = np.where((node_rank >= 3) & ((XY[:, 0] < minx + 400) | (XY[:, 0] > maxx - 400) | (XY[:, 1] < miny + 400) | (XY[:, 1] > maxy - 400)))[0]
kd_okraj = cKDTree(XY[okraj])
src = C.groupby(["zdroj_agg_id"]).agg(pocet=("pocet", "sum"), geometry=("geometry", "first"))
for _, s in src.iterrows():
    g = s.geometry.geoms[0] if s.geometry.geom_type.startswith("Multi") else s.geometry
    x, y = g.coords[0]
    if minx + 400 < x < maxx - 400 and miny + 400 < y < maxy - 400:
        n = mist[kd_mist.query([x, y])[1]]
    else:
        n = okraj[kd_okraj.query([x, y])[1]]
    ext[int(n)] += s.pocet / 20 * 3.5
print(f"vnější dojížďka: {len(src)} zdrojových obcí a ORP -> {len(ext)} vstupních uzlů, {sum(ext.values()):.0f} cest osob denně do Olomouce")

# ------------------------------------------------------------------ 3. rozdělení a přiřazení
def prirad(zdroje, vahy_cile, tau=None):
    """zdroje: [(uzel, objem)], vahy_cile: pole přitažlivosti po uzlech. Vrací zatížení úseků (jednosměrně)."""
    load = np.zeros(len(E_geom))
    idx = np.array([s for s, _ in zdroje])
    for i0 in range(0, len(idx), 64):
        dist, pred = dijkstra(G, directed=True, indices=idx[i0:i0 + 64], return_predecessors=True)
        for r, (s, objem) in enumerate(zdroje[i0:i0 + 64]):
            d = dist[r]; w = vahy_cile.copy(); w[~np.isfinite(d)] = 0; w[s] = 0
            if tau:
                w = w * np.exp(-np.where(np.isfinite(d), d, 0) / tau)
            if w.sum() <= 0:
                continue
            w = w * objem / w.sum()
            p = pred[r]
            for n in np.argsort(-np.where(np.isfinite(d), d, -1)):
                if w[n] <= 0 or p[n] < 0:
                    continue
                load[eid_of[(p[n], n)]] += w[n]
                w[p[n]] += w[n]
    return load

A = np.zeros(NN)
for z in zony:
    A[z["nodes"]] += z["D"] / len(z["nodes"])
vnitrni = [(int(n), z["O"] / len(z["nodes"])) for z in zony for n in z["nodes"]]
zat = {}
for tau in (300, 600, 1200):
    zat[f"int{tau}"] = prirad(vnitrni, A, tau)
zat["ext"] = prirad([(n, v) for n, v in ext.items()], A, None)
top = list(dict.fromkeys(E_name[i] for i in np.argsort(-zat["int600"])[:80] if E_name[i]))[:8]
print("přiřazeno. Nejzatíženější ulice ve vnitřních cestách:", ", ".join(top))
top = list(dict.fromkeys(E_name[i] for i in np.argsort(-zat["ext"])[:80] if E_name[i]))[:8]
print("nejzatíženější ulice v dojížďce zvenku:", ", ".join(top))

# ------------------------------------------------------------------ 4. cílová veličina na měřených místech
L = pd.read_csv(os.path.join(ROOT, "data/zpracovano/lokality.csv"))
# sčítače: denní počet aut v obou směrech (Po–Čt)
c = pd.concat([pd.read_csv(f, usecols=["timestamp", "object_name", "measurement_key", "value"]) for f in glob.glob(os.path.join(RAW, "citiq/history/scitace_*.csv")) if os.path.getsize(f) > 1000])
c = c[c.measurement_key.str.contains("len")].drop_duplicates(["timestamp", "object_name", "measurement_key"])
c.loc[(c.value < 0) | (c.value > 5000), "value"] = np.nan
t = (pd.to_datetime(c.timestamp, utc=True) - pd.Timedelta(hours=1)).dt.tz_convert("Europe/Prague")
c["datum"], c["dow"], c["hod"] = t.dt.date, t.dt.day_of_week, t.dt.hour
h = c[c.dow < 4].groupby(["object_name", "datum", "hod"]).value.sum(min_count=8).reset_index().dropna()
d = h.groupby(["object_name", "datum"]).value.agg(["sum", "count"]).reset_index()
d = d[d["count"] >= 22]; d["sum"] = d["sum"] * 24 / d["count"]
dev = d.groupby("object_name")["sum"].median()
y = {}
for _, l in L[L.zdroj == "scitac"].iterrows():
    y[l.lok] = float(dev.reindex([n.strip() for n in l.nazev.split(",")]).sum())
nh = pd.read_csv(os.path.join(ROOT, "analyzy/nehody_na_auto.csv")).set_index("lok")
for _, l in L[L.zdroj == "semafor"].iterrows():
    if l.lok in nh.index:
        y[l.lok] = float(nh.mil_aut_rok[l.lok] * 1e6 / 365)
L = L[L.lok.map(lambda k: y.get(k, 0) > 50)].reset_index(drop=True)
L["y"] = L.lok.map(y)
strom = STRtree(E_geom)
for k in zat:
    L[f"sim_{k}_max"] = 0.0; L[f"sim_{k}_sum"] = 0.0
L0 = pd.read_csv(os.path.join(ROOT, "data/zpracovano/lokality.csv")).set_index("lok")
P = [Point(a, b) for a, b in zip(L0.loc[L.lok, "x"], L0.loc[L.lok, "y"])]
for i, (pt, zdroj) in enumerate(zip(P, L.zdroj)):
    r = 60 if zdroj == "semafor" else 40
    near = [e for e in strom.query(pt.buffer(r)) if E_geom[e].distance(pt) <= r]
    for k, v in zat.items():
        L.loc[i, f"sim_{k}_max"] = max((v[e] for e in near), default=0.0)
        L.loc[i, f"sim_{k}_sum"] = sum(v[e] for e in near)
L["je_scitac"] = (L.zdroj == "scitac").astype(int)
print(f"\nměřených míst: {len(L)} ({(L.zdroj == 'semafor').sum()} křižovatek, {(L.zdroj == 'scitac').sum()} sčítačů) | denní počet aut: medián {L.y.median():.0f}, rozsah {L.y.min():.0f}–{L.y.max():.0f}")
for k in ("int300", "int600", "int1200", "ext"):
    for s in ("max", "sum"):
        r = np.corrcoef(np.log(L[f"sim_{k}_{s}"] + 50), np.log(L.y))[0, 1]
        print(f"  korelace log(simulace {k} {s}) × log(měření): {r:+.2f}")

# ------------------------------------------------------------------ 5. test: vynechat jedno místo
STARE = [c for c in L.columns if c.startswith(("trida", "pruhy", "rychlost", "pocet_ulic", "jednosmerka", "km_", "dist_", "poi_", "mz_", "vf_", "nehody"))]
SIM = [c for c in L.columns if c.startswith("sim_")]
ylog = np.log(L.y.values)

def loo(fit_predict):
    p = np.zeros(len(L))
    for i in range(len(L)):
        tr = np.arange(len(L)) != i
        p[i] = fit_predict(tr, np.array([i]))[0]
    return p

def m_trida(tr, te):
    d = pd.DataFrame({"k": list(zip(L.zdroj[tr], L.trida_max[tr].fillna(-1))), "y": ylog[tr]}).groupby("k").y.median()
    return np.array([d.get((L.zdroj[i], L.trida_max.fillna(-1)[i]), np.median(ylog[tr][L.zdroj[tr].values == L.zdroj[i]])) for i in te])

def lin(cols):
    def f(tr, te):
        X = np.column_stack([np.log(L[c].values + 50) if c.startswith("sim_") else L[c].fillna(L[c].median()).values for c in cols])
        m = make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-2, 3, 20))).fit(X[tr], ylog[tr])
        return m.predict(X[te])
    return f

def les(cols):
    def f(tr, te):
        X = np.column_stack([np.log(L[c].values + 50) if c.startswith("sim_") else L[c].values for c in cols])
        m = make_pipeline(SimpleImputer(strategy="median"), RandomForestRegressor(400, min_samples_leaf=2, random_state=1)).fit(X[tr], ylog[tr])
        return m.predict(X[te])
    return f

MODELY = {
    "medián podle typu silnice (dosavadní nejlepší)": m_trida,
    "jen simulace (lineárně)": lin(["je_scitac", "sim_int600_sum", "sim_ext_sum"]),
    "simulace + typ silnice (lineárně)": lin(["je_scitac", "sim_int600_sum", "sim_int600_max", "sim_ext_sum", "sim_ext_max", "trida_max", "pruhy_max"]),
    "náhodný les: jen dosavadní proměnné": les(["je_scitac"] + STARE),
    "náhodný les: simulace + typ silnice": les(["je_scitac", "trida_max", "pruhy_max", "rychlost_max"] + SIM),
    "náhodný les: všechno": les(["je_scitac"] + STARE + SIM),
}
print(f"\nTEST: odhad denního počtu aut na místě, které model neviděl (vynecháno vždy jedno z {len(L)} míst)")
print(f"{'model':<48}{'medián chyby':>14}{'křižovatky':>12}{'sčítače':>10}{'do ±20 %':>10}{'do ±30 %':>10}{'do 2×':>8}")
vysl = {}
for nazev, f in MODELY.items():
    p = loo(f); pom = np.exp(p - ylog); ape = np.abs(pom - 1) * 100
    vysl[nazev] = p
    s = (L.zdroj == "scitac").values
    print(f"{nazev:<48}{np.median(ape):>12.0f} %{np.median(ape[~s]):>10.0f} %{np.median(ape[s]):>8.0f} %{100 * np.mean(ape <= 20):>8.0f} %{100 * np.mean(ape <= 30):>8.0f} %{100 * np.mean((pom >= .5) & (pom <= 2)):>6.0f} %")
nej = min(vysl, key=lambda k: np.median(np.abs(np.exp(vysl[k] - ylog) - 1)))
out = L[["lok", "zdroj", "nazev", "trida_max", "y"]].copy(); out["odhad"] = np.exp(vysl[nej]); out["chyba_%"] = (out.odhad / out.y - 1) * 100
out["nazev"] = out.nazev.str[:38]
pd.set_option("display.width", 200)
print(f"\nnejlepší model: {nej}. Sčítače (menší ulice):")
print(out[out.zdroj == "scitac"].sort_values("y")[["nazev", "trida_max", "y", "odhad", "chyba_%"]].round(0).to_string(index=False))
out.to_csv(os.path.join(ROOT, "analyzy", "simulace_site_test.csv"), index=False)
np.save(os.path.join(ROOT, "data/zpracovano/simulace_zatizeni_int600.npy"), zat["int600"])
