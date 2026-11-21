"""Verze 3: všechno, co může pomoct odhadu provozu na menších ulicích.

Navíc proti verzi 2:
  simulace: cesty do obchodů a k parkovištím, výjezdy obyvatel z města, průjezdnost sítě (betweenness) místní i celoměstská
  ulice:    linky MHD, povolená rychlost, pruhy, jednosměrka, délka ulice, na jak velké silnice se napojuje (zkratka),
            počet adres na ulici a v okolí (RÚIAN), nehody na ulici 2023–25 (jízdní i do zaparkovaných aut), obchody a parkoviště v okolí
  modely:   lineární, náhodný les, boosting, fyzikální směs složek simulace, dvoustupňový model

Použití: uv run --with pandas --with geopandas --with pyogrio --with shapely --with pyproj --with scipy --with scikit-learn python -I 11_vsechno.py <koren>
"""
import sys, os, json, glob, re, math, collections, warnings, unicodedata
import numpy as np, pandas as pd, geopandas as gpd
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from scipy.optimize import nnls
from pyproj import Transformer
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor
from sklearn.linear_model import RidgeCV, LassoCV
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw"); ZP = os.path.join(ROOT, "data", "zpracovano")
rng = np.random.default_rng(7)
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
RANK = {"motorway": 6, "trunk": 6, "motorway_link": 5, "trunk_link": 5, "primary": 5, "primary_link": 4, "secondary": 4,
        "secondary_link": 3, "tertiary": 3, "tertiary_link": 2, "unclassified": 2, "residential": 1, "living_street": 0}
KMH = {6: 100, 5: 50, 4: 48, 3: 44, 2: 36, 1: 28, 0: 12}
PEN = {6: 0, 5: 6, 4: 7, 3: 8, 2: 10, 1: 12, 0: 18}


def norm(s):
    s = unicodedata.normalize("NFKD", str(s).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s)).strip()


def cislo(v):
    try:
        return float(str(v).split(";")[0])
    except (TypeError, ValueError):
        return np.nan


# ------------------------------------------------------------------ síť (stejně jako ve verzi 2)
ways = [e for e in json.load(open(os.path.join(RAW, "osm", "silnice.json")))["elements"] if len(e.get("geometry", [])) >= 2]
linky = collections.Counter()
lf = os.path.join(RAW, "osm", "linky_mhd.json")
if os.path.exists(lf):
    for r in json.load(open(lf))["elements"]:
        for m in r.get("members", []):
            if m["type"] == "way":
                linky[m["ref"]] += 1
cnt = collections.Counter()
for w in ways:
    for k in {(round(p["lon"], 7), round(p["lat"], 7)) for p in w["geometry"]}:
        cnt[k] += 1
nid, nxy = {}, []
def node(k):
    if k not in nid:
        nid[k] = len(nxy); nxy.append(tk(*k))
    return nid[k]
segs = []
for w in ways:
    tg = w["tags"]; r = RANK.get(tg["highway"], 1)
    ms = cislo(tg.get("maxspeed"))
    v = KMH[r] if np.isnan(ms) else min(ms * 0.85, KMH[r] * 1.3)
    one = tg.get("oneway") in ("yes", "1", "true") or tg["highway"] in ("motorway", "motorway_link") or tg.get("junction") == "roundabout"
    keys = [(round(p["lon"], 7), round(p["lat"], 7)) for p in w["geometry"]]
    seg = [keys[0]]
    for i, k in enumerate(keys[1:], 1):
        seg.append(k)
        if cnt[k] >= 2 or i == len(keys) - 1:
            pts = [tk(*q) for q in seg]
            Lm = sum(math.dist(pts[j], pts[j + 1]) for j in range(len(pts) - 1))
            if Lm > 0:
                segs.append(dict(u=node(seg[0]), v=node(seg[-1]), L=Lm, sp=v / 3.6, r=r, name=tg.get("name", ""), one=one, geom=LineString(pts),
                                 ms=ms, lanes=cislo(tg.get("lanes")), linky=linky.get(w["id"], 0), z30=1 if (ms <= 30 or tg["highway"] == "living_street") else 0))
            seg = [k]
