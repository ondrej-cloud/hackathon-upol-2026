/* Pohled Město: co rozpis podle provozu znamená pro celé město (čte náměstek a úředník). Vlastník: část pohled-mesto.
   Kreslí do kontejneru #ap-pohled-mesto hlavičku a rolovací tělo: spočítaná čísla (kde se netlumí nikdy, kde se podle provozu
   ubírá, kde se rozpis liší od plánu) s pruhem intenzity, graf „Noc ve městě“ kreslený světlem, energii, 2,5 milionu korun,
   silnice v mapě, odkud jsou čísla o provozu a Olomouc v číslech (rozkliknutí). Všechna čísla a texty o provozu dává model
   (model.mesto, model.pocty, model.texty); tady se jen kreslí, nic se nepočítá.
   Graf je posuvník času jako pruhy v detailu: klik, tažení myší, klepnutí nebo vodorovný tah prstem nastaví čas aplikace;
   najetí myší ukáže náhled hodiny. Svislý tah prstem roluje a nic nemění.
   Výkon: při změně času se hýbe jen ryska v grafu a přepíše se jeden řádek; zbytek se překreslí jen při změně dne, zápasu
   nebo pravidla (model.verze) a jen tehdy, když je pohled vidět. */
import * as F from './format.js';
import { zapasZeStavu } from './model.js';
import { CAS_OD, CAS_DO, hodinaDne } from './stav.js';
import { ctvrt } from './cas.js';
import { el, IKONY } from './mapa/ikony.js';

const NBSP = F.NBSP;
/* popisky pohledu (věty o provozu a rozpisu jsou z modelu) */
const T = {
  nadpis: 'Celé město',
  uvod: 'Kde v' + NBSP + 'noci opadne provoz, dovolují data ubrat dřív; na klidných ulicích se nic nemění',
  zKm: 'ulic s' + NBSP + 'rozpisem',
  netlumi: 'netlumí se nikdy: i' + NBSP + 've špičce nízká intenzita',
  tlumi: 'podle provozu se aspoň hodinu ubírá',
  lisi: 'rozpis se liší od plánu města',
  tlumiLisi: 'podle provozu se aspoň hodinu ubírá a' + NBSP + 'rozpis se liší od plánu města',
  intenzita: 'intenzita ve špičce',
  odhadKm: km => 'Na ' + km + ' ulic je počet aut odhad modelu, ne měření; rozpad podle zdroje je níž',
  noc: 'Noc ve městě',
  dny: { pracovni: 'pracovní den', vikend: 'víkend', zapas: 'večer zápasu' },
  nocZaver: 'Letošní provoz dovoluje ubrat dřív než plán města',
  osa: km => 'Průměrný výkon lamp na ' + km + ' ulic, váženo délkou ulic. Pod ním provoz ve městě po hodinách.',
  graf: 'průměrný výkon lamp po hodinách, vážený délkou ulic. Posunem měníte čas.',
  nesviti: 'lampy nesvítí',
  auta: 'provoz',
  planOdkud: 'Odkud je plán města',
  energie: 'Energie na ulicích, kde se tlumí',
  rozsah: (km, z) => km + ' z' + NBSP + z + ' ulic · proti svícení naplno',
  zaRok: 'za rok',
  noci: { pracovni: 'jedna noc, pracovní den', vikend: 'jedna noc, víkend', zapas: 'jedna noc, večer zápasu' },
  penize: 'Úspora v korunách',
  olomouc: 'Olomouc v číslech',
  silnice: 'Silnice v mapě',
  kmSRozpisem: 's' + NBSP + 'rozpisem',
  odkud: 'Odkud jsou čísla o provozu',
};
const PLAN = 'plán města', PROVOZ = 'podle provozu', PLAN_KRATCE = 'plán', PROVOZ_KRATCE = 'provoz';
const POMLCKA = '–';
/* zdroje od nejjistějšího: index do model.mesto().zdrojKm = [odhad, měřeno, směs, ŘSD]; jas = jistota, odhad přerušovaně */
const ZDROJE = [{ i: 1, jas: 1 }, { i: 3, jas: 0.72 }, { i: 2, jas: 0.48, odhad: true }, { i: 0, jas: 0.34, odhad: true }];
const SVG = 'http://www.w3.org/2000/svg';
const OLOMOUC = ['svitidel', 'rozvadecu', 'hodin'];

