import { createHmac } from "node:crypto";

// Isolated contract test adapter. Do not import into browser or production workflows.
const id = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
export function createQuantivaraConnector(config) {
  if (
    config?.enabled !== true ||
    config.synthetic !== true ||
    !/^http:\/\/127\.0\.0\.1:[0-9]{1,5}$/.test(config.origin ?? "") ||
    !id(config.tenantId) ||
    !id(config.projectId) ||
    typeof config.token !== "string" ||
    config.token.length < 32 ||
    typeof config.secret !== "string" ||
    Buffer.byteLength(config.secret) < 32 ||
    config.token === config.secret
  ) {
    throw new Error("Quantivara synthetic connector disabled or misconfigured");
  }
  const { origin, tenantId, projectId, token, secret } = config;
  async function post(path, headers, body) {
    const response = await fetch(origin + path, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Quantivara reference unavailable (" + response.status + ")");
    return response.json();
  }
  return {
    async estimatePreview(input) {
      if (input?.synthetic !== true || !Array.isArray(input.lines) || input.lines.length > 1000) {
        throw new Error("synthetic estimate lines required");
      }
      const lines = input.lines.map(({ id, quantityMilli, ratePence }) => ({ id, quantityMilli, ratePence }));
      const result = await post(
        "/v1/projects/" + projectId + "/estimate-preview",
        { authorization: "Bearer " + token },
        JSON.stringify({ lines, allowanceBps: input.allowanceBps ?? 0 }),
      );
      if (result.status !== "draft" || result.currency !== "GBP" || !Number.isSafeInteger(result.totalPence)) {
        throw new Error("invalid estimate receipt");
      }
      return result;
    },
    async sendReviewedScope(input) {
      if (
        input?.synthetic !== true ||
        input.reviewStatus !== "approved" ||
        input.tenantId !== tenantId ||
        input.projectId !== projectId ||
        !id(input.eventId) ||
        !id(input.caseRef)
      ) {
        throw new Error("approved synthetic scope and matching project required");
      }
      const event = {
        id: input.eventId,
        tenantId,
        projectId,
        source: "domureva",
        type: "regeneration.scope.reviewed",
        referenceId: input.caseRef,
        version: 1,
      };
      const body = JSON.stringify(event);
      const timestamp = String(Math.floor(Date.now() / 1000));
      const signature = createHmac("sha256", secret)
        .update(event.id + "." + timestamp + ".")
        .update(body)
        .digest("hex");
      const receipt = await post("/v1/webhooks/inbound", {
        "x-quantivara-event-id": event.id,
        "x-quantivara-timestamp": timestamp,
        "x-quantivara-signature": "v1=" + signature,
      }, body);
      if (!["received_for_review", "duplicate"].includes(receipt.status) || receipt.applied !== false) {
        throw new Error("unverified reference receipt");
      }
      return receipt;
    },
  };
}
