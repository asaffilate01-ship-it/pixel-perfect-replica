import { expect, test } from "bun:test";
import { partnerRequestsEnabled, trustedCallbackOrigin } from "../src/lib/domureva/integrations/dispatch-policy";
import { canPerformCaseAction } from "../src/lib/domureva/security/casePermissions";

test("registration and dispatch default to disabled", () => {
  for (const value of [undefined, "", "false", "TRUE", "1", " true "]) expect(partnerRequestsEnabled(value)).toBe(false);
  expect(partnerRequestsEnabled("true")).toBe(true);
});

test("callback requires configured HTTPS origin, never incoming host", () => {
  expect(trustedCallbackOrigin("https://domureva.example")).toBe("https://domureva.example");
  for (const value of [undefined, "http://domureva.example", "https://u:p@domureva.example", "https://domureva.example/path", "https://domureva.example/?x=1", "https://domureva.example/#x"]) expect(trustedCallbackOrigin(value)).toBeNull();
});

test("only authorised case managers request partner services", () => {
  for (const role of ["owner", "housing_provider", "council_officer", "admin"]) expect(canPerformCaseAction(role, "request_partner_services")).toBe(true);
  for (const role of ["investor", "contractor", "surveyor", "anonymous", ""]) expect(canPerformCaseAction(role, "request_partner_services")).toBe(false);
});
