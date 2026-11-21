# Vzhled aplikace · závazná pravidla pro obrazovky

Vzor je Apple: Human Interface Guidelines (místní zrcadlo `~/.claude/skills/apple-design/references/`), doplněné postupy z Map, Počasí, Windy, Ventusky, kepler.gl, Linear, Vercel Geist a Primer. Na počítači platí velikosti macOS (text ovládání 13 px, cíl 28 px), na dotyku a telefonu velikosti iOS (text 15–17 px, cíl 44 × 44 px). Prvky jsou v `css/10-prvky.css` (seznam tříd je nahoře v souboru) a přepínají se na dotyk samy (`pointer: coarse`, `max-width: 640px`). Ukázka všeho: `zkousky/prvky.html` (aplikace) a `zkousky/prvky.html#katalog`. Vlastní variantu prvku nedělej; co chybí, napiš části vzhled.

## 1. Základ

**Písmo** SF Pro (jinde Inter), čísla vždy tabulkovými číslicemi. V jednom panelu nejvýš tři velikosti textu a čísla. Lehké řezy (pod 400) jen u písma nad 20 px.

| Role | Počítač | Telefon | Řez, prostrkání | Třída |
|---|---|---|---|---|
| jméno ulice v detailu | 28 px | 26 px | 700, −0,018 em | `.ap-nadpis.ap-velky` |
| nadpis panelu nebo pohledu | 22 px | 22 px | 700, −0,012 em | `.ap-nadpis` |
| velké číslo | 56 px | 48 px | 650, −0,022 em, výška řádku 1 | `.ap-cislo` |
| střední a malé číslo | 32 a 22 px | 30 a 22 px | 650 | `.ap-stredni`, `.ap-maly` |
| úvodní věta pohledu | 17 px | 17 px | 400, `--text2` | (vlastní třída části) |
| text, řádky, věta pod grafem | 13 px | 15 px | 400–500 | `.ap-radek`, `.ap-podnadpis` |
| ovládání (tlačítka, segmenty) | 13 px | 15 px (segmenty 13) | 500 | `.ap-tlacitko`, `.ap-prepinac` |
| popisek u čísla a grafu | 12 px | 13 px | 500, `--text3` | `.ap-popisek` |
| nadpis oddílu | 11 px verzálky | 12 px | 600, +0,05 em, `--text3` | `.ap-sekce-nadpis` |
| osy grafů, zdroj mapy | 11 px | 11 px | 500, `--text3` | — |

Nic menšího než 11 px. Verzálky jen v nadpisu oddílu.

**Barva textu**: `--text` hlavní, `--text2` vedlejší, `--text3` popisky (kontrast 6 : 1 na panelu). `--plan-tlumena` (3,5 : 1) a `--svetlo-tlumene` (4,8 : 1) nikdy na text, jen na čáry, osy a plochy. Teplá a studená barva textu jen tam, kde nese význam (podle provozu, plán města), ne pro ozdobu.

**Rozměry**: mřížka 4 px; odstupy 4, 8, 12, 16, 20, 24, 32. Panely 20 px od kraje okna, mezi sebou 12 px. Zaoblení do sebe: panel 14 → skupina a pole 10 → segment, tlačítko a položka 8. Vlasové linky 1 px `--ap-hrana` (bílá 10 %), žádné stíny ani záře kolem rámečků. Sklo nad mapou: `--plocha-pruhledna` + rozmazání 40 px (Mapy mají 50 px); velká tabulka a dlouhé čtení `.ap-plny`.

**Pohyb** (animuj jen `transform` a `opacity`, nikdy `transition: all`):

| Co | Délka | Křivka |
|---|---|---|
| najetí myší | rozsvítí se hned, zhasne za 150 ms | ease |
| přepnutí segmentu, vypínač | jezdec 300 ms, barva 240 ms | `--ap-pruzne` (0.32, 0.72, 0, 1) |
| panel vyjede / zavře se | 320 ms posun 24 px + průhlednost / 200 ms | `--ven` / `--plynule` |
| list na telefonu | 420 ms | `--ap-pruzne` |
| obsah panelu při změně ulice | prolnutí 150 ms, panel se nehýbe | ease |
| čísla při změně (ne při přehrávání) | doběhnou za 400 ms | ease-out |
| změna režimu na mapě | světlo se prolne za 400 ms | `--plynule` |
| přelet kamery | 1,5–3,5 s podle vzdálenosti | `--plynule` |

