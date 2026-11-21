/* Pohled Pravidlo (nastavení pro odborníka) a proužek „vlastní nastavení“ (část pravidlo, třídy pr-…).
   Pohled: kapacita na pruh a rezerva posuvníkem, hranice podle normy vypínačem, pevné části pravidla jen ke čtení, pod tím
   „co to udělá“ (km, kde se tlumí, km, kde se rozpis liší od plánu, úspora; vždy s výchozí hodnotou vedle, výchozí bere
   z druhého modelu s výchozím pravidlem, který vznikne až ve chvíli, kdy je potřeba) a tři věty, odkud pravidlo je.
   Proužek: jakmile se pravidlo liší od výchozího, nahoře svítí upozornění s tlačítkem Vrátit; jinak je kontejner prázdný.
   Stav se mění jen přes nastav({ kapacita | rezerva | norma }); přepočet modelu a mapy dělá okno. Při tažení posuvníku jde
   změna do stavu nejvýš jednou za snímek, číslo u posuvníku se přepisuje hned. Čas noci tenhle pohled nezajímá.
   Všechna čísla dává model (API.md), tady se jen kreslí. */
import * as F from './format.js';
import { VYCHOZI, vlastniPravidlo } from './stav.js';
import { vytvorModel, zapasZeStavu } from './model.js';

const NBSP = F.NBSP;
/* meze a krok jako ocisti() v src/stav.js (stav si hodnoty stejně očistí sám) */
const KAPACITA = { min: 600, max: 1800, krok: 50 };
const REZERVA = { min: 0, max: 40, krok: 1 };
const VYCHOZI_PRAVIDLO = { kapacita: VYCHOZI.kapacita, rezerva: VYCHOZI.rezerva, norma: VYCHOZI.norma };

const IKONA = {
  krizek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  pozor: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.1"/></svg>',
  sipka: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7l5 5-5 5"/></svg>',
};
/* klávesy, které posuvník zpracuje sám (okno aplikace má na šipkách čas noci; tady patří posuvníku) */
const KLAVESY_POSUVNIKU = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']);

const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(znacka, trida, text) {
  const e = document.createElement(znacka);
  if (trida) e.className = trida;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function tlacitko(trida, text, ikona) {
  const b = el('button', trida); b.type = 'button';
  if (ikona) b.innerHTML = ikona;
  if (text) b.append(text);
  return b;
}
/* prolnutí obsahu na místě (150 ms), při omezeném pohybu nic */
function prolni(e) { if (!redukce() && e.animate) e.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 150, easing: 'ease' }); }
/* text jen tehdy, když se liší (ať se nic zbytečně nepřekresluje a neprolíná) */
function text(e, t, sProlnutim) { if (e.textContent !== t) { e.textContent = t; if (sProlnutim) prolni(e); } }
/* číslo, které při změně doběhne za 400 ms (ease-out); poprvé a při omezeném pohybu skočí hned */
function plynuleCislo(e, format) {
  let ukazano = null, od = 0, cil = 0, zacatek = 0, ramec = 0;
  function krok(t) {
    const p = Math.min(1, (t - zacatek) / 400), k = 1 - Math.pow(1 - p, 3);
    ukazano = p >= 1 ? cil : od + (cil - od) * k;
    e.textContent = format(ukazano);
    ramec = p < 1 ? requestAnimationFrame(krok) : 0;
  }
  return (v, hned) => {
    cil = v;
    if (ukazano === null || hned || redukce()) {
      if (ramec) cancelAnimationFrame(ramec);
      ramec = 0; ukazano = v; e.textContent = format(v); return;
    }
    if (v === ukazano && !ramec) return;
    od = ukazano; zacatek = performance.now();
    if (!ramec) ramec = requestAnimationFrame(krok);
  };
}
const desetinne = x => F.cislo(x, Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 ? 1 : 2);   /* 1,2 · 1,25 */
const casTlumeni = t => (t === null || t === undefined ? 'netlumí se' : 'od' + NBSP + F.cas(t));

