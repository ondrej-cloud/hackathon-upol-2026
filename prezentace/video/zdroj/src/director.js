// REŽIE ÚVODU (sedm kroků, viz docs/ZADANI-ANIMACE.md a docs/ZABERY.json). Čistá funkce času filmu t [s] → parametry p.
// Film je JEDEN nepřerušený záběr rozdělený na úseky; každý úsek = děj kroku (akce) + klidný dojezd, při kterém kamera skoro stojí
// a jen se převaluje mlha a doznívá provoz (web při stisku během dojezdu prolne do začátku dalšího úseku).
//   1 černá · 2 z černé vystoupí ulice před fakultou ve 3:00 · 3 jedno auto · 4 kamera klesne k vozovce, bílý kruh
//   5 zrychlený den 3:00 → 15:00 · 6 zpět noc, lampa svítí stejně, kamera k hlavě lampy · 7 výstup nad fakultu a Envelopa Hub
//   a do pohledu na celé město; hodiny se přetočí na 17:00 a běží večerem, ulice se tlumí jedna po druhé.
// V obraze není žádný text: titulky, hodiny a počítadlo kreslí web (prezentace/deck/js/s00-uvod.js) podle STEJNÉ tabulky časů.
import { clamp, lerp } from './core/util.js';

// ---------- tabulka kroků (shodná s docs/ZABERY.json a s TRVANI ve webu) ----------
export const REZ = true;      // zadání 2, část C: kamera dojede ke skutečnému senzoru a vozovka se otevře v řezu (false = původní krok 4: kruh před fakultou)
// Úprava D (21. 11. večer): senzor a řez jsou NAKRESLENÉ před fakultou, 10 m před původní kamerou. Jízda ulicí ke skutečnému místu
// u U Reálky odpadá (i s dlouhou závěrkou byla rozmazaná). Skutečný senzor profilu 550 leží o 400 m dál; říkají to poznámky řečníka.
// false = část C podle zadání 2 (jízda ke skutečnému senzoru; zmrazený zdroj je ve src_C).
export const U_FAKULTY = true;
// Varianta S1 „zemní světlo“ (22. 11. ráno): vozovka zůstává celá (řez zrušen, p.cut = 0). Dva senzory pod kulatou zátkou studeného
// asfaltu; v kroku 4 kamera klesne na makro k bližšímu senzoru, zátka zprůhlední jako mléčné sklo a senzor pod ní měkce svítí
// (p.sReveal, kreslí faculty-set.js), pak kamera poodjede do širšího nízkého záběru (CAM.rez5) a auto ve 4,4 s přejede senzor.
export const S1 = true;
export const AKCE = [0, 1.0, 3.0, 5.0, REZ ? (U_FAKULTY ? 6.0 : 8.0) : 3.5, 8.0, 6.0, 9.0];      // děj kroku k [s]
export const DOJEZD = [0, 0.0, 14.0, 6.0, 8.0, 6.0, 8.0, 4.0];   // klidný dojezd [s]
export const START = (() => { const s = [0, 0]; for (let k = 2; k <= 8; k++) s[k] = s[k - 1] + AKCE[k - 1] + DOJEZD[k - 1]; return s; })();   // START[k] = začátek kroku k, START[8] = konec
export const DURATION = START[8];
export const KROKY = Array.from({ length: 7 }, (_, i) => ({ krok: i + 1, start: START[i + 1], akce: AKCE[i + 1], dojezd: DOJEZD[i + 1], konecAkce: START[i + 1] + AKCE[i + 1], konec: START[i + 2] }));

// Ustálený stav pro testy modulů (director=0)
export const DEFAULT_P = {
  simHour: 18.5, daylight: null,
  reveal: 1e6, revealOrigin: [777.8, 275.2], revealWidth: 220,
  sky: 1, assemble: 1, cloud: 0,
  lampsOn: 1, dim: 0, traffic: 1, trafficClock: 0, trails: 0, event: 0, quiet: 0,
  heroCarU: NaN, heroCarOn: 0, heroCarV: -2.2, heroCarDir: -1, heroCarGlare: 1, ring: 0, ringMark: 0, ringPos: null, here: 0, net: 0, cut: 0, pulse: 0, pulse2: 0, flow: 0,
  sensors: 0, beams: 0, counter: 0,
  holo: 0, holoHarm: 1, holoForecast: 0, holoProject: 0, panels: 0,
  hud: 0, hudClock: 0, hudGauges: 0, hudGraph: 0, steps: 0, step: 0, callouts: 0, hudResult: 0, captions: 0, stadium: 0, netfill: 0, netfillOn: 0, levels: 0,
  title: 0,
  focusDist: 900, aperture: 0, exposure: 1, bloom: 1, flash: 0, glitch: 0, grain: 0.5, ca: 0.2, vignette: 1, anamorphic: 0.4, fade: 1, letterbox: 0,
  fogDensity: 0.00016, fogHeight: 420,
};

