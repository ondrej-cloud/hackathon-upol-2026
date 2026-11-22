/* Pohled Rozpis pro lampy: tabulka všech ulic s rozpisem pro zvolený den, hledání, filtry, řazení klikem na hlavičku
   a stažení CSV a JSON. V úzkém kontejneru (telefon, pod 560 px) místo tabulky seznam ulic. Vykreslují se jen viditelné
   řádky ± 10 (pevná výška řádku), aby přes 700 řádků rolovalo plynule. Všechna čísla a texty dává model (API.md);
   tady se jen vybírají, řadí a kreslí. Vlastník: část „rozpis“. Zapojení: pripojRozpis(kontejner, app), KONTRAKT.md oddíl 6. */
import * as F from './format.js';
import { zapasZeStavu } from './model.js';
import { TYP_CSV, TYP_JSON } from './export.js';

const IKONY = {
  lupa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  krizek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  smazat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg>',
  stahnout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',
  spendlik: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
};

/* filtry: uvnitř skupiny „zdroj“ platí kterýkoli, mezi skupinami všechny naráz */
const FILTRY = [
  { klic: 'mereno', nazev: 'Měřeno', skupina: 'zdroj', popis: 'jen ulice, které měří městský senzor', test: r => r.zdroj === 1 },
  { klic: 'odhad', nazev: 'Odhad', skupina: 'zdroj', popis: 'jen ulice s odhadem modelu', test: r => r.odhad },
  { klic: 'lisi', nazev: 'Liší se od plánu', popis: 'jen ulice, kde se rozpis podle provozu liší od plánu města', test: r => r.lisiSe },
  { klic: 'netlumi', nazev: 'Netlumí se', popis: 'jen ulice, které svítí celou noc naplno', test: r => !r.tlumi },
  { klic: 'nejiste', nazev: 'Závisí na přesném čísle', popis: 'jen ulice, kde rozpis závisí na přesném počtu aut a pomohlo by měření', test: r => r.jistota === 'nejisty' },
];
/* „kde to zkusit nejdřív“: pilot tam, kde město už měří vlastními senzory a rozpis se liší od plánu */
const PILOT = { mereno: true, lisi: true };
const PILOT_POPIS = 'Kde začít: měřeno a liší se od plánu. Pilot tam, kde město už měří vlastními senzory.';

/* pořadí zdroje od nejjistějšího: měřeno, ŘSD, směs, odhad */
const JISTOTA_ZDROJE = [0, 3, 1, 2];
/* hodina večer → po půlnoci dál (tlumí od 0:00 je později než od 23:00); netlumí se úplně na konci */
const poradiCasu = r => r.tlumiOd === null ? 99 : r.tlumiOd < 12 ? r.tlumiOd + 24 : r.tlumiOd;

/* sloupce tabulky. sirka v px (null = zbytek), od = nejmenší šířka kontejneru, kde je sloupec vidět */
const SLOUPCE = [
  { klic: 'jmeno', nazev: 'Ulice', sirka: null, typ: 'text', hodnota: r => r.i },
  { klic: 'druh', nazev: 'Druh', sirka: 78, od: 900, typ: 'cislo', hodnota: r => r.druh },
  { klic: 'aut', nazev: 'Aut za den', sirka: 124, c: true, typ: 'cislo', hodnota: r => r.aut },
  { klic: 'zdroj', nazev: 'Zdroj', sirka: 92, od: 740, typ: 'cislo', hodnota: r => JISTOTA_ZDROJE[r.zdroj] },
  { klic: 'intenzita', nazev: 'Intenzita', sirka: 82, od: 900, typ: 'cislo', hodnota: r => r.trida },
  { klic: 'rozpis', nazev: 'Rozpis noci', sirka: 144 },
  { klic: 'tlumi', nazev: 'Tlumí od', sirka: 98, c: true, typ: 'text', hodnota: poradiCasu },
  { klic: 'uspora', nazev: 'Úspora za rok', sirka: 164, c: true, typ: 'cislo', hodnota: r => r.rozdil,
    /* hlavička je zároveň legenda: teplé „provoz“ nad teplým číslem, studený „plán“ nad studeným */
    html: '<span class="ro-h-uspora"><span>Úspora za rok</span><span class="ro-h-legenda"><span class="ap-jadro">provoz</span><span class="ap-studene">plán</span></span></span>',
    popis: 'Úspora energie za rok proti svícení naplno: podle provozu (teple) a podle plánu města (studeně). Řadí se podle rozdílu proti plánu.' },
];
const VYCHOZI_RAZENI = { sloupec: 'uspora', smer: 'desc' };
const UZKY_POD = 560;                 /* pod touhle šířkou kontejneru seznam místo tabulky */
const VYSKA_POLOZKY = 64;             /* výška řádku seznamu na telefonu */
const NAVIC = 10;                     /* řádků navíc nad a pod viditelnou částí */
/* pruh noci začíná ve 12:00, aby noc byla v jednom kuse */
const HODINY = Array.from({ length: 24 }, (_, k) => (k + 12) % 24);
const NAZEV_DNE = { pracovni: 'pracovní den', vikend: 'víkend a svátek', zapas: 'večer zápasu' };

