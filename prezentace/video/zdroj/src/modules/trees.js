// Stromy: 43 724 instanci, 3 draw cally (listnac, lesni listnac, jehlicnan). Nocni listopad: tmave, ridke koruny.
export default {
  name: 'trees',
  async create(ctx) {
    const { THREE, G, glsl, util } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const N = await ctx.load('nature');
    const AX = 750, AZ = 340, DX = 0.502, DZ = -0.865, RX = 0.865, RZ = 0.502;
    // zamerene stromy (okoli fakulty): vyska nasobek 0.25 m, polomer koruny nasobek 0.1 m, oblast zamereni
    const isSurvey = (t) => t[0] > 700 && t[0] < 1100 && t[1] > -150 && t[1] < 450 && Math.abs(t[2] * 4 - Math.round(t[2] * 4)) < 1e-6 && Math.abs(t[3] * 10 - Math.round(t[3] * 10)) < 1e-6;
    // ---- kamery kroku 2-5: zadny kmen blize nez 1,5 m ke kamere a zadny v primce pohledu; stromy v rade se posunou podel rady (max 3 m) ----
    const CAMW = (u, v) => [AX + DX * u + RX * v, AZ + DZ * u + RZ * v];
    const EYE = CAMW(70, -8.5), EYE2 = CAMW(71.3, -7.9), LOW = CAMW(76, -4.6) /* zkusebni dole = (784.2, 272.0) */;
    const CAMS = [
      { p: [777.8, 275.2], t: [847.8, 223.3] }, { p: EYE, t: [847.8, 223.3] }, { p: EYE2, t: [847.8, 223.3] },
      { p: [784.2, 272.0], t: [800.8, 258.5] }, { p: LOW, t: CAMW(96, 0.6) },
    ];
    const clearOf = (x, z, rad) => {
      for (const c of CAMS) {
        const px = x - c.p[0], pz = z - c.p[1];
        if (Math.hypot(px, pz) < 1.5 + rad) return false;
        const dx = c.t[0] - c.p[0], dz = c.t[1] - c.p[1], L = Math.hypot(dx, dz);
        const along = (px * dx + pz * dz) / L, lat = Math.abs(px * dz - pz * dx) / L;
        if (along > 0 && along < 60 && lat < 0.9 + rad) return false;
      }
      return true;
    };
    let shifted = 0;
    const trees = N.trees.map((t) => {
      if (Math.hypot(t[0] - 780, t[1] - 273) > 40) return t;
      const rad = Math.max(0.10, Math.min(0.42, t[2] * 0.016 + t[3] * 0.012));
      if (clearOf(t[0], t[1], rad)) return t;
      for (let k = 1; k <= 6; k++) for (const sg of [1, -1]) {
        const sh = sg * k * 0.5, x = t[0] + DX * sh, z = t[1] + DZ * sh;
        if (clearOf(x, z, rad)) { shifted++; return [x, z, t[2], t[3], t[4], t[5]]; }
      }
      return t;
    });

    // ---------- geometrie (jednotkovy strom: x,z v nasobcich polomeru koruny, y v nasobcich vysky) ----------
    // atributy: position, normal, aTop (0 kmen .. 1 spicka koruny), aKind (0 kmen, 1 koruna)
    function builder() {
      const P = [], Nn = [], T = [], K = [];
      return {
        tri(a, b, c, na, nb, nc, ta, tb, tc, k) {
          for (const [v, n, t] of [[a, na, ta], [b, nb, tb], [c, nc, tc]]) { P.push(...v); Nn.push(...n); T.push(t); K.push(k); }
        },
        build() {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
          g.setAttribute('aTop', new THREE.Float32BufferAttribute(T, 1));
          g.setAttribute('aKind', new THREE.Float32BufferAttribute(K, 1));
          return g;
        },
      };
    }
    const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    // kmen: n-boky komoly jehlan
    function trunk(b, n, r0, r1, y1) {
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
        const p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
        const A = p(a0, r0, 0), B = p(a1, r0, 0), C = p(a1, r1, y1), D = p(a0, r1, y1);
        const n0 = norm([Math.cos(a0), 0.1, Math.sin(a0)]), n1 = norm([Math.cos(a1), 0.1, Math.sin(a1)]);
        b.tri(A, C, B, n0, n1, n1, 0, 1, 0, 0); b.tri(A, D, C, n0, n0, n1, 0, 1, 1, 0);
      }
    }
    // zasumena ikosfera (detail 0/1) - hladke normaly ze smeru od stredu + hruba deformace
    function blob(b, c, rx, ry, detail, seed, amp) {
      const ico = new THREE.IcosahedronGeometry(1, detail);
      const pa = ico.attributes.position, R = util.rng(seed);
      const ph = [R() * 9, R() * 9, R() * 9];
      const disp = (d) => 1 + amp * (Math.sin(d[0] * 2.3 + ph[0]) * Math.sin(d[1] * 2.9 + ph[1]) + Math.sin(d[2] * 3.1 + ph[2]) * Math.cos(d[0] * 2.1 + ph[1])) * 0.5;
      const vs = [];
      for (let i = 0; i < pa.count; i++) {
        const d = norm([pa.getX(i), pa.getY(i), pa.getZ(i)]); const s = disp(d);
        vs.push({ p: [c[0] + d[0] * rx * s, c[1] + d[1] * ry * s, c[2] + d[2] * rx * s], n: norm([d[0] / rx, d[1] / ry, d[2] / rx]), t: Math.min(1, Math.max(0, (d[1] + 1) / 2)) });
      }
      for (let i = 0; i < vs.length; i += 3) { const [a, bb, cc] = [vs[i], vs[i + 1], vs[i + 2]]; b.tri(a.p, bb.p, cc.p, a.n, bb.n, cc.n, a.t, bb.t, cc.t, 1); }
    }
    // jehlicnan: n-boke kuzely nad sebou
    function cone(b, tiers, n, y0, y1, rBase) {
      for (let k = 0; k < tiers; k++) {
        const f = k / tiers, ya = y0 + (y1 - y0) * f, yb = y0 + (y1 - y0) * (f + 1.15 / tiers), r = rBase * (1 - f * 0.75);
        const top = [0, Math.min(yb, y1 + 0.02), 0];
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * Math.PI * 2 + k * 0.5, a1 = ((i + 1) / n) * Math.PI * 2 + k * 0.5;
          const A = [Math.cos(a0) * r, ya, Math.sin(a0) * r], B = [Math.cos(a1) * r, ya, Math.sin(a1) * r];
          const nA = norm([Math.cos(a0), 0.55, Math.sin(a0)]), nB = norm([Math.cos(a1), 0.55, Math.sin(a1)]), am = (a0 + a1) / 2, nT = norm([Math.cos(am), 0.9, Math.sin(am)]);
          b.tri(A, top, B, nA, nT, nB, ya, top[1], ya, 1);
        }
      }
    }

    // vetev: 3boky zuzeny hranol od p k e (jednotkove souradnice); okraj = prvni vrstva kmene
    function limb(b, p, e, r0, r1) {
      const d = norm([e[0] - p[0], e[1] - p[1], e[2] - p[2]]);
      const up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const u = norm([d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]]);
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      const ring = (a) => { const c = Math.cos(a), sn = Math.sin(a); return [u[0] * c + w[0] * sn, u[1] * c + w[1] * sn, u[2] * c + w[2] * sn]; };
      for (let i = 0; i < 3; i++) {
        const na = ring(i / 3 * Math.PI * 2), nb = ring((i + 1) / 3 * Math.PI * 2);
        const A = [p[0] + na[0] * r0, p[1] + na[1] * r0, p[2] + na[2] * r0], B = [p[0] + nb[0] * r0, p[1] + nb[1] * r0, p[2] + nb[2] * r0];
        const C = [e[0] + nb[0] * r1, e[1] + nb[1] * r1, e[2] + nb[2] * r1], D = [e[0] + na[0] * r1, e[1] + na[1] * r1, e[2] + na[2] * r1];
        b.tri(A, B, C, na, nb, nb, p[1], p[1], e[1], 0); b.tri(A, C, D, na, nb, na, p[1], e[1], e[1], 0);
      }
    }
    // tenky proutek: plochy pas (DoubleSide)
    function twig(b, p, e, w) {
      const d = [e[0] - p[0], e[1] - p[1], e[2] - p[2]];
      const t = norm([-d[2], 0, d[0]]); const nn = norm([d[1] * t[2], d[2] * t[0] - d[0] * t[2], -d[1] * t[0]]);
      const A = [p[0] - t[0] * w, p[1], p[2] - t[2] * w], B = [p[0] + t[0] * w, p[1], p[2] + t[2] * w];
      const C = [e[0] + t[0] * w * 0.2, e[1], e[2] + t[2] * w * 0.2];
      b.tri(A, B, C, nn, nn, nn, p[1], p[1], e[1], 0);
      const D = [e[0] - t[0] * w * 0.2, e[1], e[2] - t[2] * w * 0.2];
      b.tri(A, C, D, nn, nn, nn, p[1], e[1], e[1], 0);
    }
    // holy koruna listnace: kmen se rozvetvi, koncove proutky
    function bare(b, seed, nPrim, nTwig, fork) {
      const R = util.rng(seed);
      for (let i = 0; i < nPrim; i++) {
        const a = (i + R() * 0.7) / nPrim * Math.PI * 2, rr = 0.45 + R() * 0.35, h = fork + 0.28 + R() * 0.22;
        const mid = [Math.cos(a) * rr * 0.5, fork + (h - fork) * 0.55, Math.sin(a) * rr * 0.5];
        const tip = [Math.cos(a + 0.25) * rr, h, Math.sin(a + 0.25) * rr];
        limb(b, [0, fork - 0.02, 0], mid, 0.045, 0.028);
        limb(b, mid, tip, 0.028, 0.012);
        if (nTwig > 0) for (let j = 0; j < nTwig; j++) {
          const f = 0.45 + 0.4 * R(), q = [mid[0] + (tip[0] - mid[0]) * f, mid[1] + (tip[1] - mid[1]) * f, mid[2] + (tip[2] - mid[2]) * f];
          const a2 = a + (R() - 0.5) * 2.2;
          twig(b, q, [q[0] + Math.cos(a2) * 0.28, q[1] + 0.12 + R() * 0.12, q[2] + Math.sin(a2) * 0.28], 0.02);
        }
      }
    }

    // A: osamely listnac (kmen + hlavni koruna ~ 80+10 tri)
    const bA = builder(); trunk(bA, 4, 0.08, 0.05, 0.42);
    bare(bA, 11, 4, 2, 0.4);
    blob(bA, [0, 0.72, 0], 0.85, 0.26, 0, 11, 0.5);
    const gA = bA.build();
    // B: lesni listnac - levnejsi (2 ikosaedry + triboky kmen)
    const bB = builder(); trunk(bB, 3, 0.06, 0.04, 0.4);
    bare(bB, 23, 3, 1, 0.4);
    blob(bB, [0, 0.72, 0], 0.8, 0.24, 0, 23, 0.5);
    const gB = bB.build();
    // C: jehlicnan
    const bC = builder(); trunk(bC, 3, 0.05, 0.035, 0.3);
    cone(bC, 4, 6, 0.18, 0.98, 0.95);
    const gC = bC.build();
    const triPer = [gA, gB, gC].map(g => g.attributes.position.count / 3);

    // ---------- blizky detail (stromy do ~120 m od drahy kamery: jemne vetveni, ridke listy, jehlicnany po patrech) ----------
    const isNear = (t) => {
      if (isSurvey(t)) return true; // vsechny zamerene stromy okoli fakulty maji podrobny (holy) tvar i z nadhledu
      for (let u = -60; u <= 130; u += 10) { const x = AX + DX * u + RX * -6, z = AZ + DZ * u + RZ * -6; if (Math.hypot(t[0] - x, t[1] - z) < 120) return true; }
      return false;
    };
    const kindOf = (t) => { const s = t[4]; if (isSurvey(t)) return t[5] ? 2 : 0; if (t[5]) return s > 0.68 ? 2 : 1; return s > 0.93 ? 2 : 0; };
    // builder s per-vertex aPos/aDim: geometrie v metrech / vyska (shader nasobi aDim.xy = vyska)
    function detailBuilder() {
      const P = [], Nn = [], T = [], K = [], AP = [], AD = []; let cur = null;
      return {
        set(t) { cur = { x: t[0], z: t[1], H: t[2], seed: t[4], forest: t[5] ? 1 : 0 }; },
        tri(a, b, c, na, nb, nc, k) {
          for (const [v, n] of [[a, na], [b, nb], [c, nc]]) {
            P.push(v[0] / cur.H, v[1] / cur.H, v[2] / cur.H); Nn.push(n[0], n[1], n[2]);
            T.push(Math.min(1, Math.max(0, v[1] / cur.H))); K.push(k); AP.push(cur.x, 0, cur.z); AD.push(cur.H, cur.H, cur.seed, cur.forest);
          }
        },
        build() {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
          g.setAttribute('aTop', new THREE.Float32BufferAttribute(T, 1));
          g.setAttribute('aKind', new THREE.Float32BufferAttribute(K, 1));
          g.setAttribute('aPos', new THREE.Float32BufferAttribute(AP, 3));
          g.setAttribute('aDim', new THREE.Float32BufferAttribute(AD, 4));
          return g;
        },
      };
    }
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    // ---- tubus podel lomene cary (metry): pevny referencni smer pro cely tubus (zadne zkroucovani prstencu) ----
    function tube(b, pts, radii, sides) {
      const dAll = norm(sub(pts[pts.length - 1], pts[0]));
      const ref = Math.abs(dAll[1]) > 0.85 ? [1, 0, 0] : [0, 1, 0];
      const rings = [];
      for (let i = 0; i < pts.length; i++) {
        const d = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]));
        const u = norm(cross(d, ref)), w = cross(d, u);
        const ring = [], nrm = [];
        for (let k = 0; k < sides; k++) {
          const a = k / sides * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
          const n = [u[0] * c + w[0] * sn, u[1] * c + w[1] * sn, u[2] * c + w[2] * sn];
          nrm.push(n); ring.push(add(pts[i], n, radii[i]));
        }
        rings.push({ ring, nrm });
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const A = rings[i], B = rings[i + 1];
        for (let k = 0; k < sides; k++) {
          const k2 = (k + 1) % sides;
          b.tri(A.ring[k], A.ring[k2], B.ring[k2], A.nrm[k], A.nrm[k2], B.nrm[k2], 0);
          b.tri(A.ring[k], B.ring[k2], B.ring[k], A.nrm[k], B.nrm[k2], B.nrm[k], 0);
        }
      }
    }
    // pootoceni vektoru v kolem osy ax o uhel an (Rodrigues)
    const rot = (v, ax, an) => {
      const c = Math.cos(an), s = Math.sin(an), d = v[0] * ax[0] + v[1] * ax[1] + v[2] * ax[2], x = cross(ax, v);
      return [v[0] * c + x[0] * s + ax[0] * d * (1 - c), v[1] * c + x[1] * s + ax[1] * d * (1 - c), v[2] * c + x[2] * s + ax[2] * d * (1 - c)];
    };
    // listnac bez listi: kmen s patkou, vedouci vetev + hlavni vetve, kazda se plynule ohybana a dvakrat se vidlici;
    // jemne proutky jen naznacene (3boke tenke tubusy), zadne listy ani ploche pasy -> klidna, ctena silueta
    function growDeciduous(b, R, H, Rc, nMain) {
      const trunkH = H * (0.27 + 0.10 * R());
      const r0 = Math.max(0.10, Math.min(0.40, H * 0.016 + Rc * 0.012));
      const ph1 = R() * 6.28, lean = [(R() - 0.5) * 0.10 * trunkH, (R() - 0.5) * 0.10 * trunkH];
      const fs = [0, 0.05, 0.2, 0.45, 0.72, 1], rs = [1.45, 1.10, 0.98, 0.88, 0.78, 0.70];
      const tp = fs.map((f) => [lean[0] * f * f + Math.sin(ph1 + f * 3.0) * 0.03 * trunkH * f, trunkH * f, lean[1] * f * f + Math.cos(ph1 + f * 2.6) * 0.03 * trunkH * f]);
      tube(b, tp, rs.map((k) => r0 * k), 10);
      const top = tp[5];
      const SEG = [5, 4, 3, 2], SID = [7, 5, 4, 3], NCH = [3, 2, 2, 0];
      const limb = (start, dir, len, rad, depth, up) => {
        const segs = SEG[depth], pts = [start], rr = [rad], dirs = [];
        let cur = start, d = dir;
        const pa = R() * 6.28, pb = R() * 6.28, amp = depth === 0 ? 0.20 : 0.26;
        for (let s = 0; s < segs; s++) {
          const side = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
          const sw = Math.sin(pa + s * 1.1) * amp;
          d = norm([d[0] + side[0] * sw, d[1] + up + Math.sin(pb + s * 0.9) * amp * 0.35, d[2] + side[2] * sw]);
          cur = add(cur, d, len / segs); pts.push(cur); dirs.push(d);
          rr.push(Math.max(0.005, rad * (1 - 0.78 * (s + 1) / segs)));
        }
        tube(b, pts, rr, SID[depth]);
        if (depth >= 3) return;
        for (let c = 0; c < NCH[depth]; c++) {
          const f = (c + 0.45 + 0.3 * R()) / NCH[depth] * 0.8 + 0.12;
          const si = Math.min(segs - 1, Math.floor(f * segs)), t = f * segs - si;
          const p = add(pts[si], sub(pts[si + 1], pts[si]), t), dd = dirs[si];
          const ax = norm(cross(dd, [R() - 0.5, 0.6 + 0.4 * R(), R() - 0.5]));
          const nd = rot(dd, ax, (0.55 + 0.35 * R()) * (c % 2 ? 1 : -1));
          const cl = len * (depth === 2 ? 0.42 : 0.52) * (0.8 + 0.4 * R());
          limb(p, nd, cl, Math.max(0.01, rr[si] * 0.6), depth + 1, depth >= 1 ? 0.02 : 0.06);
        }
        // koncove tenke proutky: jen par kusu na konci vetve (cista, nehustá struktura)
        if (depth === 2) for (let c = 0; c < 2; c++) {
          const ax = norm(cross(dirs[segs - 1], [R() - 0.5, 1, R() - 0.5]));
          limb(pts[segs], rot(dirs[segs - 1], ax, (c ? 0.5 : -0.5) * (0.8 + 0.4 * R())), len * 0.28, Math.max(0.008, rr[segs] * 1.0), 3, 0.03);
        }
      };
      // vedouci vetev
      limb(top, norm([(R() - 0.5) * 0.3, 1, (R() - 0.5) * 0.3]), Math.max(1.8, (H - trunkH) * 0.78), r0 * 0.52, 0, 0.0);
      for (let i = 0; i < nMain; i++) {
        const a = (i + R() * 0.5) / nMain * Math.PI * 2, el = 0.42 + R() * 0.38;
        const dir = norm([Math.cos(a) * Math.sin(el), Math.cos(el), Math.sin(a) * Math.sin(el)]);
        const len = Math.min(Rc * 1.55, Math.max(2.0, (H - trunkH) * 0.72 / Math.max(Math.cos(el), 0.5)));
        limb(add(top, [0, -0.1 - 0.5 * R(), 0]), dir, len, r0 * 0.5, 0, 0.10);
      }
    }
    // jehlicnan: menkove, mekce zaoblene patra (kuzely se sklenutym okrajem) - jako model na stole
    function growConifer(b, R, H, Rc) {
      const r0 = Math.max(0.08, Math.min(0.26, H * 0.012 + Rc * 0.02));
      const tp = [], tr = [];
      for (let i = 0; i <= 3; i++) { const f = i / 3; tp.push([0, H * 0.30 * f, 0]); tr.push(r0 * (1.2 - 0.3 * f)); }
      tube(b, tp, tr, 8);
      const T = H > 13 ? 7 : 6, SIDE = 16, y0 = H * 0.13;
      for (let k = 0; k < T; k++) {
        const f = k / T, yb = y0 + (H * 0.97 - y0) * f * 0.9, dh = (H * 0.97 - yb) * (k === T - 1 ? 1.0 : 0.46 + 0.1 * R());
        const rb = Math.max(0.35, Rc * (1.05 - 0.83 * f)) * (0.94 + 0.12 * R()), off = k * 0.4 + R();
        const rm = rb * 0.62, ym = yb + dh * 0.45, ya = yb + dh;
        const nL = (a) => norm([Math.cos(a), 0.62, Math.sin(a)]), nU = (a) => norm([Math.cos(a), 0.9, Math.sin(a)]), nD = (a) => norm([Math.cos(a) * 0.4, -1, Math.sin(a) * 0.4]);
        for (let i = 0; i < SIDE; i++) {
          const a0 = off + i / SIDE * 6.2832, a1 = off + (i + 1) / SIDE * 6.2832;
          const lip = (a, rr) => [Math.cos(a) * rr, yb - rb * 0.07, Math.sin(a) * rr];
          const B0 = lip(a0, rb), B1 = lip(a1, rb);
          const M0 = [Math.cos(a0) * rm, ym, Math.sin(a0) * rm], M1 = [Math.cos(a1) * rm, ym, Math.sin(a1) * rm];
          const top = [0, ya, 0];
          b.tri(B0, M0, B1, nL(a0), nU(a0), nL(a1), 2); b.tri(B1, M0, M1, nL(a1), nU(a0), nU(a1), 2);
          b.tri(M0, top, M1, nU(a0), nU((a0 + a1) / 2), nU(a1), 2);
          b.tri(B0, B1, [0, yb + dh * 0.1, 0], nD(a0), nD(a1), nD(a0), 2); // spodek (podsti)
        }
      }
    }
    const nearList = trees.filter(isNear);
    const nearSet = new Set(nearList);
    const dB = [detailBuilder(), detailBuilder()]; // [listnace, jehlicnany]
    for (const t of nearList) {
      const R = util.rng(Math.floor(t[4] * 1e6) + 77), conif = kindOf(t) === 2, b = dB[conif ? 1 : 0];
      b.set(t);
      if (conif) growConifer(b, R, t[2], t[3]);
      else growDeciduous(b, R, t[2], t[3], t[2] < 9 ? 3 : 4);
    }
    const dG = dB.map(b => b.build());

    // ---------- instance ----------
    const lists = [[], [], []];
    for (const t of trees) { if (nearSet.has(t)) continue; lists[kindOf(t)].push(t); }
    const mat = (cone, detail = 0) => new THREE.ShaderMaterial({
      uniforms: { ...G, uCone: { value: cone }, uDetail: { value: detail }, uDataCol: { value: new THREE.Vector3(...ctx.C.COL.data) } },
      side: THREE.DoubleSide, // otvory v koruně maji videt zadni stranu
      vertexShader: `${head}
        attribute vec3 aPos; attribute vec4 aDim; // x vyska, y polomer koruny, z seed, w les
        attribute float aTop; attribute float aKind;
        varying vec3 vW; varying vec3 vN; varying float vTop; varying float vKind; varying float vSeed; varying float vM; varying float vH; varying float vForest;
        void main(){
          float seed = aDim.z;
          float m = revealMask(aPos.xz); vM = m;
          // vyskoceni se spetkou presahu
          float s = m <= 0.0 ? 0.0 : (m >= 1.0 ? 1.0 : m * (1.0 + 0.22 * sin(m * PI)));
          float ang = seed * TAU * 7.0; float ca = cos(ang), sa = sin(ang);
          vec3 lp = position; lp.xz *= aDim.y; lp.y *= aDim.x;
          vec3 ln = normal;
          // naklon + vitr (ohyb roste s vyskou)
          float hy = position.y;
          float lean = (hash11(seed * 31.7) - 0.5) * 0.16;
          float ph = seed * 40.0;
          float gust = 0.55 + 0.45 * sin(uTime * 0.31 + aPos.x * 0.004 + aPos.z * 0.003);
          float sw = (sin(uTime * 1.25 + ph) * 0.6 + sin(uTime * 2.3 + ph * 1.7) * 0.4) * gust * 0.05 * hy * hy;
          lp.x += (lean + sw) * lp.y; lp.z += (lean * 0.6 + sw * 0.5) * lp.y;
          lp.xz = vec2(ca * lp.x - sa * lp.z, sa * lp.x + ca * lp.z);
          ln.xz = vec2(ca * ln.x - sa * ln.z, sa * ln.x + ca * ln.z);
          lp *= s;
          vec3 wp = lp + aPos;
          vW = wp; vN = ln; vTop = aTop; vKind = aKind; vSeed = seed; vH = aDim.x; vForest = aDim.w;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,
      fragmentShader: `${head}
        uniform float uCone; uniform float uDetail; uniform vec3 uDataCol;
        varying vec3 vW; varying vec3 vN; varying float vTop; varying float vKind; varying float vSeed; varying float vM; varying float vH; varying float vForest;
        void main(){
          if (vM < 0.002) discard;
          vec3 N = normalize(vN + vec3(0.0, 1e-4, 0.0)); if (!gl_FrontFacing) N = -N;
          vec3 q = vW * (uCone > 0.5 ? 0.9 : 0.65);
          float n1 = vnoise3(q + vSeed * 50.0), n2 = vnoise3(q * 2.7 + 7.3 + vSeed * 20.0);
          if (vKind > 0.5 && vKind < 1.5) {
            // ridka koruna: diry ve shlucich (listopad)
            float thr = (uCone > 0.5 ? 0.66 : 0.34) - 0.06 * uDaylight;
            float hole = n2 * 0.6 + n1 * 0.4 + (uCone > 0.5 ? -0.12 : 0.0);
            if (hole > thr + 0.1 * (1.0 - abs(N.y))) discard;
            { vec3 Nj = N + (vec3(n1, n2, vnoise3(q + 3.1)) - 0.5) * 0.9; N = dot(Nj, Nj) > 1e-4 ? normalize(Nj) : N; }
          }
          if (vKind > 1.5 && uCone > 0.5 && uDetail < 0.5) { if (vnoise3(vW * 7.0 + vSeed * 30.0) > 0.70) discard; } // jehlici: jemne mezery
          float hSeed = hash11(vSeed * 17.0);
          vec3 col;
          if (uDetail > 0.5) {
            // ---- blizky detail: tmavy klidny model; modry ambient, teple svetlo lamp jen na strane k ulici ----
            bool con = uCone > 0.5;
            float bk = vnoise3(vec3(vW.x * 2.2, vW.y * 0.45, vW.z * 2.2) + vSeed * 40.0);
            if (!con) { vec3 Nb = N + (vec3(bk, vnoise3(q * 1.7 + 4.0), vnoise3(q + 9.1)) - 0.5) * 0.35; N = normalize(Nb); }
            vec3 baseN = con ? vec3(0.034, 0.052, 0.050) * (0.8 + 0.5 * n1) : mix(vec3(0.046, 0.041, 0.040), vec3(0.058, 0.046, 0.038), hSeed) * (0.75 + 0.5 * bk);
            vec3 baseD = con ? vec3(0.030, 0.048, 0.042) * (0.8 + 0.5 * n1) : vec3(0.030, 0.025, 0.021) * (0.8 + 0.4 * bk);
            vec3 alb2 = mix(baseN, baseD, smoothstep(0.0, 0.5, uDaylight));
            float hemi = 0.4 + 0.6 * (N.y * 0.5 + 0.5);
            float sky2 = 0.03 + 0.5 * uDaylight;
            vec3 skyCol2 = mix(uDataCol * vec3(0.26, 0.31, 0.44), vec3(0.55, 0.60, 0.70), uDaylight);
            col = alb2 * skyCol2 * sky2 * hemi * 4.0 * (con ? 1.0 : 1.0);
            col += alb2 * vec3(1.0, 0.75, 0.55) * max(dot(N, uSunDir), 0.0) * uDaylight * 0.7;
            vec2 rel = vW.xz - vec2(750.0, 340.0);
            float vv = dot(rel, vec2(0.865, 0.502)), uu = dot(rel, vec2(0.502, -0.865));
            float sgn = vv < -0.4 ? 1.0 : -1.0;                       // lampy jsou na strane silnice
            float away = max(abs(vv + 0.4) - 6.0, 0.0);
            float lampSpread = exp(-away / 14.0) * (1.0 - smoothstep(225.0, 260.0, uu));
            vec3 Ld = normalize(vec3(sgn * 0.865, 0.30, sgn * 0.502));
            float dl = max(dot(N, Ld), 0.0);
            float hl = exp(-max(vW.y - 7.0, 0.0) / 10.0);
            float lampK = lampBrightness(3.0, 0.5);
            col += alb2 * 2.5 * vec3(1.0, 0.62, 0.30) * lampK * lampSpread * hl * (0.03 + pow(dl, 1.4)) * (con ? 0.9 : 1.0);
            // chladny okrajovy odlesk odděluje tmave tvary od tmaveho pozadi
            vec3 V2 = normalize(uCamPos - vW);
            float fr2 = pow(1.0 - max(dot(N, V2), 0.0), 2.5);
            col += mix(uDataCol * vec3(0.05, 0.08, 0.17), vec3(0.12, 0.13, 0.15), uDaylight) * fr2 * 0.55;
            col += alb2 * carLight(vW, N);                                   // svetlomety scenovaneho auta
            col *= 0.78 + 0.22 * smoothstep(0.0, 1.4, vW.y);                 // kontaktni stin u paty kmene
          } else {
          // paleta: oliva / hneda / rezavy jantar
          vec3 olive = vec3(0.060, 0.070, 0.030), brown = vec3(0.075, 0.055, 0.035), rust = vec3(0.140, 0.060, 0.022), conif = vec3(0.026, 0.032, 0.030);
          vec3 alb = mix(olive, brown, smoothstep(0.35, 0.75, hSeed));
          alb = mix(alb, rust, smoothstep(0.88, 0.99, hSeed) * (0.5 + 0.3 * n1));
          if (uCone > 0.5) alb = conif * (0.8 + 0.5 * n1);
          alb *= 0.45 + 1.0 * n1 * n2 * 1.6;
          if (vKind < 0.5) alb = vec3(0.050, 0.040, 0.032);
          if (vKind > 1.5) alb *= (uCone < 0.5 ? 0.8 : 0.7);
          float hw = clamp(vW.y, 0.0, 200.0);
          float vg = vKind > 0.5 ? mix(0.55, 1.15, smoothstep(0.0, 1.0, vTop)) : 1.0;
          // (a) obloha
          float sky = 0.03 + 0.5 * uDaylight;
          vec3 skyCol = mix(uDataCol * vec3(0.24, 0.27, 0.34), vec3(0.55, 0.60, 0.70), uDaylight);
          col = alb * skyCol * sky * (0.35 + 0.65 * (N.y * 0.5 + 0.5)) * vg * 4.0;
          col += alb * vec3(1.0, 0.75, 0.55) * max(dot(N, uSunDir), 0.0) * uDaylight * 0.6;
          // (b) tepla zare lamp zespodu, slabne s vyskou
          float lamp = uLampsOn * lampNight(uSimHour);
          float under = 0.55 + 0.6 * max(-N.y, 0.0);
          col += alb * vec3(1.0, 0.55, 0.20) * lamp * under * exp(-hw / 5.5) * 1.9 * mix(1.0, 0.35, vForest) * (uDetail > 0.5 ? 0.6 : 1.0);
          // (b2) blizky detail: vetve zachytavaji teple svetlo lamp z ulicni strany (lampy na zapadnim obrubniku v=-4.3, u<230)
          if (uDetail > 0.5) {
            vec2 rel = vW.xz - vec2(750.0, 340.0);
            float vv = dot(rel, vec2(0.865, 0.502)), uu = dot(rel, vec2(0.502, -0.865));
            float away = max(-4.3 - vv, 0.0);
            float lampSpread = exp(-away / 16.0) * (1.0 - smoothstep(225.0, 260.0, uu));
            float dl = max(dot(N, normalize(vec3(0.865, 0.30, 0.502))), 0.0);
            float hl = exp(-max(vW.y - 8.0, 0.0) / 9.0);
            vec3 wa = max(alb, vec3(0.040, 0.034, 0.030));
            col += wa * vec3(1.0, 0.64, 0.34) * lampBrightness(3.0, 0.5) * lampSpread * hl * (0.10 + dl) * 2.6 * (vKind > 1.5 ? 0.8 : 1.0);
          }
          // (b3) svetlomety scenovaneho auta (kmeny a spodni vetve)
          col += alb * carLight(vW, N);
          // (c) rim
          vec3 V = normalize(uCamPos - vW);
          float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
          vec3 rimCol = mix(uDataCol * vec3(0.12, 0.16, 0.24), vec3(0.30, 0.32, 0.38), uDaylight);
          col += rimCol * fr * (0.05 + 0.3 * uDaylight) * (vKind > 1.5 && uDetail > 0.5 ? 0.25 : (vKind > 0.5 ? 1.0 : 0.3)) * (0.4 + 0.6 * vg);
          col += vec3(1.0, 0.55, 0.22) * fr * lamp * exp(-hw / 7.0) * 0.03;
          }
          // skenovaci vlna
          col += uDataCol * revealFront(vW.xz) * 1.2 * (0.5 + 0.5 * n1);
          col = applyFog(col, vW);
          col = col != col ? vec3(0.0) : clamp(col, vec3(0.0), vec3(0.9));
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const group = new THREE.Group(); group.name = 'trees'; ctx.scene.add(group);
    let tris = 0;
    // instancovane (zjednodusene) tvary; stromy s podrobnym tvarem se z velke vysky (>600 m) kresli take jen takto
    const instMeshes = (ls, into) => [gA, gB, gC].forEach((g, k) => {
      const arr = ls[k], n = arr.length; if (!n) return;
      const ig = new THREE.InstancedBufferGeometry();
      for (const nm of ['position', 'normal', 'aTop', 'aKind']) ig.setAttribute(nm, g.attributes[nm]);
      const pos = new Float32Array(n * 3), dim = new Float32Array(n * 4);
      arr.forEach((t, i) => { pos[i * 3] = t[0]; pos[i * 3 + 2] = t[1]; dim[i * 4] = t[2]; dim[i * 4 + 1] = t[3]; dim[i * 4 + 2] = t[4]; dim[i * 4 + 3] = t[5]; });
      ig.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3));
      ig.setAttribute('aDim', new THREE.InstancedBufferAttribute(dim, 4));
      ig.instanceCount = n;
      const mesh = new THREE.Mesh(ig, mat(k === 2 ? 1 : 0));
      mesh.frustumCulled = false; mesh.renderOrder = 0; into.add(mesh);
      tris += n * triPer[k];
    });
    instMeshes(lists, group);
    const nearGroup = new THREE.Group(), nearFar = new THREE.Group(); group.add(nearGroup, nearFar);
    const nearLists = [[], [], []]; for (const t of nearList) nearLists[kindOf(t)].push(t);
    instMeshes(nearLists, nearFar);
    dG.forEach((g, k) => {
      if (!g.attributes.position.count) return;
      const mesh = new THREE.Mesh(g, mat(k, 1)); mesh.frustumCulled = false; mesh.renderOrder = 0; mesh.name = k ? 'trees-near-conifer' : 'trees-near-decid'; nearGroup.add(mesh);
      tris += g.attributes.position.count / 3;
    });
    return { group, tris, shifted, update(p, c) {
        group.visible = p.reveal > 0;
        const cy = p.cam && p.cam.pos ? p.cam.pos[1] : c.camera.position.y;
        const high = cy > 600;           // z velke vysky (mesto shora) levne tvary: stejna cena jako dosud
        nearGroup.visible = !high; nearFar.visible = high;
      } };
  },
};
