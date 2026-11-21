# Zdroj úvodního videa (3D scéna)

Scéna, ze které je vyrenderované `deck/media/uvod.mp4` (úvod, snímek 00). Je tu proto, aby šlo video přerenderovat i na jiném
počítači. Stav odpovídá videu z 21. 11. ve 22:50: části A a B zadání `ZADANI-ANIMACE-2.md` a část C v úpravě D
(senzor a řez vozovky jsou nakreslené před fakultou, bez jízdy ulicí; důvod je v `../README.md`). Zdroj části C s jízdou
ke skutečnému senzoru je v této složce v zápisu `dfc3fb6`.

Scéna je psaná v three.js (verze 0.170) s vlastními shadery. Snímky kreslí Chrome bez okna na grafické kartě, ffmpeg z nich
skládá video. Všechno je čistá funkce času filmu, takže dva rendery téhož času dají stejný obraz.

## Co je potřeba

- Node.js 22 (zkoušeno na 22.12) a `npm install` v této složce
- Google Chrome; když není ve `C:\Program Files\Google\Chrome\Application\chrome.exe`, nastav proměnnou `CHROME_PATH`
- ffmpeg v cestě (`PATH`)
- grafická karta; vyvíjeno na RTX 4050 (6 GB)
- Python 3 jen pro dva pomocné skripty `.py`

## Náhled a render

```
npm install
node tools/serve.mjs                      živý náhled v prohlížeči, http://127.0.0.1:8123/?director=1
node tools/make-uvod.mjs --tag x --sub 8  celý film (84 s, 2 520 snímků) → out/uvod/uvod_x.mp4
```

`make-uvod.mjs` zapíše do `out/uvod/` kvalitní `uvod_x_master.mp4`, verzi pro web `uvod_x.mp4` (H.264, 30 sn./s, klíčový snímek
každých 15 snímků), tabulku `kroky.json` a kontrolní arch `kontrola_x.jpg`. Celý render trvá na RTX 4050 desítky minut.

Jeden krok jde vyrenderovat zvlášť a film z úseků složit (takhle vzniklo i odevzdané video):

```
node tools/render.mjs --q director=1 --fps 30 --sub 8 --shutter 0.5 --start 29 --end 84 --crf 12 --out out/uvod/seg_k4567.mp4
node tools/slozit-uvod.mjs --tag x --useky "out/uvod/a.mp4@0:0-29,out/uvod/seg_k4567.mp4@29:29-84"
```

Odevzdané video je složené ze dvou renderů: kroky 1 až 3 (0–29 s) jsou z renderu staršího o pár hodin (stejná režie, starší
verze zdroje), kroky 4 až 7 (29–84 s) jsou z tohoto zdroje. Celý render z tohoto zdroje dá stejný film, v kroku 3 se může
nepatrně lišit záře světlometů.

## Kde se co mění

| soubor | co řídí |
|---|---|
| `src/director.js` | režie: délky kroků (`AKCE`, `DOJEZD`), kamery (`CAM`), krok 4 u fakulty (`SESTUP`, `sestup()`), odlet (`ODLET`, `odlet()`), auta (`STAGE`), řez vozovky (`p.cut`), pulz senzoru, hodiny. Přepínač `U_FAKULTY` a funkce `jizda()` zůstaly po části C; samotné přepnutí ale nestačí, poloha řezu je i v `src/core/glsl.js` a `src/modules/sensor-site.js` |
| `src/core/glsl.js` | společné funkce shaderů: souřadnice ulice `streetUV()`, řez `CUT_BOX` a `cutHole()`, světlomety auta `carLight()` |
| `src/modules/sensor-site.js` | řez vozovkou, vrstvy, senzor a jeho svit (`CB`, `SEN`); navíc povrch ulice u skutečného senzoru u U Reálky |
| `src/modules/herocar.js` | auto a jeho světlomety (krok 3 a krok 4) |
| `src/modules/ring.js` | bílý kruh na vozovce |
| `src/modules/ground.js`, `buildings.js`, `faculty.js`, `faculty-set.js`, `traffic.js` | město, fakulta, ulice před fakultou, provoz |
| `src/modules/post.js` | závěrečné úpravy obrazu (záře, zrno, nečistoty objektivu) |
| `src/modules.js` | seznam modulů a jejich pořadí |

Souřadnice ulice: svět [x, z] = (750, 340) + (0,502; −0,865)·u + (0,865; 0,502)·v, kde u je metr podél 17. listopadu od jihu
a v metr napříč. Senzor je nakreslený v u = 80,5, v = −2,2 (skutečný leží v u = 481).

## Napojení na prezentaci

Nástroje hledají prezentaci podle proměnné `DECK` (cesta od této složky). V repozitáři je to `DECK=../../deck`.

| nástroj | co dělá |
|---|---|
| `tools/web-sync.mjs` | přepíše v `deck/js/s00-uvod.js` délky kroků a úseky videa podle režie |
| `tools/titul-data.mjs --video out/uvod/uvod_x.mp4 --deck ../../deck` | titulní snímek navazuje na poslední obraz videa: po každém novém renderu znovu vytvoří `deck/js/s01-titul-data.js` a `deck/media/uvod-konec.jpg` |
| `tools/nahledy.mjs --tag x --kroky 2,3,4,5,6,7` | náhledy kroků s texty z webu |
| `tools/zalozni-video.mjs --tag x` | záložní video s texty v jednom souboru |
| `tools/test-uvod-web.mjs`, `tools/titul-nav.mjs`, `tools/test-pruchod.mjs` | zkoušky v prohlížeči: kroky úvodu, titul, průchod celou prezentací |

Po novém renderu: zkopírovat `out/uvod/uvod_x.mp4` do `deck/media/uvod.mp4`, pustit `web-sync`, `titul-data`, zkoušky,
náhledy a záložní video.

## Kontroly ze zadání

```
node tools/kamera-vypis.mjs --krok 7      tabulka kamery po snímcích (část A: výška, azimut, sklon, boční poloha)
node tools/jas-videa.mjs out/uvod/uvod_x.mp4   jas videa po krocích a nejrychlejší změny jasu
node tools/jas-useku.mjs                  jas úseku přímo ze scény v malém rozlišení (rychlá zkouška před renderem)
node tools/rezie-vypis.mjs                časy kroků a parametry režie
```

## Data

- `data/*.json`: budovy, ulice, zeleň a trasy z OpenStreetMap (© přispěvatelé OpenStreetMap, licence ODbL), polohy lamp,
  profil senzoru na 17. listopadu.
- `data/site/*.json`: ulice před fakultou a u senzoru zaměřená ručně z leteckého snímku (obrubníky, pruhy, přechody, stromy, lampy).
- Stažené podklady (39 MB) tu nejsou. Nástroje, které z nich data stavěly, jsou přiložené jen pro přehled
  (`tools/fetch-osm*.mjs`, `fetch-ortho.mjs`, `build-data.mjs`, `apply-site.mjs`).
- `blender/`: skripty, kterými vznikly modely `deck/modely/prf.glb` a `envelopa.glb`.

## Co tu není

`node_modules`, vyrenderované snímky a videa (`out/`), stažené podklady a referenční fotografie.
