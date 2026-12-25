import { hmacSha256 } from "@/lib/domureva/security/webhook";

const MAX_REQUEST_BYTES = 256_000;
const MAX_RESPONSE_BYTES = 256_000;

export function integrationEndpoint(base: string | undefined, path: string): URL {
  if (!base) throw new Error("Integration base URL missing");
  const origin = new URL(base);
  if (origin.protocol !== "https:" || origin.username || origin.password) {
    throw new Error("HTTPS integration URL required");
  }
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || /[\u0000-\u001f\u007f]/.test(path)) {
    throw new Error("Invalid integration path");
  }
  const endpoint = new URL(path, origin);
  if (endpoint.origin !== origin.origin) throw new Error("Cross-origin integration path refused");
  return endpoint;
}

type TransportOptions = {
  eventId?: string;
  fetcher?: typeof fetch;
};

/**
 * A future durable worker can supply its server-issued event UUID.
 * A timeout or invalid receipt is not proof the remote operation failed.
 * Never automatically retry a side-effecting request.
 */
export async function signedPost(
  base: string | undefined,
  path: string,
  token: string | undefined,
  payload: unknown,
  signingSecret?: string | undefined,
  options: TransportOptions = {},
) {
  const endpoint = integrationEndpoint(base, path);
  const credential = token?.trim();
  const secret = signingSecret?.trim() ? signingSecret : undefined;
  if (!credential && !secret) throw new Error("Integration credential missing");

  const body = JSON.stringify(payload);
  if (typeof body !== "string" || new TextEncoder().encode(body).byteLength > MAX_REQUEST_BYTES) {
    throw new Error("Invalid integration request size");
  }
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const eventId = options.eventId ?? crypto.randomUUID();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(eventId)) {
    throw new Error("Invalid integration event ID");
  }
  const signature = secret ? await hmacSha256(secret, `${timestamp}.${body}`) : undefined;
  const transport = options.fetcher ?? fetch;
  let response: Response;
  try {
    response = await transport(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-domureva-event-id": eventId,
        "x-domureva-timestamp": timestamp,
        ...(credential ? { authorization: `Bearer ${credential}` } : {}),
        ...(signature ? { "x-domureva-signature": `sha256=${signature}` } : {}),
      },
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("Integration delivery unconfirmed; reconcile before retry");
  }

  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new Error(`Integration request refused (${response.status})`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("Integration receipt unconfirmed; reconcile before retry");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let raw = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error("Integration receipt too large");
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    return JSON.parse(raw);
  } catch {
    throw new Error("Integration receipt unconfirmed; reconcile before retry");
  } finally {
    reader.releaseLock();
  }
}
