// Typický pracovní den po hodinách na sčítači u fakulty (profil „03551.17.listopadu2“) – STEJNÝ postup jako model/26_lampy_uspora.py týmu:
// dny s aspoň 22 hodinami dat, od instalace a od 7. 9. 2026, jen dny, kdy měřily všechny senzory profilu, pondělí–čtvrtek bez svátků, medián po hodinách.
// Výstup: data/sensor17.json  { profil, dnu, hodiny[24], vikend[24], den, max, maxHod }  (čte jen kopii repozitáře v _repo-ref)
//   node tools/sensor-profile.mjs [nazev profilu]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.join(ROOT, '_repo-ref', 'repo');
const WANT = process.argv[2] || '03551.17.listopadu2';
function csv(file) {
  const txt = fs.readFileSync(path.join(REPO, file), 'utf8').replace(/^﻿/, '');
  const lines = txt.split(/\r?\n/).filter(Boolean); const head = lines[0].split(',');
  return lines.slice(1).map(l => { const c = l.split(','); const o = {}; head.forEach((h, i) => { o[h] = c[i]; }); return o; });
}
const med = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
const SV = new Set(['2026-09-28', '2026-10-28', '2026-10-29', '2026-10-30', '2026-11-16', '2026-11-17']);
let Dn = csv('data/zpracovano/profily_dny.csv').filter(r => r.profil_nazev === WANT);
if (!Dn.length) { console.log('profil nenalezen:', WANT); process.exit(1); }
const pid = Dn[0].profil_id;
Dn = Dn.filter(r => +r.n_hod >= 22 && r.den >= String(r.datum_instalace).slice(0, 10) && r.den >= '2026-09-07');
const uu = new Set(Dn.map(r => r.uuid));
const perDay = new Map(); for (const r of Dn) { if (!perDay.has(r.den)) perDay.set(r.den, new Set()); perDay.get(r.den).add(r.uuid); }
const fullDays = new Set([...perDay].filter(([, s]) => s.size === uu.size).map(([d]) => d));
const ok = new Set(Dn.filter(r => fullDays.has(r.den)).map(r => r.uuid + '|' + r.den));
const S = new Map();   // den → [24]
for (const r of csv('data/zpracovano/profily_hodiny.csv')) { if (!ok.has(r.uuid + '|' + r.den)) continue; if (!S.has(r.den)) S.set(r.den, new Array(24).fill(0)); S.get(r.den)[+r.hod] += +r.sum; }
const dow = (d) => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7;   // 0 = pondělí
const work = [...S].filter(([d]) => dow(d) < 4 && !SV.has(d)), wknd = [...S].filter(([d]) => dow(d) >= 5);
const hodiny = Array.from({ length: 24 }, (_, h) => Math.round(med(work.map(([, a]) => a[h]))));
const vikend = Array.from({ length: 24 }, (_, h) => Math.round(med(wknd.map(([, a]) => a[h]))));
const max = Math.max(...hodiny), maxHod = hodiny.indexOf(max);
const out = { profil: WANT, profilId: pid, senzoru: uu.size, dnu: work.length, obdobi: [work.map(([d]) => d).sort()[0], work.map(([d]) => d).sort().pop()], hodiny, vikend, den: hodiny.reduce((a, b) => a + b, 0), denMedian: Math.round(med(work.map(([, a]) => a.reduce((x, y) => x + y, 0)))), max, maxHod,
  poznamka: 'hodiny[h] = medián počtu aut v hodině h:00–(h+1):00, běžné pracovní dny (po–čt bez svátků); postup shodný s model/26_lampy_uspora.py' };
if (WANT === '03551.17.listopadu2') fs.writeFileSync(path.join(ROOT, 'data', 'sensor17.json'), JSON.stringify(out));
console.log(`${WANT} (profil ${pid}, ${uu.size} senzory), ${work.length} běžných pracovních dnů ${out.obdobi.join(' … ')}`);
console.log('hodina :', hodiny.map((_, h) => String(h).padStart(5)).join(''));
console.log('aut/h  :', hodiny.map(v => String(v).padStart(5)).join(''));
console.log('víkend :', vikend.map(v => String(v).padStart(5)).join(''));
console.log(`součet hodin ${out.den}, medián denního součtu ${out.denMedian}, maximum ${max} v ${maxHod}:00–${maxHod + 1}:00`);