const H = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };       // stejné vyhlazení jako Svetlo.hladce ve webu
const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ---------- místo: souřadnice ulice → svět ----------
const FA = [750, 340], FD = [0.502, -0.865], FR = [0.865, 0.502];
const W3 = (u, v, y) => [FA[0] + FD[0] * u + FR[0] * v, y, FA[1] + FD[1] * u + FR[1] * v];
const SM = U_FAKULTY ? { u: 80.5, v: -2.2 } : { u: 481.0, v: -2.6 };   // senzor v západním pruhu (u, v); řez je jáma u (SM.u − 5)…SM.u × v (SM.v ∓ 1,75)
const CAM = {
  oko:   { pos: W3(70.0, -6.5, 1.65), cil: W3(150, 26, 7.0), fov: 40 },      // výška očí u západního obrubníku (před řadou stromů), přes ulici fakulta
  oko2:  { pos: W3(71.3, -5.9, 1.65), cil: W3(150, 26, 7.0), fov: 40 },      // konec sotva znatelného přiblížení
  dole:  { pos: W3(75.5, -4.5, 0.95), cil: W3(93, 1.5, 0.25), fov: 40 },     // nízko nad vozovkou, pohled mírně dolů na asfalt a proud aut
  lampa: { pos: W3(106.2, -3.2, 9.85), cil: W3(112.6, 4.4, 10.25), fov: 36 }, // 10 m od hlavy skutečné lampy, za ní okna fakulty
  nad1:  { pos: W3(96, -40, 60), cil: W3(105, 70, 0), fov: 40 },             // nad střechami: fakulta a Envelopa Hub
  nad2:  { pos: W3(80, -200, 330), cil: W3(100, 150, 0), fov: 38 },
  // --- místo skutečného senzoru (profil 550, roh 17. listopadu a U Reálky): řez vozovkou u 478–484,5, senzor v západním pruhu (481; −2,6) ---
  // řez: jáma u 476,0–481,0 × v −4,35…−0,85 (celý západní pruh), hloubka 1,05 m; severní stěna u = 481,0 je rovina řezu, senzor v ní uprostřed (v −2,6)
  prijezd: { pos: W3(SM.u - 4.4, SM.v, 0.42), cil: W3(SM.u, SM.v, 0.0), fov: 40 },      // konec jízdy: nízko nad asfaltem v ose pruhu, 4,4 m před senzorem
  rez:    { pos: W3(SM.u - 2.5, SM.v, -0.22), cil: W3(SM.u, SM.v, -0.05), fov: 40 },    // V ŘEZU: 0,3 m pod vozovkou, 2,5 m od stěny, pohled mírně vzhůru; hrana vozovky ve 42 % výšky obrazu, senzor na ní uprostřed
  makro:  { pos: W3(SM.u - 0.84, SM.v - 0.36, 0.40), cil: W3(SM.u + 2.6, SM.v + 1.10, -0.30), fov: 40 },   // S1: 0,9 m od senzoru, 0,31 m nad vozovkou, mírně dolů; senzor kousek pod středem obrazu
  rez5:   { pos: W3(SM.u - 6.6, SM.v - (S1 ? 3.7 : 3.0), S1 ? 1.30 : 1.15), cil: W3(SM.u + 1.0, SM.v + 1.0, 0.55), fov: 40 },      // nízko u západního obrubníku, pohled podél ulice: řez s kruhem dole, ulice a obloha nahoře (den v kroku 5 je nejjasnější místo úvodu)
  lampaS: { pos: W3(462.7, -5.39, 9.7), cil: W3(469.1, 2.21, 10.1), fov: 36 },      // 10 m od hlavy nejbližší lampy (stožár u 469,1; v 4,5), stejný úhel jako dřív u fakulty
  mesto: { pos: [-1700, 2400, 120], cil: [700, 0, 60], fov: 34 },            // město od západu, strmý pohled shora (bez tmavého pásu na obzoru); fakulta je v horní třetině
  mesto2: { pos: [-1730, 2440, 120], cil: [700, 0, 60], fov: 34 },
};
export const SENZOR = { u: SM.u, v: SM.v, v2: 1.4 };            // senzory v západním a východním pruhu (shodné s CUT_SENSOR v src/core/glsl.js)
export const STAGE = { car: { v: -2.2, speed: 15.0, uPass: 70.0, tPass: 4.2 },
  car2: { v: SENZOR.v, speed: 15.0, uPass: SENZOR.u, tPass: U_FAKULTY ? 4.4 : 6.9 },                 // krok 4 (REZ): druhé auto přejede senzor v čase tPass od stisku
  ring: REZ ? W3(SENZOR.u, SENZOR.v, 0) : W3(80.5, -2.2, 0), lamp: REZ && !U_FAKULTY ? W3(469.1, 2.21, 10.1) : W3(112.6, 4.4, 10.3) };
