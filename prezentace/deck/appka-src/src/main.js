/* Vstup aplikace: postaví okno (mapa přes celé okno, nad ní název, hledání, pohledy, režim, detail, vrstvy a lišta času;
   na telefonu jeden list zdola), vytvoří model a objekt app = { model, stav, nastav, pri, akce }, připojí části a hlídá
   klávesnici, tlačítko Zpět a první dojem. Ostatní části se zapojují v oddílu ŠVY.
   Kontejnery částí a jejich rozměry: KONTRAKT.md, oddíl 11, a css/15-okno.css. */
import { stav, nastav, pri, nactiZAdresy, adresa, REZIMY } from './stav.js';
import { vytvorModel, vyberZeStavu } from './mapa/zdroj.js';
import { stahni } from './export.js';
import { pripojMapu } from './mapa/mapa.js';
import { pripojVrstvy } from './mapa/vrstvy.js';
import { vytvorList } from './mapa/list.js';
import { pripojHorni } from './horni.js';
import { pripojHledani } from './hledani.js';
import { pripojCas, ctvrt } from './cas.js';
import { el, IKONY } from './mapa/ikony.js';
import { pripojJednoduchyDetail } from './mapa/detail-jednoduchy.js';
import { pripojDetail } from './detail.js';
import { pripojRozpis } from './rozpis.js';
import { pripojPohledModel } from './pohled-model.js';
import { pripojPohledMesto } from './pohled-mesto.js';
import { pripojZapas } from './zapas.js';
import { pripojPravidlo, pripojProuzek } from './pravidlo.js';
import { pripojOProjektu } from './o-projektu.js';
import { pripojPredvolby } from './predvolby.js';

/* ───────────── ŠVY: sem se zapojují ostatní části ─────────────
   Každá část vyváží funkci (kontejner, app). Okno jí vyrobí kontejner podle KONTRAKT.md, oddíl 11; část do něj jen kreslí.
   Zapojení = import nahoře a jméno funkce tady. Část, která chybí (null), se v okně neukáže: pohled má zástupnou větu
   a odkaz na něj se nenabízí, karta ani předvolby se neotevřou. Když část při připojení spadne, okno běží dál bez ní
   (detail pak zastoupí jednoduchý vlastní z mapa/detail-jednoduchy.js). */
const CASTI = {
  detail: pripojDetail,              /* ./detail.js        → #ap-detail */
  rozpis: pripojRozpis,              /* ./rozpis.js        → #ap-pohled-rozpis */
  model: pripojPohledModel,          /* ./pohled-model.js  → #ap-pohled-model */
  mesto: pripojPohledMesto,          /* ./pohled-mesto.js  → #ap-pohled-mesto */
  pravidlo: pripojPravidlo,          /* ./pravidlo.js      → #ap-pohled-pravidlo */
  prouzek: pripojProuzek,            /* ./pravidlo.js      → #ap-prouzek */
  oprojektu: pripojOProjektu,        /* ./o-projektu.js    → #ap-pohled-oprojektu */
  zapas: pripojZapas,                /* ./zapas.js         → #ap-zapas */
  predvolby: pripojPredvolby,        /* ./predvolby.js     → #ap-predvolby */
};
const PANEL = 'ap-panel ap-vyjizdi-vlevo ok-pohled';
const POHLEDY = {
  rozpis: { nazev: 'Rozpis pro lampy', tridy: 'ap-panel ap-plny ap-vyjizdi-vlevo ok-pohled' },
  model: { nazev: 'Model', tridy: PANEL },
  mesto: { nazev: 'Město', tridy: PANEL },
  pravidlo: { nazev: 'Pravidlo', tridy: PANEL, odkazem: true },          /* nejsou v přepínači pohledů, otevírají se odkazem */
  oprojektu: { nazev: 'O projektu', tridy: PANEL, odkazem: true },
};

