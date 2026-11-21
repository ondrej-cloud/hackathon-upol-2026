# Úvod (snímek 00): video, náhledy a záloha

Obraz úvodu je jedno video bez textu, render 3D scény ulice před fakultou (Dan). Texty, hodiny a počítadlo nad ním
kreslí snímek `deck/slajdy/00-uvod.html`. Stav 21. 11. ve 23:00: části A a B podle zadání `ZADANI-ANIMACE-2.md`, část C v úpravě D (senzor a řez jsou nakreslené před fakultou, bez jízdy ulicí; důvod a rozdíly jsou níž).

## Co je kde

| soubor | co to je |
|---|---|
| `deck/media/uvod.mp4` | obraz úvodu: 1920 × 1080, 30 sn./s, H.264, 40,0 MB, 84,0 s, bez zvuku a bez textu |
| `deck/js/s00-uvod.js` | kroky, texty, hodiny, počítadlo a zvuk průjezdu; tabulka `VIDEO` říká, který úsek videa patří ke kterému kroku |
| `video/uvod-zalozni.mp4` | celý úvod i s texty jako jedno video (53,1 s, 20,5 MB), kdyby se prezentace v aule sekala |
| `video/nahledy/` | snímky kroků 2–7 z videa, s texty i bez (`prehled.jpg` = všech šest); `A_krok7_*`, `B_krok3_*` a `D_krok4_*` jsou kontrolní snímky částí A, B a kroku 4 v úpravě D |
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
| 4 | 6 s | 8 s | 29–43 s | kamera klesne od obrubníku nízko nad vozovku (2,3 s), vozovka se před ní otevře v řezu, kamera klesne do řezu, auto přejede senzor ve 4,4 s, bílý pulz, kruh, „30 aut za hodinu“ |
| 5 | 8 s | 6 s | 43–57 s | den zrychleně u řezu před fakultou, 3:00 → 15:00, senzory svítí klidně, počítadlo 30 → 1 032 |
| 6 | 6 s | 8 s | 57–71 s | zpět do noci (hodiny doběhnou za 3,6 s), řez se zavře, výstup k lampě před fakultou, „100 %“ |
| 7 | 9 s | 4 s | 71–84 s | hodiny zpět na 17:00, klidný odlet od lampy nad město (7,2 s), do 23:30 se ulice tlumí |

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

### D. Senzor před fakultou (úprava části C z 21. 11. večer)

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
