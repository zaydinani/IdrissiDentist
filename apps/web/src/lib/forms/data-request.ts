import type { z } from "zod";
import { dataRequestInputSchema } from "@/lib/data/schemas/forms";

export const DATA_REQUEST_FIELDS = ["fullName", "phone", "email", "details", "consent"] as const;
export type DataRequestField = (typeof DATA_REQUEST_FIELDS)[number];
export type DataRequestErrorKey = "required" | "invalidPhone" | "invalidEmail" | "tooLong";
export type DataRequestFormError = "tooFast" | "rateLimited" | "failed";
export const DATA_REQUEST_KINDS = ["access", "correction", "deletion", "objection"] as const;
export type DataRequestKind = (typeof DATA_REQUEST_KINDS)[number];
export const DATA_REQUEST_MAX = { fullName: 80, email: 120, details: 1000 } as const;

export type DataRequestState =
  | { status: "idle" }
  | { status: "success"; reference: string }
  | {
      status: "error";
      errors: Partial<Record<DataRequestField, DataRequestErrorKey>>;
      formError?: DataRequestFormError;
    };

export function dataRequestFromFormData(fd: FormData) {
  const get = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    kind: get("kind") ?? "",
    fullName: get("fullName") ?? "",
    phone: get("phone") ?? "",
    email: get("email"),
    details: get("details") || undefined,
    consent: fd.get("consent") === "on",
    website: get("website") ?? "",
    startedAt: get("startedAt"),
  };
}

export function dataRequestErrors(
  error: z.ZodError,
): Partial<Record<DataRequestField, DataRequestErrorKey>> {
  const out: Partial<Record<DataRequestField, DataRequestErrorKey>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string" || !(DATA_REQUEST_FIELDS as readonly string[]).includes(field))
      continue;
    const key = field as DataRequestField;
    if (out[key]) continue;
    const msg = issue.message;
    out[key] =
      msg === "invalidPhone" || msg === "invalidEmail" || msg === "tooLong" ? msg : "required";
  }
  return out;
}

/** Same rules in the browser and in the server action. */
export function validateDataRequest(fd: FormData) {
  return dataRequestInputSchema.safeParse(dataRequestFromFormData(fd));
}