/* ---------- stav a model ---------- */
const bezStavu = location.hash.replace(/^#/, '') === '';
nactiZAdresy();
const MAPA = window.MAPA, DATA = window.DATA, koren = document.getElementById('appka');
const model = vytvorModel(MAPA, DATA);
model.nastav({ kapacita: stav.kapacita, rezerva: stav.rezerva, norma: stav.norma });
/* co v adrese nedává smysl, se zahodí: čas mimo čtvrthodiny, neznámá ulice, úsek mimo mapu */
nastav({ cas: ctvrt(stav.cas), hraje: false });
let neznama = null;                                   /* klíč ulice z adresy, který v mapě není: nezahodí se potichu, otevře se s ním hledání */
if (stav.ulice && !model.najdiUlici(stav.ulice)) { neznama = stav.ulice; nastav({ ulice: null }); }
if (stav.usek >= model.useky.length) nastav({ usek: -1 });

const akce = { prelet() {}, celeMesto() {}, stahni };
const app = { model, stav, nastav, pri, akce };
let mapa = null, horni = null, vrstvy = null, telefon = null, zaznam = false;
/* změna pravidla: model se přepočítá dřív, než se o ní dozvědí ostatní části (tenhle posluchač je první) */
pri((s, z) => {
  if (!(z.has('kapacita') || z.has('rezerva') || z.has('norma'))) return;
  model.nastav({ kapacita: s.kapacita, rezerva: s.rezerva, norma: s.norma });
  if (mapa) mapa.obnov(); if (horni) horni.obnov(); if (vrstvy) vrstvy.obnov();
});
const vyber = () => vyberZeStavu(model, stav);
/* připojí část do kontejneru; když chybí nebo spadne, vrátí false a okno běží dál */
function pripoj(cast, kontejner) {
  if (!CASTI[cast]) return false;
  try { CASTI[cast](kontejner, app); return true; } catch (e) { console.error('část ' + cast + ' se nepřipojila', e); kontejner.textContent = ''; return false; }
}

/* ---------- okno: prvky ---------- */
const mapaEl = el('div', { class: 'ma-mapa' }), rozhrani = el('div', { class: 'ok-vrstva ma-rozhrani' });
koren.append(mapaEl, el('div', { class: 'ma-zastin', 'aria-hidden': 'true' }), rozhrani);
mapa = pripojMapu(mapaEl, app, { MAPA });
akce.prelet = mapa.prelet; akce.celeMesto = () => mapa.celeMesto();

horni = pripojHorni(app);
const hledaniEl = el('div', { class: 'ma-hledani', role: 'search' }), hledani = pripojHledani(hledaniEl, app);
const cas = pripojCas(app, { MAPA });
vrstvy = pripojVrstvy(app, mapa, { MAPA });
mapa.casPodle(cas.tok);

/* kontejnery částí (polohu a šířku jim dává css/15-okno.css) */
const detail = el('aside', { id: 'ap-detail', 'aria-label': 'Detail ulice' });
if (!pripoj('detail', detail)) pripojJednoduchyDetail(detail, app);
const pohledy = {}, jePohled = {};
Object.entries(POHLEDY).forEach(([p, o]) => {
  const k = pohledy[p] = el('section', { id: 'ap-pohled-' + p, 'aria-label': o.nazev });
  jePohled[p] = pripoj(p, k);
  if (jePohled[p]) return;
  const zavrit = el('button', { class: 'ap-ikona ap-kulata', type: 'button', 'aria-label': 'Zavřít', title: 'Zavřít (Esc)', html: IKONY.krizek, onclick: () => nastav({ pohled: 'mapa' }) });
  k.append(el('div', { class: 'ap-panel-hlava' }, el('h2', { class: 'ap-nadpis', text: o.nazev }), zavrit), el('div', { class: 'ap-panel-telo' }, el('p', { class: 'ma-zastupka', text: 'Tahle část se sem teprve připojí.' })));
});
const zapas = el('section', { id: 'ap-zapas', 'aria-label': 'Večer zápasu' }), jeZapas = pripoj('zapas', zapas);
const predvolby = el('nav', { id: 'ap-predvolby', 'aria-label': 'Zkuste' }); pripoj('predvolby', predvolby);
const prouzek = el('div', { id: 'ap-prouzek' }); pripoj('prouzek', prouzek);

/* odkazy na pohledy, které nejsou v přepínači (jen ty, které mají svou část) */
const odkazem = Object.entries(POHLEDY).filter(([p, o]) => o.odkazem && jePohled[p]);
const odkazyPata = el('nav', { class: 'ma-odkazy-pata', 'aria-label': 'Další' }, ...odkazem.map(([p, o]) => el('button', { type: 'button', text: o.nazev, onclick: () => nastav({ pohled: stav.pohled === p ? 'mapa' : p }) })));

/* počítač: skupiny v rozích a lišta času */
const vlevoNahore = el('div', { class: 'ma-vlevo-nahore' }), vpravoNahore = el('div', { class: 'ma-vpravo-nahore' });
const vrstvyObal = el('div', { class: 'ma-vrstvy' }), vlevoDole = el('div', { class: 'ma-vlevo-dole' }, vrstvyObal);
const pata = el('div', { class: 'ma-pata' }), vpravoDole = el('div', { class: 'ma-vpravo-dole' });
const lista = el('footer', { class: 'ap-panel ca-lista', 'aria-label': 'Čas noci' });

/* telefon: list zdola nese čas, hledání a pod nimi detail, pohled, nebo úvodní obsah (předvolby, odkazy na pohledy, noc, legenda) */
const list = vytvorList(() => { okraje(); hlidejZpet(); });
const odkazy = el('ul', { class: 'ap-seznam ma-odkazy', 'aria-label': 'Pohledy' });
Object.entries(POHLEDY).filter(([p, o]) => !o.odkazem || jePohled[p]).forEach(([p, o]) => {
  const b = el('button', { type: 'button', onclick: () => nastav({ pohled: p }) }, el('span', { text: o.nazev }));
  b.insertAdjacentHTML('beforeend', IKONY.sipka); odkazy.append(el('li', {}, b));
});
const nocSekce = el('section', { class: 'ap-sekce ma-noc' }, el('h3', { class: 'ap-sekce-nadpis', text: 'Noc' }));
const legendaSekce = el('section', { class: 'ap-sekce' }, el('h3', { class: 'ap-sekce-nadpis', text: 'Co znamená světlo' }));
const domovTelo = el('div', { class: 'ap-panel-telo' }), domov = el('div', { class: 'ok-obsah ma-domov' }, domovTelo);

/* ---------- rozmístění: počítač, nebo telefon (do 640 px) ---------- */
/* telefon = úzké okno (na výšku), nebo nízké okno (telefon na šířku: tentýž obsah v panelu vlevo místo listu zdola) */
const mqTelefon = matchMedia('(max-width: 640px), (max-height: 500px)'), mqNalezato = matchMedia('(max-height: 500px) and (min-width: 641px)');
let nalezato = false;
function rozmisti() {
  nalezato = mqNalezato.matches; koren.classList.toggle('ma-nalezato', nalezato); list.pevny(nalezato);
  if (telefon === mqTelefon.matches) { okno(); return; }
  telefon = mqTelefon.matches;
  koren.classList.toggle('ma-telefon', telefon);
  [detail, zapas, ...Object.values(pohledy)].forEach(k => { k.hidden = false; });
  if (telefon) {
    detail.className = 'ok-obsah de-detail'; Object.values(pohledy).forEach(k => { k.className = 'ok-obsah'; }); zapas.className = 'ok-karta';
    /* telefon (QR z prezentace): jen mapa podle provozu, list s odpovědí a hledání. Přepínač režimů, předvolby, pohledy Model,
       Město, Rozpis, večer zápasu a nastavení pravidla se na úzké obrazovce nenabízejí; O projektu zůstává jako nenápadný odkaz. */
    vpravoNahore.replaceChildren(horni.rezimy);
    if (stav.rezim !== 'provoz') nastav({ rezim: 'provoz' });
    legendaSekce.append(vrstvy.legenda);
    const oProjektu = jePohled.oprojektu ? el('button', { type: 'button', class: 'ma-o-projektu', text: 'O projektu', onclick: () => nastav({ pohled: 'oprojektu' }) }) : null;
    domovTelo.replaceChildren(el('p', { class: 'ma-domov-veta', text: 'Klepněte na ulici v mapě, nebo ji najděte nahoře. Ukážeme, kolik tudy jezdí aut a na kolik můžou lampy v noci svítit.' }), legendaSekce, ...(oProjektu ? [oProjektu] : []));
    list.el.replaceChildren(list.uchop, cas.rada, hledaniEl, detail, ...Object.values(pohledy), domov, vrstvy.zdroj);
    rozhrani.replaceChildren(prouzek, ...(mapa.jeWebGL ? [vrstvy.sloupek] : []), list.el);
  } else {
    detail.className = 'ap-panel ap-vyjizdi-vpravo de-detail'; Object.entries(POHLEDY).forEach(([p, o]) => { pohledy[p].className = o.tridy; });
    zapas.className = 'ap-panel ap-vyjizdi-dole ok-karta';
    vlevoNahore.replaceChildren(horni.znacka, hledaniEl); vpravoNahore.replaceChildren(horni.rezimy, horni.rozdil);
    lista.replaceChildren(cas.rada, cas.volby);
    vrstvyObal.replaceChildren(vrstvy.panel, vrstvy.tlacitko); vlevoDole.replaceChildren(vrstvyObal, cas.ted);
    pata.replaceChildren(vrstvy.legenda, odkazyPata, vrstvy.zdroj); vpravoDole.replaceChildren(...(mapa.jeWebGL ? [vrstvy.sloupek] : []), pata);
    rozhrani.replaceChildren(vlevoNahore, horni.pohledy, predvolby, prouzek, vpravoNahore, zapas, ...Object.values(pohledy), detail, vlevoDole, vpravoDole, lista);
  }
  hledaniEl.firstChild.classList.toggle('ap-plovouci', !telefon);       /* v listu je pole na skle listu, ne na mapě */
  vrstvy.otevri(false);
  okno();
}

/* ---------- panely podle stavu ---------- */
function okno(z) {
  if (telefon === null) return;
  const jeDetail = !!vyber(), jeKarta = jeZapas && stav.den === 'zapas';
  koren.classList.toggle('ma-s-detailem', jeDetail);
  koren.dataset.pohled = stav.pohled; koren.dataset.rezim = stav.rezim; koren.dataset.den = stav.den;
  if (telefon) {
    /* v listu je vidět vždy jedno: detail vybrané ulice, otevřený pohled, nebo úvodní obsah */
    detail.hidden = !jeDetail; domov.hidden = jeDetail || stav.pohled !== 'mapa'; zapas.hidden = !jeKarta;
    Object.entries(pohledy).forEach(([p, k]) => { k.hidden = jeDetail || stav.pohled !== p; });
    if (z && (z.has('ulice') || z.has('usek') || z.has('pohled'))) list.nastav(jeDetail ? 'stredni' : stav.pohled !== 'mapa' ? 'velka' : 'mala');
  } else {
    detail.classList.toggle('je-otevreny', jeDetail); zapas.classList.toggle('je-otevreny', jeKarta);
    Object.entries(pohledy).forEach(([p, k]) => k.classList.toggle('je-otevreny', stav.pohled === p));
  }
  odkazyPata.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', odkazem[i] && odkazem[i][0] === stav.pohled ? 'true' : 'false'));
  /* zaměření: po výběru ulice na nadpis detailu, po zavření zpátky na mapu (jen když zaměření zůstalo v zavřeném panelu) */
  if (z && (z.has('ulice') || z.has('usek'))) {
    const nadpis = jeDetail && detail.querySelector('.ap-nadpis');
    if (nadpis && !detail.contains(document.activeElement)) { if (!nadpis.hasAttribute('tabindex')) nadpis.setAttribute('tabindex', '-1'); nadpis.focus({ preventScroll: true }); }
    else if (!jeDetail && (detail.contains(document.activeElement) || document.activeElement === document.body)) { const platno = mapaEl.querySelector('canvas'); if (platno) platno.focus({ preventScroll: true }); }
  }
  okraje();
}
/* okraje mapy: střed pohledu leží uprostřed volné plochy mezi panely (na telefonu nad listem) */
function okraje() {
  if (telefon === null) return;
  const W = koren.clientWidth, sirka = e => e.getBoundingClientRect().width;
  if (telefon) {
    const nahore = Math.max(vpravoNahore.getBoundingClientRect().bottom, 0) + 8;
    if (nalezato) mapa.vlozky({ vlevo: sirka(list.el), vpravo: 0, nahore, dole: 0 });
    else mapa.vlozky({ vlevo: 0, vpravo: 0, nahore, dole: Math.min(list.vyska(list.zarazka()), list.vyska('stredni')) });
    return;
  }
  const m = sirka(rozhrani) / (rozhrani.offsetWidth || 1) || 1;                 /* zvětšení vrstvy rozhraní na velké obrazovce */
  const jeDetail = detail.classList.contains('je-otevreny');
  const vlevo = stav.pohled !== 'mapa' && pohledy[stav.pohled] ? sirka(pohledy[stav.pohled]) + 32 * m : 0, vpravo = jeDetail ? sirka(detail) + 32 * m : 0;
  const dole = koren.clientHeight - lista.getBoundingClientRect().top + 12 * m;                 /* lišta času i s mezerou nad ní */
  mapa.vlozky({ vlevo: Math.min(vlevo, Math.max(0, W - vpravo - 240)), vpravo, nahore: 72 * m, dole });
}
pri((s, z) => { if (z.has('ulice') || z.has('usek') || z.has('pohled') || z.has('rezim') || z.has('den')) okno(z); });
mqTelefon.addEventListener('change', rozmisti); mqNalezato.addEventListener('change', rozmisti);
new ResizeObserver(okraje).observe(koren);
rozmisti();
/* hledání na telefonu: list vyjede celý, ať jsou výsledky vidět nad klávesnicí */
hledani.pole.addEventListener('focus', () => { if (telefon) list.nastav('velka'); });
/* „Najděte si svou ulici“ z detailu: list vyjede celý (pole je nahoře, nad klávesnicí) a pole se zaměří hned v klepnutí */
akce.hledej = () => { if (telefon) { list.nastav('velka'); koren.classList.add('ma-hleda'); } hledani.zamer(); };
hledani.pole.addEventListener('blur', () => setTimeout(() => koren.classList.remove('ma-hleda'), 150));
pri((s, z) => { if (z.has('ulice') || z.has('usek')) koren.classList.remove('ma-hleda'); });
hledani.pole.addEventListener('blur', () => { if (telefon && !vyber() && stav.pohled === 'mapa') list.nastav('mala'); });
/* neznámá ulice v adresě (při startu i později): hledání se otevře s jejím textem, na telefonu list vyjede celý */
function hledejNeznamou(text) { hledani.predvypln(text, !telefon); if (telefon) list.nastav('velka'); }
if (neznama) hledejNeznamou(neznama);
pri((s, z) => { if (z.has('ulice') && s.ulice && !model.najdiUlici(s.ulice)) { const text = s.ulice; nastav({ ulice: null }); hledejNeznamou(text); } });
/* výběr z adresy (odkaz, QR kód): kamera stojí u vybraného místa hned, bez přeletu, a list je na střední zarážce */
if (telefon && (vyber() || stav.pohled !== 'mapa')) {
  /* bez vyjetí: list stojí na místě hned od prvního snímku, obsah po načtení neposkočí */
  list.el.style.transition = 'none'; list.nastav(vyber() ? 'stredni' : 'velka');
  requestAnimationFrame(() => requestAnimationFrame(() => { list.el.style.transition = ''; }));
}
mapa.kVyberu(true);

/* ---------- klávesnice, tlačítko Zpět ---------- */
const jeText = e => e instanceof HTMLElement && (e.isContentEditable || e.tagName === 'TEXTAREA' || e.tagName === 'SELECT' || (e.tagName === 'INPUT' && !/^(checkbox|radio|range|button)$/.test(e.type)));
const jeOvladani = e => e instanceof HTMLElement && !!e.closest('button, a[href], input, summary, [role="button"], [role="option"]');
/* Esc a Zpět zavřou vždy to nejvyšší: bublinu senzoru, detail, pohled, vytažený list */
function zavriNejvyssi() {
  if (stav.senzor) nastav({ senzor: null });
  else if (vyber()) nastav({ ulice: null, usek: -1 });
  else if (stav.pohled !== 'mapa') nastav({ pohled: 'mapa' });
  else if (telefon && list.zarazka() !== 'mala') list.nastav('mala');
  else return false;
  return true;
}
function neco() { return !!(stav.senzor || vyber() || stav.pohled !== 'mapa' || (telefon && list.zarazka() !== 'mala')); }
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const cil = e.target;
  if (e.key === 'Escape') { if (zavriNejvyssi()) e.preventDefault(); return; }
  if (jeText(cil)) return;
  if (e.key === ' ') {
    if (jeOvladani(cil) && cil.matches(':focus-visible')) return;       /* zaměřené tlačítko si mezerník vezme samo */
    e.preventDefault(); cas.prepni();
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault(); cas.posun((e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 1 : 0.25));
  } else if (/^[1-4]$/.test(e.key)) nastav({ rezim: REZIMY[+e.key - 1] });
  else if (e.key === '/') { e.preventDefault(); hledani.zamer(); }
  else if (e.key === '+' || e.key === '-') mapa.priblizit(e.key === '-' ? 1 / 0.7 : 0.7);
});
/* tlačítko Zpět (hlavně Android): zavře otevřenou kartu a z aplikace neodejde. Dokud je něco otevřené, drží se v historii
   jeden záznam navíc nad označeným základem; krok zpět na základ zavře to nejvyšší. (Změna adresy rukou sem nepatří:
   ta přijde se stavem null a vyřídí ji stav.js.) */
