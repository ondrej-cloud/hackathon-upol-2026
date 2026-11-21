// Řeka a vodní plochy pro závěrečný 3D snímek: data/nature.json (osy úvodní scény) -> osy MAPA (DECK/data/mapa.js)
// -> DECK/media/finale/reka.js (window.FINALE_REKA = { popis, body, troj }). Spuštění: node tools/finale-reka.mjs
// Kontrolní obrázek: out/test/finale/kontrola/reka.png
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
import earcut from 'earcut';
import { ROOT } from './shot.mjs';

const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const nature = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/nature.json'), 'utf8'));
const project = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/project.json'), 'utf8'));
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(DECK, 'data/mapa.js'), 'utf8'), ctx);
const MAPA = ctx.window.MAPA;

/* --- 1. podobnostní transformace (otočení + měřítko + posun) metodou nejmenších čtverců, komplexně: m = a*z + b --- */
const sm = new Map(MAPA.senzory.map(s => [s.id, s]));
const pary = project.sensors.filter(s => sm.has(s.id)).map(s => ({ id: s.id, zx: s.x, zy: -s.z, mx: sm.get(s.id).x, my: sm.get(s.id).y }));
if (pary.length < 6) throw new Error('málo společných senzorů: ' + pary.length);
function fit(P) {
  const n = P.length; let cx = 0, cy = 0, dx = 0, dy = 0;
  for (const p of P) { cx += p.zx; cy += p.zy; dx += p.mx; dy += p.my; } cx /= n; cy /= n; dx /= n; dy /= n;
  let sr = 0, si = 0, sq = 0;                         /* a = sum(conj(z') m') / sum|z'|^2 */
  for (const p of P) { const zx = p.zx - cx, zy = p.zy - cy, mx = p.mx - dx, my = p.my - dy; sr += zx * mx + zy * my; si += zx * my - zy * mx; sq += zx * zx + zy * zy; }
  const ar = sr / sq, ai = si / sq;
  return { ar, ai, bx: dx - (ar * cx - ai * cy), by: dy - (ai * cx + ar * cy) };
}
const ap = (T, x, y) => [T.ar * x - T.ai * y + T.bx, T.ai * x + T.ar * y + T.by];
const rms = (T, P) => Math.sqrt(P.reduce((s, p) => { const [x, y] = ap(T, p.zx, p.zy); return s + (x - p.mx) ** 2 + (y - p.my) ** 2; }, 0) / P.length);
let T = fit(pary), pouzite = pary.slice();
const rms0 = rms(T, pary);
/* jednou odstraníme odlehlé senzory (> 3x RMS, aspoň 15 m), pokud nějaké jsou */
const chyby = pary.map(p => { const [x, y] = ap(T, p.zx, p.zy); return Math.hypot(x - p.mx, y - p.my); });
const okno = Math.max(15, 3 * rms0);
const dobre = pary.filter((_, i) => chyby[i] <= okno);
if (dobre.length < pary.length && dobre.length >= 6) { T = fit(dobre); pouzite = dobre; }
const RMS = rms(T, pouzite), uhel = Math.atan2(T.ai, T.ar) * 180 / Math.PI, meritko = Math.hypot(T.ar, T.ai);
console.log(`společných senzorů ${pary.length}, použito ${pouzite.length}; otočení ${uhel.toFixed(2)} deg, měřítko ${meritko.toFixed(5)}, RMS ${RMS.toFixed(2)} m (před čištěním ${rms0.toFixed(2)} m)`);
const kontrolni = pary.find(p => p.id === 'S_28cd91'); if (kontrolni) { const [x, y] = ap(T, kontrolni.zx, kontrolni.zy); console.log(`kontrola S_28cd91: ${x.toFixed(1)}, ${y.toFixed(1)} (MAPA ${kontrolni.mx}, ${kontrolni.my})`); }
if (RMS > 15) { console.error('RMS > 15 m, zastavuji'); process.exit(2); }

