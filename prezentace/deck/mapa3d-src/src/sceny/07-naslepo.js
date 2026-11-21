/* Scéna snímku 07 (s-naslepo): zkouška naslepo. Zatím zárodek: přelet na celé město, noc podle provozu.
   Rozhraní scén a ctx popisuje hlavička src/mapa.js. Sekce 07 zatím nemá data-mesto; zkouška: ?mesto=s-naslepo */
export default {
  sekce: 's-naslepo',
  vstup(ctx, { hned }) {
    ctx.letDo('celek', hned ? 0 : 3.6);
    ctx.rezim('provoz');
  },
};
