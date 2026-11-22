# Úvod (snímek 00): video, náhledy a záloha

Obraz úvodu je jedno video bez textu, render 3D scény ulice před fakultou (Dan). Texty, hodiny a počítadlo nad ním
kreslí snímek `deck/slajdy/00-uvod.html`. Stav 22. 11. ráno: části A a B podle zadání `ZADANI-ANIMACE-2.md`, část C v úpravě D (senzor před fakultou, bez jízdy ulicí) a s1 (senzor jako zemní světlo, vozovka zůstává celá, bez řezu), k tomu T1 (na konci kroku 7 se po městě rozsvítí bílé tečky ostatních senzorů); důvody a rozdíly jsou níž.

## Co je kde

| soubor | co to je |
|---|---|
| `deck/media/uvod.mp4` | obraz úvodu: 1920 × 1080, 30 sn./s, H.264, 37,9 MB, 84,0 s, bez zvuku a bez textu |
| `deck/js/s00-uvod.js` | kroky, texty, hodiny, počítadlo a zvuk průjezdu; tabulka `VIDEO` říká, který úsek videa patří ke kterému kroku |
| `video/uvod-zalozni.mp4` | celý úvod i s texty jako jedno video (53,1 s, 24,8 MB), kdyby se prezentace v aule sekala |
| `video/nahledy/` | snímky kroků 2–7 z videa, s texty i bez (`prehled.jpg` = všech šest); `A_krok7_*`, `B_krok3_*`, `S_krok4_*` a `S_krok5_*` jsou kontrolní snímky částí A, B a kroků 4 a 5 v úpravě S1, `T_krok7_vlna-senzoru.jpg` je vlna teček senzorů v kroku 7 (77,3 s) |
| `video/zdroj/` | zdroj 3D scény úvodu (three.js, nástroje, data bez stažených podkladů a bez renderů); jak video přerenderovat popisuje `zdroj/README.md` |

## Jak se video chová při klikání

- Každý krok přehraje svůj děj a potom klidný dojezd (kamera skoro stojí, hýbe se jen mlha a provoz). Na konci dojezdu se obraz zastaví.
- Když Honza klikne dřív, obraz během 0,4 s prolne do dalšího úseku. Černá neproblikne.
- Krok zpět ukáže poslední snímek děje předchozího kroku.
- S prázdným `VIDEO.src` kreslí obraz původní plátno, takže snímek funguje i bez videa.

| krok | děj | dojezd | úsek videa | co je vidět |
|---|---|---|---|---|
| 1 | 1 s | – | 0–1 s | černá, „Olomouc, 3:00“ |
| 2 | 3 s | 14 s | 1–18 s | ulice před fakultou vystoupí z černé |
| 3 | 5 s | 6 s | 18–29 s | jedno auto: dvě světla v dálce, světlomety postupně nasvítí ulici, obraz zalijí ve 3,5 s, kameru auto mine kolem 4. sekundy |
| 4 | 6 s | 8 s | 29–43 s | kamera klesne od obrubníku nízko k vozovce nad senzor, zátka senzoru se rozsvítí zevnitř, kamera poodjede do širšího záběru, auto přejede senzor ve 4,4 s, bílý pulz, kruh a s pulzem „30 aut za hodinu“ |
| 5 | 8 s | 6 s | 43–57 s | den zrychleně před fakultou, 3:00 → 15:00, senzory jsou dva klidné bílé terče ve vozovce, počítadlo 30 → 1 032 |
| 6 | 6 s | 8 s | 57–71 s | zpět do noci (hodiny doběhnou za 3,6 s), výstup k lampě před fakultou, „100 %“ |
| 7 | 9 s | 4 s | 71–84 s | hodiny zpět na 17:00, klidný odlet od lampy nad město (7,2 s), bílá značka ukáže naše místo a od ní se po městě rozsvítí bílé tečky ostatních senzorů, do 23:30 se ulice tlumí |

