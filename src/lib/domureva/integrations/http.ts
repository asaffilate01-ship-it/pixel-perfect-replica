import { hmacSha256 } from "@/lib/domureva/security/webhook";

export function integrationEndpoint(base: string | undefined, path: string): URL {
  if (!base) throw new Error("Integration base URL missing");
  const origin = new URL(base);
  if (origin.protocol !== "https:" || origin.username || origin.password) throw new Error("HTTPS integration URL required");
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) throw new Error("Invalid integration path");
  const endpoint = new URL(path, origin);
  if (endpoint.origin !== origin.origin) throw new Error("Cross-origin integration path refused");
  return endpoint;
}

export async function signedPost(
  base: string | undefined,
  path: string,
  token: string | undefined,
  payload: unknown,
  signingSecret?: string | undefined,
) {
  const endpoint = integrationEndpoint(base, path);
  if (!token?.trim() && !signingSecret?.trim()) throw new Error("Integration credential missing");

  const body = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const eventId = crypto.randomUUID();
  const signature = signingSecret
    ? await hmacSha256(signingSecret, `${timestamp}.${body}`)
    : undefined;

  const r = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-domureva-event-id": eventId,
      "x-domureva-timestamp": timestamp,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(signature ? { "x-domureva-signature": `sha256=${signature}` } : {}),
    },
    body,
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });

  if (!r.ok) {
    throw new Error(`Integration request refused (${r.status})`);
  }

  return r.json();
}
