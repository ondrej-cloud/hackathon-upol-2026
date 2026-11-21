"""Přenos z jiných měst: model se učí vztah „role ulice v síti -> počet aut“ na změřených ulicích jinde
(Plzeň: vjezdy do křižovatek z indukčních smyček; 14 českých měst: úseky Celostátního sčítání dopravy 2025)
a jeho odhad se přidá jako další proměnná do modelu pro Olomouc. Navíc přidává úseky z Celostátního sčítání dopravy 2025.

Použití: uv run --with pandas --with shapely --with pyproj --with scipy --with scikit-learn python -I 12_prenos.py <koren>
"""
import sys, os, json, glob, re, math, collections, warnings, unicodedata, zipfile, io
import numpy as np, pandas as pd
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from pyproj import Transformer
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import RidgeCV, LassoCV
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw"); ZP = os.path.join(ROOT, "data", "zpracovano"); PR = os.path.join(RAW, "prenos")
RANK = {"motorway": 6, "trunk": 6, "motorway_link": 5, "trunk_link": 5, "primary": 5, "primary_link": 4, "secondary": 4,
        "secondary_link": 3, "tertiary": 3, "tertiary_link": 2, "unclassified": 2, "residential": 1, "living_street": 0}
KMH = {6: 100, 5: 50, 4: 48, 3: 44, 2: 36, 1: 28, 0: 12}
PEN = {6: 0, 5: 6, 4: 7, 3: 8, 2: 10, 1: 12, 0: 18}


def norm(s):
    s = unicodedata.normalize("NFKD", str(s).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s)).strip()


def rychlost(v):
    try:
        x = float(re.match(r"[\d.]+", str(v)).group(0))
        return x * 1.609 if "mph" in str(v) else x
    except (AttributeError, ValueError):
        return np.nan


def cislo(v):
    try:
        return float(str(v).split(";")[0])
    except (TypeError, ValueError):
        return np.nan


def nacti_sit(path, epsg):
    """Síť z OSM (stejný postup a pořadí úseků jako v 11_vsechno.py)."""
    tk = Transformer.from_crs(4326, epsg, always_xy=True).transform
    ways = [e for e in json.load(open(path))["elements"] if len(e.get("geometry", [])) >= 2]
    cnt = collections.Counter()
    for w in ways:
        for k in {(round(p["lon"], 7), round(p["lat"], 7)) for p in w["geometry"]}:
            cnt[k] += 1
    nid, nxy, segs = {}, [], []
    def node(k):
        if k not in nid:
            nid[k] = len(nxy); nxy.append(tk(*k))
        return nid[k]
    for w in ways:
        tg = w["tags"]; r = RANK.get(tg["highway"], 1); ms = rychlost(tg.get("maxspeed"))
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
                    segs.append(dict(u=node(seg[0]), v=node(seg[-1]), L=Lm, sp=v / 3.6, r=r, name=norm(tg.get("name", "")) or norm(tg.get("ref", "")), one=one,
                                     geom=LineString(pts), ms=ms, lanes=cislo(tg.get("lanes")), z30=1 if (ms <= 32 or tg["highway"] == "living_street") else 0))
                seg = [k]
    S = dict(segs=segs, XY=np.array(nxy), NN=len(nxy), NE=len(segs), tk=tk)
    deg = np.zeros(S["NN"], int)
    for s in segs:
        deg[s["u"]] += 1; deg[s["v"]] += 1
    S["deg"] = deg
    S["rank"] = np.array([s["r"] for s in segs]); S["len"] = np.array([s["L"] for s in segs]); S["geom"] = [s["geom"] for s in segs]
    S["t"] = np.array([s["L"] / s["sp"] + (PEN[s["r"]] if deg[s["v"]] >= 3 else 0) * 0.5 + (PEN[s["r"]] if deg[s["u"]] >= 3 else 0) * 0.5 for s in segs])
    S["strom"] = STRtree(S["geom"])
    nr = np.zeros(S["NN"])
    for s in segs:
        nr[s["u"]] = max(nr[s["u"]], s["r"]); nr[s["v"]] = max(nr[s["v"]], s["r"])
    S["node_rank"] = nr
    uh = collections.defaultdict(list)
    for e, s in enumerate(segs):
        uh[s["u"]].append(e); uh[s["v"]].append(e)
    S["uzel_hrany"] = uh
    hl = [i for i in range(S["NE"]) if S["rank"][i] >= 4]
    S["kd_hl"] = cKDTree(np.array([[S["geom"][i].interpolate(0.5, normalized=True).x, S["geom"][i].interpolate(0.5, normalized=True).y] for i in hl])) if hl else None
    return S


