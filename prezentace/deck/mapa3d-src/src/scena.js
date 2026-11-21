/* Noční scéna: zem, budovy (jedna InstancedMesh), ulice jako pásy na zemi (jedna geometrie, jas se počítá ve vertex shaderu
   z textury rozpisů a z hodiny), senzory jako body. Světelná mapa: ulice se jednou za snímek vykreslí shora do malé textury,
   rozmaže se a z ní dostane světlo zem i stěny budov (stěna obrácená k rozsvícené ulici je teplejší).
   Svět Three.js: x = východ, z = jih (z = −y dat), y = nahoru; jednotka metr. Barvy jsou sRGB a jdou do výstupu bez převodu. */
import * as THREE from 'three';
import { vytvorPost } from './post.js';
import { AO_ZEM, AO_S } from './bake/ao.js';

export const LM_S = 12000;             /* světelná mapa: čtverec 12 × 12 km se středem na Horním náměstí */
const LM_R = 512, LM_R2 = 128;          /* rozlišení světelné mapy: blízké světlo asi 23 m na texel, široká záře 94 m */

const c3 = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);

/* ---------- společné kusy shaderů ulic ---------- */
const ULICE_SPOLECNE = /* glsl */`
uniform sampler2D uRozpis;
uniform sampler2D uStyl;               /* styl úseků N × 1: R násobitel jasu (1 = beze změny), G studená bílá 0–1 (scény přes ctx.styl) */
uniform float uN, uHodina, uPlan, uProvoz, uZapnuto;
uniform vec4 uOdhal;                   /* čelo odhalení měřených a odhadnutých ulic (m od senzoru) a jejich viditelnost */
uniform vec3 uUd1, uUd2;               /* akce: střed (x, z) a poloměr; uUdSila 0–1 */
uniform float uUdSila;
attribute vec4 aSmer;                  /* posun do strany (x, z), strana ±1 */
attribute float aSeg;
attribute vec4 aVlast;                 /* třída, ostrost (1 měřeno, 0 odhad), skupina (0 měřeno, 1 odhad), vzdálenost od senzoru */
attribute float aDelka;
attribute float aJm;

vec2 styl() { return texture2D(uStyl, vec2((aSeg + 0.5) / uN, 0.5)).rg; }
/* jak moc se na mapě liší 100, 75 a 50 % výkonu: jas = výkon^KONTRAST (2,0 → 1 : 0,56 : 0,25). Lampy nikdy nezhasnou úplně, jen je rozdíl vidět z dálky. */
const float KONTRAST = 2.0;
vec2 hodnoty(float h) { return texture2D(uRozpis, vec2((mod(h, 24.0) + 0.5) / 24.0, (aSeg + 0.5) / uN)).rg; }
/* výkon lampy 0,5–1: plán přepíná přesně v celou, podle provozu každá ulice s vlastním malým zpožděním v první půlhodině */
float vykon() {
  float h0 = floor(uHodina);
  float plan = mix(hodnoty(h0 - 1.0).r, hodnoty(h0).r, smoothstep(0.0, 0.03, uHodina - h0));
  float tp = uHodina - fract(sin(aSeg * 78.233) * 43758.5453) * 0.45;
  float g0 = floor(tp);
  float prov = mix(hodnoty(g0 - 1.0).g, hodnoty(g0).g, smoothstep(0.0, 0.06, tp - g0));
  float v = 1.0 + uPlan * (plan - 1.0) + uProvoz * (prov - 1.0);
  vec2 p = position.xz;
  float zona = max(1.0 - smoothstep(uUd1.z * 0.55, uUd1.z, distance(p, uUd1.xy)), 1.0 - smoothstep(uUd2.z * 0.55, uUd2.z, distance(p, uUd2.xy)));
  return mix(v, 1.0, uUdSila * zona);
}
float odhaleni(out float zablesk) {
  bool odhad = aVlast.z > 0.5;
  float x = (odhad ? uOdhal.y : uOdhal.x) - aVlast.w;
  float a = odhad ? uOdhal.w : uOdhal.z;
  zablesk = exp(-x * x / 50000.0) * a;
  return clamp(x / 450.0, 0.0, 1.0) * a;
}
/* Základní jas ulice podle třídy. Jakmile se ukazuje rozpis (plán nebo provoz), kreslí se skutečné světlo: místní ulice mají slabší lampy
   (nižší třídu osvětlení) a netlumí se, proto svítí celou noc slabě; hlavní silnice svítí silně a i ztlumená na 50 % zůstává
   jasnější než místní ulice. Bez rozpisu (kroky „senzory měří“ a „model dopočítá“) je síť vidět celá. */
float zaklad(float t) {
  float m = clamp(max(uPlan, uProvoz), 0.0, 1.0);
  return t < 2.5 ? mix(0.36 + 0.03 * t, 0.14 + 0.02 * t, m) : (t < 3.5 ? 0.68 : 0.95);
}
`;

