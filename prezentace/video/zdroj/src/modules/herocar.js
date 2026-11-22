// Jedno scénované auto pro krok 3 („Jedno auto.“): výchozí jede bližším pruhem třídy 17. listopadu (v = −2,2) k jihozápadu.
// Parametry: p.heroCarU (souřadnice u středu auta; undefined/NaN = skryto), p.heroCarOn (0..1 prolnutí),
//   p.heroCarV (příčná poloha pruhu v [m], výchozí −2,2), p.heroCarDir (+1 = jede k +u, −1 = k −u, výchozí −1).
// Scénu svítí jen skutečné světlomety auta: update plní globální G.uCarA/uCarB a každý povrchový shader přičte
// albedo * carLight(w, n) (glsl.js). Žádný celoplošný závoj ani změna expozice.
// Kreslí: měkký „modelový“ vůz, měkký stín pod autem, zrcadlový odlesk světel na mokrém asfaltu, dva objemové kužele
// v mlze, čočky světlometů se skromnou září (roste jen zblízka, když svazek míří do objektivu) a tlumená koncová světla.
// Vše je čistá funkce p (poloha auta = heroCarU, kamera = p.cam), žádný stav mezi snímky.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Měkká „hračková“ karoserie (sdílí ji i traffic.js pro blízká auta): loft superelips podél délky auta,
// zaoblený nos a záď, kabina se zúžením (tumblehome), plynulá střecha. Rozměr ≈ 4,4 × 1,8 × 1,45 m, +z dopředu.
// Atributy: position, normal (hladké), aPart (0 karoserie, 1 pneumatika, 2 kontaktní stín), aGlass (0..1 měkký pás skel).
export function softCarGeometry(THREE) {
  const P = [], N = [], PA = [], GL = [], I = [];
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const NZ = 96, NA = 48, HL = 2.2, HW = 0.9, Y0 = 0.18;
  const WZ = 1.30, WX = 0.775, WR = 0.32, WW = 0.22;                     // kola: rozvor 2,6 m, rozchod 1,55 m
  const cab = (z) => sm(1.22, 0.40, z) * sm(-1.78, -1.05, z);              // kabina (0..1) – kratší než karoserie (kapota + kufr)
  const beltY = (z) => 0.86 + 0.05 * sm(1.6, -1.6, z);                   // linie oken
  // nekabinová výška: kapota klesá k nosu (0,80), kufr mírně výš (0,92)
  const deckY = (z) => z > 0 ? 0.92 - 0.12 * sm(0.9, 2.2, z) : 0.93 - 0.03 * sm(-1.6, -2.2, z);
  const topY = (z) => deckY(z) + (1.45 - deckY(z)) * cab(z);
  const base = P.length;
  for (let i = 0; i <= NZ; i++) {
    const s = -1 + 2 * i / NZ, t = Math.sin(s * Math.PI / 2);          // hustší řezy u nosu a zádi
    const z = t * HL, at = Math.abs(t);
    const ek = Math.pow(Math.max(0, 1 - Math.pow(at, 7.0)), 1 / 7.0);   // zaoblení konců (spíš kvádr s měkkými rohy)
    const y1 = topY(z);
    const yb = Y0 + 0.22 * (1 - ek), yt = y1 - 0.20 * (1 - ek);          // konce: spodek se zvedá jen trochu (žádné „vejce“)
    const mid = 0.5 * (yb + yt), hh = 0.5 * (yt - yb);
    const by = beltY(z);
    for (let j = 0; j < NA; j++) {
      const a = j / NA * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const ex = sn < 0 ? 2 / 12 : 2 / 5.5;                                // superelipsa: spodek téměř rovný (práh nízko u vozovky), horní hrany měkké
      let x = HW * Math.sign(c) * Math.pow(Math.abs(c), ex);
      let y = hh * Math.sign(sn) * Math.pow(Math.abs(sn), ex);
      let yy = mid + y;
      x *= ek * (1 - 0.26 * sm(by - 0.04, y1 + 0.02, yy) * cab(z));      // zúžení kabiny
      // podběhy kol: bok se v kruhu kolem kola měkce vtlačí dovnitř → pneumatika sedí v tmavém oblouku
      const dA = Math.min(Math.hypot(z - WZ, yy - 0.26), Math.hypot(z + WZ, yy - 0.26));
      const kA = (1 - sm(0.34, 0.46, dA)) * sm(0.6, 0.85, Math.abs(x));
      x = x + (Math.sign(x) * Math.min(Math.abs(x), 0.865) - x) * kA;     // jen mělké vybrání: pneumatika lícuje s bokem, žádná hluboká dutina s ostrými hranami
      P.push(x, yy, z * (0.985 + 0.015 * ek));
      PA.push(0);
      GL.push(sm(by + 0.02, by + 0.09, yy) * (1 - sm(y1 - 0.13, y1 - 0.06, yy)) * sm(0.25, 0.6, cab(z)));
    }
  }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) {
    const a = base / 3 + i * NA + j, b = base / 3 + i * NA + (j + 1) % NA, c = a + NA, d = b + NA;
    I.push(a, c, b, b, c, d);
  }
  const tmp = new THREE.BufferGeometry();
  tmp.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tmp.setIndex(I.slice()); tmp.computeVertexNormals();
  const tn = tmp.getAttribute('normal').array;
  const mi = (NZ >> 1) * NA * 3;                                          // řez uprostřed, j = 0 → bod na boku +x
  const flip = tn[mi] < 0 ? -1 : 1;                                       // normály ven bez ohledu na pořadí vrcholů
  for (let k = 0; k < tn.length; k++) N.push(tn[k] * flip);
  // pořadí vrcholů musí souhlasit s vnější normálou – jinak se kreslí vnitřní odvrácená strana karoserie (auto pak vypadá průsvitně)
  if (flip < 0) for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; }
  // kola: válce (pneumatika s měkce zaobleným okrajem)
  const addWheel = (xc, zc) => {
    const R = WR, Wd = WW, NS = 28, NR = 6, b0 = P.length / 3;
    for (let r = 0; r <= NR; r++) {
      const u = r / NR, xr = (u - 0.5) * Wd, rr = R * (1 - 0.18 * Math.pow(Math.abs(2 * u - 1), 3));
      for (let k = 0; k < NS; k++) {
        const a = k / NS * Math.PI * 2, cy = Math.cos(a), sz = Math.sin(a);
        P.push(xc + xr, R + rr * cy, zc + rr * sz);
        const nx = (2 * u - 1) * 0.8; const l = Math.hypot(nx, 1);
        N.push(Math.sign(xc) * nx / l, cy / l, sz / l); PA.push(1); GL.push(0);
      }
    }
    for (let r = 0; r < NR; r++) for (let k = 0; k < NS; k++) {
      const a = b0 + r * NS + k, b = b0 + r * NS + (k + 1) % NS; I.push(a, b, a + NS, b, b + NS, a + NS);
    }
  };
  for (const [x, z] of [[-WX, WZ], [WX, WZ], [-WX, -WZ], [WX, -WZ]]) addWheel(x, z);
  // kontaktní stín: elipsa těsně nad vozovkou (pod autem)
  const c0 = P.length / 3; P.push(0, 0.06, 0); N.push(0, 1, 0); PA.push(2); GL.push(0);
  for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; P.push(Math.cos(a) * 0.86, 0.06, Math.sin(a) * 2.15); N.push(0, 1, 0); PA.push(2); GL.push(0); }
  for (let k = 0; k < 32; k++) I.push(c0, c0 + 1 + (k + 1) % 32, c0 + 1 + k);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(PA, 1));
  g.setAttribute('aGlass', new THREE.Float32BufferAttribute(GL, 1));
  g.setIndex(I);
  return g;
}
// GLSL: měkké kulaté čočky světel v lokálních souřadnicích auta (l = poloha, nl = lokální normála)
export const CAR_LENS_GLSL = /* glsl */`
  float carHead(vec3 l, vec3 nl){ vec2 q = vec2(abs(l.x) - 0.62, l.y - 0.64); return (1.0 - smoothstep(0.05, 0.095, length(q))) * smoothstep(0.25, 0.6, nl.z) * step(1.6, l.z); }
  float carHeadGlow(vec3 l, vec3 nl){ vec2 q = vec2(abs(l.x) - 0.62, l.y - 0.64); return exp(-dot(q, q) / 0.02) * smoothstep(0.1, 0.6, nl.z) * step(1.6, l.z); }
  float carTail(vec3 l, vec3 nl){ vec2 q = vec2((abs(l.x) - 0.66) * 0.7, l.y - 0.72); return (1.0 - smoothstep(0.04, 0.085, length(q))) * smoothstep(0.25, 0.6, -nl.z) * step(l.z, -1.6); }
  // tmavý podběh kola (měkký kruh kolem os kol na bocích)
  float carWell(vec3 l, vec3 nl){ return (1.0 - smoothstep(0.36, 0.44, min(length(vec2(l.z - 1.30, l.y - 0.26)), length(vec2(l.z + 1.30, l.y - 0.26))))) * smoothstep(0.4, 0.75, abs(nl.x)); }
`;

