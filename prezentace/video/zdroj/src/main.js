// Hlavní smyčka: načte moduly, řídí čas, kameru, globální uniformy a (deterministický) render.
import * as THREE from 'three';
import { GLSL_GLOBALS, GLSL_COMMON } from './core/glsl.js';
import * as model from './core/model.js';
import * as util from './core/util.js';
import * as text from './core/textkit.js';
import { C } from './core/constants.js';
import { MODULES } from './modules.js';
import { direct, DURATION, DEFAULT_P } from './director.js';
import { STORY } from './story.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080);
const SOLO = Q.get('solo') ? Q.get('solo').split(',').map(s => s.trim()).filter(Boolean) : null;
const SKIP = Q.get('skip') ? Q.get('skip').split(',') : [];
const USE_DIRECTOR = Q.get('director') !== null ? Q.get('director') === '1' : !SOLO;
const POST_MODE = Q.get('post') || 'auto';
const info = document.getElementById('info');
const log = (...a) => console.log('[main]', ...a);

// ---------- renderer ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true, stencil: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
canvas.style.width = `min(100vw, ${(100 * W / H).toFixed(3)}vh)`; canvas.style.height = 'auto';
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.setClearColor(0x000000, 1);
renderer.info.autoReset = false;
const gl = renderer.getContext();
{ const dbg = gl.getExtension('WEBGL_debug_renderer_info'); log('GPU:', dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'n/a'); }

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 2, 60000);
const overlayScene = new THREE.Scene();
const overlayCamera = new THREE.OrthographicCamera(0, 1920, 1080, 0, -1000, 1000);

// ---------- globální uniformy ----------
const G = {
  uTime: { value: 0 }, uSimHour: { value: 18.5 }, uDaylight: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, -1, 0) },
  uReveal: { value: 1e6 }, uRevealOrigin: { value: new THREE.Vector2(0, 0) }, uRevealWidth: { value: 220 },
  uDim: { value: 0 }, uLampsOn: { value: 1 }, uLampFade: { value: 0.5 }, uCut: { value: 0 }, uCarA: { value: new THREE.Vector4(0, 0, 0, 0) }, uCarB: { value: new THREE.Vector4(0, 0, 1, 0) }, uTraffic: { value: 1 }, uTrafficClock: { value: 0 },
  uCamPos: { value: new THREE.Vector3() }, uResolution: { value: new THREE.Vector2(W, H) },
  uFogColor: { value: new THREE.Color(0.01, 0.016, 0.03) }, uFogDensity: { value: 0.00016 }, uFogHeight: { value: 420 },
  uWeekTex: { value: null }, uEvent: { value: 1 },
};

// ---------- kontext pro moduly ----------
const cache = new Map();
const ctx = {
  THREE, renderer, scene, camera, W, H, G, C, model, util, text,
  glsl: { GLSL_GLOBALS, GLSL_COMMON, GLSL_MODEL: model.GLSL_MODEL },
  overlay: { scene: overlayScene, camera: overlayCamera, W: 1920, H: 1080 },
  quality: Q.get('quality') || 'final',
  DEFAULT_P, DURATION, story: STORY, project: null,
  /** načte data/<name>.json (city | buildings | roads | nature | lamps | routes) – výsledek se sdílí mezi moduly */
  load(name) { if (!cache.has(name)) cache.set(name, fetch(`/data/${name}.json`).then(r => { if (!r.ok) throw new Error('data ' + name + ' HTTP ' + r.status); return r.json(); })); return cache.get(name); },
  has: (name) => loaded.has(name),
  modules: {},
};
const loaded = new Set();

// ---------- param override z URL: &p=dim:1,holo:0.5 ----------
const overrides = {};
if (Q.get('p')) for (const kv of Q.get('p').split(',')) { const [k, v] = kv.split(':'); if (k) overrides[k.trim()] = isNaN(+v) ? v : +v; }
let camOverride = null;
if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); camOverride = { pos: [c[0], c[1], c[2]], target: [c[3], c[4], c[5]], fov: c[6] || 38, roll: c[7] || 0 }; }

