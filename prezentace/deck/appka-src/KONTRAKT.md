# Aplikace Světlo na míru · dohoda mezi částmi

Na aplikaci pracuje víc lidí a agentů najednou. Tenhle soubor říká, kdo vlastní které soubory a jak spolu části mluví. Zadání celé aplikace je v `prezentace/ZADANI-APPKA.md` (závazné pro obsah a čísla), jazyk světla v `prezentace/deck/ZADANI.md`.

## 1. Cíl

Aplikace jde před porotu hackathonu (zítra) a má pomoct vyhrát. Musí obstát ve třech situacích ze zadání: třicet vteřin u stolu, pět minut zvědavého úředníka, odborník na osvětlení. Rozhoduje kvalita toho, co je vidět, a poctivost čísel. Radši míň věcí dotažených než víc rozdělaných.

## 2. Složky a vlastníci

Každý soubor má jednoho vlastníka. **Cizí soubory neměň.** Když v nich něco potřebuješ, napiš to do závěrečné zprávy.

| Soubor | Co to je | Vlastník |
|---|---|---|
| `KONTRAKT.md`, `build.mjs`, `package.json`, `src/stav.js`, `css/00-zaklad.css`, `nastroje/` | společný základ | dohled |
| `../appka/index.html`, `src/main.js`, `src/mapa/**`, `src/cas.js`, `src/hledani.js`, `src/horni.js`, `css/20-*.css` | okno aplikace, 3D mapa, čas, hledání, horní lišta, najetí a klik | **mapa** |
| `src/pravidla.js`, `src/model.js`, `src/format.js`, `src/export.js`, `kontrola.mjs`, `API.md` | výpočty bez obrazovky a kontrola správnosti | **model** |
| `css/10-prvky.css`, `VZHLED.md` | společné prvky rozhraní a průvodce vzhledem | **vzhled** |
| `src/detail.js`, `css/30-detail.css`, `css/90-tisk.css` | detail ulice a jeho tisk na A4 | **detail** |
| `src/rozpis.js`, `css/40-rozpis.css` | tabulka ulic a stažení | **rozpis** |
| `src/pohled-model.js`, `css/50-model.css` | pohled Model | **pohled-model** |
| `src/pohled-mesto.js`, `css/60-mesto.css` | pohled Město | **pohled-mesto** |
| `zkousky/<část>.html`, `zkousky/<část>.js` | zkušební stránka části | ten, komu část patří |

Hotová aplikace se sestavuje do `../appka/` (`appka.js`, `appka.css`). Nic jiného v repu se nemění: ani `data/mapa.js`, `js/00-data.js`, `js/00-svetlo.js`, `css/00-tema.css`, `mapa3d-src/`, ani snímky prezentace.

## 3. Sestavení a zkoušení

Spouští se ze složky `prezentace/deck/appka-src` (závislosti jsou nainstalované, `npm install` nepouštěj).

```
node build.mjs                     # celá aplikace -> ../appka/appka.js a ../appka/appka.css
node build.mjs zkouska detail      # jen zkušební stránka části: zkousky/detail.js -> zkousky/_detail.js (+ zkousky/_appka.css)
node kontrola.mjs                  # kontrola správnosti čísel (oddíl 9 zadání)
node nastroje/prohlizec.mjs "file:///C:/Users/Honza/Desktop/hackathon-upol-2026/prezentace/deck/appka/index.html" --gpu --okno=1440x900 cekej:3000 foto:zkousky/foto/mapa.png
```

- Aplikace běží i po otevření ze souboru (`file://`), žádný server není potřeba. Data se načítají značkami `<script>` (`window.MAPA`, `window.DATA`).
- **Celou aplikaci (`node build.mjs`) sestavuje jen část mapa a dohled.** Ostatní části se vyvíjejí a zkoušejí na své zkušební stránce `zkousky/<část>.html` (načte data, `_appka.css` a `_<část>.js`) a do `src/main.js` je zapojí dohled.
- Na každou obrazovku, kterou uděláš, se **podívej** (nástroj `prohlizec.mjs` fotí, snímky si otevři) v oknech 1440 × 900 a 1920 × 1080. Opravuj, dokud to nevypadá opravdu dobře. Pro WebGL a měření výkonu vždy `--gpu`.
- Snímky a pomocné soubory dávej do `zkousky/foto/` (do repa nepatří).

## 4. Stav aplikace: `src/stav.js`