const ULICE_V = ULICE_SPOLECNE + /* glsl */`
uniform float uMpp;
uniform vec4 uVyber, uNajeti;               /* úsek, jméno ulice (0 = bez jména), střed (x, z); stejná ulice do 650 m se zvýrazní s ním */
uniform vec4 uOhnisko;
uniform float uZisk;                        /* HDR: zisk ostrého jádra měřených ulic (0 = přímé kreslení jako dřív) */
varying float vPx, vJadroPx, vHaloPx, vJas, vOstrost, vFaze, vRoztec, vZvyr, vNesviti, vChlad, vZisk;
float zvyrazni(vec4 v) {
  float seg = 1.0 - step(0.5, abs(aSeg - v.x));
  float ul = (1.0 - step(0.5, abs(aJm - v.y))) * step(0.5, aJm) * (1.0 - step(650.0, distance(position.xz, v.zw)));
  return max(seg, ul);
}
void main() {
  float t = aVlast.x;
  float jadroW = t < 2.5 ? 2.0 : (t < 3.5 ? 2.8 : 3.6);           /* polovina šířky jádra v metrech */
  float minPx = t < 2.5 ? 0.5 : (t < 3.5 ? 0.85 : 1.25);           /* a nejméně v pixelech, ať je síť vidět i z dálky */
  float mpp = uMpp * distance(cameraPosition, vec3(position.x, 0.0, position.z));
  float jadro = max(jadroW, minPx * mpp);
  float halo = max(jadro * 4.0, 7.0 * mpp);
  vec3 w = vec3(position.x + aSmer.x * halo, 0.6, position.z + aSmer.y * halo);
  vPx = aSmer.z * halo / mpp; vJadroPx = jadro / mpp; vHaloPx = halo / mpp;
  vFaze = aDelka / 34.0; vRoztec = 34.0 / mpp;                     /* lampy po 34 m, vidět jen zblízka */
  vOstrost = aVlast.y;
  vZisk = 1.0 + uZisk * ((t < 2.5 ? 1.9 : (t < 3.5 ? 2.5 : 2.8)) - 1.0);
  float z; float r = odhaleni(z);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  float sila = zaklad(t);
  vec2 st = styl();
  vJas = (sila * pow(vykon(), KONTRAST) * uZapnuto * r + 0.7 * z * sila) * vin * st.x;
  vChlad = clamp(st.y, 0.0, 1.0);
  vNesviti = (1.0 - uZapnuto) * r * vin;
  vZvyr = max(zvyrazni(uVyber), 0.6 * zvyrazni(uNajeti)) * step(0.01, r);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

const ULICE_F = /* glsl */`
uniform vec3 uTepla, uJadro, uBila, uStudena;
varying float vPx, vJadroPx, vHaloPx, vJas, vOstrost, vFaze, vRoztec, vZvyr, vNesviti, vChlad, vZisk;
void main() {
  float d = abs(vPx);
  float ostra = 1.0 - smoothstep(vJadroPx - 0.7, vJadroPx + 0.7, d);
  float s = vJadroPx * 1.7 + 1.4;
  float mekka = exp(-d * d / (s * s)) * 0.62;                      /* odhad: měkká čára, nejistota jako neostrost */
  float jadro = mix(mekka, ostra * vZisk, vOstrost);              /* zisk jen ostrému jádru: poměry 100/75/50 % zůstanou přesné */
  float u = d / vHaloPx;
  float halo = exp(-3.4 * u) * (1.0 - smoothstep(0.6, 1.0, u)) * 0.2;
  float w = smoothstep(10.0, 28.0, vRoztec);
  float fz = fract(vFaze) - 0.5;
  float kaluz = exp(-fz * fz * 20.0);
  halo *= mix(1.0, 0.35 + 1.5 * kaluz, w);
  jadro *= mix(1.0, 0.72 + 0.4 * kaluz, w);
  float I = (jadro + halo) * vJas;
  vec3 c = mix(mix(uTepla, uJadro, clamp((jadro * vJas - 0.5) * 1.1, 0.0, 0.45)), uStudena, vChlad) * I;
  c += vec3(0.20, 0.23, 0.30) * vNesviti * jadro * 0.25;          /* ve dne lampy nesvítí: síť jen tušit */
  c += uBila * vZvyr * (1.0 - smoothstep(0.8, 1.8, d)) * 0.7;
  gl_FragColor = vec4(c, 1.0);
}`;

/* do světelné mapy: pevná šířka v metrech, bez vinětace a zvýraznění */
const ULICE_LM_V = ULICE_SPOLECNE + /* glsl */`
varying float vU, vJas;
void main() {
  float t = aVlast.x;
  float sir = t < 2.5 ? 14.0 : (t < 3.5 ? 20.0 : 26.0);
  vec3 w = vec3(position.x + aSmer.x * sir, 0.0, position.z + aSmer.y * sir);
  vU = aSmer.z;
  float z; float r = odhaleni(z);
  float sila = zaklad(t);
  vJas = (sila * pow(vykon(), KONTRAST) * uZapnuto * r + 0.7 * z * sila) * (t < 2.5 ? 0.55 : 1.0) * styl().x;   /* místní lampy svítí slaběji */
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const ULICE_LM_F = /* glsl */`
uniform vec3 uTepla;
varying float vU, vJas;
void main() { float a = 1.0 - abs(vU); gl_FragColor = vec4(uTepla * vJas * a * a, 1.0); }`;

/* senzory: bod se září, při objevení jednou blikne */
const SENZOR_V = /* glsl */`
attribute float aZpozdeni;
uniform float uObjev, uVelikost, uSila, uSenzorVyber;
uniform vec4 uOhnisko;
varying float vA, vZ;
void main() {
  float vyb = 1.0 - step(0.5, abs(float(gl_VertexID) - uSenzorVyber));
  float a = clamp((uObjev - aZpozdeni) / 0.6, 0.0, 1.0);
  float x = (uObjev - aZpozdeni - 0.3) / 0.4;
  float z = exp(-x * x) * step(-1.5, x);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  vA = a * uSila * vin * (1.0 + 0.6 * vyb); vZ = z * uSila * vin;
  gl_PointSize = uVelikost * (1.0 + 0.7 * z) * (1.0 + 2.6 * vyb);
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;
const SENZOR_F = /* glsl */`
uniform vec3 uTepla, uJadro;
uniform float uZisk, uVelikost;
varying float vA, vZ;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float jadro = 1.0 - smoothstep(0.09, 0.17, r);
  float zar = exp(-r * 4.5) * (1.0 - smoothstep(0.7, 1.0, r));
  float I = jadro * vA * (1.0 + 2.6 * uZisk * smoothstep(22.0, 44.0, uVelikost)) + zar * (0.5 * vA + 0.7 * vZ * (1.0 + 1.5 * uZisk));
  gl_FragColor = vec4(mix(uTepla, uJadro, jadro * 0.7) * I, 1.0);
}`;
const SENZOR_LM_V = /* glsl */`
attribute float aZpozdeni;
uniform float uObjev, uSila, uSenzorLM;        /* záře senzorů na zemi jen v úvodní tmě */
varying float vA;
void main() {
  vA = clamp((uObjev - aZpozdeni) / 0.6, 0.0, 1.0) * uSila * uSenzorLM;
  gl_PointSize = 7.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, 0.0, position.z, 1.0);
}`;
const SENZOR_LM_F = /* glsl */`
uniform vec3 uTepla;
varying float vA;
void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(uTepla * vA * 0.9 * max(0.0, 1.0 - r), 1.0); }`;

/* zem: noční modrá, světlo ulic z rozmazané světelné mapy */
const ZEM_V = /* glsl */`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SVETLO_Z_MAPY = /* glsl */`
uniform sampler2D uL1, uL2;
uniform float uLMs;
uniform vec3 uTepla;
/* všechno světlo je teplé: v mapě stačí jas (kanál R), barva se nepřepálí do bílé */
vec3 svetloMapy(vec2 xz, float a, float b) {
  vec2 uv = vec2(xz.x, -xz.y) / uLMs + 0.5;
  float L = texture2D(uL1, uv).r * a + texture2D(uL2, uv).r * b;
  return uTepla * (1.0 - exp(-clamp(L, 0.0, 30.0)));
}
float sum(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; }
/* zapečená okolní okluze (ray tracing proti krabicím budov), 1 = volné nebe; uAoSila 0 = vypnuto */
uniform sampler2D uAo;
uniform float uAoS, uAoSila;
float okluze(vec2 xz) { return texture2D(uAo, vec2(xz.x, -xz.y) / uAoS + 0.5).r; }
`;
const ZEM_F = SVETLO_Z_MAPY + /* glsl */`
uniform vec3 uZem, uNocBarva;
uniform float uNoc;
uniform vec4 uOhnisko;
varying vec3 vW;
void main() {
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w * 1.3, distance(vW.xz, uOhnisko.xy));
  float ao = uAoSila > 0.0 ? okluze(vW.xz) : 1.0;
  vec3 c = uZem * uNoc * mix(1.0, ao, 0.9 * uAoSila) + svetloMapy(vW.xz, 0.8, 1.2) * 0.68 * mix(1.0, ao, 0.55 * uAoSila);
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
  vec3 n = vN / max(length(vN), 1e-5);
  float strecha = step(0.6, n.y);
  vec3 L = svetloMapy(vW.xz + n.xz * 11.0, 1.0, 0.6);
  float mesic = 0.8 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.45, 0.65, -0.6))));
  /* okluze: stěna ji bere 4 m před sebou a s výškou slábne, střecha jen trochu */
  float ao = uAoSila > 0.0 ? okluze(vW.xz + n.xz * 4.0) : 1.0;
  float okl = mix(mix(1.0, ao, uAoSila * (1.0 - clamp(vW.y / 18.0, 0.0, 1.0)) * (0.75 + 0.25 * vRnd)), 1.0 - 0.1 * uAoSila, strecha);
  vec3 c = uBudova * uNoc * (0.8 + 0.4 * vRnd) * mix(mesic, 1.2, strecha) * mix(okl, 1.0, 0.25);
  float u = clamp(vW.y / 4.0, 0.0, 1.0);
  c += L * mix((0.95 * exp(-vW.y / 14.0) + 0.06) * (0.55 + 0.45 * u), 0.10, strecha) * mix(1.0, okl, 0.7);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(vW.xz, uOhnisko.xy));
  gl_FragColor = vec4(clamp(mix(uNocBarva, c, vin) + sum(gl_FragCoord.xy) / 255.0, 0.0, 1.0), 1.0);
}`;

