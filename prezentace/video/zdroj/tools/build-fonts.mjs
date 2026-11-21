// Sestaví src/fonts.css. Rodina "Deck UI" = písmo prezentace: SF Pro, pokud je v počítači nebo v assets/fonts/, jinak Inter
// (stejné pořadí jako ve stylu prezentace týmu: "SF Pro Display", "SF Pro Text", "Inter").
//   node tools/build-fonts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INTER = path.join(ROOT, 'node_modules', '@fontsource', 'inter');
const SF = { 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold', 800: 'Heavy' };
let css = '/* Generováno tools/build-fonts.mjs – neupravovat ručně. */\n';
// původní rodiny (některé moduly je ještě používají)
for (const [fam, ws] of [['inter', [300, 400, 500, 600, 700, 800]], ['space-grotesk', [300, 400, 500, 600, 700]], ['jetbrains-mono', [300, 400, 500, 700]], ['sora', [300, 400, 600, 700, 800]]])
  for (const w of ws) for (const sub of ['latin', 'latin-ext']) { const f = `node_modules/@fontsource/${fam}/${sub}-${w}.css`; if (fs.existsSync(path.join(ROOT, f))) css += `@import url('/${f}');\n`; }
// "Deck UI": pro každou váhu a podmnožinu jedno pravidlo, SF Pro má přednost
const haveSF = (name) => fs.existsSync(path.join(ROOT, 'assets', 'fonts', name));
for (const w of [300, 400, 500, 600, 700, 800]) {
  for (const sub of ['latin', 'latin-ext']) {
    const src = path.join(INTER, `${sub}-${w}.css`); if (!fs.existsSync(src)) continue;
    const m = /unicode-range:\s*([^;]+);/.exec(fs.readFileSync(src, 'utf8')); const range = m ? m[1].trim() : 'U+0000-024F';
    const sfFile = `SF-Pro-Display-${SF[w]}.otf`;
    const parts = [`local("SF Pro Display ${SF[w]}")`, `local("SFProDisplay-${SF[w]}")`];
    if (haveSF(sfFile)) parts.push(`url("/assets/fonts/${sfFile}") format("opentype")`);
    parts.push(`url("/node_modules/@fontsource/inter/files/inter-${sub}-${w}-normal.woff2") format("woff2")`);
    css += `@font-face { font-family: "Deck UI"; font-style: normal; font-weight: ${w}; font-display: block; src: ${parts.join(', ')}; unicode-range: ${range}; }\n`;
  }
}
fs.writeFileSync(path.join(ROOT, 'src', 'fonts.css'), css);
const sfPresent = Object.values(SF).filter(n => haveSF(`SF-Pro-Display-${n}.otf`));
console.log('fonts.css hotovo;', sfPresent.length ? 'SF Pro soubory: ' + sfPresent.join(', ') : 'SF Pro soubory v assets/fonts nejsou → Inter (nebo SF Pro nainstalované v systému)');
