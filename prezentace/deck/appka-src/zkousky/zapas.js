/* Zkušební stránka části zapas: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojZapas } from '../src/zapas.js';

const { app, kontejner } = zkusebniOkno('zapas');
pripojZapas(kontejner, app);
