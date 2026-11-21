"""Model provozu pro ulice bez senzoru: kolik aut jede v nejzatíženějším pruhu v kterou hodinu.

Rozklad:  V(místo, typ dne, hodina) = S(místo) × P(místo, typ dne, hodina)
  S = velikost: špičková hodina v pracovní den (voz/h)
  P = tvar: podíl špičky v dané hodině (0–1)

Ověření (zásady ML):
  1. HOLDOUT: 20 % míst z každé datové sady (semafory, sčítače) se odloží a použije jen jednou na konci.
  2. KŘÍŽOVÁ VALIDACE po místech (GroupKFold): model nikdy nevidí místo, na kterém se testuje.
  3. PŘENOS MEZI SADAMI: trénink na semaforech, test na sčítačích a naopak.
  4. ČAS: trénink červen, září, říjen; test listopad.

Použití: uv run --with pandas --with scikit-learn --with numpy python -I 04_modely.py <koren projektu>
"""
import sys, os, warnings
import numpy as np
import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import RidgeCV
from sklearn.neighbors import KNeighborsRegressor
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor, GradientBoostingRegressor
from sklearn.decomposition import PCA

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
Z = os.path.join(ROOT, "data", "zpracovano")
SEED = 20261120
rng = np.random.default_rng(SEED)
out_lines = []


def tisk(*a):
    s = " ".join(str(x) for x in a)
    print(s, flush=True)
    out_lines.append(s)


# ------------------------------------------------------------------ data
L = pd.read_csv(os.path.join(Z, "lokality.csv"))
H = pd.read_csv(os.path.join(Z, "hodiny.csv"))
H["typ_dne"] = np.select([H["dow"] < 4, H["dow"] == 4, H["dow"] == 5], [0, 1, 2], 3)  # Po–Čt, Pá, So, Ne
NAZVY_DNE = ["Po–Čt", "Pá", "So", "Ne"]


def profily(h):
    """Typický profil: medián přes dny pro (místo, typ dne, hodina). Vrací tabulku místo × 96 buněk."""
    p = h.groupby(["lok", "typ_dne", "hod"])["voz_h"].median().unstack(["typ_dne", "hod"])
    p = p.reindex(columns=pd.MultiIndex.from_product([range(4), range(24)]))
    p = p[p.notna().sum(axis=1) >= 90]
    return p.interpolate(axis=1, limit=2).ffill(axis=1).bfill(axis=1)


V_tr = profily(H[H["tyden"].isin([1, 2, 3])])       # trénovací období
V_nov = profily(H[H["tyden"] == 4])                 # listopad = časový test
L = L[L["lok"].isin(V_tr.index)].reset_index(drop=True)
V_tr = V_tr.loc[L["lok"]]
S = V_tr[0].max(axis=1)                             # špička Po–Čt
P = V_tr.div(S, axis=0)
tisk(f"Míst s úplným profilem: {len(L)} ({(L.zdroj == 'semafor').sum()} křižovatek, {(L.zdroj == 'scitac').sum()} sčítačů)")
tisk(f"Špičková hodina (voz/h v nejzatíženějším pruhu): medián {S.median():.0f}, rozsah {S.min():.0f}–{S.max():.0f}")

NEPOUZIT = {"lok", "zdroj", "nazev", "lat", "lon", "x", "y", "n_detektoru", "katastr"}
SKUPINY = {
    "silnice OSM": [c for c in L.columns if c.startswith(("trida", "pruhy", "rychlost", "pocet_ulic", "jednosmerka", "km_", "dist_hlavni", "dist_dalnice"))],
    "body zájmu OSM": [c for c in L.columns if c.startswith("poi_")],
    "poloha (centrum, nádraží, FN)": ["dist_centrum", "dist_nadrazi", "dist_fnol"],
    "mikrozóny UP": [c for c in L.columns if c.startswith("mz_")],
    "Vodafone": [c for c in L.columns if c.startswith("vf_")],
    "nehody PČR": [c for c in L.columns if c.startswith("nehody")],
}
FEAT = [c for g in SKUPINY.values() for c in g]
L["je_scitac"] = (L["zdroj"] == "scitac").astype(int)
VF = pd.read_csv(os.path.join(Z, "vodafone_hodiny.csv")) if os.path.exists(os.path.join(Z, "vodafone_hodiny.csv")) else None
if VF is not None:
    VF["typ_dne"] = np.select([VF["dow"] < 4, VF["dow"] == 4, VF["dow"] == 5], [0, 1, 2], 3)
    VFd = VF.groupby(["katastr", "typ_dne", "hod"])[[c for c in VF.columns if c.startswith("vf_")]].mean().reset_index()
    VF_DYN = [c for c in VFd.columns if c.startswith("vf_")]