function computeP(t) {
  let p;
  if (USE_DIRECTOR) p = direct(t);
  else p = { ...DEFAULT_P, t, trafficClock: t, cam: { pos: [-950, 520, 1350], target: [120, 30, -120], fov: 38, roll: 0 } };
  Object.assign(p, overrides);
  if (camOverride) p.cam = camOverride;
  if (p.daylight === undefined || p.daylight === null) p.daylight = model.daylightAt(p.simHour);
  p.t = t;
  return p;
}

const _fogN = new THREE.Color(0.0085, 0.013, 0.026), _fogT = new THREE.Color(0.20, 0.17, 0.19), _fogD = new THREE.Color(0.55, 0.66, 0.80);
function applyGlobals(p) {
  G.uTime.value = p.t; G.uSimHour.value = p.simHour; G.uDaylight.value = p.daylight;
  const s = model.sunAt(p.simHour).dir; G.uSunDir.value.set(s[0], s[1], s[2]);
  G.uReveal.value = p.reveal; G.uRevealOrigin.value.set(p.revealOrigin[0], p.revealOrigin[1]); G.uRevealWidth.value = p.revealWidth;
  G.uDim.value = p.dim; G.uLampsOn.value = p.lampsOn; G.uLampFade.value = p.lampFade ?? 0.5; G.uCut.value = Math.min(1, Math.max(0, p.cut ?? 0)); if (model.setLampFade) model.setLampFade(p.lampFade ?? 0.5); G.uTraffic.value = p.traffic; G.uTrafficClock.value = p.trafficClock;
  G.uCamPos.value.copy(camera.position);
  const d = p.daylight; // mlha = barva obzoru: noc → soumrak → den
  if (d < 0.45) G.uFogColor.value.copy(_fogN).lerp(_fogT, util.smooth(d / 0.45)); else G.uFogColor.value.copy(_fogT).lerp(_fogD, util.smooth((d - 0.45) / 0.55));
  { const c = G.uFogColor.value, L = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, w = Math.min(1, Math.max(0, (c.r - c.b) / Math.max(c.r, 1e-4) * 2.2)), k = 0.30 + 0.70 * w;   // stejné odbarvení studených tónů jako v sky.js
    c.setRGB(L * 0.92 + (c.r - L * 0.92) * k, L * 0.97 + (c.g - L * 0.97) * k, L * 1.06 + (c.b - L * 1.06) * k); }
  G.uEvent.value = p.event ?? 1; model.setEvent(p.event ?? 1);
  G.uFogDensity.value = p.fogDensity; G.uFogHeight.value = p.fogHeight;
}

function applyCamera(p, jx = 0, jy = 0) {
  const c = p.cam;
  camera.position.set(c.pos[0], c.pos[1], c.pos[2]); camera.up.set(0, 1, 0); camera.lookAt(c.target[0], c.target[1], c.target[2]);
  if (c.roll) camera.rotateZ(c.roll);
  camera.fov = c.fov; camera.near = c.near || 2; camera.far = 60000;
  if (jx || jy) camera.setViewOffset(W, H, jx, jy, W, H); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
}

// ---------- post ----------
let post = null;
async function makeBasicPost() {
  const { EffectComposer } = await import('three/addons/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('three/addons/postprocessing/RenderPass.js');
  const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
  const { OutputPass } = await import('three/addons/postprocessing/OutputPass.js');
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const ov = new RenderPass(overlayScene, overlayCamera); ov.clear = false; ov.clearDepth = true; composer.addPass(ov);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.75, 0.55, 0.92); composer.addPass(bloom);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  composer.addPass(new OutputPass());
  return { name: 'basic', render(p) { renderer.toneMappingExposure = (p.exposure ?? 1) * (p.fade ?? 1); bloom.strength = 0.75 * (p.bloom ?? 1); composer.render(); } };
}

