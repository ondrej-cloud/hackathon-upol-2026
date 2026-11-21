"""Stáhne hodinové profily přítomnosti (kamdojizdime.cz, MV ČR) pro obce kraje.

Použití:  python3 tools/stahni_kamdojizdime.py [kraj] [obdobi...]
  kraj     výchozí "Olomoucký"
  obdobi   1 = podzim 2021, 2 = jaro 2022, 3 = léto 2022, 4 = zima 2022/23 (výchozí všechna)
Výstup:  data/raw/kamdojizdime/obec_<kod>_p<obdobi>.json (graphData.daily = 168 hodin týdne po kategoriích:
         rezidenti, dojizdejici_prace/intenzivne/obcasne, nocujici, navstevnici, tranzitujici)
Šetrně: 1 dotaz za sekundu, už stažené soubory přeskočí.
"""
import json, sys, time, urllib.request, http.cookiejar, pathlib

kraj = sys.argv[1] if len(sys.argv) > 1 else "Olomoucký"
obdobi = [int(x) for x in sys.argv[2:]] or [1, 2, 3, 4]
out = pathlib.Path(__file__).resolve().parent.parent / "data/raw/kamdojizdime"
out.mkdir(parents=True, exist_ok=True)

cj = http.cookiejar.CookieJar()
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
H = {"User-Agent": "Mozilla/5.0", "X-Requested-With": "XMLHttpRequest", "Accept": "application/json"}
base = "https://www.kamdojizdime.cz/portal-geolokacnich-dat"

def get(url):
    return op.open(urllib.request.Request(url, headers=H), timeout=60).read()

op.open(urllib.request.Request(base, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
obce = json.loads(get(base + "?do=loadCityList"))["data"]
(out / "obce.json").write_text(json.dumps({"data": obce}, ensure_ascii=False))
vyber = [o for o in obce if o["region"] == kraj]
print(f"{len(vyber)} obcí v kraji {kraj}, období {obdobi}")
for i, o in enumerate(vyber):
    for p in obdobi:
        f = out / f"obec_{o['value']}_p{p}.json"
        if f.exists():
            continue
        try:
            f.write_bytes(get(f"{base}?do=loadData&city={o['value']}&period={p}"))
        except Exception as e:
            print("chyba", o["name"], p, e)
        time.sleep(1)
    if i % 20 == 0:
        print(i, o["name"])