Jediný sdílený stav. Čti z `stav`, měň jen přes `nastav({…})`, na změny se přihlas `pri((stav, zmenene) => …)`.

| Klíč | Hodnoty |
|---|---|
| `cas` | hodina noci desetinně, 15 až 33 (33 = 9:00 ráno); hodina dne je `hodinaDne()` |
| `hraje`, `rychlost` | přehrávání noci; 1, 2, 4 |
| `den` | `pracovni`, `vikend`, `zapas` |
| `sport`, `zacatek` | večer zápasu: `hokej` nebo `fotbal`; začátek v hodinách |
| `rezim` | `naplno`, `plan`, `provoz`, `rozdil` |
| `pohled` | `mapa`, `rozpis`, `model`, `mesto` |
| `ulice` | klíč vybrané ulice (`format.klic(jméno)`), nebo `null` |
| `usek` | index úseku, na který se kliklo, nebo −1 |
| `senzor` | id vybraného senzoru, nebo `null` |
| `vrstvy` | `{ senzory, planovane, jistota, budovy, mista }` |
| `kapacita`, `rezerva`, `norma` | nastavení pravidla (výchozí 900, 20, false) |

Stav se sám zrcadlí do adresy. Vybrat ulici znamená `nastav({ ulice: klic })`; o přelet kamery a otevření detailu se postará mapa a detail samy, protože stav poslouchají.

## 5. Výpočty: `src/model.js` (část model)

Žádná jiná část nic nepočítá sama. Všechna čísla, rozpisy, věty a texty zdrojů dává model; části je jen kreslí. Přesné tvary popíše část model v `API.md`. Závazné jádro:

```js
import { vytvorModel } from './model.js';
const model = vytvorModel(window.MAPA, window.DATA);      // jednou při startu
model.nastav({ kapacita, rezerva, norma });               // přepočítá vše (do 200 ms), zvýší model.verze

model.useky                       // úseky z pripravData (mapa3d-src/src/data.js): i, t, druh, pruhy, jmeno, aut, zdroj, body, delka, cx, cy, hod…
model.ulice                       // ulice = všechny úseky stejného jména: { i, klic, jmeno, druh, pruhy, delka, jednosmerna, useky[], hlavni, aut, zdroj, pasmo }
model.ulicePodleKlice.get(klic)   // ulice podle klíče
model.uliceUseku[i]               // index ulice, do které úsek patří, nebo -1 (bez jména)

model.hodiny(usek, den)           // 24 čísel aut za hodinu; den 'pracovni' | 'vikend'
model.rozpisUseku(usek, den, zapas)   // { plan[24], provoz[24], trida }; zapas = { sport, zacatek } nebo nic
model.rozpisUlice(ulice, den, zapas)  // totéž pro ulici (podle nejrušnějšího úseku) + hod, vikendDopocitan
model.textura(den, zapas)         // Uint8Array(24 × N × 4) pro scénu: R plán, G podle provozu (jako pripravData().rozpis)
model.prepnuti(rozpis24)          // časy přepnutí tak, jak by se nahrály do lampy
model.veta(ulice, den)            // jedna věta o rozpisu
model.energieRoku(ulice)          // { hodin, plan, provoz } úspora v % proti svícení naplno
model.jistota(ulice)              // 'spolehlivy' | 'nejisty' | null
model.nejblizsiSenzory(ulice, 3)
model.rozdil(cas, den, zapas)     // km ulic, kde se rozpis v tu hodinu liší od plánu
model.mesto(den)                  // souhrn města
model.radkyTabulky(den)           // řádky pohledu Rozpis
model.csv(), model.json()         // stažení
```

Formátování čísel a textů (`src/format.js`): `cislo(13362)` → „13 362“ s nezlomitelnou mezerou, `zaokrouhli`, `cas(19)` → „19:00“, `procenta`, `klic(jmeno)`.

## 6. Jak se část zapojuje

Každá část obrazovky vyváží jednu funkci a kreslí jen do kontejneru, který dostane:

```js
export function pripojDetail(kontejner, app) { … }     // podobně pripojRozpis, pripojPohledModel, pripojPohledMesto
// app = { model, stav, nastav, pri, akce }
// akce.prelet(ulice | { x, y }, volby)   kamera přeletí (dodává mapa; na zkušební stránce prázdná funkce)
// akce.stahni(jmenoSouboru, obsah, typ)  nabídne soubor ke stažení
```