def pruchodnost(S, n_src=220, seed=3):
    """Průjezdnost úseků: kolik nejrychlejších tras mezi náhodnými místy přes úsek vede (celoměstsky a do 4 minut jízdy)."""
    rng = np.random.default_rng(seed); NN, NE = S["NN"], S["NE"]
    best = {}
    t = S["t"] * rng.lognormal(0, 0.2, NE)
    for e, s in enumerate(S["segs"]):
        for a, b in ((s["u"], s["v"]),) if s["one"] else ((s["u"], s["v"]), (s["v"], s["u"])):
            if (a, b) not in best or t[e] < best[(a, b)][0]:
                best[(a, b)] = (t[e], e)
    G = csr_matrix(([v[0] for v in best.values()], ([k[0] for k in best], [k[1] for k in best])), shape=(NN, NN))
    eid = {a * NN + b: v[1] for (a, b), v in best.items()}
    lok = np.where(S["node_rank"] <= 3)[0]
    src = rng.choice(lok, min(n_src, len(lok)), replace=False)
    A = np.zeros(NN); A[lok] = 1.0
    out = {"bc_glob": np.zeros(NE), "bc_lok": np.zeros(NE)}
    for i0 in range(0, len(src), 128):
        dist, pred = dijkstra(G, directed=True, indices=src[i0:i0 + 128], return_predecessors=True)
        for r in range(dist.shape[0]):
            d = dist[r]; fin = np.isfinite(d); poradi = np.argsort(-np.where(fin, d, -1.0)); p = pred[r]
            for nazev, tau in (("bc_glob", None), ("bc_lok", 240)):
                w = np.where(fin, A, 0.0)
                if tau:
                    w = w * np.exp(-np.where(fin, d, 0) / tau)
                if w.sum() <= 0:
                    continue
                w = w / w.sum(); load = out[nazev]
                for n in poradi:
                    wn = w[n]
                    if wn <= 0:
                        continue
                    pn = p[n]
                    if pn < 0:
                        continue
                    load[eid[pn * NN + n]] += wn; w[pn] += wn
    for k in out:
        med = np.median(out[k][out[k] > 0]) if (out[k] > 0).any() else 1.0
        S[k] = np.log((out[k] + 0.05 * med) / med)      # relativně k mediánu města
    return S