NN = len(nxy); XY = np.array(nxy); NE = len(segs)
deg = np.zeros(NN, int)
for s in segs:
    deg[s["u"]] += 1; deg[s["v"]] += 1
E_geom = [s["geom"] for s in segs]; E_rank = np.array([s["r"] for s in segs]); E_len = np.array([s["L"] for s in segs])
E_nname = [norm(s["name"]) for s in segs]
base_t = np.array([s["L"] / s["sp"] + (PEN[s["r"]] if deg[s["v"]] >= 3 else 0) * 0.5 + (PEN[s["r"]] if deg[s["u"]] >= 3 else 0) * 0.5 for s in segs])
dir_list = [(s["u"], s["v"], e) for e, s in enumerate(segs)] + [(s["v"], s["u"], e) for e, s in enumerate(segs) if not s["one"]]
eid_of = {}
def graf(t_edge):
    best = {}
    for a, b, e in dir_list:
        if (a, b) not in best or t_edge[e] < best[(a, b)][0]:
            best[(a, b)] = (t_edge[e], e)
    eid_of.clear(); eid_of.update({a * NN + b: v[1] for (a, b), v in best.items()})
    return csr_matrix(([v[0] for v in best.values()], ([k[0] for k in best], [k[1] for k in best])), shape=(NN, NN))
node_rank = np.zeros(NN)
for s in segs:
    node_rank[s["u"]] = max(node_rank[s["u"]], s["r"]); node_rank[s["v"]] = max(node_rank[s["v"]], s["r"])
mist = np.where(node_rank <= 4)[0]; kd_mist = cKDTree(XY[mist])
lok_uzly = np.where(node_rank <= 3)[0]
print(f"síť: {NN} uzlů, {NE} úseků, úseků s linkou MHD: {sum(1 for s in segs if s['linky'])}")

# ------------------------------------------------------------------ zóny, přitažlivosti, vnější vstupy
mz = gpd.read_file(os.path.join(RAW, "mikrozony", "layer_2.geojson")).to_crs(5514)
uz = gpd.GeoDataFrame({"n": lok_uzly}, geometry=[Point(*XY[i]) for i in lok_uzly], crs=5514)
j = gpd.sjoin(uz, mz[["OBJECTID", "geometry"]], predicate="within")
A_den = np.zeros(NN); A_res = np.zeros(NN); zdroje_int = []; hust_noc = np.zeros(NN); hust_den = np.zeros(NN)
for _, z in mz.iterrows():
    nn = j.loc[j.OBJECTID == z.OBJECTID, "n"].values
    if len(nn) == 0:
        nn = np.array([mist[kd_mist.query([z.geometry.centroid.x, z.geometry.centroid.y])[1]]])
    O, D = float(z.PopGrid_Nocni or 0), float(z.PopGrid_Denni or 0)
    A_den[nn] += D / len(nn); A_res[nn] += O / len(nn)
    vyber = nn[np.argsort(XY[nn, 0] + 0.37 * XY[nn, 1])][np.linspace(0, len(nn) - 1, min(12, len(nn))).astype(int)]
    zdroje_int += [(int(n), O / len(vyber)) for n in vyber]
    pl = max(float(z.Plocha_mikrozony_km2 or 0.01), 0.01)
    hust_noc[nn] = O / pl; hust_den[nn] = D / pl
VAHA = {"mall": 1.0, "supermarket": 0.25, "department_store": 0.25, "convenience": 0.02, "fuel": 0.05, "hospital": 0.5,
        "clinic": 0.05, "university": 0.15, "college": 0.05, "school": 0.04, "kindergarten": 0.03, "cinema": 0.05, "bus_station": 0.1, "station": 0.2}
A_obch = np.zeros(NN); A_park = np.zeros(NN); obch_xy, obch_w, park_xy = [], [], []
for e in json.load(open(os.path.join(RAW, "osm", "poi.json")))["elements"]:
    tg = e.get("tags", {}); lat = e.get("lat") or (e.get("center") or {}).get("lat"); lon = e.get("lon") or (e.get("center") or {}).get("lon")
    if lat is None:
        continue
    druh = tg.get("amenity") or tg.get("shop") or tg.get("railway")
    x, y = tk(lon, lat); n = mist[kd_mist.query([x, y])[1]]
    if druh == "parking":
        kap = cislo(tg.get("capacity")); A_park[n] += (kap if kap == kap else 25); park_xy.append((x, y))
    elif druh in VAHA:
        A_obch[n] += VAHA[druh]; obch_xy.append((x, y)); obch_w.append(VAHA[druh])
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
vzorek = rng.choice(lok_uzly, 400, replace=False)
A_uni = np.zeros(NN); A_uni[lok_uzly] = 1.0

