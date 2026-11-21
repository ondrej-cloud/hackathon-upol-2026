// Porovnání snímků mapy (snímek 05) před a po úpravách: dvojice vedle sebe + kontaktní arch + čísla.
//   node tools/mapa-porovnej.mjs --pred out/test/mapa/pred --po out/test/mapa/<sada> [--pref <předpona souboru>]
// Výstup: out/test/mapa/kontrola/<sada>-porovnani.jpg (arch), out/test/mapa/kontrola/<sada>-dvojice/<stav>.jpg (před | po, každý 960x540)
// Čísla na stav: průměrná svítivost před/po, barva prázdného rohu plátna (srovnání s „před“ ±4; absolutně je v rohu kvůli viněte a zemi cca (2,3,6) až (10,14,22), ne přesně (4,7,13)) a podíl pixelů nad 250 (přepalování).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const pred = path.resolve(ROOT, String(arg('pred', 'out/test/mapa/pred')));
const po = path.resolve(ROOT, String(arg('po', 'out/test/mapa/po')));
const jmenoSady = String(arg('pref', path.basename(po)));
const OUT = path.join(ROOT, 'out/test/mapa/kontrola'); fs.mkdirSync(OUT, { recursive: true });
const dv = path.join(OUT, jmenoSady + '-dvojice'); fs.mkdirSync(dv, { recursive: true });

/* prázdný roh plátna: vpravo nahoře, mimo nadpis, odečet (od y 232 dolů) a vinětu; baseline má tam (4,7,13) */
const ROH = { x: 1872, y: 292, w: 16, h: 16 };
const STAVY = ['k0-senzory', 'k1-merene', 'k2-model', 'k3-1700', 'k3-1930', 'k3-2230', 'k3-0300', 'k3-0730', 'k4-fakulta', 'k5-stadion', 'k3-vyber', 'pohled-bez', 'pohled-celek'];
const ROH_TOL = +arg('tol', 4);
const BEZ_ODECTU = new Set(['k0-senzory', 'k1-merene', 'k2-model', 'k3-1700', 'k3-1930', 'k3-2230', 'k3-0300', 'k3-0730', 'pohled-celek']);   /* v ostatních stojí vpravo odečet, roh nemá smysl hlídat */

async function cisla(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, n = W * H;
  let sum = 0, clip = 0;
  for (let i = 0; i < n; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (r > 250 || g > 250 || b > 250) clip++;
  }
  let rr = 0, gg = 0, bb = 0, c = 0;
  for (let y = ROH.y; y < ROH.y + ROH.h && y < H; y++) for (let x = ROH.x; x < ROH.x + ROH.w && x < W; x++) { const o = (y * W + x) * 3; rr += data[o]; gg += data[o + 1]; bb += data[o + 2]; c++; }
  return { lum: sum / n, roh: [rr / c, gg / c, bb / c].map(v => Math.round(v)), clip: clip / n };
}
const popis = (t, w = 460) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="26"><rect width="${w}" height="26" fill="#000" opacity=".7"/><text x="8" y="18" font-family="monospace" font-size="15" fill="#7fffd4">${t}</text></svg>`);

const radky = [], dlazdice = [];
console.log(`stav            lum před→po    roh před        roh po          clip před→po  roh`);
for (const jm of STAVY) {
  const a = path.join(pred, jm + '.png'), b = path.join(po, jm + '.png');
  if (!fs.existsSync(a) || !fs.existsSync(b)) { console.log(jm.padEnd(15), 'CHYBÍ', fs.existsSync(a) ? '' : 'před', fs.existsSync(b) ? '' : 'po'); continue; }
  const A = await cisla(a), B = await cisla(b);
  const rohOk = !BEZ_ODECTU.has(jm) ? null : B.roh.every((v, i) => Math.abs(v - A.roh[i]) <= ROH_TOL);   /* měřeno proti snímku před (viněta a zem dělají z (4,7,13) v rohu cca (2,3,6)–(10,14,22)) */
  const f = x => x.toFixed(1).padStart(5);
  console.log(jm.padEnd(15), `${f(A.lum)}→${f(B.lum)}`.padEnd(15), `(${A.roh.join(',')})`.padEnd(15), `(${B.roh.join(',')})`.padEnd(15), `${(A.clip * 100).toFixed(2)}%→${(B.clip * 100).toFixed(2)}%`.padEnd(15), rohOk === null ? '-' : rohOk ? 'OK' : 'ODCHYLKA');
  radky.push({ jm, A, B, rohOk });
  const dvojice = await sharp({ create: { width: 1920, height: 540, channels: 3, background: '#000' } }).composite([
    { input: await sharp(a).resize(960, 540).toBuffer(), left: 0, top: 0 },
    { input: await sharp(b).resize(960, 540).toBuffer(), left: 960, top: 0 },
    { input: popis(`${jm} · PŘED · lum ${A.lum.toFixed(1)}`), left: 0, top: 0 },
    { input: popis(`${jm} · PO · lum ${B.lum.toFixed(1)} · clip ${(B.clip * 100).toFixed(2)}%`), left: 960, top: 0 },
  ]).jpeg({ quality: 90 }).toBuffer();
  fs.writeFileSync(path.join(dv, jm + '.jpg'), dvojice);
  dlazdice.push({ jm, buf: dvojice });
}
/* arch: každý stav jako dvojice 1000x281 (před | po), dva stavy vedle sebe */
const tw = 1000, th = 281, cols = 2, rows = Math.ceil(dlazdice.length / cols), comps = [];
for (let i = 0; i < dlazdice.length; i++) comps.push({ input: await sharp(dlazdice[i].buf).resize(tw, th).toBuffer(), left: (i % cols) * tw, top: Math.floor(i / cols) * th });
if (dlazdice.length) {
  const list = path.join(OUT, jmenoSady + '-porovnani.jpg');
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 85 }).toFile(list);
  console.log('→', path.relative(ROOT, list), '+', path.relative(ROOT, dv) + '/*.jpg');
}
const spatne = radky.filter(r => r.rohOk === false);
console.log(spatne.length ? `POZOR: roh se liší od snímku před o víc než ±${ROH_TOL} ve stavech: ${spatne.map(r => r.jm).join(', ')}` : 'roh plátna: v pořádku ve všech sledovaných stavech');