def vlastnosti(S, x, y, cx, cy, ulice="", krizovatka=False, max_rank=6, r=60, min_rank=0):
    pt = Point(x, y); segs = S["segs"]
    near = [e for e in S["strom"].query(pt.buffer(r)) if S["geom"][e].distance(pt) <= r]
    if not near:
        return None
    kand = [e for e in near if min_rank <= S["rank"][e] <= max_rank] or near
    if krizovatka:
        hlavni = max(kand, key=lambda e: S["rank"][e]); use = near
    else:
        slova = [s for s in norm(ulice).split() if len(s) >= 4]; key = max(slova, key=len) if slova else ""
        shod = [e for e in kand if key and key in segs[e]["name"]]
        hlavni = min(shod or kand, key=lambda e: S["geom"][e].distance(pt)); use = [hlavni]
    s0 = segs[hlavni]; jm = s0["name"]
    cast = [e for e in S["strom"].query(pt.buffer(1500)) if jm and segs[e]["name"] == jm] if jm else [hlavni]
    uzly = {segs[e]["u"] for e in cast} | {segs[e]["v"] for e in cast}
    kriz = [max((S["rank"][e] for e in S["uzel_hrany"][n] if e not in cast), default=-1) for n in uzly]
    okoli = S["strom"].query(pt.buffer(500))
    f = dict(trida=S["rank"][hlavni], trida_okoli=max(S["rank"][e] for e in near), n_useku=len(near), rychlost=s0["ms"], pruhy=s0["lanes"],
             jednosmerka=int(s0["one"]), zona30=s0["z30"], delka_ulice=float(sum(S["len"][e] for e in cast)), krizovatek=sum(1 for rr in kriz if rr >= 0),
             napojeni_hlavni=sum(1 for rr in kriz if rr >= 3), max_pricna=max(kriz, default=-1), spojka=int(sum(1 for rr in kriz if rr >= 3) >= 2),
             slepa=int(any(S["deg"][n] == 1 for n in uzly)), dist_hlavni=S["kd_hl"].query([x, y])[0] if S["kd_hl"] is not None else np.nan,
             dist_centrum=math.hypot(x - cx, y - cy), km_site_500=float(sum(S["len"][e] for e in okoli)) / 1000,
             podil_hlavnich_500=float(sum(S["len"][e] for e in okoli if S["rank"][e] >= 3)) / max(float(sum(S["len"][e] for e in okoli)), 1),
             bc_glob=float(max(S["bc_glob"][e] for e in use)), bc_lok=float(max(S["bc_lok"][e] for e in use)), _hlavni=hlavni, _use=use)
    return f

UNI = ["trida", "trida_okoli", "n_useku", "rychlost", "pruhy", "jednosmerka", "zona30", "delka_ulice", "krizovatek", "napojeni_hlavni", "max_pricna",
       "spojka", "slepa", "dist_hlavni", "dist_centrum", "km_site_500", "podil_hlavnich_500", "bc_glob", "bc_lok"]

# ------------------------------------------------------------------ 1. tréninková města
def body_csd(S, path, min_okraj=300):
    """Úseky Celostátního sčítání dopravy 2025: střed úseku, roční průměr přepočtený na pracovní den (× 1,12)."""
    out = []
    X0, X1, Y0, Y1 = S["XY"][:, 0].min() + min_okraj, S["XY"][:, 0].max() - min_okraj, S["XY"][:, 1].min() + min_okraj, S["XY"][:, 1].max() - min_okraj
    for ft in json.load(open(path))["features"]:
        p = ft["properties"]
        if not p.get("SV") or p["SV"] <= 0 or p.get("PKOD_TR_K") == "1":
            continue
        g = ft["geometry"]; cary = g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]
        cary = [LineString([S["tk"](a, b) for a, b in c]) for c in cary if len(c) >= 2]
        if not cary:
            continue
        pt = max(cary, key=lambda l: l.length).interpolate(0.5, normalized=True)
        if X0 < pt.x < X1 and Y0 < pt.y < Y1:
            out.append((pt.x, pt.y, p["SV"] * 1.12, p["CIS_SU"], str(p["PSILNICE"])))
    return out

