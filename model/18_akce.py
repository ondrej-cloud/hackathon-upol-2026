"""Vysvětlí akce, svátky, prázdniny, počasí a uzavírky odlehlé hodiny v předpovědi provozu?

Data: hodinové průměry detektorů u semaforů za 18. 4. – 20. 11. 2026 (data/raw/invipo/detektory_cele).
Předpověď V0 = „typický den“: medián stejné hodiny a dne v týdnu za poslední 4 týdny (jen z minulosti).
Postupně se přidává: pravidlo pro svátky, kontrola detektorů mezi sebou, naučená korekce z kalendáře, akcí, počasí a uzavírek.
Naučená korekce se ověřuje po týdnech: každý týden se předpovídá modelem naučeným na ostatních týdnech.

Použití: uv run --with pandas --with scikit-learn python -I 18_akce.py <koren>
"""
import sys, os, json, glob, math, warnings
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import GroupKFold

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]; RAW = os.path.join(ROOT, "data", "raw")
OD, DO = "2026-04-18", "2026-11-20 23:00"
SVATKY = pd.to_datetime(["2026-05-01", "2026-05-08", "2026-07-05", "2026-07-06", "2026-09-28", "2026-10-28", "2026-11-17"])
MISTA = {"Andrův stadion": (49.6000, 17.2483), "Zimní stadion": (49.5995, 17.2440), "Výstaviště Flora": (49.5893, 17.2452),
         "centrum": (49.5938, 17.2509), "hřbitov Neředín": (49.5937, 17.2216)}
SK = {"fotbal": "fotbal", "hokej": "hokej", "výstava": "vystava", "běh": "centrum", "festival": "centrum", "dušičky": "dusicky"}
IDX = pd.date_range(OD, DO, freq="h")


def km(a, b, c, d):
    return math.hypot((a - c) * 111.2, (b - d) * 111.2 * math.cos(math.radians(49.6)))


def zaklad(P, svatky):
    """Typický den z minulosti. svatky=True: svátek se bere jako neděle a nepočítá se do historie."""
    den = P.index.normalize(); je_sv = den.isin(SVATKY)
    Pm = P.copy()
    if svatky:
        Pm.loc[je_sv] = np.nan
    hist = np.stack([Pm.shift(168 * k).values for k in (1, 2, 3, 4)])
    B = np.nanmedian(hist, axis=0); B[np.isfinite(hist).sum(0) < 2] = np.nan
    if svatky:
        for s in SVATKY:
            if s.dayofweek == 6:
                continue
            r = np.where(den == s)[0]; posun = (s.dayofweek + 1) * 24
            h = np.stack([Pm.shift(posun + 168 * k).values[r] for k in range(4)])
            B[r] = np.nanmedian(h, axis=0)
    return pd.DataFrame(B, index=P.index, columns=P.columns)


def soucet(P, B):
    spolu = P.notna() & B.notna()
    A = P.where(spolu).sum(axis=1, min_count=1); Bs = B.where(spolu).sum(axis=1, min_count=1)
    ok = (Bs / B.sum(axis=1) >= 0.6) & (Bs >= 30)
    return A.where(ok), Bs.where(ok)


