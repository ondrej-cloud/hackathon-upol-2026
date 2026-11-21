/* Předvolby na jedno klepnutí a ukázka, která se odehraje sama (část „predvolby“).
   pripojPredvolby(kontejner, app) nakreslí do kontejneru #ap-predvolby jeden řádek: tlumené „Zkuste“ (na telefonu jen popisek
   kontejneru), tři kapsle a na počítači s myší čtvrtou kapsli „Ukázka“. Kapsle jen nastaví stav (u večera hokeje navíc pošle
   kameru), nic nepočítají. Kapsle, jejíž stav právě platí, má aria-pressed="true". Když je otevřený jiný pohled než mapa, řádek
   se schová (leží na místě levého panelu). Předvolba, jejíž úsek v datech není (model.vyber vrátí null), se vůbec neukáže.
   Jméno prostřední kapsle je začátek řádku z model.vyber (dnes „Úsek bez měření“): platí pro úsek, ne pro celou ulici.
   spustUkazku(app) přehraje čtyřicet vteřin: naplno → plán města → podle provozu s běžící nocí → 17. listopadu → večer hokeje
   → celé město. Během ní je místo kapslí jeden klidný řádek (jméno scény, dovětek a tenká linka průběhu) a „Ukázka“ se změní
   na „Zastavit“. Jakýkoli zásah uživatele (pointerdown, touchstart, wheel, keydown kromě samotných modifikátorů a Tab) ji hned
   zastaví a nechá stav tak, jak zrovna je: zastaví jen přehrávání noci a vrátí rychlost, kterou měl uživatel předtím. Zásah
   tlačítkem přehrávání noci přehrávání nechá na tom tlačítku. zastavUkazku() totéž zvenku. Časuje jeden časovač podle
   performance.now(), po zastavení už nic nenastaví.
   Jména ulic a míst bere z modelu; čísla v předvolbách jsou stav (úsek, čas), ne údaje o provozu. */
import * as F from './format.js';

const NB = F.NBSP;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const IKONA = {
  hraj: svg('<path class="ap-plna" d="M8 5.6v12.8a.9.9 0 0 0 1.37.77l10.2-6.4a.9.9 0 0 0 0-1.54L9.37 4.83A.9.9 0 0 0 8 5.6z"/>'),
  stuj: svg('<rect class="ap-plna" x="6" y="6" width="12" height="12" rx="2.4"/>'),
};
const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- předvolby: co nastaví a kdy platí ---------- */
const ZAKLAD = Object.freeze({ ulice: null, pohled: 'mapa', rezim: 'provoz', senzor: null, hraje: false });
export const PREDVOLBY = Object.freeze([
  {
    id: 'listopadu', nazev: '17.' + NB + 'listopadu', usek: 3292,          /* úsek u fakulty ze snímků prezentace, stejně jako QR #usek=3292&cas=19 */
    stav: Object.freeze({ ...ZAKLAD, usek: 3292, cas: 19, den: 'pracovni' }),
    plati: s => s.ulice === null && s.usek === 3292 && s.den === 'pracovni',
  },
  {
    /* Rooseveltova z videa: úsek s odhadem modelu a pásmem. Ulice jinde měřená je (sčítání ŘSD, křižovatka 90 m odsud), proto
       jméno kapsle bere začátek řádku z model.vyber („úsek bez měření“), ne „ulice bez senzoru“; nazev je jen záloha */
    id: 'bez-senzoru', nazev: 'Úsek bez měření', nazevZModelu: true, usek: 3680,
    stav: Object.freeze({ ...ZAKLAD, usek: 3680, cas: 21.5, den: 'pracovni' }),
    plati: s => s.ulice === null && s.usek === 3680 && s.den === 'pracovni',
  },
  {
    id: 'hokej', nazev: 'Večer hokeje', zapas: Object.freeze({ sport: 'hokej', zacatek: 18 }),   /* režim Podle provozu, ne Rozdíl */
    stav: Object.freeze({ ...ZAKLAD, usek: -1, cas: 20, den: 'zapas', sport: 'hokej', zacatek: 18 }),
    plati: s => s.den === 'zapas' && s.sport === 'hokej' && s.zacatek === 18,
  },
]);

