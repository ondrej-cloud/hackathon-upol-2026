// Sdílený "matematický model" světa animace – JEDINÝ zdroj pravdy pro dopravu, lampy, okna a slunce.
// Stejné funkce existují v JS (pro HUD/grafy) i v GLSL (GLSL_MODEL pro shadery). Čas = hodina v týdnu hw (Po 00:00 = 0).
//
// Odpovídá projektu „Světlo na míru“:
//  • týdenní průběh provozu = SKUTEČNÁ data ze senzorů v Olomouci (medián 42 míst, data/project.json → weekProfile)
//  • stmívání podle normy ČSN CEN/TR 13201-1 / Plánu VO: třída podle poměru intenzita/kapacita
//      vysoká > 45 %, střední 15–45 %, nízká < 15 %;  klesne-li provoz o stupeň, smí osvětlení o třídu dolů: 100 % → 75 % → 50 %
//      (s rezervou 20 % na chybu modelu). Místní ulice (nízká intenzita) se netlumí.
//  • třídy silnic cls: 0 dálnice/rychlostní, 1 hlavní (primary), 2 hlavní II/III (secondary), 3 sběrná (tertiary),
//                      4 místní (residential), 5 účelová (service), 6 pěší zóna, 7 chodník/stezka

export const SUNRISE = 7.2, SUNSET = 16.07;        // Olomouc, konec listopadu (SEČ)
export const LEVELS = [1.0, 0.75, 0.5];             // úrovně stmívání podle normy
export const RESERVE = 1.2;                         // rezerva 20 % na chybu předpovědi
export const CLASS_FACTOR = [1.0, 1.0, 0.8, 0.5, 0.12, 0.05, 0.04, 0.02]; // špička provozu vůči kapacitě dle třídy silnice
export const DAY_NAMES = ['PO', 'ÚT', 'ST', 'ČT', 'PÁ', 'SO', 'NE'];
export const DAY_NAMES_LONG = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];

const g = (x, mu, s) => { const d = (x - mu) / s; return Math.exp(-0.5 * d * d); };
const gw = (h, mu, s) => g(h, mu, s) + g(h - 24, mu, s) + g(h + 24, mu, s);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;

// ---- týdenní průběh provozu 0..1 (168 hodinových hodnot; hodnota i platí pro střed hodiny i+0.5) ----
let WEEK = (() => { const a = new Float32Array(168); for (let i = 0; i < 168; i++) { const d = Math.floor(i / 24), h = i % 24 + 0.5, we = d >= 5 ? 1 : 0; const wd = 0.05 + 0.80 * gw(h, 7.8, 1.3) + 0.78 * gw(h, 11.8, 2.6) + 0.92 * gw(h, 15.8, 1.9) + 0.25 * gw(h, 19.8, 1.6); const wk = 0.055 + 0.30 * gw(h, 10.5, 2.2) + 0.56 * gw(h, 14.6, 2.8) + 0.22 * gw(h, 19.5, 2.0); a[i] = Math.min(1, we ? wk : wd); } return a; })();
/** Nastaví skutečný týdenní průběh (pole 168 hodnot 0..1) – volá main.js při startu z data/project.json */
export function setWeekProfile(arr) { if (arr && arr.length === 168) WEEK = Float32Array.from(arr); }
export function getWeekProfile() { return WEEK; }
/** Průběh provozu 0..1 v hodině týdne hw (lineární interpolace mezi středy hodin, periodicky po týdnu) */
export function weekProfile(hw) { const x = mod(hw - 0.5, 168), i = Math.floor(x), f = x - i; return WEEK[i] + (WEEK[(i + 1) % 168] - WEEK[i]) * f; }

