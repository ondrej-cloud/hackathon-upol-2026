/* Pohled Pravidlo (nastavení pro odborníka) a proužek „vlastní nastavení“ (část pravidlo, třídy pr-…).
   Pohled: úvodní věta, kapacita na pruh a rezerva posuvníkem, hranice podle normy vypínačem; pod tím „co to udělá“:
   vybraná ulice (od kdy tlumí), dvě čísla města (km, kde se tlumí, a energie tlumených ulic), která se při nízkém okně
   přilepí ke spodnímu okraji těla, ať jsou při tažení posuvníku vidět i na telefonu, a pruh světla „ulice podle provozu
   ve špičce“ (to, čím kapacita opravdu hýbe). Výchozí hodnota se ukáže jen tam, kde se číslo liší; bere se z druhého
   modelu s výchozím pravidlem, který vznikne až ve chvíli, kdy je potřeba. Pak pevné části pravidla a odkud pravidlo je.
   Proužek: jakmile se pravidlo liší od výchozího, nahoře svítí upozornění s tlačítkem Vrátit; jinak je kontejner prázdný.
   Stav se mění jen přes nastav({ kapacita | rezerva | norma }); přepočet modelu a mapy dělá okno. Při tažení posuvníku
   se číslo u něj přepisuje hned, do stavu jde změna nejdřív za dvojnásobek doby posledního přepočtu (palec nezadrhává);
   po puštění vždy. Když prohlížeč dotyk převezme jako rolování, posuvník se vrátí na hodnotu před dotykem.
   Čas noci tenhle pohled nezajímá. Všechna čísla dává model (API.md), tady se jen kreslí. */
import * as F from './format.js';
import { VYCHOZI, vlastniPravidlo } from './stav.js';
import { vytvorModel, zapasZeStavu } from './model.js';

const NBSP = F.NBSP;
/* meze a krok jako ocisti() v src/stav.js (stav si hodnoty stejně očistí sám) */
const KAPACITA = { min: 600, max: 1800, krok: 50 };
const REZERVA = { min: 0, max: 40, krok: 1 };
const VYCHOZI_PRAVIDLO = { kapacita: VYCHOZI.kapacita, rezerva: VYCHOZI.rezerva, norma: VYCHOZI.norma };
const PROUZEK = 'Vlastní nastavení, čísla se liší od prezentace';          /* znění ze zadání 5.8 */
const PROUZEK_KRATKY = 'Čísla se liší od prezentace';                       /* počítač pod 1 400 px: proužek se vejde mezi hledání a režim */

const IKONA = {
  krizek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  pozor: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.1"/></svg>',
  sipka: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7l5 5-5 5"/></svg>',
};
/* klávesy, které posuvník zpracuje sám (okno aplikace má na šipkách čas noci; tady patří posuvníku) */
const KLAVESY_POSUVNIKU = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']);

