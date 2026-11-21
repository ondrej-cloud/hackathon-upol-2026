"""Kolik ušetří stmívání veřejného osvětlení podle skutečného provozu?

Postup podle plánu VO Olomouce (část A.2.2) a ČSN CEN/TR 13201-1: třída osvětlení závisí na poměru hodinové intenzity
a kapacity komunikace (dvoupruhová: vysoká nad 45 %, střední 15–45 %, nízká pod 15 %). Když intenzita v noci klesne
o stupeň, smí osvětlení o třídu dolů (100 % -> 75 % -> 50 %).
1. Z hodinových počtů aut na ulicích se senzorem: v kterou hodinu smí být jaká úroveň (s rezervou 20 % na chybu).
2. Srovnání s pevnými rozpisy z plánu (Regulace 1 a 2).
3. Přepočet na město: spotřeba a ceny z plánu VO (tab. 51–54).

Použití: uv run --with pandas python -I 26_lampy_uspora.py <koren> [kapacita na pruh]
"""
import sys, os, math, datetime as dt, warnings
from zoneinfo import ZoneInfo
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
R = sys.argv[1]; KAP = float(sys.argv[2]) if len(sys.argv) > 2 else 900.0; REZERVA = 1.2

# ---------- kolik hodin v roce se svítí v kterou hodinu dne (Olomouc), seřízeno na 4166 h z plánu
def slunce(d):
    g = 2 * math.pi / 365 * (d.timetuple().tm_yday - 1)
    eq = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g) - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    de = 0.006918 - 0.399912 * math.cos(g) + 0.070257 * math.sin(g) - 0.006758 * math.cos(2 * g) + 0.000907 * math.sin(2 * g) - 0.002697 * math.cos(3 * g) + 0.00148 * math.sin(3 * g)
    la = math.radians(49.59); ha = math.degrees(math.acos(math.cos(math.radians(90.833)) / (math.cos(la) * math.cos(de)) - math.tan(la) * math.tan(de)))
    return 720 - 4 * (17.25 + ha) - eq, 720 - 4 * (17.25 - ha) - eq          # východ, západ v minutách UTC
PRG = ZoneInfo("Europe/Prague")
def sviceni(posun):
    L = np.zeros(24)
    for i in range(365):
        d = dt.date(2026, 1, 1) + dt.timedelta(days=i)
        zap = dt.datetime(d.year, d.month, d.day, tzinfo=dt.timezone.utc) + dt.timedelta(minutes=slunce(d)[1] + posun)
        vyp = dt.datetime(d.year, d.month, d.day, tzinfo=dt.timezone.utc) + dt.timedelta(days=1, minutes=slunce(d + dt.timedelta(days=1))[0] - posun)
        t = zap
        while t < vyp:
            L[t.astimezone(PRG).hour] += 5 / 60; t += dt.timedelta(minutes=5)
    return L
posun = min(range(0, 45, 5), key=lambda p: abs(sviceni(p).sum() - 4166)); L = sviceni(posun)
print(f"svítí se {L.sum():.0f} h ročně (plán uvádí 4166 h); zapnutí {posun} min po západu slunce")

# ---------- typický pracovní den po hodinách na ulicích se senzorem
Dn = pd.read_csv(os.path.join(R, "data/zpracovano/profily_dny.csv"), parse_dates=["den"])
Dn = Dn[(Dn.n_hod >= 22) & (Dn.den >= pd.to_datetime(Dn.datum_instalace.str[:10])) & (Dn.den >= "2026-09-07")]
H = pd.read_csv(os.path.join(R, "data/zpracovano/profily_hodiny.csv"), parse_dates=["den"]).merge(Dn[["uuid", "den", "profil_id"]], on=["uuid", "den"])
ns = Dn.groupby("profil_id").uuid.nunique(); k = Dn.groupby(["profil_id", "den"]).uuid.nunique().reset_index(name="k"); k = k[k.k == k.profil_id.map(ns)]
H = H.merge(k[["profil_id", "den"]], on=["profil_id", "den"])
S = H.groupby(["profil_id", "den", "hod"])["sum"].sum().unstack("hod").reindex(columns=range(24)).fillna(0)
SV = pd.to_datetime(["2026-09-28", "2026-10-28", "2026-10-29", "2026-10-30", "2026-11-16", "2026-11-17"]); dny = S.index.get_level_values("den")
T = S[(dny.dayofweek < 4) & ~dny.isin(SV)].groupby(level=0).median()
V = S[(dny.dayofweek >= 5)].groupby(level=0).median()                                   # víkend, jen pro kontrolu
M = pd.read_csv(os.path.join(R, "analyzy/v7_mista.csv")); M = M[M.skupina_test.isin(["kalibrovaný", "nový"]) & M.profil_id.notna()].set_index("profil_id")
T = T.loc[[i for i in T.index if i in M.index]]
pruhy = M.pruhu_auta.reindex(T.index).fillna(2).clip(lower=2); kap = KAP * pruhy
def stupen(q, kap_):                                   # 2 = vysoká, 1 = střední, 0 = nízká intenzita
    r = q / kap_
    return np.where(r > 0.45, 2, np.where(r > 0.15, 1, 0))
