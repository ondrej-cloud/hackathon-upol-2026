"""Verze 7: model s dopravními profily z balíčku organizátorů (89 profilů se senzorem, 103 plánovaných).

Test je stejný jako dosud: vynechat místo a vše do 300 m, předem daný průměr pěti modelů, stejné vstupy.
A) Model BEZ nových senzorů (jen křižovatky + dlouho měřící/kalibrované senzory) předpoví, co naměřily nové senzory.
   To je čistý test dopředu: ty ulice model nikdy neviděl.
B) Model SE VŠEMI senzory: pomohla nová měření?
C) Odhad pro plánované profily, kde senzor ještě není.

Nové senzory (instalace od 22. 10. 2026) nejsou zkalibrované (přesnost asi 80 %), proto se chyba počítá zvlášť pro kalibrované a nové.

Použití: uv run --with pandas --with scikit-learn python -I 23_v7_test.py <koren>
"""
import sys, os, warnings
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor
from sklearn.linear_model import LassoCV, HuberRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from spolecne import UNI

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]
M = pd.read_csv(os.path.join(ROOT, "analyzy", "v5_mista_v7.csv"))
I = pd.read_csv(os.path.join(ROOT, "analyzy", "mista_v7.csv"))
M = M.merge(I[["lok"] + [c for c in ["zdroj", "smery", "pruhu_auta", "novy", "instalace", "nesoumernost", "typ_kom", "stare_y", "dni", "zpusob", "stav", "profil_id"] if c not in M.columns]], on="lok", how="left")
M["je_kriz"] = (M.typ == "krizovatka").astype(int)
kz = (M.typ == "krizovatka").values; plan = (M.zdroj == "plan").values; ul = (M.typ == "ulice").values & ~plan
vyrad = ul & ((M.typ_kom == "OTHER") | (M.smery < M.pruhu_auta)).values
oprava = ul & (M.nesoumernost > 3).values & M.stare_y.notna().values
M.loc[oprava, "y"] = M.stare_y[oprava]                    # jeden směr zjevně přepočítaný: bere se dřívější kalibrovaná hodnota z portálu
duv = ul & ~vyrad & ((M.instalace.fillna("2000") < "2026-10-01") | M.stare_y.notna() | M.zdroj.isin(["scitac", "novy"])).values
nek = ul & ~vyrad & ~duv
print(f"míst: {kz.sum()} křižovatek, {duv.sum()} ulic s kalibrovaným senzorem, {nek.sum()} ulic s novým nekalibrovaným senzorem, {plan.sum()} plánovaných profilů")
print("vyřazeno (příjezd k parkovišti nebo změřená jen část pruhů):", ", ".join(M.nazev[vyrad].astype(str)), "| opraveno podle portálu:", ", ".join(M.nazev[oprava].astype(str)))