Děj všech kroků dohromady trvá 38 s (limit zadání je 40 s), s řečí vychází úvod asi na 45–50 s.

## Zadání 2 (přepracování videa): co je hotové

### A. Odlet nad město (krok 7) – hotovo

Kamera couvá od lampy po jediné svislé rovině a celou dobu míří na hlavu lampy. Vzdálenost roste rovnoměrným oddalováním
(10 m → 3 440 m), jeden rozjezd a jeden dojezd, pohyb trvá 7,2 s a pak kamera stojí. Kontrola výpisem kamery po snímcích
(`tools/kamera-vypis.mjs` ve zdroji scény, 390 snímků):

| čas od stisku | výška | vzdálenost od lampy | azimut pohledu | sklon | boční poloha |
|---|---|---|---|---|---|
| 0 s | 9,8 m | 9,9 m | −9,972° | +2,3° | 0,00 m |
| 2,4 s | 14,7 m | 33,9 m | −9,972° | −7,6° | 0,00 m |
| 3,6 s | 77,6 m | 185 m | −9,972° | −21,4° | 0,00 m |
| 4,8 s | 590 m | 1 009 m | −9,972° | −35,1° | 0,00 m |
| 7,2 s a dál | 2 443 m | 3 440 m | −9,972° | −45,0° | 0,00 m |

Výška jen roste, azimut se nemění vůbec, sklon se mění jedním směrem, boční poloha je nula, náklon je nula. Rychlost se mezi
sousedními snímky mění nejvýš o 3 % nejvyšší rychlosti. Záběr na konci kroku 6 a na začátku kroku 7 je stejný (dřív se lišil o 4°).

### B. Průjezd auta (krok 3) – hotovo

Ulici osvětlují jen dva světlomety připevněné k autu (model potkávacích světel ve sdíleném shaderu, který berou vozovka,
obrubníky, chodníky, kmeny stromů, zaparkovaná auta, stožáry lamp i fasády). V mlze jsou vidět dva kužely. Vrstva přes obraz,
dosvit a změna expozice jsou odstraněné. Snímek `00-uvod` nad videem žádnou světelnou vrstvu nemá (kreslí jen texty), takže
v kroku 3 nebylo co vypínat.

Průměrný jas obrazu z hotového videa (0–255):

| čas od stisku | 0 s | 1 s | 2 s | 3 s | 3,4–3,5 s | 3,7 s | 3,9 s | 4,2 s a dál |
|---|---|---|---|---|---|---|---|---|
| jas | 29 | 31 | 35 | 45 | 54 | 37 | 26 | 28 |

Před objevením auta je jas 29, stejně jako na konci kroku 2. Roste plynule a bez jediného poklesu 3,4 s. **Pokles po průjezdu
trvá jen asi 0,4 s** (světla vyjedou z obrazu a auto mine kameru). Pomalejší by šel jen vrstvou přes obraz, kterou zadání zakazuje.
Koncová světla po průjezdu vidět nejsou: kamera se dívá k fakultě a auto odjíždí za ni.

Zvuk průjezdu má vrchol 3,85 s po stisku, to sedí s okamžikem, kdy auto míjí kameru.

### C. Skutečný senzor a řez vozovkou (kroky 4 až 6) – hotovo, v prezentaci nahrazeno úpravou D (popis platí pro zápis `df261f1`)

**Místo.** Roh 17. listopadu a U Reálky, profil 550. Řez je ve scéně na u = 476–481 m podél ulice (měřeno od jižního konce
scény), tedy těsně severně od přechodu u U Reálky; senzor leží asi 6 m od bodu, který dává GPS ze zadání (49,594445; 17,264594).
Posunutý je proto, aby ležel na čistém asfaltu, ne v bílých pruzích přechodu. Ulice mezi fakultou a senzorem ve scéně už
stála (ze zaměření leteckého snímku), teď má stejný mokrý asfalt jako před fakultou.

