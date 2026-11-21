# Světlo na míru · kostra prezentace (třetí verze)

Stav 21. 11. 2026 večer. Snímky se staví podle tabulky níže; pravidla pro ně jsou v `deck/ZADANI.md`, úvod v `ZADANI-ANIMACE.md`.

## Jedna věta

**„Olomouc kupuje lampy, které umí tlumit. My jim řekneme, kdy.“**

## Hlavní myšlenka provedení

**Sál je ulice.** Světlo v aule dělá celou prezentaci to, co navrhujeme pro lampy: svítí podle toho, co se zrovna děje. Na konci to porotě řekneme nahlas.

## Scénář: plátno, světlo v sále a slova dohromady (třetí verze, 21. 11. večer)

Limit je **5 minut**, potom 1–2 otázky. Úvod smí zabrat nejvýš 45 sekund (zadání úvodu: `ZADANI-ANIMACE.md`). Mluví Honza (úvod), Ondra (střed), Dan (technická část).

| Čas | Snímek | Světlo v sále | Na plátně | Pointa |
|---|---|---|---|---|
| 0:00 | úvod (Dan, 7 kroků) | tma | 3:00 na 17. listopadu, jedno auto, senzor, den zrychleně 30 → 1 032, lampa, stoupání nad město | „Lampa neví, kolik aut pod ní jede.“ |
| 0:45 | 01 titul | na půl s rozsvícením lampy | lampa, název | představení týmu |
| 0:55 | 02 problém | pomalu ubrat čtvrtinu | ulice lamp, hodiny | 375 milionů do nového světla; tlumit umí, kdy řídí hodiny; provoz ze sčítání 2016 |
| 1:25 | 03 všimli jste si | o čtvrtinu méně | tatáž ulice, 100 % proti 75 % | „Ubrali jsme čtvrtinu světla.“ |
| 1:40 | 04 jedna ulice, jeden den | na půl | 17. listopadu po hodinách, dva rozpisy, živé číslo | v 19:00 polovina aut, plán čeká do 22:00 |
| 2:25 | 05 mapa | tma | noční 3D město: senzory, model, každá ulice svůj rozpis; fakulta, ulice bez senzoru, stadion | „Každá ulice svůj rozpis.“ |
| 3:25 | 06 když se něco děje | na půl | večer hokeje u stadionu; tři vrstvy; tři stupně řízení | 5× víc aut před zápasem, ten večer se netlumí |
| 3:50 | 07 důkaz | na půl | 121 míst jako body světla | hlavní silnice 16 %, vedlejší 49 % a říkáme to |
| 4:15 | 08 přínos | na půl | noc na jedné ulici jako dva pruhy světla | rozpis bez nového železa; 2,5 milionu ročně; „Zkusme to na jedné ulici.“ |
| 4:35 | 09 data a AI | na půl | zdroje dat jako světla, dvě věty o AI | povinná část |
| 4:50 | 10 závěr | naplno | graf světla téhle prezentace, pak lampa na 100 % | „Celou dobu jsme svítili podle toho, co se dělo. Ptejte se.“ |

Záložní snímky na otázky: 90 bezpečnost, 91 úspora krok za krokem, 92 co už existuje, 93 zdroje.

Snímek `00-prujezd` (průjezd světel se zvukem) je dočasná náhrada úvodu, než bude hotový Danův. Potom se vyřadí.

Každý snímek má v kódu `data-sal` (na kolik procent má svítit sál) a v poznámkách řečníka řádek `[sál] …`. Poslední snímek z těch hodnot sám nakreslí graf.

## Lístek pro toho, kdo ovládá světla

1. **„Zhasněte, prosím“:** tma.
2. **Lampa na plátně se rozsvítí:** světla na půl.
3. **Začne snímek s 375 miliony:** pomalu ubrat čtvrtinu, ať to trvá aspoň 20 vteřin.
4. **Zazní „Kdo si všiml?“:** vrátit na půl.
5. **Řečník řekne „Podívejme se na mapu“:** tma.
6. **Mapa zmizí:** na půl.
7. **Zazní „svítíme naplno“:** naplno.

Každý pokyn je navázaný na větu nebo obraz, ne na čas. Aspoň dvakrát projít přímo v aule.

