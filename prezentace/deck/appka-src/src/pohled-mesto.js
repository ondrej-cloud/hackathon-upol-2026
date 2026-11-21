/* Pohled Město: co rozpis podle provozu znamená pro celé město (čte náměstek a úředník). Vlastník: část pohled-mesto.
   Kreslí do kontejneru #ap-pohled-mesto hlavičku a rolovací tělo: tři spočítaná čísla (kde se netlumí nikdy, kde se podle
   provozu ubírá, kde se rozpis liší od plánu), graf „Noc ve městě“ kreslený světlem, energii, 2,5 milionu korun, Olomouc
   v číslech a odkud jsou čísla o provozu. Všechna čísla a texty o provozu dává model (model.mesto, model.pocty); tady se
   jen kreslí, nic se nepočítá.
   Výkon: při změně času se hýbe jen ryska v grafu a přepíše se jeden řádek; zbytek se překreslí jen při změně dne, zápasu
   nebo pravidla (model.verze) a jen tehdy, když je pohled vidět. */
import * as F from './format.js';
import { zapasZeStavu } from './model.js';
import { CAS_OD, CAS_DO, hodinaDne } from './stav.js';
import { el, IKONY } from './mapa/ikony.js';

const NBSP = F.NBSP;
/* popisky pohledu (věty o provozu a rozpisu jsou z modelu) */
const T = {
  nadpis: 'Celé město',
  uvod: 'Kde v noci opadne provoz, dovolují data ubrat dřív; na klidných ulicích se nic nemění.',
  zKm: 'ulic s rozpisem',
  netlumi: 'netlumí se nikdy: i ve špičce nízká intenzita',
  tlumi: 'podle provozu se aspoň hodinu ubírá',
  lisi: 'rozpis se liší od plánu města',
  noc: 'Noc ve městě',
  nocZaver: 'Letošní provoz dovoluje ubrat dřív než plán města',
  graf: 'Průměrný výkon lamp po hodinách, vážený délkou ulic. Šipkami vlevo a vpravo po hodinách.',
  nesviti: 'lampy nesvítí',
  auta: 'provoz',
  energie: 'Energie proti svícení naplno',
  zaRok: 'za rok',
  noci: { pracovni: 'jedna noc, pracovní den', vikend: 'jedna noc, víkend', zapas: 'jedna noc, večer zápasu' },
  penize: 'Úspora v korunách',
  olomouc: 'Olomouc v číslech',
  silnice: 'Silnice v mapě',
  kmSRozpisem: 's rozpisem',
  odkud: 'Odkud jsou čísla o provozu',
};
const PLAN = 'plán města', PROVOZ = 'podle provozu';
/* zdroje od nejjistějšího: index do model.mesto().zdrojKm = [odhad, měřeno, směs, ŘSD]; jas = jistota, odhad přerušovaně */
const ZDROJE = [{ i: 1, jas: 1 }, { i: 3, jas: 0.72 }, { i: 2, jas: 0.48, odhad: true }, { i: 0, jas: 0.34, odhad: true }];
const SVG = 'http://www.w3.org/2000/svg';
const OLOMOUC = ['svitidel', 'rozvadecu', 'hodin', 'modernizace'];

function s(znacka, vlastnosti) {
  const e = document.createElementNS(SVG, znacka);
  for (const [k, v] of Object.entries(vlastnosti || {})) e.setAttribute(k, v);
  return e;
}
/* text, kde je číslo zvýrazněné: „13 362 svítidel“ → <strong>13 362</strong> svítidel (text z modelu se jen rozdělí) */
function sCislem(text) {
  const f = document.createDocumentFragment(), m = /\d[\d\u00a0,]*\d|\d/.exec(text);
  if (!m) { f.append(text); return f; }
  f.append(text.slice(0, m.index), el('strong', { text: m[0] }), text.slice(m.index + m[0].length));
  return f;
}
/* „492 km“ → číslo a jednotka zvlášť (jednotka menším písmem) */
function cisloSJednotkou(cil, text, navic) {
  const i = text.lastIndexOf(NBSP), jednotka = (i < 0 ? '' : text.slice(i + 1)) + (navic ? ' ' + navic : '');
  cil.replaceChildren(i < 0 ? text : text.slice(0, i), ...(jednotka ? [el('span', { class: 'ap-jednotka', text: jednotka })] : []));
}

