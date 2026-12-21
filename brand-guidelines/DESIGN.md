# AURAKIYA — Forged Edition / Digital design system

Status: Updated typography system for V3 direction. Existing Forged Edition palette and logo artwork retained. V4 material experiments remain reference-only.

## Narrative
- Permanent tagline: Strength deserves care.
- Emotional campaign: For the men who carry more than they show.
- Aspirational campaign: For those who build in silence.
- Packaging voice: Good stuff for your face, champ.
- Mission: Taking care of the men who rarely put themselves first.

## Logo
Use supplied SVGs in assets/. Preserve exact path geometry, proportions and mountain silhouette. Clear space: proposed minimum one quarter of monogram height. Never stretch, redraw, rotate or add glow. For prelaunch use the category-neutral wordmark; preserve all supplied vector paths. Wordmark and monogram are path-only. Use bone on dark, obsidian on light, copper for accents.

## Palette
Obsidian #141311; graphite #26231F; desert bone #EDE3CF; muted #BDB2A3; copper shadow #5E3420; forged copper #8A4E2B; copper face #B07A52; reflection #D9B18B. Reflection is a material highlight, not a body text color.

## Typography
Michroma Regular (400) for extended signature display, Anton Regular (400) for condensed campaign impact, Geist variable (400–600 for text and UI). Self-host the supplied TTFs and font CSS with SIL OFL license files in fonts/. Do not artificially bold, stretch or substitute display fonts. Preserve existing logo geometry. Specular treatment only on selected large display words. Body text stays solid and legible.

## Materials
Forged copper: restrained directional gradient and fine brushed texture. Blackened bronze: darker metal for membership. Obsidian glass: dark translucent surface, thin warm edge, 6px maximum desktop blur; opaque mobile fallback. Basalt: static stone photography. Avoid chrome, orange neon, heavy refraction and excessive rounding.

## Motion
Native scrolling. Headline rise 700ms; section reveal 600ms; ridge reveal 1200ms; copper sweep 1400ms once; button feedback 180ms. No continuous hero drift, no parallax. Honor reduced motion. Three.js founders card is lazy loaded; runtime profiling and offscreen pause remain QA tasks.

## Components
For public V3, prefer solid bone primary CTA and understated solid surfaces; existing copper/glass effects are material references only. Keep solid legible inputs; visible keyboard focus; 44px target where practical. Keep signup, consent, member numbering, tracking and existing product concealment unchanged.

## Photography
Low raking light, authentic masculine portraiture, matte basalt, controlled copper accents. Use real documentary footage across customer roles. Do not show not-yet-finalized products, use a founder likeness, or imply unverified product claims.

## QA targets
LCP <=2.5s, INP <=200ms, CLS <=0.1, smooth 60fps on representative devices. Targets only, not measured. Test Safari iOS, Chrome Android and desktop; verify signup with authorised test account, keyboard navigation, reduced motion, responsive layout and card lifecycle before production promotion.
