import { z } from "zod";

// Match Gabley's main-branch receiving contract in remix-of-property-nexus.
export const assessmentSchema = z.object({
  operation: z.literal("funding.assessment"),
  agencyId: z.string().uuid(),
  opportunityId: z.string().uuid(),
  domurevaCaseRef: z.string().min(1).max(200),
  checkedAt: z.string().datetime({ offset: true }),
  reviewStatus: z.literal("approved"),
  assessment: z.object({
    eligibility: z.enum(["eligible", "potentially_eligible", "ineligible", "unknown"]),
    schemes: z.array(z.object({
      schemeRef: z.string().min(1).max(200),
      name: z.string().min(1).max(300),
      fundingType: z.enum(["grant", "loan", "guarantee", "energy_support", "other"]),
      maximumAmount: z.number().finite().min(0).nullable(),
      conditions: z.array(z.string().max(500)).max(50),
      sourceUrl: z.string().url().max(1200).refine((value) => {
        try {
          const url = new URL(value);
          return url.protocol === "https:" && !url.username && !url.password;
        } catch {
          return false;
        }
      }),
      sourceCheckedAt: z.string().datetime({ offset: true }),
    })).max(50),
    fundingSummary: z.object({ totalWorks: z.number().finite().min(0), funded: z.number().finite().min(0), ownerContribution: z.number().finite().min(0) }).optional(),
    warnings: z.array(z.string().max(500)).max(50),
  }).strict(),
}).strict().superRefine((value, ctx) => {
  const checkedAt = Date.parse(value.checkedAt);
  if (checkedAt > Date.now() + 300_000) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Future assessment timestamp" });
  if (value.assessment.schemes.some((scheme) => Date.parse(scheme.sourceCheckedAt) > checkedAt + 300_000)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Future source timestamp" });
});

const receiptSchema = z.object({ ok: z.literal(true), opportunityId: z.string().uuid(), domurevaCaseRef: z.string().min(1) });
export function matchingAssessmentReceipt(value: unknown, expected: { opportunityId: string; domurevaCaseRef: string }): value is z.infer<typeof receiptSchema> {
  const parsed = receiptSchema.safeParse(value);
  return parsed.success && parsed.data.opportunityId === expected.opportunityId && parsed.data.domurevaCaseRef === expected.domurevaCaseRef;
}
