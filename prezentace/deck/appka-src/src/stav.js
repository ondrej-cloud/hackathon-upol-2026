/* Stav aplikace: jediné místo, které všechny části čtou a přes které se mění (viz KONTRAKT.md).
   Čte se z objektu `stav`, mění jen přes nastav({…}); části se o změně dozvědí přes pri(fn).
   Stav se zrcadlí do adresy (#ulice=tovarni&cas=21.5&rezim=provoz&den=pracovni&pohled=mapa), takže odkaz otevře totéž. */

export const CAS_OD = 15, CAS_DO = 33;                       /* osa noci: 15:00 až 9:00 dalšího dne (33 = 9:00) */
export const REZIMY = ['naplno', 'plan', 'provoz', 'rozdil'];
export const DNY = ['pracovni', 'vikend', 'zapas'];
export const POHLEDY = ['mapa', 'rozpis', 'model', 'mesto', 'pravidlo', 'oprojektu'];   /* poslední dva nejsou v přepínači pohledů: otevírají se odkazem */
export const SPORTY = ['hokej', 'fotbal'];
export const VRSTVY = ['senzory', 'planovane', 'jistota', 'budovy', 'mista'];

export const VYCHOZI = Object.freeze({
  cas: 21.5,            /* hodina noci, desetinně, CAS_OD až CAS_DO; hodina dne = cas % 24 */
  hraje: false,         /* běží přehrávání noci */
  rychlost: 1,          /* 1, 2 nebo 4 */
  den: 'pracovni',      /* 'pracovni' | 'vikend' | 'zapas' */
  sport: 'hokej',       /* večer zápasu: 'hokej' | 'fotbal' */
  zacatek: 18,          /* večer zápasu: začátek v hodinách, po půlhodinách */
  rezim: 'provoz',      /* 'naplno' | 'plan' | 'provoz' | 'rozdil' */
  pohled: 'mapa',       /* 'mapa' | 'rozpis' | 'model' | 'mesto' | 'pravidlo' | 'oprojektu' */
  ulice: null,          /* klíč vybrané ulice (jméno bez diakritiky, malými, jen a–z0–9), nebo null */
  usek: -1,             /* index úseku, na který se kliklo (hlavně pro ulice bez jména), nebo -1 */
  senzor: null,         /* id vybraného senzoru, nebo null */
  vrstvy: Object.freeze({ senzory: false, planovane: false, jistota: false, budovy: true, mista: false }),
  kapacita: 900,        /* pravidlo: aut za hodinu na pruh, 600–1800 po 50 */
  rezerva: 20,          /* pravidlo: rezerva v %, 0–40 */
  norma: false,         /* pravidlo: hranice 65 a 35 % pro vícepruhové silnice */
});

export const stav = { ...VYCHOZI, vrstvy: { ...VYCHOZI.vrstvy } };
const posluchaci = new Set();
const mezi = (v, a, b) => Math.max(a, Math.min(b, v));

/* hodina dne 0–24 z času na ose noci */
export const hodinaDne = (cas = stav.cas) => ((cas % 24) + 24) % 24;
/* liší se pravidlo od výchozího? (pak čísla nesedí s prezentací a nahoře svítí proužek) */
export const vlastniPravidlo = () => stav.kapacita !== VYCHOZI.kapacita || stav.rezerva !== VYCHOZI.rezerva || stav.norma !== VYCHOZI.norma;