const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const naTelefonu = () => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 640px)').matches;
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
const procentoHranice = (h, k) => F.cislo(Math.round(h / k * 100));
const energie = x => F.uspora(x, 1);                                        /* −29,5 % (rezerva tak hne číslem) */
const kmBezJednotky = x => F.km(x).replace(NBSP + 'km', '');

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

  /* ---------- hlavička: jen nadpis a křížek (věta je v rolovaném těle, ať hlavička na telefonu a v nízkém okně nezabírá místo) ---------- */
  const hlava = el('header', 'ap-panel-hlava pr-hlava');
  const nadpis = el('h2', 'ap-nadpis', 'Pravidlo'); nadpis.id = 'pr-nadpis'; nadpis.tabIndex = -1;
  const zavrit = tlacitko('ap-ikona ap-kulata', '', IKONA.krizek); zavrit.setAttribute('aria-label', 'Zavřít pohled Pravidlo');
  zavrit.addEventListener('click', () => nastav({ pohled: 'mapa' }));
  hlava.append(nadpis, zavrit);
  const telo = el('div', 'ap-panel-telo pr-telo');
  kontejner.replaceChildren(hlava, telo);
  /* po odrolování oddělí hlavičku od obsahu vlasová linka */
  telo.addEventListener('scroll', () => hlava.classList.toggle('je-odrolovano', telo.scrollTop > 0), { passive: true });

  const uvod = el('p', 'pr-uvod', 'Evropský návod počítá s' + NBSP + '„maximální kapacitou“ ulice, číslo ale neuvádí. Náš předpoklad je ' + F.cislo(VYCHOZI.kapacita) + NBSP + 'aut za' + NBSP + 'hodinu na' + NBSP + 'pruh.');

  /* ---------- posuvník ---------- */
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

    function ukaz(v) {
      vstup.value = v;
      vstup.style.setProperty('--hodnota', (100 * (v - o.min) / (o.max - o.min)).toFixed(2) + '%');
      text(hodnota, o.text(v));
      vstup.setAttribute('aria-valuetext', o.ctecka(v));
    }
    /* změna do stavu: přepočet modelu, mapy a otevřených částí zablokuje vlákno na desítky ms; další změna proto půjde
       nejdřív za dvojnásobek té doby (od začátku přepočtu), mezitím se hýbe palec a číslo u posuvníku */
    let ceka = null, naplanovano = false, volnoOd = 0, predDotykem = null;
    function posli() {
      naplanovano = false;
      if (ceka === null) return;
      const v = ceka; ceka = null;
      const t0 = performance.now();
      nastav({ [o.klic]: v });
      const t1 = performance.now();
      volnoOd = t1 + (t1 - t0);
    }
    function naplanuj() {
      if (naplanovano) return;
      naplanovano = true;
      const za = volnoOd - performance.now();
      if (za > 1) setTimeout(() => requestAnimationFrame(posli), za); else requestAnimationFrame(posli);
    }
    /* dotyk: Chrome na Androidu nastaví hodnotu už při dotyku dráhy; když pak gesto převezme jako rolování (pointercancel),
       změna by zůstala. Skok po dotyku proto do stavu nejde hned: počká, jestli prst táhne posuvník (další input),
       nebo se pustí (change); při pointercancel se vrátí hodnota před dotykem. Safari na iPhonu dotykem dráhy nemění nic. */
    let dotykTahne = false;
    vstup.addEventListener('input', () => {
      const v = +vstup.value; ukaz(v); ceka = v;
      if (predDotykem !== null && !dotykTahne) { dotykTahne = true; return; }
      naplanuj();
    });
    vstup.addEventListener('change', posli);                                  /* puštění: poslat hned */
    vstup.addEventListener('keydown', e => { if (KLAVESY_POSUVNIKU.has(e.key)) e.stopPropagation(); });
    vstup.addEventListener('pointerdown', e => { predDotykem = e.pointerType === 'touch' ? stav[o.klic] : null; dotykTahne = false; });
    vstup.addEventListener('pointerup', () => { predDotykem = null; if (ceka !== null) naplanuj(); });
    vstup.addEventListener('pointercancel', () => {
      if (predDotykem === null) return;
      const v = predDotykem; predDotykem = null; ceka = null;
      ukaz(v);
      if (stav[o.klic] !== v) nastav({ [o.klic]: v });
    });
    return {
      el: obal, vstup,
      /* stav se změnil odjinud (Vrátit, adresa): posuvník dorovná, pokud ho zrovna netáhne uživatel */
      obnov() { if (ceka === null && (+vstup.value !== stav[o.klic] || !hodnota.textContent)) ukaz(stav[o.klic]); },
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

  /* ---------- co to udělá ----------
     Prvky leží přímo v těle (ne v oddílu): dvě čísla se přilepují ke spodnímu okraji těla, a to jde jen uvnitř bloku,
     který sahá od začátku obsahu. Oddělení oddílů dělají třídy (pr-oddil). */
  const ucinekNadpis = el('h3', 'ap-sekce-nadpis pr-oddil pr-ucinek-nadpis', 'Co to udělá'); ucinekNadpis.id = 'pr-ucinek-nadpis';

  /* vybraná ulice: věta o rozpisu a od kdy tlumí (výchozí hodnota jen tehdy, když se liší) */
  const ulice = el('div', 'pr-ulice'); ulice.hidden = true;
  const uliceJmeno = el('p', 'pr-ulice-jmeno'), uliceVeta = el('p', 'pr-ulice-veta');
  const uliceRadek = el('div', 'ap-radek pr-ulice-radek');
  const uliceOd = el('span', 'pr-ulice-od'), uliceOdVych = el('span', 'pr-ulice-vychozi');
  const uliceHodnota = el('span', 'pr-ulice-hodnota'); uliceHodnota.append(uliceOd, uliceOdVych);   /* výchozí se kreslí vlevo od hodnoty */
  uliceRadek.append(el('span', '', 'Podle provozu tlumí'), uliceHodnota);
  ulice.append(uliceJmeno, uliceVeta, uliceRadek);

  /* dvě čísla města; výchozí hodnota pod nimi má místo vyhrazené a ukáže se, jen když se číslo liší */
  function udaj(nazev, format) {
    const d = el('div', 'pr-udaj');
    const cislo = el('span', 'ap-cislo ap-maly pr-udaj-cislo');
    const vych = el('span', 'ap-popisek pr-udaj-vychozi');
    d.append(cislo, el('span', 'ap-popisek pr-udaj-nazev', nazev), vych);
    const ukazCislo = plynuleCislo(cislo, format);
    return {
      el: d,
      nastav(v, v0, hned) {
        ukazCislo(v, hned);
        text(vych, 'výchozí ' + format(v0));
        const jine = format(v) !== format(v0);
        d.classList.toggle('pr-jine', jine); vych.setAttribute('aria-hidden', String(!jine));
      },
    };
  }
  const tlumi = udaj('tlumí se podle provozu', F.km);
  const usporaEnergie = udaj('energie tlumených ulic', energie);
  const souhrn = el('div', 'pr-souhrn'); souhrn.setAttribute('role', 'group'); souhrn.setAttribute('aria-labelledby', 'pr-ucinek-nadpis');
  souhrn.append(tlumi.el, usporaEnergie.el);
  const strazce = el('div', 'pr-strazce'); strazce.setAttribute('aria-hidden', 'true');

  /* pruh světla: ulice podle intenzity provozu ve špičce (to, čím kapacita a norma hýbou); jas = intenzita, ryska = výchozí */
  const intenzita = el('div', 'pr-intenzita');
  const pruh = el('div', 'pr-pruh'); pruh.setAttribute('aria-hidden', 'true');
  const pruhSvetlo = el('div', 'pr-pruh-svetlo');
  pruhSvetlo.append(el('i', 'pr-pruh-nizka'), el('i', 'pr-pruh-stredni'), el('i', 'pr-pruh-vysoka'));
  pruh.append(pruhSvetlo, el('b', 'pr-pruh-ryska pr-ryska-1'), el('b', 'pr-pruh-ryska pr-ryska-2'));
  const legenda = el('ul', 'pr-legenda');
  const legendaKm = F.INTENZITA.map((n, i) => {
    const li = el('li', 'pr-legenda-' + i), km = el('span', 'pr-legenda-km');
    li.append(el('span', 'ap-tecka'), el('span', '', n), km);
    legenda.appendChild(li);
    return km;
  });
  const legendaVych = el('p', 'ap-popisek pr-legenda-vychozi');
  intenzita.append(el('p', 'pr-intenzita-nazev', 'Ulice podle provozu ve špičce'), pruh, legenda, legendaVych);

  const ucinekPozn = el('p', 'ap-popisek pr-ucinek-pozn');
  /* pro čtečky: shrnutí až po doběhnutí změny, ne při každém snímku tažení; po chvíli se smaže, ať se čísla nečtou dvakrát */
  const hlaseni = el('p', 'ap-ctecka'); hlaseni.setAttribute('aria-live', 'polite');

  /* pevné části pravidla: jen ke čtení (čísla z modelu, model.pravidlo) */
  const pevne = el('section', 'ap-sekce pr-oddil pr-pevne'); pevne.setAttribute('aria-labelledby', 'pr-pevne-nadpis');
  const pevneNadpis = el('h3', 'ap-sekce-nadpis', 'Pevně dané'); pevneNadpis.id = 'pr-pevne-nadpis';
  const pevneSkupina = el('ul', 'ap-skupina pr-pevne-skupina');
  const hraniceHodnota = el('span', 'pr-pevne-hodnota');
  const radekPevny = (nazev, hodnota) => { const li = el('li', 'ap-radek'); li.append(el('span', '', nazev), hodnota); return li; };
  pevneSkupina.append(
    radekPevny('Hranice vysoké a nízké intenzity', hraniceHodnota),
    radekPevny('Výkon lamp', el('span', 'pr-pevne-hodnota', model.pravidlo.UROVNE.join(' / ') + NBSP + '%')),
  );
  pevne.append(pevneNadpis, pevneSkupina);

  /* ---------- odkud pravidlo je (zadání 5.8, poslední bod) ---------- */
  const odkud = el('section', 'ap-sekce pr-odkud'); odkud.setAttribute('aria-labelledby', 'pr-odkud-nadpis');
  const odkudNadpis = el('h3', 'ap-sekce-nadpis', 'Odkud pravidlo je'); odkudNadpis.id = 'pr-odkud-nadpis';
  const veta = (zdroj, zbytek) => { const p = el('p', 'pr-odkud-veta'); p.append(el('strong', '', zdroj), zbytek); return p; };
  odkud.append(odkudNadpis,
    veta('Z evropského návodu CEN/TR' + NBSP + '13201-1', ' jsou hranice 45 a 15' + NBSP + '%, špičková hodina a „stupeň intenzity = třída osvětlení“.'),
    veta('Z plánu města', ' jsou úrovně 100, 75 a 50' + NBSP + '% a rozpisy podle hodin.'),
    veta('Naše', ' jsou kapacita, rezerva a počítání po hodinách ze změřeného provozu.'),
  );

  telo.append(uvod, nastaveni, ucinekNadpis, ulice, souhrn, strazce, intenzita, ucinekPozn, hlaseni, pevne, odkud);

  /* přilepená čísla dostanou pozadí a linku, jen když opravdu leží přes obsah (jejich místo v textu je pod okrajem těla) */
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(([z]) => {
      const okraj = z.rootBounds;
      souhrn.classList.toggle('je-prilepeny', !z.isIntersecting && !!okraj && z.boundingClientRect.top >= okraj.bottom - 1);
    }, { root: telo }).observe(strazce);
  }

  /* ---------- obnova ---------- */
  let klicMesta = '', klicUlice = '', prvni = true, casHlaseni = 0, casSmazani = 0;
  function obnovNastaveni() {
    kapacita.obnov(); rezerva.obnov();
    if (spinac.checked !== stav.norma) spinac.checked = stav.norma;
    const vlastni = vlastniPravidlo();
    vratit.classList.toggle('pr-skryte', !vlastni);
    vratit.setAttribute('aria-hidden', String(!vlastni)); vratit.tabIndex = vlastni ? 0 : -1;
    const P = model.pravidlo;
    if (rezerva.popis) text(rezerva.popis, stav.rezerva ? 'Auta za hodinu × ' + desetinne(P.REZERVA) + ' před porovnáním s hranicemi' : 'Auta za hodinu se porovnávají bez rezervy');
    /* hranice: se zapnutou normou i hranice vícepruhových silnic (z pravidla modelu, ne napevno) */
    const zaklad = F.cislo(P.VYSOKA * 100) + ' a ' + F.cislo(P.NIZKA * 100) + NBSP + '%';
    const klicHranic = zaklad + (stav.norma ? '|n' : '');
    if (hraniceHodnota.dataset.klic !== klicHranic) {
      hraniceHodnota.dataset.klic = klicHranic;
      const casti = [el('span', '', zaklad)];
      if (stav.norma) {
        const k = P.kapacitaUlice(2), h = P.hranice(2, true);
        casti.push(el('span', '', 'vícepruhové ' + procentoHranice(h.vysoka, k) + ' a ' + procentoHranice(h.nizka, k) + NBSP + '%'));
      }
      hraniceHodnota.replaceChildren(...casti);
    }
  }
  function obnovUcinek() {
    const zapas = zapasZeStavu(stav), vlastni = vlastniPravidlo();
    const m = model.mesto(stav.den, zapas);
    const v = vlastni ? vychozi().mesto(stav.den, zapas) : m;
    const hned = prvni;
    tlumi.nastav(m.kmTlumi, v.kmTlumi, hned);
    usporaEnergie.nastav(m.energie.provoz, v.energie.provoz, hned);
    obnovIntenzitu(m, v, hned);
    text(ucinekPozn, 'Délky z ' + m.kmSRozpisemText + ' ulic s rozpisem. Energie za rok podle provozu proti svícení naplno, ' + m.energie.pozn + '.');
    obnovUlici(zapas, vlastni);
    clearTimeout(casHlaseni); clearTimeout(casSmazani);
    if (hned) { hlaseni.textContent = ''; return; }
    casHlaseni = setTimeout(() => {
      const k = m.intenzitaKm;
      hlaseni.textContent = 'Podle provozu se tlumí na ' + m.kmTlumiText + ', výchozí ' + v.kmTlumiText + '. Energie tlumených ulic '
        + energie(m.energie.provoz) + ', výchozí ' + energie(v.energie.provoz) + '. Ulice podle provozu ve špičce: '
        + F.INTENZITA.map((n, i) => n + ' ' + F.km(k[i])).join(', ') + '.';
      casSmazani = setTimeout(() => { hlaseni.textContent = ''; }, 5000);
    }, 700);
  }
  function obnovIntenzitu(m, v, hned) {
    const celek = m.kmSRozpisem || 1, k = m.intenzitaKm, k0 = v.intenzitaKm;
    const podil = x => Math.max(0, Math.min(1, x / celek)).toFixed(4);
    if (hned) pruh.classList.add('pr-hned');
    pruh.style.setProperty('--stredni', podil(k[1] + k[2]));
    pruh.style.setProperty('--vysoka', podil(k[2]));
    pruh.style.setProperty('--r1', podil(k0[0]));
    pruh.style.setProperty('--r2', podil(k0[0] + k0[1]));
    if (hned) { void pruh.offsetWidth; pruh.classList.remove('pr-hned'); }
    legendaKm.forEach((e, i) => text(e, F.km(k[i])));
    const jine = k.some((x, i) => F.km(x) !== F.km(k0[i]));
    intenzita.classList.toggle('pr-jine', jine);
    text(legendaVych, 'výchozí ' + k0.map(kmBezJednotky).join(' · ') + NBSP + 'km');
    legendaVych.setAttribute('aria-hidden', String(!jine));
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
    uliceOdVych.setAttribute('aria-hidden', String(od === od0));
  }
  function obnov(z) {
    if (stav.pohled !== 'pravidlo') return;           /* zavřený pohled nic nepočítá ani nekreslí */
    if (!z || z.has('kapacita') || z.has('rezerva') || z.has('norma') || z.has('pohled')) obnovNastaveni();
    if (z && z.has('pohled')) prvni = true;            /* po znovuotevření čísla nedobíhají ze starých hodnot, rovnou platí */
    const km = [model.verze, stav.den, stav.sport, stav.zacatek].join('|');
    if (km !== klicMesta) { klicMesta = km; obnovUcinek(); }
    else if (!z || z.has('ulice') || z.has('usek') || z.has('pohled')) obnovUlici(zapasZeStavu(stav), vlastniPravidlo());
    if (prvni && z && z.has('pohled')) { clearTimeout(casHlaseni); clearTimeout(casSmazani); hlaseni.textContent = ''; }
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
  const { stav, nastav, pri } = app;
  let prouzek = null, odchod = null;

  function postav() {
    const p = el('div', 'ap-prouzek pr-prouzek'); p.setAttribute('role', 'status');
    const otevrit = tlacitko('pr-prouzek-text', '');
    otevrit.append(el('span', 'pr-prouzek-dlouhy', PROUZEK), el('span', 'pr-prouzek-kratky', PROUZEK_KRATKY));
    otevrit.insertAdjacentHTML('beforeend', IKONA.sipka);
    otevrit.setAttribute('aria-label', PROUZEK + '. Otevřít nastavení pravidla.');
    otevrit.addEventListener('click', () => {
      /* telefon: list ukazuje vybranou ulici místo pohledu, proto výběr zrušit, jinak by klepnutí nic viditelného neudělalo */
      nastav(naTelefonu() ? { pohled: 'pravidlo', ulice: null, usek: -1 } : { pohled: 'pravidlo' });
      const cil = document.getElementById('pr-nadpis');                   /* zaměření na nadpis otevřeného pohledu */
      if (cil && stav.pohled === 'pravidlo' && cil.getClientRects().length) cil.focus({ preventScroll: true });
    });
    const vratit = tlacitko('ap-tlacitko ap-male ap-tiche pr-prouzek-vratit', 'Vrátit');
    vratit.setAttribute('aria-label', 'Vrátit výchozí pravidlo');
    vratit.addEventListener('click', () => {
      const bylZamereny = p.contains(document.activeElement);
      nastav(VYCHOZI_PRAVIDLO);
      if (!bylZamereny) return;
      /* proužek zmizí: zaměření na posuvník otevřeného pohledu, jinak na mapu, ať nespadne na stránku */
      const posuvnik = document.getElementById('pr-kapacita');
      if (posuvnik && stav.pohled === 'pravidlo' && posuvnik.getClientRects().length) { posuvnik.focus({ preventScroll: true }); return; }
      const mapa = document.querySelector('canvas.ma-platno');
      if (mapa) mapa.focus({ preventScroll: true });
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
