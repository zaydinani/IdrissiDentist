import { z } from "zod";
import { isoDateSchema, serviceIdSchema } from "./schemas/common";

/** Query params shared by the booking calendar and its route handlers (names match /book's URL). */
const base = {
  treatment: serviceIdSchema.exclude(["emergencies"]),
  dentist: z
    .string()
    .regex(/^[a-z-]{1,40}$/)
    .default("any"),
};

export const monthQuerySchema = z.object({
  ...base,
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM"),
});

export const slotsQuerySchema = z.object({ ...base, date: isoDateSchema });

/** Responses that must never be cached: free times change with every booking. */
export const NO_STORE = { "Cache-Control": "no-store" } as const;

export function badRequest(error: z.ZodError): Response {
  return Response.json(
    { error: "badRequest", issues: error.issues.map((i) => i.path.join(".")) },
    { status: 400, headers: NO_STORE },
  );
}