export const LAMPA = () => (REZ && !U_FAKULTY ? CAM.lampaS : CAM.lampa);       // lampa, ke které kamera v kroku 6 vystoupá a od které v kroku 7 odlétá

// nerovnoměrný Catmull-Rom (Hermite) přes klíče [t, hodnota[]]
function track(keys, t) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)];
  const h = k2[0] - k1[0], u = (t - k1[0]) / h, u2 = u * u, u3 = u2 * u;
  return k1[1].map((_, c) => { const d1 = (k2[1][c] - k1[1][c]) / h;
    const m1 = i === 0 ? 0 : 0.5 * (d1 + (k1[1][c] - k0[1][c]) / (k1[0] - k0[0]));        // na začátku a konci nulová rychlost (plynulý rozjezd a dojezd)
    const m2 = i === n - 2 ? 0 : 0.5 * (d1 + (k3[1][c] - k2[1][c]) / (k3[0] - k2[0]));
    return (2 * u3 - 3 * u2 + 1) * k1[1][c] + (u3 - 2 * u2 + u) * h * m1 + (-2 * u3 + 3 * u2) * k2[1][c] + (u3 - u2) * h * m2; });
}
const key = (t, c) => [t, [...c.pos, ...c.cil, c.fov]];
// KROK 7 – ODLET „VÝTAHEM“ (zadání 2, část A): kamera couvá od lampy po jediné svislé rovině (stálý azimut = směr, ze kterého
// se na lampu dívala na konci kroku 6), celou dobu míří na hlavu lampy, vzdálenost roste exponenciálně (rovnoměrné oddalování),
// úhel nad obzorem i výška jen rostou. Jeden rozjezd a jeden dojezd (S5 = nulová rychlost i zrychlení na obou koncích),
// žádné uhýbání do stran, žádné natáčení sem a tam, náklon nula.
export const ODLET = { T: 7.2, d1: 3440, e1: 45, fov1: 34 };     // trvání pohybu [s], konečná vzdálenost od lampy [m], konečný úhel nad obzorem [°], konečný záběr
const S5 = (x) => { x = clamp(x, 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); };
export function odlet(a, od = LAMPA()) {
  const T0 = od.cil, P0 = od.pos, dx = P0[0] - T0[0], dy = P0[1] - T0[1], dz = P0[2] - T0[2];
  const h0 = Math.hypot(dx, dz), d0 = Math.hypot(h0, dy), e0 = Math.atan2(dy, h0), ax = dx / h0, az = dz / h0;
  const s = S5(a / ODLET.T), d = d0 * Math.pow(ODLET.d1 / d0, s), e = e0 + (ODLET.e1 * Math.PI / 180 - e0) * s;
  return { pos: [T0[0] + ax * d * Math.cos(e), T0[1] + d * Math.sin(e), T0[2] + az * d * Math.cos(e)], cil: [T0[0], T0[1], T0[2]], fov: od.fov + (ODLET.fov1 - od.fov) * s };
}

/** krok a místní čas: k = 1..7, a = čas děje (0..AKCE[k]), q = čas v dojezdu (0..DOJEZD[k]) */
export function krokAt(t) {
  t = clamp(t, 0, DURATION - 1e-6);
  let k = 1; while (k < 7 && t >= START[k + 1]) k++;
  const tau = t - START[k];
  return { k, tau, a: Math.min(tau, AKCE[k]), q: Math.max(0, tau - AKCE[k]) };
}