# ------------------------------------------------------------------ přiřazení
def prirad(G, zdroje, A, tau):
    load = np.zeros(NE); idx = np.array([s for s, _ in zdroje])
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
            w = w * objem / tot; p = pred[r]
            for n in np.argsort(-np.where(fin, d, -1.0)):
                wn = w[n]
                if wn <= 0:
                    continue
                pn = p[n]
                if pn < 0:
                    continue
                load[eid_of[pn * NN + n]] += wn; w[pn] += wn
    return load

SLOZKY = {"int": (zdroje_int, A_den, 600), "ext": (zdroje_ext, A_den, None), "obch": (zdroje_int, A_obch, 600), "park": (zdroje_int, A_park, 600),
          "ven": (zdroje_ext, A_res, None), "bc_glob": ([(int(n), 1.0) for n in vzorek], A_uni, None), "bc_lok": ([(int(n), 1.0) for n in vzorek], A_uni, 240)}
cache = os.path.join(ZP, "simulace_v3.npz")
if os.path.exists(cache) and np.load(cache)["int"].shape[0] == NE:
    Z = dict(np.load(cache)); print("simulace načtena z mezipaměti")
else:
    Z = {k: np.zeros(NE) for k in SLOZKY}; K = 3
    for k in range(K):
        G = graf(base_t * rng.lognormal(0, 0.30, NE))
        for nazev, (zd, A, tau) in SLOZKY.items():
            Z[nazev] += prirad(G, zd, A, tau) / K
        print(f"  průchod {k + 1}/{K} hotov", flush=True)
    np.savez(cache, **Z)

# ------------------------------------------------------------------ adresy a nehody
adr = pd.read_csv(glob.glob(os.path.join(RAW, "ruian", "adr", "*.csv"))[0], sep=";", encoding="cp1250")
adr["x"], adr["y"] = -adr["Souřadnice Y"], -adr["Souřadnice X"]
adr = adr.dropna(subset=["x", "y"]); adr["nul"] = adr["Název ulice"].map(norm)
adr_ulice = adr.groupby("nul").size(); kd_adr = cKDTree(adr[["x", "y"]].values)
def tab(path):
    s = open(path, encoding="cp1250", errors="replace").read()
    hdr = [h.strip() for h in re.findall(r"<TH>(.*?)</TH>", s)]
    return pd.DataFrame([[t.strip() for t in re.findall(r"<TD>(.*?)</TD>", tr, re.S)][:len(hdr)] for tr in re.findall(r"<TR>(.*?)</TR>", s, re.S) if "<TD>" in tr], columns=hdr)
N = []
for rok in (2023, 2024, 2025):
    g = tab(os.path.join(RAW, "nehody", str(rok), "IntGPS.xls")); g = g[g["h"].str.upper() == "OLOMOUC"][["p1", "d", "e"]]
    N.append(g.merge(tab(os.path.join(RAW, "nehody", str(rok), "Inehody.xls"))[["p1", "p6"]], on="p1"))
N = pd.concat(N); N["x"], N["y"] = N.e.astype(float), N.d.astype(float)
kd_nj = cKDTree(N.loc[N.p6 != "2", ["x", "y"]].values); kd_np = cKDTree(N.loc[N.p6 == "2", ["x", "y"]].values)
obch_xy = np.array(obch_xy); obch_w = np.array(obch_w); kd_park = cKDTree(np.array(park_xy))