**Když světla nejdou stmívat,** zůstanou čtyři pokyny: tma na video, rozsvítit na titul, tma na mapu, rozsvítit na konec. Trik s čtvrtinou světla se pak udělá na plátně: lampa se ztlumí na 75 % a zeptáme se, kdo si všiml.

## Úvodní video (40 s)

Začíná u budovy, ve které porota právě sedí.

1. **Tma.** Text „Olomouc, 3:00“.
2. **Fakulta zvenku v noci,** model podle našich fotek. Lampy na 17. listopadu svítí. „Tahle budova. Tahle ulice.“
3. **Kamera klesne k silnici.** V asfaltu je senzor a při průjezdu auta blikne. „Tenhle senzor leží 200 metrů od vás. Ve tři ráno napočítal 30 aut za hodinu.“
4. **Zrychlený den.** Proud aut, počítadlo vyběhne na 1 032. „Ve tři odpoledne přes tisíc.“
5. **Zpátky noc,** ulice prázdná. „Lampa neví, kolik aut pod ní jede.“
6. **Lampy se ztlumí** a kamera vystoupá nad město. Název „Světlo na míru“.

Na video navazuje titulní snímek s lampou (už je hotový, `prezentace/deck/`).

## Senzory u fakulty

| Senzor | Vzdálenost od budovy | Co naměřil |
|---|---|---|
| 17. listopadu, profil 550 (roh U Reálky) | 260 m | 13 200 aut denně, ve 3:00 jen 30 za hodinu, v 15:00 přes 1 000 |
| 17. listopadu, profil „Jih“ | 210 m | jen na portálu, v balíčku organizátorů není |
| Šmeralova, profil 551 | 120 m, za budovou | 390 aut denně |

Vzdálenosti jsou měřené k adresnímu bodu fakulty (17. listopadu 1192/12, RÚIAN). **Pozor:** v `ZADANI-ANIMACE.md` je „asi 90 m“, to je měřeno k bodu „UPOL - fakulta přírodovědecká“ v OpenStreetMap, který leží 230 m severně od budovy s aulou. Věta „sto metrů odsud“ tedy nesedí; správně je „čtvrt kilometru odsud“.

Senzory vysílají živě každých 15 minut. Živé číslo pro prezentaci dává `deck/api/ted.js` (jen na webu, s pětiminutovou mezipamětí).

## Živá ukázka: tři kliknutí

- **17. listopadu (se senzorem, ulice z videa):** křivka aut po hodinách a pod ní rozpis. V 19:00 jede 550 aut proti špičce 1 032, plán tlumí až ve 22:00.
- **Ulice bez senzoru:** odhad modelu s pásmem nejistoty.
- **Stadion ve večer zápasu:** 5× víc aut, světlo zůstává naplno.

## Výkyvy a řízení (jeden snímek)

Výkyvy ve třech vrstvách:
- **Kalendář:** svátek se počítá jako neděle, prázdniny a prodloužené víkendy zvlášť.
- **Akce:** u stadionu jede před zápasem 5× víc aut, v ty večery se tam netlumí.
- **Průběžná oprava:** když je provoz jiný než obvykle, senzory to do hodiny ukážou a rozpis se posune.

Řízení ve třech stupních:
- **Rozpis nahraný v lampě:** funguje s každou novou lampou, bez dalšího železa.
- **Rozvaděč řízený z dispečinku:** změní celou ulici najednou.
- **Jednotlivá lampa na dálku:** potřebuje komunikační modul.

Plán osvětlení sám píše, že nová soustava má „reagovat na hlášení průjezdových čidel“ a že stmívání jde spojit se „sledováním dopravy“.

## Pravidla pro obsah

- Nejvýš pět čísel nahlas za celou prezentaci: 375 milionů, 30 a 1 032 aut, 19:00 proti 22:00, 16 %, 5×.
- Každé číslo se zdrojem drobným písmem dole.
- Úspora: říká se 2,5 mil. Kč ročně (ověřeno konzultací na hackathonu 21. 11.). Náš vlastní opatrný výpočet po výměně za LED (0,3–0,6 mil. Kč navíc proti pevnému rozpisu) je na záložním snímku; na dotaz říct obě čísla a z čeho jsou.
- Vzhled: tmavé pozadí, teplé světlo lamp jako jediná barva, jedna myšlenka na snímek.
- Neříkat „rozpis je stejný pro všechny ulice“. Doložené je: plán z roku 2021 tlumí podle hodin (dva rozpisy podle intenzity) a provoz bere ze sčítání z roku 2016.
- Neříkat „lampy řízené v reálném čase“. Nové lampy umí tlumit všechny, na dálku jen s komunikačním modulem.
- Neříkat „první model provozu v Olomouci“ ani „živá mapa dopravy“ (viz `KONTEXT.md`, část 4).

