# Connector safety release — 12 December 2026

Narrow release from PR #3, not approval of the full upgrade or live service. Includes shared mobile navigation, case-scoped partner request APIs, operator-only dashboard APIs, and tests.

Server-only configuration:
- DOMUREVA_PLATFORM_ADMIN_USER_IDS: explicit operator UUID allowlist; missing means denied.
- DOMUREVA_PARTNER_REQUESTS_ENABLED: defaults disabled. Do not enable until DOMUREVA-specific RLS and request persistence are verified. Existing integration_jobs primary key identifies duplicate requests. No property contents, evidence or credentials are copied into the job.
- DOMUREVA_PARTNER_DISPATCH_ENABLED: defaults disabled. Legacy direct partner dispatch endpoints now fail closed pending acceptance and durable receipt reconciliation.
- DOMUREVA_PARTNER_CALLBACK_ORIGIN: configured HTTPS origin, never inferred from request Host.

Request registration is not execution. No external worker, payments, funding submission, tender publication, production credentials or live connections are enabled by this release. The current connected Supabase project is DISHBEE, not DOMUREVA; do not apply DOMUREVA migrations there. Direct Data API RLS still requires independent correction and testing. Mobile browser/device and native app acceptance remain outstanding. No protected root files changed and no Lovable credits used.
