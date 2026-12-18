import type { z } from "zod";
import type { Locale } from "@/brand.config";
import { bookingInputSchema } from "@/lib/data/schemas/forms";

/** What the details step collects. Only ever held in the browser, never in the URL. */
export interface BookDetails {
  fullName: string;
  phone: string;
  email: string;
  forChild: boolean;
  childFirstName: string;
  note: string;
  reminderLocale: Locale;
  consent: boolean;
}

export const DETAIL_FIELDS = [
  "fullName",
  "phone",
  "email",
  "childFirstName",
  "note",
  "consent",
] as const;
export type DetailField = (typeof DETAIL_FIELDS)[number];
export type DetailError = "required" | "invalidPhone" | "invalidEmail" | "tooLong";

export const DETAIL_MAX = { fullName: 80, childFirstName: 40, note: 300 } as const;

export const emptyDetails = (locale: Locale): BookDetails => ({
  fullName: "",
  phone: "",
  email: "",
  forChild: false,
  childFirstName: "",
  note: "",
  reminderLocale: locale,
  consent: false,
});

export interface BookingChoice {
  serviceId: string;
  practitionerId: string;
  startsAt: string;
}

/** The full input for the confirm action; the server parses it again with the same schema. */
export function bookingInput(choice: BookingChoice, d: BookDetails, startedAt: number) {
  return {
    ...choice,
    fullName: d.fullName,
    phone: d.phone,
    email: d.email.trim() || undefined,
    forChild: d.forChild,
    childFirstName: d.forChild ? d.childFirstName : undefined,
    note: d.note.trim() || undefined,
    consent: d.consent,
    reminderLocale: d.reminderLocale,
    website: "",
    startedAt,
  };
}

function toError(issue: z.core.$ZodIssue): DetailError {
  if (issue.message === "tooLong" || issue.code === "too_big") return "tooLong";
  if (issue.message === "invalidPhone") return "invalidPhone";
  if (issue.message === "invalidEmail") return "invalidEmail";
  return "required";
}

/**
 * Check the details with the booking schema itself (the same one the server uses).
 * Choice fields are filled with valid stand-ins so only the person's own fields report.
 */
export function detailErrors(d: BookDetails): Partial<Record<DetailField, DetailError>> {
  const probe = bookingInput(
    { serviceId: "check-ups", practitionerId: "any", startsAt: "2030-01-01T09:00:00.000Z" },
    d,
    1,
  );
  const parsed = bookingInputSchema.safeParse(probe);
  if (parsed.success) return {};
  const out: Partial<Record<DetailField, DetailError>> = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && (DETAIL_FIELDS as readonly string[]).includes(field)) {
      const f = field as DetailField;
      // An empty phone is missing, not malformed.
      out[f] ??= f === "phone" && !d.phone.trim() ? "required" : toError(issue);
    }
  }
  return out;
}
