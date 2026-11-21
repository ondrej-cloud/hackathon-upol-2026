# Úvodní sekvence · zadání pro Dana

Stav 21. 11. 2026, 16:15. Navazuje na `prezentace/KOSTRA.md` (druhá verze) a nic z ní neruší. Říká, jak má úvod vypadat, jak ho postavit do webu a v jakém pořadí pracovat. Na konci je zpráva, kterou stačí vložit do Claude Code na počítači s Blenderem.

## 1. Co už víme

| Věc | Stav |
|---|---|
| Délka | 5 minut, potom 1–2 otázky. Úvod smí zabrat nejvýš 45 sekund. |
| Kdo mluví | Honza úvod, pak Ondra, technickou část Dan. |
| Kde | Aula PřF, 17. listopadu 12. Dva reproduktory vepředu, vzadu žádné. |
| Senzor z úvodu | profil 550 „03551.17.listopadu2“, roh 17. listopadu a U reálky, souřadnice 49.594445, 17.264594. Od fakulty asi 90 m (měřeno k bodu fakulty v OpenStreetMap). V provozu od 31. 8. 2024, dvě čidla, pro každý směr jedno. |
| Čísla z úvodu | 3:00 = 30 aut za hodinu, 15:00 = 1 032 (typický pracovní den, podzim 2026, stejný výpočet jako v `KOSTRA.md`). |
| Jak je senzor namontovaný | **Neověřeno.** Honza to zjistí při focení. Věta „leží v silnici“ platí jen tehdy, když je opravdu ve vozovce. |
| Světla v sále | Tma na úvod, polovina po rozsvícení lampy, naplno na konci. Povely jsou v `KOSTRA.md`. Jestli jdou světla stmívat a jestli jde aula zatemnit před denním světlem, se musí vyzkoušet na místě. |
| První video | Motor a záběry jsou dobré (3D město z dat, ulice, stoupání, tlumení podle hodin, stadion). Mění se vzhled, ulice (17. listopadu místo třídy Míru) a z videa se stávají kroky ve webu. |
| Písmo | SF Pro, bere se ze systému jako ve zbytku prezentace. |
| Úspora | Říká se „stovky tisíc korun ročně“ (0,3–0,6 mil. Kč). Do úvodu žádné koruny nepatří. |

## 2. Dvě myšlenky, na kterých úvod stojí

1. **Porota stojí na ulici.** Kamera je ve výšce očí na chodníku před fakultou. Honza mluví ve druhé osobě: „Stojíte na třídě 17. listopadu.“
2. **Plátno svítí do sálu.** V tmavé aule je plátno jediný zdroj světla. Když po něm přejedou světlomety, přejedou i po tvářích poroty. Jas obrazu je proto součást režie, ne náhoda.

Vzhled: **noční město jako model na stole.** Jednoduché měkké tvary, teplé světlo lamp, mělká hloubka ostrosti, pomalý pohyb.

## 3. Jak to postavit

- **Obraz z Blenderu, text z webu.** Blender vyrenderuje jen obraz bez jediného písmene. Všechny texty, čísla, počítadlo a hodiny kreslí HTML nad videem, v písmu a barvách prezentace. Čísla tak jdou opravit bez nového renderu.
- **Kroky na klávesu, ne jedno video.** Úvod je snímek v `prezentace/deck/` se sedmi kroky. Každý krok přehraje svůj úsek a zastaví se na posledním snímku, dokud Honza neklikne. Mezi kroky nesmí probliknout černá ani poskočit obraz.
- **Jeden nepřerušený záběr.** Poslední snímek úseku je první snímek dalšího. Kamera nikde nestřihne.
- **Přechod do mapy města.** Blender skončí stoupáním do tmavého nebe, skoro do černé. Ze stejné tmy začne 3D mapa města z prvního videa. Střih v černé není vidět.
- **Zvuk zvlášť.** Video je bez zvuku. Zvuk průjezdu je samostatný soubor, který jde jedním přepínačem vypnout.

Technické hodnoty: 1920 × 1080, 30 snímků za sekundu, H.264, celkem do 40 MB. Nic se nenačítá z internetu, všechno je v repu.

## 4. Záběry a scénář

Před začátkem zazní „Zhasněte, prosím“ a sál zhasne. Každý řádek je jedno kliknutí.

