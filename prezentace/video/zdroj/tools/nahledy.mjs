// ČTYŘI NÁHLEDY KE SCHVÁLENÍ (kroky 2, 3, 5 a 6; zadání, část 8): obraz z 3D motoru + texty přesně tak, jak je nakreslí web prezentace.
//   node tools/nahledy.mjs [--tag b] [--kroky 2,3,5,6] [--w 1920 --h 1080] [--sub 6] [--obraz out/blender/nahledy]   (--obraz = vzít hotové obrázky krokK.png odjinud, např. z Blenderu)
// Výstup: out/uvod/nahledy/<tag>_krokK_obraz.png (jen obraz, bez textu) a <tag>_krokK.png (s texty z webu), <tag>_arch.jpg (všechny čtyři).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, startServer, launch, wireConsole } from './shot.mjs';
const SRC_DIR = (() => { const i = process.argv.indexOf('--src'); return i < 0 ? 'src' : process.argv[i + 1]; })();   // --src src_A = režie ze zmrazené kopie zdroje
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const D = await import(pathToFileURL(path.join(ROOT, SRC_DIR, 'director.js')).href);
const tag = String(arg('tag', 'b')), W = +arg('w', 1920), Hh = +arg('h', 1080), sub = +arg('sub', 6), from = arg('obraz', null);
const steps = String(arg('kroky', '2,3,5,6')).split(',').map(Number);
const OUT = path.join(ROOT, 'out', 'uvod', 'nahledy'); fs.mkdirSync(OUT, { recursive: true });
// okamžik kroku pro náhled: [čas děje a (s od stisku), co ukázat ve webu]
const WHEN = { 1: [1.0], 2: [3.0 + 2.5], 3: [3.5], 4: [D.REZ ? 8.0 : 3.5], 5: [8.0], 6: [6.0], 7: [9.0] };
const DECK = path.join(ROOT, process.env.DECK || '_repo-push/repo/prezentace/deck');

// 1) obraz z 3D motoru
const stills = {};
if (from) { for (const k of steps) stills[k] = await sharp(path.resolve(ROOT, String(from), `krok${k}.png`)).resize(W, Hh).png().toBuffer(); }
else {
  const { srv, port } = await startServer();
  const browser = await launch({ w: W, h: Hh });
  const page = await browser.newPage(); wireConsole(page, false);
  await page.goto(`http://127.0.0.1:${port}/src/index.html?nolive=1&w=${W}&h=${Hh}&director=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__ready === true', { timeout: 240000, polling: 200 });
  for (const k of steps) { const t = D.START[k] + WHEN[k][0]; const r = await page.evaluate((tt, o) => window.__capture(tt, o), t, { sub }); stills[k] = Buffer.from(r.url.split(',')[1], 'base64'); console.log(`krok ${k}: t=${t.toFixed(2)} s`); }
  await browser.close(); srv.close();
}
for (const k of steps) fs.writeFileSync(path.join(OUT, `${tag}_krok${k}_obraz.png`), stills[k]);

// 2) texty z webu přes obraz (náhled snímku 00 sestavený build.py; plátno stupně C se skryje a pod texty se vloží obraz)
spawnSync('python', ['build.py', '00'], { cwd: DECK, stdio: 'inherit' });
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage(); wireConsole(page, false);
const comps = [];
for (const k of steps) {
  const a = WHEN[k][0];
  const url = pathToFileURL(path.join(DECK, 'nahled-00.html')).href + `?uvod=${k}&uvodt=${a}&zvuk=0&obraz=1#1.${k}`;
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await new Promise(r => setTimeout(r, 700));
  const data = 'data:image/png;base64,' + stills[k].toString('base64');
  await page.evaluate((src) => { const s = document.getElementById('s-uvod'); const c = s.querySelector('.uv-platno'); c.style.visibility = 'hidden';
    const im = document.createElement('img'); im.src = src; im.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;'; s.insertBefore(im, s.querySelector('.uv-vrstva')); }, data);
  await new Promise(r => setTimeout(r, 500));
  const f = path.join(OUT, `${tag}_krok${k}.png`);
  await page.screenshot({ path: f, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  comps.push(f); console.log('→', path.relative(ROOT, f));
}
await browser.close();
// 3) arch 2×2
const tw = 960, th = 540, cols = 2, rows = Math.ceil(comps.length / cols);
const parts = await Promise.all(comps.map(async (f, i) => ({ input: await sharp(f).resize(tw, th).toBuffer(), left: (i % cols) * tw, top: Math.floor(i / cols) * th })));
await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(parts).jpeg({ quality: 90 }).toFile(path.join(OUT, `${tag}_arch.jpg`));
console.log('arch →', `out/uvod/nahledy/${tag}_arch.jpg`);
process.exit(0);
