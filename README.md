# Světlo na míru

Rozpis tlumení veřejného osvětlení pro každou ulici Olomouce podle toho, kolik aut v ní opravdu jezdí.

Projekt týmu **cdn** (Ondřej Novotný, Daniel Piech, Honza Chrastecký, Gymnázium Olomouc-Hejčín) pro Hackathon Olomouckého kraje 2026 „Když data promluví“.

- **Prezentace:** https://svetlo-na-miru.vercel.app
- **Aplikace** (najděte si svou ulici): https://svetlo-na-miru.vercel.app/appka/

## Výsledek

**3. místo z 16 týmů** (41,2 z 50 bodů), **2. místo mezi středoškolskými týmy** a **cena ICOK (Inovační centrum Olomouckého kraje) za nejlepší business potenciál**.

## O co jde

Olomouc dává 375 milionů korun do nových lamp, které umí tlumit. Kdy mají ubrat, dnes určuje pevný čas: na rušných ulicích svítí naplno do 22:00, i když aut ubývá už od pěti odpoledne. Město přitom má senzory, které auta počítají. My ty dvě věci spojujeme: z provozu spočítáme pro každou ulici, v kterou hodinu smí lampy ubrat.

## Jak to funguje

1. **Měření.** Senzorická síť města a detektory u semaforů počítají auta na 121 místech, hodinu po hodině. Hlavní tahy doplňuje celostátní sčítání ŘSD 2025.
2. **Model.** Kde senzor není, odhadne denní provoz model strojového učení. Je to průměr pěti metod (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting) nad asi 50 vstupy: role ulice v síti, simulace cest, okolí a odhad z modelu naučeného ve 24 dalších městech.
3. **Pravidlo.** Hodinový provoz se porovná s kapacitou ulice. Nad 45 % kapacity je intenzita vysoká, mezi 15 a 45 % střední, pod 15 % nízká. Když provoz proti špičce klesne o stupeň, smí lampy o stupeň dolů: 100 → 75 → 50 %. Ulice s nízkou intenzitou se netlumí.
4. **Rozpis.** Výsledkem je pro každou ulici výkon lamp po hodinách, který se nahraje do svítidel.

Příklad na třídě 17. listopadu: v 17:00 jede 851 aut za hodinu (100 %), v 19:00 550 aut (75 %), ve 22:00 152 aut (50 %). Plán města ubírá až ve 22:00.

## Výsledky

| Co | Hodnota |
|---|---|
| Zkouška naslepo (prostorová křížová validace, místo a vše do 300 m vynecháno) | 74 z 84 ulic správně zařazeno pod nebo nad 3 000 aut denně |
| Test dopředu (model bez 56 nových senzorů odhadl, co naměřily) | 75 z 84 ulic |
| Typická chyba odhadu bez senzoru | hlavní silnice 16 %, sběrné 34 %, místní 38 % |
| Nezávislá kontrola proti sčítání ŘSD (40 úseků) | 29 % |
| Úspora energie na 17. listopadu za rok | plán města 24 %, podle provozu 39 % |
| Úspora energie v celém městě po výměně za LED | 504 MWh ročně, z toho 306 MWh by ušetřil i pevný rozpis z plánu města |

V korunách je to 1,5 mil. Kč ročně při ceně 2,9 Kč/kWh z plánu města a 2,5 mil. Kč při 5 Kč/kWh. V prezentaci uvádíme 2,5 mil. Kč, částku jsme si ověřili konzultací na hackathonu.

## Data

- **Senzorická síť města Olomouce** (balíček organizátorů a portál CITIQ): 167 senzorů na 89 místech, data po 15 minutách.
- **Detektory u semaforů:** otevřená data města, 37 křižovatek.
- **Sčítání dopravy ŘSD 2025:** hlavní tahy, učení modelu ve 14 českých městech a nezávislá kontrola.
- **Mikrozóny Univerzity Palackého:** obyvatelé a denní přítomnost lidí.
- **Data mobilního operátora** (Vodafone, od organizátorů): lidé po hodinách, dojížďka z okolí. V repu ani v aplikaci nejsou.
- **OpenStreetMap:** ulice, budovy, obchody, parkoviště, MHD. © přispěvatelé OpenStreetMap.
- **Plán rozvoje veřejného osvětlení města Olomouce** (11/2021): dnešní rozpis tlumení, příkon soustavy, počet svítidel.

Podrobný popis dopravních dat je v [DATA-DOPRAVA.md](DATA-DOPRAVA.md). Velké surové soubory (balíček organizátorů má 475 MB) v repu nejsou, skripty ve složce `model/` je čekají v `data/raw/`.

## Využití AI

- **V řešení:** provoz na ulicích bez senzoru odhaduje model strojového učení, který jsme natrénovali a ověřili na měřeních z Olomouce. Neuronová síť to není, na zhruba 120 změřených míst by se přeučila.
- **Při práci:** kód, analýzy a části prezentace psal AI asistent Claude podle našeho zadání. Směr projektu, rozhodnutí, kontrola výsledků a prezentace jsou naše.

## Co je v repu

| Složka | Obsah |
|---|---|
| `model/` | skripty modelu provozu, testů a výpočtu úspory (Python) |
| `analyzy/` | výstupy skriptů: přesnost modelu, úspora, odhady pro ulice |
| `data/` | zpracovaná data a seznamy zdrojů |
| `podklady/` | pravidla hackathonu, plán osvětlení a plán mobility města |
| `prezentace/deck/` | webová prezentace (HTML, CSS, JavaScript, 3D mapa ve three.js) |
| `prezentace/deck/appka-src/`, `prezentace/deck/appka/` | zdroj a sestavená podoba aplikace |
| `prezentace/video/` | úvodní video a zdroj jeho 3D scény |
| `tools/` | pomocné skripty pro stažení dat a kontrolu prezentace |

## Spuštění

Prezentace:

```
python3 prezentace/deck/build.py        # složí prezentace/deck/index.html
python3 -m http.server -d prezentace/deck 8000
```

3D mapa a aplikace se sestavují zvlášť (Node.js): `npm install && npm run build` ve složkách `prezentace/deck/mapa3d-src` a `prezentace/deck/appka-src`.

Model (Python, balíčky pandas a scikit-learn), například test přesnosti:

```
uv run --with pandas --with scikit-learn python -I model/23_v7_test.py .
```

## Co řešení neumí a co jsou předpoklady

- Tlumit podle provozu jde jen hlavní a sběrné ulice. Na místních se svítí hlavně kvůli chodcům.
- Kapacita 900 aut za hodinu na pruh a rezerva 20 % jsou naše předpoklady, hranice 45 a 15 % vycházejí z normy pro osvětlení.
- Nové senzory města ještě nejsou zkalibrované, proto se přesnost počítá zvlášť pro kalibrované a nové.
- Počty a polohy lamp po ulicích neznáme, v mapách jsou polohy ilustrační.
- Rozpis je návrh. Poslední slovo má projektant osvětlení a město.
