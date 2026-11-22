// Třída 17. listopadu před Přírodovědeckou fakultou UP – ulice postavená ze zaměření (data/site/*.json).
// "Model na stole": celá skutečná plocha koridoru u −70..360, v −16..56 (vozovka přesně po obrubnících, přechody,
// šrafy, zastávkové zálivy, chodníky, cyklostezka červená/šedá, trávníky, parkoviště), obrubníky, podélně
// parkující auta (měkké hračkové tvary), přístřešky zastávek, koše, lavičky, nízké keře.
// Souřadnice ulice: world xz = A + u·dir + v·right (C.FAK). Vrstva leží nad generickou zemí (y 0.072–0.10),
// takže zakryje její 7m silnici. 2 draw cally: (1) povrch země (neprůhledný, polygonOffset −4), (2) objekty.
// Osvětlení: skutečné lampy ulice (data 'lamps', 8. hodnota 1 = vysoká s obloukem, 2 = nízká chodníková) jako
// bodová světla ve shaderu přes lampBrightness → ve dne nesvítí, v noci vždy stejně. Mokrý asfalt odráží lampy.
export default {
  name: 'faculty-set',
  async create(ctx) {
    const { THREE, G, glsl, util, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const group = new THREE.Group(); group.name = 'faculty-set'; ctx.scene.add(group);

    const A = C.FAK.axisA, D = C.FAK.dir, Rt = C.FAK.right;
    const W = (u, v) => [A[0] + u * D[0] + v * Rt[0], A[1] + u * D[1] + v * Rt[1]];
    const UV = (x, z) => { x -= A[0]; z -= A[1]; return [x * D[0] + z * D[1], x * Rt[0] + z * Rt[1]]; };
    const U0 = -72, U1 = 362, V0 = -16, V1 = 56;          // výřez koridoru

    // ---------- data ----------
    const [LAMPS, jih, stred, sever, fak, bj] = await Promise.all([
      ctx.load('lamps'),
      ...['jih', 'stred', 'sever', 'fakulta', 'budovy-jih'].map((n) => ctx.load(`site/${n}`).catch(() => null)),
    ]);
    const SITE = [jih, stred, sever, fak, bj].filter(Boolean);

    // ---------- lampy této ulice → uniform pole (hlavy svítidel) ----------
    const lampArr = [];
    for (const l of LAMPS) {
      if (l[7] !== 1 && l[7] !== 2) continue;
      const [u, v] = UV(l[0], l[1]);
      if (u < -90 || u > 400 || Math.abs(v) > 25) continue;
      const arm = l[7] === 1 ? 2.0 : 0.0, hy = l[7] === 1 ? l[2] - 0.35 : l[2] - 0.1;
      lampArr.push({ u, v, t: l[7], vec: new THREE.Vector4(l[0] + l[3] * arm, hy, l[1] + l[4] * arm, l[5] * 10 + l[6]) });
    }
    lampArr.sort((a, b) => a.u - b.u);
    const NL = Math.max(1, lampArr.length);
    const lampU = lampArr.length ? lampArr.map((q) => q.vec) : [new THREE.Vector4(0, -1000, 0, 0)];

    // ---------- geometrie: neindexovaný stavitel ----------
    function builder() {
      const P = [], N = [], Cc = [], K = [];
      const self = {
        tri(a, b, c, col, kind, ex, nrm) {
          let n = nrm;
          if (!n) {
            const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
            const L = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / L, n[1] / L, n[2] / L];
          }
          for (const p of [a, b, c]) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); Cc.push(col[0], col[1], col[2]); K.push(kind, ex); }
        },
        hexa(c8, col, kind = 0, ex = 0) {
          const ctr = [0, 0, 0]; for (const p of c8) { ctr[0] += p[0] / 8; ctr[1] += p[1] / 8; ctr[2] += p[2] / 8; }
          const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
          for (const f of F) {
            const a = c8[f[0]], b = c8[f[1]], c = c8[f[2]], d = c8[f[3]];
            const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
            let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
            let L = Math.hypot(n[0], n[1], n[2]); if (L < 1e-9) { const e3 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]]; n = [e3[1] * e1[2] - e3[2] * e1[1], e3[2] * e1[0] - e3[0] * e1[2], e3[0] * e1[1] - e3[1] * e1[0]]; L = Math.hypot(n[0], n[1], n[2]) || 1; }
            n = [n[0] / L, n[1] / L, n[2] / L];
            const fc = [(a[0] + c[0]) / 2 - ctr[0], (a[1] + c[1]) / 2 - ctr[1], (a[2] + c[2]) / 2 - ctr[2]];
            if (n[0] * fc[0] + n[1] * fc[1] + n[2] * fc[2] < 0) n = [-n[0], -n[1], -n[2]];
            self.tri(a, b, c, col, kind, ex, n); self.tri(a, c, d, col, kind, ex, n);
          }
        },
        geo() {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
          g.setAttribute('aCol', new THREE.Float32BufferAttribute(Cc, 3));
          g.setAttribute('aKind', new THREE.Float32BufferAttribute(K, 2));
          return g;
        },
        tris: () => P.length / 9,
      };
      return self;
    }

    // ================= 1) POVRCH ZEMĚ =================
    // druhy povrchu (aKind.x): 1 vozovka (mokrý asfalt) · 2 asfalt boční/parkoviště · 3 šedá dlažba · 4 červená cyklostezka
    // 5 šedá cyklostezka · 6 tráva · 7 park (tmavá zem pod stromy) · 8 štěrk/béžová · 9 beton zálivu · 10 bílé značení
    // 11 šrafovaná plocha · 12 cik-cak zastávky · 13 parkoviště s čarami stání
    const GR = builder();
    const Y = { 7: 0.074, 6: 0.077, 8: 0.080, 3: 0.083, 9: 0.083, 5: 0.086, 4: 0.086, 2: 0.089, 13: 0.089, 1: 0.092, 10: 0.098, 11: 0.098, 12: 0.098, 14: 0.095 };
    // ořez polygonu (u,v) na obdélník výřezu (Sutherland–Hodgman)
    function clipRect(poly, u0 = U0, u1 = U1, v0 = V0, v1 = V1) {
      let out = poly;
      const planes = [[0, u0, 1], [0, u1, -1], [1, v0, 1], [1, v1, -1]];
      for (const [ax, val, sg] of planes) {
        const inp = out; out = [];
        for (let i = 0; i < inp.length; i++) {
          const a = inp[i], b = inp[(i + 1) % inp.length];
          const ia = (a[ax] - val) * sg >= 0, ib = (b[ax] - val) * sg >= 0;
          if (ia) out.push(a);
          if (ia !== ib) { const t = (val - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        }
        if (out.length < 3) return null;
      }
      return out;
    }
    function fillPoly(poly, kind, par = [0, 0, 0], ex = 0, clip = true) {
      let P = poly.map((p) => [p[0], p[1]]);
      if (P.length > 2 && P[0][0] === P[P.length - 1][0] && P[0][1] === P[P.length - 1][1]) P.pop();
      if (clip) P = clipRect(P); if (!P || P.length < 3) return;
      // odstranit duplicitní body
      P = P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; });
      if (P.length < 3) return;
      const y = Y[kind] ?? 0.085;
      const V2 = P.map((p) => new THREE.Vector2(p[0], p[1]));
      let idx; try { idx = THREE.ShapeUtils.triangulateShape(V2, []); } catch (e) { return; }
      const w = P.map((p) => { const q = W(p[0], p[1]); return [q[0], y, q[1]]; });
      for (const t of idx) GR.tri(w[t[0]], w[t[1]], w[t[2]], par, kind, ex, [0, 1, 0]);
    }
    const rectUV = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const bbox = (P) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [u, v] of P) { a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); } return [a, b, c, d]; };
    const overlaps = (bb) => bb[1] > U0 && bb[0] < U1 && bb[3] > V0 && bb[2] < V1;

    // podklad: tráva přes celý výřez, park na západě (pod stromy)
    fillPoly(rectUV(U0, U1, V0, V1), 6);
    fillPoly(rectUV(U0, U1, V0, -10), 7);

    // plochy ze zaměření
    function surfKind(s) {
      const k = (s.kind || '').toLowerCase(), c = (s.colour || '').toLowerCase();
      if (k === 'court' || k === 'track') return 0;
      if (k === 'lawn' || k === 'verge' || k === 'island' || k === 'hedge') return 6;
      if (k === 'flowerbed') return 7;
      if (k === 'cyclepath') return c.includes('red') ? 4 : 5;
      if (k === 'busbay') return c.includes('concrete') ? 9 : 2;
      if (k === 'parking') return 13;
      if (k === 'asphalt') return 2;
      if (k === 'gravel') return 8;
      if (k === 'sidewalk' || k === 'plaza') return c.includes('beige') && !c.includes('grey') ? 8 : 3;
      if (k === 'path') return c.includes('beige') || c.includes('gravel') || c.includes('red') ? 8 : c.includes('asphalt') && !c.includes('paving') ? 2 : 5;   // šedé chodníčky v trávníku: klidná tmavší šeď bez spár (z výšky nesmí číst jako světlá deska s mřížkou)
      if (k === 'other') {
        if (c.includes('tree mass') || c.includes('dark green')) return 7;
        if (c.includes('earth') || c.includes('construction')) return 8;
        if (c.includes('paving')) return 3;
        return 6;
      }
      return 3;
    }
    const surfList = [];
    for (const S of SITE) for (const s of (S.surfaces || [])) {
      if (!s.poly || s.poly.length < 3) continue;
      const bb = bbox(s.poly); if (!overlaps(bb)) continue;
      const k = surfKind(s); if (!k) continue;
      surfList.push({ k, poly: s.poly });
    }
    // boční ulice (Šmeralova, příjezdy) jako asfalt
    for (const S of SITE) for (const s of (S.sideRoads || [])) {
      if (!s.poly) continue; const bb = bbox(s.poly); if (!overlaps(bb)) continue;
      surfList.push({ k: 2, poly: s.poly });
    }
    // parkoviště (plochy s čarami stání) – jen velké odstavné plochy
    for (const S of SITE) for (const s of (S.parking || [])) {
      if (!s.poly) continue; const bb = bbox(s.poly); if (!overlaps(bb)) continue;
      surfList.push({ k: 13, poly: s.poly, lot: bb });
    }
    for (const s of surfList) {
      if (s.k === 13) { const bb = s.lot || bbox(s.poly); fillPoly(s.poly, 13, [bb[0], bb[1], bb[2]], bb[3]); }
      else fillPoly(s.poly, s.k);
    }

    // ---- vozovka přesně po obrubnících (spojené z jih / stred / sever) ----
    const takeK = (arr, a, b) => (arr || []).filter((p) => p[0] >= a && p[0] <= b);
    const kerbW = [...takeK(jih?.road?.kerbW, -200, 50), ...takeK(stred?.road?.kerbW, 60, 259.9), ...takeK(sever?.road?.kerbW, 260, 400)];
    const kerbE = [...takeK(jih?.road?.kerbE, -200, 50), ...takeK(stred?.road?.kerbE, 60, 259.9), ...takeK(sever?.road?.kerbE, 260, 400)];
    const interpK = (K, u) => {   // v obrubníku v daném u (lineárně, jen podélně monotónní úseky)
      for (let i = 0; i + 1 < K.length; i++) if (K[i][0] <= u && K[i + 1][0] >= u && K[i + 1][0] > K[i][0]) { const t = (u - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * t; }
      return u < K[0][0] ? K[0][1] : K[K.length - 1][1];
    };
    const cutK = (K) => {
      const out = [[U0, interpK(K, U0)]];
      for (const p of K) if (p[0] > U0 && p[0] < U1) out.push(p);
      out.push([U1, interpK(K, U1)]); return out;
    };
    let KW = [], KE = [];
    if (kerbW.length > 2 && kerbE.length > 2) {
      KW = cutK(kerbW); KE = cutK(kerbE);
      fillPoly([...KW, ...KE.slice().reverse()], 1, [0, 0, 0], 0, false);
    }

    // ---- značení ----
    const mark = (u0, u1, v0, v1, kind = 10) => fillPoly(rectUV(u0, u1, v0, v1), kind, [u0, u1, v0], v1, false);
    // osa: přerušovaná v −0.4 (u 60..287), plná u 287..316 a 322..326, přerušovaná v −0.8 (u 330..); jih: plná v 1.25 (u −72..−52)
    for (let u = 60; u < 285; u += 8.6) mark(u, Math.min(u + 5.3, 285), -0.46, -0.34);
    mark(287, 316.5, -0.66, -0.54); mark(322.5, 326, -0.66, -0.54);
    for (let u = 330; u < U1; u += 9) mark(u, Math.min(u + 3, U1), -0.86, -0.74);
    mark(U0, -52, 1.19, 1.31);
    // přechody: pruhy rovnoběžné s osou ulice (0.5 m pruh, 0.5 m mezera)
    for (const S of SITE) for (const cr of (S.crossings || [])) {
      const bb = bbox(cr.poly); if (!overlaps(bb)) continue;
      if (cr.kind === 'zebra') {
        const n = Math.max(2, Math.floor((bb[3] - bb[2] + 0.5) / 1.0));
        const off = (bb[3] - bb[2] - (n * 1.0 - 0.5)) / 2;
        for (let i = 0; i < n; i++) { const v = bb[2] + off + i * 1.0; mark(bb[0], bb[1], v, v + 0.5); }
      } else if (cr.kind === 'cycle') fillPoly(cr.poly, 14, [0, 0, 0], 0);
    }
    // šrafy a cik-cak zastávek (procedurálně ve shaderu, obdélník v aCol/aKind.y)
    for (const S of SITE) for (const m of (S.markings || [])) {
      const bb = bbox(m.poly); if (!overlaps(bb)) continue;
      const k = (m.kind || '').toLowerCase();
      if (k.includes('hatched')) { const v0 = Math.max(bb[2], -5.9), v1 = Math.min(bb[3], 5.5); if (v1 - v0 > 0.8) mark(bb[0], bb[1], v0, v1, 11); }
      else if (k.includes('zigzag')) mark(bb[0], bb[1], bb[2], bb[3], 12);
    }

    // ================= 2) OBJEKTY =================
    const OB = builder();
    // kinds: 0 matný, 2 sklo, 3 lak auta, 5 měkce svítící panel, 6 kov, 7 keř, 8 obrubník
    const frame = (u, v, yaw) => {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const ax = [D[0] * c + Rt[0] * s, D[1] * c + Rt[1] * s];
      const az = [-D[0] * s + Rt[0] * c, -D[1] * s + Rt[1] * c];
      const o = W(u, v);
      return (x, y, z) => [o[0] + ax[0] * x + az[0] * z, y, o[1] + ax[1] * x + az[1] * z];
    };
    function box(b, f, x0, x1, y0, y1, z0, z1, col, kind = 0, ex = 0, tx0 = 0, tx1 = 0, tz = 0) {
      b.hexa([f(x0, y0, z0), f(x1, y0, z0), f(x1, y0, z1), f(x0, y0, z1),
        f(x0 + tx0, y1, z0 + tz), f(x1 - tx1, y1, z0 + tz), f(x1 - tx1, y1, z1 - tz), f(x0 + tx0, y1, z1 - tz)], col, kind, ex);
    }
    const metal = [0.08, 0.08, 0.085];

    // ---- obrubníky (nízký betonový pás podél hran vozovky) ----
    const kerbC = [0.15, 0.145, 0.14];
    const kerbLine = (K, side) => {
      for (let i = 0; i + 1 < K.length; i++) {
        const a = K[i], b = K[i + 1];
        if (a[1] * side >= 11.9 && b[1] * side >= 11.9) continue;                    // ústí Šmeralovy
        if (side > 0 && a[0] >= 333.2 && b[0] <= 337.3 && Math.abs(a[1] - 3.5) < 0.1 && Math.abs(b[1] - 3.5) < 0.1) continue;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
        const nu = -(b[1] - a[1]) / L * side, nv = (b[0] - a[0]) / L * side;      // normála ven z vozovky (k chodníku)
        const sgn = nv * side < 0 ? -1 : 1;
        const ou = nu * sgn * 0.2, ov = nv * sgn * 0.2;
        const p = (q, o, y) => { const w = W(q[0] + ou * o, q[1] + ov * o); return [w[0], y, w[1]]; };
        const y0 = 0.08, y1 = 0.2;
        OB.hexa([p(a, 0, y0), p(b, 0, y0), p(b, 1, y0), p(a, 1, y0), p(a, 0.15, y1), p(b, 0.15, y1), p(b, 1, y1), p(a, 1, y1)], kerbC, 8, 0);
      }
    };
    if (KW.length) { kerbLine(KW, -1); kerbLine(KE, 1); }

    // ---- parkující auta: měkké hračkové tvary (zaoblený profil, tmavý pás skel, bez značek) ----
    const TYPES = [
      { z: [2.05, 2.07, 1.80, 0.74, -0.27, -1.52, -1.92, -2.0, -2.03, -2.03], y: [0.30, 0.70, 0.84, 0.97, 1.47, 1.45, 1.02, 0.97, 0.74, 0.30], w: 0.88, rw: 0.70, wb: [1.32, 1.27], r: 0.31 },
      { z: [2.33, 2.35, 2.08, 0.82, -0.10, -1.18, -1.82, -2.22, -2.30, -2.30], y: [0.30, 0.68, 0.81, 0.94, 1.42, 1.40, 0.99, 0.96, 0.74, 0.30], w: 0.90, rw: 0.71, wb: [1.42, 1.38], r: 0.32 },
      { z: [2.33, 2.35, 2.08, 0.82, -0.10, -2.12, -2.30, -2.34, -2.36, -2.36], y: [0.30, 0.68, 0.81, 0.94, 1.45, 1.43, 1.02, 0.97, 0.74, 0.30], w: 0.90, rw: 0.72, wb: [1.42, 1.38], r: 0.32 },
      { z: [2.26, 2.28, 2.03, 0.95, 0.12, -1.95, -2.15, -2.23, -2.26, -2.26], y: [0.40, 0.86, 1.00, 1.13, 1.65, 1.63, 1.18, 1.12, 0.88, 0.40], w: 0.92, rw: 0.78, wb: [1.40, 1.36], r: 0.36 },
      { z: [2.42, 2.44, 2.25, 1.62, 0.98, -2.40, -2.46, -2.48, -2.50, -2.50], y: [0.34, 0.80, 0.98, 1.12, 1.95, 1.95, 1.25, 1.20, 0.90, 0.34], w: 0.97, rw: 0.92, wb: [1.65, 1.55], r: 0.33 },
    ];
    const PAINT = [[0.07, 0.07, 0.075], [0.02, 0.02, 0.022], [0.045, 0.047, 0.05], [0.026, 0.032, 0.045], [0.085, 0.085, 0.082],
      [0.035, 0.018, 0.017], [0.06, 0.061, 0.063], [0.065, 0.066, 0.07], [0.03, 0.03, 0.032], [0.035, 0.04, 0.05]];
    const glassC = [0.006, 0.007, 0.009], tyre = [0.008, 0.008, 0.009];
    function car(u, v, yaw, ti, col) {
      const T = TYPES[ti], Z = T.z, Yp = T.y, hw = T.w, rw = T.rw, yb = Yp[0], c = 0.2;   // široké sražení = měkký tvar
      const f = frame(u, v, yaw), y0 = 0.09;
      const q4 = (a, b, cc, d, cl, k) => { OB.tri(a, b, cc, cl, k, 0); OB.tri(a, cc, d, cl, k, 0); };
      const wt = (i) => (i === 4 || i === 5 ? rw : hw - c);
      const P = (i, lat) => f(Z[i], Yp[i] + y0, lat);
      for (let i = 0; i < 9; i++) {
        const g = (i === 3 || i === 5);
        q4(P(i, -wt(i)), P(i, wt(i)), P(i + 1, wt(i + 1)), P(i + 1, -wt(i + 1)), g ? glassC : col, g ? 2 : 3);
      }
      for (const sx of [-1, 1]) {
        for (const i of [0, 1, 2, 6, 7, 8]) {
          const j = i + 1;
          q4(f(Z[i], Yp[i] + y0, sx * (hw - c)), f(Z[j], Yp[j] + y0, sx * (hw - c)), f(Z[j], Math.max(yb, Yp[j] - c) + y0, sx * hw), f(Z[i], Math.max(yb, Yp[i] - c) + y0, sx * hw), col, 3);
        }
        q4(f(Z[3], Yp[3] + y0, sx * (hw - c)), f(Z[6], Yp[6] + y0, sx * (hw - c)), f(Z[6], Yp[6] - c + y0, sx * hw), f(Z[3], Yp[3] - c + y0, sx * hw), col, 3);
        for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 8], [8, 9]]) {
          const ti_ = Math.max(yb, Yp[i] - c), tj = Math.max(yb, Yp[j] - c);
          q4(f(Z[i], ti_ + y0, sx * hw), f(Z[j], tj + y0, sx * hw), f(Z[j], yb + y0, sx * hw), f(Z[i], yb + y0, sx * hw), col, 3);
        }
        // tmavý pás bočních oken
        q4(P(3, sx * (hw - c)), P(4, sx * rw), P(5, sx * rw), P(6, sx * (hw - c)), glassC, 2);
        // kola: tmavé disky v podbězích
        for (const zc of [T.wb[0], -T.wb[1]]) {
          const r = T.r, NS = 12, zo = sx * (hw + 0.004);
          for (let k = 0; k < NS; k++) {
            const a0 = k / NS * Math.PI * 2, a1 = (k + 1) / NS * Math.PI * 2;
            OB.tri(f(zc, r + y0, zo), f(zc + Math.cos(a0) * r, r + Math.sin(a0) * r + y0, zo), f(zc + Math.cos(a1) * r, r + Math.sin(a1) * r + y0, zo), tyre, 0, 0);
            const zi = sx * (hw - 0.2);
            q4(f(zc + Math.cos(a0) * r, r + Math.sin(a0) * r + y0, zi), f(zc + Math.cos(a1) * r, r + Math.sin(a1) * r + y0, zi),
              f(zc + Math.cos(a1) * r, r + Math.sin(a1) * r + y0, zo), f(zc + Math.cos(a0) * r, r + Math.sin(a0) * r + y0, zo), tyre, 0);
          }
        }
      }
      // zadní/přední čelo (tmavé, bez světel a bez značek)
      // kontaktní stín pod autem
      const sh = 0.1;
      q4(f(Z[0] + 0.15, sh, -hw - 0.12), f(Z[0] + 0.15, sh, hw + 0.12), f(Z[9] - 0.15, sh, hw + 0.12), f(Z[9] - 0.15, sh, -hw - 0.12), [0.0006, 0.0006, 0.0007], 0);
    }
    const R = util.rng(17111989);
    const vAt = (K, u) => interpK(K, u);
    let nCars = 0;
    // řady podélně parkujících aut podle fotek (20261121_154947 / 155141 / 154846): téměř souvislé, ~12 % volných míst.
    // Západ u 55..102 VOLNÝ (kamera tam stojí a klesá), vstup fakulty u 234..242 a přechody/šrafy/zastávky volné.
    const parkRuns = KW.length ? [
      [1, 20, 94], [1, 110, 318],
      [-1, -50, 50], [-1, 104, 320],
    ] : [];
    const blocked = [[1, 233.5, 242.5]];
    for (const S of SITE) {
      const items = [...(S.crossings || []), ...(S.markings || []).filter((m) => /hatched|zigzag/i.test(m.kind || ''))];
      for (const it of items) {
        if (!it.poly) continue; const bb = bbox(it.poly);
        if (bb[3] > 3.2 && bb[2] < 6.0) blocked.push([1, bb[0] - 1.0, bb[1] + 1.0]);
        if (bb[2] < -3.6 && bb[3] > -6.5) blocked.push([-1, bb[0] - 1.0, bb[1] + 1.0]);
      }
    }
    for (const [side, a, b] of parkRuns) {
      let u = a + R() * 1.2;
      while (true) {
        const ti = Math.floor(R() * TYPES.length * 0.999), T = TYPES[ti], L = T.z[0] - T.z[9];
        if (u + L > b) break;
        const kv0 = vAt(side > 0 ? KE : KW, u + L / 2);
        const hit = blocked.some((q) => q[0] === side && q[2] > u && q[1] < u + L);
        const nearLamp = lampArr.some((q) => Math.sign(q.v) === side && Math.abs(q.v) < Math.abs(kv0) - 0.1 && q.u > u - 0.6 && q.u < u + L + 0.6);
        if (hit || nearLamp) { u += 1.0; continue; }
        if (R() < 0.12) { u += L + 1.0; continue; }
        const uc = u + L / 2, kv = vAt(side > 0 ? KE : KW, uc);
        const v = kv - side * (T.w + 0.14 + R() * 0.08);
        const zc = (T.z[0] + T.z[9]) / 2;
        car(uc - (side > 0 ? zc : -zc), v, (side > 0 ? 0 : Math.PI) + (R() - 0.5) * 0.02, ti, PAINT[Math.floor(R() * PAINT.length * 0.999)]);
        nCars++; u += L + 0.6 + R() * 0.9;
      }
    }

    // ---- přístřešky zastávek (prosté skleněné kvádry, měkce svítí, bez reklam) ----
    const shelter = (u0, u1, v0, v1, back) => {
      const f = frame(0, 0, 0), roofC = [0.05, 0.052, 0.056];
      const q = (u, v) => [u, v];
      box(OB, f, u0, u1, 2.45, 2.58, v0, v1, roofC, 6);                                      // střecha
      for (const uu of [u0 + 0.05, u1 - 0.05]) for (const vv of [v0 + 0.05, v1 - 0.05]) box(OB, f, uu - 0.04, uu + 0.04, 0.09, 2.45, vv - 0.04, vv + 0.04, metal, 6);
      const vb = back > 0 ? v1 - 0.06 : v0 + 0.06;
      box(OB, f, u0 + 0.1, u1 - 0.1, 0.25, 2.35, vb - 0.02, vb + 0.02, [0.05, 0.055, 0.06], 5, 1);   // zadní sklo (měkce svítí)
      for (const uu of [u0 + 0.06, u1 - 0.06]) box(OB, f, uu - 0.02, uu + 0.02, 0.25, 2.35, Math.min(v0, v1) + 0.1, Math.max(v0, v1) - 0.1, [0.04, 0.045, 0.05], 2);
      box(OB, f, u0 + 0.6, u1 - 0.6, 0.45, 0.5, back > 0 ? v1 - 0.5 : v0 + 0.1, back > 0 ? v1 - 0.1 : v0 + 0.5, [0.05, 0.05, 0.055], 6);   // lavička
      void q;
    };
    for (const S of SITE) for (const s of (S.structures || [])) {
      const bb = bbox(s.poly); if (!overlaps(bb)) continue;
      if (s.kind === 'bus shelter') shelter(bb[0], bb[1], bb[2], bb[3], (bb[2] + bb[3]) / 2 > 0 ? 1 : -1);
      else if (s.kind === 'container' && bb[3] < 20) {           // roh Šmeralovy (foto 20261121_154855): nízké betonové truhlíky s okrasnými travami, balvan
        planters(bb[0], bb[1], bb[2], bb[3]);
      } else if (s.kind === 'bench') { const f = frame((bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2, 0); bench(f, Math.min(1.8, bb[1] - bb[0])); }
    }
    function bench(f, len = 1.8) {
      const wood = [0.05, 0.036, 0.024], h = len / 2;
      box(OB, f, -h, h, 0.42, 0.47, -0.22, 0.22, wood);
      box(OB, f, -h, h, 0.5, 0.8, 0.2, 0.25, wood);
      for (const x of [-h + 0.15, h - 0.15]) box(OB, f, x - 0.04, x + 0.04, 0.08, 0.45, -0.2, 0.22, metal, 6);
    }
    function planters(u0, u1, v0, v1) {
      const conc = [0.17, 0.168, 0.16], soil = [0.02, 0.018, 0.015], grassC = [0.15, 0.12, 0.065], PR = util.rng(4242);
      const n = Math.max(1, Math.round((u1 - u0) / 3.6)), seg = (u1 - u0) / n;
      for (let i = 0; i < n; i++) {
        const a = u0 + i * seg + 0.25, b = a + seg - 0.5, vc = (v0 + v1) / 2, hw = Math.min(0.75, (v1 - v0) / 2 - 0.1), h = 0.42 + 0.1 * (i % 2);
        const f = frame(0, 0, 0);
        // měkce sražené betonové stěny (zkosení nahoře) a zemina uvnitř
        box(OB, f, a, b, 0.08, h, vc - hw, vc - hw + 0.16, conc, 0, 0, 0.03, 0.03, 0.03);
        box(OB, f, a, b, 0.08, h, vc + hw - 0.16, vc + hw, conc, 0, 0, 0.03, 0.03, 0.03);
        box(OB, f, a, a + 0.16, 0.08, h, vc - hw + 0.16, vc + hw - 0.16, conc, 0, 0, 0.03, 0.03, 0.03);
        box(OB, f, b - 0.16, b, 0.08, h, vc - hw + 0.16, vc + hw - 0.16, conc, 0, 0, 0.03, 0.03, 0.03);
        box(OB, f, a + 0.16, b - 0.16, 0.08, h - 0.06, vc - hw + 0.16, vc + hw - 0.16, soil, 0);
        // trsy okrasných trav (nahoře zúžené, světle slámové)
        const nt = Math.round((b - a) / 0.55);
        for (let k = 0; k < nt; k++) {
          const uu = a + 0.35 + (k + PR() * 0.4) * ((b - a - 0.7) / Math.max(1, nt - 0.6)), vv = vc + (PR() - 0.5) * hw * 0.8;
          const g = frame(uu, vv, 0), th = 0.45 + PR() * 0.35;
          // trs = vějíř tenkých listů rozkloněných do stran (měkká silueta, ne jehlan)
          for (let m = 0; m < 14; m++) {
            const az = m / 14 * Math.PI * 2 + PR() * 0.4, lean = 0.12 + PR() * 0.22, ca = Math.cos(az), sa = Math.sin(az), w = 0.035;
            const bx = ca * 0.06, bz = sa * 0.06, tx = ca * lean, tz = sa * lean, hh = h - 0.08 + th * (0.75 + PR() * 0.3);
            const cl = [grassC[0] * (0.8 + PR() * 0.5), grassC[1] * (0.8 + PR() * 0.5), grassC[2] * (0.8 + PR() * 0.4)];
            OB.tri(g(bx - sa * w, h - 0.08, bz + ca * w), g(bx + sa * w, h - 0.08, bz - ca * w), g(tx, hh, tz), cl, 7, 0);
          }
        }
      }
      // balvan na trávníku vedle truhlíků
      const g = frame(u1 + 1.4, (v0 + v1) / 2 + 0.6, 0.7);
      box(OB, g, -0.55, 0.55, 0.06, 0.32, -0.42, 0.42, [0.13, 0.125, 0.115], 0, 0, 0.12, 0.12, 0.1);
      box(OB, g, -0.43, 0.43, 0.32, 0.55, -0.32, 0.32, [0.13, 0.125, 0.115], 0, 0, 0.18, 0.18, 0.14);
    }
    function bin(u, v) { const f = frame(u, v, 0); box(OB, f, -0.22, 0.22, 0.08, 0.9, -0.22, 0.22, [0.02, 0.02, 0.022], 6, 0, -0.02, -0.02, -0.02); box(OB, f, -0.24, 0.24, 0.9, 0.95, -0.24, 0.24, [0.03, 0.03, 0.032], 6); }
    // lavičky a koše podél fakulty a u vstupu (jen na východě; západ u 60..96 zůstává čistý)
    for (const u of [130, 176, 268, 300]) bench(frame(u, 15.3, Math.PI), 1.8);
    for (const u of [232, 249]) bench(frame(u, 18.8, Math.PI), 1.8);
    for (const u of [121, 178, 234, 262, 305, 12, 101]) bin(u, 10.9);
    for (const u of [130, 200, 300]) bin(u, -8.6);

    // ---- nízké keře a živé ploty (kde jsou zaměřené) ----
    const hedgeC = [0.016, 0.024, 0.013];
    const SR = util.rng(7331);
    const shrub = (u, v, s, h) => {
      const f = frame(u, v, SR() * 3);
      box(OB, f, -s, s, 0.07, h * 0.6, -s * 0.85, s * 0.85, hedgeC, 7, 0, 0, 0, 0);
      box(OB, f, -s, s, h * 0.6, h, -s * 0.85, s * 0.85, hedgeC, 7, 0, s * 0.35, s * 0.35, s * 0.3);
    };
    for (let i = 0; i < 9; i++) shrub(338 + SR() * 7.5, 3.4 + SR() * 4, 0.5 + SR() * 0.4, 0.5 + SR() * 0.4);   // ostrůvek u ústí ulice SV
    for (let v = 17; v < 54; v += 1.7) shrub(326.7, v, 0.75, 0.75 + SR() * 0.15);                      // řada keřů u cyklostezky
    for (let v = 33; v < 54; v += 1.8) shrub(321.7, v, 0.8, 1.0);                                       // živý plot podél ulice SV
    for (let i = 0; i < 14; i++) { const u = 20 + SR() * 40; shrub(u, 16.5 + SR() * 12, 0.5 + SR() * 0.5, 0.45 + SR() * 0.4); }   // trávník jih
    for (let i = 0; i < 10; i++) { const u = 116 + SR() * 105; shrub(u, 28.5 + SR() * 2.5, 0.6 + SR() * 0.4, 0.6 + SR() * 0.3); } // u paty fasády

    // ================= MATERIÁLY =================
    const uni = () => ({ ...G, uL: { value: lampU }, uData: { value: new THREE.Vector3(...C.COL.data) }, uLight: { value: new THREE.Vector3(...C.COL.light) } });
    const VS = `${head}
      attribute vec3 aCol; attribute vec2 aKind;
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec2 vK;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vC = aCol; vK = aKind;
        gl_Position = projectionMatrix * viewMatrix * w; }`;
    const FS_LIGHT = `
      uniform vec4 uL[${NL}]; uniform vec3 uData; uniform vec3 uLight;
      vec3 lampCol(){ return mix(uLight, vec3(1.0, 0.85, 0.66), 0.35); }
      // difuzní ozáření lampami ulice + odlesk (shin = 0 → bez odlesku); Phong → na mokré ploše protáhlé pruhy
      void lampsAt(vec3 p, vec3 n, vec3 V, float shin, out float diff, out float spec){
        diff = 0.0; spec = 0.0;
        for (int i = 0; i < ${NL}; i++){
          vec4 L = uL[i]; if (L.y < -100.0) continue;
          float cls = floor(L.w / 10.0 + 0.001), seed = L.w - cls * 10.0;
          float b = lampBrightness(cls, seed);
          if (b < 0.001) continue;
          vec3 d = L.xyz - p; float r2 = dot(d, d); vec3 l = d * inversesqrt(r2);
          float cone = 0.3 + 0.7 * smoothstep(0.2, 0.8, l.y);
          diff += b * cone * 150.0 / (r2 + 10.0) * (0.25 + 0.75 * max(dot(n, l), 0.0));
          if (shin > 0.0) { vec3 rr = reflect(-l, n); spec += b * pow(max(dot(rr, V), 0.0), shin) / (1.0 + r2 * 0.004); }
        }
      }
      // zrcadlení lamp v mokrém asfaltu: Blinn s vysokým exponentem → při klouzavém pohledu protáhlé svislé pruhy
      // směrem ke kameře (závislé na pohledu, kloužou s kamerou); dva laloky: ostré jádro + měkký závoj
      float wetGlints(vec3 p, vec3 n, vec3 V){
        float s = 0.0;
        for (int i = 0; i < ${NL}; i++){
          vec4 L = uL[i]; if (L.y < -100.0) continue;
          float cls = floor(L.w / 10.0 + 0.001), seed = L.w - cls * 10.0;
          float b = lampBrightness(cls, seed);
          if (b < 0.001) continue;
          vec3 d = L.xyz - p; float r2 = dot(d, d); vec3 l = d * inversesqrt(r2);
          vec3 h = normalize(l + V); float nh = max(dot(n, h), 0.0);
          float g = pow(nh, 1400.0) * 7.0 + pow(nh, 160.0) * 0.5;
          s += b * g / (1.0 + r2 * 0.0008);
        }
        return s;
      }
      vec3 ambientAt(vec3 n){
        vec3 night = vec3(0.08, 0.10, 0.17) * (0.55 + 0.45 * n.y);
        vec3 sky = vec3(0.30, 0.34, 0.42) * (0.55 + 0.45 * max(n.y, 0.0));
        vec3 sun = vec3(1.0, 0.93, 0.82) * 1.1 * max(dot(n, normalize(uSunDir)), 0.0) * smoothstep(-0.02, 0.12, uSunDir.y);
        return night * (1.0 - uDaylight) + (sky + sun) * uDaylight;
      }
    `;
    // S1 „ZEMNÍ SVĚTLO“: dva senzory (CUT_SENSOR, CUT_SENSOR2) pod kulatou zátkou studeného asfaltu Ø 14 cm (tmavší, lesklejší,
    // tenký klidný kroužek). Pod zátkou je skutečná malá prohlubeň Ø 10 cm, hluboká 8 cm, v ní nízký válec senzoru Ø 9 cm (horní plocha
    // 1,2 cm pod povrchem). Kreslí se v povrchu vozovky paralaxou (paprsek kamery pod povrch: horní plocha válce, mezera, stěna otvoru),
    // takže žádná geometrie navíc, žádné z-fighting, žádné díry v zemi. uSen.x = průsvit zátky (mléčné sklo), uSen.y/z = svit senzoru 1/2.
    const FSG = `${head} ${FS_LIGHT}
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec2 vK;
      uniform vec4 uSen;
      #define PLUG_R 0.070
      #define HOLE_R 0.050
      #define BODY_R 0.045
      #define BODY_D 0.012
      void main(){
        float m = revealMask(vW.xz) * (1.0 - cutHole(vW)); if (m < 0.01) discard;
        vec2 Ad = vec2(${A[0].toFixed(3)}, ${A[1].toFixed(3)}), Dd = vec2(${D[0]}, ${D[1]}), Rr = vec2(${Rt[0]}, ${Rt[1]});
        vec2 q = vW.xz - Ad; vec2 uv = vec2(dot(q, Dd), dot(q, Rr));        // souřadnice ulice
        float kind = floor(vK.x + 0.5);
        vec3 V = normalize(uCamPos - vW);
        float fw = length(fwidth(uv)); float fine = 1.0 - smoothstep(0.03, 0.25, fw);
        float big = fbm(vW.xz * 0.06), n1 = vnoise(vW.xz * 1.3), n2 = vnoise(vW.xz * 7.0);
        vec3 alb; float wet = 0.0;
        float damp = 0.0;
        float plugM = 0.0, rN = 10.0, gN = 0.0; vec2 cN = CUT_SENSOR;
        bool asph = kind == 1.0 || kind == 2.0;   // senzor může ležet i na asfaltu zálivu (druh 2)
        {
          float r1 = length(uv - CUT_SENSOR), r2 = length(uv - CUT_SENSOR2);
          if (r1 < r2) { rN = r1; cN = CUT_SENSOR; gN = uSen.y; } else { rN = r2; cN = CUT_SENSOR2; gN = uSen.z; }
        }
        if (kind == 1.0) {                      // vozovka: tmavý mokrý asfalt, jemné zrno kameniva, několik tmavších vlhkých skvrn
          float fine2 = 1.0 - smoothstep(0.004, 0.04, fw);
          float grain = (hash12(floor(uv * 55.0)) - 0.5) * 0.22 * fine2 + (vnoise(uv * 14.0) - 0.5) * 0.16 * fine;
          damp = smoothstep(0.58, 0.78, fbm(vW.xz * 0.11 + 3.0)) * (0.6 + 0.4 * vnoise(vW.xz * 0.8));
          alb = mix(vec3(0.030, 0.031, 0.034), vec3(0.060, 0.060, 0.062), uDaylight) * (0.9 + 0.2 * big + grain) * (1.0 - 0.35 * damp);
          wet = mix(0.8 + 0.2 * damp, 0.25 + 0.5 * damp, uDaylight);
          {                                     // S1: kulatá zátka studeného asfaltu nad senzorem (Ø 14 cm): tmavší, hladší a lesklejší
            float fwp = max(fw, 1e-4);
            plugM = 1.0 - smoothstep(PLUG_R - fwp, PLUG_R + fwp, rN);
            alb = mix(alb, mix(vec3(0.019, 0.019, 0.021), vec3(0.036, 0.036, 0.038), uDaylight) * (0.97 + 0.06 * n2), plugM);
            wet = mix(wet, max(wet, 0.97), plugM);
          }
        } else if (kind == 2.0 || kind == 13.0) {
          alb = vec3(0.045, 0.046, 0.048) * (0.85 + 0.25 * big); wet = 0.4 + 0.3 * n1;
          if (kind == 2.0) { float fwp = max(fw, 1e-4); plugM = 1.0 - smoothstep(PLUG_R - fwp, PLUG_R + fwp, rN);
            alb = mix(alb, mix(vec3(0.019, 0.019, 0.021), vec3(0.036, 0.036, 0.038), uDaylight), plugM); wet = mix(wet, 0.97, plugM); }
          if (kind == 13.0) {                   // čáry stání: kolmá stání ve dvou řadách (krajní 5.4 m) + uličky
            float u0 = vC.x, u1 = vC.y, v0 = vC.z, v1 = vK.y;
            float rowA = step(uv.y, v0 + 5.4), rowB = step(v1 - 6.2, uv.y);
            float lu = abs(fract((uv.x - u0) / 2.5 + 0.5) - 0.5) * 2.5;
            float line = (1.0 - smoothstep(0.05, 0.05 + fw, lu)) * max(rowA, rowB);
            line = max(line, (1.0 - smoothstep(0.05, 0.05 + fw, abs(uv.y - (v0 + 5.4)))) + (1.0 - smoothstep(0.05, 0.05 + fw, abs(uv.y - (v1 - 6.2)))));
            alb = mix(alb, vec3(0.32), clamp(line, 0.0, 1.0) * (0.3 + 0.7 * fine));
          }
        } else if (kind == 3.0) {               // šedá dlažba se spárami
          alb = vec3(0.092, 0.091, 0.088) * (0.88 + 0.18 * big + 0.08 * n2);   // tlumená šedá (pod lampou nesmí svítit jako světlá deska)
          vec2 t = abs(fract(uv / vec2(0.6, 0.4)) - 0.5);
          float seam = 1.0 - smoothstep(0.43, 0.49, max(t.x, t.y));
          alb *= 1.0 - 0.07 * (1.0 - seam) * (1.0 - smoothstep(0.01, 0.06, fw)); wet = 0.3 + 0.25 * n1;
        } else if (kind == 4.0 || kind == 14.0) {   // červená cyklostezka (dlažba)
          alb = vec3(0.12, 0.035, 0.028) * (0.85 + 0.2 * big + 0.08 * n2);
          vec2 t = abs(fract(uv / vec2(0.2, 0.1)) - 0.5);
          alb *= 1.0 - 0.12 * smoothstep(0.38, 0.48, max(t.x, t.y)) * fine; wet = 0.3 + 0.2 * n1;
        } else if (kind == 5.0) {
          alb = vec3(0.075, 0.075, 0.078) * (0.85 + 0.25 * big); wet = 0.35 + 0.2 * n1;
        } else if (kind == 6.0) {               // listopadová tráva s listím
          alb = mix(vec3(0.030, 0.040, 0.022), vec3(0.050, 0.050, 0.030), big) * (0.75 + 0.3 * n2);
          alb = mix(alb, vec3(0.07, 0.045, 0.025), 0.35 * smoothstep(0.55, 0.8, vnoise(vW.xz * 2.2)));
        } else if (kind == 7.0) {               // zem v parku pod stromy
          alb = mix(vec3(0.025, 0.026, 0.018), vec3(0.045, 0.034, 0.022), n1) * (0.8 + 0.3 * big);
        } else if (kind == 8.0) {
          alb = vec3(0.14, 0.12, 0.095) * (0.85 + 0.2 * big + 0.08 * n2); wet = 0.15;
        } else if (kind == 9.0) {
          alb = vec3(0.12, 0.118, 0.112) * (0.88 + 0.18 * big); wet = 0.35 + 0.25 * n1;
        } else {                                // značení
          float u0 = vC.x, u1 = vC.y, v0 = vC.z, v1 = vK.y;
          float paint = 1.0;
          if (kind == 11.0) {                   // šrafa: rámeček + šikmé pruhy
            float e = min(min(uv.x - u0, u1 - uv.x), min(uv.y - v0, v1 - uv.y));
            float st = abs(fract((uv.x + uv.y) / 1.6) - 0.5) * 1.6;
            paint = max(1.0 - smoothstep(0.12, 0.12 + fw, e), 1.0 - smoothstep(0.2, 0.2 + fw, st));
          } else if (kind == 12.0) {            // cik-cak čára zastávky
            float ph = abs(fract((uv.x - u0) / 2.0) - 0.5) * 2.0;
            float vz = v0 + (v1 - v0) * ph;
            paint = max(1.0 - smoothstep(0.08, 0.08 + fw, abs(uv.y - vz)), 1.0 - smoothstep(0.08, 0.08 + fw, min(abs(uv.y - v0), abs(uv.y - v1))) * 0.0);
          }
          paint *= 0.82 + 0.18 * vnoise(vW.xz * 4.0);               // ošoupaná barva
          if (paint < 0.02) discard;
          alb = vec3(0.30, 0.30, 0.29) * paint + vec3(0.034) * (1.0 - paint); wet = 0.35;
        }
        // mokrá plocha je tmavší, odráží lampy a oblohu
        alb *= 1.0 - 0.35 * wet;
        vec3 nn = normalize(vec3((vnoise(vW.xz * 3.0) - 0.5) * 0.03 * (1.0 - wet * 0.6), 1.0, (vnoise(vW.xz * 3.0 + 7.0) - 0.5) * 0.03 * (1.0 - wet * 0.6)));
        bool road = kind == 1.0 || kind == 10.0 || kind == 11.0 || kind == 12.0;
        if (road) {                             // jemné vlnění vody v zrnu asfaltu láme odrazy do měkkých pruhů
          vec2 rp = vec2(vnoise(uv * vec2(1.2, 2.6)) - 0.5, vnoise(uv * vec2(1.2, 2.6) + 11.0) - 0.5) * 0.010
                  + vec2(vnoise(uv * 9.0) - 0.5, vnoise(uv * 9.0 + 5.0) - 0.5) * 0.006 * fine;
          nn = normalize(vec3(rp.x, 1.0, rp.y));
          nn = normalize(mix(nn, vec3(0.0, 1.0, 0.0), plugM * 0.85));     // zátka je hladší → ostřejší odlesk lamp
        }
        float shin = road ? 0.0 : mix(16.0, 160.0, wet * wet);
        float diff, spec; lampsAt(vW, nn, V, wet > 0.01 ? shin : 0.0, diff, spec);
        vec3 Lc = lampCol();
        // z výšky (krok 7) se lesk ztrácí → ulice nesmí být tmavší než generické ulice okolo: zesílit rozptyl lamp a ambient
        float hi = smoothstep(12.0, 45.0, uCamPos.y);
        float diffK = kind == 6.0 || kind == 7.0 ? diff * 1.2 + 0.08 * sqrt(max(diff, 0.0)) : kind == 1.0 ? diff * mix(0.15, 1.0, hi) : kind == 3.0 || kind == 9.0 ? diff * 0.6 : diff * 0.8;
        diffK *= 1.0 + 0.9 * hi;
        if (kind == 2.0 || kind == 13.0) alb *= 1.0 + 0.9 * hi;
        vec3 col = alb * (ambientAt(vec3(0.0, 1.0, 0.0)) * (1.0 + 0.6 * hi) + Lc * diffK);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(nn, V), 0.0), 5.0);
        if (road) col += Lc * wetGlints(vW, nn, V) * wet * (0.25 + 0.75 * fres) * (1.0 - 0.5 * float(kind != 1.0));
        else col += Lc * spec * wet * wet * 0.6 * (0.3 + 1.5 * fres);
        // jemný lesk oblohy (noc: modravý, den: světlý)
        col += wet * fres * (vec3(0.004, 0.006, 0.011) * (1.0 - uDaylight) + vec3(0.07, 0.08, 0.095) * uDaylight) * 0.6;
        if (uCarA.w > 0.0) {                    // světlomety scénovaného auta: rozptyl + měkký lesk mokrého povrchu
          vec3 cL = carLight(vW, nn);
          vec3 Hc = normalize(normalize(uCarA.xyz - vW) + V);
          col += cL * (alb + wet * (0.25 + 0.75 * fres) * 0.6 * pow(max(dot(nn, Hc), 0.0), road ? 90.0 : 30.0));
        }
        if (asph && rN < 1.2) {           // S1: senzor pod zátkou, svit a jeho rozliv po mokrém asfaltu
          vec3 Wc = vec3(0.92, 0.96, 1.0);
          float fwp = max(fw, 1e-4);
          vec2 q0 = uv - cN;                    // vstup paprsku do zátky (souřadnice ulice, střed senzoru = 0)
          float milk = clamp(max(uSen.x, gN * 0.8), 0.0, 1.0) * plugM;
          if (milk > 0.001) {
            vec3 rd = -V; vec2 rs = vec2(dot(rd.xz, Dd), dot(rd.xz, Rr)); float dy = max(-rd.y, 0.05);
            vec2 qT = q0 + rs * (BODY_D / dy);  // kde paprsek dopadne na horní plochu válce
            float rT = length(qT), r0 = length(q0);
            float inHole = 1.0 - smoothstep(HOLE_R - fwp, HOLE_R + fwp, r0);
            float onTop = (1.0 - smoothstep(BODY_R - 0.004, BODY_R + 0.002, rT)) * (1.0 - smoothstep(HOLE_R - 0.002, HOLE_R + 0.003, rT));
            // horní plocha: grafit, světlejší prstenec, jádro svítí zevnitř (měkce, mléčným sklem rozmazané)
            vec3 body = vec3(0.05, 0.052, 0.056) * (ambientAt(vec3(0.0, 1.0, 0.0)) + 0.4);
            float rim = smoothstep(0.030, 0.036, rT) * (1.0 - smoothstep(0.040, 0.044, rT));
            body += vec3(0.10, 0.104, 0.11) * rim * 0.6;
            float core = 1.0 - smoothstep(0.012, 0.034, rT);
            body += Wc * (gN * (0.55 + 1.6 * core + 0.5 * rim) + 0.03 * uSen.x);
            // mezera mezi válcem a stěnou + stěna otvoru (ve stínu, odspodu jemně prosvětlená svitem)
            vec3 wall = vec3(0.012, 0.012, 0.014) + Wc * gN * 0.10 * (1.0 - smoothstep(BODY_R, HOLE_R + 0.03, rT));
            vec3 inside = mix(wall, body, onTop);
            // mléčné sklo: část světla rozptýlí (měkký kotouč nad otvorem), zbytek propustí obraz pod ním
            float soft = exp(-r0 * r0 / 0.0016);
            vec3 haze = Wc * (gN * (0.30 + 0.9 * soft) + 0.012 * uSen.x) + vec3(0.018, 0.019, 0.021) * (0.4 + 0.6 * uDaylight);
            vec3 glass = mix(inside, haze, 0.42) * inHole + (haze * 0.75 + vec3(0.010, 0.010, 0.011)) * (1.0 - inHole);   // mezikruží zátky leží na asfaltu
            // odlesk lamp na hladké horní ploše skla zůstane
            glass += Lc * wetGlints(vW, nn, V) * (0.25 + 0.75 * fres) * 0.8;
            col = mix(col, glass, milk);
          }
          // tenký klidný kroužek na okraji zátky (šířka podle velikosti pixelu, aby z dálky neblikal)
          float wR = max(0.0035, fwp * 0.9), qR = (rN - PLUG_R) / wR;
          float ringL = exp(-qR * qR) * (0.0035 / wR);
          col += Wc * ringL * (0.014 + 0.05 * uSen.x + 0.10 * gN) * mix(1.0, 3.0, uDaylight);
          col += Wc * exp(-qR * qR) * sqrt(0.0035 / wR) * uSen.w * mix(0.24, 0.30, uDaylight);
          col += Wc * uSen.w * exp(-rN * rN / max(0.0012, fwp * fwp * 3.0)) * mix(0.05, 0.08, uDaylight) * (1.0 - plugM * 0.0);   // S1: jemně svítící střed zátky   // S1: klidový kroužek (po průjezdu, krok 5 a 6): z širokého záběru tenká světlá elipsa
          // svit se měkce rozlije po mokrém asfaltu kolem (bez koule, jen světlo na povrchu)
          float outP = 1.0 - plugM, d2 = rN * rN;
          float spill = gN * (0.050 * exp(-d2 / 0.06) + 0.0012 / (d2 + 0.012)) * (0.35 + 0.65 * wet) * smoothstep(1.2, 0.5, rN);
          spill += gN * uDaylight * 0.07 * exp(-d2 / 0.035);
          spill += smoothstep(0.55, 1.0, gN) * 0.07 * exp(-d2 / 0.45) * (0.4 + 0.6 * wet) * smoothstep(1.2, 0.75, rN);   // jen silný pulz: širší měkký svit, vykoukne i zpod auta      // ve dne: malý světlý terč, aby byl senzor z dálky vidět i na světlém asfaltu
          col += Wc * spill * outP;
          col += Wc * gN * 0.12 * exp(-d2 / 0.012) * (1.0 - milk);   // malý světlý terč (zátka + nejbližší okolí): v kroku 5 vidět i z 9 m
        }
        col = applyFog(col, vW);
        col += revealFront(vW.xz) * uData * 0.8 * fogTransmit(vW);
        gl_FragColor = vec4(col, 1.0);
      }`;
    const FSO = `${head} ${FS_LIGHT}
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec2 vK;
      void main(){
        float m = revealMask(vW.xz) * (1.0 - cutHole(vW)); if (m < 0.01) discard;
        vec3 n = normalize(vN); vec3 V = normalize(uCamPos - vW); if (dot(n, V) < 0.0) n = -n;
        float kind = floor(vK.x + 0.5); vec3 alb = vC;
        if (kind == 7.0) alb *= 0.6 + 0.8 * vnoise(vW.xz * 3.1 + vW.y * 2.0);
        float shin = kind == 2.0 ? 120.0 : kind == 3.0 ? 40.0 : kind == 6.0 ? 18.0 : 0.0;
        float diff, spec; lampsAt(vW, n, V, shin, diff, spec);
        vec3 Lc = lampCol();
        vec3 col = alb * (ambientAt(n) + Lc * diff);
        float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
        if (kind == 2.0 || kind == 3.0) {      // lak a sklo: odraz oblohy nahoře, ulice dole, teplý odlesk lamp
          vec3 rf = reflect(-V, n);
          vec3 sky = (uFogColor * (0.6 + 1.4 * smoothstep(-0.1, 0.7, rf.y)) + vec3(0.10, 0.115, 0.14) * uDaylight) * mix(1.0, 0.3, uDaylight);
          vec3 street = Lc * diff * 0.25 + vec3(0.004, 0.0045, 0.006) + vec3(0.04) * uDaylight;
          float g = kind == 2.0 ? 1.0 : 0.0;
          col += mix(street, sky, smoothstep(-0.25, 0.25, rf.y)) * (fr + mix(0.06, 0.08, g)) * mix(0.55, 1.6, g);
          col += Lc * spec * mix(0.12, 0.1, g);
        } else if (shin > 0.0) col += Lc * spec * 0.02;
        if (kind == 5.0) col += vec3(0.16, 0.15, 0.13) * 0.5 * (1.0 - uDaylight) * smoothstep(0.2, 1.8, vW.y + 0.5);   // měkce svítící sklo zastávky
        if (uCarA.w > 0.0) {                    // světlomety scénovaného auta (lak a sklo navíc měkký lesk)
          vec3 cL = carLight(vW, n);
          float gs = kind == 2.0 || kind == 3.0 ? pow(max(dot(n, normalize(normalize(uCarA.xyz - vW) + V)), 0.0), 60.0) * (0.1 + fr) : 0.0;
          col += cL * (alb + gs * 0.5);
        }
        col = applyFog(col, vW);
        col += revealFront(vW.xz) * uData * 1.0 * fogTransmit(vW);
        gl_FragColor = vec4(col, 1.0);
      }`;
    const UG = uni(); UG.uSen = { value: new THREE.Vector4(0, 0, 0, 0) };
    const mG = new THREE.ShaderMaterial({ uniforms: UG, vertexShader: VS, fragmentShader: FSG, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const mO = new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: VS, fragmentShader: FSO, side: THREE.DoubleSide });
    const meshG = new THREE.Mesh(GR.geo(), mG); meshG.renderOrder = 2;
    const meshO = new THREE.Mesh(OB.geo(), mO);
    for (const ms of [meshG, meshO]) { ms.geometry.computeBoundingSphere(); group.add(ms); }
    const tris = GR.tris() + OB.tris();

    return {
      group, stats: { tris, cars: nCars, draws: 2, lamps: lampArr.length },
      update(p) {
        const cy = p.cam && p.cam.pos ? p.cam.pos[1] : 0;
        group.visible = (p.reveal === undefined || p.reveal >= 0) && cy < 1500;
        const cl = (x) => Math.min(1, Math.max(0, x ?? 0)), rv = cl(p.sReveal), fl = cl(p.flow);
        UG.uSen.value.set(rv, Math.max(rv * 0.55, cl(p.pulse), fl * 0.75), Math.max(rv * 0.45, cl(p.pulse2), fl * 0.75), cl(p.senRing));
      },
    };
  },
};
