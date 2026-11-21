// Průběh jasu videa po snímcích (pravidlo zadání: „jas se mění nejrychleji během jedné sekundy“, krok 5 je nejjasnější místo úvodu).
//   node tools/jas-videa.mjs out/uvod/uvod_b.mp4
// Vypíše pro každý krok nejnižší, nejvyšší a průměrný jas (0–255) a nejrychlejší změny jasu během 0,5 s a 1 s.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.resolve(ROOT, process.argv[2] || 'out/uvod/uvod_b.mp4');
const K = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'uvod', 'kroky.json'), 'utf8'));
const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'scale=320:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
const y = [...r.stdout.matchAll(/YAVG=([\d.]+)/g)].map(m => (+m[1] - 16) * 255 / 219);   // rozsah TV → 0–255
const fps = K.fps; const at = (t) => y[Math.min(y.length - 1, Math.max(0, Math.round(t * fps)))];
console.log(`${path.basename(file)}: ${y.length} snímků, ${(y.length / fps).toFixed(1)} s`);
for (const k of K.kroky) {
  const a = Math.round(k.start * fps), b = Math.min(y.length, Math.round(k.konec * fps)); const seg = y.slice(a, b); if (!seg.length) continue;
  const act = y.slice(a, Math.round(k.konecAkce * fps));
  let d05 = 0, t05 = 0, d10 = 0, t10 = 0;
  for (let i = a; i < b; i++) { const j5 = Math.min(b - 1, i + Math.round(0.5 * fps)), j10 = Math.min(b - 1, i + fps); const e5 = Math.abs(y[j5] - y[i]), e10 = Math.abs(y[j10] - y[i]); if (e5 > d05) { d05 = e5; t05 = i / fps; } if (e10 > d10) { d10 = e10; t10 = i / fps; } }
  console.log(`krok ${k.krok}: jas ${Math.min(...seg).toFixed(0)}–${Math.max(...seg).toFixed(0)} (průměr děje ${(act.reduce((p, c) => p + c, 0) / Math.max(1, act.length)).toFixed(0)}, na konci děje ${at(k.konecAkce - 0.05).toFixed(0)})   největší změna za 0,5 s: ${d05.toFixed(0)} (v ${t05.toFixed(1)} s, ${(t05 - k.start).toFixed(1)} s od stisku), za 1 s: ${d10.toFixed(0)} (v ${t10.toFixed(1)} s)`);
}
