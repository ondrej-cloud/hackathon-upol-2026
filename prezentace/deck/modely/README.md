# 3D modely pro prezentaci

Sem patří modely budov (fakulta a okolí), které dělá Dan. Snímek s mapou je načte a postaví na správné místo ve městě.

- Formát: `.glb` (glTF binárně), export z Blenderu přes File → Export → glTF 2.0.
- Jednotky metry, osa Y nahoru (výchozí nastavení exportu), počátek na zemi u hlavního vchodu.
- Velikost do 15 MB; textury nejvýš 2048 px, raději méně. Model je vidět potmě a pár vteřin.
- Fakulta se má jmenovat `prf.glb`. Další budovy pojmenuj podle místa (`envelopa.glb`) a napiš mi je.
- Natočení ke světovým stranám doladíme při vkládání, stačí vědět, kde je sever.

Model se v prezentaci ukáže jen při otevření přes web (Vercel nebo `python3 -m http.server`), ne při otevření souboru z disku.

## Dodané modely (Dan, 21. 11. v 18:30)

Oba jsou glTF binárně, metry, osa Y nahoru, bez komprese Draco, bez textu a log.

| soubor | co to je | velikost | trojúhelníky | počátek (0, 0, 0) |
|---|---|---|---|---|
| `prf.glb` | Přírodovědecká fakulta UP | 3,3 MB | 41 856 | na zemi u hlavních dveří pod vstupním křídlem, GPS 49,592494 s. š., 17,263325 v. d. |
| `envelopa.glb` | Envelopa Hub | 1,2 MB | 12 128 | na zemi uprostřed hlavního vchodu na západní fasádě, GPS 49,590948 s. š., 17,263337 v. d. |

## Jak je postavit do mapy (`mapa3d-src/src/prf.js`)

Modely jsou natočené podle **skutečného severu** (osa −Z = sever, +X = východ). Mapa prezentace je v souřadnicích S-JTSK
(EPSG:5514), kde je sever mapy proti skutečnému severu pootočený o 5,67°. Proto je potřeba model o tento úhel otočit.
Spočítáno skriptem (pyproj, stejný převod jako `model/29_mapa_data.py`):

| | v mapě [východ, sever] m | posun od bodu `mista['Přírodovědecká fakulta UP']` (876,37; −256,71) |
|---|---|---|
| počátek `prf.glb` | 879,47; −233,42 | **+3,1 m na východ, +23,3 m na sever** |
| počátek `envelopa.glb` | 863,33; −404,60 | −13,0 m na východ, −147,9 m na sever |

Hodnoty do `prf.js`:

```js
export const PRF_POSUN_M = [3.1, 23.3];
export const PRF_OTOCENI_ST = 5.67;     // po směru hodinových ručiček při pohledu shora
```

Envelopa se zatím nenačítá. Kdyby se hodila, stačí stejná funkce s posunem `[-13.0, -147.9]` a stejným otočením.

## Co modely obsahují

- **Fakulta:** zaměřený půdorys podle ortofota ČÚZK (dlouhá deska, jihozápadní blok, vstupní a zadní křídlo), tmavý kámen
  s rastrem desek, trojdílná okna, světlé ustoupené horní patro, zelené panely vstupního křídla, bílé sloupy, prosklený
  parter, technika na střeše, kruhový světlík, tři stožáry a cortenová socha. Výška atiky 20,0 m, nejvyšší bod 25,5 m.
  Rozsah: x −74,9 až +56,4 m, z −67,0 až +122,3 m.
- **Envelopa Hub:** čtyři podlaží (asi 15,5 m, věž 18,5 m), cihlová fasáda, zelená stěna, prosklený vchod.
- **Svícení:** část oken má svítící materiál (teplá barva), aby budovy v noční mapě žily. Materiály jsou běžné glTF
  (barva, drsnost, emise, malé textury do 512 px vložené v souboru). Používá se rozšíření
  `KHR_materials_emissive_strength`, které three.js umí.

Modely vznikly v Blenderu skriptem, zdroj je u Dana (`olomouc-3d-intro/blender/glb/`).