Část se sama přihlásí ke stavu (`app.pri`) a překreslí se, když se změní něco, co ukazuje (`ulice`, `cas`, `den`, `model.verze`…). Když není vidět, nic nepočítá ani nekreslí.

## 7. Vzhled

- Barvy a písmo jen z proměnných v `css/00-zaklad.css`. Žádná třetí barva, žádná zelená a červená pro dobře a špatně.
- Prvky rozhraní (panel, přepínač, tlačítko, pole, seznam, zaškrtávátko, velké číslo, popisek, tabulka, bublina, rozkliknutí) mají třídy `ap-…` v `css/10-prvky.css`; použij je, nevymýšlej vlastní varianty. Průvodce je ve `VZHLED.md`.
- Vlastní třídy části začínají její zkratkou (`de-` detail, `ro-` rozpis, `mo-` model, `me-` město, `ma-` mapa, `ca-` čas).
- Mapa je hrdina. Panely jí nesmí konkurovat: co nejmíň rámečků, text a světlo stojí ve tmě.
- Jas je údaj. Grafy se kreslí světlem (plochy a pruhy, které září), ne barevnými sloupečky.
- Čeština: nezlomitelné mezery u čísel a jednotek, desetinná čárka, `19:00`, rozsahy pomlčkou `16:15–7:15`.
- Kontrast textu aspoň 4,5 : 1, viditelné zaměření klávesnicí, `prefers-reduced-motion`.

## 8. Co se nesmí

- Vymyslet číslo. Co není v datech, v aplikaci není. Odhad modelu se nikdy neukazuje jako přesné číslo.
- Tvrdit, že aplikace řídí lampy nebo předpovídá v reálném čase. Dává rozpis, který je návrh pro město.
- Dotazy ven (CDN, písma, dlaždice, měření návštěvnosti). Jediná výjimka je `/api/ted`.
- Knihovny kromě three.js 0.170 a esbuild.
- Git. **Žádné commity, větve ani push; o to se stará dohled.**

## 9. Rozhodnutí uživatele (21. 11., 18:45)

- **Vzhled důsledně podle Applu.** Hlavním podkladem jsou Human Interface Guidelines; místní zrcadlo je v `C:/Users/Honza/.claude/skills/apple-design/references/` (rozcestník `topic-index.md`). Když si nejsi jistý, jak má prvek vypadat nebo se chovat, přečti si tam příslušný článek a nehádej.
- **Písmo je SF Pro.** Sada písem je v `css/00-zaklad.css`: na zařízeních Applu se bere ze systému, jinde nastoupí přibalený Inter (`appka/pisma/`). Jiná písma nepřidávej a nikde nenastavuj vlastní `font-family`.
- **Telefon je plnohodnotný cíl.** V prezentaci bude QR kód a porota si aplikaci otevře v ruce. Každá část musí fungovat na šířce 390 px a dotykem: dotykové cíle aspoň 44 × 44 px, bezpečné okraje (`--okraj-dole`, `--okraj-nahore`), výška okna `100dvh`, nic nesmí záviset na najetí myší. Zkoušej volbou `--telefon` v `nastroje/prohlizec.mjs` (akce `tuk`, `tahprst`, `stah`).

- **Ulice s více úseky.** Velké číslo i rozpis ulice jsou podle nejrušnějšího úseku (zadání 5.3). Detail k tomu ukáže i úsek, na který se kliklo (`stav.usek`, `model.uliceZUseku`), když se jeho číslo liší. Odkazy z prezentace na 17. listopadu míří na úsek u fakulty (`usek=3292`), aby čísla seděla se snímky (13 200 aut, −39,4 %).
- **Priority pro výhru** jsou v `PRIORITY.md` (až vznikne). Když soubor existuje, přečti si ho a řiď se jím.

## 10. Tenhle počítač (Windows)

- Python pouštěj jako `python -X utf8 …` (jinak spadne na české diakritice ve výpisu). `python3` tu není.
- V Bash nástroji nepiš zpětná lomítka před proměnnou (`"$A\\$B"` se pokazí). Cesty piš s běžnými lomítky: `C:/Users/…`.
- Prohlížeč bez okna pouštěj jen přes `nastroje/prohlizec.mjs` a nenechávej ho běžet déle, než je nutné; počítač má 7,6 GB paměti a pracuje na něm víc agentů naráz.
- Český komentář nahoře v každém souboru, české názvy v kódu jako ve zbytku repa.