else:
    VFd, VF_DYN = None, []

# ------------------------------------------------------------------ rozdělení
def rozdel_holdout(L, podil=0.2):
    test = []
    for z, g in L.groupby("zdroj"):
        idx = rng.permutation(g.index.values)
        test += list(idx[: max(2, round(podil * len(idx)))])
    return np.array(sorted(test))


def foldy(L, idx, k=5):
    """Skupinové foldy po místech, vyvážené podle datové sady."""
    f = {}
    for z, g in L.loc[idx].groupby("zdroj"):
        perm = rng.permutation(g.index.values)
        for i, j in enumerate(perm):
            f[j] = i % k
    return pd.Series(f)


hold = rozdel_holdout(L)
dev = np.array([i for i in L.index if i not in set(hold)])
fold = foldy(L, dev)
tisk(f"Vývoj: {len(dev)} míst, odložený test: {len(hold)} míst "
     f"({(L.loc[hold, 'zdroj'] == 'semafor').sum()} křižovatek, {(L.loc[hold, 'zdroj'] == 'scitac').sum()} sčítačů)")

# ------------------------------------------------------------------ modely velikosti S
def X_loc(idx, feats, s_typem=True):
    return L.loc[idx, feats + (["je_scitac"] if s_typem else [])].values


def modely_S():
    imp = lambda: SimpleImputer(strategy="median")
    return {
        "průměr (bez proměnných)": None,
        "medián podle třídy silnice": "trida",
        "nejbližší 3 měřená místa (zeměpisně)": "geo",
        "ridge regrese": make_pipeline(imp(), StandardScaler(), RidgeCV(alphas=np.logspace(-1, 3, 20))),
        "k nejbližších sousedů (k=5)": make_pipeline(imp(), StandardScaler(), KNeighborsRegressor(5, weights="distance")),
        "náhodný les": make_pipeline(imp(), RandomForestRegressor(400, min_samples_leaf=2, random_state=SEED)),
        "gradient boosting": make_pipeline(imp(), GradientBoostingRegressor(n_estimators=200, max_depth=2, learning_rate=0.05, subsample=0.8, random_state=SEED)),
    }


def fit_predict_S(nazev, m, tr, te, feats=FEAT, s_typem=True):
    y = np.log(S.loc[L.loc[tr, "lok"]].values)
    if m is None:
        return np.full(len(te), y.mean())
    if m == "trida":
        t = L.loc[tr, "trida_max"].fillna(-1).values
        med = pd.Series(y).groupby(t).median()
        return np.array([med.get(v, np.median(y)) for v in L.loc[te, "trida_max"].fillna(-1).values])
    if m == "geo":
        k = KNeighborsRegressor(3, weights="distance").fit(L.loc[tr, ["x", "y"]].values, y)
        return k.predict(L.loc[te, ["x", "y"]].values)
    m.fit(X_loc(tr, feats, s_typem), y)
    return m.predict(X_loc(te, feats, s_typem))


def skore_S(y_log, p_log):
    pomer = np.exp(p_log - y_log)
    ape = np.abs(pomer - 1)
    return {"medián chyby %": 100 * np.median(ape), "do ±30 %": 100 * np.mean(ape <= 0.3),
            "do 2×": 100 * np.mean((pomer <= 2) & (pomer >= 0.5)),
            "R² (log)": 1 - np.sum((p_log - y_log) ** 2) / np.sum((y_log - y_log.mean()) ** 2)}