// ---------- hodiny (hodina v týdnu; pondělí 3:00 = 3) ----------
// krok 6: 15:00 → 3:00 za 3 s; soumrak (15:30–17:40) běží pomaleji, aby se jas neměnil rychleji než zhruba za vteřinu
export const NOC6 = 3.6;   // krok 6: za jak dlouho doběhnou hodiny z 15:00 do 3:00 (soumrak 1,6 s, noc 2,0 s)
export function hodina6(a) { if (a <= 1.6) return 15 + 2.67 * Math.pow(Math.max(0, a) / 1.6, 1.5); const x = Math.min(1, (a - 1.6) / 2.0); return 17.67 + 9.33 * (0.537 * (x - 2 * x * x + x * x * x) + 3 * x * x - 2 * x * x * x); }
export const ZPET = 2.4;   // krok 7: jak dlouho se hodiny vracejí z 3:00 na 17:00
// VARIANTA T1 (22. 11.): v kroku 7 se po rozsvícení značky „tady“ rozsvítí po městě bílé body na místech 121 měřených míst mapy
// prezentace (modules/sensor-net.js). Vlna začne, když p.here = 0,8 (H(0,713) = 0,80), a p.net běží 0 → 1 za NET.T s
// (vlna 2,0 s + doznění pulzu posledního bodu); t0 je čas děje kroku 7.
export const NET = { t0: 4.4 + 0.713 * 1.4, T: 4.0 };
export function hodinaAt(k, a) {
  if (k <= 4) return 3;
  if (k === 5) return 3 + 12 * H(a / 8.0);
  if (k === 6) return hodina6(a);
  if (a < ZPET) return 27 - 10 * H(a / ZPET);                     // zpět na 17:00 téhož večera (pomalu: okna domů se rozsvěcují přes vteřinu, ne skokem)
  if (a < 5.0) return 17 + 2.0 * (a - ZPET) / (5.0 - ZPET);                 // během výstupu jen 17:00 → 19:00
  return 19 + 4.5 * clamp((a - 5.0) / (AKCE[7] - 5.0), 0, 1);   // nad městem 19:00 → 23:30: ulice se tlumí jedna po druhé
}

// ---------- kamera ----------
function cameraAt(k, a, q) {
  const e2 = 0.18 * H(a / AKCE[2]) + 0.15 * clamp(q / DOJEZD[2], 0, 1);                    // sotva znatelné přiblížení
  const e3 = 0.33 + 0.22 * H(a / AKCE[3]) + 0.10 * clamp(q / DOJEZD[3], 0, 1);
  const eye = (e) => ({ pos: mix3(CAM.oko.pos, CAM.oko2.pos, e), cil: CAM.oko.cil, fov: 40 });
  if (k <= 1) return eye(0);
  if (k === 2) return eye(e2);
  if (k === 3) return eye(e3);
  if (REZ && k >= 4) {
    if (k === 4) return U_FAKULTY ? sestup(a + q, eye(0.65)) : jizda(a + q, eye(0.65));   // výstup z řezu doběhne v dojezdu
    const c5 = { pos: CAM.rez5.pos, cil: CAM.rez5.cil };
    if (k === 5) return { pos: c5.pos, cil: c5.cil, fov: 40 };
    if (k === 6) { const u = H((a - 3.0) / 3.0), uy = H(clamp((a - 3.0) / 3.0, 0, 1) ** 0.75);                    // nejdřív nahoru, pak k hlavě lampy
      const L6 = LAMPA();
      const pos = mix3(c5.pos, L6.pos, u); pos[1] = lerp(c5.pos[1], L6.pos[1], uy);
      return { pos, cil: mix3(c5.cil, L6.cil, H((a - 3.0) / 2.4)), fov: lerp(40, L6.fov, u) }; }
    return odlet(a);
  }
  const creep = (s) => { const d = [CAM.dole.cil[0] - CAM.dole.pos[0], 0, CAM.dole.cil[2] - CAM.dole.pos[2]], L = Math.hypot(d[0], d[2]); return [CAM.dole.pos[0] + d[0] / L * s, CAM.dole.pos[1], CAM.dole.pos[2] + d[2] / L * s]; };
  if (k === 4) { const s = eye(0.65), u = H(a / 2.0), uy = H(clamp(a / 2.0, 0, 1) ** 0.8);
    const pos = mix3(s.pos, CAM.dole.pos, u); pos[1] = lerp(s.pos[1], CAM.dole.pos[1], uy);
    return { pos, cil: mix3(s.cil, CAM.dole.cil, u), fov: 40 }; }
  if (k === 5) return { pos: creep(0.30 * (a / AKCE[5]) + 0.08 * clamp(q / DOJEZD[5], 0, 1)), cil: CAM.dole.cil, fov: 40 };
  if (k === 6) { const p0 = creep(0.38), u = H((a - 3.0) / 3.0), uy = H(clamp((a - 3.0) / 3.0, 0, 1) ** 0.75);      // nejdřív nahoru, pak k lampě
    const pos = mix3(p0, CAM.lampa.pos, u); pos[1] = lerp(p0[1], CAM.lampa.pos[1], uy);
    return { pos, cil: mix3(CAM.dole.cil, CAM.lampa.cil, H((a - 3.0) / 2.4)), fov: lerp(40, CAM.lampa.fov, u) }; }      // záběr dojede na hodnotu, kterou krok 7 začíná (žádný skok)
  return odlet(a);                                                 // v dojezdu kamera stojí (hýbe se jen provoz a tlumení ulic)
}

