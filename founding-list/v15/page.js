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

  /* ── 30 seconds: the clock, the line and the three steps follow the scroll ── */
  const how = document.getElementById('how');
  if (how && !calm) {
    const d1 = document.getElementById('d1'), d0 = document.getElementById('d0'), steps = [...how.querySelectorAll('.steps li')]; let was = -1;
    const run = () => {
      const r = how.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const p = clamp((innerHeight * .72 - r.top) / Math.min(r.height * .8, innerHeight * .62), 0, 1), n = Math.round(p * 30);
      if (p === was) return; was = p;
      how.style.setProperty('--p', p.toFixed(3)); d1.textContent = n / 10 | 0; d0.textContent = n % 10;
      steps.forEach((s, i) => s.style.setProperty('--o', clamp(p * 3.4 - i, 0, 1).toFixed(2)));
    };
    addEventListener('scroll', run, { passive: true }); run();
  }

  /* ── The light runs over the tape as the section scrolls by ── */
  const join = document.querySelector('.join');
  if (join && !calm) {
    const run = () => { const r = join.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) join.style.setProperty('--s', clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1).toFixed(3)); };
    addEventListener('scroll', run, { passive: true }); run();
  }

  /* ── Skin question on the thank-you page. The email stays in this tab's session storage so the answer can be added to the same
        Klaviyo profile (property skin_concern). Previews send nothing. privacy.html names it ── */
  const KEY = 'ak_who', keep = (v) => { try { if (v === undefined) return sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, v); } catch (e) {} return null; };
  document.querySelectorAll('[data-form]').forEach((f) => f.addEventListener('submit', () => { if (f.email.value.trim()) keep(f.email.value.trim()); }, true));
  const ask = document.getElementById('skin');
  if (ask) {
    const who = keep(), say = document.getElementById('skin-msg'), live = /(^|\.)aurakiya\.com$/.test(location.hostname) || location.hostname === 'aurakiya-ochre.vercel.app';
    ask.hidden = !who && live;
    ask.querySelectorAll('button').forEach((b) => b.addEventListener('click', async () => {
      const all = [...ask.querySelectorAll('button')]; all.forEach((x) => { x.disabled = true; x.setAttribute('aria-pressed', x === b); });
      let ok = !live;
      if (live) try {
        const r = await fetch('https://a.klaviyo.com/client/profiles?company_id=VBwDm2', { method: 'POST', headers: { 'content-type': 'application/vnd.api+json', accept: 'application/vnd.api+json', revision: '2026-10-15' },
          body: JSON.stringify({ data: { type: 'profile', attributes: { email: who, properties: { skin_concern: b.textContent } } } }) });
        ok = r.ok;
      } catch (e) {}
      say.hidden = false; say.textContent = ok ? 'Got it. Thank you.' : 'That didn’t save. Try again.';
      if (!ok) all.forEach((x) => { x.disabled = false; x.setAttribute('aria-pressed', 'false'); });
    }));
  }

  /* ── VIP step on the thank-you page: a design to look at. It stays hidden on the live addresses until terms and payments are agreed ── */
  const vip = document.getElementById('vip');
  if (vip) {
    const live = /(^|\.)aurakiya\.com$/.test(location.hostname) || location.hostname === 'aurakiya-ochre.vercel.app';
    vip.hidden = live;
    document.getElementById('vip-go').onclick = () => { document.getElementById('vip-msg').hidden = false; };
  }
})();
