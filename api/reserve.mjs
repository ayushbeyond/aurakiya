// Opens a Stripe-hosted checkout for the one-time $1 reservation
import { json, stripe, stripeKey, klaviyoEvent } from './_lib.mjs';
export async function POST(request) {
  const url = new URL(request.url), origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== (request.headers.get('x-forwarded-host') || request.headers.get('host') || url.host)) return json({ error: 'origin' }, 403);
  if (!stripeKey()) return json({ error: 'not_open' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'body' }, 400); }
  const t = (v, n) => String(v || '').trim().slice(0, n), email = t(b.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'email' }, 400);
  const meta = { kind: 'founding_reservation', email, first_name: t(b.first_name, 60), source: t(b.source, 40), traffic_source: t(b.traffic_source, 60), campaign: t(b.campaign, 100) };
  const form = {
    mode: 'payment', customer_email: email, 'payment_method_types[0]': 'card', // card includes Apple Pay and Google Pay, and is confirmed at once
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': '100',
    'line_items[0][price_data][product_data][name]': 'AURAKIYA founding-customer reservation',
    'line_items[0][price_data][product_data][description]': 'One-time $1 reservation. Not an order or a subscription.',
    'payment_intent_data[description]': 'Founding-customer reservation', 'custom_text[submit][message]': 'One-time $1 reservation, 100% refundable. It comes off your final price. No subscription. No obligation to purchase.',
    success_url: origin + '/founding-list/v18/reserved.html?session_id={CHECKOUT_SESSION_ID}', cancel_url: origin + '/founding-list/v18/?reservation=cancelled#founding',
    expires_at: String(Math.floor(Date.now() / 1000) + 2 * 3600)
  };
  for (const [k, v] of Object.entries(meta)) if (v) { form[`metadata[${k}]`] = v; form[`payment_intent_data[metadata][${k}]`] = v; }
  try {
    const s = await stripe('checkout/sessions', form);
    await klaviyoEvent('Started $1 Reservation', email, 'start_' + s.id, { signup_source: meta.source, traffic_source: meta.traffic_source }, meta.first_name).catch((e) => console.error(e.message)); // an event only: this does not subscribe anyone
    return json({ url: s.url });
  } catch (e) { console.error(e.message); return json({ error: 'checkout' }, 502); }
}
