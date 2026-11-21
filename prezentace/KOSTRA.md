# Světlo na míru · kostra prezentace (první nápad)

Stav 21. 11. 2026 odpoledne. Je to první návrh k diskusi, nic z toho není závazné. Počítá s pěti minutami; časový limit v pravidlech není, musí se ověřit.

## Jedna věta

**„Olomouc kupuje lampy, které umí tlumit. My jim řekneme, kdy.“**

Všechno ostatní v prezentaci tu větu jen dokazuje.

## Průběh

| Čas | Sál | Na plátně | Co říkáme |
|---|---|---|---|
| 0:00 | tma | úvodní video (40 s) | nic |
| 0:40 | světla na půl | název, jména, škola | „Jsme… a tohle je Světlo na míru.“ |
| 0:50 | | „375 milionů“ a jedna věta | Město dává 375 milionů do lamp, které umí tlumit. Rozpis je ale jeden pro všechny hlavní ulice a vychází ze starého sčítání. |
| 1:30 | trik se světlem | „Všimli jste si?“ | viz níže |
| 1:50 | | tři ikony: senzor → model → rozpis | Senzory počítají auta. Kde senzor není, odhadne to model. Každá ulice dostane vlastní rozpis. |
| 2:20 | tma | živá 3D mapa noční Olomouce | tři kliknutí, viz níže |
| 3:40 | světla | „56 ulic, které model nikdy neviděl“ | Na hlavních silnicích chyba 16 %. Na vedlejších to nejde, ale tam se podle provozu stejně netlumí. |
| 4:10 | | přínos v jedné větě | Rozpis pro každou ulici z letošních dat, bez nového železa. Stovky tisíc korun ročně, ne miliony. |
| 4:30 | | data a využití AI | povinná část, 20 sekund |
| 4:45 | tma, pak jedna lampa | „Zkusme to na jedné ulici.“ | prosba o pilot na Polské |

## Úvodní video (40 s)

1. Černá. Text „Olomouc, 3:00“.
2. Pomalá jízda prázdnou ulicí pod lampami. „Třída Míru. Za hodinu tudy projede 20 aut.“
3. „V pět odpoledne jich je 900. Lampy to nevědí.“
4. Kamera vystoupá nad město. Hodiny běží od odpoledne do rána a ulice se jedna po druhé tlumí podle provozu.
5. Okolí stadionu zůstane jasné. „Když hraje hokej, u stadionu se netlumí.“
6. Název: „Světlo na míru. Každá ulice svítí podle svého provozu.“

## Trik se světlem v sále

Při představení týmu pomocník pomalu ubere světla v sále o čtvrtinu. O minutu později otázka: „Před chvílí jsme tu ubrali čtvrtinu světla. Kdo si všiml?“ Tak vypadá plánované tlumení na 75 % a porota si ho zažije sama. Funguje to jen se stmívatelnými světly.

## Živá ukázka: tři kliknutí

- **Polská (se senzorem):** křivka aut po hodinách a pod ní rozpis. V 19:00 jede polovina aut proti špičce, plán tlumí až ve 22:00.
- **Ulice bez senzoru:** odhad modelu s pásmem nejistoty.
- **Stadion ve večer zápasu:** 5× víc aut, světlo zůstává naplno.

## Pravidla pro obsah

- Nejvýš pět čísel za celou prezentaci: 375 milionů, 20 a 900 aut, 19:00 proti 22:00, 16 %, 5×.
- Každé číslo se zdrojem drobným písmem dole.
- Úsporu neschovávat ani nenafukovat. Je malá, řekne se jednou a rovně.
- Vzhled: tmavé pozadí, teplé světlo lamp jako jediná barva, jedna myšlenka na snímek.
- Neříkat „lampy řízené v reálném čase“. Nové lampy umí tlumit všechny, na dálku jen s komunikačním modulem, a kolik jich město koupilo, nevíme. Náš rozpis reálný čas nepotřebuje, nahraje se do lampy předem.
- Neříkat „první model provozu v Olomouci“ ani „živá mapa dopravy“ (viz `KONTEXT.md`, část 4).

## Povinný obsah podle pravidel a kde je

| Co pravidla chtějí | Kde to zazní |
|---|---|
| název týmu a složení, název projektu | 0:40 |
| použitá data | 4:30 |
| stručný popis řešení | 1:50 |
| výstupy včetně ukázky | 2:20 |
| využitelnost | 4:10 a 4:45 |
| způsob a míra využití AI | 4:30 |

## Odkud jsou čísla

| Číslo | Zdroj |
|---|---|
| 375 milionů Kč | Plán rozvoje VO, tab. 65: modernizace 374,6 mil. Kč bez DPH, 2022–2031 |
| 20 a 900 aut za hodinu | senzor „448.Tř.Míru“, typický pracovní den, podzim 2026: 3:00 = 20, 17:00 = 895 |
| Polská v 19:00 | senzor „Polská“: špička 1 053 aut/h, v 19:00 552, ve 22:00 180 |
| 22:00 | Plán rozvoje VO, část A.2.2, Regulace 1 |
| 16 % | `analyzy/v7.txt`, hlavní silnice a silnice II. a III. třídy bez senzoru, 22 míst |
| 56 ulic | `analyzy/v7.txt`, test A: nové senzory, které model při učení neviděl |
| 5× u stadionu | `analyzy/akce_scitace.txt`, senzor „U Letadla“, 11 hokejových zápasů |
| stovky tisíc Kč ročně | `analyzy/lampy_uspora.txt`: přínos dat 0,3–0,6 mil. Kč ročně po výměně za LED |

## Jak to vyrobit

- Jedna věc na dvě použití: 3D noční mapa Olomouce v prohlížeči ze skutečných dat (ulice, lampy, senzory). Nahraná poslouží jako úvodní video, naživo jako ukázka.
- Blender jen na šestivteřinový záběr ulice na začátku, pokud ho někdo stihne. Jinak pojede celé video z mapy.
- Ukázku mít pro jistotu nahranou i jako video.

## Co ověřit předem

- Časový limit prezentace.
- Jestli jdou světla v sále stmívat a kdo je bude ovládat.
- Věta „lampy to nevědí“: podle plánu z roku 2021 umělo tlumit jen 43 z 247 rozvaděčů. Dnešní stav potvrdí Tomáš Burian.
- Jestli je rozpis opravdu jeden pro všechny hlavní ulice a z jakého roku jsou intenzity (příloha č. 2 plánu).