## Záloha na otázky

- Bezpečnost: netlumí se pod úroveň, kterou norma pro daný provoz dovoluje; v místech s častými nehodami se netlumí vůbec (máme nehody na jedno auto na 37 křižovatkách).
- Chodci: na vedlejších ulicích se svítí hlavně kvůli nim, tam se podle aut netlumí.
- Výpočet úspory krok za krokem.
- Městský dopravní model: jsme doplněk, ne náhrada.
- Mapy.cz a Google: měří rychlost, ne počet aut.
- Nové senzory nejsou zkalibrované, proto se přesnost počítá zvlášť.
- Proč ne neuronová síť.
- Odhad pro 103 míst, kde město senzor teprve plánuje.

## Povinný obsah podle pravidel a kde je

| Co pravidla chtějí | Kde to zazní |
|---|---|
| název týmu a složení, název projektu | 0:40 |
| použitá data | 4:45 |
| stručný popis řešení | 1:45 |
| výstupy včetně ukázky | 2:40 |
| využitelnost | 4:30 a závěr |
| způsob a míra využití AI | 4:45 |

## Odkud jsou čísla

| Číslo | Zdroj |
|---|---|
| 375 milionů Kč | Plán rozvoje VO, tab. 65: modernizace 374,6 mil. Kč bez DPH, 2022–2031 |
| 30 a 1 032 aut za hodinu | senzor „03551.17.listopadu2“, typický pracovní den, podzim 2026: 3:00 = 30, 15:00 = 1 032 |
| 17. listopadu v 19:00 a ve 22:00 | tentýž senzor: 19:00 = 550, 22:00 = 152; celý den 13 214 |
| tlumení od 22:00 | Plán rozvoje VO, část A.2.2, Regulace 1 |
| sčítání z roku 2016 | Plán rozvoje VO, část A.1.2.1 a tab. 15 (40 úseků, špičková hodina) |
| 16 % | `analyzy/v7.txt`, hlavní silnice a silnice II. a III. třídy bez senzoru, 22 míst |
| 56 ulic | `analyzy/v7.txt`, test A: nové senzory, které model při učení neviděl |
| 5× u stadionu | `analyzy/akce_scitace.txt`, senzor „U Letadla“, 11 hokejových zápasů |
| 2,5 mil. Kč ročně | ověřeno týmem konzultací na hackathonu 21. 11. (doplnit s kým); náš opatrný výpočet: `analyzy/lampy_uspora.txt`, 0,3–0,6 mil. Kč ročně navíc proti pevnému rozpisu po výměně za LED |

## Co nafotit u fakulty

- Průčelí z ulice: zepředu a z obou rohů.
- Lampy na 17. listopadu: tvar, výška, rozestupy; jedna fotka s člověkem u stožáru kvůli měřítku.
- Ulice napříč: pruhy, chodníky, zeleň.
- Senzor ve vozovce, pokud je vidět.
- Totéž po setmění kvůli barvě světla.

## Jak to vyrobit

- Fakultu nemodelovat do detailu: hmota budovy, mřížka svítících oken, pořádně udělané lampy. Ve videu je vidět pár vteřin a potmě.
- 3D noční mapa města v prohlížeči ze skutečných dat poslouží dvakrát: nahraná ve videu a naživo jako ukázka.
- Kdyby se model fakulty nestihl, video pojede jen z noční mapy.
- Ukázku mít pro jistotu nahranou i jako video.

## Co ověřit předem

- Časový limit prezentace.
- Jestli jdou světla v aule stmívat a kdo je bude ovládat.
- Jak se dnes doopravdy tlumí (Tomáš Burian). Pokud město už nastavuje lampy po ulicích podle přesnějších dat, mění se úvodní věta.
- Věta „lampa neví, kolik aut pod ní jede“: podle plánu z roku 2021 umělo tlumit jen 43 z 247 rozvaděčů, dnešní stav neznáme.
