/* Čas noci: přehrávání, velký čas, osa 15:00–9:00 s vyznačenou částí, kdy lampy svítí, druh dne (včetně večera zápasu),
   rychlost, „Dnes večer“ a živé číslo ze senzoru u fakulty (jen když /api/ted odpoví).
   Čas ve stavu je vždy celá čtvrthodina (jednou funkcí ctvrt), takže popisek, mapa i detail ukazují totéž; jezdec při tažení
   a přehrávání jede plynule podle vnitřního přesného času. pripojCas(app, { MAPA }) vrací prvky lišty (rada, volby, ted)
   a funkce prepni(), posun(dh), naCas(c), uvod(), ukonciUvod(), tok(). */
import { CAS_OD, CAS_DO, VYCHOZI } from './stav.js';
import * as F from './format.js';
import { el, IKONY } from './mapa/ikony.js';

const HODIN_ZA_VTERINU = (CAS_DO - CAS_OD) / 20;            /* při 1× proběhne celá osa za 20 s */
export const ctvrt = c => Math.round(c * 4) / 4;

/* státní svátky ČR (měsíc-den); Velký pátek a Velikonoční pondělí se rok od roku liší */
const SVATKY = {
  2026: ['01-01', '04-03', '04-06', '05-01', '05-08', '07-05', '07-06', '09-28', '10-28', '11-17', '12-24', '12-25', '12-26'],
  2027: ['01-01', '03-26', '03-29', '05-01', '05-08', '07-05', '07-06', '09-28', '10-28', '11-17', '12-24', '12-25', '12-26'],
};
const DNY_TYDNE = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
const DEN = [['pracovni', 'Pracovní den', 'Pracovní'], ['vikend', 'Víkend a svátek', 'Víkend'], ['zapas', 'Večer zápasu', 'Zápas']];
const SPORT = [['hokej', 'Hokej'], ['fotbal', 'Fotbal']];

