// Kontrola části A zadání 2: poloha a natočení kamery po snímcích v zadaném kroku (výchozí krok 7).
//   node tools/kamera-vypis.mjs [--krok 7] [--kazdy 15]
// Vypíše tabulku a ověří: výška jen roste, azimut pohledu a boční poloha se mění jen jedním směrem, náklon je nula, žádný skok rychlosti.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = (() => { const i = process.argv.indexOf('--src'); return i < 0 ? 'src' : process.argv[i + 1]; })();   // --src src_A = režie ze zmrazené kopie zdroje
const D = await import(pathToFileURL(path.join(ROOT, SRC_DIR, 'director.js')).href);
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : +process.argv[i + 1]; };
const k = arg('krok', 7), kazdy = arg('kazdy', 15), K = D.KROKY[k - 1], fps = 30;
const rows = []; const n = Math.round((K.konec - K.start) * fps);
for (let i = 0; i < n; i++) { const t = K.start + i / fps, p = D.direct(t), c = p.cam; const dx = c.target[0] - c.pos[0], dy = c.target[1] - c.pos[1], dz = c.target[2] - c.pos[2];
  rows.push({ t, a: t - K.start, x: c.pos[0], y: c.pos[1], z: c.pos[2], az: Math.atan2(dz, dx) * 180 / Math.PI, sklon: Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI, d: Math.hypot(dx, dy, dz), fov: c.fov, roll: c.roll || 0 }); }
// boční poloha: souřadnice kolmá na vodorovný směr letu (první → poslední bod)
const A = rows[0], B = rows[rows.length - 1]; let fx = B.x - A.x, fz = B.z - A.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
for (const r of rows) r.bok = (r.x - A.x) * (-fz) + (r.z - A.z) * fx;
console.log(`krok ${k}: ${rows.length} snímků (${K.start}–${K.konec} s)`);
console.log('  čas[s]   výška[m]   vzdál.[m]   azimut[°]   sklon[°]   bok[m]   záběr[°]');
rows.forEach((r, i) => { if (i % kazdy === 0 || i === rows.length - 1) console.log(`  ${r.a.toFixed(2).padStart(5)}  ${r.y.toFixed(1).padStart(9)}  ${r.d.toFixed(1).padStart(10)}  ${r.az.toFixed(3).padStart(9)}  ${r.sklon.toFixed(2).padStart(8)}  ${r.bok.toFixed(2).padStart(7)}  ${r.fov.toFixed(2).padStart(7)}`); });
const mono = (key, eps = 1e-6) => { let up = 0, down = 0; for (let i = 1; i < rows.length; i++) { const d = rows[i][key] - rows[i - 1][key]; if (d > eps) up++; else if (d < -eps) down++; } return up && down ? `MĚNÍ SMĚR (${up}× nahoru, ${down}× dolů)` : up ? 'jen roste' : down ? 'jen klesá' : 'stálé'; };
const v = rows.map((r, i) => i ? Math.hypot(r.x - rows[i - 1].x, r.y - rows[i - 1].y, r.z - rows[i - 1].z) : 0), vmax = Math.max(...v) || 1; let maxJ = 0; for (let i = 2; i < v.length; i++) maxJ = Math.max(maxJ, Math.abs(v[i] - v[i - 1]) / vmax);
console.log(`největší změna rychlosti mezi sousedními snímky: ${(maxJ * 100).toFixed(1)} % nejvyšší rychlosti (plynulý pohyb = jednotky procent)`);