# ------------------------------------------------------------------ měřená místa (stejně jako verze 2)
L = pd.read_csv(os.path.join(ZP, "lokality.csv"))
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
nh = pd.read_csv(os.path.join(ROOT, "analyzy/nehody_na_auto.csv")).set_index("lok")
for _, l in L[L.zdroj == "semafor"].iterrows():
    if l.lok in nh.index:
        mista.append(dict(lok=l.lok, zdroj="semafor", nazev=l.nazev[:40], x=l.x, yk=l.y, y=float(nh.mil_aut_rok[l.lok] * 1e6 / 365), ulice="", smery=2, zarizeni=0))
# sčítače a kalibrované senzory: jedno fyzické místo = všechna zařízení do 80 m; denní počet = oba směry dohromady
g = json.load(open(os.path.join(RAW, "citiq", "dopravni-senzory-olomouc.geojson")))
zar = {}
for r in g:
    n = r["object_name"]
    if re.search(r"Billa|Parkoviště", n):
        continue
    z = zar.setdefault(n, dict(lat=r["location"]["lat"], lon=r["location"]["lon"], den=0.0))
    if r["measurement_key"] == "device_summary_positive_flow" and r["value"] is not None:
        z["den"] += r["value"]
# zařízení, která mají historii, ale v jednodenním výpisu chybí (Kafkova, 17. listopadu Jih): poloha z přehledu sčítačů
for ft in json.load(open(os.path.join(RAW, "citiq", "olomouc-traffic.geojson")))["features"]:
    n = ft["properties"].get("device_nick")
    if n and n not in zar and n in dev.index and not re.search(r"Billa|Parkoviště", n):
        lon, lat = ft["geometry"]["coordinates"][:2]
        zar[n] = dict(lat=lat, lon=lon, den=0.0)
# 30 dní patnáctiminutových počtů (dopravni-senzory-olomouc): medián denního součtu Po–Čt je spolehlivější než jeden den
d30 = {}
f30 = os.path.join(RAW, "citiq", "senzory_30d_1d.csv")
if os.path.exists(f30):
    q = pd.read_csv(f30, usecols=["timestamp", "object_name", "value"]).dropna()
    tt = (pd.to_datetime(q.timestamp, utc=True) - pd.Timedelta(minutes=15)).dt.tz_convert("Europe/Prague")
    q["datum"], q["dow"] = tt.dt.date, tt.dt.day_of_week
    dd = q[q.dow < 4].groupby(["object_name", "datum"]).value.agg(["sum", "count"]).reset_index()
    dd = dd[dd["count"] >= 30]
    d30 = dd.groupby("object_name")["sum"].agg(["median", "count"])
    d30 = d30[d30["count"] >= 3]["median"].to_dict()
for n, z in zar.items():
    z["y"] = float(d30[n]) if n in d30 else (float(dev[n]) if n in dev.index and dev[n] > 0 else z["den"])     # medián z historie, jinak jeden den (pátek 20. 11.)
    z["hist"] = n in dev.index
    z["x"], z["yk"] = tk(z["lon"], z["lat"])
    m = re.match(r"^(.*?)\.(.*?)\.([AB])\.", n)
    if m:
        z["ulice"], z["smer"] = m.group(1), m.group(3)
    else:
        z["smer"] = "IN" if n.endswith(".IN") else "OUT"
        z["ulice"] = "17. listopadu" if "17.listopadu" in n else re.sub(r"\d+$", "", n.split(".")[0])
shluky = []
for n in sorted(zar):
    for sh in shluky:
        if any(math.dist((zar[n]["x"], zar[n]["yk"]), (zar[o]["x"], zar[o]["yk"])) < 80 for o in sh):
            sh.append(n); break
    else:
        shluky.append([n])
for sh in shluky:
    yy = sum(zar[n]["y"] for n in sh)
    mista.append(dict(lok="C_" + re.sub(r"[^A-Za-z0-9]+", "_", norm(sh[0]))[:28], zdroj="scitac" if all(zar[n]["hist"] for n in sh) else "novy",
                      nazev=", ".join(sh)[:44], x=float(np.mean([zar[n]["x"] for n in sh])), yk=float(np.mean([zar[n]["yk"] for n in sh])),
                      y=yy, ulice=zar[sh[0]]["ulice"], smery=len({zar[n]["smer"] for n in sh}), zarizeni=len(sh)))
M = pd.DataFrame(mista); M = M[M.y > 50].reset_index(drop=True); M["mala"] = (M.zdroj != "semafor").astype(int)