/* ======================================================================================================================
   Pohled Pravidlo
   ====================================================================================================================== */
export function pripojPravidlo(kontejner, app) {
  const { model, stav, nastav, pri } = app;

  /* druhý model s výchozím pravidlem: jen pro výchozí hodnoty vedle čísel; vznikne, až je poprvé potřeba (asi 150 ms) */
  let vychoziModel = null;
  const vychozi = () => vychoziModel || (vychoziModel = vytvorModel(window.MAPA, window.DATA));
  let pripravaCeka = 0;
  function pripravVychoziPozdeji() {
    if (vychoziModel || pripravaCeka) return;
    const hotovo = () => { pripravaCeka = 0; if (stav.pohled === 'pravidlo') vychozi(); };
    pripravaCeka = typeof requestIdleCallback === 'function' ? requestIdleCallback(hotovo, { timeout: 1500 }) : setTimeout(hotovo, 400);
  }

  /* ---------- hlavička ---------- */
  const hlava = el('header', 'ap-panel-hlava');
  const titul = el('div');
  const nadpis = el('h2', 'ap-nadpis', 'Pravidlo'); nadpis.id = 'pr-nadpis'; nadpis.tabIndex = -1;
  const uvod = el('p', 'pr-uvod', 'Evropský návod říká „maximální kapacita“ bez čísla, ' + F.cislo(VYCHOZI.kapacita) + NBSP + 'aut na pruh je náš předpoklad.');
  titul.append(nadpis, uvod);
  const zavrit = tlacitko('ap-ikona ap-kulata', '', IKONA.krizek); zavrit.setAttribute('aria-label', 'Zavřít pohled Pravidlo');
  zavrit.addEventListener('click', () => nastav({ pohled: 'mapa' }));
  hlava.append(titul, zavrit);
  const telo = el('div', 'ap-panel-telo pr-telo');
  kontejner.replaceChildren(hlava, telo);

  /* ---------- posuvník: hodnota se přepisuje hned, do stavu jde nejvýš jednou za snímek ---------- */
  function vytvorPosuvnik(o) {
    const obal = el('div', 'pr-posuvnik');
    const radek = el('div', 'pr-posuvnik-hlava');
    const nazev = el('label', 'pr-posuvnik-nazev', o.nazev); nazev.htmlFor = o.id;
    const hodnota = el('output', 'pr-posuvnik-hodnota'); hodnota.setAttribute('for', o.id); hodnota.setAttribute('aria-hidden', 'true');
    radek.append(nazev, hodnota);
    const draha = el('div', 'pr-draha');
    draha.style.setProperty('--vychozi', ((o.vychozi - o.min) / (o.max - o.min)).toFixed(4));
    const vstup = el('input', 'ap-posuvnik');
    Object.assign(vstup, { type: 'range', id: o.id, min: o.min, max: o.max, step: o.krok });
    const osa = el('div', 'pr-osa'); osa.setAttribute('aria-hidden', 'true');
    osa.append(el('span', 'pr-osa-od', o.osa(o.min)), el('span', 'pr-osa-vychozi', 'výchozí ' + o.osa(o.vychozi)), el('span', 'pr-osa-do', o.osa(o.max)));
    draha.append(vstup, osa);
    obal.append(radek, draha);
    if (o.popis) { const p = el('p', 'ap-popisek pr-posuvnik-popis'); p.id = o.id + '-popis'; vstup.setAttribute('aria-describedby', p.id); obal.appendChild(p); o.popisEl = p; }

    let ceka = null, ramec = 0;
    function ukaz(v) {
      vstup.value = v;
      vstup.style.setProperty('--hodnota', (100 * (v - o.min) / (o.max - o.min)).toFixed(2) + '%');
      text(hodnota, o.text(v));
      vstup.setAttribute('aria-valuetext', o.ctecka(v));
    }
    const posli = () => { ramec = 0; if (ceka !== null) { const v = ceka; ceka = null; nastav({ [o.klic]: v }); } };
    vstup.addEventListener('input', () => {
      const v = +vstup.value;
      ukaz(v);
      ceka = v;
      if (!ramec) ramec = requestAnimationFrame(posli);
    });
    vstup.addEventListener('change', () => { if (ramec) cancelAnimationFrame(ramec); posli(); });
    vstup.addEventListener('keydown', e => { if (KLAVESY_POSUVNIKU.has(e.key)) e.stopPropagation(); });
    return {
      el: obal, vstup,
      /* stav se změnil odjinud (Vrátit, adresa): posuvník dorovná, pokud ho zrovna netáhne uživatel */
      obnov() { if (ceka === null && +vstup.value !== stav[o.klic]) ukaz(stav[o.klic]); else if (ceka === null && !hodnota.textContent) ukaz(stav[o.klic]); },
      popis: o.popisEl || null,
    };
  }

  /* ---------- nastavení ---------- */
  const nastaveni = el('section', 'ap-sekce pr-nastaveni'); nastaveni.setAttribute('aria-labelledby', 'pr-nastaveni-nadpis');
  const nastaveniHlava = el('div', 'pr-sekce-hlava');
  const nastaveniNadpis = el('h3', 'ap-sekce-nadpis', 'Nastavení'); nastaveniNadpis.id = 'pr-nastaveni-nadpis';
  const vratit = tlacitko('ap-tlacitko ap-tiche ap-male pr-vratit', 'Vrátit výchozí');
  vratit.addEventListener('click', () => {
    nastav(VYCHOZI_PRAVIDLO);
    kapacita.vstup.focus({ preventScroll: true });                  /* tlačítko zmizí, zaměření zůstane v nastavení */
  });
  nastaveniHlava.append(nastaveniNadpis, vratit);

  const kapacita = vytvorPosuvnik({
    id: 'pr-kapacita', klic: 'kapacita', nazev: 'Kapacita na pruh', ...KAPACITA, vychozi: VYCHOZI.kapacita,
    text: v => F.cislo(v) + NBSP + 'aut/h', osa: v => F.cislo(v), ctecka: v => F.cislo(v) + ' aut za hodinu na pruh',
  });
  const rezerva = vytvorPosuvnik({
    id: 'pr-rezerva', klic: 'rezerva', nazev: 'Rezerva', ...REZERVA, vychozi: VYCHOZI.rezerva, popis: true,
    text: v => F.cislo(v) + NBSP + '%', osa: v => F.cislo(v) + NBSP + '%', ctecka: v => F.cislo(v) + ' procent',
  });

  const norma = el('label', 'ap-zaskrtni pr-norma');
  const normaText = el('span', 'pr-norma-text');
  normaText.append(el('span', 'pr-norma-nazev', 'Vícepruhové silnice podle normy'), el('span', 'pr-norma-pod', 'hranice 65 a 35' + NBSP + '% místo 45 a 15' + NBSP + '%'));
  const spinac = el('input', 'ap-spinac'); spinac.type = 'checkbox'; spinac.setAttribute('role', 'switch');
  spinac.addEventListener('change', () => nastav({ norma: spinac.checked }));
  norma.append(normaText, spinac);

  nastaveni.append(nastaveniHlava, kapacita.el, rezerva.el, norma);

  /* pevné části pravidla: jen ke čtení (čísla z modelu, model.pravidlo); stojí u vět, odkud pravidlo je */
  const pevne = el('section', 'ap-sekce pr-pevne'); pevne.setAttribute('aria-labelledby', 'pr-pevne-nadpis');
  const pevneNadpis = el('h3', 'ap-sekce-nadpis', 'Pevně dané'); pevneNadpis.id = 'pr-pevne-nadpis';
  pevne.append(pevneNadpis);
  const pevneSkupina = el('ul', 'ap-skupina pr-pevne-skupina');
  const P = model.pravidlo;
  const radekPevny = (nazev, hodnota) => { const li = el('li', 'ap-radek'); li.append(el('span', '', nazev), el('span', 'pr-pevne-hodnota', hodnota)); return li; };
  pevneSkupina.append(
    radekPevny('Hranice vysoké a nízké intenzity', F.cislo(P.VYSOKA * 100) + ' a ' + F.cislo(P.NIZKA * 100) + NBSP + '%'),
    radekPevny('Výkon lamp', P.UROVNE.join(' / ') + NBSP + '%'),
  );
  pevne.append(pevneSkupina);

  /* ---------- co to udělá ---------- */
  const ucinek = el('section', 'ap-sekce pr-ucinek'); ucinek.setAttribute('aria-labelledby', 'pr-ucinek-nadpis');
  const ucinekNadpis = el('h3', 'ap-sekce-nadpis', 'Co to udělá'); ucinekNadpis.id = 'pr-ucinek-nadpis';
  function radekUcinku(nazev, format) {
    const r = el('div', 'pr-ucinek-radek');
    const horni = el('div', 'pr-ucinek-horni');
    const vych = el('span', 'pr-ucinek-vychozi');
    horni.append(el('span', 'pr-ucinek-nazev', nazev), vych);
    const dolni = el('div', 'pr-ucinek-dolni');
    const cislo = el('span', 'ap-cislo ap-maly pr-ucinek-cislo');
    const svetlo = el('div', 'pr-svetlo'); svetlo.setAttribute('aria-hidden', 'true');
    svetlo.append(el('i', 'pr-svetlo-plocha'), el('b', 'pr-svetlo-vychozi'));
    dolni.append(cislo, svetlo);
    r.append(horni, dolni);
    const ukazCislo = plynuleCislo(cislo, format);
    return {
      el: r,
      nastav(v, v0, celek, hned) {
        ukazCislo(v, hned);
        text(vych, 'výchozí ' + format(v0));
        svetlo.style.setProperty('--podil', Math.max(0, Math.min(1, v / celek)).toFixed(4));
        svetlo.style.setProperty('--vychozi', Math.max(0, Math.min(1, v0 / celek)).toFixed(4));
        r.classList.toggle('pr-jine', format(v) !== format(v0));
      },
    };
  }
  const tlumi = radekUcinku('Podle provozu se tlumí na', F.km);
  const lisi = radekUcinku('Rozpis se liší od plánu města na', F.km);
  const uspora = radekUcinku('Úspora na ulicích, kde se tlumí', x => F.uspora(x));
  const ucinekPozn = el('p', 'ap-popisek pr-ucinek-pozn');
  /* vybraná ulice: věta o rozpisu a od kdy tlumí, s výchozí hodnotou vedle */
  const ulice = el('div', 'pr-ulice'); ulice.hidden = true;
  const uliceJmeno = el('p', 'pr-ulice-jmeno'), uliceVeta = el('p', 'pr-ulice-veta');
  const uliceRadek = el('div', 'ap-radek pr-ulice-radek');
  const uliceOd = el('span', 'pr-ulice-od'), uliceOdVych = el('span', 'pr-ulice-vychozi');
  const uliceHodnota = el('span'); uliceHodnota.append(uliceOd, uliceOdVych);
  uliceRadek.append(el('span', '', 'Podle provozu tlumí'), uliceHodnota);
  ulice.append(uliceJmeno, uliceVeta, uliceRadek);
  /* pro čtečky: shrnutí až po doběhnutí změny, ne při každém snímku tažení */
  const hlaseni = el('p', 'ap-ctecka'); hlaseni.setAttribute('aria-live', 'polite');
  ucinek.append(ucinekNadpis, tlumi.el, lisi.el, uspora.el, ucinekPozn, ulice, hlaseni);

  /* ---------- odkud pravidlo je (zadání 5.8, poslední bod) ---------- */
  const odkud = el('section', 'ap-sekce pr-odkud'); odkud.setAttribute('aria-labelledby', 'pr-odkud-nadpis');
  const odkudNadpis = el('h3', 'ap-sekce-nadpis', 'Odkud pravidlo je'); odkudNadpis.id = 'pr-odkud-nadpis';
  const veta = (zdroj, zbytek) => { const p = el('p', 'pr-odkud-veta'); p.append(el('strong', '', zdroj), zbytek); return p; };
  odkud.append(odkudNadpis,
    veta('Z evropského návodu CEN/TR' + NBSP + '13201-1', ' jsou hranice 45 a 15' + NBSP + '%, špičková hodina a „stupeň intenzity = třída osvětlení“.'),
    veta('Z plánu města', ' jsou úrovně 100, 75 a 50' + NBSP + '% a rozpisy podle hodin.'),
    veta('Naše', ' jsou kapacita, rezerva a počítání po hodinách ze změřeného provozu.'),
  );

  telo.append(nastaveni, ucinek, pevne, odkud);

  /* ---------- obnova ---------- */
  let klicMesta = '', klicUlice = '', prvni = true, casHlaseni = 0;
  function obnovNastaveni() {
    kapacita.obnov(); rezerva.obnov();
    if (spinac.checked !== stav.norma) spinac.checked = stav.norma;
    const vlastni = vlastniPravidlo();
    vratit.classList.toggle('pr-skryte', !vlastni);
    vratit.setAttribute('aria-hidden', String(!vlastni)); vratit.tabIndex = vlastni ? 0 : -1;
    const R = model.pravidlo.REZERVA;
    if (rezerva.popis) text(rezerva.popis, stav.rezerva ? 'Auta za hodinu × ' + desetinne(R) + ' před porovnáním s hranicemi' : 'Auta za hodinu se porovnávají s hranicemi bez rezervy');
  }
  function obnovUcinek() {
    const zapas = zapasZeStavu(stav), vlastni = vlastniPravidlo();
    const m = model.mesto(stav.den, zapas);
    const v = vlastni ? vychozi().mesto(stav.den, zapas) : m;
    const hned = prvni;
    tlumi.nastav(m.kmTlumi, v.kmTlumi, m.kmSRozpisem, hned);
    lisi.nastav(m.kmLisi, v.kmLisi, m.kmSRozpisem, hned);
    uspora.nastav(m.energie.provoz, v.energie.provoz, 100, hned);
    text(ucinekPozn, 'Délky z ' + m.kmSRozpisemText + ' ulic s rozpisem. Úspora za rok podle provozu proti svícení naplno, ' + m.energie.pozn + '.');
    obnovUlici(zapas, vlastni);
    clearTimeout(casHlaseni);
    if (!hned) casHlaseni = setTimeout(() => {
      hlaseni.textContent = 'Podle provozu se tlumí na ' + m.kmTlumiText + ', výchozí ' + v.kmTlumiText + '. Rozpis se liší od plánu na ' + m.kmLisiText
        + ', výchozí ' + v.kmLisiText + '. Úspora ' + F.uspora(m.energie.provoz) + ', výchozí ' + F.uspora(v.energie.provoz) + '.';
    }, 700);
  }
  function obnovUlici(zapas, vlastni) {
    const vyb = model.vyber(stav);
    const klic = vyb ? [stav.ulice, stav.usek, stav.den, stav.sport, stav.zacatek, model.verze].join('|') : '';
    if (klic === klicUlice) return;
    const jina = !vyb || klicUlice.split('|').slice(0, 2).join('|') !== [stav.ulice, stav.usek].join('|');
    klicUlice = klic;
    ulice.hidden = !vyb;
    if (!vyb) return;
    text(uliceJmeno, vyb.nadpis);
    if (vyb.dalnice) { text(uliceVeta, vyb.dalnice, !jina); uliceRadek.hidden = true; return; }
    uliceRadek.hidden = false;
    text(uliceVeta, model.veta(vyb.ulice, stav.den, zapas), !jina);
    const od = model.tlumiOd(model.rozpisUlice(vyb.ulice, stav.den, zapas).provoz);
    let od0 = od;
    if (vlastni) {
      const V = vychozi(), vyb0 = V.vyber(stav);
      od0 = vyb0 && !vyb0.dalnice ? V.tlumiOd(V.rozpisUlice(vyb0.ulice, stav.den, zapas).provoz) : null;
    }
    text(uliceOd, casTlumeni(od), !jina);
    text(uliceOdVych, 'výchozí ' + casTlumeni(od0));
    uliceRadek.classList.toggle('pr-jine', od !== od0);
  }
  function obnov(z) {
    if (stav.pohled !== 'pravidlo') return;           /* zavřený pohled nic nepočítá ani nekreslí */
    if (!z || z.has('kapacita') || z.has('rezerva') || z.has('norma') || z.has('pohled')) obnovNastaveni();
    if (z && z.has('pohled')) prvni = true;            /* po znovuotevření čísla nedobíhají ze starých hodnot, rovnou platí */
    const km = [model.verze, stav.den, stav.sport, stav.zacatek].join('|');
    if (km !== klicMesta) { klicMesta = km; obnovUcinek(); }
    else if (!z || z.has('ulice') || z.has('usek') || z.has('pohled')) obnovUlici(zapasZeStavu(stav), vlastniPravidlo());
    prvni = false;
    if (!vlastniPravidlo()) pripravVychoziPozdeji();  /* ať je výchozí model hotový dřív, než ho první tah posuvníku bude chtít */
  }
  pri((s, z) => {
    if (z.size <= 2 && [...z].every(k => k === 'cas' || k === 'hraje')) return;   /* čas noci tenhle pohled neukazuje */
    obnov(z);
  });
  obnov();
}