// KROK 4 (REZ) – JÍZDA KE SKUTEČNÉMU SENZORU: jeden plynulý pohyb po kraji vozovky na sever (rozjezd i dojezd S5), nízko, rovně,
// lampy ubíhají nad hlavou; u rohu U Reálky kamera klesne skoro k asfaltu k místu, kde se vozovka otevře. Pohled: nejdřív z fakulty
// na ulici před sebe, na konci k senzoru.
export const JIZDA = { T: 4.6, vJizda: -0.9, yJizda: 2.0, otevri: [4.5, 5.7], dolu: [5.3, 6.4], ven: [7.3, 8.3] };   // jízda osou západního pruhu ve výšce 1,7 m; kdy se řez otevírá, kdy kamera klesá do řezu a kdy z něj stoupá
function jizda(a, od) {
  const u0 = 70.0 + 1.3 * 0.65, v0 = -6.5 + 0.6 * 0.65, y0 = od.pos[1];             // poloha „oka“ na konci kroku 3 v souřadnicích ulice
  const s = S5(a / JIZDA.T), uE = 476.6, yE = 0.42;                                  // = CAM.prijezd
  const u = u0 + (uE - u0) * s;
  const v = lerp(lerp(v0, JIZDA.vJizda, H(s / 0.12)), -2.6, H((s - 0.80) / 0.20));  // po rozjezdu rovně středem vozovky (daleko od zaparkovaných aut), na konci do osy západního pruhu
  const y = lerp(lerp(y0, JIZDA.yJizda, H(s / 0.12)), yE, H((s - 0.78) / 0.22));
  const pred = W3(u + 80, JIZDA.vJizda, 1.2);                                      // bod na ulici 80 m před kamerou
  let cil = mix3(od.cil, pred, H(s / 0.10));
  cil = mix3(cil, CAM.prijezd.cil, H((s - 0.72) / 0.28));
  let pos = W3(u, v, y);
  // klesnutí do řezu (vozovka už je otevřená) a po přejezdu auta výstup šikmo nad řez
  const dolu = H((a - JIZDA.dolu[0]) / (JIZDA.dolu[1] - JIZDA.dolu[0])), ven = S5((a - JIZDA.ven[0]) / (JIZDA.ven[1] - JIZDA.ven[0]));
  pos = mix3(pos, CAM.rez.pos, dolu); cil = mix3(cil, CAM.rez.cil, dolu);
  pos = mix3(pos, CAM.rez5.pos, ven); cil = mix3(cil, CAM.rez5.cil, ven);
  return { pos, cil, fov: 40 };
}

