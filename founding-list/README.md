# Founding List opt-in page (`/founding-list/`)

Static, no build step. `index.html` (opt-in), `thanks.html` (after submit), `privacy.html`, `terms.html`, `style.css`, `app.js`.

**Main page (25 Dec 2026):** the site's main address (`/index.html`) and `/founding-list/` (`index.html`) are copies of `v10-story/index.html`. Edit `v10-story/` first, then make the same change in both copies. Only their canonical, `og:url` and robots tags differ. The earlier homepage is `/home-previous.html`; version 1 of this page is `v1/`.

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

**Version 5** is in `v5/`: Daud's final copy of 24 Dec 2026. Words and sign-up in the dark on the left, nine real working men on the right fading slowly from one to the next (`assets/man1..9.webp`, plus `-800` for phones), a glimpse of the bottle, the founder note and a second sign-up. Photos: Pexels, free licence, IDs 37556452, 31295161, 17046825, 32960601, 14797987, 4489773, 35390341, 35353565, 8960991, in that order. Whole photos with their real backgrounds, cropped and evened in brightness; company names are painted out and one bystander is blurred. To add or drop a man, edit the `.man` images in `v5/index.html`. Share picture: `assets/share-v5.jpg`. Tagged "Founding List v5".

**Version 6** is in `v6/`: version 5 with Daud's feedback of 24 Dec 2026. Version 4's first-screen words and two-line headline in the logo colour, the credit note in brackets, the white mechanic first (also in `assets/share-v6.jpg`), cement, paint and serum swipes instead of the bottle (`assets/swipe.webp`, our own 3D render, so the serum colour is only an illustration), and the founder story in Daud's words over a truck photo (`assets/truck.webp`, Pexels 40650628, company name painted out). Tagged "Founding List v6".

**Version 7** is in `v7/`: version 6 with the bottle back and a stronger founder story. The bottle is caked in cement and one swipe wipes it clean as it scrolls into view (`assets/cement.webp` before, `assets/reveal.webp` after, our own 3D render of the chosen concept; both pictures share one camera, so replace them together). The truck photo now fills the whole founder section under a dark overlay (`assets/truck-wide.webp`, `assets/truck-tall.webp`, Pexels 2199293, maker badges removed and graded to dusk). Tagged "Founding List v7".

**Version 8** is in `v8/`: the changes from Ayush's call with Daud on 25 Dec 2026. Four dark chrome sections: one still hero photo (AI-made, chosen by Ayush, `assets/crew.webp`; its label is removed and the glowing monogram is an SVG placed over the bottle in percentages, so replace the photo and the `.scene .mono` position together), a three-shelf comparison (`assets/shelf-*.webp`, our own 3D render), the founder story over a driver silhouette (`assets/driver-*.webp`, Pexels 3325651, background replaced), and the sign-up. No "serum" anywhere. Tagged "Founding List v8".

**Version 9** is in `v9/`: version 8 with Daud's tweaks of 25 Dec 2026. New hero photo (`assets/crew-pouch.webp`: both vest shoulders restored, the bottle standing in a tool pouch, which is our own 3D render), the exact logo on the bottle with a softer glow, "Face care for working men" above the headline, a shorter photo on phones, "Not made for your face" under the soap, and a second button after the comparison. Tagged "Founding List v9".

**Version 10** is hosted as two separate pages so they can be compared. `v10-calm/` (option A) keeps version 9's words and fonts with a calmer order of reading: a slim status line, one dominant headline, the offer as a pair, and orange only on the buttons. `v10-story/` (option B) retells the story (headline, founder, first look, comparison, offer) and says "men's skincare". Both use `assets/crew-v11.webp`, a wide photo with the man in the middle, so phones can centre him. `assets/glimpse.webp` is our own 3D render: the cream and bottle are illustrations, not the final product. Sign-ups are tagged "Founding List v10-calm" and "Founding List v10-story". `v10/` and `v10b/` are separate review pages added directly to `main`; they run in preview mode and send no sign-ups.

**When 100 people have joined**, set `listFull: true` in `app.js`. Versions 5 and 6 then show "Founding list is full. Join the waitlist for first access.", drop the credit lines and tag sign-ups "waitlist". See it on a preview by adding `?full` to the address. Versions 1 to 4 don't have this state and still carry the older offer.

**Previews** (any `*.vercel.app` address except the live one, and localhost) show a strip and never send sign-ups.

