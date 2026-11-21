// Jednotná typografie: text → canvas → textura → mesh. Fonty: 'Space Grotesk' (titulky), 'Inter' (texty), 'JetBrains Mono' (data/HUD).
// Čeština (ěščřžýáíéúůňťď) je plně podporovaná. Fonty jsou načtené dřív, než se volá create() modulů.

// Písmo prezentace: rodina "Deck UI" (SF Pro, je-li k dispozici, jinak Inter – viz tools/build-fonts.mjs). Používej FONTS.ui pro VŠECHNY texty.
export const FONTS = { ui: 'Deck UI', title: 'Deck UI', text: 'Deck UI', mono: 'JetBrains Mono', wide: 'Deck UI' };

export async function loadFonts() {
  const probe = 'AaĚŠČŘŽÝÁÍÉÚŮŇŤĎěščřžýáíéúůňťď0123456789→·−%';
  const jobs = [];
  for (const [fam, weights] of [['Deck UI', [300, 400, 500, 600, 700, 800]], ['Space Grotesk', [300, 400, 500, 600, 700]], ['Inter', [300, 400, 500, 600, 700]], ['JetBrains Mono', [300, 400, 500, 700]], ['Sora', [300, 400, 600, 700, 800]]])
    for (const w of weights) jobs.push(document.fonts.load(`${w} 32px "${fam}"`, probe).catch(() => null));
  await Promise.all(jobs);
  await document.fonts.ready;
}

/**
 * Vykreslí text do canvasu. Rozměry w/h jsou v "design px" (HUD prostor 1920×1080), canvas je nadvzorkovaný (scale).
 * opts: { font='Inter', weight=500, size=32, color='#fff', letterSpacing=0 (em), align='left'|'center'|'right',
 *         lineHeight=1.25, padding=8, scale=2, uppercase=false, glow=0 (px rozmazaná záře), glowColor }
 */
export function textCanvas(text, opts = {}) {
  const o = { font: 'Deck UI', weight: 500, size: 32, color: '#ffffff', letterSpacing: 0, align: 'left', lineHeight: 1.25, padding: 8, scale: 2, uppercase: false, glow: 0, glowColor: null, ...opts };
  const lines = String(o.uppercase ? String(text).toUpperCase() : text).split('\n');
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const fontStr = `${o.weight} ${o.size * o.scale}px "${o.font}"`;
  g.font = fontStr;
  const ls = o.letterSpacing * o.size * o.scale;
  if ('letterSpacing' in g) g.letterSpacing = ls + 'px';
  let maxW = 0;
  for (const l of lines) maxW = Math.max(maxW, g.measureText(l).width);
  const pad = (o.padding + o.glow * 2) * o.scale;
  const lh = o.size * o.lineHeight * o.scale;
  c.width = Math.max(4, Math.ceil(maxW + pad * 2));
  c.height = Math.max(4, Math.ceil(lh * lines.length + pad * 2));
  g.font = fontStr;
  if ('letterSpacing' in g) g.letterSpacing = ls + 'px';
  g.textBaseline = 'middle';
  g.textAlign = o.align;
  const x = o.align === 'left' ? pad : o.align === 'right' ? c.width - pad : c.width / 2;
  const draw = () => lines.forEach((l, i) => g.fillText(l, x, pad + lh * (i + 0.5)));
  if (o.glow > 0) { g.shadowColor = o.glowColor || o.color; g.shadowBlur = o.glow * o.scale; g.fillStyle = o.color; draw(); g.shadowBlur = 0; }
  g.fillStyle = o.color;
  draw();
  return { canvas: c, w: c.width / o.scale, h: c.height / o.scale, pad: pad / o.scale };
}

/** → { texture, w, h } ; textura je sRGB CanvasTexture s mipmapami */
export function textTexture(THREE, text, opts = {}) {
  const r = textCanvas(text, opts);
  const tex = new THREE.CanvasTexture(r.canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return { texture: tex, w: r.w, h: r.h, pad: r.pad };
}

/**
 * Mesh s textem (PlaneGeometry w×h v design px, MeshBasicMaterial, průhledný, bez depth testu).
 * opts navíc: anchor: [ax, ay] (0..1, výchozí [0, 0.5] = levý střed; [0.5,0.5] = střed), intensity (HDR násobič barvy, výchozí 1)
 * mesh.userData.size = {w, h}
 */
export function textMesh(THREE, text, opts = {}) {
  const { texture, w, h } = textTexture(THREE, text, opts);
  const [ax, ay] = opts.anchor || [0, 0.5];
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(w * (0.5 - ax), h * (0.5 - ay), 0);
  const k = opts.intensity ?? 1;
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, color: new THREE.Color(k, k, k) });
  const m = new THREE.Mesh(geo, mat);
  m.userData.size = { w, h };
  m.frustumCulled = false;
  return m;
}
