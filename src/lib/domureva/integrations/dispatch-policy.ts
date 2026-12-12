/** Configuration alone is not proof of acceptance. */
export function partnerRequestsEnabled(value: string | undefined): boolean {
  return value === "true";
}

export function trustedCallbackOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}