**Before publishing:** no photo until there is a real one. No testimonials, guarantee or ingredient claims until they are real and documented.

**Type options (27 Dec 2026)** are in `type/`: `index.html` shows six options side by side, `page.html#1` to `#6` shows each on the full story version (`#0` is the current type). Options 1 to 3 are BEYOND's directions (Archivo, Bitter, Hanken Grotesk with copper treatments), 4 to 6 are ours (Barlow Condensed, Archivo Expanded, Anton with Oswald). All fonts are free under the Open Font License. These pages run in preview mode and send no sign-ups. `page.html` is a copy of `v10-story/index.html`; once one option is chosen, move its rules into `v10-story/style.css`.

**Rugged type (27 Dec 2026):** options 7 to 12 in `type/rugged.css` follow the older visuals Daud liked (THE RESET / THE GRIND). 7 is Tomorrow Bold Italic with a worn stone face, 8 to 10 are BEYOND's slanted fonts (Barlow Condensed, Saira at condensed width, Archivo Narrow), 11 is a stencil with a stamped monogram, 12 is a brush. `stone.webp` and `rock.webp` are our own generated textures.

**Version 11 is the homepage** (27 Dec 2026): `v11/`, with copies at `/index.html` and `founding-list/index.html`. It is version 10 story with the type Daud picked (option 9, Machined): Saira slanted headlines in worn stone and copper, Michroma second line, Saira for everything else. Edit `v11/index.html` first, then both copies. Its styles and fonts no longer depend on `type/`. The previous homepage stays at `v10-story/`. Sign-ups are tagged "Founding List v11". Share picture: `assets/share-v11.jpg`. Checked in Chromium and in WebKit, the engine iPhones use.

`v11-bottle/` is a preview of version 11 with the rugged packaging concept in First Look and on the shelf (`assets/glimpse-rugged.webp`, `assets/shelf-him-rugged.webp`, our own renders). `v11-bottle-noname/` is the same with the product name left off (`-noname.webp`). Neither sends sign-ups.

**Address (27 Dec 2026):** the site is at https://www.aurakiya.com/ (aurakiya.com redirects there). The homepage, its share preview and the thank-you page use it. The older versions keep the aurakiya-ochre.vercel.app address, which still works, and sign-ups are accepted on both.

**Version 13** is in `v13/`: a new page after Justin's review and Ayush's notes of 28 Dec 2026, live at its own link, https://www.aurakiya.com/founding-list/v13/ (noindex; the homepage is still version 11). Product first, no photos of men except in the film. The bottle is our own 3D model (Waist, 30 mL, no label), rendered as a frame sequence in `v13/bottle/`: 6 to 19 the lights come up as it turns in, 20 to 23 fully lit, u20 to u23 with the A mark switched off so it can fade up; the AURAKIYA name near the base is plain and never glows (`l/` large screens, `s/` phones). The turn ends on `still.webp`, which is sharper, and nothing moves after that; it is also the fallback without JavaScript, with reduced motion, with data saver, or if the frames take over 5 seconds. `type-stone.webp` and `type-copper.webp` are single opaque textures on purpose: stacked background layers leave a pale edge around clipped letters. The film grain is version 7's (`img/home/grain.webp`). Glass panels slide over the fixed copper photo, the sign-up sits on light brushed silver (`silver.webp`) with near-black text, and the film is in the footer (`video/v3/film11-h720.mp4`: film 10 without its last line, which spoke of the Founders' Club). Copy follows the 28 Dec handover brief; the founder story (new draft of 28 Dec, over the version 8 driver silhouette) and "daily face serum" still need Daud's OK. `thanks.html` has a design for the $1 VIP step: it takes no payment and stays hidden on the live addresses. Tagged "Founding List v13".

**Version 14** is in `v14/`: version 13 without the glass, on pitch black, live at its own link, https://www.aurakiya.com/founding-list/v14/ (noindex). The bottle is the only thing lit. `bottle.mp4` (720 x 1116, 60 fps, 4.2 s, no sound, black background) plays once: a copper edge light finds it, it turns, the cap lifts off the pump once and closes, the A mark warms up. Then `bottle.webp`, the same last frame in higher resolution, takes over and nothing moves. The still shows straight away with reduced motion, data saver, low power mode or a slow connection. `open.webp` is the bottle with its cap lifted, in the comparison. It shares version 13's textures, silver, comparison pictures and film poster, so keep `v13/`. Tagged "Founding List v14".
