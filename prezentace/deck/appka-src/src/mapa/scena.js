/* Noční scéna aplikace. Vychází z mapa3d-src/src/scena.js (snímek 05), upraveno pro aplikaci:
   plátno libovolné velikosti a hustoty pixelů, čtyři režimy (naplno, plán města studeně, podle provozu teple, rozdíl),
   tři stupně výkonu rozlišené jasem i odstínem, šířka čáry podle počtu aut, vrstva jistoty, plánované senzory,
   prolnutí mezi dvěma texturami rozpisů (změna dne nebo pravidla) a světelná mapa se dvěma složkami (teplá a studená),
   která se přepočítává jen při změně světla.
   Zem, budovy (jedna InstancedMesh), ulice jako pásy na zemi (jedna geometrie, světlo se počítá ve vertex shaderu
   z textury rozpisů a z hodiny), senzory jako body. Ulice se shora vykreslí do malé textury, ta se rozmaže a z ní dostane
   světlo zem i stěny budov (stěna obrácená k rozsvícené ulici je teplejší).
   Svět Three.js: x = východ, z = jih (z = −y dat), y = nahoru; jednotka metr. Barvy jsou sRGB a jdou do výstupu bez převodu. */
import * as THREE from 'three';

/* světelná mapa: čtverec přes celou síť (střed mezi krajními úseky), aby zem svítila i na okrajích města */
export const LM_S = 14400, LM_STRED = [340, -1490];
const LM_R = 512, LM_R2 = 128;          /* rozlišení: blízké světlo asi 28 m na texel, široká záře 112 m */

const c3 = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);

/* ---------- společné kusy shaderů ulic ---------- */
const ULICE_SPOLECNE = /* glsl */`
uniform sampler2D uRozpis, uRozpisB;   /* řádek = úsek, sloupec = hodina; R plán města, G podle provozu. B je předchozí stav (prolnutí) */
uniform float uN, uHodina, uPrechod, uMichani, uZapnuto, uJistota;
uniform vec4 uRezim;                   /* váhy režimů: naplno, plán města, podle provozu, rozdíl */
attribute vec4 aSmer;                  /* posun do strany (x, z), strana ±1 */
attribute float aSeg;
attribute vec4 aVlast;                 /* provoz 0–1 (šířka a síla čáry), ostrost (1 měřeno, 0 odhad), zdroj čísla 0–3, náhodné číslo úseku */
attribute float aDelka;
attribute float aUl;                   /* index ulice + 1 (0 = úsek bez jména) */

vec2 hodnoty(float h) {
  vec2 uv = vec2((mod(h, 24.0) + 0.5) / 24.0, (aSeg + 0.5) / uN);
  return mix(texture2D(uRozpis, uv).rg, texture2D(uRozpisB, uv).rg, uMichani);
}
/* výkon lamp 0,5–1 podle plánu (x) a podle provozu (y); přechod mezi hodinami končí přesně v celou */
vec2 vykony() {
  float h = uHodina + uPrechod, h0 = floor(h);
  return mix(hodnoty(h0 - 1.0), hodnoty(h0), smoothstep(0.0, uPrechod, h - h0));
}
float zaklad(float s) { return 0.5 + 0.5 * pow(s, 1.1); }
/* světlo úseku: síla a stupeň teplé složky, síla a stupeň studené složky; nesviti = síť, která je jen tušit */
vec4 svetlo(out float nesviti) {
  vec2 pv = vykony();
  float zap = smoothstep(aVlast.w * 0.7, aVlast.w * 0.7 + 0.3, uZapnuto);      /* lampy se rozsvěcejí postupně, ne všechny naráz */
  float d = pv.y - pv.x;                                                       /* > 0 svítíme víc než plán, < 0 ubíráme víc */
  float dT = smoothstep(0.03, 0.2, -d), dS = smoothstep(0.03, 0.2, d);
  float sT = uRezim.x + uRezim.z + uRezim.w * dT, sS = uRezim.y + uRezim.w * dS;
  float urT = (uRezim.x + uRezim.z * pv.y + uRezim.w * dT * (0.5 + min(0.5, -d))) / max(1e-3, sT);
  float urS = (uRezim.y * pv.x + uRezim.w * dS * (0.5 + min(0.5, d))) / max(1e-3, sS);
  float sila = zaklad(aVlast.x);
  float lampy = step(0.25, max(pv.x, pv.y));                                    /* rozpis 0 = lampy města tu nejsou (dálnice): jen tlumená linka */
  nesviti = mix(1.3, ((1.0 - zap) + zap * uRezim.w * (1.0 - dT - dS) * 1.7) * (1.0 - uJistota), lampy) * (0.45 + 0.55 * sila);
  /* vrstva jistoty: nejde o světlo, ale o zdroj čísla. Měřeno teple a jasně, sčítání studeně a jasně, směs teple tlumeně, odhad studeně tlumeně */
  float z = aVlast.z;
  float jT = (z > 0.5 && z < 2.5) ? 1.0 : 0.0;
  float jas = (abs(z - 1.0) < 0.5 || z > 2.5) ? 1.0 : 0.5;
  float silaJ = (abs(z - 1.0) < 0.5 || z > 2.5) ? max(sila, 0.8) : 0.62;
  return vec4(mix(sT * sila * zap, jT * silaJ, uJistota) * lampy, mix(urT, jas, uJistota), mix(sS * sila * zap, (1.0 - jT) * silaJ, uJistota) * lampy, mix(urS, jas, uJistota));
}
`;

