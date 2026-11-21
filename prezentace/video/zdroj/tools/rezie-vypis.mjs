// Rychlá kontrola režie: časy kroků a hlavní parametry ve vybraných časech filmu.
//   node tools/rezie-vypis.mjs [--src src] [t1 t2 …]
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const iS = process.argv.indexOf('--src'), SRC = iS < 0 ? 'src' : process.argv[iS + 1];
const D = await import(pathToFileURL(path.join(ROOT, SRC, 'director.js')).href);
const uv = (x, z) => [((x - 750) * 0.502 + (z - 340) * (-0.865)).toFixed(1), ((x - 750) * 0.865 + (z - 340) * 0.502).toFixed(2)];
console.log('délka', D.DURATION, 's · začátky kroků', D.START.slice(1, 8).join(', '), '· děj celkem', D.AKCE.reduce((a, b) => a + b, 0), 's · REZ', D.REZ);
let ts = process.argv.slice(2).filter((a, i, arr) => !a.startsWith('--') && arr[i - 1] !== '--src').map(Number).filter(Number.isFinite);
if (!ts.length) ts = D.KROKY.flatMap(k => [k.start, k.start + k.akce / 2, k.konecAkce - 0.01]);
for (const t of ts) { const p = D.direct(t), c = p.cam, f = (v, n = 2) => (v || 0).toFixed(n);
  console.log(`${t.toFixed(2).padStart(6)} k${p.krok} a=${f(p.krokA)} | kamera u,v ${uv(c.pos[0], c.pos[2]).join(' ')} y ${f(c.pos[1])} → cíl ${uv(c.target[0], c.target[2]).join(' ')} y ${f(c.target[1])} | hod ${f(p.simHour)} řez ${f(p.cut)} pulz ${f(p.pulse)} svit ${f(p.flow)} kruh ${f(p.ring)}/${f(p.ringMark)} | auto ${Number.isFinite(p.heroCarU) && p.heroCarOn > 0 ? 'u ' + p.heroCarU.toFixed(0) + ' (' + f(p.heroCarOn) + ')' : '–'} | ticho ${f(p.quiet)} ostř. ${f(p.focusDist, 1)}`); }
