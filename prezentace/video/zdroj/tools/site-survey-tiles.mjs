// ZAMĚŘENÍ OKOLÍ FAKULTY: stáhne letecký snímek (ortofoto ČÚZK, veřejné WMS) a „narovná“ ho do souřadnic ulice:
//   svět [m] = A + D·u + R·v ;  A = (750, 340), D = (0.502, −0.865) (podél třídy 17. listopadu na severovýchod), R = (0.865, 0.502) (k fakultě)
// Výstup: _ref-foto/mapa/rovne/  – pásy po 110 m staničení (u), šířka v = −70 … +170 m, 10 px = 1 m:
//   pas_uA_uB.jpg (čistý snímek), pas_uA_uB_sit.jpg (síť po 10 m s popisky), pas_uA_uB_data.jpg (síť + data scény: budovy, lampy, stromy, senzory)
//   node tools/site-survey-tiles.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_ref-foto', 'mapa', 'rovne'), TILES = path.join(ROOT, '_ref-foto', 'mapa', 'dlazdice');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TILES, { recursive: true });
const KX = 72151, KZ = 111319.5, LAT0 = 49.5938, LON0 = 17.2509;
const MPP = 0.1;
const A = [750, 340], D = [0.502, -0.865], Rt = [0.865, 0.502];
const SW = (u, v) => [A[0] + D[0] * u + Rt[0] * v, A[1] + D[1] * u + Rt[1] * v];
const UV = (x, z) => [(x - A[0]) * D[0] + (z - A[1]) * D[1], (x - A[0]) * Rt[0] + (z - A[1]) * Rt[1]];
const U0 = -150, U1 = 570, V0 = -70, V1 = 170;

// ---------- 1) dlaždice ortofota ----------
const X0 = 600, X1 = 1200, Z0 = -200, Z1 = 560, TS = 300;   // dlaždice 300 × 300 m = 3000 × 3000 px
const tiles = [];
for (let x = X0; x < X1; x += TS) for (let z = Z0; z < Z1; z += TS) tiles.push({ x0: x, z0: z, x1: Math.min(X1, x + TS), z1: Math.min(Z1, z + TS) });
const WMS = 'https://ags.cuzk.gov.cz/arcgis1/services/ORTOFOTO/MapServer/WMSServer';
for (const t of tiles) {
  t.file = path.join(TILES, `orto_${t.x0}_${t.z0}.jpg`); t.w = Math.round((t.x1 - t.x0) / MPP); t.h = Math.round((t.z1 - t.z0) / MPP);
  if (fs.existsSync(t.file) && fs.statSync(t.file).size > 50000) continue;
  const bbox = [LAT0 - t.z1 / KZ, LON0 + t.x0 / KX, LAT0 - t.z0 / KZ, LON0 + t.x1 / KX].map(v => v.toFixed(7)).join(',');
  const url = `${WMS}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=0&STYLES=&CRS=EPSG:4326&BBOX=${bbox}&WIDTH=${t.w}&HEIGHT=${t.h}&FORMAT=image/jpeg`;
  let done = false;
  for (let k = 0; k < 3 && !done; k++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': 'scene-mapper/1.0' }, signal: AbortSignal.timeout(90000) }); const buf = Buffer.from(await r.arrayBuffer()); if (r.ok && /image/.test(r.headers.get('content-type') || '') && buf.length > 50000) { fs.writeFileSync(t.file, buf); done = true; console.log('dlaždice', path.basename(t.file), (buf.length / 1e6).toFixed(2), 'MB'); } else console.log('× dlaždice', t.x0, t.z0, r.status, buf.length); } catch (e) { console.log('× dlaždice', t.x0, t.z0, e.message); }
  }
  if (!done) throw new Error('dlaždici se nepodařilo stáhnout');
}
for (const t of tiles) { const { data, info } = await sharp(t.file).removeAlpha().raw().toBuffer({ resolveWithObject: true }); t.px = data; t.w = info.width; t.h = info.height; }

// ---------- 2) narovnání do (v, u) ----------
const W = Math.round((V1 - V0) / MPP), H = Math.round((U1 - U0) / MPP);
const img = Buffer.alloc(W * H * 3);
const sample = (x, z, o) => {
  for (const t of tiles) { if (x < t.x0 || x >= t.x1 || z < t.z0 || z >= t.z1) continue;
    const fx = Math.min(t.w - 1.001, Math.max(0, (x - t.x0) / MPP - 0.5)), fy = Math.min(t.h - 1.001, Math.max(0, (z - t.z0) / MPP - 0.5));
    const ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy, p = t.px, i0 = (iy * t.w + ix) * 3, i1 = i0 + 3, i2 = i0 + t.w * 3, i3 = i2 + 3;
    for (let c = 0; c < 3; c++) img[o + c] = (p[i0 + c] * (1 - ax) + p[i1 + c] * ax) * (1 - ay) + (p[i2 + c] * (1 - ax) + p[i3 + c] * ax) * ay;
    return; }
};
for (let r = 0; r < H; r++) { const u = U1 - (r + 0.5) * MPP; for (let c = 0; c < W; c++) { const v = V0 + (c + 0.5) * MPP; const [x, z] = SW(u, v); sample(x, z, (r * W + c) * 3); } }
await sharp(img, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88 }).toFile(path.join(OUT, 'cela_ulice.jpg'));
console.log('narovnaný snímek', W + 'x' + H);