Co spustí klávesa opakovaně (šipky času, `1`–`4`), proběhne hned, bez animace. Při `prefers-reduced-motion` všechno skočí, přelet kamery je střih s prolnutím 200 ms. Pohyb musí jít přerušit (klik během přeletu ho zastaví).

**Ikony**: vložené SVG, `viewBox="0 0 24 24"`, čára 1,75, kulaté konce, 16 px na počítači, 20 px na dotyku; barvu dědí. Hotové tvary jsou v `zkousky/prvky.html` (lupa, křížek, přehrát, zastavit, stáhnout, odkaz, tisk, plus, minus, celé město, vrstvy, upozornění, špendlík).

## 2. Rozložení na počítači (1440 × 900 a 1920 × 1080)

Mapa je hrdina: aspoň polovina šířky okna zůstane volná mapa i s otevřeným detailem a pohledem. Nahoře vlevo název (15 px, 650) a hledání; nahoře vpravo přepínač režimu; pod názvem přepínač pohledů; vlevo dole vrstvy; dole lišta času; vpravo detail přes celou výšku od 72 px dolů. Lišta času končí 12 px před detailem. Zdroj mapy „mapa © přispěvatelé OpenStreetMap“ 11 px `--text3` vpravo dole nad lištou času, tlačítka mapy `.ap-sloupek` nad ním. Na šířce od 1800 px zvětší vrstva rozhraní všechno o 12,5 % (`zoom: 1.125`, část mapa), aby to bylo čitelné z projektoru.

## 3. Horní lišta, hledání a přepínač režimu

- **Hledání** `.ap-hledani.ap-plovouci`, 300 × 36 px, zástupný text „Hledat ulici“, vpravo `.ap-klavesa` „/“ (zmizí při psaní). Výsledky hned při psaní, bez ohledu na diakritiku, v `.ap-panel` 6 px pod polem, stejně široké, nejvýš 8 řádků. Shoda tučně (`<mark>`), vpravo druh ulice. První výsledek je předvybraný, takže Enter funguje hned; ↑ ↓ vybírá, Enter přeletí a otevře detail, Esc zavře seznam a druhé Esc vymaže pole. Bez shody `.ap-seznam-prazdny`: „Žádná ulice se nejmenuje „…“.“
- **Režim** `.ap-prepinac.ap-plovouci`, čtyři stejně široké segmenty Naplno · Plán města · Podle provozu · Rozdíl (klávesy 1–4). „Plán města“ má `data-svetlo="studene"`, „Podle provozu“ `data-svetlo="teple"`: jezdec i text se obarví světlem režimu. Popisky se při výběru nemění řezem ani šířkou. Pod přepínačem jen v režimu Rozdíl jeden řádek `.ap-popisek` zarovnaný vpravo: „teď se liší … km ulic“ (číslo z `model.rozdil`, tabulkové).
- **Pohledy** Mapa · Rozpis · Model · Město: `.ap-prepinac.ap-plovouci`. Přepínač nikdy nenatahuj na šířku menší, než potřebuje nejdelší popisek.

## 4. Lišta času

`.ap-panel` dole, výška 72 px, vnitřní okraj 14 px 20 px 14 px 16 px, prvky v řadě s mezerou 18 px:
- `.ap-ikona.ap-velka` přehrát a zastavit (40 px, mezerník), ikona se mění bez animace.
- Čas `.ap-cislo.ap-stredni` (32 px, tabulkové číslice, šířka se při změně nehne), pod ním `.ap-popisek` „lampy svítí 16:15–7:15“.
- **Osa** (část čas, třídy `ca-`): kolejnice 4 px `--linka2`, zaoblená; úsek, kdy lampy svítí, je na ní zakreslený světlem `--svetlo-tlumene`, tma mimo něj. Jezdec bílý kruh 18 px, při tažení 1,15×. Svislé značky po třech hodinách (1 × 6 px `--text3`, půlnoc 1 × 10 px), popisky 11 px pod osou. Najetí na osu ukáže tenkou svislou čáru a čas nad ní 11 px (náhled, kam skočíš); klik skočí, tažení jede plynule. Čas se zobrazuje i počítá zaokrouhlený na čtvrthodinu jednou funkcí, aby popisek a mapa nikdy neukazovaly něco jiného. Šipky ±15 min, se Shiftem ±1 h, Home 15:00, End 9:00. Celá lišta je cíl myši aspoň 26 px vysoký.
- Přehrávání: noc za 20 s, jezdec jede rovnoměrně (bez křivky), na konci zastaví na 9:00. Rychlost `.ap-prepinac.ap-maly` 1× 2× 4×, druh dne `.ap-prepinac.ap-maly` Pracovní · Víkend · Zápas, „Dnes večer“ `.ap-tlacitko.ap-male`.

