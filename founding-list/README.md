# Founding List opt-in page (`/founding-list/`)

Static, no build step. `index.html` (opt-in), `thanks.html` (after submit), `privacy.html`, `terms.html`, `style.css`, `app.js`.

**Settings** are in `CONFIG` at the top of `app.js`. Blank = off.

| What | Field | Notes |
|---|---|---|
| Google Sheet | `sheetEndpoint` | Same address as the homepage. In the script's properties, set `KLAVIYO_FOUNDING_LIST_ID`. |
| Klaviyo without a sheet | `klaviyoCompanyId`, `klaviyoListId` | Public IDs only. |
| Neither | `fallbackEmailEndpoint` | Emails admin@aurakiya.com. The person signing up gets **no** confirmation email this way. |
| Confirmation email | `confirmationEmail` | Set to `true` once the email is really sending. Until then the thank-you page leaves out "Check your email". |
| Tracking | `ga4MeasurementId`, `metaPixelId`, `tiktokPixelId` | Load only after the visitor allows cookies. The lead event fires once on the thank-you page: `generate_lead`, `Lead`, `SubmitForm`. |

**Klaviyo:** make a separate list named "Founding List" with single opt-in, and a flow "Added to list" that sends `email/founding-list.html` at once, subject "You're on the list." Every sign-up carries `signup_source` (Founding List) and `traffic_source` (TikTok, Instagram, Direct...).

**Version 2** is in `v2/`: same copy, form and settings (`app.js` is shared) in the main website's look. Its sign-ups are tagged "Founding List v2", and search engines are told to skip it. Change copy in both versions.

**Version 3** is in `v3/`: one screen with shorter copy, one form and the founder note, tagged "Founding List v3". The logo, headline and ridge line animate once on load.

**Version 4** is in `v4/`: Daud's layout of 24 Dec 2026. A real working man on the right (the mechanic shot from our film, `assets/shift.mp4` and `shift.webp`), words and sign-up in the dark on the left, then a glimpse of the bottle (`assets/tease.webp`, a studio render, so the page says final packaging may differ). This version uses the word "serum" because Daud's mock-up does. Tagged "Founding List v4".

**Previews** (any `*.vercel.app` address except the live one, and localhost) show a strip and never send sign-ups.

**Before publishing:** no photo until there is a real one. No testimonials, guarantee or ingredient claims until they are real and documented.
