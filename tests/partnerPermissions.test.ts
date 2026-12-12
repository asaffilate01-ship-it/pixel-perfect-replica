import { expect, test } from "bun:test";
import { canPerformCaseAction } from "../src/lib/domureva/security/casePermissions";
test("external services require explicit case manager permissions", () => {
  for (const role of ["investor", "contractor", "surveyor", "unknown"]) expect(canPerformCaseAction(role, "request_partner_services")).toBe(false);
  for (const role of ["owner", "council_officer", "housing_provider", "admin"]) expect(canPerformCaseAction(role, "request_partner_services")).toBe(true);
});
