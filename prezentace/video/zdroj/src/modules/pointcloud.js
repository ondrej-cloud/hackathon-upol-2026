// POINTCLOUD – úvodní obraz: roj dat (galaxie / vír nad prázdnotou) se složí do LiDARového mračna bodů skutečné Olomouce.
// ~1.4 M bodů, JEDEN draw call (THREE.Points), veškerý pohyb ve vertex shaderu (čistá funkce uTime / uAssemble).
// Atributy: position = cílový bod na městě, aInfo = (seed 0..1, druh, světová velikost bodu [m]).
// Druhy: 0 zem · 1 silnice · 2 stěna · 3 střecha · 4 hrana budovy · 5 památka (věže) · 6 strom
const K = { GROUND: 0, ROAD: 1, WALL: 2, ROOF: 3, EDGE: 4, LANDMARK: 5, TREE: 6 };

// hustota podle vzdálenosti od centra: plná do 900 m, pak exponenciálně slábne (≈7 % ve 2.6 km)
// + druhé ohnisko: třída Míru (úvodní záběr z ulice) – plná hustota do ~320 m
const densW = (x, z) => { const d = Math.hypot(x - 120, z + 70); const a = d < 900 ? 1 : Math.max(0.03, Math.exp(-(d - 900) / 620));
  const dm = Math.hypot(x + 1330, z + 302); const b = dm < 320 ? 1 : Math.exp(-(dm - 320) / 260); return Math.max(a, b); };