const LANE_V = -2.2;
const HL_X = 0.62, HL_Y = 0.64, HL_Z = 2.12;     // světlomety v souřadnicích auta (z dopředu)
const TL_X = 0.66, TL_Y = 0.72, TL_Z = -2.16;    // koncová světla

export default {
  name: 'herocar',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const v3 = (a) => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
    const A = C.FAK.axisA, D = C.FAK.dir, R = C.FAK.right;
    const F = [-D[0], -D[1]];                        // směr jízdy (výchozí k jihozápadu; update ho mění podle p.heroCarDir)

    const root = new THREE.Group(); root.name = 'herocar'; ctx.scene.add(root);
    const car = new THREE.Group(); root.add(car);    // lokální: +z dopředu, +x vpravo? (znaménko nevadí, auto je souměrné)

    const U = {
      uOn: { value: 0 },          // prolnutí
      uHL: { value: 0 },          // svit světlometů (0..1)
      uPaint: { value: 0 },       // S1: světlejší lak (0 = tmavá šeď, 1 = světlá stříbrná), ať je auto zblízka čitelné
      uSpill: { value: 0 },       // zesílení odlesku na mokré vozovce, když světla míří do objektivu
      uCarPos: { value: new THREE.Vector3() },
      uCarF: { value: new THREE.Vector3(F[0], 0, F[1]) },
    };

    // ---------- karoserie: měkké zaoblené kvádry ----------
    const bodyMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U },
      vertexShader: `${head}
        attribute float aPart; attribute float aGlass;
        varying vec3 vW; varying vec3 vN; varying vec3 vL; varying vec3 vNL; varying float vPart; varying float vGlass;
        void main(){ vL = position; vNL = normal; vPart = aPart; vGlass = aGlass; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${head}${CAR_LENS_GLSL}
        uniform float uOn; uniform float uHL; uniform float uPaint;
        varying vec3 vW; varying vec3 vN; varying vec3 vL; varying vec3 vNL; varying float vPart; varying float vGlass;
        void main(){
          if (vPart > 1.5) { gl_FragColor = vec4(applyFog(vec3(0.0012), vW), 1.0); return; }
          vec3 n = normalize(vN); vec3 V = normalize(uCamPos - vW);
          vec3 nl = normalize(vNL);
          // matný „modelový“ lak: tmavá chladná šeď; měkký tmavší pás skel; podběhy kol tmavší
          vec3 paint = mix(vec3(0.085, 0.090, 0.102), vec3(0.34, 0.35, 0.37), uPaint);
          float glass = vGlass;
          float well = carWell(vL, nl);
          vec3 alb = mix(paint, vec3(0.010, 0.012, 0.016), glass);
          alb = mix(alb, vec3(0.006), well);
          alb *= mix(0.6, 1.0, smoothstep(0.30, 0.48, vL.y));
          if (vPart > 0.5) alb = vec3(0.008) + vec3(0.02) * smoothstep(0.6, 0.9, abs(nl.x)) * (1.0 - smoothstep(0.14, 0.2, length(vec2(vL.y - 0.32, 0.0))));
          vec3 amber = ${v3(C.COL.light)};
          vec3 E = amber * (0.10 + 0.22 * max(n.y, 0.0)) * uLampsOn * (1.0 - uDaylight) + vec3(0.010, 0.013, 0.022) * (0.6 + 0.4 * n.y)
                 + vec3(0.9, 0.92, 0.95) * uDaylight * (0.45 + 0.4 * max(n.y, 0.0));
          vec3 col = alb * E;
          float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
          vec3 rf = reflect(-V, n);
          col += (amber * 0.22 * pow(max(rf.y, 0.0), mix(10.0, 30.0, glass)) * uLampsOn + uFogColor * 1.4 * (1.0 - 0.94 * uDaylight)) * fres * mix(0.6, 1.2, glass) * (1.0 - step(0.5, vPart));
          // kulaté čočky: světlomety (teplá bílá, měkký přechod) a tlumená koncová světla
          col += (carHead(vL, nl) * 3.0 + carHeadGlow(vL, nl) * 0.6) * ${v3(C.COL.headlight)} * uHL;
          col += carTail(vL, nl) * ${v3(C.COL.taillight)} * 1.2 * uOn;
          gl_FragColor = vec4(applyFog(col, vW), 1.0);
        }`,
    });
    const bodyMesh = new THREE.Mesh(softCarGeometry(THREE), bodyMat); bodyMesh.frustumCulled = false; car.add(bodyMesh);

    // ---------- měkký stín pod autem ----------
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uOn; varying vec2 vUv; void main(){ vec2 q = (vUv - 0.5) * vec2(3.4 / 1.9, 6.0 / 4.6) * 2.0;
        float d = length(max(abs(q) - vec2(0.55, 0.7), 0.0)); float a = (1.0 - smoothstep(0.0, 0.55, d)) * 0.82 * uOn; gl_FragColor = vec4(0.0, 0.0, 0.0, a); }`,
    }));
    shadow.position.y = 0.13; shadow.renderOrder = 4; shadow.frustumCulled = false; car.add(shadow);

    // ---------- kužel světlometů na vozovce (+ odlesk na mokrém asfaltu) ----------
    // plocha v lokálních souřadnicích auta, před autem 0..40 m
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16,
      vertexShader: `${head} varying vec3 vW; varying vec2 vQ;
        void main(){ vec3 p = position; vQ = vec2(p.x * 22.0, (p.z + 0.5) * 42.0); vec3 lp = vec3(vQ.x, 0.12, ${HL_Z.toFixed(2)} + vQ.y);
          vec4 w = modelMatrix * vec4(lp, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${head} uniform float uHL; uniform float uSpill; uniform vec3 uCarPos; uniform vec3 uCarF; varying vec3 vW; varying vec2 vQ;
        void main(){
          float z = vQ.y, x = vQ.x;
          float spread = 0.9 + z * 0.30;                                   // kužel se rozevírá
          float across = exp(-pow(x / spread, 2.0) * 1.6);
          float along = smoothstep(0.0, 2.5, z) * exp(-z / 13.0) / (1.0 + z * 0.04);
          float pool = across * along;
          // odlesk na mokrém asfaltu: protáhlá stopa od světel k divákovi (zrcadlový bod pod světlem)
          vec3 toC = uCamPos - vW; vec3 Vd = normalize(toC);
          vec3 hl = uCarPos + uCarF * ${HL_Z.toFixed(2)} + vec3(0.0, ${HL_Y.toFixed(2)}, 0.0);
          vec3 Lm = normalize(hl - vW); vec3 H = normalize(Lm + Vd);
          float spec = pow(max(H.y, 0.0), 900.0) * 6.0;
          // v okamžiku oslnění se světlo rozlije po mokré vozovce (širší a jasnější louže, silnější odlesk k divákovi)
          // (rozptýlené světlo na vozovce kreslí povrchové shadery přes carLight(); tady jen zrcadlový odlesk na mokrém asfaltu)
          vec3 c = ${v3(C.COL.headlight)} * (spec * (1.0 + 1.0 * uSpill) * smoothstep(0.0, 1.5, z) * smoothstep(0.0, 0.25, pool + 0.02)) * uHL;
          gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
        }`,
    }));
    beam.renderOrder = 6; beam.frustumCulled = false; car.add(beam);

    // ---------- objemový kužel v mlze (dva měkké kužely z čela) ----------
    const coneGeo = new THREE.ConeGeometry(4.2, 18, 24, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 9);   // špička u světla, otevírá se dopředu (+z)
    const coneMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `${head} varying vec3 vW; varying vec3 vN; varying float vZ;
        void main(){ vZ = position.z; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${head} uniform float uHL; varying vec3 vW; varying vec3 vN; varying float vZ;
        void main(){ vec3 V = normalize(uCamPos - vW); float edge = abs(dot(normalize(vN), V));
          float a = pow(edge, 2.2) * exp(-vZ / 6.0) * smoothstep(0.0, 1.2, vZ) * smoothstep(0.0, 1.5, uCamPos.y - vW.y + 2.0);
          gl_FragColor = vec4(${v3(C.COL.headlight)} * 0.045 * a * uHL * fogTransmit(vW), 1.0); }`,
    });
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(coneGeo, coneMat); c.position.set(sx * HL_X, HL_Y, HL_Z); c.rotation.x = 0.06; c.renderOrder = 15; c.frustumCulled = false; car.add(c); }

    // ---------- sprity světel (světlomety, koncová světla) – světové billboardy s pixelovou podlahou ----------
    const spriteMat = (col, isHead) => new THREE.ShaderMaterial({
      uniforms: { ...G, ...U, uI: { value: 0 }, uHalo: { value: 0 }, uLocal: { value: new THREE.Vector3() } },
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `${head} uniform vec3 uLocal; uniform float uHalo; varying vec2 vQ; varying float vSig; varying float vR; varying vec3 vC;
        void main(){
          vec3 c = (modelMatrix * vec4(uLocal, 1.0)).xyz; vC = c;
          vec3 V = uCamPos - c; float d = length(V); V /= d;
          vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), V)); vec3 Y = cross(V, X);
          float mpp = d / (projectionMatrix[1][1] * uResolution.y * 0.5);
          float sig = max(${isHead ? '0.07' : '0.05'}, 1.1 * mpp * uResolution.y / 1080.0);
          float Rr = max(sig * 4.0, uHalo);                         // velikost čtverce (záře až do uHalo m)
          vQ = position.xy * Rr; vSig = sig; vR = Rr;
          vec3 w = c + (X * vQ.x + Y * vQ.y) + V * 0.35;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: `${head} uniform float uI; uniform float uHalo; varying vec2 vQ; varying float vSig; varying float vR; varying vec3 vC;
        void main(){
          float r = length(vQ);
          float core = exp(-r * r / (2.0 * vSig * vSig));
          float halo = uHalo > 0.0 ? exp(-r / (uHalo * 0.22)) * 0.10 + exp(-r / (uHalo * 0.06)) * 0.25 : 0.015 * exp(-r / (vSig * 2.0));
          halo *= 1.0 - smoothstep(0.7 * vR, vR, r);
          gl_FragColor = vec4(${v3(col)} * uI * (core + halo) * fogTransmit(vC), 1.0);
        }`,
    });
    const quad = new THREE.PlaneGeometry(2, 2);
    const heads = [], tails = [];
    for (const sx of [-1, 1]) {
      const h = new THREE.Mesh(quad, spriteMat(C.COL.headlight, true)); h.material.uniforms.uLocal.value.set(sx * HL_X, HL_Y, HL_Z + 0.05); h.renderOrder = 16; h.frustumCulled = false; root.add(h); heads.push(h);
      const t = new THREE.Mesh(quad, spriteMat(C.COL.taillight, false)); t.material.uniforms.uLocal.value.set(sx * TL_X, TL_Y, TL_Z - 0.05); t.renderOrder = 16; t.frustumCulled = false; root.add(t); tails.push(t);
    }
    // sprity používají modelMatrix auta → podvěsit pod car
    for (const m of [...heads, ...tails]) { root.remove(m); car.add(m); }

    const QS = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
    const qn = (k, d) => { const v = QS.get(k); return v === null || v === '' || !Number.isFinite(+v) ? d : +v; };       // ladění z adresy: ?gh= ?gi= ?gd=
    const GLARE_COS = [qn('gc', 0.60), 0.95], GLARE_D = qn('gd', 10.0);  // kosinus úhlu od osy auta, kde záře začíná a kde je plná; vzdálenost plné záře [m]
    const HALO_K = qn('gh', 1.9), HEAD_I = qn('gi', 0.8);      // velikost záře čoček [m] při míření do objektivu, jas čoček
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const tmp = new THREE.Vector3();

    return {
      group: root,
      update(p) {
        const u = p.heroCarU, on = Math.min(1, Math.max(0, p.heroCarOn ?? 1));
        if (u === undefined || u === null || !Number.isFinite(+u) || on <= 0) { root.visible = false; G.uCarA.value.w = 0; return; }
        root.visible = true;
        const lv = Number.isFinite(+p.heroCarV) && p.heroCarV !== null ? +p.heroCarV : LANE_V;
        const dir = (+p.heroCarDir || -1) > 0 ? 1 : -1;            // +1 = jede k +u, −1 = k −u (výchozí)
        F[0] = D[0] * dir; F[1] = D[1] * dir;
        U.uCarF.value.set(F[0], 0, F[1]);
        const x = A[0] + D[0] * u + R[0] * lv, z = A[1] + D[1] * u + R[1] * lv;
        car.position.set(x, 0, z);
        car.rotation.y = Math.atan2(F[0], F[1]);
        car.updateMatrixWorld(true);
        U.uOn.value = on; U.uCarPos.value.set(x, 0, z);
        const night = 1 - smooth(0.25, 0.7, p.daylight ?? 0);
        const hl = on * (0.25 + 0.75 * night);
        U.uHL.value = hl; U.uPaint.value = Math.min(1, Math.max(0, p.heroCarPaint ?? 0));
        // skutečné světlomety pro povrchové shadery (carLight v glsl.js): bod mezi světlomety, směr jízdy, svit
        G.uCarA.value.set(x + F[0] * HL_Z, HL_Y, z + F[1] * HL_Z, on * night * (p.heroCarBeam ?? 1));   // p.heroCarBeam: režie může ztlumit světlo světlometů na vozovce (S1, krok 4)
        G.uCarB.value.set(F[0], 0, F[1], 0);
        // úhel a vzdálenost ke kameře (od středu mezi světlomety)
        const cp = (p.cam && p.cam.pos) || [0, 0, 0];
        const hx = x + F[0] * HL_Z, hz = z + F[1] * HL_Z;
        tmp.set(cp[0] - hx, cp[1] - HL_Y, cp[2] - hz); const d = tmp.length(); tmp.divideScalar(d || 1);
        const facing = tmp.x * F[0] + tmp.z * F[1];                     // 1 = míří přímo do objektivu
        const fpos = Math.max(0, facing);
        // světlomety: malé body zdálky, s natočením k objektivu jasnější; z boku jen slabě
        // Potkávací světla svítí úzkým svazkem dopředu: do objektivu míří nejvíc, když je auto ještě 15–25 m daleko. Jak se blíží
        // a míjí, objektiv je čím dál víc mimo osu svazku a záře plynule slábne – jas obrazu je hladký zvon (asi 1,5 s), bez skoku,
        // když světla opustí obraz.
        // Jak moc se objektiv dívá do světlometů: široký svazek potkávacích světel (do stran asi do 50°), zblízka silnější.
        // Vrchol je těsně před kamerou (auto 6–10 m daleko), potom objektiv ze svazku vyjede a záře během půl vteřiny plynule zmizí.
        const beamK = Math.pow(smooth(GLARE_COS[0], GLARE_COS[1], fpos), 1.5);
        const proxK = Math.pow(Math.min(1, GLARE_D / d), 1.3);
        // objektiv výrazně nad nebo pod osou světel (kamera v řezu vozovky, auto nad ní) a těsně u auta už ve svazku není → záře slábne
        const vK = 1 - smooth(0.12, 0.42, Math.abs(tmp.y)), nearK = smooth(2.5, 9.0, d) * (p.heroCarGlare ?? 1);   // p.heroCarGlare: režie ztlumí oslnění při čelním pohledu z řezu
        const glare = hl * Math.min(1, beamK * proxK) * vK * nearK;
        const headI = hl * (0.5 + 13.0 * beamK * vK * nearK) * HEAD_I;
        for (const h of heads) { h.material.uniforms.uI.value = headI; h.material.uniforms.uHalo.value = 0.6 + HALO_K * glare; }
        // koncová světla: tlumená červená, viditelná hlavně zezadu
        const back = Math.max(0, -facing);
        // zblízka (rozostřené u objektivu) se koncová světla ztlumí, ať nevznikne velká červená skvrna
        const tx = x + F[0] * TL_Z - cp[0], tz = z + F[1] * TL_Z - cp[2], td = Math.hypot(tx, TL_Y - cp[1], tz);
        const tailNear = 0.25 + 0.75 * smooth(3, 10, td);
        for (const t of tails) { t.material.uniforms.uI.value = on * (0.10 + 1.6 * Math.pow(back, 1.5)) * smooth(-0.05, 0.25, -facing) * (0.4 + 0.6 * night) * tailNear; t.material.uniforms.uHalo.value = 0; }
        U.uSpill.value = glare;
      },
    };
  },
};