MESTA = [l.split() for l in open(os.path.join(PR, "mesta.txt"), encoding="utf8")]
T = []
for mesto, clat, clon, _, _ in MESTA:
    clat, clon = float(clat), float(clon)
    f = os.path.join(PR, f"osm_{mesto}.json")
    try:
        S = pruchodnost(nacti_sit(f, 5514))
    except Exception as e:
        print(f"{mesto}: síť chybí ({type(e).__name__})"); continue
    cx, cy = S["tk"](clon, clat); n0 = len(T)
    for x, y, yv, cis, sil in body_csd(S, os.path.join(PR, f"csd2025_{mesto}.geojson")):
        f = vlastnosti(S, x, y, cx, cy, r=40, min_rank=2)
        if f:
            f.update(mesto=mesto, y=yv, zdroj="csd"); T.append(f)
    if mesto == "plzen":
        acc = collections.defaultdict(list); pos = {}
        for pf in glob.glob(os.path.join(PR, "plzen_det_*.json")):
            for ft in json.load(open(pf))["features"]:
                p = ft["properties"]; v = [q["flow"] for q in p.get("values", []) if q.get("flow") is not None]
                if v:
                    acc[p["id"]].append(sum(v)); pos[p["id"]] = [float(c) for c in ft["geometry"]["coordinates"][:2]]
        for i, v in acc.items():
            x, y = S["tk"](*pos[i]); yv = float(np.median(v)) * 2          # jeden směr × 2
            f = vlastnosti(S, x, y, cx, cy, r=40)
            if f and yv > 60:
                f.update(mesto=mesto, y=yv, zdroj="smycka"); T.append(f)
    yy = np.array([t["y"] for t in T[n0:]])
    print(f"{mesto:<12} {S['NE']:>6} úseků sítě, změřených bodů {len(yy):>4}, medián {np.median(yy) if len(yy) else 0:>6.0f} aut/den, pod 3000: {(yy < 3000).sum()}", flush=True)
T = pd.DataFrame(T)
MAM_PRENOS = len(T) > 50
if not MAM_PRENOS:
    print("přenosová města nejsou k dispozici (chybí sítě ulic), přenos se přeskočí")
    T = pd.DataFrame({"mesto": ["x"] * 3, "y": [100.0, 1000.0, 10000.0], **{c: [0.0, 1.0, 2.0] for c in UNI}})
T["rel"] = np.log(T.y) - T.groupby("mesto").y.transform(lambda v: np.log(v).median())     # relativně k mediánu města
T = T.drop(columns=[c for c in T.columns if c.startswith("_")]) if MAM_PRENOS else T
XT = T[UNI].values
prenos_model = make_pipeline(SimpleImputer(strategy="median"), HistGradientBoostingRegressor(max_iter=400, learning_rate=0.05, max_depth=5, l2_regularization=1.0, random_state=1))
# kontrola přenosu: vynechat vždy jedno město
print("\npřenos mezi městy (vynecháno vždy celé město; chyba po srovnání na medián města):")
for mesto in (T.mesto.unique() if MAM_PRENOS else []):
    tr = (T.mesto != mesto).values
    p = prenos_model.fit(XT[tr], T.rel[tr]).predict(XT[~tr])
    e = np.abs(np.exp(p - p.mean() - (T.rel[~tr] - T.rel[~tr].mean())) - 1) * 100
    mal = (T.y[~tr] < 3000).values
    print(f"  {mesto:<11} bodů {(~tr).sum():>4}: medián chyby {np.median(e):.0f} %, na ulicích pod 3000 aut {np.median(e[mal]) if mal.any() else float('nan'):.0f} % ({mal.sum()} bodů)")
prenos_model.fit(XT, T.rel)

# ------------------------------------------------------------------ 2. Olomouc
S = nacti_sit(os.path.join(RAW, "osm", "silnice.json"), 5514)
Z = dict(np.load(os.path.join(ZP, "simulace_v3.npz")))
assert Z["int"].shape[0] == S["NE"], "síť neodpovídá uložené simulaci"
for k in ("bc_glob", "bc_lok"):
    med = np.median(Z[k][Z[k] > 0]); S[k] = np.log((Z[k] + 0.05 * med) / med)