def cv_S(feats=FEAT, vyber=None):
    res, pred = {}, {}
    for nazev, m in modely_S().items():
        if vyber and nazev not in vyber:
            continue
        p = pd.Series(index=dev, dtype=float)
        for k in sorted(fold.unique()):
            te = fold.index[fold == k].values
            tr = fold.index[fold != k].values
            p.loc[te] = fit_predict_S(nazev, modely_S()[nazev], tr, te, feats)
        res[nazev] = skore_S(np.log(S.loc[L.loc[dev, "lok"]].values), p.loc[dev].values)
        pred[nazev] = p
    return pd.DataFrame(res).T, pred


tisk("\n=== 1. VELIKOST: špičková hodina na místě, které model neviděl (křížová validace, 5 foldů po místech) ===")
resS, _ = cv_S()
tisk(resS.round(1).to_string())

# ------------------------------------------------------------------ modely tvaru P
def tabulka_tvaru(idx, feats=FEAT):
    """Dlouhá tabulka: místo × typ dne × hodina s proměnnými místa, času a Vodafonu."""
    rows = []
    for i in idx:
        lok = L.loc[i, "lok"]
        d = pd.DataFrame({"i": i, "typ_dne": np.repeat(range(4), 24), "hod": np.tile(range(24), 4)})
        d["p"] = P.loc[lok].values
        rows.append(d)
    d = pd.concat(rows, ignore_index=True)
    d = d.join(L[feats + ["je_scitac", "katastr"]], on="i")
    d["sin1"], d["cos1"] = np.sin(2 * np.pi * d["hod"] / 24), np.cos(2 * np.pi * d["hod"] / 24)
    d["sin2"], d["cos2"] = np.sin(4 * np.pi * d["hod"] / 24), np.cos(4 * np.pi * d["hod"] / 24)
    if VFd is not None and any(f.startswith("vf_") for f in feats):
        d = d.merge(VFd, on=["katastr", "typ_dne", "hod"], how="left")
    return d


def sloupce_tvaru(d):
    return [c for c in d.columns if c not in ("i", "p", "katastr")]


def predikce_tvaru(nazev, tr, te, feats=FEAT):
    """Vrací matici len(te) × 96 předpovězených podílů špičky."""
    Ptr = P.loc[L.loc[tr, "lok"]].values
    if nazev == "průměrný profil (bez proměnných)":
        return np.tile(Ptr.mean(axis=0), (len(te), 1))
    if nazev == "průměrný profil podle třídy silnice":
        t = L.loc[tr, "trida_max"].fillna(-1).values
        out = []
        for v in L.loc[te, "trida_max"].fillna(-1).values:
            out.append(Ptr[t == v].mean(axis=0) if (t == v).sum() >= 3 else Ptr.mean(axis=0))
        return np.array(out)
    if nazev == "PCA profilů + ridge":
        pca = PCA(3).fit(Ptr)
        m = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), RidgeCV(alphas=np.logspace(0, 4, 20)))
        m.fit(X_loc(tr, feats), pca.transform(Ptr))
        return pca.inverse_transform(m.predict(X_loc(te, feats)))
    if nazev == "k nejbližších sousedů (k=5)":
        m = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), KNeighborsRegressor(5, weights="distance"))
        m.fit(X_loc(tr, feats), Ptr)
        return m.predict(X_loc(te, feats))
    dtr, dte = tabulka_tvaru(tr, feats), tabulka_tvaru(te, feats)
    cols = sloupce_tvaru(dtr)
    if nazev == "náhodný les":
        m = make_pipeline(SimpleImputer(strategy="median"), RandomForestRegressor(200, min_samples_leaf=3, max_features=0.5, n_jobs=-1, random_state=SEED))
    else:
        m = HistGradientBoostingRegressor(max_iter=300, learning_rate=0.05, max_depth=4, l2_regularization=1.0, random_state=SEED)
    m.fit(dtr[cols].values, dtr["p"].values)
    return m.predict(dte[cols].values).reshape(len(te), 96)


MODELY_P = ["průměrný profil (bez proměnných)", "průměrný profil podle třídy silnice", "PCA profilů + ridge",
            "k nejbližších sousedů (k=5)", "náhodný les", "gradient boosting"]
