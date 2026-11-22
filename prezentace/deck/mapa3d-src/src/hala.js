/* Hala Zimního stadionu pro krok hokeje na snímku mapy (sceny/05-mapa.js): vlastní model místo krabice z mapy.
   Půdorys je skutečný obrys haly z OpenStreetMap (way 52954596, name=Zimní stadion, leisure=stadium, sport=ice_hockey,
   Hynaisova 1091/9a): obdélník 88,5 × 64,7 m, delší strana 8,25° severně od východu, těžiště [-408,4, 418,4] m od Horního náměstí
   (převod do metrů stejně jako model/29_mapa_data.py, S-JTSK). Výška ani tvar střechy v OSM nejsou: stěny 10,5 m, mírně klenutá
   střecha (oblouk přes kratší rozpětí) do 14 m.
   Světlo (svit 0–1): teplý pás prosklení na stěnách, světlá hrana střechy a měkká záře na zemi kolem; barvy jsou uTepla a uJadro
   jádra (stejné teplé světlo jako lampy a okna fakulty). Při svit 0 je hala tmavá hmota jako ostatní budovy.
   ukaz(true) schová krabice z mapy, jejichž střed leží v půdorysu (+6 m, jako u modelu fakulty), ukaz(false) je vrátí. */
const STRED = [-408.4, 418.4];
const DELKA = 88.5, SIRKA = 64.7, UHEL_ST = 8.25;
const OKAP = 10.5, HREBEN = 14;
const ZAR_M = 46;                         /* jak daleko od stěn sahá záře na zemi */
const SKRYT_M = 6;

const HALA_V = /* glsl */`
varying vec3 vW, vL, vN;
void main() {
  vL = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const HALA_F = /* glsl */`
uniform vec3 uBudova, uNocBarva, uTepla, uJadro;
uniform float uNoc, uSvit;
uniform vec4 uOhnisko, uRozmer;          /* půl délky, půl šířky, výška okapu, výška hřebene (m) */
varying vec3 vW, vL, vN;
void main() {
  vec3 n = normalize(vN);
  float strecha = step(0.5, n.y);
  float mesic = 0.8 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.45, 0.65, -0.6))));
  vec3 c = uBudova * uNoc * mix(mesic, 1.25, strecha);
  /* stěny: pás prosklení 3,5–8 m, pod ním odlesk teplé záře ze země */
  float y = vL.y;
  float pas = smoothstep(3.2, 3.8, y) * (1.0 - smoothstep(7.6, 8.2, y)) * (1.0 - strecha);
  float spodek = exp(-y / 2.6) * (1.0 - strecha);
  /* střecha: světlá hrana po obvodu (nejméně asi 1,5 px), dovnitř měkce doznívá */
  float d = min(uRozmer.x - abs(vL.x), uRozmer.y - abs(vL.z));
  float aa = fwidth(d);
  float hrana = (1.0 - smoothstep(max(0.9, aa * 1.5), max(0.9, aa * 1.5) + aa + 0.2, d)) * strecha;
  float lem = exp(-d / 6.0) * strecha;
  c += uTepla * uSvit * (pas * 1.15 + spodek * 0.3 + lem * 0.14 + strecha * 0.05);
  c += mix(uTepla, uJadro, 0.55) * uSvit * hrana * 1.05;
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(vW.xz, uOhnisko.xy));
  gl_FragColor = vec4(mix(uNocBarva, c, vin), 1.0);
}`;
/* záře na zemi kolem haly: vzdálenost od obdélníku půdorysu, aditivně těsně nad zemí (jako louže u vchodu fakulty) */
const ZAR_V = /* glsl */`
varying vec2 vP;
void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ZAR_F = /* glsl */`
uniform vec3 uTepla;
uniform float uSvit;
uniform vec4 uRozmer;
varying vec2 vP;
void main() {
  vec2 q = abs(vP) - uRozmer.xy;
  float d = max(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), 0.0);
  float a = (exp(-d / 9.0) * 0.55 + exp(-d / 24.0) * 0.45) * (1.0 - smoothstep(${(ZAR_M * 0.6).toFixed(1)}, ${ZAR_M.toFixed(1)}, d));
  gl_FragColor = vec4(uTepla * a * uSvit * 0.58, 1.0);
}`;

