/* Hledání ulice: pole nahoře (na telefonu v listu), při psaní seznam ulic a míst bez ohledu na diakritiku a velikost písmen
   (hledá model.hledejVse; rozumí i „tr“, „tř.“, „nám.“). Šipky procházejí seznam, Enter nebo klik ulici vybere
   (nastav({ ulice })), mapa k ní přeletí a otevře se detail; u místa (stadion, fakulta) mapa jen přeletí a ukáže jeho popisek.
   Klávesa „/“ pole zaměří (hlídá main.js); první Esc zavře seznam, druhé vymaže pole, třetí pole opustí. */
import * as F from './format.js';
import { el, IKONY } from './mapa/ikony.js';

/* rozdělí jméno na část před shodou, shodu a zbytek; shoda se hledá v klíči (bez diakritiky), vrací se původní písmena */
function rozdel(jmeno, q) {
  const znaky = [...jmeno], kde = []; let klic = '';
  znaky.forEach((z, i) => { for (const c of F.klic(z)) { klic += c; kde.push(i); } });
  const p = q ? klic.indexOf(q) : -1;
  if (p < 0) return [jmeno, '', ''];
  const a = kde[p], b = kde[p + q.length - 1] + 1;
  return [znaky.slice(0, a).join(''), znaky.slice(a, b).join(''), znaky.slice(b).join('')];
}

export function pripojHledani(kontejner, app) {
  const { model, nastav, akce } = app;
  const pole = el('input', {
    class: 'ap-pole', type: 'search', placeholder: 'Najděte si svou ulici', 'aria-label': 'Hledat ulici', autocomplete: 'off', autocapitalize: 'off',
    spellcheck: 'false', enterkeyhint: 'search', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'ma-vysledky', 'aria-autocomplete': 'list',
  });
  const smazat = el('button', { class: 'ap-ikona ma-hledani-smazat', type: 'button', 'aria-label': 'Vymazat hledání', html: IKONY.krizek, hidden: true });
  const obal = el('div', { class: 'ap-hledani ap-plovouci' });
  obal.insertAdjacentHTML('afterbegin', IKONY.lupa);
  obal.append(pole, el('kbd', { class: 'ap-klavesa', text: '/', 'aria-hidden': 'true' }), smazat);
  const seznam = el('ul', { class: 'ap-seznam', role: 'listbox', id: 'ma-vysledky', 'aria-label': 'Nalezené ulice' });
  const vysledky = el('div', { class: 'ap-panel ma-vysledky', hidden: true }, seznam);
  kontejner.append(obal, vysledky);

  let nalezene = [], vybrana = -1;
  function otevri(ano) { vysledky.hidden = !ano; pole.setAttribute('aria-expanded', ano ? 'true' : 'false'); if (!ano) pole.removeAttribute('aria-activedescendant'); }
  function oznac(i) {
    vybrana = i;
    [...seznam.children].forEach((li, n) => { if (li.getAttribute('role') === 'option') li.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
    const li = seznam.children[i];
    if (li && i >= 0) { pole.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } else pole.removeAttribute('aria-activedescendant');
  }
  function hledej() {
    const text = pole.value.trim(), q = F.klic(text);
    smazat.hidden = !pole.value; obal.classList.toggle('ma-ma-text', !!pole.value);
    seznam.textContent = '';
    if (!q) { nalezene = []; otevri(false); return; }
    nalezene = model.hledejVse ? model.hledejVse(text, 8) : model.hledej(text, 8).map(u => ({ typ: 'ulice', jmeno: u.jmeno, ulice: u, vedlejsi: u.nazevDruhu }));
    nalezene.forEach((v, i) => {
      const [pred, shoda, za] = rozdel(v.jmeno, q), jm = el('span', {});
      jm.append(pred); if (shoda) jm.append(el('mark', { text: shoda })); jm.append(za);
      seznam.append(el('li', { role: 'option', id: 'ma-vysledek-' + i, 'aria-selected': 'false', 'data-i': i }, jm,
        el('span', { class: 'ap-seznam-vedlejsi', text: String(v.vedlejsi || '').split(' · ')[0] })));      /* vpravo jen druh ulice */
    });
    if (!nalezene.length) {                                           /* prázdný výsledek: věta a rada, co zkusit; dlouhý dotaz se zkrátí */
      const dotaz = [...text].length > 28 ? [...text].slice(0, 27).join('') + '…' : text;
      seznam.append(el('li', { class: 'ap-seznam-prazdny' },
        el('b', { text: `Žádná ulice se nejmenuje „${dotaz}“` }), el('span', { text: 'Stačí část jména, i bez háčků a čárek' })));
    }
    otevri(true); oznac(nalezene.length ? 0 : -1);
  }
  function vyber(v) {
    if (!v) return;
    pole.value = ''; hledej(); pole.blur();
    if (!v.ulice) { nastav({ vrstvy: { mista: true } }); akce.prelet({ x: v.x, y: v.y }, { vzd: 1600 }); return; }   /* místo: přelet a popisek */
    const zmena = nastav({ ulice: v.ulice.klic, usek: -1, senzor: null });
    if (!zmena.has('ulice')) akce.prelet(v.ulice);                   /* už byla vybraná: aspoň k ní přeletět */
  }

  pole.addEventListener('input', hledej);
  pole.addEventListener('focus', () => { if (pole.value.trim()) hledej(); });
  pole.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!nalezene.length) return;
      e.preventDefault();
      oznac((vybrana + (e.key === 'ArrowDown' ? 1 : nalezene.length - 1)) % nalezene.length);
    } else if (e.key === 'Enter') { e.preventDefault(); vyber(nalezene[Math.max(0, vybrana)]); }
    else if (e.key === 'Escape') {                                    /* první Esc zavře seznam, druhé vymaže pole, třetí pole opustí */
      e.stopPropagation();
      if (!vysledky.hidden) otevri(false); else if (pole.value) { pole.value = ''; hledej(); } else pole.blur();
    }
  });
  /* klik do seznamu nesmí pole nejdřív opustit (jinak by se seznam zavřel dřív, než klik dopadne) */
  seznam.addEventListener('pointerdown', e => e.preventDefault());
  seznam.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) vyber(nalezene[+li.dataset.i]); });
  seznam.addEventListener('pointermove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== vybrana) oznac(+li.dataset.i); });
  smazat.addEventListener('click', () => { pole.value = ''; hledej(); pole.focus(); });
  pole.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== pole) otevri(false); }, 120));
  /* seznam otevřený bez zaměření pole (předvyplněné hledání) zavře klik mimo */
  addEventListener('pointerdown', e => { if (!vysledky.hidden && document.activeElement !== pole && e.target instanceof Element && !kontejner.contains(e.target)) otevri(false); }, true);

  /* otevře hledání s daným textem (neznámá ulice z adresy): seznam se ukáže, pole se zaměří jen na přání */
  function predvypln(textDotazu, zamerit) { pole.value = textDotazu; hledej(); if (zamerit) pole.focus(); }

  return { zamer: () => { pole.focus(); pole.select(); }, predvypln, pole };
}
