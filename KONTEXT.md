# Světlo na míru · kontext projektu

Stav k sobotě 21. 11. 2026, 13:10. Tenhle soubor shrnuje všechno, co se od čtvrtka řešilo: co je rozhodnuté, co vyšlo, co nevyšlo a kde to najít. Podrobný deník je v `NAPADY.md`, zadání soutěže v `README.md`, přehled dat v `DATA-DOPRAVA.md`.

## 1. Soutěž v kostce

- Hackathon Olomouckého kraje 2026 „Když data promluví“, 20.–22. 11. 2026, Envelopa Hub. Odevzdání v neděli ve 12:00.
- Povinná jsou data ze senzorické sítě města (dopravní senzory) a aspoň jedna datová sada organizátorů.
- Hodnotí se pět kritérií po 0–10 bodech (slajd organizátorů z 21. 11.): **inovativnost, zpracování, využitelnost, prezentace, využití AI**. „Udržitelnost“ letos kritériem není, to bylo loni.
- Kritérium „využití AI“ hodnotí smysluplnou integraci, vhodnost modelů a transparentnost. Použití AI se musí v prezentaci popsat.
- Mentoři, kterých se týkají otevřené otázky: Vojtěch Giesl (CITIQ, senzory), Tomáš Burian (město, otevřená data a GIS), Jaroslav Burian (katedra geoinformatiky UP, mikrozóny).

## 2. Co je rozhodnuté

- **Projekt: Světlo na míru.** Každá ulice dostane rozpis stmívání veřejného osvětlení podle toho, kolik aut v ní opravdu jezdí. Tam, kde senzor není, provoz odhadne model.
- Zvažovaný název „Lampář“ zůstává v záloze. Slovu „zhasnout“ se vyhnout, jde o tlumení podle normy.
- Tým si bere na starost prezentaci a popis využití AI.

## 3. Hlavní čísla

### Přesnost modelu provozu (typická chyba = medián)

| Kde | Se senzorem, den | Se senzorem, hodina | Bez senzoru, den | Bez senzoru, hodina |
|---|---|---|---|---|
| Hlavní silnice a silnice II. a III. třídy | 3 % | 7 % (jen 2 místa) | **16 %** | 16 % |
| Křižovatky se semafory | 3 % | 5 % | 25 % | – |
| Sběrné ulice | 5 % | 9 % | 34 % | 34 % |
| Místní ulice | 6 % | 14 % | 49 % | 47 % |
| Všechny ulice se senzorem | 5,5 % | 13 % | 35 % | 34 % |

- „Se senzorem“ = předpověď na další dny tam, kde se měří (typický den z posledních 4 týdnů, svátek jako neděle).
- „Bez senzoru“ = odhad pro ulici, kde se neměří; každé místo se testuje tak, že ho model nevidí, ani nic do 300 m.
- Místní ulice bez devíti podezřelých profilů s jediným senzorem: 38 %.
- Jestli má ulice pod, nebo nad 3 000 aut denně, trefí model u 74 z 84 ulic.
- Včerejší model na ulicích, které nikdy neviděl (56 nových senzorů): 41 %. Dřívější údaj „30 % na malých ulicích“ byl optimistický (stál na 20 místech).
- Průběžná oprava po hodině (křižovatky, září–listopad): chyba 4,8 % → 3,8 % podle stavu před hodinou, 3,4 % spolu s ostatními křižovatkami; hodin s chybou nad 25 % z 2,5 % na 1,0 %.

Výpisy: `analyzy/v7.txt`, `analyzy/hodiny_ulice.txt`, `analyzy/prubezna_oprava.txt`.

### Odlehlé hodiny a akce

- Na 22 křižovatkách (květen–listopad) má 5,2 % denních hodin chybu nad 25 %. Příčiny: svátky 41 %, první týdny prázdnin a září 17 %, prodloužené víkendy 12 %, uzavírky 7 %, porucha detektoru 6 %, akce 1 %, déšť 0 %, nevysvětleno 16 %.
- Pravidlo „svátek = neděle“ a naučený kalendář sníží počet odlehlých hodin o 46 %.
- Zápas nebo výstava zvedne provoz na hlavní křižovatce 0,7–1,5 km daleko jen o 3–6 %.
- Přímo u stadionů (senzor „U Letadla“, vjezd na parkoviště 330 m od obou stadionů, 16 zápasů): hodinu před hokejem 113 aut místo 22 (5×), dvě hodiny po začátku 127 místo 28 (4,6×). S kalendářem zápasů klesne chyba ve špičce ze 75 % na 25 %.