/* kam má letět kamera u večera zápasu (místo stadionu z modelu); null, když stadion v datech není */
function stadion(p, model) {
  if (!p.zapas) return null;
  try {
    const z = model.zapasInfo(p.zapas.sport, p.zapas.zacatek);
    return z && isFinite(z.x) && isFinite(z.y) ? z : null;
  } catch (e) { return null; }
}
const vyberPredvolby = (p, model) => (p.usek >= 0 ? model.vyber({ ...p.stav }) : null);
const jeVDatech = (p, model) => (p.zapas ? !!stadion(p, model) : !!vyberPredvolby(p, model));
/* jméno kapsle: u úseku bez měření začátek řádku pod jménem z modelu, aby kapsle tvrdila totéž co detail */
function nazevPredvolby(p, model) {
  if (!p.nazevZModelu) return p.nazev;
  const v = vyberPredvolby(p, model), prvni = v && typeof v.popis === 'string' ? v.popis.split(' · ')[0].trim() : '';
  return prvni ? prvni.charAt(0).toLocaleUpperCase('cs') + prvni.slice(1) : p.nazev;
}
/* o kolik dál musí být kamera v okně na výšku: na telefonu je vedle stadionu vidět jen pár set metrů do stran.
   Stejný tvar jako výchozí pohled mapy na celé město, jen s větším exponentem, protože tady jde o okolí do stran (1440 × 900 = 1). */
const oddaleniNaVysku = () => (typeof innerWidth === 'number' && innerHeight > 0 ? Math.max(1, Math.pow(1.5 / (innerWidth / innerHeight), 0.8)) : 1);

/* použije předvolbu: nastaví stav; přelet k vybranému úseku dělá mapa sama, k stadionu ho pošleme my */
function pouzij(p, app) {
  const { model, stav, nastav, akce } = app;
  const zmeneno = nastav(p.stav);
  /* kamera tak daleko, aby bylo vidět celé okolí stadionu (polomer z modelu) a kolem něj město, které ubírá */
  if (p.zapas) {
    const z = stadion(p, model);
    if (z && akce && akce.prelet) akce.prelet({ x: z.x, y: z.y }, { vzd: Math.round(Math.max(1500, (z.polomer || 520) * 4.6) * oddaleniNaVysku()) });
    return;
  }
  /* úsek už vybraný byl (druhé klepnutí): mapa se nic nedozví, tak kameru vrátíme k němu sami, stejně jako ji tam poslala mapa */
  if (!zmeneno.has('usek') && !zmeneno.has('ulice') && akce && akce.prelet) {
    const v = model.vyber(stav);
    if (v && v.jeUsek && stav.usek >= 0) akce.prelet({ useky: [stav.usek] }, { vzd: 1100 });
    else if (v) akce.prelet(v);
  }
}

/* ---------- ukázka ---------- */
export const DELKA_UKAZKY = 40;                                   /* vteřin */
const celeMesto = akce => { if (akce && typeof akce.celeMesto === 'function') akce.celeMesto(); };
const najdi = id => PREDVOLBY.find(p => p.id === id);

