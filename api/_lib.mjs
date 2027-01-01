// Shared by the three reservation functions. Secrets live in Vercel's environment variables, never in this repository.
const env = process.env;
export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// Live keys only work once RESERVATIONS_LIVE is set to "yes", so nobody can be charged before the terms are approved
export const stripeKey = () => {
  const k = env.STRIPE_SECRET_KEY || '';
  return /^(sk|rk)_live_/.test(k) && env.RESERVATIONS_LIVE !== 'yes' ? '' : k;
};
export async function stripe(path, form) {
  const r = await fetch('https://api.stripe.com/v1/' + path, { method: form ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + stripeKey(), ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, body: form && new URLSearchParams(form), signal: AbortSignal.timeout(12000) });
  const j = await r.json();
  if (!r.ok) throw new Error('Stripe ' + r.status + ' ' + (j.error && j.error.code));
  return j;
}
// Ours, one dollar, paid
export const isPaid = (s) => s.mode === 'payment' && s.payment_status === 'paid' && s.amount_total === 100 && s.currency === 'usd' && (s.metadata || {}).kind === 'founding_reservation';

export async function klaviyo(path, data) {
  if (!env.KLAVIYO_PRIVATE_KEY) return null;
  const r = await fetch('https://a.klaviyo.com/api/' + path, { method: data ? 'POST' : 'GET', headers: { Authorization: 'Klaviyo-API-Key ' + env.KLAVIYO_PRIVATE_KEY, revision: '2026-10-15', accept: 'application/vnd.api+json', 'content-type': 'application/vnd.api+json' }, body: data && JSON.stringify({ data }), signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('Klaviyo ' + r.status + ' on ' + path.split('?')[0]);
  return r.status === 202 || r.status === 204 ? {} : r.json();
}
export const klaviyoEvent = (name, email, id, properties, first_name) => klaviyo('events', { type: 'event', attributes: {
  properties, unique_id: id, ...(properties.value ? { value: properties.value, value_currency: 'USD' } : {}),
  metric: { data: { type: 'metric', attributes: { name } } }, profile: { data: { type: 'profile', attributes: { email, ...(first_name ? { first_name } : {}) } } } } });
