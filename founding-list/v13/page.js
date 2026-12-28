(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ── Bottle. Frames of our own 3D model: 0-19 the room lights up as it turns in, 20-42 fully lit, 2 degrees apart.
        u20-u23 are the same as 20-23 with the name switched off, so it can flicker on. The still image is the fallback. ── */
  const box = document.getElementById('bottle');
  if (box) {
    const cv = box.querySelector('canvas'), still = () => box.classList.add('still');
    const saver = navigator.connection && navigator.connection.saveData;
    if (calm || saver || !cv.getContext) still();
    else {
      const big = box.clientHeight * 1.33 * Math.min(devicePixelRatio, 2) > 800;
      const dir = box.dataset.base + (big ? 'l/' : 's/'), REST = 23, FIRST = 20, LAST = 42, imgs = {};
      cv.width = big ? 640 : 440; cv.height = big ? 992 : 682;
      const c = cv.getContext('2d');
      const load = (n) => { const i = new Image(); i.src = dir + n + '.webp'; imgs[n] = i; return i.decode(); };
      const intro = []; for (let i = 0; i < 20; i++) intro.push(i); for (let i = FIRST; i <= REST; i++) intro.push('u' + i, i);
      const draw = (list) => { // blend neighbours, so few frames still look like a smooth turn
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'lighter';
        list.forEach(([n, a]) => { const i = imgs[n]; if (a > .003 && i && i.complete && i.naturalWidth) { c.globalAlpha = a; c.drawImage(i, 0, 0, cv.width, cv.height); } });
      };
      const at = (p, off) => { const a = Math.floor(p), f = p - a, nm = (n) => (off && n >= FIRST ? 'u' + n : n); return f < .01 ? [[nm(a), 1]] : [[nm(a), 1 - f], [nm(a + 1), f]]; };
      // the name catches: two short blinks, then steady
      const spark = (t) => (t < .07 ? t / .07 * .8 : t < .14 ? .8 - (t - .07) / .07 * .7 : t < .2 ? .1 : t < .27 ? .1 + (t - .2) / .07 * .8 : t < .36 ? .9 - (t - .27) / .09 * .55 : t < 1 ? .35 + .65 * Math.sin((t - .36) / .64 * Math.PI / 2) : 1);
      let pos = REST, want = REST, raf = 0, seen = true, full = false;
      const follow = () => {
        raf = 0; const d = want - pos; if (Math.abs(d) < .02) return;
        pos += d * .085; draw(at(pos)); if (seen) raf = requestAnimationFrame(follow);
      };
      const turn = (p) => { if (!full) return; want = clamp(p, FIRST, LAST); if (!raf && seen) raf = requestAnimationFrame(follow); };
      const free = () => {
        const rest = []; for (let i = REST + 1; i <= LAST; i++) rest.push(load(i));
        Promise.all(rest).then(() => {
          full = true;
          let drag = null, byHand = REST, from = 0;
          const scrolled = () => clamp(scrollY / innerHeight, 0, 1) * 15;
          addEventListener('scroll', () => { if (drag === null) turn(byHand + scrolled()); }, { passive: true });
          if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.querySelector('.hero').addEventListener('pointermove', (e) => { byHand = REST + 1 + (e.clientX / innerWidth - .35) * 20; turn(byHand + scrolled()); });
          else {
            box.addEventListener('pointerdown', (e) => { drag = e.clientX; from = want; });
            addEventListener('pointermove', (e) => { if (drag !== null) { byHand = from + (e.clientX - drag) / 9; turn(byHand); } });
            ['pointerup', 'pointercancel'].forEach((k) => addEventListener(k, () => { if (drag !== null) { byHand = clamp(want - scrolled(), FIRST, LAST); drag = null; } }));
          }
          new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) turn(want); }).observe(box);
        }).catch(() => {});
      };
      const slow = new Promise((_, no) => setTimeout(no, 5000));
      Promise.race([Promise.all(intro.map(load)), slow]).then(() => {
        box.classList.add('live'); let t0 = 0;
        const step = (now) => {
          t0 = t0 || now; const t = (now - t0) / 1000, TURN = 2.5, k = clamp(t / TURN, 0, 1);
          if (k < 1) draw(at(k < .8 ? k / .8 * 20 : 20 + (1 - (1 - (k - .8) / .2) ** 2) * 3, true));
          else { const s = spark((t - TURN - .12) / 1.1 > 0 ? (t - TURN - .12) / 1.1 : 0); draw([['u' + REST, 1 - s], [REST, s]]); if (s >= 1) { free(); return; } }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }).catch(still);
    }
  }

  /* ── The light runs over the metal as the section scrolls by ── */
  const join = document.querySelector('.join');
  if (join && !calm) {
    const run = () => { const r = join.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) join.style.setProperty('--s', clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1).toFixed(3)); };
    addEventListener('scroll', run, { passive: true }); run();
  }

  /* ── Film: plays silently once in view (its words are on screen), restarts with sound on a tap ── */
  const film = document.getElementById('film');
  if (film) {
    const v = film.querySelector('video'), hold = document.getElementById('hold'); let stopped = calm;
    const label = () => { hold.textContent = v.paused ? 'Play' : 'Pause'; };
    v.addEventListener('play', () => { hold.hidden = film.classList.contains('on'); label(); }); v.addEventListener('pause', label);
    hold.onclick = () => { stopped = !v.paused; if (v.paused) v.play(); else v.pause(); };
    document.getElementById('sound').onclick = () => { film.classList.add('on'); v.controls = true; v.muted = false; v.loop = false; v.currentTime = 0; v.play(); document.getElementById('sound').hidden = true; hold.hidden = true; v.focus(); };
    v.loop = true;
    if (!(navigator.connection && navigator.connection.saveData)) new IntersectionObserver((es) => {
      if (film.classList.contains('on')) { if (!es[0].isIntersecting) v.pause(); return; }
      if (es[0].isIntersecting && !stopped) v.play().catch(() => {}); else if (!v.paused) v.pause();
    }, { threshold: .45 }).observe(film);
  }

  /* ── VIP step on the thank-you page: a design to look at. It stays hidden on the live addresses until terms and payments are agreed ── */
  const vip = document.getElementById('vip');
  if (vip) {
    const live = /(^|\.)aurakiya\.com$/.test(location.hostname) || location.hostname === 'aurakiya-ochre.vercel.app';
    vip.hidden = live;
    document.getElementById('vip-go').onclick = () => { document.getElementById('vip-msg').hidden = false; };
  }
})();
