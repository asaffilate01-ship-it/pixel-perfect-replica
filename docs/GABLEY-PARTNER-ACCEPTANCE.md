# DOMUREVA / Gabley acceptance

Verified Gabley receiving source on 10 December 2026: https://github.com/asaffilate01-ship-it/remix-of-property-nexus/blob/main/src/lib/domureva-bridge.server.ts and its `/api/integrations/domureva` route. Gabley checks bearer credential, UUID agency/opportunity, timestamps, reviewed input schema, tenant-associated opportunity and optimistic concurrency; it returns the matching opportunity and case reference.

Configure `GABLEY_API_URL` with the actual HTTPS receiving origin, and matching server-only `GABLEY_SYNC_SECRET` (sender) / `DOMUREVA_SYNC_SECRET` (receiver). Configuration alone is not reachability. Run authorised non-production round-trip, wrong tenant, wrong token, malformed payload, timeout, duplicate/stale timestamp and receipt mismatch checks before enabling live sharing. Do not expose a secret or transmit personal property data during CI. The sender validates contract and receipt; a live authorised job and receiver credentials are still required.

Common partner transport requires HTTPS and a credential; refuses redirects and cross-origin paths and times out after 30 seconds. Confirm all partner endpoint configurations and signing contracts separately. No live calls were made.
