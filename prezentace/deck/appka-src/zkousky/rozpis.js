/* Zkušební stránka části rozpis: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojRozpis } from '../src/rozpis.js';

const { app, kontejner } = zkusebniOkno('rozpis');
pripojRozpis(kontejner, app);
