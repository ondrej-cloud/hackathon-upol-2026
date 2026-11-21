/* Vstup aplikace. Zatím jen kostra: načte stav z adresy a ohlásí se. Skutečný obsah doplní část „mapa“ (viz KONTRAKT.md). */
import { stav, nactiZAdresy } from './stav.js';

nactiZAdresy();
document.documentElement.dataset.pripraveno = '1';
console.info('Světlo na míru · aplikace · kostra', stav.pohled);
