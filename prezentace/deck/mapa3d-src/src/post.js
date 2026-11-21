/* Filmový řetězec mapy: scéna se kreslí do HDR cíle (RGBA16F, MSAA, hloubka) a odtud jedním trojúhelníkem přes celou plochu:
   1) jasová propust s měkkým kolenem (svítí jen ostrá jádra měřených ulic a senzory, odhad zůstává pod prahem),
   2) záře „dual filter“: 13vzorkové zmenšení v pěti úrovních od poloviny rozlišení, stanové zvětšení zpět,
   3) složení: přízemní opar počítaný paprskem (ray marching, 8 kroků vrstvou 0–80 m nad zemí, hustota exp(−y/25 m),
      rozptýlené světlo = široká světelná mapa ulic, útlum do barvy noci), plus záře, filmové rameno
      (do 0,5 přesně identita, nad tím plynule k 1,0, zachovává odstín, nejžhavější jádra se stáčí k Svetlo.JADRO), statický dither.
   Hodnoty jsou jako všude v mapě v sRGB (display-referred) s rezervou nad 1,0; prázdná plocha zůstává přesně (4, 7, 13). */
import * as THREE from 'three';

const TROJ_V = /* glsl */`varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/* 13vzorkové zmenšení (Jimenez 2014); v první úrovni s jasovou propustí */
const ZLE = /* glsl */`bool zle(float x) { return (floatBitsToUint(x) & 0x7f800000u) == 0x7f800000u; }
bool zle(vec3 c) { return zle(c.r) || zle(c.g) || zle(c.b); }
`;
const DOLU_F = ZLE + /* glsl */`
uniform sampler2D tMap; uniform vec2 uTexel; uniform float uPrah, uKoleno, uPropust;
varying vec2 vUv;
vec3 s(vec2 o) { vec3 c = texture2D(tMap, vUv + o * uTexel).rgb; return zle(c) ? vec3(0.0) : clamp(c, 0.0, 40.0); }   /* NaN/Inf ven, ať se nerozteče */
vec3 propust(vec3 c) {
  float m = max(c.r, max(c.g, c.b));
  float q = clamp(m - uPrah + uKoleno, 0.0, 2.0 * uKoleno);
  q = q * q / (4.0 * uKoleno + 1e-5);
  return c * (max(q, m - uPrah) / max(m, 1e-4));
}
void main() {
  vec3 a = s(vec2(-2.0, 2.0)), b = s(vec2(0.0, 2.0)), c = s(vec2(2.0, 2.0));
  vec3 d = s(vec2(-2.0, 0.0)), e = s(vec2(0.0)), f = s(vec2(2.0, 0.0));
  vec3 g = s(vec2(-2.0, -2.0)), h = s(vec2(0.0, -2.0)), i = s(vec2(2.0, -2.0));
  vec3 j = s(vec2(-1.0, 1.0)), k = s(vec2(1.0, 1.0)), l = s(vec2(-1.0, -1.0)), m = s(vec2(1.0, -1.0));
  vec3 o = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  if (uPropust > 0.5) o = propust(o);
  gl_FragColor = vec4(max(o, vec3(0.0)), 1.0);
}`;

/* stanové zvětšení menší úrovně a přičtení k větší */
const NAHORU_F = /* glsl */`
uniform sampler2D tMap, tVetsi; uniform vec2 uTexel; uniform float uVaha;
varying vec2 vUv;
vec3 s(vec2 o) { return texture2D(tMap, vUv + o * uTexel).rgb; }
void main() {
  vec3 c = s(vec2(0.0)) * 4.0;
  c += (s(vec2(-1.0, 0.0)) + s(vec2(1.0, 0.0)) + s(vec2(0.0, -1.0)) + s(vec2(0.0, 1.0))) * 2.0;
  c += s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0));
  gl_FragColor = vec4(texture2D(tVetsi, vUv).rgb + c / 16.0 * uVaha, 1.0);
}`;

const SLOZ_F = ZLE + /* glsl */`
uniform sampler2D tScena, tHloubka, tZare, uL1, uL2, uAo;
uniform mat4 uInvProj, uKamSvet;
uniform vec3 uKamPoz, uTepla, uJadro, uNocBarva;
uniform vec4 uOhnisko;
uniform vec2 uPN;
uniform float uLMs, uAoS, uZare, uMlha, uExp, uRameno, uZapnuto;
uniform int uUkaz;
varying vec2 vUv;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec2 lmUv(vec2 xz, float S) { return vec2(xz.x, -xz.y) / S + 0.5; }
float rameno(float x) { return x < 0.5 ? x : 0.5 + 0.5 * (1.0 - exp(-2.0 * (x - 0.5))); }
void main() {
  vec3 c = texture2D(tScena, vUv).rgb;
  if (uUkaz == 5) { vec3 r = texture2D(tScena, vUv).rgb; float mm = max(r.r, max(r.g, r.b)); gl_FragColor = vec4(zle(r) ? 1.0 : 0.0, mm > 1.2 ? 1.0 : 0.0, mm > 5.0 ? 1.0 : 0.0, 1.0); return; }
  c = zle(c) ? uNocBarva : clamp(c, 0.0, 40.0);
  /* osamělé horké pixely (jiskry) srovnat se sousedy: tenká čára má sousedy podél sebe, jiskra ne */
  {
    vec2 px = 1.0 / vec2(textureSize(tScena, 0));
    vec3 a = texture2D(tScena, vUv + vec2(px.x, 0.0)).rgb, b = texture2D(tScena, vUv - vec2(px.x, 0.0)).rgb;
    vec3 d = texture2D(tScena, vUv + vec2(0.0, px.y)).rgb, e = texture2D(tScena, vUv - vec2(0.0, px.y)).rgb;
    float nb = max(max(max(a.r, a.g), max(b.r, b.g)), max(max(d.r, d.g), max(e.r, e.g)));
    nb = zle(nb) ? 0.0 : nb;
    float m0 = max(c.r, max(c.g, c.b));
    if (m0 > 1.0 && m0 > 2.5 * nb + 0.25) c *= (2.5 * nb + 0.25) / m0;
  }
  c *= uExp;
  float hl = texture2D(tHloubka, vUv).r;
  /* paprsek pixelu ve světě; země a ulice hloubku nepíšou, proto pro ně průsečík s rovinou y = 0 */
  vec4 v = uInvProj * vec4(vUv * 2.0 - 1.0, min(hl, 1.0) * 2.0 - 1.0, 1.0); v /= v.w;
  vec3 P = (uKamSvet * v).xyz;
  vec3 C = uKamPoz;
  vec3 dir = normalize(P - C);
  bool zeme = hl >= 0.99999;
  /* pod zem nikdy (hrany budov po rozlišení MSAA): bod na rovině y = 0 */
  if (zeme || !(P.y >= 0.0) || !(abs(P.x) + abs(P.z) < 1e6)) { P = dir.y < -1e-4 ? C + dir * (C.y / -dir.y) : C + dir * 60000.0; }
  if (uUkaz == 4) { float z = length(P - C); gl_FragColor = vec4(vec3(1.0 - clamp(log(z / 100.0) / log(300.0), 0.0, 1.0)) * (zeme ? vec3(0.45, 0.5, 0.6) : vec3(1.0, 0.85, 0.6)), 1.0); return; }
  if (uUkaz == 1) { gl_FragColor = vec4(vec3(texture2D(uAo, lmUv(P.xz, uAoS)).r), 1.0); return; }
  if (uUkaz == 2) { vec2 q = lmUv(P.xz, uLMs); gl_FragColor = vec4(uTepla * (1.0 - exp(-(texture2D(uL1, q).r + texture2D(uL2, q).r))), 1.0); return; }

  /* přízemní opar: pochod paprsku vrstvou 0–80 m */
  if (uMlha > 0.0) {
    float H = 80.0;
    float s0 = 0.0, s1 = 1.0;
    float dy = C.y - P.y;
    if (C.y > H) s0 = P.y < H ? (C.y - H) / dy : 1.0;
    if (P.y > H && C.y <= H) s1 = (H - C.y) / (P.y - C.y);
    float L = length(P - C) * max(0.0, s1 - s0);
    if (L > 0.01) {
      float j = ign(gl_FragCoord.xy);
      float ds = L / 8.0, od = 0.0;
      vec3 ins = vec3(0.0);
      for (int i = 0; i < 8; i++) {
        float s = s0 + (float(i) + j) / 8.0 * (s1 - s0);
        vec3 X = C + (P - C) * s;
        float rho = exp(-max(X.y, 0.0) / 25.0) * ds;
        vec2 q = lmUv(X.xz, uLMs);
        float Lm = texture2D(uL2, q).r * 1.1 + texture2D(uL1, q).r * 0.35;
        float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w * 1.2, distance(X.xz, uOhnisko.xy));
        ins += (1.0 - exp(-Lm)) * rho * exp(-0.0011 * uMlha * od) * vin;
        if (!(rho < 1e5)) ins = vec3(0.0);
        od += rho;
      }
      float T = exp(-0.0011 * uMlha * od);
      vec3 m2 = mix(uNocBarva, c, T) + uTepla * ins * 0.0055 * uMlha;
      if (!zle(m2)) c = min(m2, vec3(40.0));   /* jen konečné hodnoty */
    }
  }
  vec3 b = texture2D(tZare, vUv).rgb;
  if (uUkaz == 3) { gl_FragColor = vec4(b * uZare, 1.0); return; }
  c += b * uZare;
  /* filmové rameno, zachová odstín */
  float m = max(c.r, max(c.g, c.b));
  if (m > 0.5 && uRameno > 0.5) {
    float f = rameno(m);
    c *= f / m;
    c = mix(c, uJadro * f, 0.4 * smoothstep(1.0, 3.5, m));
  }
  c += (ign(gl_FragCoord.yx + 17.0) - 0.5) / 255.0 * smoothstep(0.035, 0.09, m);
  gl_FragColor = vec4(c, 1.0);
}`;

export function vytvorPost(renderer, opts) {
  const o = opts || {};
  const W = o.w || 1920, H = o.h || 1080;
  const gl = renderer.getContext();
  if (!(gl instanceof WebGL2RenderingContext)) return { ok: false };
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return { ok: false };

  const hloubka = new THREE.DepthTexture(W, H);
  hloubka.type = THREE.UnsignedIntType;
  const cil = new THREE.WebGLRenderTarget(W, H, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    generateMipmaps: false, depthBuffer: true, stencilBuffer: false, depthTexture: hloubka, samples: o.msaa === false ? 0 : (o.vzorky || 4),
  });
  const rtOpt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false };
  const UROVNI = 5, dolu = [], nahoru = [];
  for (let i = 0; i < UROVNI; i++) {
    const w = Math.max(1, Math.round(W / 2 ** (i + 1))), h = Math.max(1, Math.round(H / 2 ** (i + 1)));
    dolu.push(new THREE.WebGLRenderTarget(w, h, rtOpt));
    if (i < UROVNI - 1) nahoru.push(new THREE.WebGLRenderTarget(w, h, rtOpt));
  }

  const troj = new THREE.BufferGeometry();
  troj.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(troj); mesh.frustumCulled = false;
  const sc = new THREE.Scene(); sc.add(mesh);
  const kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: TROJ_V, fragmentShader: f, depthTest: false, depthWrite: false });
  const mDolu = mat(DOLU_F, { tMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uPrah: { value: 0.9 }, uKoleno: { value: 0.18 }, uPropust: { value: 0 } });
  const mNahoru = mat(NAHORU_F, { tMap: { value: null }, tVetsi: { value: null }, uTexel: { value: new THREE.Vector2() }, uVaha: { value: 1 } });
  const US = {
    tScena: { value: cil.texture }, tHloubka: { value: hloubka }, tZare: { value: nahoru[0].texture },
    uL1: { value: null }, uL2: { value: null }, uAo: { value: null },
    uInvProj: { value: new THREE.Matrix4() }, uKamSvet: { value: new THREE.Matrix4() }, uKamPoz: { value: new THREE.Vector3() },
    uTepla: { value: null }, uJadro: { value: null }, uNocBarva: { value: null }, uOhnisko: { value: null }, uPN: { value: new THREE.Vector2() },
    uLMs: { value: 12000 }, uAoS: { value: 12000 }, uZare: { value: 1 }, uMlha: { value: 1 }, uExp: { value: 1 }, uRameno: { value: 1 }, uZapnuto: { value: 1 },
    uUkaz: { value: 0 },
  };
  const mSloz = mat(SLOZ_F, US);

  const pass = (m, cilRT) => { mesh.material = m; renderer.setRenderTarget(cilRT); renderer.render(sc, kam); };

  /* sila: { zare, mlha, exp, ukaz (0 nic, 1 ao, 2 lm, 3 zare, 4 hloubka), bezZare, bezMlhy } */
  function kresli({ kamera, U, sila }) {
    const S = sila || {};
    const zareJe = !S.bezZare && (S.zare === undefined ? 1 : S.zare) > 0;
    if (zareJe) {
      /* zmenšení: plné rozlišení → polovina (s propustí) → … → 1/32 */
      let zdroj = cil;
      for (let i = 0; i < UROVNI; i++) {
        mDolu.uniforms.tMap.value = zdroj.texture;
        mDolu.uniforms.uTexel.value.set(1 / zdroj.width, 1 / zdroj.height);
        mDolu.uniforms.uPropust.value = i === 0 ? 1 : 0;
        pass(mDolu, dolu[i]);
        zdroj = dolu[i];
      }
      /* zvětšení: 1/32 → 1/16 → … → polovina */
      let mensi = dolu[UROVNI - 1];
      for (let i = UROVNI - 2; i >= 0; i--) {
        mNahoru.uniforms.tMap.value = mensi.texture; mNahoru.uniforms.tVetsi.value = dolu[i].texture;
        mNahoru.uniforms.uTexel.value.set(1 / mensi.width, 1 / mensi.height);
        mNahoru.uniforms.uVaha.value = 1;
        pass(mNahoru, nahoru[i]);
        mensi = nahoru[i];
      }
    }
    kamera.updateMatrixWorld();
    US.uInvProj.value.copy(kamera.projectionMatrixInverse);
    US.uKamSvet.value.copy(kamera.matrixWorld);
    US.uKamPoz.value.setFromMatrixPosition(kamera.matrixWorld);
    US.uPN.value.set(kamera.near, kamera.far);
    US.uL1.value = U.uL1.value; US.uL2.value = U.uL2.value; US.uLMs.value = U.uLMs.value;
    US.uAo.value = U.uAo ? U.uAo.value : null; US.uAoS.value = U.uAoS ? U.uAoS.value : 12000;
    US.uTepla.value = U.uTepla.value; US.uJadro.value = U.uJadro.value; US.uNocBarva.value = U.uNocBarva.value; US.uOhnisko.value = U.uOhnisko.value;
    US.uZapnuto.value = U.uZapnuto.value;
    /* záře: součet pěti úrovní, děleno, ať je síla 1 rozumná */
    US.uZare.value = zareJe ? 0.32 * (S.zare === undefined ? 1 : S.zare) : 0;
    US.uMlha.value = S.bezMlhy ? 0 : (S.mlha === undefined ? 1 : S.mlha);
    US.uExp.value = S.exp === undefined ? 1 : S.exp;
    US.uRameno.value = S.bezRamene ? 0 : 1;
    US.uUkaz.value = S.ukaz || 0;
    pass(mSloz, null);
  }
  return { ok: true, cil, kresli, hloubka };
}