const ULICE_V = ULICE_SPOLECNE + /* glsl */`
uniform float uMpp, uVyberSila;
uniform sampler2D uVyber;              /* 1 × N: vybrané úseky (celá ulice, nebo jeden úsek) */
uniform vec4 uNajeti;                  /* najetí myší: úsek (−1 = žádný), ulice + 1 (0 = žádná), síla 0–1 */
uniform vec4 uOhnisko;
varying float vPx, vJadroPx, vHaloPx, vOstrost, vFaze, vRoztec, vZvyr, vNesviti;
varying vec4 vSvetlo;
float zvyrazni(vec4 v) {
  float seg = 1.0 - step(0.5, abs(aSeg - v.x));
  float ul = (1.0 - step(0.5, abs(aUl - v.y))) * step(0.5, v.y);
  return max(seg, ul) * v.z;
}
void main() {
  float s = aVlast.x;
  float zv = max(texture2D(uVyber, vec2(0.5, (aSeg + 0.5) / uN)).r * uVyberSila, 0.55 * zvyrazni(uNajeti));
  float jadroW = 1.8 + 2.0 * s;                                    /* polovina šířky jádra v metrech: víc aut, širší čára */
  float minPx = 0.42 + 0.95 * pow(s, 1.3);                         /* a nejméně v pixelech, ať je síť vidět i z dálky */
  float mpp = uMpp * distance(cameraPosition, vec3(position.x, 0.0, position.z));
  float jadro = max(jadroW, minPx * mpp) * (1.0 + 0.3 * zv);
  float halo = max(jadro * 4.0, 7.0 * mpp);
  vec3 w = vec3(position.x + aSmer.x * halo, 0.6, position.z + aSmer.y * halo);
  vPx = aSmer.z * halo / mpp; vJadroPx = jadro / mpp; vHaloPx = halo / mpp;
  vFaze = aDelka / 34.0; vRoztec = 34.0 / mpp;                     /* kaluže světla po 34 m, vidět jen zblízka */
  vOstrost = aVlast.y;
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  float nesviti;
  vSvetlo = svetlo(nesviti);
  vSvetlo.x *= vin; vSvetlo.z *= vin;
  vNesviti = nesviti * vin;
  vZvyr = zv * vin;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

const ULICE_F = /* glsl */`
uniform vec3 uT50, uT75, uT100, uS50, uS75, uS100, uTepla, uStudena, uBila, uSit, uZem;
uniform float uDpr, uNoc;
varying float vPx, vJadroPx, vHaloPx, vOstrost, vFaze, vRoztec, vZvyr, vNesviti;
varying vec4 vSvetlo;
/* tři stupně výkonu jako tři odstíny téhož světla: 50 % tlumené, 75 % plná barva, 100 % jádro */
vec3 rampa(float p, vec3 a, vec3 b, vec3 c) { return p < 0.75 ? mix(a, b, clamp((p - 0.5) * 4.0, 0.0, 1.0)) : mix(b, c, clamp((p - 0.75) * 4.0, 0.0, 1.0)); }
void main() {
  float d = abs(vPx), aa = max(0.7 / uDpr, vJadroPx * 0.22);        /* zblízka má pás světla měkký okraj */
  float ostra = 1.0 - smoothstep(vJadroPx - aa, vJadroPx + aa, d);
  float sg = vJadroPx * 1.7 + 1.4;
  float mekka = exp(-d * d / (sg * sg)) * 0.62;                    /* odhad: měkká čára, nejistota jako neostrost */
  float jadro = mix(mekka, ostra, vOstrost);
  float u = d / vHaloPx;
  float halo = exp(-3.4 * u) * (1.0 - smoothstep(0.6, 1.0, u)) * 0.2;
  float w = smoothstep(10.0, 28.0, vRoztec);
  float fz = fract(vFaze) - 0.5;
  float kaluz = exp(-fz * fz * 20.0);
  halo *= mix(1.0, 0.35 + 1.5 * kaluz, w);
  jadro *= mix(1.0, 0.84 + 0.22 * kaluz, w);
  float kT = clamp(vSvetlo.y * 2.0 - 1.0, 0.0, 1.0), kS = clamp(vSvetlo.w * 2.0 - 1.0, 0.0, 1.0);
  vec3 c = (rampa(vSvetlo.y, uT50, uT75, uT100) * jadro + uTepla * halo * (0.22 + 0.78 * kT * kT)) * vSvetlo.x
         + (rampa(vSvetlo.w, uS50, uS75, uS100) * jadro + uStudena * halo * (0.22 + 0.78 * kS * kS)) * vSvetlo.z;
  c += (uZem * uNoc * 1.1 + uSit) * vNesviti * jadro;                                     /* lampy nesvítí nebo se rozpis neliší: síť jen tušit */
  c += uBila * vZvyr * ((1.0 - smoothstep(0.8, 1.9, d)) * 0.85 + exp(-d * d / 26.0) * 0.16);   /* vybraná ulice: bílé jádro a měkký lem */
  gl_FragColor = vec4(c, 1.0);
}`;

/* do světelné mapy: pevná šířka v metrech, bez vinětace a zvýraznění; R teplé světlo, G studené */
const ULICE_LM_V = ULICE_SPOLECNE + /* glsl */`
varying float vU;
varying vec2 vJas;
void main() {
  float s = aVlast.x;
  float sir = 14.0 + 12.0 * s;
  vec3 w = vec3(position.x + aSmer.x * sir, 0.0, position.z + aSmer.y * sir);
  vU = aSmer.z;
  float nesviti;
  vec4 sv = svetlo(nesviti);
  float mistni = mix(0.5, 1.0, smoothstep(0.25, 0.6, s));         /* lampy v malých ulicích svítí slaběji */
  vJas = vec2(sv.x * sv.y * sv.y, sv.z * sv.w * sv.w) * mistni * (1.0 - 0.75 * uJistota);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const ULICE_LM_F = /* glsl */`
uniform float uLMk;
varying float vU;
varying vec2 vJas;
void main() { float a = 1.0 - abs(vU); gl_FragColor = vec4(vJas * a * a / uLMk, 0.0, 1.0); }`;

/* senzory: bod se září, při zapnutí vrstvy se rozsvítí od středu města ven a jednou bliknou */
const SENZOR_V = /* glsl */`
attribute float aZpozdeni;
uniform float uObjev, uVelikost, uSila, uSenzorVyber, uDpr;
uniform vec4 uOhnisko;
varying float vA, vZ;
void main() {
  float vyb = 1.0 - step(0.5, abs(float(gl_VertexID) - uSenzorVyber));
  float a = clamp((uObjev - aZpozdeni) / 0.6, 0.0, 1.0);
  float x = (uObjev - aZpozdeni - 0.3) / 0.4;
  float z = exp(-x * x) * step(-1.5, x);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  vA = a * uSila * vin * (1.0 + 0.6 * vyb); vZ = z * uSila * vin;
  gl_PointSize = uVelikost * uDpr * (1.0 + 0.7 * z) * (1.0 + 1.4 * vyb);
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
const SENZOR_F = /* glsl */`
uniform vec3 uTepla, uJadro;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float jadro = 1.0 - smoothstep(0.13, 0.22, r);
  float zar = exp(-r * 4.5) * (1.0 - smoothstep(0.7, 1.0, r));
  float I = jadro * vA + zar * (0.5 * vA + 0.7 * vZ);
  gl_FragColor = vec4(mix(uTepla, uJadro, jadro * 0.8) * I, 1.0);
}`;
/* plánované senzory: prázdný kroužek studenou bílou (ještě tam nic neměří) */
const PLANOVANY_F = /* glsl */`
uniform vec3 uStudena;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float krouzek = smoothstep(0.26, 0.34, r) * (1.0 - smoothstep(0.44, 0.52, r));
  gl_FragColor = vec4(uStudena * krouzek * (0.85 * vA + 0.5 * vZ), 1.0);
}`;

/* zem: noční modrá, světlo ulic z rozmazané světelné mapy */
const ZEM_V = /* glsl */`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SVETLO_Z_MAPY = /* glsl */`
uniform sampler2D uL1, uL2;
uniform float uLMs, uLMk;
uniform vec2 uLMc;
uniform vec3 uTepla, uStudena;
/* v mapě je jen jas (R teplé světlo, G studené), barva se nepřepálí do bílé */
vec3 svetloMapy(vec2 xz, float a, float b) {
  vec2 uv = vec2(xz.x - uLMc.x, uLMc.y - xz.y) / uLMs + 0.5;
  vec2 L = (texture2D(uL1, uv).rg * a + texture2D(uL2, uv).rg * b) * uLMk;
  return uTepla * (1.0 - exp(-L.r)) + uStudena * (1.0 - exp(-L.g)) * 0.85;
}
float sum(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; }
`;
const ZEM_F = SVETLO_Z_MAPY + /* glsl */`
uniform vec3 uZem, uNocBarva;
uniform float uNoc;
uniform vec4 uOhnisko;
varying vec3 vW;
void main() {
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w * 1.3, distance(vW.xz, uOhnisko.xy));
  vec3 c = uZem * uNoc + svetloMapy(vW.xz, 0.8, 1.2) * 0.68;
  c = mix(uNocBarva, c, vin);
  gl_FragColor = vec4(c + sum(gl_FragCoord.xy) / 255.0, 1.0);    /* jemný šum proti pruhům v tmavém přechodu */
}`;

