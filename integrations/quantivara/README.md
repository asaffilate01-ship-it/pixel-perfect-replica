# DOMUREVA → Quantivara reference connector

Source contract: [Quantivara PR #2](https://github.com/asaffilate01-ship-it/screen-snapshot-magic-973/pull/2).

This isolated Node adapter supports synthetic loopback contract tests only. It is not imported into the DOMUREVA browser, production server or existing approval paths. No domain, credentials, deployment, customer data or live activation is assumed.

- Draft estimate preview: scoped project ID, bearer credential, fixed-point quantities and pence, with no duplicate local financial calculations.
- Reviewed regeneration scope: signed v1 reference event with a server-bound tenant/project, explicit synthetic flag and approved scope, no funding decision, property address or customer record.
- Acknowledgement does not apply the reference or authorise spending. Do not re-send with a new ID after an uncertain response; production requires a durable outbox and status reconciliation.
- Run `node --test integrations/quantivara/*.test.mjs` with Node 22.

Production gate: verified Quantivara HTTPS service; per-tenant and per-project grant resolved from authenticated DOMUREVA records, independent role/evidence review, secure secret rotation, durable outbox/retry/dead-letter, response schema validation, release and cross-tenant tests. The current connector intentionally rejects every remote origin. DOMUREVA remains authoritative for regeneration case and funding records; Quantivara owns commercial drafts after an explicitly reviewed handoff.