**Děj kroku 4** (8 s): kamera se rozjede z místa, kde stála, a jede rovně středem vozovky na sever, 2 m nad zemí (406 m za
4,6 s, jeden rozjezd a jeden dojezd, při rychlé jízdě s dlouhou závěrkou, takže lampy tvoří souvislé stopy a obraz nebliká).
Zastaví nízko nad asfaltem v ose západního pruhu. Vozovka se před ní otevře od jihu k severu (1,2 s) a kamera klesne
do řezu: dívá se zepředu na stěnu řezu přes celý jízdní pruh. Nahoře je obrusná vrstva asfaltu (4 cm) a ložná (7 cm), pod
nimi stmelený podklad (16 cm), štěrk (28 cm) a zemina. Senzor sedí uprostřed, z půlky ve stěně, vršek v úrovni vozovky.
Od severu přijede druhé auto (to první odjelo k fakultě), přejede senzor mezi koly a potom i kameru. Senzor jednou bíle
pulzne, po vozovce se rozběhne bílý kruh, kamera vystoupá vedle řezu a snímek ukáže „30 aut za hodinu“.

**Odchylky od zadání, o kterých je dobré vědět:**
- Kamera nejede „za autem“. Auto v kroku 3 jede od severu k fakultě (jinak by nebyla vidět přijíždějící světla), kamera
  pak jede proti jeho směru k senzoru, který ho před chvílí napočítal. Přes senzor přejede další auto.
- Kamera na konci kroku 4 není „skoro u asfaltu“, ale 30 cm pod ním, v otevřeném řezu. Jen odtud je řez vidět zepředu
  a senzor je uprostřed obrazu. Odebraný kus vozovky zůstává jako průhledná deska, takže auto jede po ní.
- Senzor má průměr 15 cm a výšku 7 cm (zadání říká zhruba 10 cm), aby byl z poslední řady vidět. V otevřeném řezu svítí
  slabým bílým světlem i bez auta, při přejezdu pulzne. Žádné nápisy, kabely ani kóty.
- V každém pruhu je jeden senzor. Východní je vidět jen jako kulatá záplata a svit na povrchu.

**Krok 5:** kamera stojí nízko u západního obrubníku, řez s kruhem je dole, ulice a obloha nahoře. Senzory svítí klidně
(jas roste s provozem, neblikají). **Krok 6:** hodiny doběhnou do noci, řez se zavře, kamera vystoupá k lampě u senzoru
(stožár 12 m od řezu). **Krok 7:** odlet podle části A začíná u téhle lampy, bílá značka „tady stojíme“ je u senzoru.

**Jas hotového videa** (průměr 0–255): krok 3 26–54, krok 4 18–52, krok 5 22–69 (nejjasnější místo úvodu), krok 6 12–66, krok 7 17–38.
Při jízdě ulicí se jas mění nejvýš o několik jednotek za desetinu sekundy (lampy jsou díky dlouhé závěrce souvislé stopy).

**Věty pro Honzu** v poznámkách snímku jsou podle tabulky ze zadání (kroky 1, 3, 4, 5).

### D. Senzor před fakultou (úprava části C z 21. 11. večer) – v prezentaci nahrazeno úpravou S1 (popis platí pro zápis `ed9f627`)

**Proč.** Jízda ulicí ke skutečnému senzoru (406 m za 4,6 s) byla i s dlouhou závěrkou rozmazaná: barvy a předměty se při ní
slévaly. Dan proto rozhodl jízdu vypustit a senzor s řezem nakreslit přímo před fakultou, 10 m před místem, kde kamera stojí
v krocích 2 a 3. Verze s jízdou zůstává v historii větve `dan`: video v zápisu `df261f1`, zdroj scény ve složce `zdroj`
v zápisu `dfc3fb6`.

**Co je jinak proti části C.**
- Krok 4 má 6 s místo 8 s. Kamera se od obrubníku jedním klidným pohybem přesune nízko nad vozovku do osy pruhu (2,3 s), směr
  pohledu se plynule stočí z fakulty na vozovku. Dál je děj stejný: vozovka se otevře od jihu k severu, kamera klesne do řezu,
  od severu přijede auto, přejede senzor a kameru, senzor bíle pulzne, rozběhne se kruh, kamera vystoupá vedle řezu.
