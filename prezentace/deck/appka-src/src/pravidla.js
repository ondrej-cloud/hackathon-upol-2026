/* Pravidlo stmívání s parametry (kapacita na pruh, rezerva, hranice podle normy). Při výchozím nastavení dává přesně totéž
   co window.Pravidla v js/00-svetlo.js (ověřuje kontrola.mjs): intenzita v hodině = aut ÷ (kapacita × pruhy, nejméně 2),
   nad 45 % vysoká, 15–45 % střední, pod 15 % nízká; třída ulice = stupeň ve špičce pracovního dne; výkon podle provozu
   = [100, 75, 50][třída − stupeň(aut × rezerva)]; plán města podle hodin (Regulace 1 a 2 z plánu města).
   Přepínač „norma“: vícepruhové silnice mají hranice 65 a 35 % (CEN/TR 13201-1). Rozhraní je stejné jako window.Pravidla,
   navíc nepovinný poslední parametr `vice` (úsek je vícepruhový). */

export const VYCHOZI_PRAVIDLO = Object.freeze({ kapacita: 900, rezerva: 20, norma: false });
export const UROVNE = [100, 75, 50];
export const ZAPAD = 16.25, VYCHOD = 7.25;                 /* svítí se konec listopadu 16:15–7:15 (jako window.Pravidla) */
export const sviti = h => { h = ((h % 24) + 24) % 24; return h >= ZAPAD || h < VYCHOD; };

/* plán města: Regulace 1 (vysoká intenzita) a Regulace 2 (střední) */
const PLAN1 = h => (h >= 5 && h < 22) ? 100 : (h === 22 || h === 23 || h === 4) ? 75 : 50;
const PLAN2 = h => (h >= 5 && h < 23) ? 100 : 75;

/* vícepruhová silnice = aspoň dva pruhy v každém směru; neznámý počet pruhů (0) se nepočítá */
export const jeVicepruhova = (pruhyMapa, jedn) => pruhyMapa > 0 && (jedn ? pruhyMapa >= 2 : pruhyMapa >= 4);

const mezi = (v, a, b) => Math.max(a, Math.min(b, v));
/* očistí nastavení stejně jako src/stav.js */
export function ocistiNastaveni(n = {}) {
  const v = { ...VYCHOZI_PRAVIDLO };
  if (isFinite(n.kapacita) && n.kapacita !== null && n.kapacita !== '') v.kapacita = mezi(Math.round(+n.kapacita / 50) * 50, 600, 1800);
  if (isFinite(n.rezerva) && n.rezerva !== null && n.rezerva !== '') v.rezerva = mezi(Math.round(+n.rezerva), 0, 40);
  if (n.norma !== undefined) v.norma = !!n.norma;
  return v;
}

export function vytvorPravidla(nastaveni) {
  const { kapacita, rezerva, norma } = ocistiNastaveni(nastaveni);
  const KAP = kapacita, REZERVA = 1 + rezerva / 100, VYSOKA = 0.45, NIZKA = 0.15;
  const meze = vice => (norma && vice ? [0.65, 0.35] : [VYSOKA, NIZKA]);
  const kapacitaUlice = pruhu => KAP * Math.max(2, pruhu || 2);
  /* stejné pořadí operací jako window.Pravidla (q ÷ (KAP × pruhy)), bez pomocných polí: volá se statisíckrát */
  const stupen = (q, pruhu, vice) => {
    const r = q / kapacitaUlice(pruhu), vic = norma && vice;
    return r > (vic ? 0.65 : VYSOKA) ? 2 : r > (vic ? 0.35 : NIZKA) ? 1 : 0;
  };
  const trida = (hod, pruhu, vice) => stupen(Math.max.apply(null, hod), pruhu, vice);
  return {
    kapacita, rezerva, norma, KAP, REZERVA, VYSOKA, NIZKA, ZAPAD, VYCHOD, UROVNE,
    vychozi: kapacita === VYCHOZI_PRAVIDLO.kapacita && rezerva === VYCHOZI_PRAVIDLO.rezerva && norma === VYCHOZI_PRAVIDLO.norma,
    stupen, trida, kapacitaUlice, sviti,
    nazevTridy: n => ['nízká', 'střední', 'vysoká'][n],
    /* aut za hodinu na hranici vysoké a nízké intenzity */
    hranice: (pruhu, vice) => { const [v, n] = meze(vice); return { vysoka: v * kapacitaUlice(pruhu), nizka: n * kapacitaUlice(pruhu) }; },
    /* výkon v % pro každou hodinu; n = třída ulice (nepovinná, jinak z předaných hodin) */
    rozpisPlan: (hod, pruhu, n, vice) => {
      n = n === undefined || n === null ? trida(hod, pruhu, vice) : n;
      return hod.map((_, h) => (n === 2 ? PLAN1(h) : n === 1 ? PLAN2(h) : 100));
    },
    rozpisProvoz: (hod, pruhu, n, vice) => {
      n = n === undefined || n === null ? trida(hod, pruhu, vice) : n;
      return hod.map(q => UROVNE[Math.max(0, Math.min(2, n - stupen(q * REZERVA, pruhu, vice)))]);
    },
  };
}
