# AURAKIYA® — Coming Soon

Pre-launch page for AURAKIYA, premium men’s skincare. Static site (no build step), hosted on GitHub Pages.

- **v1** (ember, bold) → `/` → https://ayushbeyond.github.io/aurakiya/
- **v2** (minimal, copper & ivory, consent-first) → `/v2/` → https://ayushbeyond.github.io/aurakiya/v2/
  Config for v2 lives in `CONFIG` at the bottom of `v2/index.html`.

## Go-live checklist
All switches live in `AURAKIYA_CONFIG` near the bottom of `index.html`. Anything left blank stays off.

| What | Field | Notes |
|---|---|---|
| Klaviyo list | `klaviyoPublicApiKey`, `klaviyoListId` | Signups join the Founders’ Club list and trigger the welcome flow (`email/welcome.html`). |
| Fallback | `fallbackEmailEndpoint` | Until Klaviyo is set, signups are emailed to **admin@aurakiya.com** via FormSubmit. The first signup sends a one-time activation email there: click it. |
| GA4 | `ga4MeasurementId` | `generate_lead` fires after a successful signup. |
| Meta Pixel | `metaPixelId` | `Lead` fires after a successful signup, with an event ID for CAPI de-duplication. |

## Before launch
- [ ] Add the verified Instagram / TikTok / X / YouTube URLs in the footer (they show greyed out until then).
- [ ] Have the Privacy Policy and Terms modals reviewed.
- [ ] Decide cookie consent: tracking is currently on by default (fine for a US-first launch; UK/EU visitors need opt-in).
- [ ] Approve the founding-gift terms.
- [ ] Product imagery is blurred on purpose (`img/teaser-*`, `img/gift-blur.*`). Swap in final shots only at reveal.

## Stack
Tailwind (Play CDN), Lenis smooth scroll (`js/`, self-hosted), vanilla JS. No 3D library: the monogram depth is CSS 3D.

## Founding member card (both versions)
`js/founders-card.js` (built from `js/founders-card.src.js`, Three.js r170 tree-shaken, ~135 KB gzipped, loaded only when the Founders' Club section approaches). V1 uses the `ember` finish and V2 the `copper` finish. It reveals with a flip, tilts when the pointer is near, drags to turn, taps to flip, and spins once after a successful signup as its status changes to "On the list". The flat CSS card stays as the fallback (no WebGL, or before load). Rebuild after edits:
`npm i three@0.170.0 esbuild && npx esbuild js/founders-card.src.js --bundle --minify --format=esm --outfile=js/founders-card.js`


## V3 — dark matte / aged bronze (`/v3`)

Daud's Dec 2026 direction: matte black and charcoal, aged bronze, raw stone texture, cinematic light, slow motion. No discounts, no formulation/packaging status. Ritual teaser (Cleanse · Balance · Hydrate, products concealed). 3D card in `finish:'bronze'` personalises with the member's name and founder number on signup.

### Signup storage (lightweight, free)

`apps-script/Code.gs` turns a Google Sheet in AURAKIYA's own Google account into the signup store:

1. Create a Google Sheet → Extensions → Apps Script → paste `Code.gs`.
2. Deploy → New deployment → Web app → Execute as *Me*, access *Anyone* → copy the URL.
3. Paste it into `CONFIG.sheetEndpoint` at the bottom of `index.html`.

Each signup gets a row and a sequential founder number (0001, 0002…). Repeat emails keep their number. Optional: add Script Properties `KLAVIYO_PRIVATE_KEY` and `KLAVIYO_LIST_ID` to sync each signup to Klaviyo with `founder_no`, so the welcome email can show it. The name is typed just after the email address, so start the Klaviyo welcome flow with a delay of about 10 minutes.

Order of delivery in the page: Sheet → Klaviyo (direct, if configured) → FormSubmit email fallback.

Contact email: change `CONFIG.contactEmail` once concierge@aurakiya.com exists.
