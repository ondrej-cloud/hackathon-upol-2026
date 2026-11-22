// SÍŤ SENZORŮ MĚSTA (krok 7, varianta T1, 22. 11.): když kamera odletí nad celé město a bílá značka „tady stojíme“ (ring.js, p.here)
// ukáže naše místo, rozsvítí se po Olomouci malé bílé body přesně na místech ostatních měřených míst – stejná množina jako na mapě
// prezentace o minutu později (deck/data/mapa.js → MAPA.senzory, „Senzory měří · 121 měřených míst“).
//   p.net 0 → 1 za NET_T s (director.js): vlna od značky do stran, zpoždění každého bodu úměrné vzdálenosti od značky (celá vlna VLNA s),
//   každý bod jednou měkce zesvětlá (náběh 0,3 s, doznění 0,35 s) a zůstane svítit jako malý klidný bílý bod až do konce filmu.
// Barva = data (chladně bílá, o chlup chladnější než C.COL.data, aby jádro po tónování nezteplalo jako lampy), velikost pevná v pixelech (≈ 7 px jádro se září při 1920×1080), bez hloubkového testu
// (jako značka: bod v úzké ulici nezakryje dům), mlha jen zlehka, okraj města stejný jako u ulic (cityEdge).
// Místo P_552 (Šmeralova, 25 m od značky) leží pod kroužkem značky: značka ho zastupuje, bod se nekreslí (značka zůstává největší).
// Převod polohy: mapa (x východ, y sever, m od Horního náměstí) → svět motoru (x, z): otočení o 5,7° a zrcadlení osy y,
// kontrola na 106 místech společných s data/city.json (odchylka medián 0,4 m, max 1,2 m). Podrobnosti: out/senzory-mesto/zprava.md.
export const NET_T = 4.0;       // trvání p.net 0 → 1 [s] = vlna 2,0 s + pulz posledního bodu doznít (shodné s director.js)
const VLNA = 2.0;               // za jak dlouho vlna doběhne k nejvzdálenějšímu místu [s]
const SKRYT_U_ZNACKY = 45;      // místa blíž značce než tolik metrů zastupuje značka [m]
const MISTA = [
  [1194.6, 415.2, "S_28cd91"],
  [592.4, 826.3, "S_28cd93"],
  [223.1, 511.0, "S_28cd95"],
  [364.8, 574.4, "S_28cd97"],
  [708.6, 490.8, "S_28cd99"],
  [-260.1, -204.3, "S_28cd9b"],
  [427.3, 1417.1, "S_28cd9d"],
  [754.5, 1328.2, "S_28cd9f"],
  [-128.2, 1379.0, "S_28cda1"],
  [-86.6, 209.9, "S_28cda3"],
  [3547.7, 455.2, "S_28cda5"],
  [3261.1, 1915.2, "S_28cda7"],
  [1918.8, -248.1, "S_28cda9"],
  [2668.0, 465.4, "S_28cdb3"],
  [2793.4, 708.4, "S_28cdb5"],
  [2035.6, -1087.1, "S_28cdb7"],
  [2361.9, -1670.8, "S_28cdb9"],
  [-1163.1, 217.7, "S_28cdbb"],
  [-1009.7, -906.1, "S_28cdc5"],
  [1378.1, 364.7, "S_28cdcf"],
  [1659.7, 260.2, "S_28cdd1"],
  [1084.5, -229.7, "S_28cdd9"],
  [1168.6, -413.1, "S_28cddb"],
  [1244.1, -440.8, "S_1bb04b"],
  [-1367.6, -307.1, "S_838021"],
  [-1317.0, -9.4, "S_8381ff"],
  [-800.3, 629.2, "S_8383eb"],
  [-1938.9, -252.2, "S_c5ad13"],
  [477.3, 1638.5, "S_c5ad15"],
  [513.6, 1801.9, "S_080726"],
  [-179.3, 1895.1, "S_0808e6"],
  [234.8, 1822.6, "S_0809bd"],
  [-400.1, 2672.6, "S_d9a79f"],
  [-980.5, 1988.0, "S_ac68ba"],
  [-1276.2, 1888.8, "S_ac68be"],
  [1339.1, -120.3, "S_ac68c2"],
  [-1521.7, 1720.1, "S_ac68c6"],
  [-414.0, -887.1, "P_308"],
  [813.0, 481.4, "P_311"],
  [866.8, 450.4, "P_312"],
  [-54.7, -722.7, "P_315"],
  [112.5, -1009.0, "P_316"],
  [-668.7, -141.2, "P_318"],
  [-319.6, 409.2, "P_319"],
  [714.6, 511.3, "P_320"],
  [1121.3, -779.6, "P_323"],
  [1242.5, -164.0, "P_324"],
  [1754.3, -930.2, "P_328"],
  [1691.7, -580.0, "P_336"],
  [897.2, 683.2, "P_338"],
  [1616.5, 1251.3, "P_341"],
  [1385.3, 760.3, "P_344"],
  [-1998.3, -628.5, "P_346"],
  [-1260.6, -300.7, "P_347"],
  [-1678.5, -286.2, "P_348"],
  [-1405.3, 10.5, "P_349"],
  [-1291.6, -16.0, "P_350"],
  [-1158.8, -305.8, "P_351"],
  [-1019.2, -323.8, "P_352"],
  [-746.0, -137.8, "P_353"],
  [-346.5, 410.9, "P_354"],
  [-621.1, 938.8, "P_357"],
  [-1195.1, 228.9, "P_360"],
  [462.8, 1644.0, "P_377"],
  [194.2, 1817.6, "P_379"],
  [345.0, 2550.0, "P_386"],
  [84.9, 2576.9, "P_387"],
  [6.1, 1842.4, "P_389"],
  [-1129.7, 210.3, "P_405"],
  [-607.7, 1014.3, "P_409"],
  [-585.8, 870.3, "P_410"],
  [-933.3, 663.5, "P_411"],
  [-725.4, 605.6, "P_412"],
  [-559.4, 793.2, "P_413"],
  [-422.8, 632.8, "P_414"],
  [-687.9, -128.5, "P_415"],
  [-1520.9, -316.0, "P_416"],
  [-1851.3, -289.1, "P_417"],
  [-2259.4, -713.1, "P_419"],
  [-1370.6, -610.6, "P_420"],
  [-968.4, -954.5, "P_421"],
  [2732.4, 1610.8, "P_424"],
  [1398.2, 1042.7, "P_429"],
  [1876.0, 580.6, "P_433"],
  [2003.5, -251.2, "P_440"],
  [349.6, 906.8, "P_442"],
  [280.3, 815.1, "P_443"],
  [331.5, 713.5, "P_444"],
  [-578.2, -307.4, "P_445"],
  [-240.6, -382.3, "P_446"],
  [61.9, -477.8, "P_448"],
  [-1255.9, -1173.3, "P_449"],
  [313.0, 679.1, "P_455"],
  [-1249.8, -312.8, "P_459"],
  [68.8, -498.6, "P_460"],
  [259.8, -454.3, "P_461"],
  [713.2, -626.3, "P_462"],
  [681.8, -609.0, "P_463"],
  [73.7, -783.8, "P_465"],
  [114.0, -1166.1, "P_467"],
  [111.5, -1272.4, "P_468"],
  [1164.0, -429.8, "P_469"],
  [1143.0, -328.1, "P_490"],
  [1008.7, -387.1, "P_491"],
  [1432.9, 562.4, "P_542"],
  [1420.6, 428.8, "P_543"],
  [1354.8, 260.4, "P_545"],
  [2626.5, 370.0, "P_546"],
  [1155.9, -75.9, "P_549"],
  [987.9, -71.2, "P_550"],
  [809.7, 256.4, "P_552"],
  [2930.8, 1760.0, "P_554"],
  [1461.9, 343.0, "P_556"],
  [1420.3, 678.4, "P_557"],
  [-238.2, -864.4, "P_558"],
  [3170.5, 1860.9, "P_564"],
  [-1387.9, -330.3, "P_565"],
  [-1426.5, -284.2, "P_566"],
  [757.5, 327.0, "C_03551_17_listopadu_jih_in"],
  [-1623.0, 2256.3, "C_kafkova_leva_in"],
  [-1550.1, 2201.8, "C_kafkova_prava_in"],
];

