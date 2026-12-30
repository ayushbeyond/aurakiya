(() => {

  /* ── Smoke behind the bottle. The picture itself never moves: a small canvas over it lets the smoke already in the
        picture drift upward in slow motion, and adds a few soft wisps. The -smoke.webp maps say where (red: the picture's
        own smoke, green: new wisps). There is no loop point. Without WebGL, or with reduced motion, the still remains. ── */
  const scene = document.querySelector('.scene'), cv = document.querySelector('.smoke');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (scene && cv && !calm.matches) {
    const wide = matchMedia('(min-width:900px) and (min-aspect-ratio:1001/1000)');
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    const FS = `precision highp float;varying vec2 v;uniform sampler2D pic,map;uniform float t,asp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float psi(vec2 p){return n(p*3.2+vec2(0.,t*.045))+.5*n(p*7.+vec2(3.1,t*.07));}
void main(){
 vec2 q=vec2(v.x*asp,v.y);vec4 m=texture2D(map,v);vec3 c0=texture2D(pic,v).rgb;
 float e=.02,a=psi(q),dx=psi(q+vec2(e,0.))-a,dy=psi(q+vec2(0.,e))-a;
 vec2 f=vec2(dy,-dx)/e*.011+vec2(.004,-.048);f.x/=asp;
 vec3 s=vec3(0.);float w=0.;
 for(int i=0;i<3;i++){float k=fract(t/13.+float(i)/3.),g=sin(k*3.14159);g*=g;vec2 u=v-f*(k-.5)*1.5;float mm=texture2D(map,u).r;float ww=g*mm;s+=texture2D(pic,u).rgb*ww;w+=ww;}
 vec3 c=mix(c0,s/max(w,.001),m.r*smoothstep(.02,.25,w));
 vec2 r=vec2(q.x*3.1,q.y*2.3+t*.085);vec2 d=vec2(fb(r+vec2(0.,t*.03)),fb(r+vec2(5.2,1.3-t*.02)));
 float z=fb(r*1.15+d*2.3);z=smoothstep(.46,.9,z)*(.55+.45*fb(r*3.+d*3.));
 float al=m.g*z*.85;vec3 wisp=mix(vec3(.55,.33,.2),vec3(.72,.5,.36),z)*al;
 c=1.-(1.-c)*(1.-wisp);
 float A=clamp(max(m.r,smoothstep(0.,.12,m.g)),0.,1.);gl_FragColor=vec4(c*A,A);}`;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    let pr, ut, ua, raf = 0, seen = true, clock = 0, last = 0, ready = false, job = 0;
    const tex = (unit, img) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    };
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 40) return;                      // 24 pictures a second is plenty for slow smoke
      clock += Math.min(now - last, 66) / 1000; last = now;
      gl.uniform1f(ut, clock); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const run = () => { const go = ready && seen && !document.hidden && !calm.matches; if (go && !raf) { last = performance.now() - 40; raf = requestAnimationFrame(draw); } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; } cv.classList.toggle('on', ready && !calm.matches); };
    const fit = async () => {
      const k = wide.matches ? 'wide' : 'tall', me = ++job; ready = false; run();
      try {
        const [p, m] = await Promise.all([load(k + '.webp'), load(k + '-smoke.webp')]);
        if (me !== job) return;
        const [w, hh] = wide.matches ? [960, 540] : [560, 701];
        cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh);
        tex(0, p); tex(1, m); gl.uniform1f(ua, w / hh); ready = true; run();
      } catch (_) { /* the still picture stays */ }
    };
    if (gl) {
      pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        ut = gl.getUniformLocation(pr, 't'); ua = gl.getUniformLocation(pr, 'asp');
        gl.uniform1i(gl.getUniformLocation(pr, 'pic'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'map'), 1);
        new IntersectionObserver((es) => { seen = es[0].isIntersecting; run(); }).observe(scene);
        document.addEventListener('visibilitychange', run); calm.addEventListener('change', run);
        cv.addEventListener('webglcontextlost', () => { ready = false; run(); });
        wide.addEventListener('change', fit); addEventListener('load', fit, { once: true }); if (document.readyState === 'complete') fit();
      } else console.warn('smoke off', gl.getProgramInfoLog(pr));
    }
  }

  /* ── The glint on each glass panel's top edge follows how far the panel has come up the screen ── */
  const glass = [...document.querySelectorAll('.glass')];
  if (glass.length && !calm.matches) {
    let due = 0;
    const glint = () => { due = 0; const H = innerHeight; for (const g of glass) { const r = g.getBoundingClientRect(); if (r.bottom > -80 && r.top < H + 80) g.style.setProperty('--x', (108 - 116 * Math.max(0, Math.min(1, (r.top + r.height * .3) / H))).toFixed(1) + '%'); } };
    const ask = () => { if (!due) due = requestAnimationFrame(glint); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); glint();
  }

  /* ── VIP step on the thank-you page: a design to look at. It stays hidden on the live addresses until terms and payments are agreed ── */
  const vip = document.getElementById('vip');
  if (vip) {
    const live = /(^|\.)aurakiya\.com$/.test(location.hostname) || location.hostname === 'aurakiya-ochre.vercel.app';
    vip.hidden = live;
    document.getElementById('vip-go').onclick = () => { document.getElementById('vip-msg').hidden = false; };
  }
})();
