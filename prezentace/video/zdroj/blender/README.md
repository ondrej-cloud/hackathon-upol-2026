# Úvod v Blenderu (kroky 2–6, začátek 7)

Celá scéna se staví skripty bez okna, Blender 5.3.0, engine `BLENDER_EEVEE` (jediný dostupný engine; Cycles je jen jako addon a nepoužívá se).

## Spuštění

```bash
cd /c/hackathon-research/olomouc-3d-intro
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"

# 1) postavit scénu z dat -> out/blender/uvod.blend   (asi 40 s)
"$B" -b -P blender/build.py

# 2) čtyři náhledy 960x540 -> out/blender/nahledy/krok2|3|5|6.png
"$B" -b out/blender/uvod.blend -P blender/render.py -- --nahledy
#    totéž v 1920x1080 (přípona _1920x1080), případně jen některé:
"$B" -b out/blender/uvod.blend -P blender/render.py -- --nahledy --only krok2,krok3 --res 1920x1080

# 3) libovolné snímky / úseky -> PNG
"$B" -b out/blender/uvod.blend -P blender/render.py -- --frames 541-847 --res 1920x1080 --out out/blender/snimky
"$B" -b out/blender/uvod.blend -P blender/render.py -- --frames 181,601,1432 --res 960x540 --out out/blender/test
```

`render.py` přepíná rozlišení a v úsecích zrychleného dne (krok 5 a první 3 s kroku 6) zapíná akumulační motion blur s 8 kroky, aby z aut byly souvislé stopy.

## Soubory

- `common.py` – souřadnice (ulice u,v -> svět x,z -> Blender X = x−790, Y = −(z−270), Z nahoru), načítání JSON, časová osa z `docs/ZABERY.json`, **jediná funkce denní doby** `hour_at(t)`, `lamp_level(t)` (lampy svítí, když hodina ≥ 16,25 nebo < 7,25; přepnutí trvá 1 s filmu jako klouzavý průměr, nikdy nebliká), `daylight(h)`, dráha kamery `camera_at(t)` a pomocné funkce pro uzly materiálů.
- `build.py` – staví všechno z dat:
  - povrchy z průzkumu (`data/site/*.json`: vozovka z obrubníků, chodníky, cyklostezky červené/šedé, trávníky, plochy…) s výškou obrubníků 10–13 cm, středová přerušovaná čára a přechody;
  - mokrý asfalt (tmavý, lesklý, drsnost se mění šumem, místa jako louže);
  - Přírodovědecká fakulta z dílů v `fakulta.json` (zaoblené hrany, okna jako mřížka v shaderu podle UV v metrech, světlé nejvyšší patro, jihozápadní blok na bílých sloupech se zapuštěným proskleným přízemím a proskleným štítem), technika na střeše; Envelopa Hub z dílů v `budovy-jih.json`; 218 okolních budov z `data/buildings.json` do 520 m jako zaoblené kvádry s mřížkou oken;
  - skutečné lampy z `data/site/lampy.json`: vysoké se zahnutým ramenem nad vozovku (bodové světlo 3000 K, svítidlo svítí do mlhy) a nízké u cyklostezky s plochou hlavou;
  - 600 holých stromů (5 procedurálních šablon větvení, jehličnany jako kužely) z průzkumu, z `nature.json` a západní řady u kamery; místo kamery je volné;
  - parkující auta u obou obrubníků severně od Šmeralovy, hrdinské auto se skutečnými světlomety (vyjede ze Šmeralovy, zahne do bližšího pruhu, míjí kameru v čase 2,9 s kroku 3 rychlostí 13 m/s);
  - zrychlený provoz v kroku 5 a na začátku kroku 6: počet průjezdů úměrný hodinovým počtům ulice (1 032 aut/h = 9 průjezdů za sekundu filmu), auta jedou 60 m/s a dlouhá „expozice“ (shutter 6 snímků) z nich dělá stopy;
  - bílý kruh v kroku 4 na u 80,5, v −2,2 od 2,0 s (emisní, poloprůhledný, poloměr do 4,2 m, odezní za 3 s);
  - přízemní mlha jako objemový kvádr (hustota klesá s výškou, šum pomalu driftuje), lampy mají zesílený rozptyl v objemu -> kužely, objemové stíny zapnuté;
  - noc/den: barva oblohy, zatažené slunce, měsíc, hustota mlhy, svícení oken a lamp – vše klíčované z `hour_at(t)`;
  - kamera klíčovaná po snímku přesně podle `ZABERY.json` (oko -> oko2 přes kroky 2–3, -> dole v prvních 2,0 s kroku 4, drží v kroku 5, -> lampa mezi 3,0 a 6,0 s kroku 6, potom začátek stoupání na nad1/nad2), easing `u*u*(3-2u)`, svislé FOV 40°, hloubka ostrosti zaostřená na cíl záběru (clona 0,55 u země = efekt modelu);
  - zatmívání z černé (krok 1 černý, krok 2 se rozsvítí za 2,5 s), AgX Medium High Contrast, bloom v kompozitoru.
- `render.py` – renderuje snímky nebo náhledy do PNG.

## Časová osa (30 fps, snímek 1 = čas 0)

Délka kroku = `akce_s + dojezd_s` ze `ZABERY.json`. Poslední snímek kroku je první snímek dalšího.

| krok | začátek [s] | délka [s] | snímky |
|---|---|---|---|
| 1 černá | 0,0 | 1,0 | 1–31 |
| 2 ulice v noci | 1,0 | 17,0 | 31–541 |
| 3 jedno auto | 18,0 | 10,2 | 541–847 |
| 4 kamera k zemi, kruh | 28,2 | 11,5 | 847–1192 |
| 5 zrychlený den 3:00 -> 15:00 | 39,7 | 14,0 | 1192–1612 |
| 6 zpět noc, stoupání k lampě | 53,7 | 14,0 | 1612–2032 |
| 7 začátek stoupání | 67,7 | 13,0 | 2032–2422 |

Náhledy: krok2 = snímek 181 (5 s do kroku 2), krok3 = snímek 601 (2,0 s do kroku 3, světlomety v záběru a jejich kužely v mlze), krok5 = snímek 1432 (konec akce kroku 5, 15:00), krok6 = snímek 2031 (poslední snímek kroku 6).

## Cena

RTX 4050 Laptop (sdílená s jinými rendery), 48 vzorků TAA, raytracing (screen), objemy s tile 8 a stíny, motion blur:
1920×1080 ≈ 1,9–2,1 s na noční snímek, 2,2–2,4 s na snímek zrychleného dne (8 kroků motion bluru); první snímek v relaci +1–3 s na kompilaci shaderů. 960×540 ≈ 1 s.
Celých 2 422 snímků ≈ 85 minut.
