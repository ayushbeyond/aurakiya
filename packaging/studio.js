// Aurakiya packaging studio. Units: 1 = 1 cm, +Y up, the front of every pack faces +Z.
import * as T from './vendor/three.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- options ---------- */
const DIRS = {
  case: {
    kind: 'Refillable metal case',
    models: [
      { id: 'A', name: 'Monolith', text: 'A flat, squared block with fine grooves cut into the four chamfers. The quietest of the three.' },
      { id: 'B', name: 'Summit', tag: 'Recommended', text: 'The cap rises to an off-centre peak taken from the mountain in the logo, so the shape is recognisable with no logo on it.' },
      { id: 'C', name: 'Ingot', text: 'A tapered body, wider at the foot, with a grip band cut all the way round. The heaviest-looking of the three.' }],
    designs: [
      { id: 'word', name: 'Wordmark', text: 'Logo printed small, low on the front.' },
      { id: 'mark', name: 'Debossed', text: 'The A mark pressed into the metal.' },
      { id: 'ridge', name: 'Ridge', text: 'Mountain line in copper with the logo below.' },
      { id: 'none', name: 'No logo', text: 'The shape on its own.' }],
    finishes: [
      { id: 'aged', name: 'Aged', sw: 'linear-gradient(135deg,#6E452C,#C08A64)' },
      { id: 'bright', name: 'Bright', sw: 'linear-gradient(135deg,#C07F52,#F3BE98)' },
      { id: 'black', name: 'Black', sw: 'linear-gradient(135deg,#0c0b0a,#3a3632)' }],
    views: ['closed', 'open', 'swap', 'parts'], start: { model: 'B', design: 'word', finish: 'aged' }
  },
  bottle: {
    kind: 'One-piece airless bottle',
    models: [
      { id: 'A', name: 'Facet', text: 'The chamfered bottle from your samples, with slanted grip grooves on all four corners.' },
      { id: 'B', name: 'Smooth', text: 'Rounded corners, and a cap that meets the body in one clean line. The softest in the hand.' },
      { id: 'C', name: 'Waist', text: 'Deep side grips and a narrower cap. The most tool-like of the three.' }],
    designs: [
      { id: '1', name: 'Signature', text: 'Logo, stacked product name and a short copper bar.' },
      { id: '2', name: 'Ridge', text: 'Copper mountain contours rising from the base.' },
      { id: '3', name: 'Big type', text: 'The product name set large, readable from across the room.' },
      { id: '4', name: 'Stealth', text: 'Gloss black mark on matte black, with small print.' },
      { id: '5', name: 'Rugged', text: 'Slanted, worn capitals in stone and copper, with a streak of rock. Three print colours, no engraving.' },
      { id: '6', name: 'Rugged v1', text: 'The first Rugged version, with wider squared capitals all in stone.' }],
    finishes: [
      { id: 'copper', name: 'Copper', sw: 'linear-gradient(135deg,#9C623D,#E2A67E)' },
      { id: 'black', name: 'Black', sw: 'linear-gradient(135deg,#0c0b0a,#3a3632)' },
      { id: 'carbon', name: 'Carbon', sw: 'repeating-linear-gradient(45deg,#17171a 0 3px,#46464a 3px 6px)', only: 'A' }],
    views: ['closed', 'open', 'parts'], start: { model: 'A', design: '1', finish: 'copper' }
  }
};
const VIEW = { closed: 'Closed', open: 'Open', swap: 'Swap refill', parts: 'Parts' };
const CAMS = { angle: [30, 9], front: [0, 3], side: [90, 4], top: [26, 48] };
const SCENES = { stone: { bg: '#CBBFAE', floor: '#C6B9A6', light: 1 }, dark: { bg: '#0D0B0A', floor: '#120D0A', light: 0 }, light: { bg: '#ECE8E1', floor: '#E9E4DC', light: 1 } };
// body width, depth, height, corner size in mm
const BOT = { A: { 50: [42, 34, 80, 6.5], 30: [40, 32, 60, 6.2] }, B: { 50: [42, 31, 79, 9], 30: [39, 29, 62, 8.4] }, C: { 50: [45, 33, 80, 7.5], 30: [41, 31, 61, 6.8] } };
const BASEY = { A: 3.3, B: .7, C: 3.1 };
const STEPS = [[0, 'Pull the cap off'], [.15, 'Turn the ring an eighth to unlock'], [.26, 'Lift out the ring, then the empty cartridge'], [.55, 'Drop the new cartridge onto its soft seat'], [.71, 'Refit the ring and turn it to lock'], [.89, 'Cap on, ready to use']];

const NEUTRAL = { dir: 'case', ...DIRS.case.start, size: '50', view: 'closed', layout: 'one', scene: 'stone', carton: 0, mm: 0, cam: 'angle', light: 0, spin: 0 };
// the chosen design: what the page opens on when the address carries no options
const CHOSEN = { ...NEUTRAL, dir: 'bottle', model: 'C', design: '3', finish: 'copper', size: '30', carton: 1 };
function fromHash() { // some apps turn & into &amp; when they pass a link on
  const q = [...new URLSearchParams(location.hash.slice(1).replace(/&amp;/g, '&'))].filter(([k]) => k in NEUTRAL), o = { ...(q.length ? NEUTRAL : CHOSEN) };
  for (const [k, v] of q) o[k] = typeof NEUTRAL[k] === 'number' ? +v || 0 : v;
  return o;
}
const S = fromHash();
function valid() {
  if (!DIRS[S.dir]) S.dir = 'case';
  const D = DIRS[S.dir], has = (l, v) => l.some(o => o.id === v);
  if (!has(D.models, S.model)) S.model = D.start.model;
  if (!has(D.designs, S.design)) S.design = D.start.design;
  if (!has(D.finishes, S.finish)) S.finish = D.start.finish;
  const f = D.finishes.find(o => o.id === S.finish); if (f.only && f.only !== S.model && S.layout !== 'models') S.finish = D.start.finish;
  if (!['one', 'models', 'designs'].includes(S.layout)) S.layout = 'one';
  if (!['50', '30', 'both'].includes(S.size) || (S.size === 'both' && S.layout !== 'one')) S.size = '50';
  if (!D.views.includes(S.view) || (S.view === 'swap' && (S.layout !== 'one' || S.size === 'both'))) S.view = 'closed';
  if (S.layout !== 'one' || S.view !== 'closed') S.carton = 0;
  if (S.view !== 'closed') S.mm = 0;
  if (!SCENES[S.scene]) S.scene = 'stone';
  if (!CAMS[S.cam]) S.cam = 'angle';
}