## 5. Panel detailu ulice

`.ap-panel.ap-vyjizdi-vpravo` 384 px široký (od 1800 px 400 px), `top: 72px; bottom: 20px`. Klik na jinou ulici panel nezavírá ani znovu nevysouvá, jen prolne obsah. Zavírá křížek `.ap-ikona.ap-kulata` (30 px, vpravo nahoře, jako karty v Mapách) a Esc. Zaměření po otevření jde na nadpis, po zavření zpátky na mapu.
1. Hlavička `.ap-panel-hlava`: `.ap-nadpis.ap-velky` (nejvýš dva řádky), `.ap-podnadpis` „hlavní · 4 pruhy · … km · jednosměrná“. Po odrolování se nahoře přilepí zúžená hlavička: jméno 15 px 600 a vlasová linka.
2. Číslo: `.ap-cislo` „13 200“, pod ním 15 px `--text2` „aut za pracovní den“, pod tím zdroj `.ap-popisek` se značkou: měřeno `.ap-cara` plná, odhad `.ap-cara.ap-prerusovana` (stejně jako ostrá a měkká čára na mapě). Odhad: `.ap-cislo.ap-odhad` „asi 4 200“ a hned pod ním 15 px „nejspíš 2 300–6 300“. Případně popisek „podle nejrušnějšího úseku“.
3. Graf dne: celá šířka panelu × 120 px. Plocha ze světla (teplý přechod shora dolů do tmy), obrys 1,5 px `--svetlo-jadro`. Hranice 15 a 45 % jako přerušované čáry 1 px `--plan-tlumena`, popisky vpravo 11 px. Nastavený čas: svislá čára 1 px `--text` a bod 6 px. Celá plocha grafu je cíl myši: svislá čára a nad ní „19:00 · 550 aut“. Víkend: pracovní den slabě, čára 1 px s průhledností 35 %. Popisky osy jen 0, 6, 12, 18.
4. Rozpis: dva `.ap-rozpis-pruh` (12 px vysoké, popisky ve sloupci 96 px, pruh začíná ve 12:00, aby noc byla v jednom kuse), pod nimi osa 11 px; nastavený čas svislou čarou přes oba. Věta pod tím 13 px `--text2`, nejvýš dva řádky.
5. Časy přepnutí v `.ap-skupina` po řádcích `.ap-radek` (čas vlevo, výkon vpravo).
6. Energie: dvě `.ap-cislo.ap-maly` vedle sebe, plán `.ap-studene`, podle provozu `.ap-jadro`, pod nimi `.ap-popisek` „proti svícení naplno“.
7. Jistota a nejbližší měření: `.ap-skupina`, vysvětlení v `.ap-rozklik`.
8. Pata `.ap-panel-pata`: „Odkaz“ `.ap-tiche` (po kliknutí na 1,5 s „Zkopírováno“), tisk `.ap-ikona`, „Rozpis CSV“ `.ap-tlacitko`.
Úsek beze jména: nadpis „Ulice bez jména“, zbytek stejně. Výpočet delší než 150 ms: `.ap-kostra` přesně v rozměrech výsledku, nikdy točící kolečko.

## 6. Tabulka rozpisu