Výpisy: `analyzy/akce.txt`, `analyzy/akce_scitace.txt`. Kalendář akcí: `data/raw/akce/akce_2026.csv`.

### Osvětlení v Olomouci (z Plánu rozvoje VO, 11/2021, `podklady/osvetleni/`)

- 13 362 svítidel, 12 333 světelných míst, 247 rozvaděčů, příkon 1 661 kW, svítí se 4 166 h ročně.
- Spotřeba 7,7 GWh ročně podle faktur (6,9 GWh podle pasportu), elektřina 16,4 mil. Kč ročně (2018–2020).
- Třídy osvětlení: M (pro řidiče, hlavní tahy), C (křižovatky a nepřehledná místa), P (hlavně chodci a cyklisté, místní ulice). 585 přechodů, 256 přisvětlených.
- Stmívání podle provozu (část A.2.2): při vysoké intenzitě lze v noci snížit o dvě třídy, při střední o jednu, při nízké nelze.
  - Regulace 1: 100 % do 22:00, 75 % 22–0, 50 % 0–4, 75 % 4–5, pak 100 %.
  - Regulace 2: 100 % do 23:00, 75 % 23–5, pak 100 %.
- Intenzity bere plán ze sčítání ŘSD (špičková hodina, hlavní tahy). Zařazení ulic je v příloze č. 2, kterou nemáme.
- Regulaci mělo v roce 2021 jen 43 z 247 rozvaděčů (29 s dálkovým řízením z dispečinku Technických služeb).
- Modernizace: 374,6 mil. Kč bez DPH (453 mil. s DPH) v letech 2022–2031, asi 5 600 světelných míst, příkon ze 783 kW na 295 kW (−62 %).
- Nová svítidla musí mít stmívatelný zdroj, konektor pro komunikační modul a samostatné stmívání podle rozpisu, když modul chybí. Modul stojí 2–4 tis. Kč na lampu, řídicí rozvaděč 150–200 tis. Kč. Řízení v reálném čase tedy není automaticky součástí.

### Kolik se dá ušetřit (opravený výpočet)

Na 80 ulicích se senzorem (pravidlo normy: vysoká intenzita nad 45 % kapacity, nízká pod 15 %, rezerva 20 %):

| Ulice podle provozu ve špičce | Pevný rozpis z plánu | Stmívání podle provozu | Ztlumit lze od |
|---|---|---|---|
| Vysoká intenzita | 24 % energie | 38–42 % | 19:00 |
| Střední intenzita | 13 % | 21 % | 20:00 |
| Nízká intenzita | 0 % | 0 % | nelze |

Přepočet na město po výměně za LED, cena 2,9 Kč/kWh:

| Základ | Pevný rozpis | Podle provozu | Přínos dat |
|---|---|---|---|
| Modernizovaná část (295 kW) | 0,45–0,64 mil. Kč | 0,75–1,06 mil. Kč | **0,3–0,4 mil. Kč ročně** |
| Celé město na LED (626 kW) | 0,6–0,9 mil. Kč | 1,0–1,5 mil. Kč | **0,4–0,6 mil. Kč ročně** |

- Platí jen, když město dovolí tlumit už od 19–20 h. Při tlumení až od 21–22 h je přínos dat kolem 0,1 mil. Kč.
- Miliony jsou ve výměně za LED (asi 6 mil. Kč ročně), tu město dělá samo.
- **Na úspoře v korunách se projekt postavit nedá.** Silnější argumenty: rozpis pro každou ulici zvlášť, podklad z letošních dat místo sčítání z roku 2016, žádné nové železo.
- Akce úsporu nezmění (pod 0,1 %), ale kalendář zápasů je potřeba: stmívání od 19–20 h by u stadionu padlo na odjezd po zápase.

Výpisy: `analyzy/lampy_uspora.txt`, `analyzy/lampy_ulice.csv`.

### Nezávislá kontrola proti sčítání ŘSD 2025 (21. 11. večer)