/* ---------- renderer ---------- */
const stage = $('#stage'), canvas = $('#c');
let R;
try { R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('no3d'); throw e; }
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 1, 400);
const ctl = new T.OrbitControls(cam, canvas);
Object.assign(ctl, { enableDamping: !REDUCED, dampingFactor: .07, enablePan: false, enableZoom: false, minPolarAngle: .35, maxPolarAngle: 1.555, autoRotateSpeed: 1.1 });
canvas.style.touchAction = 'pan-y';

// studio: softboxes baked into one environment map
const envs = {};
function environment(name) {
  if (envs[name]) return envs[name];
  const L = SCENES[name].light, s = new T.Scene();
  const room = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: L ? '#5f564c' : '#120d0a', side: T.BackSide })); s.add(room);
  const box = (w, h, az, el, c, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(p), side: T.DoubleSide })), a = az * Math.PI / 180, e = el * Math.PI / 180; m.position.set(30 * Math.sin(a) * Math.cos(e), 30 * Math.sin(e), 30 * Math.cos(a) * Math.cos(e)); m.lookAt(0, 0, 0); s.add(m); };
  if (L) { box(14, 46, -62, 12, '#fff4e8', 9); box(8, 44, 74, 8, '#ffeeda', 8); box(40, 12, 0, 62, '#fff8f0', 4.5); box(10, 36, 158, 14, '#fff0de', 5); box(10, 36, -140, 14, '#fff0de', 4); box(9, 30, 14, 2, '#fff4e8', .9); }
  else { box(7, 50, -70, 10, '#ffe9d2', 15); box(6, 48, 80, 8, '#ffd9b6', 11); box(30, 9, 0, 60, '#fff0e0', 4); box(7, 40, 150, 14, '#ffb98a', 8); box(7, 40, -145, 14, '#ffc898', 7); box(10, 34, -16, 4, '#ffe9d2', .8); }
  const pm = new T.PMREMGenerator(R), t = pm.fromScene(s, .025).texture; pm.dispose(); return envs[name] = t;
}
const key = new T.DirectionalLight('#fff0de', 1.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 3.2; key.shadow.bias = -.0004; key.shadow.normalBias = .04;
Object.assign(key.shadow.camera, { left: -22, right: 22, top: 26, bottom: -14, near: 5, far: 90 }); scene.add(key, key.target);
// two near lamps: their fall-off puts a gradient on the flat faces that a far environment cannot
const near = [new T.PointLight('#fff1e2', 1, 0, 2), new T.PointLight('#ffd9b4', 1, 0, 2)], NEAR = [[-9, 17, 15], [15, 13, 5]]; scene.add(...near);

/* ---------- materials ---------- */
const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*8.7)*.08;}`;
// fine bead-blast grain (and patina for the aged copper), from object space so it needs no UVs
function grain(m, amt, scale, patina) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>' + (patina ? '\nfloat pt=smoothstep(.36,.64,fb(vOb*1.7));diffuseColor.rgb=mix(vec3(.27,.125,.064),vec3(.58,.29,.155),pt);' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + (patina ? '\nroughnessFactor=mix(.46,.33,pt);' : ''))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 {vec3 q=vOb*${scale.toFixed(1)};float fd=clamp(1.4-length(fwidth(q))*1.1,0.,1.);if(fd>0.){float a=vn(q);vec3 g=vec3(vn(q+vec3(.4,0,0))-a,vn(q+vec3(0,.4,0))-a,vn(q+vec3(0,0,.4))-a);normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*${amt.toFixed(3)}*fd);}}`);
  };
  m.customProgramCacheKey = () => 'g' + amt + scale + !!patina; return m;
}
const std = o => new T.MeshPhysicalMaterial(o);
const M = {
  case: grain(std({ color: '#322E2A', roughness: .43, metalness: .5 }), .07, 40),
  shell: grain(std({ color: '#1B1917', roughness: .46 }), .06, 40),
  smooth: grain(std({ color: '#1C1A18', roughness: .4 }), .035, 40),
  pump: std({ color: '#141312', roughness: .36 }), hole: std({ color: '#020202', roughness: .9 }),
  recess: std({ color: '#0B0A09', roughness: .65 }), seat: std({ color: '#3A332D', roughness: .85 }), inner: std({ color: '#8C8781', roughness: .38, metalness: .9 }),
  cartridge: std({ color: '#DCCFB9', roughness: .42 }), card: grain(std({ color: '#1A1816', roughness: .7 }), .06, 40), gloss: std({ color: '#080706', roughness: .07, clearcoat: 1 }),
  aged: grain(std({ color: '#9A6847', roughness: .36, metalness: 1 }), .02, 30, 1), copper: std({ color: '#D09470', roughness: .22, metalness: 1 }), bright: std({ color: '#D99A74', roughness: .16, metalness: 1 }),
  ringblack: std({ color: '#0E0D0C', roughness: .28, metalness: .3 })
};
const texL = new T.TextureLoader(), tex = {}, inks = {};
function texture(n, srgb = true) {
  return tex[n] ||= new Promise((ok, no) => texL.load(`art/${n}`, t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); ok(t); }, undefined, no));
}
async function ink(n) { // printed artwork; the saturated copper inks read as foil
  if (inks[n]) return inks[n];
  const m = std({ map: await texture(n + '.webp'), transparent: true, depthWrite: false, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nfloat mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));metalnessFactor=smoothstep(.55,.72,(mx-mn)/max(mx,.001))*.55;'); };
  m.customProgramCacheKey = () => 'ink'; return inks[n] = m;
}
async function twill() {
  if (M.twill) return M.twill;
  const [c, h] = await Promise.all([texture('twc.png'), texture('twh.png', false)]);
  for (const t of [c, h]) t.wrapS = t.wrapT = T.RepeatWrapping, t.repeat.set(2, 2);
  return M.twill = std({ map: c, bumpMap: h, bumpScale: .12, roughness: .34, clearcoat: .5, clearcoatRoughness: .15 });
}
async function glossMark() {
  if (M.gm) return M.gm;
  M.gm = std({ color: '#040303', roughness: .06, clearcoat: 1, alphaMap: await texture('mark.webp', false), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); return M.gm;
}

/* ---------- geometry ---------- */
const gl = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder), glbs = {};
function plain(a) { const o = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) o[i * a.itemSize + j] = a.getComponent(i, j); return new T.BufferAttribute(o, a.itemSize); }
function model(n) { // -> { body:[{geo,mat}], cap:[…] } with every transform baked in
  return glbs[n] ||= gl.loadAsync(`models/${n}.glb`).then(g => {
    const out = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => {
      if (!o.isMesh) return; let p = o; while (p && !/^P_/.test(p.name)) p = p.parent;
      const geo = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) if (o.geometry.attributes[k]) geo.setAttribute(k, plain(o.geometry.attributes[k]));
      geo.setIndex(o.geometry.index); geo.applyMatrix4(o.matrixWorld);
      (out[(p?.name || 'P_body').slice(2).replace(/[_\d]+$/, '')] ||= []).push({ geo, mat: o.material.name.replace(/^X_/, '').replace(/\.\d+$/, '') });
    }); return out;
  });
}
function part(list, over = {}) {
  const g = new T.Group();
  for (const { geo, mat } of list) { const m = new T.Mesh(geo, over[mat] || M[mat] || M.shell); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
const planes = {};
function decal(mat, w, h, { bend, order = 1 } = {}) { // front-facing sheet standing on y=0; bend = [flat half width, corner radius]
  const k = [w, h, bend].join(); let g = planes[k];
  if (!g) {
    g = planes[k] = new T.PlaneGeometry(w, h, bend ? 48 : 1, 1); g.translate(0, h / 2, 0);
    if (bend) { const p = g.attributes.position, [f, r] = bend; for (let i = 0; i < p.count; i++) { const x = Math.max(0, Math.abs(p.getX(i)) - f); p.setZ(i, Math.sqrt(r * r - x * x) - r); } g.computeVertexNormals(); }
  }
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = order; return m;
}
const dims = {};
async function build({ dir, model: md, design, finish, size }) {
  const u = new T.Group(), P = u.userData.parts = {}, k = +size; u.userData.key = [dir, md, design, finish, size].join();
  const add = (n, g) => { P[n] = g; u.add(g); return g; };
  if (dir === 'case') {
    const mark = design === 'mark', [c, cm, ct, rg, art] = await Promise.all([model(`case${md}${k}`), mark ? model(`case${md}mark${k}`) : null, model('cart' + k), model('ring' + k), ink('cart' + (k === 30 ? 30 : ''))]);
    const H = k === 50 ? 8.4 : 5.9, wrapH = k === 50 ? 6.2 : 4.3;
    add('body', part((cm || c).body)); add('seat', part(c.seat)); add('cap', part(c.cap)); add('ring', part(rg.ring, { copper: { aged: M.aged, bright: M.bright, black: M.ringblack }[finish] }));
    const wrap = new T.Mesh(new T.CylinderGeometry(1.787, 1.787, wrapH, 96, 1, true, Math.PI, Math.PI * 2), art); wrap.position.y = 1.2 + wrapH / 2; wrap.receiveShadow = true; wrap.renderOrder = 1;
    const cart = add('cart', part(ct.cart)); cart.add(wrap); const c2 = add('cart2', part(ct.cart)); c2.add(wrap.clone()); c2.visible = false;
    if (design === 'word' || design === 'ridge') {
      const d = decal(await ink(`case_${design}${k === 30 ? 30 : ''}`), 3.4, k === 50 ? 8 : 5.5); d.position.set(0, .2, md === 'C' ? 2.5 - .3 * .2 / H + .004 : 2.303); if (md === 'C') d.rotation.x = -Math.atan(.3 / H); P.body.add(d);
    }
    Object.assign(u.userData, { H, capY: H + .4, topH: H + 4.1 });
  } else {
    const [w, d, h, c] = BOT[md][k].map(v => v / 10), logo = design !== '3', fin = finish, carbon = fin === 'carbon' && md === 'A';
    const [b, cp, cb] = await Promise.all([model(`bot${md}${k}`), logo ? model(`bot${md}capmark${k}`) : null, carbon ? model(`botAcarbon${k}`) : null]);
    add('body', part((cb || b).body, carbon ? { twill: await twill() } : {})); add('ring', part(b.ring, { copper: fin === 'copper' ? M.copper : M.ringblack })); add('pump', part(b.pump)); add('cap', part((cp || b).cap));
    const bw = k === 50 ? 2.9 : 2.76, bh = k === 50 ? 7.2 : 5.2, s = md === 'C' ? .9 : 1, bend = md === 'B' ? [w / 2 - c, c] : undefined;
    const art = decal(await ink(`${design}b${k}`), bw, bh, { bend, order: 2 }), y = md === 'C' ? .55 : (h - bh) / 2; art.scale.set(s, s, 1); art.position.set(0, y, d / 2 + .003); P.body.add(art);
    if (design === '4') { const g = decal(await glossMark(), 2.47 * s, 1.765 * s); g.position.set(0, y + (h * (k === 50 ? .64 : .63) - (h - bh) / 2) * s - .8825 * s, d / 2 + .002); P.body.add(g); }
    Object.assign(u.userData, { H: h, capY: h + BASEY[md] / 10 });
  }
  const bx = new T.Box3(); for (const n of ['body', 'cap']) bx.expandByObject(P[n]);
  const sz = bx.getSize(new T.Vector3()); u.userData.size = sz; dims[[dir, md, size]] = [sz.x, sz.z, sz.y].map(v => Math.round(v * 10));
  const sh = new T.Mesh(new T.PlaneGeometry(1, 1), blob); sh.rotation.x = -Math.PI / 2; sh.position.y = .012; sh.scale.set(sz.x * 1.75, sz.z * 1.75, 1); sh.renderOrder = -1; u.add(sh);
  return u;
}
const cardBox = (w, d, h, m) => { const x = new T.Mesh(new T.BoxGeometry(w, h, d), m); x.castShadow = x.receiveShadow = true; return x; };
async function cartons(dir, design, size) { // retail boxes, returned as [{object,width}]
  const k = size === '30' ? 30 : 50, one = async (w, d, h, front, sides, lid, rim) => {
    const g = new T.Group(), t = lid ? .8 : .13, a = cardBox(w, d, h - t - .035, M.card), b = cardBox(w - (rim ? 0 : .05), d - (rim ? 0 : .05), .1, rim ? M.copper : M.recess), c = cardBox(w, d, t, lid ? M.copper : M.card);
    a.position.y = (h - t - .035) / 2; b.position.y = h - t - .02; c.position.y = h - t / 2; g.add(a, b, c);
    const f = decal(await ink(front), w, h, { order: 2 }); f.position.z = d / 2 + .004; g.add(f);
    if (sides) for (const [n, sg] of [['r', 1], ['l', -1]]) { const s = decal(await ink(sides + n + k), d, h); s.rotation.y = sg * Math.PI / 2; s.position.x = sg * (w / 2 + .004); g.add(s); }
    const sh = new T.Mesh(new T.PlaneGeometry(1, 1), blob); sh.rotation.x = -Math.PI / 2; sh.position.y = .012; sh.scale.set(w * 1.7, d * 1.7, 1); sh.renderOrder = -1; g.add(sh); g.userData.gloss = { w, d, h }; return g;
  };
  if (dir === 'case') { const x = k === 30 ? '30' : '', o = k === 30 ? 2.5 : 0; return [[await one(5.8, 5.8, 13.2 - o, 'box_case' + x), 5.8], [await one(4.4, 4.4, 11.2 - o, 'box_refill' + x), 4.4]]; }
  const [w, d, h] = k === 50 ? [5, 4.2, 12.6] : [4.8, 4, 10.2], g = await one(w, d, h, `${design}c${k}`, `${design}s`, design === '4', design === '1');
  if (design === '4') { const m = decal(await glossMark(), w * .79, w * .565); m.position.set(0, h * .6 - w * .2825, d / 2 + .002); g.add(m); }
  return [[g, w]];
}

/* ---------- set ---------- */
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const blob = new T.MeshBasicMaterial({ color: '#000', transparent: true, depthWrite: false, opacity: .62, alphaMap: canvasTex(128, 128, (x, w) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, w); x.filter = 'blur(9px)'; x.fillStyle = '#fff'; x.fillRect(w * .23, w * .23, w * .54, w * .54); }) });
const floor = new T.Mesh(new T.CircleGeometry(90, 96), new T.MeshPhysicalMaterial({ roughness: .62, transparent: true })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = -4; scene.add(floor);
const FU = { bg: { value: new T.Color() }, vein: { value: 1 }, glow: { value: 0 } };
floor.material.onBeforeCompile = s => { // stone near the product, melting into the backdrop
  Object.assign(s.uniforms, { uVein: FU.vein });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;uniform float uVein;' + NOISE)
    .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 sp=vec3(vOb.x*.09,vOb.y*.2,1.);sp.xy+=fb(sp*1.3)*1.4;float st=fb(sp*2.),fi=fb(vec3(vOb.xy*3.1,2.));diffuseColor.rgb*=1.+uVein*((st-.5)*.34+(fi-.5)*.13);')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat far=smoothstep(13.,44.,length(vOb.xy));gl_FragColor.a=1.-far;');
};
const backMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { bg: FU.bg, glow: FU.glow }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 p;uniform vec3 bg;uniform float glow;void main(){vec3 n=normalize(p);float e=max(n.y,0.);vec3 c=bg*(1.+(.10-glow*.0)*smoothstep(0.,.35,e));c+=vec3(.026,.0115,.005)*glow*exp(-pow((n.y-.10)*5.,2.));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
const back = new T.Mesh(new T.SphereGeometry(180, 48, 24), backMat); back.renderOrder = -5; scene.add(back);
function setScene() {
  const c = SCENES[S.scene]; FU.bg.value.set(c.bg); FU.vein.value = S.scene === 'light' ? .22 : 1; FU.glow.value = c.light ? 0 : 1;
  floor.material.color.set(c.floor); floor.material.roughness = c.light ? .7 : .55; floor.material.specularIntensity = c.light ? .8 : .22;
  scene.environment = environment(S.scene); scene.environmentIntensity = c.light ? .62 : .8; floor.material.envMapIntensity = 1;
  key.intensity = c.light ? 2.2 : .9; near[0].intensity = c.light ? 620 : 520; near[1].intensity = c.light ? 420 : 300; blob.opacity = c.light ? .6 : .85; document.body.dataset.scene = c.light ? 'light' : 'dark'; setLight();
}
function setLight() { const a = S.light * Math.PI / 180; scene.environmentRotation.set(0, a, 0); near.forEach((l, i) => { const [x, y, z] = NEAR[i]; l.position.set(x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)); }); const b = a - .85; key.position.set(Math.sin(b) * 26, 34, Math.cos(b) * 26); dirty = 3; }

