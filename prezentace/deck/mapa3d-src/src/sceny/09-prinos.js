/* Scéna snímku 08c (s-prinos): přínos. Zatím zárodek: přelet na celé město, noc podle provozu.
   Rozhraní scén a ctx popisuje hlavička src/mapa.js. Sekce 08c zatím nemá data-mesto; zkouška: ?mesto=s-prinos */
export default {
  sekce: 's-prinos',
  vstup(ctx, { hned }) {
    ctx.letDo('celek', hned ? 0 : 3.6);
    ctx.rezim('provoz');
  },
};
