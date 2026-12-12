/**
 * Source-level inventory only. No entry asserts deployment, credentials,
 * permission, reachability or successful transactions.
 */
export const partnerCatalogue = [
  { id: "gabley", label: "Gabley", stage: "Assessment contract", gate: "Authorised two-way property and reviewed funding round trip" },
  { id: "gabley_retrofit", label: "Gabley Retrofit", stage: "Webhook foundation", gate: "Project grants, milestone receipt and evidence reconciliation" },
  { id: "craftvaro", label: "Craftvaro", stage: "Webhook foundation", gate: "Reviewed tender intake, address privacy and quotation receipt" },
  { id: "dokuvera", label: "Dokuvera", stage: "Webhook foundation", gate: "Private evidence access, scanning and verification receipt" },
  { id: "omniqora", label: "Omniqora", stage: "Job adapter", gate: "Case-bound tenant authorization and provider run acceptance" },
  { id: "leadlens", label: "LeadLens", stage: "Webhook foundation", gate: "Reviewed-source ingestion and transactional replay tests" },
  { id: "quantivara", label: "Quantivara", stage: "Synthetic reference only", gate: "Scoped estimate and approved scope handoff with durable receipts" },
  { id: "immoviq", label: "Immoviq", stage: "Proposed", gate: "Define consented property handover contract" },
  { id: "premisora", label: "Premisora", stage: "Proposed", gate: "Define commercial portfolio contract" },
  { id: "taxnuvia", label: "TaxNuvia", stage: "Proposed", gate: "Define approved expenditure export and reconciliation contract" },
  { id: "zoryn_pay", label: "Zoryn Pay", stage: "Proposed", gate: "Define authorised payment and settlement boundary" },
  { id: "regulos", label: "Regulos", stage: "Proposed", gate: "Define regulatory evidence and review boundary" },
  { id: "stripe", label: "Stripe", stage: "Webhook foundation", gate: "Verify billing credentials, entitlement and replay handling" },
] as const;

type EventRecord = { provider: string; status: string; created_at: string };
type JobRecord = { integration: string; status: string };

export function providerActivity<T extends EventRecord>(
  provider: string,
  events: readonly T[],
  jobs: readonly JobRecord[],
) {
  const relevant = events.filter((event) => event.provider === provider);
  const related = jobs.filter((job) => job.integration === provider);
  const latestEvent = relevant.reduce<T | undefined>((latest, event) => {
    const timestamp = Date.parse(event.created_at);
    if (!Number.isFinite(timestamp)) return latest;
    return !latest || timestamp > Date.parse(latest.created_at) ? event : latest;
  }, undefined);
  return {
    latestEvent,
    eventFailures: relevant.filter((event) => event.status === "failed").length,
    jobCount: related.length,
    pendingJobs: related.filter((job) => ["queued", "pending_processor", "retry", "running"].includes(job.status)).length,
    // Historical records can never certify current connectivity.
    liveVerified: false as const,
  };
}
