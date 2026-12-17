// AURAKIYA Founding Member Card — reusable 3D card (built from Ayush's brushed-copper card studio).
// Build:  npx esbuild js/founders-card.src.js --bundle --minify --format=esm --outfile=js/founders-card.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, ShapeGeometry,
  MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, Color, PMREMGenerator, CanvasTexture,
  DirectionalLight, ACESFilmicToneMapping, SRGBColorSpace, MathUtils
} from 'three';

const P = {
  outerA: 'M 285 306 L 418 492 L 372 492 L 285 370 L 198 492 L 152 492 Z',
  ridge: 'M 206 492 L 241 446 L 253 459 L 269 440 L 282 454 L 308 416 L 370 492 L 357 492 L 310 441 L 305 455 L 298 448 L 283 473 L 269 462 L 253 474 L 241 464 L 213 492 Z',
  U: 'M 404 353 L 441 353 L 441 422 A 40.5 35 0 0 0 522 422 L 522 353 L 559 353 L 559 422 A 77.5 70 0 0 1 404 422 Z',
  R: 'M 578 353 L 678 353 A 44 44 0 0 1 684.5 440.5 L 736 492 L 696 492 L 646 441 L 615 441 L 615 492 L 578 492 Z M 615 381 L 674 381 A 15.5 15.5 0 0 1 674 412 L 615 412 Z',
  RBar: 'M 622 446 L 634 446 L 680 492 L 668 492 Z',
  A2: 'M 806 353 L 842 353 L 914 492 L 874 492 L 859 462 L 789 462 L 774 492 L 734 492 Z M 824 387 L 846 434 L 802 434 Z',
  K: 'M 922 353 L 959 353 L 959 409 L 1026 353 L 1076 353 L 993 421 L 1082 492 L 1030 492 L 969 441 L 959 449 L 959 492 L 922 492 Z',
  I: 'M 1089 353 L 1126 353 L 1126 492 L 1089 492 Z',
  Y: 'M 1134 353 L 1178 353 L 1225 411 L 1272 353 L 1316 353 L 1244 438 L 1244 492 L 1206 492 L 1206 438 Z',
  A3: 'M 1340 353 L 1376 353 L 1448 492 L 1408 492 L 1393 462 L 1323 462 L 1308 492 L 1268 492 Z M 1358 387 L 1380 434 L 1336 434 Z',
  regR: 'M 1446 346 L 1456.8 346 A 7.2 7.2 0 0 1 1459.4 359.8 L 1465.2 370 L 1459.8 370 L 1454.6 360.5 L 1450.8 360.5 L 1450.8 370 L 1446 370 Z M 1450.8 350.2 L 1456.2 350.2 A 3.1 3.1 0 0 1 1456.2 356.4 L 1450.8 356.4 Z'
};

// Finishes. ember = backlit orange (V1). copper = muted brushed copper (V2).
const FINISHES = {
  ember:  { base: '#E2632A', edge: '#FF9A62', etch: 'dark',  metalness: 0.55, roughness: 0.42, clearcoat: 0.55, glow: '#FF6D29', tone: 1.0, env: 1.25 },
  bronze: { base: '#4A3828', edge: '#7E6449', etch: 'bone', metalness: 0.8, roughness: 0.62, clearcoat: 0.0, glow: '#6B513A', tone: 1.16, env: 1.6, patina: true },
  aged:   { base: '#583320', edge: '#8A5634', etch: 'bone', metalness: 0.74, roughness: 0.52, clearcoat: 0.0, glow: '#8A4E2B', tone: 1.14, env: 1.65, patina: true },
  copper: { base: '#C08458', edge: '#E3B48E', etch: 'light', metalness: 0.9, roughness: 0.3, clearcoat: 0.12, glow: '#D8A27A', tone: 1.22, env: 2.1 }
};
const ETCH = {
  light: { ink: '#F4ECE2', soft: 'rgba(244,236,226,0.62)', faint: 'rgba(244,236,226,0.38)', rough: '#DADADA', bump: '#9A9A9A', dot: 'rgba(10,8,6,0.62)' },
  bone:  { ink: '#E6D8C0', soft: 'rgba(230,216,192,0.7)', faint: 'rgba(230,216,192,0.44)', rough: '#E2E2E2', bump: '#9C9C9C', dot: 'rgba(8,6,4,0.55)' },
  dark:  { ink: '#2A0E04', soft: 'rgba(42,14,4,0.72)',     faint: 'rgba(42,14,4,0.46)',     rough: '#C8C8C8', bump: '#6A6A6A', dot: 'rgba(40,10,0,0.42)' }
};
let DISPLAY = "'Archivo', 'Helvetica Neue', Arial, sans-serif";
let EXPANDED = true, BOLD = 700, LIGHT = 300, SHOW_REG = true;