export function pripojCas(app, { MAPA }) {
  const { model, stav, nastav, pri, akce } = app;
  const REDUKCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ZAPAD = model.pravidlo.ZAPAD, VYCHOD = model.pravidlo.VYCHOD + 24, sviti = c => model.pravidlo.sviti(c);
  const pomer = c => (c - CAS_OD) / (CAS_DO - CAS_OD);

  /* ---------- prvky ---------- */
  const hraj = el('button', { class: 'ap-ikona ap-velka ca-hraj', type: 'button', 'aria-label': 'Přehrát noc', title: 'Přehrát noc (mezerník)', html: IKONY.hraj });
  const hodiny = el('output', { class: 'ap-cislo ap-stredni ca-cas', 'aria-label': 'Nastavený čas' });
  const popisek = el('span', { class: 'ap-popisek ca-sviti' });
  const osa = el('div', { class: 'ca-osa', role: 'slider', tabindex: '0', 'aria-label': 'Čas noci', 'aria-valuemin': CAS_OD, 'aria-valuemax': CAS_DO, 'aria-orientation': 'horizontal' });
  const kolej = el('div', { class: 'ca-kolej' }, el('i', { class: 'ca-svit' }));
  const jezdec = el('i', { class: 'ca-jezdec' }), nahled = el('i', { class: 'ca-nahled' }, el('b', {}));
  const znacky = el('div', { class: 'ca-znacky', 'aria-hidden': 'true' });
  for (let h = CAS_OD; h <= CAS_DO; h += 3) znacky.append(el('i', { class: 'ca-znacka' + (h === 24 ? ' ca-pulnoc' : ''), style: `left:${(pomer(h) * 100).toFixed(3)}%` }, el('span', { text: F.cas(h) })));
  osa.append(el('div', { class: 'ca-draha' }, kolej, znacky, nahled, jezdec));
  osa.style.setProperty('--od', (pomer(ZAPAD) * 100).toFixed(3) + '%'); osa.style.setProperty('--do', (pomer(VYCHOD) * 100).toFixed(3) + '%');
  const rada = el('div', { class: 'ca-rada' }, hraj, el('div', { class: 'ca-hodiny' }, hodiny, popisek), osa);

  const prepinac = (trida, popis, polozky) => {
    const p = el('div', { class: 'ap-prepinac ' + trida, role: 'group', 'aria-label': popis });
    polozky.forEach(([hodnota, dlouhy, kratky, titulek]) => p.append(el('button', { type: 'button', 'aria-pressed': 'false', 'data-hodnota': hodnota, title: titulek || null, 'aria-label': kratky ? dlouhy : null },
      kratky ? el('span', { class: 'ca-dlouhy', text: dlouhy }) : dlouhy, kratky ? el('span', { class: 'ca-kratky', text: kratky }) : null)));
    return p;
  };
  const den = prepinac('ap-maly ca-den', 'Druh dne', DEN);
  const rychlost = prepinac('ap-maly ca-rychlost', 'Rychlost přehrávání', [[1, '1×', null, 'Noc za 20 vteřin'], [2, '2×', null, 'Noc za 10 vteřin'], [4, '4×', null, 'Noc za 5 vteřin']]);
  const dnes = el('button', { class: 'ap-tlacitko ap-male ca-dnes', type: 'button', text: 'Dnes večer', title: 'Nastaví dnešní druh dne a čas' });
  /* v úzké liště zastoupí přepínač rychlosti jedno tlačítko, které rychlosti střídá */
  const rychlostJedna = el('button', { class: 'ap-tlacitko ap-male ca-rychlost-jedna', type: 'button', title: 'Rychlost přehrávání' });
  /* večer zápasu: který stadion a kdy se začíná */
  const sport = prepinac('ap-maly ca-sport', 'Zápas', SPORT);
  const zacatek = el('output', { class: 'ca-zacatek-cas' });
  const drive = el('button', { class: 'ap-ikona ap-male', type: 'button', 'aria-label': 'Začátek o půl hodiny dřív', html: IKONY.minus });
  const pozdeji = el('button', { class: 'ap-ikona ap-male', type: 'button', 'aria-label': 'Začátek o půl hodiny později', html: IKONY.plus });
  const zapas = el('div', { class: 'ca-zapas ap-plovouci', hidden: true, role: 'group', 'aria-label': 'Večer zápasu' }, sport,
    el('div', { class: 'ca-zacatek' }, el('span', { class: 'ap-popisek', text: 'začátek' }), drive, zacatek, pozdeji));
  const volby = el('div', { class: 'ca-volby' }, el('div', { class: 'ca-den-obal' }, den, zapas), rychlost, rychlostJedna, dnes);
  /* živé číslo: řádek se ukáže, jen když dotaz uspěje */
  const ted = el('button', { class: 'ca-ted ap-plovouci', type: 'button', hidden: true, title: 'Přeletět k senzoru' });
  const hlaseni = el('p', { class: 'ap-ctecka', 'aria-live': 'polite' });
  rada.append(hlaseni);

  /* ---------- vnitřní přesný čas, přehrávání ---------- */
  let presny = stav.cas, raf = 0, minule = 0, let_ = null, uvodni = false, poUvodu = 0, tahne = false, sam = false;
  function vydej(c, dalsi) { sam = true; nastav({ cas: ctvrt(c), ...dalsi }); sam = false; }
  function kresliJezdec() { osa.style.setProperty('--p', (Math.max(0, Math.min(1, pomer(presny))) * 100).toFixed(3) + '%'); }
  function bez() { if (!raf && (stav.hraje || let_)) { minule = performance.now(); raf = requestAnimationFrame(tik); } }
  function tik(ted_) {
    raf = 0;
    const dt = Math.min(0.1, (ted_ - minule) / 1000); minule = ted_;
    if (let_) {
      let_.t += dt; const u = Math.min(1, let_.t / let_.T), e = 1 - Math.pow(1 - u, 3);
      presny = let_.od + (let_.k - let_.od) * e; vydej(presny);
      if (u >= 1) { presny = let_.k; let_ = null; }
    } else if (stav.hraje) {
      presny += dt * HODIN_ZA_VTERINU * (uvodni ? 0.5 : stav.rychlost);
      const konec = uvodni ? VYCHOD + 0.5 : CAS_DO;
      if (presny >= konec) {
        presny = konec; vydej(presny, { hraje: false });
        /* úvod: po ránu se čas sám vrátí na výchozí večer, ať aplikace nezůstane stát ve tmě */
        if (uvodni) poUvodu = setTimeout(() => { poUvodu = 0; uvodni = false; naCas(VYCHOZI.cas, 2.6); }, 1300);
      } else vydej(presny);
    }
    kresliJezdec();
    bez();
  }
  /* plynule na daný čas (klik do osy, Dnes večer, konec úvodu) */
  function naCas(c, T = 0.35) {
    c = Math.max(CAS_OD, Math.min(CAS_DO, ctvrt(c)));
    if (REDUKCE || !T) { presny = c; let_ = null; vydej(c); kresliJezdec(); return; }
    let_ = { od: presny, k: c, t: 0, T }; bez();
  }
  function prepni() {
    if (stav.hraje) { nastav({ hraje: false }); return; }
    let_ = null;
    if (presny >= CAS_DO - 0.01) { presny = CAS_OD; vydej(presny); }
    nastav({ hraje: true });
  }
  /* šipky: o čtvrt hodiny nebo o hodinu, hned */
  function posun(dh) { let_ = null; presny = Math.max(CAS_OD, Math.min(CAS_DO, ctvrt(presny) + dh)); vydej(presny, { hraje: false }); kresliJezdec(); }
  /* úvod: noc se jednou pomalu rozběhne od rozsvícení; první zásah uživatele ji zastaví */
  function uvod() {
    if (REDUKCE) return;
    uvodni = true; presny = ZAPAD; vydej(presny, { hraje: true }); kresliJezdec();
  }
  function ukonciUvod(nechHrat) {
    if (!uvodni && !poUvodu) return false;
    clearTimeout(poUvodu); poUvodu = 0; uvodni = false;
    if (!nechHrat && stav.hraje) nastav({ hraje: false });
    return true;
  }

  /* ---------- osa: klik skočí, tažení jede plynule, najetí ukáže náhled ---------- */
  const zPolohy = e => { const rc = kolej.getBoundingClientRect(); return CAS_OD + Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)) * (CAS_DO - CAS_OD); };
  osa.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault(); osa.classList.add('ca-ukazatelem'); osa.focus({ preventScroll: true });   /* zaměření myší nebo prstem rámeček nemá */
    try { osa.setPointerCapture(e.pointerId); } catch (err) { /* nevadí */ }
    tahne = true; osa.classList.add('je-tazena'); let_ = null;
    presny = zPolohy(e); vydej(presny, { hraje: false }); kresliJezdec();
  });
  osa.addEventListener('pointermove', e => {
    if (tahne) { presny = zPolohy(e); vydej(presny); kresliJezdec(); return; }
    if (e.pointerType !== 'mouse') return;
    const c = ctvrt(zPolohy(e));
    nahled.style.left = (pomer(c) * 100).toFixed(3) + '%'; nahled.firstChild.textContent = F.cas(c); osa.classList.add('je-nahled');
  });
  const pust = () => { if (!tahne) return; tahne = false; osa.classList.remove('je-tazena'); presny = ctvrt(presny); kresliJezdec(); };
  osa.addEventListener('pointerup', pust); osa.addEventListener('pointercancel', pust);
  osa.addEventListener('pointerleave', () => osa.classList.remove('je-nahled'));
  osa.addEventListener('blur', () => osa.classList.remove('ca-ukazatelem'));
  osa.addEventListener('keydown', e => {
    osa.classList.remove('ca-ukazatelem');
    if (e.key === 'Home') { e.preventDefault(); naCas(CAS_OD, 0); nastav({ hraje: false }); }
    else if (e.key === 'End') { e.preventDefault(); naCas(CAS_DO, 0); nastav({ hraje: false }); }
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); posun(e.key === 'PageUp' ? 1 : -1); }
  });

  /* ---------- ovládání ---------- */
  hraj.addEventListener('click', prepni);
  den.addEventListener('click', e => { const b = e.target.closest('button'); if (b) nastav({ den: b.dataset.hodnota }); });
  sport.addEventListener('click', e => { const b = e.target.closest('button'); if (b) nastav({ sport: b.dataset.hodnota }); });
  rychlost.addEventListener('click', e => { const b = e.target.closest('button'); if (b) nastav({ rychlost: +b.dataset.hodnota }); });
  rychlostJedna.addEventListener('click', () => nastav({ rychlost: stav.rychlost === 1 ? 2 : stav.rychlost === 2 ? 4 : 1 }));
  drive.addEventListener('click', () => nastav({ zacatek: stav.zacatek - 0.5 }));
  pozdeji.addEventListener('click', () => nastav({ zacatek: stav.zacatek + 0.5 }));
  dnes.addEventListener('click', () => {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    const md = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const svatek = (SVATKY[d.getFullYear()] || []).includes(md), vikend = d.getDay() === 0 || d.getDay() === 6;
    let c = sviti(h) ? Math.floor(h * 4) / 4 : 19;                     /* teď, když je noc, jinak 19:00 */
    if (c < CAS_OD) c += 24;
    nastav({ den: vikend || svatek ? 'vikend' : 'pracovni', hraje: false });
    naCas(c, 0.6);
    hlaseni.textContent = `Dnes je ${DNY_TYDNE[d.getDay()]} ${F.datum(d)}${svatek ? ', státní svátek' : vikend ? ', víkend' : ', pracovní den'}. Čas ${F.cas(c)}.`;
    dnes.title = `${DNY_TYDNE[d.getDay()]} ${F.datum(d)}${svatek ? ' · státní svátek' : ''}`;
    nactiTed();
  });

  /* ---------- kreslení podle stavu ---------- */
  const oznac = (p, hodnota) => [...p.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hodnota) === String(hodnota) ? 'true' : 'false'));
  function kresli(z) {
    if (!z || z.has('cas')) {
      const c = stav.cas, s = sviti(c);
      hodiny.textContent = F.cas(c);
      popisek.textContent = s ? 'lampy svítí' + F.NBSP + F.rozsahCasu(ZAPAD, VYCHOD) : c < ZAPAD ? 'lampy se rozsvítí' + F.NBSP + F.vCas(ZAPAD) : 'lampy zhasly' + F.NBSP + F.vCas(VYCHOD);
      rada.classList.toggle('ca-den-je', !s);
      osa.setAttribute('aria-valuenow', c); osa.setAttribute('aria-valuetext', F.cas(c) + (s ? ', lampy svítí' : ', lampy nesvítí'));
    }
    if (!z || z.has('hraje')) {
      hraj.innerHTML = stav.hraje ? IKONY.stuj : IKONY.hraj;
      hraj.setAttribute('aria-label', stav.hraje ? 'Zastavit' : 'Přehrát noc'); hraj.title = (stav.hraje ? 'Zastavit' : 'Přehrát noc') + ' (mezerník)';
      rada.classList.toggle('ca-hraje', stav.hraje);
    }
    if (!z || z.has('den')) { oznac(den, stav.den); zapas.hidden = stav.den !== 'zapas'; }
    if (!z || z.has('sport')) oznac(sport, stav.sport);
    if (!z || z.has('zacatek')) { zacatek.textContent = F.cas(stav.zacatek); drive.disabled = stav.zacatek <= 12; pozdeji.disabled = stav.zacatek >= 22; }
    if (!z || z.has('rychlost')) { oznac(rychlost, stav.rychlost); rychlostJedna.textContent = stav.rychlost + '×'; rychlostJedna.setAttribute('aria-label', 'Rychlost přehrávání ' + stav.rychlost + '×, změnit'); }
    if (!z || z.has('rezim')) osa.dataset.rezim = stav.rezim;
  }
  pri((s, z) => {
    /* úvod ustoupí, jakmile stav změní kdokoli jiný (předvolba, ukázka, odkaz): dál už nic samo nepřepisuje */
    if (!sam && (uvodni || poUvodu) && ['cas', 'den', 'rezim', 'ulice', 'usek', 'pohled'].some(k => z.has(k))) { clearTimeout(poUvodu); poUvodu = 0; uvodni = false; }
    if (z.has('cas') && !sam && !tahne) { presny = s.cas; let_ = null; kresliJezdec(); }
    if (z.has('hraje')) { if (s.hraje) bez(); else if (!let_ && !tahne) { presny = ctvrt(presny); kresliJezdec(); } }
    kresli(z);
  });
  kresli(); kresliJezdec();

  /* ---------- živé číslo: jeden dotaz při načtení, další nejdřív za 5 minut a jen na popud uživatele (nikdy ve smyčce) ---------- */
  let posledniDotaz = 0;
  function nactiTed() {
    if (!/^https?:$/.test(location.protocol) || Date.now() - posledniDotaz < 5 * 60 * 1000) return;
    posledniDotaz = Date.now();
    fetch('/api/ted').then(r => (r.ok ? r.json() : null)).then(d => {
      const stari = d && d.konec_utc ? (Date.now() - Date.parse(d.konec_utc)) / 60000 : Infinity;
      if (!d || !isFinite(d.aut) || d.aut < 0 || !(stari >= 0 && stari < 90)) { ted.hidden = true; return; }
      ted.textContent = `17. listopadu u fakulty · posledních ${d.okno_min || 15}${F.NBSP}minut: ${F.cislo(Math.round(d.aut))}${F.NBSP}aut`;
      ted.hidden = false;
    }).catch(() => { ted.hidden = true; });
  }
  ted.addEventListener('click', () => { const b = MAPA.mista && MAPA.mista['Senzor 17. listopadu']; if (b) akce.prelet({ x: b[0], y: b[1] }, { vzd: 1300 }); });
  nactiTed();

  /* plynulý čas pro mapu, dokud čas teče (přehrávání, tažení osy, dojezd); jinak null a platí čtvrthodina ze stavu */
  const tok = () => (stav.hraje || tahne || let_ ? presny : null);

  return { rada, volby, ted, osa, hraj, prepni, posun, naCas, uvod, ukonciUvod, tok };
}