- V Olomouci je 73 úseků celostátního sčítání dopravy 2025 (všechna vozidla za 24 h). K učení modelu se nepoužily, takže jsou nezávislou kontrolou.
- **Model proti sčítání na hlavní síti bez senzoru poblíž: medián chyby 29 %** (40 úseků s obousměrnou silnicí), model je mediánem o 13 % níž. To je horší než 16 % z testu se senzory (22 míst). Uvádět obojí.
- Městské senzory na stejných úsecích ukazují mediánem 1,10× sčítání. Sedí to: senzory dávají pracovní den, sčítání roční průměr.
- Model se učil na ulicích do 17 tisíc aut denně, průtahy I/35 a I/46 a dálnice proto podhodnocuje (až na třetinu). V mapě pro prezentaci má na těch úsecích přednost sčítání ŘSD.
- **Odhad pro celou síť** (`model/28_sit_mista.py`, `model/29_mapa_data.py` → `analyzy/sit_odhad.csv`, `prezentace/deck/data/mapa.js`): 5 477 úseků. Zdroj hodnoty: městský senzor na téže ulici do 300 m (670 úseků), směs měření a odhadu do 900 m (262), sčítání ŘSD 2025 (1 098), jen model (zbytek, hlavně místní ulice: 227 km z 253 km).
- Shrnutí jednou větou: **sčítání říká kolik (jednou za pět let), senzory říkají kdy (každých 15 minut), model dopočítá ulice, kde není ani jedno.**

## 4. Na co si dát pozor v prezentaci

- **Město už dopravní model má** („Dopravní model 2025“, City Traffic / AFRY, použitý v Plánu udržitelné městské mobility, `podklady/pummo/`). Dává denní intenzity na hlavní síti a výhled do 2030. Neříkat „první model provozu v Olomouci“, říkat „doplněk“: po hodinách, každý den aktuální ze senzorů, s přiznanou chybou. Kde jde srovnat stejný úsek, sedí na senzory: Tomkova +8 %, Erenburgova +10 %.
- **Mapy.cz, Google a Waze měří rychlost, ne počet aut.** Neříkat „živá mapa dopravy“ ani „předpověď kolon“.
- **Neříkat „přesný AI model“.** Říkat „ověřený model, u kterého víme, kde funguje a kde ne“. Na místech se senzorem dělá hlavní práci typický den, ne strojové učení.
- **Neslibovat chytré lampy v celém městě.** Stmívat podle provozu jde jen na hlavních a sběrných ulicích.
- **„Vylepšíme váš plán“ zní jako kritika města.** Lepší: „doplníme plán o data, která v roce 2021 nebyla“.
- Odhad bodů od jednoho porotce: inovativnost 6–7, zpracování 8, využitelnost 6–7 (po opravě úspory spíš 5–6, pokud to nepotvrdí město), prezentace 9, využití AI 9.

## 5. Jak model funguje

Neuronová síť to není, na zhruba 120 změřených míst by se přeučila.

| Úloha | Jak se řeší | Skript |
|---|---|---|
| Místo se senzorem, další dny | typický den z posledních 4 týdnů, svátek jako neděle, naučená oprava podle kalendáře (gradient boosting), případně průběžná oprava po hodině | `model/18_akce.py`, `model/25_prubezna_oprava.py` |
| Místo bez senzoru, aut za den | průměr pěti modelů: lasso, Huberova regrese, náhodný les, extra trees, gradient boosting; asi 50 vstupů | `model/14_v4.py`, `model/15_zahranici.py`, `model/23_v7_test.py` |
| Místo bez senzoru, po hodinách | denní odhad × typický průběh dne na podobných ulicích | `model/24_hodiny_ulice.py` |

Vstupy pro ulici bez senzoru:
- role ulice v síti z OpenStreetMap (třída, pruhy, rychlost, jednosměrka, délka, napojení na hlavní síť, kolik nejkratších cest přes ni vede),
- simulace cest po síti (od budov k práci, obchodům a parkovištím; dojížďka z okolí podle dat Vodafonu),
- okolí (obyvatelé a denní přítomnost z mikrozón, obchody, parkoviště, linky MHD, spádová oblast ulice),
- starší vrstva intenzit z mapového serveru univerzity (452 úseků),
- odhad modelu naučeného jinde: 14 českých měst (sčítání ŘSD 2025, detektory v Plzni), Toronto a 9 britských měst.

Test je předem daný a neladil se podle výsledků: vynechat místo a vše do 300 m, průměr pěti modelů.

## 6. Data

| Zdroj | Co to je | Kde |
|---|---|---|
| Balíček organizátorů `traffic_data_olomouc_hackathon.zip` | 167 senzorů na 90 profilech, 15minutová data, evidence všech 192 profilů | rozbalit do `data/raw/profily_hackathon/` (v repu není, 475 MB) |
| Detektory u semaforů | otevřená data města, 49 řadičů, od dubna 2026 | stáhne `model/01_…` a `model/17_…` |
| Sčítače na portálu CITIQ | hodinová historie, limit asi 100 dotazů denně bez registrace | stáhne `model/02_…` a `model/19_…` |
| OpenStreetMap | síť, budovy, parkoviště, obchody, linky MHD | `data/raw/osm/` (v repu) |
| Mikrozóny | 61 zón, obyvatelé, seznam dopravních profilů | `data/raw/mikrozony/` (v repu) |
| Vodafone | data operátora od organizátorů, pod heslem | v repu není, licencovaná |
| Plán osvětlení, plán mobility | PDF a text | `podklady/` |
| Kalendář akcí, počasí | zápasy, výstavy, festivaly; Open-Meteo | `data/raw/akce/`, `data/raw/pocasi/` (v repu) |