// ---------- boot ----------
let mods = [];
async function boot() {
  await text.loadFonts();
  // skutečná data projektu (senzory, týdenní průběh provozu, rozpisy ulic)
  try { ctx.project = await ctx.load('project'); model.setWeekProfile(ctx.project.weekProfile); log('project.json: skutečný týdenní průběh z ' + ctx.project.weekProfileSites + ' míst, senzorů ' + ctx.project.sensors.length); } catch (e) { console.warn('[main] data/project.json chybí → analytický průběh'); }
  { const wp = model.getWeekProfile(), a = new Uint16Array(168 * 4); for (let i = 0; i < 168; i++) { const h = THREE.DataUtils.toHalfFloat(wp[i]); a[i * 4] = h; a[i * 4 + 1] = h; a[i * 4 + 2] = h; a[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1); }
    const tx = new THREE.DataTexture(a, 168, 1, THREE.RGBAFormat, THREE.HalfFloatType); tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.needsUpdate = true; G.uWeekTex.value = tx; }
  const names = MODULES.filter(n => (!SOLO || SOLO.includes(n)) && !SKIP.includes(n));
  const t0 = performance.now();
  // paralelní import, vytvoření v pořadí registru
  const imports = await Promise.all(names.map(n => import(`./modules/${n}.js`).then(m => ({ n, m }), e => ({ n, e }))));
  for (const it of imports) {
    if (it.e) { if (SOLO) console.error(`[main] modul ${it.n}: import selhal: ${it.e.message}`); else console.warn(`[main] modul ${it.n} chybí/nejde načíst: ${String(it.e.message).slice(0, 160)}`); continue; }
    try {
      const t1 = performance.now();
      const def = it.m.default || it.m;
      const inst = await def.create(ctx);
      loaded.add(it.n); ctx.modules[it.n] = inst;
      mods.push({ n: it.n, inst });
      log(`modul ${it.n} připraven (${(performance.now() - t1).toFixed(0)} ms)`);
    } catch (e) { console.error(`[main] modul ${it.n}: create() selhalo: ${e.stack || e}`); }
  }
  if (POST_MODE !== 'basic') {
    try { const pm = await import('./modules/post.js'); post = await pm.createPost(ctx); post.name = post.name || 'cine'; log('post: cine'); }
    catch (e) { if (POST_MODE === 'cine') console.error('[main] post.js selhal: ' + (e.stack || e)); else console.warn('[main] post.js není k dispozici → basic (' + String(e.message).slice(0, 120) + ')'); }
  }
  if (!post) post = await makeBasicPost();
  log(`boot hotov za ${(performance.now() - t0).toFixed(0)} ms; moduly: ${mods.map(m => m.n).join(', ')}`);
}

let lastP = null;
function renderAt(t, jx = 0, jy = 0) {
  const p = computeP(t);
  applyCamera(p, jx, jy);
  applyGlobals(p);
  for (const m of mods) { try { m.inst.update && m.inst.update(p, ctx); } catch (e) { if (!m.err) { m.err = 1; console.error(`[main] modul ${m.n}: update() chyba: ${e.stack || e}`); } } }
  renderer.info.reset();
  post.render(p, ctx);
  lastP = p;
  return p;
}