# ------------------------------------------------------------------ proměnné místa
strom = STRtree(E_geom)
hl = [i for i in range(NE) if E_rank[i] >= 4]
kd_hl = cKDTree(np.array([[E_geom[i].interpolate(0.5, normalized=True).x, E_geom[i].interpolate(0.5, normalized=True).y] for i in hl]))
cx, cy = tk(17.2509, 49.5938)
uzel_hrany = collections.defaultdict(list)
for e, s in enumerate(segs):
    uzel_hrany[s["u"]].append(e); uzel_hrany[s["v"]].append(e)
F = []
for _, m in M.iterrows():
    pt = Point(m.x, m.yk); r = 70 if m.zdroj == "semafor" else 60
    near = [e for e in strom.query(pt.buffer(r)) if E_geom[e].distance(pt) <= r]
    if m.zdroj == "semafor" or not near:
        use = near; hlavni = max(near, key=lambda e: E_rank[e]) if near else None
    else:
        slova = [s for s in norm(m.ulice).split() if len(s) >= 4]; key = max(slova, key=len) if slova else ""
        shod = [e for e in near if key and key in E_nname[e]]
        hlavni = min(shod or near, key=lambda e: E_geom[e].distance(pt)); use = [hlavni]
    f = {f"sim_{k}": float(sum(Z[k][e] for e in use)) for k in Z}
    s0 = segs[hlavni] if hlavni is not None else None
    f.update(trida=E_rank[hlavni] if s0 else np.nan, trida_okoli=max((E_rank[e] for e in near), default=np.nan), n_useku=len(near),
             rychlost=s0["ms"] if s0 else np.nan, pruhy=s0["lanes"] if s0 else np.nan, jednosmerka=int(s0["one"]) if s0 else 0,
             zona30=s0["z30"] if s0 else 0, linky_mhd=max((segs[e]["linky"] for e in use), default=0))
    # ulice jako celek: úseky stejného jména do 1,5 km
    jm = E_nname[hlavni] if s0 else ""
    cast = [e for e in strom.query(pt.buffer(1500)) if jm and E_nname[e] == jm] if jm else ([hlavni] if s0 else [])
    uzly = {segs[e]["u"] for e in cast} | {segs[e]["v"] for e in cast}
    kriz = [(n, max((E_rank[e] for e in uzel_hrany[n] if e not in cast), default=-1)) for n in uzly]
    f.update(delka_ulice=float(sum(E_len[e] for e in cast)), krizovatek=sum(1 for n, rr in kriz if rr >= 0),
             napojeni_hlavni=sum(1 for n, rr in kriz if rr >= 3), max_pricna=max((rr for n, rr in kriz), default=-1),
             spojka=int(sum(1 for n, rr in kriz if rr >= 3) >= 2), slepa=int(any(deg[n] == 1 for n in uzly)),
             linky_ulice=max((segs[e]["linky"] for e in cast), default=0),
             adres_ulice=int(adr_ulice.get(jm, 0)) if jm else 0, adres_150=len(kd_adr.query_ball_point([m.x, m.yk], 150)), adres_400=len(kd_adr.query_ball_point([m.x, m.yk], 400)),
             nehody_j=len(kd_nj.query_ball_point([m.x, m.yk], 120)), nehody_p=len(kd_np.query_ball_point([m.x, m.yk], 120)),
             obchody_250=float(obch_w[np.hypot(obch_xy[:, 0] - m.x, obch_xy[:, 1] - m.yk) <= 250].sum()), park_250=len(kd_park.query_ball_point([m.x, m.yk], 250)),
             dist_hlavni=kd_hl.query([m.x, m.yk])[0], dist_centrum=math.hypot(m.x - cx, m.yk - cy))
    n0 = mist[kd_mist.query([m.x, m.yk])[1]]; f["hust_noc"], f["hust_den"] = hust_noc[n0], hust_den[n0]
    F.append(f)