| Krok | Na plátně | Honza říká | Sál a zvuk |
|---|---|---|---|
| 1 | Černá. Text „Olomouc, 3:00“. | „Jsou tři ráno. Stojíte na třídě 17. listopadu, sto metrů odsud.“ | tma, ticho |
| 2 | Z černé vystoupí ulice před fakultou. Lampy svítí, nikde nikdo. Kamera se sotva znatelně blíží. | „Tahle budova. Tahle ulice.“ Pak 3 sekundy mlčí. | tma |
| 3 | Zleva doprava projede těsně kolem kamery jedno auto. Světlomety na vteřinu zalijí obraz. | „Jedno auto.“ | zvuk průjezdu zleva doprava, světlo z plátna přejede po sále |
| 4 | Kamera klesne k vozovce. V místě, kudy auto projelo, se na asfaltu rozběhne měkký bílý kruh. | „V silnici leží senzor a právě ho napočítal. Ve tři ráno jich projede třicet za hodinu.“ | tma |
| 5 | Zrychlený den. Hodiny běží od 3:00 do 15:00, světel přibývá do souvislého proudu, počítadlo vyběhne z 30 na 1 032. Nejjasnější místo celého úvodu. | „Ve tři odpoledne přes tisíc.“ | sál se rozjasní jen od plátna |
| 6 | Zpátky noc, prázdná ulice. Kamera vystoupá podél stožáru k lampě. | „Lampa neví, kolik aut pod ní jede. Svítí podle hodin.“ | tma |
| 7 | Kamera stoupá dál nad střechy a přejde do mapy města. Hodiny běží večerem a ulice se tlumí jedna po druhé, každá jindy. | „My jsme ty dva seznámili.“ | tma |

Potom přijde hotový titulní snímek: lampa se rozsvítí, sál jde na polovinu a Honza představí tým.

Poznámky ke krokům:

- **Krok 4:** kruh je znázornění dat, skutečný senzor nesvítí. Pokud senzor není ve vozovce, kruh se rozběhne tam, kde senzor doopravdy je, a věta se upraví.
- **Krok 5:** počet světel v každé hodině odpovídá skutečnému hodinovému průběhu ze senzoru. Přes den jsou lampy zhasnuté, protože se spínají podle hodin. Kdyby denní světlo v Blenderu nevypadalo dobře, zůstane noc a den vyjádří jen hustota světel a počítadlo.
- **Krok 7:** ulice se nesmí ztlumit všechny naráz. Právě rozdíl mezi ulicemi je náš projekt.
- **Lampa nikdy nereaguje na jednotlivé auto.** Vypadalo by to jako čidlo pohybu, a to neslibujeme.

## 5. Čistý vzhled

- **Jedna myšlenka na krok, nejvýš sedm slov na plátně.**
- **Barvy jen z `prezentace/deck/css/00-tema.css`.** Teplá barva patří světlu lamp, bílá datům (senzor, počítadlo, hodiny). Žádná třetí barva.
- **Pryč s technickými ozdobami:** rámečky v rozích, drobné strojové popisky, panely se vzorci, drátěné plochy.
- **Velké písmo.** Věty aspoň 64 px, hlavní číslo aspoň 160 px. Drobný smí být jen zdroj.
- **Čistá černá jen v kroku 1.** Potom je noc tmavě modrá a tvary jsou vidět.
- **Realismus tam, kde se vyplatí:** světlo lampy, mlžný kužel pod ní, odlesk na mokrém asfaltu, rozostřené pozadí. Budovy jsou kvádry se zaoblenými hranami a mřížkou svítících oken.
- **Fakulta jen tak, aby byla poznat:** hmota budovy a vchod podle Honzových fotek. Víc ne.
- **Pomalý plynulý pohyb.** Žádné otřesy kamery a žádné blikání. Jas se mění nejrychleji během jedné sekundy.
- **Důležité věci drž ve střední části obrazu.** Okraje může projektor oříznout.
- **Žádné čitelné značky aut, loga ani tváře.**

Rychlá zkouška: zmenši okno na čtvrtinu. Co nejde přečíst, je moc malé.

## 6. Jak z poroty udělat součást

| Kdy | Co se stane |
|---|---|
| krok 1 | Honza mluví ve druhé osobě a porota „stojí“ na ulici. |
| krok 2 | Tři sekundy ticha. Prázdnou ulici porota zažije, místo aby o ní slyšela číslo. |
| krok 3 | Světlo a zvuk auta projdou sálem. |
| titul | Lampa na plátně se rozsvítí a s ní sál. |
| 1:30 | „Před chvílí jsme tu ubrali čtvrtinu světla. Kdo si všiml?“ |
| 3:50 | Živé číslo ze senzoru před budovou. |
| konec | „Teď se tu něco děje, tak svítíme naplno. Ptejte se.“ |

Aby ticho v kroku 2 nevypadalo jako zaseknutý počítač, musí se v obraze něco jemně hýbat, třeba mlha pod lampou.

## 7. Zvuk

**Ano, ale jen v kroku 3 a jen když se vyzkouší v aule.**

- Je to skutečná nahrávka průjezdu z 17. listopadu, kterou Honza natočí večer.
- Zvuk jde zleva doprava a je sladěný se světlem na plátně. Začíná tiše a dutě, vrcholí při průjezdu a ztrácí se.
- V aule se musí ověřit, že reproduktory hrají každý svůj kanál. Kdyby hrály oba totéž, zůstane jen změna hlasitosti, a i to stačí.
- Pod řečí žádný zvuk ani hudba.
- Na počítači, ze kterého se promítá, vypnout oznámení a systémové zvuky.
- Když se zkouška v aule nestihne, zvuk se vypne. Úvod musí fungovat i potichu.