// ---------- 3) pásy se sítí ----------
const R = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const city = R('city.json'), lamps = R('lamps.json'), nat = R('nature.json'), proj = R('project.json'), Bd = R('buildings.json');
const bl = Array.isArray(Bd) ? Bd : Bd.buildings;
const STRIP = 110, STEP = 100;
const meta = { mpp: MPP, A, D, R: Rt, v0: V0, v1: V1, note: 'sloupec = (v − v0)/mpp, řádek = (uTop − u)/mpp; u roste nahoru (na severovýchod), v doprava (k fakultě)', strips: [] };
for (let ua = U0 + 10; ua < U1 - 10; ua += STEP) {
  const ub = Math.min(U1, ua + STRIP), top = Math.round((U1 - ub) / MPP), h = Math.round((ub - ua) / MPP);
  const base = await sharp(img, { raw: { width: W, height: H, channels: 3 } }).extract({ left: 0, top, width: W, height: h }).jpeg({ quality: 90 }).toBuffer();
  const name = `pas_u${ua}_u${ub}`;
  fs.writeFileSync(path.join(OUT, name + '.jpg'), base);
  const cx = (v) => (v - V0) / MPP, cy = (u) => (ub - u) / MPP;
  const txt = (x, y, s, col = '#fff', size = 17, anchor = 'start') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Arial" font-size="${size}" font-weight="700" fill="${col}" stroke="#000" stroke-width="3.5" paint-order="stroke" text-anchor="${anchor}">${s}</text>`;
  let grid = '';
  for (let v = Math.ceil(V0 / 10) * 10; v <= V1; v += 10) { const strong = v === 0; grid += `<line x1="${cx(v)}" y1="0" x2="${cx(v)}" y2="${h}" stroke="${strong ? '#ff4040' : '#fff'}" stroke-opacity="${strong ? 0.9 : v % 50 === 0 ? 0.5 : 0.25}" stroke-width="${strong ? 2 : 1}"/>`; grid += txt(cx(v) + 3, 18, 'v' + v, v === 0 ? '#ff8080' : '#ffe9a8', 16) + txt(cx(v) + 3, h - 6, 'v' + v, v === 0 ? '#ff8080' : '#ffe9a8', 16); }
  for (let u = Math.ceil(ua / 10) * 10; u <= ub; u += 10) { grid += `<line x1="0" y1="${cy(u)}" x2="${W}" y2="${cy(u)}" stroke="#fff" stroke-opacity="${u % 50 === 0 ? 0.5 : 0.25}" stroke-width="1"/>`; for (const x of [4, W * 0.36, W * 0.66, W - 62]) grid += txt(x, cy(u) - 4, 'u' + u, '#a8e9ff', 16); }
  let data = '';
  for (const b of bl) { const [bu, bv] = UV(b.c[0], b.c[1]); if (bu < ua - 80 || bu > ub + 80 || bv < V0 - 80 || bv > V1 + 80) continue; let d = ''; for (let i = 0; i < b.p.length; i += 2) { const [pu, pv] = UV(b.p[i], b.p[i + 1]); d += (i ? 'L' : 'M') + cx(pv).toFixed(1) + ' ' + cy(pu).toFixed(1); } data += `<path d="${d}Z" fill="none" stroke="${b.lm === 'prf' ? '#ffd24a' : '#39c5ff'}" stroke-width="2"/>`; if (b.n) data += txt(cx(bv), cy(bu), b.n, '#9fe3ff', 15, 'middle'); }
  for (const l of lamps) { const [lu, lv] = UV(l[0], l[1]); if (lu < ua || lu > ub || lv < V0 || lv > V1) continue; data += `<circle cx="${cx(lv)}" cy="${cy(lu)}" r="7" fill="none" stroke="#ffb347" stroke-width="2.5"/>`; }
  for (const t of nat.trees) { const [tu, tv] = UV(t[0], t[1]); if (tu < ua || tu > ub || tv < V0 || tv > V1) continue; data += `<circle cx="${cx(tv)}" cy="${cy(tu)}" r="${(t[3] / MPP).toFixed(0)}" fill="none" stroke="#3dff7a" stroke-width="1.5" stroke-dasharray="6 5"/>`; }
  for (const s of proj.sensors) { const [su, sv] = UV(s.x, s.z); if (su < ua || su > ub || sv < V0 || sv > V1) continue; data += `<rect x="${cx(sv) - 7}" y="${cy(su) - 7}" width="14" height="14" fill="none" stroke="#ff3df0" stroke-width="3"/>` + txt(cx(sv) + 12, cy(su) + 5, s.name.slice(0, 40), '#ff9df7', 15); }
  const svg = (inner) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}">${inner}</svg>`);
  await sharp(base).composite([{ input: svg(grid), left: 0, top: 0 }]).jpeg({ quality: 90 }).toFile(path.join(OUT, name + '_sit.jpg'));
  await sharp(base).composite([{ input: svg(grid + data), left: 0, top: 0 }]).jpeg({ quality: 90 }).toFile(path.join(OUT, name + '_data.jpg'));
  meta.strips.push({ name, u0: ua, u1: ub, width: W, height: h });
  console.log(name, W + 'x' + h);
}
fs.writeFileSync(path.join(OUT, 'README.json'), JSON.stringify(meta, null, 1));
void city;
