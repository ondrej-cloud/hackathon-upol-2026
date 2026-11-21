// Výřez z narovnaného leteckého snímku ulice (viz tools/site-survey-tiles.mjs) se sítí – pro přesné odečítání poloh.
//   node tools/site-crop.mjs --u0 0 --u1 40 --v0 -20 --v1 30 [--scale 3] [--grid 5] [--data] [--plain] [--out out/test/site/x.jpg]
// Souřadnice ulice: svět = (750,340) + (0.502,−0.865)·u + (0.865,0.502)·v ; u roste NAHORU (na severovýchod), v DOPRAVA (k fakultě). Zdroj má 10 px = 1 m.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || /^--[a-z]/.test(v) ? true : v; };
const SRC = path.join(ROOT, '_ref-foto', 'mapa', 'rovne', 'cela_ulice.jpg');
const MPP = 0.1, V0 = -70, V1 = 170, UTOP = 570, UBOT = -150;
const u0 = Math.max(UBOT, +arg('u0', 0)), u1 = Math.min(UTOP, +arg('u1', 40)), v0 = Math.max(V0, +arg('v0', -20)), v1 = Math.min(V1, +arg('v1', 30));
const scale = +arg('scale', 3), grid = +arg('grid', 5), plain = !!arg('plain', false), withData = !!arg('data', false);
const out = path.resolve(ROOT, String(arg('out', `out/test/site/crop_u${u0}_${u1}_v${v0}_${v1}.jpg`)));
fs.mkdirSync(path.dirname(out), { recursive: true });
const left = Math.round((v0 - V0) / MPP), top = Math.round((UTOP - u1) / MPP), w = Math.round((v1 - v0) / MPP), h = Math.round((u1 - u0) / MPP);
const W = Math.round(w * scale), H = Math.round(h * scale);
const base = await sharp(SRC).extract({ left, top, width: w, height: h }).resize(W, H, { kernel: 'lanczos3' }).toBuffer();
const cx = (v) => (v - v0) / MPP * scale, cy = (u) => (u1 - u) / MPP * scale;
const A = [750, 340], D = [0.502, -0.865], Rt = [0.865, 0.502];
const UV = (x, z) => [(x - A[0]) * D[0] + (z - A[1]) * D[1], (x - A[0]) * Rt[0] + (z - A[1]) * Rt[1]];
const txt = (x, y, s, col = '#fff', size = 15, anchor = 'start') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Arial" font-size="${size}" font-weight="700" fill="${col}" stroke="#000" stroke-width="3.2" paint-order="stroke" text-anchor="${anchor}">${s}</text>`;
let svg = '';
if (!plain) {
  for (let v = Math.ceil(v0 / grid) * grid; v <= v1; v += grid) { const strong = Math.abs(v) < 1e-6, ten = Math.abs(v % 10) < 1e-6; svg += `<line x1="${cx(v)}" y1="0" x2="${cx(v)}" y2="${H}" stroke="${strong ? '#ff4040' : '#fff'}" stroke-opacity="${strong ? 0.9 : ten ? 0.4 : 0.2}" stroke-width="${strong ? 2 : 1}"/>`; if (ten || grid < 5) svg += txt(cx(v) + 3, 16, 'v' + v, '#ffe9a8') + txt(cx(v) + 3, H - 5, 'v' + v, '#ffe9a8'); }
  for (let u = Math.ceil(u0 / grid) * grid; u <= u1; u += grid) { const ten = Math.abs(u % 10) < 1e-6; svg += `<line x1="0" y1="${cy(u)}" x2="${W}" y2="${cy(u)}" stroke="#fff" stroke-opacity="${ten ? 0.4 : 0.2}" stroke-width="1"/>`; if (ten || grid < 5) svg += txt(4, cy(u) - 4, 'u' + u, '#a8e9ff') + txt(W - 58, cy(u) - 4, 'u' + u, '#a8e9ff'); }
}
if (withData) {
  const R = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
  const lamps = R('lamps.json'), nat = R('nature.json'), proj = R('project.json'), Bd = R('buildings.json'); const bl = Array.isArray(Bd) ? Bd : Bd.buildings;
  const inb = (u, v, m = 0) => u >= u0 - m && u <= u1 + m && v >= v0 - m && v <= v1 + m;
  for (const b of bl) { const [bu, bv] = UV(b.c[0], b.c[1]); if (!inb(bu, bv, 90)) continue; let d = ''; for (let i = 0; i < b.p.length; i += 2) { const [pu, pv] = UV(b.p[i], b.p[i + 1]); d += (i ? 'L' : 'M') + cx(pv).toFixed(1) + ' ' + cy(pu).toFixed(1); } svg += `<path d="${d}Z" fill="none" stroke="${b.lm === 'prf' ? '#ffd24a' : '#39c5ff'}" stroke-width="2"/>`; }
  for (const l of lamps) { const [lu, lv] = UV(l[0], l[1]); if (inb(lu, lv)) svg += `<circle cx="${cx(lv)}" cy="${cy(lu)}" r="8" fill="none" stroke="#ffb347" stroke-width="2.5"/>`; }
  for (const t of nat.trees) { const [tu, tv] = UV(t[0], t[1]); if (inb(tu, tv, 8)) svg += `<circle cx="${cx(tv)}" cy="${cy(tu)}" r="${(t[3] / MPP * scale).toFixed(0)}" fill="none" stroke="#3dff7a" stroke-width="1.5" stroke-dasharray="6 5"/>`; }
  for (const s of proj.sensors) { const [su, sv] = UV(s.x, s.z); if (inb(su, sv)) svg += `<rect x="${cx(sv) - 8}" y="${cy(su) - 8}" width="16" height="16" fill="none" stroke="#ff3df0" stroke-width="3"/>` + txt(cx(sv) + 13, cy(su) + 5, s.name.slice(0, 40), '#ff9df7'); }
}
await sharp(base).composite(svg ? [{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`), left: 0, top: 0 }] : []).jpeg({ quality: 92 }).toFile(out);
console.log(`→ ${path.relative(ROOT, out)}  ${W}x${H}px  (${(10 * scale).toFixed(0)} px = 1 m; síť po ${grid} m)`);
