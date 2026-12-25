import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { errorResponse } from "@/lib/domureva/security/apiAuth.server";
import { requireCaseAction } from "@/lib/domureva/security/caseAction.server";
import { requirePartnerDispatch } from "@/lib/domureva/integrations/dispatch-policy.server";
import { leadLensLive } from "@/lib/domureva/integrations/leadlensLive";

const schema = z.object({
  caseId: z.string().uuid(),
  postcode: z.string().min(5).optional(),
});

export const Route = createFileRoute("/api/integrations/discover")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = schema.parse(await request.json());

          const { property } = await requireCaseAction(request, body.caseId, "request_partner_services");
          requirePartnerDispatch();
          const job = await leadLensLive.discover({
            case_id: body.caseId,
            postcode: property.postcode,
            categories: ["empty_homes_funding", "retrofit_funding", "registered_providers", "contractors"],
          });
          return Response.json({ job });
        } catch (e) {
          if (e instanceof Response) return e;
          return errorResponse(e, 400);
        }
      },
    },
  },
});
