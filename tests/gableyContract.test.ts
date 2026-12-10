import { expect, test } from "bun:test";
import { assessmentSchema, matchingAssessmentReceipt } from "../src/lib/domureva/integrations/gabley-contract";
import { integrationEndpoint } from "../src/lib/domureva/integrations/http";

const id = "11111111-1111-4111-8111-111111111111";
const input = { operation: "funding.assessment", agencyId: id, opportunityId: id, domurevaCaseRef: "case-1", checkedAt: "2026-01-01T00:00:00Z", reviewStatus: "approved", assessment: { eligibility: "potentially_eligible", schemes: [{ schemeRef: "scheme-1", name: "Test only", fundingType: "grant", maximumAmount: 100, conditions: [], sourceUrl: "https://www.gov.uk/", sourceCheckedAt: "2026-01-01T00:00:00Z" }], warnings: [] } };
test("Gabley sender matches the receiving schema and receipt", () => {
  expect(assessmentSchema.safeParse(input).success).toBe(true);
  expect(assessmentSchema.safeParse({ ...input, agencyId: "wrong" }).success).toBe(false);
  expect(assessmentSchema.safeParse({ ...input, reviewStatus: "pending" }).success).toBe(false);
  expect(assessmentSchema.safeParse({ ...input, assessment: { ...input.assessment, schemes: [{ ...input.assessment.schemes[0], sourceUrl: "http://example.com" }] } }).success).toBe(false);
  expect(matchingAssessmentReceipt({ ok: true, opportunityId: id, domurevaCaseRef: "case-1" }, input)).toBe(true);
  expect(matchingAssessmentReceipt({ ok: true, opportunityId: id, domurevaCaseRef: "other" }, input)).toBe(false);
  expect(matchingAssessmentReceipt({ ok: false, opportunityId: id, domurevaCaseRef: "case-1" }, input)).toBe(false);
});
test("partner transport restricts endpoints to authenticated HTTPS origin", () => {
  expect(integrationEndpoint("https://example.com", "/api/v1/cases").href).toBe("https://example.com/api/v1/cases");
  for (const base of ["http://example.com", "https://user:password@example.com"]) expect(() => integrationEndpoint(base, "/api")).toThrow();
  expect(() => integrationEndpoint("https://example.com", "//other.example/api")).toThrow();
  expect(() => integrationEndpoint("https://example.com", "/\\other.example/api")).toThrow();
});