/* ctx scény (mapa.js): THREE, U, D, budovy, renderer, kamera, scena, pridej. Vrací null, když chybí krabice budov. */
export function postavHalu(ctx) {
  const { THREE, U, D } = ctx, budovy = ctx.budovy;
  if (!THREE || !U || !budovy || !D || !D.budovy) return null;
  const hL = DELKA / 2, hW = SIRKA / 2, SEG = 16;

  /* geometrie v místních souřadnicích: x podél delší strany, z podél kratší, y nahoru; pata na zemi */
  const poz = [], nor = [];
  const vyska = z => OKAP + (HREBEN - OKAP) * (1 - (2 * z / SIRKA) ** 2);
  const sklon = z => -(HREBEN - OKAP) * 8 * z / (SIRKA * SIRKA);   /* dy/dz střechy */
  const ctyr = (a, b, c, d, na, nb, nc, nd) => {   /* a b c d proti směru hodinek při pohledu zvenku */
    [a, b, c, a, c, d].forEach(p => poz.push(p[0], p[1], p[2]));
    [na, nb, nc, na, nc, nd].forEach(p => nor.push(p[0], p[1], p[2]));
  };
  /* delší stěny (z = ±hW) */
  ctyr([-hL, 0, hW], [hL, 0, hW], [hL, OKAP, hW], [-hL, OKAP, hW], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]);
  ctyr([hL, 0, -hW], [-hL, 0, -hW], [-hL, OKAP, -hW], [hL, OKAP, -hW], [0, 0, -1], [0, 0, -1], [0, 0, -1], [0, 0, -1]);
  for (let i = 0; i < SEG; i++) {
    const z0 = -hW + SIRKA * i / SEG, z1 = -hW + SIRKA * (i + 1) / SEG, y0 = vyska(z0), y1 = vyska(z1);
    /* štíty (x = ±hL) podle oblouku střechy */
    ctyr([hL, 0, z1], [hL, 0, z0], [hL, y0, z0], [hL, y1, z1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]);
    ctyr([-hL, 0, z0], [-hL, 0, z1], [-hL, y1, z1], [-hL, y0, z0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
    /* klenutá střecha s plynulými normálami */
    const n0 = new THREE.Vector3(0, 1, -sklon(z0)).normalize().toArray(), n1 = new THREE.Vector3(0, 1, -sklon(z1)).normalize().toArray();
    ctyr([-hL, y1, z1], [hL, y1, z1], [hL, y0, z0], [-hL, y0, z0], n1, n1, n0, n0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));

  const svit = { value: 0 }, rozmer = { value: new THREE.Vector4(hL, hW, OKAP, HREBEN) };
  const telo = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uBudova: U.uBudova, uNocBarva: U.uNocBarva, uTepla: U.uTepla, uJadro: U.uJadro, uNoc: U.uNoc, uOhnisko: U.uOhnisko, uSvit: svit, uRozmer: rozmer },
    vertexShader: HALA_V, fragmentShader: HALA_F,
  }));
  const zar = new THREE.Mesh(new THREE.PlaneGeometry(DELKA + ZAR_M * 2, SIRKA + ZAR_M * 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uTepla: U.uTepla, uSvit: svit, uRozmer: rozmer },
    vertexShader: ZAR_V, fragmentShader: ZAR_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  zar.position.y = 0.3; zar.renderOrder = 1;
  const skupina = new THREE.Group();
  skupina.add(telo, zar);
  skupina.position.set(STRED[0], 0, -STRED[1]);
  skupina.rotation.y = UHEL_ST * Math.PI / 180;   /* kladně = místní x se stáčí k severu (−z), jako úhel v datech */
  skupina.visible = false;
  ctx.pridej(skupina);

  /* krabice z mapy pod halou (v datech jen budova 774, ta má uloženou výšku 3 m) */
  const cs = Math.cos(UHEL_ST * Math.PI / 180), sn = Math.sin(UHEL_ST * Math.PI / 180);
  const pod = [];
  D.budovy.forEach((b, i) => {
    const dx = b[0] - STRED[0], dy = b[1] - STRED[1], u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
    if (Math.abs(u) <= hL + SKRYT_M && Math.abs(v) <= hW + SKRYT_M) { const m = new THREE.Matrix4(); budovy.getMatrixAt(i, m); pod.push([i, m]); }
  });
  const nula = new THREE.Matrix4().makeScale(0, 0, 0);

  /* shadery přeložit hned (do plátna i do HDR cíle filmového průchodu), ne až v okamžiku hokeje */
  try {
    const r = ctx.renderer, pred = r.getRenderTarget(), rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    r.setRenderTarget(rt); r.compile(skupina, ctx.kamera, ctx.scena);
    r.setRenderTarget(pred); r.compile(skupina, ctx.kamera, ctx.scena);
    rt.dispose();
  } catch (e) { /* přeloží se při prvním kreslení */ }

  let vid = false;
  return {
    stred: STRED, vyska: HREBEN,
    ukaz(ano) {
      ano = !!ano; if (ano === vid) return; vid = ano;
      skupina.visible = ano;
      pod.forEach(([i, m]) => budovy.setMatrixAt(i, ano ? nula : m));
      if (pod.length) budovy.instanceMatrix.needsUpdate = true;
    },
    svit(x) { svit.value = Math.max(0, x); },
  };
}