/* scény ukázky; jméno scény a dovětek, pár slov o tom, co je právě vidět (jména z modelu, žádná čísla o provozu) */
function sestavKroky(app) {
  const { model } = app;
  const listopadu = najdi('listopadu'), hokej = najdi('hokej');
  const v = vyberPredvolby(listopadu, model), z = stadion(hokej, model);
  const vychoziCas = 21.5;
  return [
    /* vrstva Jistota obarví mapu podle zdroje čísel místo světla: ukázka ji vypne, jinak by tři režimy vypadaly stejně */
    { od: 0, jmeno: 'Naplno', dovetek: 'tak se svítí bez regulace', proved: () => {
      app.nastav({ pohled: 'mapa', ulice: null, usek: -1, senzor: null, den: 'pracovni', rezim: 'naplno', cas: 23, hraje: false, vrstvy: { jistota: false } });
      celeMesto(app.akce);
    } },
    { od: 5, jmeno: 'Plán města', dovetek: 'tlumí podle hodin', proved: () => app.nastav({ rezim: 'plan', cas: 23, hraje: false }) },
    /* noc běží: čas posouvá lišta času (při 1× proběhne celá noc za 20 s, tady deset vteřin od 17:00). Dovětek říká, že jde
       o rozpis spočítaný předem, ne o lampy řízené tím, co právě jede (stejně jako přepínač režimů: „Náš rozpis: …“) */
    { od: 11, jmeno: 'Podle provozu', dovetek: 'náš rozpis spočítaný z dat', proved: () => app.nastav({ rezim: 'provoz', cas: 17, rychlost: 1, hraje: true }) },
    v && { od: 21, jmeno: v.nadpis, dovetek: 'rozpis pro lampy', proved: () => app.nastav({ ...listopadu.stav }) },
    z && { od: 29, jmeno: 'Večer hokeje', dovetek: z.misto, proved: () => pouzij(hokej, app) },
    { od: 36, jmeno: 'Celé město', dovetek: 'podle provozu', proved: () => {
      app.nastav({ pohled: 'mapa', ulice: null, usek: -1, senzor: null, den: 'pracovni', rezim: 'provoz', cas: vychoziCas, hraje: false });
      celeMesto(app.akce);
    } },
  ].filter(Boolean);
}

let beh = null;                     /* běžící ukázka: { app, kroky, krok, zacatek, casovac, puvodniRychlost, redukce, odeber } */
const radky = new Set();            /* připojené řádky, které ukazují průběh: fn(co, udalost) */
const oznam = (co, udalost) => radky.forEach(fn => { try { fn(co, udalost); } catch (e) { console.error(e); } });

const ZASAHY = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
/* samotný modifikátor nebo Tab není zásah (stejný výčet má okno u úvodní animace, main.js) */
const NEZASAH = /^(Tab|Shift|Control|Alt|Meta|CapsLock)$/;
function zasah(e) {
  if (e.type === 'keydown' && NEZASAH.test(e.key)) return;
  /* mezerník a Esc patří ukázce: zastaví ji a nic dalšího neudělají (mezerník by jinak hned rozběhl noc, Esc zavřel detail) */
  if (e.type === 'keydown' && (e.key === ' ' || e.key === 'Escape')) e.preventDefault();
  zastavUkazku(e);
}
/* zásah tlačítkem přehrávání noci (myš, prst, Enter): jeho vlastní klik přehrávání přepne, ukázka ho proto nezastavuje sama,
   jinak by klik na pauzu noc hned znovu rozběhl. Mezerník a Esc ukázka spolkne (preventDefault), ty přehrávání zastaví. */
const jePrehravani = e => !!(e && e.target && typeof e.target.closest === 'function' && e.target.closest('.ca-hraj'))
  && !(e.type === 'keydown' && (e.key === ' ' || e.key === 'Escape'));
const zmenaAdresy = e => zastavUkazku(e);

function tik() {
  const b = beh;
  if (!b) return;
  const t = (performance.now() - b.zacatek) / 1000;
  if (t >= DELKA_UKAZKY) { dokonci(); return; }
  let i = b.kroky.length - 1;
  while (i > 0 && b.kroky[i].od > t) i--;
  if (i === b.krok) return;
  b.krok = i;                       /* po skrytí karty prohlížeče se mezilehlé scény přeskočí, každá nastaví vše, co potřebuje */
  try { b.kroky[i].proved(); } catch (e) { console.error(e); }
  if (beh === b) oznam('krok');
}

