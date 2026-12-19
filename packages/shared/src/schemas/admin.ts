import { z } from "zod";
import { PASSWORD_MAX_LENGTH } from "../password";
import {
  appointmentStatusSchema,
  clockTimeSchema,
  isoDateSchema,
  localeSchema,
  serviceIdSchema,
  utcInstantSchema,
  weekdaySchema,
} from "./common";
import { weeklyHoursSchema } from "./entities";
import { phoneSchema } from "./forms";

/**
 * Dashboard inputs, validated the same way in the browser (forms) and in apps/api (every
 * route). Error messages are i18n keys from the "admin" namespace.
 */

export const roleSchema = z.enum(["owner", "practitioner", "reception"]);
export type Role = z.infer<typeof roleSchema>;

// ---- Auth -------------------------------------------------------------------------------

export const loginInputSchema = z.object({
  email: z.email("invalidEmail").trim().toLowerCase().max(120),
  password: z.string().min(1, "required").max(PASSWORD_MAX_LENGTH),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const totpInputSchema = z.object({
  /** 6-digit authenticator code, or one backup code (xxxx-xxxx). */
  code: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s/g, ""))
    .pipe(z.string().regex(/^(\d{6}|[a-z0-9]{4}-?[a-z0-9]{4})$/i, "invalidCode")),
  trustDevice: z.boolean().default(false),
});
export type TotpInput = z.infer<typeof totpInputSchema>;

export const firstLoginPasswordSchema = z
  .object({
    token: z.string().min(20),
    password: z.string().min(1, "required").max(PASSWORD_MAX_LENGTH),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "passwordsDiffer" });

export const totpSetupConfirmSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "invalidCode"),
});

// ---- Appointments -----------------------------------------------------------------------

export const statusChangeSchema = z.object({
  status: appointmentStatusSchema,
  reason: z.string().trim().max(300, "tooLong").optional(),
});

export const cancelByStaffSchema = z.object({
  reason: z.string().trim().min(2, "required").max(300, "tooLong"),
});

export const moveInputSchema = z.object({
  startsAt: utcInstantSchema,
  practitionerId: z.string().min(1).optional(),
});

export const staffNoteSchema = z.object({
  note: z.string().trim().max(500, "tooLong"),
});

export const phoneBookingSchema = z.object({
  serviceId: serviceIdSchema,
  practitionerId: z.string().min(1),
  startsAt: utcInstantSchema,
  fullName: z.string().trim().min(2, "required").max(80, "tooLong"),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(z.email("invalidEmail").optional()),
  childFirstName: z
    .string()
    .trim()
    .max(40, "tooLong")
    .optional()
    .transform((v) => (v ? v : undefined)),
  patientNote: z.string().trim().max(300, "tooLong").optional(),
  staffNote: z.string().trim().max(500, "tooLong").optional(),
  reminderLocale: localeSchema,
  /** The patient agreed on the phone to their details being kept for the booking. */
  consent: z.literal(true, "required"),
  /** Set when the booking answers a website message, so the message can be closed. */
  messageId: z.string().optional(),
});
export type PhoneBookingInput = z.infer<typeof phoneBookingSchema>;

export const appointmentListQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
  practitionerId: z.string().optional(),
  status: appointmentStatusSchema.optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});
export type AppointmentListQuery = z.infer<typeof appointmentListQuerySchema>;

// ---- Schedule ---------------------------------------------------------------------------

export const openingHoursInputSchema = z.object({ hours: weeklyHoursSchema });

export const workDaysInputSchema = z.object({
  workDays: z.array(weekdaySchema).max(7),
});

export const closureKindSchema = z.enum(["holiday", "blocked", "away"]);
export type ClosureKind = z.infer<typeof closureKindSchema>;

export const closureInputSchema = z
  .object({
    date: isoDateSchema,
    /** Last day for a multi-day closure (conference, holiday week). */
    endDate: isoDateSchema.optional(),
    period: z.enum(["allDay", "morning", "afternoon", "hours"]),
    start: clockTimeSchema.optional(),
    end: clockTimeSchema.optional(),
    practitionerId: z.string().optional(),
    kind: closureKindSchema.default("blocked"),
    reason: z.string().trim().min(2, "required").max(120, "tooLong"),
    /** Save even though visits are booked in that time (after the warning). */
    force: z.boolean().default(false),
  })
  .refine((v) => v.period !== "hours" || (v.start && v.end && v.start < v.end), {
    path: ["end"],
    message: "invalidRange",
  })
  .refine((v) => !v.endDate || v.endDate >= v.date, { path: ["endDate"], message: "invalidRange" });