/* ======================================================================================================================
   Proužek „vlastní nastavení“: nahoře uprostřed (telefon: pod přepínačem režimu); funguje i se zavřeným pohledem
   ====================================================================================================================== */
export function pripojProuzek(kontejner, app) {
  const { nastav, pri } = app;
  let prouzek = null, odchod = null;

  function postav() {
    const p = el('div', 'ap-prouzek pr-prouzek'); p.setAttribute('role', 'status');
    const otevrit = tlacitko('pr-prouzek-text', '');
    otevrit.append(el('span', '', 'Vlastní nastavení pravidla, čísla se liší od prezentace'));
    otevrit.insertAdjacentHTML('beforeend', IKONA.sipka);
    otevrit.setAttribute('aria-label', 'Vlastní nastavení pravidla, čísla se liší od prezentace. Otevřít nastavení pravidla.');
    otevrit.addEventListener('click', () => nastav({ pohled: 'pravidlo' }));
    const vratit = tlacitko('ap-tlacitko ap-male ap-tiche pr-prouzek-vratit', 'Vrátit');
    vratit.setAttribute('aria-label', 'Vrátit výchozí pravidlo');
    vratit.addEventListener('click', () => {
      const bylZamereny = p.contains(document.activeElement);
      nastav(VYCHOZI_PRAVIDLO);
      /* proužek zmizí; když je otevřený pohled Pravidlo, zaměření přejde na jeho posuvník, ať se neztratí */
      const cil = document.getElementById('pr-kapacita');
      if (bylZamereny && cil && cil.getClientRects().length) cil.focus({ preventScroll: true });
    });
    p.innerHTML = IKONA.pozor;
    p.append(otevrit, vratit);
    return p;
  }
  function obnov() {
    const ma = vlastniPravidlo();
    if (ma && !prouzek) {
      if (odchod) { odchod.cancel(); odchod = null; }
      prouzek = postav();
      kontejner.replaceChildren(prouzek);
    } else if (!ma && prouzek) {
      const p = prouzek; prouzek = null;
      if (redukce() || !p.animate) { kontejner.replaceChildren(); return; }
      odchod = p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease' });
      odchod.onfinish = () => { odchod = null; if (!prouzek) kontejner.replaceChildren(); };
    }
  }
  pri((s, z) => { if (z.has('kapacita') || z.has('rezerva') || z.has('norma')) obnov(); });
  obnov();
}
