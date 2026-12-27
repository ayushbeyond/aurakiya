// Preview only: switches the type option in place and keeps the reader at the same spot on the page
(() => {
  const NAMES = ['Current', 'Industrial', 'Heritage', 'Architect', 'Highway', 'Wide', 'Poster'];
  const box = document.getElementById('opts'), now = document.getElementById('now'), body = document.body;
  const show = (n) => {
    const spot = [...document.querySelectorAll('main > section')].find((s) => s.getBoundingClientRect().bottom > innerHeight / 3);
    const before = spot ? spot.getBoundingClientRect().top : 0;
    body.className = 'tale o' + n;
    [...box.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.n === String(n)));
    now.style.animation = 'none'; void now.offsetWidth; now.style.animation = '';
    now.textContent = (n ? n + '. ' : '') + NAMES[n];
    history.replaceState(null, '', location.pathname + '#' + n);
    if (spot && scrollY > 0) scrollBy({ top: spot.getBoundingClientRect().top - before, behavior: 'instant' });
  };
  [1, 2, 3, 4, 5, 6, 0].forEach((n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.n = n; b.textContent = n || 'Now'; b.setAttribute('aria-label', NAMES[n]);
    b.onclick = () => show(n);
    box.append(b);
  });
  const read = () => { const n = parseInt(location.hash.slice(1), 10); return n >= 0 && n <= 6 ? n : 1; };
  addEventListener('hashchange', () => show(read()));
  show(read());
})();