/* ---------- pose: every moving part is a function of a few numbers ---------- */
const ZERO = { cap: 0, capUp: 0, turn: 0, ring: 0, ringUp: 0, out: 0, inn: 0, cartUp: 0, seatUp: 0, pumpUp: 0 };
const arc = (o, p, y0, lift, x, z) => { o.position.set(x * ease((p - .28) / .42), p <= 0 ? 0 : p < .62 ? lift * ease(p / .34) : T.MathUtils.lerp(lift, -y0, ease((p - .62) / .38)), z * ease((p - .28) / .42)); };
function pose(u, q) {
  const { parts: P, H, capY } = u.userData, W = u.userData.size.x, isCase = !!P.cart;
  arc(P.cap, q.cap, capY, isCase ? 3 : 3, W + 1.1, isCase ? .2 : .5); P.cap.position.y += q.capUp;
  if (isCase) {
    arc(P.ring, q.ring, H, 3, W + .7, 5.3); P.ring.position.y += q.ringUp; P.ring.rotation.y = q.turn * Math.PI / 4;
    arc(P.cart, q.out, .5, H + 1, -W - .9, .6); P.cart.position.y += q.cartUp; P.seat.position.y = q.seatUp;
    P.cart2.visible = q.inn > 0; P.cart2.position.y = 17 * (1 - ease(q.inn));
  } else { P.ring.position.y = q.ringUp; P.pump.position.y = q.pumpUp; }
}
function target(dir, H) {
  if (S.view === 'open') return { ...ZERO, cap: 1 };
  if (S.view === 'parts') return dir === 'case' ? { ...ZERO, seatUp: H + .55, cartUp: H + 1.25, ringUp: H + 2.6, capUp: H + 4.6 } : { ...ZERO, ringUp: .8, pumpUp: 1.8, capUp: 5 };
  if (S.view === 'swap') {
    const t = swapT, f = (a, b) => clamp((t - a) / (b - a));
    return { ...ZERO, cap: f(0, .13) - f(.89, 1), turn: ease(f(.15, .25)) - ease(f(.8, .88)), ring: f(.26, .38) - f(.7, .8), out: f(.38, .55), inn: f(.55, .7) };
  }
  return ZERO;
}
let swapT = 0, playing = false, cur = null;

