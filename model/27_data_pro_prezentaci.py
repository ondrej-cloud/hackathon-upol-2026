"""Datový balíček pro vizuály v prezentaci: hodinové křivky ulic se senzorem a jejich rozpis stmívání,
průjezdy u stadionu ve večer zápasu a body testu modelu. Stejná pravidla jako model/26_lampy_uspora.py.

Výstup: prezentace/data/ulice.json, stadion.json, test_modelu.json
Použití: uv run --with pandas python -I 27_data_pro_prezentaci.py <koren>
"""
import sys, os, json, warnings
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
R = sys.argv[1]; OUT = os.path.join(R, "prezentace", "data"); os.makedirs(OUT, exist_ok=True)
KAP, REZERVA = 900.0, 1.2
Dn = pd.read_csv(os.path.join(R, "data/zpracovano/profily_dny.csv"), parse_dates=["den"])
Dn = Dn[(Dn.n_hod >= 22) & (Dn.den >= pd.to_datetime(Dn.datum_instalace.str[:10])) & (Dn.den >= "2026-09-07")]
H = pd.read_csv(os.path.join(R, "data/zpracovano/profily_hodiny.csv"), parse_dates=["den"]).merge(Dn[["uuid", "den", "profil_id"]], on=["uuid", "den"])
ns = Dn.groupby("profil_id").uuid.nunique(); k = Dn.groupby(["profil_id", "den"]).uuid.nunique().reset_index(name="k"); k = k[k.k == k.profil_id.map(ns)]
H = H.merge(k[["profil_id", "den"]], on=["profil_id", "den"])
S = H.groupby(["profil_id", "den", "hod"])["sum"].sum().unstack("hod").reindex(columns=range(24)).fillna(0)
SV = pd.to_datetime(["2026-09-28", "2026-10-28", "2026-10-29", "2026-10-30", "2026-11-16", "2026-11-17"]); dny = S.index.get_level_values("den")
T = S[(dny.dayofweek < 4) & ~dny.isin(SV)].groupby(level=0).median()
Vk = S[(dny.dayofweek >= 5)].groupby(level=0).median()                       # sobota a neděle (pro snímek „právě teď“, prezentuje se v neděli)
M = pd.read_csv(os.path.join(R, "analyzy/v7_mista.csv"))
MS = M[M.skupina_test.isin(["kalibrovaný", "nový"]) & M.profil_id.notna()].set_index("profil_id")
I = pd.read_json(os.path.join(R, "data/raw/profily_hackathon/traffic_data_olomouc_hackathon/metadata_jednotlivych_senzoru.json")).groupby("profil_id")[["lat", "lon"]].mean()
stupen = lambda q, kap: np.where(q / kap > 0.45, 2, np.where(q / kap > 0.15, 1, 0))
UROVEN = {0: 100, 1: 75, 2: 50}
PLAN1 = [100 if 5 <= h < 22 else 75 if h in (22, 23, 4) else 50 for h in range(24)]
PLAN2 = [100 if 5 <= h < 23 else 75 for h in range(24)]
ulice = []
for pid in T.index:
    if pid not in MS.index:
        continue
    q = T.loc[pid].values; kap = KAP * max(2, MS.pruhu_auta.get(pid, 2) if MS.pruhu_auta.get(pid, 2) == MS.pruhu_auta.get(pid, 2) else 2)
    navrh = int(stupen(q.max(), kap)); st = stupen(q * REZERVA, kap); data = [UROVEN[int(max(0, min(2, navrh - x)))] for x in st]
    plan = PLAN1 if navrh == 2 else PLAN2 if navrh == 1 else [100] * 24
    ulice.append(dict(profil_id=int(pid), nazev=str(MS.nazev[pid]), ulice=str(MS.ulice[pid]) if isinstance(MS.ulice[pid], str) else "", lat=round(float(I.lat[pid]), 6), lon=round(float(I.lon[pid]), 6),
                      aut_za_den=int(q.sum()), aut_za_hodinu=[int(round(x)) for x in q], aut_za_hodinu_vikend=([int(round(x)) for x in Vk.loc[pid].values] if pid in Vk.index else None), intenzita=["nízká", "střední", "vysoká"][navrh],
                      hranice_vysoka=int(0.45 * kap), hranice_nizka=int(0.15 * kap),
                      vykon_plan=plan, vykon_podle_provozu=data, senzor=str(MS.skupina_test[pid]), pruhu=int(kap / KAP)))
