// Stáhne surová data OpenStreetMap pro Olomouc (Overpass API) do data/raw/*.json
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'data', 'raw');
// south, west, north, east  (~6.6 x 6.6 km kolem Horního náměstí)
const BBOX = '49.5638,17.2049,49.6238,17.2969';
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const Q = {
  buildings: `[out:json][timeout:240];(way["building"](${BBOX});relation["building"](${BBOX}););out tags geom;`,
  highways: `[out:json][timeout:240];way["highway"](${BBOX});out tags geom;`,
  rails: `[out:json][timeout:120];way["railway"~"^(tram|rail)$"](${BBOX});out tags geom;`,
  water: `[out:json][timeout:120];(way["natural"="water"](${BBOX});relation["natural"="water"](${BBOX});way["waterway"~"^(river|stream|canal|riverbank)$"](${BBOX}););out tags geom;`,
  green: `[out:json][timeout:180];(way["leisure"~"^(park|garden|pitch|playground)$"](${BBOX});relation["leisure"~"^(park|garden)$"](${BBOX});way["landuse"~"^(forest|grass|meadow|recreation_ground|cemetery|allotments|village_green|orchard)$"](${BBOX});relation["landuse"~"^(forest|grass|meadow|cemetery)$"](${BBOX});way["natural"~"^(wood|scrub|grassland)$"](${BBOX});relation["natural"~"^(wood)$"](${BBOX}););out tags geom;`,
  nodes: `[out:json][timeout:120];(node["natural"="tree"](${BBOX});node["highway"="street_lamp"](${BBOX});node["highway"="traffic_signals"](${BBOX});way["natural"="tree_row"](${BBOX}););out tags geom;`,
  pois: `[out:json][timeout:120];(nwr["historic"]["name"](${BBOX});nwr["amenity"="place_of_worship"](${BBOX});nwr["tourism"~"^(attraction|museum)$"]["name"](${BBOX});nwr["man_made"~"^(tower|chimney|water_tower)$"](${BBOX});nwr["amenity"~"^(townhall|fountain|university)$"](${BBOX});nwr["railway"="station"](${BBOX}););out tags center;`,
};

async function run(name, query, startIdx) {
  const out = path.join(RAW, name + '.json');
  try { const st = await fs.stat(out); if (st.size > 1000) { console.log(`[skip] ${name} (${(st.size / 1e6).toFixed(1)} MB už existuje)`); return; } } catch {}
  for (let attempt = 0; attempt < 8; attempt++) {
    const ep = ENDPOINTS[(startIdx + attempt) % ENDPOINTS.length];
    const t0 = Date.now();
    try {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 280000);
      const res = await fetch(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'osm-city-fetch/1.0', 'Accept': '*/*' },
        body: 'data=' + encodeURIComponent(query), signal: ctl.signal,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const txt = await res.text();
      clearTimeout(to);
      const j = JSON.parse(txt);
      if (!j.elements) throw new Error('no elements');
      await fs.writeFile(out, txt);
      console.log(`[ok] ${name}: ${j.elements.length} prvků, ${(txt.length / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(1)} s (${new URL(ep).host})`);
      return;
    } catch (e) {
      console.log(`[retry] ${name} @ ${new URL(ep).host}: ${e.message} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
      await new Promise(r => setTimeout(r, 1500 + attempt * 1500));
    }
  }
  console.log(`[FAIL] ${name}`);
}

await fs.mkdir(RAW, { recursive: true });
const names = Object.keys(Q);
// 3 souběžné fronty, každá začíná na jiném zrcadle
const queues = [[], [], []];
names.forEach((n, i) => queues[i % 3].push(n));
await Promise.all(queues.map(async (q, qi) => { for (const n of q) await run(n, Q[n], qi); }));
console.log('hotovo');
