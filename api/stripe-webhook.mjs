// Stripe calls this after every payment. It is the only thing that can make someone a paid founding customer in Klaviyo.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { json, isPaid, klaviyo, klaviyoEvent } from './_lib.mjs';

export function verified(raw, header, secret, now = Date.now() / 1000) {
  const parts = (header || '').split(',').map((p) => p.split('=')), t = (parts.find(([k]) => k === 't') || [])[1];
  if (!secret || !t || Math.abs(now - t) > 300) return false;
  const want = createHmac('sha256', secret).update(t + '.' + raw).digest();
  return parts.some(([k, v]) => { if (k !== 'v1') return false; const got = Buffer.from(v || '', 'hex'); return got.length === want.length && timingSafeEqual(got, want); });
}

export async function POST(request) {
  const raw = await request.text();
  if (!verified(raw, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)) return json({ error: 'signature' }, 400);
  const ev = JSON.parse(raw), o = ev.data.object, m = o.metadata || {};
  if (m.kind !== 'founding_reservation') return json({ ignored: true });
  try {
    const email = m.email;
    if (ev.type === 'checkout.session.completed' && isPaid(o)) {
      const ref = o.payment_intent, found = await klaviyo('profiles?filter=' + encodeURIComponent(`equals(email,"${email.replace(/["\\]/g, '')}")`));
      const had = (((found && found.data && found.data[0]) || {}).attributes || {}).properties || {};
      if (had.founding_customer === 'Yes' && had.payment_reference !== ref) { // he paid twice: flag it for a refund, keep the first reservation
        await klaviyoEvent('Duplicate $1 Reservation', email, 'dup_' + o.id, { payment_reference: ref });
        return json({ duplicate: true });
      }
      await klaviyo('profile-import', { type: 'profile', attributes: { email, ...(m.first_name ? { first_name: m.first_name } : {}), properties: {
        customer_type: 'Paid Founding Customer', founding_customer: 'Yes', reservation_amount: '$1 USD', payment_status: 'Successful', reservation_date: new Date(o.created * 1000).toISOString(),
        payment_reference: ref, reservation_source: m.source || '', reservation_traffic_source: m.traffic_source || '' } } });
      if (process.env.KLAVIYO_FOUNDING_LIST_ID) await klaviyo('profile-subscription-bulk-create-jobs', { type: 'profile-subscription-bulk-create-job', attributes: { custom_source: '$1 founding-customer reservation', profiles: { data: [{ type: 'profile', attributes: { email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } }] } }, relationships: { list: { data: { type: 'list', id: process.env.KLAVIYO_FOUNDING_LIST_ID } } } });
      await klaviyoEvent('Paid $1 Reservation', email, 'paid_' + o.id, { value: 1, payment_reference: ref, signup_source: m.source || '', traffic_source: m.traffic_source || '' });
    } else if (ev.type === 'checkout.session.expired') {
      await klaviyoEvent('Abandoned $1 Reservation', email, 'gone_' + o.id, { signup_source: m.source || '' });
    } else if (ev.type === 'charge.refunded' && o.refunded) {
      const found = await klaviyo('profiles?filter=' + encodeURIComponent(`equals(email,"${email.replace(/["\\]/g, '')}")`));
      const had = (((found && found.data && found.data[0]) || {}).attributes || {}).properties || {};
      if (!had.payment_reference || had.payment_reference === o.payment_intent) await klaviyo('profile-import', { type: 'profile', attributes: { email, properties: { customer_type: 'Refunded Founding Customer', founding_customer: 'No', payment_status: 'Refunded' } } });
      await klaviyoEvent('Refunded $1 Reservation', email, 'refund_' + o.id, { payment_reference: o.payment_intent });
    }
    return json({ ok: true });
  } catch (e) { console.error(e.message); return json({ error: 'retry' }, 500); } // Stripe tries again; every step above is safe to repeat
}