export default {
  name: 'pointcloud',
  async create(ctx) {
    const { THREE, G, glsl, C, util } = ctx;
    const [B, R, N] = await Promise.all([ctx.load('buildings'), ctx.load('roads'), ctx.load('nature')]);
    const rnd = util.rng(20261121);

    const CAP = 1600000;
    const P = new Float32Array(CAP * 3), I = new Float32Array(CAP * 3);
    let n = 0;
    const push = (x, y, z, kind, ws) => { if (n >= CAP) return; const k = n * 3; P[k] = x; P[k + 1] = y; P[k + 2] = z; I[k] = rnd(); I[k + 1] = kind; I[k + 2] = Math.min(14, Math.max(0.7, ws)); n++; };
    const count = (e) => { const f = Math.floor(e); return f + (rnd() < e - f ? 1 : 0); };

    // ---------------- budovy: stěny (plošně vážené), střechy, hrany ----------------
    const NB = 880000, NE = 150000;
    const pip = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length / 2 - 1; i < ring.length / 2; j = i++) { const xi = ring[2 * i], zi = ring[2 * i + 1], xj = ring[2 * j], zj = ring[2 * j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    const edgeDist = (ring, x, z) => { let m = 1e9; for (let i = 0, nn = ring.length / 2; i < nn; i++) { const j = (i + 1) % nn, ax = ring[2 * i], az = ring[2 * i + 1], bx = ring[2 * j], bz = ring[2 * j + 1]; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
    const info = [];
    let TA = 0, TE = 0;
    for (const b of B) {
      const rings = [b.p, ...(b.holes || [])];
      const y0 = b.mh || 0, y1 = Math.max(b.h, y0 + 1.5), hh = y1 - y0;
      let per = 0, corners = 0;
      for (const r of rings) { const m = r.length / 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; per += Math.hypot(r[2 * j] - r[2 * i], r[2 * j + 1] - r[2 * i + 1]); } corners += m; }
      const w = densW(b.c[0], b.c[1]);
      const A = per * hh + b.a * 1.15, E = per * 1.0 + corners * hh * 0.5;
      info.push({ b, rings, y0, y1, hh, per, w, A, E }); TA += A * w; TE += E * w;
    }
    const kA = NB / TA, kE = NE / TE;
    for (const it of info) {
      const { b, rings, y0, y1, hh, per, w } = it;
      const rho = kA * w, ws = 1.05 / Math.sqrt(rho);
      const pitched = (b.rs && b.rs !== 'flat' && b.rs !== 'skillion') || (!b.rs && (b.t === 0 || b.t === 4 || b.t === 5 || b.hc === 1));
      const pd = pitched ? Math.min(6, 0.38 * hh, 0.25 * Math.sqrt(b.a)) : 0;
      // edges of all rings (cumulative length)
      const segs = []; let acc = 0;
      for (const r of rings) { const m = r.length / 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; const L = Math.hypot(r[2 * j] - r[2 * i], r[2 * j + 1] - r[2 * i + 1]); acc += L; segs.push([r[2 * i], r[2 * i + 1], r[2 * j], r[2 * j + 1], acc]); } }
      const pickSeg = (u) => { const t = u * acc; for (const s of segs) if (t <= s[4]) return s; return segs[segs.length - 1]; };
      const roofY = (x, z) => pd > 0 ? y1 - pd + Math.min(pd, edgeDist(b.p, x, z) * 0.62) : y1;
      // walls
      const nw = count(per * hh * rho);
      for (let i = 0; i < nw; i++) { const s = pickSeg(rnd()), t = rnd(); const x = s[0] + (s[2] - s[0]) * t, z = s[1] + (s[3] - s[1]) * t; push(x, y0 + hh * Math.min(1, rnd() * 1.02), z, K.WALL, ws); }
      // roof (rejection inside polygon minus holes)
      const nr = count(b.a * 1.15 * rho);
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9; for (let i = 0; i < b.p.length; i += 2) { minX = Math.min(minX, b.p[i]); maxX = Math.max(maxX, b.p[i]); minZ = Math.min(minZ, b.p[i + 1]); maxZ = Math.max(maxZ, b.p[i + 1]); }
      for (let i = 0, tries = 0; i < nr && tries < nr * 8; tries++) { const x = minX + (maxX - minX) * rnd(), z = minZ + (maxZ - minZ) * rnd(); if (!pip(b.p, x, z)) continue; let hole = false; if (b.holes) for (const hr of b.holes) if (pip(hr, x, z)) { hole = true; break; } if (hole) continue; push(x, roofY(x, z), z, K.ROOF, ws); i++; }
      // crisp silhouette: roof outline (eave) + vertical corners
      const ne = count(it.E * kE * w), wsE = Math.max(0.8, ws * 0.6);
      const nOut = Math.round(ne * (per / it.E));
      for (let i = 0; i < nOut; i++) { const s = pickSeg(rnd()), t = rnd(); const x = s[0] + (s[2] - s[0]) * t, z = s[1] + (s[3] - s[1]) * t; push(x, y1 - pd, z, K.EDGE, wsE); }
      for (let i = nOut; i < ne; i++) { const s = segs[Math.floor(rnd() * segs.length)]; push(s[0], y0 + hh * rnd(), s[1], K.EDGE, wsE); }
    }

    // ---------------- památky: věže katedrály (až 100 m), radniční věž 75 m, sloup 35 m ----------------
    const L = ctx.load ? (await ctx.load('city')).landmarks : {};
    const tower = (cx, cz, ang, side, hShaft, hTop, npts) => {
      // čtyřhranný dřík + jehlanová helmice; body na plochách i hranách
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const loc = (u, v, y) => push(cx + u * ca - v * sa, y, cz + u * sa + v * ca, K.LANDMARK, 1.1);
      for (let i = 0; i < npts; i++) {
        const r = rnd(), edge = rnd() < 0.3;
        let y, half;
        if (r < 0.72) { y = hShaft * rnd(); half = side / 2; } else { const t = Math.pow(rnd(), 0.7); y = hShaft + (hTop - hShaft) * t; half = side / 2 * (1 - t) * 0.92; }
        const f = Math.floor(rnd() * 4), q = edge ? (rnd() < 0.5 ? -1 : 1) : rnd() * 2 - 1;
        const u = f < 2 ? (f === 0 ? -half : half) : q * half, v = f < 2 ? q * half : (f === 2 ? -half : half);
        loc(u, v, y);
      }
    };
    if (L.cathedral) { const o = L.cathedral.obb, a = o.angle, dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx;
      // západní průčelí = konec osy s menším x
      const s = dx > 0 ? -1 : 1, wx = o.cx + dx * s * o.len * 0.42, wz = o.cz + dz * s * o.len * 0.42;
      for (const k of [-1, 1]) tower(wx + px * k * o.wid * 0.3, wz + pz * k * o.wid * 0.3, a, 10.5, 58, 84, 4200);
      const sgn = pz > 0 ? 1 : -1; // jižní věž (+z)
      tower(o.cx - dx * s * o.len * 0.05 + px * sgn * o.wid * 0.5, o.cz - dz * s * o.len * 0.05 + pz * sgn * o.wid * 0.5, a, 12, 66, 100, 6000);
    }
    tower(38, -3, (L.townhall ? L.townhall.obb.angle : 0), 8, 50, 75, 3800);
    if (L.column) tower(L.column.x, L.column.z, 0.3, 4.5, 4, 35, 800);
    if (L.moric) { const o = L.moric.obb, a = o.angle, dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, s = dx > 0 ? -1 : 1;
      for (const k of [-1, 1]) tower(o.cx + dx * s * o.len * 0.44 + px * k * o.wid * 0.28, o.cz + dz * s * o.len * 0.44 + pz * k * o.wid * 0.28, a, 8, 38, 52, 2000); }

    // ---------------- silnice: obrubníky + plocha, vážené třídou ----------------
    const NR = 210000, CW = [1.7, 1.6, 1.4, 1.2, 0.8, 0.35, 0.6, 0.22];
    let TR = 0; for (const r of R.roads) { if (r.tu) continue; for (let i = 0; i + 3 < r.p.length; i += 2) { const Lg = Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]); TR += Lg * CW[r.c] * densW(r.p[i], r.p[i + 1]); } }
    const kR = NR / TR;
    for (const r of R.roads) {
      if (r.tu) continue; const yb = r.br ? 7 : 0.12, hw = Math.max(1.5, r.w / 2);
      for (let i = 0; i + 3 < r.p.length; i += 2) {
        const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3], Lg = Math.hypot(bx - ax, bz - az); if (Lg < 1e-3) continue;
        const w = densW(ax, az), m = count(Lg * CW[r.c] * w * kR), nx = -(bz - az) / Lg, nz = (bx - ax) / Lg, ws = 1.2 / Math.sqrt(kR * w * CW[r.c] / (2 * hw));
        for (let j = 0; j < m; j++) { const t = rnd(); const o = rnd() < 0.55 ? (rnd() < 0.5 ? -hw : hw) + (rnd() - 0.5) * 0.4 : (rnd() * 2 - 1) * hw; push(ax + (bx - ax) * t + nx * o, yb, az + (bz - az) * t + nz * o, K.ROAD, Math.min(ws, 6)); }
      }
    }

    // ---------------- stromy: koruny ----------------
    const NT = 70000; let TT = 0; for (const t of N.trees) TT += t[3] * t[3] * densW(t[0], t[1]);
    const kT = NT / TT;
    for (const t of N.trees) { const w = densW(t[0], t[1]), m = count(t[3] * t[3] * w * kT); const cr = t[3], cy = t[2] - cr * 0.9;
      for (let j = 0; j < m; j++) { const u = rnd() * 2 - 1, ph = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u), rr = cr * (0.75 + 0.25 * rnd()); push(t[0] + Math.cos(ph) * s * rr, Math.max(0.5, cy + u * rr * 0.85), t[1] + Math.sin(ph) * s * rr, K.TREE, 1.4 / Math.sqrt(w)); } }

    // ---------------- zem: řídké body ----------------
    const NG = 70000; for (let i = 0, tries = 0; i < NG && tries < NG * 40; tries++) { const x = (rnd() * 2 - 1) * 3300, z = (rnd() * 2 - 1) * 3300; if (rnd() > densW(x, z)) continue; push(x, 0.05, z, K.GROUND, 5.5 / Math.sqrt(densW(x, z))); i++; }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P.slice(0, n * 3), 3));
    geo.setAttribute('aInfo', new THREE.BufferAttribute(I.slice(0, n * 3), 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 400, 0), 6000);

    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const v3 = (c) => `vec3(${c.map(x => x.toFixed(4)).join(',')})`;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...G, uAssemble: { value: 0 }, uCloud: { value: 1 } },
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`${head}
        uniform float uAssemble, uCloud;
        const float uSwarmGain = 0.11, uCloudGain = 0.095;
        attribute vec3 aInfo;
        varying vec3 vCol; varying float vSharp;
        const vec3 CDATA = ${v3(C.COL.data)}; const vec3 CDEEP = ${v3(C.COL.dataDeep)};
        vec2 gauss2(float a, float b){ float r = sqrt(-2.0 * log(max(a, 1e-5))); return r * vec2(cos(TAU * b), sin(TAU * b)); }

        // Galaxie / vír dat nad prázdnotou: ramena logaritmické spirály, difúzní disk s jádrem, tenká vlákna proudící dovnitř.
        vec3 swarmPos(float s, out float glow){
          float h0 = hash11(s * 7919.31 + 1.7), h1 = hash11(s * 3571.17 + 9.1), h2 = hash11(s * 1237.77 + 3.3), h3 = hash11(s * 911.13 + 5.9);
          vec2 g = gauss2(h2, h3);
          float r, th, y; vec2 jit = vec2(0.0);
          if (h0 < 0.66) {            // spirální ramena
            float arm = floor(h1 * 3.0), u = fract(h1 * 3.0);
            r = 150.0 + 2650.0 * pow(u, 0.85);
            th = arm * TAU / 3.0 + 2.25 * log(r / 150.0) + g.x * (0.09 + 0.07 * u + 70.0 / r);
            y = 520.0 + g.y * (22.0 + 70.0 * u);
            glow = (1.0 - 0.45 * u) * (0.55 + 0.45 * smoothstep(0.0, 0.2, u));
          } else if (h0 < 0.9) {      // difúzní disk + vyboulené jádro
            float u = fract(h1 * 7.0 + h2 * 3.0);
            r = 2800.0 * pow(u, 1.7);
            th = TAU * h1 + 1.3 * log(1.0 + r / 300.0);
            y = 520.0 + g.y * min(0.55 * r + 18.0, 150.0 * exp(-r / 420.0) + 45.0);
            glow = 0.35 + 0.55 * exp(-r / 380.0);
            jit = gauss2(hash11(s * 191.3 + 4.1), hash11(s * 577.9 + 8.3)) * 70.0 * exp(-r / 350.0);   // kulovité jádro (ne jehla)
          } else {                    // datová vlákna: tenké proudy tekoucí po spirále dovnitř
            float k = floor(h1 * 14.0), kh = hash11(k * 13.7 + 2.0);
            float flow = fract(h2 + uTime * (0.045 + 0.04 * kh));
            r = 2750.0 * pow(1.0 - flow, 0.8) + 80.0;
            th = k * TAU / 14.0 + 1.9 * log(r / 80.0) + g.x * 0.012 + kh;
            y = 520.0 + (120.0 + 120.0 * kh) * sin(k * 1.7 + r / 650.0) * (r / 2800.0) + g.y * 4.0;
            glow = 1.5 * sin(PI * flow) * (0.6 + 0.4 * kh);
          }
          th -= uTime * (0.06 + 0.30 * exp(-r / 650.0));   // diferenciální rotace (vnitřek rychleji)
          vec3 p = vec3(cos(th) * r + jit.x, y, sin(th) * r + jit.y);
          p.y += 110.0 * sin(th * 2.0 + 0.6) * (r / 2800.0); // zvlnění disku
          vec3 q = p * 0.0016 + vec3(0.0, uTime * 0.06, 0.0);
          p += (vec3(vnoise3(q), vnoise3(q + 11.3), vnoise3(q + 23.7)) - 0.5) * vec3(170.0, 70.0, 170.0);
          return p;
        }

        void main(){
          vec3 tgt = position; float s = aInfo.x, kind = aInfo.y, wsz = aInfo.z;
          float hs = hash11(s * 4513.7 + 0.3), hh = hash11(s * 997.13 + 7.7);
          // zpoždění: střed města první, pak postupně ven + jitter
          float dC = length(tgt.xz - vec2(120.0, -70.0));
          float delay = 0.54 * pow(clamp(dC / 3300.0, 0.0, 1.0), 0.7) + 0.2 * hs;
          float lp = clamp((uAssemble - delay) / 0.26, 0.0, 1.0);
          vec3 pos = tgt; float energy = 0.0, glow = 0.0, spark = 0.0, settled = 1.0;
          if (lp < 1.0) {
            vec3 st = swarmPos(s, glow);
            float x = clamp(lp / 0.82, 0.0, 1.0);
            float e = x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
            vec3 D = tgt - st; float Ld = max(length(D), 1e-3); vec3 dn = D / Ld;
            vec3 u = cross(dn, vec3(0.0, 1.0, 0.0)); u = length(u) < 1e-3 ? vec3(1.0, 0.0, 0.0) : normalize(u);
            vec3 w = cross(u, dn);
            float a = hs * TAU + e * PI * 1.4;
            float R = Ld * (0.08 + 0.12 * hh) * sin(PI * e);
            pos = mix(st, tgt, e) + (u * cos(a) + w * sin(a)) * R;
            float xs = clamp((lp - 0.82) / 0.18, 0.0, 1.0);
            pos += dn * 6.0 * sin(xs * TAU) * (1.0 - xs) * (1.0 - xs);   // malý překmit a usazení
            energy = sin(PI * e);
            spark = exp(-pow((lp - 0.85) * 9.0, 2.0)) * step(0.0, uAssemble - delay);
            settled = smoothstep(0.75, 1.0, lp);
          }
          // předání pevnému městu za skenovací vlnou
          float mask = revealMask(tgt.xz), front = revealFront(tgt.xz);
          float vis = uCloud * (1.0 - mask * settled);
          if (vis < 0.002 && front < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vCol = vec3(0.0); vSharp = 1.0; return; }

          // ---- barva ----
          float hN = smoothstep(0.0, 48.0, tgt.y);
          float kI = kind < 0.5 ? 0.16 : kind < 1.5 ? 0.55 : kind < 2.5 ? 0.78 : kind < 3.5 ? 0.62 : kind < 4.5 ? 1.5 : kind < 5.5 ? 0.95 : 0.42;
          vec3 cc = mix(CDEEP * 1.3, CDATA, 0.45 + 0.55 * hN);
          cc = mix(cc, vec3(0.75, 0.95, 1.0), 0.25 * hN * hN + (kind > 3.5 && kind < 5.5 ? 0.15 : 0.0));
          // LiDAR shimmer: jemný pás putující přes usazené mračno
          float band = fract(dot(tgt.xz, vec2(0.8, 0.6)) / 900.0 - uTime * 0.22);
          float shim = exp(-pow((band - 0.5) * 16.0, 2.0));
          float twk = 0.85 + 0.3 * hash11(s * 311.0 + floor(uTime * 8.0 + hs * 8.0));
          vec3 cloudCol = uCloudGain * kI * (cc * (1.0 + 0.9 * shim) * mix(1.0, twk, 0.5) + vec3(0.6, 0.9, 1.0) * shim * 0.35);
          vec3 swarmCol = (mix(CDEEP * 1.6, CDATA, clamp(glow, 0.0, 1.0)) * (0.45 + 0.5 * glow) + vec3(1.0) * pow(max(glow - 0.7, 0.0), 2.0) * 0.9) * uSwarmGain;
          vec3 col = mix(swarmCol, cloudCol, smoothstep(0.55, 1.0, lp));
          col = mix(col, vec3(dot(col, vec3(0.3333))) * vec3(0.9, 0.97, 1.0) * 1.3, 0.45 * energy) * (1.0 - 0.75 * energy);
          col += vec3(0.85, 0.96, 1.0) * spark * kI * uCloudGain * 1.6;
          col = col * vis + mix(CDATA, vec3(0.8, 0.95, 1.0), 0.4) * front * uCloud * settled * uCloudGain * 1.4 * (0.4 + kI);   // záblesk přesně na čele vlny
          col *= mix(1.0, fogTransmit(pos), 0.35);
          // vzdálené body pod velmi plochým úhlem (kamera u země) by se slily do přesvícené čáry obzoru → ztlumit
          vec3 dv = pos - uCamPos; float dl = length(dv);
          float range = mix(750.0, 9000.0, smoothstep(20.0, 600.0, uCamPos.y));   // „dosah skeneru“: od země nevidíme celé město skrz
          col *= mix(1.0, 1.0 - smoothstep(range * 0.4, range, dl), settled);
          col *= 1.0 - 0.85 * smoothstep(200.0, 1800.0, dl) * (1.0 - smoothstep(0.015, 0.09, abs(dv.y) / max(dl, 1.0))) * settled;

          // ---- velikost: útlum vzdáleností, sub-pixelové body zachovají energii ----
          vec4 mv = viewMatrix * vec4(pos, 1.0);
          col *= mix(smoothstep(120.0, 900.0, -mv.z), 1.0, settled);   // roj těsně u kamery nezahlcuje obraz
          float wsEff = mix(4.2, wsz, smoothstep(0.3, 1.0, lp));
          float hero = step(hh, 0.0035);
          float px = wsEff * projectionMatrix[1][1] * uResolution.y * 0.5 / max(-mv.z, 1.0);
          float pxE = px; px *= 1.0 + spark * 0.7;
          float size = clamp(px, 1.0, 3.2);
          float E = min(pxE, mix(1.4, 3.2, settled)); E = E < 1.0 ? pow(E, 1.4) : E * E;   // sub-pixel: mírně nad plochou energií (vzdálené město nezmizí)
          if (hero > 0.5) { size = clamp(px * 3.5, 3.0, 9.0); E *= 2.2; }
          float meanA = mix(1.0, 0.30, smoothstep(1.0, 2.6, size));
          // vodorovné plochy (zem, silnice, střechy) – průmět plochy bodu klesá s plochým úhlem pohledu
          float horiz = (kind < 1.5 || (kind > 2.5 && kind < 3.5)) ? 1.0 : 0.0;
          E *= mix(1.0, clamp(abs(dv.y) / max(dl, 1.0) * 3.0, 0.03, 1.0), horiz * settled);
          vCol = col * E / (size * size * meanA);
          vSharp = 2.6;
          gl_PointSize = size;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vCol; varying float vSharp;
        void main(){
          vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d) * 4.0;
          float a = exp(-r2 * vSharp) * (1.0 - smoothstep(0.75, 1.0, r2));
          gl_FragColor = vec4(vCol * a, 1.0);
        }`,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false; points.renderOrder = 13; points.name = 'pointcloud';
    ctx.scene.add(points);
    console.log('[pointcloud] points', n);

    return {
      points, count: n,
      update(p) {
        const cl = p.cloud ?? 0;
        points.visible = cl > 0.001;
        mat.uniforms.uAssemble.value = p.assemble ?? 1;
        mat.uniforms.uCloud.value = cl;
      },
    };
  },
};