function ocisti(klic, v) {
  switch (klic) {
    case 'cas': return isFinite(v) ? mezi(+v, CAS_OD, CAS_DO) : stav.cas;
    case 'rychlost': return [1, 2, 4].includes(+v) ? +v : 1;
    case 'den': return DNY.includes(v) ? v : stav.den;
    case 'sport': return SPORTY.includes(v) ? v : stav.sport;
    case 'zacatek': return isFinite(v) ? mezi(Math.round(+v * 2) / 2, 12, 22) : stav.zacatek;
    case 'rezim': return REZIMY.includes(v) ? v : stav.rezim;
    case 'pohled': return POHLEDY.includes(v) ? v : stav.pohled;
    case 'ulice': case 'senzor': return v ? String(v) : null;
    case 'usek': return Number.isInteger(+v) ? +v : -1;
    case 'kapacita': return isFinite(v) ? mezi(Math.round(+v / 50) * 50, 600, 1800) : stav.kapacita;
    case 'rezerva': return isFinite(v) ? mezi(Math.round(+v), 0, 40) : stav.rezerva;
    case 'hraje': case 'norma': return !!v;
    case 'vrstvy': { const n = { ...stav.vrstvy }; VRSTVY.forEach(k => { if (v && k in v) n[k] = !!v[k]; }); return n; }
    default: return undefined;
  }
}

/* změní stav a dá vědět posluchačům; neznámé klíče ignoruje. Vrací množinu klíčů, které se opravdu změnily. */
export function nastav(zmeny) {
  const zmenene = new Set();
  for (const klic of Object.keys(zmeny || {})) {
    const v = ocisti(klic, zmeny[klic]);
    if (v === undefined) continue;
    const stejne = klic === 'vrstvy' ? VRSTVY.every(k => v[k] === stav.vrstvy[k]) : v === stav[klic];
    if (!stejne) { stav[klic] = v; zmenene.add(klic); }
  }
  if (zmenene.size) { posluchaci.forEach(fn => { try { fn(stav, zmenene); } catch (e) { console.error(e); } }); naplanujAdresu(); }
  return zmenene;
}

/* přihlásí posluchače fn(stav, zmenene); vrací funkci, která ho odhlásí */
export function pri(fn) { posluchaci.add(fn); return () => posluchaci.delete(fn); }

/* ---------- adresa ---------- */
const DO_ADRESY = ['ulice', 'usek', 'senzor', 'cas', 'rezim', 'den', 'sport', 'zacatek', 'pohled', 'kapacita', 'rezerva', 'norma'];
let casovac = 0, pisu = false;

export function adresa() {
  const p = [];
  DO_ADRESY.forEach(k => {
    const v = stav[k];
    if (v === VYCHOZI[k] || v === null || (k === 'usek' && (v < 0 || stav.ulice))) return;
    if ((k === 'sport' || k === 'zacatek') && stav.den !== 'zapas') return;
    p.push(k + '=' + encodeURIComponent(k === 'cas' ? Math.round(v * 100) / 100 : k === 'norma' ? 1 : v));
  });
  const vr = VRSTVY.filter(k => stav.vrstvy[k] !== VYCHOZI.vrstvy[k]).map(k => (stav.vrstvy[k] ? '' : '-') + k);
  if (vr.length) p.push('vrstvy=' + vr.join(','));
  return p.length ? '#' + p.join('&') : '';
}
function naplanujAdresu() {
  if (typeof history === 'undefined') return;
  clearTimeout(casovac);
  casovac = setTimeout(() => {
    const h = adresa();
    if (h !== location.hash) { pisu = true; history.replaceState(null, '', h || location.pathname + location.search); pisu = false; }
  }, stav.hraje ? 600 : 180);
}
/* přečte stav z adresy (při startu a když ji někdo změní ručně) */
export function nactiZAdresy() {
  if (typeof location === 'undefined') return;
  const z = {};
  new URLSearchParams(location.hash.replace(/^#/, '')).forEach((v, k) => {
    if (k === 'vrstvy') { const vr = {}; v.split(',').forEach(n => { if (n) vr[n.replace(/^-/, '')] = !n.startsWith('-'); }); z.vrstvy = vr; }
    else if (k === 'norma') z.norma = v === '1' || v === 'true';
    else if (['cas', 'usek', 'zacatek', 'kapacita', 'rezerva'].includes(k)) z[k] = parseFloat(v);
    else z[k] = v;
  });
  nastav(z);
}
if (typeof addEventListener !== 'undefined') addEventListener('hashchange', () => { if (!pisu) nactiZAdresy(); });