radice = {r["id"]: r for r in json.load(open(os.path.join(RAW, "invipo", "radice.json")))["data"]}
casti, vady_celkem, det_dni = [], 0, 0
for f in sorted(glob.glob(os.path.join(RAW, "invipo", "detektory_cele", "*.csv"))):
    rid = os.path.basename(f)[:-4]; r = radice[rid]
    jm = {str(d["no"]): d["name"] for d in (r.get("meta") or {}).get("detectors") or []}
    d = pd.read_csv(f); d = d[d.n >= 4]
    d["jmeno"] = d.detektor.astype(str).map(jm).fillna("")
    d = d[d.jmeno.str.match(r"^[Dd][Vv][A-Za-z]") & ~d.jmeno.str.contains("udp|Zel", case=False)]
    if d.empty:
        continue
    d["t"] = pd.to_datetime(d.hodina_utc, format="%Y-%m-%dT%H", utc=True).dt.tz_convert("Europe/Prague").dt.tz_localize(None)
    P = d.pivot_table(index="t", columns="detektor", values="voz_h", aggfunc="mean").reindex(IDX)
    P = P.loc[:, (P.max() <= 2200) & (P.max() >= 20) & (P.notna().mean() >= 0.15)]          # stačí 15 % období: některé křižovatky měřily jen část roku
    if P.shape[1] < 2:
        continue
    A0, B0 = soucet(P, zaklad(P, False)); A1, B1 = soucet(P, zaklad(P, True))
    # kontrola detektorů mezi sebou: den, kdy se jeden detektor chová úplně jinak než zbytek křižovatky
    Bk = zaklad(P, True); spolu = P.notna() & Bk.notna(); dh = (P.index.hour >= 6) & (P.index.hour < 22); den = P.index.normalize()
    a = P.where(spolu)[dh].groupby(den[dh]).sum(min_count=8); b = Bk.where(spolu)[dh].groupby(den[dh]).sum(min_count=8)
    pom = (a / b); rel = pom.div(pom.median(axis=1), axis=0)
    vada = ((rel < 0.35) | (rel > 2.8)) & (b > 240) if P.shape[1] >= 4 else pom.isna() & False
    vady_celkem += int(vada.values.sum()); det_dni += int(pom.notna().values.sum())
    P2 = P.mask(vada.reindex(den).fillna(False).values.astype(bool))
    A2, B2 = soucet(P2, zaklad(P2, True))
    lon, lat = r["position"]["coordinates"]
    casti.append(pd.DataFrame(dict(kriz=r["name"][:34], t=IDX, A0=A0.values, B0=B0.values, A1=A1.values, B1=B1.values, A2=A2.values, B2=B2.values, lat=lat, lon=lon, ndet=P.shape[1])))
T = pd.concat(casti, ignore_index=True)
T["den"] = T.t.dt.normalize(); T["hod"] = T.t.dt.hour; T["dow"] = T.t.dt.dayofweek
KR = T.groupby("kriz")[["lat", "lon"]].first()
print(f"křižovatek: {len(KR)}, hodin: {len(IDX)}, řádků: {len(T)}")
print(f"kontrola detektorů: {vady_celkem} dnů-detektorů z {det_dni} ({100 * vady_celkem / det_dni:.1f} %) se chovalo úplně jinak než zbytek křižovatky (porucha nebo zavřený pruh)")

# ---------------------------------------------------------------- kalendář
T["svatek"] = T.den.isin(SVATKY).astype(int)
letni = lambda dd: ((dd >= pd.Timestamp("2026-07-01")) & (dd <= pd.Timestamp("2026-08-31"))).astype(int)
T["letni"] = letni(T.den)
jiny = sum((letni(T.den - pd.Timedelta(days=7 * k)) != T.letni).astype(int) for k in (1, 2, 3, 4)) / 4
T["prechod"] = np.where(T.letni == 1, -jiny, jiny)              # + = škola, ale historie z prázdnin; − = prázdniny, historie ze školy
T["podzimni"] = T.den.isin(pd.to_datetime(["2026-10-29", "2026-10-30"])).astype(int)
dny = pd.date_range("2026-04-01", "2026-11-30"); volno = np.array((dny.dayofweek >= 5) | dny.isin(SVATKY)); beh = np.zeros(len(dny), int); i = 0
while i < len(dny):                                             # délka souvislého volna (víkend + svátky), do kterého den patří
    if volno[i]:
        j = i
        while j < len(dny) and volno[j]:
            j += 1
        beh[i:j] = j - i; i = j
    else:
        i += 1
T = T.join(pd.DataFrame({"volno_beh": beh, "pred_volnem": np.r_[beh[1:], 0] * ~volno, "po_volnu": np.r_[0, beh[:-1]] * ~volno}, index=dny), on="den")

# ---------------------------------------------------------------- akce
E = pd.read_csv(os.path.join(RAW, "akce", "akce_2026.csv")); E["den"] = pd.to_datetime(E.datum)
E["h0"] = E.cas.str[:2].astype(int) + E.cas.str[3:5].astype(int) / 60; E["sk"] = E.typ.map(SK)
print("akcí v kalendáři:", len(E), E.sk.value_counts().to_dict())
SKUP = ["fotbal", "hokej", "vystava", "centrum", "dusicky"]
for s in SKUP:
    T["off_" + s] = np.nan; T["km_" + s] = np.nan