NOC = np.array([h in (22, 23, 0, 1, 2, 3, 4) for _ in range(4) for h in range(24)])


def skore_P(y, p):
    e = np.abs(p - y) * 100
    return {"chyba (p. b. špičky)": e.mean(), "chyba v noci 22–5": e[:, NOC].mean(), "chyba ve dne": e[:, ~NOC].mean(),
            "R²": 1 - np.sum((p - y) ** 2) / np.sum((y - y.mean()) ** 2)}


def cv_P(feats=FEAT, vyber=MODELY_P):
    res, pred = {}, {}
    y = P.loc[L.loc[dev, "lok"]].values
    for nazev in vyber:
        p = pd.DataFrame(index=dev, columns=range(96), dtype=float)
        for k in sorted(fold.unique()):
            te = fold.index[fold == k].values
            tr = fold.index[fold != k].values
            p.loc[te] = predikce_tvaru(nazev, tr, te, feats)
        res[nazev] = skore_P(y, p.loc[dev].values)
        pred[nazev] = p
    return pd.DataFrame(res).T, pred


tisk("\n=== 2. TVAR DNE: podíl špičky po hodinách na místě, které model neviděl (křížová validace) ===")
resP, _ = cv_P()
tisk(resP.round(2).to_string())

nejS = resS["medián chyby %"].idxmin()
nejP = resP["chyba (p. b. špičky)"].idxmin()
tisk(f"\nVybrané modely podle křížové validace: velikost = {nejS}; tvar = {nejP}")

# ------------------------------------------------------------------ které datové sady pomáhají
tisk("\n=== 3. KTERÁ DATA POMÁHAJÍ (křížová validace bez dané skupiny proměnných; kladné číslo = bez ní je model horší) ===")
abl = []
zS = cv_S(vyber=[nejS])[0]["medián chyby %"].iloc[0] if modely_S()[nejS] not in (None, "trida", "geo") else None
zP = cv_P(vyber=[nejP])[0]["chyba (p. b. špičky)"].iloc[0] if "průměrný" not in nejP else None
for g, cols in SKUPINY.items():
    f2 = [c for c in FEAT if c not in cols]
    r = {"skupina": g, "proměnných": len(cols)}
    if zS is not None:
        r["velikost: změna chyby (p. b.)"] = cv_S(f2, [nejS])[0]["medián chyby %"].iloc[0] - zS
    if zP is not None:
        r["tvar: změna chyby (p. b.)"] = cv_P(f2, [nejP])[0]["chyba (p. b. špičky)"].iloc[0] - zP
    abl.append(r)
tisk(pd.DataFrame(abl).round(2).to_string(index=False))

# ------------------------------------------------------------------ vyhodnocení pro lampy
KAPACITA = 1500.0   # voz/h na pruh: PŘEDPOKLAD, ověřit podle ČSN P 36 0455 a přílohy č. 2 plánu
PRAHY = (0.15, 0.45)  # nízká / střední / vysoká intenzita jako podíl kapacity (CEN/TR 13201-1, dvoupruhové komunikace; ověřit)


def trida(v, kap=KAPACITA):
    return np.digitize(v / kap, PRAHY)


def hodina_poklesu(v24, prah):
    """První večerní hodina (od 18 h), od které provoz zůstane pod prahem až do půlnoci."""
    for h in range(18, 24):
        if (v24[h:24] < prah).all():
            return h
    return 24


