(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ── The light runs over the metal as the section scrolls by ── */
  const join = document.querySelector('.join');
  if (join && !calm) {
    const run = () => { const r = join.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) join.style.setProperty('--s', clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1).toFixed(3)); };
    addEventListener('scroll', run, { passive: true }); run();
  }

  /* ── VIP step on the thank-you page: a design to look at. It stays hidden on the live addresses until terms and payments are agreed ── */
  const vip = document.getElementById('vip');
  if (vip) {
    const live = /(^|\.)aurakiya\.com$/.test(location.hostname) || location.hostname === 'aurakiya-ochre.vercel.app';
    vip.hidden = live;
    document.getElementById('vip-go').onclick = () => { document.getElementById('vip-msg').hidden = false; };
  }
})();
