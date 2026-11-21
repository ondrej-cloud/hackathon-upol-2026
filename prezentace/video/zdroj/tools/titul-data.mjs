// Data pro titulní snímek (01-titul): kde na POSLEDNÍM záběru úvodního videa leží každá lampa 3D scény + poslední snímek videa.
//   node tools/titul-data.mjs [--video out/uvod/uvod_b.mp4] [--deck _repo-push/repo/prezentace/deck]
// Kameru bere z režie (src/director.js, konec filmu), lampy z data/lamps.json. Po každém novém renderu úvodu pustit znovu.
// Výstup: <deck>/js/s01-titul-data.js (window.TITUL_SVETLA) a <deck>/media/uvod-konec.jpg; kontrola zákrytu: out/titul/lampy-kontrola.jpg
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = (() => { const i = process.argv.indexOf('--src'); return i < 0 ? 'src' : process.argv[i + 1]; })();   // --src src_A = režie ze zmrazené kopie zdroje
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const video = path.resolve(ROOT, arg('video', 'out/uvod/uvod_b.mp4')), deck = path.resolve(ROOT, arg('deck', '_repo-push/repo/prezentace/deck'));
const D = await import(pathToFileURL(path.join(ROOT, SRC_DIR, 'director.js')).href);
const p = D.direct(D.DURATION - 1e-3), cam = p.cam, W = 1920, H = 1080;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a); return a.map(v => v / l); };
const f = norm(sub(cam.target, cam.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), tg = Math.tan(cam.fov * Math.PI / 360), asp = W / H;
const proj = (q) => { const d = sub(q, cam.pos), z = dot(d, f); return [((dot(d, r) / (z * tg * asp)) * 0.5 + 0.5) * W, (1 - ((dot(d, u) / (z * tg)) * 0.5 + 0.5)) * H, z]; };
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lamps.json'), 'utf8'));
const xy = []; let uvnitr = 0;
for (const l of L) { const [x, y, z] = proj([l[0], l[2] || 9, l[1]]); if (z <= 1) { xy.push(-9999, -9999); continue; } xy.push(Math.round(x * 10), Math.round(y * 10)); if (x >= 0 && x < W && y >= 0 && y < H) uvnitr++; }
const zn = proj([D.STAGE.ring[0], 26, D.STAGE.ring[2]]);     // bílá značka „tady stojíme“ (modul ring, výška 26 m)
// poslední snímek videa
fs.mkdirSync(path.join(ROOT, 'out', 'titul'), { recursive: true }); fs.mkdirSync(path.join(deck, 'media'), { recursive: true });
const png = path.join(ROOT, 'out', 'titul', 'uvod-konec.png');
const ff = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-sseof', '-0.05', '-i', video, '-frames:v', '1', '-update', '1', png]); if (ff.status !== 0) { console.log('!! ffmpeg', String(ff.stderr)); process.exit(1); }
await sharp(png).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toFile(path.join(deck, 'media', 'uvod-konec.jpg'));
// zákryt: jas obrázku v bodech lamp proti jasu o kus vedle
const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const jas = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return null; let m = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = ((y + dy) * info.width + x + dx) * 3; m = Math.max(m, (data[i] + data[i + 1] + data[i + 2]) / 3); } return m; };
let a = 0, b = 0, n = 0; const jasy = [];
for (let i = 0; i < xy.length; i += 2) { const x = xy[i] / 10, y = xy[i + 1] / 10, j = jas(x, y), k = jas(x + 6, y + 4); jasy.push(j === null ? 0 : Math.round(j)); if (j !== null && k !== null) { a += j; b += k; n++; } }
const js = `/* Vygenerováno: node tools/titul-data.mjs (zdroj 3D scény úvodu, složka olomouc-3d-intro). Neupravovat ručně.
   Polohy lamp 3D scény na posledním záběru úvodního videa (media/uvod.mp4, kamera nad městem) v desetinách pixelu plochy 1920 × 1080:
   body = [x0, y0, x1, y1, …] (−9999 = za kamerou), jas = jas videa v tom bodě 0–255 (0 = mimo obraz), fakulta = bílá značka „tady stojíme“ [px]. */
window.TITUL_SVETLA = ${JSON.stringify({ w: W, h: H, kamera: { pos: cam.pos.map(v => +v.toFixed(1)), cil: cam.target.map(v => +v.toFixed(1)), fov: cam.fov }, fakulta: [+zn[0].toFixed(1), +zn[1].toFixed(1)], lamp: L.length, body: xy, jas: jasy })};
`;
fs.writeFileSync(path.join(deck, 'js', 's01-titul-data.js'), js);
console.log(`lamp ${L.length}, v obraze ${uvnitr}; značka [${zn[0].toFixed(1)}, ${zn[1].toFixed(1)}]; jas v bodech lamp ${(a / n).toFixed(0)} proti ${(b / n).toFixed(0)} vedle (zákryt sedí, když je první číslo výrazně vyšší)`);
console.log(`→ ${path.relative(ROOT, path.join(deck, 'js', 's01-titul-data.js'))} (${(js.length / 1e3).toFixed(0)} kB), media/uvod-konec.jpg (${(fs.statSync(path.join(deck, 'media', 'uvod-konec.jpg')).size / 1e3).toFixed(0)} kB)`);
