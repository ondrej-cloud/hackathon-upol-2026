/* Zkušební stránka části pohled-mesto: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojPohledMesto } from '../src/pohled-mesto.js';

const { app, kontejner } = zkusebniOkno('mesto');
pripojPohledMesto(kontejner, app);
