"""Společné funkce modelu provozu: síť ulic z OSM, průjezdnost sítě, vlastnosti místa, přiřazení cest na síť."""
import os, json, re, math, collections, unicodedata
import numpy as np
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from pyproj import Transformer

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


def nacti_sit(path, epsg, linky=None):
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
                                     geom=LineString(pts), ms=ms, lanes=cislo(tg.get("lanes")), z30=1 if (ms <= 32 or tg["highway"] == "living_street") else 0,
                                     linky=(linky or {}).get(w.get("id"), 0)))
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


def graf(S, t_edge):
    """Řídká matice jízdních časů a slovník (uzel_a * NN + uzel_b) -> číslo úseku."""
    NN = S["NN"]; best = {}
    for e, s in enumerate(S["segs"]):
        for a, b in ((s["u"], s["v"]),) if s["one"] else ((s["u"], s["v"]), (s["v"], s["u"])):
            if (a, b) not in best or t_edge[e] < best[(a, b)][0]:
                best[(a, b)] = (t_edge[e], e)
    G = csr_matrix(([v[0] for v in best.values()], ([k[0] for k in best], [k[1] for k in best])), shape=(NN, NN))
    return G, {a * NN + b: v[1] for (a, b), v in best.items()}


def prirad_vice(S, G, eid, zdroje, cile, taus):
    """Přiřadí cesty na nejrychlejší trasy pro několik druhů cílů najednou.
    zdroje: [(uzel, objem)]; cile: matice NN × k přitažlivostí; taus: seznam k hodnot (None = bez útlumu vzdáleností).
    Vrací zatížení úseků NE × k."""
    NN, NE = S["NN"], S["NE"]; k = cile.shape[1]
    load = np.zeros((NE, k)); idx = np.array([s for s, _ in zdroje])
    for i0 in range(0, len(idx), 128):
        dist, pred = dijkstra(G, directed=True, indices=idx[i0:i0 + 128], return_predecessors=True)
        for r, (s, objem) in enumerate(zdroje[i0:i0 + 128]):
            d = dist[r]; fin = np.isfinite(d); dd = np.where(fin, d, 0.0)
            w = np.where(fin[:, None], cile, 0.0); w[s] = 0
            for j, tau in enumerate(taus):
                if tau:
                    w[:, j] *= np.exp(-dd / tau)
            tot = w.sum(axis=0); tot[tot <= 0] = 1.0
            w = w * (objem / tot)
            p = pred[r]; akt = w.sum(axis=1)
            for n in np.argsort(-np.where(fin, d, -1.0)):
                if akt[n] <= 0:
                    continue
                pn = p[n]
                if pn < 0:
                    continue
                load[eid[pn * NN + n]] += w[n]; w[pn] += w[n]; akt[pn] += akt[n]
    return load