Pohled Rozpis: `.ap-panel.ap-plny.ap-vyjizdi-vlevo`, vlevo 20 px, nahoře 72 px, dole 20 px, šířka 760–1000 px (na 1440 nech vpravo aspoň 400 px mapy nebo detail). Nahoře `.ap-nadpis` „Rozpis pro lampy“, `.ap-podnadpis` „742 ulic“, řádek filtrů: hledání `.ap-pole.ap-male` 200 px a filtry jako přepínací `.ap-tlacitko.ap-male` s `aria-pressed`; vpravo jediná `.ap-hlavni` „Stáhnout CSV“ a vedle `.ap-tiche` „JSON“.
- `.ap-tabulka`: řádek 36 px, text 13 px, hlavička 12 px 500 `--text3` přilepená nahoře, žádné pruhování, jen vlasové linky. Krajní buňky mají 20 px, aby text lícoval s nadpisem panelu.
- Čísla vpravo (`.ap-c`), hlavička nad nimi taky vpravo, stejná přesnost v celém sloupci. Odhad `.ap-odhad` ve tvaru „2 300–6 300“. Zdroj a intenzita slovem `--text2`, žádné barevné štítky. Rozpis `.ap-rozpis-pruh` 120 × 10 px.
- Řazení: klik na hlavičku; čísla začínají sestupně, text vzestupně, druhý klik obrátí. Vždy je seřazený právě jeden sloupec (`aria-sort`), žádný stav „neseřazeno“. Šipka u neseřazeného sloupce se ukáže jen při najetí.
- Vykresluj jen viditelné řádky ± 10 (pevná výška `--ap-radek-vyska`). Klik na řádek ho vybere (`aria-selected`), mapa přeletí, otevře se detail; ↑ ↓ posouvá výběr, Enter otevře.
- Pod tabulkou `.ap-popisek` „zobrazeno … z 742 ulic“ a poctivá poznámka o pasportu. Prázdný výsledek: `.ap-prazdne` „Žádná ulice neodpovídá filtrům“ a tlačítko „Zrušit filtry“.

## 7. Bublina na mapě

`.ap-bublina` se ukáže hned při najetí na ulici (prolnutí 120 ms jen poprvé, při přejíždění mezi ulicemi se jen mění text) a zmizí 100 ms po opuštění. Pozici dává skript přes `--x` a `--y` (ne `left` a `top`): 14 px nad kurzorem, u horního okraje `.ap-pod`, vodorovně držet 12 px od krajů okna. Obsah: jméno `.ap-bublina-nadpis`, nejvýš dva `.ap-radek` (aut za den, lampy teď v barvě režimu). Kurzor nad ulicí `pointer`, nad mapou `grab`, při tažení `grabbing`. Na dotyku bublina není: klepnutí rovnou vybere ulici.

## 8. Pohledy Model a Město

Stejný levý panel jako Rozpis (sklo stačí, šířka 560–640 px, roluje `.ap-panel-telo`). Nahoře `.ap-nadpis` a jedna věta 17 px `--text2`, pak obraz nebo čísla, podrobnosti až v `.ap-rozklik`. Graf má nad sebou nadpis, který říká závěr („Podle provozu ubíráme dřív než plán“), ne téma. Tři kroky modelu a tři čísla města vedle sebe: `.ap-cislo.ap-stredni` + `.ap-popisek`, mezi sloupci 24 px, bez rámečků. „2,5 milionu korun ročně“ `.ap-cislo.ap-jadro`, pod ním zdroj `.ap-popisek`. Tabulky `.ap-tabulka`, grafy podle bodu 5.3: světlo místo sloupců, mřížka nejvýš tři slabé linky.

## 9. Telefon (šířka 390 px, QR kód z prezentace)