/* budovy: tmavé hmoty, stěna obrácená k ulici chytá její světlo (vzorek světelné mapy kus před stěnou), nahoře slabý měsíc */
const BUDOVA_V = /* glsl */`
varying vec3 vW, vN;
varying float vRnd;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vRnd = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const BUDOVA_F = SVETLO_Z_MAPY + /* glsl */`
uniform vec3 uBudova, uNocBarva;
uniform float uNoc;
uniform vec4 uOhnisko;
varying vec3 vW, vN;
varying float vRnd;
void main() {
  vec3 n = normalize(vN);
  float strecha = step(0.6, n.y);
  vec3 L = svetloMapy(vW.xz + n.xz * 11.0, 1.0, 0.6);
  float mesic = 0.8 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.45, 0.65, -0.6))));
  vec3 c = uBudova * uNoc * (0.8 + 0.4 * vRnd) * mix(mesic, 1.2, strecha);
  float u = clamp(vW.y / 4.0, 0.0, 1.0);
  c += L * mix((0.95 * exp(-vW.y / 14.0) + 0.06) * (0.55 + 0.45 * u), 0.10, strecha);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(vW.xz, uOhnisko.xy));
  gl_FragColor = vec4(mix(uNocBarva, c, vin) + sum(gl_FragCoord.xy) / 255.0, 1.0);
}`;

/* rozmazání světelné mapy: oddělitelný Gauss, 5 vzorků s lineárním filtrem */
const BLUR_V = /* glsl */`varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const BLUR_F = /* glsl */`
uniform sampler2D tMap; uniform vec2 uKrok;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tMap, vUv).rgb * 0.2270270270;
  c += (texture2D(tMap, vUv + uKrok * 1.3846153846).rgb + texture2D(tMap, vUv - uKrok * 1.3846153846).rgb) * 0.3162162162;
  c += (texture2D(tMap, vUv + uKrok * 3.2307692308).rgb + texture2D(tMap, vUv - uKrok * 3.2307692308).rgb) * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`;

