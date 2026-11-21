/* Zkušební stránka části „model“: sestaví model v prohlížeči, změří start a přepočet po změně pravidla
   a vypíše pár čísel (17. listopadu, město). Výsledek dá do window.ZKOUSKA_MODEL a do stránky jako text. */
import { vytvorModel, zapasZeStavu } from '../src/model.js';
import * as F from '../src/format.js';

const vypis = [];
const t0 = performance.now();
const model = vytvorModel(window.MAPA, window.DATA);
const start = performance.now() - t0;
const casy = [];
for (const n of [{ kapacita: 1200 }, { rezerva: 0 }, { norma: true }, { kapacita: 600, rezerva: 40 }, { kapacita: 900, rezerva: 20, norma: false }]) {
  const a = performance.now();
  model.nastav(n);
  model.textura('pracovni'); model.radkyTabulky('pracovni'); model.mesto('pracovni'); model.rozdil(22, 'pracovni'); model.kdePomuzeSenzor();
  casy.push(Math.round(performance.now() - a));
}
const u = model.ulicePodleKlice.get('17listopadu');
const u550 = model.uliceZUseku(3292);
vypis.push('start ' + Math.round(start) + ' ms, přepočet ' + casy.join(', ') + ' ms');
vypis.push(u.jmeno + ': ' + u.texty.aut + ' · ' + u.texty.zdroj + ' · ' + model.energieRoku(u).text);
vypis.push('úsek u senzoru: ' + u550.texty.aut + ' · ' + model.energieRoku(u550).textPresne + ' · ' + model.prepnutiText(model.rozpisUlice(u550, 'pracovni').provoz));
vypis.push(model.mesto('pracovni').energie.text + ' · ' + model.rozdil(21.5, 'pracovni').text + ' · Pravidla v okně: ' + !!window.Pravidla);
vypis.push('zápas: ' + JSON.stringify(zapasZeStavu({ den: 'zapas', sport: 'hokej', zacatek: 18 })) + ' · ' + F.cislo(13362));
window.ZKOUSKA_MODEL = { start, casy, vypis };
document.body.textContent = vypis.join('\n');
document.body.style.whiteSpace = 'pre';