export function classFactor(cls) { return CLASS_FACTOR[Math.max(0, Math.min(7, Math.round(cls)))]; }
// ---- akce: ulice v okolí zimního stadionu nesou příznak v 5. desetinném místě seedu (seed = xxxx.xxxx5) ----
let EVENT = 1;
export function setEvent(v) { EVENT = v; }
/** 1 = ulice leží v okolí stadionu */
export function eventFlag(seed) { const f = seed * 10000 - Math.floor(seed * 10000); return Math.abs(f - 0.5) < 0.25 ? 1 : 0; }
/** časové okno zápasu (příjezd 16:30 … odjezd do 21:30), jen v pondělí večer (den zápasu ve filmu) */
export function eventWindow(hw) { const h = mod(hw, 168); return sstep(16.2, 16.8, h) * (1 - sstep(21.0, 21.6, h)); }
/** Intenzita provozu 0..1 (podíl kapacity) na silnici třídy cls se seedem (0..1) v hodině týdne hw */
export function trafficIntensity(cls, seed, hw) { return Math.min(1, Math.max(0, weekProfile(hw + (seed - 0.5) * 0.8) * classFactor(cls) * (0.75 + 0.5 * seed) * (1 + 4 * eventFlag(seed) * eventWindow(hw) * EVENT))); }
/** Stupeň intenzity ve špičce: 2 vysoká, 1 střední, 0 nízká (podle něj je ulice zatříděná) */
export function peakClass(cls, seed) { const peak = Math.min(1, classFactor(cls) * (0.75 + 0.5 * seed)); return (peak >= 0.15 ? 1 : 0) + (peak >= 0.45 ? 1 : 0); }
/** Úroveň osvětlení podle normy pro danou ulici a hodinu: 1.0 / 0.75 / 0.5 (měkký přechod mezi stupni) */
export function lampLevelRoad(cls, seed, hw) {
  const cur = trafficIntensity(cls, seed, hw) * RESERVE;
  const cc = sstep(0.14, 0.16, cur) + sstep(0.44, 0.46, cur);
  return 1 - 0.25 * Math.max(peakClass(cls, seed) - cc, 0);
}
/** Pevný rozpis z Plánu VO (Regulace 1) pro srovnání: 100 % do 22:00, 75 % 22–0, 50 % 0–4, 75 % 4–5, pak 100 %. Jen pro tlumitelné ulice. */
export function fixedPlanLevel(cls, seed, hw) { if (peakClass(cls, seed) < 1) return 1; const h = mod(hw, 24); return h >= 22 ? 0.75 : h < 4 ? 0.5 : h < 5 ? 0.75 : 1; }
/** 1 = lampy svítí (noc), 0 = den */
let LAMP_FADE = 0.5;
/** šířka přechodu zapnutí/vypnutí lamp v hodinách (při časosběru širší, aby přechod trval aspoň vteřinu filmu) */
export function setLampFade(v) { LAMP_FADE = Math.max(0.05, v); }
export function lampNight(hw) { const hod = mod(hw, 24); return 1 - sstep(7.25 - LAMP_FADE, 7.25, hod) * (1 - sstep(16.25, 16.25 + LAMP_FADE, hod)); }
/** Výsledná úroveň lampy (0..1) při míře zapojení řízení podle provozu dim (0 = vše 100 %, 1 = Světlo na míru) */
export function lampLevel(cls, seed, hw, dim) { return 1 + (lampLevelRoad(cls, seed, hw) - 1) * dim; }
/** Vizuální kódování úrovně (aby byl rozdíl 100/75/50 % v obraze dobře čitelný) */
export function lampVis(level) { return Math.pow(level, 2.2); }
/** Pravděpodobnost rozsvíceného okna */
export function windowLitProb(hw) { const hod = mod(hw, 24); return 0.035 + 0.50 * gw(hod, 19.5, 2.2) + 0.10 * gw(hod, 22.5, 1.5) + 0.22 * gw(hod, 6.6, 0.9); }

/** Směr ke slunci (x východ, y nahoru, z jih) a výška nad obzorem ve stupních */
export function sunAt(hw) {
  const hod = mod(hw, 24), lat = 49.59 * Math.PI / 180, dec = -20.0 * Math.PI / 180;
  const H = (hod - 11.63) * 15 * Math.PI / 180;
  const sinEl = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H);
  const el = Math.asin(sinEl);
  const az = Math.atan2(-Math.sin(H) * Math.cos(dec), Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(H));
  const c = Math.cos(el);
  return { dir: [Math.sin(az) * c, Math.sin(el), -Math.cos(az) * c], elevation: el * 180 / Math.PI, azimuth: az * 180 / Math.PI };
}
/** 0 = noc … 1 = den (plynule přes soumrak) */
export function daylightAt(hw) { return sstep(-18, 12, sunAt(hw).elevation); }   // širší přechod (stejný rozsah jako obloha), aby se den a noc při časosběru měnily plynule