/* ---------- příprava v procesoru (bez WebGL): pásy ulic a matice budov ---------- */
/* provoz úseku jako číslo 0–1 (logaritmicky od 400 do 20 000 aut za den): řídí šířku a sílu čáry */
export const silaProvozu = aut => Math.max(0, Math.min(1, Math.log(Math.max(1, aut) / 400) / Math.log(50)));

/* useky: [{ i, aut, zdroj, body }], uliceUseku[i] = index ulice nebo −1 */
export function pripravGeometrii(useky, uliceUseku, budovy) {
  return { ulice: polePasu(useky, uliceUseku), budovy: maticeBudov(budovy) };
}
function maticeBudov(B) {
  const pole = new Float32Array(B.length * 16);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), osaY = new THREE.Vector3(0, 1, 0);
  B.forEach((b, i) => {
    const strana = Math.sqrt(Math.max(4, b[2]));
    q.setFromAxisAngle(osaY, -b[4] * Math.PI / 180);
    m4.compose(ps.set(b[0], 0, -b[1]), q, sc.set(strana, Math.max(2.5, b[3]), strana)).toArray(pole, i * 16);
  });
  return pole;
}
/* pás kolem lomené čáry, spoje se zkosením */
function polePasu(useky, uliceUseku) {
  let nBodu = 0, nKusu = 0;
  useky.forEach(u => { const n = u.body.length / 2; nBodu += n; nKusu += n - 1; });
  const poz = new Float32Array(nBodu * 2 * 3), smer = new Float32Array(nBodu * 2 * 4), seg = new Float32Array(nBodu * 2);
  const vlast = new Float32Array(nBodu * 2 * 4), delka = new Float32Array(nBodu * 2), ul = new Float32Array(nBodu * 2), idx = new Uint32Array(nKusu * 6);
  let v = 0, ii = 0;
  useky.forEach(u => {
    const b = u.body, n = b.length / 2, zaklad = v;
    const ostrost = u.zdroj === 1 || u.zdroj === 3 ? 1 : u.zdroj === 2 ? 0.45 : 0;
    const sila = silaProvozu(u.aut), nahoda = (Math.sin(u.i * 78.233) * 43758.5453) % 1, rnd = nahoda < 0 ? nahoda + 1 : nahoda;
    const ulice = uliceUseku && uliceUseku[u.i] >= 0 ? uliceUseku[u.i] + 1 : 0;
    let ujeto = 0, pdx = 0, pdy = 0;
    for (let k = 0; k < n; k++) {
      const x = b[2 * k], y = b[2 * k + 1];
      /* směr v datech (x, y); ve světě z = −y */
      let dx1 = 0, dy1 = 0, dx2 = 0, dy2 = 0;
      if (k > 0) { dx1 = x - b[2 * k - 2]; dy1 = y - b[2 * k - 1]; const l = Math.hypot(dx1, dy1); if (l > 1e-3) { dx1 /= l; dy1 /= l; ujeto += l; } else { dx1 = pdx; dy1 = pdy; } }
      if (k < n - 1) { dx2 = b[2 * k + 2] - x; dy2 = b[2 * k + 3] - y; const l = Math.hypot(dx2, dy2); if (l > 1e-3) { dx2 /= l; dy2 /= l; } else { dx2 = dx1; dy2 = dy1; } }
      if (k === 0) { dx1 = dx2; dy1 = dy2; }
      if (k === n - 1) { dx2 = dx1; dy2 = dy1; }
      pdx = dx2; pdy = dy2;
      /* normála vlevo od směru (−dy, dx); zkosení = průměr normál, prodloužení 1/cos, nejvýš 2,5 */
      let nx = -(dy1 + dy2), ny = dx1 + dx2;
      let l = Math.hypot(nx, ny);
      if (l < 1e-4) { nx = -dy1; ny = dx1; l = 1; }
      nx /= l; ny /= l;
      const cos = Math.max(0.4, nx * -dy1 + ny * dx1);
      const m = Math.min(2.5, 1 / cos);
      for (const strana of [1, -1]) {
        poz[v * 3] = x; poz[v * 3 + 1] = 0; poz[v * 3 + 2] = -y;
        smer[v * 4] = nx * m * strana; smer[v * 4 + 1] = -ny * m * strana; smer[v * 4 + 2] = strana; smer[v * 4 + 3] = 0;
        seg[v] = u.i;
        vlast[v * 4] = sila; vlast[v * 4 + 1] = ostrost; vlast[v * 4 + 2] = u.zdroj; vlast[v * 4 + 3] = rnd;
        delka[v] = ujeto; ul[v] = ulice;
        v++;
      }
    }
    for (let k = 0; k < n - 1; k++) {
      const a = zaklad + 2 * k;
      idx[ii++] = a; idx[ii++] = a + 1; idx[ii++] = a + 2;
      idx[ii++] = a + 1; idx[ii++] = a + 3; idx[ii++] = a + 2;
    }
  });
  return { poz, smer, seg, vlast, delka, ul, idx };
}
function geometrieUlic(a) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.poz, 3));
  g.setAttribute('aSmer', new THREE.BufferAttribute(a.smer, 4));
  g.setAttribute('aSeg', new THREE.BufferAttribute(a.seg, 1));
  g.setAttribute('aVlast', new THREE.BufferAttribute(a.vlast, 4));
  g.setAttribute('aDelka', new THREE.BufferAttribute(a.delka, 1));
  g.setAttribute('aUl', new THREE.BufferAttribute(a.ul, 1));
  g.setIndex(new THREE.BufferAttribute(a.idx, 1));
  return g;
}