function brushed(w, h) {
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rc = mk(), bc = mk(), r = rc.getContext('2d'), b = bc.getContext('2d');
  for (let y = 0; y < h; y++) {
    const rv = Math.max(80, Math.min(180, Math.round(122 + Math.sin(y * 0.14) * 5 + (Math.random() - 0.5) * 28)));
    r.fillStyle = `rgb(${rv},${rv},${rv})`; r.fillRect(0, y, w, 1);
    const bv = Math.max(86, Math.min(174, Math.round(128 + (Math.random() - 0.5) * 44)));
    b.fillStyle = `rgb(${bv},${bv},${bv})`; b.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < w * 1.8; i++) {
    const x = Math.random() * w, y = Math.random() * h, len = 160 + Math.random() * 600;
    const v = 96 + (Math.random() * 90 | 0); r.fillStyle = `rgba(${v},${v},${v},0.14)`; r.fillRect(x, y, len, 0.8 + Math.random() * 0.7);
    const u = 92 + (Math.random() * 76 | 0); b.fillStyle = `rgba(${u},${u},${u},0.15)`; b.fillRect(x, y, len, 0.7 + Math.random() * 0.6);
  }
  return { rc, bc };
}

function tracked(ctx, text, x, y, track, align = 'left') {
  const ch = [...text], ws = ch.map((c) => ctx.measureText(c).width);
  const total = ws.reduce((a, b) => a + b, 0) + track * Math.max(0, ch.length - 1);
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  ch.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + track; });
  return total;
}
function setFont(ctx, weight, size) {
  ctx.font = `${weight} ${size}px ${DISPLAY}`;
  if ('fontStretch' in ctx) ctx.fontStretch = EXPANDED ? 'expanded' : 'normal';
}
function wordmark(ctx, x, y, width, col) {
  const s = width / (1480 - 152);
  ctx.save(); ctx.translate(x - 152 * s, y - 306 * s); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col;
  ['outerA', 'ridge', 'U', 'RBar', 'K', 'I', 'Y'].forEach((k) => ctx.fill(new Path2D(P[k])));
  ['R', 'A2', 'A3'].forEach((k) => ctx.fill(new Path2D(P[k]), 'evenodd'));
  if (SHOW_REG) { ctx.fill(new Path2D(P.regR), 'evenodd'); ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(1455, 358, 22.5, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
function mark(ctx, x, y, width, col) {
  const s = width / (418 - 152);
  ctx.save(); ctx.translate(x - 152 * s, y - 306 * s); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fill(new Path2D(P.outerA)); ctx.fill(new Path2D(P.ridge)); ctx.restore();
}

function faceTextures(side, fin, status, base, W, H, aniso, member) {
  const f = FINISHES[fin], e = ETCH[f.etch];
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cc = mk(), rc = mk(), bc = mk(), c = cc.getContext('2d'), r = rc.getContext('2d'), b = bc.getContext('2d');
  c.fillStyle = f.base; c.fillRect(0, 0, W, H);
  r.drawImage(base.rc, 0, 0, W, H); b.drawImage(base.bc, 0, 0, W, H);
  // natural tonal falloff (ref: backlit acrylic / brushed steel)
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(255,248,240,0.14)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (f.patina) { // aged bronze: soft dark patina clouds + worn highlights
    for (let i = 0; i < 46; i++) {
      const x = Math.random() * W, y = Math.random() * H, rad = (40 + Math.random() * 180) * (W / 2048);
      const pg = c.createRadialGradient(x, y, 0, x, y, rad);
      const dark = Math.random() < 0.65;
      pg.addColorStop(0, dark ? 'rgba(18,14,10,0.08)' : 'rgba(196,160,118,0.05)'); pg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = pg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }
  const k = W / 2048, pad = 136 * k;

  const draw = (ctx, ink, soft, faint, pass) => {
    ctx.textBaseline = 'middle';
    if (side === 'front' && member) {
      // Personalised founder card: AURAKIYA / FOUNDERS' CLUB / NAME / MEMBER Nº / EDITION 001
      const px0 = W * 0.74, step = 38 * k, rad = 8 * k;
      for (let y = 70 * k; y < H - 60 * k; y += step) for (let x = px0; x < W - 54 * k; x += step) {
        ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, (x - px0) / (W * 0.08));
        ctx.fillStyle = pass === 'color' ? e.dot : pass === 'rough' ? '#F0F0F0' : '#2A2A2A';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      wordmark(ctx, pad, 120 * k, 430 * k, ink);
      setFont(ctx, 600, 30 * k); ctx.fillStyle = faint; tracked(ctx, 'FOUNDERS’ CLUB', pad, 300 * k, 9 * k);
      // name, shrunk to fit the free width
      const name = (member.name || 'FOUNDING MEMBER').toUpperCase(), maxW = px0 - pad - 60 * k;
      let size = 118 * k; setFont(ctx, BOLD, size);
      while (size > 52 * k && tracked({ measureText: (t) => ctx.measureText(t), fillText() {} }, name, 0, 0, -1 * k) > maxW) { size -= 4 * k; setFont(ctx, BOLD, size); }
      ctx.fillStyle = ink; tracked(ctx, name, pad, H * 0.52, -1 * k);
      setFont(ctx, LIGHT, 66 * k); ctx.fillStyle = soft;
      tracked(ctx, `MEMBER Nº ${member.number || '————'}`, pad, H * 0.52 + 118 * k, 3 * k);
      setFont(ctx, 600, 32 * k); ctx.fillStyle = soft; const sw = tracked(ctx, 'EDITION 001', pad, H - 128 * k, 8 * k);
      ctx.fillStyle = faint; tracked(ctx, '·  ' + status.toUpperCase(), pad + sw + 30 * k, H - 128 * k, 8 * k);
    } else if (side === 'front') {
      // Perforated panel (FoundersCard): right third, dot grid that fades in toward the type
      const px0 = W * 0.665, step = 38 * k, rad = 9.5 * k;
      for (let y = 70 * k; y < H - 60 * k; y += step) {
        for (let x = px0; x < W - 54 * k; x += step) {
          const t = Math.min(1, (x - px0) / (W * 0.08));
          ctx.globalAlpha = 0.35 + 0.65 * t;
          ctx.fillStyle = pass === 'color' ? e.dot : pass === 'rough' ? '#F0F0F0' : '#2A2A2A';
          ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      wordmark(ctx, pad, 120 * k, 430 * k, ink);
      // FOUNDING (bold) / MEMBER (light) — FoundersCard + Pocket stacking
      setFont(ctx, BOLD, 150 * k); ctx.fillStyle = ink; tracked(ctx, 'FOUNDING', pad, H * 0.53, -2 * k);
      setFont(ctx, LIGHT, 150 * k); ctx.fillStyle = ink; tracked(ctx, 'MEMBER', pad, H * 0.53 + 150 * k, -2 * k);
      // bottom line: live status · edition
      setFont(ctx, 600, 34 * k); ctx.fillStyle = soft;
      const sw = tracked(ctx, status.toUpperCase(), pad, H - 128 * k, 7 * k);
      ctx.fillStyle = faint; tracked(ctx, '·  EDITION 001  ·  2026', pad + sw + 34 * k, H - 128 * k, 7 * k);
    } else {
      setFont(ctx, 500, 28 * k); ctx.fillStyle = faint;
      tracked(ctx, 'MEN’S SKINCARE', pad, 104 * k, 8 * k); tracked(ctx, 'FOUNDERS’ CLUB', W - pad, 104 * k, 8 * k, 'right');
      // magnetic band
      ctx.fillStyle = pass === 'color' ? '#121010' : pass === 'rough' ? '#B4B4B4' : '#7A7A7A';
      ctx.fillRect(0, 180 * k, W, 220 * k);
      // big thin brand line (Pocket "Community")
      setFont(ctx, LIGHT, 112 * k); ctx.fillStyle = soft; tracked(ctx, 'STRENGTH', pad, 560 * k, -1 * k);
      setFont(ctx, BOLD, 112 * k); ctx.fillStyle = ink; tracked(ctx, 'DESERVES CARE.', pad, 690 * k, -1 * k);
      setFont(ctx, 500, 28 * k); ctx.fillStyle = faint;
      tracked(ctx, 'This card recognises a founding member of AURAKIYA.', pad, H - 150 * k, 2 * k);
      mark(ctx, W - pad - 150 * k, H - 300 * k, 150 * k, ink);
      setFont(ctx, BOLD, 30 * k); ctx.fillStyle = ink;
      tracked(ctx, 'MEMBER', W - pad, H - 150 * k, 4 * k, 'right'); tracked(ctx, 'CARD', W - pad, H - 112 * k, 4 * k, 'right');
    }
  };
  draw(c, e.ink, e.soft, e.faint, 'color');
  draw(r, e.rough, e.rough, e.rough, 'rough');
  draw(b, e.bump, e.bump, e.bump, 'bump');
  const t = (cv, srgb) => { const x = new CanvasTexture(cv); if (srgb) x.colorSpace = SRGBColorSpace; x.anisotropy = aniso; return x; };
  return { map: t(cc, true), roughnessMap: t(rc), bumpMap: t(bc) };
}

function applyType(opts) {
  if (opts.font === 'montserrat') { DISPLAY = "'Montserrat', 'Helvetica Neue', Arial, sans-serif"; EXPANDED = false; BOLD = 800; LIGHT = 400; }
  if (opts.reg === false) SHOW_REG = false;
}
async function loadFonts() {
  const fam = DISPLAY.split(',')[0].replace(/'/g, '');
  try { await Promise.all([`${BOLD} 150px ${fam}`, `${LIGHT} 150px ${fam}`, `600 34px ${fam}`, `500 28px ${fam}`].map((f) => document.fonts.load(f))); } catch (e) {}
}

// Flat, high-res PNG of the personalised card front (for "Save your card" and sharing).
export async function renderCardImage(member, opts = {}) {
  applyType(opts); await loadFonts();
  const fin = FINISHES[opts.finish] ? opts.finish : 'aged';
  const TW = 2048, TH = Math.round(2048 / 1.586);
  const base = brushed(TW, TH / 2 | 0);
  const tex = faceTextures('front', fin, member.status || 'Founding member', base, TW, TH, 1, member);
  const out = document.createElement('canvas'); out.width = TW; out.height = TH;
  const c = out.getContext('2d'), rad = 0.04 * TW;
  c.beginPath(); c.roundRect(0, 0, TW, TH, rad); c.clip();
  c.drawImage(tex.map.image, 0, 0);
  c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.55; c.drawImage(base.rc, 0, 0, TW, TH);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  const g = c.createLinearGradient(0, 0, TW, TH); g.addColorStop(0, 'rgba(255,240,220,0.10)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
  c.fillStyle = g; c.fillRect(0, 0, TW, TH);
  [tex.map, tex.roughnessMap, tex.bumpMap].forEach((t) => t.dispose());
  return out.toDataURL('image/png');
}

function roundedRect(w, h, rad) {
  const hw = w / 2, hh = h / 2, s = new Shape();
  s.moveTo(-hw + rad, -hh); s.lineTo(hw - rad, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad); s.quadraticCurveTo(hw, hh, hw - rad, hh); s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad); s.lineTo(-hw, -hh + rad); s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

export async function mountFoundersCard(container, opts = {}) {
  const fin = FINISHES[opts.finish] ? opts.finish : 'copper';
  applyType(opts);
  let status = opts.status || 'Awaiting entry';
  let member = opts.member ? { ...opts.member } : null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 768px)').matches;
  await loadFonts();

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = FINISHES[fin].tone; renderer.outputColorSpace = SRGBColorSpace;
  const canvas = renderer.domElement; canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;';
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 40); camera.position.set(0, 0, 5.75);

  // neutral photographic studio + a warm back glow for the backlit look
  const pmrem = new PMREMGenerator(renderer), env = new Scene(); env.background = new Color(0x050505);
  const panel = (hex, i, pos, sc) => { const m = new Mesh(new PlaneGeometry(sc[0], sc[1]), new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(i), side: 2 })); m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m); };
  panel('#FFF8F0', 3.4, [-6.5, 4.2, 5.5], [11, 4.2]); panel('#FFF8F0', 2.6, [7.2, -2.5, 4.8], [9, 3.6]);
  panel('#FFFDF9', 4.0, [0.5, 7.2, -3.5], [14, 1.4]); panel('#FFF4EA', 2.4, [0, 2.5, 7], [10, 3]); panel(FINISHES[fin].glow, 2.6, [-7.5, -1, -3], [2.2, 10]);
  panel('#030303', 1, [0, -6.5, 4], [14, 6]); panel('#040404', 1, [0, 0, 8.5], [8, 8]);
  const envTex = pmrem.fromScene(env, 0.04).texture; scene.environment = envTex; pmrem.dispose();
  const key = new DirectionalLight(0xFFF8F0, 2.2); key.position.set(-4, 3.5, 5.5);
  const fill = new DirectionalLight(0xF5EFE8, 0.95); fill.position.set(4.5, -2, 4);
  const rim = new DirectionalLight(new Color(FINISHES[fin].glow), 1.6); rim.position.set(2, 4.5, -5);
  scene.add(key, fill, rim);

  // ISO ID-1 card
  const W = 3.424, H = 2.159, R = 0.135, depth = 0.02, bev = 0.0055, frontZ = depth / 2 + bev;
  const bodyGeo = new ExtrudeGeometry(roundedRect(W, H, R), { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 32 });
  bodyGeo.translate(0, 0, -depth / 2); bodyGeo.computeVertexNormals();
  const faceGeo = new ShapeGeometry(roundedRect(W - 0.004, H - 0.004, R - 0.002), 32);
  const uv = faceGeo.attributes.uv, pos = faceGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  const f = FINISHES[fin];
  const core = new MeshPhysicalMaterial({ color: f.base, metalness: f.metalness, roughness: f.roughness, envMapIntensity: f.env });
  const edge = new MeshPhysicalMaterial({ color: f.edge, metalness: 0.98, roughness: 0.16, clearcoat: 0.3, clearcoatRoughness: 0.12, envMapIntensity: 1.5 });
  const faceMat = () => new MeshPhysicalMaterial({ metalness: f.metalness, roughness: f.roughness, anisotropy: 0.85, bumpScale: 0.002, clearcoat: f.clearcoat, clearcoatRoughness: 0.24, envMapIntensity: f.env, polygonOffset: true, polygonOffsetFactor: -1 });
  const frontMat = faceMat(), backMat = faceMat();
  if (fin === 'ember') { frontMat.emissive = new Color(f.glow); frontMat.emissiveIntensity = 0.08; backMat.emissive = new Color(f.glow); backMat.emissiveIntensity = 0.06; }
  const card = new Group(); scene.add(card);
  card.add(new Mesh(bodyGeo, [core, edge]));
  const front = new Mesh(faceGeo, frontMat); front.position.z = frontZ + 0.0003; card.add(front);
  const back = new Mesh(faceGeo, backMat); back.rotation.y = Math.PI; back.position.z = -frontZ - 0.0003; card.add(back);

  const TW = small ? 1280 : 2048, TH = Math.round(TW * 1290 / 2048);
  const base = brushed(TW, TH / 2 | 0), aniso = renderer.capabilities.getMaxAnisotropy();
  let ft = null, bt = null;
  const dispose = (s) => s && Object.values(s).forEach((t) => t.dispose());
  function paint() {
    dispose(ft); dispose(bt);
    ft = faceTextures('front', fin, status, base, TW, TH, aniso, member); bt = faceTextures('back', fin, status, base, TW, TH, aniso, member);
    Object.assign(frontMat, ft); Object.assign(backMat, bt); frontMat.needsUpdate = backMat.needsUpdate = true;
  }
  paint();

  // sizing
  function size() {
    const w = Math.max(container.clientWidth, 1), h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const vFov = MathUtils.degToRad(camera.fov), need = 2.7 / (2 * Math.tan(vFov / 2)), needW = 4.25 / (2 * Math.tan(vFov / 2) * camera.aspect);
    camera.position.z = Math.max(need, needW); camera.updateProjectionMatrix();
    if (reduce) render(performance.now());
  }

  // interaction: hover tilt, horizontal drag to turn, tap to flip
  let hx = 0, hy = 0, sx = 0, sy = 0, rotY = Math.PI, targetY = 0, dragging = false, moved = false, x0 = 0, y0 = 0;
  let introStart = -1, spin = 0, visible = true, raf = 0, lastT = 0;
  const onDown = (e) => { dragging = true; moved = false; x0 = e.clientX; y0 = e.clientY; canvas.style.cursor = 'grabbing'; };
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    if (r.width) {
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      // only respond when the pointer is on or near the card; elsewhere it settles back to rest
      const near = Math.abs(nx) < 1.35 && Math.abs(ny) < 1.5;
      hx = near ? MathUtils.clamp(nx, -1, 1) : 0; hy = near ? MathUtils.clamp(ny, -1, 1) : 0;
    }
    if (!dragging) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
    if (Math.abs(dx) >= Math.abs(dy)) { targetY += dx * 0.0085; x0 = e.clientX; y0 = e.clientY; }
  };
  const onUp = () => { if (dragging && !moved) targetY += Math.PI; dragging = false; canvas.style.cursor = 'grab'; if (reduce) render(performance.now()); };
  const onLeave = () => { hx = 0; hy = 0; };
  canvas.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);

  function render(now) {
    const t = now / 1000, dt = Math.min(0.05, lastT ? t - lastT : 0.016); lastT = t;
    if (reduce) { rotY = targetY; card.rotation.set(0.06, -0.18 + rotY, 0); renderer.render(scene, camera); return; }
    if (introStart < 0) introStart = t;
    const p = Math.min(1, (t - introStart) / 1.9), ease = 1 - Math.pow(1 - p, 4);
    sx += (hx - sx) * 0.06; sy += (hy - sy) * 0.06;
    rotY += (targetY - rotY) * (p < 1 ? 0.03 + 0.05 * ease : 0.08);
    spin *= Math.pow(0.04, dt);
    // scroll-linked lean: card tips slightly as its section passes through the viewport
    const rr = container.getBoundingClientRect(), lean = MathUtils.clamp((rr.top + rr.height / 2 - innerHeight / 2) / innerHeight, -1, 1);
    card.rotation.y = -0.18 + rotY + sx * 0.24 + spin;
    card.rotation.x = 0.06 + sy * 0.16 + lean * 0.22 + (1 - ease) * 0.5;
    card.position.y = Math.sin(t * 0.9) * 0.025 - (1 - ease) * 0.35;
    card.scale.setScalar(0.9 + 0.1 * ease);
    key.position.x = -3.8 + sx * 2.4; key.position.y = 3.2 - sy * 1.4;
    renderer.render(scene, camera);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const step = (now) => { if (!visible || document.hidden) return; render(now); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const ro = new ResizeObserver(size); ro.observe(container); size();
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !reduce) loop(); }, { threshold: 0.02 });
  io.observe(container);
  const onVis = () => { if (!document.hidden && !reduce) loop(); };
  document.addEventListener('visibilitychange', onVis);
  if (reduce) { targetY = 0; render(performance.now()); }
  container.classList.add('is-3d');

  return {
    setStatus(text) { status = String(text || status); paint(); if (reduce) render(performance.now()); },
    setMember(m) { member = { ...(member || {}), ...m }; if (m.status) status = m.status; paint(); if (reduce) render(performance.now()); },
    celebrate() { spin += Math.PI * 2; targetY = Math.round(targetY / (Math.PI * 2)) * Math.PI * 2; },
    flip() { targetY += Math.PI; },
    renderNow() { render(performance.now()); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp);
      dispose(ft); dispose(bt); envTex.dispose(); bodyGeo.dispose(); faceGeo.dispose(); renderer.dispose(); canvas.remove(); container.classList.remove('is-3d');
    }
  };
}
