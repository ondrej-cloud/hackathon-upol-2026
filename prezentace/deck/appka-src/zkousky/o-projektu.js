/* Zkušební stránka části o-projektu: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojOProjektu } from '../src/o-projektu.js';

const { app, kontejner } = zkusebniOkno('oprojektu');
pripojOProjektu(kontejner, app);
