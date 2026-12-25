import { ApiAuthError } from "@/lib/domureva/security/apiAuth.server";
import { partnerRequestsEnabled, trustedCallbackOrigin } from "./dispatch-policy";

export function requirePartnerDispatch(): string {
  const origin = trustedCallbackOrigin(process.env["DOMUREVA_PARTNER_CALLBACK_ORIGIN"]);
  if (!partnerRequestsEnabled(process.env["DOMUREVA_PARTNER_DISPATCH_ENABLED"]) || !origin) {
    throw new ApiAuthError("PARTNER_DISPATCH_NOT_VERIFIED", 503);
  }
  return origin;
}

export function requirePartnerRequestRegister() {
  if (!partnerRequestsEnabled(process.env["DOMUREVA_PARTNER_REQUESTS_ENABLED"])) {
    throw new ApiAuthError("PARTNER_REQUEST_REGISTER_NOT_VERIFIED", 503);
  }
}