/* kaluže světla pod lampami: osvětlení roviny bodovou lampou ve výšce h, E = h³ / (h² + d²)^1,5, lampy po 34 m (fáze jako
   „kaluz“ v ULICE_F), součet dvou nejbližších; jen zblízka (pod 3 m/px naplno, nad 10 m/px nic), v přehledu zůstává světelná mapa */
const KALUZ_V = ULICE_SPOLECNE + /* glsl */`
uniform float uMpp;
uniform vec4 uOhnisko;
varying float vNapric, vPodel, vJas, vH, vMekky;
varying vec2 vXZ;
void main() {
  float t = aVlast.x;
  vec3 w = vec3(position.x + aSmer.x * 24.0, 0.25, position.z + aSmer.y * 24.0);
  vNapric = aSmer.z * 24.0 * length(aSmer.xy); vPodel = aDelka; vXZ = w.xz;   /* zkosený roh: skutečná vzdálenost od osy, ať z ostrých zatáček nerostou paprsky */
  float mpp = uMpp * distance(cameraPosition, vec3(position.x, 0.0, position.z));
  float z; float r = odhaleni(z);
  float vin = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w, distance(position.xz, uOhnisko.xy));
  float sila = zaklad(t);
  vMekky = 1.0 - aVlast.y;
  vH = (t >= 3.5 ? 11.0 : 9.0) * (1.0 + 0.6 * vMekky);
  /* stejný kontrast výkonu a stejný styl úseku jako čára ulice: ztlumená nebo zhasnutá ulice nemá jasné kaluže */
  vJas = (sila * pow(vykon(), KONTRAST) * uZapnuto * r + 0.7 * z * sila) * vin * (1.0 - smoothstep(3.0, 10.0, mpp)) * (t < 2.5 ? 0.7 : 1.0) * (1.0 - 0.45 * vMekky) * styl().x;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
/* míchá se maximem (jako ulice) a nese v sobě i zem pod sebou: překryvy pásů v zatáčkách se tak nesčítají do paprsků */
const KALUZ_F = SVETLO_Z_MAPY + /* glsl */`
uniform float uKaluzSila, uNoc;
uniform vec3 uZem, uNocBarva;
uniform vec4 uOhnisko;
varying float vNapric, vPodel, vJas, vH, vMekky;
varying vec2 vXZ;
float lampa(float d2, float h) { float q = h * h; return q * h / pow(q + d2, 1.5); }
void main() {
  if (vJas < 0.002) discard;
  float d1 = (fract(vPodel / 34.0) - 0.5) * 34.0, d2 = 34.0 - abs(d1);
  float a2 = vNapric * vNapric;
  float E = lampa(a2 + d1 * d1, vH) + lampa(a2 + d2 * d2, vH);
  E *= 1.0 - smoothstep(16.0, 24.0, abs(vNapric));
  float ao = uAoSila > 0.0 ? okluze(vXZ) : 1.0;
  float vinZ = 1.0 - smoothstep(uOhnisko.z, uOhnisko.w * 1.3, distance(vXZ, uOhnisko.xy));
  vec3 zem = uZem * uNoc * mix(1.0, ao, 0.9 * uAoSila) + svetloMapy(vXZ, 0.8, 1.2) * 0.68 * mix(1.0, ao, 0.55 * uAoSila);
  gl_FragColor = vec4(mix(uNocBarva, zem, vinZ) + uTepla * E * vJas * mix(1.0, ao, 0.8) * uKaluzSila * 0.8, 1.0);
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

/* ---------- příprava v procesoru (jde udělat dřív, bez WebGL): pásy ulic a matice budov ---------- */
export function pripravGeometrii(D) {
  return { ulice: polePasu(D.useky, D.senzory), budovy: maticeBudov(D.budovy) };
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
function polePasu(useky, senzory) {
  let nBodu = 0, nKusu = 0;
  useky.forEach(u => { const n = u.body.length / 2; nBodu += n; nKusu += n - 1; });
  const poz = new Float32Array(nBodu * 2 * 3), smer = new Float32Array(nBodu * 2 * 4), seg = new Float32Array(nBodu * 2);
  const vlast = new Float32Array(nBodu * 2 * 4), delka = new Float32Array(nBodu * 2), jm = new Float32Array(nBodu * 2), idx = new Uint32Array(nKusu * 6);
  /* vzdálenost k nejbližšímu senzoru: odtud se světlo při odhalení šíří */
  const S = senzory.map(s => [s.x, s.y]);
  const kSenzoru = (x, y) => { let d = Infinity; for (const s of S) { const e = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (e < d) d = e; } return Math.sqrt(d); };
  let v = 0, ii = 0;
  useky.forEach(u => {
    const b = u.body, n = b.length / 2, zaklad = v;
    const ostrost = u.zdroj === 1 || u.zdroj === 3 ? 1 : u.zdroj === 2 ? 0.45 : 0;
    const skupina = u.zdroj === 1 || u.zdroj === 3 ? 0 : 1;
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
      const zrod = kSenzoru(x, y);
      for (const strana of [1, -1]) {
        poz[v * 3] = x; poz[v * 3 + 1] = 0; poz[v * 3 + 2] = -y;
        smer[v * 4] = nx * m * strana; smer[v * 4 + 1] = -ny * m * strana; smer[v * 4 + 2] = strana; smer[v * 4 + 3] = 0;
        seg[v] = u.i;
        vlast[v * 4] = u.t; vlast[v * 4 + 1] = ostrost; vlast[v * 4 + 2] = skupina; vlast[v * 4 + 3] = zrod;
        delka[v] = ujeto; jm[v] = u.jm;
        v++;
      }
    }
    for (let k = 0; k < n - 1; k++) {
      const a = zaklad + 2 * k;
      idx[ii++] = a; idx[ii++] = a + 1; idx[ii++] = a + 2;
      idx[ii++] = a + 1; idx[ii++] = a + 3; idx[ii++] = a + 2;
    }
  });
  return { poz, smer, seg, vlast, delka, jm, idx };
}
function geometrieUlic(a) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.poz, 3));
  g.setAttribute('aSmer', new THREE.BufferAttribute(a.smer, 4));
  g.setAttribute('aSeg', new THREE.BufferAttribute(a.seg, 1));
  g.setAttribute('aVlast', new THREE.BufferAttribute(a.vlast, 4));
  g.setAttribute('aDelka', new THREE.BufferAttribute(a.delka, 1));
  g.setAttribute('aJm', new THREE.BufferAttribute(a.jm, 1));
  g.setIndex(new THREE.BufferAttribute(a.idx, 1));
  return g;
}