- **Okno**: `viewport-fit=cover`, mapa až pod stavový řádek. Bezpečné okraje `--okraj-nahore` a `--okraj-dole` (`env(safe-area-inset-*)`); nic klikacího v nich.
- **Nahoře** jen přepínač režimu `.ap-prepinac.ap-plovouci` přes šířku (12 px od krajů, 10 px pod výřezem) s krátkými popisky Naplno · Plán · Provoz · Rozdíl. Vpravo pod ním `.ap-sloupek` jen se „Celé město“ a „Vrstvy“ (vrstvy otevřou list); tlačítka plus a minus na telefonu nejsou, přibližuje se prsty.
- **List zdola** `.ap-list` je vždy na obrazovce a nese všechno ostatní. Zarážky: `mala` = 148 px + domovský proužek (úchyt, řádek času: přehrát 52 px, čas 30 px, posuvník přes zbytek; pod tím hledání 44 px), `stredni` = 52 % výšky (hlavička ulice, číslo, rozpis), `velka` = celá výška bez výřezu (celý detail). Úchyt `.ap-uchop` 36 × 5 px; klepnutí přepne zarážku, tažení prstem: skript dá `.je-tazeny` a `--tah`, po puštění dojede na nejbližší zarážku, švihnutí rychlejší než 0,5 px/ms na další. Obsah roluje jen ve `velka`. Výběr ulice → `stredni`; křížek → `mala`; klepnutí do hledání → `velka` a klávesnice.
- **Dosah palce**: všechno časté (přehrát, čas, hledání, detail) je v dolní polovině; nahoře jen režim.
- **Cíle** aspoň 44 × 44 px a 8 px od sebe (třídy to dělají samy), pole 17 px, jinak Safari při psaní přiblíží stránku.
- **Gesta na mapě**: jeden prst posun, dva prsty sevření přiblížení a otáčení, tažení dvěma prsty svisle náklon, dvojité klepnutí přiblíží, klepnutí dvěma prsty oddálí, klepnutí na ulici vybere. Plátno má `touch-action: none`, nic dalšího se gesty neovládá.
- **Schová se**: nápovědy kláves, bublina, panel vrstev (je za tlačítkem), řádek „teď se liší …“ (je v listu pod časem), rychlost přehrávání a druh dne (jsou v listu ve `velka` pod nadpisem „Noc“).
- **Pohledy** na telefonu: když není vybraná ulice, list ve `stredni` ukáže pod hledáním řádky `.ap-seznam` „Rozpis pro lampy ›“, „Model ›“, „Město ›“; otevřou se ve `velka`. Rozpis je seznam ulic (jméno, pruh noci, auta), ne tabulka, a tlačítko „Stáhnout CSV“.
- **Na šířku** (výška pod 500 px): list se změní na levý panel 360 px přes celou výšku.

## 10. Podle čeho se pozná, že je to o třídu výš

- Nic neposkočí: čísla mají tabulkové číslice a pevnou šířku, panely pevnou šířku, segment se při výběru nezmění, obsah se prolíná na místě.
- Každé číslo má hned u sebe, odkud je, slovem i čarou (plná měřeno, přerušovaná odhad), a odhad je vždy „asi“ nebo pásmo.
- Jedna hlavní akce na obrazovce, světlá; ostatní tiché.
- Najetí se rozsvítí okamžitě a zhasíná pomalu; stisk zmáčkne prvek na 0,97.
- Zaoblení do sebe (14 → 10 → 8), vlasové linky, žádný stín, mřížka po 4 px.
- Klávesnice zvládne všechno, zaměření je vidět, Esc zavře vždy to nejvyšší.
- Načítání neproblikne: kostra až po 150 ms, mapa se při startu rozsvítí ze tmy za 600 ms, jako by naběhly lampy.
- Prázdný stav je věta a akce, ne prázdné místo.
- Česká typografie: nezlomitelné mezery, pomlčka v rozsahu, 19:00.

## 11. Čemu se vyhnout

- Třetí barva, zelená a červená, barevné štítky a odznaky, přechod barev v písmu, stíny a záře kolem rámečků.
- Točící kolečko, skákající rozložení, animace delší než 400 ms v rozhraní, odskakování a zvětšení nad 1,05.
- Výchozí vzhled prohlížeče (select, range, checkbox, posuvník); `transition: all`.
- Natahování přepínače do úzkého místa; tlačítka přes celou šířku na počítači; okna přes mapu.
- Tučné všechno; víc než tři velikosti v jednom panelu; verzálky jinde než v nadpisu oddílu; lehký řez v malém textu.
- Odstavce vysvětlování v hlavním pohledu; bublina s návodem.
- Řídké sklo nad jasným světlem: pod textem vždy aspoň `--plocha-pruhledna`.

## 12. Co z HIG na webu nepoužíváme

Dynamic Type (platí jen zvětšení v prohlížeči), haptika, SF Symbols (vlastní SVG stejné tloušťky), lom a odlesky Liquid Glass (jen rozmazání a sytost), vibrancy (pevné barvy se změřeným kontrastem), zmenšování velkého nadpisu při rolování, systémové kontextové nabídky, pružinová fyzika (nahrazuje ji křivka 0.32, 0.72, 0, 1), světlý vzhled (aplikace je jen tmavá, což HIG připouští pro aplikace, kde jde o obraz; tisk má vlastní světlý styl).