## 8. Pořadí práce a záchranná síť

Nejdřív to, co bude fungovat určitě, potom to hezké.

| Stupeň | Co to je | Kdy má být hotovo |
|---|---|---|
| C, jistota | Sedm kroků ve webu jen z černé plochy, textů, světelných skvrn, počítadla a hodin. Bez Blenderu. | dnes do 17:30 |
| B, dobré | Totéž s přebarveným záběrem ulice a města z prvního videa. | dnes do 19:30 |
| A, cíl | Záběry z Blenderu podle tabulky v části 4. | dnes do 22:30 |

- Stupeň C jde hned do repa, aby Honza mohl zkoušet text a Ondra navázat titul.
- **Před plným renderem pošli do skupiny čtyři statické snímky** (kroky 2, 3, 5 a 6). Renderuje se až po schválení.
- Uzávěrka vzhledu je dnes ve 22:30. V neděli ráno už jen opravy a zkoušky.
- Hotový úvod nahraj i jako jedno video pro případ, že by se prezentace v aule sekala.

## 9. Kontrola před odevzdáním

- [ ] Všech sedm kroků jde proklikat tam i zpět bez probliknutí.
- [ ] Běží to bez internetu a na počítači, ze kterého se bude promítat.
- [ ] Počítadlo končí na 1 032 a hodiny na 15:00.
- [ ] V obraze není žádný vypálený text.
- [ ] Lampy v obraze nikdy nezhasnou v noci a nikdy nereagují na jedno auto.
- [ ] V kroku 7 se ulice tlumí postupně.
- [ ] Zvuk jde vypnout jedním přepínačem.
- [ ] Poznámky řečníka u snímku obsahují Honzovy věty a povely pro světla.
- [ ] Existuje záložní video.

## 10. Zpráva pro Claude Code na počítači s Blenderem

```text
Stavíme úvodní sekvenci prezentace „Světlo na míru“ pro hackathon. Odevzdání je v neděli ve 12:00,
vzhled se uzavírá dnes ve 22:30.

Nejdřív si přečti:
- prezentace/ZADANI-ANIMACE.md (tohle zadání, je závazné)
- prezentace/KOSTRA.md (scénář celé prezentace a povely pro světla)
- prezentace/deck/README.md (jak se staví snímek a jak fungují kroky)
- prezentace/deck/css/00-tema.css a slajdy/01-titul.html (barvy, písmo, titul, na který úvod navazuje)
- KONTEXT.md, část 4 (co se v prezentaci nesmí tvrdit)
- fotky ulice a fakulty ve složce prezentace/foto/, až tam budou

Úkol: postav úvod jako nový snímek v prezentace/deck/ se sedmi kroky podle části 4 zadání.

Postup:
1. Nejdřív stupeň C z části 8: kroky jen z HTML, CSS a canvasu, bez Blenderu. Ověř, že jdou proklikat,
   a nech mě to potvrdit.
2. Potom scéna v Blenderu skriptem v Pythonu, spouštěná bez okna. Zjisti si verzi Blenderu a podle ní
   si ověř názvy v jeho API, nehádej je. Scéna: ulice před fakultou v noci, lampy, mokrý asfalt,
   budovy jako zaoblené kvádry se svítícími okny, jedno auto, kamera podle části 4.
3. Vyrenderuj v malém rozlišení čtyři statické snímky (kroky 2, 3, 5 a 6), ulož je do
   prezentace/video/nahledy/ a zastav se. Pokračuj až po mém schválení.
4. Po schválení vyrenderuj celou sekvenci (1920 × 1080, 30 snímků za sekundu, bez textu a bez zvuku),
   zakóduj ji do H.264 a napoj na kroky snímku. Mezi kroky nesmí probliknout černá.
5. Texty, počítadlo a hodiny kresli v HTML nad videem. Hodinový průběh aut vezmi ze stejného výpočtu,
   ze kterého jsou čísla 30 a 1 032 v KOSTRA.md.
6. Projdi kontrolní seznam v části 9 a u každého bodu napiš, jak jsi ho ověřil. Výsledek si prohlédni
   na snímcích vytažených z videa, nevěř tomu naslepo.

Pravidla:
- Pravidla vzhledu z části 5 platí bez výjimek. Když se něco nestíhá, uber detail, ne pravidlo.
- Nic nestahuj z internetu za běhu prezentace. Všechno musí být v repu.
- Neměň ostatní snímky ani společné soubory prezentace bez domluvy s Ondrou.
- Když si nejsi jistý faktem (poloha senzoru, čísla), zeptej se, nevymýšlej.
- Průběžně říkej, co je hotové a co ne. Po každém stupni commitni do vlastní větve.
```