- **Záhada 187 profilů:** v mikrozónách je uvedeno 187 dopravních profilů, senzor ale má jen 90. Zbylých 103 je plánovaných (stav „DRAFT“ nebo „READY_FOR_INSTALLATION“). Odhad provozu pro všech 103 je v `analyzy/profily_planovane_odhad.csv`.
- 22 profilů měří dlouho (2023–2025), 67 je nových od 22. 10. 2026 a nejsou zkalibrované (přesnost asi 80 %).
- V datech chybí čtvrthodiny, kdy neprojelo žádné auto. Každý senzor měří jeden směr.
- Rychlostní třídy senzorů: do 30, 30–50, 50–70, nad 70 km/h.
- Hodinová okna z portálu CITIQ jsou označená koncem hodiny (posun o hodinu).
- Do repa se nedávají velká a licencovaná surová data (`data/raw/` kromě malých složek výše). Odvozené tabulky jsou v `data/zpracovano/` a `analyzy/`.
- **Před zveřejněním repa:** projít `NAPADY.md` a `README.md` (interní poznámky k porotě a strategii) a tabulky odvozené z balíčku organizátorů.

## 7. Co se zkoušelo a nevyšlo

| Nápad nebo pokus | Proč padl |
|---|---|
| Dojedu (kalendář místo asfaltu) | tým ho nepovažuje za silný |
| Poslední spoj, parkování na dvě směny, noční přechody | data to nepodpořila nebo slabý přínos |
| Senzory zažily povodeň | jediná událost |
| Zelená pro záchranku, směrování sanitek | Waze a ArcGIS to řeší; testy na datech FN Olomouc slabé |
| Uzavírky „co kdyby“ | v datech skoro nejsou vidět (medián 2 %) |
| Ramena křižovatek z nákresů | nespolehlivé (28–75 tisíc aut na místních ulicích) |
| Přenos ze zahraničí s budovami a parkovišti | v Torontu zůstalo 45 %, v Olomouci zhoršení na 44 % |
| Cíl 20 % na malých ulicích bez senzoru | nejde ani v Torontu se 3 500 změřenými ulicemi (45 %) |
| Úspora v milionech ze stmívání | po výměně za LED zbývá nejvýš kolem 0,5 mil. Kč ročně |

Vedlejší nálezy, které se dají použít:
- Stačí 4 dny měření a ulice je známá s chybou 7 % na měsíce (`analyzy/kolik_dni_staci.txt`).
- Nehody na jedno auto na 37 křižovatkách, pořadí drží i na letošních nehodách (`analyzy/nehody_na_auto.txt`).
- Noční rychlost na 17. listopadu: podíl aut nad 60 km/h 2–9 % ve dne, 37–41 % ve 23:00, 48–51 % ve 3:00 (z jiného pohledu portálu, kde jsou tři rychlostní třídy).

## 8. Chyby, které jsem cestou udělal a opravil

- Plán osvětlení je z 11/2021, ne z 5/2026 (to je datum zveřejnění).
- „V 5:00 je provoz 4–12 % špičky“: na hlavních silnicích je to kolem 45 %.
- Hodinová data z portálu CITIQ vypadala posunutá, okna jsou označená koncem.
- Kritéria: počítal jsem s loňskou „udržitelností“ místo „využití AI“.
- „30 % na malých ulicích“: na nových ulicích 41 %.
- Úspora 3,4–4,8 mil. Kč: počítáno ze spotřeby před výměnou za LED. Správně 0,3–0,6 mil. Kč.
- ID profilů v mikrozónách jsou 308–575, ne 308–557.

## 9. Otevřené otázky na mentory

Vojtěch Giesl (CITIQ):
1. Které z nových senzorů už jsou zkalibrované a o kolik se po kalibraci čísla mění?
2. Profily s jedním senzorem (Pražská, Čapka Choda, Domovina2) měří oba směry, nebo jeden pruh?
3. Dostaly balíček se senzory všechny týmy?
4. Kolik stojí jeden měřicí profil?