cx, cy = S["tk"](17.2509, 49.5938)
M = pd.read_csv(os.path.join(ROOT, "analyzy", "vsechno_mista.csv"))
M["typ"] = np.where(M.zdroj == "semafor", "krizovatka", "ulice")
# úseky z Celostátního sčítání dopravy 2025 (roční průměr -> pracovní den × 1,12)
csd = []
for ft in json.load(open(os.path.join(PR, "csd2025_olomouc.geojson")))["features"]:
    p = ft["properties"]
    if not p.get("SV") or p["SV"] <= 0 or p.get("PKOD_TR_K") == "1":
        continue
    g = ft["geometry"]; cary = g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]
    ln = max((LineString([S["tk"](a, b) for a, b in c]) for c in cary if len(c) >= 2), key=lambda l: l.length)
    pt = ln.interpolate(0.5, normalized=True)
    if not (S["XY"][:, 0].min() + 300 < pt.x < S["XY"][:, 0].max() - 300 and S["XY"][:, 1].min() + 300 < pt.y < S["XY"][:, 1].max() - 300):
        continue
    csd.append(dict(lok="CSD_" + p["CIS_SU"], zdroj="csd", nazev=f"sčítání 2025, silnice {p['PSILNICE']} ({p['CIS_SU']})", x=pt.x, yk=pt.y, y=p["SV"] * 1.12, ulice="", typ="csd", mala=1))
M = pd.concat([M, pd.DataFrame(csd)], ignore_index=True)
rows = []
for _, m in M.iterrows():
    f = vlastnosti(S, m.x, m.yk, cx, cy, ulice=m.ulice if isinstance(m.ulice, str) else "", krizovatka=(m.typ == "krizovatka"), max_rank=6, r=70 if m.typ == "krizovatka" else 60)
    if f is None:
        rows.append({}); continue
    for k in ("int", "ext", "obch", "park", "ven"):
        f["sim_" + k] = float(sum(Z[k][e] for e in f["_use"]))
    rows.append({k: v for k, v in f.items() if not k.startswith("_")})
U = pd.DataFrame(rows)
for c in U.columns:
    M[c] = U[c].values
M = M[M.trida.notna()].reset_index(drop=True)
M["prenos"] = prenos_model.predict(M[UNI].values)
print(f"\nOlomouc: {len(M)} míst = {(M.typ == 'krizovatka').sum()} křižovatek + {(M.typ == 'ulice').sum()} menších ulic + {(M.typ == 'csd').sum()} úseků ze sčítání 2025")
ul = (M.typ == "ulice").values; kz = (M.typ == "krizovatka").values; ylog = np.log(M.y.values)
print(f"korelace přenosového odhadu s měřením: menší ulice {np.corrcoef(M.prenos[ul], ylog[ul])[0, 1]:+.2f}, úseky sčítání {np.corrcoef(M.prenos[M.typ == 'csd'], ylog[M.typ == 'csd'])[0, 1]:+.2f}, křižovatky {np.corrcoef(M.prenos[kz], ylog[kz])[0, 1]:+.2f}")

# ------------------------------------------------------------------ 3. test v Olomouci
M["je_usek"] = (~kz).astype(int)
SIMF = ["sim_int", "sim_ext", "sim_obch", "sim_park", "sim_ven"]
DOPL = [c for c in ("linky_mhd", "linky_ulice", "adres_ulice", "adres_150", "adres_400", "nehody_j", "nehody_p", "obchody_250", "park_250", "hust_noc", "hust_den") if c in M.columns]
LOGC = set(SIMF) | {"delka_ulice", "dist_hlavni", "adres_ulice", "adres_150", "adres_400", "nehody_j", "nehody_p", "park_250", "hust_noc", "hust_den"}
XYk = M[["x", "yk"]].values

def Xm(cols):
    return np.column_stack([np.log(M[c].fillna(0).values + (30 if c.startswith("sim") else 1)) if c in LOGC else M[c].values for c in cols])

def loo(maker, cols, trenink):
    """Vynechat testované místo a všechna tréninková místa do 300 m od něj (aby pomáhala jen vzdálená měření)."""
    X = Xm(cols); p = np.full(len(M), np.nan)
    for i in np.where(ul | kz)[0]:
        tr = trenink & (np.hypot(XYk[:, 0] - XYk[i, 0], XYk[:, 1] - XYk[i, 1]) > 300)
        tr[i] = False
        p[i] = maker().fit(X[tr], ylog[tr]).predict(X[[i]])[0]
    return p

