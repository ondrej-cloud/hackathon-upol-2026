"""Co udělá zápas nebo výstava přímo u místa konání? Městské sčítače (CITIQ) u parkovišť stadionů a výstaviště.

Sčítač „U Letadla“ stojí na vjezdu k parkovišti 330 m od Androva i zimního stadionu, „Parkoviště.Flora“ u výstaviště.
Srovnání: hodina v den akce proti stejné hodině a dni v týdnu ve dnech bez akce.
Test předpovědi: typický den proti typickému dni × profil akce naučený na ostatních akcích stejného druhu (každá akce se předpovídá bez sebe).

Použití: uv run --with pandas python -I 20_akce_scitace.py <koren>
"""
import sys, os, glob, math, warnings
import numpy as np, pandas as pd

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]; RAW = os.path.join(ROOT, "data", "raw")
SVATKY = pd.to_datetime(["2026-05-01", "2026-05-08", "2026-07-05", "2026-07-06", "2026-09-28", "2026-10-28", "2026-11-17"])
casti = []
for f in sorted(glob.glob(os.path.join(RAW, "citiq", "history", "scitace_*.csv"))):
    if os.path.getsize(f) < 1000:
        continue
    d = pd.read_csv(f, usecols=["timestamp", "object_name", "measurement_key", "value"])
    d = d[d.measurement_key.str.contains(r"len\d_speed\d_cnt32") & (d.value >= 0) & (d.value < 3000)]
    casti.append(d.groupby(["timestamp", "object_name"]).value.sum().reset_index())
H = pd.concat(casti).drop_duplicates(["timestamp", "object_name"])
H["t"] = (pd.to_datetime(H.timestamp, utc=True) - pd.Timedelta(hours=1)).dt.tz_convert("Europe/Prague").dt.tz_localize(None)   # okno je označené koncem
H["den"] = H.t.dt.normalize(); H["hod"] = H.t.dt.hour; H["dow"] = H.t.dt.dayofweek
print(f"dnů s daty: {H.den.nunique()} ({H.den.min().date()} až {H.den.max().date()}), čidel: {H.object_name.nunique()}")

E = pd.read_csv(os.path.join(RAW, "akce", "akce_2026.csv")); E["den"] = pd.to_datetime(E.datum); E["h0"] = E.cas.str[:2].astype(int)
E = E[E.den.isin(H.den.unique())]
den_akce = set(E.den[E.typ != "dušičky"]) | set(SVATKY)
print("akce ve stažených dnech:", E.groupby("typ").den.nunique().to_dict(), "| dnů bez akce a svátku:", H.den[~H.den.isin(den_akce)].nunique())

ref = H[~H.den.isin(den_akce)].groupby(["object_name", "dow", "hod"]).value.agg(["median", "size"]).reset_index()
ref = ref[ref["size"] >= 2].rename(columns={"median": "ref"})
H = H.merge(ref[["object_name", "dow", "hod", "ref"]], on=["object_name", "dow", "hod"], how="left")
BLIZKO = {"stadiony": ["U Letadla.IN", "U Letadla.OUT"], "výstaviště": ["Parkoviště.Flora.IN", "Parkoviště.Flora.1OUT"]}
DALEKO = [o for o in H.object_name.unique() if any(k in o for k in ("Trnkova", "Zikova", "Fischerova", "Peškova", "Voskovcova"))]
vysl = []


