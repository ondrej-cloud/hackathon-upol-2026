# Data o dopravě v Olomouci (stav 20. 11. 2026 večer)

Co se dá použít pro model provozu po ulicích a hodinách. Nahoře jsou zdroje, které provoz **měří**, níž zdroje, které ho pomáhají **vysvětlit**.

## A. Měřená doprava

### 1. Detektory na semaforech: největší nález
- **Portál otevřených dat města:** https://data-ol.invipo.partners/ (platforma Invipo, licence ODbL, **bez registrace**).
- **52 řadičů světelné signalizace, z toho 49 aktivních.** V konfiguraci je **1 482 detektorů**, část z nich jsou tlačítka chodců.
- Data: **vozidla za hodinu po 10 minutách** pro každý detektor, včetně příznaku validity. Fungují i v noci; ověřeno 18. 11. 2026 23:10 na křižovatce 105 Kosmonautů × Wittgensteinova u Envelopy.
- **Historie od dubna 2026.** 18. 4. data jsou, 18. 3. už ne.
- Seznam řadičů s polohou, detektory a signálními plány (uloženo v `data/raw/invipo/radice.json`):
  `POST https://data-ol.invipo.partners/api/datasets/v2/traffic-control/items` s tělem `{"expand":true,"limit":100,"page":1,"includeMeta":true}`
- Data detektorů:
  `POST https://data-ol.invipo.partners/api/datasets/v2/traffic-control/reports/aggregated-detector-data` s tělem `{"itemId":"<id řadiče>","from":"2026-11-18T23:00:00.000Z","to":"2026-11-19T00:00:00.000Z"}`
- Souhrny po 10 minutách dne za zvolené dny (pracovní, víkend):
  `.../traffic-control/reports/loads-summary` s parametry `dataFrom`, `dataTo`, `from`/`to` v minutách dne a `timePeriod`.
- Dataset **Nákres křižovatky** ukazuje, který detektor leží na kterém vjezdu. Potřebujeme ho, abychom detektory přiřadili k ulicím.
- Pozor: řadiče hlásí poruchy detektorů (`malfunctions`), proto filtrovat podle `isValid`.

### 2. Sčítače EnCLOD (povinná data)
- 37 čidel na asi 17 místech, data po 15 minutách, 4 délkové a 4 rychlostní třídy, od 31. 8. 2024.
- CITIQ API (bez registrace asi 100 dotazů denně), **nebo** stejné sčítače přes Invipo:
  `POST https://data-ol.invipo.partners/api/datasets/v2/traffic-counters/history-total` (hodinově, celkem i po třídách)
- Hranice tříd zjistit u Vojtěcha Giesla (CITIQ).

### 3. Parkoviště
- CITIQ `area-occupancy-olomouc`: 9 parkovišť, hodinová obsazenost, noční průzkum, 06/2024–10/2025. Vyžaduje registraci.
- Invipo `city-dashboard/parking/list`: parkovací domy AS Parking, Hotel Flora, Namiro, RCO, BEA a parkoviště Svatý Kopeček, živá obsazenost a typický průběh dne.
- FNOL: závory 11/2023–6/2024 (`data/raw/fnol/`).

### 4. Dopravní události (NDIC)
- Uzavírky, práce na silnici, nehody v Olomouci a okolí, s polohou a dobou platnosti:
  `POST https://data-ol.invipo.partners/api/datasets/v2/traffic-events/incidents`
- K čemu: vyřadit dny s uzavírkou z tréninku, případně se z nich učit přelévání dopravy.

### 5. Celostátní sčítání dopravy (ŘSD)
- 2016: 40 úseků v Olomouci, jen špičková hodina (plán VO, Tab. 15).
- 2020: existuje, odkaz ke stažení GIS jsem nedohledal (zeptat se ŘSD nebo mentorů).
- 2025: sčítal IPSOS na 8 850 úsecích v ČR, výsledky zatím nezveřejněné.

### 6. Ostatní měření
- Telraam: 3 senzory, počítají chodce, kola i auta, mají API.
- ŘSD detektory na dálnicích (D35, D46) přes NDIC (DATEX II): pravděpodobně s registrací, neověřeno.

## B. Vstupy, které provoz vysvětlují

| Zdroj | Co dá modelu | Kde |
|---|---|---|
| OpenStreetMap | třída silnice, pruhy, rychlost, POI (bary, obchody) | Geofabrik / Overpass |
| RÚIAN (ČÚZK) | budovy, adresy, počet bytů | zdarma |
| Mikrozóny UP | lidé ve dne a v noci (PopGrid), firmy, školy | `data/raw/mikrozony/` |
| Vodafone | lidé po hodinách v 26 katastrech Olomouce, přesuny mezi obcemi (3 okna) | `data/raw/vodafone/rozbaleno/` (rozbalit přes `bsdtar --passphrase`) |
| kamdojizdime.cz | přítomnost po hodinách v obcích, všichni operátoři, 2021–23 | `tools/stahni_kamdojizdime.py` |
| GTFS DPMO / IDSOK | autobusy podle ulic a hodin (dlouhá vozidla na sčítačích) | jízdní řády |
| PUMMO, městský dopravní model DMOL1/DMOL2 | modelované intenzity na celé síti, kapitola „Intenzity dopravy“ | kam.olomouc.eu/s/pummo (analytická fáze 2026, PDF) |
| Open Transport Map | modelované hodinové intenzity po úsecích (EU) | dostupnost pro Olomouc neověřena |
| Nehody Policie ČR | GPS, čas; hodí se jako náhrada expozice | `data/raw/nehody/` |
| Akce (Flora, stadiony) | špičky mimo běžný rytmus | kalendáře |
| Počasí | meteostanice EnCLOD, Invipo OpenWeatherMap | API |

## C. Pro lampy navíc
- Polohy lamp a rozvaděčů: pasport VO od města (zeptat se Tomáše Buriana), nebo OSM `highway=street_lamp`.
- Příloha č. 2 plánu VO: databáze komunikací a tříd osvětlení.