M = pd.concat([M, pd.DataFrame(F)], axis=1)
jeden = (M.zdroj != "semafor") & (M.smery < 2) & (M.jednosmerka == 0)
print("vyřazeno (měří jen jeden směr obousměrné ulice):", ", ".join(M.nazev[jeden]) or "nic")
M = M[~jeden].reset_index(drop=True)
SIMF = [c for c in M.columns if c.startswith("sim_")]
ULICE = ["trida", "trida_okoli", "n_useku", "rychlost", "pruhy", "jednosmerka", "zona30", "linky_mhd", "delka_ulice", "krizovatek", "napojeni_hlavni",
         "max_pricna", "spojka", "slepa", "linky_ulice", "adres_ulice", "adres_150", "adres_400", "nehody_j", "nehody_p", "obchody_250", "park_250",
         "dist_hlavni", "dist_centrum", "hust_noc", "hust_den"]
LOGC = set(SIMF) | {"delka_ulice", "dist_hlavni", "adres_ulice", "adres_150", "adres_400", "nehody_j", "nehody_p", "park_250", "hust_noc", "hust_den"}
ylog = np.log(M.y.values); mal = (M.mala == 1).values
print(f"\nměřených míst: {len(M)} ({(~mal).sum()} křižovatek, {mal.sum()} menších ulic)")
kor = {c: np.corrcoef(np.log(M.loc[mal, c].fillna(0) + 1) if c in LOGC else M.loc[mal, c].fillna(M[c].median()), ylog[mal])[0, 1] for c in SIMF + ULICE}
print("nejsilnější vztahy na menších ulicích (korelace s log počtu aut):")
print("  " + ", ".join(f"{k} {v:+.2f}" for k, v in sorted(kor.items(), key=lambda kv: -abs(kv[1]) if kv[1] == kv[1] else 0)[:14]))

# ------------------------------------------------------------------ modely a test vynecháním jednoho místa
def Xm(cols, idx=None):
    X = np.column_stack([np.log(M[c].fillna(0).values + (30 if c.startswith("sim") else 1)) if c in LOGC else M[c].values for c in cols])
    return X if idx is None else X[idx]

def loo(maker, cols, jen_male=False):
    X = Xm(cols); p = np.full(len(M), np.nan)
    for i in (np.where(mal)[0] if jen_male else range(len(M))):
        tr = (np.arange(len(M)) != i) & (mal if jen_male else True)
        p[i] = maker().fit(X[tr], ylog[tr]).predict(X[[i]])[0]
    return p

def trida_median():
    p = np.zeros(len(M))
    for i in range(len(M)):
        tr = M.index != i
        s = M[tr & (M.mala == M.mala[i]) & (M.trida == M.trida[i])]
        p[i] = np.log((s if len(s) >= 2 else M[tr & (M.mala == M.mala[i])]).y).median()
    return p

def smes():
    """Fyzikální směs: počet aut = nezáporná kombinace složek simulace (zvlášť pro křižovatky a ulice)."""
    p = np.zeros(len(M))
    for i in range(len(M)):
        tr = (np.arange(len(M)) != i) & (mal == mal[i])
        Xs = np.column_stack([M[c].values for c in ("sim_int", "sim_ext", "sim_obch", "sim_park", "sim_ven")] + [np.ones(len(M))])
        w = 1 / M.y.values[tr]                      # vážit relativní chybu
        k, _ = nnls(Xs[tr] * w[:, None], M.y.values[tr] * w)
        p[i] = np.log(max(Xs[i] @ k, 30))
    return p

def dvoustupnovy(cols):
    """Nejdřív odhad, potom oprava modelem naučeným jen na menších ulicích nad zbytky."""
    p1 = loo(les, cols); X = Xm(cols); p = p1.copy()
    for i in np.where(mal)[0]:
        tr = mal & (np.arange(len(M)) != i)
        m = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), RidgeCV(alphas=np.logspace(0, 4, 15))).fit(X[tr], (ylog - p1)[tr])
        p[i] = p1[i] + m.predict(X[[i]])[0]
    return p