T["okno"] = ""
for e in E.itertuples():
    la, lo = MISTA[e.misto]; dist = {k: km(v.lat, v.lon, la, lo) for k, v in KR.iterrows()}
    m = (T.den == e.den).values
    off = (T.loc[m, "hod"] - math.floor(e.h0)).clip(-6, 14); kmv = T.loc[m, "kriz"].map(dist)
    T.loc[m, "off_" + e.sk] = off; T.loc[m, "km_" + e.sk] = kmv
    if e.sk in ("fotbal", "hokej"):
        w = off.between(-2, 3) & (kmv < 1.0)
    elif e.sk == "vystava":
        w = T.loc[m, "hod"].between(8, 17) & (kmv < 1.0)
    elif e.sk == "centrum":
        w = off.between(-3, 4) & (kmv < 1.0)
    else:
        w = T.loc[m, "hod"].between(9, 16) & (kmv < 1.2)
    T.loc[w[w].index, "okno"] = e.sk

# ---------------------------------------------------------------- počasí a uzavírky
W = json.load(open(os.path.join(RAW, "pocasi", "openmeteo_olomouc_2026.json")))["hourly"]
Wd = pd.DataFrame(dict(t=pd.to_datetime(W["time"]), srazky=W["precipitation"], teplota=W["temperature_2m"], snih=W["snowfall"])).drop_duplicates("t").set_index("t")
Wd["srazky_3h"] = Wd.srazky.rolling(3, min_periods=1).sum()
T = T.join(Wd, on="t")
ev = []
for f in sorted(glob.glob(os.path.join(RAW, "invipo", "udalosti_*.json"))):
    for x in json.load(open(f))["data"]:
        p = x["properties"]; g = x.get("geometry") or {}
        if g.get("type") == "Point" and g.get("coordinates") and p.get("type") in ("Closure", "Roadworks"):
            ev.append((p.get("from"), p.get("to"), g["coordinates"][0], g["coordinates"][1]))
U = pd.DataFrame(ev, columns=["od", "do", "lon", "lat"]).drop_duplicates()
for c in ("od", "do"):
    U[c] = pd.to_datetime(U[c], utc=True, errors="coerce").dt.tz_convert("Europe/Prague").dt.tz_localize(None)
U = U.dropna(); uz = {}
for k, v in KR.iterrows():
    cnt = np.zeros(len(IDX))
    for u in U[[km(v.lat, v.lon, la, lo) <= 0.4 for la, lo in zip(U.lat, U.lon)]].itertuples():
        cnt[(IDX >= u.od) & (IDX <= u.do)] += 1
    uz[k] = pd.Series(cnt, index=IDX)
T["uzavirky"] = np.concatenate([uz[k].values for k in T.kriz.iloc[::len(IDX)]])        # bloky jdou po křižovatkách v pořadí IDX

# ---------------------------------------------------------------- naučená korekce
ok = np.isfinite(T[["A0", "B0", "A1", "B1", "A2", "B2"]]).all(axis=1) & (T.A1 >= 30) & (T.A2 >= 30) & T.hod.between(6, 21) & (T.t >= "2026-05-02")
D = T[ok].reset_index(drop=True)
D["r"] = np.log(D.A2 / D.B2).clip(-2, 2); tyden = D.t.dt.isocalendar().week.astype(int).values
KAL = ["hod", "dow", "svatek", "letni", "prechod", "podzimni", "volno_beh", "pred_volnem", "po_volnu"]
AKC = [p + s for s in SKUP for p in ("off_", "km_")]
POC = ["srazky", "srazky_3h", "teplota", "snih"]
def oof(cols):
    p = np.zeros(len(D))
    for tr, te in GroupKFold(10).split(D, groups=tyden):
        m = HistGradientBoostingRegressor(loss="absolute_error", max_iter=300, learning_rate=0.05, max_depth=5, min_samples_leaf=30, l2_regularization=1.0, random_state=1)
        p[te] = m.fit(D.loc[tr, cols], D.r[tr]).predict(D.loc[te, cols])
    return p
PRED = {"V0 typický den (posledních 4 týdny)": (D.B0, D.A0),
        "V1 + svátek se bere jako neděle": (D.B1, D.A1),
        "V2 + kontrola detektorů mezi sebou": (D.B2, D.A2)}
