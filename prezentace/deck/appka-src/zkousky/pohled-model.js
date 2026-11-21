/* Zkušební stránka části pohled-model: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojPohledModel } from '../src/pohled-model.js';

const { app, kontejner } = zkusebniOkno('model');
pripojPohledModel(kontejner, app);