/* ---------- arrange ---------- */
let units = [], extras = [], token = 0, dirty = 3, fit = { w: 6, h: 12, y: 6, d: 4 };
const world = new T.Group(); scene.add(world);
function specs() {
  const b = { dir: S.dir, model: S.model, design: S.design, finish: S.finish, size: S.size === '30' ? '30' : '50' }, D = DIRS[S.dir];
  if (S.layout === 'models') return D.models.map(m => ({ ...b, model: m.id, label: m }));
  if (S.layout === 'designs') return D.designs.map(d => ({ ...b, design: d.id, label: d }));
  return S.size === 'both' ? [{ ...b, size: '50' }, { ...b, size: '30' }] : [b];
}
const cache = new Map();
async function arrange(jump) {
  valid(); ui(); const me = ++token, sp = specs(); stage.classList.add('busy');
  let list, ex = [];
  try {
    list = await Promise.all(sp.map(async s => { const k = JSON.stringify([s.dir, s.model, s.design, s.finish, s.size]); if (!cache.has(k)) cache.set(k, await build(s)); return cache.get(k); }));
    if (S.carton) ex = await cartons(S.dir, S.design, S.size);
  } catch (e) { console.error(e); stage.classList.remove('busy'); if (me === token) { $('#oops').hidden = false; } return; }
  if (me !== token) return; $('#oops').hidden = true;
  world.clear(); units = list; extras = ex.map(e => e[0]);
  const open = S.view === 'open', swap = S.view === 'swap', parts = S.view === 'parts', n = units.length, sz = units[0].userData.size;
  const slot = i => units[i].userData.size.x * (open ? 2 : 1) + (open ? 1.1 : 0), gap = S.layout === 'one' ? 2 : open ? 2.2 : 3.2;
  let wd = [...Array(n).keys()].reduce((a, i) => a + slot(i), 0) + gap * (n - 1), x = -wd / 2, eg = 1.5;
  units.forEach((u, i) => { u.position.set(x + u.userData.size.x / 2, 0, 0); x += slot(i) + gap; world.add(u); });
  if (extras.length) { // boxes stand either side, slightly behind
    let l = -wd / 2, r = wd / 2; ex.forEach(([o, w], i) => { const left = i === 0 && ex.length > 1; o.position.set(left ? l - eg - w / 2 : r + eg + w / 2, 0, -1.6); o.rotation.y = (left ? 1 : -1) * .2; if (left) l -= eg + w + .5; else r += eg + w + .5; world.add(o); });
    const c = (l + r) / 2; world.children.forEach(o => o.position.x -= c); wd = r - l;
  }
  const u0 = units[0].userData, hh = Math.max(...units.map(u => u.userData.size.y), extras.length ? (S.dir === 'case' ? 13.2 : 12.6) : 0), rot = CAMS[S.cam][0] * Math.PI / 180;
  let w = wd, h = hh;
  if (swap) { w = 17; h = u0.H * 2 + 3.4; }
  if (parts) h = Math.max(...units.map(u => u.userData.size.y + target(S.dir, u.userData.H).capUp)), w = Math.max(wd, n === 1 ? 9 : 0);
  fit = { w: w + sz.z * .5, h, y: h / 2, d: sz.z }; offset();
  scene.updateMatrixWorld();
  if (!cur || jump || REDUCED) cur = { ...target(S.dir, u0.H) };
  labels(sp); go(jump); stage.classList.remove('busy'); dirty = 4; ready = true; document.body.classList.add('ready');
}
let ready = false;

