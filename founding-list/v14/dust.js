/* Copper dust in the first screen. 7,520 points sit on the surface of our own bottle model (points.bin). They drift in, gather
   into the bottle, turn with the film while its light comes up, then let go and rise slowly around it. Near a pointer they warm up.
   Plain WebGL, no library. It stops while the first screen is out of view or the tab is hidden, and draws at half rate once settled.
   window.dust(hero, bottle, video) resolves with { gathered, settle } or null where WebGL is missing. */
window.dust = async (hero, bottle, video) => {
  const cv = document.createElement('canvas'); cv.className = 'dust'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const res = await fetch('points.bin'); if (!res.ok) return null;
  const raw = await res.arrayBuffer(), N = raw.byteLength / 10 | 0, from = new DataView(raw), SIZE = 32;
  const data = new ArrayBuffer(N * SIZE), to = new DataView(data);
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 3; k++) { to.setFloat32(i * SIZE + k * 4, from.getInt16(i * 10 + k * 2, true) / 1000, true); to.setInt8(i * SIZE + 12 + k, from.getInt8(i * 10 + 6 + k)); }
    to.setInt8(i * SIZE + 15, from.getInt8(i * 10 + 9));
    for (let k = 0; k < 4; k++) to.setFloat32(i * SIZE + 16 + k * 4, Math.random(), true);
  }
  const VS = `
attribute vec3 aPos; attribute vec4 aNrm, aSeed;
uniform vec2 uRes, uTurn, uCap, uPtr; uniform vec3 uFrame;
uniform float uTime, uIn, uOut, uGlow, uDpr, uPtrOn, uLift, uShow, uSpread;
varying float vA, vWarm;
vec2 spin(vec2 p, vec2 r) { return vec2(p.x * r.y - p.y * r.x, p.x * r.x + p.y * r.y); }
float ease(float x) { x = clamp(x, 0., 1.); return x * x * x * (x * (6. * x - 15.) + 10.); }
void main() {
  // the point on the bottle, seen by the camera the film was made with
  vec3 p = aPos, n = aNrm.xyz;
  if (abs(aNrm.w - 1.) < .1) { p.xy = spin(p.xy, uCap); n.xy = spin(n.xy, uCap); p.z += uLift; }
  p.xy = spin(p.xy, uTurn); n.xy = spin(n.xy, uTurn);
  vec3 e = p - vec3(0., -33., 12.5);
  float d = dot(e, vec3(0., .99377, -.11142));
  vec2 b = uFrame.xy + (vec2(e.x, -dot(e, vec3(0., .11142, .99377))) / d * 2.16667 - vec2(.06, .258)) * uFrame.z;
  float face = .06 + .94 * smoothstep(-.02, .3, -dot(n, normalize(e)));
  // loose dust: most of it stays around the bottle, and it rises
  float life = fract(aSeed.y + uTime * (.012 + .02 * aSeed.w));
  float wide = step(.62, aSeed.z);
  float side = (aSeed.x + fract(aSeed.x * 7.13) + fract(aSeed.x * 31.7)) / 1.5 - 1.;
  vec2 f = vec2(mix(uFrame.x + (side * uSpread - .06) * uFrame.z, aSeed.x * uRes.x, wide), mix(uFrame.y + uFrame.z * (.52 - 1.04 * life), uRes.y * (1.04 - 1.08 * life), wide));
  f += vec2(sin(uTime * .21 + aSeed.w * 40.), cos(uTime * .17 + aSeed.z * 40.)) * 14.;
  float loose = sin(life * 3.14159) * (.25 + .75 * aSeed.w);
  // gather, hold, let go: each point in its own time, along a curved way
  float k = ease(uIn * 1.5 - aSeed.w * .5) * (1. - ease(uOut * 1.6 - aSeed.z * .6)), arc = sin(k * 3.14159);
  vec2 q = mix(f, b, k), w = q * .0052 + aSeed.xy * .6;
  q += arc * uFrame.z * .07 * vec2(sin(w.y * 2.3 + uTime * .7 + aSeed.z * 5.), cos(w.x * 2.1 - uTime * .6 + aSeed.x * 5.));
  float near = uPtrOn * smoothstep(150., 0., distance(q, uPtr));
  vec2 c = abs(f - uFrame.xy - vec2(-.055, .02) * uFrame.z) / uFrame.z;
  float clear = smoothstep(.14, .21, c.x) + smoothstep(.32, .38, c.y); // hardly any passes in front of the bottle
  float kept = mix(1., step(.62, aSeed.x * .5 + aSeed.w * .5) * (.08 + .92 * min(clear, 1.)), ease(uOut)); // about a quarter stays in the air
  vA = uShow * mix(loose * .55 * kept, face * uGlow * (.45 + .55 * aSeed.w), k) * (1. + near * .9);
  vWarm = clamp(max(near, max(arc * .6, step(1.5, aNrm.w) * k)) + .35 * aSeed.z, 0., 1.);
  gl_Position = vec4(q.x / uRes.x * 2. - 1., 1. - q.y / uRes.y * 2., 0., 1.);
  gl_PointSize = uDpr * (1.1 + 1.3 * aSeed.w * aSeed.w) * mix(1.15, 1., k) * clamp(uFrame.z / 620., .8, 1.35);
}`, FS = `
precision mediump float; varying float vA, vWarm;
void main() {
  float a = smoothstep(.5, .22, length(gl_PointCoord - .5)) * vA; if (a < .004) discard;
  gl_FragColor = vec4(mix(vec3(.93, .87, .78), vec3(1., .56, .27), vWarm) * a, a);
}`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(prog, o); });
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [['aPos', 3, gl.FLOAT, 0], ['aNrm', 4, gl.BYTE, 12], ['aSeed', 4, gl.FLOAT, 16]].forEach(([n, c, t, o]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, t, false, SIZE, o); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = new Proxy({}, { get: (m, k) => (k in m ? m[k] : (m[k] = gl.getUniformLocation(prog, k))) });

  const clamp = (v) => Math.min(1, Math.max(0, v)), ss = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
  const shot = bottle.querySelector('img'), GATHER = 1.7;
  let W = 0, H = 0, dpr = 1, t = 0, last = 0, raf = 0, seen = true, skip = false, state = 'in', out = 0, gone, px = 0, py = 0, on = 0, want = 0;
  hero.prepend(cv);
  const size = () => {
    const h = hero.getBoundingClientRect(), f = shot.getBoundingClientRect(); W = h.width; H = h.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uDpr, dpr); gl.uniform3f(u.uFrame, f.left - h.left + f.width / 2, f.top - h.top + f.height / 2, f.height); gl.uniform1f(u.uSpread, W < 900 ? .55 : .62);
  };
  const draw = (now) => {
    raf = seen && !document.hidden ? requestAnimationFrame(draw) : 0;
    if (state === 'air' && want === 0 && on < .01 && (skip = !skip)) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += dt;
    if (state === 'in' && t > GATHER) { state = 'film'; gone(); }
    // the film's own timeline: turn, cap, light
    const s = state === 'in' ? 0 : video.currentTime || 0, turn = (-62 + 78 * (1 - (1 - clamp(s / 3.9)) ** 2.3)) * Math.PI / 180, up = ss(s, 1.15, 2.15) * (1 - ss(s, 2.45, 3.4)), cap = up * 24 * Math.PI / 180;
    if (state !== 'in') out = Math.max(out, ss(s, 1.5, 4.1));
    if (state === 'air') out = Math.min(1, out + dt / 1.6);
    on += (want - on) * Math.min(1, dt * 5);
    gl.uniform1f(u.uTime, t); gl.uniform1f(u.uShow, clamp(t / .7)); gl.uniform1f(u.uIn, clamp(t / GATHER)); gl.uniform1f(u.uOut, out); gl.uniform1f(u.uGlow, 1.15 - .9 * ss(s, .5, 2));
    gl.uniform2f(u.uTurn, Math.sin(turn), Math.cos(turn)); gl.uniform2f(u.uCap, Math.sin(cap), Math.cos(cap)); gl.uniform1f(u.uLift, 2.3 * up);
    gl.uniform2f(u.uPtr, px, py); gl.uniform1f(u.uPtrOn, on);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  };
  const wake = () => { if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } };
  const move = (e) => { const h = hero.getBoundingClientRect(); px = e.clientX - h.left; py = e.clientY - h.top; want = 1; };
  hero.addEventListener('pointermove', move, { passive: true }); hero.addEventListener('pointerdown', move, { passive: true });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach((k) => hero.addEventListener(k, (e) => { if (k === 'pointerleave' || e.pointerType !== 'mouse') want = 0; }));
  new ResizeObserver(size).observe(hero); size();
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; wake(); }).observe(hero); document.addEventListener('visibilitychange', wake);
  cv.addEventListener('webglcontextlost', () => { seen = false; cv.remove(); if (gone) gone(); });
  const gathered = new Promise((r) => { gone = r; }); wake();
  return { gathered, settle: () => { state = 'air'; } };
};