// KROK 4 (U_FAKULTY) – BEZ JÍZDY: kamera se od obrubníku jedním klidným pohybem přesune nízko nad vozovku do osy pruhu, 4,4 m před
// senzor, a pohled se plynule stočí z fakulty na vozovku (otáčí se SMĚR pohledu, ne cíl: žádné trhnutí na konci). Vozovka se před
// kamerou otevře, kamera klesne do řezu, auto přejede senzor a kameru, výstup šikmo nad řez.
export const SESTUP = { T: 1.8, ven: [3.0, 4.3] };     // S1: sestup na makro 0–1,8 s, odjezd do širšího záběru 3,2–4,3 s
const smerK = (p, c) => { const dx = c[0] - p[0], dy = c[1] - p[1], dz = c[2] - p[2]; return [Math.atan2(dx, dz), Math.atan2(dy, Math.hypot(dx, dz))]; };   // azimut, sklon
// prolnutí dvou záběrů: poloha lineárně (výška vlastní křivkou), SMĚR pohledu úhlově (žádné trhnutí cíle), vzdálenost cíle lineárně
function prolni(c0, c1, s, sy = s) {
  const pos = mix3(c0.pos, c1.pos, s); pos[1] = lerp(c0.pos[1], c1.pos[1], sy);
  const [a0, s0] = smerK(c0.pos, c0.cil), [a1, s1] = smerK(c1.pos, c1.cil);
  let da = a1 - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
  const az = a0 + da * s, sk = s0 + (s1 - s0) * s;
  const d0 = Math.hypot(c0.cil[0] - c0.pos[0], c0.cil[1] - c0.pos[1], c0.cil[2] - c0.pos[2]), d1 = Math.hypot(c1.cil[0] - c1.pos[0], c1.cil[1] - c1.pos[1], c1.cil[2] - c1.pos[2]);
  const d = lerp(d0, d1, s);
  return { pos, cil: [pos[0] + Math.sin(az) * Math.cos(sk) * d, pos[1] + Math.sin(sk) * d, pos[2] + Math.cos(az) * Math.cos(sk) * d] };
}
function sestup(a, od) {
  const M = CAM.makro;
  // během odhalení (1,5–3,4 s) se kamera nepatrně přisouvá (4 cm), ať obraz žije; náběh i doběh hladký
  const cr = 0.04 * H((a - 1.4) / 2.0), dh = [M.cil[0] - M.pos[0], 0, M.cil[2] - M.pos[2]], Lh = Math.hypot(dh[0], dh[2]);
  const Mc = { pos: [M.pos[0] + dh[0] / Lh * cr, M.pos[1] - 0.012 * H((a - 1.4) / 2.0), M.pos[2] + dh[2] / Lh * cr], cil: [M.cil[0] + dh[0] / Lh * cr, M.cil[1], M.cil[2] + dh[2] / Lh * cr] };
  const s = S5(a / SESTUP.T), sy = S5(clamp(a / SESTUP.T, 0, 1) ** 0.8);
  let c = prolni(od, Mc, s, sy);
  const ven = S5((a - SESTUP.ven[0]) / (SESTUP.ven[1] - SESTUP.ven[0]));
  if (ven > 0) c = prolni(c, CAM.rez5, ven, S5(clamp((a - SESTUP.ven[0]) / (SESTUP.ven[1] - SESTUP.ven[0]), 0, 1) ** 0.9));
  return { pos: c.pos, cil: c.cil, fov: 40 };
}

// ---------- rychlost pohybu aut (integrál = trafficClock) ----------
function trafficSpeedAt(t) {
  const { k, a, q } = krokAt(t);
  if (k === 5) return 1 + 6.0 * H(a / 0.8) * (1 - 0.75 * H((a - 7.2) / 0.8)) - 0.0 * q;      // den zrychleně; v dojezdu (15:00) proud dál plyne
  if (k === 6) return 1 + (2.5 + 4.5 * H(a / 0.5)) * (1 - H((a - 2.4) / 0.8));
  if (k === 7) return 1 + 3.0 * H((a - 1.2) / 0.8);
  return 1;
}
const CLK0 = 300 + ((typeof location !== 'undefined' && Number(new URLSearchParams(location.search).get('clk'))) || 0);   // posun fáze provozu (ladění: ?clk=7)
const CLOCK = (() => { const n = Math.ceil(DURATION * 50) + 4, arr = new Float32Array(n + 2); let c = CLK0; for (let i = 0; i <= n + 1; i++) { arr[i] = c; c += trafficSpeedAt(Math.min(DURATION - 1e-4, i * 0.02)) * 0.02; } return arr; })();
const trafficClockAt = (t) => { const x = clamp(t, 0, DURATION) * 50, i = Math.floor(x); return lerp(CLOCK[i], CLOCK[i + 1], x - i); };

// ---------- vedlejší scéna: jedna lampa (zůstává kvůli starším klipům) ----------
const SCENE = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('scene')) || '';