/* ---------- camera ---------- */
let zoom = 1, fly = null; const tgt = new T.Vector3(0, 6, 0);
const topCap = () => S.layout !== 'one' || S.size === 'both' || !!S.carton;
function area() { const W = stage.clientWidth, H = stage.clientHeight, wide = innerWidth > 980; return { W, H, r: wide ? 404 : S.view === 'parts' && S.layout === 'one' && S.size !== 'both' ? 130 : 0, t: (wide ? 84 : 62) + (S.view === 'swap' ? (wide ? 100 : 66) : 0) + (wide && topCap() ? 96 : 0), b: (wide ? 112 : 78) + (S.layout !== 'one' || S.size === 'both' ? (S.mm ? 44 : 20) : 0) }; }
function distance() { const a = area(), f = Math.tan(cam.fov * Math.PI / 360), m = innerWidth > 980 ? 1.14 : 1.08; return (Math.max(fit.h / 2 / f * a.H / (a.H - a.t - a.b), fit.w / 2 / f * a.H / (a.W - a.r)) * m + fit.d / 2) / zoom; }
function place(az, el, d, y) { tgt.set(0, y, 0); ctl.target.copy(tgt); cam.position.set(d * Math.sin(az) * Math.cos(el), y + d * Math.sin(el), d * Math.cos(az) * Math.cos(el)); }
function where() { const v = cam.position.clone().sub(ctl.target), d = v.length(); return { az: Math.atan2(v.x, v.z), el: Math.asin(clamp(v.y / d, -1, 1)), d, y: ctl.target.y }; }
function go(jump, preset) {
  const to = { d: distance(), y: fit.y }, w = where();
  if (preset || jump) { const lay = S.layout !== 'one' || S.size === 'both' || S.carton; let [a, e] = CAMS[S.cam]; if (S.cam === 'angle' && (lay || S.view !== 'closed')) a = 15; to.az = a * Math.PI / 180; to.el = e * Math.PI / 180; } else { to.az = w.az; to.el = w.el; }
  while (to.az - w.az > Math.PI) to.az -= 2 * Math.PI; while (to.az - w.az < -Math.PI) to.az += 2 * Math.PI;
  if (jump || REDUCED) { place(to.az, to.el, to.d, to.y); fly = null; } else fly = { from: w, to, t: 0 };
  dirty = 3;
}
ctl.addEventListener('change', () => { dirty = Math.max(dirty, 2); });
ctl.addEventListener('start', () => { if (fly) { place(where().az, where().el, fly.to.d, fly.to.y); fly = null; } });
function offset() { const a = area(); if (a.W && a.H) { cam.aspect = a.W / a.H; cam.setViewOffset(a.W, a.H, a.r / 2, (a.b - a.t) / 2, a.W, a.H); } return a; }
function resize() {
  const a = offset(); if (!a.W || !a.H) return; R.setSize(a.W, a.H, false); fly = null; const w = where(); if (ready) { place(w.az, w.el, distance(), fit.y); R.render(scene, cam); placeLabels(); } dirty = 3;
}