// ---------- akumulace podsnímků (motion blur + AA) na CPU v lineárním prostoru ----------
const S2L = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; S2L[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
const L2S = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const c = i / 4095; L2S[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
let rb = null, acc = null, outBuf = null;
/** Vyrenderuje snímek v čase t jako průměr `sub` podsnímků (závěrka `shutter` × 1/fps). Vrací Uint8ClampedArray RGBA (řádky shora dolů). */
function renderAccum(t, sub = 1, shutter = 0.5, fps = 60) {
  const n = W * H * 4;
  if (!rb) { rb = new Uint8Array(n); acc = new Float32Array(W * H * 3); outBuf = new Uint8ClampedArray(n); }
  acc.fill(0);
  for (let s = 0; s < sub; s++) {
    const ts = t + (sub > 1 ? (s / sub) * shutter / fps : 0);
    const jx = sub > 1 ? halton(s + 1, 2) - 0.5 : 0, jy = sub > 1 ? halton(s + 1, 3) - 0.5 : 0;
    renderAt(ts, jx, jy);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, rb);
    for (let i = 0, j = 0; i < n; i += 4, j += 3) { acc[j] += S2L[rb[i]]; acc[j + 1] += S2L[rb[i + 1]]; acc[j + 2] += S2L[rb[i + 2]]; }
  }
  const k = 4095 / sub;
  for (let y = 0; y < H; y++) { let j = (H - 1 - y) * W * 3, i = y * W * 4; for (let x = 0; x < W; x++, i += 4, j += 3) { outBuf[i] = L2S[(acc[j] * k + 0.5) | 0]; outBuf[i + 1] = L2S[(acc[j + 1] * k + 0.5) | 0]; outBuf[i + 2] = L2S[(acc[j + 2] * k + 0.5) | 0]; outBuf[i + 3] = 255; } }
  return outBuf;
}

// ---------- veřejné API pro nástroje (shot.mjs / render.mjs) ----------
window.__DURATION = DURATION;
window.__capture = async (t, opts = {}) => {
  const sub = opts.sub || 1; const t0 = performance.now();
  let url;
  if (sub <= 1) { renderAt(t); gl.finish(); url = canvas.toDataURL('image/png'); }
  else { const px = renderAccum(t, sub, opts.shutter ?? 0.5, opts.fps || 60); const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; c2.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); url = c2.toDataURL('image/png'); }
  const ri = renderer.info;
  return { url, ms: performance.now() - t0, calls: ri.render.calls, tris: ri.render.triangles, points: ri.render.points, geos: ri.memory.geometries, tex: ri.memory.textures, progs: ri.programs ? ri.programs.length : 0 };
};
// měření čistého času renderu (bez PNG): průměr ms na podsnímek v zadaných časech
window.__bench = async (times, sub = 4) => { const out = []; for (const t of times) { renderAccum(t, 1); const t0 = performance.now(); renderAccum(t, sub, 0.5, 60); out.push({ t, msPerFrame: +(performance.now() - t0).toFixed(1), msPerSub: +((performance.now() - t0) / sub).toFixed(1) }); } return out; };
window.__renderVideo = async ({ fps = 60, sub = 4, shutter = 0.5, start = 0, end = DURATION, sink = '/frame' } = {}) => {
  const f0 = Math.round(start * fps), f1 = Math.round(end * fps); const t0 = performance.now();
  let tR = 0, tS = 0;
  for (let f = f0; f < f1; f++) {
    const a0 = performance.now();
    const px = renderAccum(f / fps, sub, shutter, fps);
    const a1 = performance.now();
    // Blob se nahrává ~10× rychleji než typované pole; úložiště blobů se ale musí průběžně uvolňovat (gc), jinak po ~500 MB selže
    let blob = new Blob([px]);
    const r = await fetch(`${sink}?f=${f}`, { method: 'POST', body: blob });
    blob = null; if (window.gc && (f - f0) % 8 === 7) window.gc();
    if (!r.ok) throw new Error('sink HTTP ' + r.status);
    const a2 = performance.now(); tR += a1 - a0; tS += a2 - a1;
    if ((f - f0) % 30 === 0) { console.log(`[render] snímek ${f - f0}/${f1 - f0}  ${(((performance.now() - t0) / 1000) / Math.max(1, f - f0)).toFixed(3)} s/snímek  (render ${(tR / 30).toFixed(0)} ms, přenos ${(tS / 30).toFixed(0)} ms)`); tR = 0; tS = 0; }
  }
  await fetch(`${sink}?done=1`, { method: 'POST', body: new Uint8Array(1) });
  return { frames: f1 - f0, seconds: (performance.now() - t0) / 1000 };
};

boot().then(() => {
  window.__ready = true;
  if (Q.get('render') || Q.get('nolive')) return;
  // živý náhled: mezerník = pauza, ←/→ = posun, R = od začátku
  let t = +(Q.get('t') || 0), playing = Q.get('play') !== '0', last = performance.now();
  addEventListener('keydown', (e) => { if (e.code === 'Space') playing = !playing; if (e.code === 'ArrowRight') t += e.shiftKey ? 5 : 0.5; if (e.code === 'ArrowLeft') t = Math.max(0, t - (e.shiftKey ? 5 : 0.5)); if (e.code === 'KeyR') t = 0; if (e.code === 'KeyF') document.documentElement.requestFullscreen?.(); });
  const loop = (now) => { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (playing) t += dt; if (USE_DIRECTOR && t > DURATION + 1.5 && Q.get('loop') !== '0') t = 0; renderAt(Math.min(t, USE_DIRECTOR ? DURATION : 1e9)); if (Q.get('info') !== '0') info.textContent = `t=${t.toFixed(2)} s  ${renderer.info.render.calls} calls  ${(renderer.info.render.triangles / 1e6).toFixed(2)} M tri`; else info.textContent = ''; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}).catch(e => { console.error('[main] boot selhal: ' + (e.stack || e)); window.__ready = true; window.__bootError = String(e); });