/* kontext WebGL2 si aplikace bere sama: když nejde vytvořit, vrátí null a Three.js se vůbec nevolá (nic do konzole).
   Bez vyhlazování hran (MSAA): na integrované grafice při 1920 × 1080 stálo při přeletech každý desátý snímek; čáry ulic
   si hrany vyhlazují samy ve shaderu a tmavé budovy ho nepotřebují. Ladění: ?aa=1 ho zapne. */
export function kontextWebGL(platno) {
  try {
    return platno.getContext('webgl2', {
      alpha: false, antialias: new URLSearchParams(location.search).get('aa') === '1', depth: true, stencil: false,
      premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false,
    });
  } catch (e) { return null; }
}

/* ---------- scéna ----------
   D: { N, rozpis (Uint8Array 24 × N × 4), budovy, senzory, planovane }, G z pripravGeometrii, barvy: trojice 0–255 */
export function vytvorScenu(platno, gl, D, G, barvy) {
  const renderer = new THREE.WebGLRenderer({ canvas: platno, context: gl });
  const noc = new THREE.Color().setRGB(barvy.noc[0] / 255, barvy.noc[1] / 255, barvy.noc[2] / 255, THREE.SRGBColorSpace);
  renderer.setClearColor(noc, 1);

  const kamera = new THREE.PerspectiveCamera(30, 16 / 9, 5, 60000);
  const scena = new THREE.Scene();

  /* společné uniformy (jeden objekt sdílený všemi materiály) */
  const U = {
    uRozpis: { value: null }, uRozpisB: { value: null }, uMichani: { value: 0 }, uN: { value: D.N },
    uHodina: { value: 21.5 }, uPrechod: { value: 0.1 }, uZapnuto: { value: 1 }, uJistota: { value: 0 },
    uRezim: { value: new THREE.Vector4(0, 0, 1, 0) },
    uMpp: { value: 1 }, uDpr: { value: 1 },
    uVyber: { value: null }, uVyberSila: { value: 0 }, uNajeti: { value: new THREE.Vector4(-1, 0, 0, 0) },
    uOhnisko: { value: new THREE.Vector4(0, 0, 5000, 9000) },
    uT50: { value: c3(barvy.t50) }, uT75: { value: c3(barvy.t75) }, uT100: { value: c3(barvy.t100) },
    uS50: { value: c3(barvy.s50) }, uS75: { value: c3(barvy.s75) }, uS100: { value: c3(barvy.s100) },
    uTepla: { value: c3(barvy.tepla) }, uStudena: { value: c3(barvy.studena) }, uJadro: { value: c3(barvy.jadro) }, uBila: { value: c3(barvy.bila) },
    uSit: { value: c3(barvy.sit) },
    uObjev: { value: 99 }, uVelikost: { value: 22 }, uSila: { value: 0 }, uSenzorVyber: { value: -1 },
    uL1: { value: null }, uL2: { value: null }, uLMs: { value: LM_S }, uLMc: { value: new THREE.Vector2(LM_STRED[0], -LM_STRED[1]) }, uLMk: { value: 1 },
    uZem: { value: c3(barvy.zem) }, uNocBarva: { value: c3(barvy.noc) }, uBudova: { value: c3(barvy.budova) }, uNoc: { value: 1 },
  };
  /* plánované senzory mají vlastní objevení a sílu, zbytek sdílí */
  const UP = { ...U, uObjev: { value: 99 }, uVelikost: { value: 20 }, uSila: { value: 0 }, uSenzorVyber: { value: -1 } };

  /* rozpisy: řádek = úsek, sloupec = hodina; dvě textury kvůli prolnutí při změně dne nebo pravidla */
  const textura = data => {
    const t = new THREE.DataTexture(data, 24, D.N, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true;
    return t;
  };
  const texA = textura(new Uint8Array(D.rozpis)), texB = textura(new Uint8Array(D.rozpis));
  U.uRozpis.value = texA; U.uRozpisB.value = texB;
  /* nový rozpis: dosavadní se odloží do B a prolne se do nového (uMichani 1 → 0 řídí volající) */
  function nastavRozpis(data, plynule) {
    texB.image.data.set(texA.image.data); texB.needsUpdate = true;
    texA.image.data.set(data); texA.needsUpdate = true;
    U.uMichani.value = plynule ? 1 : 0;
  }

  /* výběr: jedna hodnota na úsek; sada vybraných úseků se jen přepíše */
  const texVyber = new THREE.DataTexture(new Uint8Array(D.N * 4), 1, D.N, THREE.RGBAFormat, THREE.UnsignedByteType);
  texVyber.minFilter = texVyber.magFilter = THREE.NearestFilter; texVyber.generateMipmaps = false; texVyber.flipY = false; texVyber.needsUpdate = true;
  U.uVyber.value = texVyber;
  function nastavVyber(useky) {
    const d = texVyber.image.data; d.fill(0);
    (useky || []).forEach(i => { if (i >= 0 && i < D.N) d[i * 4] = 255; });
    texVyber.needsUpdate = true;
  }

  /* světelná mapa: textura s poloviční přesností; kde do ní grafika kreslit neumí (některé telefony), stačí osm bitů
     a jas se do nich ukládá čtvrtinový (uLMk), aby se součet světel nepřepálil */
  const umiPul = !!(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float')) && new URLSearchParams(location.search).get('lm8') !== '1';   /* ladění: ?lm8=1 vynutí osm bitů */
  U.uLMk.value = umiPul ? 1 : 4;
  const rtOpt = { type: umiPul ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
  const lmA = new THREE.WebGLRenderTarget(LM_R, LM_R, rtOpt), lmB = new THREE.WebGLRenderTarget(LM_R, LM_R, rtOpt), lmC = new THREE.WebGLRenderTarget(LM_R, LM_R, rtOpt);
  const lmD = new THREE.WebGLRenderTarget(LM_R2, LM_R2, rtOpt), lmE = new THREE.WebGLRenderTarget(LM_R2, LM_R2, rtOpt);
  U.uL1.value = lmC.texture; U.uL2.value = lmE.texture;
  const lmKamera = new THREE.OrthographicCamera(-LM_S / 2, LM_S / 2, LM_S / 2, -LM_S / 2, 1, 1000);
  lmKamera.up.set(0, 0, -1); lmKamera.position.set(LM_STRED[0], 500, -LM_STRED[1]); lmKamera.lookAt(LM_STRED[0], 0, -LM_STRED[1]); lmKamera.updateMatrixWorld();
  const lmScena = new THREE.Scene();
  const blurScena = new THREE.Scene(), blurKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const troj = new THREE.BufferGeometry();
  troj.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const blurMat = new THREE.ShaderMaterial({ uniforms: { tMap: { value: null }, uKrok: { value: new THREE.Vector2() } }, vertexShader: BLUR_V, fragmentShader: BLUR_F, depthTest: false, depthWrite: false });
  const blurMesh = new THREE.Mesh(troj, blurMat); blurMesh.frustumCulled = false; blurScena.add(blurMesh);

  /* zem */
  const zem = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ uniforms: U, vertexShader: ZEM_V, fragmentShader: ZEM_F, depthWrite: false }));
  zem.renderOrder = -1; zem.frustumCulled = false; scena.add(zem);

  /* budovy */
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const budovy = new THREE.InstancedMesh(box, new THREE.ShaderMaterial({ uniforms: U, vertexShader: BUDOVA_V, fragmentShader: BUDOVA_F }), D.budovy.length);
  budovy.instanceMatrix.array.set(G.budovy);
  budovy.instanceMatrix.needsUpdate = true;
  budovy.frustumCulled = false;
  scena.add(budovy);

  /* ulice */
  const max = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
  const gUlic = geometrieUlic(G.ulice);
  const ulice = new THREE.Mesh(gUlic, new THREE.ShaderMaterial({ uniforms: U, vertexShader: ULICE_V, fragmentShader: ULICE_F, ...max }));
  ulice.frustumCulled = false; ulice.renderOrder = 1; scena.add(ulice);
  const uliceLM = new THREE.Mesh(gUlic, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: ULICE_LM_V, fragmentShader: ULICE_LM_F, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true,
  }));
  uliceLM.frustumCulled = false; lmScena.add(uliceLM);

  /* senzory a plánované senzory: objevují se od středu ven */
  const body = (seznam, uniformy, fragment, poradi) => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(seznam.length * 3), z = new Float32Array(seznam.length);
    seznam.forEach((s, i) => { p[i * 3] = s.x; p[i * 3 + 1] = 3; p[i * 3 + 2] = -s.y; z[i] = 0.05 + Math.hypot(s.x, s.y) / 3600 + (i % 7) * 0.03; });
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aZpozdeni', new THREE.BufferAttribute(z, 1));
    const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uniformy, vertexShader: SENZOR_V, fragmentShader: fragment, ...max }));
    o.frustumCulled = false; o.renderOrder = poradi; o.visible = false; scena.add(o);
    return o;
  };
  const senzory = body(D.senzory, U, SENZOR_F, 3);
  const planovane = body(D.planovane, UP, PLANOVANY_F, 2);

  /* ---------- kreslení ---------- */
  const krokBlur = (zdroj, cil, dx, dy, r) => {
    blurMat.uniforms.tMap.value = zdroj.texture; blurMat.uniforms.uKrok.value.set(dx / r, dy / r);
    renderer.setRenderTarget(cil); renderer.render(blurScena, blurKamera);
  };
  const cerna = new THREE.Color(0, 0, 0);
  function svetelnaMapa() {
    renderer.setClearColor(cerna, 1);
    renderer.setRenderTarget(lmA); renderer.clear(); renderer.render(lmScena, lmKamera);
    krokBlur(lmA, lmB, 0.6, 0, LM_R); krokBlur(lmB, lmC, 0, 0.6, LM_R);           /* blízké světlo: asi 30 m */
    krokBlur(lmC, lmD, 2, 0, LM_R); krokBlur(lmD, lmE, 0, 0.9, LM_R2);           /* široká záře: asi 150 m */
    renderer.setRenderTarget(null); renderer.setClearColor(noc, 1);
  }
  /* velikost plátna v CSS pixelech a hustota pixelů */
  let vyska = 1080;
  function velikost(w, h, pomer) {
    vyska = h;
    renderer.setPixelRatio(pomer); renderer.setSize(w, h, false);
    U.uDpr.value = pomer;
    U.uMpp.value = 2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) / h;
  }
  /* jeden snímek; světelná mapa se přepočítá, jen když se změnilo světlo ulic */
  function kresli(zmenaSvetla) {
    if (zmenaSvetla) svetelnaMapa();
    renderer.render(scena, kamera);
  }
  /* metrů na pixel v dané vzdálenosti od kamery */
  const mpp = vzd => U.uMpp.value * vzd;

  return { renderer, kamera, scena, U, UP, kresli, velikost, nastavRozpis, nastavVyber, mpp, budovy, ulice, senzory, planovane, get vyska() { return vyska; } };
}