/* ---------- labels ---------- */
const lab = $('#labels'), v3 = new T.Vector3(); let tags = [];
function labels(sp) {
  lab.textContent = ''; tags = [];
  const put = (el, fn) => { lab.append(el); tags.push([el, fn]); };
  if (S.layout !== 'one') sp.forEach((s, i) => {
    const b = document.createElement('button'), k = S.layout === 'models' ? 'model' : 'design'; b.className = 'pick' + (s[k] === S[k] ? ' on' : ''); b.type = 'button'; b.innerHTML = `<b>${s.label.name}</b><span>${s.label.tag || 'View'}</span>`; b.setAttribute('aria-label', `View ${s.label.name} on its own`);
    b.onclick = () => { S[k] = s[k]; S.layout = 'one'; S.cam = 'angle'; arrange().then(() => go(false, true)); };
    const u = units[i], cx = S.view === 'open' ? (u.userData.size.x + 1.1) / 2 : 0; put(b, () => v3.set(u.position.x + cx, 0, u.userData.size.z / 2 + .4));
  });
  else if (S.size === 'both') units.forEach((u, i) => { const d = document.createElement('div'); d.className = 'pick still'; d.innerHTML = `<b>${i ? 30 : 50} mL</b>`; put(d, () => v3.set(u.position.x, 0, u.userData.size.z / 2 + .4)); });
  if (S.view === 'parts' && S.layout === 'one' && S.size !== 'both') {
    const u = units[0], P = u.userData.parts, ring = S.finish !== 'aged' && S.finish !== 'bright' && S.finish !== 'copper' ? 'black' : S.finish === 'aged' ? 'aged copper' : 'copper';
    const L = S.dir === 'case' ? [['cap', 'Metal cap'], ['ring', `Locking ring, ${ring}`], ['cart', `${S.size} mL airless cartridge, replaceable`], ['seat', 'Soft seat, stops rattle'], ['body', 'Metal outer case, kept for good']] : [['cap', 'Cap'], ['pump', 'Airless pump'], ['ring', `Collar, ${ring}`], ['body', `${S.size} mL bottle`]];
    for (const [n, t] of L) { const d = document.createElement('div'); d.className = 'tag'; d.innerHTML = t.replace(/, (.*)/, '<span>, $1</span>'); const b = new T.Box3().setFromBufferAttribute(P[n].children[0].geometry.attributes.position), y = (b.min.y + b.max.y) / 2, r = (b.max.x - b.min.x) / 2; put(d, () => { const e = cam.matrixWorld.elements; return v3.set(u.position.x + e[0] * r, y + P[n].position.y, e[2] * r); }); }
  }
}
// dimension lines in mm, taken from the geometry itself
const NS = 'http://www.w3.org/2000/svg'; let ruler = null;
function rule() {
  ruler?.remove(); ruler = null; if (!S.mm || S.view !== 'closed') return;
  ruler = document.createElementNS(NS, 'svg'); ruler.setAttribute('class', 'ruler'); lab.prepend(ruler); const W = stage.clientWidth, H = stage.clientHeight, all = S.layout === 'one';
  const at = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  const line = (a, b, t, side) => {
    const p = at(...a), q = at(...b), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L < 24) return; const nx = -dy / L * 5, ny = dx / L * 5, f = n => n.toFixed(1);
    const path = document.createElementNS(NS, 'path'); path.setAttribute('d', `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}M${f(p[0] - nx)} ${f(p[1] - ny)}l${f(nx * 2)} ${f(ny * 2)}M${f(q[0] - nx)} ${f(q[1] - ny)}l${f(nx * 2)} ${f(ny * 2)}`);
    const x = document.createElementNS(NS, 'text'); x.textContent = t; x.setAttribute('x', f((p[0] + q[0]) / 2 + (side || 0))); x.setAttribute('y', f((p[1] + q[1]) / 2 + (side < 0 ? 5 : 21))); x.setAttribute('text-anchor', side < 0 ? 'end' : 'middle'); ruler.append(path, x);
  };
  for (const u of units) {
    const { x: w, y: h, z: d } = u.userData.size, X = u.position.x, n = v => Math.round(v * 10), e = cam.matrixWorld.elements, c = Math.cos(where().az) >= 0 ? 1 : -1, sx = Math.sin(where().az) >= 0 ? 1 : -1, o = .35;
    const r = Math.hypot(w, d) / 2 * .92 + .3; line([X - e[0] * r, 0, -e[2] * r], [X - e[0] * r, h, -e[2] * r], n(h) + (all ? ' mm' : ''), -9);
    line([X - w / 2, 0, c * (d / 2 + o)], [X + w / 2, 0, c * (d / 2 + o)], n(w) + (all ? ' mm' : ''));
    if (all) line([X + sx * (w / 2 + o), 0, -d / 2], [X + sx * (w / 2 + o), 0, d / 2], n(d) + ' mm', 26 * sx * c);
  }
}
function placeLabels() { rule(); const W = stage.clientWidth, H = stage.clientHeight; for (const [el, fn] of tags) { const p = fn().project(cam), x = (p.x + 1) / 2 * W; el.style.transform = `translate(${x.toFixed(1)}px,${((1 - p.y) / 2 * H).toFixed(1)}px)`; if (el.className === 'tag') el.style.maxWidth = Math.max(70, W - (innerWidth > 980 ? 404 : 0) - x - 34) + 'px'; } }