export default {
  name: 'sensor-net',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    // značka „tady stojíme“: stejné místo jako ring.js (ulice 17. listopadu, u = 80,5, v = −2,2)
    const FA = [750, 340], FD = [0.502, -0.865], FR = [0.865, 0.502], u0 = 80.5, v0 = -2.2;
    const hx = FA[0] + FD[0] * u0 + FR[0] * v0, hz = FA[1] + FD[1] * u0 + FR[1] * v0;
    const pts = MISTA.filter((m) => Math.hypot(m[0] - hx, m[1] - hz) >= SKRYT_U_ZNACKY);
    const dmax = Math.max(...MISTA.map((m) => Math.hypot(m[0] - hx, m[1] - hz)));
    const N = pts.length;
    const pos = new Float32Array(N * 3), del = new Float32Array(N);
    pts.forEach((m, i) => { pos.set([m[0], 2.0, m[1]], i * 3); del[i] = VLNA * Math.hypot(m[0] - hx, m[1] - hz) / dmax; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aDelay', new THREE.BufferAttribute(del, 1));
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}`;
    const U = { ...G, uNetTime: { value: -1 }, uCol: { value: new THREE.Vector3(0.70, 0.84, 1.0) } };
    const PS = 23.0;                                              // strana čtverce bodu [px při 1080 řádcích] = jádro + záře
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `${head} uniform float uNetTime; attribute float aDelay; varying float vI; varying float vS;
        float HH(float x){ x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
        void main(){
          vec4 w = modelMatrix * vec4(position, 1.0);
          float x = uNetTime - aDelay;                                    // čas od příchodu vlny k tomuto místu [s]
          float on = HH(x / 0.30);
          float bump = on * exp(-max(0.0, x - 0.30) / 0.35);              // jeden měkký pulz
          vI = (0.62 * on + 0.50 * bump) * cityEdge(w.xz) * pow(fogTransmit(w.xyz), 0.5);
          vS = 1.0 + 0.22 * bump;                                          // během pulzu o chlup větší
          gl_Position = projectionMatrix * viewMatrix * w;
          gl_PointSize = ${PS.toFixed(1)} * uResolution.y / 1080.0;
          if (vI < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);          // ještě nesvítí → mimo obraz
        }`,
      fragmentShader: `uniform vec3 uCol; uniform vec2 uResolution; varying float vI; varying float vS;
        void main(){
          float r = length(gl_PointCoord - 0.5) * ${PS.toFixed(1)} / vS;   // vzdálenost od středu [px při 1080 řádcích]
          float core = 1.0 - smoothstep(2.2, 3.4, r);                     // ostré jádro ≈ 6–7 px
          float halo = exp(-r * r / 14.0) * 0.34 + exp(-r * r / 48.0) * 0.08;   // jemná záře do ≈ 10–14 px
          float a = (core * 2.6 + halo) * vI;
          if (a < 0.002) discard;
          gl_FragColor = vec4(uCol * a, 1.0);
        }` });
    const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.renderOrder = 29; points.name = 'sensor-net'; points.visible = false;
    ctx.scene.add(points);
    console.log(`[sensor-net] ${N} bodů (z ${MISTA.length} míst; ${MISTA.length - N} pod značkou), vlna ${VLNA} s do ${dmax.toFixed(0)} m`);
    return { points, update(p) {
      const n = Math.max(0, Math.min(1, p.net ?? 0));
      points.visible = n > 0;
      U.uNetTime.value = n >= 1 ? 1e3 : n * NET_T;                 // po doběhnutí: všechny body v klidu (pulz za 4 s doznívá pod 0,5 %)
    } };
  },
};
