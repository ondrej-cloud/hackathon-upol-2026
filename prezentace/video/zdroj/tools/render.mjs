// Finální render: headless Chrome (GPU) renderuje snímek po snímku, surové RGBA jde přes HTTP do ffmpeg → MP4.
//   node tools/render.mjs [--w 1920 --h 1080] [--fps 60] [--sub 4] [--shutter 0.5] [--start 0] [--end 40] [--crf 15] [--out out/svetlo-na-miru_1080p60.mp4] [--q "post=cine"]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, startServer, launch, wireConsole } from './shot.mjs';

function arg(name, def) { const i = process.argv.indexOf('--' + name); if (i < 0) return def; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; }
const w = +arg('w', 1920), h = +arg('h', 1080), fps = +arg('fps', 60), sub = +arg('sub', 4), shutter = +arg('shutter', 0.5);
const start = +arg('start', 0), endArg = arg('end', null), crf = +arg('crf', 15), preset = String(arg('preset', 'slow'));
const out = path.resolve(ROOT, String(arg('out', `out/svetlo-na-miru_${h}p${fps}.mp4`))), q = String(arg('q', ''));
fs.mkdirSync(path.dirname(out), { recursive: true });

const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'warning', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(fps), '-i', '-',
  '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
  '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
let ffClosed = false; ff.on('close', (c) => { ffClosed = true; console.log('ffmpeg skončil, kód', c); });
const expected = w * h * 4; let frames = 0; const t0 = Date.now();
let doneResolve; const done = new Promise((r) => (doneResolve = r));

const { srv, port } = await startServer((req, res, u) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    if (u.searchParams.get('done')) { res.writeHead(200); res.end('ok'); doneResolve(); return; }
    const buf = Buffer.concat(chunks);
    if (buf.length !== expected) { res.writeHead(400); res.end('bad size ' + buf.length); console.log('!! špatná velikost snímku', buf.length, 'očekáváno', expected); return; }
    const ok = ff.stdin.write(buf);
    frames++;
    const fin = () => { res.writeHead(200); res.end('ok'); };
    if (ok) fin(); else ff.stdin.once('drain', fin);
  });
});
const browser = await launch({ w, h });
let code = 0;
try {
  const page = await browser.newPage(); wireConsole(page, false);
  await page.goto(`http://127.0.0.1:${port}/${String(arg('src', 'src'))}/index.html?render=1&w=${w}&h=${h}${q ? '&' + q.replace(/^[?&]/, '') : ''}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__ready === true', { timeout: 300000, polling: 200 });
  const dur = await page.evaluate('window.__DURATION');
  const end = endArg === null ? dur : +endArg;
  console.log(`render ${w}x${h} @ ${fps} fps, ${sub} podsnímky, ${start}–${end} s → ${path.relative(ROOT, out)}`);
  const r = await page.evaluate((o) => window.__renderVideo(o), { fps, sub, shutter, start, end, sink: '/frame' });
  await done;
  console.log(`hotovo: ${r.frames} snímků za ${r.seconds.toFixed(0)} s (${(r.seconds / r.frames).toFixed(3)} s/snímek)`);
} catch (e) { console.log('CHYBA: ' + (e.stack || e)); code = 1; }
ff.stdin.end();
await new Promise((r) => (ffClosed ? r() : ff.on('close', r)));
await browser.close().catch(() => {}); srv.close();
console.log(`celkem ${frames} snímků, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(code);
