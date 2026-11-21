# Světlo na míru · kostra prezentace (druhá verze)

Stav 21. 11. 2026 odpoledne. Pořád je to návrh k diskusi. Počítá s pěti minutami a čtvrt; časový limit v pravidlech není, musí se ověřit.

## Jedna věta

**„Olomouc kupuje lampy, které umí tlumit. My jim řekneme, kdy.“**

## Hlavní myšlenka provedení

**Sál je ulice.** Světlo v aule dělá celou prezentaci to, co navrhujeme pro lampy: svítí podle toho, co se zrovna děje. Na konci to porotě řekneme nahlas.

## Scénář: plátno, světlo v sále a slova dohromady

| Čas | Světlo v sále | Na plátně | Co říkáme |
|---|---|---|---|
| před začátkem | naplno, pak „Zhasněte, prosím.“ | černá | nic |
| 0:00 | tma | úvodní video: fakulta v noci, senzor v silnici, 30 aut ve 3:00 a 1 032 v 15:00 | nic |
| 0:40 | naskočí na půl ve chvíli, kdy se rozsvítí lampa | titul, lampa se rozsvítí | „Jsme… a tohle je Světlo na míru.“ |
| 0:50 | pomocník pomalu ubírá čtvrtinu | problém: 375 milionů, plán tlumí podle hodin a bere sčítání z roku 2016 | Město kupuje lampy, které umí tlumit. Chybí jim vědět, kdy. |
| 1:30 | o čtvrtinu méně | „Všimli jste si?“ | „Před chvílí jsme tu ubrali čtvrtinu světla. Kdo si všiml?“ |
| 1:45 | zpět na půl | řešení: senzor → model → rozpis | Senzory počítají auta. Kde senzor není, odhadne to model. Každá ulice dostane vlastní rozpis. |
| 2:10 | na půl | výkyvy a řízení ve třech stupních | Svátky řeší kalendář, zápasy řeší rozpis akcí, zbytek opraví senzory do hodiny. |
| 2:40 | tma | živá mapa: 17. listopadu, ulice bez senzoru, stadion | tři kliknutí |
| 3:50 | na půl | živé číslo ze senzoru u fakulty | „Za poslední čtvrthodinu projelo před touhle budovou … aut.“ |
| 4:05 | na půl | důkaz: 56 ulic, které model neviděl, chyba 16 % | Kde to funguje a kde ne. |
| 4:30 | na půl | přínos | Rozpis z letošních dat, bez nového železa. Stovky tisíc ročně, ne miliony. |
| 4:45 | na půl | data a využití AI | povinná část |
| 5:00 | naplno, spolu s lampou na plátně | titul, lampa jde na 100 % | „Celou dobu jsme vám to předváděli na světlech v tomhle sále. Teď se tu něco děje, tak svítíme naplno. Ptejte se.“ |

Prosba o pilot na jedné ulici zazní těsně před závěrečným rozsvícením. Když bude potřeba krátit, první jde pryč snímek s výkyvy.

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
| 17. listopadu | asi 200 m | 13 200 aut denně, ve 3:00 jen 30 za hodinu, v 15:00 přes 1 000 |
| Šmeralova | hned za budovou, pod 100 m | 390 aut denně |

Oba vysílají živě každých 15 minut. Vzdálenosti jsou orientační.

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
- Úsporu neschovávat ani nenafukovat. Je malá, řekne se jednou a rovně.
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
| stovky tisíc Kč ročně | `analyzy/lampy_uspora.txt`: přínos dat 0,3–0,6 mil. Kč ročně po výměně za LED |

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
