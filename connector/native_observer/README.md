# YM-FX native observer — Stage 1 candidate

Baseline: YoungMoney3 main `aadd1d605361799b7838d7bacd96a206613e35e1` (Python classic 0.6.4-rc1; Signal Desk native preview is a separate Tauri shell over the Python bridge).

## Why this is separate

The existing connector already has dedicated MT5 processes, SQLite/WAL capture, a persistent upload outbox, bounded history windows, account/terminal identity checks, raw ticket evidence and recovery of disappeared positions. It also has an independent copier path. Do not replace these components with a new EA. The new observer is deliberately **read-only and advisory**. It receives terminal trade-event notifications and samples currently accessible stop/target levels without submitting orders, changing settings, issuing network requests, collecting passwords or modifying the journal. It writes only to the selected terminal's local `MQL5/Files/YMFX` folder, never the shared `FILE_COMMON` folder.

The Python auditor is a standard-library standalone tool. It reads the selected terminal's event files, validates account/server/session, tracks gaps and explicit disconnects, holds incomplete final rows, and can compare observed deal ticket hints against a **read-only** local connector snapshot. It doesn't add trades, upload records, move existing capture checkpoints, or assert that broker history is complete. A missing native hint is not a missing trade; a hint not locally present may be outside the current link's coverage or a deletion/update, not proof of a capture failure.

## Run the offline tests

From this directory:

```
python -m unittest -v test_audit.py
```

The fixtures include account contamination, restart-safe re-reading, uncompleted writes, queue drops, crashes, wrong link, oversized rows and large tickets. They exercise the real Python CLI against a temporary local fixture. They do not run MT5, MQL5 or the broker.

## Windows compiler verification

On 31 December 2026, the installed, Authenticode-valid MetaQuotes MetaEditor compiled this source in an isolated temporary directory. Its compiler log reported **0 errors, 0 warnings**, generating a 16,446-byte EX5. No terminal was started, no EA was attached and no account settings were changed. Compiler success is not runtime or broker acceptance. The Python audit suite passed 10/10 offline tests; 31 existing capture-related offline tests passed and one Windows-only process test was skipped. The Linux environment does not provide the Windows MetaTrader5 Python module, so the full broker-dependent suite was not run.

## Windows demo acceptance (not yet performed)

1. Use a separate **demo** terminal already assigned to the correct account. Keep the installed Signal Desk and its capture database unchanged. Back up any test data with the connector stopped, or use a consistent SQLite backup. Do not modify security settings or enable order placement.
2. Open MT5's own data folder. Copy `YMFXObserver.mq5` into `MQL5/Experts/YMFX`, compile with the terminal's MetaEditor. Inspect all warnings/errors. Attach the compiled observer to one chart only and enter the exact demo login and server in the observer inputs. It refuses other account identities and real accounts. It has no trading functions or permissions to request. Do not enable trading simply to run observation.
3. Verify a fresh `MQL5/Files/YMFX/observer-*.tsv` file contains start/heartbeat records. Run the auditor with the explicit portable terminal executable path, expected **demo** login and server. Example placeholders:

```powershell
python audit.py --terminal "C:\MT5\DemoA\terminal64.exe" --login 123456 --server "Broker-Demo"
```

4. For an optional comparison, stop the test connector and use a consistent local test database copy. Append `--capture-db "C:\Test\capture.db" --link "DEMO-LINK-ID"`. The auditor verifies the slot, login and server in the database. It outputs counts, not ticket lists, and never writes it. Keep broker identifiers, logs and DB files local/private; only send redacted totals.
5. The account owner manually produces a small **demo** lifecycle with open, protection changes and partial/final closes. Independently compare ticket IDs, position IDs, fees, times, quantities and net results to MT5 statements; compare the native observed protection state separately because it is not execution-time truth.
6. Repeat with two isolated demo terminals (including identical ticket numbers on different accounts), a connection interruption, a connector restart, EA detach/reload, account switch, and an interrupted/partial output file. Confirm no account leakage, no journal mutation and no lost authoritative fills after normal history backfill. Record actual resource utilization and latency.
7. Keep each test session's data until reconciliation and audit have succeeded; do not auto-delete the file. The current candidate creates per-session files and does not yet implement retention or rotation. The reader scans files on demand, not in the production worker's poll loop.

## Integration gates

- **Stage 1 (this package):** source-only observer plus offline advisory audit. MQL5 compilation passed; actual Windows file sharing, event visibility, clock behavior and demo tests remain pending. No feature flag or live integration is enabled.
- **Stage 2:** after Windows proof, add opt-in Signal Desk provisioning, bounded/import-resumable local intake and explicit observer health. Use notifications only to wake/schedule independently verified history reconciliation. Preserve existing policies, database and account identity. Do not increase polling churn or block normal history capture if the EA is unavailable.
- **Stage 3:** only after provenance/ordering is validated, introduce distinct native protection observations, with explicit source and timestamps, never rewriting previously proven initial risk. Distinguish gaps, conflicting observations and missing data. Test reconciliation and acknowledged upload across restart. No live rollout until all demo gates pass.

### Important limitations

MetaTrader may reorder or omit transaction notifications; a position snapshot can reflect a later state than its notification. The local UTC clock and monotonic milliseconds are observation metadata, not broker execution timestamps. A clean stop or continuous heartbeat does not prove complete event delivery. Process/power loss can lose queued rows before flush; a last missing notification may not leave a sequence gap. The observer file is not signed or authoritative. Signed installer packaging, disk quotas, rotation, active-session health, automatic setup, and privacy acceptance remain future work. The only source for authoritative execution reconciliation remains MT5 broker history.

Official references: [OnTradeTransaction](https://www.mql5.com/en/docs/event_handlers/ontradetransaction), [trade transaction structure](https://www.mql5.com/en/docs/constants/structures/mqltradetransaction), [FileOpen](https://www.mql5.com/en/docs/files/fileopen), [FileFlush](https://www.mql5.com/en/docs/files/fileflush), [Python history deals](https://www.mql5.com/en/docs/python_metatrader5/mt5historydealsget_py).