/** Text hodin pro HUD: { day:'PO', dayIndex, hh, mm, text:'18:30' } */
export function clockText(hw) {
  const h = mod(hw, 168), d = Math.floor(h / 24), hod = h - d * 24;
  const hh = Math.floor(hod), mm = Math.floor((hod - hh) * 60);
  return { day: DAY_NAMES[d], dayIndex: d, hh, mm, text: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') };
}

export const GLSL_MODEL = /* glsl */`
#ifndef OLO_MODEL
#define OLO_MODEL
float mG(float x, float mu, float s){ float d = (x - mu) / s; return exp(-0.5 * d * d); }
float mGw(float h, float mu, float s){ return mG(h, mu, s) + mG(h - 24.0, mu, s) + mG(h + 24.0, mu, s); }
// skutečný týdenní průběh provozu 0..1 (textura 168×1, lineární interpolace, periodická)
float weekProfile(float hw){ return texture2D(uWeekTex, vec2(hw / 168.0, 0.5)).r; }
float classFactor(float cls){ return cls < 1.5 ? 1.0 : cls < 2.5 ? 0.8 : cls < 3.5 ? 0.5 : cls < 4.5 ? 0.12 : cls < 5.5 ? 0.05 : cls < 6.5 ? 0.04 : 0.02; }
// intenzita provozu 0..1 (podíl kapacity): třída silnice cls (0..7), seed silnice (0..1), hodina v týdnu hw
float eventFlag(float seed){ return step(abs(fract(seed * 10000.0) - 0.5), 0.25); }
float eventWindow(float hw){ float h = mod(hw, 168.0); return smoothstep(16.2, 16.8, h) * (1.0 - smoothstep(21.0, 21.6, h)); }
float trafficIntensity(float cls, float seed, float hw){ return clamp(weekProfile(hw + (seed - 0.5) * 0.8) * classFactor(cls) * (0.75 + 0.5 * seed) * (1.0 + 4.0 * eventFlag(seed) * eventWindow(hw) * uEvent), 0.0, 1.0); }
// stupeň intenzity ve špičce: 2 vysoká, 1 střední, 0 nízká
float peakClass(float cls, float seed){ float peak = min(1.0, classFactor(cls) * (0.75 + 0.5 * seed)); return step(0.15, peak) + step(0.45, peak); }
// úroveň osvětlení podle normy: 1.0 / 0.75 / 0.5
float lampLevelRoad(float cls, float seed, float hw){
  float cur = trafficIntensity(cls, seed, hw) * 1.2;
  float cc = smoothstep(0.14, 0.16, cur) + smoothstep(0.44, 0.46, cur);
  return 1.0 - 0.25 * max(peakClass(cls, seed) - cc, 0.0); }
// 1 = lampy svítí (noc), 0 = den
float lampNight(float hw){ float hod = mod(hw, 24.0); float w = max(uLampFade, 0.05); return 1.0 - smoothstep(7.25 - w, 7.25, hod) * (1.0 - smoothstep(16.25, 16.25 + w, hod)); }   // svítí se 16:15–7:15 (jako Pravidla.sviti v prezentaci)
// aktuální úroveň lampy 0.5..1 (uDim = 0 → vše 100 %, uDim = 1 → Světlo na míru)
float lampLevelNow(float cls, float seed){ return mix(1.0, lampLevelRoad(cls, seed, uSimHour), uDim); }
// vizuální kódování úrovně (100 % → 1.0, 75 % → 0.53, 50 % → 0.22)
float lampVis(float level){ return pow(level, 2.2); }
// KOMPLETNÍ jas lampy na silnici (cls, seed) teď – použij všude, kde něco svítí "od lamp" (lampa, kužel, louže světla, fasády)
float lampBrightness(float cls, float seed){ return uLampsOn * lampNight(uSimHour) * lampVis(lampLevelNow(cls, seed)); }
// pravděpodobnost rozsvíceného okna
float windowLitProb(float hw){ float hod = mod(hw, 24.0); return 0.035 + 0.50*mGw(hod,19.5,2.2) + 0.10*mGw(hod,22.5,1.5) + 0.22*mGw(hod,6.6,0.9); }
#endif
`;
