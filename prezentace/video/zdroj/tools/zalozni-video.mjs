// ZÁLOŽNÍ VIDEO (zadání, část 8): celý úvod jako JEDNO video i s texty, hodinami a počítadlem – pro případ, že by se prezentace v aule sekala.
//   node tools/zalozni-video.mjs [--tag b] [--crf 20]
// Obraz bere z out/uvod/uvod_<tag>_master.mp4, texty z webu prezentace (přesně ty, které kreslí snímek 00-uvod), tempo podle
// odhadu Honzovy řeči (krok za krokem, bez čekání). Výstup: out/uvod/uvod_<tag>_zalozni.mp4 (1920×1080, 30 sn./s, bez zvuku).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const SRC_DIR = (() => { const i = process.argv.indexOf('--src'); return i < 0 ? 'src' : process.argv[i + 1]; })();   // --src src_A = režie ze zmrazené kopie zdroje
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const tag = String(arg('tag', 'b')), crf = String(arg('crf', 20));
const D = await import(pathToFileURL(path.join(ROOT, SRC_DIR, 'director.js')).href);
const DECK = path.join(ROOT, process.env.DECK || '_repo-push/repo/prezentace/deck');
const OUT = path.join(ROOT, 'out', 'uvod'), TMP = path.join(OUT, 'zalozni_tmp'); fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
const master = path.join(OUT, `uvod_${tag}_master.mp4`), out = path.join(OUT, `uvod_${tag}_zalozni.mp4`);
const FPS = 30, XF = 0.4;
// jak dlouho každý krok zůstane na plátně (děj + chvíle na doznění věty); krok 1 je černá s textem
const DRZ = [0, 4.5, 6.0, D.AKCE[3] + 0.6, Math.max(6.0, D.AKCE[4] + 1.5), D.AKCE[5] + 1.5, D.AKCE[6] + 1.5, D.AKCE[7] + 3.5];
const P0 = [0, 0]; for (let k = 2; k <= 8; k++) P0[k] = P0[k - 1] + DRZ[k - 1];   // začátek kroku k ve výsledném videu
const TOTAL = P0[8], NF = Math.round(TOTAL * FPS);
console.log('délka záložního videa', TOTAL.toFixed(1), 's; kroky začínají v', P0.slice(1, 8).map(v => v.toFixed(1)).join(', '));

// ---------- 1) texty: průhledné snímky z webu ----------
spawnSync('python', ['build.py', '00'], { cwd: DECK, stdio: 'inherit' });
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(DECK, 'nahled-00.html')).href + '?uvod=1&uvodt=0&zvuk=0&obraz=1#1.1', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 800));
await page.addStyleTag({ content: 'html, body, body *:not(.uv-vrstva):not(.uv-vrstva *) { background: transparent !important; } .uv-platno, .uv-video, .uv-prolnuti { visibility: hidden !important; }' });
const stepOf = (t) => { let k = 1; while (k < 7 && t >= P0[k + 1]) k++; return k; };
let last = '', lastFile = '';
for (let i = 0; i < NF; i++) {
  const t = i / FPS, k = stepOf(t), tau = t - P0[k];
  const state = await page.evaluate((kk, tt) => { window.uvodNastav(kk, tt); const s = document.getElementById('s-uvod'); return [...s.querySelectorAll('.uv-vrstva > *')].map(e => e.textContent + '|' + getComputedStyle(e).opacity + '|' + e.style.transform).join('#'); }, k, tau);
  const f = path.join(TMP, `t_${String(i).padStart(5, '0')}.png`);
  if (state === last && lastFile) fs.copyFileSync(lastFile, f);        // text se nezměnil → stejný obrázek
  else { await page.screenshot({ path: f, omitBackground: true, clip: { x: 0, y: 0, width: 1920, height: 1080 } }); last = state; lastFile = f; }
  if (i % 150 === 0) console.log(`texty ${i}/${NF}`);
}
await browser.close();

// ---------- 2) obraz: úseky filmu v tempu řeči, mezi kroky prolnutí jako ve webu ----------
const parts = [], labels = [];
for (let k = 1; k <= 7; k++) {
  const a = D.START[k], avail = D.AKCE[k] + D.DOJEZD[k], d = DRZ[k] + (k < 7 ? XF : 0);
  const take = Math.min(d, avail), pad = Math.max(0, d - take);
  parts.push(`[0:v]trim=start=${a.toFixed(3)}:duration=${take.toFixed(3)},setpts=PTS-STARTPTS${pad > 0 ? `,tpad=stop_mode=clone:stop_duration=${pad.toFixed(3)}` : ''},fps=${FPS},format=yuv420p[s${k}]`);
  labels.push(`s${k}`);
}
let chain = '', prev = 's1', off = 0;
for (let k = 2; k <= 7; k++) { off += DRZ[k - 1]; const o = `x${k}`; chain += `;[${prev}][s${k}]xfade=transition=fade:duration=${XF}:offset=${off.toFixed(3)}[${o}]`; prev = o; }
const filter = parts.join(';') + chain + `;[${prev}][1:v]overlay=0:0:format=auto,format=yuv420p[v]`;
const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'warning', '-i', master, '-framerate', String(FPS), '-i', path.join(TMP, 't_%05d.png'), '-filter_complex', filter, '-map', '[v]', '-t', TOTAL.toFixed(3),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) { console.log('!! ffmpeg selhal'); process.exit(1); }
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`záložní video: ${path.relative(ROOT, out)}  ${(fs.statSync(out).size / 1e6).toFixed(1)} MB, ${TOTAL.toFixed(1)} s`);
process.exit(0);
