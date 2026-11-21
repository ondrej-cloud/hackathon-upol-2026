// Pracovní vlákno pro tools/mapa-ao-bake.mjs: skutečný ray tracing okolní okluze proti natočeným krabicím budov.
// Každé vlákno si atomickým čítačem bere celé řádky textur (sever nahoře) a zapisuje AO 0..1 do sdíleného pole,
// -1 = střed texelu leží uvnitř půdorysu budovy (doplní se později z okolí).
import { workerData, parentPort } from 'node:worker_threads';

const { R, S, N, MAXD, OZ, G0, CS, GN, maxHall } = workerData;
const B = new Float64Array(workerData.boxes);          // po 6: cx, cy, cos, sin, pul, vyska
const cStart = new Int32Array(workerData.cellStart);   // GN*GN + 1
const cIdx = new Int32Array(workerData.cellIdx);
const cMaxH = new Float32Array(workerData.cellMaxH);
const cNear = new Uint8Array(workerData.cellNear);
const out = new Float32Array(workerData.out);
const cnt = new Int32Array(workerData.counter);
const cntRays = new Float64Array(workerData.stat);

/* stratifikované vzorky (u1, u2) na mřížce sqrt(N) x sqrt(N) (nebo n1 x n2) s pevným rozmítnutím uvnitř buněk */
let n1 = Math.round(Math.sqrt(N)); while (N % n1) n1--; const n2 = N / n1;
const U1 = new Float64Array(N), U2 = new Float64Array(N);
function hash32(a) { a |= 0; a = Math.imul(a ^ (a >>> 16), 0x7feb352d); a = Math.imul(a ^ (a >>> 15), 0x846ca68b); return (a ^ (a >>> 16)) >>> 0; }
for (let i = 0, k = 0; i < n1; i++) for (let j = 0; j < n2; j++, k++) {
  U1[k] = (i + (hash32(k * 2 + 11) / 4294967296)) / n1;
  U2[k] = (j + (hash32(k * 2 + 12) / 4294967296)) / n2;
}
const px = S / R;
const tTop = (maxHall - OZ);

function insideFootprint(x, y) {
  const ix = Math.floor((x - G0) / CS), iy = Math.floor((y - G0) / CS);
  if (ix < 0 || iy < 0 || ix >= GN || iy >= GN) return false;
  const c = iy * GN + ix;
  for (let q = cStart[c], e = cStart[c + 1]; q < e; q++) {
    const b = cIdx[q] * 6, dx = x - B[b], dy = y - B[b + 1], co = B[b + 2], si = B[b + 3], h = B[b + 4];
    const lx = dx * co + dy * si, lz = dx * si - dy * co;
    if (lx <= h && lx >= -h && lz <= h && lz >= -h) return true;
  }
  return false;
}

/* jeden paprsek: počátek (ox, oy, OZ), směr (dx, dy, dz) jednotkový, dz > 0. Vrací vzdálenost zásahu nebo MAXD. */
function trace(ox, oy, dx, dy, dz) {
  let best = MAXD;
  const tLim = Math.min(MAXD, tTop / dz);
  const gx = (ox - G0) / CS, gy = (oy - G0) / CS;
  let ix = Math.floor(gx), iy = Math.floor(gy);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const adx = Math.abs(dx), ady = Math.abs(dy);
  const tdx = adx > 1e-12 ? CS / adx : Infinity, tdy = ady > 1e-12 ? CS / ady : Infinity;
  let tnx = adx > 1e-12 ? ((dx > 0 ? ix + 1 - gx : gx - ix) * CS) / adx : Infinity;
  let tny = ady > 1e-12 ? ((dy > 0 ? iy + 1 - gy : gy - iy) * CS) / ady : Infinity;
  let t0 = 0;
  for (;;) {
    if (ix < 0 || iy < 0 || ix >= GN || iy >= GN) break;
    const c = iy * GN + ix;
    const tExit = tnx < tny ? tnx : tny;
    if (OZ + t0 * dz < cMaxH[c]) {
      for (let q = cStart[c], e = cStart[c + 1]; q < e; q++) {
        const b = cIdx[q] * 6;
        const rx = ox - B[b], ry = oy - B[b + 1], co = B[b + 2], si = B[b + 3], h = B[b + 4];
        let tn = 0, tf = (B[b + 5] - OZ) / dz;
        if (tf > best) tf = best;
        // lokální osa X
        const lo = rx * co + ry * si, ld = dx * co + dy * si;
        if (ld > 1e-12 || ld < -1e-12) {
          let t1 = (-h - lo) / ld, t2 = (h - lo) / ld;
          if (t1 > t2) { const w = t1; t1 = t2; t2 = w; }
          if (t1 > tn) tn = t1; if (t2 < tf) tf = t2;
          if (tn > tf) continue;
        } else if (lo > h || lo < -h) continue;
        // lokální osa Z
        const mo = rx * si - ry * co, md = dx * si - dy * co;
        if (md > 1e-12 || md < -1e-12) {
          let t1 = (-h - mo) / md, t2 = (h - mo) / md;
          if (t1 > t2) { const w = t1; t1 = t2; t2 = w; }
          if (t1 > tn) tn = t1; if (t2 < tf) tf = t2;
          if (tn > tf) continue;
        } else if (mo > h || mo < -h) continue;
        best = tn;
      }
    }
    if (best <= tExit || tExit >= tLim) break;
    t0 = tExit;
    if (tnx < tny) { ix += sx; tnx += tdx; } else { iy += sy; tny += tdy; }
  }
  return best;
}

let rays = 0;
for (;;) {
  const j = Atomics.add(cnt, 0, 1);
  if (j >= R) break;
  const y = S / 2 - (j + 0.5) * px;
  for (let i = 0; i < R; i++) {
    const x = -S / 2 + (i + 0.5) * px, o = j * R + i;
    const gix = Math.floor((x - G0) / CS), giy = Math.floor((y - G0) / CS);
    if (gix < 0 || giy < 0 || gix >= GN || giy >= GN || !cNear[giy * GN + gix]) { out[o] = 1; continue; }
    if (insideFootprint(x, y)) { out[o] = -1; continue; }
    /* rotace vzorků podle hashe texelu (Cranley–Patterson): žádné pruhy, jen jemný šum */
    const hh = hash32(i * 73856093 ^ j * 19349663 ^ 0x5bd1e995);
    const r1 = (hh & 0xffff) / 65536, r2 = (hh >>> 16) / 65536;
    let occ = 0;
    for (let k = 0; k < N; k++) {
      let u1 = U1[k] + r1; if (u1 >= 1) u1 -= 1;
      let u2 = U2[k] + r2; if (u2 >= 1) u2 -= 1;
      const st = Math.sqrt(u1), dz = Math.sqrt(1 - u1), ph = 2 * Math.PI * u2;
      const t = trace(x, y, st * Math.cos(ph), st * Math.sin(ph), dz);
      if (t < MAXD) { const w = 1 - t / MAXD; occ += w * w; }
    }
    rays += N;
    out[o] = 1 - occ / N;
  }
}
cntRays[workerData.id] = rays;
parentPort.postMessage('ok');
