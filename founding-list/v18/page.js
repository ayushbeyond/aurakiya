(() => {
  const AK = window.AK, $ = (s) => document.querySelector(s), page = document.body.dataset.page;
  const scene = $('.scene');
  if (scene) new IntersectionObserver((es) => scene.classList.toggle('rest', !es[0].isIntersecting)).observe(scene);
  if (AK.preview) { const t = document.createElement('p'); t.className = 'stagetag'; t.textContent = 'Demo page'; document.body.append(t); }

  /* ── Tracking. Silent until the IDs in app.js are filled in and he allowed cookies. A $1 reservation is never reported as a product purchase ── */
  const track = (name, data = {}) => {
    (window.akEvents = window.akEvents || []).push([name, data]); // for testing
    if (window.gtag) gtag('event', name, data);
    if (window.fbq) fbq('trackCustom', name, data, data.event_id ? { eventID: data.event_id } : {});
    if (window.ttq) ttq.track(name, data);
  };

  /* ── Sign-up forms: the button goes to the $1 checkout, the quiet link joins the free list ── */
  document.querySelectorAll('[data-reserve]').forEach((form) => {
    const where = form.dataset.reserve, email = form.email, btn = form.querySelector('.btn'), free = form.querySelector('.free'), msg = form.querySelector('.msg'), label = btn.textContent;
    const say = (t) => { msg.textContent = t; msg.hidden = !t; };
    const valid = () => {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) return true;
      say('Enter your full email, like name@example.com.'); email.setAttribute('aria-invalid', 'true'); email.focus(); return false;
    };
    const busy = (on) => { btn.disabled = free.disabled = on; };
    email.addEventListener('input', () => { email.removeAttribute('aria-invalid'); say(''); });
    addEventListener('pageshow', () => { busy(false); btn.textContent = label; }); // back from checkout

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (form.company_website.value || btn.disabled) return;
      track('reserve_click', { form_location: where });
      if (!valid()) return;
      say(''); busy(true); btn.textContent = 'Opening checkout…';
      const who = { email: email.value.trim(), first_name: (form.first_name ? form.first_name.value.trim() : ''), source: where, traffic_source: AK.trafficSource(), campaign: AK.tags.utm_campaign || '' };
      let to = '';
      try {
        const r = await fetch('/api/reserve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(who) });
        if (r.ok) to = (await r.json()).url;
      } catch (e) {}
      if (!to && AK.preview) { AK.store(() => sessionStorage, 'ak_demo', who.email); to = 'checkout-demo.html'; }
      if (!to) { busy(false); btn.textContent = label; say('Checkout isn’t available right now. Try again, or use the free link below.'); return; }
      track('reservation_checkout_started', { form_location: where, value: 1, currency: 'USD' });
      location.href = to;
    });

    free.addEventListener('click', async () => {
      if (form.company_website.value || free.disabled) return;
      track('free_signup_click', { form_location: where });
      if (!valid()) { say('Enter your email above, then tap the free link again.'); return; }
      say(''); busy(true);
      const id = 'lead_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      let ok = false;
      try { ok = await AK.deliver(email.value.trim(), where, id, (form.first_name ? form.first_name.value.trim() : '')); } catch (e) {}
      busy(false);
      if (!ok) { say('That didn’t go through. Check your signal and try again.'); return; }
      AK.store(() => sessionStorage, 'ak_lead', { id, form: where, source: AK.trafficSource() });
      form.reset(); location.href = 'thanks.html';
    });
  });

  /* ── Phone button that follows, only while no form is on screen ── */
  const stick = $('#follow');
  if (stick) {
    const seen = new Set(), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); stick.classList.toggle('on', !seen.size); });
    document.querySelectorAll('[data-reserve],footer,.hero').forEach((f) => io.observe(f));
    stick.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); $('#final-email').scrollIntoView({ block: 'center' }); $('#final-email').focus({ preventScroll: true }); });
  }

  /* ── Checkout demo, previews only ── */
  if (page === 'demo') {
    if (!AK.preview) { location.replace('./'); return; }
    $('#demo-mail').textContent = AK.store(() => sessionStorage, 'ak_demo') || 'name@example.com';
    $('[data-demo=paid]').onclick = () => { location.href = 'reserved.html?session_id=demo'; };
    $('[data-demo=cancel]').onclick = () => { location.href = './?reservation=cancelled#join'; };
  }
  if (new URLSearchParams(location.search).get('reservation') === 'cancelled') {
    track('reservation_checkout_cancelled');
    const m = $('#final-email-msg'); m.textContent = 'You left checkout and nothing was charged. You can reserve whenever you’re ready.'; m.hidden = false;
  }

  /* ── Confirmation: shown only once our server has asked Stripe and the answer is paid ── */
  if (page === 'reserved') {
    const id = new URLSearchParams(location.search).get('session_id') || '';
    const show = (paid) => {
      $('#wait').hidden = true; $('#paid').hidden = !paid; $('#unpaid').hidden = paid;
      const key = 'ak_paid_' + id;
      if (paid && !AK.store(() => localStorage, key)) { AK.store(() => localStorage, key, 1); track('founding_reservation', { value: 1, currency: 'USD', transaction_id: id, event_id: id }); } // once, even after a refresh
    };
    if (AK.preview && id === 'demo') show(true);
    else if (!/^cs_/.test(id)) show(false);
    else fetch('/api/reservation?session_id=' + encodeURIComponent(id)).then((r) => r.json()).then((j) => show(j.paid === true)).catch(() => show(false));
  }
})();
