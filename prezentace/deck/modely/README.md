# 3D modely pro prezentaci

Sem patří modely budov (fakulta a okolí), které dělá Dan. Snímek s mapou je načte a postaví na správné místo ve městě.

- Formát: `.glb` (glTF binárně), export z Blenderu přes File → Export → glTF 2.0.
- Jednotky metry, osa Y nahoru (výchozí nastavení exportu), počátek na zemi u hlavního vchodu.
- Velikost do 15 MB; textury nejvýš 2048 px, raději méně. Model je vidět potmě a pár vteřin.
- Fakulta se má jmenovat `prf.glb`. Další budovy pojmenuj podle místa (`envelopa.glb`) a napiš mi je.
- Natočení ke světovým stranám doladíme při vkládání, stačí vědět, kde je sever.

Model se v prezentaci ukáže jen při otevření přes web (Vercel nebo `python3 -m http.server`), ne při otevření souboru z disku.
