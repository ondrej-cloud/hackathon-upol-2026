// Překryje letecký snímek daty scény (půdorys fakulty, osa ulice se staničením u, lampy, stromy, senzory, budovy), aby šlo ověřit,
// že 3D model sedí na skutečnost. Výstup: anotovaný JPG (+ volitelný výřez).
//   node tools/ortho-overlay.mjs --in _ref-foto/mapa/orto_ulice.jpg --out _ref-foto/mapa/orto_ulice_anot.jpg [--crop x0,z0,x1,z1] [--scale 1] [--plain]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]); };
const inp = path.resolve(ROOT, arg('in')), out = path.resolve(ROOT, arg('out'));
const M = JSON.parse(fs.readFileSync(inp.replace(/\.jpg$/i, '.json'), 'utf8'));
const plain = !!arg('plain', false), scale = +arg('scale', 1);
let [cx0, cz0, cx1, cz1] = String(arg('crop', `${M.x0},${M.z0},${M.x1},${M.z1}`)).split(',').map(Number);
const R = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const px = (x) => (x - cx0) / M.mpp * scale, pz = (z) => (z - cz0) / M.mpp * scale;
const W = Math.round((cx1 - cx0) / M.mpp * scale), H = Math.round((cz1 - cz0) / M.mpp * scale);
const inside = (x, z, m = 0) => x >= cx0 - m && x <= cx1 + m && z >= cz0 - m && z <= cz1 + m;
const A = [750, 340], D = [0.502, -0.865], Rt = [0.865, 0.502];
const SW = (u, v) => [A[0] + D[0] * u + Rt[0] * v, A[1] + D[1] * u + Rt[1] * v];
let svg = '';
const fs1 = Math.max(11, 13 * scale * (0.1 / M.mpp) ** 0.5);
const T = (x, z, s, col = '#fff', size = fs1, anchor = 'start') => `<text x="${px(x).toFixed(1)}" y="${pz(z).toFixed(1)}" font-family="Arial" font-size="${size.toFixed(1)}" font-weight="700" fill="${col}" stroke="#000" stroke-width="${(size * 0.22).toFixed(1)}" paint-order="stroke" text-anchor="${anchor}">${s}</text>`;
if (!plain) {
  const city = R('city.json'), lamps = R('lamps.json'), nat = R('nature.json'), proj = R('project.json'), B = R('buildings.json'), roads = R('roads.json').roads;
  // mřížka po 50 m
  for (let x = Math.ceil(cx0 / 50) * 50; x <= cx1; x += 50) svg += `<line x1="${px(x)}" y1="0" x2="${px(x)}" y2="${H}" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>` + T(x + 1, cz0 + 9 * M.mpp / scale * 1.6, 'x' + x, '#ddd', fs1 * 0.8);
  for (let z = Math.ceil(cz0 / 50) * 50; z <= cz1; z += 50) svg += `<line x1="0" y1="${pz(z)}" x2="${W}" y2="${pz(z)}" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>` + T(cx0 + 1, z - 1, 'z' + z, '#ddd', fs1 * 0.8);
  // budovy (obrysy) + jména
  for (const b of (Array.isArray(B) ? B : B.buildings)) { if (!inside(b.c[0], b.c[1], 60)) continue; let d = ''; for (let i = 0; i < b.p.length; i += 2) d += (i ? 'L' : 'M') + px(b.p[i]).toFixed(1) + ' ' + pz(b.p[i + 1]).toFixed(1); svg += `<path d="${d}Z" fill="none" stroke="#39c5ff" stroke-width="1.6"/>`; if (b.n) svg += T(b.c[0], b.c[1], b.n + ' h' + b.h, '#9fe3ff', fs1 * 0.85, 'middle'); }
  // fakulta
  { const p = city.landmarks.prf.pts; let d = ''; for (let i = 0; i < p.length; i += 2) d += (i ? 'L' : 'M') + px(p[i]).toFixed(1) + ' ' + pz(p[i + 1]).toFixed(1); svg += `<path d="${d}Z" fill="#ffd24a" fill-opacity=".12" stroke="#ffd24a" stroke-width="2.4"/>`; for (let i = 0; i < p.length; i += 2) svg += T(p[i] + 0.6, p[i + 1] - 0.6, 'P' + i / 2, '#ffd24a', fs1 * 0.8); }
  // silnice (osy) podle třídy
  for (const r of roads) { let any = false; for (let i = 0; i < r.p.length; i += 2) if (inside(r.p[i], r.p[i + 1], 30)) { any = true; break; } if (!any) continue; let d = ''; for (let i = 0; i < r.p.length; i += 2) d += (i ? 'L' : 'M') + px(r.p[i]).toFixed(1) + ' ' + pz(r.p[i + 1]).toFixed(1); const col = r.c <= 3 ? '#ff5a5a' : r.c <= 5 ? '#ff9d5a' : '#c9ff8a'; svg += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r.c <= 5 ? 1.6 : 1}" stroke-opacity=".85" ${r.c >= 6 ? 'stroke-dasharray="5 4"' : ''}/>`; }
  // osa ulice se staničením
  for (let u = -140; u <= 560; u += 20) { const [x, z] = SW(u, 0), [x2, z2] = SW(u, -3.5), [x3, z3] = SW(u, 3.5); if (!inside(x, z, 10)) continue; svg += `<line x1="${px(x2)}" y1="${pz(z2)}" x2="${px(x3)}" y2="${pz(z3)}" stroke="#fff" stroke-width="1.4"/>`; if (u % 40 === 0) { const [tx, tz] = SW(u, -7.5); svg += T(tx, tz, 'u' + u, '#fff', fs1 * 0.9, 'middle'); } }
  // stromy z OSM
  for (const t of nat.trees) if (inside(t[0], t[1], 10)) svg += `<circle cx="${px(t[0])}" cy="${pz(t[1])}" r="${(t[3] / M.mpp * scale).toFixed(1)}" fill="none" stroke="#3dff7a" stroke-width="1.2" stroke-opacity=".8"/>`;
  // lampy
  for (const l of lamps) if (inside(l[0], l[1], 5)) svg += `<circle cx="${px(l[0])}" cy="${pz(l[1])}" r="${Math.max(3, 0.6 / M.mpp * scale)}" fill="#ffb347" stroke="#000" stroke-width="1"/><line x1="${px(l[0])}" y1="${pz(l[1])}" x2="${px(l[0] + l[3] * 2.2)}" y2="${pz(l[1] + l[4] * 2.2)}" stroke="#ffb347" stroke-width="2"/>`;
  // senzory
  for (const s of proj.sensors) if (inside(s.x, s.z, 5)) svg += `<rect x="${px(s.x) - 5}" y="${pz(s.z) - 5}" width="10" height="10" fill="#ff3df0" stroke="#000"/>` + T(s.x + 1.2, s.z + 0.4, s.name.slice(0, 34), '#ff9df7', fs1 * 0.85);
}
const left = Math.round((cx0 - M.x0) / M.mpp), top = Math.round((cz0 - M.z0) / M.mpp), cw = Math.round((cx1 - cx0) / M.mpp), ch = Math.round((cz1 - cz0) / M.mpp);
let img = sharp(inp).extract({ left: Math.max(0, left), top: Math.max(0, top), width: Math.min(cw, M.W - left), height: Math.min(ch, M.H - top) });
if (scale !== 1) img = img.resize(W, H, { kernel: 'lanczos3' });
const base = await img.toBuffer();
const meta = await sharp(base).metadata();
await sharp(base).composite(plain ? [] : [{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${meta.width}" height="${meta.height}">${svg}</svg>`), left: 0, top: 0 }]).jpeg({ quality: 90 }).toFile(out);
console.log('→', path.relative(ROOT, out), meta.width + 'x' + meta.height);
