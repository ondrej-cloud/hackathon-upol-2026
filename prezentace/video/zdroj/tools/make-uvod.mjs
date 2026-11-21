// ÚVOD (sedm kroků) → video pro web prezentace.
//   node tools/make-uvod.mjs [--sub 8] [--crf 21] [--start 0] [--end <s>] [--tag b] [--jen-kod]   (--jen-kod = jen znovu zakódovat hotový master)
// Výstup do out/uvod/:  kroky.json (časy úseků pro web), uvod_<tag>_master.mp4 (kvalitní), uvod_<tag>.mp4 (pro web: H.264, 30 sn./s,
// klíčový snímek každých 15 snímků kvůli přesnému skákání mezi kroky, bez zvuku), kontrola_<tag>.jpg (arch snímků z hotového videa).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = (() => { const i = process.argv.indexOf('--src'); return i < 0 ? 'src' : process.argv[i + 1]; })();   // --src src_A = režie ze zmrazené kopie zdroje
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const D = await import(pathToFileURL(path.join(ROOT, SRC_DIR, 'director.js')).href);
const OUT = path.join(ROOT, 'out', 'uvod'); fs.mkdirSync(OUT, { recursive: true });
const tag = String(arg('tag', 'b')), sub = +arg('sub', 8), crf = +arg('crf', 21), fps = 30;
const start = +arg('start', 0), end = +arg('end', D.DURATION);
const r3 = (v) => Math.round(v * 1000) / 1000;
fs.writeFileSync(path.join(OUT, 'kroky.json'), JSON.stringify({ fps, delka: r3(D.DURATION), kroky: D.KROKY.map(k => ({ krok: k.krok, start: r3(k.start), akce: k.akce, dojezd: k.dojezd, konecAkce: r3(k.konecAkce), konec: r3(k.konec) })) }, null, 1));
console.log('kroky:', D.KROKY.map(k => `${k.krok}: ${r3(k.start)}–${r3(k.konecAkce)}–${r3(k.konec)}`).join('  '));
const master = path.join(OUT, `uvod_${tag}_master.mp4`), web = path.join(OUT, `uvod_${tag}.mp4`);
const run = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit' }); if (r.status !== 0) { console.log('!! selhalo:', cmd, args.slice(0, 4).join(' ')); process.exit(1); } };
if (!arg('jen-kod', false)) {
  const t0 = Date.now();
  run('node', ['tools/render.mjs', '--w', String(arg('w', 1920)), '--h', String(arg('h', 1080)), '--q', 'director=1', '--fps', String(fps), '--sub', String(sub), '--shutter', '0.5', '--start', String(start), '--end', String(end), '--crf', '12', '--preset', 'medium', '--out', master]);
  console.log(`render hotov za ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}
run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'warning', '-i', master, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-g', '15', '-keyint_min', '15', '-sc_threshold', '0', '-bf', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', web]);
console.log(`web: ${path.relative(ROOT, web)}  ${(fs.statSync(web).size / 1e6).toFixed(1)} MB (limit zadání 40 MB), master ${(fs.statSync(master).size / 1e6).toFixed(1)} MB`);
// kontrolní arch: konec děje a konec dojezdu každého kroku
const times = D.KROKY.flatMap(k => [k.start + Math.min(k.akce, 0.6 * k.akce + 0.4), k.konecAkce - 0.04, k.konec - 0.04]).filter(t => t >= start && t <= end - 0.02);
const sel = times.map(t => `eq(n\\,${Math.round(t * fps)})`).join('+');
run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', web, '-vf', `select='${sel}',scale=640:-1,tile=6x${Math.ceil(times.length / 6)}`, '-frames:v', '1', '-q:v', '3', path.join(OUT, `kontrola_${tag}.jpg`)]);
console.log('kontrolní arch:', `out/uvod/kontrola_${tag}.jpg`);