/* kontext WebGL2 si snímek bere sám: když nejde vytvořit, vrátí null a Three.js se vůbec nevolá (nic do konzole) */
export function kontextWebGL(platno, zachovat) {
  try {
    return platno.getContext('webgl2', {
      /* s filmovým průchodem vyhlazuje HDR cíl (MSAA 4×), plátno samo už ne; ?vypni=post vrací původní plátno s vyhlazením */
      alpha: false, antialias: new URLSearchParams(location.search).get('aa') !== '0' && (new URLSearchParams(location.search).get('vypni') || '').split(',').includes('post'), depth: true, stencil: false,
      premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!zachovat,
    });
  } catch (e) { return null; }
}

/* ---------- scéna ---------- */
export function vytvorScenu(platno, gl, D, G, barvy) {
  const renderer = new THREE.WebGLRenderer({ canvas: platno, context: gl });
  renderer.setPixelRatio(barvy.pomer || 1);
  renderer.setSize(1920, 1080, false);
  const noc = new THREE.Color().setRGB(barvy.noc[0] / 255, barvy.noc[1] / 255, barvy.noc[2] / 255, THREE.SRGBColorSpace);
  renderer.setClearColor(noc, 1);

  const kamera = new THREE.PerspectiveCamera(30, 1920 / 1080, 5, 60000);
  const scena = new THREE.Scene();

  /* společné uniformy (jeden objekt sdílený všemi materiály) */
  const U = {
    uRozpis: { value: null }, uN: { value: D.N }, uHodina: { value: 17 }, uPlan: { value: 0 }, uProvoz: { value: 0 }, uZapnuto: { value: 1 },
    uOdhal: { value: new THREE.Vector4(-1e5, -1e5, 0, 0) },
    uUd1: { value: new THREE.Vector3(0, 0, 1) }, uUd2: { value: new THREE.Vector3(0, 0, 1) }, uUdSila: { value: 0 },
    uMpp: { value: 1 }, uVyber: { value: new THREE.Vector4(-1, -1, 0, 0) }, uNajeti: { value: new THREE.Vector4(-1, -1, 0, 0) }, uSenzorVyber: { value: -1 },
    uOhnisko: { value: new THREE.Vector4(0, 0, 5000, 9000) },
    uTepla: { value: c3(barvy.tepla) }, uJadro: { value: c3(barvy.jadro) }, uBila: { value: c3(barvy.jadro) },
    uObjev: { value: 99 }, uVelikost: { value: 34 }, uSila: { value: 1 }, uSenzorLM: { value: 1 },
    uL1: { value: null }, uL2: { value: null }, uLMs: { value: LM_S },
    uStyl: { value: null }, uStudena: { value: c3(barvy.plan) },
    uZem: { value: c3(barvy.zem) }, uNocBarva: { value: c3(barvy.noc) }, uBudova: { value: c3(barvy.budova) }, uNoc: { value: 1 },
    /* filmový průchod (post.js): zisk jader, okluze, kaluže; v přímém kreslení (?vypni=post) vše 0 = přesně původní vzhled */
    uZisk: { value: 0 }, uAo: { value: null }, uAoS: { value: AO_S || 12000 }, uAoSila: { value: 0 }, uKaluzSila: { value: 0 },
  };
  const P = new URLSearchParams(location.search);
  const cislo = (n, d, lo, hi) => { const v = parseFloat(P.get(n)); return isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); };
  const vypni = (P.get('vypni') || '').split(',');   /* ladění: ?vypni=ulice,budovy,zem,lm,senzory,post,bloom,mlha,ao,kaluze */
  const REDUKCE = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* okluze: bílá, dokud se obrázek nerozbalí, pak plynule naběhne */
  const bila = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); bila.needsUpdate = true;
  U.uAo.value = bila;
  const ao = { cil: 0, ted: 0, t: 0, max: cislo('ao', 1, 0, 1) };
  if (!vypni.includes('ao') && !vypni.includes('post') && AO_ZEM) {
    const img = new Image();
    img.onload = () => {
      const t = new THREE.Texture(img);
      t.flipY = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.needsUpdate = true;
      U.uAo.value = t; ao.cil = 1;
    };
    img.onerror = () => {};
    img.src = AO_ZEM;
  }

  /* rozpisy: řádek = úsek, sloupec = hodina */
  const tex = new THREE.DataTexture(D.rozpis, 24, D.N, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true;
  U.uRozpis.value = tex;

  /* styl úseků (jas, studená bílá): výchozí 1 a 0 nemění vzhled vůbec; float, ať je 1,0 přesně */
  const stylData = new Float32Array(D.N * 4);
  for (let i = 0; i < D.N; i++) stylData[i * 4] = 1;
  const stylTex = new THREE.DataTexture(stylData, D.N, 1, THREE.RGBAFormat, THREE.FloatType);
  stylTex.minFilter = stylTex.magFilter = THREE.NearestFilter; stylTex.generateMipmaps = false; stylTex.flipY = false; stylTex.needsUpdate = true;
  U.uStyl.value = stylTex;

  /* světelná mapa */
  const rtOpt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
  const lmA = new THREE.WebGLRenderTarget(LM_R, LM_R, rtOpt), lmB = new THREE.WebGLRenderTarget(LM_R, LM_R, rtOpt), lmC = new THREE.WebGLRenderTarget(LM_R, LM_R, rtOpt);
  const lmD = new THREE.WebGLRenderTarget(LM_R2, LM_R2, rtOpt), lmE = new THREE.WebGLRenderTarget(LM_R2, LM_R2, rtOpt);
  U.uL1.value = lmC.texture; U.uL2.value = lmE.texture;
  const lmKamera = new THREE.OrthographicCamera(-LM_S / 2, LM_S / 2, LM_S / 2, -LM_S / 2, 1, 1000);
  lmKamera.up.set(0, 0, -1); lmKamera.position.set(0, 500, 0); lmKamera.lookAt(0, 0, 0); lmKamera.updateMatrixWorld();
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
  const gUlic = geometrieUlic(G.ulice);
  const ulice = new THREE.Mesh(gUlic, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: ULICE_V, fragmentShader: ULICE_F, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  }));
  ulice.frustumCulled = false; ulice.renderOrder = 1; scena.add(ulice);
  const uliceLM = new THREE.Mesh(gUlic, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: ULICE_LM_V, fragmentShader: ULICE_LM_F, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true,
  }));
  uliceLM.frustumCulled = false; lmScena.add(uliceLM);
  /* kaluže pod lampami: po zemi, před budovami (hloubkový test je zakryje), sčítají se */
  const kaluze = new THREE.Mesh(gUlic, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: KALUZ_V, fragmentShader: KALUZ_F, transparent: true, depthWrite: false, depthTest: true,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  }));
  kaluze.frustumCulled = false; kaluze.renderOrder = 0; kaluze.visible = false; scena.add(kaluze);

  /* senzory: objevují se od středu ven */
  const gS = new THREE.BufferGeometry();
  const sp = new Float32Array(D.senzory.length * 3), sz = new Float32Array(D.senzory.length);
  D.senzory.forEach((s, i) => { sp[i * 3] = s.x; sp[i * 3 + 1] = 3; sp[i * 3 + 2] = -s.y; sz[i] = 0.25 + Math.hypot(s.x, s.y) / 2600 + (i % 7) * 0.035; });
  gS.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  gS.setAttribute('aZpozdeni', new THREE.BufferAttribute(sz, 1));
  const senzory = new THREE.Points(gS, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: SENZOR_V, fragmentShader: SENZOR_F, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  }));
  senzory.frustumCulled = false; senzory.renderOrder = 2; scena.add(senzory);
  const senzoryLM = new THREE.Points(gS, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: SENZOR_LM_V, fragmentShader: SENZOR_LM_F, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  senzoryLM.frustumCulled = false; lmScena.add(senzoryLM);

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
  if (vypni.includes('ulice')) ulice.visible = false;
  if (vypni.includes('budovy')) budovy.visible = false;
  if (vypni.includes('zem')) zem.visible = false;
  if (vypni.includes('senzory')) senzory.visible = false;

  /* filmový průchod: HDR cíl + záře + opar + rameno; když nejde (bez float cílů, výjimka), kreslí se přímo jako dřív */
  let post = null;
  if (!vypni.includes('post')) {
    try {
      post = vytvorPost(renderer, { w: 1920 * (barvy.pomer || 1), h: 1080 * (barvy.pomer || 1), msaa: P.get('aa') !== '0', vzorky: P.get('aa') === '2' ? 2 : 4 });   /* ?aa=0 bez MSAA, ?aa=2 dva vzorky */
      if (!post || !post.ok) post = null;
    } catch (e) { post = null; }
  }
  const UKAZ = { ao: 1, lm: 2, bloom: 3, zare: 3, hloubka: 4, horke: 5 };
  const sila = {
    zare: cislo('bloom', 1, 0, 2), mlha: cislo('mlha', 1, 0, 2), exp: cislo('expozice', 1, 0.5, 2), ukaz: UKAZ[P.get('ukaz')] || 0,
    bezZare: vypni.includes('bloom'), bezMlhy: vypni.includes('mlha'),
  };
  const nocSurova = new THREE.Color().setRGB(barvy.noc[0] / 255, barvy.noc[1] / 255, barvy.noc[2] / 255, THREE.LinearSRGBColorSpace);   /* do HDR cíle bez převodu */
  if (post) {
    U.uZisk.value = 1;
    U.uKaluzSila.value = vypni.includes('kaluze') ? 0 : 1;
    kaluze.visible = U.uKaluzSila.value > 0;
  }
  let posledni = 0;
  function kresli() {
    U.uMpp.value = 2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) / 1080;
    if (!vypni.includes('lm')) svetelnaMapa();
    if (!post) { renderer.render(scena, kamera); return; }
    /* náběh okluze po rozbalení obrázku (bez skoku; s omezeným pohybem hned) */
    const ted = performance.now(), dt = posledni ? Math.min(0.1, (ted - posledni) / 1000) : 0; posledni = ted;
    ao.ted = REDUKCE ? ao.cil : ao.ted + (ao.cil - ao.ted) * (1 - Math.exp(-dt * 2.5));
    if (ao.cil && ao.ted > 0.995) ao.ted = 1;
    U.uAoSila.value = ao.ted * ao.max;
    try {
      renderer.setClearColor(nocSurova, 1);
      renderer.setRenderTarget(post.cil); renderer.clear(); renderer.render(scena, kamera);
      renderer.setRenderTarget(null); renderer.setClearColor(noc, 1);
      post.kresli({ kamera, U, vypni, sila });
    } catch (e) {
      /* cokoli selže: zpět na přímé kreslení, natrvalo */
      post = null; U.uZisk.value = 0; U.uAoSila.value = 0; U.uKaluzSila.value = 0; kaluze.visible = false;
      renderer.setRenderTarget(null); renderer.setClearColor(noc, 1); renderer.render(scena, kamera);
    }
  }

  return { renderer, kamera, scena, U, kresli, budovy, ulice, LM_S, styl: { data: stylData, tex: stylTex } };
}