- Řez je ve scéně na u = 75,5–80,5 m (senzor v u = 80,5, v = −2,2 m, tedy ve stopě auta z kroku 3). Rozměry řezu, vrstvy
  a senzor jsou stejné jako v části C.
- Kroky 5 a 6 se odehrávají na stejném místě: za řezem je fakulta a lampa, ke které kamera v kroku 6 vystoupá. Krok 7 je odlet
  podle části A od lampy před fakultou, bílá značka „tady stojíme“ je u fakulty.
- Nic se nepohybuje rychle, takže obraz je všude ostrý (závěrka půl snímku).

**Na co si dát pozor při řeči.** Senzor je před fakultou nakreslený kvůli názornosti. Skutečný senzor profilu 550, ze kterého
jsou čísla 30 a 1 032, leží na téže ulici o čtvrt kilometru dál, na rohu U Reálky. Věta v poznámkách proto říká „V téhle ulici
leží v silnici senzor“, ne „tady“. Poznámka u kroku 4 to opakuje.

**Jas hotového videa** (průměr 0–255): krok 3 26–54, krok 4 25–53, krok 5 35–65 (nejjasnější místo úvodu), krok 6 23–62, krok 7 18–46.

### S1. Senzor jako zemní světlo, bez řezu vozovky (22. 11. ráno)

**Proč.** Přání Dana z 22. 11.: senzor znázornit hezky, „ne jako díru v silnici“. Řez vozovkou s vrstvami asfaltu a zeminy
působil jako výkop. Ondrova výtka k verzi bez řezu („není vidět, co to vlastně je“) přitom platí dál, takže senzor se musí
ukázat, jen ne výkopem. Ze dvou zkoušených podob (S1 zemní světlo, S2 vynoření) vybral vedoucí S1. Verze D s řezem zůstává
v historii: video, náhledy `D_krok4_*` a zdroj scény v zápisu `ed9f627`.

**Co je jinak proti D.**
- **Vozovka zůstává celá** ve všech krocích 4 až 7. Řez, jeho stěny, vrstvy zeminy ani otevírání země ve videu nejsou.
- Dva senzory na stejném místě jako v D (u = 80,5 m; v = −2,2 a 1,4 m): nízký válec ⌀ 10 cm pod kulatou zátkou studeného
  asfaltu (⌀ asi 14 cm, o něco tmavší a lesklejší než okolí), v klidu jen zátka s tenkým klidným kroužkem.
- **Krok 4** (časy beze změny, auto míjí senzor ve 4,4 s): kamera klesne na makro nad bližší senzor, zátka zprůhlední jako
  mléčné sklo a senzor pod ní měkce bíle svítí zevnitř (jako zapuštěné zemní svítidlo), světlo se rozlije po mokrém asfaltu.
  Kamera pak klidně poodjede do širšího nízkého záběru, auto přejede senzor, bílý pulz (ve videu vidět ve 33,6 s, těsně
  předtím senzor na pár snímků zakryje auto), měkký bílý kruh a po něm tenký kroužek.
- **Krok 5:** oba senzory jsou ve dne dva malé klidné bílé terče. Při hustém provozu svítí klidně, propady jasu jsou jen auta,
  která je přejedou. **Kroky 6 a 7** jsou obrazem stejné jako v D, jen bez řezu.
- **Web:** počítadlo „30 aut za hodinu“ a zdrojový řádek v kroku 4 naskočí s pulzem (4,6 s od stisku, plně vidět v 5,2 s;
  `NABEH4` v `deck/js/s00-uvod.js`). V D čekaly do 5,5 s na výjezd kamery z řezu. Poloha textů a `css/s00-uvod.css` beze změny.
  Data titulu (`s01-titul-data.js`, `uvod-konec.jpg`) beze změny: šev do titulu má průměrný rozdíl 0,03 (práh 0,1).