imp = lambda: SimpleImputer(strategy="median")
las = lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=8000))
les = lambda: make_pipeline(imp(), RandomForestRegressor(500, min_samples_leaf=2, max_features=0.5, random_state=1))
ext_ = lambda: make_pipeline(imp(), ExtraTreesRegressor(500, min_samples_leaf=2, max_features=0.5, random_state=1))
gbm = lambda: make_pipeline(imp(), GradientBoostingRegressor(n_estimators=250, max_depth=2, learning_rate=0.04, subsample=0.8, random_state=1))
CTYRI = {"lasso": las, "les": les, "extra": ext_, "boosting": gbm}

def ansambl(cols, trenink):
    return np.mean([loo(mk, cols, trenink) for mk in CTYRI.values()], axis=0)

ZAKL = ["je_usek"] + UNI + SIMF + DOPL
M["je_csd"] = (M.typ == "csd").astype(int)
bez_csd = (M.typ != "csd").values; vse = np.ones(len(M), bool)
c_ = (M.typ == "csd").values
if c_.sum() > 5:
    pp = M.prenos[c_] - M.prenos[c_].mean(); yy = ylog[c_] - ylog[c_].mean()
    print(f"kontrola přenosu na olomouckých úsecích sčítání (model je neviděl): medián chyby {np.median(np.abs(np.exp(pp - yy) - 1)) * 100:.0f} % po srovnání na medián")
VAR = {
    "A. dosavadní model (bez přenosu)": ansambl(ZAKL, bez_csd),
    "C. + přenos z českých měst": ansambl(ZAKL + ["prenos"], bez_csd),
    "D. jen přenos + typ místa a třída": ansambl(["je_usek", "prenos", "trida"], bez_csd),
    "E. přenos + simulace, bez doplňků": ansambl(["je_usek", "prenos"] + UNI + SIMF, bez_csd),
    "F. C + olomoucké úseky sčítání v tréninku": ansambl(ZAKL + ["prenos", "je_csd"], vse),
}
VAR["G. průměr A a C"] = (VAR["A. dosavadní model (bez přenosu)"] + VAR["C. + přenos z českých měst"]) / 2
print(f"\nTEST v Olomouci: průměr čtyř modelů, vynecháno testované místo i všechna měření do 300 m")
print(f"{'varianta':<52}{'křižovatky':>11}{'menší ulice':>13}{'malé ±20 %':>12}{'malé ±30 %':>12}{'malé do 2×':>12}")
for nazev, p in VAR.items():
    pom = np.exp(p - ylog); ape = np.abs(pom - 1) * 100
    print(f"{nazev:<52}{np.nanmedian(ape[kz]):>9.0f} %{np.nanmedian(ape[ul]):>11.0f} %{100 * np.mean(ape[ul] <= 20):>10.0f} %{100 * np.mean(ape[ul] <= 30):>10.0f} %{100 * np.mean((pom[ul] >= .5) & (pom[ul] <= 2)):>10.0f} %")
nej = min(VAR, key=lambda k: np.nanmedian(np.abs(np.exp(VAR[k] - ylog) - 1)[ul]))
p = VAR["C. + přenos z českých měst"]
out = M.loc[ul, ["nazev", "trida", "y"]].copy(); out["odhad"] = np.exp(p[ul]); out["chyba_%"] = (out.odhad / out.y - 1) * 100; out["prenos"] = M.prenos[ul].round(2)
pd.set_option("display.width", 200)
print("\nmenší ulice, varianta C:"); print(out.sort_values("y").round(0).to_string(index=False))
ae = np.abs(np.exp(p) - M.y.values)
print(f"\nvarianta C na menších ulicích: medián chyby {np.median(ae[ul]):.0f} aut/den; správně pod/nad 3000 aut denně: {int(((M.y.values < 3000) == (np.exp(p) < 3000))[ul].sum())} z {ul.sum()}")
print("nejlepší varianta podle menších ulic:", nej)
M.to_csv(os.path.join(ROOT, "analyzy", "prenos_mista.csv"), index=False)
