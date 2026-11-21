/* Zkušební stránka části pravidlo: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojPravidlo, pripojProuzek } from '../src/pravidlo.js';

const { app, kontejner, prouzek } = zkusebniOkno('pravidlo');
pripojPravidlo(kontejner, app);
pripojProuzek(prouzek, app);
