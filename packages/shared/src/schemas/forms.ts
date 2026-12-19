import { z } from "zod";
import { localeSchema, serviceIdSchema, utcInstantSchema } from "./common";

/**
 * Form schemas shared by the browser and the server action (and later apps/api).
 * Messages are i18n keys from messages/<locale>.json "form" namespace.
 */

/** Moroccan numbers (06/07/05… or +212) and international numbers for patients abroad. */
export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s.\-()]/g, ""))
  .pipe(z.string().regex(/^(\+\d{8,15}|0[5-7]\d{8})$/, "invalidPhone"));

const optionalEmail = z
  .string()
  .trim()
  .max(120)
  .optional()
  .transform((v) => (v ? v : undefined))
  .pipe(z.email("invalidEmail").optional());

/** Anti-spam fields present on every public form. */
export const antiSpamSchema = z.object({
  /** Honeypot: hidden from people, bots fill it. Must stay empty. */
  website: z.string().max(0, "spam").optional().default(""),
  /** ms timestamp when the form was rendered; too-fast submits are rejected server side. */
  startedAt: z.coerce.number().int().positive(),
});

export const MIN_FILL_MS = 3000;

export const bookingInputSchema = z
  .object({
    serviceId: serviceIdSchema.exclude(["emergencies"]),
    practitionerId: z.string().min(1), // practitioner id or "any"
    startsAt: utcInstantSchema,
    fullName: z.string().trim().min(2, "required").max(80, "tooLong"),
    phone: phoneSchema,
    email: optionalEmail,
    forChild: z.boolean().default(false),
    childFirstName: z.string().trim().max(40, "tooLong").optional(),
    note: z.string().trim().max(300, "tooLong").optional(),
    consent: z.literal(true, "required"),
    reminderLocale: localeSchema,
  })
  .and(antiSpamSchema)
  .refine((v) => !v.forChild || (v.childFirstName?.length ?? 0) > 0, {
    path: ["childFirstName"],
    message: "required",
  });
export type BookingInput = z.infer<typeof bookingInputSchema>;

export const contactTopicSchema = z.enum([
  "question",
  "appointment",
  "insurance",
  "children",
  "other",
]);
export type ContactTopic = z.infer<typeof contactTopicSchema>;

export const contactInputSchema = z
  .object({
    topic: contactTopicSchema.default("question"),
    fullName: z.string().trim().min(2, "required").max(80, "tooLong"),
    phone: phoneSchema,
    email: optionalEmail,
    message: z.string().trim().min(5, "required").max(1000, "tooLong"),
    consent: z.literal(true, "required"),
  })
  .and(antiSpamSchema);
export type ContactInput = z.infer<typeof contactInputSchema>;

export const dataRequestInputSchema = z
  .object({
    kind: z.enum(["access", "correction", "deletion", "objection"]),
    fullName: z.string().trim().min(2, "required").max(80, "tooLong"),
    phone: phoneSchema,
    email: optionalEmail,
    details: z.string().trim().max(1000, "tooLong").optional(),
    consent: z.literal(true, "required"),
  })
  .and(antiSpamSchema);
export type DataRequestInput = z.infer<typeof dataRequestInputSchema>;

export const cancelInputSchema = z.object({
  token: z.string().min(16),
  reason: z.string().trim().max(300, "tooLong").optional(),
});