// ---------- hlavní funkce ----------
export function direct(t) {
  const p = { ...DEFAULT_P };
  const { k, a, q } = krokAt(t);
  p.t = t; p.krok = k; p.krokA = a; p.krokQ = q;
  p.simHour = hodinaAt(k, a);
  if (k === 7) p.daylight = p.simHour < 18.3 ? 0.07 * (1 - H((p.simHour - 17.0) / 1.3)) : 0;   // v listopadu je v 17:00 už skoro tma: při návratu do večera se obraz nerozjasní skokem
  p.trafficClock = trafficClockAt(t);
  const c = cameraAt(k, a, q);
  p.cam = { pos: c.pos, target: c.cil, fov: c.fov, roll: 0, near: c.pos[1] < 30 ? 0.25 : 2 };
  const dist = Math.hypot(c.pos[0] - c.cil[0], c.pos[1] - c.cil[1], c.pos[2] - c.cil[2]);

  // --- krok 1 černá; krok 2 obraz vystoupí z černé ---
  p.fade = k === 1 ? 0 : k === 2 ? H(a / AKCE[2]) : 1;

  // --- provoz: v nočních krocích je ulice prázdná (jen jedno auto v kroku 3) ---
  p.quiet = k <= 4 ? 1 : k === 5 ? 1 - H(a / 1.0) : k === 6 ? H((a - 1.4) / 1.1) : 1 - H(a / 1.2);
  p.trails = k === 5 ? 0.9 * H(a / 0.8) * (1 - 0.65 * H((a - 7.2) / 0.8)) : k === 6 ? (0.32 + 0.18 * H(a / 0.5)) * (1 - H((a - 2.1) / 0.9)) : k === 7 ? 0.55 * H((a - 1.2) / 0.8) : 0;
  const tau = a + q;                                             // čas od stisku včetně dojezdu (auto po průjezdu jede dál, nezamrzne)
  if (k === 3) { p.heroCarU = STAGE.car.uPass + STAGE.car.speed * (STAGE.car.tPass - tau); p.heroCarOn = H(a / 1.2) * (1 - H((tau - 7.0) / 1.5)); p.heroCarV = STAGE.car.v; p.heroCarDir = -1; }
  if (REZ && k === 4) {                                          // druhé auto: z dálky od severu, přejede senzor a mine kameru
    const c2 = STAGE.car2; p.heroCarU = c2.uPass + c2.speed * (c2.tPass - tau); p.heroCarV = c2.v; p.heroCarDir = -1; p.heroCarGlare = S1 ? 0.06 : 0.5; p.heroCarBeam = S1 ? 0.4 : 1; p.heroCarPaint = S1 ? 1 : 0;   // S1: kamera je nízko v ose pruhu (ne v řezu) → oslnění ztlumit víc, jas nesmí skočit
    p.heroCarOn = U_FAKULTY ? H(a / 1.2) * (1 - H((tau - 9.0) / 1.5)) : H((a - 2.4) / 1.2) * (1 - H((tau - 11.0) / 1.5));
  }

  // --- krok 4: bílý kruh na asfaltu (znázornění počítání); slabá stopa zůstane, při návratu do noci zmizí ---
  if (REZ) {
    const tP = STAGE.car2.tPass, x = tau - tP;                   // okamžik přejezdu senzoru
    const OT = U_FAKULTY ? [1.7, 2.9] : JIZDA.otevri;
    p.cut = S1 ? 0 : k === 4 ? H((a - OT[0]) / (OT[1] - OT[0])) : k === 5 ? 1 : k === 6 ? 1 - H((a - 1.4) / 1.3) : 0;                   // S1: řez zrušen, vozovka je celá
    p.sReveal = S1 && k === 4 ? H((a - 1.6) / 0.6) * (1 - H((a - 2.95) / 0.55)) : 0;      // S1: zátka zprůhlední jako mléčné sklo, senzor pod ní měkce svítí, pak zase zmatní
    p.pulse = k === 4 && x > 0 ? H(x / 0.10) * Math.exp(-Math.max(0, x - 0.10) / 0.55) : 0;                     // jeden bílý pulz senzoru (rychlý náběh, klidné doznění)
    p.flow = k === 4 ? (S1 ? 0.22 * H((x - 0.7) / 1.6) : 0.22 * p.cut) : k === 5 ? Math.max(0.22, H((p.simHour - 4.6) / 2.6)) : k === 6 ? Math.max(0.22 * p.cut, 1 - H((a - 0.5) / 1.6)) : 0;   // slabý klidový svit: senzor je v otevřeném řezu vidět i bez auta                       // ve dne se pulzy slijí do klidného svitu
    p.ring = k === 4 ? clamp(x / 2.3, 0, 1) : k > 4 ? 1 : 0;
    p.ringMark = S1 ? 0 : k === 4 ? H((x - 0.4) / 1.2) : k === 5 ? 1 : k === 6 ? 1 - H(a / 1.5) : 0;   // S1: trvalá stopa je tenký kroužek přímo na zátce (p.senRing), ne velký kruh
    p.senRing = S1 ? (k === 4 ? H((a - 2.95) / 0.8) : k === 5 ? 1 : k === 6 ? 1 - H((a - 3.5) / 2.0) : 0) : 0;   // S1: klidový kroužek zátky, z širokého záběru viditelný
    p.ringPos = [STAGE.ring[0], STAGE.ring[2]];
  } else {
    p.ring = k === 4 ? clamp((a - 1.2) / 2.3, 0, 1) : k > 4 ? 1 : 0;
    p.ringMark = k === 4 ? H((a - 1.8) / 1.2) : k === 5 ? 1 : k === 6 ? 1 - H(a / 1.5) : 0;
  }
  p.here = k === 7 ? H((a - 4.4) / 1.4) : 0;                     // „tady stojíme“ při pohledu na celé město
  p.net = k === 7 ? clamp((a + q - NET.t0) / NET.T, 0, 1) : 0;   // T1: síť senzorů města – vlna od značky, až je značka vidět (p.here = 0,8)

  // --- lampy: do kroku 6 svítí pořád stejně (v noci naplno, přes den zhasnuté); v kroku 7 se ulice tlumí podle provozu ---
  p.lampsOn = 1;
  p.lampFade = k === 5 ? 2.2 : k === 6 ? 1.7 : 0.5;            // při časosběru se lampy zhasínají a rozsvěcují plynule (asi vteřinu filmu)
  p.dim = k === 7 ? H((a - 1.2) / 1.0) : 0;
  p.levels = k === 7 ? 0.72 * H((a - 3.0) / 1.8) : 0;            // pás úrovně každé hlavní a sběrné ulice při pohledu shora
  p.event = 0;

  // --- post: mělká hloubka ostrosti („model na stole“), klidná expozice ---
  const dRing = Math.hypot(c.pos[0] - STAGE.ring[0], c.pos[1] - (S1 ? 0.09 : 0), c.pos[2] - STAGE.ring[2]);   // S1: ostří na horní plochu zátky (makro 0,95 m)
  const dLamp = Math.hypot(c.pos[0] - STAGE.lamp[0], c.pos[1] - STAGE.lamp[1], c.pos[2] - STAGE.lamp[2]);
  if (k <= 3) { p.focusDist = 46; p.aperture = 0.22; }
  else if (S1 && k === 4) { const w = H((a - 0.5) / 1.2), sir = H((a - 3.2) / 0.6); p.focusDist = lerp(lerp(46, dRing, w), 2.0 * dRing, sir); p.aperture = lerp(lerp(0.22, 0.16, w), 0.05, sir); }   // S1: mělká hloubka ostrosti jen v makru; od odjezdu (3,8 s) ostrý široký záběr
  else if (S1 && k === 5) { p.focusDist = 2.0 * dRing; p.aperture = 0.05; }
  else if (S1 && k === 6) { const u = H((a - 3.0) / 3.0); p.focusDist = lerp(2.0 * dRing, dLamp, u); p.aperture = lerp(0.05, 0.13, u); }
  else if (REZ && k === 4) { const w = S1 ? H((a - 0.5) / 1.2) : U_FAKULTY ? H((a - 0.8) / 1.4) : H((a - 3.4) / 1.4); p.focusDist = lerp(46, dRing, w); p.aperture = lerp(0.22, 0.16, w); }   // u řezu ostře na senzor, vrstvy musí být čitelné
  else if (REZ && k === 5) { p.focusDist = dRing; p.aperture = 0.16; }
  else if (k === 4) { p.focusDist = lerp(46, dRing, H(a / 2.0)); p.aperture = lerp(0.22, 0.32, H(a / 2.0)); }
  else if (k === 5) { p.focusDist = dRing; p.aperture = 0.32; }
  else if (k === 6) { const u = H((a - 3.0) / 3.0); p.focusDist = lerp(dRing, dLamp, u); p.aperture = lerp(REZ ? 0.16 : 0.32, 0.13, u); }      // u lampy menší clona: hlava ostrá, fasáda za ní měkká
  else { p.focusDist = a < 2.0 ? lerp(dLamp, dist, H(a / 2.0)) : dist; p.aperture = lerp(0.13, 0.22, H(a / 5.0)); }
  p.exposure = 1.0;
  // (dosvit expozicí zrušen: jas průjezdu teď tvaruje samotné auto – strop záře zblízka a závoj u okraje obrazu)
  p.bloom = 1.0;
  p.anamorphic = k === 6 ? lerp(0.4, 0.08, H((a - 3.0) / 3.0)) : k === 7 ? 0.1 : 0.4;   // u lampy bez vodorovné šmouhy přes svítidlo
  p.fogDensity = c.pos[1] < 40 ? 0.00030 : lerp(0.00030, 0.00013, clamp((c.pos[1] - 40) / 600, 0, 1));
  p.fogHeight = 420;
  void SCENE;
  return p;
}
