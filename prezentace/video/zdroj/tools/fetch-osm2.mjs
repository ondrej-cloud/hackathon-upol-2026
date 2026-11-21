// Záložní stahování: budovy po dlaždicích (Overpass je na velký dotaz pomalý) + drobné dotazy.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'data', 'raw');
const S = 49.5638, W = 17.2049, N = 49.6238, E = 17.2969, BBOX = `${S},${W},${N},${E}`;
const EPS = ['https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const exists = async (f) => { try { return (await fs.stat(f)).size > 1000; } catch { return false; } };
async function q(query, epIdx, label, timeoutMs = 120000) {
  for (let a = 0; a < 10; a++) {
    const ep = EPS[(epIdx + a) % (a < 6 ? 2 : EPS.length)]; const t0 = Date.now();
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), timeoutMs);
      const res = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'osm-city-fetch/1.0', 'Accept': '*/*' }, body: 'data=' + encodeURIComponent(query), signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = JSON.parse(await res.text()); clearTimeout(to);
      if (!j.elements) throw new Error('no elements');
      console.log(`[ok] ${label}: ${j.elements.length} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${new URL(ep).host})`);
      return j.elements;
    } catch (e) { console.log(`[retry] ${label} @ ${new URL(ep).host}: ${e.message}`); await new Promise(r => setTimeout(r, 1000 + a * 800)); }
  }
  console.log(`[FAIL] ${label}`); return null;
}
const jobs = [];
// budovy po dlaždicích 4×4
const T = 4, tiles = [];
for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { const s = S + (N - S) * i / T, n = S + (N - S) * (i + 1) / T, w = W + (E - W) * j / T, e = W + (E - W) * (j + 1) / T; tiles.push(`${s.toFixed(5)},${w.toFixed(5)},${n.toFixed(5)},${e.toFixed(5)}`); }
const small = {
  plazas: `[out:json][timeout:90];(relation["highway"="pedestrian"](${BBOX});way["place"="square"](${BBOX});relation["place"="square"](${BBOX}););out tags geom;`,
  water: `[out:json][timeout:120];(way["natural"="water"](${BBOX});relation["natural"="water"](${BBOX});way["waterway"~"^(river|stream|canal|riverbank)$"](${BBOX}););out tags geom;`,
  pois: `[out:json][timeout:120];(nwr["historic"]["name"](${BBOX});nwr["amenity"="place_of_worship"](${BBOX});nwr["tourism"~"^(attraction|museum)$"]["name"](${BBOX});nwr["man_made"~"^(tower|chimney|water_tower)$"](${BBOX});nwr["amenity"~"^(townhall|fountain|university)$"](${BBOX});nwr["railway"="station"](${BBOX}););out tags center;`,
  green: `[out:json][timeout:180];(way["leisure"~"^(park|garden|pitch|playground)$"](${BBOX});relation["leisure"~"^(park|garden)$"](${BBOX});way["landuse"~"^(forest|grass|meadow|recreation_ground|cemetery|allotments|village_green|orchard)$"](${BBOX});relation["landuse"~"^(forest|grass|meadow|cemetery)$"](${BBOX});way["natural"~"^(wood|scrub|grassland)$"](${BBOX});relation["natural"~"^(wood)$"](${BBOX}););out tags geom;`,
  nodes: `[out:json][timeout:120];(node["natural"="tree"](${BBOX});node["highway"="street_lamp"](${BBOX});node["highway"="traffic_signals"](${BBOX});way["natural"="tree_row"](${BBOX}););out tags geom;`,
};
const queue = [];
for (const [name, query] of Object.entries(small)) queue.push({ kind: 'small', name, query });
tiles.forEach((bb, i) => queue.push({ kind: 'tile', i, query: `[out:json][timeout:90];(way["building"](${bb});relation["building"](${bb}););out tags geom;` }));
const tileRes = new Array(tiles.length).fill(null);
let qi = 0;
async function worker(wi) {
  while (qi < queue.length) {
    const job = queue[qi++];
    if (job.kind === 'small') { const f = path.join(RAW, job.name + '.json'); if (await exists(f)) { console.log('[skip] ' + job.name); continue; } const el = await q(job.query, wi, job.name, 200000); if (el && !(await exists(f))) await fs.writeFile(f, JSON.stringify({ elements: el })); }
    else { if (await exists(path.join(RAW, 'buildings.json'))) { tileRes[job.i] = []; continue; } tileRes[job.i] = await q(job.query, wi, 'budovy dlaždice ' + (job.i + 1) + '/' + tiles.length); }
  }
}
await Promise.all([0, 1, 2, 3, 4, 5].map(worker));
const bf = path.join(RAW, 'buildings.json');
if (!(await exists(bf))) {
  if (tileRes.some(t => t === null)) { console.log('!! některé dlaždice chybí'); }
  const seen = new Set(), all = [];
  for (const t of tileRes) for (const el of (t || [])) { const k = el.type + el.id; if (!seen.has(k)) { seen.add(k); all.push(el); } }
  await fs.writeFile(bf, JSON.stringify({ elements: all }));
  console.log(`[ok] buildings.json: ${all.length} prvků`);
}
console.log('hotovo2');