**Jak vzniklo.** Zdroj scény je v `zdroj/src` (zmrazená kopie `src_S1`; změny proti D v `director.js`,
`modules/faculty-set.js`, `herocar.js`, `ring.js`, `sensor-site.js`). Kroky 1–3 (0–29 s) jsou převzaté z videa D, kroky 4–7
(29–84 s) jsou nový render ve dvou úsecích (`render.mjs --q director=1 --fps 30 --sub 8 --shutter 0.5 --crf 12`, 840 + 810 snímků).
Web verze má crf 22 (s crf 21 by měla 42,7 MB, nad limitem 40 MB); rozdíl v kvalitě není vidět. Poslední snímek se od D liší
jen šumem (PSNR 38,6 dB, jas 18,50 proti 18,55), švy ve 29, 57 a 71 s jsou bez skoku jasu.

**Jas hotového videa** (průměr 0–255): krok 3 26–55, krok 4 26–47, krok 5 28–63 (nejjasnější místo úvodu), krok 6 23–58, krok 7 18–46.

**Na co si dát pozor při řeči.** Samotná svítící zátka se dá číst jako zapuštěné světlo. Smysl dává až řetěz auto → pulz →
kruh → „30 aut za hodinu“, proto slovo „senzor“ musí zaznít nahlas (věta v poznámkách ho má). Skutečný senzor profilu 550
leží dál na téže ulici, na rohu U Reálky, stejně jako v D.

### T1. Síť senzorů města na konci kroku 7 (22. 11. dopoledne)

**Proč.** Na konci úvodu se k značce našeho místa rozsvítí bílé tečky ostatních senzorů města, přání Dana, 22. 11.
Když kamera odletí nad město a bílá značka ukáže, kde jsme stáli, má být vidět, že takových míst je ve městě víc.

**Co je ve videu.** Kroky 1 až 6 a první část kroku 7 jsou stejné jako v S1. Jakmile je značka vidět (asi 5,4 s od stisku
kroku 7, tedy v 76,4 s), rozběhne se od ní po Olomouci vlna malých bílých teček. Každá tečka jednou měkce zesvětlá a pak
zůstane klidně svítit až do posledního snímku. Vlna doběhne k nejvzdálenějšímu místu za 2 s, od 80,5 s je obraz klidný.
- Tečky leží přesně na 121 měřených místech z mapy prezentace (`deck/data/mapa.js`, stejná množina jako na snímku 05).
  Převod do souřadnic scény je zkontrolovaný na 106 místech společných s daty města (odchylka medián 0,4 m, nejvýš 1,2 m).
- V posledním snímku je vidět 76 teček (ostatní jsou mimo záběr). Žádná neleží v poli ani ve vodě. Místo 25 m od značky
  zastupuje značka sama, takže kroužek zůstává nejvýraznější.
- Tečky jsou chladně bílé, asi 7 px s malou září, lampy ulic zůstávají jantarové. Hodiny „23:30“ vpravo nahoře nic nezakrývá.

**Jak vzniklo.** Zdroj scény je v `zdroj/src` (zmrazená kopie `src_T1`): nový modul `modules/sensor-net.js`, parametr `p.net`
a konstanta `NET` v `director.js`, modul zapsaný v `modules.js`. Prvních 71 s je převzatých z masteru S1, krok 7 (71–84 s,
390 snímků) je nový render se stejnými parametry (`render.mjs --q director=1 --fps 30 --sub 8 --shutter 0.5 --crf 12`).
Web verze má crf 22 jako S1 (37,9 MB). Šev v 71 s je bez skoku (PSNR 46,8 dB, jas 23,90 → 23,84), jas kroku 7 se proti S1 zvedne
nejvýš o 1,6 při vlně a na konci asi o 0,8.

