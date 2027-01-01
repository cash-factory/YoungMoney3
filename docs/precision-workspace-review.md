# Precision Workspace — independent visual direction
This separate proposal keeps the existing journal's product routes, authentication, data semantics, brokerage controls, and public landing. It is not a production release.
- Unified compact sidebar/topbar and page title system, smaller neutral signature ribbon only on the dashboard, no overlap-prone desktop capture button.
- Recorded-trade performance at a glance before the adaptive workflow; all existing desk modes, filters, review/risk tabs and actions remain.
- Neutral surfaces, restrained scarlet for CraftyLabs Studio, other existing palette choices retained; consistent cards, inputs, numerical typography and focus.
- Compact empty broker evidence panels (full provenance remains for populated lifecycles); direct demo observer initially visible above advanced Signal Desk.
- Mobile stacks focus content, keeps the dock, uses compact filters and larger actions; motion tuned to brief purposeful transitions with reduced-motion support.
- Existing page-specific artwork files and public marketing experience retained.
- The private static preview is produced separately by `node scripts/prepare-precision-preview.mjs <separate-directory>/dist`; it uses the repo's 215 fictional records and blocks API mutations. It is not connected to a database or broker. The actual application still uses its existing backend. Do not use preview data as trading advice or production evidence.
- Existing content/navigation/MT5 static UI contracts passed after replacing the one superseded decorative headline assertion with the new priority. The earlier editorial screenshot-regression tests intentionally encode the previous design and should be replaced by the Precision-specific visual checks before any merge.

## Verification of revision 2
- Journal balance explicitly labeled calculated ledger, not live equity; mixed-currency balances are not presented as a single sum. Session focus can expand on demand.
- Typecheck and production build passed. Browser audit executed against the separately generated read-only fixture build: all 24 route IDs at 1440×900 dark and 390×844 dark, plus dashboard, trades, journal, analytics and MT5 at 1440×900 light (53 route views). No document horizontal overflow, route crash or uncaught page error observed. Dashboard tab click, arrow-key navigation and focus expansion passed; attempted API mutation returned 403 with zero API network requests.
- This is a navigation/render and selected interaction audit, not an exhaustive functional test of every route, actual broker integration, or physical-device validation.
- Reproduce with `npm run build`, `node scripts/prepare-precision-preview.mjs ../precision-preview-site/dist`, and `node scripts/test-precision-workspace-browser.mjs ../precision-preview-site/dist` (Playwright Chromium installed; optionally set YM3_CHROMIUM_EXECUTABLE). The audit is based on the read-only sample build, never a live account.
