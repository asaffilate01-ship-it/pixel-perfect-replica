import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { errorResponse } from "@/lib/domureva/security/apiAuth.server";
import { requireCaseAction } from "@/lib/domureva/security/caseAction.server";
import { requirePartnerDispatch } from "@/lib/domureva/integrations/dispatch-policy.server";
import { dokuveraLive } from "@/lib/domureva/integrations/dokuveraLive";

const schema = z.object({
  caseId: z.string().uuid(),
  kinds: z.array(z.string().min(1)).min(1).max(50),
});

export const Route = createFileRoute("/api/integrations/evidence")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = schema.parse(await request.json());

          const { user, supabaseAdmin } = await requireCaseAction(request, body.caseId, "request_partner_services");

          const callbackUrl = `${requirePartnerDispatch()}/api/public/integrations/dokuvera-webhook`;
          const requestId = crypto.randomUUID();

          const result = await dokuveraLive.createCase({
            request_id: requestId,
            domureva_case_id: body.caseId,
            user_id: user.id,
            required_evidence: body.kinds,
            callback_url: callbackUrl,
          });

          const { error: eventError } = await supabaseAdmin.from("integration_events").insert({
            provider: "dokuvera",
            event_type: "evidence.requested",
            external_id: requestId,
            case_id: body.caseId,
            payload: {
              required_evidence: body.kinds,
              callback_url: callbackUrl,
            } as never,
            status: "processed",
            processed_at: new Date().toISOString(),
          } as never);

          if (eventError) throw new Error("EVIDENCE_DISPATCH_UNCONFIRMED");
          return Response.json({ requestId, result });
        } catch (e) {
          if (e instanceof Response) return e;
          return errorResponse(e, 400);
        }
      },
    },
  },
});