function hlidejZpet() {
  if (!neco() || zaznam) return;
  try { history.replaceState({ ma: 'zaklad' }, ''); history.pushState({ ma: 'karta' }, ''); zaznam = true; } catch (e) { /* nevadí */ }
}
addEventListener('popstate', e => {
  if (!zaznam || !(e.state && e.state.ma === 'zaklad')) return;
  zaznam = false; zavriNejvyssi();
  /* adresa starého záznamu nese starý stav: hned ji srovnat s tím, co je opravdu na obrazovce */
  try { history.replaceState(null, '', adresa() || location.pathname + location.search); } catch (err) { /* nevadí */ }
  hlidejZpet();
});
pri(hlidejZpet); hlidejZpet();

/* ---------- první dojem a „uživatel sáhl“ ----------
   Otevřeno bez stavu v adrese: město se rozsvítí, kamera klesne z výšky a noc se jednou pomalu rozběhne.
   Jakýkoli zásah uživatele (klik, dotyk, kolečko, klávesa) ukončí každou skriptovanou animaci: úvod se zastaví,
   rozběhnutý přelet rychle doletí (sáhnutí přímo do mapy ho zastaví na místě). Nic se nehýbe proti uživateli. */
if (bezStavu && mapa.jeWebGL) { mapa.uvod(); cas.uvod(); }
const sahl = e => {
  if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
  const cil = e.target instanceof Element ? e.target : null;
  cas.ukonciUvod((e.type === 'keydown' && e.key === ' ') || (e.type !== 'keydown' && !!cil && !!cil.closest('.ca-hraj')));
  if (!(cil && cil.closest('.ma-platno'))) mapa.sahl();
};
['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(t => addEventListener(t, sahl, { capture: true, passive: true }));

document.documentElement.dataset.pripraveno = '1';
window.__appka = { app, mapa, cas, list };            /* pro zkoušení z konzole */