/* --- 2. polygony: transformace, výběr čtverce a plochy --- */
const CX = 700, CY = -500, STR = 11264, H = STR / 2;
const plocha = r => { let a = 0; for (let i = 0, n = r.length / 2; i < n; i++) { const j = (i + 1) % n; a += r[2 * i] * r[2 * j + 1] - r[2 * j] * r[2 * i + 1]; } return a / 2; };
function dp(pts, eps) {                               /* Douglas-Peucker pro uzavřený okruh: rozdělíme ho na dva řetězce */
  const n = pts.length / 2; if (n <= 4) return pts;
  const dist = (i, a, b) => { const ax = pts[2 * a], ay = pts[2 * a + 1], bx = pts[2 * b], by = pts[2 * b + 1], px = pts[2 * i], py = pts[2 * i + 1]; const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)); };
  const keep = new Uint8Array(n);
  let far = 0, fd = -1; for (let i = 1; i < n; i++) { const d = Math.hypot(pts[2 * i] - pts[0], pts[2 * i + 1] - pts[1]); if (d > fd) { fd = d; far = i; } }
  keep[0] = 1; keep[far] = 1;
  const rek = (a, b) => {                              /* indexy a<b, ale b smí být n (= bod 0) */
    let m = -1, md = eps; for (let i = a + 1; i < b; i++) { const d = dist(i, a, b % n); if (d > md) { md = d; m = i; } }
    if (m >= 0) { keep[m] = 1; rek(a, m); rek(m, b); }
  };
  rek(0, far); rek(far, n);
  const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(pts[2 * i], pts[2 * i + 1]); return o;
}
const vybrane = [];
for (const poly of nature.water.polys) {
  let p = poly.p; const n0 = p.length / 2;
  if (n0 > 3 && p[0] === p[p.length - 2] && p[1] === p[p.length - 1]) p = p.slice(0, -2);   /* uzavřený okruh bez duplicitního konce */
  if (p.length < 6) continue;
  const m = []; let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
  for (let i = 0; i < p.length; i += 2) { const [x, y] = ap(T, p[i], -p[i + 1]); m.push(x, y); minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
  if (maxx < CX - H || minx > CX + H || maxy < CY - H || miny > CY + H) continue;
  const a = Math.abs(plocha(m)); if (a <= 400) continue;
  let s = dp(m, 2.5); if (s.length < 6) continue;
  if (plocha(s) < 0) { const r = []; for (let i = s.length - 2; i >= 0; i -= 2) r.push(s[i], s[i + 1]); s = r; }   /* proti směru hodin */
  vybrane.push({ n: poly.n, k: poly.k, a, s, puvodne: n0 });
}
console.log(`polygonů celkem ${nature.water.polys.length}, vybráno ${vybrane.length}, plocha ${(vybrane.reduce((s, v) => s + v.a, 0) / 1e4).toFixed(1)} ha`);
for (const v of vybrane.sort((a, b) => b.a - a.a).slice(0, 8)) console.log(`  ${v.k} ${v.n || '-'} ${(v.a / 1e4).toFixed(1)} ha, ${v.puvodne} -> ${v.s.length / 2} bodů`);

/* --- 3. triangulace (každý okruh zvlášť; vlastní seznam bodů s posunem indexů) --- */
const body = [], troj = [];
const r1 = v => Math.round(v * 10) / 10;
for (const v of vybrane) {
  const off = body.length / 2, flat = v.s.map(r1);
  const idx = earcut(flat);
  if (!idx.length) { console.warn('  triangulace prázdná:', v.k, v.n, v.a); continue; }
  for (const f of flat) body.push(f);
  for (const i of idx) troj.push(i + off);
}
const popis = 'Řeka a vodní plochy v osách MAPA (x východ, y sever, metry od Horního náměstí). body: [x0,y0,x1,y1,...], troj: trojúhelníky jako indexy bodů. Vygenerováno z data/nature.json podobnostní transformací proložení společných senzorů, RMS ' + RMS.toFixed(1) + ' m.';
const js = '/* generated by tools/finale-reka.mjs z data/nature.json (OpenStreetMap), neupravovat ručně */\nwindow.FINALE_REKA = ' + JSON.stringify({ popis, body, troj }).replace(/(\d)\.0(?=[,\]])/g, '$1') + ';\n';
const outJs = path.join(DECK, 'media/finale/reka.js'); fs.mkdirSync(path.dirname(outJs), { recursive: true }); fs.writeFileSync(outJs, js);
console.log(`→ ${path.relative(ROOT, outJs)}: ${(js.length / 1024).toFixed(1)} kB, ${body.length / 2} bodů, ${troj.length / 3} trojúhelníků`);
if (js.length > 150 * 1024) console.warn('POZOR: soubor větší než 150 kB');

/* --- 4. kontrolní obrázek: hlavní silnice šedě, voda bíle, 1 px = 4 m, výřez čtverce 11 264 m ... --- */
const PX = 4, W = Math.round(STR / PX), buf = Buffer.alloc(W * W * 3);
const tx = x => Math.round((x - (CX - H)) / PX), ty = y => Math.round(((CY + H) - y) / PX);
const set = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= W) return; const o = (y * W + x) * 3; buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; };
const cara = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
const tri = (ax, ay, bx, by, cx, cy, c) => {
  const x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.ceil(Math.max(ax, bx, cx)), y0 = Math.floor(Math.min(ay, by, cy)), y1 = Math.ceil(Math.max(ay, by, cy));
  const d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!d) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / d, v = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / d, w = 1 - u - v; if (u >= -0.01 && v >= -0.01 && w >= -0.01) set(x, y, c); }
};
for (let i = 0; i < troj.length; i += 3) { const [a, b, c] = [troj[i], troj[i + 1], troj[i + 2]]; tri(tx(body[2 * a]), ty(body[2 * a + 1]), tx(body[2 * b]), ty(body[2 * b + 1]), tx(body[2 * c]), ty(body[2 * c + 1]), [235, 245, 255]); }
for (const u of MAPA.useky) { if (u[0] < 4) continue; const g = u[6]; for (let i = 0; i + 3 < g.length; i += 2) cara(tx(g[i]), ty(g[i + 1]), tx(g[i + 2]), ty(g[i + 3]), [255, 120, 40]); }
const pngOut = path.join(ROOT, 'out/test/finale/kontrola/reka.png'); fs.mkdirSync(path.dirname(pngOut), { recursive: true });
/* oranžové hlavní silnice (třída >= 4) jsou kvůli čitelnosti barevné; modrá = menší silnice třídy 3 */
for (const u of MAPA.useky) { if (u[0] !== 3) continue; const g = u[6]; for (let i = 0; i + 3 < g.length; i += 2) cara(tx(g[i]), ty(g[i + 1]), tx(g[i + 2]), ty(g[i + 3]), [70, 70, 70]); }
await sharp(buf, { raw: { width: W, height: W, channels: 3 } }).png().toFile(pngOut);
console.log('→', path.relative(ROOT, pngOut));