/* ---------- loop: draws only when something changed ---------- */
let last = 0, seen = true, stepNo = -1;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (seen && ready) frame(dt);
}
function frame(dt) {
  if (fly) { fly.t = Math.min(1, fly.t + dt / .9); const e = 1 - Math.pow(1 - fly.t, 3), l = k => T.MathUtils.lerp(fly.from[k], fly.to[k], e); place(l('az'), l('el'), l('d'), l('y')); if (fly.t === 1) fly = null; dirty = 2; }
  ctl.autoRotate = !!S.spin && !fly; ctl.update(dt); if (S.spin) dirty = 2;
  if (playing) { swapT = Math.min(1, swapT + dt / 11); if (swapT === 1) playing = false; swapUi(); }
  if (units.length && cur) {
    const t = target(S.dir, units[0].userData.H); let mv = 0; for (const k in ZERO) { const d = t[k] - cur[k]; if (Math.abs(d) > .0004) { cur[k] += S.view === 'swap' && !settle ? d : d * (1 - Math.exp(-dt * 5.5)); mv = 1; } else cur[k] = t[k]; }
    if (!mv) settle = false; if (mv || dirty > 2) { for (const u of units) pose(u, cur); dirty = Math.max(dirty, 2); }
  }
  if (dirty > 0) { dirty--; R.render(scene, cam); placeLabels(); }
}
let settle = false;

