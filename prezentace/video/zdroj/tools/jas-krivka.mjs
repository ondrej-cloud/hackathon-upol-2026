// Křivka jasu videa po 0,1 s v zadaném úseku:  node tools/jas-krivka.mjs out/uvod/uvod_draft.mp4 20 24.5 [68.5 72 ...]
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.resolve(ROOT, process.argv[2]);
const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'scale=320:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
const y = [...r.stdout.matchAll(/YAVG=([\d.]+)/g)].map(m => (+m[1] - 16) * 255 / 219);
const fps = 30;
for (let i = 3; i + 1 < process.argv.length; i += 2) {
  const a = +process.argv[i], b = +process.argv[i + 1]; let s = '';
  for (let t = a; t <= b + 1e-6; t += 0.1) s += `${t.toFixed(1)}:${y[Math.min(y.length - 1, Math.round(t * fps))].toFixed(0)}  `;
  console.log(`[${a}–${b} s]  ` + s);
}
