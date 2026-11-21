// Stáhne letecký snímek (ortofoto ČÚZK, veřejná služba WMS) pro výřez scény a uloží ho i s měřítkem.
//   node tools/fetch-ortho.mjs --x0 620 --x1 1080 --z0 -160 --z1 480 --mpp 0.2 --out _ref-foto/mapa/orto_prehled.jpg
// Souřadnice scény: x na východ, z na jih [m], počátek Horní náměstí (49.5938 N, 17.2509 E).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const x0 = +arg('x0', 620), x1 = +arg('x1', 1080), z0 = +arg('z0', -160), z1 = +arg('z1', 480), mpp = +arg('mpp', 0.2);
const out = path.resolve(ROOT, arg('out', '_ref-foto/mapa/orto.jpg'));
const KX = 72151, KZ = 111319.5, LAT0 = 49.5938, LON0 = 17.2509;
const lon = (x) => LON0 + x / KX, lat = (z) => LAT0 - z / KZ;
const W = Math.round((x1 - x0) / mpp), H = Math.round((z1 - z0) / mpp);
const bbox = [lat(z1), lon(x0), lat(z0), lon(x1)].map(v => v.toFixed(7)).join(',');   // WMS 1.3.0 + EPSG:4326 → pořadí lat,lon
const HOSTS = ['https://ags.cuzk.gov.cz/arcgis1/services/ORTOFOTO/MapServer/WMSServer', 'https://ags.cuzk.cz/arcgis1/services/ORTOFOTO/MapServer/WMSServer', 'https://geoportal.cuzk.gov.cz/WMS_ORTOFOTO_PUB/WMService.aspx', 'https://geoportal.cuzk.cz/WMS_ORTOFOTO_PUB/WMService.aspx'];
let ok = false;
for (const host of HOSTS) {
  const layer = /WMService/.test(host) ? 'GR_ORTFOTORGB' : '0';
  const url = `${host}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${layer}&STYLES=&CRS=EPSG:4326&BBOX=${bbox}&WIDTH=${W}&HEIGHT=${H}&FORMAT=image/jpeg`;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'scene-mapper/1.0' }, signal: AbortSignal.timeout(60000) });
    const ct = r.headers.get('content-type') || '';
    const buf = Buffer.from(await r.arrayBuffer());
    if (r.ok && /image/.test(ct) && buf.length > 20000) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, buf); fs.writeFileSync(out.replace(/\.jpg$/i, '.json'), JSON.stringify({ x0, x1, z0, z1, mpp, W, H, source: host, note: 'ortofoto ČÚZK (WMS); sloupce = x na východ, řádky = z na jih' })); console.log(`ok ${W}x${H} px, ${(buf.length / 1e6).toFixed(2)} MB ← ${host}`); ok = true; break; }
    console.log(`× ${host}: HTTP ${r.status} ${ct} ${buf.length} B ${/xml|text/.test(ct) ? buf.toString('utf8').slice(0, 300).replace(/\s+/g, ' ') : ''}`);
  } catch (e) { console.log(`× ${host}: ${e.message}`); }
}
process.exit(ok ? 0 : 1);
