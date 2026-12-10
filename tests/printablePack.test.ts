import { expect, test } from "bun:test";
import { renderPrintablePack } from "../src/lib/domureva/application-pack/printable";
import { buildPackSpec } from "../src/lib/domureva/applications/pdf-spec";

test("printable audit is escaped, private and never describes a match as an award", () => {
  const spec = buildPackSpec({
    caseId: "case-1", propertyAddress: "<script>alert(1)</script>",
    schemeTitle: "Unapproved & reviewed", eligibilitySummary: "Authority review required",
    sections: [{ title: "Evidence", required: true, items: [{ label: "<img src=x onerror=alert(1)>", status: "review", sourceUrl: "javascript:alert(1)" }] }],
  });
  const report = renderPrintablePack(spec, { caseId: "case-1", generatedAt: "2026-12-10T00:00:00Z", items: [], manifestHash: "abc123" });
  expect(report).toContain("&lt;script&gt;");
  expect(report).toContain("&lt;img");
  expect(report).not.toContain("<script>");
  expect(report).not.toContain('href="javascript:');
  expect(report).toContain("not ready for submission");
  expect(report).toContain("abc123");
  expect(report).toContain("Save as PDF");
});
