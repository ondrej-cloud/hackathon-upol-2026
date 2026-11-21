// Tramvaje – nízkopodlažní kloubové tramvaje jezdí po skutečných kolejích (roads.rails k='tram').
// Stateless: poloha = čistá funkce p.trafficClock. 3 sekce se řetězí po křivce (klouby v bodech cesty).
// Draw calls: 2 InstancedMesh těla (kabina, střední díl) + záře (billboardy) + světelné skvrny na zemi = 4.

const L_CAB = 10.5, L_MID = 9.0, NOSE = 3.2;
const HINGE = [-15, -4.5, 4.5, 15];          // pozice kloubů od středu tramvaje [m]
const N_TRAMS = 17, MAX_PATHS = 10;

export default {
  name: 'trams',
  async create(ctx) {
    const { THREE, G, glsl, util } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const R = await ctx.load('roads');

    // ---------------------------------------------------------------- 1) cesty z kolejí
    let segs = R.rails.filter(r => r.k === 'tram' && r.p.length >= 4).map(r => { const a = []; for (let i = 0; i < r.p.length; i += 2) a.push([r.p[i], r.p[i + 1]]); return a; });
    const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (let guard = 0, ch = true; ch && guard < 2000; guard++) {
      ch = false;
      for (let i = 0; i < segs.length && !ch; i++) for (let j = i + 1; j < segs.length && !ch; j++) {
        const a = segs[i], b = segs[j]; let m = null;
        if (dd(a[a.length - 1], b[0]) < 3) m = a.concat(b);
        else if (dd(a[a.length - 1], b[b.length - 1]) < 3) m = a.concat(b.slice().reverse());
        else if (dd(a[0], b[b.length - 1]) < 3) m = b.concat(a);
        else if (dd(a[0], b[0]) < 3) m = b.slice().reverse().concat(a);
        if (m) { segs[i] = m; segs.splice(j, 1); ch = true; }
      }
    }
    // převzorkování po 1 m + vyhlazení (zlomy polylinie → poloměry oblouků)
    const toPath = (pl) => {
      const cum = [0]; for (let i = 1; i < pl.length; i++) cum.push(cum[i - 1] + dd(pl[i], pl[i - 1]));
      const len = cum[cum.length - 1], n = Math.floor(len) + 1; let X = new Float32Array(n), Z = new Float32Array(n);
      for (let k = 0, i = 0; k < n; k++) { while (i < pl.length - 2 && cum[i + 1] < k) i++; const f = (k - cum[i]) / Math.max(cum[i + 1] - cum[i], 1e-6); X[k] = pl[i][0] + (pl[i + 1][0] - pl[i][0]) * f; Z[k] = pl[i][1] + (pl[i + 1][1] - pl[i][1]) * f; }
      for (let pass = 0; pass < 3; pass++) { const X2 = X.slice(), Z2 = Z.slice(); for (let k = 5; k < n - 5; k++) { let sx = 0, sz = 0; for (let o = -5; o <= 5; o++) { sx += X[k + o]; sz += Z[k + o]; } X2[k] = sx / 11; Z2[k] = sz / 11; } X = X2; Z = Z2; }
      return { n, X, Z, len: n - 1 };
    };
    const cands = segs.map(toPath).filter(c => c.len > 400).sort((a, b) => b.len - a.len);
    const chosen = [];
    for (const c of cands) {
      if (chosen.length >= MAX_PATHS) break;
      let near = 0, tot = 0;
      for (let k = 0; k < c.n; k += 20) { tot++; let hit = false; for (const o of chosen) { for (let q = 0; q < o.n; q += 3) { if (Math.hypot(o.X[q] - c.X[k], o.Z[q] - c.Z[k]) < 4) { hit = true; break; } } if (hit) break; } if (hit) near++; }
      if (tot && near / tot > 0.5) continue;
      chosen.push(c);
    }
    if (!chosen.length) return { update() {} };
    // počty tramvají na cestu úměrně délce (≥1)
    const totLen = chosen.reduce((s, c) => s + c.len, 0); chosen.forEach(c => { c.cnt = Math.max(1, Math.floor(N_TRAMS * c.len / totLen)); });
    let sum = chosen.reduce((s, c) => s + c.cnt, 0); for (let i = 0; sum < N_TRAMS; i = (i + 1) % chosen.length) { chosen[i].cnt++; sum++; }
    const rnd = util.rng(4242);
    const trams = [];
    for (const c of chosen) for (let k = 0; k < c.cnt; k++) trams.push({ path: c, phase: (k / c.cnt + rnd() * 0.5 / c.cnt) * Math.PI * 2 + rnd() * 0.3, vpk: 10 + rnd() * 2, seed: rnd() });
    const NT = trams.length;
    trams.forEach((t, i) => { t.rank = ((i * 7) % NT) / NT; });

    const lerpPt = (c, s, out) => { s = Math.min(Math.max(s, 0), c.len - 1e-3); const i = Math.floor(s), f = s - i; out[0] = c.X[i] + (c.X[i + 1] - c.X[i]) * f; out[1] = c.Z[i] + (c.Z[i + 1] - c.Z[i]) * f; };

    // ---------------------------------------------------------------- 2) geometrie sekcí
    const P = [], Nn = [], Part = [], Idx = [];
    const vtx = (x, y, z, nx, ny, nz, part) => { P.push(x, y, z); Nn.push(nx, ny, nz); Part.push(part); return P.length / 3 - 1; };
    // poloprofil karoserie (pravá strana od spodku přes střechu), pak zrcadlově
    const half = (hw, yb) => {
      const pts = [[hw * 0.93, yb], [hw, yb + 0.12], [hw, 0.9], [hw, 1.6], [hw, 2.4], [hw, 2.6]];
      const rc = 0.72; for (let a = 1; a <= 4; a++) { const t = a / 4 * Math.PI / 2; pts.push([hw - rc + rc * Math.cos(t), 2.6 + 0.7 * Math.sin(t)]); }
      pts.push([hw * 0.3, 3.34], [0, 3.37]); return pts;
    };
    const ringPts = (sx, u, yb0) => {            // vrací body prstence [x,y,zShift] (u = 0..1 pozice v nose)
      const hw = 1.25 * sx, h = half(hw, yb0), pts = [];
      const ytop = 3.3 - 0.5 * u * u, yb = yb0 + 0.32 * u * u;
      const tr = (p) => { const yr = (p[1] - yb0) / (3.37 - yb0); const y = yb + (p[1] - yb0) * (ytop - yb) / (3.3 - yb0); return [p[0], y, -0.55 * Math.pow(u, 1.4) * Math.pow(Math.max(yr, 0), 1.6)]; };
      for (let i = 0; i < h.length; i++) pts.push(tr(h[i]));
      for (let i = h.length - 2; i >= 0; i--) pts.push(tr([-h[i][0], h[i][1]]));
      return pts;
    };
    // pás: prstence = [{z, sx, u}] s analytickými normálami (konečné diference)
    const strip = (rings, part) => {
      const M = ringPts(1, 0, 0.32).length, V = rings.map(r => ringPts(r.sx, r.u || 0, 0.32).map(p => [p[0], p[1], r.z + p[2]]));
      const base = P.length / 3;
      for (let i = 0; i < V.length; i++) for (let j = 0; j < M; j++) {
        const a = V[Math.min(i + 1, V.length - 1)][j], b = V[Math.max(i - 1, 0)][j], c = V[i][Math.min(j + 1, M - 1)], d = V[i][Math.max(j - 1, 0)];
        const di = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dj = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
        let n = [di[1] * dj[2] - di[2] * dj[1], di[2] * dj[0] - di[0] * dj[2], di[0] * dj[1] - di[1] * dj[0]];
        const l = Math.hypot(...n) || 1; n = n.map(v => v / l); const v = V[i][j];
        if (n[0] * v[0] + n[1] * (v[1] - 1.7) < 0) n = n.map(q => -q);
        vtx(v[0], v[1], v[2], n[0], n[1], n[2], part);
      }
      for (let i = 0; i < V.length - 1; i++) for (let j = 0; j < M - 1; j++) { const a = base + i * M + j, b = a + 1, c = a + M, d = c + 1; Idx.push(a, c, b, b, c, d); }
    };
    const capRing = (z, sxA, sxB, nz, part) => {   // mezikruží (schod mezi karoserií a měchem)
      const A = ringPts(sxA, 0, 0.32), B = ringPts(sxB, 0, 0.32), base = P.length / 3, M = A.length;
      for (let j = 0; j < M; j++) vtx(A[j][0], A[j][1], z, 0, 0, nz, part);
      for (let j = 0; j < M; j++) vtx(B[j][0], B[j][1], z, 0, 0, nz, part);
      for (let j = 0; j < M - 1; j++) Idx.push(base + j, base + j + 1, base + M + j, base + j + 1, base + M + j + 1, base + M + j);
    };
    const box = (cx, cy, cz, sx, sy, sz, part) => {
      const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      for (const n of F) { const ax = n[0] ? 0 : n[1] ? 1 : 2, u = (ax + 1) % 3, w = (ax + 2) % 3, s = [sx, sy, sz], base = P.length / 3;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0]; p[ax] = n[ax] * s[ax] / 2; p[u] = a * s[u] / 2; p[w] = b * s[w] / 2; vtx(cx + p[0], cy + p[1], cz + p[2], n[0], n[1], n[2], part); }
        Idx.push(base, base + 1, base + 2, base, base + 2, base + 3); }
    };
    const beam = (a, b, w, part) => {          // tenký trám mezi dvěma body (pantograf)
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, cz = (a[2] + b[2]) / 2;
      const ux = d[0] / l, uy = d[1] / l, uz = d[2] / l; const base0 = P.length / 3;
      // lokální osa: délka podél d; boční směr = x (nebo z, pokud d || x)
      let s = [1, 0, 0]; if (Math.abs(ux) > 0.9) s = [0, 0, 1];
      let t = [uy * s[2] - uz * s[1], uz * s[0] - ux * s[2], ux * s[1] - uy * s[0]]; const tl = Math.hypot(...t); t = t.map(v => v / tl);
      s = [t[1] * uz - t[2] * uy, t[2] * ux - t[0] * uz, t[0] * uy - t[1] * ux];
      const corners = []; for (const e of [-1, 1]) for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) corners.push([a[0] + (b[0] - a[0]) * (e + 1) / 2 + s[0] * p * w + t[0] * q * w, a[1] + (b[1] - a[1]) * (e + 1) / 2 + s[1] * p * w + t[1] * q * w, a[2] + (b[2] - a[2]) * (e + 1) / 2 + s[2] * p * w + t[2] * q * w]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; const q = [corners[i], corners[j], corners[4 + j], corners[4 + i]]; const nv = [(q[0][0] + q[2][0]) / 2 - cx, (q[0][1] + q[2][1]) / 2 - cy, (q[0][2] + q[2][2]) / 2 - cz]; const nl = Math.hypot(...nv) || 1; const bb = P.length / 3; for (const c of q) vtx(c[0], c[1], c[2], nv[0] / nl, nv[1] / nl, nv[2] / nl, part); Idx.push(bb, bb + 1, bb + 2, bb, bb + 2, bb + 3); }
    };
    const bogie = (z) => { box(0, 0.26, z, 1.7, 0.36, 2.4, 3); box(-0.8, 0.22, z - 0.8, 0.14, 0.34, 0.34, 3); box(0.8, 0.22, z - 0.8, 0.14, 0.34, 0.34, 3); box(-0.8, 0.22, z + 0.8, 0.14, 0.34, 0.34, 3); box(0.8, 0.22, z + 0.8, 0.14, 0.34, 0.34, 3); };

    const bodyRings = (z0, z1, n) => { const r = []; for (let i = 0; i <= n; i++) r.push({ z: z0 + (z1 - z0) * i / n, sx: 1, u: 0 }); return r; };
    const build = (kind) => {
      P.length = 0; Nn.length = 0; Part.length = 0; Idx.length = 0;
      const L = kind === 'cab' ? L_CAB : L_MID, zb = -L / 2 + 0.4, zf = L / 2 - 0.4;
      // zadní měch
      capRing(zb, 1, 0.92, 1, 1); strip([{ z: -L / 2, sx: 0.92 }, { z: zb, sx: 0.92 }], 1); capRing(-L / 2, 0.92, 0.84, -1, 1);
      if (kind === 'cab') {
        const z0 = L / 2 - NOSE; strip(bodyRings(zb, z0, 6), 0);
        const nr = []; for (let i = 0; i <= 12; i++) { const u = i / 12; nr.push({ z: z0 + NOSE * u, sx: 1 - 0.56 * Math.pow(u, 3.0), u }); } strip(nr, 2);
        // čelo: uzavření vějířem
        const last = ringPts(nr[12].sx, 1, 0.32), zt = nr[12].z, M = last.length; let cx = 0, cy = 0, cz = 0; last.forEach(p => { cy += p[1]; cz += zt + p[2]; }); cy /= M; cz /= M;
        const c0 = vtx(0, cy, cz, 0, 0.1, 1, 2); const b = P.length / 3; last.forEach(p => vtx(p[0], p[1], zt + p[2], 0, 0.18, 1, 2)); for (let j = 0; j < M - 1; j++) Idx.push(c0, b + j + 1, b + j);
        box(0, 3.45, -1.8, 1.7, 0.2, 2.3, 4); box(0, 3.43, 1.0, 1.2, 0.16, 1.5, 4);
        bogie(-3.4); bogie(1.6);
      } else {
        strip(bodyRings(zb, zf, 8), 0);
        capRing(zf, 1, 0.92, -1, 1); strip([{ z: zf, sx: 0.92 }, { z: L / 2, sx: 0.92 }], 1); capRing(L / 2, 0.92, 0.84, 1, 1);
        // střešní pantograf: základna + spodní rameno + horní rameno + sběrač
        const y0 = 3.4; box(-0.55, y0 + 0.05, 0.2, 0.12, 0.1, 0.9, 3); box(0.55, y0 + 0.05, 0.2, 0.12, 0.1, 0.9, 3);
        beam([-0.5, y0 + 0.1, -0.1], [-0.28, y0 + 1.15, 0.55], 0.035, 3); beam([0.5, y0 + 0.1, -0.1], [0.28, y0 + 1.15, 0.55], 0.035, 3);
        beam([-0.5, y0 + 0.1, 0.5], [-0.28, y0 + 1.15, 0.55], 0.03, 3); beam([0.5, y0 + 0.1, 0.5], [0.28, y0 + 1.15, 0.55], 0.03, 3);
        beam([-0.28, y0 + 1.15, 0.55], [-0.05, y0 + 1.75, 0.1], 0.03, 3); beam([0.28, y0 + 1.15, 0.55], [0.05, y0 + 1.75, 0.1], 0.03, 3);
        beam([-0.95, y0 + 1.8, 0.1], [0.95, y0 + 1.8, 0.1], 0.04, 3);
        box(0, 3.43, -2.4, 1.6, 0.18, 2.0, 4); box(0, 3.43, 2.6, 1.2, 0.14, 1.2, 4);
        bogie(-2.6); bogie(2.6);
      }
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P.slice(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn.slice(), 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(Part.slice(), 1));
      g.setIndex(Idx.slice()); return g;
    };
    const gCab = build('cab'), gMid = build('mid');
    let triCount = 0;

    // ---------------------------------------------------------------- 3) materiály
    const bodyVS = `${head}
      attribute float aPart; attribute float aSeed; attribute vec2 aLamp; attribute float aFade;
      varying vec3 vL; varying vec3 vNL; varying vec3 vN; varying vec3 vW; varying float vPart; varying float vSeed; varying vec2 vLamp; varying float vFade;
      void main(){ vL = position; vNL = normal; vPart = aPart; vSeed = aSeed; vLamp = aLamp; vFade = aFade;
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w; }`;
    const bodyFS = `${head}
      uniform float uKind; // 0 kabina, 1 střední díl
      varying vec3 vL; varying vec3 vNL; varying vec3 vN; varying vec3 vW; varying float vPart; varying float vSeed; varying vec2 vLamp; varying float vFade;
      float dither(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }
      void main(){
        float rm = revealMask(vW.xz); if (rm < 0.03 || vFade * (0.35 + 0.65 * rm) < dither()) discard;
        vec3 nl = normalize(vNL); vec3 n = normalize(vN); vec3 V = normalize(uCamPos - vW);
        float y = vL.y, z = vL.z, ax = abs(vL.x);
        float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);
        int part = int(vPart + 0.5);
        vec3 red = vec3(0.17, 0.012, 0.02), cream = vec3(0.62, 0.55, 0.40), grey = vec3(0.14, 0.15, 0.17);
        vec3 alb = red; float gloss = 0.6; vec3 emis = vec3(0.0);
        float sideF = smoothstep(0.55, 0.8, abs(nl.x));
        // pruh oken (boční plochy a boky nosu)
        float inBand = step(1.12, y) * step(y, 2.58);
        float cellW = 1.5; float zc = z + (uKind > 0.5 ? 0.35 : 0.9);
        float cell = floor(zc / cellW), f = fract(zc / cellW);
        // dveře: ve střední sekci 2×, v kabině 1×
        float door = 0.0; if (uKind > 0.5) door = step(abs(abs(z) - 2.0), 0.62); else door = step(abs(z + 2.1), 0.62);
        float pillar = (1.0 - smoothstep(0.045, 0.06, f)) + smoothstep(0.94, 0.955, f); pillar = clamp(pillar + door * (1.0 - smoothstep(0.0, 0.012, abs(abs(z) - (uKind > 0.5 ? 2.0 : 0.0)) )), 0.0, 1.0);
        if (door > 0.5) { float zd = (uKind > 0.5) ? abs(z) - 2.0 : z + 2.1; pillar = max(pillar, 1.0 - smoothstep(0.012, 0.03, abs(zd))); }
        float isNoseFront = 0.0;
        float noseG = (part == 2 && z > 3.15 && y > 1.2 && y < 2.75) ? 1.0 : 0.0;
        float glass = sideF * inBand * (1.0 - pillar) * (1.0 - float(part == 1)) * (1.0 - noseG);
        // lakovaná karoserie: spodek červený, horní lišta krémová, střecha šedá
        if (y < 0.56) { alb = vec3(0.012); gloss = 0.2; }
        else if (y < 1.12) { alb = red; if (y > 1.02) alb = mix(red, cream, 0.9); }
        else if (y < 2.58) { alb = mix(red, vec3(0.10, 0.012, 0.018), 0.4); }
        else { alb = cream * 0.9; if (nl.y > 0.45) alb = grey * (0.8 + 0.4 * vnoise(vL.xz * 3.0)); }
        // dveřní křídla – krémová + šedá, jemné svislé spáry
        if (door > 0.5 && y > 0.56 && y < 2.58) alb = mix(alb, vec3(0.10, 0.1, 0.11), 0.7);
        // červená značka v horní krémové liště
        if (y > 2.58 && y < 2.8 && nl.y < 0.45) alb = mix(alb, red, step(0.35, fract(z * 0.17 + vSeed * 3.0)) * 0.0 + smoothstep(0.7, 0.9, sin(z * 0.9 + 1.0)) * 0.5);
        if (part == 4) { alb = vec3(0.17, 0.18, 0.2); gloss = 0.3; }
        if (part == 3) { alb = vec3(0.025, 0.026, 0.03); gloss = 0.15; }
        if (part == 1) { alb = vec3(0.012, 0.012, 0.014); gloss = 0.05; float rib = 0.5 + 0.5 * sin(z * 70.0); alb *= 0.4 + 0.9 * rib; }
        // okna – souvislý svítící pás s vnitřkem, siluety cestujících
        if (glass > 0.5) {
          float h1 = hash11(cell * 7.3 + vSeed * 91.0);
          float lightV = mix(1.2, 1.9, h1) * (0.8 + 0.5 * smoothstep(1.3, 2.5, y));
          vec2 pc = vec2(z * 1.9 + vSeed * 40.0, 0.0); float pcell = floor(pc.x); float pf = fract(pc.x);
          float hp = hash11(pcell * 3.1 + 17.0 + vSeed * 13.0);
          float pres = step(0.62, hp);
          float head = smoothstep(0.17, 0.12, length(vec2((pf - 0.5) * 0.53, y - 1.78 - hp * 0.12)));
          float shld = smoothstep(0.30, 0.22, length(vec2((pf - 0.5) * 0.53 * 0.7, (y - 1.40) * 1.25)));
          float seatBack = smoothstep(0.0, 0.1, abs(pf - 0.5) - 0.38) * step(y, 1.55) * 0.35;
          float sil = pres * max(head, shld) * 0.85 + seatBack;
          float edge = smoothstep(1.12, 1.25, y) * smoothstep(2.58, 2.46, y);
          vec3 win = vec3(1.0, 0.80, 0.56) * lightV * (1.0 - sil) * edge;
          // dveře – o trochu chladnější a jasnější
          win = mix(win, vec3(1.0, 0.9, 0.72) * 2.4 * edge, door * 0.6);
          // odraz oblohy ve skle
          win += uFogColor * fres * 0.9;
          alb = vec3(0.01); emis = win; gloss = 0.0;
        }
        // čelní okno kabiny – tmavé sklo s odrazem + slabý pult řidiče
        if (noseG > 0.5) { isNoseFront = 1.0;
          float edgeX = smoothstep(0.0, 0.07, 1.25 - ax - 0.0 - (1.0 - 0.0) * 0.0);
          vec3 gl = vec3(0.004, 0.005, 0.008) + uFogColor * (0.05 + 0.9 * fres) + vec3(0.9, 0.55, 0.25) * 0.03 * smoothstep(1.2, 2.0, y);
          alb = mix(alb, vec3(0.005), isNoseFront); emis = mix(emis, gl + vec3(0.05, 0.04, 0.03) * smoothstep(1.6, 1.3, y), isNoseFront);
        }
        // osvětlení: ambient + vlivy lamp (teplé, prostorově proměnné) + okenní spill na dolní pás
        float up = 0.5 + 0.5 * n.y;
        vec3 amb = (vec3(0.014, 0.018, 0.03) + vec3(0.20, 0.22, 0.28) * uDaylight) * up;
        float pool = 0.4 + 0.9 * vnoise(vW.xz * 0.045);
        vec3 lampL = vec3(1.0, 0.52, 0.18) * 0.16 * uLampsOn * pool * (0.35 + 0.65 * max(n.y, 0.0) + 0.3 * (1.0 - abs(n.y)));
        float spill = exp(-max(y - 1.1, 0.0) * 1.8) * step(y, 1.12) * sideF;
        vec3 col = alb * (amb + lampL) + alb * vec3(1.0, 0.75, 0.5) * spill * 0.55;
        // krémová horní lišta zespodu osvětlená okny
        col += cream * vec3(1.0, 0.8, 0.55) * 0.12 * smoothstep(2.58, 2.7, y) * step(y, 3.0) * sideF;
        // leštěný lak: odraz oblohy/mlhy a odlesk lamp
        col += (uFogColor * 0.6 + vec3(0.9, 0.5, 0.2) * 0.12 * uLampsOn * pool) * fres * gloss * 0.9;
        col += emis;
        // světla na nose: hlavní (bílá) / zadní (červená) podle směru jízdy
        if (part == 2) {
          vec3 pw = vec3(abs(vL.x), vL.y, vL.z); float zt = ${(L_CAB / 2).toFixed(2)};
          float dH = length(vec3(pw.x - 0.5, pw.y - 0.72, (pw.z - zt) * 0.35)); float dT = length(vec3(pw.x - 0.5, pw.y - 0.95, (pw.z - zt) * 0.35));
          col += vec3(1.0, 0.95, 0.82) * 14.0 * smoothstep(0.17, 0.09, dH) * vLamp.x;
          col += vec3(1.0, 0.10, 0.04) * 5.0 * smoothstep(0.15, 0.08, dT) * vLamp.y;
          col += vec3(1.0, 0.9, 0.75) * 3.0 * smoothstep(0.07, 0.03, length(vec3(pw.x - 0.0, pw.y - 2.88, (pw.z - zt + 0.55) * 0.4))) * vLamp.x;
        }
        col += revealFront(vW.xz) * vec3(0.8, 0.88, 1.0) * 2.0;
        gl_FragColor = vec4(applyFog(col, vW), 1.0);
      }`;
    const mkBody = (kind) => new THREE.ShaderMaterial({ uniforms: { ...G, uKind: { value: kind } }, vertexShader: bodyVS, fragmentShader: bodyFS, side: THREE.DoubleSide });

    const NI_CAB = NT * 2, NI_MID = NT;
    const mkInst = (geo, n, mat) => {
      const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); geo.setAttribute('aLamp', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('aFade', new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage)); return m;
    };
    const cabMesh = mkInst(gCab, NI_CAB, mkBody(0)), midMesh = mkInst(gMid, NI_MID, mkBody(1));
    ctx.scene.add(cabMesh, midMesh);
    triCount = (gCab.index.count * 2 * NT + gMid.index.count * NT) / 3;
    trams.forEach((t, i) => { cabMesh.geometry.attributes.aSeed.array[i * 2] = t.seed; cabMesh.geometry.attributes.aSeed.array[i * 2 + 1] = t.seed; midMesh.geometry.attributes.aSeed.array[i] = t.seed; });
    cabMesh.geometry.attributes.aSeed.needsUpdate = midMesh.geometry.attributes.aSeed.needsUpdate = true;

    // záře (billboardy)
    const NG = NT * 6;
    const quad = new THREE.PlaneGeometry(2, 2);
    const gg = new THREE.InstancedBufferGeometry(); gg.index = quad.index; gg.setAttribute('position', quad.attributes.position); gg.instanceCount = NG;
    const aPS = new THREE.InstancedBufferAttribute(new Float32Array(NG * 4), 4).setUsage(THREE.DynamicDrawUsage), aCol = new THREE.InstancedBufferAttribute(new Float32Array(NG * 3), 3).setUsage(THREE.DynamicDrawUsage);
    gg.setAttribute('aPS', aPS); gg.setAttribute('aCol', aCol);
    const glow = new THREE.Mesh(gg, new THREE.ShaderMaterial({ uniforms: { ...G }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `${head} attribute vec4 aPS; attribute vec3 aCol; varying vec2 vUv; varying vec3 vC;
        void main(){ vUv = position.xy; float fog = fogTransmit(aPS.xyz); vC = aCol * fog; vec4 mv = viewMatrix * vec4(aPS.xyz, 1.0); mv.xy += position.xy * aPS.w; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${head} varying vec2 vUv; varying vec3 vC;
        void main(){ float r2 = dot(vUv, vUv); if (r2 > 1.0) discard; float g = exp(-r2 * 14.0) + 0.18 * exp(-r2 * 4.0); g *= 1.0 - smoothstep(0.7, 1.0, r2); gl_FragColor = vec4(vC * g, 1.0); }` }));
    glow.frustumCulled = false; glow.renderOrder = 11; ctx.scene.add(glow);

    // světelné skvrny na zemi (reflektory dopředu, červeně dozadu)
    const NW = NT * 2, qg = new THREE.PlaneGeometry(1, 1);
    const wg = new THREE.InstancedBufferGeometry(); wg.index = qg.index; wg.setAttribute('position', qg.attributes.position); wg.instanceCount = NW;
    const wPos = new THREE.InstancedBufferAttribute(new Float32Array(NW * 4), 4).setUsage(THREE.DynamicDrawUsage); // x,z,dirx,dirz
    const wDim = new THREE.InstancedBufferAttribute(new Float32Array(NW * 2), 2).setUsage(THREE.DynamicDrawUsage); // len, width
    const wCol = new THREE.InstancedBufferAttribute(new Float32Array(NW * 3), 3).setUsage(THREE.DynamicDrawUsage);
    wg.setAttribute('aPos', wPos); wg.setAttribute('aDim', wDim); wg.setAttribute('aCol', wCol);
    const wash = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: { ...G }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: `${head} attribute vec4 aPos; attribute vec2 aDim; attribute vec3 aCol; varying vec2 vUv; varying vec3 vC;
        void main(){ vUv = position.xy + vec2(0.5, 0.0); vec2 d = aPos.zw, s = vec2(-d.y, d.x); vec3 w = vec3(aPos.x, 0.14, aPos.y) + vec3(d.x, 0.0, d.y) * (position.x + 0.5) * aDim.x + vec3(s.x, 0.0, s.y) * position.y * aDim.y;
          vC = aCol * fogTransmit(w) * revealMask(aPos.xy); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `${head} varying vec2 vUv; varying vec3 vC;
        void main(){ float a = vUv.x; float across = (vUv.y - 0.0) * 2.0; float g = exp(-across * across * 3.5) * pow(1.0 - a, 1.7) * smoothstep(0.0, 0.05, a); gl_FragColor = vec4(vC * g, 1.0); }` }));
    wash.frustumCulled = false; wash.renderOrder = 11; ctx.scene.add(wash);

    // ---------------------------------------------------------------- 4) update
    const tmpA = [0, 0], tmpB = [0, 0], tmpC = [0, 0]; const m4 = new THREE.Matrix4(); const hp = [[0, 0], [0, 0], [0, 0], [0, 0]];
    const sstep = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
    const HL = C_HL(ctx), TL = C_TL(ctx);

    function setM(mesh, idx, bx, bz, cx, cz) {   // bx,bz = jednotkový směr „dopředu“, střed (cx,cz)
      const rx = bz, rz = -bx; // lokální +x = y × z
      const e = mesh.instanceMatrix.array, o = idx * 16;
      e[o] = rx; e[o + 1] = 0; e[o + 2] = rz; e[o + 3] = 0; e[o + 4] = 0; e[o + 5] = 1; e[o + 6] = 0; e[o + 7] = 0; e[o + 8] = bx; e[o + 9] = 0; e[o + 10] = bz; e[o + 11] = 0; e[o + 12] = cx; e[o + 13] = 0.1; e[o + 14] = cz; e[o + 15] = 1;
    }
    const zeroM = (mesh, idx) => { const e = mesh.instanceMatrix.array, o = idx * 16; for (let k = 0; k < 16; k++) e[k + o] = 0; };

    return {
      triCount,
      update(p) {
        if (typeof location !== 'undefined' && /trdebug/.test(location.search)) { const q = trams.map((t, i) => { const A = t.path.len - 34; const sc = 17 + A * (0.5 - 0.5 * Math.cos(t.vpk * 2 / A * p.trafficClock + t.phase)); lerpPt(t.path, sc, tmpA); return i + ':' + tmpA[0].toFixed(0) + ',' + tmpA[1].toFixed(0); }); if (!this._d) { this._d = 1; console.log('TRDBG ' + q.join(' | ')); } }
        const hr = ((p.simHour % 24) + 24) % 24;
        const night = hr >= 12 ? 1 - sstep(23.5, 23.75, hr) : sstep(4.5, 4.75, hr);   // 23:45–04:30 mimo provoz
        const anyReveal = p.reveal > 0;
        const vis = night > 0.002 && p.traffic > 0.001 && anyReveal;
        cabMesh.visible = midMesh.visible = glow.visible = wash.visible = vis;
        if (!vis) return;
        const rv = p.reveal, rw = p.revealWidth || 60, ro = p.revealOrigin || [0, 0];
        const aF = cabMesh.geometry.attributes.aFade.array, aL = cabMesh.geometry.attributes.aLamp.array, mF = midMesh.geometry.attributes.aFade.array, mL = midMesh.geometry.attributes.aLamp.array;
        for (let i = 0; i < NT; i++) {
          const t = trams[i], c = t.path, lo = 17, hi = c.len - 17, A = hi - lo;
          const pres = sstep(0, 1, Math.min(Math.max(p.traffic * 1.8 - 0.8 * t.rank, 0), 1)) * night;
          const om = t.vpk * 2 / A, th = om * p.trafficClock + t.phase;
          const sc = lo + A * (0.5 - 0.5 * Math.cos(th)), wd = sstep(-0.12, 0.12, Math.sin(th));  // wd=1 → jede ve směru +s
          for (let k = 0; k < 4; k++) lerpPt(c, sc + HINGE[k], hp[k]);
          lerpPt(c, sc, tmpC);
          const rmask = 1 - sstep(rv - rw, rv, Math.hypot(tmpC[0] - ro[0], tmpC[1] - ro[1]));
          const f = pres > 0.002 ? 1 : 0;
          const fade = pres;
          for (let s = 0; s < 3; s++) {
            const a = hp[s], b = hp[s + 1]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
            const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
            if (!f) { if (s === 1) zeroM(midMesh, i); else zeroM(cabMesh, i * 2 + (s ? 1 : 0)); continue; }
            if (s === 1) { setM(midMesh, i, dx, dz, cx, cz); mF[i] = fade; mL[i * 2] = 0; mL[i * 2 + 1] = 0; }
            else if (s === 2) { setM(cabMesh, i * 2 + 1, dx, dz, cx, cz); aF[i * 2 + 1] = fade; aL[(i * 2 + 1) * 2] = wd; aL[(i * 2 + 1) * 2 + 1] = 1 - wd; }
            else { setM(cabMesh, i * 2, -dx, -dz, cx, cz); aF[i * 2] = fade; aL[i * 2 * 2] = 1 - wd; aL[i * 2 * 2 + 1] = wd; }   // zadní kabina otočená
          }
          // záře + skvrny: konce tramvaje
          const ends = [[hp[3], hp[2], wd, 1 - wd], [hp[0], hp[1], 1 - wd, wd]];   // [kloub-konec, sousední kloub, bílá, červená]
          for (let e = 0; e < 2; e++) {
            const [E, Q, ww, wr] = ends[e]; let dx = E[0] - Q[0], dz = E[1] - Q[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
            const mid = [(E[0] + Q[0]) / 2, (E[1] + Q[1]) / 2]; const tx = mid[0] + dx * L_CAB / 2, tz = mid[1] + dz * L_CAB / 2;  // špička nosu
            const sxn = dz, szn = -dx; // boční směr
            const vis2 = pres * rmask;
            for (let q = 0; q < 2; q++) {
              const sg = q ? 1 : -1, gi = i * 6 + e * 3 + q;
              const lx = tx + dx * 0.15 + sxn * sg * 0.5, lz = tz + dz * 0.15 + szn * sg * 0.5;
              aPS.array.set([lx, 0.72, lz, 0.55 + 1.6 * ww], gi * 4);
              aCol.array.set([(HL[0] * 3.2 * ww + TL[0] * 1.2 * wr * 0.5) * vis2, (HL[1] * 3.2 * ww + TL[1] * 1.2 * wr * 0.5) * vis2, (HL[2] * 3.2 * ww + TL[2] * 1.2 * wr * 0.5) * vis2], gi * 3);
              // červená tlumená (rozdíl: tail 3–6)
              if (wr > 0.01) { const gi2 = gi; aPS.array[gi2 * 4 + 1] = 0.95 * wr + 0.72 * (1 - wr); }
            }
            const gi = i * 6 + e * 3 + 2;   // společné měkké halo
            aPS.array.set([tx + dx * 0.4, 0.85, tz + dz * 0.4, 1.8 + 3.0 * ww], gi * 4);
            aCol.array.set([(HL[0] * 0.55 * ww + TL[0] * 0.5 * wr) * vis2, (HL[1] * 0.55 * ww + TL[1] * 0.5 * wr) * vis2, (HL[2] * 0.55 * ww + TL[2] * 0.5 * wr) * vis2], gi * 3);
            // skvrna na zemi
            const wi = i * 2 + e;
            wPos.array.set([tx, tz, dx, dz], wi * 4); wDim.array.set([ww > wr ? 3 + 12 * ww : 4, 3 + 5 * ww], wi * 2);
            wCol.array.set([(HL[0] * 0.14 * ww + TL[0] * 0.12 * wr) * pres, (HL[1] * 0.14 * ww + TL[1] * 0.12 * wr) * pres, (HL[2] * 0.14 * ww + TL[2] * 0.12 * wr) * pres], wi * 3);
          }
        }
        if (typeof location !== 'undefined' && /trdebug/.test(location.search) && !this._d) { this._d = 1; console.log('TRDBG ' + trams.map((t, i) => { lerpPt(t.path, t.path.len / 2, tmpA); return i + ':' + tmpA[0].toFixed(0) + ',' + tmpA[1].toFixed(0) + ' len' + t.path.len.toFixed(0); }).join(' | ')); }
        cabMesh.instanceMatrix.needsUpdate = midMesh.instanceMatrix.needsUpdate = true;
        for (const m of [cabMesh, midMesh]) { m.geometry.attributes.aFade.needsUpdate = true; m.geometry.attributes.aLamp.needsUpdate = true; }
        aPS.needsUpdate = aCol.needsUpdate = wPos.needsUpdate = wDim.needsUpdate = wCol.needsUpdate = true;
      },
    };
  },
};

function C_HL(ctx) { return ctx.C.COL.headlight; }
function C_TL(ctx) { return ctx.C.COL.taillight; }
