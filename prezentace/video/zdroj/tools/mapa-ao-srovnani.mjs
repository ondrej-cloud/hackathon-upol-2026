import sharp from 'sharp';
import fs from 'node:fs';
const T='out/test/mapa/ao/';
const js=fs.readFileSync(T+'ao-4096-n256.js','utf8'); const b64=js.match(/base64,([^']+)/)[1];
const R=4096,S=12000,mx=876,my=-257, cx=Math.round((mx+S/2)/S*R), cy=Math.round((S/2-my)/S*R), w=256;
const ex={left:cx-w/2,top:cy-w/2,width:w,height:w};
const a=await sharp(T+'ao-4096-n256.png').extract(ex).resize(768,768,{kernel:'nearest'}).toBuffer();
const b=await sharp(Buffer.from(b64,'base64')).extractChannel(0).extract(ex).resize(768,768,{kernel:'nearest'}).toBuffer();
await sharp({create:{width:1544,height:768,channels:3,background:'#f00'}}).composite([{input:a,left:0,top:0},{input:b,left:776,top:0}]).png().toFile(T+'ao-srovnani-raw-vs-webp.png');
