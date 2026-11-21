/* Scéna snímku 06 (s-vykyvy): hokej u stadionu. Zatím zárodek: přelet ke stadionům, noc podle provozu.
   Rozhraní scén a ctx popisuje hlavička src/mapa.js. Sekce 06 zatím nemá data-mesto; zkouška: ?mesto=s-vykyvy */
export default {
  sekce: 's-vykyvy',
  vstup(ctx, { hned }) {
    ctx.letDo('stadion', hned ? 0 : 3.6);
    ctx.rezim('provoz');
  },
};
