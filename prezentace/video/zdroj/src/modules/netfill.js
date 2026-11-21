// Krok 2 přímo na mapě: „Kde senzor není, odhadne to model.“
// Od skutečných poloh senzorů se po uliční síti rozlévá odhad provozu do všech ulic (čím rušnější ulice, tím jasnější).
// Řídí p.netfill (0..1 = jak daleko od senzorů už je síť „dopočítaná“) a p.netfillOn (0..1 viditelnost).
export default {
  name: 'netfill',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const [R, city] = await Promise.all([ctx.load('roads'), ctx.load('city')]);
    const S = city.sensors.map(s => [s.x, s.z]);
    // mřížka senzorů pro rychlé hledání nejbližšího
    const CELL = 400, grid = new Map(); const key = (i, j) => i * 4096 + j;
    S.forEach((s, i) => { const k = key(Math.floor(s[0] / CELL) + 64, Math.floor(s[1] / CELL) + 64); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); });
    const nearest = (x, z) => { const ci = Math.floor(x / CELL) + 64, cj = Math.floor(z / CELL) + 64; let best = 1e9; for (let r = 0; r <= 6; r++) { for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) { if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue; const a = grid.get(key(i, j)); if (!a) continue; for (const si of a) { const d = Math.hypot(S[si][0] - x, S[si][1] - z); if (d < best) best = d; } } if (best < r * CELL) break; } return Math.min(best, 2600); };
    const pos = [], dist = [], road = [];
    const STEP = 22;
    for (const r of R.roads) {
      if (r.c > 4 || r.tu) continue;
      const p = r.p; let px = p[0], pz = p[1], pd = nearest(px, pz);
      for (let i = 2; i < p.length; i += 2) {
        const x1 = p[i], z1 = p[i + 1], L = Math.hypot(x1 - p[i - 2], z1 - p[i - 1]), n = Math.max(1, Math.ceil(L / STEP));
        for (let k = 1; k <= n; k++) { const f = k / n, x = p[i - 2] + (x1 - p[i - 2]) * f, z = p[i - 1] + (z1 - p[i - 1]) * f, d = nearest(x, z);
          pos.push(px, 0.7, pz, x, 0.7, z); dist.push(pd, d); road.push(r.c, r.s, r.c, r.s); px = x; pz = z; pd = d; }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1));
    geo.setAttribute('aRoad', new THREE.Float32BufferAttribute(road, 2));
    const U = { ...G, uFill: { value: 0 }, uOn: { value: 0 }, uLevels: { value: 0 }, uHot: { value: new THREE.Color(...C.COL.lightHot) }, uColA: { value: new THREE.Color(...C.COL.model) }, uColB: { value: new THREE.Color(...C.COL.light) }, uColF: { value: new THREE.Color(...C.COL.data) } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `${head} attribute float aDist; attribute vec2 aRoad; varying float vD; varying float vI; varying vec3 vW; varying float vC; varying float vL; varying float vP;
        void main(){ vD = aDist; vW = position; vC = aRoad.x; vI = trafficIntensity(aRoad.x, aRoad.y, uSimHour); vL = lampLevelNow(aRoad.x, aRoad.y); vP = peakClass(aRoad.x, aRoad.y); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head} uniform float uFill; uniform float uOn; uniform float uLevels; uniform vec3 uHot; uniform vec3 uColA; uniform vec3 uColB; uniform vec3 uColF; varying float vD; varying float vI; varying vec3 vW; varying float vC; varying float vL; varying float vP;
        void main(){ float Rr = uFill * 2750.0 - 80.0; float behind = smoothstep(Rr, Rr - 70.0, vD); float q = (vD - Rr) / 55.0; float front = exp(-q * q) * step(0.001, uFill) * (1.0 - smoothstep(0.93, 1.0, uFill));
          float m = revealMask(vW.xz); if (m * max(uOn, uLevels) < 0.004) discard;
          float lvl = pow(clamp(vI, 0.0, 1.0), 0.6);                                   // odhad provozu → jas
          vec3 est = mix(uColA, uColB, lvl) * (0.10 + 1.25 * lvl) * (vC > 3.5 ? 0.55 : 1.0);
          float shimmer = 0.85 + 0.15 * sin(vD * 0.05 - uTime * 5.0);
          vec3 col = est * behind * shimmer + uColF * front * (1.2 + 1.6 * lvl);
          // STAV ROZPISU: tlumitelné ulice (hlavní a sběrné) svítí barvou a jasem své aktuální úrovně – 100 % horká bílá, 75 % jantar, 50 % hluboký jantar
          float k = clamp((vL - 0.5) * 2.0, 0.0, 1.0);
          vec3 lc = mix(uColB * vec3(1.0, 0.72, 0.5), uHot, k * k) * (0.34 + 1.9 * k * k * k);
          vec3 lev = lc * step(0.5, vP) * lampNight(uSimHour) * uLampsOn;
          gl_FragColor = vec4((col * uOn + lev * uLevels) * m * fogTransmit(vW), 1.0); }` });
    const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false; lines.renderOrder = 9; lines.name = 'netfill'; ctx.scene.add(lines);
    return { lines, update(p) { const on = ctx.util.clamp(p.netfillOn ?? 0), lv = ctx.util.clamp(p.levels ?? 0); lines.visible = on > 0.002 || lv > 0.002; U.uOn.value = on; U.uLevels.value = lv; U.uFill.value = ctx.util.clamp(p.netfill ?? 0); } };
  },
};