def tabulka(typ, objekty, nazev, offs):
    ev = E[E.typ == typ]
    if ev.empty:
        return
    print(f"\n{nazev} – {ev.den.nunique()} akcí ({', '.join(str(d.date())[5:] for d in sorted(ev.den.unique()))})")
    print(f"{'čidlo':<26}{'hodina vůči začátku':<22}" + "".join(f"{o:>+8d}" for o in offs))
    for o in objekty:
        g = H[(H.object_name == o)].merge(ev[["den", "h0"]], on="den"); g["off"] = g.hod - g.h0
        if g.empty:
            continue
        a = [g.value[g.off == k].median() for k in offs]; r = [g.ref[g.off == k].median() for k in offs]
        print(f"{o:<26}{'aut/h v den akce':<22}" + "".join(f"{x:>8.0f}" if x == x else f"{'–':>8}" for x in a))
        print(f"{'':<26}{'aut/h běžně':<22}" + "".join(f"{x:>8.0f}" if x == x else f"{'–':>8}" for x in r))
        print(f"{'':<26}{'násobek':<22}" + "".join(f"{x / y:>7.1f}×" if x == x and y == y and y > 0 else f"{'–':>8}" for x, y in zip(a, r)))
        # test předpovědi: každá akce bez sebe
        g = g[g.off.isin(offs) & g.ref.notna() & (g.ref > 0)]
        for den in g.den.unique():
            ost = g[g.den != den]; prof = (ost.value / ost.ref).groupby(ost.off).median()
            for x in g[g.den == den].itertuples():
                vysl.append(dict(typ=typ, cidlo=o, den=den, off=x.off, skut=x.value, bezne=x.ref, s_akci=x.ref * prof.get(x.off, 1.0)))
    d = H[H.object_name.isin(DALEKO)].merge(ev[["den", "h0"]], on="den"); d["off"] = d.hod - d.h0
    s = d.groupby(["den", "off"])[["value", "ref"]].sum(min_count=1)
    print(f"{'kontrola: 5 ulic daleko':<26}{'násobek':<22}" + "".join(f"{(s.value / s.ref).xs(k, level='off').median():>7.1f}×" if k in s.index.get_level_values('off') else f"{'–':>8}" for k in offs))


tabulka("hokej", BLIZKO["stadiony"], "HOKEJ, zimní stadion (sčítač U Letadla, 330 m)", range(-3, 5))
tabulka("fotbal", BLIZKO["stadiony"], "FOTBAL, Andrův stadion (sčítač U Letadla, 330 m)", range(-3, 5))
tabulka("výstava", BLIZKO["výstaviště"], "VÝSTAVA na Floře (sčítač Parkoviště.Flora), začátek 9:00", range(-1, 10))

V = pd.DataFrame(vysl)
if len(V):
    V = V[V.skut >= 5]
    V["e_bezne"] = np.abs(V.bezne / V.skut - 1) * 100; V["e_akce"] = np.abs(V.s_akci / V.skut - 1) * 100
    print("\nTEST PŘEDPOVĚDI v hodinách kolem akce (každá akce předpovězena z ostatních akcí stejného druhu)")
    print(f"{'druh a čidla':<34}{'hodin':>7}{'typický den: medián':>22}{'nad 25 %':>10}{'s kalendářem akcí: medián':>28}{'nad 25 %':>10}")
    for (typ, misto), g in V.assign(misto=V.cidlo.map(lambda c: "stadiony" if "Letadla" in c else "výstaviště")).groupby(["typ", "misto"]):
        print(f"{typ + ' / ' + misto:<34}{len(g):>7}{g.e_bezne.median():>20.0f} %{100 * (g.e_bezne > 25).mean():>8.0f} %{g.e_akce.median():>26.0f} %{100 * (g.e_akce > 25).mean():>8.0f} %")
    print(f"{'celkem':<34}{len(V):>7}{V.e_bezne.median():>20.0f} %{100 * (V.e_bezne > 25).mean():>8.0f} %{V.e_akce.median():>26.0f} %{100 * (V.e_akce > 25).mean():>8.0f} %")
    sp = V[V.typ.isin(["hokej", "fotbal"]) & ((V.cidlo.str.endswith(".IN") & V.off.isin([-2, -1])) | (V.cidlo.str.endswith(".OUT") & (V.off == 2)))]
    print(f"\nJEN ŠPIČKY U STADIONŮ (příjezd 2 hodiny před začátkem, odjezd 2 hodiny po začátku; {len(sp)} hodin, {sp.den.nunique()} zápasů):")
    print(f"  typický den:        medián chyby {sp.e_bezne.median():.0f} %, chyba nad 25 % v {100 * (sp.e_bezne > 25).mean():.0f} % hodin, nad 50 % v {100 * (sp.e_bezne > 50).mean():.0f} % hodin")
    print(f"  s kalendářem akcí:  medián chyby {sp.e_akce.median():.0f} %, chyba nad 25 % v {100 * (sp.e_akce > 25).mean():.0f} % hodin, nad 50 % v {100 * (sp.e_akce > 50).mean():.0f} % hodin")
    print(f"  ve špičce přijede a odjede mediánem {sp.skut.median():.0f} aut/h, běžně {sp.bezne.median():.0f}; předpověď s kalendářem {sp.s_akci.median():.0f}")
    V.to_csv(os.path.join(ROOT, "analyzy", "akce_scitace.csv"), index=False)