for nazev, cols in (("V3 + naučený kalendář (prázdniny, dlouhé víkendy)", KAL), ("V4 + akce (zápasy, výstavy, centrum, Dušičky)", KAL + AKC),
                    ("V5 + počasí", KAL + AKC + POC), ("V6 + uzavírky a práce na silnici", KAL + AKC + POC + ["uzavirky"])):
    PRED[nazev] = (D.B2 * np.exp(oof(cols)), D.A2)
APE = {k: (np.abs(p / a - 1) * 100).values for k, (p, a) in PRED.items()}

def radek(nazev, m):
    e = APE[nazev][m]
    return f"{nazev:<50}{np.median(e):>7.1f} %{np.mean(np.clip(e, 0, 200)):>8.1f} %{np.percentile(e, 90):>8.0f} %{100 * np.mean(e > 25):>9.1f} %{100 * np.mean(e > 50):>9.1f} %"
hlav = f"{'předpověď':<50}{'medián':>9}{'průměr':>10}{'90. pct':>10}{'nad 25 %':>11}{'nad 50 %':>11}"
vse = np.ones(len(D), bool); okno = (D.okno != "").values; sv = (D.svatek == 1).values
for titul, m in ((f"VŠECHNY denní hodiny 6–22 ({vse.sum()} hodin na {D.kriz.nunique()} křižovatkách, 2. 5. – 20. 11. 2026)", vse),
                 (f"JEN hodiny kolem akce do 1 km od místa konání ({okno.sum()} hodin)", okno),
                 (f"JEN svátky ({sv.sum()} hodin)", sv)):
    print("\n" + titul); print(hlav)
    for k in PRED:
        print(radek(k, m))
for s in SKUP:
    m = (D.okno == s).values
    if m.sum() >= 20:
        print(f"  okno akce „{s}“ ({m.sum()} hodin): chyba mediánem {np.median(APE[list(PRED)[2]][m]):.1f} % -> s akcemi {np.median(APE[list(PRED)[4]][m]):.1f} % | nad 25 %: {100 * np.mean(APE[list(PRED)[2]][m] > 25):.0f} % -> {100 * np.mean(APE[list(PRED)[4]][m] > 25):.0f} %")

# ---------------------------------------------------------------- čím jsou odlehlé hodiny
def pricina(d, zmena):
    return np.select([d.svatek == 1, zmena, d.okno != "", (d.volno_beh >= 3) | (d.pred_volnem >= 3) | (d.po_volnu >= 3) | (d.podzimni == 1), d.prechod != 0, d.uzavirky > 0, d.srazky_3h >= 3],
                     ["svátek", "porucha detektoru / zavřený pruh", "akce do 1 km", "prodloužený víkend a dny kolem", "první 4 týdny prázdnin a září", "uzavírka nebo práce do 400 m", "déšť (3 mm za 3 h a víc)"], "nevysvětleno")
zm = (np.abs(np.log(D.A2 / D.B2) - np.log(D.A0 / D.B0)) > 0.1).values & (D.svatek == 0).values
D["pricina"] = pricina(D, zm)
o0 = APE[list(PRED)[0]] > 25; o6 = APE[list(PRED)[6]] > 25
print(f"\nČÍM JSOU ODLEHLÉ HODINY (chyba nad 25 %) v prosté předpovědi V0: celkem {o0.sum()} z {len(D)} hodin ({100 * o0.mean():.1f} %)")
print(f"{'možná příčina (známá předem)':<36}{'odlehlých ve V0':>16}{'podíl':>8}{'zbylo ve V6':>13}{'odstraněno':>12}{'všech hodin s příčinou':>24}")
for p_, n in D.pricina[o0].value_counts().items():
    z = int((o6 & (D.pricina == p_).values).sum())
    vs = int((D.pricina == p_).sum())
    print(f"{p_:<36}{n:>16}{100 * n / o0.sum():>7.0f} %{z:>13}{100 * (1 - z / n):>10.0f} %{vs:>24}   (odlehlá každá {vs / n:.0f}. hodina)")
print(f"{'celkem':<36}{o0.sum():>16}{'100 %':>8}{o6.sum():>13}{100 * (1 - o6.sum() / o0.sum()):>10.0f} %")

