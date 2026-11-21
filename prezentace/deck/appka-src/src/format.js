/* Formátování čísel a textů česky: tisíce a jednotky s nezlomitelnou mezerou, desetinná čárka, minus „−“, časy 19:00,
   rozsahy pomlčkou, zaokrouhlování aut (stejné jako odecet.js), klíč ulice bez diakritiky (stejný jako data.js).
   Běží v prohlížeči i v node, bez závislostí kromě zaokrouhli z mapa3d-src. Popis v API.md. */
import { zaokrouhli } from '../../mapa3d-src/src/odecet.js';

export { zaokrouhli };
export const NBSP = ' ';
export const MINUS = '−';

export const DRUH = ['místní', 'sběrná', 'hlavní'];
export const INTENZITA = ['nízká', 'střední', 'vysoká'];
export const ZDROJ = ['odhad modelu', 'měřeno městským senzorem', 'měření a odhad', 'sčítání ŘSD 2025'];
export const ZDROJ_KRATCE = ['odhad', 'měřeno', 'směs', 'ŘSD'];
/* jistota rozpisu krátce (tabulka, CSV); slovo „spolehlivý“ se nepoužívá */
export const JISTOTA = { spolehlivy: 'stejný v celém pásmu', nejisty: 'závisí na přesném čísle' };

/* číslo s mezerou v tisících a desetinnou čárkou; záporné s „−“ */
export function cislo(x, desetin = 0) {
  if (x === null || x === undefined || !isFinite(x)) return '–';
  const s = Math.abs(x).toFixed(desetin);
  const zaporne = x < 0 && +s !== 0;
  const [cela, des] = s.split('.');
  return (zaporne ? MINUS : '') + cela.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) + (des ? ',' + des : '');
}

/* počet aut, jak se smí ukázat (zaokrouhlený) */
export const auta = n => cislo(zaokrouhli(n));
export const rozsah = (a, b) => auta(a) + '–' + auta(b);
export const procenta = (x, desetin = 0) => cislo(x, desetin) + NBSP + '%';
/* úspora jako změna proti svícení naplno: 39.4 → „−39 %“ */
export function uspora(x, desetin = 0) {
  const r = Number(Math.abs(x).toFixed(desetin));
  return (r === 0 ? '' : x > 0 ? MINUS : '+') + cislo(r, desetin) + NBSP + '%';
}

/* desetinná hodina → „19:00“ (cokoli modulo 24: 31 → „7:00“) */
export function cas(h) {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440;
  return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
}
/* „v 19:00“ / „ve 22:00“ (ve dvě, tři, čtyři, dvanáct, třináct, čtrnáct, dvacet…) / „o půlnoci“ */
export function vCas(h) {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440, hod = Math.floor(m / 60);
  if (m === 0) return 'o půlnoci';
  return ([2, 3, 4, 12, 13, 14, 20, 21, 22, 23].includes(hod) ? 've' : 'v') + NBSP + cas(h);
}
export const rozsahCasu = (a, b) => cas(a) + '–' + cas(b);

/* délka v metrech: „850 m“, „1,2 km“, „492 km“ */
export function delka(m) {
  if (m < 1000) return cislo(Math.max(10, Math.round(m / 10) * 10)) + NBSP + 'm';
  return km(m / 1000);
}
/* kilometry (vstup v km): pod 10 km na desetiny */
export const km = k => (Math.abs(k) < 10 ? cislo(k, 1) : cislo(k)) + NBSP + 'km';
export const hodin = h => cislo(Math.round(h)) + NBSP + 'h';

/* klíč ulice: bez diakritiky, malými, jen a–z a číslice (stejně jako klic v mapa3d-src/src/data.js) */
export const klic = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

/* české tvary podle počtu: 1 pruh, 2–4 pruhy, 5 pruhů */
export function mnozne(n, jeden, dva, pet) {
  const a = Math.abs(n);
  return a === 1 ? jeden : a >= 2 && a <= 4 ? dva : pet;
}

/* jméno měřeného místa bez technických přípon: „104 Polská x 17. listopadu (tržnice), Ol“ → „Polská × 17. listopadu (tržnice)“ */
export function nazevMista(n) {
  let s = String(n || '').split(',')[0].replace(/_/g, ' ').trim();
  s = s.replace(/^[CK]\d+\s+(ELTODO\s+)?/, '').replace(/^\d+\s+/, '').replace(/^\d+\./, '');
  s = s.replace(/\.(IN|OUT)$/, '').replace(/\s*\([^)]*$/, '');
  s = s.replace(/([^\s.]+)\.(?=\S)/g, (m, w) => ((/^\d+$/.test(w) || w.length <= 3) ? w + '. ' : w + ' '));
  s = s.replace(/(\p{L})\d+(?=\s|$)/gu, '$1').replace(/\s+x\s+/g, ' × ').replace(/\s+-\s+/g, ' – ');
  return s.replace(/\s+\)/g, ')').replace(/\s+/g, ' ').trim();
}

export const datum = d => d.getDate() + '.' + NBSP + (d.getMonth() + 1) + '.' + NBSP + d.getFullYear();
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
