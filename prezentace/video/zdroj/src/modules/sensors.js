// SENZORY: 126 skutečných míst dopravních senzorů města (city.sensors).
//  HERO = skutečný senzor „448.Tř.Míru“ (C.MIRU.sensor): sloupek s radarem, solárním panelem a skříňkou, vějíř detekce
//         přes obě vozovky, „tick“ ze snímače do počitadla (odometr bez jednotky, čistá funkce uTrafficClock).
//  p.sensors 0→1  hero hned, pak kaskáda od třídy Míru ven: sloupek se snímačem, detekční čára přes silnici, kruhy "pingu" na zemi,
//                 plovoucí ikona (kosočtverec) nad místem a tenký světelný paprsek; po paprsku letí pulzy = projetá auta
//                 (frekvence podle trafficIntensity(cls, seed, uSimHour)).
//  p.beams   0→1  datové proudy: oblouk (kvadratický Bézier) od každého senzoru do jádra modelu C.CORE + letící pakety.
// 5 draw calls, vše instancované; update() jen nastavuje uniformy.
export default {
  name: 'sensors',
  async create(ctx) {
    const { THREE, G, glsl, C, util } = ctx;
    const city = await ctx.load('city');
    // u řezu se skutečným senzorem (sensor-site.js, roh 17. listopadu / U Reálky, svět ≈ (990.9, −76.4)) nic nevznášet:
    // místa do 80 m odtud se tu nekreslí (sloupek, kruhy, ikona, záře by překryly řez)
    const S = city.sensors.filter((s) => Math.hypot(s.x - 990.9, s.z + 76.4) > 80).map((s) => ({ ...s }));
    const group = new THREE.Group(); group.name = 'sensors'; ctx.scene.add(group);
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;

    // ---- HERO: skutečný senzor „448.Tř.Míru“ (C.MIRU.sensor) – stojí na středním dělicím pásu třídy Míru,
    //      detekční čára přes obě vozovky. Nejbližší místo v city.sensors (< 30 m) nahradí, jinak se přidá.
    const [hx, hz] = C.MIRU.sensor;
    let hdx = 1, hdz = 0;
    { const L = C.MIRU.lane; for (let i = 0; i < L.length - 1; i++) if ((L[i][0] - hx) * (L[i + 1][0] - hx) <= 0) { hdx = L[i + 1][0] - L[i][0]; hdz = L[i + 1][1] - L[i][1]; } }
    const hero = { id: 'HERO', name: C.MIRU.name || '448.Tř.Míru', x: hx, z: hz, dx: hdx, dz: hdz, cls: C.MIRU.cls || 2, w: C.MIRU.w || 19, hero: 1 };
    const HERO_OFF = C.MIRU.w ? hero.w * 0.5 + 1.0 : 0.0;   // verze 3: sloupek stojí u obrubníku (dvoupruhová ulice bez dělicího pásu)
    let hi = -1, hd = 30;
    S.forEach((s, i) => { const d = Math.hypot(s.x - hx, s.z - hz); if (d < hd) { hd = d; hi = i; } });
    if (hi >= 0) S[hi] = hero; else S.push(hero);
    const N = S.length;
    // rychlost počítání u hera [aut/s animace] z intenzity provozu modelu ve špičce (konstanta → počitadlo je monotónní)
    const heroRate = 0.9 + 2.2 * Math.sqrt(ctx.model.trafficIntensity(2, 0.5, 17.0));

    // ---- pořadí kaskády: od senzoru na třídě Míru ven (hero = rank 0) ----
    const order = S.map((s, i) => ({ i, d: s.hero ? -1 : Math.hypot(s.x - hx, s.z - hz) })).sort((a, b) => a.d - b.d);
    const rank = new Float32Array(N); order.forEach((o, r) => { rank[o.i] = r; });
    // util.stagger(p, i, n, ov) = clamp((p - a_i) / w) – a_i a w předpočítané, GLSL dělá totéž
    const OV_S = 0.95, OV_B = 0.97;
    const wS = 1 / (1 + (N - 1) * (1 - OV_S)), wB = 1 / (1 + (N - 1) * (1 - OV_B));
    void util;

    // ---- společné per-senzor atributy ----
    // aS = (x, z, dx, dz) ; aP = (w, cls, seed, rank)
    const aS = new Float32Array(N * 4), aP = new Float32Array(N * 4);
    S.forEach((s, i) => {
      const L = Math.hypot(s.dx, s.dz) || 1;
      aS.set([s.x, s.z, s.dx / L, s.dz / L], i * 4);
      aP.set([s.w || 7, s.cls ?? 4, util.hash1(i * 7.13 + 3.1), rank[i]], i * 4);
    });
    const inst = (geo, count, reps = 1) => {
      // per-instance atributy; reps > 1 = více instancí na senzor (pakety)
      const s = new Float32Array(count * 4), q = new Float32Array(count * 4);
      for (let k = 0; k < count; k++) { const i = Math.floor(k / reps); s.set(aS.subarray(i * 4, i * 4 + 4), k * 4); q.set(aP.subarray(i * 4, i * 4 + 4), k * 4); }
      geo.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4));
      geo.setAttribute('aP', new THREE.InstancedBufferAttribute(q, 4));
      geo.instanceCount = count;
      return geo;
    };

    const U = {
      uSensors: { value: 0 }, uBeams: { value: 0 },
      uStagS: { value: new THREE.Vector2(wS * (1 - OV_S), wS) },
      uStagB: { value: new THREE.Vector2(wB * (1 - OV_B), wB) },
      uCore: { value: new THREE.Vector3(...C.CORE) },
      uCol: { value: new THREE.Vector3(...C.COL.data) },
      uWarm: { value: new THREE.Vector3(...C.COL.light) },
      uHeroRate: { value: heroRate },
    };
    const uni = () => ({ ...G, ...U });

    // Události hera (projetá auta) – čistá funkce uTrafficClock: událost k v čase (k + jitter_k) / rate,
    // jitter < 0.25 → pořadí zachováno. Vrací (index poslední události, stáří poslední [s], stáří předchozí [s]).
    const HE = /* glsl */`
      uniform float uHeroRate;
      const float HERO_TICK = 0.26;     // let tečky od snímače k počitadlu [s]
      const float HERO_TOP = 15.3;      // výška horní hrany počitadla [m] (start paprsku hera) = Y0 + PH * KS
      float heroJ(float k){ return 0.24 * (hash11(k * 0.6180339 + 7.31) * 2.0 - 1.0); }
      vec3 heroEvents(float clk){
        float x = clk * uHeroRate; float k = floor(x);
        float e0 = k - 1.0 + heroJ(k - 1.0), e1 = k + heroJ(k), e2 = k + 1.0 + heroJ(k + 1.0);
        float n, last, prev;
        if (x >= e2) { n = k + 1.0; last = e2; prev = e1; }
        else if (x >= e1) { n = k; last = e1; prev = e0; }
        else { n = k - 1.0; last = e0; prev = k - 2.0 + heroJ(k - 2.0); }
        return vec3(n, (x - last) / uHeroRate, (x - prev) / uHeroRate);
      }
    `;

    // Společný GLSL: náběh senzoru, rychlost počítání aut, Bézier oblouku
    const SH = HE + /* glsl */`
      uniform float uSensors, uBeams; uniform vec2 uStagS, uStagB; uniform vec3 uCore, uCol;
      attribute vec4 aS; attribute vec4 aP;
      bool isHero(){ return aP.w < 0.5; }
      // hero naběhne hned na začátku; ostatní až po něm, kaskádou od třídy Míru ven
      float appearS(){
        if (isHero()) return clamp(uSensors / 0.05, 0.0, 1.0);
        float u = clamp((uSensors - 0.2) / 0.8, 0.0, 1.0);
        return clamp((u - aP.w * uStagS.x) / uStagS.y, 0.0, 1.0);
      }
      float appearB(){ return clamp((uBeams - aP.w * uStagB.x) / uStagB.y, 0.0, 1.0) * revealMask(aS.xy); }   // proud jen ze zhmotněného senzoru
      // počet "aut" za sekundu, které senzor ukáže (pulz po paprsku); roste s intenzitou provozu
      float countRate(){ float ti = trafficIntensity(aP.y, aP.z, uSimHour); return 0.35 + 4.2 * sqrt(ti); }
      // svět → px: kolik metrů odpovídá jednomu pixelu v hloubce -mvz
      float mPerPx(float mvz){ return max(-mvz, 1.0) * 2.0 / (projectionMatrix[1][1] * uResolution.y); }
      // pata sloupku: u běžných míst na okraji vozovky (w/2 + 1 m), hero stojí přímo na dělicím pásu
      vec2 polePos(){ vec2 f = aS.zw, rgt = vec2(-f.y, f.x); return aS.xy + rgt * (isHero() ? ${HERO_OFF.toFixed(2)} : aP.x * 0.5 + 1.0); }
      float beamBase(){ return isHero() ? HERO_TOP : 22.0; }
      vec3 arcP0(){ vec2 q = polePos(); return vec3(q.x, beamBase(), q.y); }
      vec3 arcP1(){ vec3 p0 = arcP0(); float d = distance(p0.xz, uCore.xz);
        return vec3(mix(p0.x, uCore.x, 0.72), uCore.y + 30.0 + 0.06 * d, mix(p0.z, uCore.z, 0.72)); }
      vec3 bez(float t){ vec3 a = arcP0(), b = arcP1(); float u = 1.0 - t; return u*u*a + 2.0*u*t*b + t*t*uCore; }
      vec3 bezT(float t){ vec3 a = arcP0(), b = arcP1(); return normalize(2.0*(1.0-t)*(b-a) + 2.0*t*(uCore-b)); }
    `;

    const additive = (vs, fs, order = 12) => new THREE.ShaderMaterial({
      uniforms: uni(), vertexShader: head + SH + vs, fragmentShader: head + HE + fs,
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const meshes = {};
    const add = (name, geo, mat, order, ctor = THREE.Mesh) => { const m = new ctor(geo, mat); m.frustumCulled = false; m.renderOrder = order; m.name = 'sensors-' + name; group.add(m); meshes[name] = m; return m; };

    // =========================================================== 1) sloupky + skříňky snímačů (opaque)
    {
      // lokální souřadnice: x = napříč silnicí (k silnici +), y nahoru, z = podél silnice
      const parts = [];
      const pole = new THREE.CylinderGeometry(0.075, 0.1, 6.0, 8, 1, false).translate(0, 3.0, 0);
      const arm = new THREE.BoxGeometry(1.1, 0.07, 0.07).translate(0.5, 5.75, 0);
      const box = new THREE.BoxGeometry(0.34, 0.26, 0.42).translate(1.05, 5.62, 0);
      const base = new THREE.CylinderGeometry(0.22, 0.26, 0.25, 8).translate(0, 0.125, 0);
      // malý solární panel na vrcholu (skloněný od silnice) + skříňka elektroniky na sloupku
      const solar = new THREE.BoxGeometry(0.62, 0.03, 0.48).rotateZ(0.55).translate(-0.18, 6.18, 0);
      const bracket = new THREE.BoxGeometry(0.05, 0.3, 0.05).translate(-0.05, 6.0, 0);
      const cab = new THREE.BoxGeometry(0.24, 0.52, 0.34).translate(-0.19, 2.3, 0);
      for (const [g, id] of [[pole, 0], [arm, 0], [box, 1], [base, 0], [solar, 2], [bracket, 0], [cab, 3]]) { const n = g.attributes.position.count; g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(n).fill(id), 1)); parts.push(g.toNonIndexed()); }
      // ruční merge (bez addonu)
      let nv = 0; for (const g of parts) nv += g.attributes.position.count;
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), prt = new Float32Array(nv);
      let o = 0; for (const g of parts) { const n = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); prt.set(g.attributes.aPart.array, o); o += n; }
      const geo = new THREE.InstancedBufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('aPart', new THREE.BufferAttribute(prt, 1));
      inst(geo, N);
      const mat = new THREE.ShaderMaterial({ uniforms: uni(),
        vertexShader: head + SH + /* glsl */`
          attribute float aPart; varying vec3 vW; varying vec3 vN; varying vec3 vL; varying vec3 vNl; varying float vPart; varying float vFlash; varying float vHero;
          void main(){
            float a = appearS() * revealMask(aS.xy);
            vec2 f = aS.zw, rgt = vec2(-f.y, f.x);              // rgt = kolmo na silnici
            vec2 basexz = polePos();
            vec3 lp = position; lp.y *= smoothstep(0.0, 0.6, a); // sloupek vyroste ze země
            // lokální x míří K silnici (= -rgt)
            vec2 xz = basexz + (-rgt) * lp.x + f * lp.z;
            vec3 w = vec3(xz.x, lp.y, xz.y);
            vN = normalize(vec3((-rgt * normal.x + f * normal.z).x, normal.y, (-rgt * normal.x + f * normal.z).y));
            vL = position; vNl = normal; vPart = aPart; vW = w; vHero = isHero() ? 1.0 : 0.0;
            float r = countRate(); float age = fract(uTime * r + aP.z * 13.0) / r;
            if (isHero()) age = heroEvents(uTrafficClock).y;
            vFlash = exp(-age * 9.0) * a;
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
            if (a < 0.002) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
          }`,
        fragmentShader: head + /* glsl */`
          uniform vec3 uCol; uniform vec3 uWarm; varying vec3 vW; varying vec3 vN; varying vec3 vL; varying vec3 vNl; varying float vPart; varying float vFlash; varying float vHero;
          void main(){
            vec3 n = normalize(vN); vec3 nl = normalize(vNl);
            vec3 V = normalize(uCamPos - vW);
            // tmavý lakovaný kov: nebe shora + spekulár od skyglow + teplé světlo okolních lamp
            float sky = 0.5 + 0.5 * n.y;
            vec3 col = vec3(0.022, 0.024, 0.027) * (0.5 + sky) + vec3(0.05, 0.055, 0.06) * uDaylight * sky;
            float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);
            col += fres * vec3(0.07, 0.072, 0.075);
            col += uWarm * (0.035 + 0.05 * vHero) * (0.4 + 0.6 * sky) * smoothstep(0.0, 6.0, vL.y);  // lampy osvětlují kov
            col += uCol * 0.04 * smoothstep(3.0, 0.0, vL.y);   // odlesk kruhů na zemi
            if (vPart > 0.5 && vPart < 1.5) {
              col = vec3(0.04, 0.042, 0.046) * (0.6 + sky) + fres * vec3(0.09, 0.09, 0.1) + uWarm * 0.03;
              // čočka radaru na čele skříňky (míří proti přijíždějícím autům) + stavová LED
              float face = step(0.5, -nl.z);
              float lens = smoothstep(0.085, 0.065, length(vec2(vL.x - 1.05, vL.y - 5.60))) * face;
              col += lens * mix(uCol * 2.5, vec3(9.0), vFlash);
              float led = smoothstep(0.03, 0.018, length(vec2(vL.x - 1.17, vL.y - 5.71))) * face;
              col += led * uCol * 3.0;
            } else if (vPart > 1.5 && vPart < 2.5) {
              // solární panel: tmavé sklo s jemnou mřížkou článků a odleskem nebe
              vec2 g = abs(fract(vec2(vL.x * 6.0, vL.z * 6.0)) - 0.5);
              float grid = smoothstep(0.46, 0.5, max(g.x, g.y));
              col = vec3(0.012, 0.014, 0.02) + fres * vec3(0.12, 0.13, 0.15) + grid * 0.025 + uWarm * 0.02;
            } else if (vPart > 2.5) {
              // skříňka elektroniky: šedý plech + malá stavová LED
              col = vec3(0.045, 0.047, 0.05) * (0.6 + sky) + fres * vec3(0.08) + uWarm * (0.04 + 0.05 * vHero);
              col += smoothstep(0.03, 0.015, length(vec2(vL.z - 0.08, vL.y - 2.45))) * step(0.5, -nl.x) * uCol * 2.0;
            }
            gl_FragColor = vec4(applyFog(col, vW), 1.0);
          }` });
      add('poles', geo, mat, 0);
    }

    // =========================================================== 2) zem: kruhy pingu + detekční čára
    {
      const geo = inst(new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2, 2)), N);
      const R = 62.0;
      const mat = additive(/* glsl */`
        varying vec2 vL; varying vec3 vW; varying float vA; varying float vRate; varying float vSeed; varying float vRoadW; varying float vHeroAge;
        void main(){
          float a = appearS() * revealMask(aS.xy);
          vA = a; vRate = countRate(); vSeed = aP.z; vRoadW = aP.x;
          vHeroAge = isHero() ? heroEvents(uTrafficClock).y : -1.0;
          vec2 f = aS.zw, rgt = vec2(-f.y, f.x);
          vec2 l = position.xy * ${R.toFixed(1)};
          vL = vec2(dot(vec2(l.x, l.y), vec2(1.0, 0.0)), l.y);     // vL.x = podél silnice, vL.y = napříč
          vec2 xz = aS.xy + f * l.x + rgt * l.y;
          vW = vec3(xz.x, 0.16, xz.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
          if (a < 0.002) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
        }`, /* glsl */`
        uniform vec3 uCol; varying vec2 vL; varying vec3 vW; varying float vA; varying float vRate; varying float vSeed; varying float vRoadW; varying float vHeroAge;
        void main(){
          float r = length(vL);
          float aa = max(fwidth(r), 0.02);
          vec3 c = vec3(0.0);
          // 2 rozfázované tenké kruhy (vlasové linky ~1 px), perioda 2.4 s, fáze podle senzoru
          for (int k = 0; k < 2; k++) {
            float ph = fract(uTime / 2.4 + vSeed * 7.0 - float(k) * 0.37);
            float e = 1.0 - pow(1.0 - ph, 2.2);              // rychlý start, zpomalení
            float rr = 1.5 + e * 50.0;
            float wdt = 0.06 + 0.14 * e;
            float wpx = max(wdt, 0.9 * aa);
            float ring = smoothstep(wpx, 0.0, abs(r - rr)) * (wdt / wpx);
            ring *= pow(1.0 - ph, 1.6) * (k == 0 ? 1.0 : 0.5);
            c += uCol * ring * 1.5;
          }
          // náběhový záblesk: tenký kruh při objevení senzoru
          float ap = smoothstep(0.0, 1.0, vA);
          float rr0 = ap * 60.0; float w0 = max(0.25, 0.9 * aa);
          c += uCol * 1.4 * smoothstep(w0, 0.0, abs(r - rr0)) * (0.25 / w0) * (1.0 - ap) * step(0.001, vA);
          // měkká záře pod senzorem
          c += uCol * 0.22 * exp(-r * r / 30.0);
          // detekční čára napříč silnicí (vL.x≈0, |vL.y| < w/2) – záblesk při každém projetém autě
          float age = vHeroAge >= 0.0 ? vHeroAge : fract(uTime * vRate + vSeed * 13.0) / vRate;
          float fl = exp(-age * 7.0);
          float hw = vRoadW * 0.5;
          float across = smoothstep(hw + 0.4, hw - 0.2, abs(vL.y));
          float lw = 0.12 + fwidth(vL.x);
          float line = smoothstep(lw, 0.0, abs(vL.x)) * across * min(1.0, 0.25 / lw);
          float halo = exp(-vL.x * vL.x / 3.0) * across;
          c += (uCol * (0.8 + 2.5 * fl) + vec3(1.0) * 2.0 * fl) * line + uCol * halo * (0.06 + 0.45 * fl);
          // okraj quadu: plynulý útlum
          c *= smoothstep(${R.toFixed(1)}, ${(R - 6).toFixed(1)}, r) * vA;
          gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
        }`);
      add('ground', geo, mat, 12);
    }

    // =========================================================== 3) paprsek + stopka + ikona (billboardy)
    {
      // 2 quady na senzor: kind 0 = svislý paprsek (0..260 m), kind 1 = ikona (kosočtverec) ve 22 m
      const pos = [], kind = [], idx = [];
      for (let k = 0; k < 2; k++) { const b = k * 4; pos.push(-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0); kind.push(k, k, k, k); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const geo = new THREE.InstancedBufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1)); geo.setIndex(idx);
      inst(geo, N);
      const mat = additive(/* glsl */`
        attribute float aKind; varying vec2 vUv; varying float vKind; varying float vA; varying float vRate; varying float vSeed; varying vec3 vW; varying float vH; varying float vPx; varying float vHero;
        void main(){
          float a = appearS() * revealMask(aS.xy);
          vA = a; vRate = countRate(); vSeed = aP.z; vKind = aKind; vHero = isHero() ? 1.0 : 0.0;
          vec2 pp = polePos();
          vec3 base = vec3(pp.x, 0.0, pp.y);
          vec4 mv;
          if (isHero() && aKind > 0.5) a = 0.0;               // hero nemá ikonu – nahrazuje ji počitadlo
          if (aKind < 0.5) {
            // svislý paprsek natočený ke kameře kolem osy Y; výška roste s náběhem (hero: od horní hrany počitadla)
            float b0 = isHero() ? HERO_TOP : 0.0;
            float H = 120.0 * smoothstep(0.15, 1.0, a) * (1.0 - 0.55 * smoothstep(0.0, 0.8, uBeams));   // s datovými oblouky paprsek ustoupí
            float y = b0 + position.y * H; vH = y;
            vec3 wp = base + vec3(0.0, y, 0.0);
            vec3 toC = uCamPos - wp; vec3 side = normalize(vec3(toC.z, 0.0, -toC.x) + 1e-5);
            vec4 mv0 = viewMatrix * vec4(wp, 1.0);
            float px = mPerPx(mv0.z);
            float wd = max(0.09, 0.9 * px);                 // min. ~3 px na šířku (gauss)
            vPx = pow(min(1.0, 0.3 / wd), 0.62) * (0.45 + 0.55 * smoothstep(40.0, 520.0, -mv0.z));   // z dálky i zblízka bez přepalu                                // poměr skutečné/zobrazené šířky → útlum, ať se z dálky nepřepálí
            wp += side * position.x * wd * 3.0;   // quad 3× širší než paprsek – místo pro záři pulzů
            vW = wp; vUv = vec2(position.x, position.y);
            mv = viewMatrix * vec4(wp, 1.0);
          } else {
            // ikona ve 22 m, kamerou orientovaná, min. velikost na obrazovce
            float drop = (1.0 - smoothstep(0.25, 0.75, a)) * 30.0;   // při náběhu sjede shora
            vec3 c = base + vec3(0.0, 22.0 + drop, 0.0);
            vec4 mv0 = viewMatrix * vec4(c, 1.0);
            float px = mPerPx(mv0.z);
            float s = max(2.2, 7.0 * px) * smoothstep(0.25, 0.7, a);
            vPx = 1.0; vH = 22.0;
            vUv = position.xy * 2.0 - vec2(0.0, 1.0);
            mv = mv0; mv.xy += vec2(position.x, position.y * 2.0 - 1.0) * s;
            vW = c;
          }
          gl_Position = projectionMatrix * mv;
          if (a < 0.002) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
        }`, /* glsl */`
        uniform vec3 uCol; varying vec2 vUv; varying float vKind; varying float vA; varying float vRate; varying float vSeed; varying vec3 vW; varying float vH; varying float vPx; varying float vHero;
        void main(){
          vec3 c;
          float age = fract(uTime * vRate + vSeed * 13.0) / vRate;
          float fl = exp(-age * 6.0);
          if (vKind < 0.5) {
            float x = vUv.x * 3.0; float prof = exp(-x * x * 5.0); float core = exp(-x * x * 40.0); float bead = exp(-x * x * 0.7);
            float y = vH;
            float b0 = vHero > 0.5 ? HERO_TOP : 22.0;
            // útlum nahoru + jasnější stopka pod ikonou (0..22 m)
            float fade = exp(-(y - b0 + 22.0) / 80.0) * smoothstep(b0 + 110.0, b0 + 40.0, y);
            float stem = (1.0 - vHero) * smoothstep(23.0, 21.0, y) * smoothstep(0.0, 4.0, y);
            c = uCol * (prof * 1.1 * fade + stem * prof * 0.8) * vPx * (1.0 - 0.45 * vHero) * 0.4;
            // pulzy = projetá auta, letí nahoru 180 m/s; hlava ostrá, ohon dolů
            float v = 180.0;
            float pulse;
            if (vHero > 0.5) {
              // hero: pulz vyletí z počitadla ve chvíli, kdy se číslo pootočí (stejné události jako detekční čára)
              vec3 he = heroEvents(uTrafficClock - HERO_TICK - 0.12 - (y - b0) / v);
              float d1 = he.y * v, d2 = he.z * v;
              pulse = exp(-d1 / 7.0) * smoothstep(0.0, 1.2, d1) + exp(-d2 / 7.0) * smoothstep(0.0, 1.2, d2);
              pulse *= smoothstep(b0 + 110.0, b0 + 40.0, y) * step(b0, y);
            } else {
              float ev = uTime * vRate - y / v + vSeed * 13.0;
              float d = fract(ev) / vRate * v;               // vzdálenost pod poslední hlavou pulzu [m]
              float keep = step(0.22, hash11(floor(ev) + vSeed * 91.0)); // nepravidelný provoz
              pulse = (exp(-d / 7.0) * smoothstep(0.0, 1.2, d)) * keep * smoothstep(b0 + 110.0, b0 + 40.0, y) * step(b0, y);
            }
            c += (uCol * 1.8 * bead + (uCol * 1.6 + vec3(2.4)) * prof) * pulse * max(vPx, 0.45) * 0.4;
          } else {
            // kosočtverec: obrys + plné jádro, zespodu hrot (pin)
            vec2 q = vUv; float dm = abs(q.x) + abs(q.y);
            float aa = fwidth(dm) * 1.2;
            float outline = smoothstep(0.08 + aa, 0.08, abs(dm - 0.78));
            float fill = smoothstep(0.42 + aa, 0.42, dm);
            float glow = exp(-dm * dm * 3.5) * 0.25;
            c = uCol * (outline * 1.3 + glow * 0.5) + mix(uCol * 1.3, vec3(2.2), 0.3 + 0.5 * fl) * fill * (0.65 + 0.5 * fl);
          }
          c *= vA;
          gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
        }`);
      add('beams', geo, mat, 12);
    }

    // =========================================================== 4) datové oblouky (stuhy)
    const SEG = 72;
    {
      const pos = [], idx = [];
      for (let i = 0; i <= SEG; i++) { const t = i / SEG; pos.push(t, -1, 0, t, 1, 0); if (i < SEG) { const b = i * 2; idx.push(b, b + 1, b + 3, b, b + 3, b + 2); } }
      const geo = new THREE.InstancedBufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      inst(geo, N);
      const mat = additive(/* glsl */`
        varying float vT; varying float vY; varying float vHead; varying vec3 vW; varying float vK;
        void main(){
          float t = position.x; vT = t; vY = position.y;
          float hd = appearB(); vHead = hd * hd * (3.0 - 2.0 * hd);
          vec3 p = bez(t); vec3 T = bezT(t);
          vec3 V = normalize(p - uCamPos); vec3 sd = normalize(cross(T, V));
          vec4 mv0 = viewMatrix * vec4(p, 1.0);
          float px = mPerPx(mv0.z);
          float wd = max(0.3, 0.8 * px);
          float sub = (isHero() || fract(aP.z * 37.7 + 0.31) < 0.33) ? 1.0 : 0.1;   // deterministická třetina oblouků
          vK = (min(1.0, 0.8 / wd) * 0.6 + 0.4) * smoothstep(120.0, 700.0, -mv0.z) * sub;   // u kamery zmizí (žádné tlusté pruhy)
          p += sd * position.y * wd;
          vW = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          if (hd < 0.001) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
        }`, /* glsl */`
        uniform vec3 uCol; uniform vec3 uCore; varying float vT; varying float vY; varying float vHead; varying vec3 vW; varying float vK;
        void main(){
          if (vT > vHead) discard;
          float prof = exp(-vY * vY * 3.0);
          // slabá čára; mírně jasnější při sbíhání, ale u samotného jádra zase ztlumená (126 oblouků se tam sečte)
          float conv = 0.13 + 0.3 * smoothstep(0.5, 0.85, vT) - 0.38 * smoothstep(0.86, 1.0, vT);
          float tip = exp(-(vHead - vT) * 40.0) * (1.0 - smoothstep(0.97, 1.0, vHead));
          float fadeIn = smoothstep(0.0, 0.04, vT);
          vec3 c = uCol * prof * (0.5 * conv * fadeIn) * vK + (uCol * 1.3 + vec3(0.8)) * tip * prof * (0.3 + 0.7 * vK);
          gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
        }`);
      add('arcs', geo, mat, 12);
    }

    // =========================================================== 5) pakety letící po obloucích
    {
      const PER = 18;
      const geo = new THREE.InstancedBufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
      inst(geo, N * PER, PER);
      const rnd = util.rng(4242), pk = new Float32Array(N * PER * 2);
      for (let k = 0; k < N * PER; k++) { pk[k * 2] = rnd(); pk[k * 2 + 1] = rnd(); }
      geo.setAttribute('aK', new THREE.InstancedBufferAttribute(pk, 2));
      const mat = additive(/* glsl */`
        attribute vec2 aK; varying vec2 vUv; varying float vI; varying vec3 vW;
        void main(){
          float hd = appearB(); hd = hd * hd * (3.0 - 2.0 * hd);
          float L = distance(arcP0(), uCore) * 1.25;          // přibližná délka oblouku
          float sp = (180.0 + 260.0 * aK.y) / L;                // rychlost v parametru t [1/s]
          float t = fract(uTime * sp + aK.x);
          float dt = (5.0 + 9.0 * aK.y) / L;                  // délka čárky
          float t0 = max(t - dt, 0.0);
          vec3 a = bez(t0), b = bez(t);
          vec3 mid = mix(a, b, position.x);
          vec3 T = normalize(b - a + 1e-4); vec3 V = normalize(mid - uCamPos); vec3 sd = normalize(cross(T, V));
          vec4 mv0 = viewMatrix * vec4(mid, 1.0);
          float px = mPerPx(mv0.z);
          float wd = max(0.3, 0.6 * px);
          // čárka má min. délku ~5 px
          vec3 ext = T * max(0.0, 4.0 * px - distance(a, b)) * (position.x - 1.0);
          vec3 p = mid + ext + sd * position.y * wd;
          vW = p; vUv = vec2(position.x, position.y);
          float vis = step(t, hd) * smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.985, 1.0, t));
          // u jádra se pakety sbíhají → ztlumit, ať se místo sbíhání nepřepálí
          float sub = (isHero() || fract(aP.z * 37.7 + 0.31) < 0.33) ? 1.0 : 0.1;
          vI = sub * vis * (0.5 + 0.5 * aK.y) * (0.55 + 0.45 * smoothstep(0.3, 0.75, t)) * (1.0 - 0.8 * smoothstep(0.8, 0.98, t)) * smoothstep(90.0, 480.0, -mv0.z);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          if (vis < 0.001) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
        }`, /* glsl */`
        uniform vec3 uCol; varying vec2 vUv; varying float vI; varying vec3 vW;
        void main(){
          float prof = exp(-vUv.y * vUv.y * 3.5);
          float along = smoothstep(0.0, 0.85, vUv.x) * smoothstep(1.0, 0.92, vUv.x);  // ohon → hlava
          vec3 c = (uCol * 1.9 + uCol * 1.6 * pow(vUv.x, 6.0)) * prof * along * vI;
          gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
        }`);
      add('packets', geo, mat, 12);
    }

    // =========================================================== 6) HERO: počitadlo nad senzorem + vějíř detekce přes vozovku
    // kind 0 = billboard (otáčí se kolem svislé osy): tečka „tick“ letí od snímače nahoru do počitadla, číslo se pootočí (odometr)
    // kind 1 = svislý světelný vějíř od čočky radaru k detekční čáře přes obě vozovky; blikne s každým projetým autem
    const heroL = Math.hypot(hdx, hdz) || 1;
    const heroP = new THREE.Vector3(hx + (-hdz / heroL) * HERO_OFF, 0, hz + (hdx / heroL) * HERO_OFF);   // pata sloupku
    {
      // atlas číslic 0..9,0 pod sebou (pro odvalování odometru)
      const CW = 64, CH = 96, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH * 11;
      const g2 = cv.getContext('2d'); g2.fillStyle = '#fff'; g2.font = `600 ${Math.round(CH * 0.8)}px "Deck UI"`; g2.textAlign = 'center'; g2.textBaseline = 'middle';
      for (let i = 0; i < 11; i++) g2.fillText(String(i % 10), CW / 2, CH * (i + 0.5) + CH * 0.03);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.anisotropy = 4;
      const L = Math.hypot(hdx, hdz) || 1;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, /* vějíř */ -1, 0, 1, 1, 0, 1, 0, 1, 1], 3));
      geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6]);
      const CU = { uDigits: { value: tex }, uHeroP: { value: heroP }, uHeroF: { value: new THREE.Vector2(hdx / L, hdz / L) }, uHeroHW: { value: hero.w * 0.5 }, uHeroOff: { value: HERO_OFF } };
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...uni(), ...CU },
        vertexShader: head + HE + /* glsl */`
          uniform float uSensors; uniform vec3 uHeroP; uniform vec2 uHeroF; uniform float uHeroHW; uniform float uHeroOff;
          varying vec2 vQ; varying vec3 vW; varying float vKind; varying float vVis;
          const float PW = 5.2, PH = 6.0, Y0 = 6.55, KS = 1.45;  // rozměry billboardu [m] (× KS), spodní hrana nad solárním panelem
          void main(){
            vKind = position.z;
            float a = clamp(uSensors / 0.05, 0.0, 1.0) * revealMask(uHeroP.xz);
            float camD = distance(uCamPos, uHeroP + vec3(0.0, 8.0, 0.0));
            vVis = a * (1.0 - smoothstep(130.0, 210.0, camD));
            vec3 w;
            if (position.z < 0.5) {
              vec3 toC = uCamPos - uHeroP; vec3 rt = normalize(vec3(toC.z, 0.0, -toC.x) + 1e-5);
              vQ = vec2((position.x - 0.5) * PW, position.y * PH);
              w = uHeroP + rt * vQ.x * KS + vec3(0.0, Y0 + vQ.y * KS, 0.0);
            } else {
              vec2 rgt = vec2(-uHeroF.y, uHeroF.x);
              vec2 g = uHeroP.xz - rgt * uHeroOff + rgt * position.x * (uHeroHW + 0.3);
              vec2 ap = uHeroP.xz - rgt * 1.05;                 // čočka na konci výložníku
              vec2 xz = mix(g, ap, position.y);
              w = vec3(xz.x, mix(0.07, 5.55, position.y), xz.y);
              vQ = position.xy;
            }
            vW = w;
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
            if (vVis < 0.002) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
          }`,
        fragmentShader: head + HE + /* glsl */`
          uniform vec3 uCol; uniform sampler2D uDigits;
          varying vec2 vQ; varying vec3 vW; varying float vKind; varying float vVis;
          const float PW = 5.2, TZ = 3.3, DH = 1.95, DW = 1.12;
          float roll(float age){ return smoothstep(HERO_TICK, HERO_TICK + 0.16, age); }
          // čára šířky ~1 px (antialiasing přes fwidth)
          float hair(float d, float fw){ return smoothstep(1.2 * fw, 0.0, abs(d)); }
          void main(){
            vec3 he = heroEvents(uTrafficClock);
            vec3 c = vec3(0.0);
            if (vKind < 0.5) {
              vec2 q = vQ; vec2 fw = fwidth(q);
              // --- vodicí linka + tečky letící do počitadla ---
              float lineZone = step(q.y, TZ);
              c += uCol * 0.22 * hair(q.x, fw.x) * lineZone * smoothstep(0.0, 0.6, q.y);
              for (int i = 0; i < 2; i++) {
                float age = i == 0 ? he.y : he.z;
                float s = age / HERO_TICK;
                if (s < 1.05) {
                  float y = clamp(s, 0.0, 1.0) * TZ;
                  vec2 d = vec2(q.x, (q.y - y) * 0.6);
                  float r = max(0.11, 1.1 * fw.y);
                  float bl = exp(-dot(d, d) / (r * r));
                  float tail = exp(-abs(q.x) / max(0.04, fw.x)) * smoothstep(y - 1.3, y, q.y) * step(q.y, y) * lineZone;
                  c += (uCol * 2.2 + vec3(2.0)) * bl * (1.0 - smoothstep(0.85, 1.05, s)) + uCol * 0.9 * tail;
                }
              }
            } else {
              // vějíř detekce: q.x ∈ <-1,1> napříč (u paty), q.y 0 = zem … 1 = čočka
              float cc = vQ.x / max(1.0 - vQ.y, 1e-3);
              float fwc = fwidth(cc);
              float rim = smoothstep(1.5 * fwc, 0.0, 1.0 - abs(cc));
              float fl = exp(-he.y * 6.5);
              float sweep = exp(-pow((vQ.y - (1.0 - he.y / 0.14)) * 7.0, 2.0)) * step(he.y, 0.2);   // záblesk sjede od čočky k zemi
              c = uCol * ((0.009 + 0.04 * fl) * (0.3 + 0.7 * vQ.y) + rim * (0.12 + 0.5 * fl) + sweep * 0.35);
            }
            gl_FragColor = vec4(c * vVis * fogTransmit(vW), 1.0);
          }`,
        transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      });
      add('counter', geo, mat, 12);
    }

    return {
      group,
      update(p) {
        const s = p.sensors ?? 0, b = p.beams ?? 0;
        U.uSensors.value = s; U.uBeams.value = b;
        meshes.poles.visible = meshes.ground.visible = meshes.beams.visible = s > 0.0005;
        const cp = p.cam && p.cam.pos;
        const camD = cp ? Math.hypot(cp[0] - hx, cp[1] - 8, cp[2] - hz) : 0;
        meshes.counter.visible = s > 0.0005 && camD < 215 && (p.counter ?? 1) > 0.5;
        meshes.arcs.visible = meshes.packets.visible = b > 0.0005;
      },
    };
  },
};
