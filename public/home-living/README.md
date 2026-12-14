# YM-FX — Living Desk public homepage snapshot

This directory is a **frozen copy** of the approved Living Desk Concept 06 as captured from `cash-factory/YoungMoney3@e46441ff3a03cb827977d66e1eeb3135f7c39db3` on 2026-11-30.

The unauthenticated root homepage uses `/home-living/live.html?concept=06&v=06-19` through `src/pages/LivingDeskLandingPage.tsx`.

Do not update files in this directory as part of Home Lab concept/theme refinement. Changes to the actual published homepage require separate review, appropriate visual/function tests, and an intentional update to this snapshot.

The snapshot retains its original internal revision 06. During the four-design Home Lab cleanup, the duplicate gallery, its unused renderers and styles were retired. The old gallery entry redirects to the current Home Lab. The standalone page always renders Living Desk, regardless of query parameters.

Same-origin asset references were rewritten from `/home-lab/` to `/home-living/` so that future Home Lab experiments cannot silently change the homepage artwork or stylesheet.

The original `/home-lab/` portfolio remains separate. The classic React landing remains available through `/?homepage=classic` for rollback. This is a staging-only launch; production activation still needs its own release review.