Tomáš Burian (město):
1. Podle čeho se dnes nastavuje stmívání a kdo o něm rozhoduje? Pořád podle plánu z roku 2021 a sčítání z roku 2016?
2. Použilo by město podklad z letošních hodinových dat, až bude stmívání nastavovat nebo plán aktualizovat?
3. Kolik rozvaděčů dnes umí stmívat a kolik lamp je LED? Mají nové lampy komunikační moduly, nebo jedou podle rozpisu v lampě?
4. Kolik město ročně platí za elektřinu na veřejné osvětlení?
5. Dostaneme přílohu č. 2 plánu osvětlení (třídy osvětlení a intenzity po ulicích)?
6. Používá město výstupy dopravního modelu i po hodinách a porovnává je někdo se senzory?

## 10. Prezentace: stav a co zbývá

- Web: https://svetlo-na-miru.vercel.app. Po každém pushi do `main`, který změní `prezentace/deck/`, ji GitHub sám sestaví a nahraje.
- Scénář a časy: `prezentace/KOSTRA.md` (třetí verze, limit 5 minut). Pravidla pro snímky: `prezentace/deck/ZADANI.md`. Úvodní animace (Dan): `prezentace/ZADANI-ANIMACE.md`. 3D modely budov (Dan): `prezentace/deck/modely/`.
- Společný základ: `deck/css/00-tema.css` (barvy), `deck/js/00-svetlo.js` (pravidla stmívání, kreslení světla, lampa), `deck/js/00-data.js` (čísla a hodinové křivky, generuje `model/27_…`), `deck/data/mapa.js` (celá síť, generuje `model/29_…`), `deck/api/ted.js` (živé číslo ze senzoru).
- Snímky 02–10 a záložní 90–93 se staví 21. 11. večer.
- Zbývá: název týmu a jména na titul a závěr; zkouška světel a zvuku v aule; odpovědi od města (část 9); rozhodnout, jak říkat vzdálenost senzoru od auly (260 m, ne 90 m).

## 11. Jak to spouštět

Skripty jsou v `model/` a číslo v názvu je pořadí vzniku. Stažená data se berou jako nedůvěryhodná, proto Python s přepínačem `-I`:

```
uv run -q --with pandas --with scikit-learn --with shapely --with pyproj --with scipy python -I model/23_v7_test.py <cesta k projektu>
```

| Skript | Co dělá | Výstup |
|---|---|---|
| `01`, `02`, `17`, `19` | stahování detektorů a sčítačů | `data/raw/invipo/`, `data/raw/citiq/` |
| `03`–`05` | příprava dat, první modely, kolik dní měření stačí | `analyzy/model_vysledky.txt`, `kolik_dni_staci.txt` |
| `06`–`08` | uzavírky, nehody na jedno auto | `analyzy/uzavirky_vliv.txt`, `nehody_na_auto.txt` |
| `09`–`11` | simulace cest po síti, verze 3 | `analyzy/vsechno.txt` |
| `12`–`16` | přenos z českých měst a ze zahraničí, verze 4 a 5 | `analyzy/prenos.txt`, `v4.txt`, `zahranici.txt`, `zahranici2.txt` |
| `18`, `20` | akce, svátky, počasí | `analyzy/akce.txt`, `akce_scitace.txt` |
| `21`–`23` | balíček se senzory, verze 7, odhad pro plánované profily | `analyzy/profily_mista.txt`, `v7.txt`, `profily_planovane_odhad.csv` |
| `24`, `25` | hodinová chyba, průběžná oprava | `analyzy/hodiny_ulice.txt`, `prubezna_oprava.txt` |
| `26` | úspora ze stmívání | `analyzy/lampy_uspora.txt`, `lampy_ulice.csv` |
| `spolecne.py` | společné funkce (síť, vlastnosti míst, přiřazení cest) | – |

`model/14_v4.py` a `model/15_zahranici.py` berou volitelně jinou tabulku míst a příponu výstupu, tak vznikla verze 7.

## 12. Jak bylo použito AI

- Kód, stahování dat, modely a jejich ověření psal a pouštěl asistent Claude Code podle zadání a otázek týmu. Směr, rozhodnutí a prezentace jsou práce týmu.
- Samotný produkt používá vlastní natrénované modely (průměr pěti modelů a gradient boosting), ne jazykový model přes API.
- Do transparentnosti patří i přiznané hranice: kde model funguje (hlavní síť, místa se senzorem) a kde ne (místní ulice bez senzoru), a seznam chyb opravených cestou (část 8).
- Tým musí umět každý krok vysvětlit sám.