# ---------------------------------------------------------------- co dělá zápas a výstava s provozem
D["pomer"] = D.A2 / D.B2
print("\nCO DĚLÁ AKCE S PROVOZEM (skutečnost / typický den; medián přes akce a křižovatky)")
for s, nazev in (("fotbal", "Fotbal, Andrův stadion"), ("hokej", "Hokej, Zimní stadion")):
    print(f"{nazev}: hodina vůči výkopu  " + "".join(f"{o:>+7d}" for o in range(-3, 5)))
    for lo_, hi_, pas in ((0, 0.7, "do 700 m"), (0.7, 1.5, "0,7–1,5 km"), (2.5, 99, "nad 2,5 km (kontrola)")):
        g = D[D["km_" + s].between(lo_, hi_, inclusive="left")]
        print(f"  {pas:<24}" + "".join(f"{g.pomer[g['off_' + s] == o].median():>7.2f}" if (g['off_' + s] == o).sum() >= 5 else f"{'–':>7}" for o in range(-3, 5)) + f"   (křižovatek {g.kriz.nunique()}, zápasů {g.den.nunique()})")
for s, nazev, kmh in (("vystava", "Výstava na Floře", 1.0), ("dusicky", "Dušičky, hřbitov Neředín", 1.2), ("centrum", "Akce v centru (půlmaraton, festivaly)", 1.0)):
    g = D[D["km_" + s].notna()]
    print(f"{nazev}: hodina dne           " + "".join(f"{h:>7d}" for h in range(8, 22, 2)))
    for m_, pas in ((g["km_" + s] < kmh, f"do {kmh:g} km"), (g["km_" + s] >= 2.5, "nad 2,5 km (kontrola)")):
        gg = g[m_]
        print(f"  {pas:<24}" + "".join(f"{gg.pomer[gg.hod.between(h, h + 1)].median():>7.2f}" if gg.hod.between(h, h + 1).sum() >= 4 else f"{'–':>7}" for h in range(8, 22, 2)) + f"   (křižovatek {gg.kriz.nunique()}, dnů {gg.den.nunique()})")

# ---------------------------------------------------------------- nejhorší dny celého města
dd = D.assign(o=APE[list(PRED)[2]] > 25).groupby("den").agg(podil=("o", "mean"), pomer=("pomer", "median"), n=("o", "size"))
dd = dd[dd.n >= 100].sort_values("podil", ascending=False).head(14)
print("\nNEJHORŠÍ DNY (po pravidle pro svátky a kontrole detektorů): podíl odlehlých hodin ve městě a poměr ke zvyklosti")
DNY = ["po", "út", "st", "čt", "pá", "so", "ne"]
for den_, r_ in dd.iterrows():
    ak = "; ".join(E.nazev[E.den == den_].str[:38].unique())
    pozn = "svátek" if den_ in SVATKY else ""
    print(f"  {den_.date()} {DNY[den_.dayofweek]}  odlehlých {100 * r_.podil:>3.0f} %  provoz ×{r_.pomer:.2f}  srážky {Wd.srazky[str(den_.date())].sum():>4.1f} mm  {pozn} {ak}")

# denní součty
G = D.assign(p2=PRED[list(PRED)[2]][0].values, p6=PRED[list(PRED)[6]][0].values, p0=D.B0, a0=D.A0).groupby(["kriz", "den"]).agg(n=("A2", "size"), a=("A2", "sum"), p2=("p2", "sum"), p6=("p6", "sum"), a0=("a0", "sum"), p0=("p0", "sum"))
G = G[G.n >= 14]
for nazev, e in (("V0", np.abs(G.p0 / G.a0 - 1) * 100), ("V2", np.abs(G.p2 / G.a - 1) * 100), ("V6", np.abs(G.p6 / G.a - 1) * 100)):
    print(f"DENNÍ SOUČET 6–22 h, {nazev}: medián chyby {e.median():.1f} %, nad 15 % {100 * (e > 15).mean():.1f} % dnů, nad 25 % {100 * (e > 25).mean():.1f} % dnů (křižovatka × den: {len(G)})") if nazev == "V0" else print(f"                     {nazev}: medián chyby {e.median():.1f} %, nad 15 % {100 * (e > 15).mean():.1f} % dnů, nad 25 % {100 * (e > 25).mean():.1f} % dnů")
D.drop(columns=["lat", "lon"]).assign(**{"ape_" + k[:2]: v for k, v in APE.items()}).to_csv(os.path.join(ROOT, "data", "zpracovano", "akce_hodiny.csv"), index=False)
