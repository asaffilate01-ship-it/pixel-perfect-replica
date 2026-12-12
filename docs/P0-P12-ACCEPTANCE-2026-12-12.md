# DOMUREVA P0–P12 implementation and acceptance register — 12 December 2026

Main already contains PRs #2, #4 and #5 (reviewed Gabley/Omniqora contract, guide/feasibility/PWA, synthetic Quantivara reference). PR #3 remains the draft release candidate for authenticated workflows and RLS hardening. CI success is not live authorization, provider activation or release sign-off.

| Priority | Source progress / next acceptance |
|---|---|
| P0 CI | Reconcile main without history rewrite; verify exact candidate commit, lint, tests, build, types. |
| P1 RLS | Review-only SQL and API authorization; correct project connection, migration rollback, advisors, two-tenant negative tests and private storage mandatory. |
| P2 Gabley | Sender and receiving contract; explicit agency/case grant, consent, signed receipt, stable event ID, property import and durable queue required. |
| P3 Funding | Preliminary deterministic geography, validity, source freshness and stack logic on candidate; independently review jurisdiction and rates; authorities decide. |
| P4 Dokuvera | Evidence workflow candidate; scan files, verified metadata, authenticated pack generation and reviewed callbacks. |
| P5 Craftvaro | Quote and webhook foundation; approved brief, awarded-party address scope, quotation receipts and concurrency tests. |
| P6 Retrofit | Project and milestone foundations; verify scoped assignment, progress and completed evidence handover. |
| P7 Quantivara | Synthetic loopback reference merged; no remote dispatch. Obtain scoped receiving grant and verify money units, receipt and reconciliation. |
| P8 Reva/Omniqora | Grounded case assistant and job adapter; bounded context, source review, per-tenant tool permissions, evaluations and human review. |
| P9 UX | Responsive shared workspace with mobile bottom bar and keyboard-accessible More sheet in candidate. Browser QA and role-specific navigation still required. |
| P10 Native/PWA | Network-only guide PWA foundation. Authenticated install, physical devices, notifications, native packaging and offline security remain. |
| P11 External developer access | Define versioned contracts, OAuth/service scopes, MCP read/draft operations, revocation, SDK and developer docs; no public execution enabled. |
| P12 Operations | Full source-level connector inventory, recorded activity only; account-scoped admin queries and explicit acceptance gates. Durable workers, backups, billing and alerts remain. |

## Verification before merging PR #3
- The database is not accessible through the currently connected Supabase account. Do not use DISHBEE.
- Run real two-tenant checks against the correct DOMUREVA schema, including direct Data API permissions, case membership, provider rights, storage and admin operator separation.
- Test session switch and sign-out on admin integration/security views, including a slow response from the previous identity. Other authenticated caches need a separate whole-app review.
- On shared workspace pages, inspect mobile bottom bar at 360/390px, tablet and desktop at 768/1440px. Open and dismiss More with keyboard, navigate to each item, check zoom, safe area, long content, footer, and focus restoration. The protected root/layout and other pages are not changed; native and full-app mobile coverage is not claimed.
- Test all partner contracts with synthetic authorised cases first; record errors, duplicate/stale receipt and timeout behaviour. No credentials or customer records in CI.
- Keep the draft release gates until independently evidenced; no automatic funding submissions, contractor awards, payments or live external jobs.

The connector inventory is not a health probe. No past event, configured key or empty failure list marks a provider live. Each proposed connector is informational until an approved versioned contract and acceptance evidence exist.