ulice.sort(key=lambda u: -u["aut_za_den"])
json.dump(dict(popis="Typický pracovní den (Po–Čt, podzim 2026) na ulicích se senzorem. aut_za_hodinu[h] = auta v hodině h:00–h+1:00, oba směry. "
                     "vykon_plan = rozpis z plánu města v % (podle intenzity ve špičce), vykon_podle_provozu = co dovolí pravidlo normy s rezervou 20 %. "
                     "hranice_* = aut za hodinu, nad kterými je intenzita vysoká / pod kterými nízká (kapacita 900 aut/h na pruh je náš předpoklad).",
               ulice=ulice), open(os.path.join(OUT, "ulice.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("ulice.json:", len(ulice), "ulic; první:", ulice[0]["nazev"], ulice[0]["aut_za_den"])

A = pd.read_csv(os.path.join(R, "analyzy/akce_scitace.csv"))
st = {}
for typ in ("hokej", "fotbal"):
    g = A[(A.typ == typ) & A.cidlo.str.contains("Letadla")]
    st[typ] = dict(zapasu=int(g.den.nunique()), hodina_vuci_zacatku=sorted(int(x) for x in g.off.unique()),
                   **{("vjezd" if c.endswith(".IN") else "vyjezd") + "_" + n: [int(round(gg[col][gg.off == o].median())) if (gg.off == o).any() else None for o in sorted(g.off.unique())]
                      for c, gg in g.groupby("cidlo") for n, col in (("v_den_zapasu", "skut"), ("bezne", "bezne"))})
json.dump(dict(popis="Senzor „U Letadla“: vjezd na parkoviště 330 m od zimního a Androva stadionu. Aut za hodinu (medián přes zápasy) podle hodiny vůči začátku zápasu, v den zápasu a běžně.",
               **st), open(os.path.join(OUT, "stadion.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("stadion.json:", {k_: v["zapasu"] for k_, v in st.items()})

Tm = M[M.skupina_test.isin(["křižovatka", "kalibrovaný", "nový"])].copy()
Tm["druh"] = np.select([Tm.skupina_test == "křižovatka", (Tm.trida >= 4) | (Tm.typ_kom == "SECONDARY_ROAD"), Tm.trida == 3], ["křižovatka", "hlavní silnice", "sběrná ulice"], "místní ulice")
body = [dict(nazev=str(r.nazev)[:40], druh=r.druh, senzor=r.skupina_test, zmereno=int(r.y), odhad_bez_novych_senzoru=int(r.odhad_A) if r.odhad_A == r.odhad_A else None,
             odhad=int(r.odhad_B) if r.odhad_B == r.odhad_B else None) for r in Tm.itertuples()]
json.dump(dict(popis="Test modelu: každé místo odhadnuto modelem, který ho neviděl (ani nic do 300 m). zmereno a odhad = aut za pracovní den. "
                     "odhad_bez_novych_senzoru = včerejší model, který nové senzory vůbec neznal.", body=body),
          open(os.path.join(OUT, "test_modelu.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("test_modelu.json:", len(body), "míst")

# ---------------------------------------------------------------- totéž jako jeden soubor pro prezentaci (funguje i při otevření z disku)
FAKTA = dict(
    plan=dict(rok=2021, modernizace_mil_kc=374.6, modernizace_roky="2022–2031", modernizovanych_mist=5600, svitidel=13362, rozvadecu=247, rozvadecu_s_regulaci=43,
              prikon_kw=1661, hodin_sviceni_rocne=4166, scitani_rok=2016, scitani_useku=40, prechodu=585,
              zdroj="Plán rozvoje veřejného osvětlení města Olomouce, 11/2021"),
    senzory=dict(profilu=89, senzoru=167, novych_profilu=67, krizovatek=37, planovanych_profilu=103, interval_min=15, zdroj="senzorická síť města Olomouce (CITIQ), otevřená data města (detektory u semaforů)"),
    model=dict(mist_v_testu=121, ulic=84, krizovatek=37,
               chyba_bez_senzoru=dict(hlavni=16, sberne=34, mistni=38, krizovatky=25), mist_hlavni=22,
               mistni=dict(chyba=38, mist=37, chyba_vsechny=49, mist_vsechny=45, nejistych=8, popis="38 % na 37 vedlejších ulicích s měřením obou směrů; 49 % včetně 8 nových profilů s jediným senzorem"),
               chyba_se_senzorem_den=dict(hlavni=3, sberne=5, mistni=6), chyba_se_senzorem_hodina=dict(krizovatky=5, sberne=9, mistni=14),
               nevidenych_ulic=56, chyba_na_nevidenych=41, trefa_pod_nad_3000=[74, 84],
               kontrola_rsd=dict(useku=40, chyba=29, popis="nezávislá kontrola proti celostátnímu sčítání ŘSD 2025 na hlavní síti bez senzoru poblíž"),
               senzor_vs_rsd=1.10, zdroj="vlastní test: každé místo odhadnuto modelem, který ho neviděl, ani nic do 300 m"),
    uspora=dict(vysoka=dict(plan=24, provoz=[38, 42]), stredni=dict(plan=13, provoz=21), prinos_mil_kc_rocne=[0.3, 0.6], cena_kc_kwh=2.9, rocne_mil_kc_overeno=2.5, rocne_zdroj="ověřeno týmem konzultací na hackathonu 21. 11. 2026 (doplnit s kým a co se počítá)", tlumit_od=dict(plan=22, provoz=19),
                zdroj="vlastní výpočet na 80 ulicích se senzorem; spotřeba po výměně za LED podle plánu města"),
    akce=dict(hokej_vjezd=[113, 22], hokej_vyjezd=[127, 28], nasobek=5, zapasu=16, chyba_ve_spicce=[75, 25], zdroj="senzor U Letadla, 11 hokejových a 5 fotbalových zápasů, podzim 2026"),
    vykyvy=dict(odlehlych_hodin_pct=5.2, po_kalendari_pct=2.8, ubytek_pct=46, priciny=dict(svatky=41, prazdniny=17, prodlouzene_vikendy=12, uzavirky=7, porucha_detektoru=6, akce=1, dest=0, nevysvetleno=16),
                prubezna_oprava=[4.8, 3.4], zdroj="22 křižovatek se semafory, květen–listopad 2026"),
    fakulta=dict(senzor="03551.17.listopadu2", profil_id=550, ulice="17. listopadu", misto="roh 17. listopadu a U Reálky", vzdalenost_m=260, vzdalenost_slovy="čtvrt kilometru", v_provozu_od="2024-08-31", lat=49.594445, lon=17.264594, aut_den=13214, ve_3=30, v_15=1032, v_19=550, ve_22=152),
)
# ---------------------------------------------------------------- podklady pro další vizualizace (zadání prezentace/ZADANI-HONZA.md)
import math, re, datetime as dt, csv
from zoneinfo import ZoneInfo
from pyproj import Transformer
PRG = ZoneInfo("Europe/Prague"); _tk = Transformer.from_crs(4326, 5514, always_xy=True).transform; CX, CY = _tk(17.2509, 49.5938)
def _slunce(d):                                        # východ a západ slunce v Olomouci, minuty UTC
    g = 2 * math.pi / 365 * (d.timetuple().tm_yday - 1)
    eq = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g) - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    de = 0.006918 - 0.399912 * math.cos(g) + 0.070257 * math.sin(g) - 0.006758 * math.cos(2 * g) + 0.000907 * math.sin(2 * g) - 0.002697 * math.cos(3 * g) + 0.00148 * math.sin(3 * g)
    la = math.radians(49.59); ha = math.degrees(math.acos(math.cos(math.radians(90.833)) / (math.cos(la) * math.cos(de)) - math.tan(la) * math.tan(de)))
    return 720 - 4 * (17.25 + ha) - eq, 720 - 4 * (17.25 - ha) - eq
def _mistni(d, minuty_utc):                            # desetinná hodina místního času
    t = (dt.datetime(d.year, d.month, d.day, tzinfo=dt.timezone.utc) + dt.timedelta(minutes=minuty_utc)).astimezone(PRG)
    return t.hour + t.minute / 60 + t.second / 3600
SVATKY_ROK = {dt.date(2026, m, d) for m, d in ((1, 1), (4, 3), (4, 6), (5, 1), (5, 8), (7, 5), (7, 6), (9, 28), (10, 28), (11, 17), (12, 24), (12, 25), (12, 26))}
dny_roku = [dt.date(2026, 1, 1) + dt.timedelta(days=i) for i in range(365)]
typ = [1 if (d.weekday() >= 5 or d in SVATKY_ROK) else 0 for d in dny_roku]
POSUN = 10                                             # lampy se zapínají 10 minut po západu a vypínají 10 minut před východem (seřízeno na 4 166 h z plánu města)
zap = [round(_mistni(d, _slunce(d)[1] + POSUN), 3) for d in dny_roku]
vyp = [round(_mistni(d + dt.timedelta(days=1), _slunce(d + dt.timedelta(days=1))[0] - POSUN), 3) for d in dny_roku]      # ráno po té noci
u550 = next(u for u in ulice if u["profil_id"] == 550); prof = [u550["aut_za_hodinu"], u550["aut_za_hodinu_vikend"]]; kap550 = KAP * u550["pruhu"]
tr550 = int(stupen(max(prof[0]), kap550))
def _uroven_plan(h):
    return PLAN1[h] if tr550 == 2 else PLAN2[h] if tr550 == 1 else 100
soucty = {"plan": {100: 0.0, 75: 0.0, 50: 0.0}, "provoz": {100: 0.0, 75: 0.0, 50: 0.0}}; sviti_h = 0.0
for i, d in enumerate(dny_roku):
    t = zap[i]; konec = vyp[i] + 24
    while t < konec - 1e-9:
        krok = min(1 / 12, konec - t); h = int(t % 24); ty = typ[i] if t < 24 else typ[(i + 1) % 365]
        soucty["plan"][_uroven_plan(h)] += krok
        soucty["provoz"][UROVEN[int(max(0, min(2, tr550 - int(stupen(prof[ty][h] * REZERVA, kap550)))))]] += krok
        sviti_h += krok; t += krok
souhrn = dict(hodin_sviceni=round(sviti_h), **{k: dict(hodin_100=round(v[100]), hodin_75=round(v[75]), hodin_50=round(v[50]), uspora_pct=round(100 * (0.25 * v[75] + 0.5 * v[50]) / sviti_h, 1)) for k, v in soucty.items()})
rok = dict(popis="Rok 2026 na 17. listopadu (profil 550). Noc i začíná večer dne i (zap[i], desetinná hodina místního času) a končí ráno dne i+1 (vyp[i]). "
                 "typ[i]: 0 pracovní den, 1 víkend nebo svátek; po půlnoci platí typ dne i+1. Hodinové počty aut: DATA.ulice (profil 550), aut_za_hodinu pro typ 0 a aut_za_hodinu_vikend pro typ 1. "
                 "Třída ulice je vysoká (určuje ji špička pracovního dne), proto volat Pravidla.rozpisProvoz(hod, pruhu, 2) a Pravidla.rozpisPlan(hod, pruhu, 2). souhrn = kontrolní součty z Pythonu.",
           prvni_den="2026-01-01", typ=typ, zap=zap, vyp=vyp, trida=tr550, souhrn=souhrn)
print("rok:", souhrn)
# nehody na jedno auto na křižovatkách se semafory (model/08_nehody_na_auto.py)
nehody = [dict(nazev=re.sub(r"^\d+\s+", "", r["nazev"]).replace(", Olomouc", "").replace(", Olom", ""), x=round(float(r["x"]) - CX), y=round(float(r["y"]) - CY), mil_aut_rocne=round(float(r["mil_aut_rok"]), 2),
               nehod_2023_25=int(float(r["n3"])), zranenych=int(float(r["zraneni3"])), na_milion_aut=round(float(r["na_mil"]), 2), interval_90=r["int90"], nehod_2026=int(float(r["n2026"])))
          for r in csv.DictReader(open(os.path.join(R, "analyzy", "nehody_na_auto.csv"), encoding="utf8"))]
nehody.sort(key=lambda r: -r["na_milion_aut"])
nehody_souhrn = dict(popis="Jízdní nehody (Policie ČR 2023–2025) do 100 m od 37 křižovatek se semafory, vztažené k počtu aut, která do křižovatky vjedou (detektory u semaforů). "
                           "x, y v metrech od Horního náměstí (jako v data/mapa.js). interval_90 = 90% interval spolehlivosti rizika. nehod_2026 = nehody z dopravních informací NDIC 25. 5.–20. 11. 2026 (nezávislé ověření pořadí).",
                     krizovatky=nehody, nehod_celkem=395, zranenych_celkem=159, prumer_na_milion=0.37, rozsah=[0.0, 2.10], shoda_poradi_2026=0.38,
                     podle_hodiny=[dict(hodiny="0–5", nehod=17, na_milion_aut=0.52), dict(hodiny="5–9", nehod=57, na_milion_aut=0.26), dict(hodiny="9–14", nehod=106, na_milion_aut=0.31),
                                   dict(hodiny="14–18", nehod=104, na_milion_aut=0.34), dict(hodiny="18–22", nehod=74, na_milion_aut=0.49), dict(hodiny="22–24", nehod=9, na_milion_aut=0.37)])
# kalendář: kolik hodin dne se „typický den“ splete o víc než 25 % (22 křižovatek), bez kalendáře a s ním
AH = pd.read_csv(os.path.join(R, "data", "zpracovano", "akce_hodiny.csv"), usecols=["den", "svatek", "letni", "ape_V0", "ape_V6"], parse_dates=["den"])
AK = pd.read_csv(os.path.join(R, "data", "raw", "akce", "akce_2026.csv")); AK["den"] = pd.to_datetime(AK.datum)
kd = AH.groupby("den").agg(n=("ape_V0", "size"), bez=("ape_V0", lambda v: float((v > 25).mean())), s=("ape_V6", lambda v: float((v > 25).mean())), svatek=("svatek", "max"), prazdniny=("letni", "max")).reset_index()
kd = kd[kd.n >= 100]
kalendar = dict(popis="Den po dni (2. 5.–20. 11. 2026, 22 křižovatek, hodiny 6–22): podíl hodin, kdy se předpověď splete o víc než 25 %. bez = „typický den z posledních 4 týdnů“, "
                      "s = totéž se svátkem jako nedělí, naučeným kalendářem, akcemi, počasím a uzavírkami. akce = co se ten den ve městě konalo.",
                dny=[dict(den=str(r.den.date()), bez=round(r.bez, 3), s=round(r.s, 3), svatek=int(r.svatek), prazdniny=int(r.prazdniny), akce=sorted(set(AK.nazev[AK.den == r.den].str.replace(r"\s*\(.*\)$", "", regex=True)))) for r in kd.itertuples()],
                souhrn=dict(odlehlych_bez_pct=5.2, odlehlych_s_pct=2.8))
print("kalendář: dnů", len(kalendar["dny"]), "| nejhorší:", [(d["den"], d["bez"]) for d in sorted(kalendar["dny"], key=lambda d: -d["bez"])[:4]], "| nehody: křižovatek", len(nehody), nehody[0]["nazev"], nehody[0]["na_milion_aut"])
js = dict(popis="Vygenerováno skriptem model/27_data_pro_prezentaci.py, neupravovat ručně. ulice = typický pracovní den (Po–Čt, podzim 2026) na 80 ulicích se senzorem; "
                "aut_za_hodinu[h] = auta v hodině h:00 až h+1:00 v obou směrech; vykon_plan a vykon_podle_provozu = výkon lampy v % po hodinách. "
                "stadion = aut za hodinu u parkoviště stadionů podle hodiny vůči začátku zápasu. test = změřeno a odhad (aut za pracovní den) pro 121 míst. fakta = čísla do textu se zdrojem.",
          ulice=ulice, stadion=st, test=body, fakta=FAKTA, rok=rok, nehody=nehody_souhrn, kalendar=kalendar)
cil = os.path.join(R, "prezentace", "deck", "js", "00-data.js")
open(cil, "w", encoding="utf8").write("/* vygenerováno skriptem model/27_data_pro_prezentaci.py, neupravovat ručně */\nwindow.DATA = " + json.dumps(js, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("00-data.js:", round(os.path.getsize(cil) / 1e3), "kB")