navrh = stupen(T.max(axis=1).values, kap.values)       # stupeň ve špičce = podle něj je ulice zatříděná
UROVEN = {0: 1.0, 1: 0.75, 2: 0.5}
PLAN1 = np.array([1.0 if (5 <= h < 22) else 0.75 if h in (22, 23, 4) else 0.5 for h in range(24)])          # Regulace 1
PLAN2 = np.array([1.0 if (5 <= h < 23) else 0.75 for h in range(24)])                                      # Regulace 2
radky = []
for i, pid in enumerate(T.index):
    st = stupen(T.loc[pid].values * REZERVA, kap[pid]); dolu = np.clip(navrh[i] - st, 0, 2)
    data = np.array([UROVEN[int(x)] for x in dolu]); plan = PLAN1 if navrh[i] == 2 else PLAN2 if navrh[i] == 1 else np.ones(24)
    vecer = [h for h in range(15, 24) if dolu[h] >= 1]; rano = [h for h in range(3, 10) if dolu[h] == 0]
    radky.append(dict(profil=M.nazev[pid], druh=["nízká", "střední", "vysoká"][navrh[i]], aut_den=T.loc[pid].sum(), spicka=T.loc[pid].max(),
                      uspora_plan=float((L * (1 - plan)).sum() / L.sum()), uspora_data=float((L * (1 - data)).sum() / L.sum()),
                      ztlumit_od=min(vecer) if vecer else np.nan, naplno_od=min(rano) if rano else np.nan,
                      driv_nez_plan=float((L * np.clip(plan - data, 0, 1)).sum()), pozdeji_nez_plan=float((L * np.clip(data - plan, 0, 1)).sum())))
U = pd.DataFrame(radky)
print(f"\nulic se senzorem: {len(U)} | kapacita {KAP:.0f} aut/h na pruh | rezerva na chybu {int((REZERVA - 1) * 100)} %")
print(f"{'intenzita ve špičce':<22}{'ulic':>5}{'aut/den (medián)':>18}{'úspora podle plánu':>20}{'úspora podle dat':>18}{'ztlumit od (medián)':>21}{'naplno od':>11}")
for d in ("vysoká", "střední", "nízká"):
    g = U[U.druh == d]
    if len(g):
        print(f"{d:<22}{len(g):>5}{g.aut_den.median():>18.0f}{100 * g.uspora_plan.mean():>18.0f} %{100 * g.uspora_data.mean():>16.0f} %{g.ztlumit_od.median():>18.0f}:00{g.naplno_od.median():>8.0f}:00")
g = U[U.druh != "nízká"]
print(f"hodin ročně na ulici, kdy data dovolí ztlumit víc než pevný rozpis: {g.driv_nez_plan.mean():.0f} h; kdy rozpis tlumí, i když provoz ještě neklesl: {g.pozdeji_nez_plan.mean():.0f} h")
print(f"ulice, kde pevný rozpis tlumí dřív, než provoz klesne (aspoň 100 h ročně): {(g.pozdeji_nez_plan >= 100).sum()} z {len(g)}: {', '.join(g.sort_values('pozdeji_nez_plan', ascending=False).profil[g.pozdeji_nez_plan >= 100].head(8))}")
U.round(3).to_csv(os.path.join(R, "analyzy", "lampy_ulice.csv"), index=False)

# ---------- přepočet na město (opraveno 21. 11.: základem musí být spotřeba PO výměně za LED, ne dnešní výbojková)
# Plán VO: modernizace se týká asi 5600 světelných míst, příkon klesne ze 783 kW na 295 kW (o 62 %). LED jde stmívat lineárně,
# sodíkové výbojky hůř, proto nejde spojit starou spotřebu s úsporou jako u LED.
hl = U[M.trida.reindex(T.index).values >= 3]; pod = hl.druh.value_counts(normalize=True)
f_plan = sum(pod.get(d, 0) * hl[hl.druh == d].uspora_plan.mean() for d in ("vysoká", "střední") if (hl.druh == d).any())
f_data = sum(pod.get(d, 0) * hl[hl.druh == d].uspora_data.mean() for d in ("vysoká", "střední") if (hl.druh == d).any())
CENA = 2.9                                            # Kč/kWh (město: 13,7 GWh za asi 40 mil. Kč ročně)
print("\nrozdělení hlavních a sběrných ulic se senzorem podle intenzity:", {k_: str(round(100 * v_)) + " %" for k_, v_ in pod.items()})
print(f"průměrná úspora na hlavní a sběrné ulici: pevný rozpis {100 * f_plan:.0f} %, podle provozu {100 * f_data:.0f} %")
print(f"\n{'základ (vše LED, stmívání lineární)':<62}{'MWh/rok':>9}{'pevný rozpis':>16}{'podle provozu':>16}{'rozdíl = přínos dat':>22}")
for naz, kw, podil in (("modernizovaná část: 5600 míst, 295 kW, vše hlavní a sběrné", 295.0, 1.0), ("celé město na LED: 626 kW, z toho 65 % hlavní a sběrné", 1661 * 295 / 783, 0.65)):
    e = kw * L.sum() / 1000
    print(f"{naz:<62}{e:>9.0f}{e * podil * f_plan:>9.0f} MWh{e * podil * f_data:>12.0f} MWh{e * podil * (f_data - f_plan):>15.0f} MWh")
    print(f"{'  v korunách při ' + str(CENA) + ' Kč/kWh':<62}{e * CENA / 1000:>7.1f} M{e * podil * f_plan * CENA / 1000:>11.2f} mil.{e * podil * f_data * CENA / 1000:>11.2f} mil.{e * podil * (f_data - f_plan) * CENA / 1000:>14.2f} mil. Kč")
print("pozn.: „podle provozu“ znamená tlumit už od 19–20 h. Když město dovolí tlumit až od 21–22 h, přínos dat klesne na zlomek.")