export type ClosureInput = z.infer<typeof closureInputSchema>;

// ---- Services, settings, team -------------------------------------------------------------

export const serviceUpdateSchema = z.object({
  names: z.object({
    en: z.string().trim().min(2, "required").max(60, "tooLong"),
    fr: z.string().trim().min(2, "required").max(60, "tooLong"),
    ar: z.string().trim().min(2, "required").max(60, "tooLong"),
  }),
  durationMinutes: z
    .number()
    .int()
    .min(10)
    .max(180)
    .refine((v) => v % 5 === 0, "fiveMinuteSteps"),
  bookableOnline: z.boolean(),
});

export const reminderTimingSchema = z.enum(["twoDays", "dayBefore", "both"]);
export type ReminderTiming = z.infer<typeof reminderTimingSchema>;

export const clinicDetailsSchema = z.object({
  name: z.string().trim().min(2, "required").max(80, "tooLong"),
  address: z.string().trim().min(2, "required").max(160, "tooLong"),
  phone: z.string().trim().min(6, "required").max(30),
  whatsapp: z.string().trim().min(6, "required").max(30),
  email: z.string().trim().max(120),
  instagram: z.string().trim().max(120),
});
export type ClinicDetails = z.infer<typeof clinicDetailsSchema>;

export const settingsSchema = z.object({
  clinic: clinicDetailsSchema,
  showBeforeAfter: z.boolean(),
  showTestimonials: z.boolean(),
  bookingWindowWeeks: z.number().int().min(2).max(12),
  cutoffHours: z.number().int().min(2).max(72),
  reminderTiming: reminderTimingSchema,
  /** Months booking details are kept after the visit before the jobs script removes them. */
  retentionMonths: z.number().int().min(6).max(120),
});
export type ClinicSettings = z.infer<typeof settingsSchema>;
export const settingsPatchSchema = settingsSchema.partial();

export const inviteInputSchema = z.object({
  name: z.string().trim().min(2, "required").max(80, "tooLong"),
  email: z.email("invalidEmail").trim().toLowerCase().max(120),
  role: roleSchema.exclude(["owner"]),
  /** Job shown on the Team screen ("Assistant · reception rights"). */
  title: z.string().trim().max(60).optional(),
});

// ---- Messages, data requests, activity ------------------------------------------------------

export const messageStatusSchema = z.enum(["new", "read", "done"]);
export type MessageStatus = z.infer<typeof messageStatusSchema>;

export const dataRequestKindSchema = z.enum(["access", "correction", "deletion", "objection"]);
export type DataRequestKind = z.infer<typeof dataRequestKindSchema>;
export const dataRequestStatusSchema = z.enum(["new", "in_progress", "done"]);
export type DataRequestStatus = z.infer<typeof dataRequestStatusSchema>;

/** The 4 checklist steps, in order: identity, find data, do it, reply and close. */
export const DATA_REQUEST_STEPS = ["identity", "find", "act", "reply"] as const;
export const dataRequestStepSchema = z.object({
  step: z.enum(DATA_REQUEST_STEPS),
  done: z.boolean(),
});

export const activityCategorySchema = z.enum([
  "visits",
  "signin",
  "messages",
  "privacy",
  "settings",
]);
export type ActivityCategory = z.infer<typeof activityCategorySchema>;

export const activityQuerySchema = z.object({
  category: activityCategorySchema.optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

// ---- Views returned by the API ----------------------------------------------------------------

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  title?: string;
  practitionerId?: string;
  initial: string;
}

export interface AppointmentRow {
  id: string;
  reference: string;
  startsAt: string;
  endsAt: string;
  status: z.infer<typeof appointmentStatusSchema>;
  source: "online" | "phone";
  serviceId: z.infer<typeof serviceIdSchema>;
  serviceName: string;
  practitionerId: string;
  practitionerName: string;
  patient: {
    id: string;
    fullName: string;
    phone: string;
    email?: string;
    childFirstName?: string;
    reminderLocale: z.infer<typeof localeSchema>;
  };
  patientNote?: string;
  staffNote?: string;
  cancelReason?: string;
  /** Booked by someone else for this patient (a parent for a child). */
  bookedBy?: string;
}

export interface AppointmentEventView {
  id: string;
  at: string;
  kind: string;
  text: string;
  actor: string;
}
