import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createHmac } from "node:crypto";
import { createQuantivaraConnector } from "./connector.mjs";

const config = {
  enabled: true,
  synthetic: true,
  origin: "http://127.0.0.1:8787",
  tenantId: "tenant1",
  projectId: "project1",
  token: "test-only-token-not-for-production",
  secret: "test-only-signing-key-not-production",
};
test("disabled, non-local and shared credentials are rejected", () => {
  assert.throws(() => createQuantivaraConnector({ ...config, enabled: false }));
  assert.throws(() => createQuantivaraConnector({ ...config, synthetic: false }));
  assert.throws(() => createQuantivaraConnector({ ...config, origin: "https://example.com" }));
  assert.throws(() => createQuantivaraConnector({ ...config, token: config.secret }));
});
test("reviewed scope is signed and estimate preview is scoped to the configured project", async () => {
  const received = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString("utf8");
    received.push({ path: req.url, headers: req.headers, raw, body: JSON.parse(raw) });
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(req.url === "/v1/webhooks/inbound"
      ? { status: "received_for_review", applied: false }
      : { status: "draft", currency: "GBP", totalPence: 10000 }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const c = createQuantivaraConnector({ ...config, origin: "http://127.0.0.1:" + server.address().port });
    const scope = { synthetic: true, tenantId: "tenant1", projectId: "project1", eventId: "e1", caseRef: "case1", reviewStatus: "approved" };
    await assert.rejects(() => c.sendReviewedScope({ ...scope, reviewStatus: "pending" }));
    await assert.rejects(() => c.sendReviewedScope({ ...scope, tenantId: "other" }));
    assert.equal(received.length, 0);
    assert.equal((await c.sendReviewedScope(scope)).applied, false);
    const event = received[0];
    assert.equal(event.body.type, "regeneration.scope.reviewed");
    assert.equal(event.body.referenceId, "case1");
    const signature = createHmac("sha256", config.secret)
      .update("e1." + event.headers["x-quantivara-timestamp"] + ".")
      .update(event.raw).digest("hex");
    assert.equal(event.headers["x-quantivara-signature"], "v1=" + signature);
    assert.equal((await c.estimatePreview({ synthetic: true, lines: [{ id: "a", quantityMilli: 1000, ratePence: 10000, confidential: "discard" }] })).totalPence, 10000);
    assert.equal(received[1].path, "/v1/projects/project1/estimate-preview");
    assert.equal(received[1].headers.authorization, "Bearer " + config.token);
    assert.equal(Object.hasOwn(received[1].body.lines[0], "confidential"), false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
