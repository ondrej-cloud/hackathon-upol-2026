// GROUND – vše ploché na zemi: základní deska (tma + blueprint mřížka), silnice (asfalt, značení, záře lamp,
// vlna "každá ulice dostává rozpis"), náměstí (dlažba – vějířová), zeleň (listopad), koleje.
// 5 draw calls: base, green, plazas, roads (vč. stezek), rails.
//
// Pořadí/hloubka (kontrakt §4): base opaque ro 0 · green y.03 po −1 ro 1 · plazas y.06 po −2 ro 2 ·
// roads y.06 po −2 ro 2.01 (transparent – AA šířka) · rails y.09 po −3 ro 3.
// Ploché vrstvy NEZAPISUJÍ hloubku (depthWrite:false) a v rámci jedné geometrie se kreslí v pevném pořadí
// (malířův algoritmus: stezky → … → dálnice), takže překryvy na křižovatkách nikdy nebliká (žádný z-fighting).

import earcut from 'earcut';

export default {
  name: 'ground',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const [R, N, CITY] = await Promise.all([ctx.load('roads'), ctx.load('nature'), ctx.load('city')]);
    const group = new THREE.Group(); group.name = 'ground'; ctx.scene.add(group);
    const v3 = (a) => `vec3(${a.map((x) => (+x).toFixed(4)).join(',')})`;
    const COLS = `
      #define COL_DATA ${v3(C.COL.data)}
      #define COL_LIGHT ${v3(C.COL.light)}
      #define COL_HOT ${v3(C.COL.lightHot)}
      #define COL_DEEP (COL_LIGHT * vec3(1.0, 0.66, 0.36))
      // barva světla lamp podle úrovně (vis 1 → teplá bílá-jantar, ztlumeno → hlubší jantar)
      vec3 lampTint(float vl){ return mix(COL_DEEP, COL_LIGHT, smoothstep(0.18, 0.95, vl)); }
      #define HOLO_C vec2(${C.HOLO_CENTER[0].toFixed(1)}, ${C.HOLO_CENTER[2].toFixed(1)})
    `;
    // ---------- sdílené GLSL: dlažba, šestiúhelníky, AA čáry ----------
    const GLSL_GROUND = /* glsl */`
      ${COLS}
      // vějířová dlažba (Segmentbogenpflaster): kopule na prostřídané mřížce, v každé soustředné oblouky kamenů
      // q = world xz [m], fw = metry/pixel. Vrací vec3(tón kamene 0.6..1.4, spára 0..1, výška kamene 0..1)
      vec3 cobble(vec2 q, float fw){
        float S = 2.6; vec2 p = q / S;
        float j0 = floor(p.y * 2.0);
        vec2 cc = vec2(0.0); float jj = 0.0; float found = 0.0;
        for (int k = 0; k < 4; k++){
          float j = j0 - float(k);
          float off = mod(j, 2.0);
          float cx = (floor((p.x - off) * 0.5 + 0.5) * 2.0) + off;
          vec2 c = vec2(cx, j * 0.5);
          vec2 d = p - c;
          if (found < 0.5 && d.y >= 0.0 && length(d) < 1.13){ cc = c; jj = j; found = 1.0; }
        }
        vec2 v = p - cc; float r = length(v) / 1.13; float ang = atan(v.x, v.y); // −π/2..π/2
        float NR = 13.0;                                      // ~20 cm kameny
        float rk = r * NR; float ring = floor(rk);
        float arcLen = (ring + 0.5) / NR;                     // poloměr středu prstence
        float aw = 1.0 / NR / max(arcLen, 0.05);              // úhlová šířka kamene
        float ak = (ang + 2.0 * hash11(ring + jj * 7.3)) / aw; float ai = floor(ak);
        float eR = (0.5 - abs(fract(rk) - 0.5)) / NR * S;     // vzdálenost ke spáře [m]
        float eA = (0.5 - abs(fract(ak) - 0.5)) * aw * arcLen * S;
        float eO = (1.0 - r) * S;
        float e = min(min(eR, eA), eO);
        float mort = 1.0 - smoothstep(0.012, 0.012 + fw * 1.2, e);
        float cx = sat((fw - 0.012) / 0.04); float con = 1.0 - cx * cx * (3.0 - 2.0 * cx);         // z dálky spáry vyhladit → žádné moiré
        float id = hash12(vec2(ai + cc.x * 17.0, ring + jj * 31.0));
        float tone = 0.65 + 0.7 * id;
        float dome = smoothstep(0.0, 0.05, e);
        // hranice vějířů (oblouky) a tón celých vějířů jsou čitelné i z větší dálky
        float c2x = sat((fw - 0.05) / 0.25); float con2 = 1.0 - c2x * c2x * (3.0 - 2.0 * c2x);
        float arc = (1.0 - smoothstep(0.025, 0.025 + fw * 1.2, eO)) * con2;
        float fan = 0.88 + 0.24 * hash12(cc * 3.1 + jj);
        float c3x = sat((fw - 0.03) / 0.1); float con3 = 1.0 - c3x * c3x * (3.0 - 2.0 * c3x);
        return vec3(mix(1.0, tone, con3) * mix(1.0, fan, con2), max(mort * con, arc * 0.7), dome);
      }
      // dlažba osvětlená měkkým teplým okolím lamp; mírně lesklá (odlesk pod nízkým úhlem)
      vec3 paving(vec2 xz, float fw, vec3 V, float lampAmb){
        vec3 cb = cobble(xz, fw * 0.6);
        float n = fbm(xz * 0.08);
        vec3 alb = vec3(0.11, 0.10, 0.095) * cb.x * (0.75 + 0.5 * n);
        alb *= 1.0 - 0.75 * cb.y;                      // spáry
        vec3 lightC = COL_LIGHT * lampAmb * (0.55 + 0.45 * fbm(xz * 0.025 + 3.0));
        vec3 col = alb * (lightC * 0.42 + vec3(0.008, 0.010, 0.013) + vec3(0.30, 0.32, 0.36) * uDaylight);
        float fres = pow(1.0 - sat(V.y), 4.0);
        col += COL_LIGHT * lampAmb * fres * 0.05 * cb.z * (1.0 - cb.y);
        return col;
      }
      // vzdálenost k hraně šestiúhelníkové mřížky (s = velikost buňky)
      float hexEdge(vec2 p, float s){
        p /= s; vec2 r = vec2(1.0, 1.7320508);
        vec2 h = r * 0.5;
        vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
        vec2 g = dot(a, a) < dot(b, b) ? a : b;
        vec2 ag = abs(g);
        return (0.5 - max(dot(ag, normalize(vec2(1.0, 1.7320508))), ag.x)) * s;
      }
      // čára šířky w [m] ve vzdálenosti d [m], filtrovaná podle velikosti pixelu fw
      float aaLine(float d, float w, float fw){ return (1.0 - smoothstep(w * 0.5 - fw * 0.5, w * 0.5 + fw * 0.5, d)) * min(1.0, w / max(fw, 1e-4)); }
      // zjevení – jasná azurová hrana + krátký šestiúhelníkový záblesk
      vec3 revealFx(vec2 xz, float fw, float k){
        float fr = revealFront(xz);
        if (fr < 0.002) return vec3(0.0);
        float d = distance(xz, uRevealOrigin);
        float lwid = max(2.5, fw * 1.5); float lq = (d - (uReveal - uRevealWidth * 0.5)) / lwid; float line = exp(-lq * lq) * clamp(4.0 / lwid, 0.3, 1.0);
        float hx = aaLine(hexEdge(xz, 22.0), 0.7, fw);
        return COL_DATA * (fr * fr * (0.3 + 1.4 * hx) * 0.55 + line * 1.3) * k;
      }
    `;

    // ---------- pomůcky ----------
    const oldT = CITY.oldTown, co = Math.cos(oldT.rot), si = Math.sin(oldT.rot);
    const inOld = (x, z) => { const dx = x - oldT.cx, dz = z - oldT.cz; const u = dx * co + dz * si, w = -dx * si + dz * co; return (u / oldT.a) ** 2 + (w / oldT.b) ** 2 < 1; };
    const pip = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const xi = p[i], zi = p[i + 1], xj = p[j], zj = p[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    const plazaBB = R.plazas.map((pl) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < pl.p.length; i += 2) { a = Math.min(a, pl.p[i]); b = Math.min(b, pl.p[i + 1]); c = Math.max(c, pl.p[i]); d = Math.max(d, pl.p[i + 1]); } return [a, b, c, d]; });
    const inPlaza = (x, z) => R.plazas.some((pl, i) => { const bb = plazaBB[i]; return x > bb[0] && x < bb[2] && z > bb[1] && z < bb[3] && pip(x, z, pl.p); });

    // Ribbon builder: polyline → pruh s miter spoji; vrchol = střed + aOff·(poloviční šířka) (šířka se dopočítá ve VS,
    // aby šlo zajistit min. 1 px a zachovat pokrytí → žádné blikání tenkých čar z dálky). caps = prodloužení o půlšířku.
    function ribbonCount(pts) { return pts.length / 2 + 2; }
    function ribbon(pts, y, lateral, caps, out, perVert) {
      // vyčistit duplicitní body
      const P = []; for (let i = 0; i < pts.length; i += 2) { const x = pts[i], z = pts[i + 1]; const n = P.length; if (n && Math.hypot(x - P[n - 2], z - P[n - 1]) < 0.05) continue; P.push(x, z); }
      const n = P.length / 2; if (n < 2) return 0;
      const seg = []; for (let i = 0; i < n - 1; i++) { const dx = P[2 * i + 2] - P[2 * i], dz = P[2 * i + 3] - P[2 * i + 1], L = Math.hypot(dx, dz); seg.push([dx / L, dz / L, L]); }
      let along = 0; const base = out.v;
      const push = (x, z, ox, oz, tx, tz, cap, s, side) => {
        const v = out.v++;
        out.pos[v * 3] = x + ox * lateral; out.pos[v * 3 + 1] = y; out.pos[v * 3 + 2] = z + oz * lateral;
        out.off[v * 2] = ox * side; out.off[v * 2 + 1] = oz * side;
        out.dir[v * 3] = tx; out.dir[v * 3 + 1] = tz; out.dir[v * 3 + 2] = cap;
        out.al[v * 2] = s; out.al[v * 2 + 1] = side;
        perVert(v);
      };
      const verts = [];
      for (let i = 0; i < n; i++) {
        const a = seg[Math.max(0, i - 1)], b = seg[Math.min(n - 2, i)];
        let tx = a[0] + b[0], tz = a[1] + b[1]; let tl = Math.hypot(tx, tz); if (tl < 1e-4) { tx = b[0]; tz = b[1]; tl = 1; } tx /= tl; tz /= tl;
        // levá normála (−tz, tx); miter měřítko
        const cosH = Math.max(0.45, tx * b[0] + tz * b[1]);
        const ox = -tz / cosH, oz = tx / cosH;
        verts.push([P[2 * i], P[2 * i + 1], ox, oz, tx, tz, along]);
        if (i < n - 1) along += seg[i][2];
      }
      const rows = [];
      if (caps) rows.push([...verts[0], -1]);
      for (const vv of verts) rows.push([...vv, 0]);
      if (caps) rows.push([...verts[n - 1], 1]);
      for (const r of rows) { push(r[0], r[1], r[2], r[3], r[4], r[5], r[7], r[6], 1); push(r[0], r[1], r[2], r[3], r[4], r[5], r[7], r[6], -1); }
      for (let i = 0; i < rows.length - 1; i++) { const a = base + 2 * i; out.idx[out.k++] = a; out.idx[out.k++] = a + 2; out.idx[out.k++] = a + 1; out.idx[out.k++] = a + 1; out.idx[out.k++] = a + 2; out.idx[out.k++] = a + 3; }
      return along;
    }
    function makeOut(nv, ni) { return { v: 0, k: 0, pos: new Float32Array(nv * 3), off: new Float32Array(nv * 2), dir: new Float32Array(nv * 3), al: new Float32Array(nv * 2), idx: new Uint32Array(ni) }; }
    function outGeo(out) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(out.pos.subarray(0, out.v * 3), 3));
      g.setAttribute('aOff', new THREE.BufferAttribute(out.off.subarray(0, out.v * 2), 2));
      g.setAttribute('aDir', new THREE.BufferAttribute(out.dir.subarray(0, out.v * 3), 3));
      g.setAttribute('aAl', new THREE.BufferAttribute(out.al.subarray(0, out.v * 2), 2));
      g.setIndex(new THREE.BufferAttribute(out.idx.subarray(0, out.k), 1));
      return g;
    }

    // ======================= 1) BASE ===========================
    const baseGeo = new THREE.CircleGeometry(30000, 160).rotateX(-Math.PI / 2);
    const baseMat = new THREE.ShaderMaterial({
      uniforms: { ...G },
      vertexShader: `${head} varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `${head} ${GLSL_GROUND} varying vec3 vW;
        void main(){
          if (cutHole(vW) > 0.5) discard;                 // otevřený řez vozovkou u senzoru: ani základní deska ho nezakrývá
          vec2 xz = vW.xz; float m = revealMask(xz);
          float fw = max(length(fwidth(xz)), 1e-3);
          vec3 col = vec3(0.0);
          if (m > 0.001){
            float n1 = fbm(xz * 0.0021), n2 = fbm(xz * 0.019 + 7.0), n3 = vnoise(xz * 0.31);
            float tone = 0.45 + 0.75 * n1 + 0.35 * (n2 - 0.5) + 0.12 * (n3 - 0.5) * (1.0 - smoothstep(0.1, 0.6, fw));
            col = vec3(0.0062, 0.0068, 0.0079) * tone;
            col += vec3(0.035, 0.038, 0.042) * uDaylight * tone;
            // blueprint mřížka 100 m / 500 m, slábne se vzdáleností a mizí dřív, než by vzniklo moiré
            float dcam = distance(vW, uCamPos);
            vec2 g1 = abs(fract(xz / 100.0 + 0.5) - 0.5) * 100.0;
            vec2 g5 = abs(fract(xz / 500.0 + 0.5) - 0.5) * 500.0;
            vec2 fw2 = max(fwidth(xz), vec2(1e-3));
            float l1 = max(aaLine(g1.x, 0.45, fw2.x), aaLine(g1.y, 0.45, fw2.y)) * (1.0 - smoothstep(3.0, 12.0, fw));
            float l5 = max(aaLine(g5.x, 1.1, fw2.x), aaLine(g5.y, 1.1, fw2.y)) * (1.0 - smoothstep(14.0, 50.0, fw));
            // jemné křížky v průsečících 100 m
            vec2 cr = g1; float cross = aaLine(min(cr.x, cr.y), 0.9, fw) * step(max(cr.x, cr.y), 6.0) * (1.0 - smoothstep(2.0, 8.0, fw));
            float fade = exp(-dcam / 5200.0) * (1.0 - smoothstep(4500.0, 9000.0, length(xz)));
            col += COL_DATA * (l1 * 0.016 + l5 * 0.045 + cross * 0.035) * fade * (1.0 - 0.6 * uDaylight);
            col = applyFog(col, vW) * m;
          }
          col += revealFx(xz, fw, 1.0) * fogTransmit(vW);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const base = new THREE.Mesh(baseGeo, baseMat); base.renderOrder = 0; base.frustumCulled = false; group.add(base);

    // ======================= 2) GREEN ===========================
    {
      const gs = N.green.filter((g) => g.p && g.p.length >= 6).slice().sort((a, b) => (b.a || 0) - (a.a || 0));
      const posA = [], kindA = [], idxA = []; let vb = 0;
      const FOREST = { forest: 1, wood: 1, scrub: 0.7, orchard: 0.4, allotments: 0.3 };
      gs.forEach((g, gi) => {
        const flat = g.p.slice(); const holes = [];
        for (const h of g.holes || []) { if (h.length < 6) continue; holes.push(flat.length / 2); for (const v of h) flat.push(v); }
        const tri = earcut(flat, holes, 2);
        const k = FOREST[g.k] || 0, sd = (gi * 0.6180339) % 1;
        for (let i = 0; i < flat.length; i += 2) { posA.push(flat[i], 0.03, flat[i + 1]); kindA.push(k, sd); }
        for (const t of tri) idxA.push(vb + t);
        vb += flat.length / 2;
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
      geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kindA, 2));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idxA), 1));
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...G }, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
        vertexShader: `${head} attribute vec2 aKind; varying vec3 vW; varying vec2 vK; void main(){ vW = position; vK = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `${head} ${GLSL_GROUND} varying vec3 vW; varying vec2 vK;
          void main(){
            vec2 xz = vW.xz; float m = revealMask(xz) * (1.0 - cutHole(vW)); if (m < 0.002) discard;
            float fw = max(length(fwidth(xz)), 1e-3); float fine = 1.0 - smoothstep(0.15, 0.8, fw);
            float n1 = fbm(xz * 0.012 + vK.y * 40.0), n2 = vnoise(xz * 0.21), n3 = vnoise(xz * 1.7);
            // listopad: tlumená olivová / hnědá; les tmavší a zrnitější, park světlejší s vyšlapanými skvrnami
            vec3 park = mix(vec3(0.0072, 0.0098, 0.0058), vec3(0.0105, 0.0094, 0.0062), n1);
            vec3 forest = mix(vec3(0.0042, 0.0060, 0.0040), vec3(0.0078, 0.0064, 0.0044), n1);
            vec3 col = mix(park, forest, vK.x);
            col *= 0.7 + 0.55 * n2 + 0.25 * (n3 - 0.5) * fine;
            col += mix(vec3(0.028, 0.036, 0.020), vec3(0.020, 0.026, 0.016), vK.x) * uDaylight * (0.6 + 0.6 * n2);
            col += vec3(0.030, 0.034, 0.020) * (0.7 + 0.55 * n2) * carLight(vW, vec3(0.0, 1.0, 0.0));   // světlomety scénovaného auta
            col = applyFog(col, vW) * m;
            col += revealFx(xz, fw, 0.6) * fogTransmit(vW);
            gl_FragColor = vec4(col, 1.0);
          }`,
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 1; mesh.frustumCulled = false; group.add(mesh);
    }

    // ======================= 3) PLAZAS ===========================
    {
      const posA = [], idxA = []; let vb = 0;
      for (const pl of R.plazas) {
        if (!pl.p || pl.p.length < 6) continue;
        const flat = pl.p.slice(); const holes = [];
        for (const h of pl.holes || []) { if (h.length < 6) continue; holes.push(flat.length / 2); for (const v of h) flat.push(v); }
        const tri = earcut(flat, holes, 2);
        for (let i = 0; i < flat.length; i += 2) posA.push(flat[i], 0.06, flat[i + 1]);
        for (const t of tri) idxA.push(vb + t);
        vb += flat.length / 2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idxA), 1));
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...G }, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: `${head} varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `${head} ${GLSL_GROUND} varying vec3 vW;
          void main(){
            vec2 xz = vW.xz; float m = revealMask(xz) * (1.0 - cutHole(vW)); if (m < 0.002) discard;
            float fw = max(length(fwidth(xz)), 1e-3);
            vec3 V = normalize(uCamPos - vW);
            float amb = lampBrightness(4.0, 0.5);
            vec3 col = paving(xz, fw, V, amb);
            col += vec3(0.05) * carLight(vW, vec3(0.0, 1.0, 0.0));   // světlomety scénovaného auta
            col = applyFog(col, vW) * m;
            col += revealFx(xz, fw, 1.0) * fogTransmit(vW);
            gl_FragColor = vec4(col, 1.0);
          }`,
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 2; mesh.frustumCulled = false; group.add(mesh);
    }

    // ======================= 3b) CHODNÍKY (obrubník, dlažba, travnatý pás) ===========================
    // Široký pás pod každou ulicí třídy ≤ 4 (vozovka + obrubník 0,18 m + chodník 2,2 m + zelený pás 1,2 m).
    // Kreslí se PŘED vozovkami (renderOrder 2.005) → vozovky ho na křižovatkách vždy překryjí. Z výšky mizí.
    let walkTris = 0;
    {
      const roads = R.roads.filter((r) => !r.tu && !r.br && r.c <= 4 && (r.w || 5) >= 4 && r.p && r.p.length >= 4).filter((r) => {
        const mid = Math.floor(r.p.length / 4) * 2; return !(r.c === 4 && (inOld(r.p[mid], r.p[mid + 1]) || inPlaza(r.p[mid], r.p[mid + 1])));
      });
      let nv = 0, ni = 0; for (const r of roads) { const c = ribbonCount(r.p); nv += c * 2; ni += (c - 1) * 6; }
      const out = makeOut(nv, ni); const road = new Float32Array(nv * 4); let cur = null;
      const per = (v) => { road[v * 4] = cur.c; road[v * 4 + 1] = cur.s; road[v * 4 + 2] = cur.w; road[v * 4 + 3] = 0; };
      for (const r of roads) {
        // jednosměrné hlavní pásy (dvoupruhová třída) → na levé straně (ve směru jízdy) je středový travnatý pás, ne chodník
        const med = r.c <= 3 ? (r.ow === 1 ? 10 : r.ow === -1 ? 20 : 0) : 0;
        cur = { c: r.c + med, s: r.s, w: Math.max(r.w || 5, 3) };
        const v0 = out.v; const L = ribbon(r.p, 0.06, 0, true, out, per);
        for (let v = v0; v < out.v; v++) road[v * 4 + 3] = L;
      }
      walkTris = out.k / 3;
      const geo = outGeo(out); geo.setAttribute('aRoad', new THREE.BufferAttribute(road.subarray(0, out.v * 4), 4));
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...G }, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        vertexShader: `${head}
          attribute vec2 aOff; attribute vec3 aDir; attribute vec2 aAl; attribute vec4 aRoad;
          varying vec3 vW; varying vec4 vRoad; varying vec2 vA; varying float vLamp; varying float vMed;
          void main(){
            float hwS = aRoad.z * 0.5 + 3.6;
            float cls = mod(aRoad.x, 10.0); vMed = floor(aRoad.x / 10.0 + 0.01);
            vec3 p = position; p.xz += aOff * hwS + aDir.xy * aDir.z * hwS;
            vW = p; vRoad = vec4(cls, aRoad.yzw); vA = vec2(aAl.x + aDir.z * hwS, aAl.y * hwS);
            vLamp = lampBrightness(cls, aRoad.y);
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `${head} ${GLSL_GROUND}
          varying vec3 vW; varying vec4 vRoad; varying vec2 vA; varying float vLamp; varying float vMed;
          void main(){
            vec2 xz = vW.xz; float m = revealMask(xz) * (1.0 - cutHole(vW)); if (m < 0.002) discard;
            float fw = max(length(fwidth(xz)), 1e-3);
            float vis = 1.0 - smoothstep(0.5, 1.4, fw);           // jen zblízka; z letadla se ulice nemění
            if (vis < 0.004) discard;
            float cls = vRoad.x, seed = vRoad.y, hw = vRoad.z * 0.5, L = vRoad.w;
            float along = vA.x, acr = vA.y;
            float ce = along < 0.0 ? -along : (along > L ? along - L : 0.0);
            float rr = max(length(vec2(ce, acr)), abs(acr));
            float d = rr - hw;                                    // vzdálenost od okraje vozovky [m]
            if (d < -0.05) discard;
            float alpha = (1.0 - smoothstep(3.0, 3.6, d)) * vis;
            float fine = 1.0 - smoothstep(0.02, 0.12, fw);
            bool medSide = (vMed > 0.5 && vMed < 1.5 && acr > 0.0) || (vMed > 1.5 && acr < 0.0);   // středový pás
            float alb; vec3 tint = vec3(1.0);
            if (d < 0.18){
              // obrubník: světlejší žula, spáry po 1 m, světlá hrana (svislá plocha)
              alb = 0.10 * (0.85 + 0.3 * hash11(floor(along) + seed * 50.0));
              alb *=1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.03 + fw, abs(0.5 - fract(along)) - 0.48)) * fine;
              alb = mix(alb, 0.14, (1.0 - smoothstep(0.03, 0.05 + fw, d)) * fine);
            } else if (d < 2.4 && !medSide){
              // betonová dlažba 0,4 × 0,4 m, spáry, jemné tónování kamenů
              vec2 g = vec2(along, d - 0.18) / 0.4; vec2 gi = floor(g), gf = abs(fract(g) - 0.5);
              float joint = 1.0 - smoothstep(0.46, 0.5, max(gf.x, gf.y));
              alb = 0.052 * (0.8 + 0.4 * hash12(gi + seed * 13.0)) * (0.8 + 0.4 * fbm(xz * 0.3));
              alb *= mix(1.0, 0.55, (1.0 - joint) * fine);
              alb = mix(0.052 * (0.85 + 0.3 * fbm(xz * 0.3)), alb, fine);
            } else {
              // travnatý pás (listopad – tmavý, olivově hnědý)
              float n = fbm(xz * 0.4), n2 = vnoise(xz * 3.0);
              alb = 0.030 * (0.6 + 0.6 * n + 0.3 * (n2 - 0.5) * fine);
              tint = vec3(0.85, 1.0, 0.62);
            }
            float ph = along / 32.0 + seed * 13.0;
            float pool = 0.5 + 0.5 * cos(TAU * ph); pool *= pool * (3.0 - 2.0 * pool);
            float glowK = mix(0.04, 0.12, pool) * (1.0 - 0.45 * smoothstep(0.5, 3.6, d));
            vec3 col = tint * (vec3(0.0035, 0.0040, 0.0052) * (alb / 0.05) + lampTint(vLamp) * vLamp * glowK * (alb / 0.05) * 1.5);
            col += tint * vec3(alb) * uDaylight * 0.6;
            col += tint * vec3(alb) * carLight(vW, vec3(0.0, 1.0, 0.0));   // světlomety scénovaného auta
            col = applyFog(col, vW);
            vec3 emis = revealFx(xz, fw, 0.8) * fogTransmit(vW);
            gl_FragColor = vec4(col * alpha * m + emis * alpha * m, alpha * m);
          }`,
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 2.005; mesh.frustumCulled = false; group.add(mesh);
    }

    // ======================= 4) ROADS ===========================
    let roadTris = 0;
    {
      const roads = R.roads.filter((r) => !r.tu && r.p && r.p.length >= 4).slice().sort((a, b) => (b.c - a.c) || (a.w - b.w));
      let nv = 0, ni = 0; for (const r of roads) { const c = ribbonCount(r.p); nv += c * 2; ni += (c - 1) * 6; }
      const out = makeOut(nv, ni);
      const road = new Float32Array(nv * 4), extra = new Float32Array(nv * 2);
      let cur = null;
      const per = (v) => { road[v * 4] = cur.c; road[v * 4 + 1] = cur.s; road[v * 4 + 2] = cur.w; road[v * 4 + 3] = cur.L; extra[v * 2] = cur.paved; extra[v * 2 + 1] = cur.ow; };
      for (const r of roads) {
        const mid = Math.floor(r.p.length / 4) * 2;
        const mx = r.p[mid], mz = r.p[mid + 1];
        const paved = r.c === 6 || (r.c >= 4 && r.c <= 5 && (inOld(mx, mz) || inPlaza(mx, mz))) ? 1 : 0;
        const w = r.c === 7 ? Math.min(r.w || 2, 2.2) : Math.max(r.w || 5, 3);
        cur = { c: r.c, s: r.s, w, L: r.l || 0, paved, ow: r.ow ? 1 : 0 };
        const v0 = out.v;
        const L = ribbon(r.p, 0.06, 0, true, out, per);
        for (let v = v0; v < out.v; v++) road[v * 4 + 3] = L; // přesná délka po vyčištění
      }
      roadTris = out.k / 3;
      const geo = outGeo(out);
      geo.setAttribute('aRoad', new THREE.BufferAttribute(road.subarray(0, out.v * 4), 4));
      geo.setAttribute('aExtra', new THREE.BufferAttribute(extra.subarray(0, out.v * 2), 2));
      const uHolo = { value: 0 }; const uWL = { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uWetK = { value: 0 };
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...G, uHolo, uWL, uWetK },
        side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        // premultiplied alfa: asfalt kryje podle pokrytí, emise se přičítá
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        vertexShader: `${head}
          attribute vec2 aOff; attribute vec3 aDir; attribute vec2 aAl; attribute vec4 aRoad; attribute vec2 aExtra;
          uniform float uHolo;
          varying vec3 vW; varying vec4 vRoad; varying vec3 vA; varying float vLamp; varying vec2 vEx;
          void main(){
            float hw = aRoad.z * 0.5;
            float dist = distance(position, uCamPos);
            float px = dist * 2.0 / (projectionMatrix[1][1] * uResolution.y);
            float hwE = max(hw, px * 0.85);               // min. ~1.7 px šířka, pokrytí se kompenzuje alfou
            // během pulsu rozpisu se hlavní/sběrné ulice rozšíří na ≥ 4 px (vzhled asfaltu se nemění díky pokrytí)
            if (aRoad.x < 3.5 && uHolo > 0.0005 && uHolo < 0.9995) hwE = max(hwE, px * 1.6);
            vec3 p = position; p.xz += aOff * hwE + aDir.xy * aDir.z * hwE;
            vW = p; vRoad = aRoad;
            vA = vec3(aAl.x + aDir.z * hwE, aAl.y * hwE, hw / hwE); // podél [m], napříč [m], pokrytí
            vLamp = lampBrightness(aRoad.x, aRoad.y);
            vEx = aExtra;
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `${head} ${GLSL_GROUND}
          uniform float uHolo; uniform vec4 uWL[16]; uniform float uWetK;
          varying vec3 vW; varying vec4 vRoad; varying vec3 vA; varying float vLamp; varying vec2 vEx;
          void main(){
            vec2 xz = vW.xz; float m = revealMask(xz) * (1.0 - cutHole(vW)); if (m < 0.002) discard;
            float cls = vRoad.x, seed = vRoad.y, hw = vRoad.z * 0.5, L = vRoad.w;
            float along = vA.x, acr = vA.y, cov = vA.z;
            float hwE = hw / max(cov, 1e-3);
            float fw = max(length(fwidth(xz)), 1e-3);
            // kulaté konce
            float ce = along < 0.0 ? -along : (along > L ? along - L : 0.0);
            float rr = length(vec2(ce, acr));
            float edge = 1.0 - smoothstep(hwE - fw * 0.7, hwE + fw * 0.3, max(rr, abs(acr)));
            float alpha = edge * cov;
            if (edge < 0.004) discard;
            float u = acr / max(hw, 0.01);                // −1..1 napříč skutečnou šířkou
            float au = abs(u);
            float fine = 1.0 - smoothstep(0.08, 0.5, fw);
            // světlo lamp: měkké louže každých ~32 m (lampy střídavě po stranách)
            float ph = along / 32.0 + seed * 13.0;
            float pool = mix(0.5, 0.5 + 0.5 * cos(TAU * ph), 1.0 - smoothstep(0.8, 2.5, fw)); pool *= pool * (3.0 - 2.0 * pool);
            float side = 0.85 + 0.15 * cos(TAU * ph * 0.5) * u;
            float glowK = mix(0.035, 0.09, pool) * side * (cls < 3.5 ? 1.0 : 0.8);
            vec3 col;
            if (cls > 6.5){
              // stezky: jen jemná, tenká linka
              float n = vnoise(xz * 0.7);
              col = vec3(0.0045, 0.0048, 0.0055) * (0.8 + 0.4 * n) + COL_LIGHT * vLamp * 0.018 * (0.6 + 0.4 * pool);
              col += vec3(0.03) * uDaylight;
              alpha *= 0.55;
            } else if (vEx.x > 0.5){
              // dlážděná ulice (pěší zóna / historické jádro) – navazuje na náměstí
              // stejná funkce jako náměstí → bezešvé napojení; navíc jemné louže lamp dané ulice
              vec3 V = normalize(uCamPos - vW);
              col = paving(xz, fw, V, lampBrightness(4.0, 0.5));
              col += COL_LIGHT * vLamp * glowK * 0.35 * (1.0 - 0.5 * smoothstep(0.7, 1.0, au));
            } else {
              // asfalt: zrno, prosvětlené vyjeté stopy, tmavší okraj u obrubníku, světlá obruba
              float g1 = vnoise(xz * 2.3), g2 = vnoise(xz * 9.0 + 3.1), big = fbm(xz * 0.05 + seed * 50.0);
              float alb = 0.050 * (0.75 + 0.35 * big + (0.25 * (g1 - 0.5) + 0.2 * (g2 - 0.5)) * fine);
              float lanes = cls < 1.5 ? 2.0 : 1.0;          // jízdní pruhy na směr
              float lw = hw / lanes;                          // šířka pruhu [m]
              float lp = fract(abs(acr) / lw);                // poloha v pruhu
              float tq = (abs(lp - 0.5) - 0.24) / 0.07;
              float tr = exp(-tq * tq) * (hw > 2.5 ? 1.0 : 0.0);
              alb *= 1.0 + 0.18 * tr * fine;
              // záplaty asfaltu (obdélníky po pruzích), vlasové praskliny
              float near = 1.0 - smoothstep(0.03, 0.2, fw);
              vec2 pc = vec2(floor((along + seed * 31.0) / 7.0), floor(acr / max(lw * 0.5, 0.5)));
              float ph2 = hash12(pc + seed * 17.0);
              alb *= 1.0 + (ph2 > 0.82 ? (ph2 > 0.93 ? -0.22 : 0.16) : 0.0) * near;
              float crk = 1.0 - smoothstep(0.0, 0.012 + fw, abs(vnoise(xz * 0.9 + seed * 7.0) - 0.5) * 0.9 + 0.35 * vnoise(xz * 0.13));
              alb *= 1.0 - 0.35 * crk * near;
              alb *= 1.0 - 0.3 * smoothstep(0.82, 0.985, au);
              float kerb = smoothstep(0.955, 0.985, au) * (hw > 3.0 ? 1.0 : 0.0);
              alb = mix(alb, 0.075, kerb * fine);
              // poklopy uprostřed pruhu a vpusti u obrubníku (deterministické rozestupy)
              float detail = 0.0;
              if (hw > 2.8 && near > 0.01){
                float ka = floor((along + seed * 53.0) / 37.0);
                float mh = hash11(ka + seed * 91.0);
                vec2 mc = vec2((ka + 0.3 + 0.4 * mh) * 37.0 - seed * 53.0, (mh > 0.5 ? 1.0 : -1.0) * lw * 0.5);
                float rM = length(vec2(along, acr) - mc);
                float ringM = 1.0 - smoothstep(0.30, 0.30 + fw, rM);
                float rimM = ringM * smoothstep(0.24, 0.26 + fw, rM);
                float grM = ringM * (0.5 + 0.5 * step(0.5, fract((along - mc.x) * 7.0)));
                alb = mix(alb, 0.035 + 0.05 * grM, ringM * near * step(0.35, mh));
                detail += rimM * near * step(0.35, mh);
                float kg = floor((along + seed * 11.0) / 23.0);
                float gs = mod(kg, 2.0) < 0.5 ? 1.0 : -1.0;
                vec2 gq = vec2(along - ((kg + 0.5) * 23.0 - seed * 11.0), acr - gs * (hw - 0.32));
                float grate = (1.0 - smoothstep(0.28, 0.28 + fw, abs(gq.x))) * (1.0 - smoothstep(0.18, 0.18 + fw, abs(gq.y)));
                float bars = 0.5 + 0.5 * cos(gq.x * 50.0) * (1.0 - smoothstep(0.01, 0.03, fw));
                alb = mix(alb, 0.012 + 0.04 * bars, grate * near);
                detail += grate * bars * near;
              }
              // značení: přerušovaná osa + plné okraje (jen třídy ≤ 3), pomocí fwidth vyhlazené
              float paint = 0.0;
              if (cls < 3.5 && hw > 2.8){
                float fwa = max(fwidth(along), 1e-3), fwc = max(fwidth(acr), 1e-3);
                float dash = smoothstep(-fwa, fwa, 3.0 - mod(along + seed * 9.0, 9.0)) * smoothstep(-fwa, fwa, mod(along + seed * 9.0, 9.0));
                float cl = aaLine(abs(acr), 0.13, fwc);
                float centre = cl * (cls < 0.5 || vEx.y > 0.5 ? 0.0 : (cls < 1.5 ? 1.0 : dash));
                if (cls < 1.5 && vEx.y < 0.5) centre = max(aaLine(abs(abs(acr) - 0.12), 0.12, fwc), 0.0); // dvojitá plná u hlavních
                if (cls < 1.5) centre = max(centre, aaLine(abs(abs(acr) - lw), 0.12, fwc) * dash);
                float edgeL = aaLine(abs(abs(acr) - (hw - 0.45)), 0.16, fwc);
                // konce úseků (~křižovatky): přechod pro chodce + stop čára na příjezdu (levná heuristika)
                float endD = min(along, L - along);
                float hasX = step(0.45, fract(seed * 7.13)) * step(30.0, L);
                float zone = hasX * (1.0 - smoothstep(5.2, 5.2 + fwa, endD)) * smoothstep(1.6, 1.6 + fwa, endD) * step(abs(acr), hw - 0.35);
                float zeb = aaLine(abs(fract(acr / 1.0) - 0.5), 0.5, fwc);
                float inc = along < L * 0.5 ? step(0.0, acr) : step(acr, 0.0);
                float stopL = hasX * aaLine(abs(endD - 6.3), 0.45, fwa) * step(abs(acr), hw - 0.35) * (vEx.y > 0.5 ? 1.0 : inc);
                centre *= 1.0 - hasX * (1.0 - smoothstep(6.5, 8.0, endD));
                // šipky v pruzích občas před koncem úseku
                float arrow = 0.0;
                if (fract(seed * 3.71) > 0.55 && L > 60.0){
                  float aD = endD - 14.0; float lc = (floor(abs(acr) / lw) + 0.5) * lw; float x = abs(acr) - lc;
                  float sgn = along < L * 0.5 ? -1.0 : 1.0; float y = aD * -1.0; // y>0 = směrem ke konci
                  float shaft = aaLine(abs(x), 0.15, fwc) * step(-2.6, y) * step(y, 0.8);
                  float headA = step(0.8, y) * step(y, 2.4) * step(abs(x), (2.4 - y) * 0.32);
                  arrow = max(shaft, headA) * (hw > 3.2 ? 1.0 : 0.0) * (along < L * 0.5 ? step(0.0, acr) : step(acr, 0.0)) * (vEx.y > 0.5 ? 1.0 : 1.0);
                  arrow *= sgn * sgn;
                }
                paint = max(max(centre, edgeL), max(max(zeb * zone, stopL), arrow)) * (0.75 + 0.25 * g1);
                paint *= 1.0 - smoothstep(0.5, 2.5, fwc); // z velké dálky splyne
              }
              alb = mix(alb, 0.30, paint);
              // z výšky: hlavní/sběrné ulice jako zářící stuhy, ztlumení výrazněji čitelné (nižší jas + hlubší jantar)
              float aer = smoothstep(0.8, 5.0, fw);
              float vl = vLamp;
              if (cls < 3.5) vl *= mix(1.0, (0.35 + 0.65 * vLamp) * (1.0 + 0.55 * smoothstep(0.75, 1.0, vLamp)), aer);
              vec3 lightC = lampTint(vLamp) * vl * glowK;
              col = vec3(0.0035, 0.0040, 0.0052) * (alb / 0.05) + lightC * (0.6 + 0.4 * alb / 0.05) * 1.6;
              col += vec3(alb) * uDaylight * 0.6;
              // mokrý asfalt v noci: protáhlé teplé odlesky skutečných lamp v okolí kamery (sledují lampBrightness)
              if (uWetK > 0.001){
                float dc = distance(vW, uCamPos);
                float wf = uWetK * (1.0 - smoothstep(60.0, 220.0, dc));
                if (wf > 0.001){
                  vec3 V = normalize(uCamPos - vW);
                  float fres = 0.04 + 0.96 * pow(1.0 - sat(V.y), 5.0);
                  float wet = 0.55 + 0.45 * smoothstep(0.35, 0.7, fbm(xz * 0.11 + seed * 9.0));   // kaluže vs. sušší místa
                  wet *= 1.0 - 0.6 * paint - 0.5 * detail;
                  vec2 cx = uCamPos.xz; float ch = max(uCamPos.y - 0.06, 0.2);
                  vec2 a = xz - cx; vec3 refl = vec3(0.0);
                  for (int i = 0; i < 16; i++){
                    vec4 Lp = uWL[i];
                    if (Lp.w < 0.002) continue;
                    vec2 b = (Lp.xy - cx) * (ch / (ch + Lp.z));     // bod zrcadlového odrazu na vozovce
                    float r = max(length(b), 0.5); vec2 dr = b / r;
                    vec2 dd = a - b; float rad = dot(dd, dr), lat = dot(dd, vec2(-dr.y, dr.x));
                    float wl = 0.10 + 0.011 * r, wr = 0.9 + 0.22 * r;
                    float wq = exp(-lat * lat / (wl * wl)) * exp(-rad * rad / (wr * wr));
                    float core = exp(-lat * lat / (0.16 * wl * wl)) * exp(-rad * rad / (0.1 * wr * wr));
                    refl += mix(COL_DEEP, COL_HOT, Lp.w) * Lp.w * (wq * 0.5 + core * 0.9);
                  }
                  col += refl * fres * wet * wf * 1.5;
                  col *= 1.0 - 0.15 * wf * wet;        // mokrý povrch tmavší
                }
              }
              col += vec3(alb) * carLight(vW, vec3(0.0, 1.0, 0.0));   // světlomety scénovaného auta
            }
            col = applyFog(col, vW);
            // emise (přičítá se nezávisle na pokrytí – premultiplied blending): puls rozpisu + čelo skenovací vlny
            vec3 emis = vec3(0.0);
            // --- „každá ulice dostává svůj rozpis“: puls azurová → jantar po hlavních a sběrných ulicích ---
            if (cls < 3.5 && uHolo > 0.0005 && uHolo < 0.9995){
              float R = mix(-250.0, 3900.0, uHolo);
              float d = distance(xz, HOLO_C) - R;
              float hq = d / 110.0; float head = exp(-hq * hq);
              float tail = d < 0.0 ? exp(d / 220.0) * (1.0 - exp(d / 60.0)) : 0.0;
              float streak = 0.7 + 0.3 * sin(along * 0.12 - uHolo * 300.0 + seed * 20.0);
              float xr = acr / hwE; float prof = exp(-xr * xr * 2.2);   // profil napříč (i u rozšířených tenkých pruhů)
              float vis = min(1.0, 2.0 * hw / max(hwE, 1e-3) + 0.35);    // vzdálené tenké ulice zářit jen úměrně
              vec3 e = COL_DATA * head * 1.15 + COL_LIGHT * tail * 0.95 * streak;
              emis += e * prof * vis * fogTransmit(vW);
            }
            emis += revealFx(xz, fw, 1.4) * fogTransmit(vW) * cov;
            gl_FragColor = vec4(col * alpha * m + emis * edge * m, alpha * m);
          }`,
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 2.01; mesh.frustumCulled = false; group.add(mesh);
      group.userData.roadMat = mat; group.userData.uHolo = uHolo; group.userData.uWL = uWL; group.userData.uWetK = uWetK;
    }

    // ======================= 5) RAILS ===========================
    let railTris = 0;
    {
      const rails = R.rails.filter((r) => !r.tu && r.p && r.p.length >= 4);
      let nv = 0, ni = 0; for (const r of rails) { const c = ribbonCount(r.p); nv += c * 2 * 2; ni += (c - 1) * 6 * 2; }
      const out = makeOut(nv, ni); const kind = new Float32Array(nv);
      let kk = 0; const per = (v) => { kind[v] = kk; };
      for (const r of rails) { kk = r.k === 'tram' ? 1 : 0; for (const s of [-0.7175, 0.7175]) ribbon(r.p, 0.09, s, false, out, per); }
      railTris = out.k / 3;
      const geo = outGeo(out); geo.setAttribute('aKind', new THREE.BufferAttribute(kind.subarray(0, out.v), 1));
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...G }, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
        vertexShader: `${head}
          attribute vec2 aOff; attribute vec3 aDir; attribute vec2 aAl; attribute float aKind;
          varying vec3 vW; varying vec3 vA; varying float vK; varying vec2 vT;
          void main(){
            float hw = 0.04;
            float dist = distance(position, uCamPos);
            float px = dist * 2.0 / (projectionMatrix[1][1] * uResolution.y);
            float hwE = max(hw, px * 0.7);
            vec3 p = position; p.xz += aOff * hwE;
            vW = p; vA = vec3(aAl.x, aAl.y * hwE, hw / hwE); vK = aKind; vT = aDir.xy;
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `${head} ${GLSL_GROUND}
          varying vec3 vW; varying vec3 vA; varying float vK; varying vec2 vT;
          void main(){
            vec2 xz = vW.xz; float m = revealMask(xz) * (1.0 - cutHole(vW)); if (m < 0.002) discard;
            float alpha = vA.z * (1.0 - smoothstep(0.6, 1.0, abs(vA.y) / (0.04 / max(vA.z, 1e-3))));
            vec3 V = normalize(uCamPos - vW);
            // ocel: tmavá, s chladným odleskem podél kolejnice (odraz oblohy/okolních světel pod nízkým úhlem)
            float fres = pow(1.0 - sat(V.y), 3.0);
            float side = abs(dot(normalize(vec2(-vT.y, vT.x)), normalize(V.xz + 1e-4)));
            float glint = fres * (0.4 + 0.6 * side) * (0.6 + 0.4 * vnoise(xz * 0.05 + vec2(vA.x * 0.02)));
            vec3 col = vec3(0.018, 0.019, 0.021) + vec3(0.03) * uDaylight;
            col += mix(vec3(0.012, 0.010, 0.008), COL_DATA * 0.05, vK) * glint * (0.4 + 0.6 * lampBrightness(4.0, 0.5));
            col += COL_LIGHT * lampBrightness(3.0, 0.5) * 0.04 * vK;
            col = applyFog(col, vW) * m + revealFx(xz, 1.0, 0.6) * fogTransmit(vW);
            gl_FragColor = vec4(col, alpha * m * (0.4 + 0.3 * vK));
          }`,
      });
      const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 3; mesh.frustumCulled = false; group.add(mesh);
    }

    const uHolo = group.userData.uHolo, uWL = group.userData.uWL, uWetK = group.userData.uWetK;
    group.userData.stats = { roadTris, railTris, walkTris };
    // lampy do mřížky 100 m → v update() rychle najít 16 nejbližších (odlesky na mokrém asfaltu)
    const LAMPS = await ctx.load('lamps');
    const CELL = 100, grid = new Map();
    LAMPS.forEach((l, i) => { const k = Math.floor(l[0] / CELL) + ',' + Math.floor(l[1] / CELL); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); });
    const M = ctx.model;
    return {
      group,
      update(p) {
        uHolo.value = Math.min(1, Math.max(0, p.holoProject || 0));
        group.visible = !(p.reveal < 0);
        // mokrá noc: jen když je kamera nízko nad ulicí
        const cam = p.cam && p.cam.pos ? p.cam.pos : null;
        const wk = cam ? 1 - Math.min(1, Math.max(0, (cam[1] - 25) / 35)) : 0;
        uWetK.value = wk * (1 - (p.daylight == null ? 0 : Math.min(1, p.daylight * 2)));
        for (const v of uWL.value) v.set(0, 0, 0, 0);
        if (uWetK.value > 0.001) {
          const cx = Math.floor(cam[0] / CELL), cz = Math.floor(cam[2] / CELL), cand = [];
          for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const L = grid.get((cx + a) + ',' + (cz + b)); if (L) for (const i of L) cand.push(i); }
          const d2 = (i) => (LAMPS[i][0] - cam[0]) ** 2 + (LAMPS[i][1] - cam[2]) ** 2;
          cand.sort((i, j) => d2(i) - d2(j) || i - j);
          const hw = p.simHour, night = M.lampNight(hw), on = p.lampsOn == null ? 1 : p.lampsOn;
          for (let n = 0; n < Math.min(16, cand.length); n++) {
            const l = LAMPS[cand[n]];
            const H = l[7] ? 4.4 : l[2], off = l[7] ? 0 : 2.0 * l[2] / 10;
            const br = on * night * M.lampVis(M.lampLevel(l[5], l[6], hw, p.dim || 0));
            // zjevení: lampa ještě nesvítí, dokud ji nezasáhne skenovací vlna
            const o = p.revealOrigin || [0, 0], rv = p.reveal == null ? 1e6 : p.reveal;
            const rd = Math.hypot(l[0] - o[0], l[1] - o[1]);
            const lit = Math.min(1, Math.max(0, (rv - rd) / 20));
            uWL.value[n].set(l[0] + l[3] * off, l[1] + l[4] * off, H, br * lit);
          }
        }
      },
    };
  },
};
