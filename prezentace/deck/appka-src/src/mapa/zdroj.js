/* Úzké místo k výpočtům: jediný soubor, přes který si okno aplikace bere model (tvary viz API.md).
   Všechna čísla, rozpisy a texty dává část „model“ (src/model.js); mapa, čas ani hledání nic nepočítají samy. */
export { vytvorModel, zapasZeStavu } from '../model.js';

/* Co je vybrané (KONTRAKT.md, oddíl 12): celá ulice, nebo jeden úsek z odkazu #usek=…; null = nic.
   Bere se z model.vyber(stav); dokud ho model neměl, skládalo se tu totéž z najdiUlici a uliceZUseku. */
export function vyberZeStavu(model, stav) {
  if (typeof model.vyber === 'function') return model.vyber(stav);
  const ul = stav.ulice ? model.najdiUlici(stav.ulice) : null;
  if (ul) return { ulice: ul, jeUsek: false, celaUlice: ul, useky: ul.useky, nadpis: ul.jmeno, popis: ul.texty.popis, poznamka: null, dalnice: null };
  if (!(stav.usek >= 0) || !model.useky[stav.usek]) return null;
  const u = model.uliceZUseku(stav.usek);
  return { ulice: u, jeUsek: true, celaUlice: null, useky: [stav.usek], nadpis: u.jmeno, popis: u.texty.popis, poznamka: null, dalnice: null };
}
