/* Horní lišta: název aplikace, přepínač režimu mapy (klávesy 1–4 hlídá main.js), v režimu Rozdíl jeden spočítaný řádek,
   na kolika km se rozpis teď liší od plánu a kterým směrem (dává model.rozdil) a přepínač pohledů Mapa · Rozpis · Model · Město.
   pripojHorni(app) vrací prvky { znacka, rezimy, rozdil, pohledy }, které si okno rozmístí samo. */
import { zapasZeStavu } from './mapa/zdroj.js';
import { el, IKONY } from './mapa/ikony.js';

const REZIMY = [
  ['naplno', 'Naplno', 'Naplno', null, 'Všechno na 100 %: tak se svítí bez regulace'],
  ['plan', 'Plán města', 'Plán', 'studene', 'Plán města: tlumí podle hodin (Plán rozvoje veřejného osvětlení města Olomouce, 11/2021)'],
  ['provoz', 'Podle provozu', 'Provoz', 'teple', 'Podle provozu: tlumí, kdy to letošní provoz na ulici dovolí'],
  ['rozdil', 'Rozdíl', 'Rozdíl', null, 'Rozdíl: jen ulice, kde se rozpis podle provozu v nastavenou hodinu liší od plánu města'],
];
const POHLEDY = [['mapa', 'Mapa', IKONY.mapa], ['rozpis', 'Rozpis', IKONY.rozpis], ['model', 'Model', IKONY.model], ['mesto', 'Město', IKONY.mestoPohled]];

export function pripojHorni(app) {
  const { model, stav, nastav, pri } = app;

  const znacka = el('h1', { class: 'ma-znacka', text: 'Světlo na míru' });

  const rezimy = el('div', { class: 'ap-prepinac ap-plovouci ma-rezimy', role: 'group', 'aria-label': 'Režim mapy' });
  REZIMY.forEach(([r, dlouhy, kratky, svetlo, popis], i) => rezimy.append(el('button', {
    type: 'button', 'aria-pressed': 'false', 'data-rezim': r, 'data-svetlo': svetlo, 'aria-label': dlouhy, title: `${popis} (klávesa ${i + 1})`,
  }, el('span', { class: 'ma-dlouhy', text: dlouhy }), el('span', { class: 'ma-kratky', text: kratky }))));
  rezimy.addEventListener('click', e => { const b = e.target.closest('button'); if (b) nastav({ rezim: b.dataset.rezim }); });

  const rozdil = el('p', { class: 'ap-popisek ma-rozdil', 'aria-live': 'polite', hidden: true });

  const pohledy = el('nav', { class: 'ap-prepinac ap-plovouci ma-pohledy', 'aria-label': 'Pohledy' });
  POHLEDY.forEach(([p, nazev, ikona]) => { const b = el('button', { type: 'button', 'aria-pressed': 'false', 'data-pohled': p, html: ikona }); b.append(el('span', { text: nazev })); pohledy.append(b); });
  pohledy.addEventListener('click', e => { const b = e.target.closest('button'); if (b) nastav({ pohled: b.dataset.pohled }); });

  let klicRozdilu = '';
  function kresli(z) {
    if (!z || z.has('rezim')) [...rezimy.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.rezim === stav.rezim ? 'true' : 'false'));
    if (!z || z.has('pohled')) [...pohledy.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.pohled === stav.pohled ? 'true' : 'false'));
    /* číslo rozdílu se mění jen s hodinou, dnem, zápasem a pravidlem */
    const je = stav.rezim === 'rozdil';
    rozdil.hidden = !je;
    if (!je) { klicRozdilu = ''; return; }
    const klic = [stav.cas, stav.den, stav.sport, stav.zacatek, model.verze].join('|');
    if (klic === klicRozdilu) return;
    klicRozdilu = klic;
    const d = model.rozdil(stav.cas, stav.den, zapasZeStavu(stav));
    rozdil.textContent = d.textObe || d.text;                          /* oběma směry: kde data dovolí ubrat víc a kde je potřeba svítit víc */
  }
  pri((s, z) => kresli(z));
  kresli();

  return { znacka, rezimy, rozdil, pohledy, obnov: () => { klicRozdilu = ''; kresli(); } };
}
