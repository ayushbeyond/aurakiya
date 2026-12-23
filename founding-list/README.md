# Founding List opt-in page (`/founding-list/`)

Static, no build step. `index.html` (opt-in), `thanks.html` (after submit), `privacy.html`, `terms.html`, `style.css`, `app.js`.

**Settings** are in `CONFIG` at the top of `app.js`. Blank = off.

| What | Field | Notes |
|---|---|---|
| Google Sheet | `sheetEndpoint` | Same address as the homepage. In the script's properties, set `KLAVIYO_FOUNDING_LIST_ID`. |
| Klaviyo without a sheet | `klaviyoCompanyId`, `klaviyoListId` | Public IDs only. |
| Neither | `fallbackEmailEndpoint` | Emails admin@aurakiya.com. The person signing up gets **no** confirmation email this way. |
| Tracking | `ga4MeasurementId`, `metaPixelId`, `tiktokPixelId` | Load only after the visitor allows cookies. The lead event fires once on the thank-you page: `generate_lead`, `Lead`, `SubmitForm`. |

**Klaviyo:** make a separate list named "Founding List" with single opt-in, and a flow "Added to list" that sends `email/founding-list.html` at once, subject "You're on the list." Every sign-up carries `signup_source` (Founding List) and `traffic_source` (TikTok, Instagram, Direct...).

**Previews** (any `*.vercel.app` address except the live one, and localhost) show a strip and never send sign-ups.

**Before publishing:** no photo until there is a real one. No testimonials, guarantee or ingredient claims until they are real and documented.
