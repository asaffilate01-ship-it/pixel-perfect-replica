import { expect, test } from "bun:test";
import { partnerCatalogue, providerActivity } from "../src/lib/domureva/integrations/catalogue";

test("partner inventory contains every agreed internal connector with an explicit gate", () => {
  const ids = partnerCatalogue.map((partner) => partner.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBe(13);
  expect(ids).toContain("gabley");
  expect(ids).toContain("omniqora");
  expect(ids).toContain("quantivara");
  expect(partnerCatalogue.every((partner) => Boolean(partner.gate))).toBe(true);
});

test("activity is scoped to the selected provider and is not live verification", () => {
  const events = [
    { provider: "gabley", status: "failed", created_at: "2026-12-10T00:00:00Z" },
    { provider: "dokuvera", status: "processed", created_at: "2026-12-12T00:00:00Z" },
    { provider: "gabley", status: "processed", created_at: "2026-12-11T00:00:00Z" },
    { provider: "gabley", status: "processed", created_at: "invalid" },
  ];
  const jobs = [
    { integration: "gabley", status: "pending_processor" },
    { integration: "gabley", status: "completed" },
    { integration: "dokuvera", status: "running" },
  ];
  const result = providerActivity("gabley", events, jobs);
  expect(result.latestEvent?.created_at).toBe("2026-12-11T00:00:00Z");
  expect(result.eventFailures).toBe(1);
  expect(result.jobCount).toBe(2);
  expect(result.pendingJobs).toBe(1);
  expect(result.liveVerified).toBe(false);
  expect(providerActivity("quantivara", [], []).liveVerified).toBe(false);
});