/* ---------- interface ---------- */
const opt = (o, on, off, extra = '') => `<button type="button" data-v="${o.id}" aria-pressed="${on}" ${off ? 'disabled' : ''}>${extra}<b>${o.name}</b>${o.tag ? `<em>${o.tag}</em>` : ''}</button>`;
function ui() {
  const D = DIRS[S.dir], m = D.models.find(o => o.id === S.model), d = D.designs.find(o => o.id === S.design);
  const pre = S.dir === 'case' ? 'case' : 'bottle';
  $('#models').innerHTML = D.models.map(o => opt(o, o.id === S.model, 0, `<img src="img/${pre}-${o.id}.webp" alt="" width="180" height="200">`)).join('');
  $('#designs').innerHTML = D.designs.map(o => opt(o, o.id === S.design)).join('');
  $('#finishes').innerHTML = D.finishes.map(o => opt(o, o.id === S.finish, o.only && o.only !== S.model, `<i style="background:${o.sw}"></i>`)).join('');
  $('#finLabel').textContent = S.dir === 'case' ? 'Copper accent' : 'Finish';
  $('#views').innerHTML = D.views.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === S.view}" ${v === 'swap' && (S.layout !== 'one' || S.size === 'both') ? 'disabled' : ''}>${VIEW[v]}</button>`).join('');
  $('#dNote').textContent = d.text; $('#mNote').textContent = m.text;
  for (const g of $$('[data-k]')) for (const b of $$('button[data-v]', g)) b.setAttribute('aria-pressed', String(S[g.dataset.k]) === b.dataset.v);
  $('[data-k=size] [data-v=both]').disabled = S.layout !== 'one';
  $('#mm').disabled = S.view !== 'closed'; $('#mm').setAttribute('aria-pressed', !!S.mm); lab.classList.toggle('mm', !!S.mm); $('#carton').disabled = S.layout !== 'one' || S.view !== 'closed'; $('#carton').setAttribute('aria-pressed', !!S.carton); $('#spin').setAttribute('aria-pressed', !!S.spin); $('#light').value = S.light;
  $('#name').textContent = S.layout === 'one' ? m.name : S.layout === 'models' ? 'Three models' : 'All designs';
  $('#kind').textContent = D.kind; $('#desc').textContent = S.layout === 'one' ? m.text : 'Select a name to see it on its own.';
  $('#swap').hidden = S.view !== 'swap'; document.body.dataset.cap = topCap() ? 'top' : ''; document.body.dataset.layout = S.layout; document.body.dataset.view = S.view; swapUi(true);
  const dm = () => { const q = s => dims[[S.dir, S.model, s]], f = (s, v) => v ? `${s} mL: ${v[0]} × ${v[1]} × ${v[2]} mm` : ''; $('#dims').textContent = S.layout !== 'one' ? '' : S.size === 'both' ? [f(50, q('50')), f(30, q('30'))].filter(Boolean).join('  /  ') : f(S.size, q(S.size)); }; dm(); ui.dims = dm;
  const h = new URLSearchParams(Object.entries(S).filter(([k, v]) => v && k !== 'spin')).toString(); try { history.replaceState(null, '', '#' + h); } catch (e) {}
}
function swapUi(force) { let n = 0; STEPS.forEach((s, i) => { if (swapT >= s[0]) n = i; }); $('#seek').value = swapT * 1000; if (n !== stepNo || force) { stepNo = n; $('#step').innerHTML = `<b>${n + 1}/${STEPS.length}</b> ${STEPS[n][1]}`; } $('#play').textContent = playing ? 'Pause' : swapT >= 1 ? 'Replay' : 'Play'; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-k] button[data-v]'); if (!b || b.disabled) return; const k = b.closest('[data-k]').dataset.k, v = b.dataset.v, was = S[k];
  if (k === 'cam') { S.cam = v; ui(); go(false, true); return; }
  if (k === 'dir' && v !== was) Object.assign(S, { dir: v }, DIRS[v].start);
  S[k] = v; if (k === 'model' && S.layout === 'models') S.layout = 'one'; if (k === 'design' && S.layout === 'designs') S.layout = 'one';
  if (k === 'layout' && v !== 'one') { S.carton = 0; if (S.view === 'swap') S.view = 'closed'; }
  if (k === 'view') { settle = true; if (v === 'swap') { swapT = 0; playing = !REDUCED; } else playing = false; }
  if (k === 'scene') { setScene(); ui(); return; }
  if (k === 'dir') cur = null;
  arrange().then(() => { ui.dims(); if (k === 'layout' || k === 'dir' || k === 'size' || k === 'view') { S.cam = 'angle'; ui(); go(false, true); } });
});
$('#carton').onclick = () => { S.carton = S.carton ? 0 : 1; S.cam = 'angle'; arrange().then(() => go(false, true)); };
$('#mm').onclick = () => { S.mm = S.mm ? 0 : 1; arrange(); };
$('#spin').onclick = () => { S.spin = S.spin ? 0 : 1; ui(); dirty = 2; };
$('#light').oninput = e => { S.light = +e.target.value; setLight(); }; $('#light').onchange = ui;
$('#seek').oninput = e => { playing = false; settle = false; swapT = e.target.value / 1000; swapUi(); dirty = 3; };
$('#play').onclick = () => { if (swapT >= 1) { swapT = 0; settle = true; } playing = !playing; swapUi(true); };
const zoomTo = z => { zoom = clamp(z, .7, 3); go(); }; $('#zin').onclick = () => zoomTo(zoom * 1.3); $('#zout').onclick = () => zoomTo(zoom / 1.3);
let pinch = 0; const span = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
canvas.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = span(e) / zoom; }, { passive: true });
canvas.addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch) { e.preventDefault(); zoom = clamp(span(e) / pinch, .7, 3); const w = where(); place(w.az, w.el, distance(), fit.y); dirty = 2; } }, { passive: false });
canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * .01), .7, 3); fly = null; const w = where(); place(w.az, w.el, distance(), fit.y); dirty = 2; }, { passive: false });
canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!d) return; e.preventDefault(); const w = where(); fly = null; place(w.az + d[0], clamp(w.el + d[1], .02, 1.2), w.d, w.y); dirty = 2; });
function shot(w = 2400, h = 1600) { // clean image of the current view, centred, without the interface
  const pr = R.getPixelRatio(), z = area(), keep = where(), f = Math.tan(cam.fov * Math.PI / 360); cam.clearViewOffset(); cam.aspect = w / h; cam.updateProjectionMatrix(); R.setPixelRatio(1); R.setSize(w, h, false);
  place(keep.az, keep.el, (Math.max(fit.h / 2 / f, fit.w / 2 / f / (w / h)) * 1.28 + fit.d / 2) / zoom, keep.y); R.render(scene, cam);
  const p = new Promise(r => canvas.toBlob(r, 'image/png')); place(keep.az, keep.el, keep.d, keep.y); R.setPixelRatio(pr); resize(); return p;
}
const say = t => { const e = $('#say'); e.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => e.textContent = '', 2600); };
$('#save').onclick = async () => { const b = await shot(), a = document.createElement('a'), D = DIRS[S.dir]; a.href = URL.createObjectURL(b); a.download = `aurakiya-${D.models.find(o => o.id === S.model).name}-${S.layout === 'one' ? S.size : S.layout}.png`.toLowerCase(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('Image saved'); };
$('#link').onclick = async () => { try { await navigator.clipboard.writeText(location.href); say('Link to this option copied'); } catch (e) { say('Copy the link from the address bar'); } };

new ResizeObserver(resize).observe(stage); new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = 3; }).observe(stage);
canvas.addEventListener('webglcontextrestored', () => { for (const k in envs) delete envs[k]; setScene(); });
valid(); setScene(); resize(); if (S.view === 'swap') playing = !REDUCED;
arrange(true).then(() => { ui.dims(); resize(); go(true); requestAnimationFrame(tick); });
addEventListener('hashchange', () => { Object.assign(S, fromHash()); playing = S.view === 'swap' && !REDUCED; swapT = 0; cur = null; valid(); setScene(); arrange(true).then(() => ui.dims()); }); // a link opened in the same tab
window.studio = { S, frame, shot, set: async o => { Object.assign(S, o); setScene(); cur = null; await arrange(true); ui.dims(); go(true); frame(.016); }, seek: t => { swapT = t; playing = false; swapUi(); dirty = 3; } };
