// Doprava na skutečné uliční síti (GPU, bezstavová): auta jako instance podél tras z data/routes.json.
// Každá trasa = souvislý úsek texelů v jedné float textuře (x, z, tečna). Slot k na trase jede po
//   s = mod(s0_k + v * uTrafficClock, L)  → čistá funkce času; obsazenost slotu = hash < intenzita provozu (model).
// Kreslí 4 draw cally: karoserie (neprůhledné), světla (aditivní sprity), kužel světlometů na silnici, světelné stopy.
import { softCarGeometry, CAR_LENS_GLSL } from './herocar.js';
const TEX_W = 2048;
const SPACING = [32, 54, 84, 150, 280];          // rozestup slotů podle třídy trasy [m] (rozpočet ≈ 28 k slotů)
const CLASS_SCALE = [0.85, 0.95, 1.15, 1.5, 2.6];   // kalibrace hustoty: obsazenost = intenzita × uTraffic × scale
const SOFT = 0.03;                               // měkký práh obsazenosti (auta se plynule objeví/zmizí)
const NSEG = 8;                                  // segmenty světelné stopy

export default {
  name: 'traffic',
  async create(ctx) {
    const { THREE, G, glsl, C, model, util } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const RT = await ctx.load('routes');
    const routes = RT.routes;

    // ---------- textura tras ----------
    let total = 0; for (const r of routes) total += r.p.length / 2;
    const texH = Math.ceil(total / TEX_W);
    const td = new Float32Array(TEX_W * texH * 4);
    const rStart = new Float32Array(routes.length);
    let o = 0;
    routes.forEach((r, ri) => {
      const n = r.p.length / 2; rStart[ri] = o;
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
        let tx = r.p[2 * b] - r.p[2 * a], tz = r.p[2 * b + 1] - r.p[2 * a + 1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const k = (o + i) * 4; td[k] = r.p[2 * i]; td[k + 1] = r.p[2 * i + 1]; td[k + 2] = tx; td[k + 3] = tz;
      }
      o += n;
    });
    const tex = new THREE.DataTexture(td, TEX_W, texH, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;

    // ---------- sloty ----------
    const rnd = util.rng(90210);
    const slots = [];
    routes.forEach((r, ri) => {
      const c = Math.max(0, Math.min(4, r.c)), sp = SPACING[c];
      const n = Math.max(1, Math.floor(r.l / sp));
      for (let k = 0; k < n; k++) {
        const s0 = ((k + 0.5) * sp + (rnd() - 0.5) * 0.5 * sp + r.l) % r.l;
        slots.push([rStart[ri], r.p.length / 2, r.l, r.v, c, r.s, s0, rnd(), ri]);
      }
    });
    slots.sort((a, b) => a[7] - b[7]);            // vzestupně podle hashe obsazenosti → instanceCount ořízne prázdné
    const N = slots.length;
    const hSorted = new Float32Array(N);
    const a0 = new Float32Array(N * 4), a1 = new Float32Array(N * 4);
    const slotRi = new Int32Array(N);
    slots.forEach((s, i) => { a0.set(s.slice(0, 4), i * 4); a1.set(s.slice(4, 8), i * 4); hSorted[i] = s[7]; slotRi[i] = s[8]; });
    const A0 = new THREE.InstancedBufferAttribute(a0, 4), A1 = new THREE.InstancedBufferAttribute(a1, 4);
    // potlačení duplicit na společných pruzích (trasy se překrývají): 1 = auto přežije, 0 = skryto (počítá update)
    const keepArr = new Float32Array(N).fill(1);
    const AK = new THREE.InstancedBufferAttribute(keepArr, 1); AK.setUsage(THREE.DynamicDrawUsage);
    const routeMeta = routes.map(r => [Math.max(0, Math.min(4, r.c)), r.s]);

    const U = { uRoute: { value: tex }, uClkHi: { value: 0 }, uClkLo: { value: 0 }, uTrails: { value: 0 }, uTrailLen: { value: 0 }, uHeroR: { value: 0 }, uQuiet: { value: 0 } };
    const COL = C.COL;
    const v3 = (a) => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;

    // společné funkce vertex shaderů
    const VCOMMON = /* glsl */`
      uniform highp sampler2D uRoute;
      uniform float uClkHi, uClkLo, uTrails, uTrailLen, uHeroR, uQuiet;
      // p.quiet: běžný provoz v okruhu ~350 m kolem stanoviště (790, 270) zmizí (měkký přechod 350–450 m, auta se rozplynou)
      float quietK(vec2 P){ return 1.0 - uQuiet * (1.0 - smoothstep(650.0, 780.0, distance(P, vec2(790.0, 270.0)))); }   // klid platí i u senzoru na rohu U Reálky (395 m od středu)
      attribute vec4 aR0;   // start texel, počet bodů, délka L, rychlost v
      attribute vec4 aR1;   // třída, seed silnice, s0, hash obsazenosti
      float classScale(float c){ return c < 0.5 ? ${CLASS_SCALE[0].toFixed(3)} : c < 1.5 ? ${CLASS_SCALE[1].toFixed(3)} : c < 2.5 ? ${CLASS_SCALE[2].toFixed(3)} : c < 3.5 ? ${CLASS_SCALE[3].toFixed(3)} : ${CLASS_SCALE[4].toFixed(3)}; }
      vec4 rTex(float idx){ int i = int(idx + 0.5); int y = i / ${TEX_W}; return texelFetch(uRoute, ivec2(i - y * ${TEX_W}, y), 0); }
      // poloha a tečna na trase ve vzdálenosti s (ruční lerp mezi dvěma texely téže trasy)
      void routeAt(float s, out vec2 P, out vec2 T){
        float f = clamp(s * 0.2, 0.0, aR0.y - 1.001); float i = floor(f); float fr = f - i;
        vec4 a = rTex(aR0.x + i), b = rTex(aR0.x + i + 1.0);
        P = mix(a.xy, b.xy, fr); vec2 t = mix(a.zw, b.zw, fr); T = t / max(length(t), 1e-5); }
      float slotS(){ return mod(aR1.z + mod(aR0.w * uClkHi, aR0.z) + aR0.w * uClkLo, aR0.z); }
      // noční útlum: v hluboké noci je aut ještě méně, než říká lineární podíl kapacity (osamělá auta)
      float nightK(){ return mix(0.32, 1.0, smoothstep(0.04, 0.40, weekProfile(uSimHour))); }
      float slotOcc(){ float I = trafficIntensity(aR1.x, aR1.y, uSimHour) * uTraffic * classScale(aR1.x) * nightK(); return smoothstep(0.0, ${SOFT.toFixed(3)}, I - aR1.w); }
      float endFade(float s){ return smoothstep(0.0, 14.0, s) * smoothstep(0.0, 14.0, aR0.z - s); }
      float carHash(float k){ return hash12(vec2(aR1.w * 1731.7 + k, aR1.z * 0.731 + aR0.x * 0.0137)); }
      // metry na pixel ve vzdálenosti d
      float mPerPx(float d){ return d / (projectionMatrix[1][1] * uResolution.y * 0.5); }
      // rozsvícení světel aut při průchodu skenovací vlny (každé auto s vlastním zpožděním)
      float lightsOn(vec2 xz){ float m = revealMask(xz); float th = 0.35 + 0.5 * carHash(3.0); return smoothstep(th, th + 0.08, m); }
      // hustota provozu na silnici (0..~1) – tlumí překrývající se světla na hlavních tazích
      float roadDens(){ return trafficIntensity(aR1.x, aR1.y, uSimHour) * uTraffic * classScale(aR1.x); }
      // auto je v okruhu detailních modelů (hero) kolem kamery na ulici
      bool inHero(vec2 P){ return uHeroR > 0.0 && distance(P, uCamPos.xz) < uHeroR; }
      // kamera stojí v jízdním pruhu (nízký záběr): auto, jehož obrys by objektiv protnul, se nekreslí (jinak pohled „zevnitř“ a záře kuželu přes půl obrazu)
      bool camInside(vec2 P, vec2 T){ vec2 d = uCamPos.xz - P; return uCamPos.y < 2.2 && abs(dot(d, vec2(-T.y, T.x))) < 1.25 && abs(dot(d, T)) < 2.9; }
      // brzdová světla: deterministicky podle času (některá auta občas brzdí)
      float brakeK(){ float ph = (uClkHi + uClkLo) * 0.33 + carHash(8.0) * 7.0; float b = step(0.72, hash12(vec2(carHash(7.0) * 91.3, floor(ph)))); return b * smoothstep(0.0, 0.08, fract(ph)) * (1.0 - smoothstep(0.85, 1.0, fract(ph))); }
    `;
    // měkké zaoblené tvary (model na stole): normála zaobleného kvádru z lokální polohy (hx = půlšířka, hz = půldélka) – pro fragment shadery
    const SOFTN = /* glsl */`
      vec3 softN(vec3 l, float hx, float hz, float y0, float y1){
        vec3 q = vec3(l.x / hx, (l.y - 0.5 * (y0 + y1)) / (0.5 * (y1 - y0)), l.z / hz);
        vec3 a = pow(abs(q), vec3(3.0)); return normalize(sign(q) * a * vec3(1.0 / hx, 1.6 / (y1 - y0), 1.0 / hz) + vec3(0.0, 0.25, 0.0)); }
    `;
    const OFF = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;';

    // ================= 1) karoserie =================
    // boční profil (z dopředu, y nahoru) a poloviční šířky: nárazník, kapota, čelní sklo, střecha, zadní okno/kufr
    const PZ = [2.20, 2.22, 0.85, -0.05, -1.45, -2.15, -2.20], PY = [0.24, 0.70, 0.86, 1.38, 1.36, 0.92, 0.24], PW = [0.86, 0.88, 0.88, 0.70, 0.70, 0.88, 0.86];
    const bp = [], bi = [];
    const vtx = (x, y, z) => { bp.push(x, y, z); return bp.length / 3 - 1; };
    // horní pás (6 čtyřúhelníků)
    for (let i = 0; i < 6; i++) { const a = vtx(-PW[i], PY[i], PZ[i]), b = vtx(PW[i], PY[i], PZ[i]), c = vtx(PW[i + 1], PY[i + 1], PZ[i + 1]), d = vtx(-PW[i + 1], PY[i + 1], PZ[i + 1]); bi.push(a, b, c, a, c, d); }
    // boky: spodní rovinný pětiúhelník (0,1,2,5,6) + skleník (2,3,4,5)
    for (const sx of [-1, 1]) {
      const q = PZ.map((z, i) => vtx(sx * PW[i], PY[i], z));
      bi.push(q[0], q[1], q[2], q[0], q[2], q[5], q[0], q[5], q[6], q[2], q[3], q[4], q[2], q[4], q[5]);
    }
    const bodyGeo = new THREE.InstancedBufferGeometry();
    bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bodyGeo.setIndex(bi);
    bodyGeo.setAttribute('aR0', A0); bodyGeo.setAttribute('aR1', A1); bodyGeo.setAttribute('aKeep', AK); bodyGeo.instanceCount = N;
    const bodyMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, side: THREE.DoubleSide,
      vertexShader: `${head}${VCOMMON}
        attribute float aKeep;
        varying vec3 vW; varying vec3 vL; varying vec2 vF; varying float vH; varying float vLB; varying float vOn;
        void main(){
          if (aKeep < 0.5) { ${OFF} }
          float occ = slotOcc(); if (occ <= 0.0) { ${OFF} }
          float s = slotS(); vec2 P, T; routeAt(s, P, T);
          if (inHero(P)) { ${OFF} }                               // zblízka kreslí detailní model (hero)
          float m = revealMask(P);
          float sc = smoothstep(0.0, 1.0, occ) * endFade(s) * smoothstep(0.02, 0.4, m) * quietK(P);
          if (sc <= 0.001) { ${OFF} }
          float h = carHash(1.0);
          vec3 lp = position * vec3(1.0 + 0.06 * (h - 0.5), 1.0 + (h > 0.82 ? 0.16 : 0.05 * (carHash(2.0) - 0.5)), 0.92 + 0.16 * carHash(5.0));
          vL = lp; lp *= sc;
          vec3 R = vec3(-T.y, 0.0, T.x), F = vec3(T.x, 0.0, T.y);
          vec3 w = vec3(P.x, 0.0, P.y) + R * lp.x + F * lp.z + vec3(0.0, lp.y, 0.0);
          vW = w; vF = T; vH = h; vLB = lampBrightness(aR1.x, aR1.y); vOn = lightsOn(P) * occ;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `${head}${SOFTN}
        varying vec3 vW; varying vec3 vL; varying vec2 vF; varying float vH; varying float vLB; varying float vOn;
        void main(){
          vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
          vec3 V = normalize(uCamPos - vW); if (dot(n, V) < 0.0) n = -n;
          vec3 R = vec3(-vF.y, 0.0, vF.x), F = vec3(vF.x, 0.0, vF.y);
          vec3 nl = vec3(dot(n, R), n.y, dot(n, F));         // normála v souřadnicích auta (geometrická, pro masky)
          vec3 ns = softN(vL, 0.9, 2.25, 0.24, 1.40); n = normalize(mix(n, R * ns.x + vec3(0.0, ns.y, 0.0) + F * ns.z, 0.7));
          // lak: tmavé metalízy, občas stříbrná / bílá
          // měkké „modelové“ odstíny: teplé a chladné šedi (žádné výrazné barvy, žádné značky)
          vec3 paint = vH < 0.30 ? vec3(0.060, 0.062, 0.066) : vH < 0.55 ? vec3(0.115, 0.117, 0.122) : vH < 0.75 ? vec3(0.085, 0.082, 0.078) : vec3(0.17, 0.17, 0.168);
          float glass = step(0.89, vL.y) * step(nl.y, 0.95);
          // sloupky a rámy oken
          float zb = vL.z; float pillar = glass * (1.0 - step(0.75, abs(nl.x))) * 0.0 + glass * step(0.75, abs(nl.x)) * (step(abs(zb + 0.62), 0.07) + step(vL.y, 0.95) + step(1.31, vL.y));
          glass *= 1.0 - sat(pillar);
          // kola: tmavé kruhy na bocích
          float wheel = step(0.8, abs(nl.x)) * (1.0 - step(0.34, min(length(vec2(vL.z - 1.38, vL.y - 0.33)), length(vec2(vL.z + 1.38, vL.y - 0.33)))));
          vec3 alb = mix(paint, vec3(0.006, 0.007, 0.009), glass);
          alb = mix(alb, vec3(0.004), wheel);
          alb *= mix(1.0, 0.55, step(vL.y, 0.42));               // spodní lem / práh
          // osvětlení: lampy silnice (shora, jantar), obloha, svítání
          vec3 amber = ${v3(COL.light)};
          vec3 E = amber * vLB * (0.30 * max(n.y, 0.0) + 0.10) + vec3(0.006, 0.009, 0.016) + vec3(0.10, 0.11, 0.14) * uDaylight * (0.5 + 0.5 * n.y);
          vec3 col = alb * E;
          // lesk: odraz lampy nad silnicí + fresnel oblohy
          vec3 rf = reflect(-V, n);
          float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
          float spec = pow(max(rf.y, 0.0), mix(10.0, 40.0, glass));
          col += (amber * vLB * 0.35 * spec + uFogColor * 1.6 * (1.0 - 0.7 * uDaylight) + vec3(0.03, 0.035, 0.045) * uDaylight) * fres * (1.0 - wheel) * mix(0.6, 1.3, glass);
          // čočky: přední světla a zadní pruhy (tvar zblízka; záři dělají sprity)
          float front = step(0.85, nl.z) * step(0.52, vL.y) * step(vL.y, 0.68) * step(0.42, abs(vL.x)) * step(abs(vL.x), 0.82);
          float rear = step(0.85, -nl.z) * step(0.64, vL.y) * step(vL.y, 0.76) * step(0.56, abs(vL.x)) * step(abs(vL.x), 0.84);
          col += vOn * (front * ${v3(COL.headlight)} * 6.0 + rear * ${v3(COL.taillight)} * 2.0) * mix(1.0, 0.3, uDaylight);
          col += revealFront(vW.xz) * ${v3(COL.data)} * 1.2;
          gl_FragColor = vec4(applyFog(col, vW), 1.0);
        }`,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat); body.frustumCulled = false; body.renderOrder = 0; body.name = 'traffic-body';

    // ================= 1b) detailní auta kolem kamery na ulici (hero LOD) =================
    // Jedna měkká „hračková“ karoserie (sdílená s herocar.js), 3 proporční varianty škálováním (kompakt, sedan, vyšší kombi/SUV).
    const heroGeo = new THREE.InstancedBufferGeometry();
    { const sg = softCarGeometry(THREE); for (const k of ['position', 'normal', 'aPart', 'aGlass']) heroGeo.setAttribute(k, sg.getAttribute(k)); heroGeo.setIndex(sg.getIndex()); }
    const HMAX = 512;
    const hA0 = new THREE.InstancedBufferAttribute(new Float32Array(HMAX * 4), 4), hA1 = new THREE.InstancedBufferAttribute(new Float32Array(HMAX * 4), 4);
    hA0.setUsage(THREE.DynamicDrawUsage); hA1.setUsage(THREE.DynamicDrawUsage);
    heroGeo.setAttribute('aR0', hA0); heroGeo.setAttribute('aR1', hA1); heroGeo.instanceCount = 0;
    const heroMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U },
      vertexShader: `${head}${VCOMMON}
        attribute float aPart; attribute float aGlass;
        varying vec3 vW; varying vec3 vL; varying vec3 vN; varying vec3 vNL; varying float vH; varying float vLB; varying float vOn; varying float vPart; varying float vGlass; varying float vBrk;
        void main(){
          float occ = slotOcc(); if (occ <= 0.0) { ${OFF} }
          float s = slotS(); vec2 P, T; routeAt(s, P, T);
          if (!inHero(P) || camInside(P, T)) { ${OFF} }
          float m = revealMask(P);
          float sc = smoothstep(0.0, 1.0, occ) * endFade(s) * smoothstep(0.02, 0.4, m) * quietK(P);
          if (sc <= 0.001) { ${OFF} }
          float h = carHash(1.0), hv = carHash(9.0);
          // proporční varianty: kompakt / sedan / vyšší kombi
          vec3 vs = hv < 0.35 ? vec3(0.98, 1.0, 0.90) : hv < 0.75 ? vec3(1.0, 0.97, 1.02) : vec3(1.03, 1.10, 1.06);
          vs *= vec3(1.0 + 0.03 * (h - 0.5), 1.0 + 0.03 * (carHash(2.0) - 0.5), 1.0 + 0.03 * (carHash(5.0) - 0.5));
          vec3 lp = position;
          vL = lp; vNL = normal;
          lp *= vs * sc;
          vec3 R = vec3(-T.y, 0.0, T.x), F = vec3(T.x, 0.0, T.y);
          vec3 w = vec3(P.x, 0.0, P.y) + R * lp.x + F * lp.z + vec3(0.0, lp.y, 0.0);
          vec3 nn = normal / vs; vN = normalize(R * nn.x + vec3(0.0, nn.y, 0.0) + F * nn.z);
          vW = w; vH = h; vLB = lampBrightness(aR1.x, aR1.y); vOn = lightsOn(P) * occ; vPart = aPart; vGlass = aGlass; vBrk = brakeK();
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `${head}${CAR_LENS_GLSL}
        varying vec3 vW; varying vec3 vL; varying vec3 vN; varying vec3 vNL; varying float vH; varying float vLB; varying float vOn; varying float vPart; varying float vGlass; varying float vBrk;
        void main(){
          if (vPart > 1.5) { gl_FragColor = vec4(applyFog(vec3(0.0015, 0.0013, 0.0012), vW), 1.0); return; }
          vec3 n = normalize(vN); vec3 V = normalize(uCamPos - vW);
          vec3 nl = normalize(vNL);
          // úzká rodina tlumených matných odstínů: grafit, chladná šeď, tmavě modrá, světlejší šeď
          vec3 paint = vH < 0.30 ? vec3(0.062, 0.066, 0.074) : vH < 0.55 ? vec3(0.105, 0.110, 0.120) : vH < 0.80 ? vec3(0.055, 0.066, 0.088) : vec3(0.128, 0.132, 0.140);
          float glass = vGlass;
          float well = carWell(vL, nl);
          paint *= mix(1.0, 1.55, uDaylight);                    // ve dne matná střední šeď (model z hlíny), v noci tmavá silueta
          vec3 alb = mix(paint, mix(vec3(0.008, 0.010, 0.013), vec3(0.030, 0.036, 0.046), uDaylight), glass);
          alb = mix(alb, vec3(0.006), well);
          alb *= mix(0.72, 1.0, smoothstep(0.24, 0.50, vL.y));
          float tyre = step(0.5, vPart);
          if (tyre > 0.5) alb = vec3(0.008) + vec3(0.025) * smoothstep(0.6, 0.9, abs(nl.x)) * (1.0 - smoothstep(0.13, 0.19, abs(vL.y - 0.32)));
          vec3 amber = ${v3(COL.light)};
          vec3 E = amber * vLB * (0.32 * max(n.y, 0.0) + 0.10) * (1.0 - uDaylight) + vec3(0.006, 0.008, 0.012) + vec3(0.62, 0.65, 0.72) * uDaylight * (0.50 + 0.50 * max(n.y, 0.0));
          vec3 col = alb * E * (1.0 - 0.6 * glass);
          // matný lak: jen slabý lesk; sklo o něco lesklejší
          vec3 rf = reflect(-V, n);
          float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
          float spec = pow(max(rf.y, 0.0), mix(8.0, 30.0, glass));
          float shine = (1.0 - max(well, tyre)) * mix(0.45, 1.1, glass);
          col += (amber * vLB * 0.35 * spec + uFogColor * 1.5 * (1.0 - uDaylight) + vec3(0.02, 0.023, 0.03) * uDaylight) * fres * shine;
          col += glass * (uFogColor * mix(0.3, 0.10, uDaylight) * smoothstep(-0.2, 0.6, rf.y) + amber * vLB * 0.05 * smoothstep(0.3, 0.95, rf.y));
          // kulaté měkké čočky: světlomety (ve dne jen slabě) a zdrženlivá koncová světla
          float dayK = mix(1.0, 0.06, uDaylight);
          col += vOn * (carHead(vL, nl) * 3.5 + carHeadGlow(vL, nl) * 0.5) * ${v3(COL.headlight)} * dayK;
          col += vOn * carTail(vL, nl) * ${v3(COL.taillight)} * (1.4 + 1.8 * vBrk) * mix(1.0, 0.12, uDaylight);
          col += revealFront(vW.xz) * ${v3(COL.data)} * 1.2;
          gl_FragColor = vec4(applyFog(col, vW), 1.0);
        }`,
    });
    const hero = new THREE.Mesh(heroGeo, heroMat); hero.frustumCulled = false; hero.renderOrder = 0; hero.name = 'traffic-hero';

    // ================= 2) světla (2 sprity / auto: pár předních + pár zadních) =================
    const lq = [];
    for (const side of [0, 1]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lq.push(x, y, side);
    const li = []; for (let q = 0; q < 2; q++) { const b = q * 4; li.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const lightGeo = new THREE.InstancedBufferGeometry();
    lightGeo.setAttribute('position', new THREE.Float32BufferAttribute(lq, 3)); lightGeo.setIndex(li);
    lightGeo.setAttribute('aR0', A0); lightGeo.setAttribute('aR1', A1); lightGeo.setAttribute('aKeep', AK); lightGeo.instanceCount = N;
    const lightMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `${head}${VCOMMON}
        attribute float aKeep;
        varying vec2 vQ; varying float vSep; varying vec3 vCol; varying float vSig;
        void main(){
          if (aKeep < 0.5) { ${OFF} }
          float occ = slotOcc(); if (occ <= 0.0) { ${OFF} }
          float s = slotS(); vec2 P, T; routeAt(s, P, T);
          float on = lightsOn(P) * occ * endFade(s) * quietK(P);
          if (on <= 0.001 || inHero(P)) { ${OFF} }              // zblízka svítí tvarovaná světla hero modelu (záři dá bloom)
          float rear = position.z;
          vec3 F = vec3(T.x, 0.0, T.y), R = vec3(-T.y, 0.0, T.x);
          float len = 0.92 + 0.16 * carHash(5.0);
          vec3 c = vec3(P.x, mix(0.60, 0.70, rear), P.y) + F * (rear > 0.5 ? -2.24 : 2.26) * len;
          vec3 V = uCamPos - c; float d = length(V); V /= d;
          vec3 Rp = R - V * dot(R, V); float rl = length(Rp);
          vec3 A1 = rl > 1e-3 ? Rp / rl : normalize(cross(V, vec3(0.0, 1.0, 0.0)));
          vec3 A2 = normalize(cross(V, A1));
          float mpp = mPerPx(d);
          // šířka záře v PIXELECH sevřená zdola i shora (žádné obří skvrny u kamery): 1.2 … 3.5 px při 1080p
          float rs = uResolution.y / 1080.0;
          float sig = clamp(0.07, 0.9 * rs * mpp, 2.2 * rs * mpp);   // menší záře: vzdálená kolona = oddělené páry bodů
          float sep = mix(0.66, 0.70, rear) * rl;
          vec2 ext = vec2(sep + 3.0 * sig, 3.0 * sig);
          vec3 w = c + A1 * position.x * ext.x + A2 * position.y * ext.y + V * 0.3;
          // směrovost: světlomety svítí dopředu, koncová světla dozadu (s podlahou, aby šly číst ze vzduchu)
          float fd = dot(F, V);
          float energy = clamp(pow(0.07 / sig, 2.0), 0.15, 1.0); // drobné vzdálené body: zachovat energii (s podlahou), zblízka nepřidávat
          float brake = rear > 0.5 ? 1.0 + 1.3 * brakeK() : 1.0;
          vec3 col = rear > 0.5 ? ${v3(COL.taillight)} * 2.2 * brake * mix(1.0, 0.4, uDaylight) : ${v3(COL.headlight)} * 9.0 * mix(1.0, 0.35, uDaylight);
          // hustý provoz z výšky: překrývající se světla tlumit (vypadá rušně, ne přepáleně)
          float air = smoothstep(25.0, 250.0, uCamPos.y);
          float dens = mix(1.0, 1.0 / (1.0 + 1.6 * roadDens()), air);
          float dirv = rear > 0.5 ? mix(mix(0.1, 0.35, air), 1.0, smoothstep(-0.3, 0.9, -fd)) : mix(mix(0.0, 0.22, air), 1.0, smoothstep(-0.2, 0.95, fd));
          float near = smoothstep(4.0, 11.0, d);                 // auto těsně pod kamerou nezáří přes celý obraz
          vCol = col * mix(1.0, 0.22, uDaylight) * dirv * energy * on * dens * near * fogTransmit(c) * mix(0.4, 1.0, smoothstep(0.03, 0.3, V.y));   // při tečném pohledu se auta na obrazovce slévají
          vQ = position.xy * ext; vSep = sep; vSig = sig;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vQ; varying float vSep; varying vec3 vCol; varying float vSig;
        void main(){
          vec2 a = vQ - vec2(vSep, 0.0), b = vQ + vec2(vSep, 0.0);
          float k = 0.5 / (vSig * vSig);
          float g = exp(-dot(a, a) * k) + exp(-dot(b, b) * k);
          float halo = 0.012 * (exp(-sqrt(dot(a, a)) / (vSig * 1.2)) + exp(-sqrt(dot(b, b)) / (vSig * 1.2)));
          gl_FragColor = vec4(vCol * (g + halo), 1.0);
        }`,
    });
    const lights = new THREE.Mesh(lightGeo, lightMat); lights.frustumCulled = false; lights.renderOrder = 11; lights.name = 'traffic-lights';

    // ================= 3) kužel světlometů na vozovce =================
    // pruh o 6 segmentech, každý řez vzorkuje trasu před autem → kužel sleduje zatáčky; jen pro hero auta u kamery
    const bp2 = [], bi2 = [], NB = 6;
    for (let j = 0; j <= NB; j++) { bp2.push(j / NB, -1, 0, j / NB, 1, 0); if (j < NB) { const b = j * 2; bi2.push(b, b + 1, b + 3, b, b + 3, b + 2); } }
    const beamGeo = new THREE.InstancedBufferGeometry();
    beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(bp2, 3)); beamGeo.setIndex(bi2);
    beamGeo.setAttribute('aR0', hA0); beamGeo.setAttribute('aR1', hA1); beamGeo.instanceCount = 0;
    const beamMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16,
      vertexShader: `${head}${VCOMMON}
        varying vec2 vUV; varying float vB; varying vec3 vW;
        void main(){
          float occ = slotOcc(); if (occ <= 0.0) { ${OFF} }
          float s = slotS(); vec2 P, T; routeAt(s, P, T);
          float on = lightsOn(P) * occ * endFade(s) * (1.0 - smoothstep(0.0, 0.3, uTrails)) * quietK(P);
          if (on <= 0.001) { ${OFF} }
          if (!inHero(P) || camInside(P, T)) { ${OFF} }
          on *= smoothstep(2.5, 7.0, distance(P, uCamPos.xz));   // kužel auta těsně u objektivu nezalije půl obrazu
          float u = position.x;
          vec2 Pu, Tu; routeAt(min(s + 2.0 + u * 22.0, aR0.z - 0.5), Pu, Tu);
          vec3 R = vec3(-Tu.y, 0.0, Tu.x);
          vec3 w = vec3(Pu.x, 0.13, Pu.y) + R * position.y * (0.9 + u * 3.0);
          vUV = position.xy; vB = on; vW = w;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `${head}
        varying vec2 vUV; varying float vB; varying vec3 vW;
        void main(){
          float u = sat(vUV.x), v = clamp(vUV.y, -1.0, 1.0);
          float a = smoothstep(0.0, 0.12, u) * pow(max(1.0 - u, 0.0), 1.8) * pow(max(1.0 - v * v, 0.0), 1.6);
          a *= 0.75 + 0.25 * (exp(-pow((v - 0.45) * 3.0, 2.0)) + exp(-pow((v + 0.45) * 3.0, 2.0)));
          gl_FragColor = vec4(${v3(COL.headlight)} * 0.17 * a * vB * mix(1.0, 0.08, uDaylight) * fogTransmit(vW), 1.0);
        }`,
    });
    const beams = new THREE.Mesh(beamGeo, beamMat); beams.frustumCulled = false; beams.renderOrder = 5; beams.name = 'traffic-beams';

    // ================= 3b) měkký kontaktní stín pod blízkými auty (ukotví auto na vozovce) =================
    const shGeo = new THREE.InstancedBufferGeometry();
    shGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); shGeo.setIndex([0, 2, 1, 0, 3, 2]);
    shGeo.setAttribute('aR0', hA0); shGeo.setAttribute('aR1', hA1); shGeo.instanceCount = 0;
    const shMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16,
      vertexShader: `${head}${VCOMMON}
        varying vec2 vQ; varying float vA;
        void main(){
          float occ = slotOcc(); if (occ <= 0.0) { ${OFF} }
          float s = slotS(); vec2 P, T; routeAt(s, P, T);
          if (!inHero(P) || camInside(P, T)) { ${OFF} }
          float sc = smoothstep(0.0, 1.0, occ) * endFade(s) * smoothstep(0.02, 0.4, revealMask(P)) * quietK(P);
          if (sc <= 0.001) { ${OFF} }
          vec3 R = vec3(-T.y, 0.0, T.x), F = vec3(T.x, 0.0, T.y);
          vQ = position.xz * vec2(1.60, 3.05); vA = sc;
          vec3 w = vec3(P.x, 0.125, P.y) + R * vQ.x + F * vQ.y;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `${head}
        varying vec2 vQ; varying float vA;
        void main(){
          float d = length(max(abs(vQ) - vec2(0.60, 1.80), 0.0));     // vzdálenost od půdorysu auta (m)
          float a = 1.0 - smoothstep(0.0, 0.70, d); a *= a;
          a *= mix(0.50, 0.78, uDaylight) * vA;                       // zatažený den: měkký tmavý stín; v noci slabší
          if (a < 0.004) discard;
          gl_FragColor = vec4(0.0, 0.0, 0.0, a);
        }`,
    });
    const shadows = new THREE.Mesh(shGeo, shMat); shadows.frustumCulled = false; shadows.renderOrder = 4; shadows.name = 'traffic-shadows';

    // ================= 4) světelné stopy (dlouhá expozice) =================
    const tp = [], ti = [];
    for (let j = 0; j <= NSEG; j++) { tp.push(j / NSEG, -1, 0, j / NSEG, 1, 0); if (j < NSEG) { const b = j * 2; ti.push(b, b + 1, b + 3, b, b + 3, b + 2); } }
    const trailGeo = new THREE.InstancedBufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); trailGeo.setIndex(ti);
    trailGeo.setAttribute('aR0', A0); trailGeo.setAttribute('aR1', A1); trailGeo.instanceCount = N;
    // refl = 1: tatáž stopa jako měkký odlesk na mokré vozovce (pás ležící na silnici) → „řeka světel“ i z nízké kamery
    const trailMatFor = (refl) => new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `${head}${VCOMMON}
        varying float vV; varying vec3 vCol; varying float vU;
        void main(){
          float occ = slotOcc(); if (occ <= 0.0) { ${OFF} }
          float s = slotS();
          float u = position.x;
          float sj = s - u * uTrailLen;
          float valid = step(0.0, sj);
          sj = max(sj, 0.0);
          vec2 P, T; routeAt(sj, P, T);
          vec3 c = vec3(P.x, ${refl ? '0.11' : '0.66'}, P.y);
          vec3 F = vec3(T.x, 0.0, T.y);
          vec3 V = uCamPos - c; float d = length(V); V /= d;
          vec3 side = cross(F, V); float sl = length(side); side = sl > 1e-3 ? side / sl : vec3(-T.y, 0.0, T.x);
          ${refl ? 'side = vec3(-T.y, 0.0, T.x);' : ''}
          float hc = max(0.22, 1.0 * mPerPx(d));                // šířka jádra stopy
          float hw0 = ${refl ? 'max(1.1, 1.5 * mPerPx(d))' : 'max(0.55, 2.4 * mPerPx(d))'};   // čtverec i s měkkou září kolem jádra
          // zúžené konce: krátký náběh u hlavy, dlouhé dohasínání k ocasu
          float taper = smoothstep(0.0, 0.05, u) * pow(1.0 - u, 0.6) + (1.0 - step(0.001, u)) * 0.35;
          float hw = hw0 * max(taper, 0.12);
          vec3 w = c + side * position.y * hw;
          float b = occ * endFade(sj) * valid * lightsOn(P) * quietK(P) * pow(1.0 - u, 1.6) * smoothstep(0.0, 0.25, uTrails) * smoothstep(0.0, 0.125, u);
          float fd = clamp(dot(F, V) / max(length(V.xz), 0.3), -1.0, 1.0);   // proti kameře teple bílé, od kamery jen jemně načervenalé
          vec3 col = ${v3(COL.headlight)} * 2.0 * mix(0.45, 1.0, smoothstep(-0.15, 0.6, fd)) + ${v3(COL.taillight)} * 0.7 * smoothstep(-0.15, 0.6, -fd);
          col *= ${refl ? '1.0' : 'clamp(0.35 / hc, 0.22, 1.0)'};                  // tenké vzdálené stopy nepřepálit
          col /= 1.0 + 1.8 * roadDens();                         // hustý tah: překryv stop drží pod jasem lamp
          col *= mix(1.0, 0.16, uDaylight);                      // ve dne jen jemný souvislý proud (žádné bílé záblesky v poledne)
          ${refl ? 'col *= 0.14 * (1.0 + 1.5 * (1.0 - smoothstep(2.0, 20.0, d))) * smoothstep(3.0, 9.0, d) * mix(1.0, 0.35, uDaylight);   // odlesk: slabý; těsně u objektivu ne (tvrdý okraj pásu)' : 'col *= (1.0 + 0.6 * (1.0 - uDaylight) * (1.0 - smoothstep(3.0, 25.0, d))) * mix(1.0, 0.35, uDaylight * (1.0 - smoothstep(3.0, 14.0, d)));      // zblízka plnější proud (ve dne naopak tlumený)'}
          vCol = col * b * ${refl ? 'smoothstep(0.0, 0.2, u) * ' : ''}fogTransmit(c) * ${refl ? '1.0' : 'mix(0.4, 1.0, smoothstep(0.03, 0.3, V.y))'}; vV = position.y; vU = u;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `
        varying float vV; varying vec3 vCol; varying float vU;
        void main(){ float a = ${refl ? 'max(exp(-vV * vV * 3.0) - 0.0498, 0.0) * 1.05' : 'exp(-vV * vV * 22.0) * 1.1 + 0.22 * max(exp(-vV * vV * 3.5) - 0.0302, 0.0)'}; gl_FragColor = vec4(vCol * a, 1.0); }`,
    });
    const trails = new THREE.Mesh(trailGeo, trailMatFor(false)); trails.frustumCulled = false; trails.renderOrder = 11; trails.name = 'traffic-trails';
    const trailsR = new THREE.Mesh(trailGeo, trailMatFor(true)); trailsR.frustumCulled = false; trailsR.renderOrder = 5; trailsR.name = 'traffic-trails-wet';

    const group = new THREE.Group(); group.name = 'traffic';
    group.add(body, hero, shadows, beams, lights, trails, trailsR); ctx.scene.add(group);
    const geos = [bodyGeo, lightGeo, trailGeo];
    const heroX = new Float32Array(HMAX), heroZ = new Float32Array(HMAX);
    const HERO_R = 120;                              // poloměr detailních aut kolem kamery [m]

    // počet instancí, které mohou být obsazené (pole je seřazené podle hashe) → noc = levná
    const upper = (x) => { let lo = 0, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; if (hSorted[m] < x) lo = m + 1; else hi = m; } return lo; };

    return {
      group, slots: N,
      update(p) {
        const clk = p.trafficClock || 0, hi = Math.floor(clk / 64) * 64;
        U.uClkHi.value = hi; U.uClkLo.value = clk - hi;
        const tr = util.clamp(p.trails || 0);
        U.uTrails.value = tr; U.uTrailLen.value = 120 * tr;
        U.uQuiet.value = util.clamp(p.quiet || 0);
        const traffic = p.traffic ?? 1;
        let maxI = 0;
        if (traffic > 0) for (const [c, s] of routeMeta) { const I = model.trafficIntensity(c, s, p.simHour) * CLASS_SCALE[c]; if (I > maxI) maxI = I; }
        maxI *= traffic * (0.32 + 0.68 * util.smooth((model.weekProfile(p.simHour) - 0.04) / 0.36));
        const count = Math.min(N, upper(maxI + 0.02) + 8);
        for (const g of geos) g.instanceCount = count;
        // výběr hero aut (čistá funkce p): kamera nízko nad ulicí → sloty do HERO_R (+rezerva) dostanou detailní model
        const cp = p.cam && p.cam.pos;
        let nH = 0;
        // rozestup ve frontě: trasy se na společných úsecích překrývají → deterministický prostorový hash (buňky 7 m);
        // obsazený slot s nižším indexem (pořadí podle hashe) má přednost, další auto téhož směru blíž než DEDUP se skryje
        const DEDUP = 7.0, D2 = DEDUP * DEDUP;
        const cells = new Map();
        const nk = 0.32 + 0.68 * util.smooth((model.weekProfile(p.simHour) - 0.04) / 0.36);
        const doHero = !!(cp && cp[1] < 90 && tr < 0.99 && traffic > 0 && p.reveal >= 0);
        const R2 = (HERO_R + 14) * (HERO_R + 14), hx = heroX, hz = heroZ, ha0 = hA0.array, ha1 = hA1.array;
        const iCache = new Map();
        for (let i = 0; i < count; i++) {
          keepArr[i] = 1;
          if (tr >= 0.99 || traffic <= 0) continue;
          const i4 = i * 4, L = a0[i4 + 2], v = a0[i4 + 3];
          const c = a1[i4], rs = a1[i4 + 1];
          const ik = c * 1e6 + rs;
          let I = iCache.get(ik);
          if (I === undefined) { I = model.trafficIntensity(c, rs, p.simHour) * traffic * CLASS_SCALE[c] * nk; iCache.set(ik, I); }
          if (I - a1[i4 + 3] <= 0) continue;                   // prázdný slot nic neblokuje
          const sp = (a1[i4 + 2] + ((v * hi) % L) + v * (clk - hi)) % L;
          const r = routes[slotRi[i]].p, n = r.length / 2;
          const f = Math.min(Math.max(sp * 0.2, 0), n - 1.001), k = Math.floor(f), fr = f - k;
          const x = r[2 * k] + (r[2 * k + 2] - r[2 * k]) * fr, z = r[2 * k + 1] + (r[2 * k + 3] - r[2 * k + 1]) * fr;
          let tx = r[2 * k + 2] - r[2 * k], tz = r[2 * k + 3] - r[2 * k + 1]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
          const cx = Math.floor(x / DEDUP), cz = Math.floor(z / DEDUP);
          let clash = false;
          for (let ox = -1; ox <= 1 && !clash; ox++) for (let oz = -1; oz <= 1 && !clash; oz++) {
            const lst = cells.get((cx + ox) * 65536 + (cz + oz));
            if (lst) for (let j = 0; j < lst.length; j += 4) {
              const ex = lst[j] - x, ez = lst[j + 1] - z;
              if (ex * ex + ez * ez < D2 && lst[j + 2] * tx + lst[j + 3] * tz > 0.3) { clash = true; break; }   // jen stejný směr (protisměr zůstává)
            }
          }
          if (clash) { keepArr[i] = 0; continue; }
          const key = cx * 65536 + cz; let lst = cells.get(key); if (!lst) cells.set(key, lst = []); lst.push(x, z, tx, tz);
          if (doHero && nH < HMAX) {
            const dx = x - cp[0], dz = z - cp[2];
            if (dx * dx + dz * dz < R2) { hx[nH] = x; hz[nH] = z; for (let q = 0; q < 4; q++) { ha0[nH * 4 + q] = a0[i4 + q]; ha1[nH * 4 + q] = a1[i4 + q]; } nH++; }
          }
        }
        AK.needsUpdate = true;
        if (nH) { hA0.needsUpdate = true; hA1.needsUpdate = true; }
        U.uHeroR.value = nH > 0 || (cp && cp[1] < 90) ? HERO_R : 0;
        heroGeo.instanceCount = nH; beamGeo.instanceCount = nH; shGeo.instanceCount = nH;
        const any = traffic > 0 && count > 0 && p.reveal >= 0;
        group.visible = any;
        body.visible = any && tr < 0.99;
        hero.visible = any && nH > 0; shadows.visible = hero.visible;
        beams.visible = any && nH > 0 && tr < 0.3;
        trails.visible = any && tr > 0.001;
        trailsR.visible = trails.visible;
      },
    };
  },
};