ylog = np.log(M.y.values); XY = M[["x", "yk"]].values
SIMF = [c for c in M.columns if c.startswith("sim_")]
MIST = [c for c in ["linky_mhd", "obyv_150", "obyv_400", "denni_150", "denni_400", "obchod_150", "obchod_400", "park_100", "park_250", "stara_int"] + [c for c in M.columns if c.startswith("spad")] if c in M.columns]
LOGC = set(SIMF) | set(MIST) - {"linky_mhd"} | {"delka_ulice", "dist_hlavni"}
COLS = ["je_kriz"] + UNI + SIMF + MIST + ["prenos", "prenos_svet", "prenos_male", "prenos_vse"]
X = np.column_stack([np.log(M[c].fillna(0).values + (30 if c.startswith("sim") else 1)) if c in LOGC else M[c].values for c in COLS])
imp = lambda: SimpleImputer(strategy="median")
PET = [lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=8000)),
       lambda: make_pipeline(imp(), StandardScaler(), HuberRegressor(alpha=3.0, max_iter=500)),
       lambda: make_pipeline(imp(), RandomForestRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       lambda: make_pipeline(imp(), ExtraTreesRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       lambda: make_pipeline(imp(), GradientBoostingRegressor(loss="huber", n_estimators=300, max_depth=3, learning_rate=0.04, subsample=0.8, random_state=1))]


def predikce(trenink, cile, vynechat_okoli=True):
    p = np.full(len(M), np.nan)
    for i in np.where(cile)[0]:
        tr = trenink & (np.hypot(XY[:, 0] - XY[i, 0], XY[:, 1] - XY[i, 1]) > 300) if vynechat_okoli else trenink
        p[i] = np.mean([mk().fit(X[tr], ylog[tr]).predict(X[[i]])[0] for mk in PET])
    return p


rng = np.random.default_rng(3)
def radek(nazev, p, m):
    m = m & np.isfinite(p)
    if m.sum() < 3:
        return f"{nazev:<46}{m.sum():>5}"
    pom = np.exp(p[m] - ylog[m]); e = np.abs(pom - 1) * 100
    bs = [np.median(rng.choice(e, len(e))) for _ in range(2000)]
    return (f"{nazev:<46}{m.sum():>5}{np.median(e):>9.0f} %{np.percentile(bs, 5):>7.0f}–{np.percentile(bs, 95):<4.0f}{100 * np.mean(e <= 20):>8.0f} %{100 * np.mean(e <= 30):>8.0f} %"
            f"{100 * np.mean((pom >= .5) & (pom <= 2)):>8.0f} %{np.median(pom):>9.2f}")


male = M.y.values < 3000; stredni = (M.y.values >= 3000) & (M.y.values < 8000); velke = M.y.values >= 8000
SKUP = [("křižovatky", kz), ("ulice, kalibrovaný senzor – všechny", duv), ("   z toho malé (pod 3000 aut denně)", duv & male), ("   z toho nad 3000 aut denně", duv & ~male),
        ("ulice, nový nekalibrovaný senzor – všechny", nek), ("   z toho malé (pod 3000 aut denně)", nek & male), ("   z toho střední (3000–8000)", nek & stredni), ("   z toho hlavní (nad 8000)", nek & velke),
        ("VŠECHNY ulice se senzorem", duv | nek), ("   z toho malé (pod 3000 aut denně)", (duv | nek) & male)]
hlav = f"{'skupina':<46}{'míst':>5}{'medián':>11}{'90% interval':>12}{'do ±20 %':>10}{'do ±30 %':>10}{'do 2×':>10}{'odhad/měř.':>11}"

pA = predikce(kz | duv, kz | duv | nek)
print("\nA) MODEL BEZ NOVÝCH SENZORŮ (naučený jen na křižovatkách a kalibrovaných senzorech; nové ulice nikdy neviděl)"); print(hlav)
for n, m in SKUP:
    print(radek(n, pA, m))
pB = predikce(kz | duv | nek, kz | duv | nek)
print("\nB) MODEL SE VŠEMI SENZORY (každé místo předpovězeno bez sebe a bez všeho do 300 m)"); print(hlav)
for n, m in SKUP:
    print(radek(n, pB, m))
for nazev, p in (("A", pA), ("B", pB)):
    m = duv | nek
    print(f"{nazev}) správně pod/nad 3000 aut denně: {int(((M.y.values < 3000) == (np.exp(p) < 3000))[m].sum())} z {m.sum()} ulic; kalibrované: {int(((M.y.values < 3000) == (np.exp(p) < 3000))[duv].sum())} z {duv.sum()}")

M["odhad_A"] = np.exp(pA); M["odhad_B"] = np.exp(pB); M["skupina_test"] = np.select([kz, duv, nek, plan, vyrad], ["křižovatka", "kalibrovaný", "nový", "plán", "vyřazeno"], "")
m = duv | nek
o = M[m].assign(pomer_A=np.exp(pA - ylog)[m], pomer_B=np.exp(pB - ylog)[m]); o["odchylka"] = np.abs(np.log(o.pomer_B))
pd.set_option("display.width", 250); pd.set_option("display.max_rows", 200)
print("\nNEJVĚTŠÍ OMYLY modelu B (měření, odhad, kolikrát vedle):")
print(o.sort_values("odchylka", ascending=False).head(14)[["nazev", "skupina_test", "trida", "y", "odhad_B", "pomer_B", "pomer_A", "smery", "dni"]].round(2).to_string(index=False))

# C) plánované profily: model ze všech měření
tr = kz | duv | nek
pC = np.mean([mk().fit(X[tr], ylog[tr]).predict(X[plan]) for mk in PET], axis=0)
q = np.quantile(np.exp(ylog - pB)[duv | nek], [0.1, 0.25, 0.75, 0.9])
PL = M.loc[plan, ["lok", "nazev", "ulice", "trida", "x", "yk", "stav"]].copy(); PL["odhad"] = np.exp(pC)
PL["pasmo_50_od"], PL["pasmo_50_do"], PL["pasmo_80_od"], PL["pasmo_80_do"] = PL.odhad * q[1], PL.odhad * q[2], PL.odhad * q[0], PL.odhad * q[3]
PL.round(0).to_csv(os.path.join(ROOT, "analyzy", "profily_planovane_odhad.csv"), index=False)
print(f"\nC) ODHAD PRO {plan.sum()} PLÁNOVANÝCH PROFILŮ uložen do analyzy/profily_planovane_odhad.csv")
print(f"   skutečnost bývá v polovině případů mezi {q[1]:.2f}× a {q[2]:.2f}× odhadu, v 80 % případů mezi {q[0]:.2f}× a {q[3]:.2f}×")
print(f"   odhad pod 1000 aut denně: {(PL.odhad < 1000).sum()}, 1000–3000: {((PL.odhad >= 1000) & (PL.odhad < 3000)).sum()}, 3000–8000: {((PL.odhad >= 3000) & (PL.odhad < 8000)).sum()}, nad 8000: {(PL.odhad >= 8000).sum()}")
M.to_csv(os.path.join(ROOT, "analyzy", "v7_mista.csv"), index=False)
