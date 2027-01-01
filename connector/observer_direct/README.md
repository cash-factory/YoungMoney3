# YM-FX Observer Direct | M1 checkpoint (demo pilot)

**Not a production release.** This is an isolated milestone for direct HTTPS
transport and explicit account pairing without Signal Desk. The old observer
and Signal Desk are unchanged. No production/staging database migration,
deployment, or EA installation has been performed.

## Flow

1. The authenticated YM-FX member opens MT5 Connections, selects **Pair demo
   observer**, and receives a five-minute, one-use code.
2. The read-only EA reads the active demo login/server/mode and sends an opaque
   SHA-256 data-folder fingerprint (not the original path). This identifier is
   a consistency hint, not hardware attestation. A claim consumes the code and
   receives a 24-hour, Observer Direct-only bearer; only its hash is stored on
   the server. The EA keeps the token in RAM.
3. The member reviews the claimed login/server and explicitly confirms it.
   Before approval, no deal ingest is permitted. Real and contest modes are
   rejected; a concurrently connected Signal Desk account with the same
   login/server is not supported in this first milestone.
4. The EA reads up to the last 20 deals in a rolling seven-day broker-history
   window. It sends precise ticket identifiers as decimal strings, original
   broker timestamps, deal fields, prices, cost fields and SL/TP recorded on
   broker deals. It checks identity immediately before sending. No order
   transmission, password access, DLLs, or terminal configuration changes.
5. The Worker validates the binding, expiry, account status, global capture
   pause, batch size and fields. Exact repeats are idempotent; conflicting
   tickets reject the entire transaction, preserving earlier evidence.
   The member sees acknowledged distinct sampled deal counts and last receipt.
   The raw pilot inbox is deliberately separate from canonical journal
   projection tables. A receipt is not proof of complete broker history.
6. Owner can revoke; accepted evidence stays retained. Same-account duplicate
   active direct sessions are prohibited. No Signal Desk/copy API credential
   is generated. A new pairing is required after reload or token expiry; revoke
   the old active connection first. Persistent protected credentials, rotation,
   durable full replay, orders and lifecycle projection remain M2.

The Worker is gated by `MT5_OBSERVER_DIRECT=true` and defaults off. Do not turn
it on in production. The EA source pins the staging HTTPS origin, and requires
the user to allow that exact origin in MT5 Tools → Options → Expert Advisors.
MetaTrader's WebRequest is synchronous (2s target timeout); the pilot uses
OnTimer with backoff, not trade event callbacks. Broker history reads and
network timing remain unmeasured in a real terminal.

## Verification (1 Jan 2027)

- `node scripts/test-observer-direct.mjs`: 28 HTTP assertions using actual
  worker/index.ts bundled in local Miniflare/D1 with the repository migrations.
  Tests cover account mode, one-time/expired codes, pending confirmation,
  ownership, explicit identity, token scope/expiry, classic overlap, large
  tickets, valid receipt, idempotency, batch conflict rollback, global pause,
  revoke and no journal mutations.
- `npm run test:worker`: all four existing worker/copy suites passed.
- `npm run typecheck` and `npm run build`: passed (existing app-scale bundle
  size warnings). Dashboard panel is implemented and typechecked, not yet
  browser or visual acceptance-tested.
- Signed MetaQuotes MetaEditor on Windows compiled the final source in an
  isolated temp directory: **0 errors, 0 warnings**, 29,402 byte EX5.
  Source SHA-256: `14a3a07ec70b4ed278362f262827b59d491bac72452d3d29d10a933f75c7eae3`.
  Binary SHA-256: `e8df520e65f04d15b4b413f8acac9bdface21c4391b89fd1efea4f76f7a99796`.
  No EA attached and no live broker data sent. The compiler receipt and
  source are not evidence of live HTTPS success.

## Next gate

Obtain approval for a dedicated staging-only test deployment with migration,
feature flag and isolated test member. Use the smallest real demo-history
sample from a demo account not linked to Signal Desk; the owner permits the
HTTPS URL in MT5 and confirms the binding. Compare each receipt to independent
MT5 history. Test wrong-account changes and expiry. Do not enable real
accounts, journal projections or live release. Then milestone 2 can implement
durable recovery, exact history coverage, coexistence/deduplication, and
canonical lifecycle reconciliation. Milestone 3 upgrades the native panel
beyond M1's minimal status label; M4 implements safe updates and notifications.

References: [MQL5 WebRequest](https://www.mql5.com/en/docs/network/webrequest),
[deal properties](https://www.mql5.com/en/docs/constants/tradingconstants/dealproperties),
[CryptEncode](https://www.mql5.com/en/docs/common/cryptencode).

## Dedicated pilot deployment preparation (2027-01-01)
 
User approved an isolated staging-only demonstration; never reuse existing
production or shared staging resources. `scripts/prepare-observer-direct-pilot.mjs`
creates an isolated Worker configuration, with a dedicated database named
`ym-fx-observer-m1`, and a separate EA source with the corresponding pinned HTTPS
origin. It makes no remote calls. Before running it, authenticate to the correct
Cloudflare account and verify the new database's exact name/UUID from Cloudflare,
its plan and quota. Supply those values as `YM3_OBSERVER_PILOT_D1_NAME` and
`YM3_OBSERVER_PILOT_D1_ID` (also set `YM3_STAGING_D1_ID` to the verified shared
staging UUID as a guard). Do not use a placeholder. Migration and deployment
must explicitly use the generated `wrangler.observer-direct.local.jsonc`;
confirm the remote bindings and target before proceeding. No live-account or
copy-execution flags are enabled. Set a fresh private pilot invite via the
provider's secret mechanism; never use or copy production secrets or data.
The new EA binary must be compiled from the generated pinned source before
attaching it in a demo terminal.

The generator rejected production UUID, shared staging name and shared staging
UUID in negative tests. Wrangler dry-run built the dedicated Worker with D1,
AuthKdf and the explicit pilot flags; no remote resource was created. Exact
duplicate receipts now avoid updating the evidence row; mismatches continue to
abort atomically through the original immutability trigger. The 28 HTTP tests
passed including an update-trigger counter confirming zero exact replay updates.
The current pilot still samples up to 20 deals every 20 seconds; production
should use incremental batching and less frequent idle heartbeats. Hosting
costs depend on actual request, CPU, row and storage measurements, not only users.
