/* Stažení rozpisu: CSV (středník, UTF-8 s BOM, CRLF, ať ho český Excel otevře správně) a JSON se stejným obsahem
   pro všechny ulice a oba druhy dne, CSV jedné ulice. Řádky (jeden na ulici a druh dne) skládá model, tady se z nich
   dělá text souboru; model.csv(), model.json() a model.csvUlice() volají tyhle funkce. Sloupce popisuje API.md. */

export const TYP_CSV = 'text/csv;charset=utf-8';
export const TYP_JSON = 'application/json;charset=utf-8';

/* sloupce podle zadání 5.4; navíc `den` (bez něj by se dva řádky ulice nedaly rozlišit) a pásmo odhadu */
export const SLOUPCE = ['ulice', 'den', 'druh', 'pruhy', 'aut_za_den', 'aut_pasmo_od', 'aut_pasmo_do', 'zdroj', 'intenzita', 'jistota'];
export const HODINY = Array.from({ length: 24 }, (_, h) => 'h' + String(h).padStart(2, '0'));
export const POPIS_SLOUPCU = {
  ulice: 'jméno ulice', den: 'pracovní / víkend (víkend a svátek)', druh: 'místní / sběrná / hlavní',
  pruhy: 'pruhy nejrušnějšího úseku (v mapě neuvedeno = počítáme 2)', aut_za_den: 'aut za pracovní den na nejrušnějším úseku, zaokrouhleno',
  aut_pasmo_od: 'u odhadu: dolní okraj pásma 25–75 %', aut_pasmo_do: 'u odhadu: horní okraj pásma 25–75 %',
  zdroj: 'odkud je počet aut', intenzita: 'třída ulice podle špičky pracovního dne', jistota: 'u odhadu: rozpis stejný v celém pásmu odhadu / závisí na přesném čísle',
  vykon: 'výkon lamp v % po hodinách 0–23 (h00 = 0:00–1:00)',
};

const bunka = v => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/* radky = [{ ulice, den, druh, pruhy, aut_za_den, aut_pasmo_od, aut_pasmo_do, zdroj, intenzita, jistota, vykon[24] }] */
export function csvZRadku(radky) {
  const hlava = SLOUPCE.concat(HODINY).join(';');
  return '﻿' + [hlava].concat(radky.map(r => SLOUPCE.map(k => bunka(r[k])).concat(r.vykon).join(';'))).join('\r\n') + '\r\n';
}

export function jsonZRadku(radky, pravidlo) {
  return JSON.stringify({
    popis: 'Světlo na míru, Hackathon Olomouckého kraje 2026. Rozpis výkonu lamp podle provozu pro každou ulici Olomouce, pracovní den a víkend. '
      + 'Je to návrh pro město, ne řízení lamp. Ulice = všechny úseky stejného jména, rozpis podle nejrušnějšího úseku.',
    pravidlo,
    vytvoreno: new Date().toISOString().slice(0, 10),
    sloupce: POPIS_SLOUPCU,
    radky,
  });
}

/* nabídne soubor ke stažení (v prohlížeči; v node nic nedělá). Hodí se jako app.akce.stahni(jmeno, obsah, typ). */
export function stahni(jmeno, obsah, typ = TYP_CSV) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const url = URL.createObjectURL(new Blob([obsah], { type: typ }));
  const a = document.createElement('a');
  a.href = url; a.download = jmeno; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
