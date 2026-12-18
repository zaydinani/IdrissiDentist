import type { z } from "zod";
import { contactInputSchema } from "@/lib/data/schemas/forms";

/** Field names the contact form shows errors for, in screen order. */
export const CONTACT_FIELDS = ["fullName", "phone", "email", "message", "consent"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];

/** Message keys in the "form" namespace; tooLong takes {max}. */
export type ContactErrorKey = "required" | "invalidPhone" | "invalidEmail" | "tooLong";
export type ContactFormError = "tooFast" | "rateLimited" | "failed";

export type ContactState =
  | { status: "idle" }
  | {
      status: "error";
      errors: Partial<Record<ContactField, ContactErrorKey>>;
      formError?: ContactFormError;
    };

export const CONTACT_MAX = { fullName: 80, email: 120, message: 1000 } as const;

/** FormData → plain object for the shared schema (checkbox "on" → true). */
export function contactFromFormData(fd: FormData) {
  const get = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    topic: get("topic") || undefined,
    fullName: get("fullName") ?? "",
    phone: get("phone") ?? "",
    email: get("email"),
    message: get("message") ?? "",
    consent: fd.get("consent") === "on",
    website: get("website") ?? "",
    startedAt: get("startedAt"),
  };
}

/** First error per field, as a message key. Unknown issues read as "required". */
export function contactErrors(error: z.ZodError): Partial<Record<ContactField, ContactErrorKey>> {
  const out: Partial<Record<ContactField, ContactErrorKey>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string" || !(CONTACT_FIELDS as readonly string[]).includes(field))
      continue;
    const key = field as ContactField;
    if (out[key]) continue;
    const msg = issue.message;
    out[key] =
      msg === "invalidPhone" || msg === "invalidEmail" || msg === "tooLong" ? msg : "required";
  }
  return out;
}

/** Same rules in the browser (before sending) and in the server action. */
export function validateContact(fd: FormData) {
  return contactInputSchema.safeParse(contactFromFormData(fd));
}
