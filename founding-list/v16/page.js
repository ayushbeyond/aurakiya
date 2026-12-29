(() => {

  /* ── The light on the first screen rests while that screen is out of view ── */
  const scene = document.querySelector('.scene');
  if (scene) new IntersectionObserver((es) => scene.classList.toggle('rest', !es[0].isIntersecting)).observe(scene);

  /* ── VIP step on the thank-you page: a design to look at. It stays hidden on the live addresses until terms and payments are agreed ── */
  const vip = document.getElementById('vip');
  if (vip) {
    const live = /(^|\.)aurakiya\.com$/.test(location.hostname) || location.hostname === 'aurakiya-ochre.vercel.app';
    vip.hidden = live;
    document.getElementById('vip-go').onclick = () => { document.getElementById('vip-msg').hidden = false; };
  }
})();
