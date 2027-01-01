(() => {
  /* ── Settings. Blank = off. Use the same values as CONFIG in the homepage's index.html. ── */
  const CONFIG = {
    sheetEndpoint: '',       // Google Apps Script web app URL (apps-script/Code.gs). It also passes sign-ups to Klaviyo
    klaviyoCompanyId: 'VBwDm2',    // Only if there is no sheet: Klaviyo public company ID...
    klaviyoListId: 'TiYXrD',       // ...and the ID of the "Founding List" list
    fallbackEmailEndpoint: 'https://formsubmit.co/ajax/admin@aurakiya.com',
    confirmationEmail: false, // true once the confirmation email is really sending: shows "Check your email" on the thank-you page
    listFull: false,         // true once 100 people have joined: versions 5 and 6 swap to the waitlist and drops the $10 credit
    ga4MeasurementId: '',    // 'G-XXXXXXXXXX'
    metaPixelId: '',         // digits only
    tiktokPixelId: ''        // TikTok pixel code
  };

  /* Preview addresses never send anything. Vercel previews are any *.vercel.app other than the live one. */
  const host = location.hostname;
  const preview = !!window.AK_PREVIEW || location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' ||
    (host.endsWith('.vercel.app') && host !== 'aurakiya-ochre.vercel.app');
  if (preview) {
    const p = document.createElement('p');
    p.className = 'preview'; p.textContent = 'Preview: sign-ups here are not sent';
    const first = document.querySelector('.hero form');
    if (first) first.append(p);
  }

  const store = (area, key, val) => { try { if (val === undefined) return JSON.parse(area().getItem(key)); area().setItem(key, JSON.stringify(val)); return true; } catch (e) { return null; } };
  const local = () => localStorage, session = () => sessionStorage;

  /* ── Where he came from ── */
  const qs = new URLSearchParams(location.search), tags = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid', 'ref'].forEach((k) => { if (qs.get(k)) tags[k] = qs.get(k); });
  function trafficSource() {
    const names = [[/tiktok/, 'TikTok'], [/instagram|^ig$/, 'Instagram'], [/facebook|^fb$/, 'Facebook'], [/youtube|youtu\.be/, 'YouTube'], [/google/, 'Google']];
    const name = (s) => (names.find(([re]) => re.test(s.toLowerCase())) || [0, s])[1];
    if (tags.utm_source) return name(tags.utm_source);
    let from = ''; try { from = new URL(document.referrer).hostname; } catch (e) {}
    if (from && from !== host) return name(from);
    if (tags.ttclid) return 'TikTok';
    if (tags.fbclid) return 'Meta';
    if (tags.gclid) return 'Google';
    return 'Direct';
  }

  /* ── Cookie choice (shared with the homepage) and tracking ── */
  const KEY = 'aurakiya_consent_v3';
  const hasTracking = !!(CONFIG.ga4MeasurementId || CONFIG.metaPixelId || CONFIG.tiktokPixelId);
  const bar = document.getElementById('consent');
  let consent = store(local, KEY);
  if (!consent && navigator.globalPrivacyControl === true) consent = { analytics: false, marketing: false };
  const addScript = (src) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
  function loadTracking() {
    if (consent.analytics && CONFIG.ga4MeasurementId && !window.gtag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', CONFIG.ga4MeasurementId);
      addScript('https://www.googletagmanager.com/gtag/js?id=' + CONFIG.ga4MeasurementId);
    }
    if (consent.marketing && CONFIG.metaPixelId && !window.fbq) {
      const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      addScript('https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', CONFIG.metaPixelId); fbq('track', 'PageView');
    }
    if (consent.marketing && CONFIG.tiktokPixelId && !window.ttq) {
      const id = CONFIG.tiktokPixelId, url = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      window.TiktokAnalyticsObject = 'ttq';
      const t = window.ttq = [];
      t.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
      t.setAndDefer = (o, m) => { o[m] = function () { o.push([m].concat([].slice.call(arguments))); }; };
      t.methods.forEach((m) => t.setAndDefer(t, m));
      t.instance = (i) => { const o = (t._i && t._i[i]) || []; t.methods.forEach((m) => t.setAndDefer(o, m)); return o; };
      t._i = { [id]: [] }; t._i[id]._u = url; t._t = { [id]: +new Date() }; t._o = { [id]: {} };
      addScript(url + '?sdkid=' + id + '&lib=ttq');
      ttq.page();
    }
  }
  // The Lead fires on the thank-you page, once per sign-up, so leaving the form never cuts it off
  function sendLead() {
    const lead = store(session, 'ak_lead');
    if (!lead || !consent) return;
    try { sessionStorage.removeItem('ak_lead'); } catch (e) {}
    if (window.gtag) gtag('event', 'generate_lead', { form_location: lead.form, traffic_source: lead.source, event_id: lead.id });
    if (window.fbq) fbq('track', 'Lead', { content_name: 'Founding List' }, { eventID: lead.id });
    if (window.ttq) ttq.track('SubmitForm', { content_name: 'Founding List' }, { event_id: lead.id }); // TikTok's standard lead event
  }
  const onThanks = document.body.dataset.page === 'thanks';
  const ready = () => { if (hasTracking && consent && !preview) loadTracking(); if (onThanks) sendLead(); };
  document.querySelectorAll('[data-consent]').forEach((b) => {
    if (b.dataset.consent === 'ask') { b.hidden = !hasTracking; b.onclick = () => { bar.hidden = false; bar.querySelector('button').focus(); }; return; }
    b.onclick = () => {
      const yes = b.dataset.consent === 'yes', had = consent && (consent.analytics || consent.marketing);
      consent = { analytics: yes, marketing: yes }; store(local, KEY, consent);
      bar.hidden = true;
      if (had && !yes) location.reload(); else ready();
    };
  });
  ready();
  // Never over the first screen of the sign-up page: ask after he scrolls past it, or on the thank-you page
  if (hasTracking && !consent) {
    if (onThanks) bar.hidden = false;
    else {
      const past = () => { if (scrollY > innerHeight * 0.7) { removeEventListener('scroll', past); bar.hidden = !!consent; } };
      addEventListener('scroll', past, { passive: true });
    }
  }

  /* ── List full (versions 5 and 6): waitlist wording, no credit ── */
  const full = (CONFIG.listFull || (preview && qs.has('full'))) && !!document.querySelector('[data-full]');
  if (full) {
    document.querySelectorAll('[data-open]').forEach((e) => { e.hidden = true; });
    document.querySelectorAll('[data-full]').forEach((e) => { e.hidden = false; });
    document.querySelectorAll('[data-form] .btn').forEach((b) => { b.textContent = 'Join the Waitlist'; });
  }

  /* ── Hero (versions 5 to 7): one man slowly fades into the next. It is only a fade, so it also runs for reduced motion
        (the slow zoom is what CSS turns off). A photo that fails to load is skipped, so the show never gets stuck. ── */
  const men = [...document.querySelectorAll('.shot .man')];
  if (men.length > 1) {
    let now = men[0], queue = men.slice(1);
    const load = (m) => { if (m && m.dataset.src) { m.srcset = m.dataset.srcset; m.src = m.dataset.src; delete m.dataset.src; } };
    men.slice(1).forEach((m) => m.addEventListener('error', () => { queue = queue.filter((q) => q !== m); load(queue[0]); }));
    load(queue[0]);
    const step = () => {
      const next = queue[0], ready = next && next.complete && next.naturalWidth;
      if (document.hidden || !ready) return setTimeout(step, 700);
      const old = now;
      queue.push(old); queue.shift(); now = next;
      old.classList.replace('on', 'under'); next.classList.add('on'); // the new man fades in over the old one, so the background never dips
      setTimeout(() => old.classList.remove('under'), 2600);
      load(queue[0]);
      setTimeout(step, 5500);
    };
    setTimeout(step, 4000);
  }

  /* ── Bottle (version 7): it starts caked in cement, and one swipe wipes it clean once it is well in view.
        Without this script, or with reduced motion, it simply shows wiped. ── */
  const peel = document.getElementById('peel');
  if (peel && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    peel.classList.add('caked');
    const wipe = () => Promise.all([...peel.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => requestAnimationFrame(() => peel.classList.remove('caked')));
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); wipe(); } }, { threshold: .6 });
    io.observe(peel);
  }

  /* ── Sign-up: Google Sheet, then Klaviyo, then email. Success only once one of them has it. ── */
  const timeout = () => (AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined);
  async function deliver(email, form, id, firstName) {
    if (preview) { await new Promise((r) => setTimeout(r, 500)); return true; }
    const props = { signup_source: 'Founding List' + (document.body.dataset.version || '') + (full ? ' waitlist' : '') + ' · ' + form, traffic_source: trafficSource(), signed_up_at: new Date().toISOString(), landing_page: location.href.split(/[?#]/)[0], referrer: document.referrer || 'direct', event_id: id, ...tags };
    if (CONFIG.sheetEndpoint) {
      try {
        const r = await fetch(CONFIG.sheetEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ email, properties: props }), signal: timeout() });
        const j = await r.json();
        if (j.ok) return true;
      } catch (e) {}
    }
    if (CONFIG.klaviyoCompanyId && CONFIG.klaviyoListId) {
      try {
        const r = await fetch('https://a.klaviyo.com/client/subscriptions?company_id=' + encodeURIComponent(CONFIG.klaviyoCompanyId), {
          method: 'POST', headers: { 'content-type': 'application/vnd.api+json', accept: 'application/vnd.api+json', revision: '2026-10-15' }, signal: timeout(),
          body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: 'Founding List', profile: { data: { type: 'profile', attributes: { email, ...(firstName ? { first_name: firstName } : {}), properties: props } } } }, relationships: { list: { data: { type: 'list', id: CONFIG.klaviyoListId } } } } })
        });
        if (r.ok) return true;
      } catch (e) {}
    }
    const r = await fetch(CONFIG.fallbackEmailEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: timeout(),
      body: JSON.stringify({ _subject: 'AURAKIYA Founding List: ' + email, _replyto: email, _template: 'table', _captcha: 'false', email, ...props }) });
    const j = await r.json().catch(() => ({}));
    return r.ok && (j.success === true || j.success === 'true');
  }
  window.AK = { preview, deliver, trafficSource, store, tags }; // used by version 18's page.js
  document.querySelectorAll('[data-form]').forEach((form) => {
    const input = form.email, msg = form.querySelector('.msg'), btn = form.querySelector('.btn'), label = btn.textContent;
    const say = (t) => { msg.textContent = t; msg.hidden = !t; };
    input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); say(''); });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (form.company_website.value || btn.disabled) return;
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Enter your full email, like name@example.com.'); input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      say(''); btn.disabled = true; btn.textContent = 'Sending…';
      const id = 'lead_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      let ok = false;
      try { ok = await deliver(email, form.dataset.form, id); } catch (e) {}
      btn.disabled = false; btn.textContent = label;
      if (!ok) { say('That didn’t go through. Check your signal and try again.'); return; }
      store(session, 'ak_lead', { id, form: form.dataset.form, source: trafficSource() });
      form.reset();
      location.href = 'thanks.html' + (preview && full ? '?full' : '');
    });
  });

  /* ── Phone button that follows ── */
  const stick = document.getElementById('stick');
  if (stick && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); stick.classList.toggle('on', !seen.size); });
    document.querySelectorAll('[data-form]').forEach((f) => io.observe(f));
    io.observe(document.querySelector('footer'));
    stick.querySelector('a').addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('join').scrollIntoView();
      document.getElementById('final-email').focus({ preventScroll: true });
    });
  }

  /* ── Thank-you page ── */
  const mail = document.getElementById('mail');
  if (mail) mail.hidden = !CONFIG.confirmationEmail;
  const copy = document.getElementById('copy');
  if (copy) {
    const v = (document.body.dataset.version || '').trim();
    const url = v === 'v16' || v === 'v11' ? 'https://www.aurakiya.com/' // version 16 is the homepage since 30 Dec 2026 (version 11 before it)
      : (preview ? 'https://aurakiya-ochre.vercel.app' : location.origin) + '/founding-list/' + (v ? v + '/' : '');
    document.getElementById('url').textContent = url.replace(/^https:\/\/|\/$/g, '');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied'; }
      catch (e) { getSelection().selectAllChildren(document.getElementById('url')); copy.textContent = 'Press and hold to copy'; }
      setTimeout(() => { copy.textContent = 'Copy link'; }, 2500);
    };
  }
})();