def vyhodnot(nazev, idx, S_hat_log, P_hat, V_skut):
    Vh = np.exp(S_hat_log)[:, None] * np.clip(P_hat, 0, None)
    Vs = V_skut
    ok = Vs >= 20
    wape = lambda m: 100 * np.abs(Vh - Vs)[m].sum() / Vs[m].sum()
    ts, th = trida(Vs), trida(Vh)
    dnoc = []
    for r in range(len(idx)):
        if Vs[r, :24].max() >= PRAHY[0] * KAPACITA:   # jen místa, kde je co stmívat
            dnoc.append(hodina_poklesu(Vh[r, :24], PRAHY[0] * KAPACITA) - hodina_poklesu(Vs[r, :24], PRAHY[0] * KAPACITA))
    dnoc = np.array(dnoc)
    return {"test": nazev, "míst": len(idx),
            "chyba objemu WAPE %": wape(np.ones_like(Vs, bool)), "WAPE v noci %": wape(np.tile(NOC, (len(idx), 1))),
            "medián chyby hodiny %": 100 * np.median((np.abs(Vh - Vs) / Vs)[ok]),
            "správný stupeň intenzity %": 100 * (ts == th).mean(),
            "správný stupeň v noci %": 100 * (ts == th)[:, NOC].mean(),
            "podhodnoceno (nebezpečná strana) %": 100 * (th < ts).mean(),
            "čas ztlumení: do ±1 h %": 100 * np.mean(np.abs(dnoc) <= 1) if len(dnoc) else np.nan,
            "čas ztlumení: prům. chyba h": np.abs(dnoc).mean() if len(dnoc) else np.nan}


def cely_model(tr, te, nS=None, nP=None, feats=FEAT, s_typem=True):
    nS, nP = nS or nejS, nP or nejP
    s = fit_predict_S(nS, modely_S()[nS], tr, te, feats, s_typem)
    if s_typem:
        p = predikce_tvaru(nP, tr, te, feats)
    else:
        global X_loc
        puv = X_loc
        X_loc = lambda idx, f, st=True: puv(idx, f, False)
        try:
            p = predikce_tvaru(nP if nP not in ("náhodný les", "gradient boosting") else "PCA profilů + ridge", tr, te, feats)
        finally:
            X_loc = puv
    return s, p


vysl = []
# (a) křížová validace na vývojové části
s_cv = pd.Series(index=dev, dtype=float); p_cv = pd.DataFrame(index=dev, columns=range(96), dtype=float)
s_b = pd.Series(index=dev, dtype=float); p_b = pd.DataFrame(index=dev, columns=range(96), dtype=float)
for k in sorted(fold.unique()):
    te = fold.index[fold == k].values; tr = fold.index[fold != k].values
    s, p = cely_model(tr, te); s_cv.loc[te] = s; p_cv.loc[te] = p
    s, p = cely_model(tr, te, "průměr (bez proměnných)", "průměrný profil (bez proměnných)"); s_b.loc[te] = s; p_b.loc[te] = p
Vdev = V_tr.loc[L.loc[dev, "lok"]].values
vysl.append(vyhodnot("křížová validace: základ bez proměnných", dev, s_b.values, p_b.values, Vdev))
vysl.append(vyhodnot("křížová validace: vybraný model", dev, s_cv.values, p_cv.values, Vdev))
# (b) odložený test: použit jen jednou
s, p = cely_model(dev, hold, "průměr (bez proměnných)", "průměrný profil (bez proměnných)")
Vhold = V_tr.loc[L.loc[hold, "lok"]].values
vysl.append(vyhodnot("ODLOŽENÝ TEST: základ bez proměnných", hold, s, p, Vhold))
s_h, p_h = cely_model(dev, hold)
vysl.append(vyhodnot("ODLOŽENÝ TEST: vybraný model", hold, s_h, p_h, Vhold))
# bezpečnostní přirážka: 80. percentil chyb z křížové validace (model má raději nadhodnotit než podhodnotit)
rezid = np.log(S.loc[L.loc[dev, "lok"]].values) - s_cv.loc[dev].values
PRIRAZKA = float(np.quantile(rezid, 0.8))
vysl.append(vyhodnot("křížová validace: model + bezpečnostní přirážka", dev, s_cv.values + PRIRAZKA, p_cv.values, Vdev))
vysl.append(vyhodnot("ODLOŽENÝ TEST: model + bezpečnostní přirážka", hold, s_h + PRIRAZKA, p_h, Vhold))
POKRYTI = float(np.mean(np.log(S.loc[L.loc[hold, "lok"]].values) <= s_h + PRIRAZKA))
# (c) přenos mezi datovými sadami (bez proměnné typu senzoru)
sem = L.index[L.zdroj == "semafor"].values; sci = L.index[L.zdroj == "scitac"].values
if len(sci) >= 5:
    s, p = cely_model(sem, sci, s_typem=False)
    vysl.append(vyhodnot("PŘENOS: trénink semafory → test sčítače", sci, s, p, V_tr.loc[L.loc[sci, "lok"]].values))
    s, p = cely_model(sci, sem, s_typem=False)
    vysl.append(vyhodnot("PŘENOS: trénink sčítače → test semafory", sem, s, p, V_tr.loc[L.loc[sem, "lok"]].values))
