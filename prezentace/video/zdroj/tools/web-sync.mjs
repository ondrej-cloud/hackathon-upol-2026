// Sjednotí časy ve webu prezentace (snímek 00-uvod) s režií filmu (src/director.js): délky kroků, úseky videa, průjezd auta, hodiny kroku 7.
//   node tools/web-sync.mjs [--video media/uvod.mp4]     (s --video zapíše i VIDEO.src; bez něj ho nechá, jak je)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = (() => { const i = process.argv.indexOf('--src'); return i < 0 ? 'src' : process.argv[i + 1]; })();   // --src src_A = režie ze zmrazené kopie zdroje
const D = await import(pathToFileURL(path.join(ROOT, SRC_DIR, 'director.js')).href);
const F = path.join(ROOT, process.env.DECK || '_repo-push/repo/prezentace/deck', 'js', 's00-uvod.js');
let s = fs.readFileSync(F, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const r3 = (v) => Math.round(v * 1000) / 1000;
const rep = (re, to, what) => { if (!re.test(s)) { console.log('!! nenalezeno:', what); return; } s = s.replace(re, to); console.log('ok:', what); };
const uzJe = (txt, what) => { if (s.includes(txt)) { console.log('ok (už je):', what); return true; } return false; };
const A = D.AKCE;
rep(/const TRVANI = \[[^\]]*\];/, `const TRVANI = [0, 0, ${A.slice(2).map(v => v.toFixed(1)).join(', ')}];`, 'TRVANI');
const kroky = D.KROKY.map(k => `[${r3(k.start)}, ${r3(k.konecAkce)}, ${r3(k.konec)}]`).join(', ');
rep(/const VIDEO = \{ src: '([^']*)', kroky: \[\[.*?\]\] \};/, (m, src) => `const VIDEO = { src: '${arg('video', null) ?? src}', kroky: [${kroky}] };`, 'VIDEO.kroky' + (arg('video', null) ? ' + src' : ''));
// auto: ve filmu mizí z obrazu asi 0,35 s před tím, než dojede na úroveň kamery; zvuk a plátno stupně C mají vrchol ve stejném okamžiku
const tVid = D.STAGE.car.tPass - 0.35, v = D.STAGE.car.speed, z0 = r3(v * (tVid - 0.3));
rep(/auto: \{ start: [\d.]+, z0: [\d.]+, v: [\d.]+ \},[^\n]*/, `auto: { start: 0.3, z0: ${z0}, v: ${v} }, /* krok 3: auto ${Math.round(z0)} m daleko, ${v} m/s; kameru míjí v ${tVid.toFixed(2)} s (stejně jako ve videu) */`, 'T.auto');
if (D.REZ) rep(/kles: [\d.]+,[^\n]*/, `kles: ${(D.STAGE.car2.tPass - 0.2).toFixed(1)},                         /* krok 4: číslo „30“ naskočí, když auto přejede senzor (${D.STAGE.car2.tPass} s od stisku) */`, 'T.kles (počítadlo kroku 4 až s pulzem senzoru)');
rep(/function hodina6\(t\) \{[^\n]*\}/, 'function hodina6(t) { if (t <= 1.6) return 15 + 2.67 * Math.pow(Math.max(0, t) / 1.6, 1.5); const x = Math.min(1, (t - 1.6) / 2.0); return 17.67 + 9.33 * (0.537 * (x - 2 * x * x + x * x * x) + 3 * x * x - 2 * x * x * x); }', 'hodina6 (soumrak v kroku 6 stejně jako ve videu)');
rep(/noc_trvani: [\d.]+,/, `noc_trvani: ${D.NOC6.toFixed(1)},`, 'T.noc_trvani (hodiny kroku 6)');
rep(/zpet: [\d.]+,/, `zpet: ${D.ZPET.toFixed(1)},`, 'T.zpet (návrat hodin na 17:00 v kroku 7)');
if (!uzJe('if (t < 5.0) return 17 + 2.0 * (t - T.zpet) / (5.0 - T.zpet);', 'hodiny kroku 7')) rep(/    if \(t < T\.zpet\) return 3 - 1[01] \* H\(t \/ T\.zpet\);[^\n]*\n    return [^\n]*\n/,
  `    if (t < T.zpet) return 3 - 10 * H(t / T.zpet);                 /* zpět na 17:00 téhož večera */\n    if (t < 5.0) return 17 + 2.0 * (t - T.zpet) / (5.0 - T.zpet);  /* během výstupu jen 17:00 → 19:00 */\n    return 19 + 4.5 * Math.min(1, (t - 5.0) / (TRVANI[7] - 5.0));  /* nad městem 19:00 → 23:30: ulice se tlumí jedna po druhé (stejně jako ve videu) */\n`, 'hodiny kroku 7');
fs.writeFileSync(F, crlf ? s.replace(/\n/g, '\r\n') : s);
try { new Function(s); console.log('syntaxe v pořádku'); } catch (e) { console.log('!! SYNTAXE:', e.message); }
