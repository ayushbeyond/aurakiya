// Tells the confirmation page whether Stripe really has the $1. Gives away nothing else.
import { json, stripe, stripeKey, isPaid } from './_lib.mjs';
export async function GET(request) {
  const id = new URL(request.url).searchParams.get('session_id') || '';
  if (!stripeKey() || !/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return json({ paid: false });
  try { return json({ paid: isPaid(await stripe('checkout/sessions/' + id)) }); } catch (e) { return json({ paid: false }, 502); }
}