export function pripojPohledMesto(kontejner, app) {
  const { model, stav, nastav, pri } = app;
  const redukce = matchMedia('(prefers-reduced-motion: reduce)');
  const ZAPAD = model.pravidlo.ZAPAD, KONEC = model.pravidlo.VYCHOD + 24;      /* lampy svítí 16:15–7:15 (na ose noci 16,25–31,25) */
  const svitiHodina = h => h + 1 > ZAPAD || h < model.pravidlo.VYCHOD;          /* hodina dne h, kdy lampy aspoň chvíli svítí */
  const uid = 'me' + Math.random().toString(36).slice(2, 7);

  /* ---------- hlavička ---------- */
  const zavrit = el('button', { class: 'ap-ikona ap-kulata', type: 'button', 'aria-label': 'Zavřít', title: 'Zavřít (Esc)', html: IKONY.krizek, onclick: () => nastav({ pohled: 'mapa' }) });
  const hlava = el('div', { class: 'ap-panel-hlava me-hlava' }, el('h2', { class: 'ap-nadpis', id: uid + '-nadpis', text: T.nadpis }), zavrit);

  /* ---------- tři čísla ---------- */
  const udaj = (popis, tridy = '') => {
    const cislo = el('p', { class: 'ap-cislo ap-stredni ' + tridy });
    return { cislo, obal: el('div', { class: 'me-udaj' }, cislo, el('p', { class: 'ap-popisek', text: popis })) };
  };
  const uNetlumi = udaj(T.netlumi), uTlumi = udaj(T.tlumi, 'ap-jadro'), uLisi = udaj(T.lisi);
  const cislaNadpis = el('h3', { class: 'ap-sekce-nadpis', id: uid + '-cisla' });
  const sekceCisla = el('section', { class: 'ap-sekce me-cisla', 'aria-labelledby': uid + '-cisla' },
    cislaNadpis, el('div', { class: 'me-trojice' }, uNetlumi.obal, uTlumi.obal, uLisi.obal));

  /* ---------- Noc ve městě: graf ---------- */
  const odCas = el('span', { class: 'me-odecet-cas' });
  const odPlan = el('b', {}), odProvoz = el('b', {});
  const odHodnoty = el('span', { class: 'me-odecet-hodnoty' },
    el('span', {}, el('i', { class: 'ap-cara ap-studene', 'aria-hidden': 'true' }), PLAN + NBSP, odPlan),
    el('span', {}, el('i', { class: 'ap-cara ap-teple', 'aria-hidden': 'true' }), PROVOZ + NBSP, odProvoz));
  const odNesviti = el('span', { class: 'me-odecet-nesviti', text: T.nesviti });
  const odecet = el('p', { class: 'me-odecet', id: uid + '-odecet' }, odCas, odHodnoty, odNesviti);

  const svg = s('svg', { class: 'me-svg me-hned', 'aria-hidden': 'true', focusable: 'false' });
  const defs = s('defs');
  const prechod = s('linearGradient', { id: uid + '-teplo', x1: 0, y1: 0, x2: 0, y2: 1 });
  [[0, 0.26], [0.4, 0.05], [1, 0]].forEach(([o, a]) => prechod.appendChild(s('stop', { offset: o, class: 'me-stop', 'stop-opacity': a })));
  const prechodAut = s('linearGradient', { id: uid + '-auta', x1: 0, y1: 0, x2: 0, y2: 1 });
  [[0, 0.22], [1, 0.03]].forEach(([o, a]) => prechodAut.appendChild(s('stop', { offset: o, class: 'me-stop', 'stop-opacity': a })));
  const zare = s('filter', { id: uid + '-zare', filterUnits: 'userSpaceOnUse' });
  zare.appendChild(s('feGaussianBlur', { stdDeviation: 2.6 }));
  defs.append(prechod, prechodAut, zare);
  const gMrizka = s('g', { class: 'me-mrizka' }), gOsa = s('g', { class: 'me-osa' });
  const autaPlocha = s('path', { class: 'me-auta-plocha', fill: `url(#${uid}-auta)` }), autaCara = s('path', { class: 'me-auta-cara' });
  const autaPopis = s('text', { class: 'me-auta-popis' }); autaPopis.textContent = T.auta;
  const plocha = s('path', { class: 'me-plocha', fill: `url(#${uid}-teplo)` }), rozdilPlocha = s('path', { class: 'me-rozdil' });
  const planZare = s('path', { class: 'me-cara me-plan me-zare', filter: `url(#${uid}-zare)` }), planCara = s('path', { class: 'me-cara me-plan' });
  const provozZare = s('path', { class: 'me-cara me-provoz me-zare', filter: `url(#${uid}-zare)` }), provozCara = s('path', { class: 'me-cara me-provoz' });
  svg.append(defs, gMrizka, autaPlocha, autaCara, autaPopis, plocha, rozdilPlocha, planZare, provozZare, planCara, provozCara, gOsa);
  /* ryska času a čára najetí jsou mimo svg ve vlastní vrstvě: při přehrávání se jen posunou (transform), svg se nepřekresluje */
  const ryskaTecka = el('i', { class: 'me-tecka' }), ryska = el('div', { class: 'me-ryska' }, ryskaTecka);
  const zkoumPlan = el('i', { class: 'me-tecka me-zkoum-plan' }), zkoumProvoz = el('i', { class: 'me-tecka me-zkoum-provoz' });
  const zkoum = el('div', { class: 'me-zkoum' }, zkoumPlan, zkoumProvoz);
  const graf = el('div', { class: 'me-graf', tabindex: '0', role: 'group', 'aria-roledescription': 'graf', 'aria-label': T.noc + '. ' + T.graf, 'aria-describedby': uid + '-odecet' },
    svg, el('div', { class: 'me-vrstva', 'aria-hidden': 'true' }, zkoum, ryska));
  const tabulka = el('table', { class: 'ap-ctecka' });
  const sekceNoc = el('section', { class: 'ap-sekce me-noc', 'aria-labelledby': uid + '-noc' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-noc', text: T.noc }), el('p', { class: 'me-zaver', text: T.nocZaver }), odecet, graf, tabulka);

  /* ---------- energie ---------- */
  const eRokPlan = el('span', { class: 'ap-cislo ap-stredni ap-studene' }), eRokProvoz = el('span', { class: 'ap-cislo ap-stredni ap-jadro' });
  const eNocPlan = el('span', { class: 'ap-cislo ap-maly ap-studene' }), eNocProvoz = el('span', { class: 'ap-cislo ap-maly ap-jadro' });
  const eNocNazev = el('th', { scope: 'row' }), eTitulek = el('caption', { class: 'ap-ctecka' });
  const ePozn = el('p', { class: 'ap-popisek me-pozn' });
  const sloupec = (nazev, cara) => el('th', { scope: 'col' }, el('i', { class: 'ap-cara ' + cara, 'aria-hidden': 'true' }), nazev);
  const sekceEnergie = el('section', { class: 'ap-sekce me-energie', 'aria-labelledby': uid + '-energie' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-energie', text: T.energie }),
    el('table', { class: 'me-tabulka' }, eTitulek,
      el('thead', {}, el('tr', {}, el('td', {}), sloupec(PLAN, 'ap-studene'), sloupec(PROVOZ, 'ap-teple'))),
      el('tbody', {}, el('tr', {}, el('th', { scope: 'row', text: T.zaRok }), el('td', {}, eRokPlan), el('td', {}, eRokProvoz)),
        el('tr', {}, eNocNazev, el('td', {}, eNocPlan), el('td', {}, eNocProvoz)))),
    ePozn);

  /* ---------- peníze: přesně tak, jak je dává model ---------- */
  const penizeCislo = el('p', { class: 'ap-cislo ap-jadro me-penize-cislo' }), penizePod = el('p', { class: 'ap-popisek' });
  const sekcePenize = el('section', { class: 'ap-sekce me-penize', 'aria-labelledby': uid + '-penize' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-penize', text: T.penize }), penizeCislo, penizePod);

  /* ---------- Olomouc v číslech ---------- */
  const fakty = el('ul', { class: 'ap-skupina me-fakty' }), faktyZdroj = el('p', { class: 'ap-popisek me-pozn' });
  const sekceOlomouc = el('section', { class: 'ap-sekce me-olomouc', 'aria-labelledby': uid + '-olomouc' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-olomouc', text: T.olomouc }), fakty, faktyZdroj);

  /* ---------- silnice v mapě a odkud jsou čísla ---------- */
  const kmCislo = el('p', { class: 'ap-cislo ap-maly me-km' }), kmPopis = el('p', { class: 'ap-popisek me-km-popis' });
  const pruh = el('div', { class: 'me-pruh', 'aria-hidden': 'true' });
  const zdrojRadky = ZDROJE.map(z => {
    const hodnota = el('span', {});
    const radek = el('li', { class: 'ap-radek' }, el('span', {}, el('i', { class: 'ap-cara' + (z.odhad ? ' ap-prerusovana' : ''), style: '--me-jas:' + z.jas, 'aria-hidden': 'true' }), F.ZDROJ[z.i]), hodnota);
    const dil = el('i', { class: 'me-dil' + (z.odhad ? ' me-odhad' : ''), style: '--me-jas:' + z.jas });
    pruh.appendChild(dil);
    return { ...z, hodnota, radek, dil };
  });
  const dalnice = el('p', { class: 'ap-popisek me-pozn' });
  const sekceSilnice = el('section', { class: 'ap-sekce me-silnice', 'aria-labelledby': uid + '-silnice' },
    el('h3', { class: 'ap-sekce-nadpis', id: uid + '-silnice', text: T.silnice }),
    kmCislo, kmPopis,
    el('p', { class: 'ap-popisek me-odkud', text: T.odkud }), pruh,
    el('ul', { class: 'me-zdroje' }, ...zdrojRadky.map(z => z.radek)), dalnice);

  const telo = el('div', { class: 'ap-panel-telo me-telo' },
    el('div', { class: 'me-obsah' }, el('p', { class: 'me-uvod', text: T.uvod }), sekceCisla, sekceNoc, sekceEnergie, sekcePenize, sekceOlomouc, sekceSilnice));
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
  let m = null, klic = '', sirka = 0, zkoumana = null, hodinaRysky = -1;
  const G = { nahore: 10, graf: 132, mezera: 16, auta: 32, osa: 22, vpravo: 38 };
  const DOLE = 50;                                   /* osa výkonu 50–100 %: pravidlo zná jen úrovně 100, 75 a 50 % */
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
    /* mřížka: tři úrovně výkonu 100, 75 a 50 % s popisky vpravo */
    gMrizka.replaceChildren(...[100, 75, 50].flatMap(v => {
      const t = s('text', { x: sirka, y: y(v) + 3.5, 'text-anchor': 'end' }); t.textContent = F.procenta(v);
      return [s('line', { x1: 0, x2: r1(x(CAS_DO)), y1: y(v), y2: y(v), class: v === DOLE ? 'me-zaklad' : '' }), t];
    }));
    /* osa času jako na liště času: 15:00 … 9:00 po třech hodinách */
    const popisky = sirka < 440 ? [18, 21, 24, 27, 30] : [15, 18, 21, 24, 27, 30, 33];
    gOsa.replaceChildren(...popisky.map(c => {
      const t = s('text', { x: r1(x(c)), y: yAuta1() + 15, 'text-anchor': c === CAS_OD ? 'start' : c === CAS_DO ? 'end' : 'middle' });
      t.textContent = F.cas(c); return t;
    }));
    /* výkon: podle provozu teplá čára se světlem pod sebou, plán města studená čára; slabě studeně mezi nimi to, co se ubere navíc */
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
    autaPopis.setAttribute('x', r1(x(24))); autaPopis.setAttribute('y', yAuta0() + 9); autaPopis.setAttribute('text-anchor', 'middle');
    [ryska, zkoum].forEach(e => { e.style.top = (G.nahore - 6) + 'px'; e.style.height = (yAuta1() - G.nahore + 6) + 'px'; });
    hodinaRysky = -1;
  }
  /* tabulka pro čtečky: hodiny svícení a oba výkony */
  function kresliTabulku() {
    const radky = [];
    for (let t = Math.floor(ZAPAD); t < KONEC; t++) {
      const h = t % 24;
      radky.push(el('tr', {}, el('th', { scope: 'row', text: F.cas(h) }), el('td', { text: F.procenta(m.noc.plan[h]) }), el('td', { text: F.procenta(m.noc.provoz[h]) })));
    }
    tabulka.replaceChildren(el('caption', { text: T.noc + ': průměrný výkon lamp po hodinách' }),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'hodina' }), el('th', { scope: 'col', text: PLAN }), el('th', { scope: 'col', text: PROVOZ }))),
      el('tbody', {}, ...radky));
  }

  /* ---------- čas: jen ryska a řádek s hodnotami ---------- */
  function odecti() {
    if (!m) return;
    const c = zkoumana !== null ? zkoumana : stav.cas, h = Math.floor(hodinaDne(c));
    const sviti = zkoumana !== null ? svitiHodina(h) : model.pravidlo.sviti(hodinaDne(c));
    prepis(odCas, F.cas(zkoumana !== null ? h : stav.cas));
    if (odecet.classList.contains('je-tma') === sviti) odecet.classList.toggle('je-tma', !sviti);
    if (sviti) { prepis(odPlan, F.procenta(m.noc.plan[h])); prepis(odProvoz, F.procenta(m.noc.provoz[h])); }
  }
  /* přepíše text jen při změně (při přehrávání se čas mění každý snímek) */
  function prepis(e, t) { if (e.textContent !== t) e.textContent = t; }
  function posunRysku() {
    if (!m || !sirka) return;
    const c = stav.cas, hd = hodinaDne(c), h = Math.floor(hd), sviti = model.pravidlo.sviti(hd);
    ryska.style.transform = 'translateX(' + r1(x(c)) + 'px)';
    if (h !== hodinaRysky || ryska.classList.contains('je-tma') === sviti) {
      hodinaRysky = h;
      ryska.classList.toggle('je-tma', !sviti);
      ryskaTecka.style.top = r1(y(m.noc.provoz[h]) - G.nahore + 6) + 'px';
    }
    if (zkoumana === null) odecti();
  }
  function ukazZkoumanou() {
    zkoum.classList.toggle('je-videt', zkoumana !== null);
    graf.classList.toggle('je-zkoumany', zkoumana !== null);
    if (zkoumana !== null) {
      const h = Math.floor(hodinaDne(zkoumana)), sviti = svitiHodina(h);
      zkoum.style.transform = 'translateX(' + r1(x(zkoumana)) + 'px)';
      zkoumPlan.style.display = zkoumProvoz.style.display = sviti ? '' : 'none';
      if (sviti) {
        zkoumPlan.style.top = r1(y(m.noc.plan[h]) - G.nahore + 6) + 'px';
        zkoumProvoz.style.top = r1(y(m.noc.provoz[h]) - G.nahore + 6) + 'px';
      }
    }
    odecti();
  }
  const zkoumej = c => { zkoumana = c === null ? null : Math.max(CAS_OD, Math.min(CAS_DO - 0.01, c)); ukazZkoumanou(); };
  const casZBodu = e => { const r = svg.getBoundingClientRect(); return CAS_OD + ((e.clientX - r.left) / (r.width || 1)) * sirka / (sirka - G.vpravo) * (CAS_DO - CAS_OD); };

  /* myš: najetí ukáže hodinu a oba výkony; prst: klepnutí nebo tažení vodorovně (svisle se dál roluje), hodnota zůstane */
  let prst = false;
  graf.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || prst) zkoumej(casZBodu(e)); });
  graf.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') zkoumej(null); });
  graf.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { prst = true; zkoumej(casZBodu(e)); } });
  const pust = () => { prst = false; };
  graf.addEventListener('pointerup', pust); graf.addEventListener('pointercancel', pust);
  document.addEventListener('pointerdown', e => { if (zkoumana !== null && e.pointerType !== 'mouse' && !graf.contains(e.target)) zkoumej(null); }, true);
  /* klávesnice: šipky po hodinách (čas aplikace se přitom nehýbe), Home a End na krajní hodiny svícení, Esc zpět */
  graf.addEventListener('keydown', e => {
    const h = zkoumana !== null ? Math.floor(zkoumana) : Math.floor(stav.cas);
    let c = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') c = Math.max(Math.floor(ZAPAD), Math.min(Math.floor(KONEC), h + (e.key === 'ArrowRight' ? 1 : -1))) + 0.5;
    else if (e.key === 'Home') c = Math.floor(ZAPAD) + 0.5;
    else if (e.key === 'End') c = Math.floor(KONEC) + 0.125;
    else if (e.key === 'Escape' && zkoumana !== null) { e.preventDefault(); e.stopPropagation(); zkoumej(null); return; }
    else return;
    e.preventDefault();
    zkoumej(c);
  });
  graf.addEventListener('focus', () => odecet.setAttribute('aria-live', 'polite'));
  graf.addEventListener('blur', () => { odecet.removeAttribute('aria-live'); if (!prst) zkoumej(null); });

  /* ---------- data: všechno kromě rysky (den, zápas, pravidlo) ---------- */
  function kresliData() {
    const zapas = zapasZeStavu(stav);
    m = model.mesto(stav.den, zapas);
    const pocty = model.pocty;
    /* tři čísla (z kolika km: ulice s rozpisem, bez dálnic) */
    text(cislaNadpis, 'Z' + NBSP + m.kmSRozpisemText + ' ' + T.zKm);
    const netlumi = F.km(m.intenzitaKm[0]);
    [[uNetlumi.cislo, netlumi], [uTlumi.cislo, m.kmTlumiText], [uLisi.cislo, m.kmLisiText]].forEach(([e, t]) => {
      if (e.dataset.text === t) return;
      e.dataset.text = t; cisloSJednotkou(e, t); prolni(e);
    });
    /* energie za rok a jedna noc vybraného dne */
    text(eRokPlan, F.uspora(m.energie.plan)); text(eRokProvoz, F.uspora(m.energie.provoz));
    text(eNocPlan, F.uspora(m.energieNoc.plan)); text(eNocProvoz, F.uspora(m.energieNoc.provoz));
    text(eNocNazev, T.noci[stav.den] || T.noci.pracovni);
    eTitulek.textContent = m.energie.text + ' ' + (T.noci[stav.den] || T.noci.pracovni) + ': ' + m.energieNoc.text;
    text(ePozn, 'na ' + F.km(m.energie.km) + ' ulic, kde se tlumí · ' + m.energie.pozn);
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
    /* silnice v mapě a zdroje čísel o provozu: pruh světla, délka dílu = km */
    cisloSJednotkou(kmCislo, m.kmSRozpisemText, T.kmSRozpisem);
    text(kmPopis, pocty.texty.km + ' · ' + pocty.texty.ulic);
    zdrojRadky.forEach(z => { text(z.hodnota, F.km(m.zdrojKm[z.i])); z.dil.style.flexGrow = m.zdrojKm[z.i]; });
    text(dalnice, pocty.texty.dalnice);
    kresliGraf(); kresliTabulku();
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
    if (z.has('cas') || z.has('pohled') || z.has('den') || z.has('sport') || z.has('zacatek') || z.has('ulice') || z.has('usek')
      || z.has('kapacita') || z.has('rezerva') || z.has('norma')) naplanuj();
  });
  new ResizeObserver(naplanuj).observe(graf);
  naplanuj();
}
