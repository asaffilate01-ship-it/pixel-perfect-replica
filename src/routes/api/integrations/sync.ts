import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ApiAuthError, errorResponse } from "@/lib/domureva/security/apiAuth.server";
import { requireCaseAction } from "@/lib/domureva/security/caseAction.server";
import { requirePartnerRequestRegister } from "@/lib/domureva/integrations/dispatch-policy.server";

const schema = z.object({
  integration: z.enum(["leadlens", "dokuvera", "gabley", "gabley_retrofit", "craftvaro"]),
  caseId: z.string().uuid(),
  jobType: z.literal("sync").default("sync"),
  requestId: z.string().uuid().optional(),
}).strict();

export const Route = createFileRoute("/api/integrations/sync")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const input = schema.parse(await request.json());
          const { user, supabaseAdmin } = await requireCaseAction(request, input.caseId, "request_partner_services");
          requirePartnerRequestRegister();
          const id = input.requestId ?? crypto.randomUUID();
          const projection = "id,case_id,integration,job_type,status,created_at";
          const { data, error } = await supabaseAdmin.from("integration_jobs").insert({
            id, case_id: input.caseId, integration: input.integration,
            job_type: input.jobType, status: "pending_processor",
            request_payload: { requested_by: user.id },
          }).select(projection).single();
          if (error?.code === "23505") {
            const { data: existing, error: readError } = await supabaseAdmin.from("integration_jobs")
              .select(projection).eq("id", id).eq("case_id", input.caseId)
              .eq("integration", input.integration).eq("job_type", input.jobType)
              .contains("request_payload", { requested_by: user.id }).maybeSingle();
            if (readError) throw readError;
            if (!existing) throw new ApiAuthError("REQUEST_ID_CONFLICT", 409);
            return Response.json({ job: existing, status: existing.status, duplicate: true }, { headers: { "Cache-Control": "private, no-store" } });
          }
          if (error || !data) throw error ?? new Error("JOB_NOT_SAVED");
          return Response.json({ job: data, status: "pending_processor", note: "Request recorded. No partner dispatch has occurred; an authorised worker is required." }, { status: 202, headers: { "Cache-Control": "private, no-store" } });
        } catch (error) {
          return errorResponse(error, 400);
        }
      },
    },
  },
});