**Titul.** `deck/media/uvod-konec.jpg` je nový poslední snímek videa i s tečkami. Bez něj by tečky v přechodu do titulu
skočily. `js/s01-titul-data.js` (jas v bodech lamp) zůstává beze změny, kamera i lampy jsou stejné a tečky do něj nepatří.
Tečky jsou jen ve fotografii města, takže v titulu zmizí spolu s ní. Záložní video `video/uvod-zalozni.mp4` končí stejně.

**Na co si dát pozor při řeči.** Po doběhnutí vlny se tečky od lamp liší hlavně jasem a osamocením, na projektoru s vybledlou
černou méně. Nejčitelnější je samotná vlna (76,4–78,5 s), proto je dobré do ní mlčet nebo říct, že takových míst je ve
městě 121. Náhledy: `nahledy/krok7.jpg` (klidný stav, 81 s) a `nahledy/T_krok7_vlna-senzoru.jpg` (vlna, 77,3 s).

## Přepínače v adrese

- `?zvuk=0` vypne zvuk průjezdu v kroku 3.
- `?video=` (bez hodnoty) vypne video a kreslí plátno.
- `?uvod=5&uvodt=3.2` skočí na krok 5 v čase 3,2 s od stisku.

## Kontrola podle zadání, část 9

| bod | jak je ověřený |
|---|---|
| Sedm kroků jde proklikat tam i zpět bez probliknutí | Zkouška skutečnými stisky kláves v Chrome, pomalu i rychle (klik uprostřed děje). Jas obrazu 0,12 s po každém stisku odpovídal předchozímu záběru, nikdy neklesl k černé. Krok zpět vždy ukázal konec děje daného kroku. Po sedmém kroku přišel titul. Konzole bez chyb. |
| Běží bez internetu | Snímek nic z internetu nenačítá, video je v `deck/media/`. Zkoušeno z disku (`file://`) v Chrome na Windows. **Na počítači, ze kterého se bude promítat, to ještě nikdo nezkoušel.** |
| Počítadlo končí na 1 032 a hodiny na 15:00 | Přečteno ze stránky na konci kroku 5: „1 032“ a „15:00“. |
| V obraze není vypálený text | Prohlédnuto 40 snímků vytažených z videa po dvou sekundách: žádný text, číslo ani logo. |
| Lampy v noci nezhasnou a nereagují na jedno auto | Lampy řídí jen hodiny (zhasnuté 7:15–16:15), auto na ně nemá žádnou vazbu. Zkontrolováno na snímcích kroků 3, 5 a 6. |
| V kroku 7 se ulice tlumí postupně | Snímky z 19:00, 20:07, 21:48 a 23:30: hlavní tahy ztmavnou každý v jinou dobu. |
| Zvuk jde vypnout jedním přepínačem | `?zvuk=0`. |
| Poznámky řečníka mají Honzovy věty a povely pro světla | Jsou u snímku, u každého stisku věta a `[sál] 0 %`. |
| Existuje záložní video | `video/uvod-zalozni.mp4`. |

Jas obrazu (průměr 0–255, měřeno na hotovém videu): krok 3 má 28–59, krok 5 má 29–71 a je nejjasnějším místem úvodu.
Nejrychlejší změna v celém úvodu je 31 jednotek za sekundu (svítání v kroku 5).

## Co ještě chybí

- **Zvuk průjezdu je zatím umělý** (z Ondrova návrhu). Až Honza nahraje skutečný průjezd, soubor patří do `deck/media/`
  a jeho jméno do `NAHRAVKA.src` v `deck/js/s00-uvod.js`. `NAHRAVKA.vrchol` je sekunda nahrávky, kdy je auto nejhlasitější.
- **Zkouška na promítacím počítači a v aule** (obraz, zvuk z obou reproduktorů).
- Vzhled se dá ladit do 22:30. Připomínky k náhledům pište do skupiny, přerenderování trvá asi 15 minut.
- Věta ke kroku 4 je v poznámkách upravená: skutečný senzor je o čtvrt kilometru dál na rohu U Reálky, kruh na vozovce
  je znázornění počítání, ne poloha senzoru.
