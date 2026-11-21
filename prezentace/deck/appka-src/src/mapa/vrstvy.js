/* Vrstvy mapy (senzory, plánované senzory, jistota, budovy, místa), legenda a tlačítka mapy (přiblížit, oddálit, celé město).
   Legenda říká, co znamená světlo v právě zvoleném režimu: tři stupně výkonu, ostrá a měkká čára, v režimu Rozdíl teplá a studená,
   ve vrstvě jistoty zdroj čísla. pripojVrstvy(app, mapa, { MAPA }) vrací prvky { tlacitko, panel, legenda, sloupek, zdroj }. */
import { VRSTVY } from '../stav.js';
import * as F from '../format.js';
import { el, IKONY } from './ikony.js';

export function pripojVrstvy(app, mapa, { MAPA }) {
  const { model, stav, nastav, pri } = app;
  const NAZVY = {
    senzory: ['Senzory', F.cislo(MAPA.senzory.length)], planovane: ['Plánované senzory', F.cislo(MAPA.planovane.length)],
    jistota: ['Odkud číslo je', ''], budovy: ['Budovy', ''], mista: ['Místa', ''],
  };

  /* panel se zaškrtávátky; na počítači ho otevírá tlačítko vlevo dole, na telefonu je v listu */
  const panel = el('div', { class: 'ap-panel ma-vrstvy-panel', id: 'ma-vrstvy-panel', hidden: true, role: 'group', 'aria-label': 'Vrstvy mapy' });
  const pole = {};
  VRSTVY.forEach(k => {
    pole[k] = el('input', { type: 'checkbox', 'data-vrstva': k });
    panel.append(el('label', { class: 'ap-zaskrtni' }, pole[k], el('span', { text: NAZVY[k][0] }), NAZVY[k][1] ? el('small', { text: NAZVY[k][1] }) : null));
  });
  panel.addEventListener('change', e => { const k = e.target.dataset.vrstva; if (k) nastav({ vrstvy: { [k]: e.target.checked } }); });
  const tlacitko = el('button', { class: 'ap-tlacitko ap-plovouci ma-vrstvy-tlacitko', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'ma-vrstvy-panel', html: IKONY.vrstvy });
  tlacitko.append(el('span', { text: 'Vrstvy' }));
  function otevri(ano) { panel.hidden = !ano; tlacitko.setAttribute('aria-expanded', ano ? 'true' : 'false'); }
  tlacitko.addEventListener('click', () => otevri(panel.hidden));
  /* panel je jen na chvíli: klik nebo dotyk mimo něj ho zavře, Esc také */
  addEventListener('pointerdown', e => { if (!panel.hidden && e.target instanceof Element && !panel.contains(e.target) && !e.target.closest('[aria-controls="ma-vrstvy-panel"]')) otevri(false); }, true);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); otevri(false); tlacitko.focus(); } });

  /* tlačítka mapy */
  const tl = (popis, ikona, akce) => el('button', { class: 'ap-ikona', type: 'button', 'aria-label': popis, title: popis, html: ikona, onclick: akce });
  const sloupek = el('div', { class: 'ap-sloupek ma-sloupek', role: 'group', 'aria-label': 'Ovládání mapy' },
    tl('Přiblížit', IKONY.plus, () => mapa.priblizit(0.6)), tl('Oddálit', IKONY.minus, () => mapa.priblizit(1 / 0.6)), tl('Celé město', IKONY.mesto, () => mapa.celeMesto()),
    tl('Vrstvy', IKONY.vrstvy, () => otevri(panel.hidden)));
  sloupek.lastChild.classList.add('ma-jen-telefon'); sloupek.lastChild.setAttribute('aria-controls', 'ma-vrstvy-panel');

  /* legenda */
  const legenda = el('p', { class: 'ma-legenda', 'aria-label': 'Legenda mapy' });
  const cara = (trida, text) => el('span', { class: 'ma-leg' }, el('i', { class: 'ma-leg-cara ' + trida }), text);
  let klic = '';
  function kresliLegendu() {
    const jistota = stav.vrstvy.jistota, r = stav.rezim;
    const k = jistota ? 'jistota' : r === 'rozdil' ? 'rozdil' : r === 'plan' ? 'plan' : 'teple';
    if (k === klic) return;
    klic = k; legenda.textContent = '';
    if (jistota) legenda.append(cara('ma-t100', 'měřeno senzorem'), cara('ma-s100', 'sčítání ŘSD'), cara('ma-t50', 'měření a odhad'), cara('ma-s50 ma-mekka', 'odhad modelu'));
    else if (r === 'rozdil') {
      legenda.append(cara('ma-t75', 'ubíráme víc než plán'), cara('ma-s75', 'svítíme víc než plán'));          /* kilometry jsou v řádku u přepínače režimu */
    } else {
      const s = r === 'plan' ? 's' : 't';
      legenda.append(el('span', { class: 'ma-leg ma-leg-nadpis', text: 'výkon lamp' }), cara(`ma-${s}100`, F.procenta(100)), cara(`ma-${s}75`, F.procenta(75)), cara(`ma-${s}50`, F.procenta(50)),
        el('span', { class: 'ma-leg-mezera' }), cara(`ma-${s}75`, 'měřeno'), cara(`ma-${s}75 ma-mekka`, 'odhad'));
    }
  }
  const zdroj = el('p', { class: 'ma-zdroj' }, 'mapa © přispěvatelé OpenStreetMap', el('span', { class: 'ma-zdroj-lampy', text: ' · polohy lamp jsou ilustrační' }));

  function kresli() { VRSTVY.forEach(v => { pole[v].checked = !!stav.vrstvy[v]; }); kresliLegendu(); }
  pri(kresli);
  kresli();

  return { tlacitko, panel, legenda, sloupek, zdroj, otevri, obnov: () => { klic = ''; kresliLegendu(); } };
}
