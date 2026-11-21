/* Zkušební stránka části detail: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojDetail } from '../src/detail.js';

const { app, kontejner } = zkusebniOkno('detail');
pripojDetail(kontejner, app);