export function spustUkazku(app) {
  if (beh) zastavUkazku();
  const kroky = sestavKroky(app);
  const b = beh = { app, kroky, krok: -1, zacatek: performance.now(), casovac: 0, puvodniRychlost: app.stav.rychlost, redukce: redukce(), odeber: null };
  /* posluchače zásahu jen po dobu ukázky; přidávají se až po kliku, který ji spustil, takže ten ji nezastaví */
  ZASAHY.forEach(t => addEventListener(t, zasah, { capture: true, passive: t !== 'keydown' }));
  addEventListener('hashchange', zmenaAdresy); addEventListener('popstate', zmenaAdresy);
  b.odeber = () => {
    ZASAHY.forEach(t => removeEventListener(t, zasah, { capture: true }));
    removeEventListener('hashchange', zmenaAdresy); removeEventListener('popstate', zmenaAdresy);
  };
  oznam('start');
  tik();
  if (beh === b) b.casovac = setInterval(tik, 100);
  return true;
}

/* zastaví ukázku a nechá stav, jak je: zastaví jen přehrávání noci a vrátí rychlost přehrávání, kterou si uživatel zvolil
   předtím (ukázka ji ve třetí scéně dává na 1×); vrací true, když běžela */
export function zastavUkazku(udalost) {
  const b = beh;
  if (!b) return false;
  beh = null;
  clearInterval(b.casovac); b.odeber();
  const zmeny = { rychlost: b.puvodniRychlost };
  if (!jePrehravani(udalost)) zmeny.hraje = false;
  b.app.nastav(zmeny);
  oznam('stop', udalost && typeof Node !== 'undefined' && udalost.target instanceof Node ? udalost : null);
  return true;
}
/* doběhla do konce: celé město už nastavila poslední scéna */
const dokonci = () => { zastavUkazku(); };
export const ukazkaBezi = () => !!beh;