const el = (znacka, vlastnosti = {}, ...deti) => {
  const e = document.createElement(znacka);
  for (const [k, v] of Object.entries(vlastnosti)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...deti.filter(Boolean));
  return e;
};
const esc = F.esc;

export function pripojRozpis(kontejner, app) {
  const { model, stav, nastav, pri, akce } = app;
  const omezPohyb = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- místní stav pohledu (do adresy nepatří) ---------- */
  const filtry = new Set();
  let hledani = '', razeni = { ...VYCHOZI_RAZENI }, kurzor = null;
  let sirka = 0, uzky = false, sloupce = [], sloupceKlic = null;
  let data = null, klicDat = '', radky = [], poradi = new Map();
  let spinave = true, vykreslenoOd = 0, vykreslenoDo = 0, cekaRolovani = 0, posledniRolovani = 0;
  const html = new WeakMap();        /* hotové HTML řádku (bez výběru), podle řádku z modelu; nový den nebo pravidlo = nové řádky */

  /* ---------- kostra: hlavička, nástroje, tělo (roluje), pata ---------- */
  const nadpis = el('h2', { class: 'ap-nadpis', id: 'ro-nadpis', tabindex: '-1', text: 'Rozpis pro lampy' });
  const podnadpis = el('p', { class: 'ap-podnadpis ro-podnadpis' });
  const zavrit = el('button', { class: 'ap-ikona ap-kulata', type: 'button', 'aria-label': 'Zavřít rozpis', title: 'Zavřít (Esc)', html: IKONY.krizek,
    onclick: () => nastav({ pohled: 'mapa' }) });

  const tlCsv = el('button', { class: 'ap-tlacitko ap-hlavni ap-male ro-csv', type: 'button', html: IKONY.stahnout + '<span>Stáhnout CSV</span>',
    onclick: () => akce.stahni(model.jmenoSouboru('csv'), model.csv(), TYP_CSV) });
  const tlJson = el('button', { class: 'ap-tlacitko ap-tiche ap-male ro-json', type: 'button', text: 'JSON',
    onclick: () => akce.stahni(model.jmenoSouboru('json'), model.json(), TYP_JSON) });
  const akceStazeni = el('div', { class: 'ro-akce' }, tlJson, tlCsv);

  const den = el('div', { class: 'ap-prepinac ap-maly ro-den', role: 'group', 'aria-label': 'Rozpis pro druh dne' },
    ...[['pracovni', 'Pracovní'], ['vikend', 'Víkend']].map(([d, n]) =>
      el('button', { type: 'button', 'data-den': d, 'aria-pressed': 'false', text: n, onclick: () => nastav({ den: d }) })));

  const pole = el('input', { class: 'ap-pole ap-male', type: 'search', placeholder: 'Hledat ulici', 'aria-label': 'Hledat ulici v rozpisu',
    autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  const smazat = el('button', { class: 'ap-ikona ap-male ro-smazat', type: 'button', 'aria-label': 'Smazat hledání', html: IKONY.smazat, hidden: true,
    onclick: () => { pole.value = ''; zmenHledani(); pole.focus(); } });
  const hledaniEl = el('label', { class: 'ap-hledani ro-hledani', html: IKONY.lupa });
  hledaniEl.append(pole, smazat);

  const tlPilot = el('button', { class: 'ap-tlacitko ap-male ap-tiche ro-pilot', type: 'button', 'aria-pressed': 'false', html: IKONY.spendlik + '<span>Kde začít</span>', title: PILOT_POPIS,
    'aria-description': 'měřeno a liší se od plánu: pilot tam, kde město už měří vlastními senzory', onclick: prepniPilot });
  const tlFiltry = FILTRY.map(f => el('button', { class: 'ap-tlacitko ap-male ap-tiche', type: 'button', 'aria-pressed': 'false', 'data-filtr': f.klic,
    text: f.nazev, title: f.popis, onclick: () => { filtry.has(f.klic) ? filtry.delete(f.klic) : filtry.add(f.klic); zmenFiltr(); } }));
  const filtrySkupina = el('div', { class: 'ro-filtry', role: 'group', 'aria-label': 'Filtry' }, tlPilot, el('span', { class: 'ro-oddel', 'aria-hidden': 'true' }), ...tlFiltry);

  const titul = el('div', { class: 'ro-titul' }, nadpis, podnadpis);
  const nastroje = el('div', { class: 'ro-nastroje' });
  const hlava = el('div', { class: 'ap-panel-hlava ro-hlava' });
  const telo = el('div', { class: 'ap-panel-telo ro-telo' });
  const pocet = el('p', { class: 'ap-popisek ro-pocet', 'aria-live': 'polite' });
  const pasport = el('p', { class: 'ap-popisek ro-pasport' });
  const pata = el('div', { class: 'ap-panel-pata ro-pata' }, pocet, pasport);
  kontejner.replaceChildren(hlava, telo, pata);

  /* obsah těla: tabulka (široký kontejner) nebo seznam (úzký) */
  let mrizka = null, tbody = null, thead = null, prazdne = null, konec = null;

  /* ---------- data: řádky z modelu pro zvolený den, filtr, hledání, řazení ---------- */
  function nactiData() {
    const zapas = zapasZeStavu(stav);
    const k = model.verze + '|' + stav.den + '|' + (zapas ? zapas.sport + zapas.zacatek : '');
    if (k === klicDat && data) return false;
    klicDat = k; data = model.radkyTabulky(stav.den, zapas);
    return true;
  }
  function vyber() {
    const nalez = hledani ? new Set(model.hledej(hledani, Infinity).map(u => u.klic)) : null;
    const zdroj = FILTRY.filter(f => f.skupina === 'zdroj' && filtry.has(f.klic));
    const ostatni = FILTRY.filter(f => !f.skupina && filtry.has(f.klic));
    let r = data.filter(x => (!nalez || nalez.has(x.klic)) && (!zdroj.length || zdroj.some(f => f.test(x))) && ostatni.every(f => f.test(x)));
    const s = SLOUPCE.find(x => x.klic === razeni.sloupec) || SLOUPCE.find(x => x.klic === VYCHOZI_RAZENI.sloupec);
    const smer = razeni.smer === 'asc' ? 1 : -1;
    r = r.slice().sort((a, b) => (s.hodnota(a) - s.hodnota(b)) * smer || a.i - b.i);
    radky = r; poradi = new Map(r.map((x, i) => [x.klic, i]));
  }

  /* ---------- HTML řádků ---------- */
  const pruh = (rozpis, trida = '') => {
    let s = '<span class="ap-rozpis-pruh ' + trida + '" aria-hidden="true">';
    for (const h of HODINY) s += '<i style="--v:' + (model.pravidlo.sviti(h + 0.5) ? rozpis[h] / 100 : 0) + '"></i>';
    return s + '</span>';
  };
  function bunky(r) {
    let s = '';
    for (const c of sloupce) {
      if (c.klic === 'jmeno') s += '<td class="ro-jmeno">' + esc(r.jmeno) + '</td>';
      else if (c.klic === 'druh') s += '<td>' + esc(r.nazevDruhu) + '</td>';
      else if (c.klic === 'aut') s += '<td class="ap-c ' + (r.odhad ? 'ap-odhad' : 'ro-mereno') + '">' + esc(r.autText) + '</td>';
      else if (c.klic === 'zdroj') s += '<td class="ro-zdroj"><span class="ap-cara' + (r.odhad ? ' ap-prerusovana' : '') + '" aria-hidden="true"></span>' + esc(r.zdrojText) + '</td>';
      else if (c.klic === 'intenzita') s += '<td>' + esc(r.nazevIntenzity) + '</td>';
      else if (c.klic === 'rozpis') {
        const t = esc(model.prepnutiText(r.provoz));
        s += '<td class="ro-rozpis" title="' + t + '"><span class="ap-ctecka">' + t + '</span>' + pruh(r.provoz, 'ro-pruh') + '</td>';
      }
      else if (c.klic === 'tlumi') s += '<td class="ap-c' + (r.tlumi ? '' : ' ro-netlumi') + '">' + esc(r.tlumiOdText) + '</td>';
      else if (c.klic === 'uspora') {
        /* jas je údaj: kde se nic neušetří, číslo nesvítí */
        const svit = (t, barva) => t.startsWith(F.MINUS) ? barva : 'ap-tlumene';
        s += '<td class="ap-c ro-uspora"><span class="' + svit(r.energieText, 'ap-jadro') + '"><span class="ap-ctecka">podle provozu </span>' + esc(r.energieText)
          + '</span><span class="' + svit(r.energiePlanText, 'ap-studene') + '"><span class="ap-ctecka">, plán města </span>' + esc(r.energiePlanText) + '</span></td>';
      }
    }
    return s;
  }
  function polozka(r) {
    return '<span class="ro-p-jmeno">' + esc(r.jmeno) + '</span>'
      + '<span class="ro-p-aut ' + (r.odhad ? 'ap-odhad' : 'ro-mereno') + '">' + esc(r.autText) + '</span>'
      + '<span class="ro-p-pod">' + (r.tlumi ? 'od ' + esc(r.tlumiOdText) + ' · ' + esc(r.energieText) + ' energie' : esc(r.tlumiOdText)) + '</span>'
      + pruh(r.provoz, 'ro-p-pruh');
  }
  function radekHtml(r, i) {
    let obsah = html.get(r);
    const klic = uzky ? 'u' : 't' + sloupce.length;
    if (!obsah || obsah.k !== klic) { obsah = { k: klic, s: uzky ? polozka(r) : bunky(r) }; html.set(r, obsah); }
    const sel = r.klic === kurzor ? 'true' : 'false';
    return uzky
      ? '<li class="ro-polozka" role="option" id="ro-r-' + r.klic + '" data-i="' + i + '" aria-selected="' + sel + '" aria-posinset="' + (i + 1) + '" aria-setsize="' + radky.length + '">' + obsah.s + '</li>'
      : '<tr id="ro-r-' + r.klic + '" data-i="' + i + '" aria-rowindex="' + (i + 2) + '" aria-selected="' + sel + '">' + obsah.s + '</tr>';
  }

  /* ---------- rozložení podle šířky kontejneru ---------- */
  function postavObsah() {
    hlava.replaceChildren(titul, ...(uzky ? [] : [akceStazeni]), zavrit, nastroje);
    [hlava, telo, pata].forEach(e => e.classList.toggle('ro-uzky', uzky));
    /* počítač: malé prvky v jednom řádku (26 px); telefon: plná velikost pro prst */
    pole.classList.toggle('ap-male', !uzky);
    den.classList.toggle('ap-maly', !uzky);
    tlCsv.classList.toggle('ap-male', !uzky);
    /* telefon: hledání ulice je v listu hned nad rozpisem, druhé pole pod ním by vypadalo jako chyba; filtry těsně nad seznamem */
    if (uzky) {
      if (hledani || pole.value) { pole.value = ''; hledani = ''; }
      nastroje.replaceChildren(el('div', { class: 'ro-radek-den' }, den, akceStazeni), filtrySkupina);
    }
    else nastroje.replaceChildren(hledaniEl, den, filtrySkupina);
    tlJson.hidden = uzky;
    akceStazeni.classList.toggle('ro-akce-uzke', uzky);

    prazdne = el('div', { class: 'ap-prazdne ro-prazdne', hidden: true });
    /* poznámka o pasportu: v patě, jen v úzkém kontejneru (telefon, úzký tablet) až na konci seznamu, ať nebere řádky */
    konec = sirka < 740 ? el('p', { class: 'ap-popisek ro-konec' }) : null;
    if (uzky) {
      mrizka = el('ul', { class: 'ro-seznam', role: 'listbox', tabindex: '0', 'aria-label': 'Ulice' });
      tbody = mrizka; thead = el('div', { class: 'ro-seznam-hlava', 'aria-hidden': 'true' }, el('span', { text: 'Ulice' }), el('span', { text: 'Aut za den' }));
      telo.replaceChildren(thead, mrizka, prazdne, konec);
    } else {
      sloupce = SLOUPCE.filter(c => !c.od || sirka >= c.od);
      if (!sloupce.some(c => c.klic === razeni.sloupec)) razeni = { ...VYCHOZI_RAZENI };
      const colgroup = el('colgroup', {}, ...sloupce.map(c => el('col', { class: 'ro-s-' + c.klic, style: c.sirka ? 'width:' + (c.klic === 'rozpis' && sirka < 740 ? 120 : c.sirka) + 'px' : null })));
      const tr = el('tr', {}, ...sloupce.map(c => {
        const th = el('th', { scope: 'col', class: c.c ? 'ap-c' : null, 'data-sloupec': c.klic });
        if (c.typ) th.append(el('button', { type: 'button', text: c.html ? null : c.nazev, html: c.html || null, 'aria-label': c.html ? c.nazev : null,
          title: c.popis || null, 'aria-description': c.popis || null, onclick: () => serad(c.klic) }));
        else th.textContent = c.nazev;
        return th;
      }));
      thead = el('thead', {}, tr);
      tbody = el('tbody');
      mrizka = el('table', { class: 'ap-tabulka ro-tabulka', role: 'grid', tabindex: '0', 'aria-label': 'Rozpis pro lampy po ulicích', 'aria-readonly': 'true' }, colgroup, thead, tbody);
      telo.replaceChildren(mrizka, prazdne, konec || '');
    }
    mrizka.addEventListener('click', klikNaRadek);
    mrizka.addEventListener('keydown', klavesy);
    /* zaměření klávesnicí (ne klikem): když nic není vybrané, výběr začne na prvním viditelném řádku */
    mrizka.addEventListener('focus', () => {
      if (!kurzor && radky.length && mrizka.matches(':focus-visible')) { kurzor = radky[Math.min(radky.length - 1, prvniViditelny())].klic; oznac(); }
    });
    vykreslenoOd = vykreslenoDo = 0;
  }

  /* ---------- geometrie rolování (měří se, aby seděla i se zvětšením rozhraní na projektoru) ---------- */
  const vyskaRadku = () => uzky ? VYSKA_POLOZKY : (parseFloat(getComputedStyle(mrizka).getPropertyValue('--ap-radek-vyska')) || 36);
  let geo = null;
  function zmer() {
    const rt = telo.getBoundingClientRect(), z = telo.clientHeight ? rt.height / telo.clientHeight : 1;
    const css = vyskaRadku(), prvni = tbody.querySelector('[data-i]');
    const radek = prvni ? prvni.getBoundingClientRect().height / z : css;
    const zacatek = telo.scrollTop + (tbody.getBoundingClientRect().top - rt.top) / z;
    /* hlavička tabulky je přilepená a zakrývá horní řádek; hlavička seznamu odroluje s ním */
    geo = { css, radek: radek || css, zacatek, hlavicka: uzky ? 0 : thead.getBoundingClientRect().height / z, okno: telo.clientHeight };
    return geo;
  }
  function prvniViditelny() {
    const g = geo || zmer();
    return Math.max(0, Math.floor((telo.scrollTop + g.hlavicka - g.zacatek) / g.radek));
  }

  /* ---------- vykreslení viditelné části ---------- */
  function vykresli(vynutit) {
    const g = geo || zmer(), n = radky.length;
    const prvni = Math.min(Math.max(0, n - 1), prvniViditelny()), kolik = Math.ceil(g.okno / g.radek) + 1;
    const od = Math.max(0, prvni - NAVIC), doo = Math.min(n, prvni + kolik + NAVIC);
    /* viditelná část je ještě uvnitř vykresleného okna a ne u jeho okraje: nic nedělat */
    const okHorni = prvni - vykreslenoOd >= 3 || vykreslenoOd === 0, okDolni = vykreslenoDo - (prvni + kolik) >= 3 || vykreslenoDo === n;
    if (!vynutit && n && prvni >= vykreslenoOd && prvni + kolik <= vykreslenoDo && okHorni && okDolni) return;
    vykreslenoOd = od; vykreslenoDo = doo;
    let s = '';
    for (let i = od; i < doo; i++) s += radekHtml(radky[i], i);
    const nahore = od * g.css, dole = (n - doo) * g.css;
    if (uzky) {
      tbody.innerHTML = '<li class="ro-mezera" aria-hidden="true" style="height:' + nahore + 'px"></li>' + s + '<li class="ro-mezera" aria-hidden="true" style="height:' + dole + 'px"></li>';
    } else {
      const sl = sloupce.length;
      tbody.innerHTML = '<tr class="ro-mezera" aria-hidden="true"><td colspan="' + sl + '" style="height:' + nahore + 'px"></td></tr>' + s
        + '<tr class="ro-mezera" aria-hidden="true"><td colspan="' + sl + '" style="height:' + dole + 'px"></td></tr>';
    }
    if (!uzky) mrizka.setAttribute('aria-rowcount', n + 1);
    oznacAktivni();
  }

  function prolni() {
    if (omezPohyb.matches || !tbody.animate) return;
    tbody.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
  }

  /* ---------- texty pod nadpisem a v patě ---------- */
  function popisky() {
    const n = radky.length;
    const nazevDne = NAZEV_DNE[stav.den] || NAZEV_DNE.pracovni;
    const zapas = stav.den === 'zapas' ? model.zapasInfo(stav.sport, stav.zacatek) : null;
    podnadpis.textContent = model.pocty.texty.ulic + ' · ' + (zapas ? nazevDne + ', ' + zapas.misto + ' ' + zapas.oknoText : nazevDne);
    pocet.textContent = 'zobrazeno ' + F.cislo(n) + ' z ' + F.cislo(model.pocty.ulic) + ' ulic';
    pasport.textContent = model.texty.pasport; pasport.hidden = !!konec;
    if (konec) { konec.textContent = model.texty.pasport; konec.hidden = !n; }
    den.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.den === stav.den)));
    tlFiltry.forEach(b => b.setAttribute('aria-pressed', String(filtry.has(b.dataset.filtr))));
    tlPilot.setAttribute('aria-pressed', String(jePilot()));
    smazat.hidden = !pole.value;
    tlCsv.title = 'Rozpis všech ulic, pracovní den i víkend (' + model.jmenoSouboru('csv') + ')';
    tlJson.title = 'Totéž jako JSON (' + model.jmenoSouboru('json') + ')';
    if (!uzky && thead) thead.querySelectorAll('th[data-sloupec]').forEach(th => {
      const c = SLOUPCE.find(x => x.klic === th.dataset.sloupec);
      if (c.typ) th.setAttribute('aria-sort', c.klic === razeni.sloupec ? (razeni.smer === 'asc' ? 'ascending' : 'descending') : 'none');
    });
    /* prázdný výsledek: věta a jediná akce */
    prazdne.hidden = n > 0;
    if (!n) {
      prazdne.replaceChildren(el('span', { html: IKONY.lupa }).firstChild, el('strong', { text: 'Žádná ulice neodpovídá filtrům' }),
        el('span', { text: hledani ? 'Hledáno „' + pole.value.trim() + '“' + (filtry.size ? ' s filtry' : '') : 'Zkuste méně filtrů' }),
        el('button', { class: 'ap-tlacitko', type: 'button', text: 'Zrušit filtry', onclick: zrusFiltry }));
    }
    mrizka.hidden = !n && uzky;
    thead.hidden = !n && uzky;
  }
  const jePilot = () => filtry.size === 2 && Object.keys(PILOT).every(k => filtry.has(k));

  /* ---------- celé překreslení (jen když je pohled vidět) ---------- */
  function jeVidet() { return stav.pohled === 'rozpis' && kontejner.isConnected && !kontejner.hidden && kontejner.getClientRects().length > 0; }
  function obnov({ prolnout = false, ukazVyber = false } = {}) {
    if (!jeVidet()) { spinave = true; return; }
    const w = kontejner.offsetWidth;                 /* CSS px kontejneru (bez zvětšení rozhraní na projektoru) */
    const noveUzky = w > 0 && w < UZKY_POD;
    const noveSloupce = !noveUzky ? SLOUPCE.filter(c => !c.od || w >= c.od).length + (w < 740 ? 'm' : '') : 0;
    const zmenaRozlozeni = !mrizka || noveUzky !== uzky || (!noveUzky && noveSloupce !== sloupceKlic);
    sirka = w; uzky = noveUzky;
    if (zmenaRozlozeni) { sloupceKlic = noveSloupce; postavObsah(); }
    const noveData = nactiData();
    vyber();
    if (!kurzor || !poradi.has(kurzor)) kurzor = vybranaUlice();
    popisky();
    geo = null;
    vykresli(true);
    geo = null; zmer();
    vykresli(true);
    if ((noveData || prolnout) && !zmenaRozlozeni) prolni();
    if (ukazVyber || zmenaRozlozeni) ukazKurzor('stred');
    spinave = false;
  }

  /* ---------- výběr a kurzor ---------- */
  /* vybraná ulice jednotně s detailem a mapou (i úsek z odkazu #usek=3292 označí celou svou ulici) */
  function vybranaUlice() {
    const v = model.vyber(stav);
    return v && v.celaUlice ? v.celaUlice.klic : null;
  }
  function oznac() {
    tbody.querySelectorAll('[aria-selected="true"]').forEach(e => e.setAttribute('aria-selected', 'false'));
    const e = kurzor ? document.getElementById('ro-r-' + kurzor) : null;
    if (e && tbody.contains(e)) e.setAttribute('aria-selected', 'true');
    oznacAktivni();
  }
  function oznacAktivni() {
    const e = kurzor ? document.getElementById('ro-r-' + kurzor) : null;
    if (e && tbody.contains(e)) mrizka.setAttribute('aria-activedescendant', e.id); else mrizka.removeAttribute('aria-activedescendant');
  }
  /* posune tělo tak, aby byl řádek kurzoru vidět: 'stred' doprostřed, jinak jen co nejméně */
  function ukazKurzor(jak) {
    const i = kurzor ? poradi.get(kurzor) : undefined;
    if (i === undefined) return;
    const g = zmer(), y = g.zacatek + i * g.radek, horni = telo.scrollTop + g.hlavicka, dolni = telo.scrollTop + g.okno;
    let cil = telo.scrollTop;
    if (jak === 'stred') cil = y - g.hlavicka - (g.okno - g.hlavicka - g.radek) / 2;
    else if (y < horni) cil = y - g.hlavicka;
    else if (y + g.radek > dolni) cil = y + g.radek - g.okno;
    else return;
    telo.scrollTop = Math.max(0, cil);
    vykresli(true);
  }
  function posunKurzor(o) {
    if (!radky.length) return;
    const i = kurzor && poradi.has(kurzor) ? poradi.get(kurzor) : prvniViditelny() - (o > 0 ? 1 : 0);
    kurzor = radky[Math.max(0, Math.min(radky.length - 1, i + o))].klic;
    ukazKurzor(); oznac();
  }
  function otevri(klic) {
    if (!klic) return;
    kurzor = klic; oznac();
    nastav({ ulice: klic, usek: -1 });
  }
  function klikNaRadek(e) {
    const r = e.target.closest('[data-i]');
    if (!r || !tbody.contains(r)) return;
    const x = radky[+r.dataset.i];
    if (x) otevri(x.klic);
  }
  function klavesy(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const strana = Math.max(1, Math.floor(((geo && geo.okno) || 400) / ((geo && geo.radek) || 36)) - 2);
    const k = { ArrowDown: 1, ArrowUp: -1, PageDown: strana, PageUp: -strana, Home: -1e6, End: 1e6 }[e.key];
    if (k) { e.preventDefault(); posunKurzor(k); }
    else if (e.key === 'Enter' && kurzor && poradi.has(kurzor)) { e.preventDefault(); otevri(kurzor); }
  }

  /* ---------- ovládání ---------- */
  function serad(klic) {
    const c = SLOUPCE.find(x => x.klic === klic);
    if (razeni.sloupec === klic) razeni = { sloupec: klic, smer: razeni.smer === 'asc' ? 'desc' : 'asc' };
    else razeni = { sloupec: klic, smer: c.typ === 'cislo' ? 'desc' : 'asc' };
    telo.scrollTop = 0;
    obnov({ prolnout: true });
  }
  function zmenFiltr() { telo.scrollTop = 0; obnov({ prolnout: true }); }
  function prepniPilot() {
    if (jePilot()) filtry.clear();
    else { filtry.clear(); Object.keys(PILOT).forEach(k => filtry.add(k)); }
    zmenFiltr();
  }
  /* po zrušení: na počítači zpátky do hledání, na telefonu na seznam (bez vyskočení klávesnice) */
  function zrusFiltry() { filtry.clear(); pole.value = ''; hledani = ''; zmenFiltr(); (uzky ? mrizka : pole).focus({ preventScroll: true }); }
  let casHledani = 0;
  function zmenHledani() {
    clearTimeout(casHledani);
    casHledani = setTimeout(() => { if (pole.value.trim() !== hledani) { hledani = pole.value.trim(); zmenFiltr(); } else popisky(); }, 60);
    smazat.hidden = !pole.value;
  }
  pole.addEventListener('input', zmenHledani);
  pole.addEventListener('keydown', e => {
    if (e.key === 'Escape' && pole.value) { e.preventDefault(); pole.value = ''; zmenHledani(); }
    else if (e.key === 'ArrowDown' && radky.length) { e.preventDefault(); kurzor = radky[0].klic; mrizka.focus({ preventScroll: true }); telo.scrollTop = 0; vykresli(true); oznac(); }
    else if (e.key === 'Enter' && radky.length) { e.preventDefault(); clearTimeout(casHledani); hledani = pole.value.trim(); obnov(); if (radky.length) otevri(radky[0].klic); }
  });

  /* rolování: překreslí se nejvýš jednou za snímek a jen když se viditelná část blíží okraji vykresleného okna */
  telo.addEventListener('scroll', () => {
    posledniRolovani = telo.scrollTop;
    if (cekaRolovani || spinave) return;
    cekaRolovani = requestAnimationFrame(() => { cekaRolovani = 0; if (!spinave && jeVidet()) vykresli(false); });
  }, { passive: true });

  /* ---------- stav aplikace ---------- */
  pri((s, z) => {
    if (z.has('pohled')) { if (s.pohled === 'rozpis') { kurzor = vybranaUlice() || kurzor; obnov({ ukazVyber: true }); } return; }
    if (s.pohled !== 'rozpis') { if (['den', 'sport', 'zacatek', 'kapacita', 'rezerva', 'norma'].some(k => z.has(k))) spinave = true; return; }
    if (z.has('den') || z.has('kapacita') || z.has('rezerva') || z.has('norma') || (s.den === 'zapas' && (z.has('sport') || z.has('zacatek')))) obnov();
    if (z.has('ulice') || z.has('usek')) {
      /* vybraná ulice (z mapy, hledání, odkazu) je v tabulce označená a vidět; po zavření detailu označení zhasne */
      kurzor = vybranaUlice();
      if (!spinave && jeVidet() && mrizka) { oznac(); ukazKurzor(); }
    }
    /* stav.cas tabulku nepřekresluje */
  });
  /* šířka kontejneru (tabulka ↔ seznam, sloupce) a znovuobjevení skrytého kontejneru (telefon: detail přes pohled):
     po návratu se seznam vrátí na místo, kde byl */
  let posledniSirka = -1;
  new ResizeObserver(() => {
    const w = kontejner.offsetWidth;
    if (w === posledniSirka) { geo = null; return; }
    const bylSkryty = posledniSirka === 0;
    posledniSirka = w;
    if (!w || !jeVidet()) return;
    const kde = posledniRolovani;
    obnov({ ukazVyber: spinave && !bylSkryty });
    if (bylSkryty) { telo.scrollTop = kde; vykresli(true); }
  }).observe(kontejner);

  kurzor = vybranaUlice();
  obnov({ ukazVyber: true });
}
