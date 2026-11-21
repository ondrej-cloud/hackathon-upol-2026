/* Zkušební stránka části predvolby: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojPredvolby } from '../src/predvolby.js';

const { app, kontejner } = zkusebniOkno('predvolby');
pripojPredvolby(kontejner, app);