# (d) čas: listopad
spol = [i for i in L.index if L.loc[i, "lok"] in V_nov.index]
if len(spol) >= 5:
    Vn = V_nov.loc[L.loc[spol, "lok"]].values
    Vt = V_tr.loc[L.loc[spol, "lok"]].values
    vysl.append(vyhodnot("ČAS: stejné místo, rozvrh z června–října proti listopadu", np.array(spol),
                         np.log(Vt[:, :24].max(axis=1)), Vt / Vt[:, :24].max(axis=1)[:, None], Vn))
    hn = [i for i in hold if L.loc[i, "lok"] in V_nov.index]
    if len(hn) >= 3:
        s, p = cely_model(dev, np.array(hn))
        vysl.append(vyhodnot("ČAS + NOVÉ MÍSTO: odložená místa v listopadu", np.array(hn), s, p, V_nov.loc[L.loc[hn, "lok"]].values))

R = pd.DataFrame(vysl).set_index("test")
tisk(f"\n=== 4. CELÝ MODEL PRO LAMPY (kapacita pruhu {KAPACITA:.0f} voz/h, prahy {PRAHY[0]:.0%} a {PRAHY[1]:.0%} kapacity: předpoklady k ověření) ===")
pd.set_option("display.width", 250); pd.set_option("display.max_columns", 30)
tisk(R.round(1).T.to_string())

tisk(f"\nBezpečnostní přirážka: odhad špičky × {np.exp(PRIRAZKA):.2f}. Na odložených místech pak skutečná špička nepřekročila odhad v {100 * POKRYTI:.0f} % případů (cíl 80 %).")

# citlivost na předpoklad kapacity
tisk("\n=== 5. CITLIVOST na kapacitu pruhu (odložený test, vybraný model) ===")
for kap in (1000.0, 1500.0, 2000.0):
    KAPACITA = kap
    trida.__defaults__ = (kap,)
    v = vyhodnot(f"kapacita {kap:.0f}", hold, s_h, p_h, Vhold)
    tisk(f"kapacita {kap:.0f} voz/h: správný stupeň {v['správný stupeň intenzity %']:.0f} %, v noci {v['správný stupeň v noci %']:.0f} %, "
         f"podhodnoceno {v['podhodnoceno (nebezpečná strana) %']:.0f} %, čas ztlumení do ±1 h {v['čas ztlumení: do ±1 h %']:.0f} %")
KAPACITA = 1500.0; trida.__defaults__ = (1500.0,)

# uložení
ph = pd.DataFrame(np.exp(s_h)[:, None] * np.clip(p_h, 0, None), index=L.loc[hold, "lok"], columns=[f"{NAZVY_DNE[d]}_{h:02d}" for d in range(4) for h in range(24)])
ph.insert(0, "nazev", L.loc[hold, "nazev"].values)
ph.to_csv(os.path.join(ROOT, "analyzy", "model_predikce_holdout.csv"))
pd.DataFrame(Vhold, index=L.loc[hold, "lok"], columns=ph.columns[1:]).to_csv(os.path.join(ROOT, "analyzy", "model_skutecnost_holdout.csv"))
tisk("\nOdložená místa: " + "; ".join(f"{n[:30]} (skut. špička {a:.0f}, model {b:.0f})" for n, a, b in zip(L.loc[hold, "nazev"], S.loc[L.loc[hold, "lok"]].values, np.exp(s_h))))
open(os.path.join(ROOT, "analyzy", "model_vysledky.txt"), "w", encoding="utf8").write("\n".join(out_lines) + "\n")