function s(znacka, vlastnosti) {
  const e = document.createElementNS(SVG, znacka);
  for (const [k, v] of Object.entries(vlastnosti || {})) e.setAttribute(k, v);
  return e;
}
/* text, kde je číslo zvýrazněné: „13 362 svítidel“ → <strong>13 362</strong> svítidel (text z modelu se jen rozdělí) */
function sCislem(text) {
  const f = document.createDocumentFragment(), m = /\d[\d ,]*\d|\d/.exec(text);
  if (!m) { f.append(text); return f; }
  f.append(text.slice(0, m.index), el('strong', { text: m[0] }), text.slice(m.index + m[0].length));
  return f;
}
/* „492 km“ → číslo a jednotka zvlášť (jednotka menším písmem) */
function cisloSJednotkou(cil, text, navic) {
  const i = text.lastIndexOf(NBSP), jednotka = (i < 0 ? '' : text.slice(i + 1)) + (navic ? ' ' + navic : '');
  cil.replaceChildren(i < 0 ? text : text.slice(0, i), ...(jednotka ? [el('span', { class: 'ap-jednotka', text: jednotka })] : []));
}
/* popisek ve dvou délkách: v úzkém kontejneru se ukáže krátký (jako přepínač režimu na telefonu) */
/* jména dálnic v závorce přicházejí po úsecích („D35, D35 D46, D46“): každá se ukáže jednou, zbytek věty beze změny */
const dalniceJednou = t => String(t || '').replace(/\(([^)]*)\)/, (cela, v) => {
  const j = v.split(/[,\s]+/).filter(Boolean);
  return j.every(x => /^D\d+$/.test(x)) ? '(' + [...new Set(j)].join(', ') + ')' : cela;
});
const dvojiPopisek = (dlouhy, kratky) => [el('span', { class: 'me-dlouhe', text: dlouhy }), el('span', { class: 'me-kratke', 'aria-hidden': 'true', text: kratky })];