/* ---------- řádek v kontejneru ---------- */
function el(znacka, trida, text) {
  const e = document.createElement(znacka);
  if (trida) e.className = trida;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

export function pripojPredvolby(kontejner, app) {
  const { model, stav, pri } = app;

  const radek = el('div', 'pv-radek');
  const volby = el('div', 'pv-volby');
  volby.append(el('span', 'ap-popisek pv-zkuste', 'Zkuste'));
  const kapsle = [];
  PREDVOLBY.forEach(p => {
    if (!jeVDatech(p, model)) return;
    const b = el('button', 'ap-tlacitko ap-male pv-kapsle', nazevPredvolby(p, model));
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    if (p.zapas) { const z = stadion(p, model); b.title = z.misto + ' · začátek ' + F.vCas(p.zapas.zacatek); }
    else { const v = vyberPredvolby(p, model); b.title = v.nadpis + ' ' + F.vCas(p.stav.cas) + ' · ' + v.popis; }
    b.addEventListener('click', () => pouzij(p, app));
    volby.append(b); kapsle.push([p, b]);
  });

  /* průběh ukázky: leží na stejném místě jako kapsle a prolne se s nimi; šířku dávají kapsle, takže nic neposkočí.
     Text: jméno scény (jasně) a dovětek (tlumeně) v jednom řádku */
  const prubeh = el('div', 'pv-prubeh');
  const text = el('p', 'pv-text'); text.setAttribute('aria-live', 'polite');
  const jmenoSceny = el('span', 'pv-jmeno'), dovetek = el('span', 'pv-dovetek');
  text.append(jmenoSceny, dovetek);
  const linka = el('div', 'pv-linka'), plneni = el('i');
  linka.setAttribute('aria-hidden', 'true'); linka.append(plneni);
  prubeh.append(text, linka);
  const misto = el('div', 'pv-misto'); misto.append(volby, prubeh);

  const ukazka = el('button', 'ap-tlacitko ap-male pv-kapsle pv-ukazka');
  ukazka.type = 'button';
  ukazka.innerHTML = IKONA.hraj.replace('<svg ', '<svg class="pv-ikona-hraj" ') + IKONA.stuj.replace('<svg ', '<svg class="pv-ikona-stuj" ');
  const stitky = el('span', 'pv-stitky');
  stitky.append(el('span', 'pv-spustit', 'Ukázka'), el('span', 'pv-zastavit', 'Zastavit'));
  ukazka.append(stitky);
  ukazka.title = 'Čtyřicet vteřin, které se odehrají samy. Ukázku zastaví jakýkoli klik nebo klávesa.';

  radek.append(misto, ukazka);
  kontejner.replaceChildren(radek);

  /* na mapě leží kapsle na vlastním skle; v listu na telefonu stojí na skle listu */
  const mqTelefon = matchMedia('(max-width: 640px)');
  const sklo = () => [...kapsle.map(k => k[1]), ukazka, prubeh].forEach(e => e.classList.toggle('ap-plovouci', !mqTelefon.matches));
  mqTelefon.addEventListener('change', sklo); sklo();

  /* označení platné předvolby a schování mimo mapu: jen při změně toho, na čem závisí (změna času sem nepatří) */
  const KLICE = ['ulice', 'usek', 'den', 'sport', 'zacatek', 'pohled'];
  function oznac() {
    kapsle.forEach(([p, b]) => b.setAttribute('aria-pressed', p.plati(stav) ? 'true' : 'false'));
    radek.classList.toggle('pv-skryto', stav.pohled !== 'mapa');
  }
  pri((s, z) => { if (KLICE.some(k => z.has(k))) oznac(); });
  oznac();

  /* tlačítko Ukázka / Zastavit. Klik, který ukázku zastavil už při stisku, ji nesmí hned spustit znovu. */
  let zastavilo = null;
  const novyStisk = e => { if (e !== zastavilo) zastavilo = null; };
  ukazka.addEventListener('pointerdown', novyStisk); ukazka.addEventListener('keydown', novyStisk);
  ukazka.addEventListener('click', () => {
    if (zastavilo) { zastavilo = null; return; }
    if (beh) zastavUkazku(); else spustUkazku(app);
  });

  function linkaOd(b) {
    const hotovo = Math.min(1, (performance.now() - b.zacatek) / 1000 / DELKA_UKAZKY);
    plneni.style.transition = 'none';
    if (b.redukce) { plneni.style.transform = `scaleX(${(b.kroky[Math.max(0, b.krok)].od / DELKA_UKAZKY).toFixed(4)})`; return; }
    plneni.style.transform = `scaleX(${hotovo.toFixed(4)})`;
    plneni.getBoundingClientRect();                                  /* začátek přechodu musí být vykreslený */
    plneni.style.transition = `transform ${(DELKA_UKAZKY * (1 - hotovo)).toFixed(2)}s linear`;
    plneni.style.transform = 'scaleX(1)';
  }
  function kresliUkazku(co, udalost) {
    const b = beh;
    radek.classList.toggle('pv-bezi', !!b);
    if (!b) {
      if (udalost && ukazka.contains(udalost.target)) zastavilo = udalost;
      plneni.style.transition = 'none'; plneni.style.transform = 'scaleX(0)';
      return;
    }
    const k = b.kroky[Math.max(0, b.krok)];
    const dovetekText = k && k.dovetek ? ' · ' + k.dovetek : '';
    if (k && (jmenoSceny.textContent !== k.jmeno || dovetek.textContent !== dovetekText)) {
      jmenoSceny.textContent = k.jmeno; dovetek.textContent = dovetekText;
      if (co === 'krok' && !b.redukce && text.animate) text.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
    if (co === 'start' || b.redukce) linkaOd(b);
  }
  radky.add(kresliUkazku);
  kresliUkazku(beh ? 'start' : 'stop');

  return { radek, obnov: oznac };
}
