(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ── Bottle: copper dust gathers into it (dust.js), a four-second render of our own 3D model plays once, then the sharper still
        takes its place. No autoplay (low power mode), data saver or a slow connection: the still shows straight away, with the dust
        around it. Reduced motion or data saver: the still alone. ── */
  const box = document.getElementById('bottle');
  if (box) {
    const v = box.querySelector('video'); let air = null, over = false;
    const rest = () => { if (over) return; over = true; box.classList.add('done'); if (air) air.settle(); };
    if (calm || (navigator.connection && navigator.connection.saveData)) { v.removeAttribute('src'); v.load(); rest(); }
    else {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms, null));
      v.addEventListener('ended', rest); v.addEventListener('error', rest);
      Promise.race([window.dust(box.closest('.hero'), box, v).catch(() => null).then((d) => { air = d; if (d && over) d.settle(); return d; }), wait(2500)]).then((d) => d && d.gathered).then(() => {
        const late = setTimeout(() => { v.pause(); rest(); }, 3000);
        v.addEventListener('playing', () => { clearTimeout(late); box.classList.add('live'); }, { once: true });
        v.play().catch(rest);
      });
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