export function pripojPohledMesto(kontejner, app) {
  const { model, stav, nastav, pri } = app;
  const redukce = matchMedia('(prefers-reduced-motion: reduce)');
  const ZAPAD = model.pravidlo.ZAPAD, KONEC = model.pravidlo.VYCHOD + 24;      /* lampy svítí 16:15–7:15 (na ose noci 16,25–31,25) */
  const sviti = c => model.pravidlo.sviti(hodinaDne(c));
  const uid = 'me' + Math.random().toString(36).slice(2, 7);

  /* ---------- hlavička ---------- */
  const zavrit = el('button', { class: 'ap-ikona ap-kulata', type: 'button', 'aria-label': 'Zavřít', title: 'Zavřít (Esc)', html: IKONY.krizek, onclick: () => nastav({ pohled: 'mapa' }) });
  const hlava = el('div', { class: 'ap-panel-hlava me-hlava' }, el('h2', { class: 'ap-nadpis', id: uid + '-nadpis', text: T.nadpis }), zavrit);

  /* ---------- čísla: tři, nebo dvě, když „ubírá se“ a „liší se“ vychází na stejnou délku ---------- */
  const udaj = (popis, tridy = '') => {
    const cislo = el('p', { class: 'ap-cislo ap-stredni ' + tridy }), pod = el('p', { class: 'ap-popisek', text: popis });
    return { cislo, pod, obal: el('div', { class: 'me-udaj' }, cislo, pod) };
  };
  const uNetlumi = udaj(T.netlumi), uTlumi = udaj(T.tlumi, 'ap-jadro'), uLisi = udaj(T.lisi);
  const trojice = el('div', { class: 'me-trojice' }, uNetlumi.obal, uTlumi.obal, uLisi.obal);
  /* pruh intenzity: délka dílu = km, nízká (nic se nemění) tlumeně, střední a vysoká teplým světlem */
  const intDily = [0, 1, 2].map(i => el('i', { class: 'me-dil me-int' + i }));
  const intHodnoty = [0, 1, 2].map(() => el('b', {}));
  const intLegenda = el('p', { class: 'ap-popisek me-legenda' }, el('span', { text: T.intenzita + ':' }),
    ...[0, 1, 2].map(i => el('span', {}, el('i', { class: 'ap-cara me-int' + i, 'aria-hidden': 'true' }), F.INTENZITA[i] + NBSP, intHodnoty[i])));
  const odhadKm = el('span', {});
  const odhadRadek = el('p', { class: 'ap-popisek me-odhad-km' }, el('i', { class: 'ap-cara ap-prerusovana', 'aria-hidden': 'true' }), odhadKm);
  const cislaNadpis = el('h3', { class: 'ap-sekce-nadpis', id: uid + '-cisla' });
  const sekceCisla = el('section', { class: 'ap-sekce me-cisla', 'aria-labelledby': uid + '-cisla' },
    cislaNadpis, trojice, el('div', { class: 'me-pruh me-pruh-int', 'aria-hidden': 'true' }, ...intDily), intLegenda, odhadRadek);

  /* ---------- Noc ve městě: graf ---------- */
  const odCas = el('span', { class: 'me-odecet-cas' });
  const odPlan = el('b', {}), odProvoz = el('b', {});
  const odHodnoty = el('span', { class: 'me-odecet-hodnoty' },
    el('span', {}, el('i', { class: 'ap-cara ap-studene', 'aria-hidden': 'true' }), ...dvojiPopisek(PLAN, PLAN_KRATCE), odPlan),
    el('span', {}, el('i', { class: 'ap-cara ap-teple', 'aria-hidden': 'true' }), ...dvojiPopisek(PROVOZ, PROVOZ_KRATCE), odProvoz));
  const odNesviti = el('span', { class: 'me-odecet-nesviti', text: T.nesviti });
  const odecet = el('p', { class: 'me-odecet' }, odCas, odHodnoty, odNesviti);

  const svg = s('svg', { class: 'me-svg me-hned', 'aria-hidden': 'true', focusable: 'false' });
  const defs = s('defs');
  const prechod = s('linearGradient', { id: uid + '-teplo', x1: 0, y1: 0, x2: 0, y2: 1 });
  /* světlo pod čarou provozu jen září a do tmy rychle odezní: nečte se jako množství */
  [[0, 0.2], [0.3, 0.04], [0.75, 0]].forEach(([o, a]) => prechod.appendChild(s('stop', { offset: o, class: 'me-stop', 'stop-opacity': a })));
  const prechodAut = s('linearGradient', { id: uid + '-auta', x1: 0, y1: 0, x2: 0, y2: 1 });
  [[0, 0.22], [1, 0.03]].forEach(([o, a]) => prechodAut.appendChild(s('stop', { offset: o, class: 'me-stop', 'stop-opacity': a })));
  const zare = s('filter', { id: uid + '-zare', filterUnits: 'userSpaceOnUse' });
  zare.appendChild(s('feGaussianBlur', { stdDeviation: 2.6 }));
  defs.append(prechod, prechodAut, zare);
  const gMrizka = s('g', { class: 'me-mrizka' }), gOsa = s('g', { class: 'me-osa' });
  const autaPlocha = s('path', { class: 'me-auta-plocha', fill: `url(#${uid}-auta)` }), autaCara = s('path', { class: 'me-auta-cara' });
  const autaPopis = s('text', { class: 'me-auta-popis', 'text-anchor': 'end' }); autaPopis.textContent = T.auta;
  const plocha = s('path', { class: 'me-plocha', fill: `url(#${uid}-teplo)` }), rozdilPlocha = s('path', { class: 'me-rozdil' });
  const planZare = s('path', { class: 'me-cara me-plan me-zare', filter: `url(#${uid}-zare)` }), planCara = s('path', { class: 'me-cara me-plan' });
  const provozZare = s('path', { class: 'me-cara me-provoz me-zare', filter: `url(#${uid}-zare)` }), provozCara = s('path', { class: 'me-cara me-provoz' });
  svg.append(defs, gMrizka, autaPlocha, autaCara, autaPopis, plocha, rozdilPlocha, planZare, provozZare, planCara, provozCara, gOsa);
  /* ryska času a čára najetí jsou mimo svg ve vlastní vrstvě: při přehrávání se jen posunou (transform), svg se nepřekresluje */
  const ryskaTecka = el('i', { class: 'me-tecka' }), ryska = el('div', { class: 'me-ryska' }, ryskaTecka);
  const zkoumPlan = el('i', { class: 'me-tecka me-zkoum-plan' }), zkoumProvoz = el('i', { class: 'me-tecka me-zkoum-provoz' });
  const zkoum = el('div', { class: 'me-zkoum' }, zkoumPlan, zkoumProvoz);
  const graf = el('div', {
    class: 'me-graf', tabindex: '0', role: 'slider', 'aria-label': T.noc + ': ' + T.graf,
    'aria-valuemin': CAS_OD, 'aria-valuemax': CAS_DO, 'aria-orientation': 'horizontal',
  }, svg, el('div', { class: 'me-vrstva', 'aria-hidden': 'true' }, zkoum, ryska));
  const osaPopis = el('p', { class: 'ap-popisek me-osa-popis' });
  const planText = el('p', {});
  const planRozklik = el('details', { class: 'ap-rozklik me-plan-rozklik' }, el('summary', { text: T.planOdkud }), planText);
  const tabulka = el('table', { class: 'ap-ctecka' });
  const nocNadpis = el('h3', { class: 'ap-sekce-nadpis', id: uid + '-noc' });
  const sekceNoc = el('section', { class: 'ap-sekce me-noc', 'aria-labelledby': uid + '-noc' },
    nocNadpis, el('p', { class: 'me-zaver', text: T.nocZaver }), odecet, graf, osaPopis, planRozklik, tabulka);

  /* ---------- energie: rozsah (na kolika km se tlumí) běžným písmem nad čísly ---------- */
  const eRozsah = el('p', { class: 'me-rozsah' });
  const eRokPlan = el('span', { class: 'ap-cislo ap-stredni ap-studene' }), eRokProvoz = el('span', { class: 'ap-cislo ap-stredni ap-jadro' });
  const eNocPlan = el('span', { class: 'ap-cislo ap-maly ap-studene' }), eNocProvoz = el('span', { class: 'ap-cislo ap-maly ap-jadro' });
  const eNocNazev = el('th', { scope: 'row' }), eTitulek = el('caption', { class: 'ap-ctecka' });
  const ePozn = el('p', { class: 'ap-popisek me-pozn' });
  const sloupec = (nazev, kratky, cara) => el('th', { scope: 'col' }, el('i', { class: 'ap-cara ' + cara, 'aria-hidden': 'true' }), ...dvojiPopisek(nazev, kratky));
  const sekceEnergie = el('section', { class: 'ap-sekce me-energie', 'aria-labelledby': uid + '-energie' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-energie', text: T.energie }), eRozsah,
    el('table', { class: 'me-tabulka' }, eTitulek,
      el('thead', {}, el('tr', {}, el('td', {}), sloupec(PLAN, PLAN_KRATCE, 'ap-studene'), sloupec(PROVOZ, PROVOZ_KRATCE, 'ap-teple'))),
      el('tbody', {}, el('tr', {}, el('th', { scope: 'row', text: T.zaRok }), el('td', {}, eRokPlan), el('td', {}, eRokProvoz)),
        el('tr', {}, eNocNazev, el('td', {}, eNocPlan), el('td', {}, eNocProvoz)))),
    ePozn);

  /* ---------- peníze: přesně tak, jak je dává model ---------- */
  const penizeCislo = el('p', { class: 'ap-cislo ap-jadro me-penize-cislo' }), penizePod = el('p', { class: 'ap-popisek' });
  const sekcePenize = el('section', { class: 'ap-sekce me-penize', 'aria-labelledby': uid + '-penize' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-penize', text: T.penize }), penizeCislo, penizePod);

  /* ---------- silnice v mapě ---------- */
  const kmCislo = el('p', { class: 'ap-cislo ap-maly me-km' }), kmPopis = el('p', { class: 'ap-popisek me-km-popis' });
  const dalnice = el('p', { class: 'ap-popisek me-pozn' });
  const sekceSilnice = el('section', { class: 'ap-sekce me-silnice', 'aria-labelledby': uid + '-silnice' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-silnice', text: T.silnice }), kmCislo, kmPopis, dalnice);

  /* ---------- odkud jsou čísla o provozu: pruh světla, délka dílu = km, jas = jistota, odhad přerušovaně ---------- */
  const pruh = el('div', { class: 'me-pruh me-pruh-zdroje', 'aria-hidden': 'true' });
  const zdrojRadky = ZDROJE.map(z => {
    const hodnota = el('span', {});
    const radek = el('li', { class: 'ap-radek' }, el('span', {}, el('i', { class: 'ap-cara' + (z.odhad ? ' ap-prerusovana' : ''), style: '--me-jas:' + z.jas, 'aria-hidden': 'true' }), F.ZDROJ[z.i]), hodnota);
    const dil = el('i', { class: 'me-dil' + (z.odhad ? ' me-odhad' : ''), style: '--me-jas:' + z.jas });
    pruh.appendChild(dil);
    return { ...z, hodnota, radek, dil };
  });
  const sekceOdkud = el('section', { class: 'ap-sekce me-odkud', 'aria-labelledby': uid + '-odkud' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-odkud', text: T.odkud }), pruh,
    el('ul', { class: 'me-zdroje' }, ...zdrojRadky.map(z => z.radek)));

  /* ---------- Olomouc v číslech: kontext, schovaný v rozkliknutí ---------- */
  const fakty = el('ul', { class: 'ap-skupina me-fakty' }), faktyZdroj = el('p', { class: 'ap-popisek me-pozn' });
  const sekceOlomouc = el('section', { class: 'ap-sekce me-olomouc' },
    el('details', { class: 'ap-rozklik' }, el('summary', { text: T.olomouc }), el('div', {}, fakty, faktyZdroj)));

  const telo = el('div', { class: 'ap-panel-telo me-telo' },
    el('div', { class: 'me-obsah' }, el('p', { class: 'me-uvod', text: T.uvod }),
      sekceCisla, sekceNoc, sekceEnergie, sekcePenize, sekceSilnice, sekceOdkud, sekceOlomouc));
  kontejner.append(hlava, telo);
  /* po odrolování oddělí hlavičku od obsahu vlasová linka (jako v iOS) */
  telo.addEventListener('scroll', () => { const o = telo.scrollTop > 2; if (hlava.classList.contains('je-odrolovano') !== o) hlava.classList.toggle('je-odrolovano', o); }, { passive: true });

  /* ---------- přepis textu s prolnutím na místě (jen když se opravdu změnil) ---------- */
  let prvni = true;
  function prolni(e) {
    if (prvni || redukce.matches || !e.animate) return;
    e.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
  }
  function text(e, t) { if (e.textContent !== t) { e.textContent = t; prolni(e); } }

  /* ---------- graf: geometrie ---------- */
  let m = null, klic = '', sirka = 0, zkoumana = null, hodinaRysky = -1, hodnotaPosuvniku = null;
  const G = { nahore: 10, graf: 132, mezera: 16, auta: 32, osa: 22, vpravo: 38 };
  const UROVNE = model.pravidlo.UROVNE, DOLE = Math.min(...UROVNE);   /* osa výkonu 50–100 %: pravidlo zná jen tyhle úrovně */
  const vyska = () => G.nahore + G.graf + G.mezera + G.auta + G.osa;
  const x = c => (c - CAS_OD) / (CAS_DO - CAS_OD) * (sirka - G.vpravo);
  const y = v => G.nahore + (100 - v) / (100 - DOLE) * G.graf;
  const yAuta0 = () => G.nahore + G.graf + G.mezera, yAuta1 = () => yAuta0() + G.auta;
  const r1 = v => Math.round(v * 10) / 10;
  const bod = ([a, b]) => r1(a) + ',' + r1(b);

  /* stupně rozpisu přes dobu svícení 16:15–7:15 jako body; vždy stejný počet, aby se tvar při změně dne mohl přelít */
  function schody(pole) {
    const body = [];
    for (let t = Math.floor(ZAPAD); t < KONEC; t++) {
      const v = y(pole[t % 24]);
      body.push([x(Math.max(t, ZAPAD)), v], [x(Math.min(t + 1, KONEC)), v]);
    }
    return body;
  }
  const lomena = body => 'M' + body.map(bod).join('L');
  function cesta(p, d) {
    p.setAttribute('d', d);
    p.style.d = 'path("' + d + '")';                 /* Chrome: tvar se při změně dne přelije (přechod v css), jinde skočí */
  }
  function kresliGraf() {
    if (!m || !sirka) return;
    svg.setAttribute('viewBox', '0 0 ' + sirka + ' ' + vyska());
    svg.setAttribute('height', vyska());
    [['x', -20], ['y', -20], ['width', sirka + 40], ['height', vyska() + 40]].forEach(([k, v]) => zare.setAttribute(k, v));
    const noc = m.noc;
    /* mřížka: úrovně výkonu z pravidla (100, 75 a 50 %) s popisky vpravo */
    gMrizka.replaceChildren(...UROVNE.flatMap(v => {
      const t = s('text', { x: sirka, y: y(v) + 3.5, 'text-anchor': 'end' }); t.textContent = F.procenta(v);
      return [s('line', { x1: 0, x2: r1(x(CAS_DO)), y1: y(v), y2: y(v), class: v === DOLE ? 'me-zaklad' : '' }), t];
    }));
    /* osa času jako na liště času: 15:00 … 9:00 po třech hodinách */
    const popisky = sirka < 440 ? [18, 21, 24, 27, 30] : [15, 18, 21, 24, 27, 30, 33];
    gOsa.replaceChildren(...popisky.map(c => {
      const t = s('text', { x: r1(x(c)), y: yAuta1() + 15, 'text-anchor': c === CAS_OD ? 'start' : c === CAS_DO ? 'end' : 'middle' });
      t.textContent = F.cas(c); return t;
    }));
    /* výkon: podle provozu teplá čára se světlem pod sebou, plán města studená čára; studeně mezi nimi to, co se ubere navíc */
    const bPlan = schody(noc.plan), bProvoz = schody(noc.provoz);
    const dPlan = lomena(bPlan), dProvoz = lomena(bProvoz);
    cesta(planCara, dPlan); cesta(planZare, dPlan); cesta(provozCara, dProvoz); cesta(provozZare, dProvoz);
    cesta(rozdilPlocha, dPlan + 'L' + [...bProvoz].reverse().map(bod).join('L') + 'Z');
    cesta(plocha, dProvoz + 'L' + r1(x(KONEC)) + ',' + r1(y(DOLE)) + 'L' + r1(x(ZAPAD)) + ',' + r1(y(DOLE)) + 'Z');
    /* slabě pod tím provoz ve městě (vozokm za hodinu) přes celou osu, ve vlastním pásu: žádná druhá osa */
    const body = [];
    for (let c = CAS_OD; c < CAS_DO; c++) body.push([c + 0.5, noc.provoz_aut[c % 24]]);
    const max = Math.max(...body.map(b => b[1])) || 1, ya = v => yAuta1() - (v / max) * (G.auta - 4);
    let d = 'M0,' + r1(ya(body[0][1]));
    let px = 0, py = ya(body[0][1]);
    body.forEach(([c, v]) => { const nx = x(c), ny = ya(v), sx = (px + nx) / 2; d += 'C' + r1(sx) + ',' + r1(py) + ' ' + r1(sx) + ',' + r1(ny) + ' ' + r1(nx) + ',' + r1(ny); px = nx; py = ny; });
    d += 'L' + r1(x(CAS_DO)) + ',' + r1(py);
    cesta(autaCara, d);
    cesta(autaPlocha, d + 'L' + r1(x(CAS_DO)) + ',' + yAuta1() + 'L0,' + yAuta1() + 'Z');
    /* popisek pásu provozu vpravo ve sloupci popisků výkonu: tam ryska času nikdy nedojede */
    autaPopis.setAttribute('x', sirka); autaPopis.setAttribute('y', yAuta0() + 21);
    [ryska, zkoum].forEach(e => { e.style.top = (G.nahore - 6) + 'px'; e.style.height = (yAuta1() - G.nahore + 6) + 'px'; });
    hodinaRysky = -1;
  }
  /* tabulka pro čtečky: hodiny svícení a oba výkony (první hodina od rozsvícení, 16:15) */
  function kresliTabulku() {
    const radky = [];
    for (let t = Math.floor(ZAPAD); t < KONEC; t++) {
      const h = t % 24;
      radky.push(el('tr', {}, el('th', { scope: 'row', text: F.cas(Math.max(t, ZAPAD)) }), el('td', { text: F.procenta(m.noc.plan[h]) }), el('td', { text: F.procenta(m.noc.provoz[h]) })));
    }
    tabulka.replaceChildren(el('caption', { text: T.noc + ': průměrný výkon lamp po hodinách' }),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'hodina' }), el('th', { scope: 'col', text: PLAN }), el('th', { scope: 'col', text: PROVOZ }))),
      el('tbody', {}, ...radky));
  }

  /* ---------- čas: jen ryska, řádek s hodnotami a hodnota posuvníku ---------- */
  /* přepíše text jen při změně (při přehrávání se čas mění každou čtvrthodinu) */
  function prepis(e, t) { if (e.textContent !== t) e.textContent = t; }
  const hodnoty = c => { const hd = hodinaDne(c), h = Math.floor(hd); return sviti(c) ? [m.noc.plan[h], m.noc.provoz[h]] : null; };
  function odecti() {
    if (!m) return;
    const c = zkoumana !== null ? zkoumana : stav.cas, v = hodnoty(c);
    prepis(odCas, F.cas(c));
    if (odecet.classList.contains('je-tma') === !!v) odecet.classList.toggle('je-tma', !v);
    prepis(odPlan, v ? F.procenta(v[0]) : POMLCKA); prepis(odProvoz, v ? F.procenta(v[1]) : POMLCKA);
    /* hodnota posuvníku pro čtečky: čas aplikace; při přehrávání se nepřepisuje, ať čtečka nehlásí každou čtvrthodinu */
    const t = ctvrt(stav.cas);
    if (!stav.hraje && t !== hodnotaPosuvniku) {
      hodnotaPosuvniku = t;
      const w = hodnoty(t);
      graf.setAttribute('aria-valuenow', t);
      graf.setAttribute('aria-valuetext', F.cas(t) + (w ? ', ' + PLAN + ' ' + F.procenta(w[0]) + ', ' + PROVOZ + ' ' + F.procenta(w[1]) : ', ' + T.nesviti));
    }
  }
  function posunRysku() {
    if (!m || !sirka) return;
    const c = stav.cas, h = Math.floor(hodinaDne(c)), s_ = sviti(c);
    ryska.style.transform = 'translateX(' + r1(x(c)) + 'px)';
    if (h !== hodinaRysky || ryska.classList.contains('je-tma') === s_) {
      hodinaRysky = h;
      ryska.classList.toggle('je-tma', !s_);
      ryskaTecka.style.top = r1(y(m.noc.provoz[h]) - G.nahore + 6) + 'px';
    }
    odecti();
  }
  /* náhled hodiny pod myší (přerušovaná čára s body na obou čarách); čas aplikace se nemění */
  function ukazZkoumanou() {
    zkoum.classList.toggle('je-videt', zkoumana !== null);
    if (zkoumana !== null) {
      const v = hodnoty(zkoumana);
      zkoum.style.transform = 'translateX(' + r1(x(zkoumana)) + 'px)';
      zkoumPlan.style.display = zkoumProvoz.style.display = v ? '' : 'none';
      if (v) {
        zkoumPlan.style.top = r1(y(v[0]) - G.nahore + 6) + 'px';
        zkoumProvoz.style.top = r1(y(v[1]) - G.nahore + 6) + 'px';
      }
    }
    odecti();
  }
  const mezi = c => Math.max(CAS_OD, Math.min(CAS_DO, ctvrt(c)));
  const zkoumej = c => { const n = c === null ? null : mezi(c); if (n === zkoumana) return; zkoumana = n; if (m) ukazZkoumanou(); };
  const casZBodu = e => { const r = svg.getBoundingClientRect(); return CAS_OD + ((e.clientX - r.left) / (r.width || 1)) * sirka / (sirka - G.vpravo) * (CAS_DO - CAS_OD); };

  /* ---------- graf jako posuvník času (stejně jako pruhy v detailu) ----------
     myš: najetí = náhled, klik a tažení nastaví čas; prst: klepnutí nebo vodorovný tah nastaví čas, svislý tah roluje
     (touch-action: pan-y; prohlížeč si gesto vezme a pošle pointercancel, nic se nezmění) */
  let tah = null;
  const naCas = (e, dalsi) => { const c = mezi(casZBodu(e)); if (dalsi || c !== stav.cas) nastav({ cas: c, ...dalsi }); };
  function chyt(e) {
    tah.jede = true; graf.classList.add('je-tazeny'); zkoumej(null);
    try { graf.setPointerCapture(e.pointerId); } catch (err) { /* nevadí */ }
    naCas(e, { hraje: false });
  }
  graf.addEventListener('pointerdown', e => {
    if (e.button) return;
    tah = { id: e.pointerId, x: e.clientX, y: e.clientY, jede: false };
    if (e.pointerType === 'mouse') chyt(e);
  });
  graf.addEventListener('pointermove', e => {
    if (tah && tah.id === e.pointerId) {
      if (tah.jede) { naCas(e); return; }
      const dx = Math.abs(e.clientX - tah.x), dy = Math.abs(e.clientY - tah.y);
      if (dx > 6 && dx > dy) { chyt(e); return; }
    }
    if (e.pointerType === 'mouse' && !tah) zkoumej(casZBodu(e));
  });
  const pust = (e, klepnuti) => {
    if (!tah || tah.id !== e.pointerId) return;
    if (klepnuti && !tah.jede) naCas(e, { hraje: false });
    tah = null; graf.classList.remove('je-tazeny');
  };
  graf.addEventListener('pointerup', e => pust(e, true));
  graf.addEventListener('pointercancel', e => pust(e, false));
  graf.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') zkoumej(null); });
  /* klávesnice jako u pruhů v detailu: šipky ±15 min, se Shiftem ±1 h, PageUp a PageDown ±1 h, Home 15:00, End 9:00 */
  graf.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const krok = { ArrowLeft: -0.25, ArrowDown: -0.25, ArrowRight: 0.25, ArrowUp: 0.25, PageDown: -1, PageUp: 1 }[e.key];
    let c = null;
    if (krok !== undefined) c = stav.cas + (e.shiftKey && Math.abs(krok) < 1 ? krok * 4 : krok);
    else if (e.key === 'Home') c = CAS_OD;
    else if (e.key === 'End') c = CAS_DO;
    if (c === null) return;
    e.preventDefault();
    nastav({ cas: mezi(c), hraje: false });
  });

  /* ---------- data: všechno kromě rysky (den, zápas, pravidlo) ---------- */
  function kresliData() {
    const zapas = zapasZeStavu(stav);
    m = model.mesto(stav.den, zapas);
    const pocty = model.pocty, texty = model.texty;
    /* čísla (z kolika km: ulice s rozpisem, bez dálnic); když „ubírá se“ a „liší se“ vyjde stejně, jsou jedním číslem */
    text(cislaNadpis, 'Z' + NBSP + m.kmSRozpisemText + ' ' + T.zKm);
    const dve = m.kmTlumiText === m.kmLisiText;
    trojice.classList.toggle('je-dve', dve); uLisi.obal.hidden = dve;
    text(uTlumi.pod, dve ? T.tlumiLisi : T.tlumi);
    [[uNetlumi.cislo, F.km(m.intenzitaKm[0])], [uTlumi.cislo, m.kmTlumiText], [uLisi.cislo, m.kmLisiText]].forEach(([e, t]) => {
      if (e.dataset.text === t) return;
      e.dataset.text = t; cisloSJednotkou(e, t); prolni(e);
    });
    intDily.forEach((d, i) => { d.style.flexGrow = m.intenzitaKm[i]; });
    intHodnoty.forEach((e, i) => text(e, F.km(m.intenzitaKm[i])));
    text(odhadKm, T.odhadKm(F.km(m.zdrojKm[0])));
    /* noc: který den, popis osy, odkud je plán města */
    text(nocNadpis, T.noc + ' · ' + (T.dny[stav.den] || T.dny.pracovni));
    text(osaPopis, T.osa(m.kmSRozpisemText));
    planRozklik.hidden = !texty.plan;
    if (texty.plan) prepis(planText, texty.plan);
    /* energie za rok a jedna noc vybraného dne; rozsah nad čísly */
    text(eRozsah, T.rozsah(F.km(m.energie.km), m.kmSRozpisemText));
    text(eRokPlan, F.uspora(m.energie.plan)); text(eRokProvoz, F.uspora(m.energie.provoz));
    text(eNocPlan, F.uspora(m.energieNoc.plan)); text(eNocProvoz, F.uspora(m.energieNoc.provoz));
    text(eNocNazev, T.noci[stav.den] || T.noci.pracovni);
    eTitulek.textContent = m.energie.text + ' ' + (T.noci[stav.den] || T.noci.pracovni) + ': ' + m.energieNoc.text;
    text(ePozn, m.energie.pozn);
    /* peníze: text i zdroj beze změny z modelu */
    sekcePenize.hidden = !m.penize;
    if (m.penize) {
      const t = m.penize.text, i = t.indexOf(NBSP);
      penizeCislo.replaceChildren(i < 0 ? t : t.slice(0, i), ...(i < 0 ? [] : [el('span', { class: 'ap-jednotka', text: t.slice(i + 1) })]));
      penizePod.textContent = m.penize.pod;
    }
    /* Olomouc v číslech */
    sekceOlomouc.hidden = !m.olomouc;
    if (m.olomouc && !fakty.childElementCount) {
      fakty.replaceChildren(...OLOMOUC.filter(k => m.olomouc.texty[k]).map(k => el('li', {}, sCislem(m.olomouc.texty[k]))));
      faktyZdroj.textContent = m.olomouc.texty.zdroj;
    }
    /* silnice v mapě a zdroje čísel o provozu */
    cisloSJednotkou(kmCislo, m.kmSRozpisemText, T.kmSRozpisem);
    text(kmPopis, pocty.texty.km + ' · ' + pocty.texty.ulic);
    zdrojRadky.forEach(z => { text(z.hodnota, F.km(m.zdrojKm[z.i])); z.dil.style.flexGrow = m.zdrojKm[z.i]; });
    text(dalnice, dalniceJednou(pocty.texty.dalnice));
    kresliGraf(); kresliTabulku();
    hodnotaPosuvniku = null;
  }

  /* ---------- kdy kreslit: jen když je pohled vidět; čas posune jen rysku ---------- */
  const jeVidet = () => stav.pohled === 'mesto' && !kontejner.closest('[hidden]') && kontejner.getClientRects().length > 0;
  const klicDat = () => [stav.den, stav.den === 'zapas' ? stav.sport + stav.zacatek : '', model.verze].join('|');
  let ceka = 0;
  function obnov() {
    ceka = 0;
    if (!jeVidet()) return;
    const w = Math.round(graf.clientWidth);
    const k = klicDat(), novaSirka = w && w !== sirka;
    if (novaSirka) { svg.classList.add('me-hned'); sirka = w; }
    if (k !== klic) { klic = k; kresliData(); }
    else if (novaSirka) kresliGraf();
    posunRysku();
    if (zkoumana !== null) ukazZkoumanou();
    if (prvni || novaSirka) requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('me-hned')));
    prvni = false;
  }
  const naplanuj = () => { if (!ceka) ceka = requestAnimationFrame(obnov); };
  pri((st, z) => {
    if (z.has('cas') || z.has('hraje') || z.has('pohled') || z.has('den') || z.has('sport') || z.has('zacatek') || z.has('ulice') || z.has('usek')
      || z.has('kapacita') || z.has('rezerva') || z.has('norma')) naplanuj();
  });
  new ResizeObserver(naplanuj).observe(graf);
  naplanuj();
}
