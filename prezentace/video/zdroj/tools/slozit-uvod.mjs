// Složí úvod z úseků (aby se po změně jednoho kroku nemusel renderovat celý film) a zakóduje verzi pro web.
//   node tools/slozit-uvod.mjs --tag ab --useky "out/uvod/uvod_a1_master.mp4@0:0-18,out/uvod/seg_B_k3.mp4@18:18-29,out/uvod/uvod_a1_master.mp4@0:29-54.5,out/uvod/seg_A_k6k7.mp4@54.5:54.5-81.5" [--crf 21]
// Zápis úseku: soubor@T0:OD-DO, kde T0 je čas filmu, kterým soubor začíná, a OD–DO je úsek v časech FILMU, který se z něj vezme.
// Úseky musí na sebe navazovat a dát dohromady celý film (0 … DURATION z src/director.js). Výstup: out/uvod/uvod_<tag>_master.mp4,
// out/uvod/uvod_<tag>.mp4 (web), out/uvod/kroky.json, out/uvod/kontrola_<tag>.jpg.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const D = await import(pathToFileURL(path.join(ROOT, String(arg('src', 'src')), 'director.js')).href);
const OUT = path.join(ROOT, 'out', 'uvod'), tag = String(arg('tag', 'x')), crf = String(arg('crf', 21)), fps = 30;
const r3 = (v) => Math.round(v * 1000) / 1000;
const useky = String(arg('useky', '')).split(',').filter(Boolean).map(s => { const m = /^(.+)@([\d.]+):([\d.]+)-([\d.]+)$/.exec(s.trim()); if (!m) { console.log('!! špatný zápis úseku:', s); process.exit(1); } return { soubor: path.resolve(ROOT, m[1]), t0: +m[2], od: +m[3], po: +m[4] }; });
let cas = 0; for (const u of useky) { if (Math.abs(u.od - cas) > 1e-6) { console.log(`!! úseky nenavazují: čekal jsem ${cas}, je ${u.od}`); process.exit(1); } if (!fs.existsSync(u.soubor)) { console.log('!! chybí soubor', u.soubor); process.exit(1); } cas = u.po; }
if (Math.abs(cas - D.DURATION) > 1e-6) { console.log(`!! úseky končí v ${cas} s, film má ${D.DURATION} s`); process.exit(1); }
const master = path.join(OUT, `uvod_${tag}_master.mp4`), web = path.join(OUT, `uvod_${tag}.mp4`);
const inputs = [...new Set(useky.map(u => u.soubor))];
const fc = useky.map((u, i) => `[${inputs.indexOf(u.soubor)}:v]trim=start=${r3(u.od - u.t0)}:end=${r3(u.po - u.t0)},setpts=PTS-STARTPTS,fps=${fps},format=yuv420p[s${i}]`).join(';') + ';' + useky.map((_, i) => `[s${i}]`).join('') + `concat=n=${useky.length}:v=1:a=0[v]`;
const run = (args) => { const r = spawnSync('ffmpeg', args, { cwd: ROOT, stdio: 'inherit' }); if (r.status !== 0) { console.log('!! ffmpeg selhal'); process.exit(1); } };
run(['-y', '-hide_banner', '-loglevel', 'warning', ...inputs.flatMap(f => ['-i', f]), '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', master]);
run(['-y', '-hide_banner', '-loglevel', 'warning', '-i', master, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '15', '-keyint_min', '15', '-sc_threshold', '0', '-bf', '2',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', web]);
fs.writeFileSync(path.join(OUT, 'kroky.json'), JSON.stringify({ fps, delka: r3(D.DURATION), kroky: D.KROKY.map(k => ({ krok: k.krok, start: r3(k.start), akce: k.akce, dojezd: k.dojezd, konecAkce: r3(k.konecAkce), konec: r3(k.konec) })) }, null, 1));
const pr = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', web], { encoding: 'utf8' });
const times = D.KROKY.flatMap(k => [k.start + Math.min(k.akce, 0.6 * k.akce + 0.4), k.konecAkce - 0.04, k.konec - 0.04]);
run(['-y', '-hide_banner', '-loglevel', 'error', '-i', web, '-vf', `select='${times.map(t => `eq(n\\,${Math.round(t * fps)})`).join('+')}',scale=640:-1,tile=6x${Math.ceil(times.length / 6)}`, '-frames:v', '1', '-q:v', '3', path.join(OUT, `kontrola_${tag}.jpg`)]);
console.log(`složeno: ${useky.length} úseků, ${String(pr.stdout).trim()} snímků (má být ${Math.round(D.DURATION * fps)}); web ${(fs.statSync(web).size / 1e6).toFixed(1)} MB (limit 40), master ${(fs.statSync(master).size / 1e6).toFixed(1)} MB`);
