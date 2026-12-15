# AURAKIYA V2 — Premium Coming-Soon Refinement

This is a parallel V2 implementation. The existing `index.html` remains unchanged.

## Preview

The V2 homepage now lives at `v2/index.html`, so the GitHub Pages URL is `/v2/` once this branch is merged/deployed. The standalone `v2.html` preview file is also retained. The page reuses the existing approved logo SVG geometry and image assets from `img/`.

## Direction

- Modern Grit × After Hours
- Obsidian `#101010`
- Basalt `#292929`
- Warm Ivory `#F1E8DC`
- Mineral `#8A8580`
- Copper `#B87950`

## What changed

- Replaced the oversized glowing monogram hero with an editorial portrait-led composition.
- Reduced bright orange glow, scanline effects and decorative motion.
- Added a purpose-led philosophy section and clearer human-story hierarchy.
- Reframed the product teaser as development/process storytelling; no product names or formats are asserted.
- Simplified Founders' Club into a more restrained membership presentation.
- Reworked responsive navigation, mobile forms, footer and spacing.
- Added reduced-motion support, focus-visible states and an initial opt-in cookie banner.
- Signup only reports success after Klaviyo confirms the subscription; it does not falsely show success when the integration is missing.

## Required configuration before launch

In `v2.html`, configure:

- `AURAKIYA.klaviyoCompanyId`
- `AURAKIYA.klaviyoListId`
- `AURAKIYA.ga4Id`
- `AURAKIYA.metaPixelId`

The Klaviyo client subscription endpoint requires a public company ID and list ID. Never place a private Klaviyo API key in browser code. Configure the Klaviyo welcome flow in Klaviyo itself.

The analytics IDs are loaded only after optional consent is granted. Verify the implementation with GA4 DebugView and Meta Events Manager before running campaigns.

## Before publishing

- Confirm the hero and secondary image crops on actual iPhone and desktop breakpoints.
- Replace the temporary privacy summary with a reviewed policy identifying the legal business entity, processors, retention periods and contact details.
- Add verified social profile URLs if those channels are active.
- Confirm the qualifying-purchase and complimentary-gift terms before making the offer live.
- Confirm whether the current static hosting setup serves `v2.html` at the intended preview URL.
- Run Lighthouse and real-device QA.

## Important

This is a visual and front-end refinement. It does not configure Klaviyo, GA4, Meta, legal policies or a production deployment automatically. Those require account IDs, approved legal copy and verification.
