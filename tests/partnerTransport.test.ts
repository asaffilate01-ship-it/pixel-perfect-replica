import { expect, test } from "bun:test";
import { integrationEndpoint, signedPost } from "../src/lib/domureva/integrations/http";
import { hmacSha256 } from "../src/lib/domureva/security/webhook";

const eventId = "11111111-1111-4111-8111-111111111111";
const endpoint = "https://partner.example";

test("stable event ID, signed original body, no redirect or cache", async () => {
  const calls: RequestInit[] = [];
  const fetcher = (async (_url: unknown, init?: RequestInit) => {
    if (init) calls.push(init);
    return Response.json({ ok: true });
  }) as unknown as typeof fetch;
  const payload = { caseRef: "synthetic" };
  expect(await signedPost(endpoint, "/api", " token ", payload, "secret", { eventId, fetcher })).toEqual({ ok: true });
  const observed = calls[0];
  expect(observed).toBeDefined();
  const headers = new Headers(observed?.headers);
  expect(headers.get("x-domureva-event-id")).toBe(eventId);
  expect(headers.get("authorization")).toBe("Bearer token");
  const timestamp = headers.get("x-domureva-timestamp");
  const expected = await hmacSha256("secret", timestamp + "." + JSON.stringify(payload));
  expect(headers.get("x-domureva-signature")).toBe("sha256=" + expected);
  expect(observed?.body).toBe(JSON.stringify(payload));
  expect(observed?.redirect).toBe("error");
  expect(observed?.cache).toBe("no-store");
});

test("invalid requests never reach partner transport", async () => {
  let calls = 0;
  const fetcher = (async () => { calls++; return Response.json({}); }) as unknown as typeof fetch;
  await expect(signedPost(endpoint, "/api", " ", {}, undefined, { fetcher })).rejects.toThrow("credential");
  await expect(signedPost(endpoint, "/api", "token", {}, undefined, { fetcher, eventId: "invalid" })).rejects.toThrow("event ID");
  await expect(signedPost(endpoint, "/api", "token", { value: "x".repeat(256_001) }, undefined, { fetcher })).rejects.toThrow("size");
  expect(() => integrationEndpoint(endpoint, "/\napi")).toThrow();
  expect(calls).toBe(0);
});

test("unknown outcomes are never silently retried", async () => {
  let calls = 0;
  const fetcher = (async () => { calls++; throw new Error("private network details"); }) as unknown as typeof fetch;
  await expect(signedPost(endpoint, "/api", "token", {}, undefined, { fetcher })).rejects.toThrow("unconfirmed");
  expect(calls).toBe(1);
  const invalid = (async () => new Response("not json")) as unknown as typeof fetch;
  await expect(signedPost(endpoint, "/api", "token", {}, undefined, { fetcher: invalid })).rejects.toThrow("unconfirmed");
  const oversized = (async () => new Response("x".repeat(256_001))) as unknown as typeof fetch;
  await expect(signedPost(endpoint, "/api", "token", {}, undefined, { fetcher: oversized })).rejects.toThrow("unconfirmed");
  const refused = (async () => new Response("private error", { status: 409 })) as unknown as typeof fetch;
  await expect(signedPost(endpoint, "/api", "token", {}, undefined, { fetcher: refused })).rejects.toThrow("409");
});