imp = lambda: SimpleImputer(strategy="median")
lin = lambda: make_pipeline(imp(), StandardScaler(), RidgeCV(alphas=np.logspace(-2, 4, 25)))
las = lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=5000))
les = lambda: make_pipeline(imp(), RandomForestRegressor(500, min_samples_leaf=2, max_features=0.5, random_state=1))
ext_ = lambda: make_pipeline(imp(), ExtraTreesRegressor(500, min_samples_leaf=2, max_features=0.5, random_state=1))
gbm = lambda: make_pipeline(imp(), GradientBoostingRegressor(n_estimators=250, max_depth=2, learning_rate=0.04, subsample=0.8, random_state=1))
VSE = ["mala"] + ULICE + SIMF
vysl = {
    "medián podle typu ulice (výchozí)": trida_median(),
    "fyzikální směs složek simulace": smes(),
    "lineární: jen simulace": loo(lin, ["mala"] + SIMF),
    "lineární: ulice bez simulace": loo(lin, ["mala"] + ULICE),
    "lineární (lasso): všechno": loo(las, VSE),
    "náhodný les: ulice bez simulace": loo(les, ["mala"] + ULICE),
    "náhodný les: všechno": loo(les, VSE),
    "extra stromy: všechno": loo(ext_, VSE),
    "boosting: všechno": loo(gbm, VSE),
    "dvoustupňový (les + oprava pro malé ulice)": dvoustupnovy(VSE),
    "jen menší ulice: lineární (lasso)": loo(las, ULICE + SIMF, True),
    "jen menší ulice: náhodný les": loo(les, ULICE + SIMF, True),
}
# pevně daný průměr čtyř modelů (vybraný předem, ne podle výsledku testu)
vysl["PRŮMĚR ČTYŘ MODELŮ (pevně daný)"] = np.mean([vysl[k] for k in ("lineární (lasso): všechno", "náhodný les: všechno", "extra stromy: všechno", "boosting: všechno")], axis=0)
print(f"\nTEST vynecháním jednoho místa ({len(M)} míst)")
print(f"{'model':<46}{'křižovatky':>11}{'menší ulice':>13}{'malé ±20 %':>12}{'malé ±30 %':>12}{'malé do 2×':>12}")
for nazev, p in vysl.items():
    pom = np.exp(p - ylog); ape = np.abs(pom - 1) * 100
    kz = f"{np.nanmedian(ape[~mal]):.0f} %" if np.isfinite(ape[~mal]).any() else "—"
    print(f"{nazev:<46}{kz:>11}{np.nanmedian(ape[mal]):>11.0f} %{100 * np.mean(ape[mal] <= 20):>10.0f} %{100 * np.mean(ape[mal] <= 30):>10.0f} %{100 * np.mean((pom[mal] >= .5) & (pom[mal] <= 2)):>10.0f} %")
nej = "PRŮMĚR ČTYŘ MODELŮ (pevně daný)"
out = M[["lok", "zdroj", "nazev", "trida", "y", "sim_int", "sim_ext", "sim_obch", "linky_ulice", "spojka", "adres_ulice"]].copy()
out["odhad"] = np.exp(vysl[nej]); out["chyba_%"] = (out.odhad / out.y - 1) * 100
pd.set_option("display.width", 240)
print(f"\nmenší ulice, model: {nej}")
ae = np.abs(np.exp(vysl[nej]) - M.y.values)
print(f"chyba v autech za den na menších ulicích: medián {np.median(ae[mal]):.0f}; správně pod/nad 3000 aut denně: {int(((M.y.values < 3000) == (np.exp(vysl[nej]) < 3000))[mal].sum())} z {mal.sum()}")
print(out[mal].sort_values("y")[["nazev", "trida", "y", "odhad", "chyba_%", "sim_int", "sim_obch", "linky_ulice", "spojka", "adres_ulice"]].round(0).to_string(index=False))
m = make_pipeline(imp(), RandomForestRegressor(500, min_samples_leaf=2, max_features=0.5, random_state=1)).fit(Xm(VSE), ylog)
vz = pd.Series(m[-1].feature_importances_, index=VSE).sort_values(ascending=False)
print("\ndůležitost proměnných (náhodný les na všech místech):", ", ".join(f"{k} {v:.2f}" for k, v in vz.head(12).items()))
M.to_csv(os.path.join(ROOT, "analyzy", "vsechno_mista.csv"), index=False)
out.to_csv(os.path.join(ROOT, "analyzy", "vsechno_test.csv"), index=False)
