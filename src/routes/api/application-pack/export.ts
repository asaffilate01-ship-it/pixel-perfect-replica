import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { errorResponse } from "@/lib/domureva/security/apiAuth.server";
import { requireCaseAction } from "@/lib/domureva/security/caseAction.server";
import { buildCasePackPreview } from "@/lib/domureva/application-pack/preview.server";
import { renderPrintablePack } from "@/lib/domureva/application-pack/printable";

const schema = z.object({ caseId: z.string().uuid(), format: z.enum(["json", "html"]).default("json") }).strict();

export const Route = createFileRoute("/api/application-pack/export")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { caseId, format } = schema.parse(await request.json());
          const { user, supabaseAdmin, property } = await requireCaseAction(request, caseId, "export_pack");
          const preview = await buildCasePackPreview(supabaseAdmin, caseId, property);

          const printable = format === "html";
          const mimeType = printable ? "text/html" : "application/json";
          const content = printable ? renderPrintablePack(preview.spec, preview.manifest) : JSON.stringify(preview, null, 2);
          // Audit every authorised export before returning any private content.
          const { error: auditError } = await supabaseAdmin.from("audit_log").insert({
            actor_id: user.id,
            entity_type: "case",
            entity_id: caseId,
            action: printable ? "application_pack_audit_html_export" : "application_pack_audit_json_export",
            after: {
              manifestHash: preview.manifest.manifestHash,
              format: mimeType,
              recordCount: preview.manifest.items.length,
            },
          });
          if (auditError) throw auditError;

          return new Response(content, {
            status: 200,
            headers: {
              "Content-Type": mimeType + "; charset=utf-8",
              "Content-Disposition": `attachment; filename="domureva-${caseId.slice(0, 8)}-audit.${format}"`,
              "Cache-Control": "private, no-store",
              "X-Content-Type-Options": "nosniff",
              "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
              "Referrer-Policy": "no-referrer",
            },
          });
        } catch (error) {
          return errorResponse(error, 400);
        }
      },
    },
  },
});
